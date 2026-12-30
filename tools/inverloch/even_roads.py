#!/usr/bin/env python3
"""Ramsey Boulevard without the humps (town3d/height.png).

Ash, 28 December 2026, with a picture from the corner of St Kilda Street looking up to the Esplanade Hotel: "This road is a bit hilly. In the real world it isn't this hilly". And that night, with two from the
other side of Pensioners Point, under the bank: "This road in the real world is almost flat".

    pip install numpy pillow zopfli
    python3 tools/inverloch/even_roads.py            # puts the heights in even-roads.json into height.png. Running it again changes nothing

The land's heights are 10 m apart (20 m on Medium and Low) and off a survey that's out by 20 to 40 cm along here, and the model draws them half as high again. So the road went up and down by as much
as 12 in 100 every 20 m, and leant up to 27 in 100 towards the beach, because the spots each side of it are on the bank and down on the lawn. The survey, smoothed, has it at 3 in 100 at most.

What it's set to: the survey's own slopes at their true size, on the town's trend (which is half as high again, or the road would part from the land round it), level from side to side, and as high as
it was at both ends (Pensioners Point and the hotel's corner), to meet what's there. The first bit of Scarborough Street, Hillside Avenue and St Kilda Street goes with it, so they
still meet it. The heights are the least that spots can move for that, by least squares, on High's ground and on Medium's together. To work them out again (from height.png as it was before, or
it's evened twice over), or to do another road, with a line of its own in ROADS (0 is the first of them):

    git show 4a0607b:town3d/height.png > /tmp/was.png && pip install rasterio && python3 tools/inverloch/even_roads.py --solve /tmp/was.png 0
    git show 43b6feb:town3d/height.png > /tmp/was.png && python3 tools/inverloch/even_roads.py --solve /tmp/was.png 1
    git show e0f1f86:town3d/height.png > /tmp/was.png && python3 tools/inverloch/even_roads.py --solve /tmp/was.png 2

If height.png's ever put back to an older one, run this after yacht_club.py and club_land.py. Its test is tools/test-inverloch-even-roads.mjs.
"""
import hashlib, io, json, math, os, re, struct, subprocess, sys, tempfile, zlib

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", ".."); F = os.path.join(ROOT, "town3d", "height.png"); DATA = os.path.join(HERE, "even-roads.json")
OFFSET, SCALE, TALL = 20, 500, 1.5                        # height.png: metres = (red * 256 + green) / 500 - 20; the model draws them half as high again
# each road: its pieces in town.json, end to end (back: each from its last point to its first), how far along it starts and stops being evened, and over how many metres. (long: only so much of it, end: and its
# last so many metres ease back to the land as it was, for a road that carries on. hold: how tightly
# the land keeps to where it was, and to its neighbours, if it isn't .2 and 1. keep: places it's held tighter: x, z, how far round, how much) look: how far out from its middle the survey's
# read (more than 0 is on the left, going along it). fine: metres, what's smoothed off the survey.
# land: True where the land's own heights are smoothed along the road instead of the survey's, for a street on a steady hill whose only trouble is that it goes up in steps (nothing's downloaded, and no rasterio)
# sides, the streets off it: which piece, whether it's drawn towards the road, how far along the road it joins, and how far up it goes along
ROADS = [
    dict(name="Ramsey Boulevard, Pensioners Point to the hotel", parts=[193, 198, 661], back=True, on=(6, 40), off=(446, 50), look=(-3, -1.5, 0, 1.5, 3), fine=15,
         sides=[dict(name="Scarborough Street", part=47, back=False, at=400, far=70), dict(name="Hillside Avenue", part=122, back=True, at=144, far=38), dict(name="St Kilda Street", part=123, back=True, at=263, far=70)]),
    # along the foot of a bank, where a survey with a spot every 5 m has the bank come down over the road: 57 in 100 from side to side. Its level's 1 to 7 m out from the middle, on the sea side, where the road's shelf is
    # (and 100 m into Surf Parade: there was a dip 1 to 2 m deep where the one becomes the other. What's kept is the land under 1 Miller Terrace, whose floor goes by it)
    dict(name="Ramsey Boulevard, west of Pensioners Point", parts=[480, 861], back=False, on=(10, 60), off=(870, 80), hold=(.005, .02), keep=[(-415.5, 146.2, 18, .3)], long=960, end=60, look=(-7, -5.5, -4, -2.5, -1), fine=30,
         sides=[dict(name="Miller Terrace", part=246, back=False, at=108, far=25), dict(name="the car park's lane", part=482, back=False, at=374, far=40), dict(name="Abbott Street", part=125, back=False, at=687, far=60)]),
    # up the hill from the bakery to the roundabout by the BP: it went up in steps, 1 in 100 and then 9, so the bike lanes' lines waved (Ash, 30 December 2026, with a picture: "is this line meant to be like this?")
    dict(name="Williams Street, the bakery to the BP", parts=[491, 263], back=True, land=True, on=(2, 22), off=(192, 26), look=(-3, -1.5, 0, 1.5, 3), fine=26, hold=(.08, .4),
         sides=[dict(name="High Street", part=46, back=False, at=77, far=22)]),
]
WIDE, NARROW = (-6, -4.5, -3, -1.5, 0, 1.5, 3, 4.5, 6), (-3.5, -1.75, 0, 1.75, 3.5)   # how far out from the middle it's looked at: kerb to kerb and a bit
TREND = 60                                                # metres: what counts as the lie of the land


