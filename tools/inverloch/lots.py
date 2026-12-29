#!/usr/bin/env python3
"""Inverloch's car parks (Ash, 22 December 2026: "fix car parks"): writes town3d/inverloch-lots.mjs.

Where each one is comes from OpenStreetMap (amenity=parking and the lanes through it, ODbL), as town.json's roads do. OpenStreetMap
doesn't say how a car park is laid out inside, so that's worked out here, by rule: bays 2.6 m by 5.4 m square to the kerb where they fit,
or 2.3 m by 6.2 m along it, a way through at least 5.8 m wide, gardens on the ends of a double row, and the ways in where the lanes come
in. The four that were already done from photos or by hand (the supermarket's, the Environment Centre's, A'Beckett Street's kerbside bays)
and the boat ramp's (inverloch-streets.mjs) aren't touched.

    python3 tools/inverloch/lots.py            write the file
    python3 tools/inverloch/lots.py --check    only check it against the rules

It stops if a bay is off its asphalt, over a garden or another bay, or in a building. Needs shapely and numpy.
Explore metres: x east, z south. A ring's points are [x, z, corner radius, 1 if there's no kerb from here to the next].
"""
import base64, json, math, random, sys
from pathlib import Path
import numpy as np
from shapely import constrained_delaunay_triangles
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union, triangulate

ROOT = Path(__file__).resolve().parents[2]
TOWN = json.loads((ROOT / "town3d/town.json").read_text(encoding="utf8"))
OUT = ROOT / "town3d/inverloch-lots.mjs"
LOTS = []


def lerp(p, q, t):
    return (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)


def row(p, q, toward, n=None, depth=5.4, w=2.6, off=.35, side=False, fill=.6, lines=True, skip=()):
    """Bays along the line p to q (their noses `off` in from it), reaching towards the point given. side: parked along it instead."""
    if side:
        depth, w = 2.35, 6.2
    L = math.dist(p, q); u = ((q[0] - p[0]) / L, (q[1] - p[1]) / L); k = (-u[1], u[0])
    if (toward[0] - p[0]) * k[0] + (toward[1] - p[1]) * k[1] < 0:
        k = (-k[0], -k[1])
    if n is None:
        n = int(L / w + 1e-6)
    s = (L - n * w) / 2 if n * w <= L else 0; ww = w if n * w <= L else L / n
    at = lambda t, d: (p[0] + u[0] * t + k[0] * d, p[1] + u[1] * t + k[1] * d)
    r = dict(a=[at(s, off), at(s + n * ww, off)], b=[at(s, off + depth), at(s + n * ww, off + depth)], n=n, fill=fill)
    if side:
        r.update(side=True, close="b")
    if not lines:
        r["plain"] = True
    if skip:
        r["skip"] = list(skip)
    return r


def double(p, q, n=None, depth=5.4, w=2.6, fill=.6):
    """Two rows nose to nose along the line p to q."""
    L = math.dist(p, q); k = (-(q[1] - p[1]) / L, (q[0] - p[0]) / L)
    a, b = row(p, q, (p[0] + k[0], p[1] + k[1]), n, depth, w, 0, fill=fill), row(p, q, (p[0] - k[0], p[1] - k[1]), n, depth, w, 0, fill=fill)
    a["close"] = "a"
    return [a, b]


def pill(p, q, half, r=.8):
    """A garden along the line p to q, `half` wide each side."""
    L = math.dist(p, q); u = ((q[0] - p[0]) / L, (q[1] - p[1]) / L); k = (-u[1] * half, u[0] * half)
    return [[p[0] + k[0], p[1] + k[1], r], [q[0] + k[0], q[1] + k[1], r], [q[0] - k[0], q[1] - k[1], r], [p[0] - k[0], p[1] - k[1], r]]


def arc(p, c, q, w, n=9):
    """A curved line from p to q, bending towards c."""
    at = [[round(p[k] * (1 - t) ** 2 + 2 * c[k] * t * (1 - t) + q[k] * t * t, 2) for k in (0, 1)] for t in (i / n for i in range(n + 1))]
    return [[a, b, w] for a, b in zip(at, at[1:])]


def lot(name, ring, rows, gardens=(), arrows=(), tone="asphalt", clear=None, logs=(), **more):
    """more: lines, aprons, posts, trees, accessible, things and own (see LAID): what inverloch-streets.mjs lays besides, for one laid out from photos."""
    LOTS.append(dict(name=name, ring=[list(p) for p in ring], rows=[r for x in rows for r in (x if isinstance(x, list) else [x])], gardens=[dict(ring=g[0], bushes=g[1], **(g[2] if len(g) > 2 else {})) for g in gardens],
                     arrows=[list(a) for a in arrows], tone=tone, clear=clear, logs=[list(l) for l in logs], **more))


# ---- behind the A'Beckett Street shops (way 396100389): Beaton Place along the shops' backs, a second lane, a double row between them
D = (.9898, .1433)
lot("A'Beckett shops", [(-270.1, -314.7, 0), (-168.9, -300.11, 0, 1), (-162.6, -299.2, 1, 1), (-153.87, -297.91, 0), (-150.4, -297.4, 0, 1), (-151.72, -290, 0), (-154.3, -275.5, 2), (-162.1, -276.6, 0), (-162.7, -276.1, 0, 1), (-168.2, -276.9, 0, 1), (-168.7, -277.6, 0), (-233.4, -286.3, 1), (-242.8, -287.6, 2), (-241.6, -298.7, 1.5), (-271.3, -302.6, 0, 1)],
    [double((-226.6, -296.7), (-170.4, -288.7), 21), row((-152.13, -289.4), (-154.4, -277.6), (-160, -286), 4), row((-270.2, -302.8), (-244, -299.3), (-258, -308), 10), row((-242.6, -289), (-241.7, -297.4), (-235, -293), 3)],
    [(pill((-228, -302.3), (-229.5, -291.7), .75), 3), (pill((-168.6, -293.8), (-167.1, -283.1), .75), 3)], spare=2)

# ---- the bowls club and the park by it (way 383543341)
O, U, V = (126.0, -169.8), (.1801, .9836), (.9836, -.1801)
P = lambda u, v: (O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v)
# (open to the club's gate at the south-east, and to the yacht club's drive and the track to the beach on the west, with nobody parked across them: Rod's photos, 24 December 2026.
# OpenStreetMap's outline takes in the sandy gravel at the beach end, which is inverloch-beach-park.mjs's: the asphalt stops 4.4 m short of it, with a row of bays along it and no garden)
lot("Bowls club", [(*P(0, 0), 2), (*P(-.3, 20.3), 1.5, 1), (*P(-.3, 26.9), 1.5), (*P(0, 37), 2), (*P(35.8, 37), 0, 1), (*P(41.9, 37), 0), (*P(45, 37), 0, 1), (*P(45, 0), 0), (*P(21.1, 0), 0, 1), (*P(16.7, 0), 0)],
    [row(P(8, 0), P(16.2, 0), P(8, 9)), row(P(25, 0), P(38.4, 0), P(31.4, 9)), double(P(10, 18.5), P(33.4, 18.5)), row(P(6, 37), P(34.9, 37), P(8, 20)), row(P(45, 6.2), P(45, 29.8), P(20, 20), 9, fill=.3, skip=(8,))],
    [(pill(P(8.8, 13.4), P(8.8, 23.6), .75), 3)], accessible=[[*P(42, 28.5), -U[0], -U[1]]], spare=4)

