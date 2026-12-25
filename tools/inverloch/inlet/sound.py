import re,numpy as np
from pyproj import Transformer
s=open('gp/ent.html',encoding='utf8').read(); pages=s.split('<page ')[1:]; out=[]
tr=Transformer.from_crs('EPSG:7855','EPSG:7844',always_xy=True)
for p in pages:
    L=[(float(a),float(b),float(c),float(d),t) for a,b,c,d,t in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>',p)]
    E=[((q[0]+q[2])/2,float(q[4])) for q in L if re.fullmatch(r'39\d{4}|38\d{4}',q[4]) and q[1]<20]; N=[((q[1]+q[3])/2,float(q[4])) for q in L if re.fullmatch(r'57\d{5}',q[4]) and q[0]<40]
    fe=np.polyfit(*zip(*E),1); fn=np.polyfit(*zip(*N),1); print('scale',fe[0],fn[0])
    big=[q for q in L if re.fullmatch(r'-?\d',q[4]) and 8.5<q[3]-q[1]<9.6]; small=[q for q in L if re.fullmatch(r'\d',q[4]) and 5.4<q[3]-q[1]<6.4]; grid={}
    for q in small: grid.setdefault((round(q[0]),round(q[1])),[]).append(q)
    n=0
    for q in big:
        best=None
        for dx in (-1,0,1):
            for dy in (-1,0,1):
                for r in grid.get((round(q[2])+dx,round(q[1]+3.69)+dy),[]):
                    if abs(r[0]-q[2])<.6 and abs(r[1]-q[1]-3.69)<.6: best=r
        if not best: continue
        neg=q[4].startswith('-'); v=abs(int(q[4]))+int(best[4])/10; v=-v if neg else v; cx=(q[0]+best[2])/2; cy=(q[1]+best[3])/2; out.append((np.polyval(fe,cx),np.polyval(fn,cy),v)); n+=1
    print(len(big),len(small),n)
o=np.array(out); lon,lat=tr.transform(o[:,0],o[:,1]); x=(np.array(lon)-145.73)*87072; z=-(np.array(lat)+38.637)*111008.5; np.save('sound.npy',np.stack([x,z,o[:,2]],1)); print(len(o),o[:,2].min(),o[:,2].max(),x.min(),x.max(),z.min(),z.max())
