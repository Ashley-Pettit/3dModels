// App Store screenshots and a bundle check for Inverloch Prime (app-ios/README.md).
// Serves nothing itself: point it at the iPhone app's web folder served as the site root, with BS exposed:
//   cp -r app-ios/www /tmp/shots && sed -i 's/  const BS = { B: null/  const BS = window.BS = { B: null/' /tmp/shots/index.html
//   (cd /tmp/shots && python3 -m http.server 8765 --bind 127.0.0.1) & node app-ios/screenshots/shoot.cjs http://127.0.0.1:8765/ app-ios/screenshots/out
// It opens the page as the app would (window.EXPLORE_APP set by the page itself), lists any of the app's own files that fail to
// load (a file prepare_www.py left out), and saves portrait screenshots at Apple's two iPhone sizes:
//   6.3" (iPhone 17 Pro, "Dynamic Island, medium", required): 402 x 874 points at 3x = 1206 x 2622
//   6.9" (iPhone 17 Pro Max, "Dynamic Island, large"): 440 x 956 points at 3x = 1320 x 2868
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const base = process.argv[2] || 'http://127.0.0.1:8765/', out = process.argv[3] || 'out';
const SIZES = [['6.3in', 402, 874], ['6.9in', 440, 956]];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const report = { missing: [], errors: [] };
  for (const [tag, w, h] of SIZES) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' });
    await c.route(/shiftr|emqx|ntfy\.sh|nostr|relay\.|workers\.dev/, r => r.abort());  // no multiplayer or usage notes from a test
    await c.routeWebSocket(/.*/, () => {});  // (the relays are web sockets, which route() above doesn't see: a real player turned up in a picture, 27 December 2026)
    // (testers are Tom: CLAUDE.md. an-eo-seen: no New tag on Layers)
    await c.addInitScript(() => { try { localStorage.setItem('an-player', 'Tom'); localStorage.setItem('an-player-asked', '1'); localStorage.setItem('an-tut', 'offered'); localStorage.setItem('an-eo-seen', '1'); } catch {} });
    const p = await c.newPage(); p.setDefaultTimeout(180000);
    p.on('pageerror', e => report.errors.push(`${tag}: ${e.message}`));
    p.on('response', r => { const u = r.url(); if (u.startsWith(base) && r.status() >= 400) report.missing.push(`${r.status()} ${u.slice(base.length)}`); });
    await p.goto(base, { waitUntil: 'domcontentloaded' });
    for (let i = 0, ok = 0; i < 480 && ok < 4; i++) { await p.waitForTimeout(500); ok = (!(await p.locator('.ex-load').count()) && await p.evaluate(() => !!(window.BS && BS.town?.model))) ? ok + 1 : 0; }
    for (let i = 0; i < 8; i++) { await p.evaluate(() => document.querySelector('.bs-askwrap .skip')?.click()); await p.waitForTimeout(300); }
    await p.waitForTimeout(8000);
    const shot = async (name, wait = 6000) => { await p.waitForTimeout(wait); const f = path.join(out, `${tag}-${name}.png`); await p.screenshot({ path: f }); console.log('saved', f); };
    await shot('1-aerial');
    // (Norman Road is left out until its houses no longer rest on Street View: see the listing's rejection risks. So is the
    // carnival, which goes home on 26 January.) On foot at a spot from New to check in app.html: x, z, yaw, pitch
    const stand = async (x, z, yaw, pitch) => { const at = () => p.evaluate(([x, z, yaw, pitch]) => { const F = BS.fly;
      if (!BS.town.walk) F.hot?.f?.(); F.pos.set(x, (F.heightAt?.(x, z) ?? F.pos.y - 1.7) + 1.7, z); F.yaw = yaw; F.pitch = pitch; }, [x, z, yaw, pitch]);
      await at(); await p.waitForTimeout(4000); await at(); };
    await stand(-189.3, -355, -1.211, 0.08); await shot('2-clock');
    // then a few steps to the first parked car, into it, and down A'Beckett Street towards the bakery by itself
    // (one was parked beside you at the clock's spot until 28 December 2026: the kerb comes out there now, with garden beds along it)
    await stand(-189.5, -349, 0.4, 0);
    await p.locator('#bsCarBtn', { hasText: /\bcar\b/i }).click(); await p.waitForTimeout(3000);  // (by its id: its words have changed once already)
    await p.evaluate(() => BS.town.car.driveTo(-75, -341));
    await p.waitForFunction(() => BS.fly.pos.x > -158 && BS.fly.pos.x < -110, null, { timeout: 600000, polling: 200 }); await shot('3-driving', 0);  // (it's a loop round the clock first, and this machine draws a frame or two a second: two minutes wasn't always enough)
    await p.evaluate(() => BS.town.car.enter()); await p.waitForTimeout(2000);
    // the Qantassaurus wanders about by the shell museum, so go to where he is and look at him
    await stand(-70.27, -279.35, 2.2, -0.1); await p.waitForFunction(() => { const t = document.querySelector('.bs-arlo-tag'); return t && !t.hidden; }, null, { timeout: 60000 }).catch(() => {});
    await p.evaluate(() => { const F = BS.fly, q = BS.town.qanty.pet, x = q.x + 3, z = q.z - 2.1; F.pos.set(x, (F.heightAt?.(x, z) ?? F.pos.y - 1.7) + 1.7, z); F.yaw = Math.atan2(x - q.x, z - q.z); F.pitch = -0.16; });
    await shot('4-qantassaurus', 1500);
    await stand(-2380, 1125, 0.611, 0.02); await shot('5-surf-beach');
    report[tag] = await p.evaluate(() => ({ app: window.EXPLORE_APP, build: window.EXPLORE_APP_BUILD, chatButton: getComputedStyle(document.getElementById('bsChatBtn') || document.body).display,
      version: document.querySelector('meta[name="an-commit"]')?.content }));
    await c.close();
  }
  await b.close();
  report.missing = [...new Set(report.missing)]; report.errors = [...new Set(report.errors)].slice(0, 20);
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2)); console.log(JSON.stringify(report, null, 2));
})();
