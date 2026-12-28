// Photographs the street behind Hey Moorooka's home page out of Moorooka 3D: Beaudesert Road at Moorooka Square, from beside the vet's sign.
//   python3 build.py /tmp/site/3dModels && (cd /tmp/site && python3 -m http.server 8765 --bind 127.0.0.1)
//   node moorooka-ai/scene/shoot.cjs <folder for the pictures> && python3 moorooka-ai/scene/assets.py <that folder>
// About ten minutes without a graphics chip. The sky is left out (see-through), the shop names on the pylon are painted over with MOOROOKA, the vet's sign
// is a bigger one with a blank board (the page writes the jokes), and the low wall in front of it is taken out (Ash, 23 December 2026: "remove that
// fence infront of the vet sign").
const fs = require('fs'), base = process.env.BASE || 'http://localhost:8765/3dModels', OUT = process.argv[2] || 'scene-out';
const { chromium } = require('playwright');
const open=async()=>{ const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const c=await b.newContext({viewport:{width:640,height:360}});
 await c.route('**/*',async r=>{const u=r.request().url(); if(!u.startsWith('http://localhost:8765'))return /cdnjs/.test(u)?r.continue():r.abort(); if(/moorooka-model[^/]*\.js/.test(u)){let t=await(await r.fetch()).text();if(!t.includes('if(!g||!g.isBufferGeometry||g.userData.keepArrays)return;'))console.log('NO SWAP');t=t.replace('if(!g||!g.isBufferGeometry||g.userData.keepArrays)return;','return;');return r.fulfill({body:t,contentType:'text/javascript'})} if(!/\/explore\/(index\.html)?$/.test(u))return r.continue(); let t=await(await r.fetch()).text(); t=t.replace('const BS = { B: null','const BS = window.BS = { B: null').replace('const free = function () { this.array = null; };','const free = function () {};'); return r.fulfill({body:t,contentType:'text/html'});});
 await c.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window),q=[];window.requestAnimationFrame=f=>window.__hold?(q.push(f),q.length):raf(f);window.__let=(n=1)=>{const t=performance.now();for(let i=0;i<n;i++)for(const f of q.splice(0))f(t+i*16)};window.WebSocket=class{constructor(){throw new Error('no')}};try{localStorage.setItem('an-player','Tom');localStorage.setItem('an-player-asked','1');localStorage.setItem('an-tut','offered')}catch{}});
 const p=await c.newPage();p.setDefaultTimeout(600000);p.on('pageerror',e=>console.log('ERR',e.message.slice(0,150)));await p.goto(`${base}/moorooka/explore/`,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.BS&&BS.town?.model&&BS.fly&&!document.querySelector('.ex-load'),null,{timeout:400000,polling:1000});await p.waitForTimeout(6000);
 await p.evaluate(async()=>{window.__hold=true;window.__S=window.anScene;window.__C=window.anCam;const S=window.anScene,was=S.onBeforeRender;await new Promise(ok=>{S.onBeforeRender=function(r,...a){window.__R=r;ok();return was.call(this,r,...a)};window.__let(3);setTimeout(ok,5000)});S.onBeforeRender=was;});
 return{b,p}};

