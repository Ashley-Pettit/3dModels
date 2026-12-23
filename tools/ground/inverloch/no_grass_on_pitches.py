"""No painted grass on the sports grounds (Ash, 23 December 2026: "With the footy oval and bowls club and similar remove the painted grass
as they already have nice grass"). The ground plan's grass (the red bit) covers their own turf, which is in the town's ground colours.

Clears the red bit inside every mapped bowling green and tennis court (town.json's pitches), up to their lines. The two ovals are cleared
to ROUND metres outside their white line, all the way round (Ash, later that day: "footy oval, draw the grass or no grass more accurately"):
the model rounds the mapped outline off into an ellipse for its line, and the outline itself is up to 2 m inside that in places and 10 m
outside it in others. What's designed on a green or a court (concrete, asphalt) stays; an oval is all turf (a strip of a club's asphalt
ran over the line on the one by the tennis club). Run it again after anything that paints grass (coast_grass.py, grass_feather.py); a second run changes nothing.

    python3 tools/ground/inverloch/no_grass_on_pitches.py [--write]

Writes the blocks (lossless WebP), their list's stamp and its `?v=` in app.html.
"""
import hashlib
import json
import math
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROUND = 1.2  # (further out, the brown of the path round the oval shows in the ground picture)
HERE = Path(__file__).resolve().parents[3]; ROOT = HERE / 'town3d'; SURF = ROOT / 'inverloch-surface'; T = json.load(open(ROOT / 'town.json'))
INDEX = json.load(open(SURF / 'index.json')); BS, RES = INDEX['block'], INDEX['res']; M = BS / RES; blocks, cleared = {}, 0


def oval(r):
    """The model's white line for an oval, as it works it out (S3 in the bundle): its middle, which way it runs, and half its length and width."""
    c = r.mean(0); d = r - c; turn = .5 * math.atan2(2 * (d[:, 0] * d[:, 1]).sum(), (d[:, 0] ** 2).sum() - (d[:, 1] ** 2).sum()); C, S = math.cos(turn), math.sin(turn)
    return c, C, S, np.abs(d[:, 0] * C + d[:, 1] * S).max() - 5, np.abs(-d[:, 0] * S + d[:, 1] * C).max() - 5


if __name__ == '__main__':
    for p in T['pitches']:
        if p.get('s') == 'skateboard': continue
        r = np.array(p['p'], float).reshape(-1, 2) / 10; line = r
        if p['s'] == 'australian_football':
            c, C, S, a, b = oval(r); t = np.arange(0, 2 * math.pi, .01); x, y = np.cos(t) * a, np.sin(t) * b; nx, ny = np.cos(t) * b, np.sin(t) * a; n = np.hypot(nx, ny); x += nx / n * ROUND; y += ny / n * ROUND
            line = np.stack([c[0] + x * C - y * S, c[1] + x * S + y * C], 1)
        (x0, z0), (x1, z1) = line.min(0), line.max(0)
        for i in range(math.floor(z0 / BS), math.floor(z1 / BS) + 1):
            for j in range(math.floor(x0 / BS), math.floor(x1 / BS) + 1):
                k = f'{i}_{j}'
                if k not in INDEX['tiles']: continue
                if k not in blocks: blocks[k] = np.array(Image.open(SURF / f'{k}.webp').convert('RGB'))
                im = blocks[k]
                m = Image.new('L', (RES, RES)); ImageDraw.Draw(m).polygon([((x - j * BS) / M - .5, (z - i * BS) / M - .5) for x, z in line], fill=1)
                hit = (np.array(m) > 0) & (im.max(2) > 0 if line is not r else (im[..., 0] > 0) & (im[..., 0] >= im[..., 1:].max(2))); im[hit] = 0; cleared += int(hit.sum()); print(p['s'], k, int(hit.sum()))
    print(f'{cleared * M * M:.0f} m2 of painted grass cleared, in {len(blocks)} blocks')
    if '--write' in sys.argv:
        for k, im in blocks.items(): Image.fromarray(im, 'RGB').save(SURF / f'{k}.webp', lossless=True, method=6)
        INDEX['made'] = hashlib.sha256(b''.join((SURF / f'{n}.webp').read_bytes() for n in INDEX['tiles'])).hexdigest()[:12]; (SURF / 'index.json').write_text(json.dumps(INDEX, separators=(',', ':')))
        v = hashlib.sha256((SURF / 'index.json').read_bytes()).hexdigest()[:8]; A = HERE / 'app.html'; s = A.read_text(encoding='utf8'); s, n = re.subn(r'inverloch-surface/index\.json\?v=[0-9a-f]+', f'inverloch-surface/index.json?v={v}', s); assert n == 1; A.write_text(s, encoding='utf8'); print('made', INDEX['made'], '?v=' + v)
