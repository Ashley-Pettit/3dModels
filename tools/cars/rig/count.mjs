import { readFileSync } from 'node:fs'; let s=readFileSync('car.js','utf8'); let n=0; const tags=[];
s=s.replace(/\n      \/\/ ([^\n]{0,28})/g,(m,t)=>`\n      ;globalThis.TICK&&TICK(${JSON.stringify(t)},out);\n      // ${t}`).replace('for (const o of Object.values(out)) for (const q','globalThis.TICK&&TICK("end",out); for (const o of Object.values(out)) for (const q');
const mod=new Function('townWheel',s.replace('const townCarModel =','return')+'')(()=>[]);
for(const l of process.argv.slice(2)) for(const k of [0,2]){ let last=0,name=''; const r=[]; globalThis.TICK=(t,o)=>{ const v=(o.paint.p.length+o.trim.p.length+o.glass.p.length)/9; r.push(name.slice(0,22)+':'+(v-last)); last=v; name=t; }; mod(k,l); console.log(l,k,last,r.slice(1).join(' | ')); }
