"""Inverloch's built driveways as one clean shape each, from the paving in front of the garage to the kerb.

    node tools/inverloch/built_paving.js http://localhost:8765/3dModels built.json      # what's lying flat in the running town
    python3 tools/inverloch/tidy_drives.py built.json [--write]                          # after join_drives.py, on what it made

Ash, 23 December 2026, with a picture of Albatross Drive: "Fix up the driveways around Inverloch". join_drives.py says where a driveway stops short of the
street and what colour it is. Its pieces were narrower or wider than the paving they carried on from, so there was a step in each side, and opened out all the
way along. This works each out again, in `join` in town3d/inverloch-driveways.json: [colour, how high the paving lies (cm), [[left x, z, right x, z], ...]],
lines across it (cm) from the paving to the street:

  the first   as wide as the paving is there, and where that is: up to 3 m back, wherever the piece's straight sides leave least of the paving sticking out
  the next    where it starts to open out, 1.1 m from the kerb
  the last    the street's edge, 45 cm wider each side

UNDER are the ones whose footpath ran across on top of them. A piece goes from the house's side, over the path and what's laid on the verge, to the kerb.
"""
import json, math, os, sys
import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon

HERE = os.path.dirname(os.path.abspath(__file__)); FILE = os.path.join(HERE, '..', '..', 'town3d', 'inverloch-driveways.json')
FLARE, SPLAY, BACK, MOST = .45, 1.1, 3.0, 6.2      # metres: how much wider at the kerb each side, over what length; how far back it may start; how wide at the kerb before that
# where each of the ones under a footpath meets the kerb
UNDER = [(-2021, -761), (-1943, -751), (-1913, -577), (-1494, -550), (-1999, -281), (-1926, -196), (-1961, -217), (-2012, -176), (-2058, -348), (-2244, -341), (-1978, -535), (-1963, -589), (-1961, -605)]
# the paving in front of a garage that isn't in front of its door: a place on it, and lines across the driveway from the door (its ends are in the house's own code)
DOORS = [((-2020, -725.5), [[(-2017.05, -724.66), (-2016.28, -729.62)], [(-2018.15, -723.4), (-2017.45, -729.8)]])]      # 22 Albatross Drive, which reached across 60% of it
# a house's own ramp to the street that built_paving.js doesn't see (its street isn't there yet when that's run): its outer corners. (4 and 5 Ullathornes Road)
RAMPS = [((-1925, -140), [(-1922.4, -142.3), (-1924.9, -142.65)]), ((-1933.6, -135.4), [(-1938.0, -133.1), (-1933.7, -132.4)])]
# one with a footpath that ends on it, 9 Oceanic Drive's: a place on it, and the lines
ENDS = [((-1964, -612), [[(-1969.9, -616.7), (-1970.1, -611.2)], [(-1964.9, -614.1), (-1965.1, -610.3)], [(-1961.9, -613.95), (-1962.2, -609.8)], [(-1960.8, -614.4), (-1961.2, -609.1)]])]

data = json.load(open(sys.argv[1])); plan = json.load(open(FILE)); town = json.load(open(os.path.join(HERE, '..', '..', 'town3d', 'town.json')))
flat = [f for f in data['flat'] if f[0] not in ('installDriveways', 'installJoins') and f[7] < .3]
C = np.array([[(f[1] + f[3] + f[5]) / 3, (f[2] + f[4] + f[6]) / 3] for f in flat])
paths = shapely.unary_union([LineString(np.array(r[5], float).reshape(-1, 2) / 10).buffer(r[3] / 20, cap_style='flat') for r in town['roads'] if r[0] >= 6 and not r[2] & 1 and len(r[5]) >= 4])


streets = shapely.unary_union([LineString(np.array(r[5], float).reshape(-1, 2) / 10).buffer(r[3] / 20) for r in town['roads'] if r[0] < 6 and not r[2] & 1 and len(r[5]) >= 4])


