"""Inverloch Prime's link preview: a real photo on the left, the model from the same spot on the right, and a torn paper edge between them. The main one's the town by the Rotary clock, and the
jetty's own link has the jetty (Ash, 30 December 2026: "try one with the clock aswell", "I want to see some of the town", then "thats nice use that", and of the tear, "crack near middle").

    python3 tools/inverloch/torn_card.py            the town, into local/inv/explore-share.jpg
    python3 tools/inverloch/torn_card.py jetty      the jetty, into local/inv/places/jetty.jpg
    python3 tools/inverloch/torn_card.py <name> <file.jpg>
    python3 tools/inverloch/torn_card.py loading    the town again, for Inverloch's loading screen: wide, tall for a phone, and the soft copy of each, into town3d/loading/

Each picture is two 1800 x 945 crops in tools/inverloch/torn/, <name>-photo.jpg and <name>-model.jpg, that line up with each other (where each was taken from is in town3d/README.md, "Inverloch Prime's
torn link picture"), and a line in TORN. After a new main one, put Inverloch's `share` in build.py's PRIME up one and its `alt` right, or Facebook and Messages go on showing the one they kept.
Uses Pillow, numpy and the Inter font.
"""
import glob, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

here = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# where the tear starts at the top and ends at the bottom (of 1200), how much the photo's lifted (brightness, contrast, colour), how far the tear wanders, and how wide its bare paper is
TORN = {"town": (640, 572, 1.0, 1.0, 1.0, .25, 17), "jetty": (700, 605, 1.10, 1.08, 1.12, 1, 15)}
NAME = {"town": 640}  # how far across the logo and name start, where it isn't 40: on the model's lawn, clear of the tear
S, W, H = 2, 2400, 1260  # drawn at twice the size and shrunk

