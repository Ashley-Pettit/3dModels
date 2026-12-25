#!/usr/bin/env python3
"""Moorooka's car parks: bays, kerbs, gardens and ways in (Ash, 24 December 2026: "Spin up lots of agents to assign work not done yet"; job 10 of the plan, "Car parks").
Writes the numbers in town3d/moorooka-lots.mjs, which draws them. Change a car park here, not there.

    python3 tools/moorooka/lots.py            work them out, check them, and write the numbers
    python3 tools/moorooka/lots.py --check    only check them, and that the file is what this writes
    python3 tools/moorooka/lots.py --cars     put the town's parked cars in the bays (town3d/moorooka/town.json), then run tools/moorooka/kerb_drops.py --write (its LAID has the crossings laid here),
                                              tidy_things.py --write (bins out of parked cars) and versions.py
    python3 tools/moorooka/lots.py --plan DIR a picture of each from above, to look at

It stops if a bay is off the sealed ground, in a garden, a building, a fence or a canopy's post, over another bay, under a tree or somebody who stands there, or has less than
5.8 m to drive in behind it (or `clear`, where a picture shows less); if a car can't get from the street to it; if a kerb has lawn on its driving side; if paint runs along the edge
of what's laid on the ground; or if one of the lines the ground pictures already have (`marks` in surface/index.json) runs through a bay. Needs numpy, pillow, scipy and shapely.

They were all laid out by rule first (24 and 25 December 2026), then put right from pictures on 25 December: Google's view from straight above at its closest (marked "Imagery (c)2026
Vexcel", with no date for when it was taken), laid over the survey's walls, and Street View. Where each part comes from is over it, below, with Street View's dates: nothing older than
2024, and 2024 only where there's nothing newer. The town's own ground (surface/*.webp) is sealed or grass in the wrong place by a few metres at some of them. Where the pictures have it
sealed, concrete or bitumen is laid over the grass here (slabs, tar), and where they have a garden, a garden. The lines already painted in it are used as they are.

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
_w, _h = Image.open(MOO / "height.png").size
GROUND = [SX / _w / 2 - SX / 2, SZ / _h / 2 - SZ / 2, SX / _w, SZ / _h]  # (the ground's grid: where it starts, and how big a square of it is)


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
RAMP = .5  # (how wide the slope down from a servo's pad is: moorooka-lots.mjs has it too)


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


def row(F, u0, v0, v1, n, w=2.6, lean=0, accessible=(), hatch=(), stops=False, fill=.5, empty=(), size=None, along=False, marked=True, skip=(), gold=False, clear=None):
    """n bays side by side from u0, their noses on the line v0 and their tails on v1. w: how wide, or a list of each one's. lean: how much further along the tails are (angle parking).
    accessible: the bays with the sign. hatch: the ones striped to keep clear (gold: in yellow). stops: wheel stops. fill: how many of them have a car, of those that may. empty: bays never
    given one. size: {bay: its own width}. along: end to end instead, along a wall or a kerb: w is how long each is then, and v1 the side you drive in from. marked: False where cars stand
    but nothing's painted. skip: the lines not to paint (a garden or a kerb is there, or no picture shows one). clear: metres to drive in behind them, where it isn't the car park's own"""
    at, W = [u0], list(w) if isinstance(w, (list, tuple)) else [(size or {}).get(i, w) for i in range(n)]; assert len(W) == n
    for q in W:
        at.append(at[-1] + q)
    return dict(F=F, at=at, v0=v0, v1=v1, lean=lean, accessible=set(accessible), hatch=set(hatch), stops=stops, fill=fill, empty=set(empty) | set(accessible) | set(hatch), n=n, along=along, marked=marked, skip=set(skip), gold=gold, clear=clear)


def bays(r):
    F, d = r["F"], -1 if r["v0"] > r["v1"] else 1; out = []
    for i in range(r["n"]):
        a, b, k = r["at"][i], r["at"][i + 1], r["lean"]; p = [F(a, r["v0"]), F(b, r["v0"]), F(b + k, r["v1"]), F(a + k, r["v1"])]
        nose, tail = [((p[i][0] + p[j][0]) / 2, (p[i][1] + p[j][1]) / 2) for i, j in (((1, 2), (0, 3)) if r["along"] else ((0, 1), (2, 3)))]; l = math.dist(nose, tail)
        out.append(dict(p=p, nose=nose, tail=tail, dir=((nose[0] - tail[0]) / l, (nose[1] - tail[1]) / l), len=l, mid=((nose[0] + tail[0]) / 2, (nose[1] + tail[1]) / 2), hatch=i in r["hatch"], accessible=i in r["accessible"], empty=i in r["empty"], bare=not r["marked"]))
    return out


def lot(name, source, at, rows, kerbs=(), beds=(), strokes=(), gold=(), shapes=(), slabs=(), tar=(), hedges=(), canopy=None, ways=(), sweep=(), solid=(), clear=5.8, tight=1.05):
    """source: what it's laid out from. at: its middle. kerbs: [points (x, z, corner radius), what's behind it, a point on the driving side if both sides are sealed].
    beds: gardens (bed()). strokes: painted lines [a, b, width], and gold the same in yellow. shapes: arrows' heads. slabs: concrete laid on the ground: a yard, or a crossing over the verge as
    far as the back of the road's kerb (then put it in LAID, in kerb_drops.py, which lowers the kerb). tar: bitumen laid the same way, over grass that isn't there. Concrete that touches is one
    sheet, and goes round a servo's pad; what's under a garden or a building isn't laid. hedges: clipped ones [width, height, points], on a garden or the ground. canopy: a servo's outline, whose
    pad the model lays. ways: a point in the street outside each way in. sweep: the ground to clear of badly parked cars. solid: walls the survey doesn't have. clear: metres to drive in behind a
    bay. tight: how far the middle of a car keeps from anything on its way to one. Fences round it go in MOO_LITE (app.html), with the town's others"""
    LOTS.append(dict(name=name, source=source, at=at, rows=list(rows), kerbs=[list(k) + [None] * (3 - len(k)) for k in kerbs], beds=[dict(b) for b in beds], strokes=[list(q) for q in strokes], gold=[list(q) for q in gold],
                     shapes=[list(q) for q in shapes], slabs=[list(q) for q in slabs], tar=[list(q) for q in tar], hedges=[list(h) for h in hedges], canopy=canopy, ways=list(ways), sweep=Polygon([p[:2] for p in sweep]).buffer(0),
                     solid=[Polygon(p) for p in solid], clear=clear, tight=tight))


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


def bed(F, pts, bushes=6, trees=(), tufts=0, top="soil", big=1, fence=False):
    """a garden with a kerb round it: its corners (u, v, radius), how many low shrubs and strappy plants (big: how much bigger than usual), and its trees (u, v, how tall). top "path": a raised
    piece of footpath instead. fence: one runs through it"""
    return dict(ring=[F(*p) for p in pts], bushes=bushes, tufts=tufts, trees=[F(*t) for t in trees], top=top, big=big, fence=fence)


HERE = Frame((0, 0), (1, 0), (0, 1))  # (the town itself: x and z)


def arrow(F, u, v, du, dv, long=3.2):
    """a painted arrow, its middle at u, v, pointing du, dv: the shaft and the head"""
    c, l = F(u, v), math.hypot(du, dv); d = tuple((F.u[k] * du + F.v[k] * dv) / l for k in (0, 1)); at = lambda a, b: (c[0] + d[0] * a - d[1] * b, c[1] + d[1] * a + d[0] * b); h = long / 2
    return [at(-h, 0), at(h - 1.1, 0), .16], [at(h - 1.15, -.42), at(h, 0), at(h - 1.15, .42)]


