export { loadGlade } from "./glade-soundshell.mjs";
import { clearings as shellClearings, installGlade as installSoundshell, soundshellJumps } from "./glade-soundshell.mjs";
import { gladeWalkingRoute, installGladeWalking } from "./glade-walking.mjs";
import { gladeDetails } from "./glade-details.mjs";
import { createGladeMarket } from "./glade-market.mjs";

// V52's packed house 5921 is centred inside the handoff's stone shelter.
// (Explore fetches this file only once you're near the Glade, but clears these spots and lists the Glade's places in Jump to from the
// start: app.html's INV_GLADE_CLEARINGS and INV_GLADE_JUMPS hold copies, checked against these by tools/test-inverloch-glade-lazy.mjs)
export const clearings = [...shellClearings, { lat: -38.63525689, lon: 145.72968417, r: .16 }];
export const gladeJumps = [...soundshellJumps, ...gladeWalkingRoute.jumps];

export function installGlade(THREE, kit, collision) {
  const details = gladeDetails(THREE, collision);
  const soundshell = installSoundshell(THREE, kit, collision, details);
  const fitted = new WeakMap();
  const market = createGladeMarket(THREE, collision, gladeWalkingRoute);
  return {
    ...soundshell,
    jumps: gladeJumps,
    route: gladeWalkingRoute,
    market,
    heightAt(model, x, z, base) {
      const y = soundshell.heightAt(model, x, z, base);
      return fitted.get(model)?.heightAt(x, z, y) ?? y;
    },
    install(model) {
      if (!fitted.has(model)) {
        soundshell.install(model);
        details.install(model);
        fitted.set(model, installGladeWalking(THREE, model));
      }
      market.install(model);
    },
  };
}
