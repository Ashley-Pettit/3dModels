#!/usr/bin/env python3
"""Moorooka is made with far less memory, and looks the same.

Ash, 26 December 2026, with Safari's "A problem repeatedly occurred" on Moorooka: "Fix moorooka, keep initial load light and dial up if possible". His phone's notes say it closed three times in a minute
as the town came up. An iPhone gives a page about 1.5 GB before it may be closed, and 2 GB before it is, **the graphics chip's share included** (WebKit charges it to the page: its bugs 233941 and 277848), and
Moorooka sat at 1.48 once it was open (a simulated iPhone, by Apple's own count: tools/memory/README.md). Opening it asked for 4.6 GB in all, most of it thrown away again, and Safari's engine is slow to clear up.

What this does to the built model:

- **What the shapes are gathered in** (class `se`): lists of numbers that grow in the size they'll be kept in, used again from one piece to the next, not plain lists eight bytes a number that were copied at the end.
- **Smaller corners.** 24 bytes, not 40: which way it faces and its glow in 4, its colour in 8, where it is as it was. (Inverloch's are packed the same way: apply_pack in tools/lidar/model_lidar.py.)
- **Each house is made once.** There was a near one and a plain far one for all 9,000. The far one is now the first part of the near one's list: its walls and roof, without the windows, doors and steps that come after.
- **What the app adds** (addParts) isn't turned into a plain list on the way in, which alone asked for a gigabyte, and is packed the same once it's cut into blocks.
- **One picture for one canvas** (`anPic`), so the page can let go of a sign it has sent to the graphics chip (letGo in app.html) and still hand the same canvas over again.

All of it happens as the town's built, behind the loading screen. Nothing here loads, sends or makes anything once you're playing.

The bundle is built from the ai-forge repository and patched in place: run this again after a rebuild (after tools/moorooka/blocks.py, plain_shade.py and tools/memory/free_arrays.py, which it builds on), and raise the model's ?v= in
app.html and beta/app.html.

    python3 tools/moorooka/light.py            # patches town3d/moorooka/moorooka-model.js
    python3 tools/moorooka/light.py --check    # says whether it holds it
"""
import sys
from pathlib import Path

MODEL = Path(__file__).resolve().parents[2] / "town3d/moorooka/moorooka-model.js"
MARK, END = "/*anLight1*/", "/*anLightEnd*/"

# (Pe is three.js's BufferAttribute in the bundle, De its Texture, Te the sRGB colour space and Js its repeat wrapping)
CODE = MARK + r"""class anTight extends Pe{constructor(d,s){super(d.array,4,!0);this.data=d;this.itemSize=s;this.isInterleavedBufferAttribute=!0;this.offset=0}get array(){return this.data&&this.data.array}set array(v){this.data&&(this.data.array=v)}
get anTop(){return this.array instanceof Int8Array?127:65535}getX(i){return this.array[i*4]/this.anTop}getY(i){return this.array[i*4+1]/this.anTop}getZ(i){return this.array[i*4+2]/this.anTop}getW(i){return this.array[i*4+3]/this.anTop}
onUpload(f){this.data.onUploadCallback=f;return this}}
const anFour=a=>{const d=new Pe(a,4,!0);d.stride=4;d.anBytes=a.BYTES_PER_ELEMENT*4;return d},anPool=[],anIndex=I=>{let top=0;for(let i=0;i<I.length;i++)I[i]>top&&(top=I[i]);return new Pe(top>=65535?new Uint32Array(I):new Uint16Array(I),1)};
function anPackPart(L){const g=L[0].geometry;if(g.userData.keepArrays)return;for(const name of["normal","color"]){const a=g.attributes[name],F=a&&a.array;if(!(F instanceof Float32Array)||a.itemSize!==3||a.isInterleavedBufferAttribute||a.count<300)continue;
const up=name==="normal",top=up?127:65535,low=up?-1.001:0,high=up?1.001:1,O=up?new Int8Array(a.count*4):new Uint16Array(a.count*4);let ok=!0;for(let i=0,j=0;i<F.length;i+=3,j+=4){const x=F[i],y=F[i+1],z=F[i+2];if(!(x>=low&&x<=high&&y>=low&&y<=high&&z>=low&&z<=high)){ok=!1;break}O[j]=Math.round(x*top);O[j+1]=Math.round(y*top);O[j+2]=Math.round(z*top)}
if(ok){const n=new anTight(anFour(O),3);for(const q of L)q.geometry.setAttribute(name,n)}}}
const anPics=new WeakMap;function anPic(c,q){const k=q?q[0]+","+q[1]:"";let m=anPics.get(c);m||anPics.set(c,m=new Map);let a=m.get(k);if(a&&!(a.anSent&&c.width>1)){a.anUses++;a.anSent||(a.needsUpdate=!0);return a}
a=new De(c);a.colorSpace=Te;a.wrapS=a.wrapT=Js;q&&a.repeat.set(q[0],q[1]);a.anisotropy=4;a.needsUpdate=!0;a.anUses=1;m.set(k,a);return a}
function anPicGone(a){--a.anUses>0||a.anSent||a.dispose()}
""" + END

