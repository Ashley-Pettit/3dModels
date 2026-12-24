// Draws Hey Moorooka's icons: the vet's sign as you see it from the road, with an M and a couple of cow patches, on the MOOROOKA pylon's brick orange.
//   node moorooka-ai/icons/make.cjs      (needs playwright; the header and the browser tab use the same shapes without the patches, in app.html)
const { chromium } = require('playwright'), path = require('path');
const M = 'M40 0V660H283L418 191H420L552 660H782V0H632V497H630L481 0H339L192 497H190V0Z';   // Bricolage Grotesque, extra bold
const sign = cow => '<path d="M11 28h6v60h-6zM46 20h7v68h-7z" fill="#7E2A12"/><path d="M4.5 19 59.5 7V48.5L4.5 49.5Z" fill="#FFF9EC"/>'
  + (cow ? '<path d="M41 11C41 16 45.5 15 49 14.5S52.5 20.5 55.5 21 59.5 19.5 59.5 19.5V7ZM4.5 38.5C9 36.5 13 39 13 43S16 47 16.5 49.3L4.5 49.5Z" fill="#1C1917"/>' : '')
  + '<path transform="translate(30.5 31.5) skewY(-6) scale(.03636 -.03636) translate(-411 -330)" d="' + M + '" fill="#C4451F"/>';
// file, size, corner radius (iOS and Android round their own), how much of the square the sign fills, patches
const ALL = [['favicon-64.png', 64, 13, 1, 0], ['icon-180.png', 180, 0, .92, 1], ['icon-192.png', 192, 14, 1, 1], ['icon-512.png', 512, 14, 1, 1], ['maskable-512.png', 512, 0, .74, 1]];
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), p = await b.newPage();
  for (const [f, z, rx, k, cow] of ALL) {
    await p.setViewportSize({ width: z, height: z });
    await p.setContent('<body style="margin:0;background:none"><svg style="display:block" width="' + z + '" height="' + z + '" viewBox="0 0 64 64"><clipPath id="c"><rect width="64" height="64" rx="' + rx + '"/></clipPath><g clip-path="url(#c)"><rect width="64" height="64" fill="#C4451F"/><g transform="translate(32 32) scale(' + k + ') translate(-32 -32)">' + sign(cow) + '</g></g></svg>');
    await p.screenshot({ path: path.join(__dirname, f), omitBackground: true });
  }
  await b.close();
})();
