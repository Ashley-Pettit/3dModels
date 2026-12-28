import { gladeWorld, planar, shelterWalk, stone as stoneShelter } from "./glade-soundshell.mjs";
import { marketSites, siteDepth } from "./glade-market-data.mjs";
import * as lions from "./inverloch-lions-stall.mjs?v=4";  // (site 43 is their own, from Rod's photos)
import * as beside from "./inverloch-market-stalls.mjs?v=2";  // (and so are the fruit, coffee and bread stalls beside it, on sites 1 to 3 and 44)
import { installIan } from "./inverloch-ian.mjs?v=3";  // (Ian, of the Lions, on his rounds)

const MATRIX = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const CANOPIES = [0xe9e4d4, 0xf1ede2, 0x3a5973, 0x597d79, 0x81905e, 0xb56552, 0x9c829d, 0xbaa370];
const STEEL = 0x9e9c91, TIMBER = 0x795d45;
const COLOUR_CRATES = [0xb78054, 0x5e754d, 0xc89266, 0x87704d];
const WALK_RADIUS = .35;
const ROOF_OVERHANG = .08;

// The paths that are on the ground here (town.json's), in Explore metres. The ones across the lawn were taken out on 23 December 2026, and
// the stalls that had been kept off them are back. The steps come with the route from the walking patch.
const NATIVE_PATHS = [
  // (the one across the lawn, to the side of the Soundshell. All 65 sites clear it by 40 cm or more: they were set out along it)
  { width: 2.8, points: [[-104.8, -148.4], [-57.2, -180], [-48.4, -183.7], [-42, -184.9], [-26, -185.5], [-12, -186.1], [0, -186.2], [3.8, -185.4],
    [6.8, -183], [9, -179.8], [10.3, -176.3], [11.2, -172.7]] },
  { width: 1.8, points: [[-48, -183.8], [-47.7, -182.2], [-47.2, -181], [-45.9, -178.6], [-43.4, -177.1], [-42.1, -176.2], [-33.1, -162.1], [-24.8, -158.4], [-19, -151.9], [-15.1, -143.5]] },
  { width: 1.8, points: [[-71, -199.4], [-53.5, -188.8], [-48.4, -183.7]] },
  { width: 2.6, points: [[-68, -200.2], [-59.5, -203.1], [-9.8, -223.6], [-1.5, -223.8],
    [4.3, -224.6], [14.2, -223.8], [28.4, -228.5], [32.2, -229.8], [38.6, -227.5], [59.6, -213.9], [77.7, -203.1]] },
];

const plus = ([x, z], [u, v]) => [x + u, z + v];
const hypot = ([x, z]) => Math.hypot(x, z);
const minus = ([x, z], [u, v]) => [x - u, z - v];
const dot = ([x, z], [u, v]) => x * u + z * v;
const scale = ([x, z], gain) => [x * gain, z * gain];

function corners(at, width, depth) {
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => at(x * width / 2, z * depth / 2));
}

function landmarkFrame([x, z], yaw) {
  return (u, v) => gladeWorld(x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw));
}
const stage = landmarkFrame([9.348, 12.882], -.015);
const stone = (u, v) => planar(stoneShelter, u, v);
// the roof of the Lions' barbecue shelter: site 23 backs onto it (inverloch-lions-bbq.mjs's ROOF, which tools/test-inverloch-lions-bbq.mjs holds this to)
export const LIONS_ROOF = [[54.99, -199], [65.13, -196.86], [63.59, -189.56], [53.45, -191.7]];
const KEEP_OUT_AREAS = [
  corners((u, v) => stage(u, v - 2), 18.25, 17),
  corners(stone, 6.4, 9.7),
  LIONS_ROOF,
  corners((u, v) => stone(3.135 + shelterWalk / 2 + u, -2.71 + v), shelterWalk, 1.4),  // (the way in)
];
// The native trunks and the visible extents of the small park props.
const FIXTURES = [
  // (the old trunk, the saplings, the leaning tree and the lone one up the slope, and the two tables by the path: inverloch-glade-lawn.mjs)
  { at: [-8.4, -209.3], radius: .6 }, { at: [-4.3, -209], radius: .2 }, { at: [-15.7, -212.5], radius: .6 }, { at: [-26.5, -212.9], radius: .6 }, { at: [-41.8, -194.5], radius: .8 }, { at: [-46.7, -203], radius: .3 },
  { at: [-8.95, -219.55], radius: 1.35 }, { at: [-18.35, -216.2], radius: 1.35 }, { at: [39.93, -186.43], radius: 1.35 },
  { at: [-23.55, -199.07], radius: .7 }, { at: [59.23, -184.43], radius: .7 },
  { at: [14.4, -219.4], radius: .55 },
  { at: [-36, -205], radius: 6 }, // Roaming aircraft and room around it.
  // (the pine, the old tree, the leaning gum, the tables and the four posts: inverloch-glade-bush.mjs)
  { at: [-27, -178], radius: .6 }, { at: [-20.9, -157], radius: .7 }, { at: [54.7, -184.6], radius: .35 }, { at: [50.6, -181.6], radius: 1.4 }, { at: [61.4, -185.7], radius: 1.4 }, { at: [44.9, -181.4], radius: .55 },
];

