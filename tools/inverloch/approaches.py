"""Powlett Street's roundabout and its four approaches: what fills the asphalt out to a smooth edge, the grass islands between the lanes, and the highway's edge
lines. Writes town3d/inverloch-approach.mjs, which town3d/inverloch-streets.mjs builds from (installApproach), and tools/inverloch/approach-edges.json, which
road-lines.mjs paints.

    python3 tools/inverloch/approaches.py            # after a change to town.json's streets round here; then road-lines.mjs and kerbs.py
    python3 tools/inverloch/approaches.py --plot out.png

Ash, 23 December 2026, with four pictures: "Fix how the road connects and the lines", "Fix grass rendering on concrete", "Barrier is too high", "I don't like the
gravel look, use grass or road as appropriate". The islands were pale concrete, 0.6 m over the road so the ground didn't come up through them; the lines beside
them were in pieces that didn't meet; and where two lanes became one road the asphalt pinched to 5 m.

Nothing here comes from a photo. The streets' own points (town.json, OpenStreetMap) say where the lanes are, asphalt.py how the model lays them.
"""
import json, math, os, sys

import numpy as np
import shapely
from shapely.geometry import LineString, MultiLineString, Point, Polygon, box
from shapely.ops import linemerge

HERE = os.path.dirname(os.path.abspath(__file__)); TOWN3D = os.path.join(HERE, "..", "..", "town3d"); sys.path.insert(0, HERE)
import asphalt

HUB = (-723.3, -1108.5)
INSET = .5                 # metres from the asphalt's edge to the middle of the edge line
# the highway's two lanes by station: [x, the north lane's z, the south lane's z], as invBassHighway (app.html) lays its seal between them
WEST = [[-910, -1069.5, -1062.5], [-871, -1080.1, -1072.1], [-842, -1087.4, -1079.3], [-820, -1093.8, -1084.7], [-807, -1097.6, -1087], [-795, -1099.9, -1088.9], [-780, -1101.1, -1091.1], [-772, -1102.5, -1092.1], [-764, -1105.3, -1092.6], [-759, -1107.8, -1092.2], [-753, -1112.5, -1091.5]]
EAST = [[-695, -1127, -1104.4], [-689, -1126.2, -1109.7], [-682, -1125.9, -1114], [-676, -1125.9, -1116.5], [-666, -1126.8, -1118.6], [-650, -1129.4, -1120.4], [-635, -1131.8, -1123.6], [-613, -1135.8, -1129], [-598, -1138.4, -1132.9], [-561, -1145, -1142.7], [-533.9, -1149.9, -1149.9]]
HANDOVER = (-868, -570)    # x: past these invBassHighway's own edge lines take over
TAILS = (-821.6, -618.5)   # x: where the highway's two islands end, short of the side streets that come in there
NORTH = -1300              # z: past this the Kongwak road's edge lines are road-lines.mjs's, by the same rule
JOINS = (-850, -600)       # x: past these its seal is enough

# a hole in the asphalt between lanes, where the pale ground showed: by the small island at the end of A'Beckett Street (Ash: "Fix this bit of grey in middle of road")
HOLLOW = Polygon([(-53.45, -334), (-52.7, -333.95), (-52.55, -332.6), (-52.7, -331.6), (-53.05, -330.6), (-53.56, -329.77), (-54.47, -328.84), (-56.2, -330)]).buffer(.5)

town = json.load(open(os.path.join(TOWN3D, "town.json"))); names = town["names"]; roads = [r for r in town["roads"] if len(r[5]) >= 4]
name = lambda r: names[r[4]] if 0 <= r[4] < len(names) else ""
each, circles, wide, rings = asphalt.streets(roads); hub = min(rings, key=lambda g: math.hypot(g["x"] - HUB[0], g["z"] - HUB[1])); C = Point(hub["x"], hub["z"]); OUT = hub["r"] + hub["w"] / 2
near = C.buffer(260)
arms = {"Powlett Street", "Inverloch-Kongwak Road", "Wonthaggi Road", "Bass Highway"}
laid = shapely.union_all([each[id(r)] for r in roads if id(r) in each and r[1] == 0 and name(r) in arms and each[id(r)].intersects(near)] + [circles[rings.index(hub)]]).intersection(near)


