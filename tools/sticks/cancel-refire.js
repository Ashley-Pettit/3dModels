// An iPhone cancels a thumb that's still down and gives it back as a new touch (Ash, 7 December 2026). Checks the sticks keep it.
// Usage: as two-finger.js: node tools/sticks/cancel-refire.js <inverloch|moorooka|logan> (serves /tmp/site/3dModels on 8766)
const { chromium } = require('playwright');
(async () => {
  const town = process.argv[2] || 'inverloch';
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const c = await b.newContext({ viewport: { width: 395, height: 677 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
  await c.route(/shiftr|emqx|ntfy|trystero/, r => r.abort());
  await c.addInitScript(() => { window.WebSocket = class { constructor() { throw new Error('no sockets'); } }; try { localStorage.setItem('an-player', 'Ash'); localStorage.setItem('an-player-asked', '1'); localStorage.setItem('an-tut', 'offered'); } catch {} });
  const p = await c.newPage(); p.setDefaultTimeout(60000); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await p.goto(`${process.argv[3] || 'http://127.0.0.1:8766/3dModels'}/${town}/explore/`, { waitUntil: 'domcontentloaded' });
  for (let i = 0; i < 300; i++) { await p.waitForTimeout(500); if (!(await p.locator('.ex-load').count()) && await p.evaluate(() => !!(window.BS && BS.town?.model))) break; }
  for (let i = 0; i < 6; i++) { await p.evaluate(() => document.querySelector('.bs-askwrap .skip')?.click()); await p.waitForTimeout(300); }
  await p.evaluate(() => { if (!BS.town.walk) BS.fly.hot?.f?.(); }); await p.waitForTimeout(2000);
  await p.evaluate(() => {
    const stick = document.querySelector('#bsFly .bs-joy[data-joy="move"]'), r = stick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, gl = document.getElementById('bsGl');
    const look = document.querySelector('#bsFly .bs-joy[data-joy="look"]').getBoundingClientRect();
    const T = (id, x, y, target) => new Touch({ identifier: id, target, clientX: x, clientY: y, pageX: x, pageY: y, screenX: x, screenY: y, radiusX: 10, radiusY: 10, force: 1 });
    const live = new Map();
    window.__ev = (type, id, x, y, target) => { const t = T(id, x, y, target || live.get(id)?.target || stick); if (type === 'touchstart') live.set(id, t); else if (type === 'touchmove') live.set(id, t); else live.delete(id);
      const all = [...live.values()]; t.target.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: type !== 'touchcancel', composed: true, changedTouches: [t], touches: all, targetTouches: all.filter(q => q.target === t.target) })); };
    window.__geo = { cx, cy, gl, stick, lx: look.left + look.width / 2, ly: look.top + look.height / 2, lookEl: document.querySelector('#bsFly .bs-joy[data-joy="look"]') };
  });
  const st = () => p.evaluate(() => [+BS.fly.stick.x.toFixed(2), +BS.fly.stick.y.toFixed(2), BS.fly.joys[0].held(), +BS.fly.lookStick.x.toFixed(2)]);
  const ev = (type, id, dx, dy, tgt) => p.evaluate(([type, id, dx, dy, tgt]) => { const G = window.__geo; window.__ev(type, id, G.cx + dx, G.cy + dy, tgt === 'gl' ? G.gl : tgt === 'stick' ? G.stick : undefined); }, [type, id, dx, dy, tgt]);
  const out = [];
  // A: cancel, then the thumb comes back as a new touch on the view (pushed past the stick's edge)
  await ev('touchstart', 1, 0, -30, 'stick'); await ev('touchmove', 1, 10, -70); out.push(['A held', await st()]);
  await ev('touchcancel', 1, 10, -70); await p.waitForTimeout(30); out.push(['A after cancel', await st()]);
  await ev('touchstart', 2, 12, -72, 'gl'); await p.waitForTimeout(400); out.push(['A refired, 0.4 s on', await st()]);
  await ev('touchmove', 2, -40, -20); out.push(['A moved left', await st()]);
  await ev('touchend', 2, -40, -20); out.push(['A lifted', await st()]);
  // B: the new touch first, then the old one cancelled
  await ev('touchstart', 3, 0, -40, 'stick'); await ev('touchstart', 4, 2, -41, 'stick'); await ev('touchcancel', 3, 0, -40); await p.waitForTimeout(400); out.push(['B swapped, 0.4 s on', await st()]);
  await ev('touchmove', 4, 30, 0); out.push(['B moved right', await st()]); await ev('touchend', 4, 30, 0); out.push(['B lifted', await st()]);
  // C: cancelled and nothing comes back: lets go after a quarter of a second
  await ev('touchstart', 5, 0, -40, 'stick'); await ev('touchcancel', 5, 0, -40); await p.waitForTimeout(100); out.push(['C 0.1 s', await st()]); await p.waitForTimeout(500); out.push(['C 0.6 s', await st()]);
  // D: move thumb held, the other thumb on the Look stick isn't taken by Move
  await ev('touchstart', 6, 0, -40, 'stick');
  await p.evaluate(() => { const G = window.__geo; window.__ev('touchstart', 7, G.lx + 30, G.ly, G.lookEl); }); out.push(['D both', await st()]);
  await p.evaluate(() => { const G = window.__geo; window.__ev('touchend', 7, G.lx + 30, G.ly, G.lookEl); }); await ev('touchend', 6, 0, -40); out.push(['D up', await st()]);
  // E: both cancelled at once and both given back (all in one go, as the phone sends them)
  await p.evaluate(() => { const G = window.__geo, E = window.__ev; E('touchstart', 8, G.cx, G.cy - 40, G.stick); E('touchstart', 9, G.lx - 30, G.ly, G.lookEl); });
  await p.evaluate(() => { const G = window.__geo, E = window.__ev; E('touchcancel', 8, G.cx, G.cy - 40); E('touchcancel', 9, G.lx - 30, G.ly); E('touchstart', 10, G.cx, G.cy - 40, G.stick); E('touchstart', 11, G.lx - 30, G.ly, G.gl); });
  await p.waitForTimeout(600); out.push(['E both back, 0.6 s on', await st()]);
  await p.evaluate(() => { const G = window.__geo, E = window.__ev; E('touchmove', 11, G.lx + 40, G.ly); }); out.push(['E look moved right', await st()]);
  await p.evaluate(() => { const G = window.__geo, E = window.__ev; E('touchend', 10, G.cx, G.cy - 40); E('touchend', 11, G.lx + 40, G.ly); }); out.push(['E up', await st()]);
  for (const o of out) console.log(JSON.stringify(o));
  console.log('log', JSON.stringify(await p.evaluate(() => BS.stickLog)));
  console.log(errs.join('\n') || 'no page errors'); await b.close();
})();