# ---- the primary school's, Bayview Avenue (way 852240669): gravel, between the school's block wall and a paling fence, as Rod's photos of 24 December 2026 show it.
# OpenStreetMap's outline runs on behind the police station, past that fence, where the photos have trees
lot("Primary school", [(-212.6, -683.9, 1.5), (-189.3, -681.4, 1.5), (-190.9, -669.2, 0), (-192.6, -655.9, 0), (-193.1, -653.2, 0), (-193.6, -648.2, 0), (-199.7, -647.1, 0), (-201.3, -646, 0, 1), (-208.7, -646.9, 1), (-210.4, -649.6, 1.5), (-216.2, -652.6, 1.5)],
    [row((-211.6, -683), (-190.1, -680.7), (-205, -670), fill=.5, lines=False), row((-215.1, -655.5), (-212.6, -678), (-200, -668), fill=.4, lines=False)], tone="gravel", bare=True,
    gone=[[(-231.6, -660.9), (-228, -685.8), (-212.2, -684.2), (-216, -652.9)]], spare=23)

# ---- the transfer station (way 1544672703): gravel, as mapped, with logs where the bays would be
lot("Transfer station", [(-1024.4, -1167.5, 3), (-993.8, -1165.4, 3), (-994.9, -1149, 3), (-951.4, -1145.4, 2), (-952, -1137.6, 1), (-1026.2, -1143, 1)],
    [row((-1023.6, -1166.6), (-995, -1164.6), (-1010, -1150), 11, fill=.4, lines=False)], tone="gravel", logs=[((-1023, -1166.8), (-995.4, -1164.9))], spare=16)
# (the Angling Club's, which came after it with 16 bays, is at the end now)

# ---- the lane beside The Esplanade by the Environment Centre (way 852240667): bays both sides of it
O2, U2, V2 = (-6.4, -240.9), (-.8283, -.5603), (.5603, -.8283)
Q = lambda s, o: (O2[0] + U2[0] * s + V2[0] * o, O2[1] + U2[1] * s + V2[1] * o)
lot("Esplanade lane", [(*Q(2.5, -2.75), 0), (*Q(5.5, -5.3), 1.5), (*Q(42.5, -5.3), 1.5), (*Q(45.5, -2.75), 0, 1), (*Q(45.5, 2.75), 0), (*Q(41, 8.5), 1.5), (*Q(7, 8.5), 1.5), (*Q(2.5, 2.75), 0, 1)],
    [row(Q(8, 8.5), Q(40, 8.5), Q(20, 0)), row(Q(8.5, -5.3), Q(39.6, -5.3), Q(20, 0), side=True)])

# ---- off Scarborough Street (way 857707112)
lot("Scarborough Street", [(-294.6, -234, 1.5), (-289.4, -233.4, 1, 1), (-282.8, -232.4, 1), (-279.7, -229.4, 1.5), (-287.8, -180.6, 2), (-302, -182.9, 2)],
    [row((-280.6, -227), (-287.6, -184.4), (-295, -205)), row((-295.7, -227.6), (-300.9, -191), (-285, -205), side=True)])

# ---- the tennis club (way 1238487423): plain asphalt with no lines and no kerb, its edges off the satellite picture of 2026. The cars nose up to a log along the fence, as in
# the club's own photo from a drone
lot("Tennis club", [(460.4, -1080.4, 3, 1), (466.4, -1090.9, 4, 1), (482.6, -1095.4, 4, 1), (488.6, -1092.6, 3, 1), (489, -1079.6, 3, 1), (487, -1076.2, 1, 1), (488.2, -1067.3, 1.2, 1), (473.8, -1069.4, 3, 1), (465, -1073.6, 3, 1)],
    [row((487.2, -1067.8), (474.8, -1069.6), (481, -1080), 4, fill=.9, lines=False)], logs=[((474.6, -1069.1), (487.4, -1067.2))], spare=6)

# ---- beside The Hub (way 852240666)
lot("The Hub", [(-242, -424.4, 1.5), (-239, -424, 1, 1), (-233, -423.2, 1), (-226.4, -422.2, 1.5), (-232.2, -381.5, 1.5), (-235.6, -382, 1, 1), (-241.6, -382.8, 1), (-247.6, -383.7, 1.5)],
    [row((-242.3, -421.4), (-247, -389.6), (-232, -405)), row((-227, -418.6), (-231.5, -386.6), (-240, -405), side=True)], spare=14)

# ---- Ramsey Boulevard, on the foreshore (way 612478686): nose to the road, off the lane behind
lot("Ramsey foreshore", [(-709.6, 217.9, 1.5), (-663.2, 214.4, 1.5), (-662.3, 226.9, 1.5), (-706.9, 230.4, 3), (-711.2, 228.6, 1, 1), (-715.4, 222.4, 1)], [row((-706.6, 217.7), (-664.4, 214.5), (-685, 226), 15)])

# ---- the RSL's off Bolding Place (way 1084208983): only the cars. Its asphalt, lawn and lines are in town3d/inverloch-rsl.mjs, off Rod's photos of 24 December 2026.
# West of it (1084209518) is the fire brigade's own concrete drive: town3d/inverloch-cfa.mjs. b: metres east and north, as in both of those.

# ---- the bays off The Esplanade by Cuttriss Street (way 186249852): straight in from the road, the path to the beach between them
lot("Esplanade at Cuttriss", [(905.6, -298.6, 0), (909.6, -283.6, 1.5), (921.7, -281.9, .5), (921.7, -293.4, 0, 1)], [row((909.6, -283.3), (921.3, -281.8), (915, -295), 4)])
lot("Esplanade east bays", [(925.6, -293.4, 0), (925.6, -281.6, .5), (952.6, -280.6, 1.5), (953.7, -294.4, 0, 1)], [row((926, -281.6), (952.3, -280.6), (940, -295), 10)])

# ---- the lay-by on Surf Parade (way 612478687)
lot("Surf Parade lay-by", [(-1325.1, 461.8, 0, 1), (-1321.4, 456.9, 0), (-1313.6, 469.6, 3), (-1324.8, 491.6, 4), (-1340.8, 497.2, 0, 1), (-1341.6, 491.6, 0), (-1331, 486.6, 2), (-1321.6, 469.6, 2)], [row((-1314.8, 471.8), (-1324.2, 489.6), (-1335, 470), side=True)])

