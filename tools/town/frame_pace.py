"""How often Inverloch is drawn is asked of Explore, before each frame, instead of being 30 or 60 times a second.

Ash, 30 December 2026, of the Frame-rate target in Settings: "Can you remove this and just make it automatic?", then "why hard code numbers?" The model could only aim for 30 or 60. What decides now is `townPace` in app.html: it goes by
the screen's own rate and by what the device manages, and it's what Explore hands the model as `frameTarget`. This has the model:

- take that as it is, where it's something that can be asked (`takeFrame`). A plain 30 or 60 still does what it did, for beta/app.html's older copies and for tools/playtest/performance, which holds it still;
- tell it when the sharpness is as low as it goes, as that's when a slower rate is the next thing to try.

The bundle's built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this again after one (and after tools/lidar/model_lidar.py), and raise the model's ?v= in app.html.

    python3 tools/town/frame_pace.py            # patches the model
    python3 tools/town/frame_pace.py --check    # says whether it holds it
"""
import sys
from pathlib import Path

PATH = Path(__file__).resolve().parents[2] / "town3d" / "inverloch-model-v78-13cee243.js"
SWAPS = [
    ("this.pacing=new n3(s.frameTarget)}", 'this.pacing=typeof s.frameTarget?.takeFrame=="function"?s.frameTarget:new n3(s.frameTarget)}'),
    ("const s=this.pacing.takeFrame(t);", "const s=this.pacing.takeFrame(t,this.resolution.ratio<=this.resolution.floor);"),
]


def main():
    check, b = "--check" in sys.argv, PATH.read_text(encoding="utf-8"); was, bad = b, 0
    for old, new in SWAPS:
        if new in b: continue
        if check: bad += 1; print(f"{PATH.name} lacks {new[:80]}"); continue
        assert b.count(old) == 1, f"{b.count(old)} of {old[:90]}"
        b = b.replace(old, new)
    if not check and b != was: PATH.write_text(b, encoding="utf-8"); print("patched", PATH.name)
    elif not bad: print(PATH.name, "asks how often to draw")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
