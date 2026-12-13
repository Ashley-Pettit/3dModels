// Norman Road as the model stands it, for inv_ground.py --norman: which made-up houses the model leaves out there, and the
// surveyed roofs and hand-built houses in their place. Expects ai-forge checked out beside this repository:
//   npx esbuild norman_export.ts --bundle --platform=node --outfile=/tmp/norman_export.cjs
//   node /tmp/norman_export.cjs town3d/town.json norman.json
import { readFileSync, writeFileSync } from "fs";
import { NORMAN_ROOFS } from "../../../../ai-forge/src/features/inverloch3d/normanSurvey";
import { NORMAN_LEGACY_CONTEXT, normanReplaced } from "../../../../ai-forge/src/features/inverloch3d/designed";
import { NORMAN_13_PARTS } from "../../../../ai-forge/src/features/inverloch3d/norman13";
const town = JSON.parse(readFileSync(process.argv[2], "utf8"));
const H = new Int16Array(Uint8Array.from(Buffer.from(town.houses, "base64")).buffer);
const rep = normanReplaced(town as any);
const replaced: number[] = [];
for (let i = 0; i < H.length; i += 10) if (rep(H[i] / 4, H[i + 1] / 4)) replaced.push(i / 10);
const boxes: number[][] = [];
const parts = [NORMAN_13_PARTS, ...NORMAN_LEGACY_CONTEXT.map((r) => r[1])];
for (const p of parts) for (let i = 0; i + 4 < p.length; i += 5) boxes.push(p.slice(i, i + 5) as number[]);
writeFileSync(process.argv[3], JSON.stringify({ replaced, roofs: NORMAN_ROOFS.map((r) => ({ roof: r.roof, kind: r.kind })), boxes }));
console.log("replaced", replaced.length, "roofs", NORMAN_ROOFS.length, "boxes", boxes.length);
