#!/usr/bin/env python3
"""Keep Logan's trees off the roads and out of the houses, in town3d/logan/logan-model.js.

The tree cover stands trees on two kinds of ground. Among the houses, street and garden trees were already kept clear
of every building and street (a mask of 2.5 m cells round each tile). In the bush they weren't: where a road runs
through bushland, its trees stood in the lanes (Ash, 9 December 2026: "Remove trees that are on roads unless it's
right in the middle of a road where a tree should be. Right now there are some in the middle of lanes"). Now bush
trees take the same mask: none on a road or within about 2 m of its edge, none in a house. A median wide enough for
trees or a roundabout's island keeps its trees, since they are clear of the roads either side.

The mask also looks at the roads and buildings of the tiles round each tile, and at points along long straight road
segments, so a road near a tile's edge, or one passing through a tile with no bend in it, still clears its trees. It
reaches 40 m past the tile's edge, where a tile's last trees can stand.

logan-model.js is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run
this again after one.

    python3 tools/logan/trees.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/trees.py --check    # says whether the bundle already holds it

After changing the bundle, raise ?v= on logan-model.js in app.html and beta/app.html (TOWNS) so phones fetch it.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BUNDLE = ROOT / "town3d" / "logan" / "logan-model.js"

# (old, new): each old must be in the bundle once, unless its new is there already
PATCHES = [
    # the index of roads by tile: points every 100 m along long segments too
    ("return a.roads.forEach((Q,V)=>{if(!(Q.cls>6))for(let J=0;J<Q.pts.length;J+=2)U(L.roads,k(Q.pts[J],Q.pts[J+1]),V)}),L}",
     "return a.roads.forEach((Q,V)=>{if(!(Q.cls>6))for(let J=0;J<Q.pts.length;J+=2){U(L.roads,k(Q.pts[J],Q.pts[J+1]),V);"
     "if(J+3<Q.pts.length){const lgL=Math.hypot(Q.pts[J+2]-Q.pts[J],Q.pts[J+3]-Q.pts[J+1]);"
     "for(let lgS=100;lgS<lgL;lgS+=100)U(L.roads,k(Q.pts[J]+(Q.pts[J+2]-Q.pts[J])*lgS/lgL,Q.pts[J+1]+(Q.pts[J+3]-Q.pts[J+1])*lgS/lgL),V)}}}),L}"),
    # the mask: 40 m wider than the tile all round (a tile's trees can stand up to about one and a half spacings past its edge),
    # from the buildings and roads of this tile and the eight round it (each once), skipping any well clear of it
    ('C=2.5,A=Ae/C;function F(k,U,W,Q){const V=I();if(!V||!a)return null;const J=new Uint8Array(A*A),tt=U*R+k,at=a.buildings,it=(ct,Rt,ft,Tt)=>{const xt=Math.max(0,Math.floor((ct-ft-W)/C)),It=Math.min(A-1,Math.floor((ct+ft-W)/C)),Kt=Math.max(0,Math.floor((Rt-ft-Q)/C)),te=Math.min(A-1,Math.floor((Rt+ft-Q)/C));for(let Wt=Kt;Wt<=te;Wt++)for(let ut=xt;ut<=It;ut++)(!Tt||Tt(W+(ut+.5)*C,Q+(Wt+.5)*C))&&(J[Wt*A+ut]=1)};for(const ct of V.buildings.get(tt)??[]){const Rt=Math.cos(at.angle[ct]),ft=Math.sin(at.angle[ct]),Tt=at.w[ct]/2+2.6,xt=at.d[ct]/2+2.6;it(at.x[ct],at.z[ct],Math.hypot(Tt,xt),(It,Kt)=>{const te=It-at.x[ct],Wt=Kt-at.z[ct];return Math.abs(te*Rt+Wt*ft)<Tt&&Math.abs(-te*ft+Wt*Rt)<xt})}for(const ct of V.roads.get(tt)??[]){const Rt=a.roads[ct],ft=(P[Rt.cls]??3)+2.2,Tt=Rt.pts;for(let xt=0;xt+3<Tt.length;xt+=2){const It=Math.hypot(Tt[xt+2]-Tt[xt],Tt[xt+3]-Tt[xt+1]),Kt=Math.max(1,Math.ceil(It/C));for(let te=0;te<=Kt;te++)it(Tt[xt]+(Tt[xt+2]-Tt[xt])*te/Kt,Tt[xt+1]+(Tt[xt+3]-Tt[xt+1])*te/Kt,ft)}}return J}',
     'C=2.5,A=Ae/C,lgM=40,lgA=Math.ceil((Ae+2*lgM)/C);function F(k,U,W,Q){const V=I();if(!V||!a)return null;W-=lgM;Q-=lgM;const N=lgA,S2=N*C,J=new Uint8Array(N*N),at=a.buildings,it=(ct,Rt,ft,Tt)=>{const xt=Math.max(0,Math.floor((ct-ft-W)/C)),It=Math.min(N-1,Math.floor((ct+ft-W)/C)),Kt=Math.max(0,Math.floor((Rt-ft-Q)/C)),te=Math.min(N-1,Math.floor((Rt+ft-Q)/C));for(let Wt=Kt;Wt<=te;Wt++)for(let ut=xt;ut<=It;ut++)(!Tt||Tt(W+(ut+.5)*C,Q+(Wt+.5)*C))&&(J[Wt*N+ut]=1)},lgNear=[];for(let lgDz=-1;lgDz<=1;lgDz++)for(let lgDx=-1;lgDx<=1;lgDx++){const lgX=k+lgDx,lgZ=U+lgDz;lgX>=0&&lgZ>=0&&lgX<R&&lgNear.push(lgZ*R+lgX)}const lgRoads=new Set;for(const lgT of lgNear)for(const ct of V.roads.get(lgT)??[])lgRoads.add(ct);for(const lgT of lgNear)for(const ct of V.buildings.get(lgT)??[]){const Rt=Math.cos(at.angle[ct]),ft=Math.sin(at.angle[ct]),Tt=at.w[ct]/2+2.6,xt=at.d[ct]/2+2.6;if(Math.abs(at.x[ct]-W-S2/2)>S2/2+Tt+xt||Math.abs(at.z[ct]-Q-S2/2)>S2/2+Tt+xt)continue;it(at.x[ct],at.z[ct],Math.hypot(Tt,xt),(It,Kt)=>{const te=It-at.x[ct],Wt=Kt-at.z[ct];return Math.abs(te*Rt+Wt*ft)<Tt&&Math.abs(-te*ft+Wt*Rt)<xt})}for(const ct of lgRoads){const Rt=a.roads[ct],ft=(P[Rt.cls]??3)+2.2,Tt=Rt.pts;for(let xt=0;xt+3<Tt.length;xt+=2){if(Math.max(Tt[xt],Tt[xt+2])<W-ft||Math.min(Tt[xt],Tt[xt+2])>W+S2+ft||Math.max(Tt[xt+1],Tt[xt+3])<Q-ft||Math.min(Tt[xt+1],Tt[xt+3])>Q+S2+ft)continue;const It=Math.hypot(Tt[xt+2]-Tt[xt],Tt[xt+3]-Tt[xt+1]),Kt=Math.max(1,Math.ceil(It/C));for(let te=0;te<=Kt;te++)it(Tt[xt]+(Tt[xt+2]-Tt[xt])*te/Kt,Tt[xt+1]+(Tt[xt+3]-Tt[xt+1])*te/Kt,ft)}}return J}'),
    # street and garden trees: looked up in the wider mask
    ("const H=Math.floor((Ft-W)/C),pe=Math.floor((Bt-Q)/C);if(!V||H<0||pe<0||H>=A||pe>=A||V[pe*A+H])continue;Me=1.9+te*1.9}",
     "const H=Math.floor((Ft-W+lgM)/C),pe=Math.floor((Bt-Q+lgM)/C);if(!V||H<0||pe<0||H>=lgA||pe>=lgA||V[pe*lgA+H])continue;Me=1.9+te*1.9}"),
    # bush trees: off the roads and out of the houses too
    ("if(t.wooded[le]){if(t.built[le]>46+ut*30||ut>.9)continue;Me=3.4+ut*3.2+te*1.4}",
     "if(t.wooded[le]){if(t.built[le]>46+ut*30||ut>.9)continue;if(a){V===void 0&&(V=F(k,U,W,Q));"
     "const H=Math.floor((Ft-W+lgM)/C),pe=Math.floor((Bt-Q+lgM)/C);if(V&&H>=0&&pe>=0&&H<lgA&&pe<lgA&&V[pe*lgA+H])continue}Me=3.4+ut*3.2+te*1.4}"),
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
        print("logan-model.js %s the trees patch." % ("holds" if not todo else "lacks %d part(s) of" % len(todo)))
        return
    if not todo:
        print("logan-model.js already holds the trees patch (%d bytes)." % len(bundle))
        return
    before = len(bundle)
    for old, new in todo:
        bundle = bundle.replace(old, new)
    BUNDLE.write_text(bundle, encoding="utf8")
    print("logan-model.js: %d -> %d bytes" % (before, len(bundle)))


if __name__ == "__main__":
    main()
