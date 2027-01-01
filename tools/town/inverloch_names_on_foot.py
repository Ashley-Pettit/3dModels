"""Inverloch's floating place names ask the page where they go while you're on foot. From above, and in anything you drive or fly, they're as they were.

Ash, 1 January 2027: "On foot I often see black and white labels that I cant actually get to. Plan only. No change to sky view", and of the plan's choices, "Only places you can see". The model shows a name to 350 m from the ground,
whatever's in the way, 12 to 26 m over the middle of its place. Where each goes on foot, and when it can be seen, is town3d/inverloch-foot-names.mjs; here the model's list of names asks it (`anFootNames`, set in app.html) at the start
of a frame, only while `anOnFoot` says you're walking, and uses its spot in place of the name's own. With neither there, or in Sky view, not a number is different.

The bundle's built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this again after one, and raise the model's ?v= in app.html.

    python3 tools/town/inverloch_names_on_foot.py            # patches the model
    python3 tools/town/inverloch_names_on_foot.py --check    # says whether it holds it
"""
import sys
from pathlib import Path

PATH = Path(__file__).resolve().parents[2] / "town3d" / "inverloch-model-v78-13cee243.js"
SWAPS = [
    ("update(t,e,n,s=1/0){if(!this.visible)return;const r=[...this.obstacles];",
     "update(t,e,n,s=1/0){if(!this.visible)return;const anF=globalThis.anOnFoot?.()?globalThis.anFootNames?.(t.position):null,r=[...this.obstacles];"),
    ("o.w||(o.w=o.el.offsetWidth,o.h=o.el.offsetHeight);const a=o.place;",
     "o.w||(o.w=o.el.offsetWidth,o.h=o.el.offsetHeight);const a=anF?anF(o.place):o.place;"),
]


def main():
    check, b = "--check" in sys.argv, PATH.read_text(encoding="utf-8"); was, bad = b, 0
    for old, new in SWAPS:
        if new in b: continue
        if check: bad += 1; print(f"{PATH.name} lacks {new[-90:]}"); continue
        assert b.count(old) == 1, f"{b.count(old)} of {old[:90]}"
        b = b.replace(old, new)
    if not check and b != was: PATH.write_text(b, encoding="utf-8"); print("patched", PATH.name)
    elif not bad: print(PATH.name, "asks where its names go on foot")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
