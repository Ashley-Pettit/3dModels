"""Moorooka: pools the photo has and the model hadn't, and one that wasn't a pool.
  python3 pools_more.py <repo> [--write]

Pools are the one thing on Moorooka's ground read off the aerial photograph (see the README). The first pass found 336. A sweep of
Queensland's latest aerial photo (12 December 2026) for pool water, two colour rules (the blue and the pale turquoise), found 205
blobs of 6 to 160 m2 more than 4 m from any of the model's pools; each was checked by eye: 120 are pools, 91 of them inside the model (blue tarps, shade sails,
blue roofs and sports courts left out). Each was then measured on the photo at 0.1 m (grown out from the water it was found by, over
the same colour, to its edges) to its length, width and angle; an oval, kidney or freeform one (it fills under 80% of its box) is
a rounded pool. The model's pools with no water found near them were checked too: all but one are there (in shade, or a paler blue);
that one, in a wrecking yard on Station Road, is a blue tarp.
Each new pool goes in yards.bin with the others (kind 1, or 2 rounded) and gets the 0.8 m concrete surround the first ones have,
where the ground plan is lawn. Yard things (clothes lines, sheds, trampolines and the like) placed by rule where a pool is, 1 m
round it, are taken out, and trees standing in one. The detail pictures are repainted afterwards (ground_sync.py)."""
import base64, json, math, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
REPO = sys.argv[1]; WRITE = '--write' in sys.argv
TOWN = f'{REPO}/town3d/moorooka/town.json'; YARDS = f'{REPO}/town3d/moorooka/yards.bin'; SURF = f'{REPO}/town3d/moorooka/surface'
T = json.load(open(TOWN)); SX, SZ = T['meta']['size']; RES = 1024; MX, MZ = SX / 16 / RES, SZ / 16 / RES
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
# x, z (model metres), length, width (m), angle (degrees, of the length from +x towards +z), kind (1 a pool, 2 a rounded one)
POOLS = [
    (-1228.87, -1478.29, 7.09, 3.84, 28.7, 2), (770.03, -1621.2, 7.49, 3.25, 104.0, 1), (822.64, -1587.08, 9.83, 5.47, 164.3, 2), (1100.85, -1461.0, 8.5, 4.87, 102.1, 2), (-566.65, -1421.74, 8.97, 5.55, 4.6, 2),
    (-468.78, -1358.89, 7.96, 3.13, 14.0, 1), (792.52, -1374.91, 7.84, 3.9, 21.8, 1), (-846.61, -1171.0, 8.67, 6.05, 9.2, 2), (-480.43, -1214.62, 7.15, 5.0, 9.5, 1), (-468.52, -1132.29, 8.55, 3.86, 11.3, 1),
    (-447.35, -1231.26, 6.49, 3.44, 99.5, 1), (286.35, -957.25, 7.01, 3.65, 25.6, 2), (1447.28, -976.87, 6.72, 3.95, 104.7, 1), (-402.01, -675.09, 8.43, 4.52, 114.0, 2), (355.12, -661.97, 6.77, 3.15, 15.2, 2),
    (282.83, -484.65, 8.47, 4.54, 37.6, 1), (997.33, -543.72, 4.87, 4.28, 100.3, 2), (1584.04, -421.25, 8.1, 3.57, 12.7, 2), (361.05, -87.52, 6.28, 2.48, 11.6, 1), (450.25, -54.42, 6.78, 2.56, 10.3, 1),
    (886.28, -64.98, 9.11, 3.75, 103.3, 2), (89.21, 103.3, 6.01, 3.17, 11.5, 2), (1419.43, -41.14, 7.15, 3.99, 9.0, 1), (508.96, 258.86, 9.87, 5.74, 29.5, 2), (177.33, 428.52, 7.55, 4.82, 20.7, 2),
    (695.29, 365.59, 6.67, 3.03, 105.5, 2), (-1236.6, -1601.4, 8.0, 4.8, 90.0, 2), (-1177.4, -1498.67, 8.46, 3.08, 8.1, 2), (817.97, -1578.19, 5.64, 4.21, 122.7, 2), (966.14, -1625.28, 6.84, 3.79, 149.0, 1),
    (1035.83, -1488.96, 5.41, 2.46, 98.7, 1), (1289.94, -1517.54, 5.11, 2.51, 98.4, 1), (-782.4, -1311.69, 6.81, 3.58, 99.1, 1), (-474.99, -1315.51, 8.57, 4.09, 15.9, 2), (-287.46, -1284.28, 5.55, 4.35, 15.9, 2),
    (129.72, -1302.88, 6.94, 2.99, 121.6, 2), (1092.63, -1271.53, 6.26, 2.43, 104.0, 1), (1339.05, -1439.08, 6.36, 3.16, 154.6, 1), (1186.21, -1434.23, 7.35, 3.87, 9.7, 1), (1265.13, -1292.58, 9.39, 5.2, 134.3, 1),
    (1606.46, -1330.32, 5.66, 2.55, 2.8, 2), (1585.99, -1295.01, 7.62, 3.44, 14.0, 2), (-844.49, -1244.4, 7.64, 5.73, 135.0, 2), (-756.04, -1230.47, 3.62, 3.5, 10.0, 1), (-143.9, -1082.92, 8.71, 3.47, 7.1, 2),
    (424.24, -1224.47, 8.81, 3.35, 23.1, 1), (643.24, -1088.36, 6.19, 3.76, 128.2, 2), (1139.27, -1163.26, 5.8, 4.8, 107.9, 2), (975.67, -1155.31, 5.56, 2.86, 95.7, 2), (967.16, -1098.97, 7.35, 2.83, 10.0, 1),
    (1060.3, -1077.51, 8.78, 3.11, 8.4, 2), (1249.11, -1224.79, 7.37, 2.58, 164.6, 1), (-720.23, -891.86, 6.68, 2.72, 10.5, 2), (324.19, -1027.9, 5.69, 3.24, 160.0, 1), (714.98, -932.7, 5.39, 3.35, 21.4, 2),
    (1256.25, -920.44, 7.65, 4.35, 105.9, 2), (1606.84, -851.58, 7.8, 3.21, 56.6, 2), (1256.79, -773.53, 7.54, 3.57, 162.3, 2), (1232.83, -662.34, 4.79, 3.13, 10.3, 2), (24.69, -527.58, 6.14, 4.38, 4.8, 2),
    (139.75, -454.61, 6.95, 3.4, 78.3, 1), (635.95, -535.69, 5.69, 3.77, 11.3, 2), (956.3, -536.22, 6.43, 4.13, 99.5, 2), (1162.53, -601.8, 6.92, 2.88, 14.9, 2), (-7.81, -357.54, 7.81, 2.82, 43.2, 2),
    (43.6, -345.36, 6.77, 4.49, 104.0, 2), (13.84, -330.05, 5.69, 4.06, 106.4, 2), (235.51, -285.53, 6.3, 3.86, 97.1, 1), (161.86, -215.65, 5.92, 2.75, 101.3, 1), (307.18, -160.35, 3.97, 2.52, 97.1, 1),
    (844.53, -109.17, 8.86, 3.68, 10.6, 1), (99.19, 105.06, 5.26, 2.38, 7.1, 1), (256.48, -23.73, 6.74, 3.88, 14.0, 1), (257.31, 44.86, 6.96, 2.52, 98.1, 2), (609.8, 90.23, 9.09, 5.16, 65.6, 2),
    (762.82, -5.43, 6.8, 2.96, 124.1, 2), (791.25, 109.74, 5.34, 2.68, 99.2, 2), (1515.54, 62.8, 6.62, 4.09, 99.8, 2), (1630.36, -42.93, 8.02, 2.63, 99.8, 2), (785.32, 301.11, 7.99, 2.28, 91.0, 2),
    (-961.57, 477.25, 6.89, 2.55, 12.8, 1), (-693.71, 482.96, 7.37, 3.89, 105.8, 1), (-1.98, 415.3, 6.69, 4.49, 165.6, 2), (145.53, 473.98, 9.47, 4.8, 77.2, 2), (392.71, 385.66, 7.25, 5.46, 115.8, 2),
    (643.76, 449.12, 5.41, 2.97, 28.7, 1), (-1029.37, 588.14, 7.51, 2.95, 7.9, 1), (-690.26, 739.76, 7.24, 4.11, 101.5, 2), (-747.63, 802.93, 9.34, 1.94, 102.0, 2), (1425.29, 832.59, 6.39, 3.25, 111.0, 2),
    (1574.91, 870.94, 4.65, 3.84, 97.4, 2),
]
NOT_POOL = [(-1088.1, -866.3)]   # a blue tarp in a wrecking yard, Station Road
Y = np.fromfile(YARDS, np.int16).reshape(-1, 6)
drop = np.zeros(len(Y), bool)
for x, z in NOT_POOL:
    d = np.hypot(Y[:, 1] / 10 - x, Y[:, 2] / 10 - z); drop |= np.isin(Y[:, 0], (1, 2)) & (d < 0.5)
