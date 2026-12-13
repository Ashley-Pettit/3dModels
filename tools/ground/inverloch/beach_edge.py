"""Near the beach, the ground picture's own grass, not the painted grass (Ash, 10 December 2026: "Where the grass meets the beach
it looks silly. If close to the beach remove the grass so the grass comes from the image rather than painted").

Clears the grass bit (the lowest bit of green) in every Inverloch ground block within KEEP metres of the beach and the water, as
inv_ground.py finds them (the same SHORE mask, from the model's ground.webp and height.png beside town.json). The designed bit,
the kinds and everything else in the blocks stay as they are, so a house lot's lawn near the beach is still drawn.

    python3 beach_edge.py town3d/town.json town3d/inverloch-surface [KEEP=40]

Writes the blocks back (lossless WebP) and drops any block left with nothing designed and no grass. Bump the `?v=` on the
blocks' list in app.html afterwards.
"""
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

TOWN, SURF = sys.argv[1], sys.argv[2]
KEEP = float(sys.argv[3]) if len(sys.argv) > 3 else 40.0

t = json.load(open(TOWN))
meta = t['meta']; SX, SZ = meta['size']
idx_path = os.path.join(SURF, 'index.json'); index = json.load(open(idx_path))
BS, RES = index['block'], index['res']; MPP = BS / RES

# the beach and the water, as inv_ground.py finds them (keep the two in step)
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
GPX = (_g.shape[1] / SX, _g.shape[0] / SZ)
# and KEEP metres inland of it
NEAR = ndi.distance_transform_edt(~SHORE) * (SX / _g.shape[1]) <= KEEP

cleared = dropped = 0
for name in list(index['tiles']):
    R, C = map(int, name.split('_'))
    fn = os.path.join(SURF, f'{name}.webp')
    blk = np.array(Image.open(fn).convert('RGB'))
    X0, Z0 = C * BS, R * BS
    xs = np.clip(((X0 + (np.arange(RES) + 0.5) * MPP + SX / 2) * GPX[0]).astype(int), 0, NEAR.shape[1] - 1)
    zs = np.clip(((Z0 + (np.arange(RES) + 0.5) * MPP + SZ / 2) * GPX[1]).astype(int), 0, NEAR.shape[0] - 1)
    near = NEAR[np.ix_(zs, xs)]
    hit = near & ((blk[..., 1] & 1) == 1)
    if not hit.any():
        continue
    cleared += int(hit.sum())
    blk[..., 1] = np.where(near, blk[..., 1] & 0xFE, blk[..., 1])
    if not ((blk[..., 0] | blk[..., 1]) & 1).any():
        os.remove(fn); index['tiles'].remove(name); dropped += 1; continue
    Image.fromarray(blk, 'RGB').save(fn, lossless=True, method=6)
json.dump(index, open(idx_path, 'w'), separators=(',', ':'))
print(f'grass bit cleared on {cleared * MPP * MPP / 10000:.1f} ha within {KEEP:g} m of the beach; {dropped} blocks dropped')
