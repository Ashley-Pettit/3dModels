"""Plans Inverloch's kerbs: where they run, the corners they go round, and what crosses them. Writes town3d/inverloch-kerbs-plan.json, which
town3d/inverloch-kerbs.mjs builds from when the town opens.

    pip install shapely numpy opencv-python-headless
    python3 tools/inverloch/kerbs.py            # after any change to town.json's streets or paths, or to the ground pictures

From town.json's streets and paths, and the ground pictures (town3d/inverloch-surface: blue is concrete), which have the painted driveways. Nothing here
comes from a photo or a survey. Which streets have a kerb is by rule (KERBED, below): the one free photo from the air shows Nautilus Road and
The Esplanade's houses' side with one, and the foreshore's side without. What people have built in front of their houses isn't in here: the
module finds that itself as the town is put together.

Distances are in centimetres from the start of each run, with the verge on the left of the way it goes.
"""
import base64, hashlib, json, math, os, sys

import cv2
import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import substring
from shapely.strtree import STRtree

HERE = os.path.dirname(os.path.abspath(__file__)); TOWN3D = os.path.join(HERE, "..", "..", "town3d"); sys.path.insert(0, HERE)
import asphalt, kerb_edges
AREA = box(-2650, -1330, 1420, 1130)      # the town: what's past it is farm roads
CORNER = 6.5                               # metres: how round a corner is (Nautilus Road's mouth onto The Esplanade is about 21 m wide in the photo)
BANK = 115                                 # cm: how far the grass takes to come up to the kerb
# streets with no kerb at all (country roads; and these two have kerbs and paving of their own, all their length, from the model)
NONE = {"Bass Highway", "Inverloch-Venus Bay Road", "Inverloch - Venus Bay Road", "Inverloch-Kongwak Road", "Korumburra-Inverloch Road", "A'Beckett Street", "Reilly Street"}
# streets with one only on the side the houses are on: along the foreshore, and the main roads in and out
HOUSES_SIDE = {"The Esplanade", "Surf Parade", "Ramsey Boulevard", "Toorak Road", "Ullathornes Road", "Wonthaggi Road", "Venus Street", "Powlett Street", "Williams Street"}

# where the footpath runs right along behind the kerb, with no grass between: the street's edge there, off the state's aerial photo (Rod, 27 December 2026, of the yacht club's shed: "Fix errors in
# the ... path details"). There's a kerb all along these, whatever the houses say, and the module lays concrete from it to the path. LEAST_WALK: how wide that is where the path's closer than it should be
WALKS = [[(131.5, -194.1), (122.9, -192.7), (113.4, -193.3), (94.4, -197.6), (78.4, -204.8), (60.3, -215.5), (40.5, -228.4)]]    # The Esplanade, along The Glade: from the Ripple's garden to the pines
LEAST_WALK = 85                            # cm
# where there isn't one, whatever the houses say: rings round it. Ullathornes Road's bush side, from number 44's drive up to the next corner, where the grass comes to the road (Rod's photo up it, 28 December 2026)
NOT_HERE = shapely.MultiPolygon([Polygon([(-1869, -588.6), (-1860, -588.6), (-1846, -697), (-1856.5, -697)])])

# and where there is one, though there are no houses in the town on that side to say so. Toorak Road's north side, from the last of them to Cashin Street, whose corner has one (off the
# state's aerial photo, 30 December 2026: it stopped dead 46 m short of the corner)
IS_HERE = shapely.MultiPolygon([Polygon([(-1310, 1), (-1310, 7.5), (-1250, 15.5), (-1250, 6)])])

town = json.load(open(os.path.join(TOWN3D, "town.json"))); names = town["names"]
pts = lambda r: np.array(r[5], float).reshape(-1, 2) / 10
name = lambda r: names[r[4]] if 0 <= r[4] < len(names) else ""
roads = [r for r in town["roads"] if len(r[5]) >= 4]


