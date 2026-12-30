// Bass GT: a light two-door coupe by another agent (Codex, pull request 2153). Inverloch has one, to drive (Ash, 30 December 2026: "Change just one car so I can see it"):
// town3d/service-vehicles.mjs hands it to the page. tools/inverloch/bass-gt/ has its tests and a page to look at it in. No registration or scene side effects.
// Local metres like townCarPart in app.html. Y is up, +Z is forward, -X is the driver's right.
const sides = [-1, 1], tau = 2 * Math.PI;
const scale = (v, k) => v.map(x => x * k);
const add = (a, b) => a.map((x, i) => x + b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const unit = v => scale(v, 1 / Math.hypot(...v));
const cross = ([x,y,z], [u,v,w]) => [y*w-z*v, z*u-x*w, x*v-y*u];
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const black = [0.007,0.009,0.014], rubber = [0.017,0.019,0.024], graphite = [0.034,0.044,0.057];
const steel = [0.17,0.21,0.25], alloy = [0.56,0.61,0.63], ice = [1.7,2.2,2.4];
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
  function finish(options) {
    return {positions:Float32Array.from(positions), normals:Float32Array.from(normals),
      colors:Float32Array.from(colors), color:[1,1,1], doubleSide:true, ...options};
  }
  return {face, panel, cap, finish, offset: () => colors.length};
}

const axle = 1.335, radius = .345;
const wheel = [-.38,1,.4];
// Matches the town sedan's TOWN_DRIVES[0] and C.seat. The column and wheel are built in.
// The roof tapers at the side. Allow the town to scale tall hair and hats down a little sooner.
export const driver = {at:[-.38,-.30,.005], wheel, cushion:.87, dash:.64, bring:false, room:1.745};

export const paints = {
  Inlet:"#0e9ca9", Pacific:"#1253cf", Midnight:"#122445", Eucalyptus:"#13714d",
  Lime:"#a5cc27", Saffron:"#f6b713", Ember:"#ed541b", Racing:"#cb1428",
  Mulberry:"#781f49", Violet:"#7149bf", Coral:"#fc7f96", Sand:"#d1ae80",
  Pearl:"#f7f7f4", Silver:"#a5b1b9", Graphite:"#424d59", Onyx:"#161a22"
};

function rect(m, col, x, y, z, w, h, dir = back) {
  m.cap(col, [[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]], dir);
}

// Only the waist follows the wheel arches. The bonnet and roof use their own,
// much shorter profiles. Each entry is [distance forward, half width, height].
const profile = [
  [-2.18,.756,.937],[-1.96,.86,.977],[-1.76,.91,1.005],[-axle,.94,1.024],
  [-.92,.902,.983],[-.29,.88,.952],[.2,.884,.933],[.92,.908,.917],
  [axle,.94,.923],[1.76,.91,.896],[1.96,.86,.857],[2.18,.756,.786]
];