// Every site where the Lions' map and the GPS survey put it (glade-market-data.mjs). A marquee is up to 3.47 m wide, in the middle of its site.
function allSites() {
  return marketSites.map(([id, x, z, yaw, across]) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), at = (u, v) => [x + u * c + v * s, z - u * s + v * c];
    // Leave room for the rendered roof overhang within each site.
    const width = Math.min(3.47, across - .36), depth = siteDepth - .2;
    return { id, x, z, yaw, width, depth, footprint: corners(at, width + ROOF_OVERHANG * 2, depth + ROOF_OVERHANG * 2) };
  });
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
  const clearance = width / 2 + .1;  // (beside the path, as the Lions have them, and not on it)
  return points.some((p, i) => i > 0 && distanceFromSegment(footprint, points[i - 1], p) < clearance);
}

function overlapsPose(stall, pose) {
  const dx = pose.x - stall.x, dz = pose.z - stall.z;
  const c = Math.cos(stall.yaw), s = Math.sin(stall.yaw);
  const across = Math.max(0, Math.abs(dx * c - dz * s) - stall.width / 2 - ROOF_OVERHANG);
  const inward = Math.max(0, Math.abs(dx * s + dz * c) - stall.depth / 2 - ROOF_OVERHANG);
  return Math.hypot(across, inward) <= (pose.radius ?? WALK_RADIUS) + .10;
}

// How far a spot is from a line, with nothing made on the way.
function segmentGap(x, z, [ax, az], [bx, bz]) {
  const u = bx - ax, v = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * u + (z - az) * v) / (u * u + v * v || 1)));
  return Math.hypot(x - ax - u * t, z - az - v * t);
}
// A circle round a shape: its middle, and how far out its furthest corner is.
function circle(points) {
  const x = points.reduce((n, p) => n + p[0], 0) / points.length, z = points.reduce((n, p) => n + p[1], 0) / points.length;
  return { x, z, r: Math.max(...points.map(p => Math.hypot(p[0] - x, p[1] - z))) };
}

