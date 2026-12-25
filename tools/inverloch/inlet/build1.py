from comp import *
h=np.load('bank.npy').copy()
PIT=[(1212,392),(1262,392),(1302,403),(1342,430),(1368,478),(1338,520),(1300,575),(1270,612),(1212,645),(1172,642),(1138,600),(1098,574),(1108,545),(1150,503),(1182,520),(1230,508),(1224,450)]
p=poly(PIT); d=edt(p)*5; h=np.where(p,np.minimum(h,.8-4.2*S(d,0,22)),h)
new=lev(h)
# ---- dry sand nobody has surveyed: the spit off Point Smythe, the bar between Ayr Creek's lagoon and the sea, and the flat at Screw Creek
LAG=[(-1062,338),(-1010,348),(-1012,362),(-1062,396),(-1092,470),(-1098,512),(-1130,528),(-1180,575),(-1248,612),(-1290,668),(-1306,668),(-1312,640),(-1345,600),(-1342,560),(-1310,520),(-1270,486),(-1222,462),(-1190,436),(-1150,400),(-1115,360)]
lagoon=poly(LAG)
land0=old>1.9
dry=ad&~np.isnan(lo)
print('dry & old<.4:',(dry&(old<.4)).sum()*25/1e4,'ha')
lb,k=label(dry&(old<.4)); sz=np.bincount(lb.ravel()); 
for j in np.argsort(-sz[1:])[:12]+1: q=lb==j; print(j,sz[j]*25/1e4,'ha at',X[q].mean().round(),Z[q].mean().round(),'x',X[q].min().round(),X[q].max().round(),'z',Z[q].min().round(),Z[q].max().round())
np.savez_compressed('b1.npz',new=new,lagoon=lagoon,dry=dry)
