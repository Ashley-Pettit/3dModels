"""Lighter shadows on every graphics level but Ultra, in all three towns' models.

Ash, 23 December 2026: "I'm interested in shadows. Can we dial that down on anything other than ultra".

The sun's shadows are a picture of the town drawn from the sun, every frame, before the town itself. The picture alone took 128 MB at High in
Inverloch and Logan (4096 x 4096 points, 4 bytes of colour and 4 of depth each) and 32 MB at Medium, and everything in it is drawn twice. This makes it:

- High: 2048 x 2048 in every town (32 MB). Moorooka's was already that;
- Medium: 1024 x 1024 (8 MB), over 110 m round you, not 180. That's 10.7 cm a point where it was 8.8, so an edge is about as sharp as it was, and shadows end
  about 95 m ahead, not 130. Fewer things stand inside it, so fewer are drawn twice;
- Low has none, as before. Ultra (Inverloch only) is two: "Ultra with high quality shadows", which a phone can't pick, and "Ultra standard" (25 December 2026). The page says how
  big each one's picture is (`anUltraShadow`).
- Inverloch on a computer went down one more on 28 December 2026 (Ash: "i want to dial down even high quality shadows"): Ultra with high quality shadows is 2048 over 180 m (it was
  4096, 128 MB), and High, which is where Auto goes, and Ultra standard have Medium's 1024 over 110 m (they were 2048). High's comes from the page too (`anHighShadow`). A phone's are as they were.
- Moorooka has no Ultra, so its High is two the same way (25 December 2026): "High with high quality shadows" is High as it was, for computers only, and "High standard" has Medium's
  shadows (`anHighShadow`: 1024).

The bundles are built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this again after one, and raise each model's
?v= in app.html.

    python3 tools/town/shadows.py            # patches the three models
    python3 tools/town/shadows.py --check    # says whether they all hold it
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "town3d"
AREA = ("{0}.clamp(e*.7,90,2400)", "{0}.clamp(e*.7,this.sun.shadow.mapSize.x<2048?55:90,2400)")
BUNDLES = {
    "inverloch-model-v78-13cee243.js": ("ie", [
        ("high:{step:1,trees:1,shadow:4096,pixelRatio:2},medium:{step:2,trees:.6,shadow:2048,pixelRatio:1.3}",
         "high:{step:1,trees:1,shadow:2048,pixelRatio:2},medium:{step:2,trees:.6,shadow:1024,pixelRatio:1.3}"),
        ("{...o0[this.quality],step:globalThis.anGroundStep}:o0[this.quality];",
         "{...o0[this.quality],step:globalThis.anGroundStep}:o0[this.quality];this.quality===\"ultra\"&&globalThis.anUltraShadow&&(e={...e,shadow:globalThis.anUltraShadow});"),
        ("shadow:globalThis.anUltraShadow});const n=",
         "shadow:globalThis.anUltraShadow});this.quality===\"high\"&&globalThis.anHighShadow&&(e={...e,shadow:globalThis.anHighShadow});const n=")]),
    "moorooka/moorooka-model.js": ("_e", [
        ("medium:{step:2,trees:.6,shadow:2048,pixelRatio:1.15}", "medium:{step:2,trees:.6,shadow:1024,pixelRatio:1.15}"),
        ("n=c_[e];this.pixelRatio=", "n=e===\"high\"&&globalThis.anHighShadow?{...c_[e],shadow:globalThis.anHighShadow}:c_[e];this.pixelRatio=")]),
    "logan/logan-model.js": ("se", [
        ("trees:[450,15],shadow:4096,pixelRatio:2", "trees:[450,15],shadow:2048,pixelRatio:2"),
        ("trees:[320,19],shadow:2048,pixelRatio:1.3", "trees:[320,19],shadow:1024,pixelRatio:1.3")]),
}


def main():
    check, bad = "--check" in sys.argv, 0
    for name, (maths, swaps) in BUNDLES.items():
        path = ROOT / name; b = path.read_text(encoding="utf-8"); was = b
        for old, new in swaps + [tuple(s.replace("{0}", maths) for s in AREA)]:
            if new in b: continue
            if check: bad += 1; print(f"{name} lacks {new[:60]}"); continue
            assert b.count(old) == 1, f"{name}: {b.count(old)} of {old[:80]}"
            b = b.replace(old, new)
        if not check and b != was: path.write_text(b, encoding="utf-8"); print("patched", name)
        elif not bad: print(name, "holds the lighter shadows")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
