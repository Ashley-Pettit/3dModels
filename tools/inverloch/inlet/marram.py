# the dune grass's squares, as runs along each row, into town3d/inverloch-estuary.mjs
import base64,os,re
from comp import *
b=np.load('b3.npz'); f5=cv2.resize(b['F10'],(NX,NY)); wood=np.load('wood.npz'); low=cv2.resize(b['F10'],(NX,NY),interpolation=cv2.INTER_NEAREST)
m=(b['tuss']*((b['dry']>0)|(b['regL']>0)|(b['regS']>0))>.45)&(f5>1.6)&(low>1.15)&~((X>420)&(Z>1200)&(wood['dens']>30)); R=[]
for j in range(m.shape[0]):
    r=np.flatnonzero(np.diff(np.concatenate([[0],m[j].astype(np.int8),[0]])))
    R+=[(j,a,b-a) for a,b in zip(r[::2],r[1::2])]
s=base64.b64encode(np.array(R,'<i2').tobytes()).decode(); print(len(R),'runs',m.sum(),'squares',len(s),'characters')
p=os.environ['REPO']+'/town3d/inverloch-estuary.mjs'; t=open(p).read(); t,n=re.subn(r'export const MARRAM = "[^"]*";','export const MARRAM = "'+s+'";',t); assert n==1; open(p,'w').write(t)
