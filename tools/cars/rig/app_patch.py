import re,sys
F='/home/claude/3dmodels/app.html'; s=open(F).read(); car=open('/home/user/rig/gen/car.js').read()
def cut(a,b,new,inc=True):
    global s
    i=s.index(a); assert s.count(a)==1,(s.count(a),a[:60]); j=s.index(b,i)+(len(b) if inc else 0); s=s[:i]+new+s[j:]
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# 1. the shapes and what draws them
HEAD='''  // The town's cars: a sedan, an SUV and a dual-cab ute, in every town (Ash, 30 December 2026: "The model barely changed", then "just try yourself to build a better car"). They were Bangerz's shapes of 25 November 2026, about 290
  // flat faces each. Now each is worked out here from its measurements (K): a curved skin with the wheel arches cut into it, raked glass, lamps and a grille that follow the panels, spoked wheels, and a cabin with the driver on the
  // right. Nobody's make is copied. Nose to +Z, wheels on y = 0, +X its left, -X its right. A normal at half length marks what shines, and one at a quarter a lamp, lit after dark (townGloss). Nothing of it is stored: a shape is made the first time it's wanted, in about 25 ms or less
'''
FUNCS='''
  const townCarKind = kind => ((kind | 0) % 3 + 3) % 3;
  // (where you sit in each: seat, the middle of its cushion forwards; wheel, the middle of the steering wheel; cushion, how high; dash, how far forward your knees go; roof, how high the inside of its roof is over you)
  const TOWN_DRIVES = townCarModel.K.map(D => ({ seat: D.seat.z, wheel: D.wheel, cushion: D.seat.y + 0.01, dash: D.wheel[2] + 0.17, roof: D.H - 0.065 }));
  // ...and how that shows on the car's paint: a little of the sky in it, more of it the flatter you see it, over the ground below the skyline. For a car's own materials. all: every bit of it shines (a window)
  const townGloss = globalThis.anCarGloss = (mat, all) => { const was = mat.onBeforeCompile, key = mat.customProgramCacheKey?.bind(mat); if (mat.userData.shines) return mat; mat.userData.shines = true;
    mat.onBeforeCompile = function (s, r) { was?.call(this, s, r); if (!/#include <begin_vertex>/.test(s.vertexShader) || !/#include <(opaque|output)_fragment>/.test(s.fragmentShader)) return;
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\\nvarying float vShines;").replace("#include <begin_vertex>", `#include <begin_vertex>\\nvShines = ${all ? "1.0" : "length(normal) > 0.75 ? 0.0 : length(normal) > 0.37 ? 1.0 : 2.0"};`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\\nvarying float vShines;").replace(/#include <(opaque|output)_fragment>/, q => `#if NUM_HEMI_LIGHTS > 0
{ vec3 seen = normalize(vViewPosition), way = inverseTransformDirection(reflect(-seen, normal), viewMatrix); float flat_ = pow(1.0 - clamp(abs(dot(normal, seen)), 0.0, 1.0), 4.0), shine = (vShines > 1.5 ? 0.6 : vShines) * (0.1 + 0.7 * flat_);
vec3 above = hemisphereLights[0].skyColor * mix(1.0, 0.5, smoothstep(0.0, 0.8, way.y)), sees = mix(hemisphereLights[0].groundColor * 0.35, above, smoothstep(-0.04, 0.05, way.y)) * 0.45;
outgoingLight = mix(outgoingLight, sees, shine); diffuseColor.a = mix(diffuseColor.a, 1.0, shine * 0.8); if (vShines > 1.5) outgoingLight += diffuseColor.rgb * mix(1.6, 0.12, smoothstep(0.15, 1.0, dot(hemisphereLights[0].skyColor, vec3(0.333)))); }
#endif
${q}`); };
    mat.customProgramCacheKey = () => (key ? key() : "") + (all ? "|shines all" : "|shines"); return mat; };
  // a car's shape as one part for the model's addParts, in its colour. few: true, only standing about, among many ("bare"); "lite", "near" or "whole" (one you're in or beside); "police", whole, with its sides left clear for its markings
  const townCarBits = (k, level) => { const Q = townCarModel(k, level), key = "bits"; return Q[key] ||= (() => { const n = Q.paint.p.length, P = new Float32Array(n + Q.trim.p.length), N = new Float32Array(P.length); P.set(Q.paint.p); P.set(Q.trim.p, n); for (let i = 0; i < n; i++) N[i] = Q.paint.n[i] * 0.5; for (let i = 0; i < Q.trim.n.length; i++) N[n + i] = Q.trim.n[i] * (Q.trim.lamp[(i / 3) | 0] ? 0.25 : 1); return { P, N, n }; })(); };
  const townCarLevel = few => few === true ? "bare" : few === "police" ? "plain" : few || "whole";
  function townCarPart(kind, hex, few) { const k = townCarKind(kind), level = townCarLevel(few), Q = townCarModel(k, level), { P, N, n } = townCarBits(k, level), v = parseInt(String(hex).replace("#", ""), 16), paint = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map(c => Math.pow(c / 255, 2.2)), C = new Float32Array(P.length);
    for (let i = 0; i < n; i++) C[i] = Q.paint.c[i] * paint[i % 3]; C.set(Q.trim.c, n); return { positions: P.slice(), normals: N.slice(), colors: C, color: [1, 1, 1], roughness: 0.42, doubleSide: true, shines: "paint", painted: n / 3 }; }
  // ...and that car's window panes, as a see-through part of their own, to go beside it (same matrix)
  function townCarGlass(kind, few) { const g = townCarModel(townCarKind(kind), townCarLevel(few)).glass; return { positions: g.p.slice(), normals: g.n.slice(), colors: g.c.slice(), color: [1, 1, 1], roughness: 0.12, opacity: 0.32, doubleSide: true, shines: "all" }; }
  // Its lamps as they light, as parts: "brake" (both tail lamps and the one up in the back window), or "turn" with its side (1 its left, -1 its right)
  function townCarLamps(kind, which, side) { const q = townCarModel(townCarKind(kind))[which], keep = []; for (let i = 0; i < q.p.length; i += 9) if (!side || (q.p[i] + q.p[i + 3] + q.p[i + 6]) * side > 0) keep.push(i); const pick = a => { const o = new Float32Array(keep.length * 9); keep.forEach((i, j) => o.set(a.subarray(i, i + 9), j * 9)); return o; };
    return { positions: pick(q.p), normals: pick(q.n), colors: pick(q.c), color: [1, 1, 1], unlit: true, doubleSide: true }; }
  globalThis.anCarLamps = townCarLamps;
  // The models draw their own parked and driven cars with it, into a builder of theirs (b, in its frame): Moorooka's and Logan's with anCarShape (the paint, then the trim: it says how many corners are paint) and anCarGlass, Inverloch's with
  // anCarInto (the paint, the trim and the glass each into one of its own). Logan bakes hundreds of cars into the town and Moorooka's stand by the tile, so theirs are the plainer ones till you're close.
  // (Logan on a phone at low quality: every parked car is the far car. Ash's iPhone, 11 December 2026, closed Logan about 10 s in holding 231 MB of 3D shapes. window.anLiteCars is set by townModelPair's make)
  const townCarPour = (b, q, paint, shine, lit) => { const { p, n, c } = q, at = (j, a) => [n[j] * b.c + n[j + 2] * b.s, n[j + 1], n[j + 2] * b.c - n[j] * b.s].map(v => v * a), mul = paint || [1, 1, 1];
    for (let i = 0; i < p.length; i += 9) { b.tri(p[i], p[i + 1], p[i + 2], p[i + 3], p[i + 4], p[i + 5], p[i + 6], p[i + 7], p[i + 8], [c[i] * mul[0], c[i + 1] * mul[1], c[i + 2] * mul[2]]);
      if (b.nor) { const e = b.nor.length - 9; for (let v = 0; v < 3; v++) { const m = at(i + v * 3, shine ? 0.5 : lit && q.lamp?.[i / 3 + v] ? 0.25 : 1); for (let q = 0; q < 3; q++) { b.nor[e + v * 3 + q] = m[q]; b.col[e + v * 3 + q] = c[i + v * 3 + q] * mul[q]; } } }
      else if (b.anR?.n) for (let v = 0; v < 3; v++) { const e = (b.anN - 3 + v) * 4, m = at(i + v * 3, shine ? 0.5 : lit && q.lamp?.[i / 3 + v] ? 0.25 : 1); for (let q = 0; q < 3; q++) { b.anR.n[e + q] = Math.round(m[q] * 127); b.anR.c[e + q] = Math.round(Math.max(0, Math.min(1, c[i + v * 3 + q] * mul[q])) * 65535); } } } };
  const townCarStands = few => few || (window.anFewTrim ? "lite" : "bare");
  window.anCarShape = (b, kind, paint, few) => { if (window.anLiteCars) { window.anCarFar(b, kind, paint); return 0; } const Q = townCarModel(townCarKind(kind), townCarStands(few)); townCarPour(b, Q.paint, paint, !!(few || window.anFewTrim)); townCarPour(b, Q.trim, null, false, few === "whole"); return Q.paint.p.length / 3; };
  window.anCarGlass = (b, kind, few) => { if (!window.anLiteCars) townCarPour(b, townCarModel(townCarKind(kind), townCarStands(few)).glass); };
  window.anCarFar = (b, kind, paint, dot) => { const Q = townCarModel(townCarKind(kind), dot ? "dot" : "mid"); townCarPour(b, Q.paint, paint); townCarPour(b, Q.trim); };
  window.anCarInto = (kind, body, trim, paint, glass, few) => { const Q = townCarModel(townCarKind(kind), few === true ? "lite" : few || (glass ? "whole" : "lite")), lit = !few || few === "near" || few === "whole"; townCarPour(body, Q.paint, paint, true); townCarPour(trim, Q.trim, null, false, lit); townCarPour(glass || trim, Q.glass); };
'''
i=s.index("  // Inverloch's new cars in every town (Ash, 25 November 2026:"); j=s.index("  // ---- turning wheels: a silver five-spoke hubcap",i)
s=s[:i]+HEAD+car+FUNCS+s[j:]
# 2. the first go at more detail, and the old parts
cut("  // What each car has besides Bangerz's shapes (Ash, 30 December 2026:","  const TOWN_DRIVES = [","  // A steering wheel (Ash, 30 December 2026: \"fix how a person looks inside them\"): [twelve numbers, its colour, \"in\"]\n  const TOWN_DRIVES = [")
cut("  const TOWN_DRIVES = [{ seat: -0.055","\n","")
cut("  const townCarMores = [], townCarMore =","  globalThis.anCarMore = townCarMore;\n","")
cut("  // (few: only standing there. \"police\": its doors are for its markings)\n","  // ...and that car's window panes, as a see-through part of their own, to go beside it (same matrix)\n","")
cut("  function townCarGlass(kind) { const k = ((kind | 0) % 3 + 3) % 3; townCarPart(k,","opacity: 0.34, doubleSide: true }; }\n","")
# 3. lamps
cut("  // Amber indicators for Moorooka's and Logan's cars, which the app draws itself","  const TOWN_LAMPS = [[2.188, 0.66, 0.765, -2.188, 0.63, 0.81], [2.188, 0.72, 0.825, -2.188, 0.61, 0.92], [2.228, 0.765, 0.87, -2.308, 0.655, 0.965]];\n",
"""  // Amber indicators for Moorooka's and Logan's cars, which the app draws itself (Inverloch's model draws its own, the same ones: anCarLamps). Ash, 25 November 2026: "Merge the indicators into the other maps". Each side has a strip in its
  // headlamp and one in its tail lamp, following the panels, just proud of them (townCarLamps). In the car's own frame +Z is the nose and +X its left
""")
r("    const k = own || kind < 0 ? 0 : (kind | 0) % 3, [nz, n0, n1, tz, t0, t1] = TOWN_LAMPS[k], front = kind < 0 ? 2.228 : nz, back = kind < 0 ? -2.308 : tz;\n","    if (!own) return townCarLamps(kind, \"turn\", side);\n")
r("""    if (own) { quad(side * 0.74, side * 0.86, 0.48, 0.6, 2.19); quad(side * 0.74, side * 0.86, 0.58, 0.68, -2.19); }
    else { quad(side * 0.557, side * 0.725, n0, n1, front + 0.02); quad(side * 0.602, side * 0.725, t0, t1, back - 0.02); }""","""    quad(side * 0.74, side * 0.86, 0.48, 0.6, 2.19); quad(side * 0.74, side * 0.86, 0.58, 0.68, -2.19);""")
