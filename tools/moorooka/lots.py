#!/usr/bin/env python3
"""Moorooka's car parks: bays, kerbs, gardens and ways in (Ash, 24 December 2026: "Spin up lots of agents to assign work not done yet"; job 10 of the plan, "Car parks").
Writes the numbers in town3d/moorooka-lots.mjs, which draws them. Change a car park here, not there.

    python3 tools/moorooka/lots.py            work them out, check them, and write the numbers
    python3 tools/moorooka/lots.py --check    only check them, and that the file is what this writes
    python3 tools/moorooka/lots.py --cars     put the town's parked cars in the bays (town3d/moorooka/town.json), then run tools/moorooka/versions.py
    python3 tools/moorooka/lots.py --plan DIR a picture of each from above, to look at

It stops if a bay is off the sealed ground, in a garden, a building, a fence or a canopy's post, over another bay, under a tree or somebody who stands there, or has less than
5.8 m to drive in behind it; if a car can't get from the street to it; if a kerb has lawn on its driving side; if a plant hangs over a bay; or if one of the lines the ground
pictures already have (`marks` in surface/index.json) runs through a bay. Needs numpy, pillow, scipy and shapely.

Where each one comes from is over it, below. Some are laid out from a picture; the rest are by rule: bays 2.6 m by 5.4 m, at least 5.8 m behind them, a garden on the ends of a
row, a kerb where lawn or a garden meets the asphalt, and the ways in where the ground pictures have a crossing. The edges are the ground pictures' own (surface/*.webp), and so
are the lines already painted in them: those are used as they are, and only what's missing is drawn.

Metres: x east, z south. A frame F(u, v) measures along an edge (u) and out from it (v).
"""
import base64, json, math, re, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
from shapely import affinity, contains_xy
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[2]
MOO, OUT = ROOT / "town3d/moorooka", ROOT / "town3d/moorooka-lots.mjs"
TOWN = json.loads((MOO / "town.json").read_text(encoding="utf8"))
APP = (ROOT / "app.html").read_text(encoding="utf8")
SX, SZ = TOWN["meta"]["size"]
LOTS, bad = [], []


# ---------------------------------------------------------------- the ground, and what stands on it
def packed(key, k):
    return np.frombuffer(base64.b64decode(TOWN[key]), "<i2").reshape(-1, k).astype(float)


def outlines():
    raw, i, out = np.frombuffer(base64.b64decode(TOWN["buildings"]), "<i2").astype(int), 0, []
    while i < len(raw):
        n = raw[i]; out.append([(float(x) / 10, float(z) / 10) for x, z in raw[i + 7:i + 7 + 2 * n].reshape(-1, 2)]); i += 7 + 2 * n
    return out


HOMES = [p for p in outlines() if len(p) > 2]
MARKS = [tuple(v / 10 for v in q) for q in np.array(json.loads((MOO / "surface/index.json").read_text(encoding="utf8"))["marks"], float).reshape(-1, 4)]
FENCES = [LineString([f[:2] / 10, f[2:] / 10]) for f in packed("fences", 4)]
TREES = packed("trees", 3)[:, :2] / 4
YARDS = np.fromfile(MOO / "yards.bin", "<i2").reshape(-1, 6).astype(float)  # (kind, x, z, which way, two sizes: tools/moorooka/driveway_things.py)
RES = 5  # (dots to the metre: the ground pictures' own)


def fronts():
    """the front fences seen in Street View, that the app draws (MOO_LITE in app.html), in pieces either side of their openings, and the low ones in yards.bin. In the game you go straight through
    them, so driving it doesn't show one that's across a way in: this has to"""
    out, a = [LineString([q[1:3] / 10, q[4:6] / 10]) for q in YARDS if q[0] == 13 and (q[1:3] != q[4:6]).any()], APP.index("const MOO_LITE = [")
    for m in re.finditer(r"\{ N: \[(-?[\d.]+), (-?[\d.]+)\], S: \[(-?[\d.]+), (-?[\d.]+)\][^\n]*", APP[a:APP.index("\n  ];", a)]):
        row, (nx, nz, sx, sz) = m[0], map(float, m.groups()); l = math.hypot(sx - nx, sz - nz)
        if " f: [" not in row or " strip: true" in row or l < 1:  # (strip: moorooka-strip.mjs draws that one)
            continue
        num = lambda k, other: float(q[1]) if (q := re.search(r" %s: (-?[\d.]+)" % k, row)) else other; some = lambda k: json.loads(q[1]) if (q := re.search(r" %s: (\[[^:]*\])[ ,]" % k, row)) else []
        at, end, d, gap = num("from", 0), num("to", l), some("d"), some("gap"); cuts = sorted(some("c") + [q[:2] for q in (d, gap) if q and (len(q) < 3 or q[2] >= 0)]); u = ((sx - nx) / l, (sz - nz) / l)
        for c in cuts + [[end, end]]:
            if min(c[0], end) > at + .2:
                out.append(LineString([(nx + u[0] * t + u[1] * .25, nz + u[1] * t - u[0] * .25) for t in (at, min(c[0], end))]))
            at = max(at, c[1])
    return out


FRONTS = fronts()


