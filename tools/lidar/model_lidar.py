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
import base64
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
    "this.renderer.localClippingEnabled=!0;const L=this.life,K=new Set([].concat(this.carMat||[],L&&L.carMat||[],L&&L.carMatI||[],L&&L.carMatC||[],L&&L.carGlass||[])),V=/car|traffic|vehicle/;"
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


GIVE_MARK = "/*anNoGiveWay1*/"


def apply_no_give_way(b):
    """Inverloch's: the broken give way line at the end of a street is left out where the app says its own line takes its place (globalThis.anNoDash(x, z) with
    the street's end: A'Beckett Street's stop line, town3d/inverloch-junction.mjs)."""
    if GIVE_MARK in b:
        return b
    r = re.compile(r"(for\(const ([\w$]+) of [\w$]+\)\{if\(\2\.name!==[\w$]+\)continue;)(const [\w$]+=[\w$]+\.length;if\(Math\.hypot\([\w$]+\[0\]/10-\2\.end\[0\])")
    if len(r.findall(b)) != 1:
        raise SystemExit("Can't find where the give way lines are looked up (%d matches)." % len(r.findall(b)))
    return r.sub(lambda q: "%s%sif(globalThis.anNoDash?.(%s.end[0],%s.end[1]))continue;%s" % (q.group(1), GIVE_MARK, q.group(2), q.group(2), q.group(3)), b, count=1)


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


GARDENS_MARK = "/*anOwnGardens1*/"


def apply_own_gardens(b):
    """Inverloch's: the five islands at the Esplanade Hotel's junction are left out where the app has its own (the same globalThis.anOwnIslands, asked with the
    first point of each one's kerb): the one in front of the bakery was half as long as it is and grey (Ash, 23 December 2026: "Fix this road")."""
    if GARDENS_MARK in b:
        return b
    r = re.compile(r"(for\(const ([\w$]+) of [\w$]+\)\{)(const [\w$]+=[\w$]+\(\2\.kerb\),)")
    if len(r.findall(b)) != 1:
        raise SystemExit("Can't find where the hotel junction's islands are drawn (%d matches)." % len(r.findall(b)))
    return r.sub(lambda q: "%s%sif(globalThis.anOwnIslands?.(%s.kerb[0],%s.kerb[1]))continue;%s" % (q.group(1), GARDENS_MARK, q.group(2), q.group(2), q.group(3)), b, count=1)


def apply_corner_posts(b):
    """Inverloch's: no posts from the model at the corner of A'Beckett and Williams Streets (Stockdale & Leggo, A Slice of Paradise). app.html hangs its own
    verandah there, level since 23 December 2026, and stands it on its own posts at its front edge. The hotel across the street keeps the model's."""
    if CORNER_MARK in b:
        return b
    r = re.compile(r"(const ([\w$]+)=Math\.hypot\(([\w$]+)\+114\.8,([\w$]+)\+309\.2\)<2\|\|(Math\.hypot\(\3\+75\.86,\4\+364\.66\)<2);.{0,400}?const ([\w$]+)=)(Math\.max\(1,Math\.round\(([\w$]+)\.length/4\.5\)\))(;for\(let ([\w$]+)=0;\10<=\6;)", re.S)
    if len(r.findall(b)) != 1:
        raise SystemExit("Can't find the posts at the corner of A'Beckett Street (%d matches)." % len(r.findall(b)))
    return r.sub(lambda q: CORNER_MARK + q.group(1) + q.group(5) + "?-1:" + q.group(7) + q.group(9), b, count=1)


def apply_corner_middle(b):
    """Inverloch's: that building is known by its middle, and it's 4 m shorter at the bakery's end since 23 December 2026 (town.json), so its middle has moved.
    It moved again on 24 December 2026, when the corner was cut back for the bakery's way in (more points on that side). Run after apply_corner_posts, which
    looks for it where it was."""
    return re.sub(r"\(([\w$]+)\+(?:75\.86|76\.31),([\w$]+)\+(?:364\.66|362\.61)\)<2", r"(\1+72.3,\2+364.03)<2", b)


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


LIMBS_MARK = "/*anLimbs1*/"


def apply_limbs(b):
    """Inverloch's: its own people have arms and legs. Each was a cone for the legs, a drum for the body and a ball for the head (Ash, 23 December 2026: "can
    you add arms and legs to the people. some missing legs"). Two more sets of copies, a pair of legs and a pair of arms each, swinging as they walk; the
    ones standing about stand still."""
    if LIMBS_MARK in b:
        return b
    swaps = [
        ("S.cyl(0,0,0,.17,.22,.85,5,P(2765632)),S.cyl(0,.85,0,.24,.2,.6,5,P(16777215),P(16777215));const T=new ae;T.blob(0,1.6,0,.14,.15,.14,5,3,P(14264711));",
         LIMBS_MARK + "S.box(-.18,.84,-.105,.18,.93,.105,P(2765632)),S.box(-.2,.92,-.12,.2,1.44,.12,P(16777215)),S.box(-.31,1.17,-.075,-.195,1.42,.075,P(16777215)),S.box(.195,1.17,-.075,.31,1.42,.075,P(16777215));"
         "const T=new ae;T.box(-.055,1.42,-.055,.055,1.5,.055,P(14264711)),T.blob(0,1.6,.01,.115,.145,.125,7,4,P(14264711)),T.blob(0,1.665,-.025,.128,.1,.128,7,3,P(5914160));"
         "const anL=new ae;anL.box(-.08,-.8,-.09,.08,.02,.09,P(16777215)),anL.box(-.08,-.86,-.095,.08,-.79,.15,P(2565927));const anA=new ae;anA.box(-.045,-.64,-.045,.045,-.06,.045,P(14264711));"),
        ("R=new je(C(T.build()),E,w),", "R=new je(C(T.build()),E,w),anLg=new je(C(anL.build()),E,w*2),anAm=new je(C(anA.build()),E,w*2),anM=new $t,anN=new $t,"),
        ("U=[16777215,15255976,12159590,9068354];for(", "U=[16777215,15255976,12159590,9068354];this.anLimbs=(o,m,s)=>{for(let q=-1,k=0;q<2;q+=2,k++)anM.makeRotationX(q*s).setPosition(q*.1,.86,0),anLg.setMatrixAt(o*2+k,anN.multiplyMatrices(m,anM)),"
         "anM.makeRotationX(-q*s).setPosition(q*.253,1.38,0),anAm.setMatrixAt(o*2+k,anN.multiplyMatrices(m,anM));anLg.instanceMatrix.needsUpdate=anAm.instanceMatrix.needsUpdate=!0};for("),
        ("R.setColorAt(B,A.set(U[Math.floor(a()*U.length)]))}N.computeBoundingSphere(),R.computeBoundingSphere(),this.group.add(N,R);",
         "R.setColorAt(B,A.set(U[Math.floor(a()*U.length)])),anAm.setColorAt(B*2,A),anAm.setColorAt(B*2+1,A),A.set([2765632,3817803,6968153,4871020,2236962,9075316][B*7%6]),anLg.setColorAt(B*2,A),anLg.setColorAt(B*2+1,A),this.anLimbs(B,this.tmpM,0)}"
         "N.computeBoundingSphere(),R.computeBoundingSphere(),anLg.computeBoundingSphere(),anAm.computeBoundingSphere(),this.group.add(N,R,anLg,anAm);"),
        ("for(const J of[N,R])J.boundingSphere", "for(const J of[N,R,anLg,anAm])J.boundingSphere"),
        ("n.heads.setMatrixAt(o,this.tmpM)}", "n.heads.setMatrixAt(o,this.tmpM),this.anLimbs(o,this.tmpM,Math.sin(e*n.speed[o]*4.5+o)*.4)}"),
    ]
    for was, now in swaps:
        if b.count(was) != 1:
            raise SystemExit("Can't find the model's people (%d matches of %s)." % (b.count(was), was[:60]))
        b = b.replace(was, now)
    return b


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


BEACH_MARK = "/*anOwnBeach1*/"


def apply_own_beach(b):
    """Inverloch's surf beach: where the app has its own day at the beach (globalThis.anOwnBeach: town3d/inverloch-beach-day.mjs), the model leaves out its
    two still flags, its tent, its red boat and its boards, and the plain umbrellas on this beach. Its own people there have bare legs, and don't walk in
    among the towels (`near`). Nothing else it places moves: the dice are thrown just as often."""
    if BEACH_MARK in b:
        return b
    for was, to in [
        (r"(i\.frame\([\w$]+,t\.yAt\([\w$]+,[\w$]+\),[\w$]+,[\w$]+\);)(for\(const ([\w$]+) of\[-1,1\]\)\{const ([\w$]+)=\3\*32,.{0,1300}?P\(3116992\)\);)(return i\.frame\(\),\{beach:)",
         lambda q: q.group(1) + BEACH_MARK + "if(!globalThis.anOwnBeach){" + q.group(2) + "}" + q.group(5)),
        (r"(u\.push\(\(([\w$]+),([\w$]+)\)=>\{const ([\w$]+)=e\.metresAt\(\2,\3\);return )(\4>=[\w$]+&&\4<=[\w$]+&&f\(\2,\3\))\}",
         lambda q: "%s%s&&!globalThis.anOwnBeach?.near(%s,%s)}" % (q.group(1), q.group(5), q.group(2), q.group(3))),
        (r"globalThis\.anNoPeople\?\.\((c\[[\w$]+\*3\]),(c\[[\w$]+\*3\+2\])\)\?",
         lambda q: "globalThis.anNoPeople?.(%s,%s)||globalThis.anOwnBeach?.on(%s,%s)?" % (q.group(1), q.group(2), q.group(1), q.group(2))),
        (r"(A\.set\(\[2765632,3817803,6968153,4871020,2236962,9075316\]\[([\w$]+)\*7%6\]\))",
         lambda q: "globalThis.anOwnBeach?.on(l[%s*3],l[%s*3+2])?A.multiply(new A.constructor(14264711)):%s" % (q.group(2), q.group(2), q.group(1))),
    ]:
        r = re.compile(was, re.S)
        if len(r.findall(b)) != 1:
            raise SystemExit("Can't find the surf beach's things (%d matches): %s" % (len(r.findall(b)), was[:60]))
        b = r.sub(to, b, count=1)
    return b


WIDER_MARK = "/*anWider1*/"

# what the wider ground needs, in the model and in its worker both: joining the two lists of the town, and the cliffs' finer ground
WIDER_JS = (WIDER_MARK +
    "function anMerge(t,w){const N=t.names.length,I=new Map(t.names.map((n,i)=>[n,i])),id=n=>{if(n==null)return-1;let i=I.get(n);i===void 0&&(i=t.names.length,t.names.push(n),I.set(n,i));return i};"
    "for(const[x,z,p]of w.join||[]){const r=t.roads.find(q=>{const f=q[5],l=f.length;return Math.hypot(f[0]-x,f[1]-z)<30||Math.hypot(f[l-2]-x,f[l-1]-z)<30});if(!r)continue;const f=r[5];"
    "if(Math.hypot(f[f.length-2]-x,f[f.length-1]-z)<30)f.push(...p);else{const q=[];for(let i=p.length-2;i>=0;i-=2)q.push(p[i],p[i+1]);f.unshift(...q)}}"
    "for(const r of w.roads||[])t.roads.push([r[0],r[1],r[2],r[3],id(r[4]),r[5]]);t.buildings.push(...w.buildings||[]);"
    "for(const k of[\"houses\",\"cabins\",\"cars\",\"trees\"])w[k]&&(t[k]=[t[k],w[k]]);"
    "t.meta={...t.meta,...w.meta,sources:t.meta.sources+\" \"+w.meta.sources,fine:w.fine};return t}"
    # the town's own heights, set into the wider ground's (which has nothing where they go), so town3d/height.png is the only copy of them
    "function anSet(a,b){const c=Math.min(a.channels,b.channels),n=b.channels,m=a.channels,x0=b.width-a.width;for(let j=0;j<a.height;j++)for(let i=0;i<a.width;i++){const p=(j*a.width+i)*m,q=(j*b.width+i+x0)*n;for(let k=0;k<c;k++)b.data[q+k]=a.data[p+k]}return b}"
    # the cliffs: points in steps of a centimetre from the one before, and how much of each to take (none at the rim, where it meets the ground round it)
    "function anFine(h,m,s){const raw=q=>{const a=atob(q),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u};"
    "return(m.fine||[]).map(q=>{const[a,b,c,d]=q.c,k=q.k,v=new Int16Array(raw(q.h).buffer),w=raw(q.w),nx=(b-a)*k+1,nz=(d-c)*k+1,dx=h.cellX/k,dz=h.cellZ/k,"
    "x0=h.xMin+a*h.cellX,z0=h.zMin+c*h.cellZ,y=new Float32Array(nx*nz);let e=0;"
    "for(let j=0,n=0;j<nz;j++)for(let i=0;i<nx;i++,n++){e=e+v[n]<<16>>16;const g=h.baseYAt(x0+i*dx,z0+j*dz);y[n]=g+(e/100*1.5-g)*Math.min(1,w[n]/3)}"
    "return{i0:a/s,i1:b/s,j0:c/s,j1:d/s,xMin:x0,zMin:z0,xMax:x0+(nx-1)*dx,zMax:z0+(nz-1)*dz,nx,nz,dx,dz,y,anFine:1}})}"
    # which ground picture a tile is under (0 the first one, 1 the west's, 2 the south's), where it lies, and where the tiles change over
    "function anUnder(g,h,x,z){const m=h.an;if(!m||!m.core)return 0;if(g!==h)return g.xMax<-m.core[0]/2+20?1:0;const s=Math.round(h.dx/h.cellX);return x<m.breaks[0]/s?1:z>=m.breaks[1]/s?2:0}"
    "function anRect(h,k){const m=h.an;if(!m||!m.core)return[h.anOx-h.sizeX/2,h.sizeX,h.anOz-h.sizeZ/2,h.sizeZ];if(!k)return[-m.core[0]/2,m.core[0],-m.core[1]/2,m.core[1]];const p=m.pictures[k-1];return[p.x0,p.x1-p.x0,p.z0,p.z1-p.z0]}"
    "function anStop(g,h,a,q){const m=h.an;if(g!==h||!m||!m.core)return 1/0;const s=Math.round(h.dx/h.cellX),b=m.breaks[q]/s;return a<b?b:1/0}")

ROCK_GLSL = """
          if (uCoast > 0.5) {
            // the bare cliffs of the Bunurong coast: golden sandstone and mudstone in beds, wherever the ground stands steep above the beach,
            // with scrub hanging on where it's less sheer (what the picture has there)
            vec3 gn = inverseTransformDirection(normalize(vNormal), viewMatrix);
            float ahd = vWPos.y / 1.5, patchy = invNoise(vWPos.xz * 0.11 + 5.0) * 0.6 + invNoise(vec2(vWPos.x + vWPos.z, vWPos.y) * 0.23) * 0.4;
            float rock = (1.0 - smoothstep(0.50, 0.70, abs(gn.y) + (patchy - 0.5) * 0.42 * smoothstep(3.0, 9.0, ahd))) * smoothstep(0.5, 1.7, ahd);
            if (rock > 0.0) {
              float bed = ahd + (invNoise(vWPos.xz * 0.045) - 0.5) * 2.4 + dot(vWPos.xz, vec2(0.018, -0.011));
              float beds = invNoise(vec2(bed * 0.55, 3.0)), thin = invNoise(vec2(bed * 3.1, 9.0)) * 0.5 + invNoise(vec2(vWPos.x - vWPos.z, bed * 2.0) * 0.33) * 0.5;
              vec3 rc = mix(vec3(0.45, 0.295, 0.145), vec3(0.70, 0.54, 0.315), smoothstep(0.2, 0.8, beds)) * (0.84 + 0.3 * thin);
              float worn = invNoise(vec2(dot(vWPos.xz, vec2(0.71, 0.70)) * 0.42, ahd * 0.16)) * 0.6 + invNoise(vec2(dot(vWPos.xz, vec2(-0.70, 0.71)) * 0.95, ahd * 0.5)) * 0.4;
              rc *= 0.70 + 0.5 * smoothstep(0.2, 0.62, worn);
              rc = mix(rc, vec3(0.13, 0.095, 0.065), (1.0 - smoothstep(0.7, 2.6, ahd)) * 0.7);  // (dark and wet at the foot)
              diffuseColor.rgb = mix(diffuseColor.rgb, rc, rock * 0.94);
            }
          }
"""


