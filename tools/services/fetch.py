#!/usr/bin/env python3
"""Download the source data for Explore Logan's Services and site check layers into a cache folder (not committed).

Usage: python3 tools/services/fetch.py RAW_DIR

Sources (all public, see town3d/logan/services/README.md for licences):
  - Logan City Council open data: Water Information, Sewerage Information, LCC Stormwater Infrastructure
  - Logan City Council open data, for the site check (tools/services/site.py): Property Report (LPS2015 v9.2), Easements,
    Undecided Development Applications (without the applicants' names: that field is never asked for)
  - Queensland Government: petroleum pipeline licences
  - Geoscience Australia: National Electricity Infrastructure (KMZ)
A layer already in RAW_DIR is left alone, so delete a file there to fetch it again.
"""
import html
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor

LCC = "https://services5.arcgis.com/ZUCWDRj8F77Xo351/arcgis/rest/services/"
QLD = "https://spatial-gis.information.qld.gov.au/arcgis/rest/services/"
GA_KMZ = "https://d28rz98at9flks.cloudfront.net/150022/150022_05_1.kmz"
BOX = (152.775, -27.965, 153.315, -27.56)  # the Logan model's box (map.json meta.bbox): west, south, east, north
LAYERS = {
    "water_pipes": (LCC + "Water%20Information/FeatureServer/8", "Asset_ID,USE_,DIAMETER_mm,MATERIAL,CONSTRUCTIONDATE,OWNER,STATUS", False),
    "water_hydrants": (LCC + "Water%20Information/FeatureServer/3", "Asset_ID,USE_,DIAMETER_mm,STATUS", False),
    "water_valves": (LCC + "Water%20Information/FeatureServer/11", "Asset_ID,USE_,TYPE,DIAMETER_mm,STATUS", False),
    "water_reservoirs": (LCC + "Water%20Information/FeatureServer/12", "Asset_ID,VOLUME_m3,STATUS,Assetic_Asset_Name,Operational_State,CONSTRUCTIONDATE", False),
    "water_facilities": (LCC + "Water%20Information/FeatureServer/5", "Asset_ID,USE_,STATUS,CONSTRUCTIONDATE", False),
    "sewer_gravity": (LCC + "Sewerage%20Information/FeatureServer/1", "Asset_ID,USE_,DIAMETER_mm,MATERIAL,US_INVERTLEVEL_m,DS_INVERTLEVEL_m,CONSTRUCTIONDATE,OWNER,STATUS", False),
    "sewer_pressure": (LCC + "Sewerage%20Information/FeatureServer/4", "Asset_ID,USE_,DIAMETER_mm,MATERIAL,CONSTRUCTIONDATE,OWNER,STATUS", False),
    "sewer_holes": (LCC + "Sewerage%20Information/FeatureServer/2", "Asset_ID,USE_,DIAMETER_mm,INVERTLEVEL_m,STATUS", False),
    "sewer_facilities": (LCC + "Sewerage%20Information/FeatureServer/3", "Asset_ID,USE_,INVERTLEVEL_m,CATCHMENTPS,STATUS", False),
    "storm_drains": (LCC + "LCC_Stormwater_Infrastructure/FeatureServer/15", "Asset_ID,Owner,Construction_Date,Culvert_Use,US_InvertLevel_m,DS_Invert_Level_m,Diameter_mm,Material,Height_mm,Width_mm,Cells", False),
    "storm_surface": (LCC + "LCC_Stormwater_Infrastructure/FeatureServer/14", "Asset_ID,Owner,Construction_Date,Type,Drain_Shape,Lining_Material,Lined_Width_m", False),
    "storm_pits": (LCC + "LCC_Stormwater_Infrastructure/FeatureServer/12", "Asset_ID,Owner,Usage,Inlet_Type,Invert_Level_m,Surface_Level_m,Depth_m,Construction_Date", False),
    "storm_headwalls": (LCC + "LCC_Stormwater_Infrastructure/FeatureServer/11", "Asset_ID,Owner,Type,Construction_Date", False),
    "storm_gpts": (LCC + "LCC_Stormwater_Infrastructure/FeatureServer/13", "Asset_ID,Owner,Type,Function_1,Construction_Date", False),
    "storm_wsud": (LCC + "LCC_Stormwater_Infrastructure/FeatureServer/17", "Asset_ID,Owner,Treatment_Measure,Function_1,Construction_Date", False),
    # the site check (site.py). "lots" asks for the property report's own fields and its overlay flags, not their 80 text columns
    "lots": (LCC + "Property_Report_LPS2015/FeatureServer/0", "*lots", False),
    "easements": (LCC + "AGOL_Easements/FeatureServer/0", "Lot_plan,Area_sqm", False),
    "da_undecided": (LCC + "Logan_City_Undecided_Development_Applications/FeatureServer/0",
                     "Application_Number,Application_Amendment,Application_Lodgement_Date,Application_Description,Application_Status,Application_Development_Type_De,"
                     "Application_Assessment_Category,Application_Decision_Due_Date,Application_Property_Lot_Plan,Application_Property_Address,Latitude,Longitude,PDonline_Link", False),
    "gas_ppl": (QLD + "Economy/CurrentQldResourceAuthorities/MapServer/180", "displayname,permitname,permitstatus,authorisedholdername,permitpurpose,permitminerals", True),
}
UA = {"User-Agent": "explore-logan-services-build"}


