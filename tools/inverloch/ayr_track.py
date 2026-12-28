#!/usr/bin/env python3
"""The bush track from Ullathornes Road to Ayr Creek Reserve, in town3d/town.json, and the block of bush it runs along the south side of.

    pip install numpy opencv-python-headless pillow
    python3 tools/inverloch/ullathornes.py --write; python3 tools/inverloch/ayr_track.py --write          # the roundabout's first: this adds to it
    node tools/inverloch/road-lines.mjs; python3 tools/inverloch/kerbs.py                                 # then these, for the kerb where the path from Julia Street starts
    python3 tools/ground/inverloch/under_streets.py --write

Rod walked it on 28 December 2026 (17 photos). The map had it as a straight line from one end to the other, up to 5 m from where it goes: it swings north behind number 44's house, comes back down between two old gums to the
lapped fence, and follows that. PATH in town3d/inverloch-ayr-track.mjs is where it goes, and this puts the same line in the map, for whoever walks along it, with the concrete path up to it from Julia Street.

What's beside the track is in the module. Behind that, the block between Ullathornes Road, Glendale Court and the track is bush on the state's aerial photo, with three houses and their lawns in it. The town had lawn right across it, eight
made-up houses along Glendale Court's south side and a few round green trees. So this plants the town's own low-poly trees where the photo has them, and makes one of the made-up houses the real one with the long pale roof. The rest of those stay in
the list, so nothing after them changes, and the module leaves them out. Running it again changes nothing.
"""
import base64, json, re, struct, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent)); import ullathornes as U

