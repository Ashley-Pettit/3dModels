// "Donate to the Lions to get your house upgraded": its outside in the model is made to look like the real one, as a thank you for a donation to the Inverloch Lions (Ash, 30 December 2026: "if people donate to get an upgrade, rather than just donating, how do we know who they are & what property
// they are referring to & how do we let them know it's done? Idea is click on house if within 10m shows this. Build but admin only. In settings: On for all / admin only / off", then "make it more like donate to the lions to get your house upgraded",
// so the donation comes first in the words, and the upgrade's the thank you for it). Inverloch only.
//
// On foot, a tap on any wall of a house 10 m off or closer brings up the offer. How it answers his three questions:
//   which house   The payment reference says so. It's where the middle of the house is, to 2 m, in five letters and numbers, with a sixth that catches a slip in typing it out: "3D K7QF2M SAM". Nothing's looked up or kept
//                 to read one, so a line on the Lions' bank statement is enough by itself (`code`, `read`). Settings, Admin, House upgrades goes to the house for one.
//   who they are  They send Ash an email from their own email app, written for them, with the same reference, their first name, their address and where the house is. So there's somewhere to write back to.
//   it's done     Ash taps the house and presses Mark it done. That copies a message with a link to the house, to paste into a reply to their email, and it's kept for everyone (only the house's code and when), so a note
//                 comes up in the town on the phone or computer that asked. A house that's done isn't offered again.
//
// The donation's a bank transfer on the Lions' own page: no money, card or bank number goes through the town. What's typed here goes in the person's own email and nowhere else; what's kept on their device is the reference,
// their first name and where they stood. The amounts are Rod's, from the Lions' offer (28 December 2026). It isn't in the iPhone app: Apple has its own rules about asking for donations.
// Who gets it is a switch of Ash's (invUpgradesFor in app.html), and this isn't even fetched for anybody who doesn't. The card, and what's a house, are home-claims.mjs's (P.kit). No listener on the view or the sticks, no timer.
import { house } from "./front-doors.mjs?v=3";
import { firstName, OK, TO } from "./home-claims.mjs?v=10";

export const REACH = 10;   // how close you have to be to the wall you tap (m)
export const PAGE = "https://inverlochlions.au/inverloch3d/", PRICES = "$50 for a standard home, or $100 for a larger building";
const KEY = "an3d-upgrades", MOST = 20;

// ---- the reference
const ABC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ", STEP = 2, HALF = 4096, SIDE = 2 * HALF / STEP;  // (no I, L, O or U, which get mixed up with 1 and 0. The town's houses are all within 4,096 m of its middle)
const sum = s => ABC[[...s].reduce((a, c, i) => a + ABC.indexOf(c) * (i + 2), 0) % 31];
export const code = ([x, z]) => { const a = Math.round((x + HALF) / STEP), b = Math.round((z + HALF) / STEP); if (![a, b].every(v => v >= 0 && v < SIDE)) return null; let n = a * SIDE + b, s = ""; for (let i = 0; i < 5; i++) { s = ABC[n % 32] + s; n = Math.floor(n / 32); } return s + sum(s); };
// where a code's house is, or null if it isn't one
export const spot = c => { if (typeof c !== "string" || c.length !== 6 || [...c].some(q => !ABC.includes(q)) || sum(c.slice(0, 5)) !== c[5]) return null; const n = [...c.slice(0, 5)].reduce((a, q) => a * 32 + ABC.indexOf(q), 0), at = [Math.floor(n / SIDE), n % SIDE].map(v => v * STEP - HALF); return n < SIDE * SIDE ? at : null; };
// what goes in the bank's box for a reference. Banks take 18 letters at most, some with nothing but letters, numbers and spaces
export const reference = (c, name = "") => `3D ${c} ${firstName(name).normalize("NFD").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 8)}`.trim();
// the code in whatever a bank or a person made of one: "3dk7qf2msam", "3D-K7QF2M", "Inverloch 3D K7QF2M Sam", or the code alone. null: there isn't one
export const read = typed => { const s = String(typed ?? "").toUpperCase().replace(/[^A-Z0-9]/g, ""), at = [0]; for (let i = s.indexOf("3D"); i >= 0; i = s.indexOf("3D", i + 1)) at.unshift(i + 2); for (const i of at) { const c = s.slice(i, i + 6).replace(/O/g, "0").replace(/[IL]/g, "1"); if (spot(c)) return c; } return null; };
export const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 6;  // (the same house: no two have their middles closer than 7 m)
// somewhere to stand to see the house at x, z: on the edge of the nearest street, facing it, 30 m off at most. [x, z, yaw, pitch]
export const stand = ([x, z], roads = []) => { let best = null; for (const r of roads) { if (r.cls > 5 || r.wd < 3) continue; const p = r.pts; for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], L = dx * dx + dz * dz; if (!L) continue; const t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (z - p[i + 1]) * dz) / L)), a = p[i] + dx * t, b = p[i + 1] + dz * t, d = Math.hypot(a - x, b - z); if (!best || d < best.d) best = { a, b, d, w: r.wd / 2 }; } }
  const [ux, uz, far] = best && best.d > 1 ? [(best.a - x) / best.d, (best.b - z) / best.d, Math.min(30, Math.max(9, best.d - best.w))] : [0, 1, 16]; return [x + ux * far, z + uz * far, Math.atan2(ux, uz), .03]; };

