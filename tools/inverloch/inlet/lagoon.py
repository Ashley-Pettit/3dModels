"""Ayr Creek's lagoon as it was on 22 December 2026, over the first go at it (build1, build2 and paint2 here), which was drawn by eye and chocolate brown.

Ash, 26 December 2026: "Inverloch new lagoon looks a little too much like poo. It is a bit brown but not that bad. Also check the size is accurate", then "you must use only photos
within last year. You can enhance it a little bit if the real image looks like poo".

  python3 lagoon.py <folder with height.png, ground.webp and ground-2k.webp as the first go left them>       (git show 293a9ad7:town3d/height.png > was/height.png, and so on)

Everything's off one Sentinel-2 pass, that morning's (contains modified Copernicus Sentinel data 2026): where its edge is, which end is deep, which banks are wet and green. It writes
height.png and the two ground pictures into town3d/, the water's own sheet (LAGOON, LAGOON_CUT) into tools/lidar/model_lidar.py, and takes the dune grass off what's now water
(MARRAM in town3d/inverloch-estuary.mjs). Then make the model again from before the inlet went in (README.md here) and raise each ?v= in app.html."""
import base64,json,os,re,sys,urllib.request
from pathlib import Path
import cv2,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,label,distance_transform_edt as edt
Image.MAX_IMAGE_PIXELS=None
REPO=Path(__file__).resolve().parents[3]; T=REPO/'town3d'
PASS='S2B_55HCT_20261222_0_L2A'; x0,x1,z0,z1=-1500,-850,200,850                       # the pass, and the part of the town it's read for (metres), a metre a dot
W,S_,E,N=145.684,-38.668,145.776,-38.606; SX,SZ=8010.62,6882.53                       # the town's own box, and its size in metres
LAKE=.86                                                                             # how high the lagoon stands (m), by eye
NX,NZ=x1-x0,z1-z0; X,Z=np.meshgrid(np.arange(x0,x1)+.5,np.arange(z0,z1)+.5)
S=lambda v,a,b: (lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
# the first go: its edge, and the stretch of beach its brown stain was let onto
WAS=[(-1062,338),(-1010,348),(-1012,362),(-1062,396),(-1092,470),(-1098,512),(-1130,528),(-1180,575),(-1248,612),(-1290,668),(-1306,668),(-1312,640),(-1345,600),(-1342,560),(-1310,520),(-1270,486),(-1222,462),(-1190,436),(-1150,400),(-1115,360)]
REG=[(-1720,1120),(-1720,900),(-1420,790),(-1385,650),(-1372,560),(-1300,465),(-1235,405),(-1165,335),(-1110,300),(-1000,292),(-880,285),(-740,250),(-600,238),(-470,228),(-330,170),(-250,170),(-250,420),(-560,480),(-900,560),(-1150,860),(-1400,1120)]
poly=lambda P: cv2.fillPoly(np.zeros((NZ,NX),np.uint8),[np.round([[x-x0-.5,z-z0-.5] for x,z in P]).astype(np.int32)],1)>0
signed=lambda w: np.where(w,.5-edt(w),edt(~w)-.5)                                     # metres to the edge, less than nothing in the water
def spread(v,q,s): v=np.where(q,v,0).astype(np.float32); q=q.astype(np.float32); return (gaussian_filter(v,s)+1e-4*gaussian_filter(v,s*8))/np.maximum(gaussian_filter(q,s)+1e-4*gaussian_filter(q,s*8),1e-12)   # what it is where it's known, carried out from there

def fetch():
    """The pass over the lagoon, in blue, green, red and near infra-red (its own dots are 10 m)."""
    import rasterio; from pyproj import Transformer; from rasterio.transform import Affine; from rasterio.warp import Resampling,reproject; from rasterio.windows import from_bounds
    d=json.load(urllib.request.urlopen('https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/'+PASS,timeout=60)); lon=lambda x:W+(x+SX/2)/SX*(E-W); lat=lambda z:N-(z+SZ/2)/SZ*(N-S_); A={}
    ca=os.environ.get('SSL_CERT_FILE') or os.environ.get('CURL_CA_BUNDLE'); dst=Affine((lon(x1)-lon(x0))/NX,0,lon(x0),0,(lat(z1)-lat(z0))/NZ,lat(z0))
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',**({'CURL_CA_BUNDLE':ca,'GDAL_CURL_CA_BUNDLE':ca} if ca else {})):
        for k in ('blue','green','red','nir'):
            with rasterio.open(d['assets'][k]['href']) as r:
                a,b=Transformer.from_crs('EPSG:4326',r.crs,always_xy=True).transform([lon(x0),lon(x1)]*2,[lat(z0)]*2+[lat(z1)]*2); w=from_bounds(min(a)-80,min(b)-80,max(a)+80,max(b)+80,r.transform).round_offsets().round_lengths(); o=np.zeros((NZ,NX),np.float32)
                reproject(r.read(1,window=w).astype(np.float32),o,src_transform=r.window_transform(w),src_crs=r.crs,dst_transform=dst,dst_crs='EPSG:4326',resampling=Resampling.cubic); A[k[0]]=o
    return A

def trace(n):
    """Its edge: half way, in the near infra-red, between the water and what's beside it there (white sand to the south-east, wet green flats and scrub to the north-west)."""
    body=lambda w: (lambda l: l==l[560-z0,-1250-x0])(label(w)[0]); w=body(n<1100)
    def near(v,q,s): v=np.where(q,v,0).astype(np.float32); q=q.astype(np.float32); return (gaussian_filter(v,s)+1e-3*gaussian_filter(v,s*6))/np.maximum(gaussian_filter(q,s)+1e-3*gaussian_filter(q,s*6),1e-9)
    for _ in range(4): d=edt(~w)-edt(w); land,wat=near(n,(d>8)&(d<30),14),near(n,(d<-8)&(d>-30),14); w=body(n<(land+wat)/2)
    w=cv2.morphologyEx(w.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))>0; w=body(gaussian_filter(w.astype(np.float32),2.5)>.5)                 # (the creek itself, about 6 m wide, is let go: its mouth is the notch in the north side)
    gy,gx=np.gradient(gaussian_filter(n,2)); return w,(land-wat)/np.maximum(np.hypot(gx,gy),1)                                                                                       # and over how many metres the water turns to land

