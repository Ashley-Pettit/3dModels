# Inverloch Prime for Android

The Inverloch town from Explore, wrapped as an Android app with [Capacitor](https://capacitorjs.com/) 8. It's the iPhone app's twin
([app-ios](../app-ios/README.md)): the same `app.html`, the same files bundled inside it, and the same things left out (typed chat, other people's
typed names, the noticeboard's notes, letters, and the rest of that list). `window.EXPLORE_APP` is `"android"` here and `"ios"` there.

Ash asked for it on 30 December 2026. He has no Android phone: his dad, Rod, is the tester.

**Testers get it from <https://prime3d.au/inverloch-3d/android/>.** That page has the steps, and is the app's help page as well.

## What's in here

- `prepare_www.py` makes `www/` by running the iPhone app's and changing two things: the flag above, and `web/phone.js` in the page's head.
- `web/phone.js` gives the page what it can't have inside an app on Android: the share sheet, saving a photo, and the Back button.
- `android/` is the Android Studio project. Ours in it: `MainActivity.java` (full screen, Back, what happens if the phone shuts the town),
  `PhoneFiles.java` (photos and sharing), the icon, the words and the manifest. The rest is Capacitor's.
- `pages/` is the page testers get it from. `build.py` puts it on the site.
- `VERSION` is the version people see. The build number is the GitHub run number, so a newer build always installs over an older one.
- `try.mjs` tries it on an emulator. `to_prime.sh` puts the testers' copy on the site.
- [`android-app.yml`](../.github/workflows/android-app.yml) does all of it on GitHub. Nothing needs Android Studio.

## How it behaves

- **Android 8 or newer.** The page is drawn by Android System WebView, which Google Play keeps up to date like Chrome.
- **Both thumbs stay on the sticks.** A swipe in from either side is Android's Back, and it takes every finger off the page. The app hides the phone's bars
  and claims the whole screen, so the first swipe only brings the bars up and the next is Android's. The iPhone app does the same with its bar.
- **Back** shuts whatever's open in the town (it's Esc to the page). With nothing open it takes two, and the town's still there when you come back.
- **Photos** go in the phone's Pictures, in an Inverloch Prime album. It has no permission but the internet.
- **If the phone runs short of memory** it shuts the page. The app says so and asks before it opens again, or a phone that can't hold the town would open and
  close for ever.
- Always the light look, whatever the phone's set to.

## Send testers a new one

At <https://github.com/Ashley-Pettit/3dModels/actions/workflows/android-app.yml> press Run workflow and leave it on `testers`. It takes about 10 minutes. The app
has the town as it was on `main` then: changes to the website don't reach it until the next one.

`tester.keystore` signs that copy, and it's in the repository on purpose: an update only installs over an app signed with the same key, and this way any run can make
one. It isn't a secret, so nothing on Google Play may use it. That copy is `au.prime3d.inverloch.test`, so it and the one from Google Play can be on a phone together.

## On Google Play

The app's ID there is `au.prime3d.inverloch`. **It can't be changed once the first bundle's uploaded.** Steps only Ash can do:

1. **A developer account** at <https://play.google.com/console/signup>: US$25 once, and Google checks who you are. A personal one also has to be proved on a real Android
   phone (Android 10 or newer) signed in to the Play Console app as the account's owner, so that needs Rod's phone for a few minutes.
   <https://support.google.com/googleplay/android-developer/answer/14316361>
2. **The upload key.** Make it on your own computer and keep a copy somewhere safe. `keytool` comes with Java:
   `keytool -genkeypair -keystore upload.keystore -storetype PKCS12 -alias upload -keyalg RSA -keysize 2048 -validity 10950`
3. **Two GitHub secrets** at <https://github.com/Ashley-Pettit/3dModels/settings/secrets/actions>: `ANDROID_UPLOAD_PASSWORD` is its password, and `ANDROID_UPLOAD_KEYSTORE_B64` is the
   whole file as text (in PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload.keystore")) | Set-Clipboard`).
4. **Run the workflow on `play`** and download the bundle (`.aab`) from the run. Upload it in Play Console under Testing, Internal testing, and add Rod's Google address.
   Internal testing is for up to 100 people and doesn't wait for the next step.
5. **To be public,** a personal account made after 13 November 2023 needs 12 testers opted in to a closed test for 14 days running first. An organisation's account doesn't, but
   needs a D-U-N-S number. <https://support.google.com/googleplay/android-developer/answer/14151465>

From January 2027 Google starts asking for the same proof of who made an app before a phone installs it from a link, a country at a time. When that reaches Australia the
testers' link takes more steps, so move testers to Internal testing before then.
