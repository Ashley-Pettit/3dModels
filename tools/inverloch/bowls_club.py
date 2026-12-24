"""The land under Inverloch's bowls club (town3d/height.png), for town3d/inverloch-bowls.mjs, which holds where everything is.

    pip install numpy pillow opencv-python-headless scipy zopfli
    python3 tools/inverloch/bowls_club.py

The ground's heights are 10 m apart, so the two greens' flat ground ran up a metre and a half at their edges, over the paths, the shelters and the front of the
club, and the east green lay lower than the west. In Rod's photos of 24 December 2026 it's all one level, up to the fences. The heights round it are set to what
lies flat under all of that (they were worked out by least squares: the greens never above 4.24 m, the paths never above 4.55, the footpath outside nearly level
across, everything else moved as little as that allows). Running it again changes nothing.
"""
import hashlib, io, os, re

import numpy as np
import zopfli.png
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", ".."); F = os.path.join(ROOT, "town3d", "height.png")
OFFSET, SCALE = 20, 500                                   # height.png: metres = (red * 256 + green) / 500 - 20 (the model draws them half as high again)
# row: [first column, metres above sea level from there on, None where it stays as it is]
ROWS = {
    323: (424, [3.54]),
    324: (421, [3.63, 3.68, 3.15, 2.93, 3.1]),
    325: (418, [4.14, 3.59, 3.12, 2.89, 2.74, 2.67, 2.65, 3.12]),
    326: (416, [3.25, 2.99, 2.81, 2.69, 2.64, 2.64, 2.74, 2.77, 2.74, 2.81]),
    327: (416, [2.77, 2.63, 2.72, 2.77, 2.76, 2.77, 2.74, 2.74, 2.74, 2.75]),
    328: (416, [3.26, 2.68, 2.77, 2.76, 2.76, 2.76, 2.74, 2.75, 2.75, 2.75, 2.92]),
    329: (416, [3.55, 2.77, 2.76, 2.75, 2.73, 2.76, 2.76, 2.71, 2.73, 3.01]),
    330: (417, [2.85, 2.65, None, 2.8]),
    331: (417, [3.21, 2.99])}


def main():
    png = np.asarray(Image.open(F).convert("RGB")).copy(); moved = 0
    for j, (i0, hs) in ROWS.items():
        for i, h in enumerate(hs, i0):
            if h is None: continue
            v = round((h + OFFSET) * SCALE); moved += (int(png[j, i, 0]) << 8 | int(png[j, i, 1])) != v; png[j, i, 0], png[j, i, 1] = v >> 8, v & 255
    if moved: packed = io.BytesIO(); Image.fromarray(png).save(packed, "PNG", optimize=True); open(F, "wb").write(zopfli.png.optimize(packed.getvalue()))
    v = hashlib.sha256(open(F, "rb").read()).hexdigest()[:8]; A = os.path.join(ROOT, "app.html"); s = open(A, encoding="utf8", newline="").read(); s, n = re.subn(r'("height\.png\?v=)[0-9a-f]{8}', rf"\g<1>{v}", s); open(A, "w", encoding="utf8", newline="").write(s)
    print(f"{moved} heights moved; height.png?v={v}, {n} place(s) in app.html")


if __name__ == "__main__": main()
