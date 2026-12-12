"""Soften the edge of the painted grass, so it fades into the ground picture instead of stepping (Ash, 10 December 2026: "Try to
blend where the painted grass meets the image. Use a smaller painter to avoid harsh squares or a stair like finish").

The grass bit (the lowest bit of green) in the Inverloch ground blocks came from the ground picture's 2 m pixels, so its edge
runs in 2 m steps. This redraws it at the blocks' own 20 cm: the edge is first rounded off (a blur over SMOOTH metres, then
cut at half way), then faded over FADE metres by fine dither (each 20 cm pixel kept or not by a fixed noise against how much
grass is round it), which the ground's shader blends between pixels. Each block is done with its neighbours round it, so the
edge carries straight on across block joins. The designed bit (red) and everything else in the blocks is left as it is.

    python3 grass_feather.py town3d/inverloch-surface [SMOOTH=1.2] [FADE=3]

Writes the blocks back (lossless WebP) and drops any block left with nothing designed and no grass. Bump the `?v=` on the
blocks' list in app.html afterwards. Run it once on a fresh grass bit (it would widen the fade again on a second run).
"""
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SURF = sys.argv[1]
SMOOTH = float(sys.argv[2]) if len(sys.argv) > 2 else 1.2
FADE = float(sys.argv[3]) if len(sys.argv) > 3 else 3.0
idx_path = os.path.join(SURF, 'index.json'); index = json.load(open(idx_path))
BS, RES = index['block'], index['res']; MPP = BS / RES
PAD = int(np.ceil(4 * max(SMOOTH, FADE) / MPP))

blocks = {}
for name in index['tiles']:
    R, C = map(int, name.split('_'))
    blocks[(R, C)] = np.array(Image.open(os.path.join(SURF, f'{name}.webp')).convert('RGB'))
bit = {k: (v[..., 1] & 1).astype(np.float32) for k, v in blocks.items()}
zero = np.zeros((RES, RES), np.float32)


def around(R, C):
    big = np.zeros((3 * RES, 3 * RES), np.float32)
    for dr in (-1, 0, 1):
        for dc in (-1, 0, 1):
            big[(dr + 1) * RES:(dr + 2) * RES, (dc + 1) * RES:(dc + 2) * RES] = bit.get((R + dr, C + dc), zero)
    return big[RES - PAD:2 * RES + PAD, RES - PAD:2 * RES + PAD]


def noise(R, C):
    """A fixed noise in 0..1 for each 20 cm pixel, by where it is in the town, so it carries on across block joins."""
    z = (R * RES + np.arange(RES, dtype=np.int64))[:, None]
    x = (C * RES + np.arange(RES, dtype=np.int64))[None, :]
    h = (x * 374761393 + z * 668265263) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((h ^ (h >> 16)) & 0xFFFF).astype(np.float32) / 65535.0


# every block with grass in it or next to it (a block with none near is left alone)
todo = set()
for (R, C), b in bit.items():
    if b.any():
        for dr in (-1, 0, 1):
            for dc in (-1, 0, 1):
                todo.add((R + dr, C + dc))
changed = made = dropped = 0
for (R, C) in sorted(todo):
    a = around(R, C)
    if a.min() == a.max():
        continue
    round_ = (ndi.gaussian_filter(a, SMOOTH / MPP) > 0.5).astype(np.float32)
    soft = ndi.gaussian_filter(round_, FADE / 2.5 / MPP)[PAD:PAD + RES, PAD:PAD + RES]
    # the fade: fully grass where soft is near 1, none near 0, dithered between, steepened so the fade is about FADE wide
    t = np.clip((soft - 0.5) * 1.25 + 0.5, 0, 1)
    new = (t > noise(R, C)).astype(np.uint8)
    blk = blocks.get((R, C))
    if blk is None:
        if not new.any():
            continue
        blk = np.zeros((RES, RES, 3), np.uint8); made += 1
    if np.array_equal(new, blk[..., 1] & 1):
        continue
    blk = blk.copy(); blk[..., 1] = (blk[..., 1] & 0xFE) | new
    name = f'{R}_{C}'; fn = os.path.join(SURF, f'{name}.webp')
    if not ((blk[..., 0] | blk[..., 1]) & 1).any():
        if os.path.exists(fn):
            os.remove(fn); index['tiles'].remove(name); dropped += 1
        continue
    Image.fromarray(blk, 'RGB').save(fn, lossless=True, method=6)
    if name not in index['tiles']:
        index['tiles'].append(name)
    changed += 1
json.dump(index, open(idx_path, 'w'), separators=(',', ':'))
print(f'{changed} blocks feathered ({made} new at the edge of the grass), {dropped} dropped')
