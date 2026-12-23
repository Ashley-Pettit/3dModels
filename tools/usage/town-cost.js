// what a town costs a phone at one graphics level (see town3d/README.md, "What costs a phone the most"). Needs a test copy with BS on window and Chrome on 9333: node town-cost.js <port> <town> <low|medium|high|ultra> [extra js run before counting]
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/npm-tools/node_modules/playwright');
const [port, town, level, extra] = process.argv.slice(2);
const PLACES = { inverloch: [[-100, -342], [-160, -346], [-46, -300]], moorooka: [[-160, -376], [-252, -985], [-225, -466]], logan: [] }[town];
(async () => {
  const b = await chromium.connectOverCDP('http://127.0.0.1:9333');
  const c = await b.newContext({ viewport: { width: 393, height: 680 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }), p = await c.newPage();
  await p.route('**/*', r => { const u = r.request().url(); return u.startsWith('http://127.0.0.1') || u.startsWith('data:') || u.startsWith('blob:') ? r.continue() : r.abort(); });
  await p.addInitScript(level => { window.WebSocket = class { constructor() { throw new Error('no sockets'); } };
    try { localStorage.setItem('an-player', 'Tom'); localStorage.setItem('an-player-asked', '1'); localStorage.setItem('an-tut', 'offered'); localStorage.setItem('an3d-inv-graphics', JSON.stringify({ gv: 2, preset: level, frameTarget: 60 })); for (const t of ['moo', 'logan', 'inv']) localStorage.setItem('an3d-' + t, JSON.stringify({ gv: 2, lock: level })); } catch {}
    const G = window.__gl = { tex: new Map(), buf: new Map(), rb: new Map(), sh: false, n: [0, 0], t: [0, 0] }, P = WebGL2RenderingContext.prototype;
    const BPP = f => ({ 0x8058: 4, 0x8C43: 4, 0x1908: 4, 0x8051: 3, 0x8C41: 3, 0x1907: 3, 0x8229: 1, 0x822B: 2, 0x881A: 8, 0x8814: 16, 0x81A6: 4, 0x8CAC: 4, 0x88F0: 4, 0x81A5: 2, 0x8D48: 1, 0x8C3A: 4, 0x822D: 2, 0x822F: 4, 0x822E: 4, 0x8230: 8, 0x1902: 4, 0x83F0: .5, 0x83F3: 1, 0x8E8C: 1, 0x93B0: 1, 0x9278: 1, 0x9274: .5 })[f] ?? 4;
    const bound = (gl, t) => gl.getParameter(t === 0x0DE1 ? 0x8069 : t === 0x8C1A ? 0x8C1D : t === 0x806F ? 0x806A : 0x8514);
    const wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { try { f(this, a); } catch {} return o.apply(this, a); }; };
    wrap('texStorage2D', (gl, [t, lv, f, w, h]) => { let s = 0; for (let i = 0; i < lv; i++) s += Math.max(1, w >> i) * Math.max(1, h >> i); G.tex.set(bound(gl, t), { s: s * BPP(f), w, h, f, lv }); });
    wrap('texStorage3D', (gl, [t, lv, f, w, h, d]) => G.tex.set(bound(gl, t), { s: w * h * d * BPP(f) * (lv > 1 ? 1.33 : 1), w, h, d, f, lv }));
    wrap('texImage2D', (gl, a) => { if (a[1] !== 0) return; const t = a[0], f = a[2]; const [w, h] = a.length >= 8 ? [a[3], a[4]] : [a[5].width || a[5].videoWidth, a[5].height]; G.tex.set(bound(gl, t), { s: w * h * BPP(f), w, h, f, lv: 1 }); });
    wrap('generateMipmap', (gl, [t]) => { const q = G.tex.get(bound(gl, t)); if (q && q.lv === 1) { q.s *= 4 / 3; q.lv = 99; } });
    wrap('deleteTexture', (gl, [t]) => G.tex.delete(t)); wrap('deleteBuffer', (gl, [t]) => G.buf.delete(t)); wrap('deleteRenderbuffer', (gl, [t]) => G.rb.delete(t));
    wrap('bufferData', (gl, [t, d]) => { const k = gl.getParameter(t === 0x8892 ? 0x8894 : t === 0x8893 ? 0x8895 : 0x8A28); G.buf.set(k, typeof d === 'number' ? d : d?.byteLength || 0); });
    wrap('renderbufferStorage', (gl, [t, f, w, h]) => G.rb.set(gl.getParameter(0x8CA7), { s: w * h * BPP(f), w, h, f }));
    wrap('renderbufferStorageMultisample', (gl, [t, n, f, w, h]) => G.rb.set(gl.getParameter(0x8CA7), { s: w * h * BPP(f) * Math.max(1, n), w, h, f, n }));
    const cnt = (n, inst) => { const i = G.sh ? 1 : 0; G.n[i]++; G.t[i] += n / 3 * inst; };
    wrap('drawElements', (gl, [m, n]) => cnt(n, 1)); wrap('drawArrays', (gl, [m, f, n]) => cnt(n, 1)); wrap('drawElementsInstanced', (gl, [m, n, t, o, k]) => cnt(n, k)); wrap('drawArraysInstanced', (gl, [m, f, n, k]) => cnt(n, k));
  }, level);
  await p.goto(`http://127.0.0.1:${port}/${town}/explore/`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  for (let i = 0; i < 300; i++) { await p.waitForTimeout(1000); if (await p.evaluate(() => !!(window.BS && BS.town?.model && BS.fly) && !document.querySelector('.ex-load')).catch(() => false)) break; }
  for (let i = 0; i < 6; i++) { await p.evaluate(() => { document.querySelector('.bs-askwrap .skip')?.click(); document.querySelector('.bs-wel-go')?.click(); }); await p.waitForTimeout(400); }
  await p.waitForTimeout(6000);
  const cdp = await c.newCDPSession(p); await cdp.send('HeapProfiler.collectGarbage'); const heap = await cdp.send('Runtime.getHeapUsage');
  const r = await p.evaluate(async ([PLACES, extra]) => { const T = BS.town, F = BS.fly, wait = ms => new Promise(r => setTimeout(r, ms)), G = window.__gl; if (extra) (0, eval)(extra);
    if (!T.walk) { [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Explore' && b.offsetParent)?.click(); await wait(1500); }
    const R = window.__inv?.renderer || window.anRenderer || T.model.lgDebug?.().renderer, S = R.shadowMap, o = S.render; let ts = 0, tr = 0; S.render = function (...a) { G.sh = true; const t = performance.now(); try { return o.apply(this, a); } finally { ts += performance.now() - t; G.sh = false; } };
    const or = R.render; let depth = 0; R.render = function (...a) { const t = performance.now(); depth++; try { return or.apply(this, a); } finally { depth--; if (!depth) tr += performance.now() - t; } };
    const P = PLACES.length ? PLACES : [[F.pos.x, F.pos.z]], out = []; for (const [x, z] of P) for (let k = 0; k < 3; k++) { T.tween = null; F.pos.set(x, T.model.groundAt(x, z) + F.eye, z); F.yaw = k * Math.PI * 2 / 3 + .3; F.pitch = -.05; await wait(900); let f = 0; G.n = [0, 0]; G.t = [0, 0]; ts = tr = 0; const t0 = performance.now(); while (f < 3) { await new Promise(requestAnimationFrame); f++; } out.push([G.n[0] / f, G.n[1] / f, G.t[0] / f, G.t[1] / f, (tr - ts) / f, ts / f]); }
    const mean = i => out.reduce((n, q) => n + q[i], 0) / out.length, sum = m => { let n = 0; for (const q of m.values()) n += q.s ?? q; return +(n / 1048576).toFixed(1); };
    const big = [...G.tex.values()].sort((a, b) => b.s - a.s).slice(0, 12).map(q => `${q.w}x${q.h}${q.d ? 'x' + q.d : ''} ${(q.s / 1048576).toFixed(0)}MB`); const rb = [...G.rb.values()].sort((a, b) => b.s - a.s).slice(0, 5).map(q => `${q.w}x${q.h}${q.n ? ' x' + q.n : ''} ${(q.s / 1048576).toFixed(0)}MB`);
    let sun; R && (window.__inv?.scene || window.anScene || T.model.lgDebug?.().scene)?.traverse(l => { if (l.isDirectionalLight && l.castShadow) sun = l.shadow; });
    return { on: T.pair?.graphicsNow?.quality ?? T.pair?.quality, px: R.getPixelRatio(), shadow: sun ? { size: sun.mapSize.x, across: sun.camera.right * 2 } : S.enabled, draws: Math.round(mean(0)), shadowDraws: Math.round(mean(1)), tris: Math.round(mean(2) / 1000) + 'k', shadowTris: Math.round(mean(3) / 1000) + 'k', cpuMs: +mean(4).toFixed(1), shadowCpuMs: +mean(5).toFixed(1), texMB: sum(G.tex), bufMB: sum(G.buf), rbMB: sum(G.rb), nTex: G.tex.size, nBuf: G.buf.size, big, rb }; }, [PLACES, extra || '']);
  console.log(JSON.stringify({ town, level, heapMB: Math.round(heap.usedSize / 1048576), arraysMB: Math.round((heap.backingStorageSize || 0) / 1048576), ...r })); await c.close(); await b.close();
})().catch(e => { console.log(JSON.stringify({ town, level, error: String(e).slice(0, 400) })); process.exit(1); });
