// Registered to the Microsoft outline and OSM shelter node 1969363648.
// Roof pitch, furniture positions and heights are estimates. See pymble-picnic.md.
const CENTRE = [488.7312905448, -309.199602936];
const UX = .736155, UZ = .676813;
const WIDTH = 9.0778, DEPTH = 5.9928;
const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const TABLES = [[-2.6, .35, true], [2.6, .35, true], [-7.4, 4.5, false], [-8.5, 8, false], [7.3, 3.3, false]];
const POSTS = [-4.1, -1.4, 1.4, 4.1].flatMap(u => [-2.5, 2.5].map(v => [u, v]));
const world = (u, v) => [CENTRE[0] + u * UX - v * UZ, CENTRE[1] + u * UZ + v * UX];
const yaw = -Math.atan2(UZ, UX);

// The active v55 fallback is a closed house at the photographed shelter,
// inside the mapped public park and across the open picnic floor (house slot 6088).
export const clearings = [{ lat: -38.637 + 309.25 / 111008.5, lon: 145.73 + 488.75 / 87072, r: .16 }];

export function installPymblePicnic(THREE, collision) {
  const fitted = new WeakMap();
  for (const [u, v] of POSTS) collision.worldBox(...world(u, v), yaw, .14, .14);
  for (const [u, v] of TABLES) collision.worldBox(...world(u, v), yaw, 1.95, 1.55);
  collision.worldBox(...world(0, .75), yaw, 1.85, .78);

  function install(model) {
    if (fitted.has(model)) return;
    const positions = [], colors = [], roof = [], uvs = [];
    const palette = new Map();
    const tint = hex => {
      if (!palette.has(hex)) palette.set(hex, new THREE.Color(hex).toArray());
      return palette.get(hex);
    };
    const point = (u, v, y) => { const [x, z] = world(u, v); return [x, y, z]; };
    const ground = (u, v) => model.groundAt(...world(u, v));
    let level = -Infinity;
    for (let u = -4.3; u <= 4.3; u += .43) for (let v = -2.75; v <= 2.75; v += .55)
      level = Math.max(level, ground(u, v) + .07);
    const eave = level + 2.6, ridge = eave + 1.12;
    const cube = new THREE.BoxGeometry(1, 1, 1);
    function box(u, v, bottom, top, width, depth, hex) {
      const vertices = cube.attributes.position, color = tint(hex);
      for (const index of cube.index.array) {
        const p = point(u + vertices.getX(index) * width, v + vertices.getZ(index) * depth,
          (bottom + top) / 2 + vertices.getY(index) * (top - bottom));
        positions.push(...p); colors.push(...color);
      }
    }
    const bottom = Math.min(...[[-4.3, -2.75], [4.3, -2.75], [4.3, 2.75], [-4.3, 2.75]].map(p => ground(...p))) - .08;
    box(0, 0, bottom, level, 8.6, 5.5, 0xa3a49b);
    for (const [u, v] of POSTS) {
      box(u, v, level, eave, .105, .105, 0x4c5850);
      box(u, v, level, level + .08, .18, .18, 0xc5c6bb);
    }
    for (const v of [-DEPTH / 2, DEPTH / 2]) box(0, v, eave - .14, eave, WIDTH, .11, 0x778f80);
    for (const u of [-WIDTH / 2, WIDTH / 2]) box(u, 0, eave - .14, eave, .11, DEPTH, 0x778f80);

    const corners = [[-WIDTH / 2, -DEPTH / 2, eave], [WIDTH / 2, -DEPTH / 2, eave],
      [WIDTH / 2, DEPTH / 2, eave], [-WIDTH / 2, DEPTH / 2, eave]];
    const peaks = [[-(WIDTH - DEPTH) / 2, 0, ridge], [(WIDTH - DEPTH) / 2, 0, ridge]];
    function roofTriangle(a, b, c, hip = false) {
      for (const [u, v, y] of [a, b, c]) { roof.push(...point(u, v, y)); uvs.push(hip ? v / 3 : u / 3, hip ? u / 3 : v / 3); }
    }
    roofTriangle(corners[0], peaks[0], peaks[1]); roofTriangle(corners[0], peaks[1], corners[1]);
    roofTriangle(corners[1], peaks[1], corners[2], true);
    roofTriangle(corners[2], peaks[1], peaks[0]); roofTriangle(corners[2], peaks[0], corners[3]);
    roofTriangle(corners[3], peaks[0], corners[0], true);
    const roofing = document.createElement("canvas"); roofing.width = 256; roofing.height = 128;
    const ink = roofing.getContext("2d");
    ink.fillStyle = "#afc4b5"; ink.fillRect(0, 0, 256, 128);
    for (let x = 0; x < 256; x += 8) {
      ink.fillStyle = "#9bb3a2"; ink.fillRect(x, 0, 1, 128);
      ink.fillStyle = "#c2d2c5"; ink.fillRect(x + 1, 0, 1, 128);
    }

    function table(u, v, inside) {
      const feet = [-.72, .72].flatMap(a => [-.52, .52].map(b => inside ? level : ground(u + a, v + b)));
      const top = Math.max(...feet) + .77, wood = inside ? 0x8f998c : 0xa36e3c;
      let leg = 0;
      for (const a of [-.72, .72]) for (const b of [-.52, .52])
        box(u + a, v + b, feet[leg++], top - .06, .085, .085, inside ? 0x4c6366 : 0x725535);
      for (const b of [-.25, 0, .25]) box(u, v + b, top - .055, top, 1.85, .23, wood);
      for (const b of [-.65, .65]) {
        box(u, v + b, top - .39, top - .33, 1.95, .26, wood);
        for (const a of [-.72, .72]) box(u + a, v + b, inside ? level : ground(u + a, v + b), top - .39, .085, .085, inside ? 0x4c6366 : 0x725535);
      }
    }
    for (const [u, v, inside] of TABLES) table(u, v, inside);
    box(0, .75, level, level + .91, 1.8, .72, 0x5b625c);
    box(0, .75, level + .91, level + .98, 1.9, .8, 0xb6bdb8);
    for (const u of [-.43, .43]) box(u, .75, level + .98, level + .993, .54, .49, 0x303b39);
    cube.dispose();
    model.addParts([
      { positions: Float32Array.from(positions), colors: Float32Array.from(colors), matrix: IDENTITY, roughness: .9, doubleSide: true },
      { positions: Float32Array.from(roof), uvs: Float32Array.from(uvs), matrix: IDENTITY, map: roofing, roughness: .83, metalness: .08, doubleSide: true },
    ]);
    fitted.set(model, level);
  }
  function heightAt(model, x, z, base) {
    const dx = x - CENTRE[0], dz = z - CENTRE[1], u = dx * UX + dz * UZ, v = -dx * UZ + dz * UX;
    if (Math.abs(u) > 4.3 || Math.abs(v) > 2.75) return base;
    return Math.max(base, fitted.get(model) ?? base);
  }
  return { install, heightAt, centre: CENTRE, world, route: [[530.3, -323.4], [498.6, -318.3], [489, -316.5], world(0, -2.75), world(0, -1.3)],
    jumps: [{ name: "Pymble picnic shelter", target: CENTRE, walk: { x: 489, z: -316.5, yaw: Math.atan2(489 - CENTRE[0], -316.5 - CENTRE[1]), pitch: -.05 } }] };
}