function shell(m, panes, paint, far) {
  const {panel,cap,face} = m;
  for (const s of sides) {
    const out = [s,0,0];
    const rows = profile.map(([z,w,y]) => [
      [s*w,y-.118,z], [s*(w-.018),y-.038,z], [s*(w-.087),y,z], [0,y+.02,z]
    ]);
    const waist = i => rows[i][0], sill = i => rows[i][2];
    if (far) {
      const outline = [0,2,3,4,5,6,7,9,11].map(i => {
        // Keep the taper inside the tyres where the simplified sides have no arches.
        const [x,y,z] = waist(i);
        const w = Math.min(Math.abs(x),.894);
        return [[s*(w-.052),.218,z],[s*w,y,z],sill(i)];
      });
      panel(paint,outline,out,true);
    } else {
      panel(paint,rows.map(r=>r.slice(0,3)),[s,1,0],true);
      // A single inner panel serves both arches without lining each cutout.
      panel(black,[-1.8,1.8].map(z=>[[s*.628,.218,z],[s*.628,.771,z]]),out);
      for (const i of [3,8]) {
        const centre = profile[i][0];
        const arc = Array.from({length:7},(_,j)=>{
          const a = j*Math.PI/6;
          return [s*(.9+.039*Math.sin(a)),radius+.387*Math.sin(a),centre-.387*Math.cos(a)];
        });
        arc.unshift([s*.891,.218,centre-.415]);
        arc.push([s*.891,.218,centre+.415]);
        for (const end of [-1,1]) {
          const run = end<0 ? arc.slice(0,5) : arc.slice(4).reverse();
          cap(paint,[waist(i+end),...run,waist(i)],out);
        }
      }
      const strip = (i,w) => [[s*w,.218,profile[i][0]],waist(i)];
      for (const run of [[strip(0,.742),strip(1,.836),strip(2,.891)],
                         [strip(4,.891),strip(5,.848),strip(6,.852),strip(7,.891)],
                         [strip(9,.891),strip(10,.836),strip(11,.742)]]) {
        panel(paint,run,out,true);
      }
      cap(black,[[.913,.186,-.917],[.913,.186,.918],[.9,.248,.918],[.9,.276,-.917]].map(([x,y,z])=>[s*x,y,z]),out);
      for (const [z,w,h] of [[-.704,.907,.855],[.824,.917,.801]]) {
        panel(black,[[s*(w-.017),.255],[s*w,h],[s*(w-.044),h+.093]].map(([x,y])=>
          [[x,y,z-.006],[x,y,z+.006]]),out);
      }
      cap(alloy,[[-.626,.796],[-.443,.796],[-.421,.819],[-.60,.819]].map(([z,y])=>[s*.9,y,z]),out);
      face(graphite,[s*.91,.676,.76],[s*.895,.641,.565],[s*.91,.494,.751],out);
    }
    // Bonnet and boot run right to the bases of the screens.
    for (const indices of far ? [[0,2],[7,9,11]] : [[0,1,2],[7,8,9,10,11]]) {
      panel(paint,indices.map(i=>rows[i].slice(2)),up,true);
    }
    for (const i of [0,11]) {
      const z=profile[i][0], dir=[0,0,z];
      const end=far ? [waist(i),sill(i),rows[i][3]] : rows[i];
      cap(paint,[[s*(far ? .704 : .742),.218,z],...end,[0,.218,z]],dir);
    }

    // The dark roof has a painted rail. A single pane spans each side window.
    const rail = [[-.92,.675,1.342],[-.55,.628,1.444],[-.29,.627,1.471],[.2,.65,1.441]]
      .map(([z,w,y])=>[s*w,y,z]);
    const top = [sill(2), ...rail, sill(7)];
    const centres = [rows[2][3], [0,1.38,-.92], [0,1.478,-.55],
      [0,1.495,-.29], [0,1.49,.2], rows[7][3]];
    const bands = top.map(([x,y,z],i)=>[[x,y,z],[x-s*.059,y+((i===0||i===5) ? .002 : .019),z],centres[i]]);
    panel(paint,bands.map(r=>r.slice(0,2)),[s,1,0],true);
    const roof = (target,col,ids)=>target.panel(col,ids.map(i=>bands[i].slice(1)),up,true);
    roof(m,graphite,[2,3,4]);
    roof(panes,glass,[0,1,2]);
    roof(panes,glass,[4,5]);
    cap(paint,[sill(2),sill(3),sill(4),rail[0]],out);
    panes.cap(glass,[rail[0],sill(4),sill(5),rail[2],rail[1]],out);
    panes.cap(glass,[rail[2],sill(5),sill(6),sill(7),rail[3]],out);
    if (far) continue;
    panel(black,[sill(5),rail[2]].map(([x,y,z])=>[[x+s*.009,y,z-.041],[x+s*.009,y,z+.045]]),out);
    panel(black,[rail[3],sill(7)].map(([x,y,z])=>[[x+s*.01,y,z],[x+s*.009,y,z-.063]]),out);
    // Wing mirrors with a silver face towards the driver.
    const pod=(z,w)=>[[.748,.958],[1.011,.947],[1.038,1.032],[.831,1.064]]
      .map(([x,y])=>[s*x,y,z-w*(x-.75)]);
    const a=pod(.641,.32), b=pod(.75,.34);
    panel(graphite,[close(a),close(b)],null);
    cap(graphite,b,forward);
    cap(steel,a,back);
  }
  // Lower floor and the short aprons either side of each wheel.
  for (const [a,b,w] of far ? [[-2.18,2.18,.741]] :
    [[-2.18,-1.75,.748],[-1.75,-.92,.628],[-.92,.92,.858],[.92,1.75,.628],[1.75,2.18,.748]]) {
    panel(black,[[[-w,.218,a],[w,.218,a]],[[-w,.218,b],[w,.218,b]]],[0,-1,0]);
  }
}

