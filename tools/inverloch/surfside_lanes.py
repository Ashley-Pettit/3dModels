#!/usr/bin/env python3
"""The lanes of the caravan park on Goroke Street (Inverloch Surfside), and the parking and footpath along its front, in town3d/town.json.

    pip install numpy
    python3 tools/inverloch/surfside_lanes.py [--write]
    python3 tools/inverloch/kerbs.py; python3 tools/ground/inverloch/under_streets.py --write      # then these: the kerb opens at its gates, and the ground under the lanes goes grey

The town had none of them: a hundred made-up cabins stood about on one lawn (26 December 2026). They're traced off the satellite picture of 2026, looked at beside the town's own streets,
which agree with it to half a metre: [metres wide, surface (0 asphalt, 3 concrete), [x, z of its middle, ...]]. About a third of what's here is under trees in that picture; there the park's own
map of 2025 says where each lane goes, and it's drawn straight between the ends that can be seen. Two short lanes behind the first rows (CROSS) aren't on the map as lanes, only as gaps.

A lane has no name, as the town sends its traffic down any lane with one. Running it again changes nothing.
"""
import hashlib, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]; TOWN = ROOT / "town3d/town.json"; KERBS = ROOT / "town3d/inverloch-kerbs-plan.json"; APP = ROOT / "app.html"
SEALED, CONCRETE = 0, 3
LANES = [
    # in off Goroke Street, opening out to it on both sides, as far as the lane in front of the office
    [7, SEALED, [(-2412.6, 684.4), (-2417.5, 683.7), (-2425, 682.8), (-2434, 681.2), (-2444, 679.3), (-2454, 677.9), (-2461.4, 677.6)]],
    [4.6, SEALED, [(-2411.6, 677.8), (-2420.5, 682.2)]], [4.6, SEALED, [(-2413.2, 690.4), (-2420.5, 684.6)]],
    # along the front, either side of the way in
    [3.6, SEALED, [(-2433.4, 681.4), (-2432.4, 675), (-2431, 665), (-2429, 650), (-2427, 635), (-2424.6, 618), (-2422.6, 603)]],
    [3.6, SEALED, [(-2434, 681.3), (-2434.4, 690), (-2434.7, 700), (-2436, 712), (-2437.3, 725), (-2438.3, 736), (-2439.6, 748), (-2440.6, 760.3)]],
    # past the office's front, and past its back
    [4.2, SEALED, [(-2452.4, 598.6), (-2460.7, 660.6), (-2464, 680.3), (-2468.1, 710), (-2472.7, 755.6)]],
    [4.2, SEALED, [(-2489.4, 605.7), (-2494.2, 637.8), (-2496.2, 657.7), (-2499.4, 677.4), (-2507, 734.4), (-2508.8, 751.6)]],
    # across, either side of the office, and through the rows behind it
    [4.2, SEALED, [(-2494.7, 645), (-2480.6, 646.5), (-2459.3, 649.4)]], [4.2, SEALED, [(-2502.2, 698.6), (-2497, 700), (-2487, 701.6), (-2477, 702.8), (-2467.2, 703.6)]], [4.4, SEALED, [(-2498.6, 671.8), (-2505, 671.3), (-2515, 670.2), (-2528.8, 669)]],
    # (CROSS: the two that are only gaps on the map)
    [3.2, SEALED, [(-2490.3, 611), (-2483, 612.6), (-2474, 615), (-2466, 616.2), (-2454.8, 616.2)]], [3.2, SEALED, [(-2506.8, 732.6), (-2498, 732.8), (-2488, 733.6), (-2480, 733.6), (-2470.4, 732.8)]],
    # beside the oval, and down to the lane along the bottom
    [4, SEALED, [(-2518.4, 588), (-2526.3, 650), (-2534.2, 701.9), (-2536.5, 711.7), (-2540.4, 722.6)]], [4.6, SEALED, [(-2540.4, 722.6), (-2541, 734), (-2540.2, 747)]],
    # round the newer cabins: from the boats' end, along the top, round the corner by the oval and back
    [3.4, SEALED, [(-2690, 718.8), (-2686.7, 717.2), (-2610.1, 680.5), (-2594.4, 672.8), (-2590.2, 670.4), (-2582.5, 665.6), (-2578.5, 663.4), (-2574.8, 662.5), (-2572.4, 663.1), (-2570.5, 664.6), (-2568.9, 666.5), (-2566.5, 670.9), (-2544.7, 715.9), (-2543.2, 718.6), (-2540.4, 722.6)]],
    [4.4, SEALED, [(-2683, 714.5), (-2687.4, 711)]],
    [3.9, SEALED, [(-2597.3, 674.6), (-2591.2, 688.6), (-2586.6, 697.9), (-2573.8, 724.6), (-2571.1, 731.6), (-2569.9, 742.7)]],
    [3.9, SEALED, [(-2626.5, 688.7), (-2615.3, 711.5), (-2605, 734.5), (-2603.4, 736.9), (-2600.8, 738.7), (-2597.5, 739.6), (-2594.2, 740), (-2566.9, 743.1), (-2545, 746.1)]],
    # along the bottom to its gate on Goroke Street, and the concrete outside it
    [5, SEALED, [(-2545, 746.1), (-2532.2, 748), (-2507.5, 751.8), (-2490, 753.9), (-2475.2, 755.7), (-2448, 759), (-2438.3, 760.9), (-2430.3, 763.2)]], [5, CONCRETE, [(-2430.3, 763.2), (-2423.4, 765.2)]],
]
# the parking along the front: cars nose in at a slant, on paving level with the street
BAYS = [[4.2, CONCRETE, [(-2410.8, 647.8), (-2413.7, 668.4)]], [4.4, CONCRETE, [(-2417.6, 696.7), (-2425.4, 752.3)]]]
# the shared path along the front, which the town had 2 to 3 m nearer the street, over where the cars park
PATH = "Inverloch Wonthaggi Trail"; WAS = [(-2432.1, 796.4), (-2407.2, 603.7)]; NOW = [(-2432.1, 796.4), (-2431.6, 770), (-2430, 757), (-2427.5, 740), (-2424.6, 720), (-2420.6, 692), (-2418.3, 676), (-2416.6, 662), (-2414, 644), (-2410.6, 622), (-2407.2, 603.7)]