def apply_wider(b):
    """Inverloch's: the ground carries on west past the RACV resort, The Caves and Eagles Nest to Shack Bay, and south a little, from town3d/wider/
    (tools/inverloch/wider/build.py), where the app names it (assets.wider, assets.wings). Ash, 23 December 2026: "make the inverloch model slight
    bigger, as in cover a bit more of inverloch, it should cover a bit past eagles nest, rscv, and the caves and a little bit past it".
    The town's own points, streets and pictures stay as they are: the ground grid is longer, off centre, and the new part has pictures of its own."""
    if WIDER_MARK in b:
        return b
    v = r"([\w$]+)"

    def swap(text, pattern, to, what, flags=0):
        r = re.compile(pattern, flags)
        n = len(r.findall(text))
        if n != 1:
            raise SystemExit("Can't find %s for the wider ground (%d matches)." % (what, n))
        return r.sub(to, text, count=1)

    def both(t, where):
        """The parts the model and its worker each have a copy of."""
        # the height grid: moved off centre
        t = swap(t, r"(constructor\((?:[\w$]+,){8}[\w$]+=\[\])\)\{(" + v + r"\(this,\"nx\"\);)", r"\1,anW){\2", where + "'s height grid")
        t = swap(t, r"(this\.cellX=" + v + r"/" + v + r",this\.cellZ=" + v + r"/" + v + r",)", r"\1this.anOx=anW?anW[0]:0,this.anOz=anW?anW[1]:0,", where + "'s cells")
        t = swap(t, r"this\.xMin=-" + v + r"/2\+this\.cellX/2,this\.zMin=-" + v + r"/2\+this\.cellZ/2,", r"this.xMin=this.anOx-\1/2+this.cellX/2,this.zMin=this.anOz-\2/2+this.cellZ/2,", where + "'s corner")
        t = swap(t, r"=\(" + v + r"\+this\.sizeX/2\)/this\.cellX-\.5," + v + r"=\(" + v + r"\+this\.sizeZ/2\)/this\.cellZ-\.5", r"=(\1-this.anOx+this.sizeX/2)/this.cellX-.5,\2=(\3-this.anOz+this.sizeZ/2)/this.cellZ-.5", where + "'s reading of heights")
        # the ground's tiles: each under one picture, and the cliffs' light worked out right across their blocks
        m = re.search(r"function " + v + r"\(" + v + "," + v + "," + v + "," + v + "," + v + r"\)\{const\{nx:" + v + ",nz:" + v + r"\}=\2," + v + r"=Math\.min\(" + v + r"\+1,\7-\3\)," + v + r"=Math\.min\(\10\+1,\8-\4\),", t)
        if not m:
            raise SystemExit("Can't find %s's ground tiles for the wider ground." % where)
        f, g, x, z, h, holes, nx, nz, w, cells, d = m.groups()
        head = (f"function {f}({g},{x},{z},{h},{holes}){{const{{nx:{nx},nz:{nz}}}={g},anK=anUnder({g},{h},{x},{z}),anR=anRect({h},anK),"
                f"{w}=Math.min({cells}+1,{nx}-{x},anStop({g},{h},{x},0)-{x}+1),{d}=Math.min({cells}+1,{nz}-{z},anStop({g},{h},{z},1)-{z}+1),")
        e = t.index("return{pos:", m.end())
        body = t[m.end():e]
        q = re.compile(r"\[(" + v + r"\*2)\]=\(" + v + r"\+" + re.escape(h) + r"\.sizeX/2\)/" + re.escape(h) + r"\.sizeX,(" + v + r")\[\1\+1\]=1-\(" + v + r"\+" + re.escape(h) + r"\.sizeZ/2\)/" + re.escape(h) + r"\.sizeZ;")
        k = q.search(body)
        if not k:
            raise SystemExit("Can't find %s's ground picture corners for the wider ground." % where)
        gx, gz = k.group(3), k.group(6)
        body = q.sub(lambda c: f"[{c.group(1)}]=({gx}-anR[0])/anR[1],{c.group(4)}[{c.group(1)}+1]=1-({gz}-anR[2])/anR[3];", body, count=1)
        n0 = len(body)
        body = re.sub(r"(,)" + v + r"=" + v + r"\?\(" + re.escape(h) + r"\.baseYAt\(" + v + r"\+" + re.escape(h) + r"\.dx,", lambda c: f",{c.group(2)}={g}.anFine?({h}.yAt({gx}+{g}.dx,{gz})-{h}.yAt({gx}-{g}.dx,{gz}))/(2*{g}.dx):{c.group(3)}?({h}.baseYAt({c.group(4)}+{h}.dx,", body, count=1)
        body = re.sub(r"(,)" + v + r"=" + v + r"\?\(" + re.escape(h) + r"\.baseYAt\(" + v + r"," + v + r"\+" + re.escape(h) + r"\.dz\)", lambda c: f",{c.group(2)}={g}.anFine?({h}.yAt({gx},{gz}+{g}.dz)-{h}.yAt({gx},{gz}-{g}.dz))/(2*{g}.dz):{c.group(3)}?({h}.baseYAt({c.group(4)},{c.group(5)}+{h}.dz)", body, count=1)
        if body.count(".anFine?") != 2 or len(body) <= n0:
            raise SystemExit("Can't find %s's slopes for the wider ground." % where)
        t = t[:m.start()] + WIDER_JS + head + body + "return{wing:anK,pos:" + t[e + len("return{pos:"):]
        t = swap(t, r"(for\(const " + v + r" of\[" + v + r",\.\.\.\3\.patches\]\)for\(let " + v + r"=0;\4<\2\.nz-1;)\4\+=" + v + r"\)for\(let " + v + r"=0;\6<\2\.nx-1;\6\+=\5\)",
                 r"\1\4=Math.min(\4+\5,anStop(\2,\3,\4,1)))for(let \6=0;\6<\2.nx-1;\6=Math.min(\6+\5,anStop(\2,\3,\6,0)))", where + "'s list of tiles")
        # the ground made ready: off centre, with the cliffs last
        t = swap(t, r"const " + v + r"=new " + v + r"\(" + v + r"," + v + r"," + v + r"\.grid\[0\],\5\.grid\[1\],\5\.size\[0\],\5\.size\[1\]," + v + r"\),(" + v + r"=" + v + r"\(\1," + v + r"\),)(" + v + r"=" + v + r"\(\1\),.{0,200}?=\[\.\.\." + v + r"&&!" + v + r"\?\[\12\]:\[\],\.\.\." + v + r")\]",
                 r"const \1=new \2(\3,\4,\5.grid[0],\5.grid[1],\5.size[0],\5.size[1],\6,void 0,void 0,\5.shift),anQ=(\1.an=\5,anFine(\1,\5,\6)),\7\11,...anQ]", where + "'s ground")
        # the town's lists: the wider ones joined on, and each packed list read in its two parts
        t = swap(t, r"async function " + v + r"\(" + v + r"," + v + r"," + v + r"\)\{const\[" + v + r"," + v + r"\](=await Promise\.all\(\[fetch\(\2\.town,.{0,500}?\.arrayBuffer\(\)\}\)\.then\()" + v + r"(\).{0,120}?\]\);)(if\(\4\.aborted\))",
                 r'async function \1(\2,\3,\4){const anG=(u,f)=>{const q=u?fetch(u,{signal:\4}).then(q=>{if(!q.ok)throw new Error("Could not load the town data");return f(q)}):null;q&&q.catch(()=>{});return q},'
                 r'anX=anG(\2.wider,q=>q.json()),anH=anG(\2.wider&&\2.widerHeight,q=>q.arrayBuffer().then(\8));let[\5,\6]\7\8\9anX&&(anMerge(\5,await anX),\6=anSet(\6,await anH));\10', where + "'s town", re.S)
        t = swap(t, r"function " + v + r"\(" + v + r"\)\{(const " + v + r"=atob\(\2\),)", r"function \1(\2){if(Array.isArray(\2)){const q=\2.map(\1),r=new Int16Array(q.reduce((n,p)=>n+p.length,0));let n=0;for(const p of q)r.set(p,n),n+=p.length;return r}\3", where + "'s packed lists")
        return t

    # the worker is packed into the model as text
    m = re.search(r'(const ' + v + r'=")([A-Za-z0-9+/=]{20000,})(")', b)
    if not m:
        raise SystemExit("Can't find the model's worker for the wider ground.")
    code = base64.b64decode(m.group(3)).decode("utf8")
    b = b[:m.start(3)] + base64.b64encode(both(code, "the worker").encode("utf8")).decode() + b[m.end(3):]
    b = both(b, "the model")
    # where the wider lists are, and the new ground's pictures, fetched with the first one (and given to the graphics card with it, not mid-game)
    b = swap(b, r"(\{town:new URL\(" + v + r"\.town,document\.baseURI\)\.href,)(height:)", r"\1wider:\2.wider?new URL(\2.wider,document.baseURI).href:void 0,widerHeight:\2.widerHeight?new URL(\2.widerHeight,document.baseURI).href:void 0,\3", "the model's addresses")
    b = swap(b, r":new " + v + r"\(\)\.loadAsync\(" + v + r"\.ground\)\)\.then\(", r":Promise.all([\2.ground,...\2.wings||[]].map((q,k)=>new \1().loadAsync(q).catch(e=>{if(!k)throw e;return null}))).then(q=>(q[0].anWings=q.slice(1),q[0]))).then(", "the ground picture")
    b = swap(b, r"(return " + v + r"\|\|\()(" + v + r")\.colorSpace=" + v + r",\3\.anisotropy=8,\3\.generateMipmaps=!0,\3\.minFilter=" + v + r"\)", r"\1[\3,...\3.anWings].forEach(q=>{q&&(q.colorSpace=\5,q.anisotropy=8,q.generateMipmaps=!0,q.minFilter=\6)}))", "the ground picture's settings")
    b = swap(b, r"(this\.hf=new " + v + r"\([^()]{0,200}?" + v + r"\.meta\.size\[1\],[\w$.]+,[\w$]+,[\w$]+)\)", r"\1,\3.meta.shift)", "the scene's ground")
    b = swap(b, r"this\.scene\.add\((" + v + r")\(" + v + r"," + v + r"," + v + r",this\.tide," + v + r"," + v + r"\)\);", r"\3.an=this.meta;this.scene.add(\1(\3,\4,\5,this.tide,\6,\7));for(const q of \5.anWings||[])q&&this.renderer.initTexture(q);", "the scene's ground tiles")
    # a coat for each picture: the same shader
    m = re.search(r"function " + v + r"\(" + v + r"," + v + r"," + v + r"," + v + r"," + v + r"," + v + r"=" + v + r"\(\)\)\{const " + v + r"=new " + v + r"\(\{map:\4,roughness:\.96,metalness:0\}\);", b)
    if not m:
        raise SystemExit("Can't find the ground's coat for the wider ground.")
    _, hf, tiles, ground, _, _, _, _, mat, cls = m.groups()
    e = b.index(f'{mat}.customProgramCacheKey=()=>"inverloch-terrain-8";', m.end())
    body = b[m.end():e]
    for a, z, what in ((f"uGround={{value:new ", None, "the ground's size"),):
        if body.count(a) != 1:
            raise SystemExit("Can't find %s for the wider ground." % what)
    body = re.sub(r"uGround=\{value:new " + v + r"\(" + re.escape(hf) + r"\.sizeX," + re.escape(hf) + r"\.sizeZ\)\}", r"uGround={value:new \1(anG[0],anG[1])}", body, count=1)
    body = re.sub(v + r"\.uniforms\.uOverOn=" + v + r"\.on,", r"\1.uniforms.uOverOn=anC?{value:0}:\2.on,\1.uniforms.uCoast={value:anC},", body, count=1)
    if "new " not in body or "anG[0]" not in body or "uCoast={value" not in body or body.count("uniform float uOverOn;") != 1 or body.count("          if (uOverOn > 0.0) {") != 1:
        raise SystemExit("Can't find the ground's settings for the wider ground.")
    body = body.replace("uniform float uOverOn;", "uniform float uOverOn;\nuniform float uCoast;").replace("          if (uOverOn > 0.0) {", ROCK_GLSL.lstrip("\n") + "          if (uOverOn > 0.0) {")
    t0 = b[e:]
    t0 = swap(t0, r'^(' + re.escape(mat) + r'\.customProgramCacheKey=\(\)=>"inverloch-terrain-8";)const ' + v + r"=new " + v + r";for\(const " + v + r" of " + re.escape(tiles) + r"\)\{const " + v + r"=new " + v + r"\(" + v + r"\(\4\)," + re.escape(mat) + r"\);",
              r"\1return " + mat + "}," + f"anD={hf}.an&&{hf}.an.core?{hf}.an:null,anM=[anMk({ground},anD?anD.core:[{hf}.sizeX,{hf}.sizeZ],0),...anD?anD.pictures.map((q,k)=>anMk({ground}.anWings&&{ground}.anWings[k]||null,[q.x1-q.x0,q.z1-q.z0],1)):[]];"
              + r"const \2=new \3;for(const \4 of " + tiles + r"){const \5=new \6(\7(\4),anM[\4.wing||0]);", "the ground tiles' coats")
    start = b[m.start():m.end()].replace(f"const {mat}=new {cls}({{map:{ground},roughness:.96,metalness:0}});", f"const anMk=(anT,anG,anC)=>{{const {mat}=new {cls}({{map:anT,roughness:.96,metalness:0}});anT||{mat}.color.set(0x7c8c52);")
    b = b[:m.start()] + start + body + t0
    # the sea over all of it
    b = swap(b, r"vec2 uv = \(vW\.xz \+ uSize \* 0\.5\) / uSize;", "vec2 uv = (vW.xz - uOff + uSize * 0.5) / uSize;", "the sea's depth")
    b = swap(b, r"uniform vec2 uSize;", "uniform vec2 uSize;\nuniform vec2 uOff;", "the sea's size")
    b = swap(b, r"uSize:\{value:new " + v + r"\(" + v + r"\.sizeX,\2\.sizeZ\)\}", r"uSize:{value:new \1(\2.sizeX,\2.sizeZ)},uOff:{value:new \1(\2.anOx,\2.anOz)}", "the sea's settings")
    # the new pictures belong to the first one: kept while a sharper model takes over, and let go with it
    b = swap(b, r"(for\(const " + v + r" of Object\.values\(" + v + r"\)\)\2 instanceof " + v + r"&&)(\2!==)", r"\1!(this.ground&&this.ground.texture.anWings||[]).includes(\2)&&\5", "what the model lets go of")
    b = swap(b, r"--this\.ground\.owners===0&&this\.ground\.texture\.dispose\(\)", "--this.ground.owners===0&&([this.ground.texture,...this.ground.texture.anWings||[]].forEach(q=>q&&q.dispose()))", "the ground picture's end")
    # and the places along it
    b = swap(b, r'(\{id:"strait",name:"Bass Strait",kind:"water",)', lambda c: "".join(
        '{id:"%s",name:"%s",kind:"nature",lat:%s,lon:%s,blurb:"%s",view:[%d,%d,%d],priority:%d,maxDist:%d,lift:%d},' % q for q in WIDER_PLACES) + c.group(1), "the list of places")
    return b


WIDER_PLACES = (
    ("caves", "The Caves", -38.66235, 145.68015, "Sandstone cliffs, sea caves and rock pools at low tide, off the Bunurong road.", 420, 60, 40, 4, 3600, 24),
    ("eagles", "Eagles Nest", -38.67090, 145.67145, "The rock stack on the Bunurong coast, near where Australia's first dinosaur bone was found in 1903.", 420, 60, 30, 2, 5200, 26),
    ("shack", "Shack Bay", -38.67189, 145.65864, "A small sandy bay under the cliffs, down a long flight of steps.", 420, 60, 30, 5, 3000, 24),
)


def apply_own_ramp(b):
    """Inverloch's: the model leaves out the boat ramp it draws at the yacht club, a slab straight out to sea, where the app has its own
    (globalThis.anOwnRamp: town3d/inverloch-yacht-club.mjs)."""
    if "globalThis.anOwnRamp" in b:
        return b
    was = "of[[-38.63595,145.73085]])"
    if b.count(was) != 1:
        raise SystemExit("Can't find the yacht club's ramp (%d matches)." % b.count(was))
    return b.replace(was, "of globalThis.anOwnRamp?[]:[[-38.63595,145.73085]])")


def apply_own_jetty(b):
    """Inverloch's: the model leaves out the brown jetty it draws beside the boat ramp, where the app has its own (globalThis.anOwnJetty:
    town3d/inverloch-jetty.mjs). It still works out where it is, for the people on it, the gulls and the boats."""
    if "globalThis.anOwnJetty" in b:
        return b
    was = "(h.jetty=x3(o,e,t.piers[0]))"
    if b.count(was) != 1:
        raise SystemExit("Can't find the timber jetty (%d matches)." % b.count(was))
    return b.replace(was, "(h.jetty=x3(globalThis.anOwnJetty?{frame(){},quad(){},box(){},cyl(){},blob(){},wx:()=>0,wz:()=>0}:o,e,t.piers[0]))")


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
    deck = DECK_MARK + "function anDeck(b,f,l,r,n,o,t){let h=-9;const c=Math.ceil((r-l)/.5);for(let i=0;i<=c;i++)for(let j=0;j<=4;j++){const x=l+(r-l)*i/c,z=n+(o-n)*j/4;h=Math.max(h,f.yAt(b.wx(x,z),b.wz(x,z))-(b.oy||0))}if(h>.67)return;b.box(l,-.12,n,r,Math.max(.02,h+.04),o,t)}"  # (one-letter names: tools/test-inverloch-sale-houses.mjs cuts it out of the bundle by its names)
    at = b.index(head[:-2] + ",$hf){")
    return b[:at] + deck + b[at:]


