#!/usr/bin/env python3
"""Moorooka Station is shut and being rebuilt: what the model has to leave out, so the page can draw the site as it stands.

The station closed on 2 March 2026 and reopens in late 2027. The model draws the old one: its platform, its bridge and paths, the bus stop out the front
(shut too), and trains that stop there. This gives the page a say in each, by place, the way it has for buildings, footpaths, kerbs and trees. Nothing
changes unless the page sets them, and town3d/moorooka-station.mjs is what does. Run once, then raise the model's ?v= in app.html:

    python3 tools/moorooka/station_shut.py              # town3d/moorooka/moorooka-model.js
    python3 tools/moorooka/station_shut.py <file>       # another copy of it, to try it on

anShut(x, z)      a station that's shut: no platform, and no train stops at it
anOwnWay(x, z)    a path or footbridge, by the middle of its two ends
anOwnFence(x, z)  a side or back fence, by its middle
anOwnStop(x, z)   a bus stop, where town.json has it. It still takes its turn at the dice, so no other stop's shelter comes or goes
anOwnMast(x, z)   a mast for the overhead wires
anNoStroll(x, z)  where the people out walking don't go (they'd walk along the shut footpath, inside the fence)
anRails(rails)    the tracks as they're drawn: given town.json's list, gives back the list to draw (the trains' own routes are a list of their own)
"""
import sys
from pathlib import Path

SWAPS = [
    ("R=b.length/2;if(R<2)continue;", "R=b.length/2;if(R<2||g>3&&globalThis.anOwnWay&&globalThis.anOwnWay((E[0]+E[E.length-2])/20,(E[1]+E[E.length-1])/20))continue;"),
    ("if(d<1||e((c+f)/2,(h+u)/2))continue;", "if(d<1||e((c+f)/2,(h+u)/2)||globalThis.anOwnFence&&globalThis.anOwnFence((c+f)/2,(h+u)/2))continue;"),
    ("if(!M||n(d,m))continue;", "if(!M||n(d,m)||globalThis.anOwnStop&&globalThis.anOwnStop(d,m)&&(a(),!0))continue;"),
    ("if(!t.inside(p,g,6))continue;", "if(!t.inside(p,g,6)||globalThis.anOwnMast&&globalThis.anOwnMast(p,g))continue;"),
    ("D=(A,F)=>C(A,F)||_(A,F)||c(A,F);this.strollers=new G1(", "D=(A,F)=>C(A,F)||_(A,F)||c(A,F)||!!(globalThis.anNoStroll&&globalThis.anNoStroll(A,F));this.strollers=new G1("),
    ("for(const[u,d]of i.rails){", "for(const[u,d]of globalThis.anRails?globalThis.anRails(i.rails):i.rails){"),
    ("for(const a of t.stations){", "for(const a of t.stations){if(globalThis.anShut&&globalThis.anShut(a.p[0]/10,a.p[1]/10))continue;"),
    ("for(const c of this.town.stations){", "for(const c of this.town.stations){if(globalThis.anShut&&globalThis.anShut(c.p[0]/10,c.p[1]/10))continue;"),
    ('name:"Moorooka Station",', 'name:"Moorooka Station (closed till late 2027)",'),
    ('blurb:"On the Beenleigh and Gold Coast lines, beside Ipswich Road. Trains in the model stop here."', 'blurb:"Closed since 2 March 2026 while it\'s rebuilt. Reopens late 2027. Trains go through without stopping."'),
]


def shut(s):
    if "globalThis.anShut" in s:
        sys.exit("the model has it already")
    for a, b in SWAPS:
        assert s.count(a) == 1, (s.count(a), a)
        s = s.replace(a, b)
    return s


if __name__ == "__main__":
    p = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2] / "town3d/moorooka/moorooka-model.js"
    p.write_text(shut(p.read_text()))
    print(len(SWAPS), "changes in", p)
