#!/usr/bin/env python3
"""Put the Logan Entertainment Centre's car park where it really is: town3d/logan/map.json (the council precinct).

Ash, 12 December 2026, with a screenshot from Free view: "Fix this carpark in Logan, review the lidar".

The precinct's car parks were placed by hand from an aerial view (ai-forge, scripts/logan/precinct.py, CARPARKS). This one,
the big car park south of the Entertainment Centre, was drawn as (-140, -138, 78, 80, -61): about 10 m south and 5 m
west of where it is, turned 8 degrees too far, and 4 m too shallow. So it ran out over the access road and the trees on its
west side, and the survey's own aisles round it (the unnamed roads of Queensland's road layer) ran past it on the grass,
which is the loop of road in Ash's screenshot.

Where it really is was measured on 12 December 2026 from two Queensland Government sources, side by side:
- the latest aerial photo (LatestStateProgram_AllUsers, about 0.2 m a pixel over this car park): its rows, aisles, kerbs
  and the trees down the middle of each double row;
- the 1 m LiDAR ground (DEM_TimeSeries_AllUsers): the car park's graded pad and its kerb lines. The model's terrain
  already matches the LiDAR here to about 0.3 m (median), so the heights are left alone; only the layout moves.
A brightness profile across the rows of the photo gives the aisles at 16.8 m spacing, heading -69.2 degrees (anticlockwise
from east), the west row's back at -39.5 m and the east row's at +42.5 m from the middle: so 82 m deep, a single row each
side and four double rows between, and the rows about 72 m long. The survey's east "road" is the car park's last aisle,
and Democracy Way comes in across the east row about 10 m north of its middle.

What this does, in map.json's precinct only (nothing else in the model changes):
- takes out the old car park: its kerb and surface, its planted islands, bays, wheel stops, arrows, parked cars, light
  poles, island trees and shrubs, and its parking sign;
- lays the road and its kerb back where the old car park had covered them (the access road down its west side);
- lays the new one the way precinct.py lays every car park (the same bays, wheel stops, arrows, islands at the row
  ends, light poles at the head of the bays, a parking sign at a corner), with two differences from the photo: the
  rows run the full length (the survey's aisles round it are the cross aisles), and small trees stand down the middle of
  each double row, about every 10 m, as they do there;
- leaves the bays out where Democracy Way comes in, and opens the kerb there;
- clips whatever lies under it, so no shape of ground is drawn over another (as precinct.py does).

The same change belongs in ai-forge's precinct.py (CARPARKS) if the precinct is ever built again from source:
    (-133.1, -127.6, 72, 82, -69.2, "BABBABBABBABBAB", 0.1)  # the Entertainment Centre's (aerial photo and LiDAR, 12 Dec 2026)

    pip install shapely
    python3 tools/logan/carpark.py            # writes town3d/logan/map.json
    python3 tools/logan/carpark.py --check    # says whether map.json already holds it
"""
import json
import math
import random
import struct
import sys
from pathlib import Path

import shapely.geometry as sg
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[2]
MAP = ROOT / "town3d" / "logan" / "map.json"
ROADS = ROOT / "town3d" / "logan" / "roads.bin"

# e, n of the middle (metres east and north of the council office point); length along the aisles; depth across them;
# heading of the aisles (degrees anticlockwise from east); rows across the depth (B bays, A aisle); share of bays in use
OLD = (-140.0, -138.0, 78.0, 80.0, -61.0, "BABBABBABBABBAB", 0.1)
NEW = (-133.1, -127.6, 72.0, 82.0, -69.2, "BABBABBABBABBAB", 0.1)
MEDIAN_TREES = 4  # a small tree down the middle of each double row every this many bays

