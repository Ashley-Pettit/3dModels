#!/usr/bin/env python3
"""Let Moorooka's and Inverloch's models show the LiDAR square in place of themselves: setPoints and setCut.

Ash, 12 December 2026: "check if moorooka and inverloch models already have lidar or not. I want the lidar to work like it does
in logan". Logan's model has these two from tools/logan/lidar.py and tools/logan/lidar_cut.py; this gives Moorooka's and
Inverloch's the same, for town3d/lidar/lidar.mjs (the LiDAR button, app.html #bsLidBtn):

- `setPoints({ pos, col, origin, size })` draws the LiDAR's points (pos their x, y, z in metres from origin, a Float32Array; col
  their colours, a Uint8Array, three to a point; size how far apart they are, so each is drawn about that wide at any distance).
  `setPoints(null)` takes them away. They're drawn as three.js points by a mesh told it is points, with a small shader of their
  own (the bundles have no Points class), on the default layer, so whichever camera draws the town draws them. Their colours are
  turned into the town's light and back out the way the town's are, so they look the same drawn straight to the screen or through
  Inverloch's driving anti-aliasing.
- `setCut(planes)` cuts the model away inside a box: six [nx, ny, nz, c], each a side with its normal outward, a point cut when
  n.p + c < 0 for all six (three.js clipping, clipIntersection). `setCut(null)` cuts nothing without compiling anything again. The
  first cut gives each material its planes (its shaders are compiled again once); a later cut moves them, and gives parts added
  since their planes too. Not cut: the points, the lights, a shader without three.js's clipping (the sky, Inverloch's sea), the
  model's vehicles (parked, in traffic, and the one you drive, which shares their paint: Logan's cuts them, so a car you drive there
  goes when it's in the square), and anything the app moves about (a part addParts made that setMatrix has taken more than half a
  metre from where its first setMatrix put it: you, other players, the app's cars and animals). Logan's leaves every app part whole,
  but in these towns the app adds hundreds of buildings, and sets some still ones every frame (Inverloch's clock, whose hands turn on
  the spot), which have to go with the rest of the town.

The bundles are built elsewhere (Inverloch's from ai-forge, claude/inverloch-combined), so this patches them in place, finding
three.js's own classes in each by their code: run it again after either is rebuilt, and raise its ?v= in app.html (and
beta/app.html, for Moorooka's).

Inverloch's also gets `setBare(on)`, as Logan's has from tools/logan/bare.py, for its Satellite button (heat and moisture too): the
ground alone, with the sky and the lights, so the picture laid on it shows whole in Free view (Ash, 12 December 2026, about
Inverloch's: "Check how lidar and sat works in inverloch. feels buggy": in town the picture was under the roads, the paving and the
buildings, so a layer barely changed anything). It works with the camera's layers: the ground, the lights and the sky are also on
layer 2, and the camera looks at layer 2 alone; the sun's shadows too, so the buildings that have gone leave no shadow.

Inverloch's also takes its power poles' place from the app: `globalThis.anPoleOut` (how far past the street's edge, 2.5 m as built)
and `globalThis.anPoleM` (how close to a street's pavement one may stand, 0.7 m as built), set before the model is made. The app
stands them 0.6 m behind the kerb (Ash, 13 December 2026: "Move power poles out of footpaths").

Inverloch's also draws its painted grass at Low graphics, as at Medium and up (apply_grass_low).

Inverloch's addParts also calls a part's `onMesh(mesh)`, if it has one, once its mesh is made (apply_part_hook), so the app can shade
what it adds as the town's own ground: the construction worker's grass, roads, paths, garden beds and car parks (townEditsShim in
app.html; Ash, 21 December 2026: "Improve the construction worker so it's suited to the town and can actually make the right grass,
road etc").

Inverloch's handle also has `insides()`, its own scene, camera and renderer (apply_insides), for what the app does about lag
(town3d/join-parts.mjs), its parked cars turn into their simpler selves a little sooner on a phone (apply_cars_near), and what the
app has put away with no size isn't drawn (apply_unplaced). How high a street is, is looked up in smaller squares (apply_street_index).

    python3 tools/lidar/model_lidar.py            # patches both
    python3 tools/lidar/model_lidar.py --check    # says whether they hold it (exits 1 if one doesn't)
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MARK = "/*lgLidar3*/"


def bundles():
    """Moorooka's model, and whichever Inverloch model app.html loads."""
    app = (ROOT / "app.html").read_text(encoding="utf8")
    inv = re.findall(r'"(inverloch-model-v\d+-[0-9a-f]+\.js)\?v=', app)
    if len(set(inv)) != 1:
        raise SystemExit("app.html names %d Inverloch models (%s): expected one." % (len(set(inv)), ", ".join(sorted(set(inv)))))
    return [ROOT / "town3d" / "moorooka" / "moorooka-model.js", ROOT / "town3d" / inv[0]]


def one(pattern, text, what):
    found = re.findall(pattern, text)
    if len(found) != 1:
        raise SystemExit("Can't find %s: %d matches for %r." % (what, len(found), pattern))
    return found[0]


def classes(b):
    """three.js's BufferGeometry, BufferAttribute, ShaderMaterial and Mesh, by name in this bundle."""
    n = r"([\w$]+)"
    return {
        "G": one(r"class " + n + r" extends [\w$]+\{constructor\(\)\{super\(\),this\.isBufferGeometry=!0", b, "BufferGeometry"),
        "A": one(r"class " + n + r" extends [\w$]+\{constructor\([\w$]+,[\w$]+,[\w$]+=!1\)\{if\(super\(\),Array\.isArray\([\w$]+\)\)"
                 r"throw new TypeError\(\"THREE\.BufferAttribute: array should be a Typed Array\.\"\);this\.isBufferAttribute=!0", b, "BufferAttribute"),
        "S": one(r"class " + n + r" extends [\w$]+\{constructor\([\w$]*\)\{super\(\),this\.isShaderMaterial=!0", b, "ShaderMaterial"),
        "M": one(r"class " + n + r" extends [\w$]+\{constructor\([^)]*\)\{super\(\),this\.isMesh=!0,this\.type=\"Mesh\"", b, "Mesh"),
    }


VERT = ("attribute vec3 aCol;\\nuniform float uSize;\\nuniform float uScale;\\nvarying vec3 vCol;\\nvoid main() {\\n  vCol = aCol;\\n"
        "  vec4 mv = modelViewMatrix * vec4(position, 1.0);\\n  gl_Position = projectionMatrix * mv;\\n"
        "  gl_PointSize = clamp(uSize * uScale / max(-mv.z, 0.1), 1.0, 48.0);\\n}")
FRAG = ("varying vec3 vCol;\\nvoid main() {\\n"
        "  vec3 c = mix(pow((vCol + 0.055) / 1.055, vec3(2.4)), vCol / 12.92, step(vCol, vec3(0.04045)));\\n"
        "  gl_FragColor = linearToOutputTexel(vec4(c, 1.0));\\n}")

