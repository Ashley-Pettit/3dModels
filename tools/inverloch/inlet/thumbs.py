import glob,json,numpy as np,cv2,subprocess
from s2view import load,rgb
T={l.split()[0]:l.split()[1] for l in subprocess.run(['node','-e','import(process.env.REPO+"/town3d/inverloch-tide.mjs").then(T=>{const d=JSON.parse(require("fs").readFileSync("s2.json"));for(const f of d.features)console.log(f.id,T.height(Date.parse(f.properties.datetime)).toFixed(2))})'],capture_output=True,text=True).stdout.split('\n') if l}
json.dump(T,open('tides.json','w'))
ids=sorted((p[3:-4] for p in glob.glob('s2/*.npz')),key=lambda i:i[10:18])
P=[]
for i in ids:
    A,m=load(i); im=rgb(A,hi=(3000,2900,2800))[560:1180,500:1600,::-1]; im=cv2.resize(im,(440,248),interpolation=cv2.INTER_AREA).copy(); cv2.putText(im,f"{i[10:18]} t{T[i]}",(4,14),0,.45,(0,255,255),1); P.append(im)
n=5
while len(P)%n: P.append(np.zeros_like(P[0]))
R=[np.hstack(P[k:k+n]) for k in range(0,len(P),n)]
cv2.imwrite('th1.jpg',np.vstack(R[:5]),[1,85]); cv2.imwrite('th2.jpg',np.vstack(R[5:]),[1,85]); print(len(ids),len(R))
