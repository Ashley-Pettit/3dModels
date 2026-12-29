"""Inverloch's ground pictures: lawn where the aerial photo still showed between and round the houses (Ash, 26 December 2026, with a picture from his phone of a tan
outline left on a lawn: "Random artifacts around town").

Each dot of the ground blocks (town3d/inverloch-surface) says whether the ground there is drawn (the lowest bit of red), or is grass if the photo's green there (the lowest
bit of green). Where it says neither, the photo itself shows, 2 m to a pixel, next to lawn drawn at 20 cm. That was left in three kinds of place:

  seams    what's under THIN metres wide between two pieces of ground: hairlines along property lines, and the corners an old easement or footpath cut off. 3,800 of them.
           That's the tan outline
  edges    where drawn lawn meets grass-if-green. The shader goes from one to the other over a dot, and half way across it was only three quarters of either, so a quarter
           of the photo came through, in a thin line right round every empty lot. The drawn side of the line says both now, and there's nothing to come through
  blocks   whole streets of houses whose land was one big holding when the plan was made (it left holdings over 2 hectares alone, as paddock): Julia Street, Karkalla
           Drive, the west end of Headland Way, the caravan park on Goroke Street, Townsend Bluff
  paths    the strip, up to BESIDE wide, between drawn lawn and a path that runs along its edge, on the foreshore mostly. The photo has its own pale path a metre or two from
           where ours is, and it showed as a ragged white line down one side. The far side of the path stays as it is
  MORE     three blocks that were never made, with 38 houses on them: past Lohr Avenue the lawn stopped in a straight line half way down the yards

All of it is drawn lawn now. The blocks already know where their streets are, so the asphalt under a street's edge comes with it.

What keeps the photo: paddocks, the sea, the beach and anything between them and the first road (Ash, 10 December 2026: "you to not draw grass near the ocean or sand at
all"), except the yards of the houses past Townsend Bluff; the ovals, greens and courts; and OWN, the places that lay their own ground on top.

    gcc -O3 -o /tmp/coast_ray tools/ground/inverloch/coast_ray.c -lm
    python3 tools/ground/inverloch/lawn_seams.py [--write] [--only paths,seams] [--picture map.png]

Writes the blocks, their list's stamp and its ?v= in app.html. Run tools/inverloch/kerbs.py after it. A second run finds next to nothing, on the same map: where the sea and the
beach are is read off ground.webp and height.png, and the inlet in them was redrawn later the same day (tools/inverloch/inlet), so `blocks` finds 4,800 m2 more by Screw
Creek now. That's paddock and scrub behind the last houses, looked at from above, and it's been left: use --only.
"""
import base64, hashlib, json, math, re, subprocess, sys, tempfile
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]; TOWN3D = ROOT / 'town3d'; SURF = TOWN3D / 'inverloch-surface'
T = json.load(open(TOWN3D / 'town.json')); INDEX = json.load(open(SURF / 'index.json')); BS, RES = INDEX['block'], INDEX['res']; M = BS / RES
SX, SZ = T['meta']['size']
MORE = ['5_-15', '5_-14', '-3_14']; FRESH = [n for n in MORE if n not in INDEX['tiles']]; INDEX['tiles'] = INDEX['tiles'] + FRESH
THIN = 4.0                        # metres: a seam of photo no wider than this is lawn
BESIDE = 3.0                      # and a strip of it between lawn and a path
YARD, NEAR, FRONT, REACH = 18.0, 32.0, 14.0, 80.0   # a house's own yard; how far lawn goes round houses inland; how far back from a street, if a house is within REACH
EAST = 1700                       # past here (Townsend Bluff) houses back on to the inlet with no road between, and have their yards
LONE = 3                          # a house with fewer others than this within 90 m is a farm's, in its paddock
# places that lay their own ground over the picture (x0, z0, x1, z1): the middle of town, the industrial estate, the caravan park on the foreshore
OWN = [(-275, -480, -80, -285), (-1165, -1060, -890, -585), (880, -340, 1660, -170)]
# all lawn, whatever's on it: the new streets round Green Hill Street, where the lots between the houses are mown grass (a satellite picture of 2026, looked at), and the
# caravan park on Goroke Street
FILL = [[(-2203, -778), (-2085, -790), (-2030, -780), (-2040, -520), (-2085, -500), (-2235, -520), (-2222, -600)], [(-2700, 690), (-2590, 635), (-2520, 575), (-2408, 588), (-2410, 768), (-2540, 762), (-2700, 742)]]


