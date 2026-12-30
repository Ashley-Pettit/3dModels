#!/usr/bin/env python3
"""Moorooka's model: a piece can say how much brighter it is in the shade.

    python3 tools/moorooka/shade_model.py            # patches town3d/moorooka/moorooka-model.js (raise its ?v= in app.html and beta/app.html after)
    python3 tools/moorooka/shade_model.py --check    # says whether it's in

The town has one sun and one sky. What the sun doesn't reach gets about a fifth of the light, which is right for the back of a house and too dark for a shopfront under an awning: the real ones have lights on
inside, and a pale footpath in front throwing the sun back at them. addParts takes shade now: 2 gives a piece twice the sky's light and leaves the sun's alone, so what's in the sun hardly changes and every colour
stays the colour it was. Without it a piece is as it was.

It stops, changing nothing, unless it finds the text exactly once. If the file clashes with main, take main's copy and run it again.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MODEL = ROOT / "town3d/moorooka/moorooka-model.js"
MARK = "/*anShade1*/"
OLD = "flatShading:!!s.flatShading}),h=new Qt(r,c);return h.matrixAutoUpdate=!1"
NEW = "flatShading:!!s.flatShading}),h=new Qt(r,anShade(c,s.shade));return h.matrixAutoUpdate=!1"
BY = "const anPics=new WeakMap;function anPic(c,q){"  # (it goes on the line before)
FN = (MARK + 'function anShade(m,k){return k>1&&m.isMeshStandardMaterial&&(m.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace("#include <lights_fragment_end>",'
      '"#include <lights_fragment_end>\\nreflectedLight.indirectDiffuse*="+k.toFixed(2)+";")},m.customProgramCacheKey=()=>"anShade"+k.toFixed(2)),m}\n')


def main():
    s = MODEL.read_text(encoding="utf-8")
    if "--check" in sys.argv:
        ok = (s.count(NEW) == 1 or s.count("h=new Qt(r,anShade(s.shines&&") == 1) and s.count(FN) == 1  # (as tools/cars/model_cars.py leaves it)
        print("a piece can say how bright it is in the shade" if ok else "the model doesn't have it")
        sys.exit(0 if ok else 1)
    if MARK in s:
        sys.exit("the model has it already")
    if s.count(OLD) != 1:
        sys.exit(f"{s.count(OLD)} matches, not 1. Nothing's been changed")
    if s.count(BY) != 1:
        sys.exit("nowhere to put it. Nothing's been changed")
    MODEL.write_text(s.replace(OLD, NEW).replace(BY, FN + BY), encoding="utf-8")
    print("done")


main()
