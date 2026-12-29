// SPDX-License-Identifier: CC-BY-SA-4.0
// Original procedural geometry; no reference imagery shipped. See accompanying source note.
const X=0,Z=0,A=0,C=1,S=0,world=(u,v)=>[u,v];
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
export function installArrival(THREE,collision){
 const fitted=new WeakMap();
 for(const [x,z]of [[-2093.1,356.7],[-2100,399.5],[-2097.2,399.2],[-2094.4,398.9]])collision.worldBox(x,z,0,.15,.15);for(const [x,z]of [[-2088.75,380],[-2086.75,389.75]])collision.worldBox(x,z,0,.2,.2);
 function install(model){
 if(fitted.has(model))return;
  let clippedNativeEdges=0,maximumClippedEdgeM=0;
  const positions=[],colors=[],cache=new Map(),floor=(u,v)=>{const p=world(u,v);return model.roadSurfaceAt?.(...p)??model.groundAt(...p);};
  const at=(u,h,v)=>{const[x,z]=world(u,v);return[x,h,z];};
  const on=(u,v,o=.012)=>at(u,floor(u,v)+o,v);
  const rgb=h=>{if(!cache.has(h))cache.set(h,new THREE.Color(h).toArray());return cache.get(h);};
  const tri=(a,b,c,h)=>{positions.push(...a,...b,...c);const q=rgb(h);colors.push(...q,...q,...q);};
  const quad=(a,b,c,d,h)=>{tri(a,b,c,h);tri(a,c,d,h);};
  // Bound interpolation error at edges and centroids, including native height-field cell transitions.
  const floorWorld=(x,z)=>model.roadSurfaceAt?.(x,z)??model.groundAt(x,z);
  function groundTri(a,b,c,h,offset,depth=0){
   const mid=(p,q)=>{const x=(p[0]+q[0])/2,z=(p[2]+q[2])/2;return[x,floorWorld(x,z)+offset,z];};
   const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a),x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3;
   const qa=a.map(Math.fround),qb=b.map(Math.fround),qc=c.map(Math.fround),qx=(qa[0]+qb[0]+qc[0])/3,qz=(qa[2]+qb[2]+qc[2])/3;
   const error=Math.max(Math.abs((qa[1]+qb[1]+qc[1])/3-floorWorld(qx,qz)-offset),Math.abs(ab[1]-(a[1]+b[1])/2),Math.abs(bc[1]-(b[1]+c[1])/2),Math.abs(ca[1]-(c[1]+a[1])/2),Math.abs((a[1]+b[1]+c[1])/3-floorWorld(x,z)-offset));
   // (a triangle shorter than 45 cm is small enough. It used to halve down to a millimetre along every kerb, where the ground steps up to the road: 200,000 triangles
   // and 3 seconds in a slow test browser for these two paths, 22 December 2026)
   const longest=Math.max(Math.hypot(a[0]-b[0],a[2]-b[2]),Math.hypot(b[0]-c[0],b[2]-c[2]),Math.hypot(c[0]-a[0],c[2]-a[2]));
   if((longest>1.2||error>.001&&longest>.45)&&depth<13){groundTri(a,ab,ca,h,offset,depth+1);groundTri(ab,b,bc,h,offset,depth+1);groundTri(ca,bc,c,h,offset,depth+1);groundTri(ab,bc,ca,h,offset,depth+1);}else if(error>.3){clippedNativeEdges++;maximumClippedEdgeM=Math.max(maximumClippedEdgeM,Math.hypot(a[0]-b[0],a[2]-b[2]),Math.hypot(b[0]-c[0],b[2]-c[2]),Math.hypot(c[0]-a[0],c[2]-a[2]));}else if(Math.abs((qb[0]-qa[0])*(qc[2]-qa[2])-(qb[2]-qa[2])*(qc[0]-qa[0]))>1e-10)tri(a,b,c,h);
  }
  const groundQuad=(a,b,c,d,h,o)=>{groundTri(a,b,c,h,o);groundTri(a,c,d,h,o);};
  const rect=(u0,v0,u1,v1,h,o=.012)=>{const nx=Math.ceil((u1-u0)/.65),nz=Math.ceil((v1-v0)/.65);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=u0+(u1-u0)*i/nx,b=u0+(u1-u0)*(i+1)/nx,c=v0+(v1-v0)*j/nz,d=v0+(v1-v0)*(j+1)/nz;groundQuad(on(a,c,o),on(a,d,o),on(b,d,o),on(b,c,o),h,o);}};
  const paint=(a,b,width=.05,h=0xe2e2d7)=>{const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),nx=-dz/length*width/2,nz=dx/length*width/2,n=Math.max(1,Math.ceil(length/.45));for(let i=0;i<n;i++){const u=a[0]+dx*i/n,v=a[1]+dz*i/n,x=a[0]+dx*(i+1)/n,z=a[1]+dz*(i+1)/n;groundQuad(on(u+nx,v+nz,.023),on(x+nx,z+nz,.023),on(x-nx,z-nz,.023),on(u-nx,v-nz,.023),h,.023);}};
  function pole(u,v,height,r=.04,h=0x9b9f99){const base=floor(u,v)-.025;for(let k=0;k<8;k++){const a=k*Math.PI/4,b=(k+1)*Math.PI/4;quad(at(u+Math.cos(a)*r,base,v+Math.sin(a)*r),at(u+Math.cos(a)*r,base+height,v+Math.sin(a)*r),at(u+Math.cos(b)*r,base+height,v+Math.sin(b)*r),at(u+Math.cos(b)*r,base,v+Math.sin(b)*r),h);}}
  const wire=(a,b,y,h=0x48554d,w=.012)=>{const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),nx=-dz/len*w/2,nz=dx/len*w/2;quad(at(a[0]+nx,y,a[1]+nz),at(b[0]+nx,y,b[1]+nz),at(b[0]-nx,y,b[1]-nz),at(a[0]-nx,y,a[1]-nz),h);};
  function fence(a,b,height,spacing=2.5){const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/spacing);for(let i=0;i<=n;i++)pole(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,height,.035,0x49524b);const len=Math.hypot(a[0]-b[0],a[1]-b[1]),num=Math.ceil(len/.28);for(let i=0;i<=num;i++){const u=a[0]+(b[0]-a[0])*i/num,v=a[1]+(b[1]-a[1])*i/num,base=floor(u,v);const dx=(b[0]-a[0])/len*.006,dz=(b[1]-a[1])/len*.006;quad(at(u-dx,base,v-dz),at(u-dx,base+height,v-dz),at(u+dx,base+height,v+dz),at(u+dx,base,v+dz),0x536151);}for(let y=.28;y<height;y+=.28){const n=Math.ceil(len/.65);for(let i=0;i<n;i++){const u=a[0]+(b[0]-a[0])*i/n,v=a[1]+(b[1]-a[1])*i/n,x=a[0]+(b[0]-a[0])*(i+1)/n,z=a[1]+(b[1]-a[1])*(i+1)/n;quad(at(u,floor(u,v)+y-.006,v),at(x,floor(x,z)+y-.006,z),at(x,floor(x,z)+y+.006,z),at(u,floor(u,v)+y+.006,v),0x536151);}}}

  function box(u,v,w,d,h,color,base=0){const y=floor(u,v)+base;const p=[at(u-w/2,y,v-d/2),at(u+w/2,y,v-d/2),at(u+w/2,y,v+d/2),at(u-w/2,y,v+d/2)];const t=p.map(q=>[q[0],q[1]+h,q[2]]);quad(...t,color);for(let i=0;i<4;i++)quad(p[i],p[(i+1)%4],t[(i+1)%4],t[i],color);}
  function polygon(points,h,o=.012){const contour=points.map(p=>new THREE.Vector2(...p));for(const ids of THREE.ShapeUtils.triangulateShape(contour,[]))groundTri(...ids.map(i=>on(...points[i],o)),h,o);}
  function ribbon(points,width,h,o=.012){const ns=points.slice(1).map((b,k)=>{const a=points[k],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);return[-dz/l,dx/l];});const sides=points.map((p,k)=>{const a=ns[Math.max(0,k-1)],b=ns[Math.min(k,ns.length-1)],dx=a[0]+b[0],dz=a[1]+b[1],s=width/2/(dx*b[0]+dz*b[1]);return[[p[0]+dx*s,p[1]+dz*s],[p[0]-dx*s,p[1]-dz*s]];});for(let k=1;k<points.length;k++)groundQuad(on(...sides[k-1][0],o),on(...sides[k][0],o),on(...sides[k][1],o),on(...sides[k-1][1],o),h,o);}
  function tree(u,v,height){pole(u,v,height*.65,.10,0xaba998);const geo=new THREE.IcosahedronGeometry(1,1),p=geo.getAttribute('position');for(const [dx,dy,dz,rad,col]of [[0,.78,0,.26,0x65785b],[.18,.62,.06,.20,0x77886a],[-.12,.57,-.06,.18,0x596f51]])for(let i=0;i<p.count;i+=3){const q=[];for(let k=0;k<3;k++)q.push(at(u+height*(dx+p.getX(i+k)*rad),floor(u,v)+height*(dy+p.getY(i+k)*rad),v+height*(dz+p.getZ(i+k)*rad)));tri(...q,col);}geo.dispose();}
  // (the colour of the town's own paths: it was pinker, and changed at the join past Mariner Place, where the state's aerial photo has the one grey all along)
  // Retain the native 1.8 m path corridor and its existing branches, heights and collision.
  ribbon([[-2089.9, 347.1], [-2092.2, 363.9], [-2095.9, 384.2], [-2101.3, 398.8], [-2110.6, 406.1]],1.8,0xbdbbb4,0.012);
  ribbon([[-2095.9, 384.2], [-2083.1, 385.8], [-2075.1, 386.2], [-2072.6, 383.2], [-2070.9, 378.3], [-2067.9, 376.5], [-2057.4, 378.1]],1.8,0xbdbbb4,0.018);

 for(const ps of [[[-2089.9, 347.1], [-2092.2, 363.9], [-2095.9, 384.2], [-2101.3, 398.8], [-2110.6, 406.1]], [[-2095.9, 384.2], [-2083.1, 385.8], [-2075.1, 386.2], [-2072.6, 383.2], [-2070.9, 378.3], [-2067.9, 376.5], [-2057.4, 378.1]]])for(let k=1;k<ps.length;k++){const a=ps[k-1],b=ps[k],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),nx=-dz/len*.87,nz=dx/len*.87;for(let t=2;t<len;t+=2){const x=a[0]+dx*t/len,z=a[1]+dz*t/len;paint([x+nx,z+nz],[x-nx,z-nz],.018,0x9b9992);}}
 for(const [x,z]of [[-2093.1,356.7],[-2100,399.5],[-2097.2,399.2],[-2094.4,398.9]])pole(x,z,.9,.075,0x7c7b68);
 tree(-2088.75,380,5.4);tree(-2086.75,389.75,5.0);
  model.addParts([{positions:new Float32Array(positions),colors:new Float32Array(colors),roughness:.95,doubleSide:true,matrix:I}]);
  fitted.set(model,{triangles:positions.length/9,clippedNativeEdges,maximumClippedEdgeM,scope:"Existing public 1.8m path approach and reserve-side branches, photographed side posts, two small broadleaf trees in public reserve. Playground, private hedges/frontages and native path/collision retained.",estimates:"September 2020 ground views; mapped route and May 2025 aerial corroboration. Post locations \u00b12m, tree species/crowns and 5\u20135.4m heights estimated. No 2024 equipment reconstruction."});
 }
 const route=[[-2110.6, 406.1], [-2103, 400.1], [-2101.3, 398.8], [-2095.9, 384.2], [-2092.2, 363.9], [-2089.9, 347.1]];
 return {install,profile:m=>fitted.get(m),route,jumps:[{name:"Outrigger Reserve \u00b7 public approach",target:route[2],walk:{x:route[0][0],z:route[0][1],yaw:Math.atan2(route[0][0]-route[1][0],route[0][1]-route[1][1]),pitch:-.03}}]};
}