# (the finer ground's north edge is at z -254.35 on High. The shift faded out at -262, 8 m past it, so there was a step along the whole edge, 4 to 8 cm high and 230 m long: a dark line
# across the lawns and the Esplanade's bays. Medium and Low have the edge at -264.3, where there was nothing left of it)
GLADE_FADE, GLADE_FADE_WAS = "f((z+254.3)/18.3)", "f((z+262)/26)"


def apply_glade_bank(b):
    """Inverloch's: the 0.2 m contours the Glade's bank is shaped from sat about 8 m south-east of where they belong. Moved to match the Lions'
    drone photo as the stall finder's GPS survey places it (Ash, 23 December 2026: "Move things around accordingly"): the gap the Esplanade steps leave
    in them is on the steps, the wooden stairs' is on the wooden stairs, and the line round the Soundshell's pad goes round the Soundshell. A little
    more to the west than the south at the steps end, the other way at the stairs end, and nothing at the two ends of the bank, which run into the rest."""
    def moved(code):
        m = list(re.finditer(r"function \w+\((\w+)\)\{const (\w+)=(\w+),(\w+)=Math\.floor\(\2\.length/4\)", code))
        if len(m) != 1:
            raise SystemExit("Can't find the Glade's contours (%d matches)." % len(m))
        ground, t, points, e = m[0].groups()
        end = code.index("return{i0:", m[0].end())
        body = code[m[0].end():end]
        if body.count(ground + ".baseYAt(") != 3:
            raise SystemExit("The Glade's bank is worked out another way now (%d of 3)." % body.count(ground + ".baseYAt("))
        # the coarse ground under the contours is out by as much, so inside the patch it moves with them; not at the patch's edges, which meet the rest
        return (code[:m[0].start()] + m[0][0].split("{", 1)[0] +
                "{const gladeBankAt=(x,z)=>{const c=v=>Math.max(0,Math.min(1,v)),f=v=>c(v)*c(v)*(3-2*c(v)),a=c((17-x)/70),"
                "w=f((x+150)/55)*f((90-x)/26)*" + GLADE_FADE + "*f((-72-z)/28);return[w*(2*a-4.4),-w*(6.9+1.4*a)]},"
                "gladeBase=(x,z)=>{const d=gladeBankAt(x,z);return %s.baseYAt(x-d[0],z-d[1])}," % ground +
                "%s=%s.slice();for(let k=0;k<%s.length;k+=4){const d=gladeBankAt(%s[k],%s[k+1]);%s[k]+=d[0];%s[k+1]+=d[1]}" % (t, points, t, t, t, t, t) +
                "const %s=Math.floor(%s.length/4)" % (e, t) + body.replace(ground + ".baseYAt(", "gladeBase(") + code[end:])

    # the ground is built in a worker, whose code is in here too, packed as base64; the plain copy is for a browser that can't start one
    packed = re.findall(r'"([A-Za-z0-9+/]{20000,}=*)"', b)
    worker = [q for q in packed if b"/4)" in base64.b64decode(q)]
    if len(worker) != 1:
        raise SystemExit("Can't find the town's worker (%d matches)." % len(worker))
    inside = base64.b64decode(worker[0]).decode("utf8")
    if "gladeBankAt" not in inside or GLADE_FADE_WAS in inside:
        inside = inside.replace(GLADE_FADE_WAS, GLADE_FADE) if "gladeBankAt" in inside else moved(inside)
        b = b.replace(worker[0], base64.b64encode(inside.encode("utf8")).decode())
    return b.replace(GLADE_FADE_WAS, GLADE_FADE) if "gladeBankAt" in b else moved(b)


BLOCKS_MARK = "/*anBlocks1*/"
# (as the bundle's own code: @G is three.js's BufferGeometry, @A its BufferAttribute, @M its Mesh)
BLOCKS = BLOCKS_MARK + r"""function anBlocks(g,most,least){const P=g.attributes.position,I=g.index?.array,n=P?.array?(I?I.length:P.count)/3|0:0;if(n<=most||g.groups.length||g.morphAttributes.position||g.userData.keepArrays||g.drawRange.count!==1/0)return null;
const all=Object.entries(g.attributes);if(all.some(q=>!q[1].isBufferAttribute||q[1].isInterleavedBufferAttribute||!q[1].array||q[1].isInstancedBufferAttribute))return null;const A=P.array,X=new Float32Array(n),Z=new Float32Array(n);
for(let t=0;t<n;t++){const a=(I?I[t*3]:t*3)*3,b=(I?I[t*3+1]:t*3+1)*3,c=(I?I[t*3+2]:t*3+2)*3;X[t]=(A[a]+A[b]+A[c])/3;Z[t]=(A[a+2]+A[b+2]+A[c+2])/3}
let T=new Uint32Array(n),S=new Uint32Array(n);for(let t=0;t<n;t++)T[t]=t;const leaves=[],cut=(i,j)=>{let a=1/0,b=-1/0,c=1/0,d=-1/0;for(let k=i;k<j;k++){const x=X[T[k]],z=Z[T[k]];x<a&&(a=x);x>b&&(b=x);z<c&&(c=z);z>d&&(d=z)}
if(!(j-i>most&&Math.max(b-a,d-c)>=least)){leaves.push([i,j]);return}const V=b-a>d-c?X:Z,mid=V===X?(a+b)/2:(c+d)/2;let l=i,r=0;for(let k=i;k<j;k++){const t=T[k];V[t]<mid?T[l++]=t:S[r++]=t}if(l===i||l===j){r&&T.set(S.subarray(0,r),l);leaves.push([i,j]);return}T.set(S.subarray(0,r),l);cut(i,l);cut(l,j)};cut(0,n);if(leaves.length<2)return null;
const at=I?new Int32Array(P.count).fill(-1):null;return leaves.map(([i,j])=>{const q=new @G,m=(j-i)*3,from=new Uint32Array(m);let k=0,ix=null;if(I){ix=new Uint32Array(m);let w=0;for(let t=i;t<j;t++)for(let c=0;c<3;c++){const v=I[T[t]*3+c];at[v]<0&&(at[v]=k,from[k++]=v);ix[w++]=at[v]}for(let v=0;v<k;v++)at[from[v]]=-1;k<65536&&(ix=Uint16Array.from(ix))}else for(let t=i;t<j;t++)for(let c=0;c<3;c++)from[k++]=T[t]*3+c;
for(const[name,a]of all){const s=a.itemSize,F=a.array,O=new F.constructor(k*s);for(let v=0;v<k;v++)for(let c=0,f=from[v]*s,o=v*s;c<s;c++)O[o+c]=F[f+c];q.setAttribute(name,new @A(O,s,a.normalized))}ix&&q.setIndex(new @A(ix,1));q.computeBoundingBox();q.computeBoundingSphere();return q})}
function anInBlocks(d,most,least){const L=anBlocks(d.geometry,most,least);if(!L)return[d];d.geometry=L[0];return[d,...L.slice(1).map(g=>{const q=new @M(g,d.material);q.name=d.name;q.castShadow=d.castShadow;q.receiveShadow=d.receiveShadow;q.renderOrder=d.renderOrder;q.visible=d.visible;q.matrixAutoUpdate=d.matrixAutoUpdate;q.matrix.copy(d.matrix);q.userData.fixed=d.userData.fixed;return q})]}
"""


def apply_blocks(b):
    """Inverloch's: the big pieces are cut into blocks, so what's behind you isn't drawn (Ash, 23 December 2026: "Do a lag check of Inverloch model. What could
    we remove or optimise for best wins", then "Do 1 2 4 6"). three.js leaves out a piece only when all of it is out of view, and every street in town was one piece
    (193,000 triangles), the buildings were 900 m squares and what the app adds was joined in 480 m ones (town3d/join-parts.mjs). So four in five of the triangles
    sent to the graphics chip were off the screen, or in the sun's pass and too far off to throw a shadow you'd see. A piece with more triangles than `most` is
    halved across its longer side until each block has no more than that, or is smaller than `least` metres across. The triangles, their order in a block and their
    finish stay the same. Done once, as each piece is made. The numbers trade triangles for pieces to draw: smaller blocks saved more of the first and cost more of the second.
    Left whole: what has an onMesh (the kerbs, the driveways, the construction worker's ground: they keep hold of their mesh), wet asphalt the rain shades, and
    anything see-through. A part's handle works as before: its blocks move, glow and go together."""
    if BLOCKS_MARK in b:
        return b
    hook = re.compile(r"/\*anPartHook1\*/([\w$]+)\.onMesh&&\1\.onMesh\(([\w$]+)\),([\w$]+)\.add\(\2\),\2\}\)")
    made = re.compile(r"addParts\(t\)\{const e=new [\w$]+;e\.name=\"guest\";const n=t\.map\(s=>\{.{0,900}?=new ([\w$]+),[\w$]+=\(p,M\)=>new ([\w$]+)\(p instanceof Float32Array", re.S)
    mesh = re.compile(r",([\w$]+)=new ([\w$]+)\(([\w$]+),([\w$]+)\);return \1\.matrixAutoUpdate=!1,[\w$]+\.onGround\|\|")
    move = re.compile(r"(/\*anUnplaced1\*/([\w$]+)\.visible=!!\(([\w$]+)\[0\]\|\|\3\[1\]\|\|\3\[2\]\),\2\.matrixWorldNeedsUpdate=!0,)(this\.dirty=!0\)\})")
    gone = re.compile(r"(this\.roadOverlay\.remove\(([\w$]+)\.geometry\.getAttribute\(\"position\"\)\.array\),)(\2\.geometry\.dispose\(\);)")
    streets = re.compile(r"([\w$]+)\.name=\"road-markings\";const ([\w$]+)=new [\w$]+;\2\.add\(([\w$]+),\1\);")
    houses = re.compile(r"const ([\w$]+)=new ([\w$]+)\(([\w$]+)\.build\(\),([\w$]+)\);\1\.castShadow=!0,\1\.receiveShadow=!0,([\w$]+)\.add\(\1\)\}return\{group:\5,footprints:")
    for what, r in (("the part hook", hook), ("addParts' geometry", made), ("addParts' mesh", mesh), ("setMatrix", move), ("a part's removal", gone), ("the streets", streets), ("the buildings", houses)):
        if len(r.findall(b)) != 1:
            raise SystemExit("Can't find %s to cut into blocks (%d matches)." % (what, len(r.findall(b))))
    geometry, attribute = made.search(b).groups()
    code = BLOCKS.replace("@G", geometry).replace("@A", attribute).replace("@M", mesh.search(b).group(2))
    b = hook.sub(lambda q: "/*anPartHook1*/{r}.onMesh&&{r}.onMesh({d}),{r}.onMesh||{r}.opacity<1?{e}.add({d}):({d}.anBits=anInBlocks({d},9e3,110),{e}.add(...{d}.anBits)),{d}}})".format(r=q.group(1), d=q.group(2), e=q.group(3)), b, count=1)
    b = move.sub(lambda q: "%s%s.anBits?.length>1&&%s.anBits.forEach(q=>{q.matrix.copy(%s.matrix),q.visible=%s.visible,q.matrixWorldNeedsUpdate=!0}),%s" % (q.group(1), q.group(2), q.group(2), q.group(2), q.group(2), q.group(4)), b, count=1)
    b = gone.sub(lambda q: "%s%s.anBits?.forEach(q=>q.geometry.dispose()),%s" % (q.group(1), q.group(2), q.group(3)), b, count=1)
    b = streets.sub(lambda q: q.group(0).replace("%s.add(%s,%s);" % (q.group(2), q.group(3), q.group(1)), "%s.add(...anInBlocks(%s,16e3,200),...anInBlocks(%s,16e3,200));" % (q.group(2), q.group(3), q.group(1))), b, count=1)
    b = houses.sub(lambda q: q.group(0).replace("%s.add(%s)}" % (q.group(5), q.group(1)), "%s.add(...anInBlocks(%s,12e3,150))}" % (q.group(5), q.group(1))), b, count=1)
    start = b.find(SETTLE_MARK)
    if start < 0:
        raise SystemExit("Can't find where to put the block cutter: run apply_settle first.")
    return b[:start] + code + b[start:]


BATCH_MARK = "/*anBatches1*/"
# (as the bundle's own code: @I is three.js's InstancedMesh, @B its Box3, @S its Sphere)
BATCHES = BATCH_MARK + r"""class anCars{constructor(group,sets){this.group=group;this.more(sets)}
more(sets){for(const m of(this.levels||[]).flat())m.removeFromParent(),m.dispose();this.contact=void 0;sets=this.sets=[...(this.sets||[]),...sets];const group=this.group;this.at=new Int8Array(sets.length).fill(3);this.was=new Int32Array(sets.length);let n=0;for(const s of sets)n+=s.body.count;const one=sets[0].meshes;
this.levels=[[0,1,2],[3],[4]].map(L=>{const all=L.map(i=>{const q=one[i],m=new @I(q.geometry,q.material,n);m.name=q.name;m.castShadow=i===0||i===3;m.receiveShadow=q.receiveShadow;m.visible=!1;m.count=0;m.matrixAutoUpdate=!1;m.boundingSphere=new @S;m.userData.anBatch=!0;if(q.instanceColor)m.setColorAt(0,q.instanceColor.constructor===Object?0:anWhite(q));group.add(m);return m});
for(const m of all.slice(1))m.instanceMatrix=all[0].instanceMatrix,m.boundingSphere=all[0].boundingSphere;return all});
const c=one[0].children.find(q=>q.name==="parked-car-contact");if(c){const m=new @I(c.geometry,c.material,n);m.name=c.name;m.count=0;m.instanceMatrix=this.levels[0][0].instanceMatrix;m.boundingSphere=this.levels[0][0].boundingSphere;this.levels[0][0].add(m);this.contact=m}}
update(){let due=0;for(let i=0;i<this.sets.length;i++){const s=this.sets[i],l=s.lod.level,v=s.body.instanceMatrix.version;if(l===this.at[i]&&v===this.was[i])continue;due|=1<<this.at[i]|1<<l;this.at[i]=l;this.was[i]=v}for(let l=0;l<3;l++)due>>l&1&&this.fill(l)}
fill(l){const all=this.levels[l],first=all[0],box=new @B;let n=0;for(const s of this.sets){if(s.lod.level!==l)continue;const from=s.meshes[l?l+2:0],k=from.count;first.instanceMatrix.array.set(from.instanceMatrix.array.subarray(0,k*16),n*16);first.instanceColor&&from.instanceColor&&first.instanceColor.array.set(from.instanceColor.array.subarray(0,k*3),n*3);n+=k;box.union(s.lod.bounds)}
for(const a of[first.instanceMatrix,first.instanceColor])if(a&&n){const w=n*a.itemSize;a.clearUpdateRanges();a.addUpdateRange(0,w);a.needsUpdate=!0}if(n)box.getBoundingSphere(first.boundingSphere);for(const m of all)m.count=n,m.visible=n>0;l===0&&this.contact&&(this.contact.count=n)}}
class anTrees{constructor(group,list){const by=new Map;this.all=[];for(const[key,lod,mesh]of list){const[s,x,z]=key.split(":").map(Number),k=s+":"+(x>>1)+":"+(z>>1);by.has(k)||by.set(k,[]);by.get(k).push({lod,mesh})}
for(const L of by.values()){if(L.length<2)continue;const one=L[0].mesh,m=new @I(one.geometry,one.material,L.reduce((n,q)=>n+q.mesh.count,0)),box=new @B;let n=0;m.setColorAt(0,new @C(1,1,1));
for(const q of L){const k=q.mesh.count;m.instanceMatrix.array.set(q.mesh.instanceMatrix.array.subarray(0,k*16),n*16);m.instanceColor.array.set(q.mesh.instanceColor.array.subarray(0,k*3),n*3);n+=k;box.union(q.lod.bounds)}
m.name=one.name;m.receiveShadow=one.receiveShadow;m.matrixAutoUpdate=!1;m.visible=!1;m.boundingSphere=box.getBoundingSphere(new @S);group.add(m);this.all.push({m,L})}}
update(){for(const s of this.all){let on=!0;for(const q of s.L)if(q.lod.level!==2){on=!1;break}if(on===s.m.visible)continue;s.m.visible=on;for(const q of s.L)q.mesh.visible=!on&&q.lod.level===2}}}
"""


