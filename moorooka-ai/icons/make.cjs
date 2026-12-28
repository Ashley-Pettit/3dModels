// Draws Hey Moorooka's icons from cow.svg: the cow from the vet sign's joke, with Moorooka's postcode on its ear tag, on yellow.
//   node moorooka-ai/icons/make.cjs      (needs playwright; build.py puts the same cow in the header, the menu and the browser tab)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const cow = fs.readFileSync(path.join(__dirname, 'cow.svg'), 'utf8').match(/<svg[^>]*>([\s\S]*)<\/svg>/)[1];
const tiny = cow.replace(/<path class="num"[\s\S]*?\/>|<g class="stalk">[\s\S]*?<\/g>/g, '');
// file, size, corner radius (iOS and Android round their own), how much of the square the cow fills, which cow
const ALL = [['favicon-64.png', 64, 14, 1, tiny], ['icon-180.png', 180, 0, .95, cow], ['icon-192.png', 192, 14, .95, cow], ['icon-512.png', 512, 14, .95, cow], ['maskable-512.png', 512, 0, .76, cow]];
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), p = await b.newPage();
  for (const [f, z, rx, k, inner] of ALL) {
    await p.setViewportSize({ width: z, height: z });
    await p.setContent('<body style="margin:0;background:none"><svg style="display:block" width="' + z + '" height="' + z + '" viewBox="0 0 64 64"><clipPath id="c"><rect width="64" height="64" rx="' + rx + '"/></clipPath><g clip-path="url(#c)"><rect width="64" height="64" fill="#FFC72E"/><g transform="translate(32 32.5) scale(' + k + ') translate(-32 -32.7)">' + inner + '</g></g></svg>');
    await p.screenshot({ path: path.join(__dirname, f), omitBackground: true });
  }
  await b.close();
})();
