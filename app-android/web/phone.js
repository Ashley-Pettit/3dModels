// What the page needs from an Android phone that a page inside an app doesn't get by itself. prepare_www.py puts this in the page's head, before its own scripts.
// Chrome has a share sheet and saves downloads. A page in an app has neither, so both go to PhoneFiles.java. Back is MainActivity.java's: it asks anBack first.
(() => {
  const phone = (method, what) => window.Capacitor?.nativePromise ? window.Capacitor.nativePromise("PhoneFiles", method, what) : Promise.reject(new Error("No phone to ask"));
  const base64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
  const pictures = files => !!files?.length && [...files].every(f => /^image\//.test(f.type));

  // navigator.share: links, and pictures. It's done once the sheet's up: Android doesn't say what was picked, or if nothing was
  const share = async ({ title = "", text = "", url = "", files = [] } = {}) => {
    if (files.length && !pictures(files)) throw new TypeError("Only pictures can be shared");
    await phone("share", { title, text: [text, url].filter(Boolean).join(" "), files: await Promise.all([...files].map(async f => ({ name: f.name, type: f.type, data: await base64(f) }))) });
  };
  Object.defineProperty(navigator, "share", { value: share, configurable: true });
  Object.defineProperty(navigator, "canShare", { value: d => !!d && (d.files ? pictures(d.files) : !!(d.url || d.text || d.title)), configurable: true });

  // a picture the page downloads (<a download href="blob:...">) goes in the phone's Pictures
  document.addEventListener("click", e => {
    const a = e.target?.closest?.("a[download]"); if (!a || !/^(blob|data):/.test(a.href)) return;
    e.preventDefault(); const name = a.download, got = fetch(a.href);  // (asked for now: the page lets go of it a few seconds later)
    got.then(r => r.blob()).then(async b => phone("save", { name, type: b.type || "image/jpeg", data: await base64(b) })).catch(err => console.warn("The picture couldn't be saved", err));
  }, true);

  // Android's Back is Esc, which shuts whatever menu or card is open in the town and never leaves it. True if it shut something: what it shuts, it hides
  window.anBack = () => {
    if (document.querySelector(".bs-wel-go")?.offsetParent) return false;  // (on the first screen Esc is Start)
    const seen = new MutationObserver(() => {}); seen.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden", "class"] });
    const at = [...document.querySelectorAll(".bs-gps-box input")].find(q => q.offsetParent) || document.activeElement || document.body;  // (Go to only hears Esc in its own box, and on a phone the cursor isn't always in it)
    at.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true })); at.dispatchEvent(new KeyboardEvent("keyup", { key: "Escape", code: "Escape", bubbles: true }));
    const did = seen.takeRecords(); seen.disconnect(); return did.length > 0;
  };
})();
