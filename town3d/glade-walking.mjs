// (the Esplanade steps on the bank, from glade-soundshell.mjs)
const STAIR_LIP = [16.95, -211.8];
const STAIR_FOOT = [16.95, -206.3];
const CROSS_PATH = [[28.16, -190.51], [39.01, -191.42]];
const NATIVE_FORESHORE = [[33.4, -171.5], [43.3, -163], [47.4, -148.8], [57, -138.2],
  [59.6, -127.5], [100.3, -127.2], [81.7, -122.4], [73.8, -116.7]];
const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

function direction(a, b) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
}

function offset([x, z], [dx, dz], distance) {
  return [x + dx * distance, z + dz * distance];
}

const acrossAccess = direction(...CROSS_PATH);
const acrossNative = direction(...NATIVE_FORESHORE.slice(0, 2));
const awayFromAccess = [-acrossAccess[1], acrossAccess[0]];
const awayFromNative = [acrossNative[1], -acrossNative[0]];
const accessCentre = offset(CROSS_PATH[0], acrossAccess, 6.4);
const nativeCentre = offset(NATIVE_FORESHORE[0], acrossNative, 4.6);
// Start on the authored 1.35 m path's edge and finish at the mapped 1.8 m path.
// A centimetre of clearance at the native join keeps the two surfaces disjoint.
const connector = [offset(accessCentre, awayFromAccess, .676), [35.19, -182.24], [35.20, -177.15],
  [36.78, -172.4], offset(nativeCentre, awayFromNative, .91)];

const foreshore = [nativeCentre, ...NATIVE_FORESHORE.slice(1)];
const foreshoreStand = [75.38, -117.84], foreshoreTarget = foreshore.at(-1);
export const gladeWalkingRoute = {
  // Explore metres. Keep these walking corridors open during market-day placement.
  segments: [
    { id: "esplanade-steps", width: 1.55, points: [[12.5, -223.45], [14.23, -223.45], STAIR_LIP, STAIR_FOOT] },
    { id: "soundshell-approach", width: 1.6, points: [STAIR_FOOT, [17.4, -204.4],
      [13.9, -198.8], [17.03, -191], [17.03, -189.65], [16.59, -187.36]] },
    { id: "lawn-east-path", width: 1.35, points: [[16.59, -187.36], [17.03, -189.65],
      [17.03, -190.32], CROSS_PATH[0], accessCentre, connector[0]] },
    { id: "foreshore-connector", width: 1.35, points: [...connector, nativeCentre] },
    { id: "foreshore-path", width: 1.8, points: foreshore },
  ],
  jumps: [{
    name: "The Glade \u00b7 Foreshore path",
    target: foreshoreTarget,
    walk: { x: foreshoreStand[0], z: foreshoreStand[1],
      yaw: Math.atan2(foreshoreStand[0] - foreshoreTarget[0], foreshoreStand[1] - foreshoreTarget[1]), pitch: -.04 },
  }],
  stepFree: {
    verified: false,
    note: "This route uses the Esplanade steps. The mapped walking links do not establish a step-free alternate alignment or accessible grades.",
    source: "https://www.basscoast.vic.gov.au/assets/general-downloads/Communications/Publications/Pathways-Register-June-2024.pdf#page=38",
  },
};

