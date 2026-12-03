#!/usr/bin/env python3
"""Build Explore Logan's Street, and Parks and paths, layers from Logan City Council's published map data.

Usage: python3 tools/services/street.py RAW_DIR [OUT_DIR]      (OUT_DIR defaults to town3d/logan/services)

It fetches its own layers into RAW_DIR first (as fetch.py does: a layer already there is left alone), then writes:
  k/TX_TZ.json   Street: streetlights (Energex's and council's), council's bus stops, traffic signals and footpaths
  p/TX_TZ.json   Parks and paths: public toilets, and the bike and walking trails council manages
and adds the two themes, their layers and their tiles to index.json, keeping everything else in it (build.py keeps them in turn).
Tiles are the same 1024 m squares as the pipes', read the same way by services.mjs.

Everything written is published data moved into the model's coordinates: nothing is generated or guessed. What a source leaves blank
stays blank. None of these layers states a licence: like the rest of Logan's Services they show to Ash only (README.md).
"""
import collections
import datetime
import json
import math
import os
import re
import sys

here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
import build as B  # noqa: E402  (its helpers: the model's projection, tiles, packing, look-up lists; it reads the same arguments)
import fetch as FE  # noqa: E402

LCC = FE.LCC
FE.LAYERS.update({
    "lights_energex": (LCC + "Energex_LCC_Streetlights/FeatureServer/1", "SITE_REF", False),
    "lights_council": (LCC + "LCC_Lights/FeatureServer/1", "Usage,Type,MountingHeight_m,LampType,Wattage,Owner,Construction_Date", False),
    "bus_stops": (LCC + "Bus_Shelters/FeatureServer/0", "BusStopType,MarkerName,Street,Suburb", False),
    "signals": (LCC + "TrafficSignals_Aug2018/FeatureServer/0", "Controller_No,Location", False),
    "footpaths": (LCC + "RIP_FOOTPATH/FeatureServer/0", "INV_TYPE_CODE,DIMENSION,INSTALL_DATE,Asset_Sub_Type", False),
    "toilets": (LCC + "LCC_Toilets/FeatureServer/0", "FacilityType,Address1,Town", False),
    "trails": (LCC + "LCC_Bike_Trails_WFL1/FeatureServer/22", "Trail_Name,Park_Name,Access_Status,Length_m,Designated_Use,Difficulty", False),
})
text, num, year = B.text, B.num, B.year
# a footpath's surface, from council's inventory codes where the code is plain (the code itself where it isn't: STCO)
SURFACE = {"CON": "concrete", "AC": "asphalt", "EXCO": "exposed aggregate concrete", "PV": "pavers", "TIMB": "timber"}
SUB = {"FOOTPATH": "Footpath", "FPTH": "Footpath", "SHARED PATH": "Shared path"}
TRAIL_OPEN = {"O": "Open", "C": "Closed"}  # (a third code, F, isn't explained anywhere: left blank)


def pole(v):
    """Energex's pole number (the one to give when reporting a streetlight that's out): its letters, its number, and which light on
    the pole where it has more than one ("P12345-B")."""
    m = re.fullmatch(r"([A-Z]{1,2})(\d{1,9})(?:-([A-Z0-9]{1,3}))?", text(v))
    return (m.group(1), int(m.group(2)), m.group(3) or "") if m else ("", 0, "")


def width_cm(v):
    n = num(v, 100)
    return n if n and 30 <= n <= 1500 else 0


def mount_dm(v):
    n = num(v, 10)
    return n if n and 20 <= n <= 300 else 0


def watts(v):
    n = num(v)
    return n if n and 0 < n <= 2000 else 0


# (id, theme, source, name, fields, read, hw: half a ribbon's width in metres, for a line)
LINES = [
    ("kf", "k", "footpaths", "Footpath", [("mat", "look"), ("w", "n"), ("year", "n"), ("sub", "look")],
     lambda a: [SURFACE.get(text(a.get("INV_TYPE_CODE")), text(a.get("INV_TYPE_CODE"))), width_cm(a.get("DIMENSION")), year(a.get("INSTALL_DATE")),
                SUB.get(text(a.get("Asset_Sub_Type")).upper(), text(a.get("Asset_Sub_Type")).capitalize())]),
    ("pr", "p", "trails", "Bike or walking trail", [("name", "look"), ("park", "look"), ("use", "look"), ("diff", "look"), ("open", "look"), ("len", "n")],
     lambda a: [a.get("Trail_Name"), a.get("Park_Name"), a.get("Designated_Use"), a.get("Difficulty"), TRAIL_OPEN.get(text(a.get("Access_Status")), ""),
                num(a.get("Length_m")) or 0]),
]
POINTS = [
    ("kl", "k", "lights_energex", "Streetlight (Energex)", [("pp", "look"), ("pole", "n"), ("ps", "look")], lambda a: list(pole(a.get("SITE_REF")))),
    ("kc", "k", "lights_council", "Council light", [("use", "look"), ("type", "look"), ("lamp", "look"), ("watt", "n"), ("ht", "n"), ("year", "n")],
     lambda a: [a.get("Usage"), a.get("Type"), a.get("LampType"), watts(a.get("Wattage")), mount_dm(a.get("MountingHeight_m")), year(a.get("Construction_Date"))]),
    ("kb", "k", "bus_stops", "Bus stop", [("name", "look"), ("type", "look"), ("st", "look")],
     lambda a: [a.get("MarkerName"), a.get("BusStopType"), ", ".join(w for w in (text(a.get("Street")), text(a.get("Suburb"))) if w)]),
    ("kg", "k", "signals", "Traffic signals", [("loc", "look"), ("ctl", "n")], lambda a: [a.get("Location"), num(a.get("Controller_No")) or 0]),
    ("pt", "p", "toilets", "Public toilet", [("kind", "look"), ("adr", "look")],
     lambda a: [a.get("FacilityType"), ", ".join(w for w in (text(a.get("Address1")), text(a.get("Town"))) if w)]),
]
THEMES = [
    ("k", "Street", "Logan City Council's published map data: streetlights (Energex's, and council's own), bus stops, traffic signals (August 2018), footpaths"),
    ("p", "Parks and paths", "Logan City Council's published map data: public toilets, and the bike and walking trails council manages"),
]


