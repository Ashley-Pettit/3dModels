"""Moves Ipswich Road's carriageways to where they are: town.json's street lines, widths and footpaths, and the ground plan under them (town3d/moorooka/surface). See town3d/README.md, "Ipswich Road".

  python3 streets.py            # says what it would do, and draws it: $IPS_LOOK/<station>.png if that's set
  python3 streets.py --write    # does it, once: it won't run on a town that has had it

What it does:
- each piece of the road gets its line and width from design.py, and the side streets run on (or back) along their own line to meet it. The south-east side has one more piece than it had, at the end of the
  list (nothing else changes its place): the kerb steps back 2 m at the entrance at station 290;
- the link across the middle at Chaucer Street goes (it's left in the list as a single point): the real island runs straight past it;
- between the two outer kerbs it's all asphalt, with the mouths of the side streets rounded as the model rounds their kerbs. What was road and isn't any more is grass, but where real.py has it paved or a
  driveway across it. The footpaths stay where they were;
- kerbOff is looked at again along the new kerbs, as ../lidar/lidar_streets.py does.
Afterwards run things.py, then what town3d/README.md lists under "After any change to surface/"."""
import base64
import json
import os
import sys

import cv2
import numpy as np

import common as K
import design as D
import real as R
sys.path.insert(0, str(K.ROOT / "tools/moorooka"))
import ground_patch as G

WRITE, LOOK = "--write" in sys.argv, os.environ.get("IPS_LOOK")
T = json.loads(K.TOWN.read_text(encoding="utf-8"))
if len(T["roads"]) != 1418:
    sys.exit("this town has had it already")
OLD = [np.array(r[5], float).reshape(-1, 2) / 10 for r in T["roads"]]
WAS = {q["i"]: T["roads"][q["i"]][3] / 10 for q in D.PIECES if q["i"] < 1418}
WAS[1418] = WAS[910]
# the side streets by the place their first or last point has on the road: (its number, which end)
SIDE = {-1: {91.8: [(313, 0)], 130.1: [(1231, -1)], 325.9: [(286, 0)], 431.1: [(1118, 0), (477, 0)], 532: [(6, 0)], 638.2: [(678, 0)], 751.7: [(625, 0), (667, -1)], 860: [(1109, 0)], 1161.7: [(692, 0), (141, 0)]},
        1: {27.8: [(34, 0)], 132.6: [(1248, -1), (1231, 0)], 432.1: [(471, 0), (477, -1)], 534.2: [(1122, 0)], 638.9: [(577, 0)], 749: [(410, 0), (667, 0)], 858.9: [(623, 0)], 989.1: [(314, 0)], 1164.3: [(24, 0), (141, -1)]}}
CHAUCER = 726


def tenths(p):
    return [int(v) for v in np.round(np.asarray(p, float) * 10).ravel()]


# ---------------------------------------------------------------- the lines
new = {q["i"]: q["line"] for q in D.PIECES}
for i, p in new.items():
    if i == 1418:
        r = T["roads"][910]
        T["roads"].append([*r[:3], round(next(q["w"] for q in D.PIECES if q["i"] == i) * 10), r[4], tenths(p)])
    else:
        T["roads"][i][3], T["roads"][i][5] = round(next(q["w"] for q in D.PIECES if q["i"] == i) * 10), tenths(p)
node = {}
for q in D.PIECES:
    for s, e in ((q["a"], 0), (q["b"], -1)):
        if 0 < s < 1300 and s != 290:
            node[q["side"], s] = new[q["i"]][e]
sides = []
for side, at in SIDE.items():
    for s, L in at.items():
        for i, e in L:
            p = np.array(T["roads"][i][5], float).reshape(-1, 2) / 10
            p[e] = node[side, s]
            T["roads"][i][5] = tenths(p)
            if i not in (1231, 477, 667, 141):
                sides.append((i, e, side, s))
T["roads"][CHAUCER][5] = tenths(node[1, 27.8])
ROADS = [np.array(r[5], float).reshape(-1, 2) / 10 for r in T["roads"]]

# ---------------------------------------------------------------- the footpaths: measured from the kerb, so what's to be added or taken off to leave them where they were
line, wide = {}, {}
for side in (-1, 1):
    line[side], wide[side] = D.line_at(side)
