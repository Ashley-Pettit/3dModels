"""Inverloch's parked cars that stand on a street within 20 m of a corner (Ash's rule, 15 December 2026).
In the open town's console: copy(JSON.stringify(BS.town.pair.cur.parkedCarBlockers().map(c => [c.id[0], c.id[1], c.x, c.z, c.heading])))
(BS isn't a global: in a local copy of the page, make it `const BS = window.BS = {`). Save that as cars.json, then: python3 tools/town/corner_cars.py cars.json
What it lists goes in INV_CAR_TIDY in app.html, by the car's id (its first two numbers)."""
import json,math,pathlib,sys
t=json.load(open(pathlib.Path(__file__).parents[2]/'town3d'/'town.json')); C=json.load(open(sys.argv[1])); N=t['names']
S=[]
for a,b,c,w,n,p in t['roads']:
    q=[v/10 for v in p]; q=list(zip(q[::2],q[1::2]))
    if a<=3 and len(q)>1: S.append((a,w/10,N[n] if n>=0 else '-',q))
def seg(x,z,A,B):
    dx,dz=B[0]-A[0],B[1]-A[1]; L=dx*dx+dz*dz or 1; k=max(0,min(1,((x-A[0])*dx+(z-A[1])*dz)/L)); return math.hypot(A[0]+dx*k-x,A[1]+dz*k-z)
def dist(x,z,p): return min(seg(x,z,p[i],p[i+1]) for i in range(len(p)-1))
def arms(e):  # directions streets leave a point in, 35 degrees apart or more
    out=[]
    for _,_,_,p in S:
        for i in range(len(p)-1):
            A,B=p[i],p[i+1]
            if seg(*e,A,B)<1.5:
                for Q in (A,B):
                    if math.dist(Q,e)>3:
                        h=math.atan2(Q[0]-e[0],Q[1]-e[1])
                        if all(abs((h-o+math.pi)%(2*math.pi)-math.pi)>math.radians(35) for o in out): out.append(h)
    return len(out)
J=[]
for s in S:
    for e in (s[3][0],s[3][-1]):
        if all(math.dist(e,j)>1 for j in J) and arms(e)>=3: J.append(e)
print(len(J),'real corners')
bad=[]
for c in C:
    x,z=c[2],c[3]; d,s=min(((dist(x,z,s[3]),s) for s in S),key=lambda q:q[0]-q[1][1]/2)
    if d<s[1]/2:
        j=min(math.dist((x,z),e) for e in J)
        if j<20: bad.append((round(j,1),round(d,2),s[1]/2,s[2],[round(v,2) for v in c[:2]],round(c[4],2)))
bad.sort(key=lambda q:q[0]); print(len(bad)); [print(*b) for b in bad]
