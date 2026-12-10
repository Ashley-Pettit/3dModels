#!/usr/bin/env python3
"""Build Explore Inverloch's Services layers (South Gippsland Water's water mains and the hydrants) from published data.

Ash, 10 December 2026: "Can you add pipes and satellite into Inverloch?". What's published for Inverloch is the water network
only: South Gippsland Water's mains and the town's hydrants, as the CFA's hydrant map serves them. South Gippsland Water doesn't
publish its sewers, and no open stormwater or street power data was found, so those themes aren't offered here.

Usage: python3 tools/services/inverloch.py fetch RAW_DIR      (about 10 seconds)
       python3 tools/services/inverloch.py build RAW_DIR [OUT_DIR]   (OUT_DIR defaults to town3d/inverloch/services)

The tiles, index.json and the rest are the same shapes as Logan's (tools/services/build.py, whose helpers this uses), in
the Inverloch model's coordinates (town3d/town.json's meta), so the same services.mjs reads them.
"""
import collections
import datetime
import json
import math
import os
import sys
import urllib.parse
import urllib.request

here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
import build as B  # noqa: E402  (Logan's builder: its helpers, pointed at Inverloch's model below)

root = os.path.dirname(os.path.dirname(here))
META = json.load(open(os.path.join(root, "town3d", "town.json"), encoding="utf-8"))["meta"]
B.META, B.HALF = META, (META["size"][0] / 2, META["size"][1] / 2)
SRC = "https://maps.cfa.vic.gov.au/arcgis/rest/services/MOLViewer/hydrants/MapServer"
LAYERS = {"water_pipes": 15, "water_hydrants": 0}  # South Gippsland Water (Water Mains); Hydrants (Vicmap, the water authorities')


def fetch(raw):
    os.makedirs(raw, exist_ok=True)
    x0, y0, x1, y1 = META["bbox"]
    for name, layer in LAYERS.items():
        feats, off = [], 0
        while True:
            q = urllib.parse.urlencode({"where": "1=1", "geometry": f"{x0},{y0},{x1},{y1}", "geometryType": "esriGeometryEnvelope", "inSR": 4326,
                                        "outSR": 4326, "spatialRel": "esriSpatialRelIntersects", "outFields": "*", "resultOffset": off,
                                        "resultRecordCount": 1000, "orderByFields": "OBJECTID", "f": "json"})
            d = json.load(urllib.request.urlopen(f"{SRC}/{layer}/query?{q}", timeout=90))
            if "error" in d:
                raise SystemExit(f"{name}: {d['error']}")
            feats += d.get("features", [])
            if len(d.get("features", [])) < 1000:
                break
            off += 1000
        json.dump({"features": feats, "fetched": datetime.date.today().isoformat()}, open(os.path.join(raw, name + ".json"), "w"))
        print(name, len(feats))


USE = {"RETM": "Reticulation", "TRUM": "Trunk", "SM": "Service"}
MAT = {"AC": "AC (asbestos cement)", "PVC": "PVC", "UPVC": "PVC-U", "MPVC": "PVC-M", "COP": "Copper", "PE": "PE", "DICL": "DICL (ductile iron, cement lined)",
       "DI": "Ductile iron", "BB": "Black brute (poly)", "RC": "Reinforced concrete", "GAL": "Galvanised steel", "CONC": "Concrete", "CI": "Cast iron", "CICL": "Cast iron, cement lined"}
OWN = {"SGW": "South Gippsland Water", "PRIVATE": "Private"}


