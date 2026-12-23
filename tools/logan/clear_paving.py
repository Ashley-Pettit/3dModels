"""Logan: trees and street lights off the roads, footpaths and driveways (Ash, 23 December 2026: "Still trees or light poles or power
poles inside of footpaths, roads, driveways. Remove in all towns").

1. Logan Central and Browns Plains (map.json: precinct and details), whose ground is drawn piece by piece: the piece on top at each spot says what it is
   (concrete, kerb and asphalt are paving; the plazas' pavers and aggregate, whose trees are planted in them, aren't).
   - a tree on paving, or within 0.25 m of it, comes out;
   - a street light on it moves to the nearest spot within 4 m that is 0.35 m clear of paving and of every building, or comes out. (The lights in the
     car parks stay: that's where they are.)
2. The rest of the city, whose trees the model plants by rule (logan-model.js, patched): none on the footpaths, which run from
   1.6 to 3.2 m out from the edge of a street (they were kept 2.2 m out), and none on a house's driveway, which the model works out as it's built.
The railway's masts stay: they stand by the line.

    python3 tools/logan/clear_paving.py [--write]     # map.json and logan-model.js; then raise ?v= on logan-model.js in app.html
"""
import json, sys
from pathlib import Path
import numpy as np
from shapely.geometry import Point, Polygon
from shapely.strtree import STRtree

R = Path(__file__).resolve().parents[2] / 'town3d' / 'logan'; WRITE = '--write' in sys.argv; M = json.load(open(R / 'map.json')); PAVED = {4, 6, 7, 8}
for name, P in [('Logan Central', M['precinct'])] + [(d['name'], d) for d in M['details']]:
    cx, cz = P['centre']; G, K = [], []
    for g in P['ground']:
        rings = [np.array(r, float).reshape(-1, 2) / 100 + [cx, cz] for r in g[1:]]
        if len(rings[0]) < 3: continue
        q = Polygon(rings[0], [r for r in rings[1:] if len(r) >= 3]); q = q if q.is_valid else q.buffer(0); G.append(q); K.append(g[0] >> 4)
    T = STRtree(G); K = np.array(K); from math import radians
    HS = []
    for i in range(0, len(P['houses']), 9):
        x, z, w, d, a = [v / 10 for v in P['houses'][i:i + 5]]; c, s = np.cos(radians(a)), np.sin(radians(a)); HS.append(Polygon([(x + (u * w * c - v * d * s) / 2, z + (u * w * s + v * d * c) / 2) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]).buffer(.4))
    for b in P['buildings']:
        r = b.get('p') or b.get('ring') or []
        if len(r) >= 6: HS.append(Polygon(np.array(r, float).reshape(-1, 2) / 10).buffer(.4))
    HT = STRtree(HS) if HS else None

    def top(x, z):
        hit = [i for i in T.query(Point(x, z)) if G[i].intersects(Point(x, z))]
        return K[max(hit)] if hit else -1

    def clear(x, z, r): return top(x, z) not in PAVED and all(top(x + r * np.cos(a), z + r * np.sin(a)) not in PAVED for a in np.arange(8) * np.pi / 4)
    housed = lambda x, z: HT is not None and any(HS[i].contains(Point(x, z)) for i in HT.query(Point(x, z)))
    t = P['trees']; keep = [i for i in range(0, len(t), 4) if clear(t[i] / 10, t[i + 1] / 10, .25)]
    print(f'{name}: {len(t) // 4 - len(keep)} of {len(t) // 4} trees on or against paving, taken out'); P['trees'] = [v for i in keep for v in t[i:i + 4]]
    off = sorted(((a * .25, b * .25) for a in range(-16, 17) for b in range(-16, 17) if a * a + b * b <= 256), key=lambda o: o[0] ** 2 + o[1] ** 2)
    for what in ('lamps',):
        L, out, moved, gone = P[what], [], 0, 0
        for i in range(0, len(L), 3):
            x, z, h = L[i] / 10, L[i + 1] / 10, L[i + 2]
            if not clear(x, z, .25):
                g = next(((x + a, z + b) for a, b in off if clear(x + a, z + b, .35) and not housed(x + a, z + b)), None)
                if not g: gone += 1; continue
                x, z = g; moved += 1
            out += [round(x * 10), round(z * 10), h]
        print(f'  {what}: {moved} moved off it, {gone} taken out, of {len(L) // 3}'); P[what] = out

PATCH = [
    # each tile keeps the streets with footpaths near it, for an exact check (the mask's squares are 2.5 m)
    ("const Rt=a.roads[ct],ft=(P[Rt.cls]??3)+2.2,Tt=Rt.pts;for(let xt=0;xt+3<Tt.length;xt+=2){", "const Rt=a.roads[ct],ft=(P[Rt.cls]??3)+2.2,Tt=Rt.pts,lgW=Rt.cls>=1&&Rt.cls<=4?Pa[Rt.cls].width/2+3.6:0;for(let xt=0;xt+3<Tt.length;xt+=2){lgW&&(J.lgS||=[]).push(Tt[xt],Tt[xt+1],Tt[xt+2],Tt[xt+3],lgW);"),
    ("Y.push(Ut,lgG,Ht),X.push(ot,e.yAt(ot,mt),mt)", "Y.push(Ut,lgG,Ht),X.push(ot,e.yAt(ot,mt),mt),lgDrive(Ut,Ht,ot,mt)"),
    ("Me=1.9+te*1.9}const ye=", "Me=1.9+te*1.9}if(V&&V.lgS&&lgByStreet(V.lgS,Ft,Bt)||lgOnDrive(Ft,Bt))continue;const ye="),
    ("function Gg(i,t,e,n,s,r,o=[]){", "const lgDrives=new Map;function lgByStreet(S,x,z){for(let i=0;i<S.length;i+=5){const a=S[i],b=S[i+1],u=S[i+2]-a,v=S[i+3]-b,r=S[i+4];if(Math.min(a,a+u)-r>x||Math.max(a,a+u)+r<x||Math.min(b,b+v)-r>z||Math.max(b,b+v)+r<z)continue;const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));if(Math.hypot(a+u*t-x,b+v*t-z)<r)return!0}return!1}function lgDrive(a,b,c,d){const n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/8)),s=[a,b,c,d],q=new Set;for(let i=0;i<=n;i++)q.add(Math.floor((a+(c-a)*i/n)/24)*100003+Math.floor((b+(d-b)*i/n)/24));"
     "for(const k of q){const L=lgDrives.get(k);L?L.push(s):lgDrives.set(k,[s])}}function lgOnDrive(x,z){const X=Math.floor(x/24),Z=Math.floor(z/24);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const[a,b,c,d]of lgDrives.get((X+i)*100003+Z+j)??[]){"
     "const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));if(Math.hypot(a+u*t-x,b+v*t-z)<1.9)return!0}return!1}function Gg(i,t,e,n,s,r,o=[]){"),
]
f = R / 'logan-model.js'; s = f.read_text(encoding='utf8')
for a, b in PATCH:
    if b in s: continue
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
if WRITE:
    f.write_text(s, encoding='utf8'); json.dump(M, open(R / 'map.json', 'w'), separators=(',', ':'), ensure_ascii=False); print('written')
