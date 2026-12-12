"""Build Logan's road and rail ribbons straight into typed arrays, in town3d/logan/logan-model.js.

Ash, 11 December 2026: "Crashed Logan. Worked for about 3 secs", on his phone and computer, with nothing in the code changed
since it last opened. While Logan opens, its city-wide roads are built by one ribbon builder (class Cn) per road class, and the
builder collected every vertex in plain JavaScript lists (8 bytes a number, regrown as they filled) before copying them into
typed arrays for the graphics card. Across the city that was hundreds of megabytes for a moment, right as the town finished
opening: enough to push a phone over its limit on some loads and not others.

This builder writes each vertex straight into typed arrays that grow by half when full (positions in Float64Array, as the
lists' doubles were, so the terrain lift reads them the same; the rest in Float32Array; indices in Uint32Array) and lets
each go as soon as its copy is made. The geometry is the same to within 0.000002 m (tested on 3,000 random roads, with and
without the terrain lift, loops and both index sizes). On 2.6 million vertices its peak was 270 MB against 712 MB.

logan-model.js is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this
again after one, and raise logan-model.js?v= in app.html and beta/app.html.

    python3 tools/logan/road_builder.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/road_builder.py --check    # says whether the bundle already holds it
"""
import re
import sys
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[2] / "town3d" / "logan" / "logan-model.js"
OLD = 'class Cn{constructor(){lt(this,"pos",[]);lt(this,"side",[]);lt(this,"road",[]);lt(this,"col",[]);lt(this,"idx",[])}get vertexCount(){return this.pos.length/3}add(t,e,n,s,r,o=!1,a=Zc){const l=t.length/3;if(l<2)return;const c=this.vertexCount,d=e/2;let f=0;for(let h=0;h<l;h++){const u=t[h*3],m=t[h*3+1],_=t[h*3+2];h>0&&(f+=Math.hypot(u-t[h*3-3],_-t[h*3-1]));const p=h>0?h-1:o?l-2:0,g=h<l-1?h+1:o?1:l-1;let v=u-t[p*3],M=_-t[p*3+2],S=t[g*3]-u,E=t[g*3+2]-_;const y=Math.hypot(v,M),x=Math.hypot(S,E);y>1e-6?(v/=y,M/=y):(v=S/(x||1),M=E/(x||1)),x>1e-6?(S/=x,E/=x):(S=v,E=M);let b=v+S,P=M+E;const R=Math.hypot(b,P);R<1e-6?(b=S,P=E):(b/=R,P/=R);const L=1/Math.max(b*S+P*E,.45),I=-P*L,C=b*L;for(const A of[1,-1]){const F=r&&d>0?Math.max(m,r.yAt(u+I*A*d,_+C*A*d)):m;this.pos.push(u,F,_),this.side.push(I*A,C*A,d,n/2),this.road.push(A,f,a),this.col.push(s[0],s[1],s[2])}if(h>0){const A=c+(h-1)*2;this.idx.push(A,A+1,A+2,A+1,A+3,A+2)}}if(r&&d>0)for(let h=0;h+1<l;h++){const lgA=(c+h*2)*3,lgS=(c+h*2)*4;let lgUp=0;for(const lgW of[0,1]){const lgX0=this.pos[lgA+lgW*3]+this.side[lgS+lgW*4]*d,lgY0=this.pos[lgA+lgW*3+1],lgZ0=this.pos[lgA+lgW*3+2]+this.side[lgS+lgW*4+1]*d,lgX1=this.pos[lgA+6+lgW*3]+this.side[lgS+8+lgW*4]*d,lgY1=this.pos[lgA+7+lgW*3],lgZ1=this.pos[lgA+8+lgW*3]+this.side[lgS+9+lgW*4]*d;for(const lgT of[.25,.5,.75])lgUp=Math.max(lgUp,r.yAt(lgX0+(lgX1-lgX0)*lgT,lgZ0+(lgZ1-lgZ0)*lgT)-lgY0-(lgY1-lgY0)*lgT)}if(lgUp>.02)for(let lgK=0;lgK<4;lgK++)this.pos[lgA+lgK*3+1]+=lgUp}}build(){const t=new we;return t.setAttribute("position",new qt(new Float32Array(this.pos),3)),t.setAttribute("aSide",new qt(new Float32Array(this.side),4)),t.setAttribute("aRoad",new qt(new Float32Array(this.road),3)),t.setAttribute("color",new qt(new Float32Array(this.col),3)),t.setIndex(this.vertexCount>65535?new qt(new Uint32Array(this.idx),1):new qt(new Uint16Array(this.idx),1)),t.computeBoundingSphere(),t.boundingSphere&&(t.boundingSphere.radius+=400),this.pos=[],this.side=[],this.road=[],this.col=[],this.idx=[],t}}'
NEW = 'class Cn{constructor(){this.n=0,this.ni=0,this.cap=0,this.icap=0,this.qP=null,this.qS=null,this.qR=null,this.qC=null,this.qI=null}get vertexCount(){return this.n}qGrow(v,k){if(this.n+v>this.cap){let c=Math.max(4096,Math.ceil(this.cap*1.5));for(;c<this.n+v;)c=Math.ceil(c*1.5);const g=(a,w,T)=>{const b=new T(c*w);return a&&b.set(a.subarray(0,this.n*w)),b};this.qP=g(this.qP,3,Float64Array),this.qS=g(this.qS,4,Float32Array),this.qR=g(this.qR,3,Float32Array),this.qC=g(this.qC,3,Float32Array),this.cap=c}if(this.ni+k>this.icap){let c=Math.max(8192,Math.ceil(this.icap*1.5));for(;c<this.ni+k;)c=Math.ceil(c*1.5);const b=new Uint32Array(c);this.qI&&b.set(this.qI.subarray(0,this.ni)),this.qI=b,this.icap=c}}add(t,e,n,s,r,o=!1,a=Zc){const l=t.length/3;if(l<2)return;this.qGrow(l*2,(l-1)*6);const qP=this.qP,qS=this.qS,qR=this.qR,qC=this.qC,qI=this.qI,c=this.n,d=e/2;let f=0;for(let h=0;h<l;h++){const u=t[h*3],m=t[h*3+1],_=t[h*3+2];h>0&&(f+=Math.hypot(u-t[h*3-3],_-t[h*3-1]));const p=h>0?h-1:o?l-2:0,g=h<l-1?h+1:o?1:l-1;let v=u-t[p*3],M=_-t[p*3+2],S=t[g*3]-u,E=t[g*3+2]-_;const y=Math.hypot(v,M),x=Math.hypot(S,E);y>1e-6?(v/=y,M/=y):(v=S/(x||1),M=E/(x||1)),x>1e-6?(S/=x,E/=x):(S=v,E=M);let b=v+S,P=M+E;const R=Math.hypot(b,P);R<1e-6?(b=S,P=E):(b/=R,P/=R);const L=1/Math.max(b*S+P*E,.45),I=-P*L,C=b*L;for(const A of[1,-1]){const F=r&&d>0?Math.max(m,r.yAt(u+I*A*d,_+C*A*d)):m,j=this.n++;qP[j*3]=u,qP[j*3+1]=F,qP[j*3+2]=_,qS[j*4]=I*A,qS[j*4+1]=C*A,qS[j*4+2]=d,qS[j*4+3]=n/2,qR[j*3]=A,qR[j*3+1]=f,qR[j*3+2]=a,qC[j*3]=s[0],qC[j*3+1]=s[1],qC[j*3+2]=s[2]}if(h>0){const A=c+(h-1)*2,k=this.ni;qI[k]=A,qI[k+1]=A+1,qI[k+2]=A+2,qI[k+3]=A+1,qI[k+4]=A+3,qI[k+5]=A+2,this.ni+=6}}if(r&&d>0)for(let h=0;h+1<l;h++){const lgA=(c+h*2)*3,lgS=(c+h*2)*4;let lgUp=0;for(const lgW of[0,1]){const lgX0=qP[lgA+lgW*3]+qS[lgS+lgW*4]*d,lgY0=qP[lgA+lgW*3+1],lgZ0=qP[lgA+lgW*3+2]+qS[lgS+lgW*4+1]*d,lgX1=qP[lgA+6+lgW*3]+qS[lgS+8+lgW*4]*d,lgY1=qP[lgA+7+lgW*3],lgZ1=qP[lgA+8+lgW*3]+qS[lgS+9+lgW*4]*d;for(const lgT of[.25,.5,.75])lgUp=Math.max(lgUp,r.yAt(lgX0+(lgX1-lgX0)*lgT,lgZ0+(lgZ1-lgZ0)*lgT)-lgY0-(lgY1-lgY0)*lgT)}if(lgUp>.02)for(let lgK=0;lgK<4;lgK++)qP[lgA+lgK*3+1]+=lgUp}}build(){const t=new we,n=this.n,i=this.ni,z=(k,w)=>{const a=this[k];return this[k]=null,a?a.slice(0,n*w):new Float32Array(0)};return t.setAttribute("position",new qt(this.qP?new Float32Array(this.qP.subarray(0,n*3)):new Float32Array(0),3)),this.qP=null,t.setAttribute("aSide",new qt(z("qS",4),4)),t.setAttribute("aRoad",new qt(z("qR",3),3)),t.setAttribute("color",new qt(z("qC",3),3)),t.setIndex(n>65535?new qt(this.qI?this.qI.slice(0,i):new Uint32Array(0),1):new qt(this.qI?Uint16Array.from(this.qI.subarray(0,i)):new Uint16Array(0),1)),t.computeBoundingSphere(),t.boundingSphere&&(t.boundingSphere.radius+=400),this.qI=null,this.n=this.ni=this.cap=this.icap=0,/*lgRoadBuilder*/t}}'


