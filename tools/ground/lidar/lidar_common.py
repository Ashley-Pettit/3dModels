"""Shared reading for the LiDAR and photo checks: the 2019 LiDAR ground (fetch_lidar.py), Queensland's aerial photo (fetched and
cached on first use), the model's streets, ground plan, buildings and fences. WORK (env MOO_WORK, default /tmp/moo-lidar) holds the
downloads."""
import json, os, re, numpy as np
WORK = os.environ.get("MOO_WORK", "/tmp/moo-lidar"); os.makedirs(WORK + "/lidar", exist_ok=True)
LON0, LAT0 = 153.02584000000002, -27.53461; MX, MY = 98781.17895721617, 110811.97014871675
def ll(x, z): return x / MX + LON0, LAT0 - z / MY
def xz(lon, lat): return (lon - LON0) * MX, -(lat - LAT0) * MY
class DEM:
    def __init__(self, rid=70):
        self.a = np.load(f'{WORK}/lidar/dem{rid}.npy'); m = json.load(open(f'{WORK}/lidar/dem{rid}.json'))
        self.w, self.n, self.s = m['west'], m['north'], m['step']
    def ij(self, x, z):
        lon, lat = ll(np.asarray(x, float), np.asarray(z, float))
        return (self.n - lat) / self.s - 0.5, (lon - self.w) / self.s - 0.5   # row, col (pixel centres)
    def at(self, x, z):
        r, c = self.ij(x, z); r0 = np.floor(r).astype(int); c0 = np.floor(c).astype(int); fr = r - r0; fc = c - c0
        H, W = self.a.shape; r0 = np.clip(r0, 0, H - 2); c0 = np.clip(c0, 0, W - 2); a = self.a
        return (a[r0, c0] * (1 - fr) * (1 - fc) + a[r0 + 1, c0] * fr * (1 - fc) + a[r0, c0 + 1] * (1 - fr) * fc + a[r0 + 1, c0 + 1] * fr * fc)
    def grid(self, x0, z0, x1, z1, mpp=0.5):
        xs = np.arange(x0, x1, mpp); zs = np.arange(z0, z1, mpp); X, Z = np.meshgrid(xs, zs)
        return self.at(X, Z)
def hillshade(h, mpp, az=315, alt=45, z=3.0):
    gy, gx = np.gradient(h * z, mpp)
    slope = np.pi / 2 - np.arctan(np.hypot(gx, gy)); aspect = np.arctan2(-gx, gy)
    a, b = np.radians(az), np.radians(alt)
    s = np.sin(b) * np.sin(slope) + np.cos(b) * np.cos(slope) * np.cos(a - aspect)
    return np.clip(s, 0, 1)

# ---- the model's data
import base64, os
from PIL import Image
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
SIZE = 3299.29, 3299.98
def town():
    return json.load(open(f'{REPO}/town3d/moorooka/town.json'))
def roads(T=None):
    T = T or town(); names = T['names']; out = []
    for i, r in enumerate(T['roads']):
        p = np.array(r[5], float).reshape(-1, 2) / 10
        out.append(dict(i=i, cls=r[0], surf=r[1], flags=r[2], w=r[3] / 10, name=names[r[4]] if 0 <= r[4] < len(names) else '', p=p))
    return out
_tiles = {}
TILE = 3300 / 16
def surf_tile(r, c):
    k = (r, c)
    if k not in _tiles:
        f = f'{REPO}/town3d/moorooka/surface/{r}_{c}.webp'
        _tiles[k] = np.array(Image.open(f)) if os.path.exists(f) else None
    return _tiles[k]
def surface(x0, z0, x1, z1, mpp=0.2):
    """kinds on a grid: 0 none, 1 lawn (R), 2 asphalt (G), 3 concrete (B) -- channel order to be confirmed"""
    xs = np.arange(x0, x1, mpp); zs = np.arange(z0, z1, mpp)
    X, Z = np.meshgrid(xs, zs)
    out = np.zeros(X.shape + (3,), np.uint8)
    c = np.floor((X + SIZE[0] / 2) / (SIZE[0] / 16)).astype(int); r = np.floor((Z + SIZE[1] / 2) / (SIZE[1] / 16)).astype(int)
    for (rr, cc) in set(zip(r.ravel().tolist(), c.ravel().tolist())):
        t = surf_tile(rr, cc)
        if t is None: continue
        m = (r == rr) & (c == cc)
        px = ((X[m] + SIZE[0] / 2 - cc * SIZE[0] / 16) / (SIZE[0] / 16) * 1024).astype(int).clip(0, 1023)
        pz = ((Z[m] + SIZE[1] / 2 - rr * SIZE[1] / 16) / (SIZE[1] / 16) * 1024).astype(int).clip(0, 1023)
        out[m] = t[pz, px]
    return out

