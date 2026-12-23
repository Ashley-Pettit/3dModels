#!/usr/bin/env python3
"""Builds the wider Inverloch (town3d/wider/) from what fetch.py fetched: past the RACV resort, The Caves and Eagles Nest to Shack Bay.

    python3 tools/inverloch/wider/fetch.py /tmp/inv-wider
    python3 tools/inverloch/wider/build.py /tmp/inv-wider        (add a folder for preview pictures)

Writes height.png (the new ground's heights, with nothing where the first model's go), west.webp, west-2k.webp
and south.webp (the ground pictures of the new ground alone), and town.json (the new streets, tracks, buildings, trees and cars, and the
cliffs' finer ground). The model joins them to the first ones as it loads (tools/lidar/model_lidar.py, apply_wider), and so does the app
(invWiderTown in app.html). town3d/town.json, height.png and ground.webp aren't touched. Same input, same output.
"""
import base64, glob, gzip, hashlib, json, math, os, random, sys
import xml.etree.ElementTree as ET
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from area import *

HERE = os.path.dirname(os.path.abspath(__file__)); T3D = os.path.normpath(os.path.join(HERE, "..", "..", "..", "town3d")); OUT = os.path.join(T3D, "wider")
RAW = sys.argv[1]; DBG = sys.argv[2] if len(sys.argv) > 2 else None
rng, nrng = random.Random(3996), np.random.default_rng(3996)
WATER_FLAT, VEX = -0.927, 1.5
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
new_ground = lambda x, z, m=0: (x < -OLD_SX / 2 - m) | (z > OLD_SZ / 2 + m)
def dbg(name, a):
    if DBG: os.makedirs(DBG, exist_ok=True); Image.fromarray(np.clip(a, 0, 255).astype("uint8")).save(os.path.join(DBG, name))

# ---- the ground's heights -------------------------------------------------------------------------------------------------------
def clean(path, least):
    """A survey picture without the corrupt tiles the service sends outside its survey."""
    a = np.array(Image.open(path)).astype(np.float64); a[~np.isfinite(a)] = 0
    bad = (a < -5) | (a > 120); lab, n = ndi.label((a != 0) & ~bad); size = ndi.sum(np.ones_like(a), lab, np.arange(1, n + 1))
    main = np.isin(lab, 1 + np.flatnonzero(size > least)); near = ndi.binary_dilation(main, iterations=12)
    hgt = np.array([s[0].stop - s[0].start for s in ndi.find_objects(lab)]); touch = ndi.maximum(near, lab, np.arange(1, n + 1)) > 0
    dirty = ndi.maximum(ndi.binary_dilation(bad, iterations=2), lab, np.arange(1, n + 1)) > 0
    ok = np.isin(lab, 1 + np.flatnonzero((size > least) | (touch & (hgt > 2) & (size > 6) & ~dirty)))
    return np.where(ok, a, 0.0), ok

def level(a, x0, z0, kx, kz):
    """The rock platform without the stack on it: Eagles Nest itself is a model (town3d/inverloch-coast.mjs)."""
    Z, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]; X, Z = x0 + (X + .5) * kx + 5107, z0 + (Z + .5) * kz - 3795
    p, q = X * .263 + Z * .965, -X * .965 + Z * .263; return np.where((np.abs(p) < 31) & (np.abs(q) < 14), np.minimum(a, 1.4), a)

