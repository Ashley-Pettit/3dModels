#!/usr/bin/env python3
"""Where Moorooka's kerb drops: at every driveway that meets it, old and new. Writes them into town.json as kerbDrop, for the model (tools/moorooka/kerb_model.py).

    python3 tools/moorooka/kerb_drops.py            # finds them and says what it found
    python3 tools/moorooka/kerb_drops.py --pave     # first: paves the last strip of the ones that stop at a footpath just short of the kerb, and adds it to driveways.json
    (then what driveways.py says to run after it paints: driveway_things.py --last, the lights and ground_sync.py)
    python3 tools/moorooka/kerb_drops.py --write    # then writes kerbDrop into town.json
    python3 tools/moorooka/kerb_drops.py --check    # whether town.json has what it finds now (run it after any change to surface/ or to the streets)
    python3 tools/moorooka/versions.py              # and this, for town.json's ?v=

It walks along every kerb as the model lays it (kerb_lines.mjs) and reads the ground plan behind it, every 10 cm along and out to 6 m:
- concrete at the kerb, 2 to 12.5 m long, that goes in 4.5 m or more is a driveway. One that stops at 2.4 m or more is too, if it stops at a building or has a car on it;
- where a footpath lies against the kerb there's concrete all along it, so there it looks behind the footpath, for paving 2 to 8.5 m wide with grass each side that goes in past 5 m.
  Some of those come out 0.3 to 1.4 m short of the kerb, with a strip of grass between: too little for driveways.py to have looked at. --pave carries each across it, half a metre wider
  each side at the kerb: `last` in driveways.json.
What goes in only as far as a footpath does, or gets narrower than a car, is a path. Nothing's looked for where a piece of the town draws the ground itself (ownPath).

The low part is the width of the paving at the kerb less a quarter of a metre each side: the slope up to the full kerb is 0.6 m (anSl in the model), so it starts on the concrete and
ends on the grass. Every one is from the ground plan: none were checked against a photograph.
"""
import base64
import json
import math
import subprocess
import sys
from collections import Counter
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
TOWN = ROOT / "town3d/moorooka"
STEP = .1                                                                       # metres: along the kerb
OUT = np.array([.3, .6, .9, 1.2, 1.6, 2., 2.4, 2.8, 3.2, 3.6, 4., 4.5, 5., 5.5, 6.])  # and behind it
LAWN, ASPH, CONC, OTHER = 0, 1, 2, 3
WIDE, FAR, PAD = (2., 12.5), 4.5, 2.4                                           # how wide a crossing is, how far in a driveway goes, and one that stops at a garage
ACROSS, BACK = (2., 8.5), (3.2, 3.6, 4.)                                        # behind a footpath that's against the kerb: how wide, and where to look
INSET = .25
# crossings that a piece of the town lays over the verge itself, so the ground plan hasn't got them: where one comes out to the kerb, and how wide it is there. All moorooka-lots.mjs's. 106
# Beaudesert Road, the ward office at 122, Snap Fitness off Mayfield Road and the chemist's off Pampas Street; then the ones from the pictures of 25 December 2026: Little Village's gate on Pampas
# Street (and none on Beaudesert Road), behind 148 to 160 and 182 to 190 off Wall Street, the Mall's yard off Luxworth Street, Liberty's off Dexter Street, Ipswich Road and Michlin Street, the
# 7-Eleven's off South Street (its kerb there is in two pieces) and Ipswich Road (two), and the Ampol's off Hamilton and Beaudesert Roads. The last is the end of the
# childcare centre's off Durack Street, where the model's kerb starts again: the rest of that kerb is moorooka-vet-back.mjs's own
LAID = [(-198.4, -477.7, 5.6), (-177.8, -363.4, 6.3), (-40, -190.5, 8.3), (-166.3, -443.5, 7),
        (-164.85, -453.1, 4.2), (-103.1, -293.0, 7.2), (-61.4, -241.5, 5), (-202.9, -271.6, 4.2), (-862.7, -379.2, 11.8), (-868.5, -321.2, 10.7), (-924.2, -314.1, 6.9),
        (-232.2, -1215.7, 8.6), (-221.1, -1214.05, 2.2), (-224.05, -1162.15, 8), (-208.2, -1183.85, 8.1), (-390.6, 515.6, 9.5), (-366.6, 567.5, 6.4), (-278.3, -456.7, .7)]
