# Where the joke sits on the sign, and where the cars drive, for app.html's CSS (.joke's matrix3d, @keyframes drive-in and drive-off).
#   python3 moorooka-ai/scene/paths.py <folder from shoot.cjs>
import json, sys, numpy as np
I=json.load(open(sys.argv[1].rstrip('/')+'/info.json')); H=1120; T=145
b=[(x*2600,y*H-T) for x,y in I['board']]; w,h=470,325; A=[]; B=[]
for (x,y),(u,v) in zip([(0,0),(w,0),(w,h),(0,h)],b): A+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]; B+=[u,v]
a,b_,c,d,e,f,g,hh=np.linalg.solve(np.array(A),np.array(B)); print('matrix3d('+','.join(f'{v:.8g}' for v in [a,d,0,g,b_,e,0,hh,0,0,1,0,c,f,0,1])+')')
def keys(path,d0,travel,off=False):   # evenly along the road; between points the picture moves with 1/distance
    P=np.array(path); s=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(P[:,:2],axis=0).T))]); r=''
    for q in np.unique(np.concatenate([s,np.linspace(0,s[-1],16)])):
        i=min(len(s)-2,max(0,np.searchsorted(s,q,side='right')-1)); D0,D1=P[i,4],P[i+1,4]; D=D0+(D1-D0)*(q-s[i])/(s[i+1]-s[i]); k=(1/D-1/D0)/(1/D1-1/D0); p=q/s[-1]
        x=P[i,2]+(P[i+1,2]-P[i,2])*k; y=P[i,3]+(P[i+1,3]-P[i,3])*k; r+=f'{p*travel:.2f}%{{transform:translate({x*100:.2f}cqw,{(y*H-T)/26:.2f}cqw) scale({d0/D:.3f});opacity:{0 if (p<.02 and not off) or (p>.98 and off) else 1}}}'
    return r+f'{travel+.01:.2f}%,100%{{transform:translate(-50cqw,0);opacity:0}}'
print('@keyframes drive-in{'+keys(I['app'],19.81,20)+'}\n@keyframes drive-off{'+keys(I['dep'],20.21,20,True)+'}')