def apply_batches(b):
    """Inverloch's: parked cars are drawn a kind and a level at a time, not a group at a time (Ash, 24 December 2026: "Do 1 2 4 6", 2 being "Group parked cars and far
    trees into bigger batches"). They stand in 123 groups of about 15, each its own body, trim and glass near, one piece at a middling distance and one far off: a quarter
    of all the pieces a phone drew. Each group still picks its level from its own distance, as before, so every car looks the same from everywhere. But a group only
    holds its cars' places now, and those of every group at a level are drawn as one: 15 pieces at most, and 6 for the shadows. The list is written again only when a group
    changes level or one of its cars is moved, hidden or put back (a few KB of numbers, no picture and no new shader).

    And the far trees: they stand in 650 m squares, a piece for each of the three kinds. Where all of a kind in four squares side by side are at their farthest level, one
    piece made when the town opens draws them in place of the four. How far off a tree changes isn't touched (Ash, 2 December 2026, chose to leave that as it is)."""
    if BATCH_MARK in b:
        return b
    lod = re.compile(r"class ([\w$]+)\{constructor\(t,e\)\{k\(this,\"bounds\",new ([\w$]+)\);k\(this,\"level\",-1\);.{0,240}?getBoundingSphere\(new ([\w$]+)\)", re.S)
    if len(lod.findall(b)) != 1:
        raise SystemExit("Can't find what picks a group's level (%d matches)." % len(lod.findall(b)))
    level, box, sphere = lod.search(b).groups()
    sets = re.compile(r"(addParkedShape\(t,e\)\{if\(!t\.length\)return;)(.{0,900}?new ([\w$]+)\(n\.body,this\.carMat,l\.length\).{0,1400}?const v=new %s\(\[\[h,u,d\],\[f\],\[p\]\],)this\.group(\);.{0,700}?this\.showParkedCar\(this\.parkedAt\.get\([\w$]+\),!1\)\}\))\}\}" % re.escape(level), re.S)
    step = "updateParkedLod(t,e,n){for(const s of this.parkedSets)s.lod.update(t,e,n)}"
    if len(sets.findall(b)) != 1 or b.count(step) != 1:
        raise SystemExit("Can't find the parked cars' groups (%d and %d matches)." % (len(sets.findall(b)), b.count(step)))
    inst = sets.search(b).group(3)
    b = sets.sub(lambda q: q.group(1) + "const anFrom=this.parkedSets.length;" + q.group(2) + "{add(){}}" + q.group(4) + "}const anKind=(this.anKinds??=[])[e],anNew=this.parkedSets.slice(anFrom);anKind?anKind.more(anNew):(this.anCars??=[]).push(this.anKinds[e]=new anCars(this.group,anNew))}", b, count=1)
    b = b.replace(step, "updateParkedLod(t,e,n){for(const s of this.parkedSets)s.lod.update(t,e,n);for(const s of this.anCars||[])s.update()}")
    white = re.compile(r",g=new ([\w$]+);l\.forEach\(\(x,y\)=>")
    if len(white.findall(b)) != 1:
        raise SystemExit("Can't find the parked cars' paint (%d matches)." % len(white.findall(b)))
    grown = re.compile(r"([\w$]+)\.push\(new %s\(([\w$]+)\.map\(T=>\[T\]\),([\w$]+)\)\),([\w$]+)\+=([\w$]+)\.length\}return\{group:\3,count:\4,dispose\(\)\{" % re.escape(level))
    look = re.compile(r"updateLod\(_,L,w\)\{for\(const S of ([\w$]+)\)S\.update\(_,L,w\);")
    each = re.compile(r"for\(const\[_,([\w$]+)\]of ([\w$]+)\)\{const w=Number\(_\.split\(\":\"\)\[0\]\),")
    if len(grown.findall(b)) != 1 or len(look.findall(b)) != 1 or len(each.findall(b)) != 1:
        raise SystemExit("Can't find the trees' groups (%d, %d and %d matches)." % (len(grown.findall(b)), len(look.findall(b)), len(each.findall(b))))
    b = each.sub(lambda q: "const anFar=[];" + q.group(0), b, count=1)
    b = grown.sub(lambda q: "{a}.push(new {l}({s}.map(T=>[T]),{g})),anFar.push([_,{a}[{a}.length-1],{s}[2]]),{n}+={c}.length}}const anTree=new anTrees({g},anFar);return{{group:{g},count:{n},dispose(){{".format(a=q.group(1), l=level, s=q.group(2), g=q.group(3), n=q.group(4), c=q.group(5)), b, count=1)
    b = look.sub(lambda q: q.group(0) + "anTree.update();", b, count=1)
    code = BATCHES.replace("@C", white.search(b).group(1)).replace("@I", inst).replace("@B", box).replace("@S", sphere).replace("q.instanceColor.constructor===Object?0:anWhite(q)", "new %s(1,1,1)" % white.search(b).group(1))
    at = b.find("class %s{constructor(t,e){" % level)
    return b[:at] + code + b[at:]


PACK_MARK = "/*anPack1*/"
# (as the bundle's own code: @A is three.js's BufferAttribute)
PACK = PACK_MARK + r"""class anTight extends @A{constructor(array){super(array,4,!0);this.itemSize=3;this.isInterleavedBufferAttribute=!0;this.offset=0;this.data=new @A(array,4,!0);this.data.stride=4;this.top=array instanceof Int8Array?127:65535}
getX(i){return this.data.array[i*4]/this.top}getY(i){return this.data.array[i*4+1]/this.top}getZ(i){return this.data.array[i*4+2]/this.top}}
function anPack(g){if(g.userData.keepArrays)return g;for(const name of["normal","color"]){const a=g.attributes[name],F=a?.array;if(!(F instanceof Float32Array)||a.itemSize!==3||a.isInterleavedBufferAttribute||a.count<300)continue;
const n=a.count,up=name==="normal",O=up?new Int8Array(n*4):new Uint16Array(n*4),top=up?127:65535,low=up?-1.001:0,high=up?1.001:1;let ok=!0;for(let i=0,j=0;i<F.length;i+=3,j+=4){const x=F[i],y=F[i+1],z=F[i+2];if(!(x>=low&&x<=high&&y>=low&&y<=high&&z>=low&&z<=high)){ok=!1;break}O[j]=Math.round(x*top);O[j+1]=Math.round(y*top);O[j+2]=Math.round(z*top)}
ok&&g.setAttribute(name,new anTight(O))}return g}
"""


def apply_pack(b):
    """Inverloch's: the shapes of the buildings and of what the app adds take a third less of the graphics chip's memory (Ash, 24 December 2026: "Do 1 2 4 6", 6 being
    "Pack the shape data tighter"). Each corner was 36 bytes: where it is, which way it faces and its colour, 12 each. Where it is stays as it was. Which way it faces is
    4 bytes now (to half a degree) and its colour 8 (65,536 steps a channel, so the dark ones don't band). Done once as each piece is made, before it's sent to the chip.
    The ground, the streets and anything the rain shades are left alone: they're lit across long smooth slopes. The same shaders draw both, so there's nothing more to
    compile. Moorooka had packed normals too, from #1194, and they came out with the rest of the memory updates on 14 December 2026 when the stick dropped: so this goes
    in by itself, tried on Ash's iPhone."""
    if PACK_MARK in b:
        return b
    free = re.compile(r"([\w$]+)\.array=([\w$]+)\.get\(([\w$]+)\)\}\}\},!0\}\)\(\)\)")
    part = "e.add(...d.anBits)),d})"
    house = re.compile(r"add\(\.\.\.anInBlocks\(([\w$]+),12e3,150\)\)\}")
    made = re.compile(r"q\.setAttribute\(name,new ([\w$]+)\(O,s,a\.normalized\)\)")
    for what, n in (("what lets the arrays go", len(free.findall(b))), ("the parts", b.count(part)), ("the buildings", len(house.findall(b))), ("the block cutter", len(made.findall(b)))):
        if n != 1:
            raise SystemExit("Can't find %s to pack (%d matches)." % (what, n))
    attribute = made.search(b).group(1)
    b = free.sub(lambda q: "{c}.array={m}.get({h}),{c}.data&&({c}.data.array={c}.array)}}}}}},!0}})())".format(c=q.group(1), m=q.group(2), h=q.group(3)), b, count=1)
    b = b.replace(part, "e.add(...d.anBits)),(d.anBits||[d]).forEach(q=>anPack(q.geometry)),d})")
    b = house.sub(lambda q: "add(...anInBlocks(%s,12e3,150).map(q=>(anPack(q.geometry),q)))}" % q.group(1), b, count=1)
    start = b.find(BLOCKS_MARK)
    return b[:start] + PACK.replace("@A", attribute) + b[start:]

CAST_MARK = "/*anCast1*/"
# (plain JavaScript: it uses none of the bundle's own classes)
CAST = CAST_MARK + r"""function anCast(d,hf){const g=d.geometry,P=g?.attributes.position,I=g?.index?.array,A=P?.array;if(!d.castShadow||!A?.length||P.itemSize!==3||P.isInterleavedBufferAttribute||g.userData.keepArrays||g.groups.length||g.drawRange.count!==1/0)return;const n=(I?I.length:P.count)/3|0;if(n<60)return;
const all=Object.values(g.attributes);if(all.some(a=>!a.array||a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute))return;const M=d.matrix.elements,k=Math.hypot(M[0],M[1],M[2])||1,V=P.count,up=new Int32Array(V),find=v=>{while(up[v]!==v)v=up[v]=up[up[v]];return v};
let size=1024;while(size<V*2)size*=2;const table=new Int32Array(size).fill(-1),key=new Int32Array(V*3);for(let v=0;v<V;v++){up[v]=v;const x=key[v*3]=Math.round(A[v*3]*500),y=key[v*3+1]=Math.round(A[v*3+1]*500),z=key[v*3+2]=Math.round(A[v*3+2]*500);let h=(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))>>>0;h=(h^h>>>15)&size-1;
for(;;){const w=table[h];if(w<0){table[h]=v;break}if(key[w*3]===x&&key[w*3+1]===y&&key[w*3+2]===z){up[v]=w;break}h=h+1&size-1}}
const at=(t,c)=>I?I[t*3+c]:t*3+c;for(let t=0;t<n;t++){const a=find(at(t,0)),b=find(at(t,1));a!==b&&(up[b]=a);const c=find(at(t,2)),e=find(a);c!==e&&(up[c]=e)}
const box=new Float32Array(V*6),area=new Float32Array(V);for(let v=0;v<V;v++)for(let c=0;c<3;c++)box[v*6+c]=1/0,box[v*6+3+c]=-1/0;
for(let t=0;t<n;t++){const a=at(t,0)*3,b=at(t,1)*3,c=at(t,2)*3,r=find(at(t,0)),x=A[b]-A[a],y=A[b+1]-A[a+1],z=A[b+2]-A[a+2],u=A[c]-A[a],v=A[c+1]-A[a+1],w=A[c+2]-A[a+2];area[r]+=Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)/2;for(const q of[a,b,c])for(let e=0;e<3;e++){const f=A[q+e];f<box[r*6+e]&&(box[r*6+e]=f);f>box[r*6+3+e]&&(box[r*6+3+e]=f)}}
const small=v=>{const r=find(v),L=k*Math.hypot(box[r*6+3]-box[r*6],box[r*6+4]-box[r*6+1],box[r*6+5]-box[r*6+2]);return L<.7||area[r]*k*k/(4*L)<.05},still=hf&&M.every((v,i)=>v===(i%5?0:1)),low=v=>A[v*3+1]-hf.yAt(A[v*3],A[v*3+2])<.4,none=t=>{const a=at(t,0);return small(a)||still&&low(a)&&low(at(t,1))&&low(at(t,2))},off=new Uint8Array(n),T=new Uint32Array(n);let on=0;for(let t=0;t<n;t++)none(t)?off[t]=1:T[on++]=t;if(n-on<40||n-on<n*.05)return;if(!on){d.castShadow=!1;return}
let j=on;for(let t=0;t<n;t++)off[t]&&(T[j++]=t);if(I){const O=I.slice();for(let t=0;t<n;t++)for(let c=0;c<3;c++)I[t*3+c]=O[T[t]*3+c]}else for(const a of all){const s=a.itemSize*3,F=a.array,O=F.slice();for(let t=0;t<n;t++)for(let c=0,f=T[t]*s,o=t*s;c<s;c++)F[o+c]=O[f+c]}
g.userData.anCast=on*3;d.onBeforeShadow=anCastOn;d.onAfterShadow=anCastOff}
function anCastOn(r,o,c,s,g){g.drawRange.count=g.userData.anCast??1/0}function anCastOff(r,o,c,s,g){g.drawRange.count=1/0}
"""


def apply_cast(b):
    """Inverloch's: the small things the app adds throw no shadow (Ash, 25 December 2026, from a list of what's heavy: "Do 1 3 4", 1 being "Stop small hand-built bits
    casting shadows"). At Medium a point of the shadows' picture is 10.7 cm and at High 8.8, so a wire, a picket, a glazing bar, a handle or a letter left no shadow of its
    own, only specks, and its triangles went to the graphics chip a second time to do it. A small thing is a run of joined up triangles under 70 cm from corner to
    corner, a bar under about 10 cm wide (a flat strip under 20), or whatever lies within 40 cm of the bare ground: paving, paths and kerbs, which had nothing to shade. They're moved to the end of their block once, as it's made, and the sun's pass stops short of them
    (drawRange), so there are no more pieces to draw, no more memory and no new shader. What you see of the things themselves is the same. Left as they were: whatever
    has an onMesh, and everything if the page sets `anFineShadow` (Ultra with high quality shadows did, until 28 December 2026)."""
    if CAST_MARK in b:
        return b
    old = "(d.anBits||[d]).forEach(q=>anPack(q.geometry)),d})"
    if b.count(old) != 1:
        raise SystemExit("Can't find where the app's parts are packed (%d matches)." % b.count(old))
    b = b.replace(old, "(d.anBits||[d]).forEach(q=>{r.onMesh||globalThis.anFineShadow||anCast(q,this.hf);anPack(q.geometry)}),d})")
    start = b.find(BLOCKS_MARK)
    return b[:start] + CAST + b[start:]


TRIM_MARK = "/*anTrim1*/"


def apply_trim(b):
    """Inverloch's: the parked cars' trim close up is lighter (Ash, 25 December 2026, from a list of what's heavy: "Do 1 3 4", 3 being "Simplify the trim on close-up
    cars"). Round the shops 94,000 of the 1.15 million triangles in view were the trim of parked cars: wheels, seats, dashboards, lights and window frames. Each
    row of seats is one bench with its back and headrests now, the box of dials is gone, and so is the top half of each tyre's tread, which is up inside the wheel
    arch. The body, glass, wheels, lights, frames and steering are as they were, and how big a car is to bump into. Only cars standing parked: one you drive, or
    in traffic, is made whole, as before."""
    if TRIM_MARK in b:
        return b
    swaps = [("function Oc(i){const t=new ae,e=new ae,n=new ae;return kc(i,t,e,P(16777215),n),", TRIM_MARK + "function Oc(i,few){const t=new ae,e=new ae,n=new ae;return kc(i,t,e,P(16777215),n,few),"),
             ("function kc(i,t,e,n,s){", "function kc(i,t,e,n,s,few){"),
             ("const n=Oc(e-1),s=n.body.boundingBox", "const n=Oc(e-1,!0),s=n.body.boundingBox"),
             ("tt=J=>{for(const W of[-.38,.38])", "tt=J=>{if(few){const w0=.61,f=J-.075,k=J-.21,h=y+.24;e.quad(-w0,y-.06,J+.27,w0,y-.06,J+.27,w0,y-.06,k,-w0,y-.06,k,I);e.quad(-w0,.695,J+.27,w0,.695,J+.27,w0,y-.06,J+.27,-w0,y-.06,J+.27,I);"
              "e.quad(-w0,y-.085,f,w0,y-.085,f,w0,h,f,-w0,h,f,I);e.quad(w0,y-.085,k,-w0,y-.085,k,-w0,h,k,w0,h,k,I);e.quad(-w0,h,f,w0,h,f,w0,h,k,-w0,h,k,I);"
              "for(const W of[-.38,.38])e.quad(W-.103,h,J-.08,W+.103,h,J-.08,W+.103,y+.36,J-.08,W-.103,y+.36,J-.08,H),e.quad(W+.103,h,J-.1,W-.103,h,J-.1,W-.103,y+.36,J-.1,W+.103,y+.36,J-.1,H);return}for(const W of[-.38,.38])"),
             ("e.box(-.6,y,E-.43,-.22,y+.105,E-.26,d),tt(", "few||e.box(-.6,y,E-.43,-.22,y+.105,E-.26,d),tt("),
             ("M(e,$(I,q,W,.34),mt,at,$(I,q,rt,.34),u,V<0),V>0?", "few&&J<4||M(e,$(I,q,W,.34),mt,at,$(I,q,rt,.34),u,V<0),V>0?")]
    for old, to in swaps:
        if b.count(old) != 1:
            raise SystemExit("Can't find %s for the parked cars' trim (%d matches)." % (old[:60], b.count(old)))
        b = b.replace(old, to)
    return b


