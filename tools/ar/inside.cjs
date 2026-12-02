// Checks See the pipes inside the 3D model: the menu item opens it in a frame over Explore, the model and Explore's frame rest while
// it's open (the model looking at the sky), and its 3D button closes it and puts the view back. Also that What's here no longer ends with the three notes.
// Usage: python3 build.py /tmp/site/3dModels, expose BS (sed -i 's/  const BS = { B: null/  const BS = window.BS = { B: null/'
//   /tmp/site/3dModels/*/explore/index.html), serve /tmp/site on 8765, then node tools/ar/inside.cjs <moorooka|logan> [base] [out.png]
const { chromium, devices } = require('playwright');
const town = process.argv[2] || 'moorooka', base = process.argv[3] || 'http://localhost:8765/3dModels', shot = process.argv[4] || `/tmp/ar-inside-${town}.png`;
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const c = await b.newContext({ ...devices['iPhone 13'], permissions: ['geolocation', 'camera', 'accelerometer', 'gyroscope', 'magnetometer'], geolocation: { latitude: -27.5299, longitude: 153.0246, accuracy: 4 } });
  await c.route(/shiftr|emqx|ntfy|trystero/, r => r.abort());
  await c.addInitScript(() => { window.WebSocket = class { constructor() { throw new Error('no sockets'); } }; try { localStorage.setItem('an-player', 'Ash'); localStorage.setItem('an-player-asked', '1'); localStorage.setItem('an-tut', '1'); } catch {} });
  const p = await c.newPage(); p.setDefaultTimeout(240000); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`${base}/${town}/explore/`, { waitUntil: 'domcontentloaded' });
  for (let i = 0; i < 400; i++) { await p.waitForTimeout(500); if (!(await p.locator('.ex-load').count()) && await p.evaluate(() => { const b = document.getElementById('bsSvcBtn'); return !!(window.BS && BS.town?.model) && !!b && !b.hidden && !!b.offsetParent; })) break; }
  for (let i = 0; i < 6; i++) { await p.evaluate(() => document.querySelector('.bs-askwrap .skip')?.click()); await p.waitForTimeout(300); }
  await p.evaluate(() => document.getElementById('bsSvcBtn').click()); await p.waitForSelector('[data-svc="ar"]', { state: 'attached' }); await p.waitForTimeout(600);
  const tail = await p.evaluate(() => [...document.querySelectorAll('#bsSvcList > p')].map(e => e.textContent.slice(0, 40)));
  if (town === 'moorooka') ok(!tail.some(t => /Never dig|Urban Utilities|aren't published/.test(t)), `What's here ends with no notes (${tail.length} left)`);
  const url0 = p.url();
  await p.evaluate(() => document.querySelector('[data-svc="ar"]').click()); await p.waitForSelector('.bs-ar iframe'); await p.waitForTimeout(800);
  const st = await p.evaluate(() => ({ open: !!BS.arOpen, pitch: BS.town.model.getCamera().pitch, hid: document.getElementById('bsTown').style.visibility || getComputedStyle(document.querySelector('.bs-ar').previousElementSibling || document.body).visibility, list: document.getElementById('bsSvcList').hidden }));
  ok(p.url() === url0 && st.open && st.pitch > 1.5 && st.list, `opens over the model (same page; Explore resting, the model looking at the sky: pitch ${st.pitch.toFixed(2)}; list closed: ${st.list})`);
  const fr = p.frameLocator('.bs-ar iframe');
  const src = await p.getAttribute('.bs-ar iframe', 'src'); ok(new RegExp(`/${town}/ar/#x=`).test(src), 'the frame is ' + src.replace(/^.*\/3dModels/, ''));
  // no start page: the camera starts by itself (the phone's motion is sent from the frame's first moment)
  const fh = await (await p.$('.bs-ar iframe')).contentFrame();
  await fh.waitForFunction(() => window.seePipes && seePipes.state().mode !== 'intro', null, { timeout: 60000 });
  const s = await fh.evaluate(() => seePipes.state()), intro = await fh.isVisible('#intro');
  ok(['ar', 'preview'].includes(s.mode) && !intro, `inside: the camera started by itself, no start page (${s.mode}${s.mode === 'preview' ? ': ' + (await fh.textContent('#banner')).slice(0, 60) : ''})`);
  await p.screenshot({ path: shot });
  await fr.locator('#back').click(); await p.waitForTimeout(800);
  const after = await p.evaluate(() => ({ gone: !document.querySelector('.bs-ar'), open: !!BS.arOpen, pitch: BS.town.model.getCamera().pitch, F: BS.fly?.pitch }));
  ok(after.gone && !after.open && Math.abs(after.pitch - after.F) < 0.2, `its 3D button closes it and the view comes back (pitch ${after.pitch.toFixed(2)}, Explore's ${after.F?.toFixed(2)})`);
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  await b.close(); console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
})();
