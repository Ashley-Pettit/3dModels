#!/usr/bin/env python3
"""The homes for sale in Moorooka: writes town3d/moorooka-sales.json from tools/moorooka/sales.csv. The signs, the card and the pink pins are Inverloch's
(town3d/inverloch-sales.mjs; Ash, 23 December 2026: "Add in the properties for sale with a for sale sign out the front of them. Clicking on it when close should
offer to go to the listing"). Only the list and where each sign stands are Moorooka's own.

To do the list again:
  1. Look through what's for sale in Moorooka on the agencies' own pages, Domain and Homely, and open every listing. Homely goes on showing homes long after they've gone (on 24 December
     2026 it still had one that sold that March), so one that's only there and isn't new needs a second page that agrees.
  2. sales.csv has a line for each: the address as listed, the price or guide word for word (nothing, if it only says For Sale), the link, the day you opened it, and the agency it's listed with
     (a new one needs its line in CONTACTS in town3d/inverloch-sales.mjs, for the card's Call, Email and Website). Nothing else from the listing: no photos, wording, agent's name, or whether anyone lives there. Leave out what's sold, withdrawn, off-market or under offer, land with no home on it, and any
     with no address.
  3. python3 tools/moorooka/sales.py                    place every sign and write the list (and its ?v= in app.html)
     python3 tools/moorooka/sales.py --draw <folder>    the same, and draw a plan of each home's block to look over
     python3 tools/moorooka/sales.py --check            only say whether the list is still what the csv and the ground make
  4. node --test tools/test-inverloch-moorooka-sales.mjs
Run it again after the ground changes too (the driveways, footpaths or car parks in town3d/moorooka/surface): a sign that was on grass may not be any more.

Nothing's looked up anywhere else: each address and its block are in town3d/moorooka/council/lots.json (Brisbane City Council's property boundaries, CC BY 4.0). A house's sign stands on
its own block, in front of the middle of its own house and square to its street. A unit's stands just inside the front of the whole complex, at the street, with the unit's number on it.
Either way it's on grass (the ground plan's), clear of buildings, fences, trees, parked cars and what stands in the front yard, where you can see it from the street: over or past the
front walls and hedges (MOO_LITE in app.html) and out from behind low trees. Where a wall shuts off the whole front lawn, it stands against the wall's street side.
Explore metres: x east, z south. Needs shapely, numpy and Pillow.
"""
import base64, csv, hashlib, json, math, re, sys
from datetime import date
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[1]; MOO = ROOT / "town3d/moorooka"; OUT = ROOT / "town3d/moorooka-sales.json"
TOWN = json.loads((MOO / "town.json").read_text(encoding="utf8")); LOTS = json.loads((MOO / "council/lots.json").read_text(encoding="utf8")); SX, SZ = TOWN["meta"]["size"]
SHORT = dict(Street="St", Road="Rd", Avenue="Ave", Terrace="Tce", Drive="Dr", Place="Pl", Outlook="Otlk", Crescent="Cres", Grove="Gr", Parade="Pde", Lane="Lane", Way="Way")  # (as council writes them)
WIDE = 1.8  # the board (BOARD.w in inverloch-sales.mjs)


def packed(key, k): return np.frombuffer(base64.b64decode(TOWN[key]), "<i2").reshape(-1, k).astype(float)


def shape(polys):
    """One of lots.json's shapes: [[ring, hole, ...], ...], each ring decimetres as a first point and then steps."""
    return unary_union([Polygon(*[q[0], q[1:]]).buffer(0) for q in ([np.cumsum(np.array(r, float).reshape(-1, 2), 0) / 10 for r in p] for p in polys)])


def block(address):
    """The block an address is on, and its own building if it's a unit (None for a house). A unit's block is the whole complex: lot 0 on the same plan."""
    *front, kind = address.split(); name = " ".join(front + [SHORT.get(kind, kind)])
    for r in LOTS["lots"]:
        if r[0] == name: return shape(r[5]), None
    for r in LOTS["strata"]:
        if r[0] == name:
            whole = [q[5] for q in LOTS["lots"] if q[2] == r[2] and q[1] == "0"]
            if whole: return unary_union([shape(w) for w in whole]), shape(r[5])
    sys.exit(f"{address} isn't in council's property file, so there's no telling where its block is. Check the address, or leave it out of sales.csv")


tiles = {}


