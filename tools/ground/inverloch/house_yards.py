"""Inverloch's ground pictures: the dark yards round houses gone, and a driveway for every house that hasn't one (Ash, 26 December 2026: "Random artifacts around town").

When the ground was planned (inv_ground.py) every big roof got what a shop or a works has: asphalt all round it, up to 25 m out. Plenty of Inverloch's big roofs are houses, or
two or three units under one, so there were black slabs with sharp corners among the gardens: in Nesci Court, along Estuary View, off Messmate Terrace, round Veronica Street,
between Dixon Street and Golf Street. Some stood by themselves on a lawn, a triangle or a bar with no building left on it.

Google's satellite pictures of 2026 were looked at for each one: there are gardens there. (Looked at only: nothing here is taken from them but whether a yard is real.) The ones that
are real stay: KEEP, below.

What was yard is lawn. Then the driveways: most houses had one painted (3 m of concrete), but not the ones on those yards, nor those in the streets lawn_seams.py laid lawn in.
Each house with no concrete within BESIDE of it now gets one, straight to its street by the shortest way that misses every other house and, where it can, the trees. None if
somebody has built a real one there (--built takes the flat things the app has laid on the ground: built_slabs.js, run in the game, makes the file), if there's no clear way
within FAR, or in KEEP and SHOPS.

    python3 tools/ground/inverloch/house_yards.py --built built.json [--write] [--list]

Writes the blocks, and where a new driveway crosses a footpath adds the piece that lies over it to town3d/inverloch-driveways.json, as straight_drives.py does. Then run
tools/inverloch/kerbs.py, so the kerbs drop at them. A second run finds next to nothing.

`--homes=@file` gives a driveway to just the houses whose middles are listed there under `homes`, and leaves the yards alone; `--clear=file` is more to keep a driveway off, as a
tree is: a list of [x, z] (bins, poles, letterboxes). That's how the houses that had only a loose strip of concrete beside them got one (29 December 2026: stray-strips.json).
"""
import hashlib, json, os, re, sys
from pathlib import Path

import cv2
import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import nearest_points

HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE.parents[1] / 'inverloch')]
import asphalt
import old_road as old
import scraps
import straight_drives as sd

M, RES, PAD, N = sd.M, sd.RES, old.PAD, old.N
# where the asphalt is real (x0, z0, x1, z1): the industrial estate, the motel and units by the highway, the office of the caravan park on Cuttriss Street, the two clubs by
# the oval on the highway, the middle of town
KEEP = [(-1340, -1090, -905, -640), (-1340, -640, -953, -560), (-835, -1085, -655, -960), (905, -475, 1045, -345), (690, -1265, 805, -1140), (-335, -525, 335, -120)]
# where no house wants a driveway painted: the caravan parks, the resort, the primary school
SHOPS = [(880, -470, 1700, -170), (-2705, 570, -2405, 772), (-4200, 1040, -3480, 1500), (-300, -700, -60, -560)]
LEAST = 12.0                      # m2: what's smaller is scraps.py's
WIDE, FAR, UNDER = 3.0, 36.0, .6  # a driveway's width, the longest one, and how far it runs in under the street and the house's wall
HOUSE, BESIDE, REAL = 85.0, 6.0, 4.0  # the smallest roof that's a house; a house has a driveway if there's concrete this near, or something built this near (metres)
S = 2                             # dots to the metre in the town-wide picture


def streets():
    """every street's and lane's own outline, and the paths'"""
    roads = [r for r in sd.T['roads'] if len(r[5]) >= 4]; each, ring, _, _ = asphalt.streets(roads); shape = lambda r: each[id(r)] if id(r) in each else asphalt.ribbon(r)
    return [shape(r) for r in roads if not r[2] & 1] + ring, [shape(r) for r in roads if not r[2] & 1 and r[0] <= 4 and r[1] == 0] + ring


def yards(every):
    """the town's yards at half a metre a dot: their number at each dot, and what each one is"""
    names = [tuple(map(int, n.split('_'))) for n in sd.have]; r0, c0 = min(r for r, _ in names), min(c for _, c in names); lo = np.array([c0 * sd.BS, r0 * sd.BS])
    W, H = int((max(c for _, c in names) + 1 - c0) * sd.BS * S) + 1, int((max(r for r, _ in names) + 1 - r0) * sd.BS * S) + 1; q = lambda p: np.round((np.asarray(p) - lo) * S * 16 - 8).astype(np.int32)
    road = np.zeros((H, W), np.uint8); tar = np.zeros((H, W), np.uint8)
    for g in every:
        for p in shapely.get_parts(g.buffer(.8)): cv2.fillPoly(road, [q(p.exterior.coords)], 1, shift=4)
    for r, c in names:
        im = np.array(sd.Image.open(f'{sd.SURF}/{r}_{c}.webp').convert('RGB')); K = np.argmax(im, 2) + 1; K[im.max(2) < 128] = 0; a = ((K == sd.ASPH) & ((im[..., 0] & 1) > 0)).astype(np.float32)
        x0, y0 = (c - c0) * sd.BS * S, (r - r0) * sd.BS * S; n = int(sd.BS * S) + 2; s = cv2.warpAffine(a, np.float32([[M * S, 0, x0 - round(x0)], [0, M * S, y0 - round(y0)]]), (n, n), flags=cv2.INTER_AREA)
        y, x = round(y0), round(x0); h, w = min(H - y, n), min(W - x, n); tar[y:y + h, x:x + w] |= (s[:h, :w] > .5).astype(np.uint8)
    n, lab, st, mid = cv2.connectedComponentsWithStats(cv2.morphologyEx(tar & (1 - road), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), connectivity=8); out = []
    for i in range(1, n):
        area, (x, z) = st[i][4] / S / S, mid[i] / S + lo
        if area >= LEAST and not any(a <= x <= c and b <= z <= d for a, b, c, d in KEEP): out.append((i, round(float(area)), round(float(x), 1), round(float(z), 1)))
    return lo, lab, st, out


