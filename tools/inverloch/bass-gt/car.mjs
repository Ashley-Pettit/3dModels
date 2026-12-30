// Bass GT • a single close-up car for review. No registration or scene side effects.
// Local metres like townCarPart in app.html. Y is up, +Z is forward, -X is the driver's right.
const sides = [-1, 1], tau = 2 * Math.PI;
const mix = (a, b, t) => a + (b - a) * t;
const scale = (v, k) => v.map(x => x * k);
const add = (a, b) => a.map((x, i) => x + b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const unit = v => scale(v, 1 / Math.hypot(...v));
const cross = ([x,y,z], [u,v,w]) => [y*w-z*v, z*u-x*w, x*v-y*u];
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const black = [0.007,0.009,0.014], rubber = [0.017,0.019,0.024], graphite = [0.034,0.044,0.057];
const steel = [0.17,0.21,0.25], alloy = [0.56,0.61,0.63], ice = [1.7,2.2,2.4], red = [1.7,0.012,0.006];
const leather = [0.075,0.083,0.094], tan = [0.44,0.16,0.065], glass = [0.06,0.135,0.18];
const up = [0,1,0], forward = [0,0,1], back = [0,0,-1];
const circle = (n, fn) => Array.from({length:n}, (_, i) => fn(i * tau / n));
const close = list => [...list, list[0]];

// Adjacent faces share normals only within one curved panel. Creases, trim and
// panel joins keep their own edges. The output is two non-indexed addParts meshes.
function mesh() {
  const positions = [], colors = [], normals = [];
  function face(col, a, b, c, toward, smooth) {
    let n = cross(sub(b,a), sub(c,a));
    if (Math.hypot(...n) < 1e-9) return;
    if (toward && dot(n,toward) < 0) { [b,c] = [c,b]; n = scale(n,-1); }
    n = unit(n);
    for (const point of [a,b,c]) {
      positions.push(...point);
      colors.push(...col);
      if (smooth) {
        if (!smooth.has(point)) smooth.set(point, {sum:[0,0,0], offsets:[]});
        const record = smooth.get(point);
        record.sum = add(record.sum,n);
        record.offsets.push(normals.length);
      }
      normals.push(...n);
    }
  }
  function panel(col, rows, toward, round = false) {
    const smooth = round ? new Map() : null;
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i-1], b = rows[i];
      for (let j = 1; j < a.length; j++) {
        face(col, a[j-1], a[j], b[j], toward, smooth);
        face(col, a[j-1], b[j], b[j-1], toward, smooth);
      }
    }
    if (smooth) for (const {sum,offsets} of smooth.values()) {
      const n = unit(sum);
      for (const offset of offsets) for (let i=0; i<3; i++) normals[offset+i] = n[i];
    }
  }
  function cap(col, points, toward) {
    for (let i=2; i<points.length; i++) face(col, points[0], points[i-1], points[i], toward);
  }
  function solid(col, a, b) {
    const axis = sub(b[0],a[0]);
    cap(col,a,scale(axis,-1));
    cap(col,b,axis);
    const centre = scale(a.reduce(add), 1/a.length);
    a.forEach((v,i) => {
      const j = (i+1)%a.length;
      panel(col, [[v,a[j]],[b[i],b[j]]], sub(v,centre));
    });
  }
  function box(col, x,y,z, w,h,d) {
    const ring = k => [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j]) => [x+i*w/2,y+j*h/2,z+k*d/2]);
    solid(col,ring(-1),ring(1));
  }
  function finish(options) {
    return {positions:Float32Array.from(positions), normals:Float32Array.from(normals),
      colors:Float32Array.from(colors), color:[1,1,1], doubleSide:true, ...options};
  }
  return {face,panel,cap,solid,box,finish};
}

const axle = 1.335, radius = .345;
const wheel = [-.38,1,.4];
// Matches the town sedan's TOWN_DRIVES[0] and C.seat. The column and wheel are built in.
// The roof tapers at the side. Allow the town to scale tall hair and hats down a little sooner.
export const driver = {at:[-.38,-.30,.005], wheel, cushion:.87, dash:.64, bring:false, room:1.745};

