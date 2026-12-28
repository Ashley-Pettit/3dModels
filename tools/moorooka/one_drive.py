#!/usr/bin/env python3
"""One driveway for each house along Beaudesert Road that had two (25 December 2026).

47 house fronts there (MOO_LITE in app.html) still drew a driveway of their own, `d`: at the end of the front, or in the middle, where Street View has it (September 2026), from the front
fence in, with a gap in the fence. The ground plan had another in front of most of them, and that was the one with a crossing to the road. So the crossing ran up to a fence, and the way in
had no crossing. tools/ground/fronts_ground.py put that right for the rest of the town on 20 November, but it goes by the names of the houses, and these rows have none.

    python3 tools/moorooka/one_drive.py             # what each house has, and what would be done
    python3 tools/moorooka/one_drive.py --write     # does it: surface/, driveways.json, and the fronts in app.html and beta/app.html. Then, for what stands there:
    python3 tools/moorooka/driveway_things.py --drawn --write      # letterboxes, bins, trees, fences and kerbside cars off the new crossings, as for any other driveway
    python3 tools/moorooka/one_drive.py --cars --write             # the cars that stood on the ones that went (town.json)

Which one stays is fronts_ground.py's rule, and the clean-up's note ("if one goes, it's the painted one: the other's from a photo"):
- Where the plan's was put by a rule, with no photograph, it goes. Its yard is grass again, the footpath goes on across it, and the fence that was opened for it is closed. The one from
  Street View goes out to the kerb, over the footpath, as driveways.py carries one on: 3.1 m wide, half a metre wider each side at the kerb. It's painted under the drawn one as well, up
  to the house (`drawn` in driveways.json).
- In the square round the shops (blocks 4 to 7 each way) the plan was read off the aerial photograph, driveways and all. There the plan's stays, and the front's own gives way: `d` comes
  out of its row and the fence opens where the paving crosses it (`c`).
- Four of the fronts had their gate drawn shut (a depth under 0). It's open now, as fronts_ground.py left every other: a crossing that runs up to a fence was what looked wrong.
- A car that was parked on the one that went parks on the other. If there isn't room, it goes to the nearest free driveway (cars_off_path.py's rule).

Nothing's done where the two are in the same place, or where the whole front is paved out to the kerb. It has been done: run again, it finds every house done.
"""
import json
import math
import re
import sys
from collections import Counter

import numpy as np

import driveways as D
from ground_patch import ASPH, CONC, EARTH, LAWN, Ground, Window, far, kinds
from kerb_drops import LAID

WRITE = "--write" in sys.argv
WIDE, INSIDE = 3.1, (2.2, 5.2)                    # metres: how wide the new crossings are, and how wide a painted driveway is
PAD = [(-440, 765)]                               # (the middle of the front line) what the plan has there is a pad by the house, not a driveway
SLANTED = [(-352, 237)]                           # the plan's starts where the drawn one does, and goes in at a slant
num = r"(-?[\d.]+)"


class Front:
    """a house in MOO_LITE: a metres along its front line from N to S, b metres in from it (under 0: out towards the road)"""

    def __init__(self, row):
        m = re.search(rf"N: \[{num}, {num}\], S: \[{num}, {num}\]", row)
        self.N, S = np.array([float(m[1]), float(m[2])]), np.array([float(m[3]), float(m[4])])
        self.L = float(np.hypot(*(S - self.N)))
        self.u = (S - self.N) / self.L
        self.n = np.array([self.u[1], -self.u[0]])
        self.mid = (self.N + S) / 2
        self.d = [float(v) for v in re.search(rf" d: \[\s*{num},\s*{num},\s*{num}\]", row).groups()]
        self.cuts = json.loads((re.search(r", c: (\[\[.*?\]\])", row) or ["", "[]"])[1])
        self.fence = " f: [" in row

    def at(self, a, b):
        return self.N + np.multiply.outer(np.asarray(a, float), self.u) + np.multiply.outer(np.asarray(b, float), self.n)

    def ab(self, P):
        P = np.asarray(P, float) - self.N
        return P @ self.u, P @ self.n


