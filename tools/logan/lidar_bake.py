#!/usr/bin/env python3
"""Bake the Logan LiDAR Viewer's ready-made squares: the coarse levels of Queensland's LiDAR ground and aerial photo over the City
of Logan, saved as small files so the viewer can show the whole city at once instead of waiting on the elevation service.

The phone app (logan-lidar/base/, served from the website) has levels 12 and 13: the city in about 200 squares, enough for the
first view to appear straight away while the sharp 1 m squares stream in live. The PC app bakes more levels into its download
(.github/workflows/logan-lidar-desktop.yml), so it opens instantly and still shows the city offline.

Each square is the same web map square the viewer streams (z/x/y), 129 x 129 heights:
    {z}/{x}_{y}.h    16-byte header ("LLH2", n as uint16, 1 as uint16, lo as float32, step as float32), then the heights as
                     n*n uint16 values (height = lo + value * step, 65535 = no ground there), each row stored as the difference
                     from the value before it, split into high bytes then low bytes, and zlib-compressed: about 15 kB a square
                     instead of 66 kB. Steps of 10 cm at levels 12 and 13 (a height every 34 to 68 m), 5 cm at 14 and 15, 1 cm
                     beyond. js/tiles-worker.js reads them with the browser's own DecompressionStream.
    {z}/{x}_{y}.jpg  the latest aerial photo for the square (256 px), as Queensland serves it.
    index.json       which squares there are, by level, so the viewer never asks for one that isn't there.

Polite to Queensland's services: a few requests at a time, retried with a pause, and squares already baked are skipped.

    python3 tools/logan/lidar_bake.py --out logan-lidar/base --levels 12 13
    python3 tools/logan/lidar_bake.py --out desktop/logan-lidar/data --levels 12 13 14 15

Credit: LiDAR and aerial photo (c) State of Queensland (Department of Resources), CC BY 4.0.
"""
import argparse
import concurrent.futures as cf
import io
import json
import math
import struct
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
QLD = "https://spatial-img.information.qld.gov.au/arcgis/rest/services/"
DEM = QLD + "Elevation/DEM_TimeSeries_AllUsers/ImageServer/exportImage"
PHOTO = QLD + "Basemaps/LatestStateProgram_AllUsers/ImageServer/tile"
R = 6378137.0
WORLD = 2 * math.pi * R
N = 129
UA = {"User-Agent": "LoganLiDARViewer-bake/1 (+https://github.com/Ashley-Pettit/3dModels)"}


def logan_bbox():
    meta = json.loads((ROOT / "town3d" / "logan" / "map.json").read_text(encoding="utf-8"))["meta"]
    return meta["bbox"]  # [west, south, east, north]


