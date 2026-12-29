# write the new pictures where the test build serves them (and nowhere else)
import numpy as np,sys,io,os
from PIL import Image
sys.path.insert(0,'.')
from comp import *
dst=sys.argv[1]; T='was/'
b=np.load('b3.npz'); p=np.asarray(Image.open(T+'height.png').convert('RGB')).copy(); v=np.round((b['F10'].astype(np.float64)+20)*500).astype(int); old_=((p[:,:,0].astype(np.int32)<<8)|p[:,:,1]); ch=np.abs(v-old_)>5
p[:,:,0]=np.where(ch,v>>8,p[:,:,0]); p[:,:,1]=np.where(ch,v&255,p[:,:,1]); 
if os.path.exists('ex10.npy'): p[:,:,2]=np.load('ex10.npy')
Image.fromarray(p).save(dst+'height.png','PNG',optimize=True)
g=np.load('ground_new.npy'); Image.fromarray(g).save(dst+'ground.webp','WEBP',quality=85,method=6); Image.fromarray(g).resize((2048,1760),Image.LANCZOS).save(dst+'ground-2k.webp','WEBP',quality=85,method=6)
for f in ('height.png','ground.webp','ground-2k.webp'): print(f,os.path.getsize(dst+f))
print('cells moved',ch.sum())