def tidy(roads, names):
    """The list without anything this has put in it before."""
    mine = {json.dumps([round(v * 10) for p in line for v in p]) for _, _, line in LANES + BAYS}; near = lambda x, z: -2700 < x < -2408 and 584 < z < 770  # (whatever an earlier run of this put there)
    return [r for r in roads if not (r[0] == 4 and json.dumps(r[5]) in mine or r[0] == 4 and r[4] < 0 and len(r[5]) >= 4 and all(near(r[5][i] / 10, r[5][i + 1] / 10) for i in range(0, len(r[5]), 2)))]


def main():
    text = TOWN.read_text(encoding="utf8"); town = json.loads(text); roads = tidy(town["roads"], town["names"]); before = len(town["roads"]); flat = lambda line: [round(v * 10) for p in line for v in p]
    roads += [[4, surface, 0, round(wide * 10), -1, flat(line)] for wide, surface, line in LANES + BAYS]
    trail = [r for r in roads if r[0] == 6 and r[4] >= 0 and town["names"][r[4]] == PATH]; was, now = flat(WAS), flat(NOW); k = lambda r, q: next((i for i in range(0, len(r[5]) - len(q) + 1, 2) if r[5][i:i + len(q)] == q), None)
    line = next((r for r in trail if k(r, now) is not None), None)
    if not line: line = next(r for r in trail if k(r, was) is not None); i = k(line, was); line[5][i:i + len(was)] = now
    town["roads"] = roads; town["counts"]["roads"] = len(roads); long = sum(((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** .5 for _, _, l in LANES for a, b in zip(l, l[1:])); print(len(LANES), "lanes,", round(long), "m;", before, "ways in the list before,", len(roads), "now")
    if "--write" not in sys.argv: return
    pack = lambda v: json.dumps(v, separators=(",", ":"), ensure_ascii=False); i = text.index('"roads":[[') + 8; j = text.index(']],"', i) + 2; new = text[:i] + pack(roads) + text[j:]; new = re.sub(r'("counts":\{[^}]*"roads":)\d+', rf"\g<1>{len(roads)}", new, count=1); assert json.loads(new) == town
    TOWN.write_text(new, encoding="utf8"); v = hashlib.sha256(TOWN.read_bytes()).hexdigest()[:8]; app = APP.read_text(encoding="utf8"); old = re.search(r'pre: \["town\.json\?v=([0-9a-f]{8})", "height\.png\?v=[0-9a-f]{8}", "ground\.webp', app)[1]; app, n = re.subn(rf"((?<![\w/-])town\.json\?v=){old}", rf"\g<1>{v}", app); APP.write_text(app, encoding="utf8"); print("town.json", v, n, "place(s) in app.html")


if __name__ == "__main__": main()