// The fenders widen over each axle. The arch rises out of the sill, leaving
// room to see the inside of each wheel well rather than a tyre over a door.
function bodywork(m, paint) {
  const {panel, cap} = m;
  const flare = z => Math.exp(-(((Math.abs(z)-axle)/.48)**2));
  const width = z => .883 + .057*flare(z) - .13*(Math.max(0,Math.abs(z)-1.79)/.35)**2;
  const belt = z => .937 + .038*flare(z) - .036*z - .078*(Math.max(0,Math.abs(z)-1.72)/.42)**2;
  const stations = [-2.14,-2.08,-1.98,-1.86,-1.76,-.92,-.83,-.70,-.5,-.22,0,.25,.5,.7,.83,.92,1.76,1.86,1.98,2.08,2.14];
  const arches = [];
  for (const s of sides) {
    const arch = [];
    for (let i=0; i<=16; i++) {
      const a = Math.PI*i/16, z = s*axle - .385*Math.cos(a);
      arch.push([z,radius+.385*Math.sin(a)]);
    }
    arch.unshift([arch[0][0]-.012,.212]);
    arch.push([arch.at(-1)[0]+.012,.212]);
    arches.push(arch);
  }
  const rows = [...stations.map(z => [z,.212]), ...arches.flat()].sort((a,b) => a[0]-b[0]);
  const ends = [];
  for (const side of sides) {
    const out = [side,0,0];
    const sections = rows.map(([z,low]) => {
      const w = width(z), y = belt(z), t = Math.min(1,(low-.212)/.27);
      const pt = (x,h) => [side*x,h,z];
      const skirt = w-.046+.05*t;
      return [
        pt(skirt,low),pt(skirt+.014,low+.024),
        pt(mix(w-.012,w+.009,t),mix(low+.024,y-.109,.22)),
        pt(mix(w-.024,w,t),mix(low+.024,y-.109,.63)),
        pt(w-.005,y-.109),pt(w,y-.084),pt(w-.012,y-.045),pt(w-.042,y-.013),
        pt(w-.092,y),pt(w-.153,y-.006),pt(w-.26,y-.026*flare(z)),pt(w-.31,y+.002-.026*flare(z)),
        pt(.28,y+.018-.026*flare(z)),pt(0,y+.025-.026*flare(z))];
    });
    const strip = (start,end,col,dir) => panel(col,sections.map(p => p.slice(start,end+1)),dir,true);
    strip(0,1,scale(paint,.8),out);
    strip(1,4,paint,out);
    strip(4,8,paint,[side,1,0]);
    // No bonnet surface inside the cabin.
    for (const run of [sections.filter(p=>p[0][2]<=-1.72),sections.filter(p=>p[0][2]>=.92)]) {
      panel(paint,run.map(p=>p.slice(8,11)),up,true);
      panel(paint,run.map(p=>p.slice(10)),up,true);
    }
    for (const s of sides) {
      const end = s===1?sections.at(-1):sections[0], axis = [0,0,s];
      const hub = [side*.31,.52,s*2.14], loop = [...end,[0,.212,s*2.14]];
      for (let j=1;j<loop.length;j++) m.face(paint,hub,loop[j-1],loop[j],axis);
      m.face(paint,hub,loop.at(-1),loop[0],axis);
    }
    for (const arch of arches) {
      const edge = sections.filter(p=>p[0][2]>=arch[0][0] && p[0][2]<=arch.at(-1)[0]).map(p=>p[0]);
      const inside = edge.map(([,y,z])=>[side*.60,y,z]);
      panel(black,[edge,inside],null);
      cap(black,inside,out);
    }
    for (let i=1;i<sections.length;i++) {
      const a=sections[i-1][0], b=sections[i][0];
      if (a[1]===.212 && b[1]===.212) panel(black,[[a,b],[[0,.212,a[2]],[0,.212,b[2]]]],[0,-1,0]);
    }
    // Door shut lines follow the stamped shoulder all the way down to the rocker.
    for (const z of [-.70,.83]) {
      const edge = sections.find(p=>p[0][2]===z).slice(1,9);
      panel(black,edge.map(([x,y])=>[z-.005,z+.005].map(k=>[x+side*.009,y+.004,k])),out);
    }
    const rocker = [[-.945,.195],[-.889,.275],[-.56,.24],[.84,.24],[.944,.21],[.9,.177],[-.92,.177]];
    panel(graphite,rocker.map(([z,y])=>[[side*.79,y,z],[side*.914,y,z]]),up);
    cap(black,rocker.map(([z,y])=>[side*.914,y,z]),out);
    panel(paint,[[[-.92,.28],[.88,.252]],[[-.88,.315],[.88,.267]]].map(row=>row.map(([z,y])=>[side*.909,y,z])),out);
    const handle = [[-.63,.757],[-.609,.783],[-.453,.783],[-.475,.757]];
    cap(graphite,handle.map(([z,y])=>[side*(width(z)+.006),y+.053,z]),out);
    cap(alloy,handle.map(([z,y])=>[side*(width(z)+.012),.828+(y-.77)*.48,z]),out);
    ends.push(sections.filter(p=>p[0][2]>=-1.76 && p[0][2]<=.92).map(p=>p[8]));
  }
  m.box(black,0,.332,0,1.24,.253,3.66);
  return ends;
}

