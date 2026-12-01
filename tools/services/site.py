#!/usr/bin/env python3
"""Build Explore Logan's site check layers (lots, zoning, overlays, easements, development applications) from the downloaded data.

Usage: python3 tools/services/fetch.py RAW_DIR
       python3 tools/services/site.py RAW_DIR [OUT_DIR]      (OUT_DIR defaults to town3d/logan/services)

Everything written is real, published data moved into the model's coordinates: nothing is generated, guessed or filled in.
It is kept apart from build.py's output (index.json and the pipes), so either can be made again without the other.

Output (see town3d/logan/services/README.md):
  site.json        what there is: the look-up lists (zones, precincts, local plans, overlays, suburbs), which tiles exist, dates
  l/TX_TZ.json     the lots and easements in 1024 m tiles (TX, TZ = floor(x or z / 1024)), read as you move
  da.json          the development applications council is assessing (few: one list for the city). No applicants' names.
"""
import collections
import datetime
import json
import math
import os
import re
import shutil
import sys

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(os.path.dirname(here))
raw = sys.argv[1] if len(sys.argv) > 1 else "/tmp/logan-services-raw"
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(root, "town3d", "logan", "services")
META = json.load(open(os.path.join(root, "town3d", "logan", "map.json"), encoding="utf-8"))["meta"]
TILE, SCALE = 1024, 10  # metres to a tile; tile coordinates are whole decimetres
HALF = (META["size"][0] / 2, META["size"][1] / 2)
LOCAL = "No local plan"  # how the source says a lot is in no local plan (it also leaves it blank)


def proj(lon, lat):
    """The model's own projection (logan-model.js `fromLatLon`): metres east, and metres SOUTH, of its origin."""
    return (lon - META["origin"][0]) * META["metresPerDegree"][0], -(lat - META["origin"][1]) * META["metresPerDegree"][1]


def inside(x, z):
    return -HALF[0] <= x <= HALF[0] and -HALF[1] <= z <= HALF[1]


def load(name):
    return json.load(open(os.path.join(raw, name + ".json"), encoding="utf-8"))


def text(v):
    return re.sub(r"\s+", " ", str(v)).strip() if v is not None else ""


def edited(d):
    ms = d.get("edited")
    return datetime.datetime.fromtimestamp(ms / 1000, datetime.timezone.utc).strftime("%Y-%m-%d") if ms else d.get("fetched", "")


def day(ms):
    """A date from the source (milliseconds) as YYYY-MM-DD in Brisbane, or "" when it has none."""
    if ms in (None, ""):
        return ""
    try:
        return (datetime.datetime(1970, 1, 1) + datetime.timedelta(milliseconds=int(ms), hours=10)).strftime("%Y-%m-%d")
    except (OverflowError, ValueError):
        return ""


def simplify(pts, tol):
    """Douglas-Peucker on a closed outline (first point not repeated at the end): drop points that move it by less than `tol` metres."""
    if len(pts) < 5:
        return pts
    # start from the two points furthest apart, so the result doesn't depend on where the outline happens to begin
    a = 0
    b = max(range(len(pts)), key=lambda i: (pts[i][0] - pts[a][0]) ** 2 + (pts[i][1] - pts[a][1]) ** 2)
    a = max(range(len(pts)), key=lambda i: (pts[i][0] - pts[b][0]) ** 2 + (pts[i][1] - pts[b][1]) ** 2)
    ring = pts[a:] + pts[:a]
    b = (b - a) % len(pts)

    def run(line):
        keep = [False] * len(line)
        keep[0] = keep[-1] = True
        stack = [(0, len(line) - 1)]
        while stack:
            i, j = stack.pop()
            (ax, az), (bx, bz) = line[i], line[j]
            ux, uz = bx - ax, bz - az
            l2 = ux * ux + uz * uz
            worst, at = 0.0, -1
            for k in range(i + 1, j):
                px, pz = line[k]
                t = max(0.0, min(1.0, ((px - ax) * ux + (pz - az) * uz) / l2)) if l2 else 0.0
                d = math.hypot(px - ax - ux * t, pz - az - uz * t)
                if d > worst:
                    worst, at = d, k
            if worst > tol:
                keep[at] = True
                stack += [(i, at), (at, j)]
        return [p for p, k in zip(line, keep) if k]

    return run(ring[:b + 1])[:-1] + run(ring[b:] + [ring[0]])[:-1]


