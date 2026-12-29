// Inverloch's road paint (tools/inverloch/road-lines.mjs) and the one-way lanes it leans on (tools/town/inverloch_divided.py).
// Model metres: x east, z south. We drive on the left, so a driver heading (dx, dz) has (dz, -dx) on the left.
const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const { roads, names } = JSON.parse(readFileSync(join(__dirname, '../town3d/town.json'), 'utf8'));
let plan, tool;
before(async () => { tool = await import('../tools/inverloch/road-lines.mjs'); plan = tool.plan(roads, names); });

const streets = roads.filter(r => r[0] <= 3).map(r => ({ name: names[r[4]] || '', flags: r[2], surf: r[1], w: r[3] / 10, p: r[5].map(v => v / 10) }));
const toSegment = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
const toStreet = (x, z, s) => { let d = Infinity; for (let k = 0; k + 3 < s.p.length; k += 2) d = Math.min(d, toSegment(x, z, s.p[k], s.p[k + 1], s.p[k + 2], s.p[k + 3])); return d; };
const lane = (name, x, z, u, v) => streets.find(s => s.name === name && Math.hypot(s.p[0] - x, s.p[1] - z) < .06 && Math.hypot(s.p.at(-2) - u, s.p.at(-1) - v) < .06);
const spots = kind => plan.spots.filter(s => s[3] === kind);
// the big roundabout's edge lines (tools/inverloch/approaches.py), its segments strung together end to end, and the road north
const approach = JSON.parse(readFileSync(join(__dirname, 'inverloch/approach-edges.json'), 'utf8')).reduce((all, [x0, z0, x1, z1]) => { const l = all.at(-1); if (l && Math.hypot(l.at(-1)[0] - x0, l.at(-1)[1] - z0) < .05) l.push([x1, z1]); else all.push([[x0, z0], [x1, z1]]); return all; }, []);
const ring = readFileSync(join(__dirname, '../town3d/inverloch-bayview-ring.mjs'), 'utf8');
const kongwak = streets.filter(s => s.name === 'Inverloch-Kongwak Road');
const near = (list, x, z, d) => list.filter(s => Math.hypot(s[0] - x, s[1] - z) < d);

test('every stroke is a finite, short mark on a sealed street', () => {
  assert.ok(plan.bars.length > 500 && plan.lines.length > 900, 'there is paint to lay');
  const sealed = streets.filter(s => s.surf === 0);
  for (const [x0, z0, x1, z1, w] of [...plan.bars, ...plan.lines, ...plan.edges, ...plan.dashes]) {
    assert.ok([x0, z0, x1, z1, w].every(Number.isFinite));
    const L = Math.hypot(x1 - x0, z1 - z0);
    assert.ok(L > .05 && L < 15 && w >= .15 && w <= .45, `a stroke ${L.toFixed(2)} m long, ${w} m wide`);
    for (const [x, z] of [[x0, z0], [x1, z1]])
      assert.ok(sealed.some(s => toStreet(x, z, s) <= s.w / 2 + .05), `paint off the road at ${x.toFixed(1)}, ${z.toFixed(1)}`);
  }
});

test('every way into the six roundabouts has a holding line', () => {
  // (Williams Street and Bayview Avenue's four run from their islands to the kerb, off the aerial: town3d/inverloch-bayview-ring.mjs. And Ullathornes Road's three, off Rod's photos, are in town3d/inverloch-ullathornes.mjs)
  const rings = [[-8, -608, 0, 'Williams Street and Bayview Avenue'], [-724, -1109, 4, 'Powlett Street'],
    [1199, -833, 3, 'Meanderri Drive and Bursaria Grove'], [1119, -583, 3, 'Meanderri Drive and Lindsey Close']];
  for (const [x, z, ways, name] of rings) assert.equal(near(spots('ring'), x, z, 40).length, ways, name);
  assert.equal(spots('ring').length, 10);
  // (the sixth, by the farm on the Bass Highway, has its own from invRoundabout259 in the app, one to each way in)
  const app = readFileSync(join(__dirname, '../app.html'), 'utf8'), own = app.slice(app.indexOf('function invRoundabout259('), app.indexOf('function townRoundabouts(')); assert.ok(own.includes('// Give Way: short dashes across the lane coming in'));
  // Williams Street and Bayview Avenue: none of the painter's own, as each way in has the ring's, from the corner of its island's outline to the kerb (tools/test-inverloch-bayview-ring.mjs has the rest)
  assert.equal(plan.lines.filter(([a, b, c, d, w]) => w === .3 && Math.hypot((a + c) / 2 + 7.9, (b + d) / 2 + 607.9) < 20).length, 0, 'drawn twice');
  assert.equal((/export const BARS = \[(.*)\];/.exec(ring)[1].match(/, \d\]/g) || []).length, 4);
});

