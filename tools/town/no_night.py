"""Take the night out of the town models, and the memory it held, in the bundles Explore loads.

Ash, 13 December 2026: "Remove day and night from all the 3d models. Should be already out of Logan. Free up the memory".
Explore always shows midday now (app.html and beta/app.html), so everything the models keep only for the dark is dead weight:

- **Lit windows and lamp heads (every town).** Each mesh the models build carried a "glow" number per corner, uploaded to the
  graphics card and multiplied by the night (0 at midday). The builders no longer make it, and the shader reads 0 instead, so
  the card holds 4 bytes less per corner of every building, fence, car and lamp. In Logan and Moorooka the builders don't
  collect the numbers at all, so the plain lists they're built from are a tenth smaller while the town loads. Inverloch still
  collects them, because its roads reuse that channel for the asphalt's look (`aAsphalt`): its road builder keeps it.
- **Light pools under the street lamps (Moorooka, Inverloch).** A 34 m glowing square on the ground under every lamp, drawn
  every frame at no opacity in daylight. They're no longer drawn (no instances, hidden).
- **Logan's city lights picture.** The 2048 x 1728 picture of where the street lights are was handed to the ground's shader,
  only to glow at night, so the graphics card held it (about 19 MB with its mipmaps). The ground no longer uses it: it's read
  once for where the town is built up (which the bush cover needs) and then let go.

The bundles are built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this again
after one, and raise each bundle's ?v= in app.html and beta/app.html.

    python3 tools/town/no_night.py            # patches the bundles below
    python3 tools/town/no_night.py --check    # says whether they all hold it
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "town3d"
MARK = "/*noNight*/"

# (what, pattern, replacement): each pattern must match exactly once in a bundle it applies to
GLOW_SHADER = [
    ("glow shader: no glow attribute", re.escape("`#include <common>\nattribute float glow;\nvarying float vGlow;`"),
     "`#include <common>\nvarying float vGlow;`"),
    ("glow shader: no glow at all", re.escape("`#include <begin_vertex>\nvGlow = glow;`"),
     "`#include <begin_vertex>\nvGlow = 0.0;`"),
]
# the glow channel only where a builder is asked for it (anGlow), which in Logan and Moorooka is never
GLOW_BUILD = ("glow channel only where asked for", r't\.setAttribute\("glow",new (\w+)\(new Float32Array\(this\.glo\),1\)\),',
              lambda m: 'this.anGlow&&t.setAttribute("glow",new %s(new Float32Array(this.glo),1)),%s' % (m.group(1), MARK))
# Logan and Moorooka: the builders don't collect the glow numbers at all
GLOW_PUSH = ("builders don't collect glow", r',this\.glo\.push\((\w),\1,\1\)\}', "}" + MARK)
# Inverloch: its roads still read the channel (as the asphalt's look), so their builder asks for it
ASPHALT = ("Inverloch's roads keep their asphalt channel",
           r'(\w)=(\w)\.build\(\);n&&\(\1\.setAttribute\("aAsphalt",\1\.getAttribute\("glow"\)\)',
           lambda m: '%s=(%s.anGlow=!0,%s.build());n&&(%s.setAttribute("aAsphalt",%s.getAttribute("glow"))' % (
               m.group(1), m.group(2), m.group(2), m.group(1), m.group(1)))
POOLS = ("lamp light pools not drawn", r'(\w)\.visible=!0,\{lights:(\w),pools:\1,poolMat:(\w)\}',
         lambda m: '%s.visible=!1,%s.count=0%s,{lights:%s,pools:%s,poolMat:%s}' % (
             m.group(1), m.group(1), MARK, m.group(2), m.group(1), m.group(3)))
LOGAN_LIGHTS = [
    ("city lights picture let go once read", re.escape("relief:f,lights:h,roads:u,"), "relief:f,lights:null" + MARK + ",roads:u,"),
    ("ground: no city lights uniform", re.escape("u.uniforms.uLights={value:t.lights},"), ""),
    ("ground: no city lights sampler", r"uniform sampler2D uLights;\s*", ""),
    ("ground: no city lights glow", r"\{\s*// from high up the whole street grid glows[^}]*?spread;\s*\}", ""),
]

BUNDLES = {
    "logan/logan-model.js": GLOW_SHADER + [GLOW_BUILD, GLOW_PUSH] + LOGAN_LIGHTS,
    "moorooka/moorooka-model.js": GLOW_SHADER + [GLOW_BUILD, GLOW_PUSH, POOLS],
    "inverloch-model-v78-13cee243.js": GLOW_SHADER + [GLOW_BUILD, ASPHALT, POOLS],  # Explore's Inverloch
    "inverloch-model-v54-f16f466a.js": GLOW_SHADER + [GLOW_BUILD, ASPHALT, POOLS],  # the beta's Inverloch
}


def main():
    check = "--check" in sys.argv
    bad = []
    for rel, swaps in BUNDLES.items():
        path = ROOT / rel
        b = path.read_text(encoding="utf8")
        if MARK in b:
            print(f"{rel} holds no_night.")
            continue
        if check:
            bad.append(f"{rel} lacks tools/town/no_night.py's patch: run it")
            continue
        for what, pat, new in swaps:
            n = len(re.findall(pat, b))
            if n != 1:
                raise SystemExit(f"{rel} has changed shape: '{what}' matches {n} times.")
            b = re.sub(pat, new, b, count=1)
        if "anGlow" not in b or "attribute float glow;" in b or "vGlow = glow;" in b:
            raise SystemExit(f"{rel}: the glow patch didn't take")
        path.write_text(b, encoding="utf8")
        print(f"{rel}: no night left in it")
    if bad:
        raise SystemExit("\n".join(bad))


if __name__ == "__main__":
    main()
