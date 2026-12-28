#!/usr/bin/env python3
"""The homes in the village off Ullathornes Road (Julia, Belinda and Nadia Streets) where they are, in town3d/town.json, with their drives in town3d/inverloch-driveways.json.

    pip install numpy shapely
    python3 tools/inverloch/village_homes.py [--write]

The town's list of buildings is older than the village: it had seven of what stood on the land before it was built, one of them on nobody's block, and a dozen of its 45 or so
homes, so three streets ran past empty lawn (26 December 2026). Each home here was measured off the satellite picture of the area, looked at beside the town's own streets, which agree with
it to 30 cm: [x, z of its middle, metres along its front, metres deep (both as the roof has them), which way its front faces, the roof (0 hipped, 1 gabled), walls and roof colours as in
town.json, its drive (metres along the front from the middle, to the right as you look out of the door, and how wide) or None]. Two under one roof are one home here. Where the drive meets
the house, and what colour the walls are, are guesses: a picture from the air doesn't show either.

The old ones are used again for new homes, and the rest go on the end, so nothing else in the list changes its number. Running it again changes nothing.
"""
import base64, hashlib, json, math, re, sys
from pathlib import Path

import numpy as np
from shapely.geometry import LineString, Point, Polygon

ROOT = Path(__file__).resolve().parents[2]; TOWN = ROOT / "town3d/town.json"; DRIVES = ROOT / "town3d/inverloch-driveways.json"; KERBS = ROOT / "town3d/inverloch-kerbs-plan.json"; APP = ROOT / "app.html"
S, N, E, W = 352.4, 172.4, 82.4, 262.4   # the front faces south, north, east, west, square to the village's streets
WHITE, PALE, MID, DARK, RED, SAGE, BLUE, CLAY, FAWN = 0, 1, 2, 3, 5, 6, 7, 8, 9          # roofs
HOMES = [
    # north of Julia Street, west to east
    [-1829.5, -535.3, 23.5, 10.5, S, 0, 0, RED, (-2, 5)], [-1811, -533.2, 12.5, 11.5, S, 0, 1, SAGE, (3.2, 3)], [-1783.4, -529.2, 13, 11, S, 0, 0, RED, (4.6, 3)],
    [-1797.2, -530.9, 12.8, 11, S, 0, 2, RED, (4, 3.2)], [-1768.7, -528.6, 13, 11, S, 0, 11, WHITE, (3.4, 3.6)], [-1755.6, -526.2, 13, 10.5, S, 0, 11, WHITE, (4, 3.4)], [-1742, -524.5, 12.4, 10.5, S, 0, 2, MID, (3.8, 3.2)], [-1727.3, -522.9, 13, 10.8, S, 0, 0, DARK, (3.8, 3.2)], [-1714.1, -521.4, 12.6, 10.6, S, 0, 0, DARK, (3.8, 3.4)], [-1700.1, -520, 12.8, 10.6, S, 0, 1, MID, (3.9, 3.4)],
    [-1678.4, -515.2, 13, 10.5, 333.4, 0, 2, MID, (-3.6, 3.6)],
    # outside the corner of Julia Street, and between it, Nadia Street and Belinda Street
    [-1857.6, -519.4, 21.5, 13, E, 0, 1, MID, None], [-1858.4, -501.8, 12, 12.4, E, 0, 0, WHITE, None],
    [-1834.3, -515.9, 12.6, 12, N, 0, 0, SAGE, (-3.6, 3.6)], [-1816.8, -513.2, 21, 13.5, N, 0, 2, MID, (0, 6)], [-1798.2, -511.2, 12.6, 11, N, 0, 0, SAGE, (3.4, 3.2)],
    [-1836.3, -503.2, 9.6, 13.6, W, 0, 1, BLUE, (-3, 3)], [-1799.3, -498.8, 11, 13, E, 0, 0, SAGE, (0, 3.2)],
    [-1837.4, -492.3, 13, 10.4, S, 0, 0, RED, (4, 3.6)], [-1820.2, -489.4, 21.4, 13.4, S, 0, 0, SAGE, (0, 5.6)], [-1802.2, -486.7, 12, 10.4, S, 0, 2, SAGE, (-4.2, 3)],
    # between Nadia Street, Julia Street and Belinda Street
    [-1770, -507.4, 14.6, 9.2, N, 0, 2, MID, None], [-1769.8, -490.1, 21.6, 14.2, W, 0, 0, PALE, None], [-1754.5, -503.5, 10.4, 8, N, 1, 2, MID, (0, 6)],
    [-1734.6, -504.4, 23.6, 11.8, N, 0, 11, WHITE, (0, 6.2)], [-1707.7, -500.6, 23.2, 10.8, N, 0, 1, MID, (0, 6)],
    [-1750, -485.8, 21.4, 13.2, S, 0, 0, DARK, (-.6, 5)], [-1730.6, -486.6, 10, 13, 14, 0, 0, SAGE, (3.6, 3)], [-1709.2, -487, 23.6, 12.8, S, 0, 1, DARK, (-1.6, 5)],
    # south of Belinda Street, to the lane
    [-1866.2, -466, 12, 13.4, E, 0, 1, DARK, None], [-1844.9, -462, 20.6, 12.6, W, 0, 9, 4, None], [-1830.5, -467.9, 11.4, 13.4, N, 0, 0, BLUE, (-3.4, 3)], [-1811.8, -466.6, 23.6, 12.4, N, 0, 1, CLAY, (0, 6.2)],
    [-1829.2, -451.2, 21, 13, S, 0, 0, DARK, (-.6, 3.2)], [-1808, -448.4, 18, 14.4, E, 0, 9, DARK, None],
    # between Belinda Street and Nadia Street
    [-1780.1, -463.4, 12.8, 12.4, N, 0, 1, FAWN, (-4.4, 3.2)], [-1761.1, -462.1, 23.8, 12.4, N, 0, 11, WHITE, (-.8, 6)], [-1740.9, -461.3, 11.9, 10.8, 194.7, 0, 2, DARK, (-3.6, 3)], [-1723.4, -464.4, 20.4, 12.4, 199, 0, 0, PALE, (0, 6)],
    [-1705.1, -460, 24.6, 11.2, E, 0, 1, DARK, (0, 6)], [-1783, -450.8, 13.2, 10.6, S, 0, 11, WHITE, (4.4, 3.2)], [-1726.2, -444.2, 21.4, 12.8, S, 0, 0, DARK, (-1.2, 4.6)], [-1708.4, -440.9, 12.4, 11.4, S, 0, 0, SAGE, (-4.3, 3)],
    # east of Julia Street and Nadia Street
    [-1679.1, -498.8, 12.8, 11.8, W, 0, 11, WHITE, (4.2, 3)], [-1680.6, -485.6, 12.4, 12.2, W, 0, 2, MID, None], [-1682.3, -472.3, 13.2, 11.4, W, 0, 0, SAGE, (-4.4, 3)], [-1684.4, -458.6, 12.8, 11.8, W, 0, 1, DARK, (4, 3.2)],
    [-1686.1, -445.9, 12.2, 11.4, W, 0, 0, SAGE, (-3.8, 3)], [-1686.5, -431.2, 13, 13.4, W, 0, 2, MID, (4.6, 3)],
]
# what stood there before; and four of the village's own that were 2 or 3 m out, one of them into the corner of Nadia Street: [number in the list, x, z]
OLD = [[1863, -1725, -454], [1867, -1768.75, -492], [1868, -1755.75, -494.5], [1869, -1809.5, -497.25], [1895, -1742.75, -491.5], [1896, -1828, -459.25], [2086, -1824.25, -502.25], [6074, -1785, -450.25], [6117, -1798.25, -531.5], [6124, -1771.5, -528.75], [6254, -1730, -523.25]]
EAVES = .9                                 # the roof is this much wider than the walls, all told
ROOM = 1.3                                 # no wall is nearer a street than this: the town draws these streets a metre wider than they are, and some homes are right on them. (The wall that's too near comes in; the rest stay)
CONCRETE = [118, 111, 97]; VERANDAH = 1.9   # (metres out from the front: the model draws one by the house's number)


