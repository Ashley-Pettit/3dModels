#!/usr/bin/env python3
"""Let Moorooka's and Logan's models drop the JS copies of geometry once it's drawn (Inverloch's does this in its source, v73).

Ash, 11 December 2026: the Move stick dropping in every town, and his iPhone's other apps struggling until he closed the browser:
"Mem issue I believe certainly". A heap snapshot of Moorooka showed 380 MB of JS heap, 246 MB of it array buffers, about 150 MB of
that the JS copies of geometry already on the graphics card (Inverloch's: 298 MB, cut to 242 MB by v73).

The bundles are built elsewhere, so this patches three.js's Object3D.onAfterRender in each (it's an empty method, and each bundle
has it once). After a mesh is first drawn: its geometry's bounds are worked out (for culling), then the arrays of its position,
normal, color, uv and glow attributes and its index are swapped for empty ones. A geometry with any other attribute (the flood's
aLevel and aWet, which it rewrites) or userData.keepArrays is left alone, as is any dynamic or instanced attribute. Nothing in
these models reads those arrays after drawing (no raycasts against geometry: Logan's groundPoint walks the height field).

    python3 tools/memory/free_arrays.py            # patches town3d/moorooka/moorooka-model.js and town3d/logan/logan-model.js
    python3 tools/memory/free_arrays.py --check    # says whether they hold it

Run it again after either bundle is rebuilt (after tools/logan/overlay.py for Logan), and raise their ?v= in app.html.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BUNDLES = [ROOT / "town3d" / "moorooka" / "moorooka-model.js", ROOT / "town3d" / "logan" / "logan-model.js"]
ANCHOR = "onAfterRender(){}"
BODY = ("onAfterRender(r,s,c,g){/*bsFreeArrays*/if(!g||!g.isBufferGeometry||g.userData.keepArrays)return;"
        "const F=globalThis.__bsFreed||(globalThis.__bsFreed=new WeakSet);if(F.has(g))return;F.add(g);"
        "const K=[\"position\",\"normal\",\"color\",\"uv\",\"glow\"],N=Object.keys(g.attributes);if(N.some(n=>!K.includes(n)))return;"
        "g.boundingSphere||g.computeBoundingSphere();g.boundingBox||g.computeBoundingBox();"
        "const E=globalThis.__bsEmpty||(globalThis.__bsEmpty=new Map);"
        "for(const a of [...N.map(n=>g.attributes[n]),g.index]){if(!a||!a.isBufferAttribute||a.isInstancedBufferAttribute||a.isInterleavedBufferAttribute||a.usage!==35044||!a.array||a.array.length<192)continue;"
        "const C=a.array.constructor;E.has(C)||E.set(C,new C(0));a.array=E.get(C)}}")


def main():
    for p in BUNDLES:
        b = p.read_text(encoding="utf8")
        if "/*bsFreeArrays*/" in b:
            print(f"{p.name}: already holds it")
            continue
        if "--check" in sys.argv:
            raise SystemExit(f"{p.name} does not hold tools/memory/free_arrays.py's patch: run it")
        if b.count(ANCHOR) != 1:
            raise SystemExit(f"{p.name} has changed shape: {ANCHOR!r} must be there once")
        p.write_text(b.replace(ANCHOR, BODY), encoding="utf8")
        print(f"{p.name}: patched")


if __name__ == "__main__":
    main()