function chooseSites(collision, route) {
  const routes = [...route.segments, ...NATIVE_PATHS];
  // Most sites are nowhere near most of what's checked, and a circle round each says so for next to nothing: the exact sums (a tenth of a second for the lot, in
  // one go) are only done where the circles touch. It picks the same sites (tools/test-inverloch-market-sites.mjs)
  const areas = KEEP_OUT_AREAS.map(circle);
  const occupied = [];
  // (left out: only a site that something in the model is standing in. Which ones, and what's in them: town3d/glade-soundshell.md)
  return allSites().map(stall => {
    const { x, z, yaw, width, depth, footprint } = stall;
    const reach = Math.hypot(width / 2 + ROOF_OVERHANG, depth / 2 + ROOF_OVERHANG) + 1e-6, near = (u, v, r) => Math.hypot(u - x, v - z) < reach + r;
    const usable = !routes.some(path => path.points.some((p, i) => i > 0 && segmentGap(x, z, path.points[i - 1], p) < reach + path.width / 2 + .1) && routeBlocks(path, footprint))
      && !KEEP_OUT_AREAS.some((area, i) => near(areas[i].x, areas[i].z, areas[i].r + .1) && distanceFromArea(footprint, area) < .1)
      && !FIXTURES.some(p => near(p.at[0], p.at[1], p.radius) && distanceFromSegment(footprint, p.at, p.at) < p.radius)
      && !occupied.some(other => near(other.x, other.z, Math.hypot(other.width / 2 + ROOF_OVERHANG, other.depth / 2 + ROOF_OVERHANG) + .08) && distanceFromArea(footprint, other.footprint) < .08)
      && !(collision.taken || collision.depth)(x, z, yaw, depth / 2 + ROOF_OVERHANG, width / 2 + ROOF_OVERHANG);  // (the small things you walk through as well: src/explore/collision.mjs)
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

export function createGladeMarket(THREE, collision, route, { small = false } = {}) {
  const stalls = chooseSites(collision, route);
  const occupied = stalls.filter(stall => stall.occupied), up = id => occupied.some(stall => stall.id === id), theirs = up(lions.SITE), next = beside.SITES.every(up);
  // the sites with a stall from Rod's photos on them, and the ones with a made-up one
  const own = [...(theirs ? [lions.SITE] : []), ...(next ? beside.SITES : [])], plain = occupied.filter(stall => !own.includes(stall.id));
  // (you can walk in under theirs: what stops you there is the trailer, the tables, the posts, the bins, the truck, the van and whoever's standing about)
  const inside = [...(theirs ? lions.SOLID.map(([a, b, width, depth]) => [...lions.at(a, b), -lions.TURN, width, depth]) : []), ...(next ? beside.SOLID.map(([at, a, b, width, depth]) => [...at(a, b), -at.turn, width, depth]) : [])];
  const solid = [...plain.map(({ x, z, yaw, width, depth }) => [x, z, yaw, width + ROOF_OVERHANG * 2, depth + ROOF_OVERHANG * 2]), ...inside];
  const blockers = solid.map(q => { const shape = collision.worldBox(...q); shape.hidden = true; return shape; });
  const standing = [...plain, ...inside.map(([x, z, yaw, width, depth]) => ({ x, z, yaw, width: width - ROOF_OVERHANG * 2, depth: depth - ROOF_OVERHANG * 2 }))];
  // Keep the visible model and one incoming preset in step during a swap.
  // Work with raw model handles, outside townModelPair's replay log.
  const models = new Map();
  let enabled = false;

  function hide(model) {
    const handle = models.get(model);
    if (!handle) return;
    models.set(model, null);
    for (const part of [handle.still, handle.arms, handle.ian]) part?.remove();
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
    if (models.get(model)) return;
    // (one that can't be made has the made-up stall put up on its site instead)
    const make = (what, build) => { try { return build((x, z) => model.groundAt(x, z)); } catch (error) { console.warn(`Inverloch: ${what} could not be made`, error); return null; } };
    const own = theirs ? make("the Lions' stall", ground => lions.lionsStall(THREE, ground, { small })) : null, others = next ? make("the stalls beside the Lions'", ground => beside.marketStalls(THREE, ground, { small })) : null;
    const rest = occupied.filter(({ id }) => !(own && id === lions.SITE) && !(others && beside.SITES.includes(id)));
    let ian = null; if (own) try { ian = installIan(THREE, model, { small }); } catch (error) { console.warn("Inverloch: Ian could not be added to the market", error); }
    models.set(model, { ian, still: model.addParts([makeStalls(THREE, model, rest), ...(own?.parts || []), ...(others?.parts || [])]), arms: own ? model.addParts(own.arms) : null, own });
  }
  // the volunteers' arms: asked every frame, moved 30 times a second, and only with you within 60 m. The one out the front waves when you come up
  let moved = 0, hello = 0;
  function frame(now, pos) {
    if (!enabled || !pos) return;
    for (const handle of models.values()) if (handle?.ian) try { handle.ian.frame(now, pos); } catch (error) { console.warn("Inverloch: Ian stopped", error); handle.ian.remove(); handle.ian = null; }
    if (now - moved < 33) return;
    const far = Math.hypot(pos.x - lions.AT[0], pos.z - lions.AT[1]), dt = Math.min(.1, (now - moved) / 1000);
    moved = now;
    if (far > 60) return;
    hello += ((far < 11 ? 1 : 0) - hello) * Math.min(1, dt * 4);
    for (const handle of models.values()) if (handle?.arms) handle.own.frame(now / 1000, hello).forEach((matrix, i) => handle.arms.setMatrix(i, matrix));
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
      if (standing.some(stall => overlapsPose(stall, pose))) return false;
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
  return { get enabled() { return enabled; }, setEnabled, install, frame, stalls };
}