def build(raw, out):
    pipes = json.load(open(os.path.join(raw, "water_pipes.json")))
    hyd = json.load(open(os.path.join(raw, "water_hydrants.json")))
    fetched = pipes.get("fetched", "")
    looks = {k: B.Look() for k in ("use", "mat", "own")}
    rows = []
    for f in pipes["features"]:
        a = f["attributes"]
        if B.text(a.get("Servstat")) != "IS":  # (in service only: OS is out of service)
            continue
        vals = {"use": USE.get(B.text(a.get("UNITTYPE")), B.text(a.get("UNITTYPE"))), "dia": B.dia(a.get("PIPEDIA")),
                "mat": MAT.get(B.text(a.get("PIPETYPE")), B.text(a.get("PIPETYPE"))), "year": B.year(a.get("INSTDATE")),
                "own": OWN.get(B.text(a.get("OWN")), B.text(a.get("OWN")).title())}
        geoms = [g for g in B.paths(f) if any(B.inside(*p) for p in g)]
        if not geoms:
            continue
        for k in looks:
            looks[k].add(vals[k])
        rows.append((vals, geoms))
    for L in looks.values():
        L.done()
    tiles, overview, n, km = collections.defaultdict(dict), {}, 0, 0.0
    for vals, geoms in rows:
        packed = [looks["use"](vals["use"]), vals["dia"], looks["mat"](vals["mat"]), vals["year"], looks["own"](vals["own"])]
        n += 1
        for pts in geoms:
            km += B.length(pts) / 1000
            for (tx, tz), parts in B.split(B.simplify(pts, 0.2)).items():
                for part in parts:
                    flat = B.pack(part, tx * B.TILE, tz * B.TILE, B.SCALE, 0, B.TILE * B.SCALE)
                    if flat:
                        tiles[("w", tx, tz)].setdefault("wp", []).append(packed + [flat])
            if vals["use"] == "Trunk" or vals["dia"] >= 300:
                flat = B.pack(B.simplify(pts, 3.0), 0, 0, 1)
                if flat:
                    overview.setdefault("wp", []).append([vals["dia"], flat])
    hn = 0
    for f in hyd["features"]:
        p = B.point(f)
        if not p or not B.inside(*p):
            continue
        x, z = p
        tx, tz = math.floor(x / B.TILE), math.floor(z / B.TILE)
        tiles[("w", tx, tz)].setdefault("wh", []).extend([int(round((x - tx * B.TILE) * B.SCALE)), int(round((z - tz * B.TILE) * B.SCALE)), 1, 0])
        hn += 1
    os.makedirs(os.path.join(out, "w"), exist_ok=True)
    for fn in os.listdir(os.path.join(out, "w")):
        os.remove(os.path.join(out, "w", fn))
    listing = []
    for (theme, tx, tz), data in sorted(tiles.items()):
        open(os.path.join(out, theme, f"{tx}_{tz}.json"), "w").write(json.dumps(data, separators=(",", ":")))
        listing.append(f"{tx}_{tz}")
    open(os.path.join(out, "overview.json"), "w").write(json.dumps({"lines": overview}, separators=(",", ":")))
    open(os.path.join(out, "facilities.json"), "w").write(json.dumps({"fac": []}))
    open(os.path.join(out, "energy.json"), "w").write(json.dumps({"lines": [], "subs": [], "plants": [], "pipes": []}))
    index = {
        "v": 1, "built": fetched or datetime.date.today().isoformat(), "tile": B.TILE, "scale": B.SCALE,
        # (for services.mjs: whose network it is, no See the pipes page, and Victoria's own notes)
        "org": "South Gippsland Water", "ar": False, "eo": False,
        "notes": ["Sewers aren't published by South Gippsland Water, and no open stormwater, street power, phone or nbn data was found for Inverloch.",
                  "Water mains and hydrants are South Gippsland Water's, as published on the CFA's hydrant map. Hydrant positions are Vicmap's."],
        "themes": [{"id": "w", "name": "Water", "what": "Mains and hydrants", "source": "South Gippsland Water's water mains and the hydrants, from the CFA's hydrant map", "asAt": fetched}],
        "layers": {"wp": {"theme": "w", "kind": "line", "name": "Water main", "fields": ["use", "dia", "mat", "year", "own"], "look": {k: L.words for k, L in looks.items()}},
                   "wh": {"theme": "w", "kind": "point", "name": "Hydrant", "fields": ["use", "dia"], "look": {"use": ["", "Hydrant"]}}},
        "stats": {"wp": {"count": n, "km": round(km)}, "wh": {"count": hn}}, "tiles": {"w": listing},
        "energy": {"lines": 0, "subs": 0, "plants": 0, "pipes": 0}, "facilities": {},
    }
    open(os.path.join(out, "index.json"), "w").write(json.dumps(index, separators=(",", ":")))
    print(f"water mains: {n} ({km:.0f} km), hydrants: {hn}, tiles: {len(listing)}, trunk mains in overview: {len(overview.get('wp', []))}")


if __name__ == "__main__":
    what, raw = sys.argv[1], sys.argv[2]
    if what == "fetch":
        fetch(raw)
    else:
        build(raw, sys.argv[3] if len(sys.argv) > 3 else os.path.join(root, "town3d", "inverloch", "services"))