def seal(st):
    """the asphalt invBassHighway lays between the lanes, and out to 9.5 m where they're close"""
    q = []
    for (x0, n0, s0), (x1, n1, s1) in zip(st, st[1:]):
        k = math.hypot(1, (n1 + s1 - n0 - s0) / (2 * (x1 - x0))); f = lambda h: 4.75 * k if h < 2.6 * k else h + 2.4 * k      # (its lanes are the model's own, 5 m wide)
        h0, h1, m0, m1 = (s0 - n0) / 2, (s1 - n1) / 2, (n0 + s0) / 2, (n1 + s1) / 2; q.append(Polygon([(x0, m0 - f(h0)), (x1, m1 - f(h1)), (x1, m1 + f(h1)), (x0, m0 + f(h0))]))
    return shapely.union_all(q)


# everything from one outside edge to the other: the lanes, what's between them, and the ring
whole = shapely.union_all([laid, seal(WEST), seal(EAST)]); whole = Polygon(max(shapely.get_parts(whole), key=lambda g: g.area).exterior)
# its edge drawn smooth: hollows a 14 m curve can't get into are filled, then points a 3 m one can't are left as they are (they're the model's)
smooth = whole.buffer(14, quad_segs=24).buffer(-14, quad_segs=24)
# the islands: what's between the lanes, 0.3 m clear of them, with its corners rounded. No slivers: a nose ends where it's 0.6 m wide. (The lanes without the
# round ends and the curves into the ring that the model gives them: the island stands on those)
lanes = shapely.union_all([asphalt.ribbon(r, wide, {(id(r), 0): .01, (id(r), 1): .01}) for r in roads if id(r) in each and r[1] == 0 and name(r) in arms and each[id(r)].intersects(near)])
gap = shapely.make_valid(smooth.difference(shapely.union_all([lanes, C.buffer(OUT, quad_segs=48)]))).intersection(box(JOINS[0], -9e3, JOINS[1], 9e3))
hole = shapely.make_valid(smooth.difference(lanes).difference(C.buffer(OUT + .6))).intersection(box(TAILS[0] - .3, -9e3, TAILS[1] + .3, 9e3)); isles = []
for g in shapely.get_parts(hole):
    for q in shapely.get_parts(g.buffer(-.6, quad_segs=12).buffer(.3, quad_segs=12)):
        if q.area > 25 and q.distance(smooth.exterior) > 3: isles.append(Polygon(q.buffer(-.29).buffer(.29, quad_segs=12).exterior).simplify(.02))
print("islands", [(round(q.area), [round(v) for v in q.centroid.coords[0]]) for q in isles])
fill = shapely.union_all([g.buffer(.35).intersection(smooth) for g in shapely.get_parts(gap) if g.area > .3 and g.buffer(-.04).area > .1]).difference(shapely.union_all(isles).buffer(-.5))

# the edge lines: the highway's and the Kongwak road's. Powlett Street is a town street with a kerb
line = smooth.buffer(-INSET, quad_segs=24).exterior
pow_ = shapely.union_all([LineString(asphalt.pts(r)).buffer(12) for r in roads if name(r) == "Powlett Street" and each[id(r)].intersects(near)])
keep = line.difference(C.buffer(OUT + .6)).difference(pow_).difference(box(-9e3, -9e3, HANDOVER[0], 9e3)).difference(box(HANDOVER[1], -9e3, 9e3, 9e3)).difference(box(-9e3, -9e3, 9e3, NORTH))
keep = linemerge(keep) if isinstance(keep, MultiLineString) else keep; edges = []
for g in shapely.get_parts(keep):
    if g.length < 12: continue
    n = max(8, round(g.length)); p = np.array([g.interpolate(i / n, normalized=True).coords[0] for i in range(n + 1)]); k = np.exp(-.5 * (np.arange(-9, 10) / 3.5) ** 2); k /= k.sum()
    for e in (0, -1):      # the end that runs on as invBassHighway's line: eased over to exactly where that starts, in the last 20 m
        for st, x in ((WEST, HANDOVER[0]), (EAST, HANDOVER[1])):
            if abs(p[e][0] - x) > .6: continue
            (x0, n0, s0), (x1, n1, s1) = next((a, b) for a, b in zip(st, st[1:]) if a[0] <= x <= b[0]); t = (x - x0) / (x1 - x0); n_, s_ = n0 + (n1 - n0) * t, s0 + (s1 - s0) * t; k_ = math.hypot(1, (n1 + s1 - n0 - s0) / (2 * (x1 - x0)))
            z = (n_ + s_) / 2 + math.copysign(max(4 * k_, (s_ - n_) / 2 + 2 * k_), p[e][1] - (n_ + s_) / 2); far = np.hypot(*(p - p[e]).T); w = np.clip(1 - far / 20, 0, 1) ** 2; p[:, 1] += (z - p[e][1]) * w; 
    pad = np.vstack([2 * p[0] - p[9:0:-1], p, 2 * p[-1] - p[-2:-11:-1]]); p = np.stack([np.convolve(pad[:, i], k, "valid") for i in (0, 1)], 1); edges.append(LineString(p).simplify(.025))
