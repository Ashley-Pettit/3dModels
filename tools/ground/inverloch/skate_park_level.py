#!/usr/bin/env python3
"""The level ground under Inverloch's skate park and the hall beside it, put into the built model.

The survey has the skate park, the hall and the car park behind them flat (10.6 to 10.8 m) and the path to the netball courts about 1.2 m higher, as Rod's
photos do. The town's ground is a point every 10 m (every 20 m on Medium and Low), which turns that step into a long slope through the middle of the skate
park. The model already lays finer pieces of ground over the coarse one (Norman Road, the graded streets): this adds one more, about 1.25 m a point, level
where the skate park and the hall are and rising to the town's own ground round them. Everything that asks for the ground's height gets it.

It's a patch on the bundle, in the page's copy of the code and in the worker's: run it again after a rebuild (python3 tools/ground/inverloch/skate_park_level.py),
then raise the model's ?v= in app.html. Running it twice does nothing the second time.
"""
import base64, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
FLOOR, UNDER = 16.2, .12  # the skate park's floor (town3d/inverloch-skate-park.mjs), and how far under it the ground lies
# u: metres east along the hall's north wall from its north-east corner; v: north from that wall. The edge of the level ground on the north side, by u
NORTH = [[-19.6, 9.9], [-10.8, 12.5], [-5.3, 12.5], [-5.1, 9.6], [5, 9.6], [8.8, 11.6], [15.6, 9.7], [21.7, 6.5], [26.5, 6.5]]
CODE = f"""function anSkateLevel(i,L){{const lo=(a,b,d)=>Math.max(0,Math.floor((a-b)/d)),hi=(a,b,d,n)=>Math.min(n-1,Math.ceil((a-b)/d)),a=lo(-242,i.xMin,i.dx),b=hi(-150,i.xMin,i.dx,i.nx),l=lo(-478,i.zMin,i.dz),h=hi(-416,i.zMin,i.dz,i.nz);if(b<=a||h<=l||L.some(o=>a<o.i1&&o.i0<b&&l<o.j1&&o.j0<h))return null;const N={str(NORTH).replace(' ', '')},n=Math.max(1,Math.round(Math.max(i.dx,i.dz)/1.25)),x0=i.xMin+a*i.dx,z0=i.zMin+l*i.dz,w=(b-a)*n+1,k=(h-l)*n+1,dx=i.dx/n,dz=i.dz/n,y=new Float32Array(w*k);for(let q=0;q<k;q++)for(let p=0;p<w;p++){{const x=x0+p*dx,z=z0+q*dz,g=i.baseYAt(x,z);let t=g;if(p&&q&&p<w-1&&q<k-1){{const u=(x+183.1)*.9885+(z+443.2)*.1513+8.05,v=(x+183.1)*.1513-(z+443.2)*.9885;let e=N[0][1];for(let c=0;c+1<N.length;c++)if(u>N[c][0])e=N[c][1]+(N[c+1][1]-N[c][1])*Math.min(1,(u-N[c][0])/(N[c+1][0]-N[c][0]));const s=Math.max(0,v-e);t=Math.min(g,{FLOOR - UNDER:g}+Math.min(s,3)*.3+Math.max(0,s-3)*.6+Math.max(0,-41-u)*.35+Math.max(0,u-26.5)*.5+Math.max(0,-26-v)*.5)}}y[q*w+p]=t}}return{{i0:a,i1:b,j0:l,j1:h,xMin:x0,zMin:z0,xMax:i.xMin+b*i.dx,zMax:i.zMin+h*i.dz,nx:w,nz:k,dx,dz,y}}}}"""


def patch(js, what):
    js = re.sub(r"function anSkateLevel\(i,L\)\{.*?nx:w,nz:k,dx,dz,y\}\}", "", js, flags=re.S)  # (an older one)
    js = re.sub(r"const anSk=anSkateLevel\(\w+,\w+\);anSk&&\w+\.push\(anSk\);", "", js)
    m = re.search(r"return (\w+)\.patches\.push\(\.\.\.(\w+)\),\{surface:\1\.y,terrainPatches:\2,terrainTiles:", js)
    assert m and js.count(m[0]) == 1, f"{what}: can't find where the finer ground is added"
    js = js.replace(m[0], f"const anSk=anSkateLevel({m[1]},{m[2]});anSk&&{m[2]}.push(anSk);" + m[0])
    f = re.search(r"function (\w+)\(\{heights:\w+,exposure:\w+,meta:\w+,roads:\w+,terrainStep:\w+\}\)\{", js); assert f, what
    return js.replace(f[0], CODE + f[0], 1)


def main():
    path = next((ROOT / "town3d").glob("inverloch-model-v78-*.js")); js = path.read_text(encoding="utf-8")
    w = re.search(r'\bcf="([A-Za-z0-9+/=]{20000,})"', js); assert w, "the worker's code"
    worker = base64.b64encode(patch(base64.b64decode(w[1]).decode("utf-8"), "worker").encode("utf-8")).decode()
    new = patch(js.replace(w[1], worker), "page")
    new = re.sub(r'(\w)\.s==="skateboard"&&(?!!globalThis)', r'\1.s==="skateboard"&&!globalThis.anOwnSkatePark&&', new)  # (its own ramps there, left out when the real ones load)
    if new == js: print("already in"); return
    path.write_text(new, encoding="utf-8"); print(f"{path.name}: {len(new) - len(js):+} characters")


if __name__ == "__main__": sys.exit(main())
