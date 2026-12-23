"""About half the cars parked along the streets of Moorooka and Inverloch, moved up the nearest free driveway (Ash, 23 December 2026: "Move about 50%
of cars in Inverloch and moorooka to be in driveways rather than parked on the side of the road. Leave Logan untouched").

  python3 tools/ground/driveway_cars.py <moorooka|inverloch> plan.json                 # where each could go, more than are needed
  (then, in the running game, tools/ground/driveway_cars.js says which of those are in something the town's own data doesn't know about)
  python3 tools/ground/driveway_cars.py <moorooka|inverloch> plan.json blocked.json --write

town.json's `cars` is base64 Int16: x, z (quarter metres), heading (tenths of a degree, 0 along +z), colour. A car on the street stands along it with its
middle inside the road's edge. A driveway is read off the ground plan (0.2 m a pixel): paving 2.2 to 7 m wide, with lawn beside it, running on from the kerb
square to the street, or up to 12 degrees off. The car goes on it whole, its street end at least 4.2 m in from the kerb (behind the footpath) and clear of every
footpath, building, tree, fence, yard thing and other car. Three in four are nose in. Each keeps its place in the list and its colour, and goes to the
nearest one free, 150 m off at most. Which half: the ones parked across somebody's driveway first, then by a
hash of where it stood, so the same ones each time. Then set town.json's ?v= in app.html, and for Inverloch run
inverloch/restamp.py for the kerbs' plan. Run it again and it finds the half is already done (it counts from `drivewayCars` in counts).
"""
import base64, collections, json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

TOWN = sys.argv[1]; PLAN = sys.argv[2]; BLOCKED = sys.argv[3] if len(sys.argv) > 3 and not sys.argv[3].startswith('--') else None; WRITE = '--write' in sys.argv; MOO = TOWN == 'moorooka'
D3 = Path(__file__).resolve().parents[2] / 'town3d'; R = D3 / 'moorooka' if MOO else D3; T = json.load(open(R / 'town.json')); SX, SZ = T['meta']['size']; SHARE = .5
C = np.frombuffer(base64.b64decode(T['cars']), '<i2').reshape(-1, 4).copy(); hl, hw = 2.35, 1.0   # half a car, and 10 cm


def h01(*k):
    v = 2166136261
    for x in k: v = ((v ^ (int(x) & 0xffffffff)) * 16777619) & 0xffffffff
    v ^= v >> 13; v = (v * 1274126177) & 0xffffffff; return (v ^ v >> 16) / 4294967296


# the streets, a point every metre: where, which way, half as wide, what class
P, D, W, K = [], [], [], []
for r in T['roads']:
    if r[0] > 4: continue
    p = np.array(r[5], float).reshape(-1, 2) / 10
    for a, b in zip(p[:-1], p[1:]):
        L = float(np.hypot(*(b - a)))
        for t in np.arange(0, L, 1.): P.append(a + (b - a) * t / L); D.append((b - a) / L); W.append(r[3] / 20); K.append(r[0])
P, D, W, K = map(np.array, (P, D, W, K)); near_street = cKDTree(P)
d, j = near_street.query(C[:, :2] / 4); a = np.radians(C[:, 2] / 10); along = np.abs(np.sin(a) * D[j][:, 0] + np.cos(a) * D[j][:, 1])
street = np.flatnonzero((d - W[j] < .3) & (along > .94)); done = T['counts'].get('drivewayCars', 0); goal = round((len(street) + done) * SHARE) - done
print(f'{TOWN}: {len(C)} cars, {len(street)} of them parked along a street; {done} moved before, {max(0, goal)} to move')
if WRITE:
    plan = json.load(open(PLAN)); bad = set(json.load(open(BLOCKED))) if BLOCKED else set(); on = set(int(i) for i in street); n = 0; far = []
    for i, x, z, h in plan:
        if n >= goal: break
        if i in bad or i not in on: continue
        far.append(math.hypot(C[i, 0] / 4 - x, C[i, 1] / 4 - z)); C[i, :3] = round(x * 4), round(z * 4), round(math.degrees(h) % 360 * 10) % 3600; n += 1
    T['cars'] = base64.b64encode(C.tobytes()).decode(); T['counts']['drivewayCars'] = done + n; json.dump(T, open(R / 'town.json', 'w'), separators=(',', ':'), ensure_ascii=False)
    print(f'{n} moved into driveways ({len(bad)} of the plan were blocked), {np.median(far):.0f} m away on average, {max(far):.0f} at most; {len(street) - n} still on the street'); sys.exit()

# the ground plan
RES = 1024; B = {}
if MOO: TX, TZ, OX, OZ = SX / 16, SZ / 16, SX / 2, SZ / 2; path = lambda r, c: R / f'surface/{r}_{c}.webp' if 0 <= r < 16 and 0 <= c < 16 else None
else: TX = TZ = 204.8; OX = OZ = 0; HAVE = set(json.load(open(D3 / 'inverloch-surface/index.json'))['tiles']); path = lambda r, c: D3 / f'inverloch-surface/{r}_{c}.webp' if f'{r}_{c}' in HAVE else None
def tile(r, c):
    if (r, c) not in B:
        if len(B) > 60: B.pop(next(iter(B)))
        f = path(r, c); k = np.ones((RES, RES), np.uint8)
        if f: q = np.array(Image.open(f).convert('RGB')); k = (q.argmax(2) + 1).astype(np.uint8); k[q.max(2) <= 128] = 0
        B[r, c] = k
    return B[r, c]
