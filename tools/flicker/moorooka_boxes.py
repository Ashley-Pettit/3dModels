#!/usr/bin/env python3
"""No two boxes in the same place in Moorooka's model (Ash, 23 December 2026, of the Med Hub: "It happens when two things compete for same space").

  python3 tools/flicker/moorooka_boxes.py          patches town3d/moorooka/moorooka-model.js; does nothing if it's there already. Then raise its ?v= in app.html

Every box the model draws grows by a hair, 0.3 to 1.2 mm in turn, so the next one built against it is never on exactly the same plane. And the
boxes you look up into from below (the beam over the Med Hub's windows, the landings at the top of the front steps) get an underside.
When the model is rebuilt from ai-forge, run this again.
"""
import pathlib, sys
P = pathlib.Path(__file__).resolve().parents[2] / 'town3d/moorooka/moorooka-model.js'
SWAPS = [
    ('box(t,e,n,s,r,a,o,l=void 0,c=null,h=0){this.quad(',
     'box(t,e,n,s,r,a,o,l=void 0,c=null,h=0){/*anHair1*/const anQ=3e-4*(1+(this.anB=(this.anB|0)+1)%4);t-=anQ,e-=anQ,n-=anQ,s+=anQ,r+=anQ,a+=anQ;this.quad('),
    ('r.box(X-Y,lt,0,X,lt+.5,.35,ui)', 'r.box(X-Y,lt,0,X,lt+.5,.35,ui,ui,ui)'),
    ('r.box(0,lt,0,6.8,lt+.5,.35,ui)', 'r.box(0,lt,0,6.8,lt+.5,.35,ui,ui,ui)'),
    # the Med Hub block's roller doors and wall panels started exactly on the wall; the train's yellow doors were on the same sheet as its windows
    ('r.box(N,g(N+2)-.3,0,N+4,g(N+2)+4,.1,Sn,null)', 'r.box(N,g(N+2)-.3,.02,N+4,g(N+2)+4,.1,Sn,null)'),
    ('r.box(O,N-.5,0,O+4.2,N+4.2,.1,Sn,null)', 'r.box(O,N-.5,.02,O+4.2,N+4.2,.1,Sn,null)'),
    ('_=(N,O,B,K,I,j,J=0,rt=.05)=>{if(K-B<.05', '_=(N,O,B,K,I,j,J=.02,rt=.05)=>{if(K-B<.05'),
    ('const f=h*(n+.02),u=(d,m,M,p,g=a,v=0)=>{', 'const u=(d,m,M,p,g=a,v=0,f=h*(n+.02))=>{'),
    ('u(d,d+1.4,1,3.1,o)}', 'u(d,d+1.4,1,3.1,o,0,h*(n+.035))}'),
    # a shop's glass on Beaudesert Road was on the same sheet as the front door behind it, and its awning's end as the awning's edge
    ('r.box(.2,3,0,b-.2,3.16,z,g,Ut(g,.9),Ut(g,.75))', 'r.box(.2,3,.02,b-.2,3.16,z-.03,g,Ut(g,.9),Ut(g,.75))'),
    ('i.quad(u-.58,y,.03,u+.58,y,.03,u+.58,y+2.2,.03,u-.58,y+2.2,.03,W);i.quad(u-.46,y,.06,u+.46,y,.06,u+.46,y+2.08,.06,u-.46,y+2.08,.06,D);',
     'i.quad(u-.58,y,.07,u+.58,y,.07,u+.58,y+2.2,.07,u-.58,y+2.2,.07,W);i.quad(u-.46,y,.09,u+.46,y,.09,u+.46,y+2.08,.09,u-.46,y+2.08,.09,D);'),
    ('b.quad(u-.58,y0,.03,u+.58,y0,.03,u+.58,y0+2.2,.03,u-.58,y0+2.2,.03,W);b.quad(u-.46,y0,.06,u+.46,y0,.06,u+.46,y0+2.08,.06,u-.46,y0+2.08,.06,D);',
     'b.quad(u-.58,y0,.07,u+.58,y0,.07,u+.58,y0+2.2,.07,u-.58,y0+2.2,.07,W);b.quad(u-.46,y0,.09,u+.46,y0,.09,u+.46,y0+2.08,.09,u-.46,y0+2.08,.09,D);'),
    ('i.box(u-.7,Math.min(F-.45,g0-.25),0,', 'i.box(u-.7,Math.min(F-.45,g0-.25),.02,'),  # (and a front step's back was on the wall)
    ('i.box(u-.7,g0-.35,0,', 'i.box(u-.7,g0-.35,.02,'),
    ('b.box(u-.7,y0-.3,0,', 'b.box(u-.7,y0-.3,.02,'),
    ('i.box(u-lw,F-.12,0,u+lw,F,ld,anTread)', 'i.box(u-lw,F-.12,0,u+lw,F,ld,anTread,anTread,Ut(anTread,.7))'),
]
s = P.read_text(encoding='utf-8')
if '/*anHair1*/' in s:
    sys.exit(print('already in'))
for a, b in SWAPS:
    assert s.count(a) == 1, (s.count(a), a[:60])
    s = s.replace(a, b)
P.write_text(s, encoding='utf-8'); print('patched')
