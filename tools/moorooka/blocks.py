#!/usr/bin/env python3
"""What the app adds to Moorooka is drawn in blocks: only what's in front of you, near enough to see, or near enough to throw a shadow you'd see.

Ash, 25 December 2026: "Moorooka a needs lag scan and improvements, maybe slightly lighter designs". Half of all a phone drew was what the app adds with addParts (shops, workshops, schools,
fences, the car yards), 660,000 triangles a frame wherever you stood. Some of it is one piece from end to end of the suburb, and three.js leaves a piece out only when all of it is off the screen: the
Magic Mile's cars for sale, 165,700 triangles, were drawn from everywhere in Moorooka, and again for the sun's shadows.

- Blocks. A big piece is halved across its longer side until each block has few triangles or is small. Unlike Inverloch's (apply_blocks in tools/lidar/model_lidar.py), whose blocks each have shapes of their
  own, **these all read one copy**: each is a run of the same list (`drawRange`). So everything's sent to the graphics chip at once, as the town opens, exactly as before, and nothing's sent as you walk or turn. That matters
  for the sticks (CLAUDE.md, 14 December 2026).
- Too small to see. In each block, what's small is at the end of the run, and the run stops short of it when it would be under about a dot tall. So a headlight 400 m off isn't drawn, and nothing changes that you could see.
- Small things throw no shadow, as Inverloch's (apply_cast there, and its reasons): under 70 cm, or lying within 40 cm of the ground. Not thin ones as well, as Inverloch's do: the spiky plants down the middle of Beaudesert Road are all
  thin leaves, and lost the shadow they throw on the road. High with high quality shadows, whose shadows are finer, keeps them all.
- What the app adds stands still unless it's told to move, so where it stands isn't worked out again every frame.

It's done once, as each piece is made, before the loading screen goes. No picture, no shader, no listener, and no more memory. A part's handle works as before: its blocks move, glow and go together.
A tool that reads a mesh's triangles has to keep to its `drawRange` now, or it sees them once for every block (tools/flicker does).

The bundle is built from the ai-forge repository and patched in place: run this again after a rebuild, and raise the model's ?v= in app.html and beta/app.html.

    python3 tools/moorooka/blocks.py            # patches town3d/moorooka/moorooka-model.js
    python3 tools/moorooka/blocks.py --check    # says whether it holds it
"""
import re
import sys
from pathlib import Path

