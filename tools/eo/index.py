#!/usr/bin/env python3
"""Write town3d/logan/eo/eo.json: what Services' earth observation layers hold, their dates and each picture's spread
of values (for the colour scale and to say how a spot compares with the rest of the city that day)."""
import glob, json, os, re, sys
import numpy as np
from PIL import Image

EO = sys.argv[1] if len(sys.argv) > 1 else "town3d/logan/eo"
SENSOR = {"2019-11-06": "Landsat 8", "2023-12-27": "Landsat 9", "2024-07-22": "Landsat 9", "2025-11-30": "Landsat 9", "2026-01-25": "Landsat 8"}


def spread(f, scale):
    v = np.array(Image.open(f)).astype("float32"); ok = v[v > 0]
    return {k: round(float(scale(np.percentile(ok, q))), 2) for k, q in (("p5", 5), ("p50", 50), ("p95", 95))} | {"cover": round(float((v > 0).mean()), 3)}


def days(prefix):
    return sorted(re.match(rf"{prefix}-(\d{{4}}-\d\d-\d\d)", os.path.basename(f)).group(1) for f in glob.glob(f"{EO}/{prefix}-*.png") + glob.glob(f"{EO}/{prefix}-????-??-??.webp"))


index = {
    "bbox": [152.775, -27.965, 153.315, -27.56], "built": "2026-12-07",
    "layers": {
        "sat": {"name": "Satellite", "unit": "", "dates": [{"d": d, "file": f"sat-{d}.webp", "small": f"sat-{d}-2k.webp"} for d in sorted({*days("sat")})],
                "credit": "Contains modified Copernicus Sentinel data (Sentinel-2, 10 m), via Microsoft Planetary Computer"},
        "heat": {"name": "Heat", "unit": "°C", "dates": [{"d": d, "file": f"heat-{d}.png", "sensor": SENSOR.get(d, "Landsat"), **spread(f"{EO}/heat-{d}.png", lambda v: (v - 1) / 4)} for d in days("heat")],
                 "credit": "Landsat 8 and 9 Collection 2 surface temperature, courtesy of the U.S. Geological Survey, via Microsoft Planetary Computer"},
        "wet": {"name": "Moisture", "unit": "NDMI", "dates": [{"d": d, "file": f"wet-{d}.png", **spread(f"{EO}/wet-{d}.png", lambda v: (v - 1) / 127 - 1)} for d in days("wet")],
                "credit": "Moisture index (NDMI) from Copernicus Sentinel-2 bands 8A and 11, via Microsoft Planetary Computer"},
        "change": {"name": "Ground change", "unit": "m", "dates": [{"d": f"{a} to {b}", "from": int(a), "to": int(b), "file": f"change-{a}-{b}.png"}
                                                            for a, b in sorted(re.match(r".*change-(\d{4})-(\d{4})", f).groups() for f in glob.glob(f"{EO}/change-*.png"))],
                   "credit": "Queensland LiDAR ground models (1 m DTMs), © State of Queensland, CC BY 4.0"},
    },
}
json.dump(index, open(f"{EO}/eo.json", "w"), indent=1, ensure_ascii=False)
print(json.dumps({k: [d["d"] for d in v["dates"]] for k, v in index["layers"].items()}))
