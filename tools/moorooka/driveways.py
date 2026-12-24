#!/usr/bin/env python3
"""Moorooka's driveways that stopped short of the road, carried on to the kerb.

Ash asked for Inverloch's on 22 December 2026 ("where there is a driveway, the driveway should sit ontop so that I see the colour of the driveway"; #1382), and for
agents to carry on with Moorooka's list on 24 December ("Spin up lots of agents to assign work not done yet"). About 1,100 of the driveways in the ground plan
(town3d/moorooka/surface) ended on the grass, most about 5 m from the road. Nearly two in three had a crossing until 12 and 13 December, when the footpaths were redone
and the verges laid again (three in four of those went in 8a5e3763); the rest never had one. All from the plan, the street lines, the survey's buildings and what stands in the yards: no photographs.

    mkdir <was>; git archive d7815bb7 town3d/moorooka/surface | tar x -C <was>                    # the plan just before the footpaths were redone
    python3 tools/moorooka/driveways.py --was <was>/town3d/moorooka/surface --list               # finds them, says which it leaves and why, and writes driveways.json
    python3 tools/moorooka/driveways.py --paint                                                  # paints the outlines in driveways.json into surface/
    python3 tools/moorooka/driveway_things.py --write                                            # fences, letterboxes, bins, trees, parked cars and bus stops off them
    python3 tools/ground/clear_paving.py <lights> --write                                        # street lights off them (see the top of it)
    python3 tools/ground/lidar/ground_sync.py . <a copy of surface/ from before> --write         # the pictures from further off
    python3 tools/moorooka/versions.py

It has been done. To do it again, start from the ground as it was before (cb516ebb), not from its own work. With neither --list nor --paint it only says what it finds: on
the painted plan, next to nothing.

What it looks at: concrete of 10 to 160 square metres, at least 2 m wide, whose nearest edge is 1.2 to 9 m from a street. First each piece as it is, then with the footpaths taken
off, so a driveway that runs into a footpath and stops there counts too. Which of those are driveways:
- the way to the kerb was concrete in the older plan: it is one, whatever's left of it, and it goes back the same way;
- otherwise it has straight sides, points at a street and has nothing in the way, or a car is parked on it. The ones in BY_EYE were looked at one by one from above.

Each is carried on from its own end, as wide as it is, with straight sides, over the footpath, and half a metre wider each side at the kerb. One that lies well off square turns
square on to the kerb. The paint stops at the kerb's line and at the edge of the asphalt, and nothing goes on the road.

Left alone, each with its reason: patios (a table or a barbecue on it, or lying along the middle of a house's side as patios were drawn; on a corner their ends face a street), the
paving round swimming pools, front paths, footpaths, slabs, what lies along the street or has a building in the way, what reaches the road already, and any whose road end is on ground
that a piece of the town draws itself (ownPath, ownKerb and ownMedian in town3d/moorooka-*.mjs).
"""
import base64
import json
import math
import subprocess
import sys
from collections import Counter
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
TOWN = ROOT / "town3d/moorooka"
LIST = Path(__file__).resolve().with_name("driveways.json")
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
G, RES, MAR = 16, 1024, 200                       # blocks a side, pixels a block, pixels of its neighbours round each square of 4 x 4 blocks
N = 4 * RES + 2 * MAR
AREA, THICK, SHORT = (10, 160), 2.0, (1.2, 9.0)   # what to look at: square metres, metres wide, metres from the street's edge
THIN = 2.5                                        # and no narrower than this where it's carried on
WIDER = 12.                                       # and how wide where the older plan had it going to the kerb (units' and shops' forecourts)
WIDE = (1.9, 7.0)                                 # how wide a driveway is at its end
BEND = .45                                        # how slanted to the street one lies (1 is 45 degrees) when its crossover turns square on to the kerb
FLARE, SPLAY = .5, 1.5                            # how much wider it is each side at the kerb, and over what length
INTO = 1.2                                        # how far back into the old concrete it starts
ST = .1                                           # metres a step when a shape is read in its own frame

# looked at one by one from above: driveways the rules below can't read (at a bend or a street's round end, or with a garage beside them). The middle of the
# concrete, and the way it heads: degrees round from east by way of south
BY_EYE = [(-492, 156, 100), (1555, -878, 343), (1144, -1238, 87), (893, -908, 213), (-20, -895, 98), (954, -886, 29),
          (-35, -877, 8), (-1458, -759, 278), (993, -620, 183), (1636, -543, 8), (358, -495, 40), (53, 375, 111), (61, 652, 42), (-1214, 1168, 8),
          (296, 1635, 101), (1014, 1607, 52), (-914, -1353, 10), (832, -1292, 298), (1580, -841, 317), (730, -624, 230), (-366, 914, 180),
          (-894, -1343, 279), (-865, 884, 338)]
# and these the rules would carry on, but the house has a driveway there already, or it's a path or a traffic island
NOT = [(1601, -667), (285, 561), (-406, -44), (-287, -191), (-590, -15), (-389, 902), (-176, -1027), (-436, -673), (138, -1223),
       (38, -784), (-551, -1052), (749, -377), (-280, 558), (145, 1101), (-1164, -1242), (445, -1159),
       (1336, -1442), (-203, -812), (-8, -419),
       (401, 461), (-183, -1143), (-1272, -1077), (638, 801),
       # these five are on something drawn by hand: grass that the community centre's and St Brendan's pieces lay over them, as they aren't there; the corner of Dora Street;
       # and the front fences of two of the houses round 6 Beaudesert Road, whose gates are further along
       (-472, 88), (-663, 372), (-141, -25), (-182, -1004), (-274, -941)]

T = json.loads((TOWN / "town.json").read_text(encoding="utf-8"))
SX, SZ = T["meta"]["size"]
PX, PZ = SX / G / RES, SZ / G / RES
ROADS = [(i, r[0], r[2], r[3] / 10, np.array(r[5], float).reshape(-1, 2) / 10, r[4]) for i, r in enumerate(T["roads"]) if len(r[5]) >= 4]


