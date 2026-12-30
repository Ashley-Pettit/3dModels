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
  needs nothing. Settings, Admin, Usage uses the password Admin was opened with.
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

## Photos people send each other (30 December 2026)

Ash: "i want to be able to share photos ... Opens for the player the next time they open the app. Don't show an immediate noticification". Share, In app (`town3d/photo-post.mjs`) puts the photo here, and it's deleted once whoever it's for has it.

- **Whose box is whose:** nobody has an account, so each browser makes itself a key and sends it as `X-Photo-Key`. Its address is worked out from the key, here and in the app, and the address is all anybody else is told. So whoever's been in town with you can send to you, and only you can look.
  The key is never stored: only addresses are.
- **What's kept:** the photo (a JPEG in base64, 900,000 characters at most), the name it's from, the town, when, both addresses, and the sender's hash, as every post has. Gone once everyone it went to has it, or after 30 days.
- **Limits:** 20 an hour from one sender, 20 waiting for one address, 400 in all, 5 addresses for one photo.
- **Tables:** `photos(id, time, who, sender, n, g, jpg)` and `photo_to(photo, addr)`. They make themselves the first time anybody asks, so there's nothing to run first.
- **To stop it for everybody,** in the D1 console. What's waiting can still be collected. Delete the row to start it again.

```sql
INSERT OR REPLACE INTO settings (k, v) VALUES ('photos', 'off');
```

- **To throw everything waiting away:** `DELETE FROM photo_to; DELETE FROM photos;`
- **Nobody looks at the photos first.** The app only sends ones taken in town, but somebody who knows how could send another picture to people they've been in town with. Whoever gets one can press No more from them, which their own browser remembers.

`node --test tools/test-photo-post.mjs` runs the Worker on a real SQLite.

## The admin password (30 December 2026)

Ash: "Is admin protected in app? If someone sets to rod or ash can they see admin?" (anyone who typed Ash could), then "Make admin features no longer name based, instead under admin they type password". So Settings has Admin for everybody,
with only a box for the password in it until it's been typed on that device, and the name typed makes no difference.

- **It's the map edits password,** the same one, kept on the device as before (`an3d-edits-pass`). A device that had it saved is open already. Each address keeps its own (inverloch.prime3d.au, moorooka.prime3d.au, prime3d.au), and so does an app on a phone's home screen.
- **The Worker asks for it with every save:** map edits, Market day, the carnival and the tree, the real estate agents' switch, taking a post down, and the list of who's visited. The header `X-Edits-Name` counts for nothing any more (from 22 to 30 December, Ash in it was enough for the first three).
- **If it's changed,** the next save or look at Usage is turned down, and Admin locks itself on that device and asks for the new one.
- **To change it,** or if it's forgotten: run this in the D1 console (Cloudflare, D1, `explore-posts`, Console), then type the new one in Settings, Admin within 15 minutes. The first one typed in that time becomes it.

```sql
DELETE FROM settings WHERE k IN ('edits-salt', 'edits-pass');
INSERT OR REPLACE INTO settings (k, v) VALUES ('edits-open', unixepoch() + 900);
```

  Without the second line nothing can set it: the box is everybody's now, so the first one typed can't just become it as it did.
- **Ten wrong tries an hour** from one address (or one network, on IPv6), then it waits.
- **An app page opened before this** still sends a name and no password, so what it saves is turned down until it's reloaded.

## Map edits (21 December 2026)

Ash couldn't remember the GitHub key the construction worker's Save used, and asked for a Worker instead. Save in map editing
(Ash playing as a construction worker) now sends the edits to `POST /edits/<town>` with the **map edits password** (Settings,
Admin since 30 December), and every town loads `GET /edits/<town>/all` with its published `edits.json`, as one
layer. Only a salted hash of the password is kept (`settings` table). Saves are kept in the `edits` table for good (nothing in the repo changes); Copy and paste
to Claude still works, and `town-edits.yml` is still there for Claude's own adds.

From 22 to 30 December 2026 a map save needed no password when you were playing as Ash (his call: "don't worry about people guessing ash"). It does again: above. Each save is its own row in
`edits`, so a bad one is undone by deleting it (D1 console, newest `time` for that town).

## Market day (23 December 2026)

Whether Inverloch's market is on is kept here too, so it stays how Ash leaves it for every player ("If I turn the market on in Inverloch,
leave it on. For all players to see. And vica versa"). It's a layer of its own in the map edits' store, `inverloch-market`, so the Worker
didn't change: each time Ash turns it on or off, `POST /edits/inverloch-market` adds `{paint: [[1 or 0, when]], gone: {}}`, and the newest
`when` counts. No town loads that layer as map edits. To see it: `GET /edits/inverloch-market/all`. Since 28 December 2026 it can
be a 2 as well: always up, with its big button gone (Settings, Admin). The carnival (`inverloch-carnival`) and the Christmas tree
(`inverloch-xmas`, only ever a 2 or a 0) are kept the same way.
Since 30 December 2026 (On, User selects or Off, in Settings, Admin) a 0 can have a 1 after its `when`: Off, so it's not in town and nor is its button.
The Family Carnival's the same since 27 December 2026, in `inverloch-carnival`.

So is who gets Inverloch's real estate agents' features (30 December 2026: Settings, Admin, Real estate agents), in `inverloch-agents`: 2 is everybody, 1 is whoever has Admin open on their device, 0 is nobody. With no row it's everybody.

And who gets the guided tour (30 December 2026: Settings, Admin, Guided tour), in `inverloch-tour`, by the same numbers again. With no row it's nobody.

And who's offered an upgrade to their house for a donation to the Lions (30 December 2026: Settings, Admin, House upgrades), in `inverloch-upgrades`, by the same numbers. With no row it's whoever has Admin open. The houses that are done are rows in there too:
`["done", the house's reference, when, 1]`, or 0 if it was a slip. The newest for each counts. No names, addresses or payments.

## Taking posts down (21 December 2026)

Ash asked for the noticeboard's Remove to use the Worker, not the GitHub key ("The only thing I care about is removing post. Can
cloudflare worker do that?" ... "Yes"), and for the GitHub key box to go from Settings. Remove (Ash only, on each Inverloch
noticeboard note, two taps; and on the Moorooka Neighbours chat) sends the post's id to `POST /hide/<topic>` with the **admin
password**. The Worker takes the post out of the live list at once and keeps its id in the `hidden(topic, id, time)` table for good;
`GET /hide/<topic>` lists them, and the app leaves those out. Since 29 December 2026 it goes from what's kept as well.
To put one back: delete its row in the `hidden` table (D1 console).
