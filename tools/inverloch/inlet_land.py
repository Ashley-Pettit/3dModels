"""The land in front of The Inlet, 3 to 5 The Esplanade (town3d/height.png), for town3d/inverloch-the-inlet.mjs, which holds where everything is.

    pip install numpy pillow zopfli
    python3 tools/inverloch/inlet_land.py

The land's heights are 10 m apart here, so the bank behind the pub came down through its porch and its patio to the street: a fall of nearly two metres (as the
model draws it, half as high again) from the porch to the road, where Street View of October 2025 has half a metre, and a ridge under the right wing. These six are
set so that the porch, the patio, the parking bays and the foot of the right wing lie where they do in the street, and the drive goes up evenly to the car park behind.
Running it again changes nothing.
"""
import hashlib, io, os, re

import numpy as np
import zopfli.png
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", ".."); F = os.path.join(ROOT, "town3d", "height.png")
OFFSET, SCALE, TALL = 20, 500, 1.5                        # height.png: metres = (red * 256 + green) / 500 - 20; the model draws them half as high again
# row, column: how high the model draws it (x 5, 15 and 25; z -284.3, -274.3 and -264.3)
SPOTS = {(316, 400): 11.6, (317, 400): 9.95, (317, 401): 9.95, (317, 402): 10.2, (318, 401): 9.6, (318, 402): 9.45}


def main():
    png = np.asarray(Image.open(F).convert("RGB")).copy(); moved = 0
    for (j, i), y in SPOTS.items():
        v = round((y / TALL + OFFSET) * SCALE); moved += (int(png[j, i, 0]) << 8 | int(png[j, i, 1])) != v; png[j, i, 0], png[j, i, 1] = v >> 8, v & 255
    if moved: packed = io.BytesIO(); Image.fromarray(png).save(packed, "PNG", optimize=True); open(F, "wb").write(zopfli.png.optimize(packed.getvalue()))
    v = hashlib.sha256(open(F, "rb").read()).hexdigest()[:8]; A = os.path.join(ROOT, "app.html"); s = open(A, encoding="utf8", newline="").read(); s, n = re.subn(r'(inv: \{.*?"height\.png\?v=)[0-9a-f]{8}', rf"\g<1>{v}", s); open(A, "w", encoding="utf8", newline="").write(s)
    print(f"{moved} heights moved; height.png?v={v}, {n} place(s) in app.html")


if __name__ == "__main__": main()
