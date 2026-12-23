#!/usr/bin/env python3
"""Fetches what the wider Inverloch is made from into a folder outside the repository (about 60 MB):

- OpenStreetMap (ODbL): roads, tracks, paths, steps, buildings, ponds, woods, car parks
- Geoscience Australia's 5 m LiDAR ground (CC BY 4.0), and its SRTM ground for the farmland the LiDAR doesn't reach
- Sentinel-2, 12 December 2026 (Copernicus, 10 m): the paddocks' colours, the scrub, the sand and the rock platforms
- Microsoft's building footprints (CDLA-Permissive-2.0), for buildings OpenStreetMap doesn't have

    pip install --break-system-packages numpy scipy pillow opencv-python-headless rasterio
    python3 tools/inverloch/wider/fetch.py /tmp/inv-wider
"""
import json, os, subprocess, sys, urllib.request
import numpy as np
from area import W, S, E, N, GW, GH
UA = "inverloch-3d-model/1.0"
DAY = "2026-12-12"

def get(url, out, *args):
    if not (os.path.exists(out) and os.path.getsize(out) > 300): subprocess.run(["curl", "-sS", "--fail", "--retry", "3", "-m", "240", "-A", UA, "-o", out, *args, url], check=True)

def wcs(service, crs, box, w, h, out):
    get(f"https://services.ga.gov.au/gis/services/{service}/MapServer/WCSServer", out, "-G", *sum((["--data-urlencode", q] for q in (
        "SERVICE=WCS", "VERSION=1.0.0", "REQUEST=GetCoverage", "COVERAGE=1", f"CRS={crs}", "BBOX=" + ",".join(map(str, box)), f"WIDTH={w}", f"HEIGHT={h}", "FORMAT=GeoTIFF")), []))

def main(raw):
    os.makedirs(raw, exist_ok=True); at = lambda f: os.path.join(raw, f)
    w0, s0, e0, n0 = 145.635, -38.700, 145.790, -38.600
    for i in range(6):
        for j in range(4):
            box = (w0 + (e0 - w0) * i / 6, s0 + (n0 - s0) * j / 4, w0 + (e0 - w0) * (i + 1) / 6, s0 + (n0 - s0) * (j + 1) / 4)
            get("https://api.openstreetmap.org/api/0.6/map?bbox=" + ",".join(f"{v:.5f}" for v in box), at(f"osm_{i}_{j}.xml"))
    wcs("DEM_LiDAR_5m_2025", "EPSG:4283", (W, S, E, N), GW, GH, at("lidar_ext.tif"))
    # (the SRTM in six pieces: asked for in one, the service sends other tiles where the sea is)
    lon, lat = np.linspace(W, E, 4), np.linspace(S, N, 3)
    for i in range(3):
        for j in range(2): wcs("DEM_SRTM_1Second_2024", "EPSG:4326", (lon[i], lat[j], lon[i + 1], lat[j + 1]), GW // 6, GH // 4, at(f"srtm_{i}_{j}.tif"))
    wcs("DEM_LiDAR_5m_2025", "EPSG:4283", (W, S, 145.700, -38.645), 1582, 1436, at("lidar_coast.tif"))
    get("https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv", at("links.csv"))
    for q in ("311223132", "311223133"):
        get(next(l for l in open(at("links.csv")) if l.startswith(f"Australia,{q},")).split(",")[2], at(f"ms_{q}.gz"))
    import rasterio
    from rasterio.enums import Resampling
    from rasterio.transform import from_bounds
    from rasterio.vrt import WarpedVRT
    out = at("s2.npy")
    if not os.path.exists(out):
        q = {"collections": ["sentinel-2-l2a"], "bbox": [W, S, E, N], "datetime": f"{DAY}T00:00:00Z/{DAY}T23:59:59Z", "limit": 9}
        r = urllib.request.Request("https://earth-search.aws.element84.com/v1/search", json.dumps(q).encode(), {"Content-Type": "application/json"})
        item = next(f for f in json.load(urllib.request.urlopen(r, timeout=60))["features"] if "55HCT" in f["id"]); bands = []
        ca = os.environ.get("CURL_CA_BUNDLE"); more = dict(CURL_CA_BUNDLE=ca, GDAL_CURL_CA_BUNDLE=ca) if ca else {}
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", **more):
            for b in ("red", "green", "blue", "nir"):
                with rasterio.open(item["assets"][b]["href"]) as src, WarpedVRT(src, crs="EPSG:4326", transform=from_bounds(W, S, E, N, GW * 2, GH * 2), width=GW * 2, height=GH * 2, resampling=Resampling.cubic) as v:
                    bands.append(v.read(1).astype("float32"))
        np.save(out, np.stack(bands, -1))
    print("fetched into", raw)

if __name__ == "__main__": main(sys.argv[1])
