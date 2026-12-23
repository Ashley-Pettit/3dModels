"""The ground at 1 Albatross Drive, for the house you can walk into (town3d/inverloch-open-house.mjs, which holds where everything is): a finer patch of heights
in town3d/wider/town.json, and its painted ground (town3d/inverloch-surface/-3_-11.webp).

    pip install numpy shapely pillow
    python3 tools/inverloch/open_house.py <folder with -3_-11.webp as it was before>

  - The block climbs 85 cm from the front of the house to the back, and a real house has one flat floor, cut into the slope. The town's heights are 10 m apart, and only
    every second one is used below High, so they can't do it: this is a 60 m patch of its own, 2.5 m apart, the same at every quality, as Eagles Nest's cliffs have
    (`fine`: tools/inverloch/wider/build.py, which writes that file afresh, so run this again after it). The ground lies just under the floor, eases back to its own level
    over the next 5 m, and the street isn't touched.
  - The stock house's path, beds and slabs come out of the painted ground, and this one's dark drive goes in.

The picture as it was is in git: `git show 189022e:town3d/inverloch-surface/-3_-11.webp`. Run it again if FLOOR or IN changes.
"""
import base64, hashlib, json, os, re, sys

import numpy as np
import shapely
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", ".."); TOWN3D = os.path.join(ROOT, "town3d")
UP, SRC, BLOCK = 1.5, open(os.path.join(TOWN3D, "inverloch-open-house.mjs"), encoding="utf8").read(), "-3_-11"
one = lambda name: np.array(json.loads(re.search(rf"\b{name} = (\[[^\]]+\])", SRC)[1].replace("[.", "[0.").replace("[-.", "[-0.").replace(", .", ", 0.").replace(", -.", ", -0.")), float)
CORNER, NORTH, BACK, IN, FLOOR = one("CORNER"), one("NORTH"), one("BACK"), one("IN"), float(re.search(r"\bFLOOR = ([\d.]+)", SRC)[1])
at = lambda a, b: (CORNER[0] + NORTH[0] * (a + IN[0]) + BACK[0] * (b + IN[1]), CORNER[1] + NORTH[1] * (a + IN[0]) + BACK[1] * (b + IN[1]))
UNDER = [(0, 12, 0, 20.6), (1.3, 6.3, -2.3, 0), (8.6, 14.5, 5.9, 13.6), (12, 15.8, 13.5, 22.2), (4.5, 12.1, 20.6, 22.2)]      # what's built: [south, north, front, back]
DRIVE = [[(6.1, -.1), (12, -.1), (12.6, -1.6), (15.9, -5.75), (11, -5.75), (7.2, -3.2), (1, -3.2), (1, -2.2), (6.1, -2.2)]]   # its dark drive, and along the front to the porch's step


CELLS, K = [444, 450, 288, 294], 4                          # the patch: which of the wider ground's 10 m squares, and how many points along each


def heights(meta):
    cx, cz = (s / g for s, g in zip(meta["size"], meta["grid"])); x0, z0 = (c - s / 2 + d / 2 for c, s, d in zip(meta["shift"], meta["size"], (cx, cz))); a, b, c, d = CELLS
    X, Z = np.meshgrid(x0 + cx * (a + np.arange((b - a) * K + 1) / K), z0 + cz * (c + np.arange((d - c) * K + 1) / K)); built = shapely.union_all([shapely.Polygon([at(*p) for p in ((a0, b0), (a1, b0), (a1, b1), (a0, b1))]) for a0, a1, b0, b1 in UNDER])
    far = shapely.distance(shapely.points(X, Z), built); w = np.where(far < 2.6, 3, np.where(far < 4, 2, np.where(far < 5.4, 1, 0))).astype(np.uint8); w[[0, -1]] = 0; w[:, [0, -1]] = 0   # how much of it each point takes, in thirds
    cm = np.full(X.shape, round((FLOOR - .19) / UP * 100), np.int16); q = cm.ravel().copy(); q[1:] = np.diff(cm.ravel()); b64 = lambda v, t: base64.b64encode(v.astype(t).tobytes()).decode()
    return dict(c=CELLS, k=K, h=b64(q, "<i2"), w=b64(w.ravel(), "u1")), dict(points=int(w.size), moved=int((w > 0).sum()))


