#!/usr/bin/env python3
"""No shadow falls on Moorooka's plain buildings: the houses, sheds and shops the model draws from the survey.

Ash, 24 December 2026: "Remove shadows from low res buildings in moorooka" (that morning, of Inverloch: "From low res buildings remove shadows. Dont do it
for nicely styled ones"). On a flat wall all a shadow showed was the building's own eaves and window hoods, as a ragged dark band, at every graphics level.

What's marked, and what isn't:

- marked: the walls, windows, doors, roofs and hoods of every building in the model's own building pieces. They still throw their shadows on the ground;
- not marked: the front step, stairs, landing, rails and the concrete at the foot of the stairs. They lie on the ground in the house's own shade, and glowed white
  without it. The servos' canopies, for the same reason: their undersides and the concrete under them;
- not marked: a wall with an awning or a verandah built out over it, with its windows (app.html's anShadeWall says which), so a shopfront keeps its shade;
- not in these pieces at all, so untouched: what's drawn by hand (Beaudesert Road's shops, Moorooka Square, number 6 and its neighbours), fences and backyards.

How: each corner already carries a number for the light in a window at night (`glow`, 0 or 1). A marked corner has 2 taken off it, and the shader leaves the sun's
shadow out where it's under zero. So there's nothing more to draw, no more memory, and less work for each dot of a wall.

The bundle is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run it again after one, and raise the model's ?v= in
app.html and beta/app.html.

    python3 tools/moorooka/plain_shade.py            # patches town3d/moorooka/moorooka-model.js
    python3 tools/moorooka/plain_shade.py --check    # says whether it holds it
"""
import sys
from pathlib import Path

MODEL = Path(__file__).resolve().parents[2] / "town3d/moorooka/moorooka-model.js"
SWAPS = [
    # the shape builder: `ns` is 1 while what's being built takes no shadow; `wk`, wall by wall round a building, is true where one keeps its shade
    ('et(this,"glo",[]);et(this,"ox",0);', 'et(this,"glo",[]);/*anPlainShade*/et(this,"ns",0);et(this,"wk",null);et(this,"ox",0);'),
    ("this.glo.push(f,f,f)}", "f-=2*this.ns,this.glo.push(f,f,f)}"),
    ("walls(t,e,n,s,r=0){const a=t.length/2,o=nl(t)>0;for(let l=0;l<a;l++){const c=(l+1)%a,",
     "walls(t,e,n,s,r=0){const a=t.length/2,o=nl(t)>0,K=this.wk;for(let l=0;l<a;l++){K&&(this.ns=K[l]?0:1);const c=(l+1)%a,"),
    ("o?this.quad(u,e,d,h,e,f,h,n,f,u,n,d,s,r):this.quad(h,e,f,u,e,d,u,n,d,h,n,f,s,r)}}cap(",
     "o?this.quad(u,e,d,h,e,f,h,n,f,u,n,d,s,r):this.quad(h,e,f,u,e,d,u,n,d,h,n,f,s,r)}K&&(this.ns=1)}cap("),
    # the shader
    ("totalEmissiveRadiance += uGlowColor * vGlow * uNight * 2.4;`)},t.customProgramCacheKey=()=>\"inverloch-model\",t}",
     "totalEmissiveRadiance += uGlowColor * ( vGlow < -0.5 ? vGlow + 2.0 : vGlow ) * uNight * 2.4;`).replace(\"#include <lights_fragment_begin>\",`bool anShade = receiveShadow && vGlow > -0.5;\n"
     "#define receiveShadow anShade\n#include <lights_fragment_begin>\n#undef receiveShadow`)},t.customProgramCacheKey=()=>\"inverloch-model\",t}"),
    # a building: marked unless it's a canopy. (The far version isn't asked wall by wall: it's past where the shadows end)
    ("AO.shift&&(e=Array.from(e,(q,j)=>q+AO.shift[j%2])));let RQ=[],",
     "AO.shift&&(e=Array.from(e,(q,j)=>q+AO.shift[j%2])));const anNS=AO&&AO.canopy?0:1,anKW=anNS&&!f&&typeof window<\"u\"&&window.anShadeWall;i.ns=anNS;"
     "if(anKW){const K=[];for(let z=0;z<u;z++){const W=(z+1)%u;K.push(!!anKW(e[z*2],e[z*2+1],e[W*2],e[W*2+1]))}i.wk=K.includes(!0)?K:null}let RQ=[],"),
    ("const anNH=typeof window<\"u\"&&window.anNoHood&&window.anNoHood(H,X,ht,Y);",
     "i.ns=i.wk&&i.wk[V]?0:anNS;const anNH=typeof window<\"u\"&&window.anNoHood&&window.anNoHood(H,X,ht,Y);"),
    ("anFront(i,ct,F,S,C,Yt,iu,anNH,anG))}}i.frame()}function Z_(", "anFront(i,ct,F,S,C,Yt,iu,anNH,anG))}}i.ns=0,i.wk=null,i.frame()}function Z_("),
    # the front step, and a hillside house's stairs, landing and concrete: only the door itself and its hood are marked
    ("b.box(u-.7,y0-.3,.02,u+.7,y0+.12,.9,[.42,.4,.36])}", "b.ns=0;b.box(u-.7,y0-.3,.02,u+.7,y0+.12,.9,[.42,.4,.36])}"),
    ("function anDoor(i,L,F,S,C,n,W,G,enc,NH,gx,M,p,ST){const u=n?((n>>1)+.5)/n*L:L/2,D=[.147,.069,.031],\ndoor=y=>{i.quad(",
     "function anDoor(i,L,F,S,C,n,W,G,enc,NH,gx,M,p,ST){const u=n?((n>>1)+.5)/n*L:L/2,D=[.147,.069,.031],anN=i.ns,\ndoor=y=>{i.ns=anN;i.quad("),
    ("NH||i.quad(u+1.05,ah,0,u-1.05,ah,0,u-1.05,ah-.3,1.2,u+1.05,ah-.3,1.2,C)},", "NH||i.quad(u+1.05,ah,0,u-1.05,ah,0,u-1.05,ah-.3,1.2,u+1.05,ah-.3,1.2,C);i.ns=0},"),
]
# (tools/moorooka/light.py goes on after this one, and has three of them its own way)
LATER = {
    0: 'et(this,"anD",null);/*anPlainShade*/et(this,"ns",0);et(this,"wk",null);et(this,"ox",0);',
    1: "G=Math.round((f-2*this.ns)*20),",
    7: "anFront(i,ct,F,S,C,Yt,iu,anNH,anG))}}i=anI,i.ns=0,i.wk=null,i.frame()}function Z_(",
}


def main():
    s = MODEL.read_text(encoding="utf-8")
    held = [new in s or LATER.get(i, new) in s for i, (_, new) in enumerate(SWAPS)]
    if all(held):
        print("the model leaves shadows off its plain buildings")
        return 0
    if "--check" in sys.argv:
        print("the model lacks", held.count(False), "of", len(SWAPS), "pieces")
        return 1
    if any(held):
        sys.exit("the model holds only part of this: take main's copy and run it again")
    for old, new in SWAPS:
        if s.count(old) != 1:
            sys.exit(f"{s.count(old)} of {old[:90]!r}: the model has changed, put this right first")
        s = s.replace(old, new)
    MODEL.write_text(s, encoding="utf-8")
    print("patched: raise moorooka-model.js's ?v= in app.html and beta/app.html")
    return 0


if __name__ == "__main__":
    sys.exit(main())
