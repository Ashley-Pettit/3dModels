#!/usr/bin/env python3
"""Moorooka's buildings that stand on the footpath, or right up against the kerb or out over it: their fronts cut back to where a front wall could be.

    python3 tools/moorooka/set_back.py            # which, and how far
    python3 tools/moorooka/set_back.py --write    # changes them in town.json, and their lines in MOO_STYLE (then join_paths.py, for the footpaths that stopped at them, and versions.py). Needs shapely

The outlines came off a map drawn from above, a metre or three out in places, and the streets from another. So a front wall could be in the middle of the footpath, or its roof out over the road. Thirty-odd were moved off the
asphalt by hand (`shift` in MOO_STYLE, app.html and beta/app.html). This does the rest: a building's front should be clear of the back of the footpath, by BEHIND, or BARE metres from the kerb where there isn't one.

It takes the front off, along the line of the street, and leaves the rest where it is: so nothing runs into the house behind, the fence beside it or what's in the yard. Where that would leave too little, the whole building goes back
instead if there's room for it. Each keeps its place in the list, which is how the model picks its looks. A flower bed along the front goes back with it (yards.bin).

MOO_STYLE goes by where a building's middle is, so its lines follow the ones that change; one that only moved a building goes, as the list has it where it stands now. Not the ones that are left out of the game, or have a
shopfront or a sign of their own (OWN): what's on them would have to move too.
"""
import base64
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree
from shapely import affinity
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

import driveways as D
import kerb_drops
from ground_patch import CONC, START
from join_paths import whole

HERE = Path(__file__).resolve().parent
BEHIND, BARE, LEAST = .5, 2., .25                # metres: behind the footpath, from a kerb with no footpath, and what's too little to bother with
KEEP, DEEP = .6, 4.                               # how much of a building should be left, and how deep
NEAR = 6.                                         # how far behind a kerb to look
# their places in the list. Found by looking level at each wall for anything of the town's own on it, then from the street: OzCar and the other yards on Ipswich Road, the shops on Colebrook Avenue, Beaudesert Road, Cracknell
# Road, Fegen Drive and Brooke Street, and the like
OWN = {1, 68, 135, 795, 2455, 2585, 2641, 5055, 6272, 6853, 7184, 8142, 8143, 8149, 8179, 8479}
# two old bus shelters with tiled roofs, on Beaudesert Road by the park and on Ipswich Road by the Liberty: they do stand across the footpath (Google's satellite picture, 26 December 2026)
OWN |= {2269, 3861}


def buildings(T):
    """[(where it is in the list, its outline)]"""
    B, out, i = np.frombuffer(base64.b64decode(T["buildings"]), "<i2"), [], 0
    while i < len(B):
        n = int(B[i])
        out.append((i, B[i + 7:i + 7 + 2 * n].reshape(-1, 2) / 10))
        i += 7 + 2 * n
    return B, out


