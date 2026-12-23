// Share links say Prime, not 3D (Ash, 23 December 2026), and links already sent to /<town>/3d/ still open
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
const root = new URL("../", import.meta.url), app = readFileSync(new URL("app.html", root), "utf8"), build = readFileSync(new URL("build.py", root), "utf8");
test("the Share button's link and words say Prime", () => { assert.match(app, /url = townShareUrl\("prime"\) \|\| url0, title = name \? `\$\{name\} Prime`/); assert.ok(!app.includes('townShareUrl("3d"')); });
test("both addresses are built, and no share page says 3D", () => { const i = build.indexOf('for kind, ct, cd, extra, img, alt, btn in ('), rows = build.slice(i, build.indexOf("gd = os.path.join(out, kind)", i)); assert.ok(i > 0); assert.match(rows, /\("prime", /); assert.match(rows, /\("3d", /); assert.ok(!/ 3D/.test(rows)); });
test("every town has its street picture and its card", () => { for (const t of ["inv", "moo", "logan"]) for (const f of ["explore-shot.jpg", "explore-share.jpg", "rex-share.jpg"]) assert.ok(existsSync(new URL(`local/${t}/${f}`, root)), t + " " + f); });
