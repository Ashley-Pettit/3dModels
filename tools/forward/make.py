#!/usr/bin/env python3
"""The small public site that sends old links on: https://ashley-pettit.github.io/3dModels/... to the same page on prime3d.au.

This repository's own pages were there until it went private (step 6 of getting ready for that: Ash, 29 December 2026, "Prepare, then go private"). The
site is the repository Ashley-Pettit/Ashley-Pettit.github.io: GitHub gives it every address under ashley-pettit.github.io that no other repository's
pages have, so it only starts answering for /3dModels/ once these are gone.

    python3 build.py /tmp/site && python3 tools/forward/make.py /tmp/site <the other repository's folder>

Each page people can have a link to gets a tiny page of its own with the same title, words and picture, so an old link still looks right in a message. For
everything else there's 404.html, which sends on any address at all. Nothing's kept: what follows the address (?at=, #...) goes with it.

One town can go sooner, while this repository's own pages are still up. Inverloch has (Ash, 29 December 2026: "fix the old url for inverloch prime with a redirect"):

    python3 tools/forward/make.py --here _site inverloch

puts the same tiny pages over that town's in the copy that goes to github.io, and only there (.github/workflows/pages.yml). Each goes to the address the page
gives as its own, so the town itself is https://inverloch.prime3d.au/. Its other files stay, for a page that's still open there. Never run it on what goes to
prime3d.au: the town would send people round to itself.
"""
import html, re, sys
from pathlib import Path

OLD, SITE = "3dModels", "https://prime3d.au"
# the two towns with an address of their own go to it, so what a player saves is in one place whichever link they came by
OWN = {"inverloch": "https://inverloch.prime3d.au", "moorooka": "https://moorooka.prime3d.au"}
HEAD = re.compile(r'<title>.*?</title>|<meta (?:name="(?:description|robots|theme-color|twitter:[a-z:]+)"|property="og:[a-z:_]+") content="[^"]*"[^>]*>|<link rel="canonical" href="[^"]*">', re.S)
STYLE = "<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#12324d;color:#fff;font:600 18px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;text-align:center}a{color:#ffd23a}</style>"


def home(path, head=""):
    """Which address a page goes by: its town's own if it says so, or if it's in that town's folder."""
    said = re.search(r'<link rel="canonical" href="(https://[a-z]+\.prime3d\.au)/|property="og:url" content="(https://[a-z]+\.prime3d\.au)/', head)
    return (said and (said[1] or said[2])) or OWN.get(path.split("/")[0], SITE)


def page(path, head, to=None):
    to = to or f"{home(path, head)}/{path}"
    keep = "\n".join(dict.fromkeys(HEAD.findall(head)))
    return (f'<!doctype html>\n<html lang="en-AU">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n{keep}\n'
            f'<script>location.replace("{to}" + location.search + location.hash);</script>\n<meta http-equiv="refresh" content="2;url={html.escape(to, quote=True)}">\n{STYLE}\n</head>\n'
            f'<body><p>This has moved to <a href="{html.escape(to, quote=True)}">{html.escape(to.split("//")[1])}</a></p></body>\n</html>\n')


LOST = f"""<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>3D towns</title>
<meta name="robots" content="noindex">
<script>
  // an old link to a 3D town: the same page, where it is now, with whatever came after its address
  (function () {{
    var m = /^\\/{OLD}(\\/.*)?$/i.exec(location.pathname); if (!m) return;
    var path = m[1] || "/", own = {{ inverloch: "{OWN['inverloch']}", moorooka: "{OWN['moorooka']}" }}, town = path.split("/")[1];
    location.replace((own.hasOwnProperty(town) ? own[town] : "{SITE}") + path + location.search + location.hash);
  }})();
</script>
{STYLE}
</head>
<body><p>There's nothing at this address.<br>The 3D towns are at <a href="{SITE}/">prime3d.au</a></p></body>
</html>
"""


def make(site, out):
    site, out, made = Path(site), Path(out), 0
    for f in sorted(site.rglob("index.html")):
        path = f.parent.relative_to(site).as_posix(); path = "" if path == "." else path + "/"
        if path.startswith("beta/"): continue
        to = out / OLD / path; to.mkdir(parents=True, exist_ok=True)
        (to / "index.html").write_text(page(path, f.read_text(encoding="utf-8").split("</head>", 1)[0]), encoding="utf-8"); made += 1
    (out / "404.html").write_text(LOST, encoding="utf-8")
    (out / "index.html").write_text(LOST.replace("There's nothing at this address.<br>The", "The"), encoding="utf-8")
    (out / ".nojekyll").write_text("")
    return made


def here(site, town):
    """One town's pages, sent on from where they are. (The beta's say prime3d.au, so they aren't touched.)"""
    site, own, made = Path(site), re.escape(OWN[town]), []
    for f in sorted(site.rglob("index.html")):
        head = f.read_text(encoding="utf-8").split("</head>", 1)[0]
        said = re.search(rf'<link rel="canonical" href="({own}/[^"]*)"', head) or re.search(rf'property="og:url" content="({own}/[^"]*)"', head)
        if not said: continue
        path = f.parent.relative_to(site).as_posix() + "/"
        f.write_text(page(path, head, html.unescape(said[1])), encoding="utf-8"); made.append(path)
    if f"{town}/explore/" not in made: sys.exit(f"{town}'s own page wasn't there to send on")  # (the one people have)
    return len(made)


if __name__ == "__main__":
    if len(sys.argv) == 4 and sys.argv[1] == "--here" and sys.argv[3] in OWN:
        print(f"{here(sys.argv[2], sys.argv[3])} of {sys.argv[3]}'s pages go to {OWN[sys.argv[3]]}/"); sys.exit()
    if len(sys.argv) != 3: sys.exit(__doc__)
    print(f"{make(sys.argv[1], sys.argv[2])} pages, and 404.html for the rest")
