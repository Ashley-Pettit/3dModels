// Takes the picture behind Inverloch Prime's link preview: the Rotary clock, the war memorial and The Hub, from the car park's side at eye height (Ash, 23 December 2026: "Update the images
// to be of things people will recognise from explore ground level view"). Then tools/share_cards.py puts the name over it:
//   GITHUB_REPOSITORY=Ashley-Pettit/3dModels python3 build.py /tmp/site/3dModels && (cd /tmp/site && python3 -m http.server 8765 --bind 127.0.0.1)
//   node tools/inverloch/share_shot.cjs http://localhost:8765/3dModels && python3 tools/share_cards.py inv
// Look at it, then put Inverloch's `share` in build.py's PRIME up one, or Facebook and Messages go on showing the one they kept.
// With "loading" after the address it takes the loading screen's two pictures instead (town3d/loading/inverloch-wide.webp and -tall.webp: Ash, 29 December 2026, "retake the
// loading image now the area has been fixed up"), from the car park's side, where the clock's face, the memorial and The Hub all show. Then put their new ?v= in app.html:
//   node tools/inverloch/share_shot.cjs http://localhost:8765/3dModels loading && sha256sum town3d/loading/inverloch-*.webp | cut -c1-8
// Since 30 December 2026 the link preview is the torn one, half a real photo (tools/inverloch/torn_card.py), so the first way isn't what's used: it's how to go back to the clock on its own.
// The loading screen's are torn too since that night (torn_card.py loading), so the same goes for "loading".
// CH=/path/to/chrome and THREE_JS=file.js (three.js 0.152), for a machine that needs its own.
const fs = require("fs"), path = require("path"), at = f => path.resolve(__dirname, "../..", f);
// where the camera is and which way it looks, in Explore's model metres (x, z, yaw, pitch), how high it is and how wide its lens is
const SHARE = [["local/inv/explore-shot.jpg", [-191.5, -352.5, -.82, 0, 1.7, 52], 1200, 630, "image/jpeg", .92]];
const LOADING = [["town3d/loading/inverloch-wide.webp", [-191.5, -354, -.83, .02, 1.7, 58], 1600, 1000, "image/webp", .68], ["town3d/loading/inverloch-tall.webp", [-191.5, -352.5, -.87, -.05, 1.7, 72], 900, 1600, "image/webp", .68]];
(async () => { const [base = "http://localhost:8765/3dModels", which] = process.argv.slice(2), SHOTS = which === "loading" ? LOADING : SHARE, AT = SHOTS[0][1], three = process.env.THREE_JS && fs.readFileSync(process.env.THREE_JS);
  const { chromium } = (() => { for (const p of ["playwright", "/opt/npm-tools/node_modules/playwright", "/opt/node22/lib/node_modules/playwright", "/usr/lib/node_modules/playwright"]) try { return require(p); } catch {} throw new Error("needs Playwright: npm i -g playwright, and NODE_PATH=$(npm root -g)"); })();
  const browser = await chromium.launch({ executablePath: process.env.CH || undefined, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), c = await browser.newContext({ viewport: { width: 1200, height: 630 }, serviceWorkers: "block" });
  // (nothing but the page's own files is let through, so nobody in the town sees a tester)
  await c.route("**/*", async r => { const u = r.request().url(); if (/three(\.min)?\.js/.test(u)) return three ? r.fulfill({ body: three, contentType: "text/javascript", headers: { "access-control-allow-origin": "*" } }) : r.continue(); if (!u.startsWith(new URL(base).origin) || u.includes("inverloch-xmas-tree")) return r.abort();  // (these pictures are up all year, so no Christmas tree)
    if (r.request().resourceType() === "document") { const q = await r.fetch(); return r.fulfill({ response: q, body: (await q.text()).replace("const BS = { B: null", "const BS = window.BS = { B: null") }); } return r.continue(); });
  // (as Tom, on High, and no cars moving, so none stops in front, and nobody about)
  await c.addInitScript(() => { window.WebSocket = class { constructor() { throw new Error("no sockets"); } }; try { for (const [k, v] of [["an-player", "Tom"], ["an-player-asked", "1"], ["an-tut", "offered"], ["an3d-ctl", "simple"], ["an3d-off-reset-1", "1"], ["an3d-off", '["traffic"]'], ["an3d-inv-graphics", '{"gv":2,"preset":"high"}']]) localStorage.setItem(k, v); } catch {} });
  await c.addInitScript(() => { globalThis.anNoPeople = () => true; });
  const page = await c.newPage(); page.setDefaultTimeout(900000); page.on("pageerror", e => console.warn("page error:", String(e).slice(0, 200))); await page.goto(`${base}/inverloch/explore/?at=${AT.slice(0, 4)}`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.BS && BS.town?.on && BS.town.model && BS.fly && BS.town.lands && !document.querySelector(".ex-load"), null, { polling: 1000 });
  const pics = await page.evaluate(async shots => { const T = BS.town, { scene: S, camera: C } = T.model.insides(), wait = ms => new Promise(r => setTimeout(r, ms)), L = T.lands; L.list.length = 0; for (let i = 0; i < 14; i++) L.frame(); L.frame = () => {};  // (no "Tap to read" signs in it)
    let R; const was = S.onBeforeRender; await new Promise(ok => { S.onBeforeRender = function (r, ...a) { R = r; ok(); return was.call(this, r, ...a); }; setTimeout(ok, 20000); }); S.onBeforeRender = was; if (!R) throw new Error("nothing's being drawn"); T.walkers?.dispose?.(); T.walkers = null; T.standAt(...shots[0][1].slice(0, 4)); await wait(12000);
    // drawn at twice the size and shrunk, for smoother edges, then lightened as the loading screens' pictures were
    return shots.map(([, [x, z, yaw, pitch, up, fov], W, H, type, q]) => { R.setPixelRatio(1); R.setSize(W * 2, H * 2, false); C.position.set(x, (T.footY?.(x, z) ?? T.model.groundAt(x, z)) + up, z); C.rotation.set(pitch, yaw, 0, "YXZ"); C.fov = fov; C.aspect = W / H; C.updateProjectionMatrix(); C.updateMatrixWorld(true); R.render(S, C);
    const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(R.domElement, 0, 0, W, H); const d = g.getImageData(0, 0, W, H), light = Uint8Array.from({ length: 256 }, (_, i) => Math.round(255 * (i / 255) ** .83)); for (let i = 0; i < d.data.length; i++) if (i % 4 !== 3) d.data[i] = light[d.data[i]];
    g.putImageData(d, 0, 0); return c.toDataURL(type, q); }); }, SHOTS);
  SHOTS.forEach(([f], i) => { fs.writeFileSync(at(f), Buffer.from(pics[i].split(",")[1], "base64")); console.log("wrote", f, fs.statSync(at(f)).size); }); await browser.close(); })().catch(e => { console.error(e); process.exit(2); });
