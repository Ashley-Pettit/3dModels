#!/usr/bin/env python3
"""Wrap app.html into a full web page for GitHub Pages.

app.html is written as a page body (the same file also runs as a private Claude
artifact). This adds the document head, home-screen icon and manifest.

Usage: python3 build.py SITE_DIR
"""
import hashlib
import html
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from tools.explore_collision import sync_preview
from tools.pages.own_town import own_town

site = sys.argv[1] if len(sys.argv) > 1 else "_site"
here = os.path.dirname(os.path.abspath(__file__))
app = open(os.path.join(here, "app.html"), encoding="utf-8").read()
sync_preview(app, "app.html")
# What a town fetches has a version number in its address (x.mjs?v=12), raised when the file changes, so a browser never carries on with its copy of the old one. These never had one: on 27 December 2026
# Rod saw the Lions' old shelter through the new one, because his browser had the new page and its copy of the old Soundshell file. So they're given one here, out of what's in them all together, as they
# fetch each other: change one and every one of them has a new address. tools/check-explore-pages.py stops a build that has one without
UNNUMBERED = ["glade-foreshore.mjs", "glade-soundshell.mjs", "glade-soundshell-mesh.json", "glade-walking.mjs", "glade-details.mjs", "glade-market.mjs", "glade-market-data.mjs",
              "eastern-foreshore.mjs", "pymble-picnic.mjs", "western-venus-stop-pair.mjs", "inverloch-rec-netball.mjs"]
unnumbered_v = hashlib.sha1(b"".join(open(os.path.join(here, "town3d", f), "rb").read() for f in UNNUMBERED)).hexdigest()[:8]


def numbered(text):
    return re.sub(r'"((?:\./)?(?:' + "|".join(re.escape(f) for f in UNNUMBERED) + r'))"', rf'"\1?v={unnumbered_v}"', text)


app = numbered(app)

m = re.search(r"<title>(.*?)</title>", app)
title = m.group(1) if m else "Awesome News"
# Public address, used for the link preview when someone shares the site.
repo = os.environ.get("GITHUB_REPOSITORY", "Ashley-Pettit/awesome-news")
owner, name = repo.split("/", 1)
site_url = os.environ.get("SITE_URL", f"https://{owner.lower()}.github.io/{name}/")
desc = "News that's all about you and what you're interested in. Customise your news feed, full articles, TV and listen modes. Optionally decrease negative news."
# A town people know by a name and an address of its own (Ash, 27 December 2026: "Help more people find moorooka prime"). Google and link previews had Moorooka's as "3D model of Moorooka" on
# github.io, so nobody looking for Moorooka Prime could find it, whichever address they'd been given. What's in here goes in its page's head (prime_head), on its shared links and its short links.
# front: its front page, which people and Google can both read (tools/moorooka/front_page.mjs makes it). share: its link preview's ?v=, up one with each new picture, or Facebook and Messages keep the old one
# place: where it is, for Google (schema.org), for a town with no front page to take that from. every: its plain page (/inverloch/) and its T-rex invite (/inverloch/rex/) go by them too. (Moorooka's
# still say Moorooka News, on github.io.) Inverloch's went in later the same day, when Ash asked how people could find it as well: it said Coastline News, and its home was github.io
PRIME = {"moo": {"name": "Moorooka Prime", "home": "https://moorooka.prime3d.au/", "front": "moorooka-prime", "share": 3,
                 "title": "Moorooka Prime: Moorooka, Brisbane, in 3D",
                 "desc": "Walk, drive and fly around Moorooka in 3D. Find your own street, ride a motorbike or be a bin chicken. Free, in your browser, with nothing to install.",
                 "alt": "A vet's sign beside the road in Moorooka Prime. It says: What do you call Moorooka in 3D? Moorooka Prime."},
         "inv": {"name": "Inverloch Prime", "home": "https://inverloch.prime3d.au/", "share": 5, "every": True,
                 "title": "Inverloch Prime: Inverloch, Victoria, in 3D",
                 "desc": "Walk, drive and fly around Inverloch in 3D. Visit the Rotary clock and the surf beach, or meet the local dinosaur. Free, in your browser, nothing to install.",
                 "alt": "Inverloch Prime: the Rotary clock and the war memorial on A'Beckett Street, in 3D.",
                 "place": {"@type": "Place", "name": "Inverloch", "address": {"@type": "PostalAddress", "addressLocality": "Inverloch", "addressRegion": "VIC", "postalCode": "3996", "addressCountry": "AU"},
                           "geo": {"@type": "GeoCoordinates", "latitude": -38.6338, "longitude": 145.728}, "sameAs": "https://en.wikipedia.org/wiki/Inverloch"}}}
# the key IndexNow knows the site by (indexnow.org: how Bing, DuckDuckGo and the rest are told a page is new). It's meant to be public: having it on the site is what shows the site's ours
INDEXNOW = "4324d7704e4815a26e62177ce304a310"
def prime_said(slug, town, picture):
    """What the town is, for Google (schema.org): what its front page says, or the same said here for a town without one."""
    if town.get("front"): return re.search(r'<script type="application/ld\+json">.*?</script>', (Path(here) / "local" / slug / "front" / "page.html").read_text(encoding="utf-8"), re.S)[0]
    goes_by = {"name": town["name"], "url": town["home"]}
    return '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": [
        {"@type": "WebSite", "@id": f'{town["home"]}#site', **goes_by, "inLanguage": "en-AU"},
        {"@type": ["WebApplication", "VideoGame"], "@id": f'{town["home"]}#town', **goes_by, "description": town["desc"], "image": picture, "inLanguage": "en-AU", "applicationCategory": "GameApplication", "operatingSystem": "Any",
         "browserRequirements": "A browser with WebGL", "gamePlatform": "Web browser", "playMode": ["SinglePlayer", "MultiPlayer"], "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": 0, "priceCurrency": "AUD"},
         "about": town["place"]}]}, separators=(",", ":")).replace("<", "\\u003c") + "</script>"
def prime_site(head, town):
    """The name a page's site goes by, in place of the news app's."""
    return re.sub(r'(<meta property="og:site_name" content=")[^"]*', lambda m: m[1] + html.escape(town["name"], quote=True), head, count=1)
def prime_head(head, slug, town, title, desc, url, picture, alt):
    """A page that opens the town, with the town's own name, address, words and picture in its head in place of title, desc, url, picture and alt. Each has to be there to be changed."""
    q, card = lambda x: html.escape(x, quote=True), f'{town["home"]}{brands[slug]["dir"]}/explore/explore-share.jpg'; said = prime_said(slug, town, card)
    pairs = [(f"<title>{title}</title>", f"<title>{q(town['title'])}</title>"), (f'"og:title" content="{title}"', f'"og:title" content="{q(town["title"])}"'), (f'"twitter:title" content="{title}"', f'"twitter:title" content="{q(town["title"])}"'),
             (desc, q(town["desc"])), (f'<link rel="canonical" href="{url}">', f'<link rel="canonical" href="{town["home"]}">\n{said}'), (f'"og:url" content="{url}"', f'"og:url" content="{town["home"]}"'),
             (picture, f'{card}?v={town["share"]}'), (alt, q(town["alt"]))]
    for old, new in pairs:
        assert old in head, f"the town page's head has no {old[:60]}"
        head = head.replace(old, new)
    return prime_site(head, town)