test('side streets give way to the main roads, on the left of the street', () => {
  assert.ok(spots('give way').length > 80);
  const [alma] = near(spots('signed'), -274.3, -356.9, 1.5);  // Alma Street comes north into A'Beckett Street
  assert.ok(alma && alma[2] === 'Alma Street');
  const bars = plan.bars.filter(b => Math.hypot(b[0] - alma[0], b[1] - alma[1]) < 6);
  assert.ok(bars.length >= 3);
  for (const [x0, , x1] of bars) assert.ok(x0 < alma[0] && x1 < alma[0] && x0 > alma[0] - 6, 'west of the middle: the left, heading north');
  assert.equal(near(spots('signed'), -139.5, -223.5, 1.5)[0]?.[2], 'Scarborough Street');
  assert.equal(near(spots('signed'), -37.7, -354, 1.5)[0]?.[2], 'Hopetoun Street');
  // Reilly Street's stop at Bayview Avenue is by hand since 27 December 2026, with the lines round its island (town3d/inverloch-reilly-verge.mjs): one wide line across the lane coming out, west of the island
  assert.equal(spots('stop').length, 0); assert.equal(near(spots('by hand'), -131, -612, 1.5)[0]?.[2], 'Reilly Street');
  const stop = plan.lines.filter(l => l[4] === .3 && Math.hypot((l[0] + l[2]) / 2 + 139, (l[1] + l[3]) / 2 + 624) < 8); assert.ok(stop.length && stop.every(l => l[0] < -131 && l[2] < -131), 'left of the island, heading north');
});

test('the Esplanade Hotel junction and the clock keep the paint they have', () => {
  assert.equal(near(plan.spots, -57, -322, 34).length, 0);
  assert.equal(near(plan.spots, -164.6, -354.8, 9).length, 0);
  for (const [x0, z0, x1, z1] of [...plan.bars, ...plan.lines]) assert.ok(Math.hypot((x0 + x1) / 2 + 57, (z0 + z1) / 2 + 322) > 24, 'nothing new painted in the hotel junction');
});

test('forks round an island that is not raised get a painted median', () => {
  // (Sandy Mount Avenue's other one, south of Powlett Street, has its real island since 27 December 2026: town3d/inverloch-reserve-way-in.mjs)
  assert.deepEqual(spots('median').map(s => s[2]).sort(), ['Ramsey Boulevard', 'Sandy Mount Avenue']); assert.ok(spots('median').every(s => s[2] !== 'Sandy Mount Avenue' || s[1] < -675));
  for (const s of spots('median')) assert.ok(s[4] > 3.7, 'the lanes part far enough for two lines');
  const hatches = plan.lines.filter(l => l[4] === .42);
  assert.ok(hatches.length >= 4 && hatches.every(([x, z]) => Math.hypot(x + 393, z + 668) < 60), 'hatching on Sandy Mount Avenue only');
});

