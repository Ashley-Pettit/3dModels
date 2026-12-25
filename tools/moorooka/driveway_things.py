#!/usr/bin/env python3
"""What stood on the grass where driveways.py has laid paving, moved off it. Run once, after driveways.py --paint.

    python3 tools/moorooka/driveway_things.py [--write] [--last | --drawn]    # --last: only for the last strips that kerb_drops.py --pave laid; --drawn: only for the ones
                                                                              # that one_drive.py carried out to the kerb (their fences have their gaps already)

- House fronts (MOO_LITE in app.html and beta/app.html): the front fence opens where the paving crosses it (`c`), as fronts_ground.py and fronts_cuts.py did for the
  drives they laid (Ash, 20 November 2026: "reconnect paths, fix driveways and fences").
- Low front fences (yards.bin, kind 13) and boundary fences (town.json): the part across a driveway comes out. The longer piece keeps its place in the list; the other,
  if it's a metre or more, goes at the end.
- Letterboxes and wheelie bins: to the nearest grass beside the driveway. Shrubs: out.
- Cars parked at the kerb across a driveway: along the same kerb to the nearest free length of grass.
- Trees on a driveway, or within 25 cm of one: to the nearest clear grass.
- Bus stops: along the street until the shelter and its post are clear of every driveway, 8 m at most.

No tree or car is taken out. The model gives each its size, turn and colour by its place in the list, and thins the trees out for a phone the same way, so taking one
out changes the trees and cars all over town (clear_paving.py takes trees out).

Street lights are tools/ground/clear_paving.py's: run that next, with the lights read out of the running town to every decimal.
"""
import base64
import json
import math
import re
import sys
from collections import Counter

import numpy as np
from PIL import Image

import driveways as D

WRITE, ONLY = "--write" in sys.argv, next((k for k in ("last", "drawn") if "--" + k in sys.argv), None)
T, LAWN, CONC, OTHER = D.T, D.LAWN, D.CONC, D.OTHER
RINGS = [np.array(r["ring"]) for r in json.loads(D.LIST.read_text(encoding="utf-8")) if not ONLY or r.get(ONLY)]
LOW, HIGH = np.array([p.min(0) for p in RINGS]), np.array([p.max(0) for p in RINGS])
STREETS = [q for q in D.ROADS if D.streets(q)]
YARDS = D.TOWN / "yards.bin"
log, tiles = Counter(), {}


