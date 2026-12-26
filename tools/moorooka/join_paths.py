#!/usr/bin/env python3
"""Footpaths that stop and start again a few steps on, with grass between: joined up.

    python3 tools/moorooka/join_paths.py            # where they are
    python3 tools/moorooka/join_paths.py --write    # paints them in town3d/moorooka/surface. Then what town3d/README.md lists under "After any change to surface/"

The footpaths were read off an aerial photograph, and a tree over the path left a hole in it. This walks each side of every street and joins two ends of path where they're no more than MOST metres apart, in line with each
other to SHIFT, with nothing but grass or bare ground between them, and a good run of path each way (RUN), so a path that really does stop isn't carried on. Where one of the town's buildings or side fences stands across
the way it's left as it is: the path was cut there so it didn't run into a wall.
"""
import base64
import json
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

import driveways as D
from ground_patch import ASPH, CONC, EARTH, LAWN, START, Ground, Window

MOST, SHIFT, RUN = 8.5, 1.5, 6.                   # metres
STEP = .25                                        # along the street
OUT = np.arange(-.5, 9, .1)                       # out from the kerb


def whole():
    """what kind the ground is at every pixel of the plan"""
    g, R = Ground(), D.RES
    K = np.empty((D.G * R, D.G * R), np.uint8)
    for r in range(D.G):
        for c in range(D.G):
            f = g.block(r, c)
            K[r * R:(r + 1) * R, c * R:(c + 1) * R] = np.where(f.max(-1) > 0, f.argmax(-1), EARTH)
    return g, K


def breaks(K):
    """[(the middle of the path at one end, and at the other, how wide it is, metres between, the street)]"""
    n, found = len(K), []

    def at(P):
        c, r = ((P[..., k] - START[k]) / (D.PX, D.PZ)[k] for k in (0, 1))
        c, r = c.astype(int), r.astype(int)
        return np.where((c >= 0) & (c < n) & (r >= 0) & (r < n), K[np.clip(r, 0, n - 1), np.clip(c, 0, n - 1)], 9)
    for q in D.ROADS:
        if not D.streets(q):
            continue
        p, w = q[4], q[3]
        L = np.hypot(*np.diff(p, axis=0).T)
        if L.sum() < 12:
            continue
        s, cum = np.arange(STEP / 2, L.sum(), STEP), np.r_[0, np.cumsum(L)]
        i = np.clip(np.searchsorted(cum, s, "right") - 1, 0, len(L) - 1)
        u = np.diff(p, axis=0)[i] / np.maximum(L[i], 1e-6)[:, None]
        m, v = p[i] + u * (s - cum[i])[:, None], np.stack([-u[:, 1], u[:, 0]], 1)
        for side in (1, -1):
            kind = at(m[:, None] + v[:, None] * side * (w / 2 + OUT)[None, :, None])
            have, mid, wide = np.zeros(len(s), bool), np.full(len(s), np.nan), np.full(len(s), np.nan)
            for k in range(len(s)):
                e = np.diff(np.r_[0, (kind[k] == CONC).astype(np.int8), 0])
                a, b = next(((a, b) for a, b in zip(np.flatnonzero(e == 1), np.flatnonzero(e == -1)) if b - a >= 6 and OUT[a] < 7), (0, 0))
                if b:
                    have[k] = True
                    if b - a < 32:                # (any wider and it's a driveway: the path goes on through it)
                        mid[k], wide[k] = OUT[a] + (b - a - 1) * .05, (b - a) * .1
            e, run = np.diff(np.r_[0, (~have).astype(np.int8), 0]), int(RUN / STEP)
            for a, b in zip(np.flatnonzero(e == 1), np.flatnonzero(e == -1)):
                gap = (b - a) * STEP
                if not .4 <= gap <= MOST or a < run or b + run > len(s) or have[a - run:a].mean() < .95 or have[b:b + run].mean() < .95:
                    continue
                A, B = mid[a - run:a], mid[b:b + run]
                if not np.isfinite(A).any() or not np.isfinite(B).any():
                    continue
                oa, ob, width = np.nanmedian(A), np.nanmedian(B), float(np.nanmedian(np.r_[wide[a - run:a], wide[b:b + run]]))
                if abs(oa - ob) > SHIFT:
                    continue
                o = oa + (ob - oa) * np.linspace(0, 1, b - a + 2)[1:-1]
                between = kind[np.arange(a, b)[:, None], np.clip(np.round((o[:, None] + np.arange(-.5, .51, .1) - OUT[0]) / .1).astype(int), 0, len(OUT) - 1)]
                if np.isin(between, (LAWN, EARTH, CONC)).mean() < 1:
                    continue
                j = [max(0, a - 3), *range(a, b), min(len(s) - 1, b + 2)]            # a little into the path each way
                t = np.clip((np.array(j) - a + .5) / (b - a), 0, 1)
                line = m[j] + v[j] * side * (w / 2 + oa + (ob - oa) * t * t * (3 - 2 * t))[:, None]
                found.append(dict(line=line, wide=min(width, 1.8), gap=gap, shift=float(ob - oa), street=D.T["names"][q[5]] if q[5] >= 0 else "a lane"))
    # (one that two streets' ends both see, once)
    keep = []
    for f in sorted(found, key=lambda f: f["gap"]):
        c = f["line"].mean(0)
        if all(np.hypot(*(c - k["line"].mean(0))) > 2 for k in keep):
            keep.append(f)
    return keep


