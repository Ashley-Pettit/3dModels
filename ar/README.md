# See the pipes (Moorooka and Logan AR)

The pipes of Moorooka 3D and Logan 3D through the phone's camera. Ash asked for it on 2 December 2026: "For moorooka 3d I want to
add an ar feature where I can use my camera to see where pipes are in the real world", then "Add this to Logan".

- **Where it lives:** <https://ashley-pettit.github.io/3dModels/moorooka/ar/> and <https://ashley-pettit.github.io/3dModels/logan/ar/>.
  One file, `index.html`: `build.py` copies it to both and fills in the town (`__TOWN__`: its name, its model's map settings from
  `town.json` or `map.json`, its magnetic declination and where the preview starts), the commit and the page's address.
  `share-moorooka.png` and `share-logan.png` are the link preview pictures (`node tools/ar/share-image.cjs Logan` makes one again).
- **How you get there:** inside the 3D model (Ash, 2 December 2026: "i want this inside the 3d models, not a seperate app, under whats
  here"): Explore Moorooka's What's here menu (second item) and Explore Logan's Services menu (first item), "See the pipes through your
  camera". It opens over the model in a full-screen frame (`townServices`' `ar` in `app.html`), at where you are in the 3D model
  (`#x=…&z=…&h=…`, model metres and compass heading; `p=` sets the tilt). While it's open Explore's frame rests and the model is hidden,
  looking at the sky (it has no pause of its own); its 3D button (or Escape) closes it and the view comes back. The page also works
  on its own at its address.
- **The data, Moorooka:** What's here's own files in `town3d/moorooka/council/` (its README says where each comes from), all read at
  the start. Stormwater and the high voltage lines for everyone; Urban Utilities' water and sewer for Ash only (player name Ash),
  the same rule as the menu.
- **The data, Logan:** the Services layers in `town3d/logan/services/` (its README): water, sewer and stormwater read a 1024 m tile
  at a time round where you are, plus the transmission lines, pipeline licences and facilities. Ash's only, as the Services button
  is: anyone else gets "Not open yet". Levels are only given where they're within reach of the ground, as Services does.
- **How it places things:** GPS (a small Kalman filter, allowing for walking), the phone's motion sensors and compass (true
  north: the magnetic declination, 11.1° east in Moorooka and 11.2° in Logan, is added) and the 3D model's terrain (`height.png`, decoded in the page),
  with the phone 1.4 m off the ground. On an iPhone the gyro's alpha is pinned to `webkitCompassHeading` (the camera's heading);
  on Android `deviceorientationabsolute` is used.
- **No start page** (Ash, 3 December 2026: "I think the first page is unnecessary when opening ar"): it goes straight into the camera.
  An iPhone only asks for motion inside a tap, so Explore asks in the menu tap that opens it (`ar()` in `app.html`'s `townServices`)
  and the page, being the same site, then has it. Opened from a link, where no tap came first, the camera still starts and one button,
  Tap to start, asks. The warning is on the card at the bottom the whole time. `#preview` in the address opens the preview instead.
  The page only shows its old first sheet to say a town's pipes aren't open yet.
- **Only with good GPS** (Ash, 3 December 2026: "If the gps is more than 5m off don't show the ar and just show stand in the open to
  get better gps reception"): while the phone says its fix is worse than ±5 m, no pipes are drawn and the middle of the camera says
  "Stand in the open to get better GPS reception", with how far out it is. They come back once it has been within 5 m for a second
  (so they don't flicker at the edge), and straight away once calibrated, as the lids place you then, not the GPS.
- **Calibrate** (was Line it up; Ash, 2 December 2026: "Can we get the ar more accurate?", then "mention that if they feel its off to first calibrate
  their phone with 2-3 known points of reference", then "relabel line it up to calibrate"): stay put, aim the + at a lid, grate or hydrant you can see and tap **Mark**; do 2
  or 3 of them, 3 m or more apart. If more than one lid on record could be the one marked, it rings them in yellow and you tap the
  drawn one (or pick it from a list): guessing from where it was seen picked the wrong one too often, as lids come in look-alike pairs
  a few metres apart. The first lid moves you so it sits where you marked it, and already counts as calibrated (Ash, 3 December 2026: "even one point
  should be able to slightly improve the gps with at least one more being ideal"): the sheet says so and offers a second; two or more give a least-squares fit (turn, shift and
  stretch about where you stand) that also sets which way you face and how high you hold the phone (`cal.eye`), and with three it
  says how well they agree. Then you're **held** there: the GPS no longer moves you (it wanders a few metres even standing still),
  steps the phone feels (`devicemotion`) move you 0.7 m at a time the way you face, the compass is ignored (the gyro holds the
  heading the lids gave), and if the GPS stays more than about 20 m away for 10 seconds it lets go and asks you to calibrate again.
  The sheet (polished after Ash, 3 December 2026: "I don't like the calibrate function ... not intuative for user", then "Just ui polish so
  its easier to use") takes one step at a time: a heading for what to do next ("Point the + at a lid", "Now a second lid", "Calibrated ✓"),
  one short line, dots for lids done (two, and a hollow third for extra), and one main button. While it's open the + is bigger and yellow,
  sits in the middle of the camera you can see above the sheet, says "Put this on a real lid", and flashes green when a lid is marked. When
  several drawn lids could be the one, each gets a number on the camera and the same number in a two-column list ("Which lid is it?").
  The tip after 8 seconds has a Calibrate button of its own.
  The older ways are under "Other ways": stand on a lid and tap it, or turn and move the lines with buttons or by dragging. Kept for
  the session (`sessionStorage` `ar-cal`). A tip after 8 seconds, the start sheet and About all say: if it looks off, calibrate first.
  In testing, from 6 m and 10° out, two lids aimed at to within about 0.4 m brought it to 0.7 m and 1° on average; three, 0.4 m and 0.5°.
- **The compass**: smoothed hard (it nudges the gyro's heading rather than driving it), so jitter near cars and metal doesn't wobble
  the lines. The camera's view is taken as 68° across the long side (a 26 mm main camera); 64° was too narrow.
- **Preview:** with no camera, no motion sensors, location turned off or a fix more than 250 m outside the model, it shows the
  same drawing over a plain ground grid that you drag round (arrow keys or WASD walk on a computer).
- **Precise Location off** (iPhone): a fix worse than 150 m says how to turn it on for Safari.
- **Safety:** a guide only. The start sheet, the card and About all say never to dig from it and point to Before You Dig Australia.
  When the GPS is out by more than 10 m it asks you to stand still in the open (Ash's rule from the market app).

Nothing is sent anywhere and nothing is recorded: the camera picture stays on the phone.

## Checking it

```sh
python3 build.py /tmp/site/3dModels
(cd /tmp/site && python3 -m http.server 8765 --bind 127.0.0.1)
node tools/ar/check.cjs http://localhost:8765/3dModels /tmp/ar-check
```

`tools/ar/inside.cjs <moorooka|logan>` checks it opens over the model from the menu, rests the model and closes back to it (it needs
`BS` exposed, as the stick tests do). `tools/ar/check.cjs` runs both towns' pages at iPhone size with a fake camera, a fixed GPS fix and made-up motion events (Android and iPhone
styles), and checks the heading, the position, Line it up and the fallbacks to the preview. It can't tell how well a real phone's
compass and GPS line up with the street: that needs Ash on his iPhone in Moorooka.
