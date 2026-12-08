"""Shared by the roof scripts: where Logan's buildings are, and the model's metres from latitude and longitude.

WORK (default /tmp/logan-roofs, or $LOGAN_ROOFS) holds the aerial tiles and the readings; nothing there goes in the repo.
"""
import os, json, struct, numpy as np
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
LOGAN = ROOT / 'town3d' / 'logan'
WORK = Path(os.environ.get('LOGAN_ROOFS', '/tmp/logan-roofs'))
M = json.load(open(LOGAN / 'map.json'))['meta']
SX, SZ = M['size']; LON0, LAT0 = M['origin']; KX, KZ = M['metresPerDegree']


def load():
    """buildings.bin's boxes: count, x, z (metres), width, depth, angle (radians), the bytes, and where the boxes end."""
    raw = open(LOGAN / 'buildings.bin', 'rb').read()
    magic, n = struct.unpack_from('<II', raw, 0); assert magic == 826427212
    o = 8; x = np.frombuffer(raw, '<u2', n, o).astype(float); o += 2 * n
    z = np.frombuffer(raw, '<u2', n, o).astype(float); o += 2 * n
    rest = np.frombuffer(raw, 'u1', 5 * n, o).reshape(5, n)
    X = (x / 65535 - .5) * SX; Z = (z / 65535 - .5) * SZ
    return n, X, Z, rest[0] / 2, rest[1] / 2, rest[2] / 256 * np.pi, raw, o + 5 * n


def ll2xz(lat, lon): return (lon - LON0) * KX, -(lat - LAT0) * KZ
def xz2ll(x, z): return LAT0 - z / KZ, LON0 + x / KX