def to_px(pts, x0, z0, mpp):
    pts = np.asarray(pts, float); return np.stack([(pts[:, 0] - x0) / mpp, (pts[:, 1] - z0) / mpp], 1)
def offset_line(p, off):
    """polyline p (n,2) offset sideways by off (positive = to the right of travel, in x-east z-south frame: n = (-uz, ux))"""
    d = np.gradient(p, axis=0); d /= np.maximum(np.hypot(d[:, 0], d[:, 1]), 1e-9)[:, None]
    n = np.stack([-d[:, 1], d[:, 0]], 1)
    return p + n * off
def lidar_view(x0, z0, x1, z1, mpp=0.25, zf=10):
    import cv2
    d = DEM(); h = d.grid(x0, z0, x1, z1, mpp)
    hs = hillshade(h, mpp, z=zf)
    k = cv2.GaussianBlur(h.astype(np.float32), (0, 0), 3 / mpp)
    rel = np.clip((h - k) * 3 + 0.5, 0, 1)
    v = (0.6 * hs + 0.4 * rel)
    return (np.dstack([v, v, v]) * 255).astype(np.uint8), h
def dense(p, step=1.0):
    from shapely.geometry import LineString
    L = LineString(p); n = max(2, int(L.length / step) + 1)
    return np.array([L.interpolate(t, normalized=True).coords[0] for t in np.linspace(0, 1, n)])

import subprocess
AER_URL = "https://spatial-img.information.qld.gov.au/arcgis/rest/services/Basemaps/LatestStateProgram_AllUsers/ImageServer/exportImage"
AER_CACHE = WORK + '/aer'; os.makedirs(AER_CACHE, exist_ok=True)
def aerial(x0, z0, x1, z1, mpp=0.1):
    """Queensland's latest aerial photo for a box of model metres, north up, resampled to mpp."""
    name = f'{AER_CACHE}/a_{x0:.0f}_{z0:.0f}_{x1:.0f}_{z1:.0f}_{mpp}.jpg'
    if not os.path.exists(name):
        w, n = ll(x0, z0); e, s = ll(x1, z1); W = int(round((x1 - x0) / mpp)); H = int(round(W * (n - s) / (e - w)))
        q = f"{AER_URL}?bbox={w:.8f},{s:.8f},{e:.8f},{n:.8f}&bboxSR=4326&imageSR=4326&size={W},{H}&format=jpg&f=image&interpolation=RSP_BilinearInterpolation&compressionQuality=85"
        r = subprocess.run(['curl', '-sS', '-m', '120', '-o', name, q], capture_output=True, text=True)
        if r.returncode or os.path.getsize(name) < 5000: print('fetch failed', r.stderr[:200]); os.remove(name); return None
    im = Image.open(name).convert('RGB').resize((int(round((x1 - x0) / mpp)), int(round((z1 - z0) / mpp))), Image.BILINEAR)
    return np.array(im)

def buildings(T=None):
    """surveyed buildings: list of dicts with polygon pts (model m) and header values"""
    T = T or town(); bb = np.frombuffer(base64.b64decode(T['buildings']), np.int16).astype(np.int64); i = 0; out = []
    while i < len(bb):
        k = int(bb[i]); hdr = bb[i + 1:i + 7].tolist(); p = bb[i + 7:i + 7 + 2 * k].reshape(-1, 2) / 10; i += 7 + 2 * k
        out.append(dict(hdr=hdr, p=p))
    return out
def fences(T=None):
    T = T or town(); return np.frombuffer(base64.b64decode(T['fences']), np.int16).astype(np.int64).reshape(-1, 4) / 10

def overlay_roads(img, x0, z0, mpp, R=None, cls_max=5, col=(0, 0, 255), centre=None, thick=1):
    import cv2
    R = R or roads()
    for r in R:
        if r['cls'] > cls_max or len(r['p']) < 2: continue
        p = dense(r['p'], 1)
        for off in (-r['w'] / 2, r['w'] / 2):
            q = to_px(offset_line(p, off), x0, z0, mpp).round().astype(np.int32); cv2.polylines(img, [q], False, col, thick, cv2.LINE_AA)
        if centre:
            q = to_px(p, x0, z0, mpp).round().astype(np.int32); cv2.polylines(img, [q], False, centre, 1, cv2.LINE_AA)
    return img

