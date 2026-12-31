// Inverloch's ground pictures, packed for the graphics chip as the town opens (Ash, 29 December 2026, of the memory check: "Compress the ground pictures").
//
// A picture is a small file until it's drawn: then every dot of it is four bytes on the graphics chip, and a third more for its smaller copies. The whole-town picture, the coast's two and the town centre's close-up came
// to 47 MB on a phone and 122 on a computer at High. A graphics chip can also read pictures packed 4 dots by 4 into 16 bytes, a quarter of that: ASTC on phones, BC7 on computers. Nobody downloads them that way: the
// files would be 10 to 20 times as big. So the picture that's always come is packed here, on a thread of its own, while the rest of the town's being built.
//
// Each block of 16 dots is two colours and where each dot is between them (8 steps in ASTC, 16 in BC7), which suits a photo of grass and roofs seen from the air. It doesn't suit the drawn lawns and paths
// (`inverloch-surface/`): they hold two switches in the lowest bit of a colour, so they stay as they are. Nor signs, with their lettering.
//
// If anything's missing (an old browser, a chip that reads neither) or goes wrong, the picture's used as it always was. The model asks through `globalThis.anGroundPack` (apply_ground_pack in tools/lidar/model_lidar.py).

export const ASTC = 37808, BC7 = 36492;   // (three.js's names for the two: RGBA_ASTC_4x4_Format and RGBA_BPTC_Format)