ribbon = lambda r, extra=0.0: asphalt.ribbon(r, extra=extra)      # a lane or a path: as wide as it says all the way
street = [r for r in roads if r[0] <= 3 and r[1] == 0 and not r[2] & 1]                            # sealed
lane = [r for r in roads if (4 <= r[0] <= 5 or r[0] == 3 and r[1] != 0) and not r[2] & 1]          # what turns off them: lanes, drives, gravel streets
path = [r for r in roads if r[0] >= 6 and not r[2] & 1]
# each street's outline, as the model lays it: opening out where it changes width, and a lane wide on the ways into a roundabout. A roundabout is a street too
shape, circles, _, rings = asphalt.streets(roads); ring_way = {id(r) for g in rings for r in g["ways"]}; street = [r for r in street if id(r) not in ring_way] + [g["ways"][0] for g in rings]; laid = [shape[id(r)] for r in street if id(r) in shape] + circles
bare = shapely.union_all(laid).intersection(AREA); laid_tree = STRtree(laid); rim = np.array([g.boundary for g in laid], object)
# between the two lanes into a roundabout there's an island with a kerb of its own
isle = [Polygon(np.vstack([a, b[::-1]])).buffer(0) for g in rings for q in g["into"] if q["twin"] and not q["end"] for a, b in [(pts(q["road"]), pts(q["twin"]["road"])[::-1])]]
bare = shapely.union_all([bare, *isle])
OWN = {i for i, r in enumerate(street) if name(r) in ("A'Beckett Street", "Reilly Street")}


def at_street(c):
    """which street's edge each spot is on: the one whose edge is nearest"""
    p = shapely.points(c); i, j = laid_tree.query(p, predicate="dwithin", distance=9); e = shapely.distance(p[i], rim[j]); o = np.argsort(-e, kind="stable"); best = np.full(len(c), -1); best[i[o]] = j[o]; return best


# 1. the corners: what a 6.5 m curve cuts off where two streets meet
ROUND = 14  # straight pieces to a quarter turn (it was 8: Ash, 23 December 2026, with a picture of the corner of Cashin Street, "Looks blocky")


# corners that are rounder than that: [x, z, metres round there it goes for, how round]. Headland Way into Ullathornes Road, by their roundabout (off the state's aerial photo)
WIDER = [(-1881.5, -563.5, 15, 11)]


def corners():
    out = []; cut = bare.buffer(CORNER, quad_segs=ROUND).buffer(-CORNER, quad_segs=ROUND).difference(bare.buffer(.01))
    for x, z, within, r in WIDER: at = Point(x, z).buffer(within); cut = shapely.union_all([cut, *[g for g in shapely.get_parts(bare.intersection(at.buffer(40)).buffer(r, quad_segs=ROUND).buffer(-r, quad_segs=ROUND).difference(bare.buffer(.01))) if g.within(at) and Point(x, z).distance(g) < 1]])
    for g in shapely.get_parts(cut):
        if not .8 < g.area < 45 or g.geom_type != "Polygon": continue
        c = np.array([g.centroid.coords[0]]); two = {int(k) for k in laid_tree.query(g, predicate="dwithin", distance=.3)}
        if two & OWN or any(street[k][0] == 0 or name(street[k]) in NONE for k in two): continue
        out.append(g)
    return out


# and where a street's side steps in or out, as it does where a divided street becomes one: brought into line over 20 m or so
def steps(of):
    out = []
    for g in shapely.get_parts(of.buffer(30, quad_segs=24).buffer(-30, quad_segs=24).difference(of.buffer(.01))):
        if g.geom_type != "Polygon" or not .15 < g.area < 25 or g.interiors or not g.buffer(-.05).area or g.buffer(-.75).area: continue
        k = [street[k] for k in laid_tree.query(g, predicate="dwithin", distance=.3)]
        if any(r[0] == 0 or name(r) in ("A'Beckett Street", "Bass Highway") for r in k): continue
        out.append(g)
    return out


