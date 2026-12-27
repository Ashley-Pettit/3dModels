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
const boxes = [...posts.map(p=>({x:p.x,z:p.z,hw:.095,hd:.095})),{x:BENCH[0],z:BENCH[1],hw:.975,hd:.35}];
// (Rod's photos of 27 December 2026 have one seat here, 8 m further up: inverloch-pensioners.mjs has it, so the app says so and this one's left out)
// (and neither his pair of posts out on the lawn nor the tufts there are in them)
const things=()=>boxes.filter((b,i)=>!(globalThis.anOwnSeat && i===boxes.length-1) && !(globalThis.anOwnScrub && i<2));
const nearBox=(actor,b,r)=>actor&&Math.hypot(Math.max(0,Math.abs(actor.x-b.x)-b.hw),Math.max(0,Math.abs(actor.z-b.z)-b.hd))<r;
function spansBox(actor,b,clearance=.45) {
  if(!actor)return false;
  const heading=actor.heading??actor.h,l=(actor.bus?5.55:2.22)+clearance,w=(actor.bus?1.27:.98)+clearance;
  if(!Number.isFinite(heading))return nearBox(actor,b,Math.hypot(l,w));
  const dx=b.x-actor.x,dz=b.z-actor.z,c=Math.cos(heading),s=Math.sin(heading),ac=Math.abs(c),as=Math.abs(s);
  return Math.abs(dx)<l*as+w*ac+b.hw&&Math.abs(dz)<l*ac+w*as+b.hd&&
    Math.abs(dx*s+dz*c)<l+b.hw*as+b.hd*ac&&Math.abs(dx*c-dz*s)<w+b.hw*ac+b.hd*as;
}
export function hillsidePublicCanPlace(model,player,home,vehicle,traffic=[],owned=[],peers=[]) {
  return things().every(b=>!nearBox(player,b,.65)&&!nearBox(home,b,.65)&&!spansBox(vehicle,b)&&
    !spansBox(model.nearestCar?.(b.x,b.z,4),b,.015)&&
    !traffic.some(a=>!a.away&&spansBox(a,b))&&!owned.some(a=>spansBox(a,b))&&
    !peers.some(a=>nearBox(a,b,(a.k==='walk'||a.k==='none') ? .65 : 6.7)));
}
export function installHillsidePublic(THREE) {
  const fitted=new WeakSet();
  const registered=new WeakSet();
  function registerCollision(collision) {
    if(registered.has(collision))return;
    for(const b of things())collision.worldBox(b.x,b.z,0,b.hw*2,b.hd*2);
    registered.add(collision);
  }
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
    for(const p of globalThis.anOwnScrub ? posts.slice(2) : posts) {
      const y=model.groundAt(p.x,p.z);
      box(p.x,p.z,y-.12,y+.83,.17,.17,0x9d9680);
      box(p.x,p.z,y+.83,y+.87,.145,.145,0xc2bca7);
      box(p.x+.086,p.z,y+.18,y+.72,.003,.026,0x777764);
      box(p.x,p.z+.086,y+.08,y+.66,.023,.003,0xbab39c);
    }
    // Separate feet follow the terrain; the seat remains level.
    if(!globalThis.anOwnSeat) {
    const [bx,bz]=BENCH;
    const level=Math.max(...[-.72,.72].flatMap(dx=>[-.23,.23].map(dz=>model.groundAt(bx+dx,bz+dz))));
    for(const dx of [-.72,.72]) for(const dz of [-.23,.23])
      box(bx+dx,bz+dz,model.groundAt(bx+dx,bz+dz)-.04,level+.43,.075,.075,0x515c56);
    for(const dz of [-.2,0,.2]) box(bx,bz+dz,level+.43,level+.485,1.9,.18,0x9a9280);
    for(const dx of [-.72,.72]) box(bx+dx,bz-.26,level+.43,level+1.02,.065,.065,0x515c56);
    for(const height of [.76,.94]) box(bx,bz-.26,level+height-.06,level+height+.06,1.9,.055,0xaba18b);
    }
    // Photographed verge vocabulary; exact clump positions and species are estimates.
    const leaf=tint(0x74834a),dry=tint(0xaca77b);
    for(let j=globalThis.anOwnScrub ? 7 : 0;j<42;j++) {
      const p=station(3+j*2.05,3.15+(j%3)*.16),base=model.groundAt(p.x,p.z);
      for(let k=0;k<9;k++) {
        const angle=k*Math.PI*2/9+j*.7,rad=.24+(k%3)*.07,h=.38+(k%4)*.065;
        const tx=p.x+Math.cos(angle)*rad,tz=p.z+Math.sin(angle)*rad;
        positions.push(p.x-.035,base+.01,p.z,tx,base+h,tz,p.x+.035,base+.01,p.z);
        for(let v=0;v<3;v++)colors.push(...(k%4?leaf:dry));
      }
    }
    // A low, broken coastal understory leaves the sea view and all path joins open.
    // (Rod's photos of 27 December 2026 have it 3 to 8 m high here, with three tracks through: inverloch-ramsey-tracks.mjs has that, so the app says so and these are left out)
    if(!globalThis.anOwnScrub) {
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
    crown.dispose();
    }
    cube.dispose();
    model.addParts([{positions:Float32Array.from(positions),colors:Float32Array.from(colors),matrix:I,roughness:.96,doubleSide:true}]);
    fitted.add(model);
  }
  return {install,registerCollision,route:ROUTE,bench:BENCH,posts,
    jumps:[{name:"Hillside foreshore path",target:ROUTE[3],walk:{x:ROUTE[0][0],z:ROUTE[0][1],yaw:Math.atan2(ROUTE[0][0]-ROUTE[1][0],ROUTE[0][1]-ROUTE[1][1]),pitch:-.03}}]};
}
