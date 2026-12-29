# Hey Moorooka: setup

Hey Moorooka was called Moorooka AI until 6 December 2026, and its address was /moorooka-ai/ until 23 December 2026. The old
address still works: it sends browsers to the new one, and home-screen apps installed from it keep opening. The Worker was
renamed from `moorooka-ai` to `hey-moorooka` the same day. Only this source folder keeps the old name.

**After any change to `knowledge.md` or `worker.src.js`, paste the new `worker.js` into the Worker again** (step 1 below,
then Deploy). The page publishes by itself; the Worker doesn't. Until it's pasted, the chat answers with the old
instructions. Since 6 December 2026 the chat drafts job posts and shows matching jobs (JOBPOST / JOBFIND lines in
`knowledge.md`); an older Worker still works, and the page then guesses from the question instead.

The app lives at https://moorooka.prime3d.au/hey-moorooka/ and is built from this folder by the site's
`build.py` (which runs `moorooka-ai/build.py`). The Local directory is rebuilt every time from the Moorooka 3D model's
shop signs and the weekly OpenStreetMap food list, so it grows as Explore does.

## Try the AI on your own phone today (no server)

1. Open https://moorooka.prime3d.au/hey-moorooka/?admin
2. Paste your Haiku API key into "Test API key" and tap Save settings. It stays on that phone only.

## Turn the AI on for everyone (about 15 minutes)

The API key must never go in the public page, or anyone could copy it. A small free Cloudflare Worker holds it.

