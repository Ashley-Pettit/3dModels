"""Make the iPhone app's web folder (app-ios/www) from the built site.

Inverloch Prime for the App Store: the Inverloch Explore page and only the files it needs, bundled in the app so it opens
like an app and not a web page (App Store guideline 4.2). Run after build.py:

    python3 build.py _site
    python3 app-ios/prepare_www.py _site app-ios/www [build label]

What it does:
- www/index.html is the built Inverloch page (/inverloch/explore/). Its <base href="../../"> resolves to the root of
  the app, so its town3d/ and icons/ paths work unchanged.
- town3d/ is copied without Moorooka and Logan (only Logan's services module, which Inverloch's pipes use) and without
  the old versioned Inverloch models the page doesn't load. About 40 MB, not 180.
- window.EXPLORE_APP = "ios" goes in before the page's own scripts. app.html reads it to leave out what can't go in the
  App Store build: free-text chat, the noticeboard's notes, names other players typed, map edits other players
  sent, the Construction worker role, letters to other players, the signs' "Tell the team" form, and your player name in
  anything sent. A little CSS hides the chat button, links to the other towns (not in the app) and the "Make it an app" steps.
- three.js, the 3D engine, goes in as lib/three.min.js. The website gets it from cdnjs each time, so without this the app
  would show nothing at all with no internet. It has to be the very same file (THREE_SHA).
- window.EXPLORE_APP_BUILD is shown after the version in Settings ("Version 5a8d1d6 · iPhone app 1.0 (12)").
"""
import hashlib, json, os, re, shutil, sys, urllib.request

site, out = sys.argv[1], sys.argv[2]
label = sys.argv[3] if len(sys.argv) > 3 else "dev"
page_src = os.path.join(site, "inverloch", "explore", "index.html")
assert os.path.exists(page_src), f"build the site first: {page_src} is missing"

if os.path.isdir(out):
    shutil.rmtree(out)
os.makedirs(out)

page = open(page_src, encoding="utf-8").read()
assert '<base href="../../">' in page, "the Inverloch page should set <base href=\"../../\">"
assert '<meta name="an-explore" content="inv">' in page, "not the Inverloch Explore page"

APP_HEAD = (
    '<script>window.EXPLORE_APP = "ios"; window.EXPLORE_APP_BUILD = ' + json.dumps(label) + ';</script>\n'
    '<style id="exApp">#bsChatBtn, #bsChatBar, .bs-me-towns, .bs-me-mkapp { display: none !important; }</style>\n'
)
page = page.replace("<head>\n", "<head>\n" + APP_HEAD, 1)
assert APP_HEAD in page

# the 3D engine, in the app rather than fetched each time it opens
THREE_URL = "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.152.2/three.min.js"
THREE_SHA = "218b9f9420af1ee2b773fa066cee0eeb52f7ac76ca2fa11b11b732c1ba0a6e39"
assert THREE_URL in page, f"the page loads three.js from somewhere other than {THREE_URL}: change THREE_URL, and THREE_SHA to that file's"
three = None
for url in (THREE_URL, "https://cdn.jsdelivr.net/npm/three@0.152.2/build/three.min.js"):
    try:
        got = urllib.request.urlopen(url, timeout=60).read()
        if hashlib.sha256(got).hexdigest() == THREE_SHA:
            three = got; break
        print(f"not the three.js expected: {url}")
    except OSError as e:
        print(f"couldn't fetch {url}: {e}")
assert three, "three.js could not be fetched for the app"
os.makedirs(os.path.join(out, "lib"))
open(os.path.join(out, "lib", "three.min.js"), "wb").write(three)
page = page.replace(THREE_URL, "lib/three.min.js")
open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(page)

# the page's own pictures (share card, icons) next to it, as on the site
for fn in os.listdir(os.path.dirname(page_src)):
    if fn != "index.html":
        os.makedirs(os.path.join(out, "inverloch", "explore"), exist_ok=True)
        shutil.copy2(os.path.join(os.path.dirname(page_src), fn), os.path.join(out, "inverloch", "explore", fn))

# the build stamp the page checks for updates is one of those (the same build, so the app never reloads itself): the page says where it is
assert '<meta name="an-version" content="../../inverloch/explore/version.json">' in page and os.path.exists(os.path.join(out, "inverloch", "explore", "version.json")), "the app's own version.json"

# icons the page links to
if os.path.isdir(os.path.join(site, "icons")):
    shutil.copytree(os.path.join(site, "icons"), os.path.join(out, "icons"))

# town3d: Inverloch's files
t_src, t_out = os.path.join(site, "town3d"), os.path.join(out, "town3d")
used_models = set(re.findall(r"inverloch-model-v\d+-[0-9a-f]+\.js", page))
assert used_models, "the page names no versioned Inverloch model"
for root, dirs, files in os.walk(t_src):
    rel = os.path.relpath(root, t_src).replace(os.sep, "/")
    if rel == "moorooka" or rel.startswith("moorooka/"):
        dirs[:] = []; continue  # not in the app
    if rel == "logan":
        dirs[:] = [d for d in dirs if d == "services"]; continue  # only the pipes module Inverloch borrows
    if rel.startswith("logan/"):
        dirs[:] = []; files = [f for f in files if f.endswith((".mjs", ".js"))]  # the module, not Logan's pipe data
    for fn in files:
        if re.fullmatch(r"inverloch-model-v\d+-[0-9a-f]+\.js", fn) and fn not in used_models:
            continue
        dst = os.path.join(t_out, rel, fn)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(os.path.join(root, fn), dst)

size = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(out) for f in fs)
print(f"iPhone app web folder: {out}, {size / 1e6:.1f} MB, model {', '.join(sorted(used_models))}, build {label}")
