#!/usr/bin/env python3
"""Show the bare ground in Logan's model (setBare), for the satellite layers, in town3d/logan/logan-model.js.

Ash, 10 December 2026: "If I select satellite auto go to free view and hide the model, show sat images. Remove see through for
this". The satellite, heat, moisture and ground change pictures are laid on the ground, under the buildings, trees and cars, so
they were shown at half strength ("See through") to be seen past them. setBare(true) shows the ground alone (and the sky), so
the picture shows whole; setBare(false) puts the model back. It works with the camera's layers, as the LiDAR does: the ground
and the lights are also on layer 2, and the camera looks at layer 2 alone. While the LiDAR alone is showing (layer 1) it is
left as it is.

logan-model.js is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this
again after one.

    python3 tools/logan/bare.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/bare.py --check    # says whether the bundle already holds it
"""
import sys
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[2] / "town3d" / "logan" / "logan-model.js"
PATCHES = [
    ('f.receiveShadow=!0,f.name="terrain";', 'f.receiveShadow=!0,f.name="terrain",f.layers.enable(2);'),
    ("setPoints(t){const e=this.lgPts;",
     "setBare(t){this.lgBare=!!t;this.scene.traverse(o=>{(o.isLight||o.name===\"terrain\")&&o.layers.enable(2)});"
     "this.atmosphere&&this.atmosphere.sky.layers.enable(2);if(this.camera.layers.mask!==2){this.camera.layers.set(t?2:0);"
     "this.lgPts&&!t&&this.camera.layers.enable(1)}this.dirty=!0}setPoints(t){const e=this.lgPts;"),
    ("setPoints:f=>d.setPoints(f),", "setPoints:f=>d.setPoints(f),setBare:f=>d.setBare(f),"),
]


def main():
    bundle = BUNDLE.read_text(encoding="utf8")
    todo = [(o, n) for o, n in PATCHES if n not in bundle]
    for o, _ in todo:
        if bundle.count(o) != 1:
            raise SystemExit("The bundle has changed shape: %r is there %d times." % (o[:50], bundle.count(o)))
    if "--check" in sys.argv or not todo:
        print("logan-model.js %s setBare." % ("holds" if not todo else "lacks %d part(s) of" % len(todo)))
        return
    for o, n in todo:
        bundle = bundle.replace(o, n)
    BUNDLE.write_text(bundle, encoding="utf8")
    print("logan-model.js: setBare added (%d bytes)" % BUNDLE.stat().st_size)


if __name__ == "__main__":
    main()
