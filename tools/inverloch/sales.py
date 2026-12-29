#!/usr/bin/env python3
"""The properties for sale in Inverloch (Ash, 23 December 2026: "Add in the properties for sale with a for sale sign out the front of them.
Clicking on it when close should offer to go to the listing"): writes town3d/inverloch-sales.json from tools/inverloch/sales.csv.

To bring it up to date: change sales.csv (address, price, link and the agency it's listed with: one line each, only what's on the agency's own page or Homely; no
photos, no wording and no people's names; a new agency needs its colour in AGENCIES in town3d/inverloch-sales.mjs), set CHECKED to the day you read them, and run

    python3 tools/inverloch/sales.py            look up any new addresses, place every sign and write the list (and its ?v= in app.html)
    python3 tools/inverloch/sales.py --add      only place the addresses that are new in the csv: no sign that's already up moves
    python3 tools/inverloch/sales.py --homes    only build the homes that are new in sale-homes.json, and clear the made up ones on VACANT blocks: no sign moves
    python3 tools/inverloch/sales.py --agents   only bring the agencies up to date: no sign moves
    python3 tools/inverloch/sales.py --check    only check that the list matches the csv and every sign is somewhere sensible

Where each is comes from Esri's address search (kept in sales-places.json, so an address is only looked up once; never from a listing's own
map point, which is often another house), and each one's block from Vicmap Property (State of Victoria, CC BY 4.0), kept in the same file. The sign
stands on its own block, in front of the middle of its own house and as far from the neighbours' as it can be (Ash, 23 December 2026: "try to place the
for sale sign better, right now its hard to know which of 2 properities are for sale"), square to its street: off the road, the footpath and the drive
(the ground plan's grass, inverloch-surface), clear of buildings, trees and parked cars, and of the next sign. Needs shapely, numpy and Pillow.
Explore metres: x east, z south.
"""
import base64, csv, hashlib, json, math, re, sys, time, urllib.parse, urllib.request
from pathlib import Path
import numpy as np
from PIL import Image
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

CHECKED = "2026-12-23"
LATER = {a: "2026-12-25" for a in ("8 Capri Place", "8 Mangrove Drive", "27A Pier Road", "30 A'Beckett Street", "44 Lomandra Drive", "48 Cashin Street")}  # read after CHECKED: their cards say so
STANDS = {"30 A'Beckett Street": (-378.3, -386.5, -0.132),  # where a fence shuts off the whole front: against its street side, as an agent would (inverloch-abeckett-top.mjs, FENCES.lot30)
          "22 Williams Street": (-7.4, -531.3, -1.7), "4/20 Williams Street": (-12.9, -511.8, -1.7),
          "8/1 Beaton Place": (-170.85, -263.4, 1.435)}  # these two stood on the footpath: up against 22's front fence, and on the grass by the kerb in front of number 20
VACANT = {"8 Capri Place", "8 Mangrove Drive"}  # land for sale where the town has made up a house: it comes out (their listings, 25 December 2026; 8 Mangrove Drive is bare grass in the aerial of 13 May 2025 too)
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[1]; T3 = ROOT / "town3d"; OUT = T3 / "inverloch-sales.json"; PLACES = HERE / "sales-places.json"; DRIVES = T3 / "inverloch-driveways.json"
TOWN = json.loads((T3 / "town.json").read_text(encoding="utf8")); SURF = T3 / "inverloch-surface"; INDEX = json.loads((SURF / "index.json").read_text()); blocks = {}


def look_up(address):
    q = urllib.parse.urlencode(dict(SingleLine=f"{address}, Inverloch VIC 3996", f="json", maxLocations=1, outFields="Addr_type,Match_addr,DisplayX,DisplayY"))
    c = json.load(urllib.request.urlopen("https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?" + q, timeout=30))["candidates"]; time.sleep(.15)
    if not c or c[0]["score"] < 98 or c[0]["attributes"]["Addr_type"] not in ("PointAddress", "Subaddress"): sys.exit(f"{address}: no exact match, so it has no sign. Take it out of sales.csv or fix the address")
    g = c[0]["attributes"]; return {"match": g["Match_addr"], "lat": round(g["DisplayY"], 6), "lon": round(g["DisplayX"], 6)}


