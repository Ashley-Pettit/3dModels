"""The ground round Inverloch's second boat ramp, by the South Gippsland Yacht Club: town3d/height.png, the ground pictures (ground.webp, ground-2k.webp,
and the finer detail-town-v2 pair) and the painted lawn (town3d/inverloch-surface), for town3d/inverloch-yacht-club.mjs, which holds where everything is (PLAN).

    pip install numpy scipy opencv-python-headless pillow zopfli
    python3 tools/inverloch/yacht_club.py <folder with height.png, ground.webp, ground-2k.webp and detail-town-v2*.webp as they were before>

  - The ramp: the ground's heights are 10 m apart, so the bank by the ramp was one hump right across it. The dozen heights round it are moved, as little as
    does it, so the ground lies just under the ramp from the yard down to the sand.
  - The yard and the way in are bare sandy ground, and there's scrub either side: both were lawn. The designed lawn is cleared there, and the ground picture
    under it painted (2 m to the dot, so soft edges).

None of it is measured. Ash's satellite picture of 23 December 2026 shows what's there; places are read off it by eye, to a few metres, and no picture is used here.
"""
import hashlib, io, json, math, os, re, sys

import cv2
import numpy as np
import zopfli.png
from PIL import Image
from scipy.optimize import least_squares

HERE = os.path.dirname(os.path.abspath(__file__)); TOWN3D = os.path.join(HERE, "..", "..", "town3d"); sys.path.insert(0, HERE)
from surf_beach import DEEP, OFFSET, SCALE, WIDE, Ground
UP = 1.5                                                  # the model draws the hills half as high again
PLAN = json.loads(re.search(r"export const PLAN = (\{.*?\});\n", open(os.path.join(TOWN3D, "inverloch-yacht-club.mjs"), encoding="utf8").read(), re.S)[1])
DETAIL, DETAIL_AT, DETAIL_SIZE = ("detail-town-v2.webp", "detail-town-v2-lo.webp"), (-499.37, -690.77), 640.0            # the finer picture over the middle of town (detail.json)
# tracks still in the pictures that came out of town.json on 23 December 2026: through the Glade and out to the beach, the sloping one by its stairs, and through the scrub here
OLD = [[(-52.6, -186.0), (-16.2, -184.8), (2.7, -184.9), (12.3, -171.9), (16.2, -168.5), (33.4, -171.5), (43.3, -163.0), (47.4, -148.8), (57.0, -138.2), (59.6, -127.5), (100.3, -127.2)],
       [(59.6, -127.5), (32.7, -124.3), (-9.4, -122.2), (-17.2, -127.2)], [(100.3, -127.2), (81.7, -122.4), (73.8, -116.7)], [(-52.6, -186.0), (-68.0, -200.2)]]
BEACH, DRY = [(72, -119.5), (84, -121), (98, -119.5), (101, -116), (99, -109.5), (74, -110)], (222, 206, 160)      # by the ramp's foot, where the picture had a tree's shadow and a square of pale green
SAND, SCRUB = (196, 172, 132), (86, 98, 52)               # the yard's sandy gravel, and the ground under the scrub


def heights(png):
    G = Ground(png); R = PLAN["ramp"]; A, B = np.array(R["from"], float), np.array(R["to"], float); L = np.hypot(*(B - A)); d = (B - A) / L; n = np.array([-d[1], d[0]]); w = np.linspace(-R["wide"] / 2 - .5, R["wide"] / 2 + .5, 9)
    s = np.arange(-3, L + 2.1, .5); P = A + s[:, None, None] * d + w[None, :, None] * n; x, z = P[..., 0].ravel(), P[..., 1].ravel(); y = np.interp(s, [0, L, L + 2], [R["top"], R["foot"], R["foot"] - .15])[:, None].repeat(9, 1).ravel()
    i0, i1 = int((62 - G.x0) / G.dx), int((112 - G.x0) / G.dx) + 1; j0, j1 = int((-165 - G.z0) / G.dz), int((-108 - G.z0) / G.dz) + 1; was = G.h[j0:j1, i0:i1].copy()
    level = []                                            # (under the buildings: all of each piece to its own middle height)
    for ring in PLAN["flat"]: q = np.array(ring, float); (x0, z0), (x1, z1) = q.min(0), q.max(0); gx, gz = np.meshgrid(np.arange(x0, x1, 1.5), np.arange(z0, z1, 1.5)); k = mask(gx, gz, [ring], .01) > .5; level.append((gx[k], gz[k], float(np.median(UP * G.at(gx[k], gz[k])))))

    def off(v):
        G.h[j0:j1, i0:i1] = was + v.reshape(was.shape); e = UP * G.at(x, z) - (y - .1); return np.concatenate([np.where(e > 0, 3 * e, .8 * e), .9 * v, *[.5 * (UP * G.at(a, b) - c) for a, b, c in level]])
    off(least_squares(off, np.zeros(was.size)).x); return G.h, int((np.abs(G.h[j0:j1, i0:i1] - was) > .02).sum())


def noise(X, Z, step, seed):
    """smooth blotches about `step` metres across, -1 to 1, the same ones whatever the picture's size"""
    g = np.random.default_rng(seed).uniform(-1, 1, (256, 256)).astype(np.float32); return cv2.remap(g, ((X + 600) / step % 250 + 2).astype(np.float32), ((Z + 800) / step % 250 + 2).astype(np.float32), cv2.INTER_CUBIC)