MODEL = Path(__file__).resolve().parents[2] / "town3d/moorooka/moorooka-model.js"
MARK, END = "/*anMooBlocks1*/", "/*anMooBlocksEnd*/"
MOST, LEAST, WORTH = 5000, 70, 300  # a block's most triangles, how many metres across is small enough, and the fewest triangles worth sorting
# (@G is three.js's BufferGeometry in the bundle and @M its Mesh)
CODE = MARK + r"""const anTiers=[.35,.7,1.4];
function anMooBlocks(d,hf,most=@MOST,least=@LEAST){const g=d.geometry,P=g?.attributes.position,I=g?.index?.array,A=P?.array;d.anBits=[d];if(!A?.length||P.itemSize!==3||g.groups.length||g.userData.keepArrays||d.material.transparent)return d.anBits;
const n=(I?I.length:P.count)/3|0,all=Object.values(g.attributes);if(n<@WORTH||all.some(a=>!a.array||a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute))return d.anBits;
const M=d.matrix.elements,k=Math.hypot(M[0],M[1],M[2])||1,V=P.count,at=(t,c)=>I?I[t*3+c]:t*3+c,up=new Int32Array(V),find=v=>{while(up[v]!==v)v=up[v]=up[up[v]];return v};
let size=1024;while(size<V*2)size*=2;const table=new Int32Array(size).fill(-1),key=new Int32Array(V*3);for(let v=0;v<V;v++){up[v]=v;const x=key[v*3]=Math.round(A[v*3]*500),y=key[v*3+1]=Math.round(A[v*3+1]*500),z=key[v*3+2]=Math.round(A[v*3+2]*500);let h=(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))>>>0;h=(h^h>>>15)&size-1;
for(;;){const w=table[h];if(w<0){table[h]=v;break}if(key[w*3]===x&&key[w*3+1]===y&&key[w*3+2]===z){up[v]=w;break}h=h+1&size-1}}
for(let t=0;t<n;t++){const a=find(at(t,0)),b=find(at(t,1));a!==b&&(up[b]=a);const c=find(at(t,2)),e=find(a);c!==e&&(up[c]=e)}
const box=new Float32Array(V*6);for(let v=0;v<V;v++)for(let c=0;c<3;c++)box[v*6+c]=1/0,box[v*6+3+c]=-1/0;const X=new Float32Array(n),Z=new Float32Array(n);
for(let t=0;t<n;t++){const a=at(t,0)*3,b=at(t,1)*3,c=at(t,2)*3,r=find(at(t,0));X[t]=(A[a]+A[b]+A[c])/3;Z[t]=(A[a+2]+A[b+2]+A[c+2])/3;for(const q of[a,b,c])for(let e=0;e<3;e++){const f=A[q+e];f<box[r*6+e]&&(box[r*6+e]=f);f>box[r*6+3+e]&&(box[r*6+3+e]=f)}}
const still=hf&&M.every((v,i)=>v===(i%5?0:1)),low=v=>A[v*3+1]-hf.yAt(A[v*3],A[v*3+2])<.4,kind=new Uint8Array(n);
for(let t=0;t<n;t++){const a=at(t,0),r=find(a),L=k*Math.hypot(box[r*6+3]-box[r*6],box[r*6+4]-box[r*6+1],box[r*6+5]-box[r*6+2]),flat=L<.7||still&&low(a)&&low(at(t,1))&&low(at(t,2));
kind[t]=L<.35?5:L<.7?4:L<1.4?flat?3:2:flat?0:1}
const O=new Uint32Array(n),runs=[];for(let t=0;t<n;t++)O[t]=t;
const cut=(lo,hi)=>{let a=1/0,b=-1/0,c=1/0,e=-1/0;for(let i=lo;i<hi;i++){const x=X[O[i]],z=Z[O[i]];x<a&&(a=x);x>b&&(b=x);z<c&&(c=z);z>e&&(e=z)}const w=Math.max(b-a,e-c);if(hi-lo<=most||w*k<=least)return runs.push([lo,hi]);const Q=b-a>=e-c?X:Z,m=Q===X?(a+b)/2:(c+e)/2,S=O.slice(lo,hi);let p=lo;for(const t of S)Q[t]<m&&(O[p++]=t);if(p===lo||p===hi)return O.set(S,lo),runs.push([lo,hi]);let q=p;for(const t of S)Q[t]<m||(O[q++]=t);cut(lo,p);cut(p,hi)};cut(0,n);
for(const R of runs){const S=O.slice(R[0],R[1]),count=[0,0,0,0,0,0];let p=R[0];for(let j=0;j<6;j++)for(const t of S)kind[t]===j&&(O[p++]=t,count[j]++);R.push(count)}
if(I){const F=new I.constructor(I.length);for(let t=0;t<n;t++)for(let c=0;c<3;c++)F[t*3+c]=I[O[t]*3+c];g.index.array=F}else for(const a of all){const s=a.itemSize*3,F=a.array,N=new F.constructor(F.length);for(let t=0;t<n;t++)for(let c=0,f=O[t]*s,o=t*s;c<s;c++)N[o+c]=F[f+c];a.array=N}
g.computeBoundingSphere();g.computeBoundingBox();const B=g.attributes.position.array,J=g.index?.array;
d.anBits=runs.map(([lo,hi,c],i)=>{const q=i?new @G:g;if(i){for(const a in g.attributes)q.setAttribute(a,g.attributes[a]);J&&q.setIndex(g.index);q.boundingBox=g.boundingBox.clone();q.boundingSphere=g.boundingSphere.clone()}return[q,lo,hi,c]}).map(([q,lo,hi,c],i)=>{const m=i?new @M(q,d.material):d,b=q.boundingBox;b.min.set(1/0,1/0,1/0);b.max.set(-1/0,-1/0,-1/0);for(let j=lo*3;j<hi*3;j++){const v=(J?J[j]:j)*3,x=B[v],y=B[v+1],z=B[v+2];x<b.min.x&&(b.min.x=x);y<b.min.y&&(b.min.y=y);z<b.min.z&&(b.min.z=z);x>b.max.x&&(b.max.x=x);y>b.max.y&&(b.max.y=y);z>b.max.z&&(b.max.z=z)}
const s=q.boundingSphere;b.getCenter(s.center);s.radius=b.min.distanceTo(b.max)/2;const T=[c[0]+c[1],c[2]+c[3],c[4],c[5]];q.setDrawRange(lo*3,(hi-lo)*3);q.userData.anRun={from:lo*3,all:(hi-lo)*3,sun:[(lo+c[0])*3,(c[1]+c[2])*3],far:[T[0]+T[1]+T[2],T[0]+T[1],T[0]].map(v=>v*3)};
if(i){m.name=d.name;m.castShadow=d.castShadow;m.receiveShadow=d.receiveShadow;m.renderOrder=d.renderOrder;m.visible=d.visible;m.matrixAutoUpdate=!1;m.matrix.copy(d.matrix)}if(c[1]+c[2]===0)m.castShadow=!1;m.onBeforeRender=anMooSee;m.onBeforeShadow=anMooSun;m.onAfterShadow=anMooWhole;return m});return d.anBits}
function anMooSee(r,o,c,g){const q=g.userData.anRun,s=g.boundingSphere,e=this.matrixWorld.elements,w=c.matrixWorld.elements,x=s.center.x,y=s.center.y,z=s.center.z,k=Math.hypot(e[0],e[1],e[2]),D=Math.hypot(e[0]*x+e[4]*y+e[8]*z+e[12]-w[12],e[1]*x+e[5]*y+e[9]*z+e[13]-w[13],e[2]*x+e[6]*y+e[10]*z+e[14]-w[14])-s.radius*k,p=D>1?c.projectionMatrix.elements[5]*r.domElement.height/2/D:1e9;
g.drawRange.count=p*anTiers[2]<1.2?q.far[2]:p*anTiers[1]<1.2?q.far[1]:p*anTiers[0]<1.2?q.far[0]:q.all;g.drawRange.count||(g.drawRange.count=-1)}
function anMooSun(r,o,c,s,g){const q=g.userData.anRun,t=r.getRenderTarget(),e=s.projectionMatrix.elements,fine=t&&2/e[0]/t.width<.1;g.drawRange.start=fine?q.from:q.sun[0];g.drawRange.count=fine?q.all:q.sun[1]}
function anMooWhole(r,o,c,s,g){const q=g.userData.anRun;g.drawRange.start=q.from;g.drawRange.count=q.all}
// the parked cars and traffic: the sun sees each car's body and glass (without the glass it shone in at the windows and out under the sills). The trim, a piece more to draw, shaded the same ground
function anCarSun(m){m.onBeforeShadow=anCarBody;m.onAfterShadow=anCarAll}
function anCarBody(r,o,c,s,g,m,q){g.drawRange.count=q&&q.materialIndex===1?0:1/0}function anCarAll(r,o,c,s,g){g.drawRange.count=1/0}
""" + END
# the parked cars and traffic: the sun sees each car's painted body alone. Its trim and glass are pieces of their own that shaded the same ground
CLASS = "class f_{constructor(t,e,n,s,r={}){et(this,\"renderer\");"
SWAPS = [
    ("addParts(t){const e=new Ie;e.name=\"guest\";", "addParts(t){const e=new Ie;e.name=\"guest\";e.matrixAutoUpdate=!1;"),
    ("h.castShadow=o>=1,h.receiveShadow=!0,e.add(h),h});", "h.castShadow=o>=1,h.receiveShadow=!0,e.add(...anMooBlocks(h,this.hf)),h.anBits.forEach(q=>{q.matrixWorldNeedsUpdate=!0}),h});"),
    ("a.matrix.fromArray(Array.from(r)),a.matrixWorldNeedsUpdate=!0,this.dirty=!0)}", "a.matrix.fromArray(Array.from(r)),a.matrixWorldNeedsUpdate=!0,a.anBits.length>1&&a.anBits.forEach(q=>{q!==a&&(q.matrix.copy(a.matrix),q.lgMv=a.lgMv,q.matrixWorldNeedsUpdate=!0)}),this.dirty=!0)}"),
    # a see-through piece you can see both sides of was drawn twice, and had three.js look its shader up again both times, every frame: once is enough for a pane
    ("vertexColors:!!s.colors,transparent:o<1,opacity:o,side:s.doubleSide?we:ti}", "vertexColors:!!s.colors,transparent:o<1,opacity:o,side:s.doubleSide?we:ti,forceSinglePass:!0}"),
    ("G&&(g.transparent=!0,g.opacity=.34,g.depthWrite=!1)", "G&&(g.transparent=!0,g.opacity=.34,g.depthWrite=!1,g.forceSinglePass=!0)"),
    ("f.castShadow=!0,f.computeBoundingSphere(),u.computeBoundingSphere(),f.visible=!1;", "f.castShadow=!0,anCarSun(f),f.computeBoundingSphere(),u.computeBoundingSphere(),f.visible=!1;"),
    ("na[Math.floor(s()*na.length)]));l.castShadow=!0}", "na[Math.floor(s()*na.length)]));l.castShadow=!0,anCarSun(l)}"),
    # what never moves isn't worked out again every frame: 2,000 of the town's 2,950 things
    ("this.hf=r.hf,this.atmosphere=r.atmosphere,this.scene.add(", "this.hf=r.hf,this.atmosphere=r.atmosphere,this.scene.matrixAutoUpdate=!1,this.scene.children.forEach(g=>{/^(buildings|trees|kerbs|fences)$/.test(g.name)&&g.traverse(o=>{o.updateMatrix(),o.matrixAutoUpdate=!1,o.matrixWorldNeedsUpdate=!0})}),this.scene.add("),
    ("for(const r of n){r.geometry.dispose();const a=r.material;", "for(const r of n){r.anBits.forEach(q=>q.geometry.dispose());const a=r.material;"),
]


