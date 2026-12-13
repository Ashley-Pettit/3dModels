#!/usr/bin/env python3
"""Read each building's roof from the aerial tiles: its colour, and how much of it is solar panels.

For a box (buildings.bin), the middle 75% of it each way; for a big building's outline (map.json blocks), 85% of it in
from its edge. Tree cover (green) and deep shadow are left out. The colour is the mean of the roof's lighter half (from the
45th to the 92nd percentile of brightness): the lit side, as the eye takes a roof's colour from the air. Panels are only told
on a light roof, where they stand out dark (under half the lit side's brightness, and under 75 of 255, neutral or blue): on a
darker roof a shaded face or a tree's shadow looks the same, so it says "not known" (-1) and the model makes its own.

    python3 tools/logan/roofs/sample.py     # writes WORK/roofs.pkl (about a minute on two cores)
"""
import sys, os, math, json, pickle, numpy as np
from multiprocessing import Pool
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from common import *

R = 6378137.0
def merc(lat, lon): return R * np.radians(lon), R * np.log(np.tan(np.pi / 4 + np.radians(lat) / 2))


def tile_img(key):
    i, j = key; im = np.asarray(Image.open(WORK / 'tiles' / f'{i}_{j}.jpg').convert('RGB')); m = json.load(open(WORK / 'tiles' / f'{i}_{j}.json'))
    return im, m['bb'], m['px']


def to_px(bb, px, x, z):
    lat, lon = xz2ll(np.asarray(x, float), np.asarray(z, float)); mx, my = merc(lat, lon)
    return (mx - bb[0]) / (bb[2] - bb[0]) * px, (bb[3] - my) / (bb[3] - bb[1]) * px


def roof_stats(P):
    """P: the roof's pixels (N x 3). Its colour, the share of it that is panels (-1: not known), the share under trees, how many pixels."""
    P = P.astype(float); r, g, b = P[:, 0], P[:, 1], P[:, 2]; lum = 0.3 * r + 0.59 * g + 0.11 * b
    veg = (2 * g - r - b > 22) & (g > r); keep = ~veg & (lum > 22)
    if keep.sum() < 6: return None
    hi = np.percentile(lum[keep], 80)
    panel = keep & (lum < min(0.5 * hi, 75)) & (b >= r - 6) & (np.abs(r - g) < 24) if hi >= 165 else None
    rest = keep & ~panel if panel is not None else keep
    if rest.sum() < 0.25 * keep.sum(): panel[:] = False; rest = keep
    Q = P[rest]; Lq = lum[rest]; lo, top = np.percentile(Lq, [45, 92]); band = (Lq >= lo) & (Lq <= top)
    col = Q[band].mean(0) if band.sum() >= 3 else Q.mean(0)
    return col, (panel.sum() / keep.sum() if panel is not None else -1), veg.mean(), int(keep.sum())


def boxes_in(key, X, Z, W, D, A, idx, shrink=0.75):
    im, bb, px = tile_img(key); out = {}
    # the tile's pixels as a straight map of the model's metres (true to well under a pixel over a kilometre)
    x0, z0 = float(np.mean(X[idx])), float(np.mean(Z[idx]))
    p0 = np.array(to_px(bb, px, x0, z0)); J = np.c_[np.array(to_px(bb, px, x0 + 1, z0)) - p0, np.array(to_px(bb, px, x0, z0 + 1)) - p0]; Ji = np.linalg.inv(J)
    for k in idx:
        c, s = math.cos(A[k]), math.sin(A[k]); w = W[k] * shrink / 2; d = D[k] * shrink / 2; ex = abs(w * c) + abs(d * s); ez = abs(w * s) + abs(d * c)
        P = (J @ (np.array([[X[k] - ex, Z[k] - ez], [X[k] + ex, Z[k] + ez], [X[k] - ex, Z[k] + ez], [X[k] + ex, Z[k] - ez]]) - [x0, z0]).T).T + p0
        xa, xb = int(max(0, math.floor(P[:, 0].min()))), int(min(px - 1, math.ceil(P[:, 0].max()))); ya, yb = int(max(0, math.floor(P[:, 1].min()))), int(min(px - 1, math.ceil(P[:, 1].max())))
        if xb <= xa or yb <= ya: continue
        gx, gy = np.meshgrid(np.arange(xa, xb + 1) + .5, np.arange(ya, yb + 1) + .5)
        m = (Ji @ np.vstack([gx.ravel() - p0[0], gy.ravel() - p0[1]])).T + [x0, z0]
        dx = m[:, 0] - X[k]; dz = m[:, 1] - Z[k]; inside = (np.abs(dx * c + dz * s) <= w) & (np.abs(-dx * s + dz * c) <= d)
        if inside.sum() < 6: continue
        st = roof_stats(im[ya:yb + 1, xa:xb + 1].reshape(-1, 3)[inside])
        if st: out[int(k)] = st
    return out


def blocks_in(key, blocks, idxs):
    im, bb, px = tile_img(key); out = {}
    for k in idxs:
        p = np.array(blocks[k]['p'], float).reshape(-1, 2) / 10; cx, cz = p.mean(0)
        a, b = to_px(bb, px, cx + (p[:, 0] - cx) * 0.85, cz + (p[:, 1] - cz) * 0.85)
        x0, x1 = int(max(0, a.min())), int(min(px - 1, a.max() + 1)); y0, y1 = int(max(0, b.min())), int(min(px - 1, b.max() + 1))
        if x1 <= x0 or y1 <= y0: continue
        m = Image.new('L', (x1 - x0 + 1, y1 - y0 + 1), 0); ImageDraw.Draw(m).polygon(list(zip(a - x0, b - y0)), fill=1)
        P = im[y0:y1 + 1, x0:x1 + 1][np.asarray(m, bool)]
        if len(P) >= 6:
            st = roof_stats(P)
            if st: out[k] = st
    return out


n, X, Z, W, D, A, raw, end = load()
CI, CJ = np.floor(X / 1000).astype(int), np.floor(Z / 1000).astype(int)
BLOCKS = json.load(open(LOGAN / 'map.json'))['blocks']
BK = {}
for k, b in enumerate(BLOCKS): BK.setdefault((math.floor(b['p'][0] / 10000), math.floor(b['p'][1] / 10000)), []).append(k)


def job(key):
    if not (WORK / 'tiles' / f'{key[0]}_{key[1]}.jpg').exists(): return key, None, None
    idx = np.where((CI == key[0]) & (CJ == key[1]))[0]
    return key, boxes_in(key, X, Z, W, D, A, idx) if len(idx) else {}, blocks_in(key, BLOCKS, BK[key]) if key in BK else {}


if __name__ == '__main__':
    keys = sorted(set(zip(CI.tolist(), CJ.tolist())) | set(BK)); boxes, blocks, miss = {}, {}, []
    with Pool(os.cpu_count() or 2) as p:
        for key, a, b in p.imap_unordered(job, keys, chunksize=2):
            if a is None: miss.append(key); continue
            boxes.update(a); blocks.update(b)
    print('boxes', len(boxes), 'of', n, 'blocks', len(blocks), 'of', len(BLOCKS), 'tiles missing', len(miss))
    pickle.dump({'boxes': boxes, 'blocks': blocks}, open(WORK / 'roofs.pkl', 'wb'))
