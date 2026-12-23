// Makes ar/share-<town>.png, the link preview picture for See the pipes (1200 x 630): a street with the pipes painted on it, as the
// start sheet draws it, and the page's name. Usage: node tools/ar/share-image.cjs Moorooka|Logan [ar/share-moorooka.png]
const { chromium } = require('playwright');
const town = process.argv[2] || 'Moorooka', out = process.argv[3] || `ar/share-${town.toLowerCase()}.png`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(`<html><body style="margin:0;background:#0e0d16"><canvas id="c" width="1200" height="630"></canvas><script>const TOWN = ${JSON.stringify(town)};
    const g = document.getElementById('c').getContext('2d'), W = 1200, H = 630, hy = H * 0.5, P = (x, d) => [W * 0.68 + x * H * 0.95 / d, hy + 1.4 * H * 0.95 / d];
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#161d33'); sky.addColorStop(0.5, '#2a3350'); sky.addColorStop(0.5, '#2b2a26'); sky.addColorStop(1, '#141310'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    const quad = (pts, col) => { g.beginPath(); for (const [x, d] of pts) { const [sx, sy] = P(x, d); g.lineTo(sx, sy); } g.closePath(); g.fillStyle = col; g.fill(); };
    quad([[-4, 1.1], [-4, 90], [4, 90], [4, 1.1]], '#3a3a3a');
    const strip = (x, col, w) => quad([[x - w, 1.1], [x - w, 90], [x + w, 90], [x + w, 1.1]], col);
    strip(-2.4, '#2fe07a', 0.25); strip(1.5, '#a8f5c6', 0.07); strip(2.7, '#ff9d1c', 0.16);
    for (const d of [3.5, 9, 22]) { const [sx, sy] = P(-2.4, d), r = 0.45 * H * 0.95 / d; g.fillStyle = '#2fe07a'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.ellipse(sx, sy, r, r * 1.4 / d * 1.3, 0, 0, 7); g.fill(); g.stroke(); }
    const fade = g.createLinearGradient(0, 0, W * 0.62, 0); fade.addColorStop(0, 'rgba(14,13,22,0.97)'); fade.addColorStop(0.75, 'rgba(14,13,22,0.88)'); fade.addColorStop(1, 'rgba(14,13,22,0)'); g.fillStyle = fade; g.fillRect(0, 0, W * 0.62, H);
    g.fillStyle = '#fff'; g.font = '800 74px Inter, system-ui, sans-serif'; g.fillText('See the pipes', 64, 236); g.fillText('under ' + TOWN, 64, 318);
    g.fillStyle = '#b9b6c8'; g.font = '500 32px Inter, system-ui, sans-serif'; g.fillText('Point your phone at the ground', 64, 392); g.fillText('and the pipes show on the camera.', 64, 434);
    g.fillStyle = '#2fe07a'; g.font = '700 26px Inter, system-ui, sans-serif'; g.fillText(TOWN.toUpperCase() + ' PRIME  ·  AR', 64, 140);
  </script></body></html>`);
  await p.waitForTimeout(300); await p.screenshot({ path: out }); await b.close(); console.log('wrote', out);
})();