def read(png): return ((png[:,:,0].astype(np.int32)<<8)|png[:,:,1])/500-20
def fine(H): return cv2.remap(H.astype(np.float32),((X+SX/2)/SX*H.shape[1]-.5).astype(np.float32),((Z+SZ/2)/SZ*H.shape[0]-.5).astype(np.float32),cv2.INTER_LINEAR)                  # as the game reads it: straight lines between the squares' middles
def bed(A,w,wide,H):
    """The ground's height: down into the water and up out of it at one slope, so the edge falls where the pass has it however the 10 m squares lie."""
    sd=signed(w); slope=.085-.067*S(spread(wide,np.abs(sd)<1,12),16,25)                                                                       # 1 in 12 on the dune's side, 1 in 55 on the flats
    dark=spread(S(-A['g'],-300,-165),sd<-9,8); most=.5+.6*dark                                                                               # (deep where the water's dark in the pass: the arm and the north side are paler)
    under=LAKE-most*(1-np.exp(-slope*np.maximum(-sd,0)/most)); up=LAKE+.55*(1-np.exp(-slope*np.maximum(sd,0)/.55)); low=LAKE+np.minimum(.012*np.maximum(sd,0),.25)
    wasd=signed(poly(WAS)); ok=np.where(wasd<15,np.maximum(H,low),H)
    bank=S(H,1.5,2.2); t=np.clip((sd-3*(1-bank))/(19-14*bank),0,1); t=t*t*(3-2*t)                                                            # (the surveyed bank under Surf Parade stays as steep as it is, to within 5 m of the water: the timber stairs stand on it)
    out=np.maximum(up+(ok-up)*t,np.where(sd<30,low,-99)); return np.where(w,under,np.where((sd<30)|(wasd<15),out,H)),sd,wasd

