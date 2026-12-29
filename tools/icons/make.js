// The app icons (Ash, 2 December 2026: "Can you improve the iOS app icons"): a little isometric scene for the site and each town, drawn
// as SVG and rendered at 1024 px with Chromium. node tools/icons/make.js <outdir>, then resize into local/<town>/ and icons/ (README)
const { chromium } = require('playwright'); const fs = require('fs'); const OUT = process.argv[2];
const S = 1024, C = 30 * Math.PI / 180;
function iso(cx, cy, s) { return (x, y, z = 0) => [cx + (x - y) * Math.cos(C) * s, cy + (x + y) * Math.sin(C) * s - z * s]; }
const poly = (pts, fill, extra = '') => `<polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" ${extra}/>`;
function shade(hex, k) { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, f = v => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join(''); }
// a box x0..x1, y0..y1, z0..z1: its top, its +y face (left) and its +x face (right)
function box(P, x0, y0, x1, y1, z0, z1, c, top) { return poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], shade(c, 0.82)) + poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], shade(c, 0.66)) + poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], top || shade(c, 1.08)); }
// a gable roof over x0..x1, y0..y1 from z0 up to z0 + h, its ridge along x
function gable(P, x0, y0, x1, y1, z0, h, c) { const ym = (y0 + y1) / 2, o = 0.12;
  return poly([P(x0 - o, y1 + o, z0), P(x1 + o, y1 + o, z0), P(x1 + o, ym, z0 + h), P(x0 - o, ym, z0 + h)], shade(c, 0.95)) + poly([P(x1 + o, y0 - o, z0), P(x1 + o, y1 + o, z0), P(x1 + o, ym, z0 + h)], shade(c, 0.7)) + poly([P(x0 - o, y0 - o, z0), P(x1 + o, y0 - o, z0), P(x1 + o, ym, z0 + h), P(x0 - o, ym, z0 + h)], shade(c, 1.15)); }
function hip(P, x0, y0, x1, y1, z0, h, c) { const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2, o = 0.12, r = Math.min(x1 - x0, y1 - y0) / 2, a = [x0 + r, ym, z0 + h], b = [x1 - r, ym, z0 + h];
  return poly([P(x0 - o, y1 + o, z0), P(x1 + o, y1 + o, z0), P(...b), P(...a)], shade(c, 0.95)) + poly([P(x1 + o, y0 - o, z0), P(x1 + o, y1 + o, z0), P(...b)], shade(c, 0.72)) + poly([P(x0 - o, y0 - o, z0), P(x1 + o, y0 - o, z0), P(...b), P(...a)], shade(c, 1.15)); }
function tree(P, x, y, z, r, c, trunk = '#6b4b33') { const [tx, ty] = P(x, y, z), [hx, hy] = P(x, y, z + r * 1.6);
  return box(P, x - 0.12, y - 0.12, x + 0.12, y + 0.12, z, z + r * 1.2, trunk) + `<circle cx="${hx}" cy="${hy}" r="${r * 52}" fill="${c}"/><circle cx="${hx - r * 18}" cy="${hy - r * 14}" r="${r * 26}" fill="${shade(c, 1.18)}" opacity=".9"/>`; }
