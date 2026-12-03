#!/usr/bin/env python3
"""The site check for Explore Moorooka's What's here: which City Plan overlays, infrastructure plan items, ward and neighbourhood
plan apply to each lot, from Brisbane City Council's open data.

Usage: python3 tools/council/planning.py RAW_DIR   (needs shapely: pip install shapely)

Ash, 3 December 2026, asked for Moorooka to have what Logan's Services have ("Can you check if all these same features can be added
to moorooka?", then "Yes"). Logan's lots come with council's own list of overlays for each; Brisbane publishes the overlays as map
layers instead, so this works it out: an overlay counts for a lot when it covers at least 1% of the lot (or 10 m², whichever is
less), so a sliver where two boundaries were drawn a little apart doesn't count. Road layers (road hierarchy, streetscape, freight
routes) are lines down the middle of the road, so they count for the lots within 12 m of them: the ones on that road. The ward and
the neighbourhood plan are the ones that cover most of the lot.

Each layer is asked for where it crosses the Moorooka model's box (town3d/moorooka/town.json meta.bbox), whole, as GeoJSON, into
RAW_DIR (not committed; a file already there is kept). The lots are the ones already in town3d/moorooka/council/lots.json, in the same
order, so the app can look a lot's list up by its place there. Writes town3d/moorooka/council/planning.json and adds the layers'
dates to index.json.
"""
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from shapely.geometry import Polygon, box, shape
from shapely.prepared import prep
from shapely.ops import transform, unary_union
from shapely.strtree import STRtree

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "town3d", "moorooka", "council")
meta = json.load(open(os.path.join(HERE, "..", "..", "town3d", "moorooka", "town.json")))["meta"]
O, K = meta["origin"], meta["metresPerDegree"]
BOX = meta["bbox"]
API = "https://data.brisbane.qld.gov.au/api/explore/v2.1/catalog/datasets/"
UA = {"User-Agent": "explore-moorooka-council-build"}