// Transverse roof sections from the hatch to the scuttle. Each spans the
// painted rail, the window seals, and half of the curved roof or screen.
function greenhouse(m, panes, paint, edges) {
  const zList = edges[0].map(p=>p[2]);
  const profile = [
    [-1.76,1.02,.788],[-1.54,1.109,.758],[-1.31,1.23,.715],[-1.09,1.342,.67],
    [-.84,1.417,.643],[-.70,1.451,.628],[-.56,1.47,.621],[-.34,1.491,.621],
    [-.22,1.496,.624],[0,1.49,.631],[.14,1.472,.642],[.22,1.44,.65],
    [.35,1.366,.683],[.54,1.224,.721],[.76,1.041,.756],[.92,.93,.802]];
  for (const [index,side] of sides.entries()) {
    const out = [side,0,0], edge = edges[index];
    const rows = profile.map(([z,height,w],i) => {
      const j = Math.max(1,zList.findIndex(v=>v>=z));
      const a = edge[j-1], b = edge[j], t = (z-a[2])/(b[2]-a[2]);
      const sill = a.map((v,k)=>mix(v,b[k],t));
      const end = !i || i===profile.length-1;
      const rail = end?sill:[side*w,height-.054,z];
      const between = f => sill.map((v,k)=>mix(v,rail[k],f));
      const top = end?sill[1]+.018:height;
      const rim = Math.abs(rail[0]);
      const pt = (x,y) => [side*x,y,z];
      return [sill,between(.073),between(.934),rail,
        pt(rim-.037,top-(end ? .019 : .018)),pt(rim-.07,top-(end ? .022 : .012)),
        pt(rim-.092,top-(end ? .025 : .009)),pt(.31,top-.005),pt(0,top)];
    });
    const band = (target,col,start,end,lo,hi,dir=up) =>
      target.panel(col,rows.slice(start,end+1).map(p=>p.slice(lo,hi+1)),dir,true);
    band(m,paint,0,3,0,3,out);
    band(m,black,3,15,0,1,out);
    // Continue the sill into the door cards. These also hide the wheel arches from inside.
    const inner = edge.map(([x,y,z])=>[x-side*.04,y-.02,z]);
    m.panel(black,[edge,inner],up);

    m.panel(graphite,[inner,inner.map(([x,,z])=>[x,.36,z])],[-side,0,0]);
    band(m,black,3,15,2,3,out);
    for (const [i,j] of [[3,4],[7,8],[14,15]]) band(m,black,i,j,1,2,out);
    for (const [i,j] of [[4,7],[8,14]]) band(panes,glass,i,j,1,2,out);
    band(m,paint,0,15,3,5,[side,1,0]);
    band(m,black,0,15,5,6);
    for (const [i,j] of [[0,1],[5,6],[10,11],[14,15]]) band(m,black,i,j,6,8);
    band(panes,glass,1,5,6,8);
    band(m,graphite,6,10,6,8);
    band(panes,glass,11,14,6,8);
    // Seal off the small gap between each screen and the bonnet / tail.
    for (const i of [0,rows.length-1]) {
      const p = rows[i], z = p[0][2], y = p[0][1], w = Math.abs(p[0][0]);
      const drop = .026*Math.exp(-(((Math.abs(z)-axle)/.48)**2));
      const base = [[w,y],[w-.061,y-.006],[w-.168,y-drop],[w-.218,y+.002-drop],[.28,y+.018-drop],[0,y+.025-drop]];
      m.panel(paint,[base.map(([x,h])=>[side*x,h,z]),p.slice(3)],[0,0,z]);
    }
    // The mirror stalk and tapered housing.
    const pod = (x,h,d) => [[-.96,-.45],[-.68,.7],[0,1],[.82,.68],[1,-.24],[.72,-.88],[-.62,-.85]]
      .map(([a,b])=>[side*x,.999+b*h,.646+a*d-(x-.9)*.41]);
    const root=pod(.845,.046,.068), mid=pod(.97,.065,.079), tip=pod(1.044,.038,.051);
    m.box(graphite,side*.812,.964,.646,.143,.044,.074);
    m.panel(graphite,[close(root),close(mid),close(tip)],null,true);
    m.cap(graphite,tip,out);
    m.cap(black,root,[-side,0,0]);
    m.cap(steel,[[.87,.97],[.88,1.027],[.98,1.036],[1.024,1.014],[1.018,.976],[.982,.963]]
      .map(([x,y])=>[side*x,y,.561-(x-.90)*.41]),back);
  }
}

