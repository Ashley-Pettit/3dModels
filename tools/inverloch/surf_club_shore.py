"""The beach east of Inverloch's surf club: town3d/height.png and the ground pictures (ground.webp, ground-2k.webp), from the club's picnic tables to about 270 m along.

    pip install numpy opencv-python-headless pillow zopfli
    python3 tools/inverloch/surf_club_shore.py <folder with height.png, ground.webp and ground-2k.webp as they were before>      # it puts their new ?v= in app.html

surf_beach.py laid the rebuilt dune against the edge of the scrub in the model's own picture. That edge is 30 to 40 m further out than it is now: the sea took the rest before the beach was rebuilt, so the town had
a green hill with trees on it between the picnic tables and the water. Rod's photos of 26 December 2026, taken from by the wire fence there, look over open sand to the sea.

  - EDGE is where the scrub stops at the top of the old bank. For the first 90 m it's off two of those photos: the scrub ends at about 80 degrees from where he stood (the way each photo looks was worked out from the
    ones that overlap, the bike hoops and where the waterline goes to, because his phone's compass lagged by up to 27 degrees as he turned). The state's aerial photo has it 15 m further out than that, and it's from
    before the sand was put back. From 160 m along it's the aerial's. The bank comes down to the dune's flat top in about 11 m, which is as steep as heights 10 m apart can be.
  - By the picnic tables there's no bank: the sand goes out from the fence, and down over 22 m.
  - It only ever takes the land down. The dune's top, its seaward side and the water's edge are as surf_beach.py left them, and so is the club's own front.
  - It eases into the old line over the last 50 m, where there's no photo.
"""
import hashlib, io, os, re, sys

import cv2
import numpy as np
import zopfli.png
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); TOWN3D = os.path.join(HERE, "..", "..", "town3d"); sys.path.insert(0, HERE)
from surf_beach import DEEP, DUNE, OFFSET, SCALE, WIDE, Ground, smooth
from yacht_club import noise

# the scrub's edge at the top of the bank: x, z. (inverloch-surf-shore.mjs has the same line)
EDGE = np.array([(-2410, 1043), (-2398, 1043), (-2391, 1040.5), (-2386, 1037.5), (-2381, 1034), (-2375, 1032), (-2365, 1030.5), (-2355, 1029.5), (-2345, 1028.5), (-2335, 1027.5), (-2325, 1026.5), (-2315, 1026), (-2300, 1026), (-2285, 1027.5), (-2270, 1030), (-2255, 1034), (-2240, 1038), (-2230, 1040), (-2200, 1041), (-2180, 1041.5), (-2150, 1041), (-2130, 1041.5), (-2110, 1043.5), (-2090, 1044)], float)
WEST, EAST, TABLES, SEA = -2408.0, -2108.0, -2388.0, 1088.0      # from, to, where the picnic tables' open sand stops, and as far out as it's touched
OLD, SAND, FACE = 1084.0, (226, 210, 168), (.86, .83, .78)       # the sand that's there already starts here; the bank's face, against it


def edge(x): return np.interp(x, EDGE[:, 0], EDGE[:, 1])


def much(x): return smooth((x - WEST) / 14) * smooth((EAST - x) / 50)


def land(G, X, Z):
    """how high it should be there, in metres above the sea: the top of the bank, then down on to the dune"""
    b = edge(X); top = np.interp(X, DUNE[:, 0], DUNE[:, 1]); up = G.at(X, b - 2); open_ = smooth((TABLES + 5 - X) / 10); run = 11 + 11 * open_; return top + (np.maximum(up, top) - top) * (1 - smooth((Z - b) / run))


def heights(png):
    G = Ground(png); i0, i1, j0, j1 = (int((v - o) / d) for v, o, d in ((WEST - 12, G.x0, G.dx), (EAST + 12, G.x0, G.dx), (1014, G.z0, G.dz), (SEA + 12, G.z0, G.dz)))
    X, Z = np.meshgrid(G.x0 + np.arange(i0, i1) * G.dx, G.z0 + np.arange(j0, j1) * G.dz); was = G.h[j0:j1, i0:i1].copy(); want = land(G, X, Z); k = much(X) * (Z > edge(X)) * (Z < SEA)
    new = np.where(want < was, was + (want - was) * k, was); G.h[j0:j1, i0:i1] = new; return G.h, int((was - new > .02).sum()), float((was - new).max())


