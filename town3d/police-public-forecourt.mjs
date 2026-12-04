// SPDX-License-Identifier: CC-BY-SA-4.0
// Public forecourt only. vicroads/Mapillary, 10 January 2014; 2022 aerial placement check.
// Original procedural geometry; no reference pixels. See police-public-forecourt.md.
const X=-236.3358,Z=-656.9316,A=.1309,C=Math.cos(A),S=Math.sin(A);
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const world=(u,v)=>[X+C*u-S*v,Z+S*u+C*v];
const posts=[[5.1,4.5,.17],[8.8,4.2,.10],[10.2,4.2,.10]].map(([u,v,width])=>[...world(u,v),width]);
const nearPost=(actor,x,z,radius)=>actor&&Math.hypot(actor.x-x,actor.z-z)<radius;
const spansPost=(actor,x,z,clearance=.45)=>{
 const heading=actor?.heading??actor?.h;
 const length=(actor?.bus?5.55:2.22)+clearance, halfWidth=(actor?.bus?1.27:.98)+clearance;
 if(!nearPost(actor,x,z,Math.hypot(length,halfWidth)))return false;
 if(!Number.isFinite(heading))return true;
 const dx=x-actor.x,dz=z-actor.z,c=Math.cos(heading),s=Math.sin(heading);
 return Math.abs(dx*s+dz*c)<length&&Math.abs(dx*c-dz*s)<halfWidth;
};
export function policeForecourtCanPlace(model,player,home,vehicle,traffic,owned,peers){
 return posts.every(([x,z,width])=>{
  // Native parked bays can sit near a post. Use the parked collider and the post's
  // half diagonal here; reserve extra clearance for vehicles that are moving.
  const parkedClearance=width*Math.SQRT1_2+.015;
  return !nearPost(player,x,z,.8)&&!nearPost(home,x,z,.8)&&
   !spansPost(vehicle,x,z)&&!spansPost(model.nearestCar?.(x,z,2.8),x,z,parkedClearance)&&
   !traffic.some(actor=>!actor.away&&spansPost(actor,x,z))&&
   !owned.some(actor=>spansPost(actor,x,z))&&
   !peers.some(actor=>nearPost(actor,x,z,actor.k==="walk"||actor.k==="none" ? .8 : 6.7));
 });
}
export function installPoliceForecourt(THREE){
 const fitted=new WeakMap(),route=[world(-17,6.3),world(-5,6.3),world(6,6.3),world(14,6.3)];
 // The sign and two pole bases lie in the planting strip, outside the shared walk.
 const registerCollision=collision=>{
  for(const [x,z,w]of posts)collision.worldBox(x,z,-A,w,w);
 };
 function install(model){
  if(fitted.has(model))return;
  const pos=[],col=[],cache=new Map(),floor=(u,v)=>{const q=world(u,v);return Math.max(model.groundAt(...q),model.roadSurfaceAt?.(...q)??-Infinity);};
  const rgb=h=>{if(!cache.has(h))cache.set(h,new THREE.Color(h).toArray());return cache.get(h);};
  const tri=(a,b,c,h)=>{pos.push(...a,...b,...c);const q=rgb(h);col.push(...q,...q,...q);};
  const quad=(a,b,c,d,h)=>{tri(a,b,c,h);tri(a,c,d,h);};
  const at=(u,y,v)=>{const [x,z]=world(u,v);return[x,y,z];};
  const on=(u,v,offset=.012)=>at(u,floor(u,v)+offset,v);
  function box(u,v,y,du,dv,dy,h){const a=at(u-du/2,y-dy/2,v-dv/2),b=at(u+du/2,y-dy/2,v-dv/2),c=at(u+du/2,y-dy/2,v+dv/2),d=at(u-du/2,y-dy/2,v+dv/2),A=at(u-du/2,y+dy/2,v-dv/2),B=at(u+du/2,y+dy/2,v-dv/2),C=at(u+du/2,y+dy/2,v+dv/2),D=at(u-du/2,y+dy/2,v+dv/2);quad(A,D,C,B,h);quad(a,b,c,d,h);quad(a,A,B,b,h);quad(b,B,C,c,h);quad(c,C,D,d,h);quad(d,D,A,a,h);}
  // Fine subdivisions follow the active native ground and road top at every point.
  function patch(poly,h,offset=.012){
   const road=p=>model.roadSurfaceAt?.(...world(...p))!=null;
   // Split at the native road shoulder: never interpolate a floating face across its step.
   const edge=(a,b,want)=>{let yes=road(a)?a:b,no=road(a)?b:a;for(let k=0;k<30;k++){const m=yes.map((v,i)=>(v+no[i])/2);if(road(m))yes=m;else no=m;}return want?yes:no;};
   const clip=(points,want)=>{const out=[];for(let j=0;j<points.length;j++){const a=points[j],b=points[(j+1)%points.length],aa=road(a)===want,bb=road(b)===want;if(aa)out.push(a);if(aa!==bb)out.push(edge(a,b,want));}return out;};
   const drape=(points,want)=>points.map(([u,v])=>{const q=world(u,v);return at(u,(want?(model.roadSurfaceAt(...q)??model.groundAt(...q)):model.groundAt(...q))+offset,v);});
   const surface=(a,b,c)=>{for(const want of [false,true]){const q=drape(clip([a,b,c],want),want);for(let j=1;j<q.length-1;j++)tri(q[0],q[j],q[j+1],h);}};
   const vectors=poly.map(p=>new THREE.Vector2(...p));const faces=THREE.ShapeUtils.triangulateShape(vectors,[]);
   for(const f of faces){const [a,b,c]=f.map(i=>poly[i]);const n=Math.ceil(Math.max(Math.hypot(a[0]-b[0],a[1]-b[1]),Math.hypot(b[0]-c[0],b[1]-c[1]),Math.hypot(c[0]-a[0],c[1]-a[1]))/.38);
    const q=(i,j)=>[a[0]+(b[0]-a[0])*i/n+(c[0]-a[0])*j/n,a[1]+(b[1]-a[1])*i/n+(c[1]-a[1])*j/n];
    for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){surface(q(i,j),q(i,j+1),q(i+1,j));if(i+j<n-1)surface(q(i+1,j),q(i,j+1),q(i+1,j+1));}
   }
  }
  let mouth=12.8;
  for(let v=9;v<16;v+=.1){const q=world(1.4,v);if(model.roadSurfaceAt?.(...q)!=null){mouth=v+.25;break;}}
  patch([[-19,5.5],[15,5.5],[15,7.05],[-19,7.05]],0xc79f98);
  patch([[-3.3,.7],[-1.0,.7],[1.1,5.5],[-2.0,5.5]],0xc2beb0);
  patch([[-.6,7.05],[3.15,7.05],[4.3,mouth],[-.2,mouth]],0xd3cebd);
  // Sparse expansion joints, draped independently; no raised curb or invented stair profile.
  for(let u=-18;u<15;u+=1.8)patch([[u-.012,5.5],[u+.012,5.5],[u+.012,7.05],[u-.012,7.05]],0x927b75,.018);
  for(const [u0,u1]of [[-8.8,-3.8],[1.7,11.1]]){
   patch([[u0,1.4],[u1,1.4],[u1,4.8],[u0,4.8]],0x766d58);
   for(let u=u0+.5,n=0;u<u1-.3;u+=.83,n++)for(const v of [2.0,3.1,4.1]){
    if(Math.hypot(u-5.1,v-4.5)<.7||Math.hypot(u-8.8,v-4.2)<.45||Math.hypot(u-10.2,v-4.2)<.45)continue;
    const radius=.42+(n%3)*.045,height=.44+(n%4)*.06,base=floor(u,v)-.04;
    for(let k=0;k<8;k++){const a=k*Math.PI/4,b=(k+1)*Math.PI/4;const p=at(u+Math.cos(a)*radius,floor(u+Math.cos(a)*radius,v+Math.sin(a)*radius)-.04,v+Math.sin(a)*radius),q=at(u+Math.cos(b)*radius,floor(u+Math.cos(b)*radius,v+Math.sin(b)*radius)-.04,v+Math.sin(b)*radius),t=at(u,base+height,v);tri(p,t,q,[0x596b48,0x70805b,0x86906b][(n+k)%3]);}
   }
  }
  const signBase=floor(5.1,4.5);
  box(5.1,4.5,signBase+1.55,.15,.15,3.1,0xa9ada7);
  box(5.1,4.5,signBase+2.85,.92,.11,.9,0x272e68);
  for(let j=0;j<2;j++)for(let i=0;i<5;i++)box(4.77+i*.165,4.565,signBase+3.08-j*.165,.16,.006,.16,(i+j)%2?0xeeeeec:0x272e68);
  // Original small vector lettering; no logo or photograph texture.
  const letters={P:['1110','1001','1110','1000','1000'],O:['0110','1001','1001','1001','0110'],L:['1000','1000','1000','1000','1111'],I:['111','010','010','010','111'],C:['0111','1000','1000','1000','0111'],E:['1111','1000','1110','1000','1111']};
  let pen=4.72;for(const l of 'POLICE'){const rows=letters[l];for(let j=0;j<5;j++)for(let i=0;i<rows[j].length;i++)if(rows[j][i]==='1')box(pen+i*.027,4.57,signBase+2.72-j*.032,.028,.008,.032,0xf1f1eb);pen+=(rows[0].length+1)*.027;}
  for(const [u,v]of [[8.8,4.2],[10.2,4.2]]){
   const base=floor(u,v);box(u,v,base+3.35,.065,.065,6.7,0xd0d1c6);box(u,v,base+.035,.18,.18,.07,0xa3a295);
  }
  model.addParts([{positions:new Float32Array(pos),colors:new Float32Array(col),color:[1,1,1],roughness:.94,matrix:I}]);
  fitted.set(model,{mouthV:mouth,signBase,triangles:pos.length/9,scope:'Public shared walk, apron, planting and identification only; all native buildings, trees and cars retained',estimated:'planting height, sign/pole dimensions and native-curb adaptation; contemporary appearance unconfirmed'});
 }
 return{install,registerCollision,profile:model=>fitted.get(model),route,jumps:[{name:'Police station \u00b7 public forecourt',target:world(0,5),walk:{x:route[0][0],z:route[0][1],yaw:Math.atan2(route[0][0]-route[1][0],route[0][1]-route[1][1]),pitch:-.02}}]};
}
