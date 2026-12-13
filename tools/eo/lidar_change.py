#!/usr/bin/env python3
"""Ground change between Queensland's LiDAR surveys of Logan, over the Logan 3D model's box.

Reads the 1 m ground models (DTMs) from Queensland's public elevation service, resampled to 4096 x 3456 (about 13 m), and
writes change-<from>-<to>.png: 0 where either survey is missing, otherwise 128 + the change in decimetres (clipped to
+-12.7 m). Run from the repository root:

    python3 tools/eo/lidar_change.py town3d/logan/eo 2009 2017 2023
"""
import io, json, sys
import numpy as np, rasterio, requests
from PIL import Image

SERVICE = "https://spatial-img.information.qld.gov.au/arcgis/rest/services/Elevation/DEM_TimeSeries_AllUsers/ImageServer"
BBOX = [152.775, -27.965, 153.315, -27.56]
W, H = 4096, 3456
IDS = {2009: 333, 2013: 334, 2017: 335, 2021: 336, 2023: 337}  # the service's Logan LGA surveys (objectid)


def part(year, bb, w, h):
    p = {"bbox": ",".join(map(str, bb)), "bboxSR": 4326, "imageSR": 4326, "size": f"{w},{h}", "format": "tiff", "pixelType": "F32",
         "noData": -9999, "interpolation": "RSP_BilinearInterpolation", "f": "image",
         "mosaicRule": json.dumps({"mosaicMethod": "esriMosaicLockRaster", "lockRasterIds": [IDS[year]]})}
    r = requests.get(SERVICE + "/exportImage", params=p, timeout=900); r.raise_for_status()
    with rasterio.open(io.BytesIO(r.content)) as d:
        return d.read(1)


def ground(year, n=4):  # the service limits an image's size, so it's fetched in n x n pieces
    a = np.zeros((H, W), "float32"); x0, y0, x1, y1 = BBOX; tw, th = W // n, H // n
    for j in range(n):
        for i in range(n):
            bb = [x0 + (x1 - x0) * i / n, y1 - (y1 - y0) * (j + 1) / n, x0 + (x1 - x0) * (i + 1) / n, y1 - (y1 - y0) * j / n]
            a[j * th:(j + 1) * th, i * tw:(i + 1) * tw] = part(year, bb, tw, th)
    a[(a < -50) | (a > 2000)] = np.nan
    return a


if __name__ == "__main__":
    out, years = sys.argv[1], [int(y) for y in sys.argv[2:]]
    g = {y: ground(y) for y in years}
    for i, y0 in enumerate(years):
        for y1 in years[i + 1:]:
            d = g[y1] - g[y0]
            v = np.clip(np.round(np.nan_to_num(d) * 10), -127, 127) + 128
            v[~np.isfinite(d)] = 0
            Image.fromarray(v.astype("uint8"), "L").save(f"{out}/change-{y0}-{y1}.png", optimize=True)
            print(y0, y1, "median", float(np.nanmedian(d)))