// ---- the words
export const missing = ({ name, where, sure }) => !firstName(name) ? ["name", "Add your first name."] : !/\d/.test(where) || String(where).trim().length < 5 ? ["where", "Add the house number and street."] : !sure ? ["sure", "Tick the box if it's your home."] : null;
export const email = ({ name, where, c, link }) => { const first = firstName(name), place = String(where).replace(/\s+/g, " ").trim(), subject = `House upgrade 3D ${c}: ${place}, Inverloch`, body = ["I'm donating to the Inverloch Lions to get my house in Inverloch Prime upgraded, so it looks like the real one.", "", `Reference: ${reference(c, name)}`, `First name: ${first}`, `Address: ${place}`, ...(link ? [`In the model: ${link}`] : []), "",
  `My donation will have that reference (${PRICES}).`, "", OK, "", "Photos of the front help a lot: please attach one or two.", "Please reply to this email when it's done.", ""].join("\r\n"); return { subject, body, href: `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` }; };
export const finished = link => `Good news: your house in Inverloch Prime now looks like the real one.${link ? `\n\nHave a look: ${link}` : ""}\n\nThank you for donating to the Inverloch Lions. If anything's not right, just reply and we'll fix it.`;

// ---- what's done, from every row kept with the switch: ["done", code, when, 1 or 0 (it was a slip)]. The newest for each counts
export const settle = rows => { const all = new Map(); for (const q of rows) if (Array.isArray(q) && q[0] === "done" && spot(q[1]) && Number.isFinite(q[2]) && !(all.get(q[1])?.[0] > q[2])) all.set(q[1], [q[2], q[3] === 1]); return [...all].filter(q => q[1][1]).map(([c, [t]]) => ({ c, t, at: spot(c) })); };

const CSS = `.bs-home ol { margin: 10px 0 0; padding: 0 0 0 1.3em; } .bs-home li { margin: 0 0 12px; } .bs-home li b { display: block; }
.bs-home .ref { display: flex; align-items: center; gap: 10px; margin: 8px 0 0; padding: 6px 6px 6px 14px; border: 1px solid rgba(255, 255, 255, 0.55); border-radius: 12px; } .bs-home .ref span { flex: 1; min-width: 0; font: 800 1.05rem/1.3 ui-monospace, Menlo, Consolas, monospace; letter-spacing: .03em; user-select: all; -webkit-user-select: all; }
.bs-home .ref button { flex: none; min-height: 44px; padding: 0 16px; border: 0; border-radius: 9px; background: rgba(255, 255, 255, 0.16); color: #fff; font: 700 0.9rem/1 var(--ui, system-ui, sans-serif); cursor: pointer; }
.bs-home a.go { text-align: center; text-decoration: none; display: grid; place-items: center; } .bs-home .boss { margin: 14px 0 0; padding: 2px 0 0; border-top: 1px solid rgba(255, 255, 255, 0.25); } .bs-home a.go:focus-visible { outline: 3px solid #ffd257; outline-offset: 2px; }`;

