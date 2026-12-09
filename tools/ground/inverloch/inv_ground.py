"""Inverloch's ground plan round the town centre, designed at 0.2 m from the plan alone, the way Moorooka's suburb was
(tools/ground/suburb_ground.py): street lines and widths (town.json), property boundaries (Vicmap Parcel, State of
Victoria, CC BY 4.0), buildings and trees. No imagery is used for the ground.

  python3 inv_ground.py <town.json> <parcels.geojson> <out dir> <work dir> [--only R,C ...] [--write]

Ash, 9 December 2026: "Up close I prefer the look of the terrain in moorooka", then "Do 2 not in the town centre but the
areas just around it".

The blocks are 204.8 m squares of 1024 px on a grid from the model's origin: block <row>_<col> covers x from col x 204.8,
z from row x 204.8. They are designed 4 x 4 at a time, each square with 64 m of its neighbours round it. Each block is
an RGB WebP: lawn, asphalt and concrete as 128 + 80 x signed distance (m), as Moorooka's, and in the lowest bit of red
whether the ground there is designed (1) or left to the ground picture (0): parks, reserves, the foreshore, bush, unmade road
reserves, the town centre and anything without a property boundary keep the picture.

What differs from Moorooka:
- footpaths: on both sides of highways and connectors, on the wider-verge side of a local street when that verge is
  2.8 m or more (which Inverloch streets have one is not surveyed);
- a lot with nothing built on it keeps the picture (Moorooka draws it as lawn): here it is as often dune or bush;
- no pools, railway or sports fields.
"""
import base64, json, math, os, sys
from collections import defaultdict
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from shapely.geometry import Polygon

args = sys.argv[1:]
TOWN, PARCELS, SURF, WORK = args[:4]
WRITE = '--write' in args
PATCH = args[args.index('--patch-from') + 1] if '--patch-from' in args else None
ONLY = [tuple(map(int, a.split(','))) for a in args[args.index('--only') + 1:] if ',' in a] if '--only' in args else None
os.makedirs(WORK, exist_ok=True); os.makedirs(SURF, exist_ok=True)

t = json.load(open(TOWN))
meta = t['meta']; SX, SZ = meta['size']; o, mpd = meta['origin'], meta['metresPerDegree']
BS = 204.8                               # a block's side (m)
RES = 1024
MX = MZ = MPP = BS / RES                 # 0.2 m a pixel
A = MX * MZ
MARGIN = 320                             # pixels of neighbouring ground round each square (64 m)
N = 4 * RES + 2 * MARGIN
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
# the blocks designed: the whole town, about 6 km by 2.5 km (rows and columns of the block grid). It was round the town
# centre only, about 2 km by 1.6 km (rows -6 to 1, columns -6 to 3), and Norman Road had no grass (Ash, 10 December 2026:
# "the grass needs to stretch out further as at Norman Rd the grass is not there. Anywhere except the massive open paddocks
# should have grass")
ROWS, COLS = range(-7, 5), range(-15, 15)
SQUARES = [(R, C) for R in range(-7, 5, 4) for C in range(-15, 15, 4)]
# a holding left to the picture bigger than this is a paddock that keeps it, grass and all (no grass bit)
PADDOCK = 20000


def h01(*k):
    """A fixed fraction 0..1 from a few numbers: the same property makes the same choices every time."""
    v = 2166136261
    for x in k:
        v = ((v ^ (int(x) & 0xffffffff)) * 16777619) & 0xffffffff
    v ^= v >> 13; v = (v * 1274126177) & 0xffffffff; v ^= v >> 16
    return v / 4294967296


def model(lo, la):
    return ((lo - o[0]) * mpd[0], -(la - o[1]) * mpd[1])


# ---------------------------------------------------------------- the plan, once
lots = []        # (rings in model metres, crown)
for f in json.load(open(PARCELS))['features']:
    pr = f['properties']
    if pr.get('parcel_road') == 'Y':
        continue
    g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    rings = [[np.array([model(lo, la) for lo, la in R]) for R in P] for P in polys]
    lots.append((rings, pr.get('parcel_crown_status')))
lot_bb = np.array([[min(R[0][:, 0].min() for R in rr), min(R[0][:, 1].min() for R in rr),
                    max(R[0][:, 0].max() for R in rr), max(R[0][:, 1].max() for R in rr)] for rr, _ in lots])

blds = []        # (outline, kind: 0 house, 1 shed, 2 large, area)
H = np.frombuffer(base64.b64decode(t['houses']), np.int16).astype(float)
for i in range(0, len(H), 10):
    x, z, w, d, th = H[i] / 4, H[i + 1] / 4, H[i + 2] / 10, H[i + 3] / 10, math.radians(H[i + 4] / 10)
    c, s = math.cos(th), math.sin(th)
    p = np.array([(x + lx * c + lz * s, z - lx * s + lz * c) for lx, lz in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2))])
    blds.append((p, 1 if H[i + 5] == 1 else (2 if w * d > 450 else 0), w * d))
for b in t['buildings']:
    p = np.array(b['p'], float).reshape(-1, 2) / 10
    if len(p) < 3:
        continue
    area = abs(float(np.dot(p[:, 0], np.roll(p[:, 1], 1)) - np.dot(p[:, 1], np.roll(p[:, 0], 1)))) / 2
    blds.append((p, 2 if area > 150 else 0, area))
