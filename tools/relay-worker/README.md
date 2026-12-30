# explore-relay: what people in a town send each other, through Australia

Ash, 30 December 2026: "How could we decrease multiplayer lag? ATM feels like 250ms, I don't want movement prediction", and of the answer's three steps,
"Do 1 and 3. 2 I have memory concerns with". Step 1 is this relay, step 3 is drawing people only where they've been (`townGlide.hear` and `real` in
`app.html`), and step 2 is sending where you are 20 times a second, where it's 10 driving and 5 on foot in the live towns. That came later the same morning ("Do 2"), once it was
measured: about 0.5 MB more of 180 with 12 people about, which is no more than one go differs from the next (24 places are kept for each person, however often they come).

- **Escape Artist's bots** go through it as often as people since that night, all of one phone's in a single message (`bots`, `T.peers.every`), after Ash's "Investigate delay in cars in escape artist its to do with multiplayer and delay". They'd still gone at 10
  a second each, so on the beta somebody else's bots were about 160 ms behind where a person's car was 105. It's about 110 now, and seven bots send 20 messages a second where it was 66 (`tools/test-inverloch-escape-bots-sent.mjs` plays a whole game between two phones, through the page's own lines).
- **Where it's used:** only https://prime3d.au/beta/inverloch-au/, till Ash has tried it. The live towns still use the two public brokers (`townRelay`), and
  people there and on the beta don't see each other. `build.py` makes the beta's page from the live one, with `an-relay` in its head (`TOWN_AU`).
- **What it is:** a Worker, `explore-relay`, on Ash's Cloudflare account, with one Durable Object a room, asked to live in Oceania (`locationHint: "oc"`). A hint is
  only a hint, and a room stays where it was first made.
- **How quick:** from Ash's PC in Brisbane, one line to another through it: 40 ms, 41 at the 95th percentile (30 December 2026, 150 words). The same morning the public brokers took 198 ms (EMQX) and 356 ms
  (shiftr.io), and the app takes whichever comes first.
- **What it keeps:** nothing. A word comes in and goes to the others in the room, or to the one it's for.
- **Limits:** the rooms in `ROOMS`; pages on prime3d.au, ashley-pettit.github.io and this computer; 40 people a room; 32 KB a message; 200 messages a second
  from one person. The checks keep other sites' pages out. They don't stop a program that says it's one of ours.
- **Cost:** 20 messages in count as one of the free plan's 100,000 requests a day; messages out are free. Past that it stops till the next day, and with it
  everyone seeing each other.

`worker.js` is the copy of record. Test it with `npx wrangler@4 dev --local` and the app's side with `node --test tools/test-au-relay.mjs`. To put it live, `npx wrangler@4 deploy`
in this folder on a computer signed in to Ash's Cloudflare account. A new one goes live before the app that needs it.

**Before the live towns use it:** a page that's already open stays on the version it opened with, so for a while people on the old one and the new one wouldn't
see each other. And there's no second way through if this relay is down, where the live one has two brokers.