# ================================================================ the car parks
# ---- Ampol, 345 Beaudesert Road. From above, and Street View (Beaudesert Road, May 2024, and Hamilton Road, October 2024: nothing newer). All pale concrete, in from both roads. Only two bays are
# painted, long ones end to end along the south fence. No accessible one can be seen. The hedge down the white west fence, the low white wall by the Hamilton Road drive and the gardens round the
# shop are the picture's (the town's grass there stops 2 to 4 m short of that fence). The ground pictures have the Beaudesert Road crossing 7 m too far north, where there's a garden and grass: there's a garden across it here, and the real one is laid
A = Frame((-400.1, 564.5), (-386.2, 566.5), (-392, 560))  # along the front of the two bays from the west, and out from them
AW = Frame((-397.43, 518.48), (-409.02, 553.81), (-390, 540))  # down the west fence from Hamilton Road, and in from it
AS = Frame((-371.9, 541.2), (-371.2, 535.7), (-368, 538))  # up the shop's east wall
lot("Ampol, 345 Beaudesert Road", "picture", (-390, 548),
    [row(A, 0, -2.35, 0, 2, w=7, along=True, fill=1), row(AS, 0, .2, 2.3, 1, w=5, along=True, marked=False, fill=1), row(Frame((-403.9, 566.3), (-401.5, 566.65), (-402.5, 560)), 0, 0, 4.7, 1, w=2.4, marked=False, fill=1)],
    kerbs=[([(-385.5, 571.1), (-404.8, 567.62)], "lawn"), ([(-370.95, 554.35), (-369.45, 547.6)], "lawn")],
    beds=[bed(AW, [(1.7, -.05, .3), (36.6, -.05, .2), (36.6, 2.9, .5), (33, 3.5, 1), (7, 3.4, 1), (1.7, 2.5, .5)], 0, tufts=9, fence=True), bed(HERE, [(-406.9, 555.3, .3), (-404.9, 558.9, 1.2), (-404.9, 564.3, 1.2), (-406.6, 567.1, .3), (-412.7, 566.05, .3), (-409.0, 563.1, .3)], 9, tufts=4, big=1.5),
          bed(HERE, [(-386.9, 521.6, .4), (-380.4, 522.05, .8), (-371.5, 526.2, 1.5), (-366.2, 534.8, 1.5), (-366.6, 537.7, 1), (-368.6, 544.6, .4), (-368.5, 536.2, 1), (-369.5, 531.3, 1.2), (-371.5, 529.2, .8), (-381.5, 527.5, .4), (-386.6, 527.5, .4)], 17, tufts=7, big=1.6),
          bed(HERE, [(-386.0, 567.1, .4), (-383.4, 566.7, .8), (-375.6, 568.6, 1.2), (-373.4, 570.1, .8), (-372.7, 572.7, .4), (-377.2, 572.45, .2), (-385.3, 571.0, .3)], 11, tufts=2, big=1.6),
          bed(HERE, [(-371.3, 554.8, .3), (-368.2, 555.3, .4), (-370.0, 561.7, .5), (-371.9, 561.2, .5)], 5, tufts=5, big=1.2)],
    hedges=[[1.2, 1.5, [AW(7.5, 2.75), AW(33, 2.8), AW(36, 2.3)]]],
    strokes=[[A(0, 0), A(14, 0), .1]],
    slabs=[[(-395.29, 514.75), (-395.9, 518.9), AW(1.5, 1.8), AW(2.1, 2.1), AW(7, 3.0), AW(33, 3.1), AW(36.3, 2.5), AW(36.9, 2.2), (-406.6, 555.8), (-406.9, 563.4), (-406.3, 566.6), (-404.8, 567.65), (-385.6, 571.1), (-385.0, 569.3), (-377.5, 571.0), (-374.2, 571.5), (-372.9, 570.0),
            (-371.6, 569.5), (-367.44, 570.59), (-364.7, 563.8), (-370.2, 562.2), (-371.75, 561.0), (-371.05, 554.4), (-369.4, 547.5), (-368.4, 543.5), (-367.7, 537.4), (-368.6, 531.0), (-371.0, 528.4), (-381.4, 526.8), (-386.2, 526.6), (-386.5, 522.1), (-385.96, 516.48)], [(-367.9, 555.35), (-366.5, 555.65), (-368.3, 562.0), (-369.7, 561.7)]],
    canopy=survey(-381.06, 543.81), ways=[(-362.5, 567.5), (-389.8, 510.5)], sweep=[(-396.8, 518.7), (-409.02, 553.81), (-406.62, 554.83), (-409.1, 563.18), (-413.07, 566.18), (-377.28, 572.53), (-368.5, 571), (-366, 563), (-371.7, 561), (-371.08, 554.23), (-366.14, 537.52), (-365.73, 534.79), (-371.1, 525.9), (-379.9, 521.7)])

# ---- the 7-Eleven, 841 Ipswich Road. From above, and Street View (South Street, September 2026 and April 2025; Ipswich Road, September 2024: nothing newer). In from South Street, and twice from
# Ipswich Road. Four bays to South Street, three to the west fence, six to Ipswich Road and the accessible one along the shop's wall. Patches of old concrete in the bitumen. The ground pictures have
# grass over the South Street side of it: that's laid over here. Their footpath along Ipswich Road is nearly 2 m too close in, so the box painted round the air and water, on that edge, is left out
N7 = Frame((-218.02, -1206.3), (-208.55, -1202.88), (-215, -1198))  # along the noses of the South Street bays from the west, and in from them
W7 = Frame((-255.55, -1171.95), (-257.0, -1164.45), (-250, -1168))  # the west ones, from the north
I7 = Frame((-233.4, -1161.4), (-245.1, -1152.4), (-240, -1165))  # the Ipswich Road ones, from the north-east
S7 = Frame((-245.7, -1172.5), (-242.2, -1176.6), (-243, -1170))  # and along the shop's wall
H7 = Frame((-237.57, -1198.45), (-233.6, -1195.0), (-230, -1200))  # and along its north-east one, where the hire trailers stand
lot("7-Eleven, 841 Ipswich Road", "picture", (-236, -1181),
    [row(N7, 0, 0, 5.4, 4, w=2.52, fill=.5), row(W7, 0, 0, 5.2, 3, w=2.55, fill=.67), row(I7, 0, 0, 5.25, 6, w=2.46, fill=.5), row(S7, 0, 0, 2.9, 1, w=5.4, along=True, accessible=(0,)), row(H7, 0, .95, 5.9, 2, w=2.6, marked=False, fill=1)],
    kerbs=[([(-219.0, -1207.05), (-218.1, -1206.55, .3), (-208.45, -1203.05, 1), (-206.95, -1199.5, 1.2), (-207.6, -1195.6, 1), (-210.9, -1189.3)], "path", (-213, -1198)), ([(-235.6, -1209.95), (-239.7, -1211.75, .8), (-242.08, -1212.78, .9), (-256.16, -1195.76, 1), (-257.5, -1191.2)], "path", (-243, -1205)),
           ([(-258.4, -1186.3), (-259.95, -1175.6)], "lawn"), ([(-260.1, -1163.8), (-262.9, -1150.4, 1), (-253.55, -1148.83, 1.2), (-248.6, -1149.9, 1), (-245.2, -1152.2, .5), (-233.3, -1161.3, .5), (-231.5, -1162.5)], "path", (-250, -1158))],
    beds=[bed(W7, [(-1.3, -.08, .4), (8.4, -.08, .4), (8.4, -2.5, .4), (-1.3, -3.4, .8)], 5, tufts=5, big=1.2)],
    slabs=[[(-235.4, -1209.9), (-219.0, -1207.1), (-220.06, -1213.83), (-236.44, -1216.38)], [(-231.4, -1162.6), (-225.5, -1168.2), (-221.68, -1165.37), (-226.4, -1158.91)], [(-213.3, -1182.6), (-208.9, -1189.4), (-205.8, -1187.11), (-210.57, -1180.58)],
           [(-222.3, -1200.9), (-213.4, -1194.4), (-209.1, -1195.2), (-211.1, -1189.5), (-218.8, -1187.6), (-226.6, -1195.0)], [(-247.5, -1168.2), (-243.2, -1169.4), (-240.8, -1167.3), (-241.6, -1163.2), (-246.9, -1159.2)], [(-214.3, -1210.4), (-214.7, -1209.0), (-209.9, -1207.9), (-209.4, -1209.3)]],
    tar=[[(-240.2, -1211.8), (-235.4, -1209.9), (-219.0, -1207.1), (-218.1, -1206.65), (-208.35, -1203.1), (-206.85, -1199.5), (-207.5, -1195.55), (-210.8, -1189.2), (-212.9, -1189.4), (-219.3, -1195.2), (-223.3, -1198.8)],
         [(-229.3, -1167.6), (-227.2, -1166.6), (-231.4, -1162.4), (-233.3, -1161.2), (-245.2, -1152.1), (-248.7, -1149.8), (-253.6, -1148.75), (-254.3, -1149.5), (-245.4, -1156.2)]],
    strokes=[arrow(HERE, -228.9, -1166.0, -.804, -.594, 2.2)[0]], shapes=[arrow(HERE, -228.9, -1166.0, -.804, -.594, 2.2)[1]],
    canopy=survey(-237.7, -1183.67), ways=[(-229, -1219), (-220.5, -1159.5), (-204, -1181)], sweep=[(-214, -1210), (-223.2, -1206), (-238.27, -1212.04), (-242.08, -1212.78), (-256.16, -1195.76), (-257.61, -1190.87), (-258.34, -1186.71), (-259.99, -1175.33), (-258.86, -1173.05), (-263.16, -1150.33), (-253.55, -1148.83), (-229.39, -1163.99), (-211.31, -1189.1), (-206.9, -1199.5), (-208.4, -1203)])