# ---- the gravel by the beach track, Surf Parade (way 911735966)
lot("Surf Parade gravel", [(-1621.4, 877, 1, 1), (-1616.6, 877, 1), (-1614.6, 897.6, 1), (-1615.4, 903.4, 2), (-1621.6, 905.2, 2), (-1633.6, 900.6, 3), (-1636, 894, 2), (-1626, 882.6, 2)], [row((-1634.4, 896.8), (-1626.4, 884.4), (-1620, 895), 5, fill=.6, lines=False)], tone="gravel", logs=[((-1634.9, 897), (-1626.9, 884.6))])

# ---- the bays on Queenscliff Drive (ways 544762182 and 848338796): straight in from the street
lot("Queenscliff Drive bays", [(-2071.9, -355.6, 0), (-2069.6, -362.2, 1.5), (-2041.4, -358.2, 1.5), (-2038.2, -351.1, 0, 1)], [row((-2068.6, -362), (-2042.4, -358.3), (-2055, -350), 10)])
lot("Queenscliff Drive corner", [(-2089.6, -379.2, 0), (-2083, -379.6, 1), (-2082.6, -387.6, 1), (-2088.7, -388.6, 0, 1)], [row((-2083, -380), (-2082.6, -387.4), (-2095, -384), 2)])

# ---- behind The Inlet (way 1123312815)
lot("The Inlet", [(4.8, -305.8, 1.5), (25.3, -302.9, 1.5), (24.4, -291, 1.5), (11.9, -292.6, 1, 3), (4.6, -293.4, 1)], [row((6, -305.4), (24.8, -302.8), (14, -295), 7)])

# ---- the kerbside bays each side of The Inlet (ways 1123312813 and 1123312816): along The Esplanade, in off it. They run on past the pub, where its deck stands in them, as the
# state's aerial photo and Street View of October 2025 have them (they stopped short of it here, with grass between), and the kerb is down only across its drive and at the ramp off the road.
# E: metres along the deck's front from its west end, and out from it towards the road (town3d/inverloch-the-inlet.mjs)
E = lambda s, o: (round(8.14 + .834 * s - .551 * o, 2), round(-261.71 + .551 * s + .834 * o, 2))
lot("Inlet bays", [(-37.4, -291.7, 0), (-30.4, -292.6, 1.5), (*E(-12, -4.62), 0, 3), (*E(-6.5, -4.72), 0), (*E(-4.15, -4.739), 0, 3), (*E(-.8, -4.766), 0), (27.4, -254.9, 0), (68.4, -227.4, 1.5), (66.6, -223.2, 0, 1)],
    [row((28.8, -253.7), (66.8, -228.2), (44, -238), side=True), row((-29, -291.4), (-3, -274.1), (-20, -280), side=True)], own=(4,))


# ---- the surf beach, in front of the surf club (way 205424788). Not by rule: its north side was looked up on Google Street View (October 2025, from Surf
# Parade at both its ends) and Google's satellite view, and drawn by hand (Ash, 23 December 2026: "Fix the surf beach carpark. Use street view"). Its south side, by the club,
# is off the state's aerial photo and Rod's photos of 26 December 2026: it stood 2 to 4 m too far south, with the bays on the club's own concrete. In and out at the west end,
# opposite Goroke Street, with a give way sign; in only at the east. 18 bays nose to the scrub along Surf Parade; 7 nose to the grass, 5 to the concrete outside the club's garage
# (the first is an accessible one, and the third the club's ute's: town3d/inverloch-surf-club.mjs. The last two are left empty: they're the way out of the shed for what you can drive in there), 4 in front
# of the toilets and the kiosk, 3 end on at the west (one
# accessible), and the yard at the east end where the surf school's trailer lives. (`full`: the bays with a car in, without rolling for them)
# A 2 for the fourth number of a corner: no kerb, a sandy shoulder
SX, SZ = (-2445.6, -2397.9), (1002.45, 1009.68)
CLUB = lambda u, v: (round(-2447.65 + .99523 * u + .09758 * v, 2), round(1033.2 - .09758 * u + .99523 * v, 2))   # metres along the club's front and back from it, as in its own file
lot("Surf beach", [(-2461.5, 997.62, 0, 1), (-2451.3, 997.0, 0, 1), (-2443.2, 998.0, 0), (-2446.9, 1000.8, 2.5), (-2446.5, 1002.0, .5, 2), (-2395.6, 1009.7, .6, 2), (-2390.2, 1006.5, 2, 2), (-2391.4, 1004.95, 0, 1), (-2376.6, 1006.9, 0, 2),
    (-2381.6, 1008.6, 3, 2), (-2394.0, 1018.2, 3, 2), (-2394.6, 1022, 2, 2), (-2394.9, 1030.3, 1.5, 2), (-2399.3, 1030.5, 1, 2), (-2399.4, 1026.9, .5), (-2417.6, 1023.3, .6), (-2420.8, 1022.75, .6), (-2434, 1024.1, 1), (-2445.4, 1024.9, 1),
    (-2448.6, 1025.05, .2, 2), (-2452.6, 1025.1, 1.2, 2), (-2455.2, 1022.6, 1.5, 2), (-2457.9, 1021.5, .5), (-2458, 1012.6, .5), (-2456.1, 1011.2, 1.2), (-2456.1, 1003, 7)],
    [dict(row((SX[0], SZ[0]), (SX[1], SZ[1]), (-2420, 1020), 18, 5.2, 2.65), full=[0, 1, 4, 5, 6, 8, 11, 13, 16]), dict(row((-2417.5, 1023.3), (-2399.8, 1026.6), (-2408, 1015), 7, 5.0), full=[0, 2, 5]),
     dict(row((-2434.2, 1024.0), (-2420.7, 1022.75), (-2428, 1012), 5, 5.0), full=[1]), dict(row((-2445.2, 1024.85), (-2434.2, 1024.0), (-2440, 1012), 4, 5.0), full=[0, 2, 3]),
     dict(row((-2457.95, 1013.2), (-2457.95, 1021.1), (-2440, 1016), 3, 5.3), close="b", full=[0])],
    arrows=[(-2392.4, 1012, -.79, .61)], own=[4], spare=34,
    lines=[*arc((-2450.9, 998.9), (-2451.6, 1004.2), (-2448.6, 1007.4), .12),   # the curved line down the middle of the way in
           [[-2460.2, 998.2], [-2444.6, 998.45], .3, .6, .6], [[-2403.6, 1021.4], [-2395.2, 1020.3], .1]],                                             # give way; the yard's edge
    # the club's concrete, from the kerb to its walls
    aprons=[[CLUB(-.2, -8.16), [-2445.4, 1024.9], [-2434, 1024.1], [-2422, 1022.8], [-2420.4, 1024], [-2418.4, 1028.5], CLUB(28.3, -.05), CLUB(27.6, .06), CLUB(17.56, .06), CLUB(17.56, 1.16), CLUB(12.24, 1.16), CLUB(12.24, .06), CLUB(-.2, .06)]],
    # [x, z, how high, what]: timber bollards along the grass, the yard and the kiosk's sand, and a few yellow ones by the garage
    posts=[[round(-2416.2 + 1.56 * k, 2), round(1024.55 + .355 * k, 2), 1.05, 0] for k in range(11)] + [[-2399, 1024.4, 1, 0], [-2399.6, 1026.6, 1, 0], [-2397.9, 1024.1, 1.1, 1], [-2433.5, 1024.95, 1.05, 1], [-2431.9, 1024.8, 1.05, 1], [-2420.8, 1024.35, 1.05, 1]]
        + [[x, z, 1, 0] for x, z in ((-2444.8, 1025.6), (-2442.1, 1025.4), (-2439.4, 1025.2), (-2436.7, 1025))] + [[x, 1026.1, 1.05, 0] for x in (-2447.9, -2449.2, -2450.7, -2452.05, -2453.55)] + [[-2459.2, 1008.6, 1, 0], [-2459.2, 1010.4, 1, 0]],
    # the old gravel path to the beach started in the middle of the bays: gone from the lot and from under the concrete, on from there
    gone=[[[-2451.5, 1020.6], [-2447.3, 1020.6], [-2447.6, 1025.5], [-2450.2, 1032.2], [-2454.2, 1032], [-2453, 1026]]],
    accessible=[[-2455.3, 1019.78, -1, 0], [-2433.1, 1020.6, .09, 1]],
    # tea-tree and she-oak: [x, z, how tall]
    trees=[[-2443.4, 1027.2, 4.6], [-2440.2, 1027, 3.9], [-2440.8, 1000.6, 5.6], [-2437.4, 1001.4, 5], [-2430, 1002.5, 4.4], [-2423.6, 1003.5, 5.2], [-2416.4, 1004.5, 4.6], [-2409.6, 1005.6, 5.4], [-2403.4, 1006.5, 4.8], [-2398, 1007.1, 6], [-2395.6, 1007, 5.6],
        [-2463.4, 1003.8, 5.8], [-2464.2, 1011.6, 5], [-2461.4, 1016.4, 5.4], [-2461.8, 1020.4, 4.6], [-2391.6, 1021.8, 5], [-2390.8, 1025.2, 4.6]],
    # the scrub between it and Surf Parade: along each line, this wide and this tall
    scrub=[[[-2442.6, 1000.7], [-2397.4, 1007.5], 1.5, 1.7], [[-2459.8, 1015.4], [-2459.9, 1021], 1, 1.5]],
    things=[["table", -2462, 1007.6, .3, 1], ["table", -2461.6, 1013.2, 1, .2], ["bins", -2419, 1024.7, 0, 1], ["giveway", -2457.1, 1004.4, 0, 1], ["board", -2443.7, 1000.05, -.55, -.83]])

