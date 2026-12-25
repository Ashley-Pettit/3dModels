from comp import *
# the smoothest banks that still cover and dry when the passes say they did
a,b=lo.copy(),hi.copy(); valid=~np.isnan(a); a[~valid]=0; b[~valid]=0
minL,maxL=L.min(),L.max()
B=np.where(np.isnan(bed),np.nan,bed); 
# the bed under the channels: only where it's always wet. Fill what's missing (surf, cloud) from round about
V=np.where(np.isnan(B)|~aw,0,B); wetp=cv2.morphologyEx(aw.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))>0
# specks: a scrap of 'bank' under 40 dots across in the deep is a boat, a wave or a cloud
lb,k=label(~aw&~np.isnan(lo)); sz=np.bincount(lb.ravel()); small=(sz[lb]<45)&(lb>0); aw=aw|(small&(gaussian_filter(aw.astype(np.float32),4)>.6)); V=np.where(np.isnan(B)|~aw,0,B)
M=(~np.isnan(B)&aw).astype(np.float32); num=gaussian_filter(V,1.0); den=gaussian_filter(M,1.0); Bs=np.where(den>.05,num/np.maximum(den,1e-6),np.nan)
for s in (3,8,20,60): 
    g=np.nan_to_num(Bs)*~np.isnan(Bs); q=(~np.isnan(Bs)).astype(np.float32); f=gaussian_filter(g,s)/np.maximum(gaussian_filter(q,s),1e-6); Bs=np.where(np.isnan(Bs)&(gaussian_filter(q,s)>.02),f,Bs)
Bs=np.nan_to_num(Bs,nan=-9.5); Bs=np.minimum(Bs,minL-.06)
h=np.where(aw,Bs,np.where(ad,maxL+.15,(a+b)/2)).astype(np.float32); h[~valid]=lev(0)*0-9.5
sea=(Z>1000)&(X<900)|(Z>1500)  # (out where the surf breaks the masks are ragged: smoother)
W=np.clip(1-err/.15,.05,1)
loose=np.clip((err-.02)/.1,0,1)*.35
for it in range(60):
    g=gaussian_filter(h,1.6); g2=gaussian_filter(h,3.5); g=np.where(sea,g2,g); t=np.clip(g,a-loose,b+loose); h=np.where(aw,np.minimum(.35*g+.65*Bs,minL-.02),np.where(ad,np.maximum(g,maxL+.02),t)); h[~valid]=-9.5
h=gaussian_filter(h,.8); np.save('bank.npy',h.astype(np.float32))
im=np.clip((h[Y0:,X0:]+7)/9.6,0,1); im=cv2.applyColorMap((im*255).astype(np.uint8),cv2.COLORMAP_TURBO)
for l in (.5,1.,1.5,2.): 
    m=cv2.morphologyEx((h[Y0:,X0:]>l).astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((2,2),np.uint8)); im[m>0]=(255,255,255)
cv2.imwrite('bank.jpg',cv2.resize(im,None,fx=1.6,fy=1.6),[1,90])
