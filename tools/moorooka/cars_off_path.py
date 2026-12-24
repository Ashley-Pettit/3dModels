#!/usr/bin/env python3
"""Parked cars that stand across the footpath, or at the kerb across a driveway, moved clear of it.

    python3 tools/moorooka/cars_off_path.py                     # which do, and where each would go
    python3 tools/moorooka/cars_off_path.py --plan plan.json    # the same, written down for tools/ground/driveway_cars.js to try in the running game
    python3 tools/moorooka/cars_off_path.py --write             # moves them in town.json (then versions.py)
    (--blocked blocked.json: places the game says are in something, as [[x, z], ...]: nothing goes within 6 m of one)

driveway_cars.py (#1407) stood 1,012 cars in driveways, each 4.2 m or more in from the kerb "so the footpath's clear". But a footpath can be up to 7 m from the kerb, and 90 cars were over one.
The footpath is where the ground plan has it: a strip of concrete 0.8 to 2.2 m wide, the same distance from the kerb in four or more places beside the car.
Each car goes further up its own driveway, the way it's facing or backwards, to the first place that's clear. If there isn't one, it goes to the nearest free driveway, 150 m off at most. Clear is as
driveway_cars.py has it (that part of it is run here): wholly on paving, not too steep, and off every building, fence, tree, yard thing and other car. Each keeps its place in the list and its
colour.

A car parked at the kerb where it drops for a driveway (kerbDrop in town.json, from kerb_drops.py) goes along the same kerb to the nearest place with no driveway beside it, 60 m off at most.
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ARGS, WRITE = sys.argv[1:], "--write" in sys.argv
after = lambda k: ARGS[ARGS.index(k) + 1] if k in ARGS else None
BLOCKED = json.loads(Path(after("--blocked")).read_text(encoding="utf-8")) if "--blocked" in ARGS else []
sys.path.insert(0, str(HERE))
sys.argv = ["", "moorooka", ""]
import kerb_drops as K

D = {"__file__": str(HERE.parent / "ground/driveway_cars.py"), "__name__": "driveway_cars"}
exec((HERE.parent / "ground/driveway_cars.py").read_text(encoding="utf-8").split("\nplan = []")[0], D)      # (its streets, what's solid, and which places are clear)
C, spots, paved = D["C"], D["spots"], D["paved"]
M = K.T["meta"]
HIGH = (lambda a: (a[..., 0] * 256. + a[..., 1]) / M["heightScale"] - M["heightOffset"])(np.asarray(Image.open(K.TOWN / "height.png").convert("RGB")).astype(float))


def steep(x, z, h):
    """is the ground there steeper than a car stands on, or does it step? (as driveway_cars.js has it, with a little to spare)"""
    t = np.linspace(-2.3, 2.3, 5)
    c, r = ((x + math.sin(h) * t) / M["size"][0] + .5) * HIGH.shape[1] - .5, ((z + math.cos(h) * t) / M["size"][1] + .5) * HIGH.shape[0] - .5
    i, j = r.astype(int), c.astype(int)
    f, g = r - i, c - j
    y = (HIGH[i, j] * (1 - g) + HIGH[i, j + 1] * g) * (1 - f) + (HIGH[i + 1, j] * (1 - g) + HIGH[i + 1, j + 1] * g) * f
    return abs(y[4] - y[0]) > 1.2 or abs(np.diff(y)).max() > .45


clear = lambda x, z, h, i: not steep(x, z, h) and not any(math.hypot(x - a, z - b) < 6 for a, b in BLOCKED) and D["clear"](x, z, h, i)
S = np.array([(r[3] / 20, *p, *q) for r in K.T["roads"] if r[0] <= 3 and not r[2] & 1 and len(r[5]) >= 4 for L in [np.array(r[5], float).reshape(-1, 2) / 10] for p, q in zip(L, L[1:]) if np.hypot(*(q - p)) > 1e-6])
LO, HI = np.minimum(S[:, 1:3], S[:, 3:5]) - 40, np.maximum(S[:, 1:3], S[:, 3:5]) + 40
HL, HW = 2.25, .9
ALONG = np.concatenate([np.arange(2.5, 9.1, .5), -np.arange(2.5, 9.1, .5)])
OUT = np.arange(.1, 12, .1)


def footpath(x, z):
    """the nearest street's edge, the way out from it, the way along it, and where its footpath runs each side of here: [from, to] in metres past the edge"""
    k = S[(LO[:, 0] < x) & (HI[:, 0] > x) & (LO[:, 1] < z) & (HI[:, 1] > z)]
    if not len(k):
        return None
    g = k[:, 3:5] - k[:, 1:3]
    l = np.hypot(*g.T)
    q = k[:, 1:3] + g * np.clip(((x - k[:, 1]) * g[:, 0] + (z - k[:, 2]) * g[:, 1]) / l ** 2, 0, 1)[:, None]
    j = int((np.hypot(x - q[:, 0], z - q[:, 1]) - k[:, 0]).argmin())
    n = np.array([x, z]) - q[j]
    if np.hypot(*n) < 1e-6:
        return None
    n, u = n / np.hypot(*n), g[j] / l[j]
    e = q[j] + n * k[j, 0]
    con = K.kinds(K.plan(e[0] + u[0] * ALONG[:, None] + n[0] * OUT, e[1] + u[1] * ALONG[:, None] + n[1] * OUT)) == K.CONC
    B = []
    for side in (ALONG > 0, ALONG < 0):
        s = np.array([(OUT[p] - .05, OUT[q - 1] + .05) for row in con[side] for p, q in K.spans(row) if .8 <= (q - p) * .1 <= 2.2 and q < len(OUT)])
        if len(s) < 4:
            continue
        m = s.mean(1)
        s = s[abs(m - max(m, key=lambda v: (abs(m - v) < .35).sum())) < .35]
        if len(s) >= 4:
            B.append(np.median(s, 0))
    return e, n, u, B


