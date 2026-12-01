// Runs in the disposable page. Only the first pose of each independent case is set by the fixture.
export function beginControls({segments, clock, key, frameTarget, stallMs}) {
  const {town, fly, B} = window.__playtestHost;
  const model = town.pair.cur.__playtestScene, {renderer} = model;
  const grid = town.invStatic, traffic = town.traffic, THREE = B.THREE;
  if (!grid?.wholeTown || !traffic.cars.length) throw Error('Missing native static grid or live traffic');
  const original = {drive: fly.drive, render: renderer.render, weather: model.weatherTime};
  const actors = traffic.cars.splice(0);
  const npc = actors.find(actor => !actor.bus);
  if (!npc) throw Error('Moving traffic fixture requires a native car');
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0).elements;
  function hideActor(actor) {
    actor.parts.setMatrix(0, hidden);
    actor.spin?.hide();
  }
  actors.forEach(hideActor);
  model.weatherTime = () => clock;
  const state = window.__playtestReplay = {renders: [], rafs: [], progress: [], end: null, error: null};
  const duration = segments.at(-1).end, started = performance.now();
  const held = new Set();
  let index = -1, eventIndex = 0, wall, mesh, target, phase, lastRender, lastRaf, raf, guard;
  let metres = 0, stalled = false, lastDetail, firstTick = true;
  const elapsed = () => performance.now() - started;

  function sendKey(code, down) {
    const key = code.startsWith('Key') ? code.slice(3).toLowerCase() : code === 'Space' ? ' ' : 'Shift';
    document.body.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup',
      {bubbles: true, cancelable: true, key, code, shiftKey: code === 'ShiftLeft' ? down : held.has('ShiftLeft')}));
    if (fly.keys.has(code) !== down) throw Error('Explore missed keyboard event ' + code);
    if (down) held.add(code); else held.delete(code);
  }

  function clearCase() {
    for (const code of held) sendKey(code, false);
    if (wall) wall.hidden = true;
    mesh?.remove();
    traffic.cars.length = 0;
    hideActor(npc);
    wall = mesh = target = null;
  }

  function startCase(next) {
    clearCase();
    phase = segments[next]; eventIndex = 0; firstTick = true;
    const {start: s, target: fixture} = phase, h = s.heading;
    if (!town.car.playtestPose(s.x, s.z, h + (phase.angle ?? 0), s.speed)) throw Error('Lost fixture ute');
    if (!fixture) return;
    const sx = Math.cos(h), sz = -Math.sin(h), fx = Math.sin(h), fz = Math.cos(h);
    const x = s.x + fixture.forward * fx + fixture.side * sx;
    const z = s.z + fixture.forward * fz + fixture.side * sz;
    if (fixture.kind === 'barrier') {
      target = {x, z, h}; wall = grid.worldBox(x, z, h, fixture.width, fixture.length);
      const geo = new THREE.BoxGeometry(fixture.width, 1, fixture.length);
      const matrix = new THREE.Matrix4().makeRotationY(h).setPosition(x, town.model.groundAt(x,z)+0.5, z);
      mesh = town.model.addParts([{positions: geo.attributes.position.array, normals: geo.attributes.normal.array,
        indices: geo.index.array, color: [0.72, 0.42, 0.12], matrix: matrix.elements}]);
      geo.dispose();
    } else {
      // Reuse one native actor with its own visual, driver, lane keeping and player contact.
      const r = {p: [x - 80 * fx, z - 80 * fz, x + 150 * fx, z + 150 * fz], n: 2, lane: 0};
      Object.assign(npc, {x, z, h, y: town.car.pose().y, r, i: 0, d: 1, s: 80, v: fixture.speed,
        top: fixture.speed, p: 0, rl: 0, ln: 0, still: 0, blocked: 0, dodge: 0, dodgeT: 0,
        away: false, lookT: 0, loop: null, turnPlan: null, turnUntil: 0});
      traffic.cars.push(npc); target = npc;
    }
  }

  // Largest separating-axis gap between the exact rectangles in the ground plane.
  function clearance(car) {
    const a = car.heading, b = target.h, t = phase.target;
    const dx = target.x - car.x, dz = target.z - car.z;
    let max = -Infinity;
    for (const h of [a, b]) {
      for (const [nx, nz] of [[Math.cos(h), -Math.sin(h)], [Math.sin(h), Math.cos(h)]]) {
        const radius = (heading, halfWidth, halfLength) =>
          halfWidth * Math.abs(nx * Math.cos(heading) - nz * Math.sin(heading)) +
          halfLength * Math.abs(nx * Math.sin(heading) + nz * Math.cos(heading));
        max = Math.max(max, Math.abs(nx * dx + nz * dz) - radius(a, 0.98, 2.22) - radius(b, t.width / 2, t.length / 2));
      }
    }
    return max;
  }

  function finish(error) {
    if (state.end !== null) return;
    state.end = Math.min(duration, elapsed()); state.error = error ?? null;
    fly.drive = original.drive; renderer.render = original.render; model.weatherTime = original.weather;
    cancelAnimationFrame(raf); clearTimeout(guard);
    document.removeEventListener('visibilitychange', visibility);
    clearCase(); traffic.cars.push(...actors); town.car.out();
  }
  function visibility() {
    if (document.hidden) finish('Benchmark tab became hidden');
  }

  fly.drive = function (dt) {
    try {
      const ms = elapsed();
      if (ms >= duration) return finish();
      if (index < 0 || ms >= phase.end) startCase(++index);
      if (ms >= phase.end) throw Error('The controller missed a complete input case');
      const local = ms - phase.begin, applied = [];
      while (eventIndex < phase.keys.length && local >= phase.keys[eventIndex][0]) {
        const [plannedMs, code, down] = phase.keys[eventIndex++];
        sendKey(code, Boolean(down)); applied.push({plannedMs, code, down});
      }
      const before = town.car.where();
      if (before?.kind !== 'car') throw Error('The native ute was lost');
      let blockedMs;
      if (stallMs && !stalled && index === 1 && local >= 1100) {
        const blockAt = performance.now();
        while (performance.now() - blockAt < stallMs) { /* one deliberate UI-thread stall */ }
        stalled = true; blockedMs = performance.now() - blockAt;
      }
      original.drive.call(this, dt);
      const car = town.car.where();
      if (car?.kind !== 'car' || fly.drive !== wrapper) throw Error('Native driving controller exited');
      const step = Math.hypot(car.x - before.x, car.z - before.z); metres += step;
      const row = {ms, street: phase.name, cycle: 1, metres, x: car.x, z: car.z, h: car.heading,
        speed: car.speed, dir: car.dir, beforeSpeed: before.speed, beforeDir: before.dir, dt, step};
      const rects = model.detailStreaming?.detail?.rects;
      if (rects) {
        const slots = rects.map(({value: v}) => [v.x, v.y, v.z, Math.round(v.w * 1000) / 1000]);
        if (!lastDetail || slots.some((s, i) => s.some((n, j) => n !== lastDetail[i][j]))) {
          row.groundDetail = slots; lastDetail = slots;
        }
      }
      if (target) {
        row.gap = clearance(car); row.beforeGap = clearance(before);
        if (phase.target.kind === 'traffic') row.npc = [npc.x, npc.z, npc.v, npc.h];
      }
      if (applied.length) row.applied = applied;
      if (blockedMs !== undefined) row.stallMs = blockedMs;
      if (firstTick) { row.first = true; firstTick = false; }
      state.progress.push(row);
    } catch (error) { finish(error.message); }
  };
  const wrapper = fly.drive;
  renderer.render = function (scene, camera) {
    const result = original.render.apply(this, arguments);
    const ms = elapsed();
    if (scene === model.scene && camera === model.camera && ms < duration && state.end === null) {
      state.renders.push([ms, lastRender == null ? null : ms - lastRender, renderer.info.render.calls,
        renderer.info.render.triangles, renderer.domElement.width, renderer.domElement.height]);
      lastRender = ms;
    }
    return result;
  };
  function observe(now) {
    if (state.end !== null) return;
    if (renderer.getContext().isContextLost() || town.pair.cur.__playtestScene !== model ||
        town.pair.next || model.pacing.targetFps !== frameTarget || !model.life.drivenAt.has(key)) return finish('Scene, frame target or ute changed');
    const ms = now - started;
    if (ms >= 0 && ms < duration) { state.rafs.push([ms, lastRaf == null ? null : ms - lastRaf]); lastRaf = ms; }
    raf = requestAnimationFrame(observe);
  }
  document.addEventListener('visibilitychange', visibility);
  guard = setTimeout(() => finish('Native driving loop stopped'), duration + 1500);
  raf = requestAnimationFrame(observe);
  return {startUtcMs: performance.timeOrigin + started, durationMs: duration};
}