print("edge lines", [(round(e.length), [round(v) for v in e.coords[0]], [round(v) for v in e.coords[-1]]) for e in edges])


def cut(poly, size):
    """a polygon in triangles no bigger than `size` across, so each lies close to the ground"""
    x0, y0, x1, y1 = poly.bounds; out = []
    for i in range(math.floor(x0 / size), math.ceil(x1 / size)):
        for j in range(math.floor(y0 / size), math.ceil(y1 / size)):
            for g in shapely.get_parts(shapely.make_valid(poly.intersection(box(i * size, j * size, (i + 1) * size, (j + 1) * size)))):
                if g.geom_type != "Polygon" or g.area < 1e-3: continue
                for t in shapely.get_parts(shapely.constrained_delaunay_triangles(g)): out.append(np.array(t.exterior.coords)[:3])
    return np.array(out)


cm = lambda a: [int(v) for v in np.round(np.asarray(a, float).ravel() * 100)]
F, H, T = cut(fill, 3), cut(HOLLOW, 3), cut(shapely.union_all([q.buffer(-.18) for q in isles]), 2.5)
rim = lambda q: shapely.segmentize(q.exterior, 1.5)
if "--plot" in sys.argv:
    import cv2
    x0, z0, s = -930, -1260, 6; img = np.full((int(280 * s), int(420 * s), 3), (70, 130, 80), np.uint8); P = lambda g: np.round((np.asarray(g.coords)[:, :2] - [x0, z0]) * s * 16).astype(np.int32)
    for g, c in ((laid, (60, 56, 54)), (fill, (60, 60, 160))):
        for q in shapely.get_parts(g): cv2.fillPoly(img, [P(q.exterior), *[P(i) for i in q.interiors]], c, cv2.LINE_AA, 4)
    for q in isles: cv2.fillPoly(img, [P(q.exterior)], (60, 190, 90), cv2.LINE_AA, 4)
    for e in edges: cv2.polylines(img, [P(e)], False, (255, 255, 255), 1, cv2.LINE_AA, 4)
    cv2.imwrite(sys.argv[sys.argv.index("--plot") + 1], img); sys.exit()
json.dump([[round(v, 2) for v in (*a, *b)] for e in edges for a, b in zip(e.coords, e.coords[1:])], open(os.path.join(HERE, "approach-edges.json"), "w"), separators=(",", ":"))
open(os.path.join(TOWN3D, "inverloch-approach.mjs"), "w").write(
    "// Written by tools/inverloch/approaches.py: don't edit it, change that and run it again. Powlett Street's roundabout on the highway, in whole centimetres: the\n"
    "// asphalt that fills its edges out (FILL: triangles, x and z), and its grass islands (TOPS: triangles; RIMS: each one's edge, round it).\n"
    "// HOLLOW: a hole between lanes at the end of A'Beckett Street, filled.\n"
    f"export const HOLLOW = {json.dumps(cm(H), separators=(',', ':'))};\nexport const HUB = {json.dumps([round(hub['x'], 2), round(hub['z'], 2)])};\nexport const FILL = {json.dumps(cm(F), separators=(',', ':'))};\nexport const TOPS = {json.dumps(cm(T), separators=(',', ':'))};\n"
    f"export const RIMS = {json.dumps([cm(np.array(rim(q).coords)[:-1]) for q in isles], separators=(',', ':'))};\n")
print("fill %d triangles, islands %d" % (len(F), len(T)))