cut("  // The brake lights: both tail lamps lit bright red (Ash, 23 December 2026,","  const TOWN_BRAKES = {","""  // The brake lights (Ash, 23 December 2026, "Add breaking lights onto cars if i reverse thrust"): the car you're driving, while you pull back or have the handbrake on. They were flat red boxes over the lamps until 30 December 2026 (Ash:
  // "The break light is ugly"). The town's cars have their own: the lens aglow round the corner, its bar at full, and the one up in the back window (townCarLamps). The rest have x, y and z of each lamp by what it is, just proud of the
  // lamp it has: a deep red lens and a brighter middle. The hot rod has no tail lamps, so none
  const TOWN_BRAKES = {""")
cut("    const L = Array.isArray(kind) ? kind : TOWN_BRAKES[kind] || (l =>","    return { set(on, matrix) {","""    const L = Array.isArray(kind) ? kind : TOWN_BRAKES[kind]; let h = null, lit = false, at = null;
    const make = () => { if (!L) return m.addParts([{ ...townCarLamps(kind, "brake"), matrix: TOWN_SIGNAL_AWAY.slice() }]); const P = [], K = [], [x0, x1, y0, y1, z] = L, a = (x1 - x0) * 0.16, b = (y1 - y0) * 0.2;
      for (const s of [-1, 1]) for (const [u0, u1, v0, v1, w, c] of [[x0, x1, y0, y1, z, [0.5, 0.008, 0.006]], [x0 + a, x1 - a, y0 + b, y1 - b, z - 0.006, [1, 0.11, 0.07]]]) { P.push(s * u0, v0, w, s * u1, v0, w, s * u1, v1, w, s * u0, v0, w, s * u1, v1, w, s * u0, v1, w); for (let i = 0; i < 6; i++) K.push(...c); }
      const N = new Float32Array(P.length); for (let i = 2; i < N.length; i += 3) N[i] = -1;
      return m.addParts([{ positions: new Float32Array(P), normals: N, colors: new Float32Array(K), color: [1, 1, 1], unlit: true, doubleSide: true, matrix: TOWN_SIGNAL_AWAY.slice() }]); };
    return { set(on, matrix) {""")