def call(url, data=None, tries=5):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, data=urllib.parse.urlencode(data).encode() if data else None, headers=UA)
            with urllib.request.urlopen(req, timeout=120) as r:
                d = json.load(r)
            if "error" in d:
                raise RuntimeError(str(d["error"])[:200])
            return d
        except Exception:
            if k == tries - 1:
                raise
            time.sleep(2 + 3 * k)


def fetch_layer(raw, name):
    url, fields, boxed = LAYERS[name]
    out = os.path.join(raw, name + ".json")
    if os.path.exists(out):
        return "cached"
    q = {"where": "1=1", "returnIdsOnly": "true", "f": "json"}
    if boxed:
        q.update(geometry=",".join(map(str, BOX)), geometryType="esriGeometryEnvelope", inSR="4326", spatialRel="esriSpatialRelIntersects")
    ids = sorted(call(url + "/query", q).get("objectIds") or [])
    info = call(url + "?f=json")
    edited = (info.get("editingInfo") or {}).get("dataLastEditDate")
    step = 1000
    if fields == "*lots":
        flags = [f["name"] for f in info["fields"] if re.fullmatch(r"(OM|LGIP)_\d{4}[A-Z](_Linear)?", f["name"])]
        fields = ",".join(["Formatted_Lot_Plan", "Formatted_Address", "Area_sqm", "Zone", "Precinct", "LP", "LP_PREC", "Division", "Address_Type"] + flags)
        step = 500

    def chunk(i):
        return call(url + "/query", {"objectIds": ",".join(map(str, ids[i:i + step])), "outFields": fields, "outSR": "4326",
                                     "geometryPrecision": "6", "returnGeometry": "true", "f": "json"}).get("features", [])

    feats = []
    with ThreadPoolExecutor(4 if step == 500 else 3) as ex:
        for part in ex.map(chunk, range(0, len(ids), step)):
            feats.extend(part)
    if len(feats) != len(ids):
        raise RuntimeError(f"{name}: got {len(feats)} of {len(ids)}")
    json.dump({"source": url, "fetched": time.strftime("%Y-%m-%d"), "edited": edited, "features": feats}, open(out + ".tmp", "w"), separators=(",", ":"))
    os.replace(out + ".tmp", out)
    return f"{len(feats)} features"


