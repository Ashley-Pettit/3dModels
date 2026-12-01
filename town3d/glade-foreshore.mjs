export { clearings, loadGlade } from "./glade-soundshell.mjs";
import { installGlade as installSoundshell } from "./glade-soundshell.mjs";
import { gladeWalkingRoute, installGladeWalking } from "./glade-walking.mjs";

export function installGlade(THREE, kit, collision) {
  const soundshell = installSoundshell(THREE, kit, collision);
  const fitted = new WeakMap();
  return {
    ...soundshell,
    jumps: [...soundshell.jumps, ...gladeWalkingRoute.jumps],
    route: gladeWalkingRoute,
    heightAt(model, x, z, base) {
      const y = soundshell.heightAt(model, x, z, base);
      return fitted.get(model)?.heightAt(x, z, y) ?? y;
    },
    install(model) {
      if (fitted.has(model)) return;
      soundshell.install(model);
      fitted.set(model, installGladeWalking(THREE, model));
    },
  };
}