def share_page(site, title, desc, page, image, image_here, alt, button, go, extra, icons="../explore/", fixed=False):
    """A small page a shared link opens: the words and picture a message shows, then straight on to `go` with the link's own ?query
    (or `extra` if it has none; `fixed`: always `go` and `extra`, whatever a site has added to the link). Whatever fetches it for a preview
    stays on it (Messages calls itself facebookexternalhit)."""
    q = lambda x: html.escape(x, quote=True)
    return f"""<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{q(title)}</title>
<meta name="description" content="{q(desc)}">
<meta name="robots" content="noindex">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{q(site)}">
<meta property="og:title" content="{q(title)}">
<meta property="og:description" content="{q(desc)}">
<meta property="og:url" content="{q(page)}">
<meta property="og:image" content="{q(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{q(alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{q(title)}">
<meta name="twitter:description" content="{q(desc)}">
<meta name="twitter:image" content="{q(image)}">
<meta name="theme-color" content="#12324d">
<link rel="icon" type="image/png" href="{q(icons)}explore-icon.png?v=4">
<link rel="apple-touch-icon" href="{q(icons)}explore-icon.png?v=4">
<style>body{{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px 16px;box-sizing:border-box;background:radial-gradient(120% 90% at 50% 30%,#2b5f8a 0%,#12324d 55%,#0b1d2e 100%) fixed #12324d;color:#fff;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}}
main{{width:100%;max-width:560px;background:#fff;color:#1b1830;border-radius:22px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.35)}}
img{{display:block;width:100%;height:auto;aspect-ratio:1200/630;object-fit:cover}}div{{padding:18px 20px 22px}}h1{{margin:0 0 8px;font-size:1.35rem;line-height:1.25}}p{{margin:0 0 18px;color:#4a4560}}
a{{display:flex;justify-content:center;align-items:center;min-height:48px;border-radius:14px;background:#ffd36b;color:#1b1830;font-weight:800;text-decoration:none}}a:focus-visible{{outline:3px solid #1b1830;outline-offset:3px}}</style>
</head>
<body>
<main><img src="{q(image_here)}" alt="{q(alt)}"><div><h1>{q(title)}</h1><p>{q(desc)}</p><a id="go" href="{q(go + extra)}">{q(button)}</a></div></main>
<script>
var go = {json.dumps(go + extra) if fixed else json.dumps(go) + " + (location.search || " + json.dumps(extra) + ") + location.hash"};
// (how you came, in a word, so Ash can see what's bringing people: usageFrom in app.html. The link's own ?via=, such as a poster's, or the site you were on)
var from = (/[?&]via=([a-z]{{2,12}})(?![a-z])/i.exec(location.search) || [])[1] || (/[?&]fbclid=/.test(location.search) ? "facebook" : (/\\/\\/(?:[^\\/]*\\.)?(google|bing|duckduckgo|facebook|messenger|instagram|reddit|chatgpt|perplexity|claude|github)\\.[a-z.]+(?:[\\/:]|$)/i.exec(document.referrer) || [])[1]);
if (from && !/[?&]via=/.test(go)) go = go.replace(/(#.*)?$/, function (h) {{ return (go.indexOf("?") < 0 ? "?" : "&") + "via=" + from.toLowerCase() + h; }});
document.getElementById("go").href = go;
if (!/bot|crawl|spider|preview|externalhit/i.test(navigator.userAgent)) setTimeout(function () {{ location.replace(go); }}, 150);
</script>
</body>
</html>
"""


def app_body(source):
    body = re.sub(r"<title>.*?</title>\s*", "", source, count=1)
    body = re.sub(r'<meta name="claude:[^"]+"[^>]*>\s*', "", body)
    body = re.sub(r'<meta name="theme-color"[^>]*>\s*', "", body)  # the head sets light and dark colours
    # Awesome News shows the same Local news as the local apps when you pick their area (Moorooka, Inverloch).
    brands_file = Path(here) / "local" / "brands.json"
    if brands_file.is_file():
        areas = {b["region"]: {k: v for k, v in b["local"].items() if v and k != "only"}
                 for b in json.loads(brands_file.read_text(encoding="utf-8")).values() if b["region"] in ("moo", "inv")}
        assert body.count("const AREA_FEEDS = {};") == 1
        body = body.replace("const AREA_FEEDS = {};", f"const AREA_FEEDS = {json.dumps(areas)};")

    # The weather and drive views an admin kept from Explore ("Use this view for everyone").
    cams_file = Path(here) / "local" / "wxcams.json"
    if cams_file.is_file():
        assert body.count("const WX_CAMS = {};") == 1
        cams = json.loads(cams_file.read_text(encoding="utf-8"))
        body = body.replace("const WX_CAMS = {};", f"const WX_CAMS = {json.dumps(cams, separators=(',', ':'))};")
    return body


body = app_body(app)

# AN_COMMIT can identify the checked-out files more accurately than the original
# workflow trigger. Resolve it once for both the version label and patch notes.
revision = os.environ.get("AN_COMMIT") or os.environ.get("GITHUB_SHA")
if not revision:
    try:
        revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=here, stderr=subprocess.DEVNULL, text=True).strip()
    except (OSError, subprocess.CalledProcessError):
        revision = ""


# How many changes Patch notes goes back (Settings, About). It was 6, about an hour's worth on a busy day, so a change from that morning had already gone (Ash, 29 December 2026: "Can't see in change log", and "Yes" to more).
# 100 is a day or two, and about 30 KB of each page
PATCH_NOTES = 100


def patch_notes(commit):
    if not re.fullmatch(r"[0-9a-fA-F]{7,64}", commit) or not os.path.exists(os.path.join(here, ".git")):
        return []
    try:
        log = subprocess.check_output(
            ["git", "log", "--no-merges", f"-{PATCH_NOTES}", "-z", "--encoding=UTF-8", "--format=%H%x00%s%x00%b%x00%cI", commit, "--"],
            cwd=here, stderr=subprocess.DEVNULL, encoding="utf-8", errors="replace",
        )
    except (OSError, subprocess.CalledProcessError):
        return []
    notes = []
    fields = log.split("\0")
    for start in range(0, len(fields) - 3, 4):
        sha, subject, message, date = fields[start:start + 4]
        message = message.rstrip("\n")
        description, _, last_paragraph = message.rpartition("\n\n")
        if all(re.fullmatch(r"(?:Co-Authored-By|Claude-Session):[ \t]*\S.*", line, re.IGNORECASE)
               for line in last_paragraph.split("\n")):
            message = description.rstrip("\n")
        notes.append({"sha": sha, "subject": subject, "body": message, "date": date})
    return notes


patch_notes_marker = "<!-- EXPLORE_PATCH_NOTES -->"
patch_notes_script = ""
if patch_notes_marker in body:
    # Prevent a commit message from closing the script element inside the HTML parser.
    notes = json.dumps(patch_notes(revision), separators=(",", ":")).replace("<", "\\u003c")
    patch_notes_script = f'<script type="application/json" id="explore-patch-notes">{notes}</script>'

