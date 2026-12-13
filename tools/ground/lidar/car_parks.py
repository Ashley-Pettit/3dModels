"""Moorooka: car parks and car yards that the ground plan drew as grass.
  MOO_WORK=/tmp/moo-lidar python3 car_parks.py <repo> [--write]

Found by sweeping the whole plan against the aerial photograph (12 December 2026): where the plan says lawn but the photo has
asphalt, no green and no building, in patches of 250 m2 or more. Of the 36 biggest, the ones below were checked by eye on the photo
and are car parks or car yards (rows of parked cars, bay lines, a wrecking yard, a caravan yard). The rest were left: earthworks
along the railway, a dirt lot, a trotting track, road verges.
In each box, plan grass becomes asphalt where the photo is paved (asphalt mostly, cars and lines between) with no green in a 2 m
window and no building, closed over the parked cars (3 m) and filled in, except where the photo is green; specks under 30 m2 are
left out. Nothing else changes (the plan's other kinds, trees, fences, cars)."""
import json, sys, os
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lidar_common import aerial, aer_class, buildings
REPO = sys.argv[1]; WRITE = '--write' in sys.argv
TOWN = f'{REPO}/town3d/moorooka/town.json'; SURF = f'{REPO}/town3d/moorooka/surface'
T = json.load(open(TOWN)); SX, SZ = T['meta']['size']; RES = 1024; MX, MZ = SX / 16 / RES, SZ / 16 / RES; MPP = (MX + MZ) / 2
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
# x0, z0, x1, z1 (model metres) and what's there, from the photo
BOXES = [((1560, 1160, 1649, 1290), 'new-car storage yard, Salisbury'), ((1360, 1160, 1461, 1291), 'hotel and works car parks'),
         ((-423, -1526, -378, -1465), 'car park'), ((1360, 1112, 1462, 1159), 'car park'), ((1512, 1160, 1559, 1258), 'car storage yard'),
         ((1459, 1216, 1521, 1266), 'works yard with cars'), ((1587, 1108, 1649, 1159), 'car park'), ((1318, 1211, 1359, 1294), 'pub car park'),
         ((-527, 1580, -465, 1632), 'car park'), ((-1139, 167, -1083, 219), 'car yard, Ipswich Road'), ((560, 1428, 623, 1473), 'works yard with cars'),
         ((-1640, 1281, -1600, 1342), 'wrecking yard'), ((1560, 1083, 1596, 1159), 'works car parks'), ((532, 1377, 559, 1455), 'works yard'),
         ((-1568, 1487, -1531, 1559), 'caravan and truck yard'), ((1198, 1431, 1223, 1509), 'car park'), ((-535, -1526, -501, -1484), 'car park'),
         ((-998, -194, -962, -160), 'Brizzy Car Guys yard, 1065 Ipswich Road')]
# the second pass (12 December 2026, afternoon): the 153 smaller patches, the ones 40 m or more from the railway and not bare earth or
# mostly green, checked on the photo the same way: 51 car parks, car and truck yards, wrecking yards and works yards
BOXES += [(b, 'car park or yard (second pass)') for b in [
         (-1158, 432, -1125, 475), (-1568, 1560, -1512, 1605), (-1538, 1419, -1491, 1461), (-574, 1196, -531, 1223), (-1591, 237, -1540, 276), (-1562, 960, -1530, 992),
         (-1513, 1620, -1481, 1649), (-181, 1104, -97, 1124), (-1489, 217, -1451, 267), (-919, 1244, -877, 1282), (-21, 709, -1, 759), (-1368, 1081, -1330, 1105),
         (-578, 1226, -537, 1272), (-1542, 260, -1502, 284), (-955, -309, -908, -273), (-1034, 91, -1016, 159), (-1032, -159, -992, -127), (-1619, 489, -1576, 522),
         (-699, 394, -667, 413), (371, 1196, 433, 1220), (-1197, 543, -1160, 559), (-1198, 560, -1161, 581), (1256, 1227, 1293, 1261), (-1018, -6, -992, 28),
         (-998, -194, -962, -160), (-1040, -123, -1014, -93), (-890, -536, -856, -506), (1485, 1081, 1544, 1098), (560, 1370, 597, 1389), (-1476, 1318, -1455, 1354),
         (-393, -1541, -353, -1502), (820, 1117, 853, 1137), (1138, 1089, 1156, 1123), (374, 782, 431, 797), (1165, 1089, 1180, 1124), (-1636, 1405, -1605, 1422),
         (582, 1036, 619, 1057), (-929, -566, -908, -532), (-1068, -117, -1041, -94), (560, 1308, 626, 1323), (1160, 1124, 1182, 1150), (678, 1033, 719, 1045),
         (-1176, 440, -1159, 469), (-1637, 1256, -1611, 1277), (-1386, -786, -1354, -759), (-1626, 1341, -1595, 1359), (1539, 1261, 1556, 1287), (-24, 760, 0, 777),
         (-1038, -133, -1009, -109), (-657, 1234, -641, 1260), (-1640, -1076, -1620, -1055),
]]
B = buildings(T)
blocks = {}
def block(br, bc):
    if not (0 <= br < 16 and 0 <= bc < 16): return None
    if (br, bc) not in blocks:
        a = np.array(Image.open(f'{SURF}/{br}_{bc}.webp')).astype(np.int16); k = (a.argmax(2) + 1).astype(np.uint8); k[a.max(2) <= 128] = OTHER; blocks[br, bc] = [k, k.copy()]
    return blocks[br, bc]