said = []
for q in D.PIECES:
    f = T["footpaths"].get(str(910 if q["i"] == 1418 else q["i"]))
    if not f or f[1] <= 0:
        if q["i"] == 1418 and f:
            T["footpaths"]["1418"] = list(f)
        continue
    old = OLD[910 if q["i"] == 1418 else q["i"]]
    s = np.arange(min(q["a"], q["b"]) + 3, max(q["a"], q["b"]) - 3, 3.)
    os_, oo, on = K.so(np.array([old[0] + (old[-1] - old[0]) * t for t in np.linspace(0, 1, 60)]) if len(old) == 2 else np.vstack([a + (b - a) * np.linspace(0, 1, 40)[:, None] for a, b in zip(old[:-1], old[1:])]))
    k = np.argsort(os_)
    was = abs(np.interp(s, os_[k], oo[k])) + WAS[q["i"]] / 2
    now = abs(line[q["side"]](s)) + q["w"] / 2 if q["side"] * line[q["side"]](s).mean() > 0 else None
    far = float(np.mean(was - now)) + f[1] / 10
    T["footpaths"]["1418" if q["i"] == 1418 else str(q["i"])] = [f[0], max(4, round(far * 10))]
    said.append((q["i"], f[1] / 10, round(far, 1)))

# ---------------------------------------------------------------- the ground
g = G.Ground()


def near_line(X, Z, p):
    """how far places are from a line, and which side (the sign)"""
    best, sign = np.full(X.shape, 1e9, np.float32), np.zeros(X.shape, np.float32)
    for a, b in zip(p[:-1], p[1:]):
        d = b - a
        t = np.clip(((X - a[0]) * d[0] + (Z - a[1]) * d[1]) / (d @ d), 0, 1)
        r = np.hypot(X - a[0] - d[0] * t, Z - a[1] - d[1] * t)
        m = r < best
        best[m] = r[m]
        sign[m] = np.sign((Z - a[1]) * d[0] - (X - a[0]) * d[1])[m]
    return best, sign


def stations(X, Z, s0, s1):
    """station and offset of a window's dots, by the part of the line that's near it: worked out at every eighth and read between, as they change evenly"""
    h, w = X.shape
    pad = lambda a: np.pad(a, ((0, 8), (0, 8)), "reflect", reflect_type="odd")[::8, ::8]
    full, (X, Z) = np.mgrid[:h, :w].astype(np.float32) / 8, (pad(X), pad(Z))
    i0, i1 = max(0, np.searchsorted(K.S, s0 - 40) - 1), min(len(K.C) - 1, np.searchsorted(K.S, s1 + 40) + 1)
    best, s, o = np.full(X.shape, 1e9, np.float32), np.zeros(X.shape, np.float32), np.zeros(X.shape, np.float32)
    for i in range(i0, i1):
        a, d, L = K.C[i], K.C[i + 1] - K.C[i], K._seg[i]
        t = np.clip(((X - a[0]) * d[0] + (Z - a[1]) * d[1]) / L ** 2, 0, 1)
        r = np.hypot(X - a[0] - d[0] * t, Z - a[1] - d[1] * t)
        m = r < best
        best[m], s[m] = r[m], (K.S[i] + t * L)[m]
        o[m] = (((Z - a[1]) * d[0] - (X - a[0]) * d[1]) / L)[m]
    return tuple(cv2.remap(q, full[1], full[0], cv2.INTER_LINEAR) for q in (s, o))


def corner(kerb, other):
    """the rounded corner between the road's kerb and a side street's, as the model rounds it (moorooka-model.js, anJoin): its outline. kerb and other: a point on each and its direction away from the corner"""
    (p, d), (q, e) = kerb, other
    cr = d[0] * e[1] - d[1] * e[0]
    ta = ((q - p)[0] * e[1] - (q - p)[1] * e[0]) / cr
    P = p + d * ta
    c = d @ e
    tl = min(14., 5 / np.sqrt(max(1e-4, (1 - c) / (1 + c))))
    A, B = P + d * tl, P + e * tl
    u = np.linspace(0, 1, 13)[:, None]
    return np.vstack([[P], (1 - u) ** 2 * A + 2 * (1 - u) * u * P + u * u * B])


