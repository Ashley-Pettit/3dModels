"""Moorooka: asphalt in the ground plan where there is none, beside a street (the opposite of car_parks.py).

  python3 phantom_asphalt.py <repo> [--write]

Ash, 12 December 2026, with a screenshot of a junction: "Neaten up things like this by inferring correctness. Moorooka. The road
intersection is ugly". Where Clifton Street meets Franklin Street, the plan had a big asphalt wedge on the south side of the
street, as if the hall there stood in a car park; the photo has the hall on grass with a garden and a sandy yard, and no car park.
(It came from the first ground plan, not car_parks.py.)

In each box below, checked on the photo, plan asphalt that is not on a street (each street's carriageway, town.json's width, and
0.3 m more for the kerb) becomes lawn. Nothing else changes. Afterwards run ground_sync.py with a copy of the blocks from before.

The rest of the suburb (Ash, 12 December 2026: "Yes to 290 spots"): a sweep for plan asphalt off the streets where the photo is mostly
green found 291 patches of 200 m2 or more. Each was checked on the photo. Most are real (industrial yards, car parks, depots) and stay.
65 are yards, gardens and the rings the first plan painted round houses and halls (roof edges and their shadows read as asphalt), in
PATCHES: each the plan's asphalt off the streets joined to its seed point, inside its box. The photo decides each 0.2 m of it, read
over 1.4 m: mown lawn (bright, smooth green) is lawn; asphalt or concrete in the photo stays; what the photo can't tell (tree canopy,
shade, a roof's edge) is lawn in a yard ('Y': a yard, or the ring round a house, a hall or a block of units) or takes the nearest ground the photo can see
('G': works yards, depots and treed strips, so a drive or a car park under a tree stays paved). Within 2.2 m of a building the photo
can't tell either (roofs overhang and lean, and a grey roof reads as paving). What stays paved is tidied into clean shapes: opened
over 1.2 m in a yard (a drive is wider) and 2 m elsewhere, pieces under 25 m2 (40 m2) gone, closed over 1 m.
"""
import json, sys
from collections import defaultdict
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
import cv2

