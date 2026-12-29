"""Asphalt in the ground pictures under Inverloch's streets, in place of grass and concrete (Ash, 23 December 2026, with a picture of Ramsey Boulevard: "fix
random white lines").

A street is laid in pieces, and where two of them meet, one can stand 2 cm higher than the other. From the lower side you see in under the higher one's
edge, at the ground 28 cm below: a thin line right across the road, green where that was grass and white where it was concrete. Nothing can be laid in every
one of those cracks, but the ground under them can be the road's own colour, and then there's nothing to see. It costs nothing: the pictures are there already.

From INSET metres inside each street's edge, so the kerbs, the driveways that go in under the street (60 cm) and the grass up to its edge stay as they were.
The rounded corners kerbs.py adds count as street too (26 December 2026: they were left out, and where one of them or a roundabout met its street up to 10 cm
lower, the lawn showed as a bright green line). Bridges are left out. A second run changes nothing. Run it again after a change to the streets or their corners, or after anything that paints the ground
pictures: on 26 December 2026 the lawns went in over most of it (lawn_seams.py runs this itself now). The list of pictures says which ones it was last run on
(`under`), and tools/test-inverloch-under-streets.mjs fails if they've been painted since.

    python3 tools/ground/inverloch/under_streets.py [--write]

Writes the blocks (lossless WebP), their list's stamp and its `?v=` in app.html.
"""
import hashlib, json, math, re, sys
from pathlib import Path

import cv2
import numpy as np
import shapely
from PIL import Image

HERE = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(HERE / 'tools/inverloch'))
import asphalt
INSET, BAND = .35, 1.55                         # metres: how far in from the street's edge it starts, and as far as the pictures can say (127 / 80)
# what a place takes out, so there's no street over it: the lanes through the Angling Club's old car park (inverloch-angling-shore.mjs), up to the street's edge, and Williams Street's extra width by the BP (WIDER in inverloch-bp-corner.mjs)
GONE = shapely.union_all([shapely.Polygon([(1006, -297.6), (1015, -298.2), (1022, -298.65), (1053, -297.35), (1064, -297), (1066, -262), (1006, -262)]),
    shapely.Polygon([(-20.98, -566), (-20.45, -567.4), (-19.95, -569.6), (-19.58, -571.25), (-19.36, -572.6), (-19.135, -574), (-18.915, -575.4), (-18.61, -577.4), (-20.2, -577.4), (-22.2, -566.2)])])
ROOT = HERE / 'town3d'; SURF = ROOT / 'inverloch-surface'; T = json.load(open(ROOT / 'town.json')); INDEX = json.load(open(SURF / 'index.json')); BS, RES = INDEX['block'], INDEX['res']; M = BS / RES; PAD = 16


def shape():
    roads = [r for r in T['roads'] if len(r[5]) >= 4]; each, ring, _, _ = asphalt.streets(roads)
    g = shapely.union_all([each[id(r)] for r in roads if r[1] == 0 and id(r) in each and not r[2] & asphalt.BRIDGE] + ring + [asphalt.ribbon(r) for r in roads if r[1] == 0 and 4 <= r[0] <= 5 and not r[2] & asphalt.BRIDGE])
    def ring_of(p):
        q = np.cumsum(np.array(p).reshape(-1, 2), 0) / 100; return shapely.make_valid(shapely.Polygon(q))
    corners = [ring_of(c[0]) for c in json.load(open(ROOT / 'inverloch-kerbs-plan.json'))['corners']]
    return shapely.union_all([g, *corners]).buffer(.03).buffer(-.03 - INSET).difference(GONE)


if __name__ == '__main__':
    inner = shape(); parts = np.array(shapely.get_parts(inner)); tree = shapely.STRtree(parts); out, area, before, after = {}, 0, 0, 0
    for name in INDEX['tiles']:
        i, j = map(int, name.split('_')); x0, z0 = j * BS - PAD * M, i * BS - PAD * M; n = RES + 2 * PAD; box = shapely.box(x0, z0, x0 + n * M, z0 + n * M); mask = np.zeros((n, n), np.uint8)
        for g in parts[tree.query(box, predicate='intersects')]:
            for q in shapely.get_parts(g.intersection(box.buffer(1))):
                if q.geom_type != 'Polygon': continue
                px = lambda r: np.round((np.array(r.coords) - (x0, z0)) / M * 16 - 8).astype(np.int32); one = np.zeros_like(mask); cv2.fillPoly(one, [px(q.exterior)] + [px(r) for r in q.interiors], 1, shift=4); mask |= one
        if not mask.any(): continue
        d = np.where(mask, cv2.distanceTransform(mask, cv2.DIST_L2, 5) - .5, .5 - cv2.distanceTransform(1 - mask, cv2.DIST_L2, 5))[PAD:-PAD, PAD:-PAD] * M; near = d > -BAND
        im = np.array(Image.open(SURF / f'{name}.webp').convert('RGB')); new = im.copy(); up = np.clip(np.round(128 + 80 * d), 0, 254).astype(int); down = np.clip(np.round(128 - 80 * d), 0, 254).astype(int); r, g, b = (im[..., k].astype(int) for k in range(3))
        inside = d > 0; G = np.maximum(g, up); R, B = np.minimum(r, down), np.minimum(b, down)
        new[..., 1] = np.where(near, (G & 254) | np.where(inside, 0, g & 1), g); new[..., 0] = np.where(near, (R & 254) | np.where(inside, 1, r & 1), r); new[..., 2] = np.where(near, B, b)
        if (new != im).any(): out[name] = new; area += int((inside & (new != im).any(2)).sum()); before += (SURF / f'{name}.webp').stat().st_size
    print(f'{area * M * M:.0f} m2 under the streets, in {len(out)} of {len(INDEX["tiles"])} blocks')
    if '--write' in sys.argv and (out or INDEX.get('under') != INDEX['made']):
        for k, im in out.items(): Image.fromarray(im, 'RGB').save(SURF / f'{k}.webp', lossless=True, method=6); after += (SURF / f'{k}.webp').stat().st_size
        INDEX['made'] = hashlib.sha256(b''.join((SURF / f'{n}.webp').read_bytes() for n in INDEX['tiles'])).hexdigest()[:12]; INDEX['under'] = INDEX['made']; (SURF / 'index.json').write_text(json.dumps(INDEX, separators=(',', ':')))
        v = hashlib.sha256((SURF / 'index.json').read_bytes()).hexdigest()[:8]; A = HERE / 'app.html'; s = A.read_text(encoding='utf8'); s, n = re.subn(r'inverloch-surface/index\.json\?v=[0-9a-f]+', f'inverloch-surface/index.json?v={v}', s); A.write_text(s, encoding='utf8')
        print(f'{before / 1e6:.2f} MB of pictures is {after / 1e6:.2f} MB now; index ?v={v}, {n} place(s) in app.html')
