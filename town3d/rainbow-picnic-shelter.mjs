// SPDX-License-Identifier: CC-BY-SA-4.0
// Roof reconstruction: Mapillary image 841711613095457, vicroads, 10 January 2014.
// Changes: original procedural geometry, estimated joinery and game-terrain fit.
// No reference pixels embedded. See rainbow-picnic-shelter.md for dates and limits.
const P=[[-119.7,-216.3],[-111.3,-222.1],[-108.7,-218.4],[-117.1,-212.6]];
const X=-114.2,Z=-217.35,L=Math.hypot(8.4,5.8),W=Math.hypot(2.6,3.7),U=[8.4/L,-5.8/L],V=[-U[1],U[0]];
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const point=(u,v)=>[X+u*U[0]+v*V[0],Z+u*U[1]+v*V[1]];
export const clearing={latLon:P.map(([x,z])=>[-38.637-z/111008.5,145.73000000000002+x/87072])};
export function installRainbowShelter(THREE,collision) {
 const fitted=new WeakMap(),corners=[[-L/2+.3,-W/2+.28],[L/2-.3,-W/2+.28],[L/2-.3,W/2-.28],[-L/2+.3,W/2-.28]];
 // Only the four posts collide. The existing park paths and open passage stay available.
 for(const [u,v] of corners)collision.worldBox(...point(u,v),0,.18,.18);
 function install(model) {
  if(fitted.has(model))return;
  const floor=(u,v)=>{const p=point(u,v);return Math.max(model.groundAt(...p),model.roadSurfaceAt?.(...p)??-Infinity);};
  const bases=corners.map(([u,v])=>floor(u,v)),eave=Math.max(...bases)+2.55,rise=.94;
  const pos=[],col=[],palette=new Map();
  const rgb=h=>{if(!palette.has(h))palette.set(h,new THREE.Color(h).toArray());return palette.get(h);};
  const at=(u,y,v)=>{const [x,z]=point(u,v);return [x,y,z];};
  const tri=(a,b,c,h)=>{pos.push(...a,...b,...c);const q=rgb(h);col.push(...q,...q,...q);};
  const quad=(a,b,c,d,h)=>{tri(a,b,c,h);tri(a,c,d,h);};
  function box(u,v,y,du,dv,dy,h){
   const a=at(u-du/2,y-dy/2,v-dv/2),b=at(u+du/2,y-dy/2,v-dv/2),c=at(u+du/2,y-dy/2,v+dv/2),d=at(u-du/2,y-dy/2,v+dv/2);
   const A=at(u-du/2,y+dy/2,v-dv/2),B=at(u+du/2,y+dy/2,v-dv/2),C=at(u+du/2,y+dy/2,v+dv/2),D=at(u-du/2,y+dy/2,v+dv/2);
   quad(A,D,C,B,h);quad(a,b,c,d,h);quad(a,A,B,b,h);quad(b,B,C,c,h);quad(c,C,D,d,h);quad(d,D,A,a,h);
  }
  const hl=L/2,hw=W/2,hip=hl-hw;
  function roof(offset,h){
   const a=at(-hl,eave+offset,-hw),b=at(hl,eave+offset,-hw),c=at(hl,eave+offset,hw),d=at(-hl,eave+offset,hw),r=at(-hip,eave+rise+offset,0),s=at(hip,eave+rise+offset,0);
   if(offset<0){quad(a,b,s,r,h);quad(d,r,s,c,h);tri(a,r,d,h);tri(b,c,s,h);}
   else{quad(a,r,s,b,h);quad(d,c,s,r,h);tri(a,d,r,h);tri(b,s,c,h);}
  }
  roof(0,0xb5b6b1);roof(-.075,0x747b80);
  const top=(u,v)=>eave+rise*Math.max(0,Math.min(1,(hw-Math.abs(v))/hw,(hl-Math.abs(u))/hw));
  // Narrow raised seams give the metal roof depth without image textures.
  for(let u=-hl+.16,n=0;u<hl-.1;u+=.23,n++)for(let j=0;j<12;j++){
   const a=-hw+W*j/12,b=-hw+W*(j+1)/12;
   quad(at(u-.009,top(u-.009,a)+.012,a),at(u-.009,top(u-.009,b)+.012,b),at(u+.009,top(u+.009,b)+.012,b),at(u+.009,top(u+.009,a)+.012,a),n%3?0xbcc0bd:0xa7aca9);
  }
  for(const v of [-hw,hw])box(0,v,eave-.095,L+.06,.09,.22,0x56616a);
  for(const u of [-hl,hl])box(u,0,eave-.095,.09,W,.22,0x56616a);
  box(0,0,eave+rise+.018,hip*2+.1,.12,.065,0xa5aba9);
  corners.forEach(([u,v],i)=>{
   const base=bases[i];box(u,v,(base+eave-.11)/2,.16,.16,eave-.11-base,0xc6c2ad);
   box(u,v,base+.025,.25,.25,.05,0xaaa998);
   // Shallow capitals meet the perimeter beam; concealed joinery is estimated.
   box(u,v,eave-.23,.23,.23,.12,0xbab6a2);
  });
  for(const v of [-hw+.28,hw-.28])box(0,v,eave-.19,L-.6,.12,.14,0x77766d);
  model.addParts([{positions:new Float32Array(pos),colors:new Float32Array(col),color:[1,1,1],roughness:.88,matrix:I}]);
  fitted.set(model,{bases,eave,ridge:eave+rise,triangles:pos.length/9,postGroundError:0});
 }
 return {install,profile:model=>fitted.get(model),
  route:[[-124,-209],[-120,-212],point(-3.4,0),point(3.4,0),[-108,-220]],
  jumps:[{name:'Rainbow Park · picnic shelter',target:[X,Z],walk:{x:-124,z:-209,yaw:2.28,pitch:-.02}}]};
}