total = 0; log = []
for (bx0, bz0, bx1, bz1), what in BOXES:
    x0, z0, x1, z1 = bx0 - 6, bz0 - 6, bx1 + 6, bz1 + 6
    c0, c1 = int((x0 + SX / 2) / MX), int((x1 + SX / 2) / MX) + 1; r0, r1 = int((z0 + SZ / 2) / MZ), int((z1 + SZ / 2) / MZ) + 1
    c0, r0 = max(c0, 0), max(r0, 0); c1, r1 = min(c1, 16 * RES), min(r1, 16 * RES)
    rr, cc = np.mgrid[r0:r1, c0:c1]
    K = np.zeros(rr.shape, np.uint8)
    for key in set(zip((rr // RES).ravel().tolist(), (cc // RES).ravel().tolist())):
        m = (rr // RES == key[0]) & (cc // RES == key[1]); K[m] = block(*key)[1][rr[m] % RES, cc[m] % RES]
    gx0, gz0 = c0 * MX - SX / 2, r0 * MZ - SZ / 2
    a = aerial(gx0, gz0, gx0 + (c1 - c0) * MX, gz0 + (r1 - r0) * MZ, MPP)
    a = cv2.resize(a, (c1 - c0, r1 - r0), interpolation=cv2.INTER_AREA); cls = aer_class(a.reshape(-1, 3)).reshape(K.shape)
    win = int(round(2.0 / MPP)) | 1
    af = cv2.blur((cls == 1).astype(np.float32), (win, win)); vf = cv2.blur((cls == 3).astype(np.float32), (win, win))
    pf = cv2.blur(np.isin(cls, (1, 2, 4)).astype(np.float32), (win, win))
    bm = np.zeros(K.shape, np.uint8)
    for b in B:
        p = b['p']
        if p[:, 0].max() < x0 or p[:, 0].min() > x1 or p[:, 1].max() < z0 or p[:, 1].min() > z1: continue
        q = np.round(np.stack([(p[:, 0] - gx0) / MX, (p[:, 1] - gz0) / MZ], 1)).astype(np.int32); cv2.fillPoly(bm, [q], 1)
    bm = cv2.dilate(bm, np.ones((5, 5), np.uint8)).astype(bool)
    inbox = np.zeros(K.shape, bool); inbox[int((bz0 - gz0) / MZ):int((bz1 - gz0) / MZ), int((bx0 - gx0) / MX):int((bx1 - gx0) / MX)] = True
    cand = (K == LAWN) & (af > 0.35) & (pf > 0.75) & (vf < 0.2) & ~bm & inbox
    cand = ndi.binary_opening(cand, iterations=3)
    # the cars parked on it read as not-asphalt: close over them (3 m) and fill what's left inside, except green (trees, gardens)
    grow = ndi.binary_closing(cand, structure=np.ones((3, 3), bool), iterations=15) | cand
    grow = ndi.binary_fill_holes(grow)
    cand = grow & (K == LAWN) & ~bm & inbox & (vf < 0.35)
    lab, n = ndi.label(cand); sizes = ndi.sum(cand, lab, range(1, n + 1)) * MX * MZ
    keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= 30])
    K2 = K.copy(); K2[keep] = ASPH
    for key in set(zip((rr // RES).ravel().tolist(), (cc // RES).ravel().tolist())):
        m = (rr // RES == key[0]) & (cc // RES == key[1]); block(*key)[1][rr[m] % RES, cc[m] % RES] = K2[m]
    m2 = float(keep.sum() * MX * MZ); total += m2; log.append((what, round(m2)))
for w, m2 in log: print(f'{m2:6d} m2  {w}')
print('grass to asphalt m2', round(total))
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
