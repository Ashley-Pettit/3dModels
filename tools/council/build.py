#!/usr/bin/env python3
"""Build Explore Moorooka's Council layers from the downloaded Brisbane City Council data.

Usage: python3 tools/council/build.py RAW_DIR OUT_DIR   (OUT_DIR is town3d/moorooka/council)

Every point is moved into the Moorooka model's metres (town3d/moorooka/town.json: meta.origin and metresPerDegree; x east, z
south) and kept in decimetres: a line or ring is its first point, then each step from the one before. Lines are thinned where
a point lies within a few centimetres of the straight line past it (Douglas-Peucker). Only what reaches into the model's box is
kept. Nothing is made up: a blank or a placeholder in the source (0 for a level, UNKNOWN for a size) is left out.
"""
import json
import os
import re
import sys
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__))
TOWN = os.path.join(HERE, "..", "..", "town3d", "moorooka", "town.json")
meta = json.load(open(TOWN))["meta"]
O, K = meta["origin"], meta["metresPerDegree"]
HALF = 1700  # metres from the middle: the model is about 3300 m across


def xz(lon, lat):
    return ((lon - O[0]) * K[0], -(lat - O[1]) * K[1])


def rdp(pts, tol):
    if len(pts) < 3:
        return pts
    ax, az = pts[0]; bx, bz = pts[-1]; dx, dz = bx - ax, bz - az; L = (dx * dx + dz * dz) ** 0.5
    best, at = -1, 0
    for i in range(1, len(pts) - 1):
        px, pz = pts[i]
        d = abs(dz * (px - ax) - dx * (pz - az)) / L if L > 1e-9 else ((px - ax) ** 2 + (pz - az) ** 2) ** 0.5
        if d > best:
            best, at = d, i
    if best <= tol:
        return [pts[0], pts[-1]]
    return rdp(pts[:at + 1], tol)[:-1] + rdp(pts[at:], tol)


def pack(pts, closed=False):
    """Decimetres: the first point, then each step. A ring's last point (the first again) is dropped."""
    if closed and len(pts) > 1 and pts[0] == pts[-1]:
        pts = pts[:-1]
    out, px, pz = [], 0, 0
    for i, (x, z) in enumerate(pts):
        qx, qz = round(x * 10), round(z * 10)
        if i and qx == px and qz == pz:
            continue
        out += [qx - px, qz - pz] if i else [qx, qz]
        px, pz = qx, qz
    return out


def inside(pts):
    return any(abs(x) <= HALF and abs(z) <= HALF for x, z in pts)


def lines_of(g):
    if not g:
        return []
    if g["type"] == "LineString":
        return [g["coordinates"]]
    if g["type"] == "MultiLineString":
        return g["coordinates"]
    return []


def polys_of(g):
    if not g:
        return []
    if g["type"] == "Polygon":
        return [g["coordinates"]]
    if g["type"] == "MultiPolygon":
        return g["coordinates"]
    return []


def rings(g, tol):
    """A feature's polygons as packed rings (outer first, then its holes), each polygon its own list; [] if none reaches the box."""
    out = []
    for poly in polys_of(g):
        rs = [[xz(*c[:2]) for c in r] for r in poly]
        if not rs or not inside(rs[0]):
            continue
        rs = [rdp(r, tol) for r in rs]
        rs = [pack(r, True) for r in rs if len(r) >= 4]
        if rs and len(rs[0]) >= 6:
            out.append(rs)
    return out


def num(v, lo, hi):
    """A real number within reach, else None (0, -999 and 999 mean 'not recorded')."""
    try:
        v = float(v)
    except (TypeError, ValueError):
        return None
    return v if lo <= v <= hi and v not in (0, -999, 999) else None


def mm(v):
    m = re.match(r"(\d+)\s*MM", str(v or ""))
    n = int(m.group(1)) if m else 0
    return n if 0 < n <= 5000 else 0


def load(raw, name):
    d = json.load(open(os.path.join(raw, name + ".geojson")))
    return d["features"], d.get("source", {})


def title(s):
    return " ".join(w.capitalize() if not re.match(r"^[A-Z]{1,3}\d", w) else w for w in str(s or "").split())