def main():
    raw, out = B.raw, B.out
    os.makedirs(raw, exist_ok=True)
    for n in ("lights_energex", "lights_council", "bus_stops", "signals", "footpaths", "toilets", "trails"):
        print(n, FE.fetch_layer(raw, n), flush=True)
    for t, _, _ in THEMES:
        B.shutil.rmtree(os.path.join(out, t), ignore_errors=True)
    tiles = collections.defaultdict(dict)
    layers, stats, as_at, fetched = {}, {}, {}, ""
    for lid, theme, src, name, fields, read in LINES + POINTS:
        is_line = lid in {L[0] for L in LINES}
        d = B.load(src)
        as_at[theme] = max(as_at.get(theme, ""), B.edited(d))
        fetched = max(fetched, d.get("fetched", ""))
        looks = {f: B.Look() for f, kind in fields if kind == "look"}
        rows = []
        for f in d["features"]:
            a = f.get("attributes") or {}
            vals = read(a)
            geoms = list(B.paths(f)) if is_line else [B.point(f)]
            geoms = [g for g in geoms if g and (any(B.inside(*p) for p in g) if is_line else B.inside(*g))]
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
                    km += B.length(pts) / 1000
                    for (tx, tz), parts in B.split(B.simplify(pts, 0.2)).items():
                        for part in parts:
                            flat = B.pack(part, tx * B.TILE, tz * B.TILE, B.SCALE, 0, B.TILE * B.SCALE)
                            if flat:
                                tiles[(theme, tx, tz)].setdefault(lid, []).append(packed + [flat])
            else:
                x, z = geoms[0]
                tx, tz = math.floor(x / B.TILE), math.floor(z / B.TILE)
                tiles[(theme, tx, tz)].setdefault(lid, []).extend([int(round((x - tx * B.TILE) * B.SCALE)), int(round((z - tz * B.TILE) * B.SCALE))] + packed)
        layers[lid] = {"theme": theme, "kind": "line" if is_line else "point", "name": name, "fields": [f for f, _ in fields], "look": {f: L.words for f, L in looks.items()}}
        stats[lid] = {"count": n, **({"km": round(km)} if is_line else {})}
        print(f"{lid} {name}: {n} kept of {len(d['features'])}" + (f", {km:.0f} km" if is_line else ""), flush=True)
    listing, size = collections.defaultdict(list), 0
    for (theme, tx, tz), data in sorted(tiles.items()):
        os.makedirs(os.path.join(out, theme), exist_ok=True)
        s = json.dumps(data, separators=(",", ":"))
        open(os.path.join(out, theme, f"{tx}_{tz}.json"), "w").write(s)
        listing[theme].append(f"{tx}_{tz}")
        size += len(s)
    path = os.path.join(out, "index.json")
    index = json.load(open(path))
    built = fetched or datetime.date.today().isoformat()
    mine = {t for t, _, _ in THEMES}
    index["themes"] = [t for t in index["themes"] if t["id"] not in mine] + [{"id": t, "name": nm, "source": s, "asAt": as_at.get(t, ""), "built": built} for t, nm, s in THEMES]
    index["layers"] = {k: v for k, v in index["layers"].items() if v["theme"] not in mine} | layers
    index["stats"] = {k: v for k, v in index.get("stats", {}).items() if k in index["layers"]} | stats
    index["tiles"] = {k: v for k, v in index["tiles"].items() if k not in mine} | dict(listing)
    open(path, "w").write(json.dumps(index, separators=(",", ":")))
    print(f"tiles: {sum(len(v) for v in listing.values())} files, {size / 1e6:.1f} MB; " + ", ".join(f"{t} {len(v)}" for t, v in listing.items()))
    print("as at:", as_at)


if __name__ == "__main__":
    main()
