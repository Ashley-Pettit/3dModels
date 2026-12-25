// The extra detail on Inverloch's houses for sale: node --test tools/test-inverloch-sale-houses.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { beds, clear, dress, front, garage, home, outline, paving, place, plan, roofOf, shell, skin, DOORS, ROOFS, WALLS } from "../town3d/inverloch-sale-houses.mjs";

const text = name => readFileSync(new URL("../" + name, import.meta.url), "utf8"), file = JSON.parse(text("town3d/inverloch-sales.json")), town = JSON.parse(text("town3d/town.json")), app = text("app.html");
const buf = Buffer.from(town.houses, "base64"), H = new Int16Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length)), all = file.houses.map(([i, row, runs, box]) => ({ i, row, runs, box, p: plan(i, row) }));

// the live model's own house function, cut out of its bundle with everything it leans on, and run with a builder that only writes down what it's asked for
const model = () => {
  const src = text("town3d/" + app.match(/lib: "InverlochModel", src: TOWN3D \+ "([^"?]+)/)[1]), at = src.search(/function [\w$]+\(i,t,e,n,s,r,o,a,l,c,h,u,d\)\{i\.frame\(e,0,n,o\);const f=/); assert.ok(at > 0, "the model's house function has moved or changed: compare it with plan()");
  const name = src.slice(at + 9, src.indexOf("(", at)), have = new Map(), esc = n => n.replace(/\$/g, "\\$&");
  const to = (i, stops) => { let d = 0; for (; i < src.length; i++) { const c = src[i]; if ("([{".includes(c)) d++; else if (")]}".includes(c)) { if (!d) return i; d--; if (!d && c === "}" && stops === "fn") return i + 1; } else if (!d && stops !== "fn" && stops.includes(c)) return i; } };
  const take = n => { if (have.has(n) || n === "THREE") return; const f = src.search(new RegExp(`function ${esc(n)}\\(`)); let code = null;
    if (f >= 0) code = src.slice(f, to(src.indexOf("{", src.indexOf(")", f)), "fn")); else { const v = src.match(new RegExp(`(?:const |[,;])(${esc(n)}=)(?=[\\[\\w.])`)); if (v) { const s = src.indexOf(v[1], v.index); code = "var " + src.slice(s, to(s + v[1].length, ",;")) + ";"; } } if (!code) return; have.set(n, code);
    for (const q of new Set(code.match(/(?<![.\w$])[A-Za-z_$][\w$]*(?=\(|\.length|\[|[,)%;])/g) || [])) if (q !== n && !/^[a-z]$/.test(q) && !["Math", "function", "return", "const", "for", "if", "Infinity", "null", "var", "else", "new", "let"].includes(q)) take(q); };
  take(name); return { name, have, src }; };

test("each house is where the town's list has it, and is one the model draws", () => {
  assert.ok(file.houses.length > 60); assert.equal(new Set(all.map(h => h.i)).size, all.length);
  for (const { i, row } of all) { assert.deepEqual(row, [...H.slice(i * 10, i * 10 + 10)], "run tools/inverloch/sales.py"); assert.notEqual(row[5], 1); assert.ok(row[8] < WALLS.length && row[9] < ROOFS.length && row[7] < 4); }
});

test("plan() puts every window, door, verandah and balcony where the model does", () => {
  const { name, have, src } = model(), body = have.get(name), prng = src.match(/=([\w$]+)\(L\*7919\+17\)/)?.[1] || src.match(/([\w$]+)\(\w+\*7919\+17\)/)[1]; assert.ok(prng);
  const paint = src.match(/function [\w$]+\(i\)\{return ([\w$]+)\.set\(i\),\[/)[1], code = `var ${paint} = { set(h) { this.r = h >> 16 & 255; this.g = h >> 8 & 255; this.b = h & 255; } };\n` + [...have].filter(([n]) => n !== paint).map(([, c]) => c).join("\n"); const run = new Function("log", `${code.includes(`function ${prng}(`) ? "" : src.slice(src.indexOf(`function ${prng}(`), src.indexOf("class ", src.indexOf(`function ${prng}(`)))}\n${code}\nreturn (h, i, seed) => ${name}(h, { yAt: () => 0 }, i.x, i.z, i.w, i.d, i.th, i.storeys, i.roof, i.wc, i.rc, ${prng}(seed), { polygons: [], circles: [] });`)();
  assert.ok(body.length > 1500);
  for (const { p, i } of all) { const quads = [], boxes = []; const b = { frame() {}, wx: (x, z) => x, wz: (x, z) => z, quad: (...q) => quads.push(q.slice(0, 12)), tri() {}, cyl: x => { b.tank = x; }, box: (...q) => boxes.push(q.slice(0, 6)) }; run(b, p, i * 10 * 7919 + 17);
    const near = (x, y) => Math.abs(x - y) < 1e-6, up = quads.filter(q => { const ys = [q[1], q[4], q[7], q[10]]; return near(ys[0], ys[1]) && near(ys[2], ys[3]) && ys[2] > ys[0]; }), find = (x0, x1, y0, y1, z) => up.some(q => near(Math.min(q[0], q[3]), x0) && near(Math.max(q[0], q[3]), x1) && near(q[1], y0) && near(q[7], y1) && near(q[2], z) && near(q[5], z)), side = (z0, z1, y0, y1, x) => up.some(q => near(Math.min(q[2], q[5]), z0) && near(Math.max(q[2], q[5]), z1) && near(q[1], y0) && near(q[7], y1) && near(q[0], x) && near(q[3], x));
    for (const w of p.wins) { const { a, h, y0, y1 } = w; assert.ok(w.side === "front" ? find(a - h, a + h, y0, y1, p.hd + .05) : w.side === "back" ? find(-a - h, -a + h, y0, y1, -p.hd - .05) : w.side === "right" ? side(-a - h, -a + h, y0, y1, p.hw + .05) : side(a - h, a + h, y0, y1, -p.hw - .05), `house ${i}: a ${w.side} window isn't where the model has it`); }
    assert.ok(p.door && find(p.door.a - .5, p.door.a + .5, 0, 2.1, p.hd + .05), `house ${i}: its door`); if (p.strip) assert.ok(find(p.strip.a0, p.strip.a1, p.strip.y0, p.strip.y1, p.hd + .05));
    const deck = boxes.find(q => near(q[1], -.12)), slab = boxes.find(q => near(q[1], 2.62)); assert.equal(!!deck, !!p.verandah); assert.equal(!!slab, !!p.balcony); if (deck) assert.ok(near(deck[3], p.verandah.half) && near(deck[5], p.hd + 1.9)); if (slab) assert.ok(near(slab[3], p.balcony.half) && near(slab[5], p.hd + 2));
    assert.equal(!!b.tank, !!p.tank); if (p.tank) assert.equal(Math.sign(b.tank), p.tank); const stack = boxes.find(q => near(q[3] - q[0], .64) && near(q[1], p.H)); assert.equal(!!stack, !!p.chimney); if (stack) assert.ok(near(stack[0], p.chimney.x - .32) && near(stack[4], p.top + .55)); }
});

test("a garage door covers whole windows and never the front door, and only where a drive reaches", () => {
  let n = 0; for (const { p, runs } of all) { const G = garage(p, runs); if (!G) continue; n++; assert.ok(runs.some(([f, t, k]) => k === 1 && f / 10 < G.b && t / 10 > G.a)); assert.ok(G.a >= -p.hw && G.b <= p.hw && G.b - G.a <= 5.6); assert.ok(G.a >= p.door.a + .6 || G.b <= p.door.a - .6);
    for (const w of p.wins) if (w.side === "front" && w.y0 < 2) assert.ok(w.a - w.h >= G.b || w.a + w.h <= G.a || (w.a - w.h > G.a && w.a + w.h < G.b), "half a window"); for (const [f, t] of beds(p, runs, G)) assert.ok(t <= G.a || f >= G.b); }
  assert.ok(n > 4, n + " garages");
});

test("nothing's upside down, inside out or huge, and it stays light", () => {
  let most = 0; for (const { p, runs, box } of all) { p.floor = 10; const into = { brick: [], boards: [], tiles: [], iron: [] }; skin(p, into); const at = place(p);
    for (const L of Object.values(into)) for (const k of L) { assert.equal(k.U.length / 2, k.P.length / 3); assert.ok(k.P.every(Number.isFinite) && k.U.every(Number.isFinite)); }
    for (const k of [...into.tiles, ...into.iron]) for (let i = 0; i < k.P.length; i += 9) { const [a, b, c] = [0, 3, 6].map(o => k.P.slice(i + o, i + o + 3)), up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); assert.ok(up > 0, "a slope of the roof faces down"); }
    for (const k of [...into.brick, ...into.boards]) for (let i = 0; i < k.P.length; i += 9) { const [a, b, c] = [0, 3, 6].map(o => k.P.slice(i + o, i + o + 3)), nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); assert.ok(nx * (a[0] + b[0] + c[0] - 3 * p.x) + nz * (a[2] + b[2] + c[2] - 3 * p.z) > 0, "a wall faces in"); }
    const g = dress(p, runs, box, () => 9.95); assert.equal(g.positions.length, g.colors.length); assert.ok(g.positions.every(Number.isFinite) && g.colors.every(v => v >= 0 && v <= 1.35)); most = Math.max(most, g.positions.length / 9);
    const R = Math.hypot(p.hw, p.hd) + 4; for (let i = 0; i < g.positions.length; i += 3) { const d = Math.hypot(g.positions[i] - p.x, g.positions[i + 2] - p.z), byBox = box && Math.hypot(g.positions[i] - box[0], g.positions[i + 2] - box[1]) < 1; assert.ok(d < R || byBox, "something's a long way from its house"); assert.ok(g.positions[i + 1] < 10 + p.top + 2.6 && g.positions[i + 1] > 8.5); }
    assert.equal(roofOf(p).S.length > 0, p.roof !== 3); assert.ok(p.door.colour < DOORS.length); }
  assert.ok(most < 3200, `the biggest is ${most} triangles`);
});

test("the signs' module loads it, and says so if it can't", () => { const src = text("town3d/inverloch-sales.mjs"); assert.match(src, /from "\.\/inverloch-sale-houses\.mjs\?v=\d+"/); assert.match(src, /P\.houses\?\.frame\(\)/); assert.match(src, /P\.houses\?\.dispose\(\)/); });

// ---- the homes for sale that the town had nothing for ("homes", from tools/inverloch/sale-homes.json)
const said = JSON.parse(text("tools/inverloch/sale-homes.json")), blocks = JSON.parse(text("tools/inverloch/sales-places.json")), homes = file.homes.map((h, k) => ({ h, name: h[0], L: home(h, k) })), drives = JSON.parse(text("town3d/inverloch-driveways.json")).sale;
const inside = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > z) !== (R[j][1] > z) && x < (R[j][0] - R[i][0]) * (z - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) c = !c; return c; };
const LAND = ["8 Capri Place", "8 Mangrove Drive", "6 Bennison Way", "2 Spinosa Drive", "4 Spinosa Drive", "24 Glendale Court", "7 Bursaria Grove", "12 Lomandra Drive", "14 Lomandra Drive", "24 Lomandra Drive", "19 Mountain Ash Close", "Lot 2, 34 Powlett Street"];

test("a home is only built where a home's for sale: never on a block that's just land", () => {
  assert.equal(homes.length, Object.keys(said).length); assert.ok(homes.length >= 17); for (const { name } of homes) { assert.ok(file.sales.some(q => q[0] === name), name); assert.ok(!LAND.includes(name), `${name} is land`); assert.ok(/^(aerial 202[5-9]|outline|listing)/.test(said[name].source) && said[name].note.length > 10, `${name}: say where it's from`); }
});
test("each stands on its own block, and clear of what the town has there, but for the sheds it takes the place of", () => {
  const gone = JSON.parse(app.match(/for \(const \[lat, lon\] of (\[.*?\])\) clearLatLon\.push\(\{ lat, lon, r: 0\.16 \}\); \/\/ the homes for sale/)[1]).map(([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5]); assert.ok(gone.length > 10);
  const trees = new Int16Array(Uint8Array.from(Buffer.from(town.trees, "base64")).buffer), left = (x, z) => !gone.some(q => Math.hypot(q[0] - x, q[1] - z) < .15);
  for (const { name, L } of homes) for (const p of L) { const o = outline(p), R = [0, 1, 2, 3].map(i => [o[i * 2], o[i * 2 + 1]]), at = place(p); for (const [x, z] of R) { const c = [x + (p.x - x) * .03, z + (p.z - z) * .03]; assert.ok(inside(blocks[name].block, ...c), `${name} is over its boundary`); }
    for (let i = 0; i < H.length; i += 10) { const x = H[i] / 4, z = H[i + 1] / 4; if (Math.hypot(x - p.x, z - p.z) > 40 || !left(x, z)) continue; const q = outline(plan(i / 10, [...H.slice(i, i + 10)])); for (let t = 0; t <= 1; t += .1) for (let k = 0; k < 4; k++) { const a = k * 2, b = (a + 2) % 8, X = q[a] + (q[b] - q[a]) * t, Z = q[a + 1] + (q[b + 1] - q[a + 1]) * t; assert.ok(!inside(R, X, Z), `${name} runs into house ${i / 10}`); } }
    for (let i = 0; i < trees.length; i += 3) { const x = trees[i] / 4, z = trees[i + 1] / 4; if (Math.abs(x - p.x) < 20 && Math.abs(z - p.z) < 20 && left(x, z)) assert.ok(!inside(R, x, z), `a tree in ${name}`); } assert.ok(at); }
});
test("one front door each, out in the open; no window, gutter or pipe inside another part of the house", () => {
  for (const { name, L } of homes) { assert.equal(L.filter(p => p.door).length, 1, name); for (const p of L) { if (p.door) assert.ok(!p.covered(p.door.a, p.hd + .6, .1), `${name}: its door is walled up`);
    const G = garage(p, front(p)); if (G) { assert.ok(!p.covered(G.a + .2, p.hd + .4) && !p.covered(G.b - .2, p.hd + .4) && G.a > -p.hw && G.b < p.hw && G.b - G.a <= 5.2, `${name}: its garage`); if (p.door) assert.ok(p.door.a > G.b + .5 || p.door.a < G.a - .5, `${name}: a garage over the door`); for (const w of p.wins) if (w.side === "front" && w.y0 < 2) assert.ok(w.a - w.h > G.b || w.a + w.h < G.a); }
    for (const e of roofOf(p).eaves) for (const [a, b] of clear(p, e)) assert.ok(b > a && a >= -e.half - 1e-9 && b <= e.half + 1e-9); } }
});
test("they're drawn the right way out, and lightly", () => {
  let all = 0; for (const { L, h } of homes) { for (const p of L) { p.floor = 10; const g = (x, z) => 9.95 + x * 0, s = shell(p, g), d = dress(p, front(p), 0, g), into = { brick: [], boards: [], tiles: [], iron: [] }; skin(p, into); all += s.P.length / 9; assert.equal(s.P.length, s.C.length); assert.ok(s.P.every(Number.isFinite) && d.positions.every(Number.isFinite)); assert.ok(d.positions.length / 9 < 3200);
      const R = Math.hypot(p.hw, p.hd) + 4; for (let i = 0; i < s.P.length; i += 3) assert.ok(Math.hypot(s.P[i] - p.x, s.P[i + 2] - p.z) < R); }
    const f = paving(h[3], () => 0); all += f.P.length / 9; for (let i = 0; i < f.P.length; i += 9) { const [a, b, c] = [0, 3, 6].map(o => f.P.slice(i + o, i + o + 3)); assert.ok((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > -1e-6, "paving faces down"); } }
  assert.ok(all < 9000, all + " triangles always there");
});
test("their drives reach the street, and are kept when the other driveways are worked out again", () => {
  assert.ok(drives.length >= 9); for (const [colour, high, A, B] of drives) { assert.equal(colour.length, 3); assert.ok(high >= 3 && A.length === 14 && B.length === 14); const L = Math.hypot(A[6] - B[6], A[7] - B[7]) / 100; assert.ok(L > .3 && L < 32, L + " m"); }
  assert.match(text("tools/ground/inverloch/straight_drives.py"), /'sale': was\['sale'\]/); assert.match(text("town3d/inverloch-driveways.mjs"), /plan\.sale \|\| \[\]/);
});
