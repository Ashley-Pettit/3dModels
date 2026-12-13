"""Moorooka's footpaths where the aerial photograph has them (Ash, 12 December 2026: "footpaths missing", "fences on footpaths").

  python3 footpaths_photo.py <repo> <photo tiles dir> [--write]

The ground plan's footpaths were laid by rule (both sides of main roads, the wider verge's side of a local street), not surveyed,
so on many streets the path was on the wrong side, or along the property line under the front fences, and where the street really
has one it was often missing. For every street (class 3 or less, two-way, not a bridge), in 40 m stretches (20 m apart, 8 m clear
of its ends), the photograph (Queensland's latest aerial, 0.2 m) is read across the verge on each side, from the kerb to the
property line (Brisbane City Council's lots, council/lots.json): a footpath is a strip of pale paving 0.8 to 2.6 m wide that runs
along the stretch (on 40% or more of it, at its middle 50% or more).
- missing: the photo has a footpath and the plan has none within 1.5 m of it, in two stretches running, so 60 m or more: a 1.3 m
  concrete path is laid in the plan at the photo's distance from the kerb (on grass only: not over a road, a roof or a driveway);
- made up: the plan has a footpath, and the photo has grass there (half or more) and no paving across the whole verge, in two
  stretches running: the plan's path is grassed over, except where a driveway or a front path crosses it;
- moved: both, more than 1.5 m apart: as the two above;
- town.json footpaths (each side's path distance from the kerb, which the far view, the walkers and the street lights use) is set
  to match. Nothing is changed where the photo is unclear (trees, shade, parked cars).
"""
import base64, json, sys, os, subprocess
from collections import defaultdict
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from matplotlib.path import Path
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

REPO, PHOTO = sys.argv[1:3]; WRITE = '--write' in sys.argv
TOWN = f'{REPO}/town3d/moorooka/town.json'; SURF = f'{REPO}/town3d/moorooka/surface'
T = json.loads(open(TOWN, encoding='utf-8').read()); names = T['names']
SX, SZ = T['meta']['size']; RES = 1024; MX, MZ = SX / 16 / RES, SZ / 16 / RES; MPP = (MX + MZ) / 2
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
LON0, LAT0 = T['meta']['origin']; MDX, MDZ = T['meta']['metresPerDegree']
OFF = np.arange(0.0, 14.01, 0.2)
PW = 1.3

# ---- the photo, in 200 m tiles at 0.2 m (fetched by the caller into PHOTO as a_<x0>_<z0>_<x1>_<z1>_0.2.jpg)
AT, AMPP = 200.0, 0.2; _pt = {}
def ptile(i, j):
    k = (i, j)
    if k not in _pt:
        x0 = -1650 + i * AT; z0 = -1650 + j * AT; fn = f'{PHOTO}/a_{x0:.0f}_{z0:.0f}_{x0 + AT:.0f}_{z0 + AT:.0f}_{AMPP}.jpg'
        _pt[k] = np.array(Image.open(fn).convert('RGB').resize((int(AT / AMPP), int(AT / AMPP)), Image.BILINEAR)) if os.path.exists(fn) else None
        if len(_pt) > 40: _pt.pop(next(iter(_pt)))
    return _pt[k]
def photo(x, z):
    x = np.asarray(x, float).ravel(); z = np.asarray(z, float).ravel(); out = np.zeros((len(x), 3), np.uint8)
    i = np.floor((x + 1650) / AT).astype(int); j = np.floor((z + 1650) / AT).astype(int)
    for (ii, jj) in set(zip(i.tolist(), j.tolist())):
        t = ptile(ii, jj)
        if t is None: continue
        m = (i == ii) & (j == jj)
        out[m] = t[((z[m] + 1650 - jj * AT) / AMPP).astype(int).clip(0, t.shape[0] - 1), ((x[m] + 1650 - ii * AT) / AMPP).astype(int).clip(0, t.shape[1] - 1)]
    return out
