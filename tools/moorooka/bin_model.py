#!/usr/bin/env python3
"""Moorooka's model: wheelie bins that look like wheelie bins, and that go out to the kerb on bin night.

    python3 tools/moorooka/bin_model.py            # patches town3d/moorooka/moorooka-model.js (raise its ?v= in app.html and beta/app.html after)
    python3 tools/moorooka/bin_model.py --check    # says whether it's in

It goes in after bare_model.py. It stops, changing nothing, unless it finds each piece of text exactly once. If the file clashes with main, take main's copy and run it again.

- The bin. It was a square green box with a coloured top. It tapers now, with a lid that's its colour all round and hangs over a little, and a pair of wheels at the back: 28 triangles, where it was 10.
- Bin night. Each set of bins in yards.bin has its day and, if it goes out, a second row with its place at the kerb (bin_night.py). As a yard is drawn the model asks globalThis.anBinNight(day) which of the
  three are out: [red, yellow, green], or null for none. The ones that are out are drawn at the kerb and not beside the house. With no anBinNight (the test copy in beta/) they all stay in.
- The lid. A 2 from anBinNight is a bin that's been emptied: its lid hangs down the back. The shape is the app's (draw in town3d/inverloch-bins.mjs, the same for Inverloch's), which the model asks for as
  globalThis.anBinDraw. Without it, as in beta/, it draws its own, shut.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MODEL = ROOT / "town3d/moorooka/moorooka-model.js"
MARK = "/*anBinNight1*/"
MARK2 = "/*anBinLid1*/"
SWAPS = [
    # one bin, x along the row: its back, with the wheels, is +z
    ("class hv{constructor(", MARK +
     "const anLid=[av,ov,$(9225791)];function anBin(t,x,k){const P=[[-1,1],[1,1],[1,-1],[-1,-1]],lo=p=>[x+p[0]*.21,p[1]>0?.26:-.2],hi=p=>[x+p[0]*.27,p[1]*.3];"
     "for(let i=0;i<4;i++){const A=lo(P[i]),B=lo(P[(i+1)%4]),C=hi(P[(i+1)%4]),D=hi(P[i]);t.quad(A[0],.05,A[1],B[0],.05,B[1],C[0],.97,C[1],D[0],.97,D[1],Rl)}"
     "t.box(x-.26,0,.14,x+.26,.19,.33,$(1842204)),t.box(x-.29,.96,-.34,x+.29,1.04,.36,k)}class hv{constructor("),
    ("case Q1:s.frame(f,p,u,d),s.box(-.62,0,-.3,-.04,1,.3,Rl,av),s.box(.04,0,-.3,.62,1,.3,Rl,ov),v()<.4&&s.box(.7,0,-.3,1.28,1,.3,Rl,$(9225791));break;",
     # m: the day. M: 1 if they go to the kerb, 2 for a green bin
     "case Q1:{const O=M&1&&globalThis.anBinNight?.(m)||[];s.frame(f,p,u,d);for(let j=0;j<(M&2?3:2);j++)O[j]||anBin(s,j*.66-.33,anLid[j]);break}"
     "case 15:{const O=globalThis.anBinNight?.(m);if(!O)break;const L=[0,1,2].filter(j=>O[j]&&(j<2||M&2));s.frame(f,p,u,d);L.forEach((j,k)=>anBin(s,(k-(L.length-1)/2)*.9,anLid[j]));break}"),
]


# the lid (27 December 2026), on top of those
LIDS = [
    ("function anBin(t,x,k){const P=", "function anBin(t,x,k,o){" + MARK2 + "if(globalThis.anBinDraw)return globalThis.anBinDraw(t,x,k,{body:Rl,hex:$,back:o>1});const P="),
    ("L.forEach((j,k)=>anBin(s,(k-(L.length-1)/2)*.9,anLid[j]));break}", "L.forEach((j,k)=>anBin(s,(k-(L.length-1)/2)*.9,anLid[j],O[j]));break}"),
]


def patched(s):
    if MARK in s and MARK2 in s:
        sys.exit("the model has it already")
    for a, b in (() if MARK in s else tuple(SWAPS)) + tuple(LIDS):
        if s.count(a) != 1:
            sys.exit(f"{s.count(a)} matches, not 1: {a[:110]!r}. Nothing's been changed")
        s = s.replace(a, b)
    return s


def main():
    s = MODEL.read_text(encoding="utf-8")
    if "--check" in sys.argv:
        want = [b for _, b in SWAPS]
        for a, b in LIDS:
            want = [w.replace(a, b) for w in want]
        ok = MARK in s and MARK2 in s and all(s.count(w) == 1 for w in want)
        print("the bins go out for bin day, and their lids go back" if ok else "the model doesn't have it, or not all of it")
        sys.exit(0 if ok else 1)
    MODEL.write_text(patched(s), encoding="utf-8")
    print("patched: raise moorooka-model.js's ?v= in app.html and beta/app.html")


if __name__ == "__main__":
    main()