function wheels(m, far) {
  for (const s of sides) for (const end of sides) {
    const out=[s,0,0], z=end*axle;
    const pt=(a,r,x)=>[s*x,radius+r*Math.cos(a),z+r*Math.sin(a)];
    const ring=(r,x,n=far?8:12)=>circle(n,a=>pt(a,r,x));
    const tread=ring(radius,.911);
    m.panel(rubber,[close(ring(radius,.686)),close(tread)],null,true);
    m.cap(rubber,tread,out);
    if (far) {
      m.cap(steel,ring(.205,.919,6),out);
      continue;
    }
    // Flat spokes and one narrow rim stand in for the machined wheel.
    m.panel(alloy,[close(ring(.251,.92,10)),close(ring(.228,.92,10))],out);
    m.cap([.85,.057,.006],[[.093,-.18],[-.06,-.18],[-.073,-.123],[.096,-.12]]
      .map(([y,d])=>[s*.916,y+radius,z+d]),out);
    for (let i=0;i<5;i++) {
      const a=i*tau/5;
      for (const t of sides) m.face(alloy,pt(a-.39,.037,.926),pt(a+.39,.037,.926),pt(a+t*.191,.246,.925),out);
    }
    m.cap(steel,ring(.052,.931,4),out);
  }
}

// Lettering is reserved for the close view.
function plate(m,end,y) {
  const z=end*2.222;
  rect(m,alloy,0,y,z,.39,.108,[0,0,end]);
  const strokes = {
    I:[[1,0,1,4]],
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
      const p = (x,h,t) => [end*((i-3)*.049+(i<3?-.01:.01)+(x-1)*.014+t*(d-b)*w),y+(h-2)*.016-t*(c-a)*w,z+end*.008];
      m.cap(black,[p(a,b,1),p(a,b,-1),p(c,d,-1),p(c,d,1)],[0,0,end]);
    }
  }
}

// Separate the constant trim from the small set of faces whose colour can change.
function trim(m, far) {
  for (const s of sides) {
    const draw=(col,outline,z)=>m.cap(col,outline.map(([x,y])=>[s*x,y,z]),[0,0,z]);
    draw(black,[[0,.594],[.625,.567],[.732,.627],[.736,.721],[.376,.692],[0,.662]],2.193);
    draw(ice,[[.312,.654],[.695,.68],[.729,.707],[.379,.682]],2.202);
    draw(black,[[0,.247],[.703,.247],[.663,.465],[.375,.523],[0,.524]],2.194);
    draw(black,[[0,.66],[.589,.669],[.746,.713],[.746,.839],[0,.821]],-2.193);
    draw([.59,.008,.006],[[0,.744],[.717,.769],[.717,.81],[0,.779]],-2.201);
    draw(graphite,[[0,.21],[.739,.21],[.669,.34],[.32,.4],[0,.4]],-2.196);
    if (far) continue;
    for (const x of [.456,.559]) draw(ice,[[x-.032,.6],[x+.026,.611],[x+.033,.657],[x-.024,.649]],2.206);
    draw(steel,[[.431,.248],[.466,.248],[.553,.489],[.523,.496]],2.205);
    for (const y of [.329,.408]) {
      draw(graphite,[[0,y],[.436-(y-.3)*.39,y],[.426-(y-.3)*.39,y+.016],[0,y+.016]],2.204);
      draw(steel,[[.551,y],[.664,y-.013],[.66,y],[.556,y+.014]],2.206);
    }
    draw(black,[[.079,.716],[.079,.802],[0,.802],[0,.716]],-2.209);
    for (const [y,z] of [[.634,2.214],[.76,-2.215]]) {
      draw(alloy,[[0,y-.021],[.032,y+.023],[.054,y+.023],[.02,y-.021]],z);
    }
    for (const [r,z,col] of [[.092,-2.21,alloy],[.068,-2.218,black]])
      draw(col,circle(8,a=>[.54+r*Math.cos(a),.304+.69*r*Math.sin(a)]),z);
    draw(black,[[.228,.179],[.259,.179],[.259,.33],[.228,.33]],-2.211);
    m.panel(graphite,[[0,1.012,-2.204],[s*.743,.981,-2.147]].map(([x,y,z])=>
      [[x,y-.06,z+.183],[x,y,z],[x,y-.029,z],[x,y-.067,z+.062]]),null);
  }
  if (!far) {
    plate(m,1,.389);
    plate(m,-1,.534);
  }
}

