// Ground-level collision in model metres. Authored guest shapes use their local transform.
function invCivicCollision(at, inPilot) {
  const dimensions = new Map(), owned = new WeakMap(), identity = (x,z) => [x,z];
  let hiddenCars = new Set();
  let wholeTown = false;
  const cells = new Map(), parked = new Map(), moved = new Map(), cell = v => Math.floor(v / 16), key = (a, b) => a * 65536 + b;
  let fencing = false, stamp = 0, made = 0, minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  const nearby = (x,z,r) => x+r >= minX && x-r <= maxX && z+r >= minZ && z-r <= maxZ
    && (cell(x-r) !== cell(x+r) || cell(z-r) !== cell(z+r) || cells.has(key(cell(x), cell(z))));
  const eachCell = (x0, z0, x1, z1, fn) => {
    for (let i = cell(x0); i <= cell(x1); i++)
      for (let j = cell(z0); j <= cell(z1); j++) fn(key(i, j));
  };
  function polygon(points) {
    const edges = [], xs = points.map(p => p[0]), zs = points.map(p => p[1]);
    const shape = { edges, x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs), stamp: 0 };
    if (points.tree) shape.tree = true;
    if (points.tall) shape.tall = true;
    if (points.thing) shape.thing = true;
    if (points.fence || fencing) shape.fence = true;
    made++;
    minX = Math.min(minX,shape.x0); maxX = Math.max(maxX,shape.x1);
    minZ = Math.min(minZ,shape.z0); maxZ = Math.max(maxZ,shape.z1);
    for (let i = 0; i < points.length; i++) {
      const [x, z] = points[i], [bx, bz] = points[(i + 1) % points.length];
      const dx = bx - x, dz = bz - z, len = Math.hypot(dx, dz);
      if (len) edges.push({ x, z, bx, bz, dx, dz, inv2: 1 / (len * len), nx: -dz / len, nz: dx / len });
    }
    eachCell(shape.x0, shape.z0, shape.x1, shape.z1, k => {
      if (!cells.has(k)) cells.set(k, new Set());
      cells.get(k).add(shape);
    });
    return shape;
  }
  function rectangle(x, z, h, width, length, transform) {
    const c = Math.cos(h), s = Math.sin(h);
    return polygon([[-1,-1], [1,-1], [1,1], [-1,1]].map(([i,j]) =>
      transform(x + i * width / 2 * c + j * length / 2 * s, z - i * width / 2 * s + j * length / 2 * c)));
  }
  const box = (x,z,h,w,l) => rectangle(x,z,h,w,l,at);
  const worldBox = (x,z,h,w,l) => rectangle(x,z,h,w,l,identity);
  // Small things don't stop you, on foot or driving: bins, poles, tables, seats, bollards, signs, pots (Ash, 28 December 2026: "Remove collision from all small objects like
  // bins, poles, tables. Not trees", and that morning "from any small signs, walk or drive. Like traffic lights, street lights, speed signs"). It goes by size, so a new one
  // needs nothing said: a post up to 80 cm in radius, or four corners up to 2.05 by 2.65 m (the biggest picnic table) that stand by themselves. Four that join on to more are a
  // piece of a fence or a wall, and stop you (unless their corners say `thing`: a table or a bin hard up against a wall). So do a car, somewhere the town's own model built (`firm`), and a big tree: ask for `plant`, or put `tree` on its corners, and say it's tall
  const THIN = .165, SMALL = .8, WIDE = 2.05, LONG = 2.65;
  const ring = (x,z,r,transform) => polygon(Array.from({ length: 12 }, (_,i) => { const a = i * Math.PI / 6; return transform(x + r * Math.cos(a), z + r * Math.sin(a)); }));
  function post(x,z,r,transform = at) {
    if (r <= THIN) return null;  // (a sign, a light or a stake isn't even kept)
    const B = ring(x,z,r,transform);
    B.post = true; B.small = r <= SMALL;
    return B;
  }
  // (tall: a tree over 8 m or so, which stops you. Small trees and bushes don't: see `loose`)
  function plant(x,z,r,transform = at,tall = false) {
    const B = ring(x,z,r,transform);
    B.post = B.tree = true;
    if (tall) B.tall = true;
    return B;
  }
  // The narrowest box round some edges: how wide, how long
  const boxed = edges => {
    let wide = Infinity, long = 0;
    for (const e of edges) {
      let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
      for (const p of edges) { const a = p.x*e.nx + p.z*e.nz, b = p.x*e.nz - p.z*e.nx; a0 = Math.min(a0,a); a1 = Math.max(a1,a); b0 = Math.min(b0,b); b1 = Math.max(b1,b); }
      if (a1-a0 < wide) { wide = a1-a0; long = b1-b0; }
    }
    return [wide,long];
  };
  const size = B => B.size ??= boxed(B.edges);
  // What's within `gap` of something, posts, trees and cars aside
  function beside(A,gap) {
    const found = new Set();
    const inside = (B,x,z) => { let odd = false; for (const e of B.edges) if ((e.z > z) !== (e.bz > z) && x-e.x < e.dx*(z-e.z)/e.dz) odd = !odd; return odd; };
    const off = (e,x,z) => { const t = Math.max(0, Math.min(1, ((x-e.x)*e.dx + (z-e.z)*e.dz)*e.inv2)); return Math.hypot(x-e.x-t*e.dx, z-e.z-t*e.dz); };
    const side = (e,x,z) => e.dx*(z-e.z) - e.dz*(x-e.x);
    const cross = (e,f) => side(e,f.x,f.z)*side(e,f.bx,f.bz) < 0 && side(f,e.x,e.z)*side(f,e.bx,e.bz) < 0;
    eachCell(A.x0-gap,A.z0-gap,A.x1+gap,A.z1+gap,k => {
      for (const C of cells.get(k) || []) {
        if (C === A || C.post || C.car || C.hidden || C.x0 > A.x1+gap || C.x1 < A.x0-gap || C.z0 > A.z1+gap || C.z1 < A.z0-gap || found.has(C)) continue;
        if (inside(C,A.edges[0].x,A.edges[0].z) || inside(A,C.edges[0].x,C.edges[0].z)
          || A.edges.some(e => C.edges.some(f => cross(e,f) || off(e,f.x,f.z) <= gap || off(f,e.x,e.z) <= gap))) found.add(C);
      }
    });
    return found;
  }
  // Whether something small stands by itself: it and all it joins on to are still that small. A panel, a rail or a board (up to 25 cm thick) joins on to whatever's too near it
  // to get between, 40 cm, so a fence with gaps at its posts is one fence. Anything else joins on only to what it touches, so a bin by a wall is still a bin. What you go through already (a fence, a garden bed)
  // doesn't count: a brick pier or a short end piece used to stop you by itself, with the fence it's on letting you through either side (Ash, 30 December 2026: "Some fences around town still have collision")
  function alone(B) {
    const group = [B];
    let edges = B.edges;
    for (const A of group) {
      const [wide,long] = size(A);
      for (const C of beside(A, wide <= .25 && long > .6 ? .4 : .02)) {
        if (group.includes(C) || through(C)) continue;
        if (C.firm || C.edges.length !== 4) return false;
        edges = edges.concat(C.edges);
        const [w,l] = boxed(edges);
        if (w > WIDE || l > LONG) return false;
        group.push(C);
      }
    }
    return true;
  }
  // Fences don't stop anybody, on foot or driving (Ash, 29 December 2026: "Remove collision from fences"). One says so on its corners (`fence`), or is made inside asFence, as everything the kit's `fence` draws
  // is. The older ones, each drawn by hand, are in a list of their middles (`fences`: [x, z, x, z ...] to 10 cm, town3d/inverloch-fences.mjs). A house's walls, bush, and a rail at a drop still stop you
  // Nor do low things on the ground, garden beds or the edge of the bush (`low`: a log, a planter, a tussock bed with flagpoles in it), nor a small tree or a bush (Ash, 29 December 2026: "remove collison from
  // flagpoles", "from these sorts of things on the ground", "from small trees and bushes"). A tree over 8 m or so does (`big`). All three lists are of middles, in the same file
  let listed = null, lows = null, bigs = null;
  const near = (list,B) => {
    const x = (B.x0+B.x1)/2, z = (B.z0+B.z1)/2, i = Math.round(x), j = Math.round(z);
    for (let a = i-1; a <= i+1; a++) for (let b = j-1; b <= j+1; b++) for (const q of list.get(key(a,b)) || []) if (Math.abs(q[0]-x) < .11 && Math.abs(q[1]-z) < .11) return true;
    return false;
  };
  const inList = B => (!B.post && size(B)[0] <= .32 && near(listed,B)) || near(lows,B);
  const through = B => B.fence ?? (listed ? B.fence = inList(B) : false);
  const placed = list => { const M = new Map(); for (let i = 0; i+1 < list.length; i += 2) { const k = key(Math.round(list[i]),Math.round(list[i+1])); if (!M.has(k)) M.set(k,[]); M.get(k).push([list[i],list[i+1]]); } return M; };
  const fences = (list, low = [], big = []) => { made++; listed = placed(list); lows = placed(low); bigs = placed(big); };
  const asFence = fn => { const was = fencing; fencing = true; try { return fn(); } finally { fencing = was; } };
  // (worked out the first time you get to it, once everything's there, and again only if something has come or gone since)
  const loose = B => {
    if (B.car) return false;
    if (B.tree) return !(B.tall ?? (bigs && (B.tall = near(bigs,B))));
    if (through(B)) return true;
    if (B.firm) return false;
    if (B.post) return B.small;
    if (B.edges.length !== 4 || size(B)[0] > WIDE || size(B)[1] > LONG) return false;
    if (B.thing) return true;
    if (B.asked !== made) { B.asked = made; B.alone = alone(B); }
    return B.alone;
  };
  // While a game of Escape Artist's on, small fences don't stop anything on wheels either (Ash, 28 December 2026: "Make it so small fences and such I can drive through"): up to
  // 20 cm thick however long, or a piece the size of a seat. Not another car, not a tree, and not a thin wall of somewhere with a roof on it, which are the ones in the circles
  // it's given ([x, z, radius], metres). On foot they stop you as ever. ease(null): back to how it was
  let homes = null;
  const slight = B => { const [wide,long] = size(B); return wide <= .205 || (wide <= 1.1 && long <= 2.2); };
  const easy = B => B.easy ??= !B.car && !B.tree && slight(B) && !homes.some(([x,z,r]) => Math.hypot((B.x0+B.x1)/2-x, (B.z0+B.z1)/2-z) < r);
  const ease = list => { homes = list || null; };
  // what you go through: `hl` is 0 on foot
  const soft = (B,hl) => loose(B) || (!!homes && hl > 0 && easy(B));
  // For circles use signed distance to the real boundary (including concave recesses). For a
  // rectangle, test every boundary segment against both body axes and the segment normal.
  // (brush: false, what stops you; true, only what's being gone through; null, everything)
  function contact(x,z,h,hl,hw,normal,ignore,brush = false) {
    if (!nearby(x,z,hl+hw)) return 0;
    const c = Math.cos(h), s = Math.sin(h), ex = hl ? Math.abs(c)*hw + Math.abs(s)*hl : hw, ez = hl ? Math.abs(s)*hw + Math.abs(c)*hl : hw;
    let deepest = 0;
    const id = ++stamp;
    eachCell(x-ex,z-ez,x+ex,z+ez,k => {
      const bucket = cells.get(k);
      if (!bucket) return;
      for (const B of bucket) {
        if (B.stamp === id || B.hidden || (hl > 0 && B.walkClearance) || B === ignore || x+ex < B.x0 || x-ex > B.x1 || z+ez < B.z0 || z-ez > B.z1 || (brush !== null && soft(B,hl) !== brush)) continue;
        B.stamp = id;
        let inside = false, distance2 = Infinity, vx = 0, vz = 0, rim = 0, rimX = 0, rimZ = 0;
        for (const e of B.edges) {
          const dx = x-e.x, dz = z-e.z;
          if ((e.z > z) !== (e.bz > z) && dx < e.dx * dz / e.dz) inside = !inside;
          const t = Math.max(0, Math.min(1, (dx*e.dx + dz*e.dz)*e.inv2));
          const rx = dx - t*e.dx, rz = dz - t*e.dz, d2 = rx*rx + rz*rz;
          if (d2 < distance2) { distance2 = d2; vx = rx; vz = rz; }
          if (!hl) continue;
          const ax = -dx*c+dz*s, az = -dx*s-dz*c, bx = ax+e.dx*c-e.dz*s, bz = az+e.dx*s+e.dz*c;
          const support = hw*Math.abs(c*e.nx-s*e.nz) + hl*Math.abs(s*e.nx+c*e.nz);
          const side = Math.min(hw-Math.min(ax,bx), hw+Math.max(ax,bx));
          const end = Math.min(hl-Math.min(az,bz), hl+Math.max(az,bz));
          const distance = dx*e.nx + dz*e.nz, overlap = Math.min(side, end, support-Math.abs(distance));
          if (overlap <= rim) continue;
          rim = overlap;
          if (normal) {
            // The first separating axis may be a face of the car, e.g. the tip of a fence.
            if (overlap === side) { const sign = ax+bx > 0 ? -1 : 1; rimX = sign*c; rimZ = -sign*s; }
            else if (overlap === end) { const sign = az+bz > 0 ? -1 : 1; rimX = sign*s; rimZ = sign*c; }
            else { const sign = distance < 0 ? -1 : 1; rimX = sign*e.nx; rimZ = sign*e.nz; }
          }
        }
        const d = Math.sqrt(distance2);
        const push = hl ? Math.max(rim, inside ? d + Math.min(hl,hw) : 0) : hw + (inside ? d : -d);
        if (push <= deepest) continue;
        deepest = push;
        if (normal) { const sign = (inside ? -1 : 1) / (d || 1); normal.x = hl && !inside ? rimX : vx*sign; normal.z = hl && !inside ? rimZ : vz*sign; normal.shape = B; }
      }
    });
    return deepest;
  }
  const depth = (x,z,h,hl,hw) => contact(x,z,h,hl,hw);
  // as depth, with the small things you go through in it: for somewhere to stand, or to put something
  const taken = (x,z,h,hl,hw) => contact(x,z,h,hl,hw,null,null,null);
  // whether something on wheels is going through one of those just now, in a game
  const brushes = (x,z,h,hl,hw) => !!homes && contact(x,z,h,hl,hw,null,null,true) > 0;
  const obstacle = (x,z,h,hl,hw) => {
    const hit = {};
    return contact(x,z,h,hl,hw,hit) > 0 ? hit.shape : null;
  };
  // The first thing a straight line meets on its way from a to b: { t, shape }, t how far along (0 to 1), or null. `meets(shape, t)` has the say on each. Whatever it starts inside of doesn't count, nor do the
  // small things you walk through. For a click on foot (goSpot)
  function trace(ax,az,bx,bz,meets) {
    const dx = bx-ax, dz = bz-az, parts = Math.max(1, Math.ceil(Math.hypot(dx,dz)/16)), id = ++stamp;
    let best = null;
    for (let i = 0; i < parts && !(best && best.t < i/parts); i++) {
      const x0 = ax+dx*i/parts, z0 = az+dz*i/parts, x1 = ax+dx*(i+1)/parts, z1 = az+dz*(i+1)/parts;
      eachCell(Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1),k => {
        for (const B of cells.get(k) || []) {
          if (B.stamp === id || B.hidden || soft(B,0)) continue;
          B.stamp = id;
          let first = Infinity, crossings = 0;
          for (const e of B.edges) {
            const q = dx*e.dz - dz*e.dx;
            if (Math.abs(q) < 1e-9) continue;
            const ox = e.x-ax, oz = e.z-az, t = (ox*e.dz - oz*e.dx)/q, u = (ox*dz - oz*dx)/q;
            if (u < 0 || u >= 1 || t < 0) continue;
            crossings++; first = Math.min(first,t);
          }
          if (crossings % 2 || first > 1 || (best && best.t <= first) || !meets(B,first)) continue;
          best = { t: first, shape: B };
        }
      });
    }
    return best;
  }
  // A box translating alongside a wall can stay exactly tangent for many frames.
  // Sweep the box against the individual boundary segments, including concave corners.
  function straightDrive(x,z,h,dx,dz,hl,hw,hit) {
    const c = Math.cos(h), s = Math.sin(h);
    const ex = hw*Math.abs(c) + hl*Math.abs(s), ez = hw*Math.abs(s) + hl*Math.abs(c);
    const x0 = Math.min(x,x+dx)-ex, x1 = Math.max(x,x+dx)+ex;
    const z0 = Math.min(z,z+dz)-ez, z1 = Math.max(z,z+dz)+ez;
    let earliest = 1, enter, leave, nx, nz;
    const clip = (ax,az,offset,speed,edgeSpan,radius) => {
      const low = Math.min(0,edgeSpan)-radius, high = Math.max(0,edgeSpan)+radius;
      if (Math.abs(speed) < 1e-10) return offset > low+1e-9 && offset < high-1e-9;
      const a = (low-offset)/speed, b = (high-offset)/speed, first = Math.min(a,b);
      if (first >= enter) { enter = first; nx = -Math.sign(speed)*ax; nz = -Math.sign(speed)*az; }
      leave = Math.min(leave,Math.max(a,b));
      return enter < leave;
    };
    const id = ++stamp;
    eachCell(x0,z0,x1,z1,k => {
      for (const shape of cells.get(k) || []) {
        if (shape.stamp === id || shape.hidden || shape.walkClearance || shape.x1 < x0 || shape.x0 > x1 || shape.z1 < z0 || shape.z0 > z1 || soft(shape,hl)) continue;
        shape.stamp = id;
        for (const e of shape.edges) {
          const ox = x-e.x, oz = z-e.z;
          enter = -Infinity; leave = earliest;
          if (!clip(c,-s,ox*c-oz*s,dx*c-dz*s,e.dx*c-e.dz*s,hw) ||
              !clip(s,c,ox*s+oz*c,dx*s+dz*c,e.dx*s+e.dz*c,hl) ||
              !clip(e.nx,e.nz,ox*e.nx+oz*e.nz,dx*e.nx+dz*e.nz,0,
                hw*Math.abs(c*e.nx-s*e.nz) + hl*Math.abs(s*e.nx+c*e.nz))) continue;
          if (leave <= 0 || enter < -1e-8 || enter >= earliest) continue;
          earliest = Math.max(0,enter);
          hit.x = nx; hit.z = nz; hit.shape = shape;
        }
      }
    });
    if (earliest === 1) return true;
    hit.t = Math.max(0,earliest-1e-5);
    return false;
  }
  // Bound the entire rotating body during a step. Only subdivide when its conservative
  // midpoint box touches something; centimetre-scale uncertainty stops the step.
  function canDrive(x,z,h,tx,tz,th,hl,hw,hit) {
    if (!nearby(x,z,hl+hw+Math.abs(tx-x)+Math.abs(tz-z))) return true;
    const dh = Math.atan2(Math.sin(th-h),Math.cos(th-h)), dx = tx-x, dz = tz-z;
    const old = depth(x,z,h,hl,hw);
    if (hit && !old && Math.abs(dh) < 1e-10) return straightDrive(x,z,h,dx,dz,hl,hw,hit);
    const next = depth(tx,tz,h+dh,hl,hw);
    if (next > 0 && (!old || next >= old - 1e-7)) {
      if (!hit) return false;
      if (old && next >= old - 1e-7) { contact(x,z,h,hl,hw,hit); hit.t = 0; return false; }
    }
    function clear(t0,t1,start,end) {
      const t = (t0+t1)/2, span = (t1-t0)/2, a = h+dh*t, c = Math.cos(a), s = Math.sin(a);
      const rot = 2*Math.hypot(hl,hw)*Math.sin(Math.abs(dh)*span/2);
      const side = Math.abs(dx*c-dz*s)*span + rot, along = Math.abs(dx*s+dz*c)*span + rot;
      if (!depth(x+dx*t,z+dz*t,a,hl+along,hw+side)) return true;
      const mid = depth(x+dx*t,z+dz*t,a,hl,hw);
      const blocked = start > 0 ? mid > start + 1e-7 || end > mid + 1e-7 : mid > 0 || end > 0;
      if (!hit && blocked) return false;
      if (Math.max(side,along) < 0.01) {
        if (start > 0 && !blocked) return true;
        if (hit) {
          contact(x+dx*t,z+dz*t,a,hl+along,hw+side,hit);
          hit.t = t0;
        }
        return false;
      }
      return clear(t0,t,start,mid) && clear(t,t1,mid,end);
    }
    return clear(0,1,old,next);
  }
  // A step on foot, kept `room` clear of every wall. A wall in the way is slid along. `round`: and a corner is gone round, by being eased off it, where that
  // still takes you the way you're going (indoors, where a doorway's two corners are most of what there is: Inverloch's 1 Albatross Drive)
  function stroll(x,z,dx,dz,room,round) {
    const n = Math.ceil(Math.hypot(dx,dz)/0.16), sx = dx/n, sz = dz/n, normal = {};
    for (let i=0; i<n; i++) {
      const hit = contact(x+sx,z+sz,0,0,room,normal);
      if (!hit || hit < depth(x,z,0,0,room)-1e-7) { x+=sx; z+=sz; continue; }
      // Remove the inward component; retain movement parallel to an angled facade or rail.
      const inward = Math.min(0,sx*normal.x+sz*normal.z), tx = x+sx-inward*normal.x, tz = z+sz-inward*normal.z;
      if (depth(tx,tz,0,0,room) > 1e-7) {
        if (!round) break;
        const off = contact(tx,tz,0,0,room,normal), ox = tx+off*normal.x, oz = tz+off*normal.z;
        if ((ox-x)*sx+(oz-z)*sz <= 0 || Math.hypot(ox-x,oz-z) > 1.3*Math.hypot(sx,sz) || depth(ox,oz,0,0,room) > 1e-4) break;
        x=ox; z=oz; continue;
      }
      x=tx; z=tz;
    }
    return [x,z];
  }
  // `room` is how far off a wall you're stopped: 35 cm, or more where the view would cut into the wall at that (bsRoom in app.html). Where there
  // isn't that much, through a doorway or between two posts, you still get as close as 35 cm, and are eased back out after, 2 cm at a time.
  function slide(pos,x,z,room = 0.35,round = false) {
    const dx = pos.x-x, dz = pos.z-z, far = Math.hypot(dx,dz);
    const least = round ? Math.min(.3, room) : .35;
    if ((!far && room <= .35) || !nearby(x,z,room+Math.abs(dx)+Math.abs(dz))) return;
    let at = [x,z];
    if (far) {
      const have = Math.max(least, room-depth(x,z,0,0,room));  // no more than there is already
      at = stroll(x,z,dx,dz,have,round);
      if (have > .35 && Math.hypot(at[0]-x,at[1]-z) < far/2) {
        // Held up. If keeping 35 cm off would take you nearly a metre the way you're going, it's a way through, not a wall.
        const ux = dx/far, uz = dz/far, ahead = stroll(x,z,ux*1.3,uz*1.3,.35);
        if ((ahead[0]-x)*ux+(ahead[1]-z)*uz > .9) at = stroll(x,z,dx,dz,.35);
      }
    }
    if (room > .35) {
      const normal = {}, hit = contact(at[0],at[1],0,0,room,normal);
      if (hit > .001) {
        const by = Math.min(hit,.02), ex = at[0]+normal.x*by, ez = at[1]+normal.z*by;
        if (depth(ex,ez,0,0,room) < hit-by/2) at = [ex,ez];  // (not in a narrow place, where it would only be the other wall's turn)
      }
    }
    pos.x=at[0]; pos.z=at[1];
  }
  const carKey = (x,z) => Math.round(x*4) + ',' + Math.round(z*4);
  function removeShape(B) {
    if (B) made++;
    if (B) eachCell(B.x0,B.z0,B.x1,B.z1,k => {
      const bucket = cells.get(k); bucket.delete(B); if (!bucket.size) cells.delete(k);
    });
  }
  function take(id) {
    const k = carKey(...id);
    moved.delete(k);
    if (parked.has(k)) { removeShape(parked.get(k)); parked.set(k,null); }
  }
  function park(id,x,z,h,y,pitch,roll) {
    const k = carKey(...id);
    if (!parked.has(k)) return;
    take(id);
    if (y != null) moved.set(k,[...id,x,y,z,h,pitch,roll]);
    if (!wholeTown && !inPilot(x,z)) return;
    const [w,l] = dimensions.get(k) || [1.85,4.55];
    // The ute in this Reilly Street bay leans with the road. Its box catches passing cars
    // in empty space beside the nose and misses part of its downhill flank. These world
    // vertices enclose the close body, trim and glass across all presets with a 1 cm margin.
    const reillyHome = k === "-599,-2011" && x === -149.75 && z === -502.75 && y == null
      && Math.abs(h - 172.7 * Math.PI / 180) < 1e-6 && Math.abs(w-1.824) < .001 && Math.abs(l-4.624) < .001;
    const shape = reillyHome ? polygon([
      [-150.4249,-504.7217], [-150.2069,-505.0467], [-148.6942,-504.8529], [-148.5688,-504.4941],
      [-149.0669,-500.6058], [-149.2725,-500.2995], [-150.7703,-500.4913], [-150.9141,-500.9029],
    ]) : worldBox(x,z,h,w,l);
    shape.hidden = hiddenCars.has(k); shape.key = k; shape.car = true; parked.set(k,shape);
  }
  function addCars(cars) {
    for (const {x,z,heading} of cars) { const id=[x,z]; take(id); parked.set(carKey(x,z),null); park(id,x,z,heading); }
  }
  function addTown(buildings, cars) {
    wholeTown = true;
    for (const ring of buildings.polygons) {
      const points = [];
      for (let i=0; i<ring.length; i+=2) points.push([ring[i],ring[i+1]]);
      polygon(points).firm = true;
    }
    for (const [x,z,r] of buildings.circles) post(x,z,r,identity);
    for (const {id,x,z,heading,halfWidth,halfLength} of cars) {
      const k = carKey(...id);
      dimensions.set(k,[halfWidth*2,halfLength*2,heading]); parked.set(k,null); park(id,x,z,heading);
    }
  }
  function own(actor, occupied) {
    if (!wholeTown) return;
    const prev = owned.get(actor);
    if (prev && !occupied && prev.x === actor.x && prev.z === actor.z && prev.h === actor.h) return;
    if (prev) { removeShape(prev.shape); owned.delete(actor); }
    if (!occupied) {
      const {x,z,h,body} = actor;  // (body: half its width and half its length, for one that says: the surf club's vehicles)
      owned.set(actor,{x,z,h,shape:worldBox(x,z,h,body ? body[0]*2 : actor.bus ? 2.54 : actor.fire ? 2.44 : actor.van ? 1.98 : actor.moto ? .84 : 1.96,body ? body[1]*2 : actor.bus ? 11.1 : actor.fire ? 7.6 : actor.van ? 5.1 : actor.moto ? 2.16 : 4.44)}); owned.get(actor).shape.car = true;
    }
  }
  function hideCars(ids) {
    hiddenCars = new Set(ids.map(([x,z]) => carKey(x,z)));
    for (const [key,B] of parked) if (B) B.hidden = hiddenCars.has(key);
  }
  function originalBay(id) {
    const d = dimensions.get(carKey(...id));
    return d && {x:id[0],z:id[1],h:d[2],w:d[0]/2,l:d[1]/2};
  }
  function bayFree(bay, id, actor) {
    const self = id ? parked.get(carKey(...id)) : owned.get(actor)?.shape;
    return !contact(bay.x,bay.z,bay.h,bay.l,bay.w,null,self);
  }
  // A quality swap reconstructs the renderer (including the cars in their original bays).
  const restoreCars = model => { for (const pose of moved.values()) model.driveCar?.(...pose); };
  // (remove: a shape taken away again, such as the Glade's stand-in picnic shelter once the Soundshell goes in)
  return { remove: removeShape, polygon, box, worldBox, post, plant, depth, taken, obstacle, ease, brushes, fences, asFence, slide, canDrive, trace, take, park, addCars, addTown, own, originalBay, bayFree, hideCars, restoreCars, get wholeTown() { return wholeTown; } };
}

