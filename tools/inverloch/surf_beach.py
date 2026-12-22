"""Inverloch's surf beach as it was rebuilt in 2026: town3d/height.png and the ground pictures (ground.webp, ground-2k.webp), from the bend in Cape
Paterson-Inverloch Road to Ozone Street.

    pip install numpy opencv-python-headless pillow zopfli
    python3 tools/inverloch/surf_beach.py <folder with the three files as they were before>      # then raise their ?v= in app.html (it prints them)

The model's ground comes from a survey made before the beach washed away: a wide grassy terrace 4 to 5 m above the sea in front of the scrub, with a 7 m ridge
between the surf club and the water. That's gone. What's there now, from the Victorian Government's own pages on the job (Department of Energy, Environment
and Climate Action, Cape to Cape Resilience Project, CC BY 4.0):

  - sand along about 1 km, from the bend in the road in the west to the beach opposite Ozone Street in the east, dredged from the inlet
  - a flat-topped dune against the old bank, its top about 20 m wide and 3 m above sea level at the Ozone Street end, up to 4 m high and wider in the west
  - lower at Wreck Creek, so it can run out
  - the sandbag wall in front of the surf club buried under it

Not surveyed: exactly where the old bank stands (the edge of the scrub in the model's own picture, and close in front of the club, which needed the wall),
how steep the sand is (1 in 5), and the water's edge, which is left where it was.
"""
import hashlib, io, os, sys

import cv2
import numpy as np
import zopfli.png
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); TOWN3D = os.path.join(HERE, "..", "..", "town3d")
WIDE, DEEP = 8010.62, 6882.53                           # the model, in metres, its middle at 0, 0: x runs east and z south
SCALE, OFFSET = 500, 20                                 # height.png: metres = (red * 256 + green) / 500 - 20. Blue is how exposed a spot is, and stays
WEST, EAST = -2990.0, -1893.0                           # the bend in the road, and Ozone Street

# the seaward edge of the scrub, from the model's own ground picture
BANK = np.array([(-3050, 1254), (-2998, 1225), (-2950, 1202), (-2896, 1179), (-2850, 1166), (-2800, 1148), (-2750, 1138), (-2700, 1130), (-2665, 1122), (-2631, 1102), (-2577, 1090), (-2550, 1095), (-2511, 1089), (-2473, 1082), (-2452, 1082), (-2427, 1079), (-2396, 1073), (-2350, 1069), (-2300, 1068), (-2200, 1068), (-2100, 1070), (-2050, 1072), (-2000, 1069), (-1950, 1063.5), (-1900, 1057), (-1850, 1056), (-1823, 1054), (-1800, 1046), (-1750, 1026), (-1700, 1008)], float)
CLUB = (-2478.0, -2402.0, 1061.0)                       # in front of the surf club the bank is closer in: from, to, and how far down
#               x      top (m)  how wide the flat top is (m)
DUNE = np.array([(-2990, 4.0, 30), (-2700, 4.0, 28), (-2560, 3.6, 24), (-2436, 3.5, 22), (-2300, 3.3, 20), (-2100, 3.1, 20), (-1893, 3.0, 20)], float)
CREEK = (-2640.0, -2572.0)                              # Wreck Creek's mouth: left as it was
FACE, FOOT, SCARP = 5.0, 1.95, 7.0                       # the seaward face is 1 in 5, down to dry sand 1.95 m up; the old bank comes down over 7 m


def smooth(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)


def bank(x):
    b = np.interp(x, BANK[:, 0], BANK[:, 1]); a, c, z = CLUB; w = smooth((x - a + 30) / 30) * smooth((c + 30 - x) / 30); return b + (np.minimum(b, z) - b) * w


def along(x): return smooth((x - WEST) / 45) * smooth((EAST + 25 - x) / 45)


def here(x):
    """how much of a spot along the beach is the new sand: 1 along the job, easing off at its ends and at the creek"""
    return along(x) * np.clip(smooth((CREEK[0] - x) / 30) + smooth((x - CREEK[1]) / 30), 0, 1)


class Ground:
    def __init__(self, png):
        self.h = ((png[:, :, 0].astype(np.int32) << 8) | png[:, :, 1]) / SCALE - OFFSET; self.nz, self.nx = self.h.shape; self.dx, self.dz = WIDE / self.nx, DEEP / self.nz; self.x0, self.z0 = -WIDE / 2 + self.dx / 2, -DEEP / 2 + self.dz / 2

    def at(self, x, z):
        u, v = (np.asarray(x, float) - self.x0) / self.dx, (np.asarray(z, float) - self.z0) / self.dz; i, j = np.clip(np.floor(u).astype(int), 0, self.nx - 2), np.clip(np.floor(v).astype(int), 0, self.nz - 2); a, b = u - i, v - j; h = self.h
        return (h[j, i] * (1 - a) + h[j, i + 1] * a) * (1 - b) + (h[j + 1, i] * (1 - a) + h[j + 1, i + 1] * a) * b


def shape(old, x):
    """across the beach at each x: the bank, the dune's top and how wide it is, and where the sand meets the beach that was there (1.7 m up)"""
    b, top, wide = bank(x), np.interp(x, DUNE[:, 0], DUNE[:, 1]), np.interp(x, DUNE[:, 0], DUNE[:, 2]); foot = np.full_like(b, np.nan)
    for o in np.arange(110, 14, -1.0): low = old.at(x, b + o) > 1.7; foot = np.where(np.isnan(foot) & low, b + o, foot)
    foot = np.where(np.isnan(foot), b + 40, foot); toe = b + SCARP + wide + FACE * (top - FOOT); return b, top, wide, toe, np.maximum(foot, toe + 2)


