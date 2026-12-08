#!/usr/bin/env python3
"""Let Logan's model show a LiDAR point cloud in place of itself: town3d/logan/logan-model.js.

Explore Logan's Satellite list has LiDAR: in Free view, Queensland's 1 m LiDAR ground round where you look, live from the
Queensland Government's elevation service, drawn as points with Free view's own controls (Ash, 9 December 2026: "The LiDAR
viewer should use the same controls as free view and stay in the main app, but change the model to instead be LiDAR",
then "In free view toggle model or lidar"). town3d/logan/eo/eo.mjs reads the heights and colours the points; this patch
draws them:

- `setPoints({ pos, col, origin, size, only })` on the model and on the Explore adapter: pos the points' x, y, z (metres,
  from origin, a Float32Array), col their colours (a Uint8Array, three to a point), size how far apart they are (each is
  drawn about that wide at any distance). With only (the default) the model is hidden and the points stand in its place
  under the same sky; only: false draws them over it. `setPoints(null)` takes them away and shows the model again.
- The points are on the camera's layer 1 and everything else stays on layer 0, so hiding the model is a layer switch:
  nothing of it is changed or rebuilt. The sky goes on both.

logan-model.js is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run
this again after one (after overlay.py).

    python3 tools/logan/lidar.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/lidar.py --check    # says whether the bundle already holds it

After changing the bundle, raise ?v= on logan-model.js in app.html and beta/app.html (TOWNS) so phones fetch it.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BUNDLE = ROOT / "town3d" / "logan" / "logan-model.js"

SHADERS = ("const lgPtsV=`attribute vec3 aCol;\nuniform float uSize;\nuniform float uScale;\nvarying vec3 vCol;\nvoid main() {\n"
           "  vCol = aCol;\n  vec4 mv = modelViewMatrix * vec4(position, 1.0);\n  gl_Position = projectionMatrix * mv;\n"
           "  gl_PointSize = clamp(uSize * uScale / max(-mv.z, 0.1), 1.0, 48.0);\n}`,"
           "lgPtsF=`varying vec3 vCol;\nvoid main() { gl_FragColor = vec4(vCol, 1.0); }`;")
METHOD = ("setPoints(t){const e=this.lgPts;if(e){this.scene.remove(e),e.geometry.dispose(),e.material.dispose(),this.lgPts=null}"
          "if(t&&t.pos&&t.pos.length){const n=new we;n.setAttribute(\"position\",new qt(t.pos,3)),n.setAttribute(\"aCol\",new qt(t.col,3,!0)),n.computeBoundingSphere();"
          "const s=new ii({uniforms:{uSize:{value:t.size||1},uScale:{value:1}},vertexShader:lgPtsV,fragmentShader:lgPtsF}),r=new Qt(n,s);"
          "r.isMesh=!1,r.isPoints=!0,r.name=\"lidar-points\",r.layers.set(1),r.position.set(...(t.origin||[0,0,0])),"
          "r.onBeforeRender=(o,a,l)=>{s.uniforms.uScale.value=o.domElement.height/(2*Math.tan(l.fov*Math.PI/360))},"
          "this.scene.add(r),this.lgPts=r}const o=!!this.lgPts&&!!t&&t.only!==!1;this.camera.layers.set(o?1:0),this.lgPts&&!o&&this.camera.layers.enable(1),"
          "this.atmosphere&&this.atmosphere.sky.layers.enable(1),this.dirty=!0}")
ADAPTER = "setPoints:f=>d.setPoints(f),"

PATCHES = [
    ("const lgOver={map:{value:null},on:{value:0},shade:{value:0}};", SHADERS, "after"),
    ("setLayerVisible(t,e){", METHOD, "before"),
    ("setOverlay:(f,h)=>d.setOverlay(f,h),", ADAPTER, "after"),
]


def apply(bundle):
    for anchor, text, where in PATCHES:
        if text in bundle:  # (already in: a second run changes nothing)
            continue
        if bundle.count(anchor) != 1:
            raise SystemExit("The bundle has changed shape: %r is there %d times (run overlay.py first)." % (anchor[:60], bundle.count(anchor)))
        bundle = bundle.replace(anchor, text + anchor if where == "before" else anchor + text)
    return bundle


def main():
    bundle = BUNDLE.read_text(encoding="utf8")
    out = apply(bundle)
    if "--check" in sys.argv:
        print("logan-model.js %s the LiDAR points patch." % ("holds" if out == bundle else "lacks"))
        return
    if out == bundle:
        print("logan-model.js already holds the LiDAR points patch (%d bytes)." % len(bundle))
        return
    BUNDLE.write_text(out, encoding="utf8")
    print("logan-model.js: %d -> %d bytes" % (len(bundle), len(out)))


if __name__ == "__main__":
    main()
