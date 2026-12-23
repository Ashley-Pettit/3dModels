// Two thumbs on iPhone Safari, through iOS itself (Appium's XCUITest driver: real touches, not page JavaScript).
// node tools/sticks/ios/run.mjs <site folder> <build,build> <town,town> <runs of each> [seconds held]
// The touches are written in advance, so the test knows when each thumb is truly down. A drop is the Move stick letting go before the thumb is due to lift.
// It counts apart: a cancel from the phone, a lift the page was told of early, and the page letting go by itself with neither.
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { execFileSync as run } from "node:child_process"; import { serve } from "./server.mjs";
const [root, builds, towns, runs = "3", hold = "20"] = process.argv.slice(2), HOLD = +hold * 1000, out = process.env.OUT || "stick-results", PORT = 8765, APPIUM = process.env.APPIUM || "http://127.0.0.1:4723", UDID = process.env.UDID, BASE = process.env.BASE || `http://localhost:${PORT}`;
fs.mkdirSync(out, { recursive: true }); const sleep = ms => new Promise(r => setTimeout(r, ms)), say = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const only = (process.env.ONLY || "").split(",").filter(Boolean);
let events = []; const all = fs.createWriteStream(path.join(out, "events.jsonl")), srv = serve(root, PORT, (page, ev) => { for (const e of ev) { events.push(e); all.write(JSON.stringify([page, ...e]) + "\n"); } });
// (http.request, not fetch: fetch gives up on any answer slower than five minutes, and the first session can take that long)
const wd = (method, p, body, ms = 120000) => new Promise((ok, no) => { const q = http.request(APPIUM + p, { method, headers: { "content-type": "application/json" } }, r => { let b = ""; r.on("data", d => b += d).on("end", () => { let v; try { v = JSON.parse(b).value; } catch { return no(new Error(p + ": " + b.slice(0, 300))); } r.statusCode < 300 ? ok(v) : no(new Error(`${p}: ${JSON.stringify(v).slice(0, 600)}`)); }); });
  const t = setTimeout(() => q.destroy(new Error(`${p}: no answer in ${ms / 1000} s`)), ms); q.on("close", () => clearTimeout(t)).on("error", no); q.end(body && JSON.stringify(body)); });
let sid; const S = (m, p, b, ms) => wd(m, `/session/${sid}${p}`, b, ms), shot = async n => { try { fs.writeFileSync(path.join(out, n + ".png"), Buffer.from(await S("GET", "/screenshot"), "base64")); } catch (e) { say("no picture:", e.message.slice(0, 100)); } };
const open = async url => { srv.drop(); events = []; if (process.env.REAL) await S("POST", "/execute/sync", { script: "mobile: deepLink", args: [{ url, bundleId: "com.apple.mobilesafari" }] }); else for (let k = 1; ; k++) try { run("xcrun", ["simctl", "openurl", UDID, url], { timeout: 180000, stdio: "pipe" }); break; } catch (e) { say("  Safari didn't open the page, try", k); if (k > 5) throw new Error("Safari didn't open the page: " + String(e.stderr || e).slice(0, 200)); await sleep(15000); } };
// Each finger is one list of ticks. A finger only ever moves while it's down: a W3C move while it's up makes Appium put down a touch nobody asked for
// (found on the first runs), so it goes down again where it last came up. Even so, each time a second finger goes down after the first is on the glass,
// the simulator adds a tap of about a millisecond at that finger's own spot, a tenth of a second before (WAYS=1 shows it). It's counted under "seen".
const TICK = 100, touch = (fingers, total) => { const n = Math.round(total / TICK); return { actions: fingers.map((f, i) => ({ type: "pointer", id: "f" + i, parameters: { pointerType: "touch" }, actions: Array.from({ length: n + 1 }, (_, k) => f(k * TICK)).flat() })) }; };
const finger = (path, spans) => { let on = false, been = false; const at = (t, all, d) => { const [x, y] = path(t, all); return { type: "pointerMove", duration: d, x, y }; }, wait = { type: "pause", duration: TICK };
  const f = t => { if (t === 0) on = been = false; const s = spans.find(([a, b]) => t >= a && t < b); if (s && !on) { on = true; const o = [...(been ? [] : [at(0, t, 0)]), { type: "pointerDown", button: 0 }, wait]; been = true; return o; } if (!s && on) { on = false; return [{ type: "pointerUp", button: 0 }, wait]; } return [s ? at(t - s[0], t, TICK) : wait]; };
  f.presses = spans.length; return f; };