def ease(t): t = min(1, max(0, t)); return t * t * (3 - 2 * t)


def smooth(g, v, by):                                     # (a straight line fitted round each spot, so the ends don't droop)
    out = np.empty_like(v)
    for k in range(len(g)):
        t = g - g[k]; q = np.exp(-.5 * (t / by) ** 2); a, b, c = q.sum(), (q * t).sum(), (q * t * t).sum(); out[k] = (c * (q * v).sum() - b * (q * t * v).sum()) / (a * c - b * b)
    return out


def from_survey(x0, x1, z0, z1, OX, OZ, MX, MZ):
    import rasterio
    tif = os.path.join(tempfile.mkdtemp(), "survey.tif"); box = (OX + x0 / MX, OZ - z1 / MZ, OX + x1 / MX, OZ - z0 / MZ)   # Geoscience Australia's 5 m LiDAR ground (CC BY 4.0), as tools/inverloch/wider/fetch.py has it
    subprocess.run(["curl", "-sS", "--fail", "--retry", "3", "-m", "240", "-o", tif, "-G", "https://services.ga.gov.au/gis/services/DEM_LiDAR_5m_2025/MapServer/WCSServer", *sum((["--data-urlencode", q] for q in (
        "SERVICE=WCS", "VERSION=1.0.0", "REQUEST=GetCoverage", "COVERAGE=1", "CRS=EPSG:4283", "BBOX=" + ",".join(map(str, box)), f"WIDTH={int((x1 - x0) / 2)}", f"HEIGHT={int((z1 - z0) / 2)}", "FORMAT=GeoTIFF")), [])], check=True)
    with rasterio.open(tif) as d: A, inv = d.read(1), ~d.transform

    def survey(x, z):
        c, r = inv * (OX + x / MX, OZ - z / MZ); c -= .5; r -= .5; i, j = min(max(math.floor(c), 0), A.shape[1] - 2), min(max(math.floor(r), 0), A.shape[0] - 2); a, b = c - i, r - j
        return (A[j, i] * (1 - a) + A[j, i + 1] * a) * (1 - b) + (A[j + 1, i] * (1 - a) + A[j + 1, i + 1] * a) * b
    return survey


