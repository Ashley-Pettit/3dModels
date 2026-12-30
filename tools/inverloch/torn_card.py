"""Inverloch Prime's link preview: a real photo on the left, the model from the same spot on the right, and a torn paper edge between them. The main one's the town by the Rotary clock, and the
jetty's own link has the jetty (Ash, 30 December 2026: "try one with the clock aswell", "I want to see some of the town", then "thats nice use that").

    python3 tools/inverloch/torn_card.py            the town, into local/inv/explore-share.jpg
    python3 tools/inverloch/torn_card.py jetty      the jetty, into local/inv/places/jetty.jpg
    python3 tools/inverloch/torn_card.py <name> <file.jpg>

Each picture is two 1800 x 945 crops in tools/inverloch/torn/, <name>-photo.jpg and <name>-model.jpg, that line up with each other (where each was taken from is in town3d/README.md, "Inverloch Prime's
torn link picture"), and a line in TORN. After a new main one, put Inverloch's `share` in build.py's PRIME up one and its `alt` right, or Facebook and Messages go on showing the one they kept.
Uses Pillow, numpy and the Inter font.
"""
import glob, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

here = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# where the tear starts at the top and ends at the bottom (of 1200), how much the photo's lifted (brightness, contrast, colour), how far the tear wanders, and how wide its bare paper is.
# Then, if the photo's on the right and the model on the left, a spot the tear goes right through
TORN = {"middle": (640, 572, 1.0, 1.0, 1.0, .25, 17),
        "town": (690, 578, 1.0, 1.0, 1.0, .35, 19), "jetty": (700, 605, 1.10, 1.08, 1.12, 1, 15)}
S, W, H = 2, 2400, 1260  # drawn at twice the size and shrunk

def wander(rng, n, steps):
    """A line that wanders: big slow bends, with smaller ones on them."""
    out, x = np.zeros(n), np.arange(n)
    for step, much in steps:
        k = int(n // step + 3); out += much * np.interp(x, np.arange(k) * step, rng.uniform(-1, 1, k))
    return out

def font(name, size): return ImageFont.truetype(glob.glob(f"/usr/share/fonts/**/{name}.otf", recursive=True)[0], size * S)

NAME = {"middle": 640}  # how far across the name starts, where it isn't 40: clear of the tear

def card(name):
    top, foot, bright, contrast, colour, loose, strip, *through = TORN[name]; rng = np.random.default_rng(11)
    photo, model = (Image.open(os.path.join(here, "tools/inverloch/torn", f"{name}-{k}.jpg")).convert("RGB").resize((W, H), Image.LANCZOS) for k in ("photo", "model"))
    if through: photo, model = ImageOps.mirror(photo), ImageOps.mirror(model); top, foot = 1200 - top, 1200 - foot  # (worked out the other way round, then turned back)
    for how, k in ((ImageEnhance.Brightness, bright), (ImageEnhance.Contrast, contrast), (ImageEnhance.Color, colour)): photo = how(photo).enhance(k)
    t = np.arange(H) / H; edge = (top + (foot - top) * t + 16 * loose * np.sin(t * 5.2 + .6)) * S + wander(rng, H, [(150 * S, 22 * S * loose), (46 * S, 11 * S * loose), (15 * S, 5 * S), (5 * S, 2.2 * S), (2 * S, .9 * S)])
    bare = np.clip(strip * S + wander(rng, H, [(90 * S, 8 * S), (24 * S, 5 * S), (7 * S, 3 * S), (3, 1.4 * S)]), 4 * S, 34 * S)  # how wide the bare paper is
    if through: y = through[0][1] * S; edge += (1200 - through[0][0]) * S - edge[y] - bare[y] / 2
    x = np.arange(W)[None, :]; left = lambda e: np.clip(e[:, None] - x + .5, 0, 1); on, paper = left(edge), left(edge + bare)
    shade = np.roll(np.asarray(Image.fromarray((paper * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(9 * S))) / 255., (5 * S, 9 * S), (0, 1)); shade[:, :60 * S] = 1; shade[:5 * S] = shade[5 * S]
    grain = np.asarray(Image.fromarray(rng.normal(0, 1, (H // 2, W // 2)).astype("float32")).resize((W, H), Image.BICUBIC)); deep = np.clip((edge[:, None] + bare[:, None] - x) / bare[:, None], 0, 1)
    sheet = np.array([250, 248, 243.])[None, None] * (.9 + .1 * np.minimum(1, (1 - deep) * 1.6 + .15))[..., None] + grain[..., None] * 4
    out = np.asarray(model, float) * (1 - .5 * shade[..., None]); out = out * (1 - paper[..., None]) + sheet * paper[..., None]
    lip = np.clip(1 - (edge[:, None] - x) / (5 * S), 0, 1) * .18; out = out * (1 - on[..., None]) + np.asarray(photo, float) * (1 - lip[..., None]) * on[..., None]
    if through: out = out[:, ::-1]
    dark = (np.clip((t - .6) / .4, 0, 1) ** 1.3 * .8)[:, None, None]; im = Image.fromarray(np.clip(out * (1 - dark) + np.array([10, 18, 26.]) * dark, 0, 255).astype("uint8")); d = ImageDraw.Draw(im, "RGBA")
    n = NAME.get(name, 40); icon = Image.open(os.path.join(here, "local/inv/explore-icon-512.png")).convert("RGB").resize((104 * S, 104 * S), Image.LANCZOS); mask = Image.new("L", icon.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, icon.width - 1, icon.height - 1], 24 * S, fill=255); im.paste(icon, (n * S, 488 * S), mask)
    d.text(((n + 124) * S, 489 * S), "Inverloch Prime", font=font("InterDisplay-ExtraBold", 53), fill=(255, 255, 255)); d.text(((n + 126) * S, 553 * S), "Explore the real town in 3D, free", font=font("Inter-Medium", 24), fill=(232, 240, 245))
    f = font("Inter-SemiBold", 24)
    for words, at, right in (("3D model" if through else "Real photo", 186 if through else 40, False), ("Real photo" if through else "3D model", 1160, True)):
        w = d.textlength(words, font=f) + 36 * S; a = at * S - (w if right else 0)
        d.rounded_rectangle([a, 36 * S, a + w, 82 * S], 23 * S, fill=(10, 18, 26, 190)); d.text((a + w / 2, 59 * S), words, font=f, fill=(255, 255, 255), anchor="mm")
    return im.resize((1200, 630), Image.LANCZOS)

if __name__ == "__main__":
    name = (sys.argv[1:] + ["town"])[0]; out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(here, "local/inv", "explore-share.jpg" if name == "town" else f"places/{name}.jpg")
    card(name).save(out, quality=89, subsampling=0, optimize=True); print("wrote", out, os.path.getsize(out))
