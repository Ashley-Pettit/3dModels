// SPDX-License-Identifier: CC-BY-SA-4.0
// 2020 roadside forms, © Grab and KartaView Contributors. See bayview-coach-shelters.md.
const sites = {
  north: { x: -227.09, z: -647.22, angle: .122 },
  south: { x: -212.27, z: -630.70, angle: .122 + Math.PI },
  flag: { x: -222.49, z: -633.74, angle: .122 + Math.PI },
};

export function installBayviewCoachShelters(model, THREE, collision) {
  const matrix = new THREE.Matrix4().elements;
  const opaque = { positions: [], colors: [] };
  const glazing = { positions: [], colors: [] };
  const palette = new Map();
  const solids = [];
  const point = (site, u, v) => {
    const c = Math.cos(site.angle), s = Math.sin(site.angle);
    return [site.x + c * u - s * v, site.z + s * u + c * v];
  };
  const ground = (site, u, v) => model.groundAt(...point(site, u, v));

  function at(site, u, y, v) {
    const [x, z] = point(site, u, v);
    return [x, y, z];
  }

  function quad(a, b, c, d, tint, bucket = opaque) {
    if (!palette.has(tint)) palette.set(tint, new THREE.Color(tint).toArray());
    const rgb = palette.get(tint);
    for (const vertex of [a, b, c, a, c, d]) {
      bucket.positions.push(...vertex);
      bucket.colors.push(...rgb);
    }
  }

  function box(site, u, v, bottom, width, depth, height, tint) {
    const corners = y => [[-1, -1], [1, -1], [1, 1], [-1, 1]]
      .map(([a, b]) => at(site, u + a * width / 2, y, v + b * depth / 2));
    const [a, b, c, d] = corners(bottom), [A, B, C, D] = corners(bottom + height);
    quad(A, D, C, B, tint);
    quad(a, b, c, d, tint);
    quad(a, A, B, b, tint);
    quad(b, B, C, c, tint);
    quad(c, C, D, d, tint);
    quad(d, D, A, a, tint);
  }

  function obstacle(site, u, v, width, depth) {
    solids.push([...point(site, u, v), -site.angle, width, depth]);
  }

  // Only this small boarding surface is drawn. The native road/terrain still owns walking height.
  function apron(site, halfWidth, rear, front, tint) {
    const cols = Math.ceil(halfWidth * 2 / .42), rows = Math.ceil((front - rear) / .42);
    const sample = (i, j) => {
      const u = -halfWidth + i * halfWidth * 2 / cols, v = rear + j * (front - rear) / rows;
      return at(site, u, ground(site, u, v) + .013, v);
    };
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      quad(sample(i, j), sample(i, j + 1), sample(i + 1, j + 1), sample(i + 1, j), tint);
    }
  }

  function upright(site, u, v, top, width, tint) {
    const base = ground(site, u, v) - .035;
    box(site, u, v, base, width, width, top - base, tint);
    obstacle(site, u, v, width, width);
  }

  const north = sites.north, northFloor = ground(north, 0, 0);
  const black = 0x2d3434, pale = 0xc9c8bb, top = northFloor + 2.37;
  apron(north, 2.48, -1.20, 1.94, 0xbdb8a8);
  box(north, 0, 0, top - .10, 4.36, 1.91, .14, black);
  for (const u of [-1.94, 1.94]) for (const v of [-.79, .74]) upright(north, u, v, top, .075, black);
  // The side screen is transparent in the dated view. Its lower and upper rails bound the pane.
  const screenX = -1.94, glassLow = northFloor + .27, glassTop = top - .16;
  box(north, screenX, -.025, glassLow, .07, 1.53, .045, black);
  box(north, screenX, -.025, glassTop, .07, 1.53, .045, black);
  quad(at(north, screenX, glassLow, -.76), at(north, screenX, glassTop, -.76),
    at(north, screenX, glassTop, .71), at(north, screenX, glassLow, .71), 0xa6bfc0, glazing);
  obstacle(north, screenX, -.025, .035, 1.48);
  for (const u of [-.91, .91]) box(north, u, -.48, northFloor + .02, .08, .34, .42, black);
  for (let i = 0; i < 4; i++) {
    box(north, 0, -.64 + .095 * i, northFloor + .44, 2.25, .075, .044, pale);
  }
  for (let i = 0; i < 3; i++) box(north, 0, -.73, northFloor + .67 + .095 * i, 2.25, .042, .064, pale);
  obstacle(north, 0, -.49, 2.25, .37);

  const south = sites.south, southFloor = ground(south, 0, 0);
  const sage = 0x7d8b6e, frame = 0x4c574f;
  apron(south, 2.23, -1.22, 1.75, 0xd2cabe);
  const width = 3.42, depth = 1.81, eaves = southFloor + 2.04;
  const roofPoint = (u, i, thickness = 0) => {
    const v = depth * (i / 10 - .5);
    const h = .41 * Math.sin(Math.PI * i / 10);
    return at(south, u, eaves + h + thickness, v);
  };
  for (let i = 0; i < 10; i++) {
    const left = -width / 2, right = width / 2;
    quad(roofPoint(left, i), roofPoint(left, i + 1), roofPoint(right, i + 1), roofPoint(right, i), sage);
    quad(roofPoint(left, i, -.045), roofPoint(right, i, -.045), roofPoint(right, i + 1, -.045), roofPoint(left, i + 1, -.045), frame);
    for (const edge of [left, right]) {
      quad(roofPoint(edge, i), roofPoint(edge, i, -.045), roofPoint(edge, i + 1, -.045), roofPoint(edge, i + 1), frame);
    }
  }
  for (let rib = 0; rib <= 12; rib++) {
    const u = -width / 2 + .025 + rib * (width - .05) / 12;
    for (let i = 0; i < 10; i++) {
      quad(roofPoint(u - .012, i, .009), roofPoint(u - .012, i + 1, .009), roofPoint(u + .012, i + 1, .009), roofPoint(u + .012, i, .009), 0x6a795d);
    }
  }
  function corrugated(a, b, count, tint) {
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
    const sample = i => {
      const ridge = i % 2 ? .022 : -.014;
      const u = a[0] + dx * i / count - dz / len * ridge;
      const v = a[1] + dz * i / count + dx / len * ridge;
      return [at(south, u, ground(south, u, v) + .055, v), at(south, u, eaves - .052, v)];
    };
    for (let i = 0; i < count; i++) {
      const [a, A] = sample(i), [b, B] = sample(i + 1);
      quad(a, b, B, A, i % 2 ? tint : 0x66735f);
      quad(A, B, b, a, i % 2 ? tint : 0x66735f);
    }
  }
  corrugated([-1.58, -.77], [1.58, -.77], 34, sage);
  obstacle(south, 0, -.77, 3.16, .065);
  for (const u of [-1.58, 1.58]) {
    corrugated([u, -.77], [u, .64], 16, sage);
    obstacle(south, u, -.065, .065, 1.41);
    for (const v of [-.77, .64]) upright(south, u, v, eaves, .071, frame);
  }

  const sign = sites.flag, signBase = ground(sign, 0, 0);
  upright(sign, 0, 0, signBase + 2.74, .068, 0xb7bbb7);
  box(sign, 0, .04, signBase + 2.15, .31, .035, .53, 0xe5e3d6);
  box(sign, 0, .061, signBase + 2.43, .28, .008, .20, 0x4e6c88);

  const part = (bucket, material) => ({
    matrix, positions: new Float32Array(bucket.positions), colors: new Float32Array(bucket.colors), ...material,
  });
  model.addParts([part(opaque, { roughness: .87 }), part(glazing, { roughness: .27, opacity: .22, doubleSide: true })]);
  for (const entry of solids) collision.worldBox(...entry);
  return { triangles: (opaque.positions.length + glazing.positions.length) / 9, solids: solids.length };
}
