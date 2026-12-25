import numpy as np,cv2
from s2view import load
from s2fit import USE,T,cloud,Y0,Y1,X0,X1
from scipy.ndimage import gaussian_filter
h5=np.load('h5.npy')[Y0:Y1,X0:X1]; yy,xx=np.mgrid[0:Y1-Y0,0:X1-X0]; Xm=(xx+X0+.5)*5.00664-4005.31; Zm=(yy+Y0+.5)*4.98735-3441.27
inner=(Xm>600)&(Zm<1500)&(h5<1.4)&~((Zm>1000)&(Xm<2600))
ids=[[p for p in T if p.startswith(k)][0] for k in USE]; w=np.array(list(USE.values())); o=np.argsort([T[i] for i in ids]); ids=[ids[k] for k in o]; w=w[o]
keep=[k for k,i in enumerate(ids) if i[10:18] not in ('20261212',)]; ids=[ids[k] for k in keep]; w=w[keep]; t0=np.array([T[i] for i in ids]); K=len(ids); N=[];C=[]
for i in ids:
    A,m=load(i); n=A['n'][Y0:Y1,X0:X1]; c=cloud(A)[Y0:Y1,X0:X1]; deep=np.percentile(n[inner&~c],6); N.append(n-deep); C.append(c)
N=np.stack(N); ok=~np.stack(C); np.savez_compressed('nir.npz',N=N.astype(np.float32),ok=ok,ids=np.array(ids),t0=t0,w=w)
wet=N<900; lev=np.arange(.1,2.8,.04); L=t0.copy()
def heights(L):
    best=np.full(wet.shape[1:],1e9,np.float32); a=np.zeros(wet.shape[1:],np.float32); b=np.zeros_like(a); tot=(ok*w[:,None,None]).sum(0)
    for h in lev:
        c=np.zeros(wet.shape[1:],np.float32)
        for k in range(K): c+=np.where(ok[k],w[k]*np.clip(abs(L[k]-h)/.2,.2,1)*(wet[k]!=(L[k]>h)),0)
        q=c<best-1e-4; s=np.abs(c-best)<=1e-4; a=np.where(q,h,a); b=np.where(q|s,h,b); best=np.minimum(best,c)
    return (a+b)/2,best/np.maximum(tot,1e-6),a,b
for it in range(6):
    H,err,a,b=heights(L); Hs=gaussian_filter(H,1); use=inner&(err<.15)&(H>.35)&(H<2.35); M=[]
    for k in range(K):
        u=use&ok[k]; hh=Hs[u]; ww=wet[k][u]; c=[((ww!=(l>hh)).mean()+.06*abs(l-t0[k])) for l in lev]; M.append(lev[int(np.argmin(c))])
    L=.4*L+.6*np.array(M); print(it,'err %.3f'%err[inner].mean())
print([f'{i[12:18]}:{q:.2f}>{r:.2f}' for i,q,r in zip(ids,t0,L)]); print('fit L=a+bT',np.polyfit(t0,L,1))
H,err,a,b=heights(L); np.savez_compressed('em.npz',H=H,err=err,L=L,a=a,b=b,aw=(wet|~ok).all(0),ad=(~wet|~ok).all(0),wf=(wet&ok).sum(0)/np.maximum(ok.sum(0),1))
v=np.clip((H-.1)/2.6,0,1); im=cv2.applyColorMap((v*255).astype(np.uint8),cv2.COLORMAP_VIRIDIS); im[(wet|~ok).all(0)]=(60,20,0); im[(~wet|~ok).all(0)]=(120,200,255); cv2.imwrite('em.jpg',cv2.resize(im,None,fx=1.6,fy=1.6,interpolation=cv2.INTER_AREA),[1,90]); e=cv2.applyColorMap((np.clip(err*4,0,1)*255).astype(np.uint8),cv2.COLORMAP_INFERNO); cv2.imwrite('emerr.jpg',e,[1,85])
