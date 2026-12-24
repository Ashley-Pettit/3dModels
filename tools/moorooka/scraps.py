#!/usr/bin/env python3
"""Moorooka's ground pictures: the scraps of old concrete and asphalt that lead nowhere, gone, and the ground brought up to the kerb at the street corners.

Ash asked for Inverloch's on 23 December 2026, with a picture of A'Beckett Street ("look around inverloch for random artifacts like this one. fix accordingly"), and for agents to
carry on with Moorooka's list on 24 December ("Spin up lots of agents to assign work not done yet"). tools/ground/inverloch/scraps.py did Inverloch's. Moorooka's pictures
(town3d/moorooka/surface) were drawn another way, so its scraps are other ones, and patios, pool surrounds and front paths are small pads that have to stay.

    python3 tools/moorooka/scraps.py              # what there is, by kind
    python3 tools/moorooka/scraps.py --list       # and where
    python3 tools/moorooka/scraps.py --write      # and takes it out of surface/ (9 minutes: it looks three times, as what's left of a piece may be a scrap)
    (then off_new_paving.py, cars_off_path.py, kerb_drops.py and tidy_things.py, each with --write; tools/ground/lidar/ground_sync.py; sales.py; versions.py)

  behind      asphalt on the grass side of the kerb. The model turns a kerb round a corner more tightly than the old road was drawn, so 315 of the 717 street corners had
              a black crescent between the kerb and the grass. It becomes what's next to it: grass, or the footpath, out to the kerb. The kerbs are the model's own (kerb_lines.mjs)
  front       grass or concrete on the road's side of the kerb: asphalt
  entrance    a strip of grass across a car park's entrance, with the entrance's asphalt still there at the kerb: asphalt again
  alone       concrete or asphalt by itself: anything under 2.2 m2; asphalt under 9 m2; and concrete under 9 m2 that's out on a lawn or a verge away from any house, or wedge shaped or
              crooked (what was drawn on purpose is a band or a square-cornered pad). Not if there's a car, a table, a barbecue, bins or anything else on it
  tail        a point of concrete under 72 cm wide sticking out of a bigger piece
  thread      asphalt under 72 cm wide, along a wall or the edge of a footpath
  pocket      a hole of less than 1.2 m2 in concrete, from two pieces side by side: concrete
  smudge      a bit of bare earth by itself on a lawn, away from trees, garden beds, houses and kerbs

Left: everything else by a house's wall, the bare earth between a footpath and a kerb (it reads as a worn edge from the footpath), car parks and yards, and what's on ground that a piece
of the town draws itself. Run it again and it finds next to nothing.
"""
import json
import subprocess
import sys
from collections import Counter
from pathlib import Path

import cv2
import numpy as np

import driveways as D
from ground_patch import ASPH, CONC, EARTH, LAWN, M, Ground, Window, far, grown, opened

M2 = D.PX * D.PZ
THIN = .36                                        # half the width of what's too thin to be a path
SPECK, LONE, POCKET = 2.2, 9.0, 1.2               # square metres
BEHIND, FRONT = 60., 30.                          # no more than this behind a kerb (a parking bay is more), or in front of it (unless it's on the street's own strip)
SHOWS, IN = .19, 8.                               # metres from the middle of the kerb's top (its back edge is 11 cm behind that, its foot 20 cm in front): any less is under it; any more is an entrance

# looked at one by one from above, and left: a lane between two buildings, a front path narrowing towards its gate, and three footpaths where they're broken off
LEAVE = [(-765, 1359), (-722, 280), (410, -1571), (-16, -484), (1597, -961)]
# and done by an outline, (these kinds in it, become this): the ragged edge of a footpath, to grass; a footpath across the round end of a street that its kerb cuts off; and the other way in
# to the car park at (-277, -457), where there's no kerb to go by
OUTLINES = [((EARTH, CONC), LAWN, [(998.95, -1033.5), (1001, -1033.5), (996.2, -1009.4), (993.55, -1009.4)]),
            ((LAWN, EARTH), CONC, [(1073, -669.6), (1084, -669), (1084, -667.7), (1073, -668.3)]),
            ((LAWN, EARTH), ASPH, [(-283.3, -460.2), (-279.6, -459), (-280.9, -457), (-284.6, -457.6)])]