def kind(x, z):
    """what the ground plan has at a point, or at many"""
    x, z = np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(z, float))
    c, r = np.floor((x + D.SX / 2) / D.PX).astype(int), np.floor((z + D.SZ / 2) / D.PZ).astype(int)
    out = np.zeros(len(x), np.uint8)
    for key in set(zip((r // D.RES).tolist(), (c // D.RES).tolist())):
        if not (0 <= key[0] < D.G and 0 <= key[1] < D.G):
            continue
        if key not in tiles:
            tiles[key] = D.kinds(np.asarray(Image.open(D.TOWN / f"surface/{key[0]}_{key[1]}.webp").convert("RGB")))
        m = (r // D.RES == key[0]) & (c // D.RES == key[1])
        out[m] = tiles[key][r[m] % D.RES, c[m] % D.RES]
    return out


def deep(P):
    """how far each point is inside the new paving, minus how far outside it (-9: nowhere near)"""
    P = np.atleast_2d(np.asarray(P, float))
    d = np.full(len(P), -9.)
    lo, hi = P.min(0) - 3, P.max(0) + 3
    for i in np.flatnonzero((HIGH > lo).all(1) & (LOW < hi).all(1)):
        d = np.maximum(d, D.depth(RINGS[i], P[:, 0], P[:, 1]))
    return d


def clear(x, z, r):
    """is it grass, with none but grass or garden within r?"""
    a = np.arange(0, 2 * math.pi, math.pi / 6)
    return kind(x, z)[0] == LAWN and np.isin(kind(x + r * np.cos(a), z + r * np.sin(a)), (LAWN, OTHER)).all()


def housed(x, z):
    p = np.array([x, z])
    return any(D.depth(D.HOUSES[i], np.array([x]), np.array([z]))[0] > -.3 for i in np.flatnonzero((abs(D.MIDDLES - p) < 40).all(1)))


def street(x, z):
    """the nearest street: how far to its middle, the place there, the way it runs, half its width"""
    best, p = (99., None, None, 0.), np.array([x, z])
    for q in STREETS:
        L = q[4]
        if (L.max(0) < p - 40).any() or (L.min(0) > p + 40).any():
            continue
        for a, b in zip(L, L[1:]):
            g = b - a
            l = np.hypot(*g)
            if l < 1e-6:
                continue
            c = a + g * np.clip((p - a) @ g / l / l, 0, 1)
            d = float(np.hypot(*(p - c)))
            if d < best[0]:
                best = (d, c, g / l, q[3] / 2)
    return best


def pieces(a, b):
    """a fence from a to b without what's across the new paving: the runs that are left, longest first, or None if it doesn't cross any"""
    L = float(np.hypot(*(b - a)))
    if L < .5:
        return None
    s = np.linspace(0, L, max(3, int(L / .1) + 1))
    on = deep(a + (b - a) * (s / L)[:, None]) > -.12
    if on.sum() * .1 < .4:
        return None
    runs, i = [], 0
    while i < len(s):
        j = i
        while j + 1 < len(s) and on[j + 1] == on[i]:
            j += 1
        if not on[i]:
            runs.append((s[i], s[j]))
        i = j + 1
    return sorted((r for r in runs if r[1] - r[0] >= 1), key=lambda r: r[0] - r[1])


# ---- house fronts
num = lambda v: "%g" % round(v, 1)


def front(m):
    row = m.group(0)
    if " f: [" not in row or ONLY == "drawn":
        return row
    N, S = np.array([float(m.group(1)), float(m.group(2))]), np.array([float(m.group(3)), float(m.group(4))])
    L = float(np.hypot(*(S - N)))
    if L < 1:
        return row
    u = (S - N) / L
    n = np.array([u[1], -u[0]])
    get = lambda k, other: float(k.group(1)) if k else other
    A, B = get(re.search(r" from: (-?[\d.]+)", row), 0.), get(re.search(r" to: (-?[\d.]+)", row), L)
    s = np.arange(A, B + .05, .1)
    if len(s) < 5:
        return row
    P = N + u * s[:, None] + n * .25
    d = deep(P)
    if (d > 0).sum() * .1 < .4:
        return row
    # the whole width of paving that the fence meets there, not only what's new
    hard = np.isin(kind(P[:, 0], P[:, 1]), (D.ASPH, CONC)) | (d > 0)
    old = re.search(r", c: (\[\[.*?\]\])", row)
    cuts, i = json.loads(old.group(1)) if old else [], 0
    more = []
    while i < len(s):
        j = i
        while j + 1 < len(s) and hard[j + 1] == hard[i]:
            j += 1
        if hard[i] and (d[i:j + 1] > 0).any() and j - i >= 4:
            lo, hi = s[i] - .1, s[j] + .1
            # (a paved front is no reason to lose the whole fence: only where the driveway is)
            if hi - lo > 8:
                k = i + np.flatnonzero(d[i:j + 1] > 0)
                lo, hi = s[k[0]] - .1, s[k[-1]] + .1
            more.append([lo, hi])
        i = j + 1
    more = [q for q in more if not any(c[0] <= q[0] + .25 and c[1] >= q[1] - .25 for c in cuts)]
    if not more:
        return row
    joined = []
    for q in sorted(cuts + more):
        if joined and q[0] <= joined[-1][1] + .3:
            joined[-1][1] = max(joined[-1][1], q[1])
        else:
            joined.append(list(q))
    text = ", c: [" + ", ".join(f"[{num(max(0, a))}, {num(min(L, b))}]" for a, b in joined) + "]"
    log["house fronts opened"] += 1
    return row[:old.start()] + text + row[old.end():] if old else re.sub(r"\s*\}(\s*,?\s*(//.*)?)$", lambda k: text + " }" + k.group(1), row, count=1)


FRONT = re.compile(r"\{ N: \[(-?[\d.]+), (-?[\d.]+)\], S: \[(-?[\d.]+), (-?[\d.]+)\][^\n]*")
pages = {}
for name in ("app.html", "beta/app.html"):
    f = D.ROOT / name
    text = f.read_text(encoding="utf-8")
    if "const MOO_LITE = [" not in text:
        continue
    a = text.index("const MOO_LITE = [")
    b = a + text[a:].index("\n  ];")
    log["house fronts opened"] = 0
    pages[f] = text[:a] + FRONT.sub(front, text[a:b]) + text[b:]
    print(name + ":", log["house fronts opened"], "house fronts opened")
del log["house fronts opened"]

# ---- yards.bin: kind, x and z (decimetres), angle, two sizes; a low front fence (13) is from x, z to the two sizes, in decimetres
Y = np.fromfile(YARDS, "<i2").reshape(-1, 6).astype(np.int64)
keep, extra = np.ones(len(Y), bool), []
near = np.flatnonzero(deep(Y[:, 1:3] / 10) > -.45)
for i in np.flatnonzero(Y[:, 0] == 13):
    a, b = Y[i, 1:3] / 10, Y[i, 4:6] / 10
    runs = pieces(a, b)
    if runs is None:
        continue
    log["low front fences opened"] += 1
    u = (b - a) / np.hypot(*(b - a))
    for k, r in enumerate(runs[:2]):
        p, q = np.round((a + u * r[0]) * 10), np.round((a + u * r[1]) * 10)
        row = [13, int(p[0]), int(p[1]), int(Y[i, 3]), int(q[0]), int(q[1])]
        if k == 0:
            Y[i] = row
        else:
            extra.append(row)
    if not runs:
        Y[i, 4:6] = Y[i, 1:3]                      # (no length: the model skips it)
steps = sorted(((dx * .2, dz * .2) for dx in range(-20, 21) for dz in range(-20, 21) if dx * dx + dz * dz <= 400), key=lambda o: math.hypot(*o))
for i in near:
    k, x, z = int(Y[i, 0]), Y[i, 1] / 10, Y[i, 2] / 10
    if k == 12:
        keep[i] = False
        log["shrubs taken out"] += 1
        continue
    if k not in (10, 11):
        if k in (3, 4, 5, 6, 9, 14, 17) and deep([x, z])[0] > 0:
            log[f"left on it: kind {k} at {x}, {z}"] += 1
        continue
    name, r = ("wheelie bins", .55) if k == 10 else ("letterboxes", .3)
    if deep([x, z])[0] <= -r:
        continue
    d0 = street(x, z)[0]
    # the nearest grass, as near as can be to as far back from the street as it was
    spots = [(math.hypot(dx, dz), x + dx, z + dz) for dx, dz in steps if clear(x + dx, z + dz, r) and not housed(x + dx, z + dz)][:60]
    spot = min(spots, key=lambda q: q[0] + 1.5 * abs(street(q[1], q[2])[0] - d0), default=None)
    if spot:
        Y[i, 1], Y[i, 2] = round(spot[1] * 10), round(spot[2] * 10)
        log[name + " moved"] += 1
    else:
        keep[i] = False
        log[name + " taken out"] += 1
Y = np.concatenate([Y[keep], np.array(extra, np.int64).reshape(-1, 6)])

# ---- boundary fences: x, z to x, z in decimetres
F, extra = D.packed("fences", 4).astype(np.int64).copy(), []
for i in range(len(F)):
    a, b = F[i, :2] / 10, F[i, 2:] / 10
    runs = pieces(a, b)
    if runs is None:
        continue
    log["boundary fences opened"] += 1
    u = (b - a) / np.hypot(*(b - a))
    for k, r in enumerate(runs[:2]):
        row = [int(v) for v in np.round(np.concatenate([a + u * r[0], a + u * r[1]]) * 10)]
        if k == 0:
            F[i] = row
        else:
            extra.append(row)
    if not runs:
        F[i, 2:] = F[i, :2]
F = np.concatenate([F, np.array(extra, np.int64).reshape(-1, 4)])

# ---- cars at the kerb: x and z (quarter metres), heading (tenths of a degree, 0 along +z), colour
C = D.packed("cars", 4).astype(np.int64).copy()
at, far = C[:, :2] / 4, []
mouths = []
for P in RINGS:
    a, b = P[3], P[-4]
    mouths.append(((a + b) / 2, (b - a) / max(1e-6, np.hypot(*(b - a))), float(np.hypot(*(b - a))) / 2))
M = np.array([m[0] for m in mouths])
for i in range(len(C)):
    for k in np.flatnonzero((abs(M - at[i]) < 6).all(1)):
        c, u, half = mouths[k]
        g = at[i] - c
        t = math.radians(C[i, 2] / 10)
        way = np.array([math.sin(t), math.cos(t)])
        out = -(D.depth(RINGS[k], np.array([at[i][0]]), np.array([at[i][1]]))[0])
        # (beside the mouth, along the street, and in the road)
        if abs(way @ u) < .8 or abs(g @ u) > half + 2.1 or not .3 < abs(g @ np.array([-u[1], u[0]])) < 2.6 or out < .3:
            continue
        d, p, along, w = street(*at[i])
        if d > w:
            continue
        side = (at[i] - p) / max(d, 1e-6)
        best = None
        for s in sorted(np.arange(-60, 60.1, .5), key=abs):
            q = at[i] + along * s
            e, p2, a2, w2 = street(*q)
            if e > w2 or abs(e - d) > .4 or abs(a2 @ along) < .98:
                continue
            # no driveway beside it (paved at the kerb and further back too: a footpath against the kerb isn't), and room in front and behind
            v = np.linspace(-2.6, 2.6, 14)
            paved = [np.isin(kind(*(p2 + (q - p2) / max(e, 1e-6) * (w2 + b) + a2 * v[:, None]).T), (D.ASPH, CONC)) for b in (.7, 2.7)]
            if (paved[0] & paved[1]).any():
                continue
            other = np.hypot(*(at - q).T)
            other[i] = 99
            if other.min() < 5.6:
                continue
            best = q
            break
        if best is None:
            log["cars left across a driveway"] += 1
        else:
            far.append(round(float(np.hypot(*(best - at[i]))), 1))
            at[i] = best
            C[i, :2] = np.round(best * 4)
            log["cars across a driveway moved along the kerb"] += 1
        break
if far:
    print("  cars moved", sorted(far)[len(far) // 2], "m in the middle of them,", max(far), "m at most")

# ---- trees: x and z (quarter metres), kind and height
trees = D.packed("trees", 3).astype(np.int64).copy()
trunks, far = trees[:, :2] / 4, []
steps = sorted(((dx * .25, dz * .25) for dx in range(-32, 33) for dz in range(-32, 33) if dx * dx + dz * dz <= 1024), key=lambda o: math.hypot(*o))
for i in np.flatnonzero(deep(trunks) > -.25):
    x, z = trunks[i]
    for dx, dz in steps:
        q = np.array([x + dx, z + dz])
        others = np.hypot(*(trunks - q).T)
        others[i] = 99
        if clear(*q, .6) and others.min() > 1.5 and deep(q)[0] < -.6 and not any(D.depth(D.HOUSES[k], q[:1], q[1:])[0] > -1 for k in np.flatnonzero((abs(D.MIDDLES - q) < 40).all(1))):
            trunks[i], trees[i, :2] = q, np.round(q * 4)
            far.append(round(math.hypot(dx, dz), 1))
            log["trees moved"] += 1
            break
    else:
        log["trees left on a driveway"] += 1
if far:
    print("  trees moved", sorted(far)[len(far) // 2], "m in the middle of them,", max(far), "m at most")

# ---- bus stops: x, z in decimetres. The model stands the shelter 2.4 m behind the kerb, its post 2.3 m along from it
stops = np.array(T["busStops"], float).reshape(-1, 2) / 10


def shelter(x, z):
    d, p, along, w = street(x, z)
    if d > 30:
        return None
    n = (np.array([x, z]) - p) / d if d >= .5 else np.array([-along[1], along[0]])
    m = np.array([-n[1], n[0]])
    return np.array([p + n * (w + 2.4 + b) + m * a for a in np.linspace(-2.6, 2.6, 11) for b in (-1.1, 0, .8)]), along


for i, (x, z) in enumerate(stops):
    s = shelter(x, z)
    if s is None or deep(s[0]).max() <= -.1:
        continue
    for t in sorted(np.arange(-8, 8.1, .5), key=abs):
        q = np.array([x, z]) + s[1] * t
        k = shelter(*q)
        # (clear of the new paving, and of driveways that were there: grass between the kerb and the path, 1.3 m back)
        if k is not None and deep(k[0]).max() <= -.3 and np.isin(kind(*k[0][0::3].T), (LAWN, OTHER)).mean() > .8:
            stops[i] = q
            log["bus stops moved along"] += 1
            print(f"  bus stop at {x:g}, {z:g} moved {abs(t):g} m")
            break
    else:
        log["bus stops left on a driveway"] += 1
        print(f"  bus stop at {x:g}, {z:g} left on a driveway")

print(dict(log))
if WRITE:
    for f, text in pages.items():
        f.write_text(text, encoding="utf-8")
    Y.astype("<i2").tofile(YARDS)
    pack = lambda a: base64.b64encode(a.astype("<i2").tobytes()).decode()
    T["fences"], T["cars"], T["trees"], T["busStops"] = pack(F), pack(C), pack(trees), [int(round(v * 10)) for v in stops.ravel()]
    (D.TOWN / "town.json").write_text(json.dumps(T, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    print("written")
