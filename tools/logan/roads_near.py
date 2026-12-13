"""Draw Logan's local streets only near you (window.anRoadTile), in town3d/logan/logan-model.js.

Ash, 13 December 2026, of Logan's lag: "Logan: about 2.4 million triangles a frame. Roads alone are 591,000, because every road in
the whole city is drawn all the time, wherever you are. Fix".

The model builds its roads as one ribbon per road type for the whole city, 53 km by 45 km: five types, each a fill and most an
outline (casing), nine meshes in all. Measured on a phone at Low: the local streets (classes 4 and 5) are 394,000 of the 591,000
triangles, and the lanes and tracks (classes 6 and 7) another 28,000. The camera sees 70 km, so all of it is drawn every frame,
even at street level where streets a few kilometres off are behind buildings or a pixel wide.

With window.anRoadTile set to a size in metres before the model is made (app.html sets 2000 for Logan), those two types are built
in squares of that size instead (each street goes in the square its first point is in), each square a group of its own named
"roads-tile" with its box. Every square is drawn once, whatever the view, so it goes to the graphics card and lets go of its copy in
JavaScript as the whole-city ribbons did (26 MB stayed behind otherwise). Every frame the roads' update, which already fades the types by height, also shows only the squares
within window.anRoadNear (3000 m if unset) plus three times the camera's height of you: about 3 km on foot, more from the air.
The main roads (classes 0 to 3) stay whole, so the city's shape still reads from above. With anRoadTile unset (the LiDAR Viewer,
the beta), the model is as before.

logan-model.js is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this again
after one (and tools/logan/phone_tune.py, tools/town/sharpness.py), and raise logan-model.js?v= in app.html and beta/app.html.

    python3 tools/logan/roads_near.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/roads_near.py --check    # says whether the bundle already holds it
"""
import sys
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[2] / "town3d" / "logan" / "logan-model.js"
MARK = "/*lgRoadTile1*/"

