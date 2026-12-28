import json,urllib.request,sys
# Sentinel-2 L2A over Andersons Inlet, last 14 months, little cloud
bbox=[145.70,-38.675,145.80,-38.62]
body={"collections":["sentinel-2-l2a"],"bbox":bbox,"datetime":"2025-10-01T00:00:00Z/2026-12-26T23:59:59Z","query":{"eo:cloud_cover":{"lt":60}},"limit":200,"sortby":[{"field":"properties.datetime","direction":"desc"}]}
r=urllib.request.Request("https://earth-search.aws.element84.com/v1/search",data=json.dumps(body).encode(),headers={"Content-Type":"application/json"})
d=json.load(urllib.request.urlopen(r,timeout=60))
print(len(d['features']))
out=[]
for f in d['features']:
    p=f['properties']; out.append((p['datetime'],p.get('eo:cloud_cover'),f['id'],p.get('grid:code'),p.get('s2:nodata_pixel_percentage')))
json.dump(d,open('s2.json','w'))
for o in out: print(o[0][:16],round(o[1],1),o[2],o[3],round(o[4] or 0,1))
