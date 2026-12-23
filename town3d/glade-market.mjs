import { gladeWorld } from "./glade-soundshell.mjs";
import { marketRows, traceOrigin, traceScale } from "./glade-market-data.mjs";

const MATRIX = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const CANOPIES = [0xe9e4d4, 0xf1ede2, 0x3a5973, 0x597d79, 0x81905e, 0xb56552, 0x9c829d, 0xbaa370];
const STEEL = 0x9e9c91, TIMBER = 0x795d45;
const COLOUR_CRATES = [0xb78054, 0x5e754d, 0xc89266, 0x87704d];
const WALK_RADIUS = .35;
const ROOF_OVERHANG = .08;

// The mapped path ribbons at the market, in Explore metres. The route supplied
// by the walking patch also protects new connectors and the Esplanade steps.
const NATIVE_PATHS = [
  // the one path across the lawn, from the wooden stairs to the side of the Soundshell (town.json)
  { width: 2.8, points: [[-56, -184.5], [-52.6, -186], [-46, -186.2], [-26, -185.6], [-6, -185.5], [1.5, -185.3], [5, -184.2],
    [7.6, -182.1], [9.3, -179.3], [10.3, -176.3], [11.2, -172.7]] },
  { width: 1.8, points: [[-104.8, -148.4], [-56, -184.5], [-52.6, -186], [-16.2, -184.8],
    [2.7, -184.9], [12.3, -171.9], [16.2, -168.5], [33.4, -171.5], [43.3, -163]] },
  { width: 1.8, points: [[-71, -199.4], [-56, -184.5]] },
  { width: 1.8, points: [[-68, -200.2], [-52.6, -186], [-38.6, -165.1], [-24.8, -158.4], [-19, -151.9]] },
  { width: 2.6, points: [[-68, -200.2], [-59.5, -203.1], [-9.8, -223.6], [-1.5, -223.8],
    [4.3, -224.6], [14.2, -223.8], [32.2, -229.8], [40, -227.7], [84, -199.1]] },
  { width: 1.35, points: [[2.7, -184.9], [8.7, -188.7], [17.03, -190.32], [28.16, -190.51], [39.01, -191.42]] },
];

const trace = ([x, z]) => [(x - traceOrigin[0]) * traceScale, (z - traceOrigin[1]) * traceScale];
const world = p => gladeWorld(...trace(p));
const plus = ([x, z], [u, v]) => [x + u, z + v];
const hypot = ([x, z]) => Math.hypot(x, z);
const minus = ([x, z], [u, v]) => [x - u, z - v];
const dot = ([x, z], [u, v]) => x * u + z * v;
const scale = ([x, z], gain) => [x * gain, z * gain];
const siteScale = hypot(minus(gladeWorld(1, 0), gladeWorld(0, 0)));

function corners(at, width, depth) {
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => at(x * width / 2, z * depth / 2));
}

function landmarkFrame([x, z], yaw) {
  return (u, v) => gladeWorld(x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw));
}
const stage = landmarkFrame([9.348, 12.882], -.015);
const stone = landmarkFrame([-27.816, -13.566], -.15);
const timber = landmarkFrame([52.725, 7.068], -.49);
const KEEP_OUT_AREAS = [
  corners((u, v) => stage(u, v - 2), 18.25, 17),
  corners(stone, 6.8, 10),
  corners(timber, 9.3, 7.9),
];
const SHELTER_PATHS = [
  { width: 1.4, points: [stone(3.135, -2.71), stone(7.935, -2.71), [-16.2, -185.65]] },
  { width: 1.4, points: [timber(-4.41, -1.4), timber(-9.21, -1.4), [39.01, -191.42]] },
];
// The native trunk and the visible extents of the small park props.
const FIXTURES = [
  { at: [-3.5, -206.25], radius: .55 },
  { at: [39.93, -186.43], radius: 1.35 }, { at: [-13.10, -215.63], radius: 1.35 },
  { at: [-19.35, -200.31], radius: .7 }, { at: [59.23, -184.43], radius: .7 },
  { at: [13.16, -210.48], radius: .55 }, { at: [35.88, -189.93], radius: .55 },
  { at: [-27.6, -188.3], radius: .65 }, { at: [-29.5, -190.2], radius: .72 },
  { at: [-26.2, -190], radius: .55 }, { at: [-27.65, -200], radius: .7 },
  { at: [48, -175], radius: 6 }, // Roaming aircraft and room around it.
];
// Leave a few planned bays unoccupied. The steepest traced west sites also
// stay empty so a level roof does not need metre-tall leg extensions.
const UNSET_BAYS = new Set([2, 58, 59, 60, 61, 62, 63]);

