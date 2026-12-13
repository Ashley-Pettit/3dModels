#!/usr/bin/env python3
"""Build Explore's Phone towers layer (Moorooka and Logan) from the ACMA's Register of Radiocommunications Licences.

Usage: python3 tools/towers/build.py SPECTRA_RRL_ZIP [TOWN ...]   (TOWN: moorooka, logan, inverloch; all three if none is named)

SPECTRA_RRL_ZIP is the ACMA's daily extract of the register, spectra_rrl.zip (about 70 MB). The ACMA's own web addresses for it
(web.acma.gov.au) may refuse a download from a server; the copy the ACMA's Offline RRL page uses is
https://cdn.acma.gov.au/rrl/spectra_rrl.zip, and https://cdn.acma.gov.au/rrl/datetime-of-extract.txt gives its date.

A phone tower here is a site in the register where a mobile network (Telstra, Optus, TPG or nbn) has a device registered under one of
its spectrum licences. For each site it keeps where it is, the register's name for it, which networks are on it, which of them have
5G there (a device in the 3.4 GHz or 26 GHz band, which only 5G uses in Australia), and the highest antenna there (metres above the
ground, as registered). Nothing else is kept: no licence, client or contact details. Writes:
  town3d/moorooka/council/towers.json   (and its date into index.json there)
  town3d/logan/services/towers.json     (and the Phone towers theme into index.json there)
  town3d/inverloch/services/towers.json (and the Phone towers theme into index.json there; Ash, 12 December 2026: Inverloch's
                                          Layers to have the phone towers too)

Licence: the ACMA's licence to use the register allows using, adapting and distributing what is made from it, with the words
"Based on Australian Communications and Media Authority information" (both towns' apps say so wherever the towers show).
"""
import csv
import io
import json
import os
import re
import sys
import zipfile

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
NETS = [("Telstra", r"^TELSTRA"), ("Optus", r"^OPTUS MOBILE|^SINGTEL OPTUS"), ("TPG", r"^VODAFONE|^TPG|^MOBILE JV"), ("nbn", r"^NBN CO")]
FIVE_G = {"3.4 GHz Band", "26 GHz Band"}


def towns():
    mo = json.load(open(os.path.join(ROOT, "town3d", "moorooka", "town.json")))["meta"]
    lo = json.load(open(os.path.join(ROOT, "town3d", "logan", "map.json")))["meta"]
    iv = json.load(open(os.path.join(ROOT, "town3d", "town.json")))["meta"]
    return [("moorooka", mo, 1650, 1650, os.path.join(ROOT, "town3d", "moorooka", "council")),
            ("logan", lo, lo["size"][0] / 2, lo["size"][1] / 2, os.path.join(ROOT, "town3d", "logan", "services")),
            ("inverloch", iv, iv["size"][0] / 2, iv["size"][1] / 2, os.path.join(ROOT, "town3d", "inverloch", "services"))]


def rows(z, name):
    with z.open(name) as f:
        yield from csv.DictReader(io.TextIOWrapper(f, encoding="latin-1", newline=""))


def main(path, only=()):
    z = zipfile.ZipFile(path)
    T = [t for t in towns() if not only or t[0] in only]
    sites = {}
    for r in rows(z, "site.csv"):
        try:
            la, lo = float(r["LATITUDE"]), float(r["LONGITUDE"])
        except ValueError:
            continue
        for name, M, hx, hz, _ in T:
            x, zz = (lo - M["origin"][0]) * M["metresPerDegree"][0], -(la - M["origin"][1]) * M["metresPerDegree"][1]
            if abs(x) <= hx and abs(zz) <= hz:
                sites[r["SITE_ID"]] = {"town": name, "x": x, "z": zz, "name": r["NAME"].strip(), "nets": 0, "g5": 0, "h": 0}
    nets = {}
    for r in rows(z, "client.csv"):
        for i, (_, rx) in enumerate(NETS):
            if re.search(rx, r["LICENCEE"].strip(), re.I):
                nets[r["CLIENT_NO"]] = i
    lic = {}
    for r in rows(z, "licence.csv"):
        if r["LICENCE_TYPE_NAME"] == "Spectrum" and r["CLIENT_NO"] in nets:
            lic[r["LICENCE_NO"]] = (nets[r["CLIENT_NO"]], r["LICENCE_CATEGORY_NAME"])
    for r in rows(z, "device_details.csv"):
        s = sites.get(r["SITE_ID"])
        L = lic.get(r["LICENCE_NO"])
        if not s or not L:
            continue
        net, band = L
        s["nets"] |= 1 << net
        if band in FIVE_G and NETS[net][0] != "nbn":
            s["g5"] |= 1 << net
        try:
            h = float(r["HEIGHT"] or 0)
        except ValueError:
            h = 0
        if 0 < h <= 300:
            s["h"] = max(s["h"], h)
    try:
        stamp = z.read("README.TXT").decode("latin-1")
    except KeyError:
        stamp = ""
    info = z.getinfo("site.csv").date_time
    as_at = "%04d-%02d-%02d" % info[:3]
    for name, M, hx, hz, out in T:
        mine = sorted((s for s in sites.values() if s["town"] == name and s["nets"]), key=lambda s: (round(s["z"]), round(s["x"])))
        data = {"v": 1, "asAt": as_at, "source": "ACMA, Register of Radiocommunications Licences",
                "attribution": "Based on Australian Communications and Media Authority information",
                "nets": [n for n, _ in NETS],
                "sites": [[round(s["x"] * 10), round(s["z"] * 10), round(s["h"]), s["nets"], s["g5"], s["name"]] for s in mine]}
        json.dump(data, open(os.path.join(out, "towers.json"), "w"), separators=(",", ":"))
        idx_path = os.path.join(out, "index.json")
        idx = json.load(open(idx_path))
        if name == "moorooka":
            idx.setdefault("sources", {})["towers"] = {"dataset": data["source"], "asAt": as_at, "licence": data["attribution"]}
        else:
            themes = [t for t in idx["themes"] if t["id"] != "m"]
            themes.append({"id": "m", "name": "Phone towers", "source": data["source"] + " (" + data["attribution"] + ")", "asAt": as_at, "built": as_at})
            idx["themes"] = themes
        if name == "moorooka":
            json.dump(idx, open(idx_path, "w"), indent=1)  # (as tools/council writes it)
        else:
            json.dump(idx, open(idx_path, "w"), separators=(",", ":"))
        by = {n: sum(1 for s in mine if s["nets"] >> i & 1) for i, (n, _) in enumerate(NETS)}
        print(f"{name}: {len(mine)} sites {by}, 5G sites {sum(1 for s in mine if s['g5'])}, as at {as_at}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2:])