def block(at):
    """The property its address point is in: its outline in Explore metres (the smallest, where a unit's own block is inside the whole one's)."""
    q = urllib.parse.urlencode(dict(f="json", geometry=f"{at['lon']},{at['lat']}", geometryType="esriGeometryPoint", inSR=4326, outSR=4326, spatialRel="esriSpatialRelIntersects", returnGeometry="true", outFields="*"))
    d = json.load(urllib.request.urlopen("https://services-ap1.arcgis.com/P744lA0wf4LlBZ84/ArcGIS/rest/services/Vicmap_Property/FeatureServer/0/query?" + q, timeout=40)); time.sleep(.15); rings = []
    for f in d.get("features", []):
        for r in f["geometry"].get("rings", []): rings.append([[round((x - 145.73) * 87072, 1), round(-(y + 38.637) * 111008.5, 1)] for x, y in r])
    return min((r for r in rings if Polygon(r).buffer(0).area > 60), key=lambda r: Polygon(r).buffer(0).area, default=None)


def packed(key, k): return np.frombuffer(base64.b64decode(TOWN[key]), np.int16).reshape(-1, k).astype(float)


def ground(x, z):
    """What the ground plan paints here: "grass", "asphalt", "paving" or "" (the town's own ground colours)."""
    B, R = INDEX["block"], INDEX["res"]; r, c = math.floor(z / B), math.floor(x / B); k = f"{r}_{c}"
    if k not in blocks: blocks[k] = np.array(Image.open(SURF / f"{k}.webp").convert("RGB")) if k in INDEX["tiles"] else None
    if DRIVEN is not None and any(DRIVEN.geometries[i].contains(Point(x, z)) for i in DRIVEN.query(Point(x, z))): return "paving"  # (a home's own drive, HOMES)
    if blocks[k] is None: return ""
    p = blocks[k][min(R - 1, int((z - r * B) / B * R)), min(R - 1, int((x - c * B) / B * R))].astype(int); return "" if p.max() < 90 else ("grass", "asphalt", "paving")[int(p.argmax())]


# a street's name however it's written: "Tea Tree Crt", "Sandymount Avenue" and "Abeckett Street" are Tea Tree Court, Sandy Mount Avenue and A'Beckett Street
def plain(name): return re.sub(r"[^a-z]", "", re.sub(r"\bcrt\b", "court", name.lower()))


def street_of(address): return plain(re.sub(r"^(lot \d+, )?[\d/\-]+[a-z]?(/\d+)?\s+", "", address.lower()))


BUILT = [Polygon([(b["p"][i] / 10, b["p"][i + 1] / 10) for i in range(0, len(b["p"]), 2)]).buffer(0) for b in TOWN["buildings"]]
for h in packed("houses", 10):
    t, a, b = h[4] / 1800 * math.pi, h[2] / 20, h[3] / 20; c, s = math.cos(t), math.sin(t)
    BUILT.append(Polygon([(h[0] / 4 + u * a * c + v * b * s, h[1] / 4 - u * a * s + v * b * c) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]))

# The homes for sale that the town had nothing for (Ash, 23 December 2026: yes to "add houses to the 30 or so for sale blocks that don't have one ... I'd check first which ones are
# just land for sale"), from sale-homes.json. Each is laid out square to its street: origin is [x, z, degrees], and everything else is metres from there, u to the right as you look out of
# its front door... from the street, looking back at it, u runs to your right; v towards the street. parts: at [u, v, wide, deep, turned], and what the model's own houses have (storeys,
# roof 0 hipped 1 gabled 2 one slope 3 flat, wall and tile as in town.json); door: which window along the front it takes the place of. drives: four corners, the first two at the street
HOMES = json.loads((HERE / "sale-homes.json").read_text(encoding="utf8")); DRIVEN = None


def spot(home, u, v): x, z, a = home["origin"]; a = math.radians(a); return x + u * math.cos(a) + v * math.sin(a), z - u * math.sin(a) + v * math.cos(a)


def walls(home, part, out=0):
    """The corners of one part of a home, `out` metres bigger all round."""
    u, v, w, d, *t = part["at"]; t = math.radians(t[0] if t else 0); a, b = w / 2 + out, d / 2 + out
    return [spot(home, u + i * a * math.cos(t) + j * b * math.sin(t), v - i * a * math.sin(t) + j * b * math.cos(t)) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]


