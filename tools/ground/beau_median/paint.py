"""The paint on Beaudesert Road (Ash, 24 December 2026: "the road lines on beaudesert rd in moorooka prime feel a bit off"). real.py says
what is there and at which station; this sets it out from the model's own lanes, for design.py.

- Lane lines: along each carriageway's own line in town.json (where the model's traffic keeps its two lanes, 1.7 m either side), smoothed
  (3 m) so a dash lies along the bend, not along one straight piece of the map. Broken only at the junctions with lights.
- Turn lanes: their line runs beside the lane line the whole way, with the room between lane line and median shared out between the two
  lanes (three southbound at Evans Road, where there are two through lanes beside it). Arrows down the middle of the turn lane. No edge line along the median there, as in the photograph.
- Side streets: a give way line along the kerb line across the half a car comes out of (a stop line, further back, at lights).

What it makes, in model metres: arrows [x, z, the way it travels (x, z), the side it turns to (x, z)]; lines [kind, [x, z, ...]], the kinds
as in app.html's BEAU_PAINT (0 solid, 1 short dashes, 2 lane dashes, 3 stop line, 4 crossing, 5 give way); bare, where the model leaves
its own paint off: [metres either side, [x, z, ...]]; legs, the same for the two side streets at Durack Street, by name; patches, the red ones
there: [x, z] for each of four corners (real.py's LEGS). An arrow's seventh number is 1 if it's straight on as well as a turn."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import common as K
import json, numpy as np
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
import axis, mid, real
M = np.load(K.work('mid.npy')); TM = cKDTree(M[:, :2])
SHARE, LEAST, MOST = 0.52, 2.7, 3.4        # the through lane's share of the room beside a turn lane, and how narrow and wide it can be
SOUTH = 1312.0                              # the overpass: from here on the road is on its deck and the model paints it
def station(P):
    """Station and offset of points (stations run on past the ends)."""
    P = np.atleast_2d(P); j = TM.query(P)[1]; D = P - M[j, :2]
    return j + (D * M[j, 2:4]).sum(1), D[:, 0] * -M[j, 3] + D[:, 1] * M[j, 2]
def lane(ways, z0):
    P = np.vstack([p if i == 0 else p[1:] for i, p in enumerate(axis.chain(ways, z0)[1])]); R = mid.resample(P, 0.5)
    S = np.c_[gaussian_filter1d(R[:, 0], 6, mode='nearest'), gaussian_filter1d(R[:, 1], 6, mode='nearest')]
    s, o = station(S); k = np.argsort(s, kind='stable'); return R, S[k], s[k], o[k]
LANES = {1: lane(axis.south, -1125), -1: lane(axis.north, 1650)}
off = lambda hd, s: np.interp(s, LANES[hd][2], LANES[hd][3])
def no_edge_line(S):
    """4 at the stations with no line along the median's east edge, 8 the west: beside a turn lane, up to 8 m from the junction."""
    f = np.zeros(len(S), int)
    for hd, dash, solid in real.TURNS:
        a, b = (dash[0] - 2, solid[1] - 8) if hd > 0 else (solid[0] + 8, dash[1] + 2); f[(S >= a) & (S <= b)] += 4 if hd > 0 else 8
    return f
def thin(P, tol=0.02):
    """The same line with fewer points (none moved, nothing more than 2 cm out)."""
    P = np.asarray(P); keep = [0, len(P) - 1]; todo = [(0, len(P) - 1)]
    while todo:
        a, b = todo.pop()
        if b - a < 2: continue
        d = P[b] - P[a]; q = P[a + 1:b] - P[a]; h = np.abs(q[:, 0] * d[1] - q[:, 1] * d[0]) / max(np.hypot(*d), 1e-9); i = int(np.argmax(h))
        if h[i] > tol: keep.append(a + 1 + i); todo += [(a, a + 1 + i), (a + 1 + i, b)]
    return P[sorted(set(keep))]
