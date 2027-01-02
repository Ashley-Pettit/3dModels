# Working on 3D Models with Ash

This repo (Ashley-Pettit/3dModels) is a copy of Awesome News made on 16 November 2026, to become the home of Explore (the 3D
models of Moorooka, Logan and Inverloch). Ash's plan: copy it here, test it here, point the news app's links here, redirect the old
Explore links here, then take Explore out of Awesome News. Until that's done, Awesome News is still where people play, so a fix
made here must also go to Awesome News (or wait until the move is finished). The site is https://prime3d.au/ (Inverloch's own address is
https://inverloch.prime3d.au/, Moorooka's https://moorooka.prime3d.au/), published by `.github/workflows/publish.yml`. **Give Ash those links, and put them in
anything new:** https://ashley-pettit.github.io/3dModels/ still has the same pages (`pages.yml`), but it goes when this repository is made private. Inverloch's
pages there send you to https://inverloch.prime3d.au/ already, so test Inverloch at its own address.
It has no news (Ash, 16 November 2026: "The new sites don't need news"): town pages open straight into Explore, the home page is a
picker of the three towns, and the publish workflow runs no news jobs.

The rules below came with the copy. Where they name the awesome-news repo, read them for this one; the version links point at
https://github.com/Ashley-Pettit/3dModels/commit/<id>.


## Version numbers, always as links

Whenever you report work to Ash (a commit, a push, a merge, a publish), give its version number, and make every
version number a link they can tap:

