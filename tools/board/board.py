"""Inverloch's community noticeboard: keep what's pinned for 30 days.

Ash, 13 December 2026: "Instead of the rewards sign near the chemist. Add a large community noticeboard. Any player can add
something and it stays. Remove swear words via regex", and "30 days is good". Notes go to a public ntfy.sh topic straight from
the app (townBoard in app.html: no account or key), and ntfy keeps them 12 hours. Every hour (.github/workflows/board.yml) this
reads the topic and files everything in board/inv.json, on its own branch, `board`, as one commit each time. The app reads that
file (raw.githubusercontent.com) and the last 12 hours live from ntfy. Three reports take a note down; swear words come out as ***
here too (the same list as the app's INV_BOARD_BAD).

    python3 tools/board/board.py FILE            archive the topic into FILE
    python3 tools/board/board.py FILE hide ID    take a note down ("unhide ID" puts it back)

Since 21 December 2026 Ash can take a note down in the app (Remove, with the map edits password): the Worker keeps the list
(GET /hide/<topic>) and each run adds it to the file's "h".
"""
import json, os, re, sys, time, urllib.request

TOPIC = "explore-inverloch-board-v7k3q"
KEEP, MAX = 30 * 86400, 600
UA = "explore-board/1.0 (github.com/Ashley-Pettit/3dModels)"
BAD = re.compile(r"\b(f+u+c+k+\w*|f+u+k+(?:s|i+n+g?|e+d)?|f+c+k+\w*|f+k+n+\w*|(?:b+u+l+l+)?s+h+i+t+(?:s|t+y|t+e+r+s?|h+e+a+d+s?|e+d)?|c+u+n+t+s?|b+i+t+c+h+\w*|b+a+s+t+a+r+d+s?|d+i+c+k+(?:h+e+a+d+)?s?|p+i+s+s+(?:e+d|i+n+g)?|c+o+c+k+s?(?:u+c+k+e+r+\w*)?|w+a+n+k+(?:e+r+s?|i+n+g)?|t+w+a+t+s?|s+l+u+t+s?|w+h+o+r+e+s?|f+a+g+(?:s|g+o+t+s?)?|b+o+l+l+o+c+k+s?|a+r+s+e+(?:h+o+l+e+)?s?|a+s+s+h+o+l+e+s?|m+o+t+h+e+r+f+\w*|n+i+g+g+(?:a+|e+r+)s?|r+e+t+a+r+d+(?:s|e+d)?|p+r+i+c+k+s?|d+o+u+c+h+e+(?:b+a+g+)?s?|c+r+a+p+(?:s|p+y)?|b+u+g+g+e+r+s?|s+h+a+g+(?:s|g+e+d|g+i+n+g)?|p+u+s+s+y+|d+i+l+d+o+s?)\b", re.I)
LEET = str.maketrans({"@": "a", "4": "a", "3": "e", "1": "i", "!": "i", "0": "o", "$": "s", "5": "s", "7": "t"})


def clean(text):
    """Each word as it reads with its l33t undone and its dots and dashes out: a swear word is ***."""
    def one(m):
        w = m.group(0)
        plain = re.sub(r"[.*_-]+", "", w.lower().translate(LEET))
        return "***" if BAD.search(plain) else w
    return re.sub(r"[\w@$!.*-]+", one, str(text or ""))


def load(path):
    try: d = json.load(open(path, encoding="utf-8"))
    except Exception: d = {}
    return {"at": d.get("at", 0), "m": d.get("m", []), "r": d.get("r", {}), "h": d.get("h", [])}


def note(ev):
    """One ntfy event -> a note, a report, or None. Same rules as the app."""
    try: b = json.loads(ev.get("message") or "")
    except Exception: return None
    if not isinstance(b, dict): return None
    s = lambda k, n: str(b.get(k) or "").strip()[:n]
    base = {"id": str(ev["id"])[:20], "time": int(ev["time"])}
    if b.get("k") == "r" and s("r", 20): return dict(base, k="r", r=s("r", 20))
    if b.get("k") == "n" and s("t", 240):
        try: c = int(b.get("c") or 0) % 5
        except Exception: c = 0
        return dict(base, k="n", n=clean(s("n", 20)) or "A local", t=clean(s("t", 240)), c=c)
    return None


def hidden():
    """The notes Ash took down in the app (the Worker's list, since 21 December 2026), so they come out of the file too."""
    req = urllib.request.Request(f"https://explore-posts.ashley-98e.workers.dev/hide/{TOPIC}", headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return {str(x)[:20] for x in json.load(r) if isinstance(x, str)}
    except Exception as e:
        print("hidden list:", e)
        return set()


def archive(path):
    d = load(path)
    d["h"] = sorted(set(d["h"]) | hidden())
    req = urllib.request.Request(f"https://explore-posts.ashley-98e.workers.dev/{TOPIC}/json?poll=1&since=all", headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        events = [json.loads(l) for l in r.read().decode("utf-8", "replace").splitlines() if l.strip()]
    notes = {p["id"]: p for p in d["m"] if p["id"] not in d["h"]}
    reports = {k: set(v) for k, v in d["r"].items()}
    for ev in events:
        if ev.get("event") != "message": continue
        p = note(ev)
        if not p: continue
        if p["k"] == "r": reports.setdefault(p["r"], set()).add(p["id"])
        elif p["id"] not in d["h"]: notes.setdefault(p["id"], p)
    now = time.time()
    keep = sorted((p for p in notes.values() if now - p["time"] < KEEP and len(reports.get(p["id"], ())) < 3), key=lambda p: p["time"])[-MAX:]
    ids = {p["id"] for p in keep}
    d["m"] = keep
    d["r"] = {k: sorted(v) for k, v in reports.items() if k in ids}
    d["at"] = int(now)
    save(path, d)
    print(len(events), "events,", len(keep), "kept")


def save(path, d):
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    json.dump(d, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))


def hide(path, pid, on=True):
    if not re.match(r"^[A-Za-z0-9]{6,20}$", pid): sys.exit("bad id")
    d = load(path)
    h = set(d["h"]); (h.add if on else h.discard)(pid)
    d["h"] = sorted(h)
    if on: d["m"] = [p for p in d["m"] if p["id"] != pid]
    save(path, d)


if __name__ == "__main__":
    f = sys.argv[1]
    if sys.argv[2:3] == ["hide"]: hide(f, sys.argv[3])
    elif sys.argv[2:3] == ["unhide"]: hide(f, sys.argv[3], False)
    else: archive(f)
