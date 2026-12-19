"""Inverloch's street list: mark the one-way carriageways at the Esplanade Hotel and along the Bass Highway into town.

OpenStreetMap draws that junction as it is built: Williams Street and Ramsey Boulevard are a divided road, a carriageway each
way round a median, with short turning lanes through the median and a slip lane to The Esplanade. town.json had every one of
those pieces as a 12.7 m two-way highway (11.7 m for the slip lanes), so the model laid them one over another: a sea of asphalt
with a centre line down each piece, power poles standing in it and the road running under the shops' verandahs (Ash, 6
December 2026: "power poles on roads, road doesn't make sense, building on road, lines stuffed").

Each piece is found by where it starts and ends (model metres), so the list can be rebuilt and patched again. A one-way piece
gets flag 4, which the app and the model both read: the app's traffic, GPS and Drive me there keep to its direction and drive
down its one lane, and the model lays it as one lane with no centre line. The points already run the way the traffic does
(OpenStreetMap's order: keep left).

    python3 tools/town/inverloch_divided.py town3d/town.json        # patches the file in place, and says what its ?v= is now
"""
import hashlib, json, math, sys

ONE_WAY = 4
CARRIAGEWAY, TURNING_LANE = 5.5, 4.5   # metres: one traffic lane and its shoulder; a turning lane through the median
# (name, first point, last point, width in metres (None: as it is), one-way)
PIECES = [
    # the divided road: the carriageway towards town on the west side, the one out of town on the east
    ("Ramsey Boulevard", (-100.2, -268.4), (-73.4, -312.1), CARRIAGEWAY, True),
    ("Ramsey Boulevard", (-65.6, -305.0), (-100.2, -268.4), CARRIAGEWAY, True),
    ("Ramsey Boulevard", (-73.4, -312.1), (-55.2, -336.3), CARRIAGEWAY, True),
    ("Ramsey Boulevard", (-46.7, -329.5), (-65.6, -305.0), CARRIAGEWAY, True),
    ("Williams Street", (-55.2, -336.3), (-45.6, -355.0), CARRIAGEWAY, True),
    ("Williams Street", (-40.9, -354.4), (-46.7, -329.5), CARRIAGEWAY, True),
    ("Williams Street", (-42.0, -372.9), (-40.9, -354.4), CARRIAGEWAY, True),
    ("Williams Street", (-45.6, -355.0), (-42.0, -372.9), CARRIAGEWAY, True),
    # turning lanes through the median: out of The Esplanade, at A'Beckett Street (two), and out of Hopetoun Street
    (None, (-65.6, -305.0), (-73.4, -312.1), TURNING_LANE, True),
    (None, (-55.2, -336.3), (-46.7, -329.5), TURNING_LANE, True),
    (None, (-49.0, -325.1), (-59.5, -330.0), TURNING_LANE, True),
    (None, (-40.9, -354.4), (-45.6, -355.0), TURNING_LANE, True),
    # the slip lane from Williams Street round the island into The Esplanade, and the way into it from the carriageway
    (None, (-41.9, -342.3), (-45.6, -291.3), TURNING_LANE, True),
    (None, (-46.7, -329.5), (-45.1, -320.8), TURNING_LANE, True),
    # The Esplanade's last 24 m, up to the junction: two-way, and no wider than the two lanes it is
    ("The Esplanade", (-45.6, -291.3), (-65.6, -305.0), 7.5, False),
    # The Bass Highway and Wonthaggi Road into town from the west: a divided road from where the highway splits west of Cashin
    # Street, past Cashin and Bear Streets and the roundabout at Powlett Street, to where it joins again 170 m east of it, its
    # carriageways 7 to 9 m apart. Laid as two full-width two-way roads they overlapped into one slab, a centre line down each, and
    # the traffic drove both ways down both, half of it on the right (Ash, 14 December 2026: "Fix bass highway, cars on wrong side
    # of the road and looks like a mess"). Eastbound, the north carriageway:
    ("Bass Highway", (-1300.5, -1106.4), (-1119.0, -1047.4), CARRIAGEWAY, True),
    ("Bass Highway", (-1119.0, -1047.4), (-1109.7, -1046.9), CARRIAGEWAY, True),
    ("Wonthaggi Road", (-1109.7, -1046.9), (-1073.5, -1045.7), CARRIAGEWAY, True),
    ("Wonthaggi Road", (-1073.5, -1045.7), (-985.7, -1053.0), CARRIAGEWAY, True),
    ("Wonthaggi Road", (-985.7, -1053.0), (-975.4, -1054.7), CARRIAGEWAY, True),
    ("Wonthaggi Road", (-975.4, -1054.7), (-953.8, -1059.6), CARRIAGEWAY, True),
    ("Wonthaggi Road", (-953.8, -1059.6), (-910.2, -1069.5), CARRIAGEWAY, True),
    ("Wonthaggi Road", (-910.2, -1069.5), (-746.2, -1119.9), CARRIAGEWAY, True),
    ("Wonthaggi Road", (-708.6, -1129.4), (-533.9, -1149.9), CARRIAGEWAY, True),
    # westbound, the south carriageway
    ("Wonthaggi Road", (-533.9, -1149.9), (-699.2, -1099.9), CARRIAGEWAY, True),
    ("Wonthaggi Road", (-733.7, -1085.1), (-820.0, -1084.7), CARRIAGEWAY, True),
    ("Wonthaggi Road", (-820.0, -1084.7), (-944.6, -1054.0), CARRIAGEWAY, True),
    ("Wonthaggi Road", (-944.6, -1054.0), (-973.1, -1046.9), CARRIAGEWAY, True),
    ("Wonthaggi Road", (-973.1, -1046.9), (-1013.9, -1040.9), CARRIAGEWAY, True),
    ("Wonthaggi Road", (-1013.9, -1040.9), (-1080.7, -1037.9), CARRIAGEWAY, True),
    ("Wonthaggi Road", (-1080.7, -1037.9), (-1110.3, -1040.0), CARRIAGEWAY, True),
    ("Bass Highway", (-1110.3, -1040.0), (-1143.4, -1044.1), CARRIAGEWAY, True),
    ("Bass Highway", (-1143.4, -1044.1), (-1300.5, -1106.4), CARRIAGEWAY, True),
    # OSM 25995312, 315553019, 32920188 and 315553022 are single lanes. Use the 5 m width
    # drawn at the splitters so traffic stays on each lane's centre. The closed clockwise ring
    # (398342628) needs both the roundabout bit for the model and the one-way bit for traffic.
    ("Powlett Street", (-699.8, -1098.8), (-651.9, -1007.2), 5, True),
    ("Powlett Street", (-651.9, -1007.2), (-724.7, -1083.1), 5, True),
    ("Inverloch-Kongwak Road", (-741.5, -1126.5), (-725.4, -1244.0), 5, True),
    ("Inverloch-Kongwak Road", (-725.4, -1244.0), (-711.9, -1131.4), 5, True),
    (None, (-712.0, -1085.6), (-712.0, -1085.6), None, True),
    # the splitter islands into the roundabout north-east of town (the Bass Highway, Williams Street and Wonthaggi Road): one-way
    # for the traffic, at the width they have (the model already lays each as a lane, eased out from it where the pair parts)
    ("Bass Highway", (259.9, -1344.1), (335.6, -1442.3), None, True),
    ("Bass Highway", (335.6, -1442.3), (270.6, -1337.9), None, True),
    ("Williams Street", (211.7, -1255.5), (247.7, -1322.8), None, True),
    ("Williams Street", (258.0, -1316.9), (211.7, -1255.5), None, True),
    ("Wonthaggi Road", (166.6, -1314.4), (247.6, -1338.1), None, True),
    ("Wonthaggi Road", (246.6, -1324.7), (166.6, -1314.4), None, True),
    # ... and its fourth arm, the Inverloch-Venus Bay Road, which was left two-way each side of its island (20 December 2026)
    ("Inverloch-Venus Bay Road", (271.8, -1335.3), (365.7, -1317.2), None, True),
    ("Inverloch-Venus Bay Road", (365.7, -1317.2), (269.6, -1321.8), None, True),
    # the roundabout at Williams Street and Bayview Avenue: the lane each side of each of its four splitter islands (one-way in
    # OpenStreetMap, 235753339 and the rest). They were two-way, so the traffic and Drive me there used both lanes both ways (Ash, 20
    # December 2026: "Go throughout all on Inverloch fixing up roads"). At the width they have, as the other roundabouts' are
    ("Williams Street", (-13.9, -570.4), (-16.6, -601.2), None, True),
    ("Williams Street", (-1.5, -598.9), (-13.9, -570.4), None, True),
    ("Williams Street", (1.9, -650.6), (0.5, -615.2), None, True),
    ("Williams Street", (-13.2, -617.6), (1.9, -650.6), None, True),
    ("Bayview Avenue", (-57.9, -617.7), (-14.5, -616.7), None, True),
    ("Bayview Avenue", (-17.8, -603.1), (-57.9, -617.7), None, True),
    ("Bayview Avenue", (31.9, -606.0), (0.6, -600.8), None, True),
    ("Bayview Avenue", (1.3, -614.1), (31.9, -606.0), None, True),
    # Sandy Mount Avenue where Powlett Street crosses it and runs on as Bayview Avenue: a lane each side of an island on both
    # sides of the crossing, and the slip lane from Powlett Street north into it (one-way in OpenStreetMap). At the width they have
    ("Sandy Mount Avenue", (-399.3, -614.3), (-394.4, -672.6), None, True),
    ("Sandy Mount Avenue", (-388.7, -667.2), (-399.3, -614.3), None, True),
    ("Sandy Mount Avenue", (-394.4, -672.6), (-385.3, -722.7), None, True),
    ("Sandy Mount Avenue", (-385.3, -722.7), (-388.7, -667.2), None, True),
    ("Sandy Mount Avenue", (-408.8, -689.8), (-392.0, -694.7), None, True),
    # Ramsey Boulevard's foreshore end, where it forks round an island to meet Venus Street
    ("Ramsey Boulevard", (-354.3, 136.9), (-345.8, 115.5), None, True),
    ("Ramsey Boulevard", (-340.5, 115.5), (-354.3, 136.9), None, True),
]


