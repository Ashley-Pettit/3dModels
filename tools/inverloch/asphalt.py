"""Inverloch's streets as the model lays them: each one's outline, worked out from town.json by the model's own rules (town3d/inverloch-model-v78-*.js:
zv lays them, fv and pv find the lanes that are really half of a divided street, yv rounds the ways into a roundabout).

A street isn't simply as wide as town.json says all the way along. The two lanes into a roundabout, and the two halves of a divided street, are a lane
wide and open out to the street they come from; a street that changes width does it over 25 m; and a street's end is half round, though no further than
the far side of the street it ends at (anCap). kerbs.py used the plain widths until 23 December 2026, which is why the kerbs stepped in and out or
stopped where a street changed width, and round Bayview Avenue's roundabout.

    python3 tools/inverloch/asphalt.py --check drawn.json     # against the running model's own triangles (made by tools/inverloch/drawn_streets.js)
"""
import base64, json, math, os, sys

import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon

TOWN3D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "town3d")
BRIDGE, RING, ONE = 1, 2, 4
CLOCK = (-130.6, -627.1)      # Reilly Street at Bayview Avenue: the model leaves the widths there alone


def pts(r): return np.array(r[5], float).reshape(-1, 2) / 10


def ends(r): p = pts(r); return p[0], p[-1]


def far(p): return np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])


def rings(roads):
    """each roundabout: its middle, how far out the middle of its lane is, the lane's width, and the pieces of it"""
    out, left = [], [r for r in roads if r[2] & RING and len(r[5]) >= 4]
    while left:
        group = [left.pop()]
        for a in group:
            for b in [b for b in left if any(np.hypot(*(p - q)) < .6 for p in ends(a) for q in ends(b))]: left.remove(b); group.append(b)
        if any(r[0] > 3 or r[1] or r[2] & BRIDGE for r in group): continue
        q = np.concatenate([pts(r) for r in group]); m = q.mean(0); d = q - m; c = np.linalg.lstsq(np.c_[2 * d, np.ones(len(d))], (d * d).sum(1), rcond=None)[0]; rad = math.sqrt(c[2] + c[0] ** 2 + c[1] ** 2); c = m + c[:2]
        if np.abs(np.hypot(*(q - c).T) - rad).max() > 1.5 or not 4 <= rad <= 40 or sum(far(pts(r))[-1] for r in group) < 1.7 * math.pi * rad: continue
        w = max(r[3] for r in group) / 10
        if rad - w / 2 >= 1.5: out.append({"x": c[0], "z": c[1], "r": rad, "w": w, "ways": group})
    return out


