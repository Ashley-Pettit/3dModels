// Where on the glass does an iPhone take a thumb off the page? One finger at a time, put down along the edges and pushed, on lab/page.html (the sticks and nothing
// else), with the page opened in different ways (its back history). In Safari, or as an app on the Home Screen. The touches are iOS's own (Appium), as in ../run.mjs.
// node tools/sticks/ios/lab/lab.mjs <safari|app> <root folder that has lab/ in it> <ways,to,open>
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { execFileSync as run, execFile, spawn } from "node:child_process"; import { serve } from "../server.mjs";
const [mode = "safari", root, list = "none,push,replace,href,reload,late,back"] = process.argv.slice(2), out = process.env.OUT || "lab-results", UDID = process.env.UDID, PORT = 8765, BASE = `http://localhost:${PORT}`, APPIUM = "http://127.0.0.1:4723";
fs.mkdirSync(out, { recursive: true }); const sleep = ms => new Promise(r => setTimeout(r, ms)), say = (...a) => console.log(new Date().toISOString().slice(11, 23), ...a);
let events = []; const all = fs.createWriteStream(path.join(out, "events.jsonl")), srv = serve(root, PORT, (page, ev) => { for (const e of ev) { events.push([page, ...e]); all.write(JSON.stringify([Date.now(), page, ...e]) + "\n"); } });
const wd = (method, p, body, ms = 120000) => new Promise((ok, no) => { const q = http.request(APPIUM + p, { method, headers: { "content-type": "application/json" } }, r => { let b = ""; r.on("data", d => b += d).on("end", () => { let v; try { v = JSON.parse(b).value; } catch { return no(new Error(p + ": " + b.slice(0, 300))); } r.statusCode < 300 ? ok(v) : no(new Error(`${p}: ${JSON.stringify(v).slice(0, 400)}`)); }); });
  const t = setTimeout(() => q.destroy(new Error(`${p}: no answer in ${ms / 1000} s`)), ms); q.on("close", () => clearTimeout(t)).on("error", no); q.end(body && JSON.stringify(body)); });
let sid; const S = (m, p, b, ms) => wd(m, `/session/${sid}${p}`, b, ms), shot = n => new Promise(r => execFile("xcrun", ["simctl", "io", UDID, "screenshot", path.join(out, n + ".png")], { timeout: 60000 }, () => r()));
const dump = async n => { try { fs.writeFileSync(path.join(out, n + ".xml"), await S("GET", "/source", null, 180000)); } catch (e) { say("no source:", e.message.slice(0, 120)); } await shot(n); };
const find = async q => { try { const e = await S("POST", "/element", { using: "-ios predicate string", value: q }, 60000); return Object.values(e)[0]; } catch { return null; } };
const url = h => { const [k, claim] = h.split("+"); return `${BASE}/lab/?h=${k}${claim ? "&claim=1" : ""}`; };
const open = async h => { srv.drop(); events = [];
  if (mode === "safari") { for (let k = 0; k < 4; k++) try { run("xcrun", ["simctl", "openurl", UDID, url(h) + "&run=" + Date.now()], { timeout: 120000, stdio: "pipe" }); break; } catch { await sleep(5000); } }
  else { await S("POST", "/execute/sync", { script: "mobile: pressButton", args: [{ name: "home" }] }, 60000); await sleep(1500); let el = null;
    for (let k = 0; k < 6; k++) { el = await find(`type == 'XCUIElementTypeIcon' AND label == 'Lab ${h}' AND visible == 1`); if (el) break; await S("POST", "/execute/sync", { script: "mobile: swipe", args: [{ direction: "left" }] }, 60000).catch(() => {}); await sleep(1200); }
    if (!el) { await dump("no-icon-" + h); throw new Error("no icon on the Home Screen for " + h); }
    await S("POST", `/element/${el}/click`, {}, 60000); }
  let st = null; for (let k = 0; k < 60; k++) { await sleep(1000); try { st = await srv.ask("state", null, 5000); if (st?.ready) break; } catch {} } if (!st?.ready) { await dump("not-ready-" + h); throw new Error("the page isn't ready: " + JSON.stringify(st)); } return st; };
// one finger: down at x, y, pushed by dx, dy over 0.3 s, held, brought back to where it began (so a swipe that did start is given up, not finished), and up
const finger = (x, y, dx, dy, hold = 500, wait = 0, id = "a") => { const m = (k, d) => ({ type: "pointerMove", duration: d, x: Math.round(x + dx * k), y: Math.round(y + dy * k) }), p = d => ({ type: "pause", duration: d });
  return { type: "pointer", id, parameters: { pointerType: "touch" }, actions: [m(0, 0), ...(wait ? [p(wait)] : []), { type: "pointerDown", button: 0 }, p(40), ...[1, 2, 3, 4, 5, 6, 7, 8].map(k => m(k / 8, 38)), p(hold), ...[6, 4, 2, 0].map(k => m(k / 8, 40)), p(120), { type: "pointerUp", button: 0 }] }; };
