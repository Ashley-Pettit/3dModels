#!/usr/bin/env python3
"""Moorooka's floods: built only while one is showing, and let go of when it's turned off.

Ash, 11 December 2026: "Moorooka is slight laggy. Lazy load flood and pipes and anything in what's here".

The model (moorooka-model.js, built elsewhere) made its flood surface the first time the Flood list opened, before any flood was
picked: one vertex for every 5 m cell of the 660 x 660 height grid (about 14 MB of arrays, kept in JavaScript because it rewrites
them, and the same again on the graphics card). It kept that, and every flood it had shown (about 2.2 MB each, seven floods), for as
long as Moorooka was open, with No flood picked too. This patches the bundle so:
- the Flood list reads floods.json (2 KB) alone, and builds nothing;
- the surface is built when a flood is picked, and only the flood showing is kept;
- No flood takes the surface out of the scene and frees it, arrays, graphics card buffers and material, at once;
- a flood picked, then No flood picked before it had loaded, no longer comes up anyway.

    python3 tools/memory/flood_lazy.py           # patches town3d/moorooka/moorooka-model.js
    python3 tools/memory/flood_lazy.py --check   # says whether it holds it

Run it again after the bundle is rebuilt, and raise moorooka-model.js's ?v= in app.html.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BUNDLE = ROOT / "town3d" / "moorooka" / "moorooka-model.js"
MARK = "/*bsFloodLazy*/"

SWAPS = [
    # floodDrop: from the list's own read of floods.json while no surface is built
    ("get floodDrop(){var e;return((e=this.flood)==null?void 0:e.info.drop)??8}",
     "get floodDrop(){var e,f;return((e=this.flood)==null?void 0:e.info.drop)??((f=this.floodInfoV)==null?void 0:f.drop)??8}"),
    # floods(): the list, from floods.json alone; floodLayer(): the surface, built from it when a flood is picked
    ("async floods(){return(await this.floodLayer()).info.events}"
     "async floodLayer(){if(this.flood)return this.flood;const{floods:e,floodFile:n}=this.options.assets;"
     "if(!e||!n||!this.hf)throw new Error(\"This copy of the model has no floods.\");"
     "this.floodLoading??(this.floodLoading=pl.load(this.hf,e,n,this.abort.signal).then(s=>{if(this.disposed)throw s.dispose(),"
     "new Error(\"The model has been closed.\");return this.flood=s,this.scene.add(s.mesh),s}));"
     "try{return await this.floodLoading}catch(s){throw this.floodLoading=void 0,s}}",
     "async floods(){return(await this.floodInfo()).events}"
     "async floodInfo(){" + MARK + "if(this.floodInfoV)return this.floodInfoV;const{floods:e,floodFile:n}=this.options.assets;"
     "if(!e||!n||!this.hf)throw new Error(\"This copy of the model has no floods.\");"
     "this.floodInfoP??(this.floodInfoP=fetch(e,{signal:this.abort.signal}).then(r=>{if(!r.ok)throw new Error(\"Could not load the floods\");return r.json()}));"
     "try{return this.floodInfoV=await this.floodInfoP}catch(s){throw this.floodInfoP=void 0,s}}"
     "async floodLayer(){if(this.flood)return this.flood;const n=this.options.assets.floodFile;"
     "this.floodLoading??(this.floodLoading=this.floodInfo().then(i=>{if(this.disposed)throw new Error(\"The model has been closed.\");"
     "const s=new pl(this.hf,i,n);return this.flood=s,this.scene.add(s.mesh),s}));"
     "try{return await this.floodLoading}catch(s){throw this.floodLoading=void 0,s}}"
     "dropFlood(){const s=this.flood;this.floodLoading=void 0;if(!s)return;this.flood=void 0;s.current=\"\";s.loaded.clear();"
     "this.scene.remove(s.mesh);s.dispose()}"),
    # setFlood: No flood frees the surface; a pick overtaken by another pick, or by No flood, stops
    ("async setFlood(e){if(cancelAnimationFrame(this.rising),!e){this.flood&&await this.flood.show(\"\"),this.invalidate();return}"
     "const n=await this.floodLayer();if(",
     "async setFlood(e){if(cancelAnimationFrame(this.rising),this.floodWant=e||\"\",!e){this.dropFlood(),this.invalidate();return}"
     "const n=await this.floodLayer();if(this.floodWant!==e){this.floodWant||this.dropFlood();return}if("),
    # the flood's own cache of decoded floods: the one showing only
    ("if(h.width!==f||h.height!==u)throw new Error(\"That flood does not match this model\");",
     "if(h.width!==f||h.height!==u)throw new Error(\"That flood does not match this model\");this.loaded.clear();"),
]


def main():
    b = BUNDLE.read_text(encoding="utf8")
    if MARK in b:
        print(f"{BUNDLE.name}: already holds it")
        return
    if "--check" in sys.argv:
        raise SystemExit(f"{BUNDLE.name} does not hold tools/memory/flood_lazy.py's patch: run it")
    for old, new in SWAPS:
        if b.count(old) != 1:
            raise SystemExit(f"{BUNDLE.name} has changed shape: this must be there once: {old[:80]!r}")
        b = b.replace(old, new)
    BUNDLE.write_text(b, encoding="utf8")
    print(f"{BUNDLE.name}: patched")


if __name__ == "__main__":
    main()
