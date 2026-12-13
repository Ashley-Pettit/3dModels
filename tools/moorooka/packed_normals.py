"""Keep each corner's normal in 4 bytes, not 12, in what Moorooka's model builds (its buildings, street furniture and the like).

Ash, 13 December 2026: "Moorooka: about 170 MB of sign and shopfront pictures, plus 1.3 million triangles of buildings. Optimise if
you can but don't remove remove buildings or signs".

The model's builder (class se) gives every corner a position, a normal (which way the face points), a colour and a glow, each as
32-bit floats. The normal is a direction, so a whole number from -127 to 127 for each axis is plenty (the graphics card reads it back
as -1 to 1): window.anPackNormals in app.html makes that attribute, as 4 bytes a corner (the 4th unused, so each corner starts on a
4-byte boundary, which iPhones' graphics want). The buildings alone, about 4 million corners counting their near and far versions,
hold about 30 MB less, on the card and off it. Where app.html doesn't have anPackNormals (the beta), the normals stay as they were.

The bundle is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this again after one,
and raise moorooka-model.js?v= in app.html and beta/app.html.
    python3 tools/moorooka/packed_normals.py            # patches town3d/moorooka/moorooka-model.js
    python3 tools/moorooka/packed_normals.py --check    # says whether it already holds it
"""
import sys
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[2] / "town3d" / "moorooka" / "moorooka-model.js"
OLD = 't.setAttribute("normal",new Pe(new Float32Array(this.nor),3))'
NEW = 't.setAttribute("normal",window.anPackNormals?window.anPackNormals(this.nor,Pe)/*mooPackedNormals*/:new Pe(new Float32Array(this.nor),3))'


def main():
    b = BUNDLE.read_text(encoding="utf8")
    done = NEW in b
    if "--check" in sys.argv:
        print("moorooka-model.js " + ("holds packed_normals." if done else "needs packed_normals."))
        sys.exit(0 if done else 1)
    if not done:
        if b.count(OLD) != 1:
            raise SystemExit("moorooka-model.js has changed shape: %r is there %d times." % (OLD[:60], b.count(OLD)))
        BUNDLE.write_text(b.replace(OLD, NEW), encoding="utf8")
    print("moorooka-model.js: " + ("already packed." if done else "patched."))


if __name__ == "__main__":
    main()
