"""Fences standing in Moorooka's footpaths (Ash, 12 December 2026: "fences on footpaths"), after footpaths_photo.py.

  python3 fences_off_paths.py <repo> [--write]

A fence is in a footpath where the ground plan has concrete on both sides of it (0.4 m out each way) and the paving on its lot side
stops within 1.6 m (a path, not a paved yard), and that paving runs along the street (a footpath, not a driveway).
- house fronts (MOO_LITE in app.html): the front moves back onto its lot, square off the street, to 0.3 m past the path's back edge,
  never into the house behind (then it is left);
- low front fences in the backyards file (yards.bin, kind 13, placed by rule): taken out;
- boundary fences (town.json fences): the part in the path is cut out (a fence keeps its index; one wholly in it is zero length).
"""
import base64, json, re, sys
import numpy as np
from PIL import Image
from matplotlib.path import Path
from shapely.geometry import LineString, Point
from shapely.strtree import STRtree
REPO = sys.argv[1]; WRITE = '--write' in sys.argv
TOWN = f'{REPO}/town3d/moorooka/town.json'; SURF = f'{REPO}/town3d/moorooka/surface'; APP = f'{REPO}/app.html'; YARDS = f'{REPO}/town3d/moorooka/yards.bin'
T = json.loads(open(TOWN, encoding='utf-8').read())
SX, SZ = T['meta']['size']; RES = 1024; MX, MZ = SX / 16 / RES, SZ / 16 / RES
OTHER, LAWN, ASPH, CONC = 0, 1, 2, 3
_bl = {}
def kinds(x, z):
    x = np.asarray(x, float).ravel(); z = np.asarray(z, float).ravel(); out = np.full(len(x), OTHER, np.uint8)
    c = ((x + SX / 2) / MX).astype(int); r = ((z + SZ / 2) / MZ).astype(int)
    for key in set(zip((r // RES).tolist(), (c // RES).tolist())):
        if key not in _bl:
            try:
                a = np.array(Image.open(f'{SURF}/{key[0]}_{key[1]}.webp')).astype(np.int16); k = (a.argmax(2) + 1).astype(np.uint8); k[a.max(2) <= 128] = OTHER; _bl[key] = k
            except FileNotFoundError: _bl[key] = None
        k = _bl[key]
        if k is None: continue
        m = (r // RES == key[0]) & (c // RES == key[1]); out[m] = k[r[m] % RES, c[m] % RES]
    return out
R = [r for r in T['roads'] if r[0] <= 5 and len(r[5]) >= 4 and not (r[2] & 3)]
RL = [LineString(np.array(r[5], float).reshape(-1, 2) / 10) for r in R]; RT = STRtree(RL)
def street_dir(x, z):
    """unit vector from the point towards the nearest street's centre line, and the street's direction there"""
    q = Point(x, z); best = (1e9, None)
    for j in RT.query(q.buffer(30)):
        d = RL[j].distance(q) - R[j][3] / 20
        if d < best[0]: best = (d, j)
    if best[1] is None: return None
    L = RL[best[1]]; t = L.project(q); c = np.array(L.interpolate(t).coords[0])
    a = np.array(L.interpolate(max(0, t - 1)).coords[0]); b = np.array(L.interpolate(min(L.length, t + 1)).coords[0]); u = (b - a) / (np.hypot(*(b - a)) or 1)
    v = c - np.array([x, z]); vl = np.hypot(*v)
    return (v / vl if vl > 1e-6 else None), u, best[0]
def in_path(P):
    """for points along a fence: is each in a footpath, and how far the path's back edge is behind it (m, into the lot)"""
    out = np.zeros(len(P), bool); back = np.zeros(len(P))
    for k, (x, z) in enumerate(P):
        sd = street_dir(x, z)
        if sd is None or sd[0] is None or sd[2] > 12: continue
        n, u, gap = sd                                 # n: towards the street
        if abs(float(n @ u)) > 0.5: continue
        D = np.arange(-2.4, 2.41, 0.2); Q = np.array([x, z])[None] + D[:, None] * n[None]
        kk = kinds(Q[:, 0], Q[:, 1]); i0 = len(D) // 2
        if kk[i0 + 2] != CONC or kk[i0 - 2] != CONC: continue          # paving 0.4 m each side
        j = i0
        while j > 0 and kk[j - 1] == CONC: j -= 1
        lot_side = (i0 - j) * 0.2                                       # paving behind the fence
        if lot_side > 1.6: continue                                     # a paved yard behind: not a path
        # the paving runs along the street (3 m of it through the point, square to the street)
        ts = np.linspace(-1.5, 1.5, 7); A = np.array([x, z])[None] + ts[:, None] * u[None]
        if (kinds(A[:, 0], A[:, 1]) == CONC).mean() < 0.85: continue
        out[k] = True; back[k] = lot_side
    return out, back
B = np.frombuffer(base64.b64decode(T['buildings']), dtype='<i2').astype(float); roofs = []; i = 0
while i < len(B):
    k = int(B[i]); p = B[i + 7:i + 7 + 2 * k].reshape(-1, 2) / 10; i += 7 + 2 * k
    if k >= 3: roofs.append((p.min(0) - 0.5, p.max(0) + 0.5, Path(p)))
def hits_house(a, b):
    S = np.linspace(0, 1, 12); P = a[None] + (b - a)[None] * S[:, None]
    for lo, hi, path in roofs:
        if hi[0] < min(a[0], b[0]) or lo[0] > max(a[0], b[0]) or hi[1] < min(a[1], b[1]) or lo[1] > max(a[1], b[1]): continue
        if path.contains_points(P, radius=0.6).any() or path.contains_points(P, radius=-0.6).any(): return True
    return False
log = {'house fronts moved back': [], 'house fronts left (house behind)': [], 'low front fences taken out': 0, 'boundary fences cut': 0}
# ---- house fronts
app = open(APP, encoding='utf-8').read(); s0 = app.index('const MOO_LITE = ['); s1 = s0 + app[s0:].index('\n  ];'); blk = app[s0:s1]
num = lambda v: ('%.2f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else '%.1f' % v
def fix(m):
    rec = m.group(0); N = np.array([float(m.group(1)), float(m.group(2))]); S = np.array([float(m.group(3)), float(m.group(4))])
    if ' f: [' not in rec: return rec
    L = float(np.hypot(*(S - N)))
    if L < 1: return rec
    u = (S - N) / L; nl = np.array([u[1], -u[0]])
    A = float(re.search(r'from: (-?[\d.]+)', rec).group(1)) if 'from:' in rec else 0.0
    Bv = float(re.search(r' to: (-?[\d.]+)', rec).group(1)) if ' to:' in rec else L
    ts = np.arange(A + 0.3, Bv - 0.3, 0.5)
    if len(ts) < 2: return rec
    P = N[None] + u[None] * ts[:, None] + nl[None] * 0.25
    ip, back = in_path(P)
    if ip.mean() < 0.4: return rec
    sd = street_dir(*P[len(P) // 2])
    if sd is None or sd[0] is None: return rec
    away = -sd[0]; away = nl if float(nl @ away) >= 0 else -nl          # square off the front, away from the street
    k = float(np.median(back[ip])) + 0.3
    N2, S2 = N + away * k, S + away * k
    if hits_house(N2 + u * A, N2 + u * Bv): log['house fronts left (house behind)'].append(rec[rec.find('//'):].strip()); return rec
    log['house fronts moved back'].append((round(k, 2), rec[rec.find('//'):].strip()))
    return re.sub(r'^\{ N: \[[^\]]*\], S: \[[^\]]*\]', '{ N: [%s, %s], S: [%s, %s]' % (num(N2[0]), num(N2[1]), num(S2[0]), num(S2[1])), rec)
pat = re.compile(r'\{ N: \[(-?[\d.]+), (-?[\d.]+)\], S: \[(-?[\d.]+), (-?[\d.]+)\][^\n]*')
blk2 = pat.sub(fix, blk)
# ---- low front fences (yards.bin kind 13)
Y = np.fromfile(YARDS, np.int16).reshape(-1, 6); keep = np.ones(len(Y), bool)
for idx in np.where(Y[:, 0] == 13)[0]:
    a = Y[idx, 1:3] / 10; b = Y[idx, 4:6] / 10; L = float(np.hypot(*(b - a)))
    if L < 0.5: continue
    P = a[None] + (b - a)[None] * np.linspace(0.1, 0.9, max(2, int(L / 0.5)))[:, None]
    ip, _ = in_path(P)
    if ip.mean() >= 0.4: keep[idx] = False; log['low front fences taken out'] += 1
# ---- boundary fences
F = np.frombuffer(base64.b64decode(T['fences']), dtype='<i2').astype(np.int64).reshape(-1, 4).copy()
for idx in range(len(F)):
    a = F[idx, :2] / 10; b = F[idx, 2:] / 10; L = float(np.hypot(*(b - a)))
    if L < 0.5: continue
    ts = np.linspace(0, 1, max(3, int(L / 0.5) + 1)); P = a[None] + (b - a)[None] * ts[:, None]
    ip, _ = in_path(P)
    if not ip.any(): continue
    # keep the longest run out of the path
    best = (0, None); j = 0
    while j < len(ts):
        if ip[j]: j += 1; continue
        k2 = j
        while k2 + 1 < len(ts) and not ip[k2 + 1]: k2 += 1
        if ts[k2] - ts[j] > best[0]: best = (ts[k2] - ts[j], (j, k2))
        j = k2 + 1
    if best[1] is None or best[0] * L < 1.0: F[idx] = [F[idx, 0], F[idx, 1], F[idx, 0], F[idx, 1]]
    else:
        j, k2 = best[1]; pa, pb = P[j], P[k2]; F[idx] = [round(pa[0] * 10), round(pa[1] * 10), round(pb[0] * 10), round(pb[1] * 10)]
    log['boundary fences cut'] += 1
if WRITE:
    app2 = app[:s0] + blk2 + app[s1:]; open(APP, 'w', encoding='utf-8').write(app2)
    Y[keep].tofile(YARDS)
    T['fences'] = base64.b64encode(F.astype('<i2').tobytes()).decode(); open(TOWN, 'w', encoding='utf-8').write(json.dumps(T, separators=(',', ':')))
print(json.dumps({k: (len(v) if isinstance(v, list) else v) for k, v in log.items()}))
print(json.dumps(log['house fronts moved back'][:30])); print(json.dumps(log['house fronts left (house behind)'][:30]))
