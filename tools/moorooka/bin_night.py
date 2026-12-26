#!/usr/bin/env python3
"""Bin night in Moorooka: which day each house's wheelie bins are picked up, and where they stand at the kerb the night before (town3d/moorooka-bins.mjs does the rest).

    python3 tools/moorooka/bin_night.py            # changes nothing: how many go to the kerb, by day
    python3 tools/moorooka/bin_night.py --write    # town3d/moorooka/yards.bin

The days are Brisbane City Council's own, from "Waste collection days - collection days" and "- collection weeks" on data.brisbane.qld.gov.au (CC BY 4.0, brought up to date 18 December 2026, read
26 December 2026). They go by address, and the town has no addresses, so each set of bins here has the day of the street it's put out in: DAYS below. Where a street has two days and nothing says which
house is which, the day is 0: the bins stay in, and the card says to look the address up.

A day is two figures: the day of the week (1 Monday to 7 Sunday), then Council's zone (1 or 2), which says which weeks the yellow bin goes out. In yards.bin a set of bins (kind 10) has it in its fifth
number. Its sixth is 1 if it goes to the kerb, and 2 more if the house has a green bin. Each that goes has a row of its own at the end (kind 15): where it stands at the kerb, which way its back is, and
the same two numbers.

Where a set stands: on the grass behind the kerb, out from its own house, with room for the two bins that go out at once a good 30 cm apart (Council's rule), and off driveways, footpaths, trees, poles,
letterboxes, bus stops and the neighbours' bins. Where the footpath comes right to the kerb they're on the grass behind it, or over its edge if there's a fence there. Run it again after anything that moves houses, bins, driveways or footpaths: it starts from the bins beside the houses, so the same town gives the same rows.
"""
import base64
import json
import re
import subprocess
import sys
from collections import Counter

import cv2
import numpy as np
from scipy.spatial import cKDTree

import driveways as D
from ground_patch import ASPH, CONC, EARTH, LAWN, START
from join_paths import whole
from set_back import Kerbs, buildings
from tidy_things import ROOM

BINS, KERB = 10, 15
YARDS, TOWN = D.TOWN / "yards.bin", D.TOWN / "town.json"
BEHIND, DEEP, WIDE = .74, .36, .76               # how far the middle of a bin is behind the front of the kerb, half how deep one is, half how wide two are with the gap between them (metres)
FAR, MOST, APART = 45., 70., 2.1                 # how far a set can go to the kerb, with something for each fence and wall in the way, and the least from the middle of one to the next along it
WALL, FENCE, THING, ROAD = 10, 11, 12, 13
NOT = [(-183, -308, 20)]                         # and nowhere round here: the garden under Luxworth Place's sign, which the town draws by hand

# the streets whose bins aren't Friday, Zone 1
DAYS = {22: """Baldock Street, Dexter Street, Ellen Street, Evesham Street, Gow Street, Kensal Street, Lucy Street, Michlin Street, Unwin Street,
    Albemarle Street, Allawah Street, Annie Street, Bedivere Street, Biarra Street, Black Street, Boobook Street, Bow Street, Bradley Street, Brooke Street, Cambridge Street, Cardross Street, Cook Street, Corella Street,
    Crichton Street, Darnley Street, Dawn Street, Dawson Street, Elmes Road, Ethel Street, Galah Street, Goburra Street, Green Street, Grosvenor Street, Heaton Street, Lake Street, Leeds Street,
    Livingstone Street, Melbourne Street, Moolabin Crescent, Nathan Terrace, O'Loan Street, Ortive Street, Palomar Road, Paragon Street, Park Lane, Park Road, Patrick Street, Pegg Road, Pulle Street,
    Querrin Street, School Road, Simon Street, Soden Street, Somerset Street, South Street, Stamford Street, Stevens Street, Tees Street, Tennyson Memorial Avenue, Varley Street, Wattle Avenue,
    Wilkie Street, Wingarra Street""",
        41: "Downes Street, Ekibin Road East",
        0: "Ellington Street, Esther Street, Laura Street, Shaftesbury Street, Weller Road, Fairfield Road"}
DAY = {n.strip(): k for k, L in DAYS.items() for n in L.split(",")}