def paint(A,G,f0,f1,sd,wasd):
    """The ground's picture, over the lagoon: the brown taken off, and the bed as it looks through the water from above."""
    col=lambda *c: np.array(c,np.float32); mix=lambda a,b,t: a+(b-a)*np.clip(t,0,1)[...,None]
    GH,GW=G.shape[:2]; mx,mz=SX/GW,SZ/GH; i0,i1=int((x0+6+SX/2)/mx),int((x1-6+SX/2)/mx); j0,j1=int((z0+6+SZ/2)/mz),int((z1-6+SZ/2)/mz)
    gx=((np.arange(i0,i1)+.5)*mx-SX/2).astype(np.float32); gz=((np.arange(j0,j1)+.5)*mz-SZ/2).astype(np.float32); MX=np.repeat((gx-x0-.5)[None],len(gz),0); MZ=np.repeat((gz-z0-.5)[:,None],len(gx),1)
    to=lambda a: cv2.remap(gaussian_filter(np.asarray(a,np.float32),.7),MX,MZ,cv2.INTER_LINEAR)                                               # onto the picture's own dots
    P=G[j0:j1,i0:i1].astype(np.float32); rnd=np.random.default_rng(22); nz=lambda s: (lambda g:g/g.std())(gaussian_filter(rnd.standard_normal(P.shape[:2]).astype(np.float32),s/mx)); n18,n6,n3=nz(14),nz(5),nz(2.2)
    SD,WD,HT,H0=to(sd),to(wasd),to(f1),to(f0); lum=P.mean(-1)
    # the first go's brown: its bed whole, and its stain on the sand round it (it was .8 of (158,149,108) at the edge, none 46 m off). In its place the sand's colour from beyond the stain, with its own grain
    sand=lambda q: (q[...,0]>q[...,2]+20)&(q[...,0]>=q[...,1]-2)&(q.min(-1)>84)                                                               # (not scrub, grass, path or road)
    reg=to(gaussian_filter(poly(REG).astype(np.float32),10)); stain=.8*S(-np.maximum(WD,0),-46,-6)*reg*(1-S(H0,1.35,1.75))*sand(P); clean=(P-stain[...,None]*col(158,149,108))/(1-np.minimum(stain,.62))[...,None]
    def blur(v,q,s): d=gaussian_filter(q.astype(np.float32),s/mx); return np.stack([gaussian_filter(v[...,k]*q,s/mx) for k in range(3)],-1)/np.maximum(d,1e-7)[...,None],d
    ok=sand(P)&(stain<.06)&(WD>4)&(lum>165); far,_=blur(P,ok,34); near,dn=blur(P,ok,11); low=mix(far,near,S(dn,.03,.25)); q=sand(P)&(WD>4); grain=np.where(q[...,None],np.clip(clean-blur(clean,q,9)[0],-26,8)*(1-S(stain,.42,.62))[...,None],0)
    scrub=cv2.morphologyEx((P[...,1]>P[...,0]+17).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)).astype(np.float32)               # (the brown had run into the edge of the scrub: only what's plainly green is left as it was)
    C=mix(P,low*(1+.016*n18+.016*n6+.016*n3)[...,None]+grain,np.maximum(S(stain,.0,.12),(1-S(WD,5,10))*(1-gaussian_filter(scrub,.55))))
    # wet green flats where the pass has them, to the north-west, off the west end and beside the arm: paler and greener than they are
    nd=(A['n']-A['r'])/(A['n']+A['r']+1); flat=to(gaussian_filter(S(nd,.13,.26)*(1-S(nd,.40,.52))*(1-S(A['r'],1700,2500)),3))*(1-S(SD,45,75))*S(SD,-2,3)*S(-H0,-2.4,-1.7); flat=np.clip(flat*(.82+.22*n18+.12*n6),0,1)*(C[...,0]>C[...,2]+18)
    C=mix(C,col(186,184,136)*(1+.03*n6+.02*n3)[...,None],flat*.72)
    # the bed: sand at the edge, weak tea, olive, and nearly slate where it's deep
    D=np.maximum(LAKE-HT,0)*(SD<3); B=np.broadcast_to(col(206,192,148),P.shape).copy(); B=mix(B,col(158,150,104),S(D,.0,.12)); B=mix(B,col(94,106,74),S(D,.10,.32)); B=mix(B,col(58,74,64),S(D,.36,.85)); B=B*(1+.02*n18+.015*n6)[...,None]
    C=mix(C,C*.90,S(-SD,-6,-1)*(SD>-1)*.8); C=mix(C,B,S(-SD,-1.2,1.0)); out=G.copy(); out[j0:j1,i0:i1]=np.clip(np.round(C),0,255).astype(np.uint8); return out

def ears(P):
    """A flat shape cut into triangles, the fattest first."""
    n=len(P); I=list(range(n)) if sum(P[i][0]*P[(i+1)%n][1]-P[(i+1)%n][0]*P[i][1] for i in range(n))>0 else list(range(n))[::-1]; out=[]; cr=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    while len(I)>3:
        best=None
        for k in range(len(I)):
            a,b,c=(P[I[(k+q)%len(I)]] for q in (-1,0,1)); s=cr(a,b,c)
            if s<=0 or any(cr(a,b,P[q])>=0 and cr(b,c,P[q])>=0 and cr(c,a,P[q])>=0 for q in I if P[q] not in (a,b,c)): continue
            f=s/max(np.hypot(a[0]-b[0],a[1]-b[1]),np.hypot(b[0]-c[0],b[1]-c[1]),np.hypot(c[0]-a[0],c[1]-a[1]))**2
            if best is None or f>best[0]: best=(f,k)
        k=best[1]; out.append((I[k-1],I[k],I[(k+1)%len(I)])); I.pop(k)
    return out+[tuple(I)]
def sheet(w): c,_=cv2.findContours((signed(w)<9).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); return [(int(a+x0),int(b+z0)) for a,b in cv2.approxPolyDP(max(c,key=cv2.contourArea),3.0,True)[:,0]]

