"""Inverloch's painted driveways, front paths and patios drawn again with straight sides, and the driveways laid over the footpaths.

  python3 tools/ground/inverloch/straight_drives.py [--built built.json] [--write]

Ash, 22 December 2026, with a picture of Toorak Road: "The new footpaths are nice but we need to consider the old ones, If you've drawn a new
one, remove the old one. Also where there is a driveway, the driveway should sit ontop so that I see the colour of the driveway. There are lots
of not straight old paths. The screenshot shows the driveway issue and it also shows some odd bits coming off previous paths."

The ground plan (town3d/inverloch-surface) was drawn from the property lines by inv_ground.py: a 3 m driveway to each house, a front path and a
patio. Taking its footpaths back off the verges (no_verge_paths.py) left points and waves where they had crossed the driveways, some driveways
stopping short of the street, and front paths that led to a footpath that isn't there. This reads the blocks as they are, works out what each
painted shape was meant to be, and draws it again from straight lines:

  driveways    as wide as they were, running into the street, opening out by 60 cm each side at the kerb
  front paths  1.1 m wide, to the footpath where the street has one on that side; otherwise round to the house's own driveway, or gone
  patios       a square-cornered slab
  left alone   shop yards, medians, and anything else that isn't one of those
  gone         a painted driveway where somebody has built a real one, and scraps

--built takes the flat things the app has laid on the ground (built_slabs.js, run in the game, makes the file). Writes the blocks it changes and
town3d/inverloch-driveways.json: every place a driveway crosses a footpath, for town3d/inverloch-driveways.mjs to lay the driveway over it.
Run it on the blocks as they were before it (from git), not on its own work.
"""
import base64, json, math, os, sys
from collections import Counter, defaultdict
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
SURF = os.path.join(ROOT, 'town3d', 'inverloch-surface')
BS, RES, M, MAR = 204.8, 1024, .2, 320       # a block's side (m) and pixels, metres a pixel, pixels of its neighbours round each square
N = 4 * RES + 2 * MAR
SQUARES = [(R, C) for R in range(-7, 5, 4) for C in range(-15, 15, 4)]
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
ST = .1                                      # metres a step when a shape is read in its own frame
FLARE, SPLAY, UNDER = .6, 1.5, .6            # how much wider a driveway is at the kerb each side, over what length, and how far it goes in under the street
WALK = 1.1                                   # a front path's width
FAR = 10.0                                   # a driveway that stops short is carried on to a street this near

T = json.load(open(os.path.join(ROOT, 'town3d', 'town.json')))
have = set(json.load(open(os.path.join(SURF, 'index.json')))['tiles'])
roads = [(i, r[0], r[2], r[3] / 10, np.array(r[5], float).reshape(-1, 2) / 10) for i, r in enumerate(T['roads']) if len(r[5]) >= 4]


def houses():
    out = []
    H = np.frombuffer(base64.b64decode(T['houses']), np.int16).astype(float)
    for i in range(0, len(H), 10):
        x, z, w, d, th = H[i] / 4, H[i + 1] / 4, H[i + 2] / 10, H[i + 3] / 10, math.radians(H[i + 4] / 10)
        c, s = math.cos(th), math.sin(th)
        out.append(np.array([(x + lx * c + lz * s, z - lx * s + lz * c) for lx, lz in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2))]))
    for b in T['buildings']:
        p = np.array(b['p'], float).reshape(-1, 2) / 10
        if len(p) >= 3:
            out.append(p)
    return out


HOUSES = houses()
TREES = np.frombuffer(base64.b64decode(T['trees']), np.int16).reshape(-1, 3)[:, :2] / 4


# ---------------------------------------------------------------- one square of 4 x 4 blocks, as pictures

def blocks(R, C):
    b = np.zeros((N, N, 3), np.uint8)
    for r in range(-1, 5):
        for c in range(-1, 5):
            if f'{R + r}_{C + c}' not in have:
                continue
            t = np.array(Image.open(os.path.join(SURF, f'{R + r}_{C + c}.webp')).convert('RGB'))
            y0, x0 = MAR + r * RES, MAR + c * RES
            ys, xs = slice(max(0, y0), min(N, y0 + RES)), slice(max(0, x0), min(N, x0 + RES))
            b[ys, xs] = t[ys.start - y0:ys.stop - y0, xs.start - x0:xs.stop - x0]
    return b


def origin(R, C):
    return np.array([C * BS - MAR * M, R * BS - MAR * M])


