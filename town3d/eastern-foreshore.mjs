// Cuttriss public beach approach. OSM way 186249851 and Travel Victoria
// photographs 058/059. See eastern-foreshore.md for dates and estimates.
const WALK = [[923.4, -281.4], [922, -268.5], [929.2, -262], [930.9, -235]];
const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const HALF_WIDTH = .9;

function interpolateHeight(triangles, x, z, fallback) {
  for (const [a, b, c] of triangles) {
    const determinant = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
    const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / determinant;
    const v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / determinant;
    if (u >= -1e-7 && v >= -1e-7 && u + v <= 1 + 1e-7)
      return u * a[1] + v * b[1] + (1 - u - v) * c[1];
  }
  return fallback;
}

// Match v55's 5 m path stations and centre seam, including the upstream approach.
// Sampling only the terrain between stations can put detail below the native ribbon.
function pathStations(model) {
  const points = [[924.4, -296.7], [923.4, -290.4], ...WALK], dense = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5);
    for (let j = 1; j <= count; j++) dense.push(a.map((v, axis) => v + (b[axis] - v) * j / count));
  }
  return dense.map(([x, z], i) => {
    const before = dense[Math.max(0, i - 1)], after = dense[Math.min(dense.length - 1, i + 1)];
    const length = Math.hypot(after[0] - before[0], after[1] - before[1]);
    const ux = (after[0] - before[0]) / length, uz = (after[1] - before[1]) / length;
    const incoming = Math.hypot(x - before[0], z - before[1]);
    const miter = i && i < dense.length - 1 ? 1 / Math.max(.6, ((x - before[0]) * ux + (z - before[1]) * uz) / incoming) : 1;
    return [-1, 0, 1].map(side => {
      const px = x - uz * HALF_WIDTH * side * miter, pz = z + ux * HALF_WIDTH * side * miter;
      return [px, model.groundAt(px, pz) + .11, pz];
    });
  });
}