def grass(f1,sd):
    """The dune grass off the squares that are now water, or low sand beside it."""
    p=T/'inverloch-estuary.mjs'; t=p.read_text(encoding='utf8'); was=re.search(r'export const MARRAM = "([^"]*)"',t).group(1); DX,DZ=SX/1600,SZ/1380; out=[]; gone=0; q=np.array([0,.5,1,0,1,0,.5,1]),np.array([0,0,0,.5,.5,1,1,1])
    for j,a,n in np.frombuffer(base64.b64decode(was),'<i2').reshape(-1,3):
        run=[]
        for k in range(a,a+n):
            xs,zs=((k+q[0])*DX-SX/2-x0).astype(int),((j+q[1])*DZ-SZ/2-z0).astype(int); here=xs.min()>=0 and zs.min()>=0 and xs.max()<NX and zs.max()<NZ; near=sd[zs,xs].min() if here else 99
            if near>45 or near>7 and f1[zs,xs].min()>1: run.append(k)
            else: gone+=1
        while run: e=next((i for i in range(1,len(run)) if run[i]!=run[i-1]+1),len(run)); out.append((j,run[0],e)); run=run[e:]
    p.write_text(t.replace(was,base64.b64encode(np.array(out,'<i2').tobytes()).decode()),encoding='utf8'); print('dune grass: %d squares taken out'%gone)

if __name__=='__main__':
    was=Path(sys.argv[1]); A=fetch(); w,wide=trace(A['n']); c,_=cv2.findContours(w.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); r=cv2.minAreaRect(max(c,key=cv2.contourArea))[1]; print('in the pass: %.2f ha, %.0f by %.0f m'%(w.sum()/1e4,max(r),min(r)))
    # the heights, on the town's 10 m squares
    png=np.asarray(Image.open(was/'height.png').convert('RGB')).copy(); H0=read(png); f0=fine(H0); goal,sd,wasd=bed(A,w,wide,f0); gh,gw=H0.shape; cx=(np.arange(gw)+.5)/gw*SX-SX/2; cz=(np.arange(gh)+.5)/gh*SZ-SZ/2; H1=H0.copy(); ii=np.flatnonzero((cx>x0+1)&(cx<x1-1)); jj=np.flatnonzero((cz>z0+1)&(cz<z1-1))
    at=cv2.remap((goal-f0).astype(np.float32),np.repeat((cx[ii]-x0-.5)[None],len(jj),0).astype(np.float32),np.repeat((cz[jj]-z0-.5)[:,None],len(ii),1).astype(np.float32),cv2.INTER_LINEAR); at[np.abs(at)<.012]=0; H1[np.ix_(jj,ii)]+=at; f1=fine(H1)
    P=sheet(w); drawn=(f1<LAKE)&poly(P); print('as it is drawn: %.2f ha, %.0f%% of it the same ground; deepest %.2f m'%(drawn.sum()/1e4,100*(drawn&w).sum()/(drawn|w).sum(),LAKE-f1[drawn].min()))
    v=np.round((H1.astype(np.float64)+20)*500).astype(int); ch=np.abs(v-((png[:,:,0].astype(np.int32)<<8)|png[:,:,1]))>5; png[:,:,0]=np.where(ch,v>>8,png[:,:,0]); png[:,:,1]=np.where(ch,v&255,png[:,:,1]); Image.fromarray(png).save(T/'height.png','PNG',optimize=True)
    # the pictures: only the lagoon's part of the small one is new, and the rest keeps its own dots
    g=paint(A,np.asarray(Image.open(was/'ground.webp').convert('RGB')),f0,f1,sd,wasd); Image.fromarray(g).save(T/'ground.webp','WEBP',quality=85,method=6); k=np.asarray(Image.open(was/'ground-2k.webp').convert('RGB')).copy(); h,wd=k.shape[:2]
    box=slice(int((z0+4+SZ/2)/SZ*h),int((z1-4+SZ/2)/SZ*h)),slice(int((x0+4+SX/2)/SX*wd),int((x1-4+SX/2)/SX*wd)); k[box]=np.asarray(Image.fromarray(g).resize((wd,h),Image.LANCZOS))[box]; Image.fromarray(k).save(T/'ground-2k.webp','WEBP',quality=85,method=6)
    # the water's own sheet, a little wider than the edge so that the sand cuts it
    p=REPO/'tools/lidar/model_lidar.py'; t=p.read_text(encoding='utf8')
    for n,L in (('LAGOON',[q for c in P for q in c]),('LAGOON_CUT',[int(q) for c in ears(P) for q in c])): t,k=re.subn(r'(?m)^%s = \[.*\]$'%n,'%s = %s'%(n,L),t); assert k==1,n
    p.write_text(t,encoding='utf8'); grass(f1,sd)
