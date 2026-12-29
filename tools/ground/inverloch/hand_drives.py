"""Inverloch's ground pictures: painted driveways put right by hand, one place at a time.

The painted driveways were made up by rule (inv_ground.py, house_yards.py): one to each house, straight to its street by the shortest way. Where a shared drive or a path already goes
past the house, that laid a second one beside it or across it. Each place in PLACES says which painted pieces go (a spot on each) and which are laid instead (a line down the middle,
from the house's wall to what it joins, and how wide). `turf`: rings where whatever's painted, asphalt too, is lawn now. What goes is lawn. Only the dots by those pieces are touched, and running it again changes nothing.

    python3 tools/ground/inverloch/hand_drives.py [--write]

Then: tools/inverloch/kerbs.py, so the kerb's whole where a driveway has gone, and under_streets.py --write.
"""
import re, sys
from pathlib import Path

import cv2
import numpy as np
import shapely
from shapely.geometry import LineString

HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE.parents[1] / 'inverloch')]
import house_yards
import old_road as old
import scraps
import straight_drives as sd

M, PAD, N, RES = sd.M, old.PAD, old.N, sd.RES
PLACES = [
    # Mariner Place, at the bend, where the drive that goes on as the playground's footpath starts (Ash, 29 December 2026, with a picture: "fix pavement/path/driveway"). A strip ran beside it
    # and stopped on the lawn, and the white house's crossed under it at a slant. The house's comes off the end of the drive now
    dict(block='1_-11', out=[(-2091, 325), (-2081.5, 335)], lay=[([(-2079.3, 346.0), (-2088.9, 345.65)], 2.8)]),
    # two front paths that came out to a long strip down the side of the block (corner-strips.json): on to the street, now that it's gone (30 December 2026)
    dict(block='-1_-5', out=[], lay=[([(-976.07, -169.46), (-977.45, -158.19)], 1.0)]),
    dict(block='-5_1', out=[], lay=[([(352.92, -823.19), (364.25, -821.6)], 1.1)]),
    # by the BP on Williams Street, whose way in was 4 m too far north (30 December 2026): the grass there is now between it and the footpath, and where the street was too wide south of it
    # (WIDER in town3d/inverloch-bp-corner.mjs)
    dict(block='-3_-1', out=[], lay=[], turf=[[(-17.6, -587.1), (-17.6, -591.0), (-21.5, -591.5), (-26.5, -592.4), (-26.1, -589.8), (-24, -589.2), (-20.6, -588.1)],
        [(-20.98, -566), (-20.45, -567.4), (-19.95, -569.6), (-19.58, -571.25), (-19.36, -572.6), (-19.135, -574), (-18.915, -575.4), (-18.61, -577.4), (-20.2, -577.4), (-22.2, -566.2)]]),
]


def redo(place):
    lo, img = old.block(place['block']); K, D, _ = sd.kinds(img); was = K.copy(); f = (img.astype(np.float32) - 128) / 80; dot = lambda p: (int((p[1] - lo[1]) / M), int((p[0] - lo[0]) / M))
    new = shapely.union_all([LineString(l).buffer(w / 2, cap_style='flat') for l, w in place['lay']]); d = np.full((N, N), -9., np.float32)
    # (how far each dot is in from the edge of what's laid, exactly: a drive a degree or two off square came out in steps by old_road.py's way)
    x, z = lo[0] + (np.arange(N) + .5) * M, lo[1] + (np.arange(N) + .5) * M; a, b, c, e = new.buffer(2).bounds; j, i = np.nonzero((x > a) & (x < c))[0], np.nonzero((z > b) & (z < e))[0]; at = shapely.points(*np.meshgrid(x[j], z[i])); d[np.ix_(i, j)] = np.where(shapely.contains(new, at), 1, -1) * shapely.distance(at, new.boundary); _, lab = cv2.connectedComponents((K == sd.CONC).astype(np.uint8), connectivity=8)
    ids = {int(lab[dot(p)]) for p in place['out']} - {0} - set(np.unique(lab[d > .3]).tolist())      # (not what's been laid instead)
    gone = np.isin(lab, list(ids))
    if gone.any(): scraps.swap(f, K, gone, sd.CONC, sd.LAWN); K[gone] = sd.LAWN
    if ((d > .1) & (K != sd.CONC)).any():
        by = d > -1.7; f[..., 2][by] = np.maximum(f[..., 2], d)[by]
        for k in (0, 1): f[..., k][by] = np.minimum(f[..., k], -d)[by]
        K[d > 0] = sd.CONC; D = D | (d > .02)
    for ring in place.get('turf', []):
        a, b, c, e = shapely.Polygon(ring).bounds; j, i = np.nonzero((x > a) & (x < c))[0], np.nonzero((z > b) & (z < e))[0]; mine = np.zeros((N, N), bool); mine[np.ix_(i, j)] = shapely.contains(shapely.Polygon(ring), shapely.points(*np.meshgrid(x[j], z[i])))
        for kind in (sd.CONC, sd.ASPH):
            if (bit := mine & (K == kind)).any(): scraps.swap(f, K, bit, kind, sd.LAWN); K[bit] = sd.LAWN
    hit = K != was; me = slice(PAD, PAD + RES)
    if not hit.any(): return None
    assert not (hit & (np.pad(np.zeros((RES, RES), bool), PAD, constant_values=True))).any(), f"{place['block']}: it runs over the edge of the block"
    out = img.copy(); near = cv2.dilate(hit.astype(np.uint8), np.ones((19, 19), np.uint8)) > 0; out[near] = np.clip(np.round(f * 80 + 128), 0, 255).astype(np.uint8)[near]
    out[..., 0] = (out[..., 0] & 254) | D; out[..., 1] = (out[..., 1] & 254) | (img[..., 1] & 1); print(place['block'], round(float(gone.sum() * M * M)), 'm2 gone,', round(new.area), 'm2 laid'); return out[me, me]


if __name__ == '__main__':
    new = {p['block']: got for p in PLACES if (got := redo(p)) is not None}; print(len(new), 'blocks')
    if '--write' in sys.argv and new:
        v = house_yards.save(new); app = Path(sd.ROOT) / 'app.html'; s, k = re.subn(r'inverloch-surface/index\.json\?v=[0-9a-f]+', f'inverloch-surface/index.json?v={v}', app.read_text(encoding='utf8')); assert k == 1; app.write_text(s, encoding='utf8'); print('wrote them; index ?v=' + v)