OV = "cp14-"
# dataset: (group, how). how: "area" (a polygon covering part of the lot), or metres for a line or point that counts within that far
LAYERS = {
    OV + "airport-environs-overlay-bird-bat-strike-zone-public-safety-bird-bat-strike": ("Airport environs overlay", "area"),
    OV + "airport-environs-overlay-light-intensity": ("Airport environs overlay", "area"),
    OV + "airport-environs-overlay-obstacle-limitation-surfaces-ols-boundary": ("Airport environs overlay", "area"),
    OV + "airport-environs-overlay-procedures-for-air-nav-services-aircraft-operation": ("Airport environs overlay", "area"),
    OV + "biodiversity-areas-overlay-biodiversity-areas": ("Biodiversity areas overlay", "area"),
    OV + "biodiversity-areas-overlay-matters-of-state-environ-significance-mses-area": ("Biodiversity areas overlay", "area"),
    OV + "bushfire-overlay": ("Bushfire overlay", "area"),
    OV + "coastal-hazard-overlay-coastal-erosion": ("Coastal hazard overlay", "area"),
    OV + "coastal-hazard-overlay-coastal-management-district": ("Coastal hazard overlay", "area"),
    OV + "coastal-hazard-overlay-sea-level-rise": ("Coastal hazard overlay", "area"),
    OV + "coastal-hazard-overlay-storm-tide": ("Coastal hazard overlay", "area"),
    OV + "commercial-character-building-overlay": ("Commercial character building overlay", "area"),
    OV + "critical-infrastructure-movement-network-overlay-assets-infrastructure-move": ("Critical infrastructure and movement network overlay", "area"),
    OV + "dwelling-house-character-overlay": ("Dwelling house character overlay", "area"),
    OV + "flood-overlay-brisbane-river-flood-planning-area": ("Flood overlay", "area"),
    OV + "flood-overlay-creek-waterway-flood-planning-area": ("Flood overlay", "area"),
    OV + "flood-overlay-overland-flow": ("Flood overlay", "area"),
    OV + "heritage-overlay-area-adjoining": ("Heritage overlay", "area"),
    OV + "heritage-overlay-local-heritage-area": ("Heritage overlay", "area"),
    OV + "heritage-overlay-state-heritage-area": ("Heritage overlay", "area"),
    OV + "industrial-amenity-overlay": ("Industrial amenity overlay", "area"),
    OV + "landslide-overlay": ("Landslide overlay", "area"),
    OV + "potential-and-actual-acid-sulfate-soils": ("Potential and actual acid sulfate soils overlay", "area"),
    OV + "potential-and-actual-acid-sulfate-soils-land-above-5m-ahd-and-below-20m-ahd": ("Potential and actual acid sulfate soils overlay", "area"),
    OV + "potential-and-actual-acid-sulfate-soils-land-at-or-below-5m-ahd": ("Potential and actual acid sulfate soils overlay", "area"),
    OV + "pre-1911-building-overlay": ("Pre-1911 building overlay", "area"),
    OV + "regional-infrastructure-corridors-substations-high-voltage-easements": ("Regional infrastructure corridors and substations overlay", "area"),
    OV + "regional-infrastructure-corridors-substations-high-voltage-substations": ("Regional infrastructure corridors and substations overlay", "area"),
    OV + "road-hierarchy-overlay-road-hierarchy": ("Road hierarchy overlay", 12),
    OV + "road-hierarchy-overlay-primary-freight-route": ("Road hierarchy overlay", 12),
    OV + "significant-landscape-tree-overlay": ("Significant landscape tree overlay", "area"),
    OV + "streetscape-hierarchy-overlay-streetscape-hierarchy": ("Streetscape hierarchy overlay", 12),
    OV + "traditional-building-character-overlay": ("Traditional building character overlay", "area"),
    OV + "transport-air-quality-corridor-overlay-transport-air-quality-corridor-a": ("Transport air quality corridor overlay", "area"),
    OV + "transport-air-quality-corridor-overlay-transport-air-quality-corridor-b": ("Transport air quality corridor overlay", "area"),
    OV + "transport-noise-corridor-overlay": ("Transport noise corridor overlay", "area"),
    OV + "waterway-corridors-overlay-brisbane-river-corridor-sections": ("Waterway corridors overlay", "area"),
    OV + "waterway-corridors-overlay-waterway-corridors": ("Waterway corridors overlay", "area"),
    OV + "wetlands-overlay": ("Wetlands overlay", "area"),
    # the Local Government Infrastructure Plan: what's there (trunk parks and channels) and what's planned (roads, bikeways, a park)
    OV + "lgip-pfti-parks-and-comm-facilities-existing-trunk-park": ("Local Government Infrastructure Plan", "area"),
    OV + "lgip-pfti-parks-and-comm-facilities-existing-non-trunk-park": ("Local Government Infrastructure Plan", "area"),
    OV + "lgip-pfti-parks-and-comm-facilities-existing-community-facility": ("Local Government Infrastructure Plan", 15),
    OV + "lgip-pfti-parks-and-comm-facilities-future-park-acquisition-specific-locati": ("Local Government Infrastructure Plan", 30),
    OV + "lgip-pfti-stormwater-existing-natural-channel-areas": ("Local Government Infrastructure Plan", "area"),
    OV + "lgip-pfti-transport-future-road-corridor-project": ("Local Government Infrastructure Plan", 15),
    OV + "lgip-pfti-transport-future-road-bridge": ("Local Government Infrastructure Plan", 15),
    OV + "lgip-pfti-transport-future-road-intersection-project": ("Local Government Infrastructure Plan", 40),
    OV + "lgip-pfti-active-and-public-transport-future-bikeway": ("Local Government Infrastructure Plan", 15),
}
EXTRA = ["ward-boundaries", OV + "neighbourhood-plan-boundaries", OV + "neighbourhood-plan-precincts", OV + "neighbourhood-plan-sub-precincts"]


def fetch(raw, ds):
    """Every feature of a dataset that crosses the model's box, whole."""
    out = os.path.join(raw, ds + ".geojson")
    if os.path.exists(out):
        return ds, "kept"
    with urllib.request.urlopen(urllib.request.Request(API + ds, headers=UA), timeout=60) as r:
        info = json.load(r)
    geo = [f["name"] for f in info["fields"] if f["type"] == "geo_shape"] or [f["name"] for f in info["fields"] if f["type"] == "geo_point_2d"]
    w, s, e, n = BOX
    q = urllib.parse.urlencode({"where": f"intersects({geo[0]}, geom'POLYGON(({w} {s}, {e} {s}, {e} {n}, {w} {n}, {w} {s}))')"})
    for k in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(f"{API}{ds}/exports/geojson?{q}", headers=UA), timeout=300) as r:
                data = json.load(r)
            break
        except Exception:
            if k == 4:
                raise
            time.sleep(3 + 4 * k)
    m = info["metas"]["default"]
    data["source"] = {"dataset": ds, "title": m.get("title"), "modified": m.get("modified"), "licence": m.get("license")}
    json.dump(data, open(out, "w"))
    return ds, len(data["features"])