def inside_rect(px, pz, x, z, l, w, a, pad):
    c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); dx, dz = px - x, pz - z
    u = dx * c + dz * s; v = -dx * s + dz * c
    return (np.abs(u) <= l / 2 + pad) & (np.abs(v) <= w / 2 + pad)
yx, yz = Y[:, 1] / 10, Y[:, 2] / 10
tr = np.frombuffer(base64.b64decode(T['trees']), np.int16).reshape(-1, 3); tdrop = np.zeros(len(tr), bool)
add = []
for x, z, l, w, a, kind in POOLS:
    drop |= inside_rect(yx, yz, x, z, l, w, a, 1.0) & ~np.isin(Y[:, 0], (1, 2))
    tdrop |= inside_rect(tr[:, 0] / 4, tr[:, 1] / 4, x, z, l, w, a, 0.2)
    add.append([kind, int(round(x * 10)), int(round(z * 10)), int(round((a % 360) * 10)) % 3600, int(round(l * 100)), int(round(w * 100))])
from collections import Counter
KIND = {3: 'clothes line', 4: 'shed', 5: 'trampoline', 6: 'tank', 7: 'barbecue', 8: 'outdoor setting', 9: 'swings', 10: 'bins', 11: 'letterbox',
        12: 'shrubs', 13: 'garden fence', 14: 'cubby', 17: 'dog', 1: 'pool', 2: 'rounded pool'}
