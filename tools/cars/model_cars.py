#!/usr/bin/env python3
"""The cars in the three built models, drawn with the app's own shapes (townCarModel in app.html). Ash, 30 December 2026: "The model barely changed", then "just try yourself to build a better car".

    python3 tools/cars/model_cars.py          patches the three models in place (again and again does no more)
    python3 tools/cars/model_cars.py --check  says whether they are, and changes nothing

Raise each model's ?v= in app.html when it changes one. What it does:

Inverloch  Every car's paint, trim and glass come from anCarInto, and the far ones from anCarFar (the model's own old shapes are still there for a page that gives none). A car's paint shines (anCarGloss) and
           its windows are lit like everything else, not a flat grey. Traffic is no longer squashed to fit a box 1.4 m high, which put people's heads near the roof. And the standing cars are drawn in
           five steps, not three, by how far off each one is: the ten or twenty within 24 m in full, then plainer at 24, 60 and 110 m, so all of them together cost about what they did.
           Which shape and colour stands in each bay is the app's too (anCarMix).
Moorooka   The nearest ten standing cars within 26 m are drawn finer than the rest, and the one you take is whole.
Logan      The one you take is whole. The rest are baked into the town, the plainest that still look right.
"""
import sys
from pathlib import Path

TOWN = Path(__file__).resolve().parents[2] / "town3d"
MARK = "/*anCars2*/"

