"""Moorooka's footpaths from OpenStreetMap, moved onto the model.
  MOO_WORK=/tmp/moo-lidar python3 footpaths_osm.py <repo> [--write] [--debug <x0> <z0> <x1> <z1> <png>]

Ash, 12 December 2026: "The footpaths all over moorooka need work", "Lidar by itself isn't enough to build proper footpaths. It isn't
good enough to distinguish grass from concrete. Is there a better way you can make paths accurate?"

OpenStreetMap has many of Moorooka's footpaths mapped by people, each one a line on its own side of the street, joined up round the
corners (highway=footway, footway=sidewalk), and many streets tagged with which sides have none (sidewalk=no, sidewalk:left=no ...).
It is mapped closely north of Moorooka (Annerley, Tarragindi, Yeronga) and along the main roads; most of Moorooka's own local
streets aren't mapped yet. Fetched from the Overpass API (kept in WORK/osm/; the snapshot date is printed).

OpenStreetMap's lines sit about 2 m south of the model here (its streets against the model's, and against the council's lot lines,
which the model's streets fit to 0.3 m): an offset in the imagery it was traced from. So OpenStreetMap is moved onto the model first,
by a smooth shift worked out from its streets against the model's (each model street every 2 m against the nearest parallel
OpenStreetMap street, weighted least squares within about 250 m, robust to outliers).

Then, on every street side (class 3 or less, not a bridge; a one-way carriageway's side facing the other one, its median, is left):
- the path is known where OpenStreetMap has one along it, or, where OpenStreetMap hasn't mapped the street, where the aerial photo
  plainly shows one (Ash said yes to the photo for those, 12 December 2026); it is known not to be there where OpenStreetMap says the
  side has none, or the photo plainly shows grass. The photo is read across the verge a row every 0.2 m (see photo_side: tested on
  streets OpenStreetMap has mapped, it is right when it calls a path or grass, but under street trees and shade it can only call
  about one stretch in seven). No path is made from the plan's own strips (Ash: "plz don't make paths just from this. They are super
  messy"); where neither source can tell, the plan is left as it was.
- where it is known, the verge is rebuilt: grass from the kerb to the property line, the driveway crossovers kept (paving across 70%
  or more of the verge for 2.4 m or more, with a driveway or car park carrying on past the property line) and paved verges kept (8 m
  or more), and the path drawn on the grass: at its distance from the kerb smoothed over 30 m (so it runs straight), at least 0.75 m
  to its middle and inside the verge, 1.3 m wide (a shared path 2.5 m, or its mapped width), never over a road, a driveway, a roof, a
  pool or into a property;
- OpenStreetMap's lines are drawn only where they run beside a street: round a corner (up to 30 m between two street sides) as a
  smooth curve from one side's path to the next, unless that curve would cross the street; a short end (to a crossing) runs straight
  on to where it ended. Its crossing stubs, paths round roundabouts and connectors into parks aren't drawn;
- round every junction where a reworked street meets another (20 m), and in every verge, loose concrete under 2.4 m across that
  doesn't reach paving on a property is grass (a junction's, under 8 m long in any verge): old corner paths, stubs and bars;
- town.json footpaths (each side's path distance from the kerb, used by the far view, the walkers and the street lights) is set to
  match where the path covers half the side or more, and to none where it is known not to be there.
OpenStreetMap data (c) OpenStreetMap contributors, ODbL."""
import base64, json, math, os, subprocess, sys, time
from collections import defaultdict, Counter
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from scipy.interpolate import RegularGridInterpolator
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lidar_common import WORK, xz
REPO = sys.argv[1]; WRITE = '--write' in sys.argv; PHOTO = '--no-photo' not in sys.argv
DEBUG = [sys.argv[i + 1:i + 6] for i, a in enumerate(sys.argv) if a == '--debug']   # one or more boxes
TOWN = f'{REPO}/town3d/moorooka/town.json'; SURF = f'{REPO}/town3d/moorooka/surface'; YARDS = f'{REPO}/town3d/moorooka/yards.bin'
T = json.loads(open(TOWN, encoding='utf-8').read()); R = T['roads']; FP = T['footpaths']
SX, SZ = T['meta']['size']; RES = 1024; MX, MZ = SX / 16 / RES, SZ / 16 / RES; MPP = (MX + MZ) / 2
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
W0, S0, E0, N0 = T['meta']['bbox']
OVERPASS = 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
CAR = ('motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street',
       'motorway_link', 'trunk_link', 'primary_link', 'secondary_link', 'tertiary_link')

# ---- OpenStreetMap: the footways (with the streets that carry sidewalk tags) and every street, from the Overpass API
def overpass(q, out):
    for t in range(6):
        r = subprocess.run(['curl', '-sS', '-m', '300', '-o', out, '-w', '%{http_code}', '--data-urlencode', f'data={q}', OVERPASS],
                           capture_output=True, text=True)
        if r.stdout.strip() == '200':
            try: json.load(open(out)); return
            except ValueError: pass
        time.sleep(15)
    sys.exit(f'Overpass failed for {out}')
os.makedirs(f'{WORK}/osm', exist_ok=True)
OSMF = f'{WORK}/osm/footways.json'; ROADF = f'{WORK}/osm/roads.json'
if not os.path.exists(OSMF):
    bb = f'{S0},{W0},{N0},{E0}'
    overpass(f'[out:json][timeout:120];(way["highway"~"^(footway|path|cycleway)$"]({bb});way["highway"]["sidewalk"]({bb}););out geom;', OSMF)
if not os.path.exists(ROADF):   # in six pieces: the whole box at once times out
    els = {}; lat = [S0, (S0 + N0) / 2, N0]; lon = [W0 + (E0 - W0) * k / 3 for k in range(4)]; base = None
    for a in range(2):
        for b in range(3):
            f = f'{WORK}/osm/roads_{a}{b}.json'
            overpass(f'[out:json][timeout:120];way["highway"~"^({"|".join(CAR + ("service",))})$"]({lat[a]},{lon[b]},{lat[a + 1]},{lon[b + 1]});out geom;', f)
            j = json.load(open(f)); els.update({e['id']: e for e in j['elements']}); base = j.get('osm3s')
    json.dump({'elements': list(els.values()), 'osm3s': base}, open(ROADF, 'w'))
J = json.load(open(OSMF)); JR = json.load(open(ROADF))
print('OpenStreetMap as of', J.get('osm3s', {}).get('timestamp_osm_base'), '(footways),', JR.get('osm3s', {}).get('timestamp_osm_base'), '(streets)')