(async()=>{fs.mkdirSync(OUT,{recursive:true});const{b,p}=await open();
const setup=()=>{const S=window.__S,C=window.__C,R=window.__R,m=BS.town.model;window.G0=36.6;
window.look=(x,y,z,tx,ty,tz)=>[x,y,z,Math.atan2(x-tx,z-tz),Math.atan2(ty-y,Math.hypot(tx-x,tz-z))];
window.setTime=min=>{const ti=document.getElementById('bsFlyTime');if(+ti.value!==min){ti.value=min;ti.dispatchEvent(new Event('input'));for(let k=0;k<4;k++)window.__let(1)}};
window.aim=(v,f,W,H)=>{let[x,y,z,ya,pi]=v;for(let k=0;k<4;k++){m.setCamera(x,y,z,ya,pi);window.__let(1)}R.setPixelRatio(1);R.setSize(W,H,false);C.position.set(x,y,z);C.rotation.set(pi,ya,0,'YXZ');C.fov=f;C.aspect=W/H;C.near=.3;C.updateProjectionMatrix();C.updateMatrixWorld(true)};
window.shot=(v,f,W,H,q=.88)=>{aim(v,f,W,H);R.render(S,C);return R.domElement.toDataURL('image/jpeg',q)}};
await p.evaluate(setup);
const save=(n,u)=>fs.writeFileSync(OUT+'/'+n,Buffer.from(u.split(',')[1],'base64'));
await p.evaluate(()=>{const S=__S,C=__C,R=__R,T=THREE;window.sunL=S.children.find(o=>o.type==='DirectionalLight');window.hemi=S.children.find(o=>o.type==='HemisphereLight');window.skyM=S.children.find(o=>o.renderOrder===-10);
window.LOOKS={dawn:{t:720,sun:[.75,.34,-.5],c:'#ffc58c',i:3.4,sky:'#b7b6e6',gr:'#6b5a66',h:1.15},day:{t:720,sun:[.45,.8,-.5],c:'#fff1d8',i:3.3,sky:'#cfe4ff',gr:'#7d8068',h:1.2},dusk:{t:720,sun:[-.8,.3,-.35],c:'#ff8f4d',i:3.3,sky:'#8a74d8',gr:'#5a3a5e',h:.95},night:{t:1260}};
window.shotA=(v,f,W,H,look,o={})=>{const L={...LOOKS[look],...(o.sun&&LOOKS[look].sun?{sun:o.sun}:{})};setTime(L.t);aim(v,f,W,H);if(o.after)o.after();const keep=[sunL.color.clone(),sunL.intensity,sunL.position.clone(),hemi.color.clone(),hemi.groundColor.clone(),hemi.intensity];
 S.traverse(q=>{if(q.isMesh&&!q.material.isMeshBasicMaterial&&!q.userData.shd){q.userData.shd=1;if(!/terrain|ground/.test(q.name))q.castShadow=true;q.receiveShadow=true}});
 if(L.sun){sunL.color.set(L.c);sunL.intensity=L.i;hemi.color.set(L.sky);hemi.groundColor.set(L.gr);hemi.intensity=L.h;const[cx,cz]=o.at||[-214,-440],d=new __C.position.constructor(...L.sun).normalize();sunL.target.position.set(cx,37,cz);sunL.target.updateMatrixWorld();sunL.position.set(cx+d.x*160,37+d.y*160,cz+d.z*160);sunL.castShadow=true;const s=sunL.shadow;s.mapSize.set(4096,4096);if(s.map){s.map.dispose();s.map=null}Object.assign(s.camera,{left:-75,right:75,top:75,bottom:-75,near:10,far:330});s.camera.updateProjectionMatrix();s.bias=-.0006;s.normalBias=.04;s.radius=2}else sunL.castShadow=false;
 sunL.updateMatrixWorld();const was=skyM.visible;skyM.visible=!o.alpha;const hid=[];if(o.hide)S.traverse(q=>{if(o.hide(q)&&q.visible){q.visible=false;hid.push(q)}});R.setClearColor(0,0);R.clear();R.render(S,C);const u=R.domElement.toDataURL(o.alpha?'image/png':'image/jpeg',.9);skyM.visible=was;hid.forEach(q=>q.visible=true);
 sunL.color.copy(keep[0]);sunL.intensity=keep[1];sunL.position.copy(keep[2]);hemi.color.copy(keep[3]);hemi.groundColor.copy(keep[4]);hemi.intensity=keep[5];return u};
window.V0=look(-209,38.7,-476,-214.4,41.6,-440)});
await p.evaluate(()=>{if(window.__built)return;const S=__S;if(window.__pyl&&__pyl.parent)S.remove(__pyl);
 const O=THREE,P={};S.traverse(q=>{if(q.isMesh&&!q.isInstancedMesh&&!q.isBatchedMesh&&!Array.isArray(q.material)){if(Object.getPrototypeOf(q).constructor.name&&!P.Mesh)P.Mesh=q.constructor;if(q.material.type==='MeshStandardMaterial')P.Std=q.material.constructor;if(q.material.type==='MeshBasicMaterial')P.Bas=q.material.constructor;if(q.material.map&&q.material.map.isTexture&&(q.material.map.isCanvasTexture||!P.Tex))P.Tex=q.material.map.constructor;for(let g=q.geometry,k=Object.getPrototypeOf(g);k;k=Object.getPrototypeOf(k))if(Object.prototype.hasOwnProperty.call(k,'setAttribute'))P.Geo=k.constructor;const A=q.geometry.attributes.position;if(A.isBufferAttribute)for(let k=Object.getPrototypeOf(A);k;k=Object.getPrototypeOf(k))if(Object.prototype.hasOwnProperty.call(k,'setXYZ'))P.Attr=k.constructor}if(q.type==='Group'&&!P.Group)P.Group=q.constructor});
 P.Vec=__C.position.constructor;const conv=g=>{const n=new P.Geo();for(const k of ['position','normal','uv']){const a=g.attributes[k];n.setAttribute(k,new P.Attr(new Float32Array(a.array),a.itemSize))}n.setIndex(new P.Attr(new Uint16Array(g.index.array),1));return n};
 const T={Vector3:P.Vec,Mesh:P.Mesh,Group:P.Group,MeshStandardMaterial:P.Std,MeshBasicMaterial:P.Bas,CanvasTexture:function(k){const t=new P.Tex(k);t.image=k;t.needsUpdate=true;return t},SRGBColorSpace:'srgb',PlaneGeometry:function(...a){return conv(new O.PlaneGeometry(...a))},BoxGeometry:function(...a){return conv(new O.BoxGeometry(...a))}};const mapped=[];S.children.forEach(g=>{if(g.name==='square'||g.name==='guest')g.traverse(q=>{if(q.isMesh&&!Array.isArray(q.material)&&q.material.map){q.geometry.computeBoundingBox();const b=q.geometry.boundingBox.clone().applyMatrix4(q.matrixWorld);mapped.push([q,b.getCenter(new T.Vector3()),b.getSize(new T.Vector3()),g.name])}})});
 const near=(m,x,y,z,r)=>Math.hypot(m[1].x-x,m[1].y-y,m[1].z-z)<r;window.__hideAlways=new Set();
 const pyl=mapped.filter(m=>m[3]==='square'&&Math.hypot(m[1].x+216.7,m[1].z+431.1)<.8);pyl.forEach(m=>__hideAlways.add(m[0]));mapped.filter(m=>near(m,-213.1,47.1,-390.6,2)).forEach(m=>__hideAlways.add(m[0]));mapped.filter(m=>m[3]==='guest'&&Math.hypot(m[1].x+223.4,m[1].z+461.7)<1).forEach(m=>__hideAlways.add(m[0]));
 // the pylon says Moorooka, top to bottom
 const quad=m=>{const A=m[0].geometry.attributes.position,v=[];for(let i=0;i<A.count;i++)v.push(new T.Vector3().fromBufferAttribute(A,i).applyMatrix4(m[0].matrixWorld));return v};
 const all=pyl.flatMap(quad),ys=all.map(v=>v.y),c=all.reduce((a,v)=>a.add(v),new T.Vector3()).divideScalar(all.length);const v0=quad(pyl[0]);const N=new T.Vector3().crossVectors(v0[1].clone().sub(v0[0]),v0[2].clone().sub(v0[0])).setY(0).normalize();const toCam=new T.Vector3(-209-c.x,0,-476-c.z);if(N.dot(toCam)<0)N.negate();
 const cv=(w,h,f)=>{const k=document.createElement('canvas');k.width=w;k.height=h;f(k.getContext('2d'),w,h);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return t};
 const font="'Arial Black','Liberation Sans','DejaVu Sans',sans-serif";
 const tp=cv(256,1200,(g,w,h)=>{g.fillStyle='#b23a1e';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='900 150px '+font;g.textAlign='center';g.textBaseline='middle';[...'MOOROOKA'].forEach((ch,i)=>g.fillText(ch,w/2,85+i*147))});
 const pm=new T.Mesh(new T.PlaneGeometry(1.75,(Math.max(...ys)-Math.min(...ys))+.5),new T.MeshStandardMaterial({map:tp,roughness:.8,emissiveMap:tp,emissive:0xffffff,emissiveIntensity:0}));pm.position.copy(c).addScaledVector(N,.09);pm.position.y=(Math.max(...ys)+Math.min(...ys))/2;pm.lookAt(pm.position.clone().add(N));S.add(pm);window.__pyl=pm;
 // the vet's sign, bigger and turned a little to the road, its board left blank
 const mk=(sc,turn,off=[0,0])=>{if(window.__sign){S.remove(__sign)}const G=new T.Group(),wh=new T.MeshStandardMaterial({color:'#f4f3ee',roughness:.7,emissive:'#fff1d6',emissiveIntensity:0}),po=new T.MeshStandardMaterial({color:'#aab0b3',roughness:.7});
  const box=(w,h,d,x,y,z,m)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;q.userData.shd=1;G.add(q);return q};
  box(.2,5.9,.34,-2.4,2.65,0,po);box(.2,5.9,.34,2.4,2.65,0,po);box(4.7,1.75,.3,0,4.55,0,wh);box(4.7,3.25,.3,0,1.9,0,wh);
  const tv=cv(1280,470,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#17703a';const y=h/2;g.fillRect(150,y-36,210,72);g.fillRect(219,y-105,72,210);g.font='900 360px '+font;g.textBaseline='middle';g.textAlign='left';g.fillText('Vet',440,y+18)});
  const top=new T.Mesh(new T.PlaneGeometry(4.6,1.69),new T.MeshBasicMaterial({map:tv,transparent:true}));top.position.set(0,4.55,.17);top.userData.top=1;G.add(top);
  const yaw=Math.atan2(.99,.14)+turn;G.rotation.y=yaw;G.scale.setScalar(sc);G.position.set(-223.1+off[0],36.65,-461.8+off[1]);S.add(G);G.updateMatrixWorld(true);window.__sign=G;window.__signM=wh;
  // corners of the blank board: top left, top right, bottom right, bottom left
  window.__board=[[-2.35,3.525],[2.35,3.525],[2.35,.275],[-2.35,.275]].map(([x,y])=>new T.Vector3(x,y,.16).applyMatrix4(G.matrixWorld))};
 window.mkSign=mk;
 window.project=(v,W,H)=>{const q=v.clone().project(__C);return[(q.x+1)/2*W,(1-q.y)/2*H]};
 const inner=window.shotA;window.shotB=(v,f,W,H,look,o={})=>{const n=look==='night';__pyl.material.emissiveIntensity=n?.75:0;__signM.emissiveIntensity=n?.62:0;const u=inner(v,f,W,H,look,{...o,hide:q=>__hideAlways.has(q)||(o.hide&&o.hide(q))});return u};
 // cars and people drawn by the game are left out: the page adds its own traffic
 LOOKS.dusk={t:720,sun:[-.72,.34,-.55],c:'#ffa468',i:3.1,sky:'#b3a2ea',gr:'#7a5a70',h:1.35};LOOKS.dawn.c='#ffd0a0';LOOKS.dawn.h=1.35;LOOKS.day.h=1.45;
window.__built=1;
});
const w=await p.evaluate(()=>{const S=__S;mkSign(1.24,.42,[.95,-.55]);window.mat=(x,y,z,h)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,h,0,'YXZ')),new THREE.Vector3(1,1,1)).elements.slice();window.away=()=>BS.town.traffic.cars.forEach(c=>{const m=mat(0,-900,0,0);c.parts.setMatrix(0,m);c.spin?.at?.(m,0)});
 // the low wall along the vet's frontage: found by looking at it, then every corner of it moved out of sight
 aim(V0,48,1300,560);const rc=new THREE.Raycaster();const hit=(x,y)=>{rc.setFromCamera(new THREE.Vector2(x/1300*2-1,1-y/560*2),__C);return rc.intersectObjects(S.children.filter(o=>o.visible&&o!==__sign),true).filter(h=>h.object.visible&&h.object.geometry.attributes.position.count>5000&&h.object.geometry.attributes.position.count<40000)[0]};
 const h1=hit(1000,390),h2=hit(1130,440)||hit(1100,425);const o=[h1,h2].map(h=>h&&[h.object.uuid.slice(0,4),h.object.parent.name,h.point.toArray().map(v=>+v.toFixed(2)),h.object.geometry.attributes.position.count]);
 const M=h1.object,A=M.geometry.attributes.position,a=[h1.point.x,h1.point.z],n=new Set();const V=__C.position.constructor;let b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];
 // joined pieces: grow from the triangle that was hit, by shared places
 const key=i=>[A.getX(i),A.getY(i),A.getZ(i)].map(v=>v.toFixed(2)).join();const by=new Map(),I=M.geometry.index,N=I?I.count:A.count,ix=i=>I?I.getX(i):i;for(let t=0;t<N;t+=3)for(let k=0;k<3;k++){const q=key(ix(t+k));if(!by.has(q))by.set(q,[]);by.get(q).push(t)}
 const seen=new Set(),st=[h1.faceIndex*3];while(st.length){const t=st.pop();if(seen.has(t))continue;seen.add(t);for(let k=0;k<3;k++){const i=ix(t+k);n.add(i);const p=[A.getX(i),A.getY(i),A.getZ(i)];for(let q=0;q<3;q++){b[q]=Math.min(b[q],p[q]);b[q+3]=Math.max(b[q+3],p[q])}for(const u of by.get(key(i)))st.push(u)}}
 o.push(b.map(v=>+v.toFixed(2)),n.size,seen.size);
 if(b[3]-b[0]<12&&b[5]-b[2]<30){n.forEach(i=>A.setXYZ(i,0,-900,0));A.needsUpdate=true;o.push('gone')}return o});console.log(JSON.stringify(w));