MORE_MARK = "/*anMore1*/"


def apply_more(b):
    """Inverloch's: a little more on each car, and front seats where a driver fits (Ash, 30 December 2026: "Add a little more detail to the cars and fix how a person looks inside them"). Wing mirrors,
    door lines and handles, a grille and bumper strips on every car near enough to be drawn whole, and a steering wheel in the ones you can get up to or drive: the app's `anCarMore` gives them, the
    same as it puts on the cars it draws itself, so there's one list. The wagon's front seats are 20 cm nearer the wheel, and the ute's 37 cm further from it: they were hard up against the dash."""
    if MORE_MARK in b:
        return b
    swaps = [("tt((S+E)/2+.17),g||tt(", "tt(g?.05:m?-.1:(S+E)/2+.17),g||tt("),
             ("e.box(-.7,.23,v+.22,.7,.69,x-.22,d,null);const $=", MORE_MARK + "for(const[q,c]of globalThis.anCarMore?.(i,few||!s)||[])(c?e:t).quad(...q,c||n);e.box(-.7,.23,v+.22,.7,.69,x-.22,d,null);const $=")]
    for old, to in swaps:
        if b.count(old) != 1:
            raise SystemExit("Can't find %s for what's more on the cars (%d matches)." % (old[:60], b.count(old)))
        b = b.replace(old, to)
    return b


PLAIN_MARK = "/*anPlain1*/"


def apply_plain(b):
    """Inverloch's: no shadow falls on the plain buildings (Ash, 24 December 2026: "From low res buildings remove shadows. Dont do it for nicely styled ones"). On a flat
    wall all it showed was the shadow of the eaves, as a ragged band. Two kinds: the model's own houses, sheds and cabins, made from the map, and what the app adds
    marked `noShade` (join-parts.mjs says which). They still throw their shadows on the ground. The mapped buildings within 420 m of the town centre (the shops) and the
    ones drawn by hand (X2, L2 and H2) keep theirs, in pieces of their own."""
    if PLAIN_MARK in b:
        return b
    swaps = [("d.receiveShadow=!r.roadOverlay", "d.receiveShadow=!r.roadOverlay&&!r.noShade"),
             ("c=(L,w)=>{const S=`${Math.floor(L/a)}:${Math.floor(w/a)}`;", PLAIN_MARK + "c=(L,w,keep)=>{const S=`${keep?\"s\":\"p\"}:${Math.floor(L/a)}:${Math.floor(w/a)}`;"),
             ("f.push(nf(c(w,S),t,L,e,d,u,p))", "f.push(nf(c(w,S,Math.hypot(w-u[0],S-u[1])<420),t,L,e,d,u,p))"),
             ("X2(c(w,S),t,L,v,p)", "X2(c(w,S,1),t,L,v,p)"), ("L2(c(x,y),t)", "L2(c(x,y,1),t)"), ("H2(c(w,S),t,L,C,T,E)", "H2(c(w,S,1),t,L,C,T,E)"),
             ("for(const L of l.values()){L.frame()", "for(const[key,L]of l){L.frame()"),
             ("w.castShadow=!0,w.receiveShadow=!0,r.add(...anInBlocks(w,", "w.castShadow=!0,w.receiveShadow=key[0]===\"s\",r.add(...anInBlocks(w,")]
    for old, new in swaps:
        if b.count(old) != 1:
            raise SystemExit("Can't find %s for the plain buildings (%d matches)." % (old[:60], b.count(old)))
        b = b.replace(old, new)
    return b



BINS_MARK = "/*anBins1*/"


def apply_bins(b):
    """Inverloch's: the wheelie bins and letterboxes out the front of the houses (Ash, 24 December 2026: "Check the bin colours are correct for Inverloch", "Also bins are
    inside the concrete in places"). A third of them stood on the edge of the street, up to 44 cm down in the kerb or the footpath laid since. They come back off the
    street until they're 85 cm clear of it, to the middle of the bin (or aren't there), and stand on whatever is highest under them. The first model is made before the paving is, so each one's
    corners are kept (`anStood`) and the app stands them up once it's down (app.html, after anResit); a sharper model swapped in later asks anStandY as it goes.
    Colours, from Bass Coast Shire: dark green, a red lid for landfill, yellow for recycling, and the green lid for food and garden that was missing."""
    if BINS_MARK in b:
        return b
    swaps = [("h=[P(13115434),P(15254046)]", "h=[P(13115434),P(15254046),P(0x6fae2e)]," + BINS_MARK + "stood=[],stand=(x,z,F,a,b,d)=>{const c=Math.cos(F),s=Math.sin(F),C=[[a,-d],[b,-d],[b,d],[a,d],[(a+b)/2,0]].map(([i,j])=>[x+i*c+j*s,z-i*s+j*c]),f=globalThis.anStandY??((p,q)=>e.yAt(p,q)),y=Math.max(...C.map(q=>f(q[0],q[1])));stood.push([r.vertexCount,y,C]);r.frame(x,y,z,F)}"),
             ("(r.frame(Z,e.yAt(Z,$),$,F),r.box(-.05,0,-.05", "(stand(Z,$,F,-.06,.06,.06),r.box(-.05,-.12,-.05"),
             ("const V=T.px+U*(A-1.1)+G*(C+E*1.5),q=T.pz+z*(A-1.1)+B*(C+E*1.5);r.frame(V,e.yAt(V,q),q,F),h.forEach((I,H)=>{r.box(H*.72-.28,0,-.33",
              "let k=A-1.1;const X=()=>T.px+U*k+G*(C+E*1.5),Y=()=>T.pz+z*k+B*(C+E*1.5);for(;k<A+2.2&&n.onPavement(X(),Y(),.85);)k+=.15;if(k<A+2.2){const V=X(),q=Y();h.forEach((I,Hi)=>{const H=Hi<2?Hi:E>0?-1:2;stand(V,q,F,H*.72-.28,H*.72+.28,.33);r.box(H*.72-.28,-.08,-.33"),
             ("r.box(H*.72-.3,.96,-.36,H*.72+.3,1.04,.36,I)})", "r.box(H*.72-.3,.96,-.36,H*.72+.3,1.04,.36,I)})}"),
             ('_.name="street-detail"', '_.name="street-detail",_.geometry.userData.keepArrays=!0,_.userData.anStood=stood')]
    for old, new in swaps:
        if b.count(old) != 1:
            raise SystemExit("Can't find %s for the bins (%d matches)." % (old[:60], b.count(old)))
        b = b.replace(old, new)
    return b


BINWEEK_MARK = "/*anBinWeek1*/"


def apply_binweek(b):
    """Inverloch's: only the bins that go out this week (Ash, 26 December 2026: "Bin night (0 MB): the right lids at the kerb each week, using the bins already there"). The app says which
    before the model's made, by lid: `globalThis.anBinOut(0)` is the red one, 1 the yellow, 2 the green (town3d/inverloch-bins.mjs). One that stays in isn't made at all. Each that's out has
    its lid at the end of its line in `anStood`, so the app can tell a bin from a letterbox when you tap it. With no anBinOut they're all out, as before."""
    if BINWEEK_MARK in b:
        return b
    old = "h.forEach((I,Hi)=>{const H=Hi<2?Hi:E>0?-1:2;stand(V,q,F,H*.72-.28,H*.72+.28,.33);"
    if b.count(old) != 1:
        raise SystemExit("Can't find the bins, for the ones that go out this week (%d matches)." % b.count(old))
    return b.replace(old, "h.forEach((I,Hi)=>{" + BINWEEK_MARK + "if(globalThis.anBinOut&&!globalThis.anBinOut(Hi))return;const H=Hi<2?Hi:E>0?-1:2;stand(V,q,F,H*.72-.28,H*.72+.28,.33);stood[stood.length-1].push(Hi);")


BINLID_MARK = "/*anBinLid1*/"


def apply_binlids(b):
    """Inverloch's: the bins only while they're out, and with their lids back once they've been emptied (Ash, 27 December 2026: "in Inverloch and moorooka I want the bins out on bin day and the day
    before. On the day of after 8am, fold the lid back"). anBinOut(lid) is 0 for one that's in, 1 for one that's at the kerb and 2 if its lid's back. The shape is the app's, the same as Moorooka's:
    `globalThis.anBinDraw` (draw in town3d/inverloch-bins.mjs). Without it they're the two boxes they were."""
    if BINLID_MARK in b:
        return b
    boxes = "r.box(H*.72-.28,-.08,-.33,H*.72+.28,.96,.33,c),r.box(H*.72-.3,.96,-.36,H*.72+.3,1.04,.36,I)"
    for old, new in [("if(globalThis.anBinOut&&!globalThis.anBinOut(Hi))return;", BINLID_MARK + "const anW=globalThis.anBinOut?+globalThis.anBinOut(Hi):1;if(!anW)return;"),
                     (boxes, "globalThis.anBinDraw?globalThis.anBinDraw(r,H*.72,I,{body:c,hex:P,back:anW>1,foot:-.06}):(" + boxes + ")")]:
        if b.count(old) != 1:
            raise SystemExit("Can't find the bins, for their lids (%d matches)." % b.count(old))
        b = b.replace(old, new)
    return b


BINSPOTS_MARK = "/*anBinSpots1*/"


def apply_binspots(b):
    """Inverloch's: the bins stand where they'd be put out, not wherever a dice said (Ash, 29 December 2026: "Check the bins are correct in Inverloch 3d, some have been randomly generated"). The
    model gave seven homes in ten a set, at a random spot along the front. The page has a list now, one spot for each home: `globalThis.anBinSpots`, [x, z, which way the home is] (SPOTS in
    town3d/inverloch-bins.mjs, from tools/inverloch/bin_spots.py). The ones that go out that week close up, 1.08 m apart. The dice are still thrown, as the letterboxes go by the same ones.
    With no list it's as it was."""
    if BINSPOTS_MARK in b:
        return b
    end = "}const M=P(7034692),m=P(5917242)"
    for old, new in [("Wt(a[N],.8)),R)){let k=A-1.1;", "Wt(a[N],.8)),R&&!globalThis.anBinSpots)){let k=A-1.1;"),
                     (end, "}" + BINSPOTS_MARK + "for(const[V,q,F]of globalThis.anBinSpots||[]){const go=h.map((I,Hi)=>[I,Hi,globalThis.anBinOut?+globalThis.anBinOut(Hi):1]).filter(w=>w[2]);"
                           "go.forEach(([I,Hi,anW],j)=>{const X=(j-(go.length-1)/2)*1.08;stand(V,q,F,X-.28,X+.28,.33);stood[stood.length-1].push(Hi);globalThis.anBinDraw(r,X,I,{body:c,hex:P,back:anW>1,foot:-.06})})}" + end[1:])]:
        if b.count(old) != 1:
            raise SystemExit("Can't find %s for the bins' spots (%d matches)." % (old[:60], b.count(old)))
        b = b.replace(old, new)
    return b


INLET_MARK = "/*anInlet1*/"
# Ayr Creek's lagoon, a little wider than its edge so that the sand cuts it: x, z of each corner, then the triangles. tools/inverloch/inlet/lagoon.py writes both
LAGOON = [-1003, 338, -1026, 327, -1041, 326, -1094, 344, -1109, 356, -1163, 426, -1167, 401, -1175, 394, -1191, 396, -1201, 411, -1214, 460, -1231, 463, -1261, 452, -1279, 463, -1299, 510, -1322, 530, -1341, 556, -1362, 595, -1366, 621, -1358, 631, -1336, 630, -1329, 636, -1321, 669, -1312, 683, -1293, 684, -1263, 661, -1250, 643, -1246, 621, -1219, 617, -1184, 598, -1146, 591, -1092, 540, -1083, 524, -1088, 497, -1084, 452, -1069, 432, -1058, 402, -1008, 378, -998, 369, -995, 350]
LAGOON_CUT = [24, 23, 22, 25, 24, 22, 25, 22, 21, 26, 25, 21, 27, 26, 21, 20, 19, 18, 20, 18, 17, 20, 17, 16, 13, 12, 11, 14, 13, 11, 9, 8, 7, 9, 7, 6, 9, 6, 5, 10, 9, 5, 0, 39, 38, 1, 0, 38, 1, 38, 37, 1, 37, 36, 2, 1, 36, 3, 2, 36, 4, 3, 36, 5, 4, 36, 5, 36, 35, 5, 35, 34, 5, 34, 33, 10, 5, 33, 33, 32, 31, 10, 33, 31, 10, 31, 30, 10, 30, 29, 10, 29, 28, 10, 28, 27, 10, 27, 21, 20, 16, 15, 20, 15, 14, 20, 14, 11, 11, 10, 21, 21, 20, 11]


