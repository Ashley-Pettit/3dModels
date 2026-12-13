"""Gutters (kerb lines) from the LiDAR: averaged cross-sections along a street, valleys in the second derivative."""
import numpy as np
from scipy.ndimage import gaussian_filter1d
from shapely.geometry import LineString
from lidar_common import *
D = DEM()
DS = 0.2; S = np.arange(-14, 14.001, DS); C0 = len(S) // 2
def profile(L, a, half=6.0, step=1.0):
    acc = []
    for b in np.arange(max(0.5, a - half), min(L.length - 0.5, a + half) + 1e-6, step):
        p = np.array(L.interpolate(b).coords[0]); q0 = np.array(L.interpolate(max(0, b - 2)).coords[0]); q1 = np.array(L.interpolate(min(L.length, b + 2)).coords[0])
        u = q1 - q0; u /= np.hypot(*u) or 1; n = np.array([-u[1], u[0]])
        pts = p[None] + S[:, None] * n[None]; h = D.at(pts[:, 0], pts[:, 1])
        if np.isnan(h).any(): continue
        acc.append(h - h[C0])
    if not acc: return None
    return np.median(np.array(acc), 0)
def valleys(g, lo=1.8, hi=9.0, thr=0.035):
    """for each side: list of (dist, strength) of valleys (gutters) in the profile g"""
    gs = gaussian_filter1d(g, 0.35 / DS); d2 = np.gradient(np.gradient(gs, DS), DS)
    out = {}
    for name, idx in (('r', np.arange(C0, len(S))), ('l', np.arange(C0, -1, -1))):
        t = np.abs(S[idx]); c = d2[idx]; f = gs[idx]; v = []
        for i in range(2, len(t) - 6):
            if t[i] < lo or t[i] > hi: continue
            if c[i] >= c[i - 1] and c[i] >= c[i + 1] and c[i] > thr / 0.5:
                rise = f[min(len(f) - 1, i + 5)] - f[i]   # 1 m outward
                if rise >= 0.05: v.append((float(t[i]), float(c[i]), float(rise)))
        out[name] = v
    return out
def street(ri, step=6.0, R=None):
    R = R or roads(); r = R[ri]; L = LineString(r['p']); res = []
    for a in np.arange(3, L.length - 3, step):
        g = profile(L, a)
        if g is None: continue
        res.append((float(a), valleys(g)))
    return res
if __name__ == '__main__':
    import sys
    R = roads()
    for ri in map(int, sys.argv[1:]):
        print('==', ri, R[ri]['name'], R[ri]['w'])
        for a, v in street(ri, R=R):
            fr = v['r'][0] if v['r'] else None; fl = v['l'][0] if v['l'] else None
            print(f"{a:6.0f}  r {[(round(x[0],1), round(x[2],2)) for x in v['r'][:3]]}   l {[(round(x[0],1), round(x[2],2)) for x in v['l'][:3]]}")
