// SPDX-License-Identifier: CC-BY-SA-4.0
// Shapes from VicRoads / Mapillary and Grab / KartaView Contributors. See western-venus-stop-pair.md.
const ROAD_ORIGIN = [-890.2, 41.6];
const ROAD_LENGTH = Math.hypot(229.8, 31.8);
const EAST = [229.8 / ROAD_LENGTH, 31.8 / ROAD_LENGTH];
const SOUTH = [-EAST[1], EAST[0]];

// Offsets from the pinned native Venus Street centreline in metres.
const stops = [
  { along: 53.10, side: -1, near: 4.30, far: 6.35, left: -2.55, right: .85, pole: 5.02, concrete: 0xbfbab0 },
  { along: 44.30, side: 1, near: 4.30, far: 9.60, left: -.95, right: 2.15, pole: 8.30, concrete: 0xcac2b5 },
];

function local(along, across) {
  return [
    ROAD_ORIGIN[0] + along * EAST[0] + across * SOUTH[0],
    ROAD_ORIGIN[1] + along * EAST[1] + across * SOUTH[1],
  ];
}

export function installWesternVenusStops(model, THREE, collision) {
  const positions = [];
  const colors = [];
  const palette = new Map();

  function surface(u, v) {
    const [x, z] = local(u, v);
    return [x, model.groundAt(x, z) + .023, z];
  }

  function quad(a, b, c, d, tint) {
    if (!palette.has(tint)) palette.set(tint, new THREE.Color(tint).toArray());
    for (const point of [a, b, c, a, c, d]) {
      positions.push(...point);
      colors.push(...palette.get(tint));
    }
  }

  function box(u, v, width, depth, bottom, top, tint) {
    const corner = (x, z, y) => {
      const [a, b] = local(u + x * width / 2, v + z * depth / 2);
      return [a, y, b];
    };
    const ring = y => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => corner(x, z, y));
    const [a, b, c, d] = ring(bottom), [A, B, C, D] = ring(top);
    quad(A, D, C, B, tint);
    quad(a, b, B, A, tint);
    quad(b, c, C, B, tint);
    quad(c, d, D, C, tint);
    quad(d, a, A, D, tint);
  }

  for (const stop of stops) {
    const { along, side, near, far, left, right, pole, concrete } = stop;
    // The native surface retains collision. This thin visual apron follows the public verge.
    const stepsAcross = Math.ceil((far - near) / .43);
    const stepsAlong = Math.ceil((right - left) / .55);
    for (let i = 0; i < stepsAlong; i++) {
      const u = along + left + (right - left) * i / stepsAlong;
      const nextU = along + left + (right - left) * (i + 1) / stepsAlong;
      for (let j = 0; j < stepsAcross; j++) {
        const v = side * (near + (far - near) * j / stepsAcross);
        const nextV = side * (near + (far - near) * (j + 1) / stepsAcross);
        quad(surface(u, v), surface(u, nextV), surface(nextU, nextV), surface(nextU, v), concrete);
      }
    }
    const [x, z] = local(along, side * pole);
    const floor = model.groundAt(x, z);
    box(along, side * pole, .066, .066, floor - .025, floor + 2.64, 0xa9ada8);
    // Dated orange-and-white route flag, with small dark bands in place of unreadable route text.
    box(along, side * pole, .36, .048, floor + 2.03, floor + 2.64, 0xc6c2b4);
    for (const face of [-1, 1]) {
      const v = side * pole + face * .025;
      box(along, v, .32, .006, floor + 2.39, floor + 2.62, 0xe5e5dc);
      box(along, v, .32, .006, floor + 2.23, floor + 2.39, 0xa44931);
      box(along, v, .32, .006, floor + 2.05, floor + 2.22, 0xdddcd3);
      box(along, v + face * .003, .21, .003, floor + 2.53, floor + 2.55, 0x484b46);
      box(along, v + face * .003, .18, .003, floor + 2.14, floor + 2.155, 0x575d55);
    }
    collision.worldBox(x, z, -Math.atan2(EAST[1], EAST[0]), .066, .066);
  }
  model.addParts([{
    matrix: new THREE.Matrix4().elements,
    positions: new Float32Array(positions),
    colors: new Float32Array(colors),
    roughness: .87,
    doubleSide: true,
  }]);
  return { triangles: positions.length / 9, solids: stops.length };
}
