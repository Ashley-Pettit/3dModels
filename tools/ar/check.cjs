// Checks See the pipes (/moorooka/ar/ and /logan/ar/, ar/index.html) in a browser at phone size, with a fake camera, a fixed GPS fix and made-up
// motion events, and saves screenshots to OUT.
// Usage: python3 build.py /tmp/site/3dModels, (cd /tmp/site && python3 -m http.server 8765 --bind 127.0.0.1), then
//   node tools/ar/check.cjs [http://localhost:8765/3dModels] [OUT]
// What it checks:
//   - the preview draws the pipes, and its view matches the camera view's for the same place, heading and tilt;
//   - an Android phone (deviceorientationabsolute) and an iPhone (deviceorientation with webkitCompassHeading, alpha anywhere) both
//     face the heading they're given, with Moorooka's declination added;
//   - the card names what's under the +, and Line it up's "I'm standing on it" moves you onto the lid;
//   - a laptop (no motion events) drops back to the preview, and a fix far from Moorooka does too;
//   - Logan: closed to everyone but Ash (as its Services are); for Ash its tiles load round where you are, the card names the
//     water main under you, and the camera view faces the heading it's given there too.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const base = process.argv[2] || 'http://localhost:8765/3dModels', out = process.argv[3] || '/tmp/ar-check';
fs.mkdirSync(out, { recursive: true });
const META = { origin: [153.02584000000002, -27.53461], mpd: [98781.17895721617, 110811.97014871675] };
const ll = (x, z) => ({ latitude: META.origin[1] - z / META.mpd[1], longitude: META.origin[0] + x / META.mpd[0], accuracy: 4 });
const X = -120, Z = 525, HEAD = 40, PITCH = -30, DECL = 11.1;  // a Moorooka street with drains, gullies and manholes
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const near = (a, b, tol) => Math.abs(((a - b) % 360 + 540) % 360 - 180) <= tol;

