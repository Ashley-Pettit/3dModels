# What's here in Moorooka: how big each layer is

Measured 10 December 2026 (Ash: "Review the size of features in moorooka under what's here. If any are large or memory intense,
move to lazy load with spinner"). `council.mjs` run in Node 22 with the real data, on foot by the shops and from 1,000 m up.
Download is the gzip size (what GitHub Pages sends). Parse is `JSON.parse` on a desktop CPU: expect three to five times that on a
phone. Memory is the JavaScript heap the unpacked data keeps. Drawn is the most geometry made at once, from high up.

| Layer | File | Raw | Download | Parse | Memory | Drawn |
| --- | --- | --- | --- | --- | --- | --- |
| Lots | `lots.json` | 1.76 MB | 397 KB | 96 ms | 9.8 MB | 244k vertices (2.8 MB) |
| Sewer, Water (one file) | `uu.json` | 773 KB | 280 KB | 79 ms | 8.9 MB | 41k vertices (0.5 MB) |
| This spot | lots, zones, overlays, storm, planning | 2.87 MB | 662 KB | 220 ms | 15.9 MB | none (a card) |
| Stormwater | `storm.json` | 338 KB | 88 KB | 32 ms | 2.1 MB | 25k vertices (0.3 MB) |
| Heritage and character, flood planning areas, overland flow | `overlays.json` | 371 KB | 85 KB | 68 ms | 1.6 MB | one 1024 px picture (4.3 MB) |
| Zoning | `zones.json` | 93 KB | 36 KB | 6 ms | 0.6 MB | one 1024 px picture (4.3 MB) |
| Street | `street.json` | 33 KB | 11 KB | 1 ms | 0.3 MB | 1k vertices |
| Parks and paths | `parks.json` | 16 KB | 6 KB | 1 ms | 0.2 MB | 4k vertices |
| Phone towers | `towers.json` | 1 KB | 1 KB | 0 ms | 0.2 MB | 384 vertices |
| Power | `power.json` | 1 KB | 1 KB | 0 ms | 0.2 MB | 7.5k vertices (and the 4.3 MB picture) |
| See the pipes | its own page | | | | | only when tapped |

What it found: every layer was already fetched only the first time it's turned on (nothing at start, nothing by default), but:

- no layer showed it was loading, so on a phone Lots or Water could take a few seconds with nothing happening;
- once fetched, a file stayed in memory for good, even with the layer off (all of This spot is 16 MB);
- the flood planning areas and overland flow (in the Flood list since 9 December 2026) never fetched their data, so they drew
  nothing unless Heritage or This spot had fetched it first;
- after a failed fetch it tried again every 200 ms.

What changed (`council.mjs?v=12`): a spinner on the layer in the list (and on the Flood list's row) until its data is in; Lots,
Sewer and Water, Stormwater, the overlays and This spot's planning data are let go 30 s after nothing on uses them and fetched again
(from the browser's cache) when next turned on; the flood planning layers fetch their data; and a failed fetch waits 10 s.

To measure again: `node --expose-gc tools/council/measure.mjs town3d/moorooka/council lots high` (any layer id, or `here`; `foot`
or `high`). Not measured: drawing time on a real GPU, and parse time on a real phone.
