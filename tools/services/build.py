#!/usr/bin/env python3
"""Build Explore Logan's Services layers (water, sewer, stormwater, power, gas) from the downloaded source data.

Usage: python3 tools/services/fetch.py RAW_DIR
       python3 tools/services/build.py RAW_DIR [OUT_DIR]      (OUT_DIR defaults to town3d/logan/services)

Everything written is real, published data moved into the model's coordinates: nothing is generated, guessed or
filled in. What a source leaves blank stays blank (0 or "" here, "not recorded" in the app).

Output (see town3d/logan/services/README.md):
  index.json        what there is: themes, layers, their fields and look-up lists, which tiles exist, sources and dates
  w|s|d/TX_TZ.json  water, sewer and stormwater drainage in 1024 m tiles (TX, TZ = floor(x or z / 1024)), read as you move
  overview.json     the trunk mains only, thinned, for the view from high up
  facilities.json   reservoirs, pump stations, gross pollutant traps and stormwater treatment (few: one list for the city)
  energy.json       transmission lines, substations, power stations and petroleum pipeline licences (few: one file)
"""
import collections
import datetime
import json
import math
import os
import shutil
import sys

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(os.path.dirname(here))
raw = sys.argv[1] if len(sys.argv) > 1 else "/tmp/logan-services-raw"
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(root, "town3d", "logan", "services")
META = json.load(open(os.path.join(root, "town3d", "logan", "map.json"), encoding="utf-8"))["meta"]
TILE, SCALE = 1024, 10  # metres to a tile; tile coordinates are whole decimetres
HALF = (META["size"][0] / 2, META["size"][1] / 2)


def proj(lon, lat):
    """The model's own projection (logan-model.js `fromLatLon`): metres east, and metres SOUTH, of its origin."""
    return (lon - META["origin"][0]) * META["metresPerDegree"][0], -(lat - META["origin"][1]) * META["metresPerDegree"][1]


def inside(x, z):
    return -HALF[0] <= x <= HALF[0] and -HALF[1] <= z <= HALF[1]


def load(name):
    d = json.load(open(os.path.join(raw, name + ".json"), encoding="utf-8"))
    return d


def year(ms):
    """A construction date as a year; 0 when the source has none (or a placeholder before 1901)."""
    if ms is None:
        return 0
    try:
        y = (datetime.datetime(1970, 1, 1) + datetime.timedelta(milliseconds=ms)).year
    except (OverflowError, ValueError):
        return 0
    return y if 1901 <= y <= datetime.date.today().year + 1 else 0


def num(v, mul=1):
    """A number from the source as a whole number (times `mul`), or None when it is blank or not a number."""
    if v is None or v == "" or v == " ":
        return None
    try:
        f = float(v)
    except (TypeError, ValueError):
        return None
    return None if math.isnan(f) else int(round(f * mul))


def text(v):
    return "" if v is None else " ".join(str(v).split())


def dia(v):
    """A pipe's diameter in millimetres, or 0 when the source has none, or a placeholder (0, -999) or something no pipe is."""
    n = num(v)
    return n if n and 0 < n <= 4000 else 0


def level(v):
    """An invert level in centimetres, or None. The sources use 0, -999 and 999 for 'not recorded', and a few records hold
    something else entirely (11504, 25185): only a level that could be one in Logan (-20 m to 400 m, and not 0) is kept."""
    n = num(v, 100)
    return n if n is not None and n != 0 and -2000 < n < 40000 else None


def depth(v):
    """A pit's depth in centimetres, or None: 0 is 'not recorded', and anything over 15 m is in some other unit."""
    n = num(v, 100)
    return n if n is not None and 0 < n <= 1500 else None


class Look:
    """Words kept once, in a list; features carry the number. 0 is always 'not recorded'."""

    def __init__(self):
        self.count = collections.Counter()

    def add(self, v):
        v = text(v)
        if v and v.lower() not in ("unknown", "na", "n/a"):
            self.count[v] += 1

    def done(self):
        self.words = [""] + [w for w, _ in self.count.most_common()]
        self.at = {w: i for i, w in enumerate(self.words)}

    def __call__(self, v):
        return self.at.get(text(v), 0)


