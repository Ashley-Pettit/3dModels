from comp import *
from s2view import load
b=np.load('b1.npz'); new,lagoon=b['new'],b['lagoon']
rng=np.random.default_rng(7)
def noise(scale,seed): r=np.random.default_rng(seed).standard_normal((NY,NX)).astype(np.float32); g=gaussian_filter(r,scale/5); return g/g.std()
LAKE=.86                                                                        # how high the lagoon stands (m)
known=~np.isnan(lo); wetany=known&~ad                                            # goes under on some tide
sealed=wetany&~binary_dilation(lagoon,iterations=9)
# ---- sand that's dry on every pass
regL=poly([(-1720,1120),(-1720,900),(-1420,790),(-1385,650),(-1372,560),(-1300,465),(-1235,405),(-1165,335),(-1110,300),(-1000,292),(-880,285),(-740,250),(-600,238),(-470,228),(-330,170),(-250,170),(-250,420),(-560,480),(-900,560),(-1150,860),(-1400,1120)])
regS=poly([(-260,640),(60,640),(420,820),(640,960),(520,975),(430,1000),(452,1120),(500,1260),(600,1420),(760,1600),(1000,1810),(1300,2020),(1700,2330),(2100,2640),(2600,2960),(3200,3441),(2300,3441),(1200,2400),(300,1900),(-260,1400)])
dry=ad&known&(old<1.9)&(regL|regS); dw=edt(~sealed)*5; dl=edt(~((old>=1.9)&~sealed))*5; dg=edt(~lagoon)*5
berm=.40+.62*S(dw,0,14)+.42*S(dw,10,42)+.22*S(dw,40,120)                        # a beach, its berm, and the flat behind it
A,m=load('S2B_55HCT_20261222_0_L2A'); A2,_=load('S2C_55HCT_20261018_0_L2A'); red=gaussian_filter((A['r']+A2['r'])/2,.8); ndv=gaussian_filter((A['n']-A['r'])/(A['n']+A['r']+1),.8)
nr=gaussian_filter(A['n']/np.maximum(A['r'],1),.7); tuss=S(nr,1.09,1.42)*(ndv<.5)*S(dw,14,36)                                                 # marram and spinifex on the hummocks
hum=.5+.5*np.clip(noise(26,3)*.6+noise(13,5)*.4,-1.6,1.6)/1.6
dune=tuss*(.45+1.75*hum)+S(dw,30,80)*(1-tuss)*.16*(noise(34,9)*.5)
side=.10+.75*S(dg,0,60)+LAKE                                                    # up out of the lagoon, slowly
H2=np.where(regL,np.minimum(berm+dune,side+dune*S(dg,20,55)),berm+dune); H2=np.maximum(H2,.41)
land=np.maximum(old,1.6); t=S(dl,0,26); H2=land*(1-t)+H2*t
# the lagoon's own bed
di=edt(lagoon)*5; lake=LAKE-.03-1.05*S(di,0,38)
out=new.copy(); out=np.where(dry,H2,out); nearlake=binary_dilation(lagoon,iterations=9)&regL&~sealed&(old<1.9); out=np.where(nearlake&~lagoon,np.minimum(np.maximum(side,LAKE+.03),2.2),out); out=np.where(lagoon,lake,out)
# ---- where the new ground goes, and where the town's own stays
keep=np.zeros((NY,NX),np.float32)
def spot(x,z,r,f): global keep; keep=np.maximum(keep,1-S(np.hypot(X-x,Z-z),r,r+f))
def seg(a,b_,r,f):
    global keep; ax,az=a; bx,bz=b_; L2=(bx-ax)**2+(bz-az)**2; t=np.clip(((X-ax)*(bx-ax)+(Z-az)*(bz-az))/L2,0,1); keep=np.maximum(keep,1-S(np.hypot(X-ax-t*(bx-ax),Z-az-t*(bz-az)),r,r+f))
np.savez_compressed('b2.npz',out=out,dry=dry,tuss=tuss,lagoon=lagoon,regL=regL,regS=regS,sealed=sealed,dw=dw,dl=dl,dg=dg)
im=np.clip((out[Y0:,X0:]+3)/6.5,0,1); im=cv2.applyColorMap((im*255).astype(np.uint8),cv2.COLORMAP_TURBO); cv2.imwrite('b2.jpg',im[:520,:760],[1,92])
