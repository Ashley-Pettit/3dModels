"""Moorooka's local junctions drawn as they are built, not as the aerial photo's traced shapes (Ash, 12 December 2026, with a
screenshot of a junction: "Neaten up things like this by inferring correctness. Moorooka. The road intersection is ugly").

  python3 junction_ground.py <repo> [--write] [--only x,z]

The ground plan's asphalt at a junction was traced from the photo: corners with wavy grass edges, asphalt spilling past the kerbs
where a tree's shade or a parked car read as road, and square corners where the kerb really curves round. At every junction of
local streets (class 3, the arms only, two or more of them named), the design is inferred from the streets themselves:
- the carriageways: each arm's centre line and width (town.json), out 40 m from the junction;
- the kerb returns: the corners between the arms rounded to a 6 m radius (a closing of the carriageways);
- every other street near it (main roads too) stays as it is, and is never painted over.
Inside a circle round the junction (the widest arm's half width + 12 m):
- lawn inside the design becomes asphalt (concrete, a footpath or a kerb ramp, stays);
- asphalt outside the design becomes lawn where it is a loose piece: it stays within 6 m of the design and doesn't run out of the
  circle (so a driveway, a car park or a lane that leaves the junction keeps its asphalt).
Nothing else changes: town.json, the kerbs, cars, footpaths and everything standing on the ground are as they were.
"""
import json, sys
from collections import defaultdict
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
from shapely import contains_xy