def street(x, z): return ground(x, z) == "asphalt" or any(l.distance(Point(x, z)) < max(w, 3 if c == 4 else 0) / 2 - .05 for l, w, c in NEARBY(x, z))  # (asphalt: a court's end is wider than its line)


def drive(home, quad):
    """A drive as it's laid: its four corners in the town, with the end at 60 (as far as it goes) brought back to the edge of the street. And whether it got there."""
    far = [k for k, (u, v) in enumerate(quad) if abs(v) == 60]
    if not far: return [spot(home, *q) for q in quad], False
    q = [list(c) for c in quad]
    for k in far:
        u = q[k][0]; way = 1 if q[k][1] > 0 else -1; v = [c[1] for c in quad if abs(c[1]) != 60][0]
        while abs(v) < 60 and not street(*spot(home, u, v)): v += .1 * way
        if abs(v) >= 60: sys.exit(f"a drive that never gets to a street: {quad}")
        q[k][1] = v
    return [spot(home, *c) for c in q], True


ROADS = [(LineString([(r[5][i] / 10, r[5][i + 1] / 10) for i in range(0, len(r[5]), 2)]), r[3] / 10, r[0]) for r in TOWN["roads"] if len(r[5]) >= 4 and r[0] < 6 and not r[2] & 1]; RT = STRtree([r[0] for r in ROADS])
NEARBY = lambda x, z: [ROADS[i] for i in RT.query(Point(x, z).buffer(12))]
LAID = {a: [drive(h, q) for q in h["drives"]] for a, h in HOMES.items()}; FIRST = len(TOWN["buildings"]); SHEDS = packed("houses", 10); NEW = unary_union([Polygon(walls(h, p)) for h in HOMES.values() for p in h["parts"]]); PAVED = unary_union([Polygon(q) for L in LAID.values() for q, _ in L])
GONE = [i for i, h in enumerate(SHEDS) if BUILT[FIRST + i].distance(NEW) < .8 and BUILT[FIRST + i].intersection(NEW).area > 1 and h[5] == 1]  # (sheds the town made up, where a real house goes)
for i in GONE: BUILT[FIRST + i] = Polygon([(9e5, 9e5), (9e5 + .1, 9e5), (9e5, 9e5 + .1)])
EMPTY = [i for a, at in json.loads(PLACES.read_text()).items() if a in VACANT for i, h in enumerate(SHEDS) if Polygon(at["block"]).buffer(0).contains(Point(h[0] / 4, h[1] / 4))]  # (what the town made up on blocks that are only land)
for i in EMPTY: BUILT[FIRST + i] = Polygon([(9e5, 9e5), (9e5 + .1, 9e5), (9e5, 9e5 + .1)])
CLEAR = [(h[0] / 4, h[1] / 4) for i, h in enumerate(SHEDS) if i in GONE or i in EMPTY] + [(t[0] / 4, t[1] / 4) for t in packed("trees", 3) if NEW.distance(Point(t[0] / 4, t[1] / 4)) < 1.1 or PAVED.distance(Point(t[0] / 4, t[1] / 4)) < .7]  # (and trees)
BUILT += [Polygon(walls(h, p)) for h in HOMES.values() for p in h["parts"]]
BT = STRtree(BUILT); CARS = STRtree([Point(*c[:2] / 4) for c in packed("cars", 4)]); TREES = STRtree([Point(*t[:2] / 4) for t in packed("trees", 3)])
NAMED = [(plain(TOWN["names"][r[4]]), LineString([(r[5][i] / 10, r[5][i + 1] / 10) for i in range(0, len(r[5]), 2)]), r[3] / 10, r[0]) for r in TOWN["roads"] if len(r[5]) >= 4]
PATHS = [(l, w) for _, l, w, c in NAMED if c >= 6]; STREETS = [(n, l, w) for n, l, w, c in NAMED if c <= 5]
DRIVEN = STRtree([Polygon(q) for L in LAID.values() for q, _ in L])


BEHIND = 16  # how far back from the road a small block's sign can be before it's "behind another house" (m)


def off(tree, p, far=30):
    """How far p is from the nearest of a tree's shapes (far, if none is within it)."""
    near = tree.query(p.buffer(far)); return min((float(tree.geometries[i].distance(p)) for i in near), default=far)


