// Takes the pictures behind each town's link preview, standing in the street in Explore (Ash, 23 December 2026: "Update the images to be of
// things people will recognise from explore ground level view"). Then tools/share_cards.py puts the town's name over them.
//   python3 build.py /tmp/w/3dModels && (cd /tmp/w && python3 -m http.server 8765 --bind 127.0.0.1)
//   node tools/share_shots.cjs [moo|inv|logan|moo-rex|inv-rex] [x,z,yaw,pitch[,zoom]] [out.jpg]     (the last two try out another spot)
// Writes local/<slug>/explore-shot.jpg, 1200 x 630; with -rex, local/<slug>/rex-shot-help.jpg, the same place with the T-rex and the hotrod in it, for
// tools/rex_cards.py. at: where you stand and which way you look, in model metres, as in ?at= links; zoom: how much
// of the middle of the view is kept (1 all of it).
// rex and rod: [metres ahead, metres to the right, how much it's turned from facing you, size].
const { chromium } = require('playwright'); const path = require('path'), { execFileSync } = require('child_process');
const base = process.env.BASE || 'http://localhost:8765/3dModels', W = 1200, H = 630;
const SHOTS = {
  moo: { dir: 'moorooka', at: [-212, -445, 3.02, 0.01, 1.2] },     // Moorooka Square's corner of Beaudesert Road, with its tall sign
  inv: { dir: 'inverloch', at: [-183.6, -352.4, -0.47, 0.03] },  // the Rotary clock, the war memorial and The Hub
  logan: { dir: 'logan', at: [5782, -13290, -1.8, 0.04] },  // the council's front doors, its name and its flags
  'moo-rex': { dir: 'moorooka', at: [-212, -445, 3.43, 0.05], rex: [17, 2.6, 0.3, 1.5], rod: [8, 1.6, 2.6, 1], jaw: 0.6 },
  'inv-rex': { dir: 'inverloch', at: [-183.6, -352.4, -0.14, 0.06], rex: [15, 2.6, -0.1, 1.5], rod: [7.5, 2.4, 2.6, 1], jaw: 0.6 },
};
const [only, at, to] = process.argv.slice(2);
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [slug, s] of Object.entries(SHOTS)) { if (only ? slug !== only : s.rex) continue; const [x, z, yaw, pitch, zoom = 1] = at ? at.split(',').map(Number) : s.at, k = Math.max(1, zoom);
    const c = await b.newContext({ viewport: { width: Math.round(W * k), height: Math.round(H * k) } });
    // (moving cars off, so none stops right in front of the camera)
    // the page is served with the town's own state on window; nothing else is let out, so no one in the town sees a tester
    await c.route('**/*', async r => { const u = r.request().url(); if (!u.startsWith(new URL(base).origin)) return /cdnjs/.test(u) ? r.continue() : r.abort(); if (!/\/explore\/(\?.*)?$/.test(u)) return r.continue();
      const t = await (await r.fetch()).text(), a = 'const BS = { B: null'; if (!t.includes(a)) throw new Error('not there any more, put share_shots.cjs right: ' + a); const g = '  const TOWN_REX = {'; if (!t.includes(g)) throw new Error('not there any more, put share_shots.cjs right: ' + g);
      return r.fulfill({ body: t.replace(a, 'const BS = window.BS = { B: null').replace(g, '  window.anRex = () => [TOWN_REX, townRexParts(), townHotrodParts(true)];\n' + g), contentType: 'text/html' }); });
    await c.addInitScript(() => { window.WebSocket = class { constructor() { throw new Error('no sockets'); } }; try { for (const [k, v] of [['an-player', 'Tom'], ['an-player-asked', '1'], ['an-tut', 'offered'], ['an3d-off-reset-1', '1'], ['an3d-off', '["traffic"]'], ['an3d-moo', '{"gv":2,"lock":"high"}'], ['an3d-inv-graphics', '{"gv":2,"preset":"high"}']]) localStorage.setItem(k, v); } catch {} });
    const p = await c.newPage(); p.setDefaultTimeout(900000); await p.goto(`${base}/${s.dir}/explore/?at=${[x, z, yaw, pitch].join(',')}`, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => window.BS && BS.town?.model && BS.fly && !document.querySelector('.ex-load'), null, { polling: 1000 });
    if (s.rex) await p.evaluate(([x, z, yaw, rex, rod, jaw]) => { const m = BS.town.model, [J, R, H] = anRex(), rad = 180 / Math.PI, put = (L, Ms) => m.addParts(L.map((q, i) => ({ ...q, matrix: Array.from(Ms[i].toFloat64Array()) })));
      const at = ([d, r, h, k]) => { const px = x - Math.sin(yaw) * d + Math.cos(yaw) * r, pz = z - Math.cos(yaw) * d - Math.sin(yaw) * r; return new DOMMatrix().translate(px, m.groundAt(px, pz), pz).rotate(0, (yaw + h) * rad, 0).scale(k, k, k); };
      const X = at(rex), t = (M, v) => M.translate(...v), rx = (M, a) => M.rotate(a * rad, 0, 0), head = t(X, J.neck).rotate(0, 0.25 * rad, 0).multiply(new DOMMatrix().rotate(-0.3 * rad, 0, 0));
      put(R.slice(0, 7), [X, head, rx(t(head, J.jaw), jaw), rx(t(X, J.hipL), -0.3), rx(t(X, J.hipR), 0.3), t(X, J.tail).rotate(0, 0.25 * rad, 0), X]); if (rod) { const C = at(rod); put(H, H.map(() => C)); } }, [x, z, yaw, s.rex, s.rod, s.jaw]);
    // (no player, buttons or names over it: only what's drawn in the town's own canvas)
    await p.waitForTimeout(+process.env.WAIT || 25000); await p.addStyleTag({ content: 'body *{visibility:hidden!important}canvas{visibility:visible!important}#bsTown{visibility:hidden!important}' });
    const out = to || path.join(__dirname, '..', 'local', slug.split('-')[0], s.rex ? 'rex-shot-help.jpg' : 'explore-shot.jpg'), png = await p.screenshot({ timeout: 600000, clip: { x: Math.round(W * (k - 1) / 2), y: Math.round(H * (k - 1) / 2), width: W, height: H } });
    require('fs').writeFileSync(out + '.png', png); execFileSync('python3', ['-c', 'import sys,os;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=92);os.remove(sys.argv[1])', out + '.png', out]); console.log('wrote', out); await c.close(); }
  await b.close(); })().catch(e => { console.error(e); process.exit(1); });