def paving(at, reach=14):
    """the paving lying round a spot, one outline for each thing that's joined up: [outline, height, colour]"""
    near = np.flatnonzero(np.hypot(*(C - at).T) < reach); G = [Polygon(np.array(flat[i][1:7]).reshape(3, 2)) for i in near]; by = {}
    for i, g in zip(near, G):
        if g.area > .002:
            by.setdefault(flat[i][0], []).append((g, flat[i]))
    out = []
    for who, L in by.items():
        u = shapely.unary_union([shapely.make_valid(g).buffer(.015, join_style='mitre') for g, _ in L])
        for g in getattr(u, 'geoms', [u]):
            if g.area < 2:
                continue
            mine = [(t.area, f) for t, f in L if g.contains(t.representative_point())]
            if mine:
                w = np.array([a for a, _ in mine]); out.append((g, float(np.median([f[7] for _, f in mine])), (np.array([f[8:11] for _, f in mine]) * w[:, None]).sum(0) / w.sum(), who))
    return out


def span(own, o, u, v, t, q=0.0):
    """how far the paving goes each side of the middle, `t` along the way to the street: (left, right) or None"""
    c = own.intersection(LineString([o + v * t - u * 9, o + v * t + u * 9])); best = None
    for g in getattr(c, 'geoms', [c]):
        if g.is_empty or g.length < 1.6:
            continue
        s = sorted(float((np.array(p) - o) @ u) for p in g.coords); d = max(0, s[0] - q, q - s[-1])
        if best is None or d < best[0]:
            best = (d, s[0], s[-1])
    return best and best[1:]


def shape(A, B, own, cross=None):
    """the lines across it, from a first guess at its front (A) and the street's edge (B), as [left, right] points. `cross` is paving it has to cover"""
    a, b = (A[0] + A[-1]) / 2, (B[0] + B[-1]) / 2; v = b - a; v /= np.hypot(*v); u = np.array([-v[1], v[0]]); o = a
    if (B[-1] - B[0]) @ u < 0:
        B = B[::-1]
    d = B[-1] - B[0]; k = float(d @ v) / float(d @ u); kerb = lambda q: float((B[0] - o) @ v) + k * (q - float((B[0] - o) @ u))      # (the street's edge, across the way it goes)
    fl = FLARE if streets.distance(Point(b)) < 1 else 0      # (one that ends on a painted driveway doesn't open out)
    best = None
    for back in np.arange(-.05, BACK, .1):
        s = span(own, o, u, v, -back)
        if s is None or s[1] - s[0] < 1.9:
            continue
        l, r = s[0] - .01, s[1] + .01; big = r - l > 8.5
        if big:      # (a yard: the middle of what was there, not all of it)
            q = min(max(float((a - o) @ u), l + MOST / 2), r - MOST / 2); l, r = q - MOST / 2, q + MOST / 2
        wide = r - l; mid = m1 = (l + r) / 2; w1 = min(wide, MOST)
        l1, r1 = m1 - w1 / 2, m1 + w1 / 2; end = kerb
        if not fl:
            l1, r1 = sorted(float((p - o) @ u) for p in (B[0], B[-1]))
        if cross is not None:      # (as wide as what's on the verge, where that's wider)
            c = (shapely.get_coordinates(cross) - o) @ u; l1, r1 = max(l1 - 1.6, min(l1, c.min() - .02)), min(r1 + 1.6, max(r1, c.max() + .02))
        run = min(end(l1), end(r1)) + back; sp = min(SPLAY, run * .4)
        P = lambda q, t: o + u * q + v * t
        S = [[P(l, -back), P(r, -back)], *([[P(l1, end(l1) - sp), P(r1, end(r1) - sp)]] if fl else []), [P(l1 - fl, end(l1 - fl)), P(r1 + fl, end(r1 + fl))]]
        ring = Polygon([q[0] for q in S] + [q[1] for q in S[::-1]])
        if not ring.is_valid or run < .5:
            continue
        past = shapely.unary_union([own, cross]) if cross is not None else own; ahead = Polygon([P(-7, -back), P(7, -back), P(7, 14), P(-7, 14)])
        out = 0 if big else past.intersection(ahead).difference(ring).area; step = 0      # what's left sticking out past its front
        for e in (.15, .4):      # a step just behind its front
            if big:
                break
            z = span(own, o, u, v, -back - e, mid); step += .5 * (abs(z[0] - s[0]) + abs(z[1] - s[1])) if z else .3
        cost = out + step * .8 + max(0, back) * .12 + max(0, float(np.hypot(*(A[-1] - A[0]))) - wide) + (1.5 if paths.distance(LineString(S[0])) < .4 else 0)      # (with room to come up before a footpath)
        if best is None or cost < best[0]:
            best = (cost, S, ring, out)
    return best


