"""Give Logan's model handle a way to reach the model inside it (lgDebug), in town3d/logan/logan-model.js.

Ash, 11 December 2026: Logan died on his iPhone 12 s in, while drawing, with no script error. Explore's crash note (an3d-crumb in
app.html) records what the 3D scene holds once a second so the next note says what filled the phone, but the handle the bundle
returns hides the model, its renderer and its scene. This adds lgDebug: () => the model, which only the crash note reads.

logan-model.js is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this
again after one, and raise logan-model.js?v= in app.html and beta/app.html.

    python3 tools/logan/debug_handle.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/debug_handle.py --check    # says whether the bundle already holds it
"""
import sys
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[2] / "town3d" / "logan" / "logan-model.js"
OLD = "return d.init(),{ready:c,setCamera:"
NEW = "return d.init(),{ready:c,lgDebug:()=>d,setCamera:"


def main():
    b = BUNDLE.read_text(encoding="utf8")
    if NEW in b:
        print("logan-model.js holds debug_handle.")
        return
    if "--check" in sys.argv:
        raise SystemExit("logan-model.js lacks tools/logan/debug_handle.py's patch: run it")
    if b.count(OLD) != 1:
        raise SystemExit("logan-model.js has changed shape: %r is there %d times." % (OLD, b.count(OLD)))
    BUNDLE.write_text(b.replace(OLD, NEW), encoding="utf8")
    print("logan-model.js: the handle has lgDebug")


if __name__ == "__main__":
    main()