def paint(im, plan):
    BS, RES = plan["block"], plan["res"]; r, c = map(int, BLOCK.split("_")); X, Z = np.meshgrid((np.arange(RES) + .5) * BS / RES + c * BS, (np.arange(RES) + .5) * BS / RES + r * BS)
    poly = lambda q: shapely.Polygon([at(*p) for p in q]); lot = poly([(-1.35, -5.6), (16.2, -5.6), (16.2, 30.2), (-1.35, 30.2)]); x0, z0, x1, z1 = lot.bounds; s = (slice(int((z0 - r * BS) / BS * RES), int((z1 - r * BS) / BS * RES) + 1), slice(int((x0 - c * BS) / BS * RES), int((x1 - c * BS) / BS * RES) + 1))
    P = shapely.points(X[s], Z[s]); dark = shapely.union_all([poly(d) for d in DRIVE]); built = shapely.union_all([poly([(a0 + .15, b0 + .15), (a1 - .15, b0 + .15), (a1 - .15, b1 - .15), (a0 + .15, b1 - .15)]) for a0, a1, b0, b1 in UNDER]).difference(dark)
    far = lambda g: np.where(shapely.contains(g, P), 1, -1) * shapely.distance(P, g.boundary); v = lambda d: np.clip(np.round(128 + 80 * d), 0, 255).astype(np.uint8); d, b = far(dark), far(built); new = np.stack([v(-np.maximum(d, b)) | 1, v(d) & 254, np.zeros(d.shape, np.uint8)], -1)  # (under the house: neither grass nor a slab)
    was = im[s].copy(); mine = shapely.contains(lot, P); im[s] = np.where(mine[..., None], new, was); return im, int((im[s] != was).any(-1).sum())


def main(source):
    told = {}; f = os.path.join(TOWN3D, "wider", "town.json"); T = json.load(open(f, encoding="utf8")); mine, more = heights(T["meta"]); told.update(more); T["fine"] = [q for q in T["fine"] if q["c"] != CELLS] + [mine]; open(f, "w", encoding="utf8").write(json.dumps(T, separators=(",", ":"), ensure_ascii=False))
    SURF = os.path.join(TOWN3D, "inverloch-surface"); I = json.load(open(os.path.join(SURF, "index.json"))); im, n = paint(np.array(Image.open(os.path.join(source, BLOCK + ".webp")).convert("RGB")), I); told["spots of ground repainted"] = n; Image.fromarray(im, "RGB").save(os.path.join(SURF, BLOCK + ".webp"), lossless=True, quality=100, method=6)
    I["made"] = hashlib.sha256(b"".join(open(os.path.join(SURF, k + ".webp"), "rb").read() for k in I["tiles"])).hexdigest()[:12]; open(os.path.join(SURF, "index.json"), "w").write(json.dumps(I, separators=(",", ":")))
    A = os.path.join(ROOT, "app.html"); s = open(A, encoding="utf8").read()
    for name in ("wider/town.json", "inverloch-surface/index.json"): q = hashlib.sha256(open(os.path.join(TOWN3D, name), "rb").read()).hexdigest()[:8]; s, k = re.subn(re.escape(name) + r"\?v=[0-9a-f]{8}", f"{name}?v={q}", s); told[name] = f"?v={q}, {k} place(s) in app.html"
    open(A, "w", encoding="utf8").write(s)
    for k, q in told.items(): print(k.replace("_", " "), q)


if __name__ == "__main__": main(sys.argv[1])
