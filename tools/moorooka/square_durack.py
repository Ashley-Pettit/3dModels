#!/usr/bin/env python3
"""Moorooka Square's Durack Street side: the clinics' wing at its full length, the yard under and behind it, and the big wall past it.

Ash, 24 December 2026, with a picture from beside the vet's sign: "add more detail, this is near the vet sign". That side was a guess: a 42 m white
awning over dark glass, on a plain wall, and a clinics' wing that stopped 13 m along the street. It's now from the letting agent's drone pictures of the
building (about September 2026; "ignore photos more than 1 yr old"), measured by working out where two of them were taken from. Run once each; all
three say so if they've been run already.

    python3 tools/moorooka/square_durack.py model      # town3d/moorooka/moorooka-model.js (raise its ?v= after)
    python3 tools/moorooka/square_durack.py ground     # surface/*.webp and index.json: the grass strip, and the bays' lines under the wing
    python3 tools/moorooka/square_durack.py things     # town.json: the four cars that stood in the way, and the street's trees

What's solid is mooSquare in app.html, which has the same measurements. Two sets of metres: the wing's (y out from its glass front, e along Beaudesert
Road from Durack Street) and the centre's (y along its Durack Street wall from the north-west corner, e in from that wall).
"""
import base64
import json
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1] / "town3d/moorooka"
# the railing along the footpath, from the brick wall by the pylon to the gate at the west end (metres east and south, as everywhere in the model)
RAIL = [(-219.6, -433.7), (-226.8, -432.6), (-253.7, -437.9), (-261.7, -439.4), (-268.5, -440.2), (-274.0, -440.2), (-278.5, -439.9), (-281.2, -438.4)]

