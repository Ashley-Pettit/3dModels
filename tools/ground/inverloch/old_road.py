"""Inverloch's ground pictures: the old road that still showed beside the real one, gone over with lawn.

  python3 tools/ground/inverloch/old_road.py --built built.json [--write]

The ground plan (town3d/inverloch-surface) has asphalt painted under every street, as wide as town.json says all the way along, with a round end on each.
The model lays its streets narrower than that where they split, open out or meet a roundabout, so the paint stuck out past them: dark lumps along the
Bass Highway and round the roundabouts, dark strips beside Powlett Street and the Kongwak road (Ash, 23 December 2026: "Look for errors in roads").

What may stay: 10 cm past a street, a lane, a corner, or anything the app has laid (which is under the kerb, where there's one). Paint past that goes, if it's a strip or a lump that never gets more than 2.7 m from the road; more than that is somebody's yard or car park.

--built takes the flat things the app has laid on the ground (built_slabs.js, run in the game, makes it). Safe to run again: it finds nothing the second time.
"""
import json, os, sys

import cv2
import numpy as np
import shapely
from shapely.geometry import Polygon, box

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '..', '..', 'inverloch')]
import asphalt
import straight_drives as sd

M, RES, PAD = sd.M, sd.RES, 200
N = RES + 2 * PAD
DEEP, NEAR = 2.7, 12       # a strip or a lump: never further than this from the road, for this far round (metres)
KEEP, EDGE = .1, 4


def allowed(built):
    """the outline of everything the painted road may show under"""
    roads = [r for r in sd.T['roads'] if len(r[5]) >= 4]; each, ring, _, _ = asphalt.streets(roads)
    out = [each[id(r)] if id(r) in each else asphalt.ribbon(r) for r in roads if not r[2] & 1 and (id(r) in each or r[0] in (4, 5))] + ring
    plan = json.load(open(os.path.join(sd.ROOT, 'town3d', 'inverloch-kerbs-plan.json'))); out += [Polygon(np.cumsum(np.array(c[0]).reshape(-1, 2), 0) / 100).buffer(0) for c in plan['corners']]
    dark = built[(built[:, 7:].max(1) < 40) & (built[:, 6] <= 25)]; out += [Polygon(q.reshape(3, 2) / 100) for q in dark[:, :6]]
    return [g.buffer(KEEP) for g in out]


def block(name):
    r, c = map(int, name.split('_')); lo = np.array([c * sd.BS - PAD * M, r * sd.BS - PAD * M]); img = np.zeros((N, N, 3), np.uint8)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            if f'{r + i}_{c + j}' not in sd.have: continue
            t = np.array(sd.Image.open(os.path.join(sd.SURF, f'{r + i}_{c + j}.webp')).convert('RGB')); y0, x0 = PAD + i * RES, PAD + j * RES
            ys, xs = slice(max(0, y0), min(N, y0 + RES)), slice(max(0, x0), min(N, x0 + RES)); img[ys, xs] = t[ys.start - y0:ys.stop - y0, xs.start - x0:xs.stop - x0]
    return lo, img


def outside(lo, shapes, tree):
    """how far each dot is outside what may stay, in metres (minus: inside it). Worked out on dots half as big"""
    m = np.zeros((N * 2, N * 2), np.uint8); q = lambda p: np.round((np.asarray(p) - lo) / M * 32 - 8).astype(np.int32)
    for i in tree.query(box(*(lo - 3), *(lo + N * M + 3)), predicate='intersects'):
        for p in shapely.get_parts(shapes[i]):
            if p.geom_type != 'Polygon' or p.is_empty: continue
            t = np.zeros_like(m) if p.interiors else m; cv2.fillPoly(t, [q(p.exterior.coords), *[q(h.coords) for h in p.interiors]], 1, shift=4)
            if p.interiors: m |= t
    d = cv2.distanceTransform(1 - m, cv2.DIST_L2, 5) - cv2.distanceTransform(m, cv2.DIST_L2, 5); return cv2.resize(d, (N, N), interpolation=cv2.INTER_AREA) * M / 2


def redo(name, shapes, tree):
    lo, img = block(name); K, D, _ = sd.kinds(img); tar = (K == sd.ASPH) & (cv2.distanceTransform(1 - D.astype(np.uint8), cv2.DIST_L2, 5) * M < EDGE)      # (and just past where the drawn ground gives way to the aerial picture: the old road is in that as well, and showed as dark specks)
    if not (img[..., 0] & 1).any() or not tar.any(): return None
    d = outside(lo, shapes, tree); left = tar & (d > .1); deep = left & (d > DEEP); k = int(NEAR / M)
    yard = left & (cv2.distanceTransform(1 - deep.astype(np.uint8), cv2.DIST_L2, 5) < k) if deep.any() else np.zeros_like(left); gone = left & ~yard
    n, lab, st, _ = cv2.connectedComponentsWithStats(gone.astype(np.uint8), connectivity=8); gone = np.isin(lab, [i for i in range(1, n) if st[i][4] * M * M >= .6])
    if not gone.any(): return None
    f = (img.astype(np.float32) - 128) / 80; r, g, b = f[..., 0].copy(), f[..., 1].copy(), f[..., 2]; hit = cv2.dilate(gone.astype(np.uint8), np.ones((19, 19), np.uint8)) > 0
    stay = cv2.distanceTransform(1 - yard.astype(np.uint8), cv2.DIST_L2, 5) * M if yard.any() else np.full(d.shape, 9., np.float32); past = np.minimum(d, stay)       # how far it is from the road that's left
    g[hit] = np.minimum(g, -past)[hit]; r[hit] = np.maximum(r, np.minimum(past, -b))[hit]; far = gone & ~D; r[far] = np.maximum(r, .6)[far]      # (the lawn comes right up to it, with no line of bare earth between)
    v = np.clip(np.round(np.stack([r, g], -1) * 80 + 128), 0, 255).astype(np.uint8); out = img.copy(); out[hit, 0] = v[hit, 0]; out[hit, 1] = v[hit, 1]; out[..., 0] = (out[..., 0] & 254) | ((img[..., 0] & 1) | gone)
    me = slice(PAD, PAD + RES); return (out[me, me], float(gone[me, me].sum() * M * M)) if (out[me, me] != img[me, me]).any() else None


if __name__ == '__main__':
    built = np.array(json.load(open(sys.argv[sys.argv.index('--built') + 1]))).reshape(-1, 10); shapes = allowed(built); tree = shapely.STRtree(shapes); new, much = {}, 0
    for name in sorted(sd.have):
        got = redo(name, shapes, tree)
        if got: new[name] = got[0]; much += got[1]
    print(len(new), 'blocks,', round(much), 'm2 of old road')
    if '--write' in sys.argv:
        for name, img in new.items(): sd.Image.fromarray(img).save(os.path.join(sd.SURF, name + '.webp'), lossless=True, quality=100, method=6)
        print('wrote', ' '.join(sorted(new)))