def solve(was, road):
    town = json.load(open(os.path.join(ROOT, "town3d", "town.json"), encoding="utf8")); meta, roads = town["meta"], town["roads"]; (W, H), (SX, SZ), (OX, OZ), (MX, MZ) = meta["grid"], meta["size"], meta["origin"], meta["metresPerDegree"]
    png = np.asarray(Image.open(was).convert("RGB")).astype(int); Y = ((png[..., 0] * 256 + png[..., 1]) / SCALE - OFFSET) * TALL; CX, CZ = SX / W, SZ / H; X0, Z0 = -SX / 2 + CX / 2, -SZ / 2 + CZ / 2

    def spots(x, z, k):                                   # the three spots that hold up the ground there, and how much of each (k: 1 on High, 2 on Medium)
        u, v = (x - X0) / (CX * k), (z - Z0) / (CZ * k); i, j = math.floor(u), math.floor(v); a, b = u - i, v - j; n = lambda p, q: ((j + q) * k, (i + p) * k)
        return [(n(0, 0), 1 - a - b), (n(1, 0), a), (n(0, 1), b)] if a + b <= 1 else [(n(1, 1), a + b - 1), (n(0, 1), 1 - a), (n(1, 0), 1 - b)]
    high = lambda x, z: sum(Y[q] * w for q, w in spots(x, z, 1))
    line = lambda i, back=False: (lambda p: p[::-1] if back else p)([(roads[i][5][k] / 10, roads[i][5][k + 1] / 10) for k in range(0, len(roads[i][5]), 2)])

    def along(P):                                         # a point a metre, and which way is across
        s = np.concatenate([[0], np.cumsum([math.dist(a, b) for a, b in zip(P, P[1:])])]); g = np.arange(0, s[-1], 1.0); X, Z = np.interp(g, s, [p[0] for p in P]), np.interp(g, s, [p[1] for p in P]); dx, dz = np.gradient(X), np.gradient(Z); d = np.hypot(dx, dz); return g, X, Z, -dz / d, dx / d

    main = [q for n, i in enumerate(road["parts"]) for q in line(i, road["back"])[n > 0:]]; SIDES = road["sides"]; ways = [tuple(q[:road.get("long")] for q in along(main))] + [along(line(s["part"], s["back"])) for s in SIDES]
    x0, x1, z0, z1 = (f(np.concatenate([w[n][:240] if n_ else w[n] for n_, w in enumerate(ways)])) + e for n, f, e in ((1, np.min, -40), (1, np.max, 40), (2, np.min, -40), (2, np.max, 40)))
    if road.get("land"): survey = lambda x, z: high(x, z) / TALL
    else: survey = from_survey(x0, x1, z0, z1, OX, OZ, MX, MZ)

    def aim(way, off, fine=15):                           # where it's going, and a smoothed look at where it is
        g, X, Z, NX, NZ = way; real = np.mean([[survey(X[k] + o * NX[k], Z[k] + o * NZ[k]) for k in range(len(g))] for o in off], axis=0); trend = smooth(g, real, TREND); return TALL * smooth(g, real, fine) if road.get("land") else TALL * trend + smooth(g, real, fine) - trend, smooth(g, np.array([high(x, z) for x, z in zip(X, Z)]), 8)
    g, X, Z, NX, NZ = ways[0]; T, now = aim(ways[0], road["look"], road["fine"]); (a, b), (c, d) = road["on"], road["off"]; T = now + np.array([ease((q - a) / b) * ease((c - q) / d) for q in g]) * (T - now)
    todo = [(g, X, Z, NX, NZ, T, WIDE, np.array([ease((g[-1] - q) / road["end"]) for q in g]) if "end" in road else np.ones(len(g)))]
    for s, w in zip(SIDES, ways[1:]):
        w = [q[:s["far"] + 90] for q in w]; g2 = w[0]; t, n = aim(w, (-2, -1, 0, 1, 2)); t = n + np.array([ease((s["far"] - q) / 30) for q in g2]) * (t - n); t += (np.interp(s["at"], g, T) - t[0]) * np.array([1 - ease(q / 45) for q in g2]); k = g2 <= s["far"]
        todo.append((*(q[k] for q in w), t[k], NARROW, np.array([.8 * ease((q - 3) / 6) for q in g2[k]])))
    rows, ids = [], {}
    for g2, x2, z2, nx, nz, t, off, w in todo:
        for k in range(len(g2)):
            for o in off:
                x, z, e = x2[k] + o * nx[k], z2[k] + o * nz[k], w[k] * (1 if abs(o) < 4.6 else .5)
                for step, much in ((1, 1), (2, 1)): q = spots(x, z, step); rows.append(([(n, v * e * much) for n, v in q], (t[k] - sum(Y[n] * v for n, v in q)) * e * much))
    for r, _ in rows:
        for n, _ in r: ids.setdefault(n, len(ids))
    for n in list(ids):                                   # (and the ring of spots round those, so there's no step)
        for j in (-1, 0, 1):
            for i in (-1, 0, 1): ids.setdefault((n[0] + j, n[1] + i), len(ids))
    M = np.zeros((len(ids),) * 2); B = np.zeros(len(ids))
    for r, b in rows:
        for n, v in r:
            B[ids[n]] += v * b
            for n2, v2 in r: M[ids[n], ids[n2]] += v * v2
    stay, near = road.get("hold", (.2, 1))
    for n, i in ids.items():                              # (each stays near where it was, .2, and moves about as far as the ones next to it, 1)
        M[i, i] += stay + 4 * near
        for q in ((n[0], n[1] + 1), (n[0] + 1, n[1]), (n[0], n[1] - 1), (n[0] - 1, n[1])):
            if q in ids: M[i, ids[q]] -= near
    for x, z, r, pull in road.get("keep", []):            # (and these stay nearer still)
        for n, i in ids.items(): M[i, i] += pull * ease((r - math.dist((x, z), (X0 + n[1] * CX, Z0 + n[0] * CZ))) / 4)
    move = np.linalg.solve(M, B); out = {}
    for n, i in sorted(ids.items()):
        if abs(move[i]) >= .02: out.setdefault(str(n[0]), {})[str(n[1])] = round((Y[n] + move[i]) / TALL, 3)
    print(road["name"] + ":", sum(map(len, out.values())), "spots, moved by", round(move.min(), 2), "to", round(move.max(), 2), "m as drawn"); return out


