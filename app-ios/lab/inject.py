"""Lab only: what the simulated iPhone's copy of the app does by itself, told on the console (LAB ...). Never merged."""
import sys

p = sys.argv[1]
s = open(p, encoding="utf-8").read()
s = s.replace("  const BS = { B: null", "  const BS = window.BS = { B: null", 1)
assert "window.BS = { B: null" in s
js = r"""<script>(() => {
  const t0 = Date.now(), say = (...a) => console.log("LAB " + ((Date.now() - t0) / 1000).toFixed(1) + "s " + a.map(x => typeof x === "string" ? x : JSON.stringify(x)).join(" "));
  window.addEventListener("error", e => say("ERROR", e.message || (e.target && (e.target.src || e.target.href)) || "?", (e.filename || "").slice(-40), e.lineno || 0), true);
  window.addEventListener("unhandledrejection", e => say("REJECTED", String(e.reason && (e.reason.stack || e.reason.message) || e.reason).slice(0, 300)));
  say("page", location.href, navigator.userAgent, screen.width + "x" + screen.height, "dpr", devicePixelRatio);
  // nothing is sent from the lab: posts are told, not made
  const f0 = window.fetch;
  window.fetch = async (u, o) => {
    const url = String(u && u.url || u);
    if (o && o.method && o.method !== "GET") { say("WOULD POST", url.slice(0, 120), String(o.body || "").slice(0, 200)); return new Response("{}", { status: 200 }); }
    const out = /^https?:/.test(url);
    try { const r = await f0(u, o); if (out || !r.ok) say("fetch", r.status, url.slice(0, 140)); return r; } catch (e) { say("FETCH FAILED", url.slice(0, 140), e.message); throw e; } };
  navigator.sendBeacon = (u, b) => { say("WOULD BEACON", String(u).slice(0, 120)); return true; };
  const W0 = window.WebSocket;
  window.WebSocket = function (u, p) { say("socket to", u); const w = p === undefined ? new W0(u) : new W0(u, p); w.addEventListener("open", () => say("socket open", u)); w.addEventListener("close", e => say("socket closed", u, e.code)); return w; };
  window.WebSocket.prototype = W0.prototype; for (const k of ["CONNECTING", "OPEN", "CLOSING", "CLOSED"]) window.WebSocket[k] = W0[k];
  const q = s => document.querySelector(s), wait = ms => new Promise(r => setTimeout(r, ms));
  // frames: how long each one took, so a pause shows
  let last = 0, gaps = []; const raf = t => { if (last) gaps.push([Date.now(), t - last]); last = t; requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  const smooth = (name, from) => { const g = gaps.filter(x => x[0] >= from).map(x => x[1]), sum = g.reduce((a, b) => a + b, 0); say("SMOOTH", name, { secs: +(sum / 1000).toFixed(1), fps: +(g.length / sum * 1000).toFixed(1), longest: Math.round(Math.max(0, ...g)), over100: g.filter(x => x > 100).length, over250: g.filter(x => x > 250).length }); };
  const step = async (name, f) => { say("STEP", name); try { const r = await f(); say("RESULT", name, r === undefined ? "done" : r); } catch (e) { say("ERROR in", name, e && (e.message || String(e))); } };
  const thumb = (el, dx, dy, ms) => new Promise(async ok => { const r = el.getBoundingClientRect(), id = 7, mk = (x, y) => new Touch({ identifier: id, target: el, clientX: x, clientY: y, pageX: x, pageY: y }), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const go = (type, x, y) => { const t = mk(x, y), on = type === "touchend" ? [] : [t]; el.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, changedTouches: [t], touches: on, targetTouches: on })); };
    go("touchstart", cx, cy); const s = Date.now(); while (Date.now() - s < ms) { go("touchmove", cx + dx + Math.sin(Date.now() / 300) * 2, cy + dy); await wait(50); } go("touchend", cx + dx, cy + dy); ok(); });
  const near = re => [...document.querySelectorAll("button")].filter(b => b.offsetParent && re.test(b.textContent.trim()));
  (async () => {
    const F = () => window.BS.fly, T = () => window.BS.town; let up = 0;
    for (let i = 0; i < 1800; i++) { await wait(100); const B = window.BS; if (B && B.town && B.town.model && !q(".ex-load")) { up = Date.now(); break; } if (i % 100 === 99) say("tick", (q(".ex-load") && q(".ex-load").innerText || "").replace(/\s+/g, " ").slice(0, 80)); }
    if (!up) { say("FAILED the town did not open"); say("DONE"); return; }
    say("TOWN UP, loading screen gone"); await wait(4000);
    await step("name Tom and Start", async () => { let card; for (let i = 0; i < 100 && !(card = q("#bsWelName")); i++) await wait(200); if (!card) throw new Error("no name box"); card.value = "Tom"; card.dispatchEvent(new Event("input", { bubbles: true })); await wait(1500);
      const b = near(/^(start|play|let.s go)/i)[0]; if (!b) throw new Error("no Start button"); b.click(); await wait(1500); return { pressed: b.textContent.trim(), saved: localStorage.getItem("an-player"), cardGone: !q("#bsWelName") }; });
    await wait(1000); smooth("from the loading screen going", up);
    await step("skip the tips", async () => { for (let i = 0; i < 8; i++) { const b = q(".bs-askwrap .skip"); if (b) b.click(); await wait(300); } });
    await wait(8000); smooth("first stretch of play", up); { let g = ""; try { g = T().pair && T().pair.graphicsNow ? String(T().pair.graphicsNow()) : ""; } catch {} say("RESULT graphics", { now: g.slice(0, 200), phone: window.anPhone, saved: Object.fromEntries(Object.entries(localStorage).filter(([k]) => /gfx|graph|qual|auto|low|crash|open/i.test(k)).map(([k, v]) => [k, String(v).slice(0, 80)])) }); }
    await step("the clock on A'Beckett Street", async () => { T().startAt([-183.5, -348.3, -0.574, 0.02]); await wait(12000); });
    await step("hold the Move stick 10 s", async () => { const el = q('.bs-joy[data-joy="move"]'), a = { x: F().pos.x, z: F().pos.z, walk: !!T().walk }, s = Date.now(); if (!el || !el.offsetParent && getComputedStyle(el).display === "none") throw new Error("no Move stick"); await thumb(el, 0, -45, 10000); smooth("walking with the stick held", s); const m = Math.hypot(F().pos.x - a.x, F().pos.z - a.z); await wait(500); return { walk: a.walk, metres: +m.toFixed(1), stoppedAfter: !F().stick.x && !F().stick.y, drops: (window.BS.stickLog || []).length }; });
    await step("get in a car and drive", async () => { T().startAt([-189.5, -349, 0.4, 0]); await wait(4000); const shown = near(/get in the car/i).map(b => b.textContent.trim()); if (shown.length) near(/get in the car/i)[0].click(); else T().car.enter(); await wait(2500); const a = [F().pos.x, F().pos.z], s = Date.now(), isIn = !!T().car.in; T().car.driveTo(-75, -341); await wait(14000); smooth("driving", s); const r = { button: shown, in: isIn, metres: +Math.hypot(F().pos.x - a[0], F().pos.z - a[1]).toFixed(1) }; T().car.enter(); await wait(2500); r.outAgain = !T().car.in; return r; });
    await step("the green sign", async () => { T().startAt([-97.6, -354.2, -0.074, 0]); await wait(4000); T().prime.open("learn"); await wait(12000); });
    await step("what's switched off in the app", async () => { const vis = s => { const e = q(s); return !!e && getComputedStyle(e).display !== "none"; }, B = T().board || {}; return { app: window.EXPLORE_APP, build: window.EXPLORE_APP_BUILD, commit: (q('meta[name="an-commit"]') || {}).content, chatButton: vis("#bsChatBtn"), notes: B.notes ? B.notes().length : "none", noticeButtons: near(/noticeboard|read the notices|pin a note/i).map(b => b.textContent.trim()), others: T().peers && T().peers.list ? T().peers.list().length : 0 }; });
    await step("surf beach", async () => { T().startAt([-2380, 1125, 0.611, 0.02]); await wait(12000); });
    say("DONE"); let n = 0; setInterval(() => { const g = gaps.filter(x => x[0] > Date.now() - 5000); say("alive", ++n, "frames in 5 s", g.length, "hidden", document.hidden); gaps = gaps.slice(-2000); }, 5000);
    document.addEventListener("visibilitychange", () => say("visibility", document.hidden ? "hidden" : "showing"));
    const cv = q("#bsGl"); if (cv) { cv.addEventListener("webglcontextlost", () => say("ERROR webgl context lost")); cv.addEventListener("webglcontextrestored", () => say("webgl context restored")); }
  })();
})();</script>
"""
s = s.replace("<head>\n", "<head>\n" + js, 1)
open(p, "w", encoding="utf-8").write(s)
