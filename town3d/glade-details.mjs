import { gladeWorld } from "./glade-soundshell.mjs";

const MATRIX = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const SHADE = [[.224, .164, .124], [.269, .197, .147], [.193, .142, .108], [.290, .216, .169]];
const CAP = [.366, .346, .296], MORTAR = [.355, .310, .246];
const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => { const t = clamp(x); return t * t * (3 - 2 * t); };

// The furniture positions and silhouettes follow the editable Glade handoff.
const world = (px, pz) => gladeWorld((px - 1080) * .057, (pz - 478) * .057);
const picnic = [[1654, 651, .09], [833, -82, .28]];
const bins = [[660, 164], [1988, 765]];
const shrubs = [[-27.6, -188.3, .48], [-29.5, -190.2, .55], [-26.2, -190.0, .36], [-27.65, -200.0, .52]];
const timber = 0x765b48, metal = 0x414c47;

function batch() {
  const positions = [], colors = [];
  const write = (p, color) => { positions.push(...p); colors.push(...color); };
  const quad = (a, b, c, d, color) => [a, b, c, a, c, d].forEach(p => write(p, color));
  const part = () => ({ positions: Float32Array.from(positions), colors: Float32Array.from(colors),
    roughness: .94, doubleSide: true, matrix: MATRIX });
  return { write, quad, part };
}

function apronMask() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const mask = ctx.createImageData(64, 64);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const i = (y * 64 + x) * 4, t = 1 - y / 63, u = x / 63;
    const lateral = Math.min(u, 1 - u);
    const drift = .026 * Math.sin(u * 32) * (1 - t);
    const alpha = smooth((lateral + drift) / .18) * smooth((t + drift) / .54);
    mask.data.set([255, 255, 255, Math.round(255 * alpha)], i);
  }
  ctx.putImageData(mask, 0, 0);
  return canvas;
}

function stoneFacing(model, outline, top) {
  const { quad, part } = batch();
  for (let edge = 0; edge < outline.length; edge++) {
    const a = outline[edge], b = outline[(edge + 1) % outline.length];
    const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const blocks = Math.ceil(span / .63);
    const at = i => [a[0] + (b[0] - a[0]) * i / blocks, a[1] + (b[1] - a[1]) * i / blocks];
    for (let col = 0; col < blocks; col++) {
      const p = at(col), q = at(col + 1), gy = [p, q].map(v => model.groundAt(...v) - .045);
      const panel = (high, low, color) => {
        const y0 = Math.max(gy[0], low), y1 = Math.max(gy[1], low);
        if (high <= y0 && high <= y1) return;
        quad([p[0], Math.max(high, y0), p[1]], [q[0], Math.max(high, y1), q[1]],
          [q[0], y1, q[1]], [p[0], y0, p[1]], color);
      };
      panel(top, top - .11, CAP);
      for (let row = 0, y = top - .11; y > Math.min(...gy); y -= .22, row++) {
        panel(y, y - .199, SHADE[(col * 3 + row * 5 + edge * 3 + (row >> 1)) % SHADE.length]);
        panel(y - .199, y - .22, MORTAR);
      }
    }
  }
  return part();
}

function installFurniture(THREE, model) {
  const mesh = batch(), cube = new THREE.BoxGeometry(1, 1, 1), leaf = new THREE.IcosahedronGeometry(1, 1);
  const rgb = new THREE.Color(), ground = (x,z) => model.groundAt(x,z);
  const fixtures = (origin, yaw) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), [x, z] = origin;
    const at = (u, v) => [x + u * c + v * s, z - u * s + v * c];
    const shape = (geo,u,v,y,w,h,d,hex) => {
      const color = rgb.setHex(hex).toArray();
      const p = geo.attributes.position, ids = geo.index?.array ?? Array.from({ length: p.count }, (_, i) => i);
      for (const i of ids) {
        const [X, Z] = at(u + p.getX(i) * w, v + p.getZ(i) * d);
        mesh.write([X, y + p.getY(i) * h, Z], color);
      }
    };
    const rest = (u, v, bottom, height, width, depth, hex) => shape(cube,u,v,(bottom + height) / 2,width,height - bottom,depth,hex);
    return { at, rest, shape };
  };
  for (const [px,pz,yaw] of picnic) {
    const pos = world(px, pz), { at, rest } = fixtures(pos, yaw + .22557);
    const y = ground(...pos);
    for (const u of [-.65,.65]) for (const v of [-.65,0,.65]) {
      rest(u,v,ground(...at(u,v))-.03,y+(v ? .48 : .78), .075,.10,metal);
    }
    for (const v of [-.65,.65]) rest(0,v,y+.43,y+.52,1.92,.26,timber);
    for (const v of [-.25,-.085,.085,.25]) rest(0,v,y+.76,y+.83,1.98,.151,timber);
  }
  for (const [px,pz] of bins) {
    const { at, rest } = fixtures(world(px,pz), .22557);
    for (const [u, lid] of [[-.31,0xc34f40],[.31,0xcba849]]) {
      const y = ground(...at(u,0));
      rest(u,0,y-.02,y+.86,.49,.53,0x3e544a);
      rest(u,0,y+.86,y+.94,.54,.56,lid);
    }
  }
  shrubs.forEach(([x,z,size], i) => {
    const { shape } = fixtures([x,z], i * 1.92);
    for (let j = -1; j <= 1; j++) shape(leaf,j*size*.48,.1*j,ground(x,z)+size*.28,
      size*.73,size*(.62 - Math.abs(j)*.11),size*.54,[0x425734,0x526648,0x626b4e][j+1]);
  });
  cube.dispose();
  leaf.dispose();
  model.addParts([mesh.part()]);
}

export function gladeDetails(THREE, collision) {
  for (const [px,pz,yaw] of picnic) collision.worldBox(...world(px,pz), yaw + .22557, 1.98, 1.56);
  for (const [px,pz] of bins) collision.worldBox(...world(px,pz), .22557, 1.16, .56);
  return { apronMask: apronMask(), stoneFacing, install: model => installFurniture(THREE, model) };
}
