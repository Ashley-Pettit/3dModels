#!/usr/bin/env python3
"""Moorooka Square's corner, Beaudesert Road and Durack Street: the ground under its pavement, and the pavement itself.

Ash, 23 December 2026, with a picture from the corner: "Fix up this area and add collision". The clinics stand over an undercroft, and the survey's
5 m grid carried its hole on out under the planters and the footpath: up to 2 m deep, 40 cm at the kerb. So the pavement stood in the air with no end
to it, you saw underneath it, and you waded through it. Run once each; both say so if they've been run already.

    python3 tools/moorooka/square_corner.py ground     # town3d/moorooka/height.png: up to the road's own level under the footpath
    python3 tools/moorooka/square_corner.py model      # town3d/moorooka/moorooka-model.js (raise its ?v= after): the pavement, round the corner, with a kerb

Places are in the wing's own metres, as in the model: y out from its glass front towards Beaudesert Road, e along it from the Durack Street end.
What's solid, and what you stand on, is mooSquare in app.html.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2] / "town3d/moorooka"
OX, OZ, D, M, F, U = -220.73732, -427.12440, 0.98395052, -0.17844153, 0.17844153, 0.98395052
SIZE, SCALE, OFFSET = (3299.29, 3299.98), 400, 10       # town.json's meta; height.png: metres = (red * 256 + green) / 400 - 10


def level(e):
    """The road's level along the front, easing down to Durack Street past the sign."""
    return 37.45 + np.where(e > 0, .036, .02) * e - .05 * np.maximum(0, -3 - e)


