// The LiDAR button in Inverloch and Moorooka (town3d/lidar/lidar.mjs), the models' setPoints and setCut (tools/lidar/model_lidar.py)
// and how the towns reach them. Run with node --test tools/test-inverloch-lidar.mjs. No renderer or network: the heights reader and
// its smoothing run on made-up grids, and the LiDAR runs against a stand-in model, page and elevation service.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { readTiff, finer, create } from '../town3d/lidar/lidar.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

// a little-endian TIFF of 32-bit floats, in tiles or in one strip
const tiff = ({ W, H, tile = 0, data, compression = 1 }) => {
  const tags = [[256, 3, W], [257, 3, H], [258, 3, 32], [259, 3, compression], [277, 3, 1], [339, 3, 3]];
  const chunks = []; if (tile) { for (let ty = 0; ty < H; ty += tile) for (let tx = 0; tx < W; tx += tile) { const c = new Float32Array(tile * tile).fill(-9999);
    for (let y = 0; y < tile; y++) for (let x = 0; x < tile; x++) if (ty + y < H && tx + x < W) c[y * tile + x] = data[(ty + y) * W + tx + x]; chunks.push(c); } }
  else chunks.push(Float32Array.from(data));
  const n = tags.length + (tile ? 3 : 2), ifd = 8, offsAt = ifd + 2 + n * 12 + 4, dataAt = Math.ceil((offsAt + chunks.length * 4) / 4) * 4;  // (floats 4-byte aligned)
  const offsets = []; let at = dataAt; for (const c of chunks) { offsets.push(at); at += c.byteLength; }
  if (tile) tags.push([322, 3, tile], [323, 3, tile], [324, 4, offsets]); else tags.push([273, 4, offsets], [278, 3, H]);
  tags.sort((a, b) => a[0] - b[0]);
  const buf = new ArrayBuffer(at), v = new DataView(buf); v.setUint16(0, 0x4949); v.setUint16(2, 42, true); v.setUint32(4, ifd, true); v.setUint16(ifd, n, true);
  tags.forEach(([tag, type, val], i) => { const e = ifd + 2 + i * 12, vals = [].concat(val); v.setUint16(e, tag, true); v.setUint16(e + 2, type, true); v.setUint32(e + 4, vals.length, true);
    if (vals.length === 1) { if (type === 3) v.setUint16(e + 8, vals[0], true); else v.setUint32(e + 8, vals[0], true); }
    else { v.setUint32(e + 8, offsAt, true); vals.forEach((o, k) => v.setUint32(offsAt + k * 4, o, true)); } });
  chunks.forEach((c, k) => new Float32Array(buf, offsets[k], c.length).set(c)); return buf; };

test('the heights are read from a TIFF in tiles or in a strip, and a compressed one is refused', () => {
  const W = 5, H = 3, data = Array.from({ length: W * H }, (_, i) => i * 1.5 - 2);
  for (const tile of [0, 4]) { const g = readTiff(tiff({ W, H, tile, data })); assert.equal(g.W, W); assert.equal(g.H, H); assert.deepEqual([...g.h], data, `tile ${tile}`); }
  assert.throws(() => readTiff(tiff({ W, H, data, compression: 5 })), /compressed/);
});

test('a 5 m grid made into a point a metre passes through its heights, smoothly, and leaves its gaps', () => {
  const W = 12, H = 12, h = new Float32Array(W * H).map((_, i) => Math.sin(i % W / 3) * 4 + Math.floor(i / W) * 0.7), n = W * 5;
  const f = finer({ W, H, h }, n);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) assert.ok(Math.abs(f[(5 * y + 2) * n + 5 * x + 2] - h[y * W + x]) < 1e-4);
  // no 5 m steps: from one point to the next the slope changes a third as much as it would with straight lines between the heights
  const lin = i => { const fx = Math.min(W - 1, Math.max(0, (i + 0.5) / 5 - 0.5)), a = Math.floor(fx), b = Math.min(W - 1, a + 1), t = fx - a; return h[6 * W + a] * (1 - t) + h[6 * W + b] * t; };
  const bend = get => { let w = 0; for (let i = 8; i < n - 8; i++) w = Math.max(w, Math.abs(get(i) - 2 * get(i - 1) + get(i - 2))); return w; };
  assert.ok(bend(i => f[32 * n + i]) < bend(lin) / 2.5, `bends ${bend(i => f[32 * n + i])} and ${bend(lin)}`);
  const gap = h.slice(); gap[5 * W + 5] = NaN; const g = finer({ W, H, h: gap }, n);
  assert.ok(Number.isNaN(g[(5 * 5 + 2) * n + 5 * 5 + 2]), 'the gap stays a gap'); assert.ok(!Number.isNaN(g[(5 * 5 + 2) * n + 5 * 7 + 2]), 'two cells on, heights');
});