def packed(name, n):
    return np.frombuffer(base64.b64decode(T[name]), "<i2").reshape(-1, n)


def outlines():
    o, out, m = np.frombuffer(base64.b64decode(T["buildings"]), "<i2"), [], 0
    while m < len(o):
        n = int(o[m])
        out.append(o[m + 7:m + 7 + n * 2].reshape(-1, 2).astype(float) / 10)
        m += 7 + n * 2
    return out


HOUSES = outlines()
CARS = packed("cars", 4)[:, :2] / 4
YARD = np.fromfile(TOWN / "yards.bin", "<i2").reshape(-1, 6).astype(float)
POOLS = YARD[np.isin(YARD[:, 0], (1, 2))]                         # kind (1 square, 2 round), x and z (decimetres), angle (tenths of a degree), two sizes (centimetres)
TABLES = YARD[np.isin(YARD[:, 0], (7, 8)), 1:3] / 10              # the barbecues, and the tables and chairs: four patios in five got one
WAS = Path(sys.argv[sys.argv.index("--was") + 1]) if "--was" in sys.argv else None
MIDDLES = np.array([p.mean(0) for p in HOUSES])


# ---------------------------------------------------------------- a square of 4 x 4 blocks, as pictures

def blocks(r0, c0, folder=None):
    folder = folder or TOWN / "surface"
    b = np.zeros((N, N, 3), np.uint8)
    for r in range(-1, 5):
        for c in range(-1, 5):
            if 0 <= r0 + r < G and 0 <= c0 + c < G:
                t = np.asarray(Image.open(folder / f"{r0 + r}_{c0 + c}.webp").convert("RGB"))
                y0, x0 = MAR + r * RES, MAR + c * RES
                ys, xs = slice(max(0, y0), min(N, y0 + RES)), slice(max(0, x0), min(N, x0 + RES))
                b[ys, xs] = t[ys.start - y0:ys.stop - y0, xs.start - x0:xs.stop - x0]
    return b


def origin(r0, c0):
    return np.array([-SX / 2 + c0 * SX / G - MAR * PX, -SZ / 2 + r0 * SZ / G - MAR * PZ])


def kinds(img):
    k = (np.argmax(img, 2) + 1).astype(np.uint8)
    k[img.max(2) <= 128] = OTHER
    return k


def streets(p):
    """the carriageways the model puts a kerb along"""
    return p[1] <= 3 and not p[2] & 1


def rasters(r0, c0):
    lo = origin(r0, c0)
    hi = lo + [N * PX, N * PZ]
    px = lambda p: np.round((np.asarray(p) - lo) / [PX, PZ] * 16 - 8).astype(np.int32)
    roof, road = np.zeros((N, N), np.uint8), np.zeros((N, N), np.uint8)
    for p in HOUSES:
        if not ((p.max(0) < lo).any() or (p.min(0) > hi).any()):
            cv2.fillPoly(roof, [px(p)], 1, shift=4)
    for q in ROADS:
        w, p = q[3], q[4]
        if not streets(q) or (p.max(0) < lo - 10).any() or (p.min(0) > hi + 10).any():
            continue
        for a, b in zip(p, p[1:]):
            d = b - a
            L = np.hypot(*d)
            if L > 1e-6:
                n = np.array([-d[1], d[0]]) / L * w / 2
                cv2.fillPoly(road, [px([a + n, b + n, b - n, a - n])], 1, shift=4)
        for a in p[1:-1]:
            cv2.circle(road, tuple(int(v) for v in px(a)), int(w / 2 / PX * 16), 1, -1, shift=4)
    return roof > 0, road > 0


# ---------------------------------------------------------------- one piece of concrete, in its own frame

def turns(P):
    """the ways an outline runs, 0 to 90 degrees: the turn that lines the most of it up into straight sides, and the next best that's a different way (a
    driveway that meets a footpath at an angle has two)"""
    Q = P - P.mean(0)

    def score(d):
        r, t = math.radians(d), 0
        for x in (Q @ np.array([math.cos(r), math.sin(r)]), Q @ np.array([-math.sin(r), math.cos(r)])):
            y = (x - x.min()) / .1
            i = y.astype(int)
            f = y - i
            h = np.bincount(i, weights=1 - f, minlength=i.max() + 2) + np.bincount(i + 1, weights=f, minlength=i.max() + 2)
            h = h[:-1] + h[1:]
            t += float((h * h).sum())
        return t
    A = np.arange(0, 90, 1.)
    v = np.array([score(d) for d in A])
    out = []
    for k in np.argsort(-v):
        if all(min(abs(A[k] - o), 90 - abs(A[k] - o)) > 4 for o in out) and v[k] >= max(np.roll(v, 1)[k], np.roll(v, -1)[k]):
            out.append(A[k])
        if len(out) == 3:
            break
    fine = []
    for a in out:
        for step in (.5, .2):
            B = a + step * np.arange(-3, 4)
            a = B[np.argmax([score(d) for d in B])]
        fine.append(a % 90)
    return fine


def stretches(row, gap=3, least=4):
    """[start, stop) of each stretch of a row that's set, small gaps closed"""
    d = np.diff(np.r_[0, row.astype(np.int8), 0])
    out = []
    for a, b in zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1)):
        if out and a - out[-1][1] <= gap:
            out[-1][1] = b
        else:
            out.append([a, b])
    return [r for r in out if r[1] - r[0] >= least]