class Kerbs:
    """every kerb the model lays, a place every quarter of a metre: which way is off the road, and where the footpath is behind it"""

    def __init__(self, K):
        lines = np.array(json.loads(subprocess.run(["node", str(HERE / "kerb_lines.mjs")], check=True, capture_output=True, text=True).stdout))
        X, N, C, S = [], [], [], []
        for q in kerb_drops.joined(lines):
            l = np.hypot(q[:, 2] - q[:, 0], q[:, 3] - q[:, 1])
            to = np.r_[0, np.cumsum(l)]
            if to[-1] < 1:
                continue
            s = np.arange(.125, to[-1], .25)
            i = np.clip(np.searchsorted(to, s, "right") - 1, 0, len(q) - 1)
            t = ((s - to[i]) / np.maximum(l[i], 1e-9))[:, None]
            f, b = (q[i, k:k + 2] + (q[i, k + 2:k + 4] - q[i, k:k + 2]) * t for k in (0, 4))
            X.append(f)
            N.append((b - f) / np.maximum(np.hypot(*(b - f).T), 1e-9)[:, None])
            C.append(np.full(len(s), len(C)))
            S.append(s)
        self.X, self.N, self.C, self.S = np.vstack(X), np.vstack(N), np.concatenate(C), np.concatenate(S)
        self.first, self.tree = np.searchsorted(self.C, np.arange(self.C[-1] + 2)), cKDTree(self.X)
        out = np.arange(.3, 8, .1)
        P = self.X[:, None] + self.N[:, None] * out[None, :, None]
        c, r = (np.clip(((P[..., k] - START[k]) / (D.PX, D.PZ)[k]).astype(int), 0, len(K) - 1) for k in (0, 1))
        on = K[r, c] == CONC
        self.back = np.full(len(self.X), np.nan)                                  # (the back edge of the footpath: a strip of concrete 0.7 to 2.4 m wide)
        for k in np.flatnonzero(on.any(1)):
            e = np.diff(np.r_[0, on[k].astype(np.int8), 0])
            self.back[k] = next((out[a] + (b - a - .5) * .1 for a, b in zip(np.flatnonzero(e == 1), np.flatnonzero(e == -1)) if 7 <= b - a <= 24 and out[a] < 6), np.nan)
        # (a kerb across the road can be the nearest to what's out over it: how far that is off the street itself is what counts)
        P, W = [], []
        for r in D.T["roads"]:
            if r[0] <= 3 and not r[2] & 1:
                p = np.array(r[5], float).reshape(-1, 2) / 10
                for a, b in zip(p[:-1], p[1:]):
                    n = max(1, int(np.hypot(*(b - a)) / .5))
                    P.append(a + (b - a) * np.linspace(0, 1, n + 1)[:, None])
                    W.append(np.full(n + 1, r[3] / 20))
        self.street, self.half = cKDTree(np.vstack(P)), np.concatenate(W)

    def behind(self, p):
        """how far each place is behind the nearest kerb (below 0, out over the road), and that kerb's place"""
        d, j = self.tree.query(p, distance_upper_bound=12)
        ok = np.isfinite(d)
        j = np.where(ok, j, 0)
        d = np.where(ok, np.where(((p - self.X[j]) * self.N[j]).sum(1) >= 0, d, -d), 99.)
        out = d < 0
        if out.any():
            r, k = self.street.query(p[out], k=30)
            d[out] = np.maximum(d[out], (r - self.half[k]).min(1))
        return d, np.where(ok, j, -1)

    def path(self, c, a, b):
        """how far behind kerb c the back of the footpath is, beside a stretch of it: None if there isn't one"""
        u, v = self.first[c], self.first[c + 1]
        s = self.S[u:v]
        q = self.back[u:v][((s > a - 25) & (s < a - 1)) | ((s > b + 1) & (s < b + 25))]
        return float(np.median(q[np.isfinite(q)])) if len(q) >= 30 and np.isfinite(q).mean() >= .45 else None

    def wants(self, q):
        """how much further back an outline should be from each kerb it's near, the most first: [(metres, which way, a place on the line it should be behind, the footpath's back edge or None, how far it is now)]"""
        p = np.vstack([a + (b - a) * np.linspace(0, 1, max(2, int(np.hypot(*(b - a)) / .4) + 1))[:, None] for a, b in zip(q, np.roll(q, -1, 0))])
        d, j = self.behind(p)
        near, out = (d < NEAR) & (j >= 0), []
        for c in np.unique(self.C[j[near]]):
            k = np.flatnonzero(near)[self.C[j[near]] == c]
            s = self.S[j[k]]
            back, k = self.path(c, s.min(), s.max()), k[d[k].argmin()]
            want = BARE if back is None else back + BEHIND
            out.append((want - d[k], self.N[j[k]], self.X[j[k]] + self.N[j[k]] * want, back, float(d[k])))
        return sorted(out, key=lambda w: -w[0])


def rows(p):
    return np.array(p.exterior.coords)[:-1]


