#!/usr/bin/env python3
"""Logan's streets and railway, close up, in town3d/logan/logan-model.js.

Ash, 10 December 2026: "In Logan the train Line looks like a road, Cars are inside of roads, Trees are on roads, Light
posts are on roads". What was wrong, and what this puts in the bundle:

- The railway was two dark ribbons with pale edges, the same as a street with its kerbs. Close up it is now a track: a bed
  of ballast, concrete sleepers and two rails, with a mast for the overhead line beside each track every 55 m. From far
  off it is the map's sign for a railway, dark and pale by turns. In the council precinct, which has its own bed and
  rails, the ribbon adds only the sleepers.
- The streets were drawn 0.45 m above the ground and the cars stood 0.25 m above it, so every car was 0.2 m into the
  asphalt. The streets are now 0.22 m up (kerbs 0.18, footpaths 0.2), and a car parked at the kerb stands on the street
  itself, tipped the way the street is. (The driveways come down to 0.2 m as well: tools/logan/buildings-section.js.)
  A ribbon that low shows the ground through it where a fold in the ground runs along inside it, so each stretch of a
  ribbon is now checked against the ground under its two edges and lifted clear of it.
- A street light stood 1.3 m off the left edge of its own street whatever was there: on the other carriageway of a
  divided road, or in the mouth of a side street. Now it must be clear of every street and of the railway; if the left
  side isn't, it goes on the right; if neither is, there is no light there. A parked car is left out where it would
  stand in another street. Streets that run straight through one of the 250 m squares now get their lights and cars
  there too (they were only looked for where a street has a bend).

(Trees stood on the paths and on the tracks as well: that is put right in trees.py, which keeps the trees' mask.)

logan-model.js is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run
this again after one.

    python3 tools/logan/streets.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/streets.py --check    # says whether the bundle already holds it

After changing the bundle, raise ?v= on logan-model.js in app.html and beta/app.html (TOWNS) so phones fetch it.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BUNDLE = ROOT / "town3d" / "logan" / "logan-model.js"

RAIL_FN = """
// a steady random number for each whole-numbered square (after Dave Hoskins: no sine, so it holds up for large numbers)
float lgRailHash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}"""

RAIL = """i.street==="railbed"?`
        {
          // close up, the pale band under a railway is its bed of ballast
          float lgSt = uStreet;
          float lgFine = 1.0 - smoothstep(0.1, 0.4, fwidth(vLgRoad.y));
          vec3 lgBed = vec3(0.45, 0.42, 0.38) * (0.88 + 0.24 * lgRailHash(floor(vec2(vLgRoad.x * vLgHalf, vLgRoad.y) * 5.0)) * lgFine);
          diffuseColor.rgb = mix(diffuseColor.rgb, lgBed, lgSt);
          diffuseColor.a = mix(diffuseColor.a, 1.0, lgSt);
        }`:i.street==="rail"?`
        {
          // close up, a railway is a track: ballast, concrete sleepers and two rails. From far off it is the map's sign for
          // a railway, dark and pale by turns, so it isn't taken for a road
          float lgAc = vLgRoad.x * vLgHalf, lgAl = vLgRoad.y; // metres from the middle of the track, and along it
          float lgPxC = fwidth(lgAc), lgPxA = fwidth(lgAl);
          float lgFine = 1.0 - smoothstep(0.25, 0.7, lgPxA); // near enough to tell one sleeper from the next
          vec3 lgBed = vec3(0.45, 0.42, 0.38) * (0.88 + 0.24 * lgRailHash(floor(vec2(lgAc, lgAl) * 5.0)) * (1.0 - smoothstep(0.1, 0.4, lgPxA)));
          float lgTieLong = 1.0 - smoothstep(1.2 - lgPxC, 1.2 + lgPxC, abs(lgAc));
          float lgTieAt = abs(fract(lgAl / 0.7) - 0.5) * 0.7; // metres from the middle of the nearest sleeper
          float lgTieOn = 1.0 - smoothstep(0.12 - lgPxA, 0.12 + lgPxA, lgTieAt);
          vec3 lgTrack = mix(lgBed, vec3(0.64, 0.63, 0.59), lgTieLong * mix(0.34, lgTieOn, lgFine));
          float lgRailW = max(0.045, lgPxC * 0.75);
          float lgRail = 1.0 - smoothstep(lgRailW, lgRailW + lgPxC, abs(abs(lgAc) - 0.53));
          lgTrack = mix(lgTrack, vec3(0.17, 0.16, 0.16), lgRail * (1.0 - 0.45 * smoothstep(0.1, 0.5, lgPxC)));
          vec3 lgFar = mix(diffuseColor.rgb, vec3(0.96, 0.96, 0.93), step(0.5, fract(lgAl / 80.0)) * (1.0 - smoothstep(25.0, 80.0, lgPxA)));
          diffuseColor.rgb = mix(lgFar, lgTrack, uStreet);
          // in a detailed area the ground has its own bed and rails: there the ribbon adds only the sleepers
          vec2 lgIn = min(vLgXZ - uHole.xy, uHole.zw - vLgXZ);
          vec2 lgIn2 = min(vLgXZ - uHole2.xy, uHole2.zw - vLgXZ);
          float lgHoleK = max(clamp(min(lgIn.x, lgIn.y) / 14.0, 0.0, 1.0) * uHoleOn, clamp(min(lgIn2.x, lgIn2.y) / uHole2Fade, 0.0, 1.0) * uHoleOn2);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.64, 0.63, 0.59), lgHoleK);
          diffuseColor.a *= mix(1.0, lgTieLong * lgTieOn * lgFine * uStreet, lgHoleK);
        }`:"""

# What the street lights, the parked cars and the railway's masts ask before they stand somewhere: lgClear, no street
# within `lgPad` of the spot (lgSkip: a street not to count, a parked car's own); lgRailAt, how far the nearest track is
# (lgSkip: one not to count). Both look at the 250 m square the spot is in and the eight round it.
LIFE_HELP = (
    'const lgAll=new Map,lgRl=(lgRails??[]).map(lgL=>lgL.map(lgV=>lgV/10)),lgRlAt=new Map,'
    'lgPut=(lgMap,lgKey,lgV)=>{const lgS=lgMap.get(lgKey);lgS?lgS[lgS.length-1]!==lgV&&lgS.push(lgV):lgMap.set(lgKey,[lgV])},'
    'lgWalk=(lgP,lgF)=>{for(let lgK=0;lgK<lgP.length;lgK+=2){lgF(lgP[lgK],lgP[lgK+1]);if(lgK+3<lgP.length){'
    'const lgL=Math.hypot(lgP[lgK+2]-lgP[lgK],lgP[lgK+3]-lgP[lgK+1]);'
    'for(let lgS=100;lgS<lgL;lgS+=100)lgF(lgP[lgK]+(lgP[lgK+2]-lgP[lgK])*lgS/lgL,lgP[lgK+1]+(lgP[lgK+3]-lgP[lgK+1])*lgS/lgL)}}};'
    'i.forEach((p,g)=>{if(p.cls>5)return;lgWalk(p.pts,(lgX,lgZ)=>lgPut(lgAll,d(lgX,lgZ),g));'
    'if(!(p.cls<1||p.cls>4||p.flags&(ys|bs|Sa)))lgWalk(p.pts,(lgX,lgZ)=>lgPut(f,d(lgX,lgZ),g))});'
    'lgRl.forEach((lgP,lgK)=>lgWalk(lgP,(lgX,lgZ)=>lgPut(lgRlAt,d(lgX,lgZ),lgK)));'
    'const lgSeg=(lgP,lgK,lgX,lgZ)=>{const lgAx=lgP[lgK],lgAz=lgP[lgK+1],lgBx=lgP[lgK+2]-lgAx,lgBz=lgP[lgK+3]-lgAz,lgL2=lgBx*lgBx+lgBz*lgBz;'
    'let lgT=lgL2>0?((lgX-lgAx)*lgBx+(lgZ-lgAz)*lgBz)/lgL2:0;lgT=lgT<0?0:lgT>1?1:lgT;return Math.hypot(lgX-lgAx-lgBx*lgT,lgZ-lgAz-lgBz*lgT)},'
    'lgRound=(lgMap,lgX,lgZ,lgF)=>{const lgT=d(lgX,lgZ),lgSeen=new Set;for(const lgDz of[-c,0,c])for(const lgDx of[-1,0,1])'
    'for(const lgV of lgMap.get(lgT+lgDz+lgDx)??[])if(!lgSeen.has(lgV)){lgSeen.add(lgV);if(lgF(lgV))return!0}return!1},'
    'lgClear=(lgX,lgZ,lgPad,lgSkip)=>!lgRound(lgAll,lgX,lgZ,lgV=>{if(lgV===lgSkip)return!1;const lgR=i[lgV],lgP=lgR.pts,'
    'lgW=(L_[lgR.cls]??3)*(lgR.flags&bs?.62:1)+lgPad;for(let lgK=0;lgK+3<lgP.length;lgK+=2){'
    'if(Math.min(lgP[lgK],lgP[lgK+2])>lgX+lgW||Math.max(lgP[lgK],lgP[lgK+2])<lgX-lgW||Math.min(lgP[lgK+1],lgP[lgK+3])>lgZ+lgW||Math.max(lgP[lgK+1],lgP[lgK+3])<lgZ-lgW)continue;'
    'if(lgSeg(lgP,lgK,lgX,lgZ)<lgW)return!0}return!1}),'
    'lgRailAt=(lgX,lgZ,lgSkip)=>{let lgBest=1/0;lgRound(lgRlAt,lgX,lgZ,lgV=>{if(lgV===lgSkip)return!1;const lgP=lgRl[lgV];'
    'for(let lgK=0;lgK+3<lgP.length;lgK+=2)lgBest=Math.min(lgBest,lgSeg(lgP,lgK,lgX,lgZ));return!1});return lgBest},'
    'lgMastCol=N(7830398),lgDropCol=N(6251366);'
)

# The railway's masts in one 250 m square: a post 2.9 m from the middle of each track, on the side away from the next
# track, with an arm over the track and a dropper to where the wire runs. Not surveyed: the precinct's are.
MASTS = (
    'for(const lgK of lgRlAt.get(p)??[]){const lgP=lgRl[lgK];let lgI=0,lgC=18+lgK*37%30;'
    'for(let lgJ=0;lgJ+3<lgP.length;lgJ+=2){const lgL=Math.hypot(lgP[lgJ+2]-lgP[lgJ],lgP[lgJ+3]-lgP[lgJ+1]);if(lgL<.001)continue;'
    'const lgO=(lgP[lgJ+2]-lgP[lgJ])/lgL,lgY=(lgP[lgJ+3]-lgP[lgJ+1])/lgL;'
    'for(;lgC<=lgI+lgL;lgC+=55){const lgD=lgC-lgI,lgCx=lgP[lgJ]+lgO*lgD,lgCz=lgP[lgJ+1]+lgY*lgD,'
    'lgSd=lgRailAt(lgCx-lgY*4.2,lgCz+lgO*4.2,lgK)<lgRailAt(lgCx+lgY*4.2,lgCz-lgO*4.2,lgK)?-1:1,'
    'lgU=lgCx-lgY*lgSd*2.9,lgW=lgCz+lgO*lgSd*2.9;'
    'if(d(lgU,lgW)!==p||s.some(lgQ=>lgU>lgQ[0]&&lgU<lgQ[2]&&lgW>lgQ[1]&&lgW<lgQ[3])||!lgClear(lgU,lgW,.3,-1)||lgRailAt(lgU,lgW,lgK)<2.2)continue;'
    'g.frame(lgU,t.yAt(lgU,lgW),lgW,Math.atan2(lgO*lgSd,lgY*lgSd)),g.box(-.14,0,-.14,.14,7.6,.14,lgMastCol),'
    'g.box(0,7,-.1,3.6,7.25,.1,lgMastCol),g.box(2.86,6.1,-.04,2.94,7,.04,lgDropCol,null)}lgI+=lgL}}'
)

# (old, new): each old must be in the bundle once, unless its new is there already
PATCHES = [
    # the streets come down to the cars: kerbs, asphalt and footpaths
    ('Pn({lift:.3,glow:0,nightDim:.12,opacity:.85,hole:!0,street:"casing"})',
     'Pn({lift:.18,glow:0,nightDim:.12,opacity:.85,hole:!0,street:"casing"})'),
    ('Pn({lift:.45,glow:c.glow,hole:!0,street:"fill"})',
     'Pn({lift:.22,glow:c.glow,hole:!0,street:"fill"})'),
    ('Pn({lift:.32,glow:0,nightDim:.2,hole:!0,street:"path"})',
     'Pn({lift:.2,glow:0,nightDim:.2,hole:!0,street:"path"})'),

    # a ribbon laid on the ground (a street, its kerb, a footpath, the railway) follows the ground at each of its points, and
    # is straight between them. Where a fold in the ground crosses one of its edges in between, the ground stood above it
    # there: three places along each edge of each stretch are checked, and the stretch is lifted by the most it is under
    ('this.idx.push(A,A+1,A+2,A+1,A+3,A+2)}}}build(){',
     'this.idx.push(A,A+1,A+2,A+1,A+3,A+2)}}'
     'if(r&&d>0)for(let h=0;h+1<l;h++){const lgA=(c+h*2)*3,lgS=(c+h*2)*4;let lgUp=0;for(const lgW of[0,1]){'
     'const lgX0=this.pos[lgA+lgW*3]+this.side[lgS+lgW*4]*d,lgY0=this.pos[lgA+lgW*3+1],lgZ0=this.pos[lgA+lgW*3+2]+this.side[lgS+lgW*4+1]*d,'
     'lgX1=this.pos[lgA+6+lgW*3]+this.side[lgS+8+lgW*4]*d,lgY1=this.pos[lgA+7+lgW*3],lgZ1=this.pos[lgA+8+lgW*3]+this.side[lgS+9+lgW*4]*d;'
     'for(const lgT of[.25,.5,.75])lgUp=Math.max(lgUp,r.yAt(lgX0+(lgX1-lgX0)*lgT,lgZ0+(lgZ1-lgZ0)*lgT)-lgY0-(lgY1-lgY0)*lgT)}'
     'if(lgUp>.02)for(let lgK=0;lgK<4;lgK++)this.pos[lgA+lgK*3+1]+=lgUp}'
     '}build(){'),

    # a car parked in a street stands on the street: its ribbon is flat from one edge to the other (each edge at the
    # middle's height, or the ground's there if that is higher), 0.22 m up. lgSt: the car is one of a street's (the
    # middle of the street is 2.1 m to its side, the near edge 1.15 m the other way)
    ('function Rs(i,t,e){const n=N(2763823),s=[],anP=[];',
     'function Rs(i,t,e,lgSt){const n=N(2763823),s=[],anP=[];'),
    ('g=e.yAt(o-f*u,a+d*u);if(s.push([i.vertexCount,o,a,d,f,(m-_)/(h*2),(p-g)/(u*2)]),i.frame(o,(m+_+p+g)/4+$e,a,c),l>=100){r_(i);continue}',
     'g=e.yAt(o-f*u,a+d*u);let lgY=(m+_+p+g)/4+$e,lgRoll=(p-g)/(u*2);if(lgSt){const lgC=e.yAt(o-f*2.1,a+d*2.1),'
     'lgN=Math.max(lgC,e.yAt(o+f*1.15,a-d*1.15)),lgF=Math.max(lgC,e.yAt(o-f*5.35,a+d*5.35));'
     'lgY=(lgN+lgF)/2+(lgN-lgF)*.323+.25;lgRoll=(lgN-lgF)/6.5}'
     'if(s.push([i.vertexCount,o,a,d,f,(m-_)/(h*2),lgRoll]),i.frame(o,lgY,a,c),l>=100){r_(i);continue}'),
    ('anP.push([o,(m+_+p+g)/4+$e,a,c,(M+l)%3,d,f,(m-_)/(h*2),(p-g)/(u*2)])',
     'anP.push([o,lgY,a,c,(M+l)%3,d,f,(m-_)/(h*2),lgRoll])'),
    ('if(Rs(g,M!=null&&M.size?v.filter((E,y)=>!M.has(`${v[y-y%4]}_${v[y-y%4+1]}`)):v,t),r&&v.length)',
     'if(Rs(g,M!=null&&M.size?v.filter((E,y)=>!M.has(`${v[y-y%4]}_${v[y-y%4+1]}`)):v,t,1),r&&v.length)'),

    # street life: it is handed the railway, and knows every street and track near a spot
    ('this.streetLife=D_(s.roads,l,r.meta.size,e.shadow>0,c,this.carPool)',
     'this.streetLife=D_(s.roads,l,r.meta.size,e.shadow>0,c,this.carPool,r.rail)'),
    ('function D_(i,t,e,n,s,r){const o=new Pe;o.name="street-life";',
     'function D_(i,t,e,n,s,r,lgRails){const o=new Pe;o.name="street-life";'),
    ('i.forEach((p,g)=>{if(!(p.cls<1||p.cls>4||p.flags&(ys|bs|Sa)))for(let v=0;v<p.pts.length;v+=2){const M=d(p.pts[v],p.pts[v+1]),S=f.get(M);S?S[S.length-1]!==g&&S.push(g):f.set(M,[g])}});',
     LIFE_HELP),
    # a street light: clear of every street and of the railway, on the left or else the right, or not at all
    ('for(;C<=I+z;C+=L){const k=C-I,U=x[F]+O*k-Y*(b+1.3),W=x[F+1]+Y*k+O*(b+1.3);X(C,U,W)&&(g.frame(U,t.yAt(U,W),W,Math.atan2(O,Y)),',
     'for(;C<=I+z;C+=L){const k=C-I;let U=x[F]+O*k-Y*(b+1.3),W=x[F+1]+Y*k+O*(b+1.3),lgT=Math.atan2(O,Y);'
     'if(!lgClear(U,W,.5,-1)||lgRailAt(U,W,-1)<4.5){U=x[F]+O*k+Y*(b+1.3);W=x[F+1]+Y*k-O*(b+1.3);lgT+=Math.PI;'
     'if(!lgClear(U,W,.5,-1)||lgRailAt(U,W,-1)<4.5)continue}'
     'X(C,U,W)&&(g.frame(U,t.yAt(U,W),W,lgT),'),
    # a parked car: not where it would stand in another street
    ('A<14||A>R-14||!X(A,Q,V)||v.push(',
     'A<14||A>R-14||!X(A,Q,V)||!lgClear(Q,V,.1,E)||!lgClear(Q+O*2.3,V+Y*2.3,.1,E)||!lgClear(Q-O*2.3,V-Y*2.3,.1,E)||v.push('),
    # the railway's masts, made with the square's lights and cars
    ('I+=z}}const M=r==null?void 0:r.gone;',
     'I+=z}}' + MASTS + 'const M=r==null?void 0:r.gone;'),

    # the railway: a track close up, the map's sign for one from far off
    ('uniform float uStreet;\nvarying vec2 vLgXZ;\nvarying vec4 vLgRoad;\nvarying float vLgHalf;`).replace("#include <color_fragment>",`#include <color_fragment>${i.street==="casing"?`',
     'uniform float uStreet;\nvarying vec2 vLgXZ;\nvarying vec4 vLgRoad;\nvarying float vLgHalf;${i.street==="rail"||i.street==="railbed"?`' + RAIL_FN
     + '`:""}`).replace("#include <color_fragment>",`#include <color_fragment>${' + RAIL + 'i.street==="casing"?`'),
    ('const a=this.drapeRing(o.map(l=>l/10));t.add(a,7,3.4,N(16052970)),e.add(a,3.4,1.7,N(4013895))}',
     'const a=this.drapeRing(o.map(l=>l/10));t.add(a,7,3.4,N(16052970),this.hf),e.add(a,3.4,1.7,N(4013895),this.hf)}'),
    ('const s=new Qt(t.build(),Pn({lift:.5,opacity:.9,nightDim:.25,hole:!0}));s.renderOrder=22;const r=new Qt(e.build(),Pn({lift:.6,nightDim:.5,hole:!0}));return r.renderOrder=23,n.add(s,r),n}',
     'const s=new Qt(t.build(),Pn({lift:.26,opacity:.9,nightDim:.25,hole:!0,street:"railbed"}));s.renderOrder=22;const r=new Qt(e.build(),Pn({lift:.3,nightDim:.5,street:"rail"}));return r.renderOrder=24.5,n.add(s,r),n}'),
]


def main():
    bundle = BUNDLE.read_text(encoding="utf8")
    todo = []
    for old, new in PATCHES:
        if new in bundle:
            continue
        if bundle.count(old) != 1:
            raise SystemExit("The bundle has changed shape: %r is there %d times." % (old[:80], bundle.count(old)))
        todo.append((old, new))
    if "--check" in sys.argv:
        print("logan-model.js %s the streets patch." % ("holds" if not todo else "lacks %d part(s) of" % len(todo)))
        return
    if not todo:
        print("logan-model.js already holds the streets patch (%d bytes)." % len(bundle))
        return
    before = len(bundle)
    for old, new in todo:
        bundle = bundle.replace(old, new)
    BUNDLE.write_text(bundle, encoding="utf8")
    print("logan-model.js: %d -> %d bytes" % (before, len(bundle)))


if __name__ == "__main__":
    main()