def classify(rgb):
    """0 shade, 1 asphalt, 2 pale paving, 3 grass and plants, 4 anything else"""
    c = rgb.astype(float); R, G, B = c[:, 0], c[:, 1], c[:, 2]
    mx = c.max(1) / 255; mn = c.min(1) / 255; s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    out = np.full(len(c), 4, np.uint8)
    asph = ((s < 0.12) & (mx >= 0.2) & (mx < 0.56)) | ((s < 0.07) & (mx >= 0.2) & (mx < 0.62)) | ((s < 0.22) & (R - G >= 3) & (G >= B) & (mx >= 0.2) & (mx < 0.5))
    conc = ((s < 0.12) & (mx >= 0.56)) | ((s < 0.27) & (R >= G + 4) & (G >= B) & (mx >= 0.51) & (R - B < 60))
    veg = (G >= R - 1) & (G > B * 1.05) & (s >= 0.12)
    out[asph] = 1; out[conc & ~asph] = 2; out[veg & ~asph & ~conc] = 3; out[mx < 0.2] = 0
    return out

# ---- the plan
blocks = {}
def block(br, bc):
    if (br, bc) not in blocks:
        try:
            a = np.array(Image.open(f'{SURF}/{br}_{bc}.webp')).astype(np.int16)
            k = (a.argmax(2) + 1).astype(np.uint8); k[a.max(2) <= 128] = OTHER
            blocks[br, bc] = [k, k.copy()]
        except FileNotFoundError:
            blocks[br, bc] = None
    return blocks[br, bc]