# ---- Eagles Nest (way 490467959, and its lanes): on the coast road, 5 km west of town (Ash, 23 December 2026: "Polish ... the carpark near it"). The lane in goes on
# to a dead end by the grass, the loop goes round an island of scrub, and the bays are where they show in the satellite picture of January 2026: nose to the island
# along the north lane, both sides of the south lane. Good to two metres or so
lot("Eagles Nest", [(-5337.5, 3548.3, 0, 1), (-5325.6, 3541.9, 0), (-5326.6, 3549.6, 3), (-5322.4, 3554.4, 3), (-5315.5, 3554, 3), (-5300.5, 3536.5, 4), (-5292, 3532.5, 5), (-5280.5, 3531.5, 6), (-5270, 3536.5, 6), (-5264.5, 3546, 6), (-5265.6, 3559, 5),
    (-5269.4, 3570.3, 1.5), (-5286.4, 3582.8, 1.5), (-5283.4, 3590.4, 1.5), (-5290.6, 3599, 1.5), (-5303.6, 3583.5), (-5322.6, 3561.5, 6)],
    [row((-5303.2, 3558.0), (-5291.6, 3544.2), (-5310, 3545), 6, fill=.7), row((-5286.2, 3582.6), (-5269.6, 3570.4), (-5285, 3565), 7, fill=.7), row((-5296.4, 3568.8), (-5279.9, 3556.7), (-5280, 3575), 7, fill=.6)],
    [([[-5312, 3562, 2], [-5303.4, 3558.4, 1], [-5291.2, 3543.9, 1], [-5288.5, 3539.4, 2], [-5281.5, 3538.4, 4], [-5274.5, 3541.6, 4], [-5271.5, 3547, 4], [-5272.6, 3553.6, 3], [-5279.7, 3556.4, 1], [-5296.7, 3569, 1], [-5301.5, 3572.6, 2]], 70, dict(r=1.15, trees=[[-5284, 3545], [-5278, 3550], [-5296, 3558], [-5305, 3565]]))],
    posts=[[round(-5286.9 + 17.2 * i / 9, 2), round(3583.5 - 12.6 * i / 9, 2), .75, 0] for i in range(10)] + [[-5285.6, 3586.2, .75, 0], [-5284.2, 3588.6, .75, 0], [-5283.2, 3591.6, .75, 0], [-5285.4, 3594.4, .75, 0], [-5287.7, 3597.2, .75, 0]],
    things=[["bins", -5268.2, 3563.6, 1, .3]],
    # the model's own lanes stood 3 or 4 metres off to the west and north of where the satellite picture has them: what's left of them outside the kerb goes
    gone=[[[-5335, 3550], [-5322.6, 3561], [-5326, 3567], [-5338, 3554.5]], [[-5322.6, 3561], [-5303.6, 3583], [-5307.5, 3587], [-5326, 3567]], [[-5303.6, 3583], [-5290.4, 3598.4], [-5294, 3602], [-5307.5, 3587]],
          [[-5316, 3553.4], [-5300.8, 3535.8], [-5304, 3532], [-5320, 3548.5]], [[-5300.8, 3535.8], [-5292.2, 3531.8], [-5293, 3525], [-5304, 3532]], [[-5292.2, 3531.8], [-5280.4, 3530.9], [-5280, 3523.5], [-5293, 3525]], [[-5280.4, 3530.9], [-5269.6, 3536], [-5265, 3530], [-5280, 3523.5]], [[-5269.6, 3536], [-5264, 3546], [-5259, 3545], [-5265, 3530]], [[-5264, 3546], [-5265.2, 3559], [-5261, 3560], [-5259, 3545]]])

