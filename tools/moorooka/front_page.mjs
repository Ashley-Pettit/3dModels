// Moorooka Prime's front page: /moorooka-prime/, the page for people who don't know what this is yet, and for Google (Ash, 27 December 2026: "Help more people find moorooka prime"). The town's own
// page is 4.5 MB of game, and Google reads the first 2 MB of a page, so all it ever saw was the loading screen. This is a small one, in plain words, with a way in to the town from every line of it.
//   node tools/moorooka/front_page.mjs            writes local/moo/front/page.html, which build.py puts at /moorooka-prime/
// Nothing on it is written twice: the things to do and the places are the signs' (town3d/moorooka-prime-menu.mjs, moorooka-landmarks.mjs), where you stand is theirs too, and the streets are
// local/moo/streets.json (street_spots.cjs). Run it after changing any of those (its test says when). Its pictures: front_pictures.cjs. Its poster: tools/front_poster.cjs.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { FUN, PLACES, GROUPS, TOWN } from "../../town3d/moorooka-prime-menu.mjs";
import { place } from "../../town3d/inverloch-prime-menu.mjs";

export const HOME = "https://moorooka.prime3d.au/", PAGE = `${HOME}moorooka-prime/`;
const at = p => new URL(`../../${p}`, import.meta.url), read = p => readFileSync(at(p), "utf8"), hash = p => existsSync(at(p)) ? createHash("sha1").update(readFileSync(at(p))).digest("hex").slice(0, 8) : "0";
export const TITLE = "Moorooka Prime: walk around Moorooka in 3D, free";
export const ABOUT = "Moorooka rebuilt in 3D, in your browser. Walk down Beaudesert Road, find your own street, ride a motorbike or be a bin chicken. Free, nothing to install.";
const e = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), T3 = "../town3d/moorooka/", GO = "../moorooka/explore/", there = a => `${GO}?at=${a.map(v => +v.toFixed(3)).join(",")}`;

// what schema.org calls it, for Google and the rest: the town's own page has the same (build.py)
export const DATA = { "@context": "https://schema.org", "@graph": [
  { "@type": "WebSite", "@id": `${HOME}#site`, name: "Moorooka Prime", url: HOME, inLanguage: "en-AU" },
  { "@type": ["WebApplication", "VideoGame"], "@id": `${HOME}#town`, name: "Moorooka Prime", url: HOME, description: ABOUT, image: `${HOME}moorooka/explore/explore-share.jpg`, inLanguage: "en-AU", applicationCategory: "GameApplication", operatingSystem: "Any", browserRequirements: "A browser with WebGL", gamePlatform: "Web browser", playMode: ["SinglePlayer", "MultiPlayer"], isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "AUD" },
    about: { "@type": "Place", name: "Moorooka", address: { "@type": "PostalAddress", addressLocality: "Moorooka", addressRegion: "QLD", postalCode: "4105", addressCountry: "AU" }, geo: { "@type": "GeoCoordinates", latitude: -27.5346, longitude: 153.0258 }, sameAs: "https://en.wikipedia.org/wiki/Moorooka,_Queensland" } }] };

// the places' words are written for somebody standing in front of them. These are the few that read oddly on a page
const HERE = [["and here you can write the next one: press it.", "and in here you can write the next one."], ["Press a shop for what it does and when it's open.", "Press any shop in there for what it does and when it's open."], ["You're on Dickebusch Street. There are ten houses along it,", "Dickebusch Street has ten houses along it,"]];
const words = s => { for (const [a, b] of HERE) s = s.replace(a, b); return s; };
// "one, two and three", and the same place twice is one name with two links
const and = L => L.length > 1 ? `${L.slice(0, -1).join(", ")} and ${L.at(-1)}` : L[0] || "";
const from = src => { const M = new Map(); for (const [n, u] of src) M.set(n, [...M.get(n) || [], u]); return and([...M].map(([n, L]) => L.length > 1 ? `${e(n)} (${and(L.map((u, i) => `<a href="${e(u)}" rel="noopener">page ${i + 1}</a>`))})` : `<a href="${e(L[0])}" rel="noopener">${e(n)}</a>`)); };

