#!/usr/bin/env python3
"""Where Inverloch's people walk (townWalkers in app.html): along the footpaths as they are now, as lines.

Ash, 23 December 2026: "In Inverloch now the footpaths have been updated, update how the pedestrians walk". They kept to lines 2.2 m out from the
old shopfronts, back and forth, which by then ran through parking bays and a building, while the new footpaths had nobody on them.

Round the town centre the lines come from the town itself: tools/walkers/inverloch_surfaces.js reads what's on top at every 0.4 m, and what stands in the
way, out of the running page. The middle of whatever is footpath, clear of the kerb, walls, planters and posts, is where people go. Everywhere else
they follow the mapped footpaths (town.json), cut wherever one crosses a street, so nobody steps out onto a road.

    (cd /tmp/site && python3 -m http.server 8765 --bind 127.0.0.1) &      # the built site, as for tools/flicker/check.js
    node tools/walkers/inverloch_surfaces.js > /tmp/surfaces.json
    pip install numpy scipy scikit-image
    python3 tools/walkers/inverloch_walks.py /tmp/surfaces.json             # writes town3d/inverloch-walks.json

    node tools/walkers/arcade_line.mjs                                      # then the one through the arcade, which is under a roof
    node tools/walkers/inverloch_steps.js                                   # then how high the paving stands along them all
    python3 tools/walkers/own_paths.py                                      # then the footpaths we've laid ourselves, in place of the map's
    node tools/walkers/inverloch_blocked.js                                 # and, on a new build, anything still in people's way

Run them again after changing a footpath, a shopfront or a street, and raise its ?v= in app.html.
"""
import base64
import json
import math
import sys
from pathlib import Path

import numpy as np
from scipy import ndimage as nd
from skimage.morphology import skeletonize

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "town3d/inverloch-walks.json"
KERB, WALL = 0.7, 0.55          # metres kept from the footpath's edge, and from anything standing on it
SPUR, LEAST = 5.0, 14.0         # a side branch shorter than this goes; so does a walk joined to nothing shorter than this


def centre(d):
    """The town centre's walks: lines of [x, z], from the surfaces."""
    W, H, X0, Z0, ST = d["W"], d["H"], d["X0"], d["Z0"], d["ST"]
    get = lambda k, *s: np.frombuffer(base64.b64decode(d[k]), np.uint8).reshape(H, W, *s)  # noqa: E731
    rgb, kind, block = get("rgb", 3).astype(int), get("kind"), get("block") > 0
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    # concrete and pavers: light, and warm or grey. Not asphalt (dark), paint and kerb tops (nearly white), courts (blue) or grass
    pave = (kind == 2) & (r > 135) & (r < 228) & (g > 105) & (b > 85) & (r >= b - 4) & (r - b < 75)
    brick = (kind == 2) & (r > 140) & (r < 200) & (g > 70) & (g < 125) & (b < 110)     # the red-brick bands along the shops' footpaths
    walk = pave | (brick & nd.binary_dilation(pave, iterations=5))
    walk = nd.binary_closing(walk, iterations=2) & ~((r < 100) & (kind == 2))
    clear = (nd.distance_transform_edt(walk) * ST > KERB) & (nd.distance_transform_edt(~block) * ST > WALL)
    clear &= ~nd.binary_fill_holes(d["_roofs"])
    lab, n = nd.label(clear, np.ones((3, 3)))
    size = nd.sum(clear, lab, range(1, n + 1))
    clear = np.isin(lab, [i + 1 for i, s in enumerate(size) if s > 40])
    return trace(skeletonize(clear)), (X0, Z0, ST, W, H), clear


def trace(sk):
    """A skeleton as lines between its ends and junctions, short side branches taken off."""
    pts = {(int(i), int(j)) for j, i in zip(*np.nonzero(sk))}
    near = lambda p: [(p[0] + a, p[1] + c) for a in (-1, 0, 1) for c in (-1, 0, 1) if (a or c) and (p[0] + a, p[1] + c) in pts]  # noqa: E731
    for _ in range(3):
        node = {p for p in pts if len(near(p)) != 2}
        lines, seen = [], set()
        for a in node:
            for q in near(a):
                if (a, q) in seen:
                    continue
                run, prev, cur = [a, q], a, q
                seen.add((a, q))
                while cur not in node:
                    nx = [p for p in near(cur) if p != prev and p not in run[-3:]]
                    if not nx:
                        break
                    prev, cur = cur, nx[0]
                    run.append(cur)
                seen.add((run[-1], run[-2]))
                lines.append(run)
        short = [r for r in lines if len(r) * 0.45 < SPUR and (len(near(r[0])) == 1) != (len(near(r[-1])) == 1)]
        if not short:
            break
        for r in short:
            pts -= set(r[:-1] if len(near(r[0])) == 1 else r[1:])
    return lines


