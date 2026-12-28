"""The kerbs the model draws, worked out here as it does (moorooka-model.js, x1 and anJoin), so the ground and the paint can be cut to them: each street's own, stopping where it comes to another, then round the corner to the next one.

A corner is 5 m, or tighter where a kerb stops closer to it than that, so it can't be had from the streets' lines alone; or it's as town.json's kerbRound has it (round_corners.py). One place in kerbOff anywhere along a corner and
the model leaves the whole corner out. What's left bare after that has its line in kerbLine (bare_kerbs.py). kerb_lines.mjs beside this lays them with the model's own code, and is the one to check against: this is for trying things, and says why a corner has none."""
import base64
from collections import defaultdict

import numpy as np

EA, NEAR = .22, 14.


def unpacked(b64):
    """town.json's kerbLine: [(which side of it is the verge, its places)]. Int16 numbers: how many places, the side, the first in decimetres, then the way from each to the next in centimetres"""
    v, i, out = np.frombuffer(base64.b64decode(b64), "<i2").astype(int), 0, []
    while i < len(v):
        n = v[i]
        out.append((int(v[i + 1]), np.cumsum(np.vstack([v[i + 2:i + 4] * 10, v[i + 4:i + 2 + 2 * n].reshape(-1, 2)]), 0) / 100))
        i += 2 + 2 * n
    return out