test('the lanes each side of an island are one-way and keep left', () => {
  const pairs = [  // [street, the lane's first and last points, its other half's first and last points]
    ['Williams Street', [-13.9, -570.4, -16.6, -601.2], [-1.5, -598.9, -13.9, -570.4]],
    ['Williams Street', [1.9, -650.6, 0.5, -615.2], [-13.2, -617.6, 1.9, -650.6]],
    ['Bayview Avenue', [-57.9, -617.7, -14.5, -616.7], [-17.8, -603.1, -57.9, -617.7]],
    ['Bayview Avenue', [31.9, -606, 0.6, -600.8], [1.3, -614.1, 31.9, -606]],
    ['Inverloch-Venus Bay Road', [365.7, -1317.2, 269.6, -1321.8], [271.8, -1335.3, 365.7, -1317.2]],
    ['Sandy Mount Avenue', [-399.3, -614.3, -394.4, -672.6], [-388.7, -667.2, -399.3, -614.3]],
    ['Sandy Mount Avenue', [-394.4, -672.6, -385.3, -722.7], [-385.3, -722.7, -388.7, -667.2]],
    ['Ramsey Boulevard', [-354.3, 136.9, -345.8, 115.5], [-340.5, 115.5, -354.3, 136.9]],
  ];
  for (const [name, a, b] of pairs) {
    const A = lane(name, ...a), B = lane(name, ...b);
    assert.ok(A && B, `${name}'s two lanes at ${a[0]}, ${a[1]}`);
    assert.ok(A.flags & 4 && B.flags & 4, `${name} is one-way each side of its island`);
    // halfway along the wider-apart half of lane A, lane B is on the right
    const n = A.p.length / 2, i = Math.min(n - 2, Math.floor(n / 2)), x = (A.p[i * 2] + A.p[i * 2 + 2]) / 2, z = (A.p[i * 2 + 1] + A.p[i * 2 + 3]) / 2, dx = A.p[i * 2 + 2] - A.p[i * 2], dz = A.p[i * 2 + 3] - A.p[i * 2 + 1];
    let best = null; for (let k = 0; k < B.p.length; k += 2) { const d = Math.hypot(B.p[k] - x, B.p[k + 1] - z); if (!best || d < best.d) best = { d, x: B.p[k], z: B.p[k + 1] }; }
    assert.ok((best.x - x) * -dz + (best.z - z) * dx > 0, `${name}: the oncoming lane is on the right`);
  }
  const slip = lane('Sandy Mount Avenue', -408.8, -689.8, -392, -694.7);
  assert.ok(slip && slip.flags & 4, 'the slip lane from Powlett Street');
});

test('the two-way highway has an edge line each side, broken where a street comes in', () => {
  const highway = streets.filter(s => s.surf === 0 && !(s.flags & 6) && roads.some(r => r[0] === 0 && Math.abs(r[5][0] / 10 - s.p[0]) < .01 && Math.abs(r[5][1] / 10 - s.p[1]) < .01 && r[5].length === s.p.length));
  // (the big roundabout's approaches and the Kongwak road have their own rule: the next test)
  const own = ([x0, z0, x1, z1]) => approach.some(l => l.some(([x, z], i) => i && toSegment((x0 + x1) / 2, (z0 + z1) / 2, ...l[i - 1], x, z) < .1)) || Math.min(...kongwak.map(s => toStreet((x0 + x1) / 2, (z0 + z1) / 2, s))) < 5;
  const edges = plan.edges.filter(e => !own(e));
  const total = edges.reduce((a, [x0, z0, x1, z1]) => a + Math.hypot(x1 - x0, z1 - z0), 0);
  assert.ok(total > 11500 && total < 12800, `${Math.round(total)} m of edge line`);
  // each stroke runs 4 m off the middle of a two-way highway (9.5 m wide)
  for (const [x0, z0, x1, z1] of edges) for (const [x, z] of [[x0, z0], [x1, z1]]) {
    const d = Math.min(...highway.map(s => toStreet(x, z, s)));
    assert.ok(d > 3.9 && d < 4.2, `an edge line ${d.toFixed(2)} m off the middle at ${x.toFixed(0)}, ${z.toFixed(0)}`);
  }
  // none where invBassHighway paints its own, apart from the 3 m that joins them up
  const mid = edges.map(([x0, z0, x1, z1]) => [(x0 + x1) / 2, (z0 + z1) / 2]);
  for (const [ax, az, bx, bz] of [[-1767.4, -1356.8, -1300.5, -1106.4], [-330.6, -1193.6, -533.9, -1149.9]]) {
    const len = Math.hypot(bx - ax, bz - az);
    assert.equal(mid.filter(([x, z]) => toSegment(x, z, ax, az, bx, bz) < 6 && ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / len > 5).length, 0);
  }
  // Katrina Street comes in from the south at -22.8, -1264.8: no line across its mouth, the line unbroken on the north side
  const by = mid.filter(([x, z]) => Math.hypot(x + 22.8, z + 1264.8) < 16);
  assert.ok(by.length >= 2);
  assert.equal(mid.filter(([x, z]) => Math.hypot(x + 22.8, z + 1264.8) < 4.5).length, 0, 'clear of the mouth');
  assert.ok(by.some(([, z]) => z < -1270), 'the far side carries on');
  // every length of two-way highway has some
  assert.deepEqual(spots('edge').map(s => s[2]).filter(n => /Highway|Wonthaggi/.test(n)).sort(), ['Bass Highway', 'Bass Highway', 'Bass Highway', 'Bass Highway', 'Bass Highway', 'Wonthaggi Road']);
});

