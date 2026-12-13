"""Moorooka's street list: Andrew Avenue and Pope Street meet as a plain crossroads, not a box of ten diagonal pieces.

Ash, 12 December 2026, with a screenshot of a junction: "Neaten up things like this by inferring correctness. Moorooka. The road
intersection is ugly".

OpenStreetMap draws Andrew Avenue at Pope Street as a divided road: a carriageway each way round painted islands, with Pope Street
joining each carriageway by its own short link. town.json had all ten of those pieces as 7.2 m two-way streets, so the model drew
a centre line down every one of them, crossing each other at angles in the middle of the junction, and the links never joined
one side of Andrew Avenue to the other (a car going along Pope Street had to turn round at the far end of the islands).
On the ground it is an ordinary crossroads with painted islands, and the ground plan already draws it as one.

So the ten pieces become four arms meeting at one point, where the line of Andrew Avenue crosses the line of Pope Street, each
arm as wide as the street it carries on from, with that street's footpaths. Four of the ten pieces' places in the list carry the
arms (each running the same way as the street it carries on from); the other six are left empty (no points), which everything
that reads the list already skips, so no other street's place in the list moves.

Andrew Avenue and Prior Street are drawn the same way in OpenStreetMap, but there the pieces are already one-way 4.6 m
carriageways with no centre lines, and it looks right in the model, so it is left as it is.

    python3 tools/town/moorooka_junction_box.py town3d/moorooka/town.json            # patches the file in place
    python3 tools/town/moorooka_junction_box.py town3d/moorooka/town.json --check    # says whether it is done, changes nothing
"""
import json, math, sys

# the box: each piece by its name, first and last points (model metres)
BOX = [
    ("Pope Street", (1438.1, -712.0), (1422.8, -704.1)), ("Andrew Avenue", (1426.1, -722.1), (1422.8, -704.1)),
    ("Pope Street", (1417.6, -707.4), (1404.5, -717.7)), ("Andrew Avenue", (1417.6, -707.4), (1420.6, -726.0)),
    ("Pope Street", (1420.6, -726.0), (1404.5, -717.7)), ("Andrew Avenue", (1420.6, -726.0), (1426.8, -742.4)),
    ("Pope Street", (1438.1, -712.0), (1426.1, -722.1)), ("Andrew Avenue", (1416.9, -685.9), (1417.6, -707.4)),
    ("Andrew Avenue", (1422.8, -704.1), (1416.9, -685.9)), ("Andrew Avenue", (1426.8, -742.4), (1426.1, -722.1)),
]
# where the box meets the rest of the street: Andrew Avenue's two ends, Pope Street's two
ANDREW = ((1426.8, -742.4), (1416.9, -685.9))   # (the way the street before and after it runs)
POPE = ((1438.1, -712.0), (1404.5, -717.7))


def near(a, b, tol=0.35):
    return math.dist(a, b) < tol


def ends(road):
    p = road[5]
    return (p[0] / 10, p[1] / 10), (p[-2] / 10, p[-1] / 10)


def cross(a0, a1, b0, b1):
    """where the line a0-a1 crosses the line b0-b1"""
    dax, daz, dbx, dbz = a1[0] - a0[0], a1[1] - a0[1], b1[0] - b0[0], b1[1] - b0[1]
    den = dax * dbz - daz * dbx
    t = ((b0[0] - a0[0]) * dbz - (b0[1] - a0[1]) * dbx) / den
    return (a0[0] + dax * t, a0[1] + daz * t)


def find(roads, names, name, first, last, skip=()):
    hits = [i for i, r in enumerate(roads) if i not in skip and len(r[5]) >= 4 and r[4] >= 0 and names[r[4]] == name
            and near(ends(r)[0], first) and near(ends(r)[1], last)]
    if len(hits) != 1:
        raise SystemExit(f"{name} {first} -> {last}: found {len(hits)} pieces, expected 1")
    return hits[0]


def outside(roads, names, name, at, end, skip):
    """the piece of `name` outside the box that starts (end 0) or finishes (end 1) at `at`"""
    hits = [i for i, r in enumerate(roads) if i not in skip and len(r[5]) >= 4 and r[4] >= 0 and names[r[4]] == name
            and near(ends(r)[end], at)]
    if len(hits) != 1:
        raise SystemExit(f"{name}: found {len(hits)} pieces {'starting' if end == 0 else 'finishing'} at {at}, expected 1")
    return hits[0]


def done(town):
    names, roads = town["names"], town["roads"]
    c = cross(*ANDREW, *POPE)
    arms = [(n, a, b) for n, a, b in (("Andrew Avenue", ANDREW[0], c), ("Andrew Avenue", c, ANDREW[1]),
                                      ("Pope Street", POPE[0], c), ("Pope Street", c, POPE[1]))]
    try:
        for n, a, b in arms: find(roads, names, n, a, b)
    except SystemExit:
        return False
    return True


def patch(town):
    names, roads, fp = town["names"], town["roads"], town["footpaths"]
    box = [find(roads, names, *piece) for piece in BOX]
    c = cross(*ANDREW, *POPE)
    # the street each arm carries on from, and which way it runs
    before_a = outside(roads, names, "Andrew Avenue", ANDREW[0], 1, box)   # (finishes where the box starts)
    after_a = outside(roads, names, "Andrew Avenue", ANDREW[1], 0, box)
    before_p = outside(roads, names, "Pope Street", POPE[0], 1, box)
    after_p = outside(roads, names, "Pope Street", POPE[1], 0, box)
    arms = [(before_a, ANDREW[0], c), (after_a, c, ANDREW[1]), (before_p, POPE[0], c), (after_p, c, POPE[1])]
    slots = sorted(box)[:4]
    out = []
    for slot, (like, a, b) in zip(slots, arms):
        r = roads[slot]; src = roads[like]
        r[0], r[1], r[2], r[3], r[4] = src[0], src[1], src[2], src[3], src[4]
        r[5] = [round(a[0] * 10), round(a[1] * 10), round(b[0] * 10), round(b[1] * 10)]
        if str(like) in fp: fp[str(slot)] = list(fp[str(like)])
        else: fp.pop(str(slot), None)
        out.append(f"{names[r[4]]:14} {a[0]:.1f},{a[1]:.1f} -> {b[0]:.1f},{b[1]:.1f}  {r[3] / 10} m wide, like piece {like} (place {slot})")
    for slot in sorted(box)[4:]:
        roads[slot][5] = []
        fp.pop(str(slot), None)
        out.append(f"place {slot} left empty")
    return c, out


if __name__ == "__main__":
    path = sys.argv[1]
    town = json.load(open(path, encoding="utf-8"))
    if "--check" in sys.argv:
        ok = done(town)
        print("done" if ok else "not done"); sys.exit(0 if ok else 1)
    if done(town):
        print("already done"); sys.exit(0)
    c, out = patch(town)
    print(f"Andrew Avenue crosses Pope Street at {c[0]:.1f}, {c[1]:.1f}")
    for line in out: print(" ", line)
    open(path, "w", encoding="utf-8").write(json.dumps(town, separators=(",", ":"), ensure_ascii=False))