head = f"""<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{site_url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{title}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{site_url}">
<meta property="og:image" content="{site_url}icons/share-card.png?v=3">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Awesome News app icon and name">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{site_url}icons/share-card.png?v=3">
<meta name="theme-color" content="#1c3047" media="(prefers-color-scheme: light)">
<meta name="format-detection" content="telephone=no">
<meta name="theme-color" content="#1c3047" media="(prefers-color-scheme: dark)">
<!-- the 3D site is dark all the way to the phone's edges: Safari's bars top and bottom take the page's colour, rather than the news
     app's light grey (Ash, 16 November 2026: "The new version opens like this. I don't like it. Note header and footer") -->
<style>html, body {{ background: #13233a !important; }}</style>
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{title}">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="icons/favicon-64.png?v=3">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png?v=3">
<style>
:root{{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}}
body{{margin:0;font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}}
img{{max-width:100%}}
[hidden]{{display:none!important}}
</style>
</head>
<body>
"""

def inverloch_preloads(page_body):
    # Use the version that townModelLib will request, including on a renderer-only update.
    model = re.search(r'lib: "InverlochModel", src: TOWN3D \+ "([^"]+)"', page_body)
    if not model:
        raise ValueError("Cannot find the Inverloch renderer URL for the Explore head")
    town_map = re.search(r'place: "inv", pre: \["([^"]+)", "([^"]+)", "([^"]+)"\](?:, ground2k: "([^"]+)")?', page_body)
    if not town_map:
        raise ValueError("Cannot find the Inverloch road map, height and ground URLs for the Explore head")
    # the ground past the town's first edges (tools/inverloch/wider): its lists and its two pictures
    wider = dict(re.findall(r'(height|town|west|west2k|south): "([^"]+)"', (re.search(r"\n      wider: \{([^}]*)\}", page_body) or ["", ""])[1]))
    return """<script>
(() => {
  // A reload after switching towns restores the other town even on the Inverloch URL.
  try {
    if (performance.getEntriesByType("navigation")[0]?.type === "reload" &&
        ["moo", "logan"].includes(sessionStorage.getItem("an-ex-town"))) return;
  } catch {}
  // (the ground pictures are fetched, not shown as they are: town3d/ground-pack.mjs packs them for the graphics chip)
  const ground = matchMedia("(pointer: coarse)").matches ? GROUND_2K : GROUND;
  const wider = WIDER, west = matchMedia("(pointer: coarse)").matches ? wider.west2k : wider.west;
  for (const [file, type] of [[MODEL, "script"], [TOWN_MAP, "fetch"], [HEIGHT, "fetch"], [ground, "fetch"], [wider.town, "fetch"], [wider.height, "fetch"], [west, "fetch"], [wider.south, "fetch"]]) {
    if (!file) continue;
    const hint = document.createElement("link");
    hint.rel = "preload"; hint.as = type; hint.href = "town3d/" + file;
    if (type !== "script") hint.crossOrigin = "anonymous";
    if (type === "script") hint.id = "inv-model-preload";
    document.head.appendChild(hint);
  }
})();
</script>""".replace("WIDER", json.dumps(wider)).replace("MODEL", json.dumps(model[1])).replace("TOWN_MAP", json.dumps(town_map[1])).replace("HEIGHT", json.dumps(town_map[2])).replace("GROUND_2K", json.dumps(town_map[4] or "ground-2k.webp")).replace("GROUND", json.dumps(town_map[3]))


def library_preload(page_body):
    # three.js, asked for while the page is still coming in: the app only asks once its own script runs (bsLoadThree), and every town waits for it
    src = re.search(r'BS\.three = load\("(https://cdnjs[^"]+)"\)', page_body)
    if not src:
        raise ValueError("Cannot find the three.js address for the Explore head")
    return f'<link rel="preload" as="script" href="{src[1]}">\n'


