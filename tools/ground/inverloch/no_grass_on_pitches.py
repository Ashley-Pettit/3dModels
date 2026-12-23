"""No painted grass on the sports grounds (Ash, 23 December 2026: "With the footy oval and bowls club and similar remove the painted grass
as they already have nice grass"). The ground plan's grass (the red bit) covers their own turf, which is in the town's ground colours.

Clears the red bit inside every mapped oval, bowling green and tennis court (town.json's pitches), up to their lines. What's designed
there (concrete, asphalt) stays. Run it again after anything that paints grass (coast_grass.py, grass_feather.py).

    python3 tools/ground/inverloch/no_grass_on_pitches.py [--write]

Writes the blocks (lossless WebP) and their list's stamp. Bump the `?v=` on the blocks' list in app.html afterwards.
"""
import hashlib
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[3] / 'town3d'; SURF = ROOT / 'inverloch-surface'; T = json.load(open(ROOT / 'town.json'))
INDEX = json.load(open(SURF / 'index.json')); BS, RES = INDEX['block'], INDEX['res']; M = BS / RES; blocks, total = {}, 0
for p in T['pitches']:
    if p.get('s') == 'skateboard': continue
    r = np.array(p['p'], float).reshape(-1, 2) / 10; (x0, z0), (x1, z1) = r.min(0), r.max(0)
    for a in range(math.floor(z0 / BS), math.floor(z1 / BS) + 1):
        for b in range(math.floor(x0 / BS), math.floor(x1 / BS) + 1):
            k = f'{a}_{b}'
            if k not in INDEX['tiles']: continue
            if k not in blocks: blocks[k] = np.array(Image.open(SURF / f'{k}.webp').convert('RGB'))
            m = Image.new('L', (RES, RES)); ImageDraw.Draw(m).polygon([((x - b * BS) / M - .5, (z - a * BS) / M - .5) for x, z in r], fill=1); im = blocks[k]
            hit = (np.array(m) > 0) & (im[..., 0] > 0) & (im[..., 0] >= im[..., 1:].max(2)); im[hit] = 0; total += int(hit.sum()); print(p['s'], k, int(hit.sum()))
print(f'{total * M * M:.0f} m2 of painted grass cleared in {len(blocks)} blocks')
if '--write' in sys.argv:
    for k, im in blocks.items(): Image.fromarray(im, 'RGB').save(SURF / f'{k}.webp', lossless=True, method=6)
    INDEX['made'] = hashlib.sha256(b''.join((SURF / f'{n}.webp').read_bytes() for n in INDEX['tiles'])).hexdigest()[:12]; (SURF / 'index.json').write_text(json.dumps(INDEX, separators=(',', ':'))); print('made', INDEX['made'])
