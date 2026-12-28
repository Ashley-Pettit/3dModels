"""What stands along Ipswich Road now it's where it is: the street trees and shrubs on its verges, the one light that came out in a driveway, and the one car that was parked where there's no room now.

  python3 things.py            # says what it would do
  python3 things.py --write    # and does it, in town3d/moorooka/town.json. Run it again after changing TREES, SHRUBS or LAMPS in real.py: it puts its own trees in afresh

Trees go on the end of the list, as the model gives each its looks by its place in it."""
import base64
import json
import sys

import numpy as np

import common as K
import design as D
import real as R

T = json.loads(K.TOWN.read_text(encoding="utf-8"))
packed = lambda k, n: np.frombuffer(base64.b64decode(T[k]), "<i2").reshape(-1, n).copy()
FIRST = 27020                                                  # how many trees there were before these
# x and z in quarter metres, then the kind (256 times: 1 round, 3 a poinciana, 6 a low bush) and the height in tenths. WIDTH: how wide the model draws each kind, for a metre of height
WIDTH = {1: .94, 3: 1.24}
trees = packed("trees", 3)
s, o, on = K.so(trees[:, :2] / 4)
mine = (np.arange(len(trees)) >= FIRST) & on & (abs(o) < 17)
add = [[*np.round(K.xz(s, o) * 4), (k := what[0] if what else 1) * 256 + np.clip(round(w / WIDTH[k] * 10), 30, 200)] for s, o, w, *what in R.TREES]
add += [[*np.round(K.xz(s, o) * 4), 6 * 256 + 12] for s, o in R.SHRUBS]
T["trees"] = base64.b64encode(np.vstack([trees[~mine], np.array(add, "<i2")]).astype("<i2").tobytes()).decode()

# the lights: the model stands them along each street by itself, and lampFix moves the ones that need it, by where they'd be to 10 cm. The old ones along here were for lights that aren't there now
fix = T["lampFix"]
keys = list(fix)
s, o, on = K.so([[float(v) / 10 for v in k.split(",")] for k in keys])
old = [k for k, a, b in zip(keys, o, on) if b and abs(a) < 17]
for k in old:
    del fix[k]
for k, at in R.LAMPS.items():
    fix[k] = [round(float(v), 2) for v in K.xz(*at)]

# the car at the north-west kerb at station 1063: along to where cars do park
cars = packed("cars", 4)
s, o, on = K.so(cars[:, :2] / 4)
line, wide = D.line_at(-1)
moved = np.flatnonzero(on & (o < 0) & (s > 1055) & (s < 1070) & (o > -10.5))
for i in moved:
    cars[i, :2] = np.round(K.xz(936, line(936) - wide(936) / 2 + 1.1) * 4)
T["cars"] = base64.b64encode(cars.tobytes()).decode()

print(f"{mine.sum()} of its trees and shrubs out and {len(add)} in; {len(old)} lights' places dropped, {len(R.LAMPS)} put in; {len(moved)} cars moved")
if "--write" in sys.argv:
    K.TOWN.write_text(json.dumps(T, separators=(",", ":")), encoding="utf-8")
