#!/usr/bin/env python3
"""The ground at Luxworth Place, behind the shops, and along Lyon Street beside it: town3d/moorooka/surface.

    python3 tools/moorooka/luxworth_ground.py                 # says what it would change
    python3 tools/moorooka/luxworth_ground.py --write
    python3 tools/moorooka/luxworth_ground.py --to /tmp/new   # a copy of the pictures it changes, to look at

Lyon Street bends into Luxworth Street here, with a footpath, gardens and a paved way through to the shops on the outside of the bend. Trees hide most of it from above, so the ground had
road right up to the post office's back wall, and a footpath running down the middle of it. Read off Google's 2026 aerial photograph, whose buildings are within a metre of the town's.
The road's edge is half its width from its middle line, as it is along the rest of both streets, so the model lays its own kerb there: that stretch was on town.json's list of places with none
(kerbOff), and comes off it here. bare_kerbs.py does the bend's.

Run it again after anything puts the old pictures back. Then what town3d/README.md lists under "After any change to surface/".
"""
import base64
import json
import shutil
import sys
from pathlib import Path

import numpy as np

import driveways as D
import kerbs
from bare_kerbs import trim
from ground_patch import ASPH, CONC, LAWN, Ground, Window

# Lyon Street's middle, from the west to the bend, and half its width
MID, HALF = [(-240.0, -301.59), (-212.2, -285.0), (-207.0, -280.1)], 5.9
A, B, C = map(np.array, MID)
U, V = (B - A) / np.linalg.norm(B - A), (C - B) / np.linalg.norm(C - B)
N, M = np.array([U[1], -U[0]]), np.array([V[1], -V[0]])      # square to it, away from the houses


def along(back, out):
    """a place by how far it is back from the bend along Lyon Street, and how far out from the middle"""
    return tuple(B - U * back + N * out)


BACK = 5.95                                                   # (where the model's own kerb along Lyon Street stops: the bend's starts there)
# the kerb from the driveway round the bend, to where Luxworth Street's own starts
BEND = [tuple(B + N * HALF * .72 + M * HALF * .3), tuple(B + V * 2 + M * HALF), tuple(C + M * HALF), (-202.05, -282.6), (-201.6, -280.8), (-201.55, -278.0), (-201.9, -275.5)]
KERB = [along(b, HALF) for b in (28.5, 20.5, 10, .6)] + BEND
GARDENS = KERB[1:] + [(-197.6, -275.6), (-191.7, -281.6), (-187.0, -286.6), (-189.0, -290.2), (-192.0, -296.0), (-192.2, -300.5), (-190.2, -303.4), (-190.4, -307.9), (-194.6, -307.6), (-206.2, -306.1), (-208.4, -300.8), (-224.4, -313.0), (-226.4, -303.8)]
VERGE = [along(31.5, HALF), along(26, HALF), along(26, HALF + 2.3), along(31.5, HALF + 2.3)]      # the grass on the far side of the driveway, which stopped a metre or two short of it
DRIVE = [along(26.4, HALF), along(20.5, HALF), along(20.6, HALF + 3.9), along(26.4, HALF + 4.1)]
JOIN = [(-227.4, -306.2), (-227.4, -304.4), (-224.2, -300.9), (-222.6, -301.9)]      # the footpath west of the driveway, to the one beyond it
# in from the road between the gardens to the front of the stage, and along it to the post office's car park
# (what stands there is moorooka-luxworth.mjs's: the paving goes half a metre in under the stage, the toilets' front wall and the long bed's kerb, so no grass shows along them)
PLAZA = [(-209.1, -293.2), along(.6, HALF), *BEND[:2], (-203.4, -284.9), (-200.3, -286.4), (-197.0, -290.2), (-194.1, -292.8), (-192.3, -296.0), (-190.3, -300.0), (-189.4, -303.6), (-189.6, -307.9), (-194.7, -307.5), (-195.5, -305.0), (-196.2, -303.9), (-193.9, -302.2), (-197.0, -298.1), (-199.3, -299.9), (-202.9, -296.6), (-205.2, -295.3)]
NORTH = [(-194.6, -307.0), (-194.5, -307.7), (-193.0, -312.6), (-190.0, -313.6), (-188.4, -310.6), (-189.4, -306.8)]      # on to the car park
TOILETS = [(-196.6, -290.0), (-201.0, -286.4), (-201.3, -279.6), (-196.0, -282.9), (-193.5, -283.1), (-191.7, -288.2), (-194.4, -289.6)]                    # the paving in front of them
BEHIND = [(-201.0, -279.8), (-196.1, -283.3), (-190.8, -281.3), (-188.6, -284.4), (-186.6, -285.0), (-184.9, -284.4), (-193.8, -272.3), (-197.4, -275.4)]   # and between them and the back of the bakery