# Norman Road's houses as the model stands them (ai-forge inverloch3d normanSurvey.ts and designed.ts): the made-up houses
# there are replaced by the surveyed ones, so each lot's driveway and lawn go with the real house. NORMAN is that list, made
# from the model's source with --norman <json> (see the README); without it, the made-up ones stay.
if '--norman' in args:
    nj = json.load(open(args[args.index('--norman') + 1]))
    gone = set(nj['replaced'])
    blds = [b for i, b in enumerate(blds) if not (i < len(H) // 10 and i in gone)]
    for r in nj['roofs']:
        p = np.array(r['roof'], float).reshape(-1, 2)
        area = abs(float(np.dot(p[:, 0], np.roll(p[:, 1], 1)) - np.dot(p[:, 1], np.roll(p[:, 0], 1)))) / 2
        blds.append((p, 0 if r['kind'] == 'house' else 1, area))
    for x, z, w, d, th in nj['boxes']:
        c, s_ = math.cos(th), math.sin(th)
        p = np.array([(x + lx * c + lz * s_, z - lx * s_ + lz * c) for lx, lz in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2))])
        blds.append((p, 0 if w * d >= 40 else 1, w * d))
bld_bb = np.array([[b[0][:, 0].min(), b[0][:, 1].min(), b[0][:, 0].max(), b[0][:, 1].max()] for b in blds])

# the beach and the water keep the picture: no grass bit there (Ash, 10 December 2026: "we've covered the beach in grass. Undo
# that. The sand was previously perfect as it was"). From the model's own ground picture and heights (town3d/ground.webp,
# height.png beside town.json): sand (warm, pale, not grey) below 8 m within 150 m of the water, closed over 14 m so the darker
# bands across a beach (wet sand, weed) are beach too, and everything below the water line.
_dir = os.path.dirname(os.path.abspath(TOWN))
_g = np.asarray(Image.open(os.path.join(_dir, 'ground.webp')).convert('RGB')).astype(np.float32) / 255
_h = np.asarray(Image.open(os.path.join(_dir, 'height.png')).convert('RGB')).astype(np.int32)
_hm = ((_h[..., 0] << 8) | _h[..., 1]) / meta['heightScale'] - meta['heightOffset']
_H = np.asarray(Image.fromarray(_hm.astype(np.float32), 'F').resize((_g.shape[1], _g.shape[0]), Image.BILINEAR))
_lin = np.where(_g <= 0.04045, _g / 12.92, ((_g + 0.055) / 1.055) ** 2.4)
_q = np.sqrt(np.stack([ndi.uniform_filter(_lin[..., i], 3) for i in range(3)], -1))
_lum = _q.mean(-1)
_ss = lambda a, b, x: (lambda t_: t_ * t_ * (3 - 2 * t_))(np.clip((x - a) / (b - a), 0, 1))
_grey = 1 - _ss(0.035, 0.06, (_q.max(-1) - _q.min(-1)) / np.maximum(_lum, 0.05) * 0.25)
_warm = _ss(0.02, 0.05, _q[..., 0] - _q[..., 1]) * _ss(0.03, 0.07, _q[..., 0] - _q[..., 2])
_water = _H < -0.6
_sand = ndi.binary_opening((_warm * _ss(0.30, 0.40, _lum) * (1 - _grey) > 0.4) & (_H < 8.0), iterations=1)
_lab, _ = ndi.label(_sand)
_keep = np.unique(_lab[ndi.binary_dilation(_water, iterations=75) & _sand]); _keep = _keep[_keep > 0]
_beach = np.isin(_lab, _keep)
_beach = (ndi.binary_closing(_beach | _water, iterations=7) & (_H < 4.0) & ~_water) | _beach
SHORE = ndi.binary_fill_holes(_beach | _water) | _beach   # (the picture's pixels: about 2 m)
GPX = (_g.shape[1] / SX, _g.shape[0] / SZ)
del _g, _h, _hm, _H, _lin, _q, _lum, _grey, _warm, _water, _sand, _lab, _keep, _beach


def shore_at(X0, Z0, n):
    """The beach-and-water mask on a block's 0.2 m grid (n x n from X0, Z0)."""
    xs = ((X0 + (np.arange(n) + 0.5) * MX + SX / 2) * GPX[0]).astype(int)
    zs = ((Z0 + (np.arange(n) + 0.5) * MZ + SZ / 2) * GPX[1]).astype(int)
    xs = np.clip(xs, 0, SHORE.shape[1] - 1); zs = np.clip(zs, 0, SHORE.shape[0] - 1)
    return SHORE[np.ix_(zs, xs)]

roads = []
for idx, r in enumerate(t['roads']):
    p = np.array(r[5], float).reshape(-1, 2) / 10
    if len(p) >= 2:
        roads.append(dict(i=idx, cls=r[0], flags=r[2], w=r[3] / 10, p=p))
car_roads = [r for r in roads if r['cls'] <= 3 and not r['flags'] & 1]
by_i = {r['i']: r for r in roads}
trees = np.frombuffer(base64.b64decode(t['trees']), np.int16).reshape(-1, 3)[:, :2] / 4

# the town centre stood in by the app (app.html TOWN_BLOCK, in the town's own metres), and 15 m round it, keep the picture
TOWN_BLOCK = [[[-57, -73], [51.4, -73], [35.17, 49.85], [-57, 38.9]], [[44.33, -19.5], [97, -12.9], [97, 57.2], [35.17, 49.85]],
              [[-57, 38.9], [57.1, 52.46], [55.2, 76.2], [40.5, 87.6], [-57, 70.5]]]
