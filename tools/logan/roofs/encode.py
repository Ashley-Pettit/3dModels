#!/usr/bin/env python3
"""Put the roof readings into buildings.bin and map.json (see tools/logan/roofs.py for the block's layout).

The photo is hazy and bright in Queensland's sun, so each colour gets a little more colour (x1.3 from its grey) and a little
less light (x0.92) for the model's own lighting. Box colours go in a palette of 255 (about 1.6 of 255 out on average), big
buildings' as their own number (c). A reading from under a dozen pixels, or of a roof mostly under trees, is left out.

    python3 tools/logan/roofs/encode.py
"""
import sys, os, json, pickle, struct, numpy as np
from sklearn.cluster import MiniBatchKMeans
sys.path.insert(0, os.path.dirname(__file__))
from common import *

P = 255


def adjust(c):
    c = np.asarray(c, float); l = (c @ [0.3, 0.59, 0.11])[..., None]
    return np.clip((l + (c - l) * 1.3) * 0.92, 0, 255)


d = pickle.load(open(WORK / 'roofs.pkl', 'rb'))
n, X, Z, W, D, A, raw, end = load(); raw = raw[:end]  # (anything after the boxes is the old reading)
keys = np.array(sorted(d['boxes'])); v = [d['boxes'][k] for k in keys]
cols = adjust([a[0] for a in v]); sol = np.array([a[1] for a in v]); veg = np.array([a[2] for a in v]); cnt = np.array([a[3] for a in v])
ok = (cnt >= 12) & (veg < 0.6)
km = MiniBatchKMeans(P, random_state=1, batch_size=4096, n_init=3).fit(cols[ok])
pal = np.clip(np.round(km.cluster_centers_), 0, 255).astype(np.uint8); lab = km.predict(cols[ok])
idx = np.zeros(n, np.uint8); sp = np.full(n, 255, np.uint8)
idx[keys[ok]] = lab + 1; s = sol[ok]
sp[keys[ok]] = np.where(s < 0, 255, np.clip(np.round(s * 254), 0, 254)).astype(np.uint8)
blob = struct.pack('<IHH', 1179603538, P, 0) + pal.tobytes() + idx.tobytes() + sp.tobytes()
open(LOGAN / 'buildings.bin', 'wb').write(raw + blob)
print('roofs read', ok.sum(), 'of', n, '; palette error', round(float(np.abs(pal[lab].astype(float) - cols[ok]).mean()), 1),
      '; panels told on', int((sp < 255).sum()), 'roofs, seen on', int(((sp > 17) & (sp < 255)).sum()))
Mp = json.load(open(LOGAN / 'map.json')); nb = 0
for k, b in enumerate(Mp['blocks']):
    b.pop('c', None); r = d['blocks'].get(k)
    if r and r[3] >= 30 and r[2] < 0.6:
        c = np.round(adjust(r[0])).astype(int); b['c'] = int(c[0]) << 16 | int(c[1]) << 8 | int(c[2]); nb += 1
json.dump(Mp, open(LOGAN / 'map.json', 'w'), separators=(',', ':'))
print('big buildings coloured', nb, 'of', len(Mp['blocks']))