REPO = sys.argv[1]; WRITE = '--write' in sys.argv
ONLY = [float(v) for v in sys.argv[sys.argv.index('--only') + 1].split(',')] if '--only' in sys.argv else None
TOWN = f'{REPO}/town3d/moorooka/town.json'; SURF = f'{REPO}/town3d/moorooka/surface'
T = json.load(open(TOWN, encoding='utf-8')); R = T['roads']; names = T['names']
SX, SZ = T['meta']['size']; RES = 1024; MX, MZ = SX / 16 / RES, SZ / 16 / RES; MPP = (MX + MZ) / 2
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
RADIUS, REACH, LOOSE = 6.0, 40.0, 6.0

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
def window(r0, r1, c0, c1):
    """the plan's kinds over rows r0..r1, cols c0..c1 (the new copy), as one array, and a function to write it back"""
    K = np.full((r1 - r0, c1 - c0), OTHER, np.uint8)
    parts = []
    for br in range(r0 // RES, (r1 - 1) // RES + 1):
        for bc in range(c0 // RES, (c1 - 1) // RES + 1):
            bl = block(br, bc)
            if bl is None: continue
            ys = slice(max(r0, br * RES), min(r1, (br + 1) * RES)); xs = slice(max(c0, bc * RES), min(c1, (bc + 1) * RES))
            K[ys.start - r0:ys.stop - r0, xs.start - c0:xs.stop - c0] = bl[1][ys.start - br * RES:ys.stop - br * RES, xs.start - bc * RES:xs.stop - bc * RES]
            parts.append((bl, ys, xs, br, bc))
    def put(K2):
        for bl, ys, xs, br, bc in parts:
            bl[1][ys.start - br * RES:ys.stop - br * RES, xs.start - bc * RES:xs.stop - bc * RES] = K2[ys.start - r0:ys.stop - r0, xs.start - c0:xs.stop - c0]
    return K, put

def pts(r): return np.array(r[5], float).reshape(-1, 2) / 10
lines = {i: LineString(pts(r)) for i, r in enumerate(R) if len(r[5]) >= 4 and r[0] <= 5}
band = {i: L.buffer(R[i][3] / 20, cap_style=2) for i, L in lines.items()}

# ---- the junctions: three or more local street ends together (within 2 m)
ends = defaultdict(list)
for i, L in lines.items():
    if R[i][0] != 3: continue
    p = pts(R[i])
    for k, q in ((0, p[0]), (-1, p[-1])): ends[(round(q[0] / 2), round(q[1] / 2))].append((i, k, q))
seen = set(); junctions = []
for key in list(ends):
    if key in seen: continue
    grp = [(a, b) for a in (key[0] - 1, key[0], key[0] + 1) for b in (key[1] - 1, key[1], key[1] + 1) if (a, b) in ends]
    for g in grp: seen.add(g)
    arms = [e for g in grp for e in ends[g]]
    if len(arms) < 3: continue
    c = np.mean([e[2] for e in arms], 0)
    # every street that comes near is class 3 (a junction with a main road, a car park or a service lane is left alone)
    near = [i for i, L in lines.items() if L.distance(Point(*c)) < 6]
    if any(R[i][0] != 3 for i in near): continue
    if len({R[i][4] for i, _, _ in arms if R[i][4] >= 0}) < 2: continue   # (a street's own pieces meeting: not a junction)
    if ONLY and np.hypot(c[0] - ONLY[0], c[1] - ONLY[1]) > 30: continue
    junctions.append((c, arms))

log = defaultdict(int); detail = []
for c, arms in junctions:
    x, z = c; hw = max(R[i][3] / 20 for i, _, _ in arms); rad = hw + 12
    # the design: the arms out 40 m, the corners rounded
    arm_bands = []
    for i, k, _ in arms:
        L = lines[i] if k == 0 else LineString(list(lines[i].coords)[::-1])
        d = np.append(np.arange(0, min(L.length, REACH), 1.0), min(L.length, REACH))
        arm_bands.append(LineString([L.interpolate(t).coords[0] for t in d]).buffer(R[i][3] / 20, cap_style=2))
    arms_u = unary_union(arm_bands)
    design = arms_u.buffer(RADIUS, join_style=1).buffer(-RADIUS, join_style=1).union(arms_u)
    zone = Point(x, z).buffer(rad)
    # the plan round it, a little wider than the zone (to tell a loose piece from one that runs out)
    W = rad + LOOSE + 4
    c0, c1 = int((x - W + SX / 2) / MX), int((x + W + SX / 2) / MX) + 1; r0, r1 = int((z - W + SZ / 2) / MZ), int((z + W + SZ / 2) / MZ) + 1
    K, put = window(r0, r1, c0, c1); K0 = K.copy()
    rr, cc = np.mgrid[r0:r1, c0:c1]; X = ((cc + 0.5) * MX - SX / 2).ravel(); Z = ((rr + 0.5) * MZ - SZ / 2).ravel(); sh = K.shape
    inzone = contains_xy(zone, X, Z).reshape(sh); indes = contains_xy(design, X, Z).reshape(sh)
    others = [band[i] for i, L in lines.items() if i not in {a[0] for a in arms} and L.distance(Point(x, z)) < W + 30]
    prot = contains_xy(unary_union(others).buffer(0.3), X, Z).reshape(sh) if others else np.zeros(sh, bool)
    # fill: lawn inside the design becomes asphalt
    fill = inzone & indes & (K == LAWN) & ~prot
    # trim: loose asphalt outside the design (within 6 m of it, not running out of the zone)
    near_des = ndi.distance_transform_edt(~indes) * MPP <= LOOSE
    out = (K == ASPH) & ~indes & ~prot
    lab, n = ndi.label(out)
    trim = np.zeros(sh, bool)
    if n:
        ok = np.ones(n + 1, bool); ok[0] = False
        bad = np.unique(lab[(out & ~inzone) | (out & ~near_des)]); ok[bad] = False
        trim = ok[lab] & out
    K[fill] = ASPH; K[trim] = LAWN
    log['m2 asphalt laid'] += fill.sum() * MPP * MPP; log['m2 asphalt to lawn'] += trim.sum() * MPP * MPP
    if fill.any() or trim.any():
        put(K); log['junctions changed'] += 1
        detail.append(dict(at=[round(x, 1), round(z, 1)], streets=sorted({names[R[i][4]] for i, _, _ in arms if 0 <= R[i][4] < len(names)}),
                           laid=round(fill.sum() * MPP * MPP), lawn=round(trim.sum() * MPP * MPP)))
log['junctions'] = len(junctions)

# ---- save the blocks changed (as footpaths_photo.py does: each kind's distance field, so its edges stay smooth)
def encode(Kb):
    out = np.zeros(Kb.shape + (3,), np.uint8)
    for ch, kind_ in enumerate((LAWN, ASPH, CONC)):
        m = Kb == kind_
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
    pad = 64; Kb = np.full((RES + 2 * pad, RES + 2 * pad), LAWN, np.uint8); Kb[pad:-pad, pad:-pad] = bl[1]
    for dr in (-1, 0, 1):
        for dc in (-1, 0, 1):
            if dr == dc == 0 or not (0 <= br + dr < 16 and 0 <= bc + dc < 16): continue
            nb = block(br + dr, bc + dc)
            if nb is None: continue
            ys = slice(pad + dr * RES, pad + dr * RES + RES); xs = slice(pad + dc * RES, pad + dc * RES + RES)
            y0, y1 = max(0, ys.start), min(Kb.shape[0], ys.stop); x0, x1 = max(0, xs.start), min(Kb.shape[1], xs.stop)
            Kb[y0:y1, x0:x1] = nb[1][y0 - ys.start:y1 - ys.start, x0 - xs.start:x1 - xs.start]
    F = encode(Kb)[pad:-pad, pad:-pad]; near = ndi.binary_dilation(ch, iterations=4)
    fn = f'{SURF}/{br}_{bc}.webp'; oldim = np.array(Image.open(fn)); newim = oldim.copy(); newim[near] = F[near]
    written.append(f'{br}_{bc}')
    if WRITE: Image.fromarray(newim).save(fn, lossless=True, method=4)
detail.sort(key=lambda d: -(d['laid'] + d['lawn']))
print(json.dumps({'log': {k: round(v) for k, v in log.items()}, 'blocks': written, 'biggest': detail[:40]}, indent=0))
