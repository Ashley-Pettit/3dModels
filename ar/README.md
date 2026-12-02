# See the pipes (Moorooka AR)

Moorooka 3D's pipes through the phone's camera. Ash asked for it on 2 December 2026: "For moorooka 3d I want to add an ar feature
where I can use my camera to see where pipes are in the real world".

- **Where it lives:** <https://ashley-pettit.github.io/3dModels/moorooka/ar/>. `build.py` copies `index.html` there and fills in
  the Moorooka model's map settings (`town3d/moorooka/town.json` `meta`), the commit and the page's address. `share.png` is the
  link preview picture (`node tools/ar/share-image.cjs` makes it again).
- **How you get there:** Explore Moorooka's What's here menu, second item ("See the pipes through your camera"). It passes where
  you are in the 3D model (`#x=…&z=…&h=…`, model metres and compass heading; `p=` sets the tilt) so the preview starts there.
- **The data:** What's here's own files in `town3d/moorooka/council/` (its README says where each comes from). Stormwater and the
  high voltage lines for everyone; Urban Utilities' water and sewer for Ash only (player name Ash), the same rule as the menu.
- **How it places things:** GPS (a small Kalman filter, allowing for walking), the phone's motion sensors and compass (true
  north: Moorooka's magnetic declination, 11.1° east, is added) and the 3D model's terrain (`height.png`, decoded in the page),
  with the phone 1.4 m off the ground. On an iPhone the gyro's alpha is pinned to `webkitCompassHeading` (the camera's heading);
  on Android `deviceorientationabsolute` is used.
- **Line it up:** stand on a lid you can see and pick it (the GPS offset is set so you're on it), then turn and move the lines
  with the buttons or by dragging. Kept for the session (`sessionStorage` `ar-cal`).
- **Preview:** with no camera, no motion sensors, location turned off or a fix more than 250 m outside the model, it shows the
  same drawing over a plain ground grid that you drag round (arrow keys or WASD walk on a computer).
- **Safety:** a guide only. The start sheet, the card and About all say never to dig from it and point to Before You Dig Australia.
  When the GPS is out by more than 10 m it asks you to stand still in the open (Ash's rule from the market app).

Nothing is sent anywhere and nothing is recorded: the camera picture stays on the phone.

## Checking it

```sh
python3 build.py /tmp/site/3dModels
(cd /tmp/site && python3 -m http.server 8765 --bind 127.0.0.1)
node tools/ar/check.cjs http://localhost:8765/3dModels /tmp/ar-check
```

`tools/ar/check.cjs` runs it at iPhone size with a fake camera, a fixed GPS fix and made-up motion events (Android and iPhone
styles), and checks the heading, the position, Line it up and the fallbacks to the preview. It can't tell how well a real phone's
compass and GPS line up with the street: that needs Ash on his iPhone in Moorooka.
