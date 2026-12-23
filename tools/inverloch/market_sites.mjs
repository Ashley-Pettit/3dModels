// Where the Glade's market stalls stand, from the stall finder's own numbers (Ash, 23 December 2026: "try to position the stalls more
// accurately for market day"). github.com/Ashley-Pettit/inverloch-market measures all 65 sites peg to peg off the Lions' August 2026 drone
// map, and its site survey pins that map to the ground by GPS (`geo` in src/data/market.json). This writes them out in Explore's metres.
// Run it again after a new survey or a new site map:
//   node tools/inverloch/market_sites.mjs path/to/inverloch-market/src/data/market.json
import { readFileSync, writeFileSync } from 'node:fs';

const from = process.argv[2];
if (!from) { console.error('Which market.json?'); process.exit(2); }
const { geo, stalls } = JSON.parse(readFileSync(from, 'utf8')), DEG = Math.PI / 180;
// the site map's metres (u right, v up the page) to east and north of the survey's point, as the stall finder's model.js does it
const c = Math.cos(geo.bearing * DEG), s = Math.sin(geo.bearing * DEG);
const east = (u, v) => (u - geo.anchorU) * c + (v - geo.anchorV) * s, north = (u, v) => -(u - geo.anchorU) * s + (v - geo.anchorV) * c;
const p = geo.lat * DEG;
const mLat = 111132.92 - 559.82 * Math.cos(2 * p) + 1.175 * Math.cos(4 * p) - .0023 * Math.cos(6 * p);
const mLon = 111412.84 * Math.cos(p) - 93.5 * Math.cos(3 * p) + .118 * Math.cos(5 * p);
// Explore's own origin and metres per degree (town.json's meta)
const { origin, metresPerDegree } = JSON.parse(readFileSync(new URL('../../town3d/town.json', import.meta.url), 'utf8')).meta;
const explore = (u, v) => [(geo.lon + east(u, v) / mLon - origin[0]) * metresPerDegree[0], -(geo.lat + north(u, v) / mLat - origin[1]) * metresPerDegree[1]];

const rows = stalls.map(q => {
  const [x, z] = explore(q.u, q.v), f = q.face * DEG, [fx, fz] = explore(q.u + Math.sin(f), q.v + Math.cos(f));
  return [+q.id, +x.toFixed(2), +z.toFixed(2), +Math.atan2(x - fx, z - fz).toFixed(3), q.w];
}).sort((a, b) => a[0] - b[0]);
if (rows.length !== 65 || rows.some(r => r.some(v => !Number.isFinite(v)))) { console.error('That is not the 65 sites'); process.exit(1); }

writeFileSync(new URL('../../town3d/glade-market-data.mjs', import.meta.url), `// Made by tools/inverloch/market_sites.mjs from the stall finder's market.json (Ashley-Pettit/inverloch-market): change it there, not here.
// Every site on the Lions' August 2026 map, measured peg to peg and placed by the GPS survey${geo.surveyed ? '' : ' (not surveyed yet)'}.
// [site number, x, z (the middle of the site, Explore metres), yaw (its customers are on local -Z), width along the painted line]
export const siteDepth = ${stalls[0].d};
export const marketSites = [
${rows.map(r => `  [${r.join(', ')}],`).join('\n')}
];
`);
console.log(`${rows.length} sites written`);