# ---- the model's streets, sampled every 0.2 m
rid, rs, rp, rn, rd, rhw = [], [], [], [], [], []
for i, r in enumerate(R):
    if r[0] > 3 or (r[2] & 3): continue
    c = np.array(r[5], float).reshape(-1, 2) / 10; s0 = 0.0
    for a, b in zip(c[:-1], c[1:]):
        L = float(np.hypot(*(b - a)))
        if L < 1e-3: continue
        d = (b - a) / L; n = np.array([-d[1], d[0]]); k = max(1, int(L / 0.2))
        for tt in np.arange(k) / k:
            rid.append(i); rs.append(s0 + L * tt); rp.append(a + (b - a) * tt); rn.append(n); rd.append(d)
        s0 += L
    rhw += [r[3] / 20] * (len(rid) - len(rhw))
rid = np.array(rid); rs = np.array(rs); rp = np.array(rp); rn = np.array(rn); rd = np.array(rd); rhw = np.array(rhw); KR = cKDTree(rp)

# ---- the shift: OpenStreetMap's streets against the model's
O, OD, OT = [], [], []
def sidetag(t):
    """(left, right): 'yes', 'no' or None, from the way's sidewalk tags"""
    def nm(v): return None if v is None else ('no' if v in ('no', 'none') else 'yes')
    s = t.get('sidewalk'); L = Rr = None
    if s in ('both', 'separate', 'yes'): L = Rr = 'yes'
    elif s in ('no', 'none'): L = Rr = 'no'
    elif s == 'left': L, Rr = 'yes', 'no'
    elif s == 'right': L, Rr = 'no', 'yes'
    if t.get('sidewalk:both'): L = Rr = nm(t['sidewalk:both'])
    if t.get('sidewalk:left'): L = nm(t['sidewalk:left'])
    if t.get('sidewalk:right'): Rr = nm(t['sidewalk:right'])
    return L, Rr
for e in JR['elements']:
    t = e.get('tags', {})
    if t.get('highway') not in CAR or len(e.get('geometry', [])) < 2: continue
    P = np.array([xz(g['lon'], g['lat']) for g in e['geometry']]); st = sidetag(t)
    for a, b in zip(P[:-1], P[1:]):
        L = float(np.hypot(*(b - a)))
        if L < 0.5: continue
        k = max(1, int(L / 1.0)); d = (b - a) / L
        for q in a + np.outer(np.arange(k) / k, b - a): O.append(q); OD.append(d); OT.append(st)
O = np.array(O); OD = np.array(OD); KO = cKDTree(O)
msel = np.arange(0, len(rp), 10)   # every 2 m
dd, jj = KO.query(rp[msel], k=6); off = np.full(len(msel), np.nan)
for m in range(len(msel)):
    for di, j in zip(dd[m], jj[m]):
        if di < 8 and abs(OD[j] @ rd[msel[m]]) > 0.97: off[m] = (O[j] - rp[msel[m]]) @ rn[msel[m]]; break
ok = ~np.isnan(off); P_ = rp[msel][ok]; N_ = rn[msel][ok]; b_ = off[ok]; w0 = np.ones(len(b_))
G = np.arange(-1650, 1651, 50.0); field = np.zeros((len(G), len(G), 2))
for it in range(2):
    for a_, gx in enumerate(G):
        wx = np.exp(-(P_[:, 0] - gx) ** 2 / (2 * 250.0 ** 2))
        for c_, gz in enumerate(G):
            w = wx * np.exp(-(P_[:, 1] - gz) ** 2 / (2 * 250.0 ** 2)) * w0
            A = N_ * w[:, None]; field[a_, c_] = np.linalg.solve(A.T @ N_ + np.eye(2) * 1e-3 * w.sum(), A.T @ b_)
    fx = RegularGridInterpolator((G, G), field[..., 0]); fz = RegularGridInterpolator((G, G), field[..., 1])
    res = b_ - (fx(P_) * N_[:, 0] + fz(P_) * N_[:, 1]); w0 = 1 / (1 + res ** 2)
print(f'shift: {ok.sum()} street samples; OpenStreetMap moved {np.percentile(field[..., 1], 5):.1f} to {np.percentile(field[..., 1], 95):.1f} m '
      f'north, {np.percentile(-field[..., 0], 5):+.1f} to {np.percentile(-field[..., 0], 95):+.1f} m east; left over |r| median {np.median(np.abs(res)):.2f} m')
def fix(P):
    P = np.asarray(P, float); Q = np.clip(P, -1650, 1650); return P - np.stack([fx(Q), fz(Q)], -1)
O = fix(O); KO = cKDTree(O)   # the streets moved too, for their sidewalk tags

# ---- each model street side: what OpenStreetMap's tags say (every 1 m)
tagside = {}
for i in sorted(set(rid.tolist())):
    sel = np.where(rid == i)[0][::5]; dd, jj = KO.query(rp[sel], k=4); got = [[], []]
    for m, s in enumerate(sel):
        g = None
        for di, j in zip(dd[m], jj[m]):
            if di < 6 and abs(OD[j] @ rd[s]) > 0.9: g = j; break
        if g is None: got[0].append(None); got[1].append(None); continue
        left = np.array([OD[g][1], -OD[g][0]]); Lt, Rt = OT[g]
        if left @ rn[s] > 0: got[0].append(Lt); got[1].append(Rt)
        else: got[0].append(Rt); got[1].append(Lt)
    tagside[i] = got

# ---- OpenStreetMap's footpaths, moved, every 0.5 m: along which street side, how far from the kerb
UNPAVED = {'grass', 'ground', 'dirt', 'gravel', 'compacted', 'sand', 'unpaved', 'mud', 'earth', 'fine_gravel', 'woodchips', 'pebblestone', 'rock'}
def width(t):
    try: w = float(str(t.get('width', '')).replace('m', '').strip())
    except ValueError: w = 0
    if not w: w = 2.5 if t.get('highway') == 'cycleway' or t.get('bicycle') == 'designated' else 1.3
    return min(3.5, max(1.0, w))
ways = []
for e in J['elements']:
    t = e.get('tags', {})
    if t.get('highway') not in ('footway', 'path', 'cycleway') or len(e.get('geometry', [])) < 2: continue
    if t.get('footway') in ('crossing', 'traffic_island') or t.get('area') == 'yes' or t.get('access') in ('private', 'no'): continue
    if t.get('surface') in UNPAVED or t.get('bridge') == 'yes' or t.get('tunnel') == 'yes' or t.get('indoor') == 'yes': continue
    if t.get('highway') == 'path' and t.get('surface') not in ('concrete', 'asphalt', 'paved', 'paving_stones', 'concrete:plates'): continue
    P = fix([xz(g['lon'], g['lat']) for g in e['geometry']]); Q = [P[0]]
    for a, b in zip(P[:-1], P[1:]):
        L = float(np.hypot(*(b - a))); k = max(1, int(math.ceil(L / 0.5)))
        Q += list(a + np.outer(np.arange(1, k + 1) / k, b - a))
    Q = np.array(Q)
    if len(Q) >= 2: ways.append(dict(id=e['id'], t=t, P=Q, wd=width(t)))
