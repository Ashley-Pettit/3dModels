"""On a phone, let Moorooka's model keep fewer ground pictures it has walked away from, in town3d/moorooka/moorooka-model.js.

Ash, 13 December 2026: "Look to do other improvements to the other towns. mark them high risk", after Inverloch's memory was
measured ("Inverloch is slightly laggy, what is using mem"). Moorooka's model holds its close-up ground pictures in two levels:
the 2048 px detail tiles (26.7 MB of graphics memory each, with mipmaps) and the 1024 px sharp ground blocks (6.7 MB each).
Each level draws the ones near you (`slots`) and keeps more it has walked away from (`keep`), so coming back doesn't load them
again: at medium, 2 detail tiles drawn and 4 kept (up to 160 MB), and 4 blocks drawn and 6 kept (up to 67 MB). On a phone
(`window.anSmallGround`, a touch screen, set by app.html) it now keeps 1 detail tile and 2 blocks: up to 80 MB and 40 MB.
Walking back loads a picture again (from the browser's cache) instead.

moorooka-model.js is patched in place, so a rebuild from source loses this: run this again after one, and raise
moorooka-model.js?v= in app.html.

    python3 tools/moorooka/phone_tiles.py            # writes town3d/moorooka/moorooka-model.js
    python3 tools/moorooka/phone_tiles.py --check    # says whether the bundle already holds it
"""
import sys
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[2] / "town3d" / "moorooka" / "moorooka-model.js"
PATCHES = [
    # the detail tiles: keep 1 on a phone, not 4
    ('slots:n==="low"?1:n==="medium"?2:Fs,reach:1400,near:1.6,keep:n==="low"?1:4,',
     'slots:n==="low"?1:n==="medium"?2:Fs,reach:1400,near:1.6,keep:n==="low"||window.anSmallGround?1:4/*mooPhoneTiles*/,'),
    # the sharp ground's blocks: keep 2 on a phone, not 6
    ('slots:Kh,reach:650,near:1.7,keep:6,',
     'slots:Kh,reach:650,near:1.7,keep:window.anSmallGround?2:6/*mooPhoneTiles*/,'),
]


def main():
    b = BUNDLE.read_text(encoding="utf8")
    if all(new in b for _, new in PATCHES):
        print("moorooka-model.js holds phone_tiles.")
        return
    if "--check" in sys.argv:
        raise SystemExit("moorooka-model.js lacks tools/moorooka/phone_tiles.py's patch: run it")
    for old, new in PATCHES:
        if new in b:
            continue
        if b.count(old) != 1:
            raise SystemExit("moorooka-model.js has changed shape: %r is there %d times." % (old[:50], b.count(old)))
        b = b.replace(old, new)
    BUNDLE.write_text(b, encoding="utf8")
    print("moorooka-model.js: a phone keeps fewer ground pictures")


if __name__ == "__main__":
    main()