def ease(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def ground():
    p = ROOT / "height.png"
    im = np.asarray(Image.open(p).convert("RGB")).copy()
    h = (im[..., 0].astype(int) * 256 + im[..., 1]) / SCALE - OFFSET
    n = im.shape[0]
    x = (np.arange(n) + .5) * SIZE[0] / n - SIZE[0] / 2
    z = (np.arange(n) + .5) * SIZE[1] / n - SIZE[1] / 2
    X, Z = np.meshgrid(x, z)
    y, e = (X - OX) * D + (Z - OZ) * M, (X - OX) * F + (Z - OZ) * U
    # all the way from a metre behind the planters to the middle of the road; further back under the wing, where its walls hide it, so that the
    # coarser grid a phone gets (every other spot) is right at the footpath too
    back = np.where(e > 1, ease((y + 12) / 8), ease((y + 4) / 3))
    w = back * (y < 20) * ease((e + 17) / 4.5) * ease((44 - e) / 8)
    new = np.where(w > 0, np.maximum(h, h + (level(e) - h) * w), h)
    moved = new - h > .004
    if not moved.any():
        sys.exit("nothing to raise: it's been done")
    v = np.round((new + OFFSET) * SCALE).astype(int)
    im[..., 0][moved], im[..., 1][moved] = (v >> 8)[moved], (v & 255)[moved]
    Image.fromarray(im).save(p, optimize=True)
    print(int(moved.sum()), "spots raised, by up to", round(float((new - h).max()), 2), "m;", p.stat().st_size, "bytes")


def model():
    p = ROOT / "moorooka-model.js"
    s = p.read_text()
    if "anSquareCorner" in s:
        sys.exit("the model has it already")

    def rep(a, b):
        nonlocal s
        assert s.count(a) == 1, (s.count(a), a[:90])
        s = s.replace(a, b)

    # the footpath's straight part keeps its strips, from the sign's end of the planters on, with a kerb down the road's edge; the corner is one
    # piece, from there round to Durack Street's own footpath, where it slopes down to it
    rep("for(let K=-9.5;K<B;K+=1.5){const I=Math.min(K+1.5,B),j=Zn(K)+.12,J=Zn(I)+.12;S([O(K+.01),j,K,N(K),j,K,N(I),J,I,O(K+.01),J,I],aa),r.quad(N(K),j-1.2,K,N(I),J-1.2,I,N(I),J,I,N(K),j,K,fi)}",
        "/*anSquareCorner*/const KB=$(14210762),sh=q=>Zn(q)-.05*Math.max(0,-3-q)+.12;"
        "for(let K=-2;K<B;K+=1.5){const I=Math.min(K+1.5,B),j=Zn(K)+.12,J=Zn(I)+.12;S([O(K+.01),j,K,9.5,j,K,9.5,J,I,O(K+.01),J,I],aa),S([9.5,j,K,9.8,j,K,9.8,J,I,9.5,J,I],KB),r.quad(9.8,j-.6,K,9.8,J-.6,I,9.8,J,I,9.8,j,K,KB)}"
        "{const gd=(y,e)=>t.yAt(r.wx(y,e),r.wz(y,e))+.03,rq=(i,k)=>{const f=i/7,y=[6.3,7.2,8.1,9,9.5,9.8][k],e=B+4.2*f,s=f*f*(3-2*f),g=gd(y,e);return[y,Math.max(g,(Zn(B)+.12)*(1-s)+g*s),e]};"
        "for(let i=0;i<7;i++){for(let k=0;k<5;k++)S([...rq(i,k),...rq(i,k+1),...rq(i+1,k+1),...rq(i+1,k)],k<4?aa:KB);for(const k of[0,5]){const a=rq(i,k),b=rq(i+1,k);r.quad(a[0],a[1]-.8,a[2],b[0],b[1]-.8,b[2],...b,...a,k?KB:fi)}}"  # (and down to the centre's own footpath at the other end)
        # the kerb's line round the corner, and the same 30 cm in; the back of the pavement is the brick wall
        "const R=[[9.8,-2],[9.72,-3.4],[9.5,-4.8],[9.12,-6.1],[8.55,-7.4],[7.8,-8.5],[6.85,-9.45],[5.7,-10.2],[4.4,-10.7],[2.9,-11],[1.3,-11.15]],"
        "q=R.map(([y,e],i)=>{const a=R[Math.max(0,i-1)],b=R[Math.min(R.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return i?[y+(b[1]-a[1])/l*.3,e-(b[0]-a[0])/l*.3]:[9.5,-2]}),P=(p,h=0)=>[p[0],sh(p[1])+h,p[1]];"
        "for(let i=0;i+1<R.length;i++){const a=R[i],b=R[i+1],c=q[i+1],d=q[i];S([...P(a),...P(b),...P(c),...P(d)],KB),r.quad(...P(a,-.6),...P(b,-.6),...P(b),...P(a),KB)}"
        # (inside it, a fan from beside the wall: strips across, each as wide as the pavement is there)
        "const lx=e=>e>-9.5?2.6:1.3,at=e=>{for(let i=0;i+1<q.length;i++)if(e<=q[i][1]&&e>=q[i+1][1]){const t=(e-q[i][1])/(q[i+1][1]-q[i][1]||1);return q[i][0]+(q[i+1][0]-q[i][0])*t}return q[q.length-1][0]};"
        "const E=[-2,...q.slice(1).map(v=>v[1]),-9.5].sort((a,b)=>b-a);for(let i=0;i+1<E.length;i++){const a=E[i],b=E[i+1];if(a-b<.002)continue;const m=(a+b)/2,l=lx(m);S([l,sh(a),a,at(a),sh(a),a,at(b),sh(b),b,l,sh(b),b],aa)}"
        # (down to Durack Street's footpath, over 2.6 m)
        # (laid in small pieces over the ground as it lies, so none of it goes under)
        "const g0=(y,e)=>t.yAt(r.wx(y,e),r.wz(y,e))+.03,RY=7,RE=5,rp=(i,k)=>{const f=i/RY,y=1.3-4.2*f,e=(-9.5+.35*f)*(1-k/RE)+(-11.15-1.2*f)*k/RE,s=f*f*(3-2*f),g=g0(y,e);return[y,Math.max(g,sh(e)*(1-s)+g*s),e]};"
        "for(let i=0;i<RY;i++){for(let k=0;k<RE;k++)S([...rp(i,k),...rp(i,k+1),...rp(i+1,k+1),...rp(i+1,k)],aa);for(const k of[0,RE]){const a=rp(i,k),b=rp(i+1,k);r.quad(a[0],a[1]-.8,a[2],b[0],b[1]-.8,b[2],...b,...a,k?KB:fi)}}"
        "r.quad(1.3,sh(-9.5)-1,-9.5,2.2,sh(-9.5)-1,-9.5,2.2,sh(-9.5),-9.5,1.3,sh(-9.5),-9.5,fi)}")
    # the signals: off the line of the sign from the corner (it stood across its letters), and their feet in the pavement
    rep("[[9.2,-1.2,Math.PI],[5.4,-8.4,Math.PI*.75]]", "[[9.2,.9,Math.PI],[5.9,-9.1,Math.PI*.75]]")
    rep("r.cyl(0,I,0,.07,.07,4.2,6,Sn),r.box(-.17,I+2.9", "r.cyl(0,I-.6,0,.07,.07,4.8,6,Sn),r.box(-.17,I+2.9")
    p.write_text(s)
    print("patched")


{"ground": ground, "model": model}[sys.argv[1] if len(sys.argv) > 1 else sys.exit(__doc__)]()
