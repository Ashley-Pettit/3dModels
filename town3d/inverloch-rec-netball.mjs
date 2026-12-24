// SPDX-License-Identifier: CC-BY-SA-4.0
const X=-182.62,Z=-481.56,A=0.177;
// Original procedural geometry; reference photographs are not shipped.
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const C=Math.cos(A),S=Math.sin(A),world=(u,v)=>[X+C*u-S*v,Z+S*u+C*v];
// The middles of the two courts, across: 18.95 m apart, so 3.7 m between them, as they are in Rod's photos (Ash, 25 December 2026). They were 2.55 m apart.
// The fences, the raised seats and the pavilion are inverloch-netball.mjs.
export const COURTS=[-8.9,10.05];
export function installReserve(THREE,collision){
 const fitted=new WeakMap();
 const collider=(a,b,t=.08)=>{const q=world((a[0]+b[0])/2,(a[1]+b[1])/2),p=world(...a),r=world(...b);collision.worldBox(...q,-Math.atan2(r[1]-p[1],r[0]-p[0]),Math.hypot(r[0]-p[0],r[1]-p[1]),t);};
 for(const u of COURTS)for(const v of [-15.25,15.25])collision.worldBox(...world(u,v),-A,.12,.12);
 function install(model){
  if(fitted.has(model))return;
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
   const error=Math.max(Math.abs(ab[1]-(a[1]+b[1])/2),Math.abs(bc[1]-(b[1]+c[1])/2),Math.abs(ca[1]-(c[1]+a[1])/2),Math.abs((a[1]+b[1]+c[1])/3-floorWorld(x,z)-offset));
   if(error>.001&&depth<7){groundTri(a,ab,ca,h,offset,depth+1);groundTri(ab,b,bc,h,offset,depth+1);groundTri(ca,bc,c,h,offset,depth+1);groundTri(ab,bc,ca,h,offset,depth+1);}else tri(a,b,c,h);
  }
  const groundQuad=(a,b,c,d,h,o)=>{groundTri(a,b,c,h,o);groundTri(a,c,d,h,o);};
  const rect=(u0,v0,u1,v1,h,o=.012)=>{const nx=Math.ceil((u1-u0)/.65),nz=Math.ceil((v1-v0)/.65);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=u0+(u1-u0)*i/nx,b=u0+(u1-u0)*(i+1)/nx,c=v0+(v1-v0)*j/nz,d=v0+(v1-v0)*(j+1)/nz;groundQuad(on(a,c,o),on(a,d,o),on(b,d,o),on(b,c,o),h,o);}};
  const paint=(a,b,width=.05,h=0xe2e2d7)=>{const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),nx=-dz/length*width/2,nz=dx/length*width/2,n=Math.max(1,Math.ceil(length/.45));for(let i=0;i<n;i++){const u=a[0]+dx*i/n,v=a[1]+dz*i/n,x=a[0]+dx*(i+1)/n,z=a[1]+dz*(i+1)/n;groundQuad(on(u+nx,v+nz,.023),on(x+nx,z+nz,.023),on(x-nx,z-nz,.023),on(u-nx,v-nz,.023),h,.023);}};
  function pole(u,v,height,r=.04,h=0x9b9f99){const base=floor(u,v)-.025;for(let k=0;k<8;k++){const a=k*Math.PI/4,b=(k+1)*Math.PI/4;quad(at(u+Math.cos(a)*r,base,v+Math.sin(a)*r),at(u+Math.cos(a)*r,base+height,v+Math.sin(a)*r),at(u+Math.cos(b)*r,base+height,v+Math.sin(b)*r),at(u+Math.cos(b)*r,base,v+Math.sin(b)*r),h);}}
  const wire=(a,b,y,h=0x35393b,w=.012)=>{const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),nx=-dz/len*w/2,nz=dx/len*w/2;quad(at(a[0]+nx,y,a[1]+nz),at(b[0]+nx,y,b[1]+nz),at(b[0]-nx,y,b[1]-nz),at(a[0]-nx,y,a[1]-nz),h);};
  function fence(a,b,height,spacing=2.5){const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/spacing);for(let i=0;i<=n;i++)pole(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,height,.035,0x2f3234);const len=Math.hypot(a[0]-b[0],a[1]-b[1]),num=Math.ceil(len/.28);for(let i=0;i<=num;i++){const u=a[0]+(b[0]-a[0])*i/num,v=a[1]+(b[1]-a[1])*i/num,base=floor(u,v);const dx=(b[0]-a[0])/len*.006,dz=(b[1]-a[1])/len*.006;quad(at(u-dx,base,v-dz),at(u-dx,base+height,v-dz),at(u+dx,base+height,v+dz),at(u+dx,base,v+dz),0x35393b);}for(let y=.28;y<height;y+=.28){const n=Math.ceil(len/.65);for(let i=0;i<n;i++){const u=a[0]+(b[0]-a[0])*i/n,v=a[1]+(b[1]-a[1])*i/n,x=a[0]+(b[0]-a[0])*(i+1)/n,z=a[1]+(b[1]-a[1])*(i+1)/n;quad(at(u,floor(u,v)+y-.006,v),at(x,floor(x,z)+y-.006,z),at(x,floor(x,z)+y+.006,z),at(u,floor(u,v)+y+.006,v),0x35393b);}}}
  rect(-19.25,-18.65,20.05,18.65,0x5f9cc4);  // (5 cm under the concrete round it, which lies 2 cm higher; the blues, where it stops and the fence are from Rod's photos: Ash, 23 December 2026, "And netball courts")
 for(const u of COURTS){
  rect(u-7.625,-15.25,u+7.625,15.25,0x3f7bab,.017);
  for(const [a,b]of [[[u-7.625,-15.25],[u+7.625,-15.25]],[[u-7.625,15.25],[u+7.625,15.25]],[[u-7.625,-15.25],[u-7.625,15.25]],[[u+7.625,-15.25],[u+7.625,15.25]],[[u-7.625,-30.5/6],[u+7.625,-30.5/6]],[[u-7.625,30.5/6],[u+7.625,30.5/6]]])paint(a,b);
  for(let i=0;i<32;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16;paint([u+.45*Math.cos(a),.45*Math.sin(a)],[u+.45*Math.cos(b),.45*Math.sin(b)]);}
  for(const end of [-1,1]){
   const v=end*15.25;for(let i=0;i<48;i++){const a=i*Math.PI/48,b=(i+1)*Math.PI/48;paint([u+4.9*Math.cos(a),v-end*4.9*Math.sin(a)],[u+4.9*Math.cos(b),v-end*4.9*Math.sin(b)]);}
   pole(u,v,3.075,.045,0xa8ada7);const y=floor(u,v)+3.05,cy=v-end*.19;
   for(let i=0;i<24;i++){const a=i*Math.PI/12,b=(i+1)*Math.PI/12;wire([u+.19*Math.cos(a),cy+.19*Math.sin(a)],[u+.19*Math.cos(b),cy+.19*Math.sin(b)],y,0xe1e2d9,.025);}
  }
 }

  model.addParts([{positions:new Float32Array(positions),colors:new Float32Array(colors),roughness:.95,doubleSide:true,matrix:I}]);
  fitted.set(model,{triangles:positions.length/9,scope:"Two netball surfaces, four goals and Reilly-side fence only; native oval/buildings/trees/cars retained",estimates:"2022 placement \u00b15m; surface colours, fence height and small details estimated; pavilion/gates/seating not reconstructed"});
 }
 const route=[[27, -29], [13, -27], [-6, -27], [-18, -27]].map(p=>world(...p));
 return{install,profile:m=>fitted.get(m),route,jumps:[{name:"Recreation Reserve \u00b7 netball courts",target:world(0,0),walk:{x:route[0][0],z:route[0][1],yaw:Math.atan2(route[0][0]-route[1][0],route[0][1]-route[1][1]),pitch:-.03}}]};
}