REPO = sys.argv[1]; WRITE = '--write' in sys.argv
TOWN = f'{REPO}/town3d/moorooka/town.json'; SURF = f'{REPO}/town3d/moorooka/surface'
T = json.load(open(TOWN, encoding='utf-8')); SX, SZ = T['meta']['size']; RES = 1024; MX, MZ = SX / 16 / RES, SZ / 16 / RES; MPP = (MX + MZ) / 2
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
# x0, z0, x1, z1 (model metres) and what the photo has there
BOXES = [((-14, -1257, 72, -1214), 'Clifton Street at Franklin Street: the hall, its garden and yard (no car park)')]
# (x0, z0, x1, z1), the seed point, and 'Y' (a yard) or 'G' (the nearest ground the photo can see)
PATCHES = [
    ((-211, -958, -188, -940), (-203.0, -949.1), 'Y'),
    ((-1411, 1247, -1381, 1261), (-1386.2, 1254.4), 'Y'),
    ((226, -1101, 246, -1067), (244.1, -1088.4), 'Y'),
    ((1016, -1047, 1032, -1026), (1029.4, -1036.9), 'Y'),
    ((913, -889, 947, -855), (939.2, -874.9), 'Y'),
    ((-346, 1289, -253, 1416), (-283.5, 1349.5), 'G'),
    ((-986, -1230, -956, -1182), (-965.0, -1208.5), 'Y'),
    ((36, -1454, 87, -1410), (78.1, -1430.9), 'Y'),
    ((694, 84, 728, 149), (706.4, 127.3), 'G'),
    ((-1053, -1375, -1005, -1341), (-1016.5, -1363.2), 'Y'),
    ((174, -384, 192, -364), (177.2, -373.8), 'Y'),
    ((162, -149, 184, -130), (170.0, -142.6), 'Y'),
    ((-669, -1383, -598, -1344), (-600.1, -1362.4), 'Y'),
    ((-1017, -1611, -996, -1566), (-998.0, -1589.6), 'Y'),
    ((-846, -786, -825, -710), (-832.1, -751.7), 'G'),
    ((-1073, -1097, -1038, -1052), (-1041.5, -1077.2), 'Y'),
    ((-1131, -1555, -1087, -1518), (-1092.2, -1543.6), 'Y'),
    ((1212, -640, 1237, -619), (1227.6, -629.2), 'Y'),
    ((-613, -1203, -579, -1188), (-600.1, -1194.8), 'Y'),
    ((-1183, 1579, -1148, 1602), (-1178.4, 1592.8), 'Y'),
    ((420, -1543, 451, -1494), (444.6, -1513.8), 'Y'),
    ((-488, 89, -442, 133), (-467.2, 108.0), 'Y'),
    ((-669, 58, -641, 96), (-662.1, 79.8), 'Y'),
    ((-963, -1536, -913, -1493), (-927.1, -1517.1), 'Y'),
    ((-280, -969, -242, -949), (-273.1, -957.9), 'Y'),
    ((1389, 1022, 1422, 1038), (1406.4, 1032.9), 'Y'),
    ((-493, 1268, -352, 1290), (-427.7, 1279.4), 'G'),
    ((-1415, -1639, -1295, -1606), (-1337.1, -1623.4), 'Y'),
    ((-1408, -1565, -1397, -1541), (-1404.0, -1550.9), 'Y'),
    ((1177, -331, 1200, -308), (1176.8, -314.2), 'Y'),
    ((735, 657, 781, 679), (745.1, 669.5), 'Y'),
    ((-1021, -1237, -999, -1204), (-1013.3, -1224.6), 'Y'),
    ((-266, 111, -99, 213), (-211.8, 148.2), 'Y'),
    ((-991, -1397, -940, -1370), (-942.4, -1386.5), 'Y'),
    ((-1211, 984, -1054, 1084), (-1087.4, 1015.9), 'G'),
    ((13, 1291, 106, 1386), (94.2, 1340.6), 'G'),
    ((-604, 1292, -540, 1328), (-600.9, 1312.4), 'G'),
    ((-383, 44, -340, 90), (-351.2, 54.0), 'Y'),
    ((-612, 1337, -596, 1445), (-601.7, 1394.6), 'G'),
    ((138, -122, 160, -102), (157.9, -115.2), 'Y'),
    ((366, 825, 377, 863), (371.3, 844.3), 'G'),
    ((-612, 1453, -524, 1512), (-608.1, 1488.1), 'G'),
    ((-1472, -1590, -1348, -1463), (-1462.0, -1506.6), 'Y'),
    ((52, 181, 86, 206), (66.9, 199.8), 'Y'),
    ((-477, 1546, -398, 1598), (-419.7, 1568.6), 'G'),
    ((-1037, 339, -1004, 376), (-1031.8, 351.3), 'Y'),
    ((-619, -1577, -567, -1540), (-571.1, -1561.4), 'Y'),
    ((290, 740, 333, 757), (297.2, 747.7), 'G'),
    ((-420, 307, -400, 345), (-419.7, 335.2), 'Y'),
    ((-396, 1577, -338, 1640), (-349.6, 1608.9), 'Y'),
    ((-1140, -1017, -1093, -998), (-1133.3, -1003.9), 'Y'),
    ((-1453, 906, -1378, 1014), (-1405.6, 951.5), 'G'),
    ((-69, -1647, -6, -1585), (-64.4, -1612.9), 'Y'),
    ((-1596, 1395, -1555, 1645), (-1577.2, 1516.3), 'G'),
    ((-518, 85, -495, 110), (-497.8, 93.5), 'G'),
    ((-209, 280, -139, 330), (-204.6, 302.9), 'Y'),
    ((-751, 392, -703, 442), (-739.4, 409.3), 'Y'),
    ((-1376, -1097, -1299, -1024), (-1343.6, -1057.8), 'G'),
    ((294, 1323, 326, 1378), (311.7, 1363.2), 'Y'),
    ((-1012, 1121, -913, 1199), (-919.9, 1153.7), 'G'),
    ((-1290, -666, -1246, -633), (-1246.9, -653.4), 'G'),
    ((-1440, -1163, -1381, -1121), (-1405.6, -1143.2), 'G'),
    ((-1642, 460, -1452, 705), (-1543.3, 561.5), 'G'),
    ((-164, 967, -70, 1027), (-74.9, 997.4), 'G'),
    ((-541, -1591, -482, -1547), (-538.1, -1570.2), 'Y'),
]