along = defaultdict(list)   # (road, side) -> [(s, kerb distance)]
for w in ways:
    Q = w['P']; D = np.gradient(Q, axis=0); D /= np.maximum(np.hypot(D[:, 0], D[:, 1]), 1e-9)[:, None]
    dist, j = KR.query(Q); w['road'] = np.full(len(Q), -1); w['side'] = np.zeros(len(Q), int); w['s'] = np.zeros(len(Q))
    for k in range(len(Q)):
        jj = j[k]; v = Q[k] - rp[jj]; side = 0 if v @ rn[jj] > 0 else 1; tk = abs(float(v @ rn[jj])) - rhw[jj]
        if np.abs(Q[k]).max() > 1645: continue
        if abs(float(D[k] @ rd[jj])) > 0.85 and -2 < tk < 12 and abs(float(v @ rd[jj])) < 0.5:   # beside the street, not past its end
            w['road'][k] = rid[jj]; w['side'][k] = side; w['s'][k] = rs[jj]; along[(int(rid[jj]), side)].append((float(rs[jj]), tk))
print(len(ways), 'footways;', len(along), 'street sides with one along them')

# ---- the plan
blocks = {}
def block(br, bc):
    if not (0 <= br < 16 and 0 <= bc < 16): return None
    if (br, bc) not in blocks:
        im = np.array(Image.open(f'{SURF}/{br}_{bc}.webp')).astype(np.int16); k = (im.argmax(2) + 1).astype(np.uint8); k[im.max(2) <= 128] = OTHER
        blocks[br, bc] = [k, k.copy()]
    return blocks[br, bc]
