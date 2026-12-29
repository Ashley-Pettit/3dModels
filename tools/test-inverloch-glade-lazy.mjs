// The Glade comes in only once you're near it (app.html, invGladeLoad). Run with node --test tools/test-inverloch-glade-lazy.mjs.
// No renderer or network: the Glade's own modules are read for their numbers, and the loader runs with stand-ins.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { clearings, gladeJumps } from '../town3d/glade-foreshore.mjs';

const host = readFileSync(new URL('../app.html', import.meta.url), 'utf8');
const literal = name => { const m = host.match(new RegExp(`const ${name} = (\\[.*?\\]);\\n`)); assert.ok(m, name + ' is in app.html'); return JSON.parse(m[1]); };

test("app.html's copies of the Glade's clearings and Jump to places match its modules", () => {
  assert.deepEqual(literal('INV_GLADE_CLEARINGS'), clearings);
  const jumps = literal('INV_GLADE_JUMPS').map(([name, s, t, pitch]) => ({ name, target: t, walk: { x: s[0], z: s[1], yaw: Math.atan2(s[0] - t[0], s[1] - t[1]), pitch } }));
  assert.deepEqual(jumps, gladeJumps);
  const at = host.match(/const INV_GLADE_AT = \[([-\d.]+), ([-\d.]+)\]/);
  assert.deepEqual([+at[1], +at[2]], gladeJumps[0].target, 'the distance is measured from the Soundshell');
});

