"""Let Explore leave out Logan's city-wide footpath strips (window.anLiteRoads), in town3d/logan/logan-model.js.

Ash's iPhone, 11 December 2026: Logan closed itself about 10 s in, every time or nearly, holding about 231 MB of 3D shapes at
the lowest quality (crash notes from version 382a901). The roads builder makes a footpath strip either side of every road in the
city, 20 MB of it, drawn only below 1,500 m. With window.anLiteRoads set (Explore sets it for Logan on a touch screen at low
quality), that loop makes none; the footpaths mesh is still there, empty.

logan-model.js is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this
again after one, and raise logan-model.js?v= in app.html and beta/app.html.

    python3 tools/logan/lite_paths.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/lite_paths.py --check    # says whether the bundle already holds it
"""
import sys
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[2] / "town3d" / "logan" / "logan-model.js"
OLD = "const r=new Cn,o=N(12434098);for(const c of[1,2,3,4])for(const d of s[c]){"
NEW = "const r=new Cn,o=N(12434098);for(const c of window.anLiteRoads?[]:[1,2,3,4])for(const d of s[c]){"


def main():
    b = BUNDLE.read_text(encoding="utf8")
    if NEW in b:
        print("logan-model.js holds lite_paths.")
        return
    if "--check" in sys.argv:
        raise SystemExit("logan-model.js lacks tools/logan/lite_paths.py's patch: run it")
    if b.count(OLD) != 1:
        raise SystemExit("logan-model.js has changed shape: %r is there %d times." % (OLD, b.count(OLD)))
    BUNDLE.write_text(b.replace(OLD, NEW), encoding="utf8")
    print("logan-model.js: the footpath strips can be left out (window.anLiteRoads)")


if __name__ == "__main__":
    main()