def fetch_overlay_names(raw):
    """Council's own words for each overlay flag of the property report (its OM_Text_ and LGIP_Text_ columns), one lot's worth each."""
    out = os.path.join(raw, "lot_overlay_names.json")
    if os.path.exists(out):
        return "cached"
    url = LAYERS["lots"][0]
    flags = [f["name"] for f in call(url + "?f=json")["fields"] if re.fullmatch(r"(OM|LGIP)_\d{4}[A-Z]", f["name"])]
    names = {}
    for k in flags:
        tf = k.replace("_", "_Text_", 1)
        d = call(url + "/query", {"where": f"{k}=1", "outFields": tf, "returnGeometry": "false", "resultRecordCount": "1", "f": "json"})
        names[k] = ((d.get("features") or [{}])[0].get("attributes") or {}).get(tf) or ""
        names[k] = names[k].strip()
    json.dump(names, open(out, "w"), indent=0)
    return f"{sum(1 for v in names.values() if v)} of {len(flags)} named"


def fetch_power(raw):
    """Geoscience Australia's national KMZ: keep the lines, substations and power stations that touch the model's box."""
    out = os.path.join(raw, "ga_power.json")
    if os.path.exists(out):
        return "cached"
    kmz = os.path.join(raw, "ga_electricity.kmz")
    if not os.path.exists(kmz):
        with urllib.request.urlopen(urllib.request.Request(GA_KMZ, headers=UA), timeout=300) as r, open(kmz, "wb") as f:
            f.write(r.read())
    s = zipfile.ZipFile(kmz).read("doc.kml").decode("utf-8", "replace")

    def attrs(desc):
        cells = [html.unescape(re.sub(r"<[^>]+>", "", c)).strip() for c in re.findall(r"<td>(.*?)</td>", desc, re.S)]
        a, i = {}, 0
        while i + 1 < len(cells):
            if re.fullmatch(r"[A-Z_0-9]{2,}", cells[i]):
                a[cells[i]] = None if cells[i + 1] in ("<Null>", "") else cells[i + 1]
                i += 2
            else:
                i += 1
        return a

    inbox = lambda lon, lat: BOX[0] <= lon <= BOX[2] and BOX[1] <= lat <= BOX[3]
    res = {"source": GA_KMZ, "fetched": time.strftime("%Y-%m-%d"), "lines": [], "substations": [], "stations": []}
    for pm in re.finditer(r"<Placemark[^>]*>(.*?)</Placemark>", s, re.S):
        p = pm.group(1)
        parts = [[tuple(map(float, c.split(",")[:2])) for c in blk.split()] for blk in re.findall(r"<coordinates>(.*?)</coordinates>", p, re.S)]
        if not any(inbox(*c) for part in parts for c in part):
            continue
        d = re.search(r"<description>(.*?)</description>", p, re.S)
        a = {k: v for k, v in (attrs(d.group(1)) if d else {}).items()
             if v is not None and k not in ("SHAPE", "DESCRIPTION", "GA_GUID", "X_COORDINATE", "Y_COORDINATE", "SHAPE_Length")}
        kind = (a.get("FEATURETYPE") or "").lower()
        if "line" in kind:
            res["lines"].append({"a": a, "parts": parts})
        elif "substation" in kind:
            res["substations"].append({"a": a, "at": parts[0][0]})
        else:
            res["stations"].append({"a": a, "at": parts[0][0]})
    json.dump(res, open(out, "w"), separators=(",", ":"))
    return f"{len(res['lines'])} lines, {len(res['substations'])} substations, {len(res['stations'])} power stations"


if __name__ == "__main__":
    raw = sys.argv[1] if len(sys.argv) > 1 else "/tmp/logan-services-raw"
    os.makedirs(raw, exist_ok=True)
    for n in LAYERS:
        t = time.time()
        print(n, fetch_layer(raw, n), f"{time.time() - t:.0f}s", flush=True)
    print("lot_overlay_names", fetch_overlay_names(raw), flush=True)
    print("ga_power", fetch_power(raw), flush=True)