def mask(X, Z, rings, soft, wander=0):
    """how much of a spot is inside any of these rings: 1 inside, 0 outside, going over `soft` metres. `wander`: how far out the edge is moved there"""
    best = np.full(X.shape, -1e9)
    for ring in rings:
        P = np.array(ring, float); inside = np.zeros(X.shape, bool); far = np.full(X.shape, 1e9)
        for a, b in zip(P, np.roll(P, -1, 0)):
            e = b - a; t = np.clip(((X - a[0]) * e[0] + (Z - a[1]) * e[1]) / (e @ e), 0, 1); far = np.minimum(far, np.hypot(X - a[0] - t * e[0], Z - a[1] - t * e[1]))
            if a[1] != b[1]: inside ^= ((a[1] > Z) != (b[1] > Z)) & (X < e[0] * (Z - a[1]) / e[1] + a[0])
        best = np.maximum(best, np.where(inside, far, -far))
    t = np.clip((best + wander) / soft + .5, 0, 1); return t * t * (3 - 2 * t)


def main(source):
    told = {}; png = np.asarray(Image.open(os.path.join(source, "height.png")).convert("RGB")).copy(); h, moved = heights(png); v = np.round((h + OFFSET) * SCALE).astype(int); was = (png[:, :, 0].astype(int) << 8) | png[:, :, 1]; ch = np.abs(v - was) > 9
    png[:, :, 0] = np.where(ch, v >> 8, png[:, :, 0]); png[:, :, 1] = np.where(ch, v & 255, png[:, :, 1]); packed = io.BytesIO(); Image.fromarray(png).save(packed, "PNG", optimize=True); open(os.path.join(TOWN3D, "height.png"), "wb").write(zopfli.png.optimize(packed.getvalue())); told["heights moved"] = moved
    for name in ("ground.webp", "ground-2k.webp", *DETAIL):
        g = np.asarray(Image.open(os.path.join(source, name)).convert("RGB")).copy(); H, W = g.shape[:2]; x0, z0, wide, deep = (*DETAIL_AT, DETAIL_SIZE, DETAIL_SIZE) if name in DETAIL else (-WIDE / 2, -DEEP / 2, WIDE, DEEP); mx, mz = wide / W, deep / H
        i0, i1, j0, j1 = (int(np.clip(v, 0, top)) for v, top in (((-120 - x0) / mx, W), ((150 - x0) / mx, W), ((-215 - z0) / mz, H), ((-100 - z0) / mz, H))); X, Z = np.meshgrid(x0 + (np.arange(i0, i1) + .5) * mx, z0 + (np.arange(j0, j1) + .5) * mz); part = g[j0:j1, i0:i1].copy()
        # the tracks that aren't there: what's either side of them, carried across
        old = np.zeros(X.shape, np.uint8)
        for line in OLD: cv2.polylines(old, [np.round([((x - x0) / mx - i0 - .5, (z - z0) / mz - j0 - .5) for x, z in line]).astype(np.int32)], False, 255, max(1, round(3.4 / mx)))
        part = cv2.inpaint(part, old, max(3, round(2 / mx)), cv2.INPAINT_TELEA).astype(float)
        blotch = (7 * noise(X, Z, 2.1, 1) + 6 * noise(X, Z, 5.3, 2))[..., None]; wander = 1.3 * noise(X, Z, 4.7, 3)
        for rings, colour, soft in (([BEACH], DRY, 6), (PLAN["scrub"], SCRUB, 5), (PLAN["sand"], SAND, 1.8)): part += (np.array(colour, float) + blotch - part) * mask(X, Z, rings, max(soft, mx * 1.5), wander)[..., None]
        g[j0:j1, i0:i1] = np.clip(np.round(part), 0, 255); Image.fromarray(g).save(os.path.join(TOWN3D, name), "WEBP", quality=85, method=6)
    # the designed lawn: out of the way of all of it
    SURF = os.path.join(TOWN3D, "inverloch-surface"); I = json.load(open(os.path.join(SURF, "index.json"))); BS, RES = I["block"], I["res"]; M = BS / RES; gone = 0
    for i in range(math.floor(-185 / BS), math.floor(-100 / BS) + 1):
        for j in range(math.floor(40 / BS), math.floor(150 / BS) + 1):
            k = f"{i}_{j}"
            if k not in I["tiles"]: continue
            f = os.path.join(SURF, k + ".webp"); im = np.array(Image.open(f).convert("RGB")); X, Z = np.meshgrid(j * BS + (np.arange(RES) + .5) * M, i * BS + (np.arange(RES) + .5) * M); near = (X > 40) & (X < 150) & (Z > -185) & (Z < -100)
            hit = near & (mask(X, Z, PLAN["scrub"] + PLAN["sand"], .01) > .5) & (im[..., 0] >= im[..., 1:].max(2)) & (im[..., 0] > 0)
            if hit.any(): im[hit] = 0; Image.fromarray(im, "RGB").save(f, lossless=True, method=6); gone += int(hit.sum())
    I["made"] = hashlib.sha256(b"".join(open(os.path.join(SURF, n + ".webp"), "rb").read() for n in I["tiles"])).hexdigest()[:12]; open(os.path.join(SURF, "index.json"), "w").write(json.dumps(I, separators=(",", ":"))); told["lawn cleared"] = f"{gone * M * M:.0f} m2"
    A = os.path.join(HERE, "..", "..", "app.html"); s = open(A, encoding="utf8").read()
    for name in ("height.png", "ground.webp", "ground-2k.webp", "inverloch-surface/index.json"):
        v = hashlib.sha256(open(os.path.join(TOWN3D, name), "rb").read()).hexdigest()[:8]; s, n = re.subn(re.escape(name) + r"\?v=[0-9a-f]{8}", f"{name}?v={v}", s); told[name] = f"?v={v}, {n} place(s) in app.html"
    open(A, "w", encoding="utf8").write(s)
    for k, v in told.items(): print(k, v)


if __name__ == "__main__": main(sys.argv[1])
