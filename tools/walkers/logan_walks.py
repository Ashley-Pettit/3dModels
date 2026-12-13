#!/usr/bin/env python3
"""Where Logan's walkers go (townWalkers in app.html): the council precinct's own footpaths, as walkable lines.

Ash, 12 December 2026: people walking the footpaths in Logan, as in Moorooka. The precinct (the 500 m round the council, in
town3d/logan/map.json) draws its footpaths as shapes of their own (ground kind 4, concrete), not as lines. This walks beside
each named street near Logan Central at a few distances out from its middle, on each side, keeps the distance whose points fall on
those footpath shapes most often, and writes the stretches that stay on them (25 m or longer) as lines, so the app has nothing to
work out and nothing big to load while the game runs.

    pip install shapely
    python3 tools/walkers/logan_walks.py      # writes town3d/logan/walks.json
"""
import json
import math
import struct
from pathlib import Path

import shapely.geometry as sg
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parents[2]
MAP, ROADS, OUT = ROOT / "town3d/logan/map.json", ROOT / "town3d/logan/roads.bin", ROOT / "town3d/logan/walks.json"
ZONE = (5850.0, -13330.0, 450.0)          # Logan Central: the council, Wembley Road and round them (as townWalkers' ZONES)
FOOTPATH = 4                              # the precinct's ground kind for concrete paths
STEP, MIN_RUN = 4.0, 25.0                 # metres between points; shortest stretch kept
WD = [14, 11.5, 10, 8, 6.5, 4, 3, 2]      # each road class's width as the model draws it (app.html, townStreetData)


def main():
    data = json.loads(MAP.read_text())
    P = data["precinct"]
    ox, oz = P["centre"]
    x0, z0, x1, z1 = P["box"]
    paths = []
    for g in P["ground"]:
        if g[0] // 16 != FOOTPATH:
            continue
        rings = [[(ox + r[i] / 100, oz + r[i + 1] / 100) for i in range(0, len(r), 2)] for r in g[1:]]
        shape = sg.Polygon(rings[0], rings[1:]).buffer(0)
        if not shape.is_empty:
            paths.append(shape)
    tree = STRtree(paths)
    on_path = lambda x, z: any(paths[j].contains(sg.Point(x, z)) for j in tree.query(sg.Point(x, z)))  # noqa: E731

    names, b = data["roadNames"], ROADS.read_bytes()
    n, p, out = struct.unpack_from("<I", b, 4)[0], 8, []
    for _ in range(n):
        cls, flags, name, count = b[p], b[p + 1], struct.unpack_from("<H", b, p + 2)[0], struct.unpack_from("<H", b, p + 4)[0]
        x, z = struct.unpack_from("<ii", b, p + 6)
        p += 14
        pts = [(x / 4, z / 4)]
        for _k in range(1, count):
            dx, dz = struct.unpack_from("<hh", b, p)
            p += 4
            x += dx
            z += dz
            pts.append((x / 4, z / 4))
        if cls not in (2, 3, 4) or flags & 22 or not name or len(pts) < 2:
            continue
        if not any(math.hypot(a - ZONE[0], c - ZONE[1]) < ZONE[2] for a, c in pts):
            continue
        for side in (1, -1):
            best = None
            for extra in (1.2, 1.8, 2.4, 3.0, 3.6, 4.4, 5.2):
                off, line = WD[cls] / 2 + extra, []
                for k in range(len(pts) - 1):
                    (ax, az), (bx, bz) = pts[k], pts[k + 1]
                    L = math.hypot(bx - ax, bz - az) or 1
                    ux, uz = (bx - ax) / L, (bz - az) / L
                    s = 0.0
                    while s < L:
                        px, pz = ax + ux * s + uz * off * side, az + uz * s - ux * off * side
                        line.append((px, pz, x0 <= px <= x1 and z0 <= pz <= z1 and on_path(px, pz)))
                        s += STEP
                hits = sum(h for _, _, h in line)
                if best is None or hits > best[0]:
                    best = (hits, line)
            run = []
            for px, pz, h in best[1] + [(0, 0, False)]:
                if h:
                    run.append((px, pz))
                    continue
                if len(run) * STEP >= MIN_RUN:
                    out.append([v for q in run for v in (round(q[0], 1), round(q[1], 1))])
                run = []
    OUT.write_text(json.dumps({"v": 1, "about": "Logan Central's footpaths (precinct ground kind 4) as walkable lines, model metres [x, z, x, z, ...]. tools/walkers/logan_walks.py", "lines": out}, separators=(",", ":")))
    print(f"{len(out)} stretches, {sum(len(q) // 2 for q in out)} points, {OUT.stat().st_size} bytes -> {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
