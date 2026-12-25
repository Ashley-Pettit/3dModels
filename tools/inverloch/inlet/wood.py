from comp import *
from s2view import load
import json,base64
d=json.load(open('was/town.json')); t=np.frombuffer(base64.b64decode(d['trees']),'<i2').reshape(-1,3); tx,tz=t[:,0]/4,t[:,1]/4; kind=t[:,2]>>8; ht=(t[:,2]&255)/10
print(len(t),np.bincount(kind),[np.percentile(ht[kind==k],[5,50,95]).round(1).tolist() for k in range(kind.max()+1)])
A,_=load('S2B_55HCT_20261222_0_L2A'); B,_=load('S2C_55HCT_20261018_0_L2A'); C,_=load('S2C_55HCT_20260220_0_L2A') if False else (B,0)
r=gaussian_filter((A['r']+B['r'])/2,.7); g=gaussian_filter((A['g']+B['g'])/2,.7); n=gaussian_filter((A['n']+B['n'])/2,.7); nd=(n-r)/(n+r+1)
wood=(r<520)&(nd>.5)&(n<3300)&(n>900)
dens=np.zeros((NY,NX),np.float32); ix=((tx+4005.31)/DX).astype(int); iz=((tz+3441.265)/DZ).astype(int); np.add.at(dens,(np.clip(iz,0,NY-1),np.clip(ix,0,NX-1)),1); dens=gaussian_filter(dens,6)/(DX*DZ)*1e4
for nm,x0,x1,z0,z1 in (('Point Smythe',900,2200,1000,2000),('Screw W',1450,1950,-420,-200),('Screw E',2050,2350,-420,-150),('Townsend',2300,3900,-450,-250),('Pt Norman',-1700,-1350,600,950)):
    q=(X>x0)&(X<x1)&(Z>z0)&(Z<z1); print(nm,'wood %.2f'%wood[q].mean(),'trees/ha %.1f'%dens[q].mean(),'on wood %.1f'%(dens[q&wood].mean() if (q&wood).any() else 0), 'r %.0f n %.0f nd %.2f'%(np.median(r[q]),np.median(n[q]),np.median(nd[q])))
im=np.stack([np.clip(g/2500,0,1)*255]*3,-1).astype(np.uint8); im[wood]=(im[wood]*.4+np.array([0,140,0])*.6).astype(np.uint8); miss=wood&(dens<25); im[miss]=(0,0,220); f=lambda x:int((x+4005.31)/DX); h=lambda z:int((z+3441.265)/DZ)
cv2.imwrite('wood.jpg',cv2.resize(im[h(-1200):h(3440),f(-1900):f(4004)],None,fx=1.4,fy=1.4),[1,88]); np.savez_compressed('wood.npz',wood=wood,dens=dens)