test('the town no longer waits for the Glade on the way in', () => {
  // (the model's load waits for its small Inverloch modules, Bangerz's foreshore, shelters and paths, but never the Glade)
  const all = host.match(/Promise\.all\(\[townModelLoad\(cfg\)([^\]]*)\]\)\.then\(\(\[lib([^\]]*)\]\) => \{/);
  assert.ok(all, 'the town model load is there');
  assert.ok(!/glade/i.test(all[1] + all[2]), 'and the Glade is not in it');
  assert.ok(!/const glade = inv \? import\(/.test(host));
  assert.ok(host.includes('if (inv) clearLatLon.push(...INV_GLADE_CLEARINGS);'));
});

// the loader, with a world of stand-ins
const source = host.slice(host.indexOf('  function invGladeLoad('), host.indexOf('  function invGladeMarketButton('));
const setup = ({ fail = false } = {}) => {
  let now = 10000; const calls = { get: 0, install: [], button: 0, warn: 0 };
  const T = { on: true, pair: { cur: { id: 'model' } } };
  const BS = { town: T, B: { THREE: {} }, fly: { pos: { x: 0, y: 6, z: 0 } } };
  const layout = { install: model => calls.install.push(model), market: {} };
  const ctx = {
    BS, BS_PASSIVE: true, exLoad: null, INV_GLADE_AT: [18.6, -178.55], INV_GLADE_NEAR: 250, URL, document: { baseURI: 'https://example.test/inverloch/explore/' },
    performance: { now: () => now }, requestAnimationFrame: f => setImmediate(f),
    console: { warn: () => { calls.warn++; } },
    invCivicCollision: () => ({ grid: true }),
    invGladeMarketButton: () => { calls.button++; return { frame() {} }; },
  };
  const make = vm.runInNewContext(source + ';invGladeLoad', ctx);
  const get = async () => { calls.get++; if (fail) throw new Error('offline'); return { loadGlade: async () => ({ kit: true }), installGlade: (three, kit, grid, options) => { calls.small = options.small; return layout; } }; };
  const load = make(T, {}, { assets: 'town3d/' }, get);
  const at = (x, z, y = 6) => Object.assign(BS.fly.pos, { x, y, z });
  const tick = ms => { now += ms; load.near(); };
  const settle = () => new Promise(ok => setTimeout(ok, 20));
  return { T, ctx, load, at, tick, settle, calls, layout };
};

test('the Glade is fetched within 250 m of the Soundshell, once the loading screen has gone', async () => {
  const w = setup();
  w.ctx.exLoad = {}; w.at(20, -180); w.tick(600); await w.settle();
  assert.equal(w.calls.get, 0, 'not while the loading screen is up');
  w.ctx.exLoad = null; w.at(-185, -354); w.tick(600); await w.settle();
  assert.equal(w.calls.get, 0, 'not from the clock, 269 m away');
  w.at(20, -178.55, 400); w.tick(600); await w.settle();
  assert.equal(w.calls.get, 0, 'not from high above it');
  w.at(-120, -320); w.tick(600); await w.settle();
  assert.equal(w.calls.get, 1, 'within 200 m');
  assert.equal(w.T.glade, w.layout);
  assert.equal(w.calls.small, true, 'and told when it is on a phone, for the Lions\' stall');
  assert.deepEqual(w.calls.install, [w.T.pair.cur]);
  assert.equal(w.calls.button, 1);
  w.tick(600); w.tick(600); await w.settle();
  assert.equal(w.calls.get, 1, 'only once');
});

test('as the town opens it goes in behind the loading screen, wherever you start, and the screen waits for it', async () => {
  const w = setup(); let asked = 0, followed = 0; w.T.marketDay = { refresh: () => { asked++; }, follow: () => { followed++; } };
  w.at(-185, -354); assert.equal(w.load.busy(), false);
  w.load.early(); await w.settle(); assert.equal(w.calls.get, 0, 'only behind the loading screen');
  w.ctx.exLoad = {}; w.load.early(); assert.equal(w.load.busy(), true); w.load.early(); await w.settle();
  assert.equal(w.calls.get, 1, 'once'); assert.equal(w.T.glade, w.layout); assert.equal(w.load.busy(), false); assert.deepEqual([asked, followed], [1, 1], 'and the market with it');
  w.ctx.exLoad = null; w.at(20, -190); w.tick(600); await w.settle(); assert.equal(w.calls.get, 1, 'not again when you get there');
  assert.ok(/T\.gladeLoad\?\.early\?\.\(\)/.test(host) && host.includes('if (!drawn && !T.pair?.sharpening && !T.ready?.busy() && !(T.gladeLoad?.busy?.() && at - onAt < GLADE_MAX)) {') && /GLADE_MAX = QUICK \? 5000 : 10000\b/.test(host)
    && host.includes('if (at - onAt > LOAD_MAX || drawn && '), 'the loading screen starts it, waits for it for 5 s at most, and never lasts past its own limit');
  // (and for the answer about market day, as the stalls are up to start with: Rod, 30 December 2026)
  const s = setup(); let say, up = 0; s.T.marketDay = { refresh: () => new Promise(ok => { say = ok; }), follow: () => { up++; } }; s.ctx.exLoad = {}; s.load.early(); await s.settle(); assert.equal(s.T.glade, s.layout); assert.deepEqual([s.load.busy(), up], [true, 0]); say(); await s.settle(); assert.deepEqual([s.load.busy(), up], [false, 1]);
  const f = setup({ fail: true }); f.ctx.exLoad = {}; f.load.early(); await f.settle(); assert.equal(f.load.busy(), false, "a file that can't be fetched holds nothing up"); assert.equal(f.T.glade, undefined);
});

test('it waits for a race or a T-rex fight to finish', async () => {
  const w = setup(); w.at(20, -190);
  w.T.race = { active: () => true }; w.tick(600); await w.settle();
  assert.equal(w.calls.get, 0);
  w.T.race = { active: () => false }; w.T.car = { rexInfo: () => ({ live: true }) }; w.tick(600); await w.settle();
  assert.equal(w.calls.get, 0);
  w.T.car = { rexInfo: () => ({ live: false }) }; w.tick(600); await w.settle();
  assert.equal(w.calls.get, 1);
});

test("if it can't be fetched, it tries again a minute later", async () => {
  const w = setup({ fail: true }); w.at(20, -190);
  w.tick(600); await w.settle();
  assert.equal(w.calls.get, 1); assert.equal(w.T.glade, undefined); assert.equal(w.calls.warn, 1);
  w.tick(30000); await w.settle();
  assert.equal(w.calls.get, 1, 'not again within the minute');
  w.tick(31000); await w.settle();
  assert.equal(w.calls.get, 2);
});

test('Market day (T.gladeLoad()) fetches it from anywhere, and a town that closed meanwhile is left alone', async () => {
  const w = setup(); w.at(-2000, 900);
  assert.equal(await w.load(), true); assert.equal(w.T.glade, w.layout);
  const v = setup(); v.at(20, -190); v.T.dead = true;
  assert.equal(await v.load(), false); assert.equal(v.T.glade, undefined);
});

test("the stone shelter's mesh unpacks to the same numbers as the old, slower way", async () => {
  const text = readFileSync(new URL('../town3d/glade-soundshell-mesh.json', import.meta.url), 'utf8');
  const { loadGlade } = await import('../town3d/glade-soundshell.mjs');
  const real = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: true, json: async () => JSON.parse(text) });
  let kit; try { kit = await loadGlade(new URL('../town3d/', import.meta.url)); } finally { globalThis.fetch = real; }
  // the way it was unpacked before 12 December 2026
  const toBytes = e => Uint8Array.from(atob(e), c => c.charCodeAt(0));
  const unpack16 = (e, signed) => { const b = toBytes(e), v = new DataView(b.buffer);
    return signed ? Float32Array.from({ length: b.length / 2 }, (_, i) => v.getInt16(i * 2, true) * .002) : Uint16Array.from({ length: b.length / 2 }, (_, i) => v.getUint16(i * 2, true)); };
  const data = JSON.parse(text);
  for (const name of ['stone']) data[name].forEach(({ positions, normals, indices, colors, ...material }, i) => {
    const got = kit[name][i];
    assert.deepEqual(Array.from(got.positions), Array.from(unpack16(positions, true)), `${name} ${i} positions`);
    assert.deepEqual(Array.from(got.indices), Array.from(unpack16(indices, false)), `${name} ${i} indices`);
    assert.deepEqual(Array.from(got.normals), Array.from(Float32Array.from(toBytes(normals), n => (n > 127 ? n - 256 : n) / 127)), `${name} ${i} normals`);
    if (colors) assert.deepEqual(Array.from(got.colors), Array.from(Float32Array.from(toBytes(colors), n => n / 255)), `${name} ${i} colours`);
    for (const k in material) assert.deepEqual(got[k], material[k]);
  });
});