def simplify(pts, tol):
    """Douglas-Peucker: drop points that move the line by less than `tol` metres."""
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (ax, az), (bx, bz) = pts[a], pts[b]
        ux, uz = bx - ax, bz - az
        l2 = ux * ux + uz * uz
        worst, at = 0.0, -1
        for i in range(a + 1, b):
            px, pz = pts[i]
            t = max(0.0, min(1.0, ((px - ax) * ux + (pz - az) * uz) / l2)) if l2 else 0.0
            d = math.hypot(px - ax - ux * t, pz - az - uz * t)
            if d > worst:
                worst, at = d, i
        if worst > tol:
            keep[at] = True
            stack += [(a, at), (at, b)]
    return [p for p, k in zip(pts, keep) if k]


def split(pts):
    """Cut a line where it crosses tile edges: {(tx, tz): [line, ...]}, each line inside its tile."""
    res, cur, cur_tile = {}, None, None
    for i in range(len(pts) - 1):
        (ax, az), (bx, bz) = pts[i], pts[i + 1]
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


def pack(pts, ox, oz, scale, lo=None, hi=None):
    """Points as whole numbers: the first as it is, the rest as steps from the one before. None if it comes to a single point."""
    q = []
    for x, z in pts:
        a, b = int(round((x - ox) * scale)), int(round((z - oz) * scale))
        if lo is not None:
            a, b = max(lo, min(hi, a)), max(lo, min(hi, b))
        if not q or (a, b) != q[-1]:
            q.append((a, b))
    if len(q) < 2:
        return None
    flat = [q[0][0], q[0][1]]
    for (a0, b0), (a1, b1) in zip(q, q[1:]):
        flat += [a1 - a0, b1 - b0]
    return flat


def length(pts):
    return sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:]))


def paths(f):
    g = f.get("geometry") or {}
    for path in g.get("paths") or []:
        pts = [proj(lon, lat) for lon, lat in path]
        if len(pts) >= 2:
            yield pts


def point(f):
    g = f.get("geometry") or {}
    if g.get("x") is None or g.get("y") is None:
        if g.get("rings"):  # an area: the middle of its outline
            ring = g["rings"][0]
            return proj(sum(p[0] for p in ring) / len(ring), sum(p[1] for p in ring) / len(ring))
        return None
    return proj(g["x"], g["y"])


LIVE = ("existing", "newly constructed", "")  # not Removed or Retired


def live(a):
    return text(a.get("STATUS")).lower() in LIVE


# ---- the layers: (id, theme, kind, source file, name, fields, how to read one feature's fields) ----
# A field is (name, kind): "look" a word kept in a look-up list, "n" a whole number (0 = not recorded),
# "cm" a level or depth in centimetres (null = not recorded).
def owner(v):
    v = text(v)
    return {"LCC": "Logan City Council", "P": "Private", "SEQ": "Seqwater", "TMR": "Transport and Main Roads", "QR": "Queensland Rail"}.get(v, v)