def to_model(geom):
    return transform(lambda lon, lat, z=None: ((lon - O[0]) * K[0], -(lat - O[1]) * K[1]), geom)


def lot_shape(rings, scale):
    """A lot from lots.json: [[ring, hole, …], …], each ring decimetres as a first point then steps."""
    polys = []
    for poly in rings:
        rs = []
        for flat in poly:
            pts, x, z = [], 0, 0
            for i in range(0, len(flat), 2):
                x += flat[i]; z += flat[i + 1]; pts.append((x * scale, z * scale))
            if len(pts) >= 3:
                rs.append(pts)
        if rs:
            p = Polygon(rs[0], rs[1:]).buffer(0)
            if not p.is_empty:
                polys.append(p)
    return unary_union(polys) if polys else None


def clean(v):
    v = (v or "").strip() if isinstance(v, str) else v
    return "" if v in (None, "", "None", "N/A", "n/a") else str(v).strip()


def title(s):
    return " ".join(w.capitalize() for w in re.split(r"\s+", s.strip()))


def name_of(ds, p):
    """What the City Plan calls it, in council's own words (with a little more where it says which airport, road or project)."""
    d, desc = clean(p.get("ovl2_desc")), clean(p.get("description"))
    if "ols-boundary" in ds:
        what = desc or d
        return f"{what} ({', '.join(x for x in [clean(p.get('airport')) and clean(p.get('airport')) + ' Airport', clean(p.get('elevation'))] if x)})"
    if "procedures-for-air-nav" in ds:
        return f"{d} ({', '.join(x for x in [desc, clean(p.get('elevation'))] if x)})"
    if "road-hierarchy-overlay-road-hierarchy" in ds:
        road = title(desc.split(",")[0]) if desc else ""
        return f"{d}{': ' + road if road else ''}"
    if "transport-noise" in ds and desc and desc not in d:
        return f"{d}: {desc}"
    if "local-heritage" in ds and desc:
        return f"{d}: {desc}"
    if "industrial-amenity" in ds and clean(p.get("buffer")):
        return f"{d} ({clean(p.get('buffer'))} m)"
    if "lgip" in ds:
        kind, proj, when = clean(p.get("lgip_cattype")), clean(p.get("project_description")), clean(p.get("estimated_year_of_completion"))
        status = clean(p.get("lgip_status")).lower()
        return ", ".join(x for x in [kind + (f": {proj}" if proj else ""), status, when and "about " + when] if x)
    return d or desc or ds