# driveways that the rules can't tell, looked at from above: where each comes out to the kerb, and how wide it is there. Four beside a street corner, where the paving runs on round it; the
# ways in to two car parks, which are asphalt; and the one behind the post office, off Lyon Street, with a footpath against the kerb on one side of it
ALSO = [(691.8, -587.2, 5.5), (-711.2, 239.2, 3.3), (-1207.3, 1221.1, 3.5), (-1201.4, 1216.9, 3.1), (-997.6, 186.2, 4.4), (-282.4, -457.4, 3.4), (-229.4, -302.1, 5.9)]
# and what they take for one: a footpath along the kerb with a car park behind it
NOT = [(-959.7, -187.4)]

T = json.loads((TOWN / "town.json").read_text(encoding="utf-8"))
SX, SZ = T["meta"]["size"]
G, RES = 16, 1024
tiles = {}


def plan(x, z):
    """the ground plan at many places: metres inside lawn, asphalt and concrete (under 0: outside), between its pixels"""
    c, r = (x + SX / 2) / SX * G * RES - .5, (z + SZ / 2) / SZ * G * RES - .5
    c0, r0 = np.floor(c).astype(int), np.floor(r).astype(int)
    out = np.zeros(x.shape + (3,), np.float32)
    for dr in (0, 1):
        for dc in (0, 1):
            i, j = np.clip(r0 + dr, 0, G * RES - 1), np.clip(c0 + dc, 0, G * RES - 1)
            w = ((1 - abs(r - r0 - dr)) * (1 - abs(c - c0 - dc)))[..., None]
            for key in set(zip((i // RES).ravel().tolist(), (j // RES).ravel().tolist())):
                if key not in tiles:
                    while len(tiles) > 40:
                        tiles.pop(next(iter(tiles)))
                    tiles[key] = np.asarray(Image.open(TOWN / f"surface/{key[0]}_{key[1]}.webp").convert("RGB"))
                m = (i // RES == key[0]) & (j // RES == key[1])
                out[m] += tiles[key][i[m] % RES, j[m] % RES] * w[m]
    return (out - 128) / 80


def kinds(v):
    return np.where(v.max(-1) > 0, v.argmax(-1), OTHER)


def spans(on, gap=0):
    """[from, to) of each stretch that's on, with gaps up to `gap` long closed"""
    e = np.diff(np.r_[0, np.asarray(on, int), 0])
    S = [list(q) for q in zip(np.flatnonzero(e == 1), np.flatnonzero(e == -1))]
    for a, b in zip(S[:-1], S[1:]):
        if b[0] - a[1] <= gap:
            b[0], a[1] = a[0], a[0]
    return [(a, b) for a, b in S if b > a]


def outlines():
    o, out, m = np.frombuffer(base64.b64decode(T["buildings"]), "<i2"), [], 0
    while m < len(o):
        n = int(o[m])
        out.append(o[m + 7:m + 7 + n * 2].reshape(-1, 2) / 10)
        m += 7 + n * 2
    return out


HOUSES = outlines()
MIDDLES = np.array([p.mean(0) for p in HOUSES])
REACH = np.array([np.hypot(*(p - p.mean(0)).T).max() for p in HOUSES])
CARS = np.frombuffer(base64.b64decode(T["cars"]), "<i2").reshape(-1, 4)[:, :2] / 4


def indoors(p, margin):
    """is it in a building, or within `margin` of one?"""
    for k in np.flatnonzero(np.hypot(*(MIDDLES - p).T) < REACH + margin):
        a, b = HOUSES[k], np.roll(HOUSES[k], -1, 0)
        d = b - a
        t = np.clip(((p - a) * d).sum(1) / np.maximum((d * d).sum(1), 1e-9), 0, 1)
        up = (a[:, 1] > p[1]) != (b[:, 1] > p[1])
        if np.hypot(*(a + d * t[:, None] - p).T).min() < margin or (up & (p[0] < a[:, 0] + (p[1] - a[:, 1]) * d[:, 0] / np.where(d[:, 1] == 0, 1e-9, d[:, 1]))).sum() % 2:
            return True
    return False


def joined(P):
    """the pieces in the order you'd walk them: each side of a street, on round the corner into the next where they meet"""
    on = (np.hypot(P[1:, 0] - P[:-1, 2], P[1:, 1] - P[:-1, 3]) < .002) & (P[1:, 8] == P[:-1, 8])
    runs = np.split(P, np.flatnonzero(~on) + 1)
    turned = lambda q: q[::-1][:, [2, 3, 0, 1, 6, 7, 4, 5, 8, 9]]
    ends = {}
    for i, q in enumerate(runs):
        for which, p in ((0, q[0, :2]), (1, q[-1, 2:4])):
            ends.setdefault((round(p[0], 1), round(p[1], 1)), []).append((i, which))
    done = set()
    for i in range(len(runs)):
        if i in done:
            continue
        done.add(i)
        line = [runs[i]]
        for back in (False, True):
            while True:
                p = line[0][0, :2] if back else line[-1][-1, 2:4]
                n = next((e for a in (0, .1, -.1) for b in (0, .1, -.1) for e in ends.get((round(round(p[0], 1) + a, 1), round(round(p[1], 1) + b, 1)), []) if e[0] not in done
                          and np.hypot(*((runs[e[0]][0, :2] if e[1] == 0 else runs[e[0]][-1, 2:4]) - p)) < .02), None)
                if n is None:
                    break
                done.add(n[0])
                q = runs[n[0]]
                line.insert(0, q if n[1] else turned(q)) if back else line.append(turned(q) if n[1] else q)
        yield np.vstack(line)


def kerbs():
    """each kerb, end to end: how far along each spot is, where it is, which way is out from the road, whether the ground there is drawn by hand"""
    P = np.array(json.loads(subprocess.run(["node", str(Path(__file__).with_name("kerb_lines.mjs"))], check=True, capture_output=True, text=True).stdout))
    for q in joined(P):
        l = np.hypot(q[:, 2] - q[:, 0], q[:, 3] - q[:, 1])
        far = np.r_[0, np.cumsum(l)]
        if far[-1] < 1.5:
            continue
        s = np.arange(STEP / 2, far[-1], STEP)

        def spot(s, q=q, l=l, far=far):
            i = np.clip(np.searchsorted(far, s, "right") - 1, 0, len(q) - 1)
            t = np.clip((s - far[i]) / np.maximum(l[i], 1e-9), 0, 1)[:, None]
            f, b = q[i, 0:2] + (q[i, 2:4] - q[i, 0:2]) * t, q[i, 4:6] + (q[i, 6:8] - q[i, 4:6]) * t
            return f, (b - f) / np.hypot(*(b - f).T)[:, None], q[i, 9] > 0
        spot.bends = far
        yield s, spot


def inward(k, a, b):
    """how wide the paving is at each depth, going in from [a, b) at the kerb and no further to the side than 6 m in every 10"""
    lo = max(0, a - 60)
    g = np.isin(k[lo:b + 60], (CONC, ASPH))
    idx = np.arange(lo, lo + len(g))
    now = (idx >= a) & (idx < b)
    wide, at = [], []
    for r, o in enumerate(OUT):
        row = g[:, r] & (idx >= a - .6 * o / STEP) & (idx < b + .6 * o / STEP)
        keep = [(p, q) for p, q in spans(row) if now[max(0, p - 3):q + 3].any()]   # (what joins on to the paving nearer the kerb)
        now = np.zeros(len(g), bool)
        for p, q in keep:
            now[p:q] = True
        p, q = max(keep, key=lambda e: e[1] - e[0], default=(0, 0))
        wide.append((q - p) * STEP)
        at.append(lo + (p + q) / 2)
    return np.array(wide), np.array(at)


def ways(k, f, n):
    """The driveways that come out to a footpath: [from, to, whether it's paved right to the kerb], in steps along the kerb. Paving 2 to 8.5 m wide behind the footpath with something else
    each side, that goes on in to 5 m, and out to within a metre of the kerb"""
    paved, out = np.isin(k, (CONC, ASPH)), []
    row = lambda o: int(np.argmin(abs(OUT - o)))
    for back in BACK:
        P = paved[:, row(back)]
        for p, q in spans(P, 1):
            if not ACROSS[0] <= (q - p) * STEP <= ACROSS[1] or p < 4 or q > len(P) - 4 or P[p - 4:p].any() or P[q:q + 4].any() or any(e[0] < q and e[1] > p for e in out):
                continue
            c = (p + q) / 2
            at = {back: c}
            for o in OUT[(OUT > back) & (OUT <= 5.)]:                       # (on in, at least as wide as a car)
                m = [e for e in spans(paved[:, row(o)], 1) if e[0] < c + 5 and e[1] > c - 5 and (e[1] - e[0]) * STEP >= 1.8]
                if not m:
                    break
                a, b = m[0]
                c = at[o] = (a + b) / 2 if (b - a) * STEP <= ACROSS[1] else np.clip(c, a + 9, b - 9)
            if 5. not in at:
                continue
            spot = lambda i, o: (lambda i: f[i] + n[i] * o)(int(np.clip(round(i), 0, len(f) - 1)))
            on, over = spot(at[5.], 5.) - spot(at[back], back), spot(q - 1, back) - spot(p, back)
            if abs(on[0] * over[1] - on[1] * over[0]) / np.hypot(*on) < 1.9:  # (a footpath, coming out at a slant or round a corner)
                continue
            lean = np.clip((at[5.] - at[back]) * STEP / (5. - back), -.5, .5)
            mid = at[back] - lean * back / STEP
            line = {o: int(np.clip(at[back] - lean * (back - o) / STEP, 0, len(k) - 1)) for o in OUT[OUT < back]}
            if not all(paved[max(0, i - 4):i + 5, row(o)].any() for o, i in line.items() if o >= 1.2) or mid < 0 or mid > len(k):
                continue
            out.append((mid - (q - p) / 2, mid + (q - p) / 2, all(paved[max(0, i - 4):i + 5, row(o)].mean() > .5 for o, i in line.items() if o < 1.2)))
    return out


def strip(spot, a, b):
    """The last bit of a driveway, from where it stops, or the footpath in front of it, to the kerb: "there" if it's paved to the kerb already, its outline as driveways.py's are (its two
    sides, and the kerb's line between), or None if there's no telling"""
    o = np.arange(.05, 1.9, .05)
    f, n, _ = spot(np.linspace(a + .2, b - .2, 7))
    k = np.isin(kinds(plan(f[:, None, 0] + n[:, None, 0] * o, f[:, None, 1] + n[:, None, 1] * o)), (CONC, ASPH))
    # how far in the paving starts, for good (the asphalt can come a little way under the kerb)
    start = np.array([o[j[0]] if len(j := np.flatnonzero([k[i, m:m + 8].all() for m in range(len(o) - 8)])) else 9. for i in range(7)])
    if (start < .3).sum() >= 5:
        return "there"
    ok = start < 1.45
    if ok.sum() < 4 or not ok[2:5].all():
        return None
    d = max(.3, start[ok].max())
    at = lambda s, d: (lambda f, n, _: (f + n * d)[0])(*spot(np.array([s])))
    # (a driveway that stops with round corners is met further in, where it's the whole width)
    deep = [d + (.3 if ok[e] else .8) for e in (0, -1)]
    along = np.linspace(a - .5, b + .5, max(5, math.ceil((b - a + 1) * 4) + 1))
    along = np.unique(np.r_[along, [v for v in spot.bends if a - .5 < v < b + .5 and abs(along - v).min() > .02]])
    return [at(a, deep[0]), at(a, (deep[0] + d) / 2), at(a, d)] + [at(s, 0) for s in along] + [at(b, d), at(b, (deep[1] + d) / 2), at(b, deep[1])]


def find():
    """[x, z, half the low part, how it was found, the outline of its last strip if that's to be paved] for each; and what was left, [why, x, z]"""
    out, left, lines = [], [], []
    for s, spot in kerbs():
        f, n, hand = spot(s)
        lines.append((s, f, spot))
        v = plan(f[:, None, 0] + n[:, None, 0] * OUT, f[:, None, 1] + n[:, None, 1] * OUT)
        k = kinds(v)
        k[hand] = OTHER                              # (what's painted there isn't what's seen)

        def add(a, b, how, inset, last=None):
            """from a to b along the kerb, in metres"""
            a, b = max(a, s[0]), min(b, s[-1])
            half = (b - a) / 2 - inset
            p = spot(np.array([(a + b) / 2]))[0][0]
            if half < .7:
                left.append(("too narrow", *p))
                return
            out.append((float(p[0]), float(p[1]), float(half), how, last))

        W = ways(k, f, n)
        # (the road's asphalt can run on under the kerb, a little way past it)
        for a, b in spans(np.isin(k[:, 0], (CONC, ASPH)) & (k[:, 1] == CONC) & (k[:, 2] == CONC), 3):
            w, here = (b - a) * STEP, f[(a + b) // 2]
            if w < WIDE[0]:
                if w >= .9:
                    left.append(("a path, or the end of one", *here))
                continue
            mine = [q for q in W if a - 5 < (q[0] + q[1]) / 2 < b + 5]
            if mine and (w > WIDE[1] or sum(q[1] - q[0] for q in mine) * STEP < w - 2):
                continue                             # (a footpath against the kerb, with driveways across it: below)
            if w > WIDE[1]:
                left.append(("paving along the kerb", *here))
                continue
            if n[a] @ n[b - 1] < .7:                 # (it turns 45 degrees or more)
                left.append(("round a street corner", *here))
                continue
            wide, at = inward(k, a, b)
            deep = len(OUT) if (wide >= 1.8).all() else int(np.argmin(wide >= 1.8))
            far = OUT[deep - 1] if deep else 0
            if far < FAR:
                if far < PAD or wide[:deep].max() > 1.6 * w + 1:
                    left.append(("a footpath, or a bit of one", *here))
                    continue
                i = int(np.clip(at[deep - 1], 0, len(s) - 1))
                end = f[i] + n[i] * far
                if not indoors(end, 1.2) and np.hypot(*(CARS - end).T).min() > 2.5:
                    left.append(("stops short, at nothing", *here))
                    continue
            # where the concrete starts and stops at the kerb, to a centimetre or two
            fine = np.arange(s[a] - .4, s[b - 1] + .4, .02)
            g, m, _ = spot(np.clip(fine, 0, None))
            o = OUT[0] if (k[a:b, 0] == CONC).mean() > .7 else OUT[1]
            c = plan(g[:, 0] + m[:, 0] * o, g[:, 1] + m[:, 1] * o)[:, 2] > 0
            on = fine[c] if c.any() else s[[a, b - 1]]
            add(on[0], on[-1], "up to the kerb" if far >= FAR else "up to the kerb, a short one", INSET)
            W = [q for q in W if q not in mine]
        for a, b, close in W:
            i, j = (int(np.clip(v, 0, len(s) - 1)) for v in (a - 5, b + 5))
            m = k[max(0, i + 5):j - 4, int(np.argmin(abs(OUT - BACK[0])))]
            a, b = (a + .5) * STEP, (b + .5) * STEP
            if n[i] @ n[j] < .82:                    # (it turns 35 degrees or more: where a footpath comes out to cross the road)
                left.append(("round a street corner", *spot(np.array([(a + b) / 2]))[0][0]))
                continue
            last = strip(spot, a, b) if .6 < a and b < s[-1] - .6 else "there" if close else None
            if last != "there" and (m == ASPH).sum() > (m == CONC).sum():
                left.append(("asphalt that stops short of the kerb", *spot(np.array([(a + b) / 2]))[0][0]))
            elif last is None:
                left.append(("comes out to a footpath, but not square to the kerb", *spot(np.array([(a + b) / 2]))[0][0]))
            elif last == "there":
                add(a, b, "across a footpath against the kerb", 0)
            else:
                add(a, b, "just short of the kerb", -.25, last)    # (it opens out by half a metre each side)
    # and the ones driveways.py painted that aren't among those: at a corner, or run together with the paving beside them
    have = np.array([d[:3] for d in out])
    F, I = np.vstack([l[1] for l in lines]), np.concatenate([np.full(len(l[1]), i) for i, l in enumerate(lines)])
    S = np.concatenate([l[0] for l in lines])
    for r in json.loads(Path(__file__).with_name("driveways.json").read_text(encoding="utf-8")):
        q = np.array(r["ring"][3:-3])
        if (np.hypot(*(have[:, :2] - (q[0] + q[-1]) / 2).T) < have[:, 2] + .3).any():
            continue
        near = np.flatnonzero((abs(F - q.mean(0)) < 9).all(1))
        d = np.hypot(F[near, 0][:, None] - q[:, 0], F[near, 1][:, None] - q[:, 1]) if len(near) else np.zeros((0, len(q)))
        at = near[d.argmin(0)] if len(near) else near
        ok = d.min(0) < .7 if len(near) else np.zeros(0, bool)
        if ok.sum() < 2:
            left.append(("one of driveways.py's, with no kerb there", *q[len(q) // 2]))
            continue
        i = np.bincount(I[at[ok]]).argmax()
        a, b = np.sort(S[at[ok & (I[at] == i)]])[[0, -1]] if len(at) else (0, 0)
        half = (b - a) / 2 - INSET
        if half < .7:
            left.append(("one of driveways.py's, with hardly any kerb there", *q[len(q) // 2]))
            continue
        p = lines[i][2](np.array([(a + b) / 2]))[0][0]
        out.append((float(p[0]), float(p[1]), float(half), "one of driveways.py's", None))
    out = [d for d in out if not any(math.hypot(d[0] - x, d[1] - z) < 2 for x, z in NOT)]
    for how, L in (("laid by a piece of the town", LAID), ("seen from above", ALSO)):
        for x, z, w in L:
            if L is ALSO and any(math.hypot(d[0] - x, d[1] - z) < d[2] for d in out):
                continue                             # (the rules can tell it now)
            d = np.hypot(F[:, 0] - x, F[:, 1] - z)
            i = int(d.argmin())
            assert d[i] < 1.5, f"no kerb by the crossing at {x}, {z}"
            out.append((float(F[i, 0]), float(F[i, 1]), w / 2 - INSET, how, None))
    return out, left


def pave(rings):
    import driveways
    f = driveways.LIST
    L = json.loads(f.read_text(encoding="utf-8"))
    if any(r.get("last") for r in L):
        sys.exit("driveways.json has them already: take the ones with `last` out of it, and start from the ground as it was before")
    # (round a bend the model's kerb cuts the corner by up to 16 cm: back to the street's own edge)
    ax, az, gx, gz, l, w = driveways.STRAIGHTS.T
    bx, bz, bw = driveways.BENDS.T
    for r in rings:
        into = (r[0] - r[2]) / np.hypot(*(r[0] - r[2]))
        for i in range(3, len(r) - 3):
            for _ in range(3):
                x, z = r[i]
                a, c = (x - ax) * gx + (z - az) * gz, abs((z - az) * gx - (x - ax) * gz)
                d = max(np.where((a >= 0) & (a <= l), np.minimum(w - c, np.minimum(a, l - a)), -9.).max(), (bw - np.hypot(x - bx, z - bz)).max())
                if d <= .004:
                    break
                r[i] = r[i] + into * d
    hand = driveways.by_hand([[p.tolist() for p in r] for r in rings])
    rings = [r for i, r in enumerate(rings) if i not in hand]
    area = lambda r: abs(sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(r, r[1:] + r[:1]))) / 2
    rows = [dict(at=[round(float(v), 1) for v in np.mean(r, 0)], had=False, to="kerb", new=round(float(area(r)), 1), last=True, ring=driveways.fewer([[round(float(v), 2) for v in p] for p in r])) for r in rings]
    f.write_text("[\n" + ",\n".join(json.dumps(r, separators=(",", ":")) for r in L + rows) + "\n]\n", encoding="utf-8")
    print(len(rows), "carried on to the kerb,", len(hand), "left (a piece of the town draws the ground there), %d blocks changed, %d bytes before and %d after" % driveways.paint([r["ring"] for r in rows], TOWN / "surface"))


def main():
    D, left = find()
    print(len(D), "driveways:", dict(Counter(d[3] for d in D)))
    print("left:", dict(Counter(q[0] for q in left)))
    if "--pave" in sys.argv:
        pave([d[4] for d in D if d[4]])
        return D, left
    # (north to south, a strip at a time, so it packs smaller)
    rows = sorted({(round(d[0] * 10), round(d[1] * 10), round(d[2] * 10)) for d in D}, key=lambda q: (q[1] // 640, q[0]))
    text = base64.b64encode(np.array(rows, "<i2").tobytes()).decode()
    if "--write" in sys.argv:
        T["kerbDrop"] = text
        (TOWN / "town.json").write_text(json.dumps(T, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
        print(len(rows), "written,", len(text), "characters: run tools/moorooka/versions.py")
    elif "--check" in sys.argv:
        ok = T.get("kerbDrop") == text
        print("town.json has them" if ok else "town.json has something else: run it with --write")
        sys.exit(0 if ok else 1)
    return D, left


if __name__ == "__main__":
    main()
