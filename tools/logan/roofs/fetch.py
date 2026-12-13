#!/usr/bin/env python3
"""Fetch Queensland's latest aerial photo over every kilometre of Logan that has buildings, at about 0.5 m a pixel.

Asked for in Web Mercator (bbox and image), so a square comes back square: asked for in degrees, the service keeps its
pixels square in degrees and widens the area north and south to fit (about 12% here), which puts everything out of place.
Six at a time; about 850 tiles, 15 minutes, 1.3 GB in WORK/tiles.

    python3 tools/logan/roofs/fetch.py
"""
import sys, os, math, json, time, urllib.request, urllib.parse, numpy as np
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
from common import *

PHOTO = 'https://spatial-img.information.qld.gov.au/arcgis/rest/services/Basemaps/LatestStateProgram_AllUsers/ImageServer/exportImage'
R = 6378137.0
PX, MARGIN = 2000, 40  # (the service's limit is about 2000 pixels a side)


def merc(lat, lon): return R * math.radians(lon), R * math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))


def tile(key):
    i, j = key; out = WORK / 'tiles' / f'{i}_{j}.jpg'
    if out.exists() and out.stat().st_size > 10000: return key, 'have'
    ms = [merc(*xz2ll(x, z)) for x in (i * 1000 - MARGIN, (i + 1) * 1000 + MARGIN) for z in (j * 1000 - MARGIN, (j + 1) * 1000 + MARGIN)]
    mx = [m[0] for m in ms]; my = [m[1] for m in ms]; cx = (min(mx) + max(mx)) / 2; cy = (min(my) + max(my)) / 2
    h = max(max(mx) - min(mx), max(my) - min(my)) / 2; bb = [cx - h, cy - h, cx + h, cy + h]
    q = urllib.parse.urlencode(dict(bbox=','.join(f'{v:.3f}' for v in bb), bboxSR=3857, imageSR=3857, size=f'{PX},{PX}', format='jpg', compressionQuality=92, f='image'))
    err = None
    for k in range(4):
        try:
            data = urllib.request.urlopen(PHOTO + '?' + q, timeout=180).read()
            if len(data) < 5000: raise Exception(data[:200])
            out.write_bytes(data); json.dump({'bb': bb, 'px': PX}, open(out.with_suffix('.json'), 'w')); return key, 'ok'
        except Exception as e: err = e; time.sleep(3 + 5 * k)
    return key, f'failed: {err}'


if __name__ == '__main__':
    (WORK / 'tiles').mkdir(parents=True, exist_ok=True)
    n, X, Z, W, D, A, raw, end = load()
    keys = set(zip(np.floor(X / 1000).astype(int).tolist(), np.floor(Z / 1000).astype(int).tolist()))
    for b in json.load(open(LOGAN / 'map.json'))['blocks']: keys.add((math.floor(b['p'][0] / 10000), math.floor(b['p'][1] / 10000)))
    keys = sorted(keys); print(len(keys), 'tiles', flush=True)
    with ThreadPoolExecutor(6) as ex:
        for k, (key, st) in enumerate(ex.map(tile, keys)):
            if st not in ('ok', 'have') or k % 50 == 0: print(k, key, st, flush=True)