def rows(text):
    a = text.index("const MOO_LITE = [")
    return [l for l in text[a:text.index("\n  ];", a)].split("\n") if re.search(rf" d: \[\s*{num},\s*{num},\s*{num}\]", l) and "strip: true" not in l]


def plan(g, P):
    """what kind the ground is at places"""
    P = np.asarray(P, float)
    f = (P - [-D.SX / 2, -D.SZ / 2]) / [D.PX, D.PZ] - .5
    j0, i0 = np.floor(f.reshape(-1, 2).min(0)).astype(int) - 1
    j1, i1 = np.floor(f.reshape(-1, 2).max(0)).astype(int) + 3
    img = (g.read(i0, i1, j0, j1).astype(np.float32) - 128) / 80
    x, y = f[..., 0] - j0, f[..., 1] - i0
    i, j = np.floor(y).astype(int), np.floor(x).astype(int)
    p, q = (y - i)[..., None], (x - j)[..., None]
    return kinds((img[i, j] * (1 - q) + img[i, j + 1] * q) * (1 - p) + (img[i + 1, j] * (1 - q) + img[i + 1, j + 1] * q) * p)


def spans(on, step=.1, least=0.):
    e = np.diff(np.r_[0, np.asarray(on, int), 0])
    return [(i * step, j * step) for i, j in zip(np.flatnonzero(e == 1), np.flatnonzero(e == -1)) if (j - i) * step >= least]


def free(h, a):
    """how far in from the front line the first building is, along a strip 2 m wide"""
    B = np.arange(.3, 20, .1)
    for b in B:
        P = h.at([a - 1, a, a + 1], b)
        for i in np.flatnonzero((abs(D.MIDDLES - P[1]) < 40).all(1)):
            if (D.depth(D.HOUSES[i], P[:, 0], P[:, 1]) > 0).any():
                return float(b)
    return 20.


def painted(h, g):
    """the plan's own driveways across the front, [from, to] along it, a metre in"""
    for b in (1., 2.):
        A = np.arange(-2, h.L + 2, .1)
        out = [(s - 2, e - 2) for s, e in spans(np.isin(plan(g, h.at(A, b)), (CONC, ASPH)))]
        got = [(s, e) for s, e in out if INSIDE[0] <= e - s <= INSIDE[1] and 1 < (s + e) / 2 < h.L - 1]
        if got or any(e - s > 7 for s, e in out):
            return got, any(e - s > 7 and s < h.d[1] and e > h.d[0] for s, e in out)
    return [], False


def footpath(h, g, kerb, a0, a1):
    """the footpath in front, either side of a driveway: its edges as two straight lines (b = p a + q) from where it is on one side to where it is on the other, the one nearer the house
    first. None if there isn't one"""
    B, sides = np.arange(-kerb + .4, .6, .05), []
    for A in (a0 - np.arange(1.2, 5, .2), a1 + np.arange(1.2, 5, .2)):
        got = []
        for a in A:
            S = [(s + B[0], e + B[0]) for s, e in spans(plan(g, h.at(a, B)) == CONC, .05) if .8 <= e - s <= 2.4]
            if len(S) == 1:
                got.append((a, *S[0]))
        if len(got) >= 3:
            sides.append(np.median(got[:5], 0))
    if not sides:
        return None
    out = []
    for c in (2, 1):
        p = (sides[1][c] - sides[0][c]) / (sides[1][0] - sides[0][0]) if len(sides) == 2 else 0.
        out.append((float(p), float(sides[0][c] - p * sides[0][0])))
    return out


