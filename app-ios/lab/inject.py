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
  const q = s => document.querySelector(s); let step = 0, at = 0, frames = 0;
  const raf = () => { frames++; requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  setInterval(() => {
    const B = window.BS, T = B && B.town, now = (Date.now() - t0) / 1000, up = !!(T && T.model) && !q(".ex-load"), card = q("#bsWelName");
    say("tick", { up, card: !!card, step, fps: +(frames / 5).toFixed(1), walk: !!(T && T.walk), three: !!window.THREE, load: (q(".ex-load") && q(".ex-load").innerText || "").replace(/\s+/g, " ").slice(0, 80), gfx: T && T.pair && T.pair.graphicsNow ? String(T.pair.graphicsNow()).slice(0, 90) : "", others: T && T.peers && T.peers.list ? T.peers.list().length : -1 }); frames = 0;
    if (up && !at) { at = now; say("TOWN UP"); }
    if (step === 0 && card && at && now - at > 20) {
      step = 1; card.value = "Tom"; card.dispatchEvent(new Event("input", { bubbles: true }));
      const b = [...document.querySelectorAll("button")].find(b => /^(start|play|let.s go)/i.test(b.textContent.trim()) && b.offsetParent); say("pressing", b ? b.textContent : "nothing"); if (b) b.click(); at = now; }
    else if (step === 1 && now - at > 20) {
      step = 2; at = now; for (const b of document.querySelectorAll(".bs-askwrap .skip")) b.click(); say("to the clock");
      try { T.startAt([-183.5, -348.3, -0.574, 0.02]); } catch (e) { say("ERROR startAt", e.message); } }
    else if (step === 2 && now - at > 20) {
      step = 3; at = now; say("into a car");
      try { T.startAt([-189.5, -349, 0.4, 0]); setTimeout(() => { try { T.car.enter(); setTimeout(() => T.car.driveTo && T.car.driveTo(-75, -341), 2500); } catch (e) { say("ERROR car", e.message); } }, 3000); } catch (e) { say("ERROR", e.message); } }
    else if (step === 3 && now - at > 30) {
      step = 4; at = now; say("the green sign");
      try { if (T.car.in) T.car.enter(); T.startAt([-97.6, -354.2, -0.074, 0]); setTimeout(() => { try { T.prime.open("learn"); } catch (e) { say("ERROR sign", e.message); } }, 4000); } catch (e) { say("ERROR", e.message); } }
    else if (step === 4 && now - at > 20) { step = 5; say("DONE"); }
  }, 5000);
})();</script>
"""
s = s.replace("<head>\n", "<head>\n" + js, 1)
open(p, "w", encoding="utf-8").write(s)
