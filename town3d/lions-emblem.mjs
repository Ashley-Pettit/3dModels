// The Lions' real emblem, for their own signs in Inverloch: the Lions Den's boards (inverloch-lions-den.mjs), their market stall and its volunteers (inverloch-lions-stall.mjs) and the yellow sign on Reilly Street's noticeboard (townBoard,
// in app.html). Cut out of the picture Ash sent on 1 January 2027 ("Add to replace with authority given", then "Yes" to the noticeboard and the stall). One small picture, fetched once, behind the loading screen, by the Lions Den's load().
// Everything here that draws it asks for this file by the same ?v=, so they share the one picture.
let picture = null;
export async function load(base = import.meta.url) { if (picture) return picture; try { const im = new Image(); im.src = new URL("lions-international.webp?v=1", base).href; await Promise.race([im.decode(), new Promise((_, no) => setTimeout(no, 8000, new Error("too slow")))]); picture = im; } catch (e) { console.warn("Inverloch: the Lions' emblem could not be loaded", e); } return picture; }
// draws it on a canvas with its middle at x, y, this wide. False if it didn't load, and whoever asked draws the plain one it had before
export const draw = (g, x, y, w) => { if (!picture) return false; const h = w * picture.naturalHeight / picture.naturalWidth; g.imageSmoothingQuality = "high"; g.drawImage(picture, x - w / 2, y - h / 2, w, h); return true; };