BUILDER_WAS = ('class se{constructor(){et(this,"pos",[]);et(this,"nor",[]);et(this,"col",[]);et(this,"glo",[]);/*anPlainShade*/et(this,"ns",0);et(this,"wk",null);et(this,"ox",0);et(this,"oy",0);et(this,"oz",0);'
               'et(this,"c",1);et(this,"s",0)}get vertexCount(){return this.pos.length/3}')
# (anR is what it's gathering in and anN how many corners there are; anMore makes room for more; anUp turns the last triangle to face straight up; anAs stands where another one does)
BUILDER_NOW = ('class se{constructor(){et(this,"anN",0);et(this,"anR",null);et(this,"anD",null);/*anPlainShade*/et(this,"ns",0);et(this,"wk",null);et(this,"ox",0);et(this,"oy",0);et(this,"oz",0);'
               'et(this,"c",1);et(this,"s",0)}get vertexCount(){return this.anN}'
               'anMore(){const R=this.anR,k=Math.max(384,R?R.k*2:0),i=anPool.findIndex(q=>q.k>=k),S=i<0?{k,p:new Float32Array(k*3),n:new Int8Array(k*4),c:new Uint16Array(k*4)}:anPool.splice(i,1)[0];R&&(S.p.set(R.p),S.n.set(R.n),S.c.set(R.c));this.anR=S}'
               'anUp(){const N=this.anR.n;for(let k=this.anN-3;k<this.anN;k++)N[k*4]=0,N[k*4+1]=127,N[k*4+2]=0}'
               'anAs(i){this.ox=i.ox;this.oy=i.oy;this.oz=i.oz;this.c=i.c;this.s=i.s;this.ns=i.ns;this.wk=i.wk;return this}')
TRI_WAS = ('this.pos.push(u,m,d,M,g,p,v,_,S),this.nor.push(L,C,D,L,C,D,L,C,D),this.col.push(h[0],h[1],h[2],h[0],h[1],h[2],h[0],h[1],h[2]),f-=2*this.ns,this.glo.push(f,f,f)}')
# (glow goes from -2 to 3 in steps no finer than a twentieth: twenty times it is a whole number)
TRI_NOW = ('this.anR&&this.anN+3<=this.anR.k||this.anMore();const R1=this.anR,P=R1.p,N=R1.n,K=R1.c,X=Math.round(L*127),Y=Math.round(C*127),Z=Math.round(D*127),G=Math.round((f-2*this.ns)*20),'
           'h0=h[0]<0?0:h[0]>1?65535:Math.round(h[0]*65535),h1=h[1]<0?0:h[1]>1?65535:Math.round(h[1]*65535),h2=h[2]<0?0:h[2]>1?65535:Math.round(h[2]*65535);let i=this.anN*3,j=this.anN*4;'
           'P[i]=u;P[i+1]=m;P[i+2]=d;P[i+3]=M;P[i+4]=g;P[i+5]=p;P[i+6]=v;P[i+7]=_;P[i+8]=S;for(i=0;i<3;i++,j+=4)N[j]=X,N[j+1]=Y,N[j+2]=Z,N[j+3]=G,K[j]=h0,K[j+1]=h1,K[j+2]=h2;this.anN+=3}')