def row(r, x, z, yaw): return [r["address"], r["price"], r["link"], round(x, 1), round(z, 1), round(yaw, 3), r["agency"]] + ([LATER[r["address"]]] if r["address"] in LATER else [])


def place(address, at, taken):
    """Where its sign stands and which way it faces: (how bad, x, z, yaw, notes). yaw: the board's face looks at the street."""
    if address in STANDS: return (0, *STANDS[address], dict(by_hand=True))
    x, z = (at["lon"] - 145.73) * 87072, -(at["lat"] + 38.637) * 111008.5; home, name = Point(x, z), street_of(address); lot = Polygon(at["block"]).buffer(0)
    mine = [(l, w) for n, l, w in STREETS if n == name] or [(l, w) for _, l, w in STREETS]
    # its house: the biggest thing standing on its block (the address point, if the block's empty)
    own = [BUILT[i] for i in BT.query(lot) if BUILT[i].centroid.within(lot)]; house = max(own, key=lambda b: b.area) if own else None; mid = house.centroid if house else lot.centroid
    if min(l.distance(lot) for l, _ in mine) > 60: mine = [(l, w) for _, l, w in STREETS]  # (a newer end of the street that the town's map calls something else, or hasn't got)
    line, wide = min(mine, key=lambda q: q[0].distance(mid)); t0 = line.project(mid); inner = lot.buffer(-1.3); best = None
    if inner.is_empty: inner = lot
    sides = lot.exterior
    # square to the street, straight out the front of the house (at the end of a court, from the end of it), and a step either way
    q0 = line.interpolate(t0); far = math.hypot(mid.x - q0.x, mid.y - q0.y); nx, nz = (mid.x - q0.x) / far, (mid.y - q0.y) / far
    for along in [k * .5 * s for k in range(0, 31) for s in ((1, -1) if k else (1,))]:
        q = Point(q0.x - nz * along, q0.y + nx * along)
        ray = LineString([(q.x, q.y), (q.x + nx * 900, q.y + nz * 900)]); on = ray.intersection(inner)
        if on.is_empty: continue
        near = min(q.distance(Point(c)) for g in getattr(on, "geoms", [on]) for c in g.coords); wall = ray.intersection(house) if house else None; wall = q.distance(wall) if wall is not None and not wall.is_empty else near + 12
        for back in [near + .3 + k * .4 for k in range(0, 20)]:
            px, pz = q.x + nx * back, q.y + nz * back; P = Point(px, pz)
            if not inner.contains(P): continue
            vx, vz = -nz, nx; ends = [Point(px + vx * a, pz + vz * a) for a in (-1, 1)]; under = [ground(px + vx * a, pz + vz * a) for a in (-1, -.5, 0, .5, 1)]; hard = sum(g in ("asphalt", "paving") for g in under)
            built, car, tree = off(BT, P), off(CARS, P), off(TREES, P); path = min((l.distance(P) - w / 2 for l, w in PATHS if l.distance(P) < 20), default=20); road = min(l.distance(P) - w / 2 for _, l, w in STREETS)
            next_ = min((math.hypot(px - a, pz - b) for a, b in taken), default=99); edge = min(sides.distance(p) for p in ends); behind = max(0, back - wall + 1.8)
            others = min((float(BUILT[i].distance(P)) for i in BT.query(P.buffer(25)) if house is None or BUILT[i] is not house and not BUILT[i].centroid.within(lot)), default=25); mine_ = float(house.distance(P)) if house else 0
            bad = hard * 1.2 + max(0, 1.5 - built) * 6 + max(0, 2.4 - car) * 3 + max(0, 1.3 - tree) * 3 + max(0, 1.2 - path) * 6 + max(0, 2 - road) * 8 + max(0, 4 - next_) * 5 + behind * 3 + abs(along) * .3 + max(0, back - near - 2.2) * .12 + max(0, .6 - edge) * 5 + max(0, mine_ - others + 1) * .8
            if best is None or bad < best[0]: best = (bad, px, pz, math.atan2(-nx, -nz), dict(along=along, back=round(back - near, 1), hard=hard, built=round(built, 1), car=round(car, 1), tree=round(tree, 1), path=round(path, 1), road=round(road, 1), own=round(mine_, 1), next_door=round(others, 1), house=bool(house)))
    if best is None: sys.exit(f"{address}: nowhere on its block for a sign")
    # a unit behind another house (its block small and well back from the street): its sign stands at the street, as a real one does, with its number on it
    if re.match(r"lot |\d+[a-z]\b|\d+[a-z]?/", address.lower()) and lot.area < 1200 and best[4]["road"] > BEHIND:
        ux, uz = -nz, nx; found = None
        for along in [k * .5 * s for k in range(0, 41) for s in ((1, -1) if k else (1,))]:
            for back in (wide / 2 + 5.4, wide / 2 + 6, wide / 2 + 4.8, wide / 2 + 6.8, wide / 2 + 4.2):
                px, pz = q0.x + ux * along + nx * back, q0.y + uz * along + nz * back; P = Point(px, pz); hard = sum(ground(px + ux * a, pz + uz * a) in ("asphalt", "paving") for a in (-1, -.5, 0, .5, 1))
                path = min((l.distance(P) - w / 2 for l, w in PATHS if l.distance(P) < 20), default=20); road = min(l.distance(P) - w / 2 for _, l, w in STREETS); next_ = min((math.hypot(px - a, pz - b) for a, b in taken), default=99)
                bad = hard * 1.2 + max(0, 1.5 - off(BT, P)) * 6 + max(0, 2.4 - off(CARS, P)) * 3 + max(0, 1.3 - off(TREES, P)) * 3 + max(0, 1.2 - path) * 6 + max(0, 2 - road) * 8 + max(0, 4 - next_) * 5 + abs(along) * .15 + abs(back - wide / 2 - 5.4) * .2
                if found is None or bad < found[0]: found = (bad, px, pz, math.atan2(-nx, -nz), dict(at_the_street=True, along=along, hard=hard, road=round(road, 1)))
        return found
    return best