# ---- the RACV resort's (way 484867703, and the asphalt by the front door, from the satellite picture of January 2026)
lot("RACV front", [(-3796.1, 1286.4, 0), (-3802.6, 1288.4, 2), (-3852.2, 1350.6, 2), (-3859.2, 1357.6, 0, 1), (-3862.6, 1360.4, 0), (-3870, 1350.6, 2), (-3827.4, 1294.7, 0), (-3813.4, 1277.2, 2), (-3804.4, 1279.8, 2), (-3795.8, 1279.6, 0, 1)],
    [row((-3866.4, 1345.8), (-3829.4, 1297.4), (-3835, 1320), 22, fill=.6), row((-3826.2, 1293.2), (-3815.2, 1279.4), (-3805, 1290), 6, fill=.7)])
# (the east one's edge by the tennis courts was 5 m too far over, up against them: put right off the picture of 2026, 26 December 2026. It has 3 bays fewer there)
lot("RACV east", [(-3789.3, 1277.6, 0, 1), (-3789.4, 1270.9, 0), (-3777.6, 1266, 3), (-3770.5, 1265.2, 2), (-3767, 1272.5, 1.5), (-3765.4, 1281, 1.5), (-3767.6, 1291.5, 1.5), (-3770.6, 1304, 2), (-3784.6, 1314, 2), (-3789.6, 1309, 2), (-3789.6, 1287, 2)],
    [row((-3766.9, 1273), (-3765.5, 1280.6), (-3775, 1277), 3, fill=.8), row((-3765.7, 1282.6), (-3767.4, 1291), (-3775, 1286), 3, fill=.8), row((-3767.9, 1292.6), (-3770.5, 1303.4), (-3780, 1297), 4, fill=.8)],
    [([[-3785.2, 1281, 1.5], [-3779, 1278, 1.5], [-3778.2, 1290, 1.5], [-3783.6, 1299, 1.5], [-3785.4, 1297, 1.5]], 14, dict(r=.9, trees=[[-3782, 1284], [-3781.8, 1292]]))], spare=3)


# ---- the Glade's, off Ramsey Boulevard opposite St Kilda Street. It isn't on OpenStreetMap. It was drawn from Ash's satellite picture as asphalt with white lines (23 December 2026: "also add
# the carpark near the glade"), but Rod's photos of 27 December show gravel, and people parked on the grass each side of it. So this is only the cars, about where they were; the gravel and the bush
# round it are inverloch-ramsey-foreshore.mjs's.
# g: along Ramsey Boulevard's edge from St Kilda Street (north-east), and out from it
only = dict(tone="gravel", bare=True)
g = lambda s, o: (round(-209.6 + .5643 * s + .8255 * o, 2), round(-107.3 - .8255 * s + .5643 * o, 2))
lot("The Glade, by Ramsey Boulevard", [g(2.4, 5), g(27.6, 5), g(27.6, 10.8), g(2.4, 10.8)], [row(g(2.6, 10.6), g(27.4, 10.6), g(15, 0), 8, depth=5, off=.1, w=3.1, fill=.8, lines=False)], **only)
# n: along the shared path from the trees by the way in (south-west), in line with the cars' noses, and back from them towards the gravel. There's a tree in the middle of the row
n = lambda s, o: (round(-171.4 - .7146 * s - .6996 * o, 2), round(-110.8 + .6996 * s - .7146 * o, 2))
lot("The Glade, along the path", [n(-1.6, -.2), n(17, -.2), n(17, 5.6), n(-1.6, 5.6)], [row(n(-1.4, 0), n(16.8, 0), n(8, 9), 6, depth=5, off=.1, w=3, fill=.85, lines=False)], **only)
lot("The Glade, past the tree", [n(20, -.2), n(33.4, -.2), n(33.4, 5.6), n(20, 5.6)], [row(n(20.2, 0), n(33.2, 0), n(26, 9), 5, depth=5, off=.1, w=2.6, fill=.8, lines=False)], spare=26, **only)
# (three more are at the end of these, so everybody else's cars stay where they were)


# ---- the cars at the BP (24 December 2026, Rod's photos): two bays by the shop, one along the south kerb, and one each side of the middle pumps. Only the cars: the ground and its
# yellow lines are inverloch-bp.mjs's. b: metres north along the front of the canopy, and back from it; i: along an island towards the shop from its front post, and to its north side
b = lambda u, v: (round(-48.5 + .1414 * u - .98995 * v, 2), round(-587.4 - .98995 * u - .1414 * v, 2))
i = lambda n, t, s: b((3.41, 10.43, 17.47)[n] + .287 * t + .958 * s, 2.88 + .958 * t - .287 * s)
lot("BP, by the shop", [b(15.15, 20.7), b(21, 20.7), b(21, 14.2), b(15.15, 14.2)], [row(b(15.4, 20.4), b(20.8, 20.4), b(18, 10), 2, w=2.7, fill=1, lines=False)], **only)
lot("BP, south side", [b(-.95, -5.2), b(-.95, -11.9), b(2.3, -11.9), b(2.3, -5.2)], [row(b(-.8, -5.5), b(-.8, -11.7), b(5, -8), 1, off=.1, side=True, fill=1, lines=False)], **only)
for n, t, k in ((0, 3.7, 1.95), (2, 3.3, -1.95)):
    lot("BP, at pumps %s" % ("8 and 11" if n == 0 else "5 and 12"), [i(n, t + .4, k - 1.45), i(n, t + .4, k + 1.45), i(n, t - 6.2, k + 1.45), i(n, t - 6.2, k - 1.45)],
        [row(i(n, t, k - 1.05), i(n, t, k + 1.05), i(n, t - 9, k), 1, w=2.1, fill=1, lines=False)], **only)

# ---- the RSL's cars: a few in the middle block, a couple against the hall
b = lambda u, v: (round(-369.8 + .99127 * u + .1319 * v, 2), round(-389.9 + .1319 * u - .99127 * v, 2))
lot("RSL, middle", [b(35.7, 50), b(46.2, 50), b(46.2, 72), b(35.7, 72)], [row(b(46.1, 52), b(46.1, 71.5), b(38, 60), 7, depth=4.95, off=.1, fill=.3, lines=False), row(b(35.8, 53), b(35.8, 72.5), b(44, 60), 7, depth=4.95, off=.1, fill=.3, lines=False)], **only)