def rings(f):
    """A feature's outlines in the model's metres, each without its closing point; tiny or broken ones dropped."""
    res = []
    for ring in (f.get("geometry") or {}).get("rings") or []:
        pts = []
        for lon, lat in ring:
            p = proj(lon, lat)
            if not pts or math.hypot(p[0] - pts[-1][0], p[1] - pts[-1][1]) > 0.02:
                pts.append(p)
        if len(pts) > 1 and math.hypot(pts[0][0] - pts[-1][0], pts[0][1] - pts[-1][1]) <= 0.02:
            pts.pop()
        if len(pts) >= 3:
            pts = simplify(pts, 0.15)
            if len(pts) >= 3:
                res.append(pts)
    return res


def pack(pts, ox, oz):
    """An outline as whole decimetres from the tile's corner: the first point as it is, the rest as steps from the one before."""
    q = []
    for x, z in pts:
        p = (int(round((x - ox) * SCALE)), int(round((z - oz) * SCALE)))
        if not q or p != q[-1]:
            q.append(p)
    if len(q) > 1 and q[0] == q[-1]:
        q.pop()
    if len(q) < 3:
        return None
    flat = [q[0][0], q[0][1]]
    for (a0, b0), (a1, b1) in zip(q, q[1:]):
        flat += [a1 - a0, b1 - b0]
    return flat


def box(rs):
    xs = [p[0] for r in rs for p in r]
    zs = [p[1] for r in rs for p in r]
    return min(xs), min(zs), max(xs), max(zs)


def within(x, z, rs):
    """Is the point in the outlines (even-odd, so a hole is out)?"""
    hit = False
    for r in rs:
        j = len(r) - 1
        for i in range(len(r)):
            (xi, zi), (xj, zj) = r[i], r[j]
            if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi:
                hit = not hit
            j = i
    return hit


def clip(pts):
    """Cut a closed outline where it crosses tile edges: {(tx, tz): [line, ...]}, each line inside its tile."""
    res, cur, cur_tile = {}, None, None
    line = pts + [pts[0]]
    for i in range(len(line) - 1):
        (ax, az), (bx, bz) = line[i], line[i + 1]
        cuts = {0.0, 1.0}
        for a, b in ((ax, bx), (az, bz)):
            if a != b:
                lo, hi = min(a, b), max(a, b)
                k = math.floor(lo / TILE) + 1
                while k * TILE < hi:
                    cuts.add((k * TILE - a) / (b - a))
                    k += 1
        cuts = sorted(cuts)
        for t0, t1 in zip(cuts, cuts[1:]):
            if t1 - t0 < 1e-12:
                continue
            p0 = (ax, az) if t0 == 0.0 else (ax + (bx - ax) * t0, az + (bz - az) * t0)
            p1 = (bx, bz) if t1 == 1.0 else (ax + (bx - ax) * t1, az + (bz - az) * t1)
            tile = (math.floor((p0[0] + p1[0]) / 2 / TILE), math.floor((p0[1] + p1[1]) / 2 / TILE))
            if tile != cur_tile or cur is None or cur[-1] != p0:
                cur, cur_tile = [p0], tile
                res.setdefault(tile, []).append(cur)
            cur.append(p1)
    return res


def line(pts, ox, oz):
    q = []
    for x, z in pts:
        p = (int(round((x - ox) * SCALE)), int(round((z - oz) * SCALE)))
        if not q or p != q[-1]:
            q.append(p)
    if len(q) < 2:
        return None
    flat = [q[0][0], q[0][1]]
    for (a0, b0), (a1, b1) in zip(q, q[1:]):
        flat += [a1 - a0, b1 - b0]
    return flat


def morton(x, z):
    """Interleave the bits of a spot in its tile, so lots that are neighbours on the ground are neighbours in the file."""
    a, b, m = int(max(0, min(1023, x))), int(max(0, min(1023, z))), 0
    for i in range(10):
        m |= ((a >> i) & 1) << (2 * i) | ((b >> i) & 1) << (2 * i + 1)
    return m


class Look:
    """A look-up list: the words, most used first, and each one's place in it."""

    def __init__(self):
        self.count = collections.Counter()

    def add(self, v):
        self.count[v] += 1

    def done(self):
        self.words = [w for w, _ in self.count.most_common()]
        self.at = {w: i for i, w in enumerate(self.words)}
        return self

    def __call__(self, v):
        return self.at[v]


def title(s):
    """A suburb as the source shouts it, in ordinary capitals."""
    return re.sub(r"[A-Za-z]+", lambda m: m.group(0).capitalize(), s.lower())