console.log(JSON.stringify(await p.evaluate(()=>{const S=__S;aim(V0,48,1300,560);const rc=new THREE.Raycaster();const out=[];
 // whatever of the old sign still stands inside a small box round it (posts, panels), whichever piece it was made in
 const box=[-224.6,36.3,-464.6,-222.2,43.2,-459.2];S.children.forEach(g=>{if(g===__sign||g.name!=='guest')return;g.traverse(q=>{if(!q.isMesh||q.isInstancedMesh)return;const A=q.geometry.attributes.position,I=q.geometry.index,N=I?I.count:A.count;if(!A||!A.array)return;const e=q.matrixWorld.elements;if(Math.abs(e[12])+Math.abs(e[14])>.01)return;const kill=new Set();for(let t=0;t<N;t+=3){let all=true;const v=[];for(let k=0;k<3;k++){const i=I?I.getX(t+k):t+k;v.push(i);const x=A.getX(i),y=A.getY(i),z=A.getZ(i);if(x<box[0]||x>box[3]||y<box[1]-1||y>box[4]||z<box[2]||z>box[5]){all=false;break}}if(all)v.forEach(i=>kill.add(i))}if(kill.size){kill.forEach(i=>A.setXYZ(i,0,-900,0));A.needsUpdate=true;out.push([A.count,kill.size])}})});
 const i=window.shotA;window.shotD=(v,f,W,H,l,o)=>{__pyl.material.emissiveIntensity=.35;__signM.emissive.set('#ffdcb8');__signM.emissiveIntensity=.52;return i(v,f,W,H,l,{...o,hide:q=>__hideAlways.has(q)})};return out})));