function allSites() {
  return marketRows.flatMap(([first, last, fronts, side]) => Array.from({ length: last - first + 1 }, (_, i) => {
    const frontage = [world(fronts[i]), world(fronts[i + 1])];
    const delta = minus(frontage[1], frontage[0]), length = hypot(delta);
    const across = scale(delta, side / length), inward = [-across[1], across[0]];
    // Leave room for the rendered roof overhang within each approximate bay.
    const width = Math.min(3.6 * siteScale, length - .35 * siteScale), depth = 2.9 * siteScale;
    const centre = plus(scale(plus(...frontage), .5), scale(inward, 1.52 * siteScale));
    const at = (acrossOffset, inwardOffset) => plus(centre, plus(scale(across, acrossOffset), scale(inward, inwardOffset)));
    const [x, z] = centre;
    return { id: first + i, frontage, side, x, z, yaw: -Math.atan2(across[1], across[0]),
      width, depth, footprint: corners(at, width + ROOF_OVERHANG * 2, depth + ROOF_OVERHANG * 2) };
  }));
}

function pointSegmentDistance(p, a, b) {
  const edge = minus(b, a), relative = minus(p, a);
  const along = Math.max(0, Math.min(1, dot(relative, edge) / (dot(edge, edge) || 1)));
  return hypot(minus(relative, scale(edge, along)));
}

function edgesOf(points) {
  return points.map((p, i) => [p, points[(i + 1) % points.length]]);
}

function contains(poly, [x, z]) {
  let inside = false;
  for (const [[ax, az], [bx, bz]] of edgesOf(poly))
    if ((az > z) !== (bz > z) && x < ax + (z - az) * (bx - ax) / (bz - az)) inside = !inside;
  return inside;
}

function crosses(a, b, c, d) {
  const side = ([ax, az], [bx, bz], [x, z]) => (bx - ax) * (z - az) - (bz - az) * (x - ax);
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

function distanceFromSegment(poly, a, b) {
  const edges = edgesOf(poly);
  if (contains(poly, a) || contains(poly, b) || edges.some(([p, q]) => crosses(a, b, p, q))) return 0;
  return Math.min(...poly.map(p => pointSegmentDistance(p, a, b)),
    ...edges.flatMap(([p, q]) => [pointSegmentDistance(a, p, q), pointSegmentDistance(b, p, q)]));
}

function distanceFromArea(a, b) {
  return Math.min(...edgesOf(a).map(([p, q]) => distanceFromSegment(b, p, q)),
    ...edgesOf(b).map(([p, q]) => distanceFromSegment(a, p, q)));
}

function routeBlocks({ points, width }, footprint) {
  const clearance = width / 2 + WALK_RADIUS;
  return points.some((p, i) => i > 0 && distanceFromSegment(footprint, points[i - 1], p) < clearance);
}

function overlapsPose(stall, pose) {
  const dx = pose.x - stall.x, dz = pose.z - stall.z;
  const c = Math.cos(stall.yaw), s = Math.sin(stall.yaw);
  const across = Math.max(0, Math.abs(dx * c - dz * s) - stall.width / 2 - ROOF_OVERHANG);
  const inward = Math.max(0, Math.abs(dx * s + dz * c) - stall.depth / 2 - ROOF_OVERHANG);
  return Math.hypot(across, inward) <= (pose.radius ?? WALK_RADIUS) + .10;
}

function chooseSites(collision, route) {
  const routes = [...route.segments, ...NATIVE_PATHS, ...SHELTER_PATHS];
  const occupied = [];
  return allSites().map(stall => {
    const { id, x, z, yaw, width, depth, footprint } = stall;
    const usable = !UNSET_BAYS.has(id)
      && !routes.some(path => routeBlocks(path, footprint))
      && !KEEP_OUT_AREAS.some(area => distanceFromArea(footprint, area) < .35)
      && !FIXTURES.some(p => distanceFromSegment(footprint, p.at, p.at) < p.radius)
      && !occupied.some(other => distanceFromArea(footprint, other.footprint) < .16)
      && !collision.depth(x, z, yaw, depth / 2 + ROOF_OVERHANG, width / 2 + ROOF_OVERHANG);
    if (usable) occupied.push(stall);
    return { ...stall, occupied: usable };
  });
}

function makeStalls(THREE, model, stalls) {
  const positions = [], colors = [], palette = new Map();
  const tint = hex => {
    if (!palette.has(hex)) palette.set(hex, new THREE.Color(hex).toArray());
    return palette.get(hex);
  };
  const tri = (a, b, c, color) => {
    positions.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) colors.push(...color);
  };
  const quad = (a, b, c, d, color) => { tri(a, b, c, color); tri(a, c, d, color); };
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const vertices = cube.attributes.position, indices = cube.index.array;
  for (const { id, x, z, yaw, width, depth } of stalls) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const at = (u, v, y) => [x + u * c + v * s, y, z - u * s + v * c];
    const ground = (u, v) => { const [gx, , gz] = at(u, v, 0); return model.groundAt(gx, gz); };
    const colour = CANOPIES[(id * 9 + (id % 3)) % CANOPIES.length];
    const roofColor = tint(colour), trim = tint(colour).map(channel => channel * .81);
    function box(u, v, bottom, top, w, d, color) {
      const center = (bottom + top) / 2, height = top - bottom;
      for (const i of indices) {
        positions.push(...at(u + vertices.getX(i) * w, v + vertices.getZ(i) * d, center + vertices.getY(i) * height));
        colors.push(...color);
      }
    }

    const legs = [-.46, .46].flatMap(u => [-.46, .46].map(v => [u * width, v * depth]));
    const feet = legs.map(([u, v]) => ground(u, v));
    const eave = Math.max(...feet) + 2.28;
    const roof = corners((u, v) => at(u, v, eave), width + ROOF_OVERHANG * 2, depth + ROOF_OVERHANG * 2);
    const peak = at(0, 0, eave + .58 + (id % 4) * .06);
    for (let i = 0; i < 4; i++) {
      const a = roof[i], b = roof[(i + 1) % 4];
      tri(a, peak, b, roofColor);
      quad(a, b, [b[0], eave - .15, b[2]], [a[0], eave - .15, a[2]], trim);
    }
    legs.forEach(([u, v], i) => box(u, v, feet[i] - .025, eave + .015, .055, .055, tint(STEEL)));

    // The source frontage faces local -Z. Keep the table accessible from the
    // outside and leave that edge of the tent open.
    const tableWidth = width * .71, tableV = depth * -.24;
    const tableFeet = [-.39, .39].map(u => ground(tableWidth * u, tableV));
    const table = Math.max(...tableFeet) + .79;
    tableFeet.forEach((y, i) => box((i ? .39 : -.39) * tableWidth, tableV, y - .02, table - .04, .06, .39, tint(STEEL)));
    box(0, tableV, table - .075, table, tableWidth, .56, tint(TIMBER));
    for (let i = -1; i <= 1; i++)
      box(i * tableWidth * .28, tableV, table, table + .12 + ((id + i * i) % 3) * .035, tableWidth * .23, .31,
        tint(COLOUR_CRATES[(id + i + COLOUR_CRATES.length) % COLOUR_CRATES.length]));
    if (id % 3 === 1) {
      const v = depth * .455, bottom = Math.max(ground(-width * .42, v), ground(width * .42, v)) + .16;
      quad(at(-width * .44, v, bottom), at(width * .44, v, bottom),
        at(width * .44, v, eave - .13), at(-width * .44, v, eave - .13), trim);
    }
  }
  cube.dispose();
  return { positions: Float32Array.from(positions), colors: Float32Array.from(colors),
    matrix: MATRIX, roughness: .91, doubleSide: true };
}