// Classify the first touching sample independently of the controller's response.
function trafficFace(row, target) {
  const [x, z, speed, heading] = row.npc;
  const dx = row.x - x, dz = row.z - z;
  const projectedGap = axis => {
    const nx = Math.sin(axis), nz = Math.cos(axis);
    const radius = (h, w, l) => w * Math.abs(nx * Math.cos(h) - nz * Math.sin(h))
      + l * Math.abs(nx * Math.sin(h) + nz * Math.cos(h));
    return Math.abs(dx * nx + dz * nz) - radius(row.h, 0.98, 2.22) - radius(heading, target.width / 2, target.length / 2);
  };
  const uteSide = row.h + Math.PI / 2, npcSide = heading + Math.PI / 2;
  const normal = projectedGap(npcSide) >= projectedGap(uteSide) ? npcSide : uteSide;
  const endGap = Math.max(projectedGap(row.h), projectedGap(heading));
  const vx = row.beforeSpeed * Math.sin(row.beforeDir) - speed * Math.sin(heading);
  const vz = row.beforeSpeed * Math.cos(row.beforeDir) - speed * Math.cos(heading);
  const closing = Math.abs(vx * Math.sin(normal) + vz * Math.cos(normal));
  return {longitudinalOverlapM: -endGap, sideClosingMps: closing,
    side: endGap < -0.15 && speed > 1 && closing < Math.hypot(vx, vz) * 0.5};
}