if(process.env.ONLY!=='menu'){
// the cars and the bus first: after a while the game swaps to a lighter town, and they go with the old one
const meta={};for(const[n,pick]of[['c0','0'],['c1','1'],['c2','2'],['bus','bus']])for(const[w,x,y,z,h]of n==='bus'?[['a',-214.2,36.56,-455,-3.06],['d',-202.2,36.75,-455,.19]]:[['a',-214.2,36.56,-457,-3.06],['d',-202.4,36.7,-457,.19]]){
 const r=await p.evaluate(([pick,x,y,z,h])=>{const S=__S,tr=BS.town.traffic,c=pick==='bus'?tr.bus:tr.cars.filter(q=>!q.bus)[+pick],put=m=>{c.parts.setMatrix(0,m);c.spin?.at?.(m,0)};away();const was=new Map();S.traverse(q=>was.set(q,q.matrix.elements.join()));put(mat(-216,37,-452,3.2));const g=new Set();S.traverse(q=>{if(was.get(q)!==q.matrix.elements.join())g.add(q)});
  const u=shotB(V0,48,3900,1680,'day',{alpha:true,after:()=>{away();put(mat(x,y+.05,z,h))},hide:q=>q.isMesh&&!g.has(q)});return[u,project(new __C.position.constructor(x,y,z),1,1),g.size]},[pick,x,y,z,h]);save(n+w+'.png',r[0]);meta[n+w]=r[1];console.log(n+w,r[2]?'':'NOTHING THERE')}
const inf=await p.evaluate(()=>{aim(V0,48,2600,1120);const pr=(x,y,z)=>{const v=new __C.position.constructor(x,y,z),d=v.clone().sub(__C.position).length();return[...project(v,1,1),d].map(q=>+q.toFixed(4))};
 const yAt=z=>z<-455?36.53:z<-450?36.68:36.68+(z+450)*.047;
 const app=[[-201,-407],[-203.3,-413.7],[-206.7,-423.2],[-210.2,-435],[-212.2,-442],[-213.8,-452],[-214.4,-460],[-214.5,-465],[-214.5,-468.5],[-214.5,-471.5]].map(([x,z])=>[x,z,...pr(x,yAt(z),z)]);
 const dep=[[-204.9,-471],[-204.5,-468.5],[-203.9,-465],[-202.9,-460],[-201.6,-452],[-199.8,-442.6],[-198,-431.5],[-196,-417.3],[-194,-405]].map(([x,z])=>[x,z,...pr(x,yAt(z),z)]);
 return{board:__board.map(v=>project(v,1,1).map(q=>+q.toFixed(5))),app,dep,}});
fs.writeFileSync(OUT+'/info.json',JSON.stringify({...inf,cars:meta}));
for(const k of ['night','day','dawn','dusk']){save('s-'+k+'.png',await p.evaluate(k=>(k==='dusk'?shotD:shotB)(V0,48,5200,2240,k,{alpha:true,after:()=>away()}),k));console.log(k)}
}
// Moorooka in 3D, from the footpath with your eyes 1.75 m up (Ash, 24 December 2026: "use a better img, 1st person ground view"): m is the menu's, across from
// Moorooka Square's corner; r is the home page's, walking up the shops on Beaudesert Road
// (the shops are dark at night, so the page shows the one at dusk). ONLY=menu takes just these
const VIEWS=process.env.VIEWS?JSON.parse(process.env.VIEWS):[{n:'m',x:-206,z:-440,tx:-221,tz:-425,pitch:.13,fov:66,W:1440,H:848},{n:'r',x:-130.6,z:-259.2,tx:-98,tz:-194,pitch:.03,fov:60,W:2000,H:1200,at:[-112,-224],sun:[-.75,.5,-.15],skies:['day','dawn','dusk']}];
for(const q of VIEWS)for(const k of process.env.SKIES?process.env.SKIES.split(','):q.skies||['day','dawn','dusk','night']){
 save(`${q.n}-${k}.png`,await p.evaluate(([q,k])=>{const v=[q.x,BS.town.model.groundAt(q.x,q.z)+1.75,q.z,Math.atan2(q.x-q.tx,q.z-q.tz),q.pitch];return(k==='dusk'?shotD:shotB)(v,q.fov,q.W,q.H,k,{alpha:true,at:q.at,sun:q.sun,after:()=>away(),hide:o=>o===__sign||__sign.children.includes(o)})},[q,k]));console.log(q.n,k)}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