def tile_range(z, bbox):
    w, s, e, n = bbox
    k = 2 ** z
    tx = lambda lon: int((lon + 180) / 360 * k)
    ty = lambda lat: int((1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * k)
    return range(tx(w), tx(e) + 1), range(ty(n), ty(s) + 1)


def get(url, tries=4):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.read(), r.headers.get("content-type", "")
        except Exception as err:  # noqa: BLE001 (any network failure is retried, then reported)
            if i == tries - 1:
                raise
            time.sleep(2 + i * 3)


def heights_url(z, x, y):
    s = WORLD / 2 ** z
    mx0, my0 = -WORLD / 2 + x * s, WORLD / 2 - y * s
    p = s / (N - 1)
    q = {
        "bbox": ",".join(f"{v:.2f}" for v in (mx0 - p / 2, my0 - s - p / 2, mx0 + s + p / 2, my0 + p / 2)),
        "bboxSR": "3857", "imageSR": "3857", "size": f"{N},{N}", "format": "bsq", "pixelType": "F32", "noData": "-9999",
        "interpolation": "RSP_BilinearInterpolation", "f": "image",
        # the LiDAR surveys (1 and 2 m); at level 12 the service won't mosaic them over a square that big, so the state's coarser
        # ground models fill those (as the viewer does: js/tiles-worker.js)
        "mosaicRule": json.dumps({"mosaicMethod": "esriMosaicAttribute", "sortField": "year", "sortValue": "2100", "ascending": True,
                                  "where": "res_value <= 30" if z <= 12 else "res_value <= 2"}, separators=(",", ":")),
    }
    return DEM + "?" + urllib.parse.urlencode(q)


def quantum(z):
    return 0.1 if z <= 13 else 0.05 if z <= 15 else 0.01


def pack(vals, z):
    """Heights (a list of N*N floats) -> the .h file, or None when there's no ground in the square."""
    import zlib
    good = [v for v in vals if -50 < v < 2000]
    if not good:
        return None
    lo, hi = min(good), max(good)
    step = max(quantum(z), (hi - lo) / 65534)
    q = [65535 if not (-50 < v < 2000) else min(65534, int(round((v - lo) / step))) for v in vals]
    d = list(q)
    for j in range(N):
        row = j * N
        for i in range(N - 1, 0, -1):
            d[row + i] = (q[row + i] - q[row + i - 1]) % 65536
        if j:
            d[row] = (q[row] - q[row - N]) % 65536
    planes = bytes(v >> 8 for v in d) + bytes(v & 255 for v in d)
    return b"LLH2" + struct.pack("<HHff", N, 1, lo, step) + zlib.compress(planes, 9)


def unpack_llh1(b):
    """A square baked in the first format (plain uint16), back to heights, so it can be packed again without fetching it."""
    n, _, lo, step = struct.unpack("<HHff", b[4:16])
    vals = struct.unpack("<%dH" % (n * n), b[16:16 + n * n * 2])
    return [-9999.0 if v == 65535 else lo + v * step for v in vals]


def bake_one(out, z, x, y):
    hp, pp = out / str(z) / f"{x}_{y}.h", out / str(z) / f"{x}_{y}.jpg"
    empty = out / str(z) / f"{x}_{y}.none"
    if empty.exists():
        return None
    if hp.exists() and pp.exists():
        b = hp.read_bytes()
        if b[:4] == b"LLH1":
            hp.write_bytes(pack(unpack_llh1(b), z))
        return (x, y)
    raw, _ = get(heights_url(z, x, y))
    h = pack(list(struct.unpack("<%df" % (N * N), raw[: N * N * 4])), z)
    hp.parent.mkdir(parents=True, exist_ok=True)
    if h is None:
        empty.write_bytes(b"")
        return None
    img, ctype = get(f"{PHOTO}/{z}/{y}/{x}")
    if "png" in ctype:
        from PIL import Image  # edge tiles come as PNG with see-through parts: flatten them to a JPEG
        im = Image.open(io.BytesIO(img)).convert("RGBA")
        bg = Image.new("RGB", im.size, (212, 233, 243))
        bg.paste(im, mask=im.split()[3])
        buf = io.BytesIO()
        bg.save(buf, "JPEG", quality=82)
        img = buf.getvalue()
    hp.write_bytes(h)
    pp.write_bytes(img)
    return (x, y)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", required=True)
    ap.add_argument("--levels", type=int, nargs="+", default=[12, 13])
    ap.add_argument("--workers", type=int, default=4)
    a = ap.parse_args()
    out = Path(a.out)
    bbox = logan_bbox()
    index = {"format": "LLH2", "n": N, "credit": "LiDAR and aerial photo (c) State of Queensland (Department of Resources), CC BY 4.0",
             "bbox": bbox, "levels": {}}
    for z in a.levels:
        xs, ys = tile_range(z, bbox)
        jobs = [(x, y) for x in xs for y in ys]
        have, t0 = [], time.time()
        with cf.ThreadPoolExecutor(a.workers) as pool:
            futs = {pool.submit(bake_one, out, z, x, y): (x, y) for x, y in jobs}
            for i, f in enumerate(cf.as_completed(futs), 1):
                try:
                    r = f.result()
                    if r:
                        have.append(list(r))
                except Exception as err:  # noqa: BLE001
                    print(f"  z{z} {futs[f]} failed: {err}")
                if i % 50 == 0:
                    print(f"  z{z}: {i}/{len(jobs)}")
        have.sort()
        index["levels"][str(z)] = have
        print(f"z{z}: {len(have)} squares with ground of {len(jobs)} ({time.time() - t0:.0f} s)")
    (out / "index.json").write_text(json.dumps(index, separators=(",", ":")), encoding="utf-8")
    size = sum(p.stat().st_size for p in out.rglob("*") if p.is_file())
    print(f"Baked {out}: {size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
