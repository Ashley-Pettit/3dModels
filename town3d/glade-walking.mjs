// (the Esplanade steps on the bank, from glade-soundshell.mjs)
const STAIR_LIP = [16.95, -211.8];
const STAIR_FOOT = [16.95, -206.3];
const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

function offset([x, z], [dx, dz], distance) {
  return [x + dx * distance, z + dz * distance];
}

const RAMP_STAND = [70.5, -113.2], RAMP_TOP = [97, -125.8];
export const gladeWalkingRoute = {
  // Explore metres. What stays clear of stalls on market day: the way down to the steps, and the steps. The ways across the grass aren't kept
  // clear any more. There are no paths there, and the Lions' map has stalls in them: you walk round the end of a row, as you do at the market.
  segments: [
    { id: "esplanade-steps", width: 1.55, points: [[12.5, -223.45], [14.23, -223.45], STAIR_LIP, STAIR_FOOT] },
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