def main(raw):
    os.makedirs(raw, exist_ok=True)
    with ThreadPoolExecutor(6) as ex:
        for ds, got in ex.map(lambda ds: fetch(raw, ds), list(LAYERS) + EXTRA):
            print(f"{str(got):>6}  {ds}")
    lots = json.load(open(os.path.join(OUT, "lots.json")))
    index = json.load(open(os.path.join(OUT, "index.json")))
    scale = 1 / index["scale"]
    shapes = {"lots": [lot_shape(r[5], scale) for r in lots["lots"]], "strata": [lot_shape(r[5], scale) for r in lots["strata"]]}

    # only the part over the model matters: the big surfaces (airport, wards) are cut to it first, and thinned to 20 cm
    CLIP = box(-1800, -1800, 1800, 1800)
    def load(ds):
        d = json.load(open(os.path.join(raw, ds + ".geojson")))
        feats = []
        for f in d["features"]:
            if not f.get("geometry"):
                continue
            g = to_model(shape(f["geometry"]))
            if not g.is_valid:
                g = g.buffer(0)
            g = g.intersection(CLIP).simplify(0.2)
            if not g.is_empty:
                feats.append((g, f["properties"]))
        return feats, d["source"]
    # a lot wholly inside counts without working out the overlap (most of them, for the big surfaces); only edges need the sum
    def cover(g, pg, lot):
        if pg.contains(lot):
            return lot.area
        return g.intersection(lot).area if pg.intersects(lot) else 0.0

    kinds, kind_at, groups = [], {}, []
    found = {k: [set() for _ in v] for k, v in shapes.items()}
    sources = {}
    for ds, (group, how) in LAYERS.items():
        feats, src = load(ds)
        sources[ds] = src
        if group not in groups:
            groups.append(group)
        geoms = [g.buffer(how) if how != "area" else g for g, _ in feats]
        preps = [prep(g) for g in geoms]
        tree = STRtree(geoms)
        for which, items in shapes.items():
            for i, lot in enumerate(items):
                if lot is None:
                    continue
                for j in tree.query(lot):
                    g = geoms[j]
                    if how == "area":
                        if cover(g, preps[j], lot) < min(10, 0.01 * lot.area):
                            continue
                    elif not preps[j].intersects(lot):
                        continue
                    key = (group, name_of(ds, feats[j][1]))
                    if key not in kind_at:
                        kind_at[key] = len(kinds); kinds.append([groups.index(group), key[1]])
                    found[which][i].add(kind_at[key])

    # the ward and the neighbourhood plan (and its precinct and sub-precinct) that cover most of the lot
    def most(ds, field):
        feats, src = load(ds)
        sources[ds] = src
        names = []
        geoms = [g for g, _ in feats]
        preps = [prep(g) for g in geoms]
        tree = STRtree(geoms)
        out = {}
        for which, items in shapes.items():
            col = []
            for lot in items:
                best, best_a = None, 0.0
                if lot is not None:
                    for j in tree.query(lot):
                        a = cover(geoms[j], preps[j], lot)
                        if a > best_a and a >= 0.2 * lot.area:
                            best, best_a = field(feats[j][1]), a
                if best and best not in names:
                    names.append(best)
                col.append(names.index(best) + 1 if best else 0)
            out[which] = col
        return names, out

    wards, ward_of = most("ward-boundaries", lambda p: title(clean(p.get("ward"))))
    plans, plan_of = most(OV + "neighbourhood-plan-boundaries", lambda p: clean(p.get("lp")))
    precs, prec_of = most(OV + "neighbourhood-plan-precincts", lambda p: clean(p.get("lp_prec")) + (f" ({clean(p.get('lp_prec_code'))})" if clean(p.get("lp_prec_code")) else ""))
    subs, sub_of = most(OV + "neighbourhood-plan-sub-precincts", lambda p: clean(p.get("lp_sub_prec")) + (f" ({clean(p.get('lp_sub_prec_code'))})" if clean(p.get("lp_sub_prec_code")) else ""))

    # sorted by group then name, so a lot's list reads in the City Plan's order; a lot's whole row is stored once and shared ("combos")
    order = sorted(range(len(kinds)), key=lambda k: (kinds[k][0], kinds[k][1]))
    remap = {old: new for new, old in enumerate(order)}
    kinds = [kinds[k] for k in order]
    combos, combo_at, P = [], {}, {"v": 1}
    for which in ("lots", "strata"):
        col = []
        for i in range(len(shapes[which])):
            row = (ward_of[which][i], plan_of[which][i], prec_of[which][i], sub_of[which][i], *sorted(remap[k] for k in found[which][i]))
            if row not in combo_at:
                combo_at[row] = len(combos); combos.append(list(row))
            col.append(combo_at[row])
        P[which] = col
    P.update({"groups": groups, "kinds": kinds, "wards": wards, "plans": plans, "precincts": precs, "subPrecincts": subs, "combos": combos})
    json.dump(P, open(os.path.join(OUT, "planning.json"), "w"), separators=(",", ":"))

    index["sources"]["planning"] = {"dataset": "Brisbane City Plan 2014 overlays and Local Government Infrastructure Plan (" + str(len(LAYERS)) + " layers)",
                                    "asAt": max((s.get("modified") or "")[:10] for s in sources.values()), "licence": "CC BY 4.0"}
    index["sources"]["wards"] = {"dataset": "ward-boundaries", "asAt": (sources["ward-boundaries"].get("modified") or "")[:10], "licence": sources["ward-boundaries"].get("licence")}
    index["planning"] = {ds: (s.get("modified") or "")[:10] for ds, s in sources.items()}
    json.dump(index, open(os.path.join(OUT, "index.json"), "w"), indent=1)
    n = [len(found["lots"][i]) for i in range(len(shapes["lots"]))]
    print(f"planning.json {os.path.getsize(os.path.join(OUT, 'planning.json')) / 1024:.0f} KB: {len(kinds)} overlay items in {len(groups)} groups, "
          f"{len(combos)} combinations, lots with none {n.count(0)}, most {max(n)}, average {sum(n) / len(n):.1f}; wards {wards}; plans {plans}")


if __name__ == "__main__":
    main(sys.argv[1])