T = D.T
SOLID = np.vstack([D.YARD[~np.isin(D.YARD[:, 0], (11, 12, 13)), 1:3] / 10, D.CARS])    # what stands on a pad: what's in the yards (not letterboxes, shrubs or front fences) and parked cars
TREES = D.packed("trees", 3)[:, :2] / 4


def pieces():
    """the kerb as the model lays it: the middle of each piece's top, from and to, which way is out from the road, and whether the ground there is drawn by hand"""
    P = np.array(json.loads(subprocess.run(["node", str(Path(__file__).with_name("kerb_lines.mjs"))], check=True, capture_output=True, text=True).stdout))
    a, b, back = (P[:, :2] + P[:, 4:6]) / 2, (P[:, 2:4] + P[:, 6:8]) / 2, P[:, 4:6] - P[:, :2]
    n = np.stack([a[:, 1] - b[:, 1], b[:, 0] - a[:, 0]], 1)              # (square to the piece: at a bend its ends are cut on the slant)
    n *= np.where((n * back).sum(1) < 0, -1, 1)[:, None]
    return a, b, n / np.maximum(np.hypot(*n.T), 1e-9)[:, None], P[:, 9] > 0


A, B, OUT, HAND = pieces()


def kerb(lo, hi):
    """the pieces near a part of the town"""
    return np.flatnonzero(((np.minimum(A, B) < hi) & (np.maximum(A, B) > lo)).all(1))


def dist(m):
    return far(m, M)


def parts(m, join=8):
    n, lab, st, mid = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=join)
    return lab, st, mid


class Square:
    """4 x 4 blocks and 40 m round them, a dot to a pixel, to look for scraps in"""

    def __init__(self, r0, c0):
        self.lo = D.origin(r0, c0)
        img = D.blocks(r0, c0)
        K = D.kinds(img)
        self.K = np.array([EARTH, LAWN, ASPH, CONC], np.uint8)[K]
        self.roof, self.road = D.rasters(r0, c0)
        self.line, self.side = np.zeros(K.shape, np.uint8), np.zeros(K.shape, np.int8)
        px = lambda p: (p - self.lo) / [D.PX, D.PZ]
        I = kerb(self.lo - 2, self.lo + D.N * M + 2)
        for i in I:
            a, b = np.floor(px(np.array([A[i], B[i]]))).astype(int)
            cv2.line(self.line, tuple(int(v) for v in a), tuple(int(v) for v in b), 2 if HAND[i] else 1, 1, 8)
        for way in (1, -1):                       # (45 cm each side of it: 1 behind the kerb, -1 the road's side)
            g = np.zeros(K.shape, np.uint8)
            for i in I:
                q = np.array([A[i], B[i], B[i] + OUT[i] * way * .45, A[i] + OUT[i] * way * .45])
                cv2.fillPoly(g, [np.round(px(q) * 16 - 8).astype(np.int32)], 1, shift=4)
            self.side[(g > 0) & (self.line == 0)] = way

    def mine(self, c):
        return D.MAR <= c[0] < D.MAR + 4 * D.RES and D.MAR <= c[1] < D.MAR + 4 * D.RES

    def spot(self, m, y, x):
        """a place inside a piece, near its middle, in metres"""
        yy, xx = np.nonzero(m)
        j = np.argmin((xx - xx.mean()) ** 2 + (yy - yy.mean()) ** 2)
        return [round(float(self.lo[0] + (x + xx[j] + .5) * D.PX), 2), round(float(self.lo[1] + (y + yy[j] + .5) * D.PZ), 2)]

    def box(self, x, y, w, h):
        a, b = self.lo + [x * D.PX, y * D.PZ], self.lo + [(x + w) * D.PX, (y + h) * D.PZ]
        return [round(float(v), 1) for v in (*a, *b)]

    def among(self, P, m, y, x, reach=.4):
        """how many places are on a piece, or within `reach` metres of it"""
        q = np.floor((P[(P > self.lo + [x * D.PX - 1, y * D.PZ - 1]).all(1) & (P < self.lo + [(x + m.shape[1]) * D.PX + 1, (y + m.shape[0]) * D.PZ + 1]).all(1)] - self.lo) / [D.PX, D.PZ]).astype(int) - [x - 8, y - 8]
        near = dist(np.pad(m, 8)) <= reach
        q = q[((q >= 0) & (q < near.shape[::-1])).all(1)]
        return int(near[q[:, 1], q[:, 0]].sum())


