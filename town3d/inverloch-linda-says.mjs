// What Linda knows (inverloch-linda.mjs has the rest of her chat): questions about the wildlife round Inverloch, each with an answer. Fetched the first time you talk to her.
//
// Ash, 26 December 2026: "she should provide factual information about buneroung wildlife. She should not give contact details other than a website". So:
// - everything here is from the pages in town3d/README.md, "talk to Linda", read on the day in CHECKED and put in our own words. Don't add anything that isn't on a page like those;
// - the only way she gives to get in touch is Bunurong Wildlife Care's website. No phone numbers, emails, street addresses or other people's names, and where a fact came from is only a name, not a link.
export const CHECKED = "26 December 2026", SITE = "https://bunurongwildlifecare.au/", NAME = "bunurongwildlifecare.au";
export const HELLO = "Hi, I'm Linda. What would you like to know about the animals round here?";
const BWC = "Bunurong Wildlife Care", WV = "Wildlife Victoria", GOV = "the Victorian Government", PARKS = "Parks Victoria", BASS = "Bass Coast Shire Council";
// q: what you ask; a: what she says; from: where it's from; site: the page of the website to go to, for the ones that send you there ("" is its front page)
export const TOPICS = [
  { q: "What do I do if I find a hurt animal?", a: ["Look after yourself first, and work out exactly where you are. Whoever comes to help will need to know.", "Then go to our website. Its Emergency page says who to get on to, at any hour."], from: [BWC], site: "emergency/" },
  { q: "What does Bunurong Wildlife Care do?", a: ["We're a wildlife shelter here in Inverloch, run by volunteers. Native animals come to us when they're sick, hurt or have lost their mum, and the local vets help us get them well.", "Then it's back to the wild as soon as they're ready."], from: [BWC] },
  { q: "Which birds nest on the beach?", a: ["Hooded plovers do, from August to March. The nest is only a small dip in the sand with up to three eggs in it, and it's so well hidden that people step on them.", "The eggs take 28 days to hatch, and the chicks can't fly for another 35. Victoria has fewer than 600 of these birds left, so stay well clear and keep your dog on a lead."], from: [GOV, BASS] },
  { q: "How long does a wombat stay with its mum?", a: ["Two years. We look after orphans for about as long, and in the last year we keep away from them as much as we can, so they learn to be wary of people.", "A mum's pouch faces backwards, so it doesn't fill with dirt when she digs. And yes, their poo really is cube shaped."], from: [BWC, WV] },
  { q: "How much does a koala sleep?", a: ["More than 20 hours a day. There isn't much goodness in gum leaves, so koalas save their energy, and they still get through up to a kilo of leaves a day.", "Their closest relative is the wombat, and they can swim."], from: [GOV] },
  { q: "Has an animal ever come back to see you?", a: ["Trilby did. She's an eastern grey kangaroo. A farmer found her as a joey beside her mum, who had died in a fence. She was cold and very unwell, but she pulled through and went back to the bush.", "Months later she turned up at the door of the care room, and had her first joey there."], from: [BWC] },
  { q: "How do you look after a joey?", a: ["Warmth comes first. Joeys are born without fur and can't keep themselves warm, so we use heat pads or a humidicrib.", "The smallest are fed every two hours. Each kind of animal needs its own milk, and that changes as it grows."], from: [BWC] },
  { q: "Do echidnas really lay eggs?", a: ["They do. The mum lays one into her pouch, and it hatches about 10 days later. The baby is called a puggle.", "If you see one blowing bubbles from its nose, that's only how it clears the dirt out. A frightened one digs itself into the ground."], from: [WV, "the NSW Government"] },
  { q: "What do ringtail possums eat?", a: ["Leaves, fruit and flowers, and they go looking for them at night. Leaves are hard to digest, so a ringtail eats its own droppings to get more out of them.", "They live in family groups, and a mum usually raises two at a time."], from: ["the Victorian National Parks Association"] },
  { q: "What's in the rock pools?", a: ["Sea stars, crabs, anemones and little fish, and Neptune's necklace, a seaweed like strings of beads. Nowhere else in eastern Victoria has so many kinds of small sea animals between the tides.", "Go within an hour or so of low tide. Look, but don't touch: blue-ringed octopuses live here, and their bite can kill."], from: [PARKS] },
  { q: "What lives out at Eagles Nest?", a: ["Port Jackson sharks. They rest in groups under the rock ledges, with rock lobsters tucked into the cracks nearby.", "Zebra fish and wrasse dart about in the kelp. More than nine in ten of the plants and animals off Australia's south coast are found nowhere else."], from: [PARKS] },
  { q: "Can you see whales from here?", a: ["You can, in the cooler months. The headlands are the place to watch from.", "Humpbacks and southern right whales have both been seen off this coast, and so have fur seals."], from: [PARKS] },
  { q: "Which birds come from furthest away?", a: ["The ones that breed in the Arctic. Bar-tailed godwits come from the tundra in Alaska and Siberia.", "Red-necked stints breed on the Arctic tundra as well. They're only small, and they still make it all the way to our coast."], from: [BASS] },
  { q: "What can drivers do to help?", a: ["Slow down, and watch the edges of the road. Being hit by a car is one of the main reasons wombats and echidnas are reported to rescuers."], from: [BWC, WV] },
  { q: "What if I find a sick or dead bird?", a: ["Don't touch it, and keep your dog on a lead. H5N1, a bird flu that spreads very easily, has reached Australia.", "If it's safe, take a photo and note the time and the place. Our website says which birds to report, and how."], from: [BWC], site: "h5-avian-influenza/" },
  { q: "How do I get in touch, or help out?", a: ["It's all on our website: how to reach us, how to donate, and the road signs and hand-made toys that help pay for food and vet care."], from: [BWC], site: "" },
];
const list = q => q.length < 2 ? q.join("") : `${q.slice(0, -1).join(", ")} and ${q.at(-1)}`;

