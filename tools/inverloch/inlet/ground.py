# what waves2 and paint2 both start from: the town's picture, the new heights and the passes, at the picture's own size
from comp import *
from s2view import load
from PIL import Image
import time
Image.MAX_IMAGE_PIXELS=None
b=np.load('b3.npz'); wd=np.load('wood.npz'); t0=time.time()
F10=b['F10']; U5=b['U']; f5=cv2.resize(F10,(NX,NY),interpolation=cv2.INTER_CUBIC)
G=np.asarray(Image.open('was/ground.webp').convert('RGB')); GH,GW=G.shape[:2]; mx,mz=8010.62/GW,6882.53/GH
i0,i1=int((-1900+4005.31)/mx),GW; j0,j1=int((-560+3441.265)/mz),GH; W,HH=i1-i0,j1-j0; print('crop',W,HH)
gx=((np.arange(i0,i1)+.5)*mx-4005.31).astype(np.float32); gz=((np.arange(j0,j1)+.5)*mz-3441.265).astype(np.float32)
mapx=np.repeat(((gx+4005.31)/DX-.5)[None],HH,0).astype(np.float32); mapz=np.repeat(((gz+3441.265)/DZ-.5)[:,None],W,1).astype(np.float32)
up=lambda a,cubic=True: cv2.remap(a.astype(np.float32),mapx,mapz,cv2.INTER_CUBIC if cubic else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
# ---- what the passes show: October's at low water for the banks, the clear ones at high water for the bed
O,_=load('S2C_55HCT_20261018_0_L2A'); D,_=load('S2B_55HCT_20261222_0_L2A'); E,_=load('S2B_55HCT_20261023_0_L2A'); Q,_=load('S2C_55HCT_20260918_0_L2A')
sg=lambda a,s=.6: gaussian_filter(a.astype(np.float32),s)
levO=lev(.86); bare=S(f5,levO+.02,levO+.14)                                       # dry in October's
lnG=np.log(np.maximum((sg(D['g'])*1.2+sg(E['g']))/2.2,60)); lnR=np.log(np.maximum((sg(O['r'])+sg(Q['r'])*.7)/1.7,60))
sea=b['sealed']|(old<.3)
def against(v,ok,n=60):
    # how much lighter or darker than ground at that height usually is
    e=np.linspace(-5.2,.7,n+1); c=(e[1:]+e[:-1])/2; m=np.array([np.median(v[ok&(f5>=a)&(f5<z)]) if (ok&(f5>=a)&(f5<z)).sum()>40 else np.nan for a,z in zip(e[:-1],e[1:])]); g=~np.isnan(m); m=gaussian_filter(np.interp(c,c[g],m[g]),1.5); return v-np.interp(f5,c,m)
rG,rR=against(lnG,sea&(f5<.2)),against(lnR,sea&(f5>levO)); res=np.clip(rR,-.6,.45)*bare+np.clip(rG,-.6,.45)*(1-bare); res[~sea]=0
near=sg(res*sea,30)/np.maximum(sg(sea.astype(np.float32),30),.05); res=(res-.55*near)*sea                                                # (let go of half the slow drift: haze and stain, not sand)
