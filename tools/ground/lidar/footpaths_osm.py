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
  messy"). Where the photo can't call a stretch, the side is read as a whole (infer_side: 13 December 2026, the rest of Moorooka's
  street sides): a path at the distance its pale band is seen at most, when that's on a fifth or more of the rows the photo can see;
  grass when the rows it can see are mown grass with no band. Where none of that can tell, the side takes after its street (13
  December 2026, the context pass below): a path when the next piece of the same street on the same side has one, grass when it has
  none and the other side has none, and with no next piece known, a path when the other side has one. Anything else is left as it was.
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
  match where the path covers half the side or more, and to none where it is known not to be there;
- each of the 13 roundabouts is designed as a whole, after everything else is drawn (Ash: "If paths are all over the place like
  this, wipe it typically with grass and create a path that makes sense connecting them"): see "the roundabouts, designed" below;
- a path end within 20 m of a junction that doesn't meet another path runs straight on (up to 12 m) to the next path or the kerb,
  drawn after the tidy, so it never cuts an old path into bits the tidy would take, and never into a roundabout.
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
nbuild = len(roofpolys)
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
def infer_side(X, Z, vok):
    """The whole side at once, where photo_side can't call a stretch (Ash, 12 December 2026: "trees and such seem to get in the way of
    lidar images. Find a better way to connect the footpaths properly"; 13 December 2026, yes to the rest of Moorooka's street sides).
    A path is laid along a whole street side as one thing, so the side is read as one: on every row the photo can see (not shade, not
    tree canopy, which is darker or rougher green than mown grass, not a car or a roof, and not a driveway across the verge), where a
    pale band 0.8 to 2.8 m wide lies, and the distance it lies at most often, give or take 0.6 m. A path when that band is on a fifth or
    more of the rows it can see (tested on the 1,076 sides OpenStreetMap has mapped: right 92% of the times it calls a path, and it
    calls 57% of them), grass when it's on under 8% of 20 m or more of rows it can see and they're mostly mown grass (right 34 times
    in 36). Anything else is left as it was."""
    n, m = X.shape; rgb = LC.aer_at(X.ravel(), Z.ravel()); c = LC.aer_class(rgb).reshape(n, m)
    rr = rgb.reshape(n, m, 3).astype(float); br = rr.max(2) / 255.0; g = rr.mean(2); rough = np.abs(g - ndi.uniform_filter(g, 5)) / 255.0
    canopy = (c == 3) & ((br < 0.36) | (rough > 0.06)); hidden = (c == 0) | canopy | (c == 4)
    pale = (c == 2) & vok; cnt = vok.sum(1); drive = (cnt > 0) & (pale.sum(1) >= 0.7 * np.maximum(cnt, 1))
    vis = (cnt >= 3) & ~drive & ((vok & ~hidden).sum(1) >= 0.6 * np.maximum(cnt, 1)); lawn = (c == 3) & ~canopy & vok
    cen = np.full(n, np.nan)
    for r in np.where(vis)[0]:
        row = pale[r]; best = None; j = 0
        while j < m:
            if row[j]:
                k = j
                while k + 1 < m and row[k + 1]: k += 1
                wd = (k - j + 1) * 0.2; ctr = TK[j] + (wd - 0.2) / 2
                if 0.8 <= wd <= 2.8 and ctr >= 0.6 and (best is None or wd > best[0]): best = (wd, ctr)
                j = k + 1
            else: j += 1
        if best: cen[r] = best[1]
    nv = int(vis.sum())
    if nv == 0: return None, None
    h = np.histogram(cen[vis & ~np.isnan(cen)], bins=np.arange(0, 12.2, 0.2))[0].astype(float)
    peak = (int(np.argmax(np.convolve(h, np.ones(7), 'same'))) + 0.5) * 0.2
    sup = float(((np.abs(cen - peak) <= 0.6) & vis).sum()) / nv; lawnf = float(lawn[vis].sum() / max(vok[vis].sum(), 1))
    if sup >= 0.2 and nv * 0.2 >= 2: return 'path', peak
    if nv * 0.2 >= 20 and sup < 0.08 and lawnf >= 0.6: return 'grass', None
    return None, None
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
def verge_of(i, Pq, Nq, hw, sg):
    """The verge: s along the street, t out from the kerb; points nearest this street, on street land up to the first lot pixel."""
    X = Pq[:, None, 0] + sg * Nq[:, None, 0] * (hw + TK[None, :]); Z = Pq[:, None, 1] + sg * Nq[:, None, 1] * (hw + TK[None, :])
    _, jn = KR.query(np.stack([X.ravel(), Z.ravel()], 1)); mine = (rid[jn] == i).reshape(X.shape)
    street = ~at(lot, X, Z); first = np.argmax(~street, 1); first[street.all(1)] = len(TK)
    vw = np.where(first < len(TK), TK[np.minimum(first, len(TK) - 1)], 99.0)
    verge = TK[None, :] < np.minimum(vw, 12.0)[:, None]; vok = verge & mine
    return X, Z, vok, vw
def apply_side(i, side, sel, S, Pq, Nq, hw, sg, X, Z, vok, vw, cov, tko, grass, done, status):
    """A street side whose path is known (or known not to be there): its verge rebuilt and its path drawn (see above)."""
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
        if old and old[side] != 0 and (status in ('none', 'inferred none', 'context none') or (status == 'photo none' and not cov.any())):
            newfp.setdefault(str(i), list(old))[side] = 0; stats['fp_none'] += 1
        return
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
    if status in ('photo', 'inferred', 'context'):   # the photo's path (or the street's) as a line along the street, one per stretch
        for a0, a1 in runs(cov):
            k_ = np.arange(a0, a1, 2); k_ = np.append(k_, a1 - 1)
            L_ = rp[sel[k_]] + sg * rn[sel[k_]] * (rhw[sel[k_]] + sm[k_])[:, None]
            photo_lines.append(dict(id=f'photo-{i}-{side}-{a0}', t={}, P=L_, line=L_, wd=1.3, road=i, ends=(a0 == 0 or S[a0] < 14, a1 == len(S) or S[-1] - S[a1 - 1] < 14)))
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
        X, Z, vok, vw = verge_of(i, Pq, Nq, hw, sg)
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
            if status == 'photo unclear':   # the side as a whole (infer_side)
                kind, peak = infer_side(X, Z, vok)
                if kind == 'path':
                    cov = vok.any(1); tko = np.where(cov, peak, np.nan); grass = np.zeros(len(S), bool); done = cov.copy(); status = 'inferred'
                    stats['inferred_path_m'] += cov.sum() * 0.2
                elif kind == 'grass':
                    cov = np.zeros(len(S), bool); grass = np.ones(len(S), bool); done = grass.copy(); status = 'inferred none'
                    stats['inferred_grass_m'] += len(S) * 0.2
            if not cov.any() and not grass.any():
                sidestat[(i, side)] = status
                continue
        elif status == 'osm': done = cov.copy()
        else: done = np.ones(len(S), bool)
        apply_side(i, side, sel, S, Pq, Nq, hw, sg, X, Z, vok, vw, cov, tko, grass, done, status)
# ---- the sides nothing could read, from the street they're on (Ash, 13 December 2026, "Continue"; of the paths: "create a path that
# makes sense connecting them"). A footpath runs on along a street, so a side neither OpenStreetMap nor the photo can tell takes after
# the next piece of the same street on the same side (the same name, carrying straight on at a shared end): a path when the next
# pieces have one (on the sides whose answer is known this is right 93% of the time), grass when they have none and the other side
# hasn't one either (89%); with no next piece known, a path when the street's other side has one (81%). Anything else is left as it
# was. Decided sides count for their neighbours, so a run of them along a street between two known pieces fills in. A path goes at the
# known pieces' distance from the kerb (or the other side's), kept inside the verge, and its verge is rebuilt like any known side's.
cends = defaultdict(list)
for i in set(rid.tolist()):
    c = np.array(R[i][5], float).reshape(-1, 2) / 10
    cends[(round(c[0][0]), round(c[0][1]))].append((i, 0)); cends[(round(c[-1][0]), round(c[-1][1]))].append((i, 1))
def end_dirs(i):
    c = np.array(R[i][5], float).reshape(-1, 2) / 10; d0 = c[1] - c[0]; d1 = c[-1] - c[-2]
    return d0 / (np.hypot(*d0) + 1e-9), d1 / (np.hypot(*d1) + 1e-9)
nextp = defaultdict(list)   # (street, side) -> the same street's next pieces, on the same side
for lst in cends.values():
    for (i, ei) in lst:
        for (j, ej) in lst:
            if i >= j or R[i][4] is None or R[i][4] != R[j][4]: continue
            di = end_dirs(i)[ei] * (1 if ei == 1 else -1); dj = end_dirs(j)[ej] * (1 if ej == 0 else -1)
            if float(di @ dj) < np.cos(np.radians(35)): continue
            same = (ei == 1 and ej == 0) or (ei == 0 and ej == 1)
            for sd in (0, 1):
                s2 = sd if same else 1 - sd; nextp[(i, sd)].append((j, s2)); nextp[(j, s2)].append((i, sd))
def known(i, sd):
    v = sidestat.get((i, sd)); return 1 if v in ('osm', 'photo', 'inferred', 'context') else 0 if v in ('none', 'photo none', 'inferred none', 'context none') else None
def path_off(i, sd):   # a known path's distance from the kerb (m)
    if (i, sd) in smooth:
        sm_ = smooth[(i, sd)][1]
        if (~np.isnan(sm_)).any(): return float(np.nanmedian(sm_))
    v = newfp.get(str(i), FP.get(str(i), [0, 0]))[sd]
    return v / 10 if v else None
for rnd in range(6):
    todo = []
    for (i, sd), v in sorted(sidestat.items()):
        if v != 'photo unclear': continue
        nx = [(j, s2) for (j, s2) in nextp.get((i, sd), []) if known(j, s2) is not None]; o = known(i, 1 - sd)
        if nx and all(known(j, s2) for j, s2 in nx): todo.append((i, sd, 1, [path_off(j, s2) for j, s2 in nx]))
        elif nx and not any(known(j, s2) for j, s2 in nx) and o != 1: todo.append((i, sd, 0, []))
        elif not nx and o == 1: todo.append((i, sd, 1, [path_off(i, 1 - sd)]))
    if not todo: break
    for i, sd, d, offs in todo:
        sel = np.where(rid == i)[0]; S = rs[sel]; Pq = rp[sel]; Nq = rn[sel]; hw = rhw[sel][0]; sg = 1 if sd == 0 else -1
        X, Z, vok, vw = verge_of(i, Pq, Nq, hw, sg)
        offs = [x for x in offs if x]
        if d == 1 and offs:
            cov = vok.any(1); tko = np.where(cov, float(np.median(offs)), np.nan); grass = np.zeros(len(S), bool)
            apply_side(i, sd, sel, S, Pq, Nq, hw, sg, X, Z, vok, vw, cov, tko, grass, cov.copy(), 'context')
            stats['context_path_m'] += cov.sum() * 0.2
        elif d == 0:
            cov = np.zeros(len(S), bool); grass = np.ones(len(S), bool)
            apply_side(i, sd, sel, S, Pq, Nq, hw, sg, X, Z, vok, vw, cov, np.full(len(S), np.nan), grass, grass.copy(), 'context none')
            stats['context_grass_m'] += len(S) * 0.2
    stats['context_rounds'] = rnd + 1
print(Counter(sidestat.values()), 'street sides')
km = defaultdict(float)
for (i, side), v in sidestat.items():
    c = np.array(R[i][5], float).reshape(-1, 2) / 10; km[v] += float(np.hypot(*np.diff(c, axis=0).T).sum()) / 1000
print({k: round(v, 1) for k, v in km.items()}, 'km of street side')

if os.environ.get('FP_SIDES'):   # each street side's status, for looking at what's left (and stop there with FP_SIDES_ONLY)
    json.dump({f'{i},{sd}': v for (i, sd), v in sidestat.items()}, open(os.environ['FP_SIDES'], 'w'))
    if os.environ.get('FP_SIDES_ONLY'): sys.exit(0)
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
ways += photo_lines
# ---- lots with a building on them (houses, shops: their driveways are kept); the others (parks, reserves) can be tidied too
lotid = np.zeros((NG, NG), np.int32)
for n_, P in enumerate(lotpolys): cv2.fillPoly(lotid, [gpx(P)], n_ + 1)
roof4 = np.zeros((NG, NG), np.uint8)
for P in roofpolys[:nbuild]: cv2.fillPoly(roof4, [gpx(P)], 1)
built = np.zeros(len(lotpolys) + 1, bool); built[np.unique(lotid[roof4 > 0])] = True; built[0] = False
builtlot = built[lotid]; del lotid, roof4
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
_builtm = {}
def builtm(k):
    if not (0 <= k[0] < 16 and 0 <= k[1] < 16): return None
    if k not in _builtm:
        cc, rr = np.meshgrid(np.arange(RES), np.arange(RES)); x = (k[1] * RES + cc + 0.5) * MX - SX / 2; z = (k[0] * RES + rr + 0.5) * MZ - SZ / 2
        _builtm[k] = at(builtlot, x, z)
    return _builtm[k]
# ---- roundabouts designed (Ash, 12 December 2026, of the Koala Road one by Moolabin Park: "If paths are all over the place like
# this, wipe it typically with grass and create a path that makes sense connecting them in a way that feels correct. Dont use lidar
# for this as it's too inaccurate"). The 13 of them (app.html MOO_RINGS: centre, the ring's centre-line radius): each one's outer
# kerb is read from the plan (where its asphalt ends, between the streets); they are designed after everything else is drawn (below)
MOO_RINGS = [(327.95, -232.78, 12.39), (-100.34, -460.7, 4.94), (889.62, -1616.29, 13.6), (288.02, 677.97, 12.39),
             (-28.64, -647.31, 11.66), (117.65, -366.41, 8.97), (675.39, -69.89, 15.51), (-729.31, 1440.37, 7.7),
             (515.16, -1506.89, 10.88), (-1090.36, 1491.91, 12.39), (-738.21, -990.44, 7.34), (103.19, -268.33, 10.65),
             (238.55, -1346.98, 10.88)]
walks = [(np.array(r[5], float).reshape(-1, 2) / 10, max(1.3, r[3] / 10)) for r in R if r[0] == 7 and len(r[5]) >= 4]
rings = []
for (cx, cz, rr) in MOO_RINGS:
    ang = np.radians(np.arange(0, 360, 2.0)); rad = np.arange(2.0, rr + 18, 0.2)
    K_ = get(cx + np.cos(ang)[:, None] * rad[None], cz + np.sin(ang)[:, None] * rad[None]); rk = []
    for a_ in range(len(ang)):   # where the ring's own asphalt (at its centre-line radius) ends
        asp = K_[a_] == ASPH; j0 = int(np.argmin(np.abs(rad - rr)))
        if not asp[j0]:
            nr = np.where(asp & (np.abs(rad - rr) <= 3.0))[0]
            if not len(nr): continue
            j0 = int(nr[np.argmin(np.abs(rad[nr] - rr))])
        rest = ~asp[j0:]
        if rest.any(): rk.append(rad[j0 + int(np.argmax(rest))])
    Rk = float(np.percentile(rk, 30)) if len(rk) >= 10 else rr + 3.0
    Rw = Rk + 20.0; Rpark = Rk + 25.0
    haswalk = any(np.hypot(Pw_[:, 0] - cx, Pw_[:, 1] - cz).min() < Rpark for Pw_, _ in walks)
    rings.append((cx, cz, Rk, Rw, Rpark, haswalk))
    xs_ = np.arange(cx - Rw, cx + Rw, 0.1); X_, Z_ = np.meshgrid(xs_, np.arange(cz - Rw, cz + Rw, 0.1))
    m_ = (np.hypot(X_ - cx, Z_ - cz) < Rw) & ~at(lot, X_, Z_); mark(zone, X_[m_], Z_[m_])
# ---- every path end near a junction runs straight on to the next path, or to the kerb (at most 12 m)
allpts = []; allid = []
for n_, w in enumerate(ways):
    L_ = w['line']; ok_ = ~np.isnan(L_[:, 0]); allpts.append(L_[ok_]); allid += [n_] * int(ok_.sum())
KP = cKDTree(np.vstack([a_ for a_ in allpts if len(a_)])); allid = np.array(allid)
ext_lines = []
for n_, w in enumerate(ways):
    L_ = w['line']; okL = ~np.isnan(L_[:, 0])
    for pa, pb in runs(okL):
        pl = L_[pa:pb]
        if len(pl) < 4: continue
        for at_end in (0, 1):
            e_ = pl[-1] if at_end else pl[0]; d_ = unit(pl[-1] - pl[-4]) if at_end else unit(pl[0] - pl[3])
            if len(KE.query_ball_point(e_, 20.0)) < 2: continue   # not near a junction
            if any(allid[j] != n_ for j in KP.query_ball_point(e_, 1.0)): continue   # already meets another path
            ext = []
            for k in range(1, 31):
                q = e_ + d_ * 0.4 * k
                if at(lot, q[0:1], q[1:2])[0] or get(q[0:1], q[1:2])[0] == ASPH: break
                ext.append(q)
                if any(allid[j] != n_ for j in KP.query_ball_point(q, 0.7)): break
            else: ext = []
            if len(ext) >= 2: ext_lines.append(dict(id='end-ext', t={}, P=np.array(ext), line=np.array(ext), wd=w['wd'])); stats['end_ext'] += 1
# ---- draw them: on lawn, on street land, never on a roof or a pool
def draw(lines):
    touched = defaultdict(dict)
    for n_, w in enumerate(lines):
        L_ = w['line'][~np.isnan(w['line'][:, 0])]
        if len(L_) < 2: continue
        r, c = px(L_[:, 0], L_[:, 1])
        for key in set(zip((r // RES).tolist(), (c // RES).tolist())): touched[key][n_] = w
    for key, ws in touched.items():
        bl = block(*key)
        if bl is None: continue
        br, bc = key; x0 = bc * RES * MX - SX / 2; z0 = br * RES * MZ - SZ / 2; m = np.zeros((RES, RES), np.uint8)
        mp = np.zeros((RES, RES), np.uint8)
        for w in ws.values():
            for pl in parts(w['line']):
                q = np.round(np.stack([(pl[:, 0] - x0) / MX, (pl[:, 1] - z0) / MZ], 1) * 16).astype(np.int32)
                cv2.polylines(mp if w.get('park') else m, [q], False, 1, max(1, int(round(w['wd'] / MPP))), cv2.LINE_8, 4)
        if not m.any() and not mp.any(): continue
        m = ((m > 0) & ~lotm(key) & ~roofm(key)) | ((mp > 0) & ~builtm(key) & ~roofm(key))
        new = m & (bl[1] == LAWN); bl[1][new] = CONC; stats['laid_m2'] += new.sum() * MX * MZ
        drawn[key] = (drawn[key] | m) if key in drawn else m
draw(ways)
if os.environ.get('FP_DUMP'):   # for working on the roundabouts on their own: the plan round them as it is here
    import pickle
    keys = set()
    for (cx, cz, Rk, Rw, Rpark, haswalk) in rings:
        H = Rpark + 9.0; ra, ca = px(cx - H, cz - H); rb_, cb = px(cx + H, cz + H)
        keys |= {(a, b) for a in range(int(ra) // RES, int(rb_) // RES + 1) for b in range(int(ca) // RES, int(cb) // RES + 1) if 0 <= a < 16 and 0 <= b < 16}
    pickle.dump(dict(blocks={k: block(*k) for k in keys}, lotm={k: lotm(k) for k in keys}, roofm={k: roofm(k) for k in keys},
                     builtm={k: builtm(k) for k in keys}, drawn={k: drawn.get(k) for k in keys}, sidestat=sidestat, rings=rings,
                     walks=walks), open(os.environ['FP_DUMP'], 'wb'))
# ---- the roundabouts, designed. Within 20 m of each one's outer kerb, all paving on street land (and in a park within 25 m, where
# the model's park paths run) is grass, except paving 4 m or more across (a forecourt, a car park entry); then:
# - each street side's path, as drawn just past that (20 to 28 m out), is carried in at its distance from the kerb and on round the
#   corner to the next street's, following the kerb (the plan's asphalt less its driveways, its line smoothed over a metre or so),
#   its distance easing from one street's to the next's and kept inside the verge (its middle 0.75 m or more from the kerb and from
#   the property line; where a park comes right up to the kerb, it may run 1.5 m into the park's edge);
# - a side with no path (none drawn there, or known to have none) gets none: a corner between a side with a path and one without
#   takes it about halfway round, where it turns in to the kerb (where people would cross);
# - each driveway that reaches the property line (its mouth 2.4 to 10 m across) gets a clean crossover, 3 m wide, straight to the
#   kerb;
# - the park paths that meet the roundabout are drawn again, straight in to the footpath (or the kerb, where there's none);
# - in the ring's middle, paths across it go; a concrete apron round it stays.
def win(get_, r0, r1, c0, c1, fill):   # a window of the plan (or of a per-block mask), any size, across blocks
    out = np.full((r1 - r0, c1 - c0), fill)
    for br in range(r0 // RES, (r1 - 1) // RES + 1):
        for bc in range(c0 // RES, (c1 - 1) // RES + 1):
            if not (0 <= br < 16 and 0 <= bc < 16): continue
            a_ = get_((br, bc))
            if a_ is None: continue
            ra, rb_ = max(r0, br * RES), min(r1, (br + 1) * RES); ca, cb = max(c0, bc * RES), min(c1, (bc + 1) * RES)
            out[ra - r0:rb_ - r0, ca - c0:cb - c0] = a_[ra - br * RES:rb_ - br * RES, ca - bc * RES:cb - bc * RES]
    return out
def disk(rad): n_ = int(round(rad / MPP)); return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * n_ + 1, 2 * n_ + 1))
ring_info = []; DEBUG_RINGS = globals().get('DEBUG_RINGS')   # a list, when tools work on the roundabouts on their own
for (cx, cz, Rk, Rw, Rpark, haswalk) in rings:
    H = Rpark + 9.0
    r0, c0 = (int(v) for v in px(cx - H, cz - H)); r1, c1 = (int(v) + 1 for v in px(cx + H, cz + H))
    r0, c0, r1, c1 = max(r0, 0), max(c0, 0), min(r1, 16 * RES), min(c1, 16 * RES)
    K = win(lambda k: block(*k)[1], r0, r1, c0, c1, np.uint8(OTHER)); K_in = K.copy()
    Lm = win(lotm, r0, r1, c0, c1, False); Rf = win(roofm, r0, r1, c0, c1, False); Bt = win(builtm, r0, r1, c0, c1, False)
    X, Z = np.meshgrid((np.arange(c0, c1) + 0.5) * MX - SX / 2, (np.arange(r0, r1) + 0.5) * MZ - SZ / 2); dd = np.hypot(X - cx, Z - cz)
    def wpx(P): return np.round(np.stack([(P[:, 0] + SX / 2) / MX - 0.5 - c0, (P[:, 1] + SZ / 2) / MZ - 0.5 - r0], 1) * 16).astype(np.int32)
    def wij(P):
        P = np.atleast_2d(P); return np.floor((P[:, 1] + SZ / 2) / MZ).astype(int) - r0, np.floor((P[:, 0] + SX / 2) / MX).astype(int) - c0
    # the carriageway: the plan's asphalt within the streets (their width and 0.6 m), and where it is 6 m or more across off a
    # property (a corner's kerb rounding off), not the driveways
    Corr = np.zeros(K.shape, np.uint8); x0w, x1w, z0w, z1w = cx - H, cx + H, cz - H, cz + H
    for r in R:
        if r[0] > 3: continue
        Pr = np.array(r[5], float).reshape(-1, 2) / 10
        if not len(Pr): continue   # (a street taken out: its points emptied)
        if Pr[:, 0].max() < x0w - 30 or Pr[:, 0].min() > x1w + 30 or Pr[:, 1].max() < z0w - 30 or Pr[:, 1].min() > z1w + 30: continue
        cv2.polylines(Corr, [wpx(Pr)], False, 1, max(1, int(round((r[3] / 10 + 1.2) / MPP))), cv2.LINE_8, 4)
    A = K == ASPH
    opened = cv2.morphologyEx(A.astype(np.uint8), cv2.MORPH_OPEN, disk(3.0)) > 0
    C = A & ((Corr > 0) | (dd < Rk) | (opened & ~Lm))
    labO, nO = ndi.label(~C)   # what lies outside the carriageway: not the ring's middle or the islands
    border = np.unique(np.concatenate([labO[0], labO[-1], labO[:, 0], labO[:, -1]])); border = border[border > 0]
    O = np.isin(labO, border)
    Cs = ndi.gaussian_filter(C.astype(np.float32), 1.2 / MPP) > 0.5   # the kerb's line without its little bumps
    D = ndi.distance_transform_edt(~Cs, sampling=(MZ, MX))
    # each street side's path just outside the zone: across the verge every 1 m, 20 to 28 m out
    near = np.array(KR.query_ball_point([cx, cz], Rw + 7.0), int); near = np.sort(near[np.hypot(*(rp[near] - [cx, cz]).T) >= Rw - 1.0])
    rows = defaultdict(list); tt = np.arange(-1.5, 9.0, 0.1)
    for j in near[::5]:
        for side, sg in ((0, 1), (1, -1)):
            Pt = rp[j] + sg * rn[j] * (rhw[j] + tt)[:, None]; ri, ci = wij(Pt)
            if ri.min() < 0 or ci.min() < 0 or ri.max() >= K.shape[0] or ci.max() >= K.shape[1]: continue
            Ct = C[ri, ci]; ex = np.where(Ct[:-1] & ~Ct[1:])[0]
            if not len(ex) or tt[ex[0] + 1] > 2.5: continue
            k0 = ex[0] + 1; found = None
            if sidestat.get((int(rid[j]), side)) not in ('none', 'photo none', 'median'):
                seg = (K[ri, ci] == CONC) & ~Lm[ri, ci]; seg[:k0] = False; seg[k0 + 60:] = False
                for a_, b_ in runs(seg):
                    if 0.6 <= (b_ - a_) * 0.1 <= 2.6: found = (a_ + b_) // 2; break
            rows[(int(rid[j]), side)].append((Pt, k0, found, ri, ci))
    pts = []
    for (i, side), lst in rows.items():
        f_ = [D[ri[f], ci[f]] for (Pt, k0, f, ri, ci) in lst if f is not None]
        has = len(f_) >= 0.4 * len(lst); dmed = float(np.median(f_)) if has else 0.0
        for (Pt, k0, f, ri, ci) in lst:
            q = f if (has and f is not None) else min(len(tt) - 1, k0 + (int(round(dmed / 0.1)) if has else 15))
            if O[ri[q], ci[q]]: pts.append((Pt[q, 0], Pt[q, 1], 1.0 if has else 0.0, dmed, labO[ri[q], ci[q]]))
    pts = np.array(pts, float).reshape(-1, 5)
    # the path's place round the roundabout: its distance from the kerb and whether it is there, eased between the street sides
    # facing the same corner (inverse distance squared)
    Zst = (~Lm | (Lm & ~Bt & (D <= 1.5))) & O & (dd < Rw + 1.5); Pf = np.zeros(K.shape); Df = np.zeros(K.shape)
    for q in np.unique(labO[Zst]):
        sel = pts[:, 4] == q
        if not sel.any(): continue
        yy, xx = np.nonzero(Zst & (labO == q))
        w_ = 1.0 / ((X[yy, xx][:, None] - pts[sel, 0][None]) ** 2 + (Z[yy, xx][:, None] - pts[sel, 1][None]) ** 2 + 4.0)
        Pf[yy, xx] = (w_ * pts[sel, 2]).sum(1) / w_.sum(1)
        Df[yy, xx] = (w_ * pts[sel, 2] * pts[sel, 3]).sum(1) / np.maximum((w_ * pts[sel, 2]).sum(1), 1e-9)
    # wipe: street land within 20 m of the kerb, and the park within 25 m where park paths run, except paving 4 m or more across
    Kc = K == CONC; thick = cv2.morphologyEx(Kc.astype(np.uint8), cv2.MORPH_OPEN, disk(2.0)) > 0
    wipe = Kc & ~thick & (((~Lm | (Lm & ~Bt & (D <= 1.5))) & O & (dd < Rw)) | ((Lm & ~Bt & (dd < Rpark)) if haswalk else False))
    K[wipe] = LAWN; stats['ring_wiped_m2'] += wipe.sum() * MX * MZ
    # the ring's middle: paths across it go; a concrete apron round it (as far from the centre all the way) stays
    il, iln = ndi.label((K == CONC) & ~O & ~C & (dd < Rk + 1), structure=np.ones((3, 3), bool))
    for q in range(1, iln + 1):
        m_ = il == q
        if dd[m_].std() >= 1.0: K[m_] = LAWN; stats['ring_middle_m2'] += m_.sum() * MX * MZ
    # the path's distance from the kerb, kept inside the verge (its middle 0.75 m or more from the kerb and from the property line),
    # and where it ends (a side with a path meeting one without), turning in to the kerb as it does
    V = D + ndi.distance_transform_edt(~Lm, sampling=(MZ, MX)); dt = np.clip(Df, 0.75, np.maximum(V - 0.75, 0.75))
    dt = dt * np.clip((Pf - 0.5) / 0.2, 0, 1)
    band = Zst & (Pf >= 0.5) & (np.abs(D - dt) <= 0.65) & ~Rf & ~C
    new_ = band & (K == LAWN); K[new_] = CONC; stats['ring_band_m2'] += new_.sum() * MX * MZ
    lines = np.zeros(K.shape, np.uint8)
    # driveways that reach the property line: a clean crossover, 3 m wide, straight to the kerb
    Pv = Bt & ((K_in == CONC) | (K_in == ASPH))
    touch = ndi.binary_dilation(Pv, iterations=3) & ~Lm & O & (dd < Rw); tl, tn = ndi.label(touch); ncross = 0
    for q in range(1, tn + 1):
        yy, xx = np.nonzero(tl == q)
        if not 36 <= len(yy) <= 150: continue   # a driveway's mouth, 2.4 to 10 m across (not a car park's or a yard's long edge)
        pq = np.array([X[yy, xx].mean(), Z[yy, xx].mean()])
        _, jq = KR.query(pq); dq = rp[jq] - pq; dq = dq - rd[jq] * (dq @ rd[jq]); Ld = float(np.hypot(*dq))
        if Ld < 0.5 or Ld > rhw[jq] + 9: continue
        u_ = dq / Ld; Q = pq + u_[None] * (0.2 * np.arange(-3, 60))[:, None]; qi, qj = wij(Q)
        okq = (qi >= 0) & (qj >= 0) & (qi < K.shape[0]) & (qj < K.shape[1])
        hit = np.where(okq & C[np.clip(qi, 0, K.shape[0] - 1), np.clip(qj, 0, K.shape[1] - 1)])[0]
        if not len(hit): continue
        cv2.polylines(lines, [wpx(Q[[0, hit[0]]])], False, 1, int(round(3.0 / MPP)), cv2.LINE_8, 4); ncross += 1
    cm = (lines > 0) & ~Lm & O & ~C & ~Rf; new_ = cm & (K == LAWN); K[new_] = CONC; stats['ring_crossovers'] += ncross
    # the park paths: drawn again from 30 m out, straight in to the footpath, or to the kerb
    wl = np.zeros(K.shape, np.uint8); nwalk = 0
    def stop_at(Pq_):
        qi, qj = wij(Pq_); qi = np.clip(qi, 0, K.shape[0] - 1); qj = np.clip(qj, 0, K.shape[1] - 1)
        return C[qi, qj] | (Zst[qi, qj] & (Pf[qi, qj] >= 0.5) & (D[qi, qj] <= Df[qi, qj] + 0.65))
    for Pw, ww in walks:
        if np.hypot(Pw[:, 0] - cx, Pw[:, 1] - cz).min() > Rpark: continue
        dense_ = [Pw[0]]
        for a_, b_ in zip(Pw[:-1], Pw[1:]):
            k_ = max(1, int(np.hypot(*(b_ - a_)) / 0.4)); dense_ += list(a_ + np.outer(np.arange(1, k_ + 1) / k_, b_ - a_))
        Dn = np.array(dense_); dn = np.hypot(Dn[:, 0] - cx, Dn[:, 1] - cz)
        for a_, b_ in runs(dn <= Rpark + 5):
            if b_ - a_ < 3: continue
            pl = Dn[a_:b_]
            if np.hypot(*(pl[0] - [cx, cz])) < np.hypot(*(pl[-1] - [cx, cz])): pl = pl[::-1]   # from outside in
            st_ = stop_at(pl)
            if st_.any(): pl = pl[:max(2, int(np.argmax(st_)) + 1)]
            elif np.hypot(*(pl[-1] - [cx, cz])) < Rw + 3 and len(pl) >= 4:
                d_ = unit(pl[-1] - pl[-4]); ext = pl[-1] + d_[None] * (0.4 * np.arange(1, 38))[:, None]; se = stop_at(ext)
                if se.any(): pl = np.vstack([pl, ext[:int(np.argmax(se)) + 1]])
            cv2.polylines(wl, [wpx(pl)], False, 1, max(1, int(round(ww / MPP))), cv2.LINE_8, 4); nwalk += 1
    wm = (wl > 0) & ~Bt & ~Rf & ~C; new_ = wm & (K == LAWN); K[new_] = CONC; stats['ring_walks'] += nwalk
    mine = band | cm | wm | (~O & (K == CONC) & (dd < Rw))   # with the islands, so the tidy after leaves them be
    for br in range(r0 // RES, (r1 - 1) // RES + 1):   # back into the plan
        for bc in range(c0 // RES, (c1 - 1) // RES + 1):
            bl = block(br, bc)
            if bl is None: continue
            ra, rb_ = max(r0, br * RES), min(r1, (br + 1) * RES); ca, cb = max(c0, bc * RES), min(c1, (bc + 1) * RES)
            sl_b = (slice(ra - br * RES, rb_ - br * RES), slice(ca - bc * RES, cb - bc * RES)); sl_w = (slice(ra - r0, rb_ - r0), slice(ca - c0, cb - c0))
            bl[1][sl_b] = K[sl_w]
            if mine[sl_w].any():
                dm = drawn.setdefault((br, bc), np.zeros((RES, RES), bool)); dm[sl_b] |= mine[sl_w]
    if DEBUG_RINGS is not None: DEBUG_RINGS.append(dict(c=(cx, cz), r0=r0, c0=c0, K_in=K_in, K=K.copy(), pts=pts, Pf=Pf, Df=Df, C=C, O=O, D=D, band=band, Rw=Rw, Rk=Rk, Lm=Lm, rows=rows))
    ring_info.append((round(cx), round(cz), round(Rk, 1), len(rows), int((pts[:, 2] > 0).sum()), int((pts[:, 2] == 0).sum()), ncross, nwalk))
print('roundabouts (x, z, outer kerb radius, street sides, path points, no-path points, crossovers, park paths):', ring_info)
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
# the path ends joined up (above), drawn now the tidy is done, so a new piece never cuts an old path into bits the tidy would take;
# and never into a roundabout's zone, which is designed as a whole
for w in ext_lines:
    inr = np.zeros(len(w['line']), bool)
    for (cx, cz, Rk, Rw, Rpark, haswalk) in rings: inr |= np.hypot(w['line'][:, 0] - cx, w['line'][:, 1] - cz) < Rw + 2
    if inr.any(): w['line'] = w['line'][:int(np.argmax(inr))]
draw([w for w in ext_lines if len(w['line']) >= 2])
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