METHODS = (
    MARK +
    # the points
    "setPoints(t){const e=this.lgPts;if(e){this.scene.remove(e),e.geometry.dispose(),e.material.dispose(),this.lgPts=null}"
    "if(t&&t.pos&&t.pos.length){const n=new {G};n.setAttribute(\"position\",new {A}(t.pos,3)),n.setAttribute(\"aCol\",new {A}(t.col,3,!0)),n.computeBoundingSphere();"
    "const s=new {S}({uniforms:{uSize:{value:t.size||1},uScale:{value:1}},vertexShader:\"" + VERT + "\",fragmentShader:\"" + FRAG + "\"}),r=new {M}(n,s);"
    "r.isMesh=!1,r.isPoints=!0,r.name=\"lidar-points\",r.raycast=()=>{},r.position.set(...(t.origin||[0,0,0])),"
    "r.onBeforeRender=(o,a,l)=>{const g=o.getRenderTarget&&o.getRenderTarget();s.uniforms.uScale.value=(g?g.height:o.domElement.height)/(2*Math.tan((l.fov||50)*Math.PI/360))},"
    "this.scene.add(r),this.lgPts=r}this.dirty=!0}"
    # the cut
    "setCut(t){const P=this.lgCutP||(this.lgCutP=[0,1,2,3,4,5].map(()=>({normal:{x:1,y:0,z:0},constant:1e9})));"
    "if(!t||t.length!==6){P[0].normal.x=1,P[0].normal.y=0,P[0].normal.z=0,P[0].constant=1e9;this.dirty=!0;return}"
    "for(let k=0;k<6;k++){const q=t[k];P[k].normal.x=q[0],P[k].normal.y=q[1],P[k].normal.z=q[2],P[k].constant=q[3]}"
    "this.renderer.localClippingEnabled=!0;const L=this.life,K=new Set([].concat(this.carMat||[],L&&L.carMat||[],L&&L.carGlass||[])),V=/car|traffic|vehicle/;"
    "const w=o=>{if(o.lgMv||V.test(o.name))return;for(const m of[].concat(o.material||[])){if(!m||m.clippingPlanes===P||K.has(m))continue;"
    "if(m.isShaderMaterial&&!/clipping_planes_fragment/.test(m.fragmentShader||\"\"))continue;"
    "m.clippingPlanes=P,m.clipIntersection=!0,m.needsUpdate=!0}for(const c of o.children)w(c)};"
    "for(const c of this.scene.children)c.name===\"lidar-points\"||c.isLight||w(c);this.dirty=!0}"
    # a part the app moves about stays whole: one taken more than half a metre from where its first setMatrix put it
    "lgMoved(o,r){if(o.lgMv||!r)return;const p=o.lgP;if(!p){o.lgP=[r[12],r[13],r[14]];return}"
    "if(Math.abs(r[12]-p[0])+Math.abs(r[13]-p[1])+Math.abs(r[14]-p[2])<.5)return;o.lgMv=!0;"
    "const P=this.lgCutP;if(P)for(const m of[].concat(o.material||[]))m&&m.clippingPlanes===P&&(m.clippingPlanes=null,m.needsUpdate=!0)}"
)


BARE_MARK = "/*lgBare1*/"
BARE = (BARE_MARK +
        "setBare(t){this.lgBare=!!t;this.scene.traverse(o=>{(o.isLight||o.name===\"terrain\")&&o.layers.enable(2);"
        "o.isLight&&o.shadow&&o.shadow.camera&&o.shadow.camera.layers.set(t?2:0)});"
        "this.atmosphere&&this.atmosphere.sky&&this.atmosphere.sky.layers.enable(2);this.camera.layers.set(t?2:0);"
        "this.renderer.shadowMap.needsUpdate=!0;this.dirty=!0}")


def apply_bare(b):
    """setBare, before setPoints, and on the handle (Inverloch's)."""
    if BARE_MARK in b:
        return b
    if b.count(MARK + "setPoints(t){") != 1:
        raise SystemExit("setBare goes beside setPoints: apply the LiDAR patch first.")
    b = b.replace(MARK + "setPoints(t){", BARE + MARK + "setPoints(t){")
    ad = re.compile(r"setPoints:([\w$]+)=>([\w$]+)\.setPoints\(\1\),")
    if len(ad.findall(b)) != 1:
        raise SystemExit("Can't find setPoints on the model's handle.")
    return ad.sub(lambda q: q.group(0) + "setBare:%s=>%s.setBare(%s)," % (q.group(1), q.group(2), q.group(1)), b, count=1)


POLES_MARK = "/*anPoles1*/"


def apply_poles(b):
    """Inverloch's power poles: how far past the street's edge they stand, and how close to any street's pavement they may come, from
    the app (globalThis.anPoleOut and anPoleM; unset, 2.5 m and 0.7 m as built). The app stands them 0.6 m behind the kerb, in the nature
    strip, off the footpaths (Ash, 13 December 2026: "Move power poles out of footpaths")."""
    if POLES_MARK in b:
        return b
    y = re.compile(r"([\w$]+)=([\w$]+)\.width/2\+2\.5;let ([\w$]+)=")
    va = re.compile(r"function ([\w$]+)\(([\w$]+),([\w$]+),([\w$]+)\)\{if\(\2\.roads\.onPavement\(\3,\4,\.7\)\)return!1;")
    call = re.compile(r"if\(!([\w$]+)\(([\w$]+),([\w$]+),([\w$]+)\)&&\(\3=([\w$]+)-([\w$]+)\*([\w$]+),\4=([\w$]+)\+([\w$]+)\*\7,!\1\(\2,\3,\4\)\)\)")
    for r, what in ((y, "the poles' distance past the street's edge"), (va, "the poles' pavement check"), (call, "the poles' two sides")):
        if len(r.findall(b)) != 1:
            raise SystemExit("Can't find %s (%d matches)." % (what, len(r.findall(b))))
    b = y.sub(lambda q: "%s=%s.width/2+(globalThis.anPoleOut??2.5);let %s=" % q.groups(), b, count=1)
    b = va.sub(lambda q: POLES_MARK + "function %s(%s,%s,%s,anM=.7){if(%s.roads.onPavement(%s,%s,anM))return!1;" % (q.group(1), q.group(2), q.group(3), q.group(4), q.group(2), q.group(3), q.group(4)), b, count=1)
    def c(q):
        f, i, x, z, px, fx, yy, pz, rz = q.groups()
        m = "globalThis.anPoleM??.7"
        return "if(!%s(%s,%s,%s,%s)&&(%s=%s-%s*%s,%s=%s+%s*%s,!%s(%s,%s,%s,%s)))" % (f, i, x, z, m, x, px, fx, yy, z, pz, rz, yy, f, i, x, z, m)
    return call.sub(c, b, count=1)


GRASS_MARK = "/*anGrassLow1*/"


def apply_grass_low(b):
    """Inverloch's painted grass (the designed ground, town3d/inverloch-surface) at Low graphics too, not only Medium and up. As built,
    Low turned it off, leaving the blurry aerial photo, so a phone that Auto had put on Low lost its grass (Ash, 14 December 2026: "we
    lost the grass, add back the grass": a crash note on Medium had held his iPhone's Inverloch on Low). Still off under 4 GB."""
    if GRASS_MARK in b:
        return b
    made = re.compile(r'(this\.surfaceStreaming=new [\w$]+\(this\.opts\.assets\.surface,)this\.quality!=="low"&&([\w$]+)>4,')
    moved = re.compile(r'(surfaceStreaming\)==null\|\|[\w$]+\.setOn\()([\w$]+)!=="low"&&([\w$]+)>4\)')
    for r, what in ((made, "where the painted ground is made"), (moved, "where a new level turns it on or off")):
        if len(r.findall(b)) != 1:
            raise SystemExit("Can't find %s (%d matches)." % (what, len(r.findall(b))))
    b = made.sub(lambda q: q.group(1) + GRASS_MARK + q.group(2) + ">4,", b, count=1)
    return moved.sub(lambda q: q.group(1) + q.group(3) + ">4)", b, count=1)


HOOK_MARK = "/*anPartHook1*/"