function wheels(m) {
  const {panel,cap,box} = m;
  for (const s of sides) for (const end of sides) {
    const z = end*axle, axis = [s,0,0];
    const pt = (a,r,w) => [s*w,radius+r*Math.cos(a),z+r*Math.sin(a)];
    const ring = (r,w,n=28) => circle(n,a=>pt(a,r,w));
    const turn = (col,steps,n=28) => panel(col,steps.map(([r,w])=>{
      const loop = ring(r,w,n);
      return close(s<0 ? loop.reverse() : loop);
    }),null,true);
    turn(rubber,[[.239,.659],[.307,.659],[.339,.675],[radius,.705],[radius,.87],[.34,.891],[.319,.909],[.284,.916],[.249,.907]]);
    cap(black,ring(.24,.659),[-s,0,0]);
    turn(graphite,[[.25,.909],[.239,.912],[.228,.9],[.228,.825]]);
    turn(alloy,[[.249,.91],[.243,.915],[.237,.911]]);
    cap(black,ring(.231,.824),axis);
    cap(steel,ring(.183,.856,20),axis);
    turn(graphite,[[.184,.857],[.165,.859]],20);
    box([.87,.075,.009],s*.872,.357,z-.145,.029,.153,.069);
    for (let i=0;i<5;i++) {
      const a = tau*i/5;
      // Split spokes, machined outer face over a darker inset.
      for (const d of sides) {
        const blade = (w,thickness) => [[.044,.0],[.115,.022],[.24,.219],[.24,.219+thickness],[.108,.022+1.6*thickness],[.044,2.1*thickness]]
          .map(([r,t])=>pt(a+d*t,r,w+.021*(r/.24)));
        panel(graphite,[blade(.872,.102),blade(.88,.102)],null);
        cap(alloy,blade(.882,.102),axis);
      }
      cap(black,circle(6,t=>add(pt(a,.046,.913),[0,.008*Math.cos(t),.008*Math.sin(t)])),axis);
    }
    turn(graphite,[[.06,.88],[.058,.91]],14);
    cap(steel,ring(.058,.91,14),axis);
    cap(black,ring(.031,.915,12),axis);
    cap(alloy,ring(.019,.918,10),axis);
  }
}


