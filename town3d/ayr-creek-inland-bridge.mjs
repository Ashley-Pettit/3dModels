// SPDX-License-Identifier: CC-BY-SA-4.0
// Bridge model asset adapted from © Grab and KartaView Contributors (22 October 2020).
// Changes: procedural reconstruction and game-terrain fit. Source photographs are not embedded.
// Geometry provenance, attribution and estimated details: ayr-creek-inland-bridge.md.
const A=[-1145.9,191.1],B=[-1161.4,196],HALF=.9;
const LENGTH=Math.hypot(B[0]-A[0],B[1]-A[1]),UX=(B[0]-A[0])/LENGTH,UZ=(B[1]-A[1])/LENGTH;
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const point=(s,v=0)=>[A[0]+UX*s-UZ*v,A[1]+UZ*s+UX*v];
const local=(x,z)=>[(x-A[0])*UX+(z-A[1])*UZ,-(x-A[0])*UZ+(z-A[1])*UX];
export const clearing={roads:true,latLon:[[-.006,-1.02],[LENGTH+.006,-1.02],[LENGTH+.006,1.02],[-.006,1.02]].map(([s,v])=>{
  const [x,z]=point(s,v);return [-38.637-z/111008.5,145.73000000000002+x/87072];
})};
export function installAyrBridge(THREE,collision) {
  const fitted=new WeakMap(),yaw=-Math.atan2(UZ,UX);
  // Open rails are solid at walking/car-body height, without occupying the central passage.
  for(const v of [-.85,.85])collision.worldBox(...point(LENGTH/2,v),yaw,LENGTH+.11,.11);
  function install(model) {
    if(fitted.has(model))return;
    const at=(s,v,y)=>{const [x,z]=point(s,v);return [x,y,z];};
    const ground=(s,v=0)=>model.groundAt(...point(s,v));
    const bank=(s,v)=>{const [x,z]=point(s,v);return model.roadSurfaceAt?.(x,z)??ground(s,v)+.11;};
    const left=[bank(-.035,-HALF),bank(LENGTH+.035,-HALF)];
    const right=[bank(-.035,HALF),bank(LENGTH+.035,HALF)];
    const centres=left.map((y,i)=>(y+right[i])/2);
    const line=s=>centres[0]+(centres[1]-centres[0])*Math.max(0,Math.min(1,s/LENGTH));
    // Preserve the terrain. Only add the minimum shallow clearance needed over a coarse DEM cell.
    let lift=0;
    for(let s=.5;s<LENGTH-.4;s+=.35)for(const v of [-HALF,0,HALF])
      lift=Math.max(lift,(ground(s,v)+.035-line(s))/Math.sin(Math.PI*s/LENGTH));
    function level(s,v) {
      const t=Math.max(0,Math.min(1,s/LENGTH));
      const tilt=(right[0]-left[0])*Math.max(0,1-s/.8)+(right[1]-left[1])*Math.max(0,1-(LENGTH-s)/.8);
      return line(s)+lift*Math.sin(Math.PI*t)+v/(2*HALF)*tilt;
    }
    const positions=[],colors=[],palette=new Map();
    const tint=hex=>{if(!palette.has(hex))palette.set(hex,new THREE.Color(hex).toArray());return palette.get(hex);};
    function tri(a,b,c,hex){positions.push(...a,...b,...c);const rgb=tint(hex);colors.push(...rgb,...rgb,...rgb);}
    function quad(a,b,c,d,hex){tri(a,b,c,hex);tri(a,c,d,hex);}
    function prism(s,e,v,w,low,high,hex) {
      const a=at(s,v,level(s,v)+low),b=at(e,v,level(e,v)+low),c=at(e,w,level(e,w)+low),d=at(s,w,level(s,w)+low);
      const E=at(s,v,level(s,v)+high),F=at(e,v,level(e,v)+high),G=at(e,w,level(e,w)+high),H=at(s,w,level(s,w)+high);
      quad(E,H,G,F,hex);quad(a,b,c,d,hex);quad(a,E,F,b,hex);quad(b,F,G,c,hex);quad(c,G,H,d,hex);quad(d,H,E,a,hex);
    }
    const count=Math.ceil(LENGTH/.16),stations=[];
    for(let i=0;i<=count;i++){const s=LENGTH*i/count;stations.push([s,level(s,-HALF),level(s,HALF)]);}
    const wood=[0x8b8070,0x9e9583,0x928875,0xa69d8a,0x817c6c];
    for(let i=0;i<count;i++) {
      const s=i?stations[i][0]:-.008,e=i===count-1?LENGTH+.008:stations[i+1][0];
      // (2 cm of board over the frame: at 3 mm the frame came through)
      prism(s,e,-HALF,HALF,-.15,-.02,0x696553);
      prism(s,e-.003,-HALF,HALF,-.02,0,wood[(i*7)%wood.length]);
    }
    for(const side of [-1,1]) {
      const v=side*.85;
      for(let i=0;i<7;i++) {
        const s=LENGTH*i/6;
        prism(s-.055,s+.055,v-.055,v+.055,-.18,1.08,0x928975);
      }
      for(let i=0;i<6;i++)for(const [height,thickness] of [[.12,.16],[.45,.14],[.76,.14],[1.02,.11]])
        prism(LENGTH*i/6,LENGTH*(i+1)/6,v-.035,v+.035,height-thickness/2,height+thickness/2,height===1.02?0xaaa18e:0x938975);
    }
    // The two bank bearings meet sampled ground; no invented piers are added in the creek.
    for(const s of [.14,LENGTH-.14])for(const v of [-.7,.7]) {
      const foot=ground(s,v)-level(s,v)-.04;
      prism(s-.09,s+.09,v-.1,v+.1,Math.min(foot,-.16),-.04,0x777260);
    }
    model.addParts([{positions:Float32Array.from(positions),colors:Float32Array.from(colors),matrix:I,roughness:.97,doubleSide:true}]);
    function surface(s,v) {
      const k=Math.max(0,Math.min(count-1,Math.floor(s/LENGTH*count))),a=stations[k],b=stations[k+1];
      const u=Math.max(0,Math.min(1,(s-a[0])/(b[0]-a[0]))),q=(v+HALF)/(2*HALF);
      return q<=u?a[1]+(b[1]-a[1])*u+(b[2]-b[1])*q:a[1]+(b[2]-a[2])*u+(a[2]-a[1])*q;
    }
    fitted.set(model,{surface,ends:centres,lift,left,right});
  }
  function heightAt(model,x,z,base) {
    const [s,v]=local(x,z),fit=fitted.get(model);
    if(!fit||s<-.008||s>LENGTH+.008||Math.abs(v)>HALF)return base;
    return Math.max(fit.surface(s,v),model.waterAt?.(x,z)??-Infinity);
  }
  return {install,heightAt,point,local,length:LENGTH,
    fit:model=>{const f=fitted.get(model);return f?{ends:f.ends,lift:f.lift,left:f.left,right:f.right}:null;},
    route:[[-1132,186.8],A,B,[-1167.2,197.8],[-1167.3,215]],
    jumps:[{name:"Ayr Creek inland footbridge",target:point(LENGTH/2),walk:{x:-1137,z:188.35,yaw:Math.atan2(-UX,-UZ),pitch:-.02}}]};
}