def dice(n):
    """The model's own random numbers for a house, by where it is in the list (Pe in its code)."""
    t = n * 10 * 7919 + 17 & 0xffffffff
    def u():
        nonlocal t
        t = t + 1831565813 & 0xffffffff; e = t; e = (e ^ e >> 15) * (e | 1) & 0xffffffff; e ^= e + ((e ^ e >> 7) * (e | 61) & 0xffffffff) & 0xffffffff; return ((e ^ e >> 14) & 0xffffffff) / 4294967296
    return u


def porch(n, w, d, roof):
    """Whether the model gives house `n` a verandah."""
    u = dice(n)
    if roof == 2: u()
    u(); c = max(2, int(w / 3.2)); door = int(u() * c)
    for i in range(c - (0 <= door < c)): u()
    for _ in range(max(1, int(w / 3.8)) + 2 * max(1, int(d / 4.2))): u()
    return u() < .36


def main():
    text = TOWN.read_text(encoding="utf8"); town = json.loads(text); H = np.frombuffer(base64.b64decode(town["houses"]), np.int16).reshape(-1, 10).copy(); first = 6308
    streets = [(LineString([(r[5][i] / 10, r[5][i + 1] / 10) for i in range(0, len(r[5]), 2)]), r[3] / 20, r[0]) for r in town["roads"] if r[0] <= 4 and len(r[5]) >= 4 and -1900 < r[5][0] / 10 < -1650 and -560 < r[5][1] / 10 < -400]
    edge = lambda x, z: min(l.distance(Point(x, z)) - w for l, w, _ in streets)
    for n, x, z in OLD: assert len(H) > first or (H[n, 0] / 4, H[n, 1] / 4) == (x, z), f"number {n} in the list isn't the one it was"
    H = H[:first]; built = []; cut = []
    for x, z, w, d, turn, roof, wall, tile, drive in HOMES:
        a = math.radians(turn); u, v = (math.cos(a), -math.sin(a)), (math.sin(a), math.cos(a)); w, d = w - EAVES, d - EAVES
        for p, q in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            side = [(x + u[0] * (p * w / 2 + (1 - abs(p)) * s * w / 2) + v[0] * (q * d / 2 + (1 - abs(q)) * s * d / 2), z + u[1] * (p * w / 2 + (1 - abs(p)) * s * w / 2) + v[1] * (q * d / 2 + (1 - abs(q)) * s * d / 2)) for s in (-1, -.5, 0, .5, 1)]
            by = ROOM - min(edge(*s) for s in side)
            if by <= 0: continue
            assert by < 2.6, f"the home at {x}, {z} would lose {by:.1f} m"; x -= (u[0] * p + v[0] * q) * by / 2; z -= (u[1] * p + v[1] * q) * by / 2; w -= abs(p) * by; d -= abs(q) * by; cut += [round(by, 1)] * (by > .05)
        w, d = round(w, 1), round(d, 1)  # (as the list has them: the model counts windows by them, and throws its dice for each)
        at = lambda p, q, x=x, z=z, u=u, v=v: (x + u[0] * p + v[0] * q, z + u[1] * p + v[1] * q)
        built.append(dict(x=x, z=z, w=w, d=d, turn=turn, roof=roof, wall=wall, tile=tile, drive=drive, at=at, clear=min(edge(*at(p, d / 2 + VERANDAH)) for p in np.linspace(-w / 2, w / 2, 9)), wide=Polygon([at(-w / 2, -d / 2), at(w / 2, -d / 2), at(w / 2, d / 2), at(-w / 2, d / 2)])))
    for i, a in enumerate(built):
        near = min(edge(*q) for q in a["wide"].exterior.segmentize(1).coords); assert near > ROOM - .3, f"home {i} is {near:.1f} m from the street"
        for j in range(i): assert a["wide"].distance(built[j]["wide"]) > .3, f"{i} and {j} touch"
        for n, h in enumerate(H):
            if n in {o[0] for o in OLD} or abs(h[0] / 4 - a["x"]) > 40 or abs(h[1] / 4 - a["z"]) > 40: continue
            t = math.radians(h[4] / 10); c, s = math.cos(t), math.sin(t); q = Polygon([(h[0] / 4 + p * c * h[2] / 20 + r * s * h[3] / 20, h[1] / 4 - p * s * h[2] / 20 + r * c * h[3] / 20) for p, r in ((-1, -1), (1, -1), (1, 1), (-1, 1))]); assert a["wide"].distance(q) > .05, f"home {i} is on number {n}"
    # a number for each. The ones with no room for a verandah in front get a number the model doesn't draw one for
    numbers = [n for n, _, _ in OLD] + list(range(first, first + len(built) - len(OLD))); given = {}
    for i in sorted(range(len(built)), key=lambda i: built[i]["clear"]):
        b = built[i]; n = next(n for n in numbers if n not in given.values() and (b["clear"] > .5 or not porch(n, b["w"], b["d"], b["roof"]))); given[i] = n
    H = np.vstack([H, np.zeros((len(built) - len(OLD), 10), np.int16)])
    for i, n in given.items(): b = built[i]; H[n] = [round(b["x"] * 4), round(b["z"] * 4), round(b["w"] * 10), round(b["d"] * 10), round(b["turn"] * 10), 0, 1, b["roof"], b["wall"], b["tile"]]
    # the drives: from just under the front to the street
    drives, quads = [], []
    for b in built:
        if not b["drive"]: continue
        p, w = b["drive"]; L, R = p - w / 2, p + w / 2; far = {}
        for s in (L, R):
            q = b["d"] / 2
            while edge(*b["at"](s, q)) > 0 and q < 40: q += .05
            assert q < b["d"] / 2 + 12, "a drive that never gets to the street"; far[s] = q
        A = [b["at"](L, b["d"] / 2 - .1), b["at"](R, b["d"] / 2 - .1)]; B = [b["at"](L - .45, far[L]), b["at"](R + .45, far[R])]; quads.append(Polygon([*A, *B[::-1]])); drives.append([CONCRETE, 3, [round(v * 100) for q in A for v in q], [round(v * 100) for q in B for v in q]])
    for i, q in enumerate(quads):
        for j in range(i): assert not q.intersects(quads[j]), "two drives cross"
    # the trees that were on their spots, for the app to leave out
    trees = np.frombuffer(base64.b64decode(town["trees"]), np.int16).reshape(-1, 3) / 4; away = [(round(-38.637 - z / 111008.5, 8), round(145.73 + x / 87072, 8)) for x, z, _ in trees if -1900 < x < -1650 and -560 < z < -400 and (min(b["wide"].distance(Point(x, z)) for b in built) < 1 or min(q.distance(Point(x, z)) for q in quads) < .6)]
    packed = base64.b64encode(H.astype(np.int16).tobytes()).decode(); new = re.sub(r'"houses":"[A-Za-z0-9+/=]*"', lambda _: f'"houses":"{packed}"', text, count=1); new = re.sub(r'("counts":\{"houses":)\d+', rf"\g<1>{len(H)}", new, count=1)
    plan = json.loads(DRIVES.read_text(encoding="utf8")); plan["village"] = drives
    print("walls brought in, metres:", cut); print(len(built), "homes,", len(drives), "drives,", sum(porch(given[i], built[i]["w"], built[i]["d"], built[i]["roof"]) for i in given), "with a verandah,", len(away), "trees out of the way; nearest wall to a street", round(min(min(edge(*q) for q in b["wide"].exterior.segmentize(1).coords) for b in built), 2), "m")
    if "--write" not in sys.argv: return
    TOWN.write_text(new, encoding="utf8"); DRIVES.write_text(json.dumps(plan, separators=(",", ":")), encoding="utf8"); app = APP.read_text(encoding="utf8")
    for f, name in ((TOWN, r"(?<![\w/-])town\.json"), (DRIVES, r"inverloch-driveways\.json")):
        v = hashlib.sha256(f.read_bytes()).hexdigest()[:8]; was = re.search(r'pre: \["town\.json\?v=([0-9a-f]{8})", "height\.png\?v=[0-9a-f]{8}", "ground\.webp', app)[1] if f == TOWN else r"[0-9a-f]{8}"; app, k = re.subn(rf"({name}\?v=){was}", rf"\g<1>{v}", app); print(f.name, v, k, "place(s) in app.html")
    line = "    if (inv) for (const [lat, lon] of " + json.dumps([list(q) for q in away]) + ") clearLatLon.push({ lat, lon, r: 0.16 }); // the village off Ullathornes Road (tools/inverloch/village_homes.py)\n"; app = re.sub(r"    if \(inv\) for \(const \[lat, lon\] of [^\n]*// the village off Ullathornes Road[^\n]*\n", "", app); i = app.index("\n", app.index("// the homes for sale")) + 1; app = app[:i] + line + app[i:]
    # (the kerbs' plan says which town.json its streets came from. They haven't moved)
    v = hashlib.sha256(TOWN.read_bytes()).hexdigest()[:8]; KERBS.write_text(re.sub(r'"town":"\w+"', f'"town":"{v}"', KERBS.read_text(encoding="utf8"), count=1), encoding="utf8")
    app = re.sub(r"(inverloch-kerbs-plan\.json\?v=)\w+", lambda q: q[1] + hashlib.sha256(KERBS.read_bytes()).hexdigest()[:8], app); APP.write_text(app, encoding="utf8")


if __name__ == "__main__": main()