def heights():
    a, valid = clean(os.path.join(RAW, "lidar_ext.tif"), 3000); a = level(a, X0, Z0, CX, CZ)
    parts = [[np.array(Image.open(os.path.join(RAW, f"srtm_{i}_{j}.tif"))).astype(np.float64) for i in range(3)] for j in (1, 0)]; srtm = np.block(parts); srtm[~(np.abs(srtm) < 200)] = 0
    srtm[600 // 2:, (COLS - 8) // 2:] = 0  # (sea, or sandhills the LiDAR has: the service sends another place's hills there)
    srtm = cv2.resize(srtm.astype(np.float32), (GW, GH), interpolation=cv2.INTER_LINEAR).astype(np.float64); srtm = ndi.gaussian_filter(srtm, 2.5)
    # farmland past the edge of the LiDAR: the SRTM ground, moved to meet it
    miss = ndi.binary_opening(~valid & (srtm > 2.0), iterations=2); lab, n = ndi.label(miss); size = ndi.sum(miss, lab, np.arange(1, n + 1))
    high = ndi.minimum(srtm, lab, np.arange(1, n + 1)); miss = np.isin(lab, 1 + np.flatnonzero((size > 5000) | (high > 8)))
    edge = valid & (a > 1.0) & ndi.binary_dilation(miss, iterations=2)
    ii = ndi.distance_transform_edt(~edge, return_distances=False, return_indices=True)
    off = ndi.gaussian_filter((a - srtm)[ii[0], ii[1]], 12)
    h = np.where(valid, a, np.where(miss, srtm + off, 0.0))
    d = ndi.distance_transform_edt(miss); seam = np.clip(1 - d / 10, 0, 1) * miss
    h = h * (1 - 0.8 * seam) + ndi.gaussian_filter(h, 3) * 0.8 * seam
    # the sea bed, sloped away from the shore (there are no soundings)
    ocean = ~valid & ~miss; deep = (valid & (a < -0.90)) | ocean
    dd = ndi.distance_transform_edt(deep) * (CX + CZ) / 2; expo = np.clip(ndi.gaussian_filter(ocean.astype(float), 7) * 1.6, 0, 1)
    dep = 4.2 * (1 - np.exp(-dd / 80.0)) * (1 - expo) + np.minimum(0.25 + 0.013 * dd, 14.0) * expo
    h = np.where(deep, WATER_FLAT - dep, h)
    band = ndi.binary_dilation(deep, iterations=3) & ~ndi.binary_erosion(deep, iterations=4) & ~(valid & (a > 2.0))  # (not the cliffs beside the sea)
    h = np.where(band, ndi.gaussian_filter(h, 1.3), h)
    # the new ground eased to meet the first model's own (which isn't in here: the model sets town3d/height.png into this as it loads)
    png = np.asarray(Image.open(os.path.join(T3D, "height.png"))).astype(np.int64); assert png.shape[:2] == (OLD_H, OLD_W)
    old, oex = (png[..., 0] * 256 + png[..., 1]) / 500.0 - 20, png[..., 2] / 255.0
    for f, o in ((h, old), (expo, oex)):
        dw = np.zeros(GH); dw[:OLD_H] = o[:, 0] - f[:OLD_H, COLS]; dw[OLD_H:] = dw[OLD_H - 1]
        f[:, :COLS] += dw[:, None] * np.clip(1 - (COLS - np.arange(COLS)) / 60, 0, 1)[None, :] ** 2
        ds = o[-1] - f[OLD_H - 1, COLS:]; f[OLD_H:, COLS:] += ds[None, :] * np.clip(1 - (np.arange(ROWS) + 1) / 60, 0, 1)[:, None] ** 2
        f[:OLD_H, COLS:] = o
    v = np.clip(np.round((h + 20) * 500), 0, 65535).astype(np.uint16); rgb = np.zeros((GH, GW, 3), np.uint8)
    rgb[..., 0], rgb[..., 1], rgb[..., 2] = v >> 8, v & 255, np.clip(np.round(expo * 255), 0, 255)
    rgb[:OLD_H, COLS:] = 0; Image.fromarray(rgb).save(os.path.join(OUT, "height.png"), optimize=True)
    return h, expo, valid, miss

def at(grid, x, z):
    """A ground grid (cells' middles) read at any place, smoothly."""
    x, z = np.broadcast_arrays(np.asarray(x, np.float32), np.asarray(z, np.float32)); k = GW / grid.shape[1]; sh = x.shape
    u, v = ((x - X0) / CX / k - .5).astype(np.float32), ((z - Z0) / CZ / k - .5).astype(np.float32)
    if len(sh) == 1: n = -(-max(sh[0], 1) // 4000) * 4000; u, v = np.resize(u, n).reshape(-1, 4000), np.resize(v, n).reshape(-1, 4000)
    out = cv2.remap(grid.astype(np.float32), u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return out.reshape((-1,) + grid.shape[2:])[:sh[0]] if len(sh) == 1 else out

# ---- the cliffs' finer ground: 5 m, where the coast is steep, in blocks of the coarse grid -----------------------------------------
BLOCK, REFINE = 8, 2
def cliffs(h):
    c, ok = clean(os.path.join(RAW, "lidar_coast.tif"), 60000); ch, cw = c.shape; e = 145.700; n = -38.645
    x0, x1, z0, z1 = X0, xz(0, e)[0], xz(n, 0)[1], Z1; kx, kz = (x1 - x0) / cw, (z1 - z0) / ch; c = level(c, x0, z0, kx, kz)
    ii = ndi.distance_transform_edt(~ok, return_distances=False, return_indices=True); filled = np.where(ok, c, np.minimum(c[ii[0], ii[1]], 0) - .35)  # (off the edge of the survey: just under the low tide)
    gy, gx = np.gradient(ndi.gaussian_filter(filled, 1.2), kz, kx); steep = np.hypot(gx, gy) > .75
    sea = ndi.distance_transform_edt(~((filled < 1.6))) * kx < 45; steep &= sea & ndi.binary_erosion(ok, iterations=4)
    bw, bh = GW // BLOCK, GH // BLOCK + 1; on = np.zeros((bh, bw), bool)
    J, I = np.nonzero(steep); px, pz = x0 + (I + .5) * kx, z0 + (J + .5) * kz; keep = px < -OLD_SX / 2 - 12; px, pz = px[keep], pz[keep]
    cols, rows = (px - X0) / CX - .5, (pz - Z0) / CZ - .5; count = np.zeros((bh, bw)); np.add.at(count, ((rows // BLOCK).astype(int), (cols // BLOCK).astype(int)), 1); on = count > 6
    # (cells close to a block's edge take the next block in as well, so the cliff isn't in the eased rim)
    for r, q in zip(rows, cols):
        b, a = int(r // BLOCK), int(q // BLOCK)
        if not on[b, a]: continue
        fr, fq = r / BLOCK - b, q / BLOCK - a
        for db, da, t in ((-1, 0, fr < .2), (1, 0, fr > .8), (0, -1, fq < .2), (0, 1, fq > .8)):
            if t and 0 <= b + db < bh and 0 <= a + da < bw and (a + da + 1) * BLOCK <= COLS: count[b + db, a + da] += 100
    on |= count >= 100; cell = lambda x, z: (int(((z - Z0) / CZ - .5) // BLOCK), int(((x - X0) / CX - .5) // BLOCK)); (r0, a0), (r1, a1) = cell(-5150, 3725), cell(-5066, 3836); on[r0:r1 + 1, a0:a1 + 1] = True  # (and Eagles Nest's platform)
    on[:, COLS // BLOCK:] = False; on[(GH - 1) // BLOCK:, :] = False
    # one coat of what's covered, then as few oblongs as that takes
    boxes, left = [], on.copy()
    for b in range(bh):
        for a in range(bw):
            if not left[b, a]: continue
            a1 = a
            while a1 + 1 < bw and left[b, a1 + 1]: a1 += 1
            b1 = b
            while b1 + 1 < bh and left[b1 + 1, a:a1 + 1].all(): b1 += 1
            left[b:b1 + 1, a:a1 + 1] = False; boxes.append((a * BLOCK, (a1 + 1) * BLOCK, b * BLOCK, (b1 + 1) * BLOCK))
    boxes = [(max(0, a), min(COLS, b), r0, min(GH - 2, r1)) for a, b, r0, r1 in boxes]
    # how much of the finer height a point takes: none at the rim, all of it three points in, so it always meets the ground round it
    cover = np.zeros((GH * REFINE + REFINE, GW * REFINE + REFINE), bool)
    for a, b, r0, r1 in boxes: cover[r0 * REFINE:r1 * REFINE, a * REFINE:b * REFINE] = True
    cover[:, 0] |= cover[:, 1]
    inside = np.zeros((cover.shape[0] + 1, cover.shape[1] + 1), bool); p = np.pad(cover, 1); inside = p[1:, 1:] & p[:-1, 1:] & p[1:, :-1] & p[:-1, :-1]
    dist = np.clip(ndi.distance_transform_cdt(inside, "chessboard"), 0, 3)
    out = []
    for a, b, r0, r1 in boxes:
        i, j = np.arange(a * REFINE, b * REFINE + 1), np.arange(r0 * REFINE, r1 * REFINE + 1)
        X, Z = np.meshgrid(X0 + CX * (.5 + i / REFINE), Z0 + CZ * (.5 + j / REFINE))
        f = cv2.remap(filled.astype(np.float32), ((X - x0) / kx - .5).astype(np.float32), ((Z - z0) / kz - .5).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        sea_bed = at(h, X, Z); f = np.where(f < -.75, np.minimum(f, sea_bed), f)
        cm = np.round(f * 100).astype(np.int16); q = cm.ravel().copy(); q[1:] = np.diff(cm.ravel())
        out.append(dict(c=[a, b, r0, r1], k=REFINE, h=b64(q, "<i2"), w=b64(dist[r0 * REFINE:r1 * REFINE + 1, a * REFINE:b * REFINE + 1].astype(np.uint8), "u1"), _f=f))
    print("cliffs: %d blocks, %d points" % (len(out), sum(o["_f"].size for o in out)))
    return out
b64 = lambda a, t: base64.b64encode(np.asarray(a).astype(t).tobytes()).decode()

# ---- the map ---------------------------------------------------------------------------------------------------------------------
def osm():
    nodes, ways = {}, {}
    for f in sorted(glob.glob(os.path.join(RAW, "osm_*.xml"))):
        for el in ET.parse(f).getroot():
            tags = {t.get("k"): t.get("v") for t in el.findall("tag")}
            if el.tag == "node": nodes[int(el.get("id"))] = xz(float(el.get("lat")), float(el.get("lon")))
            elif el.tag == "way": ways[int(el.get("id"))] = (tags, [int(q.get("ref")) for q in el.findall("nd")])
    return [(i, t, [nodes[n] for n in nd if n in nodes]) for i, (t, nd) in sorted(ways.items())]

def cut(pts, box):
    """The pieces of a line inside a box."""
    x0, x1, z0, z1 = box; out, cur = [], []
    for (ax, az), (bx, bz) in zip(pts, pts[1:]):
        t0, t1, dx, dz, ok = 0.0, 1.0, bx - ax, bz - az, True
        for p, q in ((-dx, ax - x0), (dx, x1 - ax), (-dz, az - z0), (dz, z1 - az)):
            if p == 0: ok &= q >= 0
            elif p < 0: t0 = max(t0, q / p)
            else: t1 = min(t1, q / p)
        if not ok or t0 >= t1:
            if len(cur) > 1: out.append(cur)
            cur = []; continue
        a, b = (ax + dx * t0, az + dz * t0), (ax + dx * t1, az + dz * t1)
        if not cur or t0 > 0:
            if len(cur) > 1: out.append(cur)
            cur = [a]
        cur.append(b)
        if t1 < 1: out.append(cur); cur = []
    if len(cur) > 1: out.append(cur)
    return out

def simplify(pts, eps=.25):
    if len(pts) < 3: return pts
    a = np.array(pts); keep = np.zeros(len(a), bool); keep[[0, -1]] = True; stack = [(0, len(a) - 1)]
    while stack:
        i, j = stack.pop()
        if j - i < 2: continue
        d = a[j] - a[i]; ln = np.hypot(*d); q = a[i + 1:j] - a[i]
        e = np.abs(q[:, 0] * d[1] - q[:, 1] * d[0]) / ln if ln > 1e-6 else np.hypot(q[:, 0], q[:, 1])
        if e.max() > eps: k = i + 1 + int(e.argmax()); keep[k] = True; stack += [(i, k), (k, j)]
    return [tuple(p) for p, k in zip(pts, keep) if k]

CLS = {"primary": 0, "secondary": 1, "tertiary": 2, "residential": 3, "living_street": 3, "unclassified": 3, "service": 4, "track": 5, "cycleway": 6, "footway": 7, "path": 7, "steps": 7}
WIDE = {0: 9.5, 1: 8.5, 2: 7.5, 3: 6.5, 4: 3.6, 5: 3.0, 6: 2.6, 7: 1.8}
LOOSE = {"unpaved", "gravel", "fine_gravel", "compacted", "dirt", "ground", "grass", "sand"}
STAIRS = {385035462, 1042801116, 479202419}  # (Eagles Nest's and Shack Bay's: inverloch-coast.mjs)
M = 4.0  # (the first model stops its streets 4 m inside its edge: so does this)
WESTBOX, SOUTHBOX = (X0 + M, -OLD_SX / 2 + M, Z0 + M, Z1 - M), (-OLD_SX / 2 + M, X1 - M, OLD_SZ / 2 - M, Z1 - M)
def streets(ways, town):
    ends = []
    for r in town["roads"]: p = r[5]; ends += [(p[0] / 10, p[1] / 10, r[0]), (p[-2] / 10, p[-1] / 10, r[0])]
    rows, joins = [], []
    for wid, t, pts in ways:
        hw = t.get("highway")
        if hw not in CLS or t.get("tunnel") or wid in STAIRS: continue
        cls, sv, sf = CLS[hw], t.get("service"), t.get("surface")
        width = WIDE[cls] if cls != 4 else {"driveway": 2.8, "parking_aisle": 5.5, "alley": 3.2}.get(sv, 3.8)
        if sf in ("wood", "fibre-reinforced plastic"): surf = 2
        elif cls <= 3: surf = 1 if sf in LOOSE else 0
        elif cls == 4: surf = 1 if sf in LOOSE else 3 if sv == "driveway" else 0
        elif cls == 5: surf = 1
        else: surf = 3 if sf in ("concrete", "asphalt", "paved", "paving_stones") else 1
        name = t.get("name"); name = None if name and name.isdigit() else name
        flags = 1 if t.get("bridge") else 0
        for box in (WESTBOX, SOUTHBOX):
            for piece in cut(pts, box):
                piece = simplify(piece)
                if sum(math.dist(p, q) for p, q in zip(piece, piece[1:])) < 1.5: continue
                dm = [int(round(v * 10)) for p in piece for v in p]
                # a street the first model cut off at its edge is carried on from there, not started again beside itself
                hit = None
                for rev in (False, True):
                    q = piece[-1] if rev else piece[0]
                    if abs(q[0] + OLD_SX / 2 - M) > .6 and abs(q[1] - OLD_SZ / 2 + M) > .6: continue
                    near = min(ends, key=lambda e: math.hypot(e[0] - q[0], e[1] - q[1]) + 5 * (e[2] != cls))
                    if math.hypot(near[0] - q[0], near[1] - q[1]) < 3 and near[2] == cls: hit = (near, rev); break
                if hit:
                    near, rev = hit; p = [dm[i:i + 2] for i in range(0, len(dm), 2)]; p = p[::-1] if rev else p
                    joins.append([int(round(near[0] * 10)), int(round(near[1] * 10)), [v for q in p[1:] for v in q]]); ends.remove(near)
                else: rows.append([cls, surf, flags, int(round(width * 10)), name, dm])
    print("streets: %d carried on, %d new" % (len(joins), len(rows)))
    return rows, joins

def buildings(ways, town):
    have = []
    for b in town["buildings"]:
        p = np.array(b["p"], float).reshape(-1, 2) / 10; have.append((*p.mean(0), 0))
    for k, s in (("houses", 10), ("cabins", 5)):
        a = np.frombuffer(base64.b64decode(town[k]), "<i2").reshape(-1, s); a = a[a[:, 0] < -15600]; have += [(x / 4, z / 4, 1) for x, z in a[:, :2]]
    rows, centres = [], [(x, z) for x, z, _ in have]
    def add(pts, kind, use="", name="", lv=0):
        c = np.mean(pts, 0)
        if not new_ground(c[0], c[1], -8) or not (X0 + 12 < c[0] < X1 - 12 and Z0 + 12 < c[1] < Z1 - 12): return
        r = max(math.dist(p, c) for p in pts)
        if any(math.hypot(c[0] - x, c[1] - z) < max(5, r * .8) for x, z in centres): return
        centres.append(tuple(c)); rows.append(dict(p=[int(round(v * 10)) for p in pts for v in p], k=kind, u=use, n=name, l=lv))
    for i, t, p in ways:
        if t.get("building") and len(p) > 3 and i != 1042800674:  # (that one is the shelter over Eagles Nest's sign: inverloch-coast.mjs)
            lv = t.get("building:levels"); add(p[:-1], t["building"], t.get("tourism", ""), t.get("name", ""), int(float(lv)) if lv else 0)
    n = len(rows)
    for f in sorted(glob.glob(os.path.join(RAW, "ms_*.gz"))):
        for l in gzip.open(f, "rt"):
            c = json.loads(l)["geometry"]["coordinates"][0]; p = [xz(q[1], q[0]) for q in c[:-1]]; m = np.mean(p, 0)
            if not new_ground(m[0], m[1], -8): continue
            x, z = np.array(p).T; area = abs(np.dot(x, np.roll(z, 1)) - np.dot(z, np.roll(x, 1))) / 2
            resort = -4180 < m[0] < -3990 and 1180 < m[1] < 1420
            if area > 18: add(p, "shed" if area < 55 or area > 420 or m[1] < -9e9 else "house", lv=1 if not resort else 1)
    print("buildings: %d mapped, %d from Microsoft's outlines" % (n, len(rows) - n))
    return rows

# ---- the ground's pictures ---------------------------------------------------------------------------------------------------------
class Sheet:
    """A picture of an oblong of ground, drawn on in model metres."""
    def __init__(s, x0, x1, z0, z1, w, h): s.x0, s.x1, s.z0, s.z1, s.w, s.h = x0, x1, z0, z1, w, h; s.kx, s.kz = w / (x1 - x0), h / (z1 - z0); s.X, s.Z = np.meshgrid(x0 + (np.arange(w) + .5) / s.kx, z0 + (np.arange(h) + .5) / s.kz)
    def _p(s, pts): return np.round(np.array([((x - s.x0) * s.kx - .5, (z - s.z0) * s.kz - .5) for x, z in pts]) * 16).astype(np.int32)
    def polys(s, many):
        m = np.zeros((s.h, s.w), np.uint8)
        for p in many: cv2.fillPoly(m, [s._p(p)], 255, cv2.LINE_AA, 4)
        return m.astype(np.float32) / 255
    def lines(s, many):  # [(points, width in metres)]
        m = np.zeros((s.h * 2, s.w * 2), np.uint8)
        for p, w in many: cv2.polylines(m, [np.round(np.array([((x - s.x0) * s.kx * 2 - .5, (z - s.z0) * s.kz * 2 - .5) for x, z in p]) * 16).astype(np.int32)], False, 255, max(1, int(round(w * s.kx * 2))), cv2.LINE_AA, 4)
        return cv2.resize(m, (s.w, s.h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    def noise(s, cell, octaves):
        out, amp, tot = np.zeros((s.h, s.w), np.float32), 1.0, 0.0
        for o in range(octaves):
            c = cell / 2 ** o; a = nrng.random((int((s.z1 - s.z0) / c) + 3, int((s.x1 - s.x0) / c) + 3)).astype(np.float32)
            out += cv2.resize(a, (s.w, s.h), interpolation=cv2.INTER_CUBIC) * amp; tot += amp; amp *= .5
        return np.clip(out / tot, 0, 1)

def s2_kinds():
    """What the satellite sees: the colours as looked at, trees and scrub, and bright sand."""
    a = np.load(os.path.join(RAW, "s2.npy")).clip(0) / 10000
    # (thin cloud over a few paddocks lightens everything under it, the darkest trees and dams too: taken off by how light the darkest things are)
    haze = ndi.gaussian_filter(ndi.minimum_filter(ndi.gaussian_filter(a[..., 2], 1.5), 41), 24); haze = np.clip(haze - .018, 0, .05)[..., None]
    a[..., :3] = np.clip(a[..., :3] - haze * (1.25, 1.1, 1.0), 0, None) / (1 - haze); r, g, b, n = [a[..., i] for i in range(4)]
    look = np.clip(a[..., :3] * 3.8, 0, 1) ** (1 / 1.5) * 255; ndvi = (n - r) / (n + r + 1e-6)
    tree = smooth(.062, .046, g) * smooth(.33, .27, n) * smooth(.40, .55, ndvi)
    return look.astype(np.float32), tree.astype(np.float32), smooth(118, 165, look.mean(-1)).astype(np.float32)

def paint(sheet, G, seam):
    S = sheet; X, Z = S.X, S.Z; h = at(G["h"], X, Z); look, tree, bright = (at(q, X, Z) for q in G["s2"]); broad, fine = S.noise(1300, 5), S.noise(50, 3)
    over = lambda alb, col, m: alb * (1 - m[..., None]) + np.asarray(col, np.float32) * m[..., None]
    ocean = at(G["ocean_d"], X, Z); land = at(G["land"], X, Z)
    # paddocks in their own colours, in the light the rest of the town's ground is painted in
    grey = look.mean(-1, keepdims=True); alb = (look - grey) * (.92, .86, .74) + grey * .72 + (64, 64, 32); alb = alb * (.93 + .14 * broad)[..., None] * (.95 + .1 * fine)[..., None]
    alb = over(alb, (146, 164, 96), S.lines(G["runways"]) * .55)
    wood = np.maximum(np.clip(tree * 1.25, 0, 1), S.polys(G["wood"]) * .75) * (h > 1.0); coastal = smooth(650, 380, ocean)
    wc = (np.asarray((56, 86, 46), np.float32) * (1 - coastal)[..., None] + np.asarray((74, 92, 58), np.float32) * coastal[..., None]) * (.8 + .4 * fine)[..., None]
    alb = alb * (1 - wood[..., None]) + wc * wood[..., None]
    # sand, the rock platforms, and the sea bed
    beach = S.polys(G["beach"]); rocky = smooth(-3650, -3900, X)
    sand = np.maximum(smooth(2.0, 1.25, h) * smooth(120, 60, ocean), smooth(1.05, .75, h)); sand = np.maximum(sand, beach * smooth(5.0, 2.5, h)) * (1 - .9 * wood * smooth(.9, 1.5, h))
    mix = lambda a, b, w: np.asarray(a, np.float32) * (1 - w[..., None]) + np.asarray(b, np.float32) * w[..., None]
    sc = mix((228, 214, 172), (201, 189, 152), smooth(.9, 0, h)); rock = mix((126, 108, 86), (88, 84, 62), smooth(.42, .62, S.noise(38, 4))) * (.82 + .36 * fine)[..., None]
    bright = bright * (np.hypot(X + 5100, Z - 3795) > 85)  # (white water round the stack isn't sand)
    stony = rocky * (1 - np.maximum(beach * smooth(.2, .7, h), bright * smooth(-.3, .5, h))) * smooth(-1.6, -.5, h); sc = sc * (1 - stony[..., None]) + rock * stony[..., None]
    sc = sc * (1 - smooth(-.7, -1.4, h)[..., None]) + np.asarray((176, 178, 150), np.float32) * smooth(-.7, -1.4, h)[..., None]
    sc = sc * (1 - smooth(-2, -7, h)[..., None]) + np.asarray((120, 138, 128), np.float32) * smooth(-2, -7, h)[..., None]; sc = sc * (.94 + .12 * fine)[..., None] * (.98 + .04 * broad)[..., None]
    alb = alb * (1 - sand[..., None]) + sc * sand[..., None]
    # bare cliffs
    cliff = at(G["steep"], X, Z) * smooth(1.2, 2.2, h) * smooth(170, 110, ocean) * rocky; green = smooth(.46, .56, S.noise(26, 3)) * smooth(4, 9, h)
    alb = over(alb, (186, 156, 112), cliff * (.75 + .25 * fine)); alb = alb * (1 - (cliff * green * .85)[..., None]) + wc * (cliff * green * .85)[..., None]
    alb = over(alb, (66, 102, 108), S.polys(G["pond"]))
    alb = over(alb, (112, 112, 116), S.polys(G["parking"]))
    for surf, col, a in ((1, (178, 162, 130), .9), (3, (186, 184, 178), .9), (2, (150, 122, 92), .9), (0, (86, 88, 92), 1.0)): alb = over(alb, col, S.lines([(p, w) for s, p, w in G["roads"] if s == surf]) * a)
    fp = S.polys(G["blds"]); alb = over(alb, (138, 134, 128), fp); alb *= (1 - .34 * np.clip(cv2.GaussianBlur(fp, (0, 0), 2.4) * 1.6, 0, 1))[..., None]
    dots = np.zeros((S.h, S.w), np.uint8)
    for x, z, ht, k in G["trees"]: cv2.circle(dots, (int(((x - S.x0) * S.kx - .5) * 16), int(((z - S.z0) * S.kz - .5) * 16)), int(max(.6, ht * (.78, .36, .45, .2)[int(k)] * .95 * S.kx) * 16), 255, -1, cv2.LINE_AA, 4)
    ao = cv2.GaussianBlur(dots.astype(np.float32) / 255, (0, 0), 1.2); alb = over(alb, (58, 76, 48), ao * .3); alb *= (1 - .26 * ao)[..., None]
    # meet the first picture in the same colours, easing into these over 170 m
    old = np.asarray(Image.open(os.path.join(T3D, "ground.webp")).convert("RGB"), dtype=np.float32); ow, oh = old.shape[1] / OLD_SX, old.shape[0] / OLD_SZ
    read = lambda x, z: cv2.remap(old, ((x + OLD_SX / 2) * ow - .5).astype(np.float32), ((z + OLD_SZ / 2) * oh - .5).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    inold = (X > -OLD_SX / 2 + 1) & (Z < OLD_SZ / 2 - 1)
    if seam == "west": gap, line = np.maximum(0, -OLD_SX / 2 - X), read(np.full((S.h, 6), 0, np.float32) + (-OLD_SX / 2 + 2 + 2.5 * np.arange(6))[None, :], np.repeat(np.clip(S.Z[:, :1], None, OLD_SZ / 2 - 2), 6, 1)).mean(1, keepdims=True); mine = alb[:, int((-OLD_SX / 2 - S.x0) * S.kx) - 6:int((-OLD_SX / 2 - S.x0) * S.kx) + 4].mean(1, keepdims=True)
    else: gap, line = np.maximum(0, Z - OLD_SZ / 2), read(np.repeat(S.X[:1], 4, 0), np.full((4, S.w), 0, np.float32) + (OLD_SZ / 2 - 3 - 3 * np.arange(4))[:, None]).mean(0, keepdims=True); mine = alb[int((OLD_SZ / 2 - S.z0) * S.kz) - 3:int((OLD_SZ / 2 - S.z0) * S.kz) + 2].mean(0, keepdims=True)
    d = line - mine; ax = 0 if seam == "west" else 1; near, wide = ndi.gaussian_filter1d(d, 2.5 * (1 if seam == "west" else .6), axis=ax, mode="nearest"), ndi.gaussian_filter1d(d, 30, axis=ax, mode="nearest")
    alb = alb + near * (smooth(28, 0, gap))[..., None] + wide * (smooth(170, 8, gap) * (1 - smooth(28, 0, gap)))[..., None]
    alb = np.where(inold[..., None], read(X, Z), alb)
    return np.clip(alb, 0, 255)

# ---- trees and cars -----------------------------------------------------------------------------------------------------------------
def trees(G):
    out, keepout = [], G["keepout"]
    look, tree, _ = G["s2"]; wood = G["woodmask"]
    def grid(step, x0=X0 + 9, x1=X1 - 9, z0=Z0 + 9, z1=Z1 - 9):
        X, Z = np.meshgrid(np.arange(x0 + step / 2, x1, step), np.arange(z0 + step / 2, z1, step)); return (X + nrng.uniform(-.46, .46, X.shape) * step).ravel(), (Z + nrng.uniform(-.46, .46, Z.shape) * step).ravel()
    for step, close in ((9.5, True), (13.0, False)):
        X, Z = grid(step); ok = new_ground(X, Z, 3) & (X < X1 - 9) & (Z < Z1 - 9); X, Z = X[ok], Z[ok]
        d, h, steep = at(G["ocean_d"], X, Z), at(G["h"], X, Z), at(G["steep"], X, Z); coast = d < 330; ok = (coast == close) & (h > 2.6) & (steep < .5) & (at(keepout, X, Z) < .25)
        w = np.maximum(at(tree, X, Z), at(wood, X, Z) * .55); ok &= nrng.random(X.shape) < w * 1.05; X, Z, d = X[ok], Z[ok], d[ok]; n = len(X)
        if close:  # low, wind-cut coastal scrub, taller away from the edge
            grow = np.clip((d - 20) / 260, 0, 1); H = nrng.uniform(1.7, 3.2, n) + grow * nrng.uniform(.6, 3.2, n); K = np.zeros(n, int); K[(nrng.random(n) < .1) & (d > 180)] = 1
        else: K = nrng.choice([1, 0, 3], size=n, p=[.62, .32, .06]); H = np.where(K == 1, nrng.uniform(7.5, 15, n), np.where(K == 0, nrng.uniform(3.4, 6.6, n), nrng.uniform(7, 13, n)))
        out += list(zip(X, Z, H, K))
    print("trees:", len(out)); return out

def cars(ways, roads):
    """A few cars in each car park, nose in either side of its aisle."""
    out, parks = [], [(p, t) for _, t, p in ways if t.get("amenity") == "parking" and len(p) > 3 and new_ground(*np.mean(p, 0), 0)]
    aisles = [p for i, t, p in ways if t.get("service") == "parking_aisle" and new_ground(*np.mean(p, 0), 0)]
    for a in aisles:
        for (ax, az), (bx, bz) in zip(a, a[1:]):
            L = math.dist((ax, az), (bx, bz)); s = 4.0; tx, tz = ((bx - ax) / L, (bz - az) / L) if L else (0, 0)
            while s < L - 4:
                for side in (1, -1):
                    if rng.random() < .3:
                        x, z = ax + tx * s - tz * side * 5.35, az + tz * s + tx * side * 5.35; far = min((abs((x - p[0]) * (q[1] - p[1]) - (z - p[1]) * (q[0] - p[0])) / (math.dist(p, q) or 1) for b in aisles if b is not a for p, q in zip(b, b[1:]) if min(p[0], q[0]) - 6 < x < max(p[0], q[0]) + 6 and min(p[1], q[1]) - 6 < z < max(p[1], q[1]) + 6), default=99)
                        inside = any(cv2.pointPolygonTest(np.array(p, np.float32), (float(x), float(z)), True) > .6 for p, _ in parks) if any(math.dist(np.mean(p, 0), (x, z)) < 60 for p, _ in parks) else True
                        if far > 5.2 and inside and all(math.dist(c[:2], (x, z)) > 2.7 for c in out): out.append((x, z, math.degrees(math.atan2(-tz * side, tx * side)) + (180 if rng.random() < .3 else 0), rng.randrange(10)))
                s += 2.8
    print("cars:", len(out)); return out

def main():
    os.makedirs(OUT, exist_ok=True); town = json.load(open(os.path.join(T3D, "town.json"))); assert town["meta"]["grid"] == [OLD_W, OLD_H]
    h, expo, valid, miss = heights(); fine = cliffs(h); ways = osm()
    rows, joins = streets(ways, town); blds = buildings(ways, town)
    main_sea = lambda: (lambda lab: lab == lab[-1, GW // 2])(ndi.label(h < .3)[0]); sea = main_sea(); ocean_d = ndi.distance_transform_edt(~sea) * CX
    gy, gx = np.gradient(h, CZ, CX); steep = smooth(.45, .7, np.hypot(gx, gy))
    poly = lambda f: [p for _, t, p in ways if len(p) > 3 and p[0] == p[-1] and f(t)]
    ground_roads = [(r[1], [(r[5][i] / 10, r[5][i + 1] / 10) for i in range(0, len(r[5]), 2)], r[3] / 10) for r in rows]
    for x, z, p in joins:
        r = next(r for r in town["roads"] if [x, z] in (r[5][:2], r[5][-2:])); q = [x, z] + p; ground_roads.append((r[1], [(q[i] / 10, q[i + 1] / 10) for i in range(0, len(q), 2)], r[3] / 10))
    G = dict(h=h, ocean_d=ocean_d, steep=steep, land=(h > .6).astype(np.float32), s2=s2_kinds(), roads=ground_roads, blds=[[(b["p"][i] / 10, b["p"][i + 1] / 10) for i in range(0, len(b["p"]), 2)] for b in blds],
             wood=poly(lambda t: t.get("natural") in ("wood", "scrub")), beach=poly(lambda t: t.get("natural") == "beach"), pond=poly(lambda t: t.get("natural") == "water"), parking=poly(lambda t: t.get("amenity") == "parking"),
             runways=[(p, 24) for _, t, p in ways if t.get("aeroway") == "runway" and len(p) > 1], trees=[])
    whole = Sheet(X0, X1, Z0, Z1, GW * 4, GH * 4)
    out_of = np.maximum.reduce([whole.lines([(p, w + 5) for _, p, w in ground_roads]), whole.polys(G["parking"] + G["pond"]), whole.lines([(p + p[:1], 9) for p in G["blds"]]), whole.polys(G["blds"]), whole.lines(G["runways"]), whole.lines([(p, 3) for p in G["parking"]])])
    # (clear ground to stand and look from: the viewing place on Eagles Nest's headland)
    vx, vz = -5169.0, 3703.4; out_of = np.maximum(out_of, (np.hypot(whole.X - vx, whole.Z - vz) < 16).astype(np.float32))
    G["keepout"], G["woodmask"] = out_of, whole.polys(G["wood"]); T = trees(G); G["trees"] = T; C = cars(ways, rows)
    west = Sheet(X0, -OLD_SX / 2 + 16, Z0, Z1, 1290, 3960); south = Sheet(-OLD_SX / 2 - 8, X1, OLD_SZ / 2 - 24, Z1, 1336, 178)
    wp, sp = paint(west, G, "west"), paint(south, G, "south"); names = {}
    # the two agree where they meet
    m = lambda s, a, x, z: cv2.remap(a.astype(np.float32), ((x - s.x0) * s.kx - .5).astype(np.float32), ((z - s.z0) * s.kz - .5).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    w = smooth(140, 0, south.X + OLD_SX / 2)[..., None] * (south.Z > OLD_SZ / 2 - 2)[..., None]; sp = sp * (1 - w) + m(west, wp, np.minimum(south.X, west.x1 - 3), south.Z) * w
    for f, a, size in (("west", wp, None), ("west-2k", wp, (645, 1980)), ("south", sp, None)):
        im = Image.fromarray(a.astype("uint8")); im = im.resize(size, Image.LANCZOS) if size else im; im.save(os.path.join(OUT, f + ".webp"), quality=82, method=6)
    q4 = lambda rows, t="<i2": b64(np.round(np.array(rows, float)), t)
    wider = dict(meta=dict(size=[SX, SZ], grid=[GW, GH], shift=list(SHIFT), core=[OLD_SX, OLD_SZ], breaks=[BREAK_COL, BREAK_ROW], bbox=[W, S, E, N],
        pictures=[dict(x0=s.x0, x1=s.x1, z0=s.z0, z1=s.z1) for s in (west, south)], sources="Bunurong coast: map data (c) OpenStreetMap contributors (ODbL); elevation (c) Commonwealth of Australia (Geoscience Australia) 2025, CC BY 4.0; ground colours contain modified Copernicus Sentinel data 2026; more building outlines: Microsoft Global ML Building Footprints (CDLA-Permissive-2.0)."),
        join=joins, roads=rows, buildings=blds, houses="", cabins="", cars=q4([(x * 4, z * 4, a * 10 % 3600, c) for x, z, a, c in C]),
        trees=q4([(x * 4, z * 4, k * 256 + min(255, round(t * 10))) for x, z, t, k in T]), fine=[{k: v for k, v in f.items() if k[0] != "_"} for f in fine])
    json.dump(wider, open(os.path.join(OUT, "town.json"), "w"), separators=(",", ":"))
    for f in sorted(os.listdir(OUT)): b = open(os.path.join(OUT, f), "rb").read(); print("  %-14s %7.1f KB  %s" % (f, len(b) / 1024, hashlib.sha256(b).hexdigest()[:8]))
    if DBG:
        dbg("west.png", wp); dbg("south.png", sp); old = np.asarray(Image.open(os.path.join(T3D, "ground.webp")).convert("RGB")); k = 4
        al = np.zeros((int(SZ / k), int(SX / k), 3), np.uint8); put = lambda s, a: al.__setitem__((slice(int(round((s.z0 - Z0) / k)), int(round((s.z0 - Z0) / k)) + int((s.z1 - s.z0) / k)), slice(int(round((s.x0 - X0) / k)), int(round((s.x0 - X0) / k)) + int((s.x1 - s.x0) / k))), cv2.resize(a.astype("uint8"), (int((s.x1 - s.x0) / k), int((s.z1 - s.z0) / k)), interpolation=cv2.INTER_AREA)[:al.shape[0] - int(round((s.z0 - Z0) / k)), :al.shape[1] - int(round((s.x0 - X0) / k))])
        put(south, sp); put(west, wp); o = cv2.resize(old, (int(OLD_SX / k), int(OLD_SZ / k)), interpolation=cv2.INTER_AREA); c0 = int(COLS * CX / k); al[:o.shape[0], c0:c0 + o.shape[1]] = o; dbg("all.png", al)

if __name__ == "__main__": main()