// Personalised plate in raised strokes. Read from outside either end.
function plate(m, end, y) {
  const z = end*2.236;
  m.box(black,0,y,z,.404,.119,.022);
  m.box(alloy,0,y,z+end*.014,.387,.101,.012);
  const strokes = {
    I:[[0,0,2,0],[1,0,1,4],[0,4,2,4]],
    N:[[0,0,0,4],[0,4,2,0],[2,0,2,4]],
    V:[[0,4,1,0],[1,0,2,4]],
    3:[[0,0,2,0],[2,0,2,4],[0,4,2,4],[.3,2,2,2]],
    9:[[0,0,2,0],[2,0,2,4],[2,4,0,4],[0,4,0,2],[0,2,2,2]],
    6:[[2,4,0,4],[0,4,0,0],[0,0,2,0],[2,0,2,2],[2,2,0,2]]
  };
  for (const [i,key] of [..."INV3996"].entries()) {
    const segments = strokes[key];
    for (const [a,b,c,d] of segments) {
      const w = .005/Math.hypot(c-a,d-b);
      const p = (x,h,t) => [end*((i-3)*.049+(i<3?-.01:.01)+(x-1)*.014+t*(d-b)*w),y+(h-2)*.016-t*(c-a)*w,z+end*.024];
      m.cap(black,[p(a,b,1),p(a,b,-1),p(c,d,-1),p(c,d,1)],[0,0,end]);
    }
  }
}

