# Sentinel-2 true colour and moisture (NDMI) for the Logan 3D model's box, in its own lon/lat grid (row 0 = north).
import sys, json, numpy as np, pystac_client, planetary_computer as pc, odc.stac
from odc.geo.geobox import GeoBox
from PIL import Image
BBOX=[152.775,-27.965,153.315,-27.56]
cat = pystac_client.Client.open("https://planetarycomputer.microsoft.com/api/stac/v1", modifier=pc.sign_inplace)
def geobox(w,h): return GeoBox.from_bbox(BBOX, crs="EPSG:4326", shape=(h,w))
def load(day, bands, w, h, res="bilinear"):
    items = cat.search(collections=["sentinel-2-l2a"], bbox=BBOX, datetime=day).item_collection()
    ds = odc.stac.load(items, bands=bands, geobox=geobox(w,h), groupby="solar_day", resampling={"SCL":"nearest","*":res}, chunks={"x":1024,"y":1024}, fail_on_error=False)
    off = 1000 if day >= "2022-01-25" else 0
    return ds.isel(time=0).compute(), off
def run(day, out):
    ds, off = load(day, ["B04","B03","B02"], 4096, 3456)
    rgb = np.stack([ds[b].values.astype("float32") for b in ["B04","B03","B02"]], -1)
    nod = (rgb == 0).all(-1)
    refl = np.clip((rgb - off) / 10000.0, 0, 1)
    img = np.clip(refl * 3.8, 0, 1) ** (1/1.5)
    img = (img * 255 + 0.5).astype("uint8"); img[nod] = 0
    print(day, "no data share", round(float(nod.mean()), 4))
    im = Image.fromarray(img); im.save(f"{out}/sat-{day}.webp", quality=82, method=6)
    im.resize((2048,1728), Image.LANCZOS).save(f"{out}/sat-{day}-2k.webp", quality=82, method=6)
    ds2, off = load(day, ["B8A","B11","SCL"], 2048, 1728)
    n, s, scl = ds2["B8A"].values.astype("float32") - off, ds2["B11"].values.astype("float32") - off, ds2["SCL"].values
    with np.errstate(invalid="ignore", divide="ignore"): ndmi = (n - s) / (n + s)
    bad = ~np.isfinite(ndmi) | np.isin(scl, [0,1,3,8,9,10]) | (ds2["B8A"].values == 0)
    v = np.clip(np.round((np.clip(ndmi, -1, 1) + 1) * 127), 0, 254).astype("uint8") + 1; v[bad] = 0
    Image.fromarray(v, "L").save(f"{out}/wet-{day}.png", optimize=True)
    ok = ndmi[~bad]
    return {"day": day, "nodata": float(nod.mean()), "wet": {"p5": float(np.percentile(ok,5)), "p50": float(np.percentile(ok,50)), "p95": float(np.percentile(ok,95)), "masked": float(bad.mean())}}
if __name__ == "__main__":
    out = sys.argv[1]; res = [run(d, out) for d in sys.argv[2:]]
    print(json.dumps(res))