def houses(rows, seen, signs):
    """The houses on those blocks, for town3d/inverloch-sale-houses.mjs to put a little more detail on (Ash, 23 December 2026: "try to render the houses that
    are for sale in a little more detail"): [where it is in town.json's list, its ten numbers there, what's along its front, its letterbox]. Along its front:
    [from, to, 1 or 2], in tenths of a metre from its middle: 1 where a drive runs up to it, 2 where there's some other paving or something stands in the way.
    The letterbox, on the biggest house of a block only: [x, z, yaw] just inside the block, by the street, near the sign. Sheds are left as they are."""
    H, first, out = packed("houses", 10), len(TOWN["buildings"]), []
    for r, sign in zip(rows, signs):
        lot = Polygon(seen[r["address"]]["block"]).buffer(0); own = sorted((int(i) - first for i in BT.query(lot) if first <= i < first + len(H) and BUILT[i].centroid.within(lot) and H[i - first][5] != 1), key=lambda i: -BUILT[i + first].area)
        for n, i in enumerate(own):
            if any(o[0] == i for o in out): continue
            h = H[i]; x, z, hw, hd, t = h[0] / 4, h[1] / 4, h[2] / 20, h[3] / 20, h[4] / 1800 * math.pi; c, s = math.cos(t), math.sin(t); at = lambda a, b: (x + a * c + b * s, z - a * s + b * c); hard = lambda a, b: ground(*at(a, b)) in ("asphalt", "paving")
            kinds, step = [], .2
            for k in range(int(hw * 2 / step) + 1):
                a = -hw + k * step; near = sum(hard(a, hd + b) for b in (.4, .7, 1.0)) >= 2; stands = any(BUILT[j].contains(Point(at(a, hd + b))) for b in (.4, 1.2, 2) for j in BT.query(Point(at(a, hd + b))) if j != i + first)
                kinds.append(2 if stands else 1 if near and all(hard(a, hd + b) for b in (1.6, 2.6, 3.6, 4.8)) else 2 if near else 0)
            runs, k = [], 0
            while k < len(kinds):
                j = k
                while j < len(kinds) and kinds[j] == kinds[k]: j += 1
                if kinds[k]: runs.append([round((-hw + k * step) * 10), round((-hw + (j - 1) * step) * 10), kinds[k]])
                k = j
            out.append([i, [int(v) for v in h], runs, letterbox(lot, sign) if n == 0 else 0])
    return out