def kinds(x0, z0, x1, z1):
    """what the ground is, RES dots to the metre: 1 lawn, 2 asphalt, 3 concrete, 0 anything else"""
    w, h, cw, ch = round((x1 - x0) * RES), round((z1 - z0) * RES), SX / 16, SZ / 16
    xs, zs, out = x0 + (np.arange(w) + .5) / RES + SX / 2, z0 + (np.arange(h) + .5) / RES + SZ / 2, np.zeros((h, w), np.uint8)
    for r in range(int(zs[0] // ch), int(zs[-1] // ch) + 1):
        for c in range(int(xs[0] // cw), int(xs[-1] // cw) + 1):
            q = np.asarray(Image.open(MOO / f"surface/{r}_{c}.webp").convert("RGB")); n = q.shape[0]; k = q.argmax(2) + 1; k[q.max(2) <= 128] = 0
            a, b = (zs // ch) == r, (xs // cw) == c
            out[np.ix_(a, b)] = k[np.ix_(np.clip(((zs[a] - r * ch) / ch * n).astype(int), 0, n - 1), np.clip(((xs[b] - c * cw) / cw * n).astype(int), 0, n - 1))]
    return out


def survey(x, z):
    """the survey's building whose corners' middle is there (as `at` in MOO_STYLE, app.html, names it)"""
    p = min(HOMES, key=lambda p: math.dist((sum(q[0] for q in p) / len(p), sum(q[1] for q in p) / len(p)), (x, z)))
    assert math.dist((sum(q[0] for q in p) / len(p), sum(q[1] for q in p) / len(p)), (x, z)) < 1, (x, z)
    return p


def yard_thing(q):
    """the ground a yard thing takes up: a row of shrubs (12) runs on from its place, the way it points, for its first size in centimetres; anything else is taken as a spot 40 cm round"""
    a, l = math.radians(q[3] / 10), q[4] / 100 if q[0] == 12 else 0; x, z = q[1:3] / 10
    return LineString([(x, z), (x + math.sin(a) * l, z + math.cos(a) * l)]).buffer(.45) if l else Point(x, z).buffer(.4)


def canopy_posts(e):
    """where the model stands a servo canopy's posts (anCanopy in moorooka-model.js: two rows down the box round its outline)"""
    best = None
    for (ax, az), (bx, bz) in zip(e, e[1:] + e[:1]):
        l = math.hypot(bx - ax, bz - az)
        if l < .5:
            continue
        r, a = (bx - ax) / l, (bz - az) / l; p, g = [x * r + z * a for x, z in e], [-x * a + z * r for x, z in e]; area = (max(p) - min(p)) * (max(g) - min(g))
        if best is None or area < best[0]:
            d, m = (min(p) + max(p)) / 2, (min(g) + max(g)) / 2; best = area, d * r - m * a, d * a + m * r, max(p) - min(p), max(g) - min(g), math.atan2(-a, r)
    _, cx, cz, w, d, h = best; W, V, along = math.cos(h), math.sin(h), w >= d; long, short = max(w, d), min(w, d); n = max(2, round(long / 8)); out = []
    for q in range(n):
        for side in (-.22, .22):
            a, b = (q + .5) / n * long - long / 2, side * short; H, X = (a, b) if along else (b, a); out.append((cx + H * W + X * V, cz - H * V + X * W))
    return out


# ---------------------------------------------------------------- laying one out
class Frame:
    """measured from the point o along to the point `to` (u), and out from that line towards the point `side` (v)"""
    def __init__(s, o, to, side):
        s.o, l = o, math.dist(o, to); s.len, s.u = l, ((to[0] - o[0]) / l, (to[1] - o[1]) / l); s.v = (-s.u[1], s.u[0])
        if (side[0] - o[0]) * s.v[0] + (side[1] - o[1]) * s.v[1] < 0:
            s.v = (s.u[1], -s.u[0])

    def __call__(s, u, v, *more):
        return (s.o[0] + s.u[0] * u + s.v[0] * v, s.o[1] + s.u[1] * u + s.v[1] * v, *more)


def row(F, u0, v0, v1, n, w=2.6, lean=0, accessible=(), hatch=(), stops=False, fill=.5, empty=(), size=None, along=False):
    """n bays side by side from u0, their noses on the line v0 and their tails on v1. lean: how much further along the tails are (angle parking). accessible: the bays with the sign.
    hatch: the ones striped to keep clear. stops: wheel stops. fill: how many of them have a car, of those that may. empty: bays never given one. size: {bay: its own width}.
    along: end to end instead, along a wall or a kerb: w is how long each is then, and v1 the side you drive in from"""
    at, W = [u0], [(size or {}).get(i, w) for i in range(n)]
    for q in W:
        at.append(at[-1] + q)
    return dict(F=F, at=at, v0=v0, v1=v1, lean=lean, accessible=set(accessible), hatch=set(hatch), stops=stops, fill=fill, empty=set(empty) | set(accessible) | set(hatch), n=n, along=along)


def bays(r):
    F, d = r["F"], -1 if r["v0"] > r["v1"] else 1; out = []
    for i in range(r["n"]):
        a, b, k = r["at"][i], r["at"][i + 1], r["lean"]; p = [F(a, r["v0"]), F(b, r["v0"]), F(b + k, r["v1"]), F(a + k, r["v1"])]
        nose, tail = [((p[i][0] + p[j][0]) / 2, (p[i][1] + p[j][1]) / 2) for i, j in (((1, 2), (0, 3)) if r["along"] else ((0, 1), (2, 3)))]; l = math.dist(nose, tail)
        out.append(dict(p=p, nose=nose, tail=tail, dir=((nose[0] - tail[0]) / l, (nose[1] - tail[1]) / l), len=l, mid=((nose[0] + tail[0]) / 2, (nose[1] + tail[1]) / 2), hatch=i in r["hatch"], accessible=i in r["accessible"], empty=i in r["empty"]))
    return out


def lot(name, source, at, rows, kerbs=(), beds=(), strokes=(), shapes=(), slabs=(), canopy=None, ways=(), sweep=(), solid=(), clear=5.8):
    """source: what it's laid out from. at: its middle. kerbs: [points (x, z, corner radius), what's behind it, a point on the driving side if both sides are sealed].
    beds: gardens (bed()). strokes: painted lines [a, b, width]. shapes: arrows' heads. slabs: concrete laid on the ground, a forecourt or a crossing over the verge (as far as the back of the road's
    kerb; then put it in LAID, in kerb_drops.py, which lowers the kerb). canopy: a servo's
    outline, whose pad the model lays. ways: a point in the street outside each way in. sweep: the ground to clear of badly parked cars. solid: walls the survey doesn't have.
    clear: metres to drive in behind a bay"""
    LOTS.append(dict(name=name, source=source, at=at, rows=list(rows), kerbs=[list(k) + [None] * (3 - len(k)) for k in kerbs], beds=[dict(b) for b in beds], strokes=[list(s) for s in strokes], shapes=[list(s) for s in shapes],
                     slabs=[list(s) for s in slabs], canopy=canopy, ways=list(ways), sweep=Polygon([p[:2] for p in sweep]).buffer(0), solid=[Polygon(p) for p in solid], clear=clear))


def rounded(pts, closed):
    """the line with its corners rounded"""
    out, n = [], len(pts)
    for i, p in enumerate(pts):
        r = p[2] if len(p) > 2 else 0
        if r <= 0 or not closed and i in (0, n - 1):
            out.append((p[0], p[1])); continue
        a, b = pts[i - 1], pts[(i + 1) % n]; la, lb = math.dist(p[:2], a[:2]), math.dist(p[:2], b[:2]); ua, ub = [((q[0] - p[0]) / l, (q[1] - p[1]) / l) for q, l in ((a, la), (b, lb))]
        half = math.acos(max(-1, min(1, ua[0] * ub[0] + ua[1] * ub[1]))) / 2
        if math.pi / 2 - half < .04:
            out.append((p[0], p[1])); continue
        back = min(r / math.tan(half), la * .48, lb * .48); s, e = [(p[0] + q[0] * back, p[1] + q[1] * back) for q in (ua, ub)]; m = max(2, math.ceil((math.pi - 2 * half) / .45))
        out += [tuple(s[k] * (1 - t) ** 2 + 2 * p[k] * t * (1 - t) + e[k] * t * t for k in (0, 1)) for t in (j / m for j in range(m + 1))]
    return out


def snug(pts, lawn):
    """a kerb's straight pieces, each moved over by up to 40 cm to put the lawn's own edge, in the ground pictures, under it. You drive on its left as it goes"""
    runs, out = [], []
    for a, b in zip(pts, pts[1:]):
        l = math.dist(a[:2], b[:2]); ux, uz = (b[0] - a[0]) / l, (b[1] - a[1]) / l
        edge = [e for e in (next((o for o in np.arange(.6, -.61, -.05) if lawn((a[0] + ux * t + uz * o, a[1] + uz * t - ux * o))), None) for t in np.arange(.3, l - .2, .2)) if e is not None and e < .58]
        by = min(.4, max(-.4, float(np.median(edge)) + KERB / 2)) if len(edge) >= max(4, l * 2.5) else 0; by = by if abs(by) > .04 else 0; runs.append((a[0] + uz * by, a[1] - ux * by, ux, uz, by))
    for i, p in enumerate(pts):
        (ax, az, ux, uz, d), (bx, bz, vx, vz, e) = runs[max(0, i - 1)], runs[min(len(runs) - 1, i)]; turn = ux * vz - uz * vx
        q = (p[0] + (uz * d + vz * e) / 2, p[1] - (ux * d + vx * e) / 2)
        if abs(turn) > .17:
            t = ((bx - ax) * vz - (bz - az) * vx) / turn; q = (ax + ux * t, az + uz * t)
        out.append((*q, *p[2:]))
    return out


def bed(F, pts, bushes=6, trees=(), tufts=0, top="soil"):
    """a garden with a kerb round it: its corners (u, v, radius), how many low shrubs and strappy plants, and its trees (u, v, how tall). top "path": a raised piece of footpath instead"""
    return dict(ring=[F(*p) for p in pts], bushes=bushes, tufts=tufts, trees=[F(*t) for t in trees], top=top)


def arrow(F, u, v, du, dv, long=3.2):
    """a painted arrow, its middle at u, v, pointing du, dv: the shaft and the head"""
    c, l = F(u, v), math.hypot(du, dv); d = tuple((F.u[k] * du + F.v[k] * dv) / l for k in (0, 1)); at = lambda a, b: (c[0] + d[0] * a - d[1] * b, c[1] + d[1] * a + d[0] * b); h = long / 2
    return [at(-h, 0), at(h - 1.1, 0), .16], [at(h - 1.15, -.42), at(h, 0), at(h - 1.15, .42)]


# ================================================================ the car parks
# ---- Ampol, 345 Beaudesert Road. By rule: in from Beaudesert Road, where the ground pictures have a crossing. No picture of its bays, and none seen
A = Frame((-413.07, 566.18), (-377.28, 572.53), (-390, 555))  # along its south edge from the west, and in from it
AW = Frame((-397.43, 518.48), (-409.02, 553.81), (-390, 540))  # and down its west one, from Hamilton Road
lot("Ampol, 345 Beaudesert Road", "rule", (-390, 548),
    [row(A, 4.5, .4, 5.8, 10, accessible=(0,), hatch=(1,), size={1: 2.4}, fill=.45)],
    kerbs=[([(-412.4, 566.3), (-377.28, 572.53, 1.2), (-373.5, 560.2, .4), (-369.3, 561.5)], "lawn"), ([(-367.9, 555.2), (-370.95, 554.25)], "lawn"), ([(-369.5, 547.5), (-366.14, 537.52, 2), (-365.73, 534.79, 2), (-371.1, 525.9, 3), (-379.9, 521.7)], "lawn"),
           ([(-397.43, 518.9), (-409.02, 553.81, .9), (-407.2, 554.6)], "lawn")],
    beds=[bed(A, [(30.55, .12, .2), (35.95, .12, 1), (36.6, 5.2, 1.2), (30.55, 5.2, .9)], 7, [(33.4, 2.4, 5.2)], 4), bed(AW, [(1.6, .12, .3), (33.5, .12, .3), (33.5, 1.35, .5), (1.6, 1.35, .5)], 12, tufts=9)],
    slabs=[[(-368.5, 555.0), (-362.0, 554.7), (-364.7, 563.5), (-369.7, 561.4)]], canopy=survey(-381.06, 543.81), ways=[(-359, 559.5)], sweep=[(-396.8, 518.7), (-409.02, 553.81), (-406.62, 554.83), (-409.1, 563.18), (-413.07, 566.18), (-377.28, 572.53), (-373.47, 560.46), (-368, 561.7), (-366.5, 555.6), (-371.08, 554.23), (-366.14, 537.52), (-365.73, 534.79), (-371.1, 525.9), (-379.9, 521.7)])

# ---- the 7-Eleven, 841 Ipswich Road. By rule: in from South Street, where the ground pictures have a crossing. Along Ipswich Road the asphalt runs right up to the footpath, so there's no
# kerb there: that's likely a way in too, but the ground pictures have lawn between the footpath and the road
W7 = Frame((-263.16, -1150.33), (-258.86, -1173.05), (-250, -1160))  # up its west edge from the south, by the houses
D7 = Frame((-253.55, -1148.83), (-229.39, -1166.99), (-250, -1165))  # along Ipswich Road's footpath
N7 = Frame((-242.08, -1212.78), (-256.16, -1195.76), (-240, -1195))  # its north-west edge
E7 = Frame((-238.27, -1212.04), (-223.2, -1199.32), (-240, -1195))  # and its north-east one, along South Street's lawn
lot("7-Eleven, 841 Ipswich Road", "rule", (-240, -1183),
    [row(W7, 3.2, .4, 5.8, 7, fill=.6), row(D7, 11.2, .4, 5.8, 5), row(N7, 4.6, .4, 5.8, 5, accessible=(0,), hatch=(1,), size={1: 2.4}, fill=.7), row(E7, 2.7, .4, 5.8, 4, fill=.6)],
    kerbs=[([(-215.3, -1208.3), (-223.2, -1199.32, .6), (-238.27, -1212.04, .9), (-242.08, -1212.78, .9), (-256.16, -1195.76, 1), (-257.5, -1191.2)], "lawn"),
           ([(-258.4, -1186.3), (-259.99, -1175.33, 1.5), (-258.86, -1173.05, .8), (-263.16, -1150.33, 1), (-253.55, -1148.83, 1.2), (-231.2, -1165.6)], "lawn"), ([(-212.6, -1190.25), (-218.1, -1195.16, .5), (-209.6, -1205.5)], "lawn")],
    beds=[bed(W7, [(.12, .12, .8), (3.05, .12, .2), (3.05, 5.2, .9), (.4, 5.2, .9)], 5, tufts=3), bed(D7, [(8.6, .12, .2), (11.05, .12, .2), (11.05, 5.2, .9), (8.6, 5.2, .9)], 4, tufts=3), bed(D7, [(24.35, .12, .2), (27.1, .12, .2), (27.1, 5.2, .9), (24.35, 5.2, .9)], 4, tufts=3),
          bed(N7, [(.1, .14, .5), (4.45, .12, .2), (4.45, 5.55, .9), (-1.7, 5.55, .2), (-1.7, 3.5, .4)], 7, [(1.6, 3, 5.4)], 4), bed(N7, [(17.55, .12, .2), (21.3, .12, .9), (21.3, 5.2, 1), (17.55, 5.2, .9)], 5, tufts=3), bed(E7, [(13.25, .12, .2), (18.7, .12, 1.2), (18.7, 4.6, 1.4), (13.25, 5.2, .9)], 6, [(16, 2.3, 4.9)], 4)],
    slabs=[[(-215.2, -1208.1), (-215.6, -1213.8), (-207.6, -1212.6), (-208.8, -1206.2)]], canopy=survey(-237.7, -1183.67), ways=[(-213.6, -1215.5)], sweep=[(-214, -1210), (-223.2, -1199.32), (-238.27, -1212.04), (-242.08, -1212.78), (-256.16, -1195.76), (-257.61, -1190.87), (-258.34, -1186.71), (-259.99, -1175.33), (-258.86, -1173.05), (-263.16, -1150.33), (-253.55, -1148.83), (-229.39, -1166.99), (-211.31, -1189.1), (-218.1, -1195.16), (-209.08, -1206.08)])

# ---- Liberty, Subway and Gloria Jean's, 1029 Ipswich Road. By rule: in from Michlin Street and from Dexter Street, where the ground pictures have crossings. In front of the shops there's only
# 7.8 m to the canopy, so nobody parks there
LN = Frame((-878.95, -385.6), (-854.8, -369.58), (-880, -360))  # along Dexter Street
LS = Frame((-893.61, -301.37), (-906.03, -309.39), (-890, -320))  # and along Michlin Street
lot("Liberty and Subway, 1029 Ipswich Road", "rule", (-884, -343),
    [row(LN, 2.7, .4, 5.8, 8, fill=.45), row(LS, .95, .4, 5.8, 5, accessible=(4,), hatch=(3,), size={3: 2.4}, fill=.7)],
    kerbs=[([(-881.8, -389), (-881.7, -384.45, .4), (-880.15, -384.45, .3), (-878.95, -385.35), (-854.8, -369.58, 1.5), (-851.15, -365.2, 2), (-850.5, -359.65, 1.5), (-889.74, -302.44, 2), (-893.61, -301.37, 1), (-906.03, -309.39, .8), (-909.3, -305)], "lawn"),
           ([(-889.7, -389.6), (-893.68, -383.73, 1), (-885.9, -378.65)], "lawn"), ([(-914, -308.7), (-911.55, -313.57, 1.2), (-924.0, -321.98)], "lawn")],
    beds=[bed(LN, [(.35, .12, .3), (2.55, .12, .2), (2.55, 5.2, .9), (.35, 5.2, .9)], 4, tufts=2), bed(LN, [(23.65, .12, .2), (28.2, .12, 1.8), (30.2, 5.2, 1), (23.65, 5.2, .9)], 6, [(26.2, 2.7, 5.4)], 4), bed(LS, [(.8, .12, .2), (.8, 5.2, .9), (-2.5, 5.2, .5), (-2.5, 3, 1), (-.4, .3, .8)], 4, [(-.8, 3, 4.8)], 3)],
    slabs=[[(-888.7, -389.4), (-885.3, -396.1), (-878.6, -391.4), (-881.8, -388.7)]], canopy=survey(-876.96, -340.86), ways=[(-916.5, -302.5), (-880.6, -396)], sweep=[(-889.54, -389), (-893.68, -383.73), (-885.45, -378.36), (-899, -357), (-903.44, -349.42), (-919.67, -324.26), (-925.5, -328), (-926, -323.4), (-911.55, -313.57), (-914.2, -308.4), (-909.5, -304.7), (-906.03, -309.39), (-893.61, -301.37), (-889.74, -302.44), (-848.87, -362.01), (-854.8, -369.58), (-878.95, -385.6), (-882, -389)])

# ---- 102 to 108 Beaudesert Road: the accountants, the dentist and Little Village. By rule: one row down the back fence, and two accessible bays by Little Village's wall. There's a fence all
# along Pampas Street (MOO_LITE in app.html, from Street View), so the ways in are the three drives off Beaudesert Road seen there: one was painted to the kerb already, and the other two get
# a crossing over the verge here
E2 = Frame((-158.2, -500.5), (-150.3, -459.1), (-170, -480))  # down the back fence from the north
LV = Frame((-168.8, -465.8), (-168.2, -458.0), (-160, -462))  # Little Village's back wall
F6, F8 = Frame((-195.3, -480.32), (-192.47, -465.49), (-180, -475)), Frame((-192.47, -465.49), (-190.62, -455.78), (-180, -462))  # the dentist's front and Little Village's, as in MOO_LITE
lot("102 to 108 Beaudesert Road", "rule", (-170, -480),
    [row(E2, .5, .2, 5.6, 14, fill=.4), row(LV, .1, .2, 5.6, 3, accessible=(0, 2), hatch=(1,), size={1: 2.4})],
    beds=[bed(E2, [(37.05, .32, .2), (42.35, .32, .3), (42.35, 4.9, 1.2), (37.05, 5.2, .9)], 7, [(39.9, 2.6, 5)], 4), bed(E2, [(1.4, 15.55, .5), (11.7, 15.85, .5), (11.7, 17.05, .2), (1.4, 16.8, .2)], 5, tufts=4)],
    slabs=[[f(-.2, -1.25), f(-.8, -3.76), f(4.8, -3.76), f(4.2, -1.25)] for f in (F6, F8)],
    ways=[(-205, -496.5), (-202.5, -478.8), (-199.5, -464)], sweep=[(-158.4, -501.6), (-178.6, -498.4), (-179.2, -500.6), (-196.4, -498), (-197.4, -481), (-192.9, -456), (-168.2, -457), (-150.4, -457.6), (-155.8, -487.8)])

# ---- the chemist's, 114 to 120 Beaudesert Road. From Google's view from straight above (marked 2026, with no date for when it was
# taken: it's from before the clinics' wing), laid over the survey's walls: 13 bays along the garden with wheel stops, then the lane, and
# by the shops eight bays, the accessible one, its striped side and two more, which the ground pictures had painted already. They have them 0.9 m further out than the picture does, so
# the garden's kerb is up to half a metre further out here, to leave 5.8 m to drive through (it's 6.1). The garden itself is mooChemistRow's (app.html)
C = Frame((-165.8, -429.1), (-159.5, -397.0), (-180, -415))  # down the shops' front from Pampas Street, and out from the survey's wall
lot("The chemist's, 114 to 120 Beaudesert Road", "picture", (-172, -414),
    [row(C, -1.78, 17.2, 12.3, 13, w=2.53, stops=.6, fill=.45), row(C, 2.26, 1.9, 6.5, 12, w=2.4633, accessible=(8,), hatch=(9,), stops=-1.15, fill=.75)],
    kerbs=[([(-171.8, -437), (-173.8, -435, 2), (-176, -433, 2), (-177.3, -430.9, 1), C(-1.95, 11.6, .7), C(-1.95, 17.36, .3), C(31.35, 17.36, .4), C(32.5, 13.1)], "garden", (-170, -430))],
    ways=[(-163, -449.5)], sweep=[(-171.5, -440), (-150, -444), (-150, -434), (-165, -431), (-159, -397.6), (-172, -394.8), (-177, -394.6), (-182.9, -427), (-177.6, -429), (-176, -433)])

# ---- Moorooka Square's south side, along Lyon Street. From the same view: a row on a slant along the wall, the two accessible bays nearest the doors, the raised path round the corner, the
# crossing to it, and the arrow (one way, west to east). The row by the footpath was painted already, 2 m further in than the picture has it, so the wall's row is that much shorter here. The
# two lines missing from it, and the last three bays at its west end, are carried on at the same spacing. What's by rule: how far west the wall's row goes (it's in the shade: it stops at the loading dock).
# The west side, with the hotrod and the pick-up bays, and the yard under the clinics are as they were
S = Frame((-238.7, -333.1), (-307.6, -372.4), (-260, -325))  # west along the wall from its south-east corner, and out from it
SM = Frame((-236.68, -312.93), (-271.225, -333.07), (-240, -330))  # the painted row by the footpath: along its noses from the east, and in
lot("Moorooka Square, Lyon Street side", "picture", (-268, -335),
    [row(S, 5.0, .55, 5.35, 13, w=2.75, lean=1.75, accessible=(0, 1), size={0: 2.85, 1: 2.85}, fill=.45), row(SM, 0, 0, 4.61, 26, w=2.5023, fill=.55, empty=(8,))],
    kerbs=[([S(53.9, 16.72), S(24.6, 16.8), S(22, 17.2), S(4, 17.68), S(.8, 17.28), S(-17.4, 17.25)], "lawn"), ([S(85.5, 16.1), S(61.3, 16.55)], "lawn")],
    beds=[bed(S, [(-1.0, .1, .2), (4.8, .1, .2), (6.45, 4.7, .9), (5.7, 5.4, .6), (.4, 5.4, 1.6), (-1.0, 3.6, 1.4)], 0, top="path")],
    strokes=[[S(u - 1.05, v), S(u + 1.05, v), .55] for u, v in ((8.7, 10.95), (7.35, 9.85), (6.0, 8.75), (4.65, 7.65), (3.3, 6.55))] + [arrow(S, 15, 8.5, -1, 0)[0]], shapes=[arrow(S, 15, 8.5, -1, 0)[1]],
    ways=[S(58, 24), S(-19.5, 23)], sweep=[S(-20, .2), S(-17.2, 17), S(55.5, 16.6), S(55.5, .2)])
# (the raised path and the crossing are where the picture has them along the wall, and closer in with the row)

# ---- the ones behind the shops. The walls that moorooka-strip.mjs draws there aren't the survey's, so they're given (solid)
# ---- the ward office, 122 Beaudesert Road. From the same view: a pale concrete forecourt, in from the road at its south end, and the lines of a bay on its road side (nose to the road), with room for
# one more before the palms. No accessible bay can be made out. Its concrete and its kerb are the picture's; the crossing's edges and the second bay are a guess
WO = Frame((-170.05, -367.45), (-170.55, -370.05), (-160, -369))  # along the bays' noses from the south, and in towards the office
lot("The ward office, 122 Beaudesert Road", "picture", (-165, -371),
    [row(WO, 0, 0, 5.0, 2, w=2.65, fill=.5)],
    kerbs=[([(-173.3, -363.7), (-172.4, -364.2, .5), (-175.1, -378.8, 1.2), (-164.2, -380.7)], "lawn")],
    slabs=[[(-172.5, -364.3), (-175.1, -378.7), (-156.2, -382.0), (-155.95, -380.3), (-153.85, -368.0), (-153.3, -362.1), (-164.2, -360.05), (-165.3, -361.05), (-172.9, -359.6), (-173.5, -363.6)], [(-175.2, -366.0), (-178.4, -366.5), (-177.2, -360.35), (-174.4, -360.5)]],
    ways=[(-181, -362.5)], sweep=[(-173, -360), (-175.5, -379), (-156, -382.5), (-153, -362)],
    solid=[[(-165.2, -360.9), (-165.2, -360.7), (-172.6, -359.3), (-172.7, -359.5)], [(-141.3, -364.2), (-139.5, -354.7), (-162.3, -350.4), (-164.1, -359.9)]])

# ---- behind 148 to 160 Beaudesert Road, off Wall Street. By rule: three bays against the south wall, two along the west one, and a kerb by the footpath with a gap
# to drive in, between the two letterboxes
S8 = Frame((-106.8, -270.0), (-96.0, -277.0), (-105, -280))  # along the south wall from the corner, and out from it
W8 = Frame((-109.2, -277.3), (-116.5, -288.1), (-105, -290))  # up the west wall from the south
lot("Behind 148 to 160 Beaudesert Road", "rule", (-108, -285),
    [row(S8, 2.55, .3, 5.7, 3, fill=.7), row(W8, 6.6, 1.1, 3.4, 2, w=6.2, fill=.5, along=True)],
    kerbs=[([(-110.8, -299.9), (-109.3, -297.75)], "path", (-111, -298)), ([(-105.4, -292.1), (-96.0, -278.2)], "path", (-104, -283))],
    beds=[bed(S8, [(10.5, .1, .2), (12.45, .1, .4), (12.45, 4.4, .8), (10.5, 5.1, .8)], 3, tufts=3)],
    ways=[(-103, -297)], sweep=[(-121, -295.5), (-111, -300), (-96, -277.5), (-106.8, -270), (-109, -277)],
    solid=[[(-121.1, -295.4), (-116.4, -288.3), (-133.9, -276.6), (-138.7, -283.7)], [(-116.5, -288.1), (-109.2, -277.3), (-126.6, -265.7), (-133.9, -276.5)],
           [(-110.7, -275.9), (-106.8, -270.0), (-122.5, -259.5), (-126.4, -265.4)], [(-96.0, -277.0), (-91.7, -270.4), (-118.0, -252.8), (-122.4, -259.4)]])

# ---- behind 182 to 190 Beaudesert Road, off Wall Street. By rule: a hedge runs down the footpath's side (MOO_LITE, from Street View), so the way in is its south end, and the bays are along the hedge
H9 = Frame((-54.95, -245.4), (-60.75, -213.4), (-50, -230))  # down the hedge from the north, and in from it
lot("Behind 182 to 190 Beaudesert Road", "rule", (-54, -229),
    [row(H9, 3.6, .45, 2.75, 4, w=6.2, fill=.6, along=True)],
    kerbs=[([(-47.15, -236.3), (-49.95, -218.6)], "lawn")],
    ways=[(-62.3, -205)], sweep=[(-55, -245.4), (-60.8, -213.4), (-58, -209.5), (-53.5, -210), (-45.5, -243)])

# ---- Snap Fitness, off Mayfield Road. By rule: a row along the gym's wall, two against the house's, a garden in front of the house and a kerb by the footpath with a gap to drive in
G9 = Frame((-50.9, -173.4), (-40.8, -152.1), (-30, -165))  # along the gym's wall from the north, and out from it
H2 = Frame((-28.9, -175.7), (-30.6, -165.4), (-40, -170))  # along the house's, the same way
lot("Snap Fitness, off Mayfield Road", "rule", (-39, -171),
    [row(G9, .9, .4, 5.8, 7, accessible=(0,), hatch=(1,), size={1: 2.4}, fill=.6), row(H2, .7, .4, 5.8, 2, fill=.5)],
    kerbs=[([(-48.0, -185.4), (-43.8, -184.75)], "path", (-45, -183)), ([(-36.2, -183.5), (-15.4, -179.8)], "path", (-30, -180))],
    beds=[bed(Frame((-36.2, -183.5), (-15.4, -179.8), (-30, -178)), [(7.6, .3, .3), (20.2, .3, .6), (20.2, 2.9, .6), (7.6, 2.9, 1.2)], 9, [(11, 1.6, 5), (17, 1.6, 4.6)], 6)],
    slabs=[[(-43.6, -184.6), (-44.14, -191.07), (-35.94, -189.63), (-36.6, -183.4)]], ways=[(-41, -194)], sweep=[(-48, -185), (-15, -179.5), (-15, -177), (-29, -176), (-31, -165), (-38, -157), (-42, -157), (-50.9, -173.4)],
    solid=[[(-50.6, -185.8), (-60.6, -188.4), (-71.2, -183.5), (-69.2, -176.0), (-57.1, -151.4), (-52.1, -153.9), (-40.1, -156.5), (-40.8, -152.1), (-50.9, -173.4), (-48.2, -185.4)], [(-46.5, -149.5), (-43.1, -118.1), (-21.3, -113.2), (-20.3, -144.2)]])

# ---- behind Moorooka Mall, 139 to 147 Beaudesert Road, off Radburn Lane. By rule: four bays against the long wall, straight in from the lane, and a garden in the corner behind them
M9 = Frame((-192.3, -250.6), (-168.0, -266.3), (-200, -262))  # along the long wall from the lane, and out from it
lot("Behind Moorooka Mall, off Radburn Lane", "rule", (-189, -257),
    [row(M9, .8, .3, 5.7, 4, fill=.5)],
    beds=[bed(M9, [(11.35, .1, .2), (14.9, .1, .3), (13.6, 4.6, .8), (11.35, 5.2, .9)], 6, tufts=3)],
    ways=[(-201, -252)], sweep=[(-192.3, -250.6), (-179.8, -259.8), (-191.8, -269.4), (-199, -264), (-207, -261), (-207, -255)],
    solid=[[(-185.6, -240.2), (-192.3, -250.6), (-168.0, -266.3), (-161.3, -255.9)], [(-167.5, -266.7), (-175.4, -279.0), (-179.7, -279), (-188.4, -273.4), (-191.8, -269.4), (-179.8, -260)], [(-185.4, -284.1), (-193.9, -272.5), (-193.7, -272.3), (-185.2, -284.0)]])

# ---- behind the Willow Hotel, 215 Beaudesert Road, off Radburn Lane. By rule: four bays against the wall, straight in over the footpath
R9 = Frame((-127.9, -146.2), (-117.5, -130.1), (-130, -135))  # along the wall from the north, and out from it
lot("Behind the Willow Hotel, off Radburn Lane", "rule", (-125, -136),
    [row(R9, 7.8, .3, 5.7, 4, fill=.5)],
    beds=[bed(R9, [(4.2, .1, .3), (7.65, .1, .2), (7.65, 5.1, .9), (4.2, 5.1, 1)], 6, tufts=3)],
    ways=[(-134, -128)], sweep=[(-127.9, -146.2), (-117.5, -130.1), (-124.5, -126.5), (-133, -139)],
    solid=[[(-117.5, -130.1), (-127.9, -146.2), (-100.9, -163.6), (-90.5, -147.5)], [(-135.4, -141.3), (-145.7, -157.3), (-110.7, -179.9), (-100.4, -163.9)], [(-92.3, -136.5), (-91.1, -147.6), (-126.9, -123.8), (-118.7, -110.7), (-96.8, -107.9)]])


# ================================================================ checking them
KEEP = [(-299.6, -398.8, 3.2, "the hotrod")]  # (TOWN_RIDES, app.html: where the T-rex's fight starts)
GONE = [tuple(map(float, q)) for q in re.findall(r"\[(-?[\d.]+), (-?[\d.]+)\]", re.search(r"^const GONE = \[(.*?)\];", (ROOT / "town3d/moorooka-strip.mjs").read_text(encoding="utf8"), re.S | re.M)[1])]
PEOPLE = [(float(a), float(b)) for a, b in re.findall(r"x: (-?[\d.]+), z: (-?[\d.]+)", APP[APP.index("const MOO_LOCALS"):APP.index("\n  ];", APP.index("const MOO_LOCALS"))])]
KERB = .16


def panels(e, size=5, over=0, shade=0):
    """concrete in square panels, each its shade and its corners: a canopy's outline, or a crossing's"""
    (ax, az), (bx, bz) = max(zip(e, e[1:] + e[:1]), key=lambda s: math.dist(*s)); a = math.degrees(math.atan2(bz - az, bx - ax)); P = affinity.rotate(Polygon(e).buffer(over, join_style="mitre"), -a, origin=(0, 0)); x0, z0, x1, z1 = P.bounds; out = []
    nx, nz = max(1, round((x1 - x0) / size)), max(1, round((z1 - z0) / size))
    for i in range(nx):
        for j in range(nz):
            q = P.intersection(box(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz, x0 + (x1 - x0) * (i + 1) / nx, z0 + (z1 - z0) * (j + 1) / nz))
            for g in getattr(q, "geoms", [q]):
                if g.geom_type == "Polygon" and g.area > .05:
                    out.append([shade + (i * 2 + j) % (2 if shade else 3), list(affinity.rotate(g.simplify(.02), a, origin=(0, 0)).exterior.coords[:-1])])
    return out


def ahead(b, r):
    """the ground a car needs behind a bay: square out from its tail, as deep as asked"""
    return lambda deep: Polygon([b["p"][3], b["p"][2], *[(p[0] + r["out"][0] * deep, p[1] + r["out"][1] * deep) for p in (b["p"][2], b["p"][3])]])


def left_of(pts, x, z):
    """is the point on the left of the line there, as you go along it on the map?"""
    best = min(range(len(pts) - 1), key=lambda i: LineString(pts[i:i + 2]).distance(Point(x, z))); (ax, az), (bx, bz) = pts[best:best + 2]
    return (bz - az) * (x - ax) - (bx - ax) * (z - az) > 0


def work_out(L):
    """its numbers, each checked on the way"""
    fault = lambda *w: bad.append((L["name"], " ".join(str(q) for q in w)))
    spots = [(r, b) for r in L["rows"] for b in bays(r)]
    for r in L["rows"]:
        d = 1 if r["v1"] > r["v0"] else -1; r["out"] = (r["F"].v[0] * d, r["F"].v[1] * d)
    beds = [Polygon(rounded(b["ring"], True)).buffer(0) for b in L["beds"]]; pts = [p for _, b in spots for p in b["p"]] + [p[:2] for b in L["beds"] for p in b["ring"]] + [p[:2] for k in L["kerbs"] for p in k[0]] + list(L["ways"])
    x0, x1 = math.floor(min(p[0] for p in pts)) - 14, math.ceil(max(p[0] for p in pts)) + 14; z0, z1 = math.floor(min(p[1] for p in pts)) - 14, math.ceil(max(p[1] for p in pts)) + 14; frame = box(x0, z0, x1, z1)
    K = kinds(x0, z0, x1, z1); X, Z = np.meshgrid(x0 + (np.arange(K.shape[1]) + .5) / RES, z0 + (np.arange(K.shape[0]) + .5) / RES); inside = lambda g: contains_xy(g, X, Z)
    cover = Polygon(L["canopy"]) if L["canopy"] else None; posts = canopy_posts(L["canopy"]) if L["canopy"] else []
    walls = [Polygon(p).buffer(0) for p in HOMES if p is not L["canopy"] and not any(math.dist((sum(q[0] for q in p) / len(p), sum(q[1] for q in p) / len(p)), g) < .6 for g in GONE) and Polygon(p).buffer(0).intersects(frame)] + L["solid"]
    things = [(w, "a building") for w in walls] + [(Point(p).buffer(.3), "a canopy's post") for p in posts] + [(f.buffer(.06), "a fence") for f in FENCES + FRONTS if f.intersects(frame)] + [(yard_thing(q), "a row of shrubs" if q[0] == 12 else "something from a yard") for q in YARDS if q[0] != 13 and x0 < q[1] / 10 < x1 and z0 < q[2] / 10 < z1] + [(Point(t).buffer(.35), "a tree") for t in TREES if x0 < t[0] < x1 and z0 < t[1] < z1]
    things += [(Point(p).buffer(.6), "somebody who stands there") for p in PEOPLE if x0 < p[0] < x1 and z0 < p[1] < z1] + [(Point(p[:2]).buffer(p[2]), p[3]) for p in KEEP if x0 < p[0] < x1 and z0 < p[1] < z1]
    sealed = np.isin(K, (2, 3))
    if cover is not None:
        sealed |= inside(cover)
    for s in L["slabs"]:
        sealed |= inside(Polygon(s)); K = np.where(inside(Polygon(s)), 2, K)
    name = lambda b: "the bay at %.1f, %.1f" % b["mid"]; share = lambda g, m: (lambda q: m[q].mean() if q.any() else 1)(inside(g))
    # ---- each bay: on the asphalt, off everything else, and room to drive in
    for i, (r, b) in enumerate(spots):
        P = Polygon(b["p"]); core = P.buffer(-.12)
        if share(core, sealed) < .985:
            fault(name(b), "is off the sealed ground (%.0f%% on it)" % (100 * share(core, sealed)))
        for g, what in things:
            if core.intersects(g):
                fault(name(b), "is in", what)
        for g in beds:
            if core.intersects(g):
                fault(name(b), "is in a garden")
        for _, o in spots[i + 1:]:
            if core.intersection(Polygon(o["p"]).buffer(-.12)).area > .02:
                fault(name(b), "is over", name(o))
        if b["hatch"]:
            continue
        back = ahead(b, r)(L["clear"]).buffer(-.1)
        for g, what in things:
            if back.intersects(g):
                fault(name(b), "has", what, "less than %.1f m behind it" % L["clear"])
        for j, g in enumerate(beds):
            if back.intersection(g).area > .05:
                fault(name(b), "has a garden less than %.1f m behind it" % L["clear"])
        for _, o in spots:
            if o is not b and back.intersection(Polygon(o["p"])).area > .05:
                fault(name(b), "has another bay less than %.1f m behind it:" % L["clear"], name(o))
        if share(back, sealed) < .97:
            fault(name(b), "has something other than sealed ground behind it (%.0f%% sealed)" % (100 * share(back, sealed)))
    # ---- a way to each from the street, for a car: everything it can't be on or in, and a metre round that
    no = ~sealed
    for q in L["slabs"]:
        no &= ~inside(Polygon(q).buffer(.3))  # (a crossing stops at the road's kerb: the dot of lawn left between them is no hedge)
    for g in [w for w, what in things if what != "somebody who stands there" and what != "the hotrod"] + beds + [Polygon(b["p"]) for _, b in spots]:
        no |= inside(g.buffer(.1))  # (so a fence is wider than a dot of it, and nothing slips through)
    room = ndimage.distance_transform_edt(~no) / RES > 1.05; lab, _ = ndimage.label(room); cell = lambda p: (int((p[1] - z0) * RES), int((p[0] - x0) * RES)); ends = set()
    for w in L["ways"]:
        if not lab[cell(w)]:
            fault("the way in at %.1f, %.1f isn't open" % w)
        ends.add(lab[cell(w)])
    if len(ends) > 1:
        fault("its ways in don't join up")
    for r, b in spots:
        if not b["hatch"] and not np.isin(lab[inside(ahead(b, r)(L["clear"]))], list(ends)).any():
            fault("a car can't get to", name(b))
    # ---- the lines already there: each has to be one of these, give or take a hand's width
    lines = []
    for r in L["rows"]:
        for i, u in enumerate(r["at"]):
            lines.append((r["F"](u, r["v0"]), r["F"](u + r["lean"], r["v1"])))
    todo, painted = list(lines), [m for m in MARKS if any(Polygon(b["p"]).buffer(.6).intersects(LineString([m[:2], m[2:]])) for _, b in spots)]
    for m in painted:
        fit = [q for q in todo if max(LineString(q).buffer(.8, cap_style="square").exterior.distance(Point(m[:2])) if False else LineString(q).distance(Point(p)) for p in (m[:2], m[2:])) < .3]
        if fit:
            todo.remove(fit[0])
        else:
            fault("a line already painted at %.1f, %.1f isn't one of its bays'" % m[:2])
    # ---- what's drawn. The kerbs go so that you drive on their left
    out = dict(name=L["name"], at=L["at"], kerbs=[], beds=[], lines=[], shapes=L["shapes"], signs=[], stops=[], slabs=(panels(L["canopy"]) if L["canopy"] else []) + [q for p in L["slabs"] for q in panels(p, 2.7, 0, 3)], pad=L["canopy"], posts=posts, bays=[])
    for line, behind, drive in L["kerbs"]:
        q = rounded(line, False); side = 0
        for a, b in zip(q, q[1:]):
            l = math.dist(a, b); m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); n = ((b[1] - a[1]) / l * .45, -(b[0] - a[0]) / l * .45); on = [sealed[cell((m[0] + n[0] * k, m[1] + n[1] * k))] and K[cell((m[0] + n[0] * k, m[1] + n[1] * k))] != 3 for k in (1, -1)]
            side += l * (int(on[0]) - int(on[1]))
        if drive:
            side = 1 if left_of(q, *drive) else -1
        line = line if side > 0 else line[::-1]; q = rounded(snug(line, lambda p: K[cell(p)] == 1) if behind == "lawn" else line, False)
        for a, b in zip(q, q[1:]):
            l = math.dist(a, b); n = max(1, round(l / .5))
            for k in range(n):
                t = (k + .5) / n; p = (a[0] + (b[0] - a[0]) * t + (b[1] - a[1]) / l * .3, a[1] + (b[1] - a[1]) * t - (b[0] - a[0]) / l * .3)
                if not sealed[cell(p)]:
                    fault("a kerb has lawn on its driving side at %.1f, %.1f" % p)
        for r, b in spots:
            if LineString(q).buffer(KERB / 2).intersects(Polygon(b["p"]).buffer(-.05)):
                fault("a kerb runs through", name(b))
        out["kerbs"].append((behind or "", q))
    rnd = np.random.default_rng(25122026 + int(abs(L["at"][0]) * 10))
    for B, g in zip(L["beds"], beds):
        q = list(g.exterior.coords[:-1]); area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(q, q[1:] + q[:1])); q = q if area > 0 else q[::-1]  # (so the driving side, outside it, is on the left)
        for what, w in things:
            if g.buffer(-.05).intersects(what):
                fault("a garden at %.1f, %.1f is in" % g.centroid.coords[0], w)
        plants, inner = [], g.buffer(-KERB - .04)
        for t in B["trees"]:
            if not inner.contains(Point(t[:2]).buffer(.35)):
                fault("a tree at %.1f, %.1f is out of its garden" % t[:2])
        bx = inner.bounds
        for kind, count in ((0, B["bushes"]), (1, B["tufts"])):
            for _ in range(600):
                if sum(p[4] == kind for p in plants) >= count:
                    break
                x, z, s = rnd.uniform(bx[0], bx[2]), rnd.uniform(bx[1], bx[3]), rnd.uniform(.38, .62) if kind == 0 else rnd.uniform(.55, .8)
                if not inner.contains(Point(x, z).buffer(s * (.8 if kind == 0 else .45))) or any(math.dist(p[:2], (x, z)) < (p[2] + s) * .8 for p in plants) or any(math.dist(t[:2], (x, z)) < .7 for t in B["trees"]):
                    continue
                plants.append((round(x, 2), round(z, 2), round(s, 2), round(rnd.uniform(.5, .85), 2), kind))
        out["beds"].append(dict(ring=q, path=B["top"] == "path", plants=plants, trees=B["trees"]))
    for a, b in todo:
        out["lines"].append((a, b, .1))
    for r, b in spots:
        if b["hatch"]:  # (stripes on a slant, inside its two lines)
            p = b["p"]; at = lambda s, t: tuple((p[0][k] * (1 - s) + p[1][k] * s) * (1 - t) + (p[3][k] * (1 - s) + p[2][k] * s) * t for k in (0, 1)); w, l = math.dist(p[0], p[1]), math.dist(p[0], p[3]); step, k = .9 / l, -w / l
            while k < 1:
                s0, s1 = max(0, -k * l / w), min(1, (1 - k) * l / w)
                if s1 - s0 > .12:
                    out["lines"].append((at(s0, k + s0 * w / l), at(s1, k + s1 * w / l), .16))
                k += step
        if b["accessible"]:
            out["signs"].append((*(b["tail"][k] + b["dir"][k] * 1.2 for k in (0, 1)), b["dir"]))
        if r["stops"] and not b["hatch"]:
            out["stops"].append((*(b["nose"][k] - b["dir"][k] * r["stops"] for k in (0, 1)), b["dir"]))
        out["bays"].append((*b["mid"], b["dir"], b["len"], 2 if b["hatch"] else 1 if b["accessible"] else 3 if r["along"] else 0))
    out["lines"] += [tuple(s) for s in L["strokes"]]
    L.update(spots=spots, polys=beds, out=out, painted=len(painted), K=K, frame=(x0, z0, x1, z1), things=things)
    return out


# ================================================================ the cars
CAR = (2.25, .9)  # (half as long, half as wide)


def car_box(x, z, h, l=CAR[0], w=CAR[1]):
    s, c = math.sin(h), math.cos(h)
    return Polygon([(x + s * u * l + c * v * w, z + c * u * l - s * v * w) for u, v in ((1, 1), (1, -1), (-1, -1), (-1, 1))])


def h01(*k):
    v = 2166136261
    for x in k:
        v = ((v ^ (int(x) & 0xffffffff)) * 16777619) & 0xffffffff
    v ^= v >> 13; v = v * 1274126177 & 0xffffffff
    return (v ^ v >> 16) / 4294967296


def park(raw):
    """the town's cars with the ones round the car parks put in the bays: (the list, what was done). A car keeps its place in the list, because its colour goes by that; new ones go on the end.
    Run on a list it's done already, it changes nothing"""
    cars = np.array(raw).reshape(-1, 4).copy(); note = []
    for L in LOTS:
        spots = [(r, b) for r, b in L["spots"] if not b["hatch"]]; mids = [b["mid"] for _, b in spots]; taken, move = {}, []
        lines = [LineString([a, b]).buffer(w / 2) for a, b, w in L["out"]["lines"]] + [LineString([m[:2], m[2:]]).buffer(.06) for m in MARKS] + [LineString(q).buffer(KERB) for _, q in L["out"]["kerbs"]] + L["polys"]
        reach = max(math.dist(L["at"], m) for m in mids) + 25; near = [i for i in range(len(cars)) if math.dist((cars[i, 0] / 4, cars[i, 1] / 4), L["at"]) < reach + 20]; lines = [g for g in lines if g.distance(Point(L["at"])) < reach + 20]
        for i in near:
            x, z, h = cars[i, 0] / 4, cars[i, 1] / 4, math.radians(cars[i, 2] / 10); k = min(range(len(mids)), key=lambda k: math.dist(mids[k], (x, z))); r, b = spots[k]; straight = abs(math.sin(h) * b["dir"][0] + math.cos(h) * b["dir"][1]); B = car_box(x, z, h)
            if math.dist(mids[k], (x, z)) < .6 and straight > .99 and not b["empty"] and k not in taken and not any(B.intersects(g) for g in lines):
                taken[k] = i  # (parked properly already)
            elif L["sweep"].contains(Point(x, z)) or any(B.intersects(g) for g in lines) or any(B.intersection(Polygon(b["p"])).area > .2 for _, b in spots):
                move.append(i)
        free = [k for k in range(len(spots)) if k not in taken and not spots[k][1]["empty"]]
        for i in sorted(move, key=lambda i: h01(*cars[i, :2])):
            if not free:
                note.append(f"{L['name']}: no bay left for car {i}"); break
            k = min(free, key=lambda k: math.dist(mids[k], (cars[i, 0] / 4, cars[i, 1] / 4))); free.remove(k); taken[k] = i; b = spots[k][1]; h = math.degrees(math.atan2(*b["dir"])) + (180 if h01(i, 5) < .18 and not spots[k][0]["lean"] else 0)
            cars[i, :3] = round(b["mid"][0] * 4), round(b["mid"][1] * 4), round(h % 360 * 10) % 3600
        added = 0
        for r in L["rows"]:  # then more, until each row is as full as it's meant to be
            mine = [k for k, (q, _) in enumerate(spots) if q is r]; may = [k for k in mine if not spots[k][1]["empty"]]; want = round(len(may) * r["fill"])
            for k in sorted((k for k in may if k not in taken), key=lambda k: h01(mids[k][0] * 4, mids[k][1] * 4, 3)):
                if sum(q in taken for q in may) >= want:
                    break
                b = spots[k][1]; h = math.degrees(math.atan2(*b["dir"])) + (180 if h01(mids[k][0] * 4, 9) < .15 and not r["lean"] else 0); taken[k] = len(cars); added += 1
                cars = np.vstack([cars, np.array([[round(b["mid"][0] * 4), round(b["mid"][1] * 4), round(h % 360 * 10) % 3600, int(h01(mids[k][0] * 4, mids[k][1] * 4, 11) * 12)]], cars.dtype)])
        note.append(f"{L['name']}: {len(spots)} bays, {len(taken)} with a car ({len(move)} moved, {added} new)")
    return cars, note


# ================================================================ a picture of each, and the file
def plan(L, path, cars, S=14):
    from PIL import ImageDraw
    x0, z0, x1, z1 = L["frame"]; tone = np.array([[150, 115, 80], [140, 170, 95], [120, 122, 126], [212, 207, 196]], np.uint8)
    im = Image.fromarray(tone[L["K"]]).resize((round((x1 - x0) * S), round((z1 - z0) * S)), Image.NEAREST); g = ImageDraw.Draw(im); P = lambda p: ((p[0] - x0) * S, (p[1] - z0) * S); o = L["out"]
    for w, what in L["things"]:
        if what != "the hotrod":
            for q in getattr(w, "geoms", [w]):
                g.polygon([P(p) for p in q.exterior.coords], fill=(205, 150, 130) if what == "a building" else (200, 40, 40))
    if o["pad"]:
        g.line([P(p) for p in o["pad"] + o["pad"][:1]], fill=(255, 140, 0), width=3)
    for b in o["beds"]:
        g.polygon([P(p) for p in b["ring"]], fill=(190, 186, 176) if b["path"] else (112, 86, 66), outline=(235, 232, 222))
        for x, z, r, h, k in b["plants"]:
            a, c = P((x, z)); g.ellipse([a - r * S, c - r * S, a + r * S, c + r * S], fill=(70, 120, 50) if not k else (150, 160, 70))
        for t in b["trees"]:
            a, c = P(t); g.ellipse([a - 1.6 * S, c - 1.6 * S, a + 1.6 * S, c + 1.6 * S], outline=(20, 90, 20), width=3)
    for m in MARKS:
        g.line([P(m[:2]), P(m[2:])], fill=(255, 240, 120), width=2)
    for q in o["shapes"]:
        g.polygon([P(p) for p in q], fill=(255, 255, 255))
    for x, z, d in o["signs"]:
        a, c = P((x, z)); g.ellipse([a - 10, c - 10, a + 10, c + 10], fill=(50, 110, 200))
    for a, b, w in o["lines"]:
        g.line([P(a), P(b)], fill=(255, 255, 255), width=max(1, round(w * S)))
    for behind, q in o["kerbs"]:
        g.line([P(p) for p in q], fill=(255, 0, 200), width=3)
    for x, z, d in o["stops"]:
        g.line([P((x - d[1] * .8, z + d[0] * .8)), P((x + d[1] * .8, z - d[0] * .8))], fill=(240, 220, 150), width=3)
    for i, (x, z, h, c) in enumerate(cars):
        if x0 < x / 4 < x1 and z0 < z / 4 < z1:
            q = list(car_box(x / 4, z / 4, math.radians(h / 10)).exterior.coords); g.polygon([P(p) for p in q], fill=(120, 150, 240), outline=(20, 40, 160)); g.line([P(q[0]), P(q[1])], fill=(255, 60, 60), width=2)
    for w in L["ways"]:
        a, c = P(w); g.ellipse([a - 7, c - 7, a + 7, c + 7], outline=(0, 255, 255), width=3)
    for x in range(math.ceil(x0 / 10) * 10, x1, 10):
        g.line([(P((x, 0))[0], 0), (P((x, 0))[0], 8)], fill=(255, 255, 0)); g.text((P((x, 0))[0] + 2, 0), str(x), fill=(255, 255, 0))
    for z in range(math.ceil(z0 / 10) * 10, z1, 10):
        g.line([(0, P((0, z))[1]), (8, P((0, z))[1])], fill=(255, 255, 0)); g.text((1, P((0, z))[1]), str(z), fill=(255, 255, 0))
    im.save(path)


def js(v):
    if isinstance(v, bool):
        return "1" if v else "0"
    if isinstance(v, (int, float, np.integer, np.floating)):
        q = ("%.2f" % v).rstrip("0").rstrip("."); return "0" if q in ("-0", "") else q
    if isinstance(v, str):
        return json.dumps(v)
    if isinstance(v, dict):
        return "{ " + ", ".join("%s: %s" % (k, js(x)) for k, x in v.items()) + " }"
    return "[" + ", ".join(js(x) for x in v) + "]"


def written():
    """the numbers, as moorooka-lots.mjs has them"""
    flat, text = lambda pts: [c for p in pts for c in p[:2]], []
    for L in LOTS:
        o = L["out"]; q = dict(name=o["name"], from_=L["source"], at=o["at"], kerbs=[[b, *flat(p)] for b, p in o["kerbs"]], beds=[dict(ring=flat(b["ring"]), **({"path": 1} if b["path"] else {}), **({"plants": [c for p in b["plants"] for c in p]} if b["plants"] else {}), **({"trees": [c for t in b["trees"] for c in t]} if b["trees"] else {})) for b in o["beds"]],
                    lines=[c for a, b, w in o["lines"] if w == .1 for c in (*a, *b)], bays=[c for x, z, d, l, k in o["bays"] for c in (x, z, math.degrees(math.atan2(*d)) % 360, l, k)])
        if any(w != .1 for _, _, w in o["lines"]):
            q["bars"] = [c for a, b, w in o["lines"] if w != .1 for c in (*a, *b, w)]
        if o["shapes"]:
            q["heads"] = [flat(p) for p in o["shapes"]]
        if o["signs"]:
            q["signs"] = [c for x, z, d in o["signs"] for c in (x, z, math.degrees(math.atan2(*d)) % 360)]
        if o["stops"]:
            q["stops"] = [c for x, z, d in o["stops"] for c in (x, z, math.degrees(math.atan2(*d)) % 360)]
        if o["slabs"]:
            q["slabs"] = [[s, *flat(p)] for s, p in o["slabs"]]
        if o["pad"]:
            q["pad"], q["posts"] = flat(o["pad"]), flat(o["posts"])
        text.append("  " + js(q).replace("from_:", "from:") + ",")
    return "\n".join(text)


def main():
    for L in LOTS:
        work_out(L)
    raw = np.frombuffer(base64.b64decode(TOWN["cars"]), "<i2"); cars, note = park(raw)
    for i, (a, b) in enumerate((a, b) for k, a in enumerate(LOTS) for b in LOTS[k + 1:]):
        if any(Polygon(p["p"]).intersects(Polygon(q["p"])) for _, p in a["spots"] for _, q in b["spots"]):
            bad.append((a["name"], "overlaps " + b["name"]))
    if "--plan" in sys.argv:
        d = Path(sys.argv[sys.argv.index("--plan") + 1]); d.mkdir(parents=True, exist_ok=True)
        for L in LOTS:
            plan(L, d / (re.sub(r"[^a-z0-9]+", "-", L["name"].lower())[:28].strip("-") + ".png"), cars)
    for b in bad:
        print("  ", *b)
    print(len(LOTS), "car parks,", sum(not b["hatch"] for L in LOTS for _, b in L["spots"]), "bays,", sum(L["painted"] for L in LOTS), "lines there already,", len(bad), "faults")
    for q in note:
        print("  ", q)
    if bad:
        raise SystemExit(1)
    if not OUT.exists():
        raise SystemExit("town3d/moorooka-lots.mjs isn't there")
    code = OUT.read_text(encoding="utf8"); a, b = "// ---- written by tools/moorooka/lots.py, from here\n", "// ---- to here\n"
    if a not in code or b not in code:
        raise SystemExit("town3d/moorooka-lots.mjs has lost the marks round its numbers")
    new = code[:code.index(a) + len(a)] + "export const LOTS = [\n" + written() + "\n];\n" + code[code.index(b):]
    if "--check" in sys.argv:
        if new != code:
            raise SystemExit("town3d/moorooka-lots.mjs isn't what this writes")
        print("the numbers are up to date")
    else:
        OUT.write_text(new, encoding="utf8"); print("wrote", OUT.relative_to(ROOT), len(new), "bytes")
    if "--cars" in sys.argv:
        if len(cars) == len(raw) // 4 and (cars.ravel() == raw).all():
            print("the cars are parked already"); return
        TOWN["cars"] = base64.b64encode(cars.astype("<i2").tobytes()).decode(); TOWN["counts"]["cars"] = len(cars)
        (MOO / "town.json").write_text(json.dumps(TOWN, separators=(",", ":"), ensure_ascii=False), encoding="utf8"); print("wrote town.json: now run tools/moorooka/versions.py")


if __name__ == "__main__":
    main()