// Native wall rings are already in model metres. Register individual masses so open
// driveways and gaps between wings stay clear. Quality tiers share the same plan.
function invAddDesignedWalls(town, rings) {
  if (!rings?.length) return;
  const grid = town.invStatic ??= invCivicCollision((x, z) => [x, z], () => false);
  for (const ring of rings) {
    const points = [];
    for (let i = 0; i < ring.length; i += 2) points.push([ring[i], ring[i + 1]]);
    grid.polygon(points).firm = true;
  }
}

// Half width, half length and height in metres. The sedan follows the traffic sedan in townPlaneParts.
const townTrafficBodies = { walk: [0.32, 0.32, 1.75], car: [0.98, 2.22, 1.4], bus: [1.27, 5.55, 3.12], moto: [0.42, 1.08, 1.5] };

// First contact in [0,1] for two moving footprints. Straight travel is a swept
// separating-axis test. On turns, enclose the turning corners and refine only
// intervals that can touch, to a centimetre. Headings use +Z for the nose.
function townTrafficSweep(a, endA, bodyA, b, endB, bodyB, hit) {
  const x = a.x - b.x, z = a.z - b.z, ex = endA.x - endB.x, ez = endA.z - endB.z;
  const reach = bodyA[0] + bodyA[1] + bodyB[0] + bodyB[1];
  if (Math.min(x, ex) > reach || Math.max(x, ex) < -reach || Math.min(z, ez) > reach || Math.max(z, ez) < -reach) return 1;
  if (Math.min(a.y, endA.y) >= Math.max(b.y, endB.y) + bodyB[2] ||
      Math.min(b.y, endB.y) >= Math.max(a.y, endA.y) + bodyA[2]) return 1;
  const ra = Math.hypot(bodyA[0], bodyA[1]), rb = Math.hypot(bodyB[0], bodyB[1]);
  const dx = ex - x, dz = ez - z;
  const da = Math.atan2(Math.sin(endA.h - a.h), Math.cos(endA.h - a.h));
  const db = Math.atan2(Math.sin(endB.h - b.h), Math.cos(endB.h - b.h));
  const at = (lo, hi) => {
    const mid = (lo + hi) / 2, len = hi - lo;
    const sa = Math.sin(a.h + da * mid), ca = Math.cos(a.h + da * mid);
    const sb = Math.sin(b.h + db * mid), cb = Math.cos(b.h + db * mid);
    const pad = (ra * Math.abs(da) + rb * Math.abs(db)) * len / 2;  // maximum travel of a corner from the midpoint orientation
    let enter = 0, leave = 1, shallowest = -Infinity, outward = 0, nearX = 0, nearZ = 0, entryX = 0, entryZ = 0;
    const axes = [ca, -sa, sa, ca, cb, -sb, sb, cb];
    for (let i = 0; i < axes.length; i += 2) {
      const ax = axes[i], az = axes[i + 1];
      const span = bodyA[0] * Math.abs(ax * ca - az * sa) + bodyA[1] * Math.abs(ax * sa + az * ca)
                 + bodyB[0] * Math.abs(ax * cb - az * sb) + bodyB[1] * Math.abs(ax * sb + az * cb) + pad;
      const offset = (x + dx * lo) * ax + (z + dz * lo) * az, speed = (dx * ax + dz * az) * len;
      const gap = Math.abs(offset) - span;
      if (gap > shallowest) {
        shallowest = gap; const sign = Math.sign(offset); outward = sign * speed;
        if (hit) { nearX = ax*sign; nearZ = az*sign; }
      }
      if (Math.abs(speed) < 1e-10) { if (gap >= 0) return 1; continue; }
      const t0 = (-span - offset) / speed, t1 = (span - offset) / speed;
      const first = Math.min(t0, t1);
      if (first > enter) {
        enter = first;
        if (hit) { const sign = -Math.sign(speed); entryX = ax*sign; entryZ = az*sign; }
      }
      leave = Math.min(leave, Math.max(t0, t1));
      if (enter >= leave) return 1;
    }
    if (pad > 0.01) { const left = at(lo, mid); return left < 1 ? left : at(mid, hi); }
    // In an existing overlap, allow motion away from its shallowest face. At coincident
    // centres, or sliding along that face, the centres must also move apart.
    if (shallowest < 0 && (outward > 2 * pad + 1e-8 ||
        (!pad && outward >= 0 && (dx || dz) && (x + dx * lo) * dx + (z + dz * lo) * dz >= 0))) return 1;
    if (hit) { hit.x = enter > 0 ? entryX : nearX; hit.z = enter > 0 ? entryZ : nearZ; }
    return Math.max(0, lo + enter * len - 1e-5);
  };
  return at(0, 1);
}

export { invCivicCollision, invAddDesignedWalls, townTrafficBodies, townTrafficSweep };