def patch(town):
    names, roads, done = town["names"], town["roads"], []
    for name, first, last, width, one in PIECES:
        hits = []
        for road in roads:
            cls, surface, flags, _, name_index, pts = road
            if cls > 3 or surface != 0 or (flags & 1) or len(pts) < 4:
                continue
            if bool(flags & 2) != (first == last):
                continue
            if (names[name_index] if name_index >= 0 else None) != name:
                continue
            if math.dist((pts[0] / 10, pts[1] / 10), first) < 0.35 and math.dist((pts[-2] / 10, pts[-1] / 10), last) < 0.35:
                hits.append(road)
        if len(hits) != 1:
            raise SystemExit(f"{name or 'unnamed'} {first} -> {last}: found {len(hits)} pieces, expected 1")
        road = hits[0]
        was = (road[3] / 10, bool(road[2] & ONE_WAY))
        if width is not None:
            road[3] = round(width * 10)
        width = road[3] / 10
        road[2] = (road[2] | ONE_WAY) if one else (road[2] & ~ONE_WAY)
        done.append((name or "unnamed", first, last, was, (width, one)))
    return done


if __name__ == "__main__":
    path = sys.argv[1]
    town = json.load(open(path, encoding="utf-8"))
    for name, first, last, was, now in patch(town):
        print(f"{name:17} {first} -> {last}: {was[0]} m{' one-way' if was[1] else ''} -> {now[0]} m{' one-way' if now[1] else ''}")
    text = json.dumps(town, separators=(",", ":"), ensure_ascii=False)
    open(path, "w", encoding="utf-8").write(text)
    print("town.json?v=" + hashlib.sha256(text.encode("utf-8")).hexdigest()[:8])
