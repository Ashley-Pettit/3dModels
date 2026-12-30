"""What a page that opens a town shows before its script runs, drawn by its style alone: the town's picture, its name and a ring, laid out as the script's own loading screen has them
(.ex-load in app.html: change one, change both). Used by build.py.

Ash, 2 December 2026: "When the app first loads I see the news background, go straight to the spinner as it looks ugly". That was done for /inverloch/explore/ and the others like it, but not for the
address the towns are mostly linked by (/inverloch/#explore), nor the plain ones, nor the short links (/clock/). On 29 December 2026: "when i click the hyperlink, i get a quick flash of a messy
screen. Fix that. The first thing I see should be the image." So every one of them starts here now.

The picture is there from the very first paint: a small, soft copy of it is in the page itself (town3d/loading/<town>-<shape>-soft.webp), and the sharp one goes over it as it arrives.
"""
import base64
import re
from pathlib import Path

HERE = Path(__file__).resolve().parents[2]
TOWNS = {"inv": "Inverloch", "moo": "Moorooka", "logan": "Logan"}
CALLED = {"inv": "Inverloch 3D", "moo": "Moorooka Prime"}  # the name on it, as EX_CALLED in app.html has it (Ash, 31 December 2026: "Redo the Inverloch loading screen with the name Inverloch 3D"; it was Inverloch Prime)
TALL = "(max-aspect-ratio:1/1)"
UP = "env(safe-area-inset-bottom)"
SHADE = "linear-gradient(180deg,rgba(11,29,46,0) 40%,rgba(11,29,46,.72) 68%,rgba(11,29,46,.94) 100%)"
RING = "border:4px solid rgba(255,255,255,.22);border-top-color:#ffd36b;animation:exboot .9s linear infinite!important"
PLAIN = "radial-gradient(120% 90% at 50% 30%,#2b5f8a 0%,#12324d 55%,#0b1d2e 100%)"


def pictures(slug, app):
    """The town's two loading pictures, by the addresses app.html has for them, or None for a town without (Logan, the council's: plain, as it was)."""
    found = [re.search(rf"town3d/loading/{TOWNS[slug].lower()}-{w}\.webp\?v=[0-9a-f]{{8}}", app) for w in ("wide", "tall")]
    return [m[0] for m in found] if all(found) else None


def soft(slug, shape):
    data = (HERE / "town3d" / "loading" / f"{TOWNS[slug].lower()}-{shape}-soft.webp").read_bytes()
    return f'url("data:image/webp;base64,{base64.b64encode(data).decode()}")'


def preloads(slug, app, base=""):
    """Asks for the sharp picture, the one for this screen's shape, before anything else."""
    pics = pictures(slug, app)
    if not pics: return ""
    wide, tall = pics
    return (f'<link rel="preload" as="image" href="{base}{tall}" media="(max-aspect-ratio: 1/1)">\n'
            f'<link rel="preload" as="image" href="{base}{wide}" media="not all and (max-aspect-ratio: 1/1)">\n')


