#!/usr/bin/env python3
"""Let a picture be laid over Logan's ground: town3d/logan/logan-model.js.

Services' satellite, heat, moisture and ground change layers (town3d/logan/eo/) are pictures over the model's whole box,
in its own lon/lat grid. Drawn as a mesh they would cut into the terrain or float over it; drawn inside the ground's own
shader they sit exactly on it at every distance. This patch adds that:

- three uniforms the ground's shader reads (the picture, how strongly it shows, and whether to keep the ground's light
  and dark under it), shared by every Logan model on the page, so the sharper model that swaps in shows the same picture;
- `setOverlay(image, { opacity, shade })` on the model (null takes it away), and on the Explore adapter
  `setOverlay`, `overlayOpacity` and `pickGround(clientX, clientY)` (the ground under a point on the screen).

logan-model.js is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run
this again after one (after canopy.py).

    python3 tools/logan/overlay.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/overlay.py --check    # says whether the bundle already holds it

After changing the bundle, raise ?v= on logan-model.js in app.html and beta/app.html (TOWNS) so phones fetch it.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BUNDLE = ROOT / "town3d" / "logan" / "logan-model.js"

# (anchor, what goes in, before or after the anchor)
UNIFORMS = "const lgOver={map:{value:null},on:{value:0},shade:{value:0}};"
SHADER = """\
          { // lgOverlay: a picture laid over the ground (Services: satellite, heat, moisture, ground change)
            if (uLgOverOn > 0.0) {
              vec2 lgOuv = vec2((vWPos.x + uSize.x * 0.5) / uSize.x, 1.0 - (vWPos.z + uSize.y * 0.5) / uSize.y);
              vec4 lgO = texture2D(uLgOver, lgOuv);
              vec3 lgOc = lgO.rgb;
              // a data layer keeps the ground's own light and dark under it, so the streets and hills still read
              if (uLgOverShade > 0.5) lgOc *= 0.72 + 0.56 * clamp(dot(c, vec3(0.299, 0.587, 0.114)) * 2.6, 0.0, 1.0);
              float lgIn = step(0.0, lgOuv.x) * step(lgOuv.x, 1.0) * step(0.0, lgOuv.y) * step(lgOuv.y, 1.0);
              c = mix(c, lgOc, lgO.a * uLgOverOn * lgIn);
            }
          } // lgOverlay end
"""
METHOD = ("setOverlay(t,e={}){const n=lgOver.map.value;if(t){const s=new Fe(t);s.colorSpace=\"srgb\",s.anisotropy=8,s.needsUpdate=!0,"
          "lgOver.map.value=s,lgOver.on.value=e.opacity??1,lgOver.shade.value=e.shade?1:0}else lgOver.map.value=null,lgOver.on.value=0;"
          "n&&n!==lgOver.map.value&&n.dispose(),this.dirty=!0}")
ADAPTER = "setOverlay:(f,h)=>d.setOverlay(f,h),overlayOpacity:f=>{lgOver.on.value=f,d.dirty=!0},pickGround:(f,h)=>d.groundPoint(f,h),"

PATCHES = [
    ("function T_(i,t,e){", UNIFORMS, "before"),
    ("u.uniforms.uTime=e,u.vertexShader=", "u.uniforms.uLgOver=lgOver.map,u.uniforms.uLgOverOn=lgOver.on,u.uniforms.uLgOverShade=lgOver.shade,", "inside"),
    ("uniform float uTime;\n${A_}`", "uniform sampler2D uLgOver;\nuniform float uLgOverOn;\nuniform float uLgOverShade;\n", "inside2"),
    ('          diffuseColor.rgb = c;\n        }`).replace("#include <roughnessmap_fragment>"', SHADER, "before"),
    ("setLayerVisible(t,e){", METHOD, "before"),
    ("setFloodLevel:f=>d.setFloodLevel(f),", ADAPTER, "after"),
]


def apply(bundle):
    for anchor, text, where in PATCHES:
        if text in bundle:  # (already in: a second run changes nothing)
            continue
        if bundle.count(anchor) != 1:
            raise SystemExit(f"The bundle has changed shape: {anchor[:50]!r} must be there once.")
        i = bundle.index(anchor)
        if where == "before":
            bundle = bundle[:i] + text + bundle[i:]
        elif where == "after":
            bundle = bundle[:i + len(anchor)] + text + bundle[i + len(anchor):]
        elif where == "inside":  # after "u.uniforms.uTime=e,"
            j = i + len("u.uniforms.uTime=e,")
            bundle = bundle[:j] + text + bundle[j:]
        elif where == "inside2":  # after "uniform float uTime;\n"
            j = i + len("uniform float uTime;\n")
            bundle = bundle[:j] + text + bundle[j:]
    return bundle


def main():
    bundle = BUNDLE.read_text(encoding="utf8")
    out = apply(bundle)
    if out == bundle:
        print("logan-model.js already holds the ground overlay (%d bytes)." % len(bundle))
        return
    if "--check" in sys.argv:
        raise SystemExit("logan-model.js does not hold tools/logan/overlay.py's ground overlay: run tools/logan/overlay.py")
    BUNDLE.write_text(out, encoding="utf8")
    print("logan-model.js: %d -> %d bytes" % (len(bundle), len(out)))


if __name__ == "__main__":
    main()
