# the woodland round the inlet that the satellite sees and the town's list hasn't got: Screw Creek, Townsend Bluff, the foreshore's scrub, and the mangroves
from comp import *
import json,base64
SRC='was/town.json'
raw=open(SRC,encoding='utf8').read(); d=json.loads(raw); t=np.frombuffer(base64.b64decode(d['trees']),'<i2').reshape(-1,3); tx,tz=t[:,0]/4,t[:,1]/4
w=np.load('wood.npz'); wood,dens=w['wood'],w['dens']; F=np.load('b3.npz')['F10']
f5=cv2.resize(F,(NX,NY),interpolation=cv2.INTER_LINEAR); dry=np.load('b3.npz')['dry'] if 'dry' in np.load('b3.npz').files else None
RES=2.0; W2,H2=int(8010.62/RES),int(6882.53/RES); px=lambda x,z:((np.asarray(x)+4005.31)/RES,(np.asarray(z)+3441.265)/RES)
clear=np.zeros((H2,W2),np.uint8)
def poly(P,grow):
    a,b=px(P[:,0],P[:,1]); q=np.stack([a,b],1); q=np.round(q*16).astype(np.int32); cv2.fillPoly(clear,[q],1,shift=4); cv2.polylines(clear,[q],True,1,max(1,int(round(2*grow/RES))),shift=4)
for cls,_,fl,wd,_,p in d['roads']:
    P=np.array(p,float).reshape(-1,2)/10; a,b=px(P[:,0],P[:,1]); r=wd/20+(4.5 if cls<=5 else 2.2); cv2.polylines(clear,[np.round(np.stack([a,b],1)*16).astype(np.int32)],False,1,max(1,int(np.ceil(2*r/RES))),shift=4)
for b_ in d['buildings']: poly(np.array(b_['p'],float).reshape(-1,2)/10,6)
h=np.frombuffer(base64.b64decode(d['houses']),'<i2').reshape(-1,10)
for x,z,ww,dd,hd in h[:,:5]:
    a=np.radians(hd/10); c,s=np.cos(a),np.sin(a); k=np.array([[-1,-1],[1,-1],[1,1],[-1,1]])*np.array([ww/20,dd/20]); P=np.stack([x/4+k[:,0]*c+k[:,1]*s,z/4-k[:,0]*s+k[:,1]*c],1); poly(P,5)
