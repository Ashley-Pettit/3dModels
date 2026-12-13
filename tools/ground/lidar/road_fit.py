"""Streets drawn wider (or narrower) than they are: the LiDAR's gutters, confirmed by the photo between them and the model's kerb.
Writes lidar/road_fit.json: per road, per side, windows where the model is off by 1.2 m or more and the photo agrees."""
import numpy as np, json, sys
from shapely.geometry import LineString
from lidar_common import *
import gutters as GU
R = roads(); out = {}
box = [float(v) for v in sys.argv[1:5]] if len(sys.argv) > 4 else [-1700, -1700, 1700, 1700]
def strip_stats(L, a0, a1, sgn, d0, d1):
    if d1 - d0 < 0.4: return None
    A = np.arange(a0, a1, 1.0); D = np.arange(d0, d1, 0.2)
    P = np.array([L.interpolate(a).coords[0] for a in A]); U = np.array([np.array(L.interpolate(min(L.length, a + 1)).coords[0]) - np.array(L.interpolate(max(0, a - 1)).coords[0]) for a in A]); U /= np.maximum(np.hypot(U[:, 0], U[:, 1]), 1e-9)[:, None]
    N = np.stack([-U[:, 1], U[:, 0]], 1); Q = (P[:, None] + N[:, None] * sgn * D[None, :, None]).reshape(-1, 2)
    c = aer_class(aer_at(Q[:, 0], Q[:, 1])); return dict(asph=float((c == 1).mean()), verge=float(((c == 3) | (c == 2)).mean()))
for r in R:
    if r['cls'] > 3 or r['flags'] & 3 or len(r['p']) < 2: continue
    L = LineString(r['p'])
    if L.length < 20: continue
    mid = np.array(L.interpolate(0.5, normalized=True).coords[0])
    if not (box[0] <= mid[0] <= box[2] and box[1] <= mid[1] <= box[3]): continue
    st = GU.street(r['i'], step=4.0, R=R)
    hw = r['w'] / 2; res = {'r': [], 'l': []}
    for side, sgn in (('r', 1), ('l', -1)):
        g = np.array([v[side][0][0] if v[side] else np.nan for a, v in st]); A = np.array([a for a, v in st])
        for a0 in np.arange(0, max(1, L.length - 20), 10):
            m = (A >= a0) & (A < a0 + 30)
            if m.sum() < 4: continue
            gg = g[m]; ok = np.isfinite(gg)
            if ok.mean() < 0.5: continue
            gm = float(np.median(gg[ok])); kerb = gm + 0.3; delta = hw - kerb
            if abs(delta) < 1.2: continue
            if delta > 0: s = strip_stats(L, a0, min(L.length, a0 + 30), sgn, kerb + 0.5, hw - 0.2); good = s and s['verge'] >= 0.5 and s['asph'] <= 0.3
            else: s = strip_stats(L, a0, min(L.length, a0 + 30), sgn, hw + 0.3, gm - 0.2); good = s and s['asph'] >= 0.6
            if good: res[side].append(dict(a0=float(a0), a1=float(min(L.length, a0 + 30)), kerb=round(kerb, 2), model=hw, delta=round(delta, 2), photo=s))
    if res['r'] or res['l']: out[r['i']] = dict(name=r['name'], w=r['w'], len=round(L.length, 1), **res)
json.dump(out, open(WORK + '/lidar/road_fit.json', 'w'))
print(len(out), 'roads with a side off by 1.2 m or more, confirmed by the photo')
for ri, v in sorted(out.items(), key=lambda kv: -(len(kv[1]['r']) + len(kv[1]['l'])))[:50]:
    print(ri, v['name'], v['w'], v['len'], 'r', len(v['r']), [w['delta'] for w in v['r']][:6], 'l', len(v['l']), [w['delta'] for w in v['l']][:6])