// Everything the thread needs, in one function, as it's sent there as text
export function packing() {
  const WEIGHT = [0, 4, 9, 13, 17, 21, 26, 30, 34, 38, 43, 47, 51, 55, 60, 64], NEAR = new Uint8Array(65); for (let i = 0; i < 65; i++) { let b = 0; for (let k = 1; k < 16; k++) if (Math.abs(WEIGHT[k] - i) < Math.abs(WEIGHT[b] - i)) b = k; NEAR[i] = b; }
  const BACK = [0, 4, 2, 6, 1, 5, 3, 7], LIN = new Float32Array(256), SRGB = new Uint8Array(4097); for (let i = 0; i < 256; i++) { const v = i / 255; LIN[i] = v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; } for (let i = 0; i < 4097; i++) { const v = i / 4096; SRGB[i] = Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)); }
  const R = new Float32Array(16), G = new Float32Array(16), B = new Float32Array(16), byte = v => v < 0 ? 0 : v > 255 ? 255 : v + .5 | 0, odd = v => { const q = (v - 1) / 2 + .5 | 0; return v < 1 ? 0 : q > 127 ? 127 : q; };
  // one block, its 16 dots in R, G and B: out[o] to out[o + 3]
  const block = (out, o, bc7) => {
    let r = 0, g = 0, b = 0; for (let i = 0; i < 16; i++) { r += R[i]; g += G[i]; b += B[i]; } r /= 16; g /= 16; b /= 16;
    // the way its colours spread most, and how far along it they go
    let rr = 0, rg = 0, rb = 0, gg = 0, gb = 0, bb = 0; for (let i = 0; i < 16; i++) { const x = R[i] - r, y = G[i] - g, z = B[i] - b; rr += x * x; rg += x * y; rb += x * z; gg += y * y; gb += y * z; bb += z * z; }
    let ax = rr + rg + rb, ay = rg + gg + gb, az = rb + gb + bb; if (Math.abs(ax) + Math.abs(ay) + Math.abs(az) < 1e-3) { ax = rr >= gg && rr >= bb ? 1 : 0; ay = !ax && gg >= bb ? 1 : 0; az = ax || ay ? 0 : 1; }
    for (let k = 0; k < 4; k++) { const x = rr * ax + rg * ay + rb * az, y = rg * ax + gg * ay + gb * az, z = rb * ax + gb * ay + bb * az, l = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)); if (l < 1e-6) break; ax = x / l; ay = y / l; az = z / l; }
    const l2 = ax * ax + ay * ay + az * az || 1; let lo = 1e9, hi = -1e9; for (let i = 0; i < 16; i++) { const t = ((R[i] - r) * ax + (G[i] - g) * ay + (B[i] - b) * az) / l2; if (t < lo) lo = t; if (t > hi) hi = t; }
    // (in a little from the two ends, as the steps between them are what most dots get)
    const inn = (hi - lo) / (bc7 ? 64 : 32); lo += inn; hi -= inn; let r0 = r + ax * lo, g0 = g + ay * lo, b0 = b + az * lo, r1 = r + ax * hi, g1 = g + ay * hi, b1 = b + az * hi;
    if (bc7) { r0 = odd(r0); g0 = odd(g0); b0 = odd(b0); r1 = odd(r1); g1 = odd(g1); b1 = odd(b1); } else { r0 = byte(r0); g0 = byte(g0); b0 = byte(b0); r1 = byte(r1); g1 = byte(g1); b1 = byte(b1); if (r1 + g1 + b1 < r0 + g0 + b0) { let t = r0; r0 = r1; r1 = t; t = g0; g0 = g1; g1 = t; t = b0; b0 = b1; b1 = t; } }
    const s = bc7 ? 2 : 1, c = bc7 ? 1 : 0; let X = r0 * s + c, Y = g0 * s + c, Z = b0 * s + c, dx = r1 * s + c - X, dy = g1 * s + c - Y, dz = b1 * s + c - Z, dd = dx * dx + dy * dy + dz * dz;
    if (bc7) { const q = dd ? 64 / dd : 0; let t = q * ((R[0] - X) * dx + (G[0] - Y) * dy + (B[0] - Z) * dz) + .5 | 0; if (NEAR[t < 0 ? 0 : t > 64 ? 64 : t] > 7) { let v = r0; r0 = r1; r1 = v; v = g0; g0 = g1; g1 = v; v = b0; b0 = b1; b1 = v; X += dx; Y += dy; Z += dz; dx = -dx; dy = -dy; dz = -dz; }  // (its first dot has to be in the nearer half)
      let w2 = 1, w3 = 0; for (let i = 0; i < 16; i++) { t = q * ((R[i] - X) * dx + (G[i] - Y) * dy + (B[i] - Z) * dz) + .5 | 0; let n = NEAR[t < 0 ? 0 : t > 64 ? 64 : t]; if (!i) w2 |= (n > 7 ? 7 : n) << 1; else if (i < 8) w2 |= n << i * 4; else w3 |= n << (i - 8) * 4; }
      out[o] = 0x40 | r0 << 7 | r1 << 14 | g0 << 21 | g1 << 28; out[o + 1] = g1 >> 4 | b0 << 3 | b1 << 10 | 127 << 17 | 127 << 24 | 1 << 31; out[o + 2] = w2; out[o + 3] = w3; }
    else { const q = dd ? 7 / dd : 0; let w2 = b1 >> 7, w3 = 0; for (let i = 0; i < 16; i++) { let n = q * ((R[i] - X) * dx + (G[i] - Y) * dy + (B[i] - Z) * dz) + .5 | 0; n = BACK[n < 0 ? 0 : n > 7 ? 7 : n]; const at = 29 - i * 3; if (at >= 0) w3 |= n << at; else if (at > -3) { w3 |= n >> -at; w2 |= n << 32 + at; } else w2 |= n << 32 + at; }
      out[o] = 0x10053 | r0 << 17 | r1 << 25; out[o + 1] = r1 >> 7 | g0 << 1 | g1 << 9 | b0 << 17 | b1 << 25; out[o + 2] = w2; out[o + 3] = w3; } };
  // some rows of a picture (4 bytes a dot), y0 a multiple of 4: into the blocks they're in. Past its edges, the last dot again
  const rows = (px, w, h, y0, tall, W, out, bc7) => { const across = W + 3 >> 2; for (let by = 0; by < tall; by += 4) for (let bx = 0; bx < across; bx++) { let n = 0; for (let j = 0; j < 4; j++) { const y = Math.min(by + j, h - 1) * w; for (let i = 0; i < 4; i++) { const k = (y + Math.min(bx * 4 + i, w - 1)) * 4; R[n] = px[k]; G[n] = px[k + 1]; B[n++] = px[k + 2]; } } block(out, ((y0 + by >> 2) * across + bx) * 4, bc7); } };
  // half the size, two rows at a time from y0: averaged as light, as the graphics chip does it
  const half = (px, w, tall, y0, to, W2, H2) => { for (let y = 0; y + 1 < tall + (tall & 1); y += 2) { const Y = y0 + y >> 1; if (Y >= H2) break; const a = y * w * 4, b = Math.min(y + 1, tall - 1) * w * 4; for (let x = 0; x < W2; x++) { const i = x * 8, j = Math.min(x * 2 + 1, w - 1) * 4, o = (Y * W2 + x) * 4; for (let c = 0; c < 3; c++) to[o + c] = SRGB[(LIN[px[a + i + c]] + LIN[px[a + j + c]] + LIN[px[b + i + c]] + LIN[px[b + j + c]]) * 1024 + .5 | 0]; } } };
  // the whole thing: `strip(y, tall)` gives that many rows of it, at most 256 at a time, so there's never a second whole copy
  const pack = (W, H, bc7, strip) => { const maps = []; let next = null, tone = null; { const out = new Uint32Array((W + 3 >> 2) * (H + 3 >> 2) * 4), w2 = Math.max(1, W >> 1), h2 = Math.max(1, H >> 1); next = new Uint8Array(w2 * h2 * 4); for (let y = 0; y < H; y += 256) { const tall = Math.min(256, H - y), px = strip(y, tall); rows(px, W, tall, y, tall, W, out, bc7); half(px, W, tall, y, next, w2, h2); } maps.push({ width: W, height: H, data: new Uint8Array(out.buffer) }); }
    for (let w = W, h = H; w > 1 || h > 1;) { w = Math.max(1, w >> 1); h = Math.max(1, h >> 1); const out = new Uint32Array((w + 3 >> 2) * (h + 3 >> 2) * 4); rows(next, w, h, 0, h, w, out, bc7); maps.push({ width: w, height: h, data: new Uint8Array(out.buffer) }); if (w > 1 || h > 1) { const a = Math.max(1, w >> 1), b = Math.max(1, h >> 1), to = new Uint8Array(a * b * 4); half(next, w, h, 0, to, a, b); next = to; if (maps.length === 3) { tone = { width: a, height: b, data: to }; for (let i = 3; i < to.length; i += 4) to[i] = 255; } } }
    return { maps, tone }; };
  return { block, rows, half, pack, set(i, r, g, b) { R[i] = r; G[i] = g; B[i] = b; } };
}

