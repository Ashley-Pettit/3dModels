#!/usr/bin/env python3
"""Inverloch: where each home's wheelie bins stand on bin night (town3d/inverloch-bins.mjs, SPOTS). They were rolled for: seven homes in ten had some, at a random spot along the front, so sets stood
on driveways and in each other, and by the wrong house (Ash, 29 December 2026: "Check the bins are correct in Inverloch 3d, some have been randomly generated").

    node tools/inverloch/bin_fronts.cjs fronts.json [http://localhost:8765/3dModels]     # needs the built site served: what's along the front of every home, read off the running town
    python3 tools/inverloch/bin_spots.py fronts.json            # changes nothing: how many homes, how many find a spot, and what's wrong with any
    python3 tools/inverloch/bin_spots.py fronts.json --write    # town3d/inverloch-bins.mjs

The rest of the streets (Ash, the same day: "only a few of the streets have the inverloch bins. Add to the other streets") go by the same rule, round the ones above, into town3d/inverloch-bin-streets.mjs:

    node tools/inverloch/bin_streets.cjs streets.json           # (about an hour, or in shares: a0.json, a1.json ...)
    python3 tools/inverloch/bin_spots.py --streets streets.json [more shares ...] [--write]

Nobody has recorded which homes put bins out or where, so this is a rule and not a survey: every home the town draws up close (the town centre and Norman Road's end of town) has one set, on the grass
behind the kerb, on its own side of its own driveway. Room is left for three, as they all go some weeks, half a metre apart and clear of paving, letterboxes, poles, trees, parked cars and next door's.
A home at the back shares the driveway, so its set goes along from the front one's. A home with no grass free out the front has none (two of 120). None of these homes is within 20 m of a shop's front
(inverloch-shops.mjs, 29 December 2026). The same town gives the same spots: run it again after anything that moves homes, driveways, footpaths or kerbs.
"""
import base64
import json
import math
import re
import struct
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2] / "town3d"
STEP, WIDE, DEEP = .25, 128, 64                                   # the fronts: 25 cm a dot, 16 m each way along the street and 16 m out from the middle of it
APART, HALF, BACK, GAP = 1.08, 1.37, .36, .15                     # bins, middle to middle; half a row of three; half how deep one is; how far it's kept off paving (metres)
SETS, FAR = 3.2, 14.                                              # one set to the next, middle to middle; how far along from its home one can go
SEAL, CONC = 2, 3                                                 # the ground plan's streets, and its concrete
STOP, GRASS = 0, 1                                                # what the fronts say (2 is anything else)
T = json.loads((ROOT / "town.json").read_text(encoding="utf8"))
I = json.loads((ROOT / "inverloch-surface/index.json").read_text())
M = I["block"] / I["res"]
have, blocks = set(I["tiles"]), {}


def paint(x, z):
    """what the ground plan has at a spot: lawn, seal, concrete, or 0 for nothing"""
    i, j = math.floor(z / M), math.floor(x / M)
    k = f'{i // I["res"]}_{j // I["res"]}'
    if k not in blocks:
        a = np.array(Image.open(ROOT / f"inverloch-surface/{k}.webp").convert("RGB")) if k in have else None
        b = np.zeros((I["res"], I["res"]), np.uint8) if a is None else (a.argmax(2) + 1).astype(np.uint8)
        if a is not None:
            b[a.max(2) <= 128] = 0
        blocks[k] = b
    return int(blocks[k][i % I["res"], j % I["res"]])