export function createGladeMarket(THREE, collision, route) {
  const stalls = chooseSites(collision, route);
  const occupied = stalls.filter(stall => stall.occupied);
  const blockers = occupied.map(({ x, z, yaw, width, depth }) => {
    const shape = collision.worldBox(x, z, yaw, width + ROOF_OVERHANG * 2, depth + ROOF_OVERHANG * 2);
    shape.hidden = true;
    return shape;
  });
  // Keep the visible model and one incoming preset in step during a swap.
  // Work with raw model handles, outside townModelPair's replay log.
  const models = new Map();
  let enabled = false;

  function hide(model) {
    const handle = models.get(model);
    if (!handle) return;
    models.set(model, null);
    handle.remove();
  }

  function remember(model) {
    if (models.has(model)) return;
    models.set(model, null);
    if (models.size > 2) {
      const old = models.keys().next().value;
      hide(old);
      models.delete(old);
    }
  }

  function show(model) {
    if (!models.get(model)) models.set(model, model.addParts([makeStalls(THREE, model, occupied)]));
  }

  function install(model) {
    remember(model);
    if (enabled) show(model);
  }

  function setEnabled(model, value, pose) {
    if (Boolean(value) === enabled) return true;
    if (value) {
      const radius = pose?.radius ?? WALK_RADIUS;
      if (!occupied.length || ![pose?.x, pose?.z, radius].every(Number.isFinite) || radius < 0) return false;
      if (occupied.some(stall => overlapsPose(stall, pose))) return false;
    }
    remember(model);
    // A model preceding the currently displayed one has already been replaced.
    for (const prior of models.keys()) {
      if (prior === model) break;
      hide(prior);
      models.delete(prior);
    }
    if (value) {
      try {
        for (const target of models.keys()) show(target);
      } catch (error) {
        for (const target of models.keys()) hide(target);
        console.warn("Inverloch: The Glade market could not be shown", error);
        return false;
      }
    } else for (const target of models.keys()) hide(target);
    enabled = Boolean(value);
    for (const shape of blockers) shape.hidden = !enabled;
    return true;
  }
  return { get enabled() { return enabled; }, setEnabled, install, stalls };
}
