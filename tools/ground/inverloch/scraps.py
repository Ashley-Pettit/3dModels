"""Inverloch's ground pictures: the scraps left over from old paths, drives and car parks, gone (Ash, 23 December 2026, with a picture of A'Beckett Street: "look
around inverloch for random artifacts like this one. fix accordingly").

Taking the old footpaths and the old road off the lawns left bits behind: pale worms and slivers of concrete lying by themselves, drives that ran out in a long point, and
dark tails and dashes of asphalt from the corners of car parks. And between two pieces of paving side by side there was a hairline of grass, in dashes.

  concrete, asphalt   anything under 72 cm wide goes, and what lies by itself, under 9 m2, and isn't a slab (a patio is square-cornered; a scrap isn't). A front path
                      is 1.1 m wide, so it stays. Asphalt under a street, a lane or a path, or within half a metre of one, stays as well: it isn't seen
  grass               a pocket of less than 1.2 m2 shut in by paving is paving

Only the edges next to what goes are touched. Run it again and it finds next to nothing. Then run tools/inverloch/kerbs.py.

    python3 tools/ground/inverloch/scraps.py [--write] [--list]

A whole strip of an old drive is square-cornered, so the rules above keep it. `--at` takes out just the piece of concrete at each spot, however big, and touches nothing else. It stops
if there isn't one there, or if it runs into a street (29 December 2026, the strip across the footpath on Venus Street by Abbott Street: --at=-966.5,45.7):

    python3 tools/ground/inverloch/scraps.py --at=x,z [--at=x,z ...] [--write]       (then under_streets.py --write, which marks the list)

A list of them can be in a file, under `gone`: --at=@tools/ground/inverloch/stray-strips.json is the 132 others there were around town (same day). With --at it looks anywhere there's a
picture, not just in AREA.

A strip that does run into a street is given by its line, not by a spot on it: `--strips=@file` takes the concrete out of each [x, z, ux, uz, length, width] under `strips` in the file (the
middle of its street end, which way it goes, metres), and out from under the street's edge. What crosses one on its way to somewhere else is cut too, so look for those first. (30 December
2026, the 93 down the sides of corner blocks: --strips=@tools/ground/inverloch/corner-strips.json.)

A lane that isn't there goes the same way, with its asphalt taken out where the strips' concrete is: --lanes=@file, for each [x, z, x, z, width] under `lanes` in the file (its two ends,
metres). Take it out of town.json first, or it's still a street and nothing's touched. It's drawn lawn all the way along then. (30 December 2026, the back
lane north of Bayview Avenue that's grass: --lanes=@tools/ground/inverloch/gone-lanes.json.)
"""
import hashlib, json, math, os, re, sys
from multiprocessing import Pool
from pathlib import Path

import cv2
import numpy as np
import shapely
from shapely.geometry import box

HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE.parents[1] / 'inverloch')]
import asphalt
import old_road as old
import straight_drives as sd

M, RES, PAD, N = sd.M, sd.RES, old.PAD, old.N
THIN, LONE, POCKET, LEAST = .36, 9.0, 1.2, .12     # half the width of what's too thin, the biggest scrap, the biggest pocket of grass, and what's too small to matter (metres)
CHANNEL = {sd.LAWN: 0, sd.ASPH: 1, sd.CONC: 2}
AREA = box(-2660, -1340, 1430, 1140)                # the town
dist = lambda m: cv2.distanceTransform(1 - m.astype(np.uint8), cv2.DIST_L2, 5) * M      # how far each dot is from the nearest one in it


def hard(paths=True):
    """the streets, lanes and paths, which lie over the pictures (or not the footpaths)"""
    roads = [r for r in sd.T['roads'] if len(r[5]) >= 4]; each, ring, _, _ = asphalt.streets(roads)
    return [(each[id(r)] if id(r) in each else asphalt.ribbon(r)).buffer(.5) for r in roads if not r[2] & 1 and (paths or r[0] <= 5)] + [g.buffer(.5) for g in ring]


def pieces(mask):
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), connectivity=8); return lab, [(i, st[i][4] * M * M, st[i]) for i in range(1, n)]


def slab(lab, i, st):
    """whether it's near enough a rectangle"""
    x, y, w, h, a = st; p = cv2.findNonZero((lab[y:y + h, x:x + w] == i).astype(np.uint8)); (_, (u, v), _) = cv2.minAreaRect(p); return a / ((u + 1) * (v + 1)) > .8 and min(u, v) * M > .9


