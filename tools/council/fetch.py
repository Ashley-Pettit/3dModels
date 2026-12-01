#!/usr/bin/env python3
"""Download the source data for Explore Moorooka's Layers menu into a cache folder (not committed).

Usage: python3 tools/council/fetch.py RAW_DIR

Brisbane City Council open data (data.brisbane.qld.gov.au, Creative Commons Attribution 4.0), and Urban Utilities' water and sewer. Each is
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
# Water and sewer: Urban Utilities' "GIS Open Data" feature services (ArcGIS Online, public; "© Urban Utilities"; the item's terms of
# use say only "a place holder for terms and conditions of using QUU Open Data"), asked for inside the same box
UU = "https://services3.arcgis.com/ocUCNI2h4moKOpKX/arcgis/rest/services/"
UU_LAYERS = {
    "uu_sewer_gravity": "UU_Sewer_OpenData/FeatureServer/18",
    "uu_sewer_pressure": "UU_Sewer_OpenData/FeatureServer/25",
    "uu_sewer_manholes": "UU_Sewer_OpenData/FeatureServer/20",
    "uu_sewer_pumps": "UU_Sewer_OpenData/FeatureServer/27",
    "uu_sewer_services": "UU_Sewer_OpenData/FeatureServer/30",
    "uu_water_mains": "UU_Water_OpenData/FeatureServer/21",
    "uu_water_hydrants": "UU_Water_OpenData/FeatureServer/15",
    "uu_water_valves": "UU_Water_OpenData/FeatureServer/33",
    "uu_water_services": "UU_Water_OpenData/FeatureServer/28",
    "uu_water_reservoirs": "UU_Water_OpenData/FeatureServer/25",
    "uu_water_pumps": "UU_Water_OpenData/FeatureServer/24",
}


def fetch_uu(raw, name, layer):
    """An Urban Utilities layer within the box, 1,000 at a time, as GeoJSON in longitude and latitude."""
    out = os.path.join(raw, name + ".geojson")
    if os.path.exists(out):
        return name, "kept"
    env = json.dumps({"xmin": BOX[0] - PAD, "ymin": BOX[1] - PAD, "xmax": BOX[2] + PAD, "ymax": BOX[3] + PAD, "spatialReference": {"wkid": 4326}})
    feats, off = [], 0
    while True:
        q = urllib.parse.urlencode({"where": "1=1", "outFields": "*", "geometry": env, "geometryType": "esriGeometryEnvelope", "inSR": 4326,
                                    "spatialRel": "esriSpatialRelIntersects", "outSR": 4326, "resultOffset": off, "resultRecordCount": 1000, "orderByFields": "OBJECTID", "f": "geojson"})
        with urllib.request.urlopen(urllib.request.Request(f"{UU}{layer}/query?{q}", headers=UA), timeout=120) as r:
            d = json.load(r)
        got = d.get("features", [])
        feats += got
        if len(got) < 1000:
            break
        off += 1000
    with urllib.request.urlopen(urllib.request.Request(f"{UU}{layer}?f=json", headers=UA), timeout=60) as r:
        meta = json.load(r)
    edit = (meta.get("editingInfo") or {}).get("dataLastEditDate")
    src = {"dataset": "Urban Utilities GIS Open Data: " + meta.get("name", layer), "url": UU + layer,
           "modified": time.strftime("%Y-%m-%d", time.gmtime(edit / 1000)) if edit else None, "licence": "© Urban Utilities (terms of use not yet published)"}
    json.dump({"type": "FeatureCollection", "features": feats, "source": src}, open(out, "w"))
    return name, len(feats)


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
        for name, got in ex.map(lambda kv: fetch_uu(raw, *kv), UU_LAYERS.items()):
            print(f"{name:24} {got}")
