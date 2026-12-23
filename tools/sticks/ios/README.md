# The stick test on iPhone Safari

Holds the Move stick with one thumb while another thumb works, in Safari on an iPhone, and counts how often the stick lets go. The touches are made
by iOS itself (Appium's WebDriverAgent), not by JavaScript in the page, so Safari's own scrolling, gestures and cancels all take part. That is what
`tools/sticks/two-finger.js` (Chrome) can't do.

It changes nothing in the app. The page under test is a copy of any version of the site with `recorder.js` put in front.

## Run it

Edit `params.json` on a branch called `claude/stick-ios-<anything>` and push. `.github/workflows/stick-ios.yml` runs it on GitHub's Macs.

- `builds`: versions to compare, by commit, with commas between
- `towns`: `inverloch`, `moorooka`, `logan`
- `runs`: times to do each test; `hold`: seconds the thumb is held
- `only`: names of tests (see `tests` in `run.mjs`), or empty for all of them
- `images`: `macos-26` (iOS 26) and `xcode-27` (iOS 27)

The results go on the `stick-ios-results` branch, in a folder named after the run: `table.md`, `results.json`, every touch the page was sent
(`events.jsonl`), pictures, and what iOS wrote down about gestures and cancels (`ios.log.gz`).

## What it counts

The test knows when each thumb goes down and comes up, so it can tell these apart:

- **cancel**: the phone took the thumb away (`touchcancel`) while it was still down
- **early lift**: the page was told the thumb had lifted (`touchend`) before it had
- **let go or back to the middle with neither**: the page did it by itself

The last check in each town swipes up from the bottom of the screen under a held thumb, which iOS always takes. If that shows no cancel, the test
isn't seeing cancels, and a clean run means nothing.

## What a clean run doesn't show

A simulator has the Mac's memory and graphics and no real glass. It can't show what an iPhone does when it's hot, low on memory, or
unsure about a thumb. Don't call the stick bug fixed, or not there, on a simulator's word.