def main(raw, out):
    os.makedirs(out, exist_ok=True)
    sources = {}
    cm = lambda v: None if v is None else round(v * 100)

    # ---- stormwater ----
    PIPE_KIND = ["DRAIN", "GULLY CONNECT", "ROOF WATER", "FOUL WATER", "RISING MAIN"]
    # the material codes whose meaning is plain (S, CSC and SUPVC are left out: their meaning isn't published with the data)
    MAT = {"PC": "precast concrete", "UPVC": "uPVC", "PVC": "PVC", "PP": "polypropylene", "HDPE": "HDPE", "FRC": "fibre reinforced cement",
           "VC": "vitrified clay", "PE": "polyethylene", "CI": "cast iron", "BR": "brick"}
    OWN = ["", "BRISBANE CITY COUNCIL", "PRIVATE"]
    S = {"pipes": [], "gullies": [], "holes": [], "ends": [], "drains": [], "culverts": [], "devices": []}
    F, src = load(raw, "storm_pipes"); sources["storm_pipes"] = src
    for f in F:
        p = f["properties"]
        for ln in lines_of(f["geometry"]):
            pts = [xz(*c[:2]) for c in ln]
            if len(pts) < 2 or not inside(pts):
                continue
            kind = PIPE_KIND.index(p["pipetype"]) if p["pipetype"] in PIPE_KIND else 0
            us, ds = num(p["usil"], -20, 120), num(p["dsil"], -20, 120)
            depth = num(p["averagedepth"], 0.05, 15)
            w = mm(p["width"]) if p["pipeshape"] == "BOX SECTION" or (p["width"] and mm(p["width"])) else 0
            S["pipes"].append([kind, mm(p["diameter"]), w, int(p["noofbarrels"]) if str(p["noofbarrels"] or "").isdigit() and int(p["noofbarrels"]) > 1 else 1,
                               OWN.index(p["owner"]) if p["owner"] in OWN else 0, cm(us), cm(ds), cm(depth), MAT.get(p["material_abb"], ""), pack(rdp(pts, 0.1))])
    INLET = {"GRATED INLET ON ROAD": "grated inlet", "RECESS": "kerb inlet", "GRATED INLET": "grated inlet", "FIELD INLET": "field inlet",
             "INLET STRUCTURE": "inlet structure", "BACK INLET ON ROAD": "kerb inlet", "TRENCH GRATING": "trench grate", "MINOR INLET": "minor inlet"}
    GK = sorted(set(INLET.values())) + ["gully manhole", "roof water inlet", "gully"]
    F, src = load(raw, "storm_gullies"); sources["storm_gullies"] = src
    for f in F:
        p = f["properties"]; g = f["geometry"]
        if not g:
            continue
        x, z = xz(*g["coordinates"][:2])
        if abs(x) > HALF or abs(z) > HALF:
            continue
        it = p["inlettype"] or ""
        k = "roof water inlet" if p["subtypecd"] == "ROOFWATER INLET" else INLET.get(it) or ("gully manhole" if it.startswith("GULLY MANHOLE") else "gully")
        S["gullies"] += [round(x * 10), round(z * 10), GK.index(k), cm(num(p["depth"], 0.05, 15))]
    F, src = load(raw, "storm_manholes"); sources["storm_manholes"] = src
    for f in F:
        p = f["properties"]; g = f["geometry"]
        if not g:
            continue
        x, z = xz(*g["coordinates"][:2])
        if abs(x) > HALF or abs(z) > HALF:
            continue
        S["holes"] += [round(x * 10), round(z * 10), cm(num(p["depth"], 0.05, 15)), cm(num(p["il"], -20, 120)), mm(p["diameter"])]
    F, src = load(raw, "storm_ends"); sources["storm_ends"] = src
    for f in F:
        g = f["geometry"]
        if not g:
            continue
        x, z = xz(*g["coordinates"][:2])
        if abs(x) <= HALF and abs(z) <= HALF:
            S["ends"] += [round(x * 10), round(z * 10), 1 if f["properties"]["subtypecd"] == "END CAP" else 0]
    F, src = load(raw, "storm_drains"); sources["storm_drains"] = src
    DK = ["open drain", "grass lined drain", "concrete lined drain", "stone pitched drain", "channel", "earth drain", "table drain"]
    DMAP = {"GRASS LINED": 1, "CONCRETE LINED": 2, "STONE PITCHED": 3, "NON-UNIFORM CHANNEL": 4, "EARTH DRAIN": 5, "UNFORMED OPEN DRAIN": 5, "TABLE DRAIN": 6}
    for f in F:
        for ln in lines_of(f["geometry"]):
            pts = [xz(*c[:2]) for c in ln]
            if len(pts) >= 2 and inside(pts):
                S["drains"].append([DMAP.get(f["properties"]["surfacedraintype"], 0), pack(rdp(pts, 0.2))])
    F, src = load(raw, "culverts"); sources["culverts"] = src
    for f in F:
        p = f["properties"]
        for ln in lines_of(f["geometry"]):
            pts = [xz(*c[:2]) for c in ln]
            if len(pts) >= 2 and inside(pts):
                S["culverts"].append([1 if p["pipeshape"] == "BOX SECTION" else 0, mm(p["diameter"]), mm(p["width"]),
                                      int(p["noofbarrels"]) if str(p["noofbarrels"] or "").isdigit() else 1, pack(rdp(pts, 0.1))])
    F, src = load(raw, "storm_devices"); sources["storm_devices"] = src
    for f in F:
        g = f["geometry"]
        if not g:
            continue
        x, z = xz(*g["coordinates"][:2])
        if abs(x) <= HALF and abs(z) <= HALF:
            S["devices"].append([round(x * 10), round(z * 10), title(f["properties"].get("sqidtype") or f["properties"].get("traptype") or "Treatment device")])
    S["kinds"] = {"pipe": ["stormwater drain", "gully connection", "roof water pipe", "foul water pipe", "rising main"], "gully": GK, "drain": DK}
    json.dump(S, open(os.path.join(out, "storm.json"), "w"), separators=(",", ":"))

    # ---- lots and easements ----
    F, src = load(raw, "lots"); sources["lots"] = src
    L = {"lots": [], "strata": [], "eas": []}
    TEN = ["Freehold", "Reserve", "Lands Lease", "State Land", "Covenant"]
    for f in F:
        p = f["properties"]
        if p["par_ind_desc"] != "Lot":
            continue
        rs = rings(f["geometry"], 0.08)
        if not rs:
            continue
        if p["tenure_desc"] == "Easement":
            L["eas"].append([p["lotplan"] or "", rs])
            continue
        addr = ""
        if p["house_number"] and p["corridor_name"]:
            addr = f"{p['unit_number'] + '/' if p['unit_number'] else ''}{p['house_number']}{p['house_number_suffix'] or ''} {title(p['corridor_name'])} {title(p['corridor_suffix_code'] or '')}".strip()
        row = [addr, p["lot"] or "", p["plan"] or "", round(p["lot_area"] or 0), TEN.index(p["tenure_desc"]) if p["tenure_desc"] in TEN else 0, rs]
        (L["strata"] if p["cover_typ_desc"] == "Strata" else L["lots"]).append(row)
    L["tenure"] = TEN
    json.dump(L, open(os.path.join(out, "lots.json"), "w"), separators=(",", ":"))

    # ---- zoning ----
    F, src = load(raw, "zones"); sources["zones"] = src
    Z = {"codes": [], "zones": []}
    code = {}
    for f in F:
        p = f["properties"]
        rs = rings(f["geometry"], 0.3)
        if not rs:
            continue
        name = re.sub(r"^\S+ - ", "", p["zone_prec_desc"] or p["lvl2_zone"] or p["lvl1_zone"] or "")
        key = (p["zone_code"] or name, name, p["lvl2_zone"] or "", p["lvl1_zone"] or "")
        if key not in code:
            code[key] = len(Z["codes"]); Z["codes"].append(list(key))
        Z["zones"].append([code[key], rs])
    json.dump(Z, open(os.path.join(out, "zones.json"), "w"), separators=(",", ":"))

    # ---- overlays: flood planning, overland flow, heritage and character ----
    V = {"kinds": [], "polys": []}
    for name, group in [("river_flood", "fpa"), ("creek_flood", "fpa"), ("overland", "over"), ("heritage_state", "char"), ("heritage_local", "char"),
                        ("pre1911", "char"), ("character_traditional", "char"), ("character_house", "char")]:
        F, src = load(raw, name); sources[name] = src
        for f in F:
            p = f["properties"]
            rs = rings(f["geometry"], 0.6 if group != "char" else 0.2)
            if not rs:
                continue
            what = p["ovl2_desc"] or p["description"] or name
            if name == "heritage_state":
                what = "State heritage place"
            elif name == "pre1911":
                what = "Pre-1911 building"
            k = next((i for i, q in enumerate(V["kinds"]) if q[0] == group and q[1] == what), None)
            if k is None:
                k = len(V["kinds"]); V["kinds"].append([group, what])
            V["polys"].append([k, rs, p["description"] if p["description"] and p["description"] not in ("None",) and name.startswith("heritage") else ""])
    json.dump(V, open(os.path.join(out, "overlays.json"), "w"), separators=(",", ":"))

    # ---- power ----
    P = {"lines": [], "subs": [], "eas": []}
    F, src = load(raw, "hv_lines"); sources["hv_lines"] = src
    for f in F:
        for ln in lines_of(f["geometry"]):
            pts = [xz(*c[:2]) for c in ln]
            if len(pts) >= 2 and inside(pts):
                P["lines"].append(pack(rdp(pts, 0.5)))
    for name, key in [("hv_substations", "subs"), ("hv_easements", "eas")]:
        F, src = load(raw, name); sources[name] = src
        for f in F:
            P[key] += rings(f["geometry"], 0.3)
    json.dump(P, open(os.path.join(out, "power.json"), "w"), separators=(",", ":"))

    # ---- water and sewer: Urban Utilities ----
    MATS = {"VC": "vitrified clay", "AC": "asbestos cement", "CI": "cast iron", "DI": "ductile iron", "EW": "earthenware", "SGW": "salt glazed ware",
            "PE": "polyethylene", "HDPE": "HDPE", "MDPE": "MDPE", "PVC": "PVC", "UPVC": "uPVC", "MPVC": "PVC-M", "OPVC": "PVC-O", "ABS": "ABS", "GRP": "GRP",
            "MS": "mild steel", "SS": "stainless steel", "GI": "galvanised iron", "CU": "copper", "RC": "reinforced concrete", "UC": "concrete", "PP": "polypropylene",
            "PCR": "polycrete", "BC": "box culvert", "LEAD": "lead", "AQPI": "relined", "PRLN": "relined"}
    mat_list = [""]
    def mat(code):
        name = MATS.get(code or "", "")
        if name not in mat_list:
            mat_list.append(name)
        return mat_list.index(name)
    OWNERS = ["QUU", "PRIV", "DEV"]
    own = lambda o: OWNERS.index(o) if o in OWNERS else 0
    U = {"sewer": {"mains": [], "rising": [], "holes": [], "pumps": [], "conn": []}, "water": {"mains": [], "hydrants": [], "valves": [], "conn": [], "places": []}}
    def lines(name):
        F, src = load(raw, name); sources[name] = src
        for f in F:
            for ln in lines_of(f["geometry"]):
                pts = [xz(*c[:2]) for c in ln]
                if len(pts) >= 2 and inside(pts):
                    yield f["properties"], pts
    def points(name):
        F, src = load(raw, name); sources[name] = src
        for f in F:
            g = f["geometry"]
            if not g:
                continue
            c = g["coordinates"] if g["type"] == "Point" else g["coordinates"][0] if g["type"] == "MultiPoint" else None
            if c is None and g["type"] == "Polygon":
                r = g["coordinates"][0]; c = [sum(q[0] for q in r) / len(r), sum(q[1] for q in r) / len(r)]
            if c is None:
                continue
            x, z = xz(*c[:2])
            if abs(x) <= HALF and abs(z) <= HALF:
                yield f["properties"], x, z
    for p, pts in lines("uu_sewer_gravity"):
        if p.get("STATUS") not in (None, "ASCON", "ASDES", "REH") or p.get("SUBTYPECD") in (21205,):
            continue
        sub = 1 if p.get("SUBTYPECD") == 21201 else 0 if p.get("SUBTYPECD") == 21202 else 2
        dia = p.get("DIAMETER") if isinstance(p.get("DIAMETER"), int) and 0 < p["DIAMETER"] <= 5000 else 0
        U["sewer"]["mains"].append([sub, dia, mat(p.get("MATERIAL")), cm(num(p.get("USIL"), -20, 120)), cm(num(p.get("DSIL"), -20, 120)), own(p.get("OWNER")), pack(rdp(pts, 0.1))])
    for p, pts in lines("uu_sewer_pressure"):
        dia = p.get("DIAMETER") if isinstance(p.get("DIAMETER"), int) and 0 < p["DIAMETER"] <= 5000 else 0
        U["sewer"]["rising"].append([dia, mat(p.get("MATERIAL")), pack(rdp(pts, 0.1))])
    for p, x, z in points("uu_sewer_manholes"):
        U["sewer"]["holes"] += [round(x * 10), round(z * 10), cm(num(p.get("DEPTH"), 0.05, 15)), cm(num(p.get("IL"), -20, 120)), 1 if p.get("SUBTYPECD") == 22202 else 0]
    for p, x, z in points("uu_sewer_pumps"):
        U["sewer"]["pumps"] += [round(x * 10), round(z * 10)]
    for p, pts in lines("uu_sewer_services"):
        if p.get("SUBTYPECD") == 21301:
            U["sewer"]["conn"].append(pack(rdp(pts, 0.1)))
    for p, pts in lines("uu_water_mains"):
        if p.get("SUBTYPECD") == 11104:
            continue
        sub = 1 if p.get("SUBTYPECD") == 11102 else 0 if p.get("SUBTYPECD") == 11103 else 2
        dia = p.get("DIAMETER") if isinstance(p.get("DIAMETER"), int) and 0 < p["DIAMETER"] <= 5000 else 0
        U["water"]["mains"].append([sub, 0 if p.get("WATERTYPE") in (None, "POT") else 1, dia, mat(p.get("MATERIAL")), own(p.get("OWNER")), pack(rdp(pts, 0.1))])
    for p, x, z in points("uu_water_hydrants"):
        U["water"]["hydrants"] += [round(x * 10), round(z * 10), 1 if p.get("SUBTYPECD") == 12302 else 0]
    for p, x, z in points("uu_water_valves"):
        U["water"]["valves"] += [round(x * 10), round(z * 10), p.get("DIAMETER") if isinstance(p.get("DIAMETER"), int) and 0 < p["DIAMETER"] <= 5000 else 0]
    for p, pts in lines("uu_water_services"):
        U["water"]["conn"].append(pack(rdp(pts, 0.1)))
    for name, kind in [("uu_water_reservoirs", "Reservoir"), ("uu_water_pumps", "Water pump station")]:
        for p, x, z in points(name):
            U["water"]["places"].append([round(x * 10), round(z * 10), kind + (": " + title(p["NAME"]) if p.get("NAME") else "")])
    U["materials"] = mat_list
    json.dump(U, open(os.path.join(out, "uu.json"), "w"), separators=(",", ":"))

    idx = {"v": 1, "built": date.today().isoformat(), "scale": 10, "council": "Brisbane City Council",
           "sources": {k: {"dataset": v.get("dataset"), "asAt": (v.get("modified") or "")[:10], "licence": v.get("licence")} for k, v in sources.items()}}
    json.dump(idx, open(os.path.join(out, "index.json"), "w"), indent=1)
    for n in ["storm", "lots", "zones", "overlays", "power", "uu"]:
        print(f"{n}.json {os.path.getsize(os.path.join(out, n + '.json')) / 1024:.0f} KB")
    print("pipes", len(S["pipes"]), "gullies", len(S["gullies"]) // 4, "holes", len(S["holes"]) // 5, "lots", len(L["lots"]), "strata", len(L["strata"]),
          "easements", len(L["eas"]), "zones", len(Z["zones"]), "overlays", len(V["polys"]), "power lines", len(P["lines"]))
    print("sewer mains", len(U["sewer"]["mains"]), "rising", len(U["sewer"]["rising"]), "manholes", len(U["sewer"]["holes"]) // 5, "sewer connections", len(U["sewer"]["conn"]),
          "water mains", len(U["water"]["mains"]), "hydrants", len(U["water"]["hydrants"]) // 3, "valves", len(U["water"]["valves"]) // 3, "water connections", len(U["water"]["conn"]), "places", U["water"]["places"])


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
