#!/usr/bin/env python3
"""Let the app switch off Logan's street life (setStreetLife), in town3d/logan/logan-model.js.

Ash, 12 December 2026: "In Logan I want settings to turn off cars, people, planes, heli a single toggle. Free up memory if off".
The app puts away its own moving cars, planes and helicopters; this lets it ask the model to drop its own share:

- the parked cars along the kerbs and in the car parks (the car pool): with `setStreetLife(false)` every square that holds
  cars is drawn again without them, so their geometry is let go, and new squares made as you move have none. `nearestCar`
  finds nothing while they're off, so there is no parked car to get into. `setStreetLife(true)` brings them back.
- the people and cars that walk and drive round the council precinct (the "precinct-movers" groups): taken out of the
  scene and their geometry let go. They don't come back until the model is opened again.

The cars being driven already (`driveCar`), the street lights and everything else are left alone.

logan-model.js is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this
again after one (after removed.py, whose setRemoved it sits beside).

    python3 tools/logan/life.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/life.py --check    # says whether the bundle already holds it

After changing the bundle, raise ?v= on logan-model.js in app.html and beta/app.html (TOWNS) so phones fetch it.
"""
import sys
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[2] / "town3d" / "logan" / "logan-model.js"

# the parked cars' filter: none at all while the pool is off
OLD1 = "const dh=(i,t)=>i!=null&&i.gone.size?"
NEW1 = "const dh=(i,t)=>i!=null&&i.off?[]:i!=null&&i.gone.size?"

# the switch itself, and nearestCar finding nothing while it's off
OLD2 = "nearestCar(t,e,n){let s=null;for(const r of this.carPool.tiles)"
NEW2 = (
    "setStreetLife(t){const e=!t;if(!!this.carPool.off===e)return;this.carPool.off=e;"
    "for(const n of this.carPool.tiles)n.redo();"
    "if(e){const n=[];this.scene.traverse(s=>{s.name===\"precinct-movers\"&&n.push(s)});"
    "for(const s of n){s.traverse(r=>{r.geometry&&r.geometry.dispose()});s.parent&&s.parent.remove(s)}}"
    "this.dirty=!0}"
    "nearestCar(t,e,n){if(this.carPool.off)return null;let s=null;for(const r of this.carPool.tiles)"
)

# and on the model the app is handed, beside setRemoved
OLD3 = "setRemoved:f=>d.setRemoved(f),"
NEW3 = "setStreetLife:f=>d.setStreetLife(f)," + OLD3


def main():
    bundle = BUNDLE.read_text(encoding="utf8")
    todo = [(o, n) for o, n in ((OLD1, NEW1), (OLD2, NEW2), (OLD3, NEW3)) if n not in bundle]
    if not todo:
        print("logan-model.js %s setStreetLife." % ("holds" if "--check" in sys.argv else "already holds"))
        return
    for o, n in todo:
        if bundle.count(o) != 1:
            raise SystemExit("The bundle has changed shape: %r is there %d times." % (o[:40], bundle.count(o)))
    if "--check" in sys.argv:
        print("logan-model.js lacks %d part(s) of setStreetLife." % len(todo))
        return
    for o, n in todo:
        bundle = bundle.replace(o, n)
    BUNDLE.write_text(bundle, encoding="utf8")
    print("logan-model.js: setStreetLife added (%d bytes)" % BUNDLE.stat().st_size)


if __name__ == "__main__":
    main()
