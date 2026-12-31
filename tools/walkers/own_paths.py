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

Ramsey Boulevard's bush (more again; town3d/inverloch-ramsey-tracks.mjs): the shared path stays where it is, cut where tracks 24, 23 and 22 leave it (E24, E23 and E22), and people go down those to the sand and along
the old path behind the dunes. A stub of a path out to the road by Hillside Avenue, which isn't there, goes.

The Esplanade Hotel (his photos of 14 December; town3d/inverloch-espy.mjs): its wall on Ramsey Boulevard stands up to 1.6 m further out than the map has it, so every loop the map's lines made there ran
through the wall, the garden bed or a column. PUB goes: one way along between the wall and the bed from the fried chicken shop (CHICKEN), two under the balcony, and on by the front door as it was from PORCH.

Rainbow Park's south end (his photos of 27 December; town3d/inverloch-rainbow-south.mjs): the map's path went down it in two straight lines with a corner. ROUND_IT is the real one, round the foot of the old cypress,
to where the gravel from The Glade comes in (MEET), and on along the shared path as it was from SHORE. The gravel's other end ran through the Soundshell's ramp (town3d/inverloch-soundshell.mjs): it stops at its foot.

Ramsey Boulevard's footpath beside the park (the same photos; town3d/inverloch-rainbow-bays.mjs): it runs right along the kerb of the parking bays, 2 to 4 m nearer the road than it was laid by the barbecue shed. BESIDE
is that, from the shed's corner to its end by the two posts, and on over the bare earth to where the map's stopped.

The roundabout by the BP (Ash, 29 December 2026: "Either footpath or concrete middle bit is out"): the footpaths round it are where the state's aerial photo has them now, up to 11 m from the map's (invCentreFootpaths,
in app.html). BY_BP is the map's, and RING the real ones, with a way to the kerb at each crossing. People stop at the kerb: nobody walks over a street.

