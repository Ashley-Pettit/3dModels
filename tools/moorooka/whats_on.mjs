// Puts Hey Moorooka's events (moorooka-ai/data.js) into the 3D town's calendars (town3d/moorooka-whats-on.mjs): the ones at a place that's on the map.
//   node tools/moorooka/whats_on.mjs            what's different, and fails if anything is
//   node tools/moorooka/whats_on.mjs --write    writes them, and that file's ?v= in app.html (the start of its own SHA-256, so a phone can't keep an old one)
// A name and number to book with stays on the event's own page: nobody's phone number goes in the town.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
const ROOT = new URL("../../", import.meta.url), GUIDE = new URL("moorooka-ai/data.js", ROOT), FILE = new URL("town3d/moorooka-whats-on.mjs", ROOT), APP = new URL("app.html", ROOT);
const START = "// ---- from here to the end mark is written by tools/moorooka/whats_on.mjs\n", END = "// ---- end\n";

// "5:30pm" as "17:30"
export const clock = s => { const [, h, m = "00", half] = s.match(/^(\d\d?)(?::(\d\d))?(am|pm)$/); return `${String(+h % 12 + (half === "pm" ? 12 : 0)).padStart(2, "0")}:${m}`; };
const who = s => !s ? "" : /^\d+ to \d+$/.test(s) ? `for ages ${s}` : /^From /.test(s) ? s[0].toLowerCase() + s.slice(1) : `for ${s[0].toLowerCase()}${s.slice(1)}`;
const book = s => !s ? "" : /^Book first[:,]/.test(s) ? "You have to book first." : `${s}.`;
// one of the guide's events, as the calendars have it
export const event = (e, at) => { const cost = [e.cost, who(e.who)].filter(Boolean).join(", "), ids = Object.fromEntries(e.dates.filter(d => d[1]));
  return { at, n: e.title, also: [...(e.tags.includes("kids") ? ["kids holidays"] : []), ...(e.tags.includes("week") ? ["class every week"] : []), e.art === "music" ? "music dance" : ""].filter(Boolean).join(" "), on: [[e.dates.map(d => d[0]).join(" "), `${clock(e.from)}-${clock(e.to)}`]],
    say: [e.blurb, cost && `${cost[0].toUpperCase()}${cost.slice(1)}.`, book(e.book)].filter(Boolean).join(" "), u: e.web, ...(Object.keys(ids).length ? { ids } : {}) }; };
export const guide = () => { const src = readFileSync(GUIDE, "utf8"); return { events: new Function(`${src}; return DATA.events;`)(), checked: src.match(/Coming up, on Things to do: checked on (\d+ \w+ \d{4})/)[1] }; };
export const block = places => { const { events, checked } = guide(), at = new Map(Object.entries(places).map(([id, p]) => [p.where, id])), L = events.filter(e => at.has(e.where)).map(e => event(e, at.get(e.where)));
  return `${START}export const CHECKED = ${JSON.stringify(checked)}, EVENTS = [\n${L.map(e => `  ${JSON.stringify(e)},\n`).join("")}];\n${END}`; };
export const stamp = text => createHash("sha256").update(text).digest("hex").slice(0, 8);
export const wanted = async () => { const now = readFileSync(FILE, "utf8"), { PLACES } = await import(FILE), i = now.indexOf(START), j = now.indexOf(END); if (i < 0 || j < i) throw new Error("moorooka-whats-on.mjs has lost its marks"); return { now, want: now.slice(0, i) + block(PLACES) + now.slice(j + END.length) }; };

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const { now, want } = await wanted(), app = readFileSync(APP, "utf8"), url = /("moorooka-whats-on\.mjs\?v=)(\w+)"/, was = app.match(url)?.[2], v = stamp(want);
  if (now === want && was === v) console.log("the calendars have what Hey Moorooka has");
  else if (!process.argv.includes("--write")) { console.log(now === want ? `app.html asks for ?v=${was}, not ${v}` : "Hey Moorooka's events have changed. Run node tools/moorooka/whats_on.mjs --write"); process.exit(1); }
  else { writeFileSync(FILE, want); if (was) writeFileSync(APP, app.replace(url, `$1${v}"`)); console.log(`written, ?v=${v}`); }
}
