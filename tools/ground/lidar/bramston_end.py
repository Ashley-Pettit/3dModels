"""Bramston Street, Tarragindi, ends in a turning circle short of Fernvale Road (the 2019 LiDAR and the aerial photograph show it:
a bank with trees between them); the model had it running on into Fernvale Road as a junction, and 2 m north of where it is.
  python3 bramston_end.py <repo> [--write]
The street now ends at its turning circle (centre 1079, -673.5, about 6.5 m across to its kerb), 8 m wide (it was drawn 10.6 m), on
its real line; the asphalt between it and Fernvale Road is grass."""
import base64, json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from shapely.geometry import LineString, Point
REPO = sys.argv[1]; WRITE = '--write' in sys.argv
sys.path.insert(0, __file__.rsplit('/', 1)[0])
TOWN = f'{REPO}/town3d/moorooka/town.json'; SURF = f'{REPO}/town3d/moorooka/surface'
T = json.loads(open(TOWN, encoding='utf-8').read()); names = T['names']
SX, SZ = T['meta']['size']; RES = 1024; MX, MZ = SX / 16 / RES, SZ / 16 / RES; MPP = (MX + MZ) / 2
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
RI = next(i for i, r in enumerate(T['roads']) if 0 <= r[4] < len(names) and names[r[4]] == 'Bramston Street' and abs(r[5][0] / 10 - 1063.2) < 1)
FV = [i for i, r in enumerate(T['roads']) if 0 <= r[4] < len(names) and names[r[4]] == 'Fernvale Road']
old = np.array(T['roads'][RI][5], float).reshape(-1, 2) / 10; w_old = T['roads'][RI][3] / 10
new = np.array([[1073.0, -675.6], [1100.0, -673.9], [1160.0, -662.0], old[-1]]); W = 8.0
BULB, BR = np.array([1079.0, -673.5]), 6.6
def dist(X, Z, p):
    d = np.full(X.shape, 1e9)
    for a, b in zip(p[:-1], p[1:]):
        e = b - a; L2 = float(e @ e) or 1; t = np.clip(((X - a[0]) * e[0] + (Z - a[1]) * e[1]) / L2, 0, 1)
        d = np.minimum(d, np.hypot(X - a[0] - e[0] * t, Z - a[1] - e[1] * t))
    return d
x0, z0 = min(old[:, 0].min(), new[:, 0].min()) - 25, min(old[:, 1].min(), new[:, 1].min()) - 25
x1, z1 = max(old[:, 0].max(), new[:, 0].max()) + 12, max(old[:, 1].max(), new[:, 1].max()) + 12
c0, c1 = int((x0 + SX / 2) / MX), int((x1 + SX / 2) / MX) + 1; r0, r1 = int((z0 + SZ / 2) / MZ), int((z1 + SZ / 2) / MZ) + 1
rr, cc = np.mgrid[r0:r1, c0:c1]; X = (cc + 0.5) * MX - SX / 2; Z = (rr + 0.5) * MZ - SZ / 2
blocks = {}
def block(br, bc):
    if (br, bc) not in blocks:
        a = np.array(Image.open(f'{SURF}/{br}_{bc}.webp')).astype(np.int16); k = (a.argmax(2) + 1).astype(np.uint8); k[a.max(2) <= 128] = OTHER; blocks[br, bc] = [k, k.copy()]
    return blocks[br, bc]
