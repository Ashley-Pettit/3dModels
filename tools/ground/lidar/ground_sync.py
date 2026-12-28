"""Bring Moorooka's ground pictures in line with the ground plan where the plan changed.

  python3 ground_sync.py <repo> <copy of the surface blocks before the change> [--write]

The pictures (detail/<row>_<col>.webp at about 0.4 m, ground.webp at 0.8 m, ground-2k.webp and ground-1k.webp) are what shows
from further off, while the plan's blocks load, and on the slowest phones. They were painted from the plan (ai-forge
scripts/moorooka/ground_base.py), so where a block now says lawn where it said asphalt (a street brought in to its kerbs), or a
footpath where there was grass, each picture's pixel there takes the colour of its nearest pixel that is that kind in the plan and
did not change: grass from the verge beside it, a path's colour from the paths nearby."""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
import json
REPO, BEFORE = sys.argv[1:3]; WRITE = '--write' in sys.argv
M = f'{REPO}/town3d/moorooka'
T = json.load(open(f'{M}/town.json')); SX, SZ = T['meta']['size']
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
def kinds(path):
    a = np.array(Image.open(path)).astype(np.int16); k = (a.argmax(2) + 1).astype(np.uint8); k[a.max(2) <= 128] = OTHER; return k
# the plan, old and new, as one mosaic at 1/2 resolution (0.4 m: the detail pictures' size)
S = 512
old = np.zeros((16 * S, 16 * S), np.uint8); new = np.zeros_like(old); changed_blocks = []
for r in range(16):
    for c in range(16):
        fn = f'{M}/surface/{r}_{c}.webp'; fo = f'{BEFORE}/{r}_{c}.webp'
        if not os.path.exists(fn): continue
        kn = kinds(fn); ko = kinds(fo) if os.path.exists(fo) else kn
        if (kn != ko).any(): changed_blocks.append((r, c))
        # majority-ish downsample: take the middle pixel of each 2x2 (kinds are sharp; fine at this scale)
        new[r * S:(r + 1) * S, c * S:(c + 1) * S] = kn[::2, ::2]; old[r * S:(r + 1) * S, c * S:(c + 1) * S] = ko[::2, ::2]
chg = old != new
print('blocks changed', len(changed_blocks), 'pixels (0.4 m) changed', int(chg.sum()))
def sync(img, scale):
    """img: picture covering the whole model, its pixel = scale mosaic pixels"""
    H = img.shape[0]
    if scale >= 1:
        n = new[::scale, ::scale][:H, :H]; c = ndi.binary_dilation(chg, iterations=max(1, scale // 2))[::scale, ::scale][:H, :H]
    else:
        f = int(round(1 / scale)); n = np.kron(new, np.ones((f, f), np.uint8))[:H, :H]; c = np.kron(chg, np.ones((f, f), bool))[:H, :H]
    out = img.copy(); done = 0
    for K in (LAWN, ASPH, CONC):
        tgt = c & (n == K)
        if not tgt.any(): continue
        src = ~c & (n == K)
        if not src.any(): continue
        # nearest unchanged pixel of the same kind, within the bounding box of the targets (+ a margin), for speed
        ys, xs = np.where(tgt); y0, y1 = max(0, ys.min() - 80), min(H, ys.max() + 81); x0, x1 = max(0, xs.min() - 80), min(H, xs.max() + 81)
        sub_src = src[y0:y1, x0:x1]; _, (iy, ix) = ndi.distance_transform_edt(~sub_src, return_indices=True)
        t = tgt[y0:y1, x0:x1]; ty, tx = np.where(t)
        out[y0 + ty, x0 + tx] = img[y0 + iy[ty, tx], x0 + ix[ty, tx]]; done += len(ty)
        # (a wide new verge, more than 1.5 m from any grass there was: its nearest grass is the pale edge of a footpath, and it came out in white smears. It gets the grass of the lawns round it,
        # from well inside them, with their own unevenness: Ipswich Road, 26 December 2026)
        if K == LAWN:
            wide = t & (ndi.distance_transform_edt(~sub_src) > max(1, 1.5 / (0.4 * max(scale, 1))))
            well = ndi.binary_erosion(sub_src, iterations=2)
            if wide.any() and well.any():
                sub, rnd = img[y0:y1, x0:x1].astype(np.float32), np.random.default_rng(1)
                # what the lawns within about 40 m look like at each place, and how much they vary
                r = 40 / (0.4 * max(scale, 1)); w = ndi.gaussian_filter(well.astype(np.float32), r) + 1e-6
                mean = np.stack([ndi.gaussian_filter(np.where(well, sub[..., k], 0).astype(np.float32), r) / w for k in range(3)], -1)
                grain = ndi.gaussian_filter(rnd.standard_normal(t.shape).astype(np.float32), 1.2); grain *= (sub[well].mean(1).std() * 0.6) / grain.std()
                out[y0:y1, x0:x1][wide] = np.clip(mean + grain[..., None], 0, 255).round().astype(np.uint8)[wide]
    return out, done
if not chg.any(): sys.exit(0)
# detail tiles: 4 x 4, each 2048 px = 4 blocks of 512
for r in range(4):
    for c in range(4):
        fn = f'{M}/detail/{r}_{c}.webp'
        sub = slice(r * 2048, (r + 1) * 2048), slice(c * 2048, (c + 1) * 2048)
        if not chg[sub].any(): continue
        img = np.array(Image.open(fn).convert('RGB'))
        global_new, global_chg = new, chg
        new, chg = global_new[sub], global_chg[sub]
        out, done = sync(img, 1)
        new, chg = global_new, global_chg
        print('detail', r, c, done)
        if WRITE: Image.fromarray(out).save(fn, quality=88, method=6)
for name, size in (('ground.webp', 4096), ('ground-2k.webp', 2048), ('ground-1k.webp', 1024)):
    fn = f'{M}/{name}'; img = np.array(Image.open(fn).convert('RGB')); scale = 8192 // size
    out, done = sync(img, scale)
    print(name, done)
    if WRITE: Image.fromarray(out).save(fn, quality=88 if size > 1024 else 86, method=6)
