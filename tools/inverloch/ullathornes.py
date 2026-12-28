#!/usr/bin/env python3
"""The streets at the roundabout on Ullathornes Road and Headland Way, in town3d/town.json, as the state's aerial photo has them.

    pip install numpy opencv-python-headless pillow
    python3 tools/inverloch/ullathornes.py [--write]
    node tools/inverloch/road-lines.mjs; python3 tools/inverloch/kerbs.py                                                                    # then these
    python3 tools/inverloch/ullathornes.py --ground --write; python3 tools/ground/inverloch/under_streets.py --write

The map has one line for each street right up to the ring, so a car kept 1.75 m off the middle of it and would drive over the islands Rod's photos show there (28 December 2026). Here each way in is
two lanes, one each side of its island, as the other big roundabouts have them. Headland Way is two lanes all the way along to Oceanic Drive, with the concrete down the middle of it between them. The
ring is 7.1 m to the middle of its lane, 1.2 m further north and 2 m smaller across than the map's. What's between the lanes, and out to the kerbs, is asphalt that town3d/inverloch-ullathornes.mjs lays.

The bush track to Ayr Creek starts where it does in life as well, and comes over the road in the gap between the two islands. Running it again changes nothing.

Across the road from Headland Way it's bush, with one house in it. So this plants the town's own low-poly trees behind the front of it (what you see from the road is in the module), and puts right the one of
the made-up houses there that's a real one: the house behind the hedge is brick, one storey, under a pale metal roof. The other nine stay in the list, so nothing after them changes, and the module leaves them out. The
concrete painted on the ground for their drives (town3d/inverloch-surface, blue) goes back to grass, and with --ground so does the asphalt (green) round the ring where it was, past the new kerbs.
"""
import base64, hashlib, json, math, re, struct, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]; TOWN = ROOT / "town3d/town.json"; APP = ROOT / "app.html"
MIDDLE, R, WIDE = (-1874.0, -570.4), 7.1, 5.6
# round the ring, in degrees clockwise from its south side (the way the traffic goes): where the lanes join it and leave it, and points between them
ON = {"south in": 30, "west out": 55, "west in": 115, "north out": 150, "north in": 235, "south out": 310}
ROUND = sorted({0, 15, 42, 70, 85, 100, 132, 167, 185, 202, 218, 250, 265, 280, 295, 325, 343, 360, *ON.values()})
at = lambda deg: (round(MIDDLE[0] - R * math.sin(math.radians(deg)), 1), round(MIDDLE[1] + R * math.cos(math.radians(deg)), 1))
# where each street's two lanes part, on the line the street had
NORTH, SOUTH, WEST = (-1869.3, -598.0), (-1876.4, -541.0), (-1960.1, -579.7)
# (each the way its traffic goes)
LANES = {
    "north in": [NORTH, (-1868.5, -592), (-1868.1, -585), (-1868.0, -580), at(ON["north in"])],
    "north out": [at(ON["north out"]), (-1876.2, -581), (-1873.6, -586.5), (-1871.4, -592.5), NORTH],
    "south in": [SOUTH, (-1877.3, -547), (-1877.3, -552.5), (-1877.9, -558.2), at(ON["south in"])],
    "south out": [at(ON["south out"]), (-1870.6, -560), (-1872.2, -553.5), (-1874.2, -547), SOUTH],
    "west in": [WEST, (-1956.0, -581.9), (-1951, -582.8), (-1945, -582.9), (-1911, -578.5), (-1894, -576.3), (-1888, -575.6), (-1884, -575.3), at(ON["west in"])],
    "west out": [at(ON["west out"]), (-1884.5, -567.9), (-1890, -568.9), (-1894, -569.6), (-1911, -571.8), (-1945, -576.2), (-1951.5, -577), (-1956.0, -577.9), WEST],
}
WIDTH = {"north": 75, "south": 75, "west": 55}
# the west end of the bush track, from under the trees to the kerb by the light pole (tools/inverloch/ayr_track.py lays the rest of it). Then over the road through the gap between the islands, and a bit of concrete to the footpath
TRACK = [(-1847.9, -551.6), (-1856.0, -553.6), (-1866.0, -553.6), (-1869.9, -554.3)]
OVER = [(-1869.9, -554.3), (-1875.1, -555.2), (-1879.6, -556.0), (-1883.9, -556.5)]

