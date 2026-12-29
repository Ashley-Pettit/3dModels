// What Inverloch is called on a phone's Home Screen (build.py): node --test tools/test-inverloch-home-screen.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const build = readFileSync(new URL("../build.py", import.meta.url), "utf8"), plist = readFileSync(new URL("../app-ios/ios/App/App/Info.plist", import.meta.url), "utf8");
test("Inverloch Prime under its icon, from the town's page and its plain one, on an iPhone and on Android, as the iPhone app is", () => {
  assert.match(build, /on_phone = prime\["name"\] if prime and prime\.get\("every"\) else f"\{sub\} 3D"/); assert.match(build, /name="apple-mobile-web-app-title" content="\{on_phone\}"/); assert.match(build, /"short_name": on_phone,/);
  assert.match(build, /"inv": \{"name": "Inverloch Prime",[^\n]*"every": True/); assert.match(build, /app = \{"name": prime\["name"\], "short_name": prime\["name"\]/); assert.match(plist, /CFBundleDisplayName<\/key>\s*<string>Inverloch Prime</); });
