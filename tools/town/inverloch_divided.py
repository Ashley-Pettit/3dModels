"""Inverloch's street list: mark the one-way carriageways where Williams Street and Ramsey Boulevard meet A'Beckett Street
and The Esplanade (by the Esplanade Hotel), and give each the width of what it is.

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
# (name, first point, last point, width in metres, one-way)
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
]


def patch(town):
    names, roads, done = town["names"], town["roads"], []
    for name, first, last, width, one in PIECES:
        hits = []
        for road in roads:
            cls, surface, flags, _, name_index, pts = road
            if cls > 3 or surface != 0 or (flags & 3) or len(pts) < 4:
                continue
            if (names[name_index] if name_index >= 0 else None) != name:
                continue
            if math.dist((pts[0] / 10, pts[1] / 10), first) < 0.35 and math.dist((pts[-2] / 10, pts[-1] / 10), last) < 0.35:
                hits.append(road)
        if len(hits) != 1:
            raise SystemExit(f"{name or 'unnamed'} {first} -> {last}: found {len(hits)} pieces, expected 1")
        road = hits[0]
        was = (road[3] / 10, bool(road[2] & ONE_WAY))
        road[3] = round(width * 10)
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
