"""Link-preview pictures for the T-rex fight links (Ash, 1 December 2026: "Add nice share links with photos").

    python3 tools/rex_cards.py

For each town with a local/<slug>/rex-cards.json, writes:
- local/<slug>/rex-share.jpg (1200 x 630): the fight invite's picture (/<town>/rex/), from the card under "main";
- local/<slug>/rex-share-<key>.jpg: one more for each entry under "cards" (/<town>/rex/<key>/, see build.py).
Each is a picture taken in Explore (the card's "shot", 1200 x 630, kept beside it so the words can be changed without
filming again) with the words over it. Uses Playwright's Chromium and the Inter and Anton fonts, as tools/share_cards.py does.
After changing a picture that is already live, bump its ?v= in build.py so apps that keep link previews fetch it again.
"""
import base64, glob, html, json, os
from playwright.sync_api import sync_playwright

here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
b64 = lambda p: base64.b64encode(open(p, "rb").read()).decode()


def page(d, c, town):
    e = lambda s: html.escape(s or "")
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
    * {{ margin: 0; box-sizing: border-box; }}
    body {{ width: 1200px; height: 630px; overflow: hidden; font-family: "Inter Display", Inter, sans-serif; color: #fff; position: relative;
      background: url(data:image/jpeg;base64,{b64(os.path.join(d, c["shot"]))}) center / cover no-repeat; }}
    .g {{ position: absolute; inset: 0; background: linear-gradient(90deg, rgba(6,10,14,.80) 0%, rgba(6,10,14,.55) 34%, rgba(6,10,14,0) 62%), linear-gradient(180deg, rgba(6,10,14,0) 55%, rgba(6,10,14,.62) 100%); }}
    .copy {{ position: absolute; inset: 0; padding: 44px 60px 86px; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; }}
    .big {{ font-family: Anton, "Inter Display", sans-serif; font-size: {c.get("size", 168)}px; line-height: .98; color: #ffd23a; letter-spacing: .01em; text-shadow: 0 6px 26px rgba(0,0,0,.55); text-transform: uppercase; white-space: pre-line; }}
    .line {{ font-weight: 900; font-size: {c.get("lsize", 62)}px; line-height: 1.04; letter-spacing: -.01em; text-transform: uppercase; margin-top: 12px; text-shadow: 0 4px 20px rgba(0,0,0,.6); white-space: pre-line; }}
    .sub {{ font-weight: 700; font-size: 31px; margin-top: 20px; color: #ffe9c9; text-shadow: 0 3px 14px rgba(0,0,0,.65); }}
    .foot {{ position: absolute; left: 60px; right: 60px; bottom: 30px; font-weight: 700; font-size: 25px; color: rgba(255,255,255,.9); text-shadow: 0 2px 10px rgba(0,0,0,.7); }}
    </style></head><body><div class="g"></div><div class="copy"><div class="big">{e(c["big"])}</div><div class="line">{e(c["line"])}</div><div class="sub">{e(c["sub"])} &nbsp;→</div></div>
    <div class="foot">Explore {e(town)} in 3D · free in your browser</div></body></html>"""


with sync_playwright() as pw:
    br = pw.chromium.launch()
    pg = br.new_page(viewport={"width": 1200, "height": 630})
    for f in sorted(glob.glob(os.path.join(here, "local", "*", "rex-cards.json"))):
        d = os.path.dirname(f); slug = os.path.basename(d); cfg = json.load(open(f, encoding="utf-8"))
        town = {"inv": "Inverloch", "moo": "Moorooka", "logan": "Logan"}.get(slug, slug)
        for c in [dict(cfg["main"], image="rex-share.jpg")] + cfg.get("cards", []):
            pg.set_content(page(d, c, town)); pg.wait_for_timeout(350)
            pg.screenshot(path=os.path.join(d, c["image"]), type="jpeg", quality=88); print("wrote", slug, c["image"])
    br.close()
