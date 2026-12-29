# Inverloch Prime for iPhone

The Inverloch town from Explore, wrapped as an iPhone app with [Capacitor](https://capacitorjs.com/) 8.
The whole town is bundled inside the app, the 3D engine (three.js) as well, so it opens and plays without loading a web page.

It was called Inverloch 3D until 28 December 2026, when Ash chose Prime. The bundle ID, the SKU and the two web addresses below
still say `inverloch3d` or `inverloch-3d`: Apple doesn't let the first two change, and nobody sees them.

## What's different in the app

The app runs the same `app.html` as the website, with `window.EXPLORE_APP = "ios"` set by
`prepare_www.py`. That flag turns off the parts Apple's rule 1.2 (user-generated content) would
reject without filtering, reporting and blocking:

- No free-text chat (preset emotes still work).
- Other players show as "Player ABC", never the name they typed, in races and the T-rex fight too.
- Inverloch's noticeboard can be read, and a note reported, but nothing can be pinned to it.
- No letters: they carry the name you typed and whatever you write to another player. The postie just says hello.
- No "Tell the team" form on the green sign, which sends the same two things. Settings, About has **Help and contact** and the
  privacy page instead (Apple wants both to be easy to find in the app: guidelines 1.5 and 5.1.1).
- No Other towns in Settings, as they aren't in the app.
- No Construction worker role, and other players' unapproved map changes aren't shown.
- The player's own name is never sent, to other players or in usage notes.
- Settings shows `Version <commit> · iPhone app 1.0 (build)`.

The website is unchanged.

## Both thumbs stay on the sticks

iPhones swipe home from the bar at the bottom of the screen. With a hand resting on that bar, pushing a stick sets the swipe off,
and the phone takes every finger off the game: the sticks spring back to the middle. The app asks the phone to hold that swipe
off (`ExploreViewController` in `ios/App/App/SceneDelegate.swift`).

- **To leave the app, swipe up twice.** The first swipe goes to the game.
- A web page can't ask for this, so the website and its Home Screen app don't have it.
- How it was tested is under "Explore's touch sticks" in `../CLAUDE.md` (27 December 2026).

## Folders

- `prepare_www.py` copies the built Inverloch page and only the files it needs into `www/`.
- `ios/` is the Xcode project (Swift Package Manager, iPhone only, iOS 15 and up).
- `pages/` holds the privacy and support pages, published at https://ashley-pettit.github.io/3dModels/inverloch-3d/privacy/ and https://ashley-pettit.github.io/3dModels/inverloch-3d/support/ once merged.
- `VERSION` is the version people see on the App Store. The build number is the GitHub run number.
- `screenshots/shoot.cjs` takes App Store screenshots at 1206 x 2622 and 1320 x 2868. Each run on a pull request that changes `app-ios/`, and each run by hand without the upload ticked, saves them on the `app-store-screenshots` branch: https://github.com/Ashley-Pettit/3dModels/tree/app-store-screenshots
- `../.github/workflows/ios-app.yml` builds it on GitHub's Mac computers.

## Steps only Ash can do (once)

1. **Apple Developer Program:** check the membership is active at https://developer.apple.com/account (the yearly fee is paid there).
2. **Agreements:** in App Store Connect, open https://appstoreconnect.apple.com/business and accept the latest Apple Developer Program License Agreement. The free app needs no paid apps agreement.
3. **Bundle ID:** at https://developer.apple.com/account/resources/identifiers/list press +, pick App IDs, then App, and enter `io.github.ashleypettit.inverloch3d` with the description "Inverloch 3D". No extra capabilities are needed.
4. **App record:** at https://appstoreconnect.apple.com/apps press +, New App. Platform iOS, name "Inverloch Prime", primary language English (Australia), the bundle ID from step 3, any SKU such as `inverloch3d`, full access.
5. **API key:** at https://appstoreconnect.apple.com/access/integrations/api press Generate API Key, name it "GitHub builds", role Admin (needed so the build can make its own signing certificate). Download the `.p8` file (it can only be downloaded once) and note the Key ID and Issuer ID.
6. **Team ID:** copy it from https://developer.apple.com/account under Membership details.
7. **GitHub secrets:** at https://github.com/Ashley-Pettit/3dModels/settings/secrets/actions add four repository secrets:
   - `ASC_KEY_ID`: the Key ID
   - `ASC_ISSUER_ID`: the Issuer ID
   - `ASC_KEY_P8`: the whole text of the `.p8` file (`apple_key.py` puts its lines back if they were lost in the pasting)
   - `APPLE_TEAM_ID`: the Team ID
8. **First build:** at https://github.com/Ashley-Pettit/3dModels/actions/workflows/ios-app.yml press Run workflow (upload ticked). About 15 minutes later the build shows in App Store Connect under TestFlight.
9. **Try it:** add yourself as an internal tester in TestFlight and install it from the TestFlight app.

## Each new version

- Change `app-ios/VERSION` (for example to `1.1`) when the App Store version should change, then run the workflow again. Every run gets a new build number on its own.
