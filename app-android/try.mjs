// Tries the app on an Android emulator (the "try" job in .github/workflows/android-app.yml) and saves pictures of it: node app-android/try.mjs <apk> <out folder>
// It drives the page through Chrome's own tools (adb forwards them), and presses the phone's real Back and touches the real screen through adb.
// Testers are Tom, and it's in Private mode with the notes blocked, so nobody in town sees it and nothing's counted (../CLAUDE.md).
import { execFileSync, spawnSync } from "node:child_process"; import { mkdirSync, writeFileSync } from "node:fs";
const [apk, out = "shots"] = process.argv.slice(2), ID = "au.prime3d.inverloch.test", START = `${ID}/au.prime3d.inverloch.MainActivity`; mkdirSync(out, { recursive: true });
const adb = (...a) => execFileSync("adb", a, { encoding: "utf8", maxBuffer: 1e8 }).trim(), wait = ms => new Promise(r => setTimeout(r, ms));
const report = { checks: {}, missing: [], errors: [] }, check = (name, ok, more = "") => { report.checks[name] = ok ? "ok" : `FAILED ${more}`; console.log(`${ok ? "ok    " : "FAILED"} ${name} ${more}`); };
const shot = name => { writeFileSync(`${out}/${name}.png`, execFileSync("adb", ["exec-out", "screencap", "-p"], { maxBuffer: 1e8 })); console.log("picture", name); };
const until = async (f, ms, every = 1000) => { const end = Date.now() + ms; for (;;) { let v; try { v = await f(); } catch {} if (v) return v; if (Date.now() > end) return null; await wait(every); } };
const front = () => /topResumedActivity=.*?\s([\w.]+)\//.exec(adb("shell", "dumpsys", "activity", "activities"))?.[1] || "", screen = () => { adb("shell", "uiautomator", "dump", "/sdcard/ui.xml"); return adb("shell", "cat", "/sdcard/ui.xml"); };

// why Android ended the app, in its own words (ANR is "didn't answer in 5 s", which this emulator can do to it while one picture's being drawn), once for each time
const ended = () => [...adb("shell", "dumpsys", "activity", "exit-info", ID).matchAll(/reason=(\d+ \([^)]*\))[^\n]*?(?:subreason=(\d+ \([^)]*\)))?[\s\S]*?description=([^\n]*)/g)].map(m => [m[1], m[2], m[3].trim()].filter(Boolean).join(", "));
let ws, n = 0; const asks = new Map();
const cdp = (method, params = {}) => new Promise((ok, no) => { const id = ++n; asks.set(id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); setTimeout(() => { if (asks.delete(id)) no(new Error(`${method} took too long`)); }, 400000); });  // (with no graphics chip, one picture of the town can take it minutes)
const page = async (code, gesture = false) => { const r = await cdp("Runtime.evaluate", { expression: `(async () => (${code}))()`, awaitPromise: true, returnByValue: true, userGesture: gesture }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
// the phone's caught up: it's answered quickly three times running. A person would wait for the picture too, before pressing anything
const settled = async () => { let quick = 0; await until(async () => { const t = Date.now(); await page("1"); quick = Date.now() - t < 1000 ? quick + 1 : 0; return quick >= 3; }, 300000, 500); };
async function attach() {
  const at = await until(async () => { const pid = adb("shell", "pidof", ID); adb("forward", "tcp:9222", `localabstract:webview_devtools_remote_${pid}`); const L = await (await fetch("http://127.0.0.1:9222/json")).json(); return L.find(p => p.type === "page" && /^https:\/\/localhost/.test(p.url))?.webSocketDebuggerUrl; }, 120000);
  if (!at) throw new Error("The page never came up"); ws = new WebSocket(at); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const a = asks.get(m.id); asks.delete(m.id); m.error ? a?.no(new Error(m.error.message)) : a?.ok(m.result); return; }
    if (m.method === "Network.responseReceived" && m.params.response.url.startsWith("https://localhost/") && m.params.response.status >= 400) report.missing.push(`${m.params.response.status} ${m.params.response.url.slice(18)}`);
    if (m.method === "Runtime.exceptionThrown") report.errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 300)); };
  await cdp("Runtime.enable"); await cdp("Network.enable"); await cdp("Network.setBlockedURLs", { urls: ["*explore-posts*", "*ntfy.sh*"] });
}