# paddock that was down as mown grass, and stopped in a square corner at the end of a block: it's the photo's, as the rest of the paddock is
PADDOCK = [(-3073, 978, -3012, 1024)]


def outlines():
    """every roof: the model's houses, and the mapped buildings"""
    out = []; H = np.frombuffer(base64.b64decode(T['houses']), np.int16).astype(float).reshape(-1, 10)
    for h in H:
        x, z, w, d, th = h[0] / 4, h[1] / 4, h[2] / 10, h[3] / 10, math.radians(h[4] / 10); c, s = math.cos(th), math.sin(th)
        out.append((np.array([(x + a * c + b * s, z - a * s + b * c) for a, b in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2))]), w * d))
    for b in T['buildings']:
        p = np.array(b['p'], float).reshape(-1, 2) / 10
        if len(p) >= 3: out.append((p, abs(float(np.dot(p[:, 0], np.roll(p[:, 1], 1)) - np.dot(p[:, 1], np.roll(p[:, 0], 1)))) / 2))
    return out


def seaward():
    """what's between the sea and the first road, the beach and the water with it, on the ground picture's own dots (coast_grass.py's rule)"""
    from scipy import ndimage as ndi
    g = np.asarray(Image.open(TOWN3D / 'ground.webp').convert('RGB')).astype(np.float32) / 255; h = np.asarray(Image.open(TOWN3D / 'height.png').convert('RGB')).astype(np.int32)
    H = np.asarray(Image.fromarray((((h[..., 0] << 8) | h[..., 1]) / T['meta']['heightScale'] - T['meta']['heightOffset']).astype(np.float32), 'F').resize((g.shape[1], g.shape[0]), Image.BILINEAR))
    q = np.sqrt(np.stack([ndi.uniform_filter(np.where(g <= .04045, g / 12.92, ((g + .055) / 1.055) ** 2.4)[..., i], 3) for i in range(3)], -1)); lum = q.mean(-1); ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    grey = 1 - ss(.035, .06, (q.max(-1) - q.min(-1)) / np.maximum(lum, .05) * .25); warm = ss(.02, .05, q[..., 0] - q[..., 1]) * ss(.03, .07, q[..., 0] - q[..., 2]); water = H < -.6
    sand = ndi.binary_opening((warm * ss(.3, .4, lum) * (1 - grey) > .4) & (H < 8), iterations=1); lab, _ = ndi.label(sand); keep = np.unique(lab[ndi.binary_dilation(water, iterations=75) & sand]); beach = np.isin(lab, keep[keep > 0])
    beach = (ndi.binary_closing(beach | water, iterations=7) & (H < 4) & ~water) | beach; shore = ndi.binary_fill_holes(beach | water) | beach; gh, gw = shore.shape; kx, kz = gw / SX, gh / SZ
    road = np.zeros((gh, gw), np.uint8)
    for r in T['roads']:
        if r[0] > 4 or len(r[5]) < 4: continue
        p = np.array(r[5], float).reshape(-1, 2) / 10; cv2.polylines(road, [np.round(np.stack([(p[:, 0] + SX / 2) * kx, (p[:, 1] + SZ / 2) * kz], 1)).astype(np.int32)], False, 1, max(2, round((r[3] / 10 + 1) * kx)))
    road = (road > 0) & ~shore; dist, (iy, ix) = ndi.distance_transform_edt(~shore, return_indices=True)
    with tempfile.TemporaryDirectory() as d:
        road.astype(np.uint8).tofile(f'{d}/road'); (iy.astype(np.int64) * gw + ix).astype(np.int32).tofile(f'{d}/near'); dist.astype(np.float32).tofile(f'{d}/dist')
        subprocess.run(['/tmp/coast_ray', str(gw), str(gh), str(700 * kx), f'{d}/road', f'{d}/near', f'{d}/dist', f'{d}/out'], check=True); sea = np.fromfile(f'{d}/out', np.uint8).reshape(gh, gw) > 0
    sea = ndi.binary_closing(sea | shore, iterations=2) & ~road; return sea, shore, kx, kz