# ---- Liberty, Subway and Gloria Jean's, 1029 Ipswich Road. From above, and Street View (Ipswich Road, August 2026; Dexter and Michlin Streets, October 2024: nothing newer). All pale concrete, with
# four ways in: a wide one from Dexter Street, one from Ipswich Road between the gardens, and the drive-through's lane from Michlin Street, round the back of the shops. In front of Michlin Street
# there's a low wall, a hedge and steps, so nobody drives in there: the ground pictures have a way in at the steps, and there's paving across it here. Seventeen bays: by Dexter Street (the accessible
# one and its striped side with them), nosing the corner garden, along the hedge with wheel stops, one by the steps and five nosing the Ipswich Road garden. The westernmost one by Dexter Street is a
# guess: a tree hides it. So are the plants
LD = Frame((-879.82, -380.48), (-871.5, -374.98), (-885, -372))  # along the noses by Dexter Street from the west, and in from them
LC = Frame((-858.48, -367.36), (-854.55, -357.86), (-866, -360))  # the corner garden's, from the north
LM = Frame((-898.2, -301.5), (-909.3, -308.75), (-900, -310))  # the ones along the hedge, from the east
LK = Frame((-881.97, -317.08), (-888.72, -305.33), (-890, -318))  # the Ipswich Road garden's, from the north
LS = Frame((-911.7, -310.9), (-913.75, -312.4), (-910, -316))  # and the one by the steps
lot("Liberty and Subway, 1029 Ipswich Road", "picture", (-884, -343),
    [row(LD, 0, 0, 5, 4, w=[2.55, 2.56, 2.58, 2.28], accessible=(2,), hatch=(3,), skip=(0,), fill=.5), row(LC, 0, 0, 5, 4, w=2.57, skip=(0,), fill=.5), row(LM, 0, 0, 5, 5, w=2.65, stops=.75, skip=(0, 5), fill=.6), row(LK, 0, .15, 5.2, 5, w=2.71, skip=(0, 5), fill=.6), row(LS, 0, 0, 4.7, 1, w=2.5, fill=0)],
    beds=[bed(HERE, [(-882.3, -385.5, .4), (-879.95, -380.62, .4), (-871.4, -374.95, .5), (-870.4, -378.6, .8), (-872.1, -380.7, .8), (-880.9, -386.4, .6)], 9, [(-879.0, -382.9, 4.8), (-874.6, -380.0, 5.2)], 6, big=1.3),
          bed(HERE, [(-861.5, -370.9, .5), (-858.6, -367.45, .5), (-854.4, -357.6, .8), (-856.2, -354.6, 1.5), (-861.8, -345.5, 1.5), (-865.8, -341.0, 1.5), (-868.9, -334.8, 1.5), (-870.8, -331.3, 1.2), (-870.3, -328.4, .6), (-868.6, -327.9, .5), (-867.3, -331.0, 1), (-864.4, -335.9, 1.5),
                     (-862.5, -338.9, .3), (-862.6, -340.2, .3), (-859.9, -344.6, .3), (-857.8, -346.2, 1), (-852.4, -354.8, 1.5), (-850.2, -359.6, 1.5), (-851.2, -365.0, 2), (-854.2, -369.0, 1.5), (-857.5, -371.1, 1), (-860.2, -372.6, .4)], 20, [(-856.6, -368.8, 5.4)], 12, big=1.5),
          bed(HERE, [(-881.9, -317.15, .3), (-886.6, -319.85, .3), (-884.8, -321.0, .8), (-881.4, -321.9, 1.5), (-877.6, -322.0, 1.5), (-875.4, -320.9, 1), (-875.2, -318.4, 1), (-877.4, -314.6, 1.5), (-881.4, -308.1, 1.5), (-884.9, -302.6, 1.5), (-888.3, -299.7, 1), (-893.2, -300.2, .8), (-896.8, -300.3, .5),
                     (-898.0, -301.5, .3), (-895.25, -305.6, .5), (-893.2, -306.5, .6), (-889.0, -305.2, .3), (-888.65, -305.3, .2)], 20, [(-879.4, -315.2, 3.6)], 16, big=1.5),
          bed(HERE, [(-909.35, -308.85, .3), (-898.15, -301.55, .3), (-897.9, -300.3, .3), (-898.6, -299.95, .3), (-910.0, -307.45, .3)], 0),
          bed(HERE, [(-911.55, -316.5, .4), (-914.8, -318.3, 1), (-918.7, -316.2, 1), (-919.7, -313.3, .8), (-915.9, -310.6, .6), (-914.4, -312.65, .3)], 8, tufts=5, big=1.4)],
    hedges=[[.9, .75, [(-909.2, -307.9), (-898.8, -301.0)]]],
    gold=[[(-877.1 - .665 * k, -371.0 + 1.02 * k), (-874.9 - .64 * k, -370.0 + 1.08 * k), .55] for k in range(5)] + [[(-903.72 - .64 * k, -319.51 + .95 * k), (-902.48 - .64 * k, -318.69 + .95 * k), .5] for k in range(5)]
    + [[(-908.25, -316.45), (-906.04, -314.98), .5], [(-908.6, -315.6), (-906.04, -313.96), .5], arrow(HERE, -917.4, -320.4, .56, -.83, 3)[0]],
    slabs=[[(-927.0, -316.1), (-926.6, -319.8), (-920.2, -324.1), (-919.5, -324.4), (-903.2, -349.5), (-902.2, -354.0), (-899.3, -356.9), (-885.45, -378.5), (-882.0, -385.6), (-879.0, -382.0), (-871.6, -377.4), (-870.3, -378.9), (-867.45, -382.6), (-857.91, -375.72), (-860.6, -371.9), (-859.0, -368.6),
            (-854.0, -357.5), (-855.8, -354.4), (-861.4, -345.2), (-865.4, -340.7), (-868.5, -334.6), (-870.4, -331.2), (-869.9, -328.6), (-868.7, -327.65), (-865.62, -325.65), (-871.46, -316.67), (-874.4, -318.55), (-875.6, -320.6), (-878, -321.6), (-884.8, -320.6), (-886, -319.2), (-881.5, -317.0),
            (-888.4, -304.9), (-893.2, -306.1), (-897.6, -301.2), (-909.5, -308.55), (-911.0, -309.4), (-911.6, -310.8), (-913.8, -312.4), (-911.4, -316.3), (-914.8, -318.0), (-918.6, -315.9), (-920.4, -313.4), (-921.42, -312.05)],
           [(-888.7, -389.4), (-885.3, -396.1), (-878.6, -391.4), (-881.8, -388.7)], [(-909.6, -309.3), (-911.2, -311.2), (-913.9, -313.1), (-914.5, -312.3), (-915.6, -308.9), (-910.3, -304.6), (-908.0, -306.0)]],
    canopy=survey(-876.96, -340.86), ways=[(-858.5, -383.5), (-862.5, -317.5), (-928.5, -309.5)],
    sweep=[(-889.54, -389), (-893.68, -383.73), (-885.45, -378.36), (-899, -357), (-903.44, -349.42), (-919.67, -324.26), (-927, -319), (-921, -312), (-913.8, -312.4), (-911.5, -310.9), (-909.3, -308.7), (-893.61, -301.37), (-889.74, -302.44), (-848.87, -362.01), (-854.8, -369.58), (-878.95, -385.6), (-882, -389)])