def apply_inlet(b):
    """Inverloch's: the inlet up close (Ash, 26 December 2026: "More detail to the inlet in Inverloch plz"). The banks, the channels and their colours are in height.png and ground.webp
    (tools/inverloch/inlet/); this is how they're drawn from near by, in the two shaders that draw them already, so there's nothing new to fetch and nothing made mid-game:
    - the sand between the tides (by its height, and by its colour) has sand waves a metre and a half to two apart and ripples a hand's width apart, with water lying in the hollows just after
      the tide's left them, and shines a little while it's wet. Dry sand, up the beach, is as it was.
    - the water is greener up the inlet than out at sea and clearer over the banks, the light moves on the bottom in the shallows close by, and the deep channel is rougher.
    - the top of the tide leaves a broken line of weed (not round the lagoon), and on the spit and the lagoon's bar the wind has rippled the dry sand.
    - eight boats lie in the port's mooring area east of the jetty, where sixteen were up and down the channel.
    - Ayr Creek's lagoon has water of its own, dark olive and still, which stands at 0.86 m whatever the tide's doing (`water-lagoon`, a second piece of the sea's own shader). It was brown: Ash,
      26 December 2026, "looks a little too much like poo"."""
    if INLET_MARK in b:
        return b
    pts = ",".join("%d,0,%d" % (LAGOON[i], LAGOON[i + 1]) for i in range(0, len(LAGOON), 2))
    swaps = [
        # the lagoon
        ('c.renderOrder=2,c.name="water";', 'c.renderOrder=2,c.name="water";' + INLET_MARK + 'const anG=new ze;anG.setAttribute("position",new Te([' + pts + '],3)),anG.setIndex([' + ",".join(map(str, LAGOON_CUT)) + ']);'
         'const anL=new ee(anG,new tn({uniforms:{...o,uTide:{value:.86},uShallow:{value:new Pt(0x64714e)},uDeep:{value:new Pt(0x3c4d44)}},vertexShader:zy,fragmentShader:Fy,transparent:!0,depthWrite:!1,side:be,defines:{LAGOON:1}}));anL.renderOrder=3,anL.name="water-lagoon",anL.position.set(-c.position.x,0,-c.position.z),c.add(anL);'),
        ("t.value=p;const M=p*En;c.position.y=M;", "t.value=p;const M=p*En;c.position.y=M;anL.position.y=.86*En-M,anL.visible=anL.position.y>.02;"),
        # the water
        ("  float chop = mix(0.6, 1.2, expo);", """  float chop = mix(0.6, 1.2, expo) + 0.32 * smoothstep(2.2, 4.2, depth) * (1.0 - expo);  // (and rougher where the tide runs hard, in the channels)
  #ifdef LAGOON
  chop = 0.20 + 0.34 * smoothstep(0.30, 0.66, wNoise(p * 0.03 + uTime * 0.03));  // (sheltered: still, with the wind crossing it in patches)
  #endif"""),
        ("  vec3 col = mix(uShallow, uDeep, k);\n", """  vec3 col = mix(uShallow, uDeep, k);
  #ifdef LAGOON
  // weak tea over the sand at its edge, olive from a stride out, nearly slate where it's deep
  col = mix(mix(vec3(0.360, 0.310, 0.130), uShallow, smoothstep(0.0, 0.30, depth)), uDeep, smoothstep(0.34, 0.90, depth));
  #else
  // green up the inlet, over pale sand; blue out past the bar
  col *= mix(mix(vec3(0.96, 1.0, 0.88), vec3(0.72, 1.12, 0.68), k), vec3(1.0), expo);
  #endif
"""),
        ("  float alpha = (0.26 + 0.70 * (1.0 - exp(-depth * 1.15))) * smoothstep(-0.03, 0.06, depth);\n", """  #ifdef LAGOON
  float alpha = (0.16 + 0.84 * smoothstep(0.0, 0.24, depth)) * smoothstep(-0.03, 0.04, depth);  // (nothing shows through from a quarter of a metre down: the sea stands in the same hollow at high tide)
  #else
  float alpha = mix(0.17 + 0.79 * (1.0 - exp(-depth * 0.74)), 0.26 + 0.70 * (1.0 - exp(-depth * 1.15)), expo) * smoothstep(-0.03, 0.06, depth);
  #endif
"""),
        ("  col += uSunColor * (pow(ndh, 140.0) * 0.75 + pow(ndh, 18.0) * 0.035);\n", """  #ifdef LAGOON
  col += uSunColor * (pow(ndh, 1500.0) * 0.45 + pow(ndh, 18.0) * 0.006);  // (a small bright glint: still water doesn't spread it)
  #else
  col += uSunColor * (pow(ndh, 140.0) * 0.75 + pow(ndh, 18.0) * 0.035);
  #endif
"""),
        ("  // surf: a few lines of white water rolling in over the open-coast shallows\n", """  #ifndef LAGOON
  // the light the ripples throw on the bottom, in the shallows close by
  if (pix < 0.09 && depth > 0.02 && depth < 1.5) {
    float ca = wNoise(p * 1.55 + vec2(uTime * 0.34, uTime * 0.21)), cb = wNoise(p * 1.8 + vec2(-uTime * 0.27, uTime * 0.30) + 7.0);
    float net = 1.0 - min(1.0, abs(ca - cb) * 5.0);
    float lit = net * net * smoothstep(0.02, 0.22, depth) * smoothstep(1.5, 0.35, depth) * (1.0 - smoothstep(0.035, 0.09, pix)) * (1.0 - fres);
    col += uSunColor * lit * 0.20;
    alpha = max(alpha, lit * 0.30);
  }
  #endif

  // surf: a few lines of white water rolling in over the open-coast shallows
"""),
        # (and the cabin windows of the ones with a cabin start inside its wall, where they were on it and flickered)
        ("e.box(-1.06,1.5,-.9,-1.05,2.1,1.6,", "e.box(-1.07,1.5,-.9,-1.03,2.1,1.6,"), ("e.box(1.05,1.5,-.9,1.06,2.1,1.6,", "e.box(1.03,1.5,-.9,1.07,2.1,1.6,"),
        # (what its label says)
        ("The sandbars here come from LiDAR survey data: slide the tide to cover and uncover them.", "The sandbanks and channels are where satellites saw them in late 2026: slide the tide to cover and uncover them."),
        # the boats at anchor: a few of them, in the port's mooring area east of the jetty, not up and down the channel
        ("o.length<16;h++)", "o.length<8;h++)"), ("n.metresAt(f,p)>-1.9||", "n.metresAt(f,p)>-1.5||f<r.x+45||"),
        # (a lace of foam where the sea washes up; hardly any on the flats, where the water creeps in)
        ("  float lace = smoothstep(0.16, 0.0, depth) * (0.35 + 0.65 * wNoise(p * 0.6 + uTime * 0.3)) * mix(0.45, 1.0, expo);", "  float lace = smoothstep(mix(0.05, 0.16, expo), 0.0, depth) * (0.35 + 0.65 * wNoise(p * 0.6 + uTime * 0.3)) * mix(0.26, 1.0, expo);"),
        # the sand
        ("""l.fragmentShader=l.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vWPos;
uniform float uTide;""", """l.fragmentShader=l.fragmentShader.replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\\nroughnessFactor = mix(roughnessFactor, 0.34, anWet);").replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
if (anWet > 0.0) { float anLow = 1.0 - max(normalize(cameraPosition - vWPos).y, 0.0); anLow *= anLow; totalEmissiveRadiance += vec3(0.42, 0.57, 0.72) * (anLow * anLow * 0.62 + 0.05) * anWet; }`).replace("#include <common>",`#include <common>
varying vec3 vWPos;
uniform float uTide;"""),
        ('.replace("#include <map_fragment>",`\n        {\n', '.replace("#include <map_fragment>",`\n        float anWet = 0.0;\n        {\n'),
        ("""          float wet = smoothstep(0.45, 0.03, above);
          diffuseColor.rgb *= mix(1.0, 0.76, wet);
""", """          float wet = smoothstep(0.45, 0.03, above);
          float high = above + uTide, sandy = smoothstep(0.004, 0.035, diffuseColor.r - diffuseColor.g);  // (its height, whatever the tide's doing)
          if (sandy > 0.0 && uCoast < 0.5 && reach < 0.30 && high > 0.55) {
            // the line of weed that the top of the tide leaves (not round the lagoon, behind its bar: no tide gets there)
            float line = smoothstep(0.58, 0.68, high) * smoothstep(0.94, 0.74, high) * (1.0 - step(-1400.0, vWPos.x) * step(vWPos.x, -985.0) * step((vWPos.x + 1000.0) * 0.71 + (vWPos.z - 335.0) * 0.70, 115.0));
            if (line > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.085, 0.062, 0.035), smoothstep(0.56, 0.72, invNoise(vWPos.xz * 1.1 + 4.0) * 0.5 + invNoise(vWPos.xz * 5.5) * 0.5) * line * sandy * 0.72 * (1.0 - smoothstep(0.10, 0.30, reach)));
            // and what the wind does to dry sand, on the spit and on the lagoon's bar (nobody parks on those)
            float blown = smoothstep(0.92, 1.25, high) * sandy * (1.0 - smoothstep(0.018, 0.07, reach)) * max(step(-260.0, vWPos.x) * step(600.0, vWPos.z), step(-1760.0, vWPos.x) * step(vWPos.x, -930.0) * step(55.0, (vWPos.x + 1000.0) * 0.71 + (vWPos.z - 335.0) * 0.70));
            if (blown > 0.0) { vec2 q = vWPos.xz, bend = invNoise2(q * 0.33) - 0.5; diffuseColor.rgb *= 1.0 + sin((dot(q, vec2(0.93, 0.36)) + bend.x * 1.1 + (invNoise(q * 1.7) - 0.5) * 0.2) * 50.0) * 0.075 * blown * smoothstep(0.25, 0.62, invNoise(q * 0.12 + 2.0)); }
          }
          // sand the tide covers and leaves
          float between = smoothstep(0.78, 0.46, high) * sandy;
          if (between > 0.0 && uCoast < 0.5) {
            float lying = 0.0;
            if (reach < 1.1) {
              vec2 q = vWPos.xz, bend = invNoise2(q * 0.21) - 0.5, wide = invNoise2(q * 0.047 + 3.0) - 0.5;
              float patchy = smoothstep(0.34, 0.72, invNoise(q * 0.031 + 11.0));  // (not everywhere: smooth sand between)
              // sand waves, a metre and a half to two apart, that come and go along their length
              float s1 = (dot(q, vec2(0.62, 0.78)) + bend.x * 3.6 + bend.y * 2.0 + wide.x * 13.0) * (3.5 + wide.y * 0.5);
              float broken = smoothstep(0.22, 0.62, invNoise(vec2(dot(q, vec2(0.78, -0.62)) * 0.30, dot(q, vec2(0.62, 0.78)) * 0.62) + bend.yx));
              float crest = 0.5 + 0.5 * sin(s1 + 0.7 * sin(s1)), far1 = (1.0 - smoothstep(0.14, 1.0, reach)) * patchy * broken;
              float ripple = (crest - 0.5) * 0.17 * far1;
              // ripples underfoot
              float near1 = 1.0 - smoothstep(0.02, 0.085, reach);
              if (near1 > 0.0) ripple += sin((dot(q, vec2(0.80, 0.60)) + bend.x * 0.9 + (invNoise(q * 1.15) - 0.5) * 0.34) * 44.0) * 0.085 * near1 * (0.45 + 0.55 * patchy);
              diffuseColor.rgb *= 1.0 + ripple * between;
              // the tide leaves water in the hollows
              lying = smoothstep(0.36, 0.08, crest) * far1 * smoothstep(0.42, 0.10, above) * 0.9;
            }
            // and a shine along its edge (let go where a dot on the screen takes in more height than the shine does)
            float hs = fwidth(above);
            anWet = between * smoothstep(-0.004, 0.016 + hs, above) * clamp(lying + smoothstep(0.16, 0.0, above) * 0.75 * (1.0 - smoothstep(0.05, 0.16, hs)), 0.0, 1.0);
          }
          diffuseColor.rgb *= mix(1.0, 0.76, wet);
"""),
        ('o.customProgramCacheKey=()=>"inverloch-terrain-8"', 'o.customProgramCacheKey=()=>"inverloch-terrain-9"'),
    ]
    for old, to in swaps:
        if b.count(old) != 1:
            raise SystemExit("Can't find %s for the inlet (%d matches)." % (old[:70].strip(), b.count(old)))
        b = b.replace(old, to)
    return b


INLET_LIGHT_MARK = "/*anInletLight1*/"


def apply_inlet_light(b):
    """Inverloch's: the inlet's own touches (apply_inlet) in full on Ultra only, and a lighter lot below it (Ash, 27 December 2026: "lighten the effects on anything other than ultra").
    It's settled as the ground and the water are made (`anFull`: both Ultras), as a word the shaders are built with (INLET_FULL), so nothing's asked for each dot and nothing's built mid-game:
    Auto only changes between Low and Medium in place, and they're the same here. On Low, Medium and High:
    - the sand waves on the banks and the ripples underfoot share one look at the noise, where they took five, and the waves fade out at under half the distance. The water lying in them and the
      shine along the edge are as they were.
    - there are no ripples from the wind on the dry sand, and no light moving on the bottom in the shallows.
    - the line of weed takes one look, not two, and the lagoon's surface is one roughness all over.
    The colours, the banks and channels, the surf and everything that was there before the inlet's update are the same on every level."""
    if INLET_LIGHT_MARK in b:
        return b
    weed_from, weed_to = "          if (sandy > 0.0 && uCoast < 0.5 && reach < 0.30 && high > 0.55) {\n", "          // sand the tide covers and leaves\n"
    if b.count(weed_from) != 1 or b.count(weed_to) != 1:
        raise SystemExit("Can't find the inlet's dry sand, to lighten it.")
    i, j = b.index(weed_from), b.index(weed_to)
    line = re.search(r"            float line = .*?;\n", b[i:j])
    if not line:
        raise SystemExit("Can't find the inlet's line of weed, to lighten it.")
    b = b[:i] + "          #ifdef INLET_FULL\n" + b[i:j] + """          #else
          if (sandy > 0.0 && uCoast < 0.5 && reach < 0.30 && high > 0.58 && high < 0.94) {
""" + line[0] + """            if (line > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.085, 0.062, 0.035), smoothstep(0.60, 0.84, invNoise(vWPos.xz * 2.7 + 4.0)) * line * sandy * 0.72 * (1.0 - smoothstep(0.10, 0.30, reach)));
          }
          #endif
""" + b[j:]
    swaps = [
        # which it is
        ("S.an=this.meta;this.scene.add(", "S.an=this.meta;" + INLET_LIGHT_MARK + "S.anFull=this.quality===\"ultra\";this.scene.add("),
        ("anT||o.color.set(0x7c8c52);", "anT||o.color.set(0x7c8c52);i.anFull&&(o.defines.INLET_FULL=1);"),
        ("defines:e?{RAIN_RIPPLES:1}:{}})", "defines:{...e?{RAIN_RIPPLES:1}:{},...i.anFull?{INLET_FULL:1}:{}}})"),
        ("defines:{LAGOON:1}}", "defines:{LAGOON:1,...i.anFull?{INLET_FULL:1}:{}}}"),
        # the banks
        ("            if (reach < 1.1) {\n", "            #ifdef INLET_FULL\n            if (reach < 1.1) {\n"),
        ("""              lying = smoothstep(0.36, 0.08, crest) * far1 * smoothstep(0.42, 0.10, above) * 0.9;
            }
""", """              lying = smoothstep(0.36, 0.08, crest) * far1 * smoothstep(0.42, 0.10, above) * 0.9;
            }
            #else
            if (reach < 0.45) {
              vec2 q = vWPos.xz, bend = invNoise2(q * 0.21) - 0.5;
              float crest = 0.5 + 0.5 * sin((dot(q, vec2(0.62, 0.78)) + bend.x * 3.6 + bend.y * 2.0) * 3.5), far1 = (1.0 - smoothstep(0.10, 0.45, reach)) * smoothstep(-0.18, 0.20, bend.y);
              float ripple = (crest - 0.5) * 0.17 * far1;
              if (reach < 0.085) ripple += sin((dot(q, vec2(0.80, 0.60)) + bend.x * 1.3) * 44.0) * 0.085 * (1.0 - smoothstep(0.02, 0.085, reach)) * (0.45 + 0.55 * smoothstep(-0.18, 0.20, bend.y));
              diffuseColor.rgb *= 1.0 + ripple * between;
              lying = smoothstep(0.36, 0.08, crest) * far1 * smoothstep(0.42, 0.10, above) * 0.9;
            }
            #endif
"""),
        # the water
        ("  chop = 0.20 + 0.34 * smoothstep(0.30, 0.66, wNoise(p * 0.03 + uTime * 0.03));  // (sheltered: still, with the wind crossing it in patches)\n", """  #ifdef INLET_FULL
  chop = 0.20 + 0.34 * smoothstep(0.30, 0.66, wNoise(p * 0.03 + uTime * 0.03));  // (sheltered: still, with the wind crossing it in patches)
  #else
  chop = 0.36;
  #endif
"""),
        ("  #ifndef LAGOON\n  // the light the ripples throw on the bottom", "  #if defined(INLET_FULL) && !defined(LAGOON)\n  // the light the ripples throw on the bottom"),
        ('o.customProgramCacheKey=()=>"inverloch-terrain-9"', 'o.customProgramCacheKey=()=>"inverloch-terrain-10"'),
    ]
    for old, to in swaps:
        if b.count(old) != 1:
            raise SystemExit("Can't find %s to lighten the inlet (%d matches)." % (old[:70].strip(), b.count(old)))
        b = b.replace(old, to)
    return b


RAINBOW_MARK = "/*anRainbow1*/"


def apply_own_rainbow(b):
    """Inverloch's: the model leaves out the towers, swings and coloured sails it made up for Rainbow Park, and the picnic tables it scatters
    there, where the app has the real ones (globalThis.anOwnRainbow: town3d/inverloch-rainbow-park.mjs). It still takes the same number of
    random numbers, so the other playgrounds and tables stay as they were."""
    if RAINBOW_MARK in b:
        return b
    swaps = [(r"(function ([\w$]+)\(i,t,e,n,s\)\{const\[r,o\]=[\w$]+\(e\),a=t\.yAt\(r,o\)\+\.05,l=s\(\)\*Math\.PI;)(i\.frame\(r,a,o,l\);)", RAINBOW_MARK + "if(n&&globalThis.anOwnRainbow)return;"),
             (r"(function ([\w$]+)\(i,t,e,n,s\)\{)(for\(let r=0;r<3;r\+\+\)\{const o=e\+\(s\(\)-\.5\)\*16)", "if(n>-200&&globalThis.anOwnRainbow){for(let r=0;r<9;r++)s();return}")]
    for pattern, put in swaps:
        r = re.compile(pattern)
        if len(r.findall(b)) != 1:
            raise SystemExit("Can't find Rainbow Park's playground or its tables (%d matches)." % len(r.findall(b)))
        b = r.sub(lambda q: q.group(1) + put + q.group(3), b, count=1)
    return b


