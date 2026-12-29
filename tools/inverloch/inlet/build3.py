from comp import *
import json
exec(open('build2.py').read().split("# ---- where the new ground goes")[0])
h=np.load('bank.npy')
keep=np.zeros((NY,NX),np.float32)
def spot(x,z,r,f): return 1-S(np.hypot(X-x,Z-z),r,r+f)
def seg(a,b_,r,f):
    ax,az=a; bx,bz=b_; L2=(bx-ax)**2+(bz-az)**2; t=np.clip(((X-ax)*(bx-ax)+(Z-az)*(bz-az))/L2,0,1); return 1-S(np.hypot(X-ax-t*(bx-ax),Z-az-t*(bz-az)),r,r+f)
for k in (seg((333,-175),(333,-88),20,26),seg((343,-140),(385,-112),12,22),spot(74,-122,30,24)): keep=np.maximum(keep,k)     # the boat ramp and its jetties, the yacht club's ramp
keep=np.maximum(keep,(1-S(Z,-250,-190))*S(X,1700,1800)*(1-S(X,2380,2480)))                                                    # Screw Creek above its mouth
keep=np.maximum(keep,S(Z,3250,3420)); keep=np.maximum(keep,1-S(X,-1770,-1560))                                                 # the edges, where the wider ground joins on
# how much of the new ground: all of it out on the flats and in the channels; none up on the town's own beach, which was surveyed and has been built on
lb,k=label(old>1.5); sz=np.bincount(lb.ravel()); sz[0]=0; main=(sz[lb]>9000); print('land',[(int(a),int(b)) for a,b in enumerate(sz) if b>900][:12]); dL=edt(~main)*5; beach=np.maximum(1-S(old,.15,.85),S(dL,70,120)); inreg=(regL|regS)&(old<1.9)
U=np.where(sealed&((old<1.9)|(dL>60)),np.where(inreg,1,beach),0); U=np.where(dry,1,U); U=np.where(lagoon|nearlake,1,U)
isle=(old>-1)&(dL>70)&sealed; U=np.where(isle,1,U); U=np.where(ad&~dry&known&(old<.4),1,U)                                                                                        # (Screw Creek's flat, dry on every pass)
U=gaussian_filter(U.astype(np.float32),1.2)*(1-keep)
far=S(-h,6.5,9); goal=out*(1-far)+np.minimum(out,old)*far
final=old+(goal-old)*U
# back on the town's own 10 m grid
O10=np.load('H10.npy'); F10=final.reshape(690,2,800,2).mean((1,3)); o10=old.reshape(690,2,800,2).mean((1,3)); new10=O10+(F10-o10)*(np.abs(F10-o10)>.012)
np.savez_compressed('b3.npz',final=final,U=U,F10=new10.astype(np.float32),out=out,dry=dry,tuss=tuss,lagoon=lagoon,sealed=sealed,regL=regL,regS=regS,dg=dg,dw=dw,keep=keep)
print('changed cells',(np.abs(new10-O10)>.02).sum(),'max up',(new10-O10).max(),'down',(new10-O10).min())
def show(h,l0=-4,l1=2.6):
    im=cv2.applyColorMap((np.clip((h-l0)/(l1-l0),0,1)*255).astype(np.uint8),cv2.COLORMAP_VIRIDIS)
    for l,c in ((-.3,(255,255,255)),(.19,(0,0,255)),(.65,(0,255,255)),(1.3,(255,0,255))): im[cv2.morphologyEx((h>l).astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((2,2),np.uint8))>0]=c
    return im
f5=cv2.resize(new10.astype(np.float32),(NX,NY),interpolation=cv2.INTER_LINEAR); cv2.imwrite('b3.jpg',cv2.resize(show(f5)[560:1180,440:1600],None,fx=1.6,fy=1.6),[1,90])