# ---- 102 to 108 Beaudesert Road: the accountants, the dentist and Little Village. From above, and Street View (Beaudesert Road, September 2026; Pampas Street, May 2024: nothing newer). Three yards,
# with palings and hedges between them, not one. The dentist's is white concrete with six bays and a yellow walkway behind them, in by the drive down the north side; the accessible bay is out the
# front. Little Village's is bare bitumen, in from Pampas Street by a gate in the railings: it has no driveway to Beaudesert Road. The accountants' is bitumen, gravel and grass with nothing painted,
# in by their own drive. The town's ground is asphalt all over: the grass isn't drawn
D6 = Frame((-172.4, -470.43), (-155.8, -473.59), (-165, -478))  # along the noses of the dentist's bays from the west, 1.1 m in from the fence, and north from them
A6 = Frame((-188.35, -467.15), (-185.85, -467.62), (-186.9, -472))  # and out the front, the same way
V8 = Frame((-166.1, -468.9), (-160.2, -470.02), (-160, -462))  # Little Village's side of that fence
E8 = Frame((-152.45, -464.9), (-151.98, -462.4), (-156, -463))  # and its back one, from the north
N2 = Frame((-172.2, -499.3), (-161.6, -500.7), (-168, -494))  # the accountants' north side
F6 = Frame((-195.3, -480.32), (-192.47, -465.49), (-180, -475))  # the dentist's front, as in MOO_LITE
lot("102 to 108 Beaudesert Road", "picture", (-170, -480),
    [row(D6, 1.6, 0, 5.3, 6, w=2.4, fill=.35), row(A6, 0, 0, 5.3, 1, w=2.55, accessible=(0,)), row(A6, -2.2, 0, 3.9, 1, w=2.05, hatch=(0,), gold=True), row(V8, 0, 0, 5, 1, marked=False, fill=1), row(E8, 0, .2, 5.1, 1, w=2.5, marked=False, fill=1), row(N2, 5.6, 0, 2.4, 1, w=5.2, along=True, marked=False, fill=1)],
    gold=[[D6(1.5, 5.95), D6(16.1, 5.95), .9], [(-186.1, -475.4), (-186.25, -478.4), .12], [(-186.2, -478.5), (-180.3, -479.45), .12]],
    hedges=[[.8, 1.7, [D6(.4, -.6), D6(16.6, -.6)]], [1.5, 1.7, [D6(3.4, 12.25), D6(16.9, 12.5)]], [1.2, 1.6, [D6(17.7, 10.6), D6(17.7, 1.0)]]],
    slabs=[[F6(-.2, -1.25), F6(-.8, -3.76), F6(4.8, -3.76), F6(4.2, -1.25)], [D6(-1.0, -.15), D6(16.95, -.15), D6(16.95, 11.3), D6(-.2, 11.3), D6(-1.6, 9.4), D6(-1.6, 1.4)], [(-168.3, -454.0), (-163.2, -454.85), (-163.6, -457.4), (-168.0, -457.6)]],
    ways=[(-205, -496.5), (-202.5, -478.8), (-164.6, -449.5)], sweep=[(-158.4, -501.6), (-178.6, -498.4), (-179.2, -500.6), (-196.4, -498), (-197.4, -481), (-192.9, -456), (-168.2, -457), (-150.4, -457.6), (-155.8, -487.8)])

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
# ---- the ward office, 122 Beaudesert Road. From above, and Street View (September 2026): a pale concrete forecourt, in from the road at its south end behind a hedge. Two bays nose to the road, with
# room for one more before the palms, and four to the office's wall: an ordinary one, two accessible, and between them one with something blue painted on it, that's taken to be the shared strip.
# The councillor stands in the ordinary one, so it never gets a car
WO = Frame((-170.05, -367.45), (-170.55, -370.05), (-160, -369))  # along the road side's noses from the south, and in towards the office
WW = Frame((-155.97, -375.68), (-153.77, -365.92), (-165, -372))  # and along the wall's from the north, and out
lot("The ward office, 122 Beaudesert Road", "picture", (-165, -371),
    [row(WO, 0, 0, 5.0, 2, w=2.65, skip=(2,), fill=.5), row(WW, 0, .55, 5.4, 4, w=[2.55, 3.1, 2.75, 2.85], accessible=(1, 3), hatch=(2,), empty=(0,), skip=(4,))],
    kerbs=[([(-173.3, -363.7), (-172.4, -364.2, .5), (-175.1, -378.8, 1.2), (-164.2, -380.7)], "lawn"), ([(-162.8, -361.95), (-153.9, -363.75)], "path", (-160, -366))],
    slabs=[[(-172.5, -364.3), (-175.1, -378.7), (-156.2, -382.0), (-155.95, -380.3), (-153.85, -368.0), (-153.3, -362.1), (-164.2, -360.05), (-165.3, -361.05), (-172.9, -359.6), (-173.5, -363.6)], [(-175.2, -366.0), (-178.4, -366.5), (-177.2, -360.35), (-174.4, -360.5)]],
    ways=[(-181, -362.5)], sweep=[(-173, -360), (-175.5, -379), (-156, -382.5), (-153, -362)], clear=5,
    solid=[[(-165.2, -360.9), (-165.2, -360.7), (-172.6, -359.3), (-172.7, -359.5)], [(-141.3, -364.2), (-139.5, -354.7), (-162.3, -350.4), (-164.1, -359.9)]])

# ---- behind 148 to 160 Beaudesert Road, off Wall Street. From above, and Street View (May 2024: nothing newer). Two yards with a steel fence between them. The south one's concrete, with two slanted
# bays along the wall and room by them (three lines can be seen; how long they are is a guess, because the wall's shadow hides their ends). The north one's rough bitumen with nothing painted. The container and the
# shed at its north end aren't drawn
S8 = Frame((-106.8, -270.0), (-96.0, -277.0), (-105, -280))  # along the south wall from the corner, and out from it
W8 = Frame((-109.2, -277.3), (-116.5, -288.1), (-105, -290))  # up the butcher's wall from the south
lot("Behind 148 to 160 Beaudesert Road", "picture", (-106, -283),
    [row(S8, .95, .6, 3.8, 2, w=3.7, lean=3.3, fill=.5, clear=2.1), row(W8, .7, 1.9, 6.9, 1, w=2.6, marked=False, fill=1), row(W8, 5.3, .7, 5.7, 1, w=2.6, marked=False, fill=1)],
    gold=[[S8(1.2, 5.85), S8(12.4, 5.85), .12]],
    slabs=[[(-110.4, -275.5), (-98.35, -283.05), (-94.95, -277.4), (-106.85, -269.9)]],
    tight=.9, ways=[(-103, -297), (-92.6, -281)], sweep=[(-121, -295.5), (-111, -300), (-96, -277.5), (-106.8, -270), (-109, -277)],
    solid=[[(-121.1, -295.4), (-116.4, -288.3), (-133.9, -276.6), (-138.7, -283.7)], [(-116.5, -288.1), (-109.2, -277.3), (-126.6, -265.7), (-133.9, -276.5)],
           [(-110.7, -275.9), (-106.8, -270.0), (-122.5, -259.5), (-126.4, -265.4)], [(-96.0, -277.0), (-91.7, -270.4), (-118.0, -252.8), (-122.4, -259.4)]])

# ---- behind 182 to 190 Beaudesert Road, off Wall Street. From above, and Street View (May 2024: nothing newer): eleven bays nosing Wall Street behind a hedge in blocks, in at the north end by a
# concrete lane, the accessible one at the south end. The ground pictures have a way in at the south end, where there's a garden and paving
W9 = Frame((-56.3, -238.6), (-60.9, -211.1), (-50, -225))  # along the noses from the north, and in from them
lot("Behind 182 to 190 Beaudesert Road", "picture", (-55, -226),
    [row(W9, .05, .15, 4.95, 10, w=[2.25, 2.33, 2.33, 2.43, 2.43, 2.62, 2.62, 2.5, 2.6, 2.62], skip=(0,), fill=.5, clear=5.2), row(W9, 24.78, .15, 4.95, 1, w=2.95, accessible=(0,), clear=3.5)],
    kerbs=[([W9(28.0, 3.75), W9(28.0, 7.6)], "path", W9(26, 6))],
    beds=[bed(W9, [(-.1, -.05, .3), (27.95, -.05, .3), (27.95, 3.7, .2), (28.95, 3.7, .3), (28.95, -1.55, .6), (-.1, -1.5, .5)], 3, tufts=4)],
    hedges=[[1.3, 1.4, [W9(u - 1.1, -.85), W9(u + 1.1, -.85)]] for u in (4.5, 9.1, 14.3, 19.4, 25)] + [[1.3, 1.4, [W9(27.4, -.85), W9(28.7, -.85)]]],
    slabs=[[(-60.0, -245.6), (-46.9, -243.75), (-46.2, -236.95), (-51.35, -238.0), (-56.6, -238.85), (-59.4, -239.4)]], tar=[[W9(.25, 9.0), W9(26.2, 9.3), W9(26.5, 11), W9(.1, 11.2)]],
    ways=[(-66, -240.6)], sweep=[(-55, -245.4), (-60.8, -213.4), (-61, -210.5), (-53.5, -210), (-45.5, -243)])