def tracks(m):
    """each part of a piece with straight sides: rows one after another whose stretch keeps its two edges, to 30 cm"""
    live, done = [], []
    for k, row in enumerate(m):
        now = []
        for a, b in stretches(row):
            t = next((t for t in live if abs(a - t["a"]) <= 3 and abs(b - t["b"]) <= 3), None)
            if t:
                live.remove(t)
                t["A"].append(a)
                t["B"].append(b)
                t["k1"] = k
                t["a"], t["b"] = np.median(t["A"][-25:]), np.median(t["B"][-25:])
            else:
                t = dict(a=a, b=b, A=[a], B=[b], k0=k, k1=k)
            now.append(t)
        done += live
        live = now
    return [dict(a=float(np.median(t["A"])), b=float(np.median(t["B"])), k0=t["k0"], k1=t["k1"]) for t in done + live if t["k1"] - t["k0"] >= 7]


def look(sq, mask, box, v):
    """The piece looked at along v, a unit vector away from the street: each straight-sided part of it that could be a driveway heading that way, with what's
    between it and the road. In metres: u across, v up it."""
    img, K, roof, road, tar, lo, was = sq
    y, x, h, w = box
    ys, xs = np.nonzero(mask)
    u = np.array([-v[1], v[0]])
    P = np.stack([lo[0] + (xs + x + .5) * PX, lo[1] + (ys + y + .5) * PZ], 1)
    o = P.mean(0)
    U, V = (P - o) @ u, (P - o) @ v
    ua, va = U.min() - 2, V.min() - 14
    nu, nv = int((U.max() + 2 - ua) / ST) + 1, int((min(V.max(), V.min() + 45) + 3 - va) / ST) + 1
    GU, GV = np.meshgrid(ua + (np.arange(nu) + .5) * ST, va + (np.arange(nv) + .5) * ST)
    xi = np.floor((o[0] + GU * u[0] + GV * v[0] - lo[0]) / PX).astype(int)
    yi = np.floor((o[1] + GU * u[1] + GV * v[1] - lo[1]) / PZ).astype(int)
    ok = (xi >= 0) & (xi < N) & (yi >= 0) & (yi < N)
    xi, yi = np.clip(xi, 0, N - 1), np.clip(yi, 0, N - 1)
    m = np.zeros_like(ok)
    inside = ok & (xi >= x) & (xi < x + w) & (yi >= y) & (yi < y + h)
    m[inside] = mask[yi[inside] - y, xi[inside] - x]
    rd, rf, kd, wd = tar[yi, xi] & ok, roof[yi, xi] & ok, K[yi, xi], was[yi, xi] & ok
    out = []
    for t in tracks(m):
        ia, ib = int(round(t["a"])), int(round(t["b"]))
        wide = (t["b"] - t["a"]) * ST
        if wide < WIDE[0] or ib - ia < 3:
            continue
        # the piece's own end that way: the slant or the footpath in front of the straight part
        k = t["k0"]
        while k > 0 and m[k - 1, ia:ib].any():
            k -= 1
        reach = []
        for c in (ia, (ia + ib) // 2, ib - 1):
            j = np.flatnonzero(rd[:t["k0"] + 1, np.clip(c, 0, nu - 1)])
            reach.append(None if not len(j) else float(t["k0"] - j.max() - 1) * ST)
        # (how wide it is further in, where its end was cut off at a slant)
        ic, sides = (ia + ib) // 2, []
        for r in range(t["k0"], min(nv, max(t["k1"], t["k0"] + 60))):
            if m[r, ic]:
                sides.append((r, ic - int(np.argmin(m[r, ic::-1])) + 1, ic + int(np.argmin(m[r, ic:]))))
        sides = np.array(sides or [(t["k0"], ia, ib)])
        fa, fb = np.percentile(sides[:, 1], 15), np.percentile(sides[:, 2], 85)
        whole = sides[(sides[:, 1] <= fa + 2) & (sides[:, 2] >= fb - 2), 0]
        full = (ua + fa * ST, ua + fb * ST, va + (whole[0] if len(whole) else t["k0"]) * ST)
        q = dict(o=o, u=u, v=v, full=full, sides=np.stack([va + sides[:, 0] * ST, ua + sides[:, 1] * ST, ua + sides[:, 2] * ST], 1), a=ua + t["a"] * ST, b=ua + t["b"] * ST, w=wide, body=va + t["k0"] * ST, run=(t["k1"] - t["k0"] + 1) * ST, reach=reach, slant=9., roof=0., grass=9., back=0., gap=99., paved=0.)
        out.append(q)
        if None in reach:
            continue
        way = slice(max(0, t["k0"] - int(round(max(reach) / ST))), t["k0"])
        lane, over = kd[way, ia:ib], ~rd[way, ia:ib]          # (what's between it and the road)
        far = min(nv, t["k1"] + 13)
        bare = np.isin(lane, (LAWN, OTHER)) & over
        q.update(slant=abs(reach[0] - reach[2]) / wide, paved=float((wd[way, ia:ib] & bare).sum()) / max(1, int(bare.sum())), gap=float(np.mean(reach)) - (t["k0"] - k) * ST, roof=float((rf[way, ia:ib] & over).sum()) / max(1, int(over.sum())),
                 grass=float(bare.sum()) / max(1, ib - ia) * ST, back=float(rf[t["k1"]:far, ia:ib].mean()) if far > t["k1"] else 0.)
    return out


def at(q, a, b):
    return q["o"] + np.multiply.outer(np.asarray(a, float), q["u"]) + np.multiply.outer(np.asarray(b, float), q["v"])


def round_pool(P):
    """is most of a piece (its points) within 2.2 m of a swimming pool?"""
    for k, x, z, a, w, l in POOLS[(abs(POOLS[:, 1:3] / 10 - P.mean(0)) < 12).all(1)]:
        r = math.radians(a / 10)
        d = P - [x / 10, z / 10]
        d = np.hypot(*d.T) - w / 200 if k == 2 else np.hypot(np.maximum(0, abs(d @ [math.cos(r), -math.sin(r)]) - w / 200), np.maximum(0, abs(d @ [math.sin(r), math.cos(r)]) - l / 200))
        if d.min() < .5 and (d < 2.2).mean() > .6:
            return True
    return False


def patio(P, ways):
    """is a piece (its points, and the ways its sides run) a patio? A table or a barbecue on it, or a patio's shape: along the middle of a house's side, 3 m deep and no more than
    7 m long. (Every patio was first drawn that way, out the back; on a corner, its end faces a street)"""
    c = P.mean(0)
    if any(np.hypot(*(P - t).T).min() < 1 for t in TABLES[(abs(TABLES - c) < 14).all(1)]):
        return True
    for i in np.flatnonzero((abs(MIDDLES - c) < 25).all(1)):
        for t in ways:
            u = np.array([math.cos(math.radians(t)), math.sin(math.radians(t))])
            v = np.array([-u[1], u[0]])
            for a, b in ((u, v), (v, u)):
                x, y, p, r = HOUSES[i] @ a, HOUSES[i] @ b, np.percentile(P @ a, (2, 98)), np.percentile(P @ b, (2, 98))
                wide = x.max() - x.min()
                if wide > 5 and abs(p[1] - p[0] - min(7, wide)) < 1.3 and abs(p.mean() - (x.min() + x.max()) / 2) < 1.3:
                    for near, far in ((r[0] - y.max(), r[1] - y.max()), (y.min() - r[1], y.min() - r[0])):
                        if -1.3 < near < .9 and 1.6 < far < 3.6:
                            return True
    return False


def behind(q):
    """the house it goes with (the nearest to where it starts), and how much nearer the street that comes than the straight part's own start: over 0, and it starts
    behind the front of the house"""
    c = at(q, (q["a"] + q["b"]) / 2, q["body"] + min(2., q["run"] / 2))
    best = None
    for i in np.flatnonzero((abs(MIDDLES - c) < 40).all(1)):
        p, d = HOUSES[i], 1e9
        for s, e in zip(p, np.roll(p, -1, 0)):
            g = e - s
            t = np.clip(((c - s) @ g) / max(1e-9, g @ g), 0, 1)
            d = min(d, np.hypot(*(s + g * t - c)))
        if d < 9 and (best is None or d < best[0]):
            best = (d, q["body"] - ((p - q["o"]) @ q["v"]).min())
    return best


# ---------------------------------------------------------------- finding them

def square(r0, c0, folder=None):
    """a square of the plan: the picture, its kinds, the roofs, the carriageways, the carriageways with the asphalt that rounds their corners and ends, where it starts, and
    what was concrete in the older plan"""
    img = blocks(r0, c0, folder)
    K = kinds(img)
    roof, road = rasters(r0, c0)
    near = cv2.distanceTransform((~road).astype(np.uint8), cv2.DIST_L2, 5) * PX < 7
    n, lab = cv2.connectedComponents((road | (near & (K == ASPH))).astype(np.uint8), connectivity=4)
    touch = np.zeros(n, bool)
    touch[np.unique(lab[road])] = True
    touch[0] = False
    return img, K, roof, road, touch[lab], origin(r0, c0), kinds(blocks(r0, c0, WAS)) == CONC if WAS else np.zeros((N, N), bool)


def pieces(sq):
    """The concrete that stops short of a street, as [mask, box, record]. Two looks at it: each piece as it is; then with the footpaths taken off (whatever's under
    1.9 m wide), so a driveway that runs into a footpath is a piece of its own"""
    img, K, roof, road, tar, lo, was = sq
    away = cv2.distanceTransform((~road).astype(np.uint8), cv2.DIST_L2, 5) * PX
    con = (K == CONC).astype(np.uint8)
    core = cv2.distanceTransform(con, cv2.DIST_L2, 5) * PX > .95
    wide = ((cv2.distanceTransform((~core).astype(np.uint8), cv2.DIST_L2, 5) * PX < .97) & (con > 0)).astype(np.uint8)
    seen, out = np.zeros((N, N), bool), []
    n, lab = cv2.connectedComponents(wide, connectivity=4)
    there = np.zeros(n, bool)
    there[np.unique(lab[away < SHORT[0]])] = True
    there[0] = False
    there = there[lab]
    by = cv2.distanceTransform((~there).astype(np.uint8), cv2.DIST_L2, 5) * PX < 1.2
    for joined, pic in ((False, con), (True, wide)):
        n, lab, st, cen = cv2.connectedComponentsWithStats(pic, connectivity=4)
        for i in range(1, n):
            x, y, w, h, a = (int(v) for v in st[i])
            area = a * PX * PZ
            if not (MAR <= cen[i][0] < MAR + 4 * RES and MAR <= cen[i][1] < MAR + 4 * RES) or not AREA[0] <= area <= AREA[1]:
                continue
            mask = lab[y:y + h, x:x + w] == i
            d = float(away[y:y + h, x:x + w][mask].min())
            if not SHORT[0] <= d <= SHORT[1] or (seen[y:y + h, x:x + w] & mask).sum() > .5 * a:
                continue
            if cv2.distanceTransform(np.pad(mask, 1).astype(np.uint8), cv2.DIST_L2, 5).max() * 2 * PX < THICK:
                continue
            seen[y:y + h, x:x + w] |= mask
            broad = float((wide[y:y + h, x:x + w][mask] > 0).mean())
            edge = mask & ~(cv2.erode(np.pad(mask, 1).astype(np.uint8), np.ones((3, 3), np.uint8))[1:-1, 1:-1] > 0)
            beside = float(by[y:y + h, x:x + w][edge].mean())
            at_ = np.floor((CARS - lo) / [PX, PZ]).astype(int) - [x, y]
            at_ = at_[((at_ >= 0) & (at_ < [w, h])).all(1)]
            car = bool(mask[at_[:, 1], at_[:, 0]].any())
            under = float(roof[y:y + h, x:x + w][mask].mean())
            out.append((mask, (y, x, h, w), dict(x=round(float(lo[0] + (cen[i][0] + .5) * PX), 1), z=round(float(lo[1] + (cen[i][1] + .5) * PZ), 1), area=round(area, 1), short=round(d, 1), broad=round(broad, 2), beside=round(beside, 2), under=round(under, 2), car=car, joined=joined)))
    return out, there


def outline(sq, mask, box):
    """the edge of a piece, between pixels, in metres"""
    y, x, h, w = box
    m = np.pad(mask, 3)
    B = np.zeros(m.shape, np.float32)
    y0, x0 = max(0, y - 3), max(0, x - 3)
    part = sq[0][y0:y + h + 3, x0:x + w + 3, 2].astype(np.float32)
    B[y0 - y + 3:y0 - y + 3 + part.shape[0], x0 - x + 3:x0 - x + 3 + part.shape[1]] = part
    gx, gy = cv2.Sobel(B, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(B, cv2.CV_32F, 0, 1, ksize=3) / 8
    g = np.hypot(gx, gy)
    ey, ex = np.nonzero(m & ~(cv2.erode(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (g > 4))
    if len(ey) < 12:
        return None
    off = np.clip((B[ey, ex] - 128) / g[ey, ex], -1, 1)
    return np.stack([(ex - gx[ey, ex] / g[ey, ex] * off) * PX, (ey - gy[ey, ex] / g[ey, ex] * off) * PZ], 1)


def search(sq):
    """every piece in a square: (its outline to paint and which edge that ends at, its record), or (None, its record with the reason it's left)"""
    out, (P, there) = [], pieces(sq)
    for mask, box, rec in P:
        if any(abs(x - rec["x"]) < 1.5 and abs(z - rec["z"]) < 1.5 for x, z in NOT):
            out.append((None, dict(rec, why="not a driveway, or there's one there already (looked at)")))
            continue
        E = outline(sq, mask, box)
        views = []
        hand = next((h for x, z, h in BY_EYE if abs(x - rec["x"]) < 1.5 and abs(z - rec["z"]) < 1.5), None)
        if hand is not None:
            r = [math.radians(hand + k) for k in range(-6, 7, 2)] + [math.radians(t + 90 * k) for t in turns(E) for k in range(4) if abs((t + 90 * k - hand + 180) % 360 - 180) < 15]
            views = [q for a in r for q in look(sq, mask, box, -np.array([math.cos(a), math.sin(a)])) if 1.9 <= q["w"] <= WIDE[1]]
            if views:
                q = max(views, key=lambda q: min(q["run"], 12) - .2 * abs(q["w"] - 3))
                front = [p for p in views if p["v"] is q["v"] and p["body"] < q["body"] and p["run"] >= 1.5 and p["w"] >= 2.4]
                q = dict(min(front, key=lambda p: p["body"]) if front else q)
                mid, w = (q["a"] + q["b"]) / 2, max(THIN, q["w"])
                q.update(a=mid - w / 2, b=mid + w / 2, w=w)
                out.append(fits(sq, there, q, dict(rec, had=False, by_eye=True, w=round(w, 1), run=round(q["run"], 1), slant=round(q["slant"], 2))))
                continue
        th = turns(E) if E is not None else []
        ys, xs = np.nonzero(mask)
        at_ = np.stack([sq[5][0] + (xs + box[1] + .5) * PX, sq[5][1] + (ys + box[0] + .5) * PZ], 1)
        rec["not"] = "round a swimming pool" if round_pool(at_) else "a patio" if not rec["car"] and patio(at_, th) else None
        for th in th:
            for k in range(4):
                r = math.radians(th + 90 * k)
                views += look(sq, mask, box, np.array([math.cos(r), math.sin(r)]))
        q, rec = choose(views, rec)
        out.append(fits(sq, there, q, rec) if q else (None, rec))
    return out


def choose(views, rec):
    """which way it heads, if it's a driveway: (frame, record), or (None, record with the reason it's left)"""
    # (how slanted it can be: more if a car's parked on it, or it's plainly long, as at a bend or a street's round end)
    steep = lambda q: 1.75 if rec["car"] else 1.6 if q["run"] >= max(4.5, 2.5 * q["w"]) else 1.2
    near = lambda q, limit=0: q["slant"] <= (limit or steep(q)) and min(q["reach"]) < 13 and max(q["reach"]) < 17
    best = lambda Q: max(Q, key=lambda q: min(q["run"], 9) + 2.5 * (q["back"] > .25) - .5 * float(np.mean(q["reach"])) - 2 * (q["w"] > 4.5) - 6 * max(0., q["slant"] - .2))
    ok = [q for q in views if q["w"] <= WIDE[1]]
    # the older plan had it going to the kerb this way
    had = [q for q in views if near(q, 1.75) and q["paved"] > .7 and q["grass"] > .5 and q["w"] <= WIDER and q["run"] >= min(1.5, .4 * q["w"])]
    odd = rec.pop("not")
    if had:
        q = best(had)
    elif odd:
        return None, dict(rec, why=odd)
    else:
        if rec["broad"] < .5:
            return None, dict(rec, why="a path, with a wide end")
        if not ok:
            return None, dict(rec, why="a slab, too wide for a driveway" if views else "points at no street")
        # the way it lies: from a house's wall square on to the street; or its longest straight part, if that's as long as it's wide
        house = [q for q in ok if near(q) and q["back"] > .25 and q["slant"] < .35 and q["w"] >= 2.4 and q["run"] >= max(2., .55 * q["w"])]
        long = [q for q in ok if q["run"] >= q["w"]]
        lies = [q for q in long if q["run"] >= .7 * max(p["run"] for p in long)] if long else ok
        way = house + [q for q in lies if near(q)] or [q for q in long if near(q) and q["run"] >= 4 and q["slant"] < .6]
        # or a car's parked on it; or it's a slab out in front of a house, as wide as a double garage, and near the footpath
        way = way or [q for q in ok if near(q) and rec["car"] and q["run"] >= 2] or [q for q in ok if near(q) and q["slant"] < .25 and q["w"] >= 4.5 and q["run"] >= 3.5
                                                                                      and rec["short"] <= 6 and (behind(q) or (9, 9))[0] <= 3 and behind(q)[1] < 0]
        if not way:
            return None, dict(rec, why="lies along the street, not up to it" if any(near(q, 8) for q in ok) else "points at no street")
        q = best(way)
    # (one that's wider by the house is carried on from the narrower part in front)
    front = [p for p in ok if p["v"] is q["v"] and p["body"] < q["body"] and p["run"] >= 1.5 and p["w"] >= 2.4 and p["a"] > q["a"] - .5 and p["b"] < q["b"] + .5
             and near(p, 1.75) and (not had or p["paved"] > .7)]
    q = dict(min(front, key=lambda p: p["body"]) if front else q)
    a, b, body = q["full"]
    if q["w"] < 2.8 and q["w"] + .2 < b - a < 4.5 and body - q["body"] < 8:
        q.update(run=q["run"] - (body - q["body"]), a=a, b=b, w=b - a, body=body)
    h = behind(q)
    rec = dict(rec, had=bool(had), w=round(q["w"], 1), run=round(q["run"], 1), grass=round(q["grass"], 1), slant=round(q["slant"], 2),
               **(dict(house=round(float(h[0]), 1), behind=round(float(h[1]), 1)) if h else {}))
    if q["grass"] < .5:
        return None, dict(rec, why="runs on over asphalt or concrete already")
    if not had:
        if rec["under"] > .3 and not rec["joined"] and not 2.7 <= q["w"] <= 3.8:
            return None, dict(rec, why="mostly under a building")
        if q["w"] < 2.3 and not rec["car"] and not (q["run"] >= 5 and h and h[0] < 5 and rec["broad"] > .8 and not rec["joined"]):
            return None, dict(rec, why="a path, with a wide end")
        if q["slant"] > BEND and q["run"] < q["w"] and not rec["car"]:
            return None, dict(rec, why="no straight end to carry on")
        if q["w"] >= 5.5 and q["run"] <= 3.7:
            return None, dict(rec, why="a slab, too wide for a driveway")
        if q["w"] >= 4 and rec["beside"] > .2:
            return None, dict(rec, why="a slab beside a driveway that's there")
    if q["w"] < THIN:
        mid = (q["a"] + q["b"]) / 2
        q.update(a=mid - THIN / 2, b=mid + THIN / 2, w=THIN)
    return q, rec


def fits(sq, there, q, rec):
    """its outline, if there's room for it"""
    p = ring(q, sq)
    if not p:
        return None, dict(rec, why="points at no street")
    img, K, roof, road, tar, lo, was = sq
    e = np.round((p[0] - lo) / [PX, PZ] * 16 - 8).astype(np.int32)
    x0, y0 = np.maximum(0, e.min(0) // 16 - 2)
    x1, y1 = e.max(0) // 16 + 3
    m = np.zeros((y1 - y0, x1 - x0), np.uint8)
    cv2.fillPoly(m, [(e - [x0 * 16, y0 * 16]).astype(np.int32)], 1, shift=4)
    m = (m > 0)[:N - y0, :N - x0]
    part = lambda a: a[y0:y0 + m.shape[0], x0:x0 + m.shape[1]]
    new = m & (part(K) != CONC) & ~part(road)
    # down the middle of it: how much isn't concrete yet
    a, b = p[0][[0, -1]].mean(0), p[0][3:-3].mean(0)
    i = np.round((np.linspace(a, b, 60) - lo) / [PX, PZ] - .5).astype(int)
    bare = (K[i[:, 1], i[:, 0]] != CONC).mean()
    rec = dict(rec, gap=round(float(bare * np.hypot(*(b - a))), 1), new=round(float(new.sum() * PX * PZ), 1), ring=np.round(p[0], 2).tolist(), to=p[1])
    if not rec["had"] and not rec.get("by_eye"):
        if rec["gap"] > SHORT[1] + 1.5 or rec["new"] > 48:
            return None, dict(rec, why="too far from the street the way it points")
        # (an outline takes in the eaves, which are half a metre past the wall: a driveway can run along under those)
        under = cv2.distanceTransform(np.pad(part(roof), 1).astype(np.uint8), cv2.DIST_L2, 5)[1:-1, 1:-1] * PX > .7
        if (new & under).sum() * PX * PZ > .3:
            return None, dict(rec, why="a building in the way")
        # along beside one that reaches the street already, not on the way of it
        if (m & part(there)).sum() > .3 * m.sum() and bare > .55:
            return None, dict(rec, why="there's a driveway there already")
    if rec["new"] < 1:
        return None, dict(rec, why="runs on over asphalt or concrete already")
    return p, rec


# ---------------------------------------------------------------- from its own end to the kerb

def lines():
    """the carriageways as numbers: each straight's start, way, length and half its width; and each bend's middle and half its width"""
    S, J = [], []
    for q in ROADS:
        if streets(q):
            for a, b in zip(q[4], q[4][1:]):
                l = np.hypot(*(b - a))
                if l > 1e-6:
                    S.append([*a, *((b - a) / l), l, q[3] / 2])
            J += [[*c, q[3] / 2] for c in q[4][1:-1]]
    return np.array(S), np.array(J)


STRAIGHTS, BENDS = lines()


def kerb(P, d, sq):
    """how far from P, going along d, to the edge of the first street (its line, to the millimetre) or of asphalt that's part of one, whichever's nearer: (metres, which)"""
    ax, az, gx, gz, l, h = STRAIGHTS[(abs(STRAIGHTS[:, 0] - P[0]) < STRAIGHTS[:, 4] + 30) & (abs(STRAIGHTS[:, 1] - P[1]) < STRAIGHTS[:, 4] + 30)].T
    lo, hi = np.zeros(len(ax)), np.full(len(ax), 30.)
    for f, df, m0, m1 in (((P[0] - ax) * gx + (P[1] - az) * gz, d[0] * gx + d[1] * gz, 0 * l, l), ((P[1] - az) * gx - (P[0] - ax) * gz, d[1] * gx - d[0] * gz, -h, h)):
        df = np.where(abs(df) < 1e-9, 1e-9, df)
        t0, t1 = (m0 - f) / df, (m1 - f) / df
        lo, hi = np.maximum(lo, np.minimum(t0, t1)), np.minimum(hi, np.maximum(t0, t1))
    best = float(np.where(hi > lo, lo, 1e9).min(initial=1e9))
    fx, fz = P[0] - BENDS[:, 0], P[1] - BENDS[:, 1]
    B, C = fx * d[0] + fz * d[1], fx * fx + fz * fz - BENDS[:, 2] ** 2
    k = B * B > C
    r = np.sqrt(B[k] ** 2 - C[k])
    best = min(best, float(np.where(r - B[k] > 0, np.maximum(0, -B[k] - r), 1e9).min(initial=1e9)))
    img, tar, lo = sq[0], sq[4], sq[5]
    t = np.arange(0, min(best, 16.) + .4, .02)
    x, y = (P[0] + d[0] * t - lo[0]) / PX - .5, (P[1] + d[1] * t - lo[1]) / PZ - .5
    i, j = np.floor(y).astype(int), np.floor(x).astype(int)
    ok = (i >= 0) & (j >= 0) & (i < N - 1) & (j < N - 1)
    t, fy, fx, i, j = t[ok], (y - i)[ok], (x - j)[ok], i[ok], j[ok]
    g = lambda a, b: img[a, b, 1].astype(np.float32)
    v = (g(i, j) * (1 - fx) + g(i, j + 1) * fx) * (1 - fy) + (g(i + 1, j) * (1 - fx) + g(i + 1, j + 1) * fx) * fy
    k = np.flatnonzero((v > 128) & (tar[i, j] | tar[i, j + 1] | tar[i + 1, j] | tar[i + 1, j + 1]))
    if len(k) and t[k[0]] < best - .15:
        return float(t[k[0]]), "asphalt"
    return (best, "kerb") if best < 30 else (None, None)


def ring(q, sq):
    """The outline to paint: from inside the old concrete, straight sides, opening out at the kerb, and along the kerb's line. One that lies well off square to the street
    turns square on to the kerb from the middle of its end. Where the old end comes to a point, the sides open out from there, so there's no step. The first three points
    and the last three are its two sides, from the house to the kerb. None if the street isn't there all along it"""
    half, d, bend = q["w"] / 2, -q["v"], q["slant"] > BEND
    C = at(q, (q["a"] + q["b"]) / 2, q["body"] + (min(half, q["run"] / 2) if bend else 0))
    if bend:
        # (the nearest bit of kerb, near enough: the shortest of the ways round)
        turn = lambda r: np.array([d[0] * math.cos(r) - d[1] * math.sin(r), d[0] * math.sin(r) + d[1] * math.cos(r)])
        d = min((turn(math.radians(r)) for r in range(-99, 100, 3)), key=lambda e: kerb(C, e, sq)[0] or 99)
    u = np.array([d[1], -d[0]])
    u = u if u @ q["u"] > 0 or bend else -u
    hit = lambda x: kerb(C + u * x, d, sq)
    X = list(np.linspace(-half, half, max(5, math.ceil(half * 8) + 1)))          # (every 25 cm, so it follows a round end, or a step in the kerb)
    step = X[1] - X[0]
    H = [hit(x) for x in X]
    if any(h[0] is None for h in H):
        return None
    for first in (True, False):                # (half a metre along the kerb, however it slants)
        e, f, way = (0, 1, -1) if first else (-1, -2, 1)
        x = X[e] + way * FLARE / math.hypot(1, (H[e][0] - H[f][0]) / step)
        h = hit(x)
        if h[0] is None or abs(h[0] - H[e][0]) > 1.5:          # (the kerb turns away there: no wider on that side)
            x, h = X[e], H[e]
        X.insert(0 if first else len(X), x)
        H.insert(0 if first else len(H), h)
    into = 0 if bend else min(INTO, q["run"])
    end = [np.array([-half, half]), np.array([-half, half])]
    if not bend:
        r = q["sides"][np.argmin(abs(q["sides"][:, 0] - q["body"] - into))]
        own = np.clip(r[1:] - (q["a"] + q["b"]) / 2, -half, half)
        if (abs(own) < half - .12).any() and own[1] - own[0] > .6:
            end[0] = own
    sides = []
    for i, k in ((1, 0), (-2, 1)):
        top, kerbside = C + u * end[0][k] - d * into, C + u * X[i] + d * max(0., H[i][0] - SPLAY)
        t = into / max(into + max(0., H[i][0] - SPLAY), 1e-6)
        sides.append([top, top + (kerbside - top) * t if abs(end[0][k]) < half - .1 or bend else C + u * end[1][k], kerbside])
    K = []
    for i, (x, h) in enumerate(zip(X, H)):
        if i and abs(h[0] - H[i - 1][0]) > .4:              # (round a step in the kerb, not across the corner of the road)
            K.append(C + u * (x if h[0] > H[i - 1][0] else X[i - 1]) + d * min(h[0], H[i - 1][0]))
        K.append(C + u * x + d * h[0])
    return np.array(sides[0] + K + sides[1][::-1]), "asphalt" if any(h[1] == "asphalt" for h in H) else "kerb"


# ---------------------------------------------------------------- the ground drawn by hand, and the painting

HAND = """import { readFileSync } from "node:fs";
const M = await Promise.all(process.argv.slice(1).map(f => import(f))), P = JSON.parse(readFileSync(0, "utf8"));
process.stdout.write(JSON.stringify(P.map(([x, z]) => M.some(m => m.ownPath?.(x, z) || m.ownKerb?.(x, z) || m.ownMedian?.(x, z)))));"""


def by_hand(rings):
    """which of the outlines are on ground that a piece of the town draws itself"""
    pts, own = [], []
    for i, P in enumerate(rings):
        P = np.array(P)
        top = (P[0] + P[-1]) / 2
        S = np.concatenate([P[1:-1]] + [top + (P[3:-3] - top) * t for t in (.35, .6, .85)])
        pts += S.tolist()
        own += [i] * len(S)
    files = [f.as_uri() for f in sorted((ROOT / "town3d").glob("moorooka-*.mjs"))]
    got = json.loads(subprocess.run(["node", "--input-type=module", "-e", HAND, *files], input=json.dumps(pts), capture_output=True, text=True, check=True).stdout)
    return {i for i, g in zip(own, got) if g}


def depth(P, X, Z):
    """metres inside an outline, minus outside it"""
    d, inside = np.full(X.shape, 1e9), np.zeros(X.shape, bool)
    for a, b in zip(P, np.roll(P, -1, 0)):
        g = b - a
        l = g @ g
        if l < 1e-9:
            continue
        t = np.clip(((X - a[0]) * g[0] + (Z - a[1]) * g[1]) / l, 0, 1)
        d = np.minimum(d, np.hypot(X - a[0] - t * g[0], Z - a[1] - t * g[1]))
        if a[1] != b[1]:
            inside ^= ((a[1] > Z) != (b[1] > Z)) & (X < a[0] + (Z - a[1]) * g[0] / g[1])
    return np.where(inside, d, -d)


def paint(rings, folder):
    """each outline into the blocks it's on, as concrete up to the edge of the asphalt. Only the blocks that change are written: how many, and their bytes before and after"""
    todo, start = {}, np.array([-SX / 2, -SZ / 2])
    for P in rings:
        P = np.array(P)
        c0, r0 = np.floor((P.min(0) - 1.7 - start) / [SX / G, SZ / G]).astype(int)
        c1, r1 = np.floor((P.max(0) + 1.7 - start) / [SX / G, SZ / G]).astype(int)
        for r in range(max(0, r0), min(G - 1, r1) + 1):
            for c in range(max(0, c0), min(G - 1, c1) + 1):
                todo.setdefault((r, c), []).append(P)
    n, was, now = 0, 0, 0
    for (r, c), L in sorted(todo.items()):
        f = folder / f"{r}_{c}.webp"
        img = np.asarray(Image.open(f).convert("RGB")).astype(np.int16)
        old, lo = img.copy(), start + [c * SX / G, r * SZ / G]
        for P in L:
            x0, y0 = np.maximum(0, np.floor((P.min(0) - 1.7 - lo) / [PX, PZ])).astype(int)
            x1, y1 = np.minimum(RES, np.ceil((P.max(0) + 1.7 - lo) / [PX, PZ])).astype(int)
            if x0 >= x1 or y0 >= y1:
                continue
            X, Z = np.meshgrid(lo[0] + (np.arange(x0, x1) + .5) * PX, lo[1] + (np.arange(y0, y1) + .5) * PZ)
            new = np.clip(np.round(128 + 80 * depth(P, X, Z)), 0, 255).astype(np.int16)
            a = img[y0:y1, x0:x1]
            b = np.maximum(a[..., 2], np.minimum(new, 256 - a[..., 1]))
            a[..., 0] = np.where(b > a[..., 2], np.minimum(a[..., 0], 256 - b), a[..., 0])
            a[..., 2] = b
        if (img != old).any():
            was += f.stat().st_size
            Image.fromarray(img.astype(np.uint8)).save(f, lossless=True, quality=100, method=4)
            now += f.stat().st_size
            n += 1
    return n, was, now


def find():
    found = []
    for r0 in range(0, G, 4):
        for c0 in range(0, G, 4):
            found += search(square(r0, c0))
    yes = [i for i, (p, r) in enumerate(found) if p]
    for i in by_hand([found[i][0][0] for i in yes]):
        found[yes[i]] = (None, dict(found[yes[i]][1], why="on ground that's drawn by hand"))
    for joined, what in ((False, "pieces by themselves"), (True, "joined to a footpath")):
        F = [r for p, r in found if r["joined"] == joined]
        print(len(F), "stop short,", what + ":", dict(Counter(r.get("why", "a driveway") for r in F)))
    return found


def fewer(P):
    """an outline without the points along the kerb that say nothing: a straight kerb needs only its ends. The first three and the last three are always its two sides"""
    K = P[3:-3]
    keep = [K[0]]
    for i in range(1, len(K) - 1):
        a, b, c = np.array(keep[-1]), np.array(K[i + 1]), np.array(K[i])
        g = b - a
        if abs(g[0] * (c - a)[1] - g[1] * (c - a)[0]) / max(1e-6, np.hypot(*g)) > .015:
            keep.append(K[i])
    return P[:3] + keep + [K[-1]] + P[-3:]


def main():
    if "--paint" in sys.argv:
        L = json.loads(LIST.read_text(encoding="utf-8"))
        print(len(L), "driveways, %d blocks changed, %d bytes before and %d after" % paint([r["ring"] for r in L], TOWN / "surface"))
        return
    L = [r for p, r in find() if p]
    if "--list" in sys.argv:
        rows = [json.dumps(dict(at=[r["x"], r["z"]], had=r["had"], to=r["to"], new=r["new"], ring=fewer(r["ring"])), separators=(",", ":")) for r in L]
        LIST.write_text("[\n" + ",\n".join(rows) + "\n]\n", encoding="utf-8")
        print(len(L), "listed,", round(sum(r["new"] for r in L)), "square metres to paint")
    elif L:
        print("still to carry on:", [(r["x"], r["z"]) for r in L])


if __name__ == "__main__":
    main()
