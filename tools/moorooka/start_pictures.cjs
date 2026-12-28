// Takes the pictures for Moorooka's places to start (START_SPOTS in app.html, on the start card and in Settings), each from the spot it starts you on, 360 x 240, into town3d/moorooka/start:
//   node tools/moorooka/start_pictures.cjs http://localhost:8765/3dModels                     all six
//   node tools/moorooka/start_pictures.cjs http://localhost:8765/3dModels moorooka-vet        just that one
// Run it again after changing how a place looks, look at each picture, and raise the ?v= in spotTiles. How to serve a build is at the top of open_town.cjs.
const fs = require("fs"), path = require("path"), { open, near, shoot, ROOT } = require("./open_town.cjs"), OUT = path.join(ROOT, "town3d/moorooka/start"), W = 360, H = 240;
(async () => { const [base, ...want] = process.argv.slice(2), app = fs.readFileSync(path.join(ROOT, "app.html"), "utf8"), i = app.indexOf("  const START_SPOTS = {"), all = new Function(app.slice(i, app.indexOf("]]] };", app.indexOf("moo: [", i)) + 6) + "\nreturn START_SPOTS;")().moo.filter(s => !want.length || want.includes(s[1]));
  const T = await open(base, { quality: "high", width: 1080, height: 720 }), first = await T.page.evaluate(() => { const f = BS.town.firstWalk(); return [f.x, f.z, f.yaw, f.pitch || 0]; }), at = all.map(s => s[2] || first), clear = await T.page.evaluate(near, at); let bad = 0;
  fs.mkdirSync(OUT, { recursive: true });
  for (const [k, s] of all.entries()) { if (clear[k][0] < .4) { bad++; console.log(`${s[1]}: ${clear[k][0]} m from something solid (${clear[k][1]})`); }
    const jpg = await T.page.evaluate(shoot, [at[k], W * 3, H * 3]);  // (three times the size, then made smaller: smoother edges)
    const webp = await T.page.evaluate(async ([b, w, h]) => { const im = new Image(); im.src = "data:image/jpeg;base64," + b; await im.decode(); const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, w, h); return c.toDataURL("image/webp", .8).split(",")[1]; }, [jpg, W, H]);
    fs.writeFileSync(path.join(OUT, `${s[1]}.webp`), Buffer.from(webp, "base64")); console.log(`${s[1]}: ${(Buffer.from(webp, "base64").length / 1024).toFixed(1)} KB, from ${at[k].map(v => +(+v).toFixed(2)).join(", ")}`); }
  await T.close(); console.log(bad ? `${bad} need moving` : "ok"); process.exit(bad ? 1 : 0); })().catch(e => { console.error(e); process.exit(2); });
