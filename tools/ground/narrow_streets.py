"""Moorooka's half-chain streets: carriageways drawn as wide as (or wider than) their road reserve, so the asphalt ran up to and
under the houses and fences (Ash, 1 December 2026: "There are some fences on roads and buildings too close to roads", then "Keep
adding detail to moorooka following prev rules").

  python3 narrow_streets.py <repo> <parcels.geojson> [--write]

Many of Moorooka's older streets sit in a half-chain reserve: about 10 m from property line to property line, not the usual 20 m.
suburb_streets.py never drew a local street narrower than 7.2 m and the designed square measured some at 10 m, so on those streets the
asphalt took the whole reserve (Hansen Street at 9.8 m in a 10.1 m reserve) or, where the centre line sits off the reserve's middle
(Carson Street, 3 m), ran into the lots. The satellite view and Street View (Hansen, Percy, Carson and Vale Streets) show a carriageway
of about 6 m with a verge of about 2 m each side, some with a footpath.

For each local street (class 2 or 3, not a bridge or tunnel): every 4 m along it, how far the property lots are on each side of its
centre line (the Queensland cadastre; not counting a side whose nearest lot is over 4000 m2, a railway corridor, a park or a school,
nor one where another street comes first). A street is fitted where both sides have lots, the reserve is under 13.5 m, and the asphalt
comes within 1 m of a lot along 60% or more of it:
- width: the reserve less 4 m (a 2 m verge each side), at least 5.2 m; a lane (reserve under 9.5 m) the reserve less 1 m, at least
  3.5 m; never wider than it was;
- centre line: on a half-chain street or a lane (reserve under 11 m), moved to the reserve's middle where it is more than 0.5 m off it (the middle taken over 60 m and smoothed over 40 m, so it bends gently), tapering
  to where it was over 12 m at a junction;
- the ground plan: the asphalt left outside the new carriageway becomes lawn (concrete where the street has a footpath on that side,
  which is also brought in to fit the verge), and the verge the street now covers becomes asphalt; roofs and other streets'
  carriageways are left alone;
- parked cars: moved to 1.1 m in from the new kerb; on a street under 7 m, only one side keeps its cars (the side that had more).
Run again, it finds nothing more to do. Afterwards run off_roads.py for trees and fences the moved streets now reach.
"""
import base64, json, sys
from collections import defaultdict
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from matplotlib.path import Path
from shapely.geometry import LineString, Point, shape
from shapely.strtree import STRtree
from shapely import transform

REPO, PARCELS = sys.argv[1:3]
WRITE = '--write' in sys.argv
TOWN = f'{REPO}/town3d/moorooka/town.json'; SURF = f'{REPO}/town3d/moorooka/surface'
raw = open(TOWN, encoding='utf-8').read(); T = json.loads(raw); names = T['names']
SX, SZ = T['meta']['size']; O = np.array(T['meta']['origin']); MPD = np.array(T['meta']['metresPerDegree']) * [1, -1]
RES = 1024; MX, MZ = SX / 16 / RES, SZ / 16 / RES; MPP = (MX + MZ) / 2
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
STEP, TAPER = 4.0, 12.0

lots = [transform(shape(f['geometry']), lambda c: (c - O) * MPD).buffer(0) for f in json.load(open(PARCELS))['features']
        if f['properties'].get('parcel_typ') == 'Lot Type Parcel']
lt = STRtree(lots)

def pts(r): return np.array(r[5], float).reshape(-1, 2) / 10
lines = [LineString(pts(r)) if len(r[5]) >= 4 else None for r in T['roads']]
lt_roads = STRtree([l if l is not None else LineString([(1e6, 1e6), (1e6 + 1, 1e6)]) for l in lines])
def side_dist(q, n, ri):
    """distance from q along +n to the first property lot (None past 25 m, or where another street's centre line comes first, as
    along a service road beside a main road; 0 if q is in a lot)"""
    if any(lots[j].contains(Point(*q)) for j in lt.query(Point(*q))): return 0.0
    g = LineString([q, q + n * 25]); best = None; big = False
    for j in lt.query(g):
        ii = g.intersection(lots[j])
        if not ii.is_empty:
            d = Point(*q).distance(ii)
            if best is None or d < best: best, big = d, lots[j].area > 4000
    if big: return None             # a railway corridor, a park or a school: not a line of houses to measure the reserve by
    if best is not None:
        for j in lt_roads.query(g):
            if j == ri or lines[j] is None or T['roads'][j][0] > 5: continue
            ii = g.intersection(lines[j])
            if not ii.is_empty and Point(*q).distance(ii) < best: return None
    return best