def scraps(mask, under):
    """the dots of one kind of paving that are scraps"""
    inside = cv2.distanceTransform(mask.astype(np.uint8), cv2.DIST_L2, 5) * M; core = inside > THIN; body = dist(core) < THIN + .12 if core.any() else np.zeros_like(mask); gone = np.zeros_like(mask)
    lab, list_ = pieces(mask)
    for i, area, st in list_:                       # (lying by itself: not touching a street, or the edge of what's looked at)
        x, y, w, h, _ = st
        if area > LONE or x == 0 or y == 0 or x + w >= N or y + h >= N: continue
        me = lab == i
        if not (me & under).any() and not slab(lab, i, st): gone |= me
    lab, list_ = pieces(mask & ~body & ~gone)
    for i, area, st in list_:
        if area >= LEAST and max(st[2], st[3]) * M > .8: gone |= lab == i
    return gone & ~under


def swap(f, K, gone, kind, into):
    """what's `gone` of one kind turned into another: only the dots nearer to it than to what's left of that kind"""
    c, t = CHANNEL[kind], CHANNEL[into]; left = (K == kind) & ~gone; past = dist(left) if left.any() else np.full(K.shape, 9., np.float32); near = (dist(gone) < 1.6) & ~left & (dist(gone) <= past + .05)
    f[..., c][near] = np.minimum(f[..., c], -past)[near]; other = [q for q in range(3) if q not in (c, t)][0]
    # (the edge there was between the two of them goes, so it's as far in as it is from everything else)
    rest = (K != kind) & (K != into) | left; room = dist(rest) if rest.any() else np.full(K.shape, 9., np.float32); f[..., t][near] = np.maximum(f[..., t], np.minimum(room, np.maximum(-f[..., other], -.0)))[near]


def lying(mask, under, lo, spots):
    """the dots of the pieces that lie at these spots"""
    lab, _ = pieces(mask); gone = np.zeros_like(mask)
    for x, z in spots:
        j, i = int((x - lo[0]) / M), int((z - lo[1]) / M)
        if not (0 <= i < N and 0 <= j < N): continue
        me = lab == lab[i, j]; assert lab[i, j], f'no concrete at {x}, {z}'; assert not (me & under).any(), f'what lies at {x}, {z} runs into a street: look at it first'; gone |= me
    return gone


def along(mask, lo, strips):
    """the dots of the strips: what's in each one's outline, half a metre over all round (they're drawn a few centimetres out of square), and 1.2 m back under the street"""
    gone = np.zeros_like(mask)
    for x, z, ux, uz, long, wide in strips:
        a, u = np.array([x, z]), np.array([ux, uz]); n = np.array([-uz, ux]) * (wide / 2 + .5); ends = [a - u * 1.2 - n, a - u * 1.2 + n, a + u * (long + .5) + n, a + u * (long + .5) - n]
        cv2.fillPoly(me := np.zeros(mask.shape, np.uint8), [np.round((np.array(ends) - lo) / M).astype(np.int32)], 1); gone |= mask & (me > 0)
    return gone