# ---- and behind the Warrawee Club: five along the hedge, two by the fence (its asphalt and lines: town3d/inverloch-warrawee.mjs)
lot("Warrawee, by the hedge", [b(90, 52.5), b(96.6, 52.5), b(95.8, 70), b(89.4, 70)], [row(b(96, 53.2), b(95.2, 69.4), b(85, 60), 6, depth=4.8, off=.15, fill=.6, lines=False)], **only)
lot("Warrawee, by the fence", [b(78.8, 55.8), b(85.4, 55.8), b(85.4, 65.8), b(78.8, 65.8)], [row(b(79.4, 56.5), b(79.4, 65.2), b(90, 60), 3, depth=5, off=.2, w=2.9, fill=.4, lines=False)], **only)

# ---- and at the childcare centre on Williams Street (the same day's photos): only the cars again, five along the back fence and one by the building, as they were parked.
# c: metres west along the building from its porch, and south of the porch's front (inverloch-childcare.mjs has the asphalt and its lines)
c = lambda a, b: (round(-44.64 - .9927 * a - .1206 * b, 2), round(-477.86 - .1206 * a + .9927 * b, 2))
lot("Childcare, by the fence", [c(-.4, -19.65), c(21.9, -19.65), c(21.9, -13.6), c(-.4, -13.6)], [row(c(.6, -19.55), c(21.4, -19.55), c(10, -10), 8, fill=.62, lines=False)], **only)
lot("Childcare, by the building", [c(12.3, -3.3), c(17.4, -3.3), c(17.4, -9.2), c(12.3, -9.2)], [row(c(12.35, -3.35), c(17.25, -3.35), c(15, -9), 2, w=2.42, fill=.5, lines=False)], **only)


# ---- Thompson Reserve, off Cuttriss Street (way 1238487433): sealed, with white lines, off the state's aerial photo and Rod's photos of 26 December 2026. (It was here as the golf club's, in gravel with logs.
# The way in from Cuttriss Street to the oval runs along its south side: inverloch-thompson-reserve.mjs lays the rest of that)
lot("Thompson Reserve", [(888.9, -1150.3, .6, 1), (909.8, -1150.6, .6, 1), (910.4, -1129.9, 0, 1), (910.6, -1123.9, 0, 1), (888.7, -1123.3, 0, 1), (888.8, -1129.3, 0, 1)],
    [row((889, -1144.9), (888.9, -1129.3), (900, -1138), 6, depth=5.2, w=2.56, fill=.34), row((893.6, -1150.4), (903.7, -1150.5), (899, -1138), 4, depth=5.2, w=2.5, fill=.5), row((909.8, -1145.5), (910.2, -1130), (900, -1138), 6, depth=5.2, w=2.56, fill=.34)])

# ---- three more of the Glade's
# t: under the trees, along the gravel's north side towards Rainbow Park, and back from the noses into the grass
t = lambda s, o: (round(-156.9 + .8622 * s - .5065 * o, 2), round(-133.5 - .5065 * s - .8622 * o, 2))
lot("The Glade, under the trees", [t(-.2, -.2), t(17.2, -.2), t(17.2, 5.6), t(-.2, 5.6)], [row(t(0, 0), t(17, 0), t(8, 9), 6, depth=5, off=.1, w=2.8, fill=.7, lines=False)], **only)
lot("The Glade, on the grass", [(-167.9, -136.9), (-174.6, -140), (-176.8, -135.2), (-170.1, -132.1)], [row((-168.1, -136.9), (-174.3, -139.8), (-172, -130), 2, depth=5, off=.1, w=3.2, fill=1, lines=False)], **only)
lot("The Glade, by Rainbow Park", [(-138.7, -129.3), (-129.2, -135.7), (-132.5, -140.6), (-142, -134.2)], [row((-138.5, -129.5), (-129.5, -135.6), (-137, -138), 4, depth=5, off=.1, w=2.7, fill=.75, lines=False)], **only)

# ---- the foreshore by the Angling Club (way 186249850). It was here as asphalt with white lines and a garden in the middle. Rod's photos of 27 December 2026 show gravel, with people parked on the grass at its
# edge: so only the cars, about where they were. The gravel, the posts and the rest are inverloch-angling-shore.mjs's.
# a: along the posts by the path from the club's end, and back from the noses; e: down the old fence from the street, and back from it
a = lambda s, o: (round(1030.2 + .966 * s + .2584 * o, 2), round(-261.2 + .2584 * s - .966 * o, 2))
e = lambda s, o: (round(1065.6 - .0866 * s - .9962 * o, 2), round(-289.5 + .9962 * s - .0866 * o, 2))
lot("Angling Club, by the path", [a(-.2, -.2), a(24, -.2), a(24, 5.6), a(-.2, 5.6)], [row(a(0, 0), a(23.8, 0), a(12, 9), 8, depth=5, off=.1, w=2.9, fill=.85, lines=False)], **only)
lot("Angling Club, by the fence", [e(-.2, -.2), e(23.6, -.2), e(23.6, 5.6), e(-.2, 5.6)], [row(e(0, 0), e(23.4, 0), e(12, 9), 7, depth=5, off=.1, w=3.2, fill=.45, lines=False)], **only)
lot("Angling Club, under the trees", [(1027.6, -291), (1037.4, -291), (1037.4, -285.2), (1027.6, -285.2)], [row((1027.8, -290.8), (1037.2, -290.8), (1032, -280), 3, depth=5, off=.1, w=3.1, fill=.9, lines=False)], **only)

# ---- Ramsey Boulevard, between the road and the shared path, from Hillside Avenue down to the big cypress (Rod's photos of 27 December 2026): people park nose in to the tussocks, on gravel and on the grass between.
# The town's road is nearer the path than the real one, so they're on a slant here to keep off it, and by the way in to track 23 they're along the road. The gravel and the tussocks are inverloch-ramsey-tracks.mjs's.
def slant(r, by):
    """the same bays with their tails moved `by` metres along, towards the end of the line"""
    (x0, z0), (x1, z1) = r["b"]; L = math.dist(*r["a"]); u = [(q - p) / L for p, q in zip(*r["a"])]
    r["b"] = [(round(x + u[0] * by, 2), round(z + u[1] * by, 2)) for x, z in ((x0, z0), (x1, z1))]; r["a"] = [tuple(round(v, 2) for v in p) for p in r["a"]]; return r


lot("Ramsey Boulevard, along the road", [(-273.6, -.4), (-278.1, 13.6), (-282, 13.4), (-277.2, -1.6)], [row((-274.3, .6), (-278.3, 12.7), (-284, 8), 2, side=True, off=.1, fill=.95, lines=False)], **only)
lot("Ramsey Boulevard, on the grass", [(-277.4, 18.6), (-278.8, 28.4), (-289.8, 51.4), (-295.6, 50.6), (-290.4, 38.6), (-284.6, 19.6)],
    [slant(row((-278, 19.6), (-279.05, 27.7), (-290, 22), 3, depth=4.7, off=.1, w=2.7, fill=.9, lines=False), 1.4), slant(row((-280.4, 30.2), (-289, 48.6), (-300, 40), 7, depth=4.3, off=.1, w=2.9, fill=.7, lines=False), 2.1)], **only)