// claims: T.claims. wall(sx, sy): where on a wall that spot on the screen is, { x, z }, or null. taken(sx, sy): is there something else there to press. rows(): what's kept. boss(): is Admin open here. mark(row): keeps one, true once it's saved. menu(): is there a menu or the loading screen up
export function installUpgrades(T, claims, { fly, wall, taken = () => false, rows = () => [], boss = () => false, mark = async () => false, menu = () => false, store = globalThis.localStorage }) {
  const K = claims.kit, { el, button } = K, P = { on: false, dead: false }, style = el("style", "", CSS); document.head.append(style); let seen = -1, done = [], last = 0;
  const mine = () => { try { const v = JSON.parse(store.getItem(KEY) || "[]"); return Array.isArray(v) ? v.filter(q => q && spot(q.c) && Array.isArray(q.at)) : []; } catch { return []; } }, keep = list => { try { store.setItem(KEY, JSON.stringify(list.slice(-MOST))); } catch {} };
  const finishedAt = at => { const all = rows(); if (all.length !== seen) { seen = all.length; done = settle(all); } return done.find(d => near(d.at, at)) || null; };
  P.allow = on => { if (P.on === !!on) return; P.on = !!on; if (!P.on && claims.open?.up) claims.close(true); };
  // the house at that spot on the screen, if you're close enough: { c: its code, at: its middle }
  const find = (sx, sy) => { const F = fly(); if (P.dead || !P.on || !F || !K.foot() || K.held() || K.playing()) return null; const q = wall(sx, sy); if (!q || Math.hypot(q.x - F.pos.x, q.z - F.pos.z) > REACH) return null;
    const H = K.known(), h = H && house("inv", H, q.x, q.z, { solid: K.full, gone: K.gone }); if (!h?.mid || (h.any && K.others().some(([a, b, far = 16]) => Math.hypot(a - q.x, b - q.z) < far))) return null; const c = code(h.mid); if (!c || (finishedAt(h.mid) && !boss()) || taken(sx, sy)) return null; return { c, at: h.mid }; };
  const link = at => K.link(at.map((v, k) => +v.toFixed(k < 2 ? 1 : 3)).join(",")), here = () => { const F = fly(); return [F.pos.x, F.pos.z, F.yaw, F.pitch || 0]; };
  const copy = (b, words, no) => (navigator.clipboard?.writeText ? navigator.clipboard.writeText(words) : Promise.reject()).then(() => { b.textContent = "Copied"; return true; }, () => { no.textContent = "That didn't copy. Press and hold the words to copy them."; return false; });
  const show = (title, typing, ...kids) => K.show(title, { up: true, typing }, ...kids.filter(Boolean));

  // what only an admin sees, under the rest: the house's reference, and marking it done
  const bossBit = h => { if (!boss()) return null; const box = el("div", "boss"), no = K.bad(), d = finishedAt(h.at), keepIt = async (b, on) => { b.disabled = true; const ok = await mark(["done", d?.c || h.c, Date.now(), on ? 1 : 0]); b.disabled = false; if (!ok) no.textContent = "That didn't save. Check your connection and try again."; return ok; };
    const words = finished(link(here())), again = button("go two", d ? "Copy the message again" : "Mark it done, and copy the message", async b => { const copied = await copy(b, words, no); if (!d && !await keepIt(b, true)) { b.textContent = "Mark it done, and copy the message"; return; } if (d) return; K.toast(copied ? "Done. Paste the message into a reply to their email." : "Marked done.", 4200); P.offer(h); });
    box.append(el("p", "ck", `Only admins see this. Reference: 3D ${d?.c || h.c}.${d ? " Marked done, so it isn't offered to anyone." : " Stand where the house looks its best first: the link in the message opens there."}`), again); if (d) box.append(button("go two", "It isn't done after all", async b => { if (await keepIt(b, false)) P.offer(h); })); box.append(no); return box; };

  P.offer = h => { const was = mine().find(q => near(spot(q.c), h.at)); if (finishedAt(h.at)) return show("This house is done", false, el("p", "", "It's been made to look like the real one."), bossBit(h)); if (was) return P.steps(h, was);
    show("Donate to the Lions to get your house upgraded", false, el("p", "", `Donate ${PRICES}. The money goes straight to the Inverloch Lions, for local groups and projects.`), el("p", "", "As a thank you, we'll upgrade the outside of this house in the model, so it looks like the real one."),
      button("go", "Donate to upgrade my house", () => P.ask(h)), el("p", "ck", "Only for the owner, or with the owner's OK. Kids, ask a parent first."), bossBit(h)); };

  P.ask = h => { const from = here(), [l1, i1] = K.line("Your first name", "input", { type: "text", maxLength: 40, autocomplete: "given-name" }), [l2, i2] = K.line("House number and street", "input", { type: "text", maxLength: 80, autocomplete: "street-address" }), no = K.bad(), sure = el("label", "pick"), tick = el("input"), who = { name: i1, where: i2, sure: tick };
    try { i1.value = firstName(store.getItem("an-player") || ""); } catch {} if (K.mouse()) i1.dataset.first = "1"; tick.type = "checkbox"; sure.append(tick, el("span", "", OK));
    const go = button("go", "Write the email", () => { const v = { name: i1.value, where: i2.value, sure: tick.checked }, q = missing(v); no.textContent = q ? q[1] : ""; if (q) { who[q[0]].focus(); return; } const me = { c: h.c, n: firstName(v.name), at: from.map(n => +n.toFixed(3)) }; keep([...mine().filter(o => !near(spot(o.c), h.at)), me]); P.steps(h, me, email({ ...v, c: h.c, link: link(from) }), true); });
    show("Tell us which house is yours", true, l1, l2, sure, no, go, button("go two", "Back", () => P.offer(h)), el("p", "ck", "This opens your own email app with everything written out. Your address goes in that email and isn't kept or shown in the model.")); };

  // the two things to do. mail: the email, if it's just been written (it isn't kept, as it has their address in it)
  P.steps = (h, me, mail, open) => { const no = K.bad(), list = el("ol"), one = el("li"), two = el("li"), ref = reference(me.c, me.n), box = el("div", "ref"), page = el("a", "go", "Open the Lions' page"); page.href = PAGE; page.target = "_blank"; page.rel = "noopener";
    const send = () => { const a = el("a"); a.href = mail.href; document.body.append(a); a.click(); a.remove(); };
    one.append(el("b", "", "Send us the email"), el("span", "", "It tells us who you are, and it's how we'll let you know. Add a photo or two of the front if you can.")); if (mail) one.append(button("go two", "Open the email again", send), button("go two", "Copy it instead", b => copy(b, `To: ${TO}\n${mail.subject}\n\n${mail.body.replace(/\r/g, "")}`, no)));
    box.append(el("span", "", ref), button("", "Copy", b => copy(b, ref, no))); two.append(el("b", "", "Donate to the Lions"), el("span", "", `It's a bank transfer, ${PRICES}. Use this as the reference, so we know it's for this house:`), box, page); list.append(one, two);
    show("Two steps to go", !!mail, list, no, el("p", "ck", "We'll reply to your email when your house is done, and a note will come up here on this device."), mail ? null : button("go two", "Start again", () => { keep(mine().filter(q => q.c !== me.c)); P.ask(h); }), bossBit(h)); if (open) send(); };

  // a click or a tap, asked last of all (app.html, onWho). over: only looking, for the pointer
  P.over = (sx, sy) => !claims.open?.typing && !!find(sx, sy);
  P.tapAt = (sx, sy) => { if (claims.open?.typing || K.put()) return false; const h = find(sx, sy); if (!h) return false; P.offer(h); return true; };

  // has one you asked for been done? Looked at once a second, and said once, with nothing open and no finger down
  P.frame = () => { const t = performance.now(), F = fly(); if (P.dead || !P.on || t - last < 1000) return; last = t; if (claims.open || !F || !K.foot() || K.held() || F.touches?.size || K.playing() || menu()) return; const list = mine(), q = list.find(q => !q.told && finishedAt(spot(q.c))); if (!q) return;
    q.told = 1; keep(list); show("Your house is done", false, el("p", "", `Good news${q.n ? `, ${q.n}` : ""}: your house now looks like the real one. Thank you for donating to the Inverloch Lions.`), button("go", "Take me there", () => { if (K.goTo?.(q.at) === false) K.toast("Finish the game you're in first."); else claims.close(true); }), button("go two", "Later", () => claims.close(true))); };
  P.dispose = () => { P.dead = true; style.remove(); };
  return P;
}