test("the big roundabout's edge lines are unbroken, and none stands on an island", async () => {
  const { TOPS, RIMS } = await import('../town3d/inverloch-approach.mjs');
  assert.equal(approach.length, 6);  // the outside of each road in and out: two a side on the highway, one each side to the north
  for (const l of approach) assert.ok(l.reduce((n, p, i) => i ? n + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0, 0) > 100, 'each runs on, in one piece');
  assert.equal(RIMS.length, 4); assert.ok(TOPS.length > 1000);  // four grass islands
  const inside = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  const rims = RIMS.map(r => Array.from({ length: r.length / 2 }, (_, i) => [r[i * 2] / 100, r[i * 2 + 1] / 100]));
  for (const l of approach) for (const [x, z] of l) for (const r of rims) assert.ok(!inside(x, z, r), `an edge line on an island at ${x}, ${z}`);
});

test('round the big roundabout it is road or grass island everywhere between the outside lines, with no hole', async () => {
  const { FILL, TOPS } = await import('../town3d/inverloch-approach.mjs'), hub = [-723.3, -1108.5], sealed = streets.filter(s => s.surf === 0);
  const on = (P, x, z) => { for (let i = 0; i < P.length; i += 6) { const c = [0, 2, 4].map(a => { const j = i + a, k = i + (a + 2) % 6; return (P[k] - P[j]) * (z - P[j + 1]) - (P[k + 1] - P[j + 1]) * (x - P[j]); }); if (c.every(v => v >= -1e-6) || c.every(v => v <= 1e-6)) return true; } return false; };
  for (const [x, z] of [[-726, -1139], [-721.5, -1140], [-704, -1081], [-751, -1098], [-694, -1119], [-760, -1100], [-690, -1121], [-728, -1160], [-692, -1070], [-655, -1012], [-725, -1240]]) {
    const road = sealed.some(s => toStreet(x, z, s) < s.w / 2) || Math.abs(Math.hypot(x - hub[0], z - hub[1]) - 26) < 5;
    assert.ok(road || on(FILL, x * 100, z * 100) || on(TOPS, x * 100, z * 100), `a hole at ${x}, ${z}`);
  }
});

test('the file the town reads is what the planner works out now, stroke for stroke', async () => {
  assert.equal(readFileSync(join(__dirname, '../town3d/inverloch-lines.mjs'), 'utf8'), tool.file(plan), 'run node tools/inverloch/road-lines.mjs');
  const { roadLines } = await import('../town3d/inverloch-streets.mjs'), pos = roadLines(), all = [...plan.bars, ...plan.lines, ...plan.edges, ...plan.dashes];
  assert.equal(pos.length, all.length * 18);
  const mid = []; for (let i = 0; i < pos.length; i += 18) mid.push([(pos[i] + pos[i + 6]) / 2, (pos[i + 2] + pos[i + 8]) / 2]);  // (two opposite corners)
  const cells = new Set(mid.map(([x, z]) => `${Math.round(x * 5)},${Math.round(z * 5)}`));
  for (const [x0, z0, x1, z1] of all) { const x = (x0 + x1) / 2 * 5, z = (z0 + z1) / 2 * 5; assert.ok([-1, 0, 1].some(i => [-1, 0, 1].some(j => cells.has(`${Math.round(x) + i},${Math.round(z) + j}`))), `a stroke at ${x0}, ${z0}`); }
});

test('at a crossroads of back streets the one that runs further has the way', () => {
  assert.ok(spots('crossroads').length >= 48);
  // as in the photo from the air: Nautilus Road gives way both sides of Bayview Avenue, with unbroken centre line up to it
  const here = near(spots('crossroads'), 639, -527.5, 6); assert.deepEqual(here.map(s => s[2]), ['Nautilus Road', 'Nautilus Road']);
  assert.ok(here.some(s => s[1] < -529) && here.some(s => s[1] > -526), 'one each side');
  for (const s of here) { const up = plan.lines.filter(l => l[4] === .16 && Math.hypot(l[0] - s[0], l[1] - s[1]) < 14); assert.ok(up.reduce((n, l) => n + Math.hypot(l[2] - l[0], l[3] - l[1]), 0) > 10, 'centre line up to it'); }
  // nothing painted across the middle of any of them
  for (const [x, z] of spots('crossroads')) for (const b of plan.bars) if (Math.hypot(b[0] - x, b[1] - z) < 4) assert.ok(streets.filter(t => t.surf === 0 && toStreet(b[0], b[1], t) < t.w / 2 - .3).length === 1, `clear of the street it meets at ${x}, ${z}`);
});