(async () => {
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const ctx = async (geo = ll(X, Z)) => b.newContext({ ...devices['iPhone 13'], permissions: ['geolocation', 'camera', 'accelerometer', 'gyroscope', 'magnetometer'], geolocation: geo });
  const ready = p => p.waitForFunction(() => window.seePipes && seePipes.state().lines > 0 && seePipes.state().terrain, null, { timeout: 60000 });
  // the page starts the camera by itself (no start page), so the phone's motion is sent from the page's first moment: an init
  // script sends window.__o every 30 ms, as an Android phone's absolute event or an iPhone's (with webkitCompassHeading)
  const orient = (c, o, kind = 'abs') => c.addInitScript(([o, kind]) => { window.__o = o; window.__kind = kind;
    setInterval(() => { const o = window.__o; if (!o) return; if (window.__kind === 'ios') dispatchEvent(Object.assign(new Event('deviceorientation'), o));
      else dispatchEvent(Object.assign(new Event('deviceorientationabsolute'), { ...o, absolute: true })); }, 30); }, [o, kind]);
  const errs = p => { const e = []; p.on('pageerror', x => e.push(String(x))); p.on('console', m => { if (m.type() === 'error') e.push(m.text()); }); return e; };

  // 1. the preview, at the same spot, heading and tilt
  { const c = await ctx(), p = await c.newPage(), e = errs(p);
    await p.goto(`${base}/moorooka/ar/#preview&x=${X}&z=${Z}&h=${HEAD}&p=${PITCH}`); await ready(p); await p.waitForTimeout(800);
    ok(!(await p.isVisible('#intro')), 'no start page');
    const s = await p.evaluate(() => seePipes.state());
    ok(s.mode === 'preview' && near(s.cam.heading, HEAD, 0.5), `preview faces ${s.cam.heading.toFixed(1)}° (want ${HEAD}°)`);
    const card = await p.textContent('#card'); ok(!/Loading/.test(card), `preview card: ${card.trim().slice(0, 110)}`);
    await p.screenshot({ path: `${out}/1-preview.png` });
    ok(!e.length, 'preview: no errors ' + e.join(' | ')); await c.close(); }

  // 2. an Android phone: absolute orientation, magnetic
  const alphaFor = (head, beta) => ({ alpha: ((360 - head + DECL) % 360 + 360) % 360, beta, gamma: 0 });  // camera heading = 360 - alpha (true) when gamma is 0
  { const c = await ctx(); await orient(c, alphaFor(HEAD, 90 + PITCH)); const p = await c.newPage(), e = errs(p);
    await p.goto(`${base}/moorooka/ar/`); await ready(p);
    await p.waitForTimeout(3500);
    ok(!(await p.isVisible('#intro')) && await p.evaluate(() => !!document.querySelector('#cam').srcObject), 'opens straight into the camera (no start page)');
    const s = await p.evaluate(() => seePipes.state());
    ok(s.mode === 'ar', `android: still in the camera view (${s.mode})`);
    ok(near(s.cam.heading, HEAD, 0.5), `android: faces ${s.cam.heading.toFixed(1)}° (want ${HEAD}°)`);
    ok(Math.hypot(s.cam.x - X, s.cam.z - Z) < 0.5, `android: stands where the GPS says (${s.cam.x.toFixed(1)}, ${s.cam.z.toFixed(1)})`);
    await p.screenshot({ path: `${out}/2-android.png` });
    // Line it up: stand on the nearest lid
    await p.click('#calBtn'); await p.waitForTimeout(300); await p.click('[data-cal="more"]'); await p.waitForTimeout(200);
    const first = await p.$('#calNear [data-near="0"]');
    if (first) { const label = await first.textContent(); await first.click(); await p.waitForTimeout(600);
      const t = await p.evaluate(() => seePipes.state()); ok(Math.hypot(t.cal.x, t.cal.z) > 0.1, `line it up: stood on "${label.trim()}", moved ${Math.hypot(t.cal.x, t.cal.z).toFixed(1)} m`);
      await p.screenshot({ path: `${out}/3-lineitup.png` });
      await p.click('[data-cal="left"]'); await p.waitForTimeout(200); const t2 = await p.evaluate(() => seePipes.state()); ok(t2.cal.yaw === 1 && near(t2.cam.heading, HEAD + 1, 0.3), `line it up: Turn moves the heading to ${t2.cam.heading.toFixed(1)}°`);
      await p.click('[data-cal="reset"]'); await p.click('[data-cal="done"]'); }
    else ok(false, 'line it up: no lids listed');
    ok(!e.length, 'android: no errors ' + e.join(' | ')); await c.close(); }

  // 2b. Mark two lids: the GPS 3.6 m out and the compass 7° out; marking two lids puts both right, and holds you there
  { const err = [3, -2], bad = 7, c = await ctx(ll(X + err[0], Z + err[1])); await orient(c, alphaFor(HEAD + bad, 90 + PITCH)); const p = await c.newPage(), e = errs(p);
    await p.goto(`${base}/moorooka/ar/`); await ready(p);
    await p.waitForTimeout(3000);
    const lids = await p.evaluate(([x, z]) => seePipes.lids(x, z, 25), [X, Z]);
    let pair = null; for (const a of lids) for (const b of lids) { const d = Math.hypot(a.x - b.x, a.z - b.z); if (d > 5 && d < 25 && (!pair || d > pair.d)) pair = { a, b, d }; }
    const third = pair && lids.filter(q => q !== pair.a && q !== pair.b && Math.hypot(q.x - pair.a.x, q.z - pair.a.z) > 4 && Math.hypot(q.x - pair.b.x, q.z - pair.b.z) > 4)[0];
    if (!pair) ok(false, 'mark: no two lids near the test spot');
    else { // what the phone would make of each lid: seen from where it now thinks it is
      // (turned by however far its heading is out at the time: the compass's 7° at first, none once lined up)
      const seen = async q => { const s = await p.evaluate(() => seePipes.state()), r = (s.cam.heading - HEAD) * Math.PI / 180, dx = q.x - X, dz = q.z - Z;
        return [s.cam.x + dx * Math.cos(r) - dz * Math.sin(r), s.cam.z + dx * Math.sin(r) + dz * Math.cos(r)]; };
      await p.click('#calBtn'); await p.waitForTimeout(400);
      // the sheet: one step at a time, the + moved up into the camera you can see, with its yellow ring
      const ui = await p.evaluate(() => { const a = document.getElementById('aim').getBoundingClientRect(), c = document.getElementById('cal').getBoundingClientRect(), t = document.getElementById('top').getBoundingClientRect();
        return { h: document.getElementById('calH').textContent, aimY: a.top + a.height / 2, sheetTop: c.top, topBottom: t.bottom, ring: getComputedStyle(document.querySelector('#aim .ring')).display, mark: document.getElementById('markBtn').textContent }; });
      ok(ui.h === 'Point the + at a lid' && ui.ring === 'block' && ui.aimY > ui.topBottom + 30 && ui.aimY < ui.sheetTop - 40 && ui.mark === 'Mark this lid', `calibrate opens on step 1 with the + clear of the sheet (+ at ${ui.aimY.toFixed(0)}, sheet at ${ui.sheetTop.toFixed(0)})`);
      await p.screenshot({ path: `${out}/2b-open.png` });
      // the real Mark button: where several lids could be it, numbers sit on the drawn ones and tapping one marks it
      await p.click('#markBtn'); await p.waitForTimeout(400);
      const asked = await p.evaluate(() => ({ asking: seePipes.asking(), n: document.querySelectorAll('#badges button').length, h: document.getElementById('calH').textContent, shown: [...document.querySelectorAll('#badges button')].filter(b => b.style.display !== 'none').length }));
      if (asked.asking) { ok(asked.n >= 2 && asked.shown >= 1 && asked.h === 'Which lid is it?', `several lids near the +: asks which, with ${asked.n} numbers (${asked.shown} on screen)`);
        await p.screenshot({ path: `${out}/2b-which.png` });
        const b = await p.$$('#badges button'); let tapped = false; for (const x of b) if (await x.isVisible()) { await x.click(); tapped = true; break; }
        await p.waitForTimeout(400); const t1 = await p.evaluate(() => ({ asking: seePipes.asking(), h: document.getElementById('calH').textContent, dots: document.querySelectorAll('#calDots i.on').length, mark: document.getElementById('markBtn').textContent, lined: seePipes.state().hold.lined }));
        ok(tapped && !t1.asking && t1.h === 'Calibrated on one ✓' && t1.dots === 1 && t1.mark === 'Mark a 2nd lid' && t1.lined, `one lid is already calibrated (${tapped}): "${t1.h}", ${t1.dots} dot, then "${t1.mark}"`); }
      else { const t1 = await p.evaluate(() => ({ h: document.getElementById('calH').textContent })); ok(/Calibrated on one|Point|No lid/.test(t1.h), `mark at the +: "${t1.h}"`); }
      await p.click('[data-cal="reset"]'); await p.waitForTimeout(1500);
      // a mark that could be one of several lids: numbers sit on the drawn ones, and tapping one marks it
      { const many = lids.map(q => ({ q, n: lids.filter(r => Math.hypot(r.x - q.x, r.z - q.z) <= 8).length })).sort((a, b) => b.n - a.n)[0];
        if (many && many.n >= 2) { await p.evaluate(([x, z]) => seePipes.markSeen(x, z), await seen(many.q)); await p.waitForTimeout(500);
          const w = await p.evaluate(() => ({ asking: seePipes.asking(), h: document.getElementById('calH').textContent, n: document.querySelectorAll('#badges button').length, list: document.querySelectorAll('#calPick button').length, shown: [...document.querySelectorAll('#badges button')].filter(b => b.style.display !== 'none').length }));
          ok(w.asking && w.h === 'Which lid is it?' && w.n === w.list, `which lid: ${w.n} numbers on the camera (${w.shown} in view) and in the list`);
          await p.screenshot({ path: `${out}/2b-which.png` });
          // a number on the camera if one's in view, otherwise the list
          let tapped = false; for (const x of await p.$$('#badges button')) if (await x.evaluate(b => b.style.display !== 'none')) { await x.click(); tapped = 'camera'; break; }
          if (!tapped) { await p.click('#calPick button'); tapped = 'list'; }
          await p.waitForTimeout(400); const t1 = await p.evaluate(() => ({ asking: seePipes.asking(), h: document.getElementById('calH').textContent, dots: document.querySelectorAll('#calDots i.on').length, mark: document.getElementById('markBtn').textContent, lined: seePipes.state().hold.lined }));
          ok(tapped && !t1.asking && t1.h === 'Calibrated on one ✓' && t1.dots === 1 && t1.mark === 'Mark a 2nd lid' && t1.lined, `one lid is already calibrated (${tapped}): "${t1.h}", ${t1.dots} dot, then "${t1.mark}"`);
          await p.screenshot({ path: `${out}/2b-second.png` });
          await p.click('[data-cal="reset"]'); await p.waitForTimeout(1500); } }
      // (where the + was, and the drawn lid tapped when it asks which one)
      await p.evaluate(([x, z, tx, tz]) => seePipes.markSeen(x, z, tx, tz), [...await seen(pair.a), pair.a.x, pair.a.z]); await p.waitForTimeout(300);
      await p.evaluate(([x, z, tx, tz]) => seePipes.markSeen(x, z, tx, tz), [...await seen(pair.b), pair.b.x, pair.b.z]); await p.waitForTimeout(1200);
      const s = await p.evaluate(() => seePipes.state());
      ok(s.hold.lined && Math.hypot(s.cam.x - X, s.cam.z - Z) < 0.3 && near(s.cam.heading, HEAD, 0.4), `mark two lids (${pair.a.name}, ${pair.b.name}, ${pair.d.toFixed(1)} m apart): at (${s.cam.x.toFixed(2)}, ${s.cam.z.toFixed(2)}), facing ${s.cam.heading.toFixed(2)}°; "${s.note.slice(0, 70)}…"`);
      await p.screenshot({ path: `${out}/2b-marked.png` });
      // a third lid tightens it (a least-squares fit over all three), and it says how well they agree
      if (third) { await p.evaluate(([x, z, tx, tz]) => seePipes.markSeen(x, z, tx, tz), [...await seen(third), third.x, third.z]); await p.waitForTimeout(800);
        const s3 = await p.evaluate(() => seePipes.state());
        ok(s3.hold.lined && Math.hypot(s3.cam.x - X, s3.cam.z - Z) < 0.3 && near(s3.cam.heading, HEAD, 0.4) && /agree/.test(s3.note), `mark a third lid: "${s3.note.slice(0, 60)}…"`); }
      // standing still with the GPS jumping 4 m: held, the lines don't move
      await c.setGeolocation(ll(X + 4, Z + 4)); await p.waitForTimeout(2500);
      const t = await p.evaluate(() => seePipes.state()); ok(Math.hypot(t.cam.x - X, t.cam.z - Z) < 0.3, `held: the GPS jumped 4 m and the view stayed (${Math.hypot(t.cam.x - X, t.cam.z - Z).toFixed(2)} m)`); }
    ok(!e.length, 'mark: no errors ' + e.join(' | ')); await c.close(); }

  // 3. an iPhone: alpha starts anywhere, webkitCompassHeading is the camera's magnetic heading
  { const c = await ctx(); await orient(c, { alpha: 123, beta: 90 + PITCH, gamma: 0, webkitCompassHeading: ((HEAD - DECL) % 360 + 360) % 360, webkitCompassAccuracy: 10 }, 'ios');
    const p = await c.newPage(), e = errs(p);
    await p.goto(`${base}/moorooka/ar/`); await ready(p);
    await p.waitForTimeout(3500);
    const s = await p.evaluate(() => seePipes.state());
    ok(s.mode === 'ar' && near(s.cam.heading, HEAD, 0.5), `iphone: faces ${s.cam.heading.toFixed(1)}° (want ${HEAD}°)`);
    await p.screenshot({ path: `${out}/4-iphone.png` });
    // sideways in the hand (landscape), tilted: the heading still comes from the compass
    // (the gyro's alpha keeps the same arbitrary start as before: turned and rolled, it moves with the compass)
    await p.evaluate(({ head, first, decl }) => { const r = Math.PI / 180, beta = 70, gamma = 15, mag = ((head - decl) % 360 + 360) % 360;
      const h0 = Math.atan2(-Math.sin(gamma * r), Math.sin(beta * r) * Math.cos(gamma * r)) / r;  // the camera's heading at alpha 0
      const k = 123 - ((360 - first) + decl), alpha = (((h0 - head) + decl + k) % 360 + 360) % 360;
      window.__o = { alpha, beta, gamma, webkitCompassHeading: mag, webkitCompassAccuracy: 10 }; }, { head: HEAD + 30, first: HEAD, decl: DECL });
    await p.waitForTimeout(2500);
    const s2 = await p.evaluate(() => seePipes.state());
    ok(near(s2.cam.heading, HEAD + 30, 1.5), `iphone, rolled 15°: faces ${s2.cam.heading.toFixed(1)}° (want ${HEAD + 30}°)`);
    ok(!e.length, 'iphone: no errors ' + e.join(' | ')); await c.close(); }

  // 4. a laptop: a camera but no motion events, so the preview
  { const c = await ctx(), p = await c.newPage();
    await p.goto(`${base}/moorooka/ar/`); await ready(p); await p.waitForTimeout(3500);
    const s = await p.evaluate(() => seePipes.state()); const msg = await p.textContent('#banner');
    ok(s.mode === 'preview' && /motion/.test(msg), `laptop: preview instead ("${msg.trim().slice(0, 60)}…")`); await c.close(); }

  // 5. far from Moorooka (the Brisbane CBD)
  { const c = await ctx({ latitude: -27.4698, longitude: 153.0251, accuracy: 10 }); await orient(c, { alpha: 0, beta: 60, gamma: 0 }); const p = await c.newPage();
    await p.goto(`${base}/moorooka/ar/`); await ready(p);
    await p.waitForTimeout(3000);
    const s = await p.evaluate(() => seePipes.state()); const msg = await p.textContent('#banner');
    ok(s.mode === 'preview' && /km outside Moorooka/.test(msg), `far away: "${msg.trim().slice(0, 70)}…"`);
    await p.screenshot({ path: `${out}/5-far.png` }); await c.close(); }

  // 5b. GPS out by more than 5 m: no pipes, just "Stand in the open"; within 5 m they come back
  { const c = await ctx({ ...ll(X, Z), accuracy: 12 }); await orient(c, alphaFor(HEAD, 90 + PITCH)); const p = await c.newPage(), e = errs(p);
    await p.goto(`${base}/moorooka/ar/`); await ready(p); await p.waitForTimeout(3000);
    const g = await p.evaluate(() => ({ gate: !document.getElementById('gate').hidden, text: document.getElementById('gate').textContent, drawn: seePipes.state().gated, aim: getComputedStyle(document.getElementById('aim')).display }));
    ok(g.gate && g.drawn && /Stand in the open to get better GPS reception/.test(g.text) && /±12 m/.test(g.text) && g.aim === 'none', `GPS ±12 m: no pipes, "${g.text.trim().slice(0, 80)}…"`);
    await p.screenshot({ path: `${out}/5b-gate.png` });
    await c.setGeolocation({ ...ll(X, Z), accuracy: 4 }); await p.waitForTimeout(3000);
    const g2 = await p.evaluate(() => ({ gate: !document.getElementById('gate').hidden, gated: seePipes.state().gated }));
    ok(!g2.gate && !g2.gated, 'GPS ±4 m: the pipes come back');
    ok(!e.length, 'gate: no errors ' + e.join(' | ')); await c.close(); }
  // 5c. an iPhone opened from a link (no tap to ask for motion with): one Tap to start button, and the camera is already on
  { const c = await ctx(); await orient(c, null);
    await c.addInitScript(() => { let granted = false; const rp = () => navigator.userActivation?.isActive ? (granted = true, window.__o = window.__go, Promise.resolve('granted')) : granted ? Promise.resolve('granted') : Promise.reject(new Error('needs a tap'));
      DeviceOrientationEvent.requestPermission = rp; DeviceMotionEvent.requestPermission = rp; });
    await c.addInitScript(o => { window.__go = o; }, alphaFor(HEAD, 90 + PITCH));
    const p = await c.newPage(), e = errs(p);
    await p.goto(`${base}/moorooka/ar/`); await ready(p); await p.waitForTimeout(1500);
    const t0 = await p.evaluate(() => ({ tap: !document.getElementById('tapStart').hidden, cam: !!document.querySelector('#cam').srcObject, mode: seePipes.state().mode }));
    ok(t0.tap && t0.cam && t0.mode === 'ar', `iphone from a link: the camera's on and one Tap to start shows (${JSON.stringify(t0)})`);
    await p.screenshot({ path: `${out}/5c-tap.png` });
    await p.click('#tapGo'); await p.waitForTimeout(3500);
    const t1 = await p.evaluate(() => ({ tap: !document.getElementById('tapStart').hidden, mode: seePipes.state().mode, heading: seePipes.state().cam.heading }));
    ok(!t1.tap && t1.mode === 'ar' && near(t1.heading, HEAD, 0.5), `tapped: motion on, faces ${t1.heading.toFixed(1)}°`);
    ok(!e.length, 'tap to start: no errors ' + e.join(' | ')); await c.close(); }

  // 6. Logan: Ash only, read a tile at a time
  const LM = { origin: [153.04500000000002, -27.7625], mpd: [98576.65, 110815.62] };
  const lll = (x, z) => ({ latitude: LM.origin[1] - z / LM.mpd[1], longitude: LM.origin[0] + x / LM.mpd[0], accuracy: 4 });
  const LX = 5430, LZ = -13110;  // on a 150 mm water main near the council's offices, running south
  { const c = await ctx(lll(LX, LZ)), p = await c.newPage();
    await p.goto(`${base}/logan/ar/`); await p.waitForTimeout(1500);
    ok(await p.isVisible('#closed') && !(await p.isVisible('#go')), 'logan, not Ash: "Not open yet", no start button'); await c.close(); }
  { const c = await ctx(lll(LX, LZ)); await c.addInitScript(() => localStorage.setItem('an-player', 'Ash')); await orient(c, { alpha: ((360 - 188 + 11.2) % 360 + 360) % 360, beta: 60, gamma: 0 }); const p = await c.newPage(), e = errs(p);
    await p.goto(`${base}/logan/ar/#preview&x=${LX}&z=${LZ}&h=188&p=-45`); await p.waitForFunction(() => window.seePipes && seePipes.state().terrain && seePipes.state().on.length === 4, null, { timeout: 60000 });
    await p.waitForFunction(() => seePipes.state().lines > 200, null, { timeout: 30000 }); await p.waitForTimeout(1500);
    const s = await p.evaluate(() => seePipes.state()), card = (await p.textContent('#card')).trim();
    ok(/Water main, 150 mm|hydrant/i.test(card), `logan preview card (the main under you, or the hydrant beside it): ${card.slice(0, 90)}`);
    await p.screenshot({ path: `${out}/6-logan-preview.png` });
    await p.goto(`${base}/logan/ar/#x=${LX}&z=${LZ}`); await p.reload(); await p.waitForFunction(() => window.seePipes && seePipes.state().terrain, null, { timeout: 60000 });
    await p.waitForTimeout(3500);
    const t = await p.evaluate(() => seePipes.state());
    ok(t.mode === 'ar' && near(t.cam.heading, 188, 0.5) && Math.hypot(t.cam.x - LX, t.cam.z - LZ) < 0.5, `logan camera view: faces ${t.cam.heading.toFixed(1)}°, at (${t.cam.x.toFixed(1)}, ${t.cam.z.toFixed(1)})`);
    await p.screenshot({ path: `${out}/7-logan-ar.png` });
    ok(!e.length, 'logan: no errors ' + e.join(' | ')); await c.close(); }
  // Logan's page opened at home in Moorooka: each town is its own model, so it hands over to Moorooka's page
  { const c = await ctx(ll(X, Z)); await c.addInitScript(() => localStorage.setItem('an-player', 'Ash')); await orient(c, { alpha: 0, beta: 60, gamma: 0 }); const p = await c.newPage();
    await p.goto(`${base}/logan/ar/`); await p.waitForFunction(() => window.seePipes && seePipes.state().terrain, null, { timeout: 60000 });
    await p.waitForTimeout(3000); const msg = (await p.textContent('#banner')).trim(), href = await p.getAttribute('#banner a.go', 'href').catch(() => null);
    ok(/You're in Moorooka/.test(msg) && href === '../../moorooka/ar/', `logan page in Moorooka: "${msg}" -> ${href}`);
    await p.screenshot({ path: `${out}/8-handover.png` });
    await Promise.all([p.waitForURL(/moorooka\/ar\//), p.click('#banner a.go')]); ok(/moorooka\/ar\/$/.test(p.url()), 'the button opens ' + p.url()); await c.close(); }

  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
})();
