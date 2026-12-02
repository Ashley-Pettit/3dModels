// Moorooka's site check: This spot names the lot's overlays, ward and neighbourhood plan, and the Site report in the list has the
// whole of it and copies. At phone and desktop sizes, standing on 6 Rosling St (Lot 46 RP69667).
// Usage: python3 build.py /tmp/site/3dModels, expose BS (sed -i 's/  const BS = { B: null/  const BS = window.BS = { B: null/'
//   /tmp/site/3dModels/*/explore/index.html), serve /tmp/site on 8765, then node tools/council/site.cjs
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
  for (const [label, dev] of [['phone', devices['iPhone 13']], ['desktop', { viewport: { width: 1280, height: 800 } }]]) {
    const c = await b.newContext({ ...dev, permissions: ['clipboard-read', 'clipboard-write'] });
    await c.addInitScript(() => { window.WebSocket = class { constructor() { throw new Error('no sockets'); } }; try { localStorage.setItem('an-player', 'Sam'); localStorage.setItem('an-player-asked', '1'); localStorage.setItem('an-tut', '1'); } catch {} });
    const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto('http://localhost:8765/3dModels/moorooka/explore/'); await p.waitForFunction(() => window.BS && BS.town && BS.town.model && BS.fly, null, { timeout: 120000 });
    await p.waitForTimeout(4000); await p.addStyleTag({ content: '.ex-load { display: none !important; }' });
    // stand on 6 Rosling St (Lot 46 RP69667)
    await p.evaluate(() => { const F = BS.fly; F.pos.x = -49.4; F.pos.z = 346.1; F.pitch = -1.45; });
    await p.evaluate(() => document.getElementById('bsSvcBtn').click()); await p.waitForSelector('#bsSvcList [data-svc="here"]', { state: 'attached', timeout: 30000 });
    await p.evaluate(() => document.querySelector('#bsSvcList [data-svc="here"]').click());
    await p.waitForFunction(() => /Site report/.test(document.querySelector('[data-svc-report]')?.textContent || ''), null, { timeout: 30000 }).catch(() => {});
    await p.evaluate(() => { const F = BS.fly; F.pos.x = -49.4; F.pos.z = 346.1; }); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({ card: [...document.querySelectorAll('[data-svc-here] li, [data-svc-here] p')].map(e => e.textContent).join('\n'), report: [...document.querySelectorAll('[data-svc-report] p')].map(e => e.textContent).join('\n'), cardHidden: document.getElementById('bsSvcCard').hidden, listOpen: !document.getElementById('bsSvcList').hidden }));
    console.log('--- card (' + label + ', hidden ' + r.cardHidden + ', list open ' + r.listOpen + ')\n' + r.card + '\n--- report\n' + r.report.slice(0, 1600));
    ok(/Rosling/.test(r.report) && /City Plan overlays \(\d+\)/.test(r.report) && /Ward: /.test(r.report) && /Neighbourhood plan:/.test(r.report) && /Development\.i/.test(r.report), `${label}: Site report for 6 Rosling St with overlays, ward and plan`);
    ok(/overlay/.test(r.card), `${label}: the card names the overlays`);
    await p.screenshot({ path: `/tmp/site-${label}-list.png`, timeout: 60000 }).catch(e => console.log('(no screenshot)'));
    await p.evaluate(() => document.querySelector('[data-svc-copy]').click()); await p.waitForTimeout(500);
    const clip = await p.evaluate(() => navigator.clipboard.readText().catch(() => ''));
    ok(/Site report: 6 Rosling St/.test(clip) && /Sources: Brisbane City Council/.test(clip), `${label}: Copy this report puts it on the clipboard (${clip.length} characters)`);
    await p.evaluate(() => document.getElementById('bsSvcBtn').click()); await p.waitForTimeout(800); await p.screenshot({ path: `/tmp/site-${label}-card.png`, timeout: 60000 }).catch(e => console.log('(no screenshot)'));
    ok(!errs.length, `${label}: no page errors ` + errs.slice(0, 2).join(' | '));
    await c.close(); }
  await b.close(); console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
})();