class Kerbs:
    def __init__(self, T, box):
        """T: town.json. box: [x0, z0, x1, z1], the part to work out: streets with a point in it, and what's within 40 m of it"""
        x0, z0, x1, z1 = box
        self.off = set(map(tuple, np.frombuffer(base64.b64decode(T["kerbOff"]), "<i2").reshape(-1, 2).tolist()))
        self.rounds = np.frombuffer(base64.b64decode(T.get("kerbRound", "")), "<i2").reshape(-1, 6) / 10
        self.tip = np.repeat(self.rounds[:, :2], 2, 0)             # (each corner twice, once for each kerb: where they'd cross, where this one starts to turn, how far that is and the way from there)
        self.start = self.rounds[:, 2:].reshape(-1, 2)
        self.far = np.hypot(*(self.tip - self.start).T)
        self.way = (self.tip - self.start) / np.maximum(self.far, 1e-9)[:, None]
        self.paths, seg = [], []
        for i, r in enumerate(T["roads"]):
            p = np.array(r[5], float).reshape(-1, 2) / 10
            if r[0] > 3 or len(p) < 2 or (p.max(0) < [x0 - 40, z0 - 40]).any() or (p.min(0) > [x1 + 40, z1 + 40]).any():
                continue
            q = [p[0]]
            for a, b in zip(p[:-1], p[1:]):
                n = max(1, int(np.ceil(np.hypot(*(b - a)) / 6)))
                q += [a + (b - a) * k / n for k in range(1, n + 1)]
            q = np.array(q)
            self.paths.append((i, r[2], r[3] / 10, r[4], q))
            seg += [(*a, *b, r[3] / 20, r[4]) for a, b in zip(q[:-1], q[1:])]
        self.seg = np.array(seg, float)
        self.grid = defaultdict(list)
        for k, (ax, az, bx, bz, *_) in enumerate(seg):
            for i in range(int(min(ax, bx) // 20), int(max(ax, bx) // 20) + 1):
                for j in range(int(min(az, bz) // 20), int(max(az, bz) // 20) + 1):
                    self.grid[i, j].append(k)
        self.ends, self.runs = [], []
        for path in self.paths:
            self._street(*path)
        self.used = set()
        self.corners = self._join()
        self.lines = [self._line(s, p) for s, p in unpacked(T.get("kerbLine", ""))]

    def _far(self, x, z):
        """how far each street near a place is from it: (metres, half its width, its name)"""
        k = sorted({k for i in (-1, 0, 1) for j in (-1, 0, 1) for k in self.grid.get((int(x // 20) + i, int(z // 20) + j), ())})
        s = self.seg[k]
        if not len(s):
            return s[:, 0], s[:, 4], s[:, 5]
        d = s[:, 2:4] - s[:, :2]
        t = np.clip(((x - s[:, 0]) * d[:, 0] + (z - s[:, 1]) * d[:, 1]) / np.maximum((d ** 2).sum(1), 1e-9), 0, 1)
        r = np.hypot(x - s[:, 0] - d[:, 0] * t, z - s[:, 1] - d[:, 1] * t)
        return r, s[:, 4], s[:, 5]

    def clear(self, x, z, by=.02):
        r, w, _ = self._far(x, z)
        return not ((r <= NEAR) & (r < w + by)).any()

    def bad(self, x, z):
        return (int(np.floor(x)), int(np.floor(z))) in self.off

    def _stopped(self, p, d):
        """whether a kerb going the way d has come to where one of kerbRound's corners starts to turn"""
        if not len(self.rounds):
            return False
        v = self.tip - p
        s, w = (v * self.way).sum(1), self.way
        return bool(((s > -.3) & (s < self.far - .05) & (abs(v[:, 0] * w[:, 1] - v[:, 1] * w[:, 0]) < .6) & (abs(w @ d) > .9)).any())

    def _street(self, i, flags, width, name, p):
        if flags & 3:                                              # bridges and roundabouts have their own
            return
        n, half = len(p), width / 2
        unit = lambda a, b: (p[b] - p[a]) / (np.hypot(*(p[b] - p[a])) or 1)

        def median(x, z):
            r, w, nm = self._far(x, z)
            return ((r <= 8) & (nm == name) & (r < w + .6)).any()
        for side in (-1, 1):
            K = []
            for g in range(n):
                d = unit(max(g - 1, 0), min(g + 1, n - 1))
                out = np.array([-d[1], d[0]]) * side
                at = lambda v: p[g] + out * (half + v)
                ok = self.clear(*at(EA / 2)) and not self.bad(*at(0)) and not self._stopped(at(0), d) and not (flags & 4 and name >= 0 and any(median(*at(EA + v)) for v in (1.4, 3.2, 5.5, 8)))
                K.append((ok, at(0), out))
            for g in range(n):
                if not K[g][0]:
                    continue
                before, after = g > 0 and K[g - 1][0], g < n - 1 and K[g + 1][0]
                if after:
                    self.runs.append((i, side, K[g][1], K[g + 1][1], K[g][2]))
                if not before and not after:
                    continue
                if not before:
                    self.ends.append((K[g][1], unit(g, g - 1) if g > 0 else unit(1, 0), K[g][2], i, side))
                if not after:
                    self.ends.append((K[g][1], unit(g, g + 1) if g < n - 1 else unit(n - 2, n - 1), K[g][2], i, side))

    def meet(self, least=.3):
        """the ends of kerbs that would meet round a corner, nearest first: [(how far they are from it together, one end, the other, how far each is)]"""
        E, C = self.ends, []
        P = np.array([e[0] for e in E])
        for a, A in enumerate(E):
            for b in np.nonzero(np.hypot(*(P - A[0]).T) <= 30)[0]:
                if b <= a:
                    continue
                B, D = E[b], E[b][0] - A[0]
                cr = A[1][0] * B[1][1] - A[1][1] * B[1][0]
                if abs(cr) < .42:
                    continue
                ta, tb = (D[0] * B[1][1] - D[1] * B[1][0]) / cr, (D[0] * A[1][1] - D[1] * A[1][0]) / cr
                if min(ta, tb) < least or max(ta, tb) > 16 or -A[2] @ B[1] < .25 or -B[2] @ A[1] < .25:
                    continue
                C.append((ta + tb, a, b, ta, tb))
        return sorted(C, key=lambda c: c[0])

    def _join(self):
        E, C = self.ends, self.meet()
        used, out, self.failed = self.used, [], []
        P = np.array([e[0] for e in E]).reshape(-1, 2)
        D = np.array([e[1] for e in E]).reshape(-1, 2)
        for k in range(len(self.rounds)):                          # kerbRound's own first
            got = []
            for j in (2 * k, 2 * k + 1):
                v, w = self.start[j] - P, self.way[j]
                s = v @ w
                ok = (s >= -.1) & (s <= 7) & (abs(v[:, 0] * w[1] - v[:, 1] * w[0]) <= .5) & (D @ w >= .95) & np.array([e not in used for e in range(len(E))])
                got.append(int(np.where(ok, s, 99).argmin()) if ok.any() else None)
                used |= {got[-1]} - {None}
            tip, s1, s2 = self.tip[2 * k], self.start[2 * k], self.start[2 * k + 1]
            u = np.linspace(0, 1, 9)[:, None]
            line = np.vstack([*([P[got[0]]] if got[0] is not None else []), (1 - u) ** 2 * s1 + 2 * (1 - u) * u * tip + u * u * s2, *([P[got[1]]] if got[1] is not None else [])])
            out.append(dict(line=line, tip=tip, streets=tuple(E[g][3] if g is not None else -1 for g in got), out=0, listed=k))
        for _, a, b, ta, tb in C:
            if a in used or b in used:
                continue
            A, B = E[a], E[b]
            tip = A[0] + A[1] * ta
            c = A[1] @ B[1]
            tl = min(14., 5 / np.sqrt(max(1e-4, (1 - c) / (1 + c))))
            s1, s2 = tip - A[1] * min(ta, tl), tip - B[1] * min(tb, tl)
            turn = np.sign(A[2][0] * -A[1][1] + A[2][1] * A[1][0]) or 1
            if (B[2][0] * B[1][1] - B[2][1] * B[1][0]) * turn < .5:
                continue
            Q = [(A[0], A[1])]
            if ta > tl + .05:
                m = int(np.ceil((ta - tl) / 2))
                Q += [(A[0] + (s1 - A[0]) * j / m, A[1]) for j in range(1, m + 1)]
            for j in range(1, 9):
                u, v = j / 8, 1 - j / 8
                t = 2 * v * (tip - s1) + 2 * u * (s2 - tip)
                Q.append((v * v * s1 + 2 * v * u * tip + u * u * s2, t / (np.hypot(*t) or 1)))
            if tb > tl + .05:
                m = int(np.ceil((tb - tl) / 2))
                Q += [(s2 + (B[0] - s2) * j / m, -B[1]) for j in range(1, m + 1)]
            crossed = [q for (o, _), (q, t) in zip(Q[:-1], Q[1:]) if not self.clear(*((o + q) / 2 + np.array([-t[1], t[0]]) * turn * EA / 2))]
            left = [q for q, _ in Q if self.bad(*q)]
            line = np.array([q for q, _ in Q])
            if crossed or left:
                self.failed.append(dict(line=line, tip=tip, streets=(A[3], B[3]), crossed=crossed, left=left))
                continue
            used |= {a, b}
            out.append(dict(line=line, tip=tip, streets=(A[3], B[3]), out=turn))
        return out

    def _line(self, side, p):
        """one of kerbLine's, from the end of a street's kerb to the end of another where it has them"""
        ends, p = [], p.copy()
        for at, on in ((0, 1), (-1, -2)):
            d = (p[on] - p[at]) / (np.hypot(*(p[on] - p[at])) or 1)
            near = sorted((float(np.hypot(*(e[0] - p[at]))), k) for k, e in enumerate(self.ends) if k not in self.used and abs(e[0] - p[at]).max() <= .5 and e[1] @ d >= .3)
            if near and near[0][0] <= .5:
                self.used.add(near[0][1])
                p[at] = self.ends[near[0][1]][0]
                ends.append(near[0][1])
        return dict(line=p, side=side, ends=ends)


def packed(cells):
    return base64.b64encode(np.array(sorted(cells), "<i2").tobytes()).decode()


def cell(p):
    return int(np.floor(p[0])), int(np.floor(p[1]))


def stops(T, box, wants):
    """Places to add to kerbOff so the model rounds a corner it otherwise wouldn't. Where two kerbs run right up to each other, it leaves them with a square gap; one of them stopped a step short (6 m at most) gives it room for its round corner.
    wants: [(where the two kerbs would cross, the side street's number, the road's numbers)]. Gives back the places, and the corners that still have none"""
    off = Kerbs(T, box).off
    add, still = set(), []

    def look(more):
        k = Kerbs(dict(T, kerbOff=packed(off | add | more)), box)
        return k, {n for n, (tip, i, ours) in enumerate(wants) for c in k.corners if i in c["streets"] and set(c["streets"]) & ours and np.hypot(*(c["tip"] - tip)) < 3}

    k, have = look(set())
    for n, (tip, i, ours) in enumerate(wants):
        if n in have:
            continue
        near = lambda some: [cell(e[0]) for e in sorted((e for e in k.ends if e[3] in some and np.hypot(*(e[0] - tip)) < 9 and (tip - e[0]) @ e[1] > -1.5), key=lambda e: np.hypot(*(e[0] - tip)))[:1]]
        a, b = near({i}), near(ours)
        for more in ({*a}, {*b}, {*a, *b}):
            k2, now = look(more)
            if more and n in now and have <= now:
                add |= more
                k, have = k2, now
                break
        else:
            still.append(n)
    return add, still
