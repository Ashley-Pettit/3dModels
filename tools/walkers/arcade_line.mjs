// The one walk inverloch_walks.py can't see, as it's under a roof: through the arcade at 10 A'Beckett Street, along the way the arcade itself says (WALK in
// town3d/inverloch-arcade.mjs). It takes the place of whatever line crossed the building there. Run it after inverloch_walks.py, or after moving the arcade:
//     node tools/walkers/arcade_line.mjs        # changes town3d/inverloch-walks.json; put the ?v= it prints in app.html
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { at, WALK } from "../../town3d/inverloch-arcade.mjs";

const file = new URL("../../town3d/inverloch-walks.json", import.meta.url), d = JSON.parse(readFileSync(file));
// the town centre's metres to the model's (townModelBlock's own sums, from fromLatLon at 0, 0 and 100, 100)
export const model = ([x, z]) => [-196.7827 + x * 1.0013083, -387.4197 + z * 1.0042383];
const [, ...rest] = WALK, way = [...rest.slice(0, -1).reverse()].map(p => model(at(...p)));   // from A'Beckett Street back to the car park
const read = l => { let x = l[2], z = l[3]; const p = [[x, z]]; for (let i = 4; i < l.length; i += 2) p.push([x += l[i], z += l[i + 1]]); return p.map(q => q.map(v => v / 10)); };
const [mx, mz] = model(at(0, 18)), k = d.lines.findIndex(l => { const p = read(l); return p.some((q, i) => { if (!i) return false; const [ax, az] = p[i - 1], [bx, bz] = q, t = (mz - az) / (bz - az || 1e-9); return t >= 0 && t <= 1 && Math.abs(ax + (bx - ax) * t - mx) < 6 && Math.hypot(bx - ax, bz - az) > 1; }); });
if (k < 0) throw new Error("no walk crosses the arcade: join one up first");
const l = d.lines[k], p = read(l), ends = [p[0], p.at(-1)], south = ends[0][1] > ends[1][1], out = (south ? [ends[0], model(at(-.85, 37)), ...way, model(at(.35, -1)), ends[1]] : [ends[0], model(at(.35, -1)), ...way.reverse(), model(at(-.85, 37)), ends[1]]).map(q => q.map(v => Math.round(v * 10)));
d.lines[k] = [l[0], l[1], ...out[0], ...out.slice(1).flatMap((q, i) => [q[0] - out[i][0], q[1] - out[i][1]])];
const text = JSON.stringify(d); writeFileSync(file, text); console.log(`line ${k}, ${out.length} points; inverloch-walks.json?v=${createHash("sha256").update(text).digest("hex").slice(0, 8)}`);