def redo(name, shapes, tree, spots=None, strips=None, lanes=False):
    lo, img = old.block(name); K, D, _ = sd.kinds(img)
    if not (img[..., 0] & 1).any(): return None
    off = old.outside(lo, shapes, tree) + .5; under = off <= .5; K = np.where(D, K, 9); f = (img.astype(np.float32) - 128) / 80; was = K.copy(); told = []
    for kind in (sd.CONC, sd.ASPH) if spots is None else (sd.ASPH,) if lanes else (sd.CONC,):
        gone = scraps(K == kind, under) if spots is None else lying(K == kind, under, lo, spots) if strips is None else along((K != sd.CONC) & (off > .1) if lanes else K == kind, lo, strips)
        lab, list_ = pieces(gone)
        for i, _, _ in list_:                       # (a bit of concrete across an asphalt yard is asphalt; anything else is lawn)
            me = lab == i; ring = K[(cv2.dilate(me.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & ~me]; into = sd.ASPH if kind == sd.CONC and (ring == sd.ASPH).mean() > .5 else sd.LAWN
            swap(f, np.where(me, kind, np.where(K == 9, sd.LAWN, K)) if lanes else K, me, kind, into); K[me] = into
    # the pockets of grass, then
    lab, list_ = pieces(K == sd.LAWN) if spots is None else (None, [])
    for i, area, st in list_:
        x, y, w, h, _ = st
        if area > POCKET or x == 0 or y == 0 or x + w >= N or y + h >= N: continue
        me = lab == i; ring = K[(cv2.dilate(me.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & ~me]; into = max((sd.CONC, sd.ASPH), key=lambda q: (ring == q).sum())
        if (ring == into).mean() < .7 or (me & under).all(): continue
        swap(f, K, me, sd.LAWN, into); K[me] = into
    me = slice(PAD, PAD + RES); ch = (K != was)[me, me]
    if not ch.any(): return None
    out = img.copy(); near = cv2.dilate((K != was).astype(np.uint8), np.ones((19, 19), np.uint8)) > 0; v = np.clip(np.round(f * 80 + 128), 0, 255).astype(np.uint8); out[near] = v[near]; bits = img[..., :2] & 1
    if lanes: gone = K != was; bits = bits.copy(); bits[..., 0][gone] = 1; near |= gone       # (drawn all the way: where nothing is, the aerial picture shows, and it has the lane in it)
    out[..., :2] = (out[..., :2] & 254) | bits
    lab, list_ = pieces(ch & (was != sd.LAWN)[me, me]); told = [(round(a, 2), round(float(lo[0] + (PAD + s[0] + s[2] / 2) * M), 1), round(float(lo[1] + (PAD + s[1] + s[3] / 2) * M), 1)) for _, a, s in list_]
    return out[me, me], told


def keep(path, img): sd.Image.fromarray(img).save(path, lossless=True, quality=100, method=6)


if __name__ == '__main__':
    spots = [tuple(p) for a in sys.argv if a.startswith('--at=') for p in (json.loads(Path(a[6:]).read_text())['gone'] if a[5] == '@' else [map(float, a[5:].split(','))])] or None
    strips = [tuple(p) for a in sys.argv if a.startswith('--strips=@') for p in json.loads(Path(a[10:]).read_text())['strips']] or None
    lanes = [((x, z, (u - x) / (d := math.dist((x, z), (u, v))), (v - z) / d, d, w)) for a in sys.argv if a.startswith('--lanes=@') for x, z, u, v, w in json.loads(Path(a[9:]).read_text())['lanes']]; strips = lanes or strips
    if strips: spots = [(p[0] + p[2] * t, p[1] + p[3] * t) for p in strips for t in np.arange(0, p[4], 30)]        # (the blocks to look in)
    shapes = hard(spots is None); tree = shapely.STRtree(shapes); new, told, todo = {}, [], []
    for name in sorted(sd.have):
        r, c = map(int, name.split('_')); near = lambda x, z: c * sd.BS - 40 < x < (c + 1) * sd.BS + 40 and r * sd.BS - 40 < z < (r + 1) * sd.BS + 40
        if any(near(x, z) for x, z in spots) if spots else box(c * sd.BS, r * sd.BS, (c + 1) * sd.BS, (r + 1) * sd.BS).intersects(AREA): todo.append((name, shapes, tree, spots, strips, bool(lanes)))
    with Pool(min(4, os.cpu_count())) as pool:
        for (name, *_), got in zip(todo, pool.starmap(redo, todo, 4)):
            if got: new[name] = got[0]; told += got[1]
    print(len(new), 'blocks,', len(told), 'scraps,', round(sum(t[0] for t in told)), 'm2')
    if '--list' in sys.argv: print(json.dumps(sorted(told, reverse=True)))
    if '--write' in sys.argv and new:
        surf = Path(sd.SURF)
        with Pool(min(4, os.cpu_count())) as pool: pool.starmap(keep, [(surf / f'{name}.webp', img) for name, img in new.items()], 1)
        idx = json.loads((surf / 'index.json').read_text()); idx['made'] = hashlib.sha256(b''.join((surf / f'{n}.webp').read_bytes() for n in idx['tiles'])).hexdigest()[:12]; (surf / 'index.json').write_text(json.dumps(idx, separators=(',', ':')))
        v = hashlib.sha256((surf / 'index.json').read_bytes()).hexdigest()[:8]; A = Path(sd.ROOT) / 'app.html'; s, n = re.subn(r'inverloch-surface/index\.json\?v=[0-9a-f]+', f'inverloch-surface/index.json?v={v}', A.read_text(encoding='utf8')); A.write_text(s, encoding='utf8'); print('wrote them; index ?v=' + v, n)