flat = lambda P: [round(float(v), 2) for v in np.asarray(P).ravel()]
DIGITS = {'5': [[0, 1, 1, 1], [0, 1, 0, .55], [0, .55, 1, .55], [1, .55, 1, 0], [1, 0, 0, 0]], '0': [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0]]}   # strokes, each [across, up, across, up]
def leg_paint(add, arrows):
    """The junction with Durack Street and Pampas Street: their lines, arrows and red patches (real.LEGS)."""
    legs, patches = {}, []
    for name, L in real.LEGS.items():
        a, b = np.array(L['at'], float); d = (b - a) / np.hypot(*(b - a)); left = np.array([d[1], -d[0]]); P = lambda q: [a + d * u + left * v for u, v in np.reshape(q, (-1, 2))]
        for q in L['solid'] + L['dash']: add(0, P(q))
        if L['stop']: add(3, P(L['stop']))
        for u, v, side, on in L['arrows']:          # (they face the junction, so their left is the way out's right)
            arrows.append([round(float(c), 3) for c in (*P([u, v])[0], *-d, *(-left if side == 'l' else left))] + ([1] if on else []))
        patches.append([round(float(c), 2) for c in np.ravel(P(L['red']))]); legs[name] = [1.0, flat(P([0, 0, L['bare'], 0]))]
    for q in real.LEG_CROSS: add(4, np.reshape(q, (-1, 2)))
    for q in real.GUIDES: add(6, np.reshape(q, (-1, 2)))
    return legs, patches