JS = r"""/*anSquareDurack*/(()=>{const rn2=Dn(24122026),W=s.centre(14.4,-15.6),V=s.centre(14.4,-3.5),F0=s.wing(0,0),Q=s.wing(kt,0),K=s.wing(kt,15.797),
LO=37.85,SL=38.1,HI=42.3,TOP=an+.06,WL=$(0xaaa39a),WB=$(0x958e86),BD=$(0xb7a897),BJ=$(0x96887a),DK=$(0x3a3835),WH=$(0xf1f0ec),CC=$(0xb9b5ab),GD=$(0x0f6f36),GL=$(0x18994a),YL=$(0xe0a92a),FB=$(0x8f7d6b),FR=$(0x786859),FP=$(0xb4a68e);
/* a window: white frame, dark glass, n panes */
const win=(A,B,lo,hi,n)=>{r.box(A,lo,.05,B,hi,.09,U1,null,null,.35);for(const[q,w]of[[A-.07,A],[B,B+.07]])r.box(q,lo-.07,.03,w,hi+.07,.13,WH);r.box(A-.07,lo-.09,.03,B+.07,lo,.15,WH,WH,WH),r.box(A-.07,hi,.03,B+.07,hi+.07,.13,WH,WH,WH);for(let i=1;i<n;i++){const q=A+(B-A)*i/n;r.box(q-.03,lo,.09,q+.03,hi,.12,WH,null)}};
/* the bronze screen along the top: a rail top and bottom, and an upright every 1.2 m */
const band=L=>{r.box(-.05,HI,.02,L+.05,TOP,.32,BD,BJ,BJ);r.box(-.08,HI-.06,.3,L+.08,HI+.08,.37,BJ,BJ,BJ),r.box(-.08,TOP-.1,.3,L+.08,TOP+.03,.37,BJ,BJ,BJ);const n=Math.round(L/1.2);for(let i=0;i<=n;i++){const q=L*i/n;r.box(q-.03,HI+.08,.3,q+.03,TOP-.1,.355,BJ,null)}};
const face=(L,lo=LO)=>{r.quad(0,lo,0,L,lo,0,L,TOP,0,0,TOP,0,WL)};
/* white uprights on a low wall, or up a stair: y0 and y1 are its foot at each end */
const rail=(X0,X1,y0,y1,z,h=1)=>{const L=X1-X0,at=q=>y0+(y1-y0)*(q-X0)/L,sl=(A,B,d,w)=>{const p0=at(A)+d,p1=at(B)+d;r.quad(A,p0,z+w,B,p1,z+w,B,p1+.06,z+w,A,p0+.06,z+w,WH),r.quad(B,p1,z-w,A,p0,z-w,A,p0+.06,z-w,B,p1+.06,z-w,WH),r.quad(A,p0+.06,z+w,B,p1+.06,z+w,B,p1+.06,z-w,A,p0+.06,z-w,WH),r.quad(A,p0,z-w,B,p1,z-w,B,p1,z+w,A,p0,z+w,Ut(WH,.8))};sl(X0,X1,h-.06,.035),sl(X0,X1,.1,.03);const n=Math.max(2,Math.round(L/.19));for(let i=1;i<n;i++){const q=X0+L*i/n;r.box(q-.02,at(q)+.13,z-.02,q+.02,at(q)+h-.05,z+.02,WH,null)}const m=Math.max(1,Math.round(L/2.4));for(let i=0;i<=m;i++){const q=X0+L*i/m;r.box(q-.04,at(q)-.05,z-.045,q+.04,at(q)+h+.02,z+.045,WH)}};
/* ---- the clinics' wing, on past where it used to stop, up on its columns over the yard */
r.frame();r.cap([...F0,...W,...V,...K,...Q],TOP,$(0xcfd3d4)),r.cap([...F0,...W,...V,...K,...Q],LO,Ut(CC,.62));
{const L=p(F0,W);face(L);for(let i=0;i<12;i++){const A=5.5+(L-5.5)*i/12,B=5.5+(L-5.5)*(i+1)/12;r.box(A,SL,.01,B,HI,.03,i%2?Ut(WL,.955):WL,null)}r.box(0,LO-.02,-.02,L,SL,.05,WB,WB,WB);
/* (by the corner it comes down to the ground) */
{const N=Math.min(g(0,1),g(5.5,1))-1.4;r.box(0,N,-.3,5.5,LO-.02,.02,WB,null),r.box(5.3,N,-1.55,5.5,LO-.02,-.3,WB,null);for(let i=0;i<4;i++)r.box(1.375*i,SL,.01,1.375*(i+1),HI,.03,i%2?Ut(WL,.955):WL,null)}
win(2.2,6.9,39.75,41.85,6);for(const[A,B,n]of[[25.35,21.05,6],[19.93,17.35,4],[16.23,13.63,4],[12.42,9.81,4],[8.59,5.99,4],[3.2,.6,4]])win(L-A,L-B,39.75,41.85,n);band(L);
for(const q of[26.2,20.5,13,9.2,4.6]){const N=g(L-q,.2)-.2;r.box(L-q-.05,N,.06,L-q+.05,HI-.05,.17,Ut(WB,.8),null)}
v(L-25.4,L-21,42.56,43.86,.39,Jn.skin()),v(L-18.7,L-14.3,42.56,43.86,.39,Jn.allied());
/* the yard's screen: battens for the last 9 m, open further along */
for(let q=L-9.9;q<L-1.2;q+=.22){const N=g(q,-.1)+.25;r.box(q,N,-.14,q+.075,LO-.02,-.07,$(0xb3a48c),null)}{const N=Math.min(g(L-9.9,-.1),g(L-1.2,-.1));r.box(L-9.95,N-.4,-.2,L-1.1,N+.3,-.02,CC),r.box(L-9.95,LO-.55,-.06,L-1.1,LO-.45,-.02,WB)}
for(const q of[10,15.2,20.4,25.3]){const N=g(q,-.6)-.4;r.box(q,N,-.85,q+.45,LO,-.4,WH,null)}}
{const L=p(W,V);face(L);for(let i=0;i<5;i++)r.box(L*i/5,SL,.01,L*(i+1)/5,HI,.03,i%2?Ut(WL,.955):WL,null);r.box(0,LO-.02,-.02,L,SL,.05,WB,WB,WB);win(3.74,6.39,39.75,41.85,4),win(8.18,10.73,39.75,41.85,4),band(L);for(const q of[.03,2.3,8.75,L-.53]){const N=g(q+.25,-.3)-.4;r.box(q,N,-.52,q+.5,LO,-.02,WH,null)}r.box(5.8,LO-.32,-.12,6.25,LO-.08,-.06,$(0x1c9c55),null,null,.5)}
{const L=p(V,K);face(L),r.box(0,HI,.02,L,TOP,.2,BD,BJ,BJ)}
/* the clinics' plant on the roof, in its pen */
{M();const A=-28.6,B=-18.8,C=-8.2,E=.8,T0=TOP+.01;for(const[a0,a1,b0,b1]of[[A,B,C,C+.08],[A,B,E-.08,E],[A,A+.08,C+.08,E-.08],[B-.08,B,C+.08,E-.08]])r.box(a0,T0,b0,a1,T0+1.7,b1,$(0xc9c0b0));for(let i=0;i<5;i++)r.box(A+1+i*1.6,T0,-6.6,A+2.2+i*1.6,T0+1.9,-5.5,$(0xd8d8d3),$(0x6b6f70))}
/* under it, the old end of the wing is in the dark */
{const L=p(s.wing(-1.4,0),s.wing(kt,0)),N=g(L/2,.5)-1.5;r.box(0,N,.02,L,LO-.01,.06,DK,null)}
/* ---- the outside stair between the wing and the big wall: a flight up to a landing, and back up to the clinics' door */
{const at=(q,z)=>{const w=s.centre(q,z);return w},L=p(at(24,0),at(12,0)),Y0=g(3,1.75)+.02,Ym=Y0+2.9,Y1=39.6,TR=$(0xa79f90);/* x from 24 m (east) back to 12 m */
r.box(9.2,Ym-.2,.25,11.6,Ym,3.3,TR,TR,Ut(TR,.7));for(const[q,z]of[[9.4,.4],[11.3,.4],[11.3,3],[9.4,3]])r.box(q-.09,g(q,z)-.3,z-.09,q+.09,Ym-.2,z+.09,WH,null);
const n1=15,n2=14;for(let i=0;i<n1;i++){const q=9.2-(n1-i)*.3;r.box(q,Y0+(Ym-Y0)*(i+1)/(n1+1)-.06,.35,q+.34,Y0+(Ym-Y0)*(i+1)/(n1+1),1.6,TR,TR,Ut(TR,.7))}for(let i=0;i<n2;i++){const q=9.2-(i+1)*.3;r.box(q,Ym+(Y1-Ym)*(i+1)/n2-.06,1.9,q+.34,Ym+(Y1-Ym)*(i+1)/n2,3.2,TR,TR,Ut(TR,.7))}
r.box(2.6,Y1-.2,1.9,5,Y1,3.45,TR,TR,Ut(TR,.7));rail(9.2,11.6,Ym,Ym,3.25),rail(5,9.2,Y1,Ym,3.15),rail(5,9.2,Y1,Ym,1.92),rail(4.7,9.2,Y0,Ym-.05,.38);
{const L2=p(at(12.4,-.3),at(12.4,-3.3));rail(0,L2,Ym,Ym,-.05)}}
/* the bed below it */
{const L=p(s.centre(14,-.4),s.centre(9.6,-.4)),N=Math.min(g(0,2),g(L,2));for(const[A,B,C,D]of[[0,L,2.6,2.8],[0,.2,.05,2.6],[L-.2,L,.05,2.6]])r.box(A,N-.3,C,B,N+.38,D,CC);r.quad(.2,N+.28,2.6,L-.2,N+.28,2.6,L-.2,N+.28,.05,.2,N+.28,.05,bl);for(let q=.6;q<L-.4;q+=.75)for(const z of[.7,1.5,2.2])R(q+rn2()*.3,N+.24,z,.3+rn2()*.22,El,la)}
/* ---- the big wall past it: off-white panels, a joint every 8.5 m, and the brown ribbed band round the roof */
const fascia=(A,B,pale)=>{const y0=l-1.65,y1=l+.04;for(const[a0,a1,c]of pale?[[A,pale[0],FB],[pale[0],pale[1],FP],[pale[1],B,FB]]:[[A,B,FB]]){r.box(a0,y0,.02,a1,y1,.16,c,FR,FR);const n=Math.round((a1-a0)/.62);for(let i=0;i<n;i++){const q=a0+(a1-a0)*(i+.5)/n;r.box(q-.05,y0+.03,.14,q+.05,y1-.05,.195,Ut(c,.84),null)}}};
const edge=(A,B)=>{for(const y0 of[.5,.95])r.box(A,l+y0,-.72,B,l+y0+.045,-.675,Sn,Sn,Sn);const n=Math.round((B-A)/2.3);for(let i=0;i<=n;i++){const q=A+(B-A)*i/n;r.box(q-.025,l-.05,-.725,q+.025,l+.98,-.67,Sn,null)}};
{const L=p(H,s.nw);for(let q=L-8.5;q>24.3;q-=8.5)r.box(q-.13,g(q,.3)-.3,.05,q+.13,l-1.65,.12,Ut(WH,.96),null);
r.box(24.3,38.4,.05,L-2.3,38.46,.075,Ut(Xs,.8),Ut(Xs,.8),Ut(Xs,.7)),fascia(24.2,L+.16),edge(L-13.6,L-.7);
r.box(L-10.1,37.5,.05,L-8.5,38.15,.1,$(0x8f8a80)),r.box(L-12.6,g(L-12,.4)-.2,.05,L-11.6,g(L-12,.4)+2.1,.1,$(0x8d9291));
{const N=g(L-1,.5)-.3;r.box(L-2.25,N,.05,L+.1,38.25,.12,GD,GD),v(L-2.1,L-.15,36.2,37.2,.16,Kn(512,256,(i,t,e)=>{i.fillStyle="#0f6f36",i.fillRect(0,0,t,e),i.fillStyle="#ffffff",i.textBaseline="middle",i.textAlign="center",i.font=`700 104px ${cn}`,i.fillText("Direct",t/2,e*.3,t-30),i.fillText("to boot",t/2,e*.74,t-30)}))}}
/* ---- round the corner: the pick-up bays' awning, the same band, and the sign over the car park */
{const L=p(s.nw,s.centre(0,66.5));fascia(-.16,L,[22.9,36.7]),edge(.7,L-1);for(const[A,B]of[[8.4,10.2],[17.2,19],[26.2,28.2]])r.box(A,39.45,.05,B,l-1.65,.09,$(0x9da292),null);
r.box(0,Math.min(g(0,.5),g(24,.5))-.3,.05,24.4,39.08,.1,GL,null);
const sign=Kn(1024,128,(i,t,e)=>{i.fillStyle="#18994a",i.fillRect(0,0,t,e),i.fillStyle="#ffffff",i.textBaseline="middle",i.textAlign="center",i.font=`700 92px ${cn}`,i.fillText("Direct to boot",t/2,e/2+4)});
for(const[A,B,lo,hi]of[[.7,24.4,38.1,39.35],[24.55,37.4,38.5,39.8]]){r.box(A,hi-.25,.1,B,hi-.1,5.9,$(0x9ba1a3),$(0xb4b9ba),$(0xd4d4cf)),r.box(A,lo,5.9,B,hi,6.04,GL,GD,GD),r.box(A-.14,lo,.1,A,hi,6.04,GD,GD,GD),r.box(B,lo,.1,B+.12,hi,6.04,GD,GD,GD);const m=(A+B)/2;v(m-3.9,m+3.9,lo+.14,hi-.14,6.09,sign)}
for(const q of[2.6,8.5,14.4,20.3,26.2,32.1]){const N=g(q,2.1);r.box(q-.09,N-.3,2.01,q+.09,q<24.5?39.1:39.55,2.19,$(0x4a4f50),null),r.box(q-.14,N-.3,1.96,q+.14,N+1.1,2.24,YL,YL)}
{const N=g(1.4,1.6);r.box(.35,N-.3,.12,2.1,N+2.5,1.7,GL,GD),r.box(.75,N-.1,1.7,1.7,N+2.1,1.74,DK,null)}
r.box(38.1,38.45,.05,53.7,39.5,.13,$(0x6d1f3c),$(0x571730),$(0x571730)),v(38.6,53.2,38.52,39.43,.17,Kn(1024,64,(i,t,e)=>{i.fillStyle="#6d1f3c",i.fillRect(0,0,t,e),i.fillStyle="#1f63b5",i.fillRect(t*.2,2,60,e-4),i.fillStyle="#ffffff",i.textBaseline="middle",i.font=`700 50px ${cn}`,i.fillText("P",t*.2+14,e/2+3),i.font=`700 46px ${cn}`,i.fillText("MOOROOKA SQUARE",t*.2+84,e/2+3,t*.66)}));
{const X1=p(s.centre(0,.56),s.centre(-6.04,.56));v(1.6,5.4,38.3,39.15,.02,sign)}}
/* ---- the white railing on its low wall, along the footpath */
{const P=__RAIL__;for(let k=0;k+1<P.length;k++){const L=p(P[k],P[k+1]),n=Math.max(1,Math.round(L/2.6));for(let i=0;i<n;i++){const A=L*i/n,B=L*(i+1)/n,ya=Math.max(g(A,-.4),g(A,.4))+.3,yb=Math.max(g(B,-.4),g(B,.4))+.3,lo=Math.min(g(A,0),g(B,0))-.5;
r.quad(A,lo,.11,B,lo,.11,B,yb,.11,A,ya,.11,CC),r.quad(B,lo,-.11,A,lo,-.11,A,ya,-.11,B,yb,-.11,CC),r.quad(A,ya,.11,B,yb,.11,B,yb,-.11,A,ya,-.11,Ut(CC,1.08)),(k===0&&i===0)&&r.quad(A,lo,-.11,A,lo,.11,A,ya,.11,A,ya,-.11,CC),(k===P.length-2&&i===n-1)&&r.quad(B,lo,.11,B,lo,-.11,B,yb,-.11,B,yb,.11,CC);rail(A,B,ya,yb,0)}}}
})();"""


