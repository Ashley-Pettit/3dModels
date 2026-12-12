// App Store screenshots and a bundle check for Inverloch 3D (app-ios/README.md).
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
    await c.route(/shiftr|emqx|ntfy\.sh|nostr|relay\./, r => r.abort());  // no multiplayer or usage notes from a test
    await c.addInitScript(() => { try { localStorage.setItem('an-player', 'Mate'); localStorage.setItem('an-player-asked', '1'); localStorage.setItem('an-tut', 'offered'); } catch {} });
    const p = await c.newPage(); p.setDefaultTimeout(180000);
    p.on('pageerror', e => report.errors.push(`${tag}: ${e.message}`));
    p.on('response', r => { const u = r.url(); if (u.startsWith(base) && r.status() >= 400) report.missing.push(`${r.status()} ${u.slice(base.length)}`); });
    await p.goto(base, { waitUntil: 'domcontentloaded' });
    for (let i = 0, ok = 0; i < 480 && ok < 4; i++) { await p.waitForTimeout(500); ok = (!(await p.locator('.ex-load').count()) && await p.evaluate(() => !!(window.BS && BS.town?.model))) ? ok + 1 : 0; }
    for (let i = 0; i < 8; i++) { await p.evaluate(() => document.querySelector('.bs-askwrap .skip')?.click()); await p.waitForTimeout(300); }
    await p.waitForTimeout(8000);
    const shot = async name => { await p.waitForTimeout(6000); const f = path.join(out, `${tag}-${name}.png`); await p.screenshot({ path: f }); console.log('saved', f); };
    await shot('1-aerial');
    // (Norman Road is left out until its houses no longer rest on Street View: see the listing's rejection risks)
    const go = (key, up = 0, pitch = null) => p.evaluate(([key, up, pitch]) => { const F = BS.fly, s = BS.W?.[key]; if (!F || !s) return false;
      F.pos.set(s.pos[0], s.pos[1] + up, s.pos[2]); F.yaw = s.yaw; F.pitch = pitch ?? s.pitch; return true; }, [key, up, pitch]);
    // eye level by the clock on A'Beckett Street, then walking from there, then up above the town centre
    if (await go('invSpot')) await shot('2-clock');
    await p.evaluate(() => { if (!BS.town.walk) BS.fly.hot?.f?.(); }); await shot('3-walking');
    await p.evaluate(() => { if (BS.town.walk) BS.fly.hot?.f?.(); }); await p.waitForTimeout(4000);
    if (await go('invSpot', 160, -0.55)) await shot('4-town-centre');
    report[tag] = await p.evaluate(() => ({ app: window.EXPLORE_APP, build: window.EXPLORE_APP_BUILD, chatButton: getComputedStyle(document.getElementById('bsChatBtn') || document.body).display,
      version: document.querySelector('meta[name="an-commit"]')?.content }));
    await c.close();
  }
  await b.close();
  report.missing = [...new Set(report.missing)]; report.errors = [...new Set(report.errors)].slice(0, 20);
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2)); console.log(JSON.stringify(report, null, 2));
})();
