// Inverloch's ground pictures, packed for the graphics chip (town3d/ground-pack.mjs): what comes out is read back here the way a chip reads it, and must look like what went in
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { packing, groundPack, ASTC, BC7 } from "../town3d/ground-pack.mjs";

const K = packing(), read = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const bits = (d, o, at, n) => { let v = 0; for (let i = 0; i < n; i++) v |= (d[o + (at + i >> 3)] >> (at + i & 7) & 1) << i; return v; };
const W4 = [0, 4, 9, 13, 17, 21, 26, 30, 34, 38, 43, 47, 51, 55, 60, 64], W3 = [0, 9, 18, 27, 37, 46, 55, 64];
// the 16 dots of a block, by the two formats' own rules: BC7's mode 6, and an ASTC block of 4 x 4 with two colours and 8 steps
function bc7(d, o) { assert.equal(bits(d, o, 0, 7), 64, "mode 6"); const e = k => [7 + k * 7, 21 + k * 7, 35 + k * 7].map(at => bits(d, o, at, 7) << 1 | bits(d, o, 63 + k, 1)), a = e(0), b = e(1), out = [];
  assert.equal(bits(d, o, 49, 7) << 1 | bits(d, o, 63, 1), 255, "nothing see-through"); assert.equal(bits(d, o, 56, 7) << 1 | bits(d, o, 64, 1), 255);
  let at = 65; for (let i = 0; i < 16; i++) { const n = i ? 4 : 3, w = W4[bits(d, o, at, n)]; at += n; out.push(a.map((q, c) => q * (64 - w) + b[c] * w + 32 >> 6)); } return out; }
function astc(d, o) { assert.equal(bits(d, o, 0, 11), 0x53, "4 x 4, 8 steps, one part"); assert.equal(bits(d, o, 11, 2), 0); assert.equal(bits(d, o, 13, 4), 8, "two colours"); const v = Array.from({ length: 6 }, (_, k) => bits(d, o, 17 + k * 8, 8)), out = [];
  assert.ok(v[1] + v[3] + v[5] >= v[0] + v[2] + v[4], "the lighter one second (or the chip reads it another way)");
  for (let i = 0; i < 16; i++) { let w = 0; for (let k = 0; k < 3; k++) w |= bits(d, o, 127 - i * 3 - k, 1) << k; w = W3[w]; out.push([0, 1, 2].map(c => v[c * 2] * (64 - w) + v[c * 2 + 1] * w + 32 >> 6)); } return out; }
const unpack = (m, f) => { const out = new Uint8Array(m.width * m.height * 3), across = m.width + 3 >> 2; for (let y = 0; y < m.height; y += 4) for (let x = 0; x < m.width; x += 4) f(m.data, ((y >> 2) * across + (x >> 2)) * 16).forEach((q, i) => { const X = x + i % 4, Y = y + (i >> 2); if (X < m.width && Y < m.height) out.set(q, (Y * m.width + X) * 3); }); return out; };
// a picture like the town's: broad greens and browns with a grain, a pale path and a dark road
const pic = (W, H) => { const px = new Uint8Array(W * H * 4); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const g = 20 * Math.sin(x / 37) * Math.cos(y / 29) + r() * 10, on = Math.abs(x - y * .7 - 60), c = on < 5 ? [205, 198, 180] : on < 16 ? [70, 70, 74] : [104 + g, 122 + g * .9, 78 + g * .6]; px.set([...c, 255], (y * W + x) * 4); } return px; };
const off = (a, b, n) => { let e = 0, m = 0; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { const d = Math.abs(a[i * 3 + c] - b[i * 4 + c]); e += d; m = Math.max(m, d); } return [e / n / 3, m]; };

for (const [name, is7, f] of [["BC7", true, bc7], ["ASTC", false, astc]]) test(`${name}: every dot is close to what it was, and the smaller copies go right down to one`, () => {
  const W = 360, H = 300, px = pic(W, H), asked = [], { maps, tone } = K.pack(W, H, is7, (y, tall) => { asked.push([y, tall]); return px.subarray(y * W * 4, (y + tall) * W * 4); });
  assert.deepEqual(asked, [[0, 256], [256, 44]], "in strips, so there's never a second whole copy");
  const [mean] = off(unpack(maps[0], f), px, W * H); assert.ok(mean < 2.5, `${mean} of 255 out, on average`);
  assert.deepEqual(maps.map(m => [m.width, m.height]), [[360, 300], [180, 150], [90, 75], [45, 37], [22, 18], [11, 9], [5, 4], [2, 2], [1, 1]]);
  for (const m of maps) assert.equal(m.data.length, (m.width + 3 >> 2) * (m.height + 3 >> 2) * 16);
  assert.deepEqual([tone.width, tone.height, tone.data.length], [45, 37, 45 * 37 * 4]); assert.ok(tone.data.every((v, i) => i % 4 < 3 || v === 255));
  assert.ok(off(unpack(maps[3], f), tone.data, 45 * 37)[0] < 4, "the eighth-size copy is the same picture"); });

test("one colour all over stays that colour", () => { for (const c of [[0, 0, 0], [255, 255, 255], [91, 140, 63], [255, 0, 0]]) for (const [is7, f] of [[true, bc7], [false, astc]]) {
  for (let i = 0; i < 16; i++) K.set(i, ...c); const out = new Uint32Array(4); K.block(out, 0, is7); for (const q of f(new Uint8Array(out.buffer), 0)) q.forEach((v, k) => assert.ok(Math.abs(v - c[k]) <= 1, `${q} for ${c}`)); } });