# ---- Snap Fitness and the restaurant, off Mayfield Road. From above, and Street View (May 2024: nothing newer): five bays to the west kerb, four and the accessible one square to the gym's wall, six to
# the kerb by the restaurant, which was put across some of their lines, and three at the restaurant's front beside a yellow striped strip, driven into over the footpath. The van behind the restaurant is
# in both. There's no garden: there was one here by rule
G1 = Frame((-46.75, -184.3), (-48.95, -171.5), (-40, -178))  # down the west kerb from the north, and in from it
G9 = Frame((-50.9, -173.4), (-40.8, -152.1), (-30, -165))  # along the gym's wall, the same way
G6 = Frame((-30.6, -180.9), (-33.82, -164.8), (-40, -172))  # and down the kerb by the restaurant
R3 = Frame((-28.07, -176.1), (-13.7, -173.7), (-20, -180))  # along the restaurant's front from the west
T9 = Frame((-40.1, -156.5), (-22.0, -153.4), (-30, -165))  # and along the south building
lot("Snap Fitness and the restaurant, off Mayfield Road", "picture", (-37, -171),
    [row(G1, 0, .27, 4.95, 5, w=[2.8, 2.5, 2.5, 2.6, 2.5], fill=.6), row(G9, 7.9, .5, 5.2, 4, w=[2.4, 2.45, 2.5, 2.4], fill=.75, clear=2.9), row(G9, 17.65, 2.7, 7.5, 1, w=2.9, accessible=(0,)), row(G6, 0, .27, 4.82, 6, w=[2.76, 2.63, 2.6, 2.55, 2.6, 3.25], skip=(0,), fill=.5, clear=3.7),
     row(R3, 6.35, .3, 5.0, 3, w=[2.45, 2.55, 2.6], fill=.67), row(R3, .1, .25, 3.7, 1, w=6.1, hatch=(0,), gold=True), row(T9, 3.8, .15, 1.5, 1, w=6.2, hatch=(0,)), row(Frame((-29.1, -161.9), (-24.2, -161.5), (-27, -158)), 0, 0, 2.3, 1, w=4.9, along=True, marked=False, fill=1)],
    kerbs=[([(-46.65, -184.7), (-48.0, -176.6, 1), (-48.95, -171.3)], "path", (-42, -178)), ([(-30.45, -181.6), (-31.55, -175.9), (-32.75, -169.9), (-33.75, -164.9, 1), (-33.7, -163.5, 1), (-32.45, -161.7)], "path", (-40, -170))],
    strokes=[[(-32.15, -161.35), (-25.3, -155.0), .2]],
    slabs=[[(-43.6, -184.6), (-44.14, -191.07), (-35.94, -189.63), (-36.6, -183.4)]], ways=[(-41, -194), (-19, -192)], sweep=[(-48, -185), (-15, -179.5), (-13.8, -174), (-29, -176), (-31, -165), (-22, -164), (-22, -156), (-38, -157), (-42, -157), (-50.9, -173.4)],
    solid=[[(-50.6, -185.8), (-60.6, -188.4), (-71.2, -183.5), (-69.2, -176.0), (-57.1, -151.4), (-52.1, -153.9), (-40.1, -156.5), (-40.8, -152.1), (-50.9, -173.4), (-48.2, -185.4)], [(-46.5, -149.5), (-43.1, -118.1), (-21.3, -113.2), (-20.3, -144.2)]])

# ---- behind Moorooka Mall, 139 to 147 Beaudesert Road. From above, and Street View (Radburn Lane, May 2024: nothing newer). Two yards. The first is shut off from the lane by a cream fence on a block
# wall, and nothing's painted in it: cars nose the fence, or stand by the long wall. The way in is from Luxworth Street between the street trees: it's in deep shade from above, so where it runs is
# partly a guess. The second is concrete, straight off the lane: a loading bay by the fence with double yellow lines, and a bay beside it nosing the brick wall. The low fence in the middle of that one
# (yards.bin) is in neither picture, so --cars takes it out
M1 = Frame((-205.1, -251.1), (-201.2, -245.0), (-195, -255))  # along the lane's fence from the corner, and in from it
M9 = Frame((-192.3, -250.6), (-168.0, -266.3), (-200, -262))  # along the long wall from the lane, and out from it
M2 = Frame((-192.3, -250.6), (-185.6, -240.2), (-196, -244))  # along the brick wall from the corner, and out from it
ML = Frame((-196.0, -268.9), (-203.0, -272.15), (-197, -266))  # out from the first yard to Luxworth Street, and south across the way in
lot("Behind Moorooka Mall, off Luxworth Street and Radburn Lane", "picture", (-191, -254),
    [row(M1, .1, .75, 5.6, 3, w=2.25, marked=False, fill=.67), row(M9, 8.2, 3.0, 5.4, 1, w=4.9, along=True, marked=False, fill=1), row(M2, 5.35, .95, 5.75, 1, w=2.3, marked=False, fill=1)],
    strokes=[[M2(7.75, .3), M2(7.75, 5.2), .1]], gold=[[M2(4.65, 1.0), M2(4.65, 9.5), .1], [M2(5.15, 1.0), M2(5.15, 9.3), .1]],
    slabs=[[ML(-.6, -2.0), ML(3.2, -2.0), ML(3.2, 2.0), ML(-.6, 2.2)], [ML(4.3, -2.0), ML(7.75, -2.0), ML(7.3, 2.0), ML(4.3, 2.0)], [(-201.0, -245.4), (-192.35, -251.05), (-185.55, -240.5), (-190.9, -237.2), (-192.5, -235.2), (-195.2, -239.5), (-196.1, -239.6), (-198.2, -241.1), (-200.7, -244.5)]],
    ways=[(-207.5, -274.3), (-201, -240)], sweep=[(-205.1, -251.1), (-199.2, -257.5), (-196.9, -265.9), (-191.8, -269.4), (-179.8, -259.8), (-192.3, -250.6), (-185.6, -240.2), (-192, -236), (-201.2, -245)],
    solid=[[(-185.6, -240.2), (-192.3, -250.6), (-168.0, -266.3), (-161.3, -255.9)], [(-167.5, -266.7), (-175.4, -279.0), (-179.7, -279), (-188.4, -273.4), (-191.8, -269.4), (-179.8, -260)], [(-185.4, -284.1), (-193.9, -272.5), (-193.7, -272.3), (-185.2, -284.0)]])

# ---- behind the Willow Hotel, 215 Beaudesert Road, off Radburn Lane. From above, and Street View (May 2024: nothing newer): a small concrete yard behind a bar fence, with nothing painted: two or three
# cars side by side, nosing the far wall. The weatherboard shed that fills its north end isn't drawn
R9 = Frame((-127.9, -146.2), (-117.5, -130.1), (-130, -135))  # along the wall from the north, and out from it
lot("Behind the Willow Hotel, off Radburn Lane", "picture", (-123, -134),
    [row(R9, 10.7, .4, 5.4, 3, w=2.6, marked=False, fill=.67)],
    slabs=[[R9(9.2, -.1), R9(19.05, -.1), (-124.9, -125.75), (-130.2, -133.8)]],
    ways=[(-134, -128)], sweep=[(-127.9, -146.2), (-117.5, -130.1), (-124.5, -126.5), (-133, -139)],
    solid=[[(-117.5, -130.1), (-127.9, -146.2), (-100.9, -163.6), (-90.5, -147.5)], [(-135.4, -141.3), (-145.7, -157.3), (-110.7, -179.9), (-100.4, -163.9)], [(-92.3, -136.5), (-91.1, -147.6), (-126.9, -123.8), (-118.7, -110.7), (-96.8, -107.9)]])


# ================================================================ checking them
KEEP = [(-299.6, -398.8, 3.2, "the hotrod")]  # (TOWN_RIDES, app.html: where the T-rex's fight starts)
GONE = [tuple(map(float, q)) for q in re.findall(r"\[(-?[\d.]+), (-?[\d.]+)\]", re.search(r"^const GONE = \[(.*?)\];", (ROOT / "town3d/moorooka-strip.mjs").read_text(encoding="utf8"), re.S | re.M)[1])]
PEOPLE = [(float(a), float(b)) for a, b in re.findall(r"x: (-?[\d.]+), z: (-?[\d.]+)", APP[APP.index("const MOO_LOCALS"):APP.index("\n  ];", APP.index("const MOO_LOCALS"))])]
KERB = .16


