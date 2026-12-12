"""Moorooka: buildings drawn twice, and yard things inside buildings.
  python3 tidy_overlaps.py <repo> [--write]

Found by a sweep of town.json and yards.bin (12 December 2026).
- Eight small sheds are in the State's outlines twice, one after the other: the same outline and heights, one with its roof's colour
  and one plain grey. The two roofs fought over the same spot (a flicker as the camera moves). The grey copy is kept in its place in
  the list (a building's place sets its random colours, so taking one out would recolour every building after it) but drawn 10 cm
  smaller and 30 cm lower, inside the other, where it can't be seen.
- Yard things that the yard maker put inside a building, 0.5 m or more in from its walls (shrubs, garden fences, a bin): taken out.
  (Their looks are seeded by where they stand, not their place in yards.bin, so nothing else changes.)"""
import base64, json, sys
import numpy as np, cv2
REPO = sys.argv[1]; WRITE = '--write' in sys.argv
TOWN = f'{REPO}/town3d/moorooka/town.json'; YARDS = f'{REPO}/town3d/moorooka/yards.bin'
T = json.load(open(TOWN))
bb = np.frombuffer(base64.b64decode(T['buildings']), np.int16).astype(np.int64).copy()
recs = []; i = 0
while i < len(bb):
    k = int(bb[i]); recs.append((i, k)); i += 7 + 2 * k
GREY = [170, 170, 170]; twins = 0
for (i, k), (j, l) in zip(recs, recs[1:]):
    if k != l or not np.array_equal(bb[i + 7:i + 7 + 2 * k], bb[j + 7:j + 7 + 2 * l]) or not np.array_equal(bb[i + 1:i + 3], bb[j + 1:j + 3]): continue
    for s, o in ((i, j), (j, i)):
        if bb[s + 3:s + 6].tolist() == GREY and bb[o + 3:o + 6].tolist() != GREY: break
    else: continue
    P = bb[s + 7:s + 7 + 2 * k].reshape(-1, 2).astype(float); c = P.mean(0)
    d = np.linalg.norm(P - c, axis=1, keepdims=True); P = c + (P - c) * np.maximum(0, d - 1.0) / np.maximum(d, 1e-6)   # 10 cm (1 dm) in
    bb[s + 7:s + 7 + 2 * k] = np.round(P).astype(np.int64).ravel(); bb[s + 1] -= 3; bb[s + 2] -= 3; twins += 1
    print('twin hidden at', (c / 10).round(1).tolist())
# yard things inside buildings
H = 1650; MPP = 0.25; N = int(2 * H / MPP)
def px(P): return np.round((np.asarray(P) + H) / MPP).astype(np.int32)
m = np.zeros((N, N), np.uint8)
for i, k in recs:
    if k >= 3: cv2.fillPoly(m, [px(bb[i + 7:i + 7 + 2 * k].reshape(-1, 2) / 10)], 1)
m = cv2.erode(m, np.ones((5, 5), np.uint8))
Y = np.fromfile(YARDS, np.int16).reshape(-1, 6)
q = px(Y[:, 1:3] / 10); ok = (q >= 0).all(1) & (q < N).all(1)
ins = np.zeros(len(Y), bool); ins[ok] = m[q[ok, 1], q[ok, 0]] > 0
from collections import Counter
KIND = {1: 'pool', 2: 'round pool', 3: 'clothes line', 4: 'shed', 5: 'trampoline', 6: 'tank', 7: 'barbecue', 8: 'outdoor setting', 9: 'swings',
        10: 'bins', 11: 'letterbox', 12: 'shrubs', 13: 'garden fence', 14: 'cubby', 17: 'dog'}
print(twins, 'twins hidden; yard things inside buildings:', dict(Counter(KIND.get(int(k), int(k)) for k in Y[ins, 0])))
if WRITE:
    T['buildings'] = base64.b64encode(bb.astype(np.int16).tobytes()).decode()
    open(TOWN, 'w', encoding='utf-8').write(json.dumps(T, separators=(',', ':')))
    Y[~ins].astype(np.int16).tofile(YARDS); print('written')
