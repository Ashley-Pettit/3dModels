// What Rod says, on A'Beckett Street (inverloch-linda.mjs has the rest of the chat; he himself is inverloch-rod.mjs). Fetched the first time you talk to him.
//
// The hello, being involved and privacy are in Ash's words (31 December 2026), tidied up to be read. The other two he left to be filled in. Everything he says is in town3d/README.md, "talk to Rod": change one and change it there as well.
// - The privacy answer is a promise the family makes, so it says what Ash said and nothing more. Don't add to it, and don't put anything in the town that breaks it.
// - The way to get in touch is an email, to the address the town already uses (TO, in home-claims.mjs). No phone number, and nobody's street.
// - He says "the model" and "the town", never the word for something you play.
import { TO } from "./home-claims.mjs?v=10";
export const HELLO = "Hi! I\u2019ve been making this model with my sons, Ben and Ash. Right now I\u2019m taking photos for the model.";
// q: what you ask (short, so two fit across a phone); a: what he says; mail: the subject of the email its button starts. up: what he says instead while a tap on a house offers to upgrade it (T.upgrades)
export const TOPICS = [
  { q: "How is Inverloch 3D made?", a: "It starts with photos, like the ones I\u2019m taking now. We put them together with public maps and aerial photos to work out where everything goes. Then we build the town one place at a time, and keep fixing it up." },
  { q: "Can I be involved?", a: "Sure, email us! Tell us what you\u2019d like to help with.", mail: "I'd like to be involved in Inverloch 3D" },
  { q: "My house is low res. Can I get it fixed?", a: "Email us your address and a photo of the front, and we\u2019ll see what we can do.", mail: "My house in Inverloch 3D",
    up: "Yes. Walk up to your house and tap it. Donate to the Inverloch Lions, and as a thank you we\u2019ll make it look like the real one." },
  { q: "Aren\u2019t you worried about privacy?", a: ["I always ask permission before we show real people or the inside of buildings based on these photos. We also use public images from websites.", "For privacy, the inside of a house is either made up or shown with consent.", "We follow Victorian photography guidelines. Real security cameras, locks and alarms are never included. Any you see aren\u2019t based on the real ones."] },
];
export const mailto = subject => `mailto:${TO}?subject=${encodeURIComponent(subject)}`, answer = (t, upgrades) => [t.up && upgrades ? t.up : t.a].flat();

const CSS = `
.bs-rod .his { max-width: 96%; box-sizing: border-box; padding: 10px 13px; border-radius: 4px 16px 16px 16px; background: #f4ede1; color: #221c14; font-size: 0.98rem; line-height: 1.42; } .bs-rod .his p { margin: 0; } .bs-rod .his p + p { margin-top: 8px; }
.bs-rod .you { width: fit-content; max-width: 88%; box-sizing: border-box; margin: 0 0 8px auto; padding: 7px 12px 8px; border-radius: 16px 4px 16px 16px; background: rgba(255, 255, 255, 0.16); font-weight: 700; }
.bs-rod a.mail { display: grid; justify-items: center; align-content: center; min-height: 50px; box-sizing: border-box; margin: 9px 0 0; padding: 6px 14px; border-radius: 14px; background: #ffd257; color: #101820; font-weight: 800; line-height: 1.25; text-align: center; text-decoration: none; } .bs-rod a.mail small { font-size: 0.84rem; font-weight: 600; }
.bs-rod h3 { margin: 12px 0 0; font: 700 0.92rem var(--ui, system-ui, sans-serif); color: #c9d3de; } .bs-rod .asks { display: flex; flex-wrap: wrap; gap: 7px; margin: 7px 0 0; }
.bs-rod .ask { min-height: 44px; box-sizing: border-box; padding: 7px 13px; border: 1px solid rgba(255, 255, 255, 0.3); border-radius: 13px; background: rgba(255, 255, 255, 0.07); color: #fff; font: 600 0.93rem/1.25 var(--ui, system-ui, sans-serif); text-align: left; cursor: pointer; } .bs-rod .ask:hover { background: rgba(255, 255, 255, 0.14); }
.bs-rod .ask:focus-visible, .bs-rod a.mail:focus-visible { outline: 3px solid #ffd257; outline-offset: 2px; }`;
let styled = false;

// the chat, in the card's body: what he says, a button to email where that's the answer, and what else you can ask. (said: tells his body what he's saying. town: whether a tap on a house offers to upgrade it)
export function chat(body, { el, said, town }) { if (!styled) { styled = true; document.head.append(el("style", "", CSS)); }
  const show = t => { const talk = el("div"), his = el("div", "his"), asks = el("div", "asks"), up = !!town?.upgrades?.on, words = t ? answer(t, up) : [HELLO], out = [talk]; talk.setAttribute("aria-live", "polite"); if (t) talk.append(el("p", "you", t.q)); his.append(...words.map(w => el("p", "", w))); talk.append(his);
    if (t?.mail && !(t.up && up)) { const a = el("a", "mail"); a.append(el("span", "", "Email us"), el("small", "", TO)); a.href = mailto(t.mail); a.addEventListener("click", () => a.blur()); out.push(a); }
    asks.append(...TOPICS.filter(q => q !== t).map(q => { const b = el("button", "ask", q.q); b.type = "button"; b.addEventListener("click", e => { e.stopPropagation(); show(q); }); return b; }));
    body.replaceChildren(...out, el("h3", "", t ? "Ask something else" : "Ask Rod"), asks); body.scrollTop = 0; said?.(words.join(" ")); };
  show(null); }
