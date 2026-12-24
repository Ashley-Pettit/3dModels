// Draws share.jpg, the picture Facebook and message apps show for the link: the real home page street with the vet's sign, and a notice off the jobs board.
//   python3 moorooka-ai/build.py --out /tmp/hm && node moorooka-ai/scene/share.cjs /tmp/hm share.png      (then save it as assets/share.jpg and raise its ?v= in app.html)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), [dir, out] = process.argv.slice(2);
const T = { html: 'text/html', js: 'text/javascript', webp: 'image/webp', woff2: 'font/woff2', png: 'image/png', jpg: 'image/jpeg' };
const srv = http.createServer((q, r) => { let f = path.join(dir, q.url.split('?')[0]); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); r.end(b) }) }).listen(0, async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), p = await (await b.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2, serviceWorkers: 'block' })).newPage();
  await p.goto('http://localhost:' + srv.address().port + '/?sky=day'); await p.waitForTimeout(1500);
  await p.addStyleTag({ content: `.side,.top,#empty .aj,#empty h2,#empty .lede,#empty .bubbles,#empty :has(>#greet)>*,#emptyMore,.composer,.hero-gap,#empty .cloud,#empty .orb,#empty .plane{display:none!important}
    .main{margin:0!important;padding:0!important}#empty.hero{position:fixed!important;inset:0;height:630px!important;min-height:0!important;margin:0!important;padding:0!important;border-radius:0!important;overflow:hidden}
    #empty .hero-sky{background:linear-gradient(#1F66C6,#4E97E4 62%,#A9D4F5)!important}
    #scene{position:absolute!important;left:auto!important;right:-14px!important;bottom:0!important;width:1660px!important;max-width:none!important;transform:none!important}
    .sh{position:fixed;z-index:50;left:54px;top:34px;margin:0;font:800 138px/.86 var(--display);letter-spacing:-.06em;color:#FFF9EC}
    .shn{position:fixed;z-index:51;left:46px;top:318px;width:296px;transform:rotate(-3deg)}.shn .nt{filter:drop-shadow(0 3px 2px rgba(0,0,0,.3)) drop-shadow(0 14px 16px rgba(0,0,0,.3))}
    .shn .nt-in{padding:30px 20px 16px}.shn .nt-t{font-size:38px}.shn .nt-pr{font-size:76px;margin-top:12px}.shn .nt-pr small{display:none}.shn .nt-d,.shn .nt-foot{display:none}.shn .nt-tabs{height:62px}.shn .nt-tabs span{font-size:15px}` });
  await p.evaluate(() => {
    const h = document.createElement('p'); h.className = 'sh'; h.innerHTML = 'Hey<br>Moorooka'; document.body.append(h);
    const n = document.createElement('div'); n.className = 'shn'; n.innerHTML = jobCard({ id: 'x', k: 'want', t: 'Mow my lawn Saturday', d: '', c: 'Garden and yard', s: 'Moorooka', n: '', pr: 100, per: 'job', at: Date.now(), st: 'open', o: 2 }, true); document.body.append(n);
    dispatchEvent(new Event('resize'));
  });
  await p.waitForTimeout(1200); await p.screenshot({ path: out }); await b.close(); srv.close();
});