corner = corners(); step = steps(shapely.union_all([bare, *[g.buffer(.02) for g in corner]]).buffer(.02).buffer(-.02)); told_steps = len(step); corner += step; edge_of = shapely.union_all([bare] + [g.buffer(.02) for g in corner]).buffer(.02).buffer(-.02).simplify(.012); shapely.prepare(edge_of); shapely.prepare(bare)


# 2. the houses, for which side of a street they're on
def houses():
    h = np.frombuffer(base64.b64decode(town["houses"]), np.int16).reshape(-1, 10); b = [Polygon(np.array(q["p"]).reshape(-1, 2) / 10).centroid.coords[0] for q in town["buildings"] if len(q["p"]) >= 6]
    return np.vstack([h[:, :2] / 4, np.array(b)])


HOUSE = houses(); house_tree = STRtree(shapely.points(HOUSE))


def houses_ahead(c, n, far=42, side=28):
    got = np.zeros(len(c), int); i, j = house_tree.query(shapely.points(c), predicate="dwithin", distance=far); v = HOUSE[j] - c[i]; f = (v * n[i]).sum(1); s = np.abs(v[:, 0] * -n[i][:, 1] + v[:, 1] * n[i][:, 0]); np.add.at(got, i[(f > 1) & (s < side)], 1); return got


# 3. the ground pictures: a mask 0.2 m to the dot, blue where it's concrete
class Ground:
    size = json.load(open(os.path.join(TOWN3D, "inverloch-surface", "index.json")))["block"]; tiles = {}
    def concrete(self, p):
        p = np.asarray(p, float); out = np.zeros(len(p), int); col, row = np.floor(p[:, 0] / self.size).astype(int), np.floor(p[:, 1] / self.size).astype(int)
        for k in set(zip(row.tolist(), col.tolist())):
            if k not in self.tiles: f = os.path.join(TOWN3D, "inverloch-surface", f"{k[0]}_{k[1]}.webp"); self.tiles[k] = cv2.imread(f)[:, :, 0] if os.path.exists(f) else None
            t = self.tiles[k]; m = (row == k[0]) & (col == k[1])
            if t is None: continue
            i = np.clip(((p[m, 1] - k[0] * self.size) / self.size * t.shape[0]).astype(int), 0, t.shape[0] - 1); j = np.clip(((p[m, 0] - k[1] * self.size) / self.size * t.shape[1]).astype(int), 0, t.shape[1] - 1); out[m] = t[i, j]
        return out


ground = Ground()


def spans(on, step, least=0.0, bridge=0.0):
    """runs of True along evenly spaced stations, as [from, to] in metres: gaps up to `bridge` closed, then anything under `least` dropped"""
    k = np.nonzero(on)[0]
    if not len(k): return []
    s = [[g[0] * step, (g[-1] + 1) * step] for g in np.split(k, np.nonzero(np.diff(k) > 1)[0] + 1)]; out = [s[0]]
    for a in s[1:]:
        if a[0] - out[-1][1] <= bridge: out[-1][1] = a[1]
        else: out.append(a)
    return [a for a in out if a[1] - a[0] >= least]


# 4. round each edge, with the verge on the left: where there's a kerb, and what crosses it
lane_shape = [asphalt.ribbon(r, extra=.35, cap={(id(r), e): max(.1, r[3] / 20 - .1) for e in (0, 1)}) for r in lane]; lane_tree = STRtree(lane_shape); path_shape = [ribbon(r) for r in path]; path_tree = STRtree(path_shape); hard_tree = STRtree([ribbon(r) for r in lane] + laid); hard = hard_tree.geometries
STEP = .25; walk_line = shapely.union_all([LineString(q) for q in WALKS])
run_list, ramp_list, told = [], [], {"kerb": 0.0, "drives": 0, "ramps": 0, "lanes": 0, "flat": 0}


def stations(ring, n):
    """evenly spaced spots along it, and the way out onto the verge at each"""
    q = np.array(ring.coords); far = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))]); L = far[-1]; s = (np.arange(n) + .5) * L / n
    spot = lambda t: np.stack([np.interp(t % L, far, q[:, 0]), np.interp(t % L, far, q[:, 1])], 1); w = spot(s + .12) - spot(s - .12); w /= np.hypot(*w.T)[:, None] + 1e-9
    return spot(s), np.stack([w[:, 1], -w[:, 0]], 1)