# The same builder without #1078's terrain lift (Logan's model since 12 December 2026, when #1078, the railway as a track, was
# taken out for crashing Ash's iPhone): the lift loop taken out of both, so either model takes the patch.
_LIFT_OLD = re.search(r"if\(r&&d>0\)for\(let h=0;h\+1<l;h\+\+\)\{const lgA=.*?this\.pos\[lgA\+lgK\*3\+1\]\+=lgUp\}", OLD).group(0)
_LIFT_NEW = re.search(r"if\(r&&d>0\)for\(let h=0;h\+1<l;h\+\+\)\{const lgA=.*?qP\[lgA\+lgK\*3\+1\]\+=lgUp\}", NEW).group(0)
SHAPES = [(OLD, NEW), (OLD.replace(_LIFT_OLD, ""), NEW.replace(_LIFT_NEW, ""))]


def main():
    b = BUNDLE.read_text(encoding="utf8")
    if any(new in b for _, new in SHAPES):
        print("logan-model.js holds road_builder.")
        return
    if "--check" in sys.argv:
        raise SystemExit("logan-model.js lacks tools/logan/road_builder.py's patch: run it")
    for old, new in SHAPES:
        if b.count(old) == 1:
            BUNDLE.write_text(b.replace(old, new), encoding="utf8")
            print("logan-model.js: the road ribbons are built straight into typed arrays")
            return
    raise SystemExit("logan-model.js has changed shape: the road ribbon builder is there %d times." % sum(b.count(o) for o, _ in SHAPES))


if __name__ == "__main__":
    main()
