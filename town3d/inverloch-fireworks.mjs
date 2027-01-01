// New Year's Eve: the town goes dark and there are fireworks over the footy oval.
// Ash, 31 December 2026: "During 10pm-12pm tonight, render fireworks over the oval, set dark". He's in Brisbane and the town's an hour ahead, so it's on for both:
// 10 pm to 1 am by Inverloch's clock, 9 pm to midnight by his. Any other day it isn't fetched at all (app.html), and the town's at midday as always.
// To see it at any time, put ?fireworks=1 on the town's address. Since 1 January 2027 it's also what Night is, in Settings, and on the guided tour (Ash: "Add a toggle in settings at the top for day or night. For night just use the existing fireworks scene"): set, below.
//
// Light: one piece, one draw and no picture. Every spark is worked out on the graphics chip from where its shell burst and how long ago, so all that's sent in a frame is a few numbers.
// The show goes by the clock, so everybody in town sees the same one. No listeners, no timers, nothing fetched and nothing on the page. A burst is never less than SPACE seconds after the last: no fast flashing.
export const WHEN = [Date.parse("2026-12-31T22:00:00+11:00"), Date.parse("2027-01-01T01:00:00+11:00")], NEWYEAR = [Date.parse("2027-01-01T00:00:00+11:00"), Date.parse("2027-01-01T00:00:00+10:00")];
// Moorooka has it as well (Ash, 1 January 2027: "Move this also to moorooka, day night ... fireworks over the Central part of town"): over, in installFireworks, is where. MOO: Moorooka Square and Moorooka Central, about 110 m from where you start
export const DAY = 12 * 60, NIGHT = 23 * 60, FALL = 12, MOON = 2;      // (minutes of the town's sun, the seconds it takes to get dark, or light again, and how much brighter than its own night)
export const SHELLS = 9, RISE = 1.7, LIFE = 3.7, SPACE = .6; // (each goes up for RISE seconds and burns for LIFE; one bursts every SPACE at most)
export const MOO = [-168, -345];
const ROUND = SHELLS * SPACE, OVAL = [-275.2, -559.3], HUES = [[1, .22, .16], [1, .62, .2], [.3, 1, .42], [.28, .62, 1], [.86, .36, 1], [1, .42, .68], [.92, .95, 1], [.3, .95, .95]], GOLD = [1, .68, .28];
export const on = now => now >= WHEN[0] && now < WHEN[1];
// the town's minute for how far it's got, 0 to 1. It looks like midday till after 6 pm and it's all night by 9, so nearly all of the time goes on what's between: by an even clock a 2 minute sunset was 70 seconds of nothing, then 16 of dusk
// (Ash, later: "Fast forward the first 30 seconds". So what was the first 30 of 120 seconds goes by in 5, and the other 90 are as they were: 95 in all)
const PATH = [[0, DAY], [5 / 95, 1107.5], [35 / 95, 1170], [83 / 95, 1262], [1, NIGHT]];
export const clock = k => { let i = 1; while (i < PATH.length - 1 && k > PATH[i][0]) i++; const [a, m] = PATH[i - 1], [b, n] = PATH[i]; return m + (n - m) * Math.max(0, Math.min(1, (k - a) / (b - a))); };
// how dark that is, 0 to 1
export const gloom = minute => Math.max(0, Math.min(1, (minute - 1180) / 82));
const rnd = (a, b) => { let n = Math.imul(a + 11, 374761393) ^ Math.imul(b + 7, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
// every shell for a while either side of the New Year (both of them), and the last quarter minute of every second minute. About half the rest of the time, so it comes and goes
export const busy = now => NEWYEAR.some(t => now > t - 2e4 && now < t + 9e4) || now % 12e4 > 105e3;

// (all: every shell, whatever the time: the guided tour's, which is only there a quarter of a minute)
// one shell at a moment: null, or [x, y above the ground, z, seconds since it went up, colour, second colour, kind, how big]
// kinds: 0 a ball, 1 a gold willow that hangs, 2 a ring, 3 a ball inside another
export function shell(i, now, all = false, over = OVAL) { const t = now / 1000 - i * SPACE, n = Math.floor(t / ROUND), age = t - n * ROUND, k = n % 1e6 * SHELLS + i, r = j => rnd(k, j); if (!all && r(0) > .55 && !busy(now - age * 1000)) return null;
  const a = r(1) * Math.PI * 2, d = 12 + 38 * r(2), kind = r(3) < .4 ? 0 : r(3) < .62 ? 1 : r(3) < .78 ? 2 : 3, hue = Math.floor(r(4) * HUES.length);
  return [over[0] + Math.cos(a) * d, 104 + 60 * r(5), over[1] + Math.sin(a) * d, age, kind === 1 ? GOLD : HUES[hue], HUES[(hue + 1 + Math.floor(r(6) * (HUES.length - 1))) % HUES.length], kind, .8 + .45 * r(7)]; }

// the sparks: four corners each. position is the way it flies, normal is [its shell, a number of its own, which spark it is from 0 to 1], uv the corner
export function sparks(each) { const N = SHELLS * each, positions = new Float32Array(N * 12), normals = new Float32Array(N * 12), uvs = new Float32Array(N * 8), indices = new Uint16Array(N * 6), G = Math.PI * (3 - Math.sqrt(5));
  for (let s = 0, q = 0; s < SHELLS; s++) for (let e = 0; e < each; e++, q++) { const y = 1 - 2 * (e + .5) / each, r = Math.sqrt(1 - y * y), a = e * G + s, sp = .9 + .2 * rnd(e, s), one = rnd(s, e + 500);
    for (let c = 0; c < 4; c++) { const v = q * 4 + c; positions.set([Math.cos(a) * r * sp, y * sp, Math.sin(a) * r * sp], v * 3); normals.set([s, one, e / each], v * 3); uvs.set([c & 1 ? 1 : -1, c > 1 ? 1 : 0], v * 2); }
    indices.set([0, 1, 3, 0, 3, 2].map(c => q * 4 + c), q * 6); }
  return { positions, normals, uvs, indices }; }

const VERTEX = `
uniform vec4 uAt[${SHELLS}]; uniform vec4 uOne[${SHELLS}]; uniform vec4 uTwo[${SHELLS}]; uniform float uGround;
varying vec3 vCol; varying vec2 vEdge; varying float vGlow;
const float K = 1.5;
vec3 fly(vec3 to, vec3 v, float t, float g) { float d = (1.0 - exp(-K * t)) / K; return to + v * d - vec3(0.0, g * (t - d) / K, 0.0); }
void main() {
  int s = int(normal.x + 0.5); vec4 at = uAt[s], one = uOne[s], two = uTwo[s];
  float age = at.w, b = age - ${RISE.toFixed(2)}, own = normal.y, e = normal.z, kind = one.w, size = two.w;
  vec3 head = at.xyz, tail = at.xyz; float light = 0.0, wide = 0.5; vCol = one.rgb; vGlow = 0.0;
  if (age >= 0.0 && b < 0.0) {
    // on its way up: a few of its sparks strung out behind it
    if (e < 0.08) { vec3 from = vec3(at.x, uGround, at.z); float k = clamp(age / ${RISE.toFixed(2)} - e * 1.6, 0.0, 1.0), j = max(0.0, k - 0.05); head = mix(from, at.xyz, 1.0 - (1.0 - k) * (1.0 - k)); tail = mix(from, at.xyz, 1.0 - (1.0 - j) * (1.0 - j)); light = 0.75 * (1.0 - e * 10.0) * step(0.001, k); vCol = vec3(1.0, 0.72, 0.38); wide = 0.4; }
  } else if (b >= 0.0 && b < ${LIFE.toFixed(2)}) {
    if (e == 0.0) { vGlow = 1.0; light = 0.5 * exp(-b * 5.0); vCol = mix(one.rgb, vec3(1.0), 0.4); }
    else {
      vec3 v = position * 72.0 * size; float g = 7.0, end = 2.3 + 0.7 * own, trail = 0.12;
      if (kind > 0.5 && kind < 1.5) { v *= 0.82; g = 9.0; end = 3.0 + 0.7 * own; trail = 0.34; }
      else if (kind > 1.5 && kind < 2.5) { float a = e * 6.2832; vec3 r = vec3(cos(a), 0.0, sin(a)); float t = one.r * 2.0 + two.g; v = vec3(r.x, r.z * sin(t) , r.z * cos(t)) * 70.0 * size; }
      else if (kind > 2.5 && own > 0.62) { v *= 0.48; vCol = two.rgb; }
      head = fly(at.xyz, v, b, g); tail = fly(at.xyz, v, max(0.0, b - trail), g);
      float left = clamp(1.0 - b / end, 0.0, 1.0); light = pow(left, 0.75) * (left < 0.45 ? 0.55 + 0.45 * sin(b * 38.0 + own * 60.0) : 1.0);
      vCol = mix(vCol, vec3(1.0, 0.95, 0.85), 0.75 * exp(-b * 5.0));
    }
  }
  vec4 h = projectionMatrix * viewMatrix * vec4(head, 1.0), l = projectionMatrix * viewMatrix * vec4(tail, 1.0);
  if (light <= 0.002 || h.w < 0.5 || l.w < 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float px = projectionMatrix[1][1] / projectionMatrix[0][0]; vCol *= light; vEdge = vec2(uv.x, uv.y);
  if (vGlow > 0.5) { h.xy += vec2(uv.x / px, uv.y * 2.0 - 1.0) * 46.0 * size * projectionMatrix[1][1]; vEdge.y = uv.y * 2.0 - 1.0; gl_Position = h; return; }
  vec2 way = (h.xy / h.w - l.xy / l.w) * vec2(px, 1.0); float len = length(way); way = len > 1e-5 ? way / len : vec2(0.0, 1.0);
  float w = max(wide * projectionMatrix[1][1] / h.w, 0.0042); vec4 p = uv.y > 0.5 ? h : l;
  vec2 off = vec2(-way.y, way.x) * uv.x * w + way * (uv.y - 0.5) * 2.0 * w; p.xy += off / vec2(px, 1.0) * p.w; gl_Position = p;
}`, FRAGMENT = `
varying vec3 vCol; varying vec2 vEdge; varying float vGlow;
void main() {
  float a = vGlow > 0.5 ? pow(max(0.0, 1.0 - length(vEdge)), 2.0) : (1.0 - vEdge.x * vEdge.x) * (0.12 + 0.88 * vEdge.y * vEdge.y);
  gl_FragColor = vec4(vCol * a * (vGlow > 0.5 ? 1.0 : 2.1), 1.0);
}`;

// always: the show's on whatever the time (?fireworks=1). held: is there a thumb on a stick. loading: is the loading screen still up, when it can be dark at once
export function installFireworks(T, m, { always = false, small = false, held = () => false, loading = () => false, over = OVAL, scene = () => m.insides?.()?.scene } = {}) {
  // (Moorooka can change to a second copy of itself, for its graphics: then it's that one's sky)
  let Shader = null, sky = null, had = null; const look = () => { const s = scene(); if (!s || s === had) return; had = s; sky = null; set = null; s.traverse(o => { if (!Shader && o.material?.isShaderMaterial) Shader = o.material.constructor; if (!sky && o.isHemisphereLight) sky = o; }); };
  let was = 0, to = 0, minute = DAY, set = null, plain = 0, asked = always, fall = FALL, full = false; look(); if (!Shader) return null;
  const F = { dead: false, dark: 0, mesh: null }, four = () => new Float32Array(SHELLS * 4), at = four().fill(-1), one = four(), two = four(), ground = m.groundAt(...over) || 0;
  const s = sparks(small ? 110 : 190), own = m.addParts([{ ...s, matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], unlit: true, noShade: true, live: true, onMesh: d => { const old = d.material; if (d.geometry) (d.geometry.userData ||= {}).keepArrays = true; d.name = "fireworks"; d.castShadow = d.receiveShadow = false; d.frustumCulled = false; d.renderOrder = 20;
    d.material = new Shader({ uniforms: { uAt: { value: at }, uOne: { value: one }, uTwo: { value: two }, uGround: { value: ground } }, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, blending: 2, side: 2, toneMapped: false }); old.dispose?.(); F.mesh = d; } }]);
  // night or day, as somebody's asked for it, over this many seconds. 0: at once, for behind something. all: every shell
  F.set = (night, secs = FALL, all = false) => { asked = !!night; fall = secs; full = all; };
  // the shells for this frame, and the minute of the day the town's sun should be at. It starts to change only with no thumb on a stick
  F.frame = (now = Date.now()) => { const dt = was ? Math.min(.5, Math.max(0, (now - was) / 1000)) : 0, want = asked || on(now) ? 1 : 0; was = now; if (F.dead) return DAY; if (want !== to && !held()) to = want;
    F.dark = loading() || !(fall > 0) ? to : Math.max(0, Math.min(1, F.dark + (to ? dt : -dt) / fall));
    for (let i = 0; i < SHELLS; i++) { const q = F.dark > .85 ? shell(i, now, full, over) : null; if (!q) { at[i * 4 + 3] = -1; continue; } at[i * 4] = q[0]; at[i * 4 + 1] = ground + q[1]; at[i * 4 + 2] = q[2]; at[i * 4 + 3] = q[3]; one.set(q[4], i * 4); one[i * 4 + 3] = q[6]; two.set(q[5], i * 4); two[i * 4 + 3] = q[7]; }
    return minute = Math.round(clock(F.dark) * 4) / 4; };  // (a quarter of a minute at a time: over a slow sunset the sun isn't moved in every picture)
  // (once the sun's been set: a brighter moonlit sky than the town's own night, so you can still see where you're walking)
  F.light = () => { if (F.dead) return; look(); if (!sky) return; if (minute !== set) { set = minute; plain = sky.intensity; } sky.intensity = plain * (1 + MOON * gloom(minute)); };
  F.dispose = () => { F.dead = true; if (sky && set !== null) sky.intensity = plain; try { own?.remove?.(); } catch {} };
  return F;
}
