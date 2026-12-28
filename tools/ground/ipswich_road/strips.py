"""The photograph straightened along Ipswich Road, with what's written in real.py (and the model's own streets) drawn back over it, to read it and to check it.

  python3 strips.py <out.jpg> <from station> <to> [half width, 15] [pixels a metre, 16] [real] [streets]

Rows of 75 m, the city end to the right. Queensland's photograph is fetched a piece at a time and kept in $MOO_WORK (see ../lidar/lidar_common.py). None of it goes in the repo."""
import json
import sys

import cv2
import numpy as np

import common as K
import real as R
sys.path.insert(0, str(K.ROOT / "tools/ground/lidar"))
import lidar_common as L


def frame(s0, s1, half, px):
    o = -half + (np.arange(int(2 * half * px)) + .5) / px
    X, Z = np.zeros((2, len(o), int((s1 - s0) * px)))
    for c in range(X.shape[1]):
        p, u = K.at(s0 + (c + .5) / px)
        X[:, c], Z[:, c] = p[0] - u[1] * o, p[1] + u[0] * o
    return X, Z


def photo(s0, s1, half, px):
    X, Z = frame(s0, s1, half, px)
    x0, z0, x1, z1 = np.floor(X.min() - 2), np.floor(Z.min() - 2), np.ceil(X.max() + 2), np.ceil(Z.max() + 2)
    im = L.aerial(float(x0), float(z0), float(x1), float(z1), .1)[..., ::-1]
    q = cv2.remap(im, ((X - x0) * 10 - .5).astype(np.float32), ((Z - z0) * 10 - .5).astype(np.float32), cv2.INTER_CUBIC).astype(np.float32)
    lo, hi = np.percentile(q, 1), np.percentile(q, 99.5)
    return np.clip((q - lo) / (hi - lo) * 255, 0, 255).astype(np.uint8)


def row(s0, s1, half, px, real, streets):
    q = photo(s0, s1, half, px)
    P = lambda T: np.round([((s - s0) * px * 16, (o + half) * px * 16) for s, o in T]).astype(np.int32)
    line = lambda T, col, w=1, shut=False: cv2.polylines(q, [P(T)], shut, col, w, cv2.LINE_AA, 4)
    if real:
        for T in (R.NK, R.SK):
            line(T, (60, 60, 255))
        for T in (R.ND, R.SD):
            line(T, (0, 255, 255))
        for I in R.ISLANDS:
            line([(s, a) for s, a, _ in I] + [(s, b) for s, _, b in I][::-1], (255, 160, 0), 1, True)
        for _, T in R.LINES:
            line(T, (255, 80, 255))
        for s, o, d, side in R.ARROWS:
            line([(s - 2.5 * d, o), (s + 2.5 * d, o), (s + 1.5 * d, o + side * .9)], (80, 255, 80))
        for _, a, b, deep, tuck in R.MOUTHS:
            line([a, b, (b[0] - tuck, b[1] + deep), (a[0] + tuck, a[1] + deep)], (0, 200, 255), 1, True)
        for _, a, b in R.NORTH:
            line([a, b], (0, 200, 255))
        for a, b in R.DRIVES:
            line([(a, 6), (b, 6), (b, 13), (a, 13)], (255, 255, 0), 1, True)
        for s, o, w, *_ in R.TREES:
            cv2.circle(q, tuple(int(v) for v in P([(s, o)])[0]), int(w / 2 * px * 16), (120, 255, 120), 1, cv2.LINE_AA, 4)
        for s, o in R.SHRUBS:
            cv2.circle(q, tuple(int(v) for v in P([(s, o)])[0]), int(.7 * px * 16), (120, 255, 120), 1, cv2.LINE_AA, 4)
    if streets:
        T = json.loads(K.TOWN.read_text(encoding="utf-8"))
        for r in T["roads"]:
            if r[0] > 3 or len(r[5]) < 4:
                continue
            p = np.array(r[5], float).reshape(-1, 2) / 10
            s, o, on = K.so(p)
            if not (on & (abs(o) < half + 30) & (s > s0 - 90) & (s < s1 + 90)).any():
                continue
            d = L.dense(p, 1)
            for k, col in ((0, (0, 255, 255)), (r[3] / 20, (60, 60, 255)), (-r[3] / 20, (60, 60, 255))):
                s, o, on = K.so(L.offset_line(d, k))
                run = []
                for a, b, ok in zip(s, o, on):
                    if ok:
                        run.append((a, b))
                if len(run) > 1:
                    line(run, col)
    G = (0, 255, 0)
    for o in range(-int(half) // 2 * 2, int(half) + 1, 2):
        cv2.putText(q, str(o), (2, int((o + half) * px) + 4), cv2.FONT_HERSHEY_SIMPLEX, .38, G, 1, cv2.LINE_AA)
    for s in range(int(np.ceil(s0 / 10)) * 10, int(s1) + 1, 10):
        x = int((s - s0) * px)
        cv2.line(q, (x, 0), (x, 12), G, 1)
        cv2.putText(q, str(s), (x + 3, 14), cv2.FONT_HERSHEY_SIMPLEX, .42, G, 1, cv2.LINE_AA)
    return q


if __name__ == "__main__":
    a = [v for v in sys.argv[1:] if v not in ("real", "streets")]
    s0, s1 = max(K.S[0], float(a[1])), min(K.S[-1], float(a[2]))
    half, px = float(a[3]) if len(a) > 3 else 15., float(a[4]) if len(a) > 4 else 16.
    rows = [row(s, min(s + 75, s1), half, px, "real" in sys.argv, "streets" in sys.argv) for s in np.arange(s0, s1 - 1, 75)]
    w = max(r.shape[1] for r in rows)
    cv2.imwrite(a[0], np.vstack([np.pad(r, ((0, 6), (0, w - r.shape[1]), (0, 0))) for r in rows]), [cv2.IMWRITE_JPEG_QUALITY, 90])
