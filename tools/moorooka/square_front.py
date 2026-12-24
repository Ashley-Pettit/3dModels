#!/usr/bin/env python3
"""Moorooka Square's front on Beaudesert Road, from the post office's car park to the clinics' wing: out of the model, so moorooka-strip.mjs can draw it.

Ash, 24 December 2026, with a picture from across the road: "Do here. Near post office, there is maybe a bws here?" The model's front was a guess on the
survey's outline, which is the edge of the awnings and of the big butterfly roof: its shops stood 3 m too far out, Woolworths' way in was round the
car park side in a drum that isn't there, and there was no footpath. The real one is measured from September 2026's street pictures (town3d/README.md,
"Moorooka Square's front, up close"). Run once each; both say so if they've been run already.

    python3 tools/moorooka/square_front.py model      # town3d/moorooka/moorooka-model.js (raise its ?v= after)
    python3 tools/moorooka/square_front.py things     # town.json: the street lamp outside, and two of the cars in the car park

The model asks the page two questions, as it does for the rest of the road's shops, and keeps its old front if they aren't answered (moorooka-strip.mjs
didn't come): anOwnFront, whether the front is drawn elsewhere, and anOwnRing, the outline of the centre as it really stands, for what you walk and
drive into. Places in B1 are in the centre's own metres: a along its Durack Street wall from the north-west corner, b in from that wall.
"""
import base64
import json
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2] / "town3d/moorooka"


def model():
    p = ROOT / "moorooka-model.js"
    s = p.read_text()
    if "anOwnFront" in s:
        sys.exit("the model has it already")

    def rep(a, b):
        nonlocal s
        assert s.count(a) == 1, (s.count(a), a[:90])
        s = s.replace(a, b)

    def between(a, b, f):
        """everything from a up to (not including) b, given to f to write again"""
        nonlocal s
        assert s.count(a) == 1, (s.count(a), a[:90])
        i = s.index(a)
        j = s.index(b, i)
        s = s[:i] + f(s[i:j]) + s[j:]

    # its walls and its low roof stop where the real front's blocks start, a little inside them
    rep("m(),r.walls(I1,f,l,Ws);", "const anF=!!globalThis.anOwnFront;m(),r.walls(anF?[72,0,0,0,0,66.5,79.3,66.5,79.3,42.5,83.4,42.5,83.4,47.9,87.4,47.9,78,20,72,2.5]:I1,f,l,Ws);")
    rep("r.cap(N1,z,qs)", "r.cap(anF?[66,0,72,0,72,2.5,78,20,87.4,47.9,83.4,47.9,83.4,42.5,79.3,42.5,79.3,66.5,66,66.5]:N1,z,qs)")
    # the panels and the plant on it, where the satellite has them (the third lot of panels is on the butterfly roof)
    rep("of[[67.5,77,30,44],[67.5,77,47,62],[80.5,87,30,41]]", "of anF?[[65.6,75,11.5,29],[66,75.5,31,48.5]]:[[67.5,77,30,44],[67.5,77,47,62],[80.5,87,30,41]]")
    rep("of[[70,12],[73.5,17],[69,22],[84,44.5],[72,64],[91,25]]", "of anF?[[76.6,14],[77,22],[77,33],[72,64],[71,4]]:[[70,12],[73.5,17],[69,22],[84,44.5],[72,64],[91,25]]")
    # the blade on the roof, then the old front's shops from the car park corner to Durack Street's wall
    rep("const W=c-.6;r.box(70.5,z,4,75.5,W,5.1,ui);", "const W=c-.6;if(!anF){r.box(70.5,z,4,75.5,W,5.1,ui);")
    rep("v(.25,4.75,W-3.9,W-.25,.04,Jn.tower());const V=", "v(.25,4.75,W-3.9,W-.25,.04,Jn.tower())}const V=")
    rep("let X=p(V,H);r.box(0,l,-.3,X,h,0,ge,ge),", "let X=p(V,H);if(!anF){r.box(0,l,-.3,X,h,0,ge,ge),")
    rep("const ht=(N,O,B)=>{for(let K=N;K<O;K+=3)", "}const ht=(N,O,B)=>{for(let K=N;K<O;K+=3)")
    rep("ht(-1,X,2.8);const Y=7,ct=(X-Y-3.6)/3;for(let N=0;N<3;N++){", "if(!anF)ht(-1,X,2.8);const Y=7,ct=(X-Y-3.6)/3;if(!anF)for(let N=0;N<3;N++){")
    rep("const lt=Gt+4;y(X-Y,X-.2,g(X-4)-.2,lt,Ys,.5),r.box(X-Y,lt,0,X,lt+.5,.35,ui,ui,ui),_(X-Y,X,lt+.5,h,1.3,ge),X=p(H,s.nw),y(.2,6.6,Gt-1.2,lt,Ys,.5),r.box(0,lt,0,6.8,lt+.5,.35,ui,ui,ui);",
        "const lt=Gt+4;if(!anF)y(X-Y,X-.2,g(X-4)-.2,lt,Ys,.5),r.box(X-Y,lt,0,X,lt+.5,.35,ui,ui,ui),_(X-Y,X,lt+.5,h,1.3,ge);X=p(H,s.nw);if(!anF)y(.2,6.6,Gt-1.2,lt,Ys,.5),r.box(0,lt,0,6.8,lt+.5,.35,ui,ui,ui);")
    # round on the car park side: the long wall, the cafe and the corner, then the drum and the old roof on their posts
    rep("X=p(Yt,bt),r.box(0,l,-.3,X,h,0,ge,ge),_(0,X,g(X/2)+.3,h,1.3,ge),r.box(3,g(4)-.2,0,4.1,g(4)+2.1,.08,$s,null),X=p(bt,k),r.box(0,l,-.3,X,h,0,ge,ge);",
        "X=p(Yt,bt);if(!anF){r.box(0,l,-.3,X,h,0,ge,ge),_(0,X,g(X/2)+.3,h,1.3,ge),r.box(3,g(4)-.2,0,4.1,g(4)+2.1,.08,$s,null),X=p(bt,k),r.box(0,l,-.3,X,h,0,ge,ge);")
    rep("X=p(k,V),r.box(0,l,-.3,X,h,0,ge,ge),y(.2,X-.2,g(3)-.1,g(3)+3.6,Ys),m();const ut=t.yAt(V[0],V[1]),", "X=p(k,V),r.box(0,l,-.3,X,h,0,ge,ge),y(.2,X-.2,g(3)-.1,g(3)+3.6,Ys)}m();const ut=t.yAt(V[0],V[1]),")
    rep("for(let N=0;N<ae;N++){const[O,B]=Me(N),[K,I]=Me(N+1),", "if(!anF)for(let N=0;N<ae;N++){const[O,B]=Me(N),[K,I]=Me(N+1),")
    rep("(ue+Z-75.2)/2),r.cap(Oe,Ae+.02,ui);", "(ue+Z-75.2)/2);if(!anF)r.cap(Oe,Ae+.02,ui);")
    rep("(ue+Z-75.2)/2),r.cap(Dt,ut+.32,aa);{const N=[101.6,c,21.4],", "(ue+Z-75.2)/2);if(!anF)r.cap(Dt,ut+.32,aa);if(!anF){const N=[101.6,c,21.4],")
    rep("{const N=62*Math.PI/180,O=-34*Math.PI/180,B=14,", "if(!anF){const N=62*Math.PI/180,O=-34*Math.PI/180,B=14,")
    rep("return _t.setAttribute(\"position\",new re($t.pos,3)),_t.setAttribute(\"uv\",new re($t.uv,2)),_t.computeVertexNormals(),n.add(new Qt(_t,Xu(te))),n}",
        "return anF||(_t.setAttribute(\"position\",new re($t.pos,3)),_t.setAttribute(\"uv\",new re($t.uv,2)),_t.computeVertexNormals(),n.add(new Qt(_t,Xu(te)))),n}")
    # the clinics' wing: its planters stop at the way in beside the front (28.7 m from Durack Street), and its pavement runs into the one in front, with no slope at the end
    rep("const pt=s.south(4.3)-.4;", "const pt=anF?28.7:s.south(4.3)-.4;")
    rep("for(let i=0;i<7;i++){for(let k=0;k<5;k++)S([...rq(i,k),...rq(i,k+1),...rq(i+1,k+1),...rq(i+1,k)],k<4?aa:KB);", "if(!anF)for(let i=0;i<7;i++){for(let k=0;k<5;k++)S([...rq(i,k),...rq(i,k+1),...rq(i+1,k+1),...rq(i+1,k)],k<4?aa:KB);")
    # the outline of the centre that you walk and drive into: asked for by the middle of its corners
    rep("if(s<3)continue;const r=new Float32Array(s*2);let a=1/0,o=-1/0,l=1/0,c=-1/0;", "if(s<3)continue;let r=new Float32Array(s*2);let a=1/0,o=-1/0,l=1/0,c=-1/0;")
    rep("a+=AO.shift[0],o+=AO.shift[0],l+=AO.shift[1],c+=AO.shift[1]}}for(let h=Math.floor(a/16);",
        "a+=AO.shift[0],o+=AO.shift[0],l+=AO.shift[1],c+=AO.shift[1]}const RG=globalThis.anOwnRing?.(X,Z);if(RG){r=new Float32Array(RG);a=l=1/0,o=c=-1/0;for(let h=0;h<r.length;h+=2)a=Math.min(a,r[h]),o=Math.max(o,r[h]),l=Math.min(l,r[h+1]),c=Math.max(c,r[h+1])}}for(let h=Math.floor(a/16);")
    p.write_text(s)
    print("patched")


