#!/usr/bin/env python3
"""Moorooka's model: a kerb along each line in town.json's kerbLine.

    python3 tools/moorooka/bare_model.py            # patches town3d/moorooka/moorooka-model.js (raise its ?v= in app.html and beta/app.html after)
    python3 tools/moorooka/bare_model.py --check    # says whether it's in

It goes in after corner_model.py. It stops, changing nothing, unless it finds each piece of text exactly once. If the file clashes with main, take main's copy and run it again.

kerbLine is the edges the streets' own kerbs and their corners leave bare: dead ends, the outsides of roundabouts, odd corners and gaps (bare_kerbs.py finds them, kerbs.unpacked reads them). They're drawn last, each from the end of
a street's kerb to the end of another, with the same kerb: so the low part at a driveway (kerbDrop) works on them too, and there's nothing more to draw, only a few more triangles in the same pieces.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MODEL = ROOT / "town3d/moorooka/moorooka-model.js"
MARK = "/*anKerbLine*/"
MADE = "window.anKerbCorners=made};"
ROUND = "const anDash=[],anNames=i.names;a.anRound=i.kerbRound;"
SWAPS = [
    # the streets hand the list on with their lines
    (ROUND, ROUND + "a.anLines=i.kerbLine;"),
    (MADE, MARK +
     "if(i.anLines){const B=atob(i.anLines),q=new Int16Array(B.length>>1);for(let j=0;j<q.length;j++)q[j]=B.charCodeAt(j*2)|B.charCodeAt(j*2+1)<<8;"
     "for(let j=0;j<q.length;){const n=q[j]-1,s=q[j+1],p=[[q[j+2]*10,q[j+3]*10]];j+=4;for(let k=1;k<=n;k++,j+=2)p.push([p[k-1][0]+q[j],p[k-1][1]+q[j+1]]);for(const a of p)a[0]/=100,a[1]/=100;"
     # the end of a street's kerb that a line starts from, if there's one
     "const own=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,X=(b[0]-a[0])/l,Z=(b[1]-a[1])/l,cx=Math.floor(a[0]/30),cz=Math.floor(a[1]/30);let best=null,near=.5;for(let ii=-1;ii<=1;ii++)for(let jj=-1;jj<=1;jj++)"
     "for(const g of Gd.get((cx+ii)*100003+cz+jj)||[]){const e=anEnds[g],d=Math.hypot(e.x-a[0],e.z-a[1]);if(!e.used&&d<=near&&e.d[0]*X+e.d[1]*Z>=.3)near=d,best=e}if(best)best.used=!0;return best},"
     "A=own(p[0],p[1]),E=own(p[n],p[n-1]);let P=null;"
     "for(let k=0;k<=n;k++){const a=p[k?k-1:0],b=p[k<n?k+1:n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,R=!k&&A?A.k:k===n&&E?E.k:anSec(p[k][0],p[k][1],(a[1]-b[1])/l*s,(b[0]-a[0])/l*s,.02);"
     # (not where a piece of the town draws the kerb itself)
     "P&&!(globalThis.anOwnKerb&&globalThis.anOwnKerb((P[0]+R[0])/2,(P[2]+R[2])/2))&&anQ(P,R,s);P=R}}}" + MADE),
]


def patched(s):
    if MARK in s:
        sys.exit("the model has it already")
    for a, b in SWAPS:
        if s.count(a) != 1:
            sys.exit(f"{s.count(a)} matches, not 1: {a[:110]!r}. Nothing's been changed")
        s = s.replace(a, b)
    return s


def main():
    s = MODEL.read_text(encoding="utf-8")
    if "--check" in sys.argv:
        ok = MARK in s and all(s.count(b) == 1 for _, b in SWAPS)
        print("the lines in kerbLine" if ok else "the model doesn't have it, or not all of it")
        sys.exit(0 if ok else 1)
    MODEL.write_text(patched(s), encoding="utf-8")
    print("patched: raise moorooka-model.js's ?v= in app.html and beta/app.html")


if __name__ == "__main__":
    main()
