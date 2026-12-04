// Hillside's mapped shared-path entry, not a reconstruction of its beach descent.
// Source geometry and estimated planting/furniture detail: hillside-public.md.
const I = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
const ROUTE = [[-259.8,-12.2],[-273.4,11.3],[-275.7,28.9],[-288.4,55.9],[-299.3,80.7],[-305.1,92],[-321.9,117.4]];
const BENCH = [-315.6534,117.3027]; // OSM surveyed bench node 7860392359.
const spans = ROUTE.slice(1).map((p,i) => Math.hypot(p[0]-ROUTE[i][0],p[1]-ROUTE[i][1]));
function station(distance,side=0) {
  let i=0;
  while (i<spans.length-1 && distance>spans[i]) distance-=spans[i++];
  const a=ROUTE[i],b=ROUTE[i+1],dx=(b[0]-a[0])/spans[i],dz=(b[1]-a[1])/spans[i];
  return { x:a[0]+dx*distance-dz*side, z:a[1]+dz*distance+dx*side, dx,dz };
}
// Positive side faces Ramsey Boulevard; the concrete itself stays unaltered.
const posts = [5,17,30,44,58,73,87].flatMap(d=>[d,d+1.2].map(n=>station(n,2.45)));
export function installHillsidePublic(THREE,collision) {
  const fitted=new WeakSet();
  for (const p of posts) collision.worldBox(p.x,p.z,0,.19,.19);
  collision.worldBox(...BENCH,0,1.95,.7);
  function install(model) {
    if (fitted.has(model)) return;
    const positions=[],colors=[],palette=new Map();
    function tint(hex) {
      if(!palette.has(hex)) palette.set(hex,new THREE.Color(hex).toArray());
      return palette.get(hex);
    }
    const cube=new THREE.BoxGeometry(1,1,1);
    function box(x,z,bottom,top,w,d,hex) {
      const v=cube.attributes.position,c=tint(hex);
      for(const ix of cube.index.array) {
        positions.push(x+v.getX(ix)*w,(bottom+top)/2+v.getY(ix)*(top-bottom),z+v.getZ(ix)*d);
        colors.push(...c);
      }
    }
    // Slender weathered posts, with grain and level chamfered caps.
    for(const p of posts) {
      const y=model.groundAt(p.x,p.z);
      box(p.x,p.z,y-.12,y+.83,.17,.17,0x9d9680);
      box(p.x,p.z,y+.83,y+.87,.145,.145,0xc2bca7);
      box(p.x+.086,p.z,y+.18,y+.72,.003,.026,0x777764);
      box(p.x,p.z+.086,y+.08,y+.66,.023,.003,0xbab39c);
    }
    // Separate feet follow the terrain; the seat remains level.
    const [bx,bz]=BENCH;
    const level=Math.max(...[-.72,.72].flatMap(dx=>[-.23,.23].map(dz=>model.groundAt(bx+dx,bz+dz))));
    for(const dx of [-.72,.72]) for(const dz of [-.23,.23])
      box(bx+dx,bz+dz,model.groundAt(bx+dx,bz+dz)-.04,level+.43,.075,.075,0x515c56);
    for(const dz of [-.2,0,.2]) box(bx,bz+dz,level+.43,level+.485,1.9,.18,0x9a9280);
    for(const dx of [-.72,.72]) box(bx+dx,bz-.26,level+.43,level+1.02,.065,.065,0x515c56);
    for(const height of [.76,.94]) box(bx,bz-.26,level+height-.06,level+height+.06,1.9,.055,0xaba18b);
    // Photographed verge vocabulary; exact clump positions and species are estimates.
    const leaf=tint(0x74834a),dry=tint(0xaca77b);
    for(let j=0;j<42;j++) {
      const p=station(3+j*2.05,3.15+(j%3)*.16),base=model.groundAt(p.x,p.z);
      for(let k=0;k<9;k++) {
        const angle=k*Math.PI*2/9+j*.7,rad=.24+(k%3)*.07,h=.38+(k%4)*.065;
        const tx=p.x+Math.cos(angle)*rad,tz=p.z+Math.sin(angle)*rad;
        positions.push(p.x-.035,base+.01,p.z,tx,base+h,tz,p.x+.035,base+.01,p.z);
        for(let v=0;v<3;v++)colors.push(...(k%4?leaf:dry));
      }
    }
    // A low, broken coastal understory leaves the sea view and all path joins open.
    const crown=new THREE.IcosahedronGeometry(1,0),v=crown.attributes.position;
    for(let j=0;j<12;j++) {
      const p=station(10+j*6.7,-3.5-(j%3)*.45),g=model.groundAt(p.x,p.z);
      for(let l=0;l<3;l++) {
        box(p.x+(l-1)*.42,p.z,g-.06,g+.53,.055,.055,0x72705a);
        const c=tint([0x65754d,0x7e895b,0x536849][(j+l)%3]);
        for(let k=0;k<v.count;k++) {
          const x=p.x+(l-1)*.42+v.getX(k)*.72,z=p.z+v.getZ(k)*.68;
          positions.push(x,model.groundAt(x,z)+.5+v.getY(k)*.46,z);colors.push(...c);
        }
      }
    }
    crown.dispose();cube.dispose();
    model.addParts([{positions:Float32Array.from(positions),colors:Float32Array.from(colors),matrix:I,roughness:.96,doubleSide:true}]);
    fitted.add(model);
  }
  return {install,route:ROUTE,bench:BENCH,posts,
    jumps:[{name:"Hillside foreshore path",target:ROUTE[3],walk:{x:ROUTE[0][0],z:ROUTE[0][1],yaw:Math.atan2(ROUTE[0][0]-ROUTE[1][0],ROUTE[0][1]-ROUTE[1][1]),pitch:-.03}}]};
}
