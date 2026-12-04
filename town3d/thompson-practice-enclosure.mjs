// SPDX-License-Identifier: CC-BY-SA-4.0
const X=786.24,Z=-1213.2,A=-0.27;
// Original procedural geometry; reference photographs are not shipped.
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const C=Math.cos(A),S=Math.sin(A),world=(u,v)=>[X+C*u-S*v,Z+S*u+C*v];
export function installReserve(THREE,collision){
 const fitted=new WeakMap();
 const collider=(a,b,t=.08)=>{const q=world((a[0]+b[0])/2,(a[1]+b[1])/2),p=world(...a),r=world(...b);collision.worldBox(...q,-Math.atan2(r[1]-p[1],r[0]-p[0]),Math.hypot(r[0]-p[0],r[1]-p[1]),t);};
 const corners=[[-9.9,-19],[9.9,-19],[9.9,19],[-9.9,19]];for(let i=0;i<4;i++)collider(corners[i],corners[(i+1)%4]);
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
  const wire=(a,b,y,h=0x48554d,w=.012)=>{const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),nx=-dz/len*w/2,nz=dx/len*w/2;quad(at(a[0]+nx,y,a[1]+nz),at(b[0]+nx,y,b[1]+nz),at(b[0]-nx,y,b[1]-nz),at(a[0]-nx,y,a[1]-nz),h);};
  function fence(a,b,height,spacing=2.5){const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/spacing);for(let i=0;i<=n;i++)pole(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,height,.035,0x49524b);const len=Math.hypot(a[0]-b[0],a[1]-b[1]),num=Math.ceil(len/.28);for(let i=0;i<=num;i++){const u=a[0]+(b[0]-a[0])*i/num,v=a[1]+(b[1]-a[1])*i/num,base=floor(u,v);const dx=(b[0]-a[0])/len*.006,dz=(b[1]-a[1])/len*.006;quad(at(u-dx,base,v-dz),at(u-dx,base+height,v-dz),at(u+dx,base+height,v+dz),at(u+dx,base,v+dz),0x536151);}for(let y=.28;y<height;y+=.28){const n=Math.ceil(len/.65);for(let i=0;i<n;i++){const u=a[0]+(b[0]-a[0])*i/n,v=a[1]+(b[1]-a[1])*i/n,x=a[0]+(b[0]-a[0])*(i+1)/n,z=a[1]+(b[1]-a[1])*(i+1)/n;quad(at(u,floor(u,v)+y-.006,v),at(x,floor(x,z)+y-.006,z),at(x,floor(x,z)+y+.006,z),at(u,floor(u,v)+y+.006,v),0x536151);}}}
  rect(-9.9,-19,9.9,19,0x406e39);
 for(let i=0;i<5;i++){const u=(i-2)*3.8;rect(u-1.3,-17,u+1.3,17,0x518443,.017);for(const v of [-14,-12.78,7.34,8.56])paint([u-1.22,v],[u+1.22,v],.045,0xbdc7ae);}
 const corners=[[-9.9,-19],[9.9,-19],[9.9,19],[-9.9,19]];for(let i=0;i<4;i++)fence(corners[i],corners[(i+1)%4],4);
 // Closed illustrative exterior state. Gate position and community lane access are unresolved.
 const roofLine=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),nx=-dz/len*.006,nz=dx/len*.006,n=Math.ceil(len/.65);for(let i=0;i<n;i++){const u=a[0]+dx*i/n,v=a[1]+dz*i/n,x=a[0]+dx*(i+1)/n,z=a[1]+dz*(i+1)/n;quad(at(u+nx,floor(u,v)+4,v+nz),at(x+nx,floor(x,z)+4,z+nz),at(x-nx,floor(x,z)+4,z-nz),at(u-nx,floor(u,v)+4,v-nz),0x48554d);}};
 for(let u=-9.9;u<=9.9;u+=.28)roofLine([u,-19],[u,19]);
 for(let v=-19;v<=19;v+=.28)roofLine([-9.9,v],[9.9,v]);
 for(let i=1;i<5;i++){const u=-9.5+i*3.8;for(let v=-17;v<=9;v+=5.2)pole(u,v,4,.025,0x48594a);fence([u,-17],[u,9],3.8,5.2);}

  model.addParts([{positions:new Float32Array(positions),colors:new Float32Array(colors),roughness:.95,doubleSide:true,matrix:I}]);
  fitted.set(model,{triangles:positions.length/9,scope:"Five-lane cricket-practice exterior and retained public approach; pavilion construction and oval layout untouched",estimates:"2025 placement \u00b15m; fence height 4m and closed exterior state estimated. Community gate position/internal public access unresolved"});
 }
 const route=[[-25, -40], [-20, -27], [18.5, -27], [18.5, 15]].map(p=>world(...p));
 return{install,profile:m=>fitted.get(m),route,jumps:[{name:"Thompson Reserve \u00b7 practice enclosure exterior",target:world(0,0),walk:{x:route[0][0],z:route[0][1],yaw:Math.atan2(route[0][0]-route[1][0],route[0][1]-route[1][1]),pitch:-.03}}]};
}