The big street tree by the war memorial (Rod's photo of 28 December 2026; TOWN_BIG_TREE in app.html): it stands in a bed at the kerb, where the map's footpath ran. BY_TREE goes, and PAST_TREE is the way round it (there was a seat out on the
concrete there till 31 December 2026, and it goes between the two).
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
E24, E23, E22, J24, J23, HOLE = (-228.0, -48.1), (-269.7, 4.9), (-289.3, 57.9), (-193.8, -33.9), (-239.4, 9.5), (-234.2, 5.0)
BOULEVARD = [[(-104.9, -149.8), (-259.8, -12.2)], [(-259.8, -12.2), (-299.3, 80.7)], [(-259.8, -12.2), (-271.4, -12.2)]]
TRACKS = [
    [E24],                                                                                                                        # (what comes before it, as it was)
    [E24, (-237.8, -41.7), (-244.1, -35.3), (-259.8, -12.2), E23],
    [E23, (-273.4, 11.3), (-275.7, 28.9), E22],
    [E22, (-299.3, 80.7)],
    [E24, (-225.5, -45.5), (-220.0, -42.9), (-211.5, -39.8), (-203.0, -37.9), (-196.6, -35.7), J24],                               # 24
    [J24, (-191.6, -32.5), (-186.4, -28.4), (-181.4, -24.4)],
    [J24, (-197.0, -29.2), (-200.6, -24.6), (-204.8, -20.4), (-210.6, -15.2), (-216.8, -10.2), (-223.0, -5.2), (-228.6, -0.4), HOLE],  # the old path
    [HOLE, J23],
    [HOLE, (-230.6, 7.0), (-225.4, 9.0), (-218.0, 11.6)],
    [E23, (-266.2, 6.1), (-261.8, 6.9), (-254.0, 8.5), (-246.4, 9.7), J23],                                                       # 23
    [E22, (-287.2, 58.1), (-281.6, 58.8), (-276.4, 59.5), (-272.4, 60.1), (-268.4, 61.0), (-262.8, 62.7), (-255.4, 65.7), (-246.4, 69.6)],  # 22
]
PIES = (-165.5, -338.4)                                                                                                           # between the pie shop and the table by its garden bed
BECKETT = [[PIES], [PIES, (-163.1, -337.8), (-158.8, -337.3), (-155.7, -337.7), (-153.6, -337.4), (-150.8, -336.8), (-141.6, -336.8)]]
CHICKEN, BALCONY, FRONT, PORCH = (-94.8, -290.0), (-78.4, -315.9), (-80.6, -329.9), (-83.2, -330.2)
PUB = [(CHICKEN, (-91.6, -294.4)), ((-91.6, -294.4), (-90.0, -297.2)), ((-90.0, -297.2), (-88.4, -300.8)), ((-88.4, -300.8), (-85.6, -304.4)), ((-85.6, -304.4), (-83.6, -308.4)), ((-83.6, -308.4), (-80.0, -312.0)), ((-80.0, -312.0), (-78.4, -316.0)), ((-78.4, -316.0), (-75.6, -319.2)),
       ((-75.6, -319.2), (-72.4, -323.2)), ((-75.6, -319.2), (-74.8, -323.2)), ((-72.4, -323.2), (-74.8, -323.2)), ((-72.4, -323.2), (-71.6, -327.2)), ((-71.6, -327.2), (-73.6, -328.8)), ((-73.6, -328.8), (-76.0, -328.4)),
       ((-74.8, -323.2), (-76.0, -328.4)), ((-76.0, -328.4), (-79.2, -331.6)), ((-73.6, -328.8), (-79.2, -331.6)), ((-79.2, -331.6), (-82.0, -332.4)), ((-82.0, -332.4), (-138.8, -336.4))]
ESPY = [
    [CHICKEN, (-95.3, -291.1), (-94.7, -292.6), (-92.4, -296.1), (-89.4, -299.3), (-86.3, -304.0), (-82.6, -309.9), BALCONY],
    [BALCONY, (-75.5, -320.3), (-73.4, -323.5), (-73.7, -326.4), (-74.5, -328.0), (-76.3, -329.3), FRONT],                 # beside the wall
    [BALCONY, (-75.4, -318.4), (-72.6, -322.3), (-72.7, -326.7), (-73.7, -329.1), (-75.3, -330.5), (-78.1, -330.9), FRONT],  # and by the columns
    [FRONT, PORCH],                                                                                                               # (and what comes after it, as it was)
]
GLADE, MEET, SHORE, BEACH = (-70.4, -200.0), (-99.7, -154.6), (-145.0, -119.9), (-47.6, -183.6)
STRAIGHT = [[GLADE, (-98.4, -183.6)], [(-98.4, -183.6), (-104.9, -149.8)], [(-104.9, -149.8), (-52.0, -182.3)], [(-104.9, -149.8), (-228.0, -48.1)], [(8.0, -182.0), BEACH], [(8.0, -182.0), (11.2, -172.7)]]
ROUND_IT = [
    [GLADE, (-72.0, -198.9), (-74.4, -197.7), (-77.5, -196.3), (-82.0, -195.1), (-87.0, -193.5), (-92.0, -190.9), (-96.5, -188.0), (-100.4, -185.1), (-103.4, -182.1), (-105.3, -179.1), (-106.3, -176.5),
     (-106.4, -174.6), (-106.0, -172.6), (-105.2, -170.3), (-104.2, -167.9), (-103.2, -165.3), (-102.0, -162.4), (-100.8, -159.7), (-100.0, -157.1), MEET],
    [MEET, (-98.4, -155.3), (-90.0, -160.2), (-80.0, -166.3), (-70.0, -172.2), (-57.2, -180.0), (-52.0, -182.3)],             # the gravel
    [MEET, (-100.0, -152.4), (-101.0, -150.2), (-102.7, -148.3), (-104.9, -146.9), (-107.6, -145.2), (-111.5, -142.1), (-114.4, -139.5), (-117.4, -136.8), (-121.2, -133.7), (-127.0, -129.9), (-131.0, -127.9),
     (-134.0, -126.0), (-136.9, -123.6), (-140.0, -121.8), SHORE],
    [BEACH, (-46.0, -184.3), (-39.6, -185.1), (-26.0, -185.5), (-12.0, -185.8), (0.0, -185.7), (2.8, -184.9), (4.8, -183.1), (6.6, -180.9), (8.2, -178.5)],
]
TREES = (-145.9, -176.7)
FENCE, BESIDE = [[SOUTH, CORNER], [SOUTH, TREES]], [[CORNER, (-124.2, -212.4), (-146.4, -181.6), (-146.4, -179.8), (-146.0, -177.8), TREES]]
# (a line that comes from a long way off: what's put starts with the rest of it, from its other end to just before this spot)
BEFORE = {TOILETS: TOILETS, E24: (-237.8, -41.7), PIES: (-166.0, -338.8)}
# (and one that goes on a long way: the rest of it, from this spot)
AFTER = [PORCH, SHORE]
NW, NNW, NE, NNE, SE, SW, DRIVE = (-26.0, -623.2), (-12.7, -627.9), (11.7, -618.4), (5.1, -624.7), (8.6, -597.7), (-31.7, -600.9), (20.8, -618.0)
BY_BP = [[(-38.0, -620.0), (-15.6, -634.0)], [(-15.6, -634.0), (-8.8, -632.0)], [(-15.6, -634.0), (-4.0, -671.2)], [(14.8, -611.6), (10.4, -630.0)], [(10.4, -630.0), (3.2, -630.8)], [(10.8, -636.8), (13.2, -665.6)],
         [(3.6, -591.6), (13.6, -602.0)], [(3.6, -591.6), (-1.6, -593.6)], [(-25.6, -590.8), (-29.6, -597.2)], [(20.8, -612.0), (21.6, -628.0)]]
RING = [
    [(-40.4, -624.7), (-34.0, -624.1), NW], [NW, (-21.4, -622.8), (-18.4, -623.6), (-15.2, -625.9), NNW],
    [NNW, (-11.2, -631.0), (-10.1, -635.0), (-9.2, -638.5), (-8.4, -642.0), (-7.7, -646.0), (-6.9, -655.0), (-5.1, -668.0), (-4.6, -670.4), (-4.0, -671.2)], [NW, (-26.3, -619.2)], [NNW, (-11.1, -627.2)],
    [DRIVE, (14.8, -618.2), NE], [NE, (9.3, -619.0), (7.0, -620.5), (5.5, -622.4), NNE], [NE, (11.3, -613.3)], [NNE, (3.3, -624.8)],
    [NNE, (5.6, -627.0), (6.7, -630.3), (7.5, -634.5), (8.3, -638.5), (9.1, -642.0), (10.2, -646.0), (11.4, -650.5), (12.1, -655.2), (13.6, -662.4), (13.2, -665.6)],
    [(20.8, -612.0), DRIVE], [DRIVE, (22.0, -622.4), (21.6, -624.4), (21.6, -628.0)],
    [(3.6, -591.6), (5.1, -594.4), (6.0, -595.6), SE], [SE, (12.0, -599.6), (18.0, -599.4), (24.3, -598.9)], [SE, (8.8, -601.0)], [(3.6, -591.6), (2.6, -590.6), (-1.0, -590.2), (-3.8, -590.2)],
    [(-25.6, -590.8), (-25.9, -591.6), (-28.2, -594.8), (-29.6, -597.2), SW], [SW, (-30.6, -603.4), (-29.8, -605.7)], [SW, (-33.6, -603.2), (-36.4, -606.3), (-40.6, -607.2), (-45.2, -608.2)],
]
BY_TREE = [[(-165.6, -407.6), (-170.4, -369.6)], [(-170.4, -369.6), (-171.2, -365.2)]]
PAST_TREE = [[(-165.6, -407.6), (-165.4, -406.8), (-165.7, -404.4), (-166.3, -401.6), (-167.1, -396.8), (-167.2, -394.8), (-167.5, -393.2), (-167.6, -391.2), (-167.9, -389.6), (-168.5, -384.0), (-168.7, -382.8), (-169.6, -378.8), (-171.4, -375.2), (-172.4, -372.4), (-172.9, -368.4), (-173.2, -364.8)]]

SETS = {"the big tree by the memorial": (BY_TREE, PAST_TREE, PAST_TREE[0]), "the roundabout by the BP": (BY_BP, RING, RING[1]), "Rainbow Park": (TAKE, PUT, PUT[1]), "the townhouses": ([REILLY], WAY, None), "the scout hall's corner": ([DOWN], [CUT, [LEFT]], CUT),
        "the Angling Club": ([SHARED], CLUB, CLUB[1]), "the oval": (ROUND, OVAL, OVAL[0]), "Ramsey Boulevard's tracks": (BOULEVARD, TRACKS, TRACKS[2]),
        "the pie shop's table": ([[(-269.6, -339.6), (-141.6, -336.8)]], BECKETT, BECKETT[1]), "the Esplanade Hotel": (PUB, ESPY, ESPY[1]), "Rainbow Park's south end": (STRAIGHT, ROUND_IT, ROUND_IT[0]),
        "the bays on Ramsey Boulevard": (FENCE, BESIDE, BESIDE[0])}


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
        ends = [t for t in take if any(near(points(l)[0], t[0]) and near(points(l)[-1], t[1]) or near(points(l)[0], t[1]) and near(points(l)[-1], t[0]) for l in gone)]  # (the map has two or three lines between some)
        assert len(ends) == len(take), f"{name}: {len(ends)} of the {len(take)} lines were there"
        if sign is None:      # (the end of a line that goes on past what we've laid: the rest of it, from the last of ours)
            rest, last = points(gone[0]), put[0][-1]
            put = [[*put[0], *rest[next(i for i, q in enumerate(rest) if near(q, last)) + 1:]]]
        if put[-1] == [LEFT]:  # (and here the other end of it, past a spot)
            put = [put[0], [LEFT, *[q for q in points(gone[0]) if q[1] > LEFT[1] + 1]]]
        if put[0][0] in BEFORE:  # (and here it comes from a long way off: as it was, as far as a spot)
            was, spot = points(gone[0]), BEFORE[put[0][0]]
            put = [[*was[:next(i for i, q in enumerate(was) if near(q, spot))], *put[0]], *put[1:]]
        for i, p in enumerate(put):
            if p[-1] in AFTER:
                was = next(points(l) for l in gone if any(near(q, p[-1]) for q in points(l)))
                put = [*put[:i], [*p, *was[next(j for j, q in enumerate(was) if near(q, p[-1])) + 1:]], *put[i + 1:]]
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