def rasters(R, C, built):
    """roofs, streets, lanes, footpaths, and what people have built on the ground"""
    lo = origin(R, C); hi = lo + N * M
    px = lambda p: np.round((np.asarray(p) - lo) / M * 16 - 8).astype(np.int32)
    roof, road, lane, path, slab = (np.zeros((N, N), np.uint8) for _ in range(5))
    for p in HOUSES:
        if not ((p.max(0) < lo).any() or (p.min(0) > hi).any()):
            cv2.fillPoly(roof, [px(p)], 1, shift=4)
    for i, cls, fl, w, p in roads:
        if (p.max(0) < lo - 10).any() or (p.min(0) > hi + 10).any() or fl & 1:
            continue
        im = road if cls <= 3 else lane if cls <= 5 else path
        w = max(w, 3.0) if cls == 4 else w
        for a, b in zip(p, p[1:]):
            d = b - a; L = np.hypot(*d)
            if L > 1e-6:
                n = np.array([-d[1], d[0]]) / L * w / 2
                cv2.fillPoly(im, [px([a + n, b + n, b - n, a - n])], 1, shift=4)
        for a in p[1:-1]:
            cv2.circle(im, tuple(int(v) for v in px(a)), int(w / 2 / M * 16), 1, -1, shift=4)
    if built is not None:
        x, z = built[:, [0, 2, 4]] / 100, built[:, [1, 3, 5]] / 100
        k = (x.max(1) > lo[0]) & (x.min(1) < hi[0]) & (z.max(1) > lo[1]) & (z.min(1) < hi[1]) & (built[:, 6] <= 22)
        for q in np.stack([(x[k] - lo[0]) / M * 16 - 8, (z[k] - lo[1]) / M * 16 - 8], 2).round().astype(np.int32):
            cv2.fillConvexPoly(slab, q, 1, shift=4)
    return roof > 0, road > 0, lane > 0, path > 0, slab > 0


def kinds(img):
    """what's painted where. The hairlines of bare earth left where three kinds met go to whatever is beside them"""
    K = np.argmax(img, 2) + 1; K[img.max(2) < 128] = OTHER
    D = (img[..., 0] & 1) > 0; soil = ((K == OTHER) & D).astype(np.uint8)
    disc = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)); thin = (soil > 0) & ~(cv2.dilate(cv2.morphologyEx(soil, cv2.MORPH_OPEN, disc), disc) > 0)
    if thin.any():
        iy, ix = ndi.distance_transform_edt(thin | ((K == OTHER) & D), return_distances=False, return_indices=True)
        near = K[iy, ix]; near[near == CONC] = LAWN; K[thin] = near[thin]
    return K, D, thin


# ---------------------------------------------------------------- what each shape was meant to be

def turn(P):
    """the outline's own direction, 0 to 90 degrees: the turn that lines the most of it up into straight sides"""
    Q = P - P.mean(0)

    def score(d):
        r = math.radians(d); t = 0
        for x in (Q @ np.array([math.cos(r), math.sin(r)]), Q @ np.array([-math.sin(r), math.cos(r)])):
            y = (x - x.min()) / .1; i = y.astype(int); f = y - i
            h = np.bincount(i, weights=1 - f, minlength=i.max() + 2) + np.bincount(i + 1, weights=f, minlength=i.max() + 2)
            h = h[:-1] + h[1:]; t += float((h * h).sum())
        return t
    A = np.arange(0, 90, 1.); a = A[np.argmax([score(d) for d in A])]
    for step in (.5, .2, .1):
        B = a + step * np.arange(-3, 4); a = B[np.argmax([score(d) for d in B])]
    return a % 90


def stretches(row, gap=3, least=4):
    """[start, stop) of each stretch of a row that's set, small gaps closed"""
    d = np.diff(np.r_[0, row.astype(np.int8), 0]); out = []
    for a, b in zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1)):
        if out and a - out[-1][1] <= gap:
            out[-1][1] = b
        else:
            out.append([a, b])
    return [r for r in out if r[1] - r[0] >= least]


