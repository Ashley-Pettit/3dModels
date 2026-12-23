#!/usr/bin/env python3
"""The properties for sale in Inverloch (Ash, 23 December 2026: "Add in the properties for sale with a for sale sign out the front of them.
Clicking on it when close should offer to go to the listing"): writes town3d/inverloch-sales.json from tools/inverloch/sales.csv.

To bring it up to date: change sales.csv (address, price, link: one line each, only what's on the agency's own page or Homely; no photos, no
wording and no people's names), set CHECKED to the day you read them, and run

    python3 tools/inverloch/sales.py            look up any new addresses, place every sign and write the list (and its ?v= in app.html)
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

CHECKED = "2026-12-23"
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[1]; T3 = ROOT / "town3d"; OUT = T3 / "inverloch-sales.json"; PLACES = HERE / "sales-places.json"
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
    if blocks[k] is None: return ""
    p = blocks[k][min(R - 1, int((z - r * B) / B * R)), min(R - 1, int((x - c * B) / B * R))].astype(int); return "" if p.max() < 90 else ("grass", "asphalt", "paving")[int(p.argmax())]


# a street's name however it's written: "Tea Tree Crt", "Sandymount Avenue" and "Abeckett Street" are Tea Tree Court, Sandy Mount Avenue and A'Beckett Street
def plain(name): return re.sub(r"[^a-z]", "", re.sub(r"\bcrt\b", "court", name.lower()))


def street_of(address): return plain(re.sub(r"^(lot \d+, )?[\d/\-]+[a-z]?(/\d+)?\s+", "", address.lower()))


BUILT = [Polygon([(b["p"][i] / 10, b["p"][i + 1] / 10) for i in range(0, len(b["p"]), 2)]).buffer(0) for b in TOWN["buildings"]]
for h in packed("houses", 10):
    t, a, b = h[4] / 1800 * math.pi, h[2] / 20, h[3] / 20; c, s = math.cos(t), math.sin(t)
    BUILT.append(Polygon([(h[0] / 4 + u * a * c + v * b * s, h[1] / 4 - u * a * s + v * b * c) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]))
BT = STRtree(BUILT); CARS = STRtree([Point(*c[:2] / 4) for c in packed("cars", 4)]); TREES = STRtree([Point(*t[:2] / 4) for t in packed("trees", 3)])
ROADS = [(plain(TOWN["names"][r[4]]), LineString([(r[5][i] / 10, r[5][i + 1] / 10) for i in range(0, len(r[5]), 2)]), r[3] / 10, r[0]) for r in TOWN["roads"] if len(r[5]) >= 4]
PATHS = [(l, w) for _, l, w, c in ROADS if c >= 6]; STREETS = [(n, l, w) for n, l, w, c in ROADS if c <= 5]


BEHIND = 16  # how far back from the road a small block's sign can be before it's "behind another house" (m)


def off(tree, p, far=30):
    """How far p is from the nearest of a tree's shapes (far, if none is within it)."""
    near = tree.query(p.buffer(far)); return min((float(tree.geometries[i].distance(p)) for i in near), default=far)


def place(address, at, taken):
    """Where its sign stands and which way it faces: (how bad, x, z, yaw, notes). yaw: the board's face looks at the street."""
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
        lot = Polygon(seen[r["address"]]["block"]).buffer(0); own = sorted((int(i) - first for i in BT.query(lot) if i >= first and BUILT[i].centroid.within(lot) and H[i - first][5] != 1), key=lambda i: -BUILT[i + first].area)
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


def build():
    rows = list(csv.DictReader(open(HERE / "sales.csv", encoding="utf8"))); seen = json.loads(PLACES.read_text()) if PLACES.exists() else {}
    for r in rows:
        if r["address"] not in seen: seen[r["address"]] = look_up(r["address"])
        if "block" not in seen[r["address"]]:
            seen[r["address"]]["block"] = block(seen[r["address"]])
            if not seen[r["address"]]["block"]: sys.exit(f"{r['address']}: no property there")
    seen = {r["address"]: seen[r["address"]] for r in rows}; PLACES.write_text(json.dumps(seen, separators=(",", ":")).replace("},", "},\n") + "\n"); taken, out, atstreet = [], [], []
    for r in rows:
        bad, x, z, yaw, why = place(r["address"], seen[r["address"]], taken); taken.append((x, z)); out.append([r["address"], r["price"], r["link"], round(x, 1), round(z, 1), round(yaw, 3)])
        if why.get("at_the_street"): atstreet.append(r["address"])
        if bad > 3: print(f"  look at {r['address']}: {bad:.1f} {why}")
    print("  behind another house, so at the street:", ", ".join(atstreet))
    detail = houses(rows, seen, [o[3:6] for o in out]); print(" ", len(detail), "of their houses get more detail,", sum(bool(h[3]) for h in detail), "with a letterbox,", sum(any(q[2] == 1 for q in h[2]) for h in detail), "with a drive up to the front")
    return json.dumps({"checked": CHECKED, "sales": out, "houses": detail}, separators=(",", ":"), ensure_ascii=False).replace("],[", "],\n[") + "\n"


if __name__ == "__main__":
    text = build()
    if "--check" in sys.argv: sys.exit(0 if text == OUT.read_text(encoding="utf8") else "inverloch-sales.json isn't what sales.csv makes: run this without --check")
    OUT.write_text(text, encoding="utf8"); stamp = hashlib.md5(text.encode()).hexdigest()[:8]; app = ROOT / "app.html"; html = app.read_text(encoding="utf8")
    new = re.sub(r"inverloch-sales\.json\?v=\w+", f"inverloch-sales.json?v={stamp}", html); app.write_text(new, encoding="utf8") if new != html else None
    print(len(json.loads(text)["sales"]), "properties,", len(text), "bytes, v", stamp)
