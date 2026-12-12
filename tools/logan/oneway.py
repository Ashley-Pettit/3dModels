#!/usr/bin/env python3
"""Mark Logan's divided roads one way, in town3d/logan/roads.bin, so the traffic keeps left.

Ash, 10 December 2026: "Fix traffic in Logan. Some driving on wrong side of road again. We drive on the left." A divided road
(Wembley Road, Kingston Road, the motorways) is two lines in roads.bin, one for each carriageway, and nothing said which way
each runs. The traffic drove each carriageway both ways, keeping left of its line, so half the cars on a divided road were on
the far side of it: the same as Moorooka on 19 November 2026, which its town.json's one-way flag put right.

What this does: a line of the main roads (classes 0 to 3, not a slip lane or a roundabout) with another of the same name and
class running alongside it, 5 to 45 m off and within about 20 degrees of parallel, along at least 40% of its length, is a
carriageway. It gets flag 16 (one way: its points run the way the traffic goes). The data already runs nearly all of them
that way, with the other carriageway on the right; one with the other carriageway mostly on its left is turned round.

The model draws from the same file and looks only at flags 1, 2, 4 and 8, so it draws exactly as before. The app reads 16 as
one way (townStreetData in app.html). Run it again after roads.bin is made again from source.

    python3 tools/logan/oneway.py            # writes town3d/logan/roads.bin
    python3 tools/logan/oneway.py --check    # says how many are marked, and changes nothing
"""
import math
import struct
import sys
from collections import defaultdict
from pathlib import Path

ROADS = Path(__file__).resolve().parents[2] / "town3d" / "logan" / "roads.bin"
ONE = 16
CELL = 60.0


def read(buf):
    magic, n = struct.unpack_from("<II", buf, 0)
    if magic != 0x3152474C:
        raise SystemExit("roads.bin: not Logan's road file")
    roads, p = [], 8
    for _ in range(n):
        cls, flags, name, count, x, z = struct.unpack_from("<BBHHii", buf, p)
        p += 14
        pts = [(x, z)]
        for _ in range(count - 1):
            dx, dz = struct.unpack_from("<hh", buf, p)
            p += 4
            x += dx
            z += dz
            pts.append((x, z))
        roads.append({"cls": cls, "flags": flags, "name": name, "pts": pts})
    if p != len(buf):
        raise SystemExit("roads.bin: %d bytes left over" % (len(buf) - p))
    return roads


def write(roads):
    out = bytearray(struct.pack("<II", 0x3152474C, len(roads)))
    for r in roads:
        pts = r["pts"]
        out += struct.pack("<BBHHii", r["cls"], r["flags"], r["name"], len(pts), pts[0][0], pts[0][1])
        for (ax, az), (bx, bz) in zip(pts, pts[1:]):
            out += struct.pack("<hh", bx - ax, bz - az)
    return bytes(out)


def main():
    buf = ROADS.read_bytes()
    roads = read(buf)
    if write(roads) != buf:
        raise SystemExit("roads.bin: reading and writing it back doesn't give the same file")
    main_roads = [i for i, r in enumerate(roads) if r["cls"] <= 3 and not r["flags"] & 6]
    cells = defaultdict(set)
    for i in main_roads:
        P = [(x / 4, z / 4) for x, z in roads[i]["pts"]]
        roads[i]["m"] = P
        for (ax, az), (bx, bz) in zip(P, P[1:]):
            n = max(1, math.ceil(math.hypot(bx - ax, bz - az) / 30))
            for k in range(n + 1):
                cells[(math.floor((ax + (bx - ax) * k / n) / CELL), math.floor((az + (bz - az) * k / n) / CELL))].add(i)
    marked = turned = 0
    for i in main_roads:
        r, P = roads[i], roads[i]["m"]
        left = right = seen = 0
        for (ax, az), (bx, bz) in zip(P, P[1:]):
            dx, dz = bx - ax, bz - az
            L = math.hypot(dx, dz)
            if L < 5:
                continue
            seen += 1
            mx, mz, ux, uz = (ax + bx) / 2, (az + bz) / 2, dx / L, dz / L
            best = None
            for j in cells.get((math.floor(mx / CELL), math.floor(mz / CELL)), ()):
                q = roads[j]
                if j == i or q["name"] != r["name"] or q["cls"] != r["cls"]:
                    continue
                Q = q["m"]
                for (cx, cz), (ex, ez) in zip(Q, Q[1:]):
                    fx, fz = ex - cx, ez - cz
                    L2 = fx * fx + fz * fz
                    if L2 < 1:
                        continue
                    t = ((mx - cx) * fx + (mz - cz) * fz) / L2
                    if not 0 <= t <= 1:
                        continue
                    px, pz = cx + fx * t, cz + fz * t
                    d = math.hypot(px - mx, pz - mz)
                    if 5 < d < 45 and abs((fx * ux + fz * uz) / math.sqrt(L2)) > 0.94 and (best is None or d < best[0]):
                        # the app's left of a direction (sin h, cos h) is (cos h, -sin h): here (uz, -ux)
                        best = (d, (px - mx) * uz + (pz - mz) * -ux)
            if best:
                if best[1] > 0:
                    left += 1
                else:
                    right += 1
        if seen and (left + right) / seen > 0.4:
            marked += 1
            r["flags"] |= ONE
            if left > right:
                r["pts"].reverse()
                turned += 1
    print("roads.bin: %d of %d main-road lines are carriageways of divided roads, marked one way (%d turned round to keep left)"
          % (marked, len(main_roads), turned))
    if "--check" in sys.argv:
        already = sum(1 for r in read(buf) if r["flags"] & ONE)
        print("roads.bin has %d marked now" % already)
        return
    for r in roads:
        r.pop("m", None)
    ROADS.write_bytes(write(roads))
    print("roads.bin written (%d bytes)" % ROADS.stat().st_size)


if __name__ == "__main__":
    main()
