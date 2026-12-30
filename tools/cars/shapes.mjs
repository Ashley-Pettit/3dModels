// The town's cars, taken out of app.html for the tests: what draws them (townCarModel and the functions after it), where you sit in each, and the figure of you at the wheel.
import { readFileSync } from "node:fs";
export const app = readFileSync(new URL("../../app.html", import.meta.url), "utf8");
export const cut = (a, b, through = true) => { const i = app.indexOf(a); if (i < 0) throw new Error("Can't find " + a); const j = app.indexOf(b, i); if (j < 0) throw new Error("Can't find " + b); return app.slice(i, j + (through ? b.length : 0)); };
export const carCode = `${cut("  const townPlateLetters = ", "  // ---- turning wheels: a silver", false)}\n${cut("  const townWheel = ", "return out; };")}`;
export const cars = new Function(`${carCode}\n${cut("  const TOWN_SAT = ", "roughness: 0.7, doubleSide: true }; }")}\nreturn { model: townCarModel, carPart: townCarPart, carGlass: townCarGlass, lamps: townCarLamps, gloss: townGloss, DRIVES: TOWN_DRIVES, SAT: TOWN_SAT, atWheel: townAtWheel };`)();
export const { figure, HAIRS, OUTFITS } = new Function(`${cut("  const TOWN_OUTFITS = {", "giant: g === \"g\" }; };")}\n${cut("  function townPlaneParts(", "\n  }\n")}\nreturn { figure: townPlaneParts, HAIRS: Object.keys(TOWN_HAIRS), OUTFITS: Object.keys(TOWN_OUTFITS) };`)();
