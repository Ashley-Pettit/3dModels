// What Linda says (inverloch-linda.mjs has the rest of her chat). Fetched the first time you talk to her.
//
// General tips only. Ash, 26 December 2026: "more generic information like call wildlife vic if you find hurt animals", as an answer about one kind of animal could be wrong out of context. So:
// - who to call, and what's right whatever you've found. No facts about an animal, no numbers, and nothing you'd do for some animals and not others. Don't add any (town3d/README.md, "talk to Linda");
// - a website is the only way she gives to get in touch (Ash, the same day: "She should not give contact details other than a website"). No phone numbers, emails or addresses. Wildlife Victoria's number is at
//   the top of the page its button opens.
export const SITES = { wv: ["wildlifevictoria.org.au", "https://wildlifevictoria.org.au/report-a-wildlife-emergency/"], bwc: ["bunurongwildlifecare.au", "https://bunurongwildlifecare.au/"] };
export const HELLO = "Hi, I'm Linda.";
// q: what you ask; a: what she says; site: whose website the button goes to. The first is what she tells you as soon as you talk to her
export const TOPICS = [
  { q: "What if I find a hurt animal?", a: "If you find a sick or hurt wild animal, call Wildlife Victoria. The number's on their website, and they'll tell you what to do.", site: "wv" },
  { q: "Should I pick up a hurt animal?", a: "Call Wildlife Victoria first, and do what they say. Until then, stay back, keep pets away, and don't give it food or water.", site: "wv" },
  { q: "How can I help wildlife?", a: "Slow down on the road, keep your dog on a lead, and put your rubbish in a bin. Watch wild animals from a distance, and don't feed them." },
  { q: "Where can I find out more?", a: "Bunurong Wildlife Care's website is a good place to start.", site: "bwc" },
];

const CSS = `
.bs-linda .her { max-width: 94%; box-sizing: border-box; padding: 10px 13px; border-radius: 4px 16px 16px 16px; background: #e9f4ef; color: #14241e; font-size: 0.98rem; line-height: 1.42; } .bs-linda .her p { margin: 0; }
.bs-linda .you { width: fit-content; max-width: 88%; box-sizing: border-box; margin: 0 0 8px auto; padding: 7px 12px 8px; border-radius: 16px 4px 16px 16px; background: rgba(255, 255, 255, 0.16); font-weight: 700; }
.bs-linda a.site { display: flex; align-items: center; justify-content: center; min-height: 46px; box-sizing: border-box; margin: 8px 0 0; padding: 0 14px; border-radius: 14px; background: #ffd257; color: #101820; font-weight: 800; text-decoration: none; }
.bs-linda h3 { margin: 12px 0 0; font: 700 0.92rem var(--ui, system-ui, sans-serif); color: #c9d3de; }
.bs-linda .ask { display: block; width: 100%; min-height: 46px; box-sizing: border-box; margin: 7px 0 0; padding: 9px 13px; border: 1px solid rgba(255, 255, 255, 0.3); border-radius: 13px; background: rgba(255, 255, 255, 0.07); color: #fff; font: 600 0.96rem/1.25 var(--ui, system-ui, sans-serif); text-align: left; cursor: pointer; } .bs-linda .ask:hover { background: rgba(255, 255, 255, 0.14); }
.bs-linda .ask:focus-visible { outline: 3px solid #ffd257; outline-offset: 2px; }`;
let styled = false;

// the chat, in the card's body: what she says, a button to the website if there's one, and what else you can ask
export function chat(body, { el }) { if (!styled) { styled = true; document.head.append(el("style", "", CSS)); }
  const show = (t, first) => { const talk = el("div"), her = el("div", "her"); talk.setAttribute("aria-live", "polite"); if (!first) talk.append(el("p", "you", t.q)); her.append(el("p", "", first ? `${HELLO} ${t.a}` : t.a)); talk.append(her);
    if (t.site) { const [name, url] = SITES[t.site], a = el("a", "site", `Go to ${name}`); a.href = url; a.target = "_blank"; a.rel = "noopener"; a.addEventListener("click", () => a.blur()); talk.append(a); }
    const more = TOPICS.filter(q => q !== t).map(q => { const b = el("button", "ask", q.q); b.type = "button"; b.addEventListener("click", e => { e.stopPropagation(); show(q); }); return b; }); body.replaceChildren(talk, el("h3", "", first ? "Ask Linda" : "Ask something else"), ...more); body.scrollTop = 0; };
  show(TOPICS[0], true); }
