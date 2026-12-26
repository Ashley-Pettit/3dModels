#!/usr/bin/env python3
"""Moorooka's model: the people out walking keep to the middle of the footpath.

    python3 tools/walkers/on_the_path.py            # patches town3d/moorooka/moorooka-model.js (raise its ?v= in app.html and beta/app.html after)
    python3 tools/walkers/on_the_path.py --check    # says whether it's in

Each side of a street has a number in town.json's `footpaths`: how far the middle of its footpath is from the kerb. The model walked everybody 1.1 m further out than that. It was right when the number
was the footpath's near edge and the strip was drawn 2.2 m wide. Since 12 December 2026 the paths are drawn 1.4 m wide with the number down the middle (tools/ground/lidar/footpaths_osm.py), so everyone
walked on the grass beside them, 40 cm off the edge: measured on 1,154 sides of street, 1.1 m off the middle on average. Where there's no number (the shops, paved from the wall to the kerb), it's as it was.

It stops, changing nothing, unless it finds the text exactly once. If the file clashes with main, take main's copy and run it again.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MODEL = ROOT / "town3d/moorooka/moorooka-model.js"
OLD = "const A=p.width/2+_+1.1;"
NEW = "const A=p.width/2+_+(g&&g[S>0?0:1]>0?0:1.1);"


def main():
    s = MODEL.read_text(encoding="utf-8")
    if "--check" in sys.argv:
        ok = s.count(NEW) == 1
        print("people walk down the middle of the footpath" if ok else "the model doesn't have it")
        sys.exit(0 if ok else 1)
    if NEW in s:
        sys.exit("the model has it already")
    if s.count(OLD) != 1:
        sys.exit(f"{s.count(OLD)} matches, not 1. Nothing's been changed")
    MODEL.write_text(s.replace(OLD, NEW), encoding="utf-8")
    print("patched: raise moorooka-model.js's ?v= in app.html and beta/app.html")


if __name__ == "__main__":
    main()
