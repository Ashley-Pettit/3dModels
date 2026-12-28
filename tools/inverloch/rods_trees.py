#!/usr/bin/env python3
"""Scrub, trees and paths in town3d/town.json for the places Rod photographed on 26 December 2026.

    python3 tools/inverloch/rods_trees.py

- Trees: every place on Rod's list (town3d/inverloch-rods-list.mjs) can export SCRUB, a list of [x, z, tenths of a metre high, kind]. They go on the end of the town's own list (or where they were last time), which is six bytes
  a tree (x and z in quarter metres, how tall, what kind), so they're drawn in batches with the rest. TAKEN is rings to take the town's own trees out of first, for a place that has other ones there.
- Lines: the town's paths and its jetty, moved on to where they are on the state's aerial photo. Each is looked for by its old line, so it doesn't matter if its number changes.

What it put in is kept in rods_trees.json, so running it again takes that out first: twice is the same as once. Raises town.json's ?v= and what the kerbs' plan says it came from."""
import base64, hashlib, json, re, struct, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]; TOWN = ROOT / "town3d/town.json"; KERBS = ROOT / "town3d/inverloch-kerbs-plan.json"; APP = ROOT / "app.html"; KEPT = Path(__file__).with_suffix(".json")
# what: (roads or piers, how it was, how it is). Tenths of a metre: x, z, x, z ...
# the town's own trees that stood somewhere no tree could: two up through a roof (1115, -612 and 624, -665), two in the middle of Albert Ruttle Drive (27 December 2026), a dark conifer against the
# builders' containers at Thompson Reserve and a big one in front of the police station's sign, neither in Rod's photos (28 December 2026)
STRAY = [(1115.25, -612), (624.5, -665.5), (-3713.75, 1204), (-3860, 1218.75), (739, -1218.25), (-240, -654.25)]
LINES = [
    # the park by the jetty: the path from the car park round to the bowls club, and the one down the car park's edge (the two meet on the straight, or there's a notch where they join)
    ("roads", [2954, -1685, 2932, -1718, 2931, -1778, 2895, -1868, 2864, -1883, 2759, -1901, 2661, -1930, 2589, -1980, 2471, -2079],
     [2993, -1650, 2974, -1679, 2953, -1709, 2940, -1745, 2928, -1785, 2915, -1820, 2902, -1850, 2882, -1875, 2852, -1888, 2810, -1894, 2750, -1898, 2705, -1908, 2655, -1930, 2612, -1949, 2589, -1980, 2471, -2079]),
    ("roads", [3044, -1371, 3049, -1405, 3005, -1607, 2954, -1685], [3044, -1371, 3049, -1405, 3005, -1607, 3003, -1635, 2993, -1650]),
    # the timber jetty: down the middle of its deck (town3d/inverloch-jetty.mjs), for the people and gulls the town puts on it
    ("piers", [3809, -1167, 3595, -1133, 3518, -1172, 3450, -1366], [3830, -1167, 3601, -1138, 3533, -1180, 3510, -1240, 3465, -1375]),
]


def main():
    places = json.loads(subprocess.run(["node", "--input-type=module", "-e", f"import {{ PLACES }} from {json.dumps((ROOT / 'town3d/inverloch-rods-list.mjs').as_uri())}; console.log(JSON.stringify(Object.entries(PLACES).filter(([, p]) => p.SCRUB || p.TAKEN).map(([n, p]) => [n, p.SCRUB || [], p.TAKEN || []])))"], capture_output=True, text=True, check=True).stdout)
    text = TOWN.read_text(encoding="utf8"); town = json.loads(text); same = json.dumps(town, separators=(",", ":"), ensure_ascii=False)
    assert same == text or same + "\n" == text, "town.json isn't written the way this writes it"
    raw = base64.b64decode(town["trees"]); trees = [raw[i:i + 6] for i in range(0, len(raw), 6)]; kept = json.loads(KEPT.read_text()) if KEPT.exists() else {"in": "", "out": []}
    was = base64.b64decode(kept["in"]); mine = {was[i:i + 6] for i in range(0, len(was), 6)}
    # (they go back where they were in the list: what another tool put on after them stays after them)
    last = max((i for i, t in enumerate(trees) if t in mine), default=None); after = None if last is None else next((t for t in trees[last + 1:] if t not in mine), None); trees = [t for t in trees if t not in mine]
    # (what it took out goes back where it was, first)
    for i, t in sorted(kept["out"]): trees.insert(i, base64.b64decode(t))
    rings = [r for _, _, taken in places for r in taken] + [[(x + a, z + b) for a, b in ((-.6, -.6), (.6, -.6), (.6, .6), (-.6, .6))] for x, z in STRAY]; out = []
    def within(r, x, z):
        k = False
        for (ax, az), (bx, bz) in zip(r, r[-1:] + r[:-1]):
            if (az > z) != (bz > z) and x < (bx - ax) * (z - az) / (bz - az) + ax: k = not k
        return k
    for i, t in enumerate(trees):
        x, z = (v / 4 for v in struct.unpack("<hh", t[:4]))
        if any(within(r, x, z) for r in rings): out.append([i, base64.b64encode(t).decode()])
    gone = {i for i, _ in out}; trees = [t for i, t in enumerate(trees) if i not in gone]; there = set(trees)
    new = []
    for name, scrub, _ in places:
        for x, z, h, k in scrub:
            t = struct.pack("<hhBB", round(x * 4), round(z * 4), h, k)
            if t not in there: there.add(t); new.append(t)
    at = trees.index(after) if after in there and after not in new else len(trees); town["trees"] = base64.b64encode(b"".join(trees[:at] + new + trees[at:])).decode(); town["counts"]["trees"] = len(trees) + len(new)
    for what, a, b in LINES:
        L = [r[5] if what == "roads" else r for r in town[what]]; at = [i for i, l in enumerate(L) if l == a or l == b]; assert len(at) == 1, f"{what} {a[:4]}: found {len(at)}"
        if what == "roads": town[what][at[0]][5] = b
        else: town[what][at[0]] = b
    KEPT.write_text(json.dumps({"in": base64.b64encode(b"".join(new)).decode(), "out": out}, separators=(",", ":")) + "\n")
    TOWN.write_text(json.dumps(town, separators=(",", ":"), ensure_ascii=False) + ("\n" if text.endswith("\n") else ""), encoding="utf8")
    v = hashlib.sha256(TOWN.read_bytes()).hexdigest()[:8]; KERBS.write_text(re.sub(r'"town":"\w+"', f'"town":"{v}"', KERBS.read_text(encoding="utf8"), count=1), encoding="utf8")
    app = APP.read_text(encoding="utf8"); app, n = re.subn(r'(src: TOWN3D \+ "inverloch-model[^\n]*?pre: \["town\.json\?v=)\w+', lambda q: q[1] + v, app); assert n == 1
    app = re.sub(r"(inverloch-kerbs-plan\.json\?v=)\w+", lambda q: q[1] + hashlib.sha256(KERBS.read_bytes()).hexdigest()[:8], app); APP.write_text(app, encoding="utf8")
    print(f"{len(new)} trees in ({', '.join(f'{n} {len(s)}' for n, s, _ in places)}), {len(out)} of the town's own out, {len(LINES)} lines; town.json ?v={v}")


if __name__ == "__main__": sys.exit(main())
