// Thompson Reserve, off Cuttriss Street (Rod, 25 December 2026: "Use to play cricket & soccer, not football. Cricket pitch is 22m long ... There are no football goal posts"). The
// town drew it as a second footy oval, with goal and behind posts, a centre square and 50 m arcs, as OpenStreetMap has it down as one. It's `cricket` in town.json now, which the
// model draws nothing for, and this puts the pitch in the middle.
//
// Where it lies and which way it runs are off Esri's World Imagery, straight down, where the bare strip shows plainly on the green: within a metre or two. It runs about 11 degrees
// off the line the footy posts were on. Its length is Rod's; how wide it is, 2.8 m, is off the same picture. The white lines and the stumps are the laws of cricket's.
// No soccer goals: none were out when the picture was taken. No boundary line either, as none shows.
export const MID = [786.1, -1106.1], WAY = [.577, -.8167], LONG = 22, WIDE = 2.8;
// along the pitch and across it, from its middle
export const at = (u, v) => [MID[0] + WAY[0] * u - WAY[1] * v, MID[1] + WAY[1] * u + WAY[0] * v];
export const BOWLING = 10.06, POPPING = BOWLING - 1.22, RETURN = 1.32, STUMPS = [-.095, 0, .095];
// nobody made up stands on the pitch
export const noPeople = (x, z) => { const a = x - MID[0], b = z - MID[1]; return Math.abs(a * WAY[0] + b * WAY[1]) < 14 && Math.abs(b * WAY[0] - a * WAY[1]) < 4; };

export function build(K) {
  const L = LONG / 2, W = WIDE / 2;
  K.lay(0xb59f7c, [at(-L, -W), at(L, -W), at(L, W), at(-L, W)]);
  for (const s of [-1, 1]) { K.mark([at(s * BOWLING, -RETURN), at(s * BOWLING, RETURN)], .06); K.mark([at(s * POPPING, -W), at(s * POPPING, W)], .06);
    for (const v of [-1, 1]) for (const [a, b] of [[POPPING + .03, BOWLING - .03], [BOWLING + .03, L - .03]]) K.mark([at(s * a, v * (RETURN - .03)), at(s * b, v * (RETURN - .03))], .06);
    const y = K.ground(...at(s * BOWLING, 0)); for (const v of STUMPS) K.box(at(s * BOWLING, v), WAY, .036, .77, .036, y - .06, 0xd9b77a);
    K.box(at(s * BOWLING, 0), [-WAY[1], WAY[0]], .222, .014, .02, y + .71, 0xc79a58); }
}