GROUPS_OLD = (
    'b_.forEach((c,d)=>{const f=new Cn,h=new Cn;for(const m of c.classes){const _=Pa[m];for(const p of s[m]){const g=La(p,t),'
    'v=p.flags&bs?.62:1,M=p.flags&ys?void 0:t,S=!!(p.flags&Wc)&&m>=3,E=S||m>5?Zc:p.flags&(bs|Sa)||m>3?Pg:m===0?Ig:m===1?Dg:Lg;'
    'f.add(g,_.width*v,_.minPx*v,S?y_:_.fill,M,!1,E),c.casing&&h.add(g,_.width*v+2.4,_.minPx*v+1.5,_.casing,M,!1,E)}}const u=[];'
    'if(c.casing&&h.vertexCount){const m=new Qt(h.build(),Pn({lift:.3,glow:0,nightDim:.12,opacity:.85,hole:!0,street:"casing"}));'
    'm.renderOrder=10+d*2,u.push(m)}if(f.vertexCount){const m=new Qt(f.build(),Pn({lift:.45,glow:c.glow,hole:!0,street:"fill"}));'
    'm.renderOrder=11+d*2,u.push(m)}for(const m of u)m.userData.baseOpacity=m.material.opacity,e.add(m);'
    'n.push({fade:c.fade,meshes:u,opacity:1})});'
)
GROUPS_NEW = (
    MARK + 'const lgTiles=[];let lgN=0;'
    'b_.forEach((c,d)=>{const lgS=window.anRoadTile||0,lgTl=lgS>0&&c.classes.some(m=>m>=4),lgB=new Map;'
    # (the streets sorted into their squares first, then each square built in turn with the same two builders, which keep their room
    # from one square to the next: a builder starts at about 300 KB, and a new pair for each of about 400 squares, as in a first try,
    # left over 200 MB to be cleared away while Logan loads, on a phone that closes it at 230. build() copies what it hands over and
    # lets go of its arrays, so they're put back after it)
    'for(const m of c.classes)for(const p of s[m]){const lgK=lgTl?Math.floor(p.pts[0]/lgS)+","+Math.floor(p.pts[1]/lgS):"";'
    'let lgL=lgB.get(lgK);lgL||lgB.set(lgK,lgL=[]);lgL.push(m,p)}const u=[],f=new Cn,h=new Cn,'
    'lgKeep=b=>[b.qP,b.qS,b.qR,b.qC,b.qI,b.cap,b.icap],lgBack=(b,k)=>{[b.qP,b.qS,b.qR,b.qC,b.qI,b.cap,b.icap]=k},'
    'lgBuild=b=>{const k=lgKeep(b),g=b.build();return lgBack(b,k),g};'
    'for(const lgL of lgB.values()){for(let lgI=0;lgI<lgL.length;lgI+=2){const m=lgL[lgI],p=lgL[lgI+1],_=Pa[m],g=La(p,t),'
    'v=p.flags&bs?.62:1,M=p.flags&ys?void 0:t,S=!!(p.flags&Wc)&&m>=3,E=S||m>5?Zc:p.flags&(bs|Sa)||m>3?Pg:m===0?Ig:m===1?Dg:Lg;'
    'f.add(g,_.width*v,_.minPx*v,S?y_:_.fill,M,!1,E),c.casing&&h.add(g,_.width*v+2.4,_.minPx*v+1.5,_.casing,M,!1,E)}const lgH=[];'
    'if(c.casing&&h.vertexCount){const m=new Qt(lgBuild(h),Pn({lift:.3,glow:0,nightDim:.12,opacity:.85,hole:!0,street:"casing"}));'
    'm.renderOrder=10+d*2,lgH.push(m)}if(f.vertexCount){const m=new Qt(lgBuild(f),Pn({lift:.45,glow:c.glow,hole:!0,street:"fill"}));'
    'm.renderOrder=11+d*2,lgH.push(m)}'
    'if(lgTl&&lgH.length){const G=new Pe;G.name="roads-tile";let x0=1/0,x1=-1/0,z0=1/0,z1=-1/0;'
    'for(const m of lgH){m.geometry.computeBoundingBox();const q=m.geometry.boundingBox;x0=Math.min(x0,q.min.x),x1=Math.max(x1,q.max.x),'
    'z0=Math.min(z0,q.min.z),z1=Math.max(z1,q.max.z),m.frustumCulled=!1,G.add(m)}G.userData.lgBox=[x0,x1,z0,z1],e.add(G),lgTiles.push(G)}'
    'else for(const m of lgH)e.add(m);u.push(...lgH)}'
    'for(const m of u)m.userData.baseOpacity=m.material.opacity;'
    'n.push({fade:c.fade,meshes:u,opacity:1})});'
)
UPDATE_OLD = 'update(c){let d=!1;const f=c<1500;'
UPDATE_NEW = 'update(c,lgP){let d=!1;const f=c<1500;'
RETURN_OLD = 'm.material.opacity=m.userData.baseOpacity*u}}return d}}}'
RETURN_NEW = ('m.material.opacity=m.userData.baseOpacity*u}}'
              'if(lgP&&lgTiles.length&&++lgN===2)for(const G of lgTiles)for(const m of G.children)m.frustumCulled=!0;'
              'if(lgP&&lgTiles.length&&lgN>=2){const lgR=(window.anRoadNear||3e3)+Math.max(0,c)*3,lgR2=lgR*lgR;for(const G of lgTiles){'
              'const q=G.userData.lgBox,dx=Math.max(q[0]-lgP.x,0,lgP.x-q[1]),dz=Math.max(q[2]-lgP.z,0,lgP.z-q[3]),v=dx*dx+dz*dz<lgR2;'
              'v!==G.visible&&(G.visible=v,d=!0)}}return d}}}')
CALL_OLD = '(h=this.roads)!=null&&h.update(a)&&(this.dirty=!0)'
CALL_NEW = '(h=this.roads)!=null&&h.update(a,s.position)&&(this.dirty=!0)'


def main():
    b = BUNDLE.read_text(encoding="utf8")
    if MARK in b:
        print("logan-model.js holds roads_near.")
        return
    if "--check" in sys.argv:
        raise SystemExit("logan-model.js lacks tools/logan/roads_near.py's patch: run it")
    i = b.index("function w_(i,t){")
    j = b.index("const Ps=-260", i)
    w = b[i:j]
    for old in (GROUPS_OLD, UPDATE_OLD, RETURN_OLD):
        if w.count(old) != 1:
            raise SystemExit("logan-model.js's roads have changed shape: %r is there %d times." % (old[:60], w.count(old)))
    if b.count(CALL_OLD) != 1:
        raise SystemExit("logan-model.js's frame has changed shape: the roads' update is there %d times." % b.count(CALL_OLD))
    w = w.replace(GROUPS_OLD, GROUPS_NEW).replace(UPDATE_OLD, UPDATE_NEW).replace(RETURN_OLD, RETURN_NEW)
    b = b[:i] + w + b[j:]
    b = b.replace(CALL_OLD, CALL_NEW)
    BUNDLE.write_text(b, encoding="utf8")
    print("logan-model.js: local streets in squares, drawn only near you (window.anRoadTile)")


if __name__ == "__main__":
    main()
