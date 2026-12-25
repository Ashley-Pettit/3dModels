from ground import *
z=np.load('orient2.npz'); wv=np.load('waves2.npz'); w1,w2,w3=(wv[k].astype(np.float32) for k in ('w1','w2','w3'))
hh=up(f5); RES=up(z['res']); ENG=up(z['eng'],False); SEA=up(gaussian_filter(sea.astype(np.float32),.6),False)
rnd=np.random.default_rng(21); nz=lambda s: (lambda g:g/g.std())(gaussian_filter(rnd.standard_normal((HH,W)).astype(np.float32),s/mx))
n60,n18,n6,n3=nz(45),nz(14),nz(5),nz(2.2)
col=lambda *c: np.array(c,np.float32)
mix=lambda a,b_,t: a+(b_-a)*t[...,None]
DRY,DAMP,LOW,MID,DEEP=col(232,218,175),col(217,202,160),col(203,188,148),col(170,172,146),col(122,140,130)
C=np.broadcast_to(DEEP,(HH,W,3)).copy(); C=mix(C,MID,S(hh,-4.2,-2.0)); C=mix(C,LOW,S(hh,-2.4,-.75)); C=mix(C,DAMP,S(hh,-.7,.25)); C=mix(C,DRY,S(hh,.42,.95))
# muddier where the picture says so: greyer and darker, as round Screw Creek and the flats east of it
Or,Og,Ob=(sg(O[k],1.2) for k in 'rgb'); lum=(Or+Og+Ob)/3; mud=S(-lum,-1450,-900)*(f5>levO)*sea; mud=gaussian_filter(mud.astype(np.float32),1.5); MUD=up(mud,False); C=mix(C,col(158,150,118),np.clip(MUD*.85,0,1))
# the sand waves: biggest where the tide runs hard over the banks
fan=gaussian_filter(poly([(150,60),(620,-60),(980,60),(1500,-60),(1680,120),(1500,420),(1180,760),(900,860),(640,820),(300,420)]).astype(np.float32),14); bank2=gaussian_filter(poly([(1250,700),(1700,330),(2150,260),(2700,620),(3000,1020),(2200,1150),(1400,1040)]).astype(np.float32),14); bar=gaussian_filter(poly([(-1500,1050),(-1050,900),(-900,650),(-300,430),(60,620),(-250,1000),(100,1700),(-300,2100),(-1300,2000)]).astype(np.float32),18)
amp=np.clip(.16+.85*up(fan,False)+.6*up(bank2,False)+.55*up(bar,False),0,1)*np.clip(.45+ENG/.045,.45,1.3)*SEA*S(hh,-4.6,-2.4)*(1-S(hh,.42,.62))*(1-.75*MUD)
wave=.8*amp*(.17*w1*np.clip(.75+.45*n60,.1,1.6)+.105*w2*np.clip(.8+.5*n18,.1,1.7)+.05*w3)
# what the passes show, itself
surf=up(gaussian_filter((((Z>900)&(X<420))|(Z>1500)|((X<-250)&(Z>480))).astype(np.float32),10),False); RES=RES*(1-surf)+np.clip(RES,-.14,.07)*surf
detail=.62*RES*S(hh,-5,-1.5)*(1-S(hh,.40,.62))
C*=np.exp(np.clip(wave+detail+.010*n18+.012*n6,-.55,.35))[...,None]
# troughs hold a little water and stain: cooler and darker
tr=np.clip(-(w1*.8+w2*.5)*amp-.25,0,1.2)*S(hh,-.5,.1); C=mix(C,C*col(.86,.90,.93),np.clip(tr*.75,0,1))

