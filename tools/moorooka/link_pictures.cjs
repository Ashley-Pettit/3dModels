// Takes the picture for Moorooka's short links (what you see when one's shared), each from the spot its link stands you on, and puts the link in local/moo/places.json, which build.py
// makes the pages from. The list is links.json beside this: change it there, not in places.json. Run it again after changing how a place looks:
//   node tools/moorooka/link_pictures.cjs http://localhost:8765/3dModels                              every link that's in
//   node tools/moorooka/link_pictures.cjs http://localhost:8765/3dModels magic-mile willow-hotel       just these
//   node tools/moorooka/link_pictures.cjs http://localhost:8765/3dModels waiting                      the ones that aren't in yet ("wait" in links.json, which goes as each is taken)
//   node tools/moorooka/link_pictures.cjs words                                                       no pictures and no browser: just the words again, after changing some in links.json
// It leaves out a link that would stand you in a wall, or with something solid within 40 cm: move that one in links.json. QUALITY=medium if High is too much for the machine. How to serve
// a build is at the top of open_town.cjs. Look at each picture before it goes in.
const fs = require("fs"), path = require("path"), { open, near, shoot, ROOT } = require("./open_town.cjs");
const LIST = path.join(__dirname, "links.json"), OUT = path.join(ROOT, "local/moo"), BUILT = path.join(OUT, "places.json"), W = 1200, H = 630, read = f => JSON.parse(fs.readFileSync(f, "utf8"));
const ABOUT = "Short links to places in Moorooka: https://moorooka.prime3d.au/<slug> (also on prime3d.au and GitHub Pages). Written by tools/moorooka/link_pictures.cjs from tools/moorooka/links.json, with each one's picture (places/<slug>.jpg, 1200 x 630, taken from that spot): change it there. at: where to stand and which way to look, in Explore's model metres (x east, z south), yaw and pitch.";
const write = (file, about, places) => fs.writeFileSync(file, `{\n  "about": ${JSON.stringify(about)},\n  "places": [\n${places.map(p => "    { " + Object.entries(p).map(([k, v]) => `${JSON.stringify(k)}: ${Array.isArray(v) ? `[${v.join(", ")}]` : JSON.stringify(v)}`).join(", ") + " }").join(",\n")}\n  ]\n}\n`);
(async () => { const [base, ...want] = process.argv.slice(2), { about, places: all } = read(LIST), put = () => { const now = all.filter(p => !p.wait); write(LIST, about, all); write(BUILT, ABOUT, now); return `${now.length} links in local/moo/places.json`; }; if (base === "words") return console.log(put());
  const take = all.filter(p => want.length ? want.includes(p.slug) || (want.includes("waiting") && p.wait) : !p.wait);
  for (const w of want) if (w !== "waiting" && !all.some(p => p.slug === w)) throw new Error(`${w} isn't in links.json`); if (!take.length) { console.log("nothing to take"); return; }
  const T = await open(base, { quality: process.env.QUALITY || "high", width: W, height: H }), clear = await T.page.evaluate(near, take.map(p => p.at)), walls = await T.page.evaluate(L => L.map(([x, z]) => (BS.town.footWalls?.depth(x, z, 0, 0, .4) || 0) > 0 || !!BS.town.model.solidAt?.(x, z)), take.map(p => p.at)); let bad = 0;
  fs.mkdirSync(path.join(OUT, "places"), { recursive: true });
  for (const [i, p] of take.entries()) { if (walls[i] || clear[i][0] < .4) { bad++; console.log(`LEFT OUT ${p.slug}: ${walls[i] ? "it's in a wall, or within 40 cm of one" : `${clear[i][0]} m from something solid (${clear[i][1]})`}`); continue; }
    const jpg = Buffer.from(await T.page.evaluate(shoot, [p.at, W, H]), "base64"); fs.writeFileSync(path.join(OUT, "places", `${p.slug}.jpg`), jpg); delete p.wait; console.log(`${p.slug}: ${Math.round(jpg.length / 1024)} KB`); }
  await T.close(); console.log(put() + (bad ? `, ${bad} left out` : "")); process.exit(bad ? 1 : 0); })().catch(e => { console.error(String(e)); process.exit(2); });
