"""One town's page without the other two towns' code (Ash's pick from the ideas list, December 2026: "Open Inverloch on its own").

app.html holds all three towns, 8 MB of it, and every town's page carried the lot: Moorooka and Logan each fetched 350 of Inverloch's houses. build.py passes each
town's Explore page through here, which leaves out:

- lines that are only a comment (they're still in app.html);
- every function and constant at the top of the app that only another town uses. Nothing is named here: it's found by rule. Something can go when every mention of it
  is inside something that has gone already, or in a statement that starts with the other town's own test: `if (inv ...)` or `if (m.addParts) invX(T, m, BS.B.THREE);` for
  Inverloch, `if (cfg.place === "moo" ...)` and `if (cfg.place === "logan" ...)` for the others, in townModelOn, which sets a town up. A mention anywhere else keeps it in, so new code is safe either way,
  and a new building called the usual way is left out of the other towns by itself.

And it writes the few characters outside plain Latin (emoji, curly quotes, arrows) as \\u codes. The script reads the same, but a browser keeps a script holding even one of them at two bytes a
character, not one: 422 of them made Inverloch's 6.4 MB script 12.8 MB in memory (Ash, 29 December 2026, from the memory check: "do this").

PAGE_TOWN in app.html says whose page it is. Asked for another town, such a page goes to that town's own page (townModelOpen).

    python3 tools/pages/own_town.py [app.html]     says what each town's page leaves out
"""
import re
import shutil
import subprocess
import sys

MARK = "const PAGE_TOWN = null;"
SETUP = "townModelOn"  # (the one function the tests count in. `inv` is an invite in townPeers)
START = re.compile(r"  (?:(?:async )?function (\w+)\(|(?:const|let) (\w+) = )")
WORD = re.compile(r"[A-Za-z_$][\w$]*")
MORE = re.compile(r",\s*[A-Za-z_$][\w$]*\s*=(?![=>])")
CALL = re.compile(r"\s+if \((?:inv && )?m\.addParts\) (inv\w+)\(T, m, BS\.B\.THREE\);\s*(?://.*)?$")
TEST = {"inv": re.compile(r"\s*if \(inv\b"), "moo": re.compile(r"""\s*if \(cfg\.place === "moo"(?=\)| &&)"""), "logan": re.compile(r"""\s*if \(cfg\.place === "logan"(?=\)| &&)""")}


def statement(line, test):
    """Where the statement after a line's `if (...)` ends, or 0 if the line doesn't start with this test, has an `||` that could let another town in, or runs on."""
    if not test.match(line): return 0
    i, n, depth, quote, shut, block = line.index("("), len(line), 0, None, 0, False
    while i < n:
        c = line[i]
        if quote:
            if c == "\\": i += 1
            elif c == quote: quote = None
        elif c in "\"'`": quote = c
        elif line[i:i + 2] == "//": return 0
        elif c in "([{":
            if depth == 0 and shut and c == "{": block = True
            depth += 1
        elif c in ")]}":
            depth -= 1
            if depth == 0 and not shut:
                shut = i
                if "||" in line[:i]: return 0
            elif depth == 0 and c == "}" and block and not re.match(r"\s*(?:catch|finally)\b", line[i + 1:]): return i + 1
        elif c == ";" and depth == 0 and shut: return i + 1
        i += 1
    return 0


def latin(code):
    """The same script with every character past U+00FF as its \\u code, two of them for an emoji. A backslash straight before one says nothing (it isn't an escape), so it goes."""
    def to(m):
        units = m[2].encode("utf-16-be"); slashes = m[1][:-1] if len(m[1]) % 2 else m[1]
        return slashes + "".join(f"\\u{units[i]:02x}{units[i + 1]:02x}" for i in range(0, len(units), 2))
    return re.sub(r"(\\*)([^\x00-\xff])", to, code)


def own_town(body, place):
    """The page's body with only this town's code in its script, and the names of what was left out."""
    assert body.count(MARK) == 1; k = body.index(MARK); a = body.rindex("<script>", 0, k) + len("<script>"); b = body.index("</script>", k)
    lines = [l for l in body[a:b].split("\n") if not l.lstrip().startswith("//")]
    # each function and constant at the top: from its line to the next one at the same depth
    at = [i for i, l in enumerate(lines) if len(l) > 2 and l[:2] == "  " and l[2] not in " }])"] + [len(lines)]
    after = dict(zip(at, at[1:])); decl = {}; twice = set()
    for i in at[:-1]:
        m = START.match(lines[i])
        if not m: continue
        name = m[1] or m[2]; end = after[i]
        while not lines[end - 1].strip(): end -= 1
        code = re.sub(r"\s*//[^\"'`]*$", "", lines[end - 1])
        if m[2] and not code.endswith(";") or m[1] and not code.endswith("}"): continue  # (runs on in some other way: leave it)
        if m[2] and any(MORE.search(l) for l in lines[i:end]): continue  # (`const A = 1, B = 2;` might be two: leave it)
        if name in decl: twice.add(name)
        decl[name] = (i, end)
    for name in twice: del decl[name]
    owner = {}  # (which declaration a line is in)
    for name, (i, j) in decl.items():
        for k in range(i, j): owner[k] = name
    others = [t for t in TEST if t != place]; used = {name: set() for name in decl}; calls = set()
    for i, l in enumerate(lines):
        names = {w for w in WORD.findall(l) if w in decl and w != owner.get(i)}
        if not names: continue
        setup = owner.get(i) == SETUP; call = setup and "inv" in others and CALL.match(l)
        if call and call[1] in names: calls.add(i); names = {w for w in names if w != call[1]}
        end = max(statement(l, TEST[t]) for t in others) if setup else 0
        if end: names &= set(WORD.findall(l[end:]))
        for w in names: used[w].add(owner.get(i, ""))
    cut = set(); more = True
    while more: more = {w for w, by in used.items() if w not in cut and by <= cut | {w}}; cut |= more
    # (something no one uses at all isn't another town's: it stays, as does what has no mention but its own)
    mentioned = set()
    for i, l in enumerate(lines):
        for w in WORD.findall(l):
            if w in cut and w != owner.get(i): mentioned.add(w)
    cut &= mentioned; more = True
    while more: more = {w for w in cut if not used[w] <= cut}; cut -= more
    gone = set(calls)
    for i in list(gone):
        if CALL.match(lines[i])[1] not in cut: gone.discard(i)
    for w in cut: gone.update(range(*decl[w]))
    code = latin("\n".join(l for i, l in enumerate(lines) if i not in gone).replace(MARK, f'const PAGE_TOWN = "{place}";'))
    node = shutil.which("node")
    if not node: return body, set()  # (nothing here to check it with: the whole app, as it was)
    check = subprocess.run([node, "-e", "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{new (require('vm').Script)(s)})"], input=code, text=True, encoding="utf-8", capture_output=True)
    if check.returncode: raise SystemExit(f"own_town: {place}'s page doesn't parse\n{check.stderr[:600]}")
    return body[:a] + code + body[b:], cut


if __name__ == "__main__":
    import gzip
    source = open(sys.argv[1] if len(sys.argv) > 1 else "app.html", encoding="utf-8").read(); size = lambda t: f"{len(t.encode()) / 1e6:.2f} MB, {len(gzip.compress(t.encode())) / 1e6:.2f} MB sent"
    print("the whole app:", size(source))
    for town in TEST:
        page, cut = own_town(source, town); print(f"{town}: {size(page)}; without {len(cut)} functions and constants:", " ".join(sorted(cut)[:400]))