LINES = [
    ("wp", "w", "water_pipes", "Water main", [("use", "look"), ("dia", "n"), ("mat", "look"), ("year", "n"), ("own", "look")],
     lambda a: [a.get("USE_"), dia(a.get("DIAMETER_mm")), a.get("MATERIAL"), year(a.get("CONSTRUCTIONDATE")), owner(a.get("OWNER"))], live),
    ("sg", "s", "sewer_gravity", "Sewer (gravity)", [("use", "look"), ("dia", "n"), ("mat", "look"), ("year", "n"), ("own", "look"), ("us", "cm"), ("ds", "cm")],
     lambda a: [a.get("USE_"), dia(a.get("DIAMETER_mm")), a.get("MATERIAL"), year(a.get("CONSTRUCTIONDATE")), owner(a.get("OWNER")),
                level(a.get("US_INVERTLEVEL_m")), level(a.get("DS_INVERTLEVEL_m"))], live),
    ("sr", "s", "sewer_pressure", "Sewer rising main (pressure)", [("use", "look"), ("dia", "n"), ("mat", "look"), ("year", "n"), ("own", "look")],
     lambda a: [a.get("USE_"), dia(a.get("DIAMETER_mm")), a.get("MATERIAL"), year(a.get("CONSTRUCTIONDATE")), owner(a.get("OWNER"))], live),
    # (its invert levels are left out: in the source they are a mix of levels and depths, with nothing to say which is which)
    ("dp", "d", "storm_drains", "Stormwater pipe or culvert",
     [("use", "look"), ("dia", "n"), ("mat", "look"), ("year", "n"), ("own", "look"), ("h", "n"), ("w", "n"), ("cells", "n")],
     lambda a: [a.get("Culvert_Use"), dia(a.get("Diameter_mm")), a.get("Material"), year(a.get("Construction_Date")), owner(a.get("Owner")),
                dia(a.get("Height_mm")), num(a.get("Width_mm")) or 0, num(a.get("Cells")) or 0], lambda a: True),
    ("ds", "d", "storm_surface", "Open drain", [("use", "look"), ("mat", "look"), ("year", "n"), ("own", "look"), ("w", "n")],
     lambda a: [a.get("Type"), a.get("Lining_Material"), year(a.get("Construction_Date")), owner(a.get("Owner")), num(a.get("Lined_Width_m"), 1000) or 0],
     lambda a: True),
]
POINTS = [
    ("wh", "w", "water_hydrants", "Hydrant", [("use", "look"), ("dia", "n")],
     lambda a: [{"Spring": "Spring hydrant", "Pillar": "Pillar hydrant"}.get(text(a.get("USE_")), a.get("USE_")), dia(a.get("DIAMETER_mm"))], live),
    ("wv", "w", "water_valves", "Valve", [("use", "look"), ("type", "look"), ("dia", "n")],
     lambda a: [a.get("USE_"), a.get("TYPE"), dia(a.get("DIAMETER_mm"))], live),
    ("sm", "s", "sewer_holes", "Sewer maintenance hole", [("use", "look"), ("inv", "cm")],
     lambda a: [a.get("USE_"), level(a.get("INVERTLEVEL_m"))], live),
    # (a pit's invert level is blank in all but four records and its surface level in half of them, so only its depth is kept)
    ("di", "d", "storm_pits", "Stormwater pit", [("use", "look"), ("inlet", "look"), ("own", "look"), ("depth", "cm")],
     lambda a: [a.get("Usage"), a.get("Inlet_Type"), owner(a.get("Owner")), depth(a.get("Depth_m"))], lambda a: True),
    ("dh", "d", "storm_headwalls", "Headwall (pipe outlet or inlet)", [("own", "look")], lambda a: [owner(a.get("Owner"))], lambda a: True),
]
# what counts as a trunk main, for the view from high up: [layer id] -> does this feature's packed fields make it one?
TRUNK = {
    "wp": lambda v, L: L["use"].words[v[0]] == "Trunk" or v[1] >= 300,
    "sg": lambda v, L: L["use"].words[v[0]] == "Trunk" or v[1] >= 300,
    "sr": lambda v, L: L["use"].words[v[0]] == "Rising" and v[1] >= 150,
    "dp": lambda v, L: v[1] >= 900 or v[6] >= 1200,
    "ds": lambda v, L: L["use"].words[v[0]] in ("Open Drain", "Canal"),
}
THEMES = [
    ("w", "Water", "Logan City Council open data, Water Information"),
    ("s", "Sewer", "Logan City Council open data, Sewerage Information"),
    ("d", "Stormwater", "Logan City Council open data, LCC Stormwater Infrastructure"),
    ("e", "Power and gas", "Geoscience Australia, National Electricity Infrastructure; Queensland Government, petroleum pipeline licences"),
]


def edited(d):
    ms = d.get("edited")
    return datetime.datetime.fromtimestamp(ms / 1000, datetime.timezone.utc).strftime("%Y-%m-%d") if ms else d.get("fetched", "")