# scraps of the old road left between those
BITS = [[(-232.1, -306.9), (-230.3, -306.3), (-230.5, -305.2), (-231.3, -305.1)], [(-183.1, -286.8), (-180.2, -286.8), (-180.2, -284.3), (-183.1, -284.3)], [(-189.0, -285.4), (-187.4, -285.4), (-187.4, -284.3), (-189.0, -284.3)]]


def beside(line, wide):
    """a strip that wide along the back of a line"""
    P = np.array(line, float)
    T = np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]
    return [tuple(p) for p in P] + [tuple(p) for p in (P + np.c_[T[:, 1], -T[:, 0]] * wide)[::-1]]


def paint(folder=None):
    g = Ground(folder)
    w = Window(g, -236, -316, -182, -270)
    was = w.K.copy()
    for P in (GARDENS, VERGE):
        w.K[w.ring(P)] = LAWN
    for P in (DRIVE, JOIN, beside([along(b, HALF) for b in (21, 14, 7, .6)] + BEND[:2], 3.0), beside(BEND[1:], 2.3), PLAZA, NORTH, TOILETS, BEHIND, *BITS):
        w.K[w.ring(P)] = CONC
    return g, w, was


def kerb_on(write):
    """town.json's kerbOff without the metres along the new edge of Lyon Street"""
    f = D.TOWN / "town.json"
    T = json.loads(f.read_text(encoding="utf-8"))
    off = np.frombuffer(base64.b64decode(T["kerbOff"]), "<i2").reshape(-1, 2)
    d = off + .5 - along(33, HALF)
    t, o = d @ U, d @ N
    on = (t > 0) & (t < 33.5) & (np.abs(o) < 1.6)
    if write and on.any():
        T["kerbOff"] = kerbs.packed(map(tuple, off[~on].tolist()))
        f.write_text(json.dumps(T, separators=(",", ":")), encoding="utf-8")
    return int(on.sum())


def main():
    a = sys.argv[1:]
    print(f"{kerb_on('--write' in a)} places on Lyon Street with no kerb that get one")
    g, w, was = paint()
    m2 = ((w.K != was).sum()) * (w.x[1] - w.x[0]) * (w.z[1] - w.z[0])
    for n, k in (("road", ASPH), ("lawn", LAWN), ("paving", CONC)):
        print(f"{n}: {(was == k).sum() * (w.x[1] - w.x[0]) * (w.z[1] - w.z[0]):.0f} square metres before, {(w.K == k).sum() * (w.x[1] - w.x[0]) * (w.z[1] - w.z[0]):.0f} after")
    print(f"{m2:.0f} square metres changed")
    if m2 < 2:      # (a second go finds a hair along the edges)
        return
    w.done()
    # the bend's kerb, once bare_kerbs.py has laid it, is a smoother line than the one painted: the ground up to it
    T = json.loads((D.TOWN / "town.json").read_text(encoding="utf-8"))
    bend = [dict(line=p, side=s, off=.6) for s, p in kerbs.unpacked(T["kerbLine"]) if np.hypot(*(p[0] - along(BACK, HALF))) < 2 and np.hypot(*(p[-1] - BEND[-1])) < 2]
    print(f"{sum(trim(g, q) for q in bend):.1f} square metres trimmed to the bend's kerb" if bend else "the bend has no kerb yet: run bare_kerbs.py, then this again")
    if "--to" in a:
        to = Path(a[a.index("--to") + 1])
        to.mkdir(parents=True, exist_ok=True)
        for r, c in g.new:
            shutil.copy(g.folder / f"{r}_{c}.webp", to)
        g.folder = to
    if "--to" in a or "--write" in a:
        n, b0, b1 = g.save()
        print(f"{n} pictures written, {b0} bytes, now {b1}")


if __name__ == "__main__":
    main()