def at_kerb(x, z):
    """the nearest street's edge, the way out from it, the way along it, and how far past the edge this is (under 0: on the road)"""
    k = S[(LO[:, 0] < x) & (HI[:, 0] > x) & (LO[:, 1] < z) & (HI[:, 1] > z)]
    g = k[:, 3:5] - k[:, 1:3]
    l = np.hypot(*g.T)
    q = k[:, 1:3] + g * np.clip(((x - k[:, 1]) * g[:, 0] + (z - k[:, 2]) * g[:, 1]) / l ** 2, 0, 1)[:, None]
    d = np.hypot(x - q[:, 0], z - q[:, 1]) - k[:, 0]
    j = int(d.argmin())
    n = np.array([x, z]) - q[j]
    n = n / max(1e-6, np.hypot(*n))
    others = d[abs((g / l[:, None]) @ (g[j] / l[j])) < .8]                 # (streets that cross it)
    return q[j] + n * k[j, 0], n, g[j] / l[j], float(d[j]), float(others.min(initial=99))


def along_kerb(plan):
    """[car, x, z, heading, ...] for the ones parked at the kerb across a driveway"""
    import base64
    drops = np.frombuffer(base64.b64decode(K.T.get("kerbDrop", "")), "<i2").reshape(-1, 3) / 10
    X = C[:, :2] / 4.
    for i, x, z, *_ in plan:
        X[i] = x, z
    out, stuck = [], []
    gone = {p[0] for p in plan}

    def beside(p, u, more):
        """how far along the kerb a car there overlaps a driveway's low kerb"""
        v = drops[np.hypot(*(drops[:, :2] - p).T) < 14]
        g = v[:, :2] - p
        return max([h + 2.25 + more - abs(a) for a, b, h in zip(g @ u, abs(g[:, 0] * u[1] - g[:, 1] * u[0]), v[:, 2]) if b < 1], default=-9.)
    for i in range(len(C)):
        if i in gone or not len(drops):
            continue
        h = math.radians(C[i, 2] / 10)
        w = np.array([math.sin(h), math.cos(h)])
        if np.hypot(*(drops[:, :2] - X[i]).T).min() > 14 or not (LO[:, 0] < X[i][0]).any():
            continue
        e, n, u, d, _ = at_kerb(*X[i])
        if not -2.6 < d < 0 or abs(w @ u) < .9 or beside(e, u, -.5) <= 0:
            continue
        for t in sorted(np.arange(-60, 60.1, .5), key=abs):
            q = X[i] + u * t
            e2, n2, u2, d2, cross = at_kerb(*q)
            if abs(d2 - d) > .4 or abs(u2 @ u) < .98 or n2 @ n < .9 or cross < 7 or beside(e2, u2, .2) > 0:
                continue
            o = np.hypot(*(X - q).T)
            o[i] = 99
            if o.min() < 5.6:
                continue
            X[i] = q
            out.append([i, round(q[0] * 4) / 4, round(q[1] * 4) / 4, h, "along the kerb", round(abs(t), 1), 0.])
            break
        else:
            stuck.append((i, *X[i]))
    print(len(out) + len(stuck), "cars are parked across a driveway's low kerb:", len(out), "go along it, %.1f m in the middle of them, %.1f at most;" % (np.median([p[5] for p in out] or [0]), max([p[5] for p in out] or [0])), "nowhere for", stuck)
    return out


