// Which iPhone it is, and what it gets (26 December 2026: "Moorooka and Inverloch are crashing on iPhones"). node --test tools/test-inverloch-which-iphone.mjs
// (Named so the pull request check, which runs tools/test-inverloch-*, picks it up)
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), from = (a, b) => { const i = app.indexOf(a); assert.ok(i > 0, a); return app.slice(i, app.indexOf(b, i)); };
const asks = from("  const PHONES = {", "  // When the phone reloads the page"), pair = from("  function townModelPair(", "  function townModelOn(");
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1";
const phone = ({ ua = IPHONE, w = 393, h = 852, av1 = false, search = "" } = {}) => { const window = {}; vm.runInNewContext(asks, { window, URLSearchParams, location: { search }, navigator: { userAgent: ua }, screen: { width: w, height: h }, document: { createElement: () => ({ canPlayType: () => av1 ? "probably" : "" }) } }); return window.anPhone; };

test("each iPhone is the kind it should be, held either way up", () => {
  for (const [kind, av1, list] of [
    ["older", false, { "SE, 8": [375, 667], "X, XS, 11 Pro, 12 mini, 13 mini": [375, 812], "XR, 11, XS Max, 11 Pro Max": [414, 896], "12, 13 (and the 14, which is the same size)": [390, 844], "any, with Display Zoom on": [320, 693] }],
    ["middle", false, { "14 Pro, 15": [393, 852], "12 and 13 Pro Max, 14 Plus": [428, 926], "14 Pro Max, 15 Plus": [430, 932] }],
    ["newer", true, { "15 Pro, 16": [393, 852], "15 Pro Max, 16 Plus": [430, 932], "16e, 17e": [390, 844], "16 Pro, 17, 17 Pro": [402, 874], "Air": [420, 912], "16 and 17 Pro Max": [440, 956], "one bigger than any yet": [460, 1000], "a new one with Display Zoom on": [320, 693] }]])
    for (const [name, [w, h]] of Object.entries(list)) { assert.equal(phone({ w, h, av1 }).kind, kind, name); assert.equal(phone({ w: h, h: w, av1 }).kind, kind, `${name}, on its side`); }
  for (const w of [402, 420, 440]) assert.equal(phone({ w, h: 900, av1: false }).kind, "newer", "by its screen alone, in a browser that won't say what it plays"); });

test("nothing else is an iPhone: a computer, an Android phone and an iPad get what they always did", () => {
  for (const ua of ["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/159.0.0.0 Safari/537.36", "Mozilla/5.0 (Linux; Android 16; Pixel 10) AppleWebKit/537.36 Chrome/159.0.0.0 Mobile Safari/537.36", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/27.0 Safari/605.1.15"]) {
    const p = phone({ ua }); assert.equal(p.kind, ""); assert.equal(p.pics, 1); assert.equal(p.level, undefined); } });

test("the address can ask for another's, and only for one there is", () => { assert.equal(phone({ search: "?phone=older", w: 402, h: 874, av1: true }).kind, "older"); assert.equal(phone({ search: "?phone=older", ua: "a computer" }).level, "low"); for (const s of ["?phone=banana", "?phone=constructor", "?phone="]) assert.equal(phone({ search: s }).kind, "middle", s); });

test("the less memory there is the smaller the signs go, never under half, and never under 50 pixels to the metre", () => { const all = ["newer", "middle", "older"].map(k => phone({ search: `?phone=${k}` })); for (let i = 1; i < 3; i++) assert.ok(all[i].pics < all[i - 1].pics && all[i].least < all[i - 1].least); assert.ok(all[0].pics < 1 && all[2].pics >= .5 && all[2].least >= 50); });

// a town opened as one of them, in a made-up page: what does a picture handed to it come to?
class Canvas { constructor(w = 300, h = 150) { this.width = w; this.height = h; this.painted = []; } getContext() { return { drawImage: (...a) => this.painted.push(a) }; } }
const town = async ({ kind = "", place = "inv", preset = "auto", saved = null, touch = true } = {}) => { const T = { on: true }, box = { children: [] }, given = [], lib = { create(node, o) { const root = { dataset: {}, style: {} }; node.children.push(root); node.lastElementChild = root; return { level: o.quality, ready: Promise.resolve(), dispose() {}, setRemoved() {}, setQualityInPlace() {}, addParts(list) { given.push(...list); return { remove() {}, setMatrix() {} }; } }; } };
  const env = { BS: { town: T }, exLoad: null, anPhone: kind === "" ? undefined : phone({ search: `?phone=${kind}` }), HTMLCanvasElement: Canvas, document: { createElement: () => new Canvas() }, navigator: {}, matchMedia: () => ({ matches: touch }), invGraphics: { preset }, invGraphicsPresets: ["auto", "low", "medium", "high", "ultra-standard"], localStorage: { getItem: () => saved && JSON.stringify(saved), setItem() {} }, exploreName: () => "Inverloch", townFlatParts: q => q, $: () => ({ hidden: true }), console, window: {}, performance: { now: () => 0 }, requestAnimationFrame() {}, setTimeout() {} };
  const m = vm.runInNewContext(pair + ";townModelPair", env)(T, lib, box, { place }, {}, {}); await m.ready; return { m, T, given, level: T.pair.cur.level, top: T.pair.top, says: () => T.pair.graphicsNow() }; };
// a board `metres` wide with a picture this many pixels to the metre on it, as the shops make them: two triangles, turned to face down the street
const board = (metres, tall, fine, map = new Canvas(Math.round(metres * fine), Math.round(tall * fine))) => ({ map, positions: new Float32Array([0, 0, 0, metres, 0, 0, metres, tall, 0, 0, 0, 0, metres, tall, 0, 0, tall, 0]), uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), matrix: [.6, 0, .8, 0, 0, 1, 0, 0, -.8, 0, .6, 0, 50, 3, -90, 1] });
const size = q => [q.map.width, q.map.height];

