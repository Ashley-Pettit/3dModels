# The stick test on iPhone Safari

Holds the Move stick with one thumb while another thumb works, in Safari on an iPhone, and counts how often the stick lets go. The touches are made
by iOS itself (Appium's WebDriverAgent), not by JavaScript in the page, so Safari's own scrolling, gestures and cancels all take part. That is what
`tools/sticks/two-finger.js` (Chrome) can't do.

It changes nothing in the app. The page under test is a copy of any version of the site with `recorder.js` put in front.

## Run it

Edit `params.json` on a branch called `claude/stick-ios-<anything>` and push. `.github/workflows/stick-ios.yml` runs it on GitHub's Macs.

- `sets`: one Mac each. `image` is `macos-26` (iOS 26) or `xcode-27` (iOS 27), `towns` is any of `inverloch,moorooka,logan`, and `builds` is the
  versions to compare, by commit. `<commit>+thumb-back` tests that version with the change in `tries/thumb-back.mjs`, in the test copy only
- `runs`: times to do each test; `hold`: seconds the thumb is held
- `only`: names of tests (see `tests` in `run.mjs`), or empty for all of them
- `ways`: `"1"` first shows which touches the simulator really makes for each way of asking

The results go on the `stick-ios-results` branch, in a folder named after the run: `table.md`, `results.json`, every touch the page was sent
(`events.jsonl`), pictures, and what iOS wrote down about gestures and cancels (`ios.log.gz`).

## What it counts

The test knows when each thumb goes down and comes up, so it can tell these apart:

- **cancel**: the phone took the thumb away (`touchcancel`) while it was still down
- **early lift**: the page was told the thumb had lifted (`touchend`) before it had
- **let go or back to the middle with neither**: the page did it by itself

**MIXED** runs aren't counted: the simulator can mix two fingers up when one lifts, which says nothing about the game.

The last check holds a link until Safari's own menu opens, which takes the touch away. If that shows no cancel, the test isn't seeing cancels, and
"0 cancels" means nothing.

## What a clean run doesn't show

A simulator has the Mac's memory and graphics and no real glass. It can't show what an iPhone does when it's hot, low on memory, or
unsure about a thumb. A rented real iPhone gets its touches from the same tool, so it can't show what a real thumb does to the glass either. Don't call the stick bug fixed, or not there, on a simulator's word.

## What it has found

**23 December 2026: a second touch beside the thumb makes the stick let go.** Since [#1042](https://github.com/Ashley-Pettit/3dModels/pull/1042) (7 December)
a new touch within 48 px of a held thumb takes the stick over. When that touch lifts, the stick springs back though the thumb is still down, and the
log only says "caught as the phone swapped it". On iOS 26.5, holding for 10 s:

| Version | Town | Let go |
|---|---|---|
| `e4fc746`, just before #1042 | Inverloch | 0 of 3 runs |
| `c509600`, #1042 | Inverloch | 3 of 3 |
| `c6a8259` | Inverloch | 3 of 3 |
| `9798304`, live on 23 December | all three | 9 of 9 |
| `1843278`, #1502 as it stood | all three | 0 of 9 |

Two ordinary thumbs never made it let go, on any version. Whether Ash's own thumb makes a second touch like that isn't known: only his iPhone can say.

**Also seen, not explained:** Safari itself cancelled the stick's touch twice in about a dozen openings, each time the very first touch after a town
opened, and never in a later hold.

**iOS 27:** its simulator was too slow with a town open to finish a run on GitHub's Macs.
