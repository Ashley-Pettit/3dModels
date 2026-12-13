"""Moorooka: street ends that ran into buildings, Jaybel Street past its turning loop, and a park service road that isn't there.
  python3 road_ends.py <repo> [--write]

Found by sweeping the town data (12 December 2026): a dead-end street's rounded end that runs into a building, checked on the
aerial photograph and the 2019 LiDAR.
- Six dead ends came 1 to 6 m into the building at their end (Playfair Street's into the garage at its turning circle, Tees
  Street's into the townhouses, a lane off Somerset Street into the last house): each end comes back along the street until its
  rounded end clears the building by 0.5 m. The ground plan is left as it is (the asphalt they ran over is the turning area or the
  driveway, in the photo).
- Jaybel Street, Salisbury, ends in a turning loop round a grass island (the photo and the LiDAR); the model ran it 26 m on, through
  the car park south of the loop and 5 m into the factory there. It now ends at the island's south tip. The car park keeps its
  asphalt; the parked cars that stood along the street's old line there are gone.
- The unnamed service road from Beaudesert Road across the park at -300, 260 (a sports ground) ran 40 m over the grass and
  through the club's shed. The photo and the LiDAR show grass, no road. It is a 6 m driveway off Beaudesert Road now, and the rest
  of its asphalt in the ground plan is grass again (not under the shed)."""
import base64, json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
REPO = sys.argv[1]; WRITE = '--write' in sys.argv
TOWN = f'{REPO}/town3d/moorooka/town.json'; SURF = f'{REPO}/town3d/moorooka/surface'
T = json.loads(open(TOWN, encoding='utf-8').read()); names = T['names']
SX, SZ = T['meta']['size']; RES = 1024; MX, MZ = SX / 16 / RES, SZ / 16 / RES; MPP = (MX + MZ) / 2
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
def pts(ri): return np.array(T['roads'][ri][5], float).reshape(-1, 2) / 10
def name(ri): r = T['roads'][ri]; return names[r[4]] if 0 <= r[4] < len(names) else '(unnamed)'
def check(ri, nm, end):
    p = pts(ri); assert name(ri) == nm, (ri, name(ri), nm)
    return p
# road, its name (a check), which end, how far back (m): from the sweep's rounded-end test against the buildings
PULL = [(42, 'Dexter Street', -1, 2.0), (50, 'Abel Street', -1, 1.5), (508, 'Somerset Street', -1, 1.0), (805, '(unnamed)', -1, 2.5),
        (1051, 'Playfair Street', -1, 6.0), (1339, 'Tees Street', 0, 3.5)]
plans = {}
for ri, nm, end, back in PULL:
    p = check(ri, nm, end).copy(); e = p[end]; nb = p[1] if end == 0 else p[-2]; L = float(np.hypot(*(e - nb)))
    assert back < L - 1, (ri, back, L)
    p[end] = e - (e - nb) / L * back; plans[ri] = dict(name=nm, old=pts(ri), new=p, why=f'end {back} m back, clear of the building')
# Jaybel Street: to the grass island's south tip in its turning loop
p = check(948, 'Jaybel Street', -1).copy(); assert np.allclose(p[-1], [1154.1, 1136.1]); p[-1] = [1158.7, 1110.0]
plans[948] = dict(name='Jaybel Street', old=pts(948), new=p, why='ends at its turning loop')
# the park's service road: a 6 m driveway off Beaudesert Road
p = check(1288, '(unnamed)', -1).copy(); assert np.allclose(p[0], [-325.5, 243.6]); u = (p[1] - p[0]) / np.hypot(*(p[1] - p[0])); p[1] = p[0] + u * 6.0
plans[1288] = dict(name='(service road in the park)', old=pts(1288), new=p, why='a 6 m driveway; the rest is grass')
# ---- buildings (the shed keeps the plan under it)
bb = np.frombuffer(base64.b64decode(T['buildings']), '<i2').astype(np.int64); B = []; i = 0
while i < len(bb):
    k = int(bb[i]); q = bb[i + 7:i + 7 + 2 * k].reshape(-1, 2) / 10; i += 7 + 2 * k
    if k >= 3: B.append(q)
def in_poly(P, X, Z):
    c = np.zeros(X.shape, bool)
    for a, b in zip(P, np.roll(P, -1, axis=0)):
        m = (a[1] > Z) != (b[1] > Z); xs = (b[0] - a[0]) * (Z - a[1]) / ((b[1] - a[1]) or 1e-9) + a[0]; c ^= m & (X < xs)
    return c
def dist(X, Z, p):
    d = np.full(X.shape, 1e9)
    for a, b in zip(p[:-1], p[1:]):
        e = b - a; L2 = float(e @ e) or 1; t = np.clip(((X - a[0]) * e[0] + (Z - a[1]) * e[1]) / L2, 0, 1)
        d = np.minimum(d, np.hypot(X - a[0] - e[0] * t, Z - a[1] - e[1] * t))
    return d
