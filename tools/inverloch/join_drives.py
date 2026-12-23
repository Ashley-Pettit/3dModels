"""Inverloch's driveways that stop short of the street, carried on to it.

  python3 tools/inverloch/join_drives.py flat.json [--list out.json] [--write]

Ash, 23 December 2026, with a picture of a driveway that ended 1.5 m short of the kerb: "Connect driveways properly in Inverloch". Two kinds stop short:

  built     somebody has laid it in front of a house (app.html, or a module of its own). Each gets a piece in the same colour from its front edge to the
            kerb, opening out by half a metre each side, over the footpath where there's one between. They're `join` in town3d/inverloch-driveways.json:
            [colour, how high the driveway lies (cm), the points along its front, the points along the street], and town3d/inverloch-driveways.mjs lays them
  painted   part of the ground's picture (town3d/inverloch-surface): the picture is painted on to the street

flat.json is what's lying flat in the running town, from tools/inverloch/built_paving.js. **tidy_drives.py comes after it**, and gives each its final shape. It paints on the pictures as they were before it (from git), not on its own work. After --write run tools/inverloch/kerbs.py (the kerb drops where a
painted driveway comes to it).
"""
import json, math, os, sys
import cv2
import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'ground', 'inverloch'))
import straight_drives as sd  # noqa: E402

M, N, MAR = sd.M, sd.N, sd.MAR
COLS = 7                      # points along each end
MOST = 8.0                    # the furthest a driveway is from the street it's joined to
# The painted driveways that stop short, by a place on the front of each. The rest of what this finds in the pictures already reaches the street, or isn't a
# driveway: a front path, a patio, the paving round a caravan park's cabins, the ring round a roundabout
PAINTED = [(-1474.2, -783.2), (195.4, -1198.5), (-596.4, -1095.8), (-1739.7, -234.7), (-1810.2, -237.4), (-653.4, 58.6), (-422.2, 97.0), (-406.1, 99.2), (-391.7, 101.2), (904.2, -366.8), (-2640.6, 823.6), (-1590.2, 522.6), (-2106.0, 804.7)]
NOT = [(-2020.4, -177.5)]      # built ones best left as they are, by a place in the piece that would join them
SKIP = ('Footpath', 'CarPark', 'Esplanade', 'Arrival', 'Jetty', 'Williams', 'Bunurong', 'Cashin', 'Ses', 'Bear', 'Museum', 'Glade', 'Capeview', 'Yacht', 'Soundshell', 'MillerTerrace',
        'CuttrissSuperior', 'MelaleucaMews')       # (villas that face each other across a lane, and two driveways behind a strip somebody painted)