def homes(rows, seen, signs):
    """HOMES for the page: [address, [x, z, degrees], parts, the paving that isn't a drive to the street (four corners each), letterbox]."""
    out = []
    for r, sign in zip(rows, signs):
        a = r["address"]
        if a not in HOMES: continue
        h = HOMES[a]; lot = Polygon(seen[a]["block"]).buffer(0)
        for p in h["parts"]:
            if Polygon(walls(h, p)).difference(lot).area > .5: print(f"  {a}: a wall is over its boundary")
            for i in BT.query(Polygon(walls(h, p, .3))):
                if i < FIRST + len(SHEDS) and BUILT[i].intersection(Polygon(walls(h, p, .3))).area > .01: print(f"  {a}: it runs into what's next door")
        out.append([a, h["origin"], h["parts"], [[[round(v, 2) for v in c] for c in q] for q, far in LAID[a] if not far], letterbox(lot, sign)])
    return out


def lay():
    """The drives that reach a street, in inverloch-driveways.json (`sale`: the same rows as `join`): seven points along the garage, seven along the street.
    (Its colours are light as the page adds it up, not as you'd mix it: 105, 95, 75 is the 0xaca494 of paving() in inverloch-sale-houses.mjs)"""
    cm = lambda A, B: [v for k in range(7) for v in (round((A[0] + (B[0] - A[0]) * k / 6) * 100), round((A[1] + (B[1] - A[1]) * k / 6) * 100))]; plan = json.loads(DRIVES.read_text())
    plan["sale"] = [[[87, 35, 25] if HOMES[a].get("drive") == "red" else [105, 95, 75], 3, cm(q[3], q[2]), cm(q[0], q[1])] for a, L in LAID.items() for q, far in L if far]; return json.dumps(plan, separators=(",", ":"))


def letterbox(lot, sign):
    """Just inside the street edge of the block, a couple of metres along from the sign: [x, z, yaw], or 0 if there's nowhere good."""
    x, z, yaw = sign; nx, nz = math.sin(yaw), math.cos(yaw); best = None
    if not lot.contains(Point(x, z)): return 0
    for side in [k * .25 * s for k in range(6, 25) for s in (1, -1)]:
        ax, az = x + nz * side, z - nx * side; ray = LineString([(ax, az), (ax + nx * 25, az + nz * 25)]).intersection(lot.exterior)
        if ray.is_empty or not lot.contains(Point(ax, az)): continue
        out = min(Point(ax, az).distance(Point(g.coords[0])) for g in getattr(ray, "geoms", [ray])) - .45; px, pz = ax + nx * out, az + nz * out; P = Point(px, pz)
        if out < -.2 or not lot.contains(P) or ground(px, pz) in ("asphalt", "paving"): continue
        clear = min(off(BT, P) - 1, off(CARS, P) - 2.2, off(TREES, P) - .8, min((l.distance(P) - w / 2 for l, w in PATHS if l.distance(P) < 20), default=20) - .4, min(l.distance(P) - w / 2 for _, l, w in STREETS) - .8, lot.exterior.distance(P) - .3)
        if clear < 0: continue
        bad = abs(side) + .5 * abs(out)
        if best is None or bad < best[0]: best = (bad, px, pz)
    return [round(best[1], 1), round(best[2], 1), round(yaw, 3)] if best else 0


def packed_json(d): return json.dumps(d, separators=(",", ":"), ensure_ascii=False).replace("],[", "],\n[") + "\n"


def stamped(html, text): return re.sub(r"inverloch-sales\.json\?v=\w+", f"inverloch-sales.json?v={hashlib.md5(text.encode()).hexdigest()[:8]}", html)


def agents():
    """Who each is listed with, on the list as it stands: where the signs are isn't worked out again, so none moves."""
    d = json.loads(OUT.read_text(encoding="utf8")); who = {r["address"]: r["agency"] for r in csv.DictReader(open(HERE / "sales.csv", encoding="utf8"))}
    if sorted(who) != sorted(s[0] for s in d["sales"]): sys.exit("sales.csv has other addresses than the list: run this without --agents")
    d["sales"] = [s[:6] + [who[s[0]]] + s[7:] for s in d["sales"]]; text = packed_json(d); OUT.write_text(text, encoding="utf8"); app = ROOT / "app.html"; app.write_text(stamped(app.read_text(encoding="utf8"), text), encoding="utf8")