def simplify(p, tol):
    if len(p) < 3:
        return p
    (ax, az), (bx, bz) = p[0], p[-1]
    L = math.hypot(bx - ax, bz - az)
    off = [abs((bx - ax) * (z - az) - (bz - az) * (x - ax)) / L if L > 1e-6 else math.hypot(x - ax, z - az) for x, z in p]
    k = max(range(len(p)), key=off.__getitem__)
    return [p[0], p[-1]] if off[k] < tol else simplify(p[:k + 1], tol)[:-1] + simplify(p[k:], tol)


def smooth(p, n=4):
    q = np.array(p, float)
    for _ in range(n):
        q[1:-1] = (q[:-2] + 2 * q[1:-1] + q[2:]) / 4
    return [tuple(v) for v in q]


def length(p):
    return sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(p, p[1:]))


def mapped(box):
    """The rest of town: town.json's footpaths outside the box, cut at every street."""
    town = json.loads((ROOT / "town3d/town.json").read_text())
    pts = lambda r: [(r[5][i] / 10, r[5][i + 1] / 10) for i in range(0, len(r[5]), 2)]  # noqa: E731
    grid = {}
    for r in town["roads"]:
        if r[0] > 3:
            continue
        p, hw = pts(r), r[3] / 20 + 0.6
        for (ax, az), (bx, bz) in zip(p, p[1:]):
            for gx in range(int((min(ax, bx) - hw) // 40), int((max(ax, bx) + hw) // 40) + 1):
                for gz in range(int((min(az, bz) - hw) // 40), int((max(az, bz) + hw) // 40) + 1):
                    grid.setdefault((gx, gz), []).append((ax, az, bx, bz, hw))

    def street(x, z):
        for ax, az, bx, bz, hw in grid.get((int(x // 40), int(z // 40)), ()):
            dx, dz = bx - ax, bz - az
            t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz or 1)))
            if math.hypot(x - ax - dx * t, z - az - dz * t) < hw:
                return True
        return False

    piers = [q for q in town.get("piers", [])]
    x0, z0, x1, z1 = box
    out = []
    for r in town["roads"]:
        if r[0] < 6:
            continue
        run, p = [], pts(r)
        for i, ((ax, az), (bx, bz)) in enumerate(zip(p, p[1:])):
            n = max(1, round(math.hypot(bx - ax, bz - az) / 1.5))
            for k in range(0 if i == 0 else 1, n + 1):
                x, z = ax + (bx - ax) * k / n, az + (bz - az) * k / n
                if street(x, z) or (x0 < x < x1 and z0 < z < z1):
                    if len(run) > 1:
                        out.append(run)
                    run = []
                else:
                    run.append((x, z))
        if len(run) > 1:
            out.append(run)
    return out, piers


def split(lines, reach=2.2):
    """Cut a line where another one's end comes up to it, so the two join."""
    ends = [q for l in lines for q in (l[0], l[-1])]
    grid = {}
    for q in ends:
        grid.setdefault((int(q[0] // 4), int(q[1] // 4)), []).append(q)
    out = []
    for l in lines:
        run = [l[0]]
        for i in range(1, len(l) - 1):
            run.append(l[i])
            x, z = l[i]
            c = (int(x // 4), int(z // 4))
            hit = [math.hypot(q[0] - x, q[1] - z) for a in (-1, 0, 1) for e in (-1, 0, 1) for q in grid.get((c[0] + a, c[1] + e), ()) if q not in (l[0], l[-1])]
            far = lambda q: math.hypot(q[0] - x, q[1] - z) > 3  # noqa: E731
            if hit and min(hit) < reach and far(run[0]) and far(l[-1]):
                out.append(run)
                run = [l[i]]
        run.append(l[-1])
        out.append(run)
    return out


def mend(lines, clear, X0, Z0, ST, reach=4.5):
    """Taking side branches off can leave a gap in a footpath that carries on (across a drive, say). An end with nothing near it is joined to the nearest
    other end it can be walked to in a straight line."""
    H, W = clear.shape
    wide = nd.binary_dilation(clear, iterations=1)
    ends = [(k, l[0] if e == 0 else l[-1]) for k, l in enumerate(lines) for e in (0, 1)]
    gap = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])  # noqa: E731

    def open_way(a, b):
        n = max(2, int(gap(a, b) / 0.2))
        for t in range(n + 1):
            i, j = round((a[0] + (b[0] - a[0]) * t / n - X0) / ST), round((a[1] + (b[1] - a[1]) * t / n - Z0) / ST)
            if not (0 <= i < W and 0 <= j < H and wide[j, i]):
                return False
        return True
    out, done = [], set()
    for n, (k, q) in enumerate(ends):
        if n in done or any(m != n and gap(q, p) < 2.2 for m, (_, p) in enumerate(ends)):
            continue
        for d, m in sorted((gap(q, p), m) for m, (o, p) in enumerate(ends) if o != k):
            if d > reach:
                break
            if open_way(q, ends[m][1]):
                out.append([q, ends[m][1]])
                done |= {n, m}
                break
    return out


def main():
    text = Path(sys.argv[1]).read_text()
    d = json.loads(text[text.index("{"):].strip().split("\n")[0])
    W, H = d["W"], d["H"]
    # inside the buildings (their outlines, from the page): a shop's floor or a roof is no footpath
    d["_roofs"] = np.frombuffer(base64.b64decode(d["inside"]), np.uint8).reshape(H, W) > 0
    skeleton, (X0, Z0, ST, _, _), clear = centre(d)
    M = 3.0
    box = (X0 + M, Z0 + M, X0 + W * ST - M, Z0 + H * ST - M)
    town = [smooth([(X0 + i * ST, Z0 + j * ST) for i, j in r]) for r in skeleton]
    joins = mend(town, clear, X0, Z0, ST)
    print(len(joins), "gaps closed:", *(f"({(a[0] + b[0]) / 2:.0f}, {(a[1] + b[1]) / 2:.0f})" for a, b in joins))
    town += joins
    rest, _ = mapped(box)
    lines = split(town + rest)
    # ends that meet, round one point: within 2.2 m, or 4.5 m at the box's edge, where the two kinds meet
    ends = [(k, e, (l[0] if e == 0 else l[-1])) for k, l in enumerate(lines) for e in (0, 1)]
    at, nodes, given = {}, [], {}  # (given: a spot goes to one point only, however many lines end there, or the ones either side of a join came apart)
    for k, e, q in ends:
        if q in given:
            at[k, e] = given[q]
            continue
        edge = min(abs(q[0] - box[0]), abs(q[0] - box[2]), abs(q[1] - box[1]), abs(q[1] - box[3])) < 6
        best = min(((math.hypot(q[0] - n[0], q[1] - n[1]), i) for i, n in enumerate(nodes)), default=(9e9, 0))
        if best[0] < (4.5 if edge else 2.2):
            at[k, e] = best[1]
        else:
            nodes.append(q)
            at[k, e] = len(nodes) - 1
        given[q] = at[k, e]
    keep = []
    for k, l in enumerate(lines):
        a, b = at[k, 0], at[k, 1]
        l = [nodes[a], *l[1:-1], nodes[b]]
        if a == b and length(l) < 12:
            continue
        keep.append((a, b, simplify(l, 0.12 if k < len(town) else 0.05)))
    # anything joined to nothing and too short to stroll on goes
    par = list(range(len(nodes)))

    def find(i):
        while par[i] != i:
            i = par[i]
        return i
    for a, b, _ in keep:
        par[find(a)] = find(b)
    total = {}
    for a, _, l in keep:
        total[find(a)] = total.get(find(a), 0) + length(l)
    keep = [(a, b, l) for a, b, l in keep if total[find(a)] >= LEAST]
    used = {n: i for i, n in enumerate(sorted({n for a, b, _ in keep for n in (a, b)}))}
    # [node, node, x, z, then steps], in decimetres
    out = []
    for a, b, l in keep:
        q = [(round(x * 10), round(z * 10)) for x, z in l]
        flat = [used[a], used[b], *q[0]]
        for (px, pz), (x, z) in zip(q, q[1:]):
            flat += [x - px, z - pz]
        out.append(flat)
    up = json.loads(OUT.read_text()).get("up", []) if OUT.exists() else []  # (the paving's heights go by where they are, so they still hold: inverloch_steps.js)
    OUT.write_text(json.dumps({"note": "Where Inverloch's people walk, by tools/walkers/inverloch_walks.py. Decimetres.", "box": [round(v, 1) for v in box], "lines": out, "up": up}, separators=(",", ":")))
    print(len(out), "lines,", round(sum(length(l) for _, _, l in keep) / 1000, 1), "km,", OUT.stat().st_size // 1024, "KB;", round(sum(length(l) for l in town)), "m round the centre")


if __name__ == "__main__":
    main()