def find(flat):
    names = sorted({f[0] for f in flat if f[0].startswith('inv')}); ident = {n: i + 1 for i, n in enumerate(names)}
    A = np.array([[*f[1:8], ident.get(f[0], 0), *f[8:11]] for f in flat if f[7] < .30]); out = []
    bad = {ident[n] for n in names if any(k in n for k in SKIP)}
    kern = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)); trees = STRtree([Point(p) for p in sd.TREES])
    for R, C in sd.SQUARES:
        img = sd.blocks(R, C)
        if not img.any():
            continue
        K, _, _ = sd.kinds(img); roof, road, lane, path, _ = sd.rasters(R, C, None); lo = sd.origin(R, C); hi = lo + N * M
        px = lambda p: np.round((np.asarray(p) - lo) / M * 16 - 8).astype(np.int32)
        a = A[(A[:, 0] > lo[0] - 9) & (A[:, 0] < hi[0] + 9) & (A[:, 1] > lo[1] - 9) & (A[:, 1] < hi[1] + 9)]
        built, other = np.zeros((N, N), np.int16), np.zeros((N, N), np.uint8); tint = np.zeros((N, N, 3), np.float32); high = np.zeros((N, N), np.float32)
        for q in a:
            p = px(q[:6].reshape(3, 2))
            if q[7] > 0 and q[6] < .13:
                cv2.fillConvexPoly(built, p, int(q[7]), shift=4); cv2.fillConvexPoly(tint, p, [float(v) for v in q[8:11]], shift=4); cv2.fillConvexPoly(high, p, float(q[6]), shift=4)
            elif q[7] == 0 and q[6] < .2:
                cv2.fillConvexPoly(other, p, 1, shift=4)
        S = road | lane; conc = (K == sd.CONC)
        dist, lab = cv2.distanceTransformWithLabels((~S).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); iy, ix = np.nonzero(S); look = np.zeros(lab.max() + 1, np.int64); look[lab[iy, ix]] = np.arange(len(iy))
        for kind, V in (('built', (built > 0) & ~S), ('painted', conc & ~S & ~path & ~(built > 0))):
            V = V.astype(np.uint8); V = cv2.morphologyEx(V, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); V = cv2.morphologyEx(V, cv2.MORPH_OPEN, kern); n, L, st, _ = cv2.connectedComponentsWithStats(V, connectivity=4)
            for k in range(1, n):
                x, y, w, h, ar = st[k]
                if ar * M * M < 9:
                    continue
                Y, X = np.nonzero(L[y:y + h, x:x + w] == k); Y += y; X += x; d = dist[Y, X] * M; j = int(d.argmin()); g = float(d[j])
                if g < .5 or g > MOST or not (MAR <= X[j] < N - MAR and MAR <= Y[j] < N - MAR):
                    continue
                q = look[lab[Y[j], X[j]]]; dr = np.array([ix[q] - X[j], iy[q] - Y[j]], float); dr /= np.hypot(*dr) or 1
                w = int(np.bincount(built[Y, X], minlength=len(names) + 1)[1:].argmax()) + 1 if kind == 'built' else 0
                if kind == 'built':
                    x0, x1, y0, y1 = lo[0] + X.min() * M - 9, lo[0] + X.max() * M + 9, lo[1] + Y.min() * M - 9, lo[1] + Y.max() * M + 9
                    t = a[(a[:, 7] == w) & (a[:, 6] < .13) & (a[:, [0, 2, 4]].min(1) > x0) & (a[:, [0, 2, 4]].max(1) < x1) & (a[:, [1, 3, 5]].min(1) > y0) & (a[:, [1, 3, 5]].max(1) < y1)][:, :6].reshape(-1, 3, 2)
                    g_ = shapely.polygons(t); own = shapely.unary_union(shapely.buffer(shapely.make_valid(g_[shapely.area(g_) > .002]), .015, join_style='mitre'))
                else:
                    cs, _ = cv2.findContours((L == k).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); own = shapely.unary_union([Polygon(lo + (c_[:, 0] + .5) * M).buffer(.1) for c_ in cs if len(c_) > 2])
                r = join(kind, dr, X, Y, S, path, roof, conc if kind == 'built' else None, own, lo, trees)
                if isinstance(r, str):
                    out.append(dict(kind=kind, why=r, x=float(lo[0] + (X[j] + .5) * M), z=float(lo[1] + (Y[j] + .5) * M), gap=g, area=ar * M * M)); continue
                w_ = w
                if kind == 'built' and w_ in bad:
                    continue
                front = d < g + 2; c = tint[Y[front], X[front]]; c = np.median(c[c.sum(1) > .01], 0) if kind == 'built' else None; hh = float(np.median(high[Y[front], X[front]]))
                out.append(dict(kind=kind, who=names[w_ - 1] if w_ else 'painted', gap=round(g, 2), area=round(ar * M * M), colour=None if c is None else [round(float(v), 4) for v in c], high=round(hh, 3), **r))
        print(R, C, len(out), flush=True)
    return out