# ---------------------------------------------------------------- the town at a metre a dot: which blocks of photo are houses' ground
names = [tuple(map(int, n.split('_'))) for n in INDEX['tiles']]; R0, C0 = min(r for r, _ in names), min(c for _, c in names); X0, Z0 = C0 * BS, R0 * BS
W, H = math.ceil((max(c for _, c in names) + 1) * BS - X0), math.ceil((max(r for r, _ in names) + 1) * BS - Z0); px = lambda p: np.round((np.asarray(p, float) - (X0, Z0)) * 16 - 8).astype(np.int32)


def poly(p, m=None):
    m = np.zeros((H, W), np.uint8) if m is None else m; cv2.fillPoly(m, [px(p)], 1, shift=4); return m


def coarse(bit):
    """one of the blocks' two bits, a metre a dot"""
    out = np.zeros((H, W), bool); xs, zs = X0 + np.arange(W) + .5, Z0 + np.arange(H) + .5; ci, ri = np.floor(xs / BS).astype(int), np.floor(zs / BS).astype(int)
    for r, c in names:
        i, j = np.where(ci == c)[0], np.where(ri == r)[0]
        if len(i) and len(j): out[np.ix_(j, i)] = blocks[f'{r}_{c}'][np.ix_(((zs[j] - r * BS) / M).astype(int), ((xs[i] - c * BS) / M).astype(int))][..., bit] & 1
    return out


def yards(none):
    """the blocks of photo that are houses' ground, a metre a dot"""
    far = lambda m: cv2.distanceTransform(1 - m, cv2.DIST_L2, 5); roof = np.zeros((H, W), np.uint8); mid = []
    for p, area in outlines():
        if area >= 40: mid.append(p.mean(0))
    mid = np.array(mid)
    for p, area in outlines():
        if area >= 40 and (np.hypot(*(mid - p.mean(0)).T) < 90).sum() > LONE: poly(p, roof)
    street = np.zeros((H, W), np.uint8)
    for r in T['roads']:
        if r[0] <= 4 and not r[1] and len(r[5]) >= 4: cv2.polylines(street, [px(np.array(r[5], float).reshape(-1, 2) / 10)], False, 1, max(1, round(r[3] / 10)), shift=4)
    sea, shore, kx, kz = seaward(); jx = np.clip(((X0 + np.arange(W) + .5 + SX / 2) * kx).astype(int), 0, sea.shape[1] - 1); jz = np.clip(((Z0 + np.arange(H) + .5 + SZ / 2) * kz).astype(int), 0, sea.shape[0] - 1); sea, shore = sea[np.ix_(jz, jx)], shore[np.ix_(jz, jx)]
    a, b = far(roof), far(street); mine = (a < YARD) & (X0 + np.arange(W) + .5 > EAST); want = mine | ~sea & ((a < NEAR) | (b < FRONT) & (a < REACH))
    for p in FILL: want |= poly(p) > 0
    want &= ~shore; stop = np.zeros((H, W), np.uint8)
    for x0, z0, x1, z1 in OWN: poly([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], stop)
    for p in T['pitches']: poly(np.array(p['p'], float).reshape(-1, 2) / 10, stop)
    stop = cv2.dilate(stop, np.ones((3, 3), np.uint8)) > 0; disc = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)); solid = (want | ~none).astype(np.uint8)          # (what's drawn already closes the gaps too)
    shut = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, disc(12)).astype(np.float32); shut = cv2.GaussianBlur(shut, (0, 0), 5) > .5; got = none & shut & ~shore & ~(sea & ~cv2.dilate(mine.astype(np.uint8), disc(6)).astype(bool)); got = cv2.morphologyEx(got.astype(np.uint8), cv2.MORPH_OPEN, disc(3)) > 0  # (rounded off: no scallops round each house)
    # pockets of photo shut in by lawn go as well, up to a quarter of a hectare
    n, lab, st, _ = cv2.connectedComponentsWithStats((none & ~got & ~stop).astype(np.uint8), connectivity=4); small = np.isin(lab, [i for i in range(1, n) if st[i][4] < 2500]) & ~sea; return (got | small) & ~stop, stop, sea | shore


