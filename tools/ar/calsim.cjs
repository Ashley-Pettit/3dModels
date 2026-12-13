// End-to-end check of See the pipes' calibration against a made-up phone with known faults.
// The truth: where you really stand, how high you hold the phone, where the lids really are. The phone: a GPS that's metres out, a
// compass that's degrees out, a tilt that's a little out, and the page's own idea of the phone's height. The test aims the + at real
// lids the way a person would (by turning and tilting the phone), taps Mark, and then asks: where does the page think the ground
// under the + is, against where it really is? That gap is how far off a pipe would be drawn there.
// Usage: python3 build.py /tmp/site/3dModels, (cd /tmp/site && python3 -m http.server 8765 --bind 127.0.0.1), then
//   node tools/ar/calsim.cjs http://localhost:8765/3dModels/moorooka/ar/ [runs, 4] [seed, 7]
// It prints, for each run, how far off the page is at 2, 5, 10 and 15 m: before calibrating, after the lid next to you, after both
// lids; then after walking on to a third lid and marking it; then after coming back from another app and after a reload.
const { chromium } = require('playwright');
const URL = process.argv[2], RUNS = +process.argv[3] || 4; let seed = +process.argv[4] || 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, span = (a, b) => a + (b - a) * rnd(), sign = () => rnd() < 0.5 ? -1 : 1;
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI, DECL = 11.1;
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  // a preview page, to find lids and turn metres into latitude and longitude
  const c0 = await b.newContext(); const p0 = await c0.newPage(); await p0.goto(URL + '#preview'); await p0.waitForTimeout(3500);
  const st0 = await p0.evaluate(() => seePipes.state());
  const all = await p0.evaluate(({ x, z }) => seePipes.lids(x, z, 400), st0.cam);
  const geo = async (x, z, acc = 5) => { const [la, lo] = await p0.evaluate(({ x, z }) => seePipes.fromXZ(x, z), { x, z }); return { latitude: la, longitude: lo, accuracy: acc }; };
  // lids to stand at that have another 10 to 30 m away to face
  const spots = all.map(A => ({ A, Bs: all.filter(B => { const d = Math.hypot(B.x - A.x, B.z - A.z); return d >= 10 && d <= 30; }) })).filter(s => s.Bs.length);
  console.log(`${all.length} lids within 400 m of the preview's start; ${spots.length} have another 10 to 30 m away\n`);
  const rows = [];
  for (let run = 0; run < RUNS; run++) {
    const { A, Bs } = spots[Math.floor(rnd() * spots.length)], B = Bs[Math.floor(rnd() * Bs.length)];
    // the faults
    const F = { gps: span(3, 7), gpsDir: span(0, 360), head: sign() * span(5, 18), tilt: sign() * span(0.3, 1.5), eye: span(1.25, 1.55), rec: 0.4, stand: span(1.0, 2.0), standDir: span(0, 360), A0: span(0, 360) };
    const egx = F.gps * Math.sin(rad(F.gpsDir)), egz = -F.gps * Math.cos(rad(F.gpsDir));
    const off = () => { const r = F.rec * Math.sqrt(rnd()), a = span(0, 2 * Math.PI); return [r * Math.cos(a), r * Math.sin(a)]; };
    const realA = { x: A.x + off()[0], z: A.z + off()[1] }, realB = { x: B.x + off()[0], z: B.z + off()[1] };  // where the lids really are (the records are a little out)
    const P = { x: realA.x + F.stand * Math.sin(rad(F.standDir)), z: realA.z - F.stand * Math.cos(rad(F.standDir)) };  // where you really stand: a step or two from lid A
    const c = await b.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, permissions: ['camera', 'geolocation'], geolocation: await geo(P.x + egx, P.z + egz) });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(o => { window.__ori = JSON.parse(sessionStorage.getItem('simori') || 'null') || o; window.__walk = false; let t0 = 0;
      setInterval(() => { const o = window.__ori, e = new Event('deviceorientation'); Object.assign(e, { alpha: o.alpha, beta: o.beta, gamma: o.gamma, absolute: false, webkitCompassHeading: ((o.compass + (Math.random() - 0.5) * 1.5) % 360 + 360) % 360, webkitCompassAccuracy: 10 }); dispatchEvent(e); }, 1000 / 60);
      setInterval(() => { t0 += 1 / 60; const m = window.__walk ? 1.4 + Math.sin(2 * Math.PI * 1.8 * t0) + (Math.random() - 0.5) * 0.6 : 0.15 + (Math.random() - 0.5) * 0.2; const e = new Event('devicemotion'); e.acceleration = { x: m, y: 0, z: 0 }; dispatchEvent(e); }, 1000 / 60); }, { alpha: ((F.A0 % 360) + 360) % 360, beta: 60, gamma: 0, compass: F.head - DECL });
    await p.goto(URL, { waitUntil: 'domcontentloaded' });
    let jig = true; (async () => { while (jig) { try { await c.setGeolocation(await geo(P.x + egx + (rnd() - 0.5) * 1.2, P.z + egz + (rnd() - 0.5) * 1.2)); } catch {} await sleep(700); } })();
    await p.waitForTimeout(6000);
    const ground = (x, z) => p.evaluate(({ x, z }) => seePipes.ground(x, z), { x, z });
    const gP = await ground(P.x, P.z);
    // turn and tilt the real phone so the + sits on a real spot on the ground; what the phone's sensors then say
    let wob = 0; const aim = async T => { const k = (await p.evaluate(() => seePipes.aim()))?.k ?? 0, gT = await ground(T.x, T.z), gP = await ground(P.x, P.z);
      const e = T.x - P.x, n = -(T.z - P.z), D = Math.hypot(e, n), h0 = deg(Math.atan2(e, n)), dep0 = deg(Math.atan2(gP + F.eye - gT, D)), h = h0 + wob * (rnd() - 0.5), dep = dep0 + wob * (rnd() - 0.5);
      await p.evaluate(o => { window.__ori = o; sessionStorage.setItem('simori', JSON.stringify(o)); }, { alpha: ((F.A0 - h) % 360 + 360) % 360, beta: 90 - (dep + F.tilt) - deg(Math.atan(k)), gamma: 0, compass: h + F.head - DECL }); await p.waitForTimeout(350); return { D, h, dep }; };
    const state = () => p.evaluate(() => ({ s: seePipes.state(), c: seePipes.cal(), cands: seePipes.cands(), aim: seePipes.aim() }));
    // how far off the page is on the ground at 2 to 15 m round you: the + on a real spot, against where the page puts the + (the
    // mean and the worst over eight directions at each distance)
    const check = async () => { const out = {};
      for (const d of [2, 5, 10, 15]) { let sum = 0, max = 0, n = 0;
        for (let a = 0; a < 360; a += 45) { const G = { x: P.x + d * Math.sin(rad(a)), z: P.z - d * Math.cos(rad(a)) }; await aim(G); const hit = (await state()).aim?.hit; if (!hit) continue;
          const g = Math.hypot(hit.x - G.x, hit.z - G.z); sum += g; max = Math.max(max, g); n++; }
        out[d] = n ? [sum / n, max] : null; } return out; };
    const mark = async (T, rec, what) => { wob = 0.8; await aim(T); wob = 0; await p.evaluate(() => document.getElementById('markBtn').click()); await p.waitForTimeout(300);
      let q = await state(), how = 'taken as is';
      if (q.cands) { const i = q.cands.findIndex(k => Math.hypot(k.x - rec.x, k.z - rec.z) < 0.05); how = i < 0 ? `ASKED, RIGHT ONE NOT OFFERED (${q.cands.length} offered)` : `asked which of ${q.cands.length}`;
        await p.evaluate(i => document.querySelector(`#calPick [data-pick="${i < 0 ? 'none' : i}"]`).click(), i); await p.waitForTimeout(300); q = await state(); }
      if (q.c.ask) { how += `, then asked "${q.s.note.slice(0, 40)}…"`; await p.evaluate(() => document.querySelector('#calAsk [data-ask="use"]').click()); await p.waitForTimeout(300); q = await state(); }
      console.log(`    ${what}: ${how} → "${q.s.note.slice(0, 70)}"`); return q; };

    await p.evaluate(() => document.getElementById('calBtn').click()); await p.waitForTimeout(500);
    const s0 = await state();
    console.log(`run ${run + 1}: GPS ${F.gps.toFixed(1)} m out, compass ${F.head.toFixed(0)}° out, tilt ${F.tilt.toFixed(1)}° out, phone held at ${F.eye.toFixed(2)} m (page takes 1.40), standing ${F.stand.toFixed(1)} m from a ${A.name.toLowerCase()}, facing a ${B.name.toLowerCase()} ${Math.hypot(realB.x - P.x, realB.z - P.z).toFixed(0)} m off; mode ${s0.s.mode}`);
    const before = await check();
    const q1 = await mark(realA, A, 'lid next to you');
    const mid = await check();
    const q2 = await mark(realB, B, 'lid further off');
    const after = await check();
    const pos = Math.hypot(q2.s.cam.x - P.x, q2.s.cam.z - P.z);
    await aim({ x: P.x, z: P.z - 8 }); const hd = (await state()).s.cam.heading, hErr = ((hd - 0 + 540) % 360) - 180;   // the + due north: what the page calls that heading
    // walk on to a third lid 15 to 35 m off (steps counted, the GPS following), then mark it from a step away
    let walk = null; const Cs = all.filter(L => { const d = Math.hypot(L.x - P.x, L.z - P.z); return d >= 15 && d <= 35; });
    if (Cs.length) { const Cl = Cs[Math.floor(rnd() * Cs.length)], realC = { x: Cl.x + off()[0], z: Cl.z + off()[1] }, d0 = Math.hypot(realC.x - P.x, realC.z - P.z), ux = (realC.x - P.x) / d0, uz = (realC.z - P.z) / d0, L = d0 - 1.4, P0 = { ...P };
      await aim({ x: P.x + ux * 4, z: P.z + uz * 4 });  // the phone held out, facing the way you walk
      await p.evaluate(() => { window.__walk = true; }); const t0 = Date.now();
      for (;;) { const s = Math.min(L, (Date.now() - t0) / 1000 * 1.26); P.x = P0.x + ux * s; P.z = P0.z + uz * s; if (s >= L) break; await sleep(200); }
      await p.evaluate(() => { window.__walk = false; }); await sleep(2500);
      const sw = await state(), drift = Math.hypot(sw.s.cam.x - P.x, sw.s.cam.z - P.z);
      const q3 = await mark(realC, Cl, `walked ${L.toFixed(0)} m, lid next to you`); const chk = await check();
      walk = { L, drift, pos: Math.hypot(q3.s.cam.x - P.x, q3.s.cam.z - P.z), chk, stage: q3.c.stage }; }
    // away to another app and back, the gyro starting again from a new zero: which way you face should come back by itself
    const north = async () => { await aim({ x: P.x, z: P.z - 8 }); return (((await state()).s.cam.heading + 540) % 360) - 180; };
    F.A0 += 137; await north(); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(3500); const hJump = await north(), cj = (await state()).c;
    // the page closed and opened again
    await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(7000); const hLoad = await north(), sl = await state(), posLoad = Math.hypot(sl.s.cam.x - P.x, sl.s.cam.z - P.z);
    const f = v => v ? `${v[0].toFixed(1)} (${v[1].toFixed(1)})` : '  -  ';
    for (const [name, r] of [['before', before], ['lid 1 ', mid], ['both  ', after]]) console.log(`    ${name}: off by, mean (worst), at 2 m ${f(r[2])}  5 m ${f(r[5])}  10 m ${f(r[10])}  15 m ${f(r[15])}`);
    console.log(`    where you are: ${pos.toFixed(2)} m out; which way you face: ${hErr.toFixed(1)}° out; stage ${q2.c.stage}${errs.length ? '; PAGE ERRORS ' + errs.join(' | ') : ''}`);
    console.log(`    back from another app (gyro's zero moved 137°): ${hJump.toFixed(1)}° out, locked ${cj.locked}; page reloaded: ${hLoad.toFixed(1)}° out, ${posLoad.toFixed(2)} m out, held ${sl.s.hold.on}, locked ${sl.c.locked}\n`);
    if (walk) console.log(`    walked on ${walk.L.toFixed(0)} m: ${walk.drift.toFixed(1)} m out by then; after marking the lid there: ${walk.pos.toFixed(2)} m out, off by at 2 m ${f(walk.chk[2])}  5 m ${f(walk.chk[5])}  10 m ${f(walk.chk[10])}, stage ${walk.stage}`);
    rows.push({ before, mid, after, pos, hErr: Math.abs(hErr), walk });
    jig = false; await c.close();
  }
  const avg = (k, d) => { const v = rows.map(r => r[k][d]).filter(Boolean); return v.length ? (v.reduce((s, x) => s + x[0], 0) / v.length).toFixed(1) : '-'; };
  console.log(`over ${rows.length} runs, mean distance off (m):  at 2 m   5 m   10 m   15 m`);
  for (const [name, k] of [['before calibrating', 'before'], ['after the lid next to you', 'mid'], ['after both lids', 'after']]) console.log(`  ${name.padEnd(26)} ${avg(k, 2).padStart(6)} ${avg(k, 5).padStart(5)} ${avg(k, 10).padStart(6)} ${avg(k, 15).padStart(6)}`);
  const ws = rows.map(r => r.walk).filter(Boolean); if (ws.length) console.log(`  walking on (${ws.length} runs): ${(ws.reduce((s, w) => s + w.drift, 0) / ws.length).toFixed(1)} m out after the walk, ${(ws.reduce((s, w) => s + w.pos, 0) / ws.length).toFixed(2)} m out after marking a lid there; off by at 5 m then: ${(ws.reduce((s, w) => s + w.chk[5][0], 0) / ws.length).toFixed(1)} m`);
  console.log(`  where you are: ${(rows.reduce((s, r) => s + r.pos, 0) / rows.length).toFixed(2)} m out on average; which way you face: ${(rows.reduce((s, r) => s + r.hErr, 0) / rows.length).toFixed(1)}° out on average`);
  await b.close();
})();
