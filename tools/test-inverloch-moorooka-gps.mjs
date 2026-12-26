// Moorooka's own list for Go to and the GPS (town3d/moorooka-gps.mjs), and the app's search over it. Run: node --test tools/test-inverloch-moorooka-gps.mjs
// (named so the pull request check, which runs tools/test-inverloch-*, picks it up)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), app = read("app.html"), M = await import("../town3d/moorooka-gps.mjs"), I = await import("../town3d/inverloch-gps.mjs"), { GROUPS, PLACES, POPULAR, WORDS, fit, find } = M;
const town = JSON.parse(read("town3d/moorooka/town.json")), names = (q, x = -200, z = -400) => find(q, PLACES, x, z).map(p => p.text);

// the app's own search, taken out of app.html and run here with the town's shops: what comes up as you type, and what's listed before you do
const cut = (a, b, from = 0) => { const i = app.indexOf(a, from), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const FRONTS = new Function(cut("  const MOO_FRONTS = [", "\n  ];") + "\n  ];\nreturn MOO_FRONTS;")(), FOOD = new Function(cut("  const MOO_FOOD = ", ";\n") + ";\nreturn MOO_FOOD;")(), [ox, oz] = [town.meta.origin[0], town.meta.origin[1]], [mx, mz] = town.meta.metresPerDegree;
const spots = ["Moorvale shops", "Moorooka Square", "Moorooka Station", "Moorooka Post Shop", "Uniting Church", "Peter Scott Skate Park", "Clapham Rail Yard", "Rocky Water Holes Creek"].map((name, i) => ({ name, walk: { x: -200 + i * 40, z: -400, yaw: 0 } }));
const box = (place, more, fronts = FRONTS, at = [-200, -400]) => new Function("cfg", "T", "G", "m", "MOO_FRONTS", "MOO_FOOD", "MOO_LOCALS", "TOWN_RIDES", "INV_TOWN", "townLL", "TOWN_SES_STAND", "INV_GLADE_AT", "TOWN_QANTY_HOME", "isAsh", "here", "net",
  cut("    let mooP = null; const mooPlaces", '    const QLD = cfg.place !== "inv";') + "\nreturn { local, suggestions, mooPlaces };")({ place }, { gpsMore: more, shops: null }, { places: spots, extras: () => [] }, { fromLatLon: (la, lo) => [(lo - ox) * mx, -(la - oz) * mz] }, fronts, FOOD, [], {}, {}, (x, z) => [0, 0], [0, 0], [0, 0], { x: 0, z: 0 }, () => false, () => at, null);
const texts = L => L.map(p => p.text);

test("every place has a name of its own, a line under it, a group, and is on the map", () => { const own = PLACES.filter(p => !p.text.startsWith("Bus stop"));
  assert.ok(own.length > 80, `${own.length}`); assert.equal(new Set(own.map(p => p.text.toLowerCase())).size, own.length, "a name twice"); assert.equal(new Set(PLACES.map(p => p.text + p.sub)).size, PLACES.length, "two bus stops that read the same");
  for (const p of PLACES) { assert.ok(GROUPS.includes(p.group) || (p.group === "" && POPULAR.includes(p.text)), p.text); assert.ok(p.sub || p.group === "", p.text); assert.ok(!/\u2014/.test(p.text + p.sub), p.text);
    for (const [x, z] of [[p.x, p.z], p.look]) assert.ok(Math.abs(x) < 1619 && Math.abs(z) < 1619, `${p.text}: off the map`); assert.ok(p.look.length === 3 && p.look.every(Number.isFinite), p.text); }
  for (const g of GROUPS) assert.ok(PLACES.filter(p => p.group === g && !p.quiet).length >= 3, `${g} is nearly empty before you type`); });

test("a park, a toilet and a bus stop are there when you type them, nearest first", () => {
  assert.ok(names("playground").length >= 10); assert.ok(names("toilets").slice(0, 2).every(t => /^Toilets/.test(t))); assert.equal(names("toilet", -340, -950)[0], "Toilets at Stimpson Park"); assert.equal(names("toilet", -190, -300)[0], "Toilets at Luxworth Place");
  assert.ok(names("bus stop").length > 130); assert.match(names("bus", -140, -270)[0], /^Bus stop 32, Beaudesert Road/); assert.ok(names("moorvale bus").length >= 2); assert.ok(names("tap").length >= 10); assert.ok(names("bike rack").length >= 5);
  for (const [q, n] of [["peggs park", "Pegg's Park"], ["skate park", "Peter Scott Skate Park"], ["police", "Moorooka Police Station"], ["post office", "Moorooka Post Office"], ["chemist", "TerryWhite Chemmart"], ["tennis", "The tennis courts"], ["dog park", "Victory Park"], ["evans road park", "Victory Park"], ["mosque", "Moorooka Mosque"],
    ["kindy", "C&K Moorooka Kindergarten"], ["main street", "Moorvale shops"], ["pool", "Yeronga Park pool"], ["bowls", "The Clubhouse Moorooka"], ["st brendans", "St Brendan's School"], ["toohey", "Toohey Forest"], ["train", "Moorooka Station"]]) assert.ok(names(q).slice(0, 2).includes(n), `${q}: ${names(q).slice(0, 4)}`); });

test("bus stops, taps and bike racks only come up when they're asked for, and the small ones come after the rest", () => { for (const q of ["beaudesert road", "keats street", "moorvale", "peggs"]) assert.ok(!names(q).some(t => /^(Bus stop|Drinking tap|Bike rack)/.test(t)), `${q}: ${names(q).slice(0, 5)}`);
  const w = names("stimpson"); assert.ok(w.indexOf("Stimpson Park") < w.indexOf("Toilets at Stimpson Park")); assert.equal(fit("homewares", PLACES[0]), -1); assert.deepEqual(find("", PLACES), []); assert.deepEqual(names("zzz"), []); });

test("the app's search has the shops in it too, once each, whatever accents and apostrophes you leave out", () => { const F = [...FRONTS, { addr: "125 Beaudesert Road", a: [-203, -384], b: [-202, -380], n: [1, 0], shops: [{ n: "Botanicaf\u00e9", w: 4, what: "Caf\u00e9" }, { n: "BWS Moorooka Square", w: 4, what: "Bottle shop", inside: true }] }], S = box("moo", M, F);
  assert.ok(texts(S.local("botanicafe")).includes("Botanicaf\u00e9")); assert.ok(texts(S.local("dominos")).includes("Domino's")); assert.ok(texts(S.local("DOMINO'S")).includes("Domino's")); assert.ok(texts(S.local("cafe")).length > 3); assert.deepEqual(S.local("'"), []);
  for (const n of ["BWS", "BP", "KIA", "MG"]) assert.ok(S.mooPlaces().some(p => p.name === n), n); assert.ok(S.mooPlaces().some(p => p.name === "Nissan")); assert.equal(texts(S.local("bws"))[0], "BWS Moorooka Square"); assert.equal(texts(S.local("wool"))[0], "Woolworths");
  for (const [q, n] of [["post", "Post Office"], ["uniting", "Uniting Church"], ["presby", "Moorooka Presbyterian"], ["islamic", "Moorooka Islamic Society"], ["kindy", "C&k Moorooka"], ["skate", "nothing"]]) { const L = texts(S.local(q)); assert.ok(!L.includes(n), `${q}: ${L}`); assert.equal(new Set(L).size, L.length, q); }
  assert.equal(texts(S.local("skate")).filter(t => /skate/i.test(t)).length, 1); assert.ok(S.local("skate")[0].look, "the skate park's pin is on the skate park, not the model's spot on the road"); });

test("before you type: Woolworths and BWS first, then somewhere to eat, the shops, and a list of each kind", () => { const F = [...FRONTS, { addr: "125 Beaudesert Road", a: [-203, -384], b: [-202, -380], n: [1, 0], shops: [{ n: "BWS Moorooka Square", w: 4, what: "Bottle shop", inside: true }] }], L = box("moo", M, F).suggestions(), heads = L.filter(q => q.head).map(q => q.head);
  assert.deepEqual(heads.slice(0, 8), ["Popular places", "Places to eat", "Shops", ...GROUPS]); assert.deepEqual(texts(L).slice(1, 3), ["Woolworths", "BWS Moorooka Square"]); const shown = texts(L).filter(Boolean); assert.equal(new Set(shown.map(t => t.toLowerCase())).size, shown.length, "listed twice");
  assert.ok(!shown.some(t => /^(Bus stop|Toilets|Drinking tap|Bike rack)|Post Shop|Uniting Church/.test(t))); for (const n of POPULAR) assert.ok(shown.includes(n), n); for (const n of Object.keys(WORDS)) assert.ok(POPULAR.includes(n), n);
  const none = box("moo", null).suggestions().filter(q => q.head).map(q => q.head); assert.deepEqual(none.slice(0, 2), ["Places to eat", "Shops"], "and without the list, as it was"); });

test("Inverloch's search is as it was", () => { const S = box("inv", I); assert.equal(texts(S.local("netball"))[0], "The netball courts"); assert.equal(texts(S.local("skate park"))[0], "The skate park"); assert.equal(texts(S.local("war"))[0], "The war memorial"); assert.equal(S.suggestions()[0].head, "Popular places"); });

test("a key press is quick", () => { const S = box("moo", M), Q = "playground toilets bus stop beaudesert road peggs park".split(" ").flatMap(w => [...w].map((_, i) => w.slice(0, i + 1))); for (const q of Q) S.local(q); const t = performance.now(); for (let k = 0; k < 5; k++) for (const q of Q) S.local(q); const ms = (performance.now() - t) / Q.length / 5; assert.ok(ms < 8, `${ms.toFixed(2)} ms a key`); });

// Whose land a spot can be on: Council's parks, the schools' and the station's grounds, and the car parks and drives anyone uses. Everything else on Council's map of lots is somebody's yard
const OPEN = new Set(["1 Delville Ave", "10A Allawah St", "15 Tennessee Ave", "160 Vendale Ave", "24 Tonks St", "25 Nettleton Cres", "50 Vendale Ave", "110 Vendale Ave", "118 Vendale Ave", "120 Vendale Ave", "125 Mayfield Rd", "311 Tarragindi Rd", "323 Evans Rd", "333 Tarragindi Rd", "334 Beaudesert Rd", "35 Delville Ave", "380A Beaudesert Rd", "48 Anson St", "524 Tarragindi Rd", "78 Park Rd", "904 Ipswich Rd", "909 Ipswich Rd",
  "282 Beaudesert Rd", "87 Goburra St", "1296A Ipswich Rd", "107 Muriel Ave", "125 Beaudesert Rd", "131 Beaudesert Rd"]), KERB = { "35 Evans Rd": "Bus stop 38, Beaudesert Road at Evans Road" };  // (that lot runs out to the kerb, with the footpath and the bus stop inside it)
test("every place to stand is on open ground: off the road, out of the buildings and out of people's yards", () => { const i16 = s => new Int16Array(new Uint8Array(Buffer.from(s, "base64")).buffer), B = i16(town.buildings), builds = [], bad = [];
  for (let i = 0; i < B.length; i += 7 + 2 * B[i]) builds.push(Array.from({ length: B[i] }, (_, k) => [B[i + 7 + 2 * k] / 10, B[i + 8 + 2 * k] / 10]));
  const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  const off = (P, x, z, shut) => { let d = 1e9; for (let i = shut ? 0 : 1, j = shut ? P.length - 1 : 0; i < P.length; j = i++) { const [ax, az] = P[j], dx = P[i][0] - ax, dz = P[i][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return d; };
  const lots = JSON.parse(read("town3d/moorooka/council/lots.json")).lots.map(l => [l[0], l[5].map(part => part.map(q => { let [x, z] = q; const P = [[x / 10, z / 10]]; for (let k = 2; k < q.length; k += 2) P.push([(x += q[k]) / 10, (z += q[k + 1]) / 10]); return P; }))]);
  const roads = town.roads.filter(r => r[0] <= 5 && !(r[2] & 1)).map(r => ({ half: r[3] / 20, name: town.names[r[4]] || "a lane", P: Array.from({ length: r[5].length / 2 }, (_, k) => [r[5][2 * k] / 10, r[5][2 * k + 1] / 10]) })); assert.ok(builds.length > 8000 && roads.length > 300 && lots.length > 8000, `${builds.length} ${roads.length} ${lots.length}`);
  const near = (P, x, z, r) => P.some(q => Math.abs(q[0] - x) < r && Math.abs(q[1] - z) < r);
  const links = JSON.parse(read("tools/moorooka/links.json")).places.filter(p => p.at).map(p => ({ text: `The link /${p.slug}/`, sub: p.name, look: p.at }));  // (and where the short links stand you. The ones still waiting stand where this list does)
  for (const { text, sub, look: [x, z] } of [...PLACES, ...links]) { const name = `${text}, ${sub}`;
    if (builds.some(P => near(P, x, z, 80) && (inside(P, x, z) || off(P, x, z, true) < .4))) bad.push(`${name}: in a building`);
    for (const r of roads) { const d = off(r.P, x, z) - r.half; if (d < .6) bad.push(`${name}: ${d.toFixed(1)} m from the traffic on ${r.name}`); }
    for (const [who, parts] of lots) if (!OPEN.has(who) && KERB[who] !== text && parts.some(([P, ...holes]) => inside(P, x, z) && !holes.some(h => inside(h, x, z)))) bad.push(`${name}: at ${who || "a lot with no address"}`); }
  assert.deepEqual(bad, []); });

test("the app loads it with the town, not later", () => { for (const w of ['"moorooka-gps.mjs?v=', "T.gpsMore = placesAsset;", "T.gpsMore?.find?.(q, own, hx, hz)"]) assert.ok(app.includes(w), w); assert.doesNotMatch(read("town3d/moorooka-gps.mjs"), /fetch\(|import\(|addEventListener|setInterval/); });

test("Sky view's own names for the mosque and St Brendan's are Go to's", () => { const model = read("town3d/moorooka/moorooka-model.js"); for (const n of ["Moorooka Mosque", "St Brendan's Church"]) { assert.ok(model.includes(`name:"${n}",kind:"landmark"`), n); assert.ok(PLACES.some(p => p.text === n), n); } for (const n of ["Uniting Church", "St Brendan's Primary School"]) assert.ok(!model.includes(`name:"${n}"`), n); });
