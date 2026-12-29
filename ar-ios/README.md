# Pipes Geo Check (iPhone test app)

A small native iPhone app that answers one question before See the pipes (`../ar/`) goes native: **does Apple's street
photo matching (ARKit location anchors) work in Moorooka and Logan?** If it does, a native See the pipes can line the pipes
up far better than GPS and the compass alone.

Ash, 20 December 2026, after asking whether the new iOS widgets would improve See the pipes' location accuracy (they
won't: widgets can't run the camera or AR) and being offered a test app for Apple's coverage check: "Sure".

## What it does

1. **This iPhone:** whether the phone can geotrack at all (A12 chip or newer, with GPS).
2. **Where you are:** plain GPS accuracy, and Apple's coverage check (`ARGeoTrackingConfiguration.checkAvailability`) for
   where you're standing.
3. **Live test:** a real geotracking session with Apple's coaching overlay. It shows the state (Starting up, Matching the
   street, Matched), why it's stuck, the match accuracy (Low, Medium, High), how long it took, and **how far plain GPS was
   out** from the matched position. Drop marker puts a yellow pole where you stand, pinned to its latitude and longitude:
   walk 20 m away and look back to see if it stays on the spot.
4. **Other spots:** tap anywhere on the map, or the Moorooka and Logan Central buttons, to check a spot without going there.
5. **Results:** every check in a list, with Share results to send them on.

The version (commit and build number) is at the bottom. Light mode only.

## Folders

- `project.yml`: the [XcodeGen](https://github.com/yonaskolb/XcodeGen) project. The workflow makes the Xcode project from
  it, so none is kept here.
- `Sources/`: the SwiftUI app (iOS 17 and up, iPhone only).
- `Resources/Assets.xcassets`: the app icon.
- `ExportOptions.plist`: TestFlight upload, internal testers only (it's a test tool, not for the App Store).
- `VERSION`: the version shown in TestFlight. The build number is the GitHub run number.
- `../.github/workflows/pipes-geo-check.yml`: builds it on GitHub's Mac computers.

## Steps only Ash can do (once)

It shares the four Apple secrets with the Inverloch Prime app. If they aren't in
https://github.com/Ashley-Pettit/3dModels/settings/secrets/actions yet, do steps 1, 2, 5, 6 and 7 in
[app-ios/README.md](../app-ios/README.md) first. Then:

1. **Bundle ID:** at https://developer.apple.com/account/resources/identifiers/list press +, pick App IDs, then App, and
   enter `io.github.ashleypettit.pipesgeocheck` with the description "Pipes Geo Check". No extra capabilities.
2. **App record:** at https://appstoreconnect.apple.com/apps press +, New App. Platform iOS, name "Pipes Geo Check" (if
   it's taken, add something like "AU"), primary language English (Australia), the bundle ID from step 1, SKU
   `pipesgeocheck`, full access.
3. **Build:** at https://github.com/Ashley-Pettit/3dModels/actions/workflows/pipes-geo-check.yml press Run workflow
   (upload ticked). About 15 minutes later it shows in App Store Connect under TestFlight.
4. **Install:** in TestFlight, add yourself to an internal testing group, then install Geo Check from the TestFlight app.

## Reading the results

- **Covered and Matched, accuracy High, GPS out by a few metres:** street matching works there. A native See the pipes
  would line up much better than the web version.
- **Covered but never Matched:** Apple has photos, but the camera couldn't match them. Try again in daylight, on a footpath,
  pointing at buildings across the road.
- **Not covered:** Apple has no street photos there. Calibrating on lids and hydrants (as the web version does) or an RTK
  GPS receiver are the ways to better accuracy.