# ---- weed beds: dark clumps on the banks, where the pictures have them (the bed at No.12, the channels by Mahers Landing's side)
bedA=poly([(1856,515),(1868,484),(1900,446),(1944,414),(1990,386),(2024,370),(2032,384),(2006,412),(1968,446),(1926,488),(1888,524)]); darkw=gaussian_filter(((z['res']<-.24)&(f5<-.15)&(f5>-2.6)&(X>2900)&sea).astype(np.float32),1)
weed=np.clip(up(gaussian_filter(bedA.astype(np.float32),1.2),False)*1.0+up(darkw,False)*.75,0,1); clump=S(n6*.8+n3*.6+1.5*(weed-.5),.05,.75)*S(weed,.12,.45); C=mix(C,col(74,82,52)*(1+.10*n3)[...,None],np.clip(clump*.88,0,1))
# ---- the new dry sand: bare and pale, with marram on the hummocks
TU=up(b['tuss']*(b['dry']|b['regL']|b['regS']),False); grassy=S(n6*.75+n3*.7+2.3*(TU-.5),.0,.9)*S(TU,.05,.3); straw=mix(col(196,181,134)*np.ones((HH,W,1),np.float32),col(158,157,108),S(n18*.6+n3*.5,-.4,1.0)); C=mix(C,straw*(1+.07*n3)[...,None],np.clip(grassy*.78,0,1))
# ---- Ayr Creek's lagoon: brown water off the scrub, algae on the wet sand round it
LG=up(b['lagoon'].astype(np.float32),False); DG=up(np.minimum(b['dg'],200),False); rl=up(gaussian_filter(b['regL'].astype(np.float32),2),False); marg=S(-DG,-46,-6)*rl*(1-S(hh,1.35,1.75)); C=mix(C,col(158,149,108)*(1+.05*n6)[...,None],np.clip(marg*.8,0,1)); C=mix(C,col(66,58,38),S(LG,.35,.75))
np.save('C0.npy',C.astype(np.float32))
# ---- laid into the town's picture: over the inlet, never up on the town's own beach
own=(b['sealed']|b['dry']|b['lagoon']).astype(np.float32); PM=np.clip(up(gaussian_filter(np.maximum(b['U'],0)*np.maximum(own,b['U']),1.0),False)*1.25-.06,0,1); PM*=1-up(np.clip(b['keep'],0,1),False)
PM*=1-S(up(gaussian_filter((wd['wood']&(old>1.4)&~b['dry']).astype(np.float32),.8),False),.35,.7)
out=G.copy(); part=out[j0:j1,i0:i1].astype(np.float32); part=mix(part,np.clip(C,0,255),PM); 
# ---- the woodland and the mangroves that go in with the new trees (trees.py): the floor under Point Smythe's trees, and dark mud under the mangroves
nw=np.load('newwood.npz'); q=(X>1000)&(X<2000)&(Z>1100)&(Z<1900)&wd['wood']; g5=cv2.resize(G,(NX,NY),interpolation=cv2.INTER_AREA); FLOOR=np.median(g5[q],0).astype(np.float32); print('floor',FLOOR)
for k,c in (('bush',FLOOR),('man',FLOOR*.72+col(92,88,58)*.28)): M=up(gaussian_filter(nw[k].astype(np.float32),.8),False); part=mix(part,c*(1+.10*n6+.06*n3)[...,None],np.clip(S(n6*.45+n3*.4+2.4*(M-.5),-.35,.55)*S(M,.12,.4)*.94,0,1))
out[j0:j1,i0:i1]=np.clip(np.round(part),0,255).astype(np.uint8); np.save('ground_new.npy',out); np.save('PM.npy',PM.astype(np.float16))
def save(C,name,x0=-1900,x1=4005,z0=-560,z1=3441,w=1500):
    a=int((x0+1900)/mx); c=int((x1+1900)/mx); e=int((z0+560)/mz); g=int((z1+560)/mz); im=np.clip(C[e:g,a:c],0,255).astype(np.uint8); s=w/im.shape[1]; im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC); cv2.imwrite(name,im[:,:,::-1],[1,90]); print(name,im.shape)
save(part,'p_all.jpg'); save(part,'p_fan.jpg',200,1500,-200,900,1300); save(part,'p_west.jpg',-1700,700,150,1500,1500)
