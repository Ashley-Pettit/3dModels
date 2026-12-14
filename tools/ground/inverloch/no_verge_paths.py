"""Inverloch's painted footpaths taken off the street verges, keeping the grass (Ash, 14 December 2026, after the wide pale paths of
the ground plan showed "all around Inverloch" on his phone: "Remove painted paths only": keep the painted grass, turn the footpaths
on the streets back into grass, the town centre keeping its paths).

  python3 no_verge_paths.py <town.json> <parcels.geojson> <surface dir> <work dir> [--only R,C ...] [--write]

On the ground plan's blocks (town3d/inverloch-surface), only designed pixels on street land (outside every property, Vicmap
parcels), off the carriageway, under no roof and within 15 m of a kerb change: their concrete and asphalt becomes lawn, except the
driveway crossovers and paved shop fronts (paving that runs from a driveway, yard or building on the property down to the kerb).
Paths in parks and on the foreshore (on parcels) and the town centre (not designed here) keep theirs.
"""
import base64, json, math, os, sys
from collections import defaultdict
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from shapely.geometry import LineString, Point

args = sys.argv[1:]
TOWN, PARCELS, SURF, WORK = args[:4]
WRITE = '--write' in args
ONLY = [tuple(map(int, a.split(','))) for a in args[args.index('--only') + 1:] if ',' in a and a[0] in '-0123456789'] if '--only' in args else None
os.makedirs(WORK, exist_ok=True)

t = json.load(open(TOWN))
meta = t['meta']; SX, SZ = meta['size']; o, mpd = meta['origin'], meta['metresPerDegree']
BS = 204.8; RES = 1024; MPP = BS / RES; A = MPP * MPP
MARGIN = 320; N = 4 * RES + 2 * MARGIN
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
ROWS, COLS = range(-7, 5), range(-15, 15)
SQUARES = [(R, C) for R in range(-7, 5, 4) for C in range(-15, 15, 4)]
PATH_W = 1.3          # m
CURVE = 4.0           # m each way of where two sides' paths would cross


def model(lo, la):
    return ((lo - o[0]) * mpd[0], -(la - o[1]) * mpd[1])


lots = []
for f in json.load(open(PARCELS))['features']:
    pr = f['properties']
    if pr.get('parcel_road') == 'Y':
        continue
    g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    lots.append([[np.array([model(lo, la) for lo, la in R]) for R in P] for P in polys])
lot_bb = np.array([[min(R[0][:, 0].min() for R in rr), min(R[0][:, 1].min() for R in rr),
                    max(R[0][:, 0].max() for R in rr), max(R[0][:, 1].max() for R in rr)] for rr in lots])
blds = []
H = np.frombuffer(base64.b64decode(t['houses']), np.int16).astype(float)
for i in range(0, len(H), 10):
    x, z, w, d, th = H[i] / 4, H[i + 1] / 4, H[i + 2] / 10, H[i + 3] / 10, math.radians(H[i + 4] / 10)
    c, s = math.cos(th), math.sin(th)
    blds.append(np.array([(x + lx * c + lz * s, z - lx * s + lz * c) for lx, lz in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2))]))
for b in t['buildings']:
    p = np.array(b['p'], float).reshape(-1, 2) / 10
    if len(p) >= 3:
        blds.append(p)
bld_bb = np.array([[b[:, 0].min(), b[:, 1].min(), b[:, 0].max(), b[:, 1].max()] for b in blds])
roads = []
for idx, r in enumerate(t['roads']):
    p = np.array(r[5], float).reshape(-1, 2) / 10
    if len(p) >= 2:
        roads.append(dict(i=idx, cls=r[0], flags=r[2], w=r[3] / 10, p=p))
car_roads = [r for r in roads if r['cls'] <= 3 and not r['flags'] & 1]
by_i = {r['i']: r for r in roads}


def read_tiles(R, C):
    K = np.full((N, N), OTHER, np.uint8); D = np.zeros((N, N), bool); Gr = np.zeros((N, N), bool); have = np.zeros((N, N), bool)
    for r in range(-1, 5):
        for c in range(-1, 5):
            fn = os.path.join(SURF, f'{R + r}_{C + c}.webp')
            y0, x0 = MARGIN + r * RES, MARGIN + c * RES
            ys, xs = slice(max(0, y0), min(N, y0 + RES)), slice(max(0, x0), min(N, x0 + RES))
            if not os.path.exists(fn) or ys.start >= ys.stop or xs.start >= xs.stop:
                continue
            b = np.array(Image.open(fn).convert('RGB'))[ys.start - y0:ys.stop - y0, xs.start - x0:xs.stop - x0]
            k = np.argmax(b, 2) + 1; k[b.max(2) < 128] = OTHER
            K[ys, xs] = k; D[ys, xs] = (b[..., 0] & 1) > 0; Gr[ys, xs] = (b[..., 1] & 1) > 0; have[ys, xs] = True
    return K, D, Gr, have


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



