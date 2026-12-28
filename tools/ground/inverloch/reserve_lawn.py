"""Whole lawn round the Bunurong Environment Centre, across the reserve down to the shared path, and round the big roundabout on Bayview Avenue (Ash, 23 December 2026, with a picture from above: "Fix grass
around here. Invy env centre").

The ground there was left to the ground picture (the designed bit, lowest of red, is 0), and the grass bit (lowest of green) let the shader draw lawn on it only
where that picture is green and its cell is allowed: so there was a square of drawn lawn over the Glade with its edges showing, the picture's olive and brown
round it, a dark smudge by the Centre's wall and pale fuzz at the bus stop. Inside these outlines it's now all designed lawn. The outlines run along the middle
of the streets and the paths, which are laid over the ground, so there's no edge to see, and stop at the shared path and the track: past those is the foreshore, which
stays as the picture has it (Ash, 10 December 2026: "you to not draw grass near the ocean or sand at all"; "Glade paint grass").

Round the roundabout ("Fix lines, I don't like the gravel look, use grass or road as appropriate", the same day) it was pale fuzz: lawn now, and concrete with a
straight edge on the corner with the canopy.

    python3 tools/ground/inverloch/reserve_lawn.py            (writes the blocks, and their new ?v= in app.html)

Running it again changes nothing.
"""
import hashlib, json, re
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
R = Path(__file__).resolve().parents[3]; SURF = R / 'town3d/inverloch-surface'; index = json.loads((SURF / 'index.json').read_text()); BS, RES = index['block'], index['res']
LAWNS = {
    # the shared path from its link to the street in the west, up to the Glade; the path down to the track; the track to the wharf's car park; then back along the streets
    'reserve': [(-260, -12), (-238, -42), (-221, -53), (-183, -95), (-178, -102), (-160, -118), (-154, -120), (-142, -121), (-134, -127), (-121, -134), (-105, -148), (-57.2, -180), (-48.4, -183.7), (-47.2, -181.7), (-45.9, -178.6), (-43.4, -177.1), (-42.1, -176.2), (-33.1, -162.1),
                (-25, -158), (-19, -152), (-15, -144), (-17, -127), (-9, -122), (33, -124), (60, -128), (96, -127), (100, -127), (108, -129), (116, -137), (123, -142), (140, -138),
                (132, -154), (137, -164), (150, -168), (148, -190), (138, -201), (122, -199), (114, -199), (96, -203), (81, -210), (63, -220), (-46, -291), (-59, -300), (-66, -305),
                (-76, -296), (-82, -290), (-100, -268), (-133, -222), (-240, -73), (-260, -46), (-264, -39), (-270, -30), (-274, -22), (-277, -12)],
    # over the road: the yard with the black fence (2 Hopetoun Street, which had a picture of its own laid on it, gone from app.html) and the verge to the Inlet;
    # and the garden behind the shops on A'Beckett Street, with the gap between the last two
    'yard': [(-42, -319), (-45, -300), (-46, -291), (12, -253), (12, -290), (0, -319)],
    'behind the shops': [(-172, -326), (-104, -326), (-104, -254), (-172, -254)],
}
c, r = (-8, -608), 80; LAWNS['roundabout'] = [(c[0] + r * np.cos(a), c[1] + r * np.sin(a)) for a in np.arange(0, 2 * np.pi, .1)]
# that corner's concrete: the BP's forecourt out to both streets, as town3d/inverloch-bp.mjs lays it (24 December 2026, from Rod's photos). WAS: what it was the day before, up to the footpath
YARD = [(-61.2, -612.7), (-45.6, -611.2), (-45.5, -608.4), (-44.4, -607.5), (-41.6, -604.9), (-38, -604.6), (-36.8, -602), (-31.4, -595), (-28.2, -592.1), (-21.6, -591.4), (-16.7, -590.9), (-17.2, -580.8), (-20.9, -581.3), (-25.4, -585.4), (-27.2, -585.2),
        (-30.3, -585.2), (-33.1, -583.9), (-36.5, -584.2), (-51.6, -586.6), (-59, -584.7), (-71.5, -586.4), (-67.9, -611.5), (-61.2, -610.6)]
WAS = [(-58.7, -611.3), (-39.2, -608.8), (-36.5, -602.8), (-30.5, -596.8), (-26.8, -592.3), (-26.6, -585.5), (-32, -582.2), (-57.5, -582.2), (-62, -589.2)]
# the corner of the Glade's square past the path down to the track: back to the picture, like the rest of the foreshore round it
CLEAR = [(-66, -174.2), (-57.2, -180), (-48.4, -183.7), (-47.2, -181.7), (-45.9, -178.6), (-43.4, -177.1), (-42.1, -176.2), (-33.1, -162.1), (-25, -158), (-19, -152), (-15, -149), (-66, -149)]

# (the yacht club's sand and scrub, which tools/inverloch/yacht_club.py took out of the lawn afterwards: left as they are)
PLAN = json.loads(re.search(r"export const PLAN = (\{.*?\});\n", (R / 'town3d/inverloch-yacht-club.mjs').read_text(encoding='utf8'), re.S)[1])