town_ll = lambda x, z: (145.72774 + x / (111320 * math.cos(38.63351 * math.pi / 180)), -38.63351 - z / 110540)
CENTRE = [Polygon([model(*town_ll(x, z)) for x, z in P]).buffer(15) for P in TOWN_BLOCK]
TOWN_CENTRE_AT, TOWN_CENTRE_REACH = (-200, -420), 320   # the shops round A'Beckett, Williams and Reilly Streets and Ramsey Boulevard

# which property each building stands on: by its centre, on a 0.5 m map of the properties (the designed area only)
GX0, GZ0 = COLS[0] * BS - 100, ROWS[0] * BS - 100
G = 0.5
GW, GH = int((len(COLS) * BS + 200) / G), int((len(ROWS) * BS + 200) / G)
gim = Image.new('I', (GW, GH)); gd = ImageDraw.Draw(gim)
for li, (rings, _) in enumerate(lots):
    for P in rings:
        gd.polygon([((x - GX0) / G, (z - GZ0) / G) for x, z in P[0]], fill=li + 1)
        for h in P[1:]:
            gd.polygon([((x - GX0) / G, (z - GZ0) / G) for x, z in h], fill=0)
glot = np.array(gim)


def lot_at(x, z):
    a, b = int((x - GX0) / G), int((z - GZ0) / G)
    return int(glot[b, a]) - 1 if 0 <= a < GW and 0 <= b < GH else -1


on_lot = defaultdict(list)
for bi, (p, kind, area) in enumerate(blds):
    c = p.mean(0)
    li = lot_at(*c)
    if li >= 0:
        on_lot[li].append(bi)
lot_class = {}
farm = set()
lot_areas = {}
for li in range(len(lots)):
    bs = on_lot.get(li, [])
    big = [b for b in bs if blds[b][1] == 2 or blds[b][2] > 450]
    homes = sorted([b for b in bs if blds[b][1] == 0 and blds[b][2] >= 40], key=lambda b: -blds[b][2])
    rings_, crown = lots[li]
    lot_area = sum(Polygon(P[0]).area for P in rings_)
    lot_areas[li] = lot_area
    if not crown and lot_area > 6000 and not big:
        farm.add(li)                # a paddock or other big holding: its picture stays, grass and all
    if crown or (lot_area > 6000 and not big):
        lot_class[li] = 'open'      # crown land (the foreshore, reserves) and big holdings: the picture knows them
    elif big:
        lot_class[li] = 'large'
    elif not homes:
        lot_class[li] = 'open'
    else:
        main = blds[homes[0]][2]
        lot_class[li] = 'units' if sum(blds[b][2] > 0.6 * main for b in homes) >= 2 and main < 300 else 'house'
# the town centre: every shop, office or hall within reach of it, its outline taken together (a hull per group), 20 m round
from shapely.ops import unary_union
shops = []
for li, c_ in lot_class.items():
    if c_ != 'large':
        continue
    P = Polygon(lots[li][0][0][0])
    if P.centroid.distance(Polygon([(TOWN_CENTRE_AT[0] + 1, TOWN_CENTRE_AT[1]), (TOWN_CENTRE_AT[0], TOWN_CENTRE_AT[1] + 1), TOWN_CENTRE_AT]).centroid) < TOWN_CENTRE_REACH:
        shops.append(P.buffer(20))
if shops:
    u = unary_union(shops)
    CENTRE += [g_.convex_hull for g_ in (u.geoms if hasattr(u, 'geoms') else [u])]
log = dict(classes={k: sum(1 for v in lot_class.values() if v == k) for k in ('house', 'units', 'large', 'open')})
print(json.dumps(log), flush=True)