def apply_part_hook(b):
    """addParts calls part.onMesh(mesh) once each mesh is made, its shadows set, before it goes into the scene: the app's way to its
    material (the shading of the construction worker's ground, app.html townEditsShim). Nothing else changes."""
    if HOOK_MARK in b:
        return b
    r = re.compile(r"([\w$]+)\.receiveShadow=!([\w$]+)\.roadOverlay,([\w$]+)\.add\(\1\),\1\}\)")
    if len(r.findall(b)) != 1:
        raise SystemExit("Can't find where addParts puts a part in its group (%d matches)." % len(r.findall(b)))
    return r.sub(lambda q: "%s.receiveShadow=!%s.roadOverlay,%s%s.onMesh&&%s.onMesh(%s),%s.add(%s),%s})" % (
        q.group(1), q.group(2), HOOK_MARK, q.group(2), q.group(2), q.group(1), q.group(3), q.group(1), q.group(1)), b, count=1)


PEOPLE_MARK = "/*anNoPeople1*/"


def apply_no_people(b):
    """Inverloch's people and beach umbrellas: none where the app says nobody stands (window.anNoPeople(x, z), town3d/inverloch-streets.mjs).
    The model scatters them round the foreshore by height above the sea alone, so some stood, umbrellas up, in the boat ramp's car park.
    They're made too small to see rather than left out, so everyone else in town stays where they are (all placed from one sequence)."""
    if PEOPLE_MARK in b:
        return b
    who = re.compile(r"const ([\w$]+)=\.92\+([\w$]+)\(\)\*\.2;(this\.tmpQ\.setFromAxisAngle\(this\.up,\2\(\)\*6\.28\),this\.tmpM\.compose\(this\.tmpP\.set\(([\w$]+)\[([\w$]+)\*3\],\4\[\5\*3\+1\],\4\[\5\*3\+2\]\),this\.tmpQ,new ([\w$]+)\(\1,\1,\1\)\))")
    if len(who.findall(b)) != 1:
        raise SystemExit("Can't find where the people are placed (%d matches)." % len(who.findall(b)))
    v3 = who.search(b).group(6)
    shade = re.compile(r"(\.setMatrixAt\(([\w$]+),this\.tmpM\.compose\(this\.tmpP\.set\(([\w$]+)\[\2\*3\],\3\[\2\*3\+1\],\3\[\2\*3\+2\]\),this\.tmpQ,)this\.one(\)\),[\w$]+\.setColorAt\(\2,[\w$]+\.set\(\[14826299,)")
    if len(shade.findall(b)) != 1:
        raise SystemExit("Can't find where the beach umbrellas are placed (%d matches)." % len(shade.findall(b)))
    none = "(globalThis.anNoPeople?.(%s[%s*3],%s[%s*3+2])?.001:1)"
    b = who.sub(lambda q: "const %s=(.92+%s()*.2)*%s%s;%s" % (q.group(1), q.group(2), PEOPLE_MARK, none % (q.group(4), q.group(5), q.group(4), q.group(5)), q.group(3)), b, count=1)
    return shade.sub(lambda q: "%snew %s().setScalar(%s)%s" % (q.group(1), v3, none % (q.group(3), q.group(2), q.group(3), q.group(2)), q.group(4)), b, count=1)


INSIDES_MARK = "/*anInsides1*/"


def apply_insides(b):
    """Inverloch's: insides() gives the app the model's own scene, camera and renderer, so it can leave out what's too small to see from
    where you are (smallThings in town3d/join-parts.mjs). Only to look at, and to hide and show what the app itself added."""
    if INSIDES_MARK in b:
        return b
    ad = re.compile(r"addParts:([\w$]+)=>([\w$]+)\.addParts\(\1\),")
    if len(ad.findall(b)) != 1:
        raise SystemExit("Can't find the model handle's addParts (%d matches)." % len(ad.findall(b)))
    return ad.sub(lambda q: q.group(0) + "insides:%s()=>({scene:%s.scene,camera:%s.camera,renderer:%s.renderer})," % (INSIDES_MARK, *[q.group(2)] * 3), b, count=1)


UNPLACED_MARK = "/*anUnplaced1*/"


def apply_unplaced(b):
    """Inverloch's: a part the app adds with no size (a matrix of noughts, how it puts something away till it's wanted) isn't drawn. They all sat at
    0, 0, so whenever that was in view each still cost a draw: 145 of them looking west along Bayview Avenue (22 December 2026). It shows
    again the moment setMatrix gives it a size, as the model's own traffic does."""
    if UNPLACED_MARK in b:
        return b
    put = re.compile(r"(\(this\.lgMoved\(([\w$]+),([\w$]+)\),\2\.matrix\.fromArray\(Array\.from\(\3\)\),)")
    new = re.compile(r"(return ([\w$]+)\.matrixAutoUpdate=!1,([\w$]+)\.onGround\|\|\2\.matrix\.fromArray\(Array\.from\(\3\.matrix\)\),)")
    if len(put.findall(b)) != 1 or len(new.findall(b)) != 1:
        raise SystemExit("Can't find where a part's matrix is set (%d and %d matches)." % (len(put.findall(b)), len(new.findall(b))))
    sized = lambda m: "!!(%s[0]||%s[1]||%s[2])" % (m, m, m)
    b = put.sub(lambda q: "%s%s%s.visible=%s," % (q.group(1), UNPLACED_MARK, q.group(2), sized(q.group(3))), b, count=1)
    return new.sub(lambda q: "%s%s.onGround||(%s.visible=%s)," % (q.group(1), q.group(3), q.group(2), sized(q.group(3) + ".matrix")), b, count=1)


def apply_cars_near(b):
    """Inverloch's parked cars at Medium graphics (a phone's): the full car, with its trim and glass, to 90 m from the nearest of its group, not
    120. Each group of about 15 is three pieces and 14,000 triangles near and one piece past that; in the main street 24 groups were near."""
    old, new = "medium:{cars:[120,270,820],", "medium:{cars:[90,270,820],"
    if new in b:
        return b
    if b.count(old) != 1:
        raise SystemExit("Can't find how near the full parked cars go (%d matches)." % b.count(old))
    return b.replace(old, new)


def apply_street_index(b):
    """Inverloch's: how the height of a street is looked up. Its asphalt is kept in squares, and every triangle in a square is tried; they were 24 m
    across (28 triangles on average, 803 at most), and now they're 12. The town asks about 900,000 times as it opens, for its driveways, paths,
    cars and kerbs: 1.6 millionths of a second each in a test browser, where it was 3.5."""
    new = re.compile(r"const [\w$]+=12,[\w$]+=\.08,[\w$]+=\.07,")
    if len(new.findall(b)) == 1:
        return b
    old = re.compile(r"(const [\w$]+=)24(,[\w$]+=\.08,[\w$]+=\.07,)")
    if len(old.findall(b)) != 1:
        raise SystemExit("Can't find how big the street index's squares are (%d matches)." % len(old.findall(b)))
    return old.sub(r"\g<1>12\2", b, count=1)


def apply_no_cracks(b):
    """Inverloch's: no cracks drawn in the painted concrete. They were meant as the odd hairline, and came out as curly lines wandering off the
    driveways and front paths (Ash, 22 December 2026: "it also shows some odd bits coming off previous paths")."""
    new = "(1.0 + (grit - 0.5) * 0.22 * fine);"
    if new in b:
        return b
    b, n = re.subn(r"\n +float crack = \(1\.0 - smoothstep\(0\.0, 0\.012, abs\(invNoise\(w \* 0\.6 \+ 80\.0\) - 0\.5\)\)\) \* step\(0\.6, invNoise\(w \* 0\.15 \+ 9\.0\)\);", "", b)
    m = b.count("(1.0 + (grit - 0.5) * 0.22 * fine) * (1.0 - 0.22 * crack * fine);")
    if n != 1 or m != 1:
        raise SystemExit("Can't find the concrete's cracks (%d and %d matches)." % (n, m))
    return b.replace("(1.0 + (grit - 0.5) * 0.22 * fine) * (1.0 - 0.22 * crack * fine);", new)


