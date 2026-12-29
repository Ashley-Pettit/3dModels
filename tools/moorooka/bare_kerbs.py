#!/usr/bin/env python3
"""Kerbs along the edges of Moorooka's streets that had none: round the end of a dead end, the outside of a roundabout, a corner no simple round suits, an island, and plain gaps along the way.

    python3 tools/moorooka/bare_kerbs.py            # says what it would do
    python3 tools/moorooka/bare_kerbs.py --write    # puts the lines in town.json's kerbLine (the model draws them: bare_model.py) and trims the ground to them. Then what town3d/README.md lists under
                                                    # "After any change to surface/", which has kerb_drops.py --write in it

The model lays each street's kerb and rounds the corners between two of them. Anywhere else it stops, and the edge of the asphalt is bare grass. This takes each end of kerb that nothing's joined to and follows the
asphalt's edge from there to the next one. The kerb is the smoothest line that keeps to the edge: within 12 cm if it can, half a metre at most, and 90 cm round a roundabout, where the edge was read off a photograph
and wanders. Where it isn't on the edge the ground's trimmed to it: asphalt up to the kerb, and what's behind it carried forward.

Left as they are: a way in to a car park (the edge turns in to it: that isn't a kerb's shape), the places where the streets run off the map or on to a bridge, an edge that another street's kerb already runs along,
and six where there's something else over the edge (NOT). Run again, it keeps the lines there are and looks at what's still bare.

The road goes right round each roundabout's island too: the photograph the ground came from has some of them a metre or so off where they are.
"""
import base64
import json
import re
import sys

import cv2
import numpy as np
from scipy.sparse import csc_matrix, diags
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree

import driveways as D
import kerbs
from ground_patch import ASPH, CONC, EARTH, LAWN, START, Window, far
from join_paths import whole

TOWN = D.TOWN / "town.json"
ALL = [-1e5, -1e5, 1e5, 1e5]
STEP, MOST, EDGE = .4, 90., 1640.                 # metres: along a line, how long one can be, and where the map stops
TRIES = (.12, .2, .3, .4, .5)                     # how far off the edge
TURN, TIGHT = .7, 1.2                             # radians it can turn back on itself, and its tightest bend
RING, RING_TURN, RING_TIGHT = .9, 2.6, 1.5        # and round a roundabout
SPIKE = 2.                                        # a point of grass or a stub of asphalt that sticks out no further than this is cut off
GAP = (.35, .5)                                   # a gap in a straight kerb: straighter
# looked at from above: the traffic island by the Hughes Centre (moorooka-strip.mjs), the verge at Bracken Street (moorooka-bracken.mjs), an old island under the forecourt of the servo on Ipswich Road
# (moorooka-lots.mjs), a dead end that runs in under the railway line, and one that would come up through the deck of the bridge at Railway Terrace
NOT = [(-81.5, -190.4), (-71.6, -196.2), (-122.1, 1.7), (-913, -314), (-1180, -186), (-619, 1544)]
MID = kerbs.EA / 2                                # the kerb is 22 cm wide: its middle's on the edge
PIXEL = np.array([D.PX, D.PZ])


def length(p):
    return float(np.hypot(*np.diff(p, axis=0).T).sum())


def even(p, step=STEP):
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    u = np.linspace(0, s[-1], max(2, round(s[-1] / step)) + 1)
    return np.stack([np.interp(u, s, p[:, k]) for k in (0, 1)], 1)


def smooth(c, A, B, stiff):
    """a line from A to B that keeps by the places c, leaving each end the way its kerb was going: the stiffer, the straighter"""
    n = len(c)
    w = np.ones(n)
    w[0] = w[-1] = 1e6
    bend = diags([1., -2., 1.], [0, 1, 2], shape=(n - 2, n))
    t = np.zeros((2, n))
    t[0, :2], t[1, -2:] = (-1, 1), (1, -1)
    t, h, k = csc_matrix(t), np.hypot(*np.diff(c, axis=0).T).mean(), 4 * stiff ** .5
    y = c.copy()
    y[0], y[-1] = A[0], B[0]
    M = csc_matrix(diags(w) + stiff * (bend.T @ bend) + k * (t.T @ t))
    r = w[:, None] * y + k * (t.T @ np.array([A[1] * h, B[1] * h]))
    return np.stack([spsolve(M, r[:, j]) for j in (0, 1)], 1)


