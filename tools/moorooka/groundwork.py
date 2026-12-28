#!/usr/bin/env python3
"""Moorooka's model: no curly lines in the painted concrete, and its map asked for by version.

Ash asked for the first in Inverloch: "it also shows some odd bits coming off previous paths" (22 December 2026). Inverloch's own patch is apply_no_cracks in
tools/lidar/model_lidar.py.

    python3 tools/moorooka/groundwork.py        # town3d/moorooka/moorooka-model.js (raise its ?v= in app.html and beta/app.html after)

It says so if it's been run already, and stops, changing nothing, unless it finds each piece of text exactly once. If the file clashes with main, take main's
copy and run it again.

- The concrete. Its shader drew "the odd crack" along a line of noise, which came out as curly pencil lines on the driveways and footpaths. The road has
  lines of its own, in the asphalt's part of the shader: they're left (Inverloch kept its road's).
- The map. The page can hand over the addresses of town.json, height.png and the ground picture with a ?v= on each (TOWNS in app.html), and says where the
  rest are (base). It used to be all or nothing: with addresses of its own, the model went without its sharp ground, its yards and its floods.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MODEL = ROOT / "town3d/moorooka/moorooka-model.js"
MARK = "t.assets&&t.assets.base||null"


def main():
    s = MODEL.read_text(encoding="utf-8")
    if MARK in s:
        sys.exit("the model has it already")

    def rep(a, b):
        nonlocal s
        if s.count(a) != 1:
            sys.exit(f"{s.count(a)} matches, not 1: {a[:110]!r}. Nothing's been changed")
        s = s.replace(a, b)

    # the concrete's curly lines
    rep("// concrete: paler, with weathering, a finer grit and the odd crack", "// concrete: paler, with weathering and a finer grit")
    rep("\n            float crack = (1.0 - smoothstep(0.0, 0.012, abs(invNoise(w * 0.6 + 80.0) - 0.5))) * step(0.6, invNoise(w * 0.15 + 9.0));", "")
    rep("(1.0 + (grit - 0.5) * 0.22 * fine) * (1.0 - 0.22 * crack * fine);", "(1.0 + (grit - 0.5) * 0.22 * fine);")

    # the map, by version
    rep("function gv(i,t){const e=typeof t.assets==\"string\"?t.assets:null;", "function gv(i,t){const e=typeof t.assets==\"string\"?t.assets:t.assets&&t.assets.base||null;")

    MODEL.write_text(s, encoding="utf-8")
    print("patched: raise moorooka-model.js's ?v= in app.html and beta/app.html")


if __name__ == "__main__":
    main()