STREET_END_MARK = "/*anStreetEnd1*/"


def apply_street_ends(b):
    """Inverloch's: a side street's round end stops at the far side of the street it meets. It went half its own width past the middle, whatever it met, so
    each end of Garden Crescent (10.7 m wide) stuck out 2 m the other side of Bayview Avenue (6.5 m), as a bump in the kerb (Ash, 23 December 2026: "Look for
    errors in roads"). tools/inverloch/asphalt.py has the same rule (caps), for the kerbs."""
    if STREET_END_MARK in b:
        return b
    cap = re.compile(r"([\w$]+)=([\w$]+\([\w$]+\[([\w$]+)\]\)/2)(,([\w$]+)=\(([\w$]+)==null\?void 0:\6\.deckLift\([\w$]+\[\3\],)")
    each = re.compile(r"for\(const ([\w$]+) of\[\.\.\.([\w$]+)\.roads\]\.sort\(")
    lay = re.compile(r"function [\w$]+\([\w$]+,[\w$]+,[\w$]+,[\w$]+,[\w$]+=\[\],\{islands:")
    for r, what in ((cap, "a street's round end"), (each, "where the streets are laid"), (lay, "the function that lays the streets")):
        if len(r.findall(b)) != 1:
            raise SystemExit("Can't find %s (%d matches)." % (what, len(r.findall(b))))
    road, town = each.search(b).groups()
    b = cap.sub(lambda q: "%s=Math.min(%s,anStreetEnd(%s.roads,%s,%s))%s" % (q.group(1), q.group(2), town, road, q.group(3), q.group(4)), b, count=1)
    # (how far past its end a street may go: half as wide as a narrower one going past, less 10 cm, whether that's in one
    # piece or two; or as far as it likes)
    fn = ("function anStreetEnd(R,r,k){const p=r[5],n=p.length,e=k?n-2:0,x=p[e]/10,z=p[e+1]/10;let ux=p[e]-p[k?n-4:2],uz=p[e+1]-p[k?n-3:3];const l=Math.hypot(ux,uz)||1;ux/=l;uz/=l;let far=0;const by=[];"
          "if(r[0]>3||r[3]<=50)return 1/0;for(const [o,x0,x1,z0,z1] of anStreetEnd.all??=R.filter(o=>o[0]<=3&&!(o[2]&3)).map(o=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<o[5].length;i+=2){a=Math.min(a,o[5][i]);b=Math.max(b,o[5][i]);c=Math.min(c,o[5][i+1]);d=Math.max(d,o[5][i+1])}return[o,a/10-2,b/10+2,c/10-2,d/10+2]})){if(o===r||o[3]>=r[3]||x<x0||x>x1||z<z0||z>z1)continue;const q=o[5],m=q.length,h=o[3]/20-.1;let end=!1;"
          "for(const i of[0,m-2])if(Math.hypot(q[i]/10-x,q[i+1]/10-z)<1.5){end=!0;const j=i?m-4:2,dx=q[j]-q[i],dz=q[j+1]-q[i+1],d=Math.hypot(dx,dz)||1;if(Math.abs(dx*ux+dz*uz)<.7*d){for(const b of by)if((b[0]*dx+b[1]*dz)/d<-.8)far=Math.max(far,h,b[2]);by.push([dx/d,dz/d,h])}}"
          "if(end||Math.hypot(q[0]/10-x,q[1]/10-z)<3||Math.hypot(q[m-2]/10-x,q[m-1]/10-z)<3)continue;"
          "for(let i=2;i<m;i+=2){const ax=q[i-2]/10,az=q[i-1]/10,dx=q[i]/10-ax,dz=q[i+1]/10-az,L=dx*dx+dz*dz;if(!L)continue;const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L));"
          "if(Math.hypot(ax+dx*t-x,az+dz*t-z)<.6&&Math.abs(dx*ux+dz*uz)<.7*Math.sqrt(L))far=Math.max(far,h)}}return far||1/0}")
    return lay.sub(lambda q: STREET_END_MARK + fn + q.group(0), b, count=1)


DASH_MARK = "/*anNoDash1*/"


def apply_no_dash(b):
    """Inverloch's: a centre dash is left out where the app says an unbroken line takes its place (globalThis.anNoDash(x, z) with where it starts,
    town3d/inverloch-streets.mjs), at the give way lines where one began in the first 4 m."""
    if DASH_MARK in b:
        return b
    r = re.compile(r"(if\(([\w$]+)!=null&&\2\(([\w$]+),([\w$]+)\)\)continue;)(let [\w$]+=[\w$]+\[[\w$]+\*3\+3\]-[\w$]+\[[\w$]+\*3\])")
    if len(r.findall(b)) != 1:
        raise SystemExit("Can't find where the centre dashes are painted (%d matches)." % len(r.findall(b)))
    return r.sub(lambda q: "%s%sif(globalThis.anNoDash?.(%s,%s))continue;%s" % (q.group(1), DASH_MARK, q.group(3), q.group(4), q.group(5)), b, count=1)


LANE_MARK = "/*anLaneUnder1*/"


def apply_lane_under(b):
    """Inverloch's: a lane or a driveway (classes 4 and 5) carries on in under the street it comes off, 6 cm down, as the side streets do. The model cuts each
    piece of asphalt where a higher one starts, so at a lane's mouth you looked in under the street's edge at grass: a thin green line right across it
    (Ash, 23 December 2026, on Ramsey Boulevard: "Some roads so not fully connect not green line")."""
    if LANE_MARK in b:
        return b
    r = re.compile(r"(\[[\w$]+,[\w$]+\]=[\w$]+===0&&[\w$]+<=)3(&&![\w$]+&&![\w$]+\?[\w$]+\.get\([\w$]+\)\?\?\[!1,!1\]:\[!1,!1\])")
    if len(r.findall(b)) != 1:
        raise SystemExit("Can't find which streets carry on under the others (%d matches)." % len(r.findall(b)))
    return r.sub(lambda q: q.group(1) + "5" + LANE_MARK + q.group(2), b, count=1)


AWNING_MARK = "/*anAwning1*/"


def apply_awnings(b):
    """Inverloch's: a shop's awning stops 4 cm short of the front of the board along its edge, and 1 cm short of its ends. Both came to the same place, so on
    every shop within 420 m of the clock the awning's edge showed through the board in bands (Ash, 23 December 2026, on Hopetoun Street: "Fix overlapping
    objects"). The board has a top and an underside too: from below you saw through it. The awning's back goes 5 cm into the wall, not to its face."""
    if AWNING_MARK in b:
        return b
    r = re.compile(r"([\w$]+)\.box\(\.2,3,0,([\w$]+)\.length-\.2,3\.16,([\w$]+),([\w$]+),([\w$]+)\(\4,\.9\),\5\(\4,\.75\)\),\1\.box\(\.2,2\.75,\3-\.08,\2\.length-\.2,3\.3,\3,([\w$]+\(\4,[\w$]+,\.25\)),null\)")
    if len(r.findall(b)) != 1:
        raise SystemExit("Can't find the shops' awnings (%d matches)." % len(r.findall(b)))
    return r.sub(lambda q: "%s%s.box(.21,3,-.05,%s.length-.21,3.16,%s-.04,%s,%s(%s,.9),%s(%s,.75)),%s.box(.2,2.75,%s-.08,%s.length-.2,3.3,%s,%s,void 0,%s(%s,.75))" % (
        AWNING_MARK, q.group(1), q.group(2), q.group(3), q.group(4), q.group(5), q.group(4), q.group(5), q.group(4),
        q.group(1), q.group(3), q.group(2), q.group(3), q.group(6), q.group(5), q.group(4)), b, count=1)