# ground kinds (kind * 16 + tint), as precinct.py
G_KERB, G_ASPHALT, G_LOT, G_PLANTING = 6 * 16, 7 * 16, 8 * 16, 11 * 16
WHITE, CONCRETE = 0, 2
AHEAD = 0
PARKING = 2
BROADLEAF = 0
CROSS_AISLE = 3
CLASS_WIDTH = {0: 22.0, 1: 18.0, 2: 14.0, 3: 9.5, 4: 7.4, 5: 5.5, 6: 3.0}
F_ROUNDABOUT = 2


def unit(deg):
    r = math.radians(deg)
    return math.cos(r), math.sin(r)


def corners(lot, grow=0.0):
    ce, cn, length, depth, heading = lot[:5]
    ux, un = unit(heading)
    vx, vn = -un, ux
    at = lambda s, t: (ce + ux * s + vx * t, cn + un * s + vn * t)  # noqa: E731
    L, D = length / 2 + grow, depth / 2 + grow
    return [at(-L, -D), at(L, -D), at(L, D), at(-L, D)]


def lay_out(lot, rng, gap_shape_e):
    """The car park's parts, as precinct.py makes them (e, n). gap_shape_e: where a road comes in (no bays there)."""
    ce, cn, length, depth, heading, pattern, used = lot
    ux, un = unit(heading)
    vx, vn = -un, ux
    aisle = (depth - 5.0 * pattern.count("B")) / pattern.count("A")

    def at(s, t):
        return ce + ux * s + vx * t, cn + un * s + vn * t

    def in_gap(s0, s1, t0, t1):
        return gap_shape_e is not None and sg.Polygon([at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)]).intersects(gap_shape_e)

    bays, cars, poles, arrows, islands, stops, trees = [], [], [], [], [], [], []
    t = -depth / 2
    count = int(length // 2.6)
    start = -count * 2.6 / 2
    for i, ch in enumerate(pattern):
        if ch == "A":
            way = 0 if pattern[:i].count("A") % 2 == 0 else 180
            s = -length / 2 + 7
            while s < length / 2 - 5:
                arrows.append(at(s, t + aisle / 2) + (heading + way, 0.7, AHEAD))
                s += 21
            t += aisle
            continue
        nose = 1 if (i + 1 < len(pattern) and pattern[i + 1] == "B") or i == len(pattern) - 1 else -1
        first, last = 0, count - 1  # the full length: the survey's aisles round the car park are its cross aisles
        head = t + (5.0 if nose > 0 else 0.0)
        skip = {k for k in range(first, last + 1) if in_gap(start + k * 2.6 - 1.0, start + (k + 1) * 2.6 + 1.0, t, t + 5.0)}
        planted = {first, last} - skip
        if skip:  # an island either side of the way in
            planted |= {k for k in (min(skip) - 1, max(skip) + 1) if first <= k <= last}
        for k in sorted(planted):
            islands.append([at(start + k * 2.6 + 0.2, t + 0.15), at(start + (k + 1) * 2.6 - 0.2, t + 0.15),
                            at(start + (k + 1) * 2.6 - 0.2, t + 4.85), at(start + k * 2.6 + 0.2, t + 4.85)])
        # the bay lines: one at each side of every bay that is there
        edges = sorted({k for k in range(first, last + 1) if k not in skip} | {k + 1 for k in range(first, last + 1) if k not in skip})
        for k in edges:
            bays.append((at(start + k * 2.6, t), at(start + k * 2.6, t + 5.0)))
        runs, run = [], []
        for k in range(first, last + 1):
            if k in skip:
                if run:
                    runs.append(run)
                run = []
            else:
                run.append(k)
        if run:
            runs.append(run)
        for r in runs:  # the line across the closed end of the bays
            bays.append((at(start + r[0] * 2.6, head), at(start + (r[-1] + 1) * 2.6, head)))
        if nose > 0 or i == 0 or pattern[i - 1] != "B":  # (two rows nose to nose share their poles)
            for k in range(first + 5, last, 11):
                if k not in skip:
                    poles.append(at(start + k * 2.6, head) + (9.0,))
        if nose > 0 and i + 1 < len(pattern) and pattern[i + 1] == "B":  # down the middle of a double row: small trees
            for k in range(first + 2, last, MEDIAN_TREES):
                if k not in skip and k + 1 not in skip:
                    trees.append(at(start + k * 2.6 + rng.uniform(-0.3, 0.3), head) + (rng.uniform(1.6, 2.2), BROADLEAF))
        for k in range(first, last + 1):
            if k not in planted and k not in skip:
                tt = t + (4.35 if nose > 0 else 0.65)
                stops.append((at(start + k * 2.6 + 0.45, tt), at(start + (k + 1) * 2.6 - 0.45, tt)))
        for k in range(first, last + 1):
            if k not in planted and k not in skip and rng.random() < used:
                e, n = at(start + (k + 0.5) * 2.6 + rng.uniform(-0.12, 0.12), t + 2.5 + rng.uniform(-0.25, 0.25))
                cars.append((e, n, heading + 90 * nose + rng.uniform(-2.5, 2.5), rng.randrange(10)))
        t += 5.0
    shrubs = []
    for q in islands:  # a small tree and ground-cover shrubs in each island
        ce_, cn_ = sum(p[0] for p in q) / 4, sum(p[1] for p in q) / 4
        trees.append((ce_, cn_, rng.uniform(1.9, 2.6), BROADLEAF))
        for p in (q[0], q[2]):
            shrubs.append((ce_ + (p[0] - ce_) * 0.55, cn_ + (p[1] - cn_) * 0.55, rng.uniform(0.4, 0.6)))
    ux_, un_ = ux, un
    sign = (ce - ux_ * (length / 2 + 0.8) + un_ * (depth / 2), cn - un_ * (length / 2 + 0.8) - ux_ * (depth / 2), heading + 180, PARKING)
    return dict(bays=bays, cars=cars, poles=poles, arrows=arrows, islands=islands, stops=stops, trees=trees, shrubs=shrubs, sign=sign)


def load_roads(names):
    b = ROADS.read_bytes()
    assert b[:4] == b"LGR1"
    n = struct.unpack_from("<I", b, 4)[0]
    o, out = 8, []
    for _ in range(n):
        cls, fl, ni, cnt, x0, z0 = struct.unpack_from("<BBHHii", b, o)
        o += 14
        pts = [(x0, z0)]
        for _k in range(cnt - 1):
            dx, dz = struct.unpack_from("<hh", b, o)
            o += 4
            pts.append((pts[-1][0] + dx, pts[-1][1] + dz))
        out.append(dict(cls=cls, flags=fl, name=names[ni] if ni < len(names) else "", pts=[(x / 4, z / 4) for x, z in pts]))
    return out


def main():
    check = "--check" in sys.argv
    data = json.loads(MAP.read_text())
    P = data["precinct"]
    ox, oz = P["centre"]
    if P.get("fixes", {}).get("entcentre") == list(NEW[:5]):
        print("map.json already has the Entertainment Centre's car park where the aerial photo and LiDAR put it")
        return 0
    if check:
        print("map.json does not have the Entertainment Centre's car park fix yet")
        return 1

    xz = lambda e, n: (ox + e, oz - n)  # noqa: E731
    area_e = lambda pts: sg.Polygon([xz(e, n) for e, n in pts])  # noqa: E731
    old_lot = area_e(corners(OLD))
    old_zone = old_lot.buffer(0.6, join_style="mitre")
    new_lot = area_e(corners(NEW))

    def ring_shape(entry):
        rings = [[(ox + r[i] / 100, oz + r[i + 1] / 100) for i in range(0, len(r), 2)] for r in entry[1:]]
        return sg.Polygon(rings[0], rings[1:]).buffer(0)

    def cm_ring(coords):
        return [v for x, z in list(coords)[:-1] for v in (int(round((x - ox) * 100)), int(round((z - oz) * 100)))]

    def entries_of(kind, shape):
        out = []
        for part in getattr(shape, "geoms", [shape]):
            if part.geom_type != "Polygon":
                continue
            part = part.simplify(0.04)
            for piece in getattr(part, "geoms", [part]):
                if piece.geom_type == "Polygon" and piece.area > 0.05:
                    out.append([kind, cm_ring(piece.exterior.coords)] + [cm_ring(h.coords) for h in piece.interiors if sg.Polygon(h).area > 0.05])
        return out

    # ---- the roads round it, as precinct.py draws them (for the road the old car park had covered, and the way in)
    roads = [r for r in load_roads(data["roadNames"]) if r["cls"] <= 5 and any(math.hypot(x - new_lot.centroid.x, z - new_lot.centroid.y) < 180 for x, z in r["pts"])]

    def width_of(r):
        if r["flags"] & F_ROUNDABOUT:
            return 7.0
        if not r["name"]:
            return min(CLASS_WIDTH.get(r["cls"], 6.0), 6.0)
        return CLASS_WIDTH.get(r["cls"], 6.0)
    road = unary_union([sg.LineString(r["pts"]).buffer(width_of(r) / 2, quad_segs=5) for r in roads]).buffer(1.4, quad_segs=4).buffer(-1.4, quad_segs=4)
    # where a named street comes in across the car park's outside rows (Democracy Way, over the east row)
    named = unary_union([sg.LineString(r["pts"]).buffer(width_of(r) / 2 + 1.5, quad_segs=5) for r in roads if r["name"]])
    gap = named.intersection(new_lot)
    gap_e = None if gap.is_empty else sg.Polygon([(x - ox, oz - z) for x, z in gap.convex_hull.exterior.coords])

    # ---- take the old car park out -------------------------------------------------------------------------------
    ground = P["ground"]
    keep, at_lot, at_islands = [], None, None
    for g in ground:
        shape = ring_shape(g)
        if g[0] in (G_KERB, G_LOT, G_PLANTING) and shape.within(old_zone):
            if g[0] == G_LOT and at_lot is None:
                at_lot = len(keep)
            if g[0] == G_PLANTING and at_islands is None:
                at_islands = len(keep)
            continue
        keep.append(g)
    assert at_lot is not None, "the old car park is not in map.json"
    if at_islands is None:
        at_islands = at_lot
    removed_ground = len(ground) - len(keep)

    def inside_old(x, z, m=0.3):
        return old_lot.buffer(m).contains(sg.Point(x, z))

    def in_new(x, z, m=0.0):
        return new_lot.buffer(m).contains(sg.Point(x, z))

    paint = P["paint"]
    paint2 = []
    for i in range(0, len(paint), 6):
        x0, z0, x1, z1 = (ox + paint[i] / 100, oz + paint[i + 1] / 100, ox + paint[i + 2] / 100, oz + paint[i + 3] / 100)
        if inside_old(x0, z0) and inside_old(x1, z1) and paint[i + 5] in (WHITE, CONCRETE):
            continue
        if in_new(x0, z0, 0.3) and in_new(x1, z1, 0.3):  # (lines of the road that crossed the new one)
            continue
        paint2 += paint[i:i + 6]
    marks = P["marks"]
    marks2 = []
    for i in range(0, len(marks), 5):
        x, z = ox + marks[i] / 100, oz + marks[i + 1] / 100
        if (inside_old(x, z) or in_new(x, z)) and marks[i + 4] == AHEAD:
            continue
        marks2 += marks[i:i + 5]

    def filter_flat(key, step, drop):
        arr = P[key]
        out, gone = [], 0
        for i in range(0, len(arr), step):
            row = arr[i:i + step]
            if drop(row[0] / 10, row[1] / 10, row):
                gone += 1
                continue
            out += row
        P[key] = out
        return gone

    gone = {}
    gone["cars"] = filter_flat("cars", 4, lambda x, z, r: r[3] < 20 and (inside_old(x, z) or in_new(x, z, 0.5)))
    gone["poles"] = filter_flat("poles", 3, lambda x, z, r: inside_old(x, z) or in_new(x, z, 0.5))
    gone["trees"] = filter_flat("trees", 4, lambda x, z, r: inside_old(x, z, -0.2) or in_new(x, z, 0.5))
    gone["shrubs"] = filter_flat("shrubs", 3, lambda x, z, r: inside_old(x, z, -0.2) or in_new(x, z, 0.5))
    gone["lamps"] = filter_flat("lamps", 3, lambda x, z, r: in_new(x, z, -0.5))
    gone["people"] = filter_flat("people", 4, lambda x, z, r: in_new(x, z, 0.5))
    old_sign = lay_out(OLD, random.Random(0), None)["sign"]
    osx, osz = xz(old_sign[0], old_sign[1])
    gone["signs"] = filter_flat("signs", 4, lambda x, z, r: (r[3] == PARKING and math.hypot(x - osx, z - osz) < 1.0) or in_new(x, z, 0.5))
    gone["props"] = filter_flat("props", 4, lambda x, z, r: in_new(x, z, 0.5))

    # ---- the new one --------------------------------------------------------------------------------------------
    parts = lay_out(NEW, random.Random(4114 + 5), gap_e)
    # past both ends of the rows the photo has asphalt right through to the survey's aisle round the car park (no strip of
    # ground between): seal it, as precinct.py seals a car park that opens straight off a road
    ce, cn, length, depth, heading = NEW[:5]
    ux, un = unit(heading)
    vx, vn = -un, ux
    at = lambda s, t: (ce + ux * s + vx * t, cn + un * s + vn * t)  # noqa: E731
    ends = unary_union([area_e([at(a, -depth / 2), at(b, -depth / 2), at(b, depth / 2), at(a, depth / 2)])
                        for a, b in ((-length / 2 - 9, -length / 2), (length / 2, length / 2 + 9))])
    closed = unary_union([new_lot, road]).buffer(4.5, quad_segs=6).buffer(-4.5, quad_segs=6)
    seal = closed.intersection(ends).difference(road).difference(new_lot)
    seal = unary_union([g for g in getattr(seal, "geoms", [seal]) if g.geom_type == "Polygon" and g.area > 1.0])
    # and any small pocket left shut in by the aisle round it and the car park (the photo has asphalt there too)
    shut = unary_union([new_lot, road, seal])
    pockets = [sg.Polygon(h) for part in getattr(shut, "geoms", [shut]) for h in part.interiors]
    pockets = [h for h in pockets if h.area < 600 and h.intersects(new_lot.buffer(15))]
    if pockets:
        seal = unary_union([seal] + [h.buffer(0.05) for h in pockets]).difference(road).difference(new_lot)
    kerb = new_lot.buffer(0.2, join_style="mitre").union(seal.buffer(0.2, join_style="mitre") if not seal.is_empty else sg.Polygon())
    kerb = kerb.difference(new_lot).difference(seal).difference(road.buffer(0.05))
    kerb = kerb.difference(seal.buffer(0.25).intersection(new_lot.buffer(0.3, join_style="mitre")))  # no kerb between the bays and the sealed ends
    if not gap.is_empty:
        kerb = kerb.difference(road.intersection(gap.buffer(2.0)).buffer(0.25))
    lot_shape = new_lot
    island_shapes = [area_e(q) for q in parts["islands"]]
    new_layers = [(G_KERB, kerb)] + ([(G_ASPHALT, seal)] if not seal.is_empty else []) + [(G_LOT, lot_shape)]
    new_islands = []
    for s in island_shapes:
        new_islands += [(G_KERB, s.buffer(0.12, join_style="mitre").difference(s.buffer(-0.08))), (G_PLANTING, s)]

    # the road and its kerb, back where the old car park had covered them (not under the new one)
    freed = old_zone.difference(new_lot.buffer(0.2, join_style="mitre"))
    back_road = road.intersection(freed)
    back_kerb = road.buffer(0.2, quad_segs=3).difference(road).intersection(freed)

    # every shape keeps only what the shapes laid over it leave showing (as precinct.py)
    over_new = unary_union([s for _, s in new_layers + new_islands]).buffer(-0.08)
    reach = new_lot.buffer(1.0)
    later = unary_union([ring_shape(g) for g in keep[at_lot:] if ring_shape(g).intersects(reach)] + [s2 for _, s2 in new_islands]).buffer(-0.08)
    final = []
    for idx, g in enumerate(keep):
        if idx == at_lot:
            for kind, s in new_layers:
                final += entries_of(kind, s.difference(later) if not later.is_empty else s)
        if idx == at_islands:
            for kind, s in new_islands:
                final += entries_of(kind, s)
        shape = ring_shape(g)
        if idx < at_lot and shape.intersects(over_new):
            final += entries_of(g[0], shape.difference(over_new))
            continue
        final.append(g)
    # the freed road: under everything else, laid with the other roads' kerb and asphalt
    road_at = next(i for i, g in enumerate(final) if g[0] == G_ASPHALT)
    kerb_at = next(i for i, g in enumerate(final) if g[0] == G_KERB)
    laid_over = unary_union([ring_shape(g) for g in final[road_at + 1:] if ring_shape(g).intersects(freed)]).buffer(-0.08)
    add_road = entries_of(G_ASPHALT, back_road.difference(laid_over) if not laid_over.is_empty else back_road)
    laid_over_k = unary_union([ring_shape(g) for g in final[kerb_at + 1:] if ring_shape(g).intersects(freed)]).buffer(-0.08)
    add_kerb = entries_of(G_KERB, back_kerb.difference(laid_over_k) if not laid_over_k.is_empty else back_kerb)
    final = final[:road_at + 1] + add_road + final[road_at + 1:]
    final = final[:kerb_at + 1] + add_kerb + final[kerb_at + 1:]
    P["ground"] = final

    def cm(v):
        return int(round(v * 100))
    for a, b in parts["bays"]:
        (x0, z0), (x1, z1) = xz(*a), xz(*b)
        paint2 += [cm(x0 - ox), cm(z0 - oz), cm(x1 - ox), cm(z1 - oz), cm(0.1), WHITE]
    for a, b in parts["stops"]:
        (x0, z0), (x1, z1) = xz(*a), xz(*b)
        paint2 += [cm(x0 - ox), cm(z0 - oz), cm(x1 - ox), cm(z1 - oz), cm(0.22), CONCRETE]
    P["paint"] = paint2
    for e, n, hd, size, kind in parts["arrows"]:
        marks2 += [cm(e), cm(-n), int(round(hd * 10)), int(round(size * 100)), kind]
    P["marks"] = marks2

    def flat(rows):
        out = []
        for r in rows:
            x, z = xz(r[0], r[1])
            out += [int(round(x * 10)), int(round(z * 10))] + [int(round(v * 10)) if isinstance(v, float) else v for v in r[2:]]
        return out
    P["cars"] += flat(parts["cars"])
    P["poles"] += flat(parts["poles"])
    P["trees"] += flat(parts["trees"])
    P["shrubs"] += flat(parts["shrubs"])
    P["signs"] += flat([parts["sign"]])
    P.setdefault("fixes", {})["entcentre"] = list(NEW[:5])

    MAP.write_text(json.dumps(data, separators=(",", ":")))
    print("Entertainment Centre car park: %d shapes of ground out, %d in (%d islands); %d bay and stop lines, %d arrows, %d cars, "
          "%d light poles, %d trees; road given back where the old one sat: %.0f m2; taken out from under it: %s" % (
              removed_ground, len(final) - len(keep), len(parts["islands"]), len(parts["bays"]) + len(parts["stops"]), len(parts["arrows"]),
              len(parts["cars"]), len(parts["poles"]), len(parts["trees"]), back_road.area, gone))
    return 0


if __name__ == "__main__":
    sys.exit(main())
