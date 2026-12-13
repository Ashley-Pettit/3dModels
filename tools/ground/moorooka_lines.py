"""Moorooka's model: a dashed centre line on the narrow streets too.

  python3 tools/ground/moorooka_lines.py town3d/moorooka/moorooka-model.js            # patches the file in place
  python3 tools/ground/moorooka_lines.py town3d/moorooka/moorooka-model.js --check    # says whether it is done, changes nothing

Ash, 13 December 2026: "Some roads are missing their painted white lines", "Moorooka was missing lines".

The model draws a dashed centre line along a street (the pieces that run on from one another, as one line) only when at least one
of its pieces is 6.5 m wide or more. Since 33 half-chain streets and lanes were brought in to their real width (about 6 m of road:
Kiltie, Ellen, Carson, Coin and Hansen Streets, Radburn and Cam Lanes and more), those streets had no line at all, and nor did some
6 m stretches of Fernvale Road, Toohey Road and Evans Road. Now any street 5.5 m wide or more that the model marks gets its line
(5.5 m is already the narrowest it marks at all); lanes under 5.5 m still have none. Everything else about the line is as it was:
dashes 3 m every 12 m, broken where a street crosses, carried on past a side street.
"""
import sys

OLD = "anDash.push([W,F,R,G,y,g,g<=1||x>=6.5])"
NEW = "anDash.push([W,F,R,G,y,g,g<=1||x>=5.5])"

if __name__ == "__main__":
    path = sys.argv[1]
    s = open(path, encoding="utf-8").read()
    done = s.count(NEW) == 1 and OLD not in s
    if "--check" in sys.argv:
        print("done" if done else "not done"); sys.exit(0 if done else 1)
    if done:
        print("already done"); sys.exit(0)
    assert s.count(OLD) == 1, f"expected one {OLD!r}, found {s.count(OLD)}"
    open(path, "w", encoding="utf-8").write(s.replace(OLD, NEW))
    print("patched: centre lines on streets 5.5 m wide or more")
