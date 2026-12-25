// The sticks against what an iPhone can send them (23 December 2026): wrong lifts, late hand-backs, missed lifts, a second finger, and that nothing is
// shown and the log is only posted once the app is put away. It lifts the stick code out of app.html into a bare page, so it needs no build and no town:
//   node tools/sticks/real-fingers.js
// It can't show that an iPhone holds the stick: only Ash's phone can (CLAUDE.md, "Explore's touch sticks").
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/npm-tools/node_modules/playwright'); }
const app = fs.readFileSync(path.join(__dirname, '../../app.html'), 'utf8');
const a = app.indexOf('    const STICK_KEEP = '), end = 'Object.entries(F.stickDoc).forEach(([k, f]) => document.addEventListener(k, f, { capture: true, passive: true }));', b = app.indexOf(end, a) + end.length;
if (a < 0 || b < a) throw new Error("the stick code isn't where it was in app.html");
const html = `<!doctype html><meta name=viewport content="width=device-width"><style>body{margin:0}#bsGl{position:fixed;inset:0}.bs-joy{position:fixed;bottom:40px;width:120px;height:120px}#m{left:20px}#l{right:20px}#b{position:fixed;left:60px;bottom:150px}</style>
<div id=bsGl></div><button id=b>Boost</button><div id=bsFly><div class=bs-joy data-joy=move id=m><i></i></div><div class=bs-joy data-joy=look id=l><i></i></div></div><script>
var toasts = 0, posts = [], hid = false; const F = { stick: { x: 0, y: 0 }, lookStick: { x: 0, y: 0 } }, BS = { town: { cfg: { place: "inv" } } }, tip = document.createElement("b"), BS_PASSIVE = true, PAGE_TOWN = null, CRASH_NTFY = "https://log.test/", isAsh = () => true, toast = () => { toasts++; };
window.fetch = (u, o) => { posts.push(JSON.parse(o.body)); return Promise.resolve({ ok: true }); }; Object.defineProperty(document, "hidden", { get: () => hid });
${app.slice(a, b)}
const $ = i => document.getElementById(i), r = $("m").getBoundingClientRect(), q = $("l").getBoundingClientRect(), live = new Map(), w = t => new Promise(k => setTimeout(k, t));
// one event: [[id, dx, dy, on], ...] changed, on a finger list that is what's down (or \`list\`, where the phone has it wrong)
const ev = (type, C, list) => { const T = C.map(([id, dx, dy, on]) => { const look = on === "l" || live.get(id)?.target === $("l"), R = look ? q : r; return new Touch({ identifier: id, target: on ? $(on) : live.get(id).target, clientX: R.left + 60 + dx, clientY: R.top + 60 + dy }); });
  for (const t of T) if (/start|move/.test(type)) live.set(t.identifier, t); else live.delete(t.identifier);
  const all = list ? list.map(i => live.get(i)) : [...live.values()]; for (const g of new Set(T.map(t => t.target))) g.dispatchEvent(new TouchEvent(type, { bubbles: true, changedTouches: T.filter(t => t.target === g), touches: all, targetTouches: all.filter(t => t.target === g) })); };
const on = () => F.joys[0].held() && Math.hypot(F.stick.x, F.stick.y) > .5, off = () => !F.joys[0].held() && !F.stick.x && !F.stick.y, busy = ms => { const t = performance.now(); while (performance.now() - t < ms); }, log = () => (BS.stickLog || []).map(n => n.s + ": " + n.why);
<\/script>`;
const cases = {
  'an ordinary hold and lift lets go at once, and logs nothing': async () => { ev('touchstart', [[1, 0, -40, 'm']]); const h = on(); ev('touchend', [[1, 0, -40]]); return h && off() && !log().length; },
  'cancelled, and given back on the view': async () => { ev('touchstart', [[1, 0, -30, 'm']]); ev('touchmove', [[1, 0, -80]]); ev('touchcancel', [[1, 0, -80]]); await w(30); ev('touchstart', [[2, 0, -80, 'bsGl']]); await w(600); return on(); },
  'the new touch first, then the cancel': async () => { ev('touchstart', [[1, 0, -80, 'm']]); ev('touchstart', [[2, 2, -81, 'bsGl']]); ev('touchcancel', [[1, 0, -80]]); await w(600); const h = on(); ev('touchmove', [[2, 50, 0]]); return h && F.stick.x > .5; },
  '"lifted", and given back on the view 30 ms later': async () => { ev('touchstart', [[1, 0, -30, 'm']]); ev('touchmove', [[1, 0, -80]]); ev('touchend', [[1, 0, -80]]); const gone = off(); await w(30); ev('touchstart', [[2, 0, -80, 'bsGl']]); await w(500); return gone && on() && log().length === 1; },
  '"lifted" with the new touch already down': async () => { ev('touchstart', [[1, 0, -80, 'm']]); ev('touchstart', [[2, 0, -80, 'bsGl']]); ev('touchend', [[1, 0, -80]]); return on(); },
  'cancelled, the page freezes 0.7 s, then given back': async () => { ev('touchstart', [[1, 0, -80, 'm']]); ev('touchcancel', [[1, 0, -80]]); busy(700); await w(60); ev('touchstart', [[2, 0, -80, 'bsGl']]); await w(600); return on(); },
  'a 2 s freeze: let go, then taken back when the touch is read': async () => { ev('touchstart', [[1, 0, -80, 'm']]); ev('touchcancel', [[1, 0, -80]]); busy(2000); await w(200); ev('touchstart', [[2, 0, -80, 'bsGl']]); await w(500); return on(); },
  'cancelled for good: lets go after 0.4 s, and says so in the log': async () => { ev('touchstart', [[1, 0, -40, 'm']]); ev('touchcancel', [[1, 0, -40]]); await w(250); const h = on(); await w(350); return h && off() && /let go: the phone cancelled/.test(log()[0]); },
  'a lift that never came: the next thumb on the stick works straight away': async () => { ev('touchstart', [[1, 0, -45, 'm']]); live.clear(); ev('touchstart', [[2, 0, 45, 'm']]); return on() && F.stick.y < -.5; },
  'a lift that never came, seen by the other thumb: lets go by itself': async () => { ev('touchstart', [[1, 0, -45, 'm']]); live.clear(); ev('touchstart', [[2, 0, 0, 'l']]); await w(650); return off() && F.joys[1].held(); },
  'left off one list by mistake: nothing happens': async () => { ev('touchstart', [[1, 0, -45, 'm'], [2, 30, 0, 'l']]); ev('touchmove', [[2, 32, 0]], [2]); await w(60); ev('touchmove', [[2, 34, 0]]); await w(600); return on() && !log().length; },
  'a second finger beside a held thumb comes and goes: the thumb keeps the stick': async () => { ev('touchstart', [[1, 0, -40, 'm']]); ev('touchstart', [[2, 20, -40, 'bsGl']]); await w(50); ev('touchend', [[2, 20, -40]]); await w(500); const h = on(); ev('touchmove', [[1, 50, 0]]); return h && F.stick.x > .5; },
  'a tap on a button beside the thumb never takes the stick': async () => { ev('touchstart', [[1, 0, -70, 'm']]); ev('touchcancel', [[1, 0, -70]]); ev('touchstart', [[2, 0, -75, 'b']]); await w(600); return off(); },
  'both thumbs cancelled at once, both given back': async () => { ev('touchstart', [[1, 0, -40, 'm'], [2, -40, 0, 'l']]); ev('touchcancel', [[1, 0, -40]], []); ev('touchcancel', [[2, -40, 0]], []); ev('touchstart', [[3, 0, -40, 'm'], [4, -40, 0, 'l']]); await w(600); return on() && F.lookStick.x < -.5 && F.joys[0].has(3) && F.joys[1].has(4); },
  'the other stick\'s thumb is never taken': async () => { ev('touchstart', [[1, 0, -40, 'm'], [2, -40, 0, 'l']]); ev('touchcancel', [[1, 0, -40]]); await w(650); return off() && F.joys[1].has(2); },
  'nothing shown; posted only once the app is put away, with no name in it': async () => { ev('touchstart', [[1, 0, -40, 'm']]); ev('touchcancel', [[1, 0, -40]]); await w(650); const before = posts.length; hid = true; document.dispatchEvent(new Event('visibilitychange')); const p = posts[0]; document.dispatchEvent(new Event('visibilitychange'));
    return !toasts && before === 0 && posts.length === 1 && p.k === 'stick' && p.p === 'inv' && p.log.length === 1 && Object.keys(p).join() === 'k,p,v,q,lifts,log,ua,sw,sh'; },
};
(async () => { const br = await pw.chromium.launch({ executablePath: fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined, args: ['--no-sandbox'] }); let bad = 0;
  for (const [name, f] of Object.entries(cases)) { const c = await br.newContext({ viewport: { width: 395, height: 677 }, hasTouch: true, isMobile: true }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.setContent(html);
    let ok = false; try { ok = await p.evaluate(f); } catch (e) { errs.push(e.message); } if (!ok || errs.length) { bad++; console.log('FAIL', name, errs.join(' | '), await p.evaluate(() => JSON.stringify([F.stick, log(), posts])).catch(() => '')); } else console.log('ok  ', name); await c.close(); }
  await br.close(); console.log(bad ? `${bad} failed` : 'all held'); process.exit(bad ? 1 : 0); })();
