// Street, Parks and paths, and Phone towers in both towns' What's here (Ash, 3 December 2026: "Can you shown nbn lines, telephone
// lines or anything else?", then "Do what you reckon"). At phone and desktop sizes: Moorooka as anyone, Logan as Ash (its Services are his).
// Each turns the three layers and What's here (This spot) on, stands near a streetlight or a bus stop, and checks what the card says.
// Usage: python3 build.py /tmp/site/3dModels, expose BS (sed -i 's/  const BS = { B: null/  const BS = window.BS = { B: null/'
//   /tmp/site/3dModels/*/explore/index.html), serve /tmp/site on 8765, then node tools/towers/check.cjs
const { chromium, devices } = require('playwright'); const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
// a spot in Logan 4 m from an Energex streetlight near Logan Central, read from the tiles
const lightSpot = () => { const idx = JSON.parse(fs.readFileSync(path.join(root, 'town3d/logan/services/index.json'))), n = 2 + idx.layers.kl.fields.length;
  const tiles = idx.tiles.k.map(t => t.split('_').map(Number)).sort((a, b) => Math.hypot(a[0] - 6, a[1] + 13) - Math.hypot(b[0] - 6, b[1] + 13));
  for (const [tx, tz] of tiles) { const d = JSON.parse(fs.readFileSync(path.join(root, `town3d/logan/services/k/${tx}_${tz}.json`))); if (d.kl?.length >= n) return { x: tx * 1024 + d.kl[0] / 10 + 4, z: tz * 1024 + d.kl[1] / 10 }; } };
// a spot in Moorooka 6 m from a bus stop near the shops on Beaudesert Road
const stopSpot = () => { const S = JSON.parse(fs.readFileSync(path.join(root, 'town3d/moorooka/council/street.json')));
  const s = S.stops.slice().sort((a, b) => Math.hypot(a[0] / 10 + 80, a[1] / 10 + 270) - Math.hypot(b[0] / 10 + 80, b[1] / 10 + 270))[0]; return { x: s[0] / 10 + 6, z: s[1] / 10, name: s[2] }; };
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
  for (const town of ['moorooka', 'logan']) for (const [label, dev] of [['phone', devices['iPhone 13']], ['desktop', { viewport: { width: 1280, height: 800 } }]]) {
    const c = await b.newContext({ ...dev });
    await c.route(/shiftr|emqx|ntfy|trystero/, r => r.abort());
    await c.addInitScript(who => { window.WebSocket = class { constructor() { throw new Error('no sockets'); } }; try { localStorage.setItem('an-player', who); localStorage.setItem('an-player-asked', '1'); localStorage.setItem('an-tut', '1'); } catch {} }, town === 'logan' ? 'Ash' : 'Sam');
    const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`http://localhost:8765/3dModels/${town}/explore/`); await p.waitForFunction(() => window.BS && BS.town && BS.town.model && BS.fly, null, { timeout: 180000 });
    await p.waitForTimeout(4000); await p.addStyleTag({ content: '.ex-load { display: none !important; }' });
    const at = town === 'logan' ? lightSpot() : stopSpot();
    await p.evaluate(at => { const F = BS.fly; F.pos.x = at.x; F.pos.z = at.z; F.pitch = -0.6; }, at);
    await p.evaluate(() => document.getElementById('bsSvcBtn').click()); await p.waitForSelector('#bsSvcList [data-svc="here"]', { state: 'attached', timeout: 60000 });
    const ids = town === 'logan' ? ['k', 'p', 'm', 'here'] : ['street', 'parks', 'towers', 'here'];
    const names = await p.evaluate(() => [...document.querySelectorAll('#bsSvcList [data-svc]')].map(e => e.firstChild.nextSibling?.textContent || e.textContent).map(t => t.trim().split('\n')[0]));
    ok(['Street', 'Parks and paths', 'Phone towers'].every(n => names.some(t => t.startsWith(n))), `${town} ${label}: the list has Street, Parks and paths, Phone towers (${names.join(' | ').slice(0, 220)})`);
    for (const id of ids) await p.evaluate(id => document.querySelector(`#bsSvcList [data-svc="${id}"]`).click(), id);
    await p.evaluate(() => BS.town.svc.close());
    const want = town === 'logan' ? /Streetlight \(Energex\), pole [A-Z]+\d+/ : /Bus stop: /;
    await p.waitForFunction(re => new RegExp(re).test(document.querySelector('[data-svc-here]')?.textContent || '') && /Phone tower/.test(document.querySelector('[data-svc-here]')?.textContent || ''), want.source, { timeout: 60000 }).catch(() => {});
    await p.evaluate(at => { const F = BS.fly; F.pos.x = at.x; F.pos.z = at.z; }, at); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => ({ card: [...document.querySelectorAll('[data-svc-here] li, [data-svc-here] p')].map(e => e.textContent).join('\n'), note: document.querySelector('#bsSvcCard > p')?.textContent || '', state: BS.town.svc.state() }));
    console.log(`--- ${town} ${label} at ${at.x.toFixed(1)}, ${at.z.toFixed(1)} ${at.name || ''}\n${r.card}\n(units ${r.state.units}, points ${r.state.points}, worst ${r.state.worst} ms)`);
    ok(want.test(r.card), `${town} ${label}: the card names the ${town === 'logan' ? 'streetlight and its pole' : 'bus stop'}`);
    ok(/Phone tower: [A-Za-z]/.test(r.card), `${town} ${label}: the card names the nearest phone tower and its networks`);
    if (town === 'moorooka') ok(/Australian Communications and Media Authority/.test(r.note), `${town} ${label}: the card credits the ACMA`);
    if (town === 'logan') { await p.evaluate(() => document.getElementById('bsSvcBtn').click()); await p.waitForTimeout(300);
      ok(/Australian Communications and Media Authority/.test(await p.evaluate(() => document.getElementById('bsSvcList').textContent)), `${town} ${label}: the list credits the ACMA`);
      await p.evaluate(() => BS.town.svc.close()); }
    ok(r.state.units > 0 && r.state.points > 0, `${town} ${label}: the layers are drawn (${r.state.units} pieces)`);
    ok(r.state.worst < 120, `${town} ${label}: no piece took long to make (${r.state.worst} ms, software renderer)`);
    // from above, to see them
    await p.evaluate(() => { const F = BS.fly; F.pitch = -0.9; }); await p.waitForTimeout(1500);
    await p.screenshot({ path: `/tmp/street-${town}-${label}.png`, timeout: 60000 }).catch(() => console.log('(no screenshot)'));
    ok(!errs.length, `${town} ${label}: no page errors ` + errs.slice(0, 2).join(' | '));
    await c.close(); }
  await b.close(); console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
})();