# the house behind the hedge, as the list has it: where, then storeys, walls (8: brick) and roof (1: pale metal)
HOUSE = (-1838.0, -607.0), {6: 1, 8: 8, 9: 1}
# the trees: x, z, which (0: low and spreading, 1: a gum), how high. And where the round bright green ones the list had scattered there turn into the first
TREES = [
    (-1839.75, -642, 0, 5), (-1838.75, -654.5, 1, 7.9), (-1832.75, -692.5, 0, 6.3), (-1837.5, -677, 1, 7.5), (-1833.25, -652, 0, 6.2), (-1845.5, -635.75, 0, 6.1), (-1821.5, -688, 0, 5.1),
    (-1825.5, -693.25, 1, 8.4), (-1834.5, -644.5, 0, 5.5), (-1833.25, -685.75, 0, 5.2), (-1845.75, -629.5, 0, 6), (-1838.25, -649.25, 0, 6.4), (-1837.25, -662.25, 0, 5.5),
    (-1816, -688.5, 1, 8.4), (-1838.5, -683.75, 1, 7.9), (-1819, -692.75, 0, 5.1), (-1846.5, -621.25, 1, 7.6), (-1813, -693.5, 1, 8.5), (-1838, -691.75, 0, 6.2), (-1838.75, -671.75, 1, 7.6),
    (-1828.5, -688.25, 1, 7.8), (-1834.75, -657.25, 0, 6.2), (-1842.75, -647.5, 0, 5.7), (-1840.25, -667, 0, 5.2), (-1841, -659, 0, 5.3), (-1841.5, -560.75, 0, 5.7), (-1837.5, -558.75, 1, 8.8),
    (-1848.25, -559, 0, 5.8), (-1845.5, -563, 0, 5.9), (-1850.25, -563, 0, 5.1), (-1844, -557, 0, 6), (-1792, -659.5, 1, 10.1), (-1813, -650.5, 0, 6.2), (-1810.75, -656, 1, 9.3),
    (-1826.75, -658.75, 0, 5.4), (-1825, -653, 1, 9.7), (-1816.75, -655.75, 1, 11.9), (-1797.5, -644, 1, 10.4), (-1814.5, -644.25, 0, 5.7), (-1815.75, -663.5, 1, 11.3),
    (-1827, -646.25, 0, 5.5), (-1801.5, -659.75, 0, 6.1), (-1819.25, -651, 0, 5.8), (-1800.25, -650.25, 1, 9.3), (-1806.75, -651, 0, 5.2), (-1792.25, -651, 0, 6.1), (-1822.25, -664, 0, 5.3),
    (-1820.5, -644.75, 0, 5.9), (-1831.25, -661.5, 1, 10.8), (-1806.25, -664.25, 0, 5.2), (-1807.75, -641.25, 0, 5.7), (-1787.75, -664, 1, 10.6), (-1788, -654.5, 0, 5.9),
    (-1796.25, -654.5, 0, 6.3), (-1798, -664.5, 0, 5.6), (-1803.75, -645.5, 1, 10.2), (-1810.5, -661.25, 1, 11.8), (-1821, -658.75, 1, 12.3), (-1837, -596.25, 0, 3.7), (-1843, -596.75, 0, 3.9),
    (-1826.75, -592.25, 0, 4.1), (-1821, -591.75, 0, 3.6), (-1832.5, -594.5, 0, 4.1), (-1849, -598.25, 0, 4.1)
]
BUSH = (-1862, -1800, -700, -556)
CHANGED = {(-1888.0, -589.0): (0, 5.2)}       # (and the one in the garden on the north-west corner, which is a small dark one)
# the drives somebody built from garages on Headland Way, number 53's, number 51's and the one on the corner of Oceanic Drive: lines across each from the paving to the street, in centimetres
DRIVES = [[[-191058, -58593, -191485, -58647], [-191042, -58230, -191560, -58300], [-191010, -58117, -191625, -58196]], [[-191722, -56551, -191106, -56473], [-191690, -56880, -191070, -56800], [-191710, -56990, -190993, -56898]],
          [[-194807, -59050, -194900, -59470], [-195490, -58955, -195505, -59336], [-195586, -58960, -195620, -59359]]]; PLAN = ROOT / "town3d/inverloch-driveways.json"
