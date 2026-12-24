// The walks inverloch_walks.py can't see, as they're under a roof: through the arcade at 10 A'Beckett Street, round The Larder's courtyard, and along the
// footpath out the front, between the verandah's posts and the trees. In the arcade's own metres (u, w: town3d/inverloch-arcade.mjs). Each takes the place of
// the line in the file whose two ends are nearest its own. Run it after inverloch_walks.py, or after moving anything there; then inverloch_steps.js:
//     node tools/walkers/arcade_line.mjs        # changes town3d/inverloch-walks.json; put the ?v= it prints in app.html
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { at } from "../../town3d/inverloch-arcade.mjs";

// the town centre's metres to the model's (townModelBlock's own sums, from fromLatLon at 0, 0 and 100, 100), in tenths, as the file has them
export const model = ([x, z]) => [Math.round((-196.7827 + x * 1.0013083) * 10), Math.round((-387.4197 + z * 1.0042383) * 10)];
// where they meet; `keep`: other walks end there too, so it stays where the file has it
const MEET = { walkway: [1.2, 16.6], corridors: [-2.66, 20.2], street: [-2.66, 38.17], tables: [-4.5, 13.3] }, KEEP = { carpark: [.05, -.19], inlet: [37.02, 36.59], corner: [-30.98, 38.25] };
export const WALKS = [
  ["walkway", "corridors", [1.2, 17.5], [-1.6, 18.5]], ["walkway", "carpark", [1.2, 10.8], [.55, 8.5], [.55, 1]], ["street", "corridors", [-2.66, 31]],
  ["walkway", "tables", [1.2, 17.9], [-2.66, 18.4], [-2.9, 16], [-4.65, 14.7]],
  ["inlet", "street", [20.9, 36.6], [18.5, 36.9], [17, 37.4], [15.8, 37.45], [9.5, 37.6], [7, 38.12], [5, 38.18]],
  ["street", "corner", [-9, 38.15], [-12.07, 38.2], [-15, 37.75], [-27, 37.45], [-28.8, 37.7]]];

export function lay(d) {
  const read = l => { let x = l[2], z = l[3]; const p = [[x, z]]; for (let i = 4; i < l.length; i += 2) p.push([x += l[i], z += l[i + 1]]); return p; }, far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), spot = n => model(at(...(MEET[n] || KEEP[n])));
  const was = d.lines.map(l => { const p = read(l); return [p[0], p.at(-1)]; });
  for (const [a, b, ...via] of WALKS) {
    const A = spot(a), B = spot(b); let k = -1, turned = false, near = 80;   // (8 m between the two of them, at most)
    was.forEach(([p, q], i) => { for (const back of [false, true]) { const s = back ? far(q, A) + far(p, B) : far(p, A) + far(q, B); if (s < near) { near = s; k = i; turned = back; } } });
    if (k < 0) throw new Error(`no walk from ${a} to ${b}: join one up first`);
    const end = (n, S, i) => n in MEET ? S : was[k][i], pts = [end(a, A, turned ? 1 : 0), ...via.map(p => model(at(...p))), end(b, B, turned ? 0 : 1)]; if (turned) pts.reverse();
    d.lines[k] = [d.lines[k][0], d.lines[k][1], ...pts[0], ...pts.slice(1).flatMap((q, i) => [q[0] - pts[i][0], q[1] - pts[i][1]])];
  }
  return d;
}
if (process.argv[1]?.endsWith("arcade_line.mjs")) {
  const file = new URL("../../town3d/inverloch-walks.json", import.meta.url), text = JSON.stringify(lay(JSON.parse(readFileSync(file, "utf8")))); writeFileSync(file, text);
  console.log(`${WALKS.length} walks; inverloch-walks.json?v=${createHash("sha256").update(text).digest("hex").slice(0, 8)}`);
}