K = np.zeros(X.shape, np.uint8)
for key in set(zip((rr // RES).ravel().tolist(), (cc // RES).ravel().tolist())):
    m = (rr // RES == key[0]) & (cc // RES == key[1]); K[m] = block(*key)[1][rr[m] % RES, cc[m] % RES]
fern = np.zeros(X.shape, bool)
for j in FV:
    p = np.array(T['roads'][j][5], float).reshape(-1, 2) / 10; fern |= dist(X, Z, p) < T['roads'][j][3] / 20 + 0.6
d_old = dist(X, Z, old); d_new = dist(X, Z, new); bulb = np.hypot(X - BULB[0], Z - BULB[1]) < BR
newroad = (d_new <= W / 2) | bulb
# what the old street and its junction with Fernvale Road covered: its carriageway, and the asphalt within 14 m of its old end
oldarea = (d_old < w_old / 2 + 0.6) | (np.hypot(X - old[0, 0], Z - old[0, 1]) < 14)
gone = (K == ASPH) & oldarea & ~newroad & ~fern
K2 = K.copy(); K2[gone] = LAWN; lay = newroad & (K2 != ASPH) & ~fern; K2[lay] = ASPH
print('asphalt to grass m2', round(gone.sum() * MX * MZ), 'asphalt laid m2', round(lay.sum() * MX * MZ))
for key in set(zip((rr // RES).ravel().tolist(), (cc // RES).ravel().tolist())):
    m = (rr // RES == key[0]) & (cc // RES == key[1]); block(*key)[1][rr[m] % RES, cc[m] % RES] = K2[m]
def encode(Kb):
    out = np.zeros(Kb.shape + (3,), np.uint8)
    for ch, kind_ in enumerate((LAWN, ASPH, CONC)):
        m = Kb == kind_; inside = ndi.distance_transform_edt(m); outside = ndi.distance_transform_edt(~m)
        dd = np.where(m, (inside - 0.5) * MPP, -(outside - 0.5) * MPP).astype(np.float32); dd = ndi.gaussian_filter(dd, 1.4)
        out[..., ch] = np.clip(np.round(128 + dd * 80), 0, 255).astype(np.uint8)
    return out
for (br, bc), bl in list(blocks.items()):
    ch = bl[0] != bl[1]
    if not ch.any(): continue
    pad = 64; Kb = np.full((RES + 2 * pad, RES + 2 * pad), LAWN, np.uint8); Kb[pad:-pad, pad:-pad] = bl[1]
    for dr in (-1, 0, 1):
        for dc in (-1, 0, 1):
            if dr == dc == 0 or not (0 <= br + dr < 16 and 0 <= bc + dc < 16): continue
            nb = block(br + dr, bc + dc)
            ys = slice(pad + dr * RES, pad + dr * RES + RES); xs = slice(pad + dc * RES, pad + dc * RES + RES)
            y0_, y1_ = max(0, ys.start), min(Kb.shape[0], ys.stop); x0_, x1_ = max(0, xs.start), min(Kb.shape[1], xs.stop)
            Kb[y0_:y1_, x0_:x1_] = nb[1][y0_ - ys.start:y1_ - ys.start, x0_ - xs.start:x1_ - xs.start]
    F = encode(Kb)[pad:-pad, pad:-pad]; near = ndi.binary_dilation(ch, iterations=4)
    fn = f'{SURF}/{br}_{bc}.webp'; im = np.array(Image.open(fn)); im[near] = F[near]
    if WRITE: Image.fromarray(im).save(fn, lossless=True, method=4)
    print('block', br, bc, int(ch.sum()))
# parked cars on the old line move with it
A = np.frombuffer(base64.b64decode(T['cars']), dtype='<i2').reshape(-1, 4).copy(); Lo, Ln = LineString(old), LineString(new); moved = 0
for i in range(len(A)):
    q = Point(A[i, 0] / 4, A[i, 1] / 4)
    if Lo.distance(q) > w_old / 2 + 0.6: continue
    t = Lo.project(q) / Lo.length; c = np.array(Ln.interpolate(t * Ln.length).coords[0]); a = np.array(Ln.interpolate(max(0, t * Ln.length - 1)).coords[0]); b = np.array(Ln.interpolate(min(Ln.length, t * Ln.length + 1)).coords[0])
    u = (b - a) / np.hypot(*(b - a)); n = np.array([-u[1], u[0]]); co = np.array(Lo.interpolate(Lo.project(q)).coords[0]); sgn = 1 if (np.array([q.x, q.y]) - co) @ n >= 0 else -1
    p = c + n * sgn * (W / 2 - 1.1); A[i, 0], A[i, 1] = int(round(p[0] * 4)), int(round(p[1] * 4)); moved += 1
print('cars moved', moved)
if WRITE:
    r = T['roads'][RI]; r[3] = int(W * 10); r[5] = [int(round(v * 10)) for v in new.ravel()]
    fp = T.setdefault('footpaths', {}); o = fp.get(str(RI))
    if o: fp[str(RI)] = [o[0] + (13 if o[0] > 0 else 0), o[1] + (13 if o[1] > 0 else 0)]
    T['cars'] = base64.b64encode(A.astype('<i2').tobytes()).decode(); open(TOWN, 'w', encoding='utf-8').write(json.dumps(T, separators=(',', ':')))