// what the thread does with each picture it's sent: the file itself comes in, and goes back packed, the right way up for the chip (three.js turns a picture over as it sends it, which it can't do to a packed one)
function thread(packing) {
  const K = packing(), four = n => Math.max(4, Math.round(n / 4) * 4);   // (some chips want both sides in fours: the coast's is 1290 wide, so it's drawn 1288, a dot in 645)
  self.onmessage = async ({ data: { id, file, bc7 } }) => { try {
    const img = await createImageBitmap(file), W = four(img.width), H = four(img.height), c = new OffscreenCanvas(W, 256), q = c.getContext("2d", { willReadFrequently: true });
    const { maps, tone } = K.pack(W, H, bc7, (y, tall) => { q.setTransform(1, 0, 0, -1, 0, H - y); q.drawImage(img, 0, 0, W, H); return q.getImageData(0, 0, W, tall).data; });
    img.close(); self.postMessage({ id, maps, tone }, [...maps.map(m => m.data.buffer), ...(tone ? [tone.data.buffer] : [])]);
  } catch (e) { self.postMessage({ id, error: String(e) }); } };
}

// can this chip read them? One block is sent to it, to be sure it takes it
function reads(gl, name, code) { const ext = gl.getExtension(name); if (!ext) return false;
  const was = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(); while (gl.getError()) if (gl.isContextLost()) return false;
  gl.bindTexture(gl.TEXTURE_2D, t); const K = packing(), out = new Uint32Array(4); K.block(out, 0, code === BC7); gl.compressedTexImage2D(gl.TEXTURE_2D, 0, code === BC7 ? ext.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT : ext.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR, 4, 4, 0, new Uint8Array(out.buffer));
  const ok = !gl.getError(); gl.bindTexture(gl.TEXTURE_2D, was); gl.deleteTexture(t); return ok; }