def make(world, edges):
    lines, arrows = [], []; add = lambda kind, P: lines.append([kind, flat(thin(P))])
    along = lambda a, b, o: np.array([world(s, o(s)) for s in np.r_[np.arange(a, b, 0.5), b]])
    edge = lambda s, side: float(np.interp(s, *(lambda e: (e[0], e[1 if side < 0 else 2]))(min(edges, key=lambda e: max(e[0][0] - s, s - e[0][-1], 0)))))   # the nearest island's
    # the lane lines: solid up to the lights, and dashes (starting 9 m on from anything solid) for the rest
    for hd, (_, P, s, _) in LANES.items():
        P, s = P[P[:, 1] < SOUTH], s[P[:, 1] < SOUTH]; solid, gaps = real.SOLID[hd], real.GAPS[hd]
        for a, b in solid: add(0, P[(s >= a) & (s <= b)])
        cuts = sorted(solid + gaps); a = -48.0
        for c in cuts + [[s[-1], s[-1]]]:
            if c[0] - a > 4: add(2, P[(s >= a) & (s <= c[0])])
            a = max(a, c[1] + (9 if c in solid else 0))
    # the turn lanes. The line stops short of where the median's edge would touch it
    turn = {}
    for hd, dash, solid in real.TURNS:
        wide_ = lambda s: abs(float(off(hd, s)) - edge(s, -hd)); room = float(np.median([wide_(s) for s in np.arange(*solid)])); two = room > 8.5   # (two through lanes inside the lane line)
        mine = [s for s, h in real.ARROWS if h == hd and min(dash[0], solid[0]) - 3 <= s <= max(dash[1], solid[1]) + 3]; room = min([room] + [wide_(s) for s in mine])   # (as wide as it is at its narrowest arrow)
        D = float(np.clip(room / 3 if two else SHARE * room, LEAST, MOST)); a, b = dash
        for n in (1, 2)[:1 + two]:
            o = lambda s, hd=hd, D=D * n: float(off(hd, s)) + hd * D
            clear = [s for s in np.arange(a - 12 * (n < 1 + two), b, 0.5) if (edge(s, -hd) - o(s)) * hd > 0.35]; ends = (clear[0], b) if hd > 0 else (a, clear[-1])
            if n == 1 + two: add(1, along(*ends, o)[::hd]); add(0, along(*solid, o)); turn[(hd, solid[1] if hd > 0 else solid[0])] = o
            else: add(2, along(max(clear[0], a), solid[1] - 24, o)); add(0, along(solid[1] - 15, solid[1] - 1, o))     # (southbound at Evans Road only)
        print('  turn lane %s %6.1f-%6.1f: through lane%s %.2f m, turn lane %.2f m' % ('S' if hd > 0 else 'N', min(dash[0], solid[0]), max(dash[1], solid[1]), 's' * two, D, room - D * (1 + two)))
        for s in mine:
            c = (o(s) + edge(s, -hd)) / 2; p = world(s, c); d = world(s + 0.5, c) - world(s - 0.5, c); d /= np.hypot(*d); n = np.array([-d[1], d[0]])
            arrows.append([round(float(v), 3) for v in (*p, *(d * hd), *(n * hd))])
    assert len(arrows) == len(real.ARROWS), 'an arrow with no turn lane'     # (before the side streets' are added)
    # across the gaps in the median, from line to line: a turn lane's where it has one there, or the one along the median's edge
    for a, b in real.OPEN:
        for hd in (1, -1):
            by = [next((o for (h, q), o in turn.items() if h == hd and abs(q - s) < 1.6), None) for s in (a, b)]
            ends = [o(s) if o else edge(s + in_, -hd) - hd * 0.33 for o, s, in_ in zip(by, (a, b), (-7, 7))]      # (7 m in, where it's its full width)
            add(1, along(a + 3, b - 2, lambda s: float(np.interp(s, [a, b], ends))))
    for kind, L in ((3, real.STOPS), (4, real.CROSS)):
        for s0, o0, s1, o1 in L: add(kind, [world(s0, o0), world(s1, o1)])
    # the side streets: every street the model gives way lines to (and the one lane ones) that ends on either carriageway
    t = json.load(open(K.TOWN)); beau = t['names'].index('Beaudesert Road')
    raw = {hd: cKDTree(LANES[hd][0]) for hd in LANES}; wide = [(mid.resample(p, 0.5), t['roads'][i][3] / 10) for i, p in axis.W.items()]
    for cls, _, fl, w, nm, pts in t['roads']:
        if nm == beau or cls not in (2, 3) or fl & 3 or w < 46 or len(pts) < 4: continue
        p = np.array(pts, float).reshape(-1, 2) / 10; name = t['names'][nm] if nm >= 0 else ''
        on = [min(raw[hd].query(e)[0] for hd in raw) < 1.5 for e in (p[0], p[-1])]
        if not any(on) or all(on) or name == 'Bohain Street' or real.LEGS.get(name, {}).get('stop'): continue     # (a piece across the median; Bohain Street's are MOO_CORNER's; Durack Street's is in LEGS)
        if on[0]:
            if fl & 4: continue                                             # (one way, away from the main road)
            p = p[::-1]
        if p[-1][1] > SOUTH or np.hypot(*np.diff(p, axis=0).T).sum() < 12: continue
        hd = min(raw, key=lambda h: raw[h].query(p[-1])[0]); st = float(station(p[-1])[0][0])
        if not -40 < st < len(M) or name in ('Evans Road', 'Muriel Avenue'): continue     # (those two come in as several one way pieces side by side: no one line fits)
        half = max(ww for q, ww in wide if cKDTree(q).query(p[-1])[0] < 1.5) / 2; lights = any(a <= st <= b for a, b in real.LIGHTS)
        r = mid.resample(p, 0.1)[::-1]; d = raw[hd].query(r)[0]; i = int(np.argmax(d >= half + (4.2 if lights else 0.45)))
        go = r[max(i - 10, 0)] - r[i + 10]; go /= np.hypot(*go); left = np.array([go[1], -go[0]])                       # (the way it comes out, and its left)
        k = raw[hd].query(r[i])[1]; R = LANES[hd][0]; tan = R[min(k + 4, len(R) - 1)] - R[max(k - 4, 0)]; tan /= np.hypot(*tan); tan *= np.sign(tan @ left)
        sk = max(abs(tan @ left), 0.5); w /= 10
        a, b = (-w / 2 + 0.3, w / 2 - 0.3) if fl & 4 else (0.15, w / 2 - (0.3 if lights else -0.6))
        add(3 if lights else 5, [r[i] + tan * a / sk, r[i] + tan * b / sk])
        print('  %-20s %s at %6.1f  %s' % (name, 'E' if hd > 0 else 'W', st, 'stop line' if lights else 'give way'))
    legs, patches = leg_paint(add, arrows)
    for word, st, hd in real.WORDS:                  # in the middle of each lane (1.7 m either side of the lane line), read by whoever's driving: 3.6 m tall, 0.8 m a digit
        for lane_ in (-1.7, 1.7):
            for i, c in enumerate(word):
                x0 = (i - (len(word) - 1) / 2) * 1.1 - .4; at = lambda q, y: world(st + hd * (y - .5) * 3.6, float(off(hd, st + hd * (y - .5) * 3.6)) + lane_ + hd * (x0 + q * .8))
                for q in DIGITS[c]:
                    p, r = at(q[0], q[1]), at(q[2], q[3]); e = (r - p) / np.hypot(*(r - p)) * 0.1; add(7, [p - e, r + e])      # (half its width on at each end, so the corners are square)
    bare = [[9.0, flat(thin(LANES[hd][0], 0.3))] for hd in LANES]
    bare += [[1.5, flat(axis.W[i])] for i in axis.W if t['roads'][i][3] < 55]      # (Beaudesert Road's own one lane slips: no lane line)
    return dict(arrows=arrows, lines=lines, bare=bare, legs=legs, patches=patches)
