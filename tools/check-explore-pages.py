"""Check each built Explore entry and its service-worker update stamp."""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin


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
        # (it asks for its own version.json, from here or from "/" at the town's own address, where the page is the same one. The front page's never matches it: "the map just updated", when it hadn't)
        own = head.meta.get("an-version") or ""
        for at in (f"https://x/{town}/explore/", "https://x/"):
            if urljoin(at, own) != f"https://x/{town}/explore/version.json":
                raise SystemExit(f"{route} asks {own} for its version, which isn't its own at {at}")
        # (each ask for version.json says &g=1, or sw.js takes the page for an old copy and loads it twice)
        for asked in (route, site / "beta" / town):
            page = (asked / "index.html").read_text(encoding="utf-8")
            if len(re.findall(r'"version\.json", (?:L|location)\.href', page)) != page.count('&g=1"') + page.count("&g=1`"):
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


def check_app_ids(site):
    """Each town, and anything else that can be an app, is an app of its own at prime3d.au: with one id between them, opening a second one turned the first into it (30 December 2026)."""
    ids = {}
    for f in sorted(site.rglob("manifest.webmanifest")):
        where = f.relative_to(site).parent.as_posix()
        if where != ".":  # (the front page's isn't linked from Rod's town picker, which is what's there)
            ids.setdefault(urljoin("https://x/", json.loads(f.read_text(encoding="utf-8"))["id"]), []).append(where.removesuffix("/explore"))
    for app_id, there in ids.items():
        if app_id == "https://x/" or len({{"moorooka-ai": "hey-moorooka"}.get(w, w) for w in there}) != 1:
            raise SystemExit(f"{' and '.join(there)} would be the one app, {app_id}")
    # (at its own address a town keeps the id it's always had there, or everyone who has it as an app would be offered it again)
    for town in ("inverloch", "moorooka"):
        for page in (site / town, site / town / "explore"):
            head = (page / "index.html").read_text(encoding="utf-8").split("</head>", 1)[0]
            way = page.relative_to(site).as_posix()
            if json.loads((page / "own.webmanifest").read_text(encoding="utf-8"))["id"] != "./" or f'<link rel="manifest" href="{way}/manifest.webmanifest"><script>if (location.hostname === "{town}.prime3d.au") document.currentScript.previousElementSibling.href = "{way}/own.webmanifest";</script>' not in head:
                raise SystemExit(f"{way} at its own address isn't the app it was")
    print(f"{len(ids)} apps, each with an id of its own")


def check_moorooka_prime(site):
    """Moorooka Prime can be found: its name, its own address, a page small enough for Google to read, and the list of what there is (27 December 2026)."""
    home, town = "https://moorooka.prime3d.au/", (site / "moorooka" / "explore" / "index.html").read_text(encoding="utf-8").split("</head>", 1)[0]
    front = (site / "moorooka-prime" / "index.html").read_text(encoding="utf-8")
    for page, address in ((town, home), (front, f"{home}moorooka-prime/")):
        if "<title>Moorooka Prime" not in page or f'<link rel="canonical" href="{address}">' not in page or f'property="og:url" content="{address}"' not in page or "noindex" in page or page.count("application/ld+json") != 1:
            raise SystemExit(f"{address} doesn't say what it's called or where it is")
        card = re.search(r'property="og:image" content="' + re.escape(home) + r"([^?\"]+)", page)
        if not card or not (site / card[1]).is_file():
            raise SystemExit(f"{address} has no picture for a shared link")
    if len(front.encode()) > 1_500_000 or "__COMMIT__" in front:
        raise SystemExit("The front page is too big for Google, or has no version")
    for asset in re.findall(r'(?:src|href)="((?!https?:|#|data:|mailto:)[^"?#]+)', front):
        found = site / "moorooka-prime" / asset
        if not (found / "index.html" if asset.endswith("/") else found).is_file():
            raise SystemExit(f"The front page links to {asset}, which isn't there")
    listed, robots = re.findall(r"<loc>([^<]+)</loc>", (site / "sitemap.xml").read_text(encoding="utf-8")), (site / "robots.txt").read_text(encoding="utf-8")
    if listed != [home, f"{home}moorooka-prime/", INVERLOCH] or any(f"Sitemap: {h}sitemap.xml\n" not in robots for h in (home, INVERLOCH)) or "Disallow: /" in robots:
        raise SystemExit("robots.txt or sitemap.xml isn't right")
    for poster in ("moorooka-prime/moorooka-prime-poster.pdf", "inverloch-prime/inverloch-prime-poster.pdf"):
        if not (site / poster).is_file() or (site / poster).read_bytes()[:4] != b"%PDF":
            raise SystemExit(f"{poster} isn't there to print")
    print("Moorooka Prime can be found: its name, address, front page and sitemap verified")


INVERLOCH = "https://inverloch.prime3d.au/"


