"""Moves some of Inverloch's cars off the streets and into its car parks (Ash, 30 December 2026: "take some of the cars that are parked on streets and move them into the carparks or car
spots around town. move around 20-30% or so"). One street car in four goes, evenly all over town: of each four that stand near each other, the one nearest a corner. For each, a car comes back
in a car park, in a place that had one before the parked cars were thinned out (invFewerCars in app.html), so every spot has been tried. The car parks fill evenly, and the total stays the same.

Open a local copy of the town with every car in it (in the built page, `globalThis.anFewerCars = null`, and make BS a global: `const BS = window.BS = {`), then in the console:
copy(JSON.stringify(BS.town.pair.cur.parkedCarBlockers().map(c => [c.id[0], c.id[1], c.heading])))
Save that as cars.json, then: python3 tools/town/street_cars.py cars.json [share, 0.25]
It prints INV_CAR_MOVES for app.html: `from`, the street cars that go, and `to`, the car park ones that come back, each by the car's id in quarter metres."""
import json, math, pathlib, re, struct, subprocess, sys
ROOT = pathlib.Path(__file__).parents[2]; share = float(sys.argv[2]) if len(sys.argv) > 2 else .25
town = json.loads((ROOT / "town3d/town.json").read_text()); wider = json.loads((ROOT / "town3d/wider/town.json").read_text()); N = town["names"]
pairs = lambda q: [(q[i] / 10, q[i + 1] / 10) for i in range(0, len(q), 2)]
S = [(c, w / 20, N[n] if isinstance(n, int) and n >= 0 else n or "", pairs(p)) for c, _, _, w, n, p in town["roads"] + wider["roads"] if c <= 3 and len(p) > 3]
S += [(3, 3, "", pairs([x, z, *p])) for x, z, p in wider["join"]]  # (where a street carries on past the first model's edge)
# marked places that aren't in inverloch-lots.mjs: x and z from and to
MARKED = {"A'Beckett Street's angled bays": (-150, -65, -356, -343), "The Hub's bays on A'Beckett Street": (-235, -185, -368, -357), "Williams Street's angled bays": (-52, -42, -412, -380),
          "FoodWorks": (-145, -90, -440, -398), "Environment Centre": (-112, -80, -250, -228), "Eagles Nest": (-5320, -5265, 3535, 3590)}
# spots that stay empty: a car across the one beside it, the surf club's ute, a street car's flank, at a petrol pump, and where What's new and the start put you down
KEEP = [(-111.7, -350.2), (-2430.3, 1020.8), (-306.7, 83.1), (-51, -593), (-99.4, -348.5), (-96.3, -348.1), (-84, -346.4), (-80.9, -345.9), (-5319.9, 3565.9), (-227.3, -364.6), (-132.5, -414)]

f32 = lambda v: struct.unpack("f", struct.pack("f", v))[0]
def thinned(x, z):  # invFewerCars
    n = math.sin(f32(x) * 37.719 + f32(z) * 9.151) * 24634.6345; return n - math.floor(n) < .475
def seg(x, z, A, B):
    dx, dz = B[0] - A[0], B[1] - A[1]; L = dx * dx + dz * dz or 1; k = max(0, min(1, ((x - A[0]) * dx + (z - A[1]) * dz) / L)); return math.hypot(A[0] + dx * k - x, A[1] + dz * k - z), math.atan2(dx, dz)
def street(x, z):  # the nearest one: how far past its edge, its name and which way it runs
    best = (9e9, "", 0)
    for _, half, name, p in S:
        for A, B in zip(p, p[1:]):
            if min(A[0], B[0]) - 40 > x or max(A[0], B[0]) + 40 < x or min(A[1], B[1]) - 40 > z or max(A[1], B[1]) + 40 < z: continue
            d, a = seg(x, z, A, B)
            if d - half < best[0]: best = (d - half, name, a)
    return best
ends = {}
for _, _, _, p in S:
    for A, B in zip(p, p[1:]):
        for P, Q in ((A, B), (B, A)): ends.setdefault((round(P[0]), round(P[1])), set()).add(round(math.atan2(Q[0] - P[0], Q[1] - P[1]) / .6))
CORNERS = [k for k, v in ends.items() if len(v) > 2]
BAYS = json.loads(subprocess.run(["node", "--input-type=module", "-e", """import { LOTS } from "./town3d/inverloch-lots.mjs"; import { RAMP_LOT, bays } from "./town3d/inverloch-streets.mjs";
console.log(JSON.stringify([...LOTS, RAMP_LOT].flatMap(l => l.rows.flatMap(r => bays(r).map(b => { const s = r.long ? b.length / 2 - 3 : 0; return [l.name || "Boat ramp", b.mid[0] + b.dir[0] * s, b.mid[1] + b.dir[1] * s]; })))))"""], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
def park(x, z):
    for n, a, b in BAYS:
        if math.hypot(a - x, b - z) < 1: return n
    return next((n for n, (x0, x1, z0, z1) in MARKED.items() if x0 < x < x1 and z0 < z < z1), None)

on, lots = [], {}
for x, z, h in json.load(open(sys.argv[1])):
    n = park(x, z); out = thinned(x, z)
    if n: lots.setdefault(n, ([], []))[out].append((x, z)); continue
    off, name, a = street(x, z); along = abs((h - a + math.pi / 2) % math.pi - math.pi / 2) < .45
    if out or off > .6 or not along or name == "A'Beckett Street" and -235 < x < -65: continue  # (A'Beckett Street's own bays run along both sides there)
    on.append((x, z))
# evenly: along a curve that keeps neighbours together, one of each four
def morton(p):
    a, b, k = int((p[0] + 8000) / 8), int((p[1] + 8000) / 8), 0
    for i in range(12): k |= (a >> i & 1) << 2 * i | (b >> i & 1) << 2 * i + 1
    return k
safe = lambda p: all(abs((v * 4) % 1 - .5) > .02 for v in p)  # (its id is a whole number of quarter metres: not one that could round either way)
corner = lambda p: min(math.dist(p, c) for c in CORNERS)
on.sort(key=morton); want = round(len(on) * share); gone = []
for i in range(want):
    four = [p for p in on[round(i * len(on) / want):round((i + 1) * len(on) / want)] if safe(p)]
    if four: gone.append(min(four, key=corner))
spare = {n: sorted((p for p in t if safe(p) and all(math.dist(p, k) > .5 for k in KEEP)), key=lambda p: math.sin(p[0] * 12.9898 + p[1] * 78.233) * 43758.5453 % 1) for n, (_, t) in lots.items()}
full = {n: len(a) for n, (a, _) in lots.items()}; size = {n: len(a) + len(b) for n, (a, b) in lots.items()}; back = []
while len(back) < len(gone):  # the emptiest next, by how many of its cars are there
    n = min((n for n in spare if spare[n]), key=lambda n: (full[n] / size[n], -size[n], n)); back.append(spare[n].pop()); full[n] += 1
for n in sorted(size, key=lambda n: -size[n]): print(f"{n}: {len(lots[n][0])} to {full[n]} of {size[n]}", file=sys.stderr)
print(f"{len(on)} on streets, {len(gone)} of them go ({len(gone) / len(on):.0%}); car parks {sum(len(a) for a, _ in lots.values())} to {sum(full.values())}", file=sys.stderr)
js = lambda L: "[" + ", ".join(f"{math.floor(x * 4 + .5)},{math.floor(z * 4 + .5)}" for x, z in sorted(L)) + "]"
print("const INV_CAR_MOVES = { from: " + js(gone) + ",\n    to: " + js(back) + " };")