def away(p, r, c):  # how far inside an outline each pixel's middle is (m; outside, less than 0), from its sides themselves, so a slanting edge has no steps
    X, Z = np.meshgrid(c * BS + (np.arange(RES) + .5) * BS / RES, r * BS + (np.arange(RES) + .5) * BS / RES); d = np.full(X.shape, 1e9); inside = np.zeros(X.shape, bool)
    for (ax, az), (bx, bz) in zip(p, p[1:] + p[:1]):
        t = np.clip(((X - ax) * (bx - ax) + (Z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1); d = np.minimum(d, np.hypot(X - ax - t * (bx - ax), Z - az - t * (bz - az)))
        inside ^= ((az > Z) != (bz > Z)) & (X < (bx - ax) * (Z - az) / ((bz - az) or 1e-9) + ax)
    return np.where(inside, d, -d)


def concrete(a, w, sd):  # (concrete and the lawn round it: how far each is from the edge between them, so it's drawn sharp)
    up = np.clip(128 + 80 * sd, 0, 255).astype(np.uint8); dn = np.clip(128 - 80 * sd, 0, 255).astype(np.uint8); e = w & (sd > -2); a[e, 0] = dn[e] | 1; a[e, 1] = 1; a[e, 2] = up[e] & 0xFE


changed = 0
# the corner with the BP: what this laid there before is laid again to the new outline (by the streets too, where green says how near the asphalt is)
for name in index['tiles']:
    r, c = map(int, name.split('_')); near = [q for q in WAS + YARD if 0 < q[0] - c * BS < BS and 0 < q[1] - r * BS < BS]
    if not near:
        continue
    f = SURF / f'{name}.webp'; a = np.array(Image.open(f).convert('RGB')); sd = away(YARD, r, c); old = away(WAS, r, c); by = ((a[..., 0] & 1) == 1) & (np.maximum(sd, old) > -2); w = by & (a[..., 1] == 1); t = a.copy(); t[w] = (255, 1, 0); concrete(t, w, sd)
    up, was = (np.clip(128 + 80 * d, 0, 255).astype(int) & 0xFE for d in (sd, old)); g = a[..., 1].astype(int); e = by & (g > 1) & (np.abs(a[..., 2].astype(int) - was) < 4); t[e, 2] = up[e]; t[e, 0] = np.minimum(np.minimum(256 - g, 255), np.clip(128 - 80 * sd, 0, 255).astype(int))[e] | 1; n = int((t != a).any(-1).sum())
    if n:
        Image.fromarray(t, 'RGB').save(f, lossless=True, method=6); changed += n; print(name, f'{n * (BS / RES) ** 2:.0f} m2 of the corner laid again')
for name in index['tiles']:
    r, c = map(int, name.split('_')); m = Image.new('L', (RES, RES)); d = ImageDraw.Draw(m); hit = False
    for k, p in [*LAWNS.items(), ('', CLEAR), ('yard paving', YARD)]:
        q = [((x - c * BS) / BS * RES, (z - r * BS) / BS * RES) for x, z in p]
        if max(a for a, _ in q) > 0 and min(a for a, _ in q) < RES and max(b for _, b in q) > 0 and min(b for _, b in q) < RES:
            d.polygon(q, fill=3 if p is YARD else 1 if k else 2); hit = True
    if not hit:
        continue
    for p in PLAN['sand'] + PLAN['scrub']:
        q = [((x - c * BS) / BS * RES, (z - r * BS) / BS * RES) for x, z in p]; d.polygon(q, fill=0); d.line(q + q[:1], fill=0, width=9)
    f = SURF / f'{name}.webp'; a = np.array(Image.open(f).convert('RGB')); w = ((np.asarray(m) == 1) | (np.asarray(m) == 3)) & ((a[..., 0] & 1) == 0)  # (only what was left to the picture: the lots' own drives and paving stay)
    off = (np.asarray(m) == 2) & ((a[..., 0] & 1) == 0) & ((a[..., 1] & 1) == 1)
    back = (np.asarray(m) == 2) & (a == (255, 1, 0)).all(-1)  # (lawn this laid when the path ran further in: it moved on 23 December 2026, to where the Lions' drone photo has it)
    if not (w.any() or off.any() or back.any()):
        continue
    a[back] = 0
    a[off, 1] &= 0xFE
    a[w] = (255, 1, 0); y = np.asarray(m) == 3
    if (y & w).any():
        concrete(a, w, away(YARD, r, c))
    Image.fromarray(a, 'RGB').save(f, lossless=True, method=6); changed += int(w.sum() + off.sum() + back.sum()); print(name, f'{w.sum() * (BS / RES) ** 2:.0f} m2 of lawn, {back.sum() * (BS / RES) ** 2:.0f} m2 back to the picture')
if changed:
    # (the list's version is its own text's; the blocks go by it, so a note of what changed goes in the list)
    index['made'] = hashlib.sha256(b''.join((SURF / f'{n}.webp').read_bytes() for n in index['tiles'])).hexdigest()[:12]; t = json.dumps(index, separators=(',', ':')); (SURF / 'index.json').write_text(t)
    A = R / 'app.html'; s = A.read_text(encoding='utf8'); s, n = re.subn(r'inverloch-surface/index\.json\?v=[0-9a-f]+', 'inverloch-surface/index.json?v=' + hashlib.sha256(t.encode()).hexdigest()[:8], s); assert n == 1
    A.write_text(s, encoding='utf8')
print(f'{changed * (BS / RES) ** 2 / 1e4:.2f} ha changed')
