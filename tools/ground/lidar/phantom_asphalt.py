"""Moorooka: asphalt in the ground plan where there is none, beside a street (the opposite of car_parks.py).

  python3 phantom_asphalt.py <repo> [--write]

Ash, 12 December 2026, with a screenshot of a junction: "Neaten up things like this by inferring correctness. Moorooka. The road
intersection is ugly". Where Clifton Street meets Franklin Street, the plan had a big asphalt wedge on the south side of the
street, as if the hall there stood in a car park; the photo has the hall on grass with a garden and a sandy yard, and no car park.
(It came from the first ground plan, not car_parks.py.)

In each box below, checked on the photo, plan asphalt that is not on a street (each street's carriageway, town.json's width, and
0.3 m more for the kerb) becomes lawn. Nothing else changes. Afterwards run ground_sync.py with a copy of the blocks from before.
"""
import json, sys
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
