// Emma and Stuart, who talk you round on the guided tour (Ash, 31 December 2026: "Add voice lines to the tour from eleven labs, use my two fav voices"). What each of them says, and when, is `say` in inverloch-tour-stops.mjs; the recordings are
// voice/tour/<the stop's id>.mp3 for its first line, then <id>2.mp3 and so on, about 40 KB each. inverloch-tour.mjs keeps the time, and has each line's words on its card while it's said.
//
// - Nothing's fetched till a tour's going with the sound on, and then only the next three lines. Each is let go of once it's been said.
// - It's played through the town's own sound (T.snd.live()), so Settings' volume and mute are its as well. It never starts the sound itself: your tap on Tour does, as any tap in town does, which is what an iPhone wants.
// - A line waits, or stops where it is and carries on after, while the tour's paused or somebody's chat is being read out (talking).
// - Next, Stop and the end of the tour cut it. By itself the tour waits for a line to be done (busy) before the next one, and before it moves on.
export const VOICES = { E: "Emma", S: "Stuart" };
const LOUD = 1.25, NEARLY = 2.5, LATE = 8, AFTER_CHAT = 15, V = 3;

export function tourVoice({ snd, talking = () => false, base = import.meta.url, get = url => fetch(url).then(r => r.ok || (globalThis.EXPLORE_APP && r.status === 0) ? r.arrayBuffer() : null) }) {
  const have = new Map(); let wants = [], now = null, up = null, held = 0;
  // now: what's being said, { buf, sn: its source, or null while it's held, from: how far in it is }. up: what's to be said next, { id, wait: seconds till then, late: how long it's been kept since }
  const fetched = id => { let q = have.get(id); if (!q) { q = { bytes: null, buf: null, busy: true }; have.set(id, q); Promise.resolve().then(() => get(new URL(`voice/tour/${id}.mp3?v=${V}`, base).href)).then(b => { q.bytes = b; }).catch(() => {}).finally(() => { q.busy = false; }); } return q; };
  const ready = (id, a) => { const q = fetched(id); if (q.bytes && !q.busy) { q.busy = true; const b = q.bytes; q.bytes = null; a.decodeAudioData(b).then(d => { q.buf = d; }).catch(() => {}).finally(() => { q.busy = false; }); } return q; };
  const play = ({ a, out }) => { const { buf, from } = now, sn = a.createBufferSource(), g = a.createGain(), t = a.currentTime; sn.buffer = buf; g.gain.setValueAtTime(from ? 0 : LOUD, t); if (from) g.gain.linearRampToValueAtTime(LOUD, t + 0.08); sn.connect(g); g.connect(out);
    sn.onended = () => { try { g.disconnect(); } catch {} if (now?.sn === sn) now = null; }; sn.start(t, from); Object.assign(now, { a, sn, g, t0: t - from }); };
  const far = () => now.sn ? now.a.currentTime - now.t0 : now.from;
  // stopped where it is, softly. It picks up a fifth of a second before that
  const hold = (most = 0.06) => { if (!now?.sn) return; const { a, sn, g } = now, t = a.currentTime; now.from = Math.max(0, far() - 0.2); now.sn = null; try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(LOUD, t); g.gain.linearRampToValueAtTime(0, t + most); sn.stop(t + most + 0.01); } catch {} };
  const cut = () => { hold(0.12); now = up = null; };
  // what's coming, soonest first. Anything else that was fetched is let go of
  const want = ids => { wants = ids.slice(0, 3); for (const k of have.keys()) if (!wants.includes(k)) have.delete(k); };
  return { cut, want,
    // this stop's line, and the stops after it: as you first see it
    cue(id, after, next) { want([id, ...next]); if (now && now.buf.duration - far() > NEARLY) { hold(0.12); now = null; } up = { id, wait: after, late: 0 }; },
    // every frame. on: the tour's going, and not paused
    tick(dt, on) { if (!on && !now && !up && !wants.length) return; const live = snd()?.live?.(), chat = !!talking(); held = chat ? held + dt : 0; const open = on && !(chat && held < AFTER_CHAT);
      if (now) { if (!open) hold(); else if (!now.sn && live) { if (now.buf.duration - now.from < 0.25) now = null; else play(live); } }
      if (live) wants.forEach((k, n) => n < 2 ? ready(k, live.a) : fetched(k));
      if (!up || !on) return; up.wait -= dt; if (up.wait > 0) return; const q = have.get(up.id);
      if (!now && open && live && q?.buf) { now = { id: up.id, buf: q.buf, from: 0 }; have.delete(up.id); wants = wants.filter(k => k !== up.id); up = null; play(live); } else if ((up.late += dt) > LATE) up = null; },
    // still talking, or about to be. Never with the sound off, so nothing waits for it then
    get busy() { return !!snd()?.live?.() && !!(now || up); },
    get saying() { return now?.sn ? now.id : null; } };
}
