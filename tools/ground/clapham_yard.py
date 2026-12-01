"""The Clapham rail yard and Chale Street, from the satellite (Ash, 1 December 2026: "Keep adding detail to moorooka following prev
rules"; the yard was left as grass in the 30 November notes).

  python3 clapham_yard.py <repo> [--write]

The ground between Fairfield Road and the Gold Coast line at Yeerongpilly was lawn in the model. The satellite (Google Maps, 2026) shows
QR's Clapham Yard: an old building's concrete slab where trucks and caravans park, a fenced grass paddock south of it, the yard's gravel
east of Chale Street up to the tracks with a heap of dark ballast, and Chale Street itself: from where the model's street stopped,
south past the yard to a T, and west along the flour mill's north wall to Fairfield Road's median break. The shapes below were taken
off a 19z satellite view located by a pin dropped at a model point (-1290, -180), at 0.345 m a pixel, and are in model metres.

- concrete: the slab and the parking beside it, and the yard east of Chale Street and south of the T past the mill, to 2.5 m short
  of the westmost track;
- asphalt: Chale Street (6.5 m) and the yard's own drive from the slab down to Chale Street (7 m), and the ballast heap;
- lawn left as it is: the paddock, the trees by the ballast heap;
- town.json: Chale Street runs on from where it stopped to the T, and a new street (also Chale Street) goes west from the T to
  Fairfield Road, with no footpath (an industrial yard).
Roofs and other streets are left alone. Run once.
"""
import base64, json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from matplotlib.path import Path

REPO = sys.argv[1]; WRITE = '--write' in sys.argv
TOWN = f'{REPO}/town3d/moorooka/town.json'; SURF = f'{REPO}/town3d/moorooka/surface'
T = json.loads(open(TOWN, encoding='utf-8').read()); SX, SZ = T['meta']['size']
RES = 1024; MX, MZ = SX / 16 / RES, SZ / 16 / RES; MPP = (MX + MZ) / 2
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
px = lambda x, y: (-1290 + (x - 398) * 0.345, -180 + (y - 300) * 0.345)      # the satellite view's pixels, in model metres

SLAB = [px(*p) for p in [(205, 10), (395, 10), (395, 275), (330, 275), (285, 255), (190, 245), (185, 60)]]
YARD = [px(*p) for p in [(455, 0), (640, 0), (645, 420), (500, 430), (480, 320), (460, 150)]]
YARD2 = [px(470, 430), (-1205, -120), (-1205, 80), (-1290, 80), (-1290, -110), px(400, 470)]   # south of the T, past the mill, to the tracks
HEAP = [px(*p) for p in [(548, 85), (605, 70), (612, 245), (560, 250)]]
TREES = [px(*p) for p in [(550, 265), (615, 265), (615, 330), (550, 330)]]
DRIVE = [px(*p) for p in [(293, 260), (330, 350), (365, 430)]]
CHALE_ON = [px(*p) for p in [(425, 50), (440, 150), (455, 230), (470, 320), (480, 400), (472, 440)]]
CHALE_WEST = [CHALE_ON[-1]] + [px(*p) for p in [(400, 446), (300, 443), (185, 443)]] + [(-1378.8, -132.7)]

names = T['names']; chale = names.index('Chale Street')
r251 = next(i for i, r in enumerate(T['roads']) if r[4] == chale)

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

def dist_line(X, Z, p):
    p = np.asarray(p, float); d = np.full(X.shape, 1e9)
    for a, b in zip(p[:-1], p[1:]):
        e = b - a; L2 = float(e @ e) or 1; t = np.clip(((X - a[0]) * e[0] + (Z - a[1]) * e[1]) / L2, 0, 1)
        d = np.minimum(d, np.hypot(X - a[0] - e[0] * t, Z - a[1] - e[1] * t))
    return d

allp = np.array(SLAB + YARD + YARD2 + CHALE_WEST + CHALE_ON + [tuple(np.array(T['roads'][r251][5][-2:]) / 10)])
x0, z0 = allp.min(0) - 10; x1, z1 = allp.max(0) + 10
c0, c1 = int((x0 + SX / 2) / MX), int((x1 + SX / 2) / MX) + 1; r0, r1 = int((z0 + SZ / 2) / MZ), int((z1 + SZ / 2) / MZ) + 1
rr, cc = np.mgrid[r0:r1, c0:c1]; X = (cc + 0.5) * MX - SX / 2; Z = (rr + 0.5) * MZ - SZ / 2; flat = np.c_[X.ravel(), Z.ravel()]
inside = lambda poly: Path(poly).contains_points(flat).reshape(X.shape)
roof = np.zeros(X.shape, bool)
for lo, hi, path in roofs:
    if hi[0] < x0 or lo[0] > x1 or hi[1] < z0 or lo[1] > z1: continue
    sel = (X >= lo[0]) & (X <= hi[0]) & (Z >= lo[1]) & (Z <= hi[1])
    if sel.any(): roof[sel] |= path.contains_points(flat[sel.ravel()])
