"""Inverloch's footpaths redrawn the way Moorooka's were (tools/ground/lidar/footpaths_osm.py), on the ground plan's blocks.

  python3 inv_paths.py <town.json> <parcels.geojson> <surface dir> <work dir> [--photo <esri tile dir>] [--only R,C ...] [--write]

Ash, 14 December 2026: "fix the footpaths around inverloch, the same way that the agent did in moorooka", then "after updating
footpaths, move things off the footpath like trees and powerpoles etc".

inv_ground.py drew each path as the band of verge at a set distance from the kerb, so it wandered as the verge did, stopped and
started at every driveway and kerb return, and grew blobs round corners. Here, on the blocks already made (town3d/inverloch-surface),
only the verges change:

- Which side of a street has a path: the aerial photo, read as a whole side at a time (Esri's World Imagery, about 0.5 m a pixel):
  a pale band 0.9 to 2.6 m wide at one distance from the kerb along a good part of the side is a path; mown grass with no band is
  none. Where the photo can't tell (trees, shade), the plan's rule stands: both sides of highways and connectors, the wider verge
  of a local street when it is 2.8 m or more.
- Each verge is rebuilt: lawn from the kerb to the property line, with the driveway crossovers kept (paving that runs from a
  driveway or yard on the property straight across to the kerb), and the shop fronts' paved verges.
- The path is drawn as a line parallel to the street's centre line at one distance from the kerb for the whole side (so it runs
  straight), 1.3 m wide, on the verge only (never over a roof or into a property);
- round a corner, where two sides' paths meet, a smooth curve from one to the other (a quadratic curve through where they would
  cross, 4 m each way), and nothing beyond: no stubs, no overshoot.
- Clear of the model's power poles and street lights (2.5 m and 1.6 m out from the street's edge, landmarks.ts): a path between
  runs by the kerb instead, or behind them on a wide verge.
- The trees in town.json standing on a new path are moved off it, onto the grass beside it (written to <work>/trees.json; --write
  puts them in town.json).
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
PHOTO = args[args.index('--photo') + 1] if '--photo' in args else None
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
TREES = np.frombuffer(base64.b64decode(t['trees']), np.int16).reshape(-1, 3).copy()
moved_trees = {}

# ---- the aerial photo (Esri World Imagery, zoom 18), as tiles fetched beforehand into PHOTO (z_x_y.jpg)
O0, O1, K0_, K1_ = o[0], o[1], mpd[0], mpd[1]
PZ = 18


def photo(X0, Z0, n, step=1):
    """The photo over a square n pixels of 0.2 m from (X0, Z0), every `step` pixels: RGB floats, or None."""
    if not PHOTO:
        return None
    m = (n + step - 1) // step
    X = X0 + (np.arange(m) * step + 0.5) * MPP; Zs = Z0 + (np.arange(m) * step + 0.5) * MPP
    lat = O1 - Zs / K1_; lon = O0 + X / K0_
    nn = 2 ** PZ
    fx = (lon + 180) / 360 * nn
    fy = (1 - np.log(np.tan(np.radians(lat)) + 1 / np.cos(np.radians(lat))) / np.pi) / 2 * nn
    tx0, tx1, ty0, ty1 = int(fx.min()), int(fx.max()), int(fy.min()), int(fy.max())
    big = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256, 3), np.float32)
    ok = False
    for a in range(tx0, tx1 + 1):
        for b in range(ty0, ty1 + 1):
            fn = os.path.join(PHOTO, f'{PZ}_{a}_{b}.jpg')
            if os.path.exists(fn):
                try:
                    big[(b - ty0) * 256:(b - ty0 + 1) * 256, (a - tx0) * 256:(a - tx0 + 1) * 256] = np.asarray(Image.open(fn).convert('RGB'), np.float32) / 255
                    ok = True
                except Exception:
                    pass
    if not ok:
        return None
    py, px_ = np.meshgrid((fy - ty0) * 256 - 0.5, (fx - tx0) * 256 - 0.5, indexing='ij')
    return np.stack([ndi.map_coordinates(big[..., c], [py, px_], order=1) for c in range(3)], -1)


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


def offset_line(P, d):
    """A polyline P (model metres) moved d metres to its right (x east, z south: right of the way it runs), mitred."""
    P = np.asarray(P, float); n = len(P)
    seg = np.diff(P, axis=0); L = np.hypot(*seg.T); L[L == 0] = 1e-9
    nrm = np.stack([-seg[:, 1], seg[:, 0]], 1) / L[:, None]   # (in x right, z down, this is to the right of travel)
    out = []
    for i in range(n):
        if i == 0:
            v = nrm[0]
        elif i == n - 1:
            v = nrm[-1]
        else:
            v = nrm[i - 1] + nrm[i]; l = np.hypot(*v)
            v = v / l if l > 1e-9 else nrm[i]
            cosh = max(0.5, float(v @ nrm[i]))
            v = v / cosh
        out.append(P[i] + v * d)
    return np.array(out)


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
    # carriageways as the plan draws them (its asphalt on street land), and the centre lines
    cl = Image.new('I', (N, N)); dcl = ImageDraw.Draw(cl)
    here_roads = []
    for r in car_roads:
        q = pts(r['p']); xs = [a for a, b in q]; ys = [b for a, b in q]
        if max(xs) < -50 or min(xs) > N + 50 or max(ys) < -50 or min(ys) > N + 50:
            continue
        dcl.line(q, fill=r['i'] + 1, width=1); here_roads.append(r)
    cl = np.array(cl)
    Cf = (K == ASPH) & street
    dk = ndi.distance_transform_edt(~Cf) * MPP
    V = street & ~Cf & ~roof & (dk <= 15) & D
    if not V.any():
        return None
    _, (iy, ix) = ndi.distance_transform_edt(cl == 0, return_indices=True)
    rid = cl[iy, ix] - 1
    del iy, ix
    # each verge pixel's street and side
    vy, vx = np.nonzero(V); vr = rid[vy, vx]
    side = np.zeros(len(vy), np.int8)
    order = np.argsort(vr, kind='stable'); vrs = vr[order]
    for r in here_roads:
        a0, a1 = np.searchsorted(vrs, [r['i'], r['i'] + 1])
        if a1 <= a0:
            continue
        sel = order[a0:a1]; Pp = np.array(pts(r['p']))
        seg = np.diff(Pp, axis=0); L = np.hypot(*seg.T)
        Q = np.stack([vx[sel], vy[sel]], 1).astype(np.float64)
        best = np.full(len(sel), np.inf); bside = np.zeros(len(sel), np.int8)
        for kk in range(len(seg)):
            if L[kk] == 0:
                continue
            u = np.clip(((Q - Pp[kk]) @ seg[kk]) / L[kk] ** 2, 0, 1)
            cc = Pp[kk] + u[:, None] * seg[kk]; dd = np.hypot(*(Q - cc).T)
            m = dd < best; best[m] = dd[m]
            bside[m] = np.sign(seg[kk][0] * (Q[m, 1] - Pp[kk][1]) - seg[kk][1] * (Q[m, 0] - Pp[kk][0]))
        side[sel] = bside
    dkv = dk[vy, vx]
    # ---- the old verge: keep the crossovers and paved shop fronts, the rest is lawn
    paved = ((K == CONC) | (K == ASPH)) & V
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
    # ---- each side: its verge width, and is there a path (the photo, else the plan's rule)
    keys = vr.astype(np.int64) * 2 + (side > 0)
    uk, inv = np.unique(keys, return_inverse=True); inv = inv.ravel()
    srt = np.lexsort((dkv, inv)); starts = np.searchsorted(inv[srt], np.arange(len(uk))); ends = np.append(starts[1:], len(srt))
    vw = np.array([2 * dkv[srt[(a + b) // 2]] if b > a else 0.0 for a, b in zip(starts, ends)], np.float32)
    wide = {int(k): float(w) for k, w in zip(uk, vw)}
    # the photo sits a few metres off the plan here and there (as OpenStreetMap did on Moorooka): the shift that best lays its
    # dark road surfaces over the plan's carriageways, over this square and its margin, found by correlation at 0.8 m
    ph, shift = None, (0.0, 0.0)
    if PHOTO:
        lo = photo(X0, Z0, N, 4)
        if lo is not None:
            lum4 = lo.mean(-1); sat4 = (lo.max(-1) - lo.min(-1)) / np.maximum(lo.max(-1), 0.05)
            road4 = ((lum4 < 0.42) & (sat4 < 0.25)).astype(np.float32); road4 -= road4.mean()
            plan4 = Cf[::4, ::4][:road4.shape[0], :road4.shape[1]].astype(np.float32); plan4 -= plan4.mean()
            F = np.fft.irfft2(np.fft.rfft2(road4) * np.conj(np.fft.rfft2(plan4)), road4.shape)
            m = 10   # up to 8 m each way
            sub = np.roll(np.roll(F, m, 0), m, 1)[:2 * m + 1, :2 * m + 1]
            iy, ix = np.unravel_index(np.argmax(sub), sub.shape)
            # (only a clear best: the photo's dark also takes in shade and roofs, so a flat match is no reason to move it)
            if sub[iy, ix] > sub[m, m] + 0.08 * abs(sub[m, m]):
                shift = ((ix - m) * 4 * MPP, (iy - m) * 4 * MPP)
            st['photo shift m'] = [round(shift[0], 1), round(shift[1], 1)]
            ph = photo(X0 + shift[0], Z0 + shift[1], N, 1)
    if ph is not None:
        mx_, mn_ = ph.max(-1), ph.min(-1); lum = ph.mean(-1)
        sat = (mx_ - mn_) / np.maximum(mx_, 0.05)
        pale = (lum > 0.52) & (sat < 0.22)                                    # concrete: bright and grey
        green = (ph[..., 1] > ph[..., 0] * 1.04) & (ph[..., 1] > ph[..., 2] * 1.08) & (lum > 0.22) & (lum < 0.62)
        dark = lum < 0.20                                                      # shade, canopy: can't tell
        del mx_, mn_, sat
    decide = {}; calls = []
    for j, key in enumerate(uk):
        ri, right = int(key // 2), bool(key % 2)
        r = by_i.get(ri)
        if r is None or vw[j] < 2.0 or r['flags'] & 4:
            continue   # (nor the divided highway's carriageways: inv_divided_ground.py drew those, out of town with no path)
        other = wide.get(ri * 2 + (0 if right else 1), 0.0)
        rule = r['cls'] in (1, 2) or (vw[j] >= 2.8 and (vw[j] > other or (vw[j] == other and right)))
        rule_off = min(2.3, max(1.3, vw[j] / 2))
        call, off = None, None
        if ph is not None:
            sel = srt[starts[j]:ends[j]]
            yy, xx = vy[sel], vx[sel]
            # not the crossovers (they're pale right across)
            ok = ~keep[yy, xx] & ~dark[yy, xx]
            if ok.sum() * A >= 12:
                dd = dkv[sel][ok]; pl = pale[yy[ok], xx[ok]]; gr = green[yy[ok], xx[ok]]
                bins = np.arange(0.4, min(vw[j], 6.0) + 0.2, 0.2)
                if len(bins) > 6:
                    hist_all = np.histogram(dd, bins)[0].astype(float); hist_pale = np.histogram(dd[pl], bins)[0].astype(float)
                    frac = np.where(hist_all > 0, hist_pale / np.maximum(hist_all, 1), 0)
                    k = 7   # a 1.4 m window
                    sm = np.convolve(frac, np.ones(k) / k, 'valid') if len(frac) >= k else frac
                    b = int(np.argmax(sm)); band = float(sm[b])
                    rest = np.r_[frac[:b], frac[b + k:]]
                    restm = float(rest.mean()) if len(rest) else 0.0
                    if band >= 0.30 and band >= 2.2 * restm + 0.05:
                        call, off = True, float(bins[b] + k * 0.1)
                    elif band < 0.16 and restm < 0.16:
                        call = False   # (no pale band anywhere across it: grass, dry or green, or bare ground)
        st_by_rule = call is None
        if call is None:
            call, off = rule, rule_off
            st['sides by rule'] += 1
        else:
            st['sides from the photo: path' if call else 'sides from the photo: none'] += 1
        if call:
            # clear of what the model stands on the verge (ai-forge inverloch3d/landmarks.ts): the power poles 2.5 m out from a
            # street's edge (streets of class 3 and up, not one-way), and the street lights 1.6 m out (class 2 and up), each kept
            # 0.45 m off the path's edge. So the path runs by the kerb, or behind them where the verge is wide enough (Ash, 14
            # December 2026: "move things off the footpath like trees and powerpoles etc").
            if r['cls'] <= 3 and not r['flags']:
                near_ok = 0.8 if r['cls'] <= 2 else 1.7
                if near_ok < off < 3.9:
                    off = 3.9 if (vw[j] - 0.75 >= 3.9 and off > (near_ok + 3.9) / 2) else near_ok
                st['paths kept clear of poles and lights'] += 1
            decide[(ri, right)] = min(max(off, 0.75), max(0.75, vw[j] - 0.75))
        calls.append((ri, right, bool(call), 'rule' if st_by_rule else 'photo'))
    # ---- the paths as lines: each side's at its distance from the kerb, parallel to the street's centre line
    lines = []
    for (ri, right), off in decide.items():
        r = by_i[ri]
        cw = max(1.0, r['w'] - 0.6) / 2
        P = offset_line(r['p'], (cw + off) * (1 if right else -1))
        # (right of travel in x east, z south: offset_line's sign; `right` is the side the plan's cross product calls positive)
        lines.append(dict(ri=ri, right=right, line=LineString(P)))
    # corners: two sides' paths from different streets that cross near where the streets meet: cut both there and join them
    ends_at = defaultdict(list)
    for k, Ln in enumerate(lines):
        r = by_i[Ln['ri']]
        for e, pt_ in ((0, r['p'][0]), (1, r['p'][-1])):
            ends_at[tuple(np.round(pt_, 0))].append((k, e))
    cut = {}       # (line, end) -> distance along the line to keep from (end 0) or up to (end 1)
    curves = []
    for node, items in ends_at.items():
        if len(items) < 2:
            continue
        cand = []
        for a in range(len(items)):
            for b in range(a + 1, len(items)):
                (ka, ea), (kb, eb) = items[a], items[b]
                if lines[ka]['ri'] == lines[kb]['ri']:
                    continue
                X = lines[ka]['line'].intersection(lines[kb]['line'])
                if X.is_empty:
                    continue
                pts_ = [X] if X.geom_type == 'Point' else [g for g in getattr(X, 'geoms', []) if g.geom_type == 'Point']
                for p_ in pts_:
                    dn = math.hypot(p_.x - node[0], p_.y - node[1])
                    if dn < 25:
                        cand.append((dn, ka, ea, kb, eb, p_))
        cand.sort(key=lambda c_: c_[0])
        used = set()
        for dn, ka, ea, kb, eb, p_ in cand:
            if (ka, ea) in used or (kb, eb) in used:
                continue
            used.add((ka, ea)); used.add((kb, eb))
            ends_xy = []
            for k, e in ((ka, ea), (kb, eb)):
                Ln = lines[k]['line']; s = Ln.project(p_)
                s_keep = s - CURVE if e == 0 else s + CURVE
                # (end 0 is the node's end when the street starts there: keep what lies past the crossing, away from the node)
                if e == 0:
                    s_keep = s + CURVE
                    cut[(k, 0)] = max(cut.get((k, 0), 0), s_keep)
                else:
                    s_keep = s - CURVE
                    cut[(k, 1)] = min(cut.get((k, 1), Ln.length), s_keep)
                q = Ln.interpolate(max(0, min(Ln.length, s_keep)))
                ends_xy.append((q.x, q.y))
            (ax_, az_), (bx_, bz_) = ends_xy
            curve = [((1 - u) ** 2 * ax_ + 2 * u * (1 - u) * p_.x + u * u * bx_, (1 - u) ** 2 * az_ + 2 * u * (1 - u) * p_.y + u * u * bz_) for u in np.linspace(0, 1, 13)]
            curves.append(curve)
            st['corners'] += 1
    # an end with no partner (a side street meeting a street that runs on through the junction): it stops at the first other
    # street's path it reaches and turns into it with the same curve, round the corner (away from its own street's line)
    for node, items in ends_at.items():
        for k, e in items:
            if (k, e) in cut:
                continue
            Ln = lines[k]['line']; best = None
            for k2, L2 in enumerate(lines):
                if L2['ri'] == lines[k]['ri']:
                    continue
                X = Ln.intersection(L2['line'])
                if X.is_empty:
                    continue
                for p_ in ([X] if X.geom_type == 'Point' else [g for g in getattr(X, 'geoms', []) if g.geom_type == 'Point']):
                    dn = math.hypot(p_.x - node[0], p_.y - node[1])
                    if dn < 25 and (best is None or dn < best[0]):
                        best = (dn, k2, p_)
            if not best:
                continue
            _, k2, p_ = best; s = Ln.project(p_)
            s_keep = s + CURVE if e == 0 else s - CURVE
            if e == 0:
                cut[(k, 0)] = max(cut.get((k, 0), 0), s_keep)
            else:
                cut[(k, 1)] = min(cut.get((k, 1), Ln.length), s_keep)
            q = Ln.interpolate(max(0, min(Ln.length, s_keep)))
            L2 = lines[k2]['line']; s2 = L2.project(p_)
            own = LineString(by_i[lines[k]['ri']]['p'])
            opts = [L2.interpolate(max(0, min(L2.length, s2 + d_))) for d_ in (-CURVE, CURVE)]
            q2 = max(opts, key=lambda g_: own.distance(g_))
            curves.append([((1 - u) ** 2 * q.x + 2 * u * (1 - u) * p_.x + u * u * q2.x, (1 - u) ** 2 * q.y + 2 * u * (1 - u) * p_.y + u * u * q2.y) for u in np.linspace(0, 1, 13)])
            st['side streets turned in'] += 1
    Pth_im = Image.new('1', (N, N)); dp = ImageDraw.Draw(Pth_im)
    wpx = max(1, int(round(PATH_W / MPP)))
    drawn = []
    for k, Ln in enumerate(lines):
        L = Ln['line']; s0 = cut.get((k, 0), 0.0); s1 = cut.get((k, 1), L.length)
        if s1 - s0 < 1.0:
            continue
        sub = [L.interpolate(s) for s in np.linspace(s0, s1, max(2, int((s1 - s0) / 2) + 2))]
        q = [px(p_.x, p_.y) for p_ in sub]
        dp.line(q, fill=1, width=wpx)
        for a in (q[0], q[-1]):
            dp.ellipse([a[0] - wpx / 2, a[1] - wpx / 2, a[0] + wpx / 2, a[1] + wpx / 2], fill=1)
        drawn.append([(p_.x, p_.y) for p_ in sub])
    for cv_ in curves:
        q = [px(x, z) for x, z in cv_]
        dp.line(q, fill=1, width=wpx)
        for a in q:
            dp.ellipse([a[0] - wpx / 2, a[1] - wpx / 2, a[0] + wpx / 2, a[1] + wpx / 2], fill=1)
        drawn.append(cv_)
    Pth = np.array(Pth_im) & street & ~Cf & ~roof & (D | have) & (dk <= 15)
    # (only where the plan designs: the ground picture's areas keep their own)
    Pth &= D
    K[Pth] = CONC
    st['path m2'] = int(Pth.sum() * A)
    # ---- the trees on a new path: moved off it, to the grass beside it (the side away from the kerb, else towards it)
    inwin = np.flatnonzero((TREES[:, 0] / 4 > X0 + MARGIN * MPP) & (TREES[:, 0] / 4 < X1 - MARGIN * MPP) & (TREES[:, 1] / 4 > Z0 + MARGIN * MPP) & (TREES[:, 1] / 4 < Z1 - MARGIN * MPP))
    dpth = ndi.distance_transform_edt(~Pth) * MPP
    for ti in inwin:
        x, z = TREES[ti, 0] / 4, TREES[ti, 1] / 4
        a, b = px(x, z); a, b = int(a), int(b)
        if not (0 <= a < N and 0 <= b < N) or dpth[b, a] > 0.5:
            continue
        # look for the nearest lawn 0.9 m or more from the path, within 3 m, on street land or the property's front
        best = None
        for rad in np.arange(0.4, 3.01, 0.2):
            for ang in np.linspace(0, 2 * math.pi, 24, endpoint=False):
                xx, zz = x + rad * math.cos(ang), z + rad * math.sin(ang)
                aa, bb = int((xx - X0) / MPP), int((zz - Z0) / MPP)
                if 0 <= aa < N and 0 <= bb < N and dpth[bb, aa] >= 0.9 and K[bb, aa] == LAWN and not roof[bb, aa] and not Cf[bb, aa]:
                    best = (xx, zz); break
            if best:
                break
        if best:
            moved_trees[int(ti)] = (round(best[0] * 4), round(best[1] * 4))
            st['trees moved off a path'] += 1
    json.dump(drawn, open(f'{WORK}/paths_{R}_{C}.json', 'w'))
    json.dump([[int(a), b, c, d] for a, b, c, d in calls], open(f'{WORK}/calls_{R}_{C}.json', 'w'))
    return K, D, Gr, have, st


index_path = os.path.join(SURF, 'index.json')
index = json.load(open(index_path))
tiles = set(index.get('tiles', []))
for R, C in (ONLY or SQUARES):
    res = design(R, C)
    if res is None:
        print(json.dumps({'square': [R, C], 'skipped': True}), flush=True)
        continue
    K, D, Gr, have, st = res
    for k_, v_ in st.items():
        if not isinstance(v_, list):
            stats[k_] += v_
    print(json.dumps({'square': [R, C], **st}), flush=True)
    pal = np.array([[150, 110, 70], [110, 170, 90], [70, 70, 75], [215, 212, 200], [40, 40, 40]], np.uint8)
    Kc = np.where(D, K, 4)[MARGIN:-MARGIN:4, MARGIN:-MARGIN:4]
    Image.fromarray(pal[Kc]).save(f'{WORK}/P_{R}_{C}.png')
    if not WRITE:
        continue
    F = encode(K, D, Gr)[MARGIN:-MARGIN, MARGIN:-MARGIN]
    for r in range(4):
        for c in range(4):
            br, bc = R + r, C + c
            fn = os.path.join(SURF, f'{br}_{bc}.webp')
            if br not in ROWS or bc not in COLS or not os.path.exists(fn):
                continue
            blk = F[r * RES:(r + 1) * RES, c * RES:(c + 1) * RES]
            Image.fromarray(blk, 'RGB').save(fn, lossless=True, method=6)
json.dump({str(k): v for k, v in moved_trees.items()}, open(f'{WORK}/trees.json', 'w'))
print(json.dumps({'total': stats, 'trees moved': len(moved_trees)}), flush=True)
if WRITE and moved_trees:
    for ti, (x4, z4) in moved_trees.items():
        TREES[ti, 0], TREES[ti, 1] = x4, z4
    t['trees'] = base64.b64encode(TREES.astype(np.int16).tobytes()).decode()
    text = json.dumps(t, separators=(',', ':'), ensure_ascii=False)
    open(TOWN, 'w', encoding='utf-8').write(text)
    import hashlib
    print('town.json?v=' + hashlib.sha256(text.encode('utf-8')).hexdigest()[:8])
