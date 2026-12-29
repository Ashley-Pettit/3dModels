"""Have Apple email the TestFlight invite again to the one tester in the app's group, who is the account's owner. Prints no names or addresses."""
import json, sys, urllib.error, urllib.request
src = open("app-ios/lab/testflight_state.py").read().split("def show(")[0]
exec(src)   # (its token and get)
g = get("betaGroups?filter[app]=%s" % APP)["data"]; assert len(g) == 1, "expected one group"
t = get("betaGroups/%s/betaTesters?limit=20" % g[0]["id"])["data"]; assert len(t) == 1, "expected one tester"
me = get("users?limit=20")["data"]; mail = t[0]["attributes"].get("email", "").lower()
assert any("ACCOUNT_HOLDER" in x["attributes"]["roles"] and x["attributes"]["username"].lower() == mail for x in me), "the tester isn't the account's owner"
body = {"data": {"type": "betaTesterInvitations", "relationships": {"app": {"data": {"type": "apps", "id": APP}}, "betaTester": {"data": {"type": "betaTesters", "id": t[0]["id"]}}}}}
q = urllib.request.Request("https://api.appstoreconnect.apple.com/v1/betaTesterInvitations", data=json.dumps(body).encode(), headers={"Authorization": "Bearer " + T, "Content-Type": "application/json"}, method="POST")
try: r = urllib.request.urlopen(q, timeout=40); print("RESEND", r.status)
except urllib.error.HTTPError as e: print("RESEND", e.code, [(x.get("code"), x.get("title"), x.get("detail")) for x in json.loads(e.read())["errors"]])