def main():
    if os.path.isdir(out):
        for sub in ("w", "s", "d"):
            shutil.rmtree(os.path.join(out, sub), ignore_errors=True)
    os.makedirs(out, exist_ok=True)
    tiles = collections.defaultdict(dict)  # (theme, tx, tz) -> {layer id: data}
    layers, overview, stats, as_at, fetched = {}, {}, {}, {}, ""

    for lid, theme, src, name, fields, read, keep in LINES + POINTS:
        is_line = any(lid == L[0] for L in LINES)
        d = load(src)
        as_at[theme] = max(as_at.get(theme, ""), edited(d))
        fetched = max(fetched, d.get("fetched", ""))
        rows = []
        looks = {f: Look() for f, kind in fields if kind == "look"}
        for f in d["features"]:
            a = f.get("attributes") or {}
            if not keep(a):
                continue
            vals = read(a)
            geoms = list(paths(f)) if is_line else [point(f)]
            geoms = [g for g in geoms if g and (any(inside(*p) for p in g) if is_line else inside(*g))]
            if not geoms:
                continue
            for (fname, kind), v in zip(fields, vals):
                if kind == "look":
                    looks[fname].add(v)
            rows.append((vals, geoms))
        for L in looks.values():
            L.done()
        n, km = 0, 0.0
        for vals, geoms in rows:
            packed = [looks[fname](v) if kind == "look" else v for (fname, kind), v in zip(fields, vals)]
            n += 1
            if is_line:
                for pts in geoms:
                    km += length(pts) / 1000
                    for (tx, tz), parts in split(simplify(pts, 0.2)).items():
                        for part in parts:
                            flat = pack(part, tx * TILE, tz * TILE, SCALE, 0, TILE * SCALE)
                            if flat:
                                tiles[(theme, tx, tz)].setdefault(lid, []).append(packed + [flat])
                    if TRUNK[lid](packed, looks):
                        flat = pack(simplify(pts, 3.0), 0, 0, 1)
                        if flat:
                            overview.setdefault(lid, []).append([packed[1] if lid != "ds" else 0, flat])
            else:
                x, z = geoms[0]
                tx, tz = math.floor(x / TILE), math.floor(z / TILE)
                tiles[(theme, tx, tz)].setdefault(lid, []).extend(
                    [int(round((x - tx * TILE) * SCALE)), int(round((z - tz * TILE) * SCALE))] + packed)
        layers[lid] = {"theme": theme, "kind": "line" if is_line else "point", "name": name,
                       "fields": [f for f, _ in fields], "look": {f: L.words for f, L in looks.items()}}
        stats[lid] = {"count": n, **({"km": round(km)} if is_line else {})}
        print(f"{lid} {name}: {n} kept of {len(d['features'])}" + (f", {km:.0f} km" if is_line else ""), flush=True)

    # ---- facilities: few, so one list for the whole city, with their own words ----
    fac = []

    def facility(kind, f, name, what):
        p = point(f)
        if p and inside(*p):
            fac.append({"k": kind, "x": round(p[0], 1), "z": round(p[1], 1), "n": text(name), "d": [w for w in (text(x) for x in what) if w]})

    for f in load("water_reservoirs")["features"]:
        a = f["attributes"]
        # (no volume: the source holds a placeholder, 999, for all but one of them)
        facility("wr", f, a.get("Assetic_Asset_Name") or "Reservoir",
                 ["" if "reservoir" in text(a.get("Assetic_Asset_Name")).lower() else "reservoir", text(a.get("Operational_State")).lower(), f"built {year(a.get('CONSTRUCTIONDATE'))}" if year(a.get("CONSTRUCTIONDATE")) else ""])
    for f in load("water_facilities")["features"]:
        a = f["attributes"]
        if live(a):
            facility("wf", f, "Water pump station", [f"built {year(a.get('CONSTRUCTIONDATE'))}" if year(a.get("CONSTRUCTIONDATE")) else ""])
    for f in load("sewer_facilities")["features"]:
        a = f["attributes"]
        if live(a) and text(a.get("USE_")) == "Pump Station":
            facility("sf", f, "Sewage pump station", [])
    for f in load("storm_gpts")["features"]:
        a = f["attributes"]
        kind = {"GPTComplex": "Gross pollutant trap", "GPTSimple": "Gross pollutant trap", "NonGPTSimple": "Stormwater device"}.get(text(a.get("Type")), text(a.get("Type")) or "Stormwater device")
        facility("dg", f, kind, [owner(a.get("Owner")), f"built {year(a.get('Construction_Date'))}" if year(a.get("Construction_Date")) else ""])
    for f in load("storm_wsud")["features"]:
        a = f["attributes"]
        if text(a.get("Treatment_Measure")) and text(a.get("Treatment_Measure")) != "Not on Maintenance Yet":
            facility("dw", f, text(a.get("Treatment_Measure")).capitalize(), [owner(a.get("Owner")), f"built {year(a.get('Construction_Date'))}" if year(a.get("Construction_Date")) else ""])
    for d in (load("water_reservoirs"), load("water_facilities")):
        as_at["w"] = max(as_at["w"], edited(d))

    # ---- power and gas ----
    power, gas = load("ga_power"), load("gas_ppl")
    energy = {"lines": [], "subs": [], "plants": [], "pipes": []}
    revised = ""
    for f in power["lines"]:
        a = f["a"]
        r = a.get("REVISED", "")
        revised = max(revised, "-".join(reversed(r.split("/"))) if r else "")
        for part in f["parts"]:
            pts = [proj(lon, lat) for lon, lat in part]
            if any(inside(*p) for p in pts):
                flat = pack(simplify(pts, 0.5), 0, 0, SCALE)
                if flat:
                    energy["lines"].append({"n": text(a.get("NAME")), "kv": num(a.get("CAPACITYKV")) or 0, "c": text(a.get("CLASS")),
                                            "s": text(a.get("OPERATIONALSTATUS")), "p": flat})
    for f in power["substations"]:
        a, (x, z) = f["a"], proj(*f["at"])
        if inside(x, z):
            energy["subs"].append({"n": text(a.get("NAME")), "kv": num(a.get("VOLTAGEKV")) or 0, "c": text(a.get("CLASS")),
                                   "s": text(a.get("OPERATIONALSTATUS")), "x": round(x, 1), "z": round(z, 1)})
    for f in power["stations"]:
        a, (x, z) = f["a"], proj(*f["at"])
        if inside(x, z):
            energy["plants"].append({"n": text(a.get("NAME")), "fuel": text(a.get("PRIMARYSUBFUELTYPE") or a.get("PRIMARYFUELTYPE")), "mw": text(a.get("GENERATIONMW")),
                                     "own": text(a.get("OWNER")), "s": text(a.get("OPERATIONALSTATUS")), "x": round(x, 1), "z": round(z, 1)})
    for f in gas["features"]:
        a = f["attributes"]
        for pts in paths(f):
            # keep the stretch in the model's box (with a little either side), not the hundreds of kilometres beyond it
            run = []
            for p in pts + [None]:
                if p is not None and -HALF[0] - 500 <= p[0] <= HALF[0] + 500 and -HALF[1] - 500 <= p[1] <= HALF[1] + 500:
                    run.append(p)
                    continue
                flat = pack(simplify(run, 0.5), 0, 0, SCALE) if len(run) >= 2 else None
                if flat:
                    energy["pipes"].append({"n": text(a.get("permitname")).title().replace(" To ", " to "), "id": text(a.get("displayname")),
                                            "what": {"NG": "Natural gas", "OIL": "Oil"}.get(text(a.get("permitminerals")), text(a.get("permitpurpose")).title()),
                                            "own": text(a.get("authorisedholdername")).title(), "s": text(a.get("permitstatus")), "p": flat})
                run = []
    as_at["e"] = revised or power.get("fetched", "")

    # ---- write ----
    listing = collections.defaultdict(list)
    size = 0
    for (theme, tx, tz), data in sorted(tiles.items()):
        os.makedirs(os.path.join(out, theme), exist_ok=True)
        s = json.dumps(data, separators=(",", ":"))
        open(os.path.join(out, theme, f"{tx}_{tz}.json"), "w").write(s)
        listing[theme].append(f"{tx}_{tz}")
        size += len(s)
    ov = json.dumps({"lines": overview}, separators=(",", ":"))
    open(os.path.join(out, "overview.json"), "w").write(ov)
    open(os.path.join(out, "facilities.json"), "w").write(json.dumps({"fac": fac}, separators=(",", ":")))
    en = json.dumps(energy, separators=(",", ":"))
    open(os.path.join(out, "energy.json"), "w").write(en)
    index = {
        "v": 1, "built": fetched or datetime.date.today().isoformat(), "tile": TILE, "scale": SCALE,
        "themes": [{"id": t, "name": n, "source": s, "asAt": as_at.get(t, "")} for t, n, s in THEMES],
        "layers": layers, "stats": stats, "tiles": dict(listing),
        "energy": {k: len(v) for k, v in energy.items()}, "facilities": dict(collections.Counter(f["k"] for f in fac)),
    }
    # (the themes other scripts add to index.json are kept: street.py's Street and Parks and paths, tools/towers' Phone towers)
    try:
        old = json.load(open(os.path.join(out, "index.json")))
    except (OSError, ValueError):
        old = {}
    ours = {t for t, _, _ in THEMES}
    index["themes"] += [t for t in old.get("themes", []) if t["id"] not in ours]
    index["layers"] |= {k: v for k, v in old.get("layers", {}).items() if v.get("theme") not in ours}
    index["stats"] |= {k: v for k, v in old.get("stats", {}).items() if k in index["layers"] and k not in index["stats"]}
    index["tiles"] |= {k: v for k, v in old.get("tiles", {}).items() if k not in ours}
    open(os.path.join(out, "index.json"), "w").write(json.dumps(index, separators=(",", ":")))
    print(f"tiles: {sum(len(v) for v in listing.values())} files, {size / 1e6:.1f} MB; " + ", ".join(f"{t} {len(v)}" for t, v in listing.items()))
    print(f"overview.json {len(ov) / 1e3:.0f} kB ({ {k: len(v) for k, v in overview.items()} }, {len(fac)} facilities); energy.json {len(en) / 1e3:.0f} kB {index['energy']}")
    print("as at:", as_at)


if __name__ == "__main__":
    main()