function bumpers(m,paint) {
  const {panel,cap,box} = m;
  const darkRed = [.20,.007,.009];
  for (const end of sides) {
    const front=end>0, axis=[0,0,end], top=front ? .755 : .919;
    // Wrap around the otherwise square ends, with a proud bumper and a tucked lower lip.
    const stations = [[-.832,2.005],[-.746,2.139],[-.662,2.176],[-.46,2.201],[0,2.216],
      [.46,2.201],[.662,2.176],[.746,2.139],[.832,2.005]];
    const band = (y,offset,w=1) => stations.map(([x,z])=>[x*w,y,end*(z+offset)]);
    const rim = [band(.18,-.036),band(.238,0),band(.293,-.013),band(.49,-.021),
      band(.566,.002),band(top-.022,-.042,.976),band(top,-.068,.95),band(top,-.118,.93)];
    panel(paint,rim.slice(0,3),axis,true);
    panel(paint,rim.slice(2,5),axis,true);
    panel(paint,rim.slice(4),[0,1,end],true);
    panel(black,[band(.163,-.029,1.018),band(.183,.018,1.012),band(.208,.015,1.008)],axis);
    for (const idx of [0,stations.length-1]) {
      const side = idx===0 ? -1 : 1;
      const seam = rim.map(row=>row[idx]);
      panel(paint,[seam,seam.map(([x,y,z])=>[x*.98,Math.max(y,.219),z-.09*end])],[side,0,0]);
      cap(black,[[.854,.163,1.976],[.85,.183,2.023],[.847,.208,2.02],[.799,.218,1.81],[.81,.163,1.793]].map(([x,y,z])=>[side*x,y,z*end]),[side,0,0]);
    }
    panel(black,[band(.163,-.029,1.018),band(.163,-.212,.965)], [0,-1,0]);
    for (const side of sides) {
      // Projectors and the hooked running light sit just inside a smoked lens.
      const draw = (col,pts,depth) => {
        const ptsAt = z => pts.map(([x,y])=>[side*x,y,end*z]);
        const face = ptsAt(depth);
        cap(col,face,axis);
        const deep = ptsAt(2.13);
        face.forEach((p,i)=>{
          const j=(i+1)%face.length;
          if (p[0] || face[j][0]) panel(col,[[p,face[j]],[deep[i],deep[j]]],null);
        });
      };
      const wrap = (col,pts) => {
        const path = pts.map(([x,y,h,z])=>[[side*x,y,end*z],[side*x,y+h,end*z]]);
        panel(col,path,axis);
        const border = [...path.map(p=>p[0]),...path.map(p=>p[1]).reverse()];
        const pathToJoin = border[0][0] ? close(border) : border;
        panel(col,[pathToJoin,pathToJoin.map(([x,y,z])=>[x*.96,y,z-end*.059])],null);
      };
      if (front) {
        draw(black,[[0,.273],[.437,.273],[.36,.535],[0,.535]],2.219);
        for (let i=0;i<5;i++) {
          const y=.303+.044*i;
          draw(graphite,[[0,y],[.422-i*.013,y],[.415-i*.013,y+.014],[0,y+.014]],2.224);
        }
        draw(graphite,[[.455,.27],[.694,.247],[.701,.517],[.555,.509]],2.208);
        draw(black,[[.486,.291],[.665,.275],[.683,.491],[.561,.478]],2.214);
        for (let i=0;i<3;i++) {
          const y=.315+i*.052;
          draw(steel,[[.514+i*.02,y],[.66,y-.014],[.66,y],[.521+i*.02,y+.014]],2.218);
        }
        wrap(black,[[0,.61,.061,2.218],[.28,.603,.081,2.208],[.40,.573,.128,2.205],[.65,.564,.155,2.178],[.74,.604,.11,2.168],[.829,.65,.066,2.066]]);
        wrap(ice,[[.291,.654,.018,2.221],[.378,.669,.021,2.218],[.66,.688,.021,2.19],[.738,.685,.021,2.181],[.82,.691,.012,2.085]]);
        wrap(ice,[[.361,.601,.014,2.22],[.41,.58,.014,2.212],[.64,.574,.014,2.187],[.72,.613,.013,2.189],[.74,.633,.055,2.18]]);
        for (const x of [.463,.576]) {
          const z=2.27-x*.132;
          const lens = (r,d) => circle(10,a=>[side*(x+r*Math.cos(a)),.633+r*Math.sin(a),z+d]);
          cap(steel,lens(.045,0),axis);
          cap([.55,.82,1],lens(.033,.005),axis);
          cap(ice,lens(.019,.01),axis);
        }
        // Small extractor behind each front wheel, cut back towards the sill.
        cap(graphite,[[.60,.655],[.796,.69],[.76,.508]].map(([z,y])=>[side*.894,y,z]),[side,0,0]);
        cap(black,[[.64,.647],[.78,.668],[.748,.551]].map(([z,y])=>[side*.9,y,z]),[side,0,0]);
      } else {
        wrap(black,[[0,.653,.181,2.218],[.46,.667,.177,2.208],[.653,.678,.167,2.19],[.748,.718,.126,2.149],[.833,.776,.068,2.027]]);
        wrap(darkRed,[[0,.738,.065,2.226],[.45,.73,.084,2.219],[.65,.705,.109,2.201],[.748,.731,.095,2.158],[.832,.786,.039,2.038]]);
        wrap(red,[[0,.769,.019,2.231],[.45,.764,.034,2.226],[.646,.768,.032,2.211],[.745,.782,.029,2.168],[.828,.807,.014,2.057]]);
        for (let i=0;i<3;i++) {
          const x=.427+i*.079;
          draw(red,[[x,.699],[x+.045,.699],[x+.077,.747],[x+.028,.747]],2.227);
        }
        draw(black,[[0,.212],[.718,.212],[.65,.353],[.41,.37],[.342,.41],[0,.41]],2.219);
        wrap(darkRed,[[.48,.439,.04,2.197],[.67,.429,.04,2.173]]);
        wrap(red,[[.49,.448,.022,2.20],[.66,.438,.022,2.178]]);
        const pipe = (r,z) => circle(16,a=>[side*.551+r*Math.cos(a),.295+r*.74*Math.sin(a),-z]);
        panel(steel,[close(pipe(.093,2.21)),close(pipe(.09,2.248))],null,true);
        cap(alloy,pipe(.09,2.248),axis);
        cap(black,pipe(.078,2.252),axis);
        for (const x of [.13,.29]) box(graphite,side*x,.235,-2.235,.019,.136,.082);
      }
    }
    // A paired chevron on the grille and tail.
    const y=front ? .641 : .76;
    box(black,0,y,end*2.231,.134,.066,.014);
    for (const s of sides) cap(alloy,[[0,-.022],[.033,.021],[.058,.021],[.022,-.022]].map(([x,h])=>[s*x,y+h,end*2.241]),axis);
    plate(m,end,front ? .395 : .531);
  }
  const spoiler = [-.77,-.65,-.42,0,.42,.65,.77].map(x=>{
    const y=1.022-.048*(x/.77)**2, z=-2.154+.087*x*x;
    return [[x,y-.067,z+.145],[x,y,z],[x,y-.028,z-.008],[x,y-.089,z+.061]];
  });
  panel(graphite,spoiler,null);
  cap(graphite,spoiler[0],[-1,0,0]);
  cap(graphite,spoiler.at(-1),[1,0,0]);
}