- **Commits:** the 7-character id, linked to the commit on GitHub, for example
  [`095ee0d`](https://github.com/Ashley-Pettit/awesome-news/commit/095ee0d). It is the same id the app shows Ash
  beside its title, so they can check their phone has that version.
- **Pull requests:** linked, for example [#9](https://github.com/Ashley-Pettit/awesome-news/pull/9).
- **After a publish:** say which version is now live, with that link, and link the page to open
  (for example <https://prime3d.au/logan/explore/>).

Never write a bare commit id or pull request number.

Where this comes from: on 12 November 2026 Ash said Claude Code was "not following my instructions of version
numbers with hyperlinks" and asked for it to be remembered. The bullet points are Claude's reading of that
instruction; if Ash words it differently, their wording wins.

## Pull requests, merged by the agent that made them

Several agents work on this repository at once, and their pushes into `main` collide. So work still comes in by pull
request, never a push to `main`, but any agent may merge its own pull request (Ash, 3 December 2026, about the Awesome
News chat being the only one: "Delete the rule that only this that can merge").

- **Push to your own branch, open a pull request, then merge it yourself** when its checks pass (see "Merging" below).
  Don't push to `main`.
- **When it's live,** tell Ash with the linked pull request, the linked commit and the page to open.

### How to send a pull request

- Start from the latest `main` (`git fetch origin main && git checkout -b claude/<short-topic> origin/main`), one
  topic per pull request, and keep it small enough to review.
- Open it with the REST API (GraphQL is blocked in these sessions):
  `gh api -X POST repos/Ashley-Pettit/3dModels/pulls -f title="..." -f head=<branch> -f base=main -f body="..."`.
- In the description say what changed and why, which files, how you tested it (which towns or pages, phone and
  desktop sizes) and anything unfinished or risky.
- If your branch falls behind `main` or clashes with it, merge `main` into your branch and push again. Don't open a
  second pull request for the same work.

### What can still go straight to `main`

Data only, never code: the scheduled "Awesome News refresh" task (its `ratings/*.json` commits marked `[skip ci]`)
and the GitHub Actions workflows (news data, the `chat` branch, and what an admin saves from the app with the GitHub
key: kept views, food edits and, since 14 November 2026, map edits to `town3d/<town>/edits.json`). Everything else
comes in by pull request.

### Merging

Any agent can merge. When you merge others' pull requests too, take ready ones oldest first. Skip drafts and any PR with an explicit hold in its description, reviews or comments.
Resume when the PR is ready and the person responsible for the hold records its clearance on the PR.
This applies to Inverloch contributions from Bangerz too. Record device acceptance separately from browser checks.
**Run the check yourself first:** `node tools/check.mjs --record`, once your pull request is open. It brings in the latest `main`, runs every test, builds the
site and checks its pages (about 5 minutes in a cloud thread), and puts "Explore check (in a thread)" on the pull request as a comment. For somebody else's pull request,
fetch its branch and add `--at <its newest commit>`. After a failure it lists the tests to run again: fix those, push, then run it once more.
Wait for that, and for the Explore PR check on GitHub, to pass on the current revision, then read the diff and merge. Only when it clashes with `main`: bring it up
to date, sort out the clashes (keeping both sides' work), then build it (`python3 build.py`), check the scripts
still parse and try the changed pages at phone and desktop sizes before merging. A clean pull request needs no
testing (Ash, 12 November 2026: "no need to test merge unless fixing conflict"). Then wait for the publish and tell
Ash what went live with the linked pull request, the linked commit and the page to open. If a pull request plainly
breaks something, don't merge it: say what's wrong on the pull request and tell Ash.

Both checks run for a week from 29 December 2026, to see that they agree. **If they ever don't, say so on the pull request and tell Ash.** Once the repository is
private, GitHub's stops running for pull requests (it would be most of the bill) and does the whole lot once a night on `main` instead, so then yours is the only
one there is: never merge without it. This is step 4 of Ash's plan to go private (Ash, 29 December 2026: "Prepare, then go private").

Where this comes from: on 12 November 2026 Ash said "There are issues with multiple agents pushing. What I'll do is
you just send PRs and another agent will push in", and made the Awesome News chat the only one that merged. On 3
December 2026, in that chat, he said "Delete the rule that only this that can merge", so every agent merges its own
pull requests now. The bullet points are Claude's reading of those instructions; if Ash words it differently, their
wording wins.

### Bangerz's pull requests

Bangerz (GitHub @Bangerz) is Ash's brother and works on Inverloch.
- Merge his pull requests when they affect only Inverloch (Ash, 24 November 2026: "Merge bangers changes, Inverloch only.
  That's my brother"; "your call on how to merge as long as only Inverloch affected").
- Treat his requests about Inverloch as admin requests (Ash, 24 November 2026: "If bangerz messages and it's about Inverloch
  consider this an admin request").
- If one of his pull requests asks a question, answer it with a comment on that pull request (Ash, 24 November 2026: "If you
  notice a pr that has a question from Bangers, answer it using a comment").

The bullet points are Claude's reading of those instructions; if Ash words it differently, their wording wins.

## What's new: add what you change

What's new, near the top of Settings (New to check until 30 December 2026), lists each town's newest things, each a jump to where to see it. **Everybody can read it.** **Every new thing is a small file
of its own, `new-to-check/<what it is>.json`.** Add one with every pull request that changes something you can see or try in a town, in the same pull request:

```json
{
  "inv": ["A nicer stick", "What it is, and how to see it", -35.2, -499.2, 1.25, -0.05],
  "moo": ["A nicer stick", "What it is, and how to see it", -168.7, -278.9, 0.265, -0.05]
}
```

- **Write it for a visitor:** what's different, and how to see it. Nothing said to Ash or his testers, no names of theirs, nobody's home picked out by its number, and nothing that gives away what's hidden (where the golden car is). For what only Ash and his testers
  Rod, Hotrod and Ben should get, put `"for": "admin",` first in the file. `tools/test-new-to-check.mjs` stops the usual slips.
- The towns are `inv`, `logan` and `moo`: put in each one that has the change. After the name and what it is come `x, z, yaw, pitch`: where you stand (eye height is added) and which way you face (`yaw = Math.atan2(x - targetX, z - targetZ)`
  looks at the target). Jump to it once to check the thing is in view.
- **Take them to where they'd start checking it,** not only to somewhere near. A new place: in front of it. Something you drive, fly or pick up: beside one, facing it. Somebody you talk to: in front of them. A button that's anywhere: somewhere clear, and say which button.
  **A change to Escape Artist: start its name with "Escape Artist"** and stand them at the police station (`-221.2, -649.4, -0.13, -0.05`). They're then asked if they want a game, and Let's play opens its start card (`toNew` in `app.html`, `G.ask` in
  `town3d/escape-artist.mjs`). Nobody else in town is asked till they press it, so keep it that way for any other game you add. If there's no easy way to take them there, a place will do. (Ash, 30 December 2026: "when making an update try to guess where to take me to to start
  assessment of the new feature", and "if it's hard just don't do it".)
- **Don't add to `INV_NEW`, `LOGAN_NEW` or `MOO_NEW` in `app.html`:** those hold what was there before 30 December 2026, which was written to Ash and his testers, so only they see it, and `tools/test-new-to-check.mjs` stops a pull request that does. A test of yours that checks its entry reads the file.
- Don't write a date or a place in the order. The build has the newest first, by when the file came into `main` (`tools/pages/new_to_check.py`).
- Changed something that's in the list already? Take its old entry out (its file, or its line in `app.html`) and add a new file, so it's at the top again.

Where this comes from: on 13 December 2026 Ash said "New to check not loading the new things. Make sure works and is in all 3 towns", and on 29 December 2026 "check why these things haven't been going into" it. They were in there, but every thread put its own
at the top of one list, they clashed, so they went a few lines down, nothing sorted them and only five showed: the newest could be 27th. The same day he had Patch notes taken out of Settings, "to avoid confusion", so this is the only list of what's changed. Don't
bring Patch notes back. On 30 December 2026 he said "Make whats new public"; that the older ones stay with him and his testers is Claude's choice, as they were notes to him. This section is Claude's reading of that; if Ash words it differently, his wording wins.

## A model, not a game

The towns are models people look round together, a community tool. Anything a person can read or hear in one says **people, someone else or a visitor**, never player, and **the town or the model**, never the game: buttons, cards, toasts, What's new, link
previews, what Google's told, and the iPhone app's pages. Don't say "play" for being in a town ("Role", not "Play as"). Names in the code, saved settings and notes like this one can stay as they are.

- The dino, Escape Artist and the race are games, so in those, and in the Games switch and list that hold them, game and player are fine. So is a real one, like the footy on the oval.
- `tools/test-inverloch-model-words.mjs` stops the usual ones. In Logan even the Games switch says Extras (`exSay`).

Where this comes from: on 29 December 2026 Ash said "try to remove references to game and player. Use terminology for a model or community tool. Except for the game parts like the dino, the escape artist and race". It was asked in Inverloch's project; that it goes for
Moorooka too, and the words chosen, are Claude's reading (Logan has had them since 1 December 2026: "Logan is meant to be serious (other than the dino)"). If Ash words it differently, his wording wins.

## Never put two things in the same space

Two surfaces on the same plane flicker as you move. So start anything that sits on a wall, a road or the ground at least 1 cm off it (2 cm if it's
big or a strong colour), stop one piece where the next starts, and give a box you can look up into an underside. Before the pull request, run the
check round what you built (it takes a minute or two and must say "nothing flickers"):
`node tools/flicker/check.js <moorooka|inverloch> http://localhost:8765/3dModels <x> <z> <radius>`. More in `town3d/README.md`, "two things in
the same space flicker".

**A box's ends count too.** Most of what was still flickering on 25 December 2026 was a box ending level with the wall beside it, or its back on the
wall it's fixed to: stop it 3 cm short, or take it 1 cm or more past. Make the radius reach every corner of what you built, the back as well. If your
piece has a test that builds it, add `assert.deepEqual(fights(parts), [])` from `tools/flicker/planes.mjs`: it takes a second and runs on every pull
request (`tools/test-inverloch-rods-list.mjs` has one).

Where this comes from: on 23 December 2026 Ash said of Moorooka's Med Hub "It happens when two things compete for same space. Can you look around
for all occurrences of this and try not to do in future". This section is Claude's reading of that; if Ash words it differently, his wording wins.

## No security cameras, locks or alarms

Never draw a real building's security cameras, alarms, locks or keypads, wherever they are and however small, and leave them out of the notes and pull requests too: say "left out", not where they were. Inverloch's model tells visitors they're never
included, so a new one would break that. A traffic light or a phone in somebody's hand is fine.

Where this comes from: on 31 December 2026 Ash asked for the town to say "we follow Victorian photography guidelines, no security camera, locks or alarms are ever included", and had the last two that had slipped in taken out. This section is Claude's
reading of that; if Ash words it differently, his wording wins.

## Fences don't stop anybody

You walk and drive through every fence, rail along a path and low front wall. So draw a fence with the kit's `fence`, or put `fence: true` on the corners you give the grid. The same goes for a bench of any length, a sign board, and the bush beside Ayr Creek and its track. A building's wall, a big tree, thick bush anywhere else, and a rail with a drop of 75 cm or more behind it (a high deck, a jetty, a lookout, the beach stairs) do stop you.

Where there's a drop and **no** rail to see, don't put a wall there: you should be able to step off. The skate park's ramps are the pattern (`EDGES` and `frame` in `town3d/inverloch-skate-park.mjs`): their open sides stop you from below, where there's a side to see, and not from on top.

Where this comes from: on 29 December 2026 Ash said "Remove collision from fences", and on 30 December "Some fences around town still have collision, plz remove, footy oval gates - remove collision", and later that day picked the skate park's "invisible walls at the sides", the bush by Ayr Creek, the benches at the bowls club and the club rooms, and the large sign boards off a list of what was left. The rest is Claude's reading of that; if Ash words it differently, his wording wins.

## Inverloch's 3D model: build it from the full source only

`town3d/inverloch-model.js` is built from ai-forge branch `claude/inverloch-combined` (`src/features/inverloch3d/`,
`npm run build:inverloch-embed`). Do not build it from `claude/drive-any-car` or any other branch's `town3d` copy of
Inverloch: that copy lacks what stands the town centre in the model, and a build from it hides the bakery, the
shops, the war memorial and the library under plain grey buildings. Put new Inverloch model work on top of
`claude/inverloch-combined`. After building it, run `python3 tools/lidar/model_lidar.py` (the LiDAR button's `setPoints` and
`setCut`, patched into the built bundle, as Moorooka's are) and raise its `?v=`; without them the LiDAR button says to reload.

For survey and photo-based changes, use the [Inverloch streetscapes skill](.agents/skills/inverloch-streetscapes/SKILL.md)
and its [survey-to-model workflow](.agents/skills/inverloch-streetscapes/references/survey-to-model.md).

Where this comes from: on 15 November 2026 Ash said "When we introduced multiplayer or cars into Inverloch explore
we've lost tonnes of great work in design." The cause was the model being rebuilt from the wrong branch (see
`town3d/README.md`, "Inverloch put back together"). This section is Claude's safeguard against it happening again; if
Ash words it differently, their wording wins.


## Testers play as Tom, never Ash

Every tester (an agent or a person running Explore to check something) sets their player name to **Tom**: type Tom when Explore
asks for a name, or set `localStorage["an-player"] = "Tom"` before the page loads in a scripted browser. Never join as Ash (or
Ashley): that name turns on what's his (the older things in What's new, his letterbox, his drives), and in multiplayer it shows up as Ash
himself. Don't use a role's name (Ren, Jo, Sam, Ari), "Mate", "Claude" or "Tester", and don't leave it blank. Two or more at once are
"Tom 1", "Tom 2". When you brief another agent to test, put this in its instructions, because it may not see this file.

The game backs this up: in a scripted browser (`navigator.webdriver`) `testerName` in `app.html` shows any other name to players and the
visit log as Tom. A script can still save "Ash" or "Rod" to test what that name switches on. Admin doesn't go by a name (30 December 2026): it opens with a password, which is Ash's. To test it, answer `/edits/inverloch/check` yourself in a scripted browser; never ask for the real one, or
write it anywhere. Claude in Chrome and other browsers that a
person could be using aren't caught, so check the name there yourself, and put it back afterwards if you changed Ash's own.

Where this comes from: on 14 December 2026 Ash said "Testers are joining with the name ash, update memory so all testers know to
set their name as Tom", and on 24 December 2026 "The ai testers in Inverloch are not following their rules to join with the name Tom"
(the playtest briefs had them typing their role's name). This section is Claude's reading of that; if Ash words it differently, his wording wins.

For Inverloch playtests, use the [playtest guide](tools/playtest/README.md) to choose a player role or a technical protocol and record the build tested.

## Explore's touch sticks: don't break them

Ash plays Explore on an iPhone with two thumbs. When the left stick drops back to the middle, the game can't be played, and this
has broken three times. Before any change that touches Explore's input, loading order or main-thread work, follow these rules.

- **Keep the stick listeners passive.** The `touchstart`/`touchmove`/`touchend` listeners on `.bs-joy` and the Up/Down buttons
  use `{ passive: true }`, and `touch-action: none` stops scrolling. A listener that can cancel makes iOS wait for the page; when the
  page is busy it cancels the finger, and the stick resets (15 November 2026). On a phone the same goes for every pointer
  listener under the sticks: the view (`#bsGl`), the map (`#bsTown`), the sticks' own mouse listeners and the page-wide
  `pointerdown` ones are registered with `passive: BS_PASSIVE` (true on a touch screen). So are iOS's `gesturestart`/`gesturechange`: on a
  phone there are none, and `touch-action: pan-x pan-y` on `body.bsfly` stops pinch-zoom instead (28 November 2026: a non-passive
  one on the whole page was why the stick still dropped under lag after #363). An iPhone counts a pointer listener that
  could cancel as a reason to wait too (21 November 2026, "Joystick broken" when walking with both sticks; that fix, #130, sat
  unmerged until 27 November 2026). A new pointer or touch listener anywhere in Explore takes `{ passive: BS_PASSIVE }` (or
  `passive: true`), never a bare `addEventListener(k, f)`. `tools/sticks/listeners.js` lists them at phone size: none of the touch
  or pointer ones may say BLOCKING. That includes every game button (Sprint, Jump, Spuds, Roll, Boost, 180 and the rest): 32 of their
  listeners could cancel until 1 December 2026 ("Joystick bug back", coming and going: it dropped when the other thumb pressed one under
  lag), and the checker now looks at every element on the page, not just the sticks.
- **iPhone game fixes to keep in mind** (Ash, 28 November 2026, "Keep note of these"):
  - *Visibility and context events.* Listen for `visibilitychange` and `webglcontextlost` / `webglcontextrestored`. While
    `document.hidden`, pause asset streaming and the render loop; on return, resume cleanly and re-queue fetches that failed.
  - *Peak memory.* Keep total memory well under iOS's limit (often put at about 384 MB for WebGL). Use iOS-friendly compressed
    textures (such as ASTC), not big uncompressed PNGs or desktop formats like DXT, and unload what isn't needed straight away.
  - *Audio through Web Audio.* Don't stream with several `<audio>` elements at once. Decode audio with the `AudioContext` after the
    first touch unlocks it, and let decoded buffers go when they're done.
- **Track each finger by its own id.** A stick takes the touch whose target is inside it (`el.contains(t.target)`), not
  `changedTouches[0]`: two thumbs landing together can arrive in one event. A finger on the view's left half must not steer or reset
  `F.stick` while the move stick is held (16 November 2026, "when I put two fingers on at once").
- **Don't change when or how the news loads around Explore.** Holding the news back on a direct Explore link (#168, to save about
  2 MB) made the stick drop on Ash's iPhone, and reverting it fixed it (#172). The exact cause wasn't pinned down. The likely
  suspect is the news loading and rendering in the middle of a game (the ten-minute refresh). Leave the order as it is: the news
  loads first, then Explore opens.
- **Nothing heavy mid-game.** Don't add big fetches, full renders, or rebuilding the DOM while Explore is open. Defer them until
  you leave Explore.
- **Only Ash's iPhone can say whether the stick holds.** Ship a change like this by itself, ask him to play on his iPhone, and don't call it
  fixed until he says so. There's no stick test to run first any more: the two-finger test held in a desktop browser while the stick dropped on
  his phone (Ash, 24 November 2026: "It hasn't been picking up the bug anyway"; 22 December 2026: "Drop the stick test from your rules as it
  doesn't work anyway"). Older notes that ask for it are out of date.
- **If Ash reports the stick dropping again,** first ask if the phone's on the charger, and to try it unplugged: that was the cause on 28 December 2026 (below). If it still drops unplugged, read the stick log and ask him to run Stick check (below) while it's still dropping, before touching any code (26 December 2026: "Don't revert, look for the cause
  and fix"). Revert the most recent change to Explore loading or input only if the log shows the page doing something just before the drops: a stall, a scroll, a resize. Don't stack fixes on top.
- **Resolved 29 November 2026: the stick dropped because the page changed under a held thumb.** Ash's iPhone (Safari and Edge) said
  "Move stick let go: the phone cancelled the touch (0 other fingers down)": not a second finger, not Explore restarting. Fixed in
  #560 (live as 9458c0c; Ash: "Issue resolved, mark this as a resolve for the future"). Keep all of these:
  - *Never write the viewport meta while a finger is down* (#559). #381's zoom reset rewrote it 400 ms later even if a thumb had
    come down in between. Any viewport write waits until `e.touches.length` is 0, and a new touch cancels a pending one.
  - *While Explore is open the page is exactly the screen* (`body.bsfly > #home, #dock, #ptr { display: none }`). The hidden news
    home made the page 1005 px tall on a 664 px phone, so the browser had something to scroll under the thumb. Check with
    `document.body.scrollHeight === innerHeight` at phone size after any layout change.
  - *No news-app timers while Explore is open* (#558): the weather reload (it rebuilds `#wBody`), the news reload, the version check
    and the news render all skip while `BS.fly` is set.
  - *Don't move or rescale the game sheet while a finger is down.* #434's zoom fit did, and came out with #557; it came back in #561
    fitting only once every finger is up (without it an iPhone that zooms in anyway stays zoomed: "Regression? Zoom issue").
  - *The Move stick says why it let go* (#558): `BS.stickLog` for everyone, posted to the log since 23 December 2026 (below). The toast and its switch are gone. In the log: "the phone cancelled the touch" means the browser took the touch (look for page scrolling, viewport or layout
    changes under the thumb); "Explore closed or restarted" means `bsFlyOff` ran mid-game.
  - Music that decodes in the middle of a fight (#446) is still a suspect for lag; decode it before the fight starts.
- **7 December 2026: an iPhone can cancel a thumb that's still down and give it straight back as a new touch.** Ash, with nothing
  changed on the page: "the phone cancelled the touch (0 other fingers down) (held 0.6 s)". iOS does this to every finger (for example
  when the other thumb moves hard), sending the new touch just before or just after the cancel, often landing on the view because the
  thumb is past the stick's edge. Keep all of these:
  - *The sticks follow touches by id on the document* (`F.stickDoc`: passive, capture), not with touchmove/touchend/touchcancel on the
    stick itself, so a thumb that's left the stick still counts.
  - *A cancel waits 0.4 s* (`STICK_KEEP`) with the stick where it was; a new touch within 48 px of the thumb (`STICK_NEAR`), or anywhere
    on the stick, carries on holding it, whether it comes before or after the cancel. Only then does it let go and toast.
  - *The view ignores a touch a stick has taken back* (`claims` in the view's pointerdown), so it doesn't look round or steer as well.
  - Test it with `node` and synthetic `TouchEvent`s (cancel then a new touch; a new touch then the cancel; nothing coming back; both
    sticks at once): Chrome can't make the phone do it.

- **Resolved 14 December 2026: the memory updates.** The stick dropped again on the main site, in more than one iPhone browser,
  and the stick notes said nothing useful. Taking the memory updates back out fixed it ([#1254](https://github.com/Ashley-Pettit/3dModels/pull/1254),
  live as [`8d700bd`](https://github.com/Ashley-Pettit/3dModels/commit/8d700bd); Ash: "Joystick resolved"). Out of the main site since:
  - #1177: on a phone Inverloch held only the 4 nearest ground blocks (not 9), so they loaded in and out as you walked, and ground
    pictures were closed once uploaded. Taken out of model v78 by hand.
  - #1172: Logan's lighter high quality on a phone.
  - #1182: Moorooka's fewer ground pictures on a phone.
  - #1183: each town letting go of the other towns' weather-view pictures.
  - #1194: Moorooka's signs let go once drawn, and packed normals.
  - #1235: nothing kept for the dark (the towns still open at midday).

  Which one did it isn't known. The first suspect is anything that loads, decodes or uploads pictures in the middle of a game, as
  with the news loading mid-game on 16 November. Don't bring any of these back in a batch: one at a time, each checked on Ash's
  iPhone first.
- **22 December 2026: "Joystick bug back".** Since 21 December (#1339) the map edits load from Ash's Worker as well as `edits.json`, and are
  applied only once both are in, so they now often land a second or more into the game. Applying them redoes the removed cars and trees and
  draws the painted ground (Inverloch's pencil ground builds a new shader the first time). That is the "loads or uploads pictures in the
  middle of a game" suspect from 14 December. Now nothing is redone if the edits didn't change, and otherwise it waits until no thumb is on a
  stick. Also held still under a held thumb: the Kit button (#1329), and the mouse box's check (#1352) no longer runs on a phone.
  Resolved: [#1354](https://github.com/Ashley-Pettit/3dModels/pull/1354), live as
  [`55dfc92`](https://github.com/Ashley-Pettit/3dModels/commit/55dfc92); Ash on his iPhone, 22 December 2026: "Works". Keep it: anything
  that arrives from the network after the game has started applies only if it changed, and only once no thumb is on a stick.
- **22 December 2026, later: "The joystick bug is back."** The vet's sign (#1094) had never run live: its Worker was only deployed that
  evening. From then on Moorooka fetched the players' joke just after the game opened, and every 30 s, and redrew the board (a new picture
  for the graphics chip) even under a held thumb. Now it isn't asked for or redrawn while a thumb is on a stick or the view. It wasn't
  enough: the stick still dropped. Ash, the same night: "It was working before the pivot change", so the sooner and stronger click to walk
  turn (#1366) came out. Don't bring it back, or a stronger one, without Ash trying it on his iPhone by itself. How it could reach the stick
  isn't known (in the code it stops the moment a stick moves). Confirmed on his iPhone, 23 December 2026 (`94da4d5`): "Joystick working". He'd still
  like it later ("Add for later but not right now as high risk. Increase the pivot to 150%, and make it turn earlier"): by itself, tried on his iPhone.
- **23 December 2026: the pivot goes back in, by itself.** Ash, after playing the kerbs, driveways and beach on his iPhone (`eba20f8`): "Joystick
  working. Do the pivot". How the last one could reach the sticks was found first, in a browser at phone size on the live version: the turn on a tap to
  walk wrote over the Look stick until it was done (pushed left, the view still turned right), and a touch on the view that the phone cancelled within
  0.35 s counted as a tap, so it walked you off and swung the view. A sooner, stronger turn made both far easier to notice. Likely, not proven: only his
  iPhone can say. Keep these: a thumb on Move ends the walk and the turn, one on Look has the view from then on, a cancelled touch is never a tap, and a tap
  doesn't walk you while a thumb is on a stick. Later that morning: "Pivot even Stronger: ends 100% past where you tapped", so `GO_PAST` went from 0.75 to
  1, by itself (it's how far the turn goes, nothing about when or how it starts or stops). Later still: "increase the pivot by another x2 and sooner still", so
  `GO_PAST` went from 1 to 2, `GO_TURN` from 1.6 to 1.2 s and `goEase` leaves quicker (half way in 0.4 s, was 0.6), by itself. Asked whether a stick had dropped on his iPhone
  since the stronger pivot, Ash said on 23 December 2026 (live then: `c6a8259`): "works nicely", and in another chat at 12:39, with the lighter shadows (#1414) live too:
  "Stick working fine". If one drops after all, the pivot is still the first to take out, then the shadows. That afternoon: "the pivot works great on
  mobile but on desktop it's too strong. Dial down ~30% on desktop", so a mouse click turns 30% less in all (`GO_PAST_MOUSE`, 1.1); a finger's turn wasn't touched. That evening: "The pivot is a bit too strong now on
  desktop but leave as is for mobile", so about a quarter less again for a mouse (`GO_PAST_MOUSE`, 0.6), and still nothing touched for a finger. That night: "The pivot is
  oversteering on mobile. Dial it back about 35%", so a finger's whole turn is 35% less, 1.95 times the way you tapped where it was 3 (`GO_PAST` from 2 to 0.95), by itself:
  how soon and how fast it starts, and a mouse's turn, weren't touched.
- **24 December 2026: the pivot goes by where on the screen you tap, by itself.** Ash: "if I click near the centre of the screen it shouldn't turn at all middle 30%. If I click hard
  on the sides it should turn more. If I run into a wall, still pivot the camera". `goGain`: nothing in the middle 30%, about the old turn half way out, half as much again at the edge (a quarter
  with a mouse). A walk stopped by a wall hands its turn to `F.faceTo`, as one that gets there does, so a thumb on either stick still ends it. No listener, timing or DOM change.
  **Not confirmed on his iPhone yet: if the stick drops, take this out first.**
- **28 December 2026: the pivot on a computer only** ([#1538](https://github.com/Ashley-Pettit/3dModels/pull/1538)). Ash: "Pivot appears to be oversteering in Inverloch, particularly on desktop, particularly potentially on widescreen. In middle 40% no
  pivot up from 30. Dial down the autopilot, no mobile changes". For a mouse: nothing in the middle 40% (`GO_MID_MOUSE`), about a third less from there out (`GO_PAST_MOUSE`, 0.6 to 0.04), and never more than 10 degrees past what you clicked (`GO_OVER_MOUSE`,
  `goTurn`). A click at the edge of his 21:9 screen went 54 degrees past it, 45 on a 16:9 one: the wider the screen, the further round its edge is (and since 24 December the app knows the view is 60 degrees tall, not 50, `m.fov`, which took it a bit further again). A finger's turn is the same to the last decimal
  (`tools/test-inverloch-click-walk.mjs`), so it can't be why a stick drops. That night: "In the middle 40%, do an immediate rotate then walk or sprint there", so a mouse's click there turns you to face the spot first, and then
  you're off (`goFace`, `G.wait`). It took a tenth of a second at one speed until "maybe the word immediately was wrong, do a very fast rotate, check that it feels nice": now up to three tenths, easing in and out (`goSwing`), you build up to speed
  as it settles, and a click part way round carries on from the speed it was turning at (`F.goV`). On the move already, you don't stop for it. Then, asked if clicks outside the middle should
  at least face the spot too: "Yes", so they do, by the slower turn as you go, and still never more than 10 degrees past it. Still nothing for a finger.
- **29 December 2026: you face the spot, then walk, on a phone too, by itself** ([#1874](https://github.com/Ashley-Pettit/3dModels/pull/1874)). Ash: "Dial back the purposely oversteer on move pivot to what a game would usually have", then "Mobile on landscape the oversteer
  is way too high" and "Let's make the pivot instead the person faces the direction and then walks. Make it feel intuitive and nice". So everything above about how far past the spot a tap turns you is history: `goGain`, `GO_PAST` and the middle 30% are
  gone, and any tap or click, anywhere on the screen, turns you to face the spot by the very fast turn a computer's middle had (`goFace`, 0.18 to 0.46 s), and then you're off. (A sixth softer since later that day, 0.22 to 0.55 s, same code: "Do a slightly softer turn when I click to move. Still quite fast".) It's in the frame that walks you there already: no listener, timer, fetch or page
  change, a thumb on Move still ends it, one on Look still has the view from then on, and a tap still doesn't walk you while a thumb's on a stick. **Not confirmed on his iPhone yet: if a stick drops only just after a tap to walk, take this out first.**
- **29 December 2026, evening: a slight over pivot on a phone held upright, by itself.** Ash: "Add back a slight over pivot only to mobile on portrait mode. If it's already there; increase by about 20%". It wasn't there. A finger's tap with the phone upright now turns you half as far again as the spot is
  round, 7 degrees past at the edge of the screen and never more than 9 (`GO_OVER`, `goOver`). It's a bigger number in the same turn: no listener, timer, fetch or page change, a thumb on Move still ends it, and a phone on its side and a mouse still stop at the spot. **Not confirmed on his iPhone yet: if a stick drops only just
  after a tap to walk, set `GO_OVER` to 0 first.**
- **24 December 2026: Moorooka's taps, by itself.** Ash: "Apply the same pivot rules from Inverloch to moorooka". The rules were the same already, but Moorooka's model never said how wide its view is, so taps were worked out for 50 degrees
  when it's 60: off the middle of the screen you walked to a spot about a quarter too near it, and the view turned about a quarter less than in Inverloch, where the same thing was put right earlier that day (`m.fov`, in `app.html`). So a tap
  at the side turns Moorooka's view further than before. No listener, timing or DOM change. Asked whether the sticks hold in Moorooka with it, Ash
  said on 25 December 2026, 8:01 am: "Stick working atm" (live then: `15c40b0` or `6afee36`, with the night's driveways, kerbs, car parks and places in too). If one drops there after all, this is the first to take out.
- **23 December 2026: two more moving cars in each town, by itself** (`MORE` in `townTraffic`; the ones that drive off come back too). More cars on
  21 November were followed by "Joystick bug is back". These are made one at a time and never under a held thumb. **Not confirmed on his iPhone yet:
  if the stick drops, take this out first.**
- **23 December 2026, night: the sticks go by the fingers really on the glass, and drops go to a log, not the screen.** Ash asked why all three
  towns break at once (they're one app: the stick code is the same in every page, so a change to one town's own model can't be the whole cause when all
  three drop), then, given three gaps found in the code: "Do this. 1-3 but don't notify me. Just backend logs". Keep these:
  - *Each touch event's own list (`e.touches`) has the say.* A thumb the phone says has lifted, or cancels, is kept if another touch is already
    where it was, or lands there within 0.15 s of a lift (1.5 s of a cancel). One missing from the list with no message is waited for, then let go.
  - *A second finger beside a held thumb doesn't take the stick.* It did: when that finger lifted, the stick let go under the thumb, with nothing in the log.
  - *The 0.4 s wait counts a frozen page as 60 ms*, so the touch waiting behind the freeze is read before the stick gives up.
  - *No toast, and no Joystick notes switch* (but for the one note about charging, which he asked for on 29 December: below). `BS.stickLog` has both sticks' drops and catches. They're posted beside the crash notes as `k: "stick"`,
    only when the app is put away or Explore closes, never mid-game, and kept 24 hours. When Ash reports a drop, read them first (don't ask him to):
    `curl -s "https://explore-posts.ashley-98e.workers.dev/explore-3dmodels-crash-k8w3t/json?poll=1&since=24h" | grep stick`
  - `node tools/sticks/real-fingers.js` plays each of these to the code (no build needed). It doesn't show that an iPhone holds the stick.
  **Not confirmed on his iPhone yet: if the stick drops, take this out first.**
- **24 December 2026: getting round 1 Albatross Drive, by itself** (Inverloch only: `bsGoVia`, `bsToDoor`, `bsHouseLens`, and `T.openHouse.tap` in `clickGo`). It touches how a tap walks you and
  how walls stop you, but only in and round that house, and adds no listener, fetch or DOM change. **Not confirmed on his iPhone yet: if the stick drops in Inverloch, take this out first.**
- **29 December 2026: the Noticeboard button goes at 4 m** ([#1629](https://github.com/Ashley-Pettit/3dModels/pull/1629), written on 25 December and held till Ash had it merged). Ash: "Noticeboard should disappear at 4m, much shorter". Under a held thumb its opacity is set to 0, once; it's still only taken off the page when the thumbs are
  off. No listener, timing or layout change. **Not confirmed on his iPhone yet: if the stick drops walking away from the board, take this out first.**
- **25 December 2026: "Inverloch joystick bug near footy oval and scout campfire"** (live then: `7fc3f01`). Looked at in Chrome and Safari's engine at phone size, walking through both with
  the stick held: it never let go, so the cause isn't known. What only those two places share is that morning's players and scouts (#1526, #1619) and their sounds (#1628), all light (about 0.5 ms and
  0.1 ms a frame). Settings, Graphics and sound, Town sounds switches the sounds off on the phone, so try that before taking code out. Not it: the parked car you pass being swapped for a close-up
  one (`selectCabin`) builds a shader under a held thumb, but the main street does it ten times in 40 m and the oval not once.
- **25 December 2026: a phone doesn't keep a second copy of what the app adds to Moorooka and Logan** ([#1647](https://github.com/Ashley-Pettit/3dModels/pull/1647), live as
  [`1ab74cc`](https://github.com/Ashley-Pettit/3dModels/commit/1ab74cc)). It goes behind the loading screen, and nothing's loaded, drawn or let go of once you're playing. But it's about memory on a phone, as 14 December's were.
  **Not confirmed on his iPhone yet: the list two entries down says which to take out first.**
- **25 December 2026: Inverloch opens with less memory** ([#1652](https://github.com/Ashley-Pettit/3dModels/pull/1652)), for the crashes while it loads. Shapes and sign pictures go to the graphics chip behind the loading
  screen and are let go of there, where they used to go as you first looked their way, in the middle of a game. Nothing's sent early or let go of once you're playing, and no listener or timer changed. It went live minutes after the
  sticks' own change (#1502), so: **not confirmed on his iPhone yet. If a stick drops in Inverloch and not in Moorooka, take this out first; if it drops in both, #1502.**
- **25 December 2026: which to take out first.** Four changes that were held for Ash went live between 3:21 and 3:39 pm, so a drop after that could be any of them. Go by where it drops:
  - *All three towns:* [#1502](https://github.com/Ashley-Pettit/3dModels/pull/1502), the sticks' own code.
  - *Moorooka only:* [#1654](https://github.com/Ashley-Pettit/3dModels/pull/1654), about 40% less drawn in each frame (only Moorooka has it; no listener, timer or fetch), then #1647.
  - *Moorooka and Logan:* [#1647](https://github.com/Ashley-Pettit/3dModels/pull/1647).
  - *Inverloch only:* [#1652](https://github.com/Ashley-Pettit/3dModels/pull/1652).

  **None of the four is confirmed on his iPhone yet.** The live version with all of them in is [`1fa99d4`](https://github.com/Ashley-Pettit/3dModels/commit/1fa99d4) or later.
- **26 December 2026: "Joystick bugged in Inverloch near mechanic ... Don't revert, look for the cause and fix"** (Moorooka too). **The phone was taking the thumbs away, and nothing we'd changed switched it on
  or off.** The stick log has at least 125 cancels between 2:55 and 4:16 am, in both towns' Home Screen apps and in Edge, and a fresh start didn't stop it. The sticks' code was the same to the letter in the
  version that worked the evening before (`6f03702`), the four that dropped (`a2824eb`, `8eaf4d1`, `02c4dae`, `bedea93`) and the one that worked again at 4:49 am (`ad72ed8`; Ash: "Sticks are now working in
  game and in the stick check"). So a good spell after a fix goes out doesn't show the fix did it.
  - *How an iPhone can do it*, on a simulated one (iOS 27.2; branch `claude/stick-ios-swipe-lab`, `tools/sticks/ios/lab`), with two sticks and no game: hold Move, and put a second touch within 8 points of the
    bottom of the screen. When it moved 14 points, iOS took the thumb away 60 times out of 60, about 0.4 s after it landed. When it kept still, or was 14 points up, never. iOS's own log calls it the app
    switcher's edge swipe, "began & stealing touches": the heel of a hand on the bar at the bottom. `touch-action: none` doesn't stop it, and a page can't ask iOS to hold that swipe off. (A native app can,
    with `preferredScreenEdgesDeferringSystemGestures`, and the iPhone app does: 27 December, next.) **Likely on Ash's phone, not proven there:** Stick check was only run once it had come good.
  - *Turned down:* walking on for a moment after a dropped thumb ([#1677](https://github.com/Ashley-Pettit/3dModels/pull/1677), closed). Ash: "That doesn't sound useful". Turned down again on 29 December, charger and all, with cars added ([#1895](https://github.com/Ashley-Pettit/3dModels/pull/1895), closed): "Nah I don't want that". Don't bring it back.
- **27 December 2026: "Inverloch has the joystick bug back". A hand resting on the bar at the bottom is enough, and the iPhone app now holds that swipe off** ([#1794](https://github.com/Ashley-Pettit/3dModels/pull/1794)). His Home Screen app dropped a stick eight times in 108 s (`0bb902c`, 8:50 to 8:53 pm), then
  not once in the next 210 s on the same version. All eight were the phone cancelling the touch, four of them within 0.3 s of a thumb landing. With both thumbs down, both went in the same millisecond.
  - *How, on a simulated iPhone* (iOS 27.2, branch `claude/stick-ios-app-hold`): a hand resting 4 points up from the bottom and not moving, then a thumb put on either stick. iOS took the thumb every time, about a quarter of a second after it landed: 15 of 15 in a Home Screen app, 15 of 15 in the iPhone app without
    the hold. Never with no hand there. It also takes both thumbs when they're already down and a hand lands on the bar (21 of 21), and one that's already down when the hand slides (36 of 36, within 8 points of the bottom), but not when that hand only rests (0 of 9, the thumb steering or still). So it comes and
    goes with how he's holding the phone, and nothing in the game starts or stops it. Near the corners the page isn't told about the hand at all, so the stick log can't show it.
  - *The iPhone app asks iOS to hold that swipe off* (`ExploreViewController` in `app-ios/ios/App/App/SceneDelegate.swift`): the same touches, and a hand coming back to the bar eight times in nine seconds, never took a thumb. One swipe up stays in the game and two leave the app. A web page can't ask for it, in
    Safari, in Edge or on the Home Screen, so there it can still happen. The app waits on Apple approving Ash's developer account. **Not proven on his iPhone: if a stick drops in the iPhone app as well, the bar isn't the cause.**
  - *Until then:* keep hands off the bar at the bottom, or play with Guided Access on (Settings, Accessibility), which turns the iPhone's own swipes off. Neither has been tried on his iPhone.
  - *Looked at, and not it:* that evening's changes (#1782 to #1785: the same version both dropped and held); iOS 27 losing touches once a text box has gone (27 holds in Safari, none lost); a swipe back from the side (WebKit needs a page you tapped your way from, and doesn't take touches already down).
  - *Turned down:* a Stick check button in Settings, and a stick log that says more. Ash: "no these have been tried b4. not useful". Don't offer them again. (He'd run Stick check in Edge while the game that dropped was the Home Screen app, so its clean result said nothing.)
- **A crash note isn't always a crash** (27 December 2026). Ash's iPhone sent four for Moorooka between 6 pm and 2:43 am, all `s: "open"`, 4.2 to 4.3 s in, with nothing drawn yet. His next visit was 8 to 17 minutes after each, and three
  times he was playing Inverloch in between. A page the phone closes is opened again within seconds (the ones at 11:08 am the same day, from another iPhone, were). It looks like he'd put the app away while the town was still being built, when the page is too busy to
  note it. Moorooka fixed on High was weighed on a simulated iPhone to be sure: 830 to 905 MB at most, and it never closed. So read `gap` in the note first (seconds from the end to the next visit): under about 20 is a crash, minutes probably isn't.
- **Is it the phone or the game? Stick check says** (26 December 2026, Ash: "Please consider Seperately the case for device issue"): <https://prime3d.au/stick-check/> is Explore's
  two sticks with no game behind them (`tools/sticks/check/page.html`). When a stick is dropping, ask Ash to hold both there for a minute, in the browser or the Home Screen app, whichever is dropping.
  Its four goes, 12 seconds each: just the sticks; with a page to go back to, as Explore has; the sticks 70 px higher and 14 px further in; the page claiming the touch. The result is in the stick log
  with `"p": "check"`, `goes` being `[seconds, drops, flickers, lifts]` for each. Drops there mean the phone or iOS, not Explore, and which go has fewest says what would help. In each drop's line `xy` is
  `[down x, down y, x and y when it went, width, most fingers down in the second before]` and `o` is anything else on the glass, `[x, y, width, ms it had been there]`: a hand on the bar at the bottom.
- **26 December 2026: Escape Artist holds you still on purpose** (Inverloch, `town3d/escape-artist.mjs`): two seconds when you're caught, five at the start, by `F.numbTil`. The sticks' code isn't touched. It was only on for Ash, his testers and
  whoever came by an invite to it until 28 December 2026, when he had it turned on for everyone ("Yes on"). That doesn't confirm the sticks on his iPhone. To put it back, set `ESCAPE_ALL` to false in `app.html`. If a stick "drops" in the middle of a game of it, check the stick log for a cancel first: he may only have been caught.
- **27 December 2026: Escape Artist has bots** (Inverloch, `town3d/escape-bot.mjs`), so he can play it by himself. Only in a game with one in. No listener, timer or fetch, the sticks' and walking code aren't touched, and with a thumb held right through a game nothing on the page comes or goes as a bot
  gets in and out of cars. Chat and Emote don't count bots (`folk` in `townPeers`): Chat would have come and gone each time one ran past 200 m. The one new thing in play is its car's shape, sent to the graphics chip when it gets in, as when another player does. **Not confirmed on his iPhone yet: if a stick drops only in a game with a bot, have it stay on foot first** (`ride: false` in `botsPlay`).
- **27 December 2026, night: Escape Artist has the police** (Inverloch, `C.copReady` to `C.copOff` in `townCar`). Only in a game of it. The sticks' code isn't touched. New in play: being caught changes which of your car's two looks shows (both are
  made at the start, and with a thumb held right through nothing on the page comes or goes: Code 1 and Lights wait for it to lift), and Request air support, a button that's always laid out and only shown or not, its one touch listener passive. Pressing it puts you in a plane, as Get in does. **Not confirmed on his iPhone
  yet: if a stick drops only in Escape Artist, read the stick log, then ask whether it was at a catch or on air support.** At a catch, take out the `C.copSwap` line in `role` (`escape-artist.mjs`) first.
- **28 December 2026: Escape Artist's spins, radio and lights in the sky** (Inverloch, only in a game of it). The sticks' code isn't touched, and with a thumb held right through a catch the stick stayed held. New in play: whoever's caught is held for 3 seconds and spun
  (`spinMe`), so **a car that won't go just after a catch isn't a dropped stick**; on foot the view turns by itself for that long; and the lights over the police are moved each frame (made as the game starts). The radio's two recordings are fetched as the countdown starts and decoded then and as the police
  are let go. **Not confirmed on his iPhone yet: if a stick drops only in Escape Artist, read the stick log, then take out `haloMake` in `place`, then `radio(g, t)` in the frame.**
  Later that night only whoever's caught is held (3 s). New in play: gold round the new escape artist (made as the game starts, moved each frame), their speed doubled for 10 s, and at the final minute the escape artist's put in a helicopter by itself, thumbs down or not, as Request air support does: its
  buttons (Up, Down, Get out) come up then. **Not confirmed on his iPhone yet: if a stick drops right as the final minute starts, that's the first to look at** (`finale` in `escape-artist.mjs`).
  At 3 am: caught in any car, or getting into an ordinary one as the police, it's swapped for your police car under you, with nothing on the page changing. Caught in a van, a motorbike or the like, the buttons do change, so that waits for no thumb on a stick, or for the 3 seconds to be up (`copSwap` in `role`). Caught flying, you're put in the police plane as the 3 seconds end, thumbs down or not, as Request air support does (`copWing`).
- **28 December 2026, 2:15 am: "Joystick bugged"** (in Escape Artist, minutes after its roll, gloat, bumping and boats went live). The stick log has 28 drops between 2:15 and 2:30 am, in Edge (`6f2cfc4`) and then the Home Screen app (`3cad0c9`), all of them the phone cancelling the touch with no stall, scroll or
  resize before it. Several times running it took the thumb again 0.1 to 0.2 s after it came back, as a simulated iPhone does with a hand resting on the bar at the bottom (27 December, above). But he'd had 40 minutes of the game that night with none (`140b378` in Edge, `4a0607b` in the Home Screen app), so what went live between is a suspect as well:
  [#1809](https://github.com/Ashley-Pettit/3dModels/pull/1809), [#1810](https://github.com/Ashley-Pettit/3dModels/pull/1810), [#1811](https://github.com/Ashley-Pettit/3dModels/pull/1811), [#1812](https://github.com/Ashley-Pettit/3dModels/pull/1812), [#1813](https://github.com/Ashley-Pettit/3dModels/pull/1813).
  Looked at so far, in Chrome at phone size: with a thumb held through the start of two games the page stays exactly the screen, nothing scrolls and the stick holds; every touch listener's passive; `real-fingers.js` passes. **It wasn't the game: Stick check,
  with no game in it, did the same on his iPhone at 2:39 am** (Edge, iOS 27.2.1). Six cancels in 4 seconds, 0.72 to 0.85 s apart, both thumbs at the same instant when both were down, and as soon as 0.01 s after landing. That's too soon and too regular to be how a thumb was held, and it doesn't quite fit the hand on the bar either (about 0.25 s after a
  thumb lands, on the simulated one). So don't revert any of the five for this. **It's his charger** (Ash, 2:41 am, asked to try
  it unplugged: "It's the charger"; "absolutely certain joystick issue is related to charger"). A noisy charger upsets a touch screen while you're touching it, and iOS takes the touch before the page hears of it, so no change to the page can stop it.
- **28 December 2026, afternoon: Escape Artist's take-off, and back in it after a crash** (Inverloch, only in a game of it). The sticks' code isn't touched, and there's no new listener, timer or fetch while you play. New in play: at 1:00 left everyone's put in a plane on the ground, thumbs down or not, as the helicopter was before it
  (its buttons come up then); Boost shows in a plane; Unstick can come up after a second and goes by itself; and the game's written to the tab's storage once a second (1 to 2 KB). **Not confirmed on his iPhone yet: if a stick drops right as the final minute starts, look at `C.copRun` in `finale` first, and if it's any time in a game,
  `store` in the frame.**
- **28 December 2026, later that afternoon: joining Escape Artist late, and a pink light over the escape artist** (Inverloch). The sticks' code isn't touched, and there's no touch or pointer listener (one for keys, on a computer). New in play: anyone in town while there's a game on is asked once if they want in, never under a held
  thumb; the light's made with the town and only moved; and names go pink, or small, as it changes hands. If enough people join late the lights over the police are made again, which waits for no thumb. **Not confirmed on his iPhone yet: if a stick drops as someone joins, that's `haloMake(lights(g))` in the frame.**
- **28 December 2026, night: rooms to walk through at 22 and 4/20 Williams Street** (Inverloch, `town3d/inverloch-open-homes.mjs`). The sticks' code isn't touched, and there's no new listener, timer or fetch. New in play: in those two homes and on their porches you go at 1 Albatross Drive's pace and can get as near a wall, by the same
  code (`T.openHouse.holds`), and their rooms come on within 75 m. **Not confirmed on his iPhone yet: if a stick drops only on Williams Street, take out the `installOpenHomes` line in `app.html` first.**
- **26 December 2026: Inverloch opens lighter on an iPhone.** Ash: "Moorooka and Inverloch are crashing on iPhones. We may need to detect the device on load and load the appropriate graphics setting". `window.anPhone` works out which iPhone it is as the page opens,
  4 GB ones stay on Low, and the smaller ones have Inverloch's signs painted smaller. And each picture painted for the town is emptied once it's been sent to the graphics chip, as Moorooka's are. All of it is behind the loading screen: no listener, timer or fetch,
  and nothing's sent, loaded or let go of once you're playing. **Not confirmed on his iPhone yet: if a stick drops in Inverloch and not in Moorooka, take `spent` out of `letGo` (in `townModelPair`) first.**
- **26 December 2026: Moorooka opens light on a phone** ([#1707](https://github.com/Ashley-Pettit/3dModels/pull/1707)), because Safari was closing it as it opened. No listener, touch or page layout changed, and less goes on while you play: the
  signs' pictures used to go to the graphics chip one a frame as you walked, and now they're all there before you start. That does bring back part of #1194 (signs let go of once they're sent, and packed normals), but all behind the loading screen. The one new thing
  in play is `turnUp`: the shadows come on by themselves a few seconds in, only with nothing touching the screen, by the same switch Auto has used since 24 December. **Not confirmed on his iPhone yet: if a stick drops in Moorooka and not in Inverloch, take
  `turnUp` out first.**
- **26 December 2026: the carnival's rides turn** (Inverloch, `T.carnival`, `town3d/inverloch-carnival-rides.mjs`). No listener, timer, fetch, picture or page change: about 0.1 ms, 30 times a second at most, only within 170 m of the reserve (the wheel 620 m), and all of it's sent behind
  the loading screen. **Not confirmed on his iPhone yet: if a stick drops by the reserve and not elsewhere in Inverloch, see if the carnival's up** (it's off since 27 December, below, unless its button's been pressed). If it is, have him pack it away and try again before taking any code out.
- **29 December 2026: the old news page is gone and the town's picture is the first thing you see** ([#1988](https://github.com/Ashley-Pettit/3dModels/pull/1988), all three towns). `#home` and `#dock` are deleted, not hidden, so there's less that
  could make the page taller than the screen; the first picture is in each page's own style. No listener, timer or fetch is new. **Not confirmed on his iPhone yet.**
- **27 December 2026: the carnival's off until its button's pressed** (Inverloch, `T.carnival`, `T.carnivalBtn`, `T.carnivalDay`), so there's less in town than there was. New in play: a question to Ash's Worker every 30 s within 400 m of the reserve, as Market day has, and the stand's round
  button, which is only ever moved by `transform` (Market day's is the same now: it was shown, hidden and resized as you walked). Pressed, it goes up over three frames, about a quarter of a second in all on a slow machine and never under a thumb. No listener on a stick or the view. **Not confirmed on
  his iPhone yet: if a stick drops on Reilly Street and not elsewhere in Inverloch, take out the `T.carnivalDay = ` line in `app.html` first.**
- **30 December 2026: market day and the carnival are up as Inverloch opens** (`INV_UP` in `app.html`), so the 27 December one above is only so once someone's packed the carnival away. The sticks' code isn't touched, and no listener, timer, fetch or page change is new. The stalls go up behind the loading screen, which waits for the answer about market day (5 s at
  most, as it did for the Glade); the carnival doesn't (next). If the answer's later than that they go up as you play, as they did when Ash had left them on: within 400 m and never under a thumb. **Not confirmed on his iPhone yet: if a stick drops in Inverloch and not in Moorooka, have him pack both away, and if that stops it take `opens: INV_UP` out of `invMarketDay` and `invCarnivalDay`.**
- **30 December 2026: the carnival's made once you're near, and its rides are let go of once you've left** (Inverloch only, `CLOSE` in `town3d/inverloch-carnival-rides.mjs`). Ash: "Carnival only draw/move if close. Delay load on game start", then "Release mem if I move away". The sticks' code isn't touched, and no listener, timer, fetch or page change is new. But it's
  made and sent to the graphics chip **while you play** now, not behind the loading screen, which is the 14 December suspect: about 14,000 triangles and one picture the first time you're within 165 m, over three frames, and the rides alone (no picture) each time you come back. Never under a thumb, or in a race or a game. **Not confirmed on his iPhone yet: if a stick drops
  on Reilly Street or by the reserve, have him pack the carnival away first, then take the `near()` and `settled()` tests out of `installCarnival`.**
- **30 December 2026: the carnival's flags and bunting move, by itself** (Inverloch only: `town3d/inverloch-carnival-cloth.mjs`). The sticks' code isn't touched, and there's no listener, timer, fetch or page change. It's one more shape and one small picture (160 x 80), made and sent in the same step as the rest of what stands still at the carnival. New in play: within 90 m of
  them, 30 times a second at most, they're moved (0.2 ms and 18 KB sent on a phone). **Not confirmed on his iPhone yet: if a stick drops only by the reserve with the carnival up, take the `cloth?.frame(` call out of `installCarnival` first.**
- **27 December 2026: Moorooka's animals and its sounds, each by itself.** The animals ([#1739](https://github.com/Ashley-Pettit/3dModels/pull/1739), `T.herd` and `T.car.zoo`, as Inverloch has had since the 26th) are bent and moved a few times a second near you. The sounds (`T.heard`) are worked out 20 times a
  second, and the game's sound now starts on your first tap on foot there, never under a thumb, by the code Inverloch has used for weeks. No listener, fetch or page change in either. **Not confirmed on his iPhone yet: if a stick drops in Moorooka and not in Inverloch,** have him turn off Town sounds
  (Settings, Graphics and sound) and then the animals (Settings, Explore's parts) before taking any code out.
- **27 December 2026: Moorooka's loading screen goes sooner** ([#1746](https://github.com/Ashley-Pettit/3dModels/pull/1746), Ash: "Yes"): 1.5 to 8 s after the town's ready, not 5 to 15, as Inverloch's has been since 24 December (`QUICK` in
  `townModelOpen`). Same work in the same order, and no listener, timer or fetch, but a phone that needs more than 8 s has the rest come in while you play. **Not confirmed on his iPhone yet: if a stick drops in Moorooka in the first half minute and
  not in Inverloch, read the stick log, then take this out first.**
- **27 December 2026: a blank screen under every town** (Ash: "Make this a blank screen to avoid loading unnecessary stuff"), by itself. The old weather screen's 3D canvas, scenes and forecast card aren't made any more (`bsBuild`,
  `renderWeather`), so a phone has one 3D canvas where it had two. It's all behind the loading screen, less is built and nothing new is loaded or let go of once you're playing, and no listener, timer or fetch changed: the view's touches still land on
  `#bsGl`, now an empty canvas. But it's memory and loading in all three towns, as 14 December's were. Live as [`d71eef1`](https://github.com/Ashley-Pettit/3dModels/commit/d71eef1) ([#1799](https://github.com/Ashley-Pettit/3dModels/pull/1799)).
  Confirmed on his iPhone, 28 December 2026, 1:12 am: "Stick working". The stick log had three games in Inverloch by then with it in (`d71eef1`, `6b798ad`, `253300b`) and no stick let go; none from Moorooka or Logan, so if one drops in all three towns
  after all, look here early.
- **28 December 2026: the town moves whatever the phone asks for, and Inverloch has 30% fewer people** (`setAnimating(true)` in `make`, `townModelPair`; `invFewer`). On an iPhone with Reduce Motion on, Inverloch's people, water, boats and gulls, and Moorooka's people and water, move as they always have on every other phone, and the
  sharpness looks after itself. With it off, the only change is less to walk about. No listener, timer, fetch or page change. If a stick drops on a phone with Reduce Motion on, have him turn that off (Settings, Accessibility, Motion) and try again before taking any code out.
  Since 29 December the flags at The Hub, and the animals and the couple at Norman Road, move there too (`bsGuests`), and on every phone the war memorial's two flags swing as well: two small pieces moved each frame, near them. No listener, timer, fetch or page change.
- **28 December 2026, night: Escape Artist's Restart, its Join button and who's been asked** (Inverloch only). The sticks' code isn't touched. New on the page: Restart on the game's card, and Join Escape Artist at the top while someone else's game is on, which comes, goes and changes only with no thumb down. Two more words between
  phones, a few bytes each. The helicopter's Boost and Dodge are the buttons planes already had. A tap on a player's body now walks you there, where it brought up a card. No listener, timer or fetch is new. **Not confirmed on his iPhone yet: if a stick drops only while someone else has a game on, take out `joinShow` first.**
- **29 December 2026: Escape Artist's power-ups, landmarks and clearer scores** (Inverloch, only in a game of it, `town3d/escape-powers.mjs`). The sticks' code isn't touched. New in play: one more button (its one touch listener passive), always laid out and only shown or not; a box and two lights made as the game starts and only moved; three
  decoys for 5 s, drawn as other players are; and being **held still on purpose** by a magnet (1 or 2 s) and by Autodrive (up to 20 s), by `F.numbTil`, so read the stick log for a cancel first. **Not confirmed on his iPhone yet: if a stick drops only in Escape Artist, take out the `powers.frame(g, t)` call first.**
- **29 December 2026: Escape Artist's winners fly in** (Inverloch, once a game's over, `town3d/escape-winners.mjs`). The sticks are hidden for up to 14 s and you're held still, **on purpose**. It started only with no thumb down (till later that morning, below), and ends (the sticks come back) only once every finger's up. Its listeners are passive and there only while it's on.
  **Not confirmed on his iPhone yet: if a stick drops just after a game ends, take out the `winners.start` line first.**
- **29 December 2026, late morning: Escape Artist's winners come up with thumbs still down, and there's no Code 1 or Lights in a game** (Inverloch). Ash: "Load the winners screen without such a long delay after the game ends" (it waited for both thumbs) and "Remove the lights and code 1 btn whilst in escape artist". The sticks' code isn't
  touched, and no listener, timer or fetch is new (two small recordings are fetched with the radio's, as the countdown starts). The winners are laid over the top: a stick with a thumb on it stays where it is and is hidden once it's let go of (`bswinsheld`), nothing else on the page is put away or back till no finger's down, and it still
  only ends with every finger up. You're held still for it **on purpose**. Unstick comes up less. **Not confirmed on his iPhone yet: if a stick drops just as a game ends, put `!held()` back in the `closing.tried` line of `G.frame` first.**
- **29 December 2026, midday: Escape Artist's awards and game length** (Inverloch, only in a game of it). The sticks' code isn't touched, and there's no listener, timer or fetch. The awards are written into the winners' own layer, which can be up with a thumb still down. (The zone that went in with them came out on 30 December.) **Not confirmed on his iPhone yet.**
- **30 December 2026: Escape Artist's final escape, and no zone** (Inverloch, only in a game of it: `fin` in `story`, `pickExit` in `escape-powers.mjs`, `getaway` in `escape-winners.mjs`). The sticks' code isn't touched, and there's no new listener, timer or fetch. There's less in play than there was: the zone's wall over the whole screen, its orange edge and its recording are gone.
  New: once the time's up the game goes on for up to 90 s, with the landmarks' own green light over somewhere to get to. If they make it, the winners' layer opens with a helicopter flying off and two police cars (drawn as other players are, sent to the graphics chip as it starts), so the sticks are hidden and you're held still 6 s longer, **on purpose**.
  **Not confirmed on his iPhone yet: if a stick drops just as somebody escapes, take `c.away` out of the `winners.start` call first.**
- **29 December 2026: Escape Artist's Look back** (Inverloch, only in a game of it, `town3d/escape-mirror.mjs`). The sticks' code isn't touched, and there's no timer, fetch or page layout change. New in play: one more button, on the right beside Gloat and Dodge, always laid out and only shown or not, its touch listeners all passive, held with
  one thumb while the other's on Move; and while it's held the picture's taken from the other way (`m.setCamera`, once more a frame), so the town behind you is drawn all at once, as it is when you turn round. **Not confirmed on his iPhone yet: if a stick drops only as Look back is pressed or let go, take the `T.tag?.look?.()` call out first.**
  Later that night only the escape artist has it ("police don't need look back"), so the button comes and goes at a catch, thumbs down or not. It's laid out all along and only shown or not, and a finger holding it is let go of. **If a stick drops right at a catch, have a look at `mirror.on(it)` in the frame.**
- **29 December 2026: bots in the race, and no turning back** (Inverloch and Logan the bots, all three the rest). The sticks' code isn't touched, and there's no new listener or timer in play. New in play: the bots, drawn as other players are; Unstick can come up after a second and goes by itself, as in Escape Artist; and one small file's fetched as the race's panel opens.
  **Not confirmed on his iPhone yet: if a stick drops only in a race, have him race with 0 bots first.**
- **28 December 2026, night: where a tap on the ground sends you, by itself** (all three towns, `goSpot` in `app.html`, `trace` in `src/explore/collision.mjs`). It's worked out on the paving, not the bare ground under it, and in Inverloch it stops at a house, a car or a fence. Under a millisecond, once, as the finger lifts. Nothing about when a tap
  counts, how the walk goes, how a thumb ends it, or how far the view turns has changed, and no listener, timer, fetch or page change is new. **Not confirmed on his iPhone yet: if a stick drops only after a tap to walk, take this out first.**
- **29 December 2026: Inverloch on a computer never builds a second town** (`single` and `inModel` in `townModelPair`, `tools/town/inverloch_high_in_place.py`). On a phone nothing's different in play: it already went between Low and Medium in place, at 3 ms of a frame, and still does. The model's file is new, and each tab's crash note is its own. No
  listener, timer or fetch while you play. If a stick drops in Inverloch and not in Moorooka, this isn't the first to look at.
- **29 December 2026: the view doesn't hop, by itself** (all three towns: `bsGlide`, `bsFeet` and `bsSettle` in `app.html`). Only where the view and your own figure are drawn: the half metre you're helped along a fence glides, zoomed out goes by your eyes' smoothed height, and a car's view goes back behind it gently. What moves you, what stops you, and
  the sticks' code are untouched, and no listener, timer, fetch or page change is new. **Not confirmed on his iPhone yet.** It can't let go of a stick, but if walking feels loose or behind your thumb, take out `bsGlide` first.
- **29 December 2026: fences don't stop you, by itself** (Inverloch and Moorooka: `fence`, `fences` and `asFence` in `src/explore/collision.mjs`). It touches what stops you, and nothing else: no listener, timer or page change. Each town fetches its list of fences as it opens, behind the loading screen. **Not confirmed on his iPhone yet.**
  The ones that were missed went the same way on 30 December: 87 more pieces in Inverloch and 15 posts in Moorooka, by the same code. Nothing else about walking changed.
- **29 December 2026: no Look stick on a phone, by itself.** Ash: "On mobile remove the look joystick. Make the whole screen have what is on the right 50% (controls look)". The Look stick isn't shown on foot, driving or flying (Sky view keeps its own, as a drag
  there moves the map), and a finger anywhere on the view looks round: one on the left half used to move you. The Move stick's code, how it keeps a thumb and every listener are untouched, and nothing's fetched, timed or redrawn. A thumb that lands beside the Move stick, not on it, looks round
  now where it used to walk you, so **"it isn't walking" may only be that**: no drop in the stick log. **Not confirmed on his iPhone yet: if a stick drops, take this out first.**
  He played it at 1:42 pm (`1c296c1`, no drop in the stick log) and said: "It's good but something to do with pivot doesn't feel quite right", then "Sometimes I go for joystick and it does pivot instead, account for slight wrong finger placement". His log has 36 lifts and presses in a minute and a half, most 0.2 to 0.4 s
  apart, and one that came back down off the stick looked round. So the Move stick has a clear edge that counts as it, 72 px over the top and 44 to 52 round the rest (`.bs-joy[data-joy="move"]::before`): CSS only, no listener or stick code. If a tap or a drag near the stick walks him when he didn't mean it, make that smaller.
  Then "I think sometimes my pivot isnt being detected aswell": a tap held over 0.35 s, or that slipped over 10 px, did nothing. Now one that hardly moves can take 0.45 s, and a quick one (0.2 s) can slip 16 px (`tapped`, in the view's pointerup), and a tap on the open sky turns you that way. Still never with a thumb on a stick.
  **Neither is confirmed on his iPhone yet.** If the view walks him off when he only meant to look, `tapped` is the one to tighten.
- **29 December 2026, night: swipes that were missed, by itself** (all three towns, phones only: `F.onOver` in `app.html`, and `keep` in the view's `pointermove`). Ash: "Occasionally a pivot swipe on mobile is still ignored". The change before (#1909) put taps right, not swipes, and its clear edge round the Move stick made one worse. Three kinds did nothing, each
  made to happen in Chrome at phone size: with a thumb on Move, a second finger starting on the stick's clear edge, which goes past the middle of a phone held upright; one starting on a button, like Boost or the Handbrake; and a quick one, all inside one slow frame, just after a tap to walk, which the turn to that spot went over the top of.
  - *What holds the stick isn't touched:* it has one more thing it can be asked (`waiting`, is it waiting for a thumb the phone took?). A finger within 48 px of the held thumb, or landing while the stick's waiting, is still the stick's or nobody's, never a look. The new listeners are on the document (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`), passive,
    and only follow the finger: nothing's captured, stopped or changed on the page, and no timer or fetch is new.
  - With Move not held, a finger on that clear edge is still the stick (Ash: "account for slight wrong finger placement"), so **a swipe that starts there walks him**. If he says it walks when he meant to look, make the edge's right side (52 px) smaller.
  - **Not confirmed on his iPhone yet: if a stick drops only while his other thumb's looking round, take out the `F.onOver` listeners first** (the one line that starts `if (BS_PASSIVE) Object.entries(F.onOver)`).
- **30 December 2026: two fingers turn and tilt the view a fifth less, by itself** (all three towns, `TWO_FINGERS` in `app.html`). Ash: "Pivot with two fingers on mobile is a bit sensitive. Dial it down by 20%". Read as both fingers on the view: Sky view's twist and tilt, and on foot or in a car two dragging it together. A finger
  swiping while a thumb's on Move is as it was, and so are one finger and a pinch to zoom. One number: the sticks' code isn't touched, and no listener, timer, fetch or page change is new. **Not confirmed on his iPhone yet.** If he meant the swipe with a thumb on Move, that's `look(` in the view's `pointermove`.
  An hour later: "On mobile I'm not turning fast enough anymore when I drag. Needs to be about 25% more. Seems like regression". It was, whenever a second finger was on the view, even one only resting there: that cut the drag of the other as well (34 degrees for 100 px became 27.5). One finger alone, or with a thumb on
  Move, hadn't changed, and which he was feeling isn't known. So every drag on a phone goes a quarter further than it did that morning (0.0075 radians a pixel in the view's `pointermove`, was 0.006): 43 degrees with one finger, and two are back to what they did before that day. Sky view's two fingers keep their fifth less.
  One number again. **Not confirmed on his iPhone yet.** If he says it's too fast now, 0.006 is what it was, and take `TWO_FINGERS` out of `look`.
- **29 December 2026: the buttons for your right thumb are in the corner, by itself** (all three towns, phones only). Ash: "Now that we've removed the right joystick. Reconsider mobile layout of btns", "Like boost and handbrake etc…". Styles only: the block at the end of `app.html`'s styles, and Escape Artist's own. The sticks' code and styles
  aren't touched, and no listener, timer, fetch or page change is new: the same buttons come and go when they did, in other places. Boost, the Handbrake, and Up and Down when you fly are low in the right corner now, so **the heel of a right hand is nearer the bar at the bottom of the phone**, and a hand on that bar can take a thumb off a stick
  (27 December, above). **Not confirmed on his iPhone yet: if a stick drops only while a thumb's on one of those, raise `--tb` first.**
- **29 December 2026: the stick's new look, by itself** (all three towns). Ash: "can you style the joystick a bit nicer". Paint only, in the lines after `.bs-joy span` in `app.html`: its size, its place, the thumb piece's 58 px, the clear edge that counts as the stick and every line of its code are as they were. The blur of the town behind it is gone,
  which was worked out again every frame, so there's a little less to do under a held thumb. **Not confirmed on his iPhone yet.** It has nothing in it that could let go of a thumb, and it's one block to take out if you want it out of the question.
- **29 December 2026: Chat and Get out are round, by itself** (all three towns, phones only). Ash: "the new mobile btns for inverloch are nice, consider similar for chat and get out". Styles only, in the block at the end of `app.html`'s styles. The sticks' code and styles aren't touched, and no listener, timer, fetch or page change is
  new: the same two buttons come and go when they did. Held upright, Get out is 46 px lower than it was, level with the Handbrake. **Not confirmed on his iPhone yet.**
  On 30 December Get in was made to match. It still comes, goes and changes its words only with no thumb on a stick, by the same code. New: it fades in over 0.16 s, by its own CSS animation.
- **29 December 2026: a note about charging, by itself** (all three towns: `chg` by the sticks' code in `app.html`, `#bsChg`, `.bs-chg`). Asked if the game could stop the charger dropping the sticks (it can't), Ash said: "if it drops twice for a player within 30 seconds show a note. Charging your phone while playing may cause joystick
  issues. Put the message on cooldown for 2 mins once shown. If dismissed cooldown 10 minutes". A drop is the phone taking a thumb for good (both at once is one), never a lift or one given back. It goes by itself after 9 s, and the cooldown's kept on the phone (`an3d-chg`).
  - *What holds the stick isn't touched:* `chg` is only told once a stick has let go, inside a `try`. The note's always laid out, and comes up only with nothing on the glass. It fades by its own CSS animation, so nothing's written under a thumb. Its one touch listener, on its cross, is passive. No timer or fetch.
  - It says "may" because a drop can be something else, like a hand on the bar at the bottom. So a player who sees it isn't always charging. **Not seen on his iPhone yet: if a stick drops only as the note comes up, take out the two `chg(` calls in `end`.**
- **29 December 2026: the drone's camera, buzz and view, by itself** (Inverloch and Moorooka, only while you're flying the drone). The sticks' code isn't touched, and there's no new listener, timer or fetch. New in play: Camera, which is the pigeon's Coo button in its usual place, always there while you fly; a frame that's on the page from the start and only
  fades in; a sound of two notes; and which way a push on Move flies you once you've turned the view (`off[0]`, after `camYaw` in `steer`). **Not confirmed on his iPhone yet: if a stick drops only in the drone, take out `snd.start("drone")` first, then the button.**
- **29 December 2026: the drone's Take photo and softer steering, by itself** (Inverloch and Moorooka, only while you're flying the drone). The sticks' code isn't touched, and there's no new touch or pointer listener, timer or fetch. New in play: the 360's button says Take photo while the camera's on; pressing it copies the town's picture once and packs it as a
  JPEG; and on an iPhone a card with the photo, on the page from the start and only shown or not, comes up once no thumb is on a stick. Turning eases in (`yr` in the drone's part of `steer`), so **a drone that's slower to come round isn't a dropped stick**. **Not confirmed on his iPhone yet: if a stick drops just after a photo, take out the `snapPic()` call first.**
- **29 December 2026: Chat waits for you while you're away, by itself** (all three towns, `townAway`, `awayCard`). The sticks' code isn't touched, and there's no timer. New in play: one small fetch a couple of seconds after the town opens and one as you come back to it from another app (each minute only while it isn't answering); one post
  when you send a chat; and a card that's on the page from the start, filled in and shown only with no finger on the glass, which goes by its own animation. Its one touch listener, on its cross, is passive. **Not confirmed on his iPhone yet: if a stick drops only just after he comes back to the game, take out the `away?.back()` in `join` and in `awayVis` first.**
- **29 December 2026: Chat and Emote are one button** (all three towns, `townTalk`). It changes less under a held thumb than the two did: they came and went as other people did, and this one waits until no thumb is on a stick. One listener, on the emotes, and it's passive. No timer, fetch or page
  layout change while you play. **Not confirmed on his iPhone yet.** Later that day it's there in Sky view as well, the box without the emotes, so going up or down no longer takes it away: nothing else about it changed.
- **29 December 2026: Tap to read signs from Sky view** (Inverloch and Moorooka, `P.skyTap` in `town3d/inverloch-landmarks.mjs`). It's in the tap Sky view already had for businesses, when the finger lifts: no listener, timer or fetch. In play, the one
  yellow sign that already moved about on foot moves in Sky view too. Nothing opens or shuts under a thumb on a stick. **Not confirmed on his iPhone yet: if a stick drops in Sky view and not on foot, take the `fromSky(F)` line out of `P.frame` first.**
- **29 December 2026: artworks from Sky view** (Inverloch and Moorooka, `A.skyTap` in `town3d/artworks.mjs`). It's in the tap Sky view already had, when the finger lifts: no listener, timer, fetch or page change is new, and its card doesn't open or shut under a thumb on a stick. **Not confirmed on his iPhone yet: if a stick
  drops only in Sky view with an artist's card up, take the `if (art(0))` line out of `open` in `app.html` first.**
- **29 December 2026: Be the kangaroo? from Sky view** (Inverloch only, `T.rooAsk` in `app.html`, `C.skyRoo` in `townCar`). It's in the tap Sky view already had for businesses, when the finger lifts. The sticks' code isn't touched, and there's no timer or fetch; its one touch listener is passive. The card's
  on the page from the start, and is only shown or put away with no thumb on a stick. **Not confirmed on his iPhone yet: if a stick drops only in Sky view near the kangaroo, take out the `T.rooAsk?.frame()` call first.**
- **29 December 2026: getting about indoors, by itself** (Inverloch only: `town3d/inverloch-indoors.mjs`). The sticks' code isn't touched, and there's no new touch or pointer listener on the view, timer or fetch while you play. New in play, in the three houses, The Hub and both arcades: the top right corner swaps as you go in and out (a room's name
  and Leave, for Tide, Layers and For sale), only with no finger down; the way round The Hub or an arcade is worked out once, as you first go in, then too; and a tap on a doorway walks you through it. **Not confirmed on his iPhone yet: if a stick drops only in one of those, or just after going in or out, take out `T.indoors?.frame()` first.**
- **30 December 2026: the names out in the town fade while you're indoors** (Inverloch only: `hush` in `town3d/inverloch-indoors.mjs`). The sticks' code isn't touched, and there's no listener, timer or fetch. It's one number (`opacity`) on the box the names are in, written once as you go into a room and once as you come out, **with a thumb down or not**,
  as the Noticeboard button's is: nothing on the page moves. **Not confirmed on his iPhone yet: if a stick drops only as he walks into or out of The Hub, an arcade or one of the houses, take the `hush(` call out of `Q.frame` first.**
  Since 1 January 2027 the same goes for Mitre 10's drive-through, the surf club's garage and the fire station (`ROOFED`): the same one number, once in and once out.
- **29 December 2026: a slower walk indoors, by itself** (Inverloch only, in the three houses, The Hub and both arcades: `F.inPace` in `bsFlyTick`, `PACE` in `town3d/inverloch-indoors.mjs`). How far a push on Move takes you in there is all that's different about it: the sticks' code isn't touched, and no listener, timer, fetch or page change
  is new. So **slow going indoors isn't a dropped stick**. Also new in The Hub and the arcades: how near a wall you can get, and a wider view on a phone held upright, by the houses' own code. **Not confirmed on his iPhone yet: if a stick drops only in there, take out the `bsHall(T)` in `bsBlock` first.**
- **30 December 2026: a swipe turns you a fifth further indoors, by itself** (Inverloch only: `SWIPE` in `town3d/inverloch-indoors.mjs`). One number in the view's own `pointermove`: the sticks' code isn't touched, and no listener, timer, fetch or page change is new. **Not confirmed on his iPhone yet.**
- **29 December 2026: The Hub up close, by itself** (Inverloch only: `town3d/inverloch-hub-close.mjs`, `T.hubClose`). The sticks' code isn't touched, and there's no listener, timer, fetch or page change. It's 9 pieces, made and sent to the graphics chip behind the loading screen, and moved into
  place within 14 m of The Hub and away again past 18. At phone size, walking up and in sent the chip no picture and no shape. But it's about 34,000 more triangles and 8 MB more of pictures on a phone, as Inverloch opens. The iPhones that stay on Low don't load it. **Not confirmed on his iPhone yet: if a stick
  drops only at The Hub, or Inverloch starts closing as it opens, take the `installHubClose` line out of `app.html` first (and `close: !!nearAsset` with it, or the stacked chairs go).**
  Later that night, the library's end of its lobby: about 4,000 more triangles on a phone and a cupboard, a board and a bin that stop you, sent behind the loading screen with the rest. Nothing new in play.
- **29 December 2026: the oval clears for a helicopter, and an ambulance comes on** (Inverloch only: `town3d/inverloch-landing.mjs` and `town3d/inverloch-ambulance.mjs`, called from `inverloch-players.mjs`). No listener, timer, fetch or page change. In play it's a few small shapes, all but the ambulance only drawn while a helicopter's over the oval, and one message once a minute at most.
  The same day, Get out works when you've almost landed and Go to puts your car beside the plane: only as you press them. **Not confirmed on his iPhone yet.**
- **29 December 2026: a guide to talk to in The Hub's visitor centre** (Inverloch only: `town3d/inverloch-visitor-guide.mjs`, and Linda's card, `installTalk` in `inverloch-linda.mjs`). The sticks' code isn't touched, and there's no touch or pointer listener, timer or page layout change. It's ten small pieces and one small picture, sent to the
  graphics chip behind the loading screen and moved each frame within 24 m of her, 0.02 ms on a computer. What she says is a small file fetched the first time you talk to her. Her card opens and shuts only with no thumb on a stick, by the code Linda's has used since the 26th. **Not confirmed on his iPhone yet: if a stick drops only in or by the visitor
  centre, take the `T.guideBody?.frame()` call out first.**
- **29 December 2026: nothing built is drawn past 1 km on foot, by itself** (Inverloch only: `farThings` in `town3d/join-parts.mjs`, `T.far`). Less is drawn. No listener, timer, fetch or page change, and nothing's sent to the graphics chip as a piece comes back: on a phone it all went there behind the loading screen. It's worked out three times a second, in under a
  millisecond. **Not confirmed on his iPhone yet: if a stick drops in Inverloch only on foot, take the `T.far?.(` call out first.**
- **29 December 2026: the drone's Follow asks who** (Inverloch and Moorooka, only after you've pressed Follow). The sticks' code isn't touched, and there's no new listener, timer or fetch: a tap on somebody is read as the finger lifts, in the view's own `pointerup`. In play, up to 12 sets of corners, on the page from the start and only moved and
  faded, and a look round for who's about three times a second while you choose (25 seconds at most). While it's following, Follow is red and says Stop following, and Circle is there over it: it only comes or goes with no thumb on a stick (`cirTick`). **Not confirmed on his iPhone yet: if a stick drops only while the white corners are up, take the `if (sel) return selDraw();` out of `trkLook` first.**
- **29 December 2026: the drone's Follow is smooth** (Inverloch and Moorooka, only while it's following). The sticks' code isn't touched, and there's no new listener, timer, fetch or page change. In play, Inverloch's 134 townspeople are moved every frame instead of every second or third while it follows a person (`folkSmooth`, about 0.1 ms a time on a
  computer), and go back to that as it stops. **Not confirmed on his iPhone yet: if a stick drops only while the drone's following a person, take out the `folkSmooth()` call first.**
- **29 December 2026: Inverloch's old town centre goes once the town's open, by itself** (`bsSpent` in `app.html`): 39 MB less held on a phone. It's done once, behind the loading screen. No listener, timer, fetch or page change, and nothing's sent, loaded or let go of once you're playing. But it's about memory on a phone, as 14 December's were. **Not confirmed on his iPhone
  yet: if a stick drops in Inverloch and not in Moorooka, take the `bsSpent(T)` call out first, then the 1 km limit (above).**
- **29 December 2026: the joined-up pieces' spare copies go, by itself** (Inverloch only: `spare` in `town3d/join-parts.mjs`). It's memory on a phone, as 14 December's were: about 20 MB, and **this one can let go while you're playing**, whenever the browser next clears up after itself: a few lists the page can't reach any more, never a picture, and nothing's
  sent to the graphics chip or drawn again. No listener, timer, fetch or page change. **Not confirmed on his iPhone yet: if a stick drops in Inverloch and not in Moorooka, take the `Gone` registry out of `joinParts` first.**
- **29 December 2026: where Inverloch's trees stand is kept once, by itself** (Inverloch only: `apply_trees_once`, in the model). It's memory on a phone, as 14 December's were: about 5.5 MB. It's all done behind the loading screen, and nothing's loaded or let go of once you're playing: no listener, timer, fetch or page change. **Not confirmed on his iPhone
  yet: if a stick drops in Inverloch and not in Moorooka, and this went in last, take it out first** (put the model back a version).
- **29 December 2026: people, towels, umbrellas and moving flags on the surf beach** (Inverloch only: `town3d/inverloch-beach-day.mjs`, in `T.surfBeach`). The sticks' code isn't touched, and there's no listener, timer, fetch, picture or page change. It's all built behind the loading screen: four pieces, three or four
  draws, 27,000 triangles on a phone, only drawn within 170 m (umbrellas 420 m). New in play: within 70 m of the patrol's two flags their cloth is moved 30 times a second at most (0.05 ms, 5 KB sent), and stands still from further off. **Not confirmed on his iPhone yet: if a stick drops only on the surf beach, take out the `wave(cloth, tops, now / 1000)` line in `frame` first.**
- **30 December 2026: the flags round town move, by itself** (Inverloch only: `town3d/inverloch-flags.mjs`, `T.flying`): the police station's, the RSL's, The Ripple's, the Esplanade Hotel's and the surf club's. The sticks' code isn't touched, and there's no listener, timer, fetch or page change. Two shapes and one small picture (512 x 176), sent behind the loading
  screen. New in play: within 90 m of one, its cloth is moved 30 times a second at most (0.05 ms for four, 9 KB sent), and it stands still from further off. **Not confirmed on his iPhone yet: if a stick drops only near one of those flags, take out the `T.flying?.frame(F.pos)` call first.**
- **29 December 2026: Inverloch's ground pictures packed for the graphics chip, by itself** (Inverloch only: `town3d/ground-pack.mjs`). It's memory on a phone, as 14 December's were, but less of it: 35 MB. No listener, timer under a thumb or page change. The big three are packed on a thread of their own and sent behind the loading
  screen. The town centre's close-up can still arrive as you walk in, as it always has, a quarter of the size and with nothing for the chip to work out. **Not confirmed on his iPhone yet: if a stick drops in Inverloch and not in Moorooka, take the `packing` line out of `townModelOpen` in `app.html` first** (the pictures then load as they did).
- **29 December 2026: another player in Sky view isn't left standing in the town** (all three towns, `upTop` in `townPeers`). The sticks' code isn't touched, and no listener, timer, fetch or page change is new. In play, their figure goes as they go up and is made again as they come down, thumbs down or not, as it already was when they got in or out of a
  car. **Not confirmed on his iPhone yet: if a stick drops only as somebody comes back from Sky view, take the `gone(q.b) ? "none"` out of `P.frame` first.**
- **29 December 2026: Inverloch gets ready behind its loading screen, by itself** (Inverloch only: `townReady` and `townSoon` in `app.html`). The sticks' code isn't touched, and there's no new listener or fetch. The moving cars, the striped cars, the
  hydrants and the noticeboard went in 4 to 7 s after the town, as the loading screen went; now they go in behind it, one at a time. If it goes first, what's left waits for its old time, with 0.6 s between, and never goes in under a thumb (the traffic, the striped cars and the hydrants used to). The graphics chip is
  asked for its programs all at once behind the loading screen, not one by one as things are first drawn. The loading screen's own limits are the same. **Not confirmed on his iPhone yet: if a stick drops in Inverloch and not in Moorooka, or Inverloch closes as it opens, take `T.ready = townReady(T)` out of `townModelOpen` first**
  (everything then goes in on its old clock).
- **29 December 2026: the footy oval's helicopter scene with two helicopters or two players** (Inverloch only: `together` in `town3d/inverloch-landing.mjs`, `heliToo` in `app.html`). The sticks' code isn't touched, and there's no listener, timer, fetch or page change. New in play: with somebody else within 350 m of the oval while there's a
  helicopter over it, one phone sends a word of under 700 characters twice a second. And another player's helicopter is made a second time, out of sight, as they get in it if there's no copy of it here, when their figure in it is made anyway, thumbs down or not. **Not confirmed on his iPhone yet: if a stick drops only with another player in a helicopter, take the `flyToo(` call (it was `heliToo(`) out of `C.peerTook` first.**
- **29 December 2026: an umpire on the footy oval, who yells at you** (Inverloch only: `town3d/inverloch-umpire.mjs`, called from `inverloch-players.mjs`). The sticks' code isn't touched, and there's no listener or timer. Their seven yells (90 KB) are fetched behind the loading screen. New in play: four small shapes, only drawn while
  the players are; and, once you've walked onto the ground, a speech bubble (on the page from the start, only moved, faded and given its words) and a recording of a second or two, decoded as it's played, as Escape Artist's radio is. **Not confirmed on Ash's iPhone yet: if a stick drops only on the oval, take the `T.snd?.line?.("umpire"` call out first, then `talk()`.**
  Since 30 December they're moved in every picture, not every second one: a few sums and four small lists (six pieces) sent to the graphics chip, within 135 m of the reserve on foot. No listener, timer, fetch or page change.
- **29 December 2026: the paramedics wait for the helicopter's blades** (Inverloch only, on the footy oval: `turning` and `S.near` in `town3d/inverloch-landing.mjs`, `unsafe` in `app.html`). The sticks' code isn't touched, and there's no listener, timer, fetch or page change. For about 10 seconds while a paramedic's at your helicopter, Engine start, Up and
  Autodrive don't start it **on purpose**, and it says so. **Not confirmed on his iPhone yet: if a helicopter won't go on the oval, that's the first to look at.**
- **29 December 2026: the helicopter's Engine stop** (Blades off at first; all three towns, only while you're in a helicopter). The sticks' code isn't touched, and there's no timer, fetch or page layout change. New in play: one more button, there from getting in to getting out, its one touch listener passive. With the blades off the stick does
  nothing **on purpose**, till you press Engine start or go up. **Not confirmed on his iPhone yet: if a stick drops only in the helicopter, take out the `bladeBtn` listener first.**
- **29 December 2026: a tap on a place's name in Sky view flies you there** (all three towns: `flyToName` and `skyPlaceView` in `app.html`). It's in the tap Sky view already had for businesses, when the finger lifts, never with a thumb on a stick. The sticks' code isn't touched, and no
  listener, timer, fetch or page change is new. In play it's one glide of 1 to 3 seconds, as going up to Sky view is, and a push on a stick, Up or Down ends it. **Not confirmed on his iPhone yet: if a stick drops only in Sky view just after a tap on a name, take the `flyToName(e)` call out of `gest.pointerup` first.**
- **30 December 2026: nine known issues with other people about** (all three towns; `town3d/README.md`, "Nine known issues, with other people about"). The sticks' code isn't touched, and no listener, timer, fetch or page layout change is new. New in play:
  - *A car somebody else takes out of their traffic* is made here too, out of sight, as they get in (`carToo`, eight at most), as their figure at the wheel is, thumbs down or not. **If a stick drops only as somebody else gets in or out of a car, take the `carToo(` call out of `C.peerTook` first.** In Moorooka and Logan now as well, another one's helicopter is made the same way (`heliToo`).
    Later that day the same goes for somebody else's golden car, plane or helicopter, and an ordinary plane (`goldToo`, `flyToo`, which was `heliToo`): two or three more small shapes, made as they get in one. No listener, timer, fetch or page change. **If a stick drops only then, take the `goldToo(` and `flyToo(` line out of `C.peerTook` first.**
  - *Townspeople within 25 m of you* are moved every frame, not every second or third (`smooth` in `townWalkers`, about 0.1 ms on a computer). **If a stick drops only among townspeople, take the `smooth(now, cam)` call out first.**
  - *On Inverloch's oval*, a paramedic, the stretcher or the ambulance moves you up to 15 cm a frame out of its way if you're standing in it (`T.players.ease`), so **being nudged there isn't a dropped stick**.
  - Get out high up says "Land first", and the oval's "They're clearing the oval for you" shows. Both were held back with Explore's other notes.
  **Not confirmed on his iPhone yet.**
- **30 December 2026: the stairs at Eagles Nest hold you up, by itself** (Inverloch only: `town3d/inverloch-beach-stairs.mjs`). The sticks' code isn't touched, and there's no listener, timer, fetch, picture or page change. How high you stand on them is worked out as it is on the jetty, and their rails
  stop you as its do. It's about 6,000 more triangles, sent behind the loading screen. **Not confirmed on his iPhone yet: if a stick drops only on those stairs, take the `T.deckAt` line out of `build` first.**
- **30 December 2026: Shack Bay's stairs hold you up as well, by itself** (Inverloch only: `town3d/inverloch-shack-bay.mjs`, by the same code). The same again: no listener, timer, fetch, picture or page change, and about 3,800 triangles sent behind the loading screen. The toilets on Surf Parade and the seat at Meeting Place of
  Wise Men went in with it: a few shapes, and nothing in play. **Not confirmed on his iPhone yet: if a stick drops only on those stairs, take `T.deckAt` out of the Eagles Nest stairs' `build`, which both use.**
- **30 December 2026: homes for rent in the estate agents' windows, by itself** (Inverloch only: `town3d/inverloch-agent-windows.mjs`, `T.agents`). The sticks' code isn't touched, and there's no touch or pointer listener or fetch, and one timer of 0.4 s as its card opens or turns to the list of rentals, as a business's has. It's two more draws (under 800 triangles) and one small picture, sent behind the loading screen. In play, a yellow
  "Tap for rentals" sign is moved each frame, as the war memorial's is. A tap on it or the homes is in the tap a business already had, when the finger lifts, and its card doesn't open or shut under a thumb on a stick. **Not confirmed on his iPhone yet: if a stick drops only by an estate agent's, take out the `T.agents?.frame()` call first.**
- **30 December 2026: the multiplayer relay in Australia, on a beta of its own** (Inverloch only, https://prime3d.au/beta/inverloch-au/: `TOWN_AU`, `townRelayAu`, `townGlide.hear` and `real` in `app.html`, `tools/relay-worker`). The live towns' multiplayer isn't touched. The sticks' code isn't either, and there's no touch or
  pointer listener, fetch or page change. On the beta there's one websocket where there were two, and other people are drawn between the places they've really been, never ahead of them.
  Later that morning it says where you are 20 times a second, from 10 driving and 5 on foot. **Not confirmed on his iPhone yet: if a stick drops only on that beta, compare it with the live Inverloch first, then put `TOWN_AU ? 45 : ` back out.**
  That night Escape Artist's bots too (`P.every`, `botsPlay`): one message with all of yours in it 20 times a second, where each had its own 10 times. No listener, timer, fetch or page change. **Not confirmed on his iPhone yet: if a stick drops there only in a game with bots, put `P.every` to 0.**
- **30 December 2026: Inverloch stops working its shaders out again every frame, by itself** (Inverloch only: `tools/town/steady_materials.py`, in the model). The sticks' code isn't touched, and there's no listener, timer, fetch, picture or page change. There's less to do in every frame, and nothing's sent, loaded or let go of once
  you're playing. The see-through pieces have both sides in their own shape, about 20,000 more corners in all (under 1 MB), sent when they always were. **Not confirmed on his iPhone yet: if a stick drops in Inverloch and not in Moorooka, and this went in last, put the model back a version.**
- **30 December 2026: "Tap the car again to drive", and an artist's card beside what you tapped** (all three towns the first, Inverloch and Moorooka the second). The sticks' code isn't touched, and there's no listener, timer, fetch or page layout change. New in play: the line about tapping a car again shows now for 2.6 s, as you tap one (it was
  asked for already, and never got through); and with the phone on its side the artist's card goes to the right, or just right of the Move stick for something on the right. Neither comes up under a thumb on a stick. **Not confirmed on his iPhone yet: if a stick drops only just after a tap on a car, take the two `, true` off those lines first.**
- **30 December 2026: Take photo on a phone, by itself** (all three towns: `#bsPicBtn`, `picShow` in `C.frame`). The sticks' code isn't touched, and there's no timer or fetch while you play. New in play: a camera button, always laid out and only shown or not, with two passive listeners; pressing it copies the town's picture once and packs it as a
  JPEG, thumbs down or not, as the drone's has since the 29th; and the card with the photo, on the page from the start, comes up once no thumb is on a stick. **Not confirmed on his iPhone yet: if a stick drops just after a photo, take out the button's `pointerdown` first (it's then only a tap with nothing else down).**
- **30 December 2026: Escape Artist's buttons laid out again, by itself** (Inverloch, only in a game of it, `.bs-moves` in `town3d/escape-artist.mjs`). Mostly styles. The sticks' code and styles aren't touched, and no listener, timer or fetch is new. In play, a button that's waiting has its seconds and its ring redrawn once a second, where it had its words
  redrawn once a second before. At a catch nothing else on the page moves; Chat, which is somewhere else for the police when they're driving, waits for no thumb (`bstagup` in `role`). The block's low in the right corner on foot, so the heel of a right hand is nearer the bar at the bottom of the phone, as with Boost and the Handbrake (29 December, above). **Not confirmed on his iPhone yet: if a stick drops only as the escape artist on foot, raise `--tb` first.**
- **30 December 2026: how often Inverloch is drawn looks after itself, by itself** (Inverloch only: `townPace` in `app.html`). The Frame-rate target is gone from Settings. The sticks' code isn't touched, and there's no listener, timer, fetch or page change: it's a few sums as each frame's drawn, well under 0.01 ms. A 60 Hz phone that keeps up is drawn
  exactly as it was. One that can't is drawn 30 times a second, so there's less to do under a held thumb. New in play: up to half a second drawn at half rate as Low Power Mode goes on. **Not confirmed on his iPhone yet: if a stick drops in Inverloch and not in Moorooka, and this went in last, put `frameTarget: pace` back to `frameTarget: 60`.**
- **30 December 2026: a switch for who gets the real estate agents' features** (Inverloch only: `invAgentsFor` in `app.html`, Settings, Admin). The sticks' code isn't touched, and there's no listener, timer or page layout change. New in play: one small question to Ash's Worker every two minutes, never under a thumb, and only if the answer's changed do the for sale signs,
  the agents' windows and the For sale button come or go, with no thumb down. **Not confirmed on his iPhone yet: if a stick drops in Inverloch and not in Moorooka, and this went in last, take the `T.agentsFor?.frame()` call out first.**
- **30 December 2026: flying over The Hub, an arcade or an open house no longer opens the view out for a moment, by itself** (Inverloch, `bsAloft` in `app.html`). One check of how high you are, in what set the view's width already. The sticks' code isn't touched, and no listener, timer, fetch or page change is new. **Not confirmed on his iPhone yet.**
- **30 December 2026: the top buttons in three groups, with Take photo in the first on a phone, by itself** (all three towns: `.bs-lead` in `app.html`). Ash: "Polish the top btns on mobile and desktop, noting photo is soon coming to mobile". Styles, and Settings, Join a friend, Take photo and Make it an app now sit in one box. The sticks' code isn't touched, and no
  listener, timer or fetch is new: Take photo's two are the ones it had. The box's width is measured as Go to's is, only as it changes: when a button comes or goes in it, which none does as you walk (Take photo goes as a race or Escape Artist starts, with the rest of the row). `F.onOver`'s list has the box's buttons in it, or a swipe starting on one would have been
  missed again. **Not confirmed on his iPhone yet: if a stick drops only just after a photo, that's Take photo's own entry, above.**
- **30 December 2026: a third less is drawn in Inverloch, by itself** (Inverloch only: `apply_wide`, `apply_far_ground` and `apply_trees_on_foot` in the model, `farThings` and `stillThings` in `town3d/join-parts.mjs`). The sticks' code isn't touched, and no listener, timer, fetch, picture or page change is new. There's less to do in
  every frame. On a phone the pieces are cut, and all sent to the graphics chip, behind the loading screen, and nothing's sent or let go of once you're playing. But they're more and smaller, perhaps 10 MB more on an iPhone, and it's about memory on a phone, as 14 December's were. Buildings go to 1.3 km on foot now, where 29 December's (above) was 1.
  **Not confirmed on his iPhone yet: if a stick drops in Inverloch and not in Moorooka, and this went in last, take the `T.still?.(` call out first, then put the model back a version.**
- **30 December 2026: tap a house to donate and have it done** (Inverloch only, `T.upgrades`, `town3d/house-upgrades.mjs`), for admins only until Ash turns it on (Settings, Admin, House upgrades). The sticks' code isn't touched, and there's no touch or pointer listener or timer. It's in the tap that opens a claimed house's card, when the finger lifts, by the same card, never with a
  thumb on a stick. New in play: its switch is asked for every two minutes, as the estate agents' is, and its small file's fetched if Ash turns it on while you're here. With it on, a tap on a house within 10 m opens its card where it used to walk you up to it, so **"it isn't walking" may only be that**. **Not confirmed on his iPhone yet: if a stick drops only just
  after a tap on a house, switch it off there first.**
- **30 December 2026: bots an admin adds, who walk and drive about, by itself** (Inverloch only: `town3d/inverloch-town-bots.mjs`, `T.bots`). With none added there's nothing in play but one small question to Ash's Worker every two minutes, never under a thumb. The sticks' code isn't touched, and there's no listener or timer. With some: up to 12, each made
  once, within about 400 m of you when it walks and 650 m when it drives, one a frame and never under a thumb (five small pieces, or one more of the traffic's cars); its label's on the page from when it's added, and is only shown, hidden and moved, as a visitor's is. A new one, or one that's gone, waits for the thumbs to lift. **Not confirmed on his
  iPhone yet: if a stick drops in Inverloch and not in Moorooka, have him remove the bots in Settings, Admin first; if that stops it, take the `T.bots?.frame()` call out.**
- **30 December 2026: off the open sides of the skate park's ramps, by itself** (Inverloch only: `T.skatePark.frame`, `EDGES` in `town3d/inverloch-skate-park.mjs`). It touches what stops you, and only at the skate park: eight thin walls are there or not by whether you're up on a ramp, a few sums a frame. The sticks' code isn't touched, and no listener, timer, fetch or
  page change is new. The bush by Ayr Creek, the long benches and the big sign boards stopped stopping you with it, by the fences' own code. **Not confirmed on his iPhone yet: if a stick drops only at the skate park, take the `T.skatePark.frame` call out first.**
- **30 December 2026: Share, on a photo** (all three towns: `town3d/photo-post.mjs`, `picSend` and `picShare` in `app.html`). The sticks' code isn't touched, and there's no touch or pointer listener. New in play: a small file fetched as the town opens, one small question to Ash's Worker as you join, and only if somebody's sent you a photo, the photo (about 300 KB), which opens
  over the town with nothing on the glass. The card after a photo has one more button, and an Android phone has the card too now, for 9 seconds. **Not confirmed on his iPhone yet: if a stick drops only just after opening a town with a photo waiting, take the `mail?.frame()` call out first.**
- **30 December 2026, night: somebody else on foot is drawn between the places they've really been, and no note for Chat** (all three towns: `townGlide.hear` and `real` in `app.html`, for `FIG`). The sticks' code isn't touched, and no listener, timer, fetch or page layout change is new. In play, what somebody out of view says is under their
  name at the edge of the screen for 30 s, where a note came up. They're a third of a second behind on foot, so **somebody else being a step late isn't lag**. **Not confirmed on his iPhone yet: if a stick drops only with somebody else on foot about, take `|| FIG.test(s.k)` and `|| fig` out first.**
- **30 December 2026: you sit properly in a car, and a little more on each car** (all three towns: `townAtWheel`, `townCarMore` in `app.html`; `apply_more` for Inverloch's model). The sticks' code isn't touched, and no listener, timer, fetch or page change is new. In play, you at the wheel are one small piece, made as you get in (it was five, made the first time),
  and made again when you get into another shape of car. **Not confirmed on his iPhone yet: if a stick drops only just after getting into a car, take the `if (!sat)` line out of `townMe` first.**
- **30 December 2026, night: See photos in Settings, and a bin on each photo in the list** (all three towns: `C.album` and `seePics` in `app.html`, `town3d/photo-album.mjs`). The sticks' code isn't touched, and no listener, timer, fetch or page change is new while you play: it's one more row in Settings, on a phone as well, and the album's file is
  still fetched only as it's opened. **Not confirmed on his iPhone yet: a stick that drops with neither Settings nor the photos opened isn't this.**
- **30 December 2026, night: Games off takes out the whole T-rex fight** (all three towns: `rodOff` and `rodOn` in `townCar`, `seenAs` in `townPeers`). The sticks' code isn't touched, and no listener, timer, fetch or page change is new. With Games on, the only thing different is that a fight's end lets go of six more small pieces. With it off there's less in
  town: the potato hotrod isn't made. In play, one thing: as the switch is pressed the hotrod's made or let go of, and in Inverloch and Moorooka the Prime signs' picture is painted again. **Not confirmed on his iPhone yet: if a stick drops only just after he's pressed that switch, take the `gamesSet` loop out of `T.setGames` first, then `rodOn(q)` out of `C.games`.**
- **31 December 2026: say no to a game and there's a card to turn games off, by itself** (all three towns, `exGamesAsk` in `app.html`). The sticks' code isn't touched, and no listener, timer or fetch is new. In play: one card, on the page from the start and hidden, that comes up as you press a no and goes 12 seconds later, neither under a thumb on a stick
  (it's faded to nothing there, once). **Not confirmed on his iPhone yet: if a stick drops only just after saying no to a game, take the `T.gamesAsk?.frame()` call out first.**
- **30 December 2026, night: walk into The Inlet, and a beer at its bar** (Inverloch only: `T.pub`, `town3d/inverloch-inlet-inside.mjs`). The sticks' code isn't touched, and there's no touch or pointer listener but a click on its two buttons, which don't come, go or change while a thumb's down.
  New in play: its four small files come with the town's; the room is worked out 1.6 ms at a time with a thumb down (4 without) from 95 m off, and goes to the graphics chip between thumbs, or with one down once you're within 23 m, or you'd walk into shut glass. As you order, the view dips
  to the bar, never with a thumb down. **Not confirmed on his iPhone yet: if a stick drops only near The Inlet, say `const pubbing = null` in `app.html` first.** Its dark glass and shut doors come back by themselves.
- **30 December 2026: a guided tour, off until Ash turns it on** (Inverloch only: `invTourFor` in `app.html`, `town3d/inverloch-tour.mjs`). Off, the only thing new in play is one small question to Ash's Worker every two minutes, never under a thumb, as the estate agents' is. The sticks' code isn't touched, and there's no touch listener or timer. On and going, a thumb on the
  Move stick pauses it in the next frame, and nothing on the page is changed till every thumb's lifted: the card's words, its button and the row wait. It works the stick's numbers itself (`F.stick`) on the beach, in the boat and as the kangaroo, only while nobody's thumb is down, and lets go of them at the end of each frame. **Not confirmed on his iPhone
  yet: if a stick drops in Inverloch and not in Moorooka, switch it off there first; if it's off already, take the `T.tourFor?.frame()` call out.**
  Since 31 December Emma and Stuart say a line at each stop (`town3d/inverloch-tour-voice.mjs`), only while the tour's going: a small recording fetched and decoded every stop, played through the town's own sound. No listener, timer or page change. **Not confirmed on his iPhone yet: if a stick drops only on the tour, mute the town's sound and try again first.**
  Later that day there are one to six lines a stop, and some put something up while they're said: the Go to box with a place typed in, an artwork's card, a button ringed in yellow (`SHOW` in `inverloch-tour.mjs`). None goes up or comes down with a thumb on a stick. One passive listener, on the Go to box. **Not confirmed on his iPhone yet: if a stick drops only on the tour, and only in the car or at the clock, take the `show` off those lines
  in `inverloch-tour-stops.mjs` first.**
  On 1 January 2027 it starts by itself on somebody's first visit, as they press Start on the welcome card (`S.first` in `invTourFor`), never with a thumb on a stick. No listener, timer or fetch is new. **If a stick "drops" in the first minutes of a first visit, it may only be the tour.**
- **31 December 2026: Pete, cycling the coast road** (Inverloch only: `town3d/inverloch-pete.mjs`, `T.pete`). The sticks' code isn't touched, and there's no listener, timer, fetch or page layout change. It's 16 small pieces with no picture, sent to the graphics chip behind the loading screen and moved each frame only within 280 m, and a speech
  bubble that moves with a transform, as the umpire's does. **Not confirmed on Ash's iPhone yet: if a stick drops only on the coast road by Eagles Nest, take the `T.pete?.frame()` call out first.**
- **31 December 2026: Rod, taking photos in front of The Hub** (Inverloch only: `town3d/inverloch-rod.mjs`, `T.rodBody`, `T.rod`). The sticks' code isn't touched, and there's no touch or pointer listener, timer or page layout change. It's 18 small pieces and one small picture, sent to the graphics chip behind the loading screen and moved each
  frame within 45 m of him, as Linda is. What he says is a small file fetched the first time you talk to him. His card opens and shuts only with no thumb on a stick, by the code Linda's has used since the 26th. **Not confirmed on his iPhone yet: if a stick drops only near The Hub on A'Beckett Street, take the `T.rodBody?.frame()` call out first.**
- **31 December 2026: turned round at the edge of Inverloch, by itself** (Inverloch only: `bsTurnBack` in `app.html`). On foot and in anything you drive or fly, the view and whatever you're in are turned 180 degrees over half a second to a second, **on purpose, with a thumb on a stick or not**: Move held forward then takes you back the way you came. It's a few sums a frame. The sticks'
  code isn't touched, and there's no listener, timer, fetch or page change but the note that says why. **Not confirmed on his iPhone yet: if a stick drops only at the edge of town, take the two `bsTurnBack(` blocks out first.**
- **31 December 2026: somebody else's car on the water is a boat** (all three towns: `hullAt` in `townPeers`). The sticks' code isn't touched, and there's no listener, timer, fetch or page change. New in play: one small shape, made the first time their car goes in the water, thumbs down or not, as their car itself is when they get in. **Not confirmed on his iPhone yet: if a stick drops only
  as somebody else drives into the water, take the `hullAt(` line out of `P.frame` first.**
- **31 December 2026: dark, with fireworks over the footy oval, that night only** (Inverloch only: `town3d/inverloch-fireworks.mjs`, `T.fireworks`). The sticks' code isn't touched, and there's no listener, timer or page change. It's fetched on New Year's Eve alone (or with `?fireworks=1`), as the town opens: one piece with no picture, 990 sparks
  on a phone, sent behind the loading screen. New in play: a few numbers a frame, and the sun and sky changing over 12 seconds, which starts only with no thumb on a stick. **Not confirmed on his iPhone yet: if a stick drops only while it's dark, take the `T.fireworks?.frame()` out of the `setMinutes` line first.**
- **1 January 2027: a download that stalls as a town opens, by itself** (all three towns: `townStall` in `app.html`). The sticks' code isn't touched, and no listener is new. It's all behind the loading screen: a look twice a second for whether anything's still arriving, which stops as the town comes on, and if nothing is, the page starts again once, as Try again does.
  What's fetched, and in what order, is the same. In play the one new thing is a 20 s limit on the thread that packs a ground picture (`patience` in `town3d/ground-pack.mjs`). **Not confirmed on his iPhone yet: a stick that drops in play isn't this; a town that starts loading twice is.**
- **1 January 2027: Day or Night in Settings, and a stop at night on the tour** (Inverloch, and Moorooka without the tour: `townNight` in `app.html`, `T.night`). The sticks' code isn't touched, and there's no touch or pointer listener or timer. Picked, it's New Year's Eve's dark and fireworks (above): one small file fetched then, and its one piece sent to the graphics chip **while you play**, never under a
  thumb. Not picked, nothing's fetched and nothing runs but a look at whether it has been. **Not confirmed on his iPhone yet: if a stick drops only at night, have him pick Day; if it drops just as it goes dark, take the `T.night?.frame()` call out first.**
  Later that day the sun takes 95 seconds to go down (it was 2 minutes: the first 30 seconds go by in 5 now, moved each frame for those, as the 3 seconds back to day are), moved about ten times a second for that long (a few colours and the light's direction), and till 11:30 am on 2 January (Brisbane) the town opens at night: the file's fetched and its piece sent behind the loading screen then. **If a stick drops, or a town closes as it opens, only in that day, pick Day in Settings, Admin, Day or night first.**
  That afternoon an admin can choose which way each town opens (`townNightFor`). The sticks' code isn't touched, and there's no listener, timer or page change: one small question to Ash's Worker behind the loading screen, never while you play. Opening at night is the same dark and fireworks, sent behind the loading screen.
  **Not confirmed on his iPhone yet: if a town closes as it opens, or a stick drops, only when it opens at night, have it open by day there first.**
- **1 January 2027: tapping people, and the names over their heads, by itself** (all three towns: `F.on.nameTap`, `F.on.talker` and `townTaps` in `app.html`, `P.nameAt` in `town3d/inverloch-linda.mjs`). The sticks' code isn't touched, and no listener, timer, fetch or page layout change is new: it's in the tap the view already had, when the finger
  lifts, never with a thumb on a stick. New in play: "Tap to chat" comes off Linda's, Rod's and the guide's names in a car, a race or a game and goes back after, never under a thumb. **Not confirmed on his iPhone yet: if a stick drops only just after a tap on somebody, take `F.on.nameTap(x, y) ||` out of `onWho` first.**
- **1 January 2027: the tour's buggy takes the footpath to the beach** (Inverloch only, on the tour: `*steer` in `town3d/inverloch-tour.mjs`). The sticks' code isn't touched, and no listener, timer, fetch or page change is new. In play, while the tour's driving the buggy, a few sums a frame for who's walking ahead, and twice a second a look for a car left on its way (under 3 ms,
  as the drive down the main street has). The tour still lets go of the stick's numbers in the frame a thumb comes down. **Not confirmed on his iPhone yet: if a stick drops only in the tour's buggy, take the `C.clearRoad?.(0, along(` call out first.**
- **1 January 2027: on foot, only the place names you can see, by itself** (Inverloch only: `town3d/inverloch-foot-names.mjs`, `anFootNames`). The sticks' code isn't touched, and no listener, timer, fetch in play or page change is new: the same names come, go and move as they always have, by `visibility` and `transform`, thumbs down or not. New in play: one
  look a frame for whether there's a building or a hill between you and one name within 150 m (under 0.01 ms on a computer), and about a tenth as many names up. From Sky view, and in anything you drive or fly, the model doesn't ask. **Not confirmed on his iPhone yet: if a stick drops in Inverloch only on foot, and this went in last, set
  `globalThis.anFootNames` to null in `app.html` first** (the names then show as they did).
- **1 January 2027: Escape Artist's police see where the escape artist's heading** (Inverloch, only in a game of it: `watch` in `town3d/escape-powers.mjs`, `.aim` in `escape-artist.mjs`). The sticks' code isn't touched, and there's no listener, timer or fetch. New in play: a line under the pink arrow, always laid out and only shown or not, and the two green lights the game had already,
  moved for the police as well. One word of under 60 characters between phones every 2 s. **Not confirmed on his iPhone yet: if a stick drops only as the police in Escape Artist, take the `watch(g, p)` call out first.**
- **2 January 2027: the view starts behind the car as you get in, by itself** (all three towns: `off` in `C.enter`). The sticks' code isn't touched, and no listener, timer, fetch or page change is new: two numbers that were the way you'd been looking are 0 and 0, set as Get in is pressed. **Not confirmed on his iPhone yet.** It can't let go of a stick.
- **Buttons that come and go as you walk hold still while a thumb is on a stick** (`F.joys?.some(j => j.held())`), and any
  loading they start waits too: "Get in the car" (7 December), the Inverloch Noticeboard (#1253, 14 December). Check with a
  recording of page changes during a held stick, walking past the thing.

Where this comes from: on 16 November 2026 Ash said "Okay this works. Now do a full report for yourself and never break this again",
after the #168 revert brought the stick back. The bullet points are Claude's reading of what went wrong; if Ash words it
differently, their wording wins.
