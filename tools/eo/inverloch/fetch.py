"""Inverloch's Satellite layers: Sentinel-2 true colour and moisture (NDMI), and Landsat 8/9 surface temperature, over the Inverloch
model's whole box (town3d/town.json's meta bbox), in its own lon/lat grid (row 0 north), via Microsoft Planetary Computer.
The same recipes as Logan's (tools/eo/sentinel2.py, tools/eo/landsat.py). Ash, 10 December 2026: "Can you add pipes and satellite
into Inverloch?".

    pip install --break-system-packages pystac-client planetary-computer odc-stac
    python3 tools/eo/inverloch/fetch.py town3d/inverloch/eo      (about 5 minutes; writes the pictures and eo.json)
"""
import json, os, sys
import numpy as np, pystac_client, planetary_computer as pc, odc.stac
from odc.geo.geobox import GeoBox
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
BBOX = json.load(open(os.path.join(ROOT, "town3d", "town.json")))["meta"]["bbox"]
S2 = ["2019-08-31", "2020-11-08", "2022-01-22", "2023-01-27", "2024-10-03", "2025-08-19", "2026-10-18"]  # clear days (under 3% cloud)
LS = ["2019-01-28", "2021-02-18", "2024-02-11", "2024-12-19", "2026-01-07", "2026-09-20"]
cat = pystac_client.Client.open("https://planetarycomputer.microsoft.com/api/stac/v1", modifier=pc.sign_inplace)
gb = lambda w, h: GeoBox.from_bbox(BBOX, crs="EPSG:4326", shape=(h, w))
W, H = 1600, 1376  # (5 m: the 10 m bands read smoothly)


def s2(day, out):
    items = cat.search(collections=["sentinel-2-l2a"], bbox=BBOX, datetime=day).item_collection()
    off = 1000 if day >= "2022-01-25" else 0
    ds = odc.stac.load(items, bands=["B04", "B03", "B02"], geobox=gb(W, H), groupby="solar_day", resampling="bilinear", fail_on_error=False).isel(time=0).compute()
    rgb = np.stack([ds[b].values.astype("float32") for b in ["B04", "B03", "B02"]], -1)
    nod = (rgb == 0).all(-1)
    img = np.clip(np.clip((rgb - off) / 10000.0, 0, 1) * 3.8, 0, 1) ** (1 / 1.5)
    img = (img * 255 + 0.5).astype("uint8"); img[nod] = 0
    Image.fromarray(img).save(f"{out}/sat-{day}.webp", quality=84, method=6)
    ds2 = odc.stac.load(items, bands=["B8A", "B11", "SCL"], geobox=gb(W // 2, H // 2), groupby="solar_day", resampling={"SCL": "nearest", "*": "bilinear"}, fail_on_error=False).isel(time=0).compute()
    n, s, scl = ds2["B8A"].values.astype("float32") - off, ds2["B11"].values.astype("float32") - off, ds2["SCL"].values
    with np.errstate(invalid="ignore", divide="ignore"):
        ndmi = (n - s) / (n + s)
    bad = ~np.isfinite(ndmi) | np.isin(scl, [0, 1, 3, 6, 8, 9, 10]) | (ds2["B8A"].values == 0)  # (6: water, left clear)
    v = np.clip(np.round((np.clip(ndmi, -1, 1) + 1) * 127), 0, 254).astype("uint8") + 1; v[bad] = 0
    Image.fromarray(v, "L").save(f"{out}/wet-{day}.png", optimize=True)
    ok = ndmi[~bad]
    print(day, "s2 no data", round(float(nod.mean()), 4), flush=True)
    return {"d": day, "p5": round(float(np.percentile(ok, 5)), 3), "p50": round(float(np.percentile(ok, 50)), 3), "p95": round(float(np.percentile(ok, 95)), 3)}


def ls(day, out):
    items = [i for i in cat.search(collections=["landsat-c2-l2"], bbox=BBOX, datetime=day).item_collection() if i.properties["platform"] in ("landsat-8", "landsat-9")]
    ds = odc.stac.load(items, bands=["lwir11", "qa_pixel"], geobox=gb(W // 2, H // 2), groupby="solar_day", resampling={"qa_pixel": "nearest", "*": "bilinear"}, fail_on_error=False).isel(time=0).compute()
    dn, qa = ds["lwir11"].values.astype("float32"), ds["qa_pixel"].values.astype("uint16")
    c = dn * 0.00341802 + 149.0 - 273.15
    cloud = (qa & ((1 << 1) | (1 << 2) | (1 << 3) | (1 << 4))) > 0
    water = (qa & (1 << 7)) > 0
    bad = (dn == 0) | cloud | (qa == 1) | water
    v = np.clip(np.round(c * 4), 0, 254).astype("uint8") + 1; v[bad] = 0
    Image.fromarray(v, "L").save(f"{out}/heat-{day}.png", optimize=True)
    ok = c[~bad]
    print(day, "landsat", flush=True)
    return {"d": day, "sensor": " and ".join(sorted({i.properties["platform"].replace("landsat-", "Landsat ") for i in items})), "p5": round(float(np.percentile(ok, 5)), 2),
            "p50": round(float(np.percentile(ok, 50)), 2), "p95": round(float(np.percentile(ok, 95)), 2)}


if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    wet = [s2(d, out) for d in S2]; heat = [ls(d, out) for d in LS]
    json.dump({"bbox": BBOX, "built": "2026-12-11", "layers": {
        "sat": {"name": "Satellite", "dates": [{"d": d, "file": f"sat-{d}.webp"} for d in S2],
                "credit": "Contains modified Copernicus Sentinel data (Sentinel-2, 10 m), via Microsoft Planetary Computer"},
        "heat": {"name": "Heat", "unit": "°C", "dates": [{**h, "file": f"heat-{h['d']}.png"} for h in heat],
                 "credit": "Landsat 8 and 9 Collection 2 Level-2 surface temperature (100 m sensor), USGS, via Microsoft Planetary Computer"},
        "wet": {"name": "Moisture", "dates": [{**w, "file": f"wet-{w['d']}.png"} for w in wet],
                "credit": "Moisture (NDMI) from Sentinel-2's B8A and B11 bands, 20 m"}}}, open(f"{out}/eo.json", "w"), indent=1)
