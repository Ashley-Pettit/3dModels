#!/usr/bin/env python3
"""Kerbs along edges of streets that somebody has moved by hand (edges.json), put into the kerbs' plan.

kerbs.py works every kerb out from the street list, and calls `along` for these once it has. Run by itself, this does the same to the plan there already is, so only the kerbs you've moved change:

    python3 tools/inverloch/kerb_edges.py          (doing it twice is no harm; it says the new ?v= for app.html)

Each one: `line`, [x, z] in metres, the way the kerbs run there (the street on their right), whose two ends lie on kerbs that are in the plan; `flat`, for each driveway somebody has built
there, the two of its points it goes between: the kerb goes right across it, flush, however wide it is. What was between the two ends goes, with its driveways, ramps and grass. Where the two ends are on two kerbs, they become one."""
import hashlib, json, math, os
HERE = os.path.dirname(os.path.abspath(__file__)); PLAN = os.path.join(HERE, "../../town3d/inverloch-kerbs-plan.json")
SPANS, ROWS, NEAR = ("drive", "ramp", "flat"), ("grass", "walk"), 6  # (centimetres an end can be off the kerb it joins)


def far(p):
    out = [0.0]
    for a, b in zip(p, p[1:]): out.append(out[-1] + math.dist(a, b))
    return out


def find(runs, q):
    """which kerb a spot's on, and how far along it"""
    best = None
    for i, r in enumerate(runs):
        f = far(r["p"])
        for k, (a, b) in enumerate(zip(r["p"], r["p"][1:])):
            dx, dz = b[0] - a[0], b[1] - a[1]; l = dx * dx + dz * dz or 1; t = min(1, max(0, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / l)); d = math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dz * t)
            if best is None or d < best[0]: best = (d, i, f[k] + math.sqrt(l) * t)
    if best[0] > NEAR: raise SystemExit(f"edges.json: {q[0] / 100:.2f}, {q[1] / 100:.2f} is {best[0]:.0f} cm from the nearest kerb: the line has to start and end on one")
    return best[1:]


def part(r, a, b, by):
    """what a kerb has between a and b, `by` further along"""
    out = {k: [[round(max(u, a) + by), round(min(v, b) + by), *on] for u, v, *on in r.get(k, []) if min(v, b) - max(u, a) > 30] for k in SPANS}
    for k in ROWS: out[k] = [g for g in ([[round(s + by), w] for s, w in g if a <= s <= b] for g in r.get(k, [])) if len(g) > 1]
    return out


def along(runs, edges=None):
    """runs: [{"p": [[x, z], ...] in centimetres, "drive": [[from, to], ...], ...}]. Gives them back with the edges put in"""
    runs = [{**r, "p": [[int(x), int(z)] for x, z in r["p"]]} for r in runs]
    for e in edges or json.load(open(os.path.join(HERE, "edges.json"))):
        line = [[round(x * 100), round(z * 100)] for x, z in e["line"]]; (i, s0), (j, s1) = find(runs, line[0]), find(runs, line[-1]); A, B = runs[i], runs[j]
        if A.get("round") or B.get("round") or i == j and s1 < s0: raise SystemExit("edges.json: it's on a kerb that goes right round, or it's the wrong way round: " + e["why"])
        fa, fb = far(A["p"]), far(B["p"]); head = [p for p, s in zip(A["p"], fa) if s < s0 - 5]; tail = [p for p, s in zip(B["p"], fb) if s > s1 + 5]
        p = head + line + tail; f = far(p); o = len(head); start, end = f[o], f[o + len(line) - 1]; new = {"p": p}; bits = [part(A, 0, s0, 0), part(B, s1, fb[-1], end - s1)]
        if e.get("flat"): bits.insert(1, {"flat": [[round(f[o + k]) for k in q] for q in e["flat"]]})
        for k in (*SPANS, *ROWS): new[k] = [q for b in bits for q in b.get(k, [])]
        runs[min(i, j)] = new
        if i != j: del runs[max(i, j)]
    return runs


def steps(p): return [int(v) for a, b in zip([[0, 0], *p], p) for v in (b[0] - a[0], b[1] - a[1])]  # (the first point, then the step to each next one)


def places(p):
    out, x, z = [], 0, 0
    for i in range(0, len(p), 2): x += p[i]; z += p[i + 1]; out.append([x, z])
    return out


if __name__ == "__main__":
    plan = json.load(open(PLAN)); plan["runs"] = [{"p": steps(r["p"]), **{k: v for k, v in r.items() if k != "p" and v}} for r in along([{**r, "p": places(r["p"])} for r in plan["runs"]])]
    text = json.dumps(plan, separators=(",", ":")); open(PLAN, "w").write(text); print("wrote town3d/inverloch-kerbs-plan.json, ?v=" + hashlib.sha256(text.encode()).hexdigest()[:8], len(plan["runs"]), "runs")
