"""Move the street list's Reilly Street (town3d/town.json) onto the middle of its two lanes along the shops, as the town centre
draws it (app.html, reillyLayout): a footpath under the verandahs, angle parking, then a lane each way (Ash, 6 December 2026).
The mapped line runs down the middle of the whole width, so traffic drove in the parking. Run once; it prints the new
town.json?v= for app.html.   Usage: python3 tools/town/inverloch_reilly.py [town3d/town.json]"""
import hashlib, json, math, sys

path = sys.argv[1] if len(sys.argv) > 1 else "town3d/town.json"
# Reilly Street in the town centre's own metres (INV_TOWN), from A'Beckett Street north, and the shopfronts on its east side
REILLY = [[31.7, 37.4], [32.1, 32.5], [32.9, 26.8], [38.7, -17.1], [39.1, -20.0], [43.2, -51.1], [44.2, -59.3]]
FRONT = [[38.6, 24.8], [44.0, -11.5]]
ramp = lambda v, lo, hi: max(0.0, min(1.0, (v - lo) / (hi - lo)))
# town centre metres to the model's (app.html townLL, then the model's origin and metres per degree)
to_model = lambda x, z: ((145.72774 + x / (111320 * math.cos(38.63351 * math.pi / 180)) - 145.73) * 87072,
                         -((-38.63351 - z / 110540) + 38.637) * 111008.5)


def middle(x, z, ux, uz):
    """The lanes' middle at (x, z) on the line heading (ux, uz): the same edges reillyLayout gives that frame."""
    (ax, az), (bx, bz) = FRONT
    fl = math.hypot(bx - ax, bz - az)
    qx, qz = -(bz - az) / fl, (bx - ax) / fl
    to_front = (ax - x) * qx + (az - z) * qz
    sx, sz = (qx, qz) if to_front > 0 else (-qx, -qz)            # towards the shops
    shops, park, wide = ramp(z, -22, -12), min(ramp(z, -15, -10), 1 - ramp(z, 17, 23)), min(ramp(z, -30, -11), 1 - ramp(z, 17, 23))
    E = 5 + (abs(to_front) - 3.9 - 5) * shops
    P, W = 5.4 * park, -5 + (E - 12 + 5) * wide
    d = (W + E - P) / 2
    return x + sx * d, z + sz * d


pts = []
for (x0, z0), (x1, z1) in zip(REILLY, REILLY[1:]):
    L = math.hypot(x1 - x0, z1 - z0)
    ux, uz = (x1 - x0) / L, (z1 - z0) / L
    n = max(1, math.ceil(L / 4))
    for k in range(n):
        x, z = x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n
        if not pts:
            pts.append((x, z))   # (where it meets A'Beckett Street, as mapped)
        elif z > -42:
            pts.append(middle(x, z, ux, uz))

town = json.load(open(path, encoding="utf-8"))
name = town["names"].index("Reilly Street")
row = next(r for r in town["roads"] if r[4] == name and abs(r[5][0] / 10 + 165) < 1 and abs(r[5][1] / 10 + 350) < 1)
first = (row[5][0], row[5][1])
model = [first] + [tuple(round(v * 10) for v in to_model(x, z)) for x, z in pts[1:]]
# keep the mapped line from where the new one rejoins it (the first point north of the town centre)
rest = [(row[5][i], row[5][i + 1]) for i in range(2, len(row[5]), 2)]
row[5] = [v for p in model + rest for v in p]
out = json.dumps(town, separators=(",", ":"), ensure_ascii=False)
open(path, "w", encoding="utf-8").write(out)
print("Reilly Street now", len(row[5]) // 2, "points; town.json?v=" + hashlib.sha256(out.encode("utf-8")).hexdigest()[:8])