def cut(k, P):
    """an outline without what's in front of the line it should be behind, street by street"""
    for _ in range(8):
        w = next(iter(k.wants(rows(P))), None)
        if not w or w[0] <= .06:
            break
        n, X = w[1], w[2]
        t = np.array([-n[1], n[0]])
        P = P.intersection(Polygon([X - t * 400, X + t * 400, X + t * 400 + n * 400, X - t * 400 + n * 400]))
        P = max(getattr(P, "geoms", [P]), key=lambda g: g.area)
        if P.is_empty or P.geom_type != "Polygon":
            return None
    return P.simplify(.12)


def depth(P):
    r = rows(P.minimum_rotated_rectangle)
    return min(np.hypot(*(r[1] - r[0])), np.hypot(*(r[2] - r[1])))


def beds(shape, new):
    """yards.bin with each flower bed that was along a front as far from where it is now: (the whole file, how many moved)"""
    Y, n = np.frombuffer((D.TOWN / "yards.bin").read_bytes(), "<i2").reshape(-1, 6).copy(), 0
    for i in np.flatnonzero(Y[:, 0] == 12):
        p = Point(Y[i, 1] / 10, Y[i, 2] / 10)
        near = min(new, key=lambda k: shape[k].distance(p))
        was, now = shape[near].distance(p), new[near]["shape"].distance(p)
        if was < 1.4 and now - was > .5:
            a = new[near]["shape"].exterior
            to = a.interpolate(a.project(p))
            f = (now - max(was, .5)) / now
            Y[i, 1:3] = round(Y[i, 1] + (to.x - p.x) * f * 10), round(Y[i, 2] + (to.y - p.y) * f * 10)
            n += 1
    return Y, n