def sand(old, x, z):
    """the height of the new sand there, in metres above sea level"""
    b, top, wide, toe, foot = shape(old, x); d = z - b; was = old.at(x, z); up = np.minimum(old.at(x, b - 1), 8); top = top + .12 * np.sin(x / 23) * np.sin(x / 9.7 + z / 7) + .1 * (1 - np.clip((d - SCARP) / wide, 0, 1))
    h = np.where(d < SCARP, up + (top - up) * smooth(d / SCARP), np.where(d < SCARP + wide, top, np.maximum(top - (d - SCARP - wide) / FACE, FOOT - .25 * np.clip((z - toe) / (foot - toe), 0, 1))))
    # back from the bank in front of the club, the ground comes down to meet it
    a, c, bz = CLUB; yard = (d < 0) & (x > a - 25) & (x < c + 25) & (z > 1046); h = np.where(yard, np.minimum(was, 4.8 + (z - 1046) * .01), h); h = np.where((d >= 0) & (d < SCARP) & (x > a) & (x < c), 4.7 + (top - 4.7) * smooth(d / SCARP), h)
    return np.where((d >= 0) & (z < foot) | yard, h, was), foot


def main(source):
    png = np.asarray(Image.open(os.path.join(source, "height.png")).convert("RGB")).copy(); old = Ground(png); told = {}
    x, z = np.meshgrid(old.x0 + np.arange(old.nx) * old.dx, old.z0 + np.arange(old.nz) * old.dz); m = (x > WEST - 60) & (x < EAST + 60) & (z > 1030) & (z < 1330)
    new, _ = sand(old, x[m], z[m]); w = here(x[m]); h = old.h.copy(); h[m] += (new - h[m]) * w; v = np.round((h + OFFSET) * SCALE).astype(int); changed = np.abs(h - old.h) > .02; png[:, :, 0] = np.where(changed, v >> 8, png[:, :, 0]); png[:, :, 1] = np.where(changed, v & 255, png[:, :, 1])
    packed = io.BytesIO(); Image.fromarray(png).save(packed, "PNG", optimize=True); open(os.path.join(TOWN3D, "height.png"), "wb").write(zopfli.png.optimize(packed.getvalue())); told["spots of ground moved"] = int(changed.sum())
    for name in ("ground.webp", "ground-2k.webp"):
        g = np.asarray(Image.open(os.path.join(source, name)).convert("RGB")).copy(); H, W = g.shape[:2]; mx, mz = WIDE / W, DEEP / H; i0, i1 = int((WEST - 60 + WIDE / 2) / mx), int((EAST + 60 + WIDE / 2) / mx); j0, j1 = int((1030 + DEEP / 2) / mz), int((1330 + DEEP / 2) / mz)
        px, pz = np.meshgrid((np.arange(i0, i1) + .5) * mx - WIDE / 2, (np.arange(j0, j1) + .5) * mz - DEEP / 2); b, top, wide, toe, foot = shape(old, px.ravel()); b, foot, toe = (q.reshape(px.shape) for q in (b, foot, toe)); edge = np.maximum(foot, toe) + 6
        # the dry sand that's already there, carried up the beach: its picture mirrored about where it starts, and drawn out so it stays the pale kind
        look = lambda X, Z: cv2.remap(g, ((X + WIDE / 2) / mx - .5).astype(np.float32), ((Z + DEEP / 2) / mz - .5).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
        dry = look(px + 6 * np.sin(px / 31), edge + (edge - pz) * .22); d = pz - b; face = (1 - .1 * smooth(1 - np.abs(d - 3.5) / 4))[..., None]                     # the old bank's face, a little darker
        was = g[j0:j1, i0:i1].astype(np.float32); grass = smooth((was[:, :, 1] - was[:, :, 0] + 14) / 18) * smooth((was[:, :, 1] - was[:, :, 2] - 25) / 25); keep = here(px); on = smooth((d + .5) / 2) * smooth((edge - pz) / 5) * np.maximum(keep, along(px) * cv2.GaussianBlur(grass.astype(np.float32), (0, 0), 1.2))  # (at the creek, only what's grass)
        a, c, bz = CLUB; lawn = smooth((px - a) / 6) * smooth((c - px) / 6) * smooth((pz - 1046) / 3) * smooth((b + 1 - pz) / 2) * here(px); green = look(np.full_like(px, -2404.0) + (px + 2440) * .1, 1046 + (pz - 1046) * .1)
        part = g[j0:j1, i0:i1].astype(np.float32); part += (green - part) * lawn[..., None]; part += (dry * face - part) * on[..., None]; g[j0:j1, i0:i1] = np.clip(np.round(part), 0, 255)
        Image.fromarray(g).save(os.path.join(TOWN3D, name), "WEBP", quality=85, method=6)
    for name in ("height.png", "ground.webp", "ground-2k.webp"): p = os.path.join(TOWN3D, name); told[name] = f"{os.path.getsize(p)} bytes, ?v={hashlib.sha256(open(p, 'rb').read()).hexdigest()[:8]}"
    for k, v in told.items(): print(k, v)


if __name__ == "__main__": main(sys.argv[1])
