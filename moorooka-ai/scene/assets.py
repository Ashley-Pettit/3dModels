# The pictures from shoot.cjs made into the page's: a street for each sky, and a sheet of cars for each (top row coming, bottom row going), with
# their shadows, and their lights on from dawn. Where the cars drive and where the joke sits are worked out from info.json: paths.py.
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
import numpy as np, json
import os, sys
IN=sys.argv[1].rstrip('/')+'/'; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','')
R0,R1=145,895   # the strip of the picture that's used
for k in ['day','dawn','dusk','night']:
    if not os.path.exists(f'{IN}s-{k}.png'): continue
    im=Image.open(f'{IN}s-{k}.png').convert('RGBa').resize((2600,1120),Image.LANCZOS).convert('RGBA').crop((0,R0,2600,R1)); a=np.asarray(im).astype(np.float32)
    rgb=a[...,:3]
    if k=='dusk': rgb=255*(rgb/255)**.80
    if k=='night': rgb=255*(rgb/255)**.88; rgb+=np.random.default_rng(1).normal(0,1.6,rgb.shape[:2])[...,None]
    if k=='dawn': rgb=255*(rgb/255)**.9
    a[...,:3]=np.clip(rgb,0,255); im=Image.fromarray(a.astype(np.uint8),'RGBA')
    im.save(OUT+f'scene-{k}.webp',quality=80,alpha_quality=90,method=6); print(k,os.path.getsize(OUT+f'scene-{k}.webp')//1024,'KB')
# Moorooka in 3D, for the menu (town-) and the home page (shops-): the see-through shots over the page's own sky (.hero[data-sky=...] in app.html), its warm end down behind the roofs
SKY=dict(dawn=['#5B5196','#C9778B','#F2A17E','#FBD3A6'],day=['#337FD4','#5FA3E2','#A9D3F2','#DCEEF8'],dusk=['#4A2E7E','#A9497F','#EE7F5C','#FBC47F'],night=['#0F1A42','#182250','#232C5E','#343A76'])
for v,out,(w,h),lo_ in (('m','town',(720,424),1.9),('r','shops',(1200,720),1.75)):
  for k,c in SKY.items():
    if not os.path.exists(f'{IN}{v}-{k}.png'): continue
    im=Image.open(f'{IN}{v}-{k}.png').convert('RGBa').resize((w,h),Image.LANCZOS).convert('RGBA'); a=np.asarray(im).astype(np.float32)
    a[...,:3]=255*(a[...,:3]/255)**{'dusk':.80,'night':.80,'dawn':.9}.get(k,.92); im=Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA')
    t=np.linspace(0,lo_,h).clip(0,1)*3; q=np.array([[int(x[i:i+2],16) for i in (1,3,5)] for x in c],np.float32); lo=np.minimum(t.astype(int),2); g=q[lo]+(q[lo+1]-q[lo])*(t-lo)[:,None]
    sky=Image.fromarray(np.repeat(g[:,None],w,1).round().astype(np.uint8),'RGB').convert('RGBA'); sky.alpha_composite(im); sky.convert('RGB').save(OUT+f'{out}-{k}.webp',quality=80,method=6); print(out,k,os.path.getsize(OUT+f'{out}-{k}.webp')//1024,'KB')
if not os.path.exists(IN+'info.json'): sys.exit()   # (just the menu's: ONLY=menu)
CW,CH,AX,AY=720,460,320/720,.80
A=json.load(open(IN+'info.json'))['cars']
def cell(f,p):
    im=Image.open(f); x,y=p[0]*3900,p[1]*1680; ox,oy=int(x-CW*AX),int(y-CH*AY); return im.crop((ox,oy,ox+CW,oy+CH))
pa,pd,ba,bd=A['c0a'],A['c0d'],A['busa'],A['busd']
def tint(im,col,dark=1):
    a=np.asarray(im).astype(np.float32); r=a[...,:3]; mx=r.max(-1); mn=r.min(-1); body=((mx-mn)<34)&(mx>95); k=(mx/max(1,np.percentile(mx[body],96)))[...,None]
    r=np.where(body[...,None],np.clip(np.array(col)*k,0,255),r); a[...,:3]=r; return Image.fromarray(a.astype(np.uint8),'RGBA')
sed_a,sed_d=cell(IN+'c0a.png',pa),cell(IN+'c0d.png',pd); wag_a,wag_d=cell(IN+'c1a.png',pa),cell(IN+'c1d.png',pd); ute=cell(IN+'c2a.png',pa)
bus_a,bus_d=cell(IN+'busa.png',ba),cell(IN+'busd.png',bd)
cells=[bus_a,tint(sed_a,(206,52,44)),tint(wag_a,(38,128,150)),ute, bus_d,sed_d,tint(wag_d,(238,184,46)),tint(sed_d,(206,52,44))]
cells[3]=Image.merge('RGBA',[c.point(lambda v,k=k:min(255,int(v*1.15+k))) for c,k in zip(ute.split()[:3],(26,34,38))]+[ute.split()[3]])
# where it's going, on the front of the bus
d=ImageDraw.Draw(cells[0]); d.text((523,101),'MOOROOKA',font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',29),fill=(30,24,8,255),anchor='mm')
HEAD=[[(417,327),(632,323)],[(365,308),(455,306)],[(365,306),(455,304)],[(350,300),(457,298)]]
LOOK={'day':((1.12,1.1,1.06),0),'dawn':((1.12,.98,.9),.25),'dusk':((.92,.72,.86),.75),'night':((.24,.27,.44),1)}
for k,(mul,lit) in LOOK.items():
    sheet=Image.new('RGBA',(CW*4,CH*2))
    for i,c in enumerate(cells):
        a=np.asarray(c).astype(np.float32); tail=(a[...,0]>90)&(a[...,1]<26)&(a[...,2]<26)&(a[...,3]>200)&(i>=4)
        a[...,:3]=np.clip(a[...,:3]*np.array(mul),0,255); body=Image.fromarray(a.astype(np.uint8),'RGBA')
        bb=c.getbbox(); base=Image.new('RGBA',(CW,CH)); dr=ImageDraw.Draw(base); y=bb[3]-14; dr.polygon([(bb[0]+6,y-52),(bb[2]-60,y-58),(bb[2]+4,y-8),(bb[0]+90,y+6)] if i<4 else [(bb[0]+10,y),(bb[0]+80,y-62),(bb[2]-2,y-56),(bb[2]-52,y+6)],fill=(6,8,20,{'day':150,'dawn':140,'dusk':150,'night':170}[k])); base=base.filter(ImageFilter.GaussianBlur(9)); base.alpha_composite(body)
        if lit:
            g=np.zeros((CH,CW,3),np.float32); m=np.zeros((CH,CW),np.float32)
            if i<4:
                for hx,hy in HEAD[i]:
                    yy,xx=np.mgrid[0:CH,0:CW]; r=np.hypot(xx-hx,yy-hy); m=np.maximum(m,np.exp(-(r/13)**2)*1.0+np.exp(-(r/46)**1.4)*.55)
                col=np.array([255,240,205])
            else:
                t=Image.fromarray((tail*255).astype(np.uint8)); m=np.asarray(t).astype(np.float32)/255*.9+np.asarray(t.filter(ImageFilter.GaussianBlur(16))).astype(np.float32)/255*1.1; col=np.array([255,44,34])
            m=np.clip(m*lit,0,1); b=np.asarray(base).astype(np.float32); al=b[...,3]/255; na=al+(1-al)*m; rgb=(b[...,:3]*(al*(1-m))[...,None]+col*m[...,None])/np.maximum(na,1e-4)[...,None]
            base=Image.fromarray(np.dstack([np.clip(rgb,0,255),na*255]).astype(np.uint8),'RGBA')
        sheet.alpha_composite(base,((i%4)*CW,(i//4)*CH))
    sheet=sheet.convert('RGBa').resize((CW*3,CH*3//2),Image.LANCZOS).convert('RGBA'); sheet.save(OUT+f'cars-{k}.webp',quality=82,alpha_quality=88,method=6); print('cars',k,os.path.getsize(OUT+f'cars-{k}.webp')//1024,'KB')