r('{ ...townCarPart(kind, colour), matrix }, { ...townCarGlass(kind), matrix }]), sig = townSignals(m, kind);','{ ...townCarPart(kind, colour, "near"), matrix }, { ...townCarGlass(kind, "near"), matrix }]), sig = townSignals(m, kind);')
r("panes = [0, 1, 2].map(k => townCarGlass(k));","panes = [0, 1, 2].map(k => townCarGlass(k, true));")
# 4. wheels turning
r("const TOWN_WHEELS = { new: { x: 0.918, y: 0.34, r: 0.32, z: [1.38, -1.35] }, old:","const TOWN_WHEELS = { old:")
r("if (townWheelCache[key]) return townWheelCache[key];\n","""if (townWheelCache[key]) return townWheelCache[key];
    if (lay !== "old") return townWheelCache[key] = townCarModel.spin(townCarKind(lay)).map(q => ({ positions: lift ? q.p.map((v, i) => i % 3 === 1 ? v + lift : v) : q.p, normals: q.n, colors: q.c, color: [1, 1, 1], roughness: 0.4, doubleSide: true }));
""")
r("r = TOWN_WHEELS[lay].r; let ang","r = lay === \"old\" ? TOWN_WHEELS.old.r : townCarModel.K[townCarKind(lay)].R; let ang")
r('C.spin = townSpinner(m, "new", contact','C.spin = townSpinner(m, C.kind | 0, contact')
r('q.spin = townSpinner(m, base === "gold" || lc === "o" ? "old" : "new", lc','q.spin = townSpinner(m, base === "gold" || lc === "o" ? "old" : U ? U.car : +(/^[0-2](?=[0-9a-f]{6})/.exec(lc || "")?.[0] || 0), lc')
r('const lay = car.own && car.own.carKind == null ? "old" : "new", lift','const lay = car.own && car.own.carKind == null && car.U?.car == null ? "old" : townCarKind(car.own ? car.own.carKind ?? car.U?.car : car.kind), lift')
r('T.cfg?.place === "moo" ? 0 : -1);','car.kind ?? 0);')
# 5. your seat
cut("    // in it already. room: how tall you can be there,","    C.seat = () => {","    // in it already. room: how tall you can be there, from your feet to 3 cm under the roof over the seat\n    C.seat = () => {")
r('at = U?.sit || [D.wheel[0], [-0.3, -0.24, -0.2][k], D.seat + 0.06], q = C.pose();','at = U?.sit || [D.wheel[0], D.cushion + 0.03 - 0.86 * TOWN_SAT, D.seat - 0.05], q = C.pose();')
r("// (bring: Moorooka's and Logan's own parked cars have no steering wheel, nor has the surf club's ute, so it comes with you. Logan's stand 20 cm higher than they're put)","// (bring: a vehicle drawn with no steering wheel has one come with you. Logan's stand 20 cm higher than they're put)")
r('cushion: U?.cushion || [0.87, 0.93, 0.975][k], dash: U?.dash, bring: !!U || !own, room: (U?.roof || ROOF[car.own ? car.own.carKind ?? car.U?.car : car.kind] || ROOF[0]) - 0.03 - at[1] }; };','cushion: U?.cushion || D.cushion, dash: U?.dash || D.dash, bring: !!U, room: (U?.roof || D.roof) - 0.03 - at[1] }; };')
r('key: U ? car.unit : k + (own ? "" : "+"), at,','key: U ? car.unit : k, at,')
r('own = !!car.own || T.cfg?.place === "inv", at =','at =')
# 6. striped cars: plain ones in the baked lot, a finer one of its own near you
r('Nb = B.normals, HW = 0.18;','Nb = B.normals.map((v, i, a) => { const j = i - i % 3; return v / (Math.hypot(a[j], a[j + 1], a[j + 2]) || 1); }), HW = 0.18;')
r('const stripeLook = S => [stripeOn(townCarPart(S.kind, S.col[0]), S.col[1]), townCarGlass(S.kind)];','const stripeLook = (S, few) => [stripeOn(townCarPart(S.kind, S.col[0], few), S.col[1]), townCarGlass(S.kind, few)];')
r('stripeLook(S).forEach((part, j)','stripeLook(S, "lite").forEach((part, j)')
r('car.U?.brakes ? car.U.brakes : car.own ?','car.U?.brakes ? car.U.brakes : car.U?.car != null ? car.U.car : car.own ?')
r('!car.van && !car.moto && !car.U?.body && !car.own?.boatLook) { const lay','!car.van && !car.moto && (!car.U?.body || car.U.car != null) && !car.own?.boatLook) { const lay')
r('service-vehicles.mjs?v=6','service-vehicles.mjs?v=7')
r('inverloch-model-v78-13cee243.js?v=79','inverloch-model-v78-13cee243.js?v=80'); r('moorooka/moorooka-model.js?v=129','moorooka/moorooka-model.js?v=130'); r('logan/logan-model.js?v=86','logan/logan-model.js?v=87')
r('let o = [s * 0.3, -1, -0.15];','let o = [s * 0.1, -1, -0.15];')
r('{ at: [x, y, z], k, cushion, wheel: W, dash = 0.64, bring }) {','{ at: [x, y, z], k, cushion, wheel: W, dash = 0.64, bring, room = 9, tall = 1 }) { const HEAD = 1.7, soft = tall > HEAD && room < tall * k ? Math.max(0.1, (room / k - HEAD) / (tall - HEAD)) : 1, up = v => v > HEAD ? HEAD + (v - HEAD) * soft : v;  /* (a tall hat gives under the roof before you get any smaller) */')
r('y + body.positions[i + 1] * k, z +','y + up(body.positions[i + 1]) * k, z +')
r('{ ...seat, k: Math.min(TOWN_SAT, seat.room / tall) }','{ ...seat, tall, k: Math.min(TOWN_SAT, Math.max(0.88, seat.room / tall)) }')
open(F,'w').write(s); print('ok',len(s))
