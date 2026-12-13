# Logan's race lap, second version (LOGAN_RACE in app.html and beta/app.html). Ash, 10 December 2026: "Improve the Logan race so it
# doesn't drive over the same street. The first half is good; then it repeats and gets weird". The first version (logan_try2.py) went from
# Charles Avenue down a footpath through the back yards to Wembley Road, then west along Wembley Road and back east the other side of
# it, both against the traffic. This keeps its first half as it was (out of the council car park, west along Wembley Road, down Bardon
# Road, along Karri Avenue, up Jacaranda Avenue and Railway Parade to Garfield Road) and the lap round the council building at the end,
# and in between goes on along Railway Parade, over the line at Trinder Crossing, along Station Road to the roundabout, up North Road,
# down Blackwood Road and Ewing Road, then west along Wembley Road (the westbound side, with the traffic) and left into the council.
# Every stretch between is the shortest way along the model's own streets (town3d/logan/roads.bin).
#   python3 tools/race/logan_loop.py            prints the length, the streets in order and any stretch driven twice
#   python3 tools/race/logan_loop.py --write    also puts the lap into app.html and beta/app.html
import os,re,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from logan_net import *
HEAD=[57520, -132120, 57360, -132430, 57320, -132540, 57320, -132680, 57340, -132770, 57252, -132882, 56048, -132410, 56040, -132382, 56058, -132305, 56042, -132218, 55920, -132065, 55868, -132128, 55698, -132220, 55600, -132288, 55492, -132435, 54210, -131912, 54268, -131718, 54260, -131502, 53960, -129688, 53772, -128658, 53618, -127618, 53240, -125280, 53190, -124905, 59738, -125375, 60748, -125430, 61118, -127760, 61322, -127920, 60455, -129278, 60112, -129875, 59968, -130580, 59965, -130712, 60012, -130948, 60052, -131082, 60072, -131325, 60078, -131508, 60028, -131808, 59945, -131950, 59798, -132395, 59642, -132930, 59412, -133638, 59365, -133862, 59400, -133960, 59392, -134082, 59418, -134365, 59505, -134658, 59868, -135445, 59885, -135812, 59755, -136162, 59558, -136435, 59205, -136785, 58440, -137272, 56618, -138085]  # (decimetres: the first version's first half, to Railway Parade at Garfield Road)
TAIL=[57780, -133100, 57810, -133170, 58120, -133270, 58520, -133290, 58930, -133180, 59160, -132960, 59160, -132850, 59080, -132770, 58910, -132540, 58880, -132440, 58940, -132260, 59000, -132170, 58940, -132050, 58630, -131920, 58430, -131890, 58320, -131850, 57770, -131620, 57690, -131870]  # (the first version's lap round the council building, from its north-west corner to the line)
WAY=[(5400,-14150,'Trinder Crossing'),(5630.8,-13924.8,None),(5650,-14030,'Blackwood Road'),(6000,-13870,'Blackwood Road'),
     (5754.5,-13332,None),(5722.75,-13318,None),(5730.2,-13299.2,None),(5737,-13292.8,None)]  # (the last four: Wembley Road's westbound side, into the council)
def near(x,z,nm=None): return min((i for i in range(len(X)) if nm is None or any(e[2]==nm for e in adj[i])),key=lambda i:(X[i]-x)**2+(Z[i]-z)**2)
pts=[(HEAD[i]/10,HEAD[i+1]/10) for i in range(0,len(HEAD),2)]; names=[]; used=set()
nodes=[near(*pts[-1])]+[near(*w) for w in WAY]
for a,b in zip(nodes,nodes[1:]):
    p=shortest(a,b,used)
    for u,v in zip(p,p[1:]):
        used.add((u,v)); pts.append((X[v],Z[v])); names.append((next((e[2] for e in adj[u] if e[0]==v),'?'),math.hypot(X[v]-X[u],Z[v]-Z[u])))
pts+=[(TAIL[i]/10,TAIL[i+1]/10) for i in range(0,len(TAIL),2)]
q=[pts[0]]
for p in pts[1:]:
    if math.dist(p,q[-1])>0.3: q.append(p)
pts=q; cum=[0]
for i in range(len(pts)-1): cum.append(cum[-1]+math.dist(pts[i],pts[i+1]))
seq=[]
for nm,d in names:
    if not seq or seq[-1][0]!=nm: seq.append([nm,0])
    seq[-1][1]+=d
print(round(cum[-1]),'m,',len(pts),'points'); print('between:',' > '.join(f"{n or '-'} {round(d)}" for n,d in seq))
def segd(p,a,b):
    dx,dz=b[0]-a[0],b[1]-a[1]; L2=dx*dx+dz*dz or 1; t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L2)); return math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t)
# driven twice: a stretch running along (either way) within 20 m of one more than 300 m away round the lap (20 m takes in the other
# side of a divided road); near the line, where the lap's end meets its start, doesn't count
rep=0
for i in range(len(pts)-1):
    l=math.dist(pts[i],pts[i+1])
    if l<1 or cum[i]<150 or cum[-1]-cum[i]<150: continue
    m=((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2); di=((pts[i+1][0]-pts[i][0])/l,(pts[i+1][1]-pts[i][1])/l)
    for j in range(len(pts)-1):
        lj=math.dist(pts[j],pts[j+1])
        if lj<1 or abs(cum[i]-cum[j])<300 or cum[j]<150 or cum[-1]-cum[j]<150: continue
        dj=((pts[j+1][0]-pts[j][0])/lj,(pts[j+1][1]-pts[j][1])/lj)
        if abs(di[0]*dj[0]+di[1]*dj[1])>0.8 and segd(m,pts[j],pts[j+1])<20: rep+=l; break
print('driven twice:',round(rep),'m')
lap='['+','.join(f'{round(x*10)},{round(z*10)}' for x,z in pts)+']'
if '--write' in sys.argv:
    root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
    for f in ('app.html','beta/app.html'):
        path=os.path.join(root,f); s=open(path).read(); s2,n=re.subn(r'const LOGAN_RACE = \[[^\]]*\]','const LOGAN_RACE = '+lap,s); assert n==1,f
        open(path,'w').write(s2); print('wrote',f)
else: print(lap)
