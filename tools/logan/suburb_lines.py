"""Hide Logan's suburb and city boundary lines near the ground, in town3d/logan/logan-model.js.

Ash, 12 December 2026, with a screenshot from a car in a Logan street: "Remove these strange white lines in Logan that sit maybe
2 m above roads. They are in the sky". They are the map's suburb boundaries (white, laid 2 m over the terrain) and the city's own
boundary (3 to 3.5 m over it), drawn for the view from high over the city. At street level they float across the streets and yards.
With this, they show only with the camera 120 m or more over the ground (as the city-wide footpaths show only below 1,500 m).

logan-model.js is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this
again after one, and raise logan-model.js?v= in app.html and beta/app.html.

    python3 tools/logan/suburb_lines.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/suburb_lines.py --check    # says whether the bundle already holds it
"""
import sys
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[2] / "town3d" / "logan" / "logan-model.js"
EDITS = [
    # keep the city boundary's two lines where the frame can reach them
    ("this.scene.add(this.suburbLines,this.divisionLines,a,l)}",
     "this.cityLines=[a,l],this.scene.add(this.suburbLines,this.divisionLines,a,l)}"),
    # each frame, with the camera's height over the ground (a): the lines only from 120 m up
    ("(h=this.roads)!=null&&h.update(a)&&(this.dirty=!0),",
     "(h=this.roads)!=null&&h.update(a)&&(this.dirty=!0),this.suburbLines&&this.suburbLines.visible!==a>=120&&(this.suburbLines.visible=a>=120,"
     "(this.cityLines||[]).forEach(q=>q.visible=a>=120),this.dirty=!0),"),
]


def main():
    b = BUNDLE.read_text(encoding="utf8")
    if all(new in b for _, new in EDITS):
        print("logan-model.js holds suburb_lines.")
        return
    if "--check" in sys.argv:
        raise SystemExit("logan-model.js lacks tools/logan/suburb_lines.py's patch: run it")
    for old, new in EDITS:
        if b.count(old) != 1:
            raise SystemExit("logan-model.js has changed shape: %r is there %d times." % (old, b.count(old)))
        b = b.replace(old, new)
    BUNDLE.write_text(b, encoding="utf8")
    print("logan-model.js: the suburb and city boundary lines show only from 120 m up")


if __name__ == "__main__":
    main()