def day(street, way, x, z):
    """the day for bins put out at a place: the street's name, and the way from it to the house"""
    if street == "Ipswich Road":                  # odd numbers 813 to 1145, the railway's side: Tuesday. The even side, and both sides from 1200 on: Friday. (Annerley and Rocklea have three days each)
        return 0 if not -1290 < z < 740 else 22 if way[0] < 0 and z < 300 else 51
    if street == "Cracknell Road":                # even numbers, the north side: Thursday
        return 41 if way[1] < 0 else 51
    if street == "Beaudesert Road" and z > 1150:  # (Rocklea's end)
        return 0
    return DAY.get(street, 51)


def green(x, z):
    """whether a set has a green bin: 4 in 10 do, by where it stands, as the model picked them before the sixth number said so (Dn in moorooka-model.js)"""
    a = ((x * 31 + z * 17) & 0xffffffff) + 7 & 0xffffffff
    a = a + 0x6D2B79F5 & 0xffffffff
    t = (a ^ a >> 15) * (1 | a) & 0xffffffff
    t = (t + ((t ^ t >> 7) * (61 | t) & 0xffffffff) & 0xffffffff) ^ t
    return ((t ^ t >> 14) & 0xffffffff) / 4294967296 < .4


def px(p):
    """places in the town, in 1/16ths of a pixel of the ground plan, for OpenCV"""
    return np.round((np.asarray(p, float).reshape(-1, 2) - START) / (D.PX, D.PZ) * 16 - 8).astype(np.int32)


def ground(T, Y, lamps):
    """the ground plan with everything that stands on it drawn over the top"""
    _, K = whole()
    per = 16 / D.PX
    line = lambda a, b, r, k: cv2.line(K, *map(tuple, px([a, b]).tolist()), k, max(1, round(2 * r / D.PX)), cv2.LINE_8, 4)
    dot = lambda p, r, k: cv2.circle(K, tuple(px(p)[0].tolist()), round(r * per), k, -1, cv2.LINE_8, 4)
    for r in T["roads"]:
        if r[0] <= 3:
            p = np.array(r[5], float).reshape(-1, 2) / 10
            for a, b in zip(p[:-1], p[1:]):
                line(a, b, r[3] / 20, ROAD)
    for _, q in buildings(T)[1]:
        cv2.fillPoly(K, [px(q)], WALL, cv2.LINE_8, 4)
    f = np.frombuffer(base64.b64decode(T["fences"]), "<i2").reshape(-1, 4) / 10
    segs = [(q[:2], q[2:]) for q in f]
    app = (D.ROOT / "app.html").read_text(encoding="utf-8")
    a = app.index("const MOO_LITE = [")
    num = r"(-?[\d.]+)"
    segs += [(np.array(m.groups()[:2], float), np.array(m.groups()[2:], float)) for m in re.finditer(rf"\{{ N: \[{num}, {num}\], S: \[{num}, {num}\], f:", app[a:app.index("\n  ];", a)])]
    segs += [(q[1:3] / 10, q[4:6] / 10) for q in Y[Y[:, 0] == 13]]
    for a, b in segs:
        line(a, b, .2, FENCE)
    for q in Y:
        if q[0] in ROOM and q[0] not in (BINS, 12, 13):
            dot(q[1:3] / 10, min(ROOM[q[0]], 1.6), THING)
    for p in np.frombuffer(base64.b64decode(T["trees"]), "<i2").reshape(-1, 3)[:, :2] / 4:
        dot(p, .5, THING)
    for p in lamps:
        dot(p, .5, THING)
    for p in np.array(T["busStops"], float).reshape(-1, 2) / 10:
        dot(p, 4.5, THING)
    for x, z, h in np.frombuffer(base64.b64decode(T["cars"]), "<i2").reshape(-1, 4)[:, :3].astype(float):
        u, c = np.radians(h / 10), np.array([x, z]) / 4
        a, b = np.array([np.sin(u), np.cos(u)]) * 2.4, np.array([np.cos(u), -np.sin(u)]) * 1.05
        cv2.fillPoly(K, [px([c + a + b, c + a - b, c - a - b, c - a + b])], THING, cv2.LINE_8, 4)
    return K, segs


def at(K, P):
    c, r = (np.clip(((P[..., k] - START[k]) / (D.PX, D.PZ)[k]).astype(int), 0, len(K) - 1) for k in (0, 1))
    return K[r, c]


