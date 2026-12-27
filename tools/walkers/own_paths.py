#!/usr/bin/env python3
"""Where people walk on the footpaths we've laid ourselves, in place of the map's (town3d/inverloch-walks.json). Run it after inverloch_walks.py, which only knows the map's, and before inverloch_steps.js:

    python3 tools/walkers/own_paths.py            # writes the file, and its ?v= in app.html

Rainbow Park, by the barbecue shed (Rod's photos, 27 December 2026; the paths are in town3d/inverloch-bbq-shed.mjs). The map's footpath ran past the shed's corner, 3 m from where it is,
and its path along the shed's open side went through the pergola. TAKE says which of the map's lines go, by their ends; PUT is what's walked instead. An end within 15 cm of a join joins it.

Reilly Street and Bayview Avenue, round the townhouses (more of his photos from that day; town3d/inverloch-townhouses.mjs): the map's path ran up the kerb, where there's grass now, and there was none
along Bayview Avenue. WAY is that place's, taken and put the same way.

The scout hall's corner across from them (more again; town3d/inverloch-reilly-verge.mjs): the map's footpath ran all down the reserve's side of Reilly Street, where there's none before the netball club's drive. DOWN
goes, CUT is the real one, along Bayview Avenue and across the corner, and what's left of DOWN starts at LEFT.

The gravel round the Recreation Reserve's oval (more again; town3d/inverloch-oval.mjs): the map's track runs within 45 cm of the fence that's there now, and of a pole of the net behind the east goals.
ROUND goes, and OVAL is the same two walks a couple of metres clear of them.

The Angling Club on The Esplanade (more again; town3d/inverloch-angling-shore.mjs): the shared path went 8 m too far down the lawn past it, and back up through the car park. SHARED is the whole of it from the
jetty's end, kept as far as TOILETS; CLUB is the real one from there, with a way off it to the club's east door and the two tracks down to the beach.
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
REILLY = [(-121.6, -618.8), (-140.4, -477.6)]
WAY = [[(-71.3, -610.9), (-84.2, -612.5), (-96.1, -614.1), (-108.0, -615.6), (-120.5, -617.2), (-121.5, -616.9), (-121.9, -616.1), (-123.1, -606.6), (-124.0, -599.7), (-124.8, -593.3), (-126.4, -589.2),
        (-128.5, -579.2), (-128.9, -576.0), (-129.5, -572.0), (-131.7, -554.0)]]     # (and on down Reilly Street as it was)
DOWN, LEFT = [(-138.8, -622.4), (-165.6, -407.6)], (-158.2, -461.9)
CUT = [(-210.4, -630.5), (-200.0, -628.9), (-190.0, -627.4), (-182.0, -626.4), (-172.0, -624.8), (-162.0, -623.3), (-158.4, -622.7), (-156.0, -621.5), (-147.5, -615.0), (-143.2, -611.6), (-141.4, -610.6), (-138.4, -610.1)]
ROUND = [[(-338.8, -616.0), (-227.6, -616.8)], [(-203.6, -605.2), (-288.8, -489.2)]]
OVAL = [[(-338.8, -616.0), (-337.6, -618.0), (-333.2, -621.3), (-330.0, -622.9), (-320.4, -627.1), (-316.0, -628.6), (-306.0, -629.0), (-295.2, -629.0), (-284.4, -629.1)],
        [(-284.4, -629.1), (-273.6, -628.6), (-262.0, -626.9), (-250.8, -623.9), (-241.0, -620.3), (-233.6, -618.2), (-228.4, -617.4), (-227.6, -616.8)],
        [(-203.6, -605.2), (-204.8, -604.8), (-206.3, -603.2), (-206.7, -602.4), (-206.7, -600.0), (-205.9, -597.2), (-205.1, -596.0), (-199.3, -589.6), (-198.3, -588.0), (-187.5, -562.4), (-186.2, -558.6), (-186.3, -548.0),
         (-188.6, -537.6), (-191.7, -530.4)],
        [(-191.7, -530.4), (-192.9, -528.4), (-204.5, -512.4), (-205.2, -511.7), (-206.4, -510.8), (-210.8, -508.3), (-238.4, -493.1), (-242.4, -491.0), (-244.8, -490.1), (-248.4, -490.0), (-250.4, -489.6), (-254.4, -489.6),
         (-256.4, -489.2), (-260.0, -489.2), (-262.0, -488.8), (-266.0, -488.8), (-268.0, -488.4), (-272.0, -488.4), (-274.0, -488.0), (-277.6, -487.9), (-280.4, -487.1), (-283.2, -485.2), (-284.0, -484.9), (-284.8, -485.0),
         (-285.6, -485.6), (-288.4, -488.4), (-288.8, -489.2)]]
SHARED, TOILETS, ARM, END = [(301.5, -242.5), (1054.6, -266.6)], (950.3, -271.1), (1024.6, -260.0), (1053.4, -252.0)
CLUB = [
    [TOILETS, (953.4, -272.6), (954.5, -276.6), (956.0, -278.0), (969.6, -277.9), (975.2, -275.2), (982.5, -272.3), (990.0, -269.8), (1002.5, -266.0), (1011.1, -263.5), ARM],
    [ARM, (1035.0, -257.2), (1046.2, -254.4), END],
    [ARM, (1024.6, -272.8), (1018.9, -274.3)],                                                                                    # to the club's door
    [ARM, (1025.0, -256.0), (1026.0, -253.0), (1027.8, -249.0), (1028.0, -244.5), (1027.2, -240.0), (1024.0, -236.0), (1021.6, -232.4)],      # the narrow track
    [END, (1057.4, -250.8), (1058.5, -246.0), (1060.0, -240.0), (1060.4, -234.0)],                                                # and the wide one
]
SETS = {"Rainbow Park": (TAKE, PUT, PUT[1]), "the townhouses": ([REILLY], WAY, None), "the scout hall's corner": ([DOWN], [CUT, [LEFT]], CUT),
        "the Angling Club": ([SHARED], CLUB, CLUB[1]), "the oval": (ROUND, OVAL, OVAL[0])}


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
    for name, (take, put, sign) in SETS.items():
        lines, gone = [], []
        have = [points(l) for l in d["lines"]]
        done = sign or put[0]
        if any(near(p[0], done[0]) and (sign is None or near(p[-1], done[-1])) for p in have):
            print(name + ": already done")
            continue
        for l in d["lines"]:
            p = points(l)
            (gone if any(near(p[0], a) and near(p[-1], b) or near(p[0], b) and near(p[-1], a) for a, b in take) else lines).append(l)
        assert len(gone) == len(take), f"{name}: {len(gone)} of the {len(take)} lines were there"
        if sign is None:      # (the end of a line that goes on past what we've laid: the rest of it, from the last of ours)
            rest, last = points(gone[0]), put[0][-1]
            put = [[*put[0], *rest[next(i for i, q in enumerate(rest) if near(q, last)) + 1:]]]
        if put[-1] == [LEFT]:  # (and here the other end of it, past a spot)
            put = [put[0], [LEFT, *[q for q in points(gone[0]) if q[1] > LEFT[1] + 1]]]
        if put[0][0] == TOILETS:  # (and here it comes from a long way off: as it was, as far as a spot)
            was = points(gone[0])
            put = [[*was[:next(i for i, q in enumerate(was) if near(q, TOILETS))], *put[0]], *put[1:]]
        at = {}
        for l in lines:
            p = points(l)
            at[l[0]], at[l[1]] = p[0], p[-1]

        def node(q):
            for n, p in at.items():
                if near(p, q):
                    return n
            at[max(at) + 1] = q
            return max(at)
        for p in put:
            a, b = node(p[0]), node(p[-1])
            q = [(round(x * 10), round(z * 10)) for x, z in [at[a], *p[1:-1], at[b]]]
            flat = [a, b, *q[0]]
            for (px, pz), (x, z) in zip(q, q[1:]):
                flat += [x - px, z - pz]
            lines.append(flat)
        d["lines"] = lines
        print(name + ":", len(gone), "lines out,", len(put), "in")
    text = json.dumps(d, separators=(",", ":"))
    FILE.write_text(text)
    v, app = hashlib.sha256(text.encode()).hexdigest()[:8], APP.read_text(encoding="utf8")
    app, n = re.subn(r"inverloch-walks\.json\?v=[0-9a-f]{8}", f"inverloch-walks.json?v={v}", app)
    assert n == 1
    APP.write_text(app, encoding="utf8")
    print(len(d["lines"]), "lines, ?v=" + v)


if __name__ == "__main__":
    main()