def heading(x, z, ox, oz, lanes=None):
    """the way the path runs that meets the kerb here (or which of these lanes does), going out (hundredths): its ramp goes that way, not square to the kerb"""
    at = shapely.Point(x + ox * .7, z + oz * .7); r = min(lanes, key=lambda r: ribbon(r).distance(at)) if lanes else path[int(path_tree.nearest(at))]; q = np.array(r[5]).reshape(-1, 2) / 10; line = LineString(q); s = line.project(at); a, b = line.interpolate(max(0, s - .6)), line.interpolate(min(line.length, s + .6)); w = np.array([b.x - a.x, b.y - a.y]); w /= np.hypot(*w) + 1e-9
    if w @ (ox, oz) < 0: w = -w
    return [int(round(v * 100)) for v in (w if w @ (ox, oz) > .35 else (ox, oz))]


def as_wide(ring, a, b):
    """a path's crossing, from one of its edges to the other (metres along the kerb). The stations are 25 cm apart, so its ramp stuck out up to 12 cm past the path, or stopped short of it"""
    s = np.arange(a - .3, b + .3, .01); q = np.array([ring.interpolate(t % ring.length).coords[0] for t in s]); w = np.gradient(q, axis=0); w /= np.hypot(*w.T)[:, None] + 1e-9; n = np.stack([w[:, 1], -w[:, 0]], 1)
    for o in (.02, .1):  # (.1: a path that ends just short of the kerb)
        i, _ = path_tree.query(shapely.points(q + n * o), predicate="within"); on = s[np.unique(i)] if len(i) else s[:0]
        if len(on) and abs(on[0] - a) < .2 and abs(on[-1] - b) < .2: return float(on[0]), float(on[-1])
    return a, b


ACROSS = 9.5  # metres: the widest way in the kerb goes across. (Wider than that it's where two meet, or a lane running along beside the street)
# three it goes across though they're wider: the caravan park's way in on Goroke Street, a lane of its own and one at an angle each side of it, and the parking bays past either end of that
# (30 December 2026). For the bays, where they start and stop, north to south: BAYS in town3d/inverloch-surfside.mjs, which lays their pavers
WIDE = [(-2413.6, 683.9, None), (-2410.1, 658.3, (645.6, 670.6)), (-2419.2, 724.6, (694.4, 754.6))]
EDGING = 30                                # cm: how wide the concrete is between the kerb and those bays
OPEN = [(-54.9, -611.3)]  # one it stays out of: the BP's from Bayview Avenue, which has a kerb of its own


def over_lane(ring, a, b, by):
    """a lane's opening, from one of its edges to the other (metres along the kerb), to the centimetre: the stations are 25 cm apart, and count what's within 35 cm of it"""
    s = np.arange(a - .3, b + .3, .02); q = np.array([ring.interpolate(t % ring.length).coords[0] for t in s]); w = np.gradient(q, axis=0); w /= np.hypot(*w.T)[:, None] + 1e-9
    on = s[shapely.intersects(shapely.union_all([ribbon(lane[k]) for k in by]), shapely.points(q + np.stack([w[:, 1], -w[:, 0]], 1) * .15))]; return (float(on[0]), float(on[-1])) if len(on) else (a, b)


def crossings(ring, a, b, by, wide):
    """what goes across one opening: [from, to, its lanes, and how far back its ramp goes if it isn't as far as they all do]. A wide one gets a ramp for each of its lanes, so each runs the way
    its lane does. (As one, the ramp stuck out past the angled ones, over the grass)"""
    if not wide: return [[*over_lane(ring, a, b, by), [lane[q] for q in by]]]
    if not wide[2]: return [[*over_lane(ring, a, b, {q}), [lane[q]]] for q in sorted(by)]
    s = np.arange(a - 5, b + 5, .02); z = np.array([ring.interpolate(t % ring.length).y for t in s]); on = s[(z > wide[2][0]) & (z < wide[2][1])]; return [[float(on[0]), float(on[-1]), [lane[q] for q in by], EDGING]]