export function controlChecks(report) {
  return report.plan.map(phase => {
    const rows = report.progress.filter(row => row.street === phase.name);
    const applied = rows.flatMap(r => (r.applied ?? []).map(e => [e.plannedMs, e.code, e.down]));
    const timingDrift = rows.flatMap(r => (r.applied ?? []).map(e => r.ms - phase.begin - e.plannedMs));
    // Exclude the reset between cases. Retain the position of the most expensive on-road frame.
    const inPhase = report.renders.filter(([ms, gap]) => gap != null && ms-gap >= phase.begin && ms < phase.end);
    const worstFrame = inPhase.reduce((max, r) => !max || r[1] > max[1] ? r : max, null);
    const atWorst = worstFrame && rows.findLast(r => r.ms <= worstFrame[0]);
    const heldInputs = JSON.stringify(applied) === JSON.stringify(phase.keys);
    const peakKmh = Math.max(0, ...rows.map(r => Math.abs(r.speed))) * 3.6;
    const travelledM = rows.reduce((sum, r) => sum + r.step, 0);
    const first = rows[0], last = rows.at(-1);
    const gapM = phase.target && rows.length ? Math.min(...rows.map(r => r.gap)) : null;
    // The shipping controller can reject an entire 1.2 m substep before a square impact.
    // Require both proximity and a measurable departure from the unobstructed motion.
    const traffic = phase.target?.kind === 'traffic';
    const response = traffic ? rows.find(r => r.gap >= -0.001 && r.gap <= 0.001 && r.beforeGap > r.gap) :
      phase.target && rows.find(r => r.gap < 1.25 &&
      (r.beforeSpeed - r.speed > 0.18 || Math.abs(Math.sin(r.dir - (phase.start.heading + (phase.angle ?? 0)))) > 0.025));
    const face = traffic && response ? trafficFace(response, phase.target) : null;
    const later = response && rows.find(r => r.ms >= response.ms + 250);
    const npcTravelM = first?.npc && last?.npc ? Math.hypot(last.npc[0]-first.npc[0],last.npc[1]-first.npc[1]) : null;
    const turned = last && Math.abs(Math.sin(last.h - phase.start.heading)) > 0.07;
    const passed = heldInputs && travelledM > 8 && peakKmh >= (phase.name.includes('boosted') ? 130 : 95) &&
      (phase.target ? Boolean(response) && (!traffic || (face?.side && npcTravelM > 0.5)) : turned);
    const stall = rows.find(r => r.stallMs);
    const exercisedStall = !report.stallMs || phase !== report.plan[1] || stall?.stallMs >= report.stallMs;
    return {name: phase.name, passed: Boolean(passed && exercisedStall), heldInputs,
      maxInputDelayMs: Math.max(0, ...timingDrift), peakKmh, travelledM, nearestTargetGapM: gapM, npcTravelM,
      worstSceneMs: worstFrame?.[1] ?? null, worstFrame: atWorst && {ms: worstFrame[0]-phase.begin, x: atWorst.x, z: atWorst.z},
      injectedStallMs: stall?.stallMs ?? 0,
      contact: response ? {ms: response.ms-phase.begin, x: response.x, z: response.z, beforeMps: response.beforeSpeed,
        afterMps: response.speed, heading: response.h, direction: response.dir,
        beforeDir: response.beforeDir, npcMps: response.npc?.[2] ?? null, face, speed250msMps: later?.speed ?? null} : null};
  });
}