def style(slug, app, root="html", base=""):
    """The town's first paint, on the page's root: `root` can say when (html[data-first=inv])."""
    pics, town = pictures(slug, app), TOWNS[slug]
    if not pics:
        return (f'{root}{{background:{PLAIN} fixed #12324d}}'
                f'{root}::before{{content:"";position:fixed;left:50%;top:50%;width:46px;height:46px;margin:-50px 0 0 -27px;border-radius:50%;{RING}}}'
                f'{root}::after{{content:"Loading {town} 3D model";position:fixed;left:0;right:0;top:50%;margin-top:22px;text-align:center;color:#fff;font:750 1.3rem/1.25 system-ui,-apple-system,sans-serif}}')
    wide, tall = pics
    # (the picture's on a box the size of the screen, not on the page: an iPhone won't hold a page's own background still. --soft-<town> is for .ex-load too, so nothing goes blank as it takes over)
    var = f"--soft-{town.lower()}"
    return (f'{root}{{background:#12324d;{var}:{soft(slug, "wide")}}}'
            f'{root}::before{{content:"";position:fixed;z-index:1;left:50%;bottom:calc(180px + {UP});width:40px;height:40px;margin-left:-20px;box-sizing:border-box;border-radius:50%;{RING}}}'
            f'{root}::after{{content:"{CALLED[slug]}";position:fixed;inset:0;display:grid;align-content:end;justify-items:center;padding:0 24px calc(126px + {UP});box-sizing:border-box;'
            f'background:{SHADE},url("{base}{wide}") center/cover no-repeat,var({var}) center/cover no-repeat,#12324d;color:#fff;text-align:center;text-shadow:0 1px 10px rgba(6,18,30,.75);'
            'letter-spacing:-.02em;font:750 clamp(1.9rem,6vw,2.6rem)/44px system-ui,-apple-system,sans-serif}'
            f'@media {TALL}{{{root}{{{var}:{soft(slug, "tall")}}}{root}::after{{background-image:{SHADE},url("{base}{tall}"),var({var})}}}}')


SPIN = "@keyframes exboot{to{transform:rotate(360deg)}}"
HIDDEN = "body{background:transparent!important}body>*:not(.ex-load){visibility:hidden!important}"


def town_page(slug, app):
    """A town's Explore page (/inverloch/explore/): it only ever opens the town. The script's loading screen covers this the moment it runs, and takes it away when the town's up (exLoadDone)."""
    return f'{preloads(slug, app)}<style id="exBoot">{HIDDEN}{style(slug, app)}{SPIN}</style>\n'


def plain_page(slug, app):
    """The front page, and a town's plain one (/inverloch/): it opens a town if the address says so (#explore), or if the phone closed it in the middle of a game and has brought it back, the same as
    pendingExplore in app.html. If not, it's the list of towns (townPicker, which takes this away), so until that's up there's just the colour behind it and a ring. Either way, never the old news page."""
    here = slug or ""
    which = ("""<script>(function(){try{var h=location.hash.slice(1),t={"explore":"HERE","explore-inverloch":"inv","explore-moorooka":"moo","explore-logan":"logan"}[h]||"",n=performance.getEntriesByType("navigation")[0],"""
             """k=n&&n.type==="reload"&&sessionStorage.getItem("an-ex-town")||"";if(/^(inv|moo|logan)$/.test(k))t=k;if(t)document.documentElement.setAttribute("data-first",t);}catch(e){}})();</script>\n""").replace("HERE", here or "inv")
    return (which + f'<style id="exBoot">{HIDDEN}html:not([data-first]){{background:radial-gradient(120% 90% at 50% 0%,#1d3b4f,#0b1620) fixed #0b1620!important}}'
            f'html:not([data-first])::before{{content:"";position:fixed;left:50%;top:50%;width:46px;height:46px;margin:-27px 0 0 -27px;border-radius:50%;{RING}}}'
            + "".join(style(k, app, f"html[data-first={k}]") for k in TOWNS) + SPIN + "</style>\n")


def hop_page(slug, app, base):
    """A small page a shared link opens (share_page in build.py). It's there to be read by whatever makes the link's preview, and sends anybody else straight on to the town. They saw its white card for a
    moment on the way: now it's the town's picture, the same one the next page starts with. If they're still here after 8 seconds the card comes up, with its button."""
    return ("""<script>if(!/bot|crawl|spider|preview|externalhit/i.test(navigator.userAgent)){document.documentElement.setAttribute("data-first","go");setTimeout(function(){document.documentElement.removeAttribute("data-first")},8000)}</script>\n"""
            + f'<style>html[data-first] body{{background:none!important}}html[data-first] body>*{{visibility:hidden}}{style(slug, app, "html[data-first]", base)}{SPIN}</style>\n')