INV = [
    ("function kc(i,t,e,n,s,few){", "function kc(i,t,e,n,s,few){" + MARK + "if(globalThis.anCarInto)return globalThis.anCarInto(i,t,e,n,s,few);"),
    ("function Fc(i,t){const e=new ae,", "function Fc(i,t){if(globalThis.anCarFar){const b=new ae;globalThis.anCarFar(b,i,null,t);return b.build()}const e=new ae,"),
    ("const Mf=12,Sa=64;function gf(i){const t=new ae,e=zc(i);", "const Mf=12,Sa=64;function gf(i){if(globalThis.anCarLamps){const L=[1,-1].map(s=>globalThis.anCarLamps(i,\"turn\",s)),g=new ze;for(const[k,w]of[[\"position\",\"positions\"],[\"normal\",\"normals\"],[\"color\",\"colors\"]]){const a=new Float32Array(L[0][w].length+L[1][w].length);a.set(L[0][w]);a.set(L[1][w],L[0][w].length);g.setAttribute(k,new Ie(a,3))}g.userData.anSide=L[0].positions.length/3;const n=new ee(g,new Tn({vertexColors:!0,toneMapped:!1,side:be}));return n.visible=!1,n}const t=new ae,e=zc(i);"),
    ("i.geometry.setDrawRange(t<0?0:Mf,Mf))", "i.geometry.setDrawRange(t<0?0:i.geometry.userData.anSide||Mf,i.geometry.userData.anSide||Mf))"),
    ('k(this,"carMat",Js());k(this,"carMatI",Js());k(this,"carMatC",Js());', 'k(this,"carMat",anShine());k(this,"carMatI",anShine());k(this,"carMatC",anShine());'),
    ("function j3(){return $s(", "function anShine(){const m=Js({roughness:.42});return globalThis.anCarGloss?globalThis.anCarGloss(m):m}function anPane(){const m=Js({roughness:.12});m.transparent=!0;m.opacity=.32;m.depthWrite=!1;m.forceSinglePass=!0;return globalThis.anCarGloss(m,!0)}function j3(){if(globalThis.anCarGloss)return anPane();return $s("),
    ("const a=new ee(s.build(),$s(new Tn({vertexColors:!0,transparent:!0,opacity:.34,depthTest:!0,depthWrite:!1,side:be,forceSinglePass:!0})));", "const a=new ee(s.build(),j3());"),
    ("makeCabinCar(t,e){const n=new ae,s=new ae;kc(t,n,n,e,s);", "makeCabinCar(t,e,lv){const n=new ae,s=new ae;kc(t,n,n,e,s,lv);"),
    ("p=this.makeCabinCar(t,a),", 'p=this.makeCabinCar(t,a,"near"),'),
    ("h=(M,m)=>Math.min(1,M/m),u=new X(", "h=(M,m)=>globalThis.anCarInto?1:Math.min(1,M/m),u=new X("),
    ("carShapes(t){return t?Oc(t-1):", 'carShapes(t){return t?Oc(t-1,globalThis.anCarInto?"near":void 0):'),
    ("for(const s of this.anCars||[])s.update()}", "for(const s of this.anCars||[])s.update(t)}"),
]
# the standing cars, a car at a time in the near blocks (the class is anCars, of tools/lidar/model_lidar.py's apply_batches): [how far, the shape it's drawn with]
INV_NEAR = [("this.levels=[[0,1,2],[3],[4]].map(L=>{", "if(globalThis.anCarInto)return this.anSteps(sets,n);this.levels=[[0,1,2],[3],[4]].map(L=>{"),
            ("update(){let due=0;", """anSteps(sets,n){const one=sets[0].meshes,kind=sets[0].shape-1,c=one[0].children.find(q=>q.name==="parked-car-contact");this.reach=[24,60,110];this.eye=null;this.contact?.removeFromParent();
const mesh=(g,like,sun,k,tint=!0)=>{const m=new je(g,like.material,k);m.name=like.name;m.castShadow=sun;m.receiveShadow=like.receiveShadow;m.visible=!1;m.count=0;m.matrixAutoUpdate=!1;m.boundingSphere=new as;m.userData.anBatch=!0;tint&&m.setColorAt(0,new Pt(1,1,1));this.group.add(m);return m};
const set=(L,k)=>{for(const m of L.slice(1))m.instanceMatrix=L[0].instanceMatrix,m.boundingSphere=L[0].boundingSphere;return L},near=(lv,k)=>{const q=Oc(kind,lv);return set([mesh(q.body,one[0],!0,k),mesh(q.trim,one[1],lv==="close",k,!1),mesh(q.panes,one[2],!1,k,!1)])};
this.levels=[near("close",Math.min(n,48)),near("lite",n),near("bare",n),[mesh(one[3].geometry,one[3],!0,n)],[mesh(one[4].geometry,one[4],!1,n)]];
if(c){const m=new je(c.geometry,c.material,n);m.name=c.name;m.count=0;m.matrixAutoUpdate=!1;m.frustumCulled=!1;this.group.add(m);this.contact=m}}
anStep(eye){let due=!this.eye||this.eye.distanceToSquared(eye)>9;for(let i=0;i<this.sets.length;i++){const s=this.sets[i],l=s.lod.level,v=s.body.instanceMatrix.version;if(l===this.at[i]&&v===this.was[i])continue;due=!0;this.at[i]=l;this.was[i]=v}if(!due)return;
(this.eye||(this.eye=new X)).copy(eye);const N=[0,0,0,0,0],B=this.anB||(this.anB=[0,0,0,0,0].map(()=>new Wi)),p=new X,put=(l,s,k)=>{const f=this.levels[l][0],a=s.body.instanceMatrix.array,i=N[l]++;for(let q=0;q<16;q++)f.instanceMatrix.array[i*16+q]=a[k*16+q];const C=s.body.instanceColor.array;for(let q=0;q<3;q++)f.instanceColor.array[i*3+q]=C[k*3+q];p.set(a[k*16+12],a[k*16+13],a[k*16+14]);B[l].expandByPoint(p)};
for(const b of B)b.makeEmpty();let sh=0;for(const s of this.sets){const v=s.lod.level;if(v>2||v<0)continue;const a=s.body.instanceMatrix.array,n=s.body.count;for(let k=0;k<n;k++){if(!a[k*16+15]||!(a[k*16]||a[k*16+2]))continue;if(v){put(v+2,s,k);continue}
const d=Math.hypot(a[k*16+12]-eye.x,a[k*16+13]-eye.y,a[k*16+14]-eye.z);let l=d<this.reach[0]&&N[0]<48?0:d<this.reach[1]?1:d<this.reach[2]?2:3;put(l,s,k);if(this.contact&&l<3){for(let q=0;q<16;q++)this.contact.instanceMatrix.array[sh*16+q]=a[k*16+q];sh++}}}
this.levels.forEach((L,l)=>{const f=L[0],n=N[l];if(n){for(const a of[f.instanceMatrix,f.instanceColor])a.clearUpdateRanges(),a.addUpdateRange(0,n*a.itemSize),a.needsUpdate=!0;B[l].expandByScalar(3).getBoundingSphere(f.boundingSphere)}for(const m of L)m.count=n,m.visible=n>0});
if(this.contact){this.contact.count=sh;this.contact.visible=sh>0;this.contact.instanceMatrix.needsUpdate=!0}}
update(eye){if(this.reach){if(eye)this.anStep(eye);return}let due=0;""")]

