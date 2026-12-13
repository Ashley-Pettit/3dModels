"""Let Moorooka's sign and shopfront pictures go from memory once they're on the graphics card, and draw them again if needed.

Ash, 13 December 2026: "Moorooka: about 170 MB of sign and shopfront pictures, plus 1.3 million triangles of buildings. Optimise if
you can but don't remove remove buildings or signs".

Every sign, tall sign and shopfront the app hands the model (townShops in app.html: about 560 canvases) and the square's own signs
(Kn in the model: 14) stayed in memory as canvases after the graphics card had its own copy: about 150 MB held twice over. This makes
the model call window.anFreePic (app.html) for each picture it makes a texture of:
- addParts: each part's map;
- Kn: the square's signs, which also get __redraw (the same drawing again, on the same canvas).
anFreePic only lets go a canvas that can be drawn again (__redraw), and draws it again before any upload that finds it gone: a graphics
change (Auto) replays the shops into a new model, with the same canvases.

The bundle is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this again after one,
and raise moorooka-model.js?v= in app.html and beta/app.html.
    python3 tools/moorooka/free_pictures.py            # patches town3d/moorooka/moorooka-model.js
    python3 tools/moorooka/free_pictures.py --check    # says whether it already holds it
"""
import sys
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[2] / "town3d" / "moorooka" / "moorooka-model.js"
SWAPS = [
    # addParts: each part's picture
    ("a.anisotropy=4,a.needsUpdate=!0);",
     "a.anisotropy=4,a.needsUpdate=!0,window.anFreePic&&window.anFreePic(a)/*mooFreePics*/);"),
    # the square's signs: drawn again the same way if they're needed again
    ('function Kn(i,t,e){const n=document.createElement("canvas");n.width=i*ca,n.height=t*ca;const s=n.getContext("2d");s.scale(ca,ca),'
     'e(s,i,t);const r=new Rr(n);return r.colorSpace=Te,r.anisotropy=8,r}',
     'function Kn(i,t,e){const n=document.createElement("canvas");n.width=i*ca,n.height=t*ca;const s=n.getContext("2d");s.scale(ca,ca),'
     'e(s,i,t);n.__redraw=()=>{n.width=i*ca,n.height=t*ca;const g=n.getContext("2d");g.scale(ca,ca),e(g,i,t)};const r=new Rr(n);'
     'return r.colorSpace=Te,r.anisotropy=8,window.anFreePic&&window.anFreePic(r)/*mooFreePics*/,r}'),
]


def main():
    check = "--check" in sys.argv
    b = BUNDLE.read_text(encoding="utf8")
    todo = [(old, new) for old, new in SWAPS if new not in b]
    if check:
        print("moorooka-model.js " + ("holds free_pictures." if not todo else "needs free_pictures."))
        sys.exit(1 if todo else 0)
    for old, new in todo:
        if b.count(old) != 1:
            raise SystemExit("moorooka-model.js has changed shape: %r is there %d times." % (old[:60], b.count(old)))
        b = b.replace(old, new)
    if todo:
        BUNDLE.write_text(b, encoding="utf8")
    print("moorooka-model.js: %d patched, %d already there." % (len(todo), len(SWAPS) - len(todo)))


if __name__ == "__main__":
    main()