def turn(ring, at): return LineString([*substring(ring, at, ring.length).coords, *substring(ring, 0, at).coords[1:]])


def plan(ring, turned=False):
    L = ring.length; n = max(8, int(round(L / STEP))); d = L / n
    if L < 25: return
    c, out = stations(ring, n)
    if shapely.contains_xy(edge_of, *(c + out * .3).T).mean() > .5: ring = ring.reverse(); c, out = stations(ring, n)  # (the other way round, so the verge is on that side)
    who = at_street(c); cls = np.array([street[k][0] if k >= 0 else 9 for k in who]); nm = [name(street[k]) if k >= 0 else "" for k in who]
    ok = (cls >= 1) & (cls <= 3) & np.array([m not in NONE for m in nm]) & ~shapely.contains_xy(NOT_HERE, *c.T)
    if not ok.any(): return
    front = houses_ahead(c, out); behind = houses_ahead(c, -out, 60); one_side = np.array([m in HOUSES_SIDE for m in nm]) | (cls == 1); along = ok & (shapely.distance(shapely.points(c), walk_line) < 1.2); has = ok & shapely.contains_xy(IS_HERE, *c.T); want = along | has | ok & np.where(one_side, front > 0, (front > 0) | (behind > 0))
    # a park or an empty block between houses doesn't stop it, and a few metres on its own isn't worth having
    keep = np.zeros(n, bool)  # (an island's edge has no beginning, so it's gone round twice: the gap may be where its line happens to start)
    for a, b in spans(np.tile(want, 2 if L < 100 else 1), d, 0, 45):
        if b - a >= 14: keep[np.arange(int(a / d), int(round(b / d))) % n] = True
    # and it goes right round a corner, or not at all
    for a, b in spans(shapely.distance(shapely.points(c), bare) > .04, d, 0, .5):
        i0, i1 = max(0, int((a - 1) / d)), int(round((b + 1) / d)); keep[i0:i1] |= keep[i0:i1].any()
    keep &= ok
    # lanes, drives and gravel streets turning off. Across one that has a kerb both sides of it, the kerb carries on, flush with the road. Across the rest there's none
    mouth = np.zeros(n, bool); i, j = lane_tree.query(shapely.points(c + out * .15), predicate="intersects"); mouth[i] = True; flat, shut = [], mouth.copy()
    for a, b in spans(mouth, d, 0, .6):
        i0, i1 = int(round(a / d)), int(round(b / d)); by = {int(q) for q in j[(i >= i0) & (i < i1)]}; beside_it = np.r_[i0 - 4:i0, i1:i1 + 4] % n
        off = lambda q: np.hypot(*(c[(i0 + i1) // 2 % n] - q[:2])); wide = next((q for q in WIDE if off(q) < 4), None)
        if (b - a <= ACROSS or wide) and min(map(off, OPEN)) > 4 and (keep & ~mouth)[beside_it].all(): flat += crossings(ring, a, b, by, wide); shut[i0:i1] = False; mouth[i0:i1] = True
    keep &= ~shut
    # another street's edge too close for grass: a strip between two carriageways
    ray = shapely.linestrings(np.stack([c + out * .05, c + out * 3], 1)); room = np.full(n, 9.0); i, j = hard_tree.query(ray, predicate="intersects")
    if len(i): np.minimum.at(room, i, shapely.distance(shapely.points(c[i]), shapely.intersection(ray[i], hard[j])))
    # paths: ones that cross it get a ramp, ones that run beside it take some of the grass
    i, j = path_tree.query(ray, predicate="intersects"); beside = np.full(n, 9.0)
    if len(i): np.minimum.at(beside, i, shapely.distance(shapely.points(c[i]), shapely.intersection(ray[i], path_tree.geometries[j])))
    touch = beside < .12; blue = ((np.stack([ground.concrete(c + out * o) for o in (1.0, 1.5, 2.2)]) > 105).sum(0) >= 2) & ~along & ~mouth; room[mouth & keep] = 9
    if not turned:  # it has to start where there's nothing going on, or whatever's there would be cut in two
        free = np.nonzero(~keep)[0] if not keep.all() else np.nonzero(~touch & ~blue & ~mouth & (np.minimum(room / 2, beside) > 1.4))[0]
        if len(free) and free[0] > 0 and (keep[0] or keep[-1]): return plan(turn(ring, (free[len(free) // 2] + .5) * d), True)
    cross = [a for a in spans(touch, d, .6, .3) if a[1] - a[0] <= 6.5]; crossing = np.zeros(n, bool)
    for a, b in cross: crossing[max(0, int(a / d) - 1):int(round(b / d)) + 1] = True
    cross = [as_wide(ring, *a) for a in cross]
    drive = [a for a in spans(blue, d, 2.0, 1.2) if a[1] - a[0] <= 14]  # (longer than that it's paving, not a drive)
    room = np.minimum(room / 2 - .06, np.where(crossing, 9, beside - .05)); wide = np.clip(np.round(room * 100), 0, BANK); told["lanes"] += len(spans(mouth, d, 1))
    walk = np.clip(np.round((beside - .05) * 100), LEAST_WALK, 250)
    for a, b in spans(keep, d, 3):
        i0, i1 = int(round(a / d)), int(round(b / d)); whole = np.array(substring(ring, a, b).coords); p = np.array(LineString(whole).simplify(.012).coords); told["kerb"] += b - a
        # (how far along the line as it's kept: it's a touch shorter than it was, and its points are to the centimetre, so a ramp by the end of a long one was 5 cm off its path)
        long = lambda q: np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))]); at = [0]
        for q in p[1:]: at.append(at[-1] + 1 + int(np.argmax((whole[at[-1] + 1:] == q).all(1))))
        was, now = long(whole)[at], long(np.round(p, 2)); kept = lambda v: float(np.interp(v, was, now)); cm = lambda v: int(round(kept(v - a) * 100)); inside = lambda q: q[1] > a + .3 and q[0] < b - .3
        r = {"p": np.round(p * 100).astype(int)}
        if keep.all(): r["round"] = 1
        r["drive"] = [[max(0, cm(q[0] - .1)), min(cm(b), cm(q[1] + .1))] for q in drive if inside(q)]; r["ramp"] = [[max(0, cm(u)), min(cm(b), cm(v)), *heading(*c[int((u + v) / 2 / d) % n], *out[int((u + v) / 2 / d) % n])] for u, v in cross if inside((u, v))]; r["flat"] = [[cm(u), cm(v), *heading(*c[int((u + v) / 2 / d) % n], *out[int((u + v) / 2 / d) % n], of), of[0][1], *back] for u, v, of, *back in flat if inside((u, v))]; told["flat"] += len(r["flat"]); told["drives"] += len(r["drive"]); told["ramps"] += len(r["ramp"])
        # how wide the grass is where it's less than the whole 1.15 m: [distance, width] points, joined up with straight lines
        z = wide[i0:i1]; r["grass"] = []
        line = lambda m, z: LineString(np.stack([(m + .5) * d * 100, z[m]], 1)).simplify(9).coords if len(m) > 1 else [((m[0] + .5) * d * 100, z[m[0]])]
        for u, v in spans(z < BANK - 6, d, 0, 1.0): r["grass"].append([[int(round(kept(x / 100) * 100)), int(round(y))] for x, y in line(np.arange(int(round(u / d)), int(round(v / d))), z)])
        # and how wide the concrete is where the footpath's right behind the kerb, the same way
        r["walk"] = [[[int(round(kept(x / 100) * 100)), int(round(y))] for x, y in line(np.arange(int(round(u / d)), int(round(v / d))), walk[i0:i1])] for u, v in spans(along[i0:i1], d, 2, .6)]
        run_list.append(r)


for piece in shapely.get_parts(edge_of):
    for ring in [piece.exterior, *piece.interiors]: plan(LineString(ring.coords))


# 5. the corners' asphalt: a ring of points, run 30 cm in under the streets it joins so there's no crack, whose first point sees all the others (so it's
# laid as a fan). The few it can't be done for have their triangles listed. It goes 30 cm into any piece like it next door as well: they stopped 2 to 5 cm
# short of one another, and the lawn showed through as a bright green line round the way into a roundabout (26 December 2026)
def fan(g):
    wide = g.buffer(.3, join_style="mitre"); q = shapely.union_all([g, wide.intersection(bare), *[wide.intersection(corner[k]) for k in piece.query(g, predicate="dwithin", distance=.1) if corner[k] is not g]]); q = max(shapely.get_parts(q.buffer(.01).buffer(-.01)), key=lambda v: v.area).simplify(.015); r = np.array(shapely.orient_polygons(q).exterior.coords)[:-1]
    for k in range(len(r)):
        t = np.roll(r, -k, 0); u, v = t[1:-1] - t[0], t[2:] - t[0]
        if (u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0] > -1e-6).all(): return t, None
    at = lambda c: int(np.argmin(np.hypot(*(r - c).T))); return r, [at(c) for t in shapely.get_parts(shapely.constrained_delaunay_triangles(Polygon(r))) for c in np.array(shapely.orient_polygons(t).exterior.coords)[:3]]


def pack(p): return [int(v) for v in np.concatenate([p[:1], np.diff(p, axis=0)]).ravel()]  # (the first point, then the step to each next one)


piece = shapely.STRtree(corner); fans = []
for g in corner:
    ring, tris = fan(g); marks = "".join("s" if v else "-" for v in shapely.contains_xy(bare, ring[:, 0], ring[:, 1])); fans.append([pack(np.round(ring * 100).astype(int)), marks, *([tris] if tris else [])])
# 6. what goes in under the streets where a car park or a yard meets them (seams.json, from seams.py): cut at 3 m, so it follows the ground
seams = json.load(open(os.path.join(HERE, "seams.json"))); under = []
for q in seams:
    g = shapely.orient_polygons(Polygon(np.array(q[1:]).reshape(-1, 2) / 100).buffer(0).segmentize(3)); ring = np.array(g.exterior.coords)[:-1]; at = lambda c: int(np.argmin(np.hypot(*(ring - c).T)))
    under.append([q[0], pack(np.round(ring * 100).astype(int)), [at(c) for t in shapely.get_parts(shapely.constrained_delaunay_triangles(g)) for c in np.array(shapely.orient_polygons(t).exterior.coords)[:3]]])
# 7. edges of streets that have been moved by hand (edges.json, for the kerbs as they are now: kerb_edges.py by itself puts them into the plan without the rest of this)
run_list = kerb_edges.along(run_list)
plan_out = {"town": hashlib.sha256(open(os.path.join(TOWN3D, "town.json"), "rb").read()).hexdigest()[:8], "size": town["meta"]["size"], "runs": [{"p": pack(r["p"]), **{k: v for k, v in r.items() if k != "p" and v}} for r in run_list], "corners": fans, "under": under}
told = {k: round(v, 1) for k, v in told.items()}; text = json.dumps(plan_out, separators=(",", ":"))
print(json.dumps(told), told_steps, "steps,", len(run_list), "runs", sum(len(r["p"]) for r in run_list), "points", len(fans), "corners,", len(under), "seams,", len(text), "bytes")
if len(sys.argv) > 2 and sys.argv[1] == "--look": import pickle; pickle.dump((run_list, corner, edge_of), open(sys.argv[2], "wb"))
else: open(os.path.join(TOWN3D, "inverloch-kerbs-plan.json"), "w").write(text); print("wrote town3d/inverloch-kerbs-plan.json, ?v=" + hashlib.sha256(text.encode()).hexdigest()[:8])
