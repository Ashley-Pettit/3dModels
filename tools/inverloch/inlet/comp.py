import numpy as np,cv2
from scipy.ndimage import gaussian_filter,distance_transform_edt as edt,label,binary_dilation,binary_erosion,binary_opening,binary_closing,map_coordinates
NX,NY=1600,1380; DX,DZ=8010.62/NX,6882.53/NY; X0,Y0=440,560
yy,xx=np.mgrid[0:NY,0:NX]; X=(xx+.5)*DX-4005.31; Z=(yy+.5)*DZ-3441.265
old=np.load('h5.npy').astype(np.float32); ex=np.load('ex5.npy')
lev=lambda H:-.7+(H-.05)*.482143
e=np.load('emr.npz'); n=np.load('nir.npz'); bed=np.load('bed_raw.npy')
def full(a,fill): o=np.full((NY,NX),fill,np.float32); o[Y0:NY,X0:NX]=a; return o
L=e['L']
lo,hi=full(e['a'],np.nan),full(e['b'],np.nan); H=full(e['H'],np.nan); err=full(e['err'],1)
aw=lo<=.11; ad=hi>=2.7; cov=full(e['ok'].astype(np.float32),0)
S=lambda v,a,b: (lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def poly(P):
    m=np.zeros((NY,NX),np.uint8); cv2.fillPoly(m,[np.round([[(x+4005.31)/DX-.5,(z+3441.265)/DZ-.5] for x,z in P]).astype(np.int32)],1); return m>0
