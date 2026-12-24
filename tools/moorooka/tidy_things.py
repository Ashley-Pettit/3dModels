#!/usr/bin/env python3
"""Wheelie bins and letterboxes that stand inside a parked car, moved out beside it; and one car out of the asphalt (the clean-up of 25 December 2026, with town3d/moorooka-tidy.mjs).

    python3 tools/moorooka/tidy_things.py             # changes nothing: how many there are, and how many would be left
    python3 tools/moorooka/tidy_things.py --write     # town3d/moorooka/yards.bin and town.json, then run tools/moorooka/versions.py
    python3 tools/moorooka/tidy_things.py --check     # fails if a bin or a letterbox stands in a car

The cars in the driveways went in after the bins did, without a look at them: 201 of the 4,466 sets of bins stand in one, or their third bin would, and one letterbox. Each goes to the
nearest clear spot on its own side of the fence, turned the way it was: off every car, building, fence, front wall, tree and street, and off whatever else stands in the yard. Run it
again after anything adds or moves parked cars. If nothing's wrong it changes nothing.

Nothing's taken out or put in another order. The model picks each one's looks by its place and by where it stands.
"""
import base64
import json
import math
import re
import struct
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TOWN, YARDS = ROOT / "town3d/moorooka/town.json", ROOT / "town3d/moorooka/yards.bin"
BINS, LETTERBOX = 10, 11
LONG, WIDE = 2.25, 0.93  # half a car, with its bumpers and mirrors
ROOM = {1: 3.2, 2: 3.2, 3: 1.2, 4: 1.9, 5: 1.9, 6: 1.3, 7: 0.8, 8: 1.5, 9: 1.6, 10: 1.0, 11: 0.5, 12: 0.7, 14: 1.6}  # how much round it each kind of yard thing takes up (metres)
# a parked car with its bonnet up to half a metre under Moorooka Square's asphalt: into the painted bay beside it. Its place in the list, what it was, what it is now
CAR = (3794, (-870, -1380, 2798, 10), (-862, -1390, 2406, 10))


