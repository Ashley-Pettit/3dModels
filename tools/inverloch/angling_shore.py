"""The land and the ground's colour on the shore by the Angling Club, 88 The Esplanade: town3d/height.png and the ground pictures (ground.webp, ground-2k.webp), for
town3d/inverloch-angling-shore.mjs, which holds where everything is (SHORE).

    pip install numpy opencv-python-headless pillow zopfli
    python3 tools/inverloch/angling_shore.py <folder with height.png, ground.webp and ground-2k.webp as they were before>

  - It was lawn from the shared path down to a line about 45 m out from where the sand starts. That's sand now, the colour the town's own beach is just below it, with leaf litter under the bush, a patch of grass the
    colour of straw, and the old path and lanes rubbed out.
  - The land has a dune in it that the sea has since taken: a ridge 4 to 5 m up, 10 to 15 m out from the bush, that hid the water. It comes down to an even slope (`land`). Nothing's raised, and nothing below the
    top of the tide is touched.

Where the sand starts is off the state's aerial photo and Rod's photos of 27 December 2026. How high the beach is, is by eye from the photos: about 2.5 m (as the model draws it, half as high again as it is) at the
foot of the bush. No photo is used here.
"""
import hashlib, io, json, os, re, sys

import cv2
import numpy as np
import zopfli.png
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); TOWN3D = os.path.join(HERE, "..", "..", "town3d"); sys.path.insert(0, HERE)
from surf_beach import DEEP, OFFSET, SCALE, WIDE, Ground
from yacht_club import mask, noise
UP = 1.5                                                  # the model draws the hills half as high again
TEXT = open(os.path.join(TOWN3D, "inverloch-angling-shore.mjs"), encoding="utf8").read(); SHORE = json.loads(re.search(r"export const SHORE = (\{.*?\});\n", TEXT)[1])
FOOT = np.array(SHORE["foot"], float); X0, X1 = FOOT[0, 0], FOOT[-1, 0]
SAND, LITTER, STRAW = (216, 200, 155), (82, 88, 50), (186, 168, 112)


def rings():
    """the bush's outlines, as the place's own code has them"""
    e = dict((n, json.loads(p)) for n, p in re.findall(r"(\w+): (\[\[-?[\d.]+, -?[\d.]+\](?:, \[-?[\d.]+, -?[\d.]+\])*\])", TEXT[TEXT.index("const EDGE = {"):TEXT.index("const ring =")])); g = {}
    for n, p in e.items(): g.setdefault(n[:2], []).extend(p[:-1])
    g["e2"] = e["e2shed"][:-1] + e["e2lawn"][:-1] + e["e2sea"] + [[1148, -224], [1124, -230], [1104, -236], [1092, -244], [1088, -258.4]]; return list(g.values())


def out(X, Z):
    """how far out on to the sand a spot is, from the bush's foot (less than 0: still up in the bush)"""
    beach = np.vstack([FOOT, [[X1, 0], [X0, 0]]]); inside = np.zeros(X.shape, bool); far = np.full(X.shape, 1e9)
    for k, (a, b) in enumerate(zip(beach, np.roll(beach, -1, 0))):
        d = b - a
        if k < len(FOOT) - 1: t = np.clip(((X - a[0]) * d[0] + (Z - a[1]) * d[1]) / (d @ d), 0, 1); far = np.minimum(far, np.hypot(X - a[0] - t * d[0], Z - a[1] - t * d[1]))
        if a[1] != b[1]: inside ^= ((a[1] > Z) != (b[1] > Z)) & (X < d[0] * (Z - a[1]) / d[1] + a[0])
    return np.where(inside, far, -far)


def heights(png):
    G = Ground(png); i0, i1, j0, j1 = (int((v - o) / d) for v, o, d in ((X0 - 20, G.x0, G.dx), (X1 + 20, G.x0, G.dx), (-275, G.z0, G.dz), (-185, G.z0, G.dz)))
    X, Z = np.meshgrid(G.x0 + np.arange(i0, i1) * G.dx, G.z0 + np.arange(j0, j1) * G.dz); was = UP * G.h[j0:j1, i0:i1]; d = out(X, Z); a, b, c, e = SHORE["over"]
    want = np.interp(d, *np.array(SHORE["land"], float).T); k = np.clip(np.minimum((X - a) / (b - a), (e - X) / (e - c)), 0, 1) * (d > 1.5); new = np.where(want < was, was + (want - was) * k, was); G.h[j0:j1, i0:i1] = new / UP
    return G.h, int((np.abs(new - was) > .02).sum()), float((was - new).max())


