#!/usr/bin/env python3
"""Kerbs round the corners that had none: finds each place in Moorooka where two streets' kerbs would cross and the model draws no kerb round the corner, and the round that keeps to the edge of the ground's asphalt there.

    python3 tools/moorooka/round_corners.py            # says what it would do
    python3 tools/moorooka/round_corners.py --write    # puts them in town.json's kerbRound (the model draws those: corner_model.py). Then kerb_drops.py --write and versions.py

The model rounds a corner by 5 m, or tighter where a street's kerb comes closer to it than that. The ground's corners were laid rounder, so in about 490 places the kerb would have stood up to 1.6 m out in the road; those were
left out (kerbOff), with an end of each street's kerb sticking out past the grass. Run again, it keeps what's there and looks at what's still missing. A corner whose ground suits no round to half a metre (a driveway comes out
on it, a slip lane, a bite out of the grass) is left as it is.
"""
import base64
import json
import sys
from pathlib import Path

import cv2
import numpy as np

import ground_patch as G
import kerbs

ROOT = Path(__file__).resolve().parents[2]
TOWN = ROOT / "town3d/moorooka/town.json"
ALL = [-1e5, -1e5, 1e5, 1e5]
FIT = .5                                          # metres off the asphalt's edge, at most
MOST = 10.                                        # metres from where the kerbs would cross to where the round starts, at most
OVER = .6                                         # and into where another street would be, by its width


class Edge:
    """the ground round a place: how far anywhere near it is inside the asphalt (below 0, outside it), in metres, to 1.6"""

    def __init__(self, g, x, z, r=13.):
        D = G.D
        self.j, self.i = max(0, int((x - r + D.SX / 2) / D.PX)), max(0, int((z - r + D.SZ / 2) / D.PZ))
        n = int(2 * r / G.M) + 3
        self.f = (g.read(self.i, min(self.i + n, G.FULL), self.j, min(self.j + n, G.FULL))[:, :, G.ASPH].astype(np.float32) - 128) / 80

    def __call__(self, P):
        D, P = G.D, np.asarray(P, float)
        x = ((P[..., 0] + D.SX / 2) / D.PX - .5 - self.j).astype(np.float32)
        z = ((P[..., 1] + D.SZ / 2) / D.PZ - .5 - self.i).astype(np.float32)
        return cv2.remap(self.f, x, z, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


U = np.linspace(0, 1, 15)[:, None]


def line_of(tip, a, b, s, t):
    """the kerb round a corner: (a, b) the way each street's kerb goes to where they'd cross, (s, t) how far back from there the round starts on each. s and t can be lists"""
    s, t = (np.asarray(v, float)[..., None, None] for v in (s, t))
    S, E = tip - a * s, tip - b * t
    back = np.array([1.5, .75])[:, None]
    return np.concatenate([S - a * back, (1 - U) ** 2 * S + 2 * (1 - U) * U * tip + U * U * E, E - b * back[::-1]], -2)


def round_at(g, tip, a, b):
    """the round that suits the ground best: (how far off the edge at worst, how far back it starts on each kerb)"""
    edge, best = Edge(g, *tip), None
    for step, near in ((.5, None), (.1, .4)):
        v = np.arange(.6, MOST + .01, step)
        s, t = (q.ravel() for q in np.meshgrid(v, v))
        if near:
            k = (abs(s - best[1]) <= near) & (abs(t - best[2]) <= near)
            s, t = s[k], t[k]
        off = abs(edge(line_of(tip, a, b, s, t)) - .11).max(-1)                 # (the kerb is 22 cm wide: its middle on the edge)
        k = int((off + .015 * abs(s - t)).argmin())                             # (much the same: the one that's more alike each side)
        best = (float(off[k]), float(s[k]), float(t[k]))
    return best


def main(write, say=print):
    T, g = json.loads(TOWN.read_text(encoding="utf-8")), G.Ground()
    now = kerbs.Kerbs(T, ALL)
    had = np.array([c["tip"] for c in now.corners])
    say(len(had), "corners with a kerb round them,", len(now.rounds), "of them from the list")
    bare = kerbs.Kerbs(dict(T, kerbOff="", kerbRound=""), ALL)                    # where every kerb would run to
    seen, used, look = list(had), set(), []
    for _, a, b, ta, tb in bare.meet(-1.):
        A, B = bare.ends[a], bare.ends[b]
        turn = np.sign(A[2][0] * -A[1][1] + A[2][1] * A[1][0]) or 1
        if a in used or b in used or (B[2][0] * B[1][1] - B[2][1] * B[1][0]) * turn < .5:
            continue
        used |= {a, b}
        tip = A[0] + A[1] * ta
        if np.hypot(*(np.array(seen) - tip).T).min() < 1.5:
            continue
        seen.append(tip)
        look.append(dict(tip=tip, a=A[1], b=B[1], streets=(A[3], B[3])))
    new = []
    for q in look:
        q["off"], q["s"], q["t"] = round_at(g, q["tip"], q["a"], q["b"])
        q["over"] = max((float((w - r).max()) if len(r) else -9.) for r, w, _ in (now._far(*p) for p in line_of(q["tip"], q["a"], q["b"], q["s"], q["t"])[2:-2]))
        if q["off"] <= FIT and q["over"] <= OVER:
            new.append([*q["tip"], *(q["tip"] - q["a"] * q["s"]), *(q["tip"] - q["b"] * q["t"])])
    say(len(look), "without; the round that suits the ground best is off its edge by", {f"up to {v} m": sum(q["off"] <= v for q in look) for v in (.2, .3, .4, .5, .7, 1.)}, "|", sum(q["off"] <= FIT and q["over"] > OVER for q in look), "of those in another street")
    while True:                                                                  # (none of the ones the model finds for itself is to go)
        rounds = np.round(np.array(sorted([*now.rounds.tolist(), *new])).reshape(-1, 6) * 10).astype("<i2")
        packed = base64.b64encode(rounds.tobytes()).decode()
        k = kerbs.Kerbs(dict(T, kerbRound=packed), ALL)
        have = np.array([c["tip"] for c in k.corners])
        gone = [t for t in had if np.hypot(*(have - t).T).min() > 1.]
        if not gone:
            break
        say("  ", len(gone), "would be lost: the ones beside them are left out")
        new = [n for n in new if all(np.hypot(*(np.array(n[:2]) - t)) > 14 for t in gone)]
    say(len(new), "more corners,", len(have), "in all")
    if write:
        T["kerbRound"] = packed
        TOWN.write_text(json.dumps(T, separators=(",", ":")), encoding="utf-8")
    return look, new


if __name__ == "__main__":
    main("--write" in sys.argv)
