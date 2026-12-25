import numpy as np,json,sys,cv2
def load(i): 
    z=np.load(f's2/{i}.npz'); m=json.loads(str(z['meta'])); A={k:z[k].astype(np.float32) for k in 'bgrns'}; A['c']=z['c']; return A,m
def rgb(A,lo=(300,300,250),hi=(2600,2500,2400),g=.75):
    o=np.stack([(A[k]-l)/(h-l) for k,l,h in zip('rgb',lo[::1],hi)],-1); return (np.clip(o,0,1)**g*255).astype(np.uint8)
if __name__=='__main__':
    ids=sys.argv[2:]; P=[]
    for i in ids:
        A,m=load(i); print(i,m['off'],m['boa'],[float(np.percentile(A[k],5)) for k in 'bgrn']); im=rgb(A)[:, :, ::-1].copy(); im=im[560:1180,500:1600]; cv2.putText(im,i[8:16]+' '+i[:3],(8,24),0,.8,(0,255,255),2); P.append(im)
    n=2; rows=[np.hstack(P[k:k+n]+[np.zeros_like(P[0])]*(n-len(P[k:k+n]))) for k in range(0,len(P),n)]; cv2.imwrite(sys.argv[1],np.vstack(rows),[1,88])
