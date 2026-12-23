#!/usr/bin/env python3
"""The properties for sale in Inverloch (Ash, 23 December 2026: "Add in the properties for sale with a for sale sign out the front of them.
Clicking on it when close should offer to go to the listing"): writes town3d/inverloch-sales.json from tools/inverloch/sales.csv.

To bring it up to date: change sales.csv (address, price, link: one line each, only what's on the agency's own page or Homely; no photos, no
wording and no people's names), set CHECKED to the day you read them, and run

    python3 tools/inverloch/sales.py            look up any new addresses, place every sign and write the list (and its ?v= in app.html)
    python3 tools/inverloch/sales.py --check    only check that the list matches the csv and every sign is somewhere sensible

Where each is comes from Esri's address search (kept in sales-places.json, so an address is only looked up once; never from a listing's own
map point, which is often another house). The sign stands just inside the front boundary, square to its street: off the road, the footpath and
the drive (the ground plan's grass, inverloch-surface), clear of buildings, trees and parked cars, and of the next sign. Needs shapely, numpy and Pillow.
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


def off(tree, p, far=30):
    """How far p is from the nearest of a tree's shapes (far, if none is within it)."""
    near = tree.query(p.buffer(far)); return min((float(tree.geometries[i].distance(p)) for i in near), default=far)


def place(address, at, taken):
    """Where its sign stands and which way it faces: (x, z, yaw, notes). yaw: the board's face looks at the street."""
    x, z = (at["lon"] - 145.73) * 87072, -(at["lat"] + 38.637) * 111008.5; home, name = Point(x, z), street_of(address)
    mine = [(l, w) for n, l, w in STREETS if n == name]
    if not mine: sys.exit(f"{address}: no street called {name} in town.json")
    line, wide = min(mine, key=lambda q: q[0].distance(home)); far = line.distance(home)
    best = None
    for along in [k * .5 * s for k in range(0, 25) for s in ((1, -1) if k else (1,))]:
        # square to the street, from where it's nearest the house, and a step either way
        t = line.project(home) + along
        if not 0 <= t <= line.length: continue
        q = line.interpolate(t); e = line.interpolate(min(line.length, t + .5)); d = line.interpolate(max(0, t - .5)); ux, uz = e.x - d.x, e.y - d.y; n = math.hypot(ux, uz) or 1
        nx, nz = -uz / n, ux / n
        if (x - q.x) * nx + (z - q.y) * nz < 0: nx, nz = -nx, -nz
        for back in [wide / 2 + 5.6 + k * .4 * s for k in range(0, 12) for s in ((1, -1) if k else (1,))]:
            if back < wide / 2 + 2.2 or back > max(far - 1, wide / 2 + 3): continue
            px, pz = q.x + nx * back, q.y + nz * back; P = Point(px, pz); vx, vz = -nz, nx  # (along the board)
            under = [ground(px + vx * a, pz + vz * a) for a in (-1, -.5, 0, .5, 1)]; hard = sum(g in ("asphalt", "paving") for g in under)
            built, car, tree = off(BT, P), off(CARS, P), off(TREES, P); path = min((l.distance(P) - w / 2 for l, w in PATHS if l.distance(P) < 20), default=20); road = min(l.distance(P) - w / 2 for _, l, w in STREETS)
            next_ = min((math.hypot(px - a, pz - b) for a, b in taken), default=99)
            bad = hard * 2 + max(0, 1.6 - built) * 6 + max(0, 2.6 - car) * 3 + max(0, 1.5 - tree) * 3 + max(0, 1.4 - path) * 6 + max(0, 2 - road) * 6 + max(0, 4 - next_) * 5 + abs(along) * .06 + abs(back - wide / 2 - 5.6) * .12
            if best is None or bad < best[0]: best = (bad, px, pz, math.atan2(-nx, -nz), dict(back=round(back - wide / 2, 1), hard=hard, built=round(built, 1), car=round(car, 1), tree=round(tree, 1), path=round(path, 1), road=round(road, 1)))
    return best


def build():
    rows = list(csv.DictReader(open(HERE / "sales.csv", encoding="utf8"))); seen = json.loads(PLACES.read_text()) if PLACES.exists() else {}
    for r in rows:
        if r["address"] not in seen: seen[r["address"]] = look_up(r["address"])
    seen = {r["address"]: seen[r["address"]] for r in rows}; PLACES.write_text(json.dumps(seen, indent=1) + "\n"); taken, out = [], []
    for r in rows:
        bad, x, z, yaw, why = place(r["address"], seen[r["address"]], taken); taken.append((x, z)); out.append([r["address"], r["price"], r["link"], round(x, 1), round(z, 1), round(yaw, 3)])
        if bad > 1.5: print(f"  look at {r['address']}: {bad:.1f} {why}")
    return json.dumps({"checked": CHECKED, "sales": out}, separators=(",", ":"), ensure_ascii=False).replace("],[", "],\n[") + "\n"


if __name__ == "__main__":
    text = build()
    if "--check" in sys.argv: sys.exit(0 if text == OUT.read_text(encoding="utf8") else "inverloch-sales.json isn't what sales.csv makes: run this without --check")
    OUT.write_text(text, encoding="utf8"); stamp = hashlib.md5(text.encode()).hexdigest()[:8]; app = ROOT / "app.html"; html = app.read_text(encoding="utf8")
    new = re.sub(r"inverloch-sales\.json\?v=\w+", f"inverloch-sales.json?v={stamp}", html); app.write_text(new, encoding="utf8") if new != html else None
    print(len(json.loads(text)["sales"]), "properties,", len(text), "bytes, v", stamp)
