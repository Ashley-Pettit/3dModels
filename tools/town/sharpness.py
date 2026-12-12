"""Let Moorooka's and Logan's models sharpen up again on a phone, and let Explore hold their sharpness still.

Ash, 12 December 2026: "Graphics should be auto up down monitored by the phones performance. There should be a setting to
forcefully override the auto", and "I should be able to see in settings what my graphics are on as determined by the auto".

Both models already lower how many pixels they draw (their pixel ratio, 0.75 times at a step, down to 1) when frames come
slowly, and raise it again after 600 quick frames in a row (10 s), but the raise was only on a computer (`!this.touchy`), so a
phone that had one slow moment stayed blurry until the town was opened again. This makes it:

- raise on a phone too, so the sharpness goes back up once the phone is coping;
- wait twice as long before each raise after a drop (600 quick frames, then 1200, up to 4800: 80 s), so a phone on the edge
  doesn't flick between sharp and blurry;
- do neither while window.anResLock is set (Explore sets it when Graphics in Settings is on a fixed level, not Auto);
- and, for Moorooka, hand Explore the scene (lgDebug, as Logan's model already does), so Settings can say how sharp it is and a
  fixed level can put it back to full sharpness.

The bundles are built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this again
after one, and raise moorooka-model.js?v= and logan-model.js?v= in app.html and beta/app.html.

    python3 tools/town/sharpness.py            # patches town3d/moorooka/moorooka-model.js and town3d/logan/logan-model.js
    python3 tools/town/sharpness.py --check    # says whether both already hold it
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "town3d"
SWAPS = [
    # up on a phone too, and not while locked
    ("!this.touchy&&this.pixelRatio<this.pixelRatioMax&&((this.fastFrames=e<.022?(this.fastFrames||0)+1:0)>600)",
     "!window.anResLock&&this.pixelRatio<this.pixelRatioMax&&((this.fastFrames=e<.022?(this.fastFrames||0)+1:0)>(this.upAfter||600))"),
    # down not while locked, and each drop doubles the wait before the next raise
    ("this.slowFrames>50&&this.pixelRatio>1&&(this.pixelRatio=Math.max(1,this.pixelRatio*.75),",
     "this.slowFrames>50&&!window.anResLock&&this.pixelRatio>1&&(this.upAfter=Math.min(4800,(this.upAfter||600)*2),this.pixelRatio=Math.max(1,this.pixelRatio*.75),"),
]
MOO_SCENE = ("frameCost:()=>n.frameCost()}}return En.CREDIT=lf,En.create=gv",
             "frameCost:()=>n.frameCost(),lgDebug:()=>n}}return En.CREDIT=lf,En.create=gv")
BUNDLES = {"moorooka/moorooka-model.js": SWAPS + [MOO_SCENE], "logan/logan-model.js": SWAPS}


def main():
    check = "--check" in sys.argv
    missing = []
    for name, swaps in BUNDLES.items():
        path = ROOT / name
        b = path.read_text(encoding="utf8")
        changed = False
        for old, new in swaps:
            if new in b:
                continue
            if check:
                missing.append(name)
                break
            if b.count(old) != 1:
                raise SystemExit("%s has changed shape: %r is there %d times." % (name, old[:60], b.count(old)))
            b = b.replace(old, new)
            changed = True
        if changed:
            path.write_text(b, encoding="utf8")
            print(name + ": sharpens up again on a phone, and holds still while locked")
        elif not check:
            print(name + " already holds it.")
    if check:
        if missing:
            raise SystemExit("Lacking tools/town/sharpness.py's patch: " + ", ".join(sorted(set(missing))) + ". Run it.")
        print("Both models hold sharpness.py.")


if __name__ == "__main__":
    main()
