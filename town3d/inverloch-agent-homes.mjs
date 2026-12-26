// One real estate agent's homes for sale, from Sky view (Ash, 26 December 2026: "If I click a real estate business in Inverloch show a prompt, what houses is variable selling in Inverloch, if
// pressed go to sky view showing only their properties"). The question's on the agent's card (inverloch-shops.mjs). This is what answers it: fetched when it's pressed, with a spinner on it
// till then ("Make sure this is an on demand load only, it show show a spinner if pressed").
//
// It goes up far enough for all of theirs to be on the screen, with everyone else's pins, the What's on calendars and the floating names put away (a name can cover a pin), and says whose they are along the top. The pins are the For sale
// layer's own (inverloch-sales.mjs, P.just), so a tap on one opens its listing as it always does. Its x, On foot, or For sale in Layers, and it's all as it was.
const put = (c, [x, y, z], t, a) => { const vx = x - c.x, vy = y - c.y, vz = z - c.z, sn = Math.sin(c.yaw), cs = Math.cos(c.yaw), sp = Math.sin(c.pitch), cp = Math.cos(c.pitch), z1 = sn * vx + cs * vz, z2 = -sp * vy + cp * z1; return z2 > -1 ? null : [(cs * vx - sn * vz) / -z2 / (t * a), (cp * vy + sp * z1) / -z2 / t]; };  // (where a spot comes out on the screen, -1 to 1 across and up; null behind you)
const span = q => [0, 1].map(k => [Math.min(...q.map(v => v[k])), Math.max(...q.map(v => v[k]))]);
// where to look from so all of these spots [x, y, z] are on the screen, as low as it can be. box: the part of the screen to keep them in [left, right, bottom, top], -1 to 1. North's at the top on a wide
// screen; on a tall one the town, which is long and low, is looked along instead, or it'd be twice as high up
export const PITCH = -.84, LEAST = 150; const BOX = [-.84, .84, -.62, .7];
export function frame(pts, { fov = 60, aspect = 1, box = BOX, ceil = 3900 } = {}) { const t = Math.tan(fov * Math.PI / 360), [l, r, b, u] = box, mid = [0, 2].map(k => { const v = pts.map(p => p[k]); return (Math.min(...v) + Math.max(...v)) / 2; }), g = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  const from = (yaw, R) => { let [cx, cz] = mid, c = null; for (let k = 0; k < 30; k++) { c = { x: cx + Math.sin(yaw) * Math.cos(PITCH) * R, y: g - Math.sin(PITCH) * R, z: cz + Math.cos(yaw) * Math.cos(PITCH) * R, yaw, pitch: PITCH }; const q = pts.map(p => put(c, p, t, aspect)); if (q.includes(null)) return null;
      const [[x0, x1], [y0, y1]] = span(q); if (x0 >= l && x1 <= r && y0 >= b && y1 <= u) return c; const right = (x0 + x1 - l - r) / 2 * t * aspect * R, on = (y0 + y1 - b - u) / 2 * t * R / -Math.sin(PITCH); cx += Math.cos(yaw) * right - Math.sin(yaw) * on; cz -= Math.sin(yaw) * right + Math.cos(yaw) * on; } return null; };
  const least = yaw => { let a = LEAST, z = 14000; if (from(yaw, a)) return from(yaw, a); if (!from(yaw, z)) return null; for (let k = 0; k < 26; k++) { const R = (a + z) / 2; if (from(yaw, R)) z = R; else a = R; } return from(yaw, z); };
  const north = least(0), along = aspect < 1 ? [Math.PI / 2, -Math.PI / 2].map(least).filter(Boolean).sort((p, q) => p.y - q.y)[0] : null, best = along && (!north || along.y < north.y * .8) ? along : north || { x: mid[0], y: g + 900, z: mid[1] + 800, yaw: 0, pitch: PITCH };
  return best.y > ceil ? { ...best, y: ceil } : best; }
// the same, but one or two a long way out of town don't send you so high that the rest are specks: over HIGH, the furthest out are left off, up to one in seven. out: how many that is
export const HIGH = 3000;
export function view(pts, o = {}) { let near = [...pts], v = frame(near, o); for (let k = Math.floor(pts.length / 7); k > 0 && v.y > HIGH; k--) { const mid = [0, 2].map(i => near.map(p => p[i]).sort((a, b) => a - b)[near.length >> 1]), off = p => Math.hypot(p[0] - mid[0], p[2] - mid[1]); near.sort((a, b) => off(a) - off(b)).pop(); v = frame(near, o); }
  const t = Math.tan((o.fov || 60) * Math.PI / 360), [l, r, b, u] = o.box || BOX; return { ...v, out: pts.filter(p => { const q = put(v, p, t, o.aspect || 1); return !q || q[0] < l - .01 || q[0] > r + .01 || q[1] < b - .01 || q[1] > u + .01; }).length }; }