def painted(X, Z):
    """the same, for a whole front at once"""
    i, j, out = np.floor(Z / M).astype(int), np.floor(X / M).astype(int), np.zeros(X.shape, np.uint8)
    for a, b in {*zip((i // I["res"]).ravel().tolist(), (j // I["res"]).ravel().tolist())}:
        here = (i // I["res"] == a) & (j // I["res"] == b)
        paint((b + .5) * I["block"], (a + .5) * I["block"])
        out[here] = blocks[f"{a}_{b}"][i[here] % I["res"], j[here] % I["res"]]
    return out


def runs(row):
    """[(first, last)] of the Trues in a row"""
    d = np.flatnonzero(np.diff(np.r_[0, row.astype(int), 0]))
    return list(zip(d[::2], d[1::2] - 1))


def main():
    streets = "--streets" in sys.argv
    files = [json.loads(Path(a).read_text()) for a in sys.argv[1:] if not a.startswith("--")]
    F = {**files[0], "homes": [h for f in files for h in f["homes"]]}
    homes, things = [], [np.array(F[k], float).reshape(-1, 2) for k in ("letterboxes", "poles", "lamps")]
    trees = np.frombuffer(base64.b64decode(T["trees"]), "<i2").reshape(-1, 3)[:, :2] / 4
    solid = np.vstack(things + [trees])
    for h in F["homes"]:
        x, z, px, pz, dist = h["at"][0], h["at"][1], *h["road"], h["far"]
        u = np.array([(x - px) / dist, (z - pz) / dist])          # out from the road to the home, and along the street
        w = np.array([-u[1], u[0]])
        g = np.array([int(k) for k in h["front"]]).reshape(DEEP, WIDE)
        at = lambda o, a, px=px, pz=pz, u=u, w=w: (px + u[0] * o + w[0] * a, pz + u[1] * o + w[1] * a)
        k = painted(*at(np.arange(DEEP)[:, None] * STEP, (np.arange(WIDE)[None] - WIDE / 2) * STEP))
        homes.append(dict(x=x, z=z, far=dist, u=u, w=w, g=g, k=k, at=at, p=np.array([px, pz])))
    H = np.array([[h["x"], h["z"]] for h in homes])
    done, out, none = [], [], []
    if streets:                                                    # (the ones the model stands out keep theirs)
        done = [np.array(q[:2]) for q in json.loads(re.search(r"SPOTS = (\[.*?\]);", (ROOT / "inverloch-bins.mjs").read_text(encoding="utf8"), re.S)[1])]
    for h in sorted(homes, key=lambda h: (h["far"] > 30, h["x"], h["z"])):       # (homes on the street first, then the ones behind them)
        g, k, me = h["g"], h["k"], np.array([h["x"], h["z"]])
        bare = (k != SEAL) & (k != CONC)
        grass = (g == GRASS) & bare
        # its driveway: concrete that crosses the grass, and comes in nearer this home than any other
        best = None
        for i in (22, 26, 30):
            for a, b in runs(k[i] == CONC):
                if not 7 <= b - a + 1 <= 32:
                    continue
                mid, r = (a + b) / 2, i
                while r + 1 < DEEP and k[r + 1, max(0, int(mid) - 4):int(mid) + 5].tolist().count(CONC) >= 5:
                    q = np.flatnonzero(k[r + 1, max(0, int(mid) - 8):int(mid) + 9] == CONC) + max(0, int(mid) - 8)
                    r, mid = r + 1, float(q.mean())
                end = np.array(h["at"](r * STEP, (mid - WIDE / 2) * STEP))
                own = np.hypot(*(H - end).T)
                mine = own[np.hypot(*(H - me).T) < .1][0] <= own.min() + (6 if h["far"] > 30 else .5)
                if mine and (best is None or own.min() < best[0]):
                    best = (own.min(), (a - WIDE / 2) * STEP, (b + 1 - WIDE / 2) * STEP)
            if best:
                break
        opts = []
        placed = [q for q in done if abs(q[0] - me[0]) + abs(q[1] - me[1]) < 120]                                       # (only what's near: there are thousands)
        solid_ = solid[np.abs(solid - me).sum(1) < 120]
        for j in range(WIDE):
            c = (j - WIDE / 2) * STEP
            lo, hi = j - math.ceil((HALF + GAP) / STEP), j + math.ceil((HALF + GAP) / STEP)
            if lo < 0 or hi >= WIDE or abs(c) > FAR:
                continue
            row = grass[:, lo:hi + 1].all(1)
            deep = round((2 * BACK + 2 * GAP) / STEP)
            first = next((i for i in range(8, 31) if row[i:i + deep].all()), None)
            if first is None or (g[max(0, first - 10):first, max(0, lo - 4):hi + 5] == STOP).any():                 # (nor behind a parked car)
                continue
            o = first * STEP - STEP / 2 + GAP + BACK
            p = np.array(h["at"](o, c))
            d = solid_ - p
            along, out_ = np.abs(d @ h["w"]), np.abs(d @ h["u"])
            if ((along < HALF + .5) & (out_ < BACK + .5)).any() or any(np.hypot(*(p - q)) < SETS for q in placed):
                continue
            # beside the driveway, on the home's side of it; with no driveway, straight out from the front door's side of the home
            want = 0. if best is None else min((best[1] - GAP - .2 - HALF, best[2] + GAP + .2 + HALF), key=abs)
            alt = want if best is None else max((best[1] - GAP - .2 - HALF, best[2] + GAP + .2 + HALF), key=abs)
            near = np.hypot(*(H - p).T)
            cost = min(abs(c - want), abs(c - alt) + 1.5) + max(0, o - 6) * 1.5 + (0 if near.argmin() == np.hypot(*(H - me).T).argmin() or h["far"] > 30 else 5)
            opts.append((cost, abs(c), p, o, c))
        if not opts:
            none.append((round(h["x"], 1), round(h["z"], 1)))
            continue
        q = min(opts, key=lambda o: o[:2])
        done.append(q[2])
        out.append((round(float(q[2][0]), 2), round(float(q[2][1]), 2), round(math.atan2(*h["u"]), 3), round(q[0], 1), best is not None, round(q[3], 2), h["far"]))
    print(f"{len(homes)} homes: {len(out)} have a spot, {sum(o[4] for o in out)} of them beside their own driveway ({sum(o[3] < 1 for o in out)} right beside it)")
    print("no room for", len(none), none[:40])
    # every corner and the middle of every bin, all three out: never on a street or a driveway
    for x, z, t, *_ in out:
        for j in (-1, 0, 1):
            for a, b in ((-.29, -.36), (.29, -.36), (.29, .36), (-.29, .36), (0, 0)):
                a += j * APART
                spot = x + a * math.cos(t) + b * math.sin(t), z - a * math.sin(t) + b * math.cos(t)
                assert paint(*spot) not in (SEAL, CONC), f"bins on a street or a driveway at {x}, {z}"
    print("furthest from where it should be:", sorted(o[3] for o in out)[-12:])
    if "--write" in sys.argv and streets:
        p = ROOT / "inverloch-bin-streets.mjs"
        s = p.read_text(encoding="utf8")
        b = b"".join(struct.pack("<hhB", round(x * 5), round(z * 5), round(t / math.pi * 128) % 256) for x, z, t, *_ in sorted(out))
        s, n = re.subn(r'(export const HOMES = )"[^"]*";', lambda m: f'{m[1]}"{base64.b64encode(b).decode()}";', s)
        assert n == 1
        p.write_text(s, encoding="utf8")
        print("written", len(out))
    elif "--write" in sys.argv:
        p = ROOT / "inverloch-bins.mjs"
        s = p.read_text(encoding="utf8")
        s, n = re.subn(r"(export const SPOTS = )\[.*?\];", lambda m: m[1] + "[" + ", ".join(f"[{x:g}, {z:g}, {t:g}]" for x, z, t, *_ in out) + "];", s, flags=re.S)
        assert n == 1
        p.write_text(s, encoding="utf8")
        print("written")
    return out


if __name__ == "__main__":
    main()
