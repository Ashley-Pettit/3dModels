"""Let Logan's ground cover builder drop its working lists once its shapes are made, in town3d/logan/logan-model.js.

Ash, 11 December 2026: Logan stopped opening on his iPhone ("we have to do memory first"). At phone size, after garbage
collection, 46 MB of Logan's 178 MB of JavaScript memory was the plain lists the ground cover (lawns, paving, bush) is built
from, one set per tile. Their contents are copied into typed arrays for the graphics card, but the material's onBeforeCompile
function is made in the same function, so the lists stayed reachable for as long as the tile does. Emptying them straight
after the copy lets them go; nothing reads them again.

logan-model.js is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this
again after one, and raise logan-model.js?v= in app.html and beta/app.html.

    python3 tools/logan/free_ground.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/free_ground.py --check    # says whether the bundle already holds it
"""
import sys
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[2] / "town3d" / "logan" / "logan-model.js"
OLD = 'c.setAttribute("aKind",new qt(new Float32Array(a),1));const h=new on('
NEW = 'c.setAttribute("aKind",new qt(new Float32Array(a),1));r.length=0,o.length=0,a.length=0;/*lgFreeGround*/const h=new on('


def main():
    b = BUNDLE.read_text(encoding="utf8")
    if NEW in b:
        print("logan-model.js holds free_ground.")
        return
    if "--check" in sys.argv:
        raise SystemExit("logan-model.js lacks tools/logan/free_ground.py's patch: run it")
    if b.count(OLD) != 1:
        raise SystemExit("logan-model.js has changed shape: %r is there %d times." % (OLD[:50], b.count(OLD)))
    BUNDLE.write_text(b.replace(OLD, NEW), encoding="utf8")
    print("logan-model.js: the ground cover lists are let go")


if __name__ == "__main__":
    main()