def off(c, p):
    """how far each place is from a line"""
    a, d = p[:-1], np.diff(p, axis=0)
    v = c[:, None] - a[None]
    t = np.clip((v * d).sum(-1) / np.maximum((d ** 2).sum(1), 1e-9), 0, 1)
    return np.hypot(*np.moveaxis(v - d * t[..., None], -1, 0)).min(1)


def shape(p):
    """how far a line turns back on itself, in radians, and its tightest bend, in metres"""
    d = np.diff(p, axis=0)
    a, l = np.unwrap(np.arctan2(d[:, 1], d[:, 0])), np.hypot(*d.T)
    k = np.convolve(np.pad(np.diff(a) / ((l[1:] + l[:-1]) / 2), 1, "edge"), np.ones(3) / 3, "valid")
    return float(abs(np.diff(a)).sum() - abs(a[-1] - a[0])), float(1 / max(1e-3, abs(k).max()))


def fits(edge, A, B, tries):
    """the smoothest line for each of `tries`, nearest first: (the line, how far off the edge)"""
    c = even(edge)
    if len(c) < 5:
        return
    out, k = [], len(tries) - 1
    for stiff in 10. ** np.arange(5, -1.1, -.1 if len(tries) == 1 else -.25):
        p = smooth(c, A, B, stiff)
        o = float(off(c[4:-4] if len(c) > 12 else c, p).max())
        while k >= 0 and o <= tries[k]:
            out.append((p, o))
            k -= 1
        if k < 0:
            break
    yield from out[::-1]