lot("Ramsey Boulevard, by the tussocks", [(-296.7, 67.4), (-304.4, 85.4), (-306.4, 87.6), (-311.6, 88.4), (-309.4, 83), (-302, 66.4)], [slant(row((-297.9, 68.8), (-304.8, 84.4), (-316, 76), 6, depth=4.3, off=.1, w=2.8, fill=.7, lines=False), 2.1)], **only)

# ---- Ramsey Boulevard, beside Rainbow Park (Rod's photos of 27 December 2026: eleven bays on a slant, nose to the footpath, where the town had grass). The lines, the kerb and the path are off the state's
# aerial photo, to about a quarter of a metre. The path runs right along the kerb, so that's only as high as the street's own (`rise`: how far over the asphalt). The path is inverloch-rainbow-bays.mjs's.
# r: along the road from the corner of Scarborough Street, and out from its middle line towards the park
r = lambda s, o: (round(-132.9 - .5837 * s + .812 * o, 2), round(-222.1 + .812 * s + .5837 * o, 2))
lot("Rainbow Park bays", [(*r(-3.7, 4), 0, 3), (*r(-3.7, 5.2), .15), (*r(-2, 6.6), 1.5), (*r(.1, 10.65), .8), (*r(41.3, 10.65), 1.2), (*r(40.9, 8), 1.5), (*r(40, 4), 0, 3)],
    [dict(slant(row(r(3.09, 10.65), r(38.02, 10.65), r(20, 0), 11, depth=5, w=3.17), -2.65), full=[0, 2, 4, 5, 7, 9])], rise=.05, own=(1, 3))

# ---------------------------------------------------------------- checks, the cut-outs, the cars
LAID = ("bare", "rise", "gone", "lines", "aprons", "posts", "trees", "scrub", "accessible", "things")
def rounded(ring):
    return Polygon([p[:2] for p in ring])


def kerbline(ring):
    """The ring with its corners rounded as inverloch-streets.mjs rounds them (roundRing)."""
    pts, n = [], len(ring)
    for i, p in enumerate(ring):
        a, b, r = ring[i - 1], ring[(i + 1) % n], p[2] if len(p) > 2 else 0
        la, lb = math.dist(p[:2], a[:2]), math.dist(p[:2], b[:2]); ua, ub = [(a[k] - p[k]) / la for k in (0, 1)], [(b[k] - p[k]) / lb for k in (0, 1)]
        half = math.acos(max(-1, min(1, ua[0] * ub[0] + ua[1] * ub[1]))) / 2
        if r <= 0 or math.pi / 2 - half < .02:
            pts.append(tuple(p[:2])); continue
        back = min(r / math.tan(half), la * .48, lb * .48); s, e = [p[k] + ua[k] * back for k in (0, 1)], [p[k] + ub[k] * back for k in (0, 1)]; m = max(2, math.ceil((math.pi - half * 2) / .35))
        pts += [tuple(s[k] * (1 - t) ** 2 + 2 * p[k] * t * (1 - t) + e[k] * t * t for k in (0, 1)) for t in (j / m for j in range(m + 1))]
    return Polygon(pts)


def convex_parts(poly):
    """The polygon as convex pieces, as few as merging its triangles gives."""
    parts = [t for t in triangulate(poly) if poly.buffer(1e-6).contains(t.representative_point()) and t.intersection(poly).area > t.area * .999]
    left = poly.difference(unary_union(parts).buffer(1e-4))
    if left.area > .2:  # (a concave outline the triangles don't follow: clip them to it)
        parts = [g for t in triangulate(poly) for g in [t.intersection(poly)] if g.area > .05 and g.geom_type == "Polygon"]
        if poly.difference(unary_union(parts).buffer(1e-4)).area > poly.area * .02:  # (one so bent that clipping leaves pieces out)
            parts = list(constrained_delaunay_triangles(poly).geoms)
    merged = True
    while merged:
        merged = False
        for i in range(len(parts)):
            for j in range(i + 1, len(parts)):
                u = unary_union([parts[i], parts[j]])
                if u.geom_type == "Polygon" and u.convex_hull.area - u.area < .03 and parts[i].buffer(.01).intersects(parts[j]):
                    parts[i] = u.convex_hull; del parts[j]; merged = True; break
            if merged:
                break
    return [p.simplify(.02) for p in parts]


def packed(key, k):
    return np.frombuffer(base64.b64decode(TOWN[key]), np.int16).reshape(-1, k).astype(float)


BUILT = [Polygon([(b["p"][i] / 10, b["p"][i + 1] / 10) for i in range(0, len(b["p"]), 2)]).buffer(0) for b in TOWN["buildings"] if b["k"] != "roof"]  # (a car can stand under a canopy)
for h in packed("houses", 10):
    c, s, a, b = math.cos(h[4] / 1800 * math.pi), math.sin(h[4] / 1800 * math.pi), h[2] / 20, h[3] / 20
    BUILT.append(Point(h[0] / 4, h[1] / 4).buffer(min(a, b) * .9))
LANES = [(r[0], LineString([(r[5][i] / 10, r[5][i + 1] / 10) for i in range(0, len(r[5]), 2)]), r[3] / 10) for r in TOWN["roads"] if len(r[5]) >= 4]
WIDER = json.loads((ROOT / "town3d/wider/town.json").read_text(encoding="utf8"))  # (past the RACV resort: the made-up cars by Eagles Nest)
CARS = [(c[0] / 4, c[1] / 4) for c in packed("cars", 4)] + [(c[0] / 4, c[1] / 4) for c in np.frombuffer(base64.b64decode(WIDER["cars"]), np.int16).reshape(-1, 4).astype(float)]
AROUND = {"Tennis club": box(455, -1106, 495, -1060), "Eagles Nest": box(-5348, 3515, -5250, 3612),  # (the town parked cars all over it, and in the scrub round it)
          "Primary school": box(-232.6, -686, -189, -644)}  # (its mapped outline takes in the forecourt, where the town parked two more rows)
bad = []


def quads(r):
    skip = set(r.get("skip", ()))
    return [(i, Polygon([lerp(*r["a"], i / r["n"]), lerp(*r["a"], (i + 1) / r["n"]), lerp(*r["b"], (i + 1) / r["n"]), lerp(*r["b"], i / r["n"])])) for i in range(r["n"]) if i not in skip]