// The model's side of it. `use(gl)` before it asks for anything; `picture(url, Texture, signal)` is the picture, ready to draw, or null for it to be loaded as it always was
export function groundPack({ Thread = globalThis.Worker, load = globalThis.fetch?.bind(globalThis), idle = 4000, patience = 20000 } = {}) {
  let code = 0, worker = null, link = "", next = 0, rest = 0; const asked = new Map();
  const stop = () => { worker?.terminate(); worker = null; if (link) URL.revokeObjectURL(link); link = ""; for (const no of asked.values()) no(null); asked.clear(); };
  const ask = (file, bc7) => new Promise(done => { clearTimeout(rest);
    if (!worker) { link = URL.createObjectURL(new Blob([`(${thread})(${packing})`], { type: "text/javascript" })); worker = new Thread(link); worker.onerror = e => { e.preventDefault?.(); code = 0; stop(); };
      worker.onmessage = ({ data }) => { asked.get(data.id)?.(data.maps ? data : null); asked.delete(data.id); if (!asked.size) { clearTimeout(rest); rest = setTimeout(stop, idle); } }; }   // (the thread's let go of once there's been nothing to do for a while)
    // (a thread that never answers, as if the phone had taken it away without a word: the town waited for its ground for good. After 20 s it's let go of, and every picture loads as it always did)
    const id = ++next, late = setTimeout(() => { if (asked.has(id)) { code = 0; stop(); } }, patience); asked.set(id, got => { clearTimeout(late); done(got); }); worker.postMessage({ id, file, bc7 }); });
  return { get code() { return code; }, stop,
    use(gl) { try { code = !Thread || typeof OffscreenCanvas === "undefined" || typeof createImageBitmap === "undefined" ? 0 : reads(gl, "EXT_texture_compression_bptc", BC7) ? BC7 : reads(gl, "WEBGL_compressed_texture_astc", ASTC) ? ASTC : 0; } catch { code = 0; } return code; },
    // (the close-up pictures of one house or one corner are too small to be worth it: 54 dots across, most of them)
    wants: url => !!code && /\/(ground(-2k)?|west(-2k)?|south|detail-(town|norman)[\w-]*)\.webp/.test(url),
    async picture(url, Texture, signal) { if (!this.wants(url)) return null; try { const r = await load(url, { signal }); if (!r.ok) return null; const type = code; let { maps, tone } = await ask(await r.blob(), type === BC7) || {}; if (!maps || signal?.aborted) return null;   // (both let go of below, once the chip has them)
      const t = new Texture({ width: maps[0].width, height: maps[0].height }); Object.assign(t, { isCompressedTexture: true, format: type, mipmaps: maps, flipY: false, generateMipmaps: false, colorSpace: "srgb", needsUpdate: true });
      // once the chip has it, the page's copy goes, but for one block of 16 dots (so if the chip ever loses it, there's still something to send)
      t.onUpdate = () => { t.onUpdate = null; const m = maps.find(q => q.width <= 8 || q.height <= 8) || maps[0]; t.mipmaps = [{ width: 4, height: 4, data: m.data.slice(0, 16) }]; maps = null; };
      // and an eighth of the size, as it is: the ground's drawing goes by its colour there to say what's lawn, what's paved and what's sand, and a shade either way moves their edges
      if (tone && !/detail-/.test(url)) { const q = t.anTone = new Texture({ width: tone.width, height: tone.height, data: tone.data }); Object.assign(q, { isDataTexture: true, flipY: false, generateMipmaps: true, colorSpace: "srgb", needsUpdate: true }); q.onUpdate = () => { q.onUpdate = null; q.image = { width: 1, height: 1, data: tone.data.slice(0, 4) }; tone = null; }; t.addEventListener("dispose", () => q.dispose()); }
      return t; } catch { return null; } } };
}
