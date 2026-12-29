import json,base64,numpy as np,sys
SRC,DST=sys.argv[1:3]; raw=open(SRC,encoding='utf8').read(); d=json.loads(raw); T=np.load('trees_new.npy').astype('<i2'); s=base64.b64encode(T.tobytes()).decode()
assert raw.count(d['trees'])==1; out=raw.replace(d['trees'],s); a='"trees":%d'%d['counts']['trees']; assert out.count(a)==1,out.count(a); out=out.replace(a,'"trees":%d'%len(T)); e=json.loads(out); assert e['counts']['trees']==len(T) and all(e[k]==d[k] for k in d if k not in('trees','counts')); open(DST,'w',encoding='utf8').write(out); print(len(raw),'->',len(out),len(T))