def pieces(g, least=.003):
    """the polygons in it"""
    return [q for q in getattr(g, "geoms", [g]) if q.geom_type == "Polygon" and q.area > least]


def panels(whole, size, shades, along=None):
    """what's laid on the ground, cut into square panels: each one's shade and its corners. One grid cuts it all, so two side by side share their corners, and nothing shows between them.
    along: an outline whose longest side the grid follows (else its own). shades: [a part of it, the first of its shades, how many], and None for the rest"""
    e = [tuple(q[:2]) for q in (along or whole.exterior.coords[:-1])]; (ax, az), (bx, bz) = max(zip(e, e[1:] + e[:1]), key=lambda q: math.dist(*q)); a = math.degrees(math.atan2(bz - az, bx - ax))
    turn = lambda g, k: affinity.rotate(g, k, origin=(0, 0)); W, parts = turn(whole, -a), [(part and turn(part, -a), first, n) for part, first, n in shades]; x0, z0, x1, z1 = W.bounds; nx, nz = [max(1, round(q / size)) for q in (x1 - x0, z1 - z0)]; out = []
    for i in range(nx):
        for j in range(nz):
            q = W.intersection(box(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz, x0 + (x1 - x0) * (i + 1) / nx, z0 + (z1 - z0) * (j + 1) / nz))
            for part, first, n in parts:
                out += [[first + (i * 2 + j) % n, list(turn(g, a).exterior.coords[:-1])] for g in pieces(q.intersection(part) if part else q)]; q = q.difference(part) if part else q
    return out


def knit(rings):
    """the panels, meeting exactly: corners within a centimetre and a half of each other are made one, and one that's on another panel's side is put in that side too"""
    spots, near = [], {}
    def snap(p):
        c, r = math.floor(p[0] * 20), math.floor(p[1] * 20)
        for q in [q for i in (-1, 0, 1) for j in (-1, 0, 1) for q in near.get((c + i, r + j), ())]:
            if math.dist(p, q) < .015:
                return q
        q = (round(p[0], 2), round(p[1], 2)); near.setdefault((c, r), []).append(q); spots.append(q); return q
    out = []
    for k, ring in rings:
        q = [snap(p) for p in ring]; q = [p for i, p in enumerate(q) if p != q[i - 1]]
        if len(q) > 2 and Polygon(q).area > .002:
            out.append([k, q])
    S = np.array(spots)
    for o in out:
        ring = []
        for a, b in zip(o[1], o[1][1:] + o[1][:1]):
            l = math.dist(a, b); u = ((b[0] - a[0]) / l, (b[1] - a[1]) / l); t = (S[:, 0] - a[0]) * u[0] + (S[:, 1] - a[1]) * u[1]; on = np.flatnonzero((abs((S[:, 1] - a[1]) * u[0] - (S[:, 0] - a[0]) * u[1]) < .009) & (t > .012) & (t < l - .012))
            ring += [a, *(spots[i] for i in on[np.argsort(t[on])])]
        o[1] = ring
    return out


def sheets(L, walls, beds):
    """what's laid over the ground, in panels (0 to 2 on a servo's pad and the ramp round it, 3 and 4 other concrete, 5 and 6 bitumen), and the ground it all covers"""
    ring = lambda q: Polygon([p[:2] for p in q]).buffer(0); under = unary_union([w.buffer(-.15) for w in walls] + [g.buffer(-.3) for g in beds]); pad = Polygon(L["canopy"]).simplify(.02) if L["canopy"] else Polygon()
    ramp = pad.buffer(RAMP, join_style="mitre").difference(pad) if L["canopy"] else pad; hard = unary_union([ring(q) for q in L["slabs"]]).difference(under).simplify(.005); L["yard"] = hard.intersection(ramp).area > 1; out = []
    if L["canopy"] and not L["yard"] and hard.distance(ramp) < .5:
        bad.append((L["name"], "has concrete beside the servo's ramp, but not round it"))
    for q in pieces(unary_union([hard, pad, ramp])):
        servo = L["canopy"] and q.intersects(pad); out += panels(q, 5.5 if servo or q.area > 160 else 2.7, ([(pad, 0, 3), (ramp, 0, 3)] if servo else []) + [(None, 3, 2)], L["canopy"] if servo else None)
    soft = unary_union([ring(q) for q in L["tar"]]).difference(unary_union([hard.buffer(.01), pad, ramp, under])).simplify(.005)  # (a centimetre off the concrete: rounded, they'd overlap by a hair)
    tar = [q for g in pieces(soft) for q in panels(g, 5.5, [(None, 5, 2)])]
    return (knit(out) if out else []) + (knit(tar) if tar else []), unary_union([hard, pad, ramp, soft])