def shapes(roads):
    """{id(road): (its width along the middle, its width at the start or None, its width at the end or None)}, and the roundabouts with what comes into each"""
    plain = lambda r: r[0] <= 3 and not r[2] & (RING | BRIDGE) and len(r[5]) >= 4
    wide, R = {}, rings(roads)
    for g in R:
        into = []
        for r in roads:
            if not plain(r): continue
            p = ends(r)
            for e in (0, 1):
                if abs(math.hypot(p[e][0] - g["x"], p[e][1] - g["z"]) - g["r"]) < 2.5: into.append({"road": r, "end": e, "at": p[e], "far": p[1 - e], "twin": None})
        turn = lambda a, b: abs((math.atan2(a["at"][0] - g["x"], a["at"][1] - g["z"]) - math.atan2(b["at"][0] - g["x"], b["at"][1] - g["z"]) + math.pi) % (2 * math.pi) - math.pi)
        for a in into:
            if a["twin"]: continue
            b = next((b for b in into if b is not a and not b["twin"] and b["road"] is not a["road"] and b["road"][4] == a["road"][4] and a["road"][1] == 0 == b["road"][1] and np.hypot(*(a["far"] - b["far"])) < 1.5 and turn(a, b) < 2), None)
            if not b: continue
            a["twin"], b["twin"] = b, a
            for q in (a, b): w = q["road"][3] / 10; wide[id(q["road"])] = (min(w, 5 if q["road"][0] <= 1 else 4.5), None if not q["end"] else w, w if not q["end"] else None)
        g["into"] = into
    # the two halves of a divided street, side by side for most of their length
    named = [r for r in roads if plain(r) and r[4] >= 0]; apart = {}
    for a in named:
        if id(a) in wide: continue
        others = [b for b in named if b is not a and b[4] == a[4] and b[0] == a[0]]
        if not others: continue
        P = pts(a); seen, n = [], 0; A = np.concatenate([pts(b)[:-1] for b in others]); D = np.concatenate([np.diff(pts(b), axis=0) for b in others]); G = (D * D).sum(1); ok = G > 0; A, D, G = A[ok], D[ok], G[ok]
        for p, q in zip(P, P[1:]):
            L = math.hypot(*(q - p))
            if not L: continue
            u = (q - p) / L; y = 2.0
            while y < L:
                c = p + u * y; n += 1; t = ((c - A) * D).sum(1) / G; m = (t > 0) & (t < 1) & (np.abs(D @ u) / np.sqrt(G) >= .9); d = np.hypot(*(A[m] + D[m] * t[m][:, None] - c).T).min() if m.any() else 1e9
                if 3 < d < 12: seen.append(d)
                y += 8
        if len(seen) >= 3 and len(seen) >= n / 2: apart[id(a)] = (a, sorted(seen)[len(seen) // 2])
    for a, gap in apart.values():
        ends_ = [None, None]
        for e in (0, 1):
            for b in named:
                if b[4] != a[4] or b is a or id(b) in apart or id(b) in wide: continue
                if any(np.hypot(*(q - ends(a)[e])) < 1.5 for q in ends(b)): ends_[e] = b[3] / 10; break
        wide[id(a)] = ("half", min(a[3] / 10, 5.5 if a[0] <= 1 else 4.8, max(4, gap - 1.2)), *ends_)
    wide = {k: v[1:] if v[0] == "half" else v for k, v in wide.items()}
    # the same street at another width: they meet half way between
    here = lambda r: r[1] == 0 and r[0] <= 3 and r[4] >= 0 and not r[2] & (BRIDGE | RING) and len(r[5]) >= 4 and id(r) not in wide
    same = {}
    for r in roads:
        if here(r):
            for e in (0, 1): p = ends(r)[e]; same.setdefault((math.floor(p[0] / 2 + .5), math.floor(p[1] / 2 + .5)), []).append(r)
    for r in list(roads):
        if not here(r): continue
        t = [None, None]
        for e in (0, 1):
            p = ends(r)[e]
            if math.hypot(p[0] - CLOCK[0], p[1] - CLOCK[1]) < 50: continue
            for b in same[(math.floor(p[0] / 2 + .5), math.floor(p[1] / 2 + .5))]:
                if b is r or b[4] != r[4] or abs(b[3] - r[3]) < .5: continue
                if any(np.hypot(*(q - p)) < 1.5 for q in ends(b)): t[e] = (r[3] + b[3]) / 20; break
        if t != [None, None]: wide[id(r)] = (r[3] / 10, *t)
    return wide, R


def caps(roads):
    """{(id(road), end): how far past its end it may go}: a street ending at one that carries on past stops at its far side"""
    S = [r for r in roads if r[0] <= 3 and not r[2] & (RING | BRIDGE) and len(r[5]) >= 4]; L = [LineString(pts(r)) for r in S]; tree = shapely.STRtree(L); out = {}
    for r in S:
        for e in (0, 1):
            P = pts(r) if e else pts(r)[::-1]; p = P[-1]; d = p - P[-2]; d /= np.hypot(*d) or 1; best = None
            if r[3] <= 50: continue
            by = []      # (narrower streets that end here too, leading off across it: two of them opposite one another are a street going past)
            for b in S:
                if b is r or b[3] >= r[3]: continue
                q = pts(b)
                for q in (q, q[::-1]):
                    if np.hypot(*(q[0] - p)) < 1.5: v = q[1] - q[0]; v /= np.hypot(*v) or 1; by += [(v, b[3] / 20 - .1)] if abs(v @ d) < .7 else []
            for i, (u, h) in enumerate(by):
                for v, g in by[:i]: best = max(best or 0, h, g) if u @ v < -.8 else best
            for k in tree.query(Point(p), predicate="dwithin", distance=.6):
                b = S[k]; s = L[k].project(Point(p))
                if b is r or b[3] >= r[3] or s < 3 or s > L[k].length - 3: continue
                u = np.subtract(L[k].interpolate(s + 1).coords[0], L[k].interpolate(s - 1).coords[0]); u /= np.hypot(*u)
                if abs(u @ d) < .7: best = max(best or 0, b[3] / 20 - .1)
            if best: out[id(r), e] = best
    return out


def ribbon(r, wide=None, cap=None, extra=0.0):
    """one street or path: square mitred bends, and round ends on anything you can drive on"""
    w0, a, b = (wide or {}).get(id(r), (r[3] / 10, None, None)); step = 6 if r[0] <= 3 else 5; p = pts(r); q = [p[0]]
    for u, v in zip(p, p[1:]):
        n = math.ceil(math.hypot(*(v - u)) / step); q += [u + (v - u) * k / n for k in range(1, n + 1)]
    q = np.array(q); s = far(q); L = s[-1]; m = min(25, L / 2); at = lambda t: w0 + ((a - w0) * max(0, 1 - t / m) if a is not None else 0) + ((b - w0) * max(0, 1 - (L - t) / m) if b is not None else 0)
    half = np.array([at(t) / 2 for t in s]) + extra; n = len(q); i0, i1 = np.maximum(np.arange(n) - 1, 0), np.minimum(np.arange(n) + 1, n - 1); d = q[i1] - q[i0]; d /= np.hypot(*d.T)[:, None] + 1e-12
    back = q - q[i0]; l = np.hypot(*back.T); f = np.ones(n); k = (np.arange(n) > 0) & (np.arange(n) < n - 1); f[k] = 1 / np.maximum(.6, (back[k] * d[k]).sum(1) / l[k]); out = np.stack([-d[:, 1], d[:, 0]], 1) * (half * f)[:, None]
    A, B = q + out, q - out; body = shapely.union_all([Polygon([A[k], A[k + 1], B[k + 1], B[k]]).buffer(0) for k in range(n - 1)] + [Polygon([A[k], A[k + 1], q[k + 1], q[k]]).buffer(0) for k in range(n - 1)] + [Polygon([B[k], B[k + 1], q[k + 1], q[k]]).buffer(0) for k in range(n - 1)])
    if r[0] > 5 or r[2] & (BRIDGE | RING): return body
    parts = [body]
    for e, k, j in ((0, 0, 1), (1, n - 1, n - 2)):
        o = q[k] - q[j]; o /= np.hypot(*o); side = np.array([-o[1], o[0]]); h = half[k]; deep = min(h, (cap or {}).get((id(r), e), h)); t = np.arange(9) * math.pi / 8
        parts.append(Polygon(q[k] + np.outer(np.cos(t) * h, side) + np.outer(np.sin(t) * deep, o)).buffer(0))
    return shapely.union_all(parts)


def mouths(g, wide):
    """the curves each side of the ways into a roundabout"""
    R = g["r"] + g["w"] / 2; o = min(12, max(4, g["r"] * .55)); mid = np.array([g["x"], g["z"]]); out = []
    for q in g["into"]:
        p = pts(q["road"]); p = p[::-1] if q["end"] else p; s = far(p); c = p[0]; t = min(6, s[-1]); h = np.array([np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])]); u = h - c
        if np.hypot(*u) < 1: continue
        u /= np.hypot(*u); half = wide.get(id(q["road"]), (q["road"][3] / 10,))[0] / 2
        for M in (1, -1):
            n = np.array([-u[1], u[0]]) * M
            if q["twin"] and (q["twin"]["at"] - c) @ n > 0: continue
            v = c + n * (half + o) - mid; y = v @ u; a = y * y - v @ v + (R + o) ** 2; k = c + n * half - mid; S = k @ u; T = S * S - k @ k + R * R
            if a < 0 or T < 0: continue
            E, C = -y + math.sqrt(a), -S + math.sqrt(T)
            if E <= C + .2 or E > C + 3 * o or E > s[-1]: continue
            N = c + n * (half + o) + u * E; A = c + n * half + u * E; G = mid + (N - mid) * R / (R + o); F = c + n * half + u * C; a0 = math.atan2(*(A - N)[::-1]); V = math.atan2(*(G - N)[::-1]) - a0; V = math.atan2(math.sin(V), math.cos(V)); m = max(3, math.ceil(abs(V) * o / .6))
            out.append(Polygon([F] + [N + o * np.array([math.cos(a0 + V * k / m), math.sin(a0 + V * k / m)]) for k in range(m + 1)]).buffer(0))
    return out


