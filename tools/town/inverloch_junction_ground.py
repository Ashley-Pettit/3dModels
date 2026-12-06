"""Repaint the close-up town ground picture at the Esplanade Hotel junction: grass where the old full-width carriageways were
painted and the narrowed lanes no longer reach. Usage: python3 repaint.py old-town.json new-town.json in.webp in-lo.webp out.webp out-lo.webp"""
import io, json, math, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
import shapely

X0, Z0, SIZE = -499.37, -690.77, 640.0
CENTRE, REACH = (-58.0, -322.0), 60.0
old_t, new_t = (json.load(open(f, encoding="utf-8")) for f in sys.argv[1:3])
pts = lambda r: [(r[5][i] / 10, r[5][i + 1] / 10) for i in range(0, len(r[5]), 2)]
near = lambda r: len(r[5]) >= 4 and any(math.dist(p, CENTRE) < REACH + 60 for p in pts(r))
rib = lambda r, extra=0: LineString(pts(r)).buffer(r[3] / 20 + extra)
changed = [o for o, n in zip(old_t["roads"], new_t["roads"]) if o != n]
assert len(changed) == 15, len(changed)
old = unary_union([rib(r, 0.6) for r in changed])
new = unary_union([rib(r) for r in new_t["roads"] if near(r)])
# the ground the new streets enclose (the islands, and the asphalt-coloured noses between them and the lanes) stays as it is
enclosed = unary_union([new] + [Polygon(i) for g in getattr(new, "geoms", [new]) for i in g.interiors if Polygon(i).area < 400])
mask_geom = old.difference(enclosed.buffer(0.3)).intersection(Point(CENTRE).buffer(REACH))
anyroad = unary_union([rib(r, 1.5) for r in old_t["roads"] if near(r)])

def repaint(img):
    a = np.asarray(img.convert("RGB")).astype(np.float32); H, W = a.shape[:2]; s = W / SIZE
    ys, xs = np.mgrid[0:H, 0:W]
    X, Z = X0 + (xs + 0.5) / s, Z0 + (ys + 0.5) / s
    win = (np.abs(X - CENTRE[0]) < REACH + 20) & (np.abs(Z - CENTRE[1]) < REACH + 20)
    m = np.zeros((H, W), bool); src = np.zeros((H, W), bool)
    m[win] = shapely.contains_xy(mask_geom, X[win], Z[win])
    g = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    src[win] = ~shapely.contains_xy(anyroad, X[win], Z[win])
    src &= win & (a[..., 1] > a[..., 2] + 12) & ~m
    # the fill: the surrounding grass and verge, spread in (normalised Gaussian blur, coarser where the nearest grass is far)
    fill = np.zeros_like(a); got = np.zeros((H, W), np.float32)
    for sig in (2.5, 5, 10, 20):
        sp = sig * s
        wsum = ndi.gaussian_filter(src.astype(np.float32), sp)
        col = np.stack([ndi.gaussian_filter(a[..., c] * src, sp) for c in range(3)], -1)
        ok = (wsum > 0.05) & (got == 0)
        fill[ok] = col[ok] / wsum[ok, None]; got[ok] = 1
    # and the grass's own grain, matched to its spread nearby
    hp = a - np.stack([ndi.gaussian_filter(a[..., c], 1.5 * s) for c in range(3)], -1)
    sd = float(hp[src].std())
    rng = np.random.default_rng(6)
    n = ndi.gaussian_filter(rng.standard_normal((H, W)).astype(np.float32), max(0.6, 0.35 * s))
    n *= sd / (n[win].std() + 1e-6)
    fill = fill + n[..., None] * np.array([1.0, 1.05, 0.8], np.float32)
    w = ndi.gaussian_filter(m.astype(np.float32), max(0.8, 0.25 * s))   # a soft edge, a few centimetres wide
    w = np.clip(w * 1.6 - 0.15, 0, 1) * win
    out = a * (1 - w[..., None]) + fill * w[..., None]
    return Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)), int(m.sum())

for src_f, dst_f in ((sys.argv[3], sys.argv[5]), (sys.argv[4], sys.argv[6])):
    im = Image.open(src_f); out, n = repaint(im)
    out.save(dst_f, quality=78, method=6)
    print(dst_f, im.size, "repainted px", n)
