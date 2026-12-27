// Test builds only (build.mjs puts it first in the page): writes down what iOS sends the page and what the sticks do, and hands it to server.mjs.
// Never part of the app. It plays as Tom, joins no multiplayer, and sends nothing to anyone but the test's own server.
(() => {
  const t0 = performance.now(), at = () => Math.round(performance.now() - t0), Q = [], log = (k, d) => Q.push([at(), k, d]);
  const own = u => { try { return new URL(u, location.href).origin === location.origin; } catch { return false; } }, realFetch = window.fetch.bind(window);
  try { for (const [k, v] of Object.entries({ "an-player": "Tom", "an-player-asked": "1", "an-tut": "offered", "an3d-start2": "explore", "an3d-ctl": "simple" })) localStorage.setItem(k, v); } catch {}
  window.WebSocket = class { constructor() { throw new Error("no sockets in a stick test"); } };
  window.EventSource = class { constructor() { throw new Error("no event streams in a stick test"); } };
  navigator.sendBeacon = () => true;
  window.fetch = (u, o) => { const m = (o?.method || u?.method || "GET").toUpperCase(), url = String(u?.url || u);
    if (!own(url) && m !== "GET" && m !== "HEAD") return Promise.reject(new TypeError("nothing is sent out in a stick test")); return realFetch(u, o); };
  const flush = () => { if (!Q.length) return; const body = JSON.stringify({ page: window.__stickPage, ev: Q.splice(0) }); realFetch("/__log", { method: "POST", body }).catch(() => {}); };
  window.__stickPage = Math.random().toString(36).slice(2, 8);
  log("page", { url: location.pathname + location.search, commit: document.querySelector('meta[name="an-commit"]')?.content, ua: navigator.userAgent });
  const name = n => { const j = n?.closest?.(".bs-joy"); return j ? "stick:" + j.dataset.joy : n?.id ? "#" + n.id : n?.className ? "." + String(n.className).split(" ")[0] : n?.nodeName; };
  const list = L => [...L].map(t => [t.identifier, Math.round(t.clientX), Math.round(t.clientY), name(t.target)]);
  const opt = { capture: true, passive: true }; let down = 0, moves = 0, lastMove = 0;
  // (lag is how long the event waited for the page: its own time against now)
  const lag = e => Math.round(performance.now() - e.timeStamp);
  for (const k of ["touchstart", "touchend", "touchcancel"]) addEventListener(k, e => { down = e.touches.length; log(k, { t: list(e.changedTouches), left: e.touches.length, lag: lag(e), moves, sinceMove: lastMove ? Math.round(performance.now() - lastMove) : null, cancelable: e.cancelable }); moves = 0; }, opt);
  addEventListener("touchmove", e => { moves++; lastMove = performance.now(); const l = lag(e); if (l > 150) log("slowmove", { lag: l }); }, opt);
  addEventListener("pointercancel", e => log("pointercancel", { id: e.pointerId, type: e.pointerType, on: name(e.target) }), opt);
  for (const k of ["contextmenu", "selectionchange", "focusin", "visibilitychange", "scroll"]) document.addEventListener(k, e => log(k, { on: name(e.target), vis: document.visibilityState }), opt);
  for (const k of ["pagehide", "pageshow", "blur", "focus", "resize"]) addEventListener(k, () => { log(k, [innerWidth, innerHeight]); if (k === "pagehide") flush(); }, opt);
  addEventListener("error", e => log("error", String(e.message).slice(0, 200)));
  document.addEventListener("webglcontextlost", () => log("webglcontextlost"), opt);
  // every frame: are the sticks held, did one spring back, and did the page stop for a moment
  let last = 0, was = "", frames = 0, sec = 0, worst = 0;
  const S = () => { const F = window.BS?.fly; return F?.joys ? { h: F.joys.map(j => +j.held()), s: [F.stick.x, F.stick.y], l: [F.lookStick.x, F.lookStick.y] } : null; };
  const beat = now => { const gap = last ? now - last : 0; last = now; frames++; worst = Math.max(worst, gap); if (gap > 150) log("stall", Math.round(gap));
    const s = S(); if (s) { const k = s.h.join("") + (Math.hypot(...s.s) > 0.05 ? "M" : "-"); if (k !== was) { was = k; log("stick", { held: s.h, move: s.s.map(v => +v.toFixed(2)), touches: down }); } }
    if (now - sec > 5000) { if (sec) { const p = window.BS?.fly?.pos; log("fps", { fps: +(frames / (now - sec) * 1000).toFixed(1), worst: Math.round(worst), pos: p && [Math.round(p.x), Math.round(p.z)] }); } sec = now; frames = 0; worst = 0; }
    requestAnimationFrame(beat); }; requestAnimationFrame(beat);
  // with ?escape=1 each test is a new game of Escape Artist, as one of the police, with three bots: the thumbs go down as it counts down
  const game = async () => { const T = BS.town, wait = ms => new Promise(r => setTimeout(r, ms)), B = t => [...document.querySelectorAll(".bs-tag-ask button")].find(b => b.textContent.startsWith(t)); if (!T.tag) return "no Escape Artist here";
    T.tag.leave?.(); await wait(150); T.car.out?.(); document.querySelectorAll(".bs-tag-ask button").forEach(b => { if (/^(Close|Cancel)$/.test(b.textContent) && b.getClientRects().length) b.click(); }); T.standAt(-150, -400, 0); await wait(100); T.tag.open(); await wait(150);
    for (let k = 0; k < 8 && T.tag.state().lobby && T.tag.state().lobby.bots.length < 3; k++) { B("Add a bot").click(); await wait(80); }
    const r = Math.random; let n = 0; Math.random = () => n++ === 0 ? 1.5 / 4 : r(); try { B("Start").click(); } finally { Math.random = r; } return { on: !!T.tag.state().game, first: T.tag.state().game?.first, me: T.peers.myId() }; };
  // the test asks for things only while no finger is down
  const ready = () => !document.querySelector(".ex-load") && !!(window.BS && BS.town?.model && BS.fly?.joys);
  const ask = { state: () => ({ ready: ready(), walk: !!window.BS?.town?.walk, card: !!document.querySelector(".bs-askwrap"), page: document.title, inner: [innerWidth, innerHeight], stickLog: window.BS?.stickLog || [] }),
    start: () => { document.querySelector(".bs-askwrap .skip")?.click(); document.querySelectorAll(".bs-askwrap").forEach(e => e.remove()); if (!BS.town.walk) BS.fly.hot?.f?.(); return true; },
    boxes: () => { const o = {}; for (const [k, q] of [["move", '.bs-joy[data-joy="move"]'], ["look", '.bs-joy[data-joy="look"]'], ["view", "#bsGl"]]) { const e = document.querySelector(q), r = e?.getBoundingClientRect(); if (r?.width && getComputedStyle(e).visibility !== "hidden") o[k] = [r.left, r.top, r.width, r.height].map(Math.round); }
      o.buttons = [...document.querySelectorAll("#bsFly button, #bsTown button")].map(e => [e.id || e.textContent.trim().slice(0, 14), e.getBoundingClientRect()]).filter(([, r]) => r.width > 20 && r.top >= 0 && r.bottom <= innerHeight).map(([n, r]) => [n, Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]); return o; },
    // what's under each part of the screen, and what the page lets a finger that lands there do (touch-action, with everything it sits in)
    under: () => { const o = {}; for (let y = 8; y < innerHeight; y += 14) for (let x = 8; x < innerWidth; x += 14) { const e = document.elementFromPoint(x, y); if (!e) continue; let ta = [], n = e; for (; n && n.nodeType === 1; n = n.parentElement) { const v = getComputedStyle(n).touchAction; if (v !== "auto" && !ta.includes(v)) ta.push(v); if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) ta.push("scrolls:" + name(n)); }
      const k = (e.id ? "#" + e.id : e.tagName.toLowerCase() + "." + String(e.getAttribute("class") || "").split(" ")[0]) + " | " + (ta.join(" < ") || "auto"); (o[k] ||= { n: 0, at: [x, y] }).n++; } return o; },
    stand: a => { BS.town.standAt(a[0], a[1], a[2] || 0); return true; },
    mark: a => { log("mark", a); if (/escape=1/.test(location.search)) game().then(r => log("game", r), e => log("game", String(e))); return true; } };
  let busy = false; setInterval(async () => { flush(); if (down || busy) return; busy = true;
    try { const c = await (await realFetch("/__cmd?page=" + window.__stickPage)).json(); if (c?.do) { let r; try { r = ask[c.do](c.arg); } catch (e) { r = { error: String(e) }; } Q.push([at(), "answer", { id: c.id, r }]); flush(); } } catch {} busy = false; }, 500);
})();