def buildings():
    """the outline of each building the game draws, where it draws it, and the middle of it and how far it reaches from there"""
    B, out, i = np.frombuffer(base64.b64decode(D.T["buildings"]), "<i2"), [], 0
    for gone, by, _ in json.loads(subprocess.run(["node", str(Path(__file__).with_name("buildings.mjs"))], check=True, capture_output=True, text=True).stdout):
        n = int(B[i])
        P = B[i + 7:i + 7 + 2 * n].reshape(-1, 2) / 10 + (by or 0)
        c = P.mean(0)
        if not gone:
            out.append((P, c, float(np.hypot(*(P - c).T).max())))
        i += 7 + 2 * n
    return out


def main():
    g, K = whole()
    B, fences = buildings(), D.packed("fences", 4) / 10
    L = breaks(K)
    print(len(L), "breaks,", round(sum(f["gap"] for f in L)), "metres;", {f"up to {n} m": sum(f["gap"] <= n for f in L) for n in (1, 2, 3, 5, 8.5)})
    done, walls = [], 0
    for f in L:
        p = f["line"]
        W = Window(g, *(p.min(0) - 1), *(p.max(0) + 1))
        # each end has to be on a path, and not both on the same one: otherwise it'd be a stub, or a second path beside the first
        _, part = cv2.connectedComponents((W.K == CONC).astype(np.uint8), connectivity=8)
        r = round(.4 / (W.x[1] - W.x[0]))
        ends = []
        for q in (p[0], p[-1]):
            i, j = W.dot(*q)
            near = part[max(0, i - r):i + r + 1, max(0, j - r):j + r + 1]
            ends.append(set(near[near > 0].tolist()))
        if not ends[0] or not ends[1] or ends[0] & ends[1]:
            continue
        strip, near = np.zeros(W.K.shape, np.uint8), np.zeros(W.K.shape, np.uint8)
        for m, wide in ((strip, f["wide"]), (near, f["wide"] + .3)):
            cv2.polylines(m, [np.round(W.px(p) * 16).astype(np.int32)], False, 1, max(1, round(wide / (W.x[1] - W.x[0]))), cv2.LINE_8, 4)
        c = p.mean(0)
        F = fences[np.hypot(*(fences.reshape(-1, 2, 2).mean(1) - c).T) < 40]
        if any(((near > 0) & W.ring(P)).any() for P, q, far in B if np.hypot(*(q - c)) < far + 8) or len(F) and ((near > 0) & W.line(F[:, :2], F[:, 2:])).any():
            walls += 1
            continue
        lay = (strip > 0) & np.isin(W.K, (LAWN, EARTH))
        W.K[lay] = CONC
        f["m2"] = W.done()
        f["at"] = [round(float(v), 1) for v in p[len(p) // 2]]
        done.append(f)
    print(walls, "with a building or a fence across them;", len(done), "joined,", round(sum(f["gap"] for f in done)), "metres,", round(sum(f["m2"] for f in done)), "square metres,", len(g.new), "blocks")
    if "--write" in sys.argv:
        print(g.save())
    return done


if __name__ == "__main__":
    main()