export function page() {
  const app = read("app.html"), a0 = app.indexOf("  const START_SPOTS = {"), spots = new Function(app.slice(a0, app.indexOf("]]] };", app.indexOf("moo: [", a0)) + 6) + "\nreturn START_SPOTS;")().moo;
  const streets = JSON.parse(read("local/moo/streets.json")).streets, vet = JSON.parse(read("local/moo/places.json")).places.find(p => p.slug === "moorooka-vet").at, here = streets.filter(s => !s.out), near = streets.filter(s => s.out);
  const blade = s => `<li><a class="blade" href="${e(there([...s.at, .02]))}">${e(s.n.replace(/^MacKie/, "Mackie"))}</a></li>`;  // (the map's own spelling of that one is wrong)
  const fun = FUN.map(f => `<li><img src="${T3}prime/${f.id}.webp?v=${f.v || 1}" width="360" height="240" alt="" loading="lazy" decoding="async"><b>${e(f.n)}</b><span>${e(f.t)}</span></li>`).join("\n");
  const spot = p => { const go = there(p.at || vet); return `<article id="${p.id}">
<a class="pic" href="${e(go)}" tabindex="-1" aria-hidden="true"><img src="${T3}prime/${p.id}-l.webp?v=${p.v || 1}" width="720" height="480" alt="${e(`${p.n} in Moorooka Prime`)}" loading="lazy" decoding="async"></a>
<div><h4>${e(p.n)}</h4><p class="k">${e(p.k)}</p>
${p.t.map(s => `<p>${e(words(s))}</p>`).join("\n")}
<p class="go"><a href="${e(go)}">Stand here in 3D<span class="vh">: ${e(p.n)}</span></a></p>${p.src.length ? `
<p class="src">From ${from(p.src)}.</p>` : ""}</div>
</article>`; };
  const all = PLACES.map(p => place(p, spots, TOWN)); for (const [a] of HERE) if (!all.some(p => p.t.some(s => s.includes(a)))) throw new Error(`The places don't say "${a}" any more: look at HERE in front_page.mjs`);
  const areas = GROUPS.map((n, g) => `<h3>${e(n)}</h3>\n${all.filter(p => p.g === g).map(spot).join("\n")}`).join("\n");
  const sign = `sign.webp?v=${hash("local/moo/front/sign.webp")}`, card = `${HOME}moorooka/explore/explore-share.jpg?v=${hash("local/moo/explore-share.jpg")}`, alt = "A vet's sign beside the road in Moorooka Prime. It says: What do you call Moorooka in 3D? Moorooka Prime.";
  return `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${e(TITLE)}</title>
<meta name="description" content="${e(ABOUT)}">
<link rel="canonical" href="${PAGE}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Moorooka Prime">
<meta property="og:locale" content="en_AU">
<meta property="og:title" content="${e(TITLE)}">
<meta property="og:description" content="${e(ABOUT)}">
<meta property="og:url" content="${PAGE}">
<meta property="og:image" content="${card}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${e(alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#5594d6">
<meta name="an-commit" content="__COMMIT__">
<link rel="icon" type="image/png" href="${GO}explore-icon.png?v=3">
<link rel="apple-touch-icon" href="${GO}explore-icon.png?v=3">
<link rel="preload" as="font" type="font/woff2" href="bricolage.woff2" crossorigin>
<link rel="preload" as="image" href="${sign}" type="image/webp">
<script type="application/ld+json">${JSON.stringify(DATA).replace(/</g, "\\u003c")}</script>
<style>
@font-face{font-family:Bricolage;src:url(bricolage.woff2) format("woff2");font-weight:200 800;font-display:swap}
:root{--sky:#5594d6;--low:#a9c8ec;--ink:#14202e;--soft:#4b5866;--green:#0e5f3f;--wash:#eaf2fb;--line:#d5e0ec;color-scheme:light}
*{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:#fff;color:var(--ink);font:400 1.0625rem/1.55 Bricolage,system-ui,-apple-system,"Segoe UI",sans-serif}
h1,h2,h3,h4,p,ul,dl,dd{margin:0;padding:0}ul{list-style:none}img{display:block;max-width:100%;height:auto}
a{color:var(--green)}:focus-visible{outline:3px solid #f2a900;outline-offset:3px;border-radius:4px}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.in{width:min(68rem,100%);margin:0 auto;padding:0 max(20px,env(safe-area-inset-right)) 0 max(20px,env(safe-area-inset-left))}
/* the sign by the road: the words sit in its sky */
.top{position:relative;background:linear-gradient(var(--sky),var(--low));overflow:hidden}
.top .sign{width:100%;aspect-ratio:1000/1700;object-fit:cover;object-position:50% 100%}
.say{position:absolute;inset:0 0 auto;padding-top:calc(26px + env(safe-area-inset-top))}
h1{font-size:clamp(2.9rem,14.2vw,4.6rem);line-height:.9;font-weight:800;letter-spacing:-.045em}
.lead{margin-top:14px;font-size:clamp(1.09rem,4.9vw,1.3rem);line-height:1.36;font-weight:500;max-width:27em;text-wrap:pretty}
.act{display:grid;gap:12px;padding:20px 0 26px;background:#2f343b}
.act .in{display:grid;gap:12px}
.btn{display:flex;align-items:center;justify-content:center;min-height:56px;padding:10px 26px;border:0;border-radius:10px;font:700 1.14rem/1.2 Bricolage,system-ui,sans-serif;text-decoration:none;cursor:pointer;background:var(--green);color:#fff}
.btn.lit{background:#f7f4e6;color:var(--ink)}.btn.out{background:transparent;color:#fff;box-shadow:inset 0 0 0 2px rgba(255,255,255,.75)}
.act p{color:#dfe5ec;font-size:.98rem;line-height:1.45}
section{padding:52px 0}section.wash{background:var(--wash)}
h2{font-size:clamp(2rem,8.4vw,2.9rem);line-height:1;font-weight:800;letter-spacing:-.035em;text-wrap:balance}
h2+p{margin-top:12px;max-width:38em;color:var(--soft)}
/* find your street */
.find{margin-top:22px}.find label{display:block;font-weight:700;margin-bottom:8px}
.find input{width:100%;max-width:30rem;min-height:56px;padding:10px 16px;border:2px solid var(--ink);border-radius:10px;background:#fff;color:var(--ink);font:500 1.2rem/1.2 Bricolage,system-ui,sans-serif}
.blades{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
.blade{display:flex;align-items:center;min-height:44px;padding:6px 15px 7px;border-radius:7px;background:var(--green);color:#fff;font-weight:650;letter-spacing:.005em;text-decoration:none;box-shadow:inset 0 0 0 2px var(--green),inset 0 0 0 3.5px rgba(255,255,255,.92)}
.blade:hover{background:#0b4c32}.none{margin-top:16px;max-width:34em}
details{margin-top:18px}summary{display:inline-flex;align-items:center;min-height:44px;cursor:pointer;font-weight:700;color:var(--green);text-decoration:underline;text-underline-offset:3px}summary::-webkit-details-marker{display:none}
details p{margin-top:18px;font-weight:700}
/* things to do: a shelf on a phone, a grid on anything wider */
.fun{display:grid;grid-auto-flow:column;grid-auto-columns:min(62vw,250px);gap:16px;margin:24px -20px 0;padding:0 20px 8px;overflow-x:auto;scroll-snap-type:x proximity;scroll-padding:0 20px;-webkit-overflow-scrolling:touch}
.fun li{scroll-snap-align:start}.fun img{border-radius:12px;width:100%}.fun b{display:block;margin-top:10px;font-size:1.12rem;line-height:1.2;letter-spacing:-.01em}.fun span{display:block;margin-top:4px;color:var(--soft);font-size:.98rem;line-height:1.4}
.after{margin-top:22px}
/* the places */
h3{margin:44px 0 0;padding-top:14px;border-top:3px solid var(--ink);font-size:1.35rem;line-height:1.2;font-weight:750;letter-spacing:-.015em}
article{margin-top:26px;scroll-margin-top:16px}.pic{display:block}.pic img{width:100%;border-radius:12px}
h4{margin-top:14px;font-size:1.55rem;line-height:1.1;font-weight:750;letter-spacing:-.025em}.k{color:var(--soft);font-weight:600;margin-top:3px}
article div p+p{margin-top:10px}.go a{display:inline-flex;align-items:center;min-height:44px;font-weight:700;text-underline-offset:3px}.src{color:var(--soft);font-size:.9rem;line-height:1.4}.src a{color:inherit}
dl{margin-top:22px;max-width:44em}dt{font-weight:750;font-size:1.16rem;line-height:1.25}dd+dt{margin-top:22px}dd{margin-top:5px}
.tell{display:flex;flex-wrap:wrap;gap:12px;margin-top:20px}.tell .btn.two{background:#fff;color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}
footer{padding:34px 0 calc(40px + env(safe-area-inset-bottom));background:#2f343b;color:#dfe5ec;font-size:.95rem}footer a{color:#fff}footer p+p{margin-top:12px}footer .small{color:#b9c3cf;font-size:.86rem;line-height:1.45}
@media (min-width:46rem){.in{width:min(70rem,100%);padding-left:32px;padding-right:32px}
.fun{grid-auto-flow:row;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));grid-auto-columns:auto;gap:28px 20px;overflow:visible;margin:28px 0 0;padding:0}
article{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:28px;align-items:start;margin-top:34px}h4{margin-top:0}section{padding:72px 0}
header{position:relative;display:grid;align-content:center;min-height:min(46rem,92vh);padding:44px calc(44vw + 40px) 44px max(32px,calc((100vw - 70rem)/2 + 32px))}
.top{position:static;background:none;overflow:visible}.top .sign{position:absolute;inset:0 0 auto auto;width:44vw;height:100%;aspect-ratio:auto;object-position:64% 92%}
.say{position:static;width:auto;margin:0;padding:0}h1{font-size:clamp(4rem,8vw,7.2rem)}.lead{font-size:clamp(1.25rem,1.8vw,1.55rem);margin-top:22px;max-width:23em}
.act{background:none;padding:30px 0 0}.act .in{width:auto;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:14px}.act p{color:var(--soft);max-width:30em}
.btn.lit{background:var(--green);color:#fff}.btn.out{color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
@media print{.act,.find,.tell{display:none}}
</style>
</head>
<body>
<header>
<div class="top"><img class="sign" src="${sign}" width="1000" height="1700" alt="${e(alt)}" fetchpriority="high">
<div class="say in"><h1>Moorooka Prime</h1>
<p class="lead">It's Moorooka, rebuilt in 3D. Walk down Beaudesert Road, find your own street, jump on a motorbike, or be a bin chicken.</p></div></div>
<div class="act"><div class="in"><a class="btn lit" href="${GO}">Walk around Moorooka</a><a class="btn out" href="#street">Find your street</a>
<p>Free, with nothing to install. It opens in your browser, on a phone or a computer. About 5 MB the first time.</p></div></div>
</header>
<main>
<section id="street" class="wash"><div class="in"><h2>Find your street</h2>
<p>Type it in, press its sign, and you're standing beside the road.</p>
<div class="find"><label for="q">Street name</label><input id="q" type="search" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="search" placeholder="Kingwell Street">
<ul class="blades" id="hits" aria-live="polite" hidden></ul><p class="none" id="none" hidden>That one isn't in here. It has Moorooka's streets, and the closest ones over the border in Annerley, Yeronga, Tarragindi, Salisbury and Rocklea.</p></div>
<details id="all"><summary>See all ${here.length} Moorooka streets</summary>
<ul class="blades">
${here.map(blade).join("\n")}
</ul>
<p>Next door to Moorooka</p>
<ul class="blades">
${near.map(blade).join("\n")}
</ul></details></div></section>
<section><div class="in"><h2>Things to do in there</h2>
<p>They're all on the purple sign beside the vet, a few steps from where you start. Press it, pick one, and it takes you there.</p>
<ul class="fun">
${fun}
</ul>
<p class="after"><a class="btn" style="display:inline-flex" href="${GO}">Walk around Moorooka</a></p></div></section>
<section class="wash"><div class="in"><h2>${all.length === 20 ? "Twenty" : all.length} places to stop at</h2>
<p>There's a good bit of history in these streets. Under each one is where the story came from.</p>
${areas}
</div></section>
<section><div class="in"><h2>Good to know</h2>
<dl>
<dt>Is my house in it?</dt><dd>Probably. The houses are where they really are, and about the right size, from survey and aerial maps. Most are kept plain, so don't go looking for your curtains.</dd>
<dt>How do I get around?</dt><dd>On a phone, the left stick walks and the right one looks around. On a computer, use the W, A, S and D keys and drag to look, or just click where you want to go.</dd>
<dt>Can other people see me?</dt><dd>If somebody else is in there, they'll see your character and the name you typed in. Make one up. It doesn't need your real name.</dd>
<dt>Something's wrong, or missing</dt><dd>Press the green sign beside the vet and choose Tell the team, or put it on <a href="https://github.com/Ashley-Pettit/3dModels/issues" rel="noopener">the project's page</a>.</dd>
<dt>Whose is it?</dt><dd>It's made by a Moorooka local, and the code is there for anyone to use or add to. It isn't Brisbane City Council's, and it isn't a map to dig, build or plan for floods with.</dd>
</dl></div></section>
<section class="wash"><div class="in"><h2>Tell a neighbour</h2>
<p>Got a shop, a noticeboard or a front fence? The poster has a code on it that people can scan with their phone.</p>
<div class="tell"><button class="btn" id="share" type="button">Share it</button><a class="btn two" href="moorooka-prime-poster.pdf">Print the poster (A4)</a></div></div></section>
</main>
<footer><div class="in"><p><a href="../hey-moorooka/">Hey Moorooka</a> has what's on, local jobs and who does what round here. <a href="https://inverloch.prime3d.au/">Inverloch Prime</a> is a beach town in Victoria, done the same way. The code is <a href="https://github.com/Ashley-Pettit/3dModels" rel="noopener">on GitHub</a>.</p>
<p class="small">Maps: buildings, streets, railway, terrain and imagery \u00a9 State of Queensland, CC BY 4.0. Parks \u00a9 Brisbane City Council, CC BY 4.0. Some newer houses from Microsoft's Global ML Building Footprints, ODbL. Footpaths partly \u00a9 OpenStreetMap contributors, ODbL. <span id="v" hidden></span></p></div></footer>
<script>
(function () {
  var $ = function (i) { return document.getElementById(i); }, q = $("q"), hits = $("hits"), none = $("none"), all = [].slice.call(document.querySelectorAll("#all .blade"));
  // what people really type: "kingwell st", "la monte", "oneil"
  var plain = function (s) { return s.toLowerCase().replace(/['\\u2019.]/g, "").replace(/\\b(st|street)$/, "street").replace(/\\brd$/, "road").replace(/\\bave?$/, "avenue").replace(/\\btce$/, "terrace").replace(/\\bcres$/, "crescent").replace(/\\s+/g, " ").trim(); }, names = all.map(function (a) { return plain(a.textContent); });
  q.addEventListener("input", function () { var v = plain(q.value), got = []; hits.textContent = "";
    if (v) names.forEach(function (n, i) { var k = n.indexOf(v); if (k === 0 || (k > 0 && n[k - 1] === " ")) got.push([k ? 1 : 0, i]); }); got.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    got.slice(0, 12).forEach(function (g) { var li = document.createElement("li"); li.append(all[g[1]].cloneNode(true)); hits.append(li); }); hits.hidden = !got.length; none.hidden = !v || !!got.length; });
  q.addEventListener("keydown", function (e) { if (e.key !== "Enter") return; var a = hits.querySelector("a"); if (a) a.click(); });
  var b = $("share"), url = "${PAGE}"; b.addEventListener("click", function () { var done = function (t) { b.textContent = t; setTimeout(function () { b.textContent = "Share it"; }, 2500); };
    if (navigator.share) navigator.share({ title: "Moorooka Prime", text: "Walk around Moorooka in 3D. Your street's probably in it.", url: url }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { done("Link copied"); }, function () { done(url); }); else done(url); });
  // how you got here, in a word, goes on to the town with you, so Ash can see what's working (usageFrom in app.html: the poster's code ends ?from=poster). "front": you came from somewhere that isn't on its list
  try { var p = new URLSearchParams(location.search), w = (p.get("from") || "").toLowerCase();
    if (!/^[a-z]{2,12}$/.test(w)) w = p.has("fbclid") ? "facebook" : ((/\\/\\/(?:[^\\/]*\\.)?(google|bing|duckduckgo|facebook|messenger|instagram|reddit|chatgpt|perplexity|claude|github)\\.[a-z.]+(?:[\\/:]|$)/i.exec(document.referrer) || [])[1] || "front").toLowerCase();
    [].forEach.call(document.querySelectorAll('a[href^="../moorooka/explore/"]'), function (a) { var u = a.getAttribute("href"); a.setAttribute("href", u + (u.indexOf("?") < 0 ? "?" : "&") + "via=" + w); }); } catch (x) {}
  // (Ash sees which version it is, as he does everywhere else)
  try { if (/^ash(ley)?$/i.test((localStorage.getItem("an-player") || "").trim())) { var v = $("v"); v.textContent = "Version " + document.querySelector('meta[name="an-commit"]').content + "."; v.hidden = false; } } catch (x) {}
})();
</script>
</body>
</html>
`; }

if (process.argv[1] === fileURLToPath(import.meta.url)) { const html = page(); writeFileSync(at("local/moo/front/page.html"), html); console.log(`local/moo/front/page.html: ${Math.round(html.length / 1024)} KB`); }
