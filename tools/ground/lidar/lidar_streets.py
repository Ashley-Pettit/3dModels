"""Moorooka's streets drawn wider than they are, brought in to their kerbs as Queensland's 2019 LiDAR has them (Ash, 12 December
2026: "go through the moorooka model and look for errors. Things like roads that don't make sense ... Use lidar for the road").

  python3 lidar_streets.py <repo> <selection.json> [--write]

selection.json comes from road_fit.py: {road index: {"r": metres, "l": metres}}, how far the model's kerb on that side stands past
the real one (the LiDAR's gutter + 0.3 m), where the aerial photograph shows verge (grass, a footpath, a driveway) between the two
along half or more of the street. Sides are as the model has them: "r" is +n, n = (-dz, dx) along the street's points.

For each street (class 2 or 3, two-way):
- width: less the two sides' amounts; centre line: moved towards the side that keeps its kerb by half the difference, tapering to
  where it was over 12 m at a junction, so the streets still meet;
- the ground plan: the asphalt left outside the new carriageway becomes lawn, or concrete where a driveway or footpath runs into it
  (what lies just past the old kerb, square out from the street), as narrow_streets.py does; roofs and other streets are left alone;
- the footpath's distance from the kerb (town.json footpaths) grows by the same amount, so the path stays where it is;
- parked cars on the strip that is now verge move in to 1.1 m from the new kerb; on a street under 7 m only one side keeps its cars;
- kerbOff (kerb points the model leaves out because there is asphalt behind them): cells on the new kerb lines are checked again.
Run again, it finds nothing more to do (road_fit.py then finds the kerbs within 1.2 m).
"""
import base64, json, sys
from collections import defaultdict
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from matplotlib.path import Path
from shapely.geometry import LineString, Point

REPO, SEL = sys.argv[1:3]
WRITE = '--write' in sys.argv
TOWN = f'{REPO}/town3d/moorooka/town.json'; SURF = f'{REPO}/town3d/moorooka/surface'
T = json.loads(open(TOWN, encoding='utf-8').read()); names = T['names']
SX, SZ = T['meta']['size']; RES = 1024; MX, MZ = SX / 16 / RES, SZ / 16 / RES; MPP = (MX + MZ) / 2
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
TAPER = 12.0
sel = {int(k): v for k, v in json.load(open(SEL)).items()}

def pts(r): return np.array(r[5], float).reshape(-1, 2) / 10
lines = [LineString(pts(r)) if len(r[5]) >= 4 else None for r in T['roads']]
def connected(ri, q):
    return any(j != ri and lines[j] is not None and lines[j].distance(Point(*q)) < 1.5 for j in range(len(lines)) if lines[j] is not None and abs(lines[j].bounds[0] - q[0]) < 400)

plans = {}
for ri, d in sel.items():
    r = T['roads'][ri]
    if r[0] not in (2, 3) or r[2] & 7 or lines[ri] is None: continue
    w = r[3] / 10; dR, dL = float(d.get('r', 0)), float(d.get('l', 0))
    W = round(w - dR - dL, 1)
    if W < 5.0: dR, dL = dR * (w - 5.0) / (dR + dL), dL * (w - 5.0) / (dR + dL); W = 5.0
    c = (dL - dR) / 2
    p = pts(r); q = [p[0]]
    for a, b in zip(p[:-1], p[1:]):
        k = max(1, int(np.ceil(np.hypot(*(b - a)) / 6)))
        q += [a + (b - a) * i / k for i in range(1, k + 1)]
    q = np.array(q); ls = lines[ri]; L = ls.length; tq = np.array([ls.project(Point(*v)) for v in q])
    c0, c1 = connected(ri, p[0]), connected(ri, p[-1])
    new = []
    for i, v in enumerate(q):
        t = tq[i]; f = 1.0
        if c0: f = min(f, t / TAPER)
        if c1: f = min(f, (L - t) / TAPER)
        a = q[max(0, i - 1)]; b = q[min(len(q) - 1, i + 1)]; u = (b - a) / (np.hypot(*(b - a)) or 1); n = np.array([-u[1], u[0]])
        new.append(v + n * c * max(0.0, f))
    plans[ri] = dict(name=names[r[4]] if 0 <= r[4] < len(names) else '', w0=w, W=W, dR=round(dR, 2), dL=round(dL, 2), c=round(c, 2), new=np.array(new))