def take_out(h, g, run, kerb):
    """the plan's own driveway, out of the pictures"""
    a0, a1 = run
    corners = h.at([a0 - 5, a1 + 5, a0 - 5, a1 + 5], [-kerb, -kerb, 20, 20])
    w = Window(g, *corners.min(0), *corners.max(0), room=3)
    A, B = np.zeros(w.K.shape), np.zeros(w.K.shape)
    X, Z = np.meshgrid(w.x - h.N[0], w.z - h.N[1])
    A, B = X * h.u[0] + Z * h.u[1], X * h.n[0] + Z * h.n[1]
    path = footpath(h, g, kerb, a0, a1)
    band = (B <= A * path[0][0] + path[0][1]) & (B >= A * path[1][0] + path[1][1]) if path else np.zeros(w.K.shape, bool)
    near = (A > a0 - 4.2) & (A < a1 + 4.2) & (B > -kerb - .3) & (B < 22)
    paving = (w.K == CONC) & ~band & near
    gone = w.bit(paving, *h.at((a0 + a1) / 2, 1.2))
    if path:
        # the crossing: where the most of it is in line with the drive
        out = path[1][0] * (a0 + a1) / 2 + path[1][1]
        for b in np.arange(out - .4, -kerb + .3, -.3):
            gone |= w.bit(paving, *h.at((a0 + a1) / 2, b), near=.6)
    w.K[band & near & (far(gone) < .4) & (w.K != ASPH)] = CONC
    w.fill(w.seam(gone, .5, .4), (LAWN, EARTH))
    return w.done(), path


def frame(h, a, wide, depth):
    """a driveway as driveways.py has one: where it is, which way it runs, how wide and how long"""
    return dict(o=h.at(a, 0), u=h.u, v=h.n, a=-wide / 2, b=wide / 2, w=wide, body=0., run=depth, slant=0., sides=np.array([[t, -wide / 2, wide / 2] for t in np.arange(0, depth + .1, .1)]))


