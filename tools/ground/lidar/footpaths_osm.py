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

Then, on every street side (class 3 or less, not a bridge):
- where OpenStreetMap has a footpath along it: the plan's own path strips along that side are grassed over (concrete running 6 m
  or more along the street, under 2.4 m across: driveways, front paths and paved shop fronts that cross the verge stay), and
  OpenStreetMap's path is drawn: at its distance from the kerb smoothed over 30 m (so it runs straight, parallel to the kerb), at
  least 0.75 m to its middle and inside the verge (street land, kerb to property line), 1.3 m wide (a shared path 2.5 m, or its
  mapped width), round the corners on OpenStreetMap's own line, on lawn only: never over a road, a driveway, a roof, a pool or into
  a property;
- where OpenStreetMap says that side has none (and has no path along it): the plan's path strips along it are grassed over (not on
  a one-way carriageway, whose side with none is its median);
- in the verges worked on, concrete left lying loose (not reaching a property, not on the path drawn: an old path's stub between
  two driveways) is grass, and so is a piece under 2.4 m across that leaves the path for 5 m or more, off the street's line or past
  its end, without reaching a property (an old corner path running off into the grass where a junction has gone, as at the end of
  Bramston Street, whose junction with Fernvale Road came out this morning); kerb ramps, driveways and paved fronts stay. Lone
  pixels left by all this take their neighbours' kind;
