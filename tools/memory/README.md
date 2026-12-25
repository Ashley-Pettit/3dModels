# Weighing a town

What to run when a phone closes Explore by itself, or before adding something big. Both open a real browser: serve a build first (`tools/moorooka/open_town.cjs` says how) and run nothing heavy beside them.

| | |
|---|---|
| `node tools/memory/opening.cjs webkit <base> inverloch ultra-standard 3` | the most the page holds while a town opens, and what's left after |
| `node tools/memory/reopen.cjs webkit <base> 3 inverloch medium` | does a closed town let go of its memory? Fails if it doesn't |

- **Use Safari's engine (`webkit`).** Every browser on an iPhone is Safari inside, and it tidies up later than Chrome does: a town that takes 1.0 GB in Chrome took 2.4 GB there.
- **It isn't a phone.** Compare two builds. Only Ash's iPhone can say whether it still closes.
- `opening.cjs` leaves the graphics out, because an iPhone keeps those in a process of their own. `GRAPHICS=1` puts them back.

## Keeping a town light

- **Empty your lists once they're handed over.** `m.addParts` makes shapes of its own. The plain lists they were gathered in (`S.P`, `S.C`) take 8 bytes a number, and one function kept from the file that made them keeps
  them all. `inverloch-kit.mjs` ends `finish` with `S.P.length = 0` for each; do the same after your own `addParts`.
- **A picture you've handed over is gone** while Inverloch's loading screen is up: it goes to the graphics chip and only its size is kept. To change a sign later, make a new piece (as the noticeboard does), don't draw on the old one.
- **No getters or setters made inside a town.** A browser keeps the first one it's given for as long as the page is open, and it keeps the whole town it was made in. Make it outside (`PICTURE_GONE` in `app.html`). `reopen.cjs` finds these.
- **One big thing at a time.** Everything a town needs is built in one go, and Safari's engine clears almost nothing until that's over.

`free_arrays.py`, `let_go.py` and `flood_lazy.py` patch the built models of Moorooka and Logan. Run them again after a rebuild.
