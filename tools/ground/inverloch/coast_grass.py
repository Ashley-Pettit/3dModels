"""No painted grass between the sea and the first road inland (Ash, 10 December 2026: "I don't love the feathering. Instead I want
you to not draw grass near the ocean or sand at all (except for bowls club). The start of grass drawing should be after the first road
you hit", then "Also except for glade. Glade paint grass").

Starts again from the grass bit as inv_ground.py made it (OLD: the blocks before beach_edge.py and grass_feather.py), rounds off its
2 m steps (a 1.2 m blur cut at half way, no dither), then clears it on every cell that can see the beach or the water in a straight
line without crossing a road (each cell looks at its nearest bit of shore; roads are the model's streets, classes 0 to 4, at their
width). The bowls club and the Glade keep their painted grass. The red designed bit and everything else stay as they are.

    gcc -O3 -o /tmp/coast_ray tools/ground/inverloch/coast_ray.c -lm
    python3 coast_grass.py town3d/town.json OLD_BLOCKS_DIR town3d/inverloch-surface [DMAX=700]

Writes the blocks (lossless WebP) and their list. Bump the `?v=` on the blocks' list in app.html afterwards.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

TOWN, OLD, SURF = sys.argv[1], sys.argv[2], sys.argv[3]
DMAX = float(sys.argv[4]) if len(sys.argv) > 4 else 700.0
t = json.load(open(TOWN)); meta = t['meta']; SX, SZ = meta['size']
index = json.load(open(os.path.join(OLD, 'index.json'))); BS, RES = index['block'], index['res']; MPP = BS / RES
# keep the bowls club and the Glade (model metres: x0, z0, x1, z1)
KEEP = [(150, -215, 275, -135), (-65, -240, 95, -150)]

# ---- the beach and the water, as inv_ground.py and beach_edge.py find them ----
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
SHORE = ndi.binary_fill_holes(_beach | _water) | _beach
GH, GW = SHORE.shape; GPX = (GW / SX, GH / SZ)

# ---- the roads, at their width ----
img = Image.new('L', (GW, GH), 0); dr = ImageDraw.Draw(img)
for cls, surf, flags, w10, name, flat in t['roads']:
    if cls > 4 or len(flat) < 4:
        continue
    pts = [((flat[i] / 10 + SX / 2) * GPX[0], (flat[i + 1] / 10 + SZ / 2) * GPX[1]) for i in range(0, len(flat), 2)]
    dr.line(pts, fill=255, width=max(2, int(round((w10 / 10 + 1) * GPX[0]))))
ROAD = (np.asarray(img) > 0) & ~SHORE

# ---- what can see the shore with no road between ----
dist, (iy, ix) = ndi.distance_transform_edt(~SHORE, return_indices=True)
tmp = tempfile.mkdtemp()
ROAD.astype(np.uint8).tofile(f'{tmp}/road'); (iy.astype(np.int64) * GW + ix).astype(np.int32).tofile(f'{tmp}/near'); dist.astype(np.float32).tofile(f'{tmp}/dist')
subprocess.run(['/tmp/coast_ray', str(GW), str(GH), str(DMAX / (SX / GW)), f'{tmp}/road', f'{tmp}/near', f'{tmp}/dist', f'{tmp}/out'], check=True)
SEA = (np.fromfile(f'{tmp}/out', np.uint8).reshape(GH, GW) > 0) | SHORE
SEA = ndi.binary_closing(SEA, iterations=2) & ~(ROAD & ~ndi.binary_dilation(SEA, iterations=1))
shutil.rmtree(tmp)
Image.fromarray((SEA * 160 + ROAD * 95).astype(np.uint8)).save('/tmp/coast_mask.png')
SEAF = ndi.gaussian_filter(SEA.astype(np.float32), 0.8)

# ---- the blocks ----
old = {}
for name in index['tiles']:
    R, C = map(int, name.split('_'))
    old[(R, C)] = np.array(Image.open(os.path.join(OLD, f'{name}.webp')).convert('RGB'))
bit = {k: (v[..., 1] & 1).astype(np.float32) for k, v in old.items()}
PAD = 32; zero = np.zeros((RES, RES), np.float32)
for fn in os.listdir(SURF):
    if fn.endswith('.webp'):
        os.remove(os.path.join(SURF, fn))
tiles, cleared = [], 0
for (R, C), blk in sorted(old.items()):
    big = np.zeros((3 * RES, 3 * RES), np.float32)
    for dr_ in (-1, 0, 1):
        for dc in (-1, 0, 1):
            big[(dr_ + 1) * RES:(dr_ + 2) * RES, (dc + 1) * RES:(dc + 2) * RES] = bit.get((R + dr_, C + dc), zero)
    a = big[RES - PAD:2 * RES + PAD, RES - PAD:2 * RES + PAD]
    g = (ndi.gaussian_filter(a, 1.2 / MPP) > 0.5)[PAD:PAD + RES, PAD:PAD + RES] if a.min() != a.max() else a[PAD:PAD + RES, PAD:PAD + RES] > 0.5
    X = C * BS + (np.arange(RES) + 0.5) * MPP; Z = R * BS + (np.arange(RES) + 0.5) * MPP
    gx = (X + SX / 2) * GPX[0] - 0.5; gz = (Z + SZ / 2) * GPX[1] - 0.5
    zz, xx = np.meshgrid(gz, gx, indexing='ij')
    sea = ndi.map_coordinates(SEAF, [zz, xx], order=1, mode='nearest') > 0.5
    for x0, z0, x1, z1 in KEEP:
        sea &= ~(((X >= x0) & (X <= x1))[None, :] & ((Z >= z0) & (Z <= z1))[:, None])
    new = g & ~sea
    cleared += int((g & sea).sum())
    blk = blk.copy(); blk[..., 1] = (blk[..., 1] & 0xFE) | new.astype(np.uint8)
    if not ((blk[..., 0] | blk[..., 1]) & 1).any():
        continue
    Image.fromarray(blk, 'RGB').save(os.path.join(SURF, f'{R}_{C}.webp'), lossless=True, method=6)
    tiles.append(f'{R}_{C}')
index['tiles'] = tiles
json.dump(index, open(os.path.join(SURF, 'index.json'), 'w'), separators=(',', ':'))
print(f'grass cleared on {cleared * MPP * MPP / 10000:.1f} ha between the sea and the first road; {len(tiles)} blocks')
