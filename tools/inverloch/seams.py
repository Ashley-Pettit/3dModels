"""Where a street or a lane meets asphalt somebody has added to the town (a car park, a yard), the strip that goes in under the join.

    node tools/ground/inverloch/built_slabs.js ...        # built.json: the flat things the app has laid, from the running game
    python3 tools/inverloch/seams.py --built built.json --streets drawn.json [--write]
    python3 tools/inverloch/kerbs.py                      # puts them in the kerbs' plan, which lays them

A street lies 22 to 30 cm over the ground and a car park as little as 1 cm, so along the join you looked in under the street's edge at the grass: a thin green
line right across the way in (Ash, 23 December 2026, on Ramsey Boulevard: "Some roads so not fully connect not green line"). Some don't quite touch either.
So there's asphalt under the edge now, just below the lower of the two: from 15 cm out past the gap to 1.6 m in under the street, which hides the grass
from anywhere you can stand.

Writes tools/inverloch/seams.json: [height over the ground in cm, x, z, x, z, ...] for each strip, in cm. (The rounded corners kerbs.py adds are as high as the street, so they're left out.)
"""
import base64, json, os, sys

import numpy as np
import shapely
from shapely.geometry import Polygon

HERE = os.path.dirname(os.path.abspath(__file__))
STEP, REACH, IN, OUT = .5, .5, 1.6, .15       # metres: how often it looks, how wide a gap can be, how far in under the street, how far out past the gap
LEAST = 1.5                                    # metres of join worth doing

arg = lambda k: sys.argv[sys.argv.index(k) + 1]
built = np.array(json.load(open(arg('--built')))).reshape(-1, 10); drawn = next(d for d in json.load(open(arg('--streets'))) if d['name'] == 'roads')
P = np.frombuffer(base64.b64decode(drawn['pos']), np.float32).reshape(-1, 3, 3); C = np.frombuffer(base64.b64decode(drawn['col']), np.uint8).reshape(-1, 3).astype(int)
T = shapely.polygons(P[np.abs(C - [14, 16, 18]).sum(1) < 6][:, :, [0, 2]].astype(float)); street = shapely.union_all(shapely.make_valid(T[shapely.area(T) > 1e-4]), grid_size=.002).buffer(.02, join_style='mitre').buffer(-.02, join_style='mitre')
c = built[:, 7:]; dark = built[(c.max(1) < 40) & (c.min(1) > 5) & (np.ptp(c, axis=1) < 14) & (built[:, 6] >= -4) & (built[:, 6] <= 16.5)]; slab = shapely.polygons(dark[:, :6].reshape(-1, 3, 2) / 100.); tree = shapely.STRtree(slab)
other = built[(c.max(1) >= 40) & (built[:, 6] >= -4)]; cover = shapely.STRtree(shapely.polygons(other[:, :6].reshape(-1, 3, 2) / 100.))      # (kerbs, footpaths, islands: nothing to do where one's in between)
shapely.prepare(street); strips, metres = {}, 0.0


def under(p):
    """how high the added asphalt is at a spot (cm), or None"""
    k = tree.query(shapely.Point(p), predicate='intersects'); return float(dark[k, 6].max()) if len(k) else None


for piece in shapely.get_parts(street):
    for ring in [piece.exterior, *piece.interiors]:
        L = ring.length; n = int(L / STEP)
        if n < 4: continue
        s = np.arange(n) * L / n; q = np.array([ring.interpolate(v).coords[0] for v in s]); w = np.array([ring.interpolate((v + .06) % L).coords[0] for v in s]) - np.array([ring.interpolate((v - .06) % L).coords[0] for v in s]); w /= np.hypot(*w.T)[:, None] + 1e-9; out = np.stack([w[:, 1], -w[:, 0]], 1)
        if shapely.contains_xy(street, *(q + out * .05).T).mean() > .5: out = -out
        near = tree.query(shapely.points(q), predicate='dwithin', distance=REACH + .1)[0]; near = set(near.tolist()); got = [None] * n
        for i in near:
            for o in (.03, .08, .15, .25, .35, .5):
                p = q[i] + out[i] * o
                if len(cover.query(shapely.Point(p), predicate='intersects')): break
                h = under(p)
                if h is not None:
                    # already in under the street, as far as it needs to be
                    if o <= .03 and all(under(q[i] - out[i] * d) is not None for d in (.3, .7, 1.1)): break
                    got[i] = (o, h); break
        # (a wrap-around start isn't worth the trouble: the two halves overlap by a step)
        runs = []; 
        for i in range(n + 1):
            g = got[i % n]
            if g and i <= n and runs and runs[-1][-1] == i - 1 and abs(got[runs[-1][-1] % n][1] - g[1]) < 4: runs[-1].append(i)
            elif g: runs.append([i])
        for r in runs:
            if (len(r) - 1) * L / n < LEAST: continue
            h = min(got[i % n][1] for i in r); quads = []
            for a, b in zip(r, r[1:]):
                a, b = a % n, b % n; A, B = [(q[i] + out[i] * (got[i][0] + OUT), q[i] - out[i] * IN) for i in (a, b)]; quads.append(shapely.convex_hull(shapely.MultiPoint([*A, *B])))
            g = shapely.union_all(quads).intersection(shapely.union_all([street, *slab[tree.query(shapely.union_all(quads), predicate='intersects')]]).buffer(REACH / 2 + .01).buffer(-REACH / 2 - .01)); metres += (len(r) - 1) * L / n
            strips.setdefault(round(h), []).append(g)
# and where two pieces the app has added don't quite touch (either side of A'Beckett Street, 12 cm): a strip along the gap
low = built[(c.max(1) < 40) & (c.min(1) > 5) & (np.ptp(c, axis=1) < 14) & (built[:, 6] >= -4) & (built[:, 6] <= 40)]; every = shapely.union_all([street, shapely.union_all(shapely.make_valid(shapely.polygons(low[:, :6].reshape(-1, 3, 2) / 100.)), grid_size=.002)])
for g in shapely.get_parts(every.buffer(.12, join_style='mitre').buffer(-.12, join_style='mitre').difference(every.buffer(.004))):
    if g.geom_type != 'Polygon' or g.area < .02 or g.length < 2 * LEAST: continue
    k = cover.query(g, predicate='intersects')
    for q in shapely.get_parts(g.difference(shapely.union_all(cover.geometries[k])) if len(k) else g):
        if q.length > 2 * LEAST: strips.setdefault(1, []).append(q.buffer(.12)); metres += q.length / 2
out = []
for h, g in sorted(strips.items()):
    for p in shapely.get_parts(shapely.union_all(g).buffer(.01).buffer(-.01).simplify(.03)):
        if p.geom_type == 'Polygon' and p.area > .3: out.append([max(.6, h - 1), *[int(round(v * 100)) for xy in Polygon(p.exterior).exterior.coords[:-1] for v in xy]])
print(len(out), 'strips along', round(metres), 'm of joins;', len(json.dumps(out)), 'bytes')
for o in sorted(out, key=lambda o: -len(o))[:12]: x = np.array(o[1:]).reshape(-1, 2) / 100; print('  ', o[0], 'cm', x.mean(0).round(1).tolist(), len(x), 'points', round(Polygon(x).area, 1), 'm2')
if '--write' in sys.argv: json.dump(out, open(os.path.join(HERE, 'seams.json'), 'w'), separators=(',', ':'))