def square_of(p):
    r0, c0 = (int(np.clip((p[1] + D.SZ / 2) // (D.SZ / 4), 0, 3)) * 4, int(np.clip((p[0] + D.SX / 2) // (D.SX / 4), 0, 3)) * 4)
    if (r0, c0) not in square_of.got:
        square_of.got = {(r0, c0): D.square(r0, c0)}
    return square_of.got[r0, c0]


square_of.got = {}


def aerial(p):
    """is it in the square whose ground was read off the aerial photograph? (PILOT in fronts_ground.py)"""
    return all(4 <= (v + size / 2) // (size / D.G) < 8 for v, size in zip(p, (D.SX, D.SZ)))


def opens(row, h, s):
    """a row that no longer draws its own driveway, its fence open where the plan's crosses it"""
    row = re.sub(rf", d: \[\s*{num},\s*{num},\s*{num}\]", "", row, count=1)
    if not h.fence or any(c[0] <= s[0] + .3 and c[1] >= s[1] - .3 for c in h.cuts):
        return row
    cuts = sorted(h.cuts + [[round(max(0, s[0] - .1), 1), round(min(h.L, s[1] + .1), 1)]])
    row = re.sub(r", c: \[\[.*?\]\]", "", row, count=1)
    return re.sub(r"\s*\}(\s*,?\s*(//.*)?)$", lambda k: ", c: " + json.dumps(cuts) + " }" + k.group(1), row, count=1)


def main():
    app = {f: f.read_text(encoding="utf-8") for f in (D.ROOT / "app.html", D.ROOT / "beta/app.html")}
    R = [(l, Front(l)) for l in rows(app[D.ROOT / "app.html"])]
    J = json.loads(D.LIST.read_text(encoding="utf-8"))
    rings = [np.array(j["ring"]) for j in J]
    g, new, drop, changed, told = Ground(), [], set(), [], []

    def reaches(h, a, kerb):
        """does the paving there go out to the kerb?"""
        if any(D.depth(p, *h.at([a], -kerb + t).T)[0] > .3 for p in rings if (abs(p.mean(0) - h.mid) < 40).all() for t in (.5, 1.2)):
            return True
        return np.isin(plan(g, h.at(a, np.arange(-kerb + .4, 0, .2))), (CONC, ASPH)).mean() > .9 if kerb > .8 else True

    def carry(h, a, wide, deep, sq, to_house):
        """one out to the kerb: its outline, or why not"""
        P, to = D.ring(frame(h, a, wide, deep), sq)
        if to_house:                               # (all the way in under the drawn one, not only its first metre)
            first = np.hypot(*(P[0] - h.at(a - wide / 2, 0))) < np.hypot(*(P[0] - h.at(a + wide / 2, 0)))
            P[0], P[-1] = h.at(a + wide / 2 * (-1 if first else 1), deep), h.at(a + wide / 2 * (1 if first else -1), deep)
        if D.by_hand([P]) or any(np.hypot(*(P[3:-3].mean(0) - q[:2])) < 3 for q in LAID):
            return "on ground that a piece of the town draws"
        new.append(dict(at=np.round(h.at(a, 0), 1).tolist(), had=False, to=to, new=round(float(D.kerb(h.at(a, 0), -h.n, sq)[0] * wide), 1), drawn=True, ring=D.fewer(np.round(P, 2).tolist())))
        return None

    for line, h in sorted(R, key=lambda q: q[1].mid[1]):
        sq = square_of(h.mid)
        a = (h.d[0] + h.d[1]) / 2
        kerb = D.kerb(h.at(a, 0), -h.n, sq)[0]     # how far out from the front line the kerb is
        deep = min(abs(h.d[2]), free(h, a) + .2)
        own, front = painted(h, g)
        at = lambda L: any(np.hypot(*(h.mid - p)) < 3 for p in L)
        if at(PAD):
            own = []
        same = [s for s in own if abs((s[0] + s[1]) / 2 - a) < .8 and not at(SLANTED)]
        what, done = [], "done"
        if any(j.get("drawn") and D.depth(p, *h.at([a], 1.).T)[0] > .3 for j, p in zip(J, rings) if (abs(p.mean(0) - h.mid) < 40).all()):
            pass
        elif own and aerial(h.mid) and not same:
            s = own[0]
            changed.append((line, opens(line, h, s)))
            done = "from the aerial: the plan's own stays, the front's gives way"
            c = (s[0] + s[1]) / 2
            if not reaches(h, c, D.kerb(h.at(c, 0), -h.n, sq)[0]):
                what.append(carry(h, c, round(s[1] - s[0], 1), 2., sq, False) or "carried out to the kerb")
        else:
            row = re.sub(rf"( d: \[\s*{num},\s*{num},\s*)-", r"\1", line, count=1)       # (a shut gate, open)
            for s in [s for s in own if s not in same]:
                m2, path = take_out(h, g, s, kerb)
                done = "Street View's stays"
                what.append(f"the plan's own at {s[0]:.1f} to {s[1]:.1f} out ({m2:.0f} m2{'' if path else ', no footpath'})")
                for k, p in enumerate(rings):
                    x, y = h.ab(p)
                    if s[0] - 1.5 < x.mean() < s[1] + 1.5 and -kerb - 1 < y.mean() < 3:
                        drop.add(k)
                cut = [c for c in h.cuts if min(c[1], s[1]) - max(c[0], s[0]) > 1]
                if cut:
                    left = [c for c in h.cuts if c not in cut]
                    row = re.sub(r", c: \[\[.*?\]\]", (", c: " + json.dumps(left)) if left else "", row, count=1)
                    what.append("its gap in the fence closed")
            if row != line:
                changed.append((line, row))
            if reaches(h, a, kerb) and (same or front or not what):
                done = "the two are in the same place" if same else "the whole front's paved" if front else done
            else:
                what.append(carry(h, a, WIDE, deep, sq, True) or f"out to the kerb, {kerb:.1f} m")
                done = "Street View's stays"
        told.append(done)
        print(f"({h.mid[0]:.0f}, {h.mid[1]:.0f}) drawn at {h.d[0]:.1f} to {h.d[1]:.1f}: {done}" + ("; " + "; ".join(what) if what else ""))
    print(len(R), "fronts:", dict(Counter(told)), "|", len(new), "crossings;", len(drop), "outlines out of driveways.json;", len(changed), "rows changed")
    if not WRITE:
        return
    print("%d blocks changed, %d bytes before and %d after" % g.save())
    print("%d blocks painted, %d bytes before and %d after" % D.paint([r["ring"] for r in new], D.TOWN / "surface"))
    # two next to each other: no blade of grass between them
    g, P = Ground(), [np.array(r["ring"]) for r in new]
    for i, p in enumerate(P):
        w = Window(g, *p.min(0), *p.max(0), room=2)
        here = far(w.ring(p))
        for q in [q for k, q in enumerate(rings) if k not in drop] + P[:i]:
            if (q.min(0) < p.max(0) + 1).all() and (q.max(0) > p.min(0) - 1).all():
                there = far(w.ring(q))
                w.K[(here + there < .4) & (here > 0) & (there > 0) & np.isin(w.K, (LAWN, EARTH))] = CONC
        w.done()
    g.save()
    J = [j for k, j in enumerate(J) if k not in drop] + new
    D.LIST.write_text("[\n" + ",\n".join(json.dumps(j, separators=(",", ":")) for j in J) + "\n]\n", encoding="utf-8")
    for f, text in app.items():
        for was, now in changed:
            if text.count(was) != 1:
                sys.exit(f"{f.name}: this row isn't there once: {was}")
            text = text.replace(was, now)
        f.write_text(text, encoding="utf-8")


def cars():
    """the cars that stood on the ones that went"""
    import base64

    import cars_off_path as P
    app = (D.ROOT / "app.html").read_text(encoding="utf-8")
    N, moved = D.packed("cars", 4).astype(np.int64).copy(), []
    for h in [Front(l) for l in rows(app)]:
        x, y = h.ab(N[:, :2] / 4)
        for i in np.flatnonzero((x > -1) & (x < h.L + 1) & (y > 0) & (y < 20)):
            p, turn = N[i, :2] / 4, math.radians(N[i, 2] / 10)
            if P.whole(*p, turn):
                continue
            face = h.n if np.array([math.sin(turn), math.cos(turn)]) @ h.n > 0 else -h.n
            turn, a, best = math.atan2(*face), (h.d[0] + h.d[1]) / 2, None
            for t in sorted(np.arange(2.4, h.d[2], .1), key=lambda t: abs(t - y[i])):
                q = h.at(a, t)
                if P.whole(*q, turn) and P.over(*q, turn) <= -.1 and P.clear(*q, turn, i):
                    best = (*q, turn, "onto the other one")
                    break
            if best is None:
                best = P.elsewhere(i, *p, face @ h.n > 0)
                best = best and (*best, "to another driveway")
            if best is None:
                print(f"car {i} at {p}: nowhere for it")
                continue
            P.stands(i, *p, *best[:3])
            N[i, :3] = round(best[0] * 4), round(best[1] * 4), round(math.degrees(best[2]) % 360 * 10) % 3600
            moved.append(f"car {i} from ({p[0]:.1f}, {p[1]:.1f}) {best[3]}, {math.hypot(*(np.array(best[:2]) - p)):.0f} m")
    print(len(moved), "cars:", *moved, sep="\n  ")
    if WRITE and moved:
        T = json.loads((D.TOWN / "town.json").read_text(encoding="utf-8"))
        T["cars"] = base64.b64encode(N.astype("<i2").tobytes()).decode()
        (D.TOWN / "town.json").write_text(json.dumps(T, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    cars() if "--cars" in sys.argv else main()
