"""Brisbane 2019 LiDAR ground (1 m DTM) over Moorooka's model box, from Queensland's elevation service, on a 1e-5 degree grid.
Writes lidar/dem2019.npy (float32, rows north to south) and lidar/dem.json (the grid's corner and step)."""
import io, json, os, sys, numpy as np, requests, rasterio
WORK = os.environ.get("MOO_WORK", "/tmp/moo-lidar"); os.makedirs(WORK + "/lidar", exist_ok=True)
S = "https://spatial-img.information.qld.gov.au/arcgis/rest/services/Elevation/DEM_TimeSeries_AllUsers/ImageServer/exportImage"
W0, S0, E0, N0 = 153.00914, -27.5495, 153.04254, -27.51972
STEP = 1e-5; RID = int(sys.argv[1]) if len(sys.argv) > 1 else 70
nx = int(round((E0 - W0) / STEP)); ny = int(round((N0 - S0) / STEP))
out = np.full((ny, nx), np.nan, np.float32)
TW, TH = 1670, 1489
for j0 in range(0, ny, TH):
    for i0 in range(0, nx, TW):
        w, h = min(TW, nx - i0), min(TH, ny - j0)
        bb = [W0 + i0 * STEP, N0 - (j0 + h) * STEP, W0 + (i0 + w) * STEP, N0 - j0 * STEP]
        p = {"bbox": ",".join("%.8f" % v for v in bb), "bboxSR": 4326, "imageSR": 4326, "size": f"{w},{h}", "format": "tiff", "pixelType": "F32",
             "noData": -9999, "interpolation": "RSP_BilinearInterpolation", "f": "image",
             "mosaicRule": json.dumps({"mosaicMethod": "esriMosaicLockRaster", "lockRasterIds": [RID]})}
        r = requests.get(S, params=p, timeout=900); r.raise_for_status()
        with rasterio.open(io.BytesIO(r.content)) as d:
            a = d.read(1); print(j0, i0, a.shape, d.bounds, float(np.nanmin(a)), float(np.nanmax(a)), flush=True)
        out[j0:j0 + h, i0:i0 + w] = a[:h, :w]
out[(out < -50) | (out > 2000)] = np.nan
np.save(f"{WORK}/lidar/dem{RID}.npy", out)
json.dump({"west": W0, "north": N0, "step": STEP, "nx": nx, "ny": ny, "rid": RID}, open(f"{WORK}/lidar/dem{RID}.json", "w"))
print("saved", out.shape, np.isnan(out).mean())
