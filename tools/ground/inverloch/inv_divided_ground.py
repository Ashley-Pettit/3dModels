"""The Bass Highway's ground under its divided carriageways, to match the street list's one-way lanes (inv_divided.py).

  python3 inv_divided_ground.py <town.json> <surface dir> <preview dir> [--write]

The ground plan's blocks were drawn when town.json had each carriageway as a 9.5 m two-way road, so under the model's 5.5 m lanes
the plan's own asphalt showed as a paler strip down each outside edge, and the two overlapped in the middle. The real road (Esri's
aerial photo at Cashin Street) is one sealed surface: a lane each way with a painted median between them. So, within 9 m of these
carriageways, on the plan's designed street land:
- asphalt is exactly under each lane (its width less 0.6 m, as inv_ground.py draws a carriageway);
- between the two lanes, the median, it is concrete: a pale strip, read as the painted median;
- the rest of the plan's old asphalt there is lawn (the verge), and so is any old path piece on it.
"""
import json, os, sys, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

TOWN, SURF, PREV = sys.argv[1:4]
WRITE = '--write' in sys.argv
os.makedirs(PREV, exist_ok=True)
t = json.load(open(TOWN))
BS, RES = 204.8, 1024; MPP = BS / RES
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
one, others = [], []
for r in t['roads']:
    P = np.array(r[5], float).reshape(-1, 2) / 10
    if len(P) < 2:
        continue
    if r[2] & 4 and r[0] <= 1 and abs(r[3] / 10 - 5.5) < 0.05:
        one.append((P, r[3] / 10))
    elif r[0] <= 4 and not r[2] & 1:
        others.append((P, max(r[3] / 10, 3.5)))
print(len(one), 'carriageways', flush=True)


def encode(K, D, Gr):
    out = np.zeros(K.shape + (3,), np.uint8)
    for ch, kind_ in enumerate((LAWN, ASPH, CONC)):
        m = K == kind_
        inside = ndi.distance_transform_edt(m); outside = ndi.distance_transform_edt(~m)
        dd = np.where(m, (inside - 0.5) * MPP, -(outside - 0.5) * MPP).astype(np.float32)
        dd = ndi.gaussian_filter(dd, 1.6)
        out[..., ch] = np.clip(np.round(128 + dd * 80), 0, 255).astype(np.uint8)
    out[..., 0] = (out[..., 0] & 0xFE) | D.astype(np.uint8)
    out[..., 1] = (out[..., 1] & 0xFE) | (Gr & ~D).astype(np.uint8)
    return out


blocks = set()
for P, w in one:
    for x, z in P:
        for dx in (-12, 0, 12):
            for dz in (-12, 0, 12):
                blocks.add((math.floor((z + dz) / BS), math.floor((x + dx) / BS)))
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        L = math.hypot(bx - ax, bz - az)
        for s in np.arange(0, L, 20):
            x, z = ax + (bx - ax) * s / L, az + (bz - az) * s / L
            blocks.add((math.floor(z / BS), math.floor(x / BS)))
M = 64   # pixels of margin (12.8 m) so the distances run across a block's edge
for R, C in sorted(blocks):
    fn = os.path.join(SURF, f'{R}_{C}.webp')
    if not os.path.exists(fn):
        continue
    # this block and its eight neighbours, so lines near an edge are whole
    n = RES + 2 * M
    X0, Z0 = C * BS - M * MPP, R * BS - M * MPP
    Kb = np.full((n, n), OTHER, np.uint8); Db = np.zeros((n, n), bool); Gb = np.zeros((n, n), bool)
    for dr in (-1, 0, 1):
        for dc in (-1, 0, 1):
            f2 = os.path.join(SURF, f'{R + dr}_{C + dc}.webp')
            if not os.path.exists(f2):
                continue
            b = np.array(Image.open(f2).convert('RGB'))
            y0, x0 = M + dr * RES, M + dc * RES
            ys, xs = slice(max(0, y0), min(n, y0 + RES)), slice(max(0, x0), min(n, x0 + RES))
            bb = b[ys.start - y0:ys.stop - y0, xs.start - x0:xs.stop - x0]
            k = np.argmax(bb, 2) + 1; k[bb.max(2) < 128] = OTHER
            Kb[ys, xs] = k; Db[ys, xs] = (bb[..., 0] & 1) > 0; Gb[ys, xs] = (bb[..., 1] & 1) > 0
    lane = Image.new('1', (n, n)); dl = ImageDraw.Draw(lane)
    near = Image.new('1', (n, n)); dn = ImageDraw.Draw(near)
    lines = []
    for P, w in one:
        q = [((x - X0) / MPP, (z - Z0) / MPP) for x, z in P]
        if max(a for a, b in q) < -80 or min(a for a, b in q) > n + 80 or max(b for a, b in q) < -80 or min(b for a, b in q) > n + 80:
            continue
        wp = (w - 0.6) / MPP
        dl.line(q, fill=1, width=int(round(wp)))
        for a in q:
            dl.ellipse([a[0] - wp / 2, a[1] - wp / 2, a[0] + wp / 2, a[1] + wp / 2], fill=1)
        dn.line(q, fill=1, width=int(round(18 / MPP)))
        lines.append(q)
    if not lines:
        continue
    # the other streets meeting it, and their corners, keep the plan's asphalt (1.5 m round each one's carriageway, so its own kerb line and corner stay)
    oth = Image.new('1', (n, n)); do_ = ImageDraw.Draw(oth)
    for P, w in others:
        q = [((x - X0) / MPP, (z - Z0) / MPP) for x, z in P]
        if max(a for a, b in q) < -80 or min(a for a, b in q) > n + 80 or max(b for a, b in q) < -80 or min(b for a, b in q) > n + 80:
            continue
        wp = (w - 0.6 + 3) / MPP
        do_.line(q, fill=1, width=int(round(wp)))
        for a in q:
            do_.ellipse([a[0] - wp / 2, a[1] - wp / 2, a[0] + wp / 2, a[1] + wp / 2], fill=1)
    oth = np.array(oth)
    lane = np.array(lane); near = np.array(near) & Db & ~oth
    # the median: between the lanes (closed over 3 m, so the strip between two lanes 7 to 9 m apart is filled), not under one
    between = ndi.binary_closing(lane, structure=np.ones((3, 3)), iterations=int(round(2.6 / MPP))) & ~lane
    K2 = Kb.copy()
    K2[near & (Kb == ASPH) & ~lane & ~between] = LAWN
    K2[near & (Kb == CONC) & ~lane & ~between] = LAWN
    K2[near & lane] = ASPH
    K2[near & between] = CONC
    ch = int((K2[M:-M, M:-M] != Kb[M:-M, M:-M]).sum())
    if not ch:
        continue
    print(json.dumps({'block': [R, C], 'changed m2': round(ch * MPP * MPP)}), flush=True)
    pal = np.array([[150, 110, 70], [110, 170, 90], [70, 70, 75], [215, 212, 200]], np.uint8)
    Image.fromarray(np.concatenate([pal[Kb[M:-M, M:-M]], pal[K2[M:-M, M:-M]]], 1)[::2, ::2]).save(os.path.join(PREV, f'{R}_{C}.png'))
    if WRITE:
        F = encode(K2, Db, Gb)[M:-M, M:-M]
        Image.fromarray(F, 'RGB').save(fn, lossless=True, method=6)
