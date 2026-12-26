#!/usr/bin/env python3
"""Moorooka's model: the ground's edges carry on across the join between two ground pictures.

    python3 tools/moorooka/seam_model.py            # patches town3d/moorooka/moorooka-model.js (raise its ?v= in app.html and beta/app.html after)
    python3 tools/moorooka/seam_model.py --check    # says whether it's in

The ground's 256 pictures (surface/) meet every 206 m. Each says how far a spot is from the edge of what it's on, at dots 20 cm apart, and the outside dots are 10 cm in from the picture's side. In that
last 10 cm the graphics card has nothing to go between, so it gives the outside dot's answer, and a footpath's edge that crossed a join at a slant had a notch of up to 20 cm in it. The answers go up
steadily, so here the last 10 cm carries on the way it was going: twice the outside dot's less what's as far back the other way. The picture next door does the same from its side and the two agree.
It's one more look at the picture, only for what's within 10 cm of a join. And the pictures reach a hair past their sides, as at the join itself a spot could fall between the two and show the ground
from far off: a row of pale dots.

It stops, changing nothing, unless it finds the text exactly once. If the file clashes with main, take main's copy and run it again.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MODEL = ROOT / "town3d/moorooka/moorooka-model.js"
MARK = "anJoinEnd"
GRAD = "mapDx / (uDetailRect${b}.zw - uDetailRect${b}.xy), mapDy / (uDetailRect${b}.zw - uDetailRect${b}.xy)"
OLD = ("if (duv.x >= 0.0 && duv.x <= 1.0 && duv.y >= 0.0 && duv.y <= 1.0) kinds = vec4(textureGrad(uDetail${b}, duv, " + GRAD + ").rgb, 1.0);")
NEW = ("if (duv.x >= -0.00001 && duv.x <= 1.00001 && duv.y >= -0.00001 && duv.y <= 1.00001) {\n"
       "            kinds = vec4(textureGrad(uDetail${b}, duv, " + GRAD + ").rgb, 1.0);\n"
       "            // past the outside dots (half of one 1024th in from the side) it carries on the way it was going\n"
       "            vec2 anJoinEnd = clamp(duv, 0.00048828125, 0.99951171875);\n"
       "            if (anJoinEnd != duv) kinds.rgb = 2.0 * kinds.rgb - textureGrad(uDetail${b}, 2.0 * anJoinEnd - duv, " + GRAD + ").rgb;\n"
       "          }")


def main():
    s = MODEL.read_text(encoding="utf-8")
    if "--check" in sys.argv:
        ok = s.count(NEW) == 1
        print("the ground's edges carry on across a join" if ok else "the model doesn't have it")
        sys.exit(0 if ok else 1)
    if MARK in s:
        sys.exit("the model has it already")
    if s.count(OLD) != 1:
        sys.exit(f"{s.count(OLD)} matches, not 1. Nothing's been changed")
    MODEL.write_text(s.replace(OLD, NEW), encoding="utf-8")
    print("patched: raise moorooka-model.js's ?v= in app.html and beta/app.html")


if __name__ == "__main__":
    main()