def drives(sealed, built, homes=None, clear=()):
    """a way in for each house that has none"""
    roofs = [Polygon(p).buffer(0) for p in sd.HOUSES]; tree = shapely.STRtree(roofs); sealed = [g for g in sealed if not g.is_empty]; ways = shapely.STRtree(sealed); trunks = shapely.STRtree(shapely.points(np.vstack([sd.TREES, np.reshape(clear, (-1, 2))]))); have = {}; plan, none = [], []
    real = shapely.STRtree([Polygon(q.reshape(3, 2) / 100) for q in built[built[:, 6] <= 30, :6]]); inside = lambda q, x, z: any(a <= x <= c and b <= z <= d for a, b, c, d in q)

    def concrete(p):
        k = f'{int(p.y // sd.BS)}_{int(p.x // sd.BS)}'
        if k not in have: have[k] = sd.kinds(np.array(sd.Image.open(f'{sd.SURF}/{k}.webp').convert('RGB')))[0] == sd.CONC if k in sd.have else None
        return have[k] is not None and bool(have[k][int(p.y % sd.BS / M), int(p.x % sd.BS / M)])
    for k, r in enumerate(roofs):
        c = r.centroid
        if homes is not None and not any(abs(c.x - x) < 1 and abs(c.y - z) < 1 for x, z in homes): continue
        if r.area < HOUSE or f'{int(c.y // sd.BS)}_{int(c.x // sd.BS)}' not in sd.have or inside(KEEP + SHOPS, c.x, c.y): continue
        if len(real.query(r.buffer(REAL), predicate='intersects')) or sum(concrete(e.interpolate(t)) for w in (1.2, 2.6, 4.2, BESIDE) for e in [r.buffer(w).exterior] for t in np.arange(0, e.length, .8)) >= 3: continue
        edge = r.exterior; corners = shapely.points(np.array(edge.coords)[:-1]); best = None
        for t in np.arange(0, edge.length, 1.):
            p = edge.interpolate(t); a = nearest_points(sealed[ways.nearest(p)], p)[0]; L = p.distance(a)
            if not 1.5 < L < FAR: continue
            u = np.array([a.x - p.x, a.y - p.y]) / L; s = np.array([p.x, p.y]); strip = LineString([s - u * UNDER, np.array([a.x, a.y]) + u * UNDER]).buffer(WIDE / 2, cap_style=2); cost = L + .3 * abs(shapely.distance(corners, p).min() - 2.2)
            if best and cost >= best[0] or strip.intersection(r).area > WIDE * UNDER * 2.6: continue      # (the second: it would run along under the house)
            if any(m != k and roofs[m].intersection(strip).area > .3 for m in tree.query(strip, predicate='intersects')): continue
            cost += 8 * len(trunks.query(strip.buffer(.4), predicate='intersects'))
            if not best or cost < best[0]: best = (cost, strip)
        if best: plan.append(best[1])
        else: none.append((round(c.x), round(c.y)))
    return plan, none