function palm(P, x, y, z, h) { const [bx, by] = P(x, y, z), [tx, ty] = P(x, y, z + h); let s = `<path d="M${bx} ${by} Q ${bx + 14} ${(by + ty) / 2} ${tx} ${ty}" stroke="#8b7357" stroke-width="16" fill="none" stroke-linecap="round"/>`;
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, ex = tx + Math.cos(a) * 95, ey = ty + Math.sin(a) * 45 + 30; s += `<path d="M${tx} ${ty} Q ${(tx + ex) / 2} ${ty - 40} ${ex} ${ey}" stroke="${k % 2 ? '#3e8a3a' : '#4fa047'}" stroke-width="26" fill="none" stroke-linecap="round"/>`; } return s; }
const frame = (bg1, bg2, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient></defs><rect width="${S}" height="${S}" fill="url(#sky)"/>${body}</svg>`;
// the ground: a thick tile, grass on top
function ground(P, n, top, side) { return box(P, 0, 0, n, n, -0.9, 0, side, top); }
const ICONS = {
  // Moorooka: a white Queenslander with a red tin roof, a jacaranda in flower, the street out front
  moo: () => { const P = iso(512, 345, 80); let s = ground(P, 6, '#6cb24f', '#7a5a3c');
    s += poly([P(0, 4.3, 0.01), P(6, 4.3, 0.01), P(6, 5.7, 0.01), P(0, 5.7, 0.01)], '#4a4d52') + poly([P(0, 4.95, 0.02), P(6, 4.95, 0.02), P(6, 5.05, 0.02), P(0, 5.05, 0.02)], '#f2f2ee');
    s += box(P, 1.0, 1.0, 3.8, 3.4, 0, 0.55, '#c9c2b6') + box(P, 1.0, 1.0, 3.8, 3.4, 0.55, 1.9, '#f4f1ea');
    s += poly([P(1.6, 3.4, 0.9), P(2.3, 3.4, 0.9), P(2.3, 3.4, 1.55), P(1.6, 3.4, 1.55)], '#3c4e63') + poly([P(2.8, 3.4, 0.9), P(3.4, 3.4, 0.9), P(3.4, 3.4, 1.55), P(2.8, 3.4, 1.55)], '#3c4e63');
    s += hip(P, 1.0, 1.0, 3.8, 3.4, 1.9, 1.3, '#c2412f') + tree(P, 4.8, 1.4, 0, 1.3, '#9a6fd1') + tree(P, 0.6, 3.9, 0, 0.75, '#4e9b3f');
    return frame('#8fd3f4', '#dff3fb', s); },
  // Inverloch: a black two-master on the inlet, in front of a sun that's a clock's face. The ship and the dial are the town clock's (Ash, 29 December 2026: "try totally again to make a better icon"). Its cog's left out: that's the
  // Rotary club's own badge. Till then it was sand, a beach box and a Norfolk pine on a tile like the others
  inv: () => fs.readFileSync(require('path').join(__dirname, 'inverloch-prime.svg'), 'utf8'),
  // Logan: the council's purple, a glass office block with a gum tree, a footpath
  logan: () => { const P = iso(512, 350, 78); let s = ground(P, 6, '#7bbd5a', '#6e5236');
    s += poly([P(0, 4.6, 0.01), P(6, 4.6, 0.01), P(6, 5.4, 0.01), P(0, 5.4, 0.01)], '#d9d4c8');
    s += box(P, 1.2, 1.0, 4.4, 3.8, 0, 3.4, '#e9e6f2');
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const z0 = 0.35 + r * 0.78, x0 = 1.45 + c * 0.75; s += poly([P(x0, 3.8, z0), P(x0 + 0.55, 3.8, z0), P(x0 + 0.55, 3.8, z0 + 0.5), P(x0, 3.8, z0 + 0.5)], '#5b45c2'); const y0 = 1.25 + c * 0.65; s += poly([P(4.4, y0, z0), P(4.4, y0 + 0.48, z0), P(4.4, y0 + 0.48, z0 + 0.5), P(4.4, y0, z0 + 0.5)], '#4b33a8'); }
    s += box(P, 1.1, 0.9, 4.5, 3.9, 3.4, 3.6, '#4b33a8') + tree(P, 5.2, 1.6, 0, 1.15, '#5e9a4a', '#cfc6b4') + tree(P, 0.6, 4.0, 0, 0.7, '#4e8f3f');
    return frame('#b7a8f0', '#efeafd', s); },
  // the site: three little blocks of town on one tile
  home: () => { const P = iso(512, 330, 69); let s = ground(P, 7, '#6cb24f', '#7a5a3c');
    s += poly([P(0, 3.1, 0.01), P(7, 3.1, 0.01), P(7, 3.9, 0.01), P(0, 3.9, 0.01)], '#4a4d52') + poly([P(3.1, 0, 0.011), P(3.9, 0, 0.011), P(3.9, 7, 0.011), P(3.1, 7, 0.011)], '#4a4d52');
    s += box(P, 0.6, 0.6, 2.6, 2.4, 0, 1.4, '#f4f1ea') + hip(P, 0.6, 0.6, 2.6, 2.4, 1.4, 1.0, '#c2412f');
    s += box(P, 4.4, 0.5, 6.4, 2.6, 0, 3.6, '#e9e6f2', '#4b33a8') + box(P, 0.7, 4.4, 2.5, 6.4, 0, 1.3, '#f4f1ea') + gable(P, 0.7, 4.4, 2.5, 6.4, 1.3, 0.9, '#2f6db5');
    s += tree(P, 5.4, 5.4, 0, 1.2, '#9a6fd1') + tree(P, 4.6, 6.3, 0, 0.7, '#4e9b3f');
    return frame('#8fd3f4', '#dff3fb', s); },
};
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: S, height: S } });
  for (const [k, f] of Object.entries(ICONS)) { fs.writeFileSync(`${OUT}/${k}.svg`, f()); await p.setContent(`<html><body style="margin:0">${f()}</body></html>`); await p.screenshot({ path: `${OUT}/${k}-1024.png`, clip: { x: 0, y: 0, width: S, height: S } }); }
  await b.close(); })();