MOO = [
    ("function Du(){const i=new se,p=window.anCarShape?window.anCarShape(i,0,[1,1,1])", "function Du(lv){" + MARK + "const i=new se,p=window.anCarShape?window.anCarShape(i,0,[1,1,1],lv)"),
    ("window.anCarGlass&&window.anCarGlass(i,0);", "window.anCarGlass&&window.anCarGlass(i,0,lv);"),
    ("function anOwn(G){const g=qn({roughness:G?.25:.86}),b=g.onBeforeCompile;return ", "function anOwn(G){const g=qn({roughness:G?.12:.5}),b=g.onBeforeCompile;return "),
    ('G&&(g.transparent=!0,g.opacity=.34,g.depthWrite=!1,g.forceSinglePass=!0),g}', 'G&&(g.transparent=!0,g.opacity=.32,g.depthWrite=!1,g.forceSinglePass=!0),window.anCarGloss?window.anCarGloss(g,!!G):g}'),
    ("this.carMat=o.groups.length?[t,anOwn(!1),anOwn(!0)]:t;", "this.carMat=o.groups.length?[window.anCarGloss?window.anCarGloss(qn({roughness:.42})):t,anOwn(!1),anOwn(!0)]:t;"),
    ("this.driven=new rn(this.carFull,this.carMat,64)", 'this.driven=new rn(Du("whole"),this.carMat,64)'),
    ("a.near.visible=o<s,a.far.visible=o>=s&&o<r}}", """a.near.visible=o<s,a.far.visible=o>=s&&o<r}window.anCarShape&&!window.anLiteCars&&this.anClose(t,n)}
anClose(x,z){const w=this.anAt,g=this.drivenAt.size*1e4+this.parkedGone.size;if(w&&w.g===g&&(x-w.x)**2+(z-w.z)**2<4)return;this.anAt={x,z,g};const K=10,L=[];for(const[k,q]of this.parkedAt){const d=(q.x-x)**2+(q.z-z)**2;d<676&&!this.parkedGone.has(k)&&!this.drivenAt.has(k)&&L.push([d,k,q])}L.sort((a,b)=>a[0]-b[0]);L.length=Math.min(K,L.length);
const now=new Set(L.map(q=>q[1])),was=this.anNear||(this.anNear=new Set);for(const k of was)if(!now.has(k)&&!this.parkedGone.has(k)&&!this.drivenAt.has(k)){const q=this.parkedAt.get(k);is(q.near,q.k,!1)}this.anNear=now;let m=this.anFine;if(!m){if(!L.length)return;m=this.anFine=new rn(Du("close"),this.carMat,K);m.name="parked-car-close";m.castShadow=!0;m.receiveShadow=!0;m.frustumCulled=!1;m.setColorAt(0,new Ct(1,1,1));this.group.add(m)}
const c=new Ct;L.forEach(([,,q],i)=>{is(q.near,q.k,!0);m.setMatrixAt(i,Wh.get(q.near).get(q.k));q.near.getColorAt(q.k,c);m.setColorAt(i,c)});m.count=L.length;m.visible=L.length>0;m.instanceMatrix.needsUpdate=!0;m.instanceColor.needsUpdate=!0}"""),
]

