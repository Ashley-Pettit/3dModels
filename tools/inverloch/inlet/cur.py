import numpy as np,cv2
from PIL import Image
P='was/'
png=np.asarray(Image.open(P+'height.png').convert('RGB')); H=((png[:,:,0].astype(np.int32)<<8)|png[:,:,1])/500-20; EX=png[:,:,2]/255
print(H.shape,H.min(),H.max())
# as the 5 m grid (1600x1380)
h5=cv2.resize(H.astype(np.float32),(1600,1380),interpolation=cv2.INTER_LINEAR); ex5=cv2.resize(EX.astype(np.float32),(1600,1380),interpolation=cv2.INTER_LINEAR)
np.save('h5.npy',h5); np.save('ex5.npy',ex5)
def show(h,lo=-4,hi=2.5):
    v=np.clip((h-lo)/(hi-lo),0,1); im=cv2.applyColorMap((v*255).astype(np.uint8),cv2.COLORMAP_VIRIDIS); 
    for l,c in ((-.3,(255,255,255)),(.19,(0,0,255)),(.65,(0,255,255)),(1.3,(255,0,255))):
        m=(h>l).astype(np.uint8); e=cv2.morphologyEx(m,cv2.MORPH_GRADIENT,np.ones((2,2),np.uint8)); im[e>0]=c
    return im
if __name__=='__main__':
    im=show(h5)[560:1180,500:1600]; cv2.imwrite('cur_h.jpg',cv2.resize(im,None,fx=1.6,fy=1.6),[1,90])
    e=(ex5*255).astype(np.uint8); cv2.imwrite('cur_ex.jpg',cv2.resize(e,(800,690)))
    g=np.asarray(Image.open(P+'ground.webp').convert('RGB'))[:,:,::-1]; g=cv2.resize(g,(1600,1380),interpolation=cv2.INTER_AREA)[560:1180,500:1600]; cv2.imwrite('cur_g.jpg',cv2.resize(g,None,fx=1.6,fy=1.6),[1,90])
