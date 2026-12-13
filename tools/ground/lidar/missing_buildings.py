"""Moorooka: buildings the photo has and the model hasn't.
  MOO_WORK=/tmp/moo-lidar python3 missing_buildings.py <repo> [--write]

The model's buildings are the State's outlines, and houses built since are missing: whole new houses in old yards, units, a few
sheds and two blocks of flats. Microsoft's Global ML Building Footprints (ODbL, from imagery to about 2024; the Australia file for
quadkey 311213001, released 3 February 2026) were set against the model's buildings (12 December 2026): a footprint of 40 m2 or more
and 2.5 m or taller that the model's buildings cover less than a fifth of. All 205 were checked by eye on Queensland's latest aerial
photo; the ones in SKIP weren't a building now (lots where a house has gone, grass, car parks, yards of containers or wrecks, a
station footbridge, outlines over a whole yard or a rail yard).
Each one left is added after the model's own buildings (theirs keep their places): its outline from the footprint, its eave the
footprint's height less 0.6 m (2.6 m at least) above the LiDAR ground, a pitched roof 2 m high (flat and 1.5 m over 600 m2 or a block
9 m or taller), its roof colour the photo's. Yard things (sheds, pools, clothes lines), trees and parked cars that stood inside one
are taken out, and fences through one."""
import base64, gzip, json, os, subprocess, sys
import numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lidar_common import WORK, DEM, aerial, xz
REPO = sys.argv[1]; WRITE = '--write' in sys.argv
TOWN = f'{REPO}/town3d/moorooka/town.json'; YARDS = f'{REPO}/town3d/moorooka/yards.bin'
URL = ('https://minedbuildings.z5.web.core.windows.net/global-buildings/2026-02-03/global-buildings.geojsonl/RegionName=Australia/'
       'quadkey=311213001/part-00063-4feead82-d499-422b-94cb-c036c212127a.c000.csv.gz')
GZ = f'{WORK}/msbld/q.csv.gz'
# footprints that aren't a building now, by their centre (model metres, x then z, to 1 m): checked on the photo
SKIP_AT = [[-677, -345], [-737, -1284], [-1395, 1378], [-1195, 1099], [-1638, 1344], [-1333, -352], [865, -789], [1146, -630], [-1168, -235], [-772, -742], [584, -252], [-701, -451], [-1371, 139], [-1678, 1425], [-397, -314], [581, 1586], [-1409, 363]]
if not os.path.exists(GZ):
    os.makedirs(os.path.dirname(GZ), exist_ok=True); subprocess.run(['curl', '-sS', '-m', '900', '-o', GZ, URL], check=True)
T = json.load(open(TOWN)); W0, S0, E0, N0 = T['meta']['bbox']
bb = np.frombuffer(base64.b64decode(T['buildings']), np.int16).astype(np.int64)
OWN = []; i = 0
while i < len(bb):
    k = int(bb[i]); OWN.append(bb[i + 7:i + 7 + 2 * k].reshape(-1, 2) / 10); i += 7 + 2 * k
H = 1650; MPP = 0.5; N = int(2 * H / MPP)
def px(P): return np.round((np.asarray(P) + H) / MPP).astype(np.int32)
own = np.zeros((N, N), np.uint8)
for P in OWN:
    if len(P) >= 3: cv2.fillPoly(own, [px(P)], 1)
def area(P): return 0.5 * (np.dot(P[:, 0], np.roll(P[:, 1], -1)) - np.dot(np.roll(P[:, 0], -1), P[:, 1]))
found = []
with gzip.open(GZ, 'rt') as f:
    for line in f:
        line = line.strip()
        if not line.startswith('{'): continue
        g = json.loads(line); c = np.array(g['geometry']['coordinates'][0])
        if c[:, 0].max() < W0 or c[:, 0].min() > E0 or c[:, 1].max() < S0 or c[:, 1].min() > N0: continue
        P = np.array([xz(lo, la) for lo, la in c]);
        if np.allclose(P[0], P[-1]): P = P[:-1]
        if len(P) < 3 or abs(area(P)) < 40 or g['properties']['height'] < 2.5: continue
        if np.abs(P).max() > H - 1: continue
        q = px(P); x0, y0 = q.min(0); x1, y1 = q.max(0) + 2
        sub = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(sub, [q - [x0, y0]], 1)
        if (sub & own[y0:y1, x0:x1]).sum() >= 0.2 * sub.sum(): continue
        found.append((P, float(g['properties']['height'])))