BUILD_WAS = ('build(){const t=new Re;return t.setAttribute("position",new Pe(new Float32Array(this.pos),3)),t.setAttribute("normal",new Pe(new Float32Array(this.nor),3)),t.setAttribute("color",new Pe(new Float32Array(this.col),3)),'
             't.setAttribute("glow",new Pe(new Float32Array(this.glo),1)),t.computeBoundingSphere(),t.computeBoundingBox(),this.pos=[],this.nor=[],this.col=[],this.glo=[],t}}')
# (B: another one's corners, to go after its own. What they were gathered in is kept for the next, four at most, and all of it's dropped once the town's built)
BUILD_NOW = ('build(B){const t=new Re,n=this.anN,m=B?B.anN:0,lay=(k,T,s)=>{const O=new T((n+m)*s);n&&O.set(this.anR[k].subarray(0,n*s));m&&O.set(B.anR[k].subarray(0,m*s),n*s);return O},N=anFour(lay("n",Int8Array,4));'
             't.setAttribute("position",new Pe(lay("p",Float32Array,3),3));t.setAttribute("normal",new anTight(N,3));t.setAttribute("color",new anTight(anFour(lay("c",Uint16Array,4)),3));t.setAttribute("glow",new anTight(N,4));'
             't.computeBoundingSphere();t.computeBoundingBox();for(const q of B?[this,B]:[this]){q.anR&&anPool.push(q.anR);q.anR=null;q.anN=0}anPool.sort((a,b)=>a.k-b.k);anPool.length>4&&anPool.splice(0,anPool.length-4);return t}}')

HOUSES_WAS = ('for(const M of h.values()){const p=S=>{const _=new se;for(let E=0;E<M.length;E+=2){const x=M[E];$_(_,t,c(x),o[x+1]/10,o[x+2]/10,[o[x+3],o[x+4],o[x+5]],o[x+6]&3,(o[x+6]&4)!==0,Dn(M[E+1]*7919+13),o[x+6]>>3&3,(o[x+6]&32)!==0,S)}'
              'S||(u+=_.vertexCount/3);const y=new Qt(_.build(),r);return y.receiveShadow=!0,y.geometry.computeBoundingSphere(),window.anFreeCpu&&window.anFreeCpu(y),y},g=p(!1),v=p(!0);g.castShadow=!0,v.visible=!1,d.push({full:g,plain:v}),s.add(g,v)}')
HOUSES_NOW = ('for(const M of h.values()){const _=new se,D=_.anD=new se;for(let E=0;E<M.length;E+=2){const x=M[E];$_(_,t,c(x),o[x+1]/10,o[x+2]/10,[o[x+3],o[x+4],o[x+5]],o[x+6]&3,(o[x+6]&4)!==0,Dn(M[E+1]*7919+13),o[x+6]>>3&3,(o[x+6]&32)!==0,!1)}'
              'const w=_.vertexCount;u+=(w+D.vertexCount)/3;const g=new Qt(_.build(D),r),X=new Re,v=new Qt(X,r);for(const k in g.geometry.attributes)X.setAttribute(k,g.geometry.attributes[k]);X.boundingSphere=g.geometry.boundingSphere.clone();'
              'X.boundingBox=g.geometry.boundingBox.clone();X.setDrawRange(0,w);g.receiveShadow=v.receiveShadow=!0;g.castShadow=!0;v.visible=!1;window.anFreeCpu&&window.anFreeCpu(g);d.push({full:g,plain:v});s.add(g,v)}')

