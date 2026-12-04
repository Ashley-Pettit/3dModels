// SPDX-License-Identifier: CC-BY-SA-4.0
// Original procedural geometry; no reference imagery shipped. See accompanying source note.
const X=0,Z=0,A=0,C=1,S=0,world=(u,v)=>[u,v];
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
export function installArrival(THREE,collision){
 const fitted=new WeakMap();
 for(let i=0;i<12;i++)collision.worldBox(-2421+i*2.1,1028.8+i*.27,0,.18,.18);for(const [x,z]of [[-2422.4,1029.15],[-2421.6,1029.25]])collision.worldBox(x,z,0,.58,.66);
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
   if((error>.001||Math.max(Math.hypot(a[0]-b[0],a[2]-b[2]),Math.hypot(b[0]-c[0],b[2]-c[2]),Math.hypot(c[0]-a[0],c[2]-a[2]))>1.2)&&depth<13){groundTri(a,ab,ca,h,offset,depth+1);groundTri(ab,b,bc,h,offset,depth+1);groundTri(ca,bc,c,h,offset,depth+1);groundTri(ab,bc,ca,h,offset,depth+1);}else if(error>.001){clippedNativeEdges++;maximumClippedEdgeM=Math.max(maximumClippedEdgeM,Math.hypot(a[0]-b[0],a[2]-b[2]),Math.hypot(b[0]-c[0],b[2]-c[2]),Math.hypot(c[0]-a[0],c[2]-a[2]));}else if(Math.abs((qb[0]-qa[0])*(qc[2]-qa[2])-(qb[2]-qa[2])*(qc[0]-qa[0]))>1e-10)tri(a,b,c,h);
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
  polygon([[-2457.589785600333, 1014.0848492003215], [-2456.423020800309, 1029.1931060501952], [-2441.95165439824, 1028.54925674977], [-2425.5559967990494, 1026.9840368996202], [-2408.167718399395, 1031.3133683997323], [-2403.126249599255, 1031.2578641498726], [-2395.7686655980333, 1030.4586029499974], [-2393.3741855991293, 1015.2948418502639], [-2392.9039967998215, 1010.1773499996176], [-2447.0801951981603, 1001.9849227001092]],0x555957);
  // Photographed landward bay row only. Dimensions and spacing are estimates, not a survey.
 for(let i=0;i<=10;i++){const x=-2448+i*2.6,z=1028.8-(x+2448)*.09;paint([x,z],[x-.45,z-5.2],.075,0xd6d7cf);}
 paint([-2448.45,1023.6],[-2422.45,1021.26],.075,0xd6d7cf);
 for(let i=0;i<12;i++){const x=-2421+i*2.1,z=1028.8+i*.27;pole(x,z,.95,.09,0x8b8d7f);}
 for(const [x,z,lid]of [[-2422.4,1029.15,0x9d3937],[-2421.6,1029.25,0xd5b74a]]){
  box(x,z,.58,.66,.91,0x285c45);box(x,z,.65,.73,.085,lid,.91);box(x-.23,z-.28,.10,.12,.19,0x292b28,.0);box(x+.23,z-.28,.10,.12,.19,0x292b28,.0);
 }
  model.addParts([{positions:new Float32Array(positions),colors:new Float32Array(colors),roughness:.95,doubleSide:true,matrix:I}]);
  fitted.set(model,{triangles:positions.length/9,clippedNativeEdges,maximumClippedEdgeM,scope:"Mapped landward public carpark, photographed south bay row, bollards and two bins. Clubhouse, shore walls, beach access, water, trees and native cars retained.",estimates:"2019 ground details; May 2025 aerial corroborates landward layout only. Bay spacing, furniture positions \u00b12m and sizes estimated. Current furniture not field verified."});
 }
 const route=[[-2450, 1014], [-2438, 1013.5], [-2426, 1014.5], [-2414, 1016], [-2403, 1017.5]];
 return {install,profile:m=>fitted.get(m),route,jumps:[{name:"Surf club \u00b7 landward arrival",target:route[2],walk:{x:route[0][0],z:route[0][1],yaw:Math.atan2(route[0][0]-route[1][0],route[0][1]-route[1][1]),pitch:-.03}}]};
}
