// The seat swap test (Ash, 10 December 2026: the driver swaps seats with a passenger straight away, with a pick list for more than one):
// two or three players in one town, joined through a stand-in relay (Node passes the relay's packets between the pages, so nothing goes online).
// A car on the ground, moving, then a plane 90 m up: the driver swaps, then the new driver (on a phone) swaps back.
// Usage: python3 build.py /tmp/site/3dModels, then expose BS as tools/sticks/two-finger.js says, serve /tmp/site on 8765, and
//   node tools/swap/seat-swap.js <moorooka|logan|inverloch> [http://localhost:8765/3dModels] [screenshot folder]  (PLAYERS=2 for two players)
const { chromium, devices } = require('playwright');
const town = process.argv[2] || 'moorooka', base = process.argv[3] || 'http://localhost:8765/3dModels', out = process.argv[4] || '/tmp/swapshots';
require('fs').mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pages = [], log = [], errs = [];
  const fake = () => {
    window.__socks = [];
    window.WebSocket = class { constructor(url) { this.url = url; this.readyState = 0; window.__socks.push(this); setTimeout(() => { this.readyState = 1; this.onopen?.(); }, 30); }
      send(data) { const a = new Uint8Array(data), t = a[0] >> 4; if (t === 1) setTimeout(() => this.onmessage?.({ data: new Uint8Array([0x20, 2, 0, 0]).buffer }), 20); else if (t === 3) window.__mqttOut(this.url, Array.from(a)); }
      close() {} };
    window.__mqttIn = (url, bytes) => { for (const s of window.__socks) if (s.url === url) s.onmessage?.({ data: new Uint8Array(bytes).buffer }); };
  };
  const names = ['Tom Driver', 'Tom Rider', 'Tom Third'];
  const mk = async (i, dev) => { const c = await b.newContext(dev);
    await c.route(/ntfy|trystero/, r => r.abort());
    await c.exposeBinding('__mqttOut', async ({ page }, url, bytes) => { for (const q of pages) if (q !== page) q.evaluate(([u, x]) => window.__mqttIn?.(u, x), [url, bytes]).catch(() => {}); });
    await c.addInitScript(fake);
    await c.addInitScript(n => { try { localStorage.setItem('an-player', n); localStorage.setItem('an-player-asked', '1'); localStorage.setItem('an-tut', 'offered'); } catch {} }, names[i]);
    const p = await c.newPage(); p.setDefaultTimeout(180000); p.on('pageerror', e => errs.push(names[i] + ': ' + e.message));
    p.on('console', m => { if (m.type() === 'warning' && /swap|wheel/i.test(m.text())) errs.push(names[i] + ' warn: ' + m.text()); });
    pages.push(p); return p; };
  const n = +(process.env.PLAYERS || 3);
  const A = await mk(0, { viewport: { width: 1280, height: 800 } }), B = await mk(1, { ...devices['iPhone 13'] }), C3 = n > 2 ? await mk(2, { viewport: { width: 1024, height: 700 } }) : null;
  const all = pages.slice();
  await Promise.all(all.map(p => p.goto(`${base}/${town}/explore/`, { waitUntil: 'domcontentloaded' })));
  for (const p of all) { for (let i = 0, ok = 0; i < 500 && ok < 3; i++) { await p.waitForTimeout(500); ok = (!(await p.locator('.ex-load').count()) && await p.evaluate(() => !!(window.BS && BS.town?.model && BS.town?.car))) ? ok + 1 : 0; }
    for (let i = 0; i < 6; i++) { await p.evaluate(() => document.querySelector('.bs-askwrap .skip')?.click()); await p.waitForTimeout(200); }
    await p.evaluate(() => { if (!BS.town.walk) BS.fly.hot?.f?.(); }); }
  await sleep(5000);
  const ev = (p, f, a) => p.evaluate(f, a);
  const state = p => ev(p, () => { const C = BS.town.car, w = C.where?.(); return { veh: C.riding?.() ? 'ride' : w?.kind || null, w: w && { kind: w.kind, x: Math.round(w.x), y: w.y != null ? Math.round(w.y) : null, z: Math.round(w.z), v: w.speed != null ? Math.round(w.speed * 10) / 10 : null, air: w.air, with: w.with }, riders: (BS.town.peers?.riders?.() || []).map(r => r.name), swapShown: !document.querySelector('.bs-swap')?.hidden, pick: !document.querySelector('.bs-swap-pick')?.hidden }; });
  const peersOf = p => ev(p, () => (BS.town.peers?.list?.() || []).map(q => ({ id: q.id, name: q.name, k: q.k })));
  const idOf = async (p, name) => { for (let i = 0; i < 40; i++) { const L = await peersOf(p), q = L.find(q => q.name === name); if (q) return q.id; await sleep(500); } return null; };
  const say = (...a) => { console.log(...a); log.push(a); };
  // (a slow test machine runs the town at a few frames a second: give each check up to 20 s to come right)
  const until = async (ok, ms = 20000) => { const t = Date.now(); let r; do { r = await ok(); if (r.pass) return r; await sleep(1000); } while (Date.now() - t < ms); return r; };
  // put everyone at the driver's spot
  const at = await ev(A, () => ({ x: BS.fly.pos.x, z: BS.fly.pos.z }));
  for (const p of all.slice(1)) await ev(p, at => BS.town.standAt?.(at.x + 2, at.z + 2, 0, -0.1), at);
  await sleep(1500);
  const run = async (label, enter) => {
    say('==', label);
    await ev(A, () => BS.town.car.out?.()); for (const p of all.slice(1)) await ev(p, () => BS.town.car.out?.()); await sleep(800);
    const ok = await enter(); say('driver in:', ok, JSON.stringify(await state(A)));
    const aid = await idOf(B, 'Tom Driver'); say('driver id seen by rider', aid);
    for (const p of all.slice(1)) say('ride with:', await ev(p, id => BS.town.car.rideWith(id), aid));
    await sleep(2500); say('A', JSON.stringify(await state(A))); say('B', JSON.stringify(await state(B)));
    // get going (cars): stick forward for a bit
    await ev(A, () => { BS.fly.stick.y = 1; }); await sleep(2500); await ev(A, () => { BS.fly.stick.y = 0; });
    say('before swap A', JSON.stringify(await state(A)));
    await A.screenshot({ path: `${out}/${town}-${label}-A-before.png` });
    await ev(A, () => document.querySelector('.bs-swap').click()); await sleep(300);
    const st = await state(A); say('after click A', JSON.stringify(st));
    if (st.pick) { await A.screenshot({ path: `${out}/${town}-${label}-A-pick.png` }); const items = await ev(A, () => [...document.querySelectorAll('.bs-swap-pick button')].map(b => b.textContent)); say('pick list', JSON.stringify(items));
      await ev(A, () => [...document.querySelectorAll('.bs-swap-pick button')].find(b => b.textContent === 'Tom Rider')?.click()); }
    await sleep(2500);
    { const want = label === 'plane' ? 'plane' : 'car';
      const r = await until(async () => { const a = await state(A), b2 = await state(B); return { a, b2, pass: a.veh === 'ride' && b2.veh === want && (want !== 'plane' || b2.w.air) }; });
      say('A', JSON.stringify(r.a)); say('B', JSON.stringify(r.b2)); if (C3) say('C', JSON.stringify(await state(C3)));
      say(r.pass ? 'PASS' : 'FAIL', label, 'swap: driver now', r.a.veh, '/ rider now', r.b2.veh); }
    if (C3) { await sleep(5000); const r = await until(async () => { const c = await state(C3), b3 = await state(B); return { c, b3, pass: c.veh === 'ride' && c.w?.with === 'Tom Rider' && b3.riders.includes('Tom Third') }; });
      say('C later', JSON.stringify(r.c), 'B riders', JSON.stringify(r.b3.riders)); say(r.pass ? 'PASS' : 'FAIL', label, 'third passenger stays in, now with the new driver'); }
    await B.screenshot({ path: `${out}/${town}-${label}-B-after.png` }); await A.screenshot({ path: `${out}/${town}-${label}-A-after.png` });
    // and the new driver swaps back (on a phone)
    const bs = await state(B); if (bs.swapShown) { await B.locator('.bs-swap').tap().catch(async () => ev(B, () => document.querySelector('.bs-swap').click())); await sleep(400);
      if ((await state(B)).pick) { await B.screenshot({ path: `${out}/${town}-${label}-B-pick.png` }); await ev(B, () => [...document.querySelectorAll('.bs-swap-pick button')].find(b => b.textContent === 'Tom Driver')?.click()); }
      const r = await until(async () => { const a = await state(A), b2 = await state(B); return { a, b2, pass: b2.veh === 'ride' && a.veh === (label === 'plane' ? 'plane' : 'car') }; });
      say('back: A', JSON.stringify(r.a)); say('back: B', JSON.stringify(r.b2)); say(r.pass ? 'PASS' : 'FAIL', label, 'swap back'); }
    if (C3) { await sleep(5000); const r = await until(async () => { const c = await state(C3); return { c, pass: c.veh === 'ride' && c.w?.with === 'Tom Driver' }; }); say('C back', JSON.stringify(r.c)); say(r.pass ? 'PASS' : 'FAIL', label, 'third passenger back with the driver'); }
    else say('B has no swap button');
  };
  await run('car', () => ev(A, () => BS.town.car.grid(BS.fly.pos.x, BS.fly.pos.z, BS.fly.yaw + Math.PI)));
  await run('plane', () => ev(A, () => { const x = BS.fly.pos.x, z = BS.fly.pos.z; return BS.town.car.raceSwap('plane', x, z, 0, BS.town.car.probe().surf(x, z) + 90); }));
  console.log('errors:', errs.length ? errs.slice(0, 10).join('\n') : 'none');
  await b.close();
})();