def px(x, z): return np.floor((np.asarray(z) + SZ / 2) / MZ).astype(int), np.floor((np.asarray(x) + SX / 2) / MX).astype(int)
def get(x, z):
    r, c = px(x, z); out = np.zeros(np.shape(r), np.uint8)
    for key in set(zip((r // RES).ravel().tolist(), (c // RES).ravel().tolist())):
        bl = block(*key)
        if bl is None: continue
        m = (r // RES == key[0]) & (c // RES == key[1]); out[m] = bl[1][r[m] % RES, c[m] % RES]
    return out
def put(x, z, kind, only=None):
    r, c = px(x, z); n = 0
    for key in set(zip((r // RES).ravel().tolist(), (c // RES).ravel().tolist())):
        bl = block(*key)
        if bl is None: continue
        m = (r // RES == key[0]) & (c // RES == key[1]); rr, cc = r[m] % RES, c[m] % RES
        cur = bl[1][rr, cc]; ok = np.ones(len(rr), bool) if only is None else (cur == only)
        bl[1][rr[ok], cc[ok]] = kind; n += int(ok.sum())
    return n
# lots (property lines) at 0.4 m: the verge is street land; roofs and pools as polygons
G4 = 0.4; NG = int(round(3300 / G4))
def gpx(P): return np.round((np.asarray(P) + 1650) / G4).astype(np.int32)
lot = np.zeros((NG, NG), np.uint8); LD = json.load(open(f'{REPO}/town3d/moorooka/council/lots.json'))
lotpolys = []
for r in LD['lots']:
    for poly in r[5]:
        ring = np.cumsum(np.array(poly[0], float).reshape(-1, 2), 0) * 0.1
        if len(ring) >= 3: cv2.fillPoly(lot, [gpx(ring)], 1); lotpolys.append(ring)
roofpolys = []; bb = np.frombuffer(base64.b64decode(T['buildings']), np.int16).astype(np.int64); i = 0
while i < len(bb):
    k = int(bb[i]); P = bb[i + 7:i + 7 + 2 * k].reshape(-1, 2) / 10; i += 7 + 2 * k
    if k >= 3: roofpolys.append(P)
Y = np.fromfile(YARDS, np.int16).reshape(-1, 6)
for p in Y[np.isin(Y[:, 0], (1, 2))]:
    x, z, a, l, w = p[1] / 10, p[2] / 10, math.radians(p[3] / 10), p[4] / 100 + 0.6, p[5] / 100 + 0.6
    c, s = math.cos(a), math.sin(a)
    roofpolys.append(np.array([[x + u * c - v * s, z + u * s + v * c] for u, v in ((-l / 2, -w / 2), (l / 2, -w / 2), (l / 2, w / 2), (-l / 2, w / 2))]))
def at(mask, x, z):
    q = np.round((np.stack([x, z], -1) + 1650) / G4).astype(int); q = np.clip(q, 0, NG - 1); return mask[q[..., 1], q[..., 0]] > 0

# ---- the aerial photo (Queensland's latest, 0.2 m), for the street sides OpenStreetMap hasn't mapped
import lidar_common as LC
def photo_side(X, Z, vok):
    """The verge across a street side, a row every 0.2 m along it. Footpath: a pale band 0.8 to 2.8 m wide (its middle 0.6 m or more
    from the kerb, clear of the gutter) where 45% or more of the verge is pale over the 20 m round it, holding its distance (within
    0.6 m) for 24 m or more. Grass: no band pale on even 20% of it, and 35% or less of it in tree shade, for 24 m or more. Anything
    else (trees, shade, cars) is left to the plan. Tested against streets OpenStreetMap has mapped: where it calls a path, it is one
    (99%); where it calls grass, 96% are; but it can only call about one stretch in seven, the rest being under trees or unclear."""
    n, m = X.shape; rgb = LC.aer_at(X.ravel(), Z.ravel()); c = LC.aer_class(rgb).reshape(n, m); br = (rgb.max(1) / 255.0).reshape(n, m)
    pale = (c == 2) & vok; cnt = vok.sum(1); drive = (cnt > 0) & (pale.sum(1) >= 0.7 * np.maximum(cnt, 1)); use = vok & ~drive[:, None]
    dark = (br < 0.25) & use
    def win(a):
        cs = np.cumsum(np.vstack([np.zeros((1, a.shape[1])), a]), 0); lo = np.clip(np.arange(n) - 50, 0, n); hi = np.clip(np.arange(n) + 51, 0, n); return cs[hi] - cs[lo]
    U = win(use.astype(float)); Pw = np.where(U >= 20, win((pale & use).astype(float)) / np.maximum(U, 1), 0); Dk = win(dark.astype(float)).sum(1) / np.maximum(U.sum(1), 1)
    pres = np.zeros(n, bool); off = np.full(n, np.nan); col = Pw >= 0.45
    for r in range(n):
        best = None; j = 0
        while j < m:
            if col[r, j]:
                k = j
                while k + 1 < m and col[r, k + 1]: k += 1
                wd = (k - j + 1) * 0.2; ctr = TK[j] + (wd - 0.2) / 2
                if 0.8 <= wd <= 2.8 and ctr >= 0.6:
                    sc = Pw[r, j:k + 1].mean()
                    if best is None or sc > best[0]: best = (sc, ctr)
                j = k + 1
            else: j += 1
        if best: pres[r] = True; off[r] = best[1]
    keep = np.zeros(n, bool)
    for a0, a1 in runs(pres):
        if (a1 - a0) * 0.2 < 24: continue
        md = np.nanmedian(off[a0:a1])
        if (np.abs(off[a0:a1] - md) <= 0.6).mean() >= 0.7: keep[a0:a1] = True
    grass = np.zeros(n, bool)
    for a0, a1 in runs(~keep & (Pw.max(1) < 0.2) & (Dk <= 0.35)):
        if (a1 - a0) * 0.2 >= 24: grass[a0:a1] = True
    return keep, off, grass
def runs(m):
    m = np.asarray(m, bool); d = np.diff(np.concatenate([[0], m.astype(int), [0]])); return list(zip(np.nonzero(d == 1)[0], np.nonzero(d == -1)[0]))
def fill_gaps(pres, off, grass):
    """Paths don't stop for a tree or a parked car: a gap the photo can't read, up to 40 m between two stretches of path at the same
    distance (within 1.2 m), or a gap up to 6 m of any kind, carries the path through; a stretch of path under 8 m on its own goes."""
    pres = pres.copy(); off = off.copy(); R_ = runs(pres)
    for (a0, a1), (b0, b1) in zip(R_[:-1], R_[1:]):
        gap = (b0 - a1) * 0.2; o0 = np.nanmedian(off[max(a0, a1 - 25):a1]); o1 = np.nanmedian(off[b0:min(b1, b0 + 25)])
        if (gap <= 10 and not grass[a1:b0].any()) or (gap <= 40 and abs(o0 - o1) <= 1.2 and not grass[a1:b0].any()):
            pres[a1:b0] = True; off[a1:b0] = np.linspace(o0, o1, b0 - a1)
    for a0, a1 in runs(pres):
        if (a1 - a0) * 0.2 < 8: pres[a0:a1] = False
    return pres, off

# ---- street side by street side. Where the path is known (OpenStreetMap's, or the photo's where OpenStreetMap hasn't mapped the
# street) or known not to be there, the verge is rebuilt: grass from the kerb to the property line, the path drawn on it, and the
# driveway crossovers, car park entries and paved fronts kept as they were (rows where paving already ran 70% of the way across)
TK = np.arange(0.2, 12.01, 0.2); stats = defaultdict(float); newfp = {}; smooth = {}; sidestat = {}
zone = {}; drawn = {}; photo_lines = []
def mark(dct, x, z):
    r, c = px(x, z)
    for key in set(zip((r // RES).ravel().tolist(), (c // RES).ravel().tolist())):
        if not (0 <= key[0] < 16 and 0 <= key[1] < 16): continue
        m = (r // RES == key[0]) & (c // RES == key[1])
        dct.setdefault(key, np.zeros((RES, RES), bool))[r[m] % RES, c[m] % RES] = True
def get0(x, z):   # the plan as it was
    r, c = px(x, z); out = np.zeros(np.shape(r), np.uint8)
    for key in set(zip((r // RES).ravel().tolist(), (c // RES).ravel().tolist())):
        bl = block(*key)
        if bl is None: continue
        m = (r // RES == key[0]) & (c // RES == key[1]); out[m] = bl[0][r[m] % RES, c[m] % RES]
    return out
def cells(Pq, Nq, sg, hw, gs, gt, f):   # each 0.2 m cell at four points, so no plan pixel is missed
    for ds_ in (-0.06, 0.06):
        for dt_ in (-0.06, 0.06):
            u = Pq[gs] + (Nq[gs] @ np.array([[0, 1], [-1, 0]])) * ds_ * sg
            f(u[:, 0] + sg * Nq[gs, 0] * (hw + TK[gt] + dt_), u[:, 1] + sg * Nq[gs, 1] * (hw + TK[gt] + dt_))
ends = {}   # street end points, to tell junctions from dead ends
for i in set(rid.tolist()):
    c = np.array(R[i][5], float).reshape(-1, 2) / 10; ends[i] = (c[0], c[-1])
allends = np.array([e for i in ends for e in ends[i]]); KE = cKDTree(allends)
for i in sorted(set(rid.tolist())):
    sel = np.where(rid == i)[0]
    if len(sel) < 10: continue
    S = rs[sel]; Pq = rp[sel]; Nq = rn[sel]; hw = rhw[sel][0]; oneway = bool(R[i][2] & 4)
    for side in (0, 1):
        sg = 1 if side == 0 else -1
        median = False
        if oneway:   # the side facing the other carriageway of a divided road, within 25 m and running alongside, is its median
            hits = 0; probes = sel[::50]
            for jj in probes:
                q = rp[jj] + sg * rn[jj] * (rhw[jj] + 12.0)
                for kk in KR.query_ball_point(q, 13.0):
                    if rid[kk] != i and (R[rid[kk]][2] & 4) and abs(rd[kk] @ rd[jj]) > 0.8 and sg * ((rp[kk] - rp[jj]) @ rn[jj]) > rhw[jj]: hits += 1; break
            median = hits >= 0.5 * len(probes)
        osm = np.array(along.get((i, side), []), float).reshape(-1, 2)
        cov = np.zeros(len(S), bool); tko = np.full(len(S), np.nan)
        if len(osm):
            osm = osm[np.argsort(osm[:, 0])]; os_ = osm[:, 0]
            k1 = np.clip(np.searchsorted(os_, S), 0, len(os_) - 1); k0 = np.clip(k1 - 1, 0, len(os_) - 1)
            cov = np.minimum(np.abs(os_[k1] - S), np.abs(os_[k0] - S)) <= 3
            lo = np.searchsorted(os_, S - 15); hi = np.searchsorted(os_, S + 15)
            for jj in np.where(cov)[0]: tko[jj] = float(np.median(osm[lo[jj]:hi[jj], 1]))
        tags = tagside.get(i, [[], []])[side]
        none = bool(tags) and sum(1 for x in tags if x == 'no') >= 0.6 * len(tags) and cov.mean() < 0.1 and not median
        status = 'osm' if cov.mean() >= 0.1 else 'none' if none else 'unknown'
        if median: sidestat[(i, side)] = 'median'; continue
        if status == 'unknown' and not PHOTO: sidestat[(i, side)] = 'left'; continue
        # the verge: s along the street, t out from the kerb; points nearest this street, on street land up to the first lot pixel
        X = Pq[:, None, 0] + sg * Nq[:, None, 0] * (hw + TK[None, :]); Z = Pq[:, None, 1] + sg * Nq[:, None, 1] * (hw + TK[None, :])
        _, jn = KR.query(np.stack([X.ravel(), Z.ravel()], 1)); mine = (rid[jn] == i).reshape(X.shape)
        street = ~at(lot, X, Z); first = np.argmax(~street, 1); first[street.all(1)] = len(TK)
        vw = np.where(first < len(TK), TK[np.minimum(first, len(TK) - 1)], 99.0)
        verge = TK[None, :] < np.minimum(vw, 12.0)[:, None]; vok = verge & mine
        if status == 'unknown':
            pres, off, grass = photo_side(X, Z, vok)
            # where the photo can't tell, the plan's own path along this side: its strips (6 m or more along, under 2.4 m across)
            K0_ = get0(X, Z); C0 = (K0_ == CONC) & vok; run0 = np.zeros(C0.shape)
            for jt in range(C0.shape[1]):
                lab, n_ = ndi.label(C0[:, jt])
                if n_: run0[:, jt] = np.where(lab > 0, ndi.sum(C0[:, jt], lab, range(1, n_ + 1))[lab - 1], 0) * 0.2
            acr0 = np.zeros(C0.shape)
            for js in range(C0.shape[0]):
                lab, n_ = ndi.label(C0[js])
                if n_: acr0[js] = np.where(lab > 0, ndi.sum(C0[js], lab, range(1, n_ + 1))[lab - 1], 0) * 0.2
            st0 = C0 & (run0 >= 6) & (acr0 < 2.4); has0 = np.zeros(len(S), bool)   # not used: no paths made from the plan's own strips
            off0 = np.where(has0, (st0 * TK[None, :]).sum(1) / np.maximum(st0.sum(1), 1), np.nan)
            stats['photo_path_m'] += pres.sum() * 0.2; stats['photo_grass_m'] += grass.sum() * 0.2; stats['plan_path_m'] += has0.sum() * 0.2
            pres = pres | has0; off = np.where(np.isnan(off), off0, off)
            pres, off = fill_gaps(pres, off, grass)
            cov = pres; tko = off.copy()
            ii_ = np.where(cov)[0]
            for jj in ii_:   # the photo's distance over 30 m, like OpenStreetMap's
                lo_, hi_ = np.searchsorted(S[ii_], [S[jj] - 15, S[jj] + 15]); tko[jj] = np.nanmedian(off[ii_[lo_:hi_]])
            done = cov | (grass & ~cov)
            status = 'photo' if cov.mean() >= 0.1 else 'photo none' if grass.mean() >= 0.5 else 'photo unclear'
            if not cov.any() and not grass.any(): sidestat[(i, side)] = status; continue
        elif status == 'osm': done = cov.copy()
        else: done = np.ones(len(S), bool)
        sidestat[(i, side)] = status
        # rows where paving or asphalt already ran 70% of the way across (crossovers, entries, paved fronts), and a little either side
        K0 = get0(X, Z); cnt = vok.sum(1)
        cross = (cnt > 0) & ((((K0 == CONC) | (K0 == ASPH)) & vok).sum(1) >= 0.7 * np.maximum(cnt, 1))
        # and only where a driveway or car park carries on past the property line (a bar of concrete up to a park's fence is not one)
        vb = np.minimum(vw, 12.0)
        behind = np.zeros(len(S), bool)
        for d_ in (0.4, 1.0, 1.6):
            kb = get0(Pq[:, 0] + sg * Nq[:, 0] * (hw + vb + d_), Pq[:, 1] + sg * Nq[:, 1] * (hw + vb + d_)); behind |= (kb == CONC) | (kb == ASPH)
        keep_ = np.zeros(len(S), bool)   # a crossover is 2.4 m or more along with a driveway behind it; 8 m or more is a paved verge
        for a0, a1 in runs(cross):
            Lr = (a1 - a0) * 0.2
            if Lr >= 8 or (Lr >= 2.4 and (behind[a0:a1] | (vw[a0:a1] > 12)).mean() >= 0.3): keep_[a0:a1] = True
        cross = ndi.binary_dilation(keep_, iterations=2)
        rb = vok & done[:, None] & ~cross[:, None]
        gs, gt = np.nonzero(rb)
        if len(gs):
            n0 = [0]
            def _grass(x, z): n0[0] += put(x, z, LAWN, only=CONC)
            cells(Pq, Nq, sg, hw, gs, gt, _grass)
            stats['grassed_m2'] += n0[0] * MX * MZ
            cells(Pq, Nq, sg, hw, gs, gt, lambda x, z: mark(zone, x, z))
        if not cov.any():
            old = FP.get(str(i))
            if old and old[side] != 0 and (status == 'none' or (status == 'photo none' and not cov.any())):
                newfp.setdefault(str(i), list(old))[side] = 0; stats['fp_none'] += 1
            continue
        # the path's distance: smoothed over 30 m, kept inside the verge, eased over 5 m
        ii = np.where(cov)[0]; sm = np.full(len(S), np.nan)
        for jj in ii:
            lo_, hi_ = np.searchsorted(S[ii], [S[jj] - 15, S[jj] + 15]); sm[jj] = np.nanmedian(tko[ii[lo_:hi_]])
        vws = ndi.median_filter(vw, size=51, mode='nearest')
        sm = np.minimum(np.maximum(sm, 0.75), np.maximum(np.minimum(vw + 0.4, vws) - 0.65 - 0.1, 0.75))
        ok_ = ~np.isnan(sm); sm[ok_] = ndi.uniform_filter1d(sm[ok_], 25, mode='nearest')
        smooth[(i, side)] = (sel, sm)
        if cov.mean() >= 0.5:
            old = FP.get(str(i), [0, 0]); new = int(round(float(np.nanmedian(sm[cov])) * 10))
            if old[side] != new: newfp.setdefault(str(i), list(old))[side] = new; stats['fp_set'] += 1
        if status == 'photo':   # the photo's path as a line along the street, one per stretch
            for a0, a1 in runs(cov):
                k_ = np.arange(a0, a1, 2); k_ = np.append(k_, a1 - 1)
                L_ = rp[sel[k_]] + sg * rn[sel[k_]] * (rhw[sel[k_]] + sm[k_])[:, None]
                photo_lines.append(dict(id=f'photo-{i}-{side}-{a0}', t={}, P=L_, line=L_, wd=1.3, road=i, ends=(a0 == 0 or S[a0] < 14, a1 == len(S) or S[-1] - S[a1 - 1] < 14)))
print(Counter(sidestat.values()), 'street sides')
km = defaultdict(float)
for (i, side), v in sidestat.items():
    c = np.array(R[i][5], float).reshape(-1, 2) / 10; km[v] += float(np.hypot(*np.diff(c, axis=0).T).sum()) / 1000
print({k: round(v, 1) for k, v in km.items()}, 'km of street side')

# ---- OpenStreetMap's footways as drawn: where one runs along a street side, at that side's smoothed distance; a short piece round a
# corner (under 15 m, between two street sides) is a smooth curve from one to the other; a short end (under 10 m, to a crossing) runs
# straight on to where it ended; anything longer (round a roundabout, across a reserve) is OpenStreetMap's own line, eased into the
# street sides it meets over 8 m, so nothing jogs
def bez(p0, d0, p2, d2):
    A = np.array([d0, -d2]).T
    try: t_ = np.linalg.solve(A, p2 - p0)
    except np.linalg.LinAlgError: t_ = None
    ch = float(np.hypot(*(p2 - p0)))
    if t_ is None or not (0 < t_[0] < 1.5 * ch + 1 and 0 < t_[1] < 1.5 * ch + 1): ctrl = (p0 + p2) / 2
    else: ctrl = p0 + d0 * t_[0]
    u = np.linspace(0, 1, max(3, int(ch / 0.4)))[:, None]; return (1 - u) ** 2 * p0 + 2 * u * (1 - u) * ctrl + u ** 2 * p2
def unit(v): return v / max(float(np.hypot(*v)), 1e-9)
for w in ways:
    Q = w['P']; n = len(Q); tgt = np.full((n, 2), np.nan)
    for k in range(n):
        rr = int(w['road'][k]); key = (rr, int(w['side'][k]))
        if rr < 0 or key not in smooth: continue
        sel, sm = smooth[key]; j = int(np.clip(np.searchsorted(rs[sel], w['s'][k]), 0, len(sel) - 1))
        if np.isnan(sm[j]): continue
        jj = sel[j]; sg = 1 if key[1] == 0 else -1; tgt[k] = rp[jj] + sg * rn[jj] * (rhw[jj] + sm[j])
    al = ~np.isnan(tgt[:, 0])
    if not al.any(): w['line'] = np.full((2, 2), np.nan); stats['raw_dropped_m'] += 0.5 * n; continue   # not beside any street: not drawn
    segs = runs(al) ; out = []; parts = []
    # pieces in order: (start, end, along?)
    edges = sorted(set([0, n] + [a for a, b in segs] + [b for a, b in segs])); pieces = []
    for a0, a1 in zip(edges[:-1], edges[1:]):
        if a1 > a0: pieces.append((a0, a1, bool(al[a0])))
    for pi, (a0, a1, isal) in enumerate(pieces):
        if isal: out.append(tgt[a0:a1]); continue
        L = 0.5 * (a1 - a0); prev = pieces[pi - 1] if pi > 0 else None; nxt = pieces[pi + 1] if pi + 1 < len(pieces) else None
        if prev and nxt and prev[2] and nxt[2] and L <= 30:
            p0 = tgt[prev[1] - 1]; d0 = unit(tgt[prev[1] - 1] - tgt[max(prev[0], prev[1] - 6)]); p2 = tgt[nxt[0]]; d2 = unit(tgt[min(nxt[1] - 1, nxt[0] + 5)] - tgt[nxt[0]])
            bz = bez(p0, d0, p2, d2)[1:-1]
            if len(bz) and (get(bz[:, 0], bz[:, 1]) == ASPH).mean() > 0.2: out.append(np.full((1, 2), np.nan)); stats['crossings_skipped'] += 1
            else: out.append(bz); stats['corners'] += 1
        elif nxt and nxt[2] and not prev and L <= 10:
            p2 = tgt[nxt[0]]; d2 = unit(tgt[min(nxt[1] - 1, nxt[0] + 5)] - tgt[nxt[0]]); ln = max(0.0, float((p2 - Q[a0]) @ d2))
            out.append(p2 - d2 * np.linspace(ln, 0.5, max(2, int(ln / 0.5)))[:, None])
        elif prev and prev[2] and not nxt and L <= 10:
            p0 = tgt[prev[1] - 1]; d0 = unit(tgt[prev[1] - 1] - tgt[max(prev[0], prev[1] - 6)]); ln = max(0.0, float((Q[a1 - 1] - p0) @ d0))
            out.append(p0 + d0 * np.linspace(0.5, ln, max(2, int(ln / 0.5)))[:, None])
        elif True:   # anything else of OpenStreetMap's line (crossing approaches, paths round a roundabout, across a reserve) isn't drawn
            out.append(np.full((1, 2), np.nan)); stats['raw_dropped_m'] += L; continue
        else:
            seg = Q[a0:a1].copy(); dist = 0.5 * np.arange(a1 - a0)
            D_ = np.gradient(Q, axis=0)[a0:a1]; D_ /= np.maximum(np.hypot(D_[:, 0], D_[:, 1]), 1e-9)[:, None]
            dq, kq = KR.query(seg); xing = (dq < rhw[kq] + 6.0) & (np.abs(np.einsum("ij,ij->i", D_, rd[kq])) < 0.6)
            if prev and prev[2]:
                dlt = tgt[prev[1] - 1] - Q[a0 - 1]; seg += dlt[None] * np.clip(1 - dist / 8, 0, 1)[:, None]
            if nxt and nxt[2]:
                dlt = tgt[nxt[0]] - Q[a1]; seg += dlt[None] * np.clip(1 - dist[::-1] / 8, 0, 1)[:, None]
            seg[xing] = np.nan; stats['crossing_pts'] += int(xing.sum())
            out.append(seg)
    w['line'] = np.concatenate([o for o in out if len(o)]) if out else Q
# ---- the photo's paths at a junction run straight on to the cross street's path, or to its kerb (at most 15 m)
for w in photo_lines:
    L_ = w['line']
    for at_end in (0, 1):
        if not w['ends'][at_end]: continue
        p0 = L_[-1] if at_end else L_[0]; d0 = unit((L_[-1] - L_[-4]) if at_end else (L_[0] - L_[3])) if len(L_) >= 4 else None
        if d0 is None: continue
        e_ = ends[w['road']][1 if at_end else 0]; nb = KE.query_ball_point(e_, 15.0)
        if len(nb) < 2: continue   # a dead end: the path stops where the photo has it
        ext = []
        for k in range(1, 31):
            q = p0 + d0 * 0.5 * k
            if at(lot, q[0:1], q[1:2])[0] or get(q[0:1], q[1:2])[0] == ASPH: break
            ext.append(q)
        else: ext = []   # 15 m without reaching a kerb or a property: leave it
        if ext:
            w['line'] = L_ = (np.vstack([L_, ext]) if at_end else np.vstack([np.array(ext[::-1]), L_])); stats['photo_ends'] += 1
ways += photo_lines
# ---- draw them: on lawn, on street land, never on a roof or a pool
def plan_mask(polys, br, bc):
    m = np.zeros((RES, RES), np.uint8); x0 = bc * RES * MX - SX / 2; z0 = br * RES * MZ - SZ / 2
    for P in polys:
        if P[:, 0].max() < x0 or P[:, 0].min() > x0 + RES * MX or P[:, 1].max() < z0 or P[:, 1].min() > z0 + RES * MZ: continue
        q = np.round(np.stack([(P[:, 0] - x0) / MX, (P[:, 1] - z0) / MZ], 1) * 16).astype(np.int32)
        cv2.fillPoly(m, [q], 1, cv2.LINE_8, 4)
    return m
_lotm = {}; _roofm = {}
def lotm(k):
    if not (0 <= k[0] < 16 and 0 <= k[1] < 16): return None
    if k not in _lotm: _lotm[k] = plan_mask(lotpolys, *k) > 0
    return _lotm[k]
def roofm(k):
    if k not in _roofm: _roofm[k] = plan_mask(roofpolys, *k) > 0
    return _roofm[k]
def parts(L_):
    ok = ~np.isnan(L_[:, 0]); return [L_[a:b] for a, b in runs(ok) if b - a >= 2]
touched = defaultdict(dict)
for n_, w in enumerate(ways):
    L_ = w['line'][~np.isnan(w['line'][:, 0])]
    if len(L_) < 2: continue
    r, c = px(L_[:, 0], L_[:, 1])
    for key in set(zip((r // RES).tolist(), (c // RES).tolist())): touched[key][n_] = w
for key, ws in touched.items():
    bl = block(*key)
    if bl is None: continue
    br, bc = key; x0 = bc * RES * MX - SX / 2; z0 = br * RES * MZ - SZ / 2; m = np.zeros((RES, RES), np.uint8)
    for w in ws.values():
        for pl in parts(w['line']):
            q = np.round(np.stack([(pl[:, 0] - x0) / MX, (pl[:, 1] - z0) / MZ], 1) * 16).astype(np.int32)
            cv2.polylines(m, [q], False, 1, max(1, int(round(w['wd'] / MPP))), cv2.LINE_8, 4)
    if not m.any(): continue
    m = (m > 0) & ~lotm(key) & ~roofm(key)
    new = m & (bl[1] == LAWN); bl[1][new] = CONC; stats['laid_m2'] += new.sum() * MX * MZ
    drawn[key] = m
# ---- junctions: street land within 14 m of where a reworked street meets another (and Bramston Street's old junction with Fernvale
# Road, which came out this morning: bramston_end.py) is tidied too. There and in the verges reworked, concrete under 2.4 m across
# that doesn't reach a property and isn't the path drawn is grass: old corner paths, stubs, and paths round a roundabout that the
# street's path no longer meets
jn_pts = []
for (i, side), v in sidestat.items():
    if v in ('osm', 'none', 'photo', 'photo none'):
        for e_ in ends[i]:
            if len(KE.query_ball_point(e_, 15.0)) >= 2: jn_pts.append(e_)
OLD_ENDS = [(1063.2, -676.0)]
for (cx, cz) in [tuple(p) for p in jn_pts] + OLD_ENDS:
    rad = 20.0 if (cx, cz) not in OLD_ENDS else 12.0
    xs_ = np.arange(cx - rad, cx + rad, 0.1); X_, Z_ = np.meshgrid(xs_, np.arange(cz - rad, cz + rad, 0.1))
    m_ = (np.hypot(X_ - cx, Z_ - cz) < rad) & ~at(lot, X_, Z_); mark(zone, X_[m_], Z_[m_])
def padded(get_, key, pad, fill):
    out = np.full((RES + 2 * pad, RES + 2 * pad), fill, dtype=type(fill))
    for dr in (-1, 0, 1):
        for dc in (-1, 0, 1):
            a_ = get_((key[0] + dr, key[1] + dc))
            if a_ is None: continue
            ys = slice(pad + dr * RES, pad + dr * RES + RES); xs = slice(pad + dc * RES, pad + dc * RES + RES)
            y0_, y1_ = max(0, ys.start), min(out.shape[0], ys.stop); x0_, x1_ = max(0, xs.start), min(out.shape[1], xs.stop)
            out[y0_:y1_, x0_:x1_] = a_[y0_ - ys.start:y1_ - ys.start, x0_ - xs.start:x1_ - xs.start]
    return out
PAD = 160; removed = []
for key in sorted(set(zone) | {(r_, c_) for r_ in range(16) for c_ in range(16)}):
    bl = block(*key)
    if bl is None: continue
    Kb = padded(lambda k: (block(*k) or [None, None])[1], key, PAD, np.uint8(OTHER))
    Zb = padded(lambda k: zone.get(k), key, PAD, False); Db = padded(lambda k: drawn.get(k), key, PAD, False)
    Sb = padded(lambda k: (~lotm(k)) if lotm(k) is not None else None, key, PAD, False)   # street land
    Lb = ndi.binary_dilation(padded(lotm, key, PAD, False) & ((Kb == CONC) | (Kb == ASPH)), iterations=2)   # reaches paving on a property
    Dd = ndi.binary_dilation(Db, iterations=2)
    C = (Kb == CONC) & ~Dd; lab, n = ndi.label(C, structure=np.ones((3, 3), bool))
    if not n: continue
    idx = np.arange(1, n + 1); tot = ndi.sum(np.ones_like(lab), lab, idx); inz = ndi.sum(Zb, lab, idx); onl = ndi.sum(Lb, lab, idx)
    thick = 2 * ndi.maximum(ndi.distance_transform_edt(C), lab, idx) * MPP
    edge = np.zeros(n + 1, bool); edge[np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))] = True
    loose = (inz >= 0.6 * tot) & (onl == 0) & ~edge[1:] & (thick < 2.4)
    length = tot * MPP * MPP / np.maximum(thick, MPP)
    loose |= (onl == 0) & ~edge[1:] & (thick < 2.4) & (length < 8) & (ndi.sum(Sb, lab, idx) >= 0.6 * tot)   # bits in any verge
    if not loose.any(): continue
    kill = np.isin(lab, idx[loose])[PAD:-PAD, PAD:-PAD] & (bl[1] == CONC)
    bl[1][kill] = LAWN; stats['loose_m2'] += kill.sum() * MX * MZ
    for q in idx[loose]:
        yy, xx = np.nonzero(lab[PAD:-PAD, PAD:-PAD] == q)
        if len(yy): removed.append(((xx.mean() + key[1] * RES) * MX - SX / 2, (yy.mean() + key[0] * RES) * MZ - SZ / 2, len(yy) * MX * MZ, 'loose'))
for key in set(zone) | set(drawn):   # lone pixels take their neighbours' kind
    bl = block(*key)
    if bl is None: continue
    ch = ndi.binary_dilation(bl[0] != bl[1], iterations=3)
    if not ch.any(): continue
    Kb = padded(lambda k: (block(*k) or [None, None])[1], key, 3, np.uint8(OTHER))
    nl = cv2.boxFilter((Kb == LAWN).astype(np.uint8), cv2.CV_16U, (5, 5), normalize=False)[3:-3, 3:-3]
    nc = cv2.boxFilter((Kb == CONC).astype(np.uint8), cv2.CV_16U, (5, 5), normalize=False)[3:-3, 3:-3]
    k = bl[1]; a_ = ch & (k == CONC) & (nl >= 17); b_ = ch & (k == LAWN) & (nc >= 17)
    k[a_] = LAWN; k[b_] = CONC; stats['specks'] += int(a_.sum() + b_.sum())
print({k: round(v) for k, v in stats.items()})
if '--removed' in sys.argv: json.dump(removed, open(sys.argv[sys.argv.index('--removed') + 1], 'w'))
changed = [k for k, bl in blocks.items() if (bl[0] != bl[1]).any()]
print(len(changed), 'plan blocks changed')

for dbg in DEBUG:   # a picture of a box: plan before | plan after, OpenStreetMap's lines (moved) in red, drawn in blue, lot lines in grey
    x0, z0, x1, z1 = map(float, dbg[:4]); png = dbg[4]; mpp = 0.2
    xs = np.arange(x0, x1, mpp); zs = np.arange(z0, z1, mpp); Xg, Zg = np.meshgrid(xs, zs); r, c = px(Xg, Zg)
    pal = np.array([[60, 60, 60], [120, 190, 110], [90, 90, 95], [225, 225, 215]], np.uint8)
    def tp(P): return np.round(np.stack([(P[:, 0] - x0) / mpp, (P[:, 1] - z0) / mpp], 1) * 16).astype(np.int32)
    out = []
    for v in (0, 1):
        K = np.zeros(Xg.shape, np.uint8)
        for key in set(zip((r // RES).ravel().tolist(), (c // RES).ravel().tolist())):
            bl = block(*key)
            if bl is None: continue
            mm = (r // RES == key[0]) & (c // RES == key[1]); K[mm] = bl[v][r[mm] % RES, c[mm] % RES]
        im = pal[K].copy()
        for P in lotpolys:
            if P[:, 0].max() < x0 or P[:, 0].min() > x1 or P[:, 1].max() < z0 or P[:, 1].min() > z1: continue
            cv2.polylines(im, [tp(P)], True, (150, 150, 150), 1, cv2.LINE_AA, 4)
        if v:
            for w in ways:
                P = w['P']
                if P[:, 0].max() < x0 or P[:, 0].min() > x1 or P[:, 1].max() < z0 or P[:, 1].min() > z1: continue
                cv2.polylines(im, [tp(P)], False, (230, 40, 40), 1, cv2.LINE_AA, 4)
                for pl in parts(w['line']): cv2.polylines(im, [tp(pl)], False, (40, 60, 230), 1, cv2.LINE_AA, 4)
        out.append(im)
        if v: out.insert(1, pal[K].copy())
    sep = np.full((out[0].shape[0], 6, 3), 255, np.uint8)
    Image.fromarray(np.concatenate([out[0], sep, out[1], sep, out[2]], 1)).save(png)
    print('debug picture', png)

def encode(Kb):
    out = np.zeros(Kb.shape + (3,), np.uint8)
    for ch, kind_ in enumerate((LAWN, ASPH, CONC)):
        m = Kb == kind_; inside = ndi.distance_transform_edt(m); outside = ndi.distance_transform_edt(~m)
        dd = np.where(m, (inside - 0.5) * MPP, -(outside - 0.5) * MPP).astype(np.float32); dd = ndi.gaussian_filter(dd, 1.4)
        out[..., ch] = np.clip(np.round(128 + dd * 80), 0, 255).astype(np.uint8)
    return out
if WRITE:
    for k, v in newfp.items(): FP[k] = v
    T['footpaths'] = FP
    if 'OpenStreetMap' not in T['meta'].get('sources', ''):
        T['meta']['sources'] = T['meta'].get('sources', '') + ' Footpaths partly from OpenStreetMap (c) OpenStreetMap contributors, ODbL.'
    open(TOWN, 'w', encoding='utf-8').write(json.dumps(T, separators=(',', ':')))
    for (br, bc) in changed:
        bl = blocks[br, bc]; ch = bl[0] != bl[1]
        pad = 64; Kb = np.full((RES + 2 * pad, RES + 2 * pad), LAWN, np.uint8); Kb[pad:-pad, pad:-pad] = bl[1]
        for dr in (-1, 0, 1):
            for dc in (-1, 0, 1):
                if dr == dc == 0: continue
                nb = block(br + dr, bc + dc)
                if nb is None: continue
                ys = slice(pad + dr * RES, pad + dr * RES + RES); xs = slice(pad + dc * RES, pad + dc * RES + RES)
                y0_, y1_ = max(0, ys.start), min(Kb.shape[0], ys.stop); x0_, x1_ = max(0, xs.start), min(Kb.shape[1], xs.stop)
                Kb[y0_:y1_, x0_:x1_] = nb[1][y0_ - ys.start:y1_ - ys.start, x0_ - xs.start:x1_ - xs.start]
        F = encode(Kb)[pad:-pad, pad:-pad]; near = ndi.binary_dilation(ch, iterations=4)
        fn = f'{SURF}/{br}_{bc}.webp'; im = np.array(Image.open(fn)); im[near] = F[near]
        Image.fromarray(im).save(fn, lossless=True, method=4)
    print('written')
