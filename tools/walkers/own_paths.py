#!/usr/bin/env python3
"""Where people walk on the footpaths we've laid ourselves, in place of the map's (town3d/inverloch-walks.json). Run it after inverloch_walks.py, which only knows the map's, and before inverloch_steps.js:

    python3 tools/walkers/own_paths.py            # writes the file, and its ?v= in app.html

Rainbow Park, by the barbecue shed (Rod's photos, 27 December 2026; the paths are in town3d/inverloch-bbq-shed.mjs). The map's footpath ran past the shed's corner, 3 m from where it is,
and its path along the shed's open side went through the pergola. TAKE says which of the map's lines go, by their ends; PUT is what's walked instead. An end within 15 cm of a join joins it.
"""
import hashlib
import json
import math
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FILE, APP = ROOT / "town3d/inverloch-walks.json", ROOT / "app.html"

TAKE = [[(-111.6, -235.6), (-121.2, -214.0)], [(-142.4, -182.0), (-121.2, -214.0)], [(-116.4, -212.4), (-101.6, -222.0)]]
CROSS, FORK, CORNER, SOUTH, PARK = (-111.6, -235.6), (-114.2, -231.5), (-122.8, -213.6), (-142.4, -182.0), (-101.6, -222.0)
BEND = (-105.4, -220.3)
PUT = [
    [CROSS, (-112.4, -234.0), FORK],
    [FORK, (-117.9, -227.4), (-119.8, -223.7), (-121.0, -220.5), (-121.9, -217.4), CORNER],                                      # along the street, past the shed's garden
    [SOUTH, (-131.9, -199.6), (-124.3, -211.3), CORNER],                                                                          # and by the coloured fence
    [FORK, (-111.6, -230.3), (-109.3, -227.0), (-107.2, -223.4), BEND],                                                          # the short cut to the crossing
    [(-112.6, -207.3), (-110.0, -209.0), (-107.9, -209.9), (-105.8, -211.3), (-104.2, -213.0), (-103.9, -215.2), (-105.1, -216.9), (-105.8, -218.3), BEND],  # past the bins and round the shed's end
    [BEND, (-104.4, -221.2), PARK],
]


def points(line):
    x, z = line[2:4]
    p = [(x / 10, z / 10)]
    for i in range(4, len(line), 2):
        x, z = x + line[i], z + line[i + 1]
        p.append((x / 10, z / 10))
    return p


def main():
    d = json.loads(FILE.read_text())
    near = lambda a, b, r=.15: math.hypot(a[0] - b[0], a[1] - b[1]) < r  # noqa: E731
    lines, gone = [], 0
    for l in d["lines"]:
        p = points(l)
        if any(near(p[0], a) and near(p[-1], b) or near(p[0], b) and near(p[-1], a) for a, b in TAKE):
            gone += 1
        else:
            lines.append(l)
    have = [points(l) for l in lines]
    if any(near(p[0], PUT[1][0]) and near(p[-1], PUT[1][-1]) for p in have):
        print("already done")
        return
    assert gone == len(TAKE), f"{gone} of the {len(TAKE)} lines were there"
    at = {}
    for l, p in zip(lines, have):
        at[l[0]], at[l[1]] = p[0], p[-1]

    def node(q):
        for n, p in at.items():
            if near(p, q):
                return n
        at[max(at) + 1] = q
        return max(at)
    for p in PUT:
        a, b = node(p[0]), node(p[-1])
        q = [(round(x * 10), round(z * 10)) for x, z in [at[a], *p[1:-1], at[b]]]
        flat = [a, b, *q[0]]
        for (px, pz), (x, z) in zip(q, q[1:]):
            flat += [x - px, z - pz]
        lines.append(flat)
    d["lines"] = lines
    text = json.dumps(d, separators=(",", ":"))
    FILE.write_text(text)
    v, app = hashlib.sha256(text.encode()).hexdigest()[:8], APP.read_text(encoding="utf8")
    app, n = re.subn(r"inverloch-walks\.json\?v=[0-9a-f]{8}", f"inverloch-walks.json?v={v}", app)
    assert n == 1
    APP.write_text(app, encoding="utf8")
    print(gone, "lines out,", len(PUT), "in;", len(lines), "lines, ?v=" + v)


if __name__ == "__main__":
    main()
