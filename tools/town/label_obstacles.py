"""Let Explore tell Inverloch's and Moorooka's models where the buttons are, so a place name is put away there and not cut in half.

Both models know how to keep a name clear of a list of boxes (setLabelObstacles), as they keep the names clear of each other, and app.html has always
handed them the strip along the top and, on a phone, the one round the sticks. But neither model's handle passed it on, so all that kept the names out
was the edge of their layer (clip-path in app.html): one near the top was sliced through, half a name in the middle of the sky (27 December 2026).
Logan's model has always passed it on.

The bundles are built from the ai-forge repository and patched in place, so a rebuild from source loses this: run it again after one, and raise their
?v= in app.html (and Moorooka's in beta/app.html, which shares it).

    python3 tools/town/label_obstacles.py            # patches both
    python3 tools/town/label_obstacles.py --check    # says whether both have it

It changes nothing unless it finds each piece of text exactly once.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HANDLE = re.compile(r"([,{])setLabelsVisible:(\w+)=>(\w+)\.setLabelsVisible\(\2\),")


def main():
    page = (ROOT / "app.html").read_text(encoding="utf-8")
    inv = re.search(r"inverloch-model-v\d+-[0-9a-f]+\.js", page)[0]  # (the one the page opens)
    out = []
    for name in (inv, "moorooka/moorooka-model.js"):
        path = ROOT / "town3d" / name
        s = path.read_text(encoding="utf-8")
        if "setLabelObstacles:" in s:
            out.append((name, None))
            continue
        if "setObstacles(t){this.obstacles=t}" not in s or len(HANDLE.findall(s)) != 1:
            sys.exit(f"{name}: this build is different. Nothing's been changed")
        out.append((name, (path, HANDLE.sub(lambda m: f"{m[0]}setLabelObstacles:{m[2]}=>{m[3]}.setLabelObstacles({m[2]}),", s))))
    if "--check" in sys.argv:
        missing = [n for n, p in out if p]
        print("missing from " + " and ".join(missing) if missing else "both models have it")
        sys.exit(1 if missing else 0)
    for name, patch in out:
        if patch:
            patch[0].write_text(patch[1], encoding="utf-8")
        print(f"{name}: {'patched, raise its ?v=' if patch else 'had it already'}")


if __name__ == "__main__":
    main()
