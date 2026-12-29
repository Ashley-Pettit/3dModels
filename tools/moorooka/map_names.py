#!/usr/bin/env python3
"""Names on Moorooka's Sky view that weren't right any more: the model has its own list of places (moorooka-model.js), and these change two of them.

    python3 tools/moorooka/map_names.py            # patches town3d/moorooka/moorooka-model.js (raise its ?v= in app.html and beta/app.html after)
    python3 tools/moorooka/map_names.py --check    # says whether it's in

- 51 Mayfield Road was called the Uniting Church. It's the Moorooka Mosque, the Islamic Society of Moorooka's (its sign's been on the building in the town since November).
- St Brendan's Primary School on Hawtree Street closed at the end of 2026 (Brisbane Catholic Education). The church beside it is still there, so the name's on that, where it stands.

It stops, changing nothing, unless it finds each piece of text exactly once. If the file clashes with main, take main's copy and run it again.
"""
import sys
from pathlib import Path

MODEL = Path(__file__).resolve().parents[2] / "town3d/moorooka/moorooka-model.js"
SWAPS = [
    ('name:"Uniting Church",kind:"landmark",lat:-27.53339,lon:153.02759,blurb:"Moorooka\'s Uniting Church, a few streets east of the shops."',
     'name:"Moorooka Mosque",kind:"landmark",lat:-27.53339,lon:153.02759,blurb:"The Islamic Society of Moorooka\'s mosque on Mayfield Road, a few streets east of the shops."'),
    ('name:"St Brendan\'s Primary School",kind:"landmark",lat:-27.53747,lon:153.01931,blurb:"Catholic primary school on Hawtree Street, next to the church."',
     'name:"St Brendan\'s Church",kind:"landmark",lat:-27.53808,lon:153.01912,blurb:"The Catholic church on Hawtree Street. The primary school beside it closed at the end of 2026."'),
]


def main():
    s = MODEL.read_text(encoding="utf-8")
    if "--check" in sys.argv:
        ok = all(s.count(b) == 1 for _, b in SWAPS)
        print("the names are right" if ok else "the model doesn't have them, or not both")
        sys.exit(0 if ok else 1)
    for a, b in SWAPS:
        if s.count(a) != 1:
            sys.exit(f"{s.count(a)} matches, not 1: {a[:110]!r}. Nothing's been changed")
        s = s.replace(a, b)
    MODEL.write_text(s, encoding="utf-8")
    print("patched: raise moorooka-model.js's ?v= in app.html and beta/app.html")


if __name__ == "__main__":
    main()
