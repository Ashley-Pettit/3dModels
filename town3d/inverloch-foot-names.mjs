// The black and white place names, on foot (Ash, 1 January 2027: "On foot I often see black and white labels that I cant actually get to", "No change to sky view", and, asked how they should work, "Only places you
// can see"). They were made to be looked down on: over the middle of the roof, 12 to 26 m up, and shown from 350 m off through whatever was in the way. Walking round town that was four names out of five with the place
// itself behind other buildings, and a name slid off the top of the screen 40 m before you got to it.
// So on foot a name stands where you'd walk in, 4 m up, and it's there only within 150 m with no building or hill between you and it. In Sky view, and in anything you drive or fly, it's all as it was: this
// isn't asked (`anOnFoot` in app.html). The names themselves, and where they stand from above, are the model's (tools/town/inverloch_place_names.py); tools/town/inverloch_names_on_foot.py is what has the model ask here.
// Nothing here is drawn or fetched. It's a few sums a frame: one name's looked at in each, the one that's waited longest, so with six near you each is looked at ten times a second.

// Each name's spot, by its id in the model: [x, z, how high if it isn't UP, round]. `round`: for something you look at from every side and can't go into, how far out from the spot is still it, and not something in the way.
// A new name in the model needs one here (tools/test-inverloch-foot-names.mjs): where the door is, from the town's own file for the place if it has one, or the middle of a park or a beach
export const SPOTS = {
  town: [-152, -359.5],           // the paved corner at the crossing, where the two main streets meet
  jetty: [344.5, -156],           // its land end, by the boat ramp
  surf: [-2452.5, 1038],          // the end of the club, seen from its car park and from the beach
  eagles: [-5107, 3795, 7, 30],   // on the stack
  hub: [-199.5, -385.5],          // the front doors
  espy: [-98, -333.6],            // the front door, on A'Beckett Street
  rainbow: [-108, -189.8],        // the playground
  screw: [2171.5, -354.5],        // the walking track
  smythe: [574.7, 1065.7],
  oval: [-277.8, -561.7],         // the middle of the oval
  camping: [1262, -262],          // the road in among the vans
  norman: [-1602, 1030],
  caves: [-4319.2, 2839.5],       // the foot of the cliff
  angling: [1003.8, -272.6],      // the front door
  industrial: [-980, -1002],      // the corner you turn in at
  transfer: [1840.2, -610.9],
  flatrocks: [-3822, 2121],
  bunurong: [-70.9, -265.1],      // the deck and its glass doors
  glade: [16.5, -190],            // the grass in front of the soundshell
  racv: [-3801.1, 1329.5],        // the porch, on the car park's side
  shack: [-6213.5, 3873.1],
  yacht: [110.6, -154.2],         // the car park's end
  rsl: [-338, -451],              // the arch, at the street end
  inlethotel: [19.1, -268.8],     // the main doors
  cornerstore: [934.6, -316.9],   // the door on the corner
  school: [-145.6, -648.4],       // the front doors
  bowls: [213.3, -159.9],         // between the greens, by the club
  tennis: [499, -1060],           // the terrace
  police: [-244.8, -658.9],       // the front door
  thompson: [787, -1106] };       // the pitch
// (open water: nowhere to walk to, so these two are only for Sky view)
export const SKY_ONLY = ["inlet", "strait"];

export const NEAR = 150, UP = 4;
// A building counts as this high, so a name isn't seen over a roof. Something narrower than this (a pier, a front fence, a bin store), or no bigger than that both ways (a market stall, a garden shed), doesn't hide anything.
// Ground hides it once it's this far over the line
const TALL = 4.5, NARROW = 2.2, SMALL = 4, UNDER = .3, STEP = 5;
const size = B => { if (!B.footSize) { let w = Infinity, l = 0; for (const e of B.edges) { let a = Infinity, b = -Infinity; for (const p of B.edges) { const q = p.x * e.nx + p.z * e.nz; a = Math.min(a, q); b = Math.max(b, q); } w = Math.min(w, b - a); l = Math.max(l, b - a); } B.footSize = [w, l]; } return B.footSize; };
export const hides = B => { if (B.tree || B.car || B.post) return false; const [w, l] = size(B); return w >= NARROW && l >= SMALL; };

// Can you see it from here? eye and spot: { x, y, z }; spot.round as above. trace: the walls' own (src/explore/collision.mjs)
export function sees(eye, spot, trace, ground) {
  const dx = spot.x - eye.x, dy = spot.y - eye.y, dz = spot.z - eye.z, d = Math.hypot(dx, dz), end = d ? 1 - (spot.round || 0) / d : 0; if (end <= 0) return true;
  for (let i = 1, n = Math.floor(d * end / STEP); i < n; i++) { const s = i * STEP / d; if (eye.y + dy * s < ground(eye.x + dx * s, eye.z + dz * s) - UNDER) return false; }
  return !trace(eye.x, eye.z, spot.x, spot.z, (B, s) => s < end && hides(B) && eye.y + dy * s - ground(eye.x + dx * s, eye.z + dz * s) < TALL);
}

// What the model asks at the start of each frame you're on foot: where the view is, for a function that says where a place's name goes ({ x, y, z, maxDist }, the model's own kind of place: 0 and it isn't shown)
export function footNames({ trace, ground, deck = () => null }) {
  const all = new Map(Object.entries(SPOTS).map(([id, [x, z, up = UP, round = 0]]) => [id, { x, y: null, z, up, round, maxDist: 0, turn: 0, missed: 0 }])), none = { x: 0, y: 0, z: 0, maxDist: 0 }; let turn = 0;
  const at = p => all.get(p.id) || none;
  return eye => { let next = null;
    for (const S of all.values()) { if (Math.hypot(S.x - eye.x, S.z - eye.z) >= NEAR) { S.maxDist = 0; S.turn = 0; continue; } if (!next || S.turn < next.turn) next = S; }
    if (next) { const S = next; S.y ??= Math.max(ground(S.x, S.z), deck(S.x, S.z) ?? -Infinity) + S.up; S.turn = ++turn;
      // (it goes on the second look that can't see it, so a name doesn't blink as the corner of something goes past)
      if (sees(eye, S, trace, ground)) { S.maxDist = Infinity; S.missed = 0; } else if (++S.missed > 1) S.maxDist = 0; }
    return at; };
}
