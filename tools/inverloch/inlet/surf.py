# where the sea breaks on the bar, from how often there's white water in the clear passes
from comp import *
from s2view import load
import json,glob
T=json.load(open('tides.json')); ids=[i for i in T if i[10:18] in ('20260126','20260106','20260220','20260314','20260416','20260421','20260511','20260710','20260801','20260908','20260918','20260923','20261008','20261018','20261023','20261112','20261222','20251227','20260111','20251212','20251217','20251028')]
b=np.load('b3.npz'); f5=cv2.resize(b['F10'],(NX,NY),interpolation=cv2.INTER_LINEAR); F=np.zeros((NY,NX),np.float32); n=0
for i in ids:
    try: A,m=load(i)
    except Exception: continue
    s=(A['n']>420)&(A['b']>650)&(A['b']/np.maximum(A['r'],1)>.86)&(A['s']<900); F+=s; n+=1
F/=n; sea=(f5<.25); F*=sea; F=np.where(((Z>560)&(X<500))|(Z>1500),F,0); G_=gaussian_filter(F,3); print(n,G_.max(),np.percentile(G_[G_>.01],[50,90,99]))
old=np.load('ex5.npy'); br=np.clip(G_*4.2,0,1); gate=gaussian_filter(((X>-1560)&(X<420)&(Z<1850)).astype(np.float32),14); base=old*(1-gate*(1-S(Z,1330,1780))); new=np.maximum(base,.95*gaussian_filter(br,2.5)); 
# nobody surfs inside Point Smythe: nothing east of the spit's tip but the old
new=np.where((X>150)&(Z<900),old,new); im=np.dstack([np.clip(f5*40+130,0,255),G_/max(G_.max(),1e-6)*255,new*255]).astype(np.uint8); cv2.imwrite('surf.jpg',im[600:1380,300:1300],[1,88])
e10=new.reshape(690,2,800,2).mean((1,3)); np.save('ex10.npy',np.clip(np.round(e10*255),0,255).astype(np.uint8))
