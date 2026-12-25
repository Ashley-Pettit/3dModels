"""Check each built Explore entry and its service-worker update stamp."""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path


class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.base = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta" and "name" in attrs:
            self.meta[attrs["name"]] = attrs.get("content")
        elif tag == "base":
            self.base = attrs.get("href")


def check(site, revision):
    for town, slug in (("inverloch", "inv"), ("moorooka", "moo"), ("logan", "logan")):
        route = site / town / "explore"
        head = Head()
        head.feed((route / "index.html").read_text(encoding="utf-8").split("</head>", 1)[0])
        stamp = json.loads((route / "version.json").read_text(encoding="utf-8"))["build"]
        if (head.base != "../../" or not stamp or head.meta.get("an-build") != stamp
                or head.meta.get("an-explore") != slug or head.meta.get("an-commit") != revision[:7]):
            raise SystemExit(f"Incorrect Explore entry or revision in {route}")
        # (a stale copy sends itself to the live page before the town opens: STALE_GUARD in build.py)
        top = (route / "index.html").read_text(encoding="utf-8").split("</head>", 1)[0]
        if top.count('id="anFresh"') != 1 or not str(head.meta.get("an-at", "")).isdigit() or top.index('id="anFresh"') > 4000:
            raise SystemExit(f"Missing the stale page check at the top of {route}")
        # (each ask for version.json says &g=1, or sw.js takes the page for an old copy and loads it twice)
        for asked in (route, site / "beta" / town):
            page = (asked / "index.html").read_text(encoding="utf-8")
            if len(re.findall(r'new URL\("version\.json"', page)) != page.count('&g=1"') + page.count("&g=1`"):
                raise SystemExit(f"A version.json request without &g=1 in {asked} (sw.js, rescue)")
        print(f"{town}/explore verified at {revision[:7]}")

        for channel_route in (route, site / "beta" / town):
            page = (channel_route / "index.html").read_text(encoding="utf-8")
            header, body = page.split("</head>", 1)
            if town != "inverloch":
                if "inv-model-preload" in header:
                    raise SystemExit(f"Unexpected Inverloch preload in {channel_route}")
                continue
            # Match the URLs used by this channel's host, including versioned beta filenames.
            config = next(line for line in body.splitlines() if 'lib: "InverlochModel"' in line)
            script = re.search(r'src: TOWN3D \+ "([^"]+)"', config)[1]
            town_map = re.search(r'pre: \["([^"]+)"', config)[1]
            for asset, kind in ((script, "script"), (town_map, "fetch")):
                if f'["{asset}", "{kind}"]' not in header or not (site / "town3d" / asset.split("?")[0]).is_file():
                    raise SystemExit(f"Missing {kind} preload or file for {asset} in {channel_route}")


def check_weather_scene_routes(site):
    # (every town's Explore page leaves them out since 13 December 2026, not only Inverloch's)
    direct = ("inverloch/explore", "moorooka/explore", "logan/explore", "beta/inverloch")
    full = ("", "beta", "inverloch", "inverloch/rex", "beta/moorooka", "beta/logan")
    for route in direct + full:
        body = (site / route / "index.html").read_text(encoding="utf-8")
        for constructor in ("W.drive = drv;", "W.driveInv = iv;", "W.mooBowls = bowls;"):
            if (constructor in body) != (route in full):
                raise SystemExit(f"Unexpected weather scene packaging in /{route}/: {constructor}")


if __name__ == "__main__":
    site = Path(sys.argv[1])
    check(site, sys.argv[2])
    check_weather_scene_routes(site)
