import numpy as np
n=np.load('nir.npz'); e=np.load('em.npz'); ids=n['ids']; L0=e['L']; rec=np.array([i[10:18]>='20260710' for i in ids]); N=n['N'][rec]; ok=n['ok'][rec]; w=n['w'][rec].astype(float); L=L0[rec]; print([(i[12:18],round(l,2)) for i,l in zip(ids[rec],L)])
wet=N<900; lev=np.arange(.1,2.8,.04); best=np.full(wet.shape[1:],1e9,np.float32); a=np.zeros_like(best); b=np.zeros_like(best); tot=(ok*w[:,None,None]).sum(0)
for h in lev:
    c=np.zeros_like(best)
    for k in range(len(L)): c+=np.where(ok[k],w[k]*np.clip(abs(L[k]-h)/.2,.2,1)*(wet[k]!=(L[k]>h)),0)
    q=c<best-1e-4; s=np.abs(c-best)<=1e-4; a=np.where(q,h,a); b=np.where(q|s,h,b); best=np.minimum(best,c)
np.savez_compressed('emr.npz',a=a,b=b,err=best/np.maximum(tot,1e-6),L=L,ok=ok.sum(0),H=(a+b)/2)