def ground(x, z):
    """What the ground plan has here: "grass", "asphalt", "concrete" or "" (something else)."""
    c, r = int((x + SX / 2) // (SX / 16)), int((z + SZ / 2) // (SZ / 16))
    if (r, c) not in tiles: f = MOO / f"surface/{r}_{c}.webp"; tiles[r, c] = np.array(Image.open(f).convert("RGB")) if f.exists() else None
    t = tiles[r, c]
    if t is None: return "grass"
    p = t[min(1023, int(((z + SZ / 2) / (SZ / 16) - r) * 1024)), min(1023, int(((x + SX / 2) / (SX / 16) - c) * 1024))]; return ("grass", "asphalt", "concrete")[int(p.argmax())] if p.max() > 128 else ""


def buildings():
    b, i, out = np.frombuffer(base64.b64decode(TOWN["buildings"]), "<i2").astype(float), 0, []
    while i < len(b):
        n = int(b[i]); q = b[i + 7:i + 7 + 2 * n].reshape(-1, 2) / 10; i += 7 + 2 * n
        if n > 2: out.append(Polygon(q).buffer(0))
    return [p for p in out if p.area > 0]


def yard():
    """What stands in the yards (yards.bin): each thing's ground, a low front fence's line, and a front garden bed's."""
    out, low, y = [], [], np.frombuffer((MOO / "yards.bin").read_bytes(), "<i2").reshape(-1, 6).astype(float)
    for k, x, z, a, p, q in y:
        if k == 13: low.append(LineString([(x / 10, z / 10), (p / 10, q / 10)]))
        elif k == 12: a = math.radians(a / 10); out.append(LineString([(x / 10, z / 10), (x / 10 + math.sin(a) * p / 100, z / 10 + math.cos(a) * p / 100)]).buffer(.55))
        elif k in (1, 2): out.append(Point(x / 10, z / 10).buffer(max(p, q) / 200 + .8))
        else: out.append(Point(x / 10, z / 10).buffer({4: 1.8, 9: 2, 14: 1.6, 8: 1.3, 5: 1.5, 3: 1.4, 6: 1}.get(int(k), .4)))
    return out, low


def fronts():
    """The front walls, hedges and rail fences off Street View (MOO_LITE in app.html, drawn by townHousesLite): each stretch that's there, its height, and whether you can see through it."""
    text = (ROOT / "app.html").read_text(encoding="utf8"); a = text.index("const MOO_LITE = [") + 17; text = re.sub(r"//[^\n]*", "", text[a:text.index("\n  ];", a)] + "\n]"); out = []
    for h in json.loads(re.sub(r",(\s*[\]}])", r"\1", re.sub(r"([{,]\s*)([A-Za-z]+):", r'\1"\2":', text))):
        if not h.get("f") or h.get("strip"): continue
        N, S = np.array(h["N"]), np.array(h["S"]); L = float(np.hypot(*(S - N))); u = (S - N) / L; n = np.array([u[1], -u[0]]); A, B = h.get("from", 0), h.get("to", L); at, runs = A, []; d = h.get("d")
        for c in sorted([*h.get("c", []), *([h["gap"]] if h.get("gap") else []), *([d] if d and d[2] >= 0 and d[1] > A + .3 and d[0] < B - .3 else [])], key=lambda c: c[0]):
            if c[0] > at + .2: runs.append((at, min(c[0], B)))
            at = max(at, c[1])
        if B > at + .2: runs.append((at, B))
        for p, q in runs: out.append((LineString([N + u * p + n * .25, N + u * q + n * .25]), h["f"][2], h["f"][0] == "t"))
    return out


def canopy(size):
    """How far out a tree's leaves reach at the height of the board, by its kind and height (the model's own shapes: H1 in moorooka-model.js). 0 where they're all well above it."""
    kind, h = int(size) // 256, int(size) % 256 / 10
    if kind == 6: return .8 * h
    if kind == 5: return .2 * h if .14 * h < 1.6 else 0
    if kind == 1: return .47 * h * math.sqrt(max(0, 1 - ((.62 * h - 1.6) / (.3 * h)) ** 2)) if .32 * h < 1.9 else 0
    return 0


def car(x, z, a, *_): a = math.radians(a / 10); s, c = math.sin(a), math.cos(a); return Polygon([(x / 4 + s * u + c * v, z / 4 + c * u - s * v) for u, v in ((2.3, .95), (2.3, -.95), (-2.3, -.95), (-2.3, .95))])


ROADS = [(TOWN["names"][r[4]] if 0 <= r[4] < len(TOWN["names"]) else "", LineString(np.array(r[5], float).reshape(-1, 2) / 10), r[3] / 10) for r in TOWN["roads"] if len(r[5]) >= 4 and r[0] < 6]
THINGS, LOW = yard(); FRONTS = fronts(); BUILT, FENCES = STRtree(buildings()), STRtree([LineString([f[:2], f[2:]]) for f in packed("fences", 4) / 10])
CARS, TRUNKS, STREETS = STRtree([car(*c) for c in packed("cars", 4)]), packed("trees", 3), STRtree([l.buffer(w / 2, cap_style="flat") for _, l, w in ROADS]); TREES = STRtree([Point(x / 4, z / 4).buffer(max(.15, canopy(k))) for x, z, k in TRUNKS])
# what's in the way of seeing a board, and how much of it that hides: all of it, or as much as stands up past its bottom edge
HIDES = [(g, 1) for t in (BUILT, FENCES) for g in t.geometries] + [(g, .7) for g in CARS.geometries] + [(g, 1 if canopy(t[2]) else .3) for g, t in zip(TREES.geometries, TRUNKS)] + [(g, .25) for g in THINGS] + [(g, .4) for g in LOW] + [(g, min(1, max(0, h - .75) / .6)) for g, h, clear in FRONTS if not clear]
HIDERS = STRtree([g for g, _ in HIDES]); THINGS, LOW = STRtree(THINGS), STRtree(LOW + [g for g, *_ in FRONTS])


def off(tree, s, far=30): return min((float(tree.geometries[i].distance(s)) for i in tree.query(s.buffer(far))), default=far)


def hidden(x, z, nx, nz):
    """How much of a board can't be seen by people going past, 0 to 1: looked at from 8 m out, square on across its width, and from 30 degrees either side."""
    looks = [(d, 0) for d in (-.8, 0, .8)] + [(0, a) for a in (-math.pi / 6, math.pi / 6)]; total = 0
    for d, a in looks:
        vx, vz = nx * math.cos(a) + nz * math.sin(a), nz * math.cos(a) - nx * math.sin(a); px, pz = x + nz * d, z - nx * d; look = LineString([(px + vx * .15, pz + vz * .15), (px + vx * 8, pz + vz * 8)])
        total += min(1, sum(HIDES[i][1] for i in HIDERS.query(look) if HIDES[i][1] and HIDERS.geometries[i].intersects(look)))
    return total / len(looks)


def place(address, taken):
    """Where its sign stands and which way it looks: (how bad, x, z, yaw, notes). It looks straight out at its street."""
    lot, unit = block(address); name = address.split(" ", 1)[1]; mine = [(l, w) for n, l, w in ROADS if n == name and l.distance(lot) < 25]
    if not mine: sys.exit(f"{address}: its block isn't on {name} in the town's streets")
    own = [BUILT.geometries[i] for i in BUILT.query(lot) if BUILT.geometries[i].centroid.within(lot)]; house = None if unit else max(own, key=lambda b: b.area, default=None); inner = lot.buffer(-.9)
    # where along its street to stand it: out the front of the middle of the house, or up to 12 m along; for a unit, anywhere the complex fronts the street, the nearer its own building the better
    aim = (house or unit or lot).centroid; best = None; next_door = STRtree([BUILT.geometries[i] for i in BUILT.query(lot.buffer(30)) if not BUILT.geometries[i].centroid.within(lot)])
    if not unit: l = min(mine, key=lambda q: q[0].distance(aim)); mine, t0 = [l], l[0].project(aim)
    for line, wide, t in [(l, w, t) for l, w in mine for t in (np.arange(0, l.length + .01, .5) if unit else t0 + np.arange(-12, 12.1, .5))]:
        if not 0 <= t <= line.length or line.interpolate(t).distance(lot) > wide / 2 + 20: continue
        q, a, b = line.interpolate(t), line.interpolate(max(0, t - 2)), line.interpolate(min(line.length, t + 2)); ux, uz = (b.x - a.x) / a.distance(b), (b.y - a.y) / a.distance(b); along = aim.distance(q) - min(l.distance(aim) for l, _ in mine) if unit else abs(t - t0)
        side = 1 if ux * (aim.y - q.y) - uz * (aim.x - q.x) > 0 else -1; nx, nz = -uz * side, ux * side  # (in from the street)
        ray = LineString([(q.x, q.y), (q.x + nx * 60, q.y + nz * 60)]); on = ray.intersection(inner)
        if on.is_empty: continue
        near = min(q.distance(Point(c)) for g in getattr(on, "geoms", [on]) for c in g.coords)
        if near > wide / 2 + 20: continue  # (the back of the block, past somebody else's)
        wall = min((q.distance(Point(c)) for i in BUILT.query(ray) for g in [BUILT.geometries[i].intersection(ray)] if not g.is_empty for h in getattr(g, "geoms", [g]) for c in h.coords), default=99)
        for k in range(0, 14):
            back = near + k * .4; px, pz = q.x + nx * back, q.y + nz * back; P = Point(px, pz)
            if not inner.contains(P) or back > wall - 1.2: continue
            board = LineString([(px + ux * d, pz + uz * d) for d in (-WIDE / 2, WIDE / 2)])
            hard = sum(ground(px + ux * d + nx * e, pz + uz * d + nz * e) != "grass" for d in (-1.1, -.55, 0, .55, 1.1) for e in (-.25, .25))
            gap = dict(built=off(BUILT, board), fence=off(FENCES, board), car=off(CARS, board), tree=off(TREES, board), thing=off(THINGS, board), low=off(LOW, board), road=off(STREETS, board), edge=float(lot.exterior.distance(board) if lot.geom_type == "Polygon" else 9))
            room = min((math.hypot(px - x, pz - z) for x, z in taken), default=99); shut = hidden(px, pz, -nx, -nz)
            bad = hard * 1.5 + max(0, 1.2 - gap["built"]) * 8 + max(0, .5 - gap["fence"]) * 12 + max(0, .7 - gap["car"]) * 8 + max(0, 1 - gap["tree"]) * 5 + max(0, .4 - gap["thing"]) * 10 + max(0, .35 - gap["low"]) * 10 + max(0, 2.5 - gap["road"]) * 8 + max(0, .4 - gap["edge"]) * 8 \
                + max(0, 4 - room) * 6 + shut * 9 + along * (.12 if unit else .3) + (back - near) * (.5 if unit else .25) + max(0, (float(house.distance(P)) if house else 0) - off(next_door, P, 25) + 1) * .8
            if best is None or bad < best[0]: best = (bad, px, pz, math.atan2(-nx, -nz), dict(unit=bool(unit), along=round(float(along), 1), back=round(back - near + .9, 1), hard=hard, hidden=round(shut, 2), room=round(room, 1), **{k: round(v, 1) for k, v in gap.items()}, house=bool(house)))
    if best is None: sys.exit(f"{address}: nowhere on its block for a sign")
    # the whole of its front lawn is behind a wall: the sign stands against the wall's street side, as a real one does (the wall's a quarter of a metre in from the front of the block)
    if best[4]["hidden"] > .3:
        for wall, h, clear in FRONTS:
            if clear or h < .9 or wall.length < 2 or not lot.buffer(.1).contains(wall): continue
            (ax, az), (bx, bz) = wall.coords; ux, uz = (bx - ax) / wall.length, (bz - az) / wall.length; line, wide = min(mine, key=lambda q: q[0].distance(wall)); q = line.interpolate(line.project(wall.centroid)); side = 1 if (q.x - ax) * -uz + (q.y - az) * ux > 0 else -1; nx, nz = -uz * side, ux * side  # (out to the street)
            for t in np.arange(1, wall.length - .99, .25):
                px, pz = ax + ux * t + nx * .16, az + uz * t + nz * .16; board = LineString([(px + ux * d, pz + uz * d) for d in (-WIDE / 2, WIDE / 2)])
                if not lot.contains(board) or line.distance(board) > wide / 2 + 20: continue
                bad = hidden(px, pz, nx, nz) * 9 + max(0, .7 - off(CARS, board)) * 8 + abs(line.project(Point(px, pz)) - line.project(aim)) * .3 + max(0, 2 - off(STREETS, board)) * 8
                if bad < best[0]: best = (bad, px, pz, math.atan2(nx, nz), dict(unit=bool(unit), on_the_wall=h, hidden=round(hidden(px, pz, nx, nz), 2), road=round(off(STREETS, board), 1), house=bool(house)))
    return best


def draw(folder, address, x, z, yaw):
    """A plan of the block and its sign, 24 pixels a metre, north up: the block in blue, buildings brown, fences red, front walls and hedges orange, trees green (as far out as their leaves come down to the board), cars and what's in the yard grey, the sign pink."""
    k, half = 24, 18; im = Image.new("RGB", (2 * half * k, 2 * half * k)); g = ImageDraw.Draw(im); at = lambda X, Z: ((X - x + half) * k, (Z - z + half) * k); box = Point(x, z).buffer(half * 1.5); colour = {"grass": "#a9c78a", "asphalt": "#8b8f94", "concrete": "#d9d4c8", "": "#cdbb95"}
    for i in range(0, 2 * half * k, 5):
        for j in range(0, 2 * half * k, 5): g.rectangle([i, j, i + 5, j + 5], fill=colour[ground(x - half + (i + 2) / k, z - half + (j + 2) / k)])
    line = lambda s, c, w: [g.line([at(*p) for p in q.coords], fill=c, width=w) for q in getattr(s, "geoms", [s])]; fill = lambda p, c, o: [g.polygon([at(*q) for q in r.exterior.coords], fill=c, outline=o) for r in getattr(p, "geoms", [p])]
    for i in BUILT.query(box): fill(BUILT.geometries[i], "#8c6b52", "#4d392a")
    for i in CARS.query(box): fill(CARS.geometries[i], "#5b6570", "#20262c")
    for i in THINGS.query(box): fill(THINGS.geometries[i], "#b9b2a5", "#777777")
    for i in FENCES.query(box): line(FENCES.geometries[i], "#c62828", 4)
    for i in LOW.query(box): line(LOW.geometries[i], "#ff9800", 5)
    for w, h, clear in FRONTS:
        if w.distance(box) == 0: u, v = at(*w.interpolate(.5, normalized=True).coords[0]); g.text((u, v), f"{'rails' if clear else 'wall'} {h}", fill="#000000")
    for i in TREES.query(box): fill(TREES.geometries[i], "#1b6b2c", "#0c3a16")
    line(block(address)[0].boundary, "#1565c0", 4); s, c = math.sin(yaw), math.cos(yaw); g.line([at(x + c * d, z - s * d) for d in (-WIDE / 2, WIDE / 2)], fill="#e0317f", width=9); g.line([at(x, z), at(x + s * 1.6, z + c * 1.6)], fill="#e0317f", width=4)
    g.rectangle([0, 0, 2 * half * k, 22], fill="#ffffff"); g.text((6, 5), f"{address}   ({x:.1f}, {z:.1f})", fill="#000000"); im.save(Path(folder) / (re.sub(r"[^\w]+", "-", address) + ".png"))


def build(folder=None):
    rows, taken, out = list(csv.DictReader(open(HERE / "sales.csv", encoding="utf8"))), [], []
    for r in rows:
        date.fromisoformat(r["checked"]); bad, x, z, yaw, why = place(r["address"], taken); taken.append((x, z)); out.append([r["address"], r["price"], r["link"], round(x, 1), round(z, 1), round(yaw, 3), r["agency"]])
        if folder: print(f"  {r['address']}: {bad:.1f} {why}"); draw(folder, r["address"], x, z, yaw)
        elif bad > 3: print(f"  look at {r['address']}: {bad:.1f} {why}")
    # (the card has one date for the whole list, so it's the oldest: it never says a price is newer than it is)
    return json.dumps({"checked": min(r["checked"] for r in rows), "sales": out}, separators=(",", ":"), ensure_ascii=False).replace("],[", "],\n[") + "\n"


if __name__ == "__main__":
    folder = sys.argv[sys.argv.index("--draw") + 1] if "--draw" in sys.argv else None
    if folder: Path(folder).mkdir(parents=True, exist_ok=True)
    text, app = build(folder), ROOT / "app.html"; html = app.read_text(encoding="utf8"); new, n = re.subn(r"moorooka-sales\.json\?v=\w+", f"moorooka-sales.json?v={hashlib.md5(text.encode()).hexdigest()[:8]}", html)
    if n != 1: sys.exit("app.html has lost its line for Moorooka's homes for sale")
    if "--check" in sys.argv: sys.exit(0 if OUT.exists() and text == OUT.read_text(encoding="utf8") and new == html else "this isn't what sales.csv and the ground make now: run it without --check")
    OUT.write_text(text, encoding="utf8"); app.write_text(new, encoding="utf8"); f = json.loads(text); print(len(f["sales"]), "homes for sale, checked", f["checked"] + ",", len(text), "bytes")
