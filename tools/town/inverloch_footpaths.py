"""Inverloch's footpaths in the street list: the ones lying on the asphalt moved off it, gaps joined, and the ones built since they were mapped.

Ash, 22 December 2026: "Fix up footpaths" and, from the ideas list, "Footpaths for the rest of town". Three jobs, all in town.json, which the
model draws its paths from, the map shows, and people walk along (and a fourth for looks, KNIT, at the end):

1. PUSH: paths mapped so close to a street that the model laid them on its asphalt (its streets are narrower or wider than the real ones). The
   stretch that runs along the street moves out to a set distance from its edge, following it round the corner. The rest stays where it was mapped.
2. JOIN: the same footpath mapped in pieces, with nothing between them.
3. NEW: footpaths the council has built since. Which streets and how far come from its project pages (READ THE NOTES by each). Its pages
   don't say how far off the kerb they run, nor always which side, so those are worked out from the pieces that are mapped and are estimates.

Each path is found by where it starts and ends (metres in the model, x east, z south), so the list can be rebuilt and this run again. It
stops if one isn't where it expects, which also means it can't be run twice.

    pip install shapely numpy
    python3 tools/town/inverloch_footpaths.py town3d/town.json            # says what it would do
    python3 tools/town/inverloch_footpaths.py town3d/town.json --write    # does it, and says what the file's ?v= is now (app.html)

Then run node tools/inverloch/road-lines.mjs, as after any change to town.json.
"""
import hashlib, json, math, sys

import numpy as np
import shapely
from shapely.geometry import LineString, Point
from shapely.ops import linemerge
from shapely.strtree import STRtree

FOOT, SHARED, CONCRETE = 7, 6, 3
# (first point, last point, how far its middle is to be from the street's edge): 1.4 m past half its width leaves room for the kerb and its grass
PUSH = [
    ((-1925.5, 286.9), (-2002.1, 259.6), 2.3),   # Regatta Place, the west and south sides
    ((-1861.7, -725.2), (-1740.8, -798.4), 2.3),  # Blue Wren Way
    ((-246.8, -70.1), (-119.6, -251.0), 2.5),     # Ramsey Boulevard, the town side, up to the Environment Centre (inside its street lights)
    ((-497.0, 84.3), (-262.8, -48.4), 2.3),       # Venus Street and Ramsey Boulevard, the town side
    ((-1931.1, 398.7), (-1841.6, 611.5), 2.3),    # Veronica Street
    ((-1283.0, -680.9), (-1350.2, -726.8), 2.3),  # Correa Place
    ((32.2, -229.8), (305.3, -243.6), 1.8),       # the shared path beside The Esplanade (no kerb on the foreshore's side)
    ((-299.3, 80.7), (-1907.3, 979.6), 1.8),      # the shared path beside Ramsey Boulevard and Surf Parade
    ((-2442.8, 802.1), (-2466.5, 994.3), 2.7),    # the shared path beside Goroke Street
]
# a path's own points, where a street light would stand in it: at the corner of Venus Street and Sandy Mount Avenue
MOVE = {((-497.0, 84.3), (-262.8, -48.4)): (2, [(-503.0, 83.1), (-498.6, 83.35)])}  # its first two points, and what goes there
# Cashin Street's west side, mapped from the highway to Toorak Road with two gaps in it
JOIN = [
    [(-1184.1, -546.8), (-1172.0, -621.2)],
    [(-1215.2, -302.3), (-1194.4, -464.0)],
]
WIDTH = 1.5  # metres: every one of the council's projects below is a 1.5 m concrete path


def new(beside):
    """the new ones. beside(street names, from x or z, to x or z, metres off its middle, + to the east or south)"""
    toorak, cuttriss, edgar = ("Toorak Road", "Venus Street"), ("Cuttriss Street",), ("Edgar Street",)
    return [
        # Toorak Road and Venus Street, in three stages: Ullathornes Road to Cashin Street, Cashin Street to Ocean View Court, and the link from
        # there to the path at Sandy Mount Avenue, with islands to cross at near Cashin Street and Ocean View Court. The first is on the north
        # side (its concrete is in front of the houses built here from 50 to 73 Toorak Road, 7.8 m off the middle), the second on the south
        # (the pieces mapped at Western Street and across Ocean View Court), and the link on the north again.
        [(-1949.7, -84.4)] + beside(toorak, -1927, -1262, -7.8) + [(-1255.9, 7.9)],
        [(-1255.1, -3.5), (-1255.9, 7.9), (-1240.6, 9.9), (-1239.1, 26.7)] + beside(toorak, -1233, -905, 9.0) + [(-891.7, 52.8)],
        [(-803.0, 63.4)] + beside(toorak, -790, -572, 8.6) + [(-556.3, 95.0)],
        [(-535.0, 93.9), (-533.4, 79.4), (-503.0, 83.1)],
        # Cuttriss Street, 2A to 62: the even numbers are the east side. It joins "the existing path", taken to be by the caravan park at the
        # beach end, so it starts at The Esplanade.
        beside(cuttriss, -300.4, -962, 6.9),
        # Edgar Street from Darling Avenue to the kindergarten, which is on the east side
        beside(edgar, -834, -697, 6.9),
    ]


