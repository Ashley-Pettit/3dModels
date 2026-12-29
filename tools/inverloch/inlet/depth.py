import numpy as np,json,cv2
from s2view import load
from scipy.ndimage import map_coordinates,gaussian_filter
T={k:float(v) for k,v in json.load(open('tides.json')).items()}
S=np.load('sound.npy'); W,D=8010.62,6882.53; NX,NY=1600,1380
px=(S[:,0]+W/2)/(W/NX)-.5; py=(S[:,1]+D/2)/(D/NY)-.5; ok=(px>1)&(px<NX-2)&(py>1)&(py<NY-2); S,px,py=S[ok],px[ok],py[ok]
def feats(A):
    F=[]
    for k,dk in zip('bgr',(60,40,10)): F.append(np.log(np.maximum(gaussian_filter(A[k],1.0)-dk,20)))
    n=np.log(np.maximum(gaussian_filter(A['n'],1.0),20)); return F+[n]
def design(F,x): 
    b,g,r,n=F; x=x/3000; return np.stack([np.ones_like(b),b,g,r,b-g,g-r,b*b,g*g,r*r,b*g,g*r,b*r,x,x*b,x*g,x*r,x*x,n],-1)
def fit(i,show=True):
    A,m=load(i); F=feats(A); f=[map_coordinates(q,[py,px],order=1) for q in F]; X=design(f,S[:,0]); wet=map_coordinates((A['g']-A['n'])/(A['g']+A['n']+1),[py,px],order=1)>.25; y=S[:,2]+T[i]; tr=wet&(y>.2); w=np.ones(tr.sum())
    for _ in range(12):
        c=np.linalg.lstsq(X[tr]*w[:,None]**.5+0,y[tr]*w**.5,rcond=1e-8)[0]; e=y[tr]-X[tr]@c; s=1.48*np.median(np.abs(e))+.05; w=1/(1+(e/(2*s))**2)
    e=y[tr]-X[tr]@c
    if show: print(i[10:18],'t',T[i],'n',tr.sum(),'mad %.2f'%np.median(np.abs(e)),'corr %.3f'%np.corrcoef(y[tr],X[tr]@c)[0,1])
    return c,F
if __name__=='__main__':
    for k in ['20251028','20251015','20260126','20260106','20260416','20260908','20260923','20261008','20261018','20261023','20261109','20261222','20260918']:
        i=[p for p in T if p[10:18]==k][0]; fit(i)