export function installEasternForeshore(THREE, collision) {
  const fitted = new WeakMap();
  collision.worldBox(925.3, -260.5, 0, .55, 2.1);
  function install(model) {
    if (fitted.has(model)) return;
    const positions = [], colors = [], surfaces = [], planks = Array.from({ length: 4 }, () => []);
    const timber = new THREE.Color(0x8f9182), edge = new THREE.Color(0x747b6e);
    const triangle = (a, b, c, colour) => {
      positions.push(...a, ...b, ...c);
      for (let i = 0; i < 3; i++) colors.push(colour.r, colour.g, colour.b);
    };
    const quad = (a, b, c, d, colour) => {
      triangle(a, b, c, colour); triangle(a, c, d, colour);
    };
    const stations = pathStations(model);
    const native = (x, z) => model.roadSurfaceAt?.(x, z) ?? model.groundAt(x, z) + .11;
    const paint = (target, a, b, c, d) => target.push(...a, ...c, ...b, ...a, ...d, ...c);
    const cube = new THREE.BoxGeometry(1, 1, 1);
    function box(x, y, z, width, height, depth, colour) {
      const vertices = cube.attributes.position;
      for (const index of cube.index.array) {
        positions.push(x + vertices.getX(index) * width, y + vertices.getY(index) * height,
          z + vertices.getZ(index) * depth);
        colors.push(colour.r, colour.g, colour.b);
      }
    }
    function deck(a, b, width, ends) {
      const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
      const ux = dx / length, uz = dz / length, count = Math.ceil(length / .145);
      const point = (distance, across, lift = .035) => {
        const t = distance / length, s = across / (width / 2);
        const basis = ends ? ends.map(row => [(row[2][0] - row[0][0]) / 2, (row[2][2] - row[0][2]) / 2])
          : [[-uz * width / 2, ux * width / 2], [-uz * width / 2, ux * width / 2]];
        const x = a[0] + ux * distance + (basis[0][0] + (basis[1][0] - basis[0][0]) * t) * s;
        const z = a[1] + uz * distance + (basis[0][1] + (basis[1][1] - basis[0][1]) * t) * s;
        return [x, native(x, z) + lift, z];
      };
      for (let i = 0; i < count; i++) {
        const start = length * i / count, end = length * (i + 1) / count;
        for (const [left, right] of [[-width / 2, 0], [0, width / 2]]) {
          const corners = [point(start + .008, left), point(end, left), point(end, right), point(start + .008, right)];
          paint(planks[i % planks.length], ...corners);
          const full = [point(start, left), point(end, left), point(end, right), point(start, right)];
          surfaces.push(full.slice(0, 3), [full[0], full[2], full[3]]);
        }
      }
      for (const side of [-1, 1]) for (let i = 0; i < count; i++) {
        const start = length * i / count, end = length * (i + 1) / count;
        quad(point(start, side * width / 2, .04), point(end, side * width / 2, .04),
          point(end, side * width / 2, .11), point(start, side * width / 2, .11), edge);
      }
    }
    for (let i = 1; i < stations.length; i++) {
      const a = stations[i - 1], b = stations[i];
      if (a[1][2] < WALK[0][1] - .001) continue;
      deck([a[1][0], a[1][2]], [b[1][0], b[1][2]], HALF_WIDTH * 2, [a, b]);
    }
    // Photographed west-side rest bay. Position and dimensions are approximate.
    deck([926, -262], [926, -259], 2.6);
    deck([927.3, -260.4], [928.39, -260.4], 1.4);
    const seatY = Math.max(native(925.3, -261.4), native(925.3, -259.6)) + .47;
    for (const z of [-261.3, -259.7]) {
      const bed = model.groundAt(925.3, z);
      box(925.3, (bed + seatY) / 2, z, .13, seatY - bed, .13, edge);
    }
    for (const x of [925.11, 925.3, 925.49]) box(x, seatY, -260.5, .16, .055, 2, timber);
    for (const y of [.24, .43]) box(925.02, seatY + y, -260.5, .065, .13, 2.05, timber);
    for (const z of [-261.4, -259.6]) box(925.02, seatY + .2, z, .07, .57, .07, edge);
    // Low salt-tolerant tussocks observed beside the boardwalk. Spacing is estimated.
    const grass = new THREE.Color(0x737c4b);
    for (let i = 0; i < 56; i++) {
      const side = i % 2 ? -1 : 1, along = (i >> 1) / 27;
      const x = 930 + side * (2 + (i % 5) * .42), z = -257 + along * 23;
      const y = model.groundAt(x, z), height = .28 + (i % 4) * .11;
      for (let j = 0; j < 5; j++) {
        const angle = j * Math.PI * .4 + i, dx = Math.cos(angle) * .28, dz = Math.sin(angle) * .28;
        triangle([x - dz * .3, y, z + dx * .3], [x + dx, y + height, z + dz],
          [x + dz * .3, y, z - dx * .3], grass);
      }
    }
    cube.dispose();
    // Use the renderer's pavement overlay for the decking. Its projection and
    // depth bias keep the native road's sloped depth offset below the timber.
    model.addParts([
      ...planks.map((points, i) => ({ positions: Float32Array.from(points), roadOverlay: true,
        unlit: true, doubleSide: true, color: timber.clone().multiplyScalar(.88 + i * .07).toArray() })),
      { positions: Float32Array.from(positions), colors: Float32Array.from(colors),
        matrix: IDENTITY, roughness: .97, doubleSide: true },
    ]);
    // Use the mesh's Float32 footprint at boundary joins as well as its interior.
    fitted.set(model, surfaces.map(face => face.map(point => Array.from(Float32Array.from(point)))));
  }
  function heightAt(model, x, z, base) {
    if (x < 920 || x > 932 || z < -283 || z > -234) return base;
    const inside = interpolateHeight(fitted.get(model) ?? [], x, z, NaN);
    if (!Number.isFinite(inside)) return base;
    // v55's roadOverlay projection uses 7 cm over the indexed pavement or ground.
    return Math.max(base, (model.roadSurfaceAt?.(x, z) ?? model.groundAt(x, z)) + .07);
  }
  return { install, heightAt, route: WALK };
}