try {
  adb("logcat", "-G", "16M"); adb("install", "-r", apk); adb("shell", "settings", "put", "secure", "immersive_mode_confirmations", "confirmed"); adb("shell", "settings", "put", "global", "hide_error_dialogs", "1");  // (the emulator's own home screen can't keep up, and says so over everything)
 
  // It has no graphics chip, so it's drawn at half the size, at the same width in the page. Its home screen gets a minute to come right first, or a box about that sits over everything
  adb("shell", "wm", "size", "540x1200"); adb("shell", "wm", "density", "210"); await wait(60000); adb("shell", "am", "broadcast", "-a", "android.intent.action.CLOSE_SYSTEM_DIALOGS");
  adb("shell", "am", "start", "-W", "-n", START); await wait(3000); shot("1-opening");
  // (no name kept, so it's the first time anybody's opened it: the name is typed on the phone's own keyboard)
  await attach(); await page(`(localStorage.setItem("an3d-private", "1"), localStorage.setItem("an-tut", "offered"), localStorage.setItem("an-eo-seen", "1"), 1)`); await cdp("Page.enable");
  // The page asks for a name if the town opens within two minutes, which any phone does and this can't. So its clock runs at a sixth of the speed till the first screen's up
  await cdp("Page.addScriptToEvaluateOnNewDocument", { source: "{ const real = performance.now.bind(performance); let k = 6, at = real(), was = at; performance.now = () => was + (real() - at) / k; window.clockRight = () => { was = performance.now(); at = real(); k = 1; }; }" });
  const began = Date.now(); await cdp("Page.reload");
  const up = await until(() => page(`!!document.querySelector(".bs-wel-go")?.offsetParent`), 600000, 3000); check("the first screen comes up", up, `in ${Math.round((Date.now() - began) / 1000)} s`); await page("clockRight()"); await wait(2000); shot("2-first-screen");
  const it = await page(`({ app: window.EXPLORE_APP, build: window.EXPLORE_APP_BUILD, ua: navigator.userAgent, w: innerWidth, h: innerHeight, dpr: devicePixelRatio, mem: navigator.deviceMemory, tall: document.body.scrollHeight, dark: matchMedia("(prefers-color-scheme: dark)").matches, safe: getComputedStyle(document.documentElement).getPropertyValue("--safe-area-inset-top") })`); report.page = it; console.log(it);
  const size = [...adb("shell", "wm", "size").matchAll(/(\d+)x(\d+)/g)].at(-1).slice(1).map(Number); check("it's the Android app", it.app === "android"); check("it fills the screen", size[1] - it.h * it.dpr < size[1] * 0.07 && Math.abs(it.w * it.dpr - size[0]) < 8, `${it.w * it.dpr}x${it.h * it.dpr} of ${size.join("x")}`); check("the page is no taller than the screen", it.tall <= it.h + 1, `${it.tall} of ${it.h}`);

  await settled(); adb("shell", "input", "keyevent", "KEYCODE_BACK"); await wait(1500); check("Back on the first screen doesn't start it, or leave", front() === ID && await page(`!!document.querySelector(".bs-wel-go")?.offsetParent`), front()); await wait(3000);
  const name = await page(`(r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }))(document.getElementById("bsWelName").getBoundingClientRect())`), top = Math.max(0, size[1] - it.h * it.dpr);
  adb("shell", "input", "tap", String(Math.round(name.x * it.dpr)), String(Math.round(name.y * it.dpr + top))); await wait(5000); adb("shell", "input", "text", "Tom"); await wait(3000); shot("2b-typing"); check("the name goes in from the phone's keyboard", await page(`document.getElementById("bsWelName").value`) === "Tom");
  await page(`document.querySelector(".bs-wel-go").click()`, true); const loaded = await until(() => page(`!document.querySelector(".ex-load") && !!document.querySelector('.bs-joy[data-joy="move"]')?.offsetParent`), 600000, 3000); check("the town opens", loaded); await wait(15000); shot("3-town");

  // a thumb held on Move, on the real screen
  const joy = await page(`(r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }))(document.querySelector('.bs-joy[data-joy="move"]').getBoundingClientRect())`);
  await page(`(window.tried = { cancel: 0, moves: 0 }, addEventListener("touchcancel", () => tried.cancel++, { capture: true, passive: true }), addEventListener("touchmove", () => tried.moves++, { capture: true, passive: true }), 1)`);
  const px = v => String(Math.round(v * it.dpr)), py = v => String(Math.round(v * it.dpr + top)); adb("shell", "input", "swipe", px(joy.x), py(joy.y), px(joy.x + 2), py(joy.y - 45), "6000"); const walked = await page("tried"); check("the phone doesn't take a thumb off the stick", walked.moves > 0 && !walked.cancel, JSON.stringify(walked)); shot("4-walked");
  // (a phone that draws the page behind its camera tells the page how far down to start; an older one keeps the page below it. Either way, no button's under the camera)
  const hole = Number(/DisplayCutout\{insets=Rect\(\d+, (\d+)/.exec(adb("shell", "dumpsys", "window", "displays"))?.[1] || 0), gear = await page(`document.getElementById("bsMeBtn").getBoundingClientRect().top`); report.camera = { hole, starts: top, gear: gear * it.dpr + top }; check("no button's under the camera", gear * it.dpr + top >= hole, JSON.stringify(report.camera));
  // and a swipe in from the edge, which is Android's Back, is the page's
  adb("shell", "input", "swipe", "2", String(size[1] / 2 | 0), String(size[0] / 2 | 0), String(size[1] / 2 | 0), "300"); await wait(1500); check("a swipe from the edge doesn't leave", front() === ID, front());

  // Back shuts Settings, then takes two to leave, and the town's as it was afterwards
  await page(`document.getElementById("bsMeBtn").click()`, true); await wait(2500); shot("5-settings"); const ver = await page(`document.querySelector(".bs-me-ver")?.textContent`); report.version = ver; check("Settings says which app it is", /Android app \d/.test(ver || ""), ver);
  await settled(); adb("shell", "input", "keyevent", "KEYCODE_BACK"); await wait(1500); check("Back shuts Settings", front() === ID && await page(`document.getElementById("bsMe").hidden`)); await wait(3000);
  const born = await page("performance.timeOrigin"); await settled(); adb("shell", "input", "keyevent", "KEYCODE_BACK"); await wait(700); const still = front(); adb("shell", "input", "keyevent", "KEYCODE_BACK"); await wait(2000); check("Back twice leaves", still === ID && front() !== ID, `${still} then ${front()}`);
  adb("shell", "am", "start", "-n", START); await wait(4000); check("and it's where you left it", front() === ID && await page("performance.timeOrigin") === born);

  // a photo, the way the page saves one, and the share sheet
  await page(`new Promise(ok => { const c = document.createElement("canvas"); c.width = c.height = 64; c.getContext("2d").fillRect(0, 0, 9, 9); c.toBlob(b => { const a = document.createElement("a"), u = URL.createObjectURL(b); a.href = u; a.download = "inverloch-photo-try.jpg"; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 8000); ok(1); }, "image/jpeg"); })`, true);
  const kept = await until(() => /inverloch-photo-try/.test(adb("shell", "ls", "'/sdcard/Pictures/Inverloch Prime/'")), 15000); check("a photo goes in Pictures", kept);
  check("it can share", await page(`navigator.canShare({ files: [new File([new Blob(["x"])], "a.jpg", { type: "image/jpeg" })] })`));
  await page(`navigator.share({ title: "Inverloch Prime", text: "Have a look at this spot:", url: "https://inverloch.prime3d.au/" })`, true); await wait(4000); check("the share sheet opens", front() !== ID, front()); shot("6-share"); adb("shell", "input", "keyevent", "KEYCODE_BACK"); await wait(2500); check("and shuts", front() === ID, front());

  // on its side
  adb("shell", "settings", "put", "system", "accelerometer_rotation", "0"); adb("shell", "settings", "put", "system", "user_rotation", "1"); await wait(8000); const wide = await page("({ w: innerWidth, h: innerHeight })"); check("it turns on its side", wide.w > wide.h, JSON.stringify(wide)); shot("7-on-its-side"); adb("shell", "settings", "put", "system", "user_rotation", "0"); await wait(5000);

  // the phone shuts the page
  cdp("Page.crash").catch(() => {}); const said = await until(() => /The town closed/.test(screen()), 60000, 2000); check("it says so if the phone shuts the town", said); shot("8-closed");
  const at = said && /text="Open again"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/i.exec(screen()); if (at) { const [x0, y0, x1, y1] = at.slice(1).map(Number); adb("shell", "input", "tap", String((x0 + x1) / 2 | 0), String((y0 + y1) / 2 | 0)); }
  ws = null; await wait(5000); await attach(); check("and opens again", await until(() => page(`document.readyState !== "loading"`), 120000));
} catch (e) { let why = []; try { why = ended(); } catch {} check("the whole way through", false, `${why.length ? `Android ended the app: ${why.join("; ")}. ` : ""}${e?.stack || e}`); try { shot("x-stopped"); } catch {} }
try { report.ended = ended(); console.log("ended", report.ended); } catch {}
report.missing = [...new Set(report.missing)]; report.errors = [...new Set(report.errors)].slice(0, 20); check("nothing the page asks its own files for is missing", !report.missing.length, report.missing.join(", ")); check("no errors", !report.errors.length, report.errors.join(" | "));
writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 2)); try { writeFileSync(`${out}/log.txt`, spawnSync("adb", ["logcat", "-d", "-b", "main,system,events,crash", "-t", "40000"], { encoding: "utf8", maxBuffer: 1e8 }).stdout || ""); } catch {}
process.exit(Object.values(report.checks).every(v => v === "ok") ? 0 : 1);