D = DEM(); new = []; skipped = 0
for P, h in found:
    c = P.mean(0)
    if any(abs(c[0] - sx) < 1.5 and abs(c[1] - sz) < 1.5 for sx, sz in SKIP_AT): skipped += 1; continue
    if area(P) > 0: P = P[::-1]
    A = -area(P); g = float(np.nanmean(D.at(P[:, 0], P[:, 1])))
    big = A >= 600 or h >= 9
    eave = g + max(2.6, h - 0.6); ridge = eave + (1.5 if big else 2.0)
    x0, z0 = P.min(0) - 2; x1, z1 = P.max(0) + 2; cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; hs = max(35, (x1 - x0) / 2, (z1 - z0) / 2)
    a = aerial(cx - hs, cz - hs, cx + hs, cz + hs, 0.25)
    m = np.zeros(a.shape[:2], np.uint8); cv2.fillPoly(m, [np.round((P - [cx - hs, cz - hs]) / 0.25).astype(np.int32)], 1)
    m = cv2.erode(m, np.ones((5, 5), np.uint8)); px_ = a[m.astype(bool)] if m.sum() > 20 else a[cv2.dilate(m, np.ones((5, 5), np.uint8)).astype(bool)]
    lum = px_.mean(1); px_ = px_[(lum > np.percentile(lum, 20)) & (lum < np.percentile(lum, 95))]   # leave out solar panels and glare
    rgb = np.clip(np.median(px_, 0), 30, 235).round().astype(int).tolist()
    new.append(dict(p=P, eave=eave, ridge=ridge, roof=rgb, o6=2 if big else 4, area=A, h=h))
print(len(found), 'footprints the model has no building for;', skipped, 'skipped (not a building now);', len(new), 'to add')
# what stood inside them
def inside(pts, shrink=0.3):
    hit = np.zeros(len(pts), bool)
    for b in new:
        P = b['p']; x0, z0 = P.min(0) - 1; x1, z1 = P.max(0) + 1
        s = (pts[:, 0] > x0) & (pts[:, 0] < x1) & (pts[:, 1] > z0) & (pts[:, 1] < z1)
        if not s.any(): continue
        C = P.astype(np.float32).reshape(-1, 1, 2)
        for j in np.where(s)[0]:
            if cv2.pointPolygonTest(C, (float(pts[j, 0]), float(pts[j, 1])), True) > shrink: hit[j] = True
    return hit
Y = np.fromfile(YARDS, np.int16).reshape(-1, 6)
yh = inside(Y[:, 1:3] / 10)
tr = np.frombuffer(base64.b64decode(T['trees']), np.int16).reshape(-1, 3); th = inside(tr[:, :2] / 4, 0.5)
ca = np.frombuffer(base64.b64decode(T['cars']), np.int16).reshape(-1, 4); ch = inside(ca[:, :2] / 4, 0.5)
fe = np.frombuffer(base64.b64decode(T['fences']), np.int16).reshape(-1, 4)
fh = np.zeros(len(fe), bool)
for t in np.linspace(0.1, 0.9, 9):
    fh |= inside(np.stack([fe[:, 0] + (fe[:, 2] - fe[:, 0]) * t, fe[:, 1] + (fe[:, 3] - fe[:, 1]) * t], 1) / 10, 0.6)
KIND = {1: 'pool', 2: 'round pool', 3: 'clothes line', 4: 'shed', 5: 'trampoline', 6: 'tank', 7: 'barbecue', 8: 'outdoor setting', 9: 'swings',
        10: 'bins', 11: 'letterbox', 12: 'shrubs', 13: 'fence', 14: 'cubby', 17: 'dog'}
from collections import Counter
print('inside them: yard things', dict(Counter(KIND.get(int(k), int(k)) for k in Y[yh, 0])), '; trees', int(th.sum()), '; parked cars', int(ch.sum()),
      '; fence pieces', int(fh.sum()))
print('areas', int(sum(b['area'] for b in new)), 'm2; houses', sum(b['o6'] == 4 for b in new), '; big or tall', sum(b['o6'] == 2 for b in new))
if WRITE:
    add = []
    for b in new:
        P = np.round(b['p'] * 10).astype(np.int64)
        add += [len(P), int(round(b['eave'] * 10)), int(round(b['ridge'] * 10)), *b['roof'], b['o6'], *P.ravel().tolist()]
    T['buildings'] = base64.b64encode(np.concatenate([bb, np.array(add, np.int64)]).astype(np.int16).tobytes()).decode()
    T['trees'] = base64.b64encode(tr[~th].astype(np.int16).tobytes()).decode()
    T['cars'] = base64.b64encode(ca[~ch].astype(np.int16).tobytes()).decode()
    T['fences'] = base64.b64encode(fe[~fh].astype(np.int16).tobytes()).decode()
    src = T['meta'].get('sources', '')
    if 'Microsoft' not in src: T['meta']['sources'] = src + ' Some buildings (houses built since) from Microsoft Global ML Building Footprints, ODbL.'
    open(TOWN, 'w', encoding='utf-8').write(json.dumps(T, separators=(',', ':')))
    Y[~yh].astype(np.int16).tofile(YARDS)
    print('written')
