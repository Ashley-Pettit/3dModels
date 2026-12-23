#!/usr/bin/env python3
"""The model's own trees that stand inside the RACV resort's cabins and villas (town3d/inverloch-racv.mjs): writes their places into its TREES.

    python3 tools/inverloch/racv_trees.py

Run it again if a cabin or villa in there moves. Trees are packed in town.json and wider/town.json, six bytes each: x and z in quarter metres, how tall, what kind."""
import base64, json, re, struct, subprocess
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]; OUT = ROOT / "town3d/inverloch-racv.mjs"
rings = json.loads(subprocess.run(["node", "--input-type=module", "-e", f"import {{ PLACES, PLAY }} from {json.dumps(OUT.as_uri())}; console.log(JSON.stringify([...PLACES.map(p => p.ring), PLAY]))"], capture_output=True, text=True, check=True).stdout)
def near(r, x, z, d=1.6):
    s = [(b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) for a, b in zip(r, r[1:] + r[:1])]; l = [((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) ** .5 for a, b in zip(r, r[1:] + r[:1])]
    return all(v / k > -d for v, k in zip(s, l)) or all(v / k < d for v, k in zip(s, l))
found = []
for f in ("town3d/town.json", "town3d/wider/town.json"):
    raw = base64.b64decode(json.loads((ROOT / f).read_text(encoding="utf8"))["trees"])
    for i in range(0, len(raw) - 5, 6):
        x, z = (v / 4 for v in struct.unpack("<hh", raw[i:i + 4]))
        if any(near(r, x, z) for r in rings): found.append([x, z])
text = OUT.read_text(encoding="utf8"); new = re.sub(r"const TREES = \[.*?\];", "const TREES = " + json.dumps(found) + ";", text, count=1, flags=re.S)
OUT.write_text(new, encoding="utf8"); print(len(found), "trees")