WINDOW_MARK = "/*anWindows1*/"


def apply_windows(b):
    """Inverloch's shop windows: the bars down the glass stand 2.4 cm in front of what's on the shelves, and every second thing on a shelf 1.2 cm in front of
    the one beside it. They were all at one depth, and wherever a bar crossed a tin, a frock or a house for sale the two flickered (23 December 2026, found by
    tools/flicker/check.js round the town centre). And the grass on a roundabout's splitter islands sits 2 cm proud of its kerb, not level with it."""
    if WINDOW_MARK in b:
        return b
    def once(r, what):
        nonlocal b
        got = list(re.finditer(r, b))
        if len(got) != 1:
            raise SystemExit("Can't find %s (%d matches)." % (what, len(got)))
        return got[0]
    # the start of the window: its depths (wall, shelf, things)
    m = once(r"([\w$]+)=([\w$]+)\+\.036,([\w$]+)=\(([\w$]+),([\w$]+),([\w$]+),([\w$]+),([\w$]+),([\w$]+),([\w$]+)=\.9\)=>", "the shop windows' depths")
    d, quad, bar = m.group(1), m.group(3), "anBar"
    b = b[:m.start()] + WINDOW_MARK + "%s=%s+.036,%s=%s+.024," % (d, m.group(2), bar, d) + b[m.start() + len(m.group(0)) - len(m.group(0).split(",", 1)[1]):]
    # the bars, the frame and the door's head
    m = once(r"\|\|%s\(([\w$]+)-\.03,\1\+\.03,[\w$]+,[\w$]+-[\w$]+,%s,[\w$]+\(2829873\),0\)\}(?:%s\([^{}]*?,%s,[\w$]+\(2829873\),0\),?){3}" % ((re.escape(quad), re.escape(d)) * 2), "the bars down the windows")
    b = b[:m.start()] + re.sub(r",%s,(?=[\w$]+\(2829873\),0\))" % re.escape(d), ",%s," % bar, m.group(0)) + b[m.end():]
    # the things along a shelf, turn about
    m = once(r"for\(let ([\w$]+)=([\w$]+)\+\.14;\1<([\w$]+)-\.25;\1\+=\.1\+([\w$]+)\(\)\*\.12\)\{const ([\w$]+)=\.07\+\4\(\)\*\.08;%s\(\1,\1\+\5,([\w$]+)\+\.04,\.08\+\4\(\)\*\.22,%s," % (re.escape(quad), re.escape(d)), "the things on the shelves")
    b = b[:m.start()] + m.group(0).replace("for(let %s=%s+.14;" % (m.group(1), m.group(2)), "for(let %s=%s+.14,anTurn=0;" % (m.group(1), m.group(2))).replace(",%s," % d, ",%s+.012*(anTurn^=1)," % d) + b[m.end():]
    # the splitter islands' grass
    m = once(r"([\w$]+)\(([\w$]+)\.x,\2\.y,\.15\),\2\.y,([\w$]+)\.x,\1\(\3\.x,\3\.y,\.15\),\3\.y,([\w$]+)\.x,\1\(\4\.x,\4\.y,\.15\),\4\.y,([\w$]+)\)\}(?=,[\w$]+=Math\.abs)", "the splitter islands' tops")
    grass = once(r"xv=[\w$]+\(9674844\)|([\w$]+)=[\w$]+\(9674844\)(?=,[\w$]+=[\w$]+\(11184031\);function [\w$]+\([\w$]+,[\w$]+\)\{for\(let)", "the splitter islands' grass").group(0).split("=")[0]
    return b[:m.start()] + m.group(0).replace(".15)", "%s===%s?.17:.15)" % (m.group(5), grass)) + b[m.end():]


BITS_MARK = "/*anBits1*/"


def apply_bits(b):
    """Inverloch's: two more things drawn in the same place (tools/flicker/check.js, 23 December 2026). The posts of a house's porch stood flush with the
    front of its deck: 2 cm behind it now. And the coloured band round a moored fishing boat ended flush with its stern, and stuck out past the bow in two
    square corners: it wraps the stern by 4 cm and stops where the bow starts to narrow."""
    if BITS_MARK in b:
        return b
    b, n = re.subn(r"(?<=\+[\w$])-\.06,\.06,0,2\.32,", "-.08,.06,0,2.32,", b)
    b, k = re.subn(r"([\w$]+\.box\(-1\.37,\.72,-3\.7),1\.37,\.9,3,", lambda m: BITS_MARK + m.group(1) + "4,1.37,.9,.95,", b)
    if n != 2 or k != 1:
        raise SystemExit("Can't find the porch posts (%d of 2) or the boat's band (%d of 1)." % (n, k))
    return b


PARK_MARK = "/*anPark1*/"


def apply_park_flat(b):
    """Inverloch's: a parked car stands on all four wheels at one height. Over a thousand of the 1,814 stood with two wheels past the edge of the asphalt, 0.3 m
    lower, and leaned over it (Ash, 23 December 2026, with a picture of one half up on a footpath: "Fix this parked car"). A car whose middle is on the road is
    moved sideways, no more than it needs (nearly all 0.3 m), until all four wheels are on it, and one whose middle is off it until they're all off. Only where
    it's drawn: its place in the list, which edits and other players know it by, stays."""
    if PARK_MARK in b:
        return b
    r = re.compile(r"(\{x:([\w$]+),z:([\w$]+),heading:([\w$]+),colour:[\w$]+\}=[\w$]+,([\w$]+)=)this\.sit\(\2,\3,\4,\.02\)")
    if len(r.findall(b)) != 1 or b.count("addParkedShape(t,e){") != 1:
        raise SystemExit("Can't find where the parked cars are stood (%d matches)." % len(r.findall(b)))
    b = r.sub(lambda m: m.group(1) + "this.anPark(%s,%s,%s)" % (m.group(2), m.group(3), m.group(4)), b, count=1)
    return b.replace("addParkedShape(t,e){", PARK_MARK + "anPark(t,e,n){const s=Math.sin(n),r=Math.cos(n),o=(l,c)=>this.roadSurfaceAt(l,c)!=null,"
                     "a=l=>{let c=0;for(const h of[1.3,-1.3])for(const u of[.8,-.8])o(t+r*l+s*h+r*u,e-s*l+r*h-s*u)&&c++;return c},i=a(0);let d=0;"
                     "if(i>0&&i<4){const l=o(t,e)?4:0;t:for(let c=.1;c<1.65;c+=.1)for(const h of[c,-c])if(a(h)===l){d=h;break t}}"
                     "return this.sit(t+r*d,e-s*d,n,.02)}addParkedShape(t,e){", 1)


ISLANDS_MARK = "/*anOwnIslands1*/"


def apply_own_islands(b):
    """Inverloch's: the model leaves out a roundabout's splitter islands where the app has its own (globalThis.anOwnIslands(x, z) with its middle:
    town3d/inverloch-streets.mjs, installApproach). Its own came up through them."""
    if ISLANDS_MARK in b:
        return b
    r = re.compile(r"(function [\w$]+\([\w$]+,([\w$]+),([\w$]+)\)\{)(const ([\w$]+)=\(([\w$]+),([\w$]+),([\w$]+)\)=>\2\.yAt\(\6,\7\)\+\3\.lift\+\8;[\w$]+\.frame\(\),\3\.entries\.forEach\()")
    if len(r.findall(b)) != 1:
        raise SystemExit("Can't find the roundabouts' splitter islands (%d matches)." % len(r.findall(b)))
    return r.sub(lambda q: "%s%sif(globalThis.anOwnIslands?.(%s.x,%s.z))return;%s" % (q.group(1), ISLANDS_MARK, q.group(3), q.group(3), q.group(4)), b, count=1)


