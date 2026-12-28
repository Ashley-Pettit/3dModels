"""The houses people have claimed ("Claim this as my house", in Layers): keep them for good, till they're taken off.

Ash, 28 December 2026: "Allow a person to claim a house as their. First name only, no verification for now. In layers, claim this as my
house." A claim goes to Ash's Worker with the noticeboard's posts (town3d/home-claims.mjs), which holds them a day. Every hour, with the
noticeboard (.github/workflows/board.yml), this files them in board/homes.json on the `board` branch, and drops the ones that have been taken off:
the name goes with them. The rules are the app's own (settle in home-claims.mjs): one first name, at a real spot, and one to a house.

    python3 tools/board/homes.py FILE            file what's new in FILE
    python3 tools/board/homes.py FILE POSTS      the same, from a file of posts, one JSON line each (tests)
    python3 tools/board/homes.py FILE off ID     take a name off
"""
import json, math, os, re, sys, time, unicodedata, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from board import TOPIC, UA, clean, hidden

TOWNS, LONGEST, APART, MOST = {"inv", "moo"}, 14, 6, 2000


def first_name(raw):
    """What's typed, down to a first name, or "" if it isn't one. The same as firstName in home-claims.mjs."""
    words = [w for w in re.split(r"[\s,./\\_|:;]+", unicodedata.normalize("NFC", str(raw or "")).strip().replace("\u2019", "'"))]
    w = words[0] if words else ""
    if any(not (unicodedata.category(c)[0] in "LM" or c in "'-") for c in w): return ""
    s = w.strip("'-")[:LONGEST].rstrip("'-")
    if len(s) > 2 and s == s.upper(): s = s.lower()
    return s[:1].upper() + s[1:]


def claim(ev, b):
    number = lambda v: isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v)
    n, x, z, y = (b.get(k) for k in "nxzy")
    if b.get("g") not in TOWNS or not isinstance(n, str) or not n or first_name(n) != n or clean(n) != n: return None
    if not all(number(v) for v in (x, z, y)) or max(abs(x), abs(z)) > 9000: return None
    return {"id": str(ev["id"])[:40], "time": int(ev["time"]), "g": b["g"], "n": n, "x": round(x, 2), "z": round(z, 2), "y": round(y, 3)}


def load(path):
    try: d = json.load(open(path, encoding="utf-8"))
    except Exception: d = {}
    return {"at": d.get("at", 0), "h": d.get("h", []), "x": d.get("x", [])}


def keep(path, events, taken=()):
    d = load(path)
    homes, off = {c["id"]: c for c in d["h"]}, list(d["x"])
    for ev in events:
        if ev.get("event") != "message": continue
        try: b = json.loads(ev.get("message") or "")
        except Exception: continue
        if not isinstance(b, dict): continue
        if b.get("k") == "hx" and isinstance(b.get("h"), str) and re.match(r"^[\w-]{4,40}$", b["h"]): off.append(b["h"])
        elif b.get("k") == "h":
            c = claim(ev, b)
            if c: homes.setdefault(c["id"], c)
    off = list(dict.fromkeys(off + [str(i) for i in taken if str(i) in homes]))
    out = []
    for c in sorted((c for c in homes.values() if c["id"] not in set(off)), key=lambda c: (c["time"], c["id"])):
        if not any(o["g"] == c["g"] and math.hypot(o["x"] - c["x"], o["z"] - c["z"]) < APART for o in out): out.append(c)
    d["h"], d["x"], d["at"] = out[-MOST:], off[-MOST:], int(time.time())
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    json.dump(d, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(len(d["h"]), "houses claimed,", len(d["x"]), "taken off")


if __name__ == "__main__":
    f, rest = sys.argv[1], sys.argv[2:]
    if rest[:1] == ["off"]: keep(f, [{"event": "message", "id": "off", "time": time.time(), "message": json.dumps({"k": "hx", "h": rest[1]})}])
    elif rest: keep(f, [json.loads(l) for l in open(rest[0], encoding="utf-8") if l.strip()])
    else:
        req = urllib.request.Request(f"https://explore-posts.ashley-98e.workers.dev/{TOPIC}/json?poll=1&since=all", headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=60) as r:
            keep(f, [json.loads(l) for l in r.read().decode("utf-8", "replace").splitlines() if l.strip()], hidden())