def code(s):
    made = re.search(r"addParts\(t\)\{const e=new [\w$]+;e\.name=\"guest\";.{0,40}?const n=t\.map\(s=>\{const r=new ([\w$]+);", s)
    mesh = re.search(r"flatShading:!!s\.flatShading\}\),h=new ([\w$]+)\(r,c\);", s)
    if not made or not mesh:
        sys.exit("can't find the model's addParts: it has changed, put this right first")
    return CODE.replace("@G", made.group(1)).replace("@MOST", str(MOST)).replace("@M", mesh.group(1)).replace("@LEAST", str(LEAST)).replace("@WORTH", str(WORTH))


def main():
    s = MODEL.read_text(encoding="utf-8")
    want, there = code(s), MARK in s
    if there:
        old = s[s.index(MARK):s.index(END) + len(END)]
        if old == want:
            print("the model draws what the app adds in blocks")
            return 0
        if "--check" in sys.argv:
            print("the model holds an older version of this")
            return 1
        s = s.replace(old, want)
    else:
        if "--check" in sys.argv:
            print("the model lacks it")
            return 1
        for old, new in SWAPS + [(CLASS, want + CLASS)]:
            if s.count(old) != 1:
                sys.exit(f"{s.count(old)} of {old[:90]!r}: the model has changed, put this right first")
            s = s.replace(old, new)
    MODEL.write_text(s, encoding="utf-8")
    print("patched: raise moorooka-model.js's ?v= in app.html and beta/app.html")
    return 0


if __name__ == "__main__":
    sys.exit(main())