def kinds(x, z):  # 1 lawn, 2 asphalt, 3 concrete, 0 something else
    x, z = np.asarray(x, float).ravel() + OX, np.asarray(z, float).ravel() + OZ; c, r = np.floor(x / TX).astype(int), np.floor(z / TZ).astype(int); out = np.ones(len(x), np.uint8)
    for rc in set(zip(r, c)): m = (r == rc[0]) & (c == rc[1]); out[m] = tile(*rc)[np.clip(((z[m] - rc[0] * TZ) / TZ * RES).astype(int), 0, RES - 1), np.clip(((x[m] - rc[1] * TX) / TX * RES).astype(int), 0, RES - 1)]
    return out
paved = lambda x, z: np.isin(kinds(x, z), (2, 3))

# what a car has to be clear of
def box(x, z, h, l=hl, w=hw): s, c = math.sin(h), math.cos(h); return Polygon([(x + s * u * l + c * v * w, z + c * u * l - s * v * w) for u, v in ((1, 1), (1, -1), (-1, -1), (-1, 1))])
S = []
if MOO:
    bb = np.frombuffer(base64.b64decode(T['buildings']), np.int16).astype(int); i = 0
    while i < len(bb):
        n = bb[i]; q = bb[i + 7:i + 7 + 2 * n].reshape(-1, 2) / 10; i += 7 + 2 * n
        if n >= 3: S.append(Polygon(q).buffer(.35))
    for f in np.frombuffer(base64.b64decode(T['fences']), np.int16).reshape(-1, 4) / 10: S.append(LineString([f[:2], f[2:]]).buffer(.2))
    Y = np.frombuffer(open(R / 'yards.bin', 'rb').read(), np.int16); Y = Y[len(Y) % 6:].reshape(-1, 6)
    for k, x, z, an, p1, p2 in Y:
        if k == 13: a = math.radians(an / 10); L = p1 / 20; S.append(LineString([(x / 10 - math.sin(a) * L, z / 10 - math.cos(a) * L), (x / 10 + math.sin(a) * L, z / 10 + math.cos(a) * L)]).buffer(.15)); S.append(LineString([(x / 10 - math.cos(a) * L, z / 10 + math.sin(a) * L), (x / 10 + math.cos(a) * L, z / 10 - math.sin(a) * L)]).buffer(.15))
        else: S.append(Point(x / 10, z / 10).buffer(.7))