def design(R, C):
    st = defaultdict(int)
    frames = []
    X0 = C * BS - MARGIN * MX
    Z0 = R * BS - MARGIN * MZ
    X1, Z1 = X0 + N * MX, Z0 + N * MZ

    def px(x, z):
        return ((x - X0) / MX, (z - Z0) / MZ)

    def pts(P):
        return [px(x, z) for x, z in P]

    def touches(b):
        return not (b[2] < X0 or b[0] > X1 or b[3] < Z0 or b[1] > Z1)

    # properties, numbered by their place in `lots` (+1)
    im = Image.new('I', (N, N)); d = ImageDraw.Draw(im)
    here = [li for li in range(len(lots)) if touches(lot_bb[li])]
    for li in here:
        for P in lots[li][0]:
            d.polygon(pts(P[0]), fill=li + 1)
            for h in P[1:]:
                d.polygon(pts(h), fill=0)
    lotm = np.array(im)
    street = lotm == 0
    # buildings, numbered
    im = Image.new('I', (N, N)); d = ImageDraw.Draw(im)
    for bi in np.flatnonzero((bld_bb[:, 2] >= X0) & (bld_bb[:, 0] <= X1) & (bld_bb[:, 3] >= Z0) & (bld_bb[:, 1] <= Z1)):
        d.polygon(pts(blds[bi][0]), fill=int(bi) + 1)
    bid = np.array(im)
    roof = bid > 0
    # carriageways, and each street's centre line (to tell which street a verge belongs to)
    cw = Image.new('1', (N, N)); dc = ImageDraw.Draw(cw)
    cl = Image.new('I', (N, N)); dcl = ImageDraw.Draw(cl)
    lane = Image.new('L', (N, N)); dl = ImageDraw.Draw(lane)
    for r in roads:
        q = pts(r['p'])
        xs = [a for a, b in q]; ys = [b for a, b in q]
        if max(xs) < -50 or min(xs) > N + 50 or max(ys) < -50 or min(ys) > N + 50 or r['flags'] & 1:
            continue
        if r['cls'] <= 3:
            wp = max(1.0, r['w'] - 0.6) / MPP   # (a little inside the model's own road, so the verge's lawn runs under its edge)
            dc.line(q, fill=1, width=max(1, int(round(wp))))
            for a in q:
                dc.ellipse([a[0] - wp / 2, a[1] - wp / 2, a[0] + wp / 2, a[1] + wp / 2], fill=1)
            dcl.line(q, fill=r['i'] + 1, width=1)
        else:
            kind_, w = {4: (ASPH, max(r['w'], 3.5)), 5: (OTHER + 10, 2.5), 7: (CONC, 1.8)}.get(r['cls'], (CONC, 1.8))
            dl.line(q, fill=kind_ + 1, width=max(1, int(round(w / MPP))))
    Craw = np.array(cw); cl = np.array(cl); lane = np.array(lane)

    K = np.full((N, N), LAWN, np.uint8)
    D = np.ones((N, N), bool)                     # designed (True) or the ground picture
    # where the ground is left to the picture, may the model draw it as grass wherever the picture is green? Everywhere but
    # paddocks and the town centre (Ash, 9 December 2026: "it's missing a lot of grass ... Could this perhaps just replace the
    # big photo in parts?"): reserves, empty lots, the foreshore's grass and unmade road reserves
    Gr = np.ones((N, N), bool)
    # rounded corners where streets meet, on street land only, and only at the corners: closing every gap under 10 m paved the
    # grass between a street and the service roads beside it (Williams Street) and left wedges of asphalt at junctions (Ash, 9
    # December 2026: "Lots of issues with roads and paths")
    cn = Image.new('1', (N, N)); dcn = ImageDraw.Draw(cn)
    ends_ = defaultdict(list)
    for r in car_roads:
        for e in (r['p'][0], r['p'][-1]):
            ends_[tuple(np.round(e, 0))].append(r['w'])
    for (x, z), ws in ends_.items():
        if len(ws) >= 2:
            a, b_ = px(x, z); rr_ = (max(ws) / 2 + 4.0) / MPP
            dcn.ellipse([a - rr_, b_ - rr_, a + rr_, b_ + rr_], fill=1)
    corner = np.array(cn)
    d1 = ndi.distance_transform_edt(~Craw) * MPP
    closed = ndi.distance_transform_edt(d1 <= 3.0) * MPP > 3.0
    Cf = Craw | (closed & street & ~roof & corner)
    # (what the old closing paved and this doesn't: --patch-from mends only that in blocks already made)
    unpaved = (ndi.distance_transform_edt(d1 <= 5.0) * MPP > 5.0) & street & ~roof & ~Cf
    del d1, closed
    dk = ndi.distance_transform_edt(~Cf) * MPP
    K[Cf] = ASPH

    # ---- verges and footpaths
    V = street & ~Cf & ~roof & (dk <= 15)
    _, (iy, ix) = ndi.distance_transform_edt(cl == 0, return_indices=True)
    rid = cl[iy, ix] - 1
    del iy, ix
    vy, vx = np.nonzero(V)
    vr = rid[vy, vx]
    side = np.zeros(len(vy), np.int8)
    order = np.argsort(vr, kind='stable'); vrs = vr[order]
    for r in car_roads:
        a0, a1 = np.searchsorted(vrs, [r['i'], r['i'] + 1])
        if a1 <= a0:
            continue
        sel = order[a0:a1]
        Pp = np.array(pts(r['p']))
        seg = np.diff(Pp, axis=0); L = np.hypot(*seg.T)
        Q = np.stack([vx[sel], vy[sel]], 1).astype(np.float64)
        best = np.full(len(sel), np.inf); bside = np.zeros(len(sel), np.int8)
        for kk in range(len(seg)):
            if L[kk] == 0:
                continue
            u = np.clip(((Q - Pp[kk]) @ seg[kk]) / L[kk] ** 2, 0, 1)
            cc = Pp[kk] + u[:, None] * seg[kk]
            dd = np.hypot(*(Q - cc).T)
            m = dd < best
            best[m] = dd[m]
            bside[m] = np.sign(seg[kk][0] * (Q[m, 1] - Pp[kk][1]) - seg[kk][1] * (Q[m, 0] - Pp[kk][0]))
        side[sel] = bside
    keys = vr.astype(np.int64) * 2 + (side > 0)
    uk, inv = np.unique(keys, return_inverse=True)
    inv = inv.ravel()
    dkv = dk[vy, vx]
    # each side's verge: about twice the median distance of its verge from the kerb (Inverloch: footpaths not surveyed)
    srt = np.lexsort((dkv, inv)); starts = np.searchsorted(inv[srt], np.arange(len(uk)))
    ends = np.append(starts[1:], len(srt))
    vw = np.array([2 * dkv[srt[(a + b) // 2]] if b > a else 0.0 for a, b in zip(starts, ends)], np.float32)
    off_k = np.zeros(len(uk), np.float32)
    wide = {int(key): float(w_) for key, w_ in zip(uk, vw)}
    for j, key in enumerate(uk):
        ri, right = int(key // 2), bool(key % 2)
        r = by_i.get(ri)
        if r is None or vw[j] < 2.0:
            continue
        other = wide.get(ri * 2 + (0 if right else 1), 0.0)
        if r['cls'] <= 2 or (vw[j] >= 2.8 and (vw[j] > other or (vw[j] == other and right))):
            off_k[j] = min(2.3, max(1.3, vw[j] / 2))
    path_off = off_k[inv]
    band_own = (path_off > 0) & (np.abs(dkv - path_off) <= 0.65)
    band_any = np.abs(dkv - np.where(path_off > 0, path_off, 2.3)) <= 0.65
    node_w = defaultdict(list)
    for r in car_roads:
        for e in (r['p'][0], r['p'][-1]):
            node_w[tuple(np.round(e, 0))].append(r['w'])
    nd = Image.new('1', (N, N)); dn = ImageDraw.Draw(nd)
    for (x, z), ws in node_w.items():
        if len(ws) < 2:
            continue
        a, b_ = px(x, z); rr_ = (max(ws) / 2 + 5.0 + 3) / MPP
        dn.ellipse([a - rr_, b_ - rr_, a + rr_, b_ + rr_], fill=1)
    near_node = np.array(nd)
    Bown = np.zeros((N, N), bool); Bown[vy[band_own], vx[band_own]] = True
    Bany = np.zeros((N, N), bool); Bany[vy[band_any], vx[band_any]] = True
    allowed = Bany & near_node
    Pth = Bown.copy()
    for _ in range(60):  # up to 12 m round a corner
        grow = ndi.binary_dilation(Pth) & allowed & ~Pth
        if not grow.any():
            break
        Pth |= grow
    del Bown, Bany, allowed, near_node, band_own, band_any

    # shopfronts: where a large building stands within 1.5 m of the street, its verge is paved to the property line
    big_lot = np.zeros(len(lots) + 1, bool)
    for li in here:
        big_lot[li + 1] = lot_class[li] == 'large'
    d_street = ndi.distance_transform_edt(~street) * MPP
    shop = roof & big_lot[lotm] & (d_street <= 1.5)
    if shop.any():
        ds = ndi.distance_transform_edt(~shop) * MPP
        _, (ly, lx) = ndi.distance_transform_edt(street, return_indices=True)   # nearest property pixel
        q_shop = ds[ly, lx] <= 2.0
        paved = V & q_shop & big_lot[lotm[ly, lx]]
        K[paved] = CONC
        st['shopfront m2'] = int(paved.sum() * A)
        del ds, ly, lx, q_shop, paved
    K[Pth] = CONC
    st['footpath m2'] = int(Pth.sum() * A)

    # ---- properties
    near_st = ndi.binary_dilation(V, iterations=int(round(0.8 / MPP)))
    tim = Image.new('L', (N, N)); dt_ = ImageDraw.Draw(tim)
    inwin = (trees[:, 0] > X0) & (trees[:, 0] < X1) & (trees[:, 1] > Z0) & (trees[:, 1] < Z1)
    for x, z in trees[inwin]:
        a, b_ = px(x, z); rr_ = 3.2 / MPP
        dt_.ellipse([a - rr_, b_ - rr_, a + rr_, b_ + rr_], fill=1)
    under = np.array(tim) > 0
    # how thick the trees stand: five or more in a 15 m square round each 5 m cell
    tg = np.zeros((N // 25 + 1, N // 25 + 1), np.float32)
    for x, z in trees[inwin]:
        a, b_ = px(x, z); tg[int(b_ // 25), int(a // 25)] += 1
    thick = np.kron(ndi.uniform_filter(tg, 3, mode='constant') * 9 >= 5, np.ones((25, 25), bool))[:N, :N]
    del tg, tim

    def large_yard(own, area, box, y0, x0):
        """Sealed ground round a shop, works, hall or school: (asphalt, concrete). The whole property is asphalt if it is
        small or mostly built on; else each building's rectangle widened by 12 m. On grounds over 8,000 m2 (schools,
        clubs) the rest is lawn: 6 m of asphalt round the big buildings, a 2 m concrete apron round the small ones."""
        built = sum(blds[b][2] for b in own)
        h_, w_ = box[0].stop - box[0].start, box[1].stop - box[1].start
        if area <= 4000 or built >= 0.3 * area:
            return np.ones((h_, w_), bool), np.zeros((h_, w_), bool)
        out = []
        for small in (False, True):
            im_ = Image.new('1', (w_, h_)); d_ = ImageDraw.Draw(im_)
            for b in own:
                if blds[b][2] < 30 or (area > 8000 and (blds[b][2] < 600) != small) or (area <= 8000 and small):
                    continue
                grow = 2.0 if small else 6.0 if area > 8000 else 12.0
                rect = Polygon(blds[b][0]).minimum_rotated_rectangle.buffer(grow, join_style=2)
                d_.polygon([((x - X0) / MX - x0, (z - Z0) / MZ - y0) for x, z in rect.exterior.coords], fill=1)
            out.append(np.array(im_))
        return out[0], out[1] & ~out[0]

    objs = ndi.find_objects(lotm)
    for li1, sl in enumerate(objs, 1):
        if sl is None:
            continue
        li = li1 - 1
        cls_ = lot_class[li]
        m = int(14 / MPP)
        y0, y1 = max(0, sl[0].start - m), min(N, sl[0].stop + m)
        x0, x1 = max(0, sl[1].start - m), min(N, sl[1].stop + m)
        box = (slice(y0, y1), slice(x0, x1))
        mine = lotm[box] == li1
        area = mine.sum() * A
        if area < 30:
            continue
        k = K[box]
        if cls_ == 'open':
            D[box][mine] = False      # nothing built: the ground picture, which knows the dune or bush that is there
            if li in farm and lot_areas[li] > PADDOCK:
                Gr[box][mine] = False   # a massive open paddock keeps its picture, grass and all (Ash, 10 December 2026)
            # (paddocks too now: left to the picture, a paddock beside a lawn was a different green with a hard line between them.
            # Ash, 9 December 2026: "Y grass change colour")
            st['open'] += 1
            continue
        bl = bid[box]
        own = [b for b in on_lot.get(li, [])]
        front = mine & near_st[box]
        if front.sum() * A / 0.8 < 3.0:
            st['no frontage'] += 1
            if cls_ == 'large':
                ya, yc = large_yard(own, area, box, y0, x0)
                k[mine & ~roof[box] & yc] = CONC
                k[mine & ~roof[box] & ya] = ASPH
            continue
        # where a corner property has two frontages, its front is the shorter (if 8 m or more): the house faces it
        fy, fx = np.nonzero(front)
        fr_road = rid[fy + y0, fx + x0]
        if len(np.unique(fr_road)) > 1:
            cnt = {r_: int((fr_road == r_).sum()) for r_ in np.unique(fr_road)}
            ok = [r_ for r_, n_ in cnt.items() if n_ * A / 0.8 >= 8.0]
            pick = min(ok, key=cnt.get) if ok else max(cnt, key=cnt.get)
            keep_ = fr_road == pick
            front = np.zeros_like(front); front[fy[keep_], fx[keep_]] = True
            fy, fx = fy[keep_], fx[keep_]
        yy, xx = np.mgrid[y0:y1, x0:x1]
        cy, cx = np.nonzero(mine)
        f0 = np.array([fx.mean(), fy.mean()]) + [x0, y0]
        inward = np.array([cx.mean() - fx.mean(), cy.mean() - fy.mean()])
        inward /= max(np.hypot(*inward), 1e-6)
        # the property's own axes: from its outline, the one most nearly pointing in from the street
        q = np.stack([cx, cy], 1).astype(float); q -= q.mean(0)
        ev = np.linalg.eigh(np.cov(q.T))[1]
        cand = [ev[:, 0], ev[:, 1], -ev[:, 0], -ev[:, 1]]
        v_dir = max(cand, key=lambda dv: float(dv @ inward))
        if float(v_dir @ inward) < 0.5:
            v_dir = inward   # an odd shape: go straight in from the street
        u_dir = np.array([-v_dir[1], v_dir[0]])
        U = ((xx - f0[0]) * u_dir[0] + (yy - f0[1]) * u_dir[1]) * MPP
        Vv = ((xx - f0[0]) * v_dir[0] + (yy - f0[1]) * v_dir[1]) * MPP
        Vv = Vv - float(np.percentile(Vv[front], 50))
        lu0, lu1 = np.percentile(U[mine], [1, 99])
        verge_here = V[box] & (Vv < 0.5) & (Vv >= -15) & (U >= lu0) & (U <= lu1) & ~Cf[box]
        if cls_ == 'large':
            ya, yc = large_yard(own, area, box, y0, x0)
            k[mine & ~roof[box] & yc] = CONC
            yard = mine & ~roof[box] & ya
            k[yard] = ASPH
            # a strip of lawn along the street, and an entry across the verge where the yard meets it
            strip = yard & (Vv <= 1.5)
            k[strip] = LAWN
            u_yard = U[yard & (Vv <= 4)]
            if len(u_yard) and k[verge_here].size and not (k[verge_here] == CONC).all():
                ue = float(np.median(u_yard))
                ent = (verge_here | strip) & (np.abs(U - ue) <= 3.2) & ~Pth[box]
                k[only_touching(ent, mine)] = ASPH
                st['entries'] += 1
            st['large lots'] += 1
            continue
        # houses and units: lawn, a driveway, and the usual bits
        homes = [b for b in own if blds[b][1] == 0 and blds[b][2] >= 25]
        sheds = [b for b in own if blds[b][1] == 1 and 12 <= blds[b][2] <= 80]
        if not homes:
            continue
        homes.sort(key=lambda b: -blds[b][2])
        house = np.isin(bl, [b + 1 for b in (homes if cls_ == 'units' else homes[:1])])
        if not house.any():
            continue
        hu0, hu1 = np.percentile(U[house], [1, 99])
        hv0, hv1 = float(np.percentile(Vv[house], 2)), float(np.percentile(Vv[house], 98))
        lv1 = float(np.percentile(Vv[mine], 99))
        lot_open = mine & ~house & ~roof[box]
        width = 3.5 if cls_ == 'units' else 3.0
        left, right = hu0 - lu0, lu1 - hu1
        drive_u = v_end = None
        if cls_ == 'units':
            drive_u = lu0 + 0.3 + width / 2 if left >= right else lu1 - 0.3 - width / 2
            v_end = hv1 - 2.0
            st['unit drives'] += 1
        elif hv0 >= 2.0:
            if max(left, right) >= 3.3:
                drive_u = lu0 + 0.3 + width / 2 if left >= right else lu1 - 0.3 - width / 2
                v_end = hv0 + 6.0
                # on to a garage or shed behind, if it stands in line with the driveway
                for b in sheds:
                    sb = bl == b + 1
                    if sb.any():
                        su0, su1 = np.percentile(U[sb], [5, 95])
                        if su0 - 0.5 <= drive_u <= su1 + 0.5:
                            v_end = max(v_end, float(np.percentile(Vv[sb], 3)))
                st['drives beside'] += 1
            else:
                drive_u = hu0 + width / 2 + 0.3 if left >= right else hu1 - width / 2 - 0.3
                v_end = hv0
                st['drives to garage'] += 1
        new = k.copy()
        new[lot_open] = LAWN
        if drive_u is not None:
            v_end = min(v_end, lv1)
            slot = np.abs(U - drive_u) <= width / 2
            drive = slot & lot_open & (Vv <= v_end) & (Vv >= -0.5)
            new[drive] = CONC
            flare = width / 2 + np.clip(-Vv - 1.0, 0, 1.0) * 0.5
            cross = verge_here & (np.abs(U - drive_u) <= flare)
            new[only_touching(cross, drive)] = CONC
        else:
            slot = np.zeros_like(mine)
        h = h01(li, 7)
        cu = (hu0 + hu1) / 2
        st_path = st_bed = st_patio = False
        # a path from the street to the front door, unless the driveway is right there
        if cls_ == 'house' and hv0 >= 3.0 and h < 0.6 and (drive_u is None or abs(cu - drive_u) > width / 2 + 1.6):
            walk = lot_open & (np.abs(U - cu) <= 0.55) & (Vv <= hv0 + 0.3) & (Vv >= -0.3)
            new[walk] = CONC
            st['front paths'] += 1
            st_path = True
        # a garden bed along the front of the house
        if h01(li, 11) < 0.65 and hv0 >= 2.5:
            bed = lot_open & (Vv >= hv0 - 1.4) & (Vv < hv0 + 0.4) & (U >= hu0 - 0.4) & (U <= hu1 + 0.4) & (new == LAWN) & ~ndi.binary_dilation(slot, iterations=3)
            new[bed] = OTHER
            st['garden beds'] += 1
            st_bed = True
        # a patio out the back
        if cls_ == 'house' and h01(li, 13) < 0.55 and lv1 - hv1 >= 6:
            hw = min(3.5, (hu1 - hu0) / 2)
            pat = lot_open & (Vv > hv1 - 0.5) & (Vv <= hv1 + 3.0) & (np.abs(U - cu) <= hw)
            new[pat] = CONC
            st['patios'] += 1
            st_patio = True
        # under thick trees at the back, the ground is bush
        new[lot_open & under[box] & thick[box] & (Vv > hv1 + 8) & (new == LAWN)] = OTHER
        upd = mine | (V[box] & (Vv < 0.5) & (Vv >= -15) & (U >= lu0) & (U <= lu1) & ~Pth[box] & (k != CONC))
        k[upd] = new[upd]
        k[Pth[box] & (new == CONC)] = CONC
        st[cls_] += 1
        # the property's frame, for the yard's things (suburb_yards.py): a point is origin + u * U + v * V (metres)
        shift = float(np.percentile(((xx - f0[0]) * v_dir[0] + (yy - f0[1]) * v_dir[1])[front], 50)) * MPP
        ox, oz = X0 + f0[0] * MX + v_dir[0] * shift, Z0 + f0[1] * MZ + v_dir[1] * shift
        if X0 + MARGIN * MX <= X0 + f0[0] * MX < X1 - MARGIN * MX and Z0 + MARGIN * MZ <= Z0 + f0[1] * MZ < Z1 - MARGIN * MZ:
            frames.append(dict(li=li, cls=cls_, o=[round(ox, 2), round(oz, 2)], u=[round(float(u_dir[0]), 4), round(float(u_dir[1]), 4)],
                               v=[round(float(v_dir[0]), 4), round(float(v_dir[1]), 4)], lu=[round(float(lu0), 2), round(float(lu1), 2)],
                               hu=[round(float(hu0), 2), round(float(hu1), 2)], hv=[round(hv0, 2), round(hv1, 2)], lv1=round(lv1, 2),
                               du=None if drive_u is None else round(float(drive_u), 2), dv=None if v_end is None else round(float(v_end), 2),
                               dw=width, path=bool(st_path), bed=bool(st_bed), patio=bool(st_patio)))

    # streets' own paving goes back over whatever a property's design reached
    K[Pth] = CONC
    K[Cf] = ASPH
    # walkways and tracks are the model's own ribbons: nothing to lay here
    # street land: designed only near a carriageway (a verge); an unmade road reserve keeps the picture
    D[street & (dk > 12)] = False
    # the town centre keeps the app's own ground
    im = Image.new('1', (N, N)); dd_ = ImageDraw.Draw(im)
    for P in CENTRE:
        dd_.polygon(pts(list(P.exterior.coords)), fill=1)
    D[np.array(im)] = False
    # the picture's grass and paving are drawn as lawn, asphalt and concrete round the shops too (Ash, 9 December 2026, of Alma
    # Street: "Fix inconsistent grass"), but not on the block the app stands in itself
    im = Image.new('1', (N, N)); dd_ = ImageDraw.Draw(im)
    for P in CENTRE[:len(TOWN_BLOCK)]:
        dd_.polygon(pts(list(P.exterior.coords)), fill=1)
    Gr[np.array(im)] = False
    # outside every property and road reserve's reach (the sea, the inlet): the picture
    D[street & (dk > 12)] = False
    # the beach and the water: the picture, never grass
    Gr[shore_at(X0, Z0, N)] = False
    return K, roof, st, frames, D, Gr, unpaved


def only_touching(m, base):
    """The parts of m that touch base (a crossover runs from its own driveway to the kerb, not on across the street)."""
    lab, n = ndi.label(m)
    if not n:
        return m
    hit = np.unique(lab[ndi.binary_dilation(base, iterations=2) & m])
    return np.isin(lab, hit[hit > 0])


def encode(K, D, Gr):
    out = np.zeros(K.shape + (3,), np.uint8)
    for ch, kind_ in enumerate((LAWN, ASPH, CONC)):
        m = K == kind_
        inside = ndi.distance_transform_edt(m); outside = ndi.distance_transform_edt(~m)
        dd = np.where(m, (inside - 0.5) * MPP, -(outside - 0.5) * MPP).astype(np.float32)
        dd = ndi.gaussian_filter(dd, 1.6)   # (0.32 m: straight edges without the raster's steps and wobbles)
        out[..., ch] = np.clip(np.round(128 + dd * 80), 0, 255).astype(np.uint8)
    # the lowest bit of red: designed (1) or left to the ground picture (0). Lossless, so it survives; a 1/255 step in a
    # distance is 1 cm
    out[..., 0] = (out[..., 0] & 0xFE) | D.astype(np.uint8)
    # the lowest bit of green: where the picture is left, grass may replace it wherever the picture is green
    out[..., 1] = (out[..., 1] & 0xFE) | (Gr & ~D).astype(np.uint8)
    return out


index_path = os.path.join(SURF, 'index.json')
index = json.load(open(index_path)) if os.path.exists(index_path) else {}
tiles = set(index.get('tiles', []))
sizes = 0
for R, C in (ONLY or SQUARES):
    K, roof, st, frames, D, Gr, unpaved = design(R, C)
    if PATCH:
        # keep the blocks already made (their kinds and both bits) and mend only the asphalt the old corners closed over
        K0, D0, G0, have = K.copy(), D.copy(), Gr.copy(), np.zeros((N, N), bool)
        for r in range(-1, 5):
            for c in range(-1, 5):
                fn = os.path.join(PATCH, f'{R + r}_{C + c}.webp')
                y0, x0 = MARGIN + r * RES, MARGIN + c * RES
                ys, xs = slice(max(0, y0), min(N, y0 + RES)), slice(max(0, x0), min(N, x0 + RES))
                if not os.path.exists(fn) or ys.start >= ys.stop or xs.start >= xs.stop:
                    continue
                b = np.array(Image.open(fn).convert('RGB'))[ys.start - y0:ys.stop - y0, xs.start - x0:xs.stop - x0]
                k = np.argmax(b, 2) + 1; k[b.max(2) < 128] = OTHER
                K0[ys, xs] = k; D0[ys, xs] = (b[..., 0] & 1) > 0; G0[ys, xs] = (b[..., 1] & 1) > 0; have[ys, xs] = True
        fix = unpaved & have
        K0[fix] = LAWN   # (grass: the strip between a street and a service road beside it has no footpath down it)
        st['unpaved m2'] = int(fix.sum() * A)
        K = np.where(have, K0, K); D = np.where(have, D0, D)   # (the grass bit as designed now)
    print(json.dumps({'square': [R, C], **st}), flush=True)
    json.dump(frames, open(f'{WORK}/frames_{R}_{C}.json', 'w'))
    # a picture to check by eye, 0.8 m a pixel: lawn green, asphalt dark, concrete pale, other brown, roofs red, picture grey
    # (dark green where the picture may be drawn as grass)
    pal = np.array([[150, 110, 70], [110, 170, 90], [70, 70, 75], [215, 212, 200], [190, 60, 50], [40, 40, 40], [45, 85, 45]], np.uint8)
    Kc = np.where(roof, 4, np.where(D, K, np.where(Gr, 6, 5)))[MARGIN:-MARGIN:4, MARGIN:-MARGIN:4]
    Image.fromarray(pal[Kc]).save(f'{WORK}/K_{R}_{C}.png')
    if not WRITE:
        continue
    F = encode(K, D, Gr)[MARGIN:-MARGIN, MARGIN:-MARGIN]
    for r in range(4):
        for c in range(4):
            br, bc = R + r, C + c
            if br not in ROWS or bc not in COLS:
                continue
            blk = F[r * RES:(r + 1) * RES, c * RES:(c + 1) * RES]
            fn = os.path.join(SURF, f'{br}_{bc}.webp')
            if not ((blk[..., 0] | blk[..., 1]) & 1).any():
                if os.path.exists(fn):
                    os.remove(fn)
                tiles.discard(f'{br}_{bc}')
                continue
            Image.fromarray(blk, 'RGB').save(fn, lossless=True, method=6)
            sizes += os.path.getsize(fn)
            tiles.add(f'{br}_{bc}')
if WRITE:
    index = {'block': BS, 'res': RES, 'tiles': sorted(tiles, key=lambda s: tuple(map(int, s.split('_'))))}
    json.dump(index, open(index_path, 'w'), separators=(',', ':'))
    print(json.dumps({'blocks MB': round(sizes / 1e6, 2), 'blocks listed': len(index['tiles'])}))
