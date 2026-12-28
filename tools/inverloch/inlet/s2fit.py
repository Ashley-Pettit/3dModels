import numpy as np,json,cv2,glob
from s2view import load,rgb
T={k:float(v) for k,v in json.load(open('tides.json')).items()}
# the clear passes: (id, how much it counts)
USE={'S2A_55HCT_20260801':1,'S2C_55HCT_20260710':.8,'S2C_55HCT_20260908':1,'S2A_55HCT_20260910':.6,'S2C_55HCT_20260918':1.2,'S2B_55HCT_20260923':1.2,'S2C_55HCT_20260928':.7,'S2C_55HCT_20261008':1.3,'S2C_55HCT_20261018':1.5,'S2B_55HCT_20261023':1.5,'S2A_55HCT_20261109':1.2,'S2B_55HCT_20261112':1.0,'S2B_55HCT_20261212':.8,'S2C_55HCT_20261217':1.3,'S2B_55HCT_20261222':1.8,
     'S2C_55HCT_20260511':.35,'S2C_55HCT_20260421':.45,'S2B_55HCT_20260126':.4,'S2C_55HCT_20260111':.3,'S2B_55HCT_20260106':.3,'S2C_55HCT_20260220':.35,'S2B_55HCT_20251227':.3,'S2C_55HCT_20251212':.3,'S2B_55HCT_20260327':.3,'S2B_55HCT_20260416':.35}
# (y0:y1, x0:x1) of the 5 m grid that takes in the inlet
Y0,Y1,X0,X1=560,1380,440,1600
def cloud(A):
    # bright and white in every band, or in shadow: off the picture's own cloud classes, grown a little; sand is bright but yellow, so blue says which is cloud
    b=A['b']; w=(b>1500)&(b/np.maximum(A['r'],1)>.72)&(A['s']>900); c=np.isin(A['c'],(3,8,9,10,11)); m=(w|(c&(b>900)&(b/np.maximum(A['r'],1)>.8))).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); return cv2.dilate(m,np.ones((15,15),np.uint8))>0
if __name__=='__main__':
    S=[]
    for k,w in USE.items():
        i=[p for p in T if p.startswith(k)][0]; A,m=load(i); g,n,s,r=A['g'],A['n'],A['s'],A['r']
        nd=(g-n)/(g+n+1); mn=(g-s)/(g+s+1); S.append((T[i],w,i,nd[Y0:Y1,X0:X1],mn[Y0:Y1,X0:X1],cloud(A)[Y0:Y1,X0:X1])); print(i[4:18],T[i],w,'cloud %.2f'%cloud(A)[Y0:Y1,X0:X1].mean(),'wet %.3f'%(mn[Y0:Y1,X0:X1]>.1).mean(),(nd[Y0:Y1,X0:X1]>.1).mean().round(3))
    S.sort(key=lambda q:q[0]); np.savez_compressed('stack.npz',t=np.array([q[0] for q in S]),w=np.array([q[1] for q in S]),nd=np.stack([q[3] for q in S]).astype(np.float16),mn=np.stack([q[4] for q in S]).astype(np.float16),cl=np.stack([q[5] for q in S]),ids=np.array([q[2] for q in S]))