def surf_at(x, z):
    """kind at points: 0 other, 1 lawn, 2 asphalt, 3 concrete"""
    x = np.atleast_1d(np.asarray(x, float)); z = np.atleast_1d(np.asarray(z, float))
    c = np.floor((x + SIZE[0] / 2) / (SIZE[0] / 16)).astype(int); r = np.floor((z + SIZE[1] / 2) / (SIZE[1] / 16)).astype(int)
    out = np.zeros(len(x), np.uint8)
    for (rr, cc) in set(zip(r.tolist(), c.tolist())):
        t = surf_tile(rr, cc)
        if t is None: continue
        m = (r == rr) & (c == cc)
        px = ((x[m] + SIZE[0] / 2 - cc * SIZE[0] / 16) / (SIZE[0] / 16) * 1024).astype(int).clip(0, 1023)
        pz = ((z[m] + SIZE[1] / 2 - rr * SIZE[1] / 16) / (SIZE[1] / 16) * 1024).astype(int).clip(0, 1023)
        v = t[pz, px].astype(int); k = np.argmax(v, 1) + 1; k[v.max(1) <= 128] = 0; out[m] = k
    return out
def lite():
    app = open(f'{REPO}/app.html').read(); s0 = app.index('const MOO_LITE = ['); s1 = s0 + app[s0:].index('\n  ];')
    out = []
    for m in re.finditer(r'\{ N: \[(-?[\d.]+), (-?[\d.]+)\], S: \[(-?[\d.]+), (-?[\d.]+)\][^\n]*', app[s0:s1]):
        rec = m.group(0); N = np.array([float(m.group(1)), float(m.group(2))]); S = np.array([float(m.group(3)), float(m.group(4))])
        f = ' f: [' in rec
        A = float(re.search(r'from: (-?[\d.]+)', rec).group(1)) if 'from:' in rec else 0.0
        B = float(re.search(r' to: (-?[\d.]+)', rec).group(1)) if ' to:' in rec else None
        cm = re.search(r' c: (\[\[[^\]]*\](?:, \[[^\]]*\])*\])', rec); C = json.loads(cm.group(1)) if cm else []
        com = rec[rec.find('//') + 2:].strip() if '//' in rec else ''
        out.append(dict(N=N, S=S, fence=f, A=A, B=B, c=C, rec=rec, com=com, at=s0 + m.start()))
    return out
def yards():
    a = np.fromfile(f'{REPO}/town3d/moorooka/yards.bin', np.int16).reshape(-1, 6); return a

# ---- the aerial photo in 200 m tiles at 0.2 m, cached, for sampling anywhere
AT = 200.0; AMPP = 0.2
_atile = {}
def aer_tile(i, j):
    k = (i, j)
    if k not in _atile:
        x0 = -1650 + i * AT; z0 = -1650 + j * AT
        im = aerial(x0, z0, x0 + AT, z0 + AT, AMPP)
        _atile[k] = im
        if len(_atile) > 60: _atile.pop(next(iter(_atile)))
    return _atile[k]
def aer_at(x, z):
    x = np.atleast_1d(np.asarray(x, float)); z = np.atleast_1d(np.asarray(z, float)); out = np.zeros((len(x), 3), np.uint8)
    i = np.floor((x + 1650) / AT).astype(int); j = np.floor((z + 1650) / AT).astype(int)
    for (ii, jj) in set(zip(i.tolist(), j.tolist())):
        t = aer_tile(ii, jj)
        if t is None: continue
        m = (i == ii) & (j == jj)
        px = ((x[m] + 1650 - ii * AT) / AMPP).astype(int).clip(0, t.shape[1] - 1); pz = ((z[m] + 1650 - jj * AT) / AMPP).astype(int).clip(0, t.shape[0] - 1)
        out[m] = t[pz, px]
    return out
def aer_class(rgb):
    """0 unknown/shadow, 1 asphalt, 2 concrete/light paving, 3 vegetation, 4 other colour (cars, roofs, soil)"""
    c = rgb.astype(float); R, G, B = c[:, 0], c[:, 1], c[:, 2]
    mx = c.max(1) / 255; mn = c.min(1) / 255; s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    out = np.full(len(c), 4, np.uint8)
    asph = ((s < 0.12) & (mx >= 0.2) & (mx < 0.56)) | ((s < 0.07) & (mx >= 0.2) & (mx < 0.62)) | ((s < 0.22) & (R - G >= 3) & (G >= B) & (mx >= 0.2) & (mx < 0.5))
    conc = ((s < 0.12) & (mx >= 0.56)) | ((s < 0.27) & (R >= G + 4) & (G >= B) & (mx >= 0.51) & (R - B < 60))
    veg = (G >= R - 1) & (G > B * 1.05) & (s >= 0.12)
    out[asph] = 1; out[conc & ~asph] = 2; out[veg & ~asph & ~conc] = 3
    out[mx < 0.2] = 0
    return out