mouths = []
for i, e, side, s in sides:
    p = ROADS[i] if e == 0 else ROADS[i][::-1]
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    _, u = K.at(s)
    w = T["roads"][i][3] / 20
    shapes = []
    for d0, d1 in ((4, 8), (9, 15)):                           # (a street can bend a little in its first few metres)
        q1, q2 = (np.array([np.interp(d, L, p[:, 0]), np.interp(d, L, p[:, 1])]) for d in (d0, d1))
        v = (q2 - q1) / np.hypot(*(q2 - q1))                   # away from the road
        n = np.array([-v[1], v[0]])
        for sd in (-1, 1):
            d = u * np.sign((n * sd) @ u)                      # along the road, away from the mouth on this side
            st = K.so([p[0]])[0][0] + np.sign(d @ u) * (w + 6)
            kerb = K.xz(st, line[side](st) + side * wide[side](st) / 2)
            shapes.append(corner((kerb, d), (q1 + n * sd * w, v)))
    mouths.append((i, p, w, side, shapes))

COL = np.array([[92, 150, 84], [70, 70, 70], [205, 212, 220], [70, 100, 140]], np.uint8)
total = 0.
for s0 in np.arange(-69, 1406, 50):
    s1 = min(s0 + 50, 1406)
    P = np.array([K.xz(s, o) for s in np.linspace(s0, s1, 6) for o in (-24, 24)])
    W = G.Window(g, *P.min(0), *P.max(0), room=1.)
    X, Z = np.meshgrid(W.x.astype(np.float32), W.z.astype(np.float32))
    S, O = stations(X, Z, s0, s1)
    here = (S >= s0) & (S < s1) & (abs(O) < 26) & ((S < 1397) | (O < 0))      # (past that the south-east side is the mouth of Beaudesert Road)
    st = np.arange(s0 - 2, s1 + 2.1, .5)
    edge = {sd: np.array([line[sd](t) + sd * wide[sd](t) / 2 for t in st]) for sd in (-1, 1)}
    # the old kerbs: the old lines, by station
    gone = np.zeros(X.shape, bool)
    old = {}
    for sd in (-1, 1):
        near = np.zeros(X.shape, bool)
        out = np.full(len(st), np.nan)
        for q in D.PIECES:
            if q["side"] != sd or q["i"] == 1418:
                continue
            so_, oo_, _ = K.so(np.vstack([a + (b - a) * np.linspace(0, 1, 80)[:, None] for a, b in zip(OLD[q["i"]][:-1], OLD[q["i"]][1:])]))
            k = np.argsort(so_)
            m = (st >= so_.min()) & (st <= so_.max())
            out[m] = np.interp(st[m], so_[k], oo_[k]) + sd * WAS[q["i"]] / 2
        out = np.interp(st, st[~np.isnan(out)], out[~np.isnan(out)])
        old[sd] = out
    iN, iS, oN, oS = (np.interp(S, st, e_) for e_ in (edge[-1], edge[1], old[-1], old[1]))
    road = (O > iN) & (O < iS)
    side_ = np.zeros(X.shape, bool)
    for i, p, w, sd, shapes in mouths:
        if (p.max(0) < [W.x[0] - 20, W.z[0] - 20]).any() or (p.min(0) > [W.x[-1] + 20, W.z[-1] + 20]).any():
            continue
        side_ |= near_line(X, Z, p)[0] < w
        for q in shapes:
            side_ |= W.ring(q)
    asph = W.K == G.ASPH
    was_road = asph & (O > oN - .5) & (O < oS + .5)
    # the old rounded corners: asphalt past the old kerb beside a side street, joined to what was road
    round_ = np.zeros(X.shape, bool)
    for i, p, w, sd, shapes in mouths:
        q = OLD[i] if (np.hypot(*(OLD[i][-1] - ROADS[i][-1])) < .2 or len(OLD[i]) < 2) else OLD[i][::-1]
        round_ |= (near_line(X, Z, p)[0] < w + 7) & ((O - oS if sd > 0 else oN - O) < 7) & ((O - oS if sd > 0 else oN - O) > -1)
    corner_ = G.grown(was_road, asph & round_) & asph & round_
    gone = (was_road | corner_) & ~road & ~side_ & here & ((S < 1391) | (O < 0))
    lay = (road | side_ & (O > oN - 7.5) & (O < oS + 7.5)) & ~asph & here
    paved = np.zeros(X.shape, bool)
    for a, b in R.DRIVES:                                       # half a metre wider each side at the kerb
        far = np.clip(1 - (O - iS) / 1.5, 0, 1) * .5
        paved |= (S > a - far) & (S < b + far) & (O > iS)
    for a, b in R.PAVED:                                        # (as far as the footpath, not over it: a paved way right through is a driveway to kerb_drops.py)
        paved |= (S > a) & (S < b) & (O > iS) & (O < oS + 1.3)
    # behind the old kerb: a forecourt that's paved a good way back runs on to the new one. Behind a footpath, it's grass
    W.K[lay] = G.ASPH
    for sd, O_ in ((-1, oN - O), (1, O - oS)):
        paved_ = np.zeros(len(st))
        for k, t_ in enumerate(st):
            at_ = [W.dot(*K.xz(t_, old[sd][k] + sd * d)) for d in (.7, 3.3)]
            paved_[k] = all(W.was[q] == G.CONC for q in at_)
        paved_ = np.convolve(np.pad(paved_, 2, "edge"), np.ones(5) / 5, "valid") > .5
        mine = gone & (O * sd > 0)
        W.K[mine] = G.LAWN
        W.K[mine & (np.interp(S, st, paved_.astype(float)) > .5) & ~((sd > 0) & np.any([(S > a) & (S < b) for a, b in R.GRASS], 0))] = G.CONC
    # (what was grass or bare already between the new kerb and the old path is paved too, where it's paved)
    W.K[here & paved & (O > iS) & (O < oS + 2.6) & (W.K != G.CONC) & ~side_ & ((W.K != G.ASPH) | gone)] = G.CONC
    W.K[here & W.ring([K.xz(*q) for q in R.LANDING]) & ~road] = G.CONC
    for a, b, back in R.GRASS_NW:
        W.K[here & (S > a) & (S < b) & (O < iN) & (O > iN - back) & (W.K == G.CONC)] = G.LAWN
    if LOOK:
        im = COL[W.K[::2, ::2]].copy()
        f = lambda q: np.round(W.px(q) / 2 * 16).astype(np.int32)
        for sd in (-1, 1):
            cv2.polylines(im, [f([K.xz(t, line[sd](t)) for t in st])], False, (0, 255, 255), 1, cv2.LINE_AA, 4)
            for e_, c in ((edge[sd], (60, 60, 255)), (old[sd], (255, 160, 0))):
                cv2.polylines(im, [f([K.xz(t, o) for t, o in zip(st, e_)])], False, c, 1, cv2.LINE_AA, 4)
        cv2.imwrite(f"{LOOK}/{int(s0) + 70:04d}.png", im)
    total += W.done()

