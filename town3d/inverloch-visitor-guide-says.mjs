// What the guide at The Hub's visitor centre says (inverloch-linda.mjs has the rest of the chat; she herself is inverloch-visitor-guide.mjs). Fetched the first time you talk to her.
//
// Ash, 29 December 2026: "a person i can talk to about inverloch, she should offer to take me to their website outside of the game". So the offer comes first, and its button is there whatever you ask.
// - Everything she says is from a page we read: each is in town3d/README.md, "talk to the guide", with where it's from. Change one and change it there, and CHECKED with it.
// - The website is the only way she gives to get in touch, as for Linda: no phone numbers, emails, street addresses or opening hours, which go out of date. They're at the top of the page her button opens.
// - She's not one of their staff, and it says so at the foot of the card. She says "the visitor centre", never "our" or "we".
export const CHECKED = "29 December 2026", SITE = ["visitbasscoast.com.au", "https://www.visitbasscoast.com.au/inverloch-visitor-information-centre"];
export const HELLO = "Hi, welcome to Inverloch! Ask me about the town. Or would you like me to take you to the visitor centre\u2019s website, outside the model?";
// q: what you ask (short, so two fit across a phone); a: what she says
export const TOPICS = [
  { q: "What should I see?", a: "Eagles Nest, a big rock stack on the coast road to Cape Paterson. Then the shell museum at the Bunurong Environment Centre: it has more than 6,000 shells." },
  { q: "Any dinosaurs?", a: "Yes! Australia\u2019s first dinosaur bone, a claw, was found at Eagles Nest in 1903 by William Ferguson. You can see fossils at the Bunurong Environment Centre." },
  { q: "Where can I swim?", a: "At the surf beach while lifesavers are on patrol, between the red and yellow flags. The inlet\u2019s beaches are popular too, but they have strong currents and nobody patrols them, so watch children closely." },
  { q: "Any good walks?", a: "Try Screw Creek: 1.8 km each way through mangroves to a lookout over the inlet. Or Ayr Creek, through bush and wetlands: 3.4 km there and back." },
  { q: "What\u2019s the Amazon?", a: "A wooden sailing ship, blown along the coast and wrecked on the surf beach in December 1863. Everyone got off alive. One of her timbers is here in The Hub, in the hall\u2019s foyer." },
  { q: "What\u2019s on in town?", a: "There\u2019s a farmers\u2019 market at The Glade on the last Sunday of the month. The website has a calendar of what else is coming up." },
  { q: "What does the real visitor centre do?", a: "Its staff and volunteers have maps, tickets for attractions, ideas for places to stay, and souvenirs. You can also borrow a beach wheelchair for free." },
];

const CSS = `
.bs-guide .her { max-width: 96%; box-sizing: border-box; padding: 10px 13px; border-radius: 4px 16px 16px 16px; background: #e8f2f8; color: #13212b; font-size: 0.98rem; line-height: 1.42; } .bs-guide .her p { margin: 0; }
.bs-guide .you { width: fit-content; max-width: 88%; box-sizing: border-box; margin: 0 0 8px auto; padding: 7px 12px 8px; border-radius: 16px 4px 16px 16px; background: rgba(255, 255, 255, 0.16); font-weight: 700; }
.bs-guide a.site { display: grid; justify-items: center; align-content: center; min-height: 50px; box-sizing: border-box; margin: 9px 0 0; padding: 6px 14px; border-radius: 14px; background: #ffd257; color: #101820; font-weight: 800; line-height: 1.25; text-align: center; text-decoration: none; } .bs-guide a.site small { font-size: 0.78rem; font-weight: 600; }
.bs-guide h3 { margin: 12px 0 0; font: 700 0.92rem var(--ui, system-ui, sans-serif); color: #c9d3de; } .bs-guide .asks { display: flex; flex-wrap: wrap; gap: 7px; margin: 7px 0 0; }
.bs-guide .ask { min-height: 44px; box-sizing: border-box; padding: 7px 13px; border: 1px solid rgba(255, 255, 255, 0.3); border-radius: 13px; background: rgba(255, 255, 255, 0.07); color: #fff; font: 600 0.93rem/1.25 var(--ui, system-ui, sans-serif); text-align: left; cursor: pointer; } .bs-guide .ask:hover { background: rgba(255, 255, 255, 0.14); }
.bs-guide .ask:focus-visible, .bs-guide a.site:focus-visible { outline: 3px solid #ffd257; outline-offset: 2px; } .bs-guide .foot { margin: 12px 0 0; font-size: 0.76rem; line-height: 1.35; color: #aebac6; }`;
let styled = false;

// the chat, in the card's body: what she says, the button to the website, and what else you can ask. (said: tells her body what she's saying)
export function chat(body, { el, said }) { if (!styled) { styled = true; document.head.append(el("style", "", CSS)); }
  const show = t => { const talk = el("div"), her = el("div", "her"), a = el("a", "site"), asks = el("div", "asks"), words = t ? t.a : HELLO; talk.setAttribute("aria-live", "polite"); if (t) talk.append(el("p", "you", t.q)); her.append(el("p", "", words)); talk.append(her);
    a.append(el("span", "", "Take me to the website"), el("small", "", `Opens ${SITE[0]}, outside the model`)); a.href = SITE[1]; a.target = "_blank"; a.rel = "noopener"; a.addEventListener("click", () => a.blur());
    asks.append(...TOPICS.filter(q => q !== t).map(q => { const b = el("button", "ask", q.q); b.type = "button"; b.addEventListener("click", e => { e.stopPropagation(); show(q); }); return b; }));
    body.replaceChildren(talk, a, el("h3", "", t ? "Ask something else" : "Ask the guide"), asks, el("p", "foot", `Made up for the model, not one of the centre\u2019s staff. Facts checked ${CHECKED}.`)); body.scrollTop = 0; said?.(words); };
  show(null); }