other = np.zeros(X.shape, bool)
for r in T['roads']:
    p = np.array(r[5], float).reshape(-1, 2) / 10
    if len(p) < 2 or p[:, 0].max() < x0 - 10 or p[:, 0].min() > x1 + 10 or p[:, 1].max() < z0 - 10 or p[:, 1].min() > z1 + 10: continue
    other |= dist_line(X, Z, p) < r[3] / 20 + 0.3
end = list(np.array(T['roads'][r251][5][-2:], float) / 10)
road = (dist_line(X, Z, [end] + CHALE_ON) < 3.25) | (dist_line(X, Z, CHALE_WEST) < 3.25) | (dist_line(X, Z, DRIVE) < 3.5)
want = np.zeros(X.shape, np.uint8)
# the gravel stops 2.5 m short of the westmost track (the ballast and the tracks are drawn by the model)
from shapely.geometry import LineString as _LS
zs = np.arange(z0 - 10, z1 + 10, 5.0); west = []
for zz in zs:
    xs = []
    for r in T['rails']:
        p = np.array(r[1], float).reshape(-1, 2) / 10
        if len(p) < 2: continue
        ii = _LS(p).intersection(_LS([(x0 - 50, zz), (x1 + 200, zz)]))
        if not ii.is_empty: xs += [g.x for g in getattr(ii, 'geoms', [ii]) if g.x > -1260]
    west.append(min(xs) if xs else x1 + 100)
railw = np.interp(Z, zs, np.array(west))
want[(inside(SLAB) | inside(YARD) | inside(YARD2)) & (X < railw - 2.5)] = CONC
want[inside(TREES)] = 0
want[inside(HEAP) | road] = ASPH
want[roof | (other & ~road)] = 0

count = {}
for br in range(r0 // RES, (r1 - 1) // RES + 1):
    for bc in range(c0 // RES, (c1 - 1) // RES + 1):
        bl = block(br, bc)
        if bl is None: continue
        ys = slice(max(r0, br * RES), min(r1, (br + 1) * RES)); xs = slice(max(c0, bc * RES), min(c1, (bc + 1) * RES))
        sub = (slice(ys.start - r0, ys.stop - r0), slice(xs.start - c0, xs.stop - c0))
        K = bl[1][ys.start - br * RES:ys.stop - br * RES, xs.start - bc * RES:xs.stop - bc * RES]; W = want[sub]
        for kind_, nm in ((CONC, 'concrete'), (ASPH, 'asphalt')):
            m = (W == kind_) & (K != kind_); K[m] = kind_; count[nm] = count.get(nm, 0) + int(m.sum())

def encode(K):
    out = np.zeros(K.shape + (3,), np.uint8)
    for ch, kind_ in enumerate((LAWN, ASPH, CONC)):
        m = K == kind_
        inside_ = ndi.distance_transform_edt(m); outside = ndi.distance_transform_edt(~m)
        dd = np.where(m, (inside_ - 0.5) * MPP, -(outside - 0.5) * MPP).astype(np.float32)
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
            y0, y1 = max(0, ys.start), min(K.shape[0], ys.stop); xa, xb = max(0, xs.start), min(K.shape[1], xs.stop)
            K[y0:y1, xa:xb] = nb[1][y0 - ys.start:y1 - ys.start, xa - xs.start:xb - xs.start]
    F = encode(K)[pad:-pad, pad:-pad]
    near = ndi.binary_dilation(ch, iterations=4)
    fn = f'{SURF}/{br}_{bc}.webp'; old = np.array(Image.open(fn)); new = old.copy(); new[near] = F[near]
    written.append(f'{br}_{bc}')
    if WRITE: Image.fromarray(new).save(fn, lossless=True, method=4)

dm = lambda pts: [int(round(v * 10)) for p in pts for v in p]
if WRITE:
    T['roads'][r251][5] += dm(CHALE_ON)
    T['roads'].append([3, 0, 0, 65, chale, dm(CHALE_WEST)])
    T.setdefault('footpaths', {})[str(len(T['roads']) - 1)] = [-10, -10]
    T['footpaths'][str(r251)] = T['footpaths'].get(str(r251), [-10, -10])
    open(TOWN, 'w', encoding='utf-8').write(json.dumps(T, separators=(',', ':')))
print(json.dumps({'m2': {k: round(v * MX * MZ) for k, v in count.items()}, 'blocks': written,
                  'chale on': [[round(a, 1), round(b, 1)] for a, b in CHALE_ON], 'chale west': [[round(a, 1), round(b, 1)] for a, b in CHALE_WEST]}))