CORNER_MARK = "/*anCornerPosts1*/"


def apply_corner_posts(b):
    """Inverloch's: no posts from the model at the corner of A'Beckett and Williams Streets (Stockdale & Leggo, A Slice of Paradise). app.html hangs its own
    verandah there, level since 23 December 2026, and stands it on its own posts at its front edge. The hotel across the street keeps the model's."""
    if CORNER_MARK in b:
        return b
    r = re.compile(r"(const ([\w$]+)=Math\.hypot\(([\w$]+)\+114\.8,([\w$]+)\+309\.2\)<2\|\|(Math\.hypot\(\3\+75\.86,\4\+364\.66\)<2);.{0,400}?const ([\w$]+)=)(Math\.max\(1,Math\.round\(([\w$]+)\.length/4\.5\)\))(;for\(let ([\w$]+)=0;\10<=\6;)", re.S)
    if len(r.findall(b)) != 1:
        raise SystemExit("Can't find the posts at the corner of A'Beckett Street (%d matches)." % len(r.findall(b)))
    return r.sub(lambda q: CORNER_MARK + q.group(1) + q.group(5) + "?-1:" + q.group(7) + q.group(9), b, count=1)


UNITS_MARK = "/*anRoofUnits1*/"


def apply_roof_units(b):
    """Inverloch's: a big building's air conditioners stay on its roof. They were thrown anywhere in the box round it, so on an L-shaped one some hung in the
    air over the yard (two behind the shops on Ramsey Boulevard)."""
    if UNITS_MARK in b:
        return b
    r = re.compile(r"([\w$]+)\.box\(([\w$]+)-1\.1,([\w$]+),([\w$]+)-\.8,\2\+1\.1,\3\+\.9,\4\+\.8,[\w$]+\(11120304\)\)")
    if len(r.findall(b)) != 1:
        raise SystemExit("Can't find the roofs' air conditioners (%d matches)." % len(r.findall(b)))
    m = r.search(b)
    poly = re.findall(r"\.cap\(([\w$]+),%s-\.05," % re.escape(m.group(3)), b[max(0, m.start() - 600):m.start()])
    if len(poly) != 1:
        raise SystemExit("Can't find the outline of a roof with air conditioners (%d matches)." % len(poly))
    test = "%s[[-1.3,-1],[1.3,-1],[1.3,1],[-1.3,1]].every(([$x,$z])=>{$x+=%s;$z+=%s;let $n=0;const $p=%s;for(let $i=0,$j=$p.length-2;$i<$p.length;$j=$i,$i+=2)$p[$i+1]>$z!=$p[$j+1]>$z&&$x<($p[$j]-$p[$i])*($z-$p[$i+1])/($p[$j+1]-$p[$i+1])+$p[$i]&&($n^=1);return $n})&&" % (
        UNITS_MARK, m.group(2), m.group(4), poly[0])
    return b[:m.start()] + test + b[m.start():]


def apply_no_posts(b):
    """Inverloch's: no awning posts from the model where the app says it stands its own (globalThis.anNoPost(x, z): Ramsey Boulevard's four shops, whose
    verandahs are level since 23 December 2026)."""
    if "globalThis.anNoPost" in b:
        return b
    r = re.compile(r"(for\(let ([\w$]+)=0;\2<=[\w$]+;\2\+\+\)\{const ([\w$]+)=\.35\+\2/[\w$]+\*\([\w$]+\.length-\.7\),([\w$]+)=[\w$]+\.yAt\(([\w$]+)\.wx\(\3,([\w$]+)-\.14\),\5\.wz\(\3,\6-\.14\)\)-[\w$]+-\.1;)")
    if len(r.findall(b)) != 1:
        raise SystemExit("Can't find the shops' awning posts (%d matches)." % len(r.findall(b)))
    return r.sub(lambda q: q.group(1) + "if(globalThis.anNoPost?.(%s.wx(%s,%s-.14),%s.wz(%s,%s-.14)))continue;" % (q.group(5), q.group(3), q.group(6), q.group(5), q.group(3), q.group(6)), b, count=1)


CLUB_MARK = "/*anOwnClub1*/"


def apply_own_club(b):
    """Inverloch's: the model leaves out its surf club, a grey box with a lookout, where the app has its own (globalThis.anOwnClub:
    town3d/inverloch-surf-club.mjs). The patrol flags, tents and boards it puts on the beach stay, and so does where they go."""
    if CLUB_MARK in b:
        return b
    r = re.compile(r"(const ([\w$]+)=[\w$]+/2,([\w$]+)=[\w$]+/2;([\w$]+)\.frame\(([\w$]+)\.cx,[\w$]+\.floorY,\5\.cz,[\w$]+\);)(const [\w$]+=[\w$]+\(13223611\),.{0,2600}?)(let ([\w$]+)=\3\+14;for\(;\8<160)", re.S)
    if len(r.findall(b)) != 1:
        raise SystemExit("Can't find the surf club (%d matches)." % len(r.findall(b)))
    return r.sub(lambda q: q.group(1) + CLUB_MARK + "if(!globalThis.anOwnClub){" + q.group(6) + "}" + q.group(7), b, count=1)


def apply_own_ramp(b):
    """Inverloch's: the model leaves out the boat ramp it draws at the yacht club, a slab straight out to sea, where the app has its own
    (globalThis.anOwnRamp: town3d/inverloch-yacht-club.mjs)."""
    if "globalThis.anOwnRamp" in b:
        return b
    was = "of[[-38.63595,145.73085]])"
    if b.count(was) != 1:
        raise SystemExit("Can't find the yacht club's ramp (%d matches)." % b.count(was))
    return b.replace(was, "of globalThis.anOwnRamp?[]:[[-38.63595,145.73085]])")


