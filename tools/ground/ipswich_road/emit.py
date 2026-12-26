"""Writes what the page draws on Ipswich Road into app.html: MOO_IPS, from real.py (what's there) and design.py (where the model's lanes run).

  python3 emit.py <app.html> [<beta/app.html>]      # the beta gets the islands only: it has no paint of its own on this road

islands: as MOO_BEAU's, [south-east edge x, z, north-west edge x, z, kind], kind 18 for dark bitumen between concrete kerbs and 0 for white-painted concrete, plus 4 or 8 where there's no line on the road along
that edge; arrows and lines as MOO_BEAU_MARKS'; reds: the thresholds in the mouths of the side streets, as cuts across from front to back [left x, z, right x, z]; lights: [x, z, the way the road runs (x, z)]; bare: the line the model leaves its own paint
off, and how far out from it. The lane line is laid where the model's cars have it (design.py), and the rest where the photograph has it."""
import json
import sys

import numpy as np

import common as K
import design as D
import real as R
sys.path.insert(0, str(K.ROOT / "tools/moorooka"))
import kerbs

T = json.loads(K.TOWN.read_text(encoding="utf-8"))
line, wide = zip(D.line_at(-1), D.line_at(1))
line, wide = dict(zip((-1, 1), line)), dict(zip((-1, 1), wide))
kerb = lambda side, s: float(line[side](s) + side * wide[side](s) / 2)
r2 = lambda v: [round(float(a), 2) + 0. for a in v]
within = lambda s, runs: any(a <= s <= b for a, b in runs)

# ---------------------------------------------------------------- the islands
islands = []
for I in R.ISLANDS:
    a = np.array(I, float)
    cuts = {a[0, 0], a[-1, 0], *a[:, 0]}
    cuts |= {v for q in R.WHITE for v in q if a[0, 0] < v < a[-1, 0]} | {v for _, *q in R.NO_LINE for v in q if a[0, 0] < v < a[-1, 0]}
    s = sorted(cuts)
    s = sorted(s + [p + (q - p) * k / n for p, q in zip(s[:-1], s[1:]) for n in [int(np.ceil((q - p) / 12))] for k in range(1, n)])     # the road bends: never more than 12 m in one go
    out = []
    for p, q in zip(s, s[1:] + [s[-1]]):
        m = (p + q) / 2 if q > p else p - .01
        k = (0 if within(m, R.WHITE) else 18) + 4 * any(sd > 0 and u < m < v for sd, u, v in R.NO_LINE) + 8 * any(sd < 0 and u < m < v for sd, u, v in R.NO_LINE)
        nw, se = np.interp(p, a[:, 0], a[:, 1]), np.interp(p, a[:, 0], a[:, 2])
        out.append(r2([*K.xz(p, se), *K.xz(p, nw)]) + [k])
    islands.append(out)

# ---------------------------------------------------------------- the lines
lines = []


def put(kind, pts, most=.03):
    """a line through stations and offsets, following the road's bends, with no more points than it needs"""
    s = [pts[0]]
    for (a, oa), (b, ob) in zip(pts[:-1], pts[1:]):
        n = max(1, int(np.ceil(abs(b - a) / 6)))
        s += [(a + (b - a) * k / n, oa + (ob - oa) * k / n) for k in range(1, n + 1)]
    lines.append([kind, [v for p in D.simple(np.array([K.xz(*q) for q in s]), most) for v in r2(p)]])


for side, runs in ((-1, R.LANES_NW), (1, R.LANES_SE)):
    for kind, a, b in runs:
        put(kind, [(s, float(line[side](s))) for s in np.r_[np.arange(a, b, 6.), b]])
for kind, pts in R.LINES:
    put(kind, pts)
for a, b in R.YELLOW:                                           # (30 cm in from the model's own kerb)
    put(8, [(s, kerb(1, s) - .3) for s in np.r_[np.arange(a, b, 6.), b]], .05)

# ---------------------------------------------------------------- the side streets' mouths
N = T["names"]
reds = []
KERBS = kerbs.Kerbs(T, [*np.min(K.C, 0) - 30, *np.max(K.C, 0) + 30])
OURS = {q["i"] for q in D.PIECES}


