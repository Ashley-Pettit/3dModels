export { loadGlade } from "./glade-soundshell.mjs";
import { clearings as shellClearings, installGlade as installSoundshell } from "./glade-soundshell.mjs";
import { gladeWalkingRoute, installGladeWalking } from "./glade-walking.mjs";
import { gladeDetails } from "./glade-details.mjs";
import { createGladeMarket } from "./glade-market.mjs";

// V52's packed house 5921 is centred inside the handoff's stone shelter.
export const clearings = [...shellClearings, { lat: -38.63525689, lon: 145.72968417, r: .16 }];

export function installGlade(THREE, kit, collision) {
  const details = gladeDetails(THREE, collision);
  const soundshell = installSoundshell(THREE, kit, collision, details);
  const fitted = new WeakMap();
  const market = createGladeMarket(THREE, collision, gladeWalkingRoute);
  return {
    ...soundshell,
    jumps: [...soundshell.jumps, ...gladeWalkingRoute.jumps],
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