def over(a, b):
    return a[..., 0] * b[..., 1] - a[..., 1] * b[..., 0]


def streets(T):
    """the named streets, a place every 2 m"""
    P, S = [], []
    for r in T["roads"]:
        if r[0] <= 3 and r[4] >= 0:
            p = np.array(r[5], float).reshape(-1, 2) / 10
            for a, b in zip(p[:-1], p[1:]):
                n = max(1, int(np.hypot(*(b - a)) / 2))
                P.append(a + (b - a) * np.linspace(0, 1, n + 1)[:, None])
                S += [T["names"][r[4]]] * (n + 1)
    return cKDTree(np.vstack(P)), S


def main():
    T, Y = json.loads(TOWN.read_text(encoding="utf-8")), np.frombuffer(YARDS.read_bytes(), "<i2").reshape(-1, 6).copy()
    Y = Y[Y[:, 0] != KERB]
    lamps = np.array(json.load(open(next(a for a in sys.argv[1:] if a.endswith(".json")))), float).reshape(-1, 4)[:, [0, 2]]
    _, plain = whole()
    kerbs = Kerbs(plain)
    K, segs = ground(T, Y, lamps)
    tree, names = streets(T)
    bins = np.flatnonzero(Y[:, 0] == BINS)
    B = Y[bins, 1:3] / 10

    # ---- every place at a kerb with room for two bins. X: the front of the kerb, N: the way off the road, M: the middle of the bins. On the grass behind the kerb; or where the footpath
    # comes right to it, on the grass behind that, if no fence is in between; or with their backs over the edge of the path, if a metre of it's left to walk on
    X, N, C, S = kerbs.X, kerbs.N, kerbs.C, kerbs.S
    first, last = kerbs.first[C], kerbs.first[C + 1] - 1
    ok = np.isfinite(cKDTree(B).query(X, distance_upper_bound=FAR)[0])
    ok &= (S - S[first] > WIDE + .3) & (S[last] - S > WIDE + .3)                            # (not at the end of a kerb)
    drop = np.frombuffer(base64.b64decode(T["kerbDrop"]), "<i2").reshape(-1, 3) / 10         # (nor where it's let down for a driveway)
    d, j = cKDTree(drop[:, :2]).query(X, k=3)
    ok &= (d > drop[j, 2] + .5 + WIDE + .15).all(1)
    lines = np.array(json.loads(subprocess.run(["node", str(D.ROOT / "tools/moorooka/kerb_lines.mjs")], check=True, capture_output=True, text=True).stdout))
    hand = lines[lines[:, 9] > 0]                                                            # (nor where a piece of the town draws its own paving, which stands a little higher)
    ok &= ~np.isfinite(cKDTree(np.vstack([hand[:, :2] + (hand[:, 2:4] - hand[:, :2]) * t for t in np.linspace(0, 1, 9)])).query(X, distance_upper_bound=1.5)[0])
    for x, z, r in NOT:
        ok &= np.hypot(*(X - (x, z)).T) > r
    i = np.arange(len(X))
    ok &= np.abs((N[np.minimum(i + 3, last)] * N[np.maximum(i - 3, first)]).sum(1)) > .97    # (nor round a corner)
    side = np.stack([-N[:, 1], N[:, 0]], 1)
    a, b = (v.ravel()[None, :, None] for v in np.meshgrid(np.linspace(-WIDE - .1, WIDE + .1, 9), np.linspace(-DEEP, DEEP + .05, 5)))

    def room(i, out, *kinds):
        m = X[i] + N[i] * out[:, None]
        return np.isin(at(K, m[:, None] + side[i][:, None] * a + N[i][:, None] * b), kinds).all(1)
    i = np.flatnonzero(ok)
    at_kerb = room(i, np.full(len(i), BEHIND), LAWN, EARTH)
    j = i[~at_kerb & (kerbs.back[i] < 3.5)]
    past = kerbs.back[j] + .15 + DEEP
    clear = room(j, past, LAWN, EARTH) & ~np.isin(at(K, X[j][:, None] + N[j][:, None] * (past[:, None] * np.linspace(.2, 1, 24))[..., None]), (FENCE, WALL)).any(1)
    over_it = room(j, np.full(len(j), BEHIND), LAWN, EARTH, CONC) & (kerbs.back[j] - BEHIND - DEEP > 1)
    i, out = np.r_[i[at_kerb], j[clear], j[over_it]], np.r_[np.full(at_kerb.sum(), BEHIND), past[clear], np.full(over_it.sum(), BEHIND)]
    extra = np.r_[np.zeros(at_kerb.sum() + clear.sum()), np.full(over_it.sum(), 2.)]
    M, N = X[i] + N[i] * out[:, None], N[i]
    print(at_kerb.sum(), "places at a kerb with room,", clear.sum(), "behind a footpath that comes right to one and", over_it.sum(), "over the edge of a path")

    # ---- the nearest of them to each set of bins that's out the front of its own house
    spots = cKDTree(M)
    F = np.array([[*a, *b] for a, b in segs])
    mid, half = (F[:, :2] + F[:, 2:]) / 2, np.hypot(*(F[:, 2:] - F[:, :2]).T) / 2
    fences = cKDTree(mid)
    choice = []
    for p in B:
        c = np.array(spots.query_ball_point(p, FAR), int)
        if not len(c):
            choice.append([])
            continue
        q = M[c]
        far = np.hypot(*(q - p).T)
        on = at(K, p + (q - p)[:, None] * np.linspace(0, 1, 90)[None, 1:-1, None])
        cost = far + extra[c] + 8 * (on == WALL).mean(1) * far                                       # (round a house, not through it)
        cost[(on == ROAD).any(1)] = np.inf                                                  # (and never across a road)
        f = F[[n for n in fences.query_ball_point(p, FAR + 30) if np.hypot(*(mid[n] - p)) < FAR + half[n]]]
        if len(f):                                                                          # (over a side fence is next door's)
            u, v, w = f[None, :, :2], f[None, :, 2:], (q - p)[:, None]
            cost += 12 * ((over(w, u - p) * over(w, v - p) < 0) & (over(v - u, p - u) * over(v - u, q[:, None] - u) < 0)).sum(1)
        o = np.argsort(cost)[:160]
        choice.append([(float(cost[n]), int(c[n])) for n in o if cost[n] < MOST])
    order = sorted((q[0][0], k) for k, q in enumerate(choice) if q)
    taken, spot = {}, {}
    for _, k in order:
        for cost, m in choice[k]:
            x, z = M[m]
            g = (int(x // 4), int(z // 4))
            if not any(np.hypot(x - u, z - v) < APART for e in (-1, 0, 1) for f in (-1, 0, 1) for u, v in taken.get((g[0] + e, g[1] + f), ())):
                taken.setdefault(g, []).append((x, z))
                spot[k] = m, cost
                break

    # ---- the days, and the rows
    rows, tell, had = [], Counter(), (Y[bins, 4:] > 0).any()
    for k, n in enumerate(bins):
        p = M[spot[k][0]] if k in spot else B[k]
        d, j = tree.query(p)
        way = N[spot[k][0]] if k in spot else B[k] - tree.data[j]
        when = day(names[j], way, *p)
        out = k in spot and when > 0
        Y[n, 4:] = when, out + 2 * (bool(Y[n, 5] & 2) if had else green(*map(int, Y[n, 1:3])))
        tell[when, bool(out)] += 1
        if out:
            m = spot[k][0]
            rows.append([KERB, *np.round(M[m] * 10).astype(int), round(np.degrees(np.arctan2(*N[m])) * 10) % 3600, *Y[n, 4:]])
    print(len(rows), "of", len(bins), "sets go to the kerb")
    for (when, out), n in sorted(tell.items()):
        print(f"  day {when:2d} {'to the kerb' if out else 'stay in   '} {n}")
    far = np.array([np.hypot(*(M[spot[k][0]] - B[k])) for k in spot])
    print("metres from the house: half within %.0f, nine in ten within %.0f, the most %.0f" % (*np.percentile(far, [50, 90]), far.max()))
    if "--write" in sys.argv:
        YARDS.write_bytes(np.vstack([Y, np.array(rows)]).astype("<i2").tobytes())
        print("written")
    return dict(B=B, M=M, N=N, spot=spot, rows=rows, names=names, tree=tree, choice=choice)


if __name__ == "__main__":
    main()
