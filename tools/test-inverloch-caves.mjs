// Exercise the coast on the two terrain grids used by Inverloch.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { THREE, inside, toLine } from "./inverloch/places-stub.mjs";
import { WEST } from "./inverloch/land.mjs";
import { fights } from "./flicker/planes.mjs";
import { CAVES, installCoast } from "../town3d/inverloch-coast.mjs";

const jump = JSON.parse(readFileSync(new URL("../new-to-check/the-caves.json", import.meta.url))).inv;
const build = groundAt => {
  const walls = [], parts = [], create = document.createElement;
  const drawing = create().getContext("2d");
  const ctx = new Proxy({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) },
    { get: (t, k) => t[k] ?? drawing[k] });
  document.createElement = () => ({ getContext: () => ctx });
  try {
    installCoast(THREE, { groundAt, addParts: p => parts.push(...p) }, { grid: { polygon: p => walls.push(p) } });
  } finally { document.createElement = create; }
  const room = (x, z) => Math.min(...walls.map(w => inside(w, x, z) ? 0 : toLine([...w, w[0]], x, z)));
  return { room, rock: parts.find(p => p.map && p.positions.length > 1000) };
};

// Intersect a vertical line with the mesh. A clear collision grid alone doesn't
// tell us whether a visitor will walk into rock or through a hole in the roof.
function heights(P, x, z) {
  const hits = [];
  for (let i = 0; i < P.length; i += 9) {
    const dx = x - P[i], dz = z - P[i + 2], ux = P[i + 3] - P[i], uz = P[i + 5] - P[i + 2];
    const vx = P[i + 6] - P[i], vz = P[i + 8] - P[i + 2], det = ux * vz - uz * vx;
    if (Math.abs(det) < 1e-8) continue;
    const a = (dx * vz - dz * vx) / det, b = (dz * ux - dx * uz) / det;
    if (a >= 0 && b >= 0 && a + b <= 1) hits.push((1 - a - b) * P[i + 1] + a * P[i + 4] + b * P[i + 7]);
  }
  return hits;
}

for (const [name, land] of Object.entries(WEST)) {
  const { room, rock } = build(land);
  test(name + " | all four caves have a clear approach, solid sides and a roof above head height", () => {
    assert.equal(CAVES.length, 4);
    for (const [i, { at: [x, z], w }] of CAVES.entries()) {
      const at = (out, across = 0) => i < 2 ? [x + across, z + out] : [x + out, z + across];
      for (const side of [-.45, 0, .45]) {
        for (let out = 2.8; out <= 11; out += .25) {
          const p = at(out, side), h = heights(rock.positions, ...p).map(y => y - land(...p));
          assert.ok(room(...p) > .4, "blocked at " + p);
          assert.ok(!h.some(y => y > .49 && y < 2), "low clearance at " + p);
          if (out < 5.7) assert.ok(h.some(y => y >= 2 && y < 9), "no roof at " + p);
        }
      }
      assert.ok(room(...at(1)) < .35, "no back wall at " + i);
      for (const s of [-1, 1]) assert.ok(room(...at(3, s * w * .63)) < .35, "open side at " + i);
    }
    const [, , x, z, yaw] = jump, [tx, tz] = CAVES[2].at;
    assert.ok(room(x, z) > 1 && Math.abs(yaw - Math.atan2(x - tx - 8, z - tz)) < .13);
  });
  test(name + " | no overlapping faces, one small tile and fewer triangles than the original 8,946", () => {
    assert.deepEqual(fights([rock]), []);
    assert.ok(rock.positions.length / 9 <= 6500);
    assert.equal(rock.colors.length, rock.positions.length);
    assert.equal(rock.uvs.length, rock.positions.length / 3 * 2);
    assert.ok([rock.positions, rock.colors, rock.uvs].every(a => a.every(Number.isFinite)));
    assert.ok(rock.map.width * rock.map.height <= 32768);
  });
}
