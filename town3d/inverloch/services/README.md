# Inverloch's Pipes

Inverloch's Pipes button borrows Logan's services module (`town3d/logan/services/services.mjs`). That module asks every town for a
`site.json`: Logan's site check (lots, zoning, overlays and development applications). Inverloch has no site check.

`site.json` here is `null` on purpose. The module reads `null` as "no site check", so it offers only the pipes and doesn't ask for a
file that isn't there. Before this, every Pipes or Satellite press in Inverloch asked for a file that didn't exist (a 404). Ash, 12 December
2026: "They also try to load a Logan-only file that doesn't exist."

Don't put an object in it: anything but `null` makes the module offer Logan's Lots and Applications layers in Inverloch.

The buttons' own words (tooltips and screen reader names) for Inverloch are `SVC_WORDS` in `app.html`.

## Phone towers

Ash, 12 December 2026: Inverloch's Layers to have the phone towers, as Moorooka's and Logan's do. The six sites in the model's area
where a mobile network (Telstra, Optus, TPG or nbn) has equipment, from the ACMA's Register of Radiocommunications Licences (the
extract of 12 December 2026): which networks are on each, which of them have 5G there, the highest antenna, and the register's
name for the site. `towers.json`, written by `python3 tools/towers/build.py SPECTRA_RRL_ZIP inverloch`, which also adds the
Phone towers theme to `index.json`. Based on Australian Communications and Media Authority information.

Street and parks layers (as Moorooka's and Logan's) aren't here yet: Bass Coast doesn't publish them as open map layers, and
OpenStreetMap couldn't be read from where this was built.
