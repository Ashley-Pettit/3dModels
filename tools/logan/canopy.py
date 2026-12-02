#!/usr/bin/env python3
"""Put the bush canopy into the ground's shader in town3d/logan/logan-model.js.

Logan's ground is one picture, about 13 m to the pixel. Close up it gets grass and grit from the shader, and the
tree cover stands trees on it within a few hundred metres of you. In between, and from the air, bushland was only
the picture's dark green: a smooth smear. This patch draws that dark green as the tops of trees: crowns about 9 m
across, each its own green, lit from one side, with shade between them, thinning out at the bush's edge. It is
texture, not survey, like the rest of the ground's detail, and it adds no data.

logan-model.js is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run
this again after one.

    python3 tools/logan/canopy.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/canopy.py --check    # says whether the bundle already holds it

After changing the bundle, raise ?v= on logan-model.js in app.html and beta/app.html (TOWNS) so phones fetch it.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BUNDLE = ROOT / "town3d" / "logan" / "logan-model.js"

# The line of the ground's fragment shader the canopy goes in after (the broad light and dark of the ground).
AFTER = "          c *= mix(1.0, 0.8 + 0.4 * (lgNoise(lgP * 0.031) * 0.45 + lgNoise(lgP * 0.16) * 0.55), nearFade);\n"
START, END = "          { // lgCanopy: bushland from the air\n", "          } // lgCanopy end\n"

CANOPY = START + """\
            // Where the picture is the dark green of bush, draw the tops of its trees: crowns about 9 m across,
            // each its own green, lit from the north-east, with shade between them. Fewer at the bush's edge.
            // Not up close (the tree cover's own trees stand there) and not once a crown is smaller than a pixel.
            float lgLum = dot(sampledDiffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
            float lgBush = smoothstep(0.36, 0.25, lgLum) * smoothstep(0.25, 0.5, green) * (1.0 - lgWater);
            float lgTops = lgBush * smoothstep(70.0, 260.0, lgCamDist) * LG_SHOWS(0.2);
            if (lgTops > 0.01) {
              vec2 lgQ = lgP / 9.0 + (vec2(lgNoise(lgP * 0.07), lgNoise(lgP * 0.07 + 7.7)) - 0.5) * 0.9;
              vec2 lgCell0 = floor(lgQ - 0.5);
              float lgBest = 9.0, lgSeed = 0.0;
              vec2 lgAway = vec2(0.0);
              for (int lgJ = 0; lgJ < 2; lgJ++) for (int lgI = 0; lgI < 2; lgI++) {
                vec2 lgCell = lgCell0 + vec2(float(lgI), float(lgJ));
                float lgH = lgHash(lgCell + 3.1);
                vec2 lgAt = lgCell + 0.5 + (vec2(lgH, lgHash(lgCell + 11.7)) - 0.5) * 0.8;
                float lgD = length(lgQ - lgAt) / (0.42 + 0.3 * lgHash(lgCell + 5.3));
                if (lgD < lgBest) { lgBest = lgD; lgSeed = lgH; lgAway = lgQ - lgAt; }
              }
              float lgThin = smoothstep(lgSeed * 0.7, lgSeed * 0.7 + 0.25, lgBush);
              float lgCrown = (1.0 - smoothstep(0.6, 1.0, lgBest)) * lgThin;
              float lgDome = sqrt(max(1.0 - lgBest * lgBest, 0.0));
              float lgSunny = 0.5 + 0.5 * dot(normalize(lgAway + 1e-4), vec2(0.64, -0.77)) * smoothstep(0.1, 0.9, lgBest);
              vec3 lgLeaf = mix(vec3(0.085, 0.19, 0.06), vec3(0.2, 0.3, 0.11), fract(lgSeed * 7.3)) * (0.75 + 0.5 * lgNoise(lgP * 0.012 + 4.0));
              lgLeaf = mix(lgLeaf, vec3(0.16, 0.22, 0.13), 0.5 * step(0.6, fract(lgSeed * 3.1))); // the grey-green of gums
              c = mix(c, mix(c * 0.5, lgLeaf * (0.55 + 0.35 * lgDome + 0.45 * lgSunny), lgCrown), lgTops);
            }
""" + END


def main():
    bundle = BUNDLE.read_text(encoding="utf8")
    if bundle.count(AFTER) != 1:
        raise SystemExit("The ground's shader has changed shape: its broad light-and-dark line must be there once.")
    has = bundle.count(START)
    if has > 1 or bundle.count(END) != has:
        raise SystemExit("The bundle holds the canopy more than once, or part of it.")
    if has:
        a, b = bundle.index(START), bundle.index(END) + len(END)
        if bundle[a:b] == CANOPY:
            print("logan-model.js already holds the bush canopy (%d bytes)." % len(bundle))
            return
        out = bundle[:a] + CANOPY + bundle[b:]
    else:
        at = bundle.index(AFTER) + len(AFTER)
        out = bundle[:at] + CANOPY + bundle[at:]
    if "--check" in sys.argv:
        raise SystemExit("logan-model.js does not hold tools/logan/canopy.py's canopy: run tools/logan/canopy.py")
    BUNDLE.write_text(out, encoding="utf8")
    print("logan-model.js: %d -> %d bytes" % (len(bundle), len(out)))


if __name__ == "__main__":
    main()
