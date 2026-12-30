"""What's new, in Settings, for each town (it was New to check, and only Ash and his testers saw it, till 30 December 2026: "Make whats new public"): puts in the build when each thing went live, so the newest is first.

- A new thing is a file of its own in new-to-check/ (CLAUDE.md, "What's new: add what you change"). Everybody sees it, unless it says "for": "admin". It went live when that file first came into main, which git knows.
- What was there before is in the lists in app.html (INV_NEW, LOGAN_NEW, MOO_NEW), and new_to_check_before.json says when each of those did, as far back as 23 December 2026.

It was one list in app.html that every thread put its own at the top of. They clashed, so they went in a few lines down, and nothing sorted them: the newest could be 27th with
only the first five showing (Ash, 29 December 2026: "check why these things haven't been going into" it).
"""
import json
import re
import subprocess
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

LISTS = {"inv": "INV_NEW", "logan": "LOGAN_NEW", "moo": "MOO_NEW"}
SLOT = "const NEW_AT = {};"
FOLDER = "new-to-check"
BRISBANE = timezone(timedelta(hours=10))


def names(app, town):
    """What's in a town's list in app.html, in its order."""
    at = app.index(f"const {LISTS[town]} = [")
    return [json.loads(q) for q in re.findall(r'^\s*\[("(?:[^"\\]|\\.)*"), "', app[at:app.index("\n  ];", at)], re.M)]


def minutes(when):
    """Minutes since 1970 for "2026-12-29T13:28Z", or for the middle of a day in Brisbane if that's all there is ("2026-12-28"). None for ""."""
    if not when:
        return None
    at = datetime.strptime(when, "%Y-%m-%dT%H:%MZ").replace(tzinfo=timezone.utc) if "T" in when else datetime.strptime(when, "%Y-%m-%d").replace(hour=12, tzinfo=BRISBANE)
    return int(at.timestamp() // 60)


def before(root):
    """{town: {name: minutes, or 0 if it's older than anybody wrote down}} for what's in app.html's lists."""
    was = json.loads((Path(root) / "tools" / "pages" / "new_to_check_before.json").read_text(encoding="utf-8"))
    return {town: {name: minutes(when) or 0 for when, mine in days.items() for name in mine} for town, days in was.items()}


def came(root):
    """{file: minutes} for when each file in new-to-check/ came into the main line (only names are read, never what's in them, so it's quick on a copy with no old files in it)."""
    log = subprocess.run(["git", "-c", "core.quotepath=off", "log", "--first-parent", "--diff-merges=first-parent", "--no-renames", "--diff-filter=A", "--name-only", "--format=@%ct", "--", FOLDER],
                         cwd=root, capture_output=True, text=True, encoding="utf-8", check=True).stdout
    out, at = {}, 0
    for line in log.splitlines():
        if line.startswith("@"):
            at = int(line[1:]) // 60
        elif line:
            out.setdefault(line.rsplit("/", 1)[-1], at)  # (newest first, so one taken out and put back is new again)
    return out


def made(root, app, now=None):
    """{town: {"more": [[name, what, x, z, yaw, pitch, minutes], ...], with a 1 after the minutes for one that's only for Ash and his testers, "at": [minutes for each in its list in app.html]}}"""
    root, now = Path(root), int((now or time.time()) // 60)
    was, when, out = before(root), came(root), {t: {"more": [], "at": []} for t in LISTS}
    for f in sorted((root / FOLDER).glob("*.json")):
        mine = json.loads(f.read_text(encoding="utf-8"))
        only = mine.pop("for", None)
        assert only in (None, "admin"), f'{f.name}: "for" can only be "admin"'
        for town, q in mine.items():
            assert town in LISTS and len(q) == 6 and all(isinstance(s, str) and s for s in q[:2]) and all(isinstance(n, (int, float)) for n in q[2:]), f"{f.name}: {town} should be [name, what, x, z, yaw, pitch]"
            out[town]["more"].append([*q, when.get(f.name, now), *([1] if only else [])])  # (not in main yet: now)
    for town in LISTS:
        out[town]["at"] = [was[town].get(n, now) for n in names(app, town)]  # (one nobody dated has only just been put there: tools/test-new-to-check.mjs says where it should go)
    return out


def put(root, body, app):
    assert body.count(SLOT) == 1
    return body.replace(SLOT, f"const NEW_AT = {json.dumps(made(root, app), separators=(',', ':'), ensure_ascii=False)};".replace("</", "<\\/"))
