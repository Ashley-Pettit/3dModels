"""Moorooka's model: where the page paints a road itself, the model leaves its own paint off it.

  python3 tools/ground/moorooka_paint.py town3d/moorooka/moorooka-model.js            # patches the file in place
  python3 tools/ground/moorooka_paint.py town3d/moorooka/moorooka-model.js --check    # says whether it is done, changes nothing

Ash, 24 December 2026: "the road lines on beaudesert rd in moorooka prime feel a bit off, can you check them and fix if necessary?"

The model paints a dashed line down every street and a give way line at the end of each side street. On Beaudesert Road that put 0.32 m
dashes, each laid straight along one piece of the map, between lanes; and at every gap in the median a scrap of give way line in the
middle of the road, because the few metres of side street that cross from one carriageway to the other end on a main road too.
Now it asks window.anNoPaint(x, z, road's name) first, where there is one: true, and that dash or give way line is left out. For a dash
it is the street's own name; for a give way line, the main road's. app.html says yes on Beaudesert Road, which it paints from
MOO_BEAU_MARKS (tools/ground/beau_median/paint.py). A page without it (the beta) gets the model's paint as before.
"""
import sys

PATCHES = [
    ("const anDash=[];for(let p=0", "const anDash=[],anNames=i.names;for(let p=0"),   # (i is something else further in)
    ("if(!anDashClear(ht,ct,nm,cl)||", "if(window.anNoPaint?.(ht+lt*1.5,ct+xt*1.5,anNames[nm])||!anDashClear(ht,ct,nm,cl)||"),
    ("let L=0,C=9,D=!1;if(r.near(E,x,1,(k,H,X,ht)=>{X!==p.nameIdx&&k<.8&&(H<C&&(C=H),ht>L&&(L=ht))}),!L||C>p.cls||(",
     "let L=0,C=9,D=!1,anM=-1;if(r.near(E,x,1,(k,H,X,ht)=>{X!==p.nameIdx&&k<.8&&(H<C&&(C=H,anM=X),ht>L&&(L=ht))}),!L||C>p.cls||window.anNoPaint?.(E,x,anNames[anM])||("),
]

if __name__ == "__main__":
    path = sys.argv[1]
    s = open(path, encoding="utf-8", newline="").read()
    done = all(s.count(new) == 1 and old not in s for old, new in PATCHES)
    if "--check" in sys.argv:
        print("done" if done else "not done"); sys.exit(0 if done else 1)
    if done:
        print("already done"); sys.exit(0)
    for old, new in PATCHES:
        assert s.count(old) == 1, f"expected one {old!r}, found {s.count(old)}"
        s = s.replace(old, new)
    open(path, "w", encoding="utf-8", newline="").write(s)
    print("patched: the model asks window.anNoPaint before it paints a road")