def off_the_streets(ring, own=()):
    """own: classes of street that don't count (its own lanes, where the ring says itself where it's open). No kerb where the edge runs over a street or a lane: the edge is cut where it meets the other's, and that length left open."""
    out = []; STREETS = unary_union([l.buffer(w / 2 + (.05 if c <= 3 else .2), cap_style="flat") for c, l, w in LANES if c <= 4 and c not in own])
    for i, p in enumerate(ring):
        q = ring[(i + 1) % len(ring)]; e = LineString([p[:2], q[:2]])
        if len(p) > 3 and p[3] or not e.intersects(STREETS):
            out.append(list(p)); continue
        cuts = sorted({0.0, 1.0} | {round(e.project(Point(c), normalized=True), 4) for g in getattr(e.intersection(STREETS), "geoms", [e.intersection(STREETS)]) for c in g.coords})
        for a, b in zip(cuts, cuts[1:]):
            m = e.interpolate((a + b) / 2, normalized=True); on = STREETS.contains(m)
            out.append([*(p[:2] if a == 0 else lerp(p, q, a)), p[2] if a == 0 and len(p) > 2 and not on else 0] + ([1] if on else []))
    return out


rnd = random.Random(22122026); total = cars = 0
for L in LOTS:
    L["ring"] = off_the_streets(L["ring"], L.get("own", ())); poly = rounded(L["ring"]); L["poly"] = poly
    if not poly.is_valid:
        bad.append((L["name"], "its outline crosses itself")); continue
    if L.get("aprons"):  # (concrete up to the back of the kerb, round its corners)
        kerbs = kerbline(L["ring"]).buffer(.12, join_style="mitre"); L["aprons"] = [[[round(x, 2), round(z, 2)] for x, z in Polygon(a).difference(kerbs).simplify(.01).exterior.coords[:-1]] for a in L["aprons"]]
    gardens = [rounded(g["ring"]) for g in L["gardens"]]; seen = []
    for g in gardens:
        if not poly.buffer(-.3).contains(g):
            bad.append((L["name"], "a garden runs off it"))
    for B in BUILT:
        if B.intersects(poly) and B.intersection(poly).area > 1:
            bad.append((L["name"], "a building stands on it at %d, %d (%.0f m2)" % (B.centroid.x, B.centroid.y, B.intersection(poly).area)))
    for r in L["rows"]:
        full = []
        for i, q in quads(r):
            total += 1
            if not poly.buffer(.12).contains(q):
                bad.append((L["name"], "bay %d of %s is off the asphalt" % (i, [round(v) for v in r["a"][0]])))
            if any(q.intersection(g).area > .05 for g in gardens):
                bad.append((L["name"], "bay %d of %s is on a garden" % (i, [round(v) for v in r["a"][0]])))
            if any(q.intersection(o).area > .05 for o in seen):
                bad.append((L["name"], "bay %d of %s is on another" % (i, [round(v) for v in r["a"][0]])))
            seen.append(q)
            if i in r["full"] if "full" in r else rnd.random() < r["fill"] and i not in r.get("free", ()):
                full.append(i)
        r["cars"] = full; cars += len(full); r.pop("fill"); r.pop("free", None); r.pop("full", None)
    for _ in range(L.pop("spare", 0)):  # (it had this many more bays once: the car parks after it keep the cars they had)
        rnd.random()
    # what the model has there is cut out first: a little in from the edge, so its lanes run in under this one's
    # (and the town's own parked cars that would stand half on it, or double-parked at its bays, go too)
    L["tidy"] = [[float(x), float(z)] for x, z in CARS if poly.buffer(1.7).contains(Point(x, z)) and not poly.buffer(-.35).contains(Point(x, z)) or L["name"] in AROUND and AROUND[L["name"]].contains(Point(x, z)) and not poly.contains(Point(x, z))]
    inner = poly.buffer(-.35)
    L["clear"] = [p for p in convex_parts(inner)] if inner.geom_type == "Polygon" else []
    cover = unary_union([p.buffer(.03) for p in L["clear"]])
    if inner.difference(cover).area > inner.area * .02 or cover.difference(poly).area > .1:
        bad.append((L["name"], "its cut-outs don't cover it (%.1f m2 missed, %.1f over)" % (inner.difference(cover).area, cover.difference(poly).area)))
for i, A in enumerate(LOTS):
    for B in LOTS[i + 1:]:
        if A["poly"].intersection(B["poly"]).area > .1:
            bad.append((A["name"], "overlaps " + B["name"]))
if __name__ == "__main__":
    for b in bad:
        print("  ", *b)
    print(len(LOTS), "car parks,", total, "bays,", cars, "cars,", sum(len(L["clear"]) for L in LOTS), "cut-outs,", sum(len(L["tidy"]) for L in LOTS), "cars tidied away;", len(bad), "faults")
    if bad and "--draw" not in sys.argv:
        raise SystemExit(1)

    def n(v):
        return ("%.2f" % v).rstrip("0").rstrip(".") if isinstance(v, float) else str(v)

    def js(v):
        if isinstance(v, bool):
            return "true" if v else "false"
        if isinstance(v, (int, float)):
            return n(float(v)) if isinstance(v, float) else str(v)
        if isinstance(v, str):
            return json.dumps(v)
        if isinstance(v, dict):
            return "{ " + ", ".join("%s: %s" % (k, js(x)) for k, x in v.items()) + " }"
        return "[" + ", ".join(js(x) for x in v) + "]"
    text = ["// Inverloch's car parks. Written by tools/inverloch/lots.py, which says where each comes from and checks them: change them there, not here.",
            "// Map data (c) OpenStreetMap contributors, ODbL. Explore metres; ring: [x, z, corner radius, 1 where there's no kerb to the next, 2 a sandy shoulder, 3 no kerb and nothing laid behind where it stops];",
            "// clear: convex rings the model's own lanes, cars and trees are taken out of first; tidy: parked cars by its edge that go as well.", "export const LOTS = ["]
    for L in LOTS:
        o = dict(name=L["name"], tone=L["tone"], ring=[[float(p[0]), float(p[1])] + ([float(p[2])] if len(p) > 2 and (p[2] or len(p) > 3) else []) + ([int(p[3])] if len(p) > 3 and p[3] else []) for p in L["ring"]], rows=L["rows"])
        for k in ("gardens", "arrows", "logs"):
            if L[k]:
                o[k] = L[k]
        for k in LAID:
            if L.get(k):
                o[k] = L[k]
        if L["tidy"]:
            o["tidy"] = L["tidy"]
        o["clear"] = [[[round(x, 2), round(z, 2)] for x, z in p.exterior.coords[:-1]] for p in L["clear"]]
        text.append("  " + js(o) + ",")
    text.append("];")
    body = "\n".join(text) + "\n"
    if "--check" in sys.argv:
        if not OUT.exists() or OUT.read_text(encoding="utf8") != body:
            raise SystemExit("town3d/inverloch-lots.mjs isn't what this writes")
        print("the file is up to date")
    else:
        OUT.write_text(body, encoding="utf8"); print("wrote", OUT.relative_to(ROOT), len(body), "bytes")