def connected(ri, q):
    return any(j != ri and lines[j] is not None and lines[j].distance(Point(*q)) < 1.5 for j in lt_roads.query(Point(*q).buffer(2)))

plans = {}
for ri, r in enumerate(T['roads']):
    if r[0] not in (2, 3) or r[2] & 3 or lines[ri] is None: continue
    ls = lines[ri]; L = ls.length; hw = r[3] / 20
    if L < 12: continue
    S = []
    for t in np.arange(STEP / 2, L, STEP):
        q = np.array(ls.interpolate(t).coords[0]); p0 = np.array(ls.interpolate(max(0, t - 2)).coords[0]); p1 = np.array(ls.interpolate(min(L, t + 2)).coords[0])
        u = (p1 - p0) / (np.hypot(*(p1 - p0)) or 1); n = np.array([-u[1], u[0]])
        S.append((t, side_dist(q, n, ri), side_dist(q, -n, ri)))
    good = [(t, a, b) for t, a, b in S if a is not None and b is not None and a > 0.3 and b > 0.3 and a + b < 16]
    if len(good) < 3: continue
    crowd = [g for g in good if hw > min(g[1], g[2]) - 1.0]
    R = float(np.median([a + b for _, a, b in good]))
    if len(crowd) < 0.6 * len(good) or R >= 13.5: continue
    W = max(5.2, R - 4.0) if R >= 9.5 else max(3.5, R - 1.0)
    W = min(W, 2 * hw)
    offs = np.array([(a - b) / 2 for _, a, b in good]); off = float(np.median(offs))
    # moved only on a half-chain street or a lane (the reserve under 11 m: there the street plainly does not fit as drawn), and only
    # where the reserve's middle keeps to one line along it (a park or an odd-shaped lot on one side throws it about)
    shift = abs(off) > 0.5 and R < 11
    if not shift and W > 2 * hw - 0.25: continue
    plans[ri] = dict(name=names[r[4]] if 0 <= r[4] < len(names) else '', w0=2 * hw, W=round(W, 1), R=round(R, 1), off=round(off, 2), good=good, shift=shift)

# the new centre lines
for ri, P in plans.items():
    p = pts(T['roads'][ri])
    if not P['shift']: P['new'] = p; continue
    # every original point, and points between them at most 6 m apart
    q = [p[0]]
    for a, b in zip(p[:-1], p[1:]):
        k = max(1, int(np.ceil(np.hypot(*(b - a)) / 6)))
        q += [a + (b - a) * i / k for i in range(1, k + 1)]
    q = np.array(q); ls = lines[ri]; L = ls.length
    tg = np.array([g[0] for g in P['good']]); og = np.array([(g[1] - g[2]) / 2 for g in P['good']])
    tq = np.array([ls.project(Point(*v)) for v in q])
    # the reserve's middle along the street: a median over 60 m, then smoothed over 40 m, so the street bends gently if at all
    o1 = np.array([float(np.median(og[np.abs(tg - t) < 30])) if (np.abs(tg - t) < 30).any() else P['off'] for t in tq])
    oq = np.array([float(o1[np.abs(tq - t) < 20].mean()) for t in tq])
    c0, c1 = connected(ri, p[0]), connected(ri, p[-1])
    new = []
    for i, v in enumerate(q):
        t = tq[i]; o = oq[i]
        f = 1.0
        if c0: f = min(f, t / TAPER)
        if c1: f = min(f, (L - t) / TAPER)
        a = q[max(0, i - 1)]; b = q[min(len(q) - 1, i + 1)]; u = (b - a) / (np.hypot(*(b - a)) or 1); n = np.array([-u[1], u[0]])
        new.append(v + n * o * max(0.0, f))
    P['new'] = np.array(new)