export const words = (n, name) => `${name}: ${n} for sale`;
const CSS = `
.bs-agent { position: absolute; z-index: 5; left: 50%; top: calc(64px + env(safe-area-inset-top)); transform: translateX(-50%); width: max-content; max-width: min(460px, calc(100% - 24px)); box-sizing: border-box; display: flex; align-items: center; gap: 12px; padding: 9px 9px 9px 14px; border-radius: 18px; background: rgba(18, 24, 32, 0.95); color: #fff; pointer-events: auto; font: 500 0.92rem/1.3 var(--ui, system-ui, sans-serif); box-shadow: 0 8px 28px rgba(0, 0, 0, 0.35); }
.bs-agent svg { flex: none; width: 22px; height: 28px; } .bs-agent b { display: block; font-weight: 800; font-size: 1.02rem; } .bs-agent small { display: block; color: #c9d3de; font-size: 0.82rem; }
@media (pointer: coarse) { .bs-agent { top: calc(106px + env(safe-area-inset-top)); } } @media (max-height: 520px) { .bs-agent { top: calc(54px + env(safe-area-inset-top)); max-width: min(420px, calc(100% - 330px)); } }
body:has(.bs-agent) .inv-embed-labels { display: none; }
.bs-agent button { flex: none; width: 44px; height: 44px; border: 0; border-radius: 50%; background: rgba(255, 255, 255, 0.14); color: #fff; font: 700 1.4rem/1 var(--ui, system-ui, sans-serif); cursor: pointer; } .bs-agent button:focus-visible { outline: 3px solid #ffd257; outline-offset: 2px; }`;

// S: the for sale signs (T.sales); name: whose homes; pin: draws their pin, for the bar; on: the day the list was read. False if it can't go up just now
export function showAgent({ T, m, S, name, on, pin, root, canvas, fly }) { const F = fly(); if (!F || T.race?.active?.() || T.tag?.active?.()) return false; if (T.walk) T.toMode?.(false); if (T.walk) return false;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }, bar = el("div", "bs-agent"), said = el("span"), x = el("button", "", "\u00d7"), style = el("style", "", CSS);
  const spots = S.just(name, () => { bar.remove(); style.remove(); T.whatson?.rest?.(false); }); if (!spots.length) return false; T.whatson?.rest?.(true);
  x.type = "button"; x.setAttribute("aria-label", `Stop showing only ${name}'s homes`); x.addEventListener("click", e => { e.stopPropagation(); S.just(); }); const small = el("small"); said.append(el("b", "", words(spots.length, name)), small); bar.setAttribute("role", "status"); bar.append(pin(), said, x); document.head.append(style); root.append(bar);
  const say = out => { small.textContent = `${spots.length === 1 ? "Tap the pin" : "Tap a pin"} for its listing.${out ? ` ${out} of them ${out === 1 ? "is" : "are"} further out.` : ""} Checked ${on.replace(/ \d{4}$/, "")}.`; }; say(0);
  // (under the bar and over the sticks, with a pin's width to spare all round)
  const r = canvas.getBoundingClientRect(), side = 52 / r.width, top = bar.getBoundingClientRect().bottom - r.top + 34, joys = [...document.querySelectorAll(".bs-joy")].map(e => e.getBoundingClientRect()).filter(q => q.width).map(q => r.bottom - q.top), low = Math.min(Math.max(40, ...joys), r.height * .3);
  const v = view(spots, { fov: m.fov ? m.fov() : 60, aspect: r.width / r.height, box: [side - 1, 1 - side, 2 * low / r.height - 1, 1 - 2 * Math.min(top, r.height * .4) / r.height], ceil: (F.ceil || 4000) - 100 }); say(v.out);
  T.tween = { a: { x: F.pos.x, y: F.pos.y, z: F.pos.z, yaw: F.yaw, pitch: F.pitch }, b: { x: v.x, y: v.y, z: v.z, yaw: v.yaw, pitch: v.pitch }, t0: performance.now(), ms: matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 1900 }; return true; }
