"""Read (never change) what Apple has for the app's TestFlight builds, group and testers. Prints no names or email addresses: these logs are public."""
import base64, json, os, subprocess, sys, time, urllib.error, urllib.request
APP = "6852933733"
b64 = lambda d: base64.urlsafe_b64encode(d).rstrip(b"=")
def token():
    now = int(time.time())
    head = b64(json.dumps({"alg": "ES256", "kid": os.environ["ASC_KEY_ID"], "typ": "JWT"}).encode())
    body = b64(json.dumps({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 600, "aud": "appstoreconnect-v1"}).encode())
    d = subprocess.run(["openssl", "dgst", "-sha256", "-sign", sys.argv[1]], input=head + b"." + body, capture_output=True, check=True).stdout
    i, out = 2 if d[1] < 128 else 3, b""   # (openssl's signature is two numbers in DER; a token wants them as 32 bytes each)
    for _ in range(2):
        n = d[i + 1]; out += int.from_bytes(d[i + 2:i + 2 + n], "big").to_bytes(32, "big"); i += 2 + n
    return (head + b"." + body + b"." + b64(out)).decode()
T = token()
def get(path):
    q = urllib.request.Request("https://api.appstoreconnect.apple.com/v1/" + path, headers={"Authorization": "Bearer " + T})
    try: return json.load(urllib.request.urlopen(q, timeout=40))
    except urllib.error.HTTPError as e:
        t = e.read().decode(errors="replace")
        try: t = [(x.get("status"), x.get("code"), x.get("title"), x.get("detail")) for x in json.loads(t)["errors"]]
        except Exception: t = t[:300]
        print("  !!", path.split("?")[0], e.code, t); return {}
def show(name, rows, keys):
    print("==", name, "(%d)" % len(rows))
    for r in rows: print("  ", r["type"], {k: r["attributes"].get(k) for k in keys if k in r["attributes"]})
a = get("apps/%s" % APP); print("== app", {k: a.get("data", {}).get("attributes", {}).get(k) for k in ("name", "bundleId")})
b = get("builds?filter[app]=%s&include=buildBetaDetail,preReleaseVersion,betaGroups&limit=6&sort=-uploadedDate" % APP)
show("builds", b.get("data", []), ["version", "uploadedDate", "expirationDate", "expired", "minOsVersion", "processingState", "buildAudienceType", "usesNonExemptEncryption"])
show("what testers can do with them", b.get("included", []), ["internalBuildState", "externalBuildState", "autoNotifyEnabled", "version", "platform", "isInternalGroup", "hasAccessToAllBuilds"])
g = get("betaGroups?filter[app]=%s" % APP); show("groups", g.get("data", []), ["name", "isInternalGroup", "hasAccessToAllBuilds", "createdDate"])
for x in g.get("data", []):
    t = get("betaGroups/%s/betaTesters?limit=20" % x["id"]); show("testers in the group", t.get("data", []), ["inviteType", "state", "appDevices"])
    c = get("betaGroups/%s/builds?limit=5" % x["id"]); show("builds in the group", c.get("data", []), ["version", "expired", "processingState"])
u = get("users?limit=20"); print("== people on the account")
for x in u.get("data", []): print("  ", {k: x["attributes"].get(k) for k in ("roles", "allAppsVisible", "provisioningAllowed")})
m = get("apps/%s/metrics/betaTesterUsages?period=P7D&groupBy=betaTesters" % APP); print("== use in 7 days", json.dumps([[p.get("values") for p in d.get("dataPoints", [])] for d in m.get("data", [])])[:400])
