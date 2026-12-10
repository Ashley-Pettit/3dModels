#!/usr/bin/env python3
"""Let the app take a parked car out of Logan's model (setRemoved), in town3d/logan/logan-model.js.

The app swaps some parked cars for cars of its own: one in fifty for a striped car, and the gold car. It asks the model to
take its own car away with `setRemoved({ cars: [[x, z], ...] })`, which Moorooka's and Inverloch's models have. Logan's had
nothing by that name, so its car stayed and the app's was drawn into it (Ash, 10 December 2026: "In Logan some of the new
cars are inside other cars. The striped ones", "they were parked in a carpark"). The same call carries the cars an admin
removes in the map editor, which now work in Logan too.

This adds `setRemoved` to the model: each car it names (by the id `nearestCar` gives it, its spot in metres) joins the cars
the model leaves out (the ones being driven already are), one dropped from the list comes back, and only the squares that
hold a car that changed are drawn again. `nearestCar` doesn't find a car that has been taken out. Trees and people in the
call are left alone (Logan's model can't take those out).

logan-model.js is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this
again after one.

    python3 tools/logan/removed.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/removed.py --check    # says whether the bundle already holds it

After changing the bundle, raise ?v= on logan-model.js in app.html and beta/app.html (TOWNS) so phones fetch it.
"""
import sys
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[2] / "town3d" / "logan" / "logan-model.js"

OLD = "nearestCar(t,e,n){let s=null;for(const r of this.carPool.tiles)"
NEW = (
    "setRemoved(t){const e=new Set(((t&&t.cars)||[]).map(i=>`${Math.round(i[0]*10)}_${Math.round(i[1]*10)}`)),"
    "n=this.lgHid||new Set,s=new Set;"
    "for(const i of n)e.has(i)||this.drivenAt.has(i)||(this.carPool.gone.delete(i),s.add(i));"
    "for(const i of e)n.has(i)||this.carPool.gone.has(i)||(this.carPool.gone.add(i),s.add(i));"
    "this.lgHid=e;if(s.size){for(const i of this.carPool.tiles)for(let o=0;o+3<i.flat.length;o+=4)"
    "if(s.has(`${i.flat[o]}_${i.flat[o+1]}`)){i.redo();break}this.dirty=!0}}"
    + OLD
)


# and on the model the app is handed, beside nearestCar
OLD2 = "nearestCar:(f,h,u)=>d.nearestCar(f,h,u),"
NEW2 = "setRemoved:f=>d.setRemoved(f)," + OLD2


def main():
    bundle = BUNDLE.read_text(encoding="utf8")
    todo = [(o, n) for o, n in ((OLD, NEW), (OLD2, NEW2)) if n not in bundle]
    if not todo:
        print("logan-model.js %s setRemoved." % ("holds" if "--check" in sys.argv else "already holds"))
        return
    for o, n in todo:
        if bundle.count(o) != 1:
            raise SystemExit("The bundle has changed shape: %r is there %d times." % (o[:40], bundle.count(o)))
    if "--check" in sys.argv:
        print("logan-model.js lacks %d part(s) of setRemoved." % len(todo))
        return
    for o, n in todo:
        bundle = bundle.replace(o, n)
    BUNDLE.write_text(bundle, encoding="utf8")
    print("logan-model.js: setRemoved added (%d bytes)" % BUNDLE.stat().st_size)


if __name__ == "__main__":
    main()
