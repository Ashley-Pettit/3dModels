"""Where the model's two carriageways of Ipswich Road go, from the real kerbs and lanes in real.py: used by streets.py (town.json and the ground plan) and emit.py (the paint).

The model gives a street one width from end to end, with its kerbs half of that either side of its line, and its cars keep 1.7 m either side of the line on a carriageway of two lanes. So each piece has
the lane line for its line, and the width that suits its kerb best; where the real kerb comes and goes, the kerb takes most of the
difference (0.9 m at most) and the lanes the rest (0.4 m)."""
import numpy as np

import common as K
import real as R

ND, SD, NK, SK = (K.along(t) for t in (R.ND, R.SD, R.NK, R.SK))
# the pieces: (its place in town.json's roads, side: -1 north-west and 1 south-east, station from and to in the way its cars go). None: a new one, made out of the piece before it
NORTH_WEST = [(1134, None, 26.1), (543, 26.1, 91.8), (1256, 91.8, 130.1), (1197, 130.1, 325.9), (1252, 325.9, 431.1), (1228, 431.1, 532), (892, 532, 638.2), (926, 638.2, 751.7), (1227, 751.7, 860),
              (1254, 860, 1161.7), (1249, 1161.7, None)]
SOUTH_EAST = [(501, None, 1164.3), (656, 1164.3, 989.1), (647, 989.1, 858.9), (446, 858.9, 749), (624, 749, 638.9), (881, 638.9, 534.2), (1167, 534.2, 432.1), (910, 432.1, 290), (1418, 290, 132.6),
              (1196, 132.6, 27.8), (1242, 27.8, None)]
MOST, LEAST, SHARE = 12.8, 7.6, .3                # the widest that's still two lanes to the traffic, and the narrowest
ENDS = {1134: -26, 1242: -26, 1249: 1391, 501: 1391}   # where the pieces that run off either end go back to where they were


def fit(side, a, b):
    """the width of a piece, and how far its line is from the real lane line at any station"""
    lane, kerb = (ND, NK) if side < 0 else (SD, SK)
    s = np.arange(min(a, b) + 6, max(a, b) - 5.9, 2.)
    s = s[(side < 0) | (s < 424) | (s > 455)]                                     # (not across the skewed mouth of Forest Street)
    far = abs(kerb(s) - lane(s))
    w = float(np.clip(np.round(far.min() + far.max(), 1), LEAST, MOST))
    return w, lambda t: lane(t) + side * SHARE * (abs(kerb(t) - lane(t)) - w / 2)


def pieces():
    out = []
    for side, run in ((-1, NORTH_WEST), (1, SOUTH_EAST)):
        fits = []
        for i, a, b in run:
            lo, hi = (ENDS[i] if a is None else a), (ENDS[i] if b is None else b)
            fits.append((i, lo, hi, *fit(side, lo, hi)))
        for n, (i, a, b, w, line) in enumerate(fits):
            way = 1 if b > a else -1
            s = np.arange(0, abs(b - a), 6.)
            s = a + way * np.r_[s[:-1] if abs(b - a) - s[-1] < 3 else s, abs(b - a)]
            o = line(s)
            # where two pieces meet they share a point, halfway between the two, and each comes to it over 12 m
            for end, other in ((0, n - 1), (-1, n + 1)):
                if 0 <= other < len(fits):
                    miss = (fits[other][4](s[end]) - line(s[end])) / 2
                    o = o + miss * np.clip(1 - abs(s - s[end]) / 12, 0, 1)
            out.append(dict(i=i, side=side, a=a, b=b, w=w, s=s, o=o, p=np.array([K.xz(*q) for q in zip(s, o)])))
    return out


def simple(p, most=.04):
    """a line without the points it runs straight through"""
    if len(p) < 3:
        return p
    d = p[-1] - p[0]
    off = abs((p - p[0]) @ np.array([-d[1], d[0]])) / (np.hypot(*d) or 1)
    k = int(off.argmax())
    return np.array([p[0], p[-1]]) if off[k] < most else np.vstack([simple(p[:k + 1], most)[:-1], simple(p[k:], most)])


PIECES = pieces()


# the points past either end, which stay where they were: before the piece's own, or after
KEEP = {1134: ([[-1148.2, 155.1], [-1141.5, 132.0]], []), 1242: ([], [[-1131.5, 132.9], [-1136.2, 158.3]]), 1249: ([], [[-287.4, -1072.7]]), 501: ([[-291.0, -1052.4]], [])}
for q in PIECES:
    before, after = KEEP.get(q["i"], ([], []))
    q["line"] = np.round(np.vstack([*([before] if before else []), simple(q["p"]), *([after] if after else [])]), 1)     # as it goes in town.json


def line_at(side):
    """the model's line on one side at any station, as town.json has it, and its width there"""
    P = [q for q in PIECES if q["side"] == side]
    D = np.vstack([a + (b - a) * np.arange(0, 1, .5 / max(.5, np.hypot(*(b - a))))[:, None] for q in P for a, b in zip(q["line"][:-1], q["line"][1:])])
    s, o, _ = K.so(D)
    k = np.argsort(s, kind="stable")
    s, o = s[k], o[k]

    def width(t):
        for q in P:
            if min(q["a"], q["b"]) <= t <= max(q["a"], q["b"]):
                return q["w"]
        return P[0]["w"] if (t < 0) == (side < 0) else P[-1]["w"]
    return lambda t: np.interp(t, s, o), width


if __name__ == "__main__":
    for q in PIECES:
        lane, kerb = (ND, NK) if q["side"] < 0 else (SD, SK)
        s = q["s"]
        print(q["i"], "NW" if q["side"] < 0 else "SE", f"{q['a']:.0f} to {q['b']:.0f}", "width", q["w"], "line off the lane line by up to", f"{abs(q['o'] - lane(s)).max():.2f}",
              "kerb off by up to", f"{abs(q['o'] + q['side'] * q['w'] / 2 - kerb(s))[1:-1].max():.2f}", "points", len(q["line"]))