SWAPS = [
    ("the lists the shapes are gathered in", BUILDER_WAS, CODE + BUILDER_NOW),
    ("a triangle", TRI_WAS, TRI_NOW),
    ("a finished shape", BUILD_WAS, BUILD_NOW),
    ("the underside of a canopy", "i.nor.splice(i.nor.length-9,9,0,1,0,0,1,0,0,1,0)", "i.anUp()"),
    ("the glow, sent", "attribute float glow;", "attribute vec4 glow;"),
    ("the glow, read", "vGlow = glow;`", "vGlow = glow.w * 6.35;`"),
    ("a house's solar panels", "Y===0&&h&&!f&&q_(i,ht,", "Y===0&&h&&!f&&q_(i.anD?i.anD.anAs(i):i,ht,"),
    ("a house's windows and doors", "if(a!==Os&&y<2500&&!f){const z=ST?SN:", "const anI=i;if(a!==Os&&y<2500&&!f){i.anD&&(i=i.anD.anAs(i));const z=ST?SN:"),
    ("the end of a house", ":anFront(i,ct,F,S,C,Yt,iu,anNH,anG))}}i.ns=0,i.wk=null,i.frame()}", ":anFront(i,ct,F,S,C,Yt,iu,anNH,anG))}}i=anI,i.ns=0,i.wk=null,i.frame()}"),
    ("the houses", HOUSES_WAS, HOUSES_NOW),
    ("once the town's built", "const b=l_(P1,a.meta,u);return{hf:u,", "const b=l_(P1,a.meta,u);anPool.length=0;return{hf:u,"),
    ("what's let go of once it's drawn", "||a.isInterleavedBufferAttribute||a.usage!==35044", "||a.isInterleavedBufferAttribute&&!(a instanceof anTight)||a.usage!==35044"),
    ("a piece too far off to draw, whose index isn't on the graphics chip yet", "if(!g||!g.isBufferGeometry||g.userData.keepArrays)return;", "if(!g||!g.isBufferGeometry||g.userData.keepArrays)return;if(g.index&&g.drawRange.count<0)return;"),
    ("the app's parts", 'r.setAttribute("position",new re(Array.from(s.positions),3)),s.colors&&r.setAttribute("color",new re(Array.from(s.colors),3)),s.uvs&&r.setAttribute("uv",new re(Array.from(s.uvs),2)),'
     's.indices&&r.setIndex(Array.from(s.indices)),s.normals?r.setAttribute("normal",new re(Array.from(s.normals),3)):r.computeVertexNormals();',
     'r.setAttribute("position",new re(s.positions,3)),s.colors&&r.setAttribute("color",new re(s.colors,3)),s.uvs&&r.setAttribute("uv",new re(s.uvs,2)),'
     's.indices&&r.setIndex(anIndex(s.indices)),s.normals?r.setAttribute("normal",new re(s.normals,3)):r.computeVertexNormals();'),
    ("the app's pictures", "s.map&&(a=new De(s.map),a.colorSpace=Te,a.wrapS=a.wrapT=Js,s.mapRepeat&&a.repeat.set(s.mapRepeat[0],s.mapRepeat[1]),a.anisotropy=4,a.needsUpdate=!0);", "s.map&&(a=anPic(s.map,s.mapRepeat));"),
    ("a picture taken out", "const a=r.material;(s=a.map)==null||s.dispose(),a.dispose()}", "const a=r.material;(s=a.map)==null||anPicGone(s),a.dispose()}"),
    ("where a part stands", "h.matrix.fromArray(Array.from(s.matrix))", "h.matrix.fromArray(s.matrix)"),
    ("a part that moves", "a.matrix.fromArray(Array.from(r))", "a.matrix.fromArray(r)"),
    ("Moorooka Square's signs, painted in the page on a phone (anOnce in app.html)", 'n.height=t*ca;const s=n.getContext("2d");s.scale(ca,ca)', 'n.height=t*ca;const s=n.getContext("2d",window.anOnce);s.scale(ca,ca)'),
    ("a part's blocks", "e.add(...anMooBlocks(h,this.hf)),", "e.add(...anMooBlocks(h,this.hf)),anPackPart(h.anBits),"),
]


def main():
    b = MODEL.read_text(encoding="utf8")
    if "--check" in sys.argv:
        print("moorooka-model.js " + ("holds light." if MARK in b else "needs light."))
        sys.exit(0 if MARK in b else 1)
    if MARK in b:
        print("moorooka-model.js: already light.")
        return
    for what, old, _ in SWAPS:
        if b.count(old) != 1:
            raise SystemExit("moorooka-model.js has changed shape: %s (%d matches for %r)." % (what, b.count(old), old[:70]))
    for _, old, new in SWAPS:
        b = b.replace(old, new)
    MODEL.write_text(b, encoding="utf8")
    print("moorooka-model.js: %d places patched. Raise its ?v= in app.html and beta/app.html." % len(SWAPS))


if __name__ == "__main__":
    main()
