return await p.evaluate(async (WHICH) => { const T=BS.town,F=BS.fly,m=T.model,I=m.insides(),R=I.renderer,wait=ms=>new Promise(r=>setTimeout(r,ms)); window.__draw ||= R.render; R.render=()=>{};
 if (T.car.where()) { T.car.exit?.(); document.querySelector('#bsCarBtn')?.click?.(); await wait(600); }
 const kinds={0:[-71.6358,-344.5925],1:[-114.5,-404.5],2:[-139.5,-309.9]}; let c;
 if (kinds[WHICH]) { const [x,z]=kinds[WHICH]; T.standAt(x+3,z+3,0,0); await wait(300); c=m.nearestCar(x,z,6); }
 else { const G=T.car.owns.find(o=>o.unit===WHICH); T.standAt(G.x+3,G.z+3,0,0); await wait(300); c={own:G,distance:0}; }
 const ok=T.car.enterCar(c); let n=0; for (let i=0;i<400&&n<12;i++) { await new Promise(r=>requestAnimationFrame(r)); n++; } await wait(300); const P=T.car.pose(); return [ok,P,!!T.tween,Object.keys(T.car).filter(k=>/leave|exit|out|getOut/i.test(k))]; }, %W%);