// ---- the LiDAR itself, with stand-ins ----
const page = () => {
  const el = tag => { const e = { tag, hidden: false, dataset: {}, innerHTML: '', children: [], style: {}, querySelector: () => null, prepend(c) { this.children.unshift(c); }, after() {},
    appendChild(c) { this.children.push(c); }, remove() {}, setAttribute() {}, getAttribute: () => null, focus() {},
    getContext: () => ({ drawImage() {}, getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4).fill(90) }) }) }; return e; };
  globalThis.document = { createElement: el, head: el('head'), body: { classList: { contains: k => !!globalThis.walking && k === 'bswalk' } } };
  globalThis.requestAnimationFrame = f => setImmediate(f);
  globalThis.Image = class { naturalWidth = 1600; naturalHeight = 1376; set src(s) { this._s = s; if (s) { globalThis.loaded?.push(s); setImmediate(() => this.onload()); } } get src() { return this._s; } };
  return el('div');
};
// Inverloch's model: x east and z south in metres from its origin, its ground 1.5 times as tall as life
const invModel = () => { const o = [-38.63351, 145.72774], kx = 111320 * Math.cos(o[0] * Math.PI / 180), kz = 110950, calls = { points: [], cut: [] };
  return { calls, fromLatLon: (lat, lon) => [(lon - o[1]) * kx, -(lat - o[0]) * kz], groundAt: (x, z) => 1.5 * (10 + x / 100) + 0.3,
    setPoints: p => calls.points.push(p), setCut: c => calls.cut.push(c) }; };
const until = async ok => { for (let i = 0; i < 400 && !ok(); i++) await new Promise(r => setTimeout(r, 5)); assert.ok(ok(), 'in time'); };