1. https://dash.cloudflare.com > Workers & Pages > Create > Worker. Name it `hey-moorooka`, paste in `worker.js`
   (it's built next to the page: https://moorooka.prime3d.au/hey-moorooka/worker.js), then Deploy.
2. Worker > Settings > Variables and Secrets:
   - Secret `ANTHROPIC_API_KEY` = your Haiku key
   - Variable `ALLOWED_ORIGIN` = `https://moorooka.prime3d.au,https://prime3d.au,https://ashley-pettit.github.io`
3. Open the Worker's address (like `https://hey-moorooka.<you>.workers.dev`) in a browser. It should show
   `{"ok":true,"app":"Hey Moorooka",...}`.
4. The Worker lives at https://hey-moorooka.ashley-98e.workers.dev (the default in build.py). To move it, set the
   repository variable
   New repository variable, named `HEY_MOOROOKA_ENDPOINT`, with the Worker's address as its value. It isn't a secret.
   Then Actions > Publish > Run workflow (or wait for the next merge). Every visitor's app uses it from then on.
5. In the Claude Console (https://platform.claude.com) set a monthly spend limit on the key. This is the hard stop on
   cost, whatever else happens.

## The throttle: one visitor can't flood it

The Worker counts questions per visitor (by IP address) and turns away anyone over the limit with a polite message:

- 20 questions in any hour
- 100 questions in any 24 hours ("Ask again tomorrow")

On top of that, all visitors together are capped at about US$10 of AI use per Brisbane day (needs the KV namespace
`moorooka-ai-limits` bound to the Worker as `LOCALS`). After that the AI rests until midnight.

To change any of these, add a Worker variable `LIMIT_PER_HOUR`, `LIMIT_PER_DAY` or `DAILY_CAP_USD` with the new number (Worker > Settings >
Variables and Secrets). No code change or new publish is needed. Each question also allows at most 3 web searches.

The counts are kept in the Worker's memory, so they are best effort: Cloudflare can restart a Worker, which starts the
counts again. That is why step 5's spend limit matters.

## Class Compass uses the same key

Class Compass, Ash's lesson planner (https://ashley-pettit.github.io/lessonideas/), writes its lessons with this Worker's Claude key (Ash, 27 December
2026). So there's one key to look after, and it never leaves this Worker.

- **How:** `ClassCompass` in `worker.src.js` passes a lesson on to Claude. It has no web address: only the `class-compass` Worker can call it, through a
  service binding (its Settings > Bindings: `HEY_MOOROOKA`, service `hey-moorooka`, entrypoint `ClassCompass`).
- **Cost:** Class Compass stops itself at US$0.30 a day. Both apps come out of the key's one monthly limit.
- **If you take `ClassCompass` out, rename this Worker or delete the key,** Class Compass keeps going on Cloudflare's free AI. To check it:
  https://class-compass.ashley-98e.workers.dev/health

## Turn Meet locals on (about 5 minutes, after the steps above)

Meet locals is the noticeboard of neighbours keen to meet other locals. Until you do this the page says it isn't
switched on yet, and the rest of the app carries on as normal.

1. https://dash.cloudflare.com > Storage & Databases > KV > Create a namespace. Call it `moorooka-locals`.
2. Your Worker > Settings > Bindings > Add > KV namespace. Variable name `LOCALS`, namespace `moorooka-locals`. Deploy.
3. Optional, so you can take any profile down from your own phone: add a secret `ADMIN_KEY` to the Worker with a long
   random password, then put the same thing into Owner settings > "Meet locals admin key" in the app. Every profile
   then gets a Remove button.

Nothing else to publish: the page already knows how to use it once the Worker has the binding.

### What a profile can and can't carry

No phone number, email address, street address, web address or social handle is accepted, by the page or the Worker:
the whole idea is that people meet at a public place. A profile is a first name, a suburb, one line about what
they're up for, interests and meeting places picked from fixed lists, and that's all. It is for people 18 and over.

Nobody checks a profile before it appears, so the rest of the safety is:

- **Report.** Two reports from two different visitors take a profile off the board straight away. The same person
  reporting twice counts once, so nobody can silence a neighbour on their own. A hidden profile is kept, not deleted,
  so you can look at it: open `https://your-worker/locals?hidden=1&admin=YOUR_ADMIN_KEY`.
- **It expires.** Every profile disappears by itself after 60 days.
- **Flooding.** One visitor can put up 3 profiles and send 10 reports a day, and gets 20 tries at the form (so a few
  typos never lock anyone out).

Nobody signs in. A profile belongs to the phone that put it up, by a secret kept in that browser, and only its hash is
stored. If someone clears their browser they can't take their own profile down: they report it, or you remove it.

## Local jobs (an Airtasker-style board)

People post a job they want done or a service they offer, with an optional budget or rate. It uses the same KV
namespace as Meet locals (`LOCALS`, keys starting `j:`), so there's nothing new to set up: just paste the new
`worker.js` into the Worker and Deploy after each publish that changes it. Until then the page says Local jobs needs its
server updated, and everything else carries on.

- **No contact details on a post.** The server refuses phone numbers, emails, web and street addresses, and
  "message me" (`checkJob`). It's lighter than the Meet locals check, so "Clean my house" and "Fix my phone" are fine.
- **Replies are private.** Replying sends a first name, a message, an optional price and a mobile or email to the
  poster only. When the poster says yes they can send their own contact back. The replier sees it under My jobs.
- **A job goes to one person.** Saying yes to a reply on a wanted job marks it Taken (the poster can reopen it). A
  service can say yes to as many people as it likes.
- **Where it is.** Every post has a suburb, shown on its card. It starts at Moorooka, or the last one this device used (`mai:jobsMe` in browser storage).
- **After a yes.** Either side can share a mobile or email and a street address with the other in My jobs, change them, or stop sharing (`/jobs/share`).
  Only the other person's device can read them, they're never in the public list, and they're deleted with the post.
- **Sharing a post.** Its link is `/j/<id>` on the Worker: a tiny page with the post's own title, price and words for Facebook and message
  previews, which sends people on to the post in the app. A post that has gone sends them to Local jobs. The picture is the app's `share.jpg`.
- **Type it in.** The box on the home page and at the top of Local jobs. It uses AI but isn't a chat (Ash, 23 December 2026).
  Post a job and Offer skills go to `/jobs/draft` and open the post ready to check; Find work goes to `/jobs/find`, which picks
  matching posts from the board. If the server can't help, the page does both itself from the words (`guessPost`, `findMatches`).
  Words that aren't a job get a hint, not a post. "Look something up" (home only) opens a results page.
- **On a phone** the home page shows only Post a job and Find work (Ash, 23 December 2026: "Hide create profile from the front screen in mobile. Also offer
  skills and look something up. Ideally I'd like to see the vet sign on a standard mobile screen without scrolling down"). Offer skills is on Local jobs,
  profiles are on Meet locals, and looking something up is the magnifier and the menu. Keep the whole sign on the first screen: 390 x 664 is an iPhone with Safari's bars.
- **The street always fills the window** (Ash, 24 December 2026: "On my reso i dont want to see this white bar unless i scroll down. Is there a way to do this regardless of
  reso?"). `.hero` is at least as tall as the window and `.hero-gap` takes up what's left, so the sign stands at the bottom of the screen and the page below shows only once you scroll.
- **Short posts are fine.** "Mow lawn" is enough to post (Ash, 24 December 2026: "less is allowed"): 3 letters for the words and the title. The server says so
  with `short: true` in `/jobs`; until the new `worker.js` is in, the page keeps to the old 20 letters. A missing answer gets a plain grey note, not a red one.
- **18 or over** is asked once and kept in the browser (`mai:over18`), for Meet locals too. "Change" clears it.
- **Tidy it up for me.** One Haiku call turns a rough description into a title, details and a category. It counts as
  one question against the visitor's limits and the daily US$ cap.
- **Safety.** Two reports from two visitors hide a post; posts expire after 30 days; one visitor can put up 5 posts and
  send 15 replies a day; a post takes up to 25 replies. The admin key removes any post. Hey Moorooka never handles money.
- Hidden posts: `https://your-worker/jobs?hidden=1&admin=YOUR_ADMIN_KEY`.

## Premium (not built)

Nothing in the app offers it: the Upgrade button came out on 23 December 2026 (Ash: "Remove upgrade btn"). If it's ever built, the plan was: Haiku stays free
for everyone; a signed-in, paying person gets Opus. When it's built, the Worker must choose the model itself after
checking the sign-in and the payment (never trust a model name sent by the page), and it will need a key that is
allowed to use Opus: today's key is Haiku only.

## Owner settings
Tap the version number at the bottom of the menu 5 times, or add `?admin` to the address.

## Signs players change in Moorooka 3D (the vet's joke)

Since 10 December 2026 anyone in Moorooka 3D can tap the sign outside the vet (Greencross Vets, 111 Beaudesert Road; the sign
itself since 22 December 2026, not the vet) and put up their own joke; everyone else sees it within about 30 seconds. It runs on this same Worker (`/signs`) and its `LOCALS`
KV namespace, so there's nothing new to set up: paste the new `worker.js` into the Worker once (step 1) and it's on. Until then the
sign keeps the joke the model came with, and tapping it says it can't be changed just now.

- It works from prime3d.au and Ash's other addresses too: `SIGN_SITES` in `worker.src.js` lets them use `/signs` only. The chat, Meet
  locals and Local jobs still answer only the addresses in `ALLOWED_ORIGIN`. A new address for Explore goes in `SIGN_SITES`.
  moorooka.prime3d.au and inverloch.prime3d.au went in on 26 December 2026: the vet's own short link, https://moorooka.prime3d.au/moorooka-vet, keeps you on that address, so the sign there never
  showed a player's joke. **Paste the new `worker.js` into the Worker for it to work** (step 1, then Deploy). To check: `curl -sI -H "Origin: https://moorooka.prime3d.au" https://hey-moorooka.ashley-98e.workers.dev/signs`
  should say 200, not 403.
- To check it's on: https://hey-moorooka.ashley-98e.workers.dev/signs should say `{"signs":...}`, not `{"ok":true,...}` (an old Worker).
- No moderation for now (Ash, 10 December 2026). Each visitor can change it at most once a minute, and the last 20 jokes are kept.
- To take a bad one down: in Moorooka 3D as Ash, the sign's card has "Undo the last change", which puts the joke before it back.
  It needs the `ADMIN_KEY` (step 3 of Meet locals) saved in Hey Moorooka's Settings on the same device.
- Or by hand: `POST https://your-worker/signs/undo` with `{"id":"vet","admin":"YOUR_ADMIN_KEY"}`.

## What's coming up

The dated events at the top of Things to do are the `events` list in `data.js` (Ash, 23 December 2026: "Update things to do in moorooka with new events soon").
Each has its dates and the end of that day's web address, and drops off by itself once its finish time has passed in Brisbane; the block hides when none are left.
The Worker is told about them too, so "What's on this weekend?" can use them: after changing the list, paste in the new `worker.js` as well.
The 3D town has them too, on the calendars at the places that are on its map: after changing the list, run `node tools/moorooka/whats_on.mjs --write` (a test fails until you do).
The list runs to the end of March 2027, so it needs a top-up before then. Where to look:

- The council's event search for Moorooka, Annerley, Yeronga, Coopers Plains and Tarragindi:
  <https://www.brisbane.qld.gov.au/events-arts-and-culture/what-s-on-in-brisbane/event-search?search=Moorooka&searchResults=true>
- Rocklea Showgrounds (<https://www.rockleashowgrounds.com/whats-on>), the Clubhouse (<https://www.theclubhousemoorooka.org/our-events>) and Cr Steve Griffiths (<https://stevegriffiths.com.au/events/>).

Only add an event whose date is on the organiser's or the council's own page. Left out on purpose: the showgrounds' "EId Festival" on 23 January and "Moorooka Mosque
Eid al-Fitr Prayer Day" on 26 February 2027, as those dates don't fit Eid al-Fitr (about 10 March 2027).

## The look: Moorooka's signs and notices

Ash, 24 December 2026, of the jobs cards: "This looks plain boring and ai generated"; of the share picture: "reads too AI, polish it up, make it look unique, add the vet sign".
So the look comes from the street. Keep to it, and keep away from white rounded cards, pastel icon squares and grey pills.

- **Local jobs is a green felt noticeboard** (`.nboard`), carried up behind the clock on a phone. Each post is a paper notice (`jobCard`), coloured by type of work, with
  tear-off tabs. One tab is torn off for each reply; a taken job loses the lot and gets a stamp. The box for writing a post is a blank notice with index tabs.
- **The icon is a cow** (Ash, 24 December 2026, of the menu and the M on a sign: "I don't like this styling or icon, try again"). It's the answer to the vet sign's joke, "Where do cows live in
  Brisbane? Moo-rooka": unimpressed, chewing grass, with Moorooka's postcode on its ear tag in the MOOROOKA pylon's orange, on yellow. `icons/cow.svg` is the only drawing of it: `icons/make.cjs`
  draws the home-screen files from it, and `build.py` puts it in the menu, the header and the browser tab (there without the postcode and the grass). Raise the `?v=` on the icons when they change, so
  phones fetch them again. An iPhone keeps the old one until the app is taken off the home screen and added again.
- **The menu is the vet's sign**: cream boards between two steel posts standing in grass, with the pages in sign letters on rails (`letters`), the page you're on lit in the punchline's green, a local shop on
  a board hung underneath, and Moorooka in 3D as a billboard. The cow looks over the top and wakes up a bit when you point at it. Its colours follow the sky (`.side[data-sky=...]`), all flat, like the 3D town.
- **The share picture** is the home page's own street plus a notice: `scene/share.cjs`. Raise its `?v=` in `app.html`; the job links on the Worker follow that address.

## How the pages look

Every page is a place in the suburb, with its own flat ground and cream boards standing on it (Ash, 24 December 2026, of Community: "style this and other unstyled pgs plz"; and of
the job notes: "cards are too big"). The colours are in one place each: `.main[data-page=...]` in the CSS, and `GROUND` in the script for the strip behind a phone's clock.

- **Local jobs**, green felt: paper notes, two across on a phone and four on a computer.
- **Local businesses**, a rendered wall: one shop for each kind of business, under its own awning (`AWNING`). "See all" opens that kind by itself.
- **Community**, Queensland maroon: enamel signs with the phone numbers on them, and the emergency numbers (`SOS`).
- **Things to do**, jacaranda purple: a ticket for the big one, tear-off calendar pages, and a stamp card where each thing ticked off gets the cow.
- **Meet locals**, the icon's yellow: name tags, and the public places people can meet at (`MEET.spots`).
- **Look something up**: the answer on paper, under the same sky as home. **Home**, below the street: the road carries on, with each place's sign in its page's colours.
- **Pop-ups** wear the colour of the page they came from. Corners are square (4 px) everywhere but the name tags, the count badges and the cow.

## The street on the home page

The picture behind the words is Beaudesert Road at Moorooka Square, photographed out of Moorooka 3D, one for each sky (dawn, day, sunset, night: `assets/scene-*.webp`).
The sky is see-through, so the page's own clouds, stars and sun move behind it. The cars and bus (`assets/cars-*.webp`) drive along the real lanes, and the
page writes the joke on the vet's sign (`JOKES` in `app.html`: three lines each, about 17 letters a line). To see each one, pick a sky in the settings, or add
`?sky=dusk` to the address.

To take the pictures again (after the 3D town changes, say): `scene/shoot.cjs`, then `scene/assets.py`; how is at the top of `shoot.cjs`. If the camera or the
sign moves, `scene/paths.py` gives the new numbers for the CSS.

**The weather is the real thing** (Ash, 24 December 2026: "animate the real current weather in morooka"). The page asks Open-Meteo.com what it's doing in Moorooka: free, no key, for
non-commercial use, up to 10,000 asks a day, and the credit on the street has to stay. It asks once what it has is 10 minutes old, and drops it at an hour old. If there's no reply, home has its
plain sky. `wxLook()` turns the reply into words and numbers; the CSS greys the sky, lights the street and wets the road; the clouds drift at the wind's own speed; rain, petals on a windy day (poinciana
over Christmas, jacaranda in spring, gum leaves otherwise) and lightning are drawn on one canvas, which stops when home isn't on the screen. To see each one: "Home page weather" in the settings, or
`?wx=sunny`, `cloudy`, `rain`, `storm`, `windy` or `fog`. It's a forecast model's idea of now, not a rain gauge, so a passing shower can be missed.

**The street's height on a phone** is measured once, when the page opens (`fitHome`, `--win`). Don't tie it to `svh`, `dvh` or `vh`: Facebook's, Edge's and Chrome's browsers on an iPhone make the
window taller as their bars slide away, and the page jumped by that much under your thumb (Ash, 24 December 2026).

**`#main` says which page it's on with `data-on`,** never `data-page`: that's what buttons that go to a page have, and with it on `#main` every tap counted as one (the menu shut as it opened).

**Your posts on another device.** There are no accounts: a post belongs to the browser holding its key. My jobs > Use on another device makes a private link (`#mine=<post>.<key>,...`) that carries
them over; the part after # never reaches a server, and it's taken out of the address as it's read.

**Play and pause** (24 December 2026). The button at the bottom left of the street holds the cars, clouds and weather still, or sets them going, and the choice is kept on that device
(`motion`). Someone whose phone or PC asks for less motion starts with a still picture and a Play button. Before v6.8 they got no clouds, cars or rain at all: that's what Ash's own
Chrome on Windows was showing. The cars' delays (`--d`) are set so a wide window has two in view from the first moment, and one is just coming into view on a phone.

Moorooka in 3D has two pictures of its own, both as you'd see it standing on the footpath (Ash, 24 December 2026: "use a better img, 1st person ground view"), with the
page's own sky behind: the menu's (`assets/town-*.webp`, across from Moorooka Square's corner) and the home page's (`assets/shops-*.webp`, walking up the Beaudesert Road
shops; the one at dusk does for night too). `shoot.cjs` takes them with the rest; `ONLY=menu` takes just these, in a couple of minutes.

Each picture's address ends in a few letters worked out from what's in it (`build.py`), so a retaken one shows straight away instead of an old saved copy.

**Sharing the link.** The tags are at the top of `app.html`, the picture is `assets/share.jpg` (`scene/share.cjs` draws it; raise its `?v=` when it changes). Facebook keeps
its own copy for about a month: after a change, open https://developers.facebook.com/tools/debug/ , put the link in and press Scrape Again. If Facebook's page shows the card
but a Messenger chat shows only the website's name (24 December 2026), it isn't the tags: Messenger made its card before the preview arrived, or won't show one for the address.