def ring(sq, m, y, x):
    """what's round a piece: the share of its edge against grass, asphalt, concrete, earth"""
    g = np.pad(m, 1)
    e = (cv2.dilate(g.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & ~g
    y0, x0 = max(0, y - 1), max(0, x - 1)
    k = sq.K[y0:y + m.shape[0] + 1, x0:x + m.shape[1] + 1]
    e = e[y0 - y + 1:, x0 - x + 1:][:k.shape[0], :k.shape[1]]
    return np.bincount(k[e], minlength=4) / max(1, e.sum())


def at_kerb(sq):
    """asphalt behind the kerb, and grass or concrete in front of it: cut off from its own by the kerb's line"""
    K, line, side, out = sq.K, sq.line, sq.side, []
    hand = cv2.dilate((line == 2).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    off = dist(line > 0)
    for what, mask, way in (("behind", K == ASPH, 1), ("front", K != ASPH, -1)):
        lab, st, mid = parts(mask & (line == 0), 4)
        n = len(st)
        there, wrong = np.bincount(lab[side == way], minlength=n), np.bincount(lab[side == -way], minlength=n)
        byhand = np.zeros(n, bool)
        byhand[np.unique(lab[hand])] = True
        for i in np.flatnonzero((there > 2) & (there > 2 * wrong) & (st[:, 4] * M2 > .15) & (st[:, 4] * M2 < 400) & ~byhand):
            if not i or not sq.mine(mid[i]):
                continue
            x, y, w, h, a = (int(v) for v in st[i])
            s = (slice(y, y + h), slice(x, x + w))
            m = lab[s] == i
            area, on, deep = a * M2, float(sq.road[s][m].mean()), float(off[s][m].max())
            if deep < SHOWS or deep > IN or what == "front" and wrong[i] > .3 * there[i]:      # (the last: it's between two kerbs)
                continue
            if sq.roof[s][m].mean() > .5 or area > (BEHIND if what == "behind" else 400 if on > .9 else FRONT):
                continue
            q = dict(kind=what, at=sq.spot(m, y, x), box=sq.box(x, y, w, h), area=round(area, 2), deep=round(deep, 2))
            if what == "behind":
                # an entrance's own asphalt, with a footpath or the new verge across between it and the car park
                Y, X = slice(max(0, y - 14), y + h + 14), slice(max(0, x - 14), x + w + 14)
                l2, s2, _ = parts((K[Y, X] == ASPH) & (line[Y, X] == 0), 4)
                me = lab[Y, X] == i
                street = np.bincount(l2[side[Y, X] == -1], minlength=len(s2))
                lots = [t for t in range(1, len(s2)) if s2[t, 4] * M2 > 2.5 and street[t] < 3 and not me[l2 == t].any()]
                L = np.isin(l2, lots)
                d = dist(me)
                gap = float(d[L].min()) if lots else 99.
                if gap < 1.8 and there[i] * M > 2.2 and area > 2 and np.hypot(w, h) * M < 10:
                    between = (d + dist(L) < gap + .6) & ~me & ~L
                    if (K[Y, X][between] == CONC).mean() < .3:
                        out.append(dict(q, kind="entrance", gap=round(gap, 2)))
                    continue
            out.append(q)
    return out


def alone(sq):
    """paving that's by itself"""
    K, out = sq.K, []
    lab, st, mid = parts((K == ASPH) | (K == CONC) | sq.road)
    street = np.zeros(len(st), bool)
    street[np.unique(lab[sq.road])] = True
    house, bed = dist(sq.roof), dist(opened_px(K == EARTH, .3))
    for i in np.flatnonzero((st[:, 4] * M2 > .08) & (st[:, 4] * M2 < LONE) & ~street):
        if not i or not sq.mine(mid[i]):
            continue
        x, y, w, h, a = (int(v) for v in st[i])
        s = (slice(y, y + h), slice(x, x + w))
        m = lab[s] == i
        area, off = a * M2, float(house[s][m].min())
        if sq.roof[s][m].mean() > .8 or sq.among(SOLID, m, y, x):
            continue
        q = dict(kind="alone", at=sq.spot(m, y, x), box=sq.box(x, y, w, h), area=round(area, 2))
        if area < SPECK or (K[s][m] == ASPH).mean() > .5:
            out.append(q)
            continue
        # how even a band it is, and how much of its own rectangle it fills (the corners were drawn round)
        P = np.argwhere(m) * M
        c = P - P.mean(0)
        u = np.linalg.eigh(np.cov(c.T))[1][:, 1]
        t = c @ u
        wide = np.histogram(t, np.arange(t.min(), t.max() + .2, .2))[0] * M2 / .2
        wide = wide[int(len(wide) * .12):max(int(len(wide) * .12) + 1, int(np.ceil(len(wide) * .88)))]
        p15, p50, p85 = np.percentile(wide, (15, 50, 85))
        band = p85 - p15 < .3 and p50 < 1.8 and np.ptp(t) > 1.8 * p50
        (_, (e, f), _) = cv2.minAreaRect(cv2.findNonZero(m.astype(np.uint8)))
        e, f = sorted(((e + 1) * M, (f + 1) * M))
        full = area / (e * f - .858 * min(e / 2, .6) ** 2)
        out_of_bed = float(bed[s][m].min()) < .6                       # (a path from a garden bed by the door)
        slab = full > .86 and e > 1.8
        if off >= 2.5 and not (out_of_bed and band) and not slab or not band and off >= (.7 if out_of_bed else .2) and full < .765:
            out.append(q)
    return out


def opened_px(m, r):
    core = dist(~m) > r
    return m & (dist(core) < r + M) if core.any() else np.zeros_like(m)


def tails(sq):
    """what's too thin to be a path: a point sticking out of something wider, or a thread of asphalt, by itself or along the edge of a footpath"""
    K, away, out = sq.K, dist(sq.road), []
    for what, P in (("tail", (K == ASPH) | (K == CONC) | sq.road), ("thread", (K == ASPH) | sq.road)):
        core = dist(~P) > THIN
        body = P & (dist(core) < THIN + .12)
        lab, st, mid = parts(P & ~body & ~sq.road)
        for i in np.flatnonzero((st[:, 4] * M2 > .12) & (np.maximum(st[:, 2], st[:, 3]) * M > .8)):
            if not i or not sq.mine(mid[i]):
                continue
            x, y, w, h, a = (int(v) for v in st[i])
            s = (slice(max(0, y - 2), y + h + 2), slice(max(0, x - 2), x + w + 2))
            m = lab[s] == i
            if sq.roof[s][m].mean() > .5 or away[s][m].min() < .6:
                continue
            black = (K[s][m] == ASPH).mean() > .5
            if what == "tail":
                # (concrete joined at both ends is a path that narrows)
                ends = cv2.connectedComponents(((cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & body[s]).astype(np.uint8), connectivity=8)[0] - 1
                if black or ends != 1:
                    continue
            out.append(dict(kind=what, at=sq.spot(m, s[0].start, s[1].start), box=sq.box(x, y, w, h), area=round(a * M2, 2)))
    return out


def pockets(sq):
    """holes in the concrete, and earth by itself on the grass"""
    K, out = sq.K, []
    away, house, bed = dist(sq.road), dist(sq.roof), dist(opened_px(K == EARTH, .45))
    for what, mask in (("pocket", (K == LAWN) | (K == EARTH)), ("smudge", K == EARTH)):
        lab, st, mid = parts(mask & ~sq.road, 4)
        for i in np.flatnonzero((st[:, 4] * M2 > (.04 if what == "pocket" else .3)) & (st[:, 4] * M2 < (POCKET if what == "pocket" else 1.6))):
            if not i or not sq.mine(mid[i]):
                continue
            x, y, w, h, a = (int(v) for v in st[i])
            s = (slice(y, y + h), slice(x, x + w))
            m = lab[s] == i
            r = ring(sq, m, y, x)
            if sq.roof[s][m].mean() > .5 or away[s][m].min() < (.8 if what == "pocket" else 1.2) or sq.among(TREES, m, y, x, 1.5):
                continue
            if what == "pocket" and r[CONC] < .85 or what == "smudge" and (r[LAWN] < .8 or house[s][m].min() < .8 or bed[s][m].min() < 5):
                continue
            out.append(dict(kind=what, at=sq.spot(m, y, x), box=sq.box(x, y, w, h), area=round(a * M2, 2)))
    return out


def find(*looks):
    out = []
    for r0 in range(0, D.G, 4):
        for c0 in range(0, D.G, 4):
            sq = Square(r0, c0)
            for look in looks or (at_kerb, alone, tails, pockets):
                out += look(sq)
    left = lambda b: any(b[0] - 1.5 < x < b[2] + 1.5 and b[1] - 1.5 < z < b[3] + 1.5 for x, z in LEAVE)
    return [q for q in out if q["kind"] in ("behind", "front", "entrance") or not left(q["box"])]


def beside(w, me, i, behind):
    """is a piece on its own side of the kerb?"""
    ys, xs = np.nonzero(me)
    k = np.linspace(0, len(ys) - 1, min(80, len(ys))).astype(int)
    P = np.stack([w.x[xs[k]], w.z[ys[k]]], 1)
    g = B[i] - A[i]
    t = np.clip(((P[:, None] - A[i]) * g).sum(2) / np.maximum((g * g).sum(1), 1e-9), 0, 1)
    j = np.hypot(*np.moveaxis(P[:, None] - A[i] - g * t[..., None], 2, 0)).argmin(1)
    return ((((P - A[i][j]) * OUT[i][j]).sum(1) > 0) == behind).mean() > .85


def mend(g, q):
    """one of them, out of the pictures: how many square metres changed"""
    w = Window(g, *q["box"])
    K, wall = w.K, None
    if q["kind"] in ("behind", "front", "entrance"):
        i = kerb([w.x[0], w.z[0]], [w.x[-1], w.z[-1]])
        wall = w.line(A[i], B[i])
    if q["kind"] in ("behind", "front"):
        mine = K == ASPH if q["kind"] == "behind" else K != ASPH
        me = w.bit(mine & ~wall, *q["at"])
        if me.any() and (far(wall)[me].max() > q["deep"] + .6 or not beside(w, me, i, q["kind"] == "behind")):
            # (at this scale there's a way round the kerb's end, or it's all under the kerb and that's the grass behind: only what's on its own side of the kerb and near it, then)
            d, k = np.full(K.shape, 99.), np.zeros(K.shape, bool)
            X, Z = np.meshgrid(w.x, w.z)
            for a, b, n in zip(A[i], B[i], OUT[i]):
                v = b - a
                t = np.clip(((X - a[0]) * v[0] + (Z - a[1]) * v[1]) / max(1e-9, v @ v), 0, 1)
                e = np.hypot(X - a[0] - t * v[0], Z - a[1] - t * v[1])
                k = np.where(e < d, ((X - a[0]) * n[0] + (Z - a[1]) * n[1] > 0) == (q["kind"] == "behind"), k)
                d = np.minimum(d, e)
            x0, z0, x1, z1 = q["box"]
            me = w.bit(mine & ~wall & k & (d < q["deep"] + .2) & (X > x0 - .3) & (X < x1 + .3) & (Z > z0 - .3) & (Z < z1 + .3), *q["at"])
            if me.sum() * M2 / 16 > q["area"] * 1.6 + 1:
                return -1
        if not me.any():
            return 0.                              # (all of it's under the kerb)
        if q["kind"] == "front":
            K[me] = ASPH
        else:
            # (a footpath that ended there goes on to the kerb; not across the big ones, where its end would be an odd shape in the grass)
            w.fill(w.seam(me, .5, .95, wall), (LAWN, CONC), [(CONC, 2.5 if q["area"] < 20 else .5)])
    elif q["kind"] == "entrance":
        me = w.bit((K == ASPH) & ~wall, *q["at"])
        lab = cv2.connectedComponents(((K == ASPH) & ~wall & ~me).astype(np.uint8), connectivity=4)[1]
        d = far(me)
        street = np.isin(lab, np.unique(lab[(d < .3) & (lab > 0)]))
        big = np.bincount(lab.ravel()) * M2 / 16 > 2.5
        lot = lab == lab[np.unravel_index(np.where((lab > 0) & big[lab] & ~street, d, 99).argmin(), d.shape)]
        gap = d[lot].min()
        if gap > 2.2:
            return -1
        K[(d + far(lot) < gap + .4) & (K != ASPH) & ~wall] = ASPH
    elif q["kind"] == "alone":
        me = w.bit((K == ASPH) | (K == CONC), *q["at"])
        if me.sum() * M2 / 16 > q["area"] * 1.4 + .6:
            return -1                              # (joined to something by a hair)
        # (and the bare earth round it, if that's no more than a smudge)
        lab = cv2.connectedComponents((K == EARTH).astype(np.uint8), connectivity=8)[1]
        for t in np.unique(lab[(far(me) < .1) & (lab > 0)]):
            if (lab == t).sum() * M2 / 16 < 1.6:
                me |= lab == t
        w.fill(w.seam(me), (LAWN, ASPH, CONC, EARTH))
    elif q["kind"] in ("tail", "thread"):
        P = K == ASPH if q["kind"] == "thread" else (K == ASPH) | (K == CONC)
        thin = P & ~opened(P, THIN)
        me = w.bit(thin, *q["at"])
        kind = ASPH if q["kind"] == "thread" else CONC
        if me.sum() * M2 / 16 > (8 if kind == ASPH else q["area"] * 2 + 1):
            return -1                              # (it's most of a path)
        w.fill(w.seam(me), [k for k in (LAWN, ASPH, CONC, EARTH) if k != kind])
    else:
        me = w.bit((K == LAWN) | (K == EARTH) if q["kind"] == "pocket" else K == EARTH, *q["at"])
        if me.sum() * M2 / 16 > q["area"] * 1.6 + .2:
            return -1                              # (open to the lawn by a hair)
        K[me] = CONC if q["kind"] == "pocket" else LAWN
    return w.done()


def tell(L):
    for k in ("behind", "front", "entrance", "alone", "tail", "thread", "pocket", "smudge"):
        Q = [q for q in L if q["kind"] == k]
        if Q:
            print(f"{k:9} {len(Q):4}  {sum(q['area'] for q in Q):7.0f} m2")
    if "--list" in sys.argv:
        for q in L:
            print(json.dumps(q))


def main():
    if "--write" not in sys.argv:
        tell(find())
        return
    # the kerbs first: a bit of footpath can be by itself only once the grass behind a corner is grass. Then the rest, twice: what's left of a piece may be a scrap
    n = Counter()
    for looks in ((at_kerb,), (alone, tails, pockets), (alone, tails, pockets)):
        g, L = Ground(), find(*looks)
        tell(L)
        for q in L:
            m2 = mend(g, q)
            n[q["kind"]] += m2 > 0
            n["m2"] += max(0, m2)
        if looks[0] is at_kerb:
            for kinds, into, P in OUTLINES:
                w = Window(g, *np.min(P, 0), *np.max(P, 0))
                w.K[w.ring(P) & np.isin(w.K, kinds)] = into
                n["m2"] += w.done()
        print("  %d blocks changed, %d bytes before and %d after" % g.save())
    print(dict(n))


if __name__ == "__main__":
    main()