blocks = {n: np.full((RES, RES, 3), 2, np.uint8) if n in FRESH else np.array(Image.open(SURF / f'{n}.webp').convert('RGB')) for n in INDEX['tiles']}      # (a new one is all photo to start with)


def square(name, pad, what):
    """a block with `pad` dots of its neighbours round it"""
    r, c = map(int, name.split('_')); out = np.zeros((RES + 2 * pad, RES + 2 * pad, *what('').shape[2:]), np.uint8)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            k = f'{r + i}_{c + j}'
            if k not in blocks: continue
            y, x = pad + i * RES, pad + j * RES; ys, xs = slice(max(0, y), min(RES + 2 * pad, y + RES)), slice(max(0, x), min(RES + 2 * pad, x + RES)); out[ys, xs] = what(k)[ys.start - y:ys.stop - y, xs.start - x:xs.stop - x]
    return out


ONLY = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else ['blocks', 'seams', 'paths', 'edges', 'paddock']


def paths(x0, z0, n):
    """the town's paths, on n by n dots from x0, z0"""
    m = np.zeros((n, n), np.uint8); end = n * M
    for r in T['roads']:
        if r[0] < 5 or len(r[5]) < 4: continue
        p = np.array(r[5], float).reshape(-1, 2) / 10; lo, hi = p.min(0), p.max(0)
        if hi[0] > x0 - 2 and lo[0] < x0 + end + 2 and hi[1] > z0 - 2 and lo[1] < z0 + end + 2: cv2.polylines(m, [np.round(((p - (x0, z0)) / M) * 16 - 8).astype(np.int32)], False, 1, max(1, round(r[3] / 10 / M)), shift=4)
    return m


