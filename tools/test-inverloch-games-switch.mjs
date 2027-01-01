// Settings > Games (Rod, 28 December 2026: "suggest a Games enable/disable in settings that hides some of the more gamey features"): off, and Escape Artist, the race, the T-rex with its hotrod and the golden rides
// are gone from the town and from every list that offers them; on, and they're back where they were. The page's own code, with a small stand-in town round it
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as inv from "../town3d/inverloch-prime-menu.mjs";
import * as moo from "../town3d/moorooka-prime-menu.mjs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8");
const cut = (from, to) => { const a = app.indexOf(from), b = app.indexOf(to, a); assert.ok(a > 0 && b > a, `the page still has: ${from}`); assert.equal(app.indexOf(from, a + 1), -1, `only once: ${from}`); return app.slice(a, b); };

// ---- the rides (townCar's C.games)
{
  const src = cut("    const shelf = []; C.inGame = ", "    C.planes = planes; C.owns = owns; C.gold = gold;");
  const rods = cut("    const NOTHING = { setMatrix", "\n"), made = [], gone = [], partsOf = () => { const P = { sent: 0, setMatrix() { P.sent++; }, remove: () => gone.push(P) }; made.push(P); return P; };
  const { rodOn, rodOff } = new Function("townHotrodParts", "m", "NONE", `${rods}\nreturn { rodOn, rodOff };`)(() => Object.assign([{ a: 1 }, { a: 2 }], { wheels: [1, 2, 3, 4] }), { addParts: L => { assert.ok(L.every(q => q.matrix.length === 16)); return partsOf(); } }, new Array(16).fill(0));
  const make = new Function("S", "rodOn", "rodOff", `let ride = null; let { owns, planes, veh, car, plane, mission, sky, rexRole, rexArmed, rexGhost, lobMine, epi, rex } = S, gamesOff = false, skyEnd = () => { S.out.push("rings"); sky = null; }; const C = S.C, showOwn = S.showOwn, showPlane = S.showPlane, leave = () => { S.left = veh; veh = null; }, rexOfferHide = () => S.out.push("card"), lobLeave = () => { S.out.push("lobby"); lobMine = null; }, rexEnd = () => { S.out.push("fight"); rex = null; rexRole = ""; rexArmed = 0; rexGhost = false; };
    ${src} C.off = () => gamesOff; C.now = q => { ({ mission, sky, rexRole, rexArmed, rexGhost, lobMine, epi, rex, veh, car, plane, ride } = { ride: null, ...{ mission: null, sky: null, rexRole: "", rexArmed: 0, rexGhost: false, lobMine: null, epi: null, rex: null, veh: null, car: null, plane: null }, ...q }); }; return C;`);
  const van = { n: "van" }, rod = { n: "hotrod", hotrod: true, parts: partsOf() }, gold = { n: "gold car", gold: true }, bike = { n: "bike", moto: "s" }, heli = { n: "heli", heli: true }, gPlane = { n: "gold plane", gold: true, locked: true }, gHeli = { n: "gold heli", gold: true, heli: true, takenBy: "them" };
  const owns = [gold, rod, van, bike], planes = [heli, gPlane, gHeli], drawn = [], S = { C: {}, out: [], owns, planes, showOwn: q => drawn.push(["car", q.n, !!q.shut]), showPlane: q => drawn.push(["plane", q.n, !!q.shut]) }, C = make(S, rodOn, rodOff);
  C.now({}); assert.equal(C.inGame(), false);
  for (const q of [{ mission: {} }, { sky: {} }, { epi: {} }]) { C.now(q); assert.equal(C.inGame(), true, `your own, with an end to get to: ${Object.keys(q)[0]}`); }
  // the T-rex: out of it, wherever it's up to (anyone's fight puts you in it where you stand). A card asking you in goes too
  for (const [q, out] of [[{ rexRole: "guest", rex: { live: true } }, ["card", "fight"]], [{ rexRole: "host", rex: { live: true } }, ["card", "fight"]], [{ rexArmed: 5 }, ["card", "fight"]], [{ lobMine: {} }, ["card", "lobby"]], [{}, ["card"]]]) { C.now(q); S.out = []; assert.equal(C.inGame(), false); C.games(false); assert.deepEqual(S.out, out); S.out = []; C.games(true); assert.deepEqual(S.out, []); }
  // (the plane rings, up and waiting for you to take off: they come down)
  C.now({ sky: { wait: 5 } }); S.out = []; assert.equal(C.inGame(), false); C.games(false); assert.deepEqual(S.out, ["rings", "card"]); C.games(true);
  drawn.length = 0;
  C.now({}); C.games(false); assert.equal(C.off(), true);
  // out of the lists everything goes by (what's near, what you can press, what's solid), the same lists, and drawn as put away
  assert.deepEqual([S.owns.map(q => q.n), S.planes.map(q => q.n)], [["van", "bike"], ["heli"]]);
  assert.deepEqual(drawn, [["car", "gold car", true], ["car", "hotrod", true], ["plane", "gold plane", true], ["plane", "gold heli", true]]);
  C.games(false); assert.equal(owns.length, 2, "twice does no more");
  drawn.length = 0; C.games(true); assert.equal(C.off(), false);
  assert.deepEqual([owns.map(q => q.n).sort(), planes.map(q => q.n).sort()], [["bike", "gold car", "hotrod", "van"], ["gold heli", "gold plane", "heli"]]);
  assert.ok(drawn.length === 4 && drawn.every(q => !q[2]) && [...owns, ...planes].every(q => !q.shut)); assert.equal(gPlane.locked, true, "still for whoever does the possum's mission");
  C.games(true); assert.equal(owns.length + planes.length, 7, "and none twice over");
  // in one of them as it goes: out you get
  S.left = ""; C.now({ veh: "car", car: { own: rod } }); C.games(false); assert.equal(S.left, "car"); C.games(true); S.left = ""; C.now({ veh: "car", car: { own: van } }); C.games(false); assert.equal(S.left, "", "not out of the van"); C.games(true);
  C.now({ veh: "ride", ride: { k: "hotrod", id: "ben" } }); C.games(false); assert.equal(S.left, "ride", "nor on somebody's turret"); C.games(true); S.left = ""; C.now({ veh: "ride", ride: { k: "car", id: "ben" } }); C.games(false); assert.equal(S.left, "", "still in their car"); C.games(true); C.now({});
  // the hotrod isn't just hidden (Ash, 30 December 2026: "If people have games off, do no render the dino or spud cars or anything to do with the fight"): what it's made of goes, once, and it's made again as Games comes back on. Opened with them off, it never is
  made.length = gone.length = 0; const was = rod.parts; C.games(false); C.games(false); assert.deepEqual([gone.length, gone[0] === was, made.length, rod.np, rod.wheels.length], [1, true, 0, 0, 0]); rod.parts.setMatrix(0, []); C.games(true); assert.deepEqual([made.length, rod.parts === made[0], rod.np, rod.wheels.length], [1, true, 2, 4]);
  assert.ok(app.includes("if (G.hotrod) { rodOff(G); if (T.gamesOn !== false) rodOn(G); }\n      else { const L = ")); assert.equal(app.split("townHotrodParts(").length, 5, "made in three places: here, your own in a fight, and somebody else's, which isn't drawn with Games off");
  { const src = app.slice(app.indexOf("const rexHide = () => {"), app.indexOf("\n", app.indexOf("dustP = holeP = rexP = ", app.indexOf("const rexHide = () => {")))), let1 = src.match(/for \(const P of \[([^\]]+)\]\)/)[1].split(", ").sort(), nul = src.match(/\n\s+(dustP = [^;]+) = null;/)[1].split(" = ").sort(); assert.deepEqual(let1, nul, "the end of a fight lets go of everything it made"); }
  // put away, a ride's out of sight and not in the way
  assert.match(app, /const showPlane = P => \{ if \(P\.takenBy \|\| P\.locked \|\| P\.shut\) return hideAll\(/); assert.match(app, /T\.invStatic\?\.own\(G, [^;]*\|\| !!G\.shut\);[^\n]*if \(G\.takenBy \|\| G\.shut\) return hideAll\(/);
  // nor does a friend's T-rex come through, a fight start, or the possum's, the pool's or the sky's rings
  for (const s of ["const rexArm = () => { if (!REX_TOWN || gamesOff || ", "const startMission = () => { if (gamesOff) return;", "if (pos.gold || mission || gamesOff) {", "C.skyGo = q => { if (gamesOff) return "]) assert.equal(app.split(s).length, 2, s);
  // (and whoever has a lobby open is told, once, so their card doesn't say you've been asked)
  { const line = cut("      if (gamesOff) { if (k === \"lob\"", "\n"), told = [], got = new Function("S", `let { gamesOff, lobFid, lobK } = S; const { lobTold, lobNo, lobIn, rexSend } = S; return (k, fid, id) => { ${line}\n return "on it goes"; };`), S = { gamesOff: true, lobFid: "", lobK: "", lobTold: new Set(), lobNo: new Set(), lobIn: new Map(), rexSend: (d, to) => told.push([...d, to]) }, off = got(S);
    for (const k of ["lob", "lob", "s", "end"]) assert.equal(off(k, "f1", "ash"), undefined); off("lob", "f2", "rod"); assert.deepEqual(told, [["lobno", "f1", "ash"], ["lobno", "f2", "rod"]]);
    const host = got({ ...S, gamesOff: false, lobFid: "f1", lobIn: new Map([["ben", "Ben"]]) }); for (const [fid, id] of [["f1", "tom"], ["f1", "ben"], ["f9", "rod"]]) host("lobno", fid, id); assert.deepEqual([...S.lobNo], ["tom"], "not one who's in it, nor for somebody else's lobby"); assert.equal(host("s", "f1", "tom"), "on it goes");
    assert.ok(app.indexOf(line) < app.indexOf('rexJoin(fid, "here"); rexOffer(')); for (const s of ["!lobIn.has(id) && !lobNo.has(id)", "lobIn.clear(); lobNo.clear();"]) assert.equal(app.split(s).length, 2, s); }
}

// ---- the race and Escape Artist (T.setGames), for each town, as it opens and after
{
  const first = cut("        T.gamesOn = !exGamesOff() || ", "  // (Games on or off: T.setGames"), src = first + "\n" + cut("        const raceOn = () => { if (!T.race && ", "        // opened from a race invite (?race=1&from=Ash)");
  for (const s of ["T.pieces = []; for (const [i, a] of", "T.car = townCar(T, m, F, ground, cfg.place)", "signing.then(asset =>"]) assert.ok(s.startsWith("signing") || app.indexOf(first) < app.indexOf(s), `known before: ${s}`);
  const open = ({ place = "inv", off = false, search = "", away = [] } = {}) => { const log = [], T = { peers: {}, car: { games: on => log.push(`rides ${on}`), inGame: () => T.inGame } , raceLap: () => { log.push("lap"); T.race = race(); return true; } };
    const race = () => ({ active: () => !!T.racing, dispose: () => log.push("race gone") }), tag = () => ({ busy: () => !!T.tagging, dispose: () => log.push("tag gone") });
    new Function("T", "cfg", "OFF", "m", "F", "ground", "box", "RACE_LOGAN", "RACE_INV", "RACE_MOO_LAPS", "townRace", "chaseAsset", "$", "BS", "toast", "playerName", "fairName", "exSay", "townShareUrl", "townPerks", "exCrumb", "window", "matchMedia", "exGamesOff", "location", "console", src)(
      T, { place }, new Set(away), {}, {}, 0, 0, "logan's", "inverloch's", [1, 2], (a, b, c, d, e, K) => { log.push(`race ${K}`); return race(); }, place === "inv" ? { installEscapeArtist: () => { log.push("tag"); return tag(); } } : null, () => null, {}, 0, 0, 0, 0, 0, () => ({}), {}, {}, () => ({ matches: true }), () => off, { search }, { warn: (...a) => assert.fail(a.join(" ")) });
    return { T, log }; };
  { const { T, log } = open(); assert.deepEqual(log, ["race inverloch's", "tag"]); assert.ok(T.race && T.tag && T.gamesOn);
    log.length = 0; assert.equal(T.setGames(false), true); assert.deepEqual(log, ["rides false", "race gone", "tag gone"]); assert.ok(!T.race && !T.tag && T.gamesOn === false);
    log.length = 0; assert.equal(T.setGames(true), true); assert.deepEqual(log, ["rides true", "race inverloch's", "tag"]); assert.ok(T.race && T.tag && T.gamesOn);
    // the Prime signs are painted again, with the T-rex or without
    let painted = 0; T.prime = { gamesSet: () => painted++ }; T.pieces = [{}, { gamesSet: () => painted++ }]; T.setGames(false); T.setGames(true); assert.equal(painted, 4); T.prime = T.pieces = null;
    // in the middle of one, you're out of it: anyone's race puts you on its grid. (Their own dispose is what leaves: the others are told, and you're where you were)
    for (const k of ["racing", "tagging"]) { T[k] = true; log.length = 0; assert.equal(T.setGames(false), true, k); assert.deepEqual(log, ["rides false", "race gone", "tag gone"]); T[k] = false; assert.equal(T.setGames(true), true); }
    // but not rings you've started yourself
    log.length = 0; T.inGame = true; assert.equal(T.setGames(false), false); T.inGame = false; assert.deepEqual([log, T.gamesOn], [[], true]);
    // you'd said yes to a game of Escape Artist that hasn't started: they're told no
    const sent = []; T.peers.tagSend = d => sent.push(d); T.tag.state = () => ({ said: { id: "abc" } }); assert.equal(T.setGames(false), true); assert.deepEqual(sent, [["no", "abc"]]); }
  // and anyone who starts a race is told you're not on its grid
  { const src = cut("gx((raw, id) => { try { if (T.race)", "});") + "})", out = [], T = { gamesOn: false, race: null }; let got; new Function("T", "gx", "sendRace", "console", src)(T, f => { got = f; }, d => out.push(d), {}); got(["host", "", "Ben"], "ben"); got(["go", "r1", 8000, ["me", "ben"]], "ben"); assert.deepEqual(out, [["out", "r1"]]); T.gamesOn = true; got(["go", "r2"], "ben"); assert.equal(out.length, 1, "(a town whose race couldn't be made)"); const heard = []; T.race = { got: (...a) => heard.push(a) }; got(["go", "r3"], "ben"); assert.equal(heard.length, 1); assert.equal(out.length, 1); }
  { const { T, log } = open({ off: true }); assert.deepEqual(log, ["rides false"]); assert.ok(!T.race && !T.tag && !T.gamesOn); assert.equal(T.setGames(true), true); assert.ok(T.race && T.tag); }
  // by an invite to one, they're on for that visit
  for (const search of ["?race=1&from=Ash", "?rex=1", "?join=x&escape=1"]) assert.ok(open({ off: true, search }).T.gamesOn, search); assert.ok(!open({ off: true, search: "?join=x&embrace=1" }).T.gamesOn);
  assert.deepEqual(open({ place: "logan" }).log, ["race logan's"]); assert.deepEqual(open({ place: "moo" }).log, ["lap"]); assert.deepEqual(open({ away: ["race"] }).log, ["tag"]);
}

// ---- what offers them: Go to, Jump to and the Prime signs. (Everything else silly's still there)
for (const s of ['if (T.gamesOn && T.car?.bossGo && ["inv", "logan", "moo"].includes(T.cfg?.place)) top.push(', 'if (T.gamesOn && T.car?.bossGo && ["inv", "logan", "moo"].includes(T.cfg?.place)) games.push(', "if (!C || !T.gamesOn) return out;"]) assert.equal(app.split(s).length, 2, s);
for (const [town, M] of [["Inverloch", inv], ["Moorooka", moo]]) { const L = T => M.FUN.filter(f => !f.when || f.when(T)).map(f => f.id), all = M.FUN.map(f => f.id), rides = () => new Map([[{ name: "Motorbike: the red sports bike" }, {}], [{ name: "Jetty & Boat Ramp: the dolphin" }, {}]]), games = all.filter(id => ["race", "escape", "trex"].includes(id));
  assert.deepEqual(L({ race: {}, tag: {}, gamesOn: true, car: { bossGo() {}, ridesNow: rides } }), all, `${town}: all of it with games on`); assert.deepEqual(L({ race: null, tag: null, gamesOn: false, car: { bossGo() {}, ridesNow: rides } }), all.filter(id => !games.includes(id)), `${town}: none of them with games off`); assert.ok(games.length >= 2 && all.length > games.length + 8); }

// ---- the order: Escape Artist first (Ash, 30 December 2026: "Move escape artist to the top of the games"), in Go to and on Inverloch's sign. And Go to has no hotrod to take you to with Games off, in its list or by typing
{ const list = T => new Function("T", "exSay", "toast", "it", `${cut("          T.gps.games = () => { const games = [];", "          T.gps.extras = () => {")}\nreturn T.gps.games().slice(1).map(q => q.text);`)({ gps: {}, ...T }, a => a, 0, text => ({ text }));
  const race = { active: () => false, name: "Inverloch" }, tag = { sub: () => "" }, car = { bossGo() {}, skyGo() {} }, standAt = () => {};
  assert.deepEqual(list({ race, tag, car, standAt, gamesOn: true, cfg: { place: "inv" } }), ["Escape Artist", "Race around Inverloch", "Boss fight: T-rex", "Plane rings"]); assert.deepEqual(list({ race, car, gamesOn: true, cfg: { place: "logan" } }), ["Race around Inverloch", "Boss fight: T-rex"]); assert.deepEqual(list({ car, standAt, gamesOn: false, cfg: { place: "inv" } }), []);
  assert.deepEqual(inv.FUN.filter(f => ["race", "escape", "trex"].includes(f.id)).map(f => f.id), ["escape", "race", "trex"]);
  const rides = T => new Function("T", "TOWN_RIDES", "cfg", `${cut("    const rideSpots = () => {", "    // suggestions: places on this map first")}\nreturn rideSpots().map(q => q.text);`)(T, { inv: { planes: [{ x: 1, z: 1, name: "The plane" }], cars: [{ x: 2, z: 2, hotrod: true, name: "The hotrod" }, { x: 3, z: 3, name: "The fire truck" }] } }, { place: "inv" });
  assert.deepEqual(rides({ gamesOn: true }), ["The plane", "The hotrod", "The fire truck"]); assert.deepEqual(rides({ gamesOn: false }), ["The plane", "The fire truck"]); assert.ok(app.includes("const spots = G.places.filter(p => p.walk && !(p.ride?.hotrod && T.gamesOn === false) && ")); }

// ---- the switch: everybody's, kept on the device, on unless it's been turned off, and nothing says game in Logan. One in Settings and one in Go to's Games (Ash, 30 December 2026: "a setting to turn off games which just mirrors the setting in settings"): press either and both change
{ const src = cut("  function exGamesSwitch(T, toast) {", "  function townGps(T, m, F, ground, cfg, box) {"); assert.ok(!/isAsh|isExploreTester|addEventListener/.test(src)); assert.match(src, /exSay\("Show games", "Show extras"\)/);
  assert.match(app, /const exGamesOff = \(\) => \{ try \{ return localStorage\.getItem\("an3d-games"\) === "off"; \} catch \{ return false; \} \};/); assert.match(app, /flat\("games", exSay\("Games", "Extras"\), \[gamesSection\(\)\]\)/);
  assert.ok(app.includes('const gamesSection = () => { if (!T.setGames) return null; const section = el("div", "bs-me-sec"); section.append(exGamesSwitch(T, toast)); return section; };')); assert.ok(app.includes("gsw.append(exGamesSwitch(T, toast), off);"));
  const all = [], document = { createElement: tag => { const q = { tag, kids: [], at: {}, setAttribute(k, v) { this.at[k] = v; }, append(...k) { this.kids.push(...k); } }; all.push(q); return q; }, querySelectorAll: () => all.filter(q => q.className?.includes("bs-gamesw")) }, store = new Map(), said = [], T = { cfg: { place: "inv" }, gamesOn: true, setGames: on => T.stuck ? false : (T.gamesOn = on, true), gps: { n: 0, gamesSet() { this.n++; } } };
  const make = new Function("document", "exSay", "localStorage", src + "\nreturn exGamesSwitch;")(document, a => a, { setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) }), [inSettings, inGoTo] = [0, 1].map(() => make(T, t => said.push(t))), is = v => { for (const q of [inSettings, inGoTo]) assert.deepEqual([q.at.role, q.at["aria-checked"]], ["switch", v]); };
  inGoTo.closest = () => ({}); assert.equal(inGoTo.kids[0].kids[1].textContent, "Escape Artist, the race, the T-rex and the golden rides"); is("true"); inGoTo.onclick(); is("false"); assert.deepEqual([store.get("an3d-games"), T.gamesOn, T.gps.n], ["off", false, 1]); inSettings.onclick(); is("true"); assert.deepEqual([store.has("an3d-games"), T.gamesOn, T.gps.n], [false, true, 2]);
  T.stuck = true; inGoTo.onclick(); is("true"); assert.deepEqual([store.has("an3d-games"), T.gps.n], [false, 2], "in the middle of a game: nothing changes"); assert.deepEqual(said, ["Games are back on.", "You're in the middle of a game. Finish it first."], "in Go to the list under it says so"); }

// ---- Go to's Games, beside You drive, Autodrive and Jump: the games under the switch. It isn't kept as the way to get there, and typing or picking one of the three goes back to those
{ const src = cut("    const howShow = () => {", "    const card = document.createElement(\"div\"); card.className = \"bs-gps\";"), order = [...cut("    boxEl.innerHTML = `<form>", "    const inp = ").matchAll(/data-how="(\w+)"/g)].map(q => q[1]); assert.deepEqual(order, ["you", "auto", "jump", "games"]);
  const mk = o => ({ at: {}, kids: [], setAttribute(k, v) { this.at[k] = v; }, append(...k) { this.kids.push(...k); }, replaceChildren(...k) { this.kids = k; }, querySelector() { return this.kids.find(k => k.tag === "p"); }, ...o }), tabs = order.map(how => mk({ dataset: { how } })), gsw = mk({ hidden: true }), hows = mk({}), kept = [], shown = [], T = { gamesOn: true }, G = { games: () => T.gamesOn ? [{ head: "Games" }, { text: "Escape Artist", act() {} }] : [] }, inp = { value: "pier" };
  const boxEl = { hidden: false, querySelectorAll: () => tabs, querySelector: q => q === ".gsw" ? gsw : hows };
  const { gamesTab } = new Function("boxEl", "document", "G", "T", "cfg", "toast", "exGamesSwitch", "inp", "show", "suggestions", "say", "ready", "localStorage", "S", "bsDriveMe", `let how = "jump", sugT = 0, ctl = null, asking = true, entered = true; const HOW_KEY = "k";\n${src}\nreturn { gamesTab };`)(boxEl, { createElement: tag => mk({ tag }) }, G, T, { place: "inv" }, 0, () => mk({ tag: "switch" }), inp, (L, head = "") => shown.push([head, L.map(q => q.text)]), () => [{ text: "The pier" }], () => {}, () => {}, { setItem: (k, v) => kept.push(v) }, {}, () => "Autodrive");
  const press = how => hows.onclick({ target: { closest: () => tabs.find(b => b.dataset.how === how) } }), on = () => tabs.filter(b => b.at["aria-checked"] === "true").map(b => b.dataset.how); assert.deepEqual(on(), ["jump"]);
  press("games"); assert.deepEqual([on(), gsw.hidden, inp.value, gsw.kids.map(k => k.tag), gsw.kids[1].hidden, kept], [["games"], false, "", ["switch", "p"], true, []]); assert.deepEqual(shown.pop(), ["Games", ["Escape Artist"]]);
  T.gamesOn = false; G.gamesSet(); assert.deepEqual([shown.pop(), gsw.kids[1].hidden, gsw.hidden], [["Games", []], false, false], "off: the switch stays, and it says they're off"); T.gamesOn = true; G.gamesSet(); assert.deepEqual([shown.pop(), gsw.kids[1].hidden], [["Games", ["Escape Artist"]], true]);
  gamesTab(false); assert.deepEqual([on(), gsw.hidden, gsw.kids], [["jump"], true, []], "back to the way there you had"); press("games"); shown.length = 0; press("auto"); assert.deepEqual([on(), gsw.hidden, kept, shown], [["auto"], true, ["auto"], [["", ["The pier"]]]]);
  boxEl.hidden = true; shown.length = 0; G.gamesSet(); assert.equal(shown.length, 0, "nothing's drawn while Go to is shut"); assert.match(app, /asking = entered = false; gamesTab\(false\); const q = inp\.value\.trim\(\)/); assert.match(app, /else if \(\/\^Go to: \(Games\|Extras\)\\b\/\.test\(q\[0\]\)\) T\.gps\?\.open\("games"\)/); }
console.log("Settings > Games: ok");
