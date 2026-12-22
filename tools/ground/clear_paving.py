"""Moorooka: trees and street lights off the roads, footpaths, driveways and car parks (Ash, 23 December 2026: "Still trees or light poles or
power poles inside of footpaths, roads, driveways. Remove in all towns").

Works from the ground plan itself (surface/*.webp, 0.2 m a pixel: asphalt and concrete are paving), so it sees every footpath and crossover
laid since lamps_fix.py last ran.
- A tree on paving, or whose middle is within 0.25 m of it, comes out of town.json. (The trees on Beaudesert Road's median, MOO_BEAU_TREES in app.html,
  are real ones and stay.)
- A street light on paving, or within 0.25 m of it, moves to the nearest grass within 5 m that is 0.35 m clear of paving, clear of buildings and by
  a road; where there is none it's taken out (lampFix: 0, which the model reads as no light there).
Run it again after changing the ground plan, the streets or the footpaths:

  python3 tools/ground/clear_paving.py <spots.json> [--write]

spots.json is window.anLampSpots from the running model: {"lamps": [x, y, z, heading, ...]}.
"""
import base64, json, sys
from pathlib import Path
import numpy as np
from PIL import Image

R = Path(__file__).resolve().parents[2] / 'town3d' / 'moorooka'; WRITE = '--write' in sys.argv
T = json.load(open(R / 'town.json')); SX, SZ = T['meta']['size']; RES = 1024; TX, TZ = SX / 16, SZ / 16; MX, MZ = TX / RES, TZ / RES
CLEAR, LAMP_CLEAR = .25, .35; B = {}


def tile(r, c):
    if not (0 <= r < 16 and 0 <= c < 16): return np.ones((RES, RES), np.uint8)
    if (r, c) not in B:
        if len(B) > 40: B.pop(next(iter(B)))
        a = np.array(Image.open(R / f'surface/{r}_{c}.webp').convert('RGB')); k = (a.argmax(2) + 1).astype(np.uint8); k[a.max(2) <= 128] = 0; B[(r, c)] = k
    return B[(r, c)]


def win(x, z, rad):
    j0, j1 = int((x - rad + SX / 2) / MX), int((x + rad + SX / 2) / MX) + 1; i0, i1 = int((z - rad + SZ / 2) / MZ), int((z + rad + SZ / 2) / MZ) + 1
    out = np.zeros((i1 - i0, j1 - j0), np.uint8)
    for r in range(i0 // RES, (i1 - 1) // RES + 1):
        for c in range(j0 // RES, (j1 - 1) // RES + 1):
            a0, a1, b0, b1 = max(i0, r * RES), min(i1, (r + 1) * RES), max(j0, c * RES), min(j1, (c + 1) * RES)
            out[a0 - i0:a1 - i0, b0 - j0:b1 - j0] = tile(r, c)[a0 - r * RES:a1 - r * RES, b0 - c * RES:b1 - c * RES]
    return out, (np.arange(j0, j1) + .5) * MX - SX / 2, (np.arange(i0, i1) + .5) * MZ - SZ / 2


def near(x, z, kinds=(2, 3), rad=1.2):
    k, xs, zs = win(x, z, rad); p = np.isin(k, kinds)
    if not p.any(): return 9.
    d = np.hypot(xs[None, :] - x, zs[:, None] - z); return max(0., float(d[p].min()) - .1)


bb = np.frombuffer(base64.b64decode(T['buildings']), np.int16).astype(int); BL = {}; i = 0
while i < len(bb):
    n = bb[i]; p = bb[i + 7:i + 7 + 2 * n].reshape(-1, 2) / 10; i += 7 + 2 * n
    if n >= 3:
        for gx in range(int(p[:, 0].min() // 32), int(p[:, 0].max() // 32) + 1):
            for gz in range(int(p[:, 1].min() // 32), int(p[:, 1].max() // 32) + 1): BL.setdefault((gx, gz), []).append(p)


def housed(x, z):
    for p in BL.get((int(x // 32), int(z // 32)), []):
        q = np.roll(p, 1, 0); m = (p[:, 1] > z) != (q[:, 1] > z)
        with np.errstate(divide='ignore', invalid='ignore'): c = x < (q[:, 0] - p[:, 0]) * (z - p[:, 1]) / (q[:, 1] - p[:, 1]) + p[:, 0]
        if (m & c).sum() % 2: return True
    return False


tr = np.frombuffer(base64.b64decode(T['trees']), np.int16).reshape(-1, 3); order = np.lexsort((((tr[:, 0] / 4 + SX / 2) // TX), ((tr[:, 1] / 4 + SZ / 2) // TZ)))
keep = np.ones(len(tr), bool)
for i in order: keep[i] = near(tr[i, 0] / 4, tr[i, 1] / 4) >= CLEAR
print(f'trees: {(~keep).sum()} of {len(tr)} on or against paving, taken out')
L = np.array(json.load(open(sys.argv[1]))['lamps']).reshape(-1, 4); FIX = T.get('lampFix', {}); back = {f'{v[0]:.2f},{v[1]:.2f}': k for k, v in FIX.items() if v}
moved = gone = 0
off = sorted(((dx * .25, dz * .25) for dx in range(-20, 21) for dz in range(-20, 21) if dx * dx + dz * dz <= 400), key=lambda o: o[0] ** 2 + o[1] ** 2)
for x, _, z, _ in L:
    if near(x, z) >= CLEAR: continue
    key = back.get(f'{x:.2f},{z:.2f}') or f'{int(np.floor(x * 10 + .5))},{int(np.floor(z * 10 + .5))}'
    k, xs, zs = win(x, z, 6.2); P = np.argwhere(np.isin(k, (2, 3))); px, pz = xs[P[:, 1]], zs[P[:, 0]]; g = None
    for dx, dz in off:
        X, Z = x + dx, z + dz; j, i = int((X - xs[0]) / MX + .5), int((Z - zs[0]) / MZ + .5)
        if not (0 <= i < k.shape[0] and 0 <= j < k.shape[1]) or k[i, j] != 1 or np.hypot(px - X, pz - Z).min() - .1 < LAMP_CLEAR or housed(X, Z): continue
        if near(X, Z, (2,), 5) > 4.5: continue
        g = [round(X, 2), round(Z, 2)]; break
    if g: FIX[key] = g; moved += 1
    else: FIX[key] = 0; gone += 1
print(f'street lights: {moved} moved on to the grass, {gone} taken out, of {len(L)}')
if WRITE:
    T['trees'] = base64.b64encode(tr[keep].tobytes()).decode(); T['lampFix'] = FIX
    if 'trees' in T.get('counts', {}): T['counts']['trees'] = int(keep.sum())
    json.dump(T, open(R / 'town.json', 'w'), separators=(',', ':'), ensure_ascii=False); print('written')