def main():
    D, G = coarse(0), coarse(1); have = np.zeros((H, W), np.uint8)
    for r, c in names: poly([(c * BS, r * BS), ((c + 1) * BS, r * BS), ((c + 1) * BS, (r + 1) * BS), (c * BS, (r + 1) * BS)], have)
    none = (have > 0) & ~D & ~G; big, stop, coast = yards(none); soft = cv2.GaussianBlur(big.astype(np.float32), (0, 0), 1.5); told = {'blocks': 0, 'seams': 0, 'paths': 0, 'edges': 0, 'paddock': 0}; new = {}; field = np.zeros((H, W), np.uint8)
    for x0, z0, x1, z1 in PADDOCK: poly([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], field)
    disc, gap = (cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * round(q / 2 / M) + 1,) * 2) for q in (THIN, BESIDE)); PAD = 60; full = lambda k: blocks[k] if k else np.zeros((RES, RES, 3), np.uint8)
    for name in INDEX['tiles']:
        r, c = map(int, name.split('_')); im = square(name, PAD, full); d, g = im[..., 0] & 1, im[..., 1] & 1; n = ((d | g) == 0).astype(np.uint8); n[im.max(2) == 0] = 0     # (nothing drawn at all: past the last block, or a pitch)
        xs = (c * BS + (np.arange(RES + 2 * PAD) - PAD + .5) * M - X0 - .5).astype(np.float32); zs = (r * BS + (np.arange(RES + 2 * PAD) - PAD + .5) * M - Z0 - .5).astype(np.float32); mx, mz = np.meshgrid(xs, zs)
        at = lambda m, i=cv2.INTER_NEAREST: cv2.remap(m if m.dtype == np.float32 else m.astype(np.uint8), mx, mz, i, borderMode=cv2.BORDER_CONSTANT); own = (at(stop) > 0) | (at(field) > 0)
        block = (at(soft, cv2.INTER_LINEAR) > .5) & (n > 0) & ~own & ('blocks' in ONLY); left = n & ~block; seam = (left > 0) & (cv2.morphologyEx(left, cv2.MORPH_OPEN, disc) == 0) & ~own & ('seams' in ONLY)
        # (what's shut in between the path and the lawn that isn't under it; and half a metre in under the path, where the pale would come through at its edge)
        way = paths(c * BS - PAD * M, r * BS - PAD * M, RES + 2 * PAD); lawn = ((d > 0) | block | seam) & (im[..., 0] >= np.maximum(im[..., 1], im[..., 2])); far = lambda m: cv2.distanceTransform((~m).astype(np.uint8), cv2.DIST_L2, 5) * M
        free = (d | g) == 0; off = lawn & (way == 0); shut = cv2.morphologyEx((off | (way > 0)).astype(np.uint8), cv2.MORPH_CLOSE, gap) > 0; side = free & shut & ~(block | seam) & (way == 0) & (far(off) < BESIDE) & ~own if way.any() and 'paths' in ONLY else np.zeros_like(seam); side |= free & (way > 0) & (far(side | off) < .5) & ~own if way.any() and 'paths' in ONLY else False
        drawn = (d > 0) | block | seam | side; edge = drawn & (g == 0) & (cv2.dilate((g & ~drawn).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0)
        me = slice(PAD, PAD + RES); some = blocks[name].max(2) > 0; hit = (block | seam)[me, me] & some | side[me, me]; edge = edge[me, me] & some & ~(at(field) > 0)[me, me] & ('edges' in ONLY); back = (at(field) > 0)[me, me] & ((d | g) > 0)[me, me]
        if not hit.any() and not edge.any() and not back.any() and name not in FRESH: continue
        for k, v in (('blocks', block[me, me]), ('seams', seam[me, me]), ('paths', side[me, me]), ('edges', edge), ('paddock', back)): told[k] += int((v if k == 'paths' else v & some).sum())
        out = blocks[name].copy(); out[..., 0] |= hit.astype(np.uint8); out[..., 1] |= edge.astype(np.uint8); out[back, :2] &= 254
        # (left to the photo, a dot can have no kind at all: it's lawn)
        bare = hit & (out.max(2) < 128); out[bare, 0] = 201; new[name] = out
    print(len(new), 'blocks;', ', '.join(f'{k} {v * M * M:.0f} m2' for k, v in told.items()))
    if '--picture' in sys.argv:
        v = np.zeros((H, W, 3), np.uint8); v[have > 0] = (200, 60, 60); v[G] = (150, 210, 110); v[D] = (60, 130, 60); v[big] = (70, 130, 230); v[coast & (have > 0) & none & ~big] = (230, 170, 90); Image.fromarray(v).save(sys.argv[sys.argv.index('--picture') + 1])
    if '--write' in sys.argv and new:
        for k, im in new.items(): Image.fromarray(im).save(SURF / f'{k}.webp', lossless=True, quality=100, method=6)
        INDEX['made'] = hashlib.sha256(b''.join((SURF / f'{n}.webp').read_bytes() for n in INDEX['tiles'])).hexdigest()[:12]; (SURF / 'index.json').write_text(json.dumps(INDEX, separators=(',', ':')))
        v = hashlib.sha256((SURF / 'index.json').read_bytes()).hexdigest()[:8]; A = ROOT / 'app.html'; s, k = re.subn(r'inverloch-surface/index\.json\?v=[0-9a-f]+', f'inverloch-surface/index.json?v={v}', A.read_text(encoding='utf8')); assert k == 1; A.write_text(s, encoding='utf8'); print('wrote them; index ?v=' + v)
        # (and the asphalt under the streets again, which the lawns have just gone over: without it they show through the joins as green lines across the road)
        subprocess.run([sys.executable, str(Path(__file__).with_name('under_streets.py')), '--write'], check=True)


if __name__ == '__main__': main()
