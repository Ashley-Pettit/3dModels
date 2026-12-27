"""Explore's usage: keep each visit (who, which town, how long).

Ash, 2 December 2026: "Add usage stats to settings, who visited, how long". Each visit posts a small note to a public
ntfy.sh topic straight from the app (no account or key): its player name (or none), town, phone or computer, whether it
was the installed app, the seconds the page was showing, when it started, a random id for the visit and one for the
browser, the app's version, and since 27 December 2026 one word for how they found it (google, facebook, poster). No
address, no location. ntfy keeps notes for 12 hours; this runs every hour
(.github/workflows/usage.yml) and files them in usage/visits.json on its own branch, `usage`, rewritten as one commit each
time. A visit sends its note again as it goes on (every five minutes, and when it's hidden or closed), so the same visit
is kept once, with its longest time. Ash reads the file (raw.githubusercontent.com) plus the last 12 hours live in
Settings, Usage.

    python3 tools/usage/usage.py FILE
"""
import json, os, re, sys, time, urllib.request

TOPIC = "explore-3dmodels-usage-v6q3p"
KEEP, MAX = 400 * 86400, 40000
UA = "explore-usage/1.0 (github.com/Ashley-Pettit/3dModels)"
TOWNS = {"moo", "logan", "inv"}


def clean(ev):
    """One ntfy event -> a visit, or None. Only these fields, each checked and cut to size."""
    try: b = json.loads(ev.get("message") or "")
    except Exception: return None
    if not isinstance(b, dict) or b.get("k") != "v": return None
    i, u = str(b.get("i") or ""), str(b.get("u") or "")
    if not re.match(r"^[a-z0-9]{6,12}$", i) or (u and not re.match(r"^[a-z0-9]{4,12}$", u)): return None
    try: s, d = int(b.get("s")), int(b.get("d"))
    except Exception: return None
    t = int(ev.get("time") or time.time())
    if not (t - 2 * 86400 < s <= t + 60) or not (0 < d <= 24 * 3600): return None
    p = str(b.get("p") or "")
    return {"i": i, "u": u, "n": re.sub(r"[<>]", "", str(b.get("n") or "")).strip()[:16], "p": p if p in TOWNS else "", "s": s, "d": d,
            "m": 1 if b.get("m") else 0, "a": 1 if b.get("a") else 0, "v": re.sub(r"[^0-9a-f]", "", str(b.get("v") or ""))[:7],
            **({"r": r} if (r := re.sub(r"[^a-z]", "", str(b.get("r") or ""))[:12]) else {})}


def archive(path):
    try: d = json.load(open(path, encoding="utf-8"))
    except Exception: d = {}
    visits = {v["i"]: v for v in d.get("v", [])}
    req = urllib.request.Request(f"https://explore-posts.ashley-98e.workers.dev/{TOPIC}/json?poll=1&since=all", headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        events = [json.loads(l) for l in r.read().decode("utf-8", "replace").splitlines() if l.strip()]
    got = 0
    for ev in events:
        if ev.get("event") != "message": continue
        v = clean(ev)
        if not v: continue
        got += 1
        old = visits.get(v["i"])
        if not old or v["d"] >= old["d"]: visits[v["i"]] = v
    now = time.time()
    keep = sorted((v for v in visits.values() if now - v["s"] < KEEP), key=lambda v: v["s"])[-MAX:]
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    json.dump({"at": int(now), "v": keep}, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(len(events), "events,", got, "notes,", len(keep), "visits kept")


if __name__ == "__main__":
    archive(sys.argv[1])
