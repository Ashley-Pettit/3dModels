import numpy as np,cv2,json
from scipy.ndimage import gaussian_filter,median_filter,distance_transform_edt as edt,map_coordinates
from depth import fit,design,T
from s2fit import Y0,Y1,X0,X1,cloud
from s2view import load
e=np.load('em.npz'); n=np.load('nir.npz'); lev=dict(zip([i[10:18] for i in n['ids']],e['L']))
yy,xx=np.mgrid[0:1380,0:1600]; Xm=(xx+.5)*5.00664-4005.31
P=[];Q=[]
for k,wt in (('20261222',2.),('20261023',1.4),('20261008',1.2),('20260923',1.),('20260908',.8),('20261018',1.4),('20261109',.6)):
    i=[p for p in T if p[10:18]==k][0]; c,F=fit(i); A,m=load(i); X=design(F,Xm); d=(X@c); wet=(A['g']-A['n'])/(A['g']+A['n']+1)>.2; cl=cloud(A)|(A['b']>1700); P.append(np.where(wet&~cl,lev[k]-np.clip(d,0,13),np.nan)); Q.append(np.where(wet&~cl,wt,0))
P=np.stack(P);Q=np.stack(Q); med=np.nanmedian(P,0); dev=np.abs(P-med); Q=Q*np.exp(-(np.nan_to_num(dev,nan=9)/.8)**2); bed=np.nansum(np.nan_to_num(P)*Q,0)/np.maximum(Q.sum(0),1e-6); bed[Q.sum(0)<.05]=np.nan
np.save('bed_raw.npy',bed.astype(np.float32))
S=np.load('sound.npy'); px=(S[:,0]+4005.31)/5.00664-.5; py=(S[:,1]+3441.27)/4.98735-.5; ok=(px>1)&(px<1598)&(py>1)&(py<1378); v=map_coordinates(np.nan_to_num(bed,nan=0),[py[ok],px[ok]],order=1); r=v+S[ok,2]; print('against the survey of 29 Oct 2025: median %.2f, half within %.2f m, corr %.3f'%(np.median(r),np.median(np.abs(r)),np.corrcoef(v,-S[ok,2])[0,1]))
im=np.clip((np.nan_to_num(bed,nan=3)+9)/12,0,1); im=cv2.applyColorMap((im*255).astype(np.uint8),cv2.COLORMAP_TURBO); im[np.isnan(bed)]=(40,40,40); cv2.imwrite('bed.jpg',cv2.resize(im[Y0:Y1,X0:X1],None,fx=1.6,fy=1.6),[1,90])