def onto(edge, a, b, w):
    """a painted line in the pieces that are on what's laid and the ones that aren't, 3 cm lower, with 2 cm between"""
    l = LineString([a, b]); x = l.intersection(edge); at = [0, *sorted(l.project(Point(p)) for g in getattr(x, "geoms", [x]) if not g.is_empty for p in g.coords), l.length]; out = []
    for i, (p, q) in enumerate(zip(at, at[1:])):
        p, q = p + (.02 if i else 0), q - (.02 if i < len(at) - 2 else 0)
        if q - p > .08:
            out.append((*(l.interpolate(t).coords[0] for t in (p, q)), w))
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
    beds = [Polygon(rounded(b["ring"], True)).buffer(0) for b in L["beds"]]; pts = [p for _, b in spots for p in b["p"]] + [p[:2] for g in [b["ring"] for b in L["beds"]] + [k[0] for k in L["kerbs"]] + L["slabs"] + L["tar"] for p in g] + list(L["ways"])
    x0, x1 = math.floor(min(p[0] for p in pts)) - 14, math.ceil(max(p[0] for p in pts)) + 14; z0, z1 = math.floor(min(p[1] for p in pts)) - 14, math.ceil(max(p[1] for p in pts)) + 14; frame = box(x0, z0, x1, z1)
    K = kinds(x0, z0, x1, z1); X, Z = np.meshgrid(x0 + (np.arange(K.shape[1]) + .5) / RES, z0 + (np.arange(K.shape[0]) + .5) / RES); inside = lambda g: contains_xy(g, X, Z)
    cover = Polygon(L["canopy"]) if L["canopy"] else None; posts = canopy_posts(L["canopy"]) if L["canopy"] else []
    walls = [Polygon(p).buffer(0) for p in HOMES if p is not L["canopy"] and not any(math.dist((sum(q[0] for q in p) / len(p), sum(q[1] for q in p) / len(p)), g) < .6 for g in GONE) and Polygon(p).buffer(0).intersects(frame)] + L["solid"]
    things = [(w, "a building") for w in walls] + [(Point(p).buffer(.3), "a canopy's post") for p in posts] + [(f.buffer(.06), "a fence") for f in FENCES + FRONTS if f.intersects(frame)] + [(yard_thing(q), "a row of shrubs" if q[0] == 12 else "something from a yard") for q in YARDS if q[0] != 13 and x0 < q[1] / 10 < x1 and z0 < q[2] / 10 < z1] + [(Point(t).buffer(.35), "a tree") for t in TREES if x0 < t[0] < x1 and z0 < t[1] < z1]
    things += [(Point(p).buffer(.6), "somebody who stands there") for p in PEOPLE if x0 < p[0] < x1 and z0 < p[1] < z1] + [(Point(p[:2]).buffer(p[2]), p[3]) for p in KEEP if x0 < p[0] < x1 and z0 < p[1] < z1]
    laid, whole = sheets(L, walls, beds); edge = Polygon() if whole.is_empty else whole.boundary; over = np.zeros(K.shape, bool) if whole.is_empty else inside(whole); sealed = np.isin(K, (2, 3)) | over; K = np.where(over, 2, K)
    if cover is not None:
        sealed |= inside(cover)
    name = lambda b: "the bay at %.1f, %.1f" % b["mid"]; share = lambda g, m: (lambda q: m[q].mean() if q.any() else 1)(inside(g))
    # ---- each bay: on the asphalt, off everything else, and room to drive in
    for i, (r, b) in enumerate(spots):
        P = Polygon(b["p"]); core = P.buffer(-.12)
        if share(core, sealed) < .985:
            fault(name(b), "is off the sealed ground (%.0f%% on it)" % (100 * share(core, sealed)))
        for g, what in things:
            if core.intersects(g) and not (b["empty"] and what == "somebody who stands there"):
                fault(name(b), "is in", what)
        for g in beds:
            if core.intersects(g):
                fault(name(b), "is in a garden")
        for _, o in spots[i + 1:]:
            if core.intersection(Polygon(o["p"]).buffer(-.12)).area > .02:
                fault(name(b), "is over", name(o))
        for h in L["hedges"]:
            if LineString([p[:2] for p in h[2]]).buffer(h[0] / 2, cap_style="flat").intersects(P.buffer(-.05)):
                fault(name(b), "has a hedge in it")
        if b["hatch"] or b["bare"]:
            continue
        clear = r["clear"] or L["clear"]; back = ahead(b, r)(clear).buffer(-.1)
        for g, what in things:
            if back.intersects(g):
                fault(name(b), "has", what, "less than %.1f m behind it" % clear)
        for j, g in enumerate(beds):
            if back.intersection(g).area > .05:
                fault(name(b), "has a garden less than %.1f m behind it" % clear)
        for _, o in spots:
            if o is not b and back.intersection(Polygon(o["p"])).area > .05:
                fault(name(b), "has another bay less than %.1f m behind it:" % clear, name(o))
        if share(back, sealed) < .97:
            fault(name(b), "has something other than sealed ground behind it (%.0f%% sealed)" % (100 * share(back, sealed)))
    # ---- a way to each from the street, for a car: everything it can't be on or in, and a metre round that
    no = ~sealed
    if not whole.is_empty:
        no &= ~inside(whole.buffer(.3))  # (a crossing stops at the road's kerb: the dot of lawn left between them is no hedge)
    for g in [w for w, what in things if what != "somebody who stands there" and what != "the hotrod"] + beds + [Polygon(b["p"]) for _, b in spots]:
        no |= inside(g.buffer(.1))  # (so a fence is wider than a dot of it, and nothing slips through)
    room = ndimage.distance_transform_edt(~no) / RES > L["tight"]; lab, _ = ndimage.label(room); cell = lambda p: (int((p[1] - z0) * RES), int((p[0] - x0) * RES)); ends = set()
    for w in L["ways"]:
        if not lab[cell(w)]:
            fault("the way in at %.1f, %.1f isn't open" % w)
        ends.add(lab[cell(w)])
    if len(ends) > 1:
        fault("its ways in don't join up")
    for r, b in spots:
        if not b["hatch"] and not np.isin(lab[inside(Polygon(b["p"]).buffer(2.5) if b["bare"] else ahead(b, r)(r["clear"] or L["clear"]))], list(ends)).any():
            fault("a car can't get to", name(b))
    # ---- the lines already there: each has to be one of these, give or take a hand's width
    lines = []
    for r in L["rows"]:
        for i, u in enumerate(r["at"] if r["marked"] else ()):
            if i not in r["skip"]:
                lines.append((r["F"](u, r["v0"]), r["F"](u + r["lean"], r["v1"]), r["gold"]))
    todo, painted = list(lines), [m for m in MARKS if any(Polygon(b["p"]).buffer(.6).intersects(LineString([m[:2], m[2:]])) for r, b in spots if r["marked"])]
    for m in painted:
        fit = [q for q in todo if max(LineString(q[:2]).distance(Point(p)) for p in (m[:2], m[2:])) < .3]
        if fit:
            todo.remove(fit[0])
        else:
            fault("a line already painted at %.1f, %.1f isn't one of its bays'" % m[:2])
    # ---- what's drawn. The kerbs go so that you drive on their left
    out = dict(name=L["name"], at=L["at"], kerbs=[], beds=[], lines=[], gold=[], shapes=L["shapes"], signs=[], stops=[], slabs=laid, over=[list(q.exterior.coords[:-1]) for q in pieces(whole)], hedges=L["hedges"], pad=L["canopy"], posts=posts, bays=[])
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
            if w != "a tree" and not (w == "a fence" and B["fence"]) and g.buffer(-.05).intersects(what):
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
                x, z, s = rnd.uniform(bx[0], bx[2]), rnd.uniform(bx[1], bx[3]), (rnd.uniform(.38, .62) if kind == 0 else rnd.uniform(.55, .8)) * B["big"]
                if not inner.contains(Point(x, z).buffer(s * (.8 if kind == 0 else .45))) or any(math.dist(p[:2], (x, z)) < (p[2] + s) * .8 for p in plants) or any(math.dist(t[:2], (x, z)) < .7 for t in B["trees"] + [tuple(t) for t in TREES]) or B["fence"] and any(f.distance(Point(x, z)) < s * .6 for f in FRONTS):
                    continue
                plants.append((round(x, 2), round(z, 2), round(s, 2), round(rnd.uniform(.5, .85) * B["big"], 2), kind))
        out["beds"].append(dict(ring=q, soil=[p for _, p in knit(panels(g.buffer(-KERB / 2), 7, [(None, 0, 1)]))], path=B["top"] == "path", plants=plants, trees=B["trees"]))
    paint = lambda a, b, w, gold: out["gold" if gold else "lines"].extend(onto(edge, a, b, w))
    for i, (a, b, gold) in enumerate(todo):
        if not any(math.dist(a, p) + math.dist(b, q) < .2 for p, q, _ in todo[:i]):  # (one that two rows share)
            paint(a, b, .1, gold)
    for r, b in spots:
        if b["hatch"]:  # (stripes on a slant, inside its two lines)
            p = b["p"]; at = lambda s, t: tuple((p[0][k] * (1 - s) + p[1][k] * s) * (1 - t) + (p[3][k] * (1 - s) + p[2][k] * s) * t for k in (0, 1)); w, l = math.dist(p[0], p[1]), math.dist(p[0], p[3]); step, k = .9 / l, -w / l
            while k < 1:
                s0, s1 = max(0, -k * l / w), min(1, (1 - k) * l / w)
                if s1 - s0 > .12:
                    paint(at(s0, k + s0 * w / l), at(s1, k + s1 * w / l), .16, r["gold"])
                k += step
        if b["accessible"]:
            out["signs"].append((*(b["mid"] if r["along"] else [b["tail"][k] + b["dir"][k] * 1.2 for k in (0, 1)]), b["dir"]))
        if r["stops"] and not b["hatch"]:
            out["stops"].append((*(b["nose"][k] - b["dir"][k] * r["stops"] for k in (0, 1)), b["dir"]))
        out["bays"].append((*b["mid"], b["dir"], b["len"], 2 if b["hatch"] else 1 if b["accessible"] else 4 if b["bare"] else 3 if r["along"] else 0))
    for q, gold in [(q, False) for q in L["strokes"]] + [(q, True) for q in L["gold"]]:
        paint(*q, gold)
    for g, what in [(LineString([a, b]).buffer(w / 2 + .005, cap_style="flat"), "a painted line at %.1f, %.1f" % a) for a, b, w in out["lines"] + out["gold"]] + [(Polygon(q), "an arrow's head at %.1f, %.1f" % q[0]) for q in L["shapes"]] + [(Point(q[:2]).buffer(1.03), "the sign at %.1f, %.1f" % q[:2]) for q in out["signs"]]:
        if g.intersects(edge):
            fault(what, "is half on what's laid on the ground")
    L.update(spots=spots, polys=beds, out=out, painted=len(painted), K=K, frame=(x0, z0, x1, z1), things=things, laid=whole, drive=np.isin(lab, [e for e in ends if e]))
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
    """the town's cars with the ones round the car parks put in the bays: (the list, what was done). Each row gets as many as it's meant to have (fill): the ones parked in it properly already, then
    others from round that car park, then ones another car park had no room for, and only then new ones. A car keeps its place in the list, because its colour goes by that; new ones go on the
    end. Run on a list it's done already, it changes nothing"""
    cars = np.array(raw).reshape(-1, 4).copy(); note, spare, free = [], [], []
    def place(i, r, b):
        nonlocal cars
        x, z = round(b["mid"][0] * 4), round(b["mid"][1] * 4); h = round((math.degrees(math.atan2(*b["dir"])) + (180 if h01(x, z, 9) < .17 and not r["lean"] else 0)) % 360 * 10) % 3600
        if i is None:
            cars = np.vstack([cars, np.array([[x, z, h, int(h01(x, z, 11) * 12)]], cars.dtype)])
        else:
            cars[i, :3] = x, z, h
    for L in LOTS:
        spots = [(r, b) for r, b in L["spots"] if not b["hatch"]]; mids = [b["mid"] for _, b in spots]; taken, move, new, late = {}, [], 0, 0
        lines = [LineString([a, b]).buffer(w / 2) for a, b, w in L["out"]["lines"] + L["out"]["gold"]] + [LineString([p[:2] for p in h[2]]).buffer(h[0] / 2) for h in L["hedges"]] + [f.buffer(.06) for f in FRONTS] + [LineString([m[:2], m[2:]]).buffer(.06) for m in MARKS] + [LineString(q).buffer(KERB) for _, q in L["out"]["kerbs"]] + L["polys"]
        reach = max(math.dist(L["at"], m) for m in mids) + 25; near = [i for i in range(len(raw) // 4) if math.dist((cars[i, 0] / 4, cars[i, 1] / 4), L["at"]) < reach + 20]; lines = [g for g in lines if g.distance(Point(L["at"])) < reach + 20]
        for i in near:
            x, z, h = cars[i, 0] / 4, cars[i, 1] / 4, math.radians(cars[i, 2] / 10); k = min(range(len(mids)), key=lambda k: math.dist(mids[k], (x, z))); r, b = spots[k]; straight = abs(math.sin(h) * b["dir"][0] + math.cos(h) * b["dir"][1]); B = car_box(x, z, h)
            if math.dist(mids[k], (x, z)) < .6 and straight > .99 and not b["empty"] and k not in taken and not any(B.intersects(g) for g in lines):
                taken[k] = i  # (parked properly already)
            elif L["sweep"].contains(Point(x, z)) or any(B.intersects(g) for g in lines) or any(B.intersection(Polygon(b["p"])).area > .2 for _, b in spots):
                move.append(i)
        moved = len(move)
        for r in L["rows"]:
            may = [k for k, (q, b) in enumerate(spots) if q is r and not b["empty"]]
            for k in sorted((k for k in may if k not in taken), key=lambda k: h01(mids[k][0] * 4, mids[k][1] * 4, 3))[:max(0, round(len(may) * r["fill"]) - sum(k in taken for k in may))]:
                i = min(move, key=lambda i: (math.dist(mids[k], (cars[i, 0] / 4, cars[i, 1] / 4)), i)) if move else spare.pop(0) if spare else None
                if i in move:
                    move.remove(i)
                elif i is None:
                    new += 1
                else:
                    late += 1
                taken[k] = -1; place(i, *spots[k])
        spare += move; free += [(r, b) for k, (r, b) in enumerate(spots) if k not in taken and not b["empty"]]
        note.append(f"{L['name']}: {len(spots)} bays, {len(taken)} with a car ({moved} cleared, {late} from another car park, {new} new)")
    for i in spare:  # (any still over take what's free)
        if not free:
            bad.append(("the cars", f"no bay left for car {i}")); break
        place(i, *free.pop(min(range(len(free)), key=lambda k: h01(free[k][1]["mid"][0] * 4, free[k][1]["mid"][1] * 4, 5))))
    return cars, note + ([f"{len(spare)} more in bays that were free"] if spare else [])


# ================================================================ a picture of each, and the file
def plan(L, path, cars, S=14):
    from PIL import ImageDraw
    x0, z0, x1, z1 = L["frame"]; tone = np.array([[150, 115, 80], [140, 170, 95], [120, 122, 126], [212, 207, 196]], np.uint8)[L["K"]]; tone[L["drive"]] = tone[L["drive"]] * .8 + np.array([0, 50, 60])  # (tinted where the middle of a car can go)
    im = Image.fromarray(tone).resize((round((x1 - x0) * S), round((z1 - z0) * S)), Image.NEAREST); g = ImageDraw.Draw(im); P = lambda p: ((p[0] - x0) * S, (p[1] - z0) * S); o = L["out"]
    for w, what in L["things"]:
        if what != "the hotrod":
            for q in getattr(w, "geoms", [w]):
                g.polygon([P(p) for p in q.exterior.coords], fill=(205, 150, 130) if what == "a building" else (200, 40, 40))
    for k, q in o["slabs"]:
        g.polygon([P(p) for p in q], fill=((185, 182, 176), (178, 175, 169), (192, 189, 183), (222, 217, 205), (214, 209, 197), (96, 97, 101), (90, 91, 95))[k])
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
    for a, b, w in o["gold"]:
        g.line([P(a), P(b)], fill=(240, 180, 30), width=max(1, round(w * S)))
    for w, h, q in o["hedges"]:
        g.line([P(p) for p in q], fill=(40, 110, 40), width=round(w * S))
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
        o = L["out"]; q = dict(name=o["name"], from_=L["source"], at=o["at"], kerbs=[[b, *flat(p)] for b, p in o["kerbs"]], beds=[dict(ring=flat(b["ring"]), soil=[flat(p) for p in b["soil"]], **({"path": 1} if b["path"] else {}), **({"plants": [c for p in b["plants"] for c in p]} if b["plants"] else {}), **({"trees": [c for t in b["trees"] for c in t]} if b["trees"] else {})) for b in o["beds"]],
                    lines=[c for a, b, w in o["lines"] if w == .1 for c in (*a, *b)], bays=[c for x, z, d, l, k in o["bays"] for c in (x, z, math.degrees(math.atan2(*d)) % 360, l, k)])
        if any(w != .1 for _, _, w in o["lines"]):
            q["bars"] = [c for a, b, w in o["lines"] if w != .1 for c in (*a, *b, w)]
        if o["gold"]:
            q["gold"] = [c for a, b, w in o["gold"] for c in (*a, *b, w)]
        if o["shapes"]:
            q["heads"] = [flat(p) for p in o["shapes"]]
        if o["signs"]:
            q["signs"] = [c for x, z, d in o["signs"] for c in (x, z, math.degrees(math.atan2(*d)) % 360)]
        if o["stops"]:
            q["stops"] = [c for x, z, d in o["stops"] for c in (x, z, math.degrees(math.atan2(*d)) % 360)]
        if o["hedges"]:
            q["hedges"] = [[w, h, *flat(p)] for w, h, p in o["hedges"]]
        if o["slabs"]:
            q["slabs"], q["over"] = [[s, *flat(p)] for s, p in o["slabs"]], [flat(p) for p in o["over"]]
        if o["pad"]:
            q["pad"], q["posts"] = flat(o["pad"]), flat(o["posts"])
        if L.get("yard"):
            q["yard"] = 1
        if (least := min([r["clear"] or L["clear"] for r in L["rows"] if r["marked"]] or [5.8])) < 5.8:
            q["clear"] = least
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
    new = code[:code.index(a) + len(a)] + "export const GROUND = " + json.dumps([round(v, 5) for v in GROUND]) + ";\nexport const LOTS = [\n" + written() + "\n];\n" + code[code.index(b):]
    if "--check" in sys.argv:
        if new != code:
            raise SystemExit("town3d/moorooka-lots.mjs isn't what this writes")
        print("the numbers are up to date")
    else:
        OUT.write_text(new, encoding="utf8"); print("wrote", OUT.relative_to(ROOT), len(new), "bytes")
    if "--cars" in sys.argv:
        # a low fence (13 in yards.bin) on concrete that's laid here, or right at its edge, isn't really there. With no length the model skips it, as it does the ones driveway_things.py takes out
        low = [i for i, q in enumerate(YARDS) if q[0] == 13 and (q[1:3] != q[4:6]).any() and any(L["laid"].buffer(.6).contains(LineString([q[1:3] / 10, q[4:6] / 10])) for L in LOTS)]
        if low:
            yards = np.fromfile(MOO / "yards.bin", "<i2").reshape(-1, 6); yards[low, 4:6] = yards[low, 1:3]; yards.tofile(MOO / "yards.bin"); print("wrote yards.bin:", len(low), "low fence taken off the concrete")
        if len(cars) == len(raw) // 4 and (cars.ravel() == raw).all():
            print("the cars are parked already"); return
        TOWN["cars"] = base64.b64encode(cars.astype("<i2").tobytes()).decode(); TOWN["counts"]["cars"] = len(cars)
        (MOO / "town.json").write_text(json.dumps(TOWN, separators=(",", ":"), ensure_ascii=False), encoding="utf8"); print("wrote town.json: now run tools/moorooka/versions.py")


if __name__ == "__main__":
    main()