# which side keeps its footpath, and how far from the kerb (decimetres), in the new verge
fp = T.get('footpaths', {})
for ri, P in plans.items():
    old = fp.get(str(ri))
    if not old: continue
    va = np.median([g[1] for g in P['good']]) - P['off'] * P['shift'] - P['W'] / 2    # +n verge after the change
    vb = np.median([g[2] for g in P['good']]) + P['off'] * P['shift'] - P['W'] / 2
    nv = []
    for v, verge in zip(old, (va, vb)):           # [left of the direction of travel? +n], [-n]: the model's own order
        if v <= 0: nv.append(v); continue
        nv.append(0 if verge < 1.6 else int(round(10 * min(v / 10, max(0.75, verge - 0.75)))))
    P['fp'] = (old, nv)

# ---- the ground plan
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

bb = np.frombuffer(base64.b64decode(T['buildings']), dtype='<i2').astype(float); roofs = []; i = 0
while i < len(bb):
    k = int(bb[i]); p = bb[i + 7:i + 7 + 2 * k].reshape(-1, 2) / 10; i += 7 + 2 * k
    if k >= 3: roofs.append((p.min(0), p.max(0), Path(p)))

def dist_line(X, Z, p, near=False):
    d = np.full(X.shape, 1e9); side = np.zeros(X.shape); cx = np.zeros(X.shape); cz = np.zeros(X.shape)
    for a, b in zip(p[:-1], p[1:]):
        e = b - a; L2 = float(e @ e) or 1
        t = np.clip(((X - a[0]) * e[0] + (Z - a[1]) * e[1]) / L2, 0, 1)
        dx, dz = X - a[0] - e[0] * t, Z - a[1] - e[1] * t; dd = np.hypot(dx, dz)
        m = dd < d; d[m] = dd[m]; side[m] = np.sign(-e[1] * dx + e[0] * dz)[m]     # + on the n = (-e.z, e.x) side
        if near: cx[m] = (a[0] + e[0] * t)[m]; cz[m] = (a[1] + e[1] * t)[m]
    return (d, side, cx, cz) if near else (d, side)