# the ends of the lines people walk along (town3d/inverloch-walks.json, by their joins): they stop at the kerb. The bit of concrete across from the bush track, and the way over Headland Way
WALKS = {(621, 593): (0, [(-1881.4, -556.2), (-1883.9, -556.5)]), (601, 570): (0, [(-1945.7, -586.4), (-1945.5, -587.3), (-1946.3, -589.0)])}
# where there's no concrete: the ground across the road, from the middle of the street
GRASS = [[(-1868.5, -590), (-1855.5, -699), (-1812, -696), (-1812, -575), (-1796, -575), (-1796, -549), (-1866, -549), (-1874, -558), (-1870, -570)],
         [(-1920, -573), (-1889, -567), (-1880, -565), (-1880, -555), (-1889, -555.3), (-1910, -557), (-1920, -557)]]       # (and on the south-west corner, where one ran through the garden)
# and where the old streets' asphalt goes: round the ring, up to the kerbs as they are now
ROUND_IT = [(-1905, -600), (-1858, -600), (-1858, -535), (-1905, -535)]


def repaint(rings, change, what):
    """the ground's pictures inside these rings: red is grass, green asphalt and blue concrete, each 128 at its edge and 80 more for every metre in. (Red's lowest bit says it's drawn: it stays)"""
    folder = ROOT / "town3d/inverloch-surface"; size = json.loads((folder / "index.json").read_text())["block"]; n = 0
    for ring in rings:
        xs, zs = [p[0] for p in ring], [p[1] for p in ring]
        for r in range(math.floor(min(zs) / size), math.floor(max(zs) / size) + 1):
            for c in range(math.floor(min(xs) / size), math.floor(max(xs) / size) + 1):
                f = folder / f"{r}_{c}.webp"
                if not f.exists(): continue
                a = np.array(Image.open(f).convert("RGB")); res = a.shape[0]; m = size / res; mask = np.zeros((res, res), np.uint8); cv2.fillPoly(mask, [np.array([[(x / size - c) * res, (z / size - r) * res] for x, z in ring]).round().astype(np.int32)], 1)
                g, b = change(a[:, :, 1].astype(int), a[:, :, 2].astype(int), c * size, r * size, m); new = np.dstack([np.clip(256 - g - b, 0, 254) | 1, g & 254, b]).astype(np.uint8); new = np.where((mask > 0)[:, :, None] & ((g != a[:, :, 1]) | (b != a[:, :, 2]))[:, :, None] & (a[:, :, :1] & 1 > 0), new, a)
                k = int((new != a).any(2).sum()); n += k * m * m
                if k and "--write" in sys.argv: Image.fromarray(new).save(f, lossless=True, quality=100, method=6)
    print(round(n), "m2 painted from", what)
    if n and "--write" in sys.argv:          # (the pictures are asked for by the index's `made`, and it by its own version, as under_streets.py has them)
        f = folder / "index.json"; index = json.loads(f.read_text()); index["made"] = index["under"] = hashlib.sha256(b"".join((folder / f"{t}.webp").read_bytes() for t in index["tiles"])).hexdigest()[:12]; f.write_text(json.dumps(index, separators=(",", ":")))
        v = hashlib.sha256(f.read_bytes()).hexdigest()[:8]; app, k = re.subn(r"inverloch-surface/index\.json\?v=[0-9a-f]+", f"inverloch-surface/index.json?v={v}", APP.read_text(encoding="utf8")); APP.write_text(app, encoding="utf8"); print("inverloch-surface/index.json", v, k, "place(s) in app.html")


def grass(): repaint(GRASS, lambda g, b, x, z, m: (g, b * 0), "concrete to grass")


