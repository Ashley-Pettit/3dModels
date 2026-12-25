import json,os,sys,numpy as np,rasterio
from rasterio.warp import reproject,Resampling
from rasterio.windows import from_bounds
from rasterio.transform import from_origin,Affine
from pyproj import Transformer
from concurrent.futures import ThreadPoolExecutor
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif',CURL_CA_BUNDLE='/root/.ccr/ca-bundle.crt',GDAL_HTTP_MAX_RETRY='4',GDAL_HTTP_RETRY_DELAY='1',GDAL_HTTP_MULTIRANGE='YES')
W,S,E,N=145.684,-38.668,145.776,-38.606; NX,NY=1600,1380   # the town's own box, 5 m a dot
dst=Affine((E-W)/NX,0,W,0,-(N-S)/NY,N)
d=json.load(open('s2.json')); bands=dict(blue='b',green='g',red='r',nir='n',swir16='s',scl='c')
def one(f):
    with rasterio.Env(CURL_CA_BUNDLE='/root/.ccr/ca-bundle.crt',GDAL_CURL_CA_BUNDLE='/root/.ccr/ca-bundle.crt',GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'): return one_(f)
def one_(f):
    out=f"s2/{f['id']}.npz"
    if os.path.exists(out): return f['id'],'had'
    A={}
    off={}
    for k,s in bands.items():
        a=f['assets'][k]; 
        with rasterio.open(a['href']) as r:
            t=Transformer.from_crs('EPSG:4326',r.crs,always_xy=True); xs,ys=t.transform([W,E,W,E],[S,S,N,N]); pad=300
            w=from_bounds(min(xs)-pad,min(ys)-pad,max(xs)+pad,max(ys)+pad,r.transform).round_offsets().round_lengths(); q=r.read(1,window=w,boundless=True,fill_value=0); o=np.zeros((NY,NX),np.float32)
            reproject(q.astype(np.float32),o,src_transform=r.window_transform(w),src_crs=r.crs,dst_transform=dst,dst_crs='EPSG:4326',resampling=Resampling.nearest if k=='scl' else Resampling.cubic)
            A[s]=o.astype(np.uint8) if k=='scl' else np.clip(o,0,65535).astype(np.uint16)
        rb=a.get('raster:bands',[{}])[0]; off[s]=(rb.get('scale',1),rb.get('offset',0))
    np.savez_compressed(out,**A,meta=json.dumps(dict(id=f['id'],t=f['properties']['datetime'],cloud=f['properties']['eo:cloud_cover'],off=off,boa=f['properties'].get('earthsearch:boa_offset_applied'))))
    return f['id'],'got'
F=[f for f in d['features'] if f['properties']['eo:cloud_cover']<46]
with ThreadPoolExecutor(4) as ex:
    for r in ex.map(one,F): print(*r,flush=True)
