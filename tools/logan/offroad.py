#!/usr/bin/env python3
"""Take the trees, street lights and power poles of Logan's detailed areas off the asphalt, in town3d/logan/map.json.

The council precinct and the Browns Plains block are drawn from shapes in map.json: their ground (lawn, concrete, kerb,
asphalt and so on) and what stands on it. Some of what stands there was placed from above (a tree's crown, a light's
shadow) and landed on a road or in a car park's lanes: 20 trees, 11 street lights and a few power poles in the
precinct (Ash, 10 December 2026: "Trees are on roads, Light posts are on roads").

What this does with each one that stands on asphalt:

- A tree: if there is lawn, mulch, planting or bare ground within 2.5 m, clear of other trees and of buildings, it moves
  there (a tree at the edge of a car park is on the grass beside it, not in the bays). If not, it goes: nobody plants a
  tree in the lane of a car park, and the ground has no bed drawn for it.
- A street light or a power pole: it moves to the nearest spot off the asphalt (a light up to 16 m, a pole up to 4 m, so
  its wires still run where they did), and a light turns to reach back over the road it came from. A light that would
  land within 10 m of another light goes instead.

The lights on poles in the car parks (`poles`) stay where they are: they stand on the lines between the bays.

    python3 tools/logan/offroad.py            # writes town3d/logan/map.json
    python3 tools/logan/offroad.py --check    # says what stands on asphalt, and changes nothing

Needs shapely (pip install shapely). map.json is written as it was, on one line, so only what moved shows in a diff.
"""
import json
import math
import sys
from pathlib import Path

from shapely.geometry import Point, Polygon
from shapely.strtree import STRtree

MAP = Path(__file__).resolve().parents[2] / "town3d" / "logan" / "map.json"
ASPHALT, BALLAST = (7, 8), 9
SOFT = (None, 0, 1, 2, 3, 11, 15)  # bare ground, lawns, mulch, planting, dry grass: where a tree can stand
STAND = SOFT + (4, 5, 6, 14)  # and concrete, aggregate, kerb and pavers: where a light or a pole can


class Ground:
    """The ground shapes of one detailed area: what kind of ground shows at a point (the last shape drawn there)."""

    def __init__(self, area):
        cx, cz = area["centre"]
        ring = lambda b: [(cx + b[i] / 100, cz + b[i + 1] / 100) for i in range(0, len(b), 2)]
        self.polys, self.kinds = [], []
        for g in area.get("ground", []):
            if len(g[1]) < 6:
                continue
            poly = Polygon(ring(g[1]), [ring(h) for h in g[2:] if len(h) >= 6])
            self.polys.append(poly if poly.is_valid else poly.buffer(0))
            self.kinds.append(g[0] >> 4)
        self.tree = STRtree(self.polys)
        self.buildings = [Polygon([(b["p"][i] / 10, b["p"][i + 1] / 10) for i in range(0, len(b["p"]), 2)]).buffer(0.8)
                          for b in area.get("buildings", []) if len(b.get("p", [])) >= 6]
        houses = area.get("houses", [])
        self.houses = [(houses[i] / 10, houses[i + 1] / 10, math.hypot(houses[i + 2], houses[i + 3]) / 20 + 0.8)
                       for i in range(0, len(houses) - 8, 9)]

    def kind(self, x, z):
        point, best = Point(x, z), -1
        for i in self.tree.query(point):
            if i > best and self.polys[i].contains(point):
                best = i
        return self.kinds[best] if best >= 0 else None

    def built(self, x, z):
        point = Point(x, z)
        return any(b.contains(point) for b in self.buildings) or any(math.hypot(x - hx, z - hz) < r for hx, hz, r in self.houses)

    def nearest(self, x, z, kinds, reach, pad, ok=lambda x, z: True):
        """The nearest spot within `reach` whose ground is one of `kinds` for `pad` all round, or None."""
        for step in range(1, int(reach / 0.25) + 1):
            r = step * 0.25
            turns = max(16, int(r * 10))
            best = None
            for k in range(turns):
                a = k / turns * math.tau
                px, pz = x + math.cos(a) * r, z + math.sin(a) * r
                if self.kind(px, pz) not in kinds or self.built(px, pz) or not ok(px, pz):
                    continue
                if all(self.kind(px + math.cos(b / 8 * math.tau) * pad, pz + math.sin(b / 8 * math.tau) * pad) in kinds for b in range(8)):
                    best = (px, pz)
                    break
            if best:
                return best
        return None