cb=np.frombuffer(base64.b64decode(d['cabins']),'<i2'); cb=cb.reshape(-1,len(cb)//d['counts']['cabins'])
for q in cb: poly(np.array([[q[0]/4-4,q[1]/4-4],[q[0]/4+4,q[1]/4-4],[q[0]/4+4,q[1]/4+4],[q[0]/4-4,q[1]/4+4]]),2)
c5=cv2.resize(clear,(NX,NY),interpolation=cv2.INTER_AREA)
# near the inlet: what it is, how far from its water
water=(f5<.6); near=cv2.distanceTransform((~water).astype(np.uint8),cv2.DIST_L2,5)*((DX+DZ)/2)
Z1=(X>1180)&(X<4000)&(Z>-760)&(Z<60); Z2=(X>2180)&(X<4000)&(Z>1250)&(Z<3436); Z3=(X>-1750)&(X<1400)&(Z>-330)&(Z<930)&(near<120)
want=(wood&(dens<30)&(Z1|Z2|Z3)&(f5>.62)).astype(np.uint8); want=cv2.morphologyEx(want,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
lagoon=np.load('b3.npz')['lagoon']; want[cv2.dilate(lagoon.astype(np.uint8),np.ones((5,5),np.uint8))>0]=0
low=cv2.resize(F,(NX,NY),interpolation=cv2.INTER_NEAREST); want[(low<.56)|((X<=1700)&(np.minimum(low,f5)<1.0))]=0; man=(want>0)&(f5<1.55)&(X>1700)                    # what the tide reaches: mangroves
print('bush ha %.1f, mangrove ha %.1f'%(((want>0)&~man).sum()*DX*DZ/1e4,man.sum()*DX*DZ/1e4))
for nm,q in (('screw',(X<2300)&Z1),('town',(X>=2300)&Z1),('tri',Z2),('fore',Z3)): print(nm,'%.1f ha'%((want>0)&q).__and__(True).sum().__mul__(DX*DZ/1e4), 'ground',np.percentile(f5[(want>0)&q],[5,25,50,75,95]).round(2))
rng=np.random.default_rng(20261226); CELL=2.5
np.savez_compressed('newwood.npz',bush=(want>0)&~man&(c5<.25),man=man&(c5<.25))
occ={}
def add(x,z,r): occ.setdefault((int(x//8),int(z//8)),[]).append((x,z,r))
q=(tx>-1800)&(tz>-800)&(tz<3441)
for x,z in zip(tx[q],tz[q]): add(x,z,3.2)
def ok(x,z,r):
    i,j=int(x//8),int(z//8)
    for a in (-1,0,1):
        for b in (-1,0,1):
            for (u,v,s) in occ.get((i+a,j+b),()):
                if (u-x)**2+(v-z)**2<((r+s)/2)**2: return False
    return True
def plant(mask,gap,n):
    ys,xs=np.nonzero(mask); out=[]; tries=0
    if not len(ys): return out
    while len(out)<n and tries<n*30:
        k=rng.integers(len(ys)); x=(xs[k]+rng.random())*DX-4005.31; z=(ys[k]+rng.random())*DZ-3441.265; tries+=1
        if clear[min(H2-1,int((z+3441.265)/RES)),min(W2-1,int((x+4005.31)/RES))]: continue
        g=gap*(.75+.5*rng.random())
        if ok(x,z,g): add(x,z,g); out.append((x,z))
    return out
ha=lambda m:m.sum()*DX*DZ/1e4
bush=(want>0)&~man; B=plant(bush,8.6,int(ha(bush)*62)); M_=plant(man,6.2,int(ha(man)*105)); print(len(B),len(M_))
rows=[]
for x,z in B:
    tall=rng.random()<.16; k=1 if tall else 0; hh=float(np.clip(rng.normal(9.5,.6),8.5,10.6) if tall else np.clip(rng.normal(5.4,.8),3.9,7)); rows.append((round(x*4),round(z*4),k<<8|int(round(hh*10))))
for x,z in M_: rows.append((round(x*4),round(z*4),0<<8|int(round(float(np.clip(rng.normal(3.1,.45),2.2,4.2))*10))))
# and out come the ones that the sea has: on sand it now covers
g=F[np.clip(((tz+3441.265)/6882.53*690).astype(int),0,689),np.clip(((tx+4005.31)/8010.62*800).astype(int),0,799)]
gone=(g<.75); print('gone',gone.sum()); T=np.vstack([t[~gone],np.array(rows,np.int16)]).astype('<i2'); print(len(t),'->',len(T))
np.save('trees_new.npy',T); np.save('trees_add.npy',np.array(rows,np.int16))
im=cv2.imread('ground_small.jpg') if False else None
G=np.load('ground_new.npy'); G=cv2.resize(G,(1600,1376),interpolation=cv2.INTER_AREA); print(G.shape,G.dtype); C=(G if G.dtype==np.uint8 else np.clip(G*255,0,255).astype(np.uint8)).copy()
for x,z in zip(T[:,0]/4,T[:,1]/4): cv2.circle(C,(int((x+4005.31)/8010.62*1600),int((z+3441.265)/6882.53*1376)),1,(40,90,40),-1)
for x,z in B: cv2.circle(C,(int((x+4005.31)/8010.62*1600),int((z+3441.265)/6882.53*1376)),1,(0,0,255),-1)
for x,z in M_: cv2.circle(C,(int((x+4005.31)/8010.62*1600),int((z+3441.265)/6882.53*1376)),1,(255,0,255),-1)
cv2.imwrite('trees.jpg',C[480:1376,400:],[1,88])
