// SPDX-License-Identifier: CC-BY-4.0
// Original upper-row interpretation of BobTanGo's 7 December 2025 photograph.
// Approximate placement corroborated by 23 February 2025 Esri/Vantor imagery.
// No reference pixels, hidden courses, terrain changes or new collision.
// See pymble-rock-bag-upper-row.md for attribution and uncertainty.
const LINE=[[463.3659, -300.6035], [472.7077, -299.208], [482.5166, -297.3473], [494.1939, -296.417], [506.3383, -295.9518], [518.0155, -295.9518], [526.8902, -296.8821], [532.4953, -298.7428]];
const ROUTE=[[449,-309.85],[458.39,-306.65],[482.21,-315.02],[498.57,-318.27],[530.33,-323.39]];
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const distances=[0];
for(let i=1;i<LINE.length;i++)distances.push(distances[i-1]+Math.hypot(LINE[i][0]-LINE[i-1][0],LINE[i][1]-LINE[i-1][1]));
const length=distances.at(-1);
function along(d){
 const i=Math.max(1,distances.findIndex((v,j)=>j&&v>=Math.min(d,length))),a=LINE[i-1],b=LINE[i],l=distances[i]-distances[i-1],t=(d-distances[i-1])/l;
 return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,u:[(b[0]-a[0])/l,(b[1]-a[1])/l]};
}
export function installPymbleWall(THREE){
 const fitted=new WeakMap();
 function install(model){
  if(fitted.has(model))return;
  const positions=[],colors=[],palette=new Map(),bases=[];
  const rgb=h=>{if(!palette.has(h))palette.set(h,new THREE.Color(h).toArray());return palette.get(h);};
  const tri=(a,b,c,h)=>{positions.push(...a,...c,...b);const q=rgb(h);colors.push(...q,...q,...q);};
  const quad=(a,b,c,d,h)=>{tri(a,b,c,h);tri(a,c,d,h);};
  // Twenty-five visible bags is an interpretation, not a surveyed course count.
  const count=25,step=length/count,halfLength=step*.51,halfWidth=1.08;
  for(let n=0;n<count;n++){
   const {x,z,u}=along(step*(n+.5)),v=[-u[1],u[0]];
   // A buried perimeter and a sampled terrain-following crown avoid floating skirts.
   const at=(a,b,h)=>{const X=x+u[0]*a+v[0]*b,Z=z+u[1]*a+v[1]*b;return [X,model.groundAt(X,Z)+h,Z];};
   const shell=(theta,phi,raise=0)=>{
    const ring=Math.sin(phi),a=halfLength*ring*Math.cos(theta),b=halfWidth*ring*Math.sin(theta);
    return at(a,b,.78*Math.cos(phi)-.16+raise);
   };
   const rings=9,sectors=24;
   for(let j=0;j<rings;j++)for(let k=0;k<sectors;k++){
    const a=2*Math.PI*k/sectors,b=2*Math.PI*(k+1)/sectors,p=Math.PI*.58*j/rings,q=Math.PI*.58*(j+1)/rings;
    const h=[0x77766b,0x828073,0x898779,0x6e7066][(n*7+j*3+k)%4];
    quad(shell(a,p),shell(a,q),shell(b,q),shell(b,p),h);
   }
   // Narrow net bands sit above the stone-coloured sack; no image texture is used.
   const net=0x414a43,w=.013;
   for(let k=0;k<16;k++)for(let j=0;j<18;j++){
    const a=2*Math.PI*k/16,p=Math.PI*.57*j/18,q=Math.PI*.57*(j+1)/18;
    quad(shell(a-w,p,.013),shell(a-w,q,.013),shell(a+w,q,.013),shell(a+w,p,.013),net);
   }
   for(let j=1;j<8;j++)for(let k=0;k<32;k++){
    const p=Math.PI*.57*j/8,a=2*Math.PI*k/32,b=2*Math.PI*(k+1)/32;
    quad(shell(a,p-w,.015),shell(a,p+w,.015),shell(b,p+w,.015),shell(b,p-w,.015),net);
   }
   bases.push({x,z,ground:model.groundAt(x,z),crown:model.groundAt(x,z)+.62});
  }
  model.addParts([{positions:new Float32Array(positions),colors:new Float32Array(colors),color:[1,1,1],roughness:.96,matrix:I}]);
  fitted.set(model,{length,count,estimatedHalfWidth:halfWidth,estimatedCrownAboveTerrain:.62,triangles:positions.length/9,bases,collision:'none; uncertain lower structure is not a playable barrier'});
 }
 return {install,profile:model=>fitted.get(model),route:ROUTE,
  jumps:[{name:'Pymble Â· rock-bag seawall',target:[494.19,-296.42],walk:{x:449,z:-309.85,yaw:-1.9,pitch:-.04}}]};
}