LOG = [
    ("window.anCarShape?window.anCarShape(i,(M+l)%3,E):", MARK + 'window.anCarShape?window.anCarShape(i,(M+l)%3,E,e.anM!=null?"whole":void 0):'),
    ("window.anCarGlass(i,k),i.lean(", 'window.anCarGlass(i,k,e.anM!=null?"whole":void 0),i.lean('),
    ("new Qt(e.build(),Xi({roughness:.84,ownGlow:!0}))", "new Qt(e.build(),(window.anCarGloss||(q=>q))(Xi({roughness:.5,ownGlow:!0})))"),
]
# the parts a page adds, marked `shines`: the cars it draws itself
SHINES = {
    "inv": ("d=new ee(anB?anBoth(o):o,u);return d.matrixAutoUpdate=!1,", 'd=new ee(anB?anBoth(o):o,r.shines&&globalThis.anCarGloss?globalThis.anCarGloss(u,r.shines==="all"):u);return d.matrixAutoUpdate=!1,'),
    "moo": ("h=new Qt(r,anShade(c,s.shade));", 'h=new Qt(r,anShade(s.shines&&window.anCarGloss?window.anCarGloss(c,s.shines==="all"):c,s.shade));'),
    "log": ("l=new Qt(r,s.unlit?new di(a):new on({...a,roughness:s.roughness??.9}));", 'anS=s.unlit?new di(a):new on({...a,roughness:s.roughness??.9}),l=new Qt(r,s.shines&&window.anCarGloss?window.anCarGloss(anS,s.shines==="all"):anS);'),
}


# which car stands in which bay (townCarMix in app.html): the model's own, once it has them all, and the ones the app adds, a lot at a time. By where each one stands, so it's the same for everyone
MIXED = "/*anMix1*/"
INV_MIX = [
    ("o.forEach((u,d)=>this.addParkedShape(u,d))}", MIXED + "if(globalThis.anCarMix){const q=o.flatMap((u,d)=>u.map(k=>(k.kind=d-1,k)));globalThis.anCarMix(q);for(const u of o)u.length=0;for(const k of q)o[1+k.kind].push(k)}o.forEach((u,d)=>this.addParkedShape(u,d))}"),
    ("addCars(t){const e=[[],[],[],[]];", "addCars(t){globalThis.anCarMix&&(t=globalThis.anCarMix(t.map(n=>({...n}))));const e=[[],[],[],[]];"),
]


def patch(text, swaps, name, mark=MARK):
    if mark in text:
        return text
    for old, to in swaps:
        if text.count(old) != 1:
            raise SystemExit("%s: can't find %s (%d matches)." % (name, old[:70], text.count(old)))
        text = text.replace(old, to)
    return text


def main():
    bad = 0
    for key, path, swaps in (("inv", next(TOWN.glob("inverloch-model-v78-*.js")), INV + INV_NEAR), ("moo", TOWN / "moorooka/moorooka-model.js", MOO), ("log", TOWN / "logan/logan-model.js", LOG)):
        was = path.read_text(encoding="utf-8")
        out = patch(was, swaps + [SHINES[key]], path.name)
        if key == "inv":
            out = patch(out, INV_MIX, path.name, MIXED)
        print(path.name, "as it should be" if out == was else "changed")
        if out != was:
            bad = 1
            "--check" in sys.argv or path.write_text(out, encoding="utf-8")
    return bad if "--check" in sys.argv else 0


if __name__ == "__main__":
    sys.exit(main())
