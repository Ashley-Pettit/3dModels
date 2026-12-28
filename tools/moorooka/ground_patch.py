"""Moorooka's ground pictures (town3d/moorooka/surface), a window at a time: for the scripts that take something out of them or put something in (scraps.py, one_drive.py).

Each pixel says how far it is inside lawn, asphalt and concrete (128 + 80 a metre; none over 128 is bare earth), and the game reads between the pixels. So a window is looked at here
4 x 4 finer than the pictures, read the way the game reads them: an edge that isn't touched keeps its place. A script changes what kind each dot is, and done() works the distances out
again round what changed, to 5 cm, and nowhere else.
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt

import driveways as D

LAWN, ASPH, CONC, EARTH = 0, 1, 2, 3
S = 4                                             # dots a side in a pixel
M = (D.PX + D.PZ) / 2                             # metres a pixel
DOT = M / S
SEEN = 1.75                                       # how far from a change its distances can differ (the pictures stop at 1.6 m)
START = np.array([-D.SX / 2, -D.SZ / 2])
FULL = D.G * D.RES


class Ground:
    """the 256 blocks as one picture, read as they're needed; only the ones that change are saved"""

    def __init__(self, folder=None):
        self.folder, self.blocks, self.new = Path(folder or D.TOWN / "surface"), {}, set()

    def block(self, r, c):
        if (r, c) not in self.blocks:
            while len(self.blocks) > 60:
                k = next((k for k in self.blocks if k not in self.new), None)
                if k is None:
                    break
                del self.blocks[k]
            self.blocks[r, c] = np.array(Image.open(self.folder / f"{r}_{c}.webp").convert("RGB"))
        return self.blocks[r, c]

    def parts(self, i0, i1, j0, j1):
        """the blocks a window is on: (block, where in it, where in the window)"""
        R = D.RES
        for r in range(max(0, i0 // R), min(D.G - 1, (i1 - 1) // R) + 1):
            for c in range(max(0, j0 // R), min(D.G - 1, (j1 - 1) // R) + 1):
                a, b, e, f = max(i0, r * R), min(i1, r * R + R), max(j0, c * R), min(j1, c * R + R)
                yield (r, c), (slice(a - r * R, b - r * R), slice(e - c * R, f - c * R)), (slice(a - i0, b - i0), slice(e - j0, f - j0))

    def read(self, i0, i1, j0, j1):
        out = np.zeros((i1 - i0, j1 - j0, 3), np.uint8)
        for k, there, here in self.parts(i0, i1, j0, j1):
            out[here] = self.block(*k)[there]
        return out

    def write(self, i0, j0, img):
        for k, there, here in self.parts(i0, i0 + img.shape[0], j0, j0 + img.shape[1]):
            b = self.block(*k)
            if (b[there] != img[here]).any():
                b[there] = img[here]
                self.new.add(k)

    def save(self):
        """how many blocks, and their bytes before and after"""
        was = now = 0
        for k in sorted(self.new):
            f = self.folder / f"{k[0]}_{k[1]}.webp"
            was += f.stat().st_size
            Image.fromarray(self.blocks[k]).save(f, lossless=True, quality=100, method=4)
            now += f.stat().st_size
        n = len(self.new)
        self.new = set()
        return n, was, now


def kinds(f):
    return np.where(f.max(-1) > 0, f.argmax(-1), EARTH).astype(np.uint8)


def far(m, dot=DOT):
    """how far each dot is from the nearest one that's set, in metres"""
    return cv2.distanceTransform((~m).astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE) * dot if m.any() else np.full(m.shape, 99., np.float32)


def opened(m, r):
    """a mask without what's narrower than 2 r metres"""
    core = far(~m) > r
    return m & (far(core) < r + DOT) if core.any() else np.zeros_like(m)


def grown(m, within):
    """a mask with every part of `within` that touches it"""
    n, lab = cv2.connectedComponents((m | within).astype(np.uint8), connectivity=8)
    on = np.zeros(n, bool)
    on[np.unique(lab[m])] = True
    on[0] = False
    return on[lab]


class Window:
    """the ground from (x0, z0) to (x1, z1), in metres, and 4 m round it. K: what kind each dot is, to be changed; X and Z: where the dots are"""

    def __init__(self, ground, x0, z0, x1, z1, room=4.):
        self.g = ground
        j0, i0 = np.floor((np.array([x0, z0]) - room - START) / [D.PX, D.PZ]).astype(int)
        j1, i1 = np.ceil((np.array([x1, z1]) + room - START) / [D.PX, D.PZ]).astype(int)
        self.i0, self.i1, self.j0, self.j1 = max(0, i0), min(FULL, i1), max(0, j0), min(FULL, j1)
        self.img = ground.read(self.i0, self.i1, self.j0, self.j1)
        f = (self.img.astype(np.float32) - 128) / 80
        self.K = kinds(cv2.resize(f, None, fx=S, fy=S, interpolation=cv2.INTER_LINEAR))
        self.was = self.K.copy()
        h, w = self.K.shape
        self.x, self.z = START[0] + (self.j0 + (np.arange(w) + .5) / S) * D.PX, START[1] + (self.i0 + (np.arange(h) + .5) / S) * D.PZ

    def px(self, p):
        """places in metres as (column, row), in dots"""
        return (np.asarray(p, float) - START - [self.j0 * D.PX, self.i0 * D.PZ]) / [D.PX, D.PZ] * S - .5

    def dot(self, x, z):
        c, r = np.round(self.px([x, z])).astype(int)
        return int(np.clip(r, 0, self.K.shape[0] - 1)), int(np.clip(c, 0, self.K.shape[1] - 1))

    def ring(self, P):
        """the dots inside an outline"""
        m = np.zeros(self.K.shape, np.uint8)
        cv2.fillPoly(m, [np.round(self.px(P) * 16).astype(np.int32)], 1, shift=4)
        return m > 0

    def line(self, A, B):
        """straight lines from each A to its B, a dot wide"""
        m = np.zeros(self.K.shape, np.uint8)
        for a, b in zip(np.round(self.px(A)).astype(int), np.round(self.px(B)).astype(int)):
            cv2.line(m, tuple(int(v) for v in a), tuple(int(v) for v in b), 1, 1, 8)
        return m > 0

    def bit(self, m, x, z, near=.35):
        """the piece of a mask that a place is in, or the nearest one within `near` metres"""
        n, lab = cv2.connectedComponents(m.astype(np.uint8), connectivity=4)
        r, c = self.dot(x, z)
        if not lab[r, c]:
            k = int(near / DOT) + 1
            r0, c0 = max(0, r - k), max(0, c - k)
            ys, xs = np.nonzero(lab[r0:r + k + 1, c0:c + k + 1])
            if not len(ys):
                return np.zeros_like(m)
            i = np.argmin((ys + r0 - r) ** 2 + (xs + c0 - c) ** 2)
            r, c = ys[i] + r0, xs[i] + c0
        return lab == lab[r, c]

    def seam(self, m, wide=.25, reach=.5, wall=None):
        """a mask with the bare earth along its edge: what's narrower than 2 `wide` metres and within `reach` of it, and not across `wall`"""
        e = self.K == EARTH
        e &= ~opened(e, wide) & (far(m) < reach)
        return grown(m, e if wall is None else e & ~wall)

    def fill(self, gone, among, limit=()):
        """each dot of `gone` as the nearest kind there is round it, of the ones in `among` (of the bare earth, only garden beds); one in `limit` (kind, metres) only that near"""
        keep = [(k, (opened(self.K == k, .25) if k == EARTH else self.K == k) & ~gone) for k in among]
        d = np.stack([far(m) for _, m in keep])
        for k, most in limit:
            i = [a for a, _ in keep].index(k)
            d[i][d[i] > most] = 98
        self.K[gone] = np.array([k for k, _ in keep], np.uint8)[d.argmin(0)][gone]

    def done(self):
        """the distances worked out again round what changed, and into the pictures: how many square metres changed"""
        new = self.K != self.was
        if not new.any():
            return 0.
        h, w = self.img.shape[:2]
        mid = lambda a: (a[S // 2 - 1::S, S // 2 - 1::S][:h, :w] + a[S // 2::S, S // 2::S][:h, :w] + a[S // 2 - 1::S, S // 2::S][:h, :w] + a[S // 2::S, S // 2 - 1::S][:h, :w]) / 4
        near = mid(far(new)) < SEEN
        out = self.img.copy()
        for c in (LAWN, ASPH, CONC):
            m = self.K == c
            d = mid(np.where(m, far(~m) - DOT / 2, DOT / 2 - far(m)))
            v = np.clip(np.round(128 + 80 * d), 0, 255).astype(np.int16)
            old = self.img[..., c].astype(np.int16)
            put = near & ((abs(v - old) > 3) | ((v > 128) != (old > 128)))
            out[..., c][put] = v[put].astype(np.uint8)
        # (an edge right through the middle of a pixel is 128 on both sides of it, which reads as bare earth: it's a hair on the side of what's there)
        k = self.K[S // 2::S, S // 2::S][:h, :w]
        for c in (LAWN, ASPH, CONC):
            out[..., c][near & (k == c) & (out.max(-1) <= 128)] = 129
        self.g.write(self.i0, self.j0, out)
        self.img, self.was = out, self.K.copy()
        return float(new.sum() * D.PX * D.PZ / S / S)