PATH = json.loads(re.search(r"export const PATH = (\[\[.*?\]\]);", (U.ROOT / "town3d/inverloch-ayr-track.mjs").read_text(encoding="utf8"), re.S)[1])     # (from the kerb on Ullathornes Road, east)
JOIN = (-1613.2, -518.6)                   # from here on it's the map's own line
LINK = [(-1690.8, -509.3), (-1690.3, -511.6), (-1688.2, -520.6), (-1686.8, -528.6)]            # the concrete path between two houses, up from the bend in Julia Street
# the made-up house that's a real one: where it was, then where it is, how wide and deep, which way, a house (0), storeys, roof (0: hipped), walls and roof (1: pale metal)
HOUSE = {(-1704.0, -651.25): (-1698.5, -638.75, 21.0, 10.5, 352.6, 0, 1, 0, 8, 1)}
# the trees: x, z, which (0: low and spreading, 1: a gum), how high
TREES = [
    (-1749.5, -591.25, 1, 10.7), (-1758.75, -589.25, 1, 12), (-1767, -572.5, 0, 5.8), (-1778.75, -559, 0, 5.9), (-1731, -552.75, 0, 5.6), (-1771.5, -558.75, 1, 11.5),
    (-1758.5, -599.25, 1, 12.3), (-1763.75, -564, 0, 6), (-1754.5, -553.75, 0, 6.1), (-1758.25, -564, 1, 12.1), (-1765, -588.25, 0, 5.4), (-1759.25, -570.5, 1, 12),
    (-1761.5, -581.25, 1, 9.7), (-1763.25, -557.5, 1, 11.1), (-1753.5, -572, 0, 6.6), (-1767.75, -597.5, 1, 12), (-1774.5, -580.5, 1, 9.7), (-1772, -587, 1, 11.3),
    (-1735, -557.75, 0, 6.2), (-1746.5, -568, 1, 9.8), (-1747.75, -556, 1, 9.5), (-1750.25, -585.5, 1, 11), (-1762.5, -595.25, 0, 6.5), (-1767.5, -579.5, 0, 6.7),
    (-1743.5, -563.75, 0, 5.6), (-1774, -572.25, 0, 6.5), (-1750, -600.25, 1, 11.1), (-1741.25, -554.5, 1, 10.5), (-1777.75, -585.25, 0, 6.3), (-1747, -574, 1, 12),
    (-1773.75, -564.5, 1, 9.5), (-1749.75, -580.25, 0, 6.3), (-1755, -593, 0, 6), (-1778.5, -576.75, 0, 6), (-1756.5, -584, 0, 6.2), (-1765.25, -552.25, 1, 9.9),
    (-1769, -592.25, 1, 9.2), (-1757, -558.75, 1, 9.8), (-1762.25, -575.25, 0, 6.6), (-1736.75, -551, 0, 6.4), (-1752.25, -566.75, 0, 5.7), (-1778.25, -569.25, 1, 9.9),
    (-1739.75, -560, 1, 9), (-1785.75, -561.75, 1, 9.5), (-1790.75, -563.5, 1, 9.2), (-1782.75, -565.75, 0, 5.4), (-1793, -594, 0, 6.1), (-1797.75, -604.5, 1, 10.1),
    (-1792.75, -603, 0, 6), (-1785, -593.75, 1, 9.8), (-1809.5, -599.75, 1, 9.2), (-1780, -601, 0, 6.2), (-1806.25, -594.5, 0, 5.2), (-1814.75, -598.5, 0, 5.2),
    (-1798.75, -598.25, 0, 6.2), (-1812.5, -593.5, 1, 9.9), (-1778.75, -592.75, 1, 9.1), (-1773.75, -600.5, 1, 8.2), (-1783.5, -588.75, 0, 5.3),
    (-1809.25, -607.5, 1, 8.6), (-1804, -602, 1, 8.1), (-1789.5, -590, 1, 9), (-1801, -592.5, 0, 6.4), (-1795.5, -609, 0, 6.2), (-1773.75, -595.25, 0, 6.3),
    (-1790, -598.25, 0, 5.4), (-1754.75, -624.25, 0, 6.4), (-1765.75, -605, 1, 9.4), (-1719.25, -605.75, 1, 9.1), (-1757.25, -618.25, 1, 10.5),
    (-1727.75, -609.25, 0, 5.4), (-1758, -612.25, 0, 6.8), (-1742.25, -605.75, 0, 6.4), (-1749.5, -613.25, 0, 5.6), (-1761, -622.75, 0, 6), (-1741, -611.75, 0, 5.9),
    (-1750, -628, 1, 11.4), (-1708.5, -610.25, 0, 6.1), (-1711.75, -614.75, 0, 6.2), (-1733, -604, 0, 6.6), (-1725.5, -615.5, 0, 6.5), (-1719.25, -615.25, 0, 5.9),
    (-1771.25, -617.25, 1, 11.6), (-1766.25, -620.25, 1, 10.4), (-1714, -603.75, 0, 5.4), (-1750.25, -607.5, 1, 11.8), (-1747.75, -619.75, 0, 5.8),
    (-1764, -628.75, 0, 5.9), (-1714.25, -609.5, 1, 9.9), (-1733.5, -610.75, 1, 11.1), (-1771.5, -610.75, 1, 10.8), (-1763.25, -615.75, 0, 5.6),
    (-1760.25, -607.25, 0, 5.5), (-1739, -601.25, 0, 6.3), (-1752.75, -632.75, 0, 6.2), (-1696.75, -597, 1, 10.6), (-1713.5, -596.75, 0, 5.3), (-1689.5, -599.25, 0, 6),
    (-1693.75, -592.5, 0, 5.3), (-1704.25, -600, 1, 10.6), (-1681.5, -596.5, 1, 11.8), (-1710.25, -589.75, 0, 5.6), (-1724.25, -595, 0, 6.3), (-1707.5, -595.25, 0, 6.2),
    (-1696.75, -602.5, 0, 6), (-1717.25, -592.75, 1, 11.1), (-1718.75, -598.25, 1, 9.1), (-1677.75, -600.75, 1, 11.2), (-1701.75, -594.75, 0, 5.9),
    (-1684.5, -601.5, 1, 10.7), (-1680.75, -573, 1, 10.1), (-1682.25, -581.25, 1, 9.8), (-1675.25, -550.75, 1, 10.8), (-1679, -556.5, 0, 5.1), (-1677.25, -562, 1, 10.5),
    (-1679, -542.5, 1, 10.9), (-1683, -550.75, 0, 6.3), (-1676.5, -576.5, 0, 5), (-1676, -583.75, 1, 9.2), (-1680.25, -566.5, 1, 11.2), (-1675.5, -538.5, 1, 11.6),
    (-1675.25, -570.75, 0, 6.4), (-1800.25, -694, 0, 5.4), (-1688, -679.75, 1, 9.2), (-1837.75, -699, 1, 11), (-1720, -678.25, 1, 9.3), (-1697, -674.5, 0, 5.8),
    (-1787.5, -695, 0, 6.6), (-1694, -679.5, 0, 5.7), (-1753.5, -684.75, 0, 5.4), (-1761, -687.25, 0, 6.3), (-1722.75, -685.5, 1, 10.2), (-1713.5, -684.5, 1, 9),
    (-1796, -688.25, 1, 10.8), (-1745.5, -687.5, 0, 6.7), (-1704, -675.5, 0, 5.6), (-1736.75, -686.5, 0, 5.7), (-1771, -691.75, 1, 9.7), (-1788.5, -688.25, 1, 10.1),
    (-1684.25, -669.5, 1, 10.5), (-1826.25, -697.75, 1, 10.9), (-1689.75, -673.75, 0, 5.3), (-1702, -682.75, 0, 6.2), (-1766.75, -687.25, 1, 11.3),
    (-1808.5, -692.75, 1, 10.3), (-1709.25, -678.5, 1, 10.7), (-1729.25, -686.75, 0, 6.1), (-1780, -693.5, 1, 8.5), (-1681.5, -679.5, 1, 10), (-1810.5, -698, 0, 5.5),
    (-1729.75, -680.25, 1, 11.3), (-1779, -686.75, 0, 5.5), (-1794, -694.5, 0, 6.5), (-1802.5, -688.75, 1, 10), (-1843.5, -699.5, 1, 8.9), (-1831.75, -699.25, 1, 11.3),
    (-1680.25, -673.75, 1, 11.4), (-1756.5, -690.75, 0, 5.3), (-1714.75, -676.25, 0, 6.3), (-1741.75, -683.25, 0, 6.5), (-1772.5, -684.5, 0, 5.2),
    (-1801.5, -669.5, 0, 6.2), (-1799.5, -678.25, 1, 10.3), (-1790, -680.5, 0, 6), (-1787.75, -645.5, 0, 6.1), (-1793.75, -667.25, 1, 10.4), (-1787.5, -669, 0, 6.5),
    (-1794, -641, 1, 10.6), (-1778.25, -641.75, 1, 9.9), (-1803, -682.75, 0, 5.7), (-1788, -639.25, 0, 5.7), (-1788, -675.25, 1, 9.6), (-1801, -655, 0, 5.8),
    (-1797, -659.5, 0, 6.4), (-1787.5, -659, 0, 6), (-1796, -648.5, 0, 6.3), (-1795.75, -682.5, 0, 6), (-1759.75, -651.5, 0, 5.3), (-1754.25, -668.75, 0, 5.4),
    (-1757.5, -660.75, 1, 9.1), (-1753.25, -651, 0, 5.5), (-1757, -646.25, 1, 9.6), (-1763.5, -647.25, 1, 9.2), (-1753.5, -657, 0, 5.5), (-1761.75, -657, 1, 9.2),
    (-1727, -663.5, 0, 6.4), (-1724.25, -650.5, 0, 5.8), (-1737.5, -663, 0, 5.7), (-1721.5, -666.75, 0, 6.1), (-1713, -658.5, 0, 6.3), (-1729, -636.25, 1, 9.7),
    (-1738.25, -641.25, 1, 10.5), (-1732.75, -672.5, 0, 5.5), (-1731.25, -652.75, 1, 10), (-1734.25, -645.5, 0, 6.4), (-1717, -645.75, 1, 10.9),
    (-1738.75, -649.25, 1, 10.5), (-1738.25, -674, 1, 10), (-1726.5, -657, 0, 5.8), (-1715, -667, 1, 8.8), (-1726.75, -645, 1, 10.2), (-1739.25, -657.5, 1, 8.7),
    (-1719.5, -655.25, 0, 5.5), (-1724.5, -672, 0, 5.5), (-1721.25, -641.75, 0, 5.3), (-1712.25, -649, 0, 5.4), (-1735, -634.5, 0, 6.6), (-1731.5, -660, 0, 5.3),
    (-1740, -668.25, 0, 5.1), (-1732.25, -666, 1, 10.6), (-1718.5, -671.5, 0, 5.4), (-1682.75, -657.5, 1, 10.6), (-1685.75, -653, 0, 5.2), (-1680, -664.75, 0, 5.1),
    (-1678.75, -644, 0, 5.5), (-1689.25, -657.5, 0, 6.1), (-1679.25, -651, 0, 6.1), (-1681.75, -635.75, 0, 5.8), (-1686.75, -663.75, 1, 9), (-1684.75, -647.5, 1, 9.7),
    (-1677.25, -656.5, 1, 8.5), (-1684.5, -641, 0, 5.8), (-1677.25, -632.5, 1, 10), (-1685.75, -631.75, 0, 5.5), (-1677.25, -638.75, 0, 5.4)
]
# where there's no concrete: along the south side of Glendale Court, where the drives of the houses that aren't there were painted
GRASS = [[(-1762, -695.4), (-1722, -689.6), (-1677.6, -683.2), (-1677.6, -640), (-1715, -646), (-1757, -662)]]


