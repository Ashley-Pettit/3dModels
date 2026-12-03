#!/usr/bin/env python3
"""Explore Moorooka's Street, and Parks and paths, layers in What's here, from Brisbane City Council's open data (CC BY 4.0).

Usage: python3 tools/council/street.py RAW_DIR

Ash, 3 December 2026: "Can you shown nbn lines, telephone lines or anything else?", then "Do what you reckon". Phone and nbn cables
aren't published; these are what is, for the street and the parks round Moorooka:
  street.json   bus stops, traffic signals, traffic cameras, parking signs (with their times) and clearways
  parks.json    public toilets (with their hours), drinking fountains, bike racks, bikeways and dog off-leash areas
Each dataset is asked for within the Moorooka model's box (as fetch.py does) into RAW_DIR (not committed; a file already there is kept),
moved into the model's metres in decimetres (points as x, z; lines and rings as their first point, then each step), and its date is
added to index.json. Nothing is made up: what a source leaves blank stays blank.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build as B  # noqa: E402  (its helpers: the model's metres, thinning, packing)
import fetch as FE  # noqa: E402

OUT = os.path.join(HERE, "..", "..", "town3d", "moorooka", "council")
STREET = {"bus_stops": "brisbane-bus-stops", "signals": "traffic-management-signal-locations", "cameras": "traffic-cctv-cameras",
          "signs": "parking-sign-locations", "clearways": "parking-clearways"}
PARKS = {"toilets": "public-toilets-in-brisbane", "fountains": "park-drinking-fountain-tap-locations", "racks": "bicycle-racks",
         "bikeways": "bikeway-sections", "dogs": "park-dog-off-leash-areas"}


def text(v):
    return "" if v is None else " ".join(str(v).split())


def pt(f):
    g = f.get("geometry") or {}
    if g.get("type") != "Point":
        return None
    x, z = B.xz(*g["coordinates"][:2])
    return (round(x * 10), round(z * 10)) if abs(x) <= B.HALF and abs(z) <= B.HALF else None


def times(v):
    """A sign's days and times as the source has them, tidied: ":7am-9am ,SCHOOLDAYS:2pm-4pm" to "7am-9am, SCHOOLDAYS 2pm-4pm"."""
    t = text(v)
    if not t or t == "None":
        return ""
    t = re.sub(r"\s*,\s*", ", ", t).strip(", ")
    t = re.sub(r"(^|, ):", r"\1", t)
    return re.sub(r"([A-Z]):", r"\1 ", t)


def sign_group(kind, cat):
    """0: no stopping or parking (red), 1: parking (green), 2: a zone for buses, taxis, loading or mail (blue)."""
    k = (kind + " " + cat).lower()
    if re.search(r"no stopping|no parking|clearway|tow away", k):
        return 0
    if re.search(r"bus|taxi|loading|mail|zone", k):
        return 2
    return 1


def title(v):
    """Brisbane's capitals as a name: "LUXWORTH PLACE (ROAD RESERVE)" to "Luxworth Place (Road Reserve)"."""
    return re.sub(r"\b([a-z])", lambda m: m.group(1).upper(), text(v).lower())


def yes(v):
    return 1 if str(v).lower() == "true" else 0


