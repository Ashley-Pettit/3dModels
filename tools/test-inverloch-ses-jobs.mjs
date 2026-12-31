// Rescue 31's jobs and its radio are put away for now (Ash, 31 December 2026: "Hide the ses jobs and radio for now, too buggy"): one setting, SES_JOBS_ON in app.html. This passes with them away or back.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), cut = (a, b) => { const i = app.indexOf(a); assert.ok(i > 0 && app.indexOf(a, i + 1) < 0, a); const j = app.indexOf(b, i); assert.ok(j > i, b); return app.slice(i, j); };

// Rescue 31 for a while: its tick, starting a job, the Radio button's press, and Code 1. `lucky`: every roll comes up
const run = (on, { saved = "on", s = 120, press = false } = {}) => { const seen = { toasts: [], chatter: 0, started: 0, kept: {}, tones: 0 };
  const code = `${cut("    let sesRadio = SES_JOBS_ON;", "    const sesLights = ")}
    let sesSoon = 0, sesJob = null, sesMin = 0, sesStreets = [{ x: 0, z: 0, name: "Bear Street" }], sesMark = null, sesOnCall = 0; const car = { ses: true, x: 0, z: 0 }, SES_ANSWER = 30, sesEnd = () => { sesJob = null; }, sesLoad = () => {};
    const SES_JOBS = [{ k: "tree", title: "Tree down", hold: 8 }], sesSpot = () => ({ x: 400, z: 0, at: "Bear Street" }), sesTimes = () => {}, sesPage = () => {}, sesCallShow = () => { seen.started++; }, sesJobTick = () => "job";
    ${cut("    let sesChat = 3;", "    const sesEnd = ")}
    ${cut("    const sesStart = k => {", "    const sesRouteOff = ")}
    ${cut("    const sesTick = dt => {", "    // the pager and the job, in Rescue 31 or on foot")}
    if (press) sesRadioSet(!sesRadio); const text = new Set(); for (let t = 0; t < ${s}; t += .1) text.add(sesTick(.1)); return { text: [...text], started: seen.started, asked: sesStart("tree"), radio: sesRadio };`;
  const got = new Function("SES_JOBS_ON", "seen", "press", "localStorage", "toast", "snd", "T", "document", "sesRdBtn", "Math", code)(on, seen, press, { getItem: k => k === "an-ses-radio" ? saved : null, setItem: (k, v) => { seen.kept[k] = v; } }, t => seen.toasts.push(t),
    { chatter: () => { seen.chatter++; }, tone: () => { seen.tones++; } }, {}, { hidden: false }, { setAttribute() {} }, Object.assign(Object.create(Math), { random: () => .01, floor: Math.floor })); return { ...seen, ...got }; };

test("put away: no call-out, chatter, note or words by the speed, whatever was saved, and the Radio's press and key do nothing", () => {
  for (const saved of ["on", "off", null]) for (const press of [false, true]) assert.deepEqual(run(false, { saved, press }), { text: [""], asked: false, radio: false, toasts: [], chatter: 0, started: 0, kept: {}, tones: 0 }, `${saved} ${press}`); });

test("made true, it's all back as it was", () => { const on = run(true), off = run(true, { saved: "off" }), press = run(true, { saved: "off", press: true, s: 11 });
  assert.ok(on.radio && on.started === 1 && on.chatter > 0 && on.text.some(t => /On call/.test(t))); assert.equal(off.radio, false); assert.equal(off.started, 0); assert.deepEqual(off.text, ["📻 Radio off · "]); assert.equal(off.toasts.length, 1);
  assert.ok(press.radio && press.started === 1 && press.kept["an-ses-radio"] === "on" && /Radio on/.test(press.toasts[0])); });

test("one setting, the Radio button goes by it, and the rest of the SES truck doesn't", () => { assert.equal(app.match(/const SES_JOBS_ON = (?:true|false);/g).length, 1); assert.ok(app.includes('sesRdBtn.hidden = !(SES_JOBS_ON && veh === "car" && !!car?.ses);'));
  assert.ok(app.includes('sesLtBtn.hidden = sesSnBtn.hidden = !(veh === "car" && sirens()) || !!C.tagOn;')); assert.doesNotMatch(cut("    C.sesLadder = () => {", "    // the radio (Ash, 13 December 2026"), /SES_JOBS_ON/);
  // (nothing anybody reads tells them to wait for a job while there aren't any)
  if (/const SES_JOBS_ON = false;/.test(app)) assert.doesNotMatch(cut("  const TOWN_RIDES = {", "  TOWN_RIDES.inv.drone = "), /call-outs|pager/); });
