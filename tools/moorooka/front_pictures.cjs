// Takes the pictures on Moorooka Prime's front page (front_page.mjs), its link preview and its poster: the vet's sign from the road, with our own words on it. Only this browser's copy of the
// sign changes: nothing's sent to the real one, which the players write.
//   node tools/moorooka/front_pictures.cjs http://localhost:8765/3dModels                  all three
//   node tools/moorooka/front_pictures.cjs http://localhost:8765/3dModels share            just these (tall, share, poster)
// How to serve a build is at the top of open_town.cjs. Raise SHARE in build.py's PRIME when the link preview changes, or Facebook and Messages go on showing the one they kept.
const fs = require("fs"), path = require("path"), { open, shoot, ROOT } = require("./open_town.cjs"), OUT = path.join(ROOT, "local/moo");
const WORDS = ["WHAT DO YOU CALL", "MOOROOKA IN 3D?", "MOOROOKA PRIME"], look = (x, z, tx, tz) => [x, z, Math.atan2(x - tx, z - tz)];
// [the file, where the camera is and what it looks at, how far up it tips, how high it is, how wide its lens is, the picture's size, its type and how well it's kept]
const SHOTS = {
  tall: ["front/sign.webp", [...look(-212, -463, -223, -460.6), .277, 1.5, 68.5], 1000, 1700, "image/webp", .82],
  share: ["explore-share.jpg", [...look(-210.5, -462.5, -222.8, -457.2), .17, 1.5, 36], 1200, 630, "image/jpeg", .88],
  poster: ["front/poster-sign.jpg", [...look(-212, -463, -223, -461.3), .335, 1.5, 57.5], 1800, 1895, "image/jpeg", .84],
};
(async () => { const [base, ...want] = process.argv.slice(2), T = await open(base, { quality: process.env.QUALITY || "high", width: 1200, height: 800 }); fs.mkdirSync(path.join(OUT, "front"), { recursive: true });
  // (at 8 in the morning, when the sun's on that side of the sign. At midday, when the town opens, it's in its own shade)
  await T.page.evaluate(w => { BS.town.vetJoke.set(w); const t = document.getElementById("bsFlyTime"); t.value = 8 * 60; t.oninput(); }, WORDS);
  for (const [k, [file, at, w, h, type, q]] of Object.entries(SHOTS)) { if (want.length && !want.includes(k)) continue;
    // (drawn twice the size and brought down, so its edges are clean. The people walking by are where they are: take it again if one's in the way)
    const big = await T.page.evaluate(shoot, [at, w * 2, h * 2]), out = await T.page.evaluate(async ([b, w, h, type, q]) => { const im = new Image(); im.src = "data:image/jpeg;base64," + b; await im.decode(); let c = Object.assign(document.createElement("canvas"), { width: w, height: h }), g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, w, h); return c.toDataURL(type, q).split(",")[1]; }, [big, w, h, type, q]);
    const f = Buffer.from(out, "base64"); fs.writeFileSync(path.join(OUT, file), f); console.log(`${file}: ${w} x ${h}, ${Math.round(f.length / 1024)} KB`); }
  await T.close(); process.exit(0); })().catch(e => { console.error(String(e)); process.exit(2); });