test('Inverloch: the 5 m ground fetched, drawn a point every 2 m on the model, the model cut away round it, and off', async () => {
  const card = page(), m = invModel(), asked = [];
  // the coverage service: a 120 x 120 grid rising 1 m every 100 m east (as the stand-in model's ground does), with a 10-cell gap
  globalThis.fetch = async url => { asked.push(String(url)); const u = new URL(url); const [w, , e] = u.searchParams.get('bbox').split(',').map(Number);
    const data = []; for (let y = 0; y < 120; y++) for (let x = 0; x < 120; x++) { const lon = w + (x + 0.5) * (e - w) / 120; data.push(y < 10 ? -3.4e38 : 10 + m.fromLatLon(-38.6335, lon)[0] / 100); }
    return { ok: true, arrayBuffer: async () => tiff({ W: 120, H: 120, tile: 128, data }) }; };
  const toasts = [], changed = [];
  const sat = { url: 'https://example.test/inverloch/eo/sat.webp', bb: [145.684, -38.668, 145.776, -38.606], credit: 'Sentinel-2' }; globalThis.loaded = [];
  const L = create({ m, toast: t => toasts.push(t), esc: s => String(s), touch: true, card }, { here: () => [-180, -350], changed: () => changed.push(1) }, { src: 'vic', at: [-38.6335, 145.7277], yScale: 1.5, sat });
  assert.equal(L.state().on, false);
  assert.equal(L.here(), true, 'the button turns it on');
  await until(() => L.info()?.points);
  const I = L.info(), P = m.calls.points.at(-1);
  assert.equal(I.src, 'vic'); assert.equal(I.col, 'height', 'coloured by height to start'); assert.deepEqual(globalThis.loaded, [], 'no picture fetched for it'); assert.deepEqual(I.years, ['5 m']); assert.equal(I.note, '5 m, 600 m square, 92% covered');
  assert.equal(I.points, 300 * 275, 'a point every 2 m (Inverloch: 90,000 at most, 12 December 2026), none in the gap'); assert.equal(P.pos.length, I.points * 3); assert.equal(P.col.length, I.points * 3);
  assert.ok(Math.abs(I.lift - 0.3) < 0.05, 'fitted to the model ground: ' + I.lift);
  // every point on the stand-in model's ground (1.5 times the survey, and its 0.3 m)
  for (let i = 0; i < I.points; i += 997) { const x = P.pos[i * 3] + P.origin[0], y = P.pos[i * 3 + 1] + P.origin[1], z = P.pos[i * 3 + 2] + P.origin[2]; assert.ok(Math.abs(y - m.groundAt(x, z)) < 0.06, `point ${i}: ${y} vs ${m.groundAt(x, z)}`); }
  // the square: 600 m about where you stand, and the model cut away in it
  const [x0, y0, z0, x1, y1, z1] = I.cut; assert.ok(Math.abs(x1 - x0 - 600) < 2 && Math.abs(z1 - z0 - 600) < 4 && Math.abs((x0 + x1) / 2 + 180) < 1 && Math.abs((z0 + z1) / 2 + 350) < 2, JSON.stringify(I.cut));
  const cut = m.calls.cut.at(-1); assert.equal(cut.length, 6); assert.deepEqual(cut[0], [-1, 0, 0, x0]);
  assert.ok(asked.some(u => u.startsWith('https://services.ga.gov.au/') && /crs=EPSG%3A4283/.test(u) && /width=120/.test(u)), 'the 5 m grid asked for');
  assert.ok(!asked.some(u => /maps\.vic\.gov\.au/.test(u)), "nothing from Vicmap's licensed services");
  assert.match(L.credit, /Geoscience Australia.*Satellite: Sentinel-2/);
  assert.deepEqual(L.state(), { on: true, shown: true, loading: false, ready: false, fetching: false, away: false, what: '5 m LiDAR ground' });
  assert.match(L.menu(), /data-eo="lidar"/);
  // Satellite: the square cut from the town's own satellite picture, Height turned off (there's no Photo button since 12 December 2026:
  // Height and Δ each on or off, the picture's colours when both are off)
  const n0 = I.painted; card.children[0].onclick({ target: { closest: () => ({ dataset: { lid: 'height' } }) } });
  await until(() => L.info()?.painted > n0); assert.equal(L.info().col, 'photo'); assert.deepEqual(globalThis.loaded, [sat.url]);
  assert.equal(m.calls.points.at(-1).col[0], 90, 'the picture\'s colour');
  // pressed again on the square: off, the points gone and the cut taken away
  assert.equal(L.here(), false); assert.equal(m.calls.points.at(-1), null); assert.equal(m.calls.cut.at(-1), null); assert.equal(L.info(), null);
  assert.deepEqual(toasts, []); L.dispose();
});

test('Moorooka: Queensland\'s surveys, each 1 m grid asked for over the square, and a model without setPoints says to reload', async () => {
  const card = page(), o = [-27.5345, 153.0245], k = [111320 * Math.cos(o[0] * Math.PI / 180), 110850], calls = { points: [], cut: [] }, asked = [];
  const m = { fromLatLon: (lat, lon) => [(lon - o[1]) * k[0], -(lat - o[0]) * k[1]], groundAt: () => 30, setPoints: p => calls.points.push(p), setCut: c => calls.cut.push(c) };
  globalThis.fetch = async url => { asked.push(String(url)); const u = String(url);
    if (u.includes('/getSamples')) return { ok: true, json: async () => ({ samples: [68, 69, 70, 470].map((id, i) => ({ attributes: { objectid: id, year: [2009, 2014, 2019, 2000][i], res_value: i < 3 ? 1 : 30 } })) }) };
    return { ok: true, arrayBuffer: async () => new Float32Array(600 * 600 + 10).fill(30).buffer }; };
  const L = create({ m, toast: () => {}, esc: s => String(s), touch: false, card }, { here: () => [0, 0], changed: () => {} }, { src: 'qld', at: o });
  L.here(); await until(() => L.info()?.points);
  assert.deepEqual(L.info().years, ['2009', '2014', '2019'], 'the 1 m surveys, not the 30 m SRTM'); assert.equal(L.info().note, '2019, 600 m square'); assert.equal(L.info().points, 360000);
  assert.ok(asked.some(u => /DEM_TimeSeries_AllUsers\/ImageServer\/exportImage/.test(u) && /lockRasterIds%22%3A%5B70%5D/.test(u)), 'the 2019 grid');
  // the survey slider to 2014: Photo becomes Change (as Logan's), and 2014's grid and the first survey's are asked for
  const n0 = L.info().painted; card.children[0].onchange({ target: { matches: () => true, value: '1' } });
  await until(() => L.info()?.painted > n0); assert.equal(L.info().col, 'change'); assert.equal(L.info().year, '2014');
  for (const id of [68, 69]) assert.ok(asked.some(u => u.includes(`lockRasterIds%22%3A%5B${id}%5D`)), 'survey ' + id);
  L.dispose();
  const toasts = [], old = create({ m: { fromLatLon: m.fromLatLon }, toast: t => toasts.push(t), esc: s => String(s), touch: false, card: page() }, { here: () => [0, 0], changed: () => {} }, { src: 'qld', at: o });
  old.here(); assert.equal(old.state().on, false); assert.match(toasts[0], /reload/);
});

