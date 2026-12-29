#!/usr/bin/env python3
"""Moorooka's footpaths, driveways, lawns and roads with straight edges: town3d/moorooka/surface, all 256 ground pictures.

    python3 tools/moorooka/straight_edges.py                 # says what it would change
    python3 tools/moorooka/straight_edges.py --write
    python3 tools/moorooka/straight_edges.py --only 8_7 8_8  # these ones only
    python3 tools/moorooka/straight_edges.py --to /tmp/new   # writes them somewhere else, to look at

The pictures' edges were worked out from a map of dots 20 cm apart, one kind to a dot. So an edge that isn't square to the map went along it in steps: a footpath's side had a wobble
of 10 cm or so every metre or two, all over town. Each edge is redrawn here as one line, smooth between its corners and never more than TOL from where it was, and the pictures' distances
measured from that. straight_edges.c does it and says how. What goes with it: slivers of bare earth thinner than a dot, which drew a brown thread between a road and a lawn, and specks.

An edge that's straight already hardly moves, so it can be run again after anything that changes the pictures. It's the last of those to run (town3d/README.md, "After any change to surface/").
"""
import ctypes
import hashlib
import io
import re
import sys
import tempfile
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
FOLDER = HERE.parents[1] / "town3d/moorooka/surface"
G, RES = 16, 1024          # blocks a side, and dots a side of a block
ROOM = 160                 # dots looked at round a block, so an edge comes out the same in the block next door
DOT = .2014                # metres
TOL = .13                  # metres an edge may move: half a dot, and a bit for the corners


def library():
    src = HERE / "straight_edges.c"
    out = Path(tempfile.gettempdir()) / f"straight_edges_{hashlib.sha256(src.read_bytes()).hexdigest()[:12]}.so"
    if not out.exists():
        subprocess.run(["gcc", "-O3", "-march=native", "-ffast-math", "-shared", "-fPIC", "-o", str(out), str(src), "-lm"], check=True)
    f = ctypes.CDLL(str(out)).straighten
    f.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_int, ctypes.c_float, ctypes.c_void_p]
    f.restype = ctypes.c_int
    return f


class Town:
    def __init__(self, folder=FOLDER):
        self.folder, self.all = Path(folder), np.zeros((G * RES, G * RES, 3), np.uint8)
        for r in range(G):
            for c in range(G):
                self.all[r * RES:(r + 1) * RES, c * RES:(c + 1) * RES] = np.array(Image.open(self.folder / f"{r}_{c}.webp").convert("RGB"))
        self.f = library()

    def window(self, r, c, room=ROOM):
        n = G * RES
        i0, i1, j0, j1 = max(0, r * RES - room), min(n, (r + 1) * RES + room), max(0, c * RES - room), min(n, (c + 1) * RES + room)
        v, stats = np.ascontiguousarray(self.all[i0:i1, j0:j1]).copy(), np.zeros(6)
        if self.f(v.ctypes.data, v.shape[0], v.shape[1], TOL / DOT, stats.ctypes.data):
            raise RuntimeError(f"{r}_{c}")
        return v, (i0, j0), stats

    def block(self, r, c):
        v, (i0, j0), stats = self.window(r, c)
        return v[r * RES - i0:(r + 1) * RES - i0, c * RES - j0:(c + 1) * RES - j0], stats


def pack(img):
    b = io.BytesIO()
    Image.fromarray(img).save(b, "WEBP", lossless=True, quality=100, method=4)
    return b.getvalue()


def main():
    a = sys.argv[1:]
    to = Path(a[a.index("--to") + 1]) if "--to" in a else FOLDER if "--write" in a else None
    only = [q for q in a[a.index("--only") + 1:] if re.fullmatch(r"\d+_\d+", q)] if "--only" in a else [f"{r}_{c}" for r in range(G) for c in range(G)]
    town, was, now, tot = Town(), 0, 0, np.zeros(6)
    if to:
        to.mkdir(parents=True, exist_ok=True)

    def one(k):
        r, c = map(int, k.split("_"))
        img, stats = town.block(r, c)
        old = (town.folder / f"{k}.webp").stat().st_size
        same = (img == town.all[r * RES:(r + 1) * RES, c * RES:(c + 1) * RES]).all()
        b = None if same else pack(img)
        return k, b, old, len(b) if b else old, stats
    with ThreadPoolExecutor(2) as pool:
        for k, b, old, new, stats in pool.map(one, only):
            was, now, tot = was + old, now + new, tot + stats
            if b and to:
                (to / f"{k}.webp").write_bytes(b)
    print(f"{len(only)} pictures: {was / 1e6:.1f} MB, now {now / 1e6:.1f}. {tot[0]:.0f} lines and {tot[1]:.0f} meetings; {tot[3]:.0f} dots changed kind, {tot[4]:.0f} of them slivers of earth, {tot[5]:.0f} specks (all counted with each picture's surrounds)")


if __name__ == "__main__":
    main()
