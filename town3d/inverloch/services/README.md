# Inverloch's Pipes

Inverloch's Pipes button borrows Logan's services module (`town3d/logan/services/services.mjs`). That module asks every town for a
`site.json`: Logan's site check (lots, zoning, overlays and development applications). Inverloch has no site check.

`site.json` here is `null` on purpose. The module reads `null` as "no site check", so it offers only the pipes and doesn't ask for a
file that isn't there. Before this, every Pipes or Satellite press in Inverloch asked for a file that didn't exist (a 404). Ash, 12 December
2026: "They also try to load a Logan-only file that doesn't exist."

Don't put an object in it: anything but `null` makes the module offer Logan's Lots and Applications layers in Inverloch.

The buttons' own words (tooltips and screen reader names) for Inverloch are `SVC_WORDS` in `app.html`.