def mouth(name, side):
    """the side street: its middle where it crosses the kerb line, the way it heads off, half its width, the station, and its number"""
    near = lambda i: abs(K.so([np.array(T["roads"][i][5][:2]) / 10])[1][0]) < 15 or abs(K.so([np.array(T["roads"][i][5][-2:]) / 10])[1][0]) < 15
    i = max((i for i, r in enumerate(T["roads"]) if r[4] >= 0 and N[r[4]] == name and len(r[5]) >= 4 and near(i) and r[0] == 3 and i not in (726, 1231, 477, 667, 141)),
            key=lambda i: -min(abs(K.so([np.array(T["roads"][i][5][k:k + 2]) / 10])[1][0]) for k in (0, len(T["roads"][i][5]) - 2)))
    p = np.array(T["roads"][i][5], float).reshape(-1, 2) / 10
    if abs(K.so([p[-1]])[1][0]) < abs(K.so([p[0]])[1][0]):
        p = p[::-1]
    d = np.vstack([a + (b - a) * np.arange(0, 1, .1 / max(.1, np.hypot(*(b - a))))[:, None] for a, b in zip(p[:-1], p[1:])])
    s, o, _ = K.so(d[:400])
    k = int(np.argmax(o * side > np.array([kerb(side, v) * side for v in s])))
    c = d[k]
    v = d[k + 60] - c
    return c, v / np.hypot(*v), T["roads"][i][3] / 20, s[k], i


def edges(c, v, w, s, i, side):
    """a place on the street's kerb on either side (-1, 1), any distance back from the road's kerb there, and in from the street's: round the corner as the model draws it, then the street's own"""
    _, u = K.at(s)
    n = np.array([-u[1], u[0]]) * side
    half, slant = w / abs(v @ n), (v @ u) / (v @ n)             # (a street that meets the road on a slant is wider along it, and moves along as it goes back)
    out = {}
    for sd in (-1, 1):
        mine = [q["line"] for q in KERBS.corners if i in q["streets"] and set(q["streets"]) & OURS and (q["tip"] - c) @ u * sd > 0]
        far, along = np.zeros(0), np.zeros(0)
        if mine:
            far, along = (mine[0] - c) @ n, (mine[0] - c) @ u * sd
            k = np.argsort(far, kind="stable")
            far, along = far[k], along[k]
        ends = max(far.max(initial=0), 0) + np.array([.01, 20.])
        far, along = np.r_[far, ends], np.r_[along, half + sd * slant * ends]
        # (the road's kerb can be further back on one side than on the other, so each side goes by its own)
        out[sd] = lambda d, off, sd=sd, far=far, along=along: c + n * (far[0] + d) + u * sd * (float(np.interp(far[0] + d, far, along)) - off)
    return out


E = .32                                                         # the yellow edge
for name, _, _, deep, _ in R.MOUTHS:
    c, v, w, s, i = mouth(name, 1)
    side = edges(c, v, w, s, i, 1)
    cuts = [(side[-1](far, .12), side[1](far, .12)) for far in (.55, .55 + E, 1.4, 2.2, 3.2, 4.4, deep + .3 - E, deep + .3)]
    reds.append([r2([*a, *b]) for a, b in cuts])
    lines.append([0, [t for a, b in (cuts[0], cuts[-1]) for t in r2(c + v * ((a - c)[0] * (b - a)[1] - (a - c)[1] * (b - a)[0]) / (v[0] * (b - a)[1] - v[1] * (b - a)[0]))]])     # the street's middle, across it
    lines.append([5, r2([*side[-1](.15, .5), *side[1](.15, .5)])])
for name, _, _ in R.NORTH:
    side = edges(*mouth(name, -1), -1)
    lines.append([5, r2([*side[-1](.15, .5), *side[1](.15, .5)])])

# ---------------------------------------------------------------- the arrows
arrows = []
for s, o, way, side in R.ARROWS:
    p, u = K.at(s)
    n = np.array([-u[1], u[0]])
    arrows.append(r2([*(p + n * (o + .25 * side)), *(u * way), *(n * side)]))
for s, o, way in R.STRAIGHT:
    p, u = K.at(s)
    n = np.array([-u[1], u[0]])
    arrows.append(r2([*(p + n * o), *(u * way), *n]) + [2])

lights = [r2([*K.xz(s, o), *K.at(s)[1]]) for s, o in R.LIGHTS]
base = D.simple(np.array([K.xz(s, 0) for s in np.arange(K.S[0] + .1, K.S[-1], 5.)]), .5)
IPS = dict(islands=islands, arrows=arrows, lines=lines, reds=reds, lights=lights, bare=[[17, [v for p in base for v in r2(p)]]])


def write(path, what):
    s = open(path, encoding="utf-8", newline="").read()
    a = s.index("  const MOO_IPS = ")
    s = s[:a] + "  const MOO_IPS = " + json.dumps(what, separators=(",", ":")).replace(".0,", ",").replace(".0]", "]") + ";" + s[s.index("\n", a):]
    open(path, "w", encoding="utf-8", newline="").write(s)


if __name__ == "__main__":
    print(len(islands), "islands,", sum(map(len, islands)), "points;", len(arrows), "arrows;", len(lines), "lines;", len(reds), "thresholds;", len(json.dumps(IPS, separators=(",", ":"))), "bytes")
    if len(sys.argv) > 1:
        write(sys.argv[1], IPS)
    if len(sys.argv) > 2:
        write(sys.argv[2], dict(islands=islands))