function buildConnector(THREE, model) {
  const stations = [], faces = [], positions = [], colors = [], half = 1.35 / 2;
  const gravel = new THREE.Color().setRGB(.344, .30, .224), nativeGravel = new THREE.Color(0xb09f80);
  const lateral = connector.map((p, i) => {
    if (!i) return [-acrossAccess[0], -acrossAccess[1]];
    if (i === connector.length - 1) return [-acrossNative[0], -acrossNative[1]];
    const [dx, dz] = direction(connector[i - 1], connector[i + 1]);
    return [-dz, dx];
  });
  let length = 0;
  for (let i = 1; i < connector.length; i++) {
    const a = connector[i - 1], b = connector[i];
    const span = Math.hypot(b[0] - a[0], b[1] - a[1]), count = Math.ceil(span / .55);
    for (let j = i === 1 ? 0 : 1; j <= count; j++) {
      const t = j / count, [x, z] = a.map((v, axis) => v + (b[axis] - v) * t);
      const [nx, nz] = lateral[i - 1].map((v, axis) => v + (lateral[i][axis] - v) * t);
      const n = Math.hypot(nx, nz);
      stations.push({ point: [x, z], across: [nx / n, nz / n], distance: length + span * t });
    }
    length += span;
  }
  const nativeLift = [-half, half].map(side => {
    const p = offset(nativeCentre, acrossNative, -side), ground = model.groundAt(...p);
    return (model.roadSurfaceAt?.(...p) ?? ground + .11) - ground;
  });
  function edge(station, side) {
    const q = Math.min(1, Math.max(0, 1 - (length - station.distance) / 2));
    const blend = q * q * (3 - 2 * q);
    const [x, z] = offset(station.point, station.across, side ? half : -half);
    return [x, .045 + (nativeLift[side] - .045) * blend, z, blend];
  }
  function triangle(a, b, c) {
    const area = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
    faces.push({ a, b, c, area });
    for (const [x, y, z, t] of [a, b, c]) {
      positions.push(x, y, z);
      colors.push(gravel.r + (nativeGravel.r - gravel.r) * t,
        gravel.g + (nativeGravel.g - gravel.g) * t, gravel.b + (nativeGravel.b - gravel.b) * t);
    }
  }
  for (let i = 1; i < stations.length; i++) {
    const a = edge(stations[i - 1], 0), b = edge(stations[i], 0);
    const c = edge(stations[i], 1), d = edge(stations[i - 1], 1);
    triangle(a, c, b);
    triangle(a, d, c);
  }
  const bounds = positions.reduce((b, n, i) => {
    if (i % 3 === 0) { b[0] = Math.min(n, b[0]); b[1] = Math.max(n, b[1]); }
    if (i % 3 === 2) { b[2] = Math.min(n, b[2]); b[3] = Math.max(n, b[3]); }
    return b;
  }, [Infinity, -Infinity, Infinity, -Infinity]);
  function heightAt(x, z, base) {
    if (x < bounds[0] || x > bounds[1] || z < bounds[2] || z > bounds[3]) return base;
    for (const { a, b, c, area } of faces) {
      const u = ((x - a[0]) * (c[2] - a[2]) - (z - a[2]) * (c[0] - a[0])) / area;
      const v = ((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) / area;
      if (u >= -1e-6 && v >= -1e-6 && u + v <= 1.000001)
        return Math.max(base, model.groundAt(x, z) + a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]));
    }
    return base;
  }
  return { part: { positions: new Float32Array(positions), colors: new Float32Array(colors),
    matrix: IDENTITY, roughness: .94, doubleSide: true, onGround: true }, heightAt };
}

function wayfinding(THREE, model) {
  const positions = [], faces = [], wood = new THREE.Color(0x796348);
  // In-game directions on the two decision points, outside the walking corridor.
  for (const { at: [x, z], face: [nx, nz], name, arrow } of [
    { at: [13.16, -210.48], face: [0, -1], name: "Soundshell", arrow: "\u2191" },
    { at: [35.88, -189.93], face: [-1, 0], name: "Foreshore", arrow: "\u2192" },
  ]) {
    const y = model.groundAt(x, z);
    const post = new THREE.BoxGeometry(.07, .82, .07).translate(x, y + .39, z);
    const v = post.attributes.position;
    for (const i of post.index.array) positions.push(v.getX(i), v.getY(i), v.getZ(i));
    post.dispose();

    const face = document.createElement("canvas");
    face.width = 256;
    face.height = 72;
    const ink = face.getContext("2d");
    ink.fillStyle = "#43564a";
    ink.fillRect(0, 0, face.width, face.height);
    ink.fillStyle = "#f0ebd5";
    ink.textBaseline = "middle";
    ink.font = "600 28px sans-serif";
    ink.fillText(name, 16, 36);
    ink.font = "600 35px sans-serif";
    ink.fillText(arrow, 199, 35);

    const [cx, cz] = offset([x, z], [nx, nz], .041);
    const point = (side, top) => [cx + side * nz * .47, y + .68 + top * .135, cz - side * nx * .47];
    const a = point(-1, -1), b = point(1, -1), c = point(1, 1), d = point(-1, 1);
    faces.push({ positions: [...a, ...b, ...c, ...a, ...c, ...d],
      uvs: [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], map: face,
      matrix: IDENTITY, roughness: .89, doubleSide: true });
  }
  return [{ positions, matrix: IDENTITY, color: [wood.r, wood.g, wood.b], roughness: .96 }, ...faces];
}

export function installGladeWalking(THREE, model) {
  const { part, heightAt } = buildConnector(THREE, model);
  const handle = model.addParts([part, ...wayfinding(THREE, model)]);
  return { heightAt, remove: () => handle.remove() };
}
