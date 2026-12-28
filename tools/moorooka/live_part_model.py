#!/usr/bin/env python3
"""Moorooka's model: hand back the mesh of a shape that's bent as it's shown.

    python3 tools/moorooka/live_part_model.py            # patches town3d/moorooka/moorooka-model.js (raise its ?v= in app.html and beta/app.html after)
    python3 tools/moorooka/live_part_model.py --check    # says whether it's in

The animals (town3d/moorooka-animals.mjs) are each one mesh, bent on its bones a few times a second by writing over its own lists of corners. For that they have to be told which mesh is theirs.
Inverloch's model does it (`onMesh`), and this one didn't, so the ibis stood with its wings out as it was first drawn. A part with `live: true` has its `onMesh` called here as well, before the model
would pack its lists or cut it into blocks. Only those: other parts that carry an `onMesh`, for Inverloch's sake, are drawn here as they always were.

It stops, changing nothing, unless it finds the text exactly once. If the file clashes with main, take main's copy and run it again.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MODEL = ROOT / "town3d/moorooka/moorooka-model.js"
OLD = "h.receiveShadow=!0,e.add(...anMooBlocks(h,this.hf)),anPackPart(h.anBits)"
NEW = "h.receiveShadow=!0,s.live&&s.onMesh&&s.onMesh(h),e.add(...anMooBlocks(h,this.hf)),anPackPart(h.anBits)"


def main():
    s = MODEL.read_text(encoding="utf-8")
    if "--check" in sys.argv:
        ok = s.count(NEW) == 1
        print("a shape that's bent as it's shown gets its mesh" if ok else "the model doesn't have it")
        sys.exit(0 if ok else 1)
    if NEW in s:
        sys.exit("the model has it already")
    if s.count(OLD) != 1:
        sys.exit(f"{s.count(OLD)} matches, not 1. Nothing's been changed")
    MODEL.write_text(s.replace(OLD, NEW), encoding="utf-8")
    print("patched: raise moorooka-model.js's ?v= in app.html and beta/app.html")


if __name__ == "__main__":
    main()
