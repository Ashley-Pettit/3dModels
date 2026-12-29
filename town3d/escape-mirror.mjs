// Escape Artist: a look behind you (Ash, 29 December 2026: "in escape artist i want a button that quickly shows me whats behind me, like press and hold something to check my mirror"). Hold Look back, or F on a keyboard, and the view's the other way
// round for as long as it's down: from in front of what you're in, looking back over it, as car games do it, or just the way you've come if you're on foot and seeing through your own eyes. Let go and it's back as it was, in the one frame.
//
// It's only where the picture's taken from (m.setCamera, after the town has put it where it would have been). Which way you're facing, going and steering are F.yaw's and the driving's, and neither's told, so a stick held forward still takes you forward.
// F walks or flies everywhere else, and does nothing in a game, where there's no Sky view. (C is what most games have for this, but it's down in a plane.)

// room: how far in front of your nose the view is (m) if the usual one's nearer than that, afoot: the same on foot; least: the nearest it can be before it goes over your tail instead; tip: how far it looks down; out: how quickly it comes back out after something was in the way (m/s)
export const MIRROR = { room: 4.6, afoot: 2.8, least: 1.6, tip: 0.2, out: 6, step: 0.5 };
// where to look from. c: where the view is now, { x, y, z, yaw }. p: you, { x, y, z, h }, y the ground you're on, or null. B: what you're in (boxes, in escape-artist.mjs), or null on foot. solid(x, z), floor(x, z): the walls and the ground
// S: kept while it's held: d, how far out it is, and tail, once there's been no room in front, so it doesn't jump from one to the other and back as you go past things
export const behind = (c, p, B, { solid = () => false, floor = () => -Infinity } = {}, S = {}, dt = 0) => {
  if (!p) return [c.x, c.y, c.z, c.yaw + Math.PI, -0.1]; const r = Math.hypot(c.x - p.x, c.z - p.z); if (!B && r < 1) return [c.x, c.y, c.z, p.h, -0.04];  // (through your own eyes)
  const s = Math.sin(p.h), k = Math.cos(p.h), of = (i, f, or) => B ? f(...B.map(b => b[i])) : or, back = of(1, Math.min, -0.3), front = of(2, Math.max, 0.3), top = of(4, Math.max, 1.8), far = Math.max(r, front + (B ? MIRROR.room : MIRROR.afoot)), from = (d, y, tip) => [p.x + s * d, y, p.z + k * d, p.h, -tip];
  let d = far; if (p.y - floor(p.x, p.z) < 6) { d = front; while (d < far && !solid(p.x + s * Math.min(far, d + MIRROR.step), p.z + k * Math.min(far, d + MIRROR.step))) d = Math.min(far, d + MIRROR.step); if (d < far) d -= 0.3; }  // (not up in the air)
  if (d < front + MIRROR.least) S.tail = true; if (S.tail) return from(back - 0.3, p.y + top + 0.4, 0.1);
  S.d = S.d == null || d < S.d ? d : Math.min(d, S.d + MIRROR.out * dt); const v = from(S.d, 0, MIRROR.tip); v[1] = Math.max(p.y + top - 0.1 + Math.sin(MIRROR.tip) * S.d, floor(v[0], v[2]) + 0.7); return v; };

// X: { T, m, button, fly(), you(): where you are, box(k): what you're in, or null on foot, ground, desk, now }
export function installMirror(X) {
  const { T, m, button, desk } = X; let can = false, S = null, was = 0, key = false; const by = new Set(), solid = (x, z) => !!(m.solidAt?.(x, z) || T.solid?.(x, z));
  const press = (who, on) => { if (on && !can) return; on ? by.add(who) : by.delete(who); if (!by.size) S = null; button.classList.toggle("on", !!by.size); }, off = () => { by.clear(); press("", false); }, away = () => { key = false; off(); };
  // (held, as Boost is. It can't hold the page up under the other thumb: every touch listener's passive, as every one in Explore is. A finger that slides off it is still holding it: it's the button's till it lifts)
  button.addEventListener("pointerdown", e => press(e.pointerId, true), { passive: true }); for (const k of ["pointerup", "pointercancel", "pointerleave"]) button.addEventListener(k, e => { press(e.pointerId, false); button.blur(); }, { passive: true }); button.addEventListener("contextmenu", e => e.preventDefault());
  const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || ""), down = e => { if (e.code !== "KeyF" || e.ctrlKey || e.metaKey || e.altKey || typing() || !(can || (key && e.repeat))) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) { key = true; press("F", true); } }, up = e => { if (e.code === "KeyF") { key = false; press("F", false); } };  // (key: still down from the game. Its repeats go nowhere once that's over, or they'd be Sky view, on foot, Sky view)
  if (desk) { addEventListener("keydown", down, true); addEventListener("keyup", up, true); } addEventListener("blur", away);
  // on: whether there's a game on to look round in
  return { on: on => { if (on === can) return; can = on; button.classList.toggle("off", !on); if (!on) off(); }, held: () => !!by.size, press,
    // each frame, once the town's put the view where it goes and before anything's drawn over it
    frame: () => { if (!by.size || !can) return; const c = m.getCamera?.(); if (!c) return; const t = X.now(), dt = S ? Math.min(0.1, Math.max(0, t - was) / 1000) : 0, p = X.you(); was = t; m.setCamera(...behind(c, p, p && X.box(p.k), { solid, floor: X.ground }, S ||= {}, dt)); },
    dispose: () => { off(); if (desk) { removeEventListener("keydown", down, true); removeEventListener("keyup", up, true); } removeEventListener("blur", away); } };
}