def read_square(R, C, built, stats):
    """every shape whose middle is in this square: its frame (o, u across, v away from the street) and its pieces"""
    img = blocks(R, C)
    if not (img[..., 0] & 1).any():
        return []
    K, D, _ = kinds(img); blue = img[..., 2]; lo = origin(R, C)
    roof, road, lane, path, slab = rasters(R, C, built)
    tar = road | ((K == ASPH) & D & (ndi.distance_transform_edt(~road) * M < 4.5))       # the streets, and the corners painted on to them
    dk = (cv2.distanceTransform((~road).astype(np.uint8), cv2.DIST_L2, 5) * M).astype(np.float32)
    sm = cv2.GaussianBlur(dk, (0, 0), 5); gx_, gy_ = cv2.Sobel(sm, cv2.CV_32F, 1, 0, ksize=3) / 8 / M, cv2.Sobel(sm, cv2.CV_32F, 0, 1, ksize=3) / 8 / M
    n, lab, st, cen = cv2.connectedComponentsWithStats(((K == CONC) & D).astype(np.uint8), connectivity=8)
    out = []
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if not (MAR <= cen[i][0] < MAR + 4 * RES and MAR <= cen[i][1] < MAR + 4 * RES):
            continue
        y0, y1, x0, x1 = max(0, y - 6), min(N, y + h + 6), max(0, x - 6), min(N, x + w + 6)
        m = lab[y0:y1, x0:x1] == i; area = a * M * M
        rec = dict(sq=[R, C], c=[round(lo[0] + cen[i][0] * M, 1), round(lo[1] + cen[i][1] * M, 1)], area=round(area, 1), pieces=[], kind='keep')
        # (points inside it, to know it again by from the next square)
        ys, xs = np.nonzero(m); q = (((ys + y0) % 12 == 0) & ((xs + x0) % 12 == 0)); q[len(q) // 2] = True; rec['pts'] = np.round(lo + np.stack([xs[q] + x0 + .5, ys[q] + y0 + .5], 1) * M, 1).tolist()
        out.append(rec)
        if area < 1.5:
            rec['kind'] = 'scrap'; continue
        if area > 1500:
            continue
        # its outline, between pixels, and its direction. (Not the part by the street, where the old footpath left its points)
        B = blue[y0:y1, x0:x1].astype(np.float32); gx, gy = cv2.Sobel(B, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(B, cv2.CV_32F, 0, 1, ksize=3) / 8
        g = np.hypot(gx, gy); edge = m & ~(cv2.erode(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (g > 6); away_ = edge & (dk[y0:y1, x0:x1] > 4.5)
        use = away_ if away_.sum() * M > 5 else edge
        if use.sum() < 8:
            rec['kind'] = 'scrap' if area < 3 else 'keep'; continue
        ey, ex = np.nonzero(use); off = np.clip((B[ey, ex] - 128) / 80 / M / g[ey, ex], -1, 1); E = np.stack([(ex - gx[ey, ex] * off) * M, (ey - gy[ey, ex] * off) * M], 1)
        th = turn(E[::len(E) // 1500 + 1])
        ys, xs = np.nonzero(m); near = dk[y0:y1, x0:x1]; k = np.argmin(near[ys, xs]); d0 = float(near[ys[k], xs[k]])
        away = np.array([gx_[ys[k] + y0, xs[k] + x0], gy_[ys[k] + y0, xs[k] + x0]])
        if np.hypot(*away) < .2:
            away = np.array([1., 0.])
        v = max((np.array([math.cos(math.radians(th + 90 * q)), math.sin(math.radians(th + 90 * q))]) for q in range(4)), key=lambda q: float(q @ away)); u = np.array([-v[1], v[0]])
        o = lo + [(xs.mean() + x0 + .5) * M, (ys.mean() + y0 + .5) * M]; P = np.stack([lo[0] + (xs + x0 + .5) * M, lo[1] + (ys + y0 + .5) * M], 1) - o; U, V = P @ u, P @ v
        ua, va = U.min() - 1, V.min() - 20; nu, nv = int((U.max() + 1 - ua) / ST) + 1, int((V.max() + 3 - va) / ST) + 1
        GU, GV = np.meshgrid(ua + np.arange(nu) * ST, va + np.arange(nv) * ST); xi = ((o[0] + GU * u[0] + GV * v[0] - lo[0]) / M).astype(int); yi = ((o[1] + GU * u[1] + GV * v[1] - lo[1]) / M).astype(int)
        ok = (xi >= 0) & (xi < N) & (yi >= 0) & (yi < N); xi, yi = np.clip(xi, 0, N - 1), np.clip(yi, 0, N - 1)
        c = (lab[yi, xi] == i) & ok; rf, rd, ln, bl, pt = (q[yi, xi] & ok for q in (roof, tar, lane, slab, path))
        rec.update(o=o.tolist(), u=u.tolist(), v=v.tolist(), d0=round(d0, 2)); rows = [stretches(q) for q in c]; W = np.array([max((q - p for p, q in r), default=0) for r in rows]) * ST; long = (W > .3).sum() * ST
        slots = drive_slots(rows, ua) if long >= 4.5 or d0 < 1 else []
        beside = lambda s: max(np.mean([rf[r, max(0, min(nu - 1, int((s['u'] + e * (s['w'] / 2 + .5) - ua) / ST)))] for r in range(s['r0'], s['r1'] + 1)]) for e in (-1, 1))
        if slots and d0 > 1.2:      # not touching a street: a patio lies along the back of its house, and is a long way from the street
            L = (slots[0]['r1'] - slots[0]['r0'] + 1) * ST
            if len(slots) == 1 and L <= 7.8 and (d0 > FAR or beside(slots[0]) > .75):
                slots = []
        if slots:
            rec['kind'] = 'drive'
            for s in slots:
                rec['pieces'].append(drive_piece(s, c, rf, rd, ln, bl, ua, va, nu, nv, d0))
        elif W.any() and np.percentile(W[W > 0], 90) < 1.95 and long >= 1:
            rec['kind'] = 'path'; k = np.flatnonzero(W > .3); mid = [max(rows[j], key=lambda q: q[1] - q[0]) for j in k]; uc = ua + np.median([(p + q) / 2 for p, q in mid]) * ST; a, b = va + k.min() * ST, va + (k.max() + 1) * ST; iu = int((uc - ua) / ST)
            col = slice(max(0, iu - 3), iu + 4); ahead = None      # what's down the way it's heading: a footpath, or only the street
            for j in range(k.min() + 5, max(0, k.min() - 90), -1):
                if pt[j, col].any():
                    ahead = va + j * ST; break
                if rd[j, col].any() or j < k.min() - 8 and rf[j, col].any():
                    break
            rec['pieces'].append(dict(k='path', u=round(float(uc), 3), a=round(float(a if ahead is None else min(a, ahead - .6)), 2), b=round(float(b + .3), 2), to='path' if ahead is not None else '', built=round(float(bl[k.min():k.max() + 1, col].mean()), 2)))
        elif d0 < 1.2 and area < 60:
            rec['kind'] = 'drive'; k = np.flatnonzero(W > .5); mid = [max(rows[j], key=lambda q: q[1] - q[0]) for j in k]; half = mid[len(mid) // 2:]; ww = float(np.clip(np.percentile([(q - p) * ST for p, q in half], 30), 2.6, 5.5)); uc = float(np.median([(p + q) / 2 for p, q in half]))
            rec['pieces'].append(drive_piece(dict(u=ua + uc * ST, w=ww, r0=int(k[len(k) // 2]), r1=int(k.max()), n=0), c, rf, rd, ln, bl, ua, va, nu, nv, d0)); stats['short crossovers'] += 1
        else:
            col, row = c.sum(0) * ST, c.sum(1) * ST; cu, rv = np.flatnonzero(col > .5 * np.percentile(col[col > 0], 85)), np.flatnonzero(row > .5 * np.percentile(row[row > 0], 85)); a, b, e, f = ua + cu.min() * ST, ua + (cu.max() + 1) * ST, va + rv.min() * ST, va + (rv.max() + 1) * ST
            if .8 < area / max(.1, (b - a) * (f - e)) < 1.2 and min(b - a, f - e) >= 1 and max(b - a, f - e) < 40:
                rec['kind'] = 'patio'; rec['pieces'].append(dict(k='patio', box=[round(float(q), 2) for q in (a, b, e, f)], built=round(float(bl[rv.min():rv.max() + 1, cu.min():cu.max() + 1].mean()), 2)))
    for r in out:
        stats[r['kind']] += 1
    return out


def drive_slots(rows, ua):
    """rows as wide as a driveway, one after another at the same place"""
    tracks = []
    for k, r in enumerate(rows):
        for a, b in r:
            w = (b - a) * ST
            if not (1.95 <= w <= 3.95 or 5.6 <= w <= 8.2):
                continue
            for t in tracks:
                if k - t['k'] <= 40 and abs(a - t['a']) * ST < .4 and abs(b - t['b']) * ST < .4:
                    t['A'].append(a); t['B'].append(b); t['R'].append(k); t['k'] = k; t['a'], t['b'] = np.median(t['A'][-30:]), np.median(t['B'][-30:]); break
            else:
                tracks.append(dict(a=a, b=b, k=k, A=[a], B=[b], R=[k]))
    S = [dict(u=ua + (np.median(t['A']) + np.median(t['B'])) / 2 * ST, w=(np.median(t['B']) - np.median(t['A'])) * ST, r0=min(t['R']), r1=max(t['R']), n=len(t['R'])) for t in tracks if len(t['R']) >= 12]
    S = [s for s in S if s['w'] >= 2.5 or s['n'] >= 45]
    # The same driveway seen twice (its wider end on the verge, or the part of it beside a house): the driveway's own width wins, and its longest run says where
    S.sort(key=lambda s: -s['n'] * (1 if 2.7 <= s['w'] <= 3.6 else .5)); out = []
    for s in S:
        for q in out:
            over = min(q['u'] + q['w'] / 2, s['u'] + s['w'] / 2) - max(q['u'] - q['w'] / 2, s['u'] - s['w'] / 2)
            if over > .5 * min(q['w'], s['w']):
                if not (s['w'] > 5 or q['w'] > 5):
                    q['r0'], q['r1'] = min(q['r0'], s['r0']), max(q['r1'], s['r1'])
                break
        else:
            out.append(s)
    return out


def drive_piece(s, c, rf, rd, ln, bl, ua, va, nu, nv, d0):
    w = float(min(max(s['w'], 2.8), 7.6)); ia, ib = max(0, int(round((s['u'] - w / 2 - ua) / ST))), min(nu, int(round((s['u'] + w / 2 - ua) / ST)))
    cs, rs, ts, ls = c[:, ia:ib].mean(1), rf[:, ia:ib].mean(1), rd[:, ia:ib], ln[:, ia:ib].mean(1)
    # on to its far end, past any part of it that a house stands on
    e = k = s['r1']; idle = 0
    while k + 1 < nv and idle < 250:
        k += 1
        if cs[k] > .1:
            e = k; idle = 0; continue
        idle += 1
        if idle > 8 and rs[k] < .3:
            break
    end = va + (e + 1) * ST
    if rs[min(nv - 1, e + 1):min(nv, e + 6)].mean() > .25:
        end += .5
    first = int(np.flatnonzero(cs > .3).min()) if (cs > .3).any() else s['r0']; first = min(first, s['r0'])
    # down to the street
    hit = lane = None; blocked = 0; k = s['r0']; least = max(0, first - int((FAR + 6) / ST))
    while k > least:
        k -= 1
        if ts[k].mean() > .5:
            hit = k; break
        if ls[k] > .5 and lane is None:
            lane = k
        blocked += rs[k] > .4
        if blocked > 6:
            break
    near = []
    for q in (0, ib - ia - 1):
        j = np.flatnonzero(ts[least:s['r0'], q]); near.append(va + (least + j.max() + 1) * ST if len(j) else None)
    reach = 'street' if hit is not None and None not in near and d0 <= FAR and abs(near[0] - near[1]) < 1.3 * w else 'lane' if lane is not None and d0 <= FAR + 4 else ''
    at = near if reach == 'street' else [va + lane * ST] * 2 if reach == 'lane' else [va + first * ST] * 2
    k0, k1 = max(0, int((min(at) - va) / ST)), min(nv, int((end - va) / ST)); b = bl[k0:k1, ia:ib].mean(1) if k1 > k0 else np.zeros(1)
    front = b[:100]     # (the first 10 m)
    return dict(k='drive', u=round(float(s['u']), 3), w=round(w, 2), at=[round(float(q), 2) for q in at], b=round(float(end), 2), reach=reach, n=s['n'], built=round(float((b > .5).mean()), 2), front=round(float((front > .3).mean()), 2), under=[round(float(min(at) + q * ST), 2) for r in stretches(b > .5, 5, 10) for q in r])


# ---------------------------------------------------------------- where they go: the pieces as outlines in the model's metres

def at(r, a, b):
    return np.array(r['o']) + np.multiply.outer(np.asarray(a, float), r['u']) + np.multiply.outer(np.asarray(b, float), r['v'])


def flare(p, b):
    """how much wider a driveway is on each side, this far up it"""
    return FLARE * max(0., 1 - max(0., b - max(p['at'])) / SPLAY) if p['reach'] == 'street' and p['b'] - max(p['at']) > 2.5 else 0.


def drive_ring(r, p):
    h, (l, q), e = p['w'] / 2, p['at'], p['b']; u = p['u']
    if p['reach'] != 'street':
        s = UNDER if p['reach'] == 'lane' else 0; return at(r, [u - h, u + h, u + h, u - h], [l - s, q - s, e, e])
    if p['b'] - max(l, q) <= 2.5:
        return at(r, [u - h, u + h, u + h, u - h], [l - UNDER, q - UNDER, e, e])
    t = (q - l) / p['w']; lo, ro = l - t * FLARE, q + t * FLARE      # (the street's edge can run at an angle to the driveway)
    return at(r, [u - h - FLARE, u + h + FLARE, u + h + FLARE, u + h, u + h, u - h, u - h, u - h - FLARE], [lo - UNDER, ro - UNDER, ro, q + SPLAY, e, e, l + SPLAY, lo])


def settle(shapes, built, stats):
    """sort out the pieces against each other, and give each its outline(s): a list of (kind, ring, shape, piece)"""
    from shapely.geometry import LineString, Point, Polygon
    from shapely.strtree import STRtree
    homes = [Polygon(p).buffer(0) for p in HOUSES]; home_tree = STRtree(homes); trees = STRtree([Point(p) for p in TREES])
    slabs = [Polygon(q.reshape(3, 2) / 100) for q in built[built[:, 6] <= 22][:, :6]] if built is not None else []; slab_tree = STRtree(slabs) if slabs else None
    drives = [(r, p) for r in shapes for p in r['pieces'] if p['k'] == 'drive']; out = []
    # somebody has built a real one here, or part of one
    for r, p in drives:
        if p['front'] > .4 or p['built'] > .6:
            p['gone'] = 'built'; stats['driveways somebody has built'] += 1
        elif p['under'] and p['under'][-1] > p['b'] - 1 and p['under'][-2] > max(p['at']) + 3:
            p['b'] = round(p['under'][-2] + .3, 2)
    # the back half of a driveway, cut off from the front by the house it runs under or beside
    live = [(r, p) for r, p in drives if 'gone' not in p]; mids = np.array([at(r, p['u'], (min(p['at']) + p['b']) / 2) for r, p in live])
    for i, (r, p) in enumerate(live):
        if p['reach']:
            continue
        L = p['b'] - min(p['at'])
        for j in np.flatnonzero(np.hypot(*(mids - mids[i]).T) < 60):
            q, t = live[j]
            if j == i or not t['reach'] or 'gone' in t or abs(np.dot(q['v'], r['v'])) < .9976:
                continue
            ends = [at(r, p['u'], e) - q['o'] for e in (min(p['at']), p['b'])]; U, V = [float(np.dot(e, q['u'])) for e in ends], [float(np.dot(e, q['v'])) for e in ends]
            if max(abs(e - t['u']) for e in U) < 1.2 and 0 < min(V) - t['b'] < 25 or max(abs(e - t['u']) for e in U) < 1.2 and min(V) < t['b'] < max(V):
                a, b = at(q, t['u'], t['b']), at(q, t['u'], min(V)); line = LineString([a, b]); under = sum(line.intersection(homes[k]).length for k in home_tree.query(line)) if line.length > .1 else 0
                if line.length < 1.5 or under > .5 * line.length:
                    t['b'] = round(max(V), 2); p['gone'] = 'joined'; stats['two halves joined'] += 1; break
        if 'gone' not in p and (L < 2 or r['area'] < .62 * p['w'] * L and len(r['pieces']) == 1):
            p['gone'] = 'scrap'; stats['odd scraps'] += 1
    for r, p in live:
        if 'gone' not in p:
            out.append(('drive', drive_ring(r, p), r, p)); stats['driveways ' + (p['reach'] or 'behind')] += 1
    D = [q for q in out]; rings = [Polygon(q[1]).buffer(0) for q in D]; ring_tree = STRtree(rings)
    for r in shapes:
        for p in r['pieces']:
            if p['k'] == 'patio':
                if p['built'] >= .5:
                    p['gone'] = 'built'; continue
                a, b, c, d = p['box']; out.append(('patio', at(r, [a, b, b, a], [c, c, d, d]), r, p))
            elif p['k'] == 'path':
                if p['built'] >= .5:
                    p['gone'] = 'built'; continue
                h = WALK / 2; u = p['u']; straight = at(r, [u - h, u + h, u + h, u - h], [p['a'], p['a'], p['b'], p['b']])
                if p['to']:
                    out.append(('path', straight, r, p)); stats['front paths to a footpath'] += 1; continue
                leg = round_to_drive(r, p, homes, home_tree, trees, slabs, slab_tree, D, rings, ring_tree, h)
                if leg is None:
                    p['gone'] = 'nowhere'; stats['front paths gone'] += 1
                else:
                    out += [('path', q, r, p) for q in leg]; stats['front paths round to the driveway'] += 1
    return out


def round_to_drive(r, p, homes, home_tree, trees, slabs, slab_tree, D, rings, ring_tree, h):
    """from the front door out past the garden bed, and across to the house's own driveway. None if it isn't plain which that is, or something's in the way"""
    from shapely.geometry import Point, Polygon
    front = p['b'] - .3; door = Point(at(r, p['u'], front + .5)); k = [i for i in home_tree.query(door.buffer(1.5)) if homes[i].distance(door) < 1]
    if not k:
        return None
    home = homes[min(k, key=lambda i: homes[i].distance(door))]; mid = front - 2.2; best = []
    for i in ring_tree.query(home.buffer(6)):
        _, _, q, t = D[i]
        if not t['reach'] or np.dot(q['v'], r['v']) < .985:
            continue
        # its near side, level with the leg, and how far past the house's front it goes: a garage's stops there, one beside the house runs on 6 m or to a shed
        rel = at(q, t['u'], 0) - r['o']; k_ = (mid - np.dot(rel, r['v'])) / np.dot(q['v'], r['v']); w = at(q, t['u'], k_) - r['o']; du = float(np.dot(w, r['u'])) - p['u']; past = float(np.dot(at(q, t['u'], t['b']) - r['o'], r['v'])) - front
        if not (max(t['at']) + .3 < k_ < t['b'] + .5) or not 2 < abs(du) < 15 or not (abs(past) < .9 or past > 5):
            continue
        best.append((rings[i].distance(home), du, t['w']))
    best.sort()
    if not best or best[0][0] > 3.4 or len(best) > 1 and best[1][0] - best[0][0] < .8 and best[0][1] * best[1][1] < 0:
        return None
    _, du, w = best[0]; e = 1 if du > 0 else -1; a, b = p['u'] - e * h, p['u'] + du - e * (w / 2 - .3); u0, u1 = min(a, b), max(a, b)
    legs = [at(r, [p['u'] - h, p['u'] + h, p['u'] + h, p['u'] - h], [mid - h, mid - h, p['b'], p['b']]), at(r, [u0, u1, u1, u0], [mid - h, mid - h, mid + h, mid + h])]; both = [Polygon(q) for q in legs]
    if any(trees.geometries[i].distance(q) < .7 for q in both for i in trees.query(q.buffer(.7))) or sum(both[1].intersection(homes[i]).area for i in home_tree.query(both[1])) > .15:
        return None
    if slab_tree is not None and any(slabs[i].intersects(q) for q in both for i in slab_tree.query(q)):
        return None
    return legs


# ---------------------------------------------------------------- painting

def to_ring(P, ring):
    """how far each point is inside the outline (metres, minus outside)"""
    x, y = P[..., 0], P[..., 1]; best = np.full(x.shape, 1e9); inside = np.zeros(x.shape, bool)
    for a, b in zip(ring, np.roll(ring, -1, 0)):
        d = b - a; L = float(d @ d)
        if L < 1e-9:
            continue
        t = np.clip(((x - a[0]) * d[0] + (y - a[1]) * d[1]) / L, 0, 1); best = np.minimum(best, np.hypot(x - a[0] - t * d[0], y - a[1] - t * d[1]))
        if a[1] != b[1]:
            inside ^= ((a[1] > y) != (b[1] > y)) & (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0])
    return np.where(inside, best, -best)


def paint(R, C, kept, plan):
    """the square's blocks with the old shapes gone and the new ones drawn: {name: picture} of the ones that changed"""
    img = blocks(R, C)
    if not (img[..., 0] & 1).any():
        return {}
    K, D, thin = kinds(img); lo = origin(R, C); f = (img.astype(np.float32) - 128) / 80; r, g, b = f[..., 0].copy(), f[..., 1], f[..., 2].copy()
    n, lab = cv2.connectedComponents(((K == CONC) & D).astype(np.uint8), connectivity=8)
    q = np.floor((kept - lo) / M).astype(int); q = q[((q >= 0) & (q < N)).all(1)]; stay = np.zeros(n, bool); stay[lab[q[:, 1], q[:, 0]]] = True; stay[0] = True; old = ~stay[lab]
    # the lawn grows over what's gone, and over the hairlines of bare earth between
    lawn = ((K == LAWN) & D) | old | (thin & (g < 0)); inner = cv2.distanceTransform(lawn.astype(np.uint8), cv2.DIST_L2, 5) * M - .15; near = cv2.dilate((old | (thin & lawn)).astype(np.uint8), np.ones((17, 17), np.uint8)) > 0
    r[near] = np.maximum(np.maximum(r, np.where(old, b, -9)), np.where(lawn, inner, -9))[near]; b[near & ~cv2.dilate((stay[lab] & (lab > 0)).astype(np.uint8), np.ones((17, 17), np.uint8)).astype(bool)] = -9; b[old] = -9
    new = np.full((N, N), -9, np.float32)
    for kind, ring in plan:
        a, e = np.floor((ring.min(0) - 1.7 - lo) / M).astype(int), np.ceil((ring.max(0) + 1.7 - lo) / M).astype(int); a, e = np.maximum(a, 0), np.minimum(e, N)
        if (a >= e).any():
            continue
        X, Z = np.meshgrid(lo[0] + (np.arange(a[0], e[0]) + .5) * M, lo[1] + (np.arange(a[1], e[1]) + .5) * M); w = new[a[1]:e[1], a[0]:e[0]]; np.maximum(w, to_ring(np.stack([X, Z], -1), ring), out=w)
    b = np.maximum(b, np.minimum(new, -g)); r = np.where(b > -1.7, np.minimum(r, -b), r); D2 = D | (new > .02)
    out = img.copy(); hit = near | (new > -1.7) | old; v = np.clip(np.round(np.stack([r, g, b], -1) * 80 + 128), 0, 255).astype(np.uint8)
    out[hit, 0], out[hit, 2] = v[hit, 0], v[hit, 2]; out[..., 0] = (out[..., 0] & 254) | D2; res = {}
    for i in range(4):
        for j in range(4):
            name = f'{R + i}_{C + j}'; ys, xs = slice(MAR + i * RES, MAR + (i + 1) * RES), slice(MAR + j * RES, MAR + (j + 1) * RES)
            if name in have and (out[ys, xs] != img[ys, xs]).any():
                res[name] = out[ys, xs]
    return res


# ---------------------------------------------------------------- where a driveway crosses a footpath

RISE = .7        # how long the slope down off the footpath is, each side


def ribbons():
    """the footpaths the game draws: (entry, the outline of its strip)"""
    from shapely.geometry import LineString
    return [(i, LineString(p).buffer(w / 2, cap_style=2, join_style=2)) for i, cls, fl, w, p in roads if cls in (6, 7) and not fl & 1 and np.hypot(*np.diff(p, axis=0).T).sum() > .3]


def pieces_of(g, least=.05):
    return [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > least]


def streets():
    from shapely.geometry import LineString
    from shapely.ops import unary_union
    return unary_union([LineString(p).buffer(w / 2 + .2, cap_style=1, join_style=2) for i, cls, fl, w, p in roads if cls <= 3 and not fl & 1])


def ears(V, ids):
    """an outline as triangles that face up"""
    turn_ = lambda a, b, c: (V[b][1] - V[a][1]) * (V[c][0] - V[a][0]) - (V[b][0] - V[a][0]) * (V[c][1] - V[a][1]); ids = list(ids); out = []
    if sum(turn_(ids[0], ids[k], ids[k + 1]) for k in range(1, len(ids) - 1)) < 0:
        ids.reverse()
    while len(ids) > 2:
        best = None
        for k in range(len(ids)):
            a, b, c = ids[k - 1], ids[k], ids[(k + 1) % len(ids)]; t = turn_(a, b, c)
            if t <= 0 and len(ids) > 3 or any(turn_(a, b, p) >= 0 and turn_(b, c, p) >= 0 and turn_(c, a, p) >= 0 for p in ids if p not in (a, b, c)):
                continue
            short = -math.dist(V[a][:2], V[c][:2])
            if best is None or short > best[0]:
                best = (short, k, (a, b, c), t)
        if best is None:      # (corners in one line, nothing left to cover)
            ids.pop(min(range(len(ids)), key=lambda k: abs(turn_(ids[k - 1], ids[k], ids[(k + 1) % len(ids)])))); continue
        if best[3] > 0:
            out.append(list(best[2]))
        ids.pop(best[1])
    return out


def patch(q, line, w, rib):
    """an outline cut into cells along and across the footpath: corners as x, z and how far up on to it (cm, cm, 0 to 100), and triangles"""
    from shapely.geometry import Point, Polygon
    c = np.array(q.centroid.coords[0]); s = line.project(Point(c)); a, b = (np.array(line.interpolate(max(0, min(line.length, s + e))).coords[0]) for e in (-.5, .5)); t = (b - a) / max(1e-6, np.hypot(*(b - a))); n = np.array([-t[1], t[0]]); o = (a + b) / 2
    P = (np.array(q.exterior.coords) - o) @ np.stack([t, n], 1); rows = [-99, -w / 2 - RISE / 2, -w / 2, 0, w / 2, w / 2 + RISE / 2, 99]; k = max(1, math.ceil(np.ptp(P[:, 0]) / 1.3)); cols = np.linspace(P[:, 0].min() - .01, P[:, 0].max() + .01, k + 1)
    V, F, seen = [], [], {}
    for r0, r1 in zip(rows, rows[1:]):
        for c0, c1 in zip(cols, cols[1:]):
            cell = q.intersection(Polygon([o + t * x + n * y for x, y in ((c0, r0), (c1, r0), (c1, r1), (c0, r1))]))
            for g in pieces_of(cell, .0005):
                ring = np.array(g.exterior.coords[:-1]); ids = []
                for x, z in ring:
                    v = (round(x * 100), round(z * 100)); d = rib.distance(Point(x, z))
                    if v not in seen:
                        seen[v] = len(V); V.append([*v, round(100 * max(0, 1 - d / RISE))])
                    if not ids or ids[-1] != seen[v]:
                        ids.append(seen[v])
                if len(ids) > 2 and ids[0] == ids[-1]:
                    ids.pop()
                F += ears(V, ids)
    if not F:
        return None
    x0, z0 = V[0][:2]
    return [x0, z0, [v for x, z, h in V for v in (x - x0, z - z0, h)], [v for f in F for v in f]]


def crossings(out, built):
    """each place a driveway goes over a footpath, as the piece of it to lay on top: painted ones in the ground's own colours, real ones in the colour
    they were built in: [colour or 0, x, z, corners, triangles]"""
    from shapely.geometry import Polygon
    from shapely.ops import unary_union
    from shapely.strtree import STRtree
    rib = ribbons(); lines = {i: (p, w) for i, cls, fl, w, p in roads}; street = streets(); rings = [Polygon(ring).buffer(0) for kind, ring, r, p in out if kind == 'drive' and p['reach']]; D = STRtree(rings); res, stats = [], Counter()
    if built is not None:
        flat = built[(built[:, 6] <= 9) & (built[:, 6] >= -8)]; tri = [Polygon(q.reshape(3, 2) / 100) for q in flat[:, :6]]; T_ = STRtree(tri)
    from shapely.geometry import LineString
    for i, g in rib:
        p, w = lines[i]; line = LineString(p); zone = g.buffer(RISE, cap_style=2, join_style=2); todo = []
        # across it, not along it: it comes out on both sides, and is no longer than a pair of driveways is wide
        across = lambda q: q.intersection(g).area > .3 and q.intersection(g).area / w < 9 and len([s for s in pieces_of(q.difference(g)) if s.area > .15]) >= 2
        for k in D.query(g):
            for q in pieces_of(rings[k].buffer(-.04, join_style=2).intersection(zone)):      # (inside the dark line the ground draws along its edge)
                if across(q):
                    todo.append((0, q)); stats['painted'] += 1
                else:
                    stats['left'] += 1
        ks = T_.query(zone, predicate='intersects') if built is not None else []
        if len(ks):
            for q in pieces_of(unary_union([tri[k] for k in ks]).buffer(.06, join_style=2).buffer(-.08, join_style=2).intersection(zone)):
                if not across(q):
                    stats['left (real)'] += 1; continue
                # each slab in its own colour, the top one where two overlap, and the joints in between in the commonest
                stats['real'] += 1; by = defaultdict(list)
                for k in ks:
                    if tri[k].intersects(q):
                        by[tuple(int(c) for c in flat[k, 7:10])].append(k)
                rest = q; cols = sorted(by, key=lambda c: -np.average(flat[by[c], 6], weights=[tri[k].area for k in by[c]])); main = max(by, key=lambda c: sum(tri[k].intersection(q).area for k in by[c]))
                for col in cols:
                    own = unary_union([tri[k] for k in by[col]]).buffer(.002, join_style=2).intersection(rest)
                    if col != main:
                        todo += [(list(col), t.simplify(.01)) for t in pieces_of(own, .003)]; rest = rest.difference(own)
                todo += [(list(main), t.simplify(.01)) for t in pieces_of(rest.buffer(.01, join_style=2), .003)]
        for col, q in todo:
            for s in pieces_of(q.difference(street), .003 if col else .05):
                if col or s.intersects(g):
                    got = patch(s, line, w, g); res += [[col, *got, i]] if got else []
    return res, stats


def main():
    a = sys.argv[1:]; built = np.load(a[a.index('--built') + 1]) if '--built' in a and a[a.index('--built') + 1].endswith('.npy') else np.array(json.load(open(a[a.index('--built') + 1]))).reshape(-1, 10) if '--built' in a else None
    stats = Counter(); shapes = []
    for R, C in SQUARES:
        shapes += read_square(R, C, built, stats)
    out = settle(shapes, built, stats); kept = np.array([p for r in shapes if r['kind'] == 'keep' for p in r['pts']]); plan = [(k, g) for k, g, _, _ in out]; new = {}
    for R, C in SQUARES:
        new.update(paint(R, C, kept, plan))
    over, n = crossings(out, built); print(dict(stats)); print(len(new), 'blocks of', len(have), 'change; over the footpaths:', dict(n))
    if '--write' in a:
        for name, b in new.items():
            Image.fromarray(b).save(os.path.join(SURF, name + '.webp'), lossless=True, quality=100, method=6)
        f = os.path.join(ROOT, 'town3d', 'inverloch-driveways.json'); was = json.load(open(f))      # (`join` is tools/inverloch/join_drives.py's)
        json.dump(dict(size=T['meta']['size'], over=[r[:5] for r in over], join=was.get('join', []), **({'sale': was['sale']} if 'sale' in was else {}), **({'village': was['village']} if 'village' in was else {})), open(f, 'w'), separators=(',', ':'))


if __name__ == '__main__':
    main()