def add():
    """Signs for the addresses that are new in the csv, on the end of the list as it stands (Ash, 25 December 2026: yes to signs for the ones the listings Worker found that had none)."""
    d = json.loads(OUT.read_text(encoding="utf8")); have = {s[0] for s in d["sales"]}; rows = list(csv.DictReader(open(HERE / "sales.csv", encoding="utf8"))); new = [r for r in rows if r["address"] not in have]; seen = json.loads(PLACES.read_text())
    if have - {r["address"] for r in rows}: sys.exit("some on the list aren't in sales.csv now: run this without --add")
    for r in new:
        at = seen.get(r["address"]) or look_up(r["address"]); at["block"] = at.get("block") or block(at); seen[r["address"]] = at
        if not at["block"]: sys.exit(f"{r['address']}: no property there")
        bad, x, z, yaw, why = place(r["address"], at, [(s[3], s[4]) for s in d["sales"]]); d["sales"].append(row(r, x, z, yaw)); print(f"  {r['address']}: {bad:.1f} {why}")
    dress = [r for r in new if r["address"] not in VACANT]; signs = {s[0]: s[3:6] for s in d["sales"]}; done = {h[0] for h in d["houses"]}
    d["houses"] += [h for h in houses(dress, seen, [signs[r["address"]] for r in dress]) if h[0] not in done]
    PLACES.write_text(json.dumps(seen, separators=(",", ":")).replace("},", "},\n") + "\n"); text = packed_json(d); OUT.write_text(text, encoding="utf8"); app = ROOT / "app.html"; app.write_text(stamped(app.read_text(encoding="utf8"), text), encoding="utf8"); print(len(new), "added,", len(d["sales"]), "in all")


def cleared(html):
    """app.html with its line for what makes way for the homes: the trees and made up sheds where they and their drives go, and the made up houses on VACANT blocks."""
    lat, lon = lambda z: round(-38.637 - z / 111008.5, 8), lambda x: round(145.73 + x / 87072, 8)
    new, n = re.subn(r"(for \(const \[lat, lon\] of )\[.*?\](\) clearLatLon\.push\(\{ lat, lon, r: 0\.16 \}\); // the homes for sale)", lambda m: m[1] + json.dumps([[lat(z), lon(x)] for x, z in CLEAR]) + m[2], html)
    if n != 1: sys.exit("app.html has lost its line for what makes way for the homes for sale")
    return new


def paved(html, plan): return re.sub(r"inverloch-driveways\.json\?v=\w+", f"inverloch-driveways.json?v={hashlib.sha256(plan.encode()).hexdigest()[:8]}", html)


def turf(html):
    """Grass over the drive, path and garden bed the town made up for those houses, up to the block's own boundary (the crossover outside it is real), and app.html asking for the new ground."""
    seen, touched = json.loads(PLACES.read_text()), []; B, R = INDEX["block"], INDEX["res"]
    for a in sorted(VACANT & set(seen)):
        lot = Polygon(seen[a]["block"]).buffer(0); x0, z0, x1, z1 = lot.bounds
        for r in range(math.floor(z0 / B), math.floor(z1 / B) + 1):
            for c in range(math.floor(x0 / B), math.floor(x1 / B) + 1):
                k = f"{r}_{c}"; f = SURF / f"{k}.webp"
                if k not in INDEX["tiles"]: continue
                im = np.array(Image.open(f).convert("RGB")); at = lambda q, o: (q - o * B) / B * R; bare = []
                for j in range(max(0, int(at(z0, r))), min(R, int(at(z1, r)) + 1)):
                    for i in range(max(0, int(at(x0, c))), min(R, int(at(x1, c)) + 1)):
                        p = Point(c * B + (i + .5) * B / R, r * B + (j + .5) * B / R)
                        if tuple(im[j, i]) != (255, 0, 0) and lot.contains(p): bare.append((j, i, lot.exterior.distance(p)))
                if not any(d > .6 for _, _, d in bare): continue  # (done already: only the soft edge is left)
                for j, i, d in bare: w = min(1, d / .6); im[j, i] = np.round(im[j, i] * (1 - w) + np.array([255, 0, 0]) * w)
                Image.fromarray(im).save(f, lossless=True, quality=100, method=6); touched.append(k)
    if touched:
        INDEX["made"] = hashlib.sha256(b"".join((SURF / f"{n}.webp").read_bytes() for n in INDEX["tiles"])).hexdigest()[:12]; t = json.dumps(INDEX, separators=(",", ":")); (SURF / "index.json").write_text(t)
        html, n = re.subn(r"inverloch-surface/index\.json\?v=[0-9a-f]+", "inverloch-surface/index.json?v=" + hashlib.sha256(t.encode()).hexdigest()[:8], html); assert n == 1
    print("turfed:", ", ".join(touched) or "nothing new"); return html


