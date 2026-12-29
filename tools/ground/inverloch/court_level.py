#!/usr/bin/env python3
"""Level ground under Inverloch's tennis courts, put into the built model: the RACV resort's two, and the tennis club's four and two with the front of its clubhouse.

The town's ground is a point every 10 m (every 20 m on Medium and Low), so land that was cut and filled flat for a court comes out as one long slope: 2.9 m
from corner to corner at the resort, 1.6 m and 1.7 m at the club, and the courts' lines and nets went up and down with it. As the skate park's does
(skate_park_level.py), this lays a finer piece of ground over the coarse one, about 2.5 m a point (finer costs twice over: what's laid on it is cut at every
point too): dead level under each court and just past its fence, then rising or falling to the town's own ground at `slope` at most, so a bank stands where the
land was cut. Everything that asks for the ground's height gets it.

The level is the middle of what the survey has on each court, so as little moves as can. What stands on them is town3d/inverloch-tennis.mjs, and its test holds the two together.

The Inlet's front on The Esplanade is here as well (Ash, 26 December 2026): tools/inverloch/inlet_land.py levels it in height.png, but Medium and Low keep only every second spot of
that, and the ground came up through the cafe's porch. This makes the front the same on all of them. Its test is tools/test-inverloch-the-inlet.mjs.

So is the bowls club (26 December 2026), for the same reason: tools/inverloch/club_land.py has it level at 10 m, and on a phone the lawn came up as much as 50 cm through the corner of a green, the
paths and the shelters' floors. Its test is tools/test-inverloch-bowls-land.mjs. The toilets by the jetty are on the end of it (Rod's photos, 26 December 2026): they're one piece of finer ground, as two
can't overlap. The land falls 90 cm along that block, and the real one stands on a level slab. Their test is tools/test-inverloch-foreshore.mjs.

It's a patch on the bundle, in the page's copy of the code and in the worker's: run it again after a rebuild (python3 tools/ground/inverloch/court_level.py),
then raise the model's ?v= in app.html. Running it twice does nothing the second time.
"""
import base64, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
# Each site: x and z from and to; the way the courts lie (u across them, v along them: cosine and sine of the turn from east towards south); how steep the ground round them gets;
# and what's level: its middle, how far it goes each way (u from and to, v from and to, past the fence by more than a corner to corner of this ground) and its height.
# (heights as the town draws its hills, 1.5 times what they are)
# The third is The Inlet: under the cafe's porch, then the patio and the way in. The fourth is the bowls club: under the paths, out past the fences; under the club and its shed; then the two greens,
# which are a step down. (What's laid there is at heights of its own, 4.56 and 4.29: this is what's underneath)
# The fifth is the Men's Shed (Rod's photos, 27 December 2026), which is dug in: the land climbs 1.9 m along it, and its floor is level, at 23.3. Under the carport; under the slab out the front, as far as the
# sleeper wall; three small ones in the corner where that wall runs on an angle; then the shed itself.
SITES = [
    [-3796, -3700, 1214, 1311, .9537, -.3007, .45, [[-3747.75, 1262.45, -20, 20, -19.4, 18.8, 25.6]]],
    [450, 552, -1122, -1007, .9907, .136, .35, [[493.35, -1041.95, -34.8, 34.8, -20, 20.6, 25.75], [493.35, -1041.95, -9, 17, -27, -19, 25.75], [516.8, -1091.2, -20, 20, -19.3, 20, 23.7]]],
    [4, 31, -284, -264.5, 1, 0, .35, [[9.5, -273.8, -2.8, 3.6, -2.6, 2.4, 9.86], [17, -268.6, -4.5, 6, -1.6, 2, 9.72]]],
    [165, 303, -210, -121, .9588, -.284, .3, [[212.9, -171.3, -44.1, 44.1, -22.9, 24.6, 4.5], [212.9, -171.3, -11.3, 41.5, 18.6, 30.6, 4.5], [212.9, -171.3, -41.7, 41.7, -20.8, 20.4, 4.2], [288.44, -167.05, -8.2, 8.2, -6.4, 6.4, 5.42]]],
    [-411, -354, -521, -476, .9937, .112, .5, [[-364.44, -493.46, -5.45, 5.45, -5.3, 5.3, 22.68], [-366.09, -507.38, -4.65, 4.65, -10.15, 10.15, 22.72], [-371.43, -501.09, -1.95, 1.95, -3.3, 3.3, 22.72], [-372.72, -499.93, -3.1, 3.1, -1.8, 1.8, 22.72], [-369.37, -496.53, -1.9, 1.9, -2, 2, 22.72], [-388.22, -490.05, -15.5, 15.5, -8.25, 8.25, 23.2]]],
]
CODE = """
function anCourtLevel(i,L){
  const lo=(a,b,d)=>Math.max(0,Math.floor((a-b)/d)),hi=(a,b,d,n)=>Math.min(n-1,Math.ceil((a-b)/d));
  return %SITES%.flatMap(([X,E,Z,F,c,s,G,Q])=>{
    const a=lo(X,i.xMin,i.dx),b=hi(E,i.xMin,i.dx,i.nx),l=lo(Z,i.zMin,i.dz),h=hi(F,i.zMin,i.dz,i.nz);
    if(b<=a||h<=l||L.some(o=>a<o.i1&&o.i0<b&&l<o.j1&&o.j0<h))return[];
    const n=Math.max(1,Math.round(Math.max(i.dx,i.dz)/2.5)),x0=i.xMin+a*i.dx,z0=i.zMin+l*i.dz,w=(b-a)*n+1,k=(h-l)*n+1,dx=i.dx/n,dz=i.dz/n,y=new Float32Array(w*k);
    for(let q=0;q<k;q++)for(let p=0;p<w;p++){
      const x=x0+p*dx,z=z0+q*dz;let t=i.baseYAt(x,z);
      if(p&&q&&p<w-1&&q<k-1)for(const[m,o,A,B,C,D,K]of Q){
        const u=(x-m)*c+(z-o)*s,v=(z-o)*c-(x-m)*s,d=Math.hypot(Math.max(A-u,0,u-B),Math.max(C-v,0,v-D))*G;t=Math.max(K-d,Math.min(K+d,t));
      }
      y[q*w+p]=t;
    }
    return[{i0:a,i1:b,j0:l,j1:h,xMin:x0,zMin:z0,xMax:i.xMin+b*i.dx,zMax:i.zMin+h*i.dz,nx:w,nz:k,dx,dz,y}];
  })}
/*anCourts*/"""
CODE = "".join(line.strip() for line in CODE.strip().split("\n")).replace("%SITES%", json.dumps(SITES, separators=(",", ":")))