def main():
    T = json.loads((D.TOWN / "town.json").read_text(encoding="utf-8"))
    B, L = buildings(T)
    now = json.loads(subprocess.run(["node", str(HERE / "buildings.mjs")], check=True, capture_output=True, text=True).stdout)
    k = Kerbs(whole()[1])
    shape = [Polygon(q + (np.array(s[1]) if s[1] else 0)).buffer(0) if not s[0] else Polygon() for (_, q), s in zip(L, now)]
    ints = lambda name, n: np.frombuffer(base64.b64decode(T[name]), "<i2").reshape(-1, n)
    walls, fences = STRtree(shape), [LineString([f[:2] / 10, f[2:] / 10]) for f in ints("fences", 4)]
    lines, cars, trees = STRtree(fences), cKDTree(ints("cars", 4)[:, :2] / 4), cKDTree(ints("trees", 3)[:, :2] / 4)

    def room(n, P):
        """whether there's nothing where a building would go, that it isn't in already"""
        was = shape[n]
        if any(shape[j].intersection(P).area > shape[j].intersection(was).area + .3 for j in walls.query(P) if j != n) or sum(fences[j].intersection(P).length for j in lines.query(P)) > sum(fences[j].intersection(was).length for j in lines.query(was)) + .5:
            return False
        c, more = np.array(P.centroid.coords[0]), P.difference(was)
        r = max(np.hypot(*(rows(P) - c).T))
        return not any(more.distance(Point(t.data[j])) < by for t, by in ((cars, 1.2), (trees, .5)) for j in t.query_ball_point(c, r + 2))

    new, left = {}, []
    for n, ((i, q), s) in enumerate(zip(L, now)):
        P = shape[n]
        if s[0] or n in OWN or P.is_empty or P.geom_type != "Polygon":
            continue
        w = next(iter(k.wants(rows(P))), None)
        if not w or w[0] <= LEAST:
            continue
        what = dict(n=n, need=round(w[0], 2), was=round(w[4], 2), path=w[3] and round(w[3], 2), at=[round(float(v), 1) for v in P.centroid.coords[0]], area=round(P.area))
        C = cut(k, P)
        if C is None or C.area < KEEP * P.area or depth(C) < min(DEEP, depth(P) - .3):
            M = P
            for _ in range(5):
                v = next(iter(k.wants(rows(M))), None)
                if not v or v[0] <= .06:
                    break
                M = affinity.translate(M, *(v[1] * v[0]))
            if room(n, M) and next(iter(k.wants(rows(M))), (0,))[0] <= .2:
                new[n] = dict(what, how="moved", shape=M, by=round(float(np.hypot(*(np.array(M.centroid.coords[0]) - P.centroid.coords[0]))), 2))
            else:
                left.append(dict(what, left=round(C.area) if C is not None else 0))
            continue
        new[n] = dict(what, how="cut", shape=C, by=round(P.area - C.area, 1))
    for how in ("cut", "moved"):
        G = [v for v in new.values() if v["how"] == how]
        print(len(G), how + ";", {f"by over {m} m": sum(v["need"] > m for v in G) for m in (.25, 1, 2, 3, 4)}, "|", sum(v["was"] < 0 for v in G), "were out over the kerb,", sum(v["path"] is not None for v in G), "have a footpath in front")
    print(len(left), "left as they are:", [(v["n"], v["need"], v["area"], v["left"], v["at"]) for v in left])
    # a building the survey has twice, one after the other: the first is left out, and stays the same as the second
    twice = {n - 1 for n in new if now[n - 1][0] and abs(L[n - 1][1].mean(0) - L[n][1].mean(0)).max() < .3}
    new.update({n: new[n + 1] for n in twice})
    out, moved = [], []
    for n, (i, q) in enumerate(L):
        if n not in new:
            out.append(B[i:i + 7 + 2 * int(B[i])])
            continue
        p = np.round(rows(new[n]["shape"]) * 10).astype(int)
        p = p[np.any(p != np.roll(p, 1, 0), 1)]
        turn = lambda a: np.sign(np.dot(a[:, 0], np.roll(a[:, 1], -1)) - np.dot(a[:, 1], np.roll(a[:, 0], -1)))
        p = p[::-1] if turn(p) != turn(q) else p
        out.append(np.r_[len(p), B[i + 1:i + 7], p.ravel()].astype("<i2"))
        if now[n][2] and n not in twice:
            moved.append((q.mean(0), (p / 10).mean(0)))
        if n in twice:
            print("TWICE in town3d/moorooka-tidy.mjs:", q.mean(0).round(4).tolist(), "is now", (p / 10).mean(0).round(4).tolist())
    for page in ("app.html", "beta/app.html"):
        f = HERE.parents[1] / page
        text = f.read_text(encoding="utf-8").split("\n")
        a = next(i for i, l in enumerate(text) if "const MOO_STYLE = [" in l)
        b = next(i for i in range(a, len(text)) if text[i] == "  ];")
        gone = again = 0
        for i in range(b, a, -1):
            for m in reversed(list(re.finditer(r"\{ at: \[(-?[\d.]+), (-?[\d.]+)\]", text[i]))):
                to = next((t for w, t in moved if abs(w - [float(m[1]), float(m[2])]).max() < .6), None)
                if to is None:
                    continue
                if re.fullmatch(r"\s*\{ at: \[[-\d., ]+\], shift: \[[-\d., ]+\] \},(\s*//.*)?", text[i]):
                    del text[i]
                    gone += 1
                    break
                rest = re.sub(r", shift: \[[-\d., ]+\]", "", text[i][m.end():], count=1) if re.match(r"[^{}]*, shift: ", text[i][m.end():]) else text[i][m.end():]
                text[i] = text[i][:m.start()] + f"{{ at: [{to[0]:.2f}, {to[1]:.2f}]" + rest
                again += 1
        print(page, "MOO_STYLE:", gone, "lines that only moved one come out,", again, "follow theirs")
        if "--write" in sys.argv:
            f.write_text("\n".join(text), encoding="utf-8")
    Y, n = beds(shape, new) if new else (None, 0)
    print(n, "flower beds go back with their fronts")
    if "--write" in sys.argv:
        if n:
            (D.TOWN / "yards.bin").write_bytes(Y.astype("<i2").tobytes())
        T["buildings"] = base64.b64encode(np.concatenate(out).astype("<i2").tobytes()).decode()
        (D.TOWN / "town.json").write_text(json.dumps(T, separators=(",", ":")), encoding="utf-8")
    return new, left


if __name__ == "__main__":
    main()