def join(kind, dr, X, Y, S, path, roof, conc, own, lo, trees):
    """from the front of a driveway (the pixels X, Y) to the street, or why not. `dr` is the way to the nearest bit of street, `own` its outline"""
    P = np.stack([X, Y], 1) * M; box = cv2.minAreaRect(np.stack([X, Y], 1).astype(np.float32)); an = math.radians(box[2])
    ax = [np.array([math.cos(an + q * math.pi / 2), math.sin(an + q * math.pi / 2)]) for q in range(4)]; best = max(ax, key=lambda v: float(v @ dr)); lean = math.degrees(math.acos(min(1, float(best @ dr))))
    along, across = np.ptp(P @ best), np.ptp(P @ np.array([-best[1], best[0]]))
    if across > 9.5 and along < 5 or along < across * .55 and across > 7:
        return 'a strip beside the street'
    # a long one goes the way its last few metres go (one that bends isn't square to the box round the whole of it)
    if along > 1.6 * across or along > 6 and across < 9:
        t = P @ dr; a, b = P[t > t.max() - 1.4], P[(t < t.max() - 2.2) & (t > t.max() - 3.6)]
        if len(a) * M * M > 2 and len(b) * M * M > 2 and np.ptp(b @ np.array([-dr[1], dr[0]])) < 4.6:
            d = a.mean(0) - b.mean(0); d /= np.hypot(*d); q = math.degrees(math.acos(min(1, float(d @ dr))))
            if q < 32:
                best, lean = d, q
    why = None
    for v in ([best, dr] if 2 < lean < 32 else [best] if lean <= 2 else [dr]):
        r = reach(v, P, S, path, roof, conc, own, lo, trees)
        if not isinstance(r, str):
            return dict(**r, lean=int(round(lean)))
        why = why or r
    return why


