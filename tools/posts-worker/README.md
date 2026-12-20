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
  never the address); posts kept 24 hours (the hourly jobs copy what's kept longer into their files, as before).
- **No live stream (`/sse`):** only the old news-app chat used it, and this site has no news.

`worker.js` here is the copy of record. It was deployed by hand in the Cloudflare dashboard (Edit code, paste, Deploy)
as one minified line; to change it, edit `worker.js`, minify it (`npx esbuild worker.js --minify --format=esm`), paste and
deploy, then commit the change here.