def patch(js, what):
    js = re.sub(r"function anCourtLevel\(i,L\)\{.*?/\*anCourts\*/", "", js, flags=re.S)  # (an older one)
    js = re.sub(r"anCourtLevel\(\w+,\w+\)\.forEach\(o=>\w+\.push\(o\)\);", "", js)
    m = re.search(r"return (\w+)\.patches\.push\(\.\.\.(\w+)\),\{surface:\1\.y,terrainPatches:\2,terrainTiles:", js)
    assert m and js.count(m[0]) == 1, f"{what}: can't find where the finer ground is added"
    js = js.replace(m[0], f"anCourtLevel({m[1]},{m[2]}).forEach(o=>{m[2]}.push(o));" + m[0])
    f = re.search(r"function (\w+)\(\{heights:\w+,exposure:\w+,meta:\w+,roads:\w+,terrainStep:\w+\}\)\{", js); assert f, what
    return js.replace(f[0], CODE + f[0], 1)


def main():
    path = next((ROOT / "town3d").glob("inverloch-model-v78-*.js")); js = path.read_text(encoding="utf-8")
    w = re.search(r'\bcf="([A-Za-z0-9+/=]{20000,})"', js); assert w, "the worker's code"
    worker = base64.b64encode(patch(base64.b64decode(w[1]).decode("utf-8"), "worker").encode("utf-8")).decode()
    new = patch(js.replace(w[1], worker), "page")
    if new == js: print("already in"); return
    path.write_text(new, encoding="utf-8"); print(f"{path.name}: {len(new) - len(js):+} characters")


if __name__ == "__main__": sys.exit(main())