function interior(m) {
  const {cap, panel} = m;
  // Open, double-sided seat shells. The headrests are one tapered panel each.
  for (const s of sides) {
    const x=s*.38;
    const row=(y,z,w)=>[[x-w,y,z+.081],[x-w+.065,y,z],[x+w-.065,y,z],[x+w,y,z+.081]];
    panel(leather,[row(.87,.232,.245),row(.87,-.126,.25),row(1.189,-.198,.217)],forward);
    cap(tan,[[x-.15,1.189,-.198],[x+.15,1.189,-.198],[x+.114,1.364,-.24],[x-.114,1.364,-.24]],forward);
    const door=(h,w)=>[[s*w,h,-.981],[s*w,h,.891]];
    panel(graphite,[door(.481,.733),door(.951,.746)],[-s,0,0]);
    panel(tan,[door(.787,.721),door(.878,.721)],[-s,0,0]);
    rect(m,black,s*.627,.915,.599,.135,.043);
    rect(m,steel,s*.627,.921,.587,.121,.008);
  }
  rect(m,graphite,0,.74,-.947,1.55,.487);
  panel(black,[[[-.76,.496,-.95],[.76,.496,-.95]],[[-.76,.496,.92],[.76,.496,.92]]],up);
  // Centre tunnel, switch panel and dash.
  panel(graphite,[-.35,.631].map(z=>[[-.118,.502,z],[-.1,.865,z],[.1,.865,z],[.118,.502,z]]),up);
  panel(leather,[-.74,.74].map(x=>[[x,.525,.942],[x,.783,.637],[x,.978,.618],[x,.912,.918]]),back);
  rect(m,tan,0,.898,.61,1.468,.11);
  rect(m,black,.285,.92,.596,.25,.04);
  rect(m,black,0,.987,.583,.279,.169);
  for (let i=0;i<3;i++) rect(m,i===1?ice:steel,-.079,.956+.032*i,.572,.063,.009);
  for (let i=0;i<3;i++) rect(m,i===2?tan:steel,.012+i*.036,.983,.572,.021,.04+i*.016);
  rect(m,graphite,0,1.351,.22,.245,.07);
  rect(m,steel,0,1.351,.209,.222,.055);
  rect(m,black,0,1.413,.23,.032,.063);
  rect(m,black,0,.91,.207,.055,.093);
  rect(m,steel,0,.956,.194,.069,.036);
  const [x,y,z]=wheel;
  for (const [dx,w] of [[-.104,.06],[.024,.102]]) rect(m,alloy,x+dx,.634,.796,w,.108);
  rect(m,black,x,1.012,.56,.386,.169);
  for (const s of sides) {
    const cx=x+s*.089;
    const dial=(a,r,d)=>[cx+r*Math.cos(a),1.015+r*Math.sin(a),d];
    cap(steel,circle(8,a=>dial(a,.074,.55)),back);
    cap(black,circle(8,a=>dial(a,.061,.544)),back);
    m.face(ice,dial(0,.008,.538),dial(Math.PI,.008,.538),dial(s>0 ? .74 : 2.54,.067,.538),back);
  }
  // A narrow ring oriented to match the town's bent-arm pose.
  const point=(u,v)=>[x+u,y+.9*v,z+.436*v];
  const hoop=r=>close(circle(12,a=>point(r*Math.cos(a),Math.max(-.139,r*Math.sin(a)))));
  panel(black,[hoop(.168),hoop(.134)],back);
  for (const s of sides) {
    cap(steel,[[.03,.024],[.147,.019],[.143,-.01],[.04,-.033]].map(([u,v])=>point(s*u,v)),back);
    m.face(steel,point(s*.037,-.024),point(s*.052,-.032),point(s*.017,-.133),back);
  }
  rect(m,graphite,x,y,z-.023,.123,.096);
  m.face(alloy,[x-.026,y+.012,z-.032],[x,y-.016,z-.032],[x+.026,y+.012,z-.032],back);
}