def wander(rng, n, steps):
    """A line that wanders: big slow bends, with smaller ones on them."""
    out, x = np.zeros(n), np.arange(n)
    for step, much in steps:
        k = int(n // step + 3); out += much * np.interp(x, np.arange(k) * step, rng.uniform(-1, 1, k))
    return out

def font(name, size): return ImageFont.truetype(glob.glob(f"/usr/share/fonts/**/{name}.otf", recursive=True)[0], size * S)

def tear(photo, model, top, foot, loose, strip, seed=11):
    """The photo on the left and the model on the right, the same size, torn from `top` to `foot` (px across). loose, strip: as in TORN. For the loading screen: card() has its own of this, from before, so the shared picture stays as it is."""
    W, H = photo.size; rng = np.random.default_rng(seed); t = np.arange(H) / H; S = 3
    edge = top + (foot - top) * t + 16 * loose * S * np.sin(t * 5.2 + .6) + wander(rng, H, [(150 * S, 22 * S * loose), (46 * S, 11 * S * loose), (15 * S, 5 * S), (5 * S, 2.2 * S), (2 * S, .9 * S)])
    bare = np.clip(strip * S + wander(rng, H, [(90 * S, 8 * S), (24 * S, 5 * S), (7 * S, 3 * S), (3, 1.4 * S)]), 4 * S, 34 * S)
    x = np.arange(W)[None, :]; left = lambda e: np.clip(e[:, None] - x + .5, 0, 1); on, paper = left(edge), left(edge + bare)
    shade = np.roll(np.asarray(Image.fromarray((paper * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(9 * S))) / 255., (5 * S, 9 * S), (0, 1)); shade[:, :60 * S] = 1; shade[:5 * S] = shade[5 * S]
    grain = np.asarray(Image.fromarray(rng.normal(0, 1, (H // 2, W // 2)).astype("float32")).resize((W, H), Image.BICUBIC)); deep = np.clip((edge[:, None] + bare[:, None] - x) / bare[:, None], 0, 1)
    sheet = np.array([250, 248, 243.])[None, None] * (.9 + .1 * np.minimum(1, (1 - deep) * 1.6 + .15))[..., None] + grain[..., None] * 4
    out = np.asarray(model, float) * (1 - .5 * shade[..., None]); out = out * (1 - paper[..., None]) + sheet * paper[..., None]
    lip = np.clip(1 - (edge[:, None] - x) / (5 * S), 0, 1) * .18; out = out * (1 - on[..., None]) + np.asarray(photo, float) * (1 - lip[..., None]) * on[..., None]
    return Image.fromarray(np.clip(out, 0, 255).astype("uint8")), edge, bare

# The loading screen's two: x, y, w and h of each (in the photo's own 4080 x 3060), how big it's saved, how far down its caption is, and how wide the tear's bare paper is. The halves are that photo's (60, 100) to (2860, 3060), at 0.7.
# No logo, name or shade: the loading screen puts its own words and shade over the bottom. The caption is well down, as a wide screen cuts a fifth off the top and a long phone as much off each side. Wide stops short of the Visitor Information sign.
# LINE: where the tear is at y 718 and y 2167, as in the shared picture
LOADING = {"wide": ((60, 640, 2640, 1650), (1600, 1000), .232, 10), "tall": ((730, 273, 1500, 2666.67), (900, 1600), .125, 10)}; LINE = (1523, 1373)
CALLED = "Inverloch 3D"  # what the loading screen calls the town (Ash, 31 December 2026: "Redo the Inverloch loading screen with the name Inverloch 3D"). The shared picture says Inverloch Prime
NAVY, GOLD, WHITE = (18, 50, 77), (255, 211, 107), (255, 255, 255)  # the loading screen's own: its background, its ring and its words

def slip(im, x0, x1, y0, y1, fill, r, left):
    """A slip of paper on `im` with a soft shadow, its outside end rounded by r (the left one or the right). The other end goes under the tear."""
    on = Image.new("L", im.size, 0); ImageDraw.Draw(on).rounded_rectangle([x0, y0, x1, y1], r, fill=255, corners=(left, not left, not left, left))
    dark = Image.fromarray(np.roll(np.asarray(on.filter(ImageFilter.GaussianBlur(10))), 6, 0)).point(lambda v: int(v * .45)); im.paste((6, 14, 22), (0, 0), dark); im.paste(fill, (0, 0), on)

def loading(shape):
    """One caption across both halves, torn with the picture: Real Photo on the photo, the town's name on the model (Ash, 30 December 2026: "can you render this a bit nicer. Real Photo / Inverloch Prime", then "decrease the tear a bit")."""
    (x, y, w, h), size, down, strip = LOADING[shape]; S = 2; big = (size[0] * S, size[1] * S); k = big[0] / w
    photo, model = (Image.open(os.path.join(here, "tools/inverloch/torn", f"loading-{n}.jpg")).convert("RGB").crop([round(v * .7) for v in (x - 60, y - 100, x - 60 + w, y - 100 + h)]).resize(big, Image.LANCZOS) for n in ("photo", "model"))
    at = lambda row: (LINE[0] + (LINE[1] - LINE[0]) * (row - 718) / 1449 - x) * k; go = lambda: tear(photo, model, at(y), at(y + h), .25, strip)
    _, edge, bare = go(); px = 28 * S; f = ImageFont.truetype(glob.glob("/usr/share/fonts/**/InterDisplay-Bold.otf", recursive=True)[0], px); top = round(big[1] * down); foot = top + round(px * 1.86); mid = (top + foot) // 2; gap, pad, r = px * .5, px * .62, round(px * .32)
    e, over = edge[top:foot], (edge + bare)[top:foot]  # (where the tear is beside the caption: the words keep clear of the paper, and the slips go under it)
    slip(photo, e.min() - gap - f.getlength("Real Photo") - pad, e.max() + 10 * S, top, foot, NAVY, r, True); ImageDraw.Draw(photo).text((e.min() - gap, mid), "Real Photo", font=f, fill=WHITE, anchor="rm")
    slip(model, e.min() - 10 * S, over.max() + gap + f.getlength(CALLED) + pad, top, foot, GOLD, r, False); ImageDraw.Draw(model).text((over.max() + gap, mid), CALLED, font=f, fill=NAVY, anchor="lm")
    return go()[0].resize(size, Image.LANCZOS)

def card(name):
    top, foot, bright, contrast, colour, loose, strip = TORN[name]; rng = np.random.default_rng(11)
    photo, model = (Image.open(os.path.join(here, "tools/inverloch/torn", f"{name}-{k}.jpg")).convert("RGB").resize((W, H), Image.LANCZOS) for k in ("photo", "model"))
    for how, k in ((ImageEnhance.Brightness, bright), (ImageEnhance.Contrast, contrast), (ImageEnhance.Color, colour)): photo = how(photo).enhance(k)
    t = np.arange(H) / H; edge = (top + (foot - top) * t + 16 * loose * np.sin(t * 5.2 + .6)) * S + wander(rng, H, [(150 * S, 22 * S * loose), (46 * S, 11 * S * loose), (15 * S, 5 * S), (5 * S, 2.2 * S), (2 * S, .9 * S)])
    bare = np.clip(strip * S + wander(rng, H, [(90 * S, 8 * S), (24 * S, 5 * S), (7 * S, 3 * S), (3, 1.4 * S)]), 4 * S, 34 * S)  # how wide the bare paper is
    x = np.arange(W)[None, :]; left = lambda e: np.clip(e[:, None] - x + .5, 0, 1); on, paper = left(edge), left(edge + bare)
    shade = np.roll(np.asarray(Image.fromarray((paper * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(9 * S))) / 255., (5 * S, 9 * S), (0, 1)); shade[:, :60 * S] = 1; shade[:5 * S] = shade[5 * S]
    grain = np.asarray(Image.fromarray(rng.normal(0, 1, (H // 2, W // 2)).astype("float32")).resize((W, H), Image.BICUBIC)); deep = np.clip((edge[:, None] + bare[:, None] - x) / bare[:, None], 0, 1)
    sheet = np.array([250, 248, 243.])[None, None] * (.9 + .1 * np.minimum(1, (1 - deep) * 1.6 + .15))[..., None] + grain[..., None] * 4
    out = np.asarray(model, float) * (1 - .5 * shade[..., None]); out = out * (1 - paper[..., None]) + sheet * paper[..., None]
    lip = np.clip(1 - (edge[:, None] - x) / (5 * S), 0, 1) * .18; out = out * (1 - on[..., None]) + np.asarray(photo, float) * (1 - lip[..., None]) * on[..., None]
    dark = (np.clip((t - .6) / .4, 0, 1) ** 1.3 * .8)[:, None, None]; im = Image.fromarray(np.clip(out * (1 - dark) + np.array([10, 18, 26.]) * dark, 0, 255).astype("uint8")); d = ImageDraw.Draw(im, "RGBA")
    n = NAME.get(name, 40); icon = Image.open(os.path.join(here, "local/inv/explore-icon-512.png")).convert("RGB").resize((104 * S, 104 * S), Image.LANCZOS); mask = Image.new("L", icon.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, icon.width - 1, icon.height - 1], 24 * S, fill=255); im.paste(icon, (n * S, 488 * S), mask)
    d.text(((n + 124) * S, 489 * S), "Inverloch Prime", font=font("InterDisplay-ExtraBold", 53), fill=(255, 255, 255)); d.text(((n + 126) * S, 553 * S), "Explore the real town in 3D, free", font=font("Inter-Medium", 24), fill=(232, 240, 245))
    f = font("Inter-SemiBold", 24)
    for words, at, right in (("Real photo", 40, False), ("3D model", 1160, True)):
        w = d.textlength(words, font=f) + 36 * S; a = at * S - (w if right else 0)
        d.rounded_rectangle([a, 36 * S, a + w, 82 * S], 23 * S, fill=(10, 18, 26, 190)); d.text((a + w / 2, 59 * S), words, font=f, fill=(255, 255, 255), anchor="mm")
    return im.resize((1200, 630), Image.LANCZOS)

if __name__ == "__main__":
    name = (sys.argv[1:] + ["town"])[0]
    if name == "loading":
        import hashlib
        for shape, small in (("wide", (560, 350)), ("tall", (320, 569))):
            im, to = loading(shape), os.path.join(here, "town3d/loading", f"inverloch-{shape}"); im.save(to + ".webp", quality=65, method=6); im.resize(small, Image.LANCZOS).save(to + "-soft.webp", quality=30, method=6)
            print(shape, os.path.getsize(to + ".webp"), "soft", os.path.getsize(to + "-soft.webp"), "?v=" + hashlib.sha256(open(to + ".webp", "rb").read()).hexdigest()[:8])
        sys.exit()
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(here, "local/inv", "explore-share.jpg" if name == "town" else f"places/{name}.jpg")
    card(name).save(out, quality=89, subsampling=0, optimize=True); print("wrote", out, os.path.getsize(out))