stats = defaultdict(int)


def design(R, C):
    st = defaultdict(int)
    X0 = C * BS - MARGIN * MPP; Z0 = R * BS - MARGIN * MPP
    X1, Z1 = X0 + N * MPP, Z0 + N * MPP
    px = lambda x, z: ((x - X0) / MPP, (z - Z0) / MPP)
    pts = lambda P: [px(x, z) for x, z in P]
    K, D, Gr, have = read_tiles(R, C)
    if not (D & have).any():
        return None
    # properties and buildings
    im = Image.new('I', (N, N)); d = ImageDraw.Draw(im)
    for li in np.flatnonzero((lot_bb[:, 2] >= X0) & (lot_bb[:, 0] <= X1) & (lot_bb[:, 3] >= Z0) & (lot_bb[:, 1] <= Z1)):
        for P in lots[li]:
            d.polygon(pts(P[0]), fill=int(li) + 1)
            for h in P[1:]:
                d.polygon(pts(h), fill=0)
    lotm = np.array(im); street = lotm == 0
    im = Image.new('1', (N, N)); d = ImageDraw.Draw(im)
    for bi in np.flatnonzero((bld_bb[:, 2] >= X0) & (bld_bb[:, 0] <= X1) & (bld_bb[:, 3] >= Z0) & (bld_bb[:, 1] <= Z1)):
        d.polygon(pts(blds[bi]), fill=1)
    roof = np.array(im)
    Cf = (K == ASPH) & street
    dk = ndi.distance_transform_edt(~Cf) * MPP
    V = street & ~Cf & ~roof & (dk <= 15) & D
    if not V.any():
        return None
    # ---- the old verge: keep the crossovers and paved shop fronts, the rest is lawn
    # (not the medians and islands between carriageways: concrete closed in by asphalt within 5 m, as inv_divided_ground.py draws)
    between = ndi.binary_closing(Cf, structure=np.ones((3, 3)), iterations=int(round(2.6 / MPP))) & ~Cf
    paved = ((K == CONC) | (K == ASPH)) & V & ~between
    seeds = (~street & ((K == CONC) | (K == ASPH) | roof)) & ndi.binary_dilation(street, iterations=3)
    keep = np.zeros((N, N), bool)
    front = seeds.copy()
    for _ in range(int(16 / MPP)):
        # down towards the kerb only (a path along the verge is level, so it isn't followed)
        nb = ndi.grey_dilation(np.where(front | keep, dk, -1.0), size=3)
        grow = paved & ~keep & (ndi.binary_dilation(front | keep) ) & (dk < nb - 0.12)
        if not grow.any():
            break
        keep |= grow; front = grow
    keep = ndi.binary_closing(keep, iterations=2) & paved
    # a crossover reaches the kerb: what doesn't is an old path's piece
    lab, n = ndi.label(keep)
    if n:
        mins = ndi.minimum(dk, lab, np.arange(1, n + 1))
        keep &= np.isin(lab, np.flatnonzero(np.asarray(mins) <= 0.6) + 1)
    old_path_px = int((paved & ~keep).sum())
    K[paved & ~keep] = LAWN
    st['old paving to lawn m2'] = int(old_path_px * A)
    return K, D, Gr, have, st


for R, C in (ONLY or SQUARES):
    res = design(R, C)
    if res is None:
        print(json.dumps({'square': [R, C], 'skipped': True}), flush=True)
        continue
    K, D, Gr, have, st = res
    for k_, v_ in st.items():
        stats[k_] += v_
    print(json.dumps({'square': [R, C], **st}), flush=True)
    pal = np.array([[150, 110, 70], [110, 170, 90], [70, 70, 75], [215, 212, 200], [40, 40, 40]], np.uint8)
    Image.fromarray(pal[np.where(D, K, 4)[MARGIN:-MARGIN:4, MARGIN:-MARGIN:4]]).save(f'{WORK}/P_{R}_{C}.png')
    if not WRITE:
        continue
    F = encode(K, D, Gr)[MARGIN:-MARGIN, MARGIN:-MARGIN]
    for r in range(4):
        for c in range(4):
            br, bc = R + r, C + c
            fn = os.path.join(SURF, f'{br}_{bc}.webp')
            if br not in ROWS or bc not in COLS or not os.path.exists(fn):
                continue
            Image.fromarray(F[r * RES:(r + 1) * RES, c * RES:(c + 1) * RES], 'RGB').save(fn, lossless=True, method=6)
print(json.dumps({'total': stats}), flush=True)
