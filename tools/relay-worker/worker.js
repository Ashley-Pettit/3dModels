// explore-relay: passes what each person in a town sends to everyone else in it, from a server in Australia (README.md). It keeps nothing.
//
//   wss://explore-relay.ashley-98e.workers.dev/<room>?me=<id>      room: beta-inv and the like (ROOMS)
//   you send   "<to>/<name>/<json>"      to: one person's id, or nothing for everyone
//   you get    "<from>/<name>/<json>"    never your own
import { DurableObject } from "cloudflare:workers";

const ROOMS = /^(beta|live)-(inv|moo|logan)$/, ID = /^[a-z0-9]{6,10}$/, TO = /^[a-z0-9]{0,10}$/, NAME = /^[a-z]{2,12}$/;
const FROM = /^(https:\/\/([a-z0-9-]+\.)?prime3d\.au|https:\/\/ashley-pettit\.github\.io|(https?|capacitor):\/\/localhost(:\d+)?|http:\/\/127\.0\.0\.1(:\d+)?)$/;
// most: people in one room. size: characters in a message. rate, burst: messages a second from one person (somebody with 7 bots sends about 80), and how many at once
const LIMITS = { most: 40, size: 32768, rate: 200, burst: 400 };

export default {
  async fetch(req, env) {
    const u = new URL(req.url), room = u.pathname.slice(1), me = u.searchParams.get("me") || "";
    if (!room) return new Response("explore-relay\n");
    if (!ROOMS.test(room) || !ID.test(me)) return new Response("No such room\n", { status: 404 });
    if (req.headers.get("Upgrade") !== "websocket") return new Response("This is a websocket\n", { status: 426 });
    if (!FROM.test(req.headers.get("Origin") || "")) return new Response("Not from here\n", { status: 403 });
    // (oc: Oceania. Only the first ask for a room says where it lives, and it stays there)
    return env.ROOM.get(env.ROOM.idFromName(room), { locationHint: "oc" }).fetch(req);
  },
};

export class Room extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.tap = new Map(); }  // (tap: how much each may still send just now. Forgotten if the room sleeps, which is only when nobody's sending)

  async fetch(req) {
    const me = new URL(req.url).searchParams.get("me"), all = this.ctx.getWebSockets();
    for (const s of all) if (s.deserializeAttachment() === me) s.close(4001, "Here again");  // (the same phone, back before the old line was known to be down)
    if (all.length >= LIMITS.most) return new Response("The room is full\n", { status: 503 });
    const [theirs, ours] = Object.values(new WebSocketPair());
    ours.serializeAttachment(me); this.ctx.acceptWebSocket(ours);
    return new Response(null, { status: 101, webSocket: theirs });
  }

  webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > LIMITS.size) return;
    const now = Date.now(), t = this.tap.get(ws) || { n: LIMITS.burst, at: now }; t.n = Math.min(LIMITS.burst, t.n + (now - t.at) / 1000 * LIMITS.rate); t.at = now; this.tap.set(ws, t);
    if (t.n < 1) return; t.n--;
    const a = raw.indexOf("/"), b = raw.indexOf("/", a + 1); if (a < 0 || b < 0) return;
    const to = raw.slice(0, a), name = raw.slice(a + 1, b); if (!TO.test(to) || !NAME.test(name)) return;
    const from = ws.deserializeAttachment(), out = from + raw.slice(a);
    for (const s of this.ctx.getWebSockets()) { if (s === ws) continue; const id = s.deserializeAttachment(); if (id === from || (to && id !== to)) continue; try { s.send(out); } catch {} }
  }

  webSocketClose(ws, code) { this.tap.delete(ws); try { ws.close(code >= 3000 && code < 5000 || code === 1000 ? code : 1000); } catch {} }
  webSocketError(ws) { this.tap.delete(ws); }
}
