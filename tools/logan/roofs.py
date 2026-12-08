#!/usr/bin/env python3
"""Let logan-model.js read the roof colours and solar panels that buildings.bin carries after its boxes.

buildings.bin (magic 826427212, then the count n) holds each building's x and z (Uint16), then its width, depth, angle, eave
and roof heights (Uint8, a plane each). After those, tools/logan/roofs/encode.py adds what Queensland's aerial photo shows of
each roof:

    uint32 1179603538 ("RF01"), uint16 the palette's size P, uint16 0,
    P x 3 bytes: the palette (sRGB),
    n bytes: each roof's colour in the palette, 1 to P (0: not read),
    n bytes: how much of each roof is solar panels, 0 to 254 (255: not known, as on a dark roof).

This puts the reading into the bundle's decoder, as `roofC` (four bytes a building: the colour, then the panels; all 0 and
255 where there's no reading). buildings-section.js passes it to the shader as `aRoofC`. Without the extra block the bundle
works as before.

    python3 tools/logan/roofs.py            # writes town3d/logan/logan-model.js
    python3 tools/logan/roofs.py --check    # says whether the bundle already reads it

Run it after a rebuild from ai-forge. Then raise ?v= on logan-model.js in app.html and beta/app.html.
"""
import sys
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[2] / "town3d" / "logan" / "logan-model.js"
OLD = "a.roof[l]=o[4*n+l]/4;return a}"
NEW = ("a.roof[l]=o[4*n+l]/4;{const lgAt=8+9*n;if(i.byteLength>=lgAt+8&&e.getUint32(lgAt,!0)===1179603538){"
       "const lgP=e.getUint16(lgAt+4,!0),lgPal=new Uint8Array(i,lgAt+8,lgP*3),lgIdx=new Uint8Array(i,lgAt+8+lgP*3,n),"
       "lgSol=new Uint8Array(i,lgAt+8+lgP*3+n,n);a.roofC=new Uint8Array(n*4);for(let l=0;l<n;l++){const k=lgIdx[l];"
       "k?(a.roofC[l*4]=lgPal[k*3-3],a.roofC[l*4+1]=lgPal[k*3-2],a.roofC[l*4+2]=lgPal[k*3-1],a.roofC[l*4+3]=lgSol[l]):a.roofC[l*4+3]=255}}}"
       "return a}")


def main():
    b = BUNDLE.read_text(encoding="utf8")
    if b.count(NEW) == 1:
        print("logan-model.js already reads the roofs.")
        return
    if "--check" in sys.argv:
        raise SystemExit("logan-model.js doesn't read the roofs: run tools/logan/roofs.py")
    if b.count(OLD) != 1:
        raise SystemExit("The decoder has changed shape: %r must be there once." % OLD)
    BUNDLE.write_text(b.replace(OLD, NEW), encoding="utf8")
    print("logan-model.js reads the roofs now.")


if __name__ == "__main__":
    main()