- anywhere else nothing is changed.
- town.json footpaths (each side's path distance from the kerb, used by the far view, the walkers and the street lights) is set
  to OpenStreetMap's where it covers half the side or more, and to none where it says there is none.
Paths away from the streets (in parks, schools, between houses) are left as they are.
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
REPO = sys.argv[1]; WRITE = '--write' in sys.argv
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
        if abs(float(D[k] @ rd[jj])) > 0.85 and -2 < tk < 12:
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

# ---- street side by street side: grass over the plan's strips where OpenStreetMap has a path or says none; the smoothed distance
zone = {}; drawn = {}   # per plan block: the verges worked on, and the path drawn
def mark(dct, x, z):
    r, c = px(x, z)
    for key in set(zip((r // RES).ravel().tolist(), (c // RES).ravel().tolist())):
        if not (0 <= key[0] < 16 and 0 <= key[1] < 16): continue
        m = (r // RES == key[0]) & (c // RES == key[1])
        dct.setdefault(key, np.zeros((RES, RES), bool))[r[m] % RES, c[m] % RES] = True
TK = np.arange(0.2, 12.01, 0.2); stats = defaultdict(float); newfp = {}; smooth = {}; sidestat = {}
for i in sorted(set(rid.tolist())):
    sel = np.where(rid == i)[0]
    if len(sel) < 10: continue
    S = rs[sel]; Pq = rp[sel]; Nq = rn[sel]; hw = rhw[sel][0]
    for side in (0, 1):
        sg = 1 if side == 0 else -1
        osm = np.array(along.get((i, side), []), float).reshape(-1, 2)
        cov = np.zeros(len(S), bool); tko = np.full(len(S), np.nan)
        if len(osm):
            osm = osm[np.argsort(osm[:, 0])]; os_ = osm[:, 0]
            k1 = np.clip(np.searchsorted(os_, S), 0, len(os_) - 1); k0 = np.clip(k1 - 1, 0, len(os_) - 1)
            cov = np.minimum(np.abs(os_[k1] - S), np.abs(os_[k0] - S)) <= 3
            lo = np.searchsorted(os_, S - 15); hi = np.searchsorted(os_, S + 15)
            for jj in np.where(cov)[0]: tko[jj] = float(np.median(osm[lo[jj]:hi[jj], 1]))
        tags = tagside.get(i, [[], []])[side]
        none = bool(tags) and sum(1 for x in tags if x == 'no') >= 0.6 * len(tags) and cov.mean() < 0.1
        if R[i][2] & 4: none = False   # a one-way carriageway's side with none is its median: left as it is
        sidestat[(i, side)] = 'osm' if cov.mean() >= 0.1 else 'none' if none else 'unknown'
        if not cov.any() and not none: continue
        # the verge: s along the street, t out from the kerb; points nearest this street, on street land up to the first lot pixel
        X = Pq[:, None, 0] + sg * Nq[:, None, 0] * (hw + TK[None, :]); Z = Pq[:, None, 1] + sg * Nq[:, None, 1] * (hw + TK[None, :])
        _, jn = KR.query(np.stack([X.ravel(), Z.ravel()], 1)); mine = (rid[jn] == i).reshape(X.shape)
        street = ~at(lot, X, Z); first = np.argmax(~street, 1); first[street.all(1)] = len(TK)
        vw = np.where(first < len(TK), TK[np.minimum(first, len(TK) - 1)], 99.0)
        verge = TK[None, :] < vw[:, None]
        zs_, zt_ = np.nonzero(verge & mine & (cov[:, None] if not none else True))
        for ds_ in (-0.06, 0.06):
            for dt_ in (-0.06, 0.06):
                u = Pq[zs_] + (Nq[zs_] @ np.array([[0, 1], [-1, 0]])) * ds_ * sg
                mark(zone, u[:, 0] + sg * Nq[zs_, 0] * (hw + TK[zt_] + dt_), u[:, 1] + sg * Nq[zs_, 1] * (hw + TK[zt_] + dt_))
        K = get(X, Z); C = (K == CONC) & mine & verge
        run = np.zeros(C.shape)   # concrete running along the street at that distance
        for jt in range(C.shape[1]):
            lab, n = ndi.label(C[:, jt])
            if n: run[:, jt] = np.where(lab > 0, ndi.sum(C[:, jt], lab, range(1, n + 1))[lab - 1], 0) * 0.2
        acr = np.zeros(C.shape)   # and its width across the verge there
        for js in range(C.shape[0]):
            lab, n = ndi.label(C[js])
            if n: acr[js] = np.where(lab > 0, ndi.sum(C[js], lab, range(1, n + 1))[lab - 1], 0) * 0.2
        strip = C & (run >= 6) & (acr < 2.4)
        gone = strip & cov[:, None] if cov.any() else strip
        if gone.any():   # each 0.2 m cell at four points, so no plan pixel is missed
            gs, gt = np.nonzero(gone); n = 0
            for ds_ in (-0.06, 0.06):
                for dt_ in (-0.06, 0.06):
                    u = Pq[gs] + (Nq[gs] @ np.array([[0, 1], [-1, 0]])) * ds_ * sg
                    xq = u[:, 0] + sg * Nq[gs, 0] * (hw + TK[gt] + dt_); zq = u[:, 1] + sg * Nq[gs, 1] * (hw + TK[gt] + dt_)
                    n += put(xq, zq, LAWN, only=CONC)
            stats['grassed_osm_m2' if cov.any() else 'grassed_none_m2'] += n * MX * MZ
        if none:
            stats['none_sides'] += 1; old = FP.get(str(i))
            if old and old[side] != 0: newfp.setdefault(str(i), list(old))[side] = 0; stats['fp_none'] += 1
            continue
        # the smoothed distance, kept inside the verge
        ii = np.where(cov)[0]; sm = np.full(len(S), np.nan)
        for jj in ii:
            lo_, hi_ = np.searchsorted(S[ii], [S[jj] - 15, S[jj] + 15]); sm[jj] = np.median(tko[ii[lo_:hi_]])
        vws = ndi.median_filter(vw, size=51, mode='nearest')   # the verge's width over 10 m, so a lot corner doesn't kink the path
        sm = np.minimum(np.maximum(sm, 0.75), np.maximum(np.minimum(vw + 0.4, vws) - 0.65 - 0.1, 0.75))
        ok_ = ~np.isnan(sm); sm[ok_] = ndi.uniform_filter1d(sm[ok_], 25, mode='nearest')   # and eased over 5 m
        smooth[(i, side)] = (sel, sm)
        if cov.mean() >= 0.5:
            old = FP.get(str(i), [0, 0]); new = int(round(float(np.nanmedian(sm[cov])) * 10))
            if old[side] != new: newfp.setdefault(str(i), list(old))[side] = new; stats['fp_set'] += 1
print(Counter(sidestat.values()), 'street sides')

# ---- each footway's line: snapped to its street side's smoothed distance where it runs along one, OpenStreetMap's own line elsewhere
for w in ways:
    Q = w['P']; tgt = Q.copy(); a = np.zeros(len(Q))
    for k in range(len(Q)):
        rr = int(w['road'][k]); key = (rr, int(w['side'][k]))
        if rr < 0 or key not in smooth: continue
        sel, sm = smooth[key]; j = int(np.clip(np.searchsorted(rs[sel], w['s'][k]), 0, len(sel) - 1))
        if np.isnan(sm[j]): continue
        jj = sel[j]; sg = 1 if key[1] == 0 else -1
        tgt[k] = rp[jj] + sg * rn[jj] * (rhw[jj] + sm[j]); a[k] = 1
    a = ndi.uniform_filter1d(a, 13, mode='nearest')   # blend over about 3 m where it leaves or joins a street side
    w['line'] = Q + (tgt - Q) * a[:, None]
# ---- draw them: on lawn, on street land, never on a roof or a pool
def plan_mask(polys, br, bc):
    m = np.zeros((RES, RES), np.uint8); x0 = bc * RES * MX - SX / 2; z0 = br * RES * MZ - SZ / 2
    for P in polys:
        if P[:, 0].max() < x0 or P[:, 0].min() > x0 + RES * MX or P[:, 1].max() < z0 or P[:, 1].min() > z0 + RES * MZ: continue
        q = np.round(np.stack([(P[:, 0] - x0) / MX, (P[:, 1] - z0) / MZ], 1) * 16).astype(np.int32)
        cv2.fillPoly(m, [q], 1, cv2.LINE_8, 4)
    return m
touched = defaultdict(dict)
for n_, w in enumerate(ways):
    r, c = px(w['line'][:, 0], w['line'][:, 1])
    for key in set(zip((r // RES).tolist(), (c // RES).tolist())): touched[key][n_] = w
for key, ws in touched.items():
    bl = block(*key)
    if bl is None: continue
    br, bc = key; x0 = bc * RES * MX - SX / 2; z0 = br * RES * MZ - SZ / 2; m = np.zeros((RES, RES), np.uint8)
    for w in ws.values():
        q = np.round(np.stack([(w['line'][:, 0] - x0) / MX, (w['line'][:, 1] - z0) / MZ], 1) * 16).astype(np.int32)
        cv2.polylines(m, [q], False, 1, max(1, int(round(w['wd'] / MPP))), cv2.LINE_8, 4)
    if not m.any(): continue
    m &= (plan_mask(lotpolys, br, bc) == 0); m &= (plan_mask(roofpolys, br, bc) == 0)
    new = (m > 0) & (bl[1] == LAWN); bl[1][new] = CONC; stats['laid_m2'] += new.sum() * MX * MZ
    drawn[key] = m > 0
# ---- tidy the verges worked on: concrete left lying in them that doesn't reach a property (driveways, front paths and shop fronts
# do) is grass when it isn't on the path drawn (an old path's stub between two driveways), or when it leaves the path for 5 m or more
# and is under 2.4 m across (an old corner path that runs off into the grass where a junction has gone); kerb ramps stay. Then lone
# pixels of either take their neighbours' kind.
def padded(get_, key, pad, fill):
    out = np.full((RES + 2 * pad, RES + 2 * pad), fill, dtype=type(fill))
    for dr in (-1, 0, 1):
        for dc in (-1, 0, 1):
            a = get_((key[0] + dr, key[1] + dc))
            if a is None: continue
            ys = slice(pad + dr * RES, pad + dr * RES + RES); xs = slice(pad + dc * RES, pad + dc * RES + RES)
            y0_, y1_ = max(0, ys.start), min(out.shape[0], ys.stop); x0_, x1_ = max(0, xs.start), min(out.shape[1], xs.stop)
            out[y0_:y1_, x0_:x1_] = a[y0_ - ys.start:y1_ - ys.start, x0_ - xs.start:x1_ - xs.start]
    return out
# street land where a junction was taken out this morning (Bramston Street's with Fernvale Road, bramston_end.py): its corner paths
# were left lying in the grass, so it is tidied as a verge too
OLD_ENDS = [(1063.2, -676.0, 12.0)]
for (cx, cz, rad) in OLD_ENDS:
    xs_ = np.arange(cx - rad, cx + rad, 0.1); X_, Z_ = np.meshgrid(xs_, np.arange(cz - rad, cz + rad, 0.1))
    m_ = (np.hypot(X_ - cx, Z_ - cz) < rad) & ~at(lot, X_, Z_); mark(zone, X_[m_], Z_[m_])
PAD = 160; _lotm = {}; removed = []
def lotm(k):
    if not (0 <= k[0] < 16 and 0 <= k[1] < 16): return None
    if k not in _lotm: _lotm[k] = plan_mask(lotpolys, *k) > 0
    return _lotm[k]
for key in sorted(zone):
    bl = block(*key)
    if bl is None: continue
    Kb = padded(lambda k: (block(*k) or [None, None])[1], key, PAD, np.uint8(OTHER))
    Zb = padded(lambda k: zone.get(k), key, PAD, False); Db = padded(lambda k: drawn.get(k), key, PAD, False)
    Lb = ndi.binary_dilation(padded(lotm, key, PAD, False), iterations=2)
    Dd = ndi.binary_dilation(Db, iterations=2)
    C = (Kb == CONC) & ~Dd; lab, n = ndi.label(C, structure=np.ones((3, 3), bool))
    if not n: continue
    idx = np.arange(1, n + 1); tot = ndi.sum(np.ones_like(lab), lab, idx); inz = ndi.sum(Zb, lab, idx); onl = ndi.sum(Lb, lab, idx)
    ond = ndi.sum(ndi.binary_dilation(Dd, iterations=1), lab, idx)
    thick = 2 * ndi.maximum(ndi.distance_transform_edt(C), lab, idx) * MPP; length = tot * MPP * MPP / np.maximum(thick, MPP)
    edge = np.zeros(n + 1, bool); edge[np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))] = True
    cand = (inz >= 0.9 * tot) & (onl == 0) & ~edge[1:] & (thick < 2.4)
    # a spur runs away from the street (30 degrees or more off it); one running alongside the path is part of a wider pavement
    yy_, xx_ = np.mgrid[0:lab.shape[0], 0:lab.shape[1]].astype(np.float64)
    mx_ = ndi.mean(xx_, lab, idx); my_ = ndi.mean(yy_, lab, idx)
    cxx = ndi.mean(xx_ * xx_, lab, idx) - mx_ ** 2; cyy = ndi.mean(yy_ * yy_, lab, idx) - my_ ** 2; cxy = ndi.mean(xx_ * yy_, lab, idx) - mx_ * my_
    ang = 0.5 * np.arctan2(2 * cxy, cxx - cyy); ax_ = np.stack([np.cos(ang), np.sin(ang)], 1)   # (x, z) of each piece's long axis
    wx_ = (mx_ - PAD + key[1] * RES) * MX - SX / 2; wz_ = (my_ - PAD + key[0] * RES) * MZ - SZ / 2
    _, jn_ = KR.query(np.stack([wx_, wz_], 1)); off_street = np.abs(np.einsum('ij,ij->i', ax_, rd[jn_])) < 0.87
    off_street |= np.abs(np.einsum('ij,ij->i', np.stack([wx_, wz_], 1) - rp[jn_], rd[jn_])) > 0.35   # or lies past the street's end
    loose = cand & (ond == 0); spur = cand & (ond > 0) & (length >= 5) & off_street
    if not (loose | spur).any(): continue
    kill = np.isin(lab, idx[loose | spur])[PAD:-PAD, PAD:-PAD] & (bl[1] == CONC)
    bl[1][kill] = LAWN; stats['loose_m2'] += kill.sum() * MX * MZ
    for q in idx[loose | spur]:   # for the review sheet
        yy, xx = np.nonzero(lab[PAD:-PAD, PAD:-PAD] == q)
        if len(yy): removed.append(((xx.mean() + key[1] * RES) * MX - SX / 2, (yy.mean() + key[0] * RES) * MZ - SZ / 2, len(yy) * MX * MZ, 'spur' if spur[q - 1] else 'loose'))
for key in set(zone) | set(drawn):
    bl = block(*key)
    if bl is None: continue
    ch = ndi.binary_dilation(bl[0] != bl[1], iterations=3)
    if not ch.any(): continue
    Kb = padded(lambda k: (block(*k) or [None, None])[1], key, 3, np.uint8(OTHER))
    nl = cv2.boxFilter((Kb == LAWN).astype(np.uint8), cv2.CV_16U, (5, 5), normalize=False)[3:-3, 3:-3]
    nc = cv2.boxFilter((Kb == CONC).astype(np.uint8), cv2.CV_16U, (5, 5), normalize=False)[3:-3, 3:-3]
    k = bl[1]; a = ch & (k == CONC) & (nl >= 17); b = ch & (k == LAWN) & (nc >= 17)
    k[a] = LAWN; k[b] = CONC; stats['specks'] += int(a.sum() + b.sum())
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
                cv2.polylines(im, [tp(w['line'])], False, (40, 60, 230), 1, cv2.LINE_AA, 4)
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