test('a give way line runs right across the mouth: heavy on the way in, light on the way out', () => {
  const [pymble] = near(spots('give way'), 525.4, -354, 4); assert.equal(pymble?.[2], 'Pymble Avenue');  // where it meets The Esplanade, south at the bottom of the photo
  const by = list => list.filter(b => Math.hypot((b[0] + b[2]) / 2 - pymble[0], (b[1] + b[3]) / 2 - pymble[1]) < 4 && Math.hypot(b[2] - b[0], b[3] - b[1]) < .7), heavy = by(plan.bars), light = by(plan.lines).filter(l => l[4] === .15);
  assert.ok(heavy.length >= 2 && light.length >= 2);
  for (const b of heavy) assert.ok(b[0] > pymble[0], 'east of the middle: the left, heading south'); for (const b of light) assert.ok(b[0] < pymble[0]);
});

test('courts are left alone, and no street has two lines at one end', () => {
  for (const s of spots('back street')) assert.ok(!/ (Court|Close|Place|Mews|Lane)$/.test(s[2]), s[2]);
  const all = plan.spots.filter(s => ['give way', 'signed', 'stop', 'ring', 'back street', 'crossroads'].includes(s[3]));
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) if (all[i][2] === all[j][2]) assert.ok(Math.hypot(all[i][0] - all[j][0], all[i][1] - all[j][1]) > 3.5, `${all[i][2]} at ${all[i][0]}, ${all[i][1]}`);
});

test('the dashes the model leaves out are on the middle of a street that carries on', () => {
  assert.ok(plan.dashes.length > 140);
  for (const [x0, z0, x1, z1] of plan.dashes) { assert.ok(Math.abs(Math.hypot(x1 - x0, z1 - z0) - (x0 === -99.66 ? 2.54 : 3)) < .2);  /* (the rest of the one the town centre's edge cuts) */ assert.ok(streets.some(s => s.surf === 0 && !(s.flags & 6) && s.w >= 6 && toStreet((x0 + x1) / 2, (z0 + z1) / 2, s) < .6), `at ${x0}, ${z0}`);
    // not in a give way line, nor on top of one another
    assert.ok(!plan.bars.some(b => toSegment((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, x0, z0, x1, z1) < .5), `through a line at ${x0}, ${z0}`); }
  for (let i = 0; i < plan.dashes.length; i++) for (let j = i + 1; j < plan.dashes.length; j++) assert.ok(Math.hypot(plan.dashes[i][0] - plan.dashes[j][0], plan.dashes[i][1] - plan.dashes[j][1]) > 3);
});

test('the lanes into a roundabout open out to the width of the street they come from, not past it', () => {
  const ring = q => q[2] & 2, end = (q, e) => e ? [q[5].at(-2), q[5].at(-1)] : [q[5][0], q[5][1]], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) / 10;
  const rings = roads.filter(ring); let n = 0;
  for (const r of roads) { if (!(r[2] & 4) || ring(r) || r[0] > 3) continue;
    for (const e of [0, 1]) { if (!rings.some(g => { for (let k = 0; k < g[5].length; k += 2) if (d(end(r, e), [g[5][k], g[5][k + 1]]) < .6) return true; return false; })) continue;
      const on = roads.find(o => o !== r && o[4] === r[4] && !(o[2] & 6) && o[0] <= 3 && [0, 1].some(k => d(end(o, k), end(r, 1 - e)) < 1.5)); if (!on) continue; n++;
      assert.ok(r[3] <= on[3] + 1, `${names[r[4]]}: a lane ${r[3] / 10} m wide where it meets ${on[3] / 10} m of street`); } }
  assert.ok(n >= 8, `${n} lanes`);  // (Bayview Avenue's two on the east side were 10.7 m into 6.5: a bulge in the road. Ash, 23 December 2026)
});