def doors(at, S):
    """the same lines, but starting at the garage's door, if it's one of those"""
    for p, D in DOORS:
        if np.hypot(*(np.array(p) - at)) < 3:
            D = [np.array(q, float) for q in D]; u = S[-1][1] - S[-1][0]; D = [q if (q[1] - q[0]) @ u > 0 else q[::-1] for q in D]; v = np.array([-u[1], u[0]]) / np.hypot(*u); v = v if v @ (S[-1][0] - S[0][0]) > 0 else -v
            u = u / np.hypot(*u); d = D[-1]; e = [np.array(q) for q in S[-1]]; out = []
            for k, w in ((-2, 0), (-1, FLARE)):      # (as wide from there to the kerb)
                o, z = S[k][0], (S[k][1] - S[k][0]); at_ = lambda q: o + z * (((q - o) @ u) / (z @ u)); out.append([at_(d[0] - u * w), at_(d[1] + u * w)])
            return D + out
    return S


def under(at):
    """one that has a footpath across it: where the paving is on the house's side, and the street's edge"""
    at = np.array(at, float); hit = None
    for r in data['runs']:
        p = np.array(r['p']).reshape(-1, 2); d = np.diff(p, axis=0); L = np.hypot(*d.T); t = np.clip(((at - p[:-1]) * d).sum(1) / L ** 2, 0, 1); q = p[:-1] + d * t[:, None]; e = np.hypot(*(q - at).T); i = int(e.argmin())
        if hit is None or e[i] < hit[0]:
            hit = (e[i], q[i], d[i] / L[i])
    _, q, d = hit; n = np.array([d[1], -d[0]])      # (the verge is on that side)
    near = [z for z in paving(q + n * 7, 20) if z[1] < .09]; on = LineString([q + n * .3, q + n * 14]).buffer(1.2, cap_style='flat'); best = None
    for g, h, c, who in near:
        cut = g.intersection(on)
        if cut.is_empty or g.distance(Point(q)) > 13:
            continue
        for f in (g.difference(paths.buffer(.05)),):
            for z in getattr(f, 'geoms', [f]):
                if z.area > 1.5 and z.intersects(on):
                    s = float((np.array(z.intersection(on).representative_point().coords[0]) - q) @ n); best = (best or []) + [(s, z, h, c, who)]
    if not best:
        return 'no paving'
    best.sort(key=lambda z: z[0]); far = max(best, key=lambda z: z[0]); verge = [z for z in best if z is not far and z[0] < far[0] - 1]
    front = min((float((np.array(p) - q) @ n) for p in np.array(far[1].exterior.coords) if abs((np.array(p) - q) @ d) < 6), default=None); k = front
    A = np.array([q + n * (k + .35) - d * 1.6, q + n * (k + .35) + d * 1.6]); m = shapely.unary_union([z[1] for z in verge]) if verge else None
    own = far[1]; r = shape(A, np.array([q - d * 2 - n * .22, q + d * 2 - n * .22]), own, m)
    return r and (r, far[2], (verge or [far])[0][3] if verge else far[3], far[4], len(verge))


out = []; bad = []
if any(len(j) == 3 for j in plan['join']):
    sys.exit('these are tidied already: start from join_drives.py\'s, the ones in git show edf4ec5:town3d/inverloch-driveways.json')