def model():
    p = ROOT / "moorooka-model.js"
    s = p.read_text()
    if "anSquareDurack" in s:
        sys.exit("the model has it already")

    def rep(a, b):
        nonlocal s
        assert s.count(a) == 1, (s.count(a), a[:90])
        s = s.replace(a, b)

    # the wing's old Durack Street face (its signs, one strip of glass) goes: the new one is out past it
    i = s.index("(()=>{const L=p(s.wing(0,-.25),s.wing(kt,-.25)),G=")
    j = s.index("(()=>{const C=[4.6,-3.2],I=s.toWing(-204,-442)")
    assert 400 < j - i < 900 and s[i:j].endswith("})(),"), s[i:j][-40:]
    s = s[:i] + s[j:]
    # and its old west end's upper wall, but for the last few metres by the big wall
    rep("r.box(0,Gt-.6,0,X,Gt,.12,fi),_(0,X,Gt,an,1.3,Xs)}", "r.box(0,Gt-.6,0,X,Gt,.12,fi),_(15.95,X,Gt,an,1.3,Xs)}")
    # the big wall: no white awning, no glass; panels 8.5 m wide from the ground to the band
    i = s.index("{const O=g(48,3);_(24.2,X,O+4.1,l,6,Xs),y(31,57,O+.1,O+3.1)")
    j = s.index("const xt=s.centre(0,66.5)")
    assert 200 < j - i < 480, j - i
    s = s[:i] + "_(24.2,X,g(48,3)-1.2,l-1.6,8.5,Xs);" + s[j:]
    rep("X=p(s.nw,xt),_(0,X,g(X/2)+.3,l,6,Xs);", "X=p(s.nw,xt),_(0,X,g(X/2)-1,l-1.6,8.3,Xs);")
    rep("r.frame();const ot=new Qt(r.build(),qn());", JS.replace("__RAIL__", json.dumps(RAIL, separators=(",", ":"))).replace("\n", "") + "r.frame();const ot=new Qt(r.build(),qn());")
    rep("The sides away from Beaudesert Road are a guess.", "The Durack Street side and the pick-up bays are from drone photographs taken about September 2026. The other two sides are a guess.")
    p.write_text(s)
    print("patched")


