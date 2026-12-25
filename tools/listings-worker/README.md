# inverloch-listings: the daily fetch of Inverloch's property listings

Ash, 25 December 2026: "Setup worker for Inverloch to fetch listings", with
https://prime3d.au/inverloch/explore/fetch_listings.php.

- **Worker:** `inverloch-listings` on Ash's Cloudflare account. The list: https://inverloch-listings.ashley-98e.workers.dev/ and how the
  last run went: https://inverloch-listings.ashley-98e.workers.dev/status
- **When:** every day at 20:00 UTC (6 am in Brisbane, 7 am in Inverloch in summer), by a cron trigger. If a day is missed, the next
  person to open either address starts a quick one, at most one every half hour: it reads the file the script
  last wrote but doesn't run the script, which takes about 26 seconds (Cloudflare stops work left over from a visit at 30).
- **What it does:** runs the script on prime3d.au (which rewrites its own `property_listings.json`), reads that file, then reads
  Stockdale & Leggo Inverloch's page itself, because the web host can't connect to it. A source that fails keeps its last good list.
- **@realty:** its site answers 403 (refused) to the script, so the Worker leaves it alone. Its listings are the ones added by hand on prime3d.au.
- **Not kept:** photos, wording and people's names.
- **Storage:** KV namespace `inverloch-listings` (id `b08df20e1e74431a8ba5c2a7f72b52fa`), bound as `LISTINGS`.
- **Not in the town yet:** the for sale signs still come from `town3d/inverloch-sales.json` (`tools/inverloch/sales.py`), because each sign's
  spot is worked out and checked before it goes in.

`worker.js` here is the copy of record. It was deployed by hand in the Cloudflare dashboard (Edit code, paste the whole file, Deploy).
To change it, edit it here, run `node --test tools/test-inverloch-listings-worker.mjs`, paste, deploy, and commit.