SEAM_MARK = "/*anSeam1*/"
SEAM_JS = """
function anSeam(N,K,C,c,g){
  const S=K.anSeams??=[],T=K.anTurn=(K.anTurn??0)+1,L=[];if(!g)return;for(const G of C)for(const B of G)B.g&&B.n!==T&&(B.n=T,L.push(B));
  for(const A of N)for(let i=0;i<A.length;i++){
    const p=A[i],q=A[(i+1)%A.length];if(Math.hypot(q[0]-p[0],q[2]-p[2])<.02)continue;
    for(const B of L){
      if(Math.min(p[0],q[0])>B.maxX+.01||Math.max(p[0],q[0])<B.minX-.01||Math.min(p[2],q[2])>B.maxZ+.01||Math.max(p[2],q[2])<B.minZ-.01)continue;
      for(let j=0;j<3;j++){
        const a=B.corners[j],b=B.corners[(j+1)%3],x=b[0]-a[0],z=b[2]-a[2],E=x*x+z*z,e=Math.sqrt(E),off=w=>Math.abs((w[0]-a[0])*z-(w[2]-a[2])*x)>.003*e;if(e<.01||off(p)||off(q))continue;
        const m=((p[0]-a[0])*x+(p[2]-a[2])*z)/E,n=((q[0]-a[0])*x+(q[2]-a[2])*z)/E,lo=Math.max(0,Math.min(m,n)),hi=Math.min(1,Math.max(m,n));if((hi-lo)*e<.02)continue;
        const at=t=>[a[0]+x*t,p[1]+(q[1]-p[1])*(t-m)/(n-m),a[2]+z*t,a[1]+(b[1]-a[1])*t],P=at(lo),Q=at(hi),d=P[3]-P[1],f=Q[3]-Q[1];
        if(Math.max(Math.abs(d),Math.abs(f))<.025)continue;
        for(const[U,V,k]of d*f<0?[[P,at(lo+(hi-lo)*d/(d-f)),d],[at(lo+(hi-lo)*d/(d-f)),Q,f]]:[[P,Q,d+f]])S.push(k>0?[U,V,B.c,B.g]:[V,U,c,g]);
      }
    }
  }}
function anSeams(o,K,z,B,shade){
  const q=new o.constructor;
  for(const[P,Q,c,g]of K.anSeams??[]){
    const a=[P[0],Math.min(P[1],P[3])-.04,P[2]],b=[Q[0],Math.min(Q[1],Q[3])-.04,Q[2]],d=[Q[0],Math.max(Q[1],Q[3]),Q[2]],e=[P[0],Math.max(P[1],P[3]),P[2]];
    for(const v of[a,b,d,a,d,e]){q.pos.push(...v);q.nor.push(0,1,0);q.col.push(c[0],c[1],c[2]);q.glo.push(g)}
  }
  if(!q.pos.length)return[];
  const G=q.build(),m=new z.constructor({vertexColors:!0,roughness:z.roughness,metalness:0});
  shade&&(G.setAttribute("aAsphalt",G.getAttribute("glow")),shade(m,!0));G.deleteAttribute("glow");
  const M=new B.constructor(G,m);M.receiveShadow=!0;M.name="road-seams";return anInBlocks(M,16e3,200)}
"""


def apply_seams(b):
    """Inverloch's: where one street is cut to fit round another, or rounded off where it meets one, a strip of the road's own colour stands in the join, from 4 cm under the lower of the two up to the
    higher. Two streets rarely come to one height there, and at the way into a roundabout you looked in under the edge at the lawn: a thin green line across the
    road (26 December 2026, found by going round every junction; Ash, 23 December: "Some roads so not fully connect not green line"). A street that carries on
    under another 6 cm down (apply_lane_under) hides it where a side street ends, but not at a roundabout, nor where the step's more than that.
    It's lit as the road is, so it doesn't show, and each is drawn from the lower side only. They're a mesh of their own: the streets are drawn a little nearer than they
    are, more so the more edge-on something is, and these came through the road above them as thin black lines. Nothing asks them how high the road is."""
    if SEAM_MARK in b:
        return b
    def once(r, what):
        if len(r.findall(b)) != 1:
            raise SystemExit("Can't find %s (%d matches)." % (what, len(r.findall(b))))
        return r.search(b)
    colour, shine = once(re.compile(r"emit\((?:[\w$]+,){10}([\w$]+),([\w$]+)=0\)\{"), "what cuts one street by another").groups()
    cut = re.compile(r"(for\(const ([\w$]+) of ([\w$]+)\)for\(let ([\w$]+)=1;\4\+1<\2\.length;\4\+\+\)[\w$]+\(\2\[0\],\2\[\4\],\2\[\4\+1\]\)<-2\*[\w$]+&&[\w$]+\(\2\[0\],\2\[\4\],\2\[\4\+1\]\);)(const [\w$]+=\{corners:[\w$]+,)(minX:[^}]*\};for\(const [\w$]+ of ([\w$]+)\))")
    once(cut, "where the pieces are laid")
    b = cut.sub(lambda q: "%sanSeam(%s,this,%s,%s,%s);%sc:%s,g:%s,%s" % (q[1], q[3], q[7], colour, shine, q[5], colour, shine, q[6]), b, count=1)
    kept = re.compile(r"function ([\w$]+)\(([\w$]+,){4}[\w$]+=\[\],\{islands:.*?,([\w$]+)=new ([\w$]+),([\w$]+)=([\w$]+)\([\w$]+\);for\(const", re.S)
    k = once(kept, "the function that lays the streets")
    built = re.compile(r"const ([\w$]+)=new [\w$]+\(\{vertexColors:!0,roughness:[\w$]+,metalness:0,side:[\w$]+,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4\}\),[\w$]+=([\w$]+)\.build\(\);([\w$]+)&&.{0,120}?const ([\w$]+)=new [\w$]+\([\w$]+\([\w$]+\),\1\);\4\.receiveShadow=!0,\4\.name=\"roads\";")
    m = once(built, "the streets' mesh")
    added = re.compile(r"(([\w$]+)\.add\(\.\.\.anInBlocks\(%s,16e3,200\),\.\.\.anInBlocks\([\w$]+,16e3,200\)\);)" % re.escape(m[4]))
    once(added, "where the streets go into the town")
    b = added.sub(lambda q: "%s%s.add(...anSeams(%s,%s,%s,%s,%s));" % (q[1], q[2], m[2], k[3], m[1], m[4], m[3]), b, count=1)
    return b.replace("function %s(" % k[1], SEAM_MARK + "".join(line.strip() for line in SEAM_JS.strip().split("\n")) + "function %s(" % k[1], 1)


FAR_MARK, FAR_WAS = "/*anFarGround2*/", "/*anFarGround1*/"
# the ground's plainer shapes: [how far from the real ground it may be, how far off it's drawn from], in metres. At High and Ultra, and at Medium
FAR_LEVELS = ("[[.15,620],[.4,1800]]", "[[.4,1100]]")
# (as the bundle's own code: @M is three.js's Mesh)
FAR_GROUND = FAR_MARK + r"""let anHalves=null,anErr=null;function anThin(t,most=.15){const S=128,N=129,{pos:P,nor:Q,uv:U,idx:T}=t,all=P.length/3,count=S*S*2-2,parents=count-S*S;if(!anHalves){anHalves=new Uint8Array(count*4);for(let i=0;i<count;i++){let id=i+2,ax=0,ay=0,bx=0,by=0,cx=0,cy=0;id&1?bx=by=cx=S:ax=ay=cy=S;while((id>>=1)>1){const mx=ax+bx>>1,my=ay+by>>1;id&1?(bx=ax,by=ay,ax=cx,ay=cy):(ax=bx,ay=by,bx=cx,by=cy);cx=mx;cy=my}anHalves.set([ax,ay,bx,by],i*4)}}
let W=1;while(W<all&&P[W*3+2]===P[2])W++;const H=all/W;if(W>N||H>N||H%1)return null;
if(anErr?.t!==t){const E=new Float32Array(N*N),keep=new Uint8Array(N*N),none=new Uint8Array(S*S).fill(1),Y=new Float32Array(N*N),X=new Float32Array(N*N),Z=new Float32Array(N*N);for(let i=0;i<T.length;i+=6)none[(T[i]/W|0)*S+T[i]%W]=0;
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*N+x,q=(y*W+x)*3;Y[k]=P[q+1];X[k]=Q[q];Z[k]=Q[q+2]}
for(let i=0;i<N;i++)keep[i]=keep[i*N]=keep[i*N+S]=keep[S*N+i]=1;for(let i=0;i<S*S;i++)if(none[i]){const k=(i/S|0)*N+i%S;keep[k]=keep[k+1]=keep[k+N]=keep[k+N+1]=1}for(let i=0;i<N*N;i++)keep[i]&&(E[i]=1/0);
for(let i=count-1;i>=0;i--){const ax=anHalves[i*4],ay=anHalves[i*4+1],bx=anHalves[i*4+2],by=anHalves[i*4+3],mx=ax+bx>>1,my=ay+by>>1,cx=mx+my-ay,cy=my+ax-mx,a=ay*N+ax,b=by*N+bx,m=my*N+mx;let e=Math.max(E[m],Math.abs((Y[a]+Y[b])/2-Y[m]),Math.hypot((X[a]+X[b])/2-X[m],(Z[a]+Z[b])/2-Z[m])*5);if(i<parents)e=Math.max(e,E[(ay+cy>>1)*N+(ax+cx>>1)],E[(by+cy>>1)*N+(bx+cx>>1)]);E[m]=e}anErr={t,E,keep,none}}
const{E,keep,none}=anErr,at=new Int32Array(N*N).fill(-1),from=[],idx=[],put=(x,y)=>{const k=y*N+x;at[k]<0&&(at[k]=from.length,from.push(k));return at[k]},go=(ax,ay,bx,by,cx,cy)=>{const mx=ax+bx>>1,my=ay+by>>1;if(Math.abs(ax-cx)+Math.abs(ay-cy)>1){if(E[my*N+mx]>most){go(cx,cy,ax,ay,mx,my);go(bx,by,cx,cy,mx,my);return}}else if(none[Math.min(ay,by,cy)*S+Math.min(ax,bx,cx)])return;const a=put(ax,ay),b=put(bx,by),c=put(cx,cy);(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)<0?idx.push(a,b,c):idx.push(a,c,b)};go(0,0,S,S,S,0);go(S,S,0,0,0,S);
const n=from.length,pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2);for(let i=0;i<n;i++){const q=from[i],k=(q/N|0)*W+q%N;for(let c=0;c<3;c++)pos[i*3+c]=P[k*3+c],nor[i*3+c]=Q[k*3+c];uv[i*2]=U[k*2];uv[i*2+1]=U[k*2+1];keep[q]||(pos[i*3+1]-=.25)}return{pos,nor,uv,idx:Uint16Array.from(idx)}}
class anFarGround{constructor(levels){this.tiles=[];this.levels=levels}
add(group,near,t,make){if(t.idx.length<18e3)return;const g=near.geometry,L=[near];let n=t.idx.length;for(const[most]of this.levels){const f=anThin(t,most);if(!f||f.idx.length>n*.75)break;n=f.idx.length;const q=new @M(anPack(make(f)),near.material);q.name="terrain";q.receiveShadow=!0;q.visible=!1;group.add(q);L.push(q)}anErr=null;if(L.length<2)return;g.boundingBox||g.computeBoundingBox();this.tiles.push({L,on:0,box:g.boundingBox.clone()})}
update(p){for(const t of this.tiles){const d=t.box.distanceToPoint(p);let k=0;while(k<t.L.length-1&&d>this.levels[k][1]*(t.on>k?.9:1))k++;k!==t.on&&(t.L[t.on].visible=!1,t.L[t.on=k].visible=!0)}}}
"""


def apply_far_ground(b):
    """Inverloch's, at High and Ultra: the ground a long way off is drawn with fewer triangles (Ash, 29 December 2026: "Try 3 and 7", 7 being "Simplify the ground on PC
    at High"). At those two the ground is a point every 10 m, all 10 km by 6, 1.8 million triangles, and a third of a million of them were drawn each frame for paddocks and
    sea floor over 600 m away. Each whole square of it (1,280 m across) now has a second go, made once as the town's built: points are left out where the ground is within
    15 cm of straight without them, and lit nearly the same. That's the one drawn from 620 m off, by which 15 cm is a quarter of a dot on a screen 1,080 dots high. Its edges
    keep every point, so there's no gap beside a square that isn't thinned, and its inside sits 25 cm lower, so it doesn't come up through the roads and paths laid on the ground.
    What you walk, drive and land on isn't this at all (`groundAt`), and nothing's different within 550 m.
    Since 30 December 2026 (Ash: "Look at reducing draw distance of intense things") that goes for Medium as well, where the ground is a point every 20 m; Low, for the smallest phones, keeps the one shape. And for
    every square, not only the whole ones: 26 of the 52 were left as they were, for a finer bit cut out of them or for being at the model's edge, and they were most of what was drawn. Beside a hole every point's kept,
    as it is along an edge. From 1,800 m off there's a third go, within 40 cm: a quarter of a dot again. Medium has only that one, from 1,100 m, to go easy on a phone's memory: under 2 MB."""
    if FAR_MARK in b:
        return b
    if FAR_WAS in b:  # (the first go of this, 29 December: whole squares only, High and Ultra only, one go)
        i, was, now = b.index(FAR_WAS), ",anFarG=i.dx<15?new anFarGround:null;for(", "this.scene.add(this.anGround=ry(S,M,m,this.tide,T,E))"
        j, made = b.index("function sy(", i), re.search(r"far=new ([\w$]+)\(make\(", b[i:])
        if b.count(was) != 1 or b.count(now) != 1 or not made:
            raise SystemExit("Can't find the far ground to do again.")
        b = b[:i] + FAR_GROUND.replace("@M", made.group(1)) + b[j:]
        return b.replace(was, was.replace("i.dx<15?new anFarGround", "i.anThins?new anFarGround(i.dx<15?%s:%s)" % FAR_LEVELS)).replace(now, "S.anThins=this.quality!==\"low\";" + now)
    tiles = re.compile(r"const ([\w$]+)=new ([\w$]+);for\(const l of t\)\{const c=new ([\w$]+)\(sy\(l\),anM\[l\.wing\|\|0\]\);c\.receiveShadow=!0,c\.name=\"terrain\",\1\.add\(c\)\}")
    shape = re.compile(r"function sy\(\{pos:i,nor:t,uv:e,idx:n\}\)\{const s=new ([\w$]+);return s\.setAttribute\(\"position\",new ([\w$]+)\(i,3\)\)")
    put = "this.scene.add(ry(S,M,m,this.tide,T,E))"
    look = re.compile(r"(\(_=this\.trees\)==null\|\|_\.updateLod\(([\w$]+)\.position,u,f\.trees\),)")
    for what, n in (("the ground's squares", len(tiles.findall(b))), ("a square's shape", len(shape.findall(b))), ("where the ground goes in", b.count(put)), ("where the trees pick their level", len(look.findall(b)))):
        if n != 1:
            raise SystemExit("Can't find %s for the far ground (%d matches)." % (what, n))
    code = FAR_GROUND.replace("@M", tiles.search(b).group(3))
    b = tiles.sub(lambda q: q.group(0)[:-1].replace(";for(", ",anFarG=i.anThins?new anFarGround(i.dx<15?%s:%s):null;for(" % FAR_LEVELS, 1) + ";anFarG&&anFarG.add({0},c,l,sy)}}{0}.anFar=anFarG;".format(q.group(1)), b, count=1)
    b = b.replace(put, "S.anThins=this.quality!==\"low\";this.scene.add(this.anGround=ry(S,M,m,this.tide,T,E))")
    b = look.sub(lambda q: "%sthis.anGround?.anFar?.update(%s.position)," % (q.group(1), q.group(2)), b, count=1)
    at = b.find("function sy(")
    return b[:at] + code + b[at:]


TREES_FOOT_MARK, TREES_FOOT_WAS = "/*anTreesFoot2*/", "/*anTreesFoot1*/"
# how much of each distance is left when you're on foot
TREES_FOOT = 0.8
# and none past this, in metres
TREES_END = 1800


def apply_trees_on_foot(b):
    """Inverloch's: on foot, the trees change to their plainer shapes, and stop being drawn, a fifth nearer than they did (Ash, 29 December 2026: "If on foot, decrease the
    render trees distance a bit"). At High that's 188, 568 and 3,040 m, where it was 235, 710 and 3,800; at Low, on a phone, 80, 304 and 1,760, from 100, 380 and 2,200. From
    head height the far ones are behind houses and hills anyway. Driving, flying and in Sky view nothing's different. The app says which it is (`anOnFoot`), asked when the
    trees pick their level, as they do each frame. Nothing's loaded or let go of: it's which of the shapes already there are shown.
    Since 30 December 2026 (Ash: "Look at reducing draw distance of intense things") none are drawn past 1,800 m on foot. On a computer at High the ones past that were 109,000 triangles of a
    frame and one dot in 10,000 of the picture; from the jetty, where you see most of the hills, one in 3,000."""
    if TREES_FOOT_MARK in b:
        return b
    now = "Math.min(q*%s,%s)" % (TREES_FOOT, TREES_END)
    if TREES_FOOT_WAS in b:  # (the first go of this, 29 December: the fifth, and no end)
        was = TREES_FOOT_WAS + "globalThis.anOnFoot?.()?(f.anFoot??=f.trees.map(q=>q*%s)):f.trees" % TREES_FOOT
        if b.count(was) != 1:
            raise SystemExit("Can't find the trees on foot to do again.")
        return b.replace(was, was.replace(TREES_FOOT_WAS, TREES_FOOT_MARK).replace("q=>q*%s" % TREES_FOOT, "q=>" + now))
    look = re.compile(r"(\(_=this\.trees\)==null\|\|_\.updateLod\(([\w$]+)\.position,u,)f\.trees\),")
    if len(look.findall(b)) != 1:
        raise SystemExit("Can't find where the trees pick their level (%d matches)." % len(look.findall(b)))
    return look.sub(lambda q: "%s%sglobalThis.anOnFoot?.()?(f.anFoot??=f.trees.map(q=>%s)):f.trees)," % (q.group(1), TREES_FOOT_MARK, now), b, count=1)


