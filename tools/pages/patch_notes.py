"""Patch notes (Settings, About): what's changed in the game, one line for each pull request, by when it went in.

Nobody writes these. They're read from the repository's history as the pages are built, so nothing has to be remembered:
the line is the pull request's title, and what's under it comes from its commits.

It was the last 100 commits, whatever they were. On 29 December 2026 that was four hours' worth, about 40 of them were test
fixes and tidying up, and a change written days before it went in never showed at all (Ash: "i feel the patch notes is often
missing things?", then "Yes, rebuild them"). tools/test-inverloch-patch-notes.mjs fails if a change to the game is left out.
"""
import re
import subprocess
from datetime import datetime, timedelta

DAYS = 7  # back from the version being built, not from today, so there's always something to show. About 600 changes, 135 KB of each page

# Files nobody playing could notice: tests and tools, notes, the workflows, and the apps and review pages that aren't the game
NOT_THE_GAME = re.compile(r"(?:tools|\.github|\.agents|\.claude|desktop|logan-lidar|app-ios|ar-ios|beta)/|(?:.*/)?[^/]*\.md$|LICENSE$|\.git")
# and changes that touch the game's files, but only to look after what's behind it: a title that starts "Behind the scenes:" (CLAUDE.md, "Patch notes").
# Keep this short: whatever it matches isn't shown
BEHIND = re.compile(r"Behind the scenes\b|New to check:|(?:Notes?|Tools?|Tests?|README|WIP)(?: only)?:", re.I)
# main brought into a branch: on main itself there are none, but a branch is checked the same way before it goes in
MAIN = re.compile(r"(?:Merge (?:remote-tracking )?(?:branch )?|Bring (?:in )?)'?(?:origin/)?main\b", re.I)
# the same sort, from the week before that rule (they're too old to show from 5 January 2027: take this out then)
BEHIND_BEFORE = {1537, 1748, 1752, 1992, 1996, 2000}
# A line under a title is left out for less, as the title still says what changed
LOOKING_AFTER = re.compile(r"New to check|\btests?\b|\bnotes\b|\bmain\b(?! street)|\bclash|README|hand-over|Merge pull request", re.I)
# Where the golden car's hidden is for players to find out (Ash, 29 December 2026: "move the golden car somewhere not so obvious")
SECRET = re.compile(r"\b(?:the )?gold(?:en)? car\b", re.I)
PLACE = re.compile(r"\b(?:hid\w*|behind|beside|under|by|near|at|in|on|off|to|park\w*|mov\w*)\b", re.I)


def of_the_game(files):
    return any(f and not NOT_THE_GAME.match(f) for f in files)


def title(text):
    # (without what's only for us: what's on hold, the numbers, and what Ash said or when, as in (Ash: "Polish this"))
    text = re.sub(r"\s*(?:\[skip ci\]|\((?:hold for )?Ash\b[^)]*\)|\(#\d+(?:, *#\d+)*\))", "", text.strip(), flags=re.I)
    text = re.sub(r"^Hold(?: for Ash)?:\s*", "", text)
    if SECRET.search(text) and PLACE.search(SECRET.sub("", text)):
        town = re.match(r"(?:Inverloch|Moorooka|Logan): ", text)
        text = (town.group(0) if town else "") + "a change to the golden car"
    return text[:1].upper() + text[1:]


def patch_notes(commit, here, days=DAYS):
    """[{sha, subject, body, date}], the newest first. Empty if there's no history to read."""
    if not re.fullmatch(r"[0-9a-fA-F]{7,64}", commit or ""):
        return []

    def log(*what):
        out = subprocess.check_output(
            ["git", "log", "--no-renames", "--name-only", "--encoding=UTF-8", "--format=%x01%H%x00%P%x00%cI%x00%s%x00%b%x00", *what, "--"],
            cwd=here, stderr=subprocess.DEVNULL, encoding="utf-8", errors="replace")
        for entry in out.split("\x01")[1:]:
            sha, parents, date, subject, body, files = entry.split("\0")
            yield {"sha": sha, "parents": parents.split(), "date": date, "subject": subject, "body": body, "files": files.strip("\n").split("\n")}

    try:
        now = datetime.fromisoformat(subprocess.check_output(["git", "show", "-s", "--format=%cI", commit], cwd=here, stderr=subprocess.DEVNULL, text=True).strip())
        since = (now - timedelta(days=days)).isoformat()
        # what went into main, one after the other: its merges, each with every file it brought
        went_in = list(log("--first-parent", "--diff-merges=first-parent", f"--since={since}", commit))
        first = went_in[-1]["parents"][:1]
        commits = {c["sha"]: c for c in log("--no-merges", commit, *(f"^{p}" for p in first))}
        parents = dict(line.split(" ", 1) if " " in line else (line, "") for line in subprocess.check_output(
            ["git", "rev-list", "--parents", commit, *(f"^{p}" for p in first)], cwd=here, stderr=subprocess.DEVNULL, text=True).splitlines())
    except (OSError, ValueError, IndexError, subprocess.CalledProcessError):
        return []

    notes, taken = [], {c["sha"] for c in went_in}
    for change in reversed(went_in):  # (the oldest first, so a commit counts for the pull request that brought it in)
        mine, look = [], change["parents"][1:]
        while look:
            sha = look.pop()
            if sha in taken or sha not in parents:
                continue
            taken.add(sha)
            look += parents[sha].split()
            if sha in commits:
                mine.append(commits[sha])
        merged = re.match(r"Merge pull request #(\d+) from ", change["subject"])
        name = title(change["body"].strip().split("\n")[0] if merged else change["subject"])
        if not name or not of_the_game(change["files"]) or BEHIND.match(name) or "[skip ci]" in change["subject"] or MAIN.match(change["subject"]):
            continue
        if merged and int(merged.group(1)) in BEHIND_BEFORE:
            continue
        # What it was made of, in order, when that says more than the title does. (Not what's written under a commit's first line: that's for
        # whoever works on it next, and quotes Ash)
        mine = sorted((c for c in mine if of_the_game(c["files"]) and not LOOKING_AFTER.search(c["subject"]) and not BEHIND.match(c["subject"]) and not MAIN.match(c["subject"])),
                      key=lambda c: datetime.fromisoformat(c["date"]))
        if re.match(r"Merge (?:remote-tracking )?branch ", name) and mine:  # (merged by hand, with no title: its last commit's)
            name = title(mine[-1]["subject"])
        parts = [p for p in dict.fromkeys(title(c["subject"]) for c in mine) if p != name]
        body = "\n".join("• " + p for p in parts) if len(parts) > 1 else "".join(parts)
        notes.append({"sha": change["sha"][:7], "subject": name, "body": body, "date": change["date"]})
    return notes[::-1]


if __name__ == "__main__":  # python3 tools/pages/patch_notes.py [commit]: have a look at them
    import json
    import os
    import sys
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), *([os.pardir] * 2)))
    found = patch_notes(subprocess.check_output(["git", "rev-parse", sys.argv[1] if len(sys.argv) > 1 else "HEAD"], cwd=root, text=True).strip(), root)
    for note in found:
        print(note["date"][:16], note["sha"], note["subject"])
    print(len(found), "changes,", len(json.dumps(found, separators=(",", ":"))) // 1000, "KB")
