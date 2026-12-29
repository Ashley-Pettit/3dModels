"""The floating names over Inverloch in Sky view: more of them, and the main street's is Town Centre.

Rod, 30 December 2026: "Clicking on black Destinations signs & then zooming in working really well! Could you add 'Yacht Club' & 'Angling Club', 'RSL', 'Inlet Hotel', 'Corner Store' & 'Industrial area'. Maybe reword
'ABeckett St' to 'Town Centre' ?", then "'Transfer station'", "'Police Station'" and "'Flat rocks'", two of them with a picture. Ash: "Do all these".

The names are the model's own (a list of places in the bundle), and a click on one flies you there (skyPlaceView in app.html). Each new one stands where Go to already has the place (town3d/inverloch-gps.mjs,
inverloch-shops.mjs, inverloch-whats-on.mjs); the industrial estate's is the middle of its streets (inverloch-estate.mjs), and Flat Rocks is
where Wikipedia has the Dinosaur Dreaming site (38.65611 S, 145.68611 E), which is flat rock between the tides in the model too, 740 m along the shore from The Caves' car park. Where two would sit on top of each other
the one with the lower `priority` shows and the other comes up as you go in closer, so none of these is put ahead of a name that was there before it. `maxDist`: how far off it shows.

The bundle's built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this again after one, and raise the model's ?v= in app.html.

    python3 tools/town/inverloch_place_names.py            # patches the model
    python3 tools/town/inverloch_place_names.py --check    # says whether it holds them
"""
import json
import sys
from pathlib import Path

PATH = Path(__file__).resolve().parents[2] / "town3d" / "inverloch-model-v78-13cee243.js"
# id, name, kind, x, z (the town's metres), what it is, how it's looked at [how far, how far off straight down, from which way], priority, maxDist, how high over the ground it floats
NEW = [
    ("yacht", "Yacht Club", "landmark", 100, -152, "South Gippsland Yacht Club, by its own ramp on the inlet.", [260, 60, 0], 5, 1800, 13),
    ("angling", "Angling Club", "landmark", 1004, -277, "Anderson Inlet Angling Club, 88 The Esplanade.", [280, 60, 0], 4, 2800, 13),
    ("rsl", "RSL", "landmark", -346, -437, "Inverloch RSL, the hall in Bolding Place.", [240, 60, 0], 5, 1800, 13),
    ("inlethotel", "Inlet Hotel", "landmark", 15, -276, "The pub at 3-5 The Esplanade, opposite The Glade.", [240, 60, 0], 5, 1800, 15),
    ("cornerstore", "Corner Store", "landmark", 944, -320, "The Inverloch Corner Store, 2 Cuttriss Street.", [240, 60, 0], 5, 1800, 13),
    ("industrial", "Industrial Area", "landmark", -1072, -792, "The industrial estate: Cashin, Bear, McIntosh and Dixon Streets, off Wonthaggi Road.", [620, 58, 0], 4, 4200, 16),
    ("transfer", "Transfer Station", "landmark", 1838, -616, "Inverloch Transfer Station, 61 Old Ford Road.", [380, 58, 0], 4, 3600, 16),
    ("police", "Police Station", "landmark", -251.5, -654.5, "The police station, Bayview Avenue.", [240, 60, 0], 6, 1500, 13),
    ("flatrocks", "Flat Rocks", "nature", -3822, 2121, "The rock platform north-east of The Caves, where the Dinosaur Dreaming dig found its fossils.", [420, 60, 40], 4, 3600, 20),
]
OX, OZ, MX, MZ = 145.73, -38.637, 87072.0, 111008.5  # town.json's own origin and metres to a degree
FIRST, LAST = '{id:"town",name:"', '{id:"strait",name:"Bass Strait",kind:"water",lat:-38.6565,lon:145.7075,blurb:"Open ocean. Swell rolls in to the surf beach from here.",view:[2300,50,-12],priority:4}'


def place(id, name, kind, x, z, blurb, view, priority, far, lift):
    s = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))
    return f"{{id:{s(id)},name:{s(name)},kind:{s(kind)},lat:{round(OZ - z / MZ, 6)},lon:{round(OX + x / MX, 6)},blurb:{s(blurb)},view:{s(view)},priority:{priority},maxDist:{far},lift:{lift}}}"


SWAPS = [
    (FIRST + "A'Beckett Street\"", FIRST + 'Town Centre"'),
    (LAST + "]", LAST + "," + ",".join(place(*q) for q in NEW) + "]"),
]


def main():
    check, b = "--check" in sys.argv, PATH.read_text(encoding="utf-8"); was, bad = b, 0
    for old, new in SWAPS:
        if new in b: continue
        if check: bad += 1; print(f"{PATH.name} lacks {new[:80]}"); continue
        assert b.count(old) == 1, f"{b.count(old)} of {old[:90]}"
        b = b.replace(old, new)
    if not check and b != was: PATH.write_text(b, encoding="utf-8"); print("patched", PATH.name)
    elif not bad: print(PATH.name, "has them all")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