// fingers made in ticks of a tenth of a second, all in step (from ../run.mjs)
const TICK = 100, ticks = (fingers, total) => { const n = Math.round(total / TICK); return { actions: fingers.map((f, i) => ({ type: "pointer", id: "f" + i, parameters: { pointerType: "touch" }, actions: Array.from({ length: n + 1 }, (_, k) => f(k * TICK)).flat() })) }; };
const tick = (path, spans) => { let on = false, been = false; const at = (t, all, d) => { const [x, y] = path(t, all); return { type: "pointerMove", duration: d, x: Math.round(x), y: Math.round(y) }; }, wait = { type: "pause", duration: TICK };
  return t => { if (t === 0) on = been = false; const s = spans.find(([a, b]) => t >= a && t < b); if (s && !on) { on = true; const o = [...(been ? [] : [at(0, t, 0)]), { type: "pointerDown", button: 0 }, wait]; been = true; return o; } if (!s && on) { on = false; return [{ type: "pointerUp", button: 0 }, wait]; } return [s ? at(t - s[0], t, TICK) : wait]; }; };
// what iOS says about touches and its own gestures. (Started once Appium has its session: starting one ends any other reader of the log)
const PRED = '(subsystem == "com.apple.WebKit" AND category == "ViewGestures") OR (process == "backboardd" AND category == "TouchEvents" AND eventMessage CONTAINS[c] "cancel") OR (process == "SpringBoard" AND category CONTAINS[c] "gesture")';
const listen = () => { const f = fs.openSync(path.join(out, "ios.log"), "a"), go = () => { const c = spawn("xcrun", ["simctl", "spawn", UDID, "log", "stream", "--style", "compact", "--level", "debug", "--predicate", PRED], { stdio: ["ignore", f, f] }); c.on("exit", () => setTimeout(go, 1500)); }; go(); };
const XS = [2, 8, 14, 20, 26, 32, 40, 52, 84], YS = [4, 12, 20, 28, 36, 48, 64];
const DIR = { R: [45, 0], L: [-45, 0], U: [0, -45], D: [0, 45], UR: [32, -32], UL: [-32, -32] };
const main = async () => {
  const caps = { platformName: "iOS", "appium:automationName": "XCUITest", "appium:bundleId": mode === "app" ? "com.apple.springboard" : "com.apple.mobilesafari", "appium:noReset": true, "appium:newCommandTimeout": 900, "appium:wdaLaunchTimeout": 600000, "appium:useNewWDA": false, "appium:waitForIdleTimeout": 0, "appium:udid": UDID, ...JSON.parse(process.env.CAPS || "{}") };
  const s = await wd("POST", "/session", { capabilities: { alwaysMatch: caps, firstMatch: [{}] } }, 1200000); sid = s.sessionId; say("session, iOS", s.capabilities?.["appium:platformVersion"] || s.capabilities?.platformVersion, mode);
  listen();
  await S("POST", "/appium/settings", { settings: { waitForIdleTimeout: 0, animationCoolOffTimeout: 0 } }).catch(() => {});
  if (mode === "safari") for (let k = 0; k < 3; k++) { const e = await find(`type == 'XCUIElementTypeButton' AND label IN {"Close", "Dismiss", "Continue", "Not Now", "Got It"}`); if (!e) break; await S("POST", `/element/${e}/click`, {}, 60000).catch(() => {}); await sleep(1500); }
  if (mode === "app") { await S("POST", "/execute/sync", { script: "mobile: pressButton", args: [{ name: "home" }] }, 60000); await sleep(2000); await dump("home"); }
  const results = [], tables = [];
  for (const h of list.split(",")) try {
    let st = await open(h); say("==", h, JSON.stringify(st)); await shot(`${mode}-${h}-open`); const [W, H] = st.scr;
    if (h.startsWith("tap")) { await S("POST", "/actions", { actions: [finger(st.scr[0] / 2, st.scr[1] * 0.42, 0, 0, 30)] }, 90000); for (let k = 0; k < 20 && !st.s; k++) { await sleep(700); try { st = await srv.ask("state", null, 4000); } catch {} } say("  tapped through:", JSON.stringify(st)); }
    // where the page starts on the screen: a tap in the middle, and where the page says it was
    events = []; await S("POST", "/actions", { actions: [finger(W / 2, H * 0.4, 0, 0, 50)] }, 90000); await sleep(900); const probe = events.find(e => e[2] === "touchstart")?.[3].t[0], off = probe ? [Math.round(W / 2) - probe[1], Math.round(H * 0.4) - probe[2]] : [0, 0]; say("  page starts at", off, "screen", W, H);
    const sy = off[1] + st.move[1] + 66, stickX = off[0] + st.move[0] + 66, lookX = off[0] + st.look[0] + 66, cases = [];
    for (const x of XS) for (const d of ["R", "UR", "U"]) cases.push(["left", x, sy, d]);
    for (const x of XS) for (const d of ["L", "UL", "U"]) cases.push(["right", W - x, sy, d]);
    for (const y of YS) for (const d of ["U", "R"]) cases.push(["bottom", stickX, H - y, d]);
    const one = async (where, x, y, d, hold) => { events = []; const [dx, dy] = DIR[d]; let err = null; try { await S("POST", "/actions", { actions: [finger(x, y, dx, dy, hold)] }, 90000); } catch (e) { err = e.message.slice(0, 120); } await sleep(650);
      const a = events.find(e => e[2] === "touchstart"), c = events.find(e => e[2] === "touchcancel"), u = events.find(e => e[2] === "touchend"), nav = events.filter(e => /popstate|pagehide|^page$|visib/.test(e[2])).map(e => e[2]);
      return { h, mode, where, x, fromEdge: where === "right" ? W - x : where === "bottom" ? H - y : x, d, start: a?.[3].t[0].slice(1) || null, cancel: c && a ? c[1] - a[1] : c ? -1 : null, moves: (c || u)?.[3].moves ?? null, end: !!u, nav, err }; };
    // a thumb (or both) held on its stick, and the heel of the hand on the bar at the bottom of the screen: does the phone take the thumbs away as well? The fingers are made in ticks, as ../run.mjs
    // makes them: with their own timings Appium muddles two that are down together
    if (h.startsWith("hand")) { const rows = [], thumb = (cx, dx, dy) => tick(t => { const k = Math.min(1, t / 400); return [cx + dx * k + (t > 400 ? (t / 100) % 3 : 0), sy + dy * k]; }, [[0, 2700]]);
      const hand = (x, up, dx, dy) => tick(t => { const k = Math.min(1, t / 300); return [x + dx * k, H - up + dy * k]; }, [[900, 1700]]), MV = { still: [0, 0], "sideways 14": [14, 0], "up 14": [0, -14] }, cases2 = [["thumb alone", 0, 0, null], ["both thumbs alone", 0, 0, null]];
      for (const up of [4, 1, 8, 14]) for (const x of [201, 20, 84, 318, 382]) for (const n of Object.keys(MV)) cases2.push(["thumb + hand", up, x, n]);
      for (const x of [201, 20, 382]) for (const n of Object.keys(MV)) cases2.push(["both + hand", 4, x, n]);
      for (const [who, up, x, name] of cases2) { events = []; let err = null; const F = [thumb(stickX, 0, -45), ...(/^both/.test(who) ? [tick(t => { const k = Math.min(1, t / 400); return [lookX - 30 * k + (t > 400 ? (t / 100) % 3 : 0), sy]; }, [[300, 2700]])] : []), ...(name ? [hand(x > 201 && /side/.test(name) ? x - 14 : x, up, ...MV[name])] : [])];
        const pic = up === 4 && x === 201 && name && name !== "still", job = S("POST", "/actions", ticks(F, 2900), 90000).catch(e => { err = e.message.slice(0, 120); }); if (pic) { await sleep(1700); await shot(`${mode}-${h}-${who.replace(/\W+/g, "")}-${name.replace(" ", "")}-during`); } await job; await sleep(700);
        const of = (k, w) => events.find(e => e[2] === k && e[3].t.some(t => t[3] === w)), a = of("touchstart", "move"), cs = events.filter(e => e[2] === "touchcancel"), c = events.find(e => e[2] === "touchstart" && e[3].t.some(t => !/move|look/.test(t[3]) && Math.abs(t[1] - x) < 20)), nav = events.filter(e => /popstate|pagehide|visib|blur/.test(e[2])).map(e => e[2]);
        const r = { h, mode, where: "hand", who, up, x, name, saw: !!c, taken: cs.flatMap(e => e[3].t.map(t => t[3])), after: cs.length ? Math.round(cs[0][1] - (c ? c[1] : (a?.[1] ?? 0) + 900)) : null, apart: cs.length > 1 ? cs.at(-1)[1] - cs[0][1] : 0, start: [!!a, !!of("touchstart", "look")], end: [of("touchend", "move") ? Math.round(of("touchend", "move")[1] - a?.[1]) : null, of("touchend", "look") ? 1 : null], nav, err };
        rows.push(r); results.push(r); say("  ", r.taken.length ? "TAKEN" : "kept", JSON.stringify(r)); fs.writeFileSync(path.join(out, "lab.json"), JSON.stringify(results));
        if (nav.includes("visibilitychange") || nav.includes("pagehide") || err) { await sleep(1500); st = await open(h); } }
      const cell = r => { const k = r?.taken.filter(t => /move|look/.test(t)).length; return !r ? "" : k ? (k > 1 ? "BOTH " : "X ") + r.after : "."; }, xs = [20, 84, 201, 318, 382];
      for (const who of ["thumb + hand", "both + hand"]) tables.push(`\n${mode}, ${who} (ms after the hand landed that the thumb was taken; . kept):\n| up from the bottom | hand | ${xs.join(" | ")} |\n|${"---|".repeat(xs.length + 2)}\n` + [1, 4, 8, 14].flatMap(u => Object.keys(MV).filter(n => rows.some(r => r.who === who && r.up === u && r.name === n)).map(n => `| ${u} | ${n} | ${xs.map(x => cell(rows.find(r => r.who === who && r.up === u && r.x === x && r.name === n))).join(" | ")} |`)).join("\n"));
      say(tables.join("\n")); fs.writeFileSync(path.join(out, "table.md"), tables.join("\n")); continue; }
    for (const [where, x, y, d] of cases) { const r = await one(where, x, y, d); results.push(r); if (r.cancel != null || r.nav.length || r.err || !r.start) say("  ", r.cancel != null ? "CANCEL" : r.start ? "note" : "no touch", JSON.stringify(r));
      if (r.nav.includes("pagehide") || r.err) { st = await open(h); } }
    // two thumbs: Move held still, Look put down and pushed (from the middle of its stick, and from nearer the edge)
    for (const [x, d] of [[lookX, "R"], [lookX, "L"], [lookX, "U"], [W - 24, "L"], [W - 34, "L"], [W - 24, "U"]]) { events = []; let err = null; try { await S("POST", "/actions", { actions: [finger(stickX, sy, 0, -45, 2200), finger(x, sy, ...DIR[d], 500, 1200, "b")] }, 90000); } catch (e) { err = e.message.slice(0, 120); } await sleep(700);
      const cs = events.filter(e => e[2] === "touchcancel"), r = { h, mode, where: "two", x, fromEdge: W - x, d, cancels: cs.map(e => [e[1], e[3].t.map(t => t[3]), e[3].left]), starts: events.filter(e => e[2] === "touchstart").map(e => [e[1], e[3].t[0].slice(1)]), err }; results.push(r); if (cs.length) say("   CANCEL two", JSON.stringify(r)); }
    // what it looks like: does the page slide?
    const bad = results.filter(r => r.h === h && r.cancel != null); for (const r of [bad.find(r => r.where === "left"), bad.find(r => r.where === "right"), bad.filter(r => r.where === "left").at(-1), bad.filter(r => r.where === "right").at(-1)].filter(Boolean)) { const p = one(r.where, r.x, r.where === "bottom" ? H - r.fromEdge : sy, r.d, 3000); await sleep(1500); await shot(`${mode}-${h}-${r.where}-${r.fromEdge}-${r.d}`); await p; }
    const T = ["left", "right"].map(w => { const xs = [...new Set(results.filter(r => r.h === h && r.where === w).map(r => r.fromEdge))], ds = w === "left" ? ["R", "UR", "U"] : ["L", "UL", "U"]; return ds.map(d => `| ${mode} | ${h} | ${w} ${d} | ${xs.map(x => { const r = results.find(r => r.h === h && r.where === w && r.fromEdge === x && r.d === d); return r.cancel != null ? "X" : r.nav.length ? "N" : r.start ? "." : "-"; }).join(" | ")} |`).join("\n"); }).join("\n");
    const B = `| ${mode} | ${h} | bottom U | ${results.filter(r => r.h === h && r.where === "bottom").map(r => r.cancel != null ? "X" : r.nav.length ? "N" : r.start ? "." : "-").join(" | ")} |`; tables.push(T + "\n" + B); say("\n" + T + "\n" + B);
    fs.writeFileSync(path.join(out, "lab.json"), JSON.stringify(results));
    fs.writeFileSync(path.join(out, "table.md"), `| | Opened by | Finger from | ${XS.join(" | ")} |\n|${"---|".repeat(XS.length + 3)}\n${tables.join("\n")}\n\nX the phone took the finger, N the page changed, . kept, - the page wasn't told of it. Numbers: points from that edge (bottom: ${YS.join(", ")}, up and then sideways)\n`);
  } catch (e) { say("  FAILED", h, e.message); await dump("failed-" + h); }
  console.log(fs.existsSync(path.join(out, "table.md")) ? fs.readFileSync(path.join(out, "table.md"), "utf8") : "no table"); await wd("DELETE", "/session/" + sid).catch(() => {}); all.end(); srv.close();
};
main().then(() => process.exit(0), e => { console.error(e); process.exit(1); });
