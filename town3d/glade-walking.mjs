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
const connector = [offset(accessCentre, awayFromAccess, .676), [35.19, -182.24], [35.20, -177.15],
  [36.78, -172.4], offset(nativeCentre, awayFromNative, .91)];

const foreshore = [nativeCentre, ...NATIVE_FORESHORE.slice(1)];
const RAMP_STAND = [70.5, -113.2], RAMP_TOP = [97, -125.8];
export const gladeWalkingRoute = {
  // Explore metres. Ways across the grass that stay clear of stalls on market day. Nothing is laid along them (Ash, 23 December 2026: "fix the
  // footpaths at the glade, most of these don't exist"). Only the way down to the steps is paved. The one path there is ("there is one path here"),
  // from the lower track to the side of the Soundshell, is town.json's.
  segments: [
    { id: "esplanade-steps", width: 1.55, points: [[12.5, -223.45], [14.23, -223.45], STAIR_LIP, STAIR_FOOT] },
    { id: "soundshell-approach", width: 1.6, points: [STAIR_FOOT, [17.4, -204.4],
      [13.9, -198.8], [17.03, -191], [17.03, -189.65], [16.59, -187.36]] },
    { id: "lawn-east-path", width: 1.35, points: [[16.59, -187.36], [17.03, -189.65],
      [17.03, -190.32], CROSS_PATH[0], accessCentre, connector[0]] },
    { id: "foreshore-connector", width: 1.35, points: [...connector, nativeCentre] },
    { id: "foreshore-path", width: 1.8, points: foreshore },
  ],
  jumps: [{  // (the yacht club's ramp, inverloch-yacht-club.mjs: from the sand, looking up it. It was the end of the path the map had there)
    name: "The yacht club's boat ramp",
    target: RAMP_TOP,
    walk: { x: RAMP_STAND[0], z: RAMP_STAND[1], yaw: Math.atan2(RAMP_STAND[0] - RAMP_TOP[0], RAMP_STAND[1] - RAMP_TOP[1]), pitch: 0 },
  }],
  stepFree: {
    verified: false,
    note: "This route uses the Esplanade steps. The mapped walking links do not establish a step-free alternate alignment or accessible grades.",
    source: "https://www.basscoast.vic.gov.au/assets/general-downloads/Communications/Publications/Pathways-Register-June-2024.pdf#page=38",
  },
};

function wayfinding(THREE, model) {
  const positions = [], faces = [], wood = new THREE.Color(0x796348);
  // Which way the Soundshell is, at the top of the steps.
  for (const { at: [x, z], face: [nx, nz], name, arrow } of [
    { at: [13.16, -210.48], face: [0, -1], name: "Soundshell", arrow: "\u2191" },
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
  const handle = model.addParts(wayfinding(THREE, model));
  return { remove: () => handle.remove() };
}