def main(source):
    told = {}; png = np.asarray(Image.open(os.path.join(source, "height.png")).convert("RGB")).copy(); h, moved, most = heights(png); v = np.round((h + OFFSET) * SCALE).astype(int); was = (png[:, :, 0].astype(int) << 8) | png[:, :, 1]; ch = np.abs(v - was) > 6
    png[:, :, 0] = np.where(ch, v >> 8, png[:, :, 0]); png[:, :, 1] = np.where(ch, v & 255, png[:, :, 1]); packed = io.BytesIO(); Image.fromarray(png).save(packed, "PNG", optimize=True); open(os.path.join(TOWN3D, "height.png"), "wb").write(zopfli.png.optimize(packed.getvalue())); told["heights moved"] = f"{moved}, by up to {most:.1f} m"
    for name in ("ground.webp", "ground-2k.webp"):
        g = np.asarray(Image.open(os.path.join(source, name)).convert("RGB")).copy(); H, W = g.shape[:2]; mx, mz = WIDE / W, DEEP / H; i0, i1, j0, j1 = int((WEST - 14 + WIDE / 2) / mx), int((EAST + 20 + WIDE / 2) / mx), int((1010 + DEEP / 2) / mz), int((SEA + 12 + DEEP / 2) / mz)
        X, Z = np.meshgrid(-WIDE / 2 + (np.arange(i0, i1) + .5) * mx, -DEEP / 2 + (np.arange(j0, j1) + .5) * mz); b = edge(X); d = Z - b + 5 * smooth((TABLES + 9 - X) / 6)      # (by the tables it starts back under the ground the club lays there, so no green shows along the fence)
        # the dry sand just out from it, carried up to the bank: its picture turned over where it starts, and drawn out
        look = cv2.remap(g, ((X + 5 * np.sin(Z / 13) + WIDE / 2) / mx - .5).astype(np.float32), ((OLD + 3 + np.maximum(0, OLD - Z) * .5 + DEEP / 2) / mz - .5).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
        blotch = (4 * noise(X, Z, 3.3, 1) + 5 * noise(X, Z, 9.1, 2))[..., None]; bank = smooth((d + 1) / 3) * (1 - smooth((d - 7) / 6)) * (1 - smooth((TABLES + 6 - X) / 8)); tone = np.where(True, look + blotch, 0) * (1 - bank[..., None] * (1 - np.array(FACE, np.float32)))
        k = smooth((d + .8 + .9 * noise(X, Z, 4.7, 3)) / 2.2) * smooth((OLD + 4 - Z) / 6) * much(X); part = g[j0:j1, i0:i1].astype(np.float32); part += (tone - part) * k[..., None]
        g[j0:j1, i0:i1] = np.clip(np.round(part), 0, 255); Image.fromarray(g).save(os.path.join(TOWN3D, name), "WEBP", quality=85, method=6)
    A = os.path.join(HERE, "..", "..", "app.html"); s = open(A, encoding="utf8", newline="").read(); a = s.index('inv: { lib: "InverlochModel"'); b = s.index("\n", a) + 1; line = s[a:b]
    for name in ("height.png", "ground.webp", "ground-2k.webp"):
        v = hashlib.sha256(open(os.path.join(TOWN3D, name), "rb").read()).hexdigest()[:8]; line, n = re.subn(re.escape(name) + r"\?v=[0-9a-f]{8}", f"{name}?v={v}", line); told[name] = f"?v={v}, {n} place(s) in app.html"
    open(A, "w", encoding="utf8", newline="").write(s[:a] + line + s[b:])
    for k, v in told.items(): print(k, v)


if __name__ == "__main__": main(sys.argv[1])