def main(raw):
    os.makedirs(raw, exist_ok=True)
    srcs = {}
    for n, ds in {**STREET, **PARKS}.items():
        print(FE.fetch(raw, n, ds))
        srcs[n] = json.load(open(os.path.join(raw, n + ".geojson")))
    F = lambda n: srcs[n]["features"]

    S = {"v": 1, "stops": [], "signals": [], "cameras": [], "signs": [], "signKinds": [], "signTimes": [""], "clearways": []}
    for f in F("bus_stops"):
        p, a = pt(f), f["properties"]
        if p:
            road = lambda v: title(v) if text(v).isupper() else text(v)  # (a few are all capitals: "BEAUDESERT RD")
            S["stops"].append([*p, text(a.get("description")), road(a.get("streetname")), road(a.get("nearest_cross_street")),
                               re.sub(r"^\d+\s*-\s*", "", text(a.get("bus_stop_type")))])
    for f in F("signals"):
        p = pt(f)
        if p:
            S["signals"].append([*p, text(f["properties"].get("tsc"))])
    for f in F("cameras"):
        p = pt(f)
        if p:
            S["cameras"].append([*p, re.sub(r"\s*/\s*", " / ", text(f["properties"].get("street_name")))])
    kinds, tms = {}, {"": 0}
    for f in F("signs"):
        p, a = pt(f), f["properties"]
        if not p or text(a.get("assetlifecycle")) not in ("", "In Service"):
            continue
        k, t = text(a.get("parkingrestrictiontype")), times(a.get("parkingrestrictiondaysandtimes"))
        if k not in kinds:
            kinds[k] = len(S["signKinds"]); S["signKinds"].append(k)
        if t not in tms:
            tms[t] = len(S["signTimes"]); S["signTimes"].append(t)
        S["signs"].append([*p, kinds[k], tms[t], sign_group(k, text(a.get("signcategory")))])
    for f in F("clearways"):
        for ln in B.lines_of(f.get("geometry")):
            pts = [B.xz(*c[:2]) for c in ln]
            if B.inside(pts):
                S["clearways"].append([text(f["properties"].get("operational_time")), B.pack(B.rdp(pts, 0.1))])

    P = {"v": 1, "toilets": [], "fountains": [], "racks": [], "bikeways": [], "dogs": []}
    for f in F("toilets"):
        p, a = pt(f), f["properties"]
        if p:
            hours = re.sub(r"^OPEN:\s*", "open ", text(a.get("openinghours"))).replace("Daylight hours", "daylight hours")
            hours = hours[:1].lower() + hours[1:]  # ("currently closed": it is read mid-sentence)
            P["toilets"].append([*p, text(a.get("name")), hours, yes(a.get("accessible")), yes(a.get("babychange")), text(a.get("address1")) + (", " + text(a.get("town")) if a.get("town") else "")])
    for f in F("fountains"):
        p, a = pt(f), f["properties"]
        if p:
            P["fountains"].append([*p, text(a.get("item_description")).lower().replace("&", "and"), title(a.get("park_name"))])
    for f in F("racks"):
        p, a = pt(f), f["properties"]
        if p:
            P["racks"].append([*p, int(a.get("capacity") or 0), text(a.get("rack_type")), ", ".join(w for w in (text(a.get("address")), text(a.get("location"))) if w)])
    for f in F("bikeways"):
        a = f["properties"]
        for ln in B.lines_of(f.get("geometry")):
            pts = [B.xz(*c[:2]) for c in ln]
            if B.inside(pts):
                w = B.num(a.get("bikeway_width"), 0.3, 15)
                name = text(a.get("bikeway_name"))
                P["bikeways"].append([text(a.get("traffic_types_description")).lower(), text(a.get("bikeway_on_off_road_desc")).lower(), round(w * 10) if w else 0,
                                      "" if name.lower() == "unknown" else name, B.pack(B.rdp(pts, 0.1))])
    for f in F("dogs"):
        a = f["properties"]
        rs = B.rings(f.get("geometry"), 0.3)
        if rs:
            name = re.sub(r"\)+", ")", text(a.get("item_description"))).replace(" DOG OFF LEASH AREA", "")
            P["dogs"].append([title(name), title(a.get("park_name")), text(a.get("fencing")).lower(), yes(text(a.get("lighting")) == "YES"),
                              yes(text(a.get("small_dog_enclosure")) == "YES"), yes(text(a.get("dog_agility_equipment")) == "YES"), rs])

    json.dump(S, open(os.path.join(OUT, "street.json"), "w"), separators=(",", ":"))
    json.dump(P, open(os.path.join(OUT, "parks.json"), "w"), separators=(",", ":"))
    index = json.load(open(os.path.join(OUT, "index.json")))
    mod = lambda names: max((srcs[n].get("source", {}).get("modified") or "")[:10] for n in names)
    index["sources"]["street"] = {"dataset": ", ".join(STREET.values()), "asAt": mod(STREET), "licence": "CC BY 4.0"}
    index["sources"]["parks"] = {"dataset": ", ".join(PARKS.values()), "asAt": mod(PARKS), "licence": "CC BY 4.0"}
    json.dump(index, open(os.path.join(OUT, "index.json"), "w"), indent=1)
    print("street.json", os.path.getsize(os.path.join(OUT, "street.json")) // 1024, "KB:", {k: len(v) for k, v in S.items() if isinstance(v, list)})
    print("parks.json", os.path.getsize(os.path.join(OUT, "parks.json")) // 1024, "KB:", {k: len(v) for k, v in P.items() if isinstance(v, list)})


if __name__ == "__main__":
    main(sys.argv[1])
