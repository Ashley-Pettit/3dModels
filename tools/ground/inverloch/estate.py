"""Inverloch's ground pictures (ground.webp, ground-2k.webp) over the industrial estate: grass by the streets, and its yards and driveways, where it was all bare pale ground
(Ash, 24 December 2026: "Add a bit more detail to this area of Inverloch without adding too much load time or lag").

    python3 tools/ground/inverloch/estate.py <folder with ground.webp and ground-2k.webp as they were before>

What goes where is the estate's own plan (PAINT in town3d/inverloch-estate.mjs, which lays the same thing in full detail on top), so from far off, and along the kerbs' banks,
which are drawn with these pictures, it's the same colours. The pale strip outside it, on the houses' side of Cashin Street, is grass now too. Prints the new ?v= for each picture, for
app.html. Works from the pictures as they were, never its own work.
"""
import hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image

TOWN3D = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "town3d")); W, D = json.load(open(os.path.join(TOWN3D, "town.json")))["meta"]["size"]
js = "import(process.argv[1]).then(E => process.stdout.write(Buffer.from(E.groundPlan())))"
plan = np.frombuffer(subprocess.check_output(["node", "-e", js, "file://" + os.path.join(TOWN3D, "inverloch-estate.mjs")]), np.uint8).reshape(928, 412)
C, S, OX, OZ = .99138, .13105, -1114.9, -999.6; X0, X1, Z0, Z1 = -1215, -880, -1075, -555
LAWN = (124, 141, 84); COLOUR = np.array([(0, 0, 0), LAWN, (84, 85, 90), (182, 178, 166), (134, 131, 124)], float)

for name in ("ground.webp", "ground-2k.webp"):
    im = np.array(Image.open(os.path.join(sys.argv[1], name)).convert("RGB")); H, L = im.shape[:2]; k = L / W; K = 8 if L > 3000 else 16
    i0, i1, j0, j1 = int((X0 + W / 2) * k), int((X1 + W / 2) * k), int((Z0 + D / 2) * k), int((Z1 + D / 2) * k); old = im[j0:j1, i0:i1].astype(float)
    x = (i0 + (np.arange((i1 - i0) * K) + .5) / K) / k - W / 2; z = (j0 + (np.arange((j1 - j0) * K) + .5) / K) / k - D / 2; x, z = np.meshgrid(x, z)
    a, b = x - OX, z - OZ; u, v = a * C + b * S, b * C - a * S; i, j = np.floor(u * 2).astype(int), np.floor((v + 60) * 2).astype(int); ok = (i >= 0) & (j >= 0) & (i < 412) & (j < 928)
    kind = np.zeros(u.shape, int); kind[ok] = plan[j[ok], i[ok]]
    kind[(u < 4) | ((u > 134.6) & (u < 142)) | ((v > 179) & (v < 186.2)) | (v > 400.4) | (v < -.2 - .3205 * u) & (u < 138) | (v < -46)] = 0  # (the streets stay as they are)
    fine = COLOUR[kind]; fine = fine.reshape(j1 - j0, K, i1 - i0, K, 3); on = (kind > 0).reshape(j1 - j0, K, i1 - i0, K); share = on.mean((1, 3)); new = (fine * on[..., None]).sum((1, 3)) / np.maximum(on.sum((1, 3)), 1)[..., None]
    rnd = np.random.default_rng(24122026); new += rnd.normal(0, 3, new.shape[:2])[..., None]
    out = old * (1 - share[..., None]) + new * share[..., None]
    # the pale strip that's left outside: bright, with next to no colour in it
    hi, lo = out.max(-1), out.min(-1); uu, vv = u[K // 2::K, K // 2::K], v[K // 2::K, K // 2::K]; pale = np.clip((out.mean(-1) - 120) / 40, 0, 1) * np.clip((38 - (hi - lo)) / 14, 0, 1) * (1 - share) * ((uu < -3.4) & (uu > -40) & (vv > 0) | (uu > 142) & (uu < 230) & (vv < 400) | (uu >= -3.4) & (uu <= 142) & (vv < 400) & (vv > -60) & (hi - lo < 22))
    out = out * (1 - pale[..., None]) + (np.array(LAWN) * [1.04, 1.02, 1.12] + rnd.normal(0, 4, pale.shape)[..., None]) * pale[..., None]
    im[j0:j1, i0:i1] = np.clip(np.round(out), 0, 255).astype(np.uint8); f = os.path.join(TOWN3D, name); Image.fromarray(im).save(f, quality=85, method=6)
    print(name, os.path.getsize(os.path.join(sys.argv[1], name)), "->", os.path.getsize(f), "bytes, ?v=" + hashlib.sha256(open(f, "rb").read()).hexdigest()[:8])