def address(s):
    """An address from the source as (number, street as written, suburb): its state and postcode dropped, nothing else changed."""
    s = text(s)
    m = re.fullmatch(r"(.*?)\s+([A-Z][A-Z' \-]+?)(?:\s+QLD)?\s+(\d{4})", s)
    if not m:
        return "", s, ""
    street, suburb = m.group(1), title(m.group(2))
    m = re.fullmatch(r"((?:\S*\d\S*\s+)+)(.*)", street)
    return (m.group(1).strip(), m.group(2).strip(), suburb) if m else ("", street, suburb)


def lot_plan(s):
    """'Lot 270 RP 133059' as ('270', 'RP133059'); a part or balance lot keeps its words ('Pt Lot 513')."""
    s = text(s)
    m = re.fullmatch(r"((?:Pt |Bal )?Lot \S+) ([A-Z]+) ?(\d+)", s)
    if not m:
        return s, ""
    lot = m.group(1)
    return (lot[4:] if lot.startswith("Lot ") else lot), m.group(2) + m.group(3)


def flag_name(field, txt):
    """An overlay's name from the source's own words: 'OM - 05.04 - High flood risk area' as ('05.04', 'High flood risk area')."""
    m = re.fullmatch(r"\s*(OM|LGIP) - (\d\d\.\d\d) - (.*)", text(txt))
    return (m.group(2), m.group(3).strip()) if m else ("", text(txt))