# ---------------------------------------------------------------- kerbOff: a kerb is left out where there's asphalt 0.85 and 1.45 m behind it
cells = set(map(tuple, np.frombuffer(base64.b64decode(T["kerbOff"]), "<i2").reshape(-1, 2).tolist()))


def kind(p):
    i, j = int((p[1] + G.D.SZ / 2) / G.D.PZ), int((p[0] + G.D.SX / 2) / G.D.PX)
    b = g.block(i // G.D.RES, j // G.D.RES)[i % G.D.RES, j % G.D.RES]
    return int(b.argmax()) if b.max() > 0 else G.EARTH


A = np.array(sorted(cells), float)
s_, o_, on = K.so(A + .5)
drop = {tuple(int(v) for v in c) for c in A[on & (abs(o_) < 17)]}
cells -= drop
for i in [q["i"] for q in D.PIECES] + [i for i, *_ in sides] + [1231, 477, 667, 141]:
    p, w = ROADS[i], T["roads"][i][3] / 20
    for a, b in zip(p[:-1], p[1:]):
        L = np.hypot(*(b - a))
        u = (b - a) / L
        n = np.array([-u[1], u[0]])
        Q = a + u * np.arange(0, L, .25)[:, None]
        _, o_, on = K.so(Q)
        for q in Q[on & (abs(o_) < 30)]:
            for sd in (-1, 1):
                k = q + n * sd * w
                if kind(q + n * sd * (w + .85)) == G.ASPH and kind(q + n * sd * (w + 1.45)) == G.ASPH:
                    cells.add((int(np.floor(k[0])), int(np.floor(k[1]))))
T["kerbOff"] = base64.b64encode(np.array(sorted(cells), "<i2").tobytes()).decode()

print("footpaths, metres from the kerb, before and after:", said)
print(f"{total:.0f} square metres of ground changed, {len(g.new)} blocks; kerbOff {len(drop)} cells out along the road, {len(cells)} in all now")
if WRITE:
    print(g.save())
    K.TOWN.write_text(json.dumps(T, separators=(",", ":")), encoding="utf-8")