test('a centre line runs up to where it opens out round each island at the Bayview Avenue roundabout', () => {
  const to = spots('to an island').filter(([x, z]) => Math.hypot(x + 7.9, z + 607.9) < 80); assert.equal(to.length, 4);
  // (which is where the ring's own lines start: LEADS, in town3d/inverloch-bayview-ring.mjs)
  const from = [.../export const LEADS = (.*);/.exec(ring)[1].matchAll(/\[\[(-?[\d.]+), (-?[\d.]+)\], \[/g)].map(m => [+m[1], +m[2]]); assert.equal(from.length, 4);
  for (const [x, z] of to) assert.ok(from.some(p => Math.hypot(p[0] - x, p[1] - z) < 1), `one stops at ${x.toFixed(1)}, ${z.toFixed(1)}, where nothing of the ring's starts`);
});

test("no unbroken line runs into a dash, and the farm's roundabout is left to paint its own", () => {
  const mid = l => [(l[0] + l[2]) / 2, (l[1] + l[3]) / 2]; const lines = plan.lines.filter(l => l[4] === .16);
  for (const d of plan.dashes) { const [x, z] = mid(d); for (const l of lines) { const L = Math.hypot(l[2] - l[0], l[3] - l[1]) || 1, t = Math.max(0, Math.min(1, ((x - l[0]) * (l[2] - l[0]) + (z - l[1]) * (l[3] - l[1])) / L / L)); assert.ok(Math.hypot(l[0] + (l[2] - l[0]) * t - x, l[1] + (l[3] - l[1]) * t - z) > .5, `a dash at ${x.toFixed(1)}, ${z.toFixed(1)}`); } }
  assert.equal(plan.bars.filter(b => Math.hypot(b[0] - 259, b[1] + 1330.5) < 22).length, 0);
  assert.ok(plan.skip.length > 80 && plan.skip.length < 130, `${plan.skip.length} of the model's dashes left out`);
});

// Rod's photos of 26 and 27 December 2026, and the state's aerial
test("The Esplanade's line down the middle is unbroken round the bend by The Ripple, and there's none past the Angling Club", () => {
  const off = (l, x, z) => { const L = Math.hypot(l[2] - l[0], l[3] - l[1]) || 1, t = Math.max(0, Math.min(1, ((x - l[0]) * (l[2] - l[0]) + (z - l[1]) * (l[3] - l[1])) / L / L)); return Math.hypot(l[0] + (l[2] - l[0]) * t - x, l[1] + (l[3] - l[1]) * t - z); };
  const row = (x, z) => roads.find(q => names[q[4]] === "The Esplanade" && Array.from({ length: q[5].length / 2 - 1 }, (_, k) => q[5].slice(k * 2, k * 2 + 4).map(v => v / 10)).some(l => off(l, x, z) < .5))[5].map(v => v / 10), bend = row(114.3, -199.1), beach = row(1200, -294);
  const down = (p, x0, x1, step) => { const out = []; for (let k = 0; k + 3 < p.length; k += 2) { const [ax, az, bx, bz] = p.slice(k, k + 4), n = Math.ceil(Math.hypot(bx - ax, bz - az) / step); for (let i = 0; i < n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (x > x0 && x < x1) out.push([x, z]); } } return out; };
  const on = down(bend, 63, 160, .5), none = down(beach, 975, 1776, 2); assert.ok(on.length > 190 && none.length > 380); for (const [x, z] of on) assert.ok(plan.lines.some(l => off(l, x, z) < .12), `a gap at ${x.toFixed(1)}, ${z.toFixed(1)}`);
  for (const [x, z] of none) assert.ok(![...plan.lines, ...plan.dashes].some(l => off(l, x, z) < .3), `paint down the middle at ${x.toFixed(1)}, ${z.toFixed(1)}`); assert.ok(plan.skip.filter(([x, z]) => x > 973 && z > -302 && x < 1777 && z < -240).length > 55, "the model's own are left out"); });
test("Bayview Avenue has a bike lane's line in from each kerb between Reilly Street and the BP, and dashes over its drive", () => { const c = x => -627.1 + (x + 130.6) * 9.4 / 72.7;
  for (const side of [-1, 1]) for (let x = -118; x < -64; x += 2) assert.ok(plan.lines.some(l => { const t = (x - Math.min(l[0], l[2])) / Math.abs(l[2] - l[0]); if (!(t >= 0 && t <= 1) || l[4] !== .16) return false; const a = l[0] < l[2] ? l : [l[2], l[3], l[0], l[1]], z = a[1] + (a[3] - a[1]) * t; return Math.abs(z - (c(x) + side * 4.25 * 1.0083)) < .06; }), `${side < 0 ? "north" : "south"} at ${x}`);
  assert.equal(plan.lines.filter(l => l[0] >= -58.1 && l[2] < -45 && l[1] > -614 && l[1] < -613).length, 4); });
