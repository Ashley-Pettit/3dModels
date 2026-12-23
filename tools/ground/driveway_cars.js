// What the town's own data doesn't know about, checked in the running game: is each place driveway_cars.py picked clear of the walls and
// fences the app adds? Paste into the console of the town (or run it in a scripted browser with window.BS exposed), with PLAN the plan's list:
//   drivewayCheck(PLAN)  ->  the numbers of the cars whose place is blocked, for blocked.json
globalThis.drivewayCheck = PLAN => { const T = BS.town, m = T.model, solid = T.invStatic || T.carWalls, owns = T.car.probe?.()?.owns || [], out = [];
  for (const [i, x, z, h] of PLAN) { const s = Math.sin(h), c = Math.cos(h), L = 2.3, W = 0.95; let why = "";
    // (a parked car standing there already isn't a wall, so the place is tried with the cars left out)
    if (solid) { const hit = solid.obstacle?.(x, z, h, L, W); if (hit ? hit.key === undefined : !solid.obstacle && solid.depth(x, z, h, L, W) > 0) why = "wall"; }
    if (!why) for (const u of [-L, -L / 2, 0, L / 2, L]) for (const v of [-W, 0, W]) if (m.solidAt?.(x + s * u + c * v, z + c * u - s * v) && !(T.invStatic)) why = "building";
    // (a slope steeper than a car stands on, or a step up in it)
    if (!why) { const y = u => m.groundAt(x + s * u, z + c * u), ys = [-L, -L / 2, 0, L / 2, L].map(y); if (Math.abs(ys[4] - ys[0]) > 1.6 || ys.some((v, k) => k && Math.abs(v - ys[k - 1]) > 0.6)) why = "steep"; }
    if (!why && owns.some(o => Math.hypot(o.x - x, o.z - z) < 5)) why = "one of the app's cars"; if (why) out.push([i, why]); }
  return out; };