blocks = {}
def block(br, bc):
    if not (0 <= br < 16 and 0 <= bc < 16): return None
    if (br, bc) not in blocks:
        a = np.array(Image.open(f'{SURF}/{br}_{bc}.webp')).astype(np.int16); k = (a.argmax(2) + 1).astype(np.uint8); k[a.max(2) <= 128] = OTHER
        blocks[br, bc] = [k, k.copy()]
    return blocks[br, bc]

total = 0
for (bx0, bz0, bx1, bz1), what in BOXES:
    c0, c1 = int((bx0 + SX / 2) / MX), int((bx1 + SX / 2) / MX) + 1; r0, r1 = int((bz0 + SZ / 2) / MZ), int((bz1 + SZ / 2) / MZ) + 1
    rr, cc = np.mgrid[r0:r1, c0:c1]; K = np.zeros(rr.shape, np.uint8)
    keys = set(zip((rr // RES).ravel().tolist(), (cc // RES).ravel().tolist()))
    for key in keys:
        m = (rr // RES == key[0]) & (cc // RES == key[1]); K[m] = block(*key)[1][rr[m] % RES, cc[m] % RES]
    gx0, gz0 = c0 * MX - SX / 2, r0 * MZ - SZ / 2
    street = np.zeros(K.shape, np.uint8)
    for r in T['roads']:
        if len(r[5]) < 4: continue
        p = np.array(r[5], float).reshape(-1, 2) / 10
        q = np.round(np.stack([(p[:, 0] - gx0) / MX, (p[:, 1] - gz0) / MZ], 1) * 4).astype(np.int32)
        cv2.polylines(street, [q], False, 1, thickness=max(1, int(round((r[3] / 10 + 0.6) / MPP))), lineType=cv2.LINE_8, shift=2)
        for e in (q[0], q[-1]): cv2.circle(street, tuple(int(v) for v in e), int(round((r[3] / 20 + 0.3) / MPP * 4)), 1, -1, shift=2)
    off = (K == ASPH) & ~street.astype(bool)
    K2 = K.copy(); K2[off] = LAWN
    for key in keys:
        m = (rr // RES == key[0]) & (cc // RES == key[1]); block(*key)[1][rr[m] % RES, cc[m] % RES] = K2[m]
    m2 = float(off.sum() * MX * MZ); total += m2; print(f'{m2:6.0f} m2 asphalt to lawn  {what}')

import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lidar_common as LC
def street_mask(gx0, gz0, shape):
    m = np.zeros(shape, np.uint8)
    for r in T['roads']:
        if len(r[5]) < 4: continue
        p = np.array(r[5], float).reshape(-1, 2) / 10
        q = np.round(np.stack([(p[:, 0] - gx0) / MX, (p[:, 1] - gz0) / MZ], 1) * 4).astype(np.int32)
        cv2.polylines(m, [q], False, 1, thickness=max(1, int(round((r[3] / 10 + 0.6) / MPP))), lineType=cv2.LINE_8, shift=2)
        for e in (q[0], q[-1]): cv2.circle(m, tuple(int(v) for v in e), int(round((r[3] / 20 + 0.3) / MPP * 4)), 1, -1, shift=2)
    return m.astype(bool)
import base64
ROOFS = []; _bb = np.frombuffer(base64.b64decode(T['buildings']), np.int16).astype(np.int64); _i = 0
while _i < len(_bb):
    _k = int(_bb[_i]); _P = _bb[_i + 7:_i + 7 + 2 * _k].reshape(-1, 2) / 10; _i += 7 + 2 * _k
    if _k >= 3: ROOFS.append(_P)
def roof_mask(gx0, gz0, shape, pad):   # within pad metres of a building's outline (roofs overhang and lean in the photo)
    m = np.zeros(shape, np.uint8); x1, z1 = gx0 + shape[1] * MX, gz0 + shape[0] * MZ
    for P in ROOFS:
        if P[:, 0].max() < gx0 - pad or P[:, 0].min() > x1 + pad or P[:, 1].max() < gz0 - pad or P[:, 1].min() > z1 + pad: continue
        cv2.fillPoly(m, [np.round(np.stack([(P[:, 0] - gx0) / MX, (P[:, 1] - gz0) / MZ], 1)).astype(np.int32)], 1)
    return ndi.binary_dilation(m.astype(bool), iterations=int(round(pad / MPP)))
n_patch = defaultdict(int)
for (bx0, bz0, bx1, bz1), (sx, sz), mode in PATCHES:
    bx0, bz0, bx1, bz1 = bx0 - 3, bz0 - 3, bx1 + 3, bz1 + 3
    c0, c1 = int((bx0 + SX / 2) / MX), int((bx1 + SX / 2) / MX) + 1; r0, r1 = int((bz0 + SZ / 2) / MZ), int((bz1 + SZ / 2) / MZ) + 1
    rr, cc = np.mgrid[r0:r1, c0:c1]; K = np.zeros(rr.shape, np.uint8)
    keys = set(zip((rr // RES).ravel().tolist(), (cc // RES).ravel().tolist()))
    for key in keys:
        m = (rr // RES == key[0]) & (cc // RES == key[1]); K[m] = block(*key)[1][rr[m] % RES, cc[m] % RES]
    gx0, gz0 = c0 * MX - SX / 2, r0 * MZ - SZ / 2
    off = (K == ASPH) & ~street_mask(gx0, gz0, K.shape)
    lab, _ = ndi.label(off); si, sj = int((sz - gz0) / MZ), int((sx - gx0) / MX)
    if not (0 <= si < K.shape[0] and 0 <= sj < K.shape[1]) or lab[si, sj] == 0:
        n_patch['seed not on asphalt'] += 1; continue
    comp = lab == lab[si, sj]
    # the photo at each plan pixel, from its 200 m tiles (a small box of mostly trees can come back too small to keep)
    Xp = gx0 + (cc - c0 + 0.5) * MX; Zp = gz0 + (rr - r0 + 0.5) * MZ
    a = LC.aer_at(Xp.ravel(), Zp.ravel()).reshape(K.shape + (3,))
    if not a.any(): print('no photo for', (bx0, bz0, bx1, bz1)); n_patch['no photo'] += 1; continue
    af = a.astype(float)
    cl = LC.aer_class(a.reshape(-1, 3)).reshape(K.shape); br = af.max(2) / 255.0; g = af.mean(2)
    rough = np.abs(g - ndi.uniform_filter(g, 5)) / 255.0
    lawn0 = (cl == 3) & (br >= 0.36) & (rough <= 0.06); paved0 = (cl == 1) | (cl == 2)
    win = 7   # 1.4 m
    lawnF = ndi.uniform_filter(lawn0.astype(float), win); pavF = ndi.uniform_filter(paved0.astype(float), win)
    roof = roof_mask(gx0, gz0, K.shape, 2.2)
    lawn = comp & (lawnF >= 0.5); paved = comp & (pavF >= 0.5) & (lawnF < 0.2) & ~roof; unk = comp & ~lawn & ~paved
    to_lawn = lawn.copy()
    if mode == 'Y': to_lawn |= unk
    elif unk.any() and (lawn | paved).any():   # the nearest ground the photo can see
        dl = ndi.distance_transform_edt(~lawn); dp = ndi.distance_transform_edt(~paved)
        to_lawn |= unk & (dl <= dp)
    # what stays asphalt as clean shapes: opened (1.2 m in a yard, 2 m elsewhere), smaller pieces gone (25 and 40 m2), closed over 1 m
    it_, min_ = (3, 25) if mode == 'Y' else (5, 40)
    keep = comp & ~to_lawn; keep = ndi.binary_opening(keep, structure=np.ones((3, 3), bool), iterations=it_)
    l3, n3 = ndi.label(keep)
    if n3: sz3 = ndi.sum(keep, l3, range(1, n3 + 1)) * MX * MZ; keep = np.isin(l3, [k + 1 for k, v in enumerate(sz3) if v >= min_])
    keep = ndi.binary_closing(keep, structure=np.ones((3, 3), bool), iterations=3) & comp; to_lawn = comp & ~keep
    K2 = K.copy(); K2[to_lawn] = LAWN
    left = comp & (K2 == ASPH); l2, n2 = ndi.label(left)
    if n2:
        sizes = ndi.sum(left, l2, range(1, n2 + 1)) * MX * MZ; small = np.isin(l2, [k + 1 for k, v in enumerate(sizes) if v < 6]); K2[small] = LAWN
    for key in keys:
        m = (rr // RES == key[0]) & (cc // RES == key[1]); block(*key)[1][rr[m] % RES, cc[m] % RES] = K2[m]
    ch = float(((K2 != K)).sum() * MX * MZ); total += ch; n_patch[mode] += 1; n_patch['m2 ' + mode] += round(ch)
print(dict(n_patch))
def encode(Kb):
    out = np.zeros(Kb.shape + (3,), np.uint8)
    for ch, kind_ in enumerate((LAWN, ASPH, CONC)):
        m = Kb == kind_; inside = ndi.distance_transform_edt(m); outside = ndi.distance_transform_edt(~m)
        dd = np.where(m, (inside - 0.5) * MPP, -(outside - 0.5) * MPP).astype(np.float32); dd = ndi.gaussian_filter(dd, 1.4)
        out[..., ch] = np.clip(np.round(128 + dd * 80), 0, 255).astype(np.uint8)
    return out
for (br, bc), bl in list(blocks.items()):
    if bl is None: continue
    ch = bl[0] != bl[1]
    if not ch.any(): continue
    pad = 64; Kb = np.full((RES + 2 * pad, RES + 2 * pad), LAWN, np.uint8); Kb[pad:-pad, pad:-pad] = bl[1]
    for dr in (-1, 0, 1):
        for dc in (-1, 0, 1):
            if dr == dc == 0: continue
            nb = block(br + dr, bc + dc)
            if nb is None: continue
            ys = slice(pad + dr * RES, pad + dr * RES + RES); xs = slice(pad + dc * RES, pad + dc * RES + RES)
            y0, y1 = max(0, ys.start), min(Kb.shape[0], ys.stop); x0, x1 = max(0, xs.start), min(Kb.shape[1], xs.stop)
            Kb[y0:y1, x0:x1] = nb[1][y0 - ys.start:y1 - ys.start, x0 - xs.start:x1 - xs.start]
    F = encode(Kb)[pad:-pad, pad:-pad]; near = ndi.binary_dilation(ch, iterations=4)
    fn = f'{SURF}/{br}_{bc}.webp'; im = np.array(Image.open(fn)); im[near] = F[near]
    if WRITE: Image.fromarray(im).save(fn, lossless=True, method=4)
    print('block', br, bc, int(ch.sum()))
print('asphalt to lawn m2', round(total))
