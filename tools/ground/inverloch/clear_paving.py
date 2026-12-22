"""Inverloch: trees, power poles and street lights off the roads, footpaths, driveways and car parks (Ash, 23 December 2026: "Still trees or light
poles or power poles inside of footpaths, roads, driveways. Remove in all towns").

Paving is what the ground plan paints (inverloch-surface/*.webp, 0.2 m a pixel: asphalt and concrete) and every street and path in town.json at its width.
- A tree on paving, or whose middle is within 0.25 m of it, comes out of town.json.
- A power pole or a street light on paving, or within 0.25 m of it, moves to the nearest grass within 4 m that is 0.35 m clear of paving and not in a
  house; where there is none it's taken out. They go in town.json as standFix: {"x,z" where the model would stand it, in decimetres: [x, z] or 0}, which
  inverloch-model-v78 reads (patched by hand: a rebuild from ai-forge needs it again).

  python3 tools/ground/inverloch/clear_paving.py <spots.json> [--write]     # then set town.json's ?v= in app.html to the start of its sha256, and run tools/inverloch/kerbs.py

spots.json is window.anPoleSpots and anLampSpots from the running model: {"poles": [[x, z], ...], "lamps": [[x, z], ...]}. Run it again after changing a
street, a path or the ground plan.
"""
import base64, json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parents[3] / 'town3d'; WRITE = '--write' in sys.argv; T = json.load(open(ROOT / 'town.json'))
BS, RES = 204.8, 1024; M = BS / RES; HAVE = set(json.load(open(ROOT / 'inverloch-surface' / 'index.json'))['tiles']); B = {}
CLEAR, ROOM, REACH = .25, .35, 4
pts = lambda r: np.array(r[5], float).reshape(-1, 2) / 10
ROADS = [(LineString(pts(r)), r[3] / 20) for r in T['roads'] if len(r[5]) >= 4]; RT = STRtree([g for g, _ in ROADS])


def tile(r, c):
    if (r, c) not in B:
        if len(B) > 40: B.pop(next(iter(B)))
        k = np.ones((RES, RES), np.uint8)
        if f'{r}_{c}' in HAVE: a = np.array(Image.open(ROOT / 'inverloch-surface' / f'{r}_{c}.webp').convert('RGB')); k = (a.argmax(2) + 1).astype(np.uint8); k[a.max(2) <= 128] = 0
        B[(r, c)] = k
    return B[(r, c)]


def win(x, z, rad):
    j0, j1, i0, i1 = math.floor((x - rad) / M), math.floor((x + rad) / M) + 1, math.floor((z - rad) / M), math.floor((z + rad) / M) + 1; out = np.zeros((i1 - i0, j1 - j0), np.uint8)
    for r in range(i0 // RES, (i1 - 1) // RES + 1):
        for c in range(j0 // RES, (j1 - 1) // RES + 1):
            a0, a1, b0, b1 = max(i0, r * RES), min(i1, (r + 1) * RES), max(j0, c * RES), min(j1, (c + 1) * RES)
            out[a0 - i0:a1 - i0, b0 - j0:b1 - j0] = tile(r, c)[a0 - r * RES:a1 - r * RES, b0 - c * RES:b1 - c * RES]
    return out, (np.arange(j0, j1) + .5) * M, (np.arange(i0, i1) + .5) * M


def near(x, z, rad=1.0):
    k, xs, zs = win(x, z, rad); p = (k == 2) | (k == 3); d = max(0., float(np.hypot(xs[None, :] - x, zs[:, None] - z)[p].min()) - .1) if p.any() else 9.
    P = Point(x, z)
    for i in RT.query(P.buffer(8)): d = min(d, max(0., ROADS[i][0].distance(P) - ROADS[i][1]))
    return d


H = np.frombuffer(base64.b64decode(T['houses']), np.int16).astype(float).reshape(-1, 10); HS = []
for x, z, w, d, th, *_ in H:
    x, z, w, d, th = x / 4, z / 4, w / 20 + .4, d / 20 + .4, math.radians(th / 10); c, s = math.cos(th), math.sin(th)
    HS.append(Polygon([(x + a * w * c + b * d * s, z - a * w * s + b * d * c) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]))
HS += [Polygon(np.array(b['p'], float).reshape(-1, 2) / 10).buffer(.4) for b in T['buildings'] if len(b['p']) >= 6]; HT = STRtree(HS)
housed = lambda x, z: any(HS[i].contains(Point(x, z)) for i in HT.query(Point(x, z)))
tr = np.frombuffer(base64.b64decode(T['trees']), np.int16).reshape(-1, 3); keep = np.ones(len(tr), bool)
for i in np.lexsort((tr[:, 0] // 819, tr[:, 1] // 819)): keep[i] = near(tr[i, 0] / 4, tr[i, 1] / 4) >= CLEAR
print(f'trees: {(~keep).sum()} of {len(tr)} on or against paving, taken out')
S = json.load(open(sys.argv[1])); FIX = {}; off = sorted(((a * .25, b * .25) for a in range(-16, 17) for b in range(-16, 17) if a * a + b * b <= 256), key=lambda o: o[0] ** 2 + o[1] ** 2)
for what in ('poles', 'lamps'):
    moved = gone = 0
    for x, z in {(round(x, 3), round(z, 3)) for x, z in S[what]}:
        if near(x, z) >= CLEAR: continue
        g = next(([round(x + a, 2), round(z + b, 2)] for a, b in off if near(x + a, z + b) >= ROOM and not housed(x + a, z + b)), 0)
        FIX[f'{math.floor(x * 10 + .5)},{math.floor(z * 10 + .5)}'] = g; moved += bool(g); gone += not g
    print(f'{what}: {moved} moved on to the grass, {gone} taken out, of {len(set(map(tuple, S[what])))}')
if WRITE:
    T['trees'] = base64.b64encode(tr[keep].tobytes()).decode(); T['standFix'] = FIX
    if 'trees' in T.get('counts', {}): T['counts']['trees'] = int(keep.sum())
    json.dump(T, open(ROOT / 'town.json', 'w'), separators=(',', ':'), ensure_ascii=False); print('written')