def main():
    shutil.rmtree(os.path.join(out, "l"), ignore_errors=True)
    os.makedirs(os.path.join(out, "l"), exist_ok=True)
    src = load("lots")
    feats = src["features"]
    flags = [k for k in feats[0]["attributes"] if re.fullmatch(r"(OM|LGIP)_\d{4}[A-Z]", k)]
    texts = load("lot_overlay_names")  # field -> the source's own words for it
    missing = [k for k in flags if not text(texts.get(k))]
    if missing:
        raise SystemExit(f"no name for overlays {missing}: run fetch.py again")
    overlays = []
    for k in flags:
        code, name = flag_name(k, texts[k])
        overlays.append({"id": k, "k": "lgip" if k.startswith("LGIP") else "om", "code": code, "name": name})
    # the two notes the source keeps beside its state and local environmental significance overlays
    LINEAR = {"OM_0204A_Linear": "A linear matter of state environmental significance crosses this property",
              "OM_0204C_Linear": "A linear matter of state or local environmental significance crosses this property"}
    for k, name in LINEAR.items():
        overlays.append({"id": k, "k": "om", "code": "02.04", "name": name})
    flag_at = {o["id"]: i for i, o in enumerate(overlays)}

    # ---- one record a lot: the source repeats a lot for each of its addresses ----
    lots, seen = [], {}
    for f in feats:
        a = f["attributes"]
        rs = rings(f)
        if not rs:
            continue
        key = json.dumps([[(round(x, 1), round(z, 1)) for x, z in r] for r in rs])
        adr = address(a.get("Formatted_Address"))
        if key in seen:
            L = lots[seen[key]]
            if adr not in L["adr"]:
                if a.get("Address_Type") == "P" and L["alt"]:  # its property address first, then any others it goes by
                    L["adr"].insert(0, adr)
                    L["alt"] = False
                else:
                    L["adr"].append(adr)
            continue
        b = box(rs)
        if not (inside(b[0], b[1]) or inside(b[2], b[3])):
            continue
        on = [flag_at[k] for k in flags if a.get(k)]
        for k in LINEAR:
            if text(a.get(k)).lower().startswith("a linear"):
                on.append(flag_at[k])
        lp, lpp = text(a.get("LP")), text(a.get("LP_PREC"))
        prec = text(a.get("Precinct"))
        seen[key] = len(lots)
        lots.append({"rs": rs, "box": b, "lp": lot_plan(a.get("Formatted_Lot_Plan")), "adr": [adr], "alt": a.get("Address_Type") != "P",
                     "area": int(a["Area_sqm"]) if a.get("Area_sqm") else 0, "zone": text(a.get("Zone")) or "Not recorded",
                     "prec": "" if prec.startswith("(No precinct") else prec, "lplan": "" if lp.startswith(LOCAL) else lp, "lprec": "" if lpp.startswith(LOCAL) else lpp,
                     "div": int(a["Division"]) if a.get("Division") else 0, "on": tuple(on)})
    print(f"lots: {len(lots)} from {len(feats)} records", flush=True)

    zones, precs, lplans, lprecs, suburbs = Look(), Look(), Look(), Look(), Look()
    for L in lots:
        zones.add(L["zone"]); precs.add(L["prec"]); lplans.add(L["lplan"]); lprecs.add(L["lprec"])
        for _, _, sub in L["adr"]:
            suburbs.add(sub)
    for k in (zones, precs, lplans, lprecs, suburbs):
        k.done()
    zonings = Look()
    for L in lots:
        L["zoning"] = (zones(L["zone"]), precs(L["prec"]), lplans(L["lplan"]), lprecs(L["lprec"]))
        zonings.add(L["zoning"])
    zonings.done()

    # ---- into tiles. A lot lives in the tile its middle is in (and is drawn from there). A tile it only reaches into keeps a copy to
    # answer "which lot is this?" ("vis"). A lot bigger than a tile is in every tile it touches as a copy, with the stretch of its
    # outline in that tile to draw ("out"), so it shows wherever you are along it. ----
    tiles = collections.defaultdict(lambda: {"lots": [], "vis": [], "out": [], "ease": []})
    big = 0
    for L in lots:
        x0, z0, x1, z1 = L["box"]
        a, b, c, d = math.floor(x0 / TILE), math.floor(x1 / TILE), math.floor(z0 / TILE), math.floor(z1 / TILE)
        if x1 - x0 > TILE or z1 - z0 > TILE:
            big += 1
            pieces = collections.defaultdict(list)
            for r in L["rs"]:
                for t, parts in clip(r).items():
                    pieces[t] += parts
            for tx in range(a, b + 1):
                for tz in range(c, d + 1):
                    if (tx, tz) in pieces or within((tx + 0.5) * TILE, (tz + 0.5) * TILE, L["rs"]):
                        tiles[(tx, tz)]["vis"].append(L)
                        tiles[(tx, tz)]["out"] += pieces.get((tx, tz), [])
            continue
        home = (math.floor((x0 + x1) / 2 / TILE), math.floor((z0 + z1) / 2 / TILE))
        tiles[home]["lots"].append(L)
        for tx in range(a, b + 1):
            for tz in range(c, d + 1):
                if (tx, tz) != home:
                    tiles[(tx, tz)]["vis"].append(L)

    # ---- easements: an outline, the plan it is on, its area ----
    esrc = load("easements")
    n_ease = 0
    for f in esrc["features"]:
        rs = rings(f)
        if not rs:
            continue
        x0, z0, x1, z1 = box(rs)
        if not (inside(x0, z0) or inside(x1, z1)):
            continue
        a = f["attributes"]
        n_ease += 1
        row = (text(a.get("Lot_plan")), int(round(a["Area_sqm"])) if a.get("Area_sqm") else 0, rs)
        for tx in range(math.floor(x0 / TILE), math.floor(x1 / TILE) + 1):
            for tz in range(math.floor(z0 / TILE), math.floor(z1 / TILE) + 1):
                tiles[(tx, tz)]["ease"].append(row + ((tx, tz) == (math.floor((x0 + x1) / 2 / TILE), math.floor((z0 + z1) / 2 / TILE)),))
    print(f"easements: {n_ease} of {len(esrc['features'])}; lots bigger than a tile: {big}", flush=True)

    listing, size, n_home = [], 0, 0
    for (tx, tz), T in sorted(tiles.items()):
        ox, oz = tx * TILE, tz * TILE
        T["lots"].sort(key=lambda L: morton((L["box"][0] + L["box"][2]) / 2 - ox, (L["box"][1] + L["box"][3]) / 2 - oz))
        plans, streets, combos = Look(), Look(), Look()
        for L in T["lots"] + T["vis"]:
            plans.add(L["lp"][1]); combos.add((L["div"], zonings(L["zoning"])) + L["on"])
            for _, st, _ in L["adr"]:
                streets.add(st)
        for k in (plans, streets, combos):
            k.done()

        def row(L):
            adr = [len(L["adr"])]
            for num, st, sub in L["adr"][:2]:
                adr += [num, streets(st), suburbs(sub)]
            packed = [p for p in (pack(r, ox, oz) for r in L["rs"]) if p]
            return [L["lp"][0], plans(L["lp"][1]), L["area"], combos((L["div"], zonings(L["zoning"])) + L["on"]), adr] + packed if packed else None

        data = {"plans": plans.words, "streets": streets.words, "combos": [list(c) for c in combos.words],
                "lots": [r for r in map(row, T["lots"]) if r]}
        n_home += len(data["lots"])
        vis = [r for r in map(row, T["vis"]) if r]
        if vis:
            data["vis"] = vis
        outl = [p for p in (line(part, ox, oz) for part in T["out"]) if p]
        if outl:
            data["out"] = outl
        ease = []
        for lp, area, rs, home in T["ease"]:
            packed = [p for p in (pack(r, ox, oz) for r in rs) if p]
            if packed:
                ease.append([lp, area, 1 if home else 0] + packed)
        if ease:
            data["ease"] = ease
        if not (data["lots"] or vis or ease):
            continue
        s = json.dumps(data, separators=(",", ":"))
        open(os.path.join(out, "l", f"{tx}_{tz}.json"), "w").write(s)
        listing.append(f"{tx}_{tz}")
        size += len(s)

    # ---- development applications council is assessing. The applicant's name is not kept. ----
    dsrc = load("da_undecided")
    das, skipped = [], 0
    for f in dsrc["features"]:
        a, g = f["attributes"], f.get("geometry") or {}
        lon, lat = g.get("x"), g.get("y")
        if lon is None or lat is None:
            try:
                lon, lat = float(a.get("Longitude")), float(a.get("Latitude"))
            except (TypeError, ValueError):
                skipped += 1
                continue
        x, z = proj(lon, lat)
        if not inside(x, z):
            skipped += 1
            continue
        num, st, sub = address(a.get("Application_Property_Address"))
        lps = []
        for part in text(a.get("Application_Property_Lot_Plan")).split(","):
            m = re.fullmatch(r"\s*([A-Z]+\d+)/(\S+)\s*", part)
            lps.append(f"Lot {m.group(2)} {m.group(1)}" if m else part.strip())
        link = text(a.get("PDonline_Link"))
        das.append({"x": round(x, 1), "z": round(z, 1), "n": text(a.get("Application_Number")) + text(a.get("Application_Amendment")),
                    "t": text(a.get("Application_Development_Type_De")), "d": text(a.get("Application_Description")), "s": text(a.get("Application_Status")),
                    "c": text(a.get("Application_Assessment_Category")), "l": day(a.get("Application_Lodgement_Date")), "due": day(a.get("Application_Decision_Due_Date")),
                    "a": " ".join(p for p in (num, st) if p) + (", " + sub if sub else ""), "lp": [p for p in lps if p][:3],
                    "u": link if link.startswith("https://") else ""})
    das.sort(key=lambda q: (q["l"], q["n"]), reverse=True)
    dj = json.dumps({"da": das}, separators=(",", ":"))
    open(os.path.join(out, "da.json"), "w").write(dj)

    site = {
        "v": 1, "built": max(src.get("fetched", ""), esrc.get("fetched", ""), dsrc.get("fetched", "")) or datetime.date.today().isoformat(),
        "tile": TILE, "scale": SCALE,
        "asAt": {"lots": edited(src), "ease": edited(esrc), "da": edited(dsrc)},
        "zones": zones.words, "precincts": precs.words, "localPlans": lplans.words, "localPrecincts": lprecs.words,
        "zonings": [list(z) for z in zonings.words], "overlays": overlays, "suburbs": suburbs.words, "tiles": listing,
        "stats": {"lots": len(lots), "records": len(feats), "easements": n_ease, "da": len(das), "daLeftOut": skipped},
        "sources": {"lots": "Logan City Council, Property Report (LPS2015 v9.2), a public map layer (no licence stated)",
                    "ease": "Logan City Council, Easements, a public map layer (no licence stated)",
                    "da": "Logan City Council open data, Undecided Development Applications (CC BY 3.0 AU)"},
    }
    sj = json.dumps(site, separators=(",", ":"))
    open(os.path.join(out, "site.json"), "w").write(sj)
    print(f"tiles: {len(listing)} files, {size / 1e6:.1f} MB ({n_home} lots drawn from their own tile); site.json {len(sj) / 1e3:.0f} kB; "
          f"da.json {len(dj) / 1e3:.0f} kB ({len(das)} applications, {skipped} left out: no place given or outside the map)")
    print("as at:", site["asAt"], "| zones", len(zones.words), "precincts", len(precs.words), "zonings", len(zonings.words), "overlays", len(overlays), "suburbs", len(suburbs.words))


if __name__ == "__main__":
    main()
