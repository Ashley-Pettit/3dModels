"""Let Explore lighten Logan's quality settings on a phone (window.anLoganTune), in town3d/logan/logan-model.js.

Ash, 12 December 2026: "With Logan I'd prefer if newer phones start on high graphics but do memory improvements so it doesn't
jitter. Keep in mind memory improvements are high risk so keep as seperate pr". Logan's high quality on a computer holds about
315 MB of 3D shapes (the terrain at full resolution is 39 MB of it, 1.77 million triangles) and a 4096 px shadow map (64 MB more),
and draws at twice the screen's CSS pixels. His iPhone has closed Logan by itself at low quality holding 230 MB.

This lets Explore change the quality table's numbers for one quality before the model is made: window.anLoganTune = { high:
{ shadow: 2048, pixelRatio: 1.5, step: 2 } } (app.html sets it for Logan on a touch screen) merges over U_.high, the model's own
{ step, range, minArea, trees, shadow, pixelRatio }. With it unset the model is as before.

logan-model.js is built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this
again after one, and raise logan-model.js?v= in app.html and beta/app.html.

    python3 tools/logan/phone_tune.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/phone_tune.py --check    # says whether the bundle already holds it
"""
import sys
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[2] / "town3d" / "logan" / "logan-model.js"
OLD = "this.quality=this.pickQuality();const e=U_[this.quality];"
NEW = "this.quality=this.pickQuality();const e={...U_[this.quality],...(window.anLoganTune&&window.anLoganTune[this.quality]||{})};"


def main():
    b = BUNDLE.read_text(encoding="utf8")
    if NEW in b:
        print("logan-model.js holds phone_tune.")
        return
    if "--check" in sys.argv:
        raise SystemExit("logan-model.js lacks tools/logan/phone_tune.py's patch: run it")
    if b.count(OLD) != 1:
        raise SystemExit("logan-model.js has changed shape: %r is there %d times." % (OLD, b.count(OLD)))
    BUNDLE.write_text(b.replace(OLD, NEW), encoding="utf8")
    print("logan-model.js: its quality numbers can be tuned (window.anLoganTune)")


if __name__ == "__main__":
    main()
