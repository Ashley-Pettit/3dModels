#!/usr/bin/env python3
"""Moorooka's model: the kerb drops at the driveways in town.json's kerbDrop, and comes down to the road all along.

    python3 tools/moorooka/kerb_model.py            # patches town3d/moorooka/moorooka-model.js (raise its ?v= in app.html and beta/app.html after)
    python3 tools/moorooka/kerb_model.py --check    # says whether it's in

It stops, changing nothing, unless it finds each piece of text exactly once. If the file clashes with main, take main's copy and run it again.

The kerbs are drawn on Medium and High (function x1). What this changes:

- A drop. kerbDrop is Int16 numbers, base64, three for each driveway: the middle of its low part on the kerb's line (x and z) and half how long that is, in decimetres
  (tools/moorooka/kerb_drops.py finds them). There the kerb is 2.5 cm high at the road and runs back 0.4 m into the driveway, with a slope of 0.6 m up to the full kerb each side.
  Where the ground creases under a low part it's cut there, so the ground never comes up through it.
- Its foot. The kerb's face started 2 cm over the road, and the road's paint stops 2 to 4 cm short of it along a fifth of the kerbs, so a thin line of whatever's painted there showed at
  its foot: green beside grass. The face leans now: its foot is 15 cm under the road, as the road dips between the kerb's points, and 9 cm out from the top edge.
- Fewer pieces. A kerb was drawn in pieces of 6 m or less. Ones that lie in a line, within 3 cm up or down and 2 cm across, are drawn as one now, up to 40 m. That saves nearly as
  many triangles as the drops add, and the kerb stands as far off the ground as it did (11 to 26 cm over the road, 18 in the middle: the ground creases between its points).
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MODEL = ROOT / "town3d/moorooka/moorooka-model.js"
MARK = "/*anKerbDrop*/"

# one piece of kerb, from Pk to Rk: [the road's edge x, its foot, z, the back edge x, its top, z, the ground there]. L is which side of the street
OLD = ("anQ=(Pk,Rk,L)=>{const te=h((Pk[0]+Rk[3])/2,(Pk[2]+Rk[5])/2),$t=Rk[4],gt=Pk[4];L>0?(te.quad(Pk[0],Pk[1],Pk[2],Rk[0],Rk[1],Rk[2],Rk[0],$t,Rk[2],Pk[0],gt,Pk[2],Ut(rs,.9)),"
       "te.quad(Pk[0],gt,Pk[2],Rk[0],$t,Rk[2],Rk[3],$t,Rk[5],Pk[3],gt,Pk[5],rs),te.quad(Pk[3],gt,Pk[5],Rk[3],$t,Rk[5],Rk[3],Rk[6]-.3,Rk[5],Pk[3],Pk[6]-.3,Pk[5],Ut(rs,.85))):"
       "(te.quad(Rk[0],Rk[1],Rk[2],Pk[0],Pk[1],Pk[2],Pk[0],gt,Pk[2],Rk[0],$t,Rk[2],Ut(rs,.9)),te.quad(Rk[0],$t,Rk[2],Pk[0],gt,Pk[2],Pk[3],gt,Pk[5],Rk[3],$t,Rk[5],rs),"
       "te.quad(Rk[3],$t,Rk[5],Pk[3],gt,Pk[5],Pk[3],Pk[6]-.3,Pk[5],Rk[3],Rk[6]-.3,Rk[5],Ut(rs,.85)))}")
NEW = (MARK +
       # the drops, by 16 m square
       "anDK=(x,z)=>(Math.floor(x/16)+4096)*8192+Math.floor(z/16)+4096,anDG=(()=>{const G=new Map;if(anKDsrc){const B=atob(anKDsrc),Q=new Int16Array(B.length>>1);"
       "for(let j=0;j<Q.length;j++)Q[j]=B.charCodeAt(j*2)|B.charCodeAt(j*2+1)<<8;for(let j=0;j+2<Q.length;j+=3){const q=[Q[j]/10,Q[j+1]/10,Q[j+2]/10],k=anDK(q[0],q[1]);"
       "(G.get(k)||G.set(k,[]).get(k)).push(q)}}return G})(),anSl=.6,anC0=Ut(rs,.9),anC1=Ut(rs,.85),"
       # the ones along a straight l metres long from (ax, az): where each low part starts and stops
       "anOn=(ax,az,ux,uz,l)=>{const D=[],bx=ax+ux*l,bz=az+uz*l;for(let x=Math.floor((Math.min(ax,bx)-9)/16);x<=Math.floor((Math.max(ax,bx)+9)/16);x++)"
       "for(let z=Math.floor((Math.min(az,bz)-9)/16);z<=Math.floor((Math.max(az,bz)+9)/16);z++)for(const q of anDG.get((x+4096)*8192+z+4096)||[]){"
       "const X=q[0]-ax,Z=q[1]-az,s=X*ux+Z*uz;Math.abs(X*uz-Z*ux)<.8&&s+q[2]+anSl>0&&s-q[2]-anSl<l&&D.push([s-q[2],s+q[2]])}return D},"
       # what's across it: the face, the top and, where it stands up, the back
       "anPut=(te,P,R,L)=>{L<0&&([P,R]=[R,P]);te.quad(P[9],P[1],P[10],R[9],R[1],R[10],R[0],R[7],R[2],P[0],P[7],P[2],anC0);"
       "te.quad(P[0],P[7],P[2],R[0],R[7],R[2],R[3],R[4],R[5],P[3],P[4],P[5],rs);P[8]&&R[8]?te.quad(P[3],P[4],P[5],R[3],R[4],R[5],R[3],R[6]-.3,R[5],P[3],P[6]-.3,P[5],anC1):P[8]?te.tri(P[3],P[4],P[5],R[3],R[4],R[5],P[3],P[6]-.3,P[5],anC1):"
       "R[8]&&te.tri(P[3],P[4],P[5],R[3],R[4],R[5],R[3],R[6]-.3,R[5],anC1)},"
       "anW={P:null},anEnd=()=>{const{P,R,L}=anW;if(!P)return;anW.P=null;const dx=R[0]-P[0],dz=R[2]-P[2],l=Math.hypot(dx,dz);if(l<.01)return;"
       "const ux=dx/l,uz=dz/l,D=anOn(P[0],P[2],ux,uz,l),up=s=>{let m=1;for(const[a,b]of D)m=Math.min(m,Math.max(a-s,s-b,0)/anSl);return m},"
       # across it, s metres along: m is 1 for the whole kerb and 0 where it's low (and there it runs 0.6 m back, into the driveway)
       "at=s=>{const t=s/l,x=P[0]+dx*t,z=P[2]+dz*t,m=up(s);let nx=P[3]-P[0]+(R[3]-R[0]-P[3]+P[0])*t,nz=P[5]-P[2]+(R[5]-R[2]-P[5]+P[2])*t;const q=Math.hypot(nx,nz)||1,o=ea+(.6-ea)*(1-m);nx/=q;nz/=q;"
       "const X=x+nx*o,Z=z+nz*o,y=e.yAt(x,z),w=e.yAt(X,Z),H=Math.max(y+.02,w+.05)+m1;return[x,y-.15,z,X,H*m+(w-.01)*(1-m),Z,w,H*m+(y+.025)*(1-m),m,x-nx*.09,z-nz*.09]};let T=[0,l];for(const[a,b]of D)for(const v of[a-anSl,a,b,b+anSl])v>.03&&v<l-.03&&T.push(v);T.sort((a,b)=>a-b);"
       # the ground is flat triangles: cut where their edges cross it, unless it makes no odds (4 mm in a low part, 15 cm where the kerb's whole)
       "{const N=[],y=s=>e.yAt(P[0]+ux*s,P[2]+uz*s);for(let j=1;j<T.length;j++){const a=T[j-1],b=T[j],m=up(a)+up(b),most=m<.11?.004:m>1.89?.15:9;if(most>1||b-a<.1)continue;"
       "const gx=(P[0]-e.xMin)/e.dx,gz=(P[2]-e.zMin)/e.dz,ya=y(a),yb=y(b),M=[];let off=0;for(const[p,d]of[[gx,ux/e.dx],[gz,uz/e.dz],[gx+gz,ux/e.dx+uz/e.dz]]){if(Math.abs(d)<1e-5)continue;"
       "const f=p+d*a,g=p+d*b;for(let k=Math.ceil(Math.min(f,g));k<=Math.max(f,g);k++){const s=(k-p)/d;s>a+.02&&s<b-.02&&(M.push(s),off=Math.max(off,Math.abs(y(s)-ya-(yb-ya)*(s-a)/(b-a))))}}off>most&&N.push(...M)}"
       "N.length&&(T=[...T,...N].sort((a,b)=>a-b))}"
       "const te=h((P[0]+R[3])/2,(P[2]+R[5])/2);let k=at(0);for(let j=1;j<T.length;j++){if(T[j]-T[j-1]<.01)continue;const q=at(T[j]);anPut(te,k,q,L);k=q}},"
       # two pieces in one line are drawn as one
       "anLine=(P,M,R)=>{const l=Math.hypot(R[0]-P[0],R[2]-P[2]);if(l>40||l<.01)return!1;const ux=(R[0]-P[0])/l,uz=(R[2]-P[2])/l;for(const q of M){const X=q[0]-P[0],Z=q[2]-P[2],t=(X*ux+Z*uz)/l;"
       "if(t<=0||t>=1||Math.abs(X*uz-Z*ux)>.02||Math.hypot(P[3]+(R[3]-P[3])*t-q[3],P[5]+(R[5]-P[5])*t-q[5])>.03||Math.abs(P[4]+(R[4]-P[4])*t-q[4])>.03)return!1}return!0},"
       "anQ=(Pk,Rk,L)=>{if(anW.P&&anW.R===Pk&&anW.L===L&&anLine(anW.P,[...anW.M,Pk],Rk)){anW.M.push(Pk);anW.R=Rk;return}anEnd();anW.P=Pk;anW.R=Rk;anW.L=L;anW.M=[]}")

LOOP = ("{const te=h(bt,ut),$t=Rt[4],gt=Dt.k[4];L>0?(te.quad(Dt.k[0],Dt.k[1],Dt.k[2],Rt[0],Rt[1],Rt[2],Rt[0],$t,Rt[2],Dt.k[0],gt,Dt.k[2],Ut(rs,.9)),"
        "te.quad(Dt.k[0],gt,Dt.k[2],Rt[0],$t,Rt[2],Rt[3],$t,Rt[5],Dt.k[3],gt,Dt.k[5],rs),te.quad(Dt.k[3],gt,Dt.k[5],Rt[3],$t,Rt[5],Rt[3],Rt[6]-.3,Rt[5],Dt.k[3],Dt.k[6]-.3,Dt.k[5],Ut(rs,.85))):"
        "(te.quad(Rt[0],Rt[1],Rt[2],Dt.k[0],Dt.k[1],Dt.k[2],Dt.k[0],gt,Dt.k[2],Rt[0],$t,Rt[2],Ut(rs,.9)),te.quad(Rt[0],$t,Rt[2],Dt.k[0],gt,Dt.k[2],Dt.k[3],gt,Dt.k[5],Rt[3],$t,Rt[5],rs),"
        "te.quad(Rt[3],$t,Rt[5],Dt.k[3],gt,Dt.k[5],Dt.k[3],Dt.k[6]-.3,Dt.k[5],Rt[3],Rt[6]-.3,Rt[5],Ut(rs,.85)))}")

SWAPS = [
    ("function x1(i,t,e,n,s={},anKOsrc){", "function x1(i,t,e,n,s={},anKOsrc,anKDsrc){"),
    ("a.footpaths,a.kerbOff)", "a.footpaths,a.kerbOff,a.kerbDrop)"),
    (OLD, NEW),
    ("&&!(globalThis.anOwnKerb&&globalThis.anOwnKerb((Dt.k[0]+Rt[0])/2,(Dt.k[2]+Rt[2])/2)))" + LOOP, "&&!(globalThis.anOwnKerb&&globalThis.anOwnKerb((Dt.k[0]+Rt[0])/2,(Dt.k[2]+Rt[2])/2)))anQ(Dt.k,Rt,L);"),
    ("}anRuns(anK,y,E,R)}});anJoin();", "}anRuns(anK,y,E,R)}});anJoin();anEnd();"),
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
        print("the kerb drops at the driveways" if ok else "the model doesn't have it, or not all of it")
        sys.exit(0 if ok else 1)
    MODEL.write_text(patched(s), encoding="utf-8")
    print("patched: raise moorooka-model.js's ?v= in app.html and beta/app.html")


if __name__ == "__main__":
    main()
