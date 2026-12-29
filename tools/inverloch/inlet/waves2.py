from ground import *
P=(lnR*bare+lnG*(1-bare)); hp=gaussian_filter(P,.8)-gaussian_filter(P,2.6); gy,gx_=np.gradient(gaussian_filter(hp,.5)); mag=np.hypot(gx_,gy); cap=.012; k=np.minimum(1,cap/np.maximum(mag,1e-6)); gx_,gy=gx_*k,gy*k
q=(sea&(f5>-3.2)&(f5<.45)).astype(np.float32); s=16; J=[gaussian_filter(a*q,s) for a in (gx_*gx_,gy*gy,gx_*gy)]; th=.5*np.arctan2(2*J[2],J[0]-J[1])
th=np.where(np.cos(th)<0,th+np.pi,th); eng=(gaussian_filter(hp*hp*q,8)/np.maximum(gaussian_filter(q,8),.05))**.5; print('eng',np.percentile(eng[q>0],[10,50,90,97]).round(4))
np.savez_compressed('orient2.npz',th=th.astype(np.float32),eng=eng.astype(np.float32),res=res.astype(np.float32))
c2,s2=up(np.cos(2*th),False),up(np.sin(2*th),False); TH=.5*np.arctan2(s2,c2)
def crests(lam,seed,stretch=1.7,K=12):
    r=np.random.default_rng(seed).standard_normal((HH,W)).astype(np.float32); n0,n1=cv2.getOptimalDFTSize(HH),cv2.getOptimalDFTSize(W); FT=np.fft.fft2(r,(n0,n1)); fy=np.fft.fftfreq(n0,mz)[:,None]; fx=np.fft.fftfreq(n1,mx)[None]; f0=1/lam; out=np.zeros((HH,W),np.complex64)
    for k in range(K):
        a=-np.pi/2+np.pi*(k+.5)/K; u=fx*np.cos(a)+fy*np.sin(a); v=-fx*np.sin(a)+fy*np.cos(a); m=np.exp(-((u-f0)/(f0*.30))**2)*np.exp(-(v/(f0/stretch))**2); o=np.fft.ifft2(FT*m)[:HH,:W]; o=(o/np.sqrt((np.abs(o)**2).mean())).astype(np.complex64)
        d=np.abs((TH-a+np.pi/2)%np.pi-np.pi/2); w=np.clip(1-d/(np.pi/K),0,1); sgn=np.where(np.cos(TH-a)<0,1,1); out+=o*w
    A=np.abs(out); ph=np.angle(out); return A,ph
def lee(A,ph,w=.42): a=np.clip(A/1.0,0,1.5); return a*(-np.exp(-(ph/w)**2)+.30*np.exp(-((ph-1.05)/.6)**2)+.14*np.cos(ph-2.2))
L1=lee(*crests(30,3,1.9)); L2=lee(*crests(14,4,1.8),.5); L3=lee(*crests(7.5,5,2.0),.6)
np.savez_compressed('waves2.npz',w1=L1.astype(np.float16),w2=L2.astype(np.float16),w3=L3.astype(np.float16)); print(L1.std(),L2.std(),L3.std(),time.time()-t0)
