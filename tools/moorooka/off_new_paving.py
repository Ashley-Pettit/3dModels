#!/usr/bin/env python3
"""Street lights and trees that stand where the ground has been paved since: on to the nearest grass. Run it after scraps.py and one_drive.py.

    python3 tools/moorooka/off_new_paving.py <a copy of surface/ from before> <lamps.json> [--write]

lamps.json is window.anLampSpots in the running town, every decimal of it: [x, y, z, heading, ...]. The model puts each light on its street and then looks in town.json's lampFix, by where
that was to 10 cm, for where it stands instead.

tools/ground/clear_paving.py does this for the whole town and takes the trees out. This only looks at what stood clear of paving before and doesn't now, and no tree goes: the model gives
each its looks by its place in the list, and thins them out for a phone the same way.
"""
import base64
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

import driveways as D

CLEAR, ROOM = .25, dict(light=.35, tree=.6)       # metres from paving: any nearer and it's on it, and how far off it goes
PAVED = (D.ASPH, D.CONC)


class Plan:
    def __init__(self, folder):
        self.folder, self.tiles = Path(folder), {}

    def near(self, x, z, rad):
        """what kind each pixel is within `rad` of a place, and how far off it is"""
        c0, r0 = np.floor((np.array([x, z]) - rad + [D.SX / 2, D.SZ / 2]) / [D.PX, D.PZ]).astype(int)
        c1, r1 = np.ceil((np.array([x, z]) + rad + [D.SX / 2, D.SZ / 2]) / [D.PX, D.PZ]).astype(int)
        c, r = np.meshgrid(np.arange(max(0, c0), min(D.G * D.RES, c1)), np.arange(max(0, r0), min(D.G * D.RES, r1)))
        k = np.zeros(c.shape, np.uint8)
        for key in set(zip((r // D.RES).ravel().tolist(), (c // D.RES).ravel().tolist())):
            if key not in self.tiles:
                while len(self.tiles) > 40:
                    self.tiles.pop(next(iter(self.tiles)))
                self.tiles[key] = D.kinds(np.asarray(Image.open(self.folder / f"{key[0]}_{key[1]}.webp").convert("RGB")))
            m = (r // D.RES == key[0]) & (c // D.RES == key[1])
            k[m] = self.tiles[key][r[m] % D.RES, c[m] % D.RES]
        return k, np.hypot((c + .5) * D.PX - D.SX / 2 - x, (r + .5) * D.PZ - D.SZ / 2 - z)

    def paving(self, x, z, rad=1.4, kinds=PAVED):
        """how far the nearest paving is"""
        k, d = self.near(x, z, rad)
        m = np.isin(k, kinds)
        return max(0., float(d[m].min()) - .1) if m.any() else 9.


def main():
    was, now = Plan(sys.argv[1]), Plan(D.TOWN / "surface")
    lights = np.array(json.loads(Path(sys.argv[2]).read_text())).reshape(-1, 4)[:, [0, 2]]
    trees = D.packed("trees", 3).astype(np.int64).copy()
    trunks, yard = trees[:, :2] / 4, D.YARD[np.isin(D.YARD[:, 0], (10, 11)), 1:3] / 10
    fix = D.T["lampFix"]
    back = {f"{v[0]:.2f},{v[1]:.2f}": k for k, v in fix.items() if v}
    steps = sorted(((i * .25, j * .25) for i in range(-24, 25) for j in range(-24, 25) if i * i + j * j <= 576), key=lambda s: math.hypot(*s))

    def housed(x, z):
        return any(D.depth(D.HOUSES[i], np.array([x]), np.array([z]))[0] > -.4 for i in np.flatnonzero((abs(D.MIDDLES - [x, z]) < 40).all(1)))

    def grass(x, z, what, me):
        """the nearest clear grass"""
        for dx, dz in steps:
            q = np.array([x + dx, z + dz])
            k, d = now.near(*q, 1.)
            if k.ravel()[d.argmin()] != D.LAWN or now.paving(*q) < ROOM[what] or housed(*q):
                continue
            others = np.hypot(*(trunks - q).T)
            if what == "tree":
                others[me] = 99
            if others.min() < 1.5 or np.hypot(*(yard - q).T).min() < .8 or np.hypot(*(lights - q).T).min() < (1.5 if what == "tree" else 0):
                continue
            if what == "light" and now.paving(*q, 5.2, (D.ASPH,)) > 4.5:
                continue
            return q
        return None

    told = dict(light=[], tree=[])
    for what, P in (("light", lights), ("tree", trunks)):
        for i, (x, z) in enumerate(P):
            if now.paving(x, z) >= CLEAR or was.paving(x, z) < CLEAR:
                continue
            q = grass(x, z, what, i)
            told[what].append(f"{x:.1f}, {z:.1f} " + (f"{math.hypot(*(q - [x, z])):.1f} m" if q is not None else "left: no grass near it"))
            if q is None:
                continue
            if what == "light":
                key = back.get(f"{x:.2f},{z:.2f}") or f"{math.floor(x * 10 + .5)},{math.floor(z * 10 + .5)}"
                fix[key] = [round(float(q[0]), 2), round(float(q[1]), 2)]
            else:
                trees[i, :2] = np.round(q * 4)
            P[i] = q
    for what, L in told.items():
        print(len(L), what + "s:", "; ".join(L))
    if "--write" in sys.argv:
        D.T["lampFix"], D.T["trees"] = fix, base64.b64encode(trees.astype("<i2").tobytes()).decode()
        (D.TOWN / "town.json").write_text(json.dumps(D.T, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    main()