def redo(name, sealed, tree, lo, lab, bad, plan, ptree):
    """a block with its yards gone and its new driveways in. `sealed`: the streets and lanes, whose asphalt stays (a footpath's doesn't: a yard ran on under it)"""
    at, img = old.block(name); K, D, _ = sd.kinds(img)
    if not (img[..., 0] & 1).any(): return None
    x = ((at[0] + (np.arange(N) + .5) * M - lo[0]) * S).astype(int); y = ((at[1] + (np.arange(N) + .5) * M - lo[1]) * S).astype(int); ok = (x >= 0) & (x < lab.shape[1]); up = (y >= 0) & (y < lab.shape[0]); mine = np.zeros((N, N), bool)
    mine[np.ix_(up, ok)] = bad[lab[np.ix_(y[up], x[ok])]]; past = old.outside(at, sealed, tree); loose = (K == sd.ASPH) & D & (past > .02); gone = np.zeros((N, N), bool)
    if mine.any():                        # all of it, and what ran on from it under a footpath and out to the kerb
        near = cv2.distanceTransform(1 - mine.astype(np.uint8), cv2.DIST_L2, 5) * M < 8; _, L = cv2.connectedComponents((loose & near).astype(np.uint8), connectivity=8); ids = np.unique(L[mine & loose]); gone = np.isin(L, ids[ids > 0])
    hit = ptree is not None and len(ptree.query(box(*at, *(at + N * M)))) > 0
    if not gone.any() and not hit: return None
    f = (img.astype(np.float32) - 128) / 80; was = K.copy(); d2 = D.copy()
    if gone.any(): scraps.swap(f, K, gone, sd.ASPH, sd.LAWN); K[gone] = sd.LAWN
    if hit:
        d = -old.outside(at, plan, ptree); new = d > -1.7; f[..., 2][new] = np.maximum(f[..., 2], d)[new]; keep = past <= 0        # (the asphalt under the street stays as it is)
        f[..., 0][new] = np.minimum(f[..., 0], -d)[new]; f[..., 1][new & ~keep] = np.minimum(f[..., 1], -d)[new & ~keep]; K[(d > 0) & ~keep] = sd.CONC; d2 |= d > .02
    me = slice(PAD, PAD + RES)
    if not (K != was)[me, me].any(): return None
    out = img.copy(); near = cv2.dilate((K != was).astype(np.uint8), np.ones((19, 19), np.uint8)) > 0; v = np.clip(np.round(f * 80 + 128), 0, 255).astype(np.uint8); out[near] = v[near]
    out[..., 0] = (out[..., 0] & 254) | d2; out[..., 1] = (out[..., 1] & 254) | (img[..., 1] & 1); return out[me, me], float((gone[me, me]).sum() * M * M)


def save(new):
    surf = Path(sd.SURF)
    for name, img in new.items(): sd.Image.fromarray(img).save(surf / f'{name}.webp', lossless=True, quality=100, method=6)
    idx = json.loads((surf / 'index.json').read_text()); idx['made'] = hashlib.sha256(b''.join((surf / f'{n}.webp').read_bytes() for n in idx['tiles'])).hexdigest()[:12]; (surf / 'index.json').write_text(json.dumps(idx, separators=(',', ':')))
    return hashlib.sha256((surf / 'index.json').read_bytes()).hexdigest()[:8]


def main():
    built = np.array(json.load(open(sys.argv[sys.argv.index('--built') + 1]))).reshape(-1, 10); write = '--write' in sys.argv; arg = lambda k: next((a[len(k):] for a in sys.argv if a.startswith(k)), None); homes, clear = arg('--homes=@'), arg('--clear='); every, sealed = streets(); sealed = [g for g in sealed if not g.is_empty]; tree = shapely.STRtree(sealed); app = Path(sd.ROOT) / 'app.html'
    homes, clear = json.loads(Path(homes).read_text())['homes'] if homes else None, json.loads(Path(clear).read_text()) if clear else ()
    lo, lab, st, out = yards(every); out = [] if homes else out; bad = np.zeros(lab.max() + 1, bool); bad[[o[0] for o in out]] = True; print(len(out), 'yards,', sum(o[1] for o in out), 'm2')
    if '--list' in sys.argv: print(json.dumps([o[1:] for o in sorted(out, key=lambda o: -o[1])]))
    new = {}
    for name in sorted(sd.have) if out else ():
        got = redo(name, sealed, tree, lo, lab, bad, [], None)
        if got: new[name] = got[0]
    print(len(new), 'blocks')
    if write and new: save(new)
    # (the driveways are worked out on the ground as it is without the yards: a dry run with yards still to go finds fewer than there'll be)
    plan, none = drives(sealed, built, homes, clear); ptree = shapely.STRtree(plan) if plan else None; bad[:] = False; new = {}; print(len(plan), 'driveways,', round(sum(p.area for p in plan)), 'm2;', len(none), 'houses with no clear way out')
    for name in sorted(sd.have) if plan else ():
        got = redo(name, sealed, tree, lo, lab, bad, plan, ptree)
        if got: new[name] = got[0]
    over, n = sd.crossings([('drive', np.array(p.exterior.coords)[:-1], None, {'reach': True}) for p in plan], None) if plan else ([], {}); print(len(new), 'blocks; over the footpaths:', dict(n))
    if not write: return
    v = save(new); s, k = re.subn(r'inverloch-surface/index\.json\?v=[0-9a-f]+', f'inverloch-surface/index.json?v={v}', app.read_text(encoding='utf8')); assert k == 1; f = Path(sd.ROOT) / 'town3d/inverloch-driveways.json'
    if over: was = json.loads(f.read_text()); was['over'] += [r[:5] for r in over]; f.write_text(json.dumps(was, separators=(',', ':')))
    d = hashlib.sha256(f.read_bytes()).hexdigest()[:8]; s, k = re.subn(r'inverloch-driveways\.json\?v=[0-9a-f]+', f'inverloch-driveways.json?v={d}', s); assert k == 1; app.write_text(s, encoding='utf8'); print('wrote them; index ?v=' + v, 'driveways ?v=' + d)


if __name__ == '__main__': main()
