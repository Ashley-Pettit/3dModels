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
  // Each piece is as big as the ground lets it be (Ash, 29 December 2026: "Try 3 and 7", 3 being "Thin out two over-detailed patches"): the courts are level, and were cut
  // every 65 cm all the same. A side is halved where the ground's more than 1 mm off it anywhere along (looked at every 50 cm, down to 40 cm long). Whether a side is
  // halved depends on that side alone, so the pieces either side of it always agree, and there are no gaps.
  const floorWorld=(x,z)=>model.roadSurfaceAt?.(x,z)??model.groundAt(x,z);
  const heights=new Map(),height=(x,z)=>{const k=Math.round(x*1e4)+','+Math.round(z*1e4);let y=heights.get(k);if(y===undefined)heights.set(k,y=floorWorld(x,z));return y;};
  const bends=(p,q,offset)=>{const long=Math.hypot(q[0]-p[0],q[2]-p[2]);if(long<.4)return false;const n=Math.max(2,Math.ceil(long/.5));for(let i=1;i<n;i++){const t=i/n;if(Math.abs(p[1]+(q[1]-p[1])*t-offset-height(p[0]+(q[0]-p[0])*t,p[2]+(q[2]-p[2])*t))>.001)return true;}return false;};
  function groundTri(a,b,c,h,offset,depth=0){
   const mid=(p,q)=>{const x=(p[0]+q[0])/2,z=(p[2]+q[2])/2;return[x,height(x,z)+offset,z];},go=(...t)=>groundTri(...t,h,offset,depth+1);
   const P=[a,b,c],cut=[bends(a,b,offset),bends(b,c,offset),bends(c,a,offset)],many=cut.filter(Boolean).length;
   if(!many||depth>12){
    // (its sides fit: does its middle? If not, its longest side can't be halved without the piece next to it, so it's cut from a point inside)
    const long=Math.max(Math.hypot(b[0]-a[0],b[2]-a[2]),Math.hypot(c[0]-b[0],c[2]-b[2]),Math.hypot(a[0]-c[0],a[2]-c[2])),n=Math.min(40,Math.ceil(long/.5));
    if(depth<=12&&long>.8)for(let i=1;i<n;i++)for(let j=1;i+j<n;j++){const u=i/n,v=j/n,w=1-u-v,x=a[0]*w+b[0]*u+c[0]*v,z=a[2]*w+b[2]*u+c[2]*v,y=height(x,z)+offset;
     if(Math.abs(a[1]*w+b[1]*u+c[1]*v-y)>.001){const m=[(a[0]+b[0]+c[0])/3,0,(a[2]+b[2]+c[2])/3];m[1]=height(m[0],m[2])+offset;go(a,b,m);go(b,c,m);go(c,a,m);return;}}
    tri(a,b,c,h);return;}
   if(many===3){const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);go(a,ab,ca);go(ab,b,bc);go(ca,bc,c);go(ab,bc,ca);return;}
   // one side to halve, or two: turned round so the side that's left alone, or the one that isn't, is where it's wanted
   const k=many===1?cut.indexOf(true):(cut.indexOf(false)+1)%3,[p,q,r]=[P[k],P[(k+1)%3],P[(k+2)%3]],pq=mid(p,q);
   if(many===1){go(p,pq,r);go(pq,q,r);return;}
   const qr=mid(q,r);go(pq,q,qr);go(p,pq,qr);go(p,qr,r);
  }
  const groundQuad=(a,b,c,d,h,o)=>{groundTri(a,b,c,h,o);groundTri(a,c,d,h,o);};
  const rect=(u0,v0,u1,v1,h,o=.012)=>groundQuad(on(u0,v0,o),on(u0,v1,o),on(u1,v1,o),on(u1,v0,o),h,o);
  const paint=(a,b,width=.05,h=0xe2e2d7)=>{const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),nx=-dz/length*width/2,nz=dx/length*width/2;groundQuad(on(a[0]+nx,a[1]+nz,.023),on(b[0]+nx,b[1]+nz,.023),on(b[0]-nx,b[1]-nz,.023),on(a[0]-nx,a[1]-nz,.023),h,.023);};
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
  fitted.set(model,{triangles:positions.length/9,scope:"Two netball surfaces and four goals; native oval/buildings/trees/cars retained",estimates:"2022 placement \u00b15m; surface colours and small details estimated; the fences, gates, seats and pavilion are inverloch-netball.mjs"});
 }
 const route=[[27, -29], [13, -27], [-6, -27], [-18, -27]].map(p=>world(...p));
 return{install,profile:m=>fitted.get(m),route,jumps:[{name:"Recreation Reserve \u00b7 netball courts",target:world(0,0),walk:{x:route[0][0],z:route[0][1],yaw:Math.atan2(route[0][0]-route[1][0],route[0][1]-route[1][1]),pitch:-.03}}]};
}