// Two bucket seats, trimmed door cards and a right-hand dashboard.
// No textures, fonts, lights or external files are needed.
function cabin(m) {
  const {panel,cap,solid,box}=m;
  const glow=[.05,1.06,1.25];
  const rect = (x,y,z,w,h,b) => [[-w+b,-h],[w-b,-h],[w,-h+b],[w,h-b],
    [w-b,h],[-w+b,h],[-w,h-b],[-w,-h+b]].map(([u,v])=>[x+u,y+v,z]);
  const pad = (c,x,y,z,w,h,d,b) => solid(c,rect(x,y,z-d,w,h,b),rect(x,y,z+d,w,h,b));
  box(black,0,.485,-.11,1.57,.094,2.13);
  box(graphite,0,.714,-1.212,1.538,.482,.86);
  for (let i=-3;i<=3;i++) box(black,i*.032,.958,-1.39,.014,.012,.185);
  box(black,0,.705,.937,1.525,.344,.077);
  for (const s of sides) {
    const x = s*.38;
    pad(leather,x,.76,.005,.261,.11,.235,.041);
    const row = (y,z,w) => [[-w,.075],[-w+.045,.103],[-w+.084,.045],[0,.032],[w-.084,.045],[w-.045,.103],[w,.075],[w,-.042],[-w,-.042]]
      .map(([u,v])=>[x+u,y,z+v]);
    const seat = [row(.782,-.138,.25),row(.948,-.172,.25),row(1.142,-.214,.229),row(1.196,-.233,.182)];
    panel(tan,seat.map(close),null);
    cap(leather,seat.at(-1),up);
    for (let i=0;i<3;i++) panel(leather,seat.slice(i,i+2).map(q=>q.slice(2,5).map(p=>add(p,[0,0,.006]))),forward);
    for (const t of sides) box(steel,x+t*.072,1.221,-.226,.016,.068,.016);
    pad(tan,x,1.278,-.232,.134,.065,.058,.028);
    pad(graphite,x,1.278,-.173,.114,.054,.012,.023);
    box(tan,s*.731,.832,.011,.062,.11,1.478);
    box(black,s*.685,.818,.02,.052,.033,.673);
    box(alloy,s*.693,.87,.256,.032,.017,.162);
  }
  box(graphite,0,.699,.068,.227,.31,1.169);
  pad(black,0,.866,.24,.094,.012,.17,.009);
  box(steel,0,.907,.217,.034,.103,.034);
  pad(leather,0,.944,.217,.032,.032,.044,.014);
  // Padded dash top, satin strip, horizontal vents and centre display.
  pad(graphite,0,.883,.67,.72,.101,.05,.036);
  const cowl = (w,h,z) => [[-w,h-.029,z],[-.44,h-.005,z],[0,h,z],[.44,h-.005,z],[w,h-.029,z]];
  panel(graphite,[cowl(.72,.984,.712),cowl(.731,.896,.908)],up);
  box(black,0,.828,.795,1.462,.114,.202);
  box(black,0,1.404,.238,.032,.084,.039);
  pad(graphite,0,1.353,.224,.12,.033,.018,.016);
  pad(steel,0,1.353,.203,.111,.026,.006,.012);
  box(tan,0,.898,.618,1.46,.117,.016);
  box(steel,0,.956,.602,1.46,.012,.013);
  for (const x of [-.643,.643,.28]) {
    const w=x===.28 ? .245 : .121;
    pad(black,x,.915,.6,w/2,.028,.012,.012);
    for (const y of [.907,.924]) box(steel,x,y,.581,w*.87,.005,.008);
  }
  pad(black,0,.984,.588,.144,.089,.019,.016);
  pad([.009,.032,.063],0,.984,.563,.133,.078,.004,.008);
  for (let i=0;i<5;i++) {
    box(i===1?glow:steel,-.084,.932+.025*i,.556,.054,.007,.002);
    box(i===2?tan:steel,.008+i*.021,.959,.555,.012,.027+.013*i,.002);
  }
  // Pedals, binnacle and column use the same lateral datum as the driver.
  const [x,y,z] = wheel;
  for (const [dx,w] of [[-.104,.061],[.024,.102]]) {
    box(black,x+dx,.669,.831,.018,.145,.02);
    pad(alloy,x+dx,.629,.806,w/2,.054,.012,.008);
    for (const yy of [.601,.626,.651]) box(graphite,x+dx,yy,.792,w*.78,.007,.003);
  }
  pad(black,x,1.004,.609,.192,.097,.049,.051);
  for (const s of sides) {
    const cx=x+s*.088;
    const dial = (a,r,d) => [cx+r*Math.cos(a),1.016+r*Math.sin(a),d];
    cap(steel,circle(20,a=>dial(a,.075,.552)),back);
    cap(black,circle(20,a=>dial(a,.069,.549)),back);
    for (let i=0;i<=12;i++) {
      const a=(i-2)*Math.PI/8;
      cap(i<2 ? red : ice,[dial(a,.054,.546),dial(a+.06,.054,.546),dial(a+.06,.065,.546),dial(a,.065,.546)],back);
    }
    const a=s>0?3.4:2.3;
    cap(glow,[dial(a-1.57,.005,.543),dial(a,.057,.543),dial(a+1.57,.005,.543)],back);
  }
  box(black,x,y-.05,.529,.085,.108,.234);
  box(graphite,x,y+.033,.469,.401,.019,.022);
  // The top of the wheel leans towards the windscreen.
  const point = (u,v,f) => [x+u,y+.9*v-.436*f,z+.436*v+.9*f];
  const hoop = (r,d)=>close(circle(24,a=>point(r*Math.cos(a),Math.max(-.137,r*Math.sin(a)),d)));
  panel(black,[[.166,0],[.159,-.014],[.14,-.014],[.132,.001],[.14,.017],[.159,.017],[.166,0]].map(([r,d])=>hoop(r,d)),null,true);
  for (const s of sides) {
    const spoke=[[.036,.028],[.14,.02],[.138,-.009],[.05,-.031]];
    cap(steel,spoke.map(([u,v])=>point(s*u,v,-.006)),back);
    cap(graphite,spoke.map(([u,v])=>point(s*u*.937,v*.64,-.01)),back);
    for (let i=0;i<3;i++) cap(alloy,circle(6,a=>point(s*(.078+i*.017)+.004*Math.cos(a),.004*Math.sin(a),-.012)),back);
    cap(steel,[[.034,-.02],[.048,-.03],[.025,-.131],[.009,-.131]].map(([u,v])=>point(s*u,v,0)),back);
  }
  pad(graphite,x,y,z-.013,.065,.052,.021,.026);
  for (const s of sides) cap(alloy,[[0,-.011],[.014,.01],[.027,.01],[.01,-.011]].map(([u,v])=>point(s*u,v,-.042)),back);
  panel(tan,[[.163,-.016],[.139,-.016],[.13,0],[.139,.019],[.16,.019],[.168,0],[.163,-.016]]
    .map(([r,d])=>[point(-.006,r,d),point(.006,r,d)]),null);
}
export function bassGT(paint = [.004,.274,.336]) {
  const m = mesh(), panes = mesh();
  const edges = bodywork(m,paint);
  greenhouse(m,panes,paint,edges);
  wheels(m);
  bumpers(m,paint);
  cabin(m);
  return [m.finish({roughness:.36}),panes.finish({roughness:.19,opacity:.34})];
}