def streets(roads, square=True):
    """{id(road): outline} for every sealed street, and the roundabouts' own asphalt"""
    wide, R = shapes(roads); cap = caps(roads) if square else {}; way = {id(r) for g in R for r in g["ways"]}
    each = {id(r): ribbon(r, wide, cap) for r in roads if r[0] <= 3 and len(r[5]) >= 4 and id(r) not in way}
    return each, [shapely.union_all([Point(g["x"], g["z"]).buffer(g["r"] + g["w"] / 2, quad_segs=24), *mouths(g, wide)]) for g in R], wide, R


if __name__ == "__main__" and len(sys.argv) > 2 and sys.argv[1] == "--check":
    town = json.load(open(os.path.join(TOWN3D, "town.json"))); roads = [r for r in town["roads"] if len(r[5]) >= 4]; each, ring, _, _ = streets(roads, "--old" not in sys.argv)
    mine = shapely.union_all([g for r in roads if r[1] == 0 and id(r) in each and not r[2] & BRIDGE for g in [each[id(r)]]] + ring + [ribbon(r) for r in roads if r[1] == 0 and 4 <= r[0] <= 5 and not r[2] & BRIDGE])
    D = json.load(open(sys.argv[2])); D = next(d for d in D if d["name"] == "roads"); P = np.frombuffer(base64.b64decode(D["pos"]), np.float32).reshape(-1, 3, 3); C = np.frombuffer(base64.b64decode(D["col"]), np.uint8).reshape(-1, 3)
    tar = np.abs(C.astype(int) - [14, 16, 18]).sum(1) < 6; T = shapely.polygons(P[tar][:, :, [0, 2]].astype(float)); T = T[shapely.area(T) > 1e-4]; theirs = shapely.union_all(shapely.make_valid(T), grid_size=.001)
    miss, over = theirs.difference(mine.buffer(.03)), mine.difference(theirs.buffer(.03)); print("model %.0f m2, here %.0f m2; only in the model %.1f, only here %.1f" % (theirs.area, mine.area, miss.area, over.area))
    for name, g in (("only in the model", miss), ("only here", over)):
        for q in sorted(shapely.get_parts(g), key=lambda q: -q.area)[:14]: print("  %s %.2f m2 at %.0f, %.0f" % (name, q.area, *q.centroid.coords[0]))
    if len(sys.argv) > 3 and sys.argv[3].endswith(".pkl"): import pickle; pickle.dump((mine, theirs), open(sys.argv[3], "wb"))