def orig_kind(x, z):
    """what the plan had (before this run) at each point"""
    out = np.full(x.shape, OTHER, np.uint8)
    c = ((x + SX / 2) / MX).astype(int); r = ((z + SZ / 2) / MZ).astype(int)
    for key in set(zip((r // RES).tolist(), (c // RES).tolist())):
        bl = block(*key)
        if bl is None: continue
        m = (r // RES == key[0]) & (c // RES == key[1]); out[m] = bl[0][r[m] % RES, c[m] % RES]
    return out

others = [(j, pts(r), r[3] / 20) for j, r in enumerate(T['roads']) if len(r[5]) >= 4 and r[0] <= 5]
painted = defaultdict(int)
for ri, P in plans.items():
    old, new = pts(T['roads'][ri]), P['new']; w0, W = P['w0'] / 2, P['W'] / 2
    allp = np.vstack([old, new]); x0, z0 = allp.min(0) - 12; x1, z1 = allp.max(0) + 12
    c0, c1 = int((x0 + SX / 2) / MX), int((x1 + SX / 2) / MX) + 1; r0, r1 = int((z0 + SZ / 2) / MZ), int((z1 + SZ / 2) / MZ) + 1
    rr, cc = np.mgrid[r0:r1, c0:c1]; X = (cc + 0.5) * MX - SX / 2; Z = (rr + 0.5) * MZ - SZ / 2
    d_old, _, ox, oz = dist_line(X, Z, old, near=True); d_new, side = dist_line(X, Z, new)
    near = (d_old < w0 + 1.5) | (d_new < W + 4)
    if not near.any(): continue
    prot = np.zeros(X.shape, bool)
    for j, p, h in others:
        if j == ri: continue
        q = plans[j]['new'] if j in plans else p; h = plans[j]['W'] / 2 if j in plans else h
        if q[:, 0].max() < x0 - h or q[:, 0].min() > x1 + h or q[:, 1].max() < z0 - h or q[:, 1].min() > z1 + h: continue
        dd, _ = dist_line(X, Z, q); prot |= dd < h + 0.3
    roof = np.zeros(X.shape, bool); flat = np.c_[X.ravel(), Z.ravel()]
    for lo, hi, path in roofs:
        if hi[0] < x0 or lo[0] > x1 or hi[1] < z0 or lo[1] > z1: continue
        sel = (X >= lo[0]) & (X <= hi[0]) & (Z >= lo[1]) & (Z <= hi[1])
        if sel.any(): roof[sel] |= path.contains_points(flat[sel.ravel()])
    # keep the asphalt in the corners where it meets another street (a kerb's curve, about 3 m), not a sharp wedge of grass
    road = (d_new <= W) | prot
    fillet = ndi.binary_closing(road, structure=ndi.iterate_structure(ndi.generate_binary_structure(2, 1), int(3 / MPP)), border_value=1) & ~road
    # what lies just past the old kerb, square out from the street: paved there (a driveway, a yard, an apron) and the strip it leaves
    # becomes concrete to meet it; grass there, grass
    cand = (d_old < w0 + 0.6) & (d_new > W)
    vx = np.where(d_old > 1e-6, (X - ox) / np.maximum(d_old, 1e-6), 0); vz = np.where(d_old > 1e-6, (Z - oz) / np.maximum(d_old, 1e-6), 0)
    beyond = np.full(X.shape, OTHER, np.uint8)
    if cand.any(): beyond[cand] = orig_kind((ox + vx * (w0 + 0.8))[cand], (oz + vz * (w0 + 0.8))[cand])
    paved = (beyond == ASPH) | (beyond == CONC)
    nfp = P.get('fp', (None, [0, 0]))[1]
    strip = np.zeros(X.shape, bool)
    for k, sgn in ((0, 1), (1, -1)):
        if nfp[k] > 0:
            o = max(0.32, nfp[k] / 10 - 0.65)
            strip |= (side == sgn) & (d_new > W + o) & (d_new < W + o + 1.3)
    for (br, bc) in {(int(a) // RES, int(b) // RES) for a in (r0, r1 - 1) for b in (c0, c1 - 1)} | {(br, bc) for br in range(r0 // RES, (r1 - 1) // RES + 1) for bc in range(c0 // RES, (c1 - 1) // RES + 1)}:
        bl = block(br, bc)
        if bl is None: continue
        ys = slice(max(r0, br * RES), min(r1, (br + 1) * RES)); xs = slice(max(c0, bc * RES), min(c1, (bc + 1) * RES))
        if ys.start >= ys.stop or xs.start >= xs.stop: continue
        sub = (slice(ys.start - r0, ys.stop - r0), slice(xs.start - c0, xs.stop - c0)); K = bl[1][ys.start - br * RES:ys.stop - br * RES, xs.start - bc * RES:xs.stop - bc * RES]
        free = ~prot[sub] & ~roof[sub]
        gone = free & (K == ASPH) & (d_old[sub] < w0 + 0.6) & (d_new[sub] > W) & ~fillet[sub]
        K[gone & (strip[sub] | paved[sub])] = CONC; K[gone & ~strip[sub] & ~paved[sub]] = LAWN; painted['lawn/concrete'] += int(gone.sum())
        lay = free & (d_new[sub] <= W) & (K != ASPH)
        K[lay] = ASPH; painted['asphalt'] += int(lay.sum())
        path = free & strip[sub] & (K == LAWN) & (d_new[sub] < w0 + 3)
        K[path] = CONC; painted['footpath'] += int(path.sum())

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
    F = encode(K)[pad:-pad, pad:-pad]
    near = ndi.binary_dilation(ch, iterations=4)
    fn = f'{SURF}/{br}_{bc}.webp'; oldim = np.array(Image.open(fn)); newim = oldim.copy(); newim[near] = F[near]
    written.append(f'{br}_{bc}')
    if WRITE: Image.fromarray(newim).save(fn, lossless=True, method=4)

# ---- parked cars
A = np.frombuffer(base64.b64decode(T['cars']), dtype='<i2').reshape(-1, 4).copy()
cx, cz = A[:, 0] / 4.0, A[:, 1] / 4.0
def nearest_road(x, z):
    best = (1e9, None, 0, 0)
    for j, p, h in others:
        if j < 0: continue
        for a, b in zip(p[:-1], p[1:]):
            if min(a[0], b[0]) - 20 > x or max(a[0], b[0]) + 20 < x or min(a[1], b[1]) - 20 > z or max(a[1], b[1]) + 20 < z: continue
            e = b - a; L2 = float(e @ e) or 1; t = max(0, min(1, ((x - a[0]) * e[0] + (z - a[1]) * e[1]) / L2)); dd = np.hypot(x - a[0] - e[0] * t, z - a[1] - e[1] * t)
            if dd < best[0]: best = (dd, j, h, 0)
    return best
keep = np.ones(len(A), bool); carlog = defaultdict(int); onrec = defaultdict(lambda: {1: [], -1: []})
for i in range(len(A)):
    d, j, h, _ = nearest_road(cx[i], cz[i])
    if j not in plans or d > h + 0.6: continue
    ls_old = LineString(pts(T['roads'][j])); t = ls_old.project(Point(cx[i], cz[i])); f = t / ls_old.length
    if f < 0.02 or f > 0.98: continue
    q = np.array(ls_old.interpolate(t).coords[0]); a = np.array(ls_old.interpolate(max(0, t - 1)).coords[0]); b = np.array(ls_old.interpolate(min(ls_old.length, t + 1)).coords[0])
    u = (b - a) / (np.hypot(*(b - a)) or 1); n = np.array([-u[1], u[0]]); sgn = 1 if (np.array([cx[i], cz[i]]) - q) @ n >= 0 else -1
    onrec[j][sgn].append((i, f))
for j, sides in onrec.items():
    P = plans[j]; ls_new = LineString(P['new']); W = P['W']
    drop = None
    if W < 7.0 and sides[1] and sides[-1]: drop = 1 if len(sides[1]) < len(sides[-1]) else -1
    for sgn, L in sides.items():
        for i, f in L:
            if sgn == drop: keep[i] = False; carlog['taken off a narrow street'] += 1; continue
            t = f * ls_new.length; q = np.array(ls_new.interpolate(t).coords[0])
            a = np.array(ls_new.interpolate(max(0, t - 1)).coords[0]); b = np.array(ls_new.interpolate(min(ls_new.length, t + 1)).coords[0])
            u = (b - a) / (np.hypot(*(b - a)) or 1); n = np.array([-u[1], u[0]]); c = q + n * sgn * (W / 2 - 1.1)
            A[i, 0], A[i, 1] = int(round(c[0] * 4)), int(round(c[1] * 4)); carlog['moved to the new kerb'] += 1

out = {'streets': [{'road': ri, 'name': P['name'], 'w': [P['w0'], P['W']], 'reserve': P['R'], 'moved': round(P['off'], 1) if P['shift'] else 0,
                    **({'footpaths': P['fp']} if 'fp' in P else {})} for ri, P in sorted(plans.items(), key=lambda kv: kv[1]['name'])],
       'ground_pixels': dict(painted), 'm2': {k: round(v * MX * MZ) for k, v in painted.items()}, 'blocks': written, 'cars': dict(carlog)}
if WRITE:
    for ri, P in plans.items():
        r = T['roads'][ri]; r[3] = int(round(P['W'] * 10)); r[5] = [int(round(v * 10)) for v in P['new'].ravel()]
        if 'fp' in P: fp[str(ri)] = P['fp'][1]
    T['cars'] = base64.b64encode(A[keep].astype('<i2').tobytes()).decode()
    open(TOWN, 'w', encoding='utf-8').write(json.dumps(T, separators=(',', ':')))
print(json.dumps(out, indent=1))