const main = async () => {
  const caps = { platformName: "iOS", "appium:automationName": "XCUITest", "appium:bundleId": "com.apple.mobilesafari", "appium:noReset": true, "appium:newCommandTimeout": 900, "appium:wdaLaunchTimeout": 600000, "appium:useNewWDA": false, "appium:waitForIdleTimeout": 0, ...(UDID ? { "appium:udid": UDID } : {}), ...JSON.parse(process.env.CAPS || "{}") };
  const s = await wd("POST", "/session", { capabilities: { alwaysMatch: caps, firstMatch: [{}] } }, 1200000); sid = s.sessionId; say("session on", s.capabilities?.["appium:deviceName"] || s.capabilities?.deviceName, "iOS", s.capabilities?.["appium:platformVersion"] || s.capabilities?.platformVersion);
  await S("POST", "/appium/settings", { settings: { waitForIdleTimeout: 0, animationCoolOffTimeout: 0 } }).catch(() => {});
  // Safari's own first-time tips sit over the page's buttons: shut them on the small page, before the town is open
  for (let k = 0; k < 3; k++) { try { const e = await S("POST", "/element", { using: "-ios class chain", value: '**/XCUIElementTypeButton[`label IN {"Close", "Dismiss", "Continue", "Not Now", "Got It"}`]' }, 60000); await S("POST", `/element/${Object.values(e)[0]}/click`, {}, 60000); say("shut a Safari tip"); await sleep(1500); } catch { break; } } await shot("safari");
  const results = [];
  // Which way of writing the touches gives only the touches asked for? On an empty page, with nothing else going on
  if (process.env.WAYS) { const dir = path.join(root, "blank"); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, "index.html"), '<!doctype html><head><meta name=viewport content="width=device-width,initial-scale=1"><script>' + fs.readFileSync(new URL("./recorder.js", import.meta.url), "utf8") + '</script></head><style>*{touch-action:none;-webkit-user-select:none}html,body{height:100%;margin:0;overflow:hidden}</style><body id=b>');
    await open(`${BASE}/blank/`); for (let k = 0; k < 40 && !srv.page(); k++) await sleep(1000); await sleep(3000);
    const mv = (x, y, d = 100) => ({ type: "pointerMove", duration: d, x, y }), dn = { type: "pointerDown", button: 0 }, up = { type: "pointerUp", button: 0 }, ps = d => ({ type: "pause", duration: d }), many = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
    const hold1 = [mv(90, 600, 0), dn, ...many(40, k => mv(90 + k % 5, 560)), up], still1 = [mv(90, 600, 0), dn, ...many(40, () => ps(100)), up], src = (id, a) => ({ type: "pointer", id, parameters: { pointerType: "touch" }, actions: a });
    const drag = (x, n = 5) => many(n, k => mv(x - k * 10, 300)), ways = {
      "1 finger": [[src("a", hold1)], 1],
      "both from the start": [[src("a", hold1), src("b", [mv(300, 300, 0), dn, ...drag(300, 40).map((m, k) => mv(300 - k, 300)), up])], 2],
      "b: wait, move, down": [[src("a", hold1), src("b", [ps(0), ps(0), ...many(10, () => ps(100)), mv(300, 300, 0), dn, ...drag(300), up])], 2],
      "b: move, wait, down": [[src("a", hold1), src("b", [mv(300, 300, 0), ps(0), ...many(10, () => ps(100)), dn, ...drag(300), up])], 2],
      "b: down twice, same place": [[src("a", hold1), src("b", [mv(300, 300, 0), dn, ...drag(300), up, ...many(8, () => ps(100)), dn, ...drag(260), up])], 3],
      "b: down twice, move between": [[src("a", hold1), src("b", [mv(300, 300, 0), dn, ...drag(300), up, ...many(8, () => ps(100)), mv(300, 200, 0), dn, ...drag(300), up])], 3],
      "b then c, each its own finger": [[src("a", hold1), src("b", [mv(300, 300, 0), dn, ...drag(300), up]), src("c", [ps(0), ps(0), ...many(15, () => ps(100)), mv(300, 200, 0), dn, ...drag(300), up])], 3],
      "a still; b down twice": [[src("a", still1), src("b", [mv(300, 300, 0), dn, ...drag(300), up, ...many(8, () => ps(100)), dn, ...drag(260), up])], 3],
      "a alone, down twice": [[src("a", [mv(90, 600, 0), dn, ...drag(90), up, ...many(8, () => ps(100)), dn, ...drag(60), up])], 2],
    };
    for (const [n, [actions, asked]] of Object.entries(ways)) { events = []; let err = null; try { await S("POST", "/actions", { actions }, 90000); } catch (e) { err = e.message.slice(0, 160); } await sleep(1500); const ev = events.filter(e => /^touch/.test(e[1])), t0 = ev[0]?.[0], seen = ev.filter(e => e[1] === "touchstart").reduce((a, e) => a + e[2].t.length, 0);
      say("  way", seen === asked ? "GOOD" : "BAD ", n, `seen ${seen}, asked ${asked}`, err || "", ev.map(e => `${e[0] - t0}${{ touchstart: "+", touchend: "-", touchcancel: "x" }[e[1]]}${e[2].t.map(t => `${Math.abs(t[0]) % 100}@${t[1]},${t[2]}`).join("&")}`).join(" ")); } }
  for (const town of towns.split(",").filter(Boolean)) for (const build of builds.split(",")) { try {
    say(town, build); await open(`${BASE}/${build}/3dModels/${town}/explore/?t=${Date.now()}`); const t0 = Date.now(); let st = null;
    while (Date.now() - t0 < 420000) { await sleep(3000); try { st = await srv.ask("state", null, 8000); if (st.ready) break; } catch { if (Date.now() - t0 > 60000 && !srv.page()) { await shot(`${town}-${build}-nothing-yet`); } } }
    if (!st?.ready) { await shot(`${town}-${build}-not-ready`); throw new Error("the town didn't open"); }
    say("  open after", Math.round((Date.now() - t0) / 1000), "s", JSON.stringify(st)); await srv.ask("start", null, 30000); await sleep(8000); await shot(`${town}-${build}-start`);
    let box = await srv.ask("boxes", null, 30000); if (!box.move) throw new Error("no Move stick: " + JSON.stringify(box)); if (!box.look) say("  no Look stick showing");
    // where the page sits on the screen: one touch on the Move stick, and where the page says it landed
    const mid = b => [b[0] + b[2] / 2, b[1] + b[3] / 2], win = await S("GET", "/window/rect"); let off = [0, Math.max(0, (win.height - st.inner[1]) / 2)];
    for (let k = 0; k < 3; k++) { events = []; const [x, y] = [mid(box.move)[0] + off[0], mid(box.move)[1] + off[1]]; await S("POST", "/actions", touch([finger(() => [Math.round(x), Math.round(y)], [[0, 300]])], 500)); await sleep(1500);
      const e = events.find(e => e[1] === "touchstart"); if (!e) { say("  the touch didn't land"); off[1] -= 20; continue; } const [, cx, cy, on] = e[2].t[0], d = [Math.round(x) - cx, Math.round(y) - cy]; say("  page starts at", d, "landed on", on); const same = d[0] === off[0] && d[1] === off[1]; off = d; if (same) break; }
    const under = await srv.ask("under", null, 60000); fs.writeFileSync(path.join(out, `${town}-${build}-under.json`), JSON.stringify(under, null, 1)); const open2 = Object.entries(under).filter(([k]) => !/\| .*\bnone\b/.test(k)); say("  parts of the screen that don't shut out scrolling:", JSON.stringify(open2));
    const P = ([x, y]) => [Math.round(Math.max(1, Math.min(win.width - 2, x + off[0]))), Math.round(Math.max(1, Math.min(win.height - 2, y + off[1])))], M = mid(box.move), L = box.look ? mid(box.look) : [st.inner[0] * 0.8, st.inner[1] * 0.8], V = [st.inner[0] * 0.65, st.inner[1] * 0.35], H = HOLD;
    // the Move thumb: down, pushed up over 0.3 s, then held with the small shake a thumb has; far: slid well past the stick's edge
    const spot = (t, r = 45, wob = 4) => { const k = Math.min(1, t / 300); return [M[0] + Math.sin(t / 370) * wob, M[1] - r * k + Math.cos(t / 510) * wob]; }, push = (r, wob) => t => P(spot(t, r, wob));
    const every = (gap, len, from = 1000) => { const o = []; for (let t = from; t + len < H - 500; t += gap) o.push([t, t + len]); return o; }, swing = (all, gap, len) => { const n = Math.floor((all - 1000) / gap), k = Math.min(1, ((all - 1000) % gap) / len); return n % 2 ? 1 - k : k; };
    const jumpAt = box.buttons.find(b => /jump/i.test(b[0]))?.slice(1), beside = (dx, dy, gap, len) => [finger(push(), [[0, H]]), finger((t, all) => { const [x, y] = spot(Math.max(400, all)); return P([x + dx, y + dy]); }, every(gap, len))], tests = {
      "one thumb": [finger(push(), [[0, H]])],
      "both at once": [finger(push(), [[0, H]]), finger(t => P([L[0] + Math.sin(t / 300) * 40, L[1]]), [[0, H]])],
      "look held": [finger(push(), [[0, H]]), finger(t => P([L[0] + Math.sin(t / 900) * 35, L[1] + Math.cos(t / 700) * 15]), [[800, H - 800]])],
      "look hard": [finger(push(), [[0, H]]), finger((t, all) => P([L[0] + (Math.floor(all / 200) % 2 ? 50 : -50), L[1] + (Math.floor(all / 300) % 2 ? 25 : -25)]), every(1500, 1100))],
      "swipe view": [finger(push(), [[0, H]]), finger(t => { const k = Math.abs((t % 900) / 450 - 1); return P([V[0] - k * 110, V[1] + k * 30]); }, [[0, H]])],
      "taps": [finger(push(), [[0, H]]), finger(() => P(jumpAt || V), every(400, 100))],
      "past the edge": [finger(push(110, 14), [[0, H]]), finger(t => P([L[0] + (Math.floor(t / 200) % 2 ? 45 : -45), L[1] - 80]), [[0, H]])],
      // a second touch right beside the thumb for a moment, as when the side of the thumb touches the glass too
      "touch beside the thumb": beside(22, 14, 2500, 200),
      "touch beside, 60 px off": beside(60, 20, 2500, 200),
    };
    for (let n = 1; n <= +runs; n++) for (const [name, f] of Object.entries(tests)) { if (only.length && !only.includes(name)) continue;
      await srv.ask("mark", { town, build, name, n }, 30000); await sleep(700); events = []; const w0 = Date.now(); let err = null;
      try { await S("POST", "/actions", touch(f, H + 300), H * 4 + 150000); } catch (e) { err = e.message.slice(0, 200); } const took = Date.now() - w0; await sleep(1800);
      const ev = [...events], isIt = t => t[3] === "stick:move" && Math.hypot(t[1] - M[0], t[2] - M[1]) < 12, down = ev.find(e => e[1] === "touchstart" && e[2].t.some(isIt)), id = down?.[2].t.find(isIt)[0], by = down ? down[0] + H - 400 : 0;
      const mine = k => ev.filter(e => e[1] === k && e[2].t.some(t => t[0] === id)), cancels = ev.filter(e => e[1] === "touchcancel"), early = mine("touchend").filter(e => e[0] < by), lets = ev.filter(e => e[1] === "stick" && down && e[0] > down[0] + 400 && e[0] < by && !e[2].held[0]), zero = ev.filter(e => e[1] === "stick" && down && e[0] > down[0] + 600 && e[0] < by && e[2].held[0] && Math.hypot(...e[2].move) <= 0.05);
      const stalls = ev.filter(e => e[1] === "stall").map(e => e[2]), fps = ev.filter(e => e[1] === "fps").map(e => e[2].fps), moved = mine("touchend").at(-1)?.[2].moves ?? null, pages = ev.filter(e => /page|webgl|^error|visib/.test(e[1])).map(e => [e[0], e[1], e[2]]);
      const seen = ev.filter(e => e[1] === "touchstart").reduce((a, e) => a + e[2].t.length, 0), asked = f.reduce((a, q) => a + q.presses, 0), notes = (await srv.ask("state", null, 30000).catch(() => ({}))).stickLog;
      const r = { town, build, name, n, err, seen, asked, notes: notes?.length, lastNote: notes?.at(-1)?.why, landed: !!down, held: down && mine("touchend").length ? +((mine("touchend").at(-1)[0] - down[0]) / 1000).toFixed(1) : null, cancels: cancels.length, cancelOfMove: mine("touchcancel").length, early: early.length, letGo: lets.length, zeroed: zero.length, worstStall: Math.max(0, ...stalls), stalls: stalls.length, fps, took: Math.round(took / 1000), pages };
      // (the simulator can mix two fingers up: a run where the Move thumb itself was lifted early, or was joined by a touch nobody asked for, says nothing about the game)
      const asks = /beside/.test(name), near = ev.filter(e => e[1] === "touchstart" && down && e[0] > down[0] + 50 && e[2].t.some(t => t[0] !== id && Math.hypot(t[1] - M[0], t[2] - (M[1] - (name === "past the edge" ? 110 : 45))) < 48)).length; r.mixed = early.length > 0 || (!asks && near > 0);
      r.drop = !!down && (r.letGo > 0 || r.zeroed > 0 || r.early > 0); results.push(r); fs.writeFileSync(path.join(out, "results.json"), JSON.stringify(results, null, 1));
      say("  ", r.mixed && r.drop ? "MIXED" : r.drop ? "DROP" : r.landed ? "held" : "MISSED", name, n, JSON.stringify({ ...r, town: undefined, build: undefined, name: undefined, n: undefined, drop: undefined, landed: undefined }));
      if (r.drop || cancels.length || !down) { fs.writeFileSync(path.join(out, `${town}-${build}-${name.replace(/ /g, "-")}-${n}.json`), JSON.stringify({ r, ev }, null, 0)); if (!down) await shot(`${town}-${build}-${name.replace(/ /g, "-")}-${n}-missed`); } }
    await shot(`${town}-${build}-end`);
  } catch (e) { say("  FAILED", town, build, e.message); results.push({ town, build, name: "failed", err: e.message }); await shot(`${town}-${build}-failed`); } fs.writeFileSync(path.join(out, "results.json"), JSON.stringify(results, null, 1)); }
  // the check on the test itself: a thumb is held on a picture and on a link, where Safari's own menu takes the touch away. If the page is told of no cancel, a clean run means nothing
  if (!process.env.NOCHECK) try { const dir = path.join(root, "menu"); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, "index.html"), '<!doctype html><head><meta name=viewport content="width=device-width,initial-scale=1"><script>' + fs.readFileSync(new URL("./recorder.js", import.meta.url), "utf8") + '</script></head><body style="margin:0"><a id=link href="/blank/" style="display:block;height:560px;font:40px sans-serif;background:#cde">A link, held</a>');
    await open(`${BASE}/menu/`); for (let k = 0; k < 40 && !srv.page(); k++) await sleep(1000); await sleep(3000); events = []; await S("POST", "/actions", touch([finger(t => [150, 300 + Math.min(20, Math.max(0, t - 2500) / 50)], [[0, 5000]])], 5300), 90000); await sleep(2000); await shot("check-menu");
    const c = events.filter(e => e[1] === "touchcancel"); say("check on the test: a link held until Safari's menu opens gave", c.length, "cancel(s)", JSON.stringify(events.filter(e => /touch(cancel|end|start)|pointercancel/.test(e[1])).slice(0, 8))); results.push({ town: "-", build: "-", name: "CHECK Safari's menu", cancels: c.length }); } catch (e) { say("check failed", e.message.slice(0, 200)); }
  // a table: drops out of runs
  const rows = {}; for (const r of results) if ("drop" in r) { const k = `${r.town} | ${r.build} | ${r.name}`, o = rows[k] ||= { runs: 0, drops: 0, cancels: 0, missed: 0, stall: 0, seen: 0, asked: 0 }; if (!r.landed || r.mixed) { o.missed++; continue; } o.runs++; o.drops += r.drop; o.cancels += r.cancels; o.seen += r.seen; o.asked += r.asked; o.stall = Math.max(o.stall, r.worstStall); }
  let md = "| Town | Build | Test | Drops | Cancels | Not counted | Touches seen/asked | Worst stop, ms |\n|---|---|---|---|---|---|---|---|\n" + Object.entries(rows).map(([k, o]) => `| ${k} | ${o.drops} of ${o.runs} | ${o.cancels} | ${o.missed} | ${o.seen}/${o.asked} | ${o.stall} |`).join("\n") + "\n\n" + results.filter(r => !("drop" in r)).map(r => `- ${r.town} ${r.build} ${r.name}: ${r.err || r.cancels + " cancel(s)"}`).join("\n") + "\n";
  fs.writeFileSync(path.join(out, "table.md"), md); console.log(md); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
  await wd("DELETE", "/session/" + sid).catch(() => {}); all.end(); srv.close();
};
main().then(() => process.exit(0), e => { console.error(e); process.exit(1); });
