#!/usr/bin/env python3
"""Put tools/logan/buildings-section.js into town3d/logan/logan-model.js.

logan-model.js is built from the ai-forge repository (src/features/logan3d), then patched in place. The part that draws
the city's buildings (from `const Yi=2e3,Ta=` up to `const yr=1;class Vg{`) is kept here as buildings-section.js, so it
can be read, changed and put back after a rebuild from ai-forge. Its JavaScript uses the bundle's own short names (qt,
Qt, fa, ni, on and so on): if a rebuild renames them, the section has to follow.

    python3 tools/logan/splice.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/splice.py --check    # says whether the bundle already holds the section

After changing the bundle, raise ?v= on logan-model.js in app.html and beta/app.html (TOWNS) so phones fetch it.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BUNDLE = ROOT / "town3d" / "logan" / "logan-model.js"
SECTION = Path(__file__).with_name("buildings-section.js")
START, END = "const Yi=2e3,Ta=", "const yr=1;class Vg{"


def main():
    bundle = BUNDLE.read_text(encoding="utf8")
    section = SECTION.read_text(encoding="utf8").rstrip("\n")
    if bundle.count(START) != 1 or bundle.count(END) != 1 or not section.startswith(START):
        raise SystemExit("The bundle or the section has changed shape: %r and %r must each be there once." % (START, END))
    a, b = bundle.index(START), bundle.index(END)
    if bundle[a:b] == section:
        print("logan-model.js already holds the section (%d bytes)." % len(bundle))
        return
    if "--check" in sys.argv:
        raise SystemExit("logan-model.js does not hold tools/logan/buildings-section.js: run tools/logan/splice.py")
    out = bundle[:a] + section + bundle[b:]
    BUNDLE.write_text(out, encoding="utf8")
    print("logan-model.js: %d -> %d bytes" % (len(bundle), len(out)))


if __name__ == "__main__":
    main()