blocks = {}
def block(br, bc):
    if not (0 <= br < 16 and 0 <= bc < 16): return None
    if (br, bc) not in blocks:
        a = np.array(Image.open(f'{SURF}/{br}_{bc}.webp')).astype(np.int16); k = (a.argmax(2) + 1).astype(np.uint8); k[a.max(2) <= 128] = OTHER; blocks[br, bc] = [k, k.copy()]
    return blocks[br, bc]
# ---- the park road's asphalt past its driveway: grass, except under the shed
old, new = plans[1288]['old'], plans[1288]['new']; W = T['roads'][1288][3] / 10
x0, z0 = old[:, 0].min() - 8, old[:, 1].min() - 8; x1, z1 = old[:, 0].max() + 8, old[:, 1].max() + 8
c0, c1 = int((x0 + SX / 2) / MX), int((x1 + SX / 2) / MX) + 1; r0, r1 = int((z0 + SZ / 2) / MZ), int((z1 + SZ / 2) / MZ) + 1
rr, cc = np.mgrid[r0:r1, c0:c1]; X = (cc + 0.5) * MX - SX / 2; Z = (rr + 0.5) * MZ - SZ / 2
K = np.zeros(X.shape, np.uint8)
for key in set(zip((rr // RES).ravel().tolist(), (cc // RES).ravel().tolist())):
    m = (rr // RES == key[0]) & (cc // RES == key[1]); K[m] = block(*key)[1][rr[m] % RES, cc[m] % RES]
corridor = dist(X, Z, old) < W / 2 + 0.6; keep = dist(X, Z, new) < W / 2 + 0.3
shed = np.zeros(X.shape, bool)
for P in B:
    if P[:, 0].max() < x0 or P[:, 0].min() > x1 or P[:, 1].max() < z0 or P[:, 1].min() > z1: continue
    shed |= in_poly(P, X, Z)
beaud = np.zeros(X.shape, bool)
for j, r in enumerate(T['roads']):
    if j != 1288 and r[0] <= 4 and names[r[4]] == 'Beaudesert Road':
        q = np.array(r[5], float).reshape(-1, 2) / 10
        if np.hypot(q[:, 0] - old[0, 0], q[:, 1] - old[0, 1]).min() < 200: beaud |= dist(X, Z, q) < r[3] / 20 + 3.5
gone = (K == ASPH) & corridor & ~keep & ~shed & ~beaud
K2 = K.copy(); K2[gone] = LAWN
print('park road: asphalt to grass m2', round(gone.sum() * MX * MZ))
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
            if dr == dc == 0: continue
            nb = block(br + dr, bc + dc)
            if nb is None: continue
            ys = slice(pad + dr * RES, pad + dr * RES + RES); xs = slice(pad + dc * RES, pad + dc * RES + RES)
            y0_, y1_ = max(0, ys.start), min(Kb.shape[0], ys.stop); x0_, x1_ = max(0, xs.start), min(Kb.shape[1], xs.stop)
            Kb[y0_:y1_, x0_:x1_] = nb[1][y0_ - ys.start:y1_ - ys.start, x0_ - xs.start:x1_ - xs.start]
    F = encode(Kb)[pad:-pad, pad:-pad]; near = ndi.binary_dilation(ch, iterations=4)
    fn = f'{SURF}/{br}_{bc}.webp'; im = np.array(Image.open(fn)); im[near] = F[near]
    if WRITE: Image.fromarray(im).save(fn, lossless=True, method=4)
    print('block', br, bc, int(ch.sum()))
# ---- parked cars on what's gone of each street (its old line, not its new one)
A = np.frombuffer(base64.b64decode(T['cars']), dtype='<i2').reshape(-1, 4).copy(); keepcar = np.ones(len(A), bool); log = {}
for ri, P in plans.items():
    w = T['roads'][ri][3] / 10; cx, cz = A[:, 0] / 4, A[:, 1] / 4
    on_old = dist(cx, cz, P['old']) < w / 2 + 0.6; on_new = dist(cx, cz, P['new']) < w / 2 + 0.6
    gone_c = on_old & ~on_new; keepcar &= ~gone_c; log[P['name']] = int(gone_c.sum())
print('cars taken away', log)
for ri, P in plans.items(): print(ri, P['name'], P['why'], np.round(P['old'][[0, -1]], 1).tolist(), '->', np.round(P['new'][[0, -1]], 1).tolist())
if WRITE:
    for ri, P in plans.items(): T['roads'][ri][5] = [int(round(v * 10)) for v in P['new'].ravel()]
    T['cars'] = base64.b64encode(A[keepcar].astype('<i2').tobytes()).decode()
    open(TOWN, 'w', encoding='utf-8').write(json.dumps(T, separators=(',', ':')))
