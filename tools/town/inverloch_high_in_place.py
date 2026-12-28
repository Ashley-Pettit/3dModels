"""Inverloch goes to High, and back, in the town that's showing, as it already does between Low and Medium.

Ash, 28 December 2026: "Investigate recent crashes in Inverloch: they were on pc". A town made at High couldn't change to anything: its trees can only be planted again by the part that planted them, and only a
Low or a Medium town kept hold of that. So on a computer on Auto, which opens on High, a slow spell of 12 seconds had the page build a whole second Inverloch beside the first, to show it at Medium: from 595 MB to
909, on its way down because the computer was struggling. (The page's process got to 1.8 GB.) The first visit did the same on its way up, from Low to High.

High is Medium with all of the trees instead of six in ten, drawn sharper and further off, and nothing else that's made as the town is: the ground is one step for the whole visit (anGroundStep), and on a computer the
sun's shadows are the same size at both (anHighShadow, tools/town/shadows.py). Ultra has more of its own (the water, the traffic, the haze), so it still needs a town made for it.

- any town but an Ultra one keeps what plants its trees;
- `setQualityInPlace` takes "high" too, with its shaders made before it's shown, as Medium's are, and the shadow size the page asks for;
- a shadow picture of another size is let go of first (three.js would go on drawing on the old one);
- a step down on a computer cuts the sharpness, the shadows and how far things are drawn at once, and replants the trees after. They go in 3 ms of a frame at a time, about 210 frames: 3 and a half seconds at 60 a
  second, but 10 or more on a computer that's struggling, which is when it's asked for. A phone's steps are as they were, all at the end;
- behind a computer's loading screen the trees get 12 ms of a frame, not 3 (`anPlant`, from app.html), so a first visit's step up is about 75 frames of planting, not 290;
- the library says it can: `highInPlace`, which app.html looks for (`inModel`, in townModelPair).

The bundle's built from the ai-forge repository and patched in place, so a rebuild from source loses this: run this again after one, and raise the model's ?v= in app.html.

    python3 tools/town/inverloch_high_in_place.py            # patches the model
    python3 tools/town/inverloch_high_in_place.py --check    # says whether it holds it
"""
import sys
from pathlib import Path

PATH = Path(__file__).resolve().parents[2] / "town3d" / "inverloch-model-v78-13cee243.js"
SWAPS = [
    ('if((this.quality==="low"||this.quality==="medium")&&(this.prepareTrees=', 'if(this.quality!=="ultra"&&(this.prepareTrees='),
    ('setQualityInPlace(t){return this.previous||t!=="low"&&t!=="medium"?', 'setQualityInPlace(t){return this.previous||t!=="low"&&t!=="medium"&&t!=="high"?'),
    # (what a level is, all but its trees, in a function of its own: said first on the way down on a computer, and last as it always was otherwise)
    ('const e=o0[t],n=await this.prepareTrees(e.trees);if(!n)return!1;if(t==="medium"&&!this.disposed&&(this.releaseWarmPrograms=await',
     'const e=o0[t],anL=["low","medium","high"],anDown=anL.indexOf(t)<anL.indexOf(this.quality)&&!window.matchMedia("(pointer: coarse)").matches,anEase=()=>{this.quality=t,'
     'this.atmosphere.setShadowSize(t==="high"&&globalThis.anHighShadow||e.shadow),(r=this.showers)==null||r.setDensity(t);const s=navigator.deviceMemory??8;(o=this.detailStreaming)==null||o.setSmall(t==="low"||s<=4),'
     '(a=this.surfaceStreaming)==null||a.setOn(s>4),this.resolution=new jf(Math.min(window.devicePixelRatio||1,e.pixelRatio),t==="low"?.6:1),this.renderer.setPixelRatio(this.resolution.ratio),this.dirty=!0};'
     'if(anDown&&(this.opts.beforeQualityCommit&&await this.waitForHostInput(),this.disposed||anEase()),this.disposed)return!1;const n=await this.prepareTrees(e.trees);if(!n)return!1;'
     'if(t!=="low"&&!anDown&&!this.disposed&&(this.releaseWarmPrograms=await'),
    ('this.trees.dispose(),this.trees=n,this.scene.add(n.group),this.quality=t,this.atmosphere.setShadowSize(e.shadow),(r=this.showers)==null||r.setDensity(t);const s=navigator.deviceMemory??8;'
     'return(o=this.detailStreaming)==null||o.setSmall(t==="low"||s<=4),(a=this.surfaceStreaming)==null||a.setOn(s>4),this.resolution=new jf(Math.min(window.devicePixelRatio||1,e.pixelRatio),t==="low"?.6:1),'
     'this.renderer.setPixelRatio(this.resolution.ratio),this.dirty=!0,!0}',
     'return this.trees.dispose(),this.trees=n,this.scene.add(n.group),anDown||anEase(),this.dirty=!0,!0}'),
    ('t>0?(this.sun.shadow.mapSize.set(t,t),this.sun.shadow.radius=1.5)', 't>0?(this.sun.shadow.map&&this.sun.shadow.mapSize.x!==t&&(this.sun.shadow.map.dispose(),this.sun.shadow.map=null),this.sun.shadow.mapSize.set(t,t),this.sun.shadow.radius=1.5)'),
    ('const n=performance.now()+3;let s=e.next();for(;!s.done&&performance.now()<n;)', 'const n=performance.now()+(globalThis.anPlant?.()||3);let s=e.next();for(;!s.done&&performance.now()<n;)'),
    ('return wn.CREDIT=rh,wn.canYieldQualityCommit=', 'return wn.CREDIT=rh,wn.highInPlace=!0,wn.canYieldQualityCommit='),
]


def main():
    check, b = "--check" in sys.argv, PATH.read_text(encoding="utf-8"); was, bad = b, 0
    for old, new in SWAPS:
        if new in b: continue
        if check: bad += 1; print(f"{PATH.name} lacks {new[:80]}"); continue
        assert b.count(old) == 1, f"{b.count(old)} of {old[:90]}"
        b = b.replace(old, new)
    if not check and b != was: PATH.write_text(b, encoding="utf-8"); print("patched", PATH.name)
    elif not bad: print(PATH.name, "goes to High in place")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
