"""Write Explore Inverloch's fire hydrants (town3d/inverloch/hydrants.json) from the Services layer's own hydrant points.

Ash, 11 December 2026: "Can you add fire hydrants to Inverloch". The points are the ones tools/services/inverloch.py already puts in
town3d/inverloch/services/w/*.json ("wh": x, z, use, dia per hydrant, in the tile's tenths of a metre): South Gippsland Water's
hydrants as the CFA's hydrant map serves them (positions are Vicmap's). This keeps just their places, in the town's metres, to 0.1 m,
so Explore can stand a marker at each without fetching the water mains as well. Run it again after tools/services/inverloch.py.

  python3 tools/services/hydrants.py [--check]
"""
import glob, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
SRC = os.path.join(ROOT, "town3d", "inverloch", "services")
OUT = os.path.join(ROOT, "town3d", "inverloch", "hydrants.json")


def points():
    idx = json.load(open(os.path.join(SRC, "index.json")))
    tile, scale, pts = idx["tile"], idx["scale"], []
    for f in sorted(glob.glob(os.path.join(SRC, "w", "*.json"))):
        tx, tz = map(int, os.path.basename(f)[:-5].split("_"))
        a = json.load(open(f)).get("wh", [])
        for i in range(0, len(a) - 3, 4):
            pts.append([round(tx * tile + a[i] / scale, 1), round(tz * tile + a[i + 1] / scale, 1)])
    return sorted(pts)


def main():
    data = json.dumps({"source": "South Gippsland Water's hydrants, from the CFA's hydrant map (positions Vicmap's), via services/w", "xz": points()},
                      separators=(",", ":"))
    if "--check" in sys.argv:
        same = os.path.exists(OUT) and open(OUT).read() == data
        print("hydrants.json is up to date" if same else "hydrants.json is out of date: run tools/services/hydrants.py")
        sys.exit(0 if same else 1)
    open(OUT, "w").write(data)
    print(f"{len(json.loads(data)['xz'])} hydrants -> {os.path.relpath(OUT, ROOT)}")


if __name__ == "__main__":
    main()