for i, j in enumerate(plan['join']):
    colour, high = j[:2]; A, B = (np.array(q, float).reshape(-1, 2) / 100 for q in j[2:4])
    a = (A[0] + A[-1]) / 2; near = [p for p in paving(a) if p[0].distance(Point(a)) < .6 and p[1] < .2]
    if not near:
        bad.append((i, 'no paving there now', a.round(1).tolist())); out.append(j); continue
    own = max(near, key=lambda p: p[0].intersection(Point(a).buffer(1.5)).area)
    between = [p[0] for p in paving((A[0] + A[-1] + B[0] + B[-1]) / 4) if p[3] == own[3] and p[0].distance(own[0]) > .1 and p[1] < .09 and p[0].intersects(Polygon([*A, *B[::-1]]).buffer(0)) and p[0].area > 4]
    if streets.distance(Point((B[0] + B[-1]) / 2)) >= 1:
        print(i, 'ends on a painted one', ((B[0] + B[-1]) / 2).round(1))
    # (and a piece of its own that comes up to the street)
    ramp = Polygon([*A, *B[::-1]]).buffer(0).buffer(.8); between += [shapely.make_valid(Polygon(np.array(f[1:7]).reshape(3, 2))) for f in flat if f[0] == own[3] and f[0] != 'the app' and .09 < f[7] < .3 and ramp.contains(Point((f[1] + f[3] + f[5]) / 3, (f[2] + f[4] + f[6]) / 3))]
    between += [LineString(q).buffer(.05) for p, q in RAMPS if np.hypot(*(np.array(p) - (B[0] + B[-1]) / 2)) < 2.5]
    r = shape(A, B, own[0], shapely.unary_union(between) if between else None)
    if r is None:
        bad.append((i, 'no shape', a.round(1).tolist())); out.append(j); continue
    if r[0] > 1.2:
        bad.append((i, f'left over {r[3]:.1f} m2, cost {r[0]:.1f}', a.round(1).tolist()))
    out.append([colour, high, [np.round(np.array(s).ravel() * 100).astype(int).tolist() for s in doors(a, r[1])]])
have = [np.mean(np.array(j[2][-1], float).reshape(2, 2), 0) / 100 for j in out if len(j) == 3]
for q in UNDER:
    if any(np.hypot(*(h - q)) < 3 for h in have):
        continue
    r = under(q)
    if not r or isinstance(r, str):
        bad.append((q, r)); continue
    if not r[4]:
        bad.append((q, 'nothing beyond the path')); continue
    (cost, S, ring, left), high, c, who, n = r; print(q, who, f'{n} on the verge, high {high:.2f}, cost {cost:.2f}')
    out.append([[round(float(v) * 255) for v in c], max(3, round(high * 100)), [np.round(np.array(s).ravel() * 100).astype(int).tolist() for s in S]])
for q, S in ENDS:
    if not any(np.hypot(*(h - S[-1][0])) < 4 and np.hypot(*(h - np.mean(S[-1], 0))) < 1 for h in have):
        g = min((p for p in paving(np.array(q, float)) if p[1] < .09), key=lambda p: p[0].distance(Point(q))); out.append([[round(float(v) * 255) for v in g[2]], round(g[1] * 100), [np.round(np.array(s).ravel() * 100).astype(int).tolist() for s in S]])
# No corner past the kerb: where a street bends, its edge isn't the straight line the end was given. (1 at the end of the row: the town isn't to look further for the street)
kerbs = shapely.unary_union([LineString(p) for p in (np.cumsum(np.array(r['p'], float).reshape(-1, 2), 0) / 100 for r in json.load(open(os.path.join(HERE, '..', '..', 'town3d', 'inverloch-kerbs-plan.json')))['runs']) if len(p) > 1])
for i, j in enumerate(out):
    if len(j) != 3:
        continue
    e = np.array(j[2][-1], float).reshape(2, 2) / 100; v = e.mean(0) - np.array(j[2][0], float).reshape(2, 2).mean(0) / 100; v /= np.hypot(*v); was = e.copy()
    for k in (0, 1):
        c = LineString([e[k] - v * 1.5, e[k] - v * .28]).intersection(kerbs)
        if not c.is_empty:
            e[k] = max((p.coords[0] for p in getattr(c, 'geoms', [c])), key=lambda p: (np.array(p) - e[k]) @ v)
    if not np.allclose(e, was):
        j[2][-1] = np.round(e.ravel() * 100).astype(int).tolist(); j.append(1); print(i, 'pulled back to the kerb', was.round(2).tolist(), e.round(2).tolist())
print(len(out), 'driveways'); print(*bad, sep='\n')
if '--write' in sys.argv:
    plan['join'] = out; open(FILE, 'w').write(json.dumps(plan, separators=(',', ':')))