def main(source):
    told = {}; png = np.asarray(Image.open(os.path.join(source, "height.png")).convert("RGB")).copy(); h, moved, most = heights(png); v = np.round((h + OFFSET) * SCALE).astype(int); was = (png[:, :, 0].astype(int) << 8) | png[:, :, 1]; ch = np.abs(v - was) > 6
    png[:, :, 0] = np.where(ch, v >> 8, png[:, :, 0]); png[:, :, 1] = np.where(ch, v & 255, png[:, :, 1]); packed = io.BytesIO(); Image.fromarray(png).save(packed, "PNG", optimize=True); open(os.path.join(TOWN3D, "height.png"), "wb").write(zopfli.png.optimize(packed.getvalue())); told["heights moved"] = f"{moved}, by up to {most:.1f} m"
    for name in ("ground.webp", "ground-2k.webp"):
        g = np.asarray(Image.open(os.path.join(source, name)).convert("RGB")).copy(); H, W = g.shape[:2]; mx, mz = WIDE / W, DEEP / H; i0, i1, j0, j1 = int((X0 - 15 + WIDE / 2) / mx), int((X1 + 15 + WIDE / 2) / mx), int((-312 + DEEP / 2) / mz), int((-180 + DEEP / 2) / mz)
        X, Z = np.meshgrid(-WIDE / 2 + (np.arange(i0, i1) + .5) * mx, -DEEP / 2 + (np.arange(j0, j1) + .5) * mz); part = g[j0:j1, i0:i1].copy()
        old = np.zeros(X.shape, np.uint8)
        for path in SHORE["rub"]: cv2.polylines(old, [np.round([((x + WIDE / 2) / mx - i0 - .5, (z + DEEP / 2) / mz - j0 - .5) for x, z in path]).astype(np.int32)], False, 255, max(2, round(5.5 / mx)))
        part = cv2.inpaint(part, old, max(3, round(3 / mx)), cv2.INPAINT_TELEA).astype(float); d = out(X, Z); blotch = (5 * noise(X, Z, 3.1, 1) + 5 * noise(X, Z, 8.3, 2))[..., None]; wander = 1.2 * noise(X, Z, 5.7, 3); soft = max(1.8, mx * 1.2)
        ease = lambda t: (lambda q: q * q * (3 - 2 * q))(np.clip(t, 0, 1))
        # the sand: from the bush's foot out to the town's own beach, going into it over 14 m, and into what's there at both ends
        k = ease((d + wander) / soft + .5) * ease((SHORE["sea"] + 7 + 2 * wander - Z) / 14) * ease((X - X0) / 12) * ease((X1 - X) / 14); part += (np.array(SAND, float) + blotch - part) * k[..., None]
        part += (np.array(LITTER, float) + blotch - part) * (.9 * mask(X, Z, rings(), soft, .4))[..., None]; part += (np.array(STRAW, float) + 1.6 * blotch - part) * (.75 * mask(X, Z, [SHORE["dry"]], 2 * soft, wander))[..., None]
        g[j0:j1, i0:i1] = np.clip(np.round(part), 0, 255); Image.fromarray(g).save(os.path.join(TOWN3D, name), "WEBP", quality=85, method=6)
    A = os.path.join(HERE, "..", "..", "app.html"); s = open(A, encoding="utf8", newline="").read(); a = s.index('inv: { lib: "InverlochModel"'); b = s.index("\n", a) + 1; line = s[a:b]
    for name in ("height.png", "ground.webp", "ground-2k.webp"):
        v = hashlib.sha256(open(os.path.join(TOWN3D, name), "rb").read()).hexdigest()[:8]; line, n = re.subn(re.escape(name) + r"\?v=[0-9a-f]{8}", f"{name}?v={v}", line); told[name] = f"?v={v}, {n} place(s) in app.html"
    open(A, "w", encoding="utf8", newline="").write(s[:a] + line + s[b:])
    for k, v in told.items(): print(k, v)


if __name__ == "__main__": main(sys.argv[1])
