#!/usr/bin/env python3
"""The ?v= on Moorooka's map, its heights and its ground pictures, in Moorooka's line of TOWNS in app.html. Run it after changing any of them.

    python3 tools/moorooka/versions.py            # writes them
    python3 tools/moorooka/versions.py --check    # says which are out of date, and fails if any is

Each is the start of the file's own SHA-256, as Inverloch's are, so it changes when the file does and only then. Without them a phone could put a new model
together with a map it had kept from before the update, for as long as it keeps files (10 minutes, on GitHub Pages): a driveway with no gap in its kerb, or a
kerb across the road. ground-1k.webp is the ground picture a phone gets in place of ground.webp. The model's own ?v= is a number, and goes up by hand.
tools/test-inverloch-moorooka-ground.mjs checks them.
"""
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
APP, TOWN = ROOT / "app.html", ROOT / "town3d/moorooka"
FILES = ("town.json", "height.png", "ground.webp", "ground-1k.webp")


def main():
    s = APP.read_text(encoding="utf-8")
    lines = re.findall(r'^    moo: \{ lib: "MoorookaModel".*$', s, re.M)
    if len(lines) != 1:
        sys.exit(f"{len(lines)} lines for Moorooka in TOWNS, not 1")
    line = new = lines[0]
    old = []
    for name in FILES:
        v = hashlib.sha256((TOWN / name).read_bytes()).hexdigest()[:8]
        at = re.findall(rf'"{re.escape(name)}\?v=(\w+)"', new)
        if len(at) != 1:
            sys.exit(f"{len(at)} places for {name}?v= in Moorooka's line, not 1")
        if at[0] != v:
            old.append(f"{name}: {at[0]}, now {v}")
            new = new.replace(f'"{name}?v={at[0]}"', f'"{name}?v={v}"')
    if not old:
        print("Moorooka's versions are up to date")
    elif "--check" in sys.argv:
        sys.exit("out of date in app.html (run tools/moorooka/versions.py): " + "; ".join(old))
    else:
        APP.write_text(s.replace(line, new), encoding="utf-8")
        print("\n".join(old))


if __name__ == "__main__":
    main()