test("a name over a shop goes smaller, and a wall that's painted coarsely already stays as it is", async () => {
  for (const [kind, name, front] of [["", 1, 1], ["newer", .75, 1], ["middle", .6, 1], ["older", .5, 1]]) { const t = await town({ kind }), a = board(5, .85, 160), b = board(20, 4, 40), was = [size(a), size(b)]; t.m.addParts([a, b]);
    assert.deepEqual([size(a), size(b)], [was[0].map(n => Math.round(n * name)), was[1].map(n => Math.round(n * front))], kind || "not an iPhone"); if (name < 1) { const [from, x, y, w] = a.map.painted[0]; assert.deepEqual([from instanceof Canvas, x, y, w], [true, 0, 0, undefined], "drawn back on, whole"); } } });

test("a sheet several pieces share is made smaller once, small ones aren't touched, and nor is a part with no picture", async () => { const t = await town({ kind: "middle" }), a = board(8, 2, 200), b = board(8, 2, 200, a.map), num = board(.9, .85, 150), plain = { positions: new Float32Array(9), matrix: [1] }; t.m.addParts([a, plain]); t.m.addParts([b, num]);
  assert.deepEqual(size(a), [960, 240]); assert.equal(a.map.painted.length, 1); assert.deepEqual(size(num), [135, 128]); assert.equal(t.given.length, 4); });

test("only in Inverloch: Moorooka paints its own small to start with, and Logan has none", async () => { for (const place of ["moo", "logan"]) { const t = await town({ kind: "older", place }), a = board(5, .85, 160), was = size(a); t.m.addParts([a]); assert.deepEqual(size(a), was, place); assert.doesNotMatch(t.says(), /softer/); } });

test("Auto stops at Low on an iPhone with 4 GB, in every town, and Settings says what's been done", async () => {
  for (const place of ["inv", "moo", "logan"]) for (const [kind, top] of [["older", "low"], ["middle", "medium"], ["newer", place === "inv" ? "high" : "medium"], ["", "medium"]]) assert.equal((await town({ kind, place })).top, top, `${kind || "not an iPhone"}, ${place}`);
  const t = await town({ kind: "older", preset: "medium" }); assert.equal(t.level, "medium", "a level you've fixed is yours"); assert.doesNotMatch(t.says(), /softer/, "no sign's been made smaller yet"); t.m.addParts([board(5, .85, 160)]);
  assert.match(t.says(), /^Fixed on Medium[^.]*\. It takes more memory than Auto would use on this phone.*Signs are drawn a little softer on this iPhone/);
  for (const kind of ["", "middle", "newer"]) { assert.doesNotMatch((await town({ kind })).says(), /more memory/); (kind === "newer" ? assert.doesNotMatch : assert.match)((await town({ kind, preset: "high" })).says(), /more memory than Auto/, "High is where Auto has a newer one"); assert.match((await town({ kind, preset: "ultra-standard" })).says(), /more memory than Auto/); } assert.doesNotMatch((await town({ touch: false, preset: "high" })).says(), /more memory/); });

test("the crash note says which kind it was", () => assert.match(app, /window\.anPhone\?\.kind \? \{ ph: window\.anPhone\.kind \} : \{\}/));