def ground():
    sys.path[:0] = [str(HERE.parent / "ground/beau_corner"), str(HERE.parent / "ground/beau_median")]
    import plan
    f = ROOT / "surface/index.json"
    d = json.loads(f.read_text())
    m = np.array(d["marks"]).reshape(-1, 4)
    bays = [i for i, q in enumerate(m) if -2440 < q[0] < -2320 and -4360 < q[1] < -4335]
    if not bays:
        sys.exit("the ground has it already")
    assert len(bays) == 5, bays
    # grass from the railing out to the footpath
    P = plan.Plan(-292, -452, -212, -425)
    rail = np.array(RAIL)
    X, Z = P.X, P.Z
    line = np.interp(X, rail[::-1, 0], rail[::-1, 1])
    out = (X > -281.4) & (X < -220.6) & (Z < line - .05) & (Z > -449)
    # (only as far as the footpath's inner edge: the first concrete going out from the railing)
    keep = np.zeros_like(out)
    for c in range(X.shape[1]):
        r = np.where(out[:, c])[0]
        for i in r[::-1]:
            if P.K0[i, c] == plan.CONC:
                break
            keep[i, c] = True
        else:
            keep[:, c] = False
    P.K[keep] = plan.LAWN
    print(round(float(keep.sum() * plan.MX * plan.MZ)), "m2 of grass;", P.write())
    # the five bay lines go in under the wing, off the grass's side of its screen
    for k, i in enumerate(bays):
        x, z = -2350 - 27 * k, round(-4295 - 7.7 * k)
        m[i] = [x, z, x - 13, z + 46]
    d["marks"] = [int(q) for q in m.ravel()]
    f.write_text(json.dumps(d, separators=(",", ":")))