test('the models Inverloch and Moorooka load hold setPoints and setCut (run tools/lidar/model_lidar.py after a rebuild)', () => {
  const app = read('app.html');
  for (const lib of ['InverlochModel', 'MoorookaModel']) {
    const file = 'town3d/' + app.match(new RegExp(`lib: "${lib}", src: TOWN3D \\+ "([^"?]+)\\?v=`))[1], b = read(file);
    assert.ok(b.includes('/*lgLidar3*/setPoints(t){'), file + ': the methods');
    assert.match(b, /setPoints:([\w$]+)=>[\w$]+\.setPoints\(\1\),(?:setBare:\1=>[\w$]+\.setBare\(\1\),)?setCut:\1=>[\w$]+\.setCut\(\1\),addParts:/, file + ': on its handle');
    // (Inverloch's has setBare too, for its Satellite button's pictures on the bare ground)
    if (lib === 'InverlochModel') assert.ok(b.includes('/*lgBare1*/setBare(t){') && /setBare:([\w$]+)=>[\w$]+\.setBare\(\1\)/.test(b), file + ': setBare');
    assert.match(b, /setMatrix:\(s,r\)=>\{const ([\w$]+)=n\[s\];[^{}]*?this\.lgMoved\(\1,r\),\1\.matrix\.fromArray/, file + ': a moved part stays whole'); }
  // (Inverloch has none since 13 December 2026: Ash, "Lidar in Inverloch is no good, remove. Only from Inverloch")
  const inv = app.slice(app.indexOf('    inv: {'), app.indexOf('    moo: { lib: "MoorookaModel"'));
  assert.ok(inv.length > 100 && !/^\s*lidar: "/m.test(inv) && !/, lidar: "/.test(inv), "no LiDAR button in Inverloch");
  assert.match(app, /svcMod: "council\.mjs\?v=\d+", lidar: "1 m LiDAR ground"/, "Moorooka's button words");
  assert.ok(app.includes('const hereBtn = cfg.lidar || (cfg.eo && cfg.place === "logan") ? $("bsLidBtn") : null'), 'the button for each town with cfg.lidar, and Logan');
});

test("Inverloch's Satellite module and Moorooka's What's here answer the LiDAR button", () => {
  const eo = read('town3d/inverloch/eo/eo.mjs'), council = read('town3d/moorooka/council/council.mjs');
  assert.ok(eo.includes('import(new URL("../../lidar/lidar.mjs?v=5", root).href)') && eo.includes('{ src: "vic", at: [-38.6335, 145.7277], yScale: 1.5,') && /sat: L\.sat\?\.dates\?\.length \? \{ url: new URL\(/.test(eo));
  assert.ok(council.includes('import(new URL("../../lidar/lidar.mjs?v=5", base).href)') && council.includes('{ src: "qld", at: [-27.5345, 153.0245] }'));
  for (const s of [eo, council]) { assert.ok(s.includes('lidarHere: () => lid ? lid.here() : null, lidarState: () => lid?.state() ?? null')); assert.ok(/active: \(\) => [^\n]*lid\?\.active\(\)/.test(s)); }
  // (where the LiDAR has its own button, as in Logan's, the Satellite list doesn't repeat it)
  assert.ok(eo.includes('(lid && !ctx.lidarButton ? `<p class="bs-eo-hd">In 3D</p>` + lid.menu() : "")'));
  assert.ok(read('app.html').includes('lidarButton: !!(cfg.lidar || cfg.place === "logan")'));
  assert.ok(eo.includes('const WITH_LIDAR = false;') && eo.includes('lid = !WITH_LIDAR ? null : await import('), "Inverloch's Satellite module fetches no LiDAR");
});