def pack(png):                                            # (zopfli's is a few KB smaller. Without it, the smallest of zlib's own)
    try: import zopfli.png; packed = io.BytesIO(); Image.fromarray(png).save(packed, "PNG", optimize=True); return zopfli.png.optimize(packed.getvalue())
    except ImportError: pass
    h, w, n = png.shape; P = png.astype(np.int16); L = np.pad(P, ((0, 0), (1, 0), (0, 0)))[:, :-1]; U = np.pad(P, ((1, 0), (0, 0), (0, 0)))[:-1]; C = np.pad(P, ((1, 0), (1, 0), (0, 0)))[:-1, :-1]
    q = L + U - C; a, b, c = abs(q - L), abs(q - U), abs(q - C); PA = np.where((a <= b) & (a <= c), L, np.where(b <= c, U, C)); rows = [((P - F) % 256).astype(np.uint8).reshape(h, -1) for F in (0 * P, L, U, (L + U) // 2, PA)]
    pick = np.argmin([np.minimum(r, 256 - r.astype(int)).sum(axis=1) for r in rows], axis=0); tries = [[k] * h for k in range(5)] + [list(pick)]
    best = min((zlib.compress(b"".join(bytes([k]) + rows[k][j].tobytes() for j, k in enumerate(t)), 9) for t in tries), key=len)
    chunk = lambda kind, d: struct.pack(">I", len(d)) + kind + d + struct.pack(">I", zlib.crc32(kind + d)); return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + chunk(b"IDAT", best) + chunk(b"IEND", b"")


def main():
    data = json.load(open(DATA, encoding="utf8")); back = {}
    if "--solve" in sys.argv:
        was, n = sys.argv[sys.argv.index("--solve") + 1:][:2]; old = np.asarray(Image.open(was).convert("RGB")); back = {(int(j), int(i)): old[int(j), int(i), :2] for q in data["roads"] if q["name"] == ROADS[int(n)]["name"] for j, row in q["spots"].items() for i in row}   # (what it moved last time goes back first)
        data["roads"] = [dict(name=r["name"], spots=solve(was, r) if k == int(n) else next((q["spots"] for q in data["roads"] if q["name"] == r["name"]), {})) for k, r in enumerate(ROADS)]
        json.dump(data, open(DATA, "w", encoding="utf8"), separators=(",", ":"))
    png = np.asarray(Image.open(F).convert("RGB")).copy()
    for (j, i), rg in back.items(): png[j, i, :2] = rg
    for road in data["roads"]:                            # (one after another: where two meet, the later one's have it)
        for j, row in road["spots"].items():
            for i, h in row.items(): png[int(j), int(i), 0], png[int(j), int(i), 1] = divmod(round((h + OFFSET) * SCALE), 256)
    moved = int((png[..., :2] != np.asarray(Image.open(F).convert("RGB"))[..., :2]).any(axis=2).sum())
    if moved: open(F, "wb").write(pack(png))
    v = hashlib.sha256(open(F, "rb").read()).hexdigest()[:8]; A = os.path.join(ROOT, "app.html"); s = open(A, encoding="utf8", newline="").read(); s, n = re.subn(r'(inv: \{.*?"height\.png\?v=)[0-9a-f]{8}', rf"\g<1>{v}", s); open(A, "w", encoding="utf8", newline="").write(s)
    print(f"{moved} heights moved; height.png?v={v}, {n} place(s) in app.html")


if __name__ == "__main__": main()