def over(x, z, h):
    """how far a car standing there is over the footpath (0 or less: it's clear)"""
    f = footpath(x, z)
    if not f:
        return -9.
    e, n, u, B = f
    w = np.array([math.sin(h), math.cos(h)])
    r, d = abs(w @ n) * HL + abs(w @ u) * HW, (np.array([x, z]) - e) @ n
    return max([min(d + r, b[1]) - max(d - r, b[0]) for b in B], default=-9.)


def whole(x, z, h):
    f, r = (math.sin(h), math.cos(h)), (math.cos(h), -math.sin(h))
    U, V = D["U"], D["V"]
    return paved(x + f[0] * U + r[0] * V, z + f[1] * U + r[1] * V).all()


def elsewhere(i, x, z, inward):
    """a place on the nearest free driveway: x, z, heading; or None. `inward`: it faced in from the street"""
    for far, a, b, g, key in spots(x, z, 150):
        g += 0 if inward or D["h01"](C[i, 0], C[i, 1], 8) < .75 else math.pi
        p = np.array([a, b])
        f = np.array([math.sin(D["SEEN"][key][2]), math.cos(D["SEEN"][key][2])])
        for t in np.arange(0, 5, .25):
            q = p + f * t
            if not whole(*q, g):
                break
            if over(*q, g) <= -.1 and clear(*q, g, i):
                D["SEEN"][key] = None
                return (*q, g)
    return None


def stands(i, x, z, a, b, g):
    """that car isn't at x, z any more but at a, b: the next one keeps off it there"""
    D["grid"][D["cell"](x, z)].discard(i)
    D["rest"][i] = D["box"](a, b, g, 2.6, 1.25)
    D["grid"][D["cell"](a, b)].add(i)


def main():
    plan, left = [], []
    for i in range(len(C)):
        x, z, h = C[i, 0] / 4, C[i, 1] / 4, math.radians(C[i, 2] / 10)
        o = over(x, z, h)
        if o <= .05:
            continue
        e, n, u, _ = footpath(x, z)
        w = np.array([math.sin(h), math.cos(h)])
        way, best = w * (1 if w @ n > 0 else -1), None
        if abs(w @ n) > .8:                          # (it's in a driveway, not along the street)
            for t in np.arange(.25, 9, .25):
                p = np.array([x, z]) + way * t
                if not whole(*p, h):
                    break
                if over(*p, h) <= -.1 and clear(*p, h, i):
                    best = (*p, h, "up its driveway")
                    break
        if best is None:
            best = elsewhere(i, x, z, w @ n > .8)
            best = best and (*best, "to another driveway")
        if best is None:
            left.append((i, x, z))
            continue
        a, b, g, how = best
        stands(i, x, z, a, b, g)
        plan.append([i, round(a * 4) / 4, round(b * 4) / 4, g, how, round(math.hypot(a - x, b - z), 1), round(o, 2)])
    print(len(plan) + len(left), "cars stand over a footpath:", {k: sum(p[4] == k for p in plan) for k in ("up its driveway", "to another driveway")}, "; nowhere for", left)
    if plan:
        print("  %.1f m in the middle of them, %.1f at most" % (np.median([p[5] for p in plan]), max(p[5] for p in plan)))
    plan += along_kerb(plan)
    if after("--plan"):
        Path(after("--plan")).write_text(json.dumps([p[:4] for p in plan]), encoding="utf-8")
    if WRITE and plan:
        import base64
        N = np.frombuffer(base64.b64decode(K.T["cars"]), "<i2").reshape(-1, 4).copy()
        for i, a, b, g, *_ in plan:
            N[i, :3] = round(a * 4), round(b * 4), round(math.degrees(g) % 360 * 10) % 3600
        K.T["cars"] = base64.b64encode(N.tobytes()).decode()
        (K.TOWN / "town.json").write_text(json.dumps(K.T, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
        print("written: run tools/moorooka/versions.py")
    return plan


if __name__ == "__main__":
    main()
