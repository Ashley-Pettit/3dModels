#!/usr/bin/env python3
"""Three small faults that only Moorooka's model can put right (the clean-up of 25 December 2026; the rest of it is town3d/moorooka-tidy.mjs).

    python3 tools/moorooka/tidy_model.py              # town3d/moorooka/moorooka-model.js, then raise its ?v= in app.html
    python3 tools/moorooka/tidy_model.py <file>       # another copy of it, to try it on
    python3 tools/moorooka/tidy_model.py --check      # changes nothing: says whether they're in, or could go in

It swaps exact text, and stops, changing nothing, unless it finds each piece once. Run it again if the model's ever rebuilt.

1. A bridge's road never goes under the ground. The model draws one as a straight line between its two ends with a slight arch. Beaudesert Road's, over the railway
   at Rocklea, is mapped as one bridge 340 m long with the bank up to it, so the ground was up to 2.6 m over one side of the road: 160 m of it was buried, with the
   wall beside it. Now it's the straight line or 12 cm over the highest ground across the road, whichever is higher (2 cm at its ends, where it meets the street).
   anDeckUp tells the page (T.deckAt), so you stand and drive on it at the same height.
2. The third wheelie bin, at the houses that have one (4 in 10, always the same ones), is Council's for garden waste, and its lid is lime green. It was close to the
   bin's own dark green.
3. Bins, letterboxes and the rest of what stands in a yard go on top of paving that's been laid there since, if the page says how high it is (anStandY).
"""
import sys
from pathlib import Path

LINE = "D+(A-D)*(F[k]/G)+.6*Math.min(1,F[k]/8,(G-F[k])/8)+1*Math.sin(Math.PI*F[k]/G)"
SWAPS = [
    ("bt=C?" + LINE + ":NaN", "bt=C?Math.max(" + LINE + ",Math.max(t.yAt(H,X),t.yAt(H+Pt,X+Yt),t.yAt(H-Pt,X-Yt))+.02+(window.anDeckUp=.1)*Math.min(1,F[k]/8,(G-F[k])/8)):NaN"),
    ("v()<.4&&s.box(.7,0,-.3,1.28,1,.3,Rl,$(6265402))", "v()<.4&&s.box(.7,0,-.3,1.28,1,.3,Rl,$(9225791))"),
    ("if(this.skip(f,u))continue;const p=n.yAt(f,u),", "if(this.skip(f,u))continue;const p=globalThis.anStandY?Math.max(n.yAt(f,u),globalThis.anStandY(f,u)):n.yAt(f,u),"),
]


def tidy(s):
    if "anDeckUp" in s:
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
        if "anDeckUp" in s:
            assert all(b in s for _, b in SWAPS), "only some of them are in"
            print("in already")
        else:
            tidy(s)
            print("not in yet, and could go in")
    else:
        p.write_text(tidy(s), encoding="utf-8")
        print(len(SWAPS), "changes in", p)