def direct_explore_body(page_body):
    # The old weather and Listen scenes (bsBuild, BEGIN and END WEATHER_SCENES) are never built on this site, so every town's Explore page goes without them.
    # Keep them on full app and preview pages. (Ash, 13 December 2026: "Fix. Every page spends 0.6 to 1.2 seconds at start-up building weather views for all three
    # towns", and 27 December 2026: "Make this a blank screen to avoid loading unnecessary stuff")
    # (The beta still has just the one group, marked LISTEN_AND_BOWLS_WEATHER_SCENES)
    marks = re.findall(r"^    // (BEGIN|END) (?:LISTEN_AND_BOWLS_)?WEATHER_SCENES$", page_body, re.M)
    if not marks or marks != ["BEGIN", "END"] * (len(marks) // 2):
        raise ValueError("Expected matching BEGIN and END WEATHER_SCENES marks")
    return re.sub(r"^    // BEGIN ((?:LISTEN_AND_BOWLS_)?)WEATHER_SCENES\n.*?^    // END \1WEATHER_SCENES\n", "", page_body, flags=re.M | re.S)


# A build stamp: the app checks version.json against it and reloads itself when the site has a newer app
# (phones keep a home-screen app open for days without reloading).
# And a stale page never opens. A phone that throws the page away can bring back an old saved copy of it (Ash's iPhone, 24 December 2026: "Looks like
# crashed, went to old spinner. Then loaded old town": bd456ad, 17 days old). The app's own check (checkBuild) can't help: by the time it hears of
# the newer one the town is open, and then the new version waits for the next visit. So this asks first, from the top of the page, while the rest is
# still arriving, and goes to the live page if that was built later. Only while the loading screen's up, never once you're in the town; once for each
# version, so a slow-to-update server can't make it loop; and offline nothing comes back, so the saved copy still opens.
STALE_GUARD = """<script id="anFresh">(function () { try {
  var L = location, was = L.search, q = function (n) { var m = document.querySelector('meta[name="' + n + '"]'); return m ? m.content : ""; }, mine = q("an-build"), at = +q("an-at"), key = "an.freshFor:" + L.pathname;
  fetch(new URL("version.json", L.href).href + "?t=" + Date.now() + "&g=1", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (v) {
    if (!v || !v.build || v.build === mine || !(v.at > at)) return;
    if (document.readyState === "complete" && !document.querySelector("#exBoot, .ex-load")) return;
    if (sessionStorage.getItem(key) === v.build) return;
    sessionStorage.setItem(key, v.build);
    var s = new URLSearchParams(was); s.set("b", v.build); L.replace(L.pathname + "?" + s + L.hash);
  }).catch(function () {});
} catch (e) {} })();</script>
"""


def stamped(hd, bd, folder):
    build = hashlib.sha1((hd + bd).encode()).hexdigest()[:12]
    with open(os.path.join(folder, "version.json"), "w") as f:
        from datetime import datetime, timedelta, timezone
        now = datetime.now(timezone(timedelta(hours=10)))  # Brisbane time, shown to Rod and Ash
        at = int(now.timestamp())  # (which of two builds is the later: STALE_GUARD)
        json.dump({"build": build, "at": at}, f)
    built = f"{now.day} {now:%b %H:%M}"
    return hd.replace("<head>\n", f'<head>\n<meta name="an-build" content="{build}">\n<meta name="an-built" content="{built}">\n<meta name="an-commit" content="{revision[:7]}">\n<meta name="an-at" content="{at}">\n{STALE_GUARD}', 1)


os.makedirs(site, exist_ok=True)
index_body = body.replace(patch_notes_marker, patch_notes_script, 1)
with open(os.path.join(site, "index.html"), "w", encoding="utf-8") as f:
    f.write(stamped(head, index_body, site) + index_body.strip() + "\n</body>\n</html>\n")

# The beta: beta/app.html, at /beta/, sharing the same news, voice and icons (everything resolves from the main folder).
beta_src = os.path.join(here, "beta", "app.html")
if os.path.exists(beta_src):
    bapp = open(beta_src, encoding="utf-8").read()
    sync_preview(bapp, "beta/app.html")
    bapp = numbered(bapp)
    bbody = re.sub(r"<title>.*?</title>\s*", "", bapp, count=1)
    bbody = re.sub(r'<meta name="claude:[^"]+"[^>]*>\s*', "", bbody)
    bbody = re.sub(r'<meta name="theme-color"[^>]*>\s*', "", bbody)
    bhead = (head.replace("<head>\n", '<head>\n<base href="../">\n', 1)
                 .replace(f"<title>{title}</title>", f"<title>{title} Beta</title>")
                 .replace('<link rel="canonical"', '<meta name="robots" content="noindex">\n<link rel="canonical"'))
    os.makedirs(os.path.join(site, "beta"), exist_ok=True)
    # what the beta is, shown where the version goes (beta/LABEL, say "#96 4747ba4"), instead of the main app's commit
    blabel = open(os.path.join(here, "beta", "LABEL"), encoding="utf-8").read().strip() if os.path.exists(os.path.join(here, "beta", "LABEL")) else ""
    bstamp = (lambda h, b, d: re.sub(r'(<meta name="an-commit" content=")[^"]*"', lambda m: m.group(1) + blabel.replace('"', "") + '"', stamped(h, b, d))) if blabel else stamped
    with open(os.path.join(site, "beta", "index.html"), "w", encoding="utf-8") as f:
        f.write(bstamp(bhead, bbody, os.path.join(site, "beta")) + bbody.strip() + "\n</body>\n</html>\n")
    print(f"Built {site}/beta/index.html")
    # ...and a page for each town's 3D model in the beta (/beta/moorooka/ and the like), which opens straight into it, so a
    # change to Explore can be tried on a phone before it goes in the app (Ash, 15 November 2026: "show me pr 96 as a branch
    # not in main app")
    for bdir, bplace in (("moorooka", "moo"), ("inverloch", "inv"), ("logan", "logan")):
        xh = (bhead.replace('<base href="../">', '<base href="../../">', 1)
                   .replace("<head>\n", f'<head>\n<meta name="an-explore" content="{bplace}">\n', 1))
        if bplace == "inv":
            xh = xh.replace('<base href="../../">', '<base href="../../">\n' + inverloch_preloads(bbody), 1)
        os.makedirs(os.path.join(site, "beta", bdir), exist_ok=True)
        route_body = direct_explore_body(bbody) if bplace == "inv" else bbody
        with open(os.path.join(site, "beta", bdir, "index.html"), "w", encoding="utf-8") as f:
            f.write(bstamp(xh, route_body, os.path.join(site, "beta", bdir)) + route_body.strip() + "\n</body>\n</html>\n")
shutil.copytree(os.path.join(here, "icons"), os.path.join(site, "icons"), dirs_exist_ok=True)
shutil.copy(os.path.join(here, "manifest.webmanifest"), site)
shutil.copy(os.path.join(here, "sw.js"), site)
# Stick check: Explore's two sticks with no game behind them, to say whether it's the phone or the game that drops a thumb (tools/sticks/check/page.html)
os.makedirs(os.path.join(site, "stick-check"), exist_ok=True)
shutil.copy(os.path.join(here, "tools", "sticks", "check", "page.html"), os.path.join(site, "stick-check", "index.html"))
# The whole-town 3D models of Inverloch and Moorooka ("Virtually explore"; Admin > 3D scenes): scripts and data, only fetched when one is opened.
if os.path.isdir(os.path.join(here, "town3d")):
    shutil.copytree(os.path.join(here, "town3d"), os.path.join(site, "town3d"), dirs_exist_ok=True, ignore=shutil.ignore_patterns("*.md"))
    for f in UNNUMBERED:
        if f.endswith(".mjs"):
            Path(site, "town3d", f).write_text(numbered(Path(here, "town3d", f).read_text(encoding="utf-8")), encoding="utf-8")
# The balcony concept (Ash, 21 November 2026: "I want to be able to walk around the 3d model. Put it into my other 3d models. I want to be
# able to walk up the stairs"): its own walk-through page at /balcony/explore/, not part of the towns' Explore. balcony/src/main.js is
# the source; balcony/explore/balcony.js is it bundled with three.js (see balcony/README.md). The page shows the commit it was built from.
if os.path.isdir(os.path.join(here, "balcony", "explore")):
    bal_out = os.path.join(site, "balcony", "explore")
    shutil.copytree(os.path.join(here, "balcony", "explore"), bal_out, dirs_exist_ok=True)
    shutil.copy(os.path.join(here, "balcony", "index.html"), os.path.join(site, "balcony", "index.html"))
    bal_commit = (os.environ.get("AN_COMMIT") or os.environ.get("GITHUB_SHA") or "")[:7]
    if not bal_commit:
        try:
            import subprocess
            bal_commit = subprocess.run(["git", "rev-parse", "--short=7", "HEAD"], capture_output=True, text=True, cwd=here).stdout.strip()
        except Exception:
            bal_commit = ""
    bal_page = os.path.join(bal_out, "index.html")
    bal_html = open(bal_page, encoding="utf-8").read()
    assert "__COMMIT__" in bal_html, "balcony page"
    with open(bal_page, "w", encoding="utf-8") as f:
        f.write(bal_html.replace("__COMMIT__", bal_commit or "dev"))
    print(f"Built {bal_out}/index.html")
# Council news pictures sent from the work PC (council_news.py), served next to the app.
if os.path.isdir(os.path.join(here, "council", "img")):
    shutil.copytree(os.path.join(here, "council", "img"), os.path.join(site, "council", "img"), dirs_exist_ok=True)
# The local news apps ("Moorooka News", "The Logan Wire"): copies of Awesome News with their own name, icon and
def local_app_body(body, brand, icon):
    body = body.replace("Awesome News", brand["name"])
    cfg = {"extra": brand["local"].get("extra", "")}
    cfg.update({k: v for k, v in brand["local"].items() if k != "extra" and v})
    for original, replacement in [
        ('const DEFAULT_REGION = "qld";', f'const DEFAULT_REGION = {json.dumps(brand["region"])};'),
        ("const LOCAL_APP = null;", f"const LOCAL_APP = {json.dumps(cfg)};"),
        ('const OPEN_KEY = "";', f'const OPEN_KEY = {json.dumps(brand["open_key"])};'),
        ('const KEY_PREFIX = "";', f'const KEY_PREFIX = {json.dumps(brand["prefix"])};'),
    ]:
        assert body.count(original) == 1, original
        body = body.replace(original, replacement)
    body = re.sub(r'const APP_ICON = "data:image/png;base64,[^"]+";', lambda m: f'const APP_ICON = "{icon}";', body, count=1)
    return body.replace(patch_notes_marker, patch_notes_script, 1)


def write_florida_review_pages(explore_head, brand, icon):
    patch = Path(here) / "beta" / "florida-north.patch"
    if not patch.is_file():
        return
    # Use the v63 production host (Publish run 47750677504) for both routes. Keep the regular beta independent.
    base_commit = "4094a60827d850409b28bb8c5757b36de7a332ee"
    base = subprocess.check_output(["git", "show", f"{base_commit}:app.html"], cwd=here)
    with TemporaryDirectory() as tmp:
        host = Path(tmp) / "app.html"
        host.write_bytes(base)
        patch_bytes = patch.read_text(encoding="utf-8").encode("utf-8")
        subprocess.run(["git", "-c", "core.autocrlf=false", "apply", "--unidiff-zero"],
                       cwd=tmp, input=patch_bytes, check=True)
        candidate = host.read_bytes()

    review_head = explore_head.replace('<base href="../../">', '<base href="../../../../">', 1)
    review_head = review_head.replace("<head>\n", '<head>\n<meta name="robots" content="noindex">\n', 1)
    for directory, source in (("florida-north-base", base), ("florida-north", candidate)):
        page_body = local_app_body(app_body(source.decode("utf-8")), brand, icon)
        route_body = direct_explore_body(page_body)
        page_head = review_head.replace('<base href="../../../../">',
                                        '<base href="../../../../">\n' + inverloch_preloads(page_body), 1)
        folder = Path(site) / "beta" / directory / "inverloch" / "explore"
        folder.mkdir(parents=True, exist_ok=True)
        page = stamped(page_head, route_body, folder) + route_body.strip() + "\n</body>\n</html>\n"
        (folder / "index.html").write_text(page, encoding="utf-8")


# install details, whose Local news is tailored to the area (local/brands.json; LOCAL_APP in app.html). Each sits in its own
# folder but reads the same news, voice and pictures as the main app (<base href="../">), like the beta.
if os.path.exists(os.path.join(here, "local", "brands.json")):
    import base64
    brands = json.load(open(os.path.join(here, "local", "brands.json"), encoding="utf-8"))
    for slug, b in brands.items():
        d, nm = b["dir"], b["name"]
        out = os.path.join(site, d)
        os.makedirs(out, exist_ok=True)
        url = f"{site_url}{d}/"
        icon = "data:image/png;base64," + base64.b64encode(open(os.path.join(here, "local", slug, "icon-120.png"), "rb").read()).decode()
        lbody = local_app_body(body, b, icon)
        lhead = (head.replace("<head>\n", '<head>\n<base href="../">\n', 1)
                     .replace(f"<title>{title}</title>", f"<title>{nm}</title>")
                     .replace(f'content="{title}"', f'content="{nm}"')
                     .replace(desc, b["tagline"])
                     .replace(f'href="{site_url}"', f'href="{url}"').replace(f'content="{site_url}"', f'content="{url}"')
                     .replace(f"{site_url}icons/share-card.png?v=3", f"{url}share.png?v=2")
                     .replace("Awesome News app icon and name", f"{nm} app icon and name")
                     .replace('href="manifest.webmanifest"', f'href="{d}/manifest.webmanifest"')
                     .replace('href="icons/favicon-64.png?v=3"', f'href="{d}/icon-192.png?v=4"')
                     .replace('href="icons/apple-touch-icon.png?v=3"', f'href="{d}/icon-180.png?v=4"'))
        prime = PRIME.get(slug)
        if prime and prime.get("every"): lhead = lhead.replace(f'name="apple-mobile-web-app-title" content="{nm}"', f'name="apple-mobile-web-app-title" content="{prime["name"]}"')
        with open(os.path.join(out, "index.html"), "w", encoding="utf-8") as f:
            f.write(stamped(prime_head(lhead, slug, prime, nm, b["tagline"], url, f"{url}share.png?v=2", f"{nm} app icon and name") if prime and prime.get("every") else lhead, lbody, out) + lbody.strip() + "\n</body>\n</html>\n")
        for fn in ("icon-180.png", "icon-192.png", "icon-512.png", "share.png"):
            shutil.copy(os.path.join(here, "local", slug, fn), out)
        with open(os.path.join(out, "manifest.webmanifest"), "w", encoding="utf-8") as f:
            app = {"name": prime["name"], "short_name": prime["name"], "description": prime["desc"]} if prime and prime.get("every") else {"name": nm, "short_name": b["short"], "description": b["tagline"]}
            json.dump({**app, "start_url": "./", "scope": "./", "id": "./",
                       "display": "standalone", "background_color": "#f6f5fa", "theme_color": "#f6f5fa",
                       "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"}]}, f)
        # Its 3D model's own share page (/<dir>/explore/): a link preview with a picture of the model and "3D model of <suburb>",
        # which opens Explore straight away. Link previews can't see "#explore" (and run the page's script), so the share button links here.
        sub = {"inv": "Inverloch", "moo": "Moorooka", "logan": "Logan"}.get(slug)
        if sub and os.path.exists(os.path.join(here, "local", slug, "explore-share.jpg")):
            ex = os.path.join(out, "explore"); os.makedirs(ex, exist_ok=True)
            for fn in ("explore-share.jpg", "explore-icon.png", "explore-icon-192.png", "explore-icon-512.png"):
                shutil.copy(os.path.join(here, "local", slug, fn), ex)
            # what it's called under its icon on a phone's Home Screen (Ash, 29 December 2026: "update the phone icon and name 'Inverloch Prime'". It said Inverloch 3D). One that's there already keeps the name it was added with
            on_phone = prime["name"] if prime and prime.get("every") else f"{sub} 3D"
            t, dsc, eu = f"3D model of {sub}", f"Explore {sub} in 3D: fly over it and walk its streets, right in your browser. Built from open map data.", f"{url}explore/"
            # The full app at this address (so a link preview, which runs the page, stays here), with the 3D model's own card and
            # icon, and a flag that opens Explore straight away
            ehead = lhead.replace('<base href="../">', '<base href="../../">', 1).replace(f"<title>{nm}</title>", f"<title>{t}</title>", 1)
            for prop in ("og:title", "twitter:title"):
                ehead = ehead.replace(f'"{prop}" content="{nm}"', f'"{prop}" content="{t}"')
            ehead = (ehead.replace(b["tagline"], dsc)
                          .replace(f'content="{url}"', f'content="{eu}"').replace(f'href="{url}"', f'href="{eu}"')
                          .replace(f"{url}share.png?v=2", f"{eu}explore-share.jpg?v=2")
                          .replace(f"{nm} app icon and name", f"{t}, seen from the air")
                          .replace(f'href="{d}/icon-192.png?v=4"', f'href="{d}/explore/explore-icon.png?v=4"')
                          .replace(f'href="{d}/icon-180.png?v=4"', f'href="{d}/explore/explore-icon.png?v=4"')
                          .replace(f'href="{d}/manifest.webmanifest"', f'href="{d}/explore/manifest.webmanifest"')
                          .replace(f'name="apple-mobile-web-app-title" content="{nm}"', f'name="apple-mobile-web-app-title" content="{on_phone}"')
                          .replace("<head>\n", f'<head>\n<meta name="an-explore" content="{slug}">\n', 1))
            assert "explore-share.jpg" in ehead and "an-explore" in ehead and '<base href="../../">' in ehead, "explore page head"
            # straight to the loading screen from the first paint, not the app's own page showing until the script puts the loading
            # screen up (Ash, 2 December 2026: "When the app first loads I see the news background, go straight to the spinner as it looks
            # ugly"): the same blue, ring and words drawn by the page's style alone; the script's loading screen covers it the moment it
            # runs, and takes this away when the town is up (exLoadDone)
            boot = ('<style id="exBoot">html{background:radial-gradient(120% 90% at 50% 30%,#2b5f8a 0%,#12324d 55%,#0b1d2e 100%) fixed #12324d}'
                    'body{background:transparent!important}body>*:not(.ex-load){visibility:hidden!important}'
                    'html::before{content:"";position:fixed;left:50%;top:50%;width:46px;height:46px;margin:-50px 0 0 -27px;border-radius:50%;'
                    'border:4px solid rgba(255,255,255,.22);border-top-color:#ffd36b;animation:exboot .9s linear infinite!important}'
                    f'html::after{{content:"Loading {sub} 3D model";position:fixed;left:0;right:0;top:50%;margin-top:22px;text-align:center;color:#fff;'
                    'font:750 1.3rem/1.25 system-ui,-apple-system,sans-serif}@keyframes exboot{to{transform:rotate(360deg)}}</style>\n')
            # Moorooka's and Inverloch's: the Prime name over the town's picture, laid out as .ex-load.pic has it (app.html: change one, change both). It
            # goes after <base>, which its addresses go by. The picture's on a box the size of the screen, not on the page: an iPhone won't hold a
            # page's own background still
            pics = {w: re.search(rf"town3d/loading/{sub.lower()}-{w}\.webp\?v=[0-9a-f]{{8}}", lhead + lbody) for w in ("wide", "tall")}
            if all(pics.values()):
                wide, tall, up = pics["wide"][0], pics["tall"][0], "env(safe-area-inset-bottom)"
                shade = "linear-gradient(180deg,rgba(11,29,46,0) 40%,rgba(11,29,46,.72) 68%,rgba(11,29,46,.94) 100%)"
                boot = (f'<link rel="preload" as="image" href="{tall}" media="(max-aspect-ratio: 1/1)">\n<link rel="preload" as="image" href="{wide}" media="not all and (max-aspect-ratio: 1/1)">\n'
                        '<style id="exBoot">html{background:#12324d}body{background:transparent!important}body>*:not(.ex-load){visibility:hidden!important}'
                        f'html::before{{content:"";position:fixed;z-index:1;left:50%;bottom:calc(180px + {up});width:40px;height:40px;margin-left:-20px;box-sizing:border-box;border-radius:50%;'
                        'border:4px solid rgba(255,255,255,.22);border-top-color:#ffd36b;animation:exboot .9s linear infinite!important}'
                        f'html::after{{content:"{sub} Prime";position:fixed;inset:0;display:grid;align-content:end;justify-items:center;padding:0 24px calc(126px + {up});box-sizing:border-box;'
                        f'background:{shade},url("{wide}") center/cover no-repeat,#12324d;color:#fff;text-align:center;text-shadow:0 1px 10px rgba(6,18,30,.75);'
                        'letter-spacing:-.02em;font:750 clamp(1.9rem,6vw,2.6rem)/44px system-ui,-apple-system,sans-serif}'
                        f'@media (max-aspect-ratio:1/1){{html::after{{background-image:{shade},url("{tall}")}}}}@keyframes exboot{{to{{transform:rotate(360deg)}}}}</style>\n')
                assert '<base href="../../">\n' in ehead, "the town page's base"
                ehead = ehead.replace('<base href="../../">\n', '<base href="../../">\n' + boot, 1)
            else:
                ehead = ehead.replace("<head>\n", "<head>\n" + boot, 1)
            if slug == "inv":
                write_florida_review_pages(ehead, b, icon)
                ehead = ehead.replace('<base href="../../">', '<base href="../../">\n' + inverloch_preloads(lbody), 1)
            ehead = ehead.replace('<base href="../../">', '<base href="../../">\n' + library_preload(lbody).rstrip(), 1)
            with open(os.path.join(ex, "index.html"), "w", encoding="utf-8") as f:
                route_body = own_town(direct_explore_body(lbody), slug)[0]  # (only this town's code: tools/pages/own_town.py)
                f.write(stamped(prime_head(ehead, slug, prime, t, dsc, eu, f"{eu}explore-share.jpg?v=2", f"{t}, seen from the air") if prime else ehead, route_body, ex) + route_body.strip() + "\n</body>\n</html>\n")
            # the T-rex fight invite (/<dir>/rex/), in Inverloch and Logan: the same app, opening Explore, with its own link preview, so a
            # "Seek help" link in WhatsApp or Messages shows "HELP! A T-rex is loose in Inverloch" and its picture (Ash, 27 November 2026: "I
            # moreso meant the text and image when I invite a friend in WhatsApp or similar"). The link's ?rex=1&from=<name> puts them in the
            # fight. Any town with a local/<slug>/rex-share.jpg gets one (Logan's since 27 November 2026, with its fight)
            if os.path.exists(os.path.join(here, "local", slug, "rex-share.jpg")):
                rx = os.path.join(out, "rex"); os.makedirs(rx, exist_ok=True); shutil.copy(os.path.join(here, "local", slug, "rex-share.jpg"), rx)
                rt, rdsc, ru = f"🦖 HELP! A T-rex is loose in {sub}", "Your mate needs backup. Tap to jump straight into the fight: you'll be in a car right next to it, spud gun loaded.", f"{url}rex/"
                # A town's own pictures for these links (local/<slug>/rex-cards.json, made by tools/rex_cards.py): Logan's are taken in Explore
                # at the council building (Ash, 1 December 2026: "Add nice share links with photos"). "v" is the picture's ?v=: a new picture
                # needs a new number, or WhatsApp, Messages and Facebook go on showing the one they kept.
                rcf = os.path.join(here, "local", slug, "rex-cards.json")
                rcards = json.load(open(rcf, encoding="utf-8")) if os.path.exists(rcf) else {}
                rv = rcards.get("v", 1)
                ralt = rcards.get("main", {}).get("alt") or f"A T-rex towering over {sub}'s rooftops at sunset, a hotrod racing at it"
                rhead = ehead.replace(f"<title>{t}</title>", f"<title>{rt}</title>", 1)
                for prop in ("og:title", "twitter:title"):
                    rhead = rhead.replace(f'"{prop}" content="{t}"', f'"{prop}" content="{rt}"')
                rhead = (rhead.replace(dsc, rdsc).replace(f'content="{eu}"', f'content="{ru}"').replace(f'href="{eu}"', f'href="{ru}"')
                              .replace(f"{eu}explore-share.jpg?v=2", f"{ru}rex-share.jpg?v={rv}").replace(f"{t}, seen from the air", html.escape(ralt, quote=True)))
                assert "rex-share.jpg" in rhead and rt in rhead and "an-explore" in rhead, "rex page head"
                if prime and prime.get("every"): rhead = prime_site(rhead.replace(ru, f'{prime["home"]}{d}/rex/'), prime)
                with open(os.path.join(rx, "index.html"), "w", encoding="utf-8") as f:
                    f.write(stamped(rhead, lbody, rx) + lbody.strip() + "\n</body>\n</html>\n")
                # More links to the same fight, each with its own picture and words (/<dir>/rex/<key>/), for posting: a small page that
                # link previews read (they don't run scripts, so they stay on it) and that sends a person straight on to the fight
                # (../?rex=1, keeping a ?from=). The same idea as the stories' share pages (share.py)
                for c in rcards.get("cards", []):
                    key = c["key"]; assert re.fullmatch(r"[a-z0-9-]{2,24}", key), key
                    cd = os.path.join(rx, key); os.makedirs(cd, exist_ok=True); shutil.copy(os.path.join(here, "local", slug, c["image"]), rx)
                    q = lambda x: html.escape(x or "", quote=True)
                    cu, ci = f"{ru}{key}/", f"{ru}{c['image']}?v={c.get('v', 1)}"
                    with open(os.path.join(cd, "index.html"), "w", encoding="utf-8") as f:
                        f.write(f"""<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{q(c["title"])}</title>
<meta name="description" content="{q(c["desc"])}">
<meta name="robots" content="noindex">
<link rel="canonical" href="{q(cu)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{q(nm)}">
<meta property="og:title" content="{q(c["title"])}">
<meta property="og:description" content="{q(c["desc"])}">
<meta property="og:url" content="{q(cu)}">
<meta property="og:image" content="{q(ci)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{q(c["alt"])}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{q(c["title"])}">
<meta name="twitter:description" content="{q(c["desc"])}">
<meta name="twitter:image" content="{q(ci)}">
<meta name="theme-color" content="#0e0d16">
<link rel="icon" type="image/png" href="../../explore/explore-icon.png?v=4">
<style>body{{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px 16px;box-sizing:border-box;background:#0e0d16;color:#f5f3fb;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}}
main{{width:100%;max-width:560px;background:#1a1826;border-radius:22px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.45)}}
img{{display:block;width:100%;aspect-ratio:1200/630;object-fit:cover}}div{{padding:18px 20px 22px}}h1{{margin:0 0 8px;font-size:1.35rem;line-height:1.25}}p{{margin:0 0 18px;color:#b4afc6}}
a{{display:flex;justify-content:center;align-items:center;min-height:48px;border-radius:14px;background:#f0c140;color:#0d2f30;font-weight:800;text-decoration:none}}a:focus-visible{{outline:2px solid #fff;outline-offset:3px}}</style>
</head>
<body>
<main><img src="../{q(c["image"])}?v={c.get("v", 1)}" alt="{q(c["alt"])}"><div><h1>{q(c["title"])}</h1><p>{q(c["desc"])}</p><a id="go" href="../?rex=1">Jump into the fight</a></div></main>
<script>
// on to the fight, keeping who invited you (?from=Ash)
var f = new URLSearchParams(location.search).get("from"), go = "../?rex=1" + (f ? "&from=" + encodeURIComponent(f.slice(0, 16)) : "");
document.getElementById("go").href = go; setTimeout(function () {{ location.replace(go); }}, 350);
</script>
</body>
</html>
""")
            # The pages the game's own links go to (Ash, 22 December 2026: "Can you make it so that when I share the links like this it
            # looks nice?"): a few KB each, so Messages can read the picture and words (the town's page is nearly 8 MB), then on to the town
            # with whatever the link says (who asked, and where they are). app.html's townShareUrl makes the links
            has_rex = os.path.exists(os.path.join(here, "local", slug, "rex-share.jpg"))
            # (a town with its own address: that's the one a preview shows, and its short links too)
            said, pub, top, xs = (prime["name"], f'{prime["home"]}{d}/', prime["home"], f'../explore/explore-share.jpg?v={prime["share"]}') if prime else (f"{sub} 3D", url, site_url, "../explore/explore-share.jpg?v=2")
            seen = prime["alt"] if prime else f"{t}, seen from the air"
            for kind, ct, cd, extra, img, alt, btn in (
                    ("3d", f"{prime['name']}: walk around {sub} in 3D" if prime else f"Explore {sub} in 3D", prime["desc"] if prime else f"Walk, drive and fly around the real {sub}, right in your browser. Nothing to install.", "", xs, seen, f"Explore {sub}"),
                    ("join", f"Come and explore {prime['name']} with me" if prime else f"Come and explore {sub} with me in 3D", "Tap to go straight to where I am. It opens in your browser, nothing to install.", "?join=1", xs, seen, "Join in"),
                    ("view", f"Have a look at this spot in {prime['name'] if prime else sub}", "Tap to stand right there in 3D. It opens in your browser, nothing to install.", "", xs, seen, "Take me there"),
                    ("race", f"Race me around {sub}", "Tap and you'll be at the start line in a car, ready to go.", "?race=1", xs, seen, "To the start line"),
                    ("help", f"🦖 HELP! A T-rex is loose in {sub}", "I need backup. Tap to jump straight into the fight: you'll be in a car right next to it, spud gun loaded.", "?rex=1", "../rex/rex-share.jpg?v=1" if has_rex else xs, f"A T-rex loose in {sub}", "Jump into the fight")):
                # (Moorooka's and Inverloch's own link is /prime/; /3d/ is the same page, for links already sent: Ash, 29 December 2026)
                name = "prime" if kind == "3d" and prime else kind
                for k in dict.fromkeys((name, kind)):
                    gd = os.path.join(out, k); os.makedirs(gd, exist_ok=True)
                    with open(os.path.join(gd, "index.html"), "w", encoding="utf-8") as f:
                        f.write(share_page(said, ct, cd, f"{pub}{name}/", pub + img[3:], img, alt, btn, "../explore/", extra))
            # A short address for each common place, at the top of the site (Ash, 23 December 2026: "Create a link to load at specific location
            # /view? https://inverloch.prime3d.au/lions-den. Add the common places"): local/<slug>/places.json says where to stand and which way
            # to look, and local/<slug>/places/<place>.jpg is its link preview, taken in Explore from that spot
            places = Path(here) / "local" / slug / "places.json"
            for pl in json.loads(places.read_text(encoding="utf-8"))["places"] if places.is_file() else []:
                key, at = pl["slug"], ",".join(f"{v:g}" for v in pl["at"])
                photo = places.parent / "places" / f"{key}.jpg"; pv = hashlib.sha1(photo.read_bytes()).hexdigest()[:8]
                for name in (key, *pl.get("was", [])):  # (was: an address it used to have. The same page, which says its address is the new one)
                    assert re.fullmatch(r"[a-z0-9-]{2,32}", name), name
                    pd = Path(site) / name; assert not pd.exists(), f"{name} is already a page"
                    pd.mkdir(); shutil.copy(photo, pd / "share.jpg")
                    (pd / "index.html").write_text(share_page(said, f"{pl['name']}, {sub}", pl["what"], f"{top}{key}/", f"{top}{key}/share.jpg?v={pv}", f"share.jpg?v={pv}",
                        f"{pl['name']} in the 3D model of {sub}", "Take me there", f"../{d}/explore/", f"?at={at}", icons=f"../{d}/explore/", fixed=True), encoding="utf-8")
            # its own home-screen app (Ash, 15 November 2026: "In settings show how someone can make this explore an app on their
            # phone"): added from this page, it opens straight into the 3D model
            with open(os.path.join(ex, "manifest.webmanifest"), "w", encoding="utf-8") as f:
                json.dump({"name": prime["name"] if prime else t, "short_name": on_phone, "description": prime["desc"] if prime else dsc, "start_url": "./", "scope": "./", "id": "./",
                           "display": "standalone", "background_color": "#0e0d16", "theme_color": "#0e0d16",
                           "icons": [{"src": "explore-icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "explore-icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"}]}, f)
            # its front page, for people who don't know what it is yet, and for Google, which only reads the first 2 MB of a page and so never got past the town's loading screen
            if prime and prime.get("front"):
                src, fp = Path(here) / "local" / slug / "front", Path(site) / prime["front"]; assert not fp.exists(), f"{prime['front']} is already a page"
                fp.mkdir(); (fp / "index.html").write_text((src / "page.html").read_text(encoding="utf-8").replace("__COMMIT__", (revision or "dev")[:7]), encoding="utf-8")
                for f in (src / "sign.webp", src / "moorooka-prime-poster.pdf", Path(here) / "moorooka-ai" / "assets" / "bricolage.woff2"): shutil.copy(f, fp)
            # Inverloch has a poster, and no front page yet: its code opens the town itself (tools/front_poster.cjs). So the folder a front page would have has just the poster in it, to print
            elif slug == "inv":
                fp = Path(site) / "inverloch-prime"; fp.mkdir(); shutil.copy(Path(here) / "local" / slug / "front" / "inverloch-prime-poster.pdf", fp)
        print(f"Built {out}/index.html")
# See the pipes (Ash, 2 December 2026: "For moorooka 3d I want to add an ar feature where I can use my camera to see where pipes are in
# the real world", then "Add this to Logan"): ar/index.html at /moorooka/ar/ and /logan/ar/, opened from Explore Moorooka's What's here
# list and Explore Logan's Services list. It reads those menus' own data; this fills in the town (its name, its model's map settings so
# it places things exactly as the model does, its magnetic declination and where the preview starts), the commit and the page's address.
if os.path.exists(os.path.join(here, "ar", "index.html")):
    _ar_src = open(os.path.join(here, "ar", "index.html"), encoding="utf-8").read()
    for _k in ("__TOWN__", "__NAME__", "__MENU__", "__COMMIT__", "__URL__"):
        assert _k in _ar_src, f"ar/index.html has no {_k}"
    _ar_towns = (
        ("moorooka", "moo", "Moorooka", "What's here", "Moorooka and its edges", 11.1, [-269.8, -991.4, 93], ("moorooka", "town.json"), False),
        ("logan", "logan", "Logan", "Services", "the City of Logan", 11.2, [5430, -13110, 90], ("logan", "map.json"), True))  # (Logan's: Ash's only)
    _ar_meta = {t[0]: json.load(open(os.path.join(here, "town3d", *t[7]), encoding="utf-8"))["meta"] for t in _ar_towns}
    for _dir, _id, _name, _menu, _area, _decl, _start, _meta_file, _ash in _ar_towns:
        _meta = _ar_meta[_dir]
        # each town is its own model with its own page; the others' boxes let one page send you to the right one
        _others = [{"name": o[2], "dir": o[0], "ash": o[8], **{k: _ar_meta[o[0]][k] for k in ("origin", "metresPerDegree", "size")}} for o in _ar_towns if o[0] != _dir]
        _town = {"id": _id, "name": _name, "area": _area, "decl": _decl, "start": _start, "others": _others,
                 "meta": {k: _meta[k] for k in ("origin", "metresPerDegree", "size", "heightScale", "heightOffset")}}
        _ar_out = os.path.join(site, _dir, "ar")
        os.makedirs(_ar_out, exist_ok=True)
        _ar = (_ar_src.replace("__TOWN__", json.dumps(_town, separators=(",", ":")))
                      .replace("__NAME__", _name).replace("__MENU__", _menu)
                      .replace("__COMMIT__", (revision or "dev")[:7])
                      .replace("__URL__", f"{site_url}{_dir}/ar/"))
        with open(os.path.join(_ar_out, "index.html"), "w", encoding="utf-8") as f:
            f.write(_ar)
        _share = os.path.join(here, "ar", f"share-{_dir}.png")
        if os.path.exists(_share):
            shutil.copy(_share, os.path.join(_ar_out, "share.png"))
        print(f"Built {_ar_out}/index.html")
# Hey Moorooka, was Moorooka AI (Ash, 20 November 2026; renamed 6 December 2026): the chat guide to Moorooka at /hey-moorooka/ (was /moorooka-ai/, which sends people on), built by its own script from the moorooka-ai folder.
# Its Local directory reads this app.html (the 3D model's shop signs and MOO_FOOD), so it grows as Explore does.
if os.path.exists(os.path.join(here, "moorooka-ai", "build.py")):
    import subprocess
    subprocess.run([sys.executable, os.path.join(here, "moorooka-ai", "build.py"), "--out", os.path.join(site, "hey-moorooka"), "--old", os.path.join(site, "moorooka-ai")], check=True)
# The iPhone app's privacy and support pages (App Store Connect links to them): /inverloch-3d/privacy/ and /inverloch-3d/support/
if os.path.isdir(os.path.join(here, "app-ios", "pages")):
    shutil.copytree(os.path.join(here, "app-ios", "pages"), os.path.join(site, "inverloch-3d"), dirs_exist_ok=True)
# Logan LiDAR Viewer (Ash, 12 December 2026: "Create me a new app called Logan lidar viewer ... Remove the base model and just let
# me move around a lidar map"): its own installable app at /logan-lidar/, only Queensland's LiDAR ground. logan-lidar/README.md says
# how it stays light on a phone; desktop/logan-lidar/ is the PC app made from the same files.
if os.path.isdir(os.path.join(here, "logan-lidar")):
    from tools.logan.lidar_viewer import stage as stage_lidar_viewer
    stage_lidar_viewer(os.path.join(site, "logan-lidar"), revision or "", f"{site_url}logan-lidar/")
# For search engines: they can look at anything, and here's what there is to find. One copy of the site is behind prime3d.au, moorooka.prime3d.au and inverloch.prime3d.au, so it's one list for all
# three, and each address on it is the one the page itself says it goes by
finds = [u for p in PRIME.values() for u in (p["home"], *([f'{p["home"]}{p["front"]}/'] if p.get("front") else []))]
Path(site, "robots.txt").write_text("User-agent: *\nAllow: /\n\n" + "".join(f'Sitemap: {p["home"]}sitemap.xml\n' for p in PRIME.values()), encoding="utf-8")
Path(site, "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{u}</loc></url>\n" for u in finds) + "</urlset>\n", encoding="utf-8")
Path(site, f"{INDEXNOW}.txt").write_text(INDEXNOW, encoding="utf-8")
open(os.path.join(site, ".nojekyll"), "w").close()
print(f"Built {site}/index.html")