def edges(m, i0=0, j0=0):
    """the outlines of a mask, in metres"""
    C, _ = cv2.findContours(cv2.medianBlur(m.astype(np.uint8) * 255, 5), cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
    return [(c[:, 0] + np.array([j0, i0]) + .5) * PIXEL + START for c in C if len(c) >= 30]


def between(ends, loose, C):
    """each pair of kerb ends with nothing but the edge of the asphalt from one to the other: [(one, the other, the edge)]"""
    at = np.concatenate([np.stack([np.full(len(c), i), np.arange(len(c))], 1) for i, c in enumerate(C)])
    tree, on = cKDTree(np.vstack(C)), {}
    for k in loose:
        p, d, n = ends[k][:3]
        r = tree.query_ball_point(p + n * MID, 1.6)
        if not r:
            continue
        v = tree.data[r] - p
        i, s = at[r[int((np.hypot(*(v - n * MID).T) + abs(v @ d) * .5).argmin())]]
        c, L = C[i], len(C[i])
        on.setdefault(i, []).append((int(s), k, 1 if (c[(s + 6) % L] - c[(s - 6) % L]) @ d > 0 else -1))
    first = {}
    for i, S in on.items():
        L = len(C[i])
        for s, k, w in S:
            q = min((((t - s) * w % L, j) for t, j, v in S if j != k and v != w and (t - s) % L), default=None)
            if q:
                first[k] = (q[1], C[i][(s + w * np.arange(q[0] + 1)) % L])
    return [(k, j, e) for k, (j, e) in first.items() if k < j and first.get(j, (None,))[0] == k]


def tidied(K, e, A, B, r):
    """the edge again, with what sticks out of it that's narrower than 2 r metres taken off"""
    ends = np.array([A[0], B[0]])
    lo, hi = (((f([e.min(0), ends.min(0)] if f is np.min else [e.max(0), ends.max(0)], axis=0) + v - START) / PIXEL).astype(int) for f, v in ((np.min, -14), (np.max, 14)))
    (j0, i0), (j1, i1) = np.maximum(0, lo), np.minimum(len(K), hi + 1)
    n = int(np.ceil(r / D.PX))
    y, x = np.mgrid[-n:n + 1, -n:n + 1]
    disc = ((x * x + y * y) * D.PX ** 2 <= r * r + .01).astype(np.uint8)
    m = (K[i0:i1, j0:j1] == ASPH).astype(np.uint8)
    for how in (cv2.MORPH_CLOSE, cv2.MORPH_OPEN):
        m = cv2.morphologyEx(m, how, disc, borderType=cv2.BORDER_REPLICATE)
    best = None
    for c in edges(m, i0, j0):
        da, db = (np.hypot(*(c - q[0] - q[2] * MID).T) for q in (A, B))
        a, b, L = int(da.argmin()), int(db.argmin()), len(c)
        if max(da[a], db[b]) < 1.2:
            s = 1 if (c[(a + 5) % L] - c[(a - 5) % L]) @ A[1] > 0 else -1
            p = c[(a + s * np.arange((b - a) * s % L + 1)) % L]
            if len(p) > 5 and (best is None or len(p) < len(best)):
                best = p
    return best


def find(T, K, say=print):
    """the lines: [dict(line=..., side=..., off=..., kind=...)]"""
    k = kerbs.Kerbs(T, ALL)
    loose = [i for i in range(len(k.ends)) if i not in k.used]
    P = between(k.ends, loose, edges(K == ASPH))
    say(len(k.lines), "there already;", len(loose), "ends of kerb with nothing joined to them,", len(P), "pairs with only the edge of the road between")
    # every kerb there is, a place every 25 cm
    laid = [np.array([r[2], r[3]]) for r in k.runs] + [c["line"] for c in k.corners]
    tree = cKDTree(np.vstack([even(q, .25) for q in laid if length(q) > .3]))
    rings = np.vstack([np.array(r[5], float).reshape(-1, 2) / 10 for r in T["roads"] if r[2] & 2])
    ring, out, why = cKDTree(rings), [], {}
    # where a street goes on to a bridge: 12 m of each end of it, a place every half metre, and half its width
    on = [(q[:25], r[3] / 20) for r in T["roads"] if r[2] & 1 for q in (lambda q: (q, q[::-1]))(even(np.array(r[5], float).reshape(-1, 2) / 10, .5))]
    bridge, half = cKDTree(np.vstack([q for q, _ in on])), np.concatenate([np.full(len(q), w) for q, w in on])
    for a, b, e in P:
        A, B = k.ends[a], k.ends[b]
        l, g = length(e), A[1] @ B[1]
        kind = "roundabout" if ring.query(e)[0].min() < 9 else "dead end" if g > .94 else "gap" if g < -.94 else "corner"
        if not 1 <= l <= MOST or abs(e).max() > EDGE:
            why["too long, or off the map"] = why.get("too long, or off the map", 0) + 1
            continue
        d, i = bridge.query(e)
        if (d < half[i] - .5).any():
            why["goes on to a bridge"] = why.get("goes on to a bridge", 0) + 1
            continue
        if any(np.hypot(*(e - q).T).min() < 2.5 for q in NOT):
            continue
        got = None
        for p, o in fits(e, A, B, GAP if kind == "gap" else TRIES):
            x, r = shape(p)
            if x <= TURN / 2 and r >= 1.6 or o > TRIES[-2] and x <= TURN and r >= TIGHT:
                got = p, o
                break
        if kind == "roundabout" and (not got or got[1] > .2):
            for p, o in fits(e, A, B, (RING,)):
                x, r = shape(p)
                got = (p, o) if x <= RING_TURN and r >= RING_TIGHT else None
        for r in (.6, 1., 1.5) if not got else ():
            q = tidied(K, e, A, B, r)
            if q is None or length(q) > MOST:
                continue
            for p, o in fits(q, A, B, (.2, .35, .5)):
                x, t = shape(p)
                if not got and x <= TURN and t >= TIGHT + .2 and off(even(e), p).max() <= SPIKE:
                    got = p, o
            if got:
                break
        if not got:
            why["not a kerb's shape"] = why.get("not a kerb's shape", 0) + 1
            continue
        p = even(got[0], .5)
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
        mid = (s > 1) & (s < s[-1] - 1)
        if mid.any() and (tree.query(p[mid])[0] < .9).mean() >= .3:
            why["along another kerb"] = why.get("along another kerb", 0) + 1
            continue
        side = 1 if A[1][0] * A[2][1] - A[1][1] * A[2][0] > 0 else -1
        d = np.gradient(p, axis=0)
        d /= np.hypot(*d.T)[:, None]
        n = np.stack([-d[:, 1], d[:, 0]], 1) * side
        q = p - n * MID * np.clip(np.minimum(s, s[-1] - s) / 1.5, 0, 1)[:, None]         # (from the middle of the kerb to its face, but for the ends, which are there already)
        out.append(dict(line=q, side=side, off=float(off(even(e), p).max()), kind=kind))
    say("left:", why)
    return out


def packed(L):
    """Int16 numbers, base64. For each line: how many places, which side of it is the verge (1 or -1), the first place in decimetres, then the way from each to the next in centimetres"""
    out = []
    for q in L:
        p = q["line"]
        keep = cv2.approxPolyDP(np.round(p * 1000).astype(np.int32)[:, None], 40, False)[:, 0] / 1000 if len(p) > 2 else p        # (what's in line to 4 cm)
        a = np.round(keep[0] * 10).astype(int)
        out += [len(keep), q["side"], *a]
        c = a * 10
        for v in np.round(keep[1:] * 100).astype(int):
            out += [*(v - c)]
            c = v
    return base64.b64encode(np.array(out, "<i2").tobytes()).decode()


def trim(g, q):
    """the ground up to a kerb: asphalt on the road's side, and what's behind it on the other, where it isn't so already. How many square metres"""
    p = even(q["line"], .25)
    d = np.gradient(p, axis=0)
    d /= np.hypot(*d.T)[:, None]
    n = np.stack([-d[:, 1], d[:, 0]], 1) * q["side"]
    p = p + n * MID
    W, reach = Window(g, *(p.min(0) - 3), *(p.max(0) + 3)), max(1.2, q["off"] + .4)
    line = np.zeros(W.K.shape, np.uint8)
    cv2.polylines(line, [np.round(W.px(p) * 16).astype(np.int32)], False, 1, 2, cv2.LINE_8, 4)
    for way, wrong in ((-1, W.K != ASPH), (1, W.K == ASPH)):
        strip = W.ring(np.vstack([p, (p + n * way * reach)[::-1]]))
        rim = np.zeros(W.K.shape, np.uint8)
        cv2.polylines(rim, [np.round(W.px(p + n * way * reach) * 16).astype(np.int32)], False, 1, 3, cv2.LINE_8, 4)
        c, lab = cv2.connectedComponents((wrong & strip).astype(np.uint8), connectivity=4)
        keep = np.zeros(c, bool)
        keep[np.unique(lab[line > 0])] = True
        keep[np.unique(lab[rim > 0])] = False                                    # (what goes on past there is something else: a driveway, the other side of an island)
        keep[0] = False
        m = keep[lab]
        if not m.any():
            continue
        if way < 0:
            W.K[m] = ASPH
        else:
            W.fill(m, (LAWN, CONC, EARTH))
    return W.done()


def islands(g):
    """asphalt from each roundabout's island (MOO_RINGS in app.html: where its middle is, and how far from there the road round it is) to the middle of that road"""
    page = (D.TOWN.parents[1] / "app.html").read_text(encoding="utf-8")
    page = page[page.index("const MOO_RINGS = ["):]
    m2 = []
    for x, z, r in re.findall(r"\n    \[(-?[\d.]+), (-?[\d.]+), ([\d.]+), \[\[", page[:page.index("\n  ];")]):
        x, z, r = float(x), float(z), float(r)
        W = Window(g, x - r - 1, z - r - 1, x + r + 1, z + r + 1)
        d = np.hypot(W.x[None] - x, W.z[:, None] - z)
        W.K[(d > r - 3.3) & (d < r + .5)] = ASPH                                 # (the island's kerb is 3 m in from there, and stands on this)
        m2.append(W.done())
    return m2


def main():
    write = "--write" in sys.argv
    T = json.loads(TOWN.read_text(encoding="utf-8"))
    g, K = whole()
    new = find(T, K)
    for kind in ("dead end", "roundabout", "corner", "gap"):
        L = [q for q in new if q["kind"] == kind]
        print(f"{len(L):4} {kind}s, {sum(length(q['line']) for q in L):5.0f} metres;", {f"off the edge by up to {v} m": sum(q["off"] <= v for q in L) for v in (.15, .3, .5, .9, 2)})
    old = [dict(line=p, side=s) for s, p in kerbs.unpacked(T.get("kerbLine", ""))]
    T["kerbLine"] = packed([*old, *new])
    k = kerbs.Kerbs(T, ALL)
    print(len(k.lines), "in all;", len(T["kerbLine"]), "characters;", len(k.ends) - len(k.used), "ends still loose")
    m2 = [trim(g, q) for q in new]
    print("ground trimmed at", sum(m > 0 for m in m2), "of them:", round(sum(m2)), "square metres,", len(g.new), "blocks")
    m2 = islands(g)
    print("round the islands:", len(m2), "of them,", round(sum(m2)), "square metres;", len(g.new), "blocks in all")
    if write:
        TOWN.write_text(json.dumps(T, separators=(",", ":")), encoding="utf-8")
        print(g.save())
    return new


if __name__ == "__main__":
    main()