SETTLE_MARK = "/*anSettle1*/"
SETTLE = SETTLE_MARK + r"""function anSettle(hf,p){const P=p.positions,I=p.indices,n=P?I?I.length:P.length/3:0;if(n<3||p.onMesh)return p;const M=p.matrix;let own=!1;if(M)for(let i=0;i<16;i++)if(M[i]!==(i%5?0:1))own=!0;
if(own&&(Math.abs(M[13])>3e3||!M[0]&&!M[1]&&!M[2]))return p;const sg=own&&M[0]*(M[5]*M[10]-M[6]*M[9])-M[4]*(M[1]*M[10]-M[2]*M[9])+M[8]*(M[1]*M[6]-M[2]*M[5])<0?-1:1;
const K=p.colors,N=p.normals,U=p.uvs,OVER=.008,least=own?.3:.02,v=new Float64Array(9),found=[],lift=d=>d>=.018?d:.018-.01*(1-Math.exp((d-.018)/.08));
const point=q=>{const a=new Float64Array(11),x=P[q*3],y=P[q*3+1],z=P[q*3+2];if(own){a[0]=M[0]*x+M[4]*y+M[8]*z+M[12];a[1]=M[1]*x+M[5]*y+M[9]*z+M[13];a[2]=M[2]*x+M[6]*y+M[10]*z+M[14]}else a[0]=x,a[1]=y,a[2]=z;if(N)a[3]=N[q*3],a[4]=N[q*3+1],a[5]=N[q*3+2];if(K)a[6]=K[q*3],a[7]=K[q*3+1],a[8]=K[q*3+2];if(U)a[9]=U[q*2],a[10]=U[q*2+1];return a};
for(let t=0;t+2<n;t+=3){for(let c=0;c<3;c++){const q=(I?I[t+c]:t+c)*3,x=P[q],y=P[q+1],z=P[q+2];if(own){v[c*3]=M[0]*x+M[4]*y+M[8]*z+M[12];v[c*3+1]=M[1]*x+M[5]*y+M[9]*z+M[13];v[c*3+2]=M[2]*x+M[6]*y+M[10]*z+M[14]}else v[c*3]=x,v[c*3+1]=y,v[c*3+2]=z}
const ux=v[3]-v[0],uy=v[4]-v[1],uz=v[5]-v[2],wx=v[6]-v[0],wy=v[7]-v[1],wz=v[8]-v[2],up=(uz*wx-ux*wz)*sg;if((p.doubleSide?Math.abs(up):up)<least)continue;const nx=uy*wz-uz*wy,nz=ux*wy-uy*wx;if(nx*nx+nz*nz>.12*up*up)continue;
const d=v[1]-hf.yAt(v[0],v[2]);if(!(d<1&&d>-1))continue;const e=v[4]-hf.yAt(v[3],v[5]),f=v[7]-hf.yAt(v[6],v[8]),low=Math.min(d,e,f),wide=Math.max(Math.abs(ux),Math.abs(uz),Math.abs(wx),Math.abs(wz),Math.abs(ux-wx),Math.abs(uz-wz));if(low>(wide>1.2?.5:OVER)||low<-.45)continue;
const at=[];let lo=9,hi=-9;@CUT(hf,point(I?I[t]:t),point(I?I[t+1]:t+1),point(I?I[t+2]:t+2),(a,b,c)=>{for(const q of[a,b,c]){const g=hf.yAt(q[0],q[2]),h=q[1]-g;if(h<lo)lo=h;if(h>hi)hi=h;const r=Float64Array.from(q);r[1]=g+lift(h);at.push(r)}});if(lo>=OVER||lo<-.45||hi<-.15)continue;found.push({t,hi,at,on:hi>=0})}
if(!found.length)return p;const seen=new Set,key=a=>Math.round(a[0]*50)+","+Math.round(a[2]*50),mark=q=>{for(const a of q.at)seen.add(key(a))};for(const q of found)q.on&&mark(q);for(let more=!0;more;){more=!1;for(const q of found)!q.on&&q.at.some(a=>seen.has(key(a)))&&(q.on=more=!0,mark(q))}
const list=found.filter(q=>q.on);if(!list.length)return p;const gone=new Set(list.map(q=>q.t)),keep=n-n%3-gone.size*3,base=I?P.length/3:keep,size=base+list.reduce((s,q)=>s+q.at.length,0),mk=w=>new Float32Array(size*w),out={positions:mk(3),normals:N&&mk(3),colors:K&&mk(3),uvs:U&&mk(2)};
const from=[[P,out.positions,3],[N,out.normals,3],[K,out.colors,3],[U,out.uvs,2]].filter(q=>q[0]);let o=0;const idx=I&&[];if(I){for(const[a,b]of from)b.set(a);for(let t=0;t+2<n;t+=3)gone.has(t)||idx.push(I[t],I[t+1],I[t+2]);o=base}else for(let t=0;t+2<n;t+=3){if(gone.has(t))continue;for(const[a,b,w]of from)for(let i=0;i<w*3;i++)b[o*w+i]=a[t*w+i];o+=3}
const back=own?new @MAT().fromArray(Array.from(M)).invert().elements:null;for(const q of list)for(const a of q.at){const[x,y,z]=a;out.positions[o*3]=back?back[0]*x+back[4]*y+back[8]*z+back[12]:x;out.positions[o*3+1]=back?back[1]*x+back[5]*y+back[9]*z+back[13]:y;out.positions[o*3+2]=back?back[2]*x+back[6]*y+back[10]*z+back[14]:z;if(N)for(let i=0;i<3;i++)out.normals[o*3+i]=a[3+i];if(K)for(let i=0;i<3;i++)out.colors[o*3+i]=a[6+i];if(U)out.uvs[o*2]=a[9],out.uvs[o*2+1]=a[10];idx&&idx.push(o);o++}
return{...p,...out,indices:idx||void 0}}"""


def apply_settle(b):
    """Inverloch's: no grass coming up through paving. A drive, a yard or a patio is laid flat, or from corner to corner, and the ground bulges up through the
    middle of it: a jagged patch of lawn in the concrete (Ash, 23 December 2026, with a picture of A'Beckett Street: "look around inverloch for random artifacts like this
    one"). Every part addParts is given goes through anSettle, on whatever ground this model has (Low and Medium's is coarser than High's). Where the ground
    comes up through something flat, that triangle is cut along the ground's own folds and lifted to just over it. What's clear of the ground isn't touched,
    nor what's 45 cm or more under it, nor what's buried and joins on to nothing you can see. Two things one over the other stay that way round.
    A part with an onMesh isn't (the kerbs' and the driveways' pictures are worked out point by point)."""
    if SETTLE_MARK in b:
        return b
    r = re.compile(r"function ([\w$]+)\(([\w$]+),([\w$]+)\)\{const ([\w$]+)=\3\.positions,[^{}]{0,200}?([\w$]+)=new ([\w$]+)\(\)\.fromArray\(Array\.from\(\3\.matrix\)\)")
    m = r.findall(b)
    if len(m) != 1:
        raise SystemExit("Can't find what lays a part on the ground (%d matches)." % len(m))
    lay, mat = m[0][0], m[0][5]
    q = r.search(b)
    cut = re.findall(r";([\w$]+)\(%s,[\w$]+,[\w$]+,[\w$]+,[\w$]+\)\}return\{positions:new Float32Array" % re.escape(m[0][1]), b[q.start():q.start() + 1500])
    if len(cut) != 1:
        raise SystemExit("Can't find what cuts a triangle along the ground (%d matches)." % len(cut))
    use = re.compile(r"([\w$]+)\.onGround\?\{\.\.\.\1,\.\.\.%s\(this\.hf,\1\),indices:void 0\}:\1," % re.escape(lay))
    if len(use.findall(b)) != 1:
        raise SystemExit("Can't find where addParts lays a part on the ground (%d matches)." % len(use.findall(b)))
    b = use.sub(lambda k: k.group(0)[:-1 - len(k.group(1))] + "anSettle(this.hf,%s)," % k.group(1), b, count=1)
    return b[:q.start()] + SETTLE.replace("@CUT", cut[0]).replace("@MAT", mat) + b[q.start():]


DECK_MARK = "/*anDecks1*/"


