"""Moorooka: letterboxes, wheelie bins, shrubs and tree trunks standing in the middle of a footpath, and shrubs in the road.
  python3 things_off_paths.py <repo> [--write]

Found by sweeping the town data (12 December 2026) against the footpaths (`footpaths` in town.json: the distance from each kerb to
its path's middle) where the ground plan has the path's paving:
- a letterbox goes to just behind the path (0.4 m past its back edge, on the property's side), as letterboxes stand;
- a wheelie bin goes to the verge between the path and the kerb (or behind the path, where the path runs at the kerb);
- a shrub on a path, or in a road, is taken out;
- a tree whose trunk is on a path moves off it, to the grass beside the path (the kerb side first); where there's no grass either
  side it stays.
Everything else in yards.bin and town.json is as it was (things are moved in place, so nothing else changes its order)."""
import base64, json, sys, collections
import numpy as np
from PIL import Image
REPO = sys.argv[1]; WRITE = '--write' in sys.argv
TOWN = f'{REPO}/town3d/moorooka/town.json'; SURF = f'{REPO}/town3d/moorooka/surface'; YARDS = f'{REPO}/town3d/moorooka/yards.bin'
T = json.loads(open(TOWN, encoding='utf-8').read())
SX, SZ = T['meta']['size']; RES = 1024; MX, MZ = SX / 16 / RES, SZ / 16 / RES
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
PW = 1.3   # a footpath's width (the paths laid from the photo are 1.3 m)
blocks = {}
def kind(x, z):
    c = int((x + SX / 2) / MX); r = int((z + SZ / 2) / MZ); key = (r // RES, c // RES)
    if not (0 <= key[0] < 16 and 0 <= key[1] < 16): return OTHER
    if key not in blocks:
        a = np.array(Image.open(f'{SURF}/{key[0]}_{key[1]}.webp')).astype(np.int16); k = (a.argmax(2) + 1).astype(np.uint8); k[a.max(2) <= 128] = OTHER; blocks[key] = k
    return int(blocks[key][r % RES, c % RES])
# ---- footpath pieces: the path's middle line, and which way the kerb is
S = []
for key, (oR, oL) in T['footpaths'].items():
    r = T['roads'][int(key)]
    if r[0] > 4: continue
    p = np.array(r[5], float).reshape(-1, 2) / 10; hw = r[3] / 20
    for a, b in zip(p[:-1], p[1:]):
        L = float(np.hypot(*(b - a)))
        if L < 0.5: continue
        u = (b - a) / L; n = np.array([-u[1], u[0]])
        for sgn, o in ((1, oR), (-1, oL)):
            if o and o > 0: S.append((*(a + n * sgn * (hw + o / 10)), *(b + n * sgn * (hw + o / 10)), *(n * sgn), o / 10))
S = np.array(S); CELL = 30.0; grid = collections.defaultdict(list)
for i, s in enumerate(S):
    x0, z0, x1, z1 = s[:4]
    for gx in range(int(np.floor((min(x0, x1) - 2) / CELL)), int(np.floor((max(x0, x1) + 2) / CELL)) + 1):
        for gz in range(int(np.floor((min(z0, z1) - 2) / CELL)), int(np.floor((max(z0, z1) + 2) / CELL)) + 1): grid[(gx, gz)].append(i)
def path_at(x, z, tol):
    """the footpath piece whose middle line is within tol of the point: (signed offset from the middle, outward normal, kerb-to-middle)"""
    ks = grid.get((int(np.floor(x / CELL)), int(np.floor(z / CELL))), [])
    best = None
    for k in ks:
        x0, z0, x1, z1, nx, nz, o = S[k]; d = np.array([x1 - x0, z1 - z0]); L2 = float(d @ d) + 1e-9
        t = np.clip(((x - x0) * d[0] + (z - z0) * d[1]) / L2, 0, 1); cx, cz = x0 + d[0] * t, z0 + d[1] * t; dist = float(np.hypot(x - cx, z - cz))
        if dist < tol and (best is None or dist < best[0]): best = (dist, (x - cx) * nx + (z - cz) * nz, np.array([nx, nz]), o)
    return best
def on_path(x, z): return path_at(x, z, PW / 2) is not None and kind(x, z) == CONC
log = collections.Counter(); moves = []
# ---- backyard things (yards.bin: kind, x and z in dm, angle, two sizes)
Y = np.fromfile(YARDS, '<i2').astype(np.int64).reshape(-1, 6); keep = np.ones(len(Y), bool)
def in_road(x, z):
    for r in T['roads']:
        if r[0] > 4 or (r[2] & 3): continue
        p = np.array(r[5], float).reshape(-1, 2) / 10
        if len(p) < 2 or np.hypot(p[:, 0] - x, p[:, 1] - z).min() > 400: continue   # (a street taken out: its points emptied)
        for a, b in zip(p[:-1], p[1:]):
            e = b - a; t = np.clip(((x - a[0]) * e[0] + (z - a[1]) * e[1]) / (float(e @ e) or 1), 0, 1)
            if np.hypot(x - a[0] - e[0] * t, z - a[1] - e[1] * t) < r[3] / 20 - 0.8: return True
    return False
for yi in range(len(Y)):
    kd, x10, z10 = int(Y[yi, 0]), int(Y[yi, 1]), int(Y[yi, 2]); x, z = x10 / 10, z10 / 10
    if kd == 13: continue
    if kd == 12 and kind(x, z) == ASPH and in_road(x, z): keep[yi] = False; log['shrubs in the road taken out'] += 1; continue
    if kd not in (10, 11, 12) or not on_path(x, z): continue
    dist, off, n, o = path_at(x, z, PW / 2)
    if kd == 12: keep[yi] = False; log['shrubs on a path taken out'] += 1; continue
    if kd == 11: target = PW / 2 + 0.4                           # a letterbox: just behind the path
    else: target = -(PW / 2 + 0.6) if o - PW / 2 >= 1.2 else PW / 2 + 0.6   # a bin: on the verge, or behind a path at the kerb
    q = np.array([x, z]) + n * (target - off)
    if kind(*q) == ASPH: log[f'kind {kd} left (no room off the path)'] += 1; continue
    Y[yi, 1], Y[yi, 2] = int(round(q[0] * 10)), int(round(q[1] * 10)); moves.append(('letterbox' if kd == 11 else 'bin', round(x, 1), round(z, 1), round(float(target - off), 2)))
    log['letterboxes moved behind the path' if kd == 11 else 'bins moved off the path'] += 1
# ---- trees (town.json trees: x, z in quarter metres, and a kind)
tr = np.frombuffer(base64.b64decode(T['trees']), '<i2').astype(np.int64).reshape(-1, 3).copy()
for ti in range(len(tr)):
    x, z = tr[ti, 0] / 4, tr[ti, 1] / 4
    hit = path_at(x, z, PW / 2 - 0.1)
    if hit is None or kind(x, z) != CONC: continue
    dist, off, n, o = hit; done = False
    for target in (-(PW / 2 + 0.5), PW / 2 + 0.5):           # the kerb side first, then behind the path
        q = np.array([x, z]) + n * (target - off)
        if kind(*q) == LAWN and kind(*(np.array([x, z]) + n * (target - off + (0.4 if target > 0 else -0.4)))) != ASPH:
            tr[ti, 0], tr[ti, 1] = int(round(q[0] * 4)), int(round(q[1] * 4)); done = True; log['trees moved off the path'] += 1
            moves.append(('tree', round(x, 1), round(z, 1), round(float(target - off), 2))); break
    if not done: log['trees left on a path (no grass beside it)'] += 1
print(dict(log))
for m in moves: print(m)
if WRITE:
    Y[keep].astype('<i2').tofile(YARDS)
    T['trees'] = base64.b64encode(tr.astype('<i2').tobytes()).decode()
    open(TOWN, 'w', encoding='utf-8').write(json.dumps(T, separators=(',', ':')))