TREES_ONCE_MARK = "/*anTreesOnce1*/"


def apply_trees_once(b):
    """Inverloch's: where each tree stands is kept once for its three shapes (Ash, 29 December 2026, of the memory check: "Store each tree's position once"). A tree has a full shape, a
    plainer one and a far one, each a list of copies, and each list had a place and a colour of its own for every tree: 76 bytes, three times over, in the page and again on the graphics
    chip. Now the plainer two use the full one's. Only one of the three is ever drawn at a time, for a whole 650 m square. The fourth list, which draws four squares' far trees in one go, is still its own.
    A roadside tree near you gives way to a finer one, by shrinking its copy in the full list to nothing: that's put back before the square changes shape, so the other two never see it. But anything
    that reads or changes the lists itself (taking a tree out with the pencil: town3d/edit-things.mjs) asks for `settle` first, which puts them all back."""
    if TREES_ONCE_MARK in b:
        return b
    swaps = [
        ("const C=new je(T[w],l,L.length);return C.name=[\"tree-near\",\"tree-mid\",\"tree-far\"][E],C});", "const C=new je(T[w],l,E?0:L.length);return C.name=[\"tree-near\",\"tree-mid\",\"tree-far\"][E],C});"),
        ("for(const G of S)G.setMatrixAt(T,p),G.setColorAt(T,x);", "S[0].setMatrixAt(T,p),S[0].setColorAt(T,x);"),
        ("a.push(new uf(S.map(T=>[T]),r)),anFar.push(", TREES_ONCE_MARK + "for(const G of[S[1],S[2]])G.count=L.length,G.instanceMatrix=S[0].instanceMatrix,G.instanceColor=S[0].instanceColor;a.push(new uf(S.map(T=>[T]),r)),anFar.push("),
        ("const anTree=new anTrees(r,anFar);return{group:r,count:y,", "const anTree=new anTrees(r,anFar);return{group:r,count:y,settle(){c&&(c.show([]),c.previous.set(1/0,1/0,1/0))},"),
    ]
    for a, _ in swaps:
        if b.count(a) != 1:
            raise SystemExit("Can't find where the trees are planted (%d matches of %s)." % (b.count(a), a[:60]))
    for a, c in swaps:
        b = b.replace(a, c)
    return b


ROOFS_MARK = "/*anRoofs1*/"


def apply_roofs(b):
    """Inverloch's: the flat roofs in the town centre have what's on a real one (Ash, 29 December 2026: "Can you add a little more detail to building roofs in the Inverloch
    city"). The model gave each a plain slab, a parapet as thin as paper and a grey box or two. Within 420 m of the middle of town each now gets the app's `anRoofDetail` too:
    capping, a gutter, the sheeting's ribs, skylights, vents, fans on those boxes. Into the same piece as its building, so nothing more to draw, only more triangles. It rolls
    its own dice, so every building's colours and windows are what they were. A phone gets half as many."""
    if ROOFS_MARK in b:
        return b
    loop = "const E=Math.min(6,Math.floor(f/220));for(let C=0;C<E;C++){"
    unit = "&&i.box(z-1.1,_,G-.8,z+1.1,_+.9,G+.8,P(11120304))}}"
    if b.count(loop) != 1 or b.count(unit) != 1:
        raise SystemExit("Can't find what's on the flat roofs (%d and %d matches)." % (b.count(loop), b.count(unit)))
    b = b.replace(loop, ROOFS_MARK + "const anU=[];" + loop)
    return b.replace(unit, "&&(anU.push(z,G),i.box(z-1.1,_,G-.8,z+1.1,_+.9,G+.8,P(11120304)))}m&&globalThis.anRoofDetail?.(a,_-.05,{roof:T,wall:Wt(S,.96),rim:.5,units:anU,few:!!globalThis.anRoofFew},(...q)=>i.quad(...q))}")


FEWER_MARK = "/*anFewer1*/"


def apply_fewer(b):
    """Inverloch's: fewer parked cars, and people who are left out aren't made (Ash, 29 December 2026: "another 30% less people walking around me in inverloch plz, save on
    memory", then "remove about 25% of parked cars aswell"). Every parked car, the model's own and the app's, comes through `addParkedShape`: the ones the app's `anFewerCars`
    names are dropped there, before anything's made for them, so they're not in the lists you walk into, get into or hide either. And somebody `anNoPeople` leaves out was
    still made, a thousandth of the size: four shapes each, moved and sent to the graphics chip with the rest. Now they, and the umbrellas, are dropped before anyone's made."""
    if FEWER_MARK in b:
        return b
    park = "addParkedShape(t,e){if(!t.length)return;"
    folk = "const w=l.length/3,S=new ae;"
    if b.count(park) != 1 or b.count(folk) != 1:
        raise SystemExit("Can't find where the cars and people are made (%d and %d matches)." % (b.count(park), b.count(folk)))
    b = b.replace(park, "addParkedShape(t,e){" + FEWER_MARK + "const anGo=globalThis.anFewerCars;anGo&&(t=t.filter(q=>!anGo(q.x,q.z)));if(!t.length)return;")
    return b.replace(folk, "if(globalThis.anNoPeople){const no=globalThis.anNoPeople;let k=0;for(let i=0;i<l.length/3;i++)if(!no(Math.fround(l[i*3]),Math.fround(l[i*3+2]))){l[k*3]=l[i*3],l[k*3+1]=l[i*3+1],l[k*3+2]=l[i*3+2],h[k]=h[i],u[k]=u[i],k++}l.length=k*3,h.length=u.length=k;k=0;for(let i=0;i<c.length/3;i++)if(!no(Math.fround(c[i*3]),Math.fround(c[i*3+2]))){for(let j=0;j<3;j++)c[k*3+j]=c[i*3+j];k++}c.length=k*3}" + folk)


WIDE_MARK = "/*anWide1*/"
WIDE = (300, 1200)  # (a piece over this many metres across is cut as well, if it has more triangles than this)
WIDE_TOWN = 5000  # (the streets' and the houses' own, which are few and big: at 1,200 they came to 1,200 more lists for the graphics chip, about 9 MB on an iPhone, for 3% fewer triangles)
# is a piece all low: paving, a lawn, a kerb? Not if anything in it stands half a metre or more (up to 1,500 of its triangles are asked)
LOW = r"""function anLow(d){const g=d.geometry,P=g.attributes.position?.array,I=g.index?.array,n=P?(I?I.length:P.length/3)/3|0:0;if(!n||!(d.matrix.elements[5]>.99))return!1;
for(let t=0,s=Math.max(1,n/1500|0);t<n;t+=s){const a=(I?I[t*3]:t*3)*3,b=(I?I[t*3+1]:t*3+1)*3,c=(I?I[t*3+2]:t*3+2)*3,y=P[a+1],u=P[b+1]-y,v=P[c+1]-y;if(Math.max(u,v,0)-Math.min(u,v,0)<.5)continue;
const ux=P[b]-P[a],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vz=P[c+2]-P[a+2],x=u*vz-uz*v,h=uz*vx-ux*vz,z=ux*v-u*vx;if(Math.abs(h)<.7*Math.hypot(x,h,z))return!1}return!0}
"""


def apply_wide(b):
    """Inverloch's: nothing's as wide as the town any more (Ash, 30 December 2026: "do a mem check of inverloch. trying to make less laggy but without decreasing detail of buildings. Look at
    reducing draw distance of intense things"). What reaches right across town is in view whichever way you look, so all of it was drawn, in every frame, and again for the shadows: 67 pieces and 420,000
    triangles that apply_blocks left whole. It cut only what had over 9,000 triangles, so the lines on half the town's roads (13,000 and 10,000, under the streets' 16,000) stayed one piece each, 8 km across.
    And it left whatever has an onMesh, which is most of what the places on Rod's list are made of: one piece of 53,000, one of 33,000. Now a piece over 300 m across with more than 1,200 triangles
    is halved till it isn't (5,000 for the streets and the houses). A part that says `cut` is cut though it has an onMesh: say it when all that does is change the look (its blocks share the material), and never when it keeps the mesh to
    move or bend it. Asphalt laid on the ground is cut too. The town keeps where it lies, for how high the road is (`anRoad`), and only that.
    Not one triangle is moved, changed or left out: farThings and smallThings (town3d/join-parts.mjs) then have pieces small enough to leave out. What's all low (`low`: paving, lawns, kerbs) is
    told from what isn't, for farThings to stop drawing sooner, and it throws no shadow: town-wide pieces did, because the town has hills in it."""
    if WIDE_MARK in b:
        return b
    most, few = WIDE
    for old, new, what in (
        ("function anBlocks(g,most,least){", WIDE_MARK + LOW + "function anBlocks(g,most,least,wide=%d,few=%d){" % (most, few), "the block cutter"),
        ("if(n<=most||g.groups.length||", "if(n<=Math.min(most,few)||g.groups.length||", "how few triangles are left whole"),
        ("if(!(j-i>most&&Math.max(b-a,d-c)>=least)){", "const w=Math.max(b-a,d-c);if(!(j-i>most&&w>=least||j-i>few&&w>=wide)){", "where the cutting stops"),
        ("function anInBlocks(d,most,least){const L=anBlocks(d.geometry,most,least);", "function anInBlocks(d,most,least,wide,few){const L=anBlocks(d.geometry,most,least,wide,few);", "what cuts a piece"),
        ("(this.roadOverlay.add(o.getAttribute(\"position\").array),o.userData.keepArrays=!0)", "(this.roadOverlay.add(d.anRoad=o.getAttribute(\"position\").array),o.userData.keepArrays=!0)", "the asphalt the app lays"),
        ("r.onMesh||r.opacity<1?e.add(d):(d.anBits=anInBlocks(d,9e3,110),e.add(...d.anBits)),(d.anBits||[d]).forEach(q=>{",
         "r.onMesh&&!r.cut||r.opacity<1?e.add(d):(d.anRoad&&(o.userData.keepArrays=!1),d.anBits=anInBlocks(d,9e3,110),d.anRoad&&d.anBits.length<2&&(o.userData.keepArrays=!0),e.add(...d.anBits)),(d.anBits||[d]).forEach(q=>{r.onGround&&(!r.onMesh||r.cut)&&(q.userData.low=anLow(q))&&(q.castShadow=!1);if(d.anRoad)return;", "where the app's parts are cut"),
        ("this.roadOverlay.remove(r.geometry.getAttribute(\"position\").array)", "this.roadOverlay.remove(r.anRoad||r.geometry.getAttribute(\"position\").array)", "where asphalt's taken up"),
    ):
        if b.count(old) != 1:
            raise SystemExit("Can't find %s (%d matches)." % (what, b.count(old)))
        b = b.replace(old, new)
    for old, n in ((",16e3,200)", 3), (",12e3,150)", 1)):
        if b.count(old) != n:
            raise SystemExit("Can't find where the streets and the houses are cut (%d matches of %s)." % (b.count(old), old))
        b = b.replace(old, "%s,%d,%d)" % (old[:-1], most, WIDE_TOWN))
    return b


GROUND_PACK_MARK = "/*anGroundPack1*/"


def apply_ground_pack(b):
    """Inverloch's: its ground pictures, packed for the graphics chip (Ash, 29 December 2026, of the memory check: "Compress the ground pictures"). The whole-town picture, the
    coast's two and the town centre's close-up are asked of the app's `anGroundPack` first (town3d/ground-pack.mjs), which gives back a texture that's a quarter of the size, or
    nothing if this chip can't read one, and then they load as they always have. A packed one brings its own smaller copies: the chip can't make them."""
    if GROUND_PACK_MARK in b:
        return b
    v = r"([\w$]+)"
    def swap(b, look, put, what):
        n = len(re.findall(look, b))
        if n != 1:
            raise SystemExit("Can't find %s (%d matches)." % (what, n))
        return re.sub(look, put, b, count=1)
    # (what's lawn, what's paved and what's sand goes by the picture an eighth of the size, and a shade either way moves their edges: a packed one brings that along as it is. The
    # ground's drawing already reads 16 pictures, as many as an iPhone's chip will, so it comes in where a map layer would (`uOver`), whenever there's no layer on)
    lod = "tone = textureLod(map, vMapUv, 3.0).rgb; wide = textureLod(map, vMapUv, 4.0).rgb;"
    if b.count(lod) != 1 or b.count("anT||o.color.set(0x7c8c52);") != 1 or b.count("uniform float uOverShade;\n") != 1:
        raise SystemExit("Can't find where the ground's colour is read.")
    b = b.replace(lod, "tone = anTone(3.0).rgb; wide = anTone(4.0).rgb;").replace("anT||o.color.set(0x7c8c52);", "anT||o.color.set(0x7c8c52);anT&&anT.anTone&&(o.defines.AN_TONE=1);")
    b = b.replace("uniform float uOverShade;\n", "uniform float uOverShade;\n#ifdef AN_TONE\n#define anTone(l) (uOverOn > 0.0 ? textureLod(map, vMapUv, l) : textureLod(uOver, vMapUv, (l) - 3.0))\n#else\n#define anTone(l) textureLod(map, vMapUv, l)\n#endif\n")
    b = swap(b, r"l\.uniforms\.uOver=" + v + r"\.map,", r"l.uniforms.uOver=anT&&anT.anTone?{get value(){return!anC&&\1.on.value>0?\1.map.value:anT.anTone},set value(q){}}:\1.map,", "the ground's map layers")
    # (the class a texture is, and the two places a ground picture is loaded)
    b = swap(b, r"let c;try\{c=await " + v + r"\(this\.opts\.assets,", GROUND_PACK_MARK + r"globalThis.anGroundPack?.use(t.getContext());let c;try{c=await \1(this.opts.assets,", "where the model's data is asked for")
    tex = re.search(r"const a=new " + v + r"\(o\);a\.flipY=!\(\"close\"in o\),a\.colorSpace=" + v + r",a\.anisotropy=this\.anisotropy,", b)
    if not tex:
        raise SystemExit("Can't find where a close-up ground picture is made.")
    T = tex.group(1)
    b = swap(b, r"\(q,k\)=>new " + v + r"\(\)\.loadAsync\(q\)\.catch\(", lambda m: "(q,k)=>Promise.resolve(globalThis.anGroundPack?.picture(new URL(q,document.baseURI).href,%s)).then(anT=>anT||new %s().loadAsync(q)).catch(" % (T, m.group(1)), "where the ground picture is loaded")
    b = swap(b, r"q\.anisotropy=8,q\.generateMipmaps=!0,", "q.anisotropy=8,q.generateMipmaps=!q.isCompressedTexture,", "how the ground picture is drawn from afar")
    b = swap(b, r"this\.worker\.run\(\{kind:\"detail\",url:e\},\(\)=>" + v + r"\(e,r\),r\)\.then\(o=>\{",
             lambda m: "Promise.resolve(globalThis.anGroundPack?.picture(e,%s,r)).then(anT=>anT||this.worker.run({kind:\"detail\",url:e},()=>%s(e,r),r)).then(o=>{" % (T, m.group(1)), "where a close-up ground picture is loaded")
    return swap(b, r"const a=new " + v + r"\(o\);a\.flipY=!\(\"close\"in o\),a\.colorSpace=" + v + r",a\.anisotropy=this\.anisotropy,a\.generateMipmaps=!0,a\.minFilter=" + v + r",a\.needsUpdate=!0,a\.onUpdate=\(\)=>" + v + r"\(o\),",
                r'const a=o.isTexture?o:new \1(o);a.anisotropy=this.anisotropy,o.isTexture||(a.flipY=!("close"in o),a.colorSpace=\2,a.generateMipmaps=!0,a.minFilter=\3,a.needsUpdate=!0,a.onUpdate=()=>\4(o)),', "how a close-up ground picture is made")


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
            out = apply_own_beach(apply_own_rainbow(apply_own_gardens(apply_glade_bank(apply_wider(apply_limbs(apply_roof_units(apply_no_posts(apply_own_ramp(apply_park_flat(apply_own_club(apply_own_islands(apply_bits(apply_corner_middle(apply_corner_posts(apply_windows(apply_awnings(apply_lane_under(apply_no_give_way(apply_no_dash(apply_street_ends(apply_no_cracks(apply_street_index(apply_unplaced(apply_cars_near(apply_insides(apply_no_people(apply_part_hook(apply_grass_low(apply_poles(apply_bare(out)))))))))))))))))))))))))))))))
            out = apply_wide(apply_ground_pack(apply_trees_once(apply_fewer(apply_roofs(apply_trees_on_foot(apply_far_ground(apply_own_jetty(apply_seams(apply_binspots(apply_binlids(apply_binweek(apply_inlet_light(apply_inlet(apply_more(apply_trim(apply_cast(apply_bins(apply_plain(apply_pack(apply_batches(apply_blocks(apply_decks(apply_settle(out))))))))))))))))))))))))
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
