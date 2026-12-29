# Weighing a town

What to run when a phone closes Explore by itself, or before adding something big. Both open a real browser: serve a build first (`tools/moorooka/open_town.cjs` says how) and run nothing heavy beside them.

| | |
|---|---|
| `node tools/memory/opening.cjs webkit <base> inverloch ultra-standard 3` | the most the page holds while a town opens, and what's left after |
| `node tools/memory/reopen.cjs webkit <base> 3 inverloch medium` | does a closed town let go of its memory? Fails if it doesn't |

- **Use Safari's engine (`webkit`).** Every browser on an iPhone is Safari inside, and it tidies up later than Chrome does: a town that takes 1.0 GB in Chrome took 2.4 GB there.
- **It isn't a phone.** Compare two builds. Only Ash's iPhone can say whether it still closes.
- `opening.cjs` leaves the graphics out, and `GRAPHICS=1` puts them back. **They count.** An iPhone keeps them in a process of their own, but charges them to the page (WebKit bugs 233941 and 277848; this said otherwise until 26 December 2026).
  Safari may close a page from about 1.5 GB, and always does at 2 GB.

## On a simulated iPhone

The nearest thing to Ash's phone: real iPhone Safari on one of GitHub's Macs, weighed by Apple's own `footprint`, the graphics with it. It's on the branch `claude/ios-memory-moorooka`
(`tools/memory/ios/weigh.mjs`, `.github/workflows/ios-memory.yml`). Put the commits to compare in `tools/memory/ios/params.json` on a branch called `claude/ios-memory-<anything>`, push, and read the job's log after about 15 minutes: `RESULT` lines, then
what each process holds. It plays as Tom and sends nothing out: no notes, no players. It still isn't a phone: a Mac's graphics chip, and nothing else running.
**It doesn't count pictures on the graphics chip**, only shapes: a Mac keeps them somewhere else, and a real phone does count them. Add up what's sent yourself (156 MB in Inverloch, 300 in Moorooka with the ground near you, on 26 December 2026). The copy of `weigh.mjs` on `claude/ios-memory-inverloch` can also open a town
on a fixed level (`"modes": "high"`) and as another iPhone (`"extra": "older=after"`).

**What it showed first:** a picture painted on a canvas is held three times over, twice by the page and once with the graphics, on top of the copy it's drawn from. 200 MB of signs came to 600.

## Keeping a town light

- **Empty your lists once they're handed over.** `m.addParts` makes shapes of its own. The plain lists they were gathered in (`S.P`, `S.C`) take 8 bytes a number, and one function kept from the file that made them keeps
  them all. `inverloch-kit.mjs` ends `finish` with `S.P.length = 0` for each; do the same after your own `addParts`.
- **A picture you've handed over is gone** while Inverloch's loading screen is up, or Moorooka's on a phone: it goes to the graphics chip and only its size is kept. (In Moorooka its canvas is emptied too, so a canvas you'll paint on or hand over again after
  that needs `kept = true`.) To change a sign later, make a new piece (as the noticeboard does), don't draw on the old one.
- **No getters or setters made inside a town.** A browser keeps the first one it's given for as long as the page is open, and it keeps the whole town it was made in. Make it outside (`PICTURE_GONE` in `app.html`). `reopen.cjs` finds these.
- **One big thing at a time.** Everything a town needs is built in one go, and Safari's engine clears almost nothing until that's over.

`free_arrays.py`, `let_go.py` and `flood_lazy.py` patch the built models of Moorooka and Logan, and `tools/moorooka/light.py` Moorooka's, last of all. Run them again after a rebuild.
