#!/usr/bin/env python3
"""Download the source data for Explore Moorooka's Council menu into a cache folder (not committed).

Usage: python3 tools/council/fetch.py RAW_DIR

Every layer is Brisbane City Council open data (data.brisbane.qld.gov.au), Creative Commons Attribution 4.0. Each is
asked for within the Moorooka model's box (town3d/moorooka/town.json, meta.bbox) and a little round it, as GeoJSON.
A layer already in RAW_DIR is left alone, so delete a file there to fetch it again.
"""
import json
import os
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

API = "https://data.brisbane.qld.gov.au/api/explore/v2.1/catalog/datasets/"
BOX = (153.00914, -27.5495, 153.04254, -27.51972)  # west, south, east, north (town.json meta.bbox)
PAD = 0.004  # about 400 m more each way, so a pipe or a lot that crosses the edge comes in whole
LAYERS = {
    "storm_pipes": "stormwater-pipe-existing",
    "storm_gullies": "stormwater-gully-existing",
    "storm_manholes": "stormwater-manhole-existing",
    "storm_ends": "stormwater-end-structures-existing",
    "storm_drains": "stormwater-surface-drain-existing",
    "storm_devices": "stormwater-quality-improvement-device-existing",
    "culverts": "structures-culvert",
    "lots": "property-boundaries-parcel",
    "zones": "cp14-zoning-overlay",
    "overland": "cp14-flood-overlay-overland-flow",
    "creek_flood": "cp14-flood-overlay-creek-waterway-flood-planning-area",
    "river_flood": "cp14-flood-overlay-brisbane-river-flood-planning-area",
    "heritage_local": "cp14-heritage-overlay-local-heritage-area",
    "heritage_state": "cp14-heritage-overlay-state-heritage-area",
    "character_house": "cp14-dwelling-house-character-overlay",
    "character_traditional": "cp14-traditional-building-character-overlay",
    "pre1911": "cp14-pre-1911-building-overlay",
    "hv_lines": "cp14-regional-infrastructure-corridors-substations-high-voltage-powerline",
    "hv_substations": "cp14-regional-infrastructure-corridors-substations-high-voltage-substations",
    "hv_easements": "cp14-regional-infrastructure-corridors-substations-high-voltage-easements",
}
UA = {"User-Agent": "explore-moorooka-council-build"}


def geofield(ds):
    with urllib.request.urlopen(urllib.request.Request(API + ds, headers=UA), timeout=60) as r:
        meta = json.load(r)
    for f in meta["fields"]:
        if f["type"] == "geo_point_2d":
            return f["name"], meta
    raise RuntimeError(ds + ": no point field")


def fetch(raw, name, ds):
    out = os.path.join(raw, name + ".geojson")
    if os.path.exists(out):
        return name, "kept"
    pt, meta = geofield(ds)
    w, s, e, n = BOX[0] - PAD, BOX[1] - PAD, BOX[2] + PAD, BOX[3] + PAD
    q = urllib.parse.urlencode({"where": f"in_bbox({pt}, {s}, {w}, {n}, {e})"})
    for k in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(f"{API}{ds}/exports/geojson?{q}", headers=UA), timeout=300) as r:
                data = json.load(r)
            break
        except Exception:
            if k == 4:
                raise
            time.sleep(3 + 4 * k)
    data["source"] = {"dataset": ds, "modified": meta["metas"]["default"].get("modified"), "licence": meta["metas"]["default"].get("license")}
    json.dump(data, open(out, "w"))
    return name, len(data["features"])


if __name__ == "__main__":
    raw = sys.argv[1]
    os.makedirs(raw, exist_ok=True)
    with ThreadPoolExecutor(4) as ex:
        for name, got in ex.map(lambda kv: fetch(raw, *kv), LAYERS.items()):
            print(f"{name:24} {got}")