def add_homes():
    """The homes that are new in sale-homes.json, and their drives, on the end of what's there (Ash, 25 December 2026: yes to a house at 48 Cashin Street and none on the two blocks of land)."""
    d = json.loads(OUT.read_text(encoding="utf8")); seen = json.loads(PLACES.read_text()); have = {h[0] for h in d["homes"]}; signs = {s[0]: s[3:6] for s in d["sales"]}; rows = [{"address": a} for a in HOMES if a not in have]
    d["homes"] += homes(rows, seen, [signs[r["address"]] for r in rows]); d["houses"] = [h for h in d["houses"] if h[0] not in EMPTY]; text, plan, app = packed_json(d), lay(), ROOT / "app.html"
    OUT.write_text(text, encoding="utf8"); DRIVES.write_text(plan); app.write_text(turf(cleared(paved(stamped(app.read_text(encoding="utf8"), text), plan))), encoding="utf8"); print(", ".join(r["address"] for r in rows) or "none", "added,", len(EMPTY), "made up houses and sheds off blocks of land")


def build():
    rows = list(csv.DictReader(open(HERE / "sales.csv", encoding="utf8"))); seen = json.loads(PLACES.read_text()) if PLACES.exists() else {}
    for r in rows:
        if r["address"] not in seen: seen[r["address"]] = look_up(r["address"])
        if "block" not in seen[r["address"]]:
            seen[r["address"]]["block"] = block(seen[r["address"]])
            if not seen[r["address"]]["block"]: sys.exit(f"{r['address']}: no property there")
    seen = {r["address"]: seen[r["address"]] for r in rows}; PLACES.write_text(json.dumps(seen, separators=(",", ":")).replace("},", "},\n") + "\n"); taken, out, atstreet = [], [], []
    for r in rows:
        bad, x, z, yaw, why = place(r["address"], seen[r["address"]], taken); taken.append((x, z)); out.append(row(r, x, z, yaw))
        if why.get("at_the_street"): atstreet.append(r["address"])
        if bad > 3: print(f"  look at {r['address']}: {bad:.1f} {why}")
    print("  behind another house, so at the street:", ", ".join(atstreet))
    dress = [(r, o[3:6]) for r, o in zip(rows, out) if r["address"] not in VACANT]; detail = houses([r for r, _ in dress], seen, [o for _, o in dress]); print(" ", len(detail), "of their houses get more detail,", sum(bool(h[3]) for h in detail), "with a letterbox,", sum(any(q[2] == 1 for q in h[2]) for h in detail), "with a drive up to the front")
    return packed_json({"checked": CHECKED, "sales": out, "houses": detail, "homes": homes(rows, seen, [o[3:6] for o in out])})


if __name__ == "__main__":
    if "--agents" in sys.argv: sys.exit(agents())
    if "--add" in sys.argv: sys.exit(add())
    if "--homes" in sys.argv: sys.exit(add_homes())
    text, plan, app = build(), lay(), ROOT / "app.html"; html = app.read_text(encoding="utf8"); new = cleared(paved(stamped(html, text), plan))
    if "--check" in sys.argv: sys.exit(0 if text == OUT.read_text(encoding="utf8") and plan == DRIVES.read_text() and new == html else "these aren't what sales.csv and sale-homes.json make: run this without --check")
    OUT.write_text(text, encoding="utf8"); DRIVES.write_text(plan); app.write_text(new, encoding="utf8"); f = json.loads(text)
    print(len(f["sales"]), "properties,", len(f["homes"]), "homes built for them,", len(GONE), "sheds and", len(CLEAR) - len(GONE), "trees out of the way,", len(text), "bytes")