def swap(path, change):
    """a plan of the page's, changed and written back with its version in app.html"""
    name = path.name; text = path.read_text(); plan = json.loads(text); change(plan); new = json.dumps(plan, separators=(",", ":")); app = APP.read_text(encoding="utf8")
    v = hashlib.sha256(new.encode()).hexdigest()[:8]; app, n = re.subn(rf"{re.escape(name)}\?v=[0-9a-f]{{8}}", f"{name}?v={v}", app); print(name, v, "changed" if new != text else "as it was", n, "place(s) in app.html")
    if "--write" in sys.argv: path.write_text(new); APP.write_text(app, encoding="utf8")


def drives(plan):
    """out to the kerbs as they are now, and no further"""
    for d in DRIVES: q = next(q for q in plan["join"] if q[2][0] == d[0]); q[1:] = [len(d), d]


def walks(plan, ends=WALKS):
    for q in plan["lines"]:
        if tuple(q[:2]) not in ends: continue
        keep, more = ends[tuple(q[:2])]; p = [(q[2], q[3])]
        for k in range(4, len(q), 2): p.append((p[-1][0] + q[k], p[-1][1] + q[k + 1]))
        p = p[:keep] + [(round(x * 10), round(z * 10)) for x, z in more]; q[2:] = [*p[0], *[v for a, b in zip(p, p[1:]) for v in (b[0] - a[0], b[1] - a[1])]]


def trim():
    """after kerbs.py: no asphalt past the edge of the streets as they are, with their rounded corners"""
    import shapely
    sys.path.insert(0, str(ROOT / "tools/ground/inverloch")); import under_streets
    street = under_streets.shape().buffer(under_streets.INSET)
    def change(g, b, x0, z0, m):
        n = len(g); mask = np.zeros((n, n), np.uint8); box = shapely.box(x0, z0, x0 + n * m, z0 + n * m)
        for q in shapely.get_parts(street.intersection(box.buffer(3))):
            if q.geom_type != "Polygon": continue
            px = lambda r: np.round((np.array(r.coords) - (x0, z0)) / m * 16 - 8).astype(np.int32); one = np.zeros_like(mask); cv2.fillPoly(one, [px(q.exterior)] + [px(r) for r in q.interiors], 1, shift=4); mask |= one
        d = np.where(mask, cv2.distanceTransform(mask, cv2.DIST_L2, 5) - .5, .5 - cv2.distanceTransform(1 - mask, cv2.DIST_L2, 5)) * m; most = np.clip(np.round(128 + 80 * d), 0, 254).astype(int); return np.where(g > most + 2, most & 254, g), b
    repaint([ROUND_IT], change, "asphalt to grass")


def save(text, town):
    """town.json as it is now, over what it was, with its counts and its version in app.html"""
    roads, trees = town["roads"], range(town["counts"]["trees"])
    pack = lambda v: json.dumps(v, separators=(",", ":"), ensure_ascii=False); i = text.index('"roads":[[') + 8; j = text.index(']],"', i) + 2; new = text[:i] + pack(roads) + text[j:]; new = re.sub(r'("counts":\{[^}]*"roads":)\d+', rf"\g<1>{len(roads)}", new, count=1); new = re.sub(r'("counts":\{[^}]*"trees":)\d+', rf"\g<1>{len(trees)}", new, count=1)
    for k in ("houses", "trees"): new = re.sub(rf'("{k}":")[^"]*(")', rf"\g<1>{town[k]}\g<2>", new, count=1)
    assert json.loads(new) == town
    TOWN.write_text(new, encoding="utf8"); v = hashlib.sha256(TOWN.read_bytes()).hexdigest()[:8]; app = APP.read_text(encoding="utf8"); old = re.search(r'pre: \["town\.json\?v=([0-9a-f]{8})", "height\.png\?v=[0-9a-f]{8}", "ground\.webp', app)[1]; app, n = re.subn(rf"((?<![\w/-])town\.json\?v=){old}", rf"\g<1>{v}", app); APP.write_text(app, encoding="utf8"); print("town.json", v, n, "place(s) in app.html")