def reach(v, P, S, path, roof, conc, own, lo, trees):
    u = np.array([-v[1], v[0]]); w = lambda q, t: lo + (q * u + t * v) + .5 * M; U, V = P @ u, P @ v; top = V.max()
    # how wide it is a metre back from its front, and where
    wide = None
    for back in (.8, 1.2, .5, 1.8):
        c = own.intersection(LineString([w(U.min() - 1, top - back), w(U.max() + 1, top - back)])); bits = [g for g in getattr(c, 'geoms', [c]) if g.length > 1.8]
        if bits:
            g = max(bits, key=lambda g: g.length); t = sorted(float((np.array(q) - lo - .5 * M) @ u) for q in g.coords); wide = (t[0], t[-1]); break
    if not wide:
        return 'narrow'
    ua, ub = wide[0] + .04, wide[1] - .04; full = ub - ua
    if full > 11:
        return 'wide'
    if full > 6.4:
        mid = (ua + ub) / 2; ua, ub = mid - 3.0, mid + 3.0
    A, B, back, crosses, painted = [], [], [], 0, 0; cols = np.linspace(ua, ub, COLS)
    for q in cols:
        c = own.intersection(LineString([w(q, top - 5), w(q, top + MOST + 3)])); t = [float((np.array(z) - lo - .5 * M) @ v) for g in getattr(c, 'geoms', [c]) for z in getattr(g, 'coords', [])]
        if not t:
            return 'a gap in its front'
        a = max(t); t = a + .1; hit = None; on = grass = 0
        while t < a + MOST + 3:
            p = q * u + t * v; xi, yi = int(p[0] / M + .5), int(p[1] / M + .5)
            if not (0 <= xi < N and 0 <= yi < N):
                return 'off the map'
            if S[yi, xi]:
                hit = t; break
            if roof[yi, xi]:
                return 'a house in the way'
            if conc is not None and conc[yi, xi] and grass > .3 and not path[yi, xi]:
                painted += 1; hit = t + .25; break
            on += path[yi, xi]; grass += .1 * (not path[yi, xi]); t += .1
        if hit is None:
            return 'no street that way'
        # a footpath just before the front, or a metre or two back from it: it lies over the driveway. From the near side of it, then, so the driveway goes over
        k = np.arange(top - 5, a, .1); xi, yi = np.clip(((q * u[0] + k * v[0]) / M + .5).astype(int), 0, N - 1), np.clip(((q * u[1] + k * v[1]) / M + .5).astype(int), 0, N - 1); w_ = np.flatnonzero(path[yi, xi])
        if len(w_) and a - k[w_[-1]] < 3.4:
            j = w_[-1]
            while j > 0 and path[yi[j - 1], xi[j - 1]]:
                j -= 1
            if own.buffer(.1).contains(Point(w(q, k[j] - .7))):
                back.append((q, k[j] - .55))
        crosses += on > 3; A.append((q, a)); B.append((q, hit, grass))
    if 0 < painted <= COLS // 2:      # (it only clips one: on to the street)
        return reach(v, P, S, path, roof, None, own, lo, trees)
    ends, starts = np.array([t for _, t, _ in B]), np.array([t for _, t in A])
    if np.mean([g for _, _, g in B]) < .3 or (ends - starts < .55).sum() >= 2:
        return 'joined already'
    # (a corner of it that lies well back from the rest is somebody's edging, or the far side of a footpath)
    step = cols[1] - cols[0]; k = int(starts.argmax())
    for i in list(range(k + 1, COLS)) + list(range(k - 1, -1, -1)):
        near = starts[i - 1] if i > k else starts[i + 1]; starts[i] = max(starts[i], near - 1.2 * step)
    A = list(zip(cols, starts - .12))      # (and it starts 12 cm inside the driveway, a little over it, so there's no grass showing at the join)
    if len(back) >= COLS - 2:
        fit = np.polyfit([q for q, _ in back], [t for _, t in back], 1); A = [(q, float(np.polyval(fit, q))) for q in cols]; crosses = COLS
    if np.ptp(ends) > 3.2 or (ends - starts).max() > MOST + 1.5:
        return 'too far, or too far round'
    slope = np.polyfit(cols, ends, 1)
    if abs(slope[0]) > .85:
        return 'too far, or too far round'
    fl = 0 if painted > COLS // 2 else .5; Q = np.linspace(ua - fl, ub + fl, COLS); E = [(q, float(np.polyval(slope, q))) for q in Q]
    ring = Polygon([w(*A[0]), w(*A[-1]), w(*E[-1]), w(*E[0])]).buffer(0)
    if len(trees.query(ring.buffer(-.15), predicate='intersects')):
        return 'a tree in the way'
    r = lambda L: [w(*q).round(2).tolist() for q in L]
    return dict(a=r(A), b=r(E), path=bool(crosses > COLS // 2), to='paint' if painted > COLS // 2 else 'street', grass=round(float(np.mean([g for _, _, g in B])), 2), wide=round(float(full), 1))


def paint(rings):
    """the ground's pictures with these pieces of concrete added: blue rises over them, and the lawn and asphalt fall away"""
    from PIL import Image
    BS, R = sd.BS, sd.RES; tiles = {}
    for ring in rings:
        x0, z0, x1, z1 = ring.buffer(1.7).bounds
        for r in range(int(z0 // BS), int(z1 // BS) + 1):
            for c in range(int(x0 // BS), int(x1 // BS) + 1):
                f = os.path.join(sd.SURF, f'{r}_{c}.webp')
                if not os.path.exists(f):
                    continue
                b = tiles.setdefault(f, np.array(Image.open(f).convert('RGB')).astype(np.int16)); q = (np.array(ring.exterior.coords) - [c * BS, r * BS]) / BS * R
                m = np.zeros((R, R), np.uint8); cv2.fillPoly(m, [np.round((q - .5) * 16).astype(np.int32)], 1, shift=4)
                if not m.any() and not ring.intersects(shapely.box(c * BS, r * BS, (c + 1) * BS, (r + 1) * BS)):
                    continue
                X, Y = np.meshgrid(np.arange(R), np.arange(R)); lo_, hi_ = np.floor(q.min(0) - 9).astype(int).clip(0, R), np.ceil(q.max(0) + 9).astype(int).clip(0, R); s = (slice(lo_[1], hi_[1]), slice(lo_[0], hi_[0]))
                P = shapely.points((X[s] + .5) / R * BS + c * BS, (Y[s] + .5) / R * BS + r * BS); d = shapely.distance(P, ring.exterior) * np.where(shapely.contains(ring, P), 1, -1); up = np.clip(np.round(128 + 80 * d), 0, 255).astype(np.int16)
                B = b[s]; low = B[..., :2] & 1; B[..., 2] = np.maximum(B[..., 2], np.where(d > -1.6, up, 0)); near = d > -1.6
                for k in (0, 1):
                    B[..., k] = np.where(near, np.minimum(B[..., k], 256 - up).clip(0, 255) & ~1, B[..., k] & ~1) | (low[..., k] if k == 0 else np.where(d > -.1, 0, low[..., k]))
                b[s] = B
    for f, b in tiles.items():
        Image.fromarray(b.astype(np.uint8)).save(f, lossless=True, quality=100, method=6)
    return sorted(os.path.basename(f) for f in tiles)


def main():
    flat = json.load(open(sys.argv[1]))['flat']; J = find(flat)
    if '--list' in sys.argv:
        json.dump(J, open(sys.argv[sys.argv.index('--list') + 1], 'w'), default=float)
    mine = [j for j in J if 'why' not in j and j['kind'] == 'painted' and any(math.hypot(j['a'][COLS // 2][0] - x, j['a'][COLS // 2][1] - z) < 2.5 for x, z in PAINTED)]; built = [j for j in J if 'why' not in j and j['kind'] == 'built']
    # (the parts of one either side of a footpath are found one at a time: the piece that starts furthest back is enough)
    ring = lambda j: Polygon(j['a'] + j['b'][::-1]).buffer(0); built.sort(key=lambda j: -ring(j).area); keep = []
    for j in built:
        g = ring(j)
        if not any(g.intersection(o).area > .35 * g.area for _, o in keep) and not any(g.buffer(1).contains(Point(p)) for p in NOT):
            keep.append((j, g))
    built = [j for j, _ in keep]
    print(len(built), 'built and', len(mine), 'of', len(PAINTED), 'painted driveways to join')
    if '--write' not in sys.argv:
        return
    cm = lambda P: [int(round(v * 100)) for p in P for v in p]; f = os.path.join(ROOT, 'town3d', 'inverloch-driveways.json'); plan = json.load(open(f))
    plan['join'] = [[[int(round(min(1, max(0, c)) * 255)) for c in j['colour']], max(3, int(round(j['high'] * 100))), cm(j['a']), cm(j['b'])] for j in built]
    # (a piece over a footpath that one of these goes over too would lie in the same place)
    own = [Polygon(j['a'] + j['b'][::-1]).buffer(0).buffer(.3) for j in built]; mid = lambda o: Point(o[1] / 100 + np.mean(o[3][0::3]) / 100, o[2] / 100 + np.mean(o[3][1::3]) / 100); n = len(plan['over'])
    plan['over'] = [o for o in plan['over'] if not (o[0] and any(g.contains(mid(o)) for g in own))]; print(n - len(plan['over']), 'pieces over the footpaths now part of one')
    json.dump(plan, open(f, 'w'), separators=(',', ':'))
    rings = []
    for j in mine:      # (from half a metre inside it to half a metre under the street)
        a, b = np.array(j['a']), np.array(j['b']); d = b.mean(0) - a.mean(0); d /= np.hypot(*d); rings.append(Polygon(np.vstack([a[[0, -1]] - d * .5, b[[-1, 0]] + d * .5])).buffer(0))
    print(paint(rings))
    import hashlib
    import re
    f = os.path.join(sd.SURF, 'index.json'); I = json.load(open(f)); I['made'] = hashlib.sha256(b''.join(open(os.path.join(sd.SURF, n + '.webp'), 'rb').read() for n in I['tiles'])).hexdigest()[:12]; open(f, 'w').write(json.dumps(I, separators=(',', ':')))
    h = os.path.join(ROOT, 'app.html'); t = open(h, encoding='utf8').read()
    for name in ('inverloch-surface/index.json', 'inverloch-driveways.json'):
        t, n = re.subn(re.escape(name) + r'\?v=[0-9a-f]+', name + '?v=' + hashlib.sha256(open(os.path.join(ROOT, 'town3d', name), 'rb').read()).hexdigest()[:8], t); print(name, n, 'place(s) in app.html')
    open(h, 'w', encoding='utf8').write(t)


if __name__ == '__main__':
    main()
