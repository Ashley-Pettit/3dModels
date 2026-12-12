#!/usr/bin/env python3
"""Let the LiDAR square stand in place of the model: setCut, in town3d/logan/logan-model.js.

Ash, 12 December 2026: "What I want it to see the lidar piece in place of the model". The LiDAR (Satellite > LiDAR here,
or Logan's LiDAR button) was drawn either over the model ("See through", dots on the houses) or with the whole model
hidden (a 200 m square alone in the dark). This adds `setCut(planes)` to the model and its handle: the model's own
static parts (ground, roads, rail, buildings, trees, street life, the precinct and the detail areas) are cut away inside
a box, so the LiDAR square shows where they were and the rest of the town stays round it. What the app puts in the
scene ("guest": you, the traffic, people, the app's cars), the LiDAR's points, the lights and a shader without three.js's
clipping (the sky) are left whole.

`planes` is six [nx, ny, nz, c], each a side of the box with its normal outward: a point is cut when n.p + c < 0 for all
six (three.js clipping with clipIntersection). `setCut(null)` cuts nothing (the first plane is moved where no point is
on its inner side), without compiling anything again. The first cut gives each material its clipping planes, which
compiles their programs again once (about 30 at phone size); later cuts only move the planes. Call it again while a
cut is on to give parts added since (street life further on, a sharper ground) their planes too.

logan-model.js is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run
this again after one, and raise logan-model.js?v= in app.html and beta/app.html.

    python3 tools/logan/lidar_cut.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/lidar_cut.py --check    # says whether the bundle already holds it
"""
import sys
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[2] / "town3d" / "logan" / "logan-model.js"

METHOD = (
    'setCut(t){/*lgCut*/const P=this.lgCutP||(this.lgCutP=[0,1,2,3,4,5].map(()=>({normal:{x:1,y:0,z:0},constant:1e9})));'
    'if(!t||t.length!==6){P[0].normal.x=1,P[0].normal.y=0,P[0].normal.z=0,P[0].constant=1e9;this.dirty=!0;return}'
    'for(let k=0;k<6;k++){const q=t[k];P[k].normal.x=q[0],P[k].normal.y=q[1],P[k].normal.z=q[2],P[k].constant=q[3]}'
    'this.renderer.localClippingEnabled=!0;'
    'for(const c of this.scene.children){if(c.name==="guest"||c.name==="lidar-points"||c.isLight)continue;'
    'c.traverse(o=>{for(const m of[].concat(o.material||[])){if(!m||m.clippingPlanes===P)continue;'
    'if(m.isShaderMaterial&&!/clipping_planes_fragment/.test(m.fragmentShader||""))continue;'
    'm.clippingPlanes=P,m.clipIntersection=!0,m.needsUpdate=!0}})}'
    'this.dirty=!0}'
)
PATCHES = [
    ('setPoints:f=>d.setPoints(f),', 'setPoints:f=>d.setPoints(f),setCut:f=>d.setCut(f),'),
    ('setPoints(t){const e=this.lgPts;', METHOD + 'setPoints(t){const e=this.lgPts;'),
]


def main():
    b = BUNDLE.read_text(encoding="utf8")
    todo = [(o, n) for o, n in PATCHES if n not in b]
    if "--check" in sys.argv:
        if todo:
            raise SystemExit("logan-model.js lacks tools/logan/lidar_cut.py's patch: run it")
        print("logan-model.js holds lidar_cut.")
        return
    if not todo:
        print("logan-model.js already holds lidar_cut.")
        return
    for o, n in todo:
        if b.count(o) != 1:
            raise SystemExit("logan-model.js has changed shape: %r is there %d times." % (o[:60], b.count(o)))
        b = b.replace(o, n)
    BUNDLE.write_text(b, encoding="utf8")
    print("logan-model.js: setCut added (the LiDAR square in place of the model)")


if __name__ == "__main__":
    main()
