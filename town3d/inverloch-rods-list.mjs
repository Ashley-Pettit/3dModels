// The places on Rod's list (24 December 2026: "Covers things I noticed were wrong in the current model for central Inverloch features"), each in a file of its own, drawn
// from the photos he took that day. They share one set of pictures and patterns (inverloch-kit.mjs), so they're added together. Raise a place's ?v= when its file changes.
import { placesKit } from "./inverloch-kit.mjs?v=6";
import * as church from "./inverloch-church.mjs?v=6";
import * as lane from "./inverloch-lane.mjs?v=6";
import * as inlet from "./inverloch-inlet.mjs?v=7";
import * as school from "./inverloch-school.mjs?v=7";
import * as bp from "./inverloch-bp.mjs?v=5";
import * as bowls from "./inverloch-bowls.mjs?v=4";
import * as yacht from "./inverloch-yacht.mjs?v=4";
import * as scouts from "./inverloch-scouts.mjs?v=4";
import * as cfa from "./inverloch-cfa.mjs?v=4";
import * as arcade from "./inverloch-arcade-front.mjs?v=2";
import * as netball from "./inverloch-netball.mjs?v=2";
import * as skate from "./inverloch-skate-corner.mjs?v=2";
// (and the ones he sent on 25 December 2026)
import * as childcare from "./inverloch-childcare.mjs?v=1";
import * as almare from "./inverloch-almare.mjs?v=1";

export const PLACES = { church, lane, inlet, school, bp, bowls, yacht, scouts, cfa, arcade, netball, skate, childcare, almare };
const all = Object.values(PLACES);
// the model's own buildings these stand in for, where nobody made up stands, and what the model scatters that has to go
export const gone = (x, z) => all.some(p => p.gone?.(x, z)), noPeople = (x, z) => all.some(p => p.noPeople?.(x, z)), clearings = all.flatMap(p => p.clearings || []);

export function installRodsList(THREE, T, m, o = {}) {
  const kit = placesKit(THREE, T, m, { ...o, art: Object.fromEntries(Object.entries(PLACES).flatMap(([name, p]) => Object.entries(p.art || {}).map(([n, a]) => [name + "." + n, a]))) });
  Object.entries(PLACES).forEach(([name, p], i) => { try { p.build(kit.place(311 + i * 97, name), T, m); } catch (e) { console.warn("Inverloch: " + name + " could not be added", e); } });  // (one that fails leaves the others standing)
  return kit.finish();
}