const lampRanges = new WeakMap();
const dimAmber=[.061,.023,.009], amber=[3,.53,.003], tail=[.181,.004,.004], stop=[3,.028,.012];

function lights(m, far) {
  const start=m.offset();
  for (const side of [1,-1]) { // Oncoming traffic sees the driver's left on its right.
    for (const end of sides) {
      const y=end===1 ? .591 : .716;
      const dir=[0,0,end];
      // Wrap the lens onto the corner so the indicator is visible in profile.
      m.panel(dimAmber,(far ? [[.597,2.209],[.744,2.209]] : [[.604,2.209],[.744,2.209],[.839,2.025]]).map(([x,z])=>
        [[side*x,y,end*z],[side*x,y+.057,end*z]]),dir);
    }
  }
  const brake=m.offset();
  for (const side of sides) {
    for (let i=0;i<(far?1:3);i++) {
      const x=.342+i*.076, w=far ? .216 : .053;
      m.cap(tail,[[x,.684],[x+w,.684],[x+w+.029,.74],[x+.029,.74]].map(([u,v])=>[side*u,v,-2.209]),back);
    }
  }
  rect(m,tail,0,far ? .884 : .992,-2.211,.346,.028);
  return {start,brake,end:m.offset(),state:0};
}

// Pass elapsed milliseconds since the indicator was selected. No timer or per-frame
// allocation. A change returns true. Optional upload receives the colour array
// and the changed scalar range as [start, end), for partial buffer updates.
export function setLights(body, {left=false,right=false,hazards=false,brake=false}, elapsedMs=0, upload) {
  const lamps=lampRanges.get(body);
  if (!lamps) throw new TypeError("Expected the opaque part returned by bassGT()");
  const on=elapsedMs%800 < 400;
  const bits=(on && (left || hazards) ? 1 : 0) | (on && (right || hazards) ? 2 : 0) | (brake ? 4 : 0);
  if (lamps.state===bits) return false;
  const mid=(lamps.start+lamps.brake)/2;
  for (let i=lamps.start;i<lamps.end;i+=3) {
    const colour=i>=lamps.brake ? (brake?stop:tail) : (bits & (i<mid?1:2) ? amber : dimAmber);
    body.colors.set(colour,i);
  }
  upload?.(body.colors,lamps.start,lamps.end);
  lamps.state=bits;
  return true;
}

// Build either level on demand. Far cars use a single opaque mesh with tinted windows.
export function bassGT(paint=paints.Inlet, {far=false}={}) {
  if (typeof paint==="string") paint=[1,3,5].map(i=>(parseInt(paint.slice(i,i+2),16)/255)**2.2);
  const m=mesh(), panes=far?m:mesh();
  shell(m,panes,paint,far);
  wheels(m,far);
  trim(m,far);
  if (!far) interior(m);
  const lamps=lights(m,far);
  const body=m.finish({roughness:.36});
  lampRanges.set(body,lamps);
  return far ? [body] : [body,panes.finish({roughness:.19,opacity:.34})];
}
