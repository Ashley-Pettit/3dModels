"""Inverloch's materials stay as they are from one frame to the next, so three.js isn't asked to look their shaders up again as it draws.

Ash, 30 December 2026, with the crash file from his PC: "Investigate this crash whilst playing escape artist", then "I care about making the game stable". Chrome's tab went in the middle of `getParameters`, the part of three.js
that lists all 130 or so things a shader depends on. It's meant to run as something's first drawn. In Inverloch it ran 18 to 24 times on every frame, for good, and 35 to 43 times in a game of Escape Artist. Two things asked for it:

- **a see-through piece you can see both sides of** is drawn twice by three.js, back then front, by changing the material over and back, which counts as a new material both times. Every light, box and wall in Escape Artist is one.
  Moorooka's have been drawn once since its blocks (tools/moorooka/blocks.py). Here, a piece that's only laid down and moved has both its sides in its own shape, the back ones first (`anBoth`): one draw, and the very same picture,
  which matters for a beam or a dome, where you see the far side through the near one. One the app goes on to change (`onMesh`), or that lies on the ground, is drawn once as Moorooka's are;
- **one paint for every car**, whether it was drawn by itself (traffic), as one of many (the trims) or as one of many with a colour each (the bodies). Each of those is a different shader, so it was swapped at every one. Now each
  has its own copy of the paint: `carMat`, `carMatI`, `carMatC`. The shadows did the same with three.js's one shadow material, 6 to 10 times a frame.

The bundle's built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this again after one (and after tools/lidar/model_lidar.py), and raise the model's ?v= in app.html.

    python3 tools/town/steady_materials.py            # patches the model
    python3 tools/town/steady_materials.py --check    # says whether it holds it
"""
import sys
from pathlib import Path

PATH = Path(__file__).resolve().parents[2] / "town3d" / "inverloch-model-v78-13cee243.js"
# a shape with every triangle in it twice: the other way round first, facing the other way, then as it was. Drawn from the front only, that's three.js's two goes (the back, then the front) in one
BOTH = ('function anBoth(g){const n=g.attributes.position.count,x=g.index?g.index.array:null,m=x?x.length:n,I=new(2*n>65535?Uint32Array:Uint16Array)(2*m),G=new ze;'
        'for(const k in g.attributes){const a=g.attributes[k],A=a.array,B=new A.constructor(2*A.length);B.set(A);B.set(A,A.length);if(k==="normal")for(let i=0;i<A.length;i++)B[i]=-A[i];G.setAttribute(k,new Ie(B,a.itemSize,a.normalized))}'
        'for(let i=0;i+2<m;i+=3){const a=x?x[i]:i,b=x?x[i+1]:i+1,c=x?x[i+2]:i+2;I[i]=a;I[i+1]=c;I[i+2]=b;I[m+i]=n+a;I[m+i+1]=n+b;I[m+i+2]=n+c}return G.setIndex(new Ie(I,1)),G}\n')
SWAPS = [
    ('class anCars{constructor(group,sets)', BOTH + 'class anCars{constructor(group,sets)'),
    ('const c=r.opacity??1,h={color:new Pt().setRGB(...r.color??[1,1,1]),map:l,vertexColors:!!r.colors,transparent:c<1,opacity:c,side:r.doubleSide?be:ii,',
     'const c=r.opacity??1,anT=c<1&&!!r.doubleSide,anB=anT&&!r.onMesh&&!r.onGround&&!r.roadOverlay,h={color:new Pt().setRGB(...r.color??[1,1,1]),map:l,vertexColors:!!r.colors,transparent:c<1,opacity:c,side:r.doubleSide&&!anB?be:ii,forceSinglePass:anT,'),
    ('flatShading:!!r.flatShading}),d=new ee(o,u);', 'flatShading:!!r.flatShading}),d=new ee(anB?anBoth(o):o,u);'),
    # the water's edge and the lagoon lie flat: there's no far side to see
    ('transparent:!0,opacity:.8,side:be,depthWrite:!1,polygonOffset:!0', 'transparent:!0,opacity:.8,side:be,forceSinglePass:!0,depthWrite:!1,polygonOffset:!0'),
    ('transparent:!0,depthWrite:!1,side:be,defines:{LAGOON:1,', 'transparent:!0,depthWrite:!1,side:be,forceSinglePass:!0,defines:{LAGOON:1,'),
    # the cars' paint
    ('k(this,"carMat",Js());', 'k(this,"carMat",Js());k(this,"carMatI",Js());k(this,"carMatC",Js());'),
    ('h.name="parked-car-near-body",', 'h.material=f.material=p.material=this.carMatC,u.material=this.carMatI,h.name="parked-car-near-body",'),
    ('{body:new je(g.body,this.carMat,Sa),trim:g.trim?new je(g.trim,this.carMat,Sa)', '{body:new je(g.body,this.carMatC,Sa),trim:g.trim?new je(g.trim,this.carMatI,Sa)'),
    ('a=this.traffic=new je(o?o.body:pf(),t,s)', 'a=this.traffic=new je(o?o.body:pf(),this.carMatI,s)'),
    ('c=this.trafficTrim=new je(o.trim,t,s)', 'c=this.trafficTrim=new je(o.trim,this.carMatI,s)'),
    # and three.js's own one material for every shadow, on a computer at High and on a phone at Medium: one each for single pieces, for many of one, and for many of one with a colour each
    ('a=new Du,l=new lm,c={},', 'a=new Du,anDepthI=new Du,anDepthC=new Du,l=new lm,c={},'),
    ('E=S.isPointLight===!0?l:a,i.localClippingEnabled', 'E=S.isPointLight===!0?l:L.isInstancedMesh?L.instanceColor?anDepthC:anDepthI:a,i.localClippingEnabled'),
    # (the LiDAR cut leaves the cars whole, by their paint)
    ('L&&L.carMat||[],L&&L.carGlass||[]', 'L&&L.carMat||[],L&&L.carMatI||[],L&&L.carMatC||[],L&&L.carGlass||[]'),
]

# ...as tools/cars/model_cars.py leaves two of them, which goes on after this
LATER = ['d=new ee(anB?anBoth(o):o,r.shines&&', 'k(this,"carMat",anShine());k(this,"carMatI",anShine());k(this,"carMatC",anShine());']


def main():
    check, b = "--check" in sys.argv, PATH.read_text(encoding="utf-8"); was, bad = b, 0
    for old, new in SWAPS:
        if new in b or any(x in b and x[:24] in new.replace("Js()", "anShine()") for x in LATER): continue
        if check: bad += 1; print(f"{PATH.name} lacks {new[:80]}"); continue
        assert b.count(old) == 1, f"{b.count(old)} of {old[:90]}"
        b = b.replace(old, new)
    if not check and b != was: PATH.write_text(b, encoding="utf-8"); print("patched", PATH.name)
    elif not bad: print(PATH.name, "keeps its materials steady")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