def apply_decks(b):
    """Inverloch's: a house's verandah floor clear of the ground. It was level with the ground under the middle of the house, so on a slope half of it was under
    the lawn, cut off on a slant (about 450 houses). It goes up to the highest ground under it now; where that's more than 70 cm it's left out, and the lawn
    runs up to the wall."""
    if DECK_MARK in b:
        return b
    # the houses made up for the empty lots, then the ones with a front designed for them, which aren't given the ground: it's handed on
    a = re.compile(r"([\w$]+)\.box\(-([\w$]+),-\.12,([\w$]+),\2,\.02,\3\+([\w$]+),([\w$]+)\),")
    c = re.compile(r"([\w$]+)\.box\(([\w$]+)-([\w$]+),-\.12,([\w$]+),\2\+\3,\.02,\4\+([\w$]+),([\w$]+)\),")
    if len(a.findall(b)) != 1 or len(c.findall(b)) != 1:
        raise SystemExit("Can't find the verandahs' floors (%d and %d matches)." % (len(a.findall(b)), len(c.findall(b))))
    fn = lambda at: [k for k in re.finditer(r"function ([\w$]+)\(([\w$,\[\]]+)\)\{", b[:at])][-1]
    m = a.search(b); f = fn(m.start()); args = f.group(2).split(",")
    b = b[:m.start()] + "anDeck(%s,%s,-%s,%s,%s,%s+%s,%s)," % (args[0], args[1], m.group(2), m.group(2), m.group(3), m.group(3), m.group(4), m.group(5)) + b[m.end():]
    m = c.search(b); f = fn(m.start()); name, args = f.group(1), f.group(2)
    build = args.split(",")[0]
    b = b[:m.start()] + "anDeck(%s,$hf,%s-%s,%s+%s,%s,%s+%s,%s)," % (build, m.group(2), m.group(3), m.group(2), m.group(3), m.group(4), m.group(4), m.group(5), m.group(6)) + b[m.end():]
    call = re.compile(r"function ([\w$]+)\(([\w$]+),([\w$]+),([\w$,]+)\)\{(?:(?!function ).)*?[^\w$]%s\((?:[^()]|\([^()]*\))*\)" % re.escape(name), re.S)
    calls = [k for k in re.finditer(r"(?<![\w$])(?<!function )%s\(" % re.escape(name), b)]
    if len(calls) != 1:
        raise SystemExit("Can't find where the designed houses are built (%d matches)." % len(calls))
    outer = fn(calls[0].start()); hf = outer.group(2).split(",")[1]
    i, deep = calls[0].end(), 1
    while deep:
        deep += {"(": 1, ")": -1}.get(b[i], 0); i += 1
    b = b[:i - 1] + "," + hf + b[i - 1:]
    head = "function %s(%s){" % (name, args)
    if b.count(head) != 1:
        raise SystemExit("Can't find the designed houses' builder (%d matches)." % b.count(head))
    b = b.replace(head, "function %s(%s,$hf){" % (name, args), 1)
    deck = DECK_MARK + "function anDeck(b,hf,x0,x1,z0,z1,tone){let hi=-9;const n=Math.ceil((x1-x0)/.5);for(let i=0;i<=n;i++)for(let j=0;j<=4;j++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*j/4;hi=Math.max(hi,hf.yAt(b.wx(x,z),b.wz(x,z))-b.oy)}if(hi>.67)return;b.box(x0,-.12,z0,x1,Math.max(.02,hi+.04),z1,tone)}"
    at = b.index(head[:-2] + ",$hf){")
    return b[:at] + deck + b[at:]


def apply_fine_ground(b):
    """Inverloch's: the ground at High's detail (10 m, not 20) at any level, where the app says so (globalThis.anFineGround, read as the model is made). On a
    computer the town opens at Low and swaps to High, and everything the app has laid (kerbs, driveways, yards, houses) goes across as it was laid on Low's
    ground: up to 30 cm into High's, or over it. With one ground from the start it fits (Ash, 23 December 2026: "look around inverloch for random artifacts")."""
    if "globalThis.anFineGround" in b:
        return b
    r = re.compile(r"(\(this\.drivingAA=new [\w$]+\([\w$]+\)\);let ([\w$]+)=)([\w$]+\[this\.quality\]);")
    if len(r.findall(b)) != 1:
        raise SystemExit("Can't find where the model picks its detail (%d matches)." % len(r.findall(b)))
    return r.sub(lambda q: "%sglobalThis.anFineGround?{...%s,step:1}:%s;" % (q.group(1), q.group(3), q.group(3)), b, count=1)


def apply_field_lines(b):
    """Inverloch's: the lines on the sports grounds (and what else the landmarks paint on the ground) clear of it, by the same anSettle: some went in under the grass
    and came out again, so they stopped short in a point."""
    if "anSettleBuilt(" in b:
        return b
    r = re.compile(r"(const ([\w$]+)=)([\w$]+)(\.build\(\);\2\.deleteAttribute\(\"glow\"\);const [\w$]+=new [\w$]+\(\2,[\w$]+\(new [\w$]+\(\{vertexColors:!0,side:[\w$]+,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-8\}\)\)\))")
    if len(r.findall(b)) != 1:
        raise SystemExit("Can't find the landmarks' painted lines (%d matches)." % len(r.findall(b)))
    m = r.search(b)
    hf = re.findall(r"const\{town:[\w$]+,hf:([\w$]+),footprints:", b[:m.start()])
    if not hf:
        raise SystemExit("Can't find the ground the landmarks stand on.")
    b = b[:m.start()] + "anSettleBuilt(%s,%s);" % (hf[-1], m.group(3)) + b[m.start():]
    at = b.index(SETTLE_MARK)
    return b[:at] + "function anSettleBuilt(hf,b){const q=anSettle(hf,{positions:b.pos,normals:b.nor,colors:b.col,doubleSide:!0});if(q.positions!==b.pos){b.pos=Array.from(q.positions),b.nor=Array.from(q.normals),b.col=Array.from(q.colors),b.glo=new Array(b.pos.length/3).fill(0)}}" + b[at:]


def apply(b):
    if MARK in b:
        return b
    c = classes(b)
    start = b.find("addParts(t){const e=new ")
    if start < 0 or b.count("addParts(t){const e=new ") != 1:
        raise SystemExit("Can't find the model's addParts method (once).")
    # setMatrix in addParts' handle: mark the part as moved where its matrix is set
    sm = re.compile(r"(setMatrix:\(([\w$]+),([\w$]+)\)=>\{const ([\w$]+)=[\w$]+\[\2\];[^{}]*?\()(\4\.matrix\.fromArray\()")
    m = sm.search(b, start)
    if not m or m.start() - start > 4000:
        raise SystemExit("Can't find setMatrix in addParts' handle.")
    b = b[:m.start()] + m.group(1) + "this.lgMoved(%s,%s)," % (m.group(4), m.group(3)) + m.group(5) + b[m.end():]
    # the methods, before addParts
    methods = METHODS
    for k, v in c.items():
        methods = methods.replace("{" + k + "}", v)
    b = b[:start] + methods + b[start:]
    # the handle Explore holds
    ad = re.compile(r"addParts:([\w$]+)=>([\w$]+)\.addParts\(\1\),")
    found = ad.findall(b)
    if len(found) != 1:
        raise SystemExit("Can't find the model handle's addParts (%d matches)." % len(found))
    a, o = found[0]
    b = ad.sub(lambda q: "setPoints:%s=>%s.setPoints(%s),setCut:%s=>%s.setCut(%s)," % (a, o, a, a, o, a) + q.group(0), b, count=1)
    return b


def main():
    missing = []
    for path in bundles():
        b = path.read_text(encoding="utf8")
        out = apply(b)
        if "inverloch" in path.name:
            out = apply_field_lines(apply_fine_ground(apply_decks(apply_settle(apply_roof_units(apply_no_posts(apply_own_ramp(apply_park_flat(apply_own_club(apply_own_islands(apply_bits(apply_corner_posts(apply_windows(apply_awnings(apply_lane_under(apply_no_dash(apply_street_ends(apply_no_cracks(apply_street_index(apply_unplaced(apply_cars_near(apply_insides(apply_no_people(apply_part_hook(apply_grass_low(apply_poles(apply_bare(out)))))))))))))))))))))))))))
        name = path.relative_to(ROOT)
        if "--check" in sys.argv:
            print("%s %s the LiDAR patch." % (name, "holds" if out == b else "lacks"))
            if out != b:
                missing.append(name)
            continue
        if out == b:
            print("%s already holds the LiDAR patch." % name)
            continue
        path.write_text(out, encoding="utf8")
        print("%s: %d -> %d bytes" % (name, len(b), len(out)))
    if missing:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