# footpaths: keep them where they are (their distance is from the kerb)
fp = T.get('footpaths', {})
for ri, P in plans.items():
    old = fp.get(str(ri))
    if not old: continue
    nv = [old[0] + int(round(P['dR'] * 10)) if old[0] > 0 else old[0], old[1] + int(round(P['dL'] * 10)) if old[1] > 0 else old[1]]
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
        m = dd < d; d[m] = dd[m]; side[m] = np.sign(-e[1] * dx + e[0] * dz)[m]
        if near: cx[m] = (a[0] + e[0] * t)[m]; cz[m] = (a[1] + e[1] * t)[m]
    return (d, side, cx, cz) if near else (d, side)
def orig_kind(x, z):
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
    prot = np.zeros(X.shape, bool)
    for j, p, h in others:
        if j == ri: continue
        q = plans[j]['new'] if j in plans else p; h = plans[j]['W'] / 2 if j in plans else h
        if q[:, 0].max() < x0 - h or q[:, 0].min() > x1 + h or q[:, 1].max() < z0 - h or q[:, 1].min() > z1 + h: continue
        dd, _ = dist_line(X, Z, q); prot |= dd < h + 0.3
    roof = np.zeros(X.shape, bool); flat = np.c_[X.ravel(), Z.ravel()]
    for lo, hi, path in roofs:
        if hi[0] < x0 or lo[0] > x1 or hi[1] < z0 or lo[1] > z1: continue
        sel_ = (X >= lo[0]) & (X <= hi[0]) & (Z >= lo[1]) & (Z <= hi[1])
        if sel_.any(): roof[sel_] |= path.contains_points(flat[sel_.ravel()])
    road = (d_new <= W) | prot
    fillet = ndi.binary_closing(road, structure=ndi.iterate_structure(ndi.generate_binary_structure(2, 1), int(3 / MPP)), border_value=1) & ~road
    cand = (d_old < w0 + 0.6) & (d_new > W)
    vx = np.where(d_old > 1e-6, (X - ox) / np.maximum(d_old, 1e-6), 0); vz = np.where(d_old > 1e-6, (Z - oz) / np.maximum(d_old, 1e-6), 0)
    beyond = np.full(X.shape, OTHER, np.uint8)
    if cand.any(): beyond[cand] = orig_kind((ox + vx * (w0 + 0.8))[cand], (oz + vz * (w0 + 0.8))[cand])
    paved = (beyond == CONC)
    for (br, bc) in {(br, bc) for br in range(r0 // RES, (r1 - 1) // RES + 1) for bc in range(c0 // RES, (c1 - 1) // RES + 1)}:
        bl = block(br, bc)
        if bl is None: continue
        ys = slice(max(r0, br * RES), min(r1, (br + 1) * RES)); xs = slice(max(c0, bc * RES), min(c1, (bc + 1) * RES))
        if ys.start >= ys.stop or xs.start >= xs.stop: continue
        sub = (slice(ys.start - r0, ys.stop - r0), slice(xs.start - c0, xs.stop - c0)); K = bl[1][ys.start - br * RES:ys.stop - br * RES, xs.start - bc * RES:xs.stop - bc * RES]
        free = ~prot[sub] & ~roof[sub]
        gone = free & (K == ASPH) & (d_old[sub] < w0 + 0.6) & (d_new[sub] > W) & ~fillet[sub]
        K[gone & paved[sub]] = CONC; K[gone & ~paved[sub]] = LAWN; painted['asphalt to lawn/concrete'] += int(gone.sum())
        lay = free & (d_new[sub] <= W) & (K != ASPH)
        K[lay] = ASPH; painted['asphalt laid'] += int(lay.sum())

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
keep = np.ones(len(A), bool); carlog = defaultdict(int)
for ri, P in plans.items():
    ls_old = lines[ri]; ls_new = LineString(P['new']); W = P['W']; w0 = P['w0']
    bx = ls_old.bounds; m = (cx > bx[0] - 8) & (cx < bx[2] + 8) & (cz > bx[1] - 8) & (cz < bx[3] + 8)
    onside = {1: [], -1: []}
    for i in np.where(m)[0]:
        q = Point(cx[i], cz[i]); d = ls_old.distance(q)
        if d > w0 / 2 + 0.6: continue
        t = ls_old.project(q); f = t / ls_old.length
        if f < 0.02 or f > 0.98: continue
        a = np.array(ls_old.interpolate(max(0, t - 1)).coords[0]); b = np.array(ls_old.interpolate(min(ls_old.length, t + 1)).coords[0]); c = np.array(ls_old.interpolate(t).coords[0])
        u = (b - a) / (np.hypot(*(b - a)) or 1); n = np.array([-u[1], u[0]]); sgn = 1 if (np.array([cx[i], cz[i]]) - c) @ n >= 0 else -1
        # nearest other street closer? then it isn't this street's car
        onside[sgn].append((i, f))
    drop = None
    if W < 7.0 and onside[1] and onside[-1]: drop = 1 if len(onside[1]) < len(onside[-1]) else -1
    for sgn, Lc in onside.items():
        moved_side = (P['dR'] > 0.05) if sgn > 0 else (P['dL'] > 0.05)
        for i, f in Lc:
            if sgn == drop: keep[i] = False; carlog['taken off a narrow street'] += 1; continue
            if not moved_side and abs(P['c']) < 0.05: continue
            t = f * ls_new.length; q = np.array(ls_new.interpolate(t).coords[0])
            a = np.array(ls_new.interpolate(max(0, t - 1)).coords[0]); b = np.array(ls_new.interpolate(min(ls_new.length, t + 1)).coords[0])
            u = (b - a) / (np.hypot(*(b - a)) or 1); n = np.array([-u[1], u[0]]); c = q + n * sgn * (W / 2 - 1.1)
            A[i, 0], A[i, 1] = int(round(c[0] * 4)), int(round(c[1] * 4)); carlog['moved to the new kerb'] += 1

# ---- kerbOff: the cells along the new kerbs, checked again (a kerb is left out where there is asphalt 0.85 and 1.45 m behind it)
ko = np.frombuffer(base64.b64decode(T['kerbOff']), dtype='<i2').reshape(-1, 2).astype(int)
koset = set(map(tuple, ko.tolist())); added = removed = 0
def kind_after(x, z):
    out = np.full(len(x), OTHER, np.uint8); c = ((x + SX / 2) / MX).astype(int); r = ((z + SZ / 2) / MZ).astype(int)
    for key in set(zip((r // RES).tolist(), (c // RES).tolist())):
        bl = block(*key)
        if bl is None: continue
        m = (r // RES == key[0]) & (c // RES == key[1]); out[m] = bl[1][r[m] % RES, c[m] % RES]
    return out
for ri, P in plans.items():
    ls = LineString(P['new']); W = P['W']
    for t in np.arange(0.5, ls.length, 0.5):
        q = np.array(ls.interpolate(t).coords[0]); a = np.array(ls.interpolate(max(0, t - 1)).coords[0]); b = np.array(ls.interpolate(min(ls.length, t + 1)).coords[0])
        u = (b - a) / (np.hypot(*(b - a)) or 1); n = np.array([-u[1], u[0]])
        for sgn in (1, -1):
            k = q + n * sgn * W / 2; b1 = q + n * sgn * (W / 2 + 0.85); b2 = q + n * sgn * (W / 2 + 1.45)
            kk = kind_after(np.array([b1[0], b2[0]]), np.array([b1[1], b2[1]]))
            cell = (int(np.floor(k[0])), int(np.floor(k[1])))
            inroad = kk[0] == ASPH and kk[1] == ASPH
            if inroad and cell not in koset: koset.add(cell); added += 1
            if not inroad and cell in koset: koset.discard(cell); removed += 1

out = {'streets': [{'road': ri, 'name': P['name'], 'w': [P['w0'], P['W']], 'in': {'r': P['dR'], 'l': P['dL']}, 'centre': P['c'],
                    **({'footpaths': P['fp']} if 'fp' in P else {})} for ri, P in sorted(plans.items(), key=lambda kv: kv[1]['name'])],
       'm2': {k: round(v * MX * MZ) for k, v in painted.items()}, 'blocks': written, 'cars': dict(carlog), 'kerbOff': {'added': added, 'removed': removed}}
if WRITE:
    for ri, P in plans.items():
        r = T['roads'][ri]; r[3] = int(round(P['W'] * 10)); r[5] = [int(round(v * 10)) for v in P['new'].ravel()]
        if 'fp' in P: fp[str(ri)] = P['fp'][1]
    T['cars'] = base64.b64encode(A[keep].astype('<i2').tobytes()).decode()
    T['kerbOff'] = base64.b64encode(np.array(sorted(koset), dtype='<i2').ravel().tobytes()).decode()
    open(TOWN, 'w', encoding='utf-8').write(json.dumps(T, separators=(',', ':')))
print(json.dumps(out, indent=1))