def things():
    f = ROOT / "town.json"
    d = json.loads(f.read_text())
    c = np.frombuffer(base64.b64decode(d["cars"]), "<i2").reshape(-1, 4).copy()
    t = np.frombuffer(base64.b64decode(d["trees"]), "<i2").reshape(-1, 3).copy()
    at = {(-969, -1732): (-242.4, -429.1, 1642), (-958, -1731): (-237.0, -427.6, 3442), (-1123, -1764): (-245.1, -429.9, 1642), (-1088, -1765): (-265.6, -432.6, 2560)}
    n = 0
    for (a, b), (x, z, h) in at.items():
        i = np.where((c[:, 0] == a) & (c[:, 1] == b))[0]
        if len(i) == 1:
            c[i[0], :3] = [round(x * 4), round(z * 4), h]
            n += 1
    if n != 4:
        sys.exit(f"{n} of the 4 cars are where they were: it's been done, or they've moved")
    # kind 0 a gum, 1 a street tree; the height in metres
    new = [(-229.5, -437.0, 1, 4.5), (-235.2, -436.4, 1, 4.5), (-242.4, -438.0, 1, 4.6), (-248.5, -439.4, 0, 15.5), (-258.6, -440.6, 0, 13.5), (-267.6, -441.6, 1, 4.8), (-274.2, -437.2, 1, 7.4)]
    t = np.vstack([t, np.array([[round(x * 4), round(z * 4), k << 8 | round(h * 10)] for x, z, k, h in new], "<i2")])
    d["cars"] = base64.b64encode(c.tobytes()).decode()
    d["trees"] = base64.b64encode(t.tobytes()).decode()
    d["counts"]["trees"] = len(t)
    f.write_text(json.dumps(d, separators=(",", ":"), ensure_ascii=False))
    print(n, "cars moved,", len(new), "trees planted")


{"model": model, "ground": ground, "things": things}[sys.argv[1] if len(sys.argv) > 1 else sys.exit(__doc__)]()
