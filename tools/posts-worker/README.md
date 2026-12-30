# explore-posts: Explore's message box

On 21 December 2026 ntfy.sh started refusing every post sent from a web page (any `Origin` header gets
`403 {"code":40399,"error":"blocked"}`), so the Inverloch noticeboard said "That didn't pin", and chat, letters, map
suggestions, crash notes and visit counts stopped quietly. Ash chose a Worker of his own in place of ntfy.

- **Worker:** `explore-posts` on Ash's Cloudflare account, https://explore-posts.ashley-98e.workers.dev/
- **Storage:** D1 database `explore-posts` (id `01283a25-64b0-49e5-9670-a01bb0ceea4f`), bound as `DB`; table
  `posts(id, topic, time, exp, msg, who)`.
- **Same shape as ntfy:** `POST /<topic>` with the message as the body; `GET /<topic>/json?poll=1&since=12h` (or `all`, or a
  unix time) gives one JSON line per message. So the app and `tools/*.py` only changed the address.
- **Limits:** only the topics listed in `worker.js`; 4 KB a message; 20 posts a minute from one sender (a hash of the address,
  never the address); posts kept 24 hours (what's kept for longer is filed as it comes in: "What's kept", below).
- **No live stream (`/sse`):** only the old news-app chat used it, and this site has no news.

`worker.js` here is the copy of record. To change it, edit it, run its test, and put it live from this folder with
`npx wrangler@4 deploy`, on a computer signed in to Ash's Cloudflare account (`npx wrangler@4 login`, once); then commit it here.
`wrangler.toml` has its name and its database. `npx wrangler@4 rollback` puts the last one back. (Until 29 December 2026 it was pasted into
the Cloudflare dashboard by hand, as one minified line. That still works: Edit code, paste, Deploy.) A new one goes live before the app that needs it.

## What's kept (29 December 2026)

Ash wants this repo private. The app read three files straight off GitHub, from the repo's `board` and `usage` branches, where two hourly jobs
(`board.yml` and `usage.yml`) filed them. A private repo's files don't load for players, and its jobs cost build minutes. So the Worker files
each post as it comes in, and the jobs are gone (Ash: "okay do that").

- `GET /kept/board`: the noticeboard's notes, 30 days, the newest 600, without the ones with three reports or that Ash took down.
- `GET /kept/homes`: the houses people have claimed, till the name's taken off. Then it's gone from here and from the last day's posts at once.
- `GET /kept/usage`: the visits, 400 days, each once with its longest time. **It needs the map edits password** (header `X-Edits-Pass`), because it
  has the names players typed, which town, and how long. So does `GET /explore-3dmodels-usage-v6q3p/json`, the last day of them. Sending a visit
  needs nothing. Settings, Usage uses the password saved under "Password for removing posts", and asks for it there if there's none.
- The shapes are the files' own, so the app only changed the addresses.
- `GET /kept/said?ago=3600`: what's been said in Explore's Chat since that many seconds ago, a week at most, the newest 60 (Ash, 29 December 2026:
  "if someone msgs me whilst im not in the game, store the chats and play once im back"). The app posts each line to `explore-3dmodels-said-m7c2r` as it's
  said: the town, the name and the words, nothing about the phone. No password: everyone in town sees Chat anyway. To take one out: `POST /hide/<that topic>`.
- `GET /kept/bring` brought in what the files had, once. It's marked done in `settings` (`kept-brought`), so asking again does nothing.
- To take one out by hand, delete its row in `kept` (D1 console).

The table (make it before deploying, or every post to the board and every visit fails):

```sql
CREATE TABLE IF NOT EXISTS kept (kind TEXT NOT NULL, id TEXT NOT NULL, time INTEGER NOT NULL, n INTEGER NOT NULL DEFAULT 0, j TEXT NOT NULL, PRIMARY KEY (kind, id));
CREATE INDEX IF NOT EXISTS kept_kind_time ON kept (kind, time);
```

`node --test tools/test-inverloch-kept-posts.mjs` runs the Worker on a real SQLite.

## Map edits (21 December 2026)

Ash couldn't remember the GitHub key the construction worker's Save used, and asked for a Worker instead. Save in map editing
(Ash playing as a construction worker) now sends the edits to `POST /edits/<town>` with the **map edits password** (Settings,
"Map edits password", kept on that device), and every town loads `GET /edits/<town>/all` with its published `edits.json`, as one
layer. The first password checked or saved becomes the password; only a salted hash is kept (`settings` table). Ten wrong tries in
an hour from one sender and it waits. Saves are kept in the `edits` table for good (nothing in the repo changes); Copy and paste
to Claude still works, and `town-edits.yml` is still there for Claude's own adds.

**Since later on 22 December 2026 a map save needs no password when you're playing as Ash** (header `X-Edits-Name`). Ash's call, knowing
that anyone who types his name can then change the map for everyone: "don't worry about people guessing ash". Each save is its own row in
`edits`, so a bad one is undone by deleting it (D1 console, newest `time` for that town). 20 saves a minute a town at most. Taking posts
down still needs the password.

To change the password: delete the two `edits-salt` / `edits-pass` rows in the `settings` table (D1 console), then save a new
one in Settings. A site or browser without the password is asked for it by Save itself, once (22 December 2026).

## Market day (23 December 2026)

Whether Inverloch's market is on is kept here too, so it stays how Ash leaves it for every player ("If I turn the market on in Inverloch,
leave it on. For all players to see. And vica versa"). It's a layer of its own in the map edits' store, `inverloch-market`, so the Worker
didn't change: each time Ash turns it on or off, `POST /edits/inverloch-market` adds `{paint: [[1 or 0, when]], gone: {}}`, and the newest
`when` counts. No town loads that layer as map edits. To see it: `GET /edits/inverloch-market/all`. Since 28 December 2026 it can
be a 2 as well: always up, with its big button gone (Settings, Just you). The carnival (`inverloch-carnival`) and the Christmas tree
(`inverloch-xmas`, only ever a 2 or a 0) are kept the same way.
The Family Carnival's the same since 27 December 2026, in `inverloch-carnival`.

So is who gets Inverloch's real estate agents' features (30 December 2026: Settings, Admin, Real estate agents), in `inverloch-agents`: 2 is everybody, 1 is Ash and his testers, 0 is nobody. With no row it's everybody.

And who's offered an upgrade to their house for a donation to the Lions (30 December 2026: Settings, Admin, House upgrades), in `inverloch-upgrades`, by the same numbers. With no row it's Ash and his testers. The houses that are done are rows in there too:
`["done", the house's reference, when, 1]`, or 0 if it was a slip. The newest for each counts. No names, addresses or payments.

## Taking posts down (21 December 2026)

Ash asked for the noticeboard's Remove to use the Worker, not the GitHub key ("The only thing I care about is removing post. Can
cloudflare worker do that?" ... "Yes"), and for the GitHub key box to go from Settings. Remove (Ash only, on each Inverloch
noticeboard note, two taps; and on the Moorooka Neighbours chat) sends the post's id to `POST /hide/<topic>` with the **map edits
password**. The Worker takes the post out of the live list at once and keeps its id in the `hidden(topic, id, time)` table for good;
`GET /hide/<topic>` lists them, and the app leaves those out. Since 29 December 2026 it goes from what's kept as well.
To put one back: delete its row in the `hidden` table (D1 console).