const CSS = `
.bs-linda .her { max-width: 94%; box-sizing: border-box; padding: 10px 13px; border-radius: 4px 16px 16px 16px; background: #e9f4ef; color: #14241e; font-size: 0.98rem; line-height: 1.42; } .bs-linda .her p { margin: 0; } .bs-linda .her p + p { margin-top: 8px; }
.bs-linda .you { width: fit-content; max-width: 88%; box-sizing: border-box; margin: 0 0 8px auto; padding: 7px 12px 8px; border-radius: 16px 4px 16px 16px; background: rgba(255, 255, 255, 0.16); font-weight: 700; }
.bs-linda a.site { display: flex; align-items: center; justify-content: center; min-height: 46px; box-sizing: border-box; margin: 10px 0 0; padding: 0 14px; border-radius: 14px; background: #ffd257; color: #101820; font-weight: 800; text-decoration: none; }
.bs-linda .frm { margin: 7px 0 0; color: #c9d3de; font-size: 0.8rem; } .bs-linda h3 { margin: 14px 0 0; font: 700 0.92rem var(--ui, system-ui, sans-serif); color: #c9d3de; }
.bs-linda .ask { display: block; width: 100%; min-height: 46px; box-sizing: border-box; margin: 7px 0 0; padding: 9px 13px; border: 1px solid rgba(255, 255, 255, 0.3); border-radius: 13px; background: rgba(255, 255, 255, 0.07); color: #fff; font: 600 0.96rem/1.25 var(--ui, system-ui, sans-serif); text-align: left; cursor: pointer; } .bs-linda .ask:hover { background: rgba(255, 255, 255, 0.14); } .bs-linda .ask.asked { color: #aebbc6; border-color: rgba(255, 255, 255, 0.16); }
.bs-linda .ask:focus-visible { outline: 3px solid #ffd257; outline-offset: 2px; }`;
let styled = false; const asked = new Set();

// the chat, in the card's body. (What you've asked stays dimmed till the page is opened again)
export function chat(body, { el }) { if (!styled) { styled = true; document.head.append(el("style", "", CSS)); }
  const say = text => { const d = el("div", "her"); d.append(...text.map(t => el("p", "", t))); return d; };
  const questions = now => TOPICS.filter(t => t !== now).map(t => { const b = el("button", "ask" + (asked.has(t) ? " asked" : ""), t.q); b.type = "button"; b.addEventListener("click", e => { e.stopPropagation(); answer(t); }); return b; });
  const answer = t => { asked.add(t); const talk = el("div"); talk.setAttribute("aria-live", "polite"); talk.append(el("p", "you", t.q), say(t.a)); if (t.site != null) { const a = el("a", "site", `Go to ${NAME}`); a.href = SITE + t.site; a.target = "_blank"; a.rel = "noopener"; a.addEventListener("click", () => a.blur()); talk.append(a); } talk.append(el("p", "frm", `From ${list(t.from)}, checked ${CHECKED}.`));
    body.replaceChildren(talk, el("h3", "", "Ask something else"), ...questions(t)); body.scrollTop = 0; };
  body.replaceChildren(say([HELLO]), ...questions()); body.scrollTop = 0; }
