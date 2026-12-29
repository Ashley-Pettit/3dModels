// What Inverloch is called on a phone's Home Screen (build.py): node --test tools/test-inverloch-home-screen.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const build = readFileSync(new URL("../build.py", import.meta.url), "utf8"), plist = readFileSync(new URL("../app-ios/ios/App/App/Info.plist", import.meta.url), "utf8");
test("Inverloch Prime under its icon, from the town's page and its plain one, on an iPhone and on Android, as the iPhone app is", () => {
  assert.match(build, /on_phone = prime\["name"\] if prime and prime\.get\("every"\) else f"\{sub\} 3D"/); assert.match(build, /name="apple-mobile-web-app-title" content="\{on_phone\}"/); assert.match(build, /"short_name": on_phone,/);
  assert.match(build, /"inv": \{"name": "Inverloch Prime",[^\n]*"every": True/); assert.match(build, /called = \{"name": prime\["name"\], "short_name": prime\["name"\]/); assert.match(plist, /CFBundleDisplayName<\/key>\s*<string>Inverloch Prime</); });
test("its icon: one picture at every size, square and with nothing see-through, as an iPhone wants it", () => {
  const png = p => { const b = readFileSync(new URL(p, import.meta.url)); assert.equal(b.toString("latin1", 1, 4), "PNG"); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), alpha: b[25] === 4 || b[25] === 6 }; };
  for (const [n, s] of [["explore-icon", 180], ["explore-icon-192", 192], ["explore-icon-512", 512], ["icon-120", 120], ["icon-180", 180], ["icon-192", 192], ["icon-512", 512]]) assert.deepEqual(png(`../local/inv/${n}.png`), { w: s, h: s, alpha: false }, n);
  assert.deepEqual(png("../app-ios/ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png"), { w: 1024, h: 1024, alpha: false }); assert.match(readFileSync(new URL("icons/make.js", import.meta.url), "utf8"), /inv: \(\) => fs\.readFileSync/); });
