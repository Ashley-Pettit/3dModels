#!/usr/bin/env python3
"""Moorooka's model: the corners in town.json's kerbRound get a kerb round them, where it says.

    python3 tools/moorooka/corner_model.py            # patches town3d/moorooka/moorooka-model.js (raise its ?v= in app.html and beta/app.html after)
    python3 tools/moorooka/corner_model.py --check    # says whether it's in

It stops, changing nothing, unless it finds each piece of text exactly once. If the file clashes with main, take main's copy and run it again.

The model finds its own corners: it rounds one by 5 m, or tighter where a street's kerb comes closer to it than that. The ground was laid rounder than that in places, and the kerb would have stood out in the road, so
those corners were left out (kerbOff), with an end of kerb sticking out past the grass each side. kerbRound is Int16 numbers, base64, six for each of them, in decimetres: where the two streets' kerbs would cross (x and z),
and where the round starts on each (x and z, twice). round_corners.py finds them. Both kerbs stop there and the corner's drawn between them, before the model looks for its own.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MODEL = ROOT / "town3d/moorooka/moorooka-model.js"
MARK = "/*anKerbRound*/"
BAD = "const anBad=(x,z)=>anKO.size>0&&anKO.has((Math.floor(x)+4096)*8192+Math.floor(z)+4096);"
SORT = "C.sort((p,q)=>p[0]-q[0]);let made=0;"
SWAPS = [
    # the streets hand the list on with their lines
    ("const anDash=[],anNames=i.names;", "const anDash=[],anNames=i.names;a.anRound=i.kerbRound;"),
    (BAD, BAD + MARK +
     # each corner, and by 16 m square: where the kerbs cross, then for each kerb the way it goes to there and how far off the round starts
     "const anRL=(()=>{const L=[];if(i.anRound){const B=atob(i.anRound),Q=new Int16Array(B.length>>1);for(let j=0;j<Q.length;j++)Q[j]=B.charCodeAt(j*2)|B.charCodeAt(j*2+1)<<8;"
     "for(let j=0;j+5<Q.length;j+=6){const q=[];for(let k=0;k<6;k++)q.push(Q[j+k]/10);L.push({x:q[0],z:q[1],arms:[2,4].map(k=>{const X=q[0]-q[k],Z=q[1]-q[k+1],l=Math.hypot(X,Z)||1;return{x:q[k],z:q[k+1],l,d:[X/l,Z/l]}})})}}return L})(),"
     "anRG=(()=>{const G=new Map;for(const q of anRL){const k=(Math.floor(q.x/16)+4096)*8192+Math.floor(q.z/16)+4096;(G.get(k)||G.set(k,[]).get(k)).push(q)}return G})(),"
     # a kerb going the way (ux, uz) has come to where one starts to turn
     "anRd=(x,z,ux,uz)=>{if(anRG.size)for(let a=Math.floor((x-12)/16);a<=Math.floor((x+12)/16);a++)for(let b=Math.floor((z-12)/16);b<=Math.floor((z+12)/16);b++)for(const q of anRG.get((a+4096)*8192+b+4096)||[])"
     "for(const{l,d}of q.arms){const X=q.x-x,Z=q.z-z,s=X*d[0]+Z*d[1];if(s>-.3&&s<l-.05&&Math.abs(X*d[1]-Z*d[0])<.6&&Math.abs(ux*d[0]+uz*d[1])>.9)return!0}return!1};"),
    ("&&!anBad(xt,dt)&&!anMd(", "&&!anBad(xt,dt)&&!anRd(xt,dt,H,X)&&!anMd("),
    (SORT, SORT +
     "for(const q of anRL){const[S,E]=q.arms,sA=Math.sign((E.z-S.z)*S.d[0]-(E.x-S.x)*S.d[1])||1,"
     # the end of the street's own kerb, if it comes to within 7 m
     "own=a=>{let best=null,near=7;const cx=Math.floor(a.x/30),cz=Math.floor(a.z/30);for(let ii=-1;ii<=1;ii++)for(let jj=-1;jj<=1;jj++)for(const j of Gd.get((cx+ii)*100003+cz+jj)||[]){"
     "const e=anEnds[j],X=a.x-e.x,Z=a.z-e.z,s=X*a.d[0]+Z*a.d[1];if(e.used||s<-.1||s>near||Math.abs(X*a.d[1]-Z*a.d[0])>.5||e.d[0]*a.d[0]+e.d[1]*a.d[1]<.95)continue;near=s;best=e}if(best)best.used=!0;return best},"
     "A=own(S),B=own(E),Q=[],go=(ax,az,bx,bz,d)=>{const m=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/2));for(let j=1;j<=m;j++)Q.push([ax+(bx-ax)*j/m,az+(bz-az)*j/m,d[0],d[1]])};"
     "A?(Q.push([A.x,A.z,S.d[0],S.d[1]]),Math.hypot(S.x-A.x,S.z-A.z)>.05&&go(A.x,A.z,S.x,S.z,S.d)):Q.push([S.x,S.z,S.d[0],S.d[1]]);"
     "for(let j=1;j<=8;j++){const u=j/8,v=1-u,tx=2*v*(q.x-S.x)+2*u*(E.x-q.x),tz=2*v*(q.z-S.z)+2*u*(E.z-q.z),tn=Math.hypot(tx,tz)||1;Q.push([v*v*S.x+2*v*u*q.x+u*u*E.x,v*v*S.z+2*v*u*q.z+u*u*E.z,tx/tn,tz/tn])}"
     "B&&Math.hypot(E.x-B.x,E.z-B.z)>.05&&go(E.x,E.z,B.x,B.z,[-E.d[0],-E.d[1]]);made++;"
     "let Pk=A?A.k:anSec(S.x,S.z,-S.d[1]*sA,S.d[0]*sA,.02);for(let j=1;j<Q.length;j++){const w=Q[j],Rk=B&&j===Q.length-1?B.k:anSec(w[0],w[1],-w[3]*sA,w[2]*sA,.02);window.anKerbDump&&window.anKerbDump.push([1,w[0],w[1],-w[3]*sA,w[2]*sA]);anQ(Pk,Rk,sA);Pk=Rk}}"),
]


def patched(s):
    if MARK in s:
        sys.exit("the model has it already")
    for a, b in SWAPS:
        if s.count(a) != 1:
            sys.exit(f"{s.count(a)} matches, not 1: {a[:110]!r}. Nothing's been changed")
        s = s.replace(a, b)
    return s


def main():
    s = MODEL.read_text(encoding="utf-8")
    if "--check" in sys.argv:
        ok = MARK in s and all(s.count(b) == 1 for _, b in SWAPS)
        print("the corners in kerbRound" if ok else "the model doesn't have it, or not all of it")
        sys.exit(0 if ok else 1)
    MODEL.write_text(patched(s), encoding="utf-8")
    print("patched: raise moorooka-model.js's ?v= in app.html and beta/app.html")


if __name__ == "__main__":
    main()