else:
    for key, m in (('houses', 10), ('cabins', None)):
        q = np.frombuffer(base64.b64decode(T[key]), np.int16).astype(float); q = q.reshape(-1, 10 if key == 'houses' else len(q) // T['counts'][key])
        for x, z, w, dd, th, *_ in q: S.append(box(x / 4, z / 4, math.radians(th / 10), dd / 20 + .5, w / 20 + .5))
    S += [Polygon(np.array(b['p'], float).reshape(-1, 2) / 10).buffer(.4) for b in T['buildings'] if len(b['p']) >= 6]
S = [g if g.is_valid else g.buffer(0) for g in S]; solids = STRtree(S)
tr = cKDTree(np.frombuffer(base64.b64decode(T['trees']), np.int16).reshape(-1, 3)[:, :2] / 4)
ways = [LineString(np.array(r[5], float).reshape(-1, 2) / 10).buffer(r[3] / 20 + .3) for r in T['roads'] if len(r[5]) >= 4]; ways = STRtree(ways)
rest = {i: box(c[0] / 4, c[1] / 4, math.radians(c[2] / 10), 2.6, 1.25) for i, c in enumerate(C)}
grid = collections.defaultdict(set); cell = lambda x, z: (int(x // 12), int(z // 12))
for i, c in enumerate(C): grid[cell(c[0] / 4, c[1] / 4)].add(i)
def clear(x, z, h, me=None):
    b = box(x, z, h)
    if tr.query_ball_point([x, z], 3.2) and any(b.distance(Point(tr.data[t])) < .7 for t in tr.query_ball_point([x, z], 3.4)): return False
    if any(b.intersects(solids.geometries[k]) for k in solids.query(b)) or any(b.intersects(ways.geometries[k]) for k in ways.query(b)): return False
    gx, gz = cell(x, z); return not any(o != me and b.intersects(rest[o]) for u in (-1, 0, 1) for v in (-1, 0, 1) for o in grid.get((gx + u, gz + v), ()))

U, V = np.meshgrid(np.linspace(-hl, hl, 12), np.linspace(-hw, hw, 6)); U, V = U.ravel(), V.ravel()
def spots(px, pz, reach):  # the driveways off the streets near there, nearest first: (how far, x, z, which way is in from the street)
    out = []
    for q in near_street.query_ball_point([px, pz], reach):
        if K[q] in (0, 4) and MOO or K[q] == 0 or K[q] == 4: continue   # (not off a highway or a lane)
        for side in (1, -1):
            n = np.array([-D[q][1], D[q][0]]) * side; e = P[q] + n * W[q]; key = (q, side)
            if key not in SEEN: SEEN[key] = drive(e, n)
            if SEEN[key]: x, z, h = SEEN[key]; out.append((math.hypot(x - px, z - pz), x, z, h, key))
    return sorted(out)
SEEN = {}
def drive(e, n):  # a driveway in from the kerb there: how far up it a car goes, or None
    s = np.arange(.4, 7., .4)
    if not paved(e[0] + n[0] * s, e[1] + n[1] * s).all(): return None
    base = math.atan2(n[0], n[1]); best = None
    for da in (0, .1, -.1, .2, -.2):
        h = base + da; f = np.array([math.sin(h), math.cos(h)]); r = np.array([math.cos(h), -math.sin(h)]); run = 0
        for dep in np.arange(4.2 + hl, 19, .4):
            c = e + f * dep
            if not paved(c[0] + f[0] * U + r[0] * V, c[1] + f[1] * U + r[1] * V).all():
                if run: break
                continue
            across = np.arange(-5, 5.01, .25); w = paved(c[0] + r[0] * across, c[1] + r[1] * across); lo = 20
            while lo > 0 and w[lo - 1]: lo -= 1
            hi = 20
            while hi < 40 and w[hi + 1]: hi += 1
            wide = (hi - lo) * .25
            if not (2. <= wide <= 7.): break
            m = c + r * (across[lo] + across[hi]) / 2 if wide < 4.2 else c   # (in the middle of a single one)
            if not paved(m[0] + f[0] * U + r[0] * V, m[1] + f[1] * U + r[1] * V).all(): m = c
            g = h
            if wide < 4.2:   # (and square with it: along the line between its middle 1.8 m either way)
                mid = []
                for u in (-1.8, 1.8):
                    q = m + f * u; w2 = paved(q[0] + r[0] * across, q[1] + r[1] * across)
                    if not w2[20]: break
                    lo = hi = 20
                    while lo > 0 and w2[lo - 1]: lo -= 1
                    while hi < 40 and w2[hi + 1]: hi += 1
                    if (hi - lo) * .25 > 4.6: break
                    mid.append(q + r * (across[lo] + across[hi]) / 2)
                if len(mid) == 2: v = mid[1] - mid[0]; g = math.atan2(v[0], v[1]); m = (mid[0] + mid[1]) / 2
                G, H = np.array([math.sin(g), math.cos(g)]), np.array([math.cos(g), -math.sin(g)])
                if not paved(m[0] + G[0] * U + H[0] * V, m[1] + G[1] * U + H[1] * V).mean() > .97: continue
            if not clear(m[0], m[1], g):
                if run: break
                continue
            run += 1; spot = (float(m[0]), float(m[1]), g)
            if best is None or dep > best[0]: best = (dep, spot)
            if dep > 11 + 5 * h01(e[0] * 4, e[1] * 4): break
        if best: break
    return best[1] if best else None

plan = []; HOME = [(-262, -991)] if MOO else []   # (number 6's own drive: its red and gold cars live there)
def across_drive(i):  # parked across somebody's driveway: those go first
    q = near_street.query([C[i, 0] / 4, C[i, 1] / 4])[1]; v = np.array([C[i, 0] / 4, C[i, 1] / 4]) - P[q]; n = np.array([-D[q][1], D[q][0]]); n = n if v @ n > 0 else -n; e = P[q] + n * W[q]; s = np.arange(.4, 5.5, .4)
    return any(paved(e[0] + D[q][0] * t + n[0] * s, e[1] + D[q][1] * t + n[1] * s).all() for t in (-1.5, 0, 1.5))
FIRST = {int(i): across_drive(i) for i in street}; print(sum(FIRST.values()), 'are parked across a driveway')
for i in sorted(street, key=lambda i: (not FIRST[int(i)], h01(C[i, 0], C[i, 1], 7))):
    if len(plan) >= goal * 1.35 + 5: break
    x0, z0 = C[i, 0] / 4, C[i, 1] / 4
    for far, x, z, h, key in (q for reach in (35, 150) for q in spots(x0, z0, reach)):
        if any(math.hypot(x - a, z - b) < 30 for a, b in HOME): continue
        if not clear(x, z, h, i): SEEN[key] = None; continue
        nose = h if h01(C[i, 0], C[i, 1], 8) < .75 else h + math.pi
        grid[cell(x0, z0)].discard(i); rest[i] = box(x, z, h, 2.6, 1.25); grid[cell(x, z)].add(i); plan.append([int(i), round(x, 2), round(z, 2), round(nose, 4)]); break
json.dump(plan, open(PLAN, 'w')); print(f'{len(plan)} in the plan')
