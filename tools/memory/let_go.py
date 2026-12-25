"""Let a closed town go: Moorooka's and Logan's models take their "graphics lost" listener off their canvas, and drop their window-size watcher,
when they're disposed.

Ash, 24 December 2026: "Moorooka just crashed for me during a race". Safari keeps a 3D canvas alive for as long as it has a webglcontextlost
listener, even once it's off the page (it might still have that to say), and the listener held the whole model: its shapes, pictures, streets
and collision lists. So on an iPhone no town that closed was ever let go: the light one Moorooka opens on before the sharper one, each one Auto
swapped out mid-game, and each town you left for another. Chrome lets such a canvas go, so it never showed there. Inverloch's model already
takes its own off. Safari also keeps a ResizeObserver's function for as long as anything holds the observer, stopped or not, and the function held
the model, which held the observer: so it's let go of too.

25 December 2026: Chrome let every closed Moorooka go but the first of the page, about 550 MB of it, for as long as the page was open. The list of things
the model can do is a copy of a smaller list with more added, and one of those was a getter (`get floodDrop()`). Chrome keeps the first one's getter with the
two lists' shared layout, and it can see the whole town. Now it's a thing that gives the number when it's used in a sum, as the app does (a plain number
there wouldn't follow floods.json, and a function would be a different thing to Logan's).

The bundles are built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this again after one, and
raise moorooka-model.js?v= and logan-model.js?v= in app.html and beta/app.html.

    python3 tools/memory/let_go.py            # patches town3d/moorooka/moorooka-model.js and town3d/logan/logan-model.js
    python3 tools/memory/let_go.py --check    # says whether both already hold it
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "town3d"
BUNDLES = {
    "moorooka/moorooka-model.js": [
        ('s.addEventListener("webglcontextlost",o=>{o.preventDefault(),this.disposed||this.cb.onError("The browser reclaimed the graphics memory this model was using.")});',
         's.addEventListener("webglcontextlost",this.anLost=o=>{o.preventDefault(),this.disposed||this.cb.onError("The browser reclaimed the graphics memory this model was using.")});'),
        ('this.renderer&&(this.renderer.domElement.removeEventListener("keydown",this.onKey),this.scene.traverse(',
         'this.renderer&&(this.renderer.domElement.removeEventListener("keydown",this.onKey),this.renderer.domElement.removeEventListener("webglcontextlost",this.anLost),this.scene.traverse('),
        ('(t=this.resizeObserver)==null||t.disconnect(),(e=this.labels)', '(t=this.resizeObserver)==null||t.disconnect(),this.resizeObserver=void 0,(e=this.labels)'),
        ('get floodDrop(){return n.floodDrop},setFlood:', 'floodDrop:{valueOf:()=>n.floodDrop},setFlood:')],
    "logan/logan-model.js": [
        ('n.addEventListener("webglcontextlost",h=>{h.preventDefault(),this.disposed||this.cb.onError("The browser reclaimed the graphics memory this map was using.")});',
         'n.addEventListener("webglcontextlost",this.anLost=h=>{h.preventDefault(),this.disposed||this.cb.onError("The browser reclaimed the graphics memory this map was using.")});'),
        ('const t=this.renderer.domElement;t.removeEventListener("keydown",this.onKey),t.removeEventListener("pointerdown",this.onPointerDown),',
         'const t=this.renderer.domElement;t.removeEventListener("keydown",this.onKey),t.removeEventListener("webglcontextlost",this.anLost),t.removeEventListener("pointerdown",this.onPointerDown),'),
        ('(e=this.resizeObserver)==null||e.disconnect(),(n=this.labels)', '(e=this.resizeObserver)==null||e.disconnect(),this.resizeObserver=void 0,(n=this.labels)')],
}


def main():
    check, bad = "--check" in sys.argv, 0
    for name, swaps in BUNDLES.items():
        path = ROOT / name; b = path.read_text(encoding="utf-8"); was = b
        for old, new in swaps:
            if new in b: continue
            if check: bad += 1; print(f"{name} lacks {new[:70]}"); continue
            assert b.count(old) == 1, f"{name}: {b.count(old)} of {old[:90]}"
            b = b.replace(old, new)
        if not check and b != was: path.write_text(b, encoding="utf-8"); print("patched", name)
        elif not bad: print(name, "lets go of itself when it closes")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