def plan(x, z, new=True):
    x = np.asarray(x, float).ravel(); z = np.asarray(z, float).ravel(); out = np.full(len(x), OTHER, np.uint8)
    c = ((x + SX / 2) / MX).astype(int); r = ((z + SZ / 2) / MZ).astype(int)
    for key in set(zip((r // RES).tolist(), (c // RES).tolist())):
        bl = block(*key)
        if bl is None: continue
        m = (r // RES == key[0]) & (c // RES == key[1]); out[m] = bl[1 if new else 0][r[m] % RES, c[m] % RES]
    return out
def plan_set(x, z, kind):
    x = np.asarray(x, float).ravel(); z = np.asarray(z, float).ravel()
    c = ((x + SX / 2) / MX).astype(int); r = ((z + SZ / 2) / MZ).astype(int)
    for key in set(zip((r // RES).tolist(), (c // RES).tolist())):
        bl = block(*key)
        if bl is None: continue
        m = (r // RES == key[0]) & (c // RES == key[1]); bl[1][r[m] % RES, c[m] % RES] = kind

# ---- lots (property lines)
LD = json.load(open(f'{REPO}/town3d/moorooka/council/lots.json')); UNIT = 0.1
lotp = []
for r in LD['lots']:
    for poly in r[5]:
        ring = np.cumsum(np.array(poly[0], float).reshape(-1, 2), 0) * UNIT
        if len(ring) >= 3:
            P = Polygon(ring).buffer(0)
            if P.area > 30: lotp.append(P)
LT = STRtree(lotp)
def to_lot(q, n, lim=16.0):
    g = LineString([q, q + n * lim]); best = None
    for j in LT.query(g):
        ii = g.intersection(lotp[j].exterior)
        if ii.is_empty: continue
        d = Point(*q).distance(ii)
        if best is None or d < best: best = d
    return best

# ---- roads, roofs
def pts(r): return np.array(r[5], float).reshape(-1, 2) / 10
R = T['roads']; lines = [LineString(pts(r)) if len(r[5]) >= 4 else None for r in R]
RT = STRtree([l if l is not None else LineString([(1e6, 1e6), (1e6 + 1, 1e6)]) for l in lines])
def on_road(x, z, pad=0.3):
    out = np.zeros(len(x), bool)
    for k in range(len(x)):
        q = Point(x[k], z[k])
        for j in RT.query(q.buffer(12)):
            if lines[j] is None or R[j][0] > 5: continue
            if lines[j].distance(q) < R[j][3] / 20 + pad: out[k] = True; break
    return out

def bands(prof, thr, lo, hi, minw=0.8):
    out = []; i = 0; n = len(OFF)
    while i < n:
        if lo <= OFF[i] <= hi and prof[i] >= thr:
            j = i
            while j + 1 < n and OFF[j + 1] <= hi and prof[j + 1] >= thr: j += 1
            if OFF[j] - OFF[i] + 0.2 >= minw: out.append((float(OFF[i]), float(OFF[j]) + 0.2, float(prof[i:j + 1].max()), float(prof[i:j + 1].mean())))
            i = j + 1
        else: i += 1
    return out

def frame(L, A):
    P = np.array([L.interpolate(a).coords[0] for a in A])
    U = np.array([np.array(L.interpolate(min(L.length, a + 1)).coords[0]) - np.array(L.interpolate(max(0, a - 1)).coords[0]) for a in A]); U /= np.maximum(np.hypot(U[:, 0], U[:, 1]), 1e-9)[:, None]
    return P, np.stack([-U[:, 1], U[:, 0]], 1)

windows = defaultdict(list)
for ri, r in enumerate(R):
    if r[0] > 3 or r[2] & 7 or lines[ri] is None: continue
    L = lines[ri]
    if L.length < 30: continue
    hw = r[3] / 20; a = 8.0
    while a < L.length - 8:
        a1 = min(a + 40, L.length - 8)
        if a1 - a < 14: break
        A = np.arange(a, a1, 1.0); P, N = frame(L, A)
        for sgn, side in ((1, 'r'), (-1, 'l')):
            Q = (P[:, None, :] + N[:, None, :] * sgn * OFF[None, :, None]).reshape(-1, 2)
            ca = classify(photo(Q[:, 0], Q[:, 1])).reshape(len(A), len(OFF)); cm = plan(Q[:, 0], Q[:, 1]).reshape(len(A), len(OFF))
            mid = len(A) // 2; pl = [to_lot(P[k], N[k] * sgn) for k in (len(A) // 4, mid, 3 * len(A) // 4)]; pl = [v for v in pl if v is not None]
            plv = float(np.median(pl)) if pl else hw + 9.0
            a_conc = (ca == 2).mean(0); a_veg = (ca == 3).mean(0); m_conc = (cm == CONC).mean(0)
            ab = [b for b in bands(a_conc, 0.4, hw + 0.3, min(plv + 0.3, hw + 9.0)) if b[2] >= 0.5 and b[3] >= 0.42 and b[1] - b[0] <= 2.6
                  and not (b[0] < hw + 0.9 and b[1] - b[0] < 1.2)]
            mb = [b for b in bands(m_conc, 0.6, hw + 0.2, min(plv + 1.0, hw + 9.0)) if b[1] - b[0] <= 3.2]
            # how clear is the photo across the verge (grass or paving we can read, not shade, cars or trees)?
            vs = slice(int((hw + 0.3) / 0.2), int(min(plv, hw + 9.0) / 0.2) + 1)
            readable = float(((ca[:, vs] == 2) | (ca[:, vs] == 3) | (ca[:, vs] == 1)).mean()) if vs.stop > vs.start else 0
            windows[(ri, side)].append(dict(a0=float(a), a1=float(a1), hw=hw, pl=round(plv, 2), ab=ab, mb=mb, readable=round(readable, 2),
                                            conc_max=float(a_conc[vs].max()) if vs.stop > vs.start else 0,
                                            mb_veg=[float(a_veg[int(b[0] / 0.2):int(b[1] / 0.2) + 1].mean()) for b in mb],
                                            mb_conc=[float(a_conc[int(b[0] / 0.2):int(b[1] / 0.2) + 1].mean()) for b in mb]))
        a += 20 if L.length - 8 - a1 > 14 else 40

# ---- decisions
adds = defaultdict(list); removes = defaultdict(list)
for key, ws in windows.items():
    ws.sort(key=lambda w: w['a0'])
    for k, w in enumerate(ws):
        w['add'] = None; w['rem'] = []
        if w['ab']:
            b = max(w['ab'], key=lambda b: b[3]); c = (b[0] + b[1]) / 2
            if not any(abs((m[0] + m[1]) / 2 - c) <= 1.5 for m in w['mb']): w['add'] = (c, b[1] - b[0])
        for m, v, cc in zip(w['mb'], w['mb_veg'], w['mb_conc']):
            if v >= 0.5 and cc < 0.15 and w['conc_max'] < 0.35 and w['readable'] >= 0.7: w['rem'].append(m)
    # two stretches running (they overlap by 20 m), at a similar distance
    for k in range(len(ws) - 1):
        A, B = ws[k], ws[k + 1]
        if A['add'] and B['add'] and abs(A['add'][0] - B['add'][0]) <= 0.8:
            adds[key].append((A['a0'], B['a1'], (A['add'][0] + B['add'][0]) / 2))
        for m in A['rem']:
            if any(abs((m[0] + m[1]) / 2 - (n[0] + n[1]) / 2) <= 0.6 for n in B['rem']):
                removes[key].append((A['a0'], B['a1'], m[0], m[1]))

def merge(runs):
    runs = sorted(runs); out = []
    for r in runs:
        if out and r[0] <= out[-1][1] + 1 and abs(r[2] - out[-1][2]) <= 0.8: out[-1] = (out[-1][0], max(out[-1][1], r[1]), (out[-1][2] + r[2]) / 2) + tuple(out[-1][3:])
        else: out.append(r)
    return out

log = defaultdict(int); detail = []
# lay the missing paths
for (ri, side), runs in adds.items():
    L = lines[ri]; hw = R[ri][3] / 20; sgn = 1 if side == 'r' else -1
    for a0, a1, c in merge(runs):
        A = np.arange(a0, a1, 0.15); P, N = frame(L, A)
        offs = np.arange(c - PW / 2, c + PW / 2 + 1e-6, 0.12)
        Q = (P[:, None, :] + N[:, None, :] * sgn * offs[None, :, None]).reshape(-1, 2)
        k = plan(Q[:, 0], Q[:, 1]); ok = (k == LAWN) | (k == OTHER)
        Q = Q[ok]
        if len(Q): Q = Q[~on_road(Q[:, 0], Q[:, 1])]
        plan_set(Q[:, 0], Q[:, 1], CONC); log['m laid'] += a1 - a0
        detail.append(dict(road=ri, name=names[R[ri][4]] if 0 <= R[ri][4] < len(names) else '', side=side, what='laid', a=[round(a0), round(a1)], at=round(c - hw, 1)))
# grass over the made-up ones, keeping driveways and front paths that cross them
for (ri, side), runs in removes.items():
    L = lines[ri]; hw = R[ri][3] / 20; sgn = 1 if side == 'r' else -1
    for a0, a1, b0, b1 in sorted(runs):
        A = np.arange(a0, a1, 0.15); P, N = frame(L, A)
        offs = np.arange(b0 - 0.2, b1 + 0.21, 0.12)
        out_lot = plan(*(P + N * sgn * (b1 + 0.9)).T); out_lot2 = plan(*(P + N * sgn * (b1 + 1.6)).T)
        kerbside = plan(*(P + N * sgn * max(hw + 0.3, b0 - 0.8)).T)
        cross = (out_lot == CONC) | (out_lot2 == CONC) | (kerbside == CONC)
        cross = ndi.binary_dilation(cross, iterations=4)          # (0.6 m either side of a driveway)
        Pk, Nk = P[~cross], N[~cross]
        if not len(Pk): continue
        Q = (Pk[:, None, :] + Nk[:, None, :] * sgn * offs[None, :, None]).reshape(-1, 2)
        k = plan(Q[:, 0], Q[:, 1]); Q = Q[k == CONC]
        plan_set(Q[:, 0], Q[:, 1], LAWN); log['m grassed'] += (a1 - a0) * (1 - cross.mean())
        detail.append(dict(road=ri, name=names[R[ri][4]] if 0 <= R[ri][4] < len(names) else '', side=side, what='grassed', a=[round(a0), round(a1)], at=round((b0 + b1) / 2 - hw, 1)))

# ---- town.json footpaths: each side's distance (decimetres, kerb to the path's middle) to match
fp = T.setdefault('footpaths', {})
sides = defaultdict(lambda: {'r': None, 'l': None})
for d in detail:
    if d['what'] == 'laid': sides[d['road']][d['side']] = int(round(d['at'] * 10))
for d in detail:
    if d['what'] == 'grassed' and sides[d['road']][d['side']] is None:
        # only when the whole side is grassed (the stretches cover most of it)
        L = lines[d['road']].length; cov = sum(x['a'][1] - x['a'][0] for x in detail if x['road'] == d['road'] and x['side'] == d['side'] and x['what'] == 'grassed')
        if cov >= 0.6 * (L - 16): sides[d['road']][d['side']] = 0
changed_fp = 0
for ri, s in sides.items():
    old = fp.get(str(ri), [23, 23] if R[ri][0] <= 2 else None)
    if old is None: old = [23, 0] if ri % 2 else [0, 23]
    new = [s['r'] if s['r'] is not None else old[0], s['l'] if s['l'] is not None else old[1]]
    if new != list(old): fp[str(ri)] = new; changed_fp += 1

# ---- save the blocks changed
def encode(K):
    out = np.zeros(K.shape + (3,), np.uint8)
    for ch, kind_ in enumerate((LAWN, ASPH, CONC)):
        m = K == kind_
        inside = ndi.distance_transform_edt(m); outside = ndi.distance_transform_edt(~m)
        dd = np.where(m, (inside - 0.5) * MPP, -(outside - 0.5) * MPP).astype(np.float32)
        dd = ndi.gaussian_filter(dd, 1.4)
        out[..., ch] = np.clip(np.round(128 + dd * 80), 0, 255).astype(np.uint8)
    return out
written = []
for (br, bc), bl in list(blocks.items()):
    if bl is None: continue
    ch = bl[0] != bl[1]
    if not ch.any(): continue
    pad = 64; K = np.full((RES + 2 * pad, RES + 2 * pad), LAWN, np.uint8); K[pad:-pad, pad:-pad] = bl[1]
    for dr in (-1, 0, 1):
        for dc in (-1, 0, 1):
            if dr == dc == 0 or not (0 <= br + dr < 16 and 0 <= bc + dc < 16): continue
            nb = block(br + dr, bc + dc)
            if nb is None: continue
            ys = slice(pad + dr * RES, pad + dr * RES + RES); xs = slice(pad + dc * RES, pad + dc * RES + RES)
            y0, y1 = max(0, ys.start), min(K.shape[0], ys.stop); x0, x1 = max(0, xs.start), min(K.shape[1], xs.stop)
            K[y0:y1, x0:x1] = nb[1][y0 - ys.start:y1 - ys.start, x0 - xs.start:x1 - xs.start]
    F = encode(K)[pad:-pad, pad:-pad]; near = ndi.binary_dilation(ch, iterations=4)
    fn = f'{SURF}/{br}_{bc}.webp'; oldim = np.array(Image.open(fn)); newim = oldim.copy(); newim[near] = F[near]
    written.append(f'{br}_{bc}')
    if WRITE: Image.fromarray(newim).save(fn, lossless=True, method=4)
if WRITE: open(TOWN, 'w', encoding='utf-8').write(json.dumps(T, separators=(',', ':')))
print(json.dumps({'log': {k: round(v) for k, v in log.items()}, 'sides changed in town.json': changed_fp, 'blocks': len(written),
                  'laid': sum(1 for d in detail if d['what'] == 'laid'), 'grassed': sum(1 for d in detail if d['what'] == 'grassed'), 'detail': detail}, indent=0)[:200000])