print(len(POOLS), 'pools added; out:', dict(Counter(KIND.get(int(k), int(k)) for k in Y[drop, 0])), '; trees', int(tdrop.sum()))
# the concrete surround, 0.8 m, on lawn
blocks = {}
def block(br, bc):
    if not (0 <= br < 16 and 0 <= bc < 16): return None
    if (br, bc) not in blocks:
        im = np.array(Image.open(f'{SURF}/{br}_{bc}.webp')).astype(np.int16); k = (im.argmax(2) + 1).astype(np.uint8); k[im.max(2) <= 128] = OTHER; blocks[br, bc] = [k, k.copy()]
    return blocks[br, bc]
paved = 0
for x, z, l, w, a, kind in POOLS:
    r = math.hypot(l, w) / 2 + 1.5; c0, c1 = int((x - r + SX / 2) / MX), int((x + r + SX / 2) / MX) + 1; r0, r1 = int((z - r + SZ / 2) / MZ), int((z + r + SZ / 2) / MZ) + 1
    rr, cc = np.mgrid[r0:r1, c0:c1]; px = (cc + 0.5) * MX - SX / 2; pz = (rr + 0.5) * MZ - SZ / 2
    ring = inside_rect(px, pz, x, z, l, w, a, 0.8)
    for key in set(zip((rr // RES).ravel().tolist(), (cc // RES).ravel().tolist())):
        bl = block(*key)
        if bl is None: continue
        m = (rr // RES == key[0]) & (cc // RES == key[1]) & ring
        sub = bl[1][rr[m] % RES, cc[m] % RES]; lawn = sub == LAWN; paved += int(lawn.sum())
        sub[lawn] = CONC; bl[1][rr[m] % RES, cc[m] % RES] = sub
print('surrounds', round(paved * MX * MZ), 'm2 of lawn paved')
def encode(Kb):
    out = np.zeros(Kb.shape + (3,), np.uint8); MPP = (MX + MZ) / 2
    for ch, kind_ in enumerate((LAWN, ASPH, CONC)):
        m = Kb == kind_; inside = ndi.distance_transform_edt(m); outside = ndi.distance_transform_edt(~m)
        dd = np.where(m, (inside - 0.5) * MPP, -(outside - 0.5) * MPP).astype(np.float32); dd = ndi.gaussian_filter(dd, 1.4)
        out[..., ch] = np.clip(np.round(128 + dd * 80), 0, 255).astype(np.uint8)
    return out
if WRITE:
    Y2 = np.concatenate([Y[~drop], np.array(add, np.int16)]); Y2.astype(np.int16).tofile(YARDS)
    T['trees'] = base64.b64encode(tr[~tdrop].astype(np.int16).tobytes()).decode()
    open(TOWN, 'w', encoding='utf-8').write(json.dumps(T, separators=(',', ':')))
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
        Image.fromarray(im).save(fn, lossless=True, method=4)
    print('written')