def clear(area, name, write):
    ground = Ground(area)
    said = []

    # trees: x, z, crown radius (all in tenths of a metre), kind
    trees, kept, moved, gone = area.get("trees", []), [], 0, 0
    spots = [(trees[i] / 10, trees[i + 1] / 10) for i in range(0, len(trees), 4)]
    for n, (x, z) in enumerate(spots):
        row = trees[n * 4:n * 4 + 4]
        if ground.kind(x, z) not in ASPHALT + (BALLAST,):
            kept += row
            continue
        to = ground.nearest(x, z, SOFT, 2.5, 0.6, lambda px, pz: all(math.hypot(px - ox, pz - oz) > 2.5 for m, (ox, oz) in enumerate(spots) if m != n))
        if to:
            spots[n] = to
            kept += [round(to[0] * 10), round(to[1] * 10), row[2], row[3]]
            moved += 1
        else:
            spots[n] = (1e9, 1e9)
            gone += 1
    if moved or gone:
        said.append("%d trees stood on asphalt: %d moved onto the ground beside it, %d taken out" % (moved + gone, moved, gone))
        if write:
            area["trees"] = kept

    # street lights: x, z (tenths of a metre), which way the arm reaches (tenths of a degree)
    lamps, kept, moved, gone = area.get("lamps", []), [], 0, 0
    spots = [(lamps[i] / 10, lamps[i + 1] / 10) for i in range(0, len(lamps), 3)]
    for n, (x, z) in enumerate(spots):
        row = lamps[n * 3:n * 3 + 3]
        if ground.kind(x, z) not in ASPHALT + (BALLAST,):
            kept += row
            continue
        to = ground.nearest(x, z, STAND, 16, 0.6)
        if to and all(math.hypot(to[0] - ox, to[1] - oz) > 10 for m, (ox, oz) in enumerate(spots) if m != n):
            spots[n] = to
            # the model turns a light by this angle so that its arm, along +x, points (cos, -sin): back to where it stood
            kept += [round(to[0] * 10), round(to[1] * 10), round(math.degrees(math.atan2(-(z - to[1]), x - to[0])) * 10)]
            moved += 1
        else:
            spots[n] = (1e9, 1e9)
            gone += 1
    if moved or gone:
        said.append("%d street lights stood on asphalt: %d moved to the side of the road, %d taken out" % (moved + gone, moved, gone))
        if write:
            area["lamps"] = kept

    # power poles: x, z, which way the crossarm faces, whether a wire runs on to the next
    wires, kept, moved, left = area.get("wires", []), [], 0, 0
    for i in range(0, len(wires), 4):
        x, z = wires[i] / 10, wires[i + 1] / 10
        to = ground.nearest(x, z, STAND, 4, 0.5) if ground.kind(x, z) in ASPHALT + (BALLAST,) else None
        if to:
            kept += [round(to[0] * 10), round(to[1] * 10), wires[i + 2], wires[i + 3]]
            moved += 1
        else:
            left += ground.kind(x, z) in ASPHALT + (BALLAST,)
            kept += wires[i:i + 4]
    if moved or left:
        said.append("%d power poles stood on asphalt: %d moved to the side of the road, %d left (nowhere within 4 m)" % (moved + left, moved, left))
        if write:
            area["wires"] = kept

    print("%s: %s" % (name, "; ".join(said) if said else "nothing stands on asphalt"))
    return bool(said)


def main():
    write = "--check" not in sys.argv
    data = json.loads(MAP.read_text(encoding="utf8"))
    changed = clear(data["precinct"], "precinct", write)
    for detail in data.get("details", []):
        changed = clear(detail, detail.get("id", "detail"), write) or changed
    if write and changed:
        MAP.write_text(json.dumps(data, separators=(",", ":")), encoding="utf8")
        print("map.json written (%d bytes)" % MAP.stat().st_size)


if __name__ == "__main__":
    main()