def ints(b):
    return list(struct.unpack(f"<{len(b) // 2}h", b[: len(b) // 2 * 2]))


class Near:
    """things by 8 m square"""

    def __init__(self):
        self.g = defaultdict(list)

    def add(self, x0, z0, x1, z1, q):
        for i in range(int(x0 // 8), int(x1 // 8) + 1):
            for j in range(int(z0 // 8), int(z1 // 8) + 1):
                self.g[i, j].append(q)

    def at(self, x, z):
        return self.g.get((int(x // 8), int(z // 8)), ())


def off(p, a, b):
    """how far a spot is from a line"""
    ux, uz = b[0] - a[0], b[1] - a[1]
    t = max(0, min(1, ((p[0] - a[0]) * ux + (p[1] - a[1]) * uz) / (ux * ux + uz * uz or 1)))
    return math.hypot(p[0] - a[0] - ux * t, p[1] - a[1] - uz * t)


def inside(ring, x, z):
    k = False
    for i in range(len(ring)):
        (a, b), (c, d) = ring[i], ring[i - 1]
        if (b > z) != (d > z) and x < (c - a) * (z - b) / (d - b) + a:
            k = not k
    return k


def crosses(p, q, a, b):
    """does the way from p to q cross the line a to b?"""
    side = lambda u, v, w: (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0])
    return side(p, q, a) * side(p, q, b) < 0 and side(a, b, p) * side(a, b, q) < 0


def feet(kind, x, z, deg):
    """spots all over a set of bins (as if it has the third one: 4 in 10 do), its middle too, or a fence could run through it; or a letterbox's post"""
    if kind == LETTERBOX:
        return [(x, z)]
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return [(x + a * c + b * s, z - a * s + b * c) for a in (-0.62, -0.3, 0.02, 0.33, 0.65, 0.97, 1.28) for b in (-0.3, 0, 0.3)]


def in_car(car, p):
    """how far a spot is inside a car (under 0: outside it)"""
    x, z, h = car[0] / 4, car[1] / 4, math.radians(car[2] / 10)
    dx, dz, s, c = p[0] - x, p[1] - z, math.sin(h), math.cos(h)
    return min(LONG - abs(dx * s + dz * c), WIDE - abs(dx * c - dz * s))


def main():
    text = TOWN.read_text(encoding="utf-8")
    town, yards = json.loads(text), ints(YARDS.read_bytes())
    cars = ints(base64.b64decode(town["cars"]))
    cars = [tuple(cars[i:i + 4]) for i in range(0, len(cars), 4)]
    n, was, now = CAR
    if len(cars) > n and cars[n] == was:
        cars[n] = now
    parked = Near()
    for c in cars:
        parked.add(c[0] / 4 - 4, c[1] / 4 - 4, c[0] / 4 + 4, c[1] / 4 + 4, c)
    lines, walls, trees, things = Near(), Near(), Near(), Near()
    b, i = ints(base64.b64decode(town["buildings"])), 0
    while i < len(b):
        ring = [(b[i + 7 + 2 * k] / 10, b[i + 8 + 2 * k] / 10) for k in range(b[i])]
        xs, zs = [p[0] for p in ring], [p[1] for p in ring]
        walls.add(min(xs) - 1, min(zs) - 1, max(xs) + 1, max(zs) + 1, ring)
        i += 7 + 2 * b[i]
    f = ints(base64.b64decode(town["fences"]))
    segs = [((f[k] / 10, f[k + 1] / 10), (f[k + 2] / 10, f[k + 3] / 10), 0.24) for k in range(0, len(f) - 3, 4)]
    app = (ROOT / "app.html").read_text(encoding="utf-8")
    a = app.index("const MOO_LITE = [")
    num = r"(-?[\d.]+)"
    for m in re.finditer(rf"\{{ N: \[{num}, {num}\], S: \[{num}, {num}\], f:", app[a:app.index("\n  ];", a)]):
        v = [float(q) for q in m.groups()]
        segs.append(((v[0], v[1]), (v[2], v[3]), 0.24))
    for cls, _, _, w, _, p in town["roads"]:
        if cls <= 3:  # (streets: their asphalt and kerb)
            segs += [((p[k] / 10, p[k + 1] / 10), (p[k + 2] / 10, p[k + 3] / 10), w / 20 + 0.3) for k in range(0, len(p) - 3, 2)]
    for s in segs:
        (x0, z0), (x1, z1), r = s
        lines.add(min(x0, x1) - r, min(z0, z1) - r, max(x0, x1) + r, max(z0, z1) + r, s)
    t = ints(base64.b64decode(town["trees"]))
    for k in range(0, len(t) - 2, 3):
        x, z = t[k] / 4, t[k + 1] / 4
        trees.add(x - 0.4, z - 0.4, x + 0.4, z + 0.4, (x, z))
    for k in range(0, len(yards) - 5, 6):
        r = ROOM.get(yards[k])
        if r:
            x, z = yards[k + 1] / 10, yards[k + 2] / 10
            things.add(x - r, z - r, x + r, z + r, (k, x, z, r))

    def stuck(kind, x, z, deg):
        return max((in_car(c, p) for p in feet(kind, x, z, deg) for c in parked.at(*p)), default=-9)

    def clear(k, kind, x, z, deg):
        for p in feet(kind, x, z, deg):
            if any(in_car(c, p) > -0.1 for c in parked.at(*p)) or any(off(p, q, r) < e for q, r, e in lines.at(*p)):
                return False
            if any(math.hypot(p[0] - q[0], p[1] - q[1]) < 0.4 for q in trees.at(*p)) or any(j != k and math.hypot(p[0] - q, p[1] - r) < e for j, q, r, e in things.at(*p)):
                return False
            if any(inside(g, *p) or any(off(p, g[m], g[m - 1]) < 0.08 for m in range(len(g))) for g in walls.at(*p)):
                return False
        return True

    def same_yard(x, z, u, v):
        n = int(math.hypot(u - x, v - z)) + 1
        return not any(crosses((x, z), (u, v), q, r) for m in range(n + 1) for q, r, _ in lines.at(x + (u - x) * m / n, z + (v - z) * m / n))

    spots = sorted((math.hypot(i, j), i, j) for i in range(-60, 61) for j in range(-60, 61) if i * i + j * j <= 3600)  # (up to 6 m away, nearest first)
    bad = moved = 0
    far, left = 0.0, []
    for k in range(0, len(yards) - 5, 6):
        kind, x, z, deg = yards[k:k + 4]
        if kind not in (BINS, LETTERBOX) or stuck(kind, x / 10, z / 10, deg / 10) <= 0.04:
            continue
        bad += 1
        for turn in (0, 900):
            to = next(((d, i, j) for d, i, j in spots if clear(k, kind, (x + i) / 10, (z + j) / 10, (deg + turn) / 10) and same_yard(x / 10, z / 10, (x + i) / 10, (z + j) / 10)), None)
            if to:
                break
        if not to:
            left.append((k // 6, x / 10, z / 10))
            continue
        moved += 1
        far = max(far, to[0] / 10)
        yards[k + 1:k + 4] = [x + to[1], z + to[2], (deg + turn) % 3600]
        r = ROOM[kind]
        things.add((x + to[1]) / 10 - r, (z + to[2]) / 10 - r, (x + to[1]) / 10 + r, (z + to[2]) / 10 + r, (k, (x + to[1]) / 10, (z + to[2]) / 10, r))
    if "--check" in sys.argv:
        print(f"{bad} in a parked car")
        sys.exit(1 if bad else 0)
    print(f"{bad} stand in a parked car; {moved} {'moved' if '--write' in sys.argv else 'could move'}, {far:.1f} m at most; {len(left)} left", *left)
    if "--write" in sys.argv:
        YARDS.write_bytes(struct.pack(f"<{len(yards)}h", *yards))
        new = base64.b64encode(struct.pack(f"<{len(cars) * 4}h", *(v for c in cars for v in c))).decode()
        if new != town["cars"]:
            assert text.count(town["cars"]) == 1
            TOWN.write_text(text.replace(town["cars"], new), encoding="utf-8")
            print(f"car {n} is in its bay")


if __name__ == "__main__":
    main()
