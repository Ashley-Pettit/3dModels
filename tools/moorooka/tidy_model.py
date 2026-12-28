#!/usr/bin/env python3
"""Three small faults that only Moorooka's model can put right (the clean-up of 25 December 2026; the rest of it is town3d/moorooka-tidy.mjs).

    python3 tools/moorooka/tidy_model.py              # town3d/moorooka/moorooka-model.js, then raise its ?v= in app.html
    python3 tools/moorooka/tidy_model.py <file>       # another copy of it, to try it on
    python3 tools/moorooka/tidy_model.py --check      # changes nothing: says whether they're in, or could go in

It swaps exact text, and stops, changing nothing, unless it finds each piece once. Run it again if the model's ever rebuilt.

1. A road over a bridge asks the page how high it lies (anDeck: `deck` in moorooka-tidy.mjs), and how far down its outer side goes if it's to have no walls. The model draws one as a straight
   line between its two ends. At Rocklea, 340 m of Beaudesert Road is mapped as one bridge, and the line ran up to 2.7 m under the ground for 160 m of it, both ways.
2. The third wheelie bin, at the houses that have one (4 in 10, always the same ones), is Council's for garden waste, and its lid is lime green. It was close to the bin's own dark green.
3. Bins, letterboxes and the rest of what stands in a yard go on top of paving that's been laid there since, if the page says how high it is (anStandY).
"""
import sys
from pathlib import Path

LOOP = "for(let k=0;k<R-1;k++){const H=k*3,X=H+3;if((C||g<=3&&!e.groundDrawsRoads)&&(n.quad("
WALL = "for(const Y of[z,V])n.quad(Y[H],Y[H+1],Y[H+2],Y[X],Y[X+1],Y[X+2],Y[X],Y[X+1]+1.05,Y[X+2],Y[H],Y[H+1]+1.05,Y[H+2],ht),n.quad(Y[H],Y[H+1]-.7,Y[H+2],Y[X],Y[X+1]-.7,Y[X+2],"
YARD = "if(this.skip(f,u))continue;const p="
SWAPS = [
    (LOOP, "const anB=C&&globalThis.anDeck&&globalThis.anDeck(p,z,W,V,F,t);" + LOOP),
    (WALL, WALL.replace("of[z,V])n.quad(", "of anB?[V]:[z,V])anB||n.quad(", 1).replace("-.7", "-(anB||.7)")),
    ("v()<.4&&s.box(.7,0,-.3,1.28,1,.3,Rl,$(6265402))", "v()<.4&&s.box(.7,0,-.3,1.28,1,.3,Rl,$(9225791))"),
    (YARD + "n.yAt(f,u),", YARD + "globalThis.anStandY?Math.max(n.yAt(f,u),globalThis.anStandY(f,u)):n.yAt(f,u),"),
]


def tidy(s):
    if "anDeck" in s:
        sys.exit("the model has them already")
    for a, b in SWAPS:
        if s.count(a) != 1:
            sys.exit(f"found {s.count(a)} times, not once, so nothing was changed: {a}")
    for a, b in SWAPS:
        s = s.replace(a, b)
    return s


if __name__ == "__main__":
    args = sys.argv[1:]
    p = Path(args[0]) if args and args[0] != "--check" else Path(__file__).resolve().parents[2] / "town3d/moorooka/moorooka-model.js"
    s = p.read_text(encoding="utf-8")
    if "--check" in args:
        if "anDeck" in s:
            assert all(b in s for _, b in SWAPS), "only some of them are in"
            print("in already")
        else:
            tidy(s)
            print("not in yet, and could go in")
    else:
        p.write_text(tidy(s), encoding="utf-8")
        print(len(SWAPS), "changes in", p)