def things():
    f = ROOT / "town.json"
    d = json.loads(f.read_text())
    n = 0
    # the street lamp stood in the car park's driveway: it's in the footpath in front of the tobacconist, 7 m north
    for k in ("-1928,-3351", "-1929,-3351"):
        if d["lampFix"][k][:2] == [-195.77, -349.47]:
            d["lampFix"][k] = [-197.16, -357.48, *d["lampFix"][k][2:]]
            n += 1
    if n != 2:
        sys.exit("the lamp's been moved already")
    # two of the cars there in September 2026: a silver hatch beside the wall (30 cm further off it than it was: the model keeps parked cars 3 m clear of
    # the centre) and a white sedan nosed up to the long one. [x, z, heading, colour]
    c = np.frombuffer(base64.b64decode(d["cars"]), "<i2").reshape(-1, 4)
    # (its colour is one of twelve, 0 to 2 white, 3 silver: the town works it out as (its number here * 7 + where it is in the list) % 12)
    new = [(-208.25, -356.5, 157.9, 3), (-217.43, -344.94, 279.8, 0)]
    c = np.vstack([c, np.array([[round(x * 4), round(z * 4), round(h * 10), (k - len(c) - i) * 7 % 12] for i, (x, z, h, k) in enumerate(new)], "<i2")])
    d["cars"] = base64.b64encode(c.astype("<i2").tobytes()).decode()
    if "cars" in d.get("counts", {}):
        d["counts"]["cars"] = len(c)
    f.write_text(json.dumps(d, separators=(",", ":"), ensure_ascii=False))
    print("the lamp's moved, and", len(new), "cars parked:", len(c), "now")


{"model": model, "things": things}[sys.argv[1] if len(sys.argv) > 1 else sys.exit(__doc__)]()