def walks(plan): U.walks(plan, {(619, 620): (4, [JOIN, *reversed([p for p in PATH if JOIN[0] - 1 > p[0] > -1868]), (-1868.3, -554.0)])})


def main():
    text = U.TOWN.read_text(encoding="utf8"); town = json.loads(text); roads = town["roads"]; flat = lambda line: [round(v * 10) for p in line for v in p]
    path = next(r for r in roads if r[0] == 7 and r[5][:2] == flat([(-1376.7, -502.2)])); k = next(i for i in range(0, len(path[5]), 2) if path[5][i:i + 2] == flat([JOIN])); line = [p for p in PATH if p[0] < JOIN[0] - 1]; path[5][k + 2:] = flat(reversed(line))
    link = [7, 3, 0, 15, -1, flat(LINK)]
    if link not in roads: roads.append(link)
    houses = list(struct.iter_unpack("<10h", base64.b64decode(town["houses"])))
    for was, now in HOUSE.items():
        row = tuple(round(v * s) for v, s in zip(now, (4, 4, 10, 10, 10, 1, 1, 1, 1, 1))); k = next((i for i, h in enumerate(houses) if (h[0] / 4, h[1] / 4) == was), None)
        if k is not None: houses[k] = row
        assert row in houses
    trees = list(struct.iter_unpack("<3h", base64.b64decode(town["trees"]))); mine = [(round(x * 4), round(z * 4), kind << 8 | round(high * 10)) for x, z, kind, high in TREES]
    if mine[0] not in trees: trees += mine
    for name, rows, n in (("houses", houses, "<10h"), ("trees", trees, "<3h")): town[name] = base64.b64encode(b"".join(struct.pack(n, *r) for r in rows)).decode()
    town["counts"]["roads"] = len(roads); town["counts"]["trees"] = len(trees); print(len(roads), "ways and", len(trees), "trees")
    if "--write" in sys.argv: U.save(text, town)


if __name__ == "__main__":
    main(); U.repaint(GRASS, lambda g, b, x, z, m: (g, b * 0), "concrete to grass"); U.swap(U.ROOT / "town3d/inverloch-walks.json", walks)