def main():
    text = TOWN.read_text(encoding="utf8"); town = json.loads(text); names = town["names"]; roads = town["roads"]; flat = lambda line: [round(v * 10) for p in line for v in p]; before = len(roads)
    street = lambda r, n: r[4] >= 0 and names[r[4]] == n; near = lambda r, p, d=.6: any(math.hypot(r[5][i] / 10 - p[0], r[5][i + 1] / 10 - p[1]) < d for i in (0, len(r[5]) - 2))
    U, H = names.index("Ullathornes Road"), names.index("Headland Way")
    ring = next(r for r in roads if r[2] & 2 and all(math.hypot(r[5][i] / 10 - MIDDLE[0], r[5][i + 1] / 10 - MIDDLE[1]) < 12 for i in range(0, len(r[5]), 2))); ring[3] = round(WIDE * 10); ring[5] = flat([at(d) for d in ROUND])
    # the streets themselves stop where their lanes part
    for end, start in ((NORTH, (-1767.4, -1356.8)), (SOUTH, (-1937.8, -72.7))):
        r = next(r for r in roads if r[4] == U and not r[2] and near(r, start)); first = math.hypot(r[5][0] / 10 - start[0], r[5][1] / 10 - start[1]) < .6; r[5][-2 if first else 0 : None if first else 2] = flat([end])
    # and the lanes: Headland Way's own line becomes the one coming in
    was = [r for r in roads if r[4] in (U, H) and (r[2] == 4 or r[4] == H and near(r, WEST) and near(r, (-1882.0, -569.9)))]; new = [[2 if n[0] in "ns" else 3, 0, 4, WIDTH[n.split()[0]], U if n[0] in "ns" else H, flat(line)] for n, line in LANES.items()]
    if len(was) == 1: i = roads.index(was[0]); roads[i] = new[4]; roads += new[:4] + new[5:]
    else:
        assert len(was) == 6, len(was)
        for n in new: r = next(r for r in was if r[4] == n[4] and (r[5][:2] == n[5][:2] or r[5][-2:] == n[5][-2:]) and (r[5][0] < r[5][-2]) == (n[5][0] < n[5][-2]) and (r[5][1] < r[5][-1]) == (n[5][1] < n[5][-1])); r[:] = n
    path = next(r for r in roads if r[0] == 7 and (near(r, OVER[-1], 1.2) or near(r, TRACK[-1], 1.2)) and near(r, (-1376.7, -502.2))); link = [7, 3, 0, 18, -1, flat(OVER)]
    if link not in roads: roads.append(link)
    k = next((i for i in range(0, len(path[5]), 2) if path[5][i:i + 2] == flat(TRACK[:1])), None)
    if k is not None: path[5][k:] = flat(TRACK)
    houses = list(struct.iter_unpack("<10h", base64.b64decode(town["houses"]))); k = next(i for i, h in enumerate(houses) if (h[0] / 4, h[1] / 4) == HOUSE[0]); houses[k] = tuple(HOUSE[1].get(i, v) for i, v in enumerate(houses[k])); town["houses"] = base64.b64encode(b"".join(struct.pack("<10h", *h) for h in houses)).decode()
    trees = list(struct.iter_unpack("<3h", base64.b64decode(town["trees"]))); mine = [(round(x * 4), round(z * 4), kind << 8 | round(high * 10)) for x, z, kind, high in TREES]; there = lambda t: BUSH[0] < t[0] / 4 < BUSH[1] and BUSH[2] < t[1] / 4 < BUSH[3]
    if mine[0] not in trees: trees += mine
    trees = [(x, z, CHANGED[x / 4, z / 4][0] << 8 | round(CHANGED[x / 4, z / 4][1] * 10)) if (x / 4, z / 4) in CHANGED else (x, z, v & 255) if there((x, z)) and v >> 8 == 2 else (x, z, v) for x, z, v in trees]; town["trees"] = base64.b64encode(b"".join(struct.pack("<3h", *t) for t in trees)).decode()
    town["counts"]["roads"] = len(roads); town["counts"]["trees"] = len(trees); print(before, "ways in the list before,", len(roads), "now;", len(trees), "trees")
    if "--write" in sys.argv: save(text, town)
    return town


if __name__ == "__main__":
    if "--ground" in sys.argv: trim()
    else: main(); grass(); swap(PLAN, drives); swap(ROOT / "town3d/inverloch-walks.json", walks)
