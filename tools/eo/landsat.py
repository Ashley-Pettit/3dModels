# Landsat 8/9 Collection 2 Level-2 surface temperature (ST_B10) for the Logan box, clouds masked from QA_PIXEL.
import sys, json, numpy as np, pystac_client, planetary_computer as pc, odc.stac
from odc.geo.geobox import GeoBox
from PIL import Image
BBOX=[152.775,-27.965,153.315,-27.56]
cat = pystac_client.Client.open("https://planetarycomputer.microsoft.com/api/stac/v1", modifier=pc.sign_inplace)
gb = GeoBox.from_bbox(BBOX, crs="EPSG:4326", shape=(1728,2048))
def run(day, out):
    items = [i for i in cat.search(collections=["landsat-c2-l2"], bbox=BBOX, datetime=day).item_collection() if i.properties["platform"] in ("landsat-8","landsat-9")]
    ds = odc.stac.load(items, bands=["lwir11","qa_pixel"], geobox=gb, groupby="solar_day", resampling={"qa_pixel":"nearest","*":"bilinear"}, chunks={"x":1024,"y":1024}, fail_on_error=False).isel(time=0).compute()
    dn, qa = ds["lwir11"].values.astype("float32"), ds["qa_pixel"].values.astype("uint16")
    c = dn * 0.00341802 + 149.0 - 273.15
    cloud = (qa & ((1<<1)|(1<<2)|(1<<3)|(1<<4))) > 0   # dilated cloud, cirrus, cloud, cloud shadow
    water = (qa & (1<<7)) > 0
    bad = (dn == 0) | cloud | (qa == 1)
    v = np.clip(np.round(c * 4), 0, 254).astype("uint8") + 1; v[bad] = 0
    Image.fromarray(v, "L").save(f"{out}/heat-{day}.png", optimize=True)
    ok = c[~bad & ~water]
    r = {"day": day, "sensor": sorted({i.properties["platform"] for i in items}), "masked": float(bad.mean()), "p5": float(np.percentile(ok,5)), "p50": float(np.percentile(ok,50)), "p95": float(np.percentile(ok,95)), "max": float(ok.max())}
    print(r, flush=True); return r
if __name__ == "__main__":
    print(json.dumps([run(d, sys.argv[1]) for d in sys.argv[2:]]))