const GL = (has, bad) => ({ TEXTURE_2D: 1, getExtension: n => has.includes(n) ? {} : null, getParameter: () => "was", createTexture: () => ({}), bindTexture(_, t) { this.bound = t; }, compressedTexImage2D() {}, deleteTexture() {}, isContextLost: () => false, n: 0, getError() { return bad && this.n++ % 2 ? 1280 : 0; } });
const withBrowser = f => async () => { const keep = [globalThis.OffscreenCanvas, globalThis.createImageBitmap]; globalThis.OffscreenCanvas = class {}; globalThis.createImageBitmap = () => {}; try { await f(); } finally { [globalThis.OffscreenCanvas, globalThis.createImageBitmap] = keep; } };
class Texture { constructor(image) { this.image = image; this.on = {}; } addEventListener(k, f) { this.on[k] = f; } dispose() { this.gone = true; this.on.dispose?.(); } }
let sent = 0, ended = 0; class Thread { postMessage({ id, bc7 }) { sent++; const px = pic(64, 48); setTimeout(() => this.onmessage({ data: { id, ...K.pack(64, 48, bc7, (y, n) => px.subarray(y * 256, (y + n) * 256)) } })); } terminate() { ended++; } }
const load = async () => ({ ok: true, blob: async () => new Blob(["x"]) });

test("a computer's chip gets BC7, a phone's ASTC, and one that reads neither gets the picture as it was", withBrowser(async () => {
  const p = groundPack({ Thread, load }), url = "https://x/town3d/ground-2k.webp?v=1"; assert.equal(await p.picture(url, Texture), null, "not before it knows the chip");
  const both = GL(["EXT_texture_compression_bptc", "WEBGL_compressed_texture_astc"]); assert.equal(p.use(both), BC7); assert.equal(both.bound, "was", "and what was there is put back");
  assert.equal(p.use(GL([])), 0); assert.equal(await p.picture(url, Texture), null); assert.equal(p.use(GL(["WEBGL_compressed_texture_astc"], true)), 0, "nor one that says it can, then won't");
  assert.equal(sent, 0); assert.equal(p.use(GL(["WEBGL_compressed_texture_astc"])), ASTC); p.stop(); }));

test("a packed picture brings its smaller copies, and the page lets go of its own once it's sent", withBrowser(async () => {
  const p = groundPack({ Thread, load, idle: 20 }); p.use(GL(["WEBGL_compressed_texture_astc"])); const t = await p.picture("https://x/town3d/ground.webp?v=1", Texture);
  assert.deepEqual([t.isCompressedTexture, t.format, t.generateMipmaps, t.flipY, t.colorSpace, t.image.width, t.mipmaps.length], [true, ASTC, false, false, "srgb", 64, 7]);
  assert.deepEqual([t.anTone.isDataTexture, t.anTone.image.width, t.anTone.image.height], [true, 8, 6]);
  t.onUpdate(); t.anTone.onUpdate(); assert.deepEqual(t.mipmaps.map(m => [m.width, m.height, m.data.length]), [[4, 4, 16]]); assert.equal(t.anTone.image.data.length, 4); t.dispose(); assert.ok(t.anTone.gone);
  await new Promise(r => setTimeout(r, 60)); assert.equal(ended, 1, "the thread goes once there's nothing to do"); assert.ok(await p.picture("https://x/town3d/detail-town-v2.webp", Texture), "and comes back if there is"); p.stop();
  assert.equal(await p.picture("https://x/town3d/detail-abeckett-v1.webp", Texture), null, "one house's isn't worth it"); assert.equal(await p.picture("https://x/town3d/inverloch-surface/-1_-2.webp", Texture), null, "nor can a drawn block be: it holds switches"); }));

test("if it can't be fetched, or the thread fails, it's loaded as it always was", withBrowser(async () => {
  const url = "https://x/town3d/ground.webp", gl = () => GL(["EXT_texture_compression_bptc"]); let p = groundPack({ Thread, load: async () => { throw new Error("offline"); } }); p.use(gl()); assert.equal(await p.picture(url, Texture), null);
  p = groundPack({ load, Thread: class { postMessage() { setTimeout(() => this.onerror({})); } terminate() {} } }); p.use(gl()); assert.equal(await p.picture(url, Texture), null); assert.equal(p.code, 0, "and it isn't tried again"); }));

test("a thread that never answers is let go of, and the pictures load as they always did", withBrowser(async () => {
  let ended = 0; const p = groundPack({ load, patience: 30, Thread: class { postMessage() {} terminate() { ended++; } } }); p.use(GL(["WEBGL_compressed_texture_astc"]));
  assert.deepEqual(await Promise.all(["ground-2k", "west-2k"].map(f => p.picture(`https://x/town3d/${f}.webp`, Texture))), [null, null]); assert.equal(ended, 1); assert.equal(p.code, 0, "and it isn't tried again"); }));

test("the model asks for it, and the page fetches the pictures once", () => {
  const model = read("town3d/inverloch-model-v78-13cee243.js"), app = read("app.html"), build = read("build.py");
  for (const s of ["globalThis.anGroundPack?.use(t.getContext())", "globalThis.anGroundPack?.picture(new URL(q,document.baseURI).href,", "globalThis.anGroundPack?.picture(e,", "q.generateMipmaps=!q.isCompressedTexture", "tone = anTone(3.0).rgb; wide = anTone(4.0).rgb;"]) assert.equal(model.split(s).length, 2, s);
  assert.match(app, /ground-pack\.mjs\?v=\d+"[^\n]*window\.anGroundPack \?\?= m\.groundPack\(\)/); assert.match(app, /insiding, packing \}\)\]\)\.then\(/, "waited for: the model asks first thing");
  assert.match(build, /\[ground, "fetch"\]/); assert.match(build, /\[west, "fetch"\], \[wider\.south, "fetch"\]/); });