def run(path, write):
    raw = open(path, "rb").read(); town = json.loads(raw); roads, names = town["roads"], town["names"]
    assert json.dumps(town, separators=(",", ":"), ensure_ascii=False).encode() == raw, "not written the way this writes it"
    pts = lambda r: np.array(r[5], float).reshape(-1, 2) / 10
    near = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1]) < .15
    def find(a, b):
        got = [r for r in roads if r[0] in (FOOT, SHARED) and near(pts(r)[0], a) and near(pts(r)[-1], b)]
        if len(got) != 1: sys.exit(f"no path from {a} to {b} (or more than one): has this been run already, or has the town been mapped again?")
        return got[0]

    # the sealed streets as drawn, corners rounded, and their edges
    sealed = shapely.union_all([LineString(pts(r)).buffer(r[3] / 20, quad_segs=6, join_style="mitre", mitre_limit=1.7) for r in roads if r[1] == 0 and r[0] <= 4 and len(r[5]) >= 4])
    corners = [g for g in shapely.get_parts(sealed.buffer(6.5).buffer(-6.5).difference(sealed.buffer(.01))) if .3 < g.area < 45]
    sealed = shapely.union_all([sealed] + [g.buffer(.02) for g in corners]); shapely.prepare(sealed)
    seg = np.vstack([np.hstack([c[:-1], c[1:]]) for c in (np.array(g.coords) for g in shapely.get_parts(shapely.line_merge(sealed.boundary)))])
    tree = STRtree(shapely.linestrings(seg.reshape(-1, 2, 2)))
    def edge(p):  # the nearest bit of a street's edge: the spot, the way out from it, how far out p is (less than nothing on the asphalt), and the way along it
        k = tree.nearest(Point(p)); a, b = seg[k, :2], seg[k, 2:]; v = b - a; L = math.hypot(*v); q = a + v * min(max(((p - a) @ v) / (L * L), 0), 1); n = np.array([v[1], -v[0]]) / L
        if sealed.contains(Point(*((a + b) / 2 + n * .05))): n = -n
        d = math.hypot(*(p - q)); return q, n, -d if sealed.contains(Point(p)) else d, v / L

    said = []
    for a, b, least in PUSH:
        r = find(a, b); l = LineString(pts(r)); n = int(l.length) + 1; P = np.array([l.interpolate(s).coords[0] for s in np.linspace(0, l.length, n)]); go = np.zeros((n, 2)); on = np.zeros(n, bool)
        for i in range(1, n - 1):
            way = P[min(i + 2, n - 1)] - P[max(i - 2, 0)]; q, nn, d, v = edge(P[i])
            if d < least and abs(v @ way) / math.hypot(*way) > .96: go[i] = q + nn * least - P[i]; on[i] = True
        # across the mouth of a side street, or round a bend, it goes as far as it does each side of it, and it eases back over 6 m where the stretch ends
        k = np.nonzero(on)[0]
        for i, j in zip(k, k[1:]):
            if 1 < j - i <= 26: go[i:j + 1] = go[i] + (go[j] - go[i]) * np.linspace(0, 1, j - i + 1)[:, None]; on[i:j + 1] = True
        for i in np.nonzero(on)[0]:
            if i - 1 >= 1 and not on[i - 1]: go[max(i - 6, 1):i] = go[i] * np.linspace(0, 1, 8)[1:-1][-(i - max(i - 6, 1)):, None]
            if i + 1 <= n - 2 and not on[i + 1]: go[i + 1:min(i + 7, n - 1)] = go[i] * np.linspace(1, 0, 8)[1:-1][:min(i + 7, n - 1) - i - 1, None]
        out = P + go; moved = np.hypot(*go.T)
        r[5] = [int(round(v * 10)) for v in np.array(shapely.simplify(LineString(out), .06).coords).ravel()]
        said.append(f"moved {(moved > .05).sum()} m of {round(l.length)}, by up to {moved.max():.1f} m, near {tuple(int(v) for v in P[int(np.argmax(moved))])}")

    def street(want): return max(shapely.get_parts(linemerge([LineString(pts(r)) for r in roads if r[4] >= 0 and names[r[4]] in want])), key=lambda g: g.length)
    def beside(want, start, end, off):
        l = street(want); axis = 0 if want[0] == "Toorak Road" else 1; c = np.array(l.coords)
        def along(v):
            for a, b in zip(c, c[1:]):
                if min(a[axis], b[axis]) <= v <= max(a[axis], b[axis]) and a[axis] != b[axis]: return l.project(Point(*(a + (b - a) * (v - a[axis]) / (b[axis] - a[axis]))))
            sys.exit(f"{want[0]} doesn't reach {v}")
        s0, s1 = along(start), along(end); piece = shapely.ops.substring(l, min(s0, s1), max(s0, s1)); other = 1 - axis
        side = next(g for g in (piece.offset_curve(o, join_style="mitre") for o in (off, -off)) if (g.interpolate(.5, normalized=True).coords[0][other] - piece.interpolate(.5, normalized=True).coords[0][other]) * off > 0)
        q = [tuple(p) for p in side.coords]; return q if (q[0][axis] - q[-1][axis]) * (start - end) > 0 else q[::-1]
    add = [[p for p in j] for j in JOIN] + new(beside)
    for p in add: roads.append([FOOT, CONCRETE, 0, int(WIDTH * 10), -1, [int(round(v * 10)) for q in p for v in q]]); said.append(f"added {LineString(p).length:.0f} m from {tuple(round(float(v), 1) for v in p[0])} to {tuple(round(float(v), 1) for v in p[-1])}")
    for (a, b), (n, to) in MOVE.items(): r = next(r for r in roads if r[0] == FOOT and near(pts(r)[-1], b) and near(pts(r)[0], a)); r[5][:n * 2] = [int(round(v * 10)) for q in to for v in q]

    # KNIT: two paths of one kind that only touch at their ends are drawn with their ends square, which leaves a notch between them on a corner.
    # The first takes the corner and up to 4 m past it, and the second starts there, on the straight. (Not made into one path: a test and the app
    # go by a street's place in the list.) Where three or more meet, the two that run on straightest.
    kind = lambda r: tuple(r[:4]); knit = 0
    while True:
        ends = {}
        for r in roads:
            if r[0] >= SHARED and len(r[5]) >= 4 and r[5][:2] != r[5][-2:]: ends.setdefault((tuple(r[5][:2]), kind(r)), []).append((r, 0)); ends.setdefault((tuple(r[5][-2:]), kind(r)), []).append((r, 1))
        def out(r, e): p = pts(r); v = p[0] - p[1] if e == 0 else p[-1] - p[-2]; return v / math.hypot(*v)
        pairs = [(out(a, ea) @ out(b, eb), k, a, ea, b, eb) for k, v in ends.items() for i, (a, ea) in enumerate(v) for b, eb in v[:i] if a is not b]
        done = {k for c, k, *_ in pairs if c <= -.996}  # (one pair there runs straight through already)
        c, k, a, ea, b, eb = min((q for q in pairs if q[1] not in done and -.996 < q[0] < .1), key=lambda q: q[0], default=(None,) * 6)
        if c is None: break  # (nothing left but straight runs, and corners sharp enough to turn back on themselves)
        run = lambda r, e: np.array(r[5]).reshape(-1, 2)[:: 1 if e == 0 else -1]; first = lambda r, e: math.hypot(*(run(r, e)[1] - run(r, e)[0])) / 10
        if first(b, eb) < first(a, ea): a, ea, b, eb = b, eb, a, ea
        pb = run(b, eb); L = first(b, eb); go = min(4, L / 2); joint = [int(round(v)) for v in pb[0] + (pb[1] - pb[0]) * go / L]
        a[5] = a[5] + joint if ea else joint + a[5]; b[5] = b[5][:-2] + joint if eb else joint + b[5][2:]; knit += 1
    said.append(f"knitted {knit} corners where two paths met end to end"); town["counts"]["roads"] = len(roads)

    credit = " Footpaths on Toorak Road and Venus, Cuttriss and Edgar streets: placed from Bass Coast Shire Council's project pages."
    if credit not in town["meta"]["sources"]: town["meta"]["sources"] += credit
    print("\n".join(said)); out = json.dumps(town, separators=(",", ":"), ensure_ascii=False).encode()
    if write: open(path, "wb").write(out)
    print(("written" if write else "nothing written (--write does it)") + f": {len(raw)} -> {len(out)} bytes, ?v={hashlib.sha256(out).hexdigest()[:8]}")


if __name__ == "__main__": run(sys.argv[1], "--write" in sys.argv)