def check_inverloch_prime(site):
    """Every page of Inverloch's that Google or a shared link looks at goes by Inverloch Prime and its own address, with a picture that's there (27 December 2026: they said Coastline News, on github.io)."""
    places = json.loads((Path(__file__).resolve().parent.parent / "local" / "inv" / "places.json").read_text(encoding="utf-8"))["places"]
    pages = {"inverloch": "", "inverloch/explore": "", **{f"inverloch/{kind}": f"inverloch/{kind}/" for kind in ("rex", "prime", "join", "view", "race", "help")}, "inverloch/3d": "inverloch/prime/", **{p["slug"]: f"{p['slug']}/" for p in places}}
    for route, address in pages.items():
        head = (site / route / "index.html").read_text(encoding="utf-8").split("</head>", 1)[0]
        said, home = dict(re.findall(r'<meta property="og:(site_name|url|image)" content="([^"]*)"', head)), re.findall(r'<link rel="canonical" href="([^"]*)"', head)
        if said.get("site_name") != "Inverloch Prime" or said.get("url") != INVERLOCH + address or any(h != INVERLOCH + address for h in home):
            raise SystemExit(f"/{route}/ doesn't go by Inverloch Prime and {INVERLOCH}{address}: {said} {home}")
        card = said.get("image", "")
        if not card.startswith(INVERLOCH) or not (site / card[len(INVERLOCH):].split("?")[0]).is_file() or f'name="twitter:image" content="{card}"' not in head:
            raise SystemExit(f"/{route}/ has no picture for a shared link: {card}")
        if not address:  # (what Google lists)
            about = re.findall(r'<script type="application/ld\+json">(.*?)</script>', head, re.S)
            if "<title>Inverloch Prime: " not in head or "noindex" in head or len(home) != 1 or len(about) != 1 or {(q["name"], q["url"]) for q in json.loads(about[0])["@graph"]} != {("Inverloch Prime", INVERLOCH)}:
                raise SystemExit(f"/{route}/ doesn't tell Google what it is")
    print(f"Inverloch Prime can be found: its name, address and picture verified on {len(pages)} pages")


def check_version_numbers(site):
    """Every file a town fetches has a version number in its address, so nobody's browser plays on with its copy of the old one (27 December 2026: see UNNUMBERED in build.py)."""
    asked = re.compile(r'(?:new URL\(|from |import\()\s*["\'`](\.{0,2}/?[\w./-]+\.(?:mjs|js|json))["\'`]')
    pages = [site / route / "index.html" for route in ("inverloch/explore", "moorooka/explore", "logan/explore", "beta/inverloch")]
    bare = {f"{f.relative_to(site)}: {name}" for f in [*pages, *(site / "town3d").glob("*.mjs")] for name in asked.findall(f.read_text(encoding="utf-8")) if name != "version.json"}
    if bare:
        raise SystemExit("No version number in the address (give it one, or put it in UNNUMBERED in build.py): " + ", ".join(sorted(bare)))
    print("Version numbers: every file a town fetches has one")


def check_first_paint(site):
    """The first thing you see, whichever link you came by, is the town's picture: never the old news page, nor a shared link's white card (Ash, 29 December 2026; tools/pages/first_paint.py)."""
    towns = {"inverloch": "Inverloch", "moorooka": "Moorooka", "logan": "Logan"}
    pages = ["", *towns, *(f"{t}/{r}" for t in towns for r in ("explore", "rex", "view", "join") if (site / t / r / "index.html").is_file()), "clock", "moorooka-square"]
    for route in pages:
        head, body = (site / route / "index.html").read_text(encoding="utf-8").split("</head>", 1)
        town = next((t for t in towns if route.startswith(t + "/") or route == t), "")
        app = "an-build" in head
        if app and ('id="exBoot"' not in head or 'id="home"' in body or 'id="dock"' in body):
            raise SystemExit(f"/{route}/ shows something else before the town")
        if not app and ("data-first" not in head or "externalhit" not in head):
            raise SystemExit(f"/{route}/ shows its card on the way to the town")
        if town != "logan" and ("url(\"data:image/webp;base64," not in head or "@keyframes exboot" not in head):
            raise SystemExit(f"/{route}/ doesn't have the town's picture in it")
        base = "" if app else "../" * (route.count("/") + 1)
        for asked in set(re.findall(r'(?:href="|url\(")([^"]*town3d/loading/[^"?]+)', head)):
            if not asked.startswith(base) or not (site / asked[len(base):]).is_file():
                raise SystemExit(f"/{route}/ asks for a picture that isn't there: {asked}")
    print(f"First paint: the town's picture on {len(pages)} pages")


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
    check_moorooka_prime(site)
    check_inverloch_prime(site)
    check_version_numbers(site)
    check_first_paint(site)
    check_app_ids(site)
