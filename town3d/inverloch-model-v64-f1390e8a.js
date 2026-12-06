var InverlochModel=function(hn){"use strict";var mv=Object.defineProperty;var Mv=(hn,ei,yi)=>ei in hn?mv(hn,ei,{enumerable:!0,configurable:!0,writable:!0,value:yi}):hn[ei]=yi;var G=(hn,ei,yi)=>Mv(hn,typeof ei!="symbol"?ei+"":ei,yi);const ei='.inv-label{position:absolute;left:0;top:0;pointer-events:auto;font:600 12px/1 Space Grotesk,system-ui,sans-serif;padding:6px 10px;border-radius:999px;background:#0c1c24e6;color:#fff;border:1px solid rgba(255,255,255,.2);white-space:nowrap;cursor:pointer;will-change:transform}.inv-label:after{content:"";position:absolute;left:50%;bottom:-8px;width:1px;height:8px;background:#ffffffbf}.inv-label:hover{background:#0b7d9c}.inv-label--nature{background:#183826eb}.inv-label--nature:hover{background:#2c7a4b}.inv-label--water{background:none;border-color:transparent;color:#f1fbff;font-style:italic;font-weight:500;font-size:13px;letter-spacing:.1em;text-shadow:0 1px 2px rgba(0,35,60,.95),0 0 8px rgba(0,35,60,.7)}.inv-label--water:after{display:none}.inv-label--water:hover{background:#0c1c2499}.inv-range{-moz-appearance:none;appearance:none;-webkit-appearance:none;height:28px;background:transparent;cursor:pointer}.inv-range::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,#d8c79a,#58c7bb 45%,#1b6f9a)}.inv-range::-moz-range-track{height:6px;border-radius:3px;background:linear-gradient(90deg,#d8c79a,#58c7bb 45%,#1b6f9a)}.inv-range::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;margin-top:-6px;border-radius:50%;background:#fff;border:2px solid #0b3a4d}.inv-range::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#fff;border:2px solid #0b3a4d}.inv-range:focus-visible{outline:2px solid #ffd200;outline-offset:4px;border-radius:4px}';/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const yi="187",ni={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Si={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Xf=0,Xc=1,Kf=2,os=1,Qf=2,Qs=3,Gn=0,qe=1,ye=2,as=0,Zs=1,fa=2,Kc=3,Qc=4,Zf=5,ls=100,qf=101,Jf=102,$f=103,t0=104,e0=200,n0=201,i0=202,s0=203,Zc=204,qc=205,r0=206,o0=207,a0=208,l0=209,c0=210,h0=211,u0=212,d0=213,f0=214,pa=0,ma=1,Ma=2,qs=3,ga=4,xa=5,wa=6,va=7,Fr=0,p0=1,m0=2,ii=0,Jc=1,$c=2,th=3,eh=4,nh=5,ih=6,ya=7,sh=300,cs=301,Js=302,Sa=303,La=304,$s=1e3,jn=1001,_a=1002,Fe=1003,M0=1004,kr=1005,Re=1006,Ta=1007,bn=1008,un=1009,rh=1010,oh=1011,tr=1012,Ea=1013,Hn=1014,An=1015,Dn=1016,Ca=1017,ba=1018,Gi=1020,ah=35902,lh=35899,ch=1021,hh=1022,Wn=1023,Li=1026,si=1027,Br=1028,Aa=1029,_i=1030,Da=1031,Na=1033,Gr=33776,jr=33777,Hr=33778,Wr=33779,Ra=35840,Ia=35841,Pa=35842,Ua=35843,Oa=36196,za=37492,Fa=37496,ka=37488,Ba=37489,Vr=37490,Ga=37491,ja=37808,Ha=37809,Wa=37810,Va=37811,Ya=37812,Xa=37813,Ka=37814,Qa=37815,Za=37816,qa=37817,Ja=37818,$a=37819,tl=37820,el=37821,nl=36492,il=36494,sl=36495,rl=36283,ol=36284,Yr=36285,al=36286,g0=3200,hs=0,x0=1,Ti="",ke="srgb",Xr="srgb-linear",Kr="linear",pe="srgb",ll=7680,w0=519,v0=512,y0=513,S0=514,uh=515,L0=516,_0=517,dh=518,fh=519,T0=35044,ji=35048,ph="300 es",Nn=2e3,er=2001;function E0(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function nr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function C0(){const i=nr("canvas");return i.style.display="block",i}const mh={};function Mh(...i){const t="THREE."+i.shift();console.log(t,...i)}function gh(i){const t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ht(...i){i=gh(i);const t="THREE."+i.shift();{const e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function le(...i){i=gh(i);const t="THREE."+i.shift();{const e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Qr(...i){const t=i.join(" ");t in mh||(mh[t]=!0,Ht(...i))}function b0(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}const A0={[pa]:pa,[Ma]:wa,[ga]:ga,[qs]:xa,[ma]:ma,[wa]:Ma,[va]:va,[xa]:qs};class Ei{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const s=n[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const Je=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let xh=1234567;const ir=Math.PI/180,sr=180/Math.PI;function us(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Je[i&255]+Je[i>>8&255]+Je[i>>16&255]+Je[i>>24&255]+"-"+Je[t&255]+Je[t>>8&255]+"-"+Je[t>>16&15|64]+Je[t>>24&255]+"-"+Je[e&63|128]+Je[e>>8&255]+"-"+Je[e>>16&255]+Je[e>>24&255]+Je[n&255]+Je[n>>8&255]+Je[n>>16&255]+Je[n>>24&255]).toLowerCase()}function $t(i,t,e){return Math.max(t,Math.min(e,i))}function cl(i,t){return(i%t+t)%t}function D0(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function N0(i,t,e){return i!==t?(e-i)/(t-i):0}function rr(i,t,e){return(1-e)*i+e*t}function R0(i,t,e,n){return rr(i,t,1-Math.exp(-e*n))}function I0(i,t=1){return t-Math.abs(cl(i,t*2)-t)}function P0(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function U0(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function O0(i,t){return i+Math.floor(Math.random()*(t-i+1))}function z0(i,t){return i+Math.random()*(t-i)}function F0(i){return i*(.5-Math.random())}function k0(i){i!==void 0&&(xh=i);let t=xh+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function B0(i){return i*ir}function G0(i){return i*sr}function j0(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function H0(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function wh(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function W0(i,t,e,n,s){const r=Math.cos,o=Math.sin,a=r(e/2),l=o(e/2),c=r((t+n)/2),h=o((t+n)/2),u=r((t-n)/2),d=o((t-n)/2),f=r((n-t)/2),p=o((n-t)/2);switch(s){case"XYX":i.set(a*h,l*u,l*d,a*c);break;case"YZY":i.set(l*d,a*h,l*u,a*c);break;case"ZXZ":i.set(l*u,l*d,a*h,a*c);break;case"XZX":i.set(a*h,l*p,l*f,a*c);break;case"YXY":i.set(l*f,a*h,l*p,a*c);break;case"ZYZ":i.set(l*p,l*f,a*h,a*c);break;default:Ht("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function hl(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function vh(i,t){if(t.constructor===Float32Array)return i;const e=hl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function yh(i,t){if(t.constructor===Float32Array)return i;const e=hl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}const ne={DEG2RAD:ir,RAD2DEG:sr,generateUUID:us,clamp:$t,euclideanModulo:cl,mapLinear:D0,inverseLerp:N0,lerp:rr,damp:R0,pingpong:I0,smoothstep:P0,smootherstep:U0,randInt:O0,randFloat:z0,randFloatSpread:F0,seededRandom:k0,degToRad:B0,radToDeg:G0,isPowerOfTwo:j0,ceilPowerOfTwo:H0,floorPowerOfTwo:wh,setQuaternionFromProperEuler:W0,normalize:yh,denormalize:vh},Bc=class Bc{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=$t(this.x,t.x,e.x),this.y=$t(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=$t(this.x,t,e),this.y=$t(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar($t(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos($t(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Bc.prototype.isVector2=!0;let Ct=Bc;class vn{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[o+0],f=r[o+1],p=r[o+2],M=r[o+3];if(u!==M||l!==d||c!==f||h!==p){let m=l*d+c*f+h*p+u*M;m<0&&(d=-d,f=-f,p=-p,M=-M,m=-m);let g=1-a;if(m<.9995){const w=Math.acos(m),x=Math.sin(w);g=Math.sin(g*w)/x,a=Math.sin(a*w)/x,l=l*g+d*a,c=c*g+f*a,h=h*g+p*a,u=u*g+M*a}else{l=l*g+d*a,c=c*g+f*a,h=h*g+p*a,u=u*g+M*a;const w=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=w,c*=w,h*=w,u*=w}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,o){const a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[o],d=r[o+1],f=r[o+2],p=r[o+3];return t[e]=a*p+h*u+l*f-c*d,t[e+1]=l*p+h*d+c*u-a*f,t[e+2]=c*p+h*f+a*d-l*u,t[e+3]=h*p-a*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),u=a(r/2),d=l(n/2),f=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"YZX":this._x=d*h*u+c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u-d*f*p;break;case"XZY":this._x=d*h*u-c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u+d*f*p;break;default:Ht("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+a+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(n>a&&n>u){const f=2*Math.sqrt(1+n-a-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>u){const f=2*Math.sqrt(1+a-n-u);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-n-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs($t(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let l=1-e;if(a<.9995){const c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Gc=class Gc{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Sh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Sh.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),h=2*(a*e-r*s),u=2*(r*n-o*e);return this.x=e+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=$t(this.x,t.x,e.x),this.y=$t(this.y,t.y,e.y),this.z=$t(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=$t(this.x,t,e),this.y=$t(this.y,t,e),this.z=$t(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar($t(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ul.copy(this).projectOnVector(t),this.sub(ul)}reflect(t){return this.sub(ul.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos($t(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Gc.prototype.isVector3=!0;let K=Gc;const ul=new K,Sh=new vn,jc=class jc{constructor(t,e,n,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){const h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],p=n[8],M=s[0],m=s[3],g=s[6],w=s[1],x=s[4],v=s[7],L=s[2],_=s[5],y=s[8];return r[0]=o*M+a*w+l*L,r[3]=o*m+a*x+l*_,r[6]=o*g+a*v+l*y,r[1]=c*M+h*w+u*L,r[4]=c*m+h*x+u*_,r[7]=c*g+h*v+u*y,r[2]=d*M+f*w+p*L,r[5]=d*m+f*x+p*_,r[8]=d*g+f*v+p*y,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,d=a*l-h*r,f=c*r-o*l,p=e*u+n*d+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const M=1/p;return t[0]=u*M,t[1]=(s*c-h*n)*M,t[2]=(a*n-s*o)*M,t[3]=d*M,t[4]=(h*e-s*l)*M,t[5]=(s*r-a*e)*M,t[6]=f*M,t[7]=(n*l-c*e)*M,t[8]=(o*e-n*r)*M,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return Qr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(dl.makeScale(t,e)),this}rotate(t){return Qr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(dl.makeRotation(-t)),this}translate(t,e){return Qr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(dl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};jc.prototype.isMatrix3=!0;let Vt=jc;const dl=new Vt,Lh=new Vt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),_h=new Vt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function V0(){const i={enabled:!0,workingColorSpace:Xr,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===pe&&(s.r=ri(s.r),s.g=ri(s.g),s.b=ri(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===pe&&(s.r=ds(s.r),s.g=ds(s.g),s.b=ds(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ti?Kr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Xr]:{primaries:t,whitePoint:n,transfer:Kr,toXYZ:Lh,fromXYZ:_h,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:ke},outputColorSpaceConfig:{drawingBufferColorSpace:ke}},[ke]:{primaries:t,whitePoint:n,transfer:pe,toXYZ:Lh,fromXYZ:_h,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:ke}}}),i}const re=V0();function ri(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ds(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let fs;class Y0{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{fs===void 0&&(fs=nr("canvas")),fs.width=t.width,fs.height=t.height;const s=fs.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=fs}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=nr("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=ri(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(ri(e[n]/255)*255):e[n]=ri(e[n]);return{data:e,width:t.width,height:t.height}}else return Ht("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let X0=0;class Zr{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:X0++}),this.uuid=us(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(fl(s[o].image)):r.push(fl(s[o]))}else r=fl(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function fl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Y0.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ht("Texture: Unable to serialize Texture."),{})}let K0=0;const pl=new K;class Ee extends Ei{constructor(t=Ee.DEFAULT_IMAGE,e=Ee.DEFAULT_MAPPING,n=jn,s=jn,r=Re,o=bn,a=Wn,l=un,c=Ee.DEFAULT_ANISOTROPY,h=Ti){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:K0++}),this.uuid=us(),this.name="",this.source=new Zr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Ct(0,0),this.repeat=new Ct(1,1),this.center=new Ct(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Vt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(pl).x}get height(){return this.source.getSize(pl).y}get depth(){return this.source.getSize(pl).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const n=t[e];if(n===void 0){Ht(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){Ht(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==sh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case $s:t.x=t.x-Math.floor(t.x);break;case jn:t.x=t.x<0?0:1;break;case _a:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case $s:t.y=t.y-Math.floor(t.y);break;case jn:t.y=t.y<0?0:1;break;case _a:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ee.DEFAULT_IMAGE=null,Ee.DEFAULT_MAPPING=sh,Ee.DEFAULT_ANISOTROPY=1;const Hc=class Hc{constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],p=l[9],M=l[2],m=l[6],g=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-M)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+M)<.1&&Math.abs(p+m)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const x=(c+1)/2,v=(f+1)/2,L=(g+1)/2,_=(h+d)/4,y=(u+M)/4,S=(p+m)/4;return x>v&&x>L?x<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(x),s=_/n,r=y/n):v>L?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=_/s,r=S/s):L<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(L),n=y/r,s=S/r),this.set(n,s,r,e),this}let w=Math.sqrt((m-p)*(m-p)+(u-M)*(u-M)+(d-h)*(d-h));return Math.abs(w)<.001&&(w=1),this.x=(m-p)/w,this.y=(u-M)/w,this.z=(d-h)/w,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=$t(this.x,t.x,e.x),this.y=$t(this.y,t.y,e.y),this.z=$t(this.z,t.z,e.z),this.w=$t(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=$t(this.x,t,e),this.y=$t(this.y,t,e),this.z=$t(this.z,t,e),this.w=$t(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar($t(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Hc.prototype.isVector4=!0;let ge=Hc;class Q0 extends Ei{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Re,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ge(0,0,t,e),this.scissorTest=!1,this.viewport=new ge(0,0,t,e),this.textures=[];const s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Ee({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){const e={minFilter:Re,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new Zr(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class yn extends Q0{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Th extends Ee{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Fe,this.minFilter=Fe,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Z0 extends Ee{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Fe,this.minFilter=Fe,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}const ha=class ha{constructor(t,e,n,s,r,o,a,l,c,h,u,d,f,p,M,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,h,u,d,f,p,M,m)}set(t,e,n,s,r,o,a,l,c,h,u,d,f,p,M,m){const g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=M,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ha().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const e=this.elements,n=t.elements,s=1/ps.setFromMatrixColumn(t,0).length(),r=1/ps.setFromMatrixColumn(t,1).length(),o=1/ps.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const d=o*h,f=o*u,p=a*h,M=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+p*c,e[5]=d-M*c,e[9]=-a*l,e[2]=M-d*c,e[6]=p+f*c,e[10]=o*l}else if(t.order==="YXZ"){const d=l*h,f=l*u,p=c*h,M=c*u;e[0]=d+M*a,e[4]=p*a-f,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=f*a-p,e[6]=M+d*a,e[10]=o*l}else if(t.order==="ZXY"){const d=l*h,f=l*u,p=c*h,M=c*u;e[0]=d-M*a,e[4]=-o*u,e[8]=p+f*a,e[1]=f+p*a,e[5]=o*h,e[9]=M-d*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){const d=o*h,f=o*u,p=a*h,M=a*u;e[0]=l*h,e[4]=p*c-f,e[8]=d*c+M,e[1]=l*u,e[5]=M*c+d,e[9]=f*c-p,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){const d=o*l,f=o*c,p=a*l,M=a*c;e[0]=l*h,e[4]=M-d*u,e[8]=p*u+f,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=f*u+p,e[10]=d-M*u}else if(t.order==="XZY"){const d=o*l,f=o*c,p=a*l,M=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+M,e[5]=o*h,e[9]=f*u-p,e[2]=p*u-f,e[6]=a*h,e[10]=M*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(q0,t,J0)}lookAt(t,e,n){const s=this.elements;return dn.subVectors(t,e),dn.lengthSq()===0&&(dn.z=1),dn.normalize(),Ci.crossVectors(n,dn),Ci.lengthSq()===0&&(Math.abs(n.z)===1?dn.x+=1e-4:dn.z+=1e-4,dn.normalize(),Ci.crossVectors(n,dn)),Ci.normalize(),qr.crossVectors(dn,Ci),s[0]=Ci.x,s[4]=qr.x,s[8]=dn.x,s[1]=Ci.y,s[5]=qr.y,s[9]=dn.y,s[2]=Ci.z,s[6]=qr.z,s[10]=dn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],p=n[2],M=n[6],m=n[10],g=n[14],w=n[3],x=n[7],v=n[11],L=n[15],_=s[0],y=s[4],S=s[8],E=s[12],T=s[1],C=s[5],R=s[9],O=s[13],A=s[2],U=s[6],N=s[10],P=s[14],j=s[3],z=s[7],Q=s[11],et=s[15];return r[0]=o*_+a*T+l*A+c*j,r[4]=o*y+a*C+l*U+c*z,r[8]=o*S+a*R+l*N+c*Q,r[12]=o*E+a*O+l*P+c*et,r[1]=h*_+u*T+d*A+f*j,r[5]=h*y+u*C+d*U+f*z,r[9]=h*S+u*R+d*N+f*Q,r[13]=h*E+u*O+d*P+f*et,r[2]=p*_+M*T+m*A+g*j,r[6]=p*y+M*C+m*U+g*z,r[10]=p*S+M*R+m*N+g*Q,r[14]=p*E+M*O+m*P+g*et,r[3]=w*_+x*T+v*A+L*j,r[7]=w*y+x*C+v*U+L*z,r[11]=w*S+x*R+v*N+L*Q,r[15]=w*E+x*O+v*P+L*et,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],p=t[3],M=t[7],m=t[11],g=t[15],w=l*f-c*d,x=a*f-c*u,v=a*d-l*u,L=o*f-c*h,_=o*d-l*h,y=o*u-a*h;return e*(M*w-m*x+g*v)-n*(p*w-m*L+g*_)+s*(p*x-M*L+g*y)-r*(p*v-M*_+m*y)}determinantAffine(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],o=t[5],a=t[9],l=t[2],c=t[6],h=t[10];return e*(o*h-a*c)-n*(r*h-a*l)+s*(r*c-o*l)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],p=t[12],M=t[13],m=t[14],g=t[15],w=e*a-n*o,x=e*l-s*o,v=e*c-r*o,L=n*l-s*a,_=n*c-r*a,y=s*c-r*l,S=h*M-u*p,E=h*m-d*p,T=h*g-f*p,C=u*m-d*M,R=u*g-f*M,O=d*g-f*m,A=w*O-x*R+v*C+L*T-_*E+y*S;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const U=1/A;return t[0]=(a*O-l*R+c*C)*U,t[1]=(s*R-n*O-r*C)*U,t[2]=(M*y-m*_+g*L)*U,t[3]=(d*_-u*y-f*L)*U,t[4]=(l*T-o*O-c*E)*U,t[5]=(e*O-s*T+r*E)*U,t[6]=(m*v-p*y-g*x)*U,t[7]=(h*y-d*v+f*x)*U,t[8]=(o*R-a*T+c*S)*U,t[9]=(n*T-e*R-r*S)*U,t[10]=(p*_-M*v+g*w)*U,t[11]=(u*v-h*_-f*w)*U,t[12]=(a*E-o*C-l*S)*U,t[13]=(e*C-n*E+s*S)*U,t[14]=(M*x-p*L-m*w)*U,t[15]=(h*L-u*x+d*w)*U,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,u=a+a,d=r*c,f=r*h,p=r*u,M=o*h,m=o*u,g=a*u,w=l*c,x=l*h,v=l*u,L=n.x,_=n.y,y=n.z;return s[0]=(1-(M+g))*L,s[1]=(f+v)*L,s[2]=(p-x)*L,s[3]=0,s[4]=(f-v)*_,s[5]=(1-(d+g))*_,s[6]=(m+w)*_,s[7]=0,s[8]=(p+x)*y,s[9]=(m-w)*y,s[10]=(1-(d+M))*y,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];const r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=ps.set(s[0],s[1],s[2]).length();const a=ps.set(s[4],s[5],s[6]).length(),l=ps.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Rn.copy(this);const c=1/o,h=1/a,u=1/l;return Rn.elements[0]*=c,Rn.elements[1]*=c,Rn.elements[2]*=c,Rn.elements[4]*=h,Rn.elements[5]*=h,Rn.elements[6]*=h,Rn.elements[8]*=u,Rn.elements[9]*=u,Rn.elements[10]*=u,e.setFromRotationMatrix(Rn),n.x=o,n.y=a,n.z=l,this}makePerspective(t,e,n,s,r,o,a=Nn,l=!1){const c=this.elements,h=2*r/(e-t),u=2*r/(n-s),d=(e+t)/(e-t),f=(n+s)/(n-s);let p,M;if(l)p=r/(o-r),M=o*r/(o-r);else if(a===Nn)p=-(o+r)/(o-r),M=-2*o*r/(o-r);else if(a===er)p=-o/(o-r),M=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=M,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Nn,l=!1){const c=this.elements,h=2/(e-t),u=2/(n-s),d=-(e+t)/(e-t),f=-(n+s)/(n-s);let p,M;if(l)p=1/(o-r),M=o/(o-r);else if(a===Nn)p=-2/(o-r),M=-(o+r)/(o-r);else if(a===er)p=-1/(o-r),M=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=M,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};ha.prototype.isMatrix4=!0;let qt=ha;const ps=new K,Rn=new qt,q0=new K(0,0,0),J0=new K(1,1,1),Ci=new K,qr=new K,dn=new K,Eh=new qt,Ch=new vn;class Sn{constructor(t=0,e=0,n=0,s=Sn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin($t(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-$t(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin($t(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-$t(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin($t(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-$t(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Ht("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Eh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Eh,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ch.setFromEuler(this),this.setFromQuaternion(Ch,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Sn.DEFAULT_ORDER="XYZ";class ml{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let $0=0;const bh=new K,ms=new vn,oi=new qt,Jr=new K,or=new K,tp=new K,ep=new vn,Ah=new K(1,0,0),Dh=new K(0,1,0),Nh=new K(0,0,1),Rh={type:"added"},np={type:"removed"},Ms={type:"childadded",child:null},Ml={type:"childremoved",child:null};class He extends Ei{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:$0++}),this.uuid=us(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=He.DEFAULT_UP.clone();const t=new K,e=new Sn,n=new vn,s=new K(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new qt},normalMatrix:{value:new Vt}}),this.matrix=new qt,this.matrixWorld=new qt,this.matrixAutoUpdate=He.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=He.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ml,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ms.setFromAxisAngle(t,e),this.quaternion.multiply(ms),this}rotateOnWorldAxis(t,e){return ms.setFromAxisAngle(t,e),this.quaternion.premultiply(ms),this}rotateX(t){return this.rotateOnAxis(Ah,t)}rotateY(t){return this.rotateOnAxis(Dh,t)}rotateZ(t){return this.rotateOnAxis(Nh,t)}translateOnAxis(t,e){return bh.copy(t).applyQuaternion(this.quaternion),this.position.add(bh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Ah,t)}translateY(t){return this.translateOnAxis(Dh,t)}translateZ(t){return this.translateOnAxis(Nh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(oi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Jr.copy(t):Jr.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),or.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?oi.lookAt(or,Jr,this.up):oi.lookAt(Jr,or,this.up),this.quaternion.setFromRotationMatrix(oi),s&&(oi.extractRotation(s.matrixWorld),ms.setFromRotationMatrix(oi),this.quaternion.premultiply(ms.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(le("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Rh),Ms.child=t,this.dispatchEvent(Ms),Ms.child=null):le("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(np),Ml.child=t,this.dispatchEvent(Ml),Ml.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),oi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),oi.multiply(t.parent.matrixWorld)),t.applyMatrix4(oi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Rh),Ms.child=t,this.dispatchEvent(Ms),Ms.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(or,t,tp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(or,ep,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){const s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){const r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){const a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),d=o(t.skeletons),f=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){const l=[];for(const c in a){const h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}He.DEFAULT_UP=new K(0,1,0),He.DEFAULT_MATRIX_AUTO_UPDATE=!0,He.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class $e extends He{constructor(){super(),this.isGroup=!0,this.type="Group"}}const ip={type:"move"};class gl{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new $e,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new $e,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new K,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new K),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new $e,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new K,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new K,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(const M of t.hand.values()){const m=e.getJointPose(M,n),g=this._getHandJoint(c,M);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(ip)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new $e;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const Ih={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},bi={h:0,s:0,l:0},$r={h:0,s:0,l:0};function xl(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<.16666666666666666?i+(t-i)*6*e:e<.5?t:e<.6666666666666666?i+(t-i)*6*(.6666666666666666-e):i}class Dt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ke){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,re.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=re.workingColorSpace){return this.r=t,this.g=e,this.b=n,re.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=re.workingColorSpace){if(t=cl(t,1),e=$t(e,0,1),n=$t(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=xl(o,r,t+.3333333333333333),this.g=xl(o,r,t),this.b=xl(o,r,t-.3333333333333333)}return re.colorSpaceToWorking(this,s),this}setStyle(t,e=ke){function n(r){r!==void 0&&parseFloat(r)<1&&Ht("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Ht("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);Ht("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ke){const n=Ih[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Ht("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ri(t.r),this.g=ri(t.g),this.b=ri(t.b),this}copyLinearToSRGB(t){return this.r=ds(t.r),this.g=ds(t.g),this.b=ds(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ke){return re.workingToColorSpace(tn.copy(this),t),Math.round($t(tn.r*255,0,255))*65536+Math.round($t(tn.g*255,0,255))*256+Math.round($t(tn.b*255,0,255))}getHexString(t=ke){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=re.workingColorSpace){re.workingToColorSpace(tn.copy(this),e);const n=tn.r,s=tn.g,r=tn.b,o=Math.max(n,s,r),a=Math.min(n,s,r);let l,c;const h=(a+o)/2;if(a===o)l=0,c=0;else{const u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=re.workingColorSpace){return re.workingToColorSpace(tn.copy(this),e),t.r=tn.r,t.g=tn.g,t.b=tn.b,t}getStyle(t=ke){re.workingToColorSpace(tn.copy(this),t);const e=tn.r,n=tn.g,s=tn.b;return t!==ke?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(bi),this.setHSL(bi.h+t,bi.s+e,bi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(bi),t.getHSL($r);const n=rr(bi.h,$r.h,e),s=rr(bi.s,$r.s,e),r=rr(bi.l,$r.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const tn=new Dt;Dt.NAMES=Ih;class ar extends He{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Sn,this.environmentIntensity=1,this.environmentRotation=new Sn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}}const In=new K,ai=new K,wl=new K,li=new K,gs=new K,xs=new K,Ph=new K,vl=new K,yl=new K,Sl=new K,Ll=new ge,_l=new ge,Tl=new ge;class Pn{constructor(t=new K,e=new K,n=new K){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),In.subVectors(t,e),s.cross(In);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){In.subVectors(s,e),ai.subVectors(n,e),wl.subVectors(t,e);const o=In.dot(In),a=In.dot(ai),l=In.dot(wl),c=ai.dot(ai),h=ai.dot(wl),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;const d=1/u,f=(c*l-a*h)*d,p=(o*h-a*l)*d;return r.set(1-f-p,p,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,li)===null?!1:li.x>=0&&li.y>=0&&li.x+li.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,li)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,li.x),l.addScaledVector(o,li.y),l.addScaledVector(a,li.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return Ll.setScalar(0),_l.setScalar(0),Tl.setScalar(0),Ll.fromBufferAttribute(t,e),_l.fromBufferAttribute(t,n),Tl.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Ll,r.x),o.addScaledVector(_l,r.y),o.addScaledVector(Tl,r.z),o}static isFrontFacing(t,e,n,s){return In.subVectors(n,e),ai.subVectors(t,e),In.cross(ai).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return In.subVectors(this.c,this.b),ai.subVectors(this.a,this.b),In.cross(ai).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(.3333333333333333)}getNormal(t){return Pn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Pn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return Pn.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return Pn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Pn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let o,a;gs.subVectors(s,n),xs.subVectors(r,n),vl.subVectors(t,n);const l=gs.dot(vl),c=xs.dot(vl);if(l<=0&&c<=0)return e.copy(n);yl.subVectors(t,s);const h=gs.dot(yl),u=xs.dot(yl);if(h>=0&&u<=h)return e.copy(s);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),e.copy(n).addScaledVector(gs,o);Sl.subVectors(t,r);const f=gs.dot(Sl),p=xs.dot(Sl);if(p>=0&&f<=p)return e.copy(r);const M=f*c-l*p;if(M<=0&&c>=0&&p<=0)return a=c/(c-p),e.copy(n).addScaledVector(xs,a);const m=h*p-f*u;if(m<=0&&u-h>=0&&f-p>=0)return Ph.subVectors(r,s),a=(u-h)/(u-h+(f-p)),e.copy(s).addScaledVector(Ph,a);const g=1/(m+M+d);return o=M*g,a=d*g,e.copy(n).addScaledVector(gs,o).addScaledVector(xs,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class Ai{constructor(t=new K(1/0,1/0,1/0),e=new K(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Un.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Un.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Un.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Un):Un.fromBufferAttribute(r,o),Un.applyMatrix4(t.matrixWorld),this.expandByPoint(Un);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),to.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),to.copy(n.boundingBox)),to.applyMatrix4(t.matrixWorld),this.union(to)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Un),Un.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(lr),eo.subVectors(this.max,lr),ws.subVectors(t.a,lr),vs.subVectors(t.b,lr),ys.subVectors(t.c,lr),Di.subVectors(vs,ws),Ni.subVectors(ys,vs),Hi.subVectors(ws,ys);let e=[0,-Di.z,Di.y,0,-Ni.z,Ni.y,0,-Hi.z,Hi.y,Di.z,0,-Di.x,Ni.z,0,-Ni.x,Hi.z,0,-Hi.x,-Di.y,Di.x,0,-Ni.y,Ni.x,0,-Hi.y,Hi.x,0];return!El(e,ws,vs,ys,eo)||(e=[1,0,0,0,1,0,0,0,1],!El(e,ws,vs,ys,eo))?!1:(no.crossVectors(Di,Ni),e=[no.x,no.y,no.z],El(e,ws,vs,ys,eo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Un).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Un).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ci[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ci[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ci[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ci[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ci[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ci[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ci[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ci[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ci),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const ci=[new K,new K,new K,new K,new K,new K,new K,new K],Un=new K,to=new Ai,ws=new K,vs=new K,ys=new K,Di=new K,Ni=new K,Hi=new K,lr=new K,eo=new K,no=new K,Wi=new K;function El(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Wi.fromArray(i,r);const a=s.x*Math.abs(Wi.x)+s.y*Math.abs(Wi.y)+s.z*Math.abs(Wi.z),l=t.dot(Wi),c=e.dot(Wi),h=n.dot(Wi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}const hi=sp();function sp(){const i=new ArrayBuffer(4),t=new Float32Array(i),e=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let l=0;l<256;++l){const c=l-127;c<-27?(n[l]=0,n[l|256]=32768,s[l]=24,s[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,s[l]=-c-1,s[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,s[l]=13,s[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,s[l]=24,s[l|256]=24):(n[l]=31744,n[l|256]=64512,s[l]=13,s[l|256]=13)}const r=new Uint32Array(2048),o=new Uint32Array(64),a=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;!(c&8388608);)c<<=1,h-=8388608;c&=-8388609,h+=947912704,r[l]=c|h}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)o[l]=l<<23;o[31]=1199570944,o[32]=2147483648;for(let l=33;l<63;++l)o[l]=2147483648+(l-32<<23);o[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(a[l]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:o,offsetTable:a}}function rp(i){Math.abs(i)>65504&&Ht("DataUtils.toHalfFloat(): Value out of range."),i=$t(i,-65504,65504),hi.floatView[0]=i;const t=hi.uint32View[0],e=t>>23&511;return hi.baseTable[e]+((t&8388607)>>hi.shiftTable[e])}function op(i){const t=i>>10;return hi.uint32View[0]=hi.mantissaTable[hi.offsetTable[t]+(i&1023)]+hi.exponentTable[t],hi.floatView[0]}class Uh{static toHalfFloat(t){return rp(t)}static fromHalfFloat(t){return op(t)}}const Ie=new K,io=new Ct;let ap=0;class Ce extends Ei{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ap++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=T0,this.updateRanges=[],this.gpuType=An,this.version=0,this._normalizationScale=t!==void 0?hl(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)io.fromBufferAttribute(this,e),io.applyMatrix3(t),this.setXY(e,io.x,io.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.applyMatrix3(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.applyMatrix4(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.applyNormalMatrix(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.transformDirection(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):vh(t,this.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):yh(t,this.array)}}class Oh extends Ce{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class zh extends Ce{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class xe extends Ce{constructor(t,e,n){super(new Float32Array(t),e,n)}}const lp=new Ai,cr=new K,Cl=new K;class Vi{constructor(t=new K,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):lp.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;cr.subVectors(t,this.center);const e=cr.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(cr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Cl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(cr.copy(t.center).add(Cl)),this.expandByPoint(cr.copy(t.center).sub(Cl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let cp=0;const Ln=new qt,bl=new He,Ss=new K,fn=new Ai,hr=new Ai,We=new K;class Ae extends Ei{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:cp++}),this.uuid=us(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(E0(t)?zh:Oh)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Vt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Ln.makeRotationFromQuaternion(t),this.applyMatrix4(Ln),this}rotateX(t){return Ln.makeRotationX(t),this.applyMatrix4(Ln),this}rotateY(t){return Ln.makeRotationY(t),this.applyMatrix4(Ln),this}rotateZ(t){return Ln.makeRotationZ(t),this.applyMatrix4(Ln),this}translate(t,e,n){return Ln.makeTranslation(t,e,n),this.applyMatrix4(Ln),this}scale(t,e,n){return Ln.makeScale(t,e,n),this.applyMatrix4(Ln),this}lookAt(t){return bl.lookAt(t),bl.updateMatrix(),this.applyMatrix4(bl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ss).negate(),this.translate(Ss.x,Ss.y,Ss.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,r=t.length;s<r;s++){const o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new xe(n,3))}else{const n=Math.min(t.length,e.count);for(let s=0;s<n;s++){const r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Ht("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ai);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){le("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new K(-1/0,-1/0,-1/0),new K(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];fn.setFromBufferAttribute(r),this.morphTargetsRelative?(We.addVectors(this.boundingBox.min,fn.min),this.boundingBox.expandByPoint(We),We.addVectors(this.boundingBox.max,fn.max),this.boundingBox.expandByPoint(We)):(this.boundingBox.expandByPoint(fn.min),this.boundingBox.expandByPoint(fn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&le('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Vi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){le("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new K,1/0);return}if(t){const n=this.boundingSphere.center;if(fn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];hr.setFromBufferAttribute(a),this.morphTargetsRelative?(We.addVectors(fn.min,hr.min),fn.expandByPoint(We),We.addVectors(fn.max,hr.max),fn.expandByPoint(We)):(fn.expandByPoint(hr.min),fn.expandByPoint(hr.max))}fn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)We.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(We));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)We.fromBufferAttribute(a,c),l&&(Ss.fromBufferAttribute(t,c),We.add(Ss)),s=Math.max(s,n.distanceToSquared(We))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&le('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){le("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,r=e.uv;let o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Ce(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));const a=[],l=[],c=new Uint8Array(n.count);for(let E=0;E<n.count;E++)a[E]=new K,l[E]=new K;const h=new K,u=new K,d=new K,f=new Ct,p=new Ct,M=new Ct,m=new K,g=new K;function w(E,T,C){c[E]=c[T]=c[C]=1,h.fromBufferAttribute(n,E),u.fromBufferAttribute(n,T),d.fromBufferAttribute(n,C),f.fromBufferAttribute(r,E),p.fromBufferAttribute(r,T),M.fromBufferAttribute(r,C),u.sub(h),d.sub(h),p.sub(f),M.sub(f);const R=1/(p.x*M.y-M.x*p.y);isFinite(R)&&(m.copy(u).multiplyScalar(M.y).addScaledVector(d,-p.y).multiplyScalar(R),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-M.x).multiplyScalar(R),a[E].add(m),a[T].add(m),a[C].add(m),l[E].add(g),l[T].add(g),l[C].add(g))}let x=this.groups;x.length===0&&(x=[{start:0,count:t.count}]);for(let E=0,T=x.length;E<T;++E){const C=x[E],R=C.start,O=C.count;for(let A=R,U=R+O;A<U;A+=3)w(t.getX(A+0),t.getX(A+1),t.getX(A+2))}const v=new K,L=new K,_=new K,y=new K;function S(E){_.fromBufferAttribute(s,E),y.copy(_);const T=a[E];v.copy(T),v.sub(_.multiplyScalar(_.dot(T))).normalize(),L.crossVectors(y,T);const R=L.dot(l[E])<0?-1:1;o.setXYZW(E,v.x,v.y,v.z,R)}for(let E=0,T=n.count;E<T;++E)c[E]&&S(E);this._transformed=!0}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Ce(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const s=new K,r=new K,o=new K,a=new K,l=new K,c=new K,h=new K,u=new K;if(t)for(let d=0,f=t.count;d<f;d+=3){const p=t.getX(d+0),M=t.getX(d+1),m=t.getX(d+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,M),o.fromBufferAttribute(e,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,M),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(M,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)We.fromBufferAttribute(t,e),We.normalize(),t.setXYZ(e,We.x,We.y,We.z)}toNonIndexed(){function t(a,l){const c=a.array,h=a.itemSize,u=a.normalized,d=new c.constructor(l.length*h);let f=0,p=0;for(let M=0,m=l.length;M<m;M++){a.isInterleavedBufferAttribute?f=l[M]*a.data.stride+a.offset:f=l[M]*h;for(let g=0;g<h;g++)d[p++]=c[f++]}return new Ce(d,h,u)}if(this.index===null)return Ht("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Ae,n=this.index.array,s=this.attributes;for(const a in s){const l=s[a],c=t(l,n);e.setAttribute(a,c)}const r=this.morphAttributes;for(const a in r){const l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,l=o.length;a<l;a++){const c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const s=t.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let c=0,h=o.length;c<h;c++){const u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Al=new K,hp=new K,up=new Vt;class Vn{constructor(t=new K(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=Al.subVectors(n,e).cross(hp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){const s=t.delta(Al),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||up.getNormalMatrix(t),s=this.coplanarPoint(Al).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let dp=0;class ui extends Ei{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:dp++}),this.uuid=us(),this.name="",this.type="Material",this.blending=Zs,this.side=Gn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Zc,this.blendDst=qc,this.blendEquation=ls,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Dt(0,0,0),this.blendAlpha=0,this.depthFunc=qs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=w0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ll,this.stencilZFail=ll,this.stencilZPass=ll,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){Ht(`Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){Ht(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const a in r){const l=r[a];delete l.metadata,o.push(l)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Dt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Vn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ct().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ct().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}const di=new K,Dl=new K,so=new K,ro=new K;class oo{constructor(t=new K,e=new K(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,di)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=di.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(di.copy(this.origin).addScaledVector(this.direction,e),di.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Dl.copy(t).add(e).multiplyScalar(.5),so.copy(e).sub(t).normalize(),ro.copy(this.origin).sub(Dl);const r=t.distanceTo(e)*.5,o=-this.direction.dot(so),a=ro.dot(this.direction),l=-ro.dot(so),c=ro.lengthSq(),h=Math.abs(1-o*o);let u,d,f,p;if(h>0)if(u=o*l-a,d=o*a-l,p=r*h,u>=0)if(d>=-p)if(d<=p){const M=1/h;u*=M,d*=M,f=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d<=-p?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=p?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Dl).addScaledVector(so,d),f}intersectSphere(t,e){if(t.radius<0)return null;di.subVectors(t.center,this.origin);const n=di.dot(this.direction),s=di.dot(di)-n*n,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,o=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,o=(t.min.y-d.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(a=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,di)!==null}intersectTriangle(t,e,n,s,r){const o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,u=t.x-o.x,d=t.y-o.y,f=t.z-o.z,p=e.x-o.x,M=e.y-o.y,m=e.z-o.z,g=n.x-o.x,w=n.y-o.y,x=n.z-o.z,v=Math.abs(l),L=Math.abs(c),_=Math.abs(h);let y,S,E,T,C,R,O,A,U,N,P,j;if(v>=L&&v>=_?(E=l,R=u,U=p,j=g,l>=0?(y=c,S=h,T=d,C=f,O=M,A=m,N=w,P=x):(y=h,S=c,T=f,C=d,O=m,A=M,N=x,P=w)):L>=_?(E=c,R=d,U=M,j=w,c>=0?(y=h,S=l,T=f,C=u,O=m,A=p,N=x,P=g):(y=l,S=h,T=u,C=f,O=p,A=m,N=g,P=x)):(E=h,R=f,U=m,j=x,h>=0?(y=l,S=c,T=u,C=d,O=p,A=M,N=g,P=w):(y=c,S=l,T=d,C=u,O=M,A=p,N=w,P=g)),E===0)return null;const z=y/E,Q=S/E,et=1/E,X=T-z*R,q=C-Q*R,k=O-z*U,J=A-Q*U,it=N-z*j,V=P-Q*j,$=it*J-V*k,dt=X*V-q*it,ft=k*q-J*X;if(s){if($<0||dt<0||ft<0)return null}else if(($<0||dt<0||ft<0)&&($>0||dt>0||ft>0))return null;const ot=$+dt+ft;if(ot===0)return null;const gt=et*($*R+dt*U+ft*j);return(ot>0?gt<0:gt>0)?null:this.at(gt/ot,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class pn extends ui{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Dt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sn,this.combine=Fr,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Fh=new qt,Yi=new oo,ao=new Vi,kh=new K,lo=new K,co=new K,ho=new K,Nl=new K,uo=new K,Bh=new K,fo=new K;class Jt extends He{constructor(t=new Ae,e=new pn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){uo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=a[l],u=r[l];h!==0&&(Nl.fromBufferAttribute(u,t),o?uo.addScaledVector(Nl,h):uo.addScaledVector(Nl.sub(e),h))}e.add(uo)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ao.copy(n.boundingSphere),ao.applyMatrix4(r),Yi.copy(t.ray).recast(t.near),!(ao.containsPoint(Yi.origin)===!1&&(Yi.intersectSphere(ao,kh)===null||Yi.origin.distanceToSquared(kh)>(t.far-t.near)**2))&&(Fh.copy(r).invert(),Yi.copy(t.ray).applyMatrix4(Fh),!(n.boundingBox!==null&&Yi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Yi)))}_computeIntersections(t,e,n){let s;const r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,M=d.length;p<M;p++){const m=d[p],g=o[m.materialIndex],w=Math.max(m.start,f.start),x=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let v=w,L=x;v<L;v+=3){const _=a.getX(v),y=a.getX(v+1),S=a.getX(v+2);s=po(this,g,t,n,c,h,u,_,y,S),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const p=Math.max(0,f.start),M=Math.min(a.count,f.start+f.count);for(let m=p,g=M;m<g;m+=3){const w=a.getX(m),x=a.getX(m+1),v=a.getX(m+2);s=po(this,o,t,n,c,h,u,w,x,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,M=d.length;p<M;p++){const m=d[p],g=o[m.materialIndex],w=Math.max(m.start,f.start),x=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let v=w,L=x;v<L;v+=3){const _=v,y=v+1,S=v+2;s=po(this,g,t,n,c,h,u,_,y,S),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const p=Math.max(0,f.start),M=Math.min(l.count,f.start+f.count);for(let m=p,g=M;m<g;m+=3){const w=m,x=m+1,v=m+2;s=po(this,o,t,n,c,h,u,w,x,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function fp(i,t,e,n,s,r,o,a){let l;if(t.side===qe?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===Gn,a),l===null)return null;fo.copy(a),fo.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(fo);return c<e.near||c>e.far?null:{distance:c,point:fo.clone(),object:i}}function po(i,t,e,n,s,r,o,a,l,c){i.getVertexPosition(a,lo),i.getVertexPosition(l,co),i.getVertexPosition(c,ho);const h=fp(i,t,e,n,lo,co,ho,Bh);if(h){const u=new K;Pn.getBarycoord(Bh,lo,co,ho,u),s&&(h.uv=Pn.getInterpolatedAttribute(s,a,l,c,u,new Ct)),r&&(h.uv1=Pn.getInterpolatedAttribute(r,a,l,c,u,new Ct)),o&&(h.normal=Pn.getInterpolatedAttribute(o,a,l,c,u,new K),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a,b:l,c,normal:new K,materialIndex:0};Pn.getNormal(lo,co,ho,d.normal),h.face=d,h.barycoord=u}return h}class ur extends Ee{constructor(t=null,e=1,n=1,s,r,o,a,l,c=Fe,h=Fe,u,d){super(null,o,a,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Gh extends Ce{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Ls=new qt,jh=new qt,mo=[],Hh=new Ai,pp=new qt,dr=new Jt,fr=new Vi;class Pe extends Jt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Gh(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,pp)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Ai),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ls),Hh.copy(t.boundingBox).applyMatrix4(Ls),this.boundingBox.union(Hh)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Vi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ls),fr.copy(t.boundingSphere).applyMatrix4(Ls),this.boundingSphere.union(fr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){const n=this.matrixWorld,s=this.count;if(dr.geometry=this.geometry,dr.material=this.material,dr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),fr.copy(this.boundingSphere),fr.applyMatrix4(n),t.ray.intersectsSphere(fr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ls),jh.multiplyMatrices(n,Ls),dr.matrixWorld=jh,dr.raycast(t,mo);for(let o=0,a=mo.length;o<a;o++){const l=mo[o];l.instanceId=r,l.object=this,e.push(l)}mo.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Gh(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){const n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ur(new Float32Array(s*this.count),s,this.count,Br,An));const r=this.morphTexture.source.data.data;let o=0;for(let c=0;c<n.length;c++)o+=n[c];const a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const Xi=new Vi,mp=new Ct(.5,.5),Mo=new K;class _s{constructor(t=new Vn,e=new Vn,n=new Vn,s=new Vn,r=new Vn,o=new Vn){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Nn,n=!1){const s=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],p=r[8],M=r[9],m=r[10],g=r[11],w=r[12],x=r[13],v=r[14],L=r[15];if(s[0].setComponents(c-o,f-h,g-p,L-w).normalize(),s[1].setComponents(c+o,f+h,g+p,L+w).normalize(),s[2].setComponents(c+a,f+u,g+M,L+x).normalize(),s[3].setComponents(c-a,f-u,g-M,L-x).normalize(),n)s[4].setComponents(l,d,m,v).normalize(),s[5].setComponents(c-l,f-d,g-m,L-v).normalize();else if(s[4].setComponents(c-l,f-d,g-m,L-v).normalize(),e===Nn)s[5].setComponents(c+l,f+d,g+m,L+v).normalize();else if(e===er)s[5].setComponents(l,d,m,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Xi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Xi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Xi)}intersectsSprite(t){Xi.center.set(0,0,0);const e=mp.distanceTo(t.center);return Xi.radius=.7071067811865476+e,Xi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Xi)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(Mo.x=s.normal.x>0?t.max.x:t.min.x,Mo.y=s.normal.y>0?t.max.y:t.min.y,Mo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Mo)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Wh=new qt;class Rl{constructor(){this.coordinateSystem=Nn,this._frustums=[],this._count=0}setFromArrayCamera(t){const e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){const r=e[s];Wh.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new _s),n[s].setFromProjectionMatrix(Wh,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new _s),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new Rl().copy(this)}}class Vh extends ui{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Dt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const go=new K,xo=new K,Yh=new qt,pr=new oo,wo=new Vi,Il=new K,Xh=new K;class Mp extends He{constructor(t=new Ae,e=new Vh){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)go.fromBufferAttribute(e,s-1),xo.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=go.distanceTo(xo);t.setAttribute("lineDistance",new xe(n,1))}else Ht("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),wo.copy(n.boundingSphere),wo.applyMatrix4(s),wo.radius+=r,t.ray.intersectsSphere(wo)===!1)return;Yh.copy(s).invert(),pr.copy(t.ray).applyMatrix4(Yh);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){const f=Math.max(0,o.start),p=Math.min(h.count,o.start+o.count);for(let M=f,m=p-1;M<m;M+=c){const g=h.getX(M),w=h.getX(M+1),x=vo(this,t,pr,l,g,w,M);x&&e.push(x)}if(this.isLineLoop){const M=h.getX(p-1),m=h.getX(f),g=vo(this,t,pr,l,M,m,p-1);g&&e.push(g)}}else{const f=Math.max(0,o.start),p=Math.min(d.count,o.start+o.count);for(let M=f,m=p-1;M<m;M+=c){const g=vo(this,t,pr,l,M,M+1,M);g&&e.push(g)}if(this.isLineLoop){const M=vo(this,t,pr,l,p-1,f,p-1);M&&e.push(M)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function vo(i,t,e,n,s,r,o){const a=i.geometry.attributes.position;if(go.fromBufferAttribute(a,s),xo.fromBufferAttribute(a,r),e.distanceSqToSegment(go,xo,Il,Xh)>n)return;Il.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(Il);if(!(c<t.near||c>t.far))return{distance:c,point:Xh.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}const Kh=new K,Qh=new K;class Zh extends Mp{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)Kh.fromBufferAttribute(e,s),Qh.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Kh.distanceTo(Qh);t.setAttribute("lineDistance",new xe(n,1))}else Ht("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class gp extends Ee{constructor(t,e,n,s,r=Re,o=Re,a,l,c){super(t,e,n,s,r,o,a,l,c),this.isVideoTexture=!0,this.generateMipmaps=!1,this._requestVideoFrameCallbackId=0;const h=this;function u(){h.needsUpdate=!0,h._requestVideoFrameCallbackId=t.requestVideoFrameCallback(u)}"requestVideoFrameCallback"in t&&(this._requestVideoFrameCallbackId=t.requestVideoFrameCallback(u))}clone(){return new this.constructor(this.image).copy(this)}update(){const t=this.image;"requestVideoFrameCallback"in t===!1&&t.readyState>=t.HAVE_CURRENT_DATA&&(this.needsUpdate=!0)}dispose(){this._requestVideoFrameCallbackId!==0&&(this.source.data.cancelVideoFrameCallback(this._requestVideoFrameCallbackId),this._requestVideoFrameCallbackId=0),super.dispose()}}class qh extends Ee{constructor(t,e){super({width:t,height:e}),this.isFramebufferTexture=!0,this.magFilter=Fe,this.minFilter=Fe,this.generateMipmaps=!1,this.needsUpdate=!0}copy(t){return super.copy(t),this.source=new Zr(Object.assign({},t.image)),this}}class Jh extends Ee{constructor(t=[],e=cs,n,s,r,o,a,l,c,h){super(t,e,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Pl extends Ee{constructor(t,e,n,s,r,o,a,l,c){super(t,e,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Ki extends Ee{constructor(t,e,n=Hn,s,r,o,a=Fe,l=Fe,c,h=Li,u=1){if(h!==Li&&h!==si)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:t,height:e,depth:u};super(d,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Zr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}}class $h extends Ki{constructor(t,e=Hn,n=cs,s,r,o=Fe,a=Fe,l,c=Li){const h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,s,r,o,a,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class tu extends Ee{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class Qi extends Ae{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const l=[],c=[],h=[],u=[];let d=0,f=0;p("z","y","x",-1,-1,n,e,t,o,r,0),p("z","y","x",1,-1,n,e,-t,o,r,1),p("x","z","y",1,1,t,n,e,s,o,2),p("x","z","y",1,-1,t,n,-e,s,o,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new xe(c,3)),this.setAttribute("normal",new xe(h,3)),this.setAttribute("uv",new xe(u,2));function p(M,m,g,w,x,v,L,_,y,S,E){const T=v/y,C=L/S,R=v/2,O=L/2,A=_/2,U=y+1,N=S+1;let P=0,j=0;const z=new K;for(let Q=0;Q<N;Q++){const et=Q*C-O;for(let X=0;X<U;X++){const q=X*T-R;z[M]=q*w,z[m]=et*x,z[g]=A,c.push(z.x,z.y,z.z),z[M]=0,z[m]=0,z[g]=_>0?1:-1,h.push(z.x,z.y,z.z),u.push(X/y),u.push(1-Q/S),P+=1}}for(let Q=0;Q<S;Q++)for(let et=0;et<y;et++){const X=d+et+U*Q,q=d+et+U*(Q+1),k=d+(et+1)+U*(Q+1),J=d+(et+1)+U*Q;l.push(X,q,J),l.push(q,k,J),j+=6}a.addGroup(f,j,E),f+=j,d+=P}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Qi(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class Ul extends Ae{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],u=[],d=[],f=[];let p=0;const M=[],m=n/2;let g=0;w(),o===!1&&(t>0&&x(!0),e>0&&x(!1)),this.setIndex(h),this.setAttribute("position",new xe(u,3)),this.setAttribute("normal",new xe(d,3)),this.setAttribute("uv",new xe(f,2));function w(){const v=new K,L=new K;let _=0;const y=(e-t)/n;for(let S=0;S<=r;S++){const E=[],T=S/r,C=T*(e-t)+t;for(let R=0;R<=s;R++){const O=R/s,A=O*l+a,U=Math.sin(A),N=Math.cos(A);L.x=C*U,L.y=-T*n+m,L.z=C*N,u.push(L.x,L.y,L.z),v.set(U,y,N).normalize(),d.push(v.x,v.y,v.z),f.push(O,1-T),E.push(p++)}M.push(E)}for(let S=0;S<s;S++)for(let E=0;E<r;E++){const T=M[E][S],C=M[E+1][S],R=M[E+1][S+1],O=M[E][S+1];(t>0||E!==0)&&(h.push(T,C,O),_+=3),(e>0||E!==r-1)&&(h.push(C,R,O),_+=3)}c.addGroup(g,_,0),g+=_}function x(v){const L=p,_=new Ct,y=new K;let S=0;const E=v===!0?t:e,T=v===!0?1:-1;for(let R=1;R<=s;R++)u.push(0,m*T,0),d.push(0,T,0),f.push(.5,.5),p++;const C=p;for(let R=0;R<=s;R++){const A=R/s*l+a,U=Math.cos(A),N=Math.sin(A);y.x=E*N,y.y=m*T,y.z=E*U,u.push(y.x,y.y,y.z),d.push(0,T,0),_.x=U*.5+.5,_.y=N*.5*T+.5,f.push(_.x,_.y),p++}for(let R=0;R<s;R++){const O=L+R,A=C+R;v===!0?h.push(A,A+1,O):h.push(A+1,A,O),S+=3}c.addGroup(g,S,v===!0?1:2),g+=S}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ul(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Ol extends Ae{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};const r=[],o=[];a(s),c(n),h(),this.setAttribute("position",new xe(r,3)),this.setAttribute("normal",new xe(r.slice(),3)),this.setAttribute("uv",new xe(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(w){const x=new K,v=new K,L=new K;for(let _=0;_<e.length;_+=3)f(e[_+0],x),f(e[_+1],v),f(e[_+2],L),l(x,v,L,w)}function l(w,x,v,L){const _=L+1,y=[];for(let S=0;S<=_;S++){y[S]=[];const E=w.clone().lerp(v,S/_),T=x.clone().lerp(v,S/_),C=_-S;for(let R=0;R<=C;R++)R===0&&S===_?y[S][R]=E:y[S][R]=E.clone().lerp(T,R/C)}for(let S=0;S<_;S++)for(let E=0;E<2*(_-S)-1;E++){const T=Math.floor(E/2);E%2===0?(d(y[S][T+1]),d(y[S+1][T]),d(y[S][T])):(d(y[S][T+1]),d(y[S+1][T+1]),d(y[S+1][T]))}}function c(w){const x=new K;for(let v=0;v<r.length;v+=3)x.x=r[v+0],x.y=r[v+1],x.z=r[v+2],x.normalize().multiplyScalar(w),r[v+0]=x.x,r[v+1]=x.y,r[v+2]=x.z}function h(){const w=new K;for(let x=0;x<r.length;x+=3){w.x=r[x+0],w.y=r[x+1],w.z=r[x+2];const v=m(w)/2/Math.PI+.5,L=g(w)/Math.PI+.5;o.push(v,1-L)}p(),u()}function u(){for(let w=0;w<o.length;w+=6){const x=o[w+0],v=o[w+2],L=o[w+4],_=Math.max(x,v,L),y=Math.min(x,v,L);_>.9&&y<.1&&(x<.2&&(o[w+0]+=1),v<.2&&(o[w+2]+=1),L<.2&&(o[w+4]+=1))}}function d(w){r.push(w.x,w.y,w.z)}function f(w,x){const v=w*3;x.x=t[v+0],x.y=t[v+1],x.z=t[v+2]}function p(){const w=new K,x=new K,v=new K,L=new K,_=new Ct,y=new Ct,S=new Ct;for(let E=0,T=0;E<r.length;E+=9,T+=6){w.set(r[E+0],r[E+1],r[E+2]),x.set(r[E+3],r[E+4],r[E+5]),v.set(r[E+6],r[E+7],r[E+8]),_.set(o[T+0],o[T+1]),y.set(o[T+2],o[T+3]),S.set(o[T+4],o[T+5]),L.copy(w).add(x).add(v).divideScalar(3);const C=m(L);M(_,T+0,w,C),M(y,T+2,x,C),M(S,T+4,v,C)}}function M(w,x,v,L){L<0&&w.x===1&&(o[x]=w.x-1),v.x===0&&v.z===0&&(o[x]=L/2/Math.PI+.5)}function m(w){return Math.atan2(w.z,-w.x)}function g(w){return Math.atan2(-w.y,Math.sqrt(w.x*w.x+w.z*w.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ol(t.vertices,t.indices,t.radius,t.detail)}}function xp(i,t,e=2){const n=t&&t.length,s=n?t[0]*e:i.length;let r=eu(i,0,s,e,!0);const o=[];if(!r||r.next===r.prev)return o;let a,l,c;if(n&&(r=Lp(i,t,r,e)),i.length>80*e){a=i[0],l=i[1];let h=a,u=l;for(let d=e;d<s;d+=e){const f=i[d],p=i[d+1];f<a&&(a=f),p<l&&(l=p),f>h&&(h=f),p>u&&(u=p)}c=Math.max(h-a,u-l),c=c!==0?32767/c:0}return mr(r,o,e,a,l,c,0),o}function eu(i,t,e,n,s){let r;if(s===Pp(i,t,e,n)>0)for(let o=t;o<e;o+=n)r=ru(o/n|0,i[o],i[o+1],r);else for(let o=e-n;o>=t;o-=n)r=ru(o/n|0,i[o],i[o+1],r);return r&&Ts(r,r.next)&&(xr(r),r=r.next),r}function Zi(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Ts(e,e.next)||Se(e.prev,e,e.next)===0)){if(xr(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function mr(i,t,e,n,s,r,o){if(!i)return;!o&&r&&bp(i,n,s,r);let a=i;for(;i.prev!==i.next;){const l=i.prev,c=i.next;if(r?vp(i,n,s,r):wp(i)){t.push(l.i,i.i,c.i),xr(i),i=c.next,a=c.next;continue}if(i=c,i===a){o?o===1?(i=yp(Zi(i),t),mr(i,t,e,n,s,r,2)):o===2&&Sp(i,t,e,n,s,r):mr(Zi(i),t,e,n,s,r,1);break}}}function wp(i){const t=i.prev,e=i,n=i.next;if(Se(t,e,n)>=0)return!1;const s=t.x,r=e.x,o=n.x,a=t.y,l=e.y,c=n.y,h=Math.min(s,r,o),u=Math.min(a,l,c),d=Math.max(s,r,o),f=Math.max(a,l,c);let p=n.next;for(;p!==t;){if(p.x>=h&&p.x<=d&&p.y>=u&&p.y<=f&&Mr(s,a,r,l,o,c,p.x,p.y)&&Se(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function vp(i,t,e,n){const s=i.prev,r=i,o=i.next;if(Se(s,r,o)>=0)return!1;const a=s.x,l=r.x,c=o.x,h=s.y,u=r.y,d=o.y,f=Math.min(a,l,c),p=Math.min(h,u,d),M=Math.max(a,l,c),m=Math.max(h,u,d),g=zl(f,p,t,e,n),w=zl(M,m,t,e,n);let x=i.prevZ,v=i.nextZ;for(;x&&x.z>=g&&v&&v.z<=w;){if(x.x>=f&&x.x<=M&&x.y>=p&&x.y<=m&&x!==s&&x!==o&&Mr(a,h,l,u,c,d,x.x,x.y)&&Se(x.prev,x,x.next)>=0||(x=x.prevZ,v.x>=f&&v.x<=M&&v.y>=p&&v.y<=m&&v!==s&&v!==o&&Mr(a,h,l,u,c,d,v.x,v.y)&&Se(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;x&&x.z>=g;){if(x.x>=f&&x.x<=M&&x.y>=p&&x.y<=m&&x!==s&&x!==o&&Mr(a,h,l,u,c,d,x.x,x.y)&&Se(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;v&&v.z<=w;){if(v.x>=f&&v.x<=M&&v.y>=p&&v.y<=m&&v!==s&&v!==o&&Mr(a,h,l,u,c,d,v.x,v.y)&&Se(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function yp(i,t){let e=i;do{const n=e.prev,s=e.next.next;!Ts(n,s)&&iu(n,e,e.next,s)&&gr(n,s)&&gr(s,n)&&(t.push(n.i,e.i,s.i),xr(e),xr(e.next),e=i=s),e=e.next}while(e!==i);return Zi(e)}function Sp(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Np(o,a)){let l=su(o,a);o=Zi(o,o.next),l=Zi(l,l.next),mr(o,t,e,n,s,r,0),mr(l,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function Lp(i,t,e,n){const s=[];for(let r=0,o=t.length;r<o;r++){const a=t[r]*n,l=r<o-1?t[r+1]*n:i.length,c=eu(i,a,l,n,!1);c===c.next&&(c.steiner=!0),s.push(Dp(c))}s.sort(_p);for(let r=0;r<s.length;r++)e=Tp(s[r],e);return e}function _p(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){const n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function Tp(i,t){const e=Ep(i,t);if(!e)return t;const n=su(e,i);return Zi(n,n.next),Zi(e,e.next)}function Ep(i,t){let e=t;const n=i.x,s=i.y;let r=-1/0,o;if(Ts(i,e))return e;do{if(Ts(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){const u=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,o=e.x<e.next.x?e:e.next,u===n))return o}e=e.next}while(e!==t);if(!o)return null;const a=o,l=o.x,c=o.y;let h=1/0;e=o;do{if(n>=e.x&&e.x>=l&&n!==e.x&&nu(s<c?n:r,s,l,c,s<c?r:n,s,e.x,e.y)){const u=Math.abs(s-e.y)/(n-e.x);gr(e,i)&&(u<h||u===h&&(e.x>o.x||e.x===o.x&&Cp(o,e)))&&(o=e,h=u)}e=e.next}while(e!==a);return o}function Cp(i,t){return Se(i.prev,i,t.prev)<0&&Se(t.next,i,i.next)<0}function bp(i,t,e,n){let s=i;do s.z===0&&(s.z=zl(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Ap(s)}function Ap(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let o=n,a=0;for(let c=0;c<e&&(a++,o=o.nextZ,!!o);c++);let l=e;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,e*=2}while(t>1);return i}function zl(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function Dp(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function nu(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function Mr(i,t,e,n,s,r,o,a){return!(i===o&&t===a)&&nu(i,t,e,n,s,r,o,a)}function Np(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Rp(i,t)&&(gr(i,t)&&gr(t,i)&&Ip(i,t)&&(Se(i.prev,i,t.prev)||Se(i,t.prev,t))||Ts(i,t)&&Se(i.prev,i,i.next)>0&&Se(t.prev,t,t.next)>0)}function Se(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Ts(i,t){return i.x===t.x&&i.y===t.y}function iu(i,t,e,n){const s=So(Se(i,t,e)),r=So(Se(i,t,n)),o=So(Se(e,n,i)),a=So(Se(e,n,t));return!!(s!==r&&o!==a||s===0&&yo(i,e,t)||r===0&&yo(i,n,t)||o===0&&yo(e,i,n)||a===0&&yo(e,t,n))}function yo(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function So(i){return i>0?1:i<0?-1:0}function Rp(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&iu(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function gr(i,t){return Se(i.prev,i,i.next)<0?Se(i,t,i.next)>=0&&Se(i,i.prev,t)>=0:Se(i,t,i.prev)<0||Se(i,i.next,t)<0}function Ip(i,t){let e=i,n=!1;const s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function su(i,t){const e=Fl(i.i,i.x,i.y),n=Fl(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function ru(i,t,e,n){const s=Fl(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function xr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Fl(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Pp(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}class Up{static triangulate(t,e,n=2){return xp(t,e,n)}}class Yn{static area(t){const e=t.length;let n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return Yn.area(t)<0}static triangulateShape(t,e){const n=[],s=[],r=[];ou(t),au(n,t);let o=t.length;e.forEach(ou);for(let l=0;l<e.length;l++)s.push(o),o+=e[l].length,au(n,e[l]);const a=Up.triangulate(n,s);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}}function ou(i){const t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function au(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}class kl extends Ol{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new kl(t.radius,t.detail)}}class On extends Ae{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,u=t/a,d=e/l,f=[],p=[],M=[],m=[];for(let g=0;g<h;g++){const w=g*d-o;for(let x=0;x<c;x++){const v=x*u-r;p.push(v,-w,0),M.push(0,0,1),m.push(x/a),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let w=0;w<a;w++){const x=w+c*g,v=w+c*(g+1),L=w+1+c*(g+1),_=w+1+c*g;f.push(x,v,_),f.push(v,L,_)}this.setIndex(f),this.setAttribute("position",new xe(p,3)),this.setAttribute("normal",new xe(M,3)),this.setAttribute("uv",new xe(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new On(t.width,t.height,t.widthSegments,t.heightSegments)}}class Bl extends Ae{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(o+a,Math.PI);let c=0;const h=[],u=new K,d=new K,f=[],p=[],M=[],m=[];for(let g=0;g<=n;g++){const w=[],x=g/n,v=o+x*a,L=t*Math.cos(v),_=Math.sqrt(t*t-L*L);let y=0;g===0&&o===0?y=.5/e:g===n&&l===Math.PI&&(y=-.5/e);for(let S=0;S<=e;S++){const E=S/e,T=s+E*r;u.x=-_*Math.cos(T),u.y=L,u.z=_*Math.sin(T),p.push(u.x,u.y,u.z),d.copy(u).normalize(),M.push(d.x,d.y,d.z),m.push(E+y,1-x),w.push(c++)}h.push(w)}for(let g=0;g<n;g++)for(let w=0;w<e;w++){const x=h[g][w+1],v=h[g][w],L=h[g+1][w],_=h[g+1][w+1];(g!==0||o>0)&&f.push(x,v,_),(g!==n-1||l<Math.PI)&&f.push(v,L,_)}this.setIndex(f),this.setAttribute("position",new xe(p,3)),this.setAttribute("normal",new xe(M,3)),this.setAttribute("uv",new xe(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Bl(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}function Es(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];if(lu(s))s.isRenderTargetTexture?(Ht("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(lu(s[0])){const r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function sn(i){const t={};for(let e=0;e<i.length;e++){const n=Es(i[e]);for(const s in n)t[s]=n[s]}return t}function lu(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Op(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function cu(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:re.workingColorSpace}const zp={clone:Es,merge:sn};var Fp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,kp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ve extends ui{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Fp,this.fragmentShader=kp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Es(t.uniforms),this.uniformsGroups=Op(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(const n in t.uniforms){const s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Dt().setHex(s.value);break;case"v2":this.uniforms[n].value=new Ct().fromArray(s.value);break;case"v3":this.uniforms[n].value=new K().fromArray(s.value);break;case"v4":this.uniforms[n].value=new ge().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Vt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new qt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class Bp extends Ve{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class zn extends ui{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Dt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Dt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=hs,this.normalScale=new Ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Gp extends ui{constructor(t){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new Dt(16777215),this.specular=new Dt(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Dt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=hs,this.normalScale=new Ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sn,this.combine=Fr,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.specular.copy(t.specular),this.shininess=t.shininess,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class jp extends ui{constructor(t){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new Dt(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Dt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=hs,this.normalScale=new Ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.gradientMap=t.gradientMap,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}class Lo extends ui{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Dt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Dt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=hs,this.normalScale=new Ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sn,this.combine=Fr,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class hu extends ui{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=g0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Hp extends ui{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Gl={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(uu(i)||(this.files[i]=t))},get:function(i){if(this.enabled!==!1&&!uu(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function uu(i){try{const t=i.slice(i.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}class Wp{constructor(t,e,n){const s=this;let r=!1,o=0,a=0,l;const c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){const u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){const f=c[u],p=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}}const Vp=new Wp;class jl{constructor(t){this.manager=t!==void 0?t:Vp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){const n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}}jl.DEFAULT_MATERIAL_NAME="__DEFAULT";const Cs=new WeakMap;class Yp extends jl{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);const r=this,o=Gl.get(`image:${t}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);else{let u=Cs.get(o);u===void 0&&(u=[],Cs.set(o,u)),u.push({onLoad:e,onError:s})}return o}const a=nr("img");function l(){h(),e&&e(this);const u=Cs.get(this)||[];for(let d=0;d<u.length;d++){const f=u[d];f.onLoad&&f.onLoad(this)}Cs.delete(this),r.manager.itemEnd(t)}function c(u){h(),s&&s(u),Gl.remove(`image:${t}`);const d=Cs.get(this)||[];for(let f=0;f<d.length;f++){const p=d[f];p.onError&&p.onError(u)}Cs.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),Gl.add(`image:${t}`,a),r.manager.itemStart(t),a.fetchPriority=this.priority,a.src=t,a}}class Xp extends jl{constructor(t){super(t)}load(t,e,n,s){const r=new Ee,o=new Yp(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},n,s),r}}class Hl extends He{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Dt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}}class du extends Hl{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(He.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Dt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){const e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}}const Wl=new qt,fu=new K,pu=new K;class Kp{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ct(512,512),this.mapType=un,this.map=null,this.mapPass=null,this.matrix=new qt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new _s,this._frameExtents=new Ct(1,1),this._viewportCount=1,this._viewports=[new ge(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera;fu.setFromMatrixPosition(t.matrixWorld),e.position.copy(fu),pu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(pu),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){Wl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Wl,t.coordinateSystem,t.reversedDepth);const r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===er||t.reversedDepth?e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),e.multiply(Wl)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const _o=new K,To=new vn,Xn=new K;class Eo extends He{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new qt,this.projectionMatrix=new qt,this.projectionMatrixInverse=new qt,this.coordinateSystem=Nn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(_o,To,Xn),Xn.x===1&&Xn.y===1&&Xn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(_o,To,Xn.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(_o,To,Xn),Xn.x===1&&Xn.y===1&&Xn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(_o,To,Xn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const Ri=new K,mu=new Ct,Mu=new Ct;class Fn extends Eo{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=sr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(ir*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return sr*2*Math.atan(Math.tan(ir*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ri.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ri.x,Ri.y).multiplyScalar(-t/Ri.z),Ri.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ri.x,Ri.y).multiplyScalar(-t/Ri.z)}getViewSize(t,e){return this.getViewBounds(t,mu,Mu),e.subVectors(Mu,mu)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(ir*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class gu extends Eo{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Qp extends Kp{constructor(){super(new gu(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class xu extends Hl{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(He.DEFAULT_UP),this.updateMatrix(),this.target=new He,this.shadow=new Qp}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}}class Zp extends Hl{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}}const bs=-90,As=1;class Vl extends He{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Fn(bs,As,t,e);s.layers=this.layers,this.add(s);const r=new Fn(bs,As,t,e);r.layers=this.layers,this.add(r);const o=new Fn(bs,As,t,e);o.layers=this.layers,this.add(o);const a=new Fn(bs,As,t,e);a.layers=this.layers,this.add(a);const l=new Fn(bs,As,t,e);l.layers=this.layers,this.add(l);const c=new Fn(bs,As,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(const c of e)this.remove(c);if(t===Nn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===er)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;const M=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=M,t.setRenderTarget(n,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}}class qp extends Fn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}const wu=new qt;class Jp{constructor(t,e,n=0,s=1/0){this.ray=new oo(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new ml,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):le("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return wu.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(wu),this}intersectObject(t,e=!0,n=[]){return Yl(t,this,n,e),n.sort(vu),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Yl(t[s],this,n,e);return n.sort(vu),n}}function vu(i,t){return i.distance-t.distance}function Yl(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){const r=i.children;for(let o=0,a=r.length;o<a;o++)Yl(r[o],t,e,!0)}}class Co{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=$t(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos($t(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}const Wc=class Wc{constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){const r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};Wc.prototype.isMatrix2=!0;let yu=Wc;class $p extends Ei{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}}function Su(i,t,e,n){const s=tm(n);switch(e){case ch:return i*t;case Br:return i*t/s.components*s.byteLength;case Aa:return i*t/s.components*s.byteLength;case _i:return i*t*2/s.components*s.byteLength;case Da:return i*t*2/s.components*s.byteLength;case hh:return i*t*3/s.components*s.byteLength;case Wn:return i*t*4/s.components*s.byteLength;case Na:return i*t*4/s.components*s.byteLength;case Gr:case jr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Hr:case Wr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ia:case Ua:return Math.max(i,16)*Math.max(t,8)/4;case Ra:case Pa:return Math.max(i,8)*Math.max(t,8)/2;case Oa:case za:case ka:case Ba:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Fa:case Vr:case Ga:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ja:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ha:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Wa:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Va:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Ya:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Xa:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Ka:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Qa:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Za:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case qa:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Ja:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case $a:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case tl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case el:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case nl:case il:case sl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case rl:case ol:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Yr:case al:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function tm(i){switch(i){case un:case rh:return{byteLength:1,components:1};case tr:case oh:case Dn:return{byteLength:2,components:1};case Ca:case ba:return{byteLength:2,components:4};case Hn:case Ea:case An:return{byteLength:4,components:1};case ah:case lh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:yi}})),typeof window<"u"&&(window.__THREE__?Ht("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=yi);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Lu(){let i=null,t=!1,e=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function em(i){const t=new WeakMap;function e(a,l){const c=a.array,h=a.usage,u=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){const h=l.array,u=l.updateRanges;if(i.bindBuffer(c,a),u.length===0)i.bufferSubData(c,0,h);else{u.sort((f,p)=>f.start-p.start);let d=0;for(let f=1;f<u.length;f++){const p=u[d],M=u[f];M.start<=p.start+p.count+1?p.count=Math.max(p.count,M.start+M.count-p.start):(++d,u[d]=M)}u.length=d+1;for(let f=0,p=u.length;f<p;f++){const M=u[f];i.bufferSubData(c,M.start*h.BYTES_PER_ELEMENT,h,M.start,M.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var nm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,im=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,sm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,rm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,om=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,am=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,lm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,cm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,hm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,um=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,dm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,fm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,pm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,mm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Mm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,gm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,xm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,wm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,vm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ym=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Sm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Lm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,_m=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Tm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Em=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Cm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,bm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Am=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Dm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Nm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Rm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Im=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Pm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Um=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Om=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,zm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Fm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,km=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Bm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Gm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,jm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Hm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Wm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Vm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ym=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Xm=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Km=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Qm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Zm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,qm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Jm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,$m=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,t1=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,e1=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,n1=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,i1=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,s1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,r1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,o1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,a1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,l1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,c1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,h1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,u1=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,d1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,f1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,p1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,m1=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,M1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,g1=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,x1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,w1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,v1=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,y1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,S1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,L1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,_1=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,T1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,E1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,C1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,b1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,A1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,D1=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,N1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,R1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,I1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,P1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,U1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,O1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,z1=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,F1=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,k1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,B1=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,G1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,j1=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,H1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,W1=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,V1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Y1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,X1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,K1=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Q1=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Z1=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,q1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,J1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,$1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,tM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Qt={alphahash_fragment:nm,alphahash_pars_fragment:im,alphamap_fragment:sm,alphamap_pars_fragment:rm,alphatest_fragment:om,alphatest_pars_fragment:am,aomap_fragment:lm,aomap_pars_fragment:cm,batching_pars_vertex:hm,batching_vertex:um,begin_vertex:dm,beginnormal_vertex:fm,bsdfs:pm,iridescence_fragment:mm,bumpmap_pars_fragment:Mm,clipping_planes_fragment:gm,clipping_planes_pars_fragment:xm,clipping_planes_pars_vertex:wm,clipping_planes_vertex:vm,color_fragment:ym,color_pars_fragment:Sm,color_pars_vertex:Lm,color_vertex:_m,common:Tm,defaultnormal_vertex:Em,displacementmap_pars_vertex:Cm,displacementmap_vertex:bm,emissivemap_fragment:Am,emissivemap_pars_fragment:Dm,colorspace_fragment:Nm,colorspace_pars_fragment:Rm,envmap_fragment:Im,envmap_common_pars_fragment:Pm,envmap_pars_fragment:Um,envmap_pars_vertex:Om,envmap_physical_pars_fragment:Xm,envmap_vertex:zm,fog_vertex:Fm,fog_pars_vertex:km,fog_fragment:Bm,fog_pars_fragment:Gm,gradientmap_pars_fragment:jm,lightmap_pars_fragment:Hm,lights_lambert_fragment:Wm,lights_lambert_pars_fragment:Vm,lights_pars_begin:Ym,lights_toon_fragment:Km,lights_toon_pars_fragment:Qm,lights_phong_fragment:Zm,lights_phong_pars_fragment:qm,lights_physical_fragment:Jm,lights_physical_pars_fragment:$m,lights_fragment_begin:t1,lights_fragment_maps:e1,lights_fragment_end:n1,lightprobes_pars_fragment:i1,logdepthbuf_fragment:s1,logdepthbuf_pars_fragment:r1,logdepthbuf_pars_vertex:o1,logdepthbuf_vertex:a1,map_fragment:l1,map_pars_fragment:c1,map_particle_fragment:h1,map_particle_pars_fragment:u1,metalnessmap_fragment:d1,metalnessmap_pars_fragment:f1,morphinstance_vertex:p1,morphcolor_vertex:m1,morphnormal_vertex:M1,morphtarget_pars_vertex:g1,morphtarget_vertex:x1,normal_fragment_begin:w1,normal_fragment_maps:v1,normal_pars_fragment:y1,normal_pars_vertex:S1,normal_vertex:L1,normalmap_pars_fragment:_1,clearcoat_normal_fragment_begin:T1,clearcoat_normal_fragment_maps:E1,clearcoat_pars_fragment:C1,iridescence_pars_fragment:b1,opaque_fragment:A1,packing:D1,premultiplied_alpha_fragment:N1,project_vertex:R1,dithering_fragment:I1,dithering_pars_fragment:P1,roughnessmap_fragment:U1,roughnessmap_pars_fragment:O1,shadowmap_pars_fragment:z1,shadowmap_pars_vertex:F1,shadowmap_vertex:k1,shadowmask_pars_fragment:B1,skinbase_vertex:G1,skinning_pars_vertex:j1,skinning_vertex:H1,skinnormal_vertex:W1,specularmap_fragment:V1,specularmap_pars_fragment:Y1,tonemapping_fragment:X1,tonemapping_pars_fragment:K1,transmission_fragment:Q1,transmission_pars_fragment:Z1,uv_pars_fragment:q1,uv_pars_vertex:J1,uv_vertex:$1,worldpos_vertex:tM,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Et={common:{diffuse:{value:new Dt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Vt},alphaMap:{value:null},alphaMapTransform:{value:new Vt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Vt}},envmap:{envMap:{value:null},envMapRotation:{value:new Vt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Vt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Vt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Vt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Vt},normalScale:{value:new Ct(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Vt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Vt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Vt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Vt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Dt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Dt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Vt},alphaTest:{value:0},uvTransform:{value:new Vt}},sprite:{diffuse:{value:new Dt(16777215)},opacity:{value:1},center:{value:new Ct(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Vt},alphaMap:{value:null},alphaMapTransform:{value:new Vt},alphaTest:{value:0}}},Kn={basic:{uniforms:sn([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.fog]),vertexShader:Qt.meshbasic_vert,fragmentShader:Qt.meshbasic_frag},lambert:{uniforms:sn([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new Dt(0)},envMapIntensity:{value:1}}]),vertexShader:Qt.meshlambert_vert,fragmentShader:Qt.meshlambert_frag},phong:{uniforms:sn([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new Dt(0)},specular:{value:new Dt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Qt.meshphong_vert,fragmentShader:Qt.meshphong_frag},standard:{uniforms:sn([Et.common,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.roughnessmap,Et.metalnessmap,Et.fog,Et.lights,{emissive:{value:new Dt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qt.meshphysical_vert,fragmentShader:Qt.meshphysical_frag},toon:{uniforms:sn([Et.common,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.gradientmap,Et.fog,Et.lights,{emissive:{value:new Dt(0)}}]),vertexShader:Qt.meshtoon_vert,fragmentShader:Qt.meshtoon_frag},matcap:{uniforms:sn([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,{matcap:{value:null}}]),vertexShader:Qt.meshmatcap_vert,fragmentShader:Qt.meshmatcap_frag},points:{uniforms:sn([Et.points,Et.fog]),vertexShader:Qt.points_vert,fragmentShader:Qt.points_frag},dashed:{uniforms:sn([Et.common,Et.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qt.linedashed_vert,fragmentShader:Qt.linedashed_frag},depth:{uniforms:sn([Et.common,Et.displacementmap]),vertexShader:Qt.depth_vert,fragmentShader:Qt.depth_frag},normal:{uniforms:sn([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,{opacity:{value:1}}]),vertexShader:Qt.meshnormal_vert,fragmentShader:Qt.meshnormal_frag},sprite:{uniforms:sn([Et.sprite,Et.fog]),vertexShader:Qt.sprite_vert,fragmentShader:Qt.sprite_frag},background:{uniforms:{uvTransform:{value:new Vt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qt.background_vert,fragmentShader:Qt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Vt}},vertexShader:Qt.backgroundCube_vert,fragmentShader:Qt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qt.cube_vert,fragmentShader:Qt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qt.equirect_vert,fragmentShader:Qt.equirect_frag},distance:{uniforms:sn([Et.common,Et.displacementmap,{referencePosition:{value:new K},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qt.distance_vert,fragmentShader:Qt.distance_frag},shadow:{uniforms:sn([Et.lights,Et.fog,{color:{value:new Dt(0)},opacity:{value:1}}]),vertexShader:Qt.shadow_vert,fragmentShader:Qt.shadow_frag}};Kn.physical={uniforms:sn([Kn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Vt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Vt},clearcoatNormalScale:{value:new Ct(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Vt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Vt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Vt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Vt},sheen:{value:0},sheenColor:{value:new Dt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Vt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Vt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Vt},transmissionSamplerSize:{value:new Ct},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Vt},attenuationDistance:{value:0},attenuationColor:{value:new Dt(0)},specularColor:{value:new Dt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Vt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Vt},anisotropyVector:{value:new Ct},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Vt}}]),vertexShader:Qt.meshphysical_vert,fragmentShader:Qt.meshphysical_frag};const bo={r:0,b:0,g:0},eM=new qt,_u=new Vt;_u.set(-1,0,0,0,1,0,0,0,1);function nM(i,t,e,n,s,r){const o=new Dt(0);let a=s===!0?0:1,l,c,h=null,u=0,d=null;function f(w){let x=w.isScene===!0?w.background:null;if(x&&x.isTexture){const v=w.backgroundBlurriness>0;x=t.get(x,v)}return x}function p(w){let x=!1;const v=f(w);v===null?m(o,a):v&&v.isColor&&(m(v,1),x=!0);const L=i.xr.getEnvironmentBlendMode();L==="additive"?e.buffers.color.setClear(0,0,0,1,r):L==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||x)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function M(w,x){const v=f(x);v&&v.isCubeTexture?(c===void 0&&(c=new Jt(new Qi(1,1,1),new Ve({name:"BackgroundCubeMaterial",uniforms:Es(Kn.backgroundCube.uniforms),vertexShader:Kn.backgroundCube.vertexShader,fragmentShader:Kn.backgroundCube.fragmentShader,side:qe,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(L,_,y){this.matrixWorld.copyPosition(y.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(eM.makeRotationFromEuler(x.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(_u),c.material.toneMapped=re.getTransfer(v.colorSpace)!==pe,(h!==v||u!==v.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=v,u=v.version,d=i.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new Jt(new On(2,2),new Ve({name:"BackgroundMaterial",uniforms:Es(Kn.background.uniforms),vertexShader:Kn.background.vertexShader,fragmentShader:Kn.background.fragmentShader,side:Gn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,l.material.toneMapped=re.getTransfer(v.colorSpace)!==pe,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||u!==v.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=v,u=v.version,d=i.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null))}function m(w,x){w.getRGB(bo,cu(i)),e.buffers.color.setClear(bo.r,bo.g,bo.b,x,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(w,x=1){o.set(w),a=x,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(w){a=w,m(o,a)},render:p,addToRenderList:M,dispose:g}}function iM(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let r=s,o=!1;function a(C,R,O,A,U){let N=!1;const P=u(C,A,O,R);r!==P&&(r=P,c(r.object)),N=f(C,A,O,U),N&&p(C,A,O,U),U!==null&&t.update(U,i.ELEMENT_ARRAY_BUFFER),(N||o)&&(o=!1,v(C,R,O,A),U!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(U).buffer))}function l(){return i.createVertexArray()}function c(C){return i.bindVertexArray(C)}function h(C){return i.deleteVertexArray(C)}function u(C,R,O,A){const U=A.wireframe===!0;let N=n[R.id];N===void 0&&(N={},n[R.id]=N);const P=C.isInstancedMesh===!0?C.id:0;let j=N[P];j===void 0&&(j={},N[P]=j);let z=j[O.id];z===void 0&&(z={},j[O.id]=z);let Q=z[U];return Q===void 0&&(Q=d(l()),z[U]=Q),Q}function d(C){const R=[],O=[],A=[];for(let U=0;U<e;U++)R[U]=0,O[U]=0,A[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:O,attributeDivisors:A,object:C,attributes:{},index:null}}function f(C,R,O,A){const U=r.attributes,N=R.attributes;let P=0;const j=O.getAttributes();for(const z in j)if(j[z].location>=0){const et=U[z];let X=N[z];if(X===void 0&&(z==="instanceMatrix"&&C.instanceMatrix&&(X=C.instanceMatrix),z==="instanceColor"&&C.instanceColor&&(X=C.instanceColor)),et===void 0||et.attribute!==X||X&&et.data!==X.data)return!0;P++}return r.attributesNum!==P||r.index!==A}function p(C,R,O,A){const U={},N=R.attributes;let P=0;const j=O.getAttributes();for(const z in j)if(j[z].location>=0){let et=N[z];et===void 0&&(z==="instanceMatrix"&&C.instanceMatrix&&(et=C.instanceMatrix),z==="instanceColor"&&C.instanceColor&&(et=C.instanceColor));const X={};X.attribute=et,et&&et.data&&(X.data=et.data),U[z]=X,P++}r.attributes=U,r.attributesNum=P,r.index=A}function M(){const C=r.newAttributes;for(let R=0,O=C.length;R<O;R++)C[R]=0}function m(C){g(C,0)}function g(C,R){const O=r.newAttributes,A=r.enabledAttributes,U=r.attributeDivisors;O[C]=1,A[C]===0&&(i.enableVertexAttribArray(C),A[C]=1),U[C]!==R&&(i.vertexAttribDivisor(C,R),U[C]=R)}function w(){const C=r.newAttributes,R=r.enabledAttributes;for(let O=0,A=R.length;O<A;O++)R[O]!==C[O]&&(i.disableVertexAttribArray(O),R[O]=0)}function x(C,R,O,A,U,N,P){P===!0?i.vertexAttribIPointer(C,R,O,U,N):i.vertexAttribPointer(C,R,O,A,U,N)}function v(C,R,O,A){M();const U=A.attributes,N=O.getAttributes(),P=R.defaultAttributeValues;for(const j in N){const z=N[j];if(z.location>=0){let Q=U[j];if(Q===void 0&&(j==="instanceMatrix"&&C.instanceMatrix&&(Q=C.instanceMatrix),j==="instanceColor"&&C.instanceColor&&(Q=C.instanceColor)),Q!==void 0){const et=Q.normalized,X=Q.itemSize,q=t.get(Q);if(q===void 0)continue;const k=q.buffer,J=q.type,it=q.bytesPerElement,V=J===i.INT||J===i.UNSIGNED_INT||Q.gpuType===Ea;if(Q.isInterleavedBufferAttribute){const $=Q.data,dt=$.isInterleavedBuffer===!0?$.stride:$.itemSize,ft=Q.offset;if($.isInstancedInterleavedBuffer||$.isInstancedBufferAttribute){for(let ot=0;ot<z.locationSize;ot++)g(z.location+ot,$.meshPerAttribute);C.isInstancedMesh!==!0&&A._maxInstanceCount===void 0&&(A._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let ot=0;ot<z.locationSize;ot++)m(z.location+ot);i.bindBuffer(i.ARRAY_BUFFER,k);for(let ot=0;ot<z.locationSize;ot++)x(z.location+ot,X/z.locationSize,J,et,dt*it,(ft+X/z.locationSize*ot)*it,V)}else{if(Q.isInstancedBufferAttribute){for(let $=0;$<z.locationSize;$++)g(z.location+$,Q.meshPerAttribute);C.isInstancedMesh!==!0&&A._maxInstanceCount===void 0&&(A._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let $=0;$<z.locationSize;$++)m(z.location+$);i.bindBuffer(i.ARRAY_BUFFER,k);for(let $=0;$<z.locationSize;$++)x(z.location+$,X/z.locationSize,J,et,X*it,X/z.locationSize*$*it,V)}}else if(P!==void 0){const et=P[j];if(et!==void 0)switch(et.length){case 2:i.vertexAttrib2fv(z.location,et);break;case 3:i.vertexAttrib3fv(z.location,et);break;case 4:i.vertexAttrib4fv(z.location,et);break;default:i.vertexAttrib1fv(z.location,et)}}}}w()}function L(){E();for(const C in n){const R=n[C];for(const O in R){const A=R[O];for(const U in A){const N=A[U];for(const P in N)h(N[P].object),delete N[P];delete A[U]}}delete n[C]}}function _(C){if(n[C.id]===void 0)return;const R=n[C.id];for(const O in R){const A=R[O];for(const U in A){const N=A[U];for(const P in N)h(N[P].object),delete N[P];delete A[U]}}delete n[C.id]}function y(C){for(const R in n){const O=n[R];for(const A in O){const U=O[A];if(U[C.id]===void 0)continue;const N=U[C.id];for(const P in N)h(N[P].object),delete N[P];delete U[C.id]}}}function S(C){for(const R in n){const O=n[R],A=C.isInstancedMesh===!0?C.id:0,U=O[A];if(U!==void 0){for(const N in U){const P=U[N];for(const j in P)h(P[j].object),delete P[j];delete U[N]}delete O[A],Object.keys(O).length===0&&delete n[R]}}}function E(){T(),o=!0,r!==s&&(r=s,c(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:E,resetDefaultState:T,dispose:L,releaseStatesOfGeometry:_,releaseStatesOfObject:S,releaseStatesOfProgram:y,initAttributes:M,enableAttribute:m,disableUnusedAttributes:w}}function sM(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function o(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function a(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];e.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function rM(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const y=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(y.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(y){return!(y!==Wn&&n.convert(y)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(y){const S=y===Dn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(y!==un&&y!==An&&!S&&n.convert(y)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(y){if(y==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";y="mediump"}return y==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(Ht("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Ht("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Ht("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),w=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),x=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),L=i.getParameter(i.MAX_SAMPLES),_=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:M,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:w,maxVaryings:x,maxFragmentUniforms:v,maxSamples:L,samples:_}}function oM(i){const t=this;let e=null,n=0,s=!1,r=!1;const o=new Vn,a=new Vt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){const p=u.clippingPlanes,M=u.clipIntersection,m=u.clipShadows,g=i.get(u);if(!s||p===null||p.length===0||r&&!m)r?h(null):c();else{const w=r?0:n,x=w*4;let v=g.clippingState||null;l.value=v,v=h(p,d,x,f);for(let L=0;L!==x;++L)v[L]=e[L];g.clippingState=v,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=w}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,p){const M=u!==null?u.length:0;let m=null;if(M!==0){if(m=l.value,p!==!0||m===null){const g=f+M*4,w=d.matrixWorldInverse;a.getNormalMatrix(w),(m===null||m.length<g)&&(m=new Float32Array(g));for(let x=0,v=f;x!==M;++x,v+=4)o.copy(u[x]).applyMatrix4(w,a),o.normal.toArray(m,v),m[v+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=M,t.numIntersection=0,m}}class Xl extends yn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Jh(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Qi(5,5,5),r=new Ve({name:"CubemapFromEquirect",uniforms:Es(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:qe,blending:as});r.uniforms.tEquirect.value=e;const o=new Jt(s,r),a=e.minFilter;return e.minFilter===bn&&(e.minFilter=Re),new Vl(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}}const Tu=256,aM=3,lM=20,Eu=256,Cu=16,cM=3,hM=new K,uM=new Dt;class Ao{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Vl(1,10,null),this._boxMesh=new Jt(new Qi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){const{size:o=256,position:a=hM}=r,l=this._renderer;this._setSize(o);const c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);const u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,M=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,M===null&&(t.background=l.getClearColor(uM));const m=new Vl(n,s,h);return m.position.copy(a),m.update(l,t),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=p,t.background=M,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Du(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Au(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Tu,wh(t))}_fromTexture(t,e){t.mapping===cs||t.mapping===Js?this._setSize(t.image.length===0?Tu:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const n=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(n),n}_allocateTarget(){const t=this._cubeSize,e=bu(t,!1,!1),n=Math.log2(t)-aM;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){const e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=bu(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,n){const s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;const o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===cs||t.mapping===Js?(this._cubemapMaterial===null&&(this._cubemapMaterial=Du()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Au()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=dM(),this._integrationMaterial=fM());const e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Cu);for(let o=0;o<=n;o++){const a=Ao.lodToRoughness(o,n);if(o>n-cM)r.roughness.value=a,this._renderCube(t,o,this._integrationMaterial);else{const l=a>0?Math.log2(e)+.5*Math.log2(6/(Eu*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._renderCube(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=pM());const n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(t,0,n),s.envMap.value=t.texture,this._renderCube(r,0,n)}}function bu(i,t,e){return new Xl(i,{minFilter:bn,generateMipmaps:t,type:Dn,colorSpace:Xr,depthBuffer:e})}function wr(i,t,e){return new Ve({name:i,uniforms:t,vertexShader:Qt.cube_vert,fragmentShader:e,side:qe,blending:as,depthTest:!1,depthWrite:!1})}function dM(){return wr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Eu}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function fM(){return wr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Cu}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function pM(){return wr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${lM}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Au(){return wr("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Du(){return wr("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function mM(i){let t=new WeakMap,e=new WeakMap,n=null;function s(d,f=!1){return d==null?null:f?o(d):r(d)}function r(d){if(d&&d.isTexture){const f=d.mapping;if(f===Sa||f===La)if(t.has(d)){const p=t.get(d).texture;return a(p,d.mapping)}else{const p=d.image;if(p&&p.height>0){const M=new Xl(p.height);return M.fromEquirectangularTexture(i,d),t.set(d,M),d.addEventListener("dispose",c),a(M.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){const f=d.mapping,p=f===Sa||f===La,M=f===cs||f===Js;if(p||M){let m=e.get(d);const g=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return n===null&&(n=new Ao(i)),m=p?n.fromEquirectangular(d,m):n.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),m.texture;if(m!==void 0)return m.texture;{const w=d.image;return p&&w&&w.height>0||M&&w&&l(w)?(n===null&&(n=new Ao(i)),m=p?n.fromEquirectangular(d):n.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),d.addEventListener("dispose",h),m.texture):null}}}return d}function a(d,f){return f===Sa?d.mapping=cs:f===La&&(d.mapping=Js),d}function l(d){let f=0;const p=6;for(let M=0;M<p;M++)d[M]!==void 0&&f++;return f===p}function c(d){const f=d.target;f.removeEventListener("dispose",c);const p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function h(d){const f=d.target;f.removeEventListener("dispose",h);const p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function MM(i){const t={};function e(n){if(t[n]!==void 0)return t[n];const s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&Qr("WebGLRenderer: "+n+" extension not supported."),s}}}function gM(i,t,e,n){const s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(const m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);const M=r.get(p);M&&(t.remove(M),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,M){return s[M.id]!==void 0||(M.addEventListener("dispose",a),s[M.id]=new WeakRef(M),o.register(M,M.id,M),e.memory.geometries++),M}function h(p){const M=p.attributes;for(const m in M)t.update(M[m],i.ARRAY_BUFFER)}function u(p){const M=p.index,m=p.attributes.position;let g=0;if(m===void 0)return;const w=M!==null?M.array.length:m.array.length/3-1,x=m.count>=65535?zh:Oh,v=new x(Math.ceil(w/3)*6,1),L=v.array;if(M!==null){const y=M.array;g=M.version;for(let S=0,E=0;S<w;S+=3){const T=y[S+0],C=y[S+1],R=y[S+2];L[E++]=T,L[E++]=C,L[E++]=C,L[E++]=R,L[E++]=R,L[E++]=T}}else{g=m.version;for(let y=0,S=0;y<w;y+=3){const E=y+0,T=y+1,C=y+2;L[S++]=E,L[S++]=T,L[S++]=T,L[S++]=C,L[S++]=C,L[S++]=E}}v.version=g;const _=r.get(p);_&&t.remove(_),r.set(p,v)}function d(p){const M=r.get(p);if(M){const m=p.index;m!==null&&M.version<m.version&&u(p)}else u(p);return r.get(p)}function f(){for(const p in s){const M=s[p].deref();M!==void 0&&l(M)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function xM(i,t,e){let n;function s(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,d){i.drawElements(n,d,r,u*o),e.update(d,n,1)}function c(u,d,f){f!==0&&(i.drawElementsInstanced(n,d,r,u*o,f),e.update(d,n,f))}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,f);let M=0;for(let m=0;m<f;m++)M+=d[m];e.update(M,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function wM(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:le("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function vM(i,t,e){const n=new WeakMap,s=new ge;function r(o,a,l){const c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(a);if(d===void 0||d.count!==u){let E=function(){y.dispose(),n.delete(a),a.removeEventListener("dispose",E)};d!==void 0&&d.texture.dispose();const f=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,M=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],w=a.morphAttributes.color||[];let x=0;f===!0&&(x=1),p===!0&&(x=2),M===!0&&(x=3);let v=a.attributes.position.count*x,L=1;v>t.maxTextureSize&&(L=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);const _=new Float32Array(v*L*4*u),y=new Th(_,v,L,u);y.type=An,y.needsUpdate=!0;const S=x*4;for(let T=0;T<u;T++){const C=m[T],R=g[T],O=w[T],A=v*L*4*T;for(let U=0;U<C.count;U++){const N=U*S;f===!0&&(s.fromBufferAttribute(C,U),_[A+N+0]=s.x,_[A+N+1]=s.y,_[A+N+2]=s.z,_[A+N+3]=0),p===!0&&(s.fromBufferAttribute(R,U),_[A+N+4]=s.x,_[A+N+5]=s.y,_[A+N+6]=s.z,_[A+N+7]=0),M===!0&&(s.fromBufferAttribute(O,U),_[A+N+8]=s.x,_[A+N+9]=s.y,_[A+N+10]=s.z,_[A+N+11]=O.itemSize===4?s.w:1)}}d={count:u,texture:y,size:new Ct(v,L)},n.set(a,d),a.addEventListener("dispose",E)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let f=0;for(let M=0;M<c.length;M++)f+=c[M];const p=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function yM(i,t,e,n,s){let r=new WeakMap;function o(c){const h=s.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){const f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function a(){r=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}const SM={[Jc]:"LINEAR_TONE_MAPPING",[$c]:"REINHARD_TONE_MAPPING",[th]:"CINEON_TONE_MAPPING",[eh]:"ACES_FILMIC_TONE_MAPPING",[ih]:"AGX_TONE_MAPPING",[ya]:"NEUTRAL_TONE_MAPPING",[nh]:"CUSTOM_TONE_MAPPING"};function LM(i,t,e,n,s,r){const o=new yn(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let a=null,l=null,c=null;const h=new Ae;h.setAttribute("position",new xe([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new xe([0,2,0,0,2,0],2));const u=new Bp({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new Jt(h,u),f=new gu(-1,1,1,-1,0,1);let p=null,M=null,m=!1,g,w=null,x=[],v=!1;this.setSize=function(L,_){o.setSize(L,_),a!==null&&a.setSize(L,_),l!==null&&l.setSize(L,_);for(let y=0;y<x.length;y++){const S=x[y];S.setSize&&S.setSize(L,_)}},this.setEffects=function(L){x=L,v=x.length>0&&x[0].isRenderPass===!0;const _=o.width,y=o.height;x.length>0&&a===null&&(a=new yn(_,y,{type:Dn,depthBuffer:!1,stencilBuffer:!1}),l=new yn(_,y,{type:Dn,depthBuffer:!1,stencilBuffer:!1}));const S=s===!0&&x.some(E=>E.needsDepthTexture===!0);S!==(o.depthTexture!==null)&&(S===!0&&c===null&&(c=new Ki(_,y),r===!0&&(c.format=si,c.type=Gi)),o.dispose(),o.depthTexture=S?c:null,o.resolveDepthBuffer=S,o.storeMultisampledDepthBuffer=S);for(let E=0;E<x.length;E++){const T=x[E];T.setSize&&T.setSize(_,y),S&&T.needsDepthTexture===!0&&T.setDepthTexture&&T.setDepthTexture(c)}},this.begin=function(L,_){if(m||L.toneMapping===ii&&x.length===0)return!1;if(w=_,_!==null){const y=_.width,S=_.height;(o.width!==y||o.height!==S)&&this.setSize(y,S)}return v===!1&&L.setRenderTarget(o),g=L.toneMapping,L.toneMapping=ii,!0},this.hasRenderPass=function(){return v},this.end=function(L,_){L.toneMapping=g,m=!0;let y=o,S=a;for(let E=0;E<x.length;E++){const T=x[E];T.enabled!==!1&&(T.render(L,S,y,_),T.needsSwap!==!1&&(y=S,S=S===a?l:a))}if(p!==L.outputColorSpace||M!==L.toneMapping){p=L.outputColorSpace,M=L.toneMapping,u.defines={},re.getTransfer(p)===pe&&(u.defines.SRGB_TRANSFER="");const E=SM[M];E&&(u.defines[E]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=y.texture,L.setRenderTarget(w),L.render(d,f),w=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}const Nu=new Ee,Ru=new Ki(1,1),Iu=new $h(1),Pu=new Th,Uu=new Z0,Ou=new Jh,zu=[],Fu=[],ku=new Float32Array(16),Bu=new Float32Array(9),Gu=new Float32Array(4);function Ds(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=zu[s];if(r===void 0&&(r=new Float32Array(s),zu[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Be(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ge(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Do(i,t){let e=Fu[t];e===void 0&&(e=new Int32Array(t),Fu[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function _M(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function TM(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Be(e,t))return;i.uniform2fv(this.addr,t),Ge(e,t)}}function EM(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Be(e,t))return;i.uniform3fv(this.addr,t),Ge(e,t)}}function CM(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Be(e,t))return;i.uniform4fv(this.addr,t),Ge(e,t)}}function bM(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Be(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ge(e,t)}else{if(Be(e,n))return;Gu.set(n),i.uniformMatrix2fv(this.addr,!1,Gu),Ge(e,n)}}function AM(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Be(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ge(e,t)}else{if(Be(e,n))return;Bu.set(n),i.uniformMatrix3fv(this.addr,!1,Bu),Ge(e,n)}}function DM(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Be(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ge(e,t)}else{if(Be(e,n))return;ku.set(n),i.uniformMatrix4fv(this.addr,!1,ku),Ge(e,n)}}function NM(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function RM(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Be(e,t))return;i.uniform2iv(this.addr,t),Ge(e,t)}}function IM(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Be(e,t))return;i.uniform3iv(this.addr,t),Ge(e,t)}}function PM(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Be(e,t))return;i.uniform4iv(this.addr,t),Ge(e,t)}}function UM(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function OM(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Be(e,t))return;i.uniform2uiv(this.addr,t),Ge(e,t)}}function zM(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Be(e,t))return;i.uniform3uiv(this.addr,t),Ge(e,t)}}function FM(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Be(e,t))return;i.uniform4uiv(this.addr,t),Ge(e,t)}}function No(i){return i.version===0&&(i.compareFunction=fh,i.needsUpdate=!0),i}function kM(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=No(Ru):r=Nu,e.setTexture2D(t||r,s)}function BM(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Uu,s)}function GM(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=No(Iu):r=Ou,e.setTextureCube(t||r,s)}function jM(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Pu,s)}function HM(i){switch(i){case 5126:return _M;case 35664:return TM;case 35665:return EM;case 35666:return CM;case 35674:return bM;case 35675:return AM;case 35676:return DM;case 5124:case 35670:return NM;case 35667:case 35671:return RM;case 35668:case 35672:return IM;case 35669:case 35673:return PM;case 5125:return UM;case 36294:return OM;case 36295:return zM;case 36296:return FM;case 35678:case 36198:case 36298:case 36306:case 35682:return kM;case 35679:case 36299:case 36307:return BM;case 35680:case 36300:case 36308:case 36293:return GM;case 36289:case 36303:case 36311:case 36292:return jM}}function WM(i,t){i.uniform1fv(this.addr,t)}function VM(i,t){const e=Ds(t,this.size,2);i.uniform2fv(this.addr,e)}function YM(i,t){const e=Ds(t,this.size,3);i.uniform3fv(this.addr,e)}function XM(i,t){const e=Ds(t,this.size,4);i.uniform4fv(this.addr,e)}function KM(i,t){const e=Ds(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function QM(i,t){const e=Ds(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function ZM(i,t){const e=Ds(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function qM(i,t){i.uniform1iv(this.addr,t)}function JM(i,t){i.uniform2iv(this.addr,t)}function $M(i,t){i.uniform3iv(this.addr,t)}function tg(i,t){i.uniform4iv(this.addr,t)}function eg(i,t){i.uniform1uiv(this.addr,t)}function ng(i,t){i.uniform2uiv(this.addr,t)}function ig(i,t){i.uniform3uiv(this.addr,t)}function sg(i,t){i.uniform4uiv(this.addr,t)}function rg(i,t,e){const n=this.cache,s=t.length,r=Do(e,s);Be(n,r)||(i.uniform1iv(this.addr,r),Ge(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=No(Ru):o=Nu;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function og(i,t,e){const n=this.cache,s=t.length,r=Do(e,s);Be(n,r)||(i.uniform1iv(this.addr,r),Ge(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Uu,r[o])}function ag(i,t,e){const n=this.cache,s=t.length,r=Do(e,s);Be(n,r)||(i.uniform1iv(this.addr,r),Ge(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=No(Iu):o=Ou;for(let a=0;a!==s;++a)e.setTextureCube(t[a]||o,r[a])}function lg(i,t,e){const n=this.cache,s=t.length,r=Do(e,s);Be(n,r)||(i.uniform1iv(this.addr,r),Ge(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Pu,r[o])}function cg(i){switch(i){case 5126:return WM;case 35664:return VM;case 35665:return YM;case 35666:return XM;case 35674:return KM;case 35675:return QM;case 35676:return ZM;case 5124:case 35670:return qM;case 35667:case 35671:return JM;case 35668:case 35672:return $M;case 35669:case 35673:return tg;case 5125:return eg;case 36294:return ng;case 36295:return ig;case 36296:return sg;case 35678:case 36198:case 36298:case 36306:case 35682:return rg;case 35679:case 36299:case 36307:return og;case 35680:case 36300:case 36308:case 36293:return ag;case 36289:case 36303:case 36311:case 36292:return lg}}class hg{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=HM(e.type)}}class ug{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=cg(e.type)}}class dg{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],n)}}}const Kl=/(\w+)(\])?(\[|\.)?/g;function ju(i,t){i.seq.push(t),i.map[t.id]=t}function fg(i,t,e){const n=i.name,s=n.length;for(Kl.lastIndex=0;;){const r=Kl.exec(n),o=Kl.lastIndex;let a=r[1];const l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){ju(e,c===void 0?new hg(a,i,t):new ug(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new dg(a),ju(e,u)),e=u}}}class Ro{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){const a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);fg(a,l,this)}const s=[],r=[];for(const o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&n.push(o)}return n}}function Hu(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const pg=37297;let mg=0;function Mg(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}const Wu=new Vt;function gg(i){re._getMatrix(Wu,re.workingColorSpace,i);const t=`mat3( ${Wu.elements.map(e=>e.toFixed(4))} )`;switch(re.getTransfer(i)){case Kr:return[t,"LinearTransferOETF"];case pe:return[t,"sRGBTransferOETF"];default:return Ht("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Vu(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";const o=/ERROR: 0:(\d+)/.exec(r);if(o){const a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+Mg(i.getShaderSource(t),a)}else return r}function xg(i,t){const e=gg(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const wg={[Jc]:"Linear",[$c]:"Reinhard",[th]:"Cineon",[eh]:"ACESFilmic",[ih]:"AgX",[ya]:"Neutral",[nh]:"Custom"};function vg(i,t){const e=wg[t];return e===void 0?(Ht("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Io=new K;function yg(){re.getLuminanceCoefficients(Io);const i=Io.x.toFixed(4),t=Io.y.toFixed(4),e=Io.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Sg(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(vr).join(`
`)}function Lg(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function _g(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),o=r.name;let a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function vr(i){return i!==""}function Yu(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Xu(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Tg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ql(i){return i.replace(Tg,Eg)}function Eg(i,t){const e=Qt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Ql(e)}const Cg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ku(i){return i.replace(Cg,bg)}function bg(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Qu(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}const Ag={[os]:"SHADOWMAP_TYPE_PCF",[Qs]:"SHADOWMAP_TYPE_VSM"};function Dg(i){return Ag[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const Ng={[Js]:"ENVMAP_MODE_REFRACTION"};function Rg(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Ng[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Ig={[Fr]:"ENVMAP_BLENDING_MULTIPLY",[p0]:"ENVMAP_BLENDING_MIX",[m0]:"ENVMAP_BLENDING_ADD"};function Pg(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Ig[i.combine]||"ENVMAP_BLENDING_NONE"}function Ug(i,t,e,n){const s=i.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const l=Dg(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Rg(e),u=Pg(e),d=Sg(e),f=Lg(r),p=s.createProgram();let M,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(M=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(vr).join(`
`),M.length>0&&(M+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(vr).join(`
`),m.length>0&&(m+=`
`)):(M=[Qu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(vr).join(`
`),m=[Qu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ii?"#define TONE_MAPPING":"",e.toneMapping!==ii?Qt.tonemapping_pars_fragment:"",e.toneMapping!==ii?vg("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Qt.colorspace_pars_fragment,xg("linearToOutputTexel",e.outputColorSpace),yg(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(vr).join(`
`)),o=Ql(o),o=Yu(o,e),o=Xu(o,e),a=Ql(a),a=Yu(a,e),a=Xu(a,e),o=Ku(o),a=Ku(a),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,M=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+M,m=["#define varying in",e.glslVersion===ph?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ph?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const w=g+M+o,x=g+m+a,v=Hu(s,s.VERTEX_SHADER,w),L=Hu(s,s.FRAGMENT_SHADER,x);s.attachShader(p,v),s.attachShader(p,L),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function _(T){if(i.debug.checkShaderErrors){const C=s.getProgramInfoLog(p)||"",R=s.getShaderInfoLog(v)||"",O=s.getShaderInfoLog(L)||"",A=C.trim(),U=R.trim(),N=O.trim();let P=!0,j=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(P=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,v,L);else{const z=Vu(s,v,"vertex"),Q=Vu(s,L,"fragment");le("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+A+`
`+z+`
`+Q)}else A!==""?Ht("WebGLProgram: Program Info Log:",A):(U===""||N==="")&&(j=!1);j&&(T.diagnostics={runnable:P,programLog:A,vertexShader:{log:U,prefix:M},fragmentShader:{log:N,prefix:m}})}s.deleteShader(v),s.deleteShader(L),y=new Ro(s,p),S=_g(s,p)}let y;this.getUniforms=function(){return y===void 0&&_(this),y};let S;this.getAttributes=function(){return S===void 0&&_(this),S};let E=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=s.getProgramParameter(p,pg)),E},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=mg++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=v,this.fragmentShader=L,this}let Og=0;class zg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){const s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new Fg(t),e.set(t,n)),n}}class Fg{constructor(t){this.id=Og++,this.code=t,this.usedTimes=0}}function kg(i){return i===_i||i===Vr||i===Yr}function Bg(i,t,e,n,s,r){const o=new ml,a=new zg,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(y){return l.add(y),y===0?"uv":`uv${y}`}function p(y,S,E,T,C,R){const O=T.fog,A=C.geometry,U=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?T.environment:null,N=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,P=t.get(y.envMap||U,N),j=d[y.type];let z=n.precision;y.precision!==null&&(z=n.getMaxPrecision(y.precision),z!==y.precision&&Ht("WebGLProgram.getParameters:",y.precision,"not supported, using",z,"instead."));const Q=A.morphAttributes.position||A.morphAttributes.normal||A.morphAttributes.color,et=Q!==void 0?Q.length:0;let X=0;A.morphAttributes.position!==void 0&&(X=1),A.morphAttributes.normal!==void 0&&(X=2),A.morphAttributes.color!==void 0&&(X=3);let q,k,J,it;if(j){const Lt=Kn[j];q=Lt.vertexShader,k=Lt.fragmentShader}else{q=y.vertexShader,k=y.fragmentShader;const Lt=a.getVertexShaderStage(y),oe=a.getFragmentShaderStage(y);a.update(y,Lt,oe),J=Lt.id,it=oe.id}const V=i.getRenderTarget(),$=i.state.buffers.depth.getReversed(),dt=C.isInstancedMesh===!0,ft=C.isBatchedMesh===!0,ot=!!y.map,gt=!!y.matcap,At=!!P,Rt=At&&P.isPMREMTexture===!0,Zt=!!y.aoMap,Kt=!!y.lightMap,te=!!y.bumpMap&&y.wireframe===!1,Yt=!!y.normalMap,we=!!y.displacementMap,ce=!!y.emissiveMap,_e=!!y.metalnessMap,ve=!!y.roughnessMap,Ne=y.anisotropy>0,W=y.clearcoat>0,fe=y.diffuseRoughness>0,kt=y.dispersion>0,xt=y.retroreflectivity>0,St=y.iridescence>0,be=y.sheen>0,Bt=y.transmission>0,Gt=Ne&&!!y.anisotropyMap,I=W&&!!y.clearcoatMap,b=W&&!!y.clearcoatNormalMap,H=W&&!!y.clearcoatRoughnessMap,tt=fe&&!!y.diffuseRoughnessMap,Z=St&&!!y.iridescenceMap,pt=St&&!!y.iridescenceThicknessMap,ut=be&&!!y.sheenColorMap,lt=be&&!!y.sheenRoughnessMap,at=!!y.specularMap,mt=!!y.specularColorMap,B=!!y.specularIntensityMap,ht=Bt&&!!y.transmissionMap,rt=Bt&&!!y.thicknessMap,wt=!!y.gradientMap,Mt=!!y.alphaMap,vt=y.alphaTest>0,It=!!y.alphaHash,jt=!!y.extensions;let yt=ii;y.toneMapped&&(V===null||V.isXRRenderTarget===!0)&&(yt=i.toneMapping);const Nt=Rt?P.isCompressedCubeTexture?P.image[0].mipmaps:P.mipmaps:null,zt={shaderID:j,shaderType:y.type,shaderName:y.name,vertexShader:q,fragmentShader:k,defines:y.defines,customVertexShaderID:J,customFragmentShaderID:it,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:z,batching:ft,batchingColor:ft&&C._colorsTexture!==null,instancing:dt,instancingColor:dt&&C.instanceColor!==null,instancingMorph:dt&&C.morphTexture!==null,outputColorSpace:V===null?i.outputColorSpace:V.isXRRenderTarget===!0?V.texture.colorSpace:re.workingColorSpace,alphaToCoverage:!!y.alphaToCoverage,map:ot,matcap:gt,envMap:At,envMapMode:At&&P.mapping,envMapPMREM:Rt,envMapMaxLod:Rt?Nt.length-1:null,envMapSize:Rt?Nt[0].width:null,aoMap:Zt,lightMap:Kt,bumpMap:te,normalMap:Yt,displacementMap:we,emissiveMap:ce,normalMapObjectSpace:Yt&&y.normalMapType===x0,normalMapTangentSpace:Yt&&y.normalMapType===hs,packedNormalMap:Yt&&y.normalMapType===hs&&kg(y.normalMap.format),metalnessMap:_e,roughnessMap:ve,anisotropy:Ne,anisotropyMap:Gt,clearcoat:W,clearcoatMap:I,clearcoatNormalMap:b,clearcoatRoughnessMap:H,diffuseRoughness:fe,diffuseRoughnessMap:tt,dispersion:kt,retroreflection:xt,iridescence:St,iridescenceMap:Z,iridescenceThicknessMap:pt,sheen:be,sheenColorMap:ut,sheenRoughnessMap:lt,specularMap:at,specularColorMap:mt,specularIntensityMap:B,transmission:Bt,transmissionMap:ht,thicknessMap:rt,gradientMap:wt,opaque:y.transparent===!1&&y.blending===Zs&&y.alphaToCoverage===!1,alphaMap:Mt,alphaTest:vt,alphaHash:It,combine:y.combine,mapUv:ot&&f(y.map.channel),aoMapUv:Zt&&f(y.aoMap.channel),lightMapUv:Kt&&f(y.lightMap.channel),bumpMapUv:te&&f(y.bumpMap.channel),normalMapUv:Yt&&f(y.normalMap.channel),displacementMapUv:we&&f(y.displacementMap.channel),emissiveMapUv:ce&&f(y.emissiveMap.channel),metalnessMapUv:_e&&f(y.metalnessMap.channel),roughnessMapUv:ve&&f(y.roughnessMap.channel),anisotropyMapUv:Gt&&f(y.anisotropyMap.channel),clearcoatMapUv:I&&f(y.clearcoatMap.channel),clearcoatNormalMapUv:b&&f(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:H&&f(y.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:tt&&f(y.diffuseRoughnessMap.channel),iridescenceMapUv:Z&&f(y.iridescenceMap.channel),iridescenceThicknessMapUv:pt&&f(y.iridescenceThicknessMap.channel),sheenColorMapUv:ut&&f(y.sheenColorMap.channel),sheenRoughnessMapUv:lt&&f(y.sheenRoughnessMap.channel),specularMapUv:at&&f(y.specularMap.channel),specularColorMapUv:mt&&f(y.specularColorMap.channel),specularIntensityMapUv:B&&f(y.specularIntensityMap.channel),transmissionMapUv:ht&&f(y.transmissionMap.channel),thicknessMapUv:rt&&f(y.thicknessMap.channel),alphaMapUv:Mt&&f(y.alphaMap.channel),vertexTangents:!!A.attributes.tangent&&(Yt||Ne),vertexNormals:!!A.attributes.normal,vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!A.attributes.color&&A.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!A.attributes.uv&&(ot||Mt),fog:!!O,useFog:y.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:y.wireframe===!1&&(y.flatShading===!0||A.attributes.normal===void 0&&Yt===!1&&(y.isMeshLambertMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isMeshPhysicalMaterial)),sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:$,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:A.attributes.position!==void 0,morphTargets:A.morphAttributes.position!==void 0,morphNormals:A.morphAttributes.normal!==void 0,morphColors:A.morphAttributes.color!==void 0,morphTargetsCount:et,morphTextureStride:X,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numLightProbeGrids:R.filter(Lt=>Lt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:y.dithering,shadowMapEnabled:i.shadowMap.enabled&&E.length>0,shadowMapType:i.shadowMap.type,toneMapping:yt,decodeVideoTexture:ot&&y.map.isVideoTexture===!0&&re.getTransfer(y.map.colorSpace)===pe,decodeVideoTextureEmissive:ce&&y.emissiveMap.isVideoTexture===!0&&re.getTransfer(y.emissiveMap.colorSpace)===pe,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===ye,flipSided:y.side===qe,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:jt&&y.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(jt&&y.extensions.multiDraw===!0||ft)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return zt.vertexUv1s=l.has(1),zt.vertexUv2s=l.has(2),zt.vertexUv3s=l.has(3),l.clear(),zt}function M(y){const S=[];if(y.shaderID?S.push(y.shaderID):(S.push(y.customVertexShaderID),S.push(y.customFragmentShaderID)),y.defines!==void 0)for(const E in y.defines)S.push(E),S.push(y.defines[E]);return y.isRawShaderMaterial===!1&&(m(S,y),g(S,y),S.push(i.outputColorSpace)),S.push(y.customProgramCacheKey),S.join()}function m(y,S){y.push(S.precision),y.push(S.outputColorSpace),y.push(S.envMapMode),y.push(S.envMapPMREM),y.push(S.envMapMaxLod),y.push(S.envMapSize),y.push(S.mapUv),y.push(S.alphaMapUv),y.push(S.lightMapUv),y.push(S.aoMapUv),y.push(S.bumpMapUv),y.push(S.normalMapUv),y.push(S.displacementMapUv),y.push(S.emissiveMapUv),y.push(S.metalnessMapUv),y.push(S.roughnessMapUv),y.push(S.anisotropyMapUv),y.push(S.clearcoatMapUv),y.push(S.clearcoatNormalMapUv),y.push(S.clearcoatRoughnessMapUv),y.push(S.diffuseRoughnessMapUv),y.push(S.iridescenceMapUv),y.push(S.iridescenceThicknessMapUv),y.push(S.sheenColorMapUv),y.push(S.sheenRoughnessMapUv),y.push(S.specularMapUv),y.push(S.specularColorMapUv),y.push(S.specularIntensityMapUv),y.push(S.transmissionMapUv),y.push(S.thicknessMapUv),y.push(S.combine),y.push(S.fogExp2),y.push(S.sizeAttenuation),y.push(S.morphTargetsCount),y.push(S.numSunLights),y.push(S.numDirLights),y.push(S.numPointLights),y.push(S.numSpotLights),y.push(S.numSpotLightMaps),y.push(S.numHemiLights),y.push(S.numRectAreaLights),y.push(S.numSunLightShadows),y.push(S.numDirLightShadows),y.push(S.numPointLightShadows),y.push(S.numSpotLightShadows),y.push(S.numSpotLightShadowsWithMaps),y.push(S.numLightProbes),y.push(S.numLightProbeGrids),y.push(S.shadowMapType),y.push(S.toneMapping),y.push(S.numClippingPlanes),y.push(S.numClipIntersection),y.push(S.depthPacking)}function g(y,S){o.disableAll(),S.instancing&&o.enable(0),S.instancingColor&&o.enable(1),S.instancingMorph&&o.enable(2),S.matcap&&o.enable(3),S.envMap&&o.enable(4),S.normalMapObjectSpace&&o.enable(5),S.normalMapTangentSpace&&o.enable(6),S.clearcoat&&o.enable(7),S.iridescence&&o.enable(8),S.alphaTest&&o.enable(9),S.vertexColors&&o.enable(10),S.vertexAlphas&&o.enable(11),S.vertexUv1s&&o.enable(12),S.vertexUv2s&&o.enable(13),S.vertexUv3s&&o.enable(14),S.vertexTangents&&o.enable(15),S.anisotropy&&o.enable(16),S.alphaHash&&o.enable(17),S.batching&&o.enable(18),S.dispersion&&o.enable(19),S.retroreflection&&o.enable(24),S.diffuseRoughness&&o.enable(25),S.batchingColor&&o.enable(20),S.gradientMap&&o.enable(21),S.packedNormalMap&&o.enable(22),S.vertexNormals&&o.enable(23),y.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),S.numLightProbeGrids>0&&o.enable(22),S.hasPositionAttribute&&o.enable(23),y.push(o.mask)}function w(y){const S=d[y.type];let E;if(S){const T=Kn[S];E=zp.clone(T.uniforms)}else E=y.uniforms;return E}function x(y,S){let E=h.get(S);return E!==void 0?++E.usedTimes:(E=new Ug(i,S,y,s),c.push(E),h.set(S,E)),E}function v(y){if(--y.usedTimes===0){const S=c.indexOf(y);c[S]=c[c.length-1],c.pop(),h.delete(y.cacheKey),y.destroy()}}function L(y){a.remove(y)}function _(){a.dispose()}return{getParameters:p,getProgramCacheKey:M,getUniforms:w,acquireProgram:x,releaseProgram:v,releaseShaderCache:L,programs:c,dispose:_}}function Gg(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function jg(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Zu(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function qu(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function a(d,f,p,M,m,g){let w=i[t];return w===void 0?(w={id:d.id,object:d,geometry:f,material:p,materialVariant:o(d),groupOrder:M,renderOrder:d.renderOrder,z:m,group:g},i[t]=w):(w.id=d.id,w.object=d,w.geometry=f,w.material=p,w.materialVariant=o(d),w.groupOrder=M,w.renderOrder=d.renderOrder,w.z=m,w.group=g),t++,w}function l(d,f,p,M,m,g,w){w.reversedDepth===!0&&(m=-m);const x=a(d,f,p,M,m,g);p.transmission>0?n.push(x):p.transparent===!0?s.push(x):e.push(x)}function c(d,f,p,M,m,g){const w=a(d,f,p,M,m,g);p.transmission>0?n.unshift(w):p.transparent===!0?s.unshift(w):e.unshift(w)}function h(d,f){e.length>1&&e.sort(d||jg),n.length>1&&n.sort(f||Zu),s.length>1&&s.sort(f||Zu)}function u(){for(let d=t,f=i.length;d<f;d++){const p=i[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function Hg(){let i=new WeakMap;function t(n,s){const r=i.get(n);let o;return r===void 0?(o=new qu,i.set(n,[o])):s>=r.length?(o=new qu,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function Wg(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new K,color:new Dt};break;case"SpotLight":e={position:new K,direction:new K,color:new Dt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new K,color:new Dt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new K,skyColor:new Dt,groundColor:new Dt};break;case"RectAreaLight":e={color:new Dt,position:new K,halfWidth:new K,halfHeight:new K};break}return i[t.id]=e,e}}}function Vg(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let Yg=0;function Xg(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Kg(i){const t=new Wg,e=Vg(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new K);const s=new K,r=new qt,o=new qt;function a(c){let h=0,u=0,d=0;for(let R=0;R<9;R++)n.probe[R].set(0,0,0);let f=0,p=0,M=0,m=0,g=0,w=0,x=0,v=0,L=0,_=0,y=0,S=0,E=0,T=0;c.sort(Xg);for(let R=0,O=c.length;R<O;R++){const A=c[R],U=A.color,N=A.intensity,P=A.distance;let j=null;if(A.shadow&&A.shadow.map&&(A.shadow.map.texture.format===_i?j=A.shadow.map.texture:j=A.shadow.map.depthTexture||A.shadow.map.texture),A.isAmbientLight)h+=U.r*N,u+=U.g*N,d+=U.b*N;else if(A.isLightProbe){for(let z=0;z<9;z++)n.probe[z].addScaledVector(A.sh.coefficients[z],N);T++}else if(A.isSunLight){const z=t.get(A);if(z.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){const Q=A.shadow,et=e.get(A);et.shadowIntensity=Q.intensity,et.shadowBias=Q.bias,et.shadowNormalBias=Q.normalBias,et.shadowRadius=Q.radius,et.shadowMapSize.copy(Q.mapSize).multiply(Q.getFrameExtents()),n.sunShadow[p]=et,n.sunShadowMap[p]=j;const X=Q.getViewportCount();for(let q=0;q<X;q++)n.sunShadowMatrix[M+q]=Q.getMatrix(q),n.sunShadowCascade[M+q]=Q._cascadeData[q];M+=X,p++}n.sun[f]=z,f++}else if(A.isDirectionalLight){const z=t.get(A);if(z.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){const Q=A.shadow,et=e.get(A);et.shadowIntensity=Q.intensity,et.shadowBias=Q.bias,et.shadowNormalBias=Q.normalBias,et.shadowRadius=Q.radius,et.shadowMapSize=Q.mapSize,n.directionalShadow[m]=et,n.directionalShadowMap[m]=j,n.directionalShadowMatrix[m]=A.shadow.matrix,L++}n.directional[m]=z,m++}else if(A.isSpotLight){const z=t.get(A);z.position.setFromMatrixPosition(A.matrixWorld),z.color.copy(U).multiplyScalar(N),z.distance=P,z.coneCos=Math.cos(A.angle),z.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),z.decay=A.decay,n.spot[w]=z;const Q=A.shadow;if(A.map&&(n.spotLightMap[S]=A.map,S++,Q.updateMatrices(A),A.castShadow&&E++),n.spotLightMatrix[w]=Q.matrix,A.castShadow){const et=e.get(A);et.shadowIntensity=Q.intensity,et.shadowBias=Q.bias,et.shadowNormalBias=Q.normalBias,et.shadowRadius=Q.radius,et.shadowMapSize=Q.mapSize,n.spotShadow[w]=et,n.spotShadowMap[w]=j,y++}w++}else if(A.isRectAreaLight){const z=t.get(A);z.color.copy(U).multiplyScalar(N),z.halfWidth.set(A.width*.5,0,0),z.halfHeight.set(0,A.height*.5,0),n.rectArea[x]=z,x++}else if(A.isPointLight){const z=t.get(A);if(z.color.copy(A.color).multiplyScalar(A.intensity),z.distance=A.distance,z.decay=A.decay,A.castShadow){const Q=A.shadow,et=e.get(A);et.shadowIntensity=Q.intensity,et.shadowBias=Q.bias,et.shadowNormalBias=Q.normalBias,et.shadowRadius=Q.radius,et.shadowMapSize=Q.mapSize,et.shadowCameraNear=Q.camera.near,et.shadowCameraFar=Q.camera.far,n.pointShadow[g]=et,n.pointShadowMap[g]=j,n.pointShadowMatrix[g]=A.shadow.matrix,_++}n.point[g]=z,g++}else if(A.isHemisphereLight){const z=t.get(A);z.skyColor.copy(A.color).multiplyScalar(N),z.groundColor.copy(A.groundColor).multiplyScalar(N),n.hemi[v]=z,v++}}x>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Et.LTC_FLOAT_1,n.rectAreaLTC2=Et.LTC_FLOAT_2):(n.rectAreaLTC1=Et.LTC_HALF_1,n.rectAreaLTC2=Et.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const C=n.hash;(C.sunLength!==f||C.directionalLength!==m||C.pointLength!==g||C.spotLength!==w||C.rectAreaLength!==x||C.hemiLength!==v||C.numSunShadows!==p||C.numDirectionalShadows!==L||C.numPointShadows!==_||C.numSpotShadows!==y||C.numSpotMaps!==S||C.numLightProbes!==T)&&(n.sun.length=f,n.directional.length=m,n.spot.length=w,n.rectArea.length=x,n.point.length=g,n.hemi.length=v,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=M,n.sunShadowCascade.length=M,n.directionalShadow.length=L,n.directionalShadowMap.length=L,n.directionalShadowMatrix.length=L,n.pointShadow.length=_,n.pointShadowMap.length=_,n.pointShadowMatrix.length=_,n.spotShadow.length=y,n.spotShadowMap.length=y,n.spotLightMatrix.length=y+S-E,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=T,C.sunLength=f,C.directionalLength=m,C.pointLength=g,C.spotLength=w,C.rectAreaLength=x,C.hemiLength=v,C.numSunShadows=p,C.numDirectionalShadows=L,C.numPointShadows=_,C.numSpotShadows=y,C.numSpotMaps=S,C.numLightProbes=T,n.version=Yg++)}function l(c,h){let u=0,d=0,f=0,p=0,M=0,m=0;const g=h.matrixWorldInverse;for(let w=0,x=c.length;w<x;w++){const v=c[w];if(v.isSunLight){const L=n.sun[u];L.direction.setFromMatrixPosition(v.matrixWorld),L.direction.transformDirection(g),u++}else if(v.isDirectionalLight){const L=n.directional[d];L.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),L.direction.sub(s),L.direction.transformDirection(g),d++}else if(v.isSpotLight){const L=n.spot[p];L.position.setFromMatrixPosition(v.matrixWorld),L.position.applyMatrix4(g),L.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),L.direction.sub(s),L.direction.transformDirection(g),p++}else if(v.isRectAreaLight){const L=n.rectArea[M];L.position.setFromMatrixPosition(v.matrixWorld),L.position.applyMatrix4(g),o.identity(),r.copy(v.matrixWorld),r.premultiply(g),o.extractRotation(r),L.halfWidth.set(v.width*.5,0,0),L.halfHeight.set(0,v.height*.5,0),L.halfWidth.applyMatrix4(o),L.halfHeight.applyMatrix4(o),M++}else if(v.isPointLight){const L=n.point[f];L.position.setFromMatrixPosition(v.matrixWorld),L.position.applyMatrix4(g),f++}else if(v.isHemisphereLight){const L=n.hemi[m];L.direction.setFromMatrixPosition(v.matrixWorld),L.direction.transformDirection(g),m++}}}return{setup:a,setupView:l,state:n}}function Ju(i){const t=new Kg(i),e=[],n=[],s=[];function r(u){h.camera=u,e.length=0,n.length=0,s.length=0}function o(u){u.isLightProbeGrid?s.push(u):e.push(u)}function a(u){n.push(u)}function l(){t.setup(e),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(e,u)}const h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function Qg(i){let t=new WeakMap;function e(s,r=0){const o=t.get(s);let a;return o===void 0?(a=new Ju(i),t.set(s,[a])):r>=o.length?(a=new Ju(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}const Zg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,qg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Jg=[new K(1,0,0),new K(-1,0,0),new K(0,1,0),new K(0,-1,0),new K(0,0,1),new K(0,0,-1)],$g=[new K(0,-1,0),new K(0,-1,0),new K(0,0,1),new K(0,0,-1),new K(0,-1,0),new K(0,-1,0)],$u=new qt,yr=new K,Zl=new K;function tx(i,t,e){let n=new _s;const s=new Ct,r=new Ct,o=new ge,a=new hu,l=new Hp,c={},h=e.maxTextureSize,u={[Gn]:qe,[qe]:Gn,[ye]:ye},d=new Ve({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ct},radius:{value:4}},vertexShader:Zg,fragmentShader:qg}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const p=new Ae;p.setAttribute("position",new Ce(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const M=new Jt(p,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=os;let g=this.type;this.render=function(_,y,S){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||_.length===0)return;this.type===Qf&&(Ht("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=os);const E=i.getRenderTarget(),T=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),R=i.state;R.setBlending(as),R.buffers.depth.getReversed()===!0?R.buffers.color.setClear(0,0,0,0):R.buffers.color.setClear(1,1,1,1),R.buffers.depth.setTest(!0),R.setScissorTest(!1);const O=g!==this.type;O&&y.traverse(function(A){A.material&&(Array.isArray(A.material)?A.material.forEach(U=>U.needsUpdate=!0):A.material.needsUpdate=!0)});for(let A=0,U=_.length;A<U;A++){const N=_[A],P=N.shadow;if(P===void 0){Ht("WebGLShadowMap:",N,"has no shadow.");continue}if(P.autoUpdate===!1&&P.needsUpdate===!1)continue;s.copy(P.mapSize);const j=P.getFrameExtents();s.multiply(j),r.copy(P.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/j.x),s.x=r.x*j.x,P.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/j.y),s.y=r.y*j.y,P.mapSize.y=r.y));const z=i.state.buffers.depth.getReversed();if(P.camera._reversedDepth=z,P.map===null||O===!0){if(P.map!==null&&(P.map.depthTexture!==null&&(P.map.depthTexture.dispose(),P.map.depthTexture=null),P.map.dispose()),this.type===Qs){if(N.isPointLight){Ht("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}P.map=new yn(s.x,s.y,{format:_i,type:Dn,minFilter:Re,magFilter:Re,generateMipmaps:!1}),P.map.texture.name=N.name+".shadowMap",P.map.depthTexture=new Ki(s.x,s.y,An),P.map.depthTexture.name=N.name+".shadowMapDepth",P.map.depthTexture.format=Li,P.map.depthTexture.compareFunction=null,P.map.depthTexture.minFilter=Fe,P.map.depthTexture.magFilter=Fe}else N.isPointLight?(P.map=new Xl(s.x),P.map.depthTexture=new $h(s.x,Hn)):(P.map=new yn(s.x,s.y),P.map.depthTexture=new Ki(s.x,s.y,Hn)),P.map.depthTexture.name=N.name+".shadowMap",P.map.depthTexture.format=Li,this.type===os?(P.map.depthTexture.compareFunction=z?dh:uh,P.map.depthTexture.minFilter=Re,P.map.depthTexture.magFilter=Re):(P.map.depthTexture.compareFunction=null,P.map.depthTexture.minFilter=Fe,P.map.depthTexture.magFilter=Fe);P.camera.updateProjectionMatrix()}P.map.isWebGLCubeRenderTarget!==!0&&(P.map.width!==s.x||P.map.height!==s.y)&&P.map.setSize(s.x,s.y);const Q=P.map.isWebGLCubeRenderTarget?6:P.getViewportCount();N.isPointLight!==!0&&P.updateMatrices(N,S);const et=P.camera.layers.mask&4294967294?P.camera.layers:S.layers;for(let X=0;X<Q;X++){const q=P.getCamera(X);if(N.isPointLight){const k=P.camera,J=P.matrix,it=N.distance||k.far;it!==k.far&&(k.far=it,k.updateProjectionMatrix()),yr.setFromMatrixPosition(N.matrixWorld),k.position.copy(yr),Zl.copy(k.position),Zl.add(Jg[X]),k.up.copy($g[X]),k.lookAt(Zl),k.updateMatrixWorld(),J.makeTranslation(-yr.x,-yr.y,-yr.z),$u.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),P._frustum.setFromProjectionMatrix($u,k.coordinateSystem,k.reversedDepth)}if(P.map.isWebGLCubeRenderTarget)i.setRenderTarget(P.map,X),i.clear();else{X===0&&(i.setRenderTarget(P.map),i.clear());const k=P.getViewport(X);o.set(r.x*k.x,r.y*k.y,r.x*k.z,r.y*k.w),R.viewport(o)}n=P.getFrustum(X),v(y,S,q,N,et,this.type)}P.isPointLightShadow!==!0&&this.type===Qs&&w(P,S),P.needsUpdate=!1}g=this.type,m.needsUpdate=!1,i.setRenderTarget(E,T,C)};function w(_,y){const S=t.update(M);d.defines.VSM_SAMPLES!==_.blurSamples&&(d.defines.VSM_SAMPLES=_.blurSamples,f.defines.VSM_SAMPLES=_.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),_.mapPass===null?_.mapPass=new yn(s.x,s.y,{format:_i,type:Dn}):(_.mapPass.width!==_.map.width||_.mapPass.height!==_.map.height)&&_.mapPass.setSize(_.map.width,_.map.height),d.uniforms.shadow_pass.value=_.map.depthTexture,d.uniforms.resolution.value.set(_.map.width,_.map.height),d.uniforms.radius.value=_.radius,i.setRenderTarget(_.mapPass),i.clear(),i.renderBufferDirect(y,null,S,d,M,null),f.uniforms.shadow_pass.value=_.mapPass.texture,f.uniforms.resolution.value.set(_.map.width,_.map.height),f.uniforms.radius.value=_.radius,i.setRenderTarget(_.map),i.clear(),i.renderBufferDirect(y,null,S,f,M,null)}function x(_,y,S,E){let T=null;const C=S.isPointLight===!0?_.customDistanceMaterial:_.customDepthMaterial;if(C!==void 0)T=C;else if(T=S.isPointLight===!0?l:a,i.localClippingEnabled&&y.clipShadows===!0&&Array.isArray(y.clippingPlanes)&&y.clippingPlanes.length!==0||y.displacementMap&&y.displacementScale!==0||y.alphaMap&&y.alphaTest>0||y.map&&y.alphaTest>0||y.alphaToCoverage===!0){const R=T.uuid,O=y.uuid;let A=c[R];A===void 0&&(A={},c[R]=A);let U=A[O];U===void 0&&(U=T.clone(),A[O]=U,y.addEventListener("dispose",L)),T=U}if(T.visible=y.visible,T.wireframe=y.wireframe,E===Qs?T.side=y.shadowSide!==null?y.shadowSide:y.side:T.side=y.shadowSide!==null?y.shadowSide:u[y.side],T.alphaMap=y.alphaMap,T.alphaTest=y.alphaToCoverage===!0?.5:y.alphaTest,T.map=y.map,T.clipShadows=y.clipShadows,T.clippingPlanes=y.clippingPlanes,T.clipIntersection=y.clipIntersection,T.displacementMap=y.displacementMap,T.displacementScale=y.displacementScale,T.displacementBias=y.displacementBias,T.wireframeLinewidth=y.wireframeLinewidth,T.linewidth=y.linewidth,S.isPointLight===!0&&T.isMeshDistanceMaterial===!0){const R=i.properties.get(T);R.light=S}return T}function v(_,y,S,E,T,C){if(_.visible===!1)return;if(_.layers.test(T)&&(_.isMesh||_.isLine||_.isPoints)&&(_.castShadow||_.receiveShadow&&C===Qs)&&(!_.frustumCulled||_.intersectsFrustum(n))){_.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,_.matrixWorld);const A=t.update(_),U=_.material;if(Array.isArray(U)){const N=A.groups;for(let P=0,j=N.length;P<j;P++){const z=N[P],Q=U[z.materialIndex];if(Q&&Q.visible){const et=x(_,Q,E,C);_.onBeforeShadow(i,_,y,S,A,et,z),i.renderBufferDirect(S,null,A,et,_,z),_.onAfterShadow(i,_,y,S,A,et,z)}}}else if(U.visible){const N=x(_,U,E,C);_.onBeforeShadow(i,_,y,S,A,N,null),i.renderBufferDirect(S,null,A,N,_,null),_.onAfterShadow(i,_,y,S,A,N,null)}}const O=_.children;for(let A=0,U=O.length;A<U;A++)v(O[A],y,S,E,T,C)}function L(_){_.target.removeEventListener("dispose",L);for(const S in c){const E=c[S],T=_.target.uuid;T in E&&(E[T].dispose(),delete E[T])}}}function ex(i,t){function e(){let B=!1;const ht=new ge;let rt=null;const wt=new ge(0,0,0,0);return{setMask:function(Mt){rt!==Mt&&!B&&(i.colorMask(Mt,Mt,Mt,Mt),rt=Mt)},setLocked:function(Mt){B=Mt},setClear:function(Mt,vt,It,jt,yt){yt===!0&&(Mt*=jt,vt*=jt,It*=jt),ht.set(Mt,vt,It,jt),wt.equals(ht)===!1&&(i.clearColor(Mt,vt,It,jt),wt.copy(ht))},reset:function(){B=!1,rt=null,wt.set(-1,0,0,0)}}}function n(){let B=!1,ht=!1,rt=null,wt=null,Mt=null;return{setReversed:function(vt){if(ht!==vt){const It=t.get("EXT_clip_control");vt?It.clipControlEXT(It.LOWER_LEFT_EXT,It.ZERO_TO_ONE_EXT):It.clipControlEXT(It.LOWER_LEFT_EXT,It.NEGATIVE_ONE_TO_ONE_EXT),ht=vt;const jt=Mt;Mt=null,this.setClear(jt)}},getReversed:function(){return ht},setTest:function(vt){vt?$(i.DEPTH_TEST):dt(i.DEPTH_TEST)},setMask:function(vt){rt!==vt&&!B&&(i.depthMask(vt),rt=vt)},setFunc:function(vt){if(ht&&(vt=A0[vt]),wt!==vt){switch(vt){case pa:i.depthFunc(i.NEVER);break;case ma:i.depthFunc(i.ALWAYS);break;case Ma:i.depthFunc(i.LESS);break;case qs:i.depthFunc(i.LEQUAL);break;case ga:i.depthFunc(i.EQUAL);break;case xa:i.depthFunc(i.GEQUAL);break;case wa:i.depthFunc(i.GREATER);break;case va:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}wt=vt}},setLocked:function(vt){B=vt},setClear:function(vt){Mt!==vt&&(Mt=vt,ht&&(vt=1-vt),i.clearDepth(vt))},reset:function(){B=!1,rt=null,wt=null,Mt=null,ht=!1}}}function s(){let B=!1,ht=null,rt=null,wt=null,Mt=null,vt=null,It=null,jt=null,yt=null;return{setTest:function(Nt){B||(Nt?$(i.STENCIL_TEST):dt(i.STENCIL_TEST))},setMask:function(Nt){ht!==Nt&&!B&&(i.stencilMask(Nt),ht=Nt)},setFunc:function(Nt,zt,Lt){(rt!==Nt||wt!==zt||Mt!==Lt)&&(i.stencilFunc(Nt,zt,Lt),rt=Nt,wt=zt,Mt=Lt)},setOp:function(Nt,zt,Lt){(vt!==Nt||It!==zt||jt!==Lt)&&(i.stencilOp(Nt,zt,Lt),vt=Nt,It=zt,jt=Lt)},setLocked:function(Nt){B=Nt},setClear:function(Nt){yt!==Nt&&(i.clearStencil(Nt),yt=Nt)},reset:function(){B=!1,ht=null,rt=null,wt=null,Mt=null,vt=null,It=null,jt=null,yt=null}}}const r=new e,o=new n,a=new s;let l={};const c=new WeakMap;let h={},u={},d={},f=new WeakMap,p=[],M=null,m=!1,g=null,w=null,x=null,v=null,L=null,_=null,y=null,S=new Dt(0,0,0),E=0,T=!1,C=null,R=null,O=null,A=null,U=null;const N=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let P=!1,j=0;const z=i.getParameter(i.VERSION);z.indexOf("WebGL")!==-1?(j=parseFloat(/^WebGL (\d)/.exec(z)[1]),P=j>=1):z.indexOf("OpenGL ES")!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),P=j>=2);let Q=null,et={};const X=i.getParameter(i.SCISSOR_BOX),q=i.getParameter(i.VIEWPORT),k=new ge().fromArray(X),J=new ge().fromArray(q);function it(B,ht,rt,wt){const Mt=new Uint8Array(4),vt=i.createTexture();i.bindTexture(B,vt),i.texParameteri(B,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(B,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let It=0;It<rt;It++)B===i.TEXTURE_3D||B===i.TEXTURE_2D_ARRAY?i.texImage3D(ht,0,i.RGBA,1,1,wt,0,i.RGBA,i.UNSIGNED_BYTE,Mt):i.texImage2D(ht+It,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Mt);return vt}const V={};V[i.TEXTURE_2D]=it(i.TEXTURE_2D,i.TEXTURE_2D,1),V[i.TEXTURE_CUBE_MAP]=it(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),V[i.TEXTURE_2D_ARRAY]=it(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),V[i.TEXTURE_3D]=it(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),$(i.DEPTH_TEST),o.setFunc(qs),te(!1),Yt(Xc),$(i.CULL_FACE),Zt(as);function $(B){h[B]!==!0&&(i.enable(B),h[B]=!0)}function dt(B){h[B]!==!1&&(i.disable(B),h[B]=!1)}function ft(B,ht){return d[B]!==ht?(i.bindFramebuffer(B,ht),d[B]=ht,B===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=ht),B===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=ht),!0):!1}function ot(B,ht){let rt=p,wt=!1;if(B){rt=f.get(ht),rt===void 0&&(rt=[],f.set(ht,rt));const Mt=B.textures;if(rt.length!==Mt.length||rt[0]!==i.COLOR_ATTACHMENT0){for(let vt=0,It=Mt.length;vt<It;vt++)rt[vt]=i.COLOR_ATTACHMENT0+vt;rt.length=Mt.length,wt=!0}}else rt[0]!==i.BACK&&(rt[0]=i.BACK,wt=!0);wt&&i.drawBuffers(rt)}function gt(B){return M!==B?(i.useProgram(B),M=B,!0):!1}const At={[ls]:i.FUNC_ADD,[qf]:i.FUNC_SUBTRACT,[Jf]:i.FUNC_REVERSE_SUBTRACT};At[$f]=i.MIN,At[t0]=i.MAX;const Rt={[e0]:i.ZERO,[n0]:i.ONE,[i0]:i.SRC_COLOR,[Zc]:i.SRC_ALPHA,[c0]:i.SRC_ALPHA_SATURATE,[a0]:i.DST_COLOR,[r0]:i.DST_ALPHA,[s0]:i.ONE_MINUS_SRC_COLOR,[qc]:i.ONE_MINUS_SRC_ALPHA,[l0]:i.ONE_MINUS_DST_COLOR,[o0]:i.ONE_MINUS_DST_ALPHA,[h0]:i.CONSTANT_COLOR,[u0]:i.ONE_MINUS_CONSTANT_COLOR,[d0]:i.CONSTANT_ALPHA,[f0]:i.ONE_MINUS_CONSTANT_ALPHA};function Zt(B,ht,rt,wt,Mt,vt,It,jt,yt,Nt){if(B===as){m===!0&&(dt(i.BLEND),m=!1);return}if(m===!1&&($(i.BLEND),m=!0),B!==Zf){if(B!==g||Nt!==T){if((w!==ls||L!==ls)&&(i.blendEquation(i.FUNC_ADD),w=ls,L=ls),Nt)switch(B){case Zs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case fa:i.blendFunc(i.ONE,i.ONE);break;case Kc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Qc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:le("WebGLState: Invalid blending: ",B);break}else switch(B){case Zs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case fa:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Kc:le("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Qc:le("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:le("WebGLState: Invalid blending: ",B);break}x=null,v=null,_=null,y=null,S.set(0,0,0),E=0,g=B,T=Nt}return}Mt=Mt||ht,vt=vt||rt,It=It||wt,(ht!==w||Mt!==L)&&(i.blendEquationSeparate(At[ht],At[Mt]),w=ht,L=Mt),(rt!==x||wt!==v||vt!==_||It!==y)&&(i.blendFuncSeparate(Rt[rt],Rt[wt],Rt[vt],Rt[It]),x=rt,v=wt,_=vt,y=It),(jt.equals(S)===!1||yt!==E)&&(i.blendColor(jt.r,jt.g,jt.b,yt),S.copy(jt),E=yt),g=B,T=!1}function Kt(B,ht){B.side===ye?dt(i.CULL_FACE):$(i.CULL_FACE);let rt=B.side===qe;ht&&(rt=!rt),te(rt),B.blending===Zs&&B.transparent===!1?Zt(as):Zt(B.blending,B.blendEquation,B.blendSrc,B.blendDst,B.blendEquationAlpha,B.blendSrcAlpha,B.blendDstAlpha,B.blendColor,B.blendAlpha,B.premultipliedAlpha),o.setFunc(B.depthFunc),o.setTest(B.depthTest),o.setMask(B.depthWrite),r.setMask(B.colorWrite);const wt=B.stencilWrite;a.setTest(wt),wt&&(a.setMask(B.stencilWriteMask),a.setFunc(B.stencilFunc,B.stencilRef,B.stencilFuncMask),a.setOp(B.stencilFail,B.stencilZFail,B.stencilZPass)),ce(B.polygonOffset,B.polygonOffsetFactor,B.polygonOffsetUnits),B.alphaToCoverage===!0?$(i.SAMPLE_ALPHA_TO_COVERAGE):dt(i.SAMPLE_ALPHA_TO_COVERAGE)}function te(B){C!==B&&(B?i.frontFace(i.CW):i.frontFace(i.CCW),C=B)}function Yt(B){B!==Xf?($(i.CULL_FACE),B!==R&&(B===Xc?i.cullFace(i.BACK):B===Kf?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):dt(i.CULL_FACE),R=B}function we(B){B!==O&&(P&&i.lineWidth(B),O=B)}function ce(B,ht,rt){B?($(i.POLYGON_OFFSET_FILL),(A!==ht||U!==rt)&&(A=ht,U=rt,o.getReversed()&&(ht=-ht,rt=-rt),i.polygonOffset(ht,rt))):dt(i.POLYGON_OFFSET_FILL)}function _e(B){B?$(i.SCISSOR_TEST):dt(i.SCISSOR_TEST)}function ve(B){B===void 0&&(B=i.TEXTURE0+N-1),Q!==B&&(i.activeTexture(B),Q=B)}function Ne(B,ht,rt){rt===void 0&&(Q===null?rt=i.TEXTURE0+N-1:rt=Q);let wt=et[rt];wt===void 0&&(wt={type:void 0,texture:void 0},et[rt]=wt),(wt.type!==B||wt.texture!==ht)&&(Q!==rt&&(i.activeTexture(rt),Q=rt),i.bindTexture(B,ht||V[B]),wt.type=B,wt.texture=ht)}function W(){const B=et[Q];B!==void 0&&B.type!==void 0&&(i.bindTexture(B.type,null),B.type=void 0,B.texture=void 0)}function fe(){try{i.compressedTexImage2D(...arguments)}catch(B){le("WebGLState:",B)}}function kt(){try{i.compressedTexImage3D(...arguments)}catch(B){le("WebGLState:",B)}}function xt(){try{i.texSubImage2D(...arguments)}catch(B){le("WebGLState:",B)}}function St(){try{i.texSubImage3D(...arguments)}catch(B){le("WebGLState:",B)}}function be(){try{i.compressedTexSubImage2D(...arguments)}catch(B){le("WebGLState:",B)}}function Bt(){try{i.compressedTexSubImage3D(...arguments)}catch(B){le("WebGLState:",B)}}function Gt(){try{i.texStorage2D(...arguments)}catch(B){le("WebGLState:",B)}}function I(){try{i.texStorage3D(...arguments)}catch(B){le("WebGLState:",B)}}function b(){try{i.texImage2D(...arguments)}catch(B){le("WebGLState:",B)}}function H(){try{i.texImage3D(...arguments)}catch(B){le("WebGLState:",B)}}function tt(B){return u[B]!==void 0?u[B]:i.getParameter(B)}function Z(B,ht){u[B]!==ht&&(i.pixelStorei(B,ht),u[B]=ht)}function pt(B){k.equals(B)===!1&&(i.scissor(B.x,B.y,B.z,B.w),k.copy(B))}function ut(B){J.equals(B)===!1&&(i.viewport(B.x,B.y,B.z,B.w),J.copy(B))}function lt(B,ht){let rt=c.get(ht);rt===void 0&&(rt=new WeakMap,c.set(ht,rt));let wt=rt.get(B);wt===void 0&&(wt=i.getUniformBlockIndex(ht,B.name),i.uniformBlockBinding(ht,wt,wt),rt.set(B,wt))}function at(B,ht,rt){const Mt=c.get(ht).get(B);l[Mt]!==rt&&(i.bindBufferBase(i.UNIFORM_BUFFER,Mt,rt),l[Mt]=rt)}function mt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},Q=null,et={},d={},l={},f=new WeakMap,p=[],M=null,m=!1,g=null,w=null,x=null,v=null,L=null,_=null,y=null,S=new Dt(0,0,0),E=0,T=!1,C=null,R=null,O=null,A=null,U=null,k.set(0,0,i.canvas.width,i.canvas.height),J.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:$,disable:dt,bindFramebuffer:ft,drawBuffers:ot,useProgram:gt,setBlending:Zt,setMaterial:Kt,setFlipSided:te,setCullFace:Yt,setLineWidth:we,setPolygonOffset:ce,setScissorTest:_e,activeTexture:ve,bindTexture:Ne,unbindTexture:W,compressedTexImage2D:fe,compressedTexImage3D:kt,texImage2D:b,texImage3D:H,pixelStorei:Z,getParameter:tt,updateUBOMapping:lt,uniformBlockBinding:at,texStorage2D:Gt,texStorage3D:I,texSubImage2D:xt,texSubImage3D:St,compressedTexSubImage2D:be,compressedTexSubImage3D:Bt,scissor:pt,viewport:ut,reset:mt}}function nx(i,t,e,n,s,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ct,h=new WeakMap,u=new Set;let d;const f=new WeakMap,p=new Set,M=new FinalizationRegistry(I=>p.delete(I));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(I,b){return m?new OffscreenCanvas(I,b):nr("canvas")}function w(I,b,H){let tt=1;const Z=Gt(I);if((Z.width>H||Z.height>H)&&(tt=H/Math.max(Z.width,Z.height)),tt<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){const pt=Math.floor(tt*Z.width),ut=Math.floor(tt*Z.height);d===void 0&&(d=g(pt,ut));const lt=b?g(pt,ut):d;return lt.width=pt,lt.height=ut,lt.getContext("2d").drawImage(I,0,0,pt,ut),Ht("WebGLRenderer: Texture has been resized from ("+Z.width+"x"+Z.height+") to ("+pt+"x"+ut+")."),lt}else return"data"in I&&Ht("WebGLRenderer: Image in DataTexture is too big ("+Z.width+"x"+Z.height+")."),I;return I}function x(I){return I.generateMipmaps}function v(I){i.generateMipmap(I)}function L(I){return I.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?i.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function _(I,b,H,tt,Z,pt=!1){if(I!==null){if(i[I]!==void 0)return i[I];Ht("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let ut;tt&&(ut=t.get("EXT_texture_norm16"),ut||Ht("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let lt=b;if(b===i.RED&&(H===i.FLOAT&&(lt=i.R32F),H===i.HALF_FLOAT&&(lt=i.R16F),H===i.UNSIGNED_BYTE&&(lt=i.R8),H===i.UNSIGNED_SHORT&&ut&&(lt=ut.R16_EXT),H===i.SHORT&&ut&&(lt=ut.R16_SNORM_EXT)),b===i.RED_INTEGER&&(H===i.UNSIGNED_BYTE&&(lt=i.R8UI),H===i.UNSIGNED_SHORT&&(lt=i.R16UI),H===i.UNSIGNED_INT&&(lt=i.R32UI),H===i.BYTE&&(lt=i.R8I),H===i.SHORT&&(lt=i.R16I),H===i.INT&&(lt=i.R32I)),b===i.RG&&(H===i.FLOAT&&(lt=i.RG32F),H===i.HALF_FLOAT&&(lt=i.RG16F),H===i.UNSIGNED_BYTE&&(lt=i.RG8),H===i.UNSIGNED_SHORT&&ut&&(lt=ut.RG16_EXT),H===i.SHORT&&ut&&(lt=ut.RG16_SNORM_EXT)),b===i.RG_INTEGER&&(H===i.UNSIGNED_BYTE&&(lt=i.RG8UI),H===i.UNSIGNED_SHORT&&(lt=i.RG16UI),H===i.UNSIGNED_INT&&(lt=i.RG32UI),H===i.BYTE&&(lt=i.RG8I),H===i.SHORT&&(lt=i.RG16I),H===i.INT&&(lt=i.RG32I)),b===i.RGB_INTEGER&&(H===i.UNSIGNED_BYTE&&(lt=i.RGB8UI),H===i.UNSIGNED_SHORT&&(lt=i.RGB16UI),H===i.UNSIGNED_INT&&(lt=i.RGB32UI),H===i.BYTE&&(lt=i.RGB8I),H===i.SHORT&&(lt=i.RGB16I),H===i.INT&&(lt=i.RGB32I)),b===i.RGBA_INTEGER&&(H===i.UNSIGNED_BYTE&&(lt=i.RGBA8UI),H===i.UNSIGNED_SHORT&&(lt=i.RGBA16UI),H===i.UNSIGNED_INT&&(lt=i.RGBA32UI),H===i.BYTE&&(lt=i.RGBA8I),H===i.SHORT&&(lt=i.RGBA16I),H===i.INT&&(lt=i.RGBA32I)),b===i.RGB&&(H===i.UNSIGNED_SHORT&&ut&&(lt=ut.RGB16_EXT),H===i.SHORT&&ut&&(lt=ut.RGB16_SNORM_EXT),H===i.UNSIGNED_INT_5_9_9_9_REV&&(lt=i.RGB9_E5),H===i.UNSIGNED_INT_10F_11F_11F_REV&&(lt=i.R11F_G11F_B10F)),b===i.RGBA){const at=pt?Kr:re.getTransfer(Z);H===i.FLOAT&&(lt=i.RGBA32F),H===i.HALF_FLOAT&&(lt=i.RGBA16F),H===i.UNSIGNED_BYTE&&(lt=at===pe?i.SRGB8_ALPHA8:i.RGBA8),H===i.UNSIGNED_SHORT&&ut&&(lt=ut.RGBA16_EXT),H===i.SHORT&&ut&&(lt=ut.RGBA16_SNORM_EXT),H===i.UNSIGNED_SHORT_4_4_4_4&&(lt=i.RGBA4),H===i.UNSIGNED_SHORT_5_5_5_1&&(lt=i.RGB5_A1)}return(lt===i.R16F||lt===i.R32F||lt===i.RG16F||lt===i.RG32F||lt===i.RGBA16F||lt===i.RGBA32F)&&t.get("EXT_color_buffer_float"),lt}function y(I,b){let H;return I?b===null||b===Hn||b===Gi?H=i.DEPTH24_STENCIL8:b===An?H=i.DEPTH32F_STENCIL8:b===tr&&(H=i.DEPTH24_STENCIL8,Ht("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Hn||b===Gi?H=i.DEPTH_COMPONENT24:b===An?H=i.DEPTH_COMPONENT32F:b===tr&&(H=i.DEPTH_COMPONENT16),H}function S(I,b){return x(I)===!0||I.isFramebufferTexture&&I.minFilter!==Fe&&I.minFilter!==Re?Math.log2(Math.max(b.width,b.height))+1:I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?b.mipmaps.length:1}function E(I){const b=new WeakRef(I);n.get(I).__ref=b,p.add(b),M.register(I,b,b)}function T(I){const b=n.get(I).__ref;b!==void 0&&(p.delete(b),M.unregister(b))}function C(I){O(I.target)}function R(I){A(I.target)}function O(I){I.removeEventListener("dispose",C),T(I),N(I),I.isVideoTexture&&h.delete(I),I.isHTMLTexture&&u.delete(I)}function A(I){I.removeEventListener("dispose",R),T(I),j(I)}function U(){for(const I of p){const b=I.deref();b!==void 0&&(b.isRenderTarget===!0?A(b):O(b))}p.clear(),u.clear()}function N(I){const b=n.get(I);if(b.__webglInit===void 0)return;const H=I.source,tt=f.get(H);if(tt){const Z=tt[b.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&P(I),Object.keys(tt).length===0&&f.delete(H)}n.remove(I)}function P(I){const b=n.get(I);i.deleteTexture(b.__webglTexture);const H=I.source,tt=f.get(H);delete tt[b.__cacheKey],o.memory.textures--}function j(I){const b=n.get(I);b.__depthDisposeCallback&&b.__depthDisposeCallback();const H=I.depthTexture;if(H&&H.renderTarget===I&&O(H),I.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(b.__webglFramebuffer[Z]))for(let pt=0;pt<b.__webglFramebuffer[Z].length;pt++)i.deleteFramebuffer(b.__webglFramebuffer[Z][pt]);else i.deleteFramebuffer(b.__webglFramebuffer[Z]);b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer[Z])}else{if(Array.isArray(b.__webglFramebuffer))for(let Z=0;Z<b.__webglFramebuffer.length;Z++)i.deleteFramebuffer(b.__webglFramebuffer[Z]);else i.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&i.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let Z=0;Z<b.__webglColorRenderbuffer.length;Z++)b.__webglColorRenderbuffer[Z]&&i.deleteRenderbuffer(b.__webglColorRenderbuffer[Z]);b.__webglDepthRenderbuffer&&i.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const tt=I.textures;for(let Z=0,pt=tt.length;Z<pt;Z++){const ut=n.get(tt[Z]);ut.__webglTexture&&(i.deleteTexture(ut.__webglTexture),o.memory.textures--),n.remove(tt[Z])}n.remove(I)}let z=0;function Q(){z=0}function et(){return z}function X(I){z=I}function q(){const I=z;return I>=s.maxTextures&&Ht("WebGLTextures: Trying to use "+(I+1)+" texture units while this GPU supports only "+s.maxTextures),z+=1,I}function k(I){const b=[];return b.push(I.wrapS),b.push(I.wrapT),b.push(I.wrapR||0),b.push(I.magFilter),b.push(I.minFilter),b.push(I.anisotropy),b.push(I.internalFormat),b.push(I.format),b.push(I.type),b.push(I.generateMipmaps),b.push(I.mipmapsAutoUpdate),b.push(I.premultiplyAlpha),b.push(I.flipY),b.push(I.unpackAlignment),b.push(I.colorSpace),b.join()}function J(I,b){const H=n.get(I);if(I.isVideoTexture&&be(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&H.__version!==I.version){const tt=I.image;if(tt===null)Ht("WebGLRenderer: Texture marked for update but no image data found.");else if(tt.complete===!1)Ht("WebGLRenderer: Texture marked for update but image is incomplete");else{Kt(H,I,b);return}}else I.isExternalTexture&&(H.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,H.__webglTexture,i.TEXTURE0+b)}function it(I,b){const H=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&H.__version!==I.version){Kt(H,I,b);return}else I.isExternalTexture&&(H.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,H.__webglTexture,i.TEXTURE0+b)}function V(I,b){const H=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&H.__version!==I.version){Kt(H,I,b);return}e.bindTexture(i.TEXTURE_3D,H.__webglTexture,i.TEXTURE0+b)}function $(I,b){const H=n.get(I);if(I.version>0&&H.__version!==I.version){te(H,I,b);return}e.bindTexture(i.TEXTURE_CUBE_MAP,H.__webglTexture,i.TEXTURE0+b)}const dt={[$s]:i.REPEAT,[jn]:i.CLAMP_TO_EDGE,[_a]:i.MIRRORED_REPEAT},ft={[Fe]:i.NEAREST,[M0]:i.NEAREST_MIPMAP_NEAREST,[kr]:i.NEAREST_MIPMAP_LINEAR,[Re]:i.LINEAR,[Ta]:i.LINEAR_MIPMAP_NEAREST,[bn]:i.LINEAR_MIPMAP_LINEAR},ot={[v0]:i.NEVER,[fh]:i.ALWAYS,[y0]:i.LESS,[uh]:i.LEQUAL,[S0]:i.EQUAL,[dh]:i.GEQUAL,[L0]:i.GREATER,[_0]:i.NOTEQUAL};function gt(I,b){if(b.type===An&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===Re||b.magFilter===Ta||b.magFilter===kr||b.magFilter===bn||b.minFilter===Re||b.minFilter===Ta||b.minFilter===kr||b.minFilter===bn)&&Ht("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(I,i.TEXTURE_WRAP_S,dt[b.wrapS]),i.texParameteri(I,i.TEXTURE_WRAP_T,dt[b.wrapT]),(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)&&i.texParameteri(I,i.TEXTURE_WRAP_R,dt[b.wrapR]),i.texParameteri(I,i.TEXTURE_MAG_FILTER,ft[b.magFilter]),i.texParameteri(I,i.TEXTURE_MIN_FILTER,ft[b.minFilter]),b.compareFunction&&(i.texParameteri(I,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(I,i.TEXTURE_COMPARE_FUNC,ot[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===Fe||b.minFilter!==kr&&b.minFilter!==bn||b.type===An&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){const H=t.get("EXT_texture_filter_anisotropic");i.texParameterf(I,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,s.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function At(I,b){let H=!1;I.__webglInit===void 0&&(I.__webglInit=!0,b.addEventListener("dispose",C),E(b));const tt=b.source;let Z=f.get(tt);Z===void 0&&(Z={},f.set(tt,Z));const pt=k(b);if(pt!==I.__cacheKey){Z[pt]===void 0&&(Z[pt]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,H=!0),Z[pt].usedTimes++;const ut=Z[I.__cacheKey];ut!==void 0&&(Z[I.__cacheKey].usedTimes--,ut.usedTimes===0&&P(b)),I.__cacheKey=pt,I.__webglTexture=Z[pt].texture}return H}function Rt(I,b,H){return Math.floor(Math.floor(I/H)/b)}function Zt(I,b,H,tt){const pt=I.updateRanges;if(pt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,b.width,b.height,H,tt,b.data);else{pt.sort((B,ht)=>B.start-ht.start);let ut=0;for(let B=1;B<pt.length;B++){const ht=pt[ut],rt=pt[B],wt=ht.start+ht.count,Mt=Rt(rt.start,b.width,4),vt=Rt(ht.start,b.width,4);rt.start<=wt+1&&Mt===vt&&Rt(rt.start+rt.count-1,b.width,4)===Mt?ht.count=Math.max(ht.count,rt.start+rt.count-ht.start):(++ut,pt[ut]=rt)}pt.length=ut+1;const lt=e.getParameter(i.UNPACK_ROW_LENGTH),at=e.getParameter(i.UNPACK_SKIP_PIXELS),mt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,b.width);for(let B=0,ht=pt.length;B<ht;B++){const rt=pt[B],wt=Math.floor(rt.start/4),Mt=Math.ceil(rt.count/4),vt=wt%b.width,It=Math.floor(wt/b.width),jt=Mt,yt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,vt),e.pixelStorei(i.UNPACK_SKIP_ROWS,It),e.texSubImage2D(i.TEXTURE_2D,0,vt,It,jt,yt,H,tt,b.data)}I.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,lt),e.pixelStorei(i.UNPACK_SKIP_PIXELS,at),e.pixelStorei(i.UNPACK_SKIP_ROWS,mt)}}function Kt(I,b,H){let tt=i.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(tt=i.TEXTURE_2D_ARRAY),b.isData3DTexture&&(tt=i.TEXTURE_3D);const Z=At(I,b),pt=b.source;e.bindTexture(tt,I.__webglTexture,i.TEXTURE0+H);const ut=n.get(pt);if(pt.version!==ut.__version||Z===!0){if(e.activeTexture(i.TEXTURE0+H),(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)===!1){const yt=re.getPrimaries(re.workingColorSpace),Nt=b.colorSpace===Ti?null:re.getPrimaries(b.colorSpace),zt=b.colorSpace===Ti||yt===Nt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,zt)}e.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment);let at=w(b.image,!1,s.maxTextureSize);at=Bt(b,at);const mt=r.convert(b.format,b.colorSpace),B=r.convert(b.type);let ht=_(b.internalFormat,mt,B,b.normalized,b.colorSpace,b.isVideoTexture);gt(tt,b);let rt;const wt=b.mipmaps,Mt=b.isVideoTexture!==!0,vt=ut.__version===void 0||Z===!0,It=pt.dataReady,jt=S(b,at);if(b.isDepthTexture)ht=y(b.format===si,b.type),vt&&(Mt?e.texStorage2D(i.TEXTURE_2D,1,ht,at.width,at.height):e.texImage2D(i.TEXTURE_2D,0,ht,at.width,at.height,0,mt,B,null));else if(b.isDataTexture)if(wt.length>0){Mt&&vt&&e.texStorage2D(i.TEXTURE_2D,jt,ht,wt[0].width,wt[0].height);for(let yt=0,Nt=wt.length;yt<Nt;yt++)rt=wt[yt],Mt?It&&e.texSubImage2D(i.TEXTURE_2D,yt,0,0,rt.width,rt.height,mt,B,rt.data):e.texImage2D(i.TEXTURE_2D,yt,ht,rt.width,rt.height,0,mt,B,rt.data);b.generateMipmaps=!1}else Mt?(vt&&e.texStorage2D(i.TEXTURE_2D,jt,ht,at.width,at.height),It&&Zt(b,at,mt,B)):e.texImage2D(i.TEXTURE_2D,0,ht,at.width,at.height,0,mt,B,at.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){Mt&&vt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,jt,ht,wt[0].width,wt[0].height,at.depth);for(let yt=0,Nt=wt.length;yt<Nt;yt++)if(rt=wt[yt],b.format!==Wn)if(mt!==null)if(Mt){if(It)if(b.layerUpdates.size>0){const zt=Su(rt.width,rt.height,b.format,b.type);for(const Lt of b.layerUpdates){const oe=rt.data.subarray(Lt*zt/rt.data.BYTES_PER_ELEMENT,(Lt+1)*zt/rt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,yt,0,0,Lt,rt.width,rt.height,1,mt,oe)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,yt,0,0,0,rt.width,rt.height,at.depth,mt,rt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,yt,ht,rt.width,rt.height,at.depth,0,rt.data,0,0);else Ht("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Mt?It&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,yt,0,0,0,rt.width,rt.height,at.depth,mt,B,rt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,yt,ht,rt.width,rt.height,at.depth,0,mt,B,rt.data);b.layerUpdates.size>0&&b.clearLayerUpdates()}else{Mt&&vt&&e.texStorage2D(i.TEXTURE_2D,jt,ht,wt[0].width,wt[0].height);for(let yt=0,Nt=wt.length;yt<Nt;yt++)rt=wt[yt],b.format!==Wn?mt!==null?Mt?It&&e.compressedTexSubImage2D(i.TEXTURE_2D,yt,0,0,rt.width,rt.height,mt,rt.data):e.compressedTexImage2D(i.TEXTURE_2D,yt,ht,rt.width,rt.height,0,rt.data):Ht("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Mt?It&&e.texSubImage2D(i.TEXTURE_2D,yt,0,0,rt.width,rt.height,mt,B,rt.data):e.texImage2D(i.TEXTURE_2D,yt,ht,rt.width,rt.height,0,mt,B,rt.data)}else if(b.isDataArrayTexture)if(Mt){if(vt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,jt,ht,at.width,at.height,at.depth),It)if(b.layerUpdates.size>0){const yt=Su(at.width,at.height,b.format,b.type);for(const Nt of b.layerUpdates){const zt=at.data.subarray(Nt*yt/at.data.BYTES_PER_ELEMENT,(Nt+1)*yt/at.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Nt,at.width,at.height,1,mt,B,zt)}b.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,at.width,at.height,at.depth,mt,B,at.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,ht,at.width,at.height,at.depth,0,mt,B,at.data);else if(b.isData3DTexture)Mt?(vt&&e.texStorage3D(i.TEXTURE_3D,jt,ht,at.width,at.height,at.depth),It&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,at.width,at.height,at.depth,mt,B,at.data)):e.texImage3D(i.TEXTURE_3D,0,ht,at.width,at.height,at.depth,0,mt,B,at.data);else if(b.isFramebufferTexture){if(vt)if(Mt)e.texStorage2D(i.TEXTURE_2D,jt,ht,at.width,at.height);else{let yt=at.width,Nt=at.height;for(let zt=0;zt<jt;zt++)e.texImage2D(i.TEXTURE_2D,zt,ht,yt,Nt,0,mt,B,null),yt>>=1,Nt>>=1}}else if(b.isHTMLTexture){if("texElementImage2D"in i){const yt=i.canvas;if(yt.hasAttribute("layoutsubtree")||yt.setAttribute("layoutsubtree","true"),at.parentNode!==yt){yt.appendChild(at),u.add(b),yt.onpaint=Nt=>{const zt=Nt.changedElements;for(const Lt of u)zt.includes(Lt.image)&&(Lt.needsUpdate=!0)},yt.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,at);else{const zt=i.RGBA,Lt=i.RGBA,oe=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,zt,Lt,oe,at)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(wt.length>0){if(Mt&&vt){const yt=Gt(wt[0]);e.texStorage2D(i.TEXTURE_2D,jt,ht,yt.width,yt.height)}for(let yt=0,Nt=wt.length;yt<Nt;yt++)rt=wt[yt],Mt?It&&e.texSubImage2D(i.TEXTURE_2D,yt,0,0,mt,B,rt):e.texImage2D(i.TEXTURE_2D,yt,ht,mt,B,rt);b.generateMipmaps=!1}else if(Mt){if(vt){const yt=Gt(at);e.texStorage2D(i.TEXTURE_2D,jt,ht,yt.width,yt.height)}It&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,mt,B,at)}else e.texImage2D(i.TEXTURE_2D,0,ht,mt,B,at);x(b)&&b.mipmapsAutoUpdate===!0&&v(tt),ut.__version=pt.version,b.onUpdate&&b.onUpdate(b)}I.__version=b.version}function te(I,b,H){if(b.image.length!==6)return;const tt=At(I,b),Z=b.source;e.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+H);const pt=n.get(Z);if(Z.version!==pt.__version||tt===!0){e.activeTexture(i.TEXTURE0+H);const ut=re.getPrimaries(re.workingColorSpace),lt=b.colorSpace===Ti?null:re.getPrimaries(b.colorSpace),at=b.colorSpace===Ti||ut===lt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,at);const mt=b.isCompressedTexture||b.image[0].isCompressedTexture,B=b.image[0]&&b.image[0].isDataTexture,ht=[];for(let Lt=0;Lt<6;Lt++)!mt&&!B?ht[Lt]=w(b.image[Lt],!0,s.maxCubemapSize):ht[Lt]=B?b.image[Lt].image:b.image[Lt],ht[Lt]=Bt(b,ht[Lt]);const rt=ht[0],wt=r.convert(b.format,b.colorSpace),Mt=r.convert(b.type);let vt=_(b.internalFormat,wt,Mt,b.normalized,b.colorSpace);const It=b.isVideoTexture!==!0,jt=pt.__version===void 0||tt===!0,yt=Z.dataReady;let Nt=S(b,rt);gt(i.TEXTURE_CUBE_MAP,b);let zt;if(b.isDepthTexture){if(vt=y(b.format===si,b.type),jt)if(It)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,vt,rt.width,rt.height);else for(let Lt=0;Lt<6;Lt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,0,vt,rt.width,rt.height,0,wt,Mt,null)}else if(mt){It&&jt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Nt,vt,rt.width,rt.height);for(let Lt=0;Lt<6;Lt++){zt=ht[Lt].mipmaps;for(let oe=0;oe<zt.length;oe++){const ue=zt[oe];b.format!==Wn?wt!==null?It?yt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,oe,0,0,ue.width,ue.height,wt,ue.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,oe,vt,ue.width,ue.height,0,ue.data):Ht("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):It?yt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,oe,0,0,ue.width,ue.height,wt,Mt,ue.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,oe,vt,ue.width,ue.height,0,wt,Mt,ue.data)}}}else{if(zt=b.mipmaps,It&&jt){zt.length>0&&Nt++;const Lt=Gt(ht[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Nt,vt,Lt.width,Lt.height)}for(let Lt=0;Lt<6;Lt++)if(B){It?yt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,0,0,0,ht[Lt].width,ht[Lt].height,wt,Mt,ht[Lt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,0,vt,ht[Lt].width,ht[Lt].height,0,wt,Mt,ht[Lt].data);for(let oe=0;oe<zt.length;oe++){const Qe=zt[oe].image[Lt].image;It?yt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,oe+1,0,0,Qe.width,Qe.height,wt,Mt,Qe.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,oe+1,vt,Qe.width,Qe.height,0,wt,Mt,Qe.data)}}else{It?yt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,0,0,0,wt,Mt,ht[Lt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,0,vt,wt,Mt,ht[Lt]);for(let oe=0;oe<zt.length;oe++){const ue=zt[oe];It?yt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,oe+1,0,0,wt,Mt,ue.image[Lt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,oe+1,vt,wt,Mt,ue.image[Lt])}}}x(b)&&b.mipmapsAutoUpdate===!0&&v(i.TEXTURE_CUBE_MAP),pt.__version=Z.version,b.onUpdate&&b.onUpdate(b)}I.__version=b.version}function Yt(I,b,H,tt,Z,pt){const ut=r.convert(H.format,H.colorSpace),lt=r.convert(H.type),at=_(H.internalFormat,ut,lt,H.normalized,H.colorSpace),mt=n.get(b),B=n.get(H);if(B.__renderTarget=b,!mt.__hasExternalTextures){const ht=Math.max(1,b.width>>pt),rt=Math.max(1,b.height>>pt);Z===i.TEXTURE_3D||Z===i.TEXTURE_2D_ARRAY?e.texImage3D(Z,pt,at,ht,rt,b.depth,0,ut,lt,null):e.texImage2D(Z,pt,at,ht,rt,0,ut,lt,null)}e.bindFramebuffer(i.FRAMEBUFFER,I),St(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,tt,Z,B.__webglTexture,0,xt(b)):(Z===i.TEXTURE_2D||Z>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,tt,Z,B.__webglTexture,pt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function we(I,b,H){if(i.bindRenderbuffer(i.RENDERBUFFER,I),b.depthBuffer){const tt=b.depthTexture,Z=tt&&tt.isDepthTexture?tt.type:null,pt=y(b.stencilBuffer,Z),ut=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;St(b)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,xt(b),pt,b.width,b.height):H?i.renderbufferStorageMultisample(i.RENDERBUFFER,xt(b),pt,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,pt,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ut,i.RENDERBUFFER,I)}else{const tt=b.textures;for(let Z=0;Z<tt.length;Z++){const pt=tt[Z],ut=r.convert(pt.format,pt.colorSpace),lt=r.convert(pt.type),at=_(pt.internalFormat,ut,lt,pt.normalized,pt.colorSpace);St(b)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,xt(b),at,b.width,b.height):H?i.renderbufferStorageMultisample(i.RENDERBUFFER,xt(b),at,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,at,b.width,b.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ce(I,b,H){const tt=b.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,I),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const Z=n.get(b.depthTexture);Z.__renderTarget=b;const pt=tt?b.depthTexture.image[0]:b.depthTexture.image;(!Z.__webglTexture||pt.width!==b.width||pt.height!==b.height)&&(pt.width=b.width,pt.height=b.height,b.depthTexture.needsUpdate=!0),tt?$(b.depthTexture,0):J(b.depthTexture,0);const ut=Z.__webglTexture,lt=xt(b),at=tt?i.TEXTURE_CUBE_MAP_POSITIVE_X+H:i.TEXTURE_2D,mt=b.depthTexture.format===si?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(b.depthTexture.format===Li)St(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,mt,at,ut,0,lt):i.framebufferTexture2D(i.FRAMEBUFFER,mt,at,ut,0);else if(b.depthTexture.format===si)St(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,mt,at,ut,0,lt):i.framebufferTexture2D(i.FRAMEBUFFER,mt,at,ut,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function _e(I){const b=n.get(I),H=I.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==I.depthTexture){const tt=I.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),tt){const Z=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,tt.removeEventListener("dispose",Z)};tt.addEventListener("dispose",Z),b.__depthDisposeCallback=Z}b.__boundDepthTexture=tt}if(I.depthTexture&&!b.__autoAllocateDepthBuffer)if(H)for(let tt=0;tt<6;tt++)ce(b.__webglFramebuffer[tt],I,tt);else I.texture.mipmaps.length>0?ce(b.__webglFramebuffer[0],I,0):ce(b.__webglFramebuffer,I,0);else if(H){b.__webglDepthbuffer=[];for(let tt=0;tt<6;tt++)if(e.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[tt]),b.__webglDepthbuffer[tt]===void 0)b.__webglDepthbuffer[tt]=i.createRenderbuffer(),we(b.__webglDepthbuffer[tt],I,!1);else{const Z=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pt=b.__webglDepthbuffer[tt];i.bindRenderbuffer(i.RENDERBUFFER,pt),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,pt)}}else if(I.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=i.createRenderbuffer(),we(b.__webglDepthbuffer,I,!1);else{const Z=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pt=b.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,pt),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,pt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function ve(I,b,H){const tt=n.get(I);b!==void 0&&Yt(tt.__webglFramebuffer,I,I.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),H!==void 0&&_e(I)}function Ne(I){const b=I.texture,H=n.get(I),tt=n.get(b);I.addEventListener("dispose",R),E(I);const Z=I.textures,pt=I.isWebGLCubeRenderTarget===!0,ut=Z.length>1;if(ut||(tt.__webglTexture===void 0&&(tt.__webglTexture=i.createTexture()),tt.__version=b.version,o.memory.textures++),pt){H.__webglFramebuffer=[];for(let lt=0;lt<6;lt++)if(b.mipmaps.length>0){H.__webglFramebuffer[lt]=[];for(let at=0;at<b.mipmaps.length;at++)H.__webglFramebuffer[lt][at]=i.createFramebuffer()}else H.__webglFramebuffer[lt]=i.createFramebuffer()}else{if(b.mipmaps.length>0){H.__webglFramebuffer=[];for(let lt=0;lt<b.mipmaps.length;lt++)H.__webglFramebuffer[lt]=i.createFramebuffer()}else H.__webglFramebuffer=i.createFramebuffer();if(ut)for(let lt=0,at=Z.length;lt<at;lt++){const mt=n.get(Z[lt]);mt.__webglTexture===void 0&&(mt.__webglTexture=i.createTexture(),o.memory.textures++)}if(I.samples>0&&St(I)===!1){H.__webglMultisampledFramebuffer=i.createFramebuffer(),H.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let lt=0;lt<Z.length;lt++){const at=Z[lt];H.__webglColorRenderbuffer[lt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,H.__webglColorRenderbuffer[lt]);const mt=r.convert(at.format,at.colorSpace),B=r.convert(at.type),ht=_(at.internalFormat,mt,B,at.normalized,at.colorSpace,I.isXRRenderTarget===!0),rt=xt(I);i.renderbufferStorageMultisample(i.RENDERBUFFER,rt,ht,I.width,I.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.RENDERBUFFER,H.__webglColorRenderbuffer[lt])}i.bindRenderbuffer(i.RENDERBUFFER,null),I.depthBuffer&&(H.__webglDepthRenderbuffer=i.createRenderbuffer(),we(H.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(pt){e.bindTexture(i.TEXTURE_CUBE_MAP,tt.__webglTexture),gt(i.TEXTURE_CUBE_MAP,b);for(let lt=0;lt<6;lt++)if(b.mipmaps.length>0)for(let at=0;at<b.mipmaps.length;at++)Yt(H.__webglFramebuffer[lt][at],I,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,at);else Yt(H.__webglFramebuffer[lt],I,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0);x(b)?v(i.TEXTURE_CUBE_MAP):b.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),e.unbindTexture()}else if(ut){for(let lt=0,at=Z.length;lt<at;lt++){const mt=Z[lt],B=n.get(mt);let ht=i.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(ht=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ht,B.__webglTexture),gt(ht,mt),Yt(H.__webglFramebuffer,I,mt,i.COLOR_ATTACHMENT0+lt,ht,0),x(mt)&&v(ht)}e.unbindTexture()}else{let lt=i.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(lt=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(lt,tt.__webglTexture),gt(lt,b),b.mipmaps.length>0)for(let at=0;at<b.mipmaps.length;at++)Yt(H.__webglFramebuffer[at],I,b,i.COLOR_ATTACHMENT0,lt,at);else Yt(H.__webglFramebuffer,I,b,i.COLOR_ATTACHMENT0,lt,0);x(b)?v(lt):b.mipmaps.length>0&&i.texParameteri(lt,i.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),e.unbindTexture()}I.depthBuffer&&_e(I)}function W(I){const b=I.textures;for(let H=0,tt=b.length;H<tt;H++){const Z=b[H];if(x(Z)&&Z.mipmapsAutoUpdate===!0){const pt=L(I),ut=n.get(Z).__webglTexture;e.bindTexture(pt,ut),v(pt),e.unbindTexture()}}}const fe=[];function kt(I){if(I.samples>0){if(St(I)===!1){const b=I.textures,H=I.width,tt=I.height;let Z=i.COLOR_BUFFER_BIT;const pt=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ut=n.get(I),lt=b.length>1;if(lt)for(let mt=0;mt<b.length;mt++)e.bindFramebuffer(i.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+mt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,ut.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+mt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,ut.__webglMultisampledFramebuffer),I.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ut.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ut.__webglFramebuffer);for(let mt=0;mt<b.length;mt++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(Z|=i.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(Z|=i.STENCIL_BUFFER_BIT)),lt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ut.__webglColorRenderbuffer[mt]);const B=n.get(b[mt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,B,0)}i.blitFramebuffer(0,0,H,tt,0,0,H,tt,Z,i.NEAREST),l===!0&&(fe.length=0,fe.push(i.COLOR_ATTACHMENT0+mt),I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&fe.push(pt),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,fe))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),lt)for(let mt=0;mt<b.length;mt++){e.bindFramebuffer(i.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+mt,i.RENDERBUFFER,ut.__webglColorRenderbuffer[mt]);const B=n.get(b[mt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,ut.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+mt,i.TEXTURE_2D,B,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ut.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&l){const b=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[b])}}}function xt(I){return Math.min(s.maxSamples,I.samples)}function St(I){const b=n.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function be(I){const b=o.render.frame;h.get(I)!==b&&(h.set(I,b),I.update())}function Bt(I,b){const H=I.colorSpace,tt=I.format,Z=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||H!==Xr&&H!==Ti&&(re.getTransfer(H)===pe?(tt!==Wn||Z!==un)&&Ht("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):le("WebGLTextures: Unsupported texture color space:",H)),b}function Gt(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=q,this.resetTextureUnits=Q,this.getTextureUnits=et,this.setTextureUnits=X,this.setTexture2D=J,this.setTexture2DArray=it,this.setTexture3D=V,this.setTextureCube=$,this.rebindTextures=ve,this.setupRenderTarget=Ne,this.updateRenderTargetMipmap=W,this.updateMultisampleRenderTarget=kt,this.setupDepthRenderbuffer=_e,this.setupFrameBufferTexture=Yt,this.useMultisampledRTT=St,this.dispose=U}function ix(i,t){function e(n,s=Ti){let r;const o=re.getTransfer(s);if(n===un)return i.UNSIGNED_BYTE;if(n===Ca)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ba)return i.UNSIGNED_SHORT_5_5_5_1;if(n===ah)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===lh)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===rh)return i.BYTE;if(n===oh)return i.SHORT;if(n===tr)return i.UNSIGNED_SHORT;if(n===Ea)return i.INT;if(n===Hn)return i.UNSIGNED_INT;if(n===An)return i.FLOAT;if(n===Dn)return i.HALF_FLOAT;if(n===ch)return i.ALPHA;if(n===hh)return i.RGB;if(n===Wn)return i.RGBA;if(n===Li)return i.DEPTH_COMPONENT;if(n===si)return i.DEPTH_STENCIL;if(n===Br)return i.RED;if(n===Aa)return i.RED_INTEGER;if(n===_i)return i.RG;if(n===Da)return i.RG_INTEGER;if(n===Na)return i.RGBA_INTEGER;if(n===Gr||n===jr||n===Hr||n===Wr)if(o===pe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Gr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===jr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Hr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Wr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Gr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===jr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Hr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Wr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ra||n===Ia||n===Pa||n===Ua)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ra)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ia)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Pa)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ua)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Oa||n===za||n===Fa||n===ka||n===Ba||n===Vr||n===Ga)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Oa||n===za)return o===pe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Fa)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===ka)return r.COMPRESSED_R11_EAC;if(n===Ba)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Vr)return r.COMPRESSED_RG11_EAC;if(n===Ga)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===ja||n===Ha||n===Wa||n===Va||n===Ya||n===Xa||n===Ka||n===Qa||n===Za||n===qa||n===Ja||n===$a||n===tl||n===el)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ja)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ha)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Wa)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Va)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ya)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Xa)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ka)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Qa)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Za)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===qa)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ja)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===$a)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===tl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===el)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===nl||n===il||n===sl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===nl)return o===pe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===il)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===sl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===rl||n===ol||n===Yr||n===al)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===rl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ol)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Yr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===al)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Gi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}const sx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,rx=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class ox{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const n=new tu(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Ve({vertexShader:sx,fragmentShader:rx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Jt(new On(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class ax extends Ei{constructor(t,e){super();const n=this;let s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,p=null;const M=typeof XRWebGLBinding<"u",m=new ox,g={},w=e.getContextAttributes();let x=null,v=null;const L=[],_=[],y=new Ct;let S=null,E=null;const T=new Fn;T.viewport=new ge;const C=new Fn;C.viewport=new ge;const R=[T,C],O=new qp;let A=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(k){let J=L[k];return J===void 0&&(J=new gl,L[k]=J),J.getTargetRaySpace()},this.getControllerGrip=function(k){let J=L[k];return J===void 0&&(J=new gl,L[k]=J),J.getGripSpace()},this.getHand=function(k){let J=L[k];return J===void 0&&(J=new gl,L[k]=J),J.getHandSpace()};function N(k){const J=_.indexOf(k.inputSource);if(J===-1)return;const it=L[J];it!==void 0&&(it.update(k.inputSource,k.frame,c||o),it.dispatchEvent({type:k.type,data:k.inputSource}))}function P(){s.removeEventListener("select",N),s.removeEventListener("selectstart",N),s.removeEventListener("selectend",N),s.removeEventListener("squeeze",N),s.removeEventListener("squeezestart",N),s.removeEventListener("squeezeend",N),s.removeEventListener("end",P),s.removeEventListener("inputsourceschange",j);for(let k=0;k<L.length;k++){const J=_[k];J!==null&&(_[k]=null,L[k].disconnect(J))}A=null,U=null,m.reset();for(const k in g)delete g[k];if(t.setRenderTarget(x),f=null,d=null,u=null,s=null,v=null,q.stop(),n.isPresenting=!1,t.setPixelRatio(S),t.setSize(y.width,y.height,!1),E!==null){const k=E.camera;k.fov=E.fov,k.zoom=E.zoom,k.updateProjectionMatrix(),E=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(k){r=k,n.isPresenting===!0&&Ht("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(k){a=k,n.isPresenting===!0&&Ht("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(k){c=k},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&M&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(k){if(s=k,s!==null){if(x=t.getRenderTarget(),s.addEventListener("select",N),s.addEventListener("selectstart",N),s.addEventListener("selectend",N),s.addEventListener("squeeze",N),s.addEventListener("squeezestart",N),s.addEventListener("squeezeend",N),s.addEventListener("end",P),s.addEventListener("inputsourceschange",j),w.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(y),M&&"createProjectionLayer"in XRWebGLBinding.prototype){let it=null,V=null,$=null;w.depth&&($=w.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,it=w.stencil?si:Li,V=w.stencil?Gi:Hn);const dt={colorFormat:e.RGBA8,depthFormat:$,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(dt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),v=new yn(d.textureWidth,d.textureHeight,{format:Wn,type:un,depthTexture:new Ki(d.textureWidth,d.textureHeight,V,void 0,void 0,void 0,void 0,void 0,void 0,it),stencilBuffer:w.stencil,colorSpace:t.outputColorSpace,samples:w.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{const it={antialias:w.antialias,alpha:!0,depth:w.depth,stencil:w.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,it),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),v=new yn(f.framebufferWidth,f.framebufferHeight,{format:Wn,type:un,colorSpace:t.outputColorSpace,stencilBuffer:w.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),q.setContext(s),q.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function j(k){for(let J=0;J<k.removed.length;J++){const it=k.removed[J],V=_.indexOf(it);V>=0&&(_[V]=null,L[V].disconnect(it))}for(let J=0;J<k.added.length;J++){const it=k.added[J];let V=_.indexOf(it);if(V===-1){for(let dt=0;dt<L.length;dt++)if(dt>=_.length){_.push(it),V=dt;break}else if(_[dt]===null){_[dt]=it,V=dt;break}if(V===-1)break}const $=L[V];$&&$.connect(it)}}function z(k,J){J===null?k.matrixWorld.copy(k.matrix):k.matrixWorld.multiplyMatrices(J.matrixWorld,k.matrix),k.matrixWorldInverse.copy(k.matrixWorld).invert()}this.updateCamera=function(k){if(s===null)return;let J=k.near,it=k.far;m.texture!==null&&(m.depthNear>0&&(J=m.depthNear),m.depthFar>0&&(it=m.depthFar)),O.near=C.near=T.near=J,O.far=C.far=T.far=it,(A!==O.near||U!==O.far)&&(s.updateRenderState({depthNear:O.near,depthFar:O.far}),A=O.near,U=O.far),O.layers.mask=k.layers.mask|6,T.layers.mask=O.layers.mask&-5,C.layers.mask=O.layers.mask&-3;const V=k.parent,$=O.cameras;z(O,V);for(let dt=0;dt<$.length;dt++)z($[dt],V);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),E===null&&k.isPerspectiveCamera&&(E={camera:k,fov:k.fov,zoom:k.zoom}),Q(k,O,V)};function Q(k,J,it){it===null?k.matrix.copy(J.matrixWorld):(k.matrix.copy(it.matrixWorld),k.matrix.invert(),k.matrix.multiply(J.matrixWorld)),k.matrix.decompose(k.position,k.quaternion,k.scale),k.updateMatrixWorld(!0),k.projectionMatrix.copy(J.projectionMatrix),k.projectionMatrixInverse.copy(J.projectionMatrixInverse),k.isPerspectiveCamera&&(k.fov=sr*2*Math.atan(1/k.projectionMatrix.elements[5]),k.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(k){l=k,d!==null&&(d.fixedFoveation=k),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=k)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(O)},this.getCameraTexture=function(k){return g[k]};let et=null;function X(k,J){if(h=J.getViewerPose(c||o),p=J,h!==null){const it=h.views;f!==null&&(t.setRenderTargetFramebuffer(v,f.framebuffer),t.setRenderTarget(v));let V=!1;it.length!==O.cameras.length&&(O.cameras.length=0,V=!0);for(let ot=0;ot<it.length;ot++){const gt=it[ot];let At=null;if(f!==null)At=f.getViewport(gt);else{const Zt=u.getViewSubImage(d,gt);At=Zt.viewport,ot===0&&(t.setRenderTargetTextures(v,Zt.colorTexture,Zt.depthStencilTexture),t.setRenderTarget(v))}let Rt=R[ot];Rt===void 0&&(Rt=new Fn,Rt.layers.enable(ot),Rt.viewport=new ge,R[ot]=Rt),Rt.matrix.fromArray(gt.transform.matrix),Rt.matrix.decompose(Rt.position,Rt.quaternion,Rt.scale),Rt.projectionMatrix.fromArray(gt.projectionMatrix),Rt.projectionMatrixInverse.copy(Rt.projectionMatrix).invert(),Rt.viewport.set(At.x,At.y,At.width,At.height),ot===0&&(O.matrix.copy(Rt.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),V===!0&&O.cameras.push(Rt)}const $=s.enabledFeatures;if($&&$.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&M){u=n.getBinding();const ot=u.getDepthInformation(it[0]);ot&&ot.isValid&&ot.texture&&m.init(ot,s.renderState)}if($&&$.includes("camera-access")&&M){t.state.unbindTexture(),u=n.getBinding();for(let ot=0;ot<it.length;ot++){const gt=it[ot].camera;if(gt){let At=g[gt];At||(At=new tu,g[gt]=At);const Rt=u.getCameraImage(gt);At.sourceTexture=Rt}}}}for(let it=0;it<L.length;it++){const V=_[it],$=L[it];V!==null&&$!==void 0&&$.update(V,J,c||o)}et&&et(k,J),J.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:J}),p=null}const q=new Lu;q.setAnimationLoop(X),this.setAnimationLoop=function(k){et=k},this.dispose=function(){}}}const lx=new qt,td=new Vt;td.set(-1,0,0,0,1,0,0,0,1);function cx(i,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,cu(i)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,w,x,v){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),u(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),d(m,g),g.isMeshPhysicalMaterial&&f(m,g,v)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),M(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?l(m,g,w,x):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===qe&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===qe&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);const w=t.get(g),x=w.envMap,v=w.envMapRotation;x&&(m.envMap.value=x,m.envMapRotation.value.setFromMatrix4(lx.makeRotationFromEuler(v)).transpose(),x.isCubeTexture&&x.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(td),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,w,x){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*w,m.scale.value=x*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function u(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function d(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,w){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===qe&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=w.texture,m.transmissionSamplerSize.value.set(w.width,w.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function M(m,g){const w=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(w.matrixWorld),m.nearDistance.value=w.shadow.camera.near,m.farDistance.value=w.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function hx(i,t,e,n){let s={},r={};function o(w,x){const v=x.program;n.uniformBlockBinding(w,v,s[w.id])}function a(w,x){let v=s[w.id];v===void 0&&(p(w),v=l(w),s[w.id]=v,w.addEventListener("dispose",m));const L=x.program;n.updateUBOMapping(w,L);const _=t.render.frame;r[w.id]!==_&&(c(w),r[w.id]=_)}function l(w){const x=i.createBuffer(),v=w.__size,L=w.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,v,L),i.bindBuffer(i.UNIFORM_BUFFER,null),x}function c(w){const x=s[w.id],v=w.uniforms,L=w.__cache;i.bindBuffer(i.UNIFORM_BUFFER,x);for(let _=0,y=v.length;_<y;_++){const S=v[_];if(Array.isArray(S))for(let E=0,T=S.length;E<T;E++)h(S[E],_,E,L);else h(S,_,0,L)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(w,x,v,L){if(d(w,x,v,L)===!0){const _=w.__offset,y=w.value;if(Array.isArray(y)){let S=0;for(let E=0;E<y.length;E++){const T=y[E],C=M(T,!0);u(T,w.__data,S),S+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else u(y,w.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,_,w.__data)}}function u(w,x,v){typeof w=="number"||typeof w=="boolean"?x[v]=w:w.isMatrix3?(x[v]=w.elements[0],x[v+1]=w.elements[1],x[v+2]=w.elements[2],x[v+3]=0,x[v+4]=w.elements[3],x[v+5]=w.elements[4],x[v+6]=w.elements[5],x[v+7]=0,x[v+8]=w.elements[6],x[v+9]=w.elements[7],x[v+10]=w.elements[8],x[v+11]=0):ArrayBuffer.isView(w)?x.set(w.subarray(0,x.length-v),v):w.toArray(x,v)}function d(w,x,v,L){const _=w.value,y=x+"_"+v;if(Array.isArray(_)){L[y]===void 0&&(L[y]=[]);const S=L[y];let E=!1;for(let T=0;T<_.length;T++)f(_[T],S,T)===!0&&(E=!0);return E}return f(_,L,y)}function f(w,x,v){if(x[v]===void 0)return typeof w=="number"||typeof w=="boolean"?x[v]=w:ArrayBuffer.isView(w)?x[v]=w.slice():x[v]=w.clone(),!0;{const L=x[v];if(typeof w=="number"||typeof w=="boolean"){if(L!==w)return x[v]=w,!0}else{if(ArrayBuffer.isView(w))return!0;if(L.equals(w)===!1)return L.copy(w),!0}}return!1}function p(w){const x=w.uniforms;let v=0;const L=16;for(let y=0,S=x.length;y<S;y++){const E=Array.isArray(x[y])?x[y]:[x[y]];for(let T=0,C=E.length;T<C;T++){const R=E[T],O=Array.isArray(R.value)?R.value:[R.value],A=Array.isArray(x[y])||Array.isArray(R.value);let U=v;for(let P=0,j=O.length;P<j;P++){const z=O[P],Q=M(z,A),et=v%L,X=et%Q.boundary,q=et+X;v+=X,q!==0&&L-q<Q.storage&&(v+=L-q),P===0&&(U=v),v+=Q.storage}const N=R.type==="int"?Int32Array:R.type==="uint"?Uint32Array:Float32Array;R.__data=new N((v-U)/Float32Array.BYTES_PER_ELEMENT),R.__offset=U}}const _=v%L;return _>0&&(v+=L-_),w.__size=v,w.__cache={},this}function M(w,x){const v={boundary:0,storage:0};return typeof w=="number"||typeof w=="boolean"?(v.boundary=4,v.storage=4):w.isVector2?(v.boundary=8,v.storage=8):w.isVector3||w.isColor?(v.boundary=16,v.storage=12):w.isVector4?(v.boundary=16,v.storage=16):w.isMatrix3?(v.boundary=16,v.storage=48):w.isMatrix4?(v.boundary=16,v.storage=64):w.isTexture?Ht("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(w)?(v.boundary=16,v.storage=w.byteLength):Ht("WebGLRenderer: Unsupported uniform value type.",w),x===!0&&(v.boundary=16,v.storage=Math.ceil(v.storage/16)*16),v}function m(w){const x=w.target;x.removeEventListener("dispose",m),i.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function g(){for(const w in s)i.deleteBuffer(s[w]);s={},r={}}return{bind:o,update:a,dispose:g}}const ux=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Qn=null;function dx(){return Qn===null&&(Qn=new ur(ux,16,16,_i,Dn),Qn.name="DFG_LUT",Qn.minFilter=Re,Qn.magFilter=Re,Qn.wrapS=jn,Qn.wrapT=jn,Qn.generateMipmaps=!1,Qn.needsUpdate=!0),Qn}class fx{constructor(t={}){const{canvas:e=C0(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=un}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;const M=f,m=new Set([Na,Da,Aa]),g=new Set([un,Hn,tr,Gi,Ca,ba]),w=new Uint32Array(4),x=new Int32Array(4),v={textures:[],min:[],max:[],resolution:[]};let L=null,_=null;const y=[],S=[];let E=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ii,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const T=this;let C=!1,R=null,O=null,A=null,U=null;this._outputColorSpace=ke;let N=0,P=0,j=null,z=-1,Q=null;const et=new ge,X=new ge;let q=null;const k=new Dt(0);let J=0,it=e.width,V=e.height,$=1,dt=null,ft=null;const ot=new ge(0,0,it,V),gt=new ge(0,0,it,V);let At=!1;const Rt=new _s,Zt=new Rl;let Kt=!1,te=!1;const Yt=new qt,we=new K,ce=new ge,_e={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ve=!1;function Ne(){return j===null?$:1}let W=n;function fe(D,Y){return e.getContext(D,Y)}let kt,xt,St,be,Bt,Gt,I,b,H,tt,Z,pt,ut,lt,at,mt,B,ht,rt,wt,Mt,vt,It;try{const D={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${yi}`),e.addEventListener("webglcontextlost",Nt,!1),e.addEventListener("webglcontextrestored",zt,!1),e.addEventListener("webglcontextcreationerror",Lt,!1),W===null){const Y="webgl2";if(W=fe(Y,D),W===null)throw fe(Y)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}jt()}catch(D){throw e.removeEventListener("webglcontextlost",Nt,!1),e.removeEventListener("webglcontextrestored",zt,!1),e.removeEventListener("webglcontextcreationerror",Lt,!1),le("WebGLRenderer: "+D.message),D}function jt(){kt=new MM(W),kt.init(),Mt=new ix(W,kt),xt=new rM(W,kt,t,Mt),St=new ex(W,kt),xt.reversedDepthBuffer&&d&&St.buffers.depth.setReversed(!0),O=W.createFramebuffer(),A=W.createFramebuffer(),U=W.createFramebuffer(),be=new wM(W),Bt=new Gg,Gt=new nx(W,kt,St,Bt,xt,Mt,be),I=new mM(T),b=new em(W),vt=new iM(W,b),H=new gM(W,b,be,vt),tt=new yM(W,H,b,vt,be),ht=new vM(W,xt,Gt),at=new oM(Bt),Z=new Bg(T,I,kt,xt,vt,at),pt=new cx(T,Bt),ut=new Hg,lt=new Qg(kt),B=new nM(T,I,St,tt,p,l),mt=new tx(T,tt,xt),It=new hx(W,be,xt,St),rt=new sM(W,kt,be),wt=new xM(W,kt,be),be.programs=Z.programs,T.capabilities=xt,T.extensions=kt,T.properties=Bt,T.renderLists=ut,T.shadowMap=mt,T.state=St,T.info=be}M!==un&&(E=new LM(M,e.width,e.height,a,s,r));const yt=new ax(T,W);this.xr=yt,this.getContext=function(){return W},this.getContextAttributes=function(){return W.getContextAttributes()},this.forceContextLoss=function(){const D=kt.get("WEBGL_lose_context");D&&D.loseContext()},this.forceContextRestore=function(){const D=kt.get("WEBGL_lose_context");D&&D.restoreContext()},this.getPixelRatio=function(){return $},this.setPixelRatio=function(D){D!==void 0&&($=D,this.setSize(it,V,!1))},this.getSize=function(D){return D.set(it,V)},this.setSize=function(D,Y,ct=!0){if(yt.isPresenting){Ht("WebGLRenderer: Can't change size while VR device is presenting.");return}it=D,V=Y,e.width=Math.floor(D*$),e.height=Math.floor(Y*$),ct===!0&&(e.style.width=D+"px",e.style.height=Y+"px"),E!==null&&E.setSize(e.width,e.height),this.setViewport(0,0,D,Y)},this.getDrawingBufferSize=function(D){return D.set(it*$,V*$).floor()},this.setDrawingBufferSize=function(D,Y,ct){it=D,V=Y,$=ct,e.width=Math.floor(D*ct),e.height=Math.floor(Y*ct),this.setViewport(0,0,D,Y)},this.setEffects=function(D){if(M===un){le("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(D){for(let Y=0;Y<D.length;Y++)if(D[Y].isOutputPass===!0){Ht("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}E.setEffects(D||[])},this.getCurrentViewport=function(D){return D.copy(et)},this.getViewport=function(D){return D.copy(ot)},this.setViewport=function(D,Y,ct,nt){D.isVector4?ot.set(D.x,D.y,D.z,D.w):ot.set(D,Y,ct,nt),St.viewport(et.copy(ot).multiplyScalar(Ne()).round())},this.getScissor=function(D){return D.copy(gt)},this.setScissor=function(D,Y,ct,nt){D.isVector4?gt.set(D.x,D.y,D.z,D.w):gt.set(D,Y,ct,nt),St.scissor(X.copy(gt).multiplyScalar(Ne()).round())},this.getScissorTest=function(){return At},this.setScissorTest=function(D){St.setScissorTest(At=D)},this.setOpaqueSort=function(D){dt=D},this.setTransparentSort=function(D){ft=D},this.getClearColor=function(D){return D.copy(B.getClearColor())},this.setClearColor=function(){B.setClearColor(...arguments)},this.getClearAlpha=function(){return B.getClearAlpha()},this.setClearAlpha=function(){B.setClearAlpha(...arguments)},this.clear=function(D=!0,Y=!0,ct=!0){let nt=0;if(D){let st=!1;if(j!==null){const Tt=j.texture.format;st=m.has(Tt)}if(st){const Tt=j.texture.type,Pt=g.has(Tt),_t=B.getClearColor(),bt=B.getClearAlpha(),Ft=_t.r,Xt=_t.g,ie=_t.b;Pt?(w[0]=Ft,w[1]=Xt,w[2]=ie,w[3]=bt,W.clearBufferuiv(W.COLOR,0,w)):(x[0]=Ft,x[1]=Xt,x[2]=ie,x[3]=bt,W.clearBufferiv(W.COLOR,0,x))}else nt|=W.COLOR_BUFFER_BIT}Y&&(nt|=W.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ct&&(nt|=W.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),nt!==0&&W.clear(nt)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(D){D.setRenderer(this),R=D},this.dispose=function(){e.removeEventListener("webglcontextlost",Nt,!1),e.removeEventListener("webglcontextrestored",zt,!1),e.removeEventListener("webglcontextcreationerror",Lt,!1),B.dispose(),ut.dispose(),lt.dispose(),Gt.dispose(),Bt.dispose(),I.dispose(),tt.dispose(),H.dispose(),vt.dispose(),It.dispose(),Z.dispose(),yt.dispose(),yt.removeEventListener("sessionstart",zf),yt.removeEventListener("sessionend",Ff),is.stop()};function Nt(D){D.preventDefault(),Mh("WebGLRenderer: Context Lost."),C=!0}function zt(){Mh("WebGLRenderer: Context Restored."),C=!1;const D=be.autoReset,Y=mt.enabled,ct=mt.autoUpdate,nt=mt.needsUpdate,st=mt.type;jt(),be.autoReset=D,mt.enabled=Y,mt.autoUpdate=ct,mt.needsUpdate=nt,mt.type=st}function Lt(D){le("WebGLRenderer: A WebGL context could not be created. Reason: ",D.statusMessage)}function oe(D){const Y=D.target;Y.removeEventListener("dispose",oe),ue(Y)}function ue(D){Qe(D),Bt.remove(D)}function Qe(D){const Y=Bt.get(D).programs;Y!==void 0&&(Y.forEach(function(ct){Z.releaseProgram(ct)}),D.isShaderMaterial&&Z.releaseShaderCache(D))}this.renderBufferDirect=function(D,Y,ct,nt,st,Tt){Y===null&&(Y=_e);const Pt=st.isMesh&&st.matrixWorld.determinantAffine()<0,_t=dv(D,Y,ct,nt,st);St.setMaterial(nt,Pt);let bt=ct.index,Ft=1;if(nt.wireframe===!0){if(bt=H.getWireframeAttribute(ct),bt===void 0)return;Ft=2}const Xt=ct.drawRange,ie=ct.attributes.position;let Ut=Xt.start*Ft,se=(Xt.start+Xt.count)*Ft;Tt!==null&&(Ut=Math.max(Ut,Tt.start*Ft),se=Math.min(se,(Tt.start+Tt.count)*Ft)),bt!==null?(Ut=Math.max(Ut,0),se=Math.min(se,bt.count)):ie!=null&&(Ut=Math.max(Ut,0),se=Math.min(se,ie.count));const ze=se-Ut;if(ze<0||ze===1/0)return;vt.setup(st,nt,_t,ct,bt);let Me,me=rt;if(bt!==null&&(Me=b.get(bt),me=wt,me.setIndex(Me)),st.isMesh)nt.wireframe===!0?(St.setLineWidth(nt.wireframeLinewidth*Ne()),me.setMode(W.LINES)):me.setMode(W.TRIANGLES);else if(st.isLine){let en=nt.linewidth;en===void 0&&(en=1),St.setLineWidth(en*Ne()),st.isLineSegments?me.setMode(W.LINES):st.isLineLoop?me.setMode(W.LINE_LOOP):me.setMode(W.LINE_STRIP)}else st.isPoints?me.setMode(W.POINTS):st.isSprite&&me.setMode(W.TRIANGLES);if(st.isBatchedMesh)if(kt.get("WEBGL_multi_draw"))me.renderMultiDraw(st._multiDrawStarts,st._multiDrawCounts,st._multiDrawCount);else{const en=st._multiDrawStarts,Ot=st._multiDrawCounts,an=st._multiDrawCount,de=bt?b.get(bt).bytesPerElement:1,ss=Bt.get(nt).currentProgram.getUniforms();for(let nn=0;nn<an;nn++)ss.setValue(W,"_gl_DrawID",nn),me.render(en[nn]/de,Ot[nn])}else if(st.isInstancedMesh)me.renderInstances(Ut,ze,st.count);else if(ct.isInstancedBufferGeometry){const en=ct._maxInstanceCount!==void 0?ct._maxInstanceCount:1/0,Ot=Math.min(ct.instanceCount,en);me.renderInstances(Ut,ze,Ot)}else me.render(Ut,ze)};function Ks(D,Y,ct,nt){R!==null&&D.isNodeMaterial&&R.setObject(nt,D),Kt===!0&&at.setState(D,ct,!1),D.transparent===!0&&D.side===ye&&D.forceSinglePass===!1?(D.side=qe,D.needsUpdate=!0,zr(D,Y,nt),D.side=Gn,D.needsUpdate=!0,zr(D,Y,nt),D.side=ye):zr(D,Y,nt)}this.compile=function(D,Y,ct=null){ct===null&&(ct=D),R!==null&&R.renderStart(D,Y,ct),_=lt.get(ct),_.init(Y),S.push(_),ct.traverseVisible(function(st){st.isLight&&st.layers.test(Y.layers)&&(_.pushLight(st),st.castShadow&&_.pushShadow(st))}),D!==ct&&D.traverseVisible(function(st){st.isLight&&st.layers.test(Y.layers)&&(_.pushLight(st),st.castShadow&&_.pushShadow(st))}),_.setupLights(),R!==null&&R.updateLights(_.state.lightsArray),te=this.localClippingEnabled,Kt=at.init(this.clippingPlanes,te),Kt===!0&&at.setGlobalState(this.clippingPlanes,Y),R!==null&&mt.render(_.state.shadowsArray,ct,Y);const nt=new Set;return D.traverse(function(st){if(!(st.isMesh||st.isPoints||st.isLine||st.isSprite))return;const Tt=st.material;if(Tt)if(Array.isArray(Tt))for(let Pt=0;Pt<Tt.length;Pt++){const _t=Tt[Pt];Ks(_t,ct,Y,st),nt.add(_t)}else Ks(Tt,ct,Y,st),nt.add(Tt)}),_=S.pop(),R!==null&&R.renderEnd(),nt},this.compileAsync=function(D,Y,ct=null){const nt=this.compile(D,Y,ct);return new Promise(st=>{function Tt(){if(nt.forEach(function(Pt){const bt=Bt.get(Pt).currentProgram;(bt===void 0||bt.isReady())&&nt.delete(Pt)}),nt.size===0){st(D);return}setTimeout(Tt,10)}kt.get("KHR_parallel_shader_compile")!==null?Tt():setTimeout(Tt,10)})};let Vc=null;function hv(D){Vc&&Vc(D)}function zf(){is.stop()}function Ff(){is.start()}const is=new Lu;is.setAnimationLoop(hv),typeof self<"u"&&is.setContext(self),this.setAnimationLoop=function(D){Vc=D,yt.setAnimationLoop(D),D===null?is.stop():is.start()},yt.addEventListener("sessionstart",zf),yt.addEventListener("sessionend",Ff),this.render=function(D,Y){if(Y!==void 0&&Y.isCamera!==!0){le("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;R!==null&&R.renderStart(D,Y);const ct=yt.enabled===!0&&yt.isPresenting===!0,nt=E!==null&&(j===null||ct)&&E.begin(T,j);if(D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),Y.parent===null&&Y.matrixWorldAutoUpdate===!0&&Y.updateMatrixWorld(),yt.enabled===!0&&yt.isPresenting===!0&&(E===null||E.isCompositing()===!1)&&(yt.cameraAutoUpdate===!0&&yt.updateCamera(Y),Y=yt.getCamera()),D.isScene===!0&&D.onBeforeRender(T,D,Y,j),_=lt.get(D,S.length),_.init(Y),_.state.textureUnits=Gt.getTextureUnits(),S.push(_),Yt.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),Y.isArrayCamera?Zt.setFromArrayCamera(Y):Rt.setFromProjectionMatrix(Yt,Nn,Y.reversedDepth),te=this.localClippingEnabled,Kt=at.init(this.clippingPlanes,te),L=ut.get(D,y.length),L.init(),y.push(L),this.info.render.frame++,yt.enabled===!0&&yt.isPresenting===!0){const Pt=T.xr.getDepthSensingMesh();Pt!==null&&Yc(Pt,Y,-1/0,T.sortObjects)}Yc(D,Y,0,T.sortObjects),L.finish(),R!==null&&R.updateLights(_.state.lightsArray),T.sortObjects===!0&&L.sort(dt,ft),ve=yt.enabled===!1||yt.isPresenting===!1||yt.hasDepthSensing()===!1,ve&&B.addToRenderList(L,D),this.info.autoReset===!0&&this.info.reset(),Kt===!0&&at.beginShadows();const st=_.state.shadowsArray;if(mt.render(st,D,Y),Kt===!0&&at.endShadows(),(nt&&E.hasRenderPass())===!1){const Pt=L.opaque,_t=L.transmissive;if(_.setupLights(),Y.isArrayCamera){const bt=Y.cameras;if(_t.length>0)for(let Ft=0,Xt=bt.length;Ft<Xt;Ft++){const ie=bt[Ft];Bf(Pt,_t,D,ie)}ve&&B.render(D);for(let Ft=0,Xt=bt.length;Ft<Xt;Ft++){const ie=bt[Ft];kf(L,D,ie,ie.viewport)}}else _t.length>0&&Bf(Pt,_t,D,Y),ve&&B.render(D),kf(L,D,Y)}j!==null&&P===0&&(Gt.updateMultisampleRenderTarget(j),Gt.updateRenderTargetMipmap(j)),nt&&E.end(T),D.isScene===!0&&D.onAfterRender(T,D,Y),vt.resetDefaultState(),z=-1,Q=null,S.pop(),S.length>0?(_=S[S.length-1],Gt.setTextureUnits(_.state.textureUnits),Kt===!0&&at.setGlobalState(T.clippingPlanes,_.state.camera)):_=null,y.pop(),y.length>0?L=y[y.length-1]:L=null,R!==null&&R.renderEnd()};function Yc(D,Y,ct,nt){if(D.visible===!1)return;if(D.layers.test(Y.layers)){if(D.isGroup)ct=D.renderOrder;else if(D.isLOD)D.autoUpdate===!0&&D.update(Y);else if(D.isLight)_.pushLight(D),D.castShadow&&_.pushShadow(D);else if(D.isSprite){const Pt=Y.isArrayCamera?Zt:Rt;if(!D.frustumCulled||D.intersectsFrustum(Pt)){nt&&ce.setFromMatrixPosition(D.matrixWorld).applyMatrix4(Yt);const _t=tt.update(D),bt=D.material;bt.visible&&L.push(D,_t,bt,ct,ce.z,null,Y)}}else if(D.isMesh||D.isLine||D.isPoints){const Pt=Y.isArrayCamera?Zt:Rt;if(!D.frustumCulled||D.intersectsFrustum(Pt)){const _t=tt.update(D),bt=D.material;if(nt&&(D.boundingSphere!==void 0?(D.boundingSphere===null&&D.computeBoundingSphere(),ce.copy(D.boundingSphere.center)):(_t.boundingSphere===null&&_t.computeBoundingSphere(),ce.copy(_t.boundingSphere.center)),ce.applyMatrix4(D.matrixWorld).applyMatrix4(Yt)),Array.isArray(bt)){const Ft=_t.groups;for(let Xt=0,ie=Ft.length;Xt<ie;Xt++){const Ut=Ft[Xt],se=bt[Ut.materialIndex];se&&se.visible&&L.push(D,_t,se,ct,ce.z,Ut,Y)}}else bt.visible&&L.push(D,_t,bt,ct,ce.z,null,Y)}}}const Tt=D.children;for(let Pt=0,_t=Tt.length;Pt<_t;Pt++)Yc(Tt[Pt],Y,ct,nt)}function kf(D,Y,ct,nt){const{opaque:st,transmissive:Tt,transparent:Pt}=D;_.setupLightsView(ct),Kt===!0&&at.setGlobalState(T.clippingPlanes,ct),nt&&St.viewport(et.copy(nt)),st.length>0&&ua(st,Y,ct),Tt.length>0&&ua(Tt,Y,ct),Pt.length>0&&ua(Pt,Y,ct),St.buffers.depth.setTest(!0),St.buffers.depth.setMask(!0),St.buffers.color.setMask(!0),St.setPolygonOffset(!1)}function Bf(D,Y,ct,nt){if((ct.isScene===!0?ct.overrideMaterial:null)!==null)return;if(_.state.transmissionRenderTarget[nt.id]===void 0){const Ut=kt.has("EXT_color_buffer_half_float")||kt.has("EXT_color_buffer_float");_.state.transmissionRenderTarget[nt.id]=new yn(1,1,{generateMipmaps:!0,type:Ut?Dn:un,minFilter:bn,samples:Math.max(4,xt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:re.workingColorSpace})}const Tt=_.state.transmissionRenderTarget[nt.id],Pt=nt.viewport||et;Tt.setSize(Pt.z*T.transmissionResolutionScale,Pt.w*T.transmissionResolutionScale);const _t=T.getRenderTarget(),bt=T.getActiveCubeFace(),Ft=T.getActiveMipmapLevel();T.setRenderTarget(Tt),T.getClearColor(k),J=T.getClearAlpha(),J<1&&T.setClearColor(16777215,.5),T.clear(),ve&&B.render(ct);const Xt=T.toneMapping;T.toneMapping=ii;const ie=nt.viewport;if(nt.viewport!==void 0&&(nt.viewport=void 0),_.setupLightsView(nt),Kt===!0&&at.setGlobalState(T.clippingPlanes,nt),ua(D,ct,nt),Gt.updateMultisampleRenderTarget(Tt),Gt.updateRenderTargetMipmap(Tt),kt.has("WEBGL_multisampled_render_to_texture")===!1){let Ut=!1;for(let se=0,ze=Y.length;se<ze;se++){const Me=Y[se],{object:me,geometry:en,material:Ot,group:an}=Me;if(Ot.side===ye&&me.layers.test(nt.layers)){const de=Ot.side;Ot.side=qe,Ot.needsUpdate=!0,Gf(me,ct,nt,en,Ot,an),Ot.side=de,Ot.needsUpdate=!0,Ut=!0}}Ut===!0&&(Gt.updateMultisampleRenderTarget(Tt),Gt.updateRenderTargetMipmap(Tt))}T.setRenderTarget(_t,bt,Ft),T.setClearColor(k,J),ie!==void 0&&(nt.viewport=ie),T.toneMapping=Xt}function ua(D,Y,ct){const nt=Y.isScene===!0?Y.overrideMaterial:null;for(let st=0,Tt=D.length;st<Tt;st++){const Pt=D[st],{object:_t,geometry:bt,group:Ft}=Pt;let Xt=Pt.material;Xt.allowOverride===!0&&nt!==null&&(Xt=nt),_t.layers.test(ct.layers)&&Gf(_t,Y,ct,bt,Xt,Ft)}}function Gf(D,Y,ct,nt,st,Tt){R!==null&&st.isNodeMaterial&&R.setObject(D,st),D.onBeforeRender(T,Y,ct,nt,st,Tt),D.modelViewMatrix.multiplyMatrices(ct.matrixWorldInverse,D.matrixWorld),D.normalMatrix.getNormalMatrix(D.modelViewMatrix),st.onBeforeRender(T,Y,ct,nt,D,Tt),st.transparent===!0&&st.side===ye&&st.forceSinglePass===!1?(st.side=qe,st.needsUpdate=!0,T.renderBufferDirect(ct,Y,nt,st,D,Tt),st.side=Gn,st.needsUpdate=!0,T.renderBufferDirect(ct,Y,nt,st,D,Tt),st.side=ye):T.renderBufferDirect(ct,Y,nt,st,D,Tt),D.onAfterRender(T,Y,ct,nt,st,Tt)}function jf(D){let Y=0;for(const ct of D)ct.texture!==null&&Y++;return Y}function zr(D,Y,ct){Y.isScene!==!0&&(Y=_e);const nt=Bt.get(D),st=_.state.lights,Tt=_.state.shadowsArray,Pt=st.state.version,_t=Z.getParameters(D,st.state,Tt,Y,ct,_.state.lightProbeGridArray),bt=Z.getProgramCacheKey(_t);let Ft=nt.programs;nt.environment=D.isMeshStandardMaterial||D.isMeshLambertMaterial||D.isMeshPhongMaterial?Y.environment:null,nt.fog=Y.fog;const Xt=D.isMeshStandardMaterial||D.isMeshLambertMaterial&&!D.envMap||D.isMeshPhongMaterial&&!D.envMap;nt.envMap=I.get(D.envMap||nt.environment,Xt),nt.envMapRotation=nt.environment!==null&&D.envMap===null?Y.environmentRotation:D.envMapRotation,Ft===void 0&&(D.addEventListener("dispose",oe),Ft=new Map,nt.programs=Ft,nt.programVariants=new Map);let ie=Ft.get(bt);if(ie!==void 0){if(nt.currentProgram===ie&&nt.lightsStateVersion===Pt)return Wf(D,_t),ie}else _t.uniforms=Z.getUniforms(D),R!==null&&D.isNodeMaterial&&R.build(D,ct,_t),D.onBeforeCompile(_t,T),ie=Z.acquireProgram(_t,bt),Ft.set(bt,ie),nt.uniforms=_t.uniforms;const Ut=nt.uniforms;return(!D.isShaderMaterial&&!D.isRawShaderMaterial||D.clipping===!0)&&(Ut.clippingPlanes=at.uniform),Wf(D,_t),nt.needsLights=pv(D),nt.lightsStateVersion=Pt,nt.needsLights&&(Ut.ambientLightColor.value=st.state.ambient,Ut.lightProbe.value=st.state.probe,Ut.sunLights.value=st.state.sun,Ut.sunLightShadows.value=st.state.sunShadow,Ut.directionalLights.value=st.state.directional,Ut.directionalLightShadows.value=st.state.directionalShadow,Ut.spotLights.value=st.state.spot,Ut.spotLightShadows.value=st.state.spotShadow,Ut.rectAreaLights.value=st.state.rectArea,Ut.ltc_1.value=st.state.rectAreaLTC1,Ut.ltc_2.value=st.state.rectAreaLTC2,Ut.pointLights.value=st.state.point,Ut.pointLightShadows.value=st.state.pointShadow,Ut.hemisphereLights.value=st.state.hemi,Ut.sunShadowMatrix.value=st.state.sunShadowMatrix,Ut.sunShadowCascade.value=st.state.sunShadowCascade,Ut.directionalShadowMatrix.value=st.state.directionalShadowMatrix,Ut.spotLightMatrix.value=st.state.spotLightMatrix,Ut.spotLightMap.value=st.state.spotLightMap,Ut.pointShadowMatrix.value=st.state.pointShadowMatrix),nt.numLightProbeGrids=jf(_.state.lightProbeGridArray),nt.currentProgram=ie,nt.uniformsList=null,ie}function uv(D,Y,ct,nt,st){const Tt=Bt.get(D),Pt=Tt.currentProgram.id+","+nt+","+st;let _t=Tt.programVariants.get(Pt);return _t===void 0?(_t=zr(D,Y,ct),Tt.programVariants.set(Pt,_t)):(Tt.currentProgram=_t,Tt.uniformsList=null,Tt.outputColorSpace=nt,Tt.toneMapping=st),_t}function Hf(D){if(D.uniformsList===null){const Y=D.currentProgram.getUniforms();D.uniformsList=Ro.seqWithValue(Y.seq,D.uniforms)}return D.uniformsList}function Wf(D,Y){const ct=Bt.get(D);ct.outputColorSpace=Y.outputColorSpace,ct.batching=Y.batching,ct.batchingColor=Y.batchingColor,ct.instancing=Y.instancing,ct.instancingColor=Y.instancingColor,ct.instancingMorph=Y.instancingMorph,ct.skinning=Y.skinning,ct.morphTargets=Y.morphTargets,ct.morphNormals=Y.morphNormals,ct.morphColors=Y.morphColors,ct.morphTargetsCount=Y.morphTargetsCount,ct.numClippingPlanes=Y.numClippingPlanes,ct.numIntersection=Y.numClipIntersection,ct.vertexAlphas=Y.vertexAlphas,ct.vertexTangents=Y.vertexTangents,ct.toneMapping=Y.toneMapping}function dv(D,Y,ct,nt,st){Y.isScene!==!0&&(Y=_e),Gt.resetTextureUnits();const Tt=Y.fog,Pt=nt.isMeshStandardMaterial||nt.isMeshLambertMaterial||nt.isMeshPhongMaterial?Y.environment:null,_t=j===null?T.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:re.workingColorSpace,bt=nt.isMeshStandardMaterial||nt.isMeshLambertMaterial&&!nt.envMap||nt.isMeshPhongMaterial&&!nt.envMap,Ft=I.get(nt.envMap||Pt,bt),Xt=nt.vertexColors===!0&&!!ct.attributes.color&&ct.attributes.color.itemSize===4,ie=!!ct.attributes.tangent&&(!!nt.normalMap||nt.anisotropy>0),Ut=!!ct.morphAttributes.position,se=!!ct.morphAttributes.normal,ze=!!ct.morphAttributes.color;let Me=ii;nt.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(Me=T.toneMapping);const me=ct.morphAttributes.position||ct.morphAttributes.normal||ct.morphAttributes.color,en=me!==void 0?me.length:0,Ot=Bt.get(nt),an=_.state.lights;if(Kt===!0&&(te===!0||D!==Q)){const Te=D===Q&&nt.id===z;at.setState(nt,D,Te)}let de=!1,ss=!1;nt.version===Ot.__version?Ot.needsLights&&Ot.lightsStateVersion!==an.state.version||st.isBatchedMesh&&Ot.batching===!1||!st.isBatchedMesh&&Ot.batching===!0||st.isBatchedMesh&&Ot.batchingColor===!0&&st._colorsTexture===null||st.isBatchedMesh&&Ot.batchingColor===!1&&st._colorsTexture!==null||st.isInstancedMesh&&Ot.instancing===!1||!st.isInstancedMesh&&Ot.instancing===!0||st.isSkinnedMesh&&Ot.skinning===!1||!st.isSkinnedMesh&&Ot.skinning===!0||st.isInstancedMesh&&Ot.instancingColor===!0&&st.instanceColor===null||st.isInstancedMesh&&Ot.instancingColor===!1&&st.instanceColor!==null||st.isInstancedMesh&&Ot.instancingMorph===!0&&st.morphTexture===null||st.isInstancedMesh&&Ot.instancingMorph===!1&&st.morphTexture!==null||Ot.envMap!==Ft||nt.fog===!0&&Ot.fog!==Tt||Ot.numClippingPlanes!==void 0&&(Ot.numClippingPlanes!==at.numPlanes||Ot.numIntersection!==at.numIntersection)||Ot.vertexAlphas!==Xt||Ot.vertexTangents!==ie||Ot.morphTargets!==Ut||Ot.morphNormals!==se||Ot.morphColors!==ze||Ot.morphTargetsCount!==en||Ot.numLightProbeGrids!==jf(_.state.lightProbeGridArray)?de=!0:(Ot.outputColorSpace!==_t||Ot.toneMapping!==Me)&&(ss=!0):(de=!0,Ot.__version=nt.version);let nn=Ot.currentProgram;(de===!0||ss===!0)&&(nn=ss===!0?uv(nt,Y,st,_t,Me):zr(nt,Y,st),R&&nt.isNodeMaterial&&R.onUpdateProgram(nt,nn,Ot));let da=!1,Bi=!1,rs=!1;const ae=nn.getUniforms(),Ze=Ot.uniforms;if(St.useProgram(nn.program)&&(da=!0,Bi=!0,rs=!0),nt.id!==z&&(z=nt.id,Bi=!0),da||Q!==D){St.buffers.depth.getReversed()&&D.reversedDepth!==!0&&(D._reversedDepth=!0,D.updateProjectionMatrix()),ae.setValue(W,"projectionMatrix",D.projectionMatrix),ae.setValue(W,"viewMatrix",D.matrixWorldInverse);const Ye=ae.map.cameraPosition;Ye!==void 0&&Ye.setValue(W,we.setFromMatrixPosition(D.matrixWorld)),xt.logarithmicDepthBuffer&&ae.setValue(W,"logDepthBufFC",2/(Math.log(D.far+1)/Math.LN2)),(nt.isMeshPhongMaterial||nt.isMeshToonMaterial||nt.isMeshLambertMaterial||nt.isMeshBasicMaterial||nt.isMeshStandardMaterial||nt.isShaderMaterial)&&ae.setValue(W,"isOrthographic",D.isOrthographicCamera===!0),Q!==D&&(Q=D,Bi=!0,rs=!0)}if(Ot.needsLights&&(an.state.sunShadowMap.length>0&&ae.setValue(W,"sunShadowMap",an.state.sunShadowMap,Gt),an.state.directionalShadowMap.length>0&&ae.setValue(W,"directionalShadowMap",an.state.directionalShadowMap,Gt),an.state.spotShadowMap.length>0&&ae.setValue(W,"spotShadowMap",an.state.spotShadowMap,Gt),an.state.pointShadowMap.length>0&&ae.setValue(W,"pointShadowMap",an.state.pointShadowMap,Gt)),st.isSkinnedMesh){ae.setOptional(W,st,"bindMatrix"),ae.setOptional(W,st,"bindMatrixInverse");const Te=st.skeleton;Te&&(Te.boneTexture===null&&Te.computeBoneTexture(),ae.setValue(W,"boneTexture",Te.boneTexture,Gt))}st.isBatchedMesh&&(ae.setOptional(W,st,"batchingTexture"),ae.setValue(W,"batchingTexture",st._matricesTexture,Gt),ae.setOptional(W,st,"batchingIdTexture"),ae.setValue(W,"batchingIdTexture",st._indirectTexture,Gt),ae.setOptional(W,st,"batchingColorTexture"),st._colorsTexture!==null&&ae.setValue(W,"batchingColorTexture",st._colorsTexture,Gt));const Bn=ct.morphAttributes;if((Bn.position!==void 0||Bn.normal!==void 0||Bn.color!==void 0)&&ht.update(st,ct,nn),(Bi||Ot.receiveShadow!==st.receiveShadow)&&(Ot.receiveShadow=st.receiveShadow,ae.setValue(W,"receiveShadow",st.receiveShadow)),(nt.isMeshStandardMaterial||nt.isMeshLambertMaterial||nt.isMeshPhongMaterial)&&nt.envMap===null&&Y.environment!==null&&(Ze.envMapIntensity.value=Y.environmentIntensity),Ze.dfgLUT!==void 0&&(Ze.dfgLUT.value=dx()),Bi){if(ae.setValue(W,"toneMappingExposure",T.toneMappingExposure),Ot.needsLights&&fv(Ze,rs),Tt&&nt.fog===!0&&pt.refreshFogUniforms(Ze,Tt),pt.refreshMaterialUniforms(Ze,nt,$,V,_.state.transmissionRenderTarget[D.id]),Ot.needsLights&&Ot.numLightProbeGrids>0){const Te=v;let Ye=0;for(const vi of _.state.lightProbeGridArray)vi.texture!==null&&(Te.textures[Ye]=vi.texture,Te.min[Ye]=vi.boundingBox.min,Te.max[Ye]=vi.boundingBox.max,Te.resolution[Ye]=vi.resolution,Ye++);for(const vi in Te)Te[vi].length=Ye;Ze.probesSH.value=Te.textures,Ze.probesMin.value=Te.min,Ze.probesMax.value=Te.max,Ze.probesResolution.value=Te.resolution}Ro.upload(W,Hf(Ot),Ze,Gt)}if(nt.isShaderMaterial&&nt.uniformsNeedUpdate===!0&&(Ro.upload(W,Hf(Ot),Ze,Gt),nt.uniformsNeedUpdate=!1),nt.isSpriteMaterial&&ae.setValue(W,"center",st.center),ae.setValue(W,"modelViewMatrix",st.modelViewMatrix),ae.setValue(W,"normalMatrix",st.normalMatrix),ae.setValue(W,"modelMatrix",st.matrixWorld),nt.uniformsGroups!==void 0){const Te=nt.uniformsGroups;for(let Ye=0,vi=Te.length;Ye<vi;Ye++){const Yf=Te[Ye];It.update(Yf,nn),It.bind(Yf,nn)}}return nn}function fv(D,Y){D.ambientLightColor.needsUpdate=Y,D.lightProbe.needsUpdate=Y,D.sunLights.needsUpdate=Y,D.sunLightShadows.needsUpdate=Y,D.directionalLights.needsUpdate=Y,D.directionalLightShadows.needsUpdate=Y,D.pointLights.needsUpdate=Y,D.pointLightShadows.needsUpdate=Y,D.spotLights.needsUpdate=Y,D.spotLightShadows.needsUpdate=Y,D.rectAreaLights.needsUpdate=Y,D.hemisphereLights.needsUpdate=Y}function pv(D){return D.isMeshLambertMaterial||D.isMeshToonMaterial||D.isMeshPhongMaterial||D.isMeshStandardMaterial||D.isShadowMaterial||D.isShaderMaterial&&D.lights===!0}this.getActiveCubeFace=function(){return N},this.getActiveMipmapLevel=function(){return P},this.getRenderTarget=function(){return j},this.setRenderTargetTextures=function(D,Y,ct){const nt=Bt.get(D);nt.__autoAllocateDepthBuffer=D.resolveDepthBuffer===!1,nt.__autoAllocateDepthBuffer===!1&&(nt.__useRenderToTexture=!1),Bt.get(D.texture).__webglTexture=Y,Bt.get(D.depthTexture).__webglTexture=nt.__autoAllocateDepthBuffer?void 0:ct,nt.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(D,Y){const ct=Bt.get(D);ct.__webglFramebuffer=Y,ct.__useDefaultFramebuffer=Y===void 0},this.setRenderTarget=function(D,Y=0,ct=0){j=D,N=Y,P=ct;let nt=null,st=!1,Tt=!1;if(D){const _t=Bt.get(D);if(_t.__useDefaultFramebuffer!==void 0){St.bindFramebuffer(W.FRAMEBUFFER,_t.__webglFramebuffer),et.copy(D.viewport),X.copy(D.scissor),q=D.scissorTest,St.viewport(et),St.scissor(X),St.setScissorTest(q),z=-1;return}else if(_t.__webglFramebuffer===void 0)Gt.setupRenderTarget(D);else if(_t.__hasExternalTextures)Gt.rebindTextures(D,Bt.get(D.texture).__webglTexture,Bt.get(D.depthTexture).__webglTexture);else if(D.depthBuffer){const Xt=D.depthTexture;if(_t.__boundDepthTexture!==Xt){if(Xt!==null&&Bt.has(Xt)&&(D.width!==Xt.image.width||D.height!==Xt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Gt.setupDepthRenderbuffer(D)}}const bt=D.texture;(bt.isData3DTexture||bt.isDataArrayTexture||bt.isCompressedArrayTexture)&&(Tt=!0);const Ft=Bt.get(D).__webglFramebuffer;D.isWebGLCubeRenderTarget?(Array.isArray(Ft[Y])?nt=Ft[Y][ct]:nt=Ft[Y],st=!0):D.samples>0&&Gt.useMultisampledRTT(D)===!1?nt=Bt.get(D).__webglMultisampledFramebuffer:Array.isArray(Ft)?nt=Ft[ct]:nt=Ft,et.copy(D.viewport),X.copy(D.scissor),q=D.scissorTest}else et.copy(ot).multiplyScalar($).floor(),X.copy(gt).multiplyScalar($).floor(),q=At;if(ct!==0&&(nt=O),St.bindFramebuffer(W.FRAMEBUFFER,nt)&&St.drawBuffers(D,nt),St.viewport(et),St.scissor(X),St.setScissorTest(q),st){const _t=Bt.get(D.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_t.__webglTexture,ct)}else if(Tt){const _t=Y;for(let bt=0;bt<D.textures.length;bt++){const Ft=Bt.get(D.textures[bt]);W.framebufferTextureLayer(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0+bt,Ft.__webglTexture,ct,_t)}}else if(D!==null&&ct!==0){const _t=Bt.get(D.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,_t.__webglTexture,ct)}z=-1};function Vf(D){const Y=Bt.get(D);return(Y.__readFormat!==D.format||Y.__readType!==D.type)&&(Y.__readFormat=D.format,Y.__readType=D.type,Y.__formatReadable=xt.textureFormatReadable(D.format),Y.__typeReadable=xt.textureTypeReadable(D.type)),Y}this.readRenderTargetPixels=function(D,Y,ct,nt,st,Tt,Pt,_t=0){if(!(D&&D.isWebGLRenderTarget)){le("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let bt=Bt.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&Pt!==void 0&&(bt=bt[Pt],Array.isArray(bt)&&(bt=bt[0])),bt){St.bindFramebuffer(W.FRAMEBUFFER,bt);try{const Ft=D.textures[_t],Xt=Ft.format,ie=Ft.type;D.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+_t);const Ut=Vf(Ft);if(Ut.__formatReadable===!1){le("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ut.__typeReadable===!1){le("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}Y>=0&&Y<=D.width-nt&&ct>=0&&ct<=D.height-st&&W.readPixels(Y,ct,nt,st,Mt.convert(Xt),Mt.convert(ie),Tt)}finally{const Ft=j!==null?Bt.get(j).__webglFramebuffer:null;St.bindFramebuffer(W.FRAMEBUFFER,Ft)}}},this.readRenderTargetPixelsAsync=async function(D,Y,ct,nt,st,Tt,Pt,_t=0){if(!(D&&D.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let bt=Bt.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&Pt!==void 0&&(bt=bt[Pt],Array.isArray(bt)&&(bt=bt[0])),bt)if(Y>=0&&Y<=D.width-nt&&ct>=0&&ct<=D.height-st){St.bindFramebuffer(W.FRAMEBUFFER,bt);const Ft=D.textures[_t],Xt=Ft.format,ie=Ft.type;D.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+_t);const Ut=Vf(Ft);if(Ut.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ut.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const se=W.createBuffer();W.bindBuffer(W.PIXEL_PACK_BUFFER,se),W.bufferData(W.PIXEL_PACK_BUFFER,Tt.byteLength,W.STREAM_READ),W.readPixels(Y,ct,nt,st,Mt.convert(Xt),Mt.convert(ie),0),W.bindBuffer(W.PIXEL_PACK_BUFFER,null);const ze=j!==null?Bt.get(j).__webglFramebuffer:null;St.bindFramebuffer(W.FRAMEBUFFER,ze);const Me=W.fenceSync(W.SYNC_GPU_COMMANDS_COMPLETE,0);return W.flush(),await b0(W,Me,4),W.bindBuffer(W.PIXEL_PACK_BUFFER,se),W.getBufferSubData(W.PIXEL_PACK_BUFFER,0,Tt),W.bindBuffer(W.PIXEL_PACK_BUFFER,null),W.deleteBuffer(se),W.deleteSync(Me),Tt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(D,Y=null,ct=0){const nt=Math.pow(2,-ct),st=Math.floor(D.image.width*nt),Tt=Math.floor(D.image.height*nt),Pt=Y!==null?Y.x:0,_t=Y!==null?Y.y:0;Gt.setTexture2D(D,0),W.copyTexSubImage2D(W.TEXTURE_2D,ct,0,0,Pt,_t,st,Tt),St.unbindTexture()},this.copyTextureToTexture=function(D,Y,ct=null,nt=null,st=0,Tt=0){let Pt,_t,bt,Ft,Xt,ie,Ut,se,ze;const Me=D.isCompressedTexture?D.mipmaps[Tt]:D.image;if(ct!==null)Pt=ct.max.x-ct.min.x,_t=ct.max.y-ct.min.y,bt=ct.isBox3?ct.max.z-ct.min.z:1,Ft=ct.min.x,Xt=ct.min.y,ie=ct.isBox3?ct.min.z:0;else{const ae=Math.pow(2,-st);Pt=Math.floor(Me.width*ae),_t=Math.floor(Me.height*ae),D.isDataArrayTexture?bt=Me.depth:D.isData3DTexture?bt=Math.floor(Me.depth*ae):bt=1,Ft=0,Xt=0,ie=0}nt!==null?(Ut=nt.x,se=nt.y,ze=nt.z):(Ut=0,se=0,ze=0);const me=Mt.convert(Y.format),en=Mt.convert(Y.type);let Ot;Y.isData3DTexture?(Gt.setTexture3D(Y,0),Ot=W.TEXTURE_3D):Y.isDataArrayTexture||Y.isCompressedArrayTexture?(Gt.setTexture2DArray(Y,0),Ot=W.TEXTURE_2D_ARRAY):(Gt.setTexture2D(Y,0),Ot=W.TEXTURE_2D),St.activeTexture(W.TEXTURE0),St.pixelStorei(W.UNPACK_FLIP_Y_WEBGL,Y.flipY),St.pixelStorei(W.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Y.premultiplyAlpha),St.pixelStorei(W.UNPACK_ALIGNMENT,Y.unpackAlignment);const an=St.getParameter(W.UNPACK_ROW_LENGTH),de=St.getParameter(W.UNPACK_IMAGE_HEIGHT),ss=St.getParameter(W.UNPACK_SKIP_PIXELS),nn=St.getParameter(W.UNPACK_SKIP_ROWS),da=St.getParameter(W.UNPACK_SKIP_IMAGES);St.pixelStorei(W.UNPACK_ROW_LENGTH,Me.width),St.pixelStorei(W.UNPACK_IMAGE_HEIGHT,Me.height),St.pixelStorei(W.UNPACK_SKIP_PIXELS,Ft),St.pixelStorei(W.UNPACK_SKIP_ROWS,Xt),St.pixelStorei(W.UNPACK_SKIP_IMAGES,ie);const Bi=D.isDataArrayTexture||D.isData3DTexture,rs=Y.isDataArrayTexture||Y.isData3DTexture;if(D.isDepthTexture){const ae=Bt.get(D),Ze=Bt.get(Y),Bn=Bt.get(ae.__renderTarget),Te=Bt.get(Ze.__renderTarget);St.bindFramebuffer(W.READ_FRAMEBUFFER,Bn.__webglFramebuffer),St.bindFramebuffer(W.DRAW_FRAMEBUFFER,Te.__webglFramebuffer);for(let Ye=0;Ye<bt;Ye++)Bi&&(W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,Bt.get(D).__webglTexture,st,ie+Ye),W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,Bt.get(Y).__webglTexture,Tt,ze+Ye)),W.blitFramebuffer(Ft,Xt,Ft+Pt,Xt+_t,Ut,se,Ut+Pt,se+_t,W.DEPTH_BUFFER_BIT,W.NEAREST);St.bindFramebuffer(W.READ_FRAMEBUFFER,null),St.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else if(st!==0||D.isRenderTargetTexture||Bt.has(D)){const ae=Bt.get(D),Ze=Bt.get(Y);St.bindFramebuffer(W.READ_FRAMEBUFFER,A),St.bindFramebuffer(W.DRAW_FRAMEBUFFER,U);for(let Bn=0;Bn<bt;Bn++)Bi?W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,ae.__webglTexture,st,ie+Bn):W.framebufferTexture2D(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,ae.__webglTexture,st),rs?W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,Ze.__webglTexture,Tt,ze+Bn):W.framebufferTexture2D(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,Ze.__webglTexture,Tt),st!==0?W.blitFramebuffer(Ft,Xt,Ft+Pt,Xt+_t,Ut,se,Ut+Pt,se+_t,W.COLOR_BUFFER_BIT,W.NEAREST):rs?W.copyTexSubImage3D(Ot,Tt,Ut,se,ze+Bn,Ft,Xt,Pt,_t):W.copyTexSubImage2D(Ot,Tt,Ut,se,Ft,Xt,Pt,_t);St.bindFramebuffer(W.READ_FRAMEBUFFER,null),St.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else rs?D.isDataTexture||D.isData3DTexture?W.texSubImage3D(Ot,Tt,Ut,se,ze,Pt,_t,bt,me,en,Me.data):Y.isCompressedArrayTexture?W.compressedTexSubImage3D(Ot,Tt,Ut,se,ze,Pt,_t,bt,me,Me.data):W.texSubImage3D(Ot,Tt,Ut,se,ze,Pt,_t,bt,me,en,Me):D.isDataTexture?W.texSubImage2D(W.TEXTURE_2D,Tt,Ut,se,Pt,_t,me,en,Me.data):D.isCompressedTexture?W.compressedTexSubImage2D(W.TEXTURE_2D,Tt,Ut,se,Me.width,Me.height,me,Me.data):W.texSubImage2D(W.TEXTURE_2D,Tt,Ut,se,Pt,_t,me,en,Me);St.pixelStorei(W.UNPACK_ROW_LENGTH,an),St.pixelStorei(W.UNPACK_IMAGE_HEIGHT,de),St.pixelStorei(W.UNPACK_SKIP_PIXELS,ss),St.pixelStorei(W.UNPACK_SKIP_ROWS,nn),St.pixelStorei(W.UNPACK_SKIP_IMAGES,da),Tt===0&&Y.generateMipmaps===!0&&Y.mipmapsAutoUpdate===!0&&W.generateMipmap(Ot),St.unbindTexture()},this.initRenderTarget=function(D){Bt.get(D).__webglFramebuffer===void 0&&Gt.setupRenderTarget(D)},this.initTexture=function(D){D.isCubeTexture?Gt.setTextureCube(D,0):D.isData3DTexture?Gt.setTexture3D(D,0):D.isDataArrayTexture||D.isCompressedArrayTexture?Gt.setTexture2DArray(D,0):Gt.setTexture2D(D,0),St.unbindTexture()},this.resetState=function(){N=0,P=0,j=null,St.reset(),vt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Nn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=re._getDrawingBufferColorSpace(t),e.unpackColorSpace=re._getUnpackColorSpace()}}const ed={type:"change"},ql={type:"start"},nd={type:"end"},Po=new oo,id=new Vn,px=Math.cos(70*ne.DEG2RAD),je=new K,ln=2*Math.PI,he={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Jl=1e-6;class mx extends $p{constructor(t,e=null){super(t,e),this.state=he.NONE,this.target=new K,this.cursor=new K,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:ni.ROTATE,MIDDLE:ni.DOLLY,RIGHT:ni.PAN},this.touches={ONE:Si.ROTATE,TWO:Si.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new K,this._lastQuaternion=new vn,this._lastTargetPosition=new K,this._quat=new vn().setFromUnitVectors(t.up,new K(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Co,this._sphericalDelta=new Co,this._scale=1,this._panOffset=new K,this._rotateStart=new Ct,this._rotateEnd=new Ct,this._rotateDelta=new Ct,this._panStart=new Ct,this._panEnd=new Ct,this._panDelta=new Ct,this._dollyStart=new Ct,this._dollyEnd=new Ct,this._dollyDelta=new Ct,this._dollyDirection=new K,this._mouse=new Ct,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=gx.bind(this),this._onPointerDown=Mx.bind(this),this._onPointerUp=xx.bind(this),this._onContextMenu=Tx.bind(this),this._onMouseWheel=yx.bind(this),this._onKeyDown=Sx.bind(this),this._onTouchStart=Lx.bind(this),this._onTouchMove=_x.bind(this),this._onMouseDown=wx.bind(this),this._onMouseMove=vx.bind(this),this._interceptControlDown=Ex.bind(this),this._interceptControlUp=Cx.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(t){this._cursorStyle=t,t==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=he.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(ed),this.update(),this.state=he.NONE}pan(t,e){this._pan(t,e),this.update()}dollyIn(t){this._dollyIn(t),this.update()}dollyOut(t){this._dollyOut(t),this.update()}rotateLeft(t){this._rotateLeft(t),this.update()}rotateUp(t){this._rotateUp(t),this.update()}update(t=null){const e=this.object.position;je.copy(e).sub(this.target),je.applyQuaternion(this._quat),this._spherical.setFromVector3(je),this.autoRotate&&this.state===he.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=ln:n>Math.PI&&(n-=ln),s<-Math.PI?s+=ln:s>Math.PI&&(s-=ln),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(je.setFromSpherical(this._spherical),je.applyQuaternion(this._quatInverse),e.copy(this.target).add(je),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){const a=je.length();o=this._clampDistance(a*this._scale);const l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){const a=new K(this._mouse.x,this._mouse.y,0);a.unproject(this.object);const l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;const c=new K(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=je.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(Po.origin.copy(this.object.position),Po.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Po.direction))<px?this.object.lookAt(this.target):(id.setFromNormalAndCoplanarPoint(this.object.up,this.target),Po.intersectPlane(id,this.target))))}else if(this.object.isOrthographicCamera){const o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>Jl||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Jl||this._lastTargetPosition.distanceToSquared(this.target)>Jl?(this.dispatchEvent(ed),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?ln/60*this.autoRotateSpeed*t:ln/60/60*this.autoRotateSpeed}_getZoomScale(t){const e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){je.setFromMatrixColumn(e,0),je.multiplyScalar(-t),this._panOffset.add(je)}_panUp(t,e){this.screenSpacePanning===!0?je.setFromMatrixColumn(e,1):(je.setFromMatrixColumn(e,0),je.crossVectors(this.object.up,je)),je.multiplyScalar(t),this._panOffset.add(je)}_pan(t,e){const n=this.domElement;if(this.object.isPerspectiveCamera){const s=this.object.position;je.copy(s).sub(this.target);let r=je.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/n.clientHeight,this.object.matrix),this._panUp(2*e*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const n=this.domElement.getBoundingClientRect(),s=t-n.left,r=e-n.top,o=n.width,a=n.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientY),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(ln*this._rotateDelta.x/e.clientHeight),this._rotateUp(ln*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(ln*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-ln*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(ln*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-ln*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(n,s)}}_handleTouchStartDolly(t){const e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{const n=this._getSecondPointerPosition(t),s=.5*(t.pageX+n.x),r=.5*(t.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(ln*this._rotateDelta.x/e.clientHeight),this._rotateUp(ln*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){const e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const o=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new Ct,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){const e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){const e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}}function Mx(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function gx(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function xx(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(nd),this.state=he.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:const t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function wx(i){let t;switch(i.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case ni.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=he.DOLLY;break;case ni.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=he.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=he.ROTATE}break;case ni.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=he.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=he.PAN}break;default:this.state=he.NONE}this.state!==he.NONE&&this.dispatchEvent(ql)}function vx(i){switch(this.state){case he.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case he.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case he.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function yx(i){this.enabled===!1||this.enableZoom===!1||this.state!==he.NONE||(i.preventDefault(),this.dispatchEvent(ql),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(nd))}function Sx(i){this.enabled!==!1&&this._handleKeyDown(i)}function Lx(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Si.ROTATE:if(this.enableRotate===!1){this.state=he.NONE;break}this._handleTouchStartRotate(i),this.state=he.TOUCH_ROTATE;break;case Si.PAN:if(this.enablePan===!1){this.state=he.NONE;break}this._handleTouchStartPan(i),this.state=he.TOUCH_PAN;break;default:this.state=he.NONE}break;case 2:switch(this.touches.TWO){case Si.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=he.TOUCH_DOLLY_PAN;break;case Si.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=he.TOUCH_DOLLY_ROTATE;break;default:this.state=he.NONE}break;default:this.state=he.NONE}this.state!==he.NONE&&this.dispatchEvent(ql)}function _x(i){switch(this._trackPointer(i),this.state){case he.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case he.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case he.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case he.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=he.NONE}}function Tx(i){this.enabled!==!1&&i.preventDefault()}function Ex(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Cx(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}const $l=new Vn,Uo=new Jp,Ns=new Ct,tc=new K;class bx extends mx{constructor(t,e){super(t,e),this.screenSpacePanning=!1,this.mouseButtons={LEFT:ni.PAN,MIDDLE:ni.DOLLY,RIGHT:ni.ROTATE},this.touches={ONE:Si.PAN,TWO:Si.DOLLY_ROTATE},this._panWorldStart=new K}_handleMouseDownPan(t){if(super._handleMouseDownPan(t),this._panOffset.set(0,0,0),this.screenSpacePanning===!0)return;$l.setFromNormalAndCoplanarPoint(this.object.up,this.target);const n=this.domElement.getBoundingClientRect();Ns.x=(t.clientX-n.left)/n.width*2-1,Ns.y=-((t.clientY-n.top)/n.height)*2+1,Uo.setFromCamera(Ns,this.object),Uo.ray.intersectPlane($l,this._panWorldStart)}_handleMouseMovePan(t){if(this.screenSpacePanning===!0){super._handleMouseMovePan(t);return}const n=this.domElement.getBoundingClientRect();Ns.x=(t.clientX-n.left)/n.width*2-1,Ns.y=-((t.clientY-n.top)/n.height)*2+1,Uo.setFromCamera(Ns,this.object),Uo.ray.intersectPlane($l,tc)&&(tc.sub(this._panWorldStart),this._panOffset.copy(tc).negate(),this.update())}}const Oo=new Dt;function F(i){return Oo.set(i),[Oo.r,Oo.g,Oo.b]}function Wt(i,t){return[i[0]*t,i[1]*t,i[2]*t]}function Sr(i,t,e){return[i[0]+(t[0]-i[0])*e,i[1]+(t[1]-i[1])*e,i[2]+(t[2]-i[2])*e]}function Ue(i){let t=i>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}class ee{constructor(){G(this,"pos",[]);G(this,"nor",[]);G(this,"col",[]);G(this,"glo",[]);G(this,"ox",0);G(this,"oy",0);G(this,"oz",0);G(this,"c",1);G(this,"s",0)}get vertexCount(){return this.pos.length/3}gradientY(t,e,n,s,r){for(let o=t*3;o<this.pos.length;o+=3){const a=ne.clamp((this.pos[o+1]-e)/(n-e),0,1);for(let l=0;l<3;l++)this.col[o+l]=s[l]+(r[l]-s[l])*a}}frame(t=0,e=0,n=0,s=0){return this.ox=t,this.oy=e,this.oz=n,this.c=Math.cos(s),this.s=Math.sin(s),this}wx(t,e){return this.ox+t*this.c+e*this.s}wz(t,e){return this.oz-t*this.s+e*this.c}tri(t,e,n,s,r,o,a,l,c,h,u=0){const d=this.wx(t,n),f=this.wz(t,n),p=this.oy+e,M=this.wx(s,o),m=this.wz(s,o),g=this.oy+r,w=this.wx(a,c),x=this.wz(a,c),v=this.oy+l,L=M-d,_=g-p,y=m-f,S=w-d,E=v-p,T=x-f;let C=_*T-y*E,R=y*S-L*T,O=L*E-_*S;const A=Math.hypot(C,R,O)||1;C/=A,R/=A,O/=A,this.pos.push(d,p,f,M,g,m,w,v,x),this.nor.push(C,R,O,C,R,O,C,R,O),this.col.push(h[0],h[1],h[2],h[0],h[1],h[2],h[0],h[1],h[2]),this.glo.push(u,u,u)}quad(t,e,n,s,r,o,a,l,c,h,u,d,f,p=0){this.tri(t,e,n,s,r,o,a,l,c,f,p),this.tri(t,e,n,a,l,c,h,u,d,f,p)}box(t,e,n,s,r,o,a,l=void 0,c=null,h=0){this.quad(t,e,o,s,e,o,s,r,o,t,r,o,a,h),this.quad(s,e,n,t,e,n,t,r,n,s,r,n,a,h),this.quad(s,e,o,s,e,n,s,r,n,s,r,o,a,h),this.quad(t,e,n,t,e,o,t,r,o,t,r,n,a,h),l!==null&&this.quad(t,r,o,s,r,o,s,r,n,t,r,n,l??a,h),c&&this.quad(t,e,n,s,e,n,s,e,o,t,e,o,c,h)}cyl(t,e,n,s,r,o,a,l,c=null,h=0){const u=e+o;for(let d=0;d<a;d++){const f=d/a*Math.PI*2,p=(d+1)/a*Math.PI*2,M=Math.cos(f),m=Math.sin(f),g=Math.cos(p),w=Math.sin(p);r>1e-4?(this.quad(t+M*s,e,n+m*s,t+M*r,u,n+m*r,t+g*r,u,n+w*r,t+g*s,e,n+w*s,l,h),c&&this.tri(t,u,n,t+g*r,u,n+w*r,t+M*r,u,n+m*r,c,h)):this.tri(t+M*s,e,n+m*s,t,u,n,t+g*s,e,n+w*s,l,h)}}blob(t,e,n,s,r,o,a,l,c,h,u=0){const d=h??c;for(let f=0;f<l;f++){const p=f/l*Math.PI,M=(f+1)/l*Math.PI,m=Math.cos(p),g=Math.cos(M),w=Math.sin(p),x=Math.sin(M),v=Sr(c,d,1-(f+.5)/l);for(let L=0;L<a;L++){const _=L/a*Math.PI*2,y=(L+1)/a*Math.PI*2,S=Math.cos(_),E=Math.sin(_),T=Math.cos(y),C=Math.sin(y),R=t+S*w*s,O=e+m*r,A=n+E*w*o,U=t+T*w*s,N=n+C*w*o,P=t+S*x*s,j=e+g*r,z=n+E*x*o,Q=t+T*x*s,et=n+C*x*o;f>0&&this.tri(R,O,A,U,O,N,Q,j,et,v,u),f<l-1&&this.tri(R,O,A,Q,j,et,P,j,z,v,u)}}}walls(t,e,n,s,r=0){const o=t.length/2,a=Lr(t)>0;for(let l=0;l<o;l++){const c=(l+1)%o,h=t[l*2],u=t[l*2+1],d=t[c*2],f=t[c*2+1];a?this.quad(d,e,f,h,e,u,h,n,u,d,n,f,s,r):this.quad(h,e,u,d,e,f,d,n,f,h,n,u,s,r)}}cap(t,e,n,s=0){const r=t.length/2,o=[];for(let l=0;l<r;l++)o.push(new Ct(t[l*2],t[l*2+1]));const a=Yn.triangulateShape(o,[]);for(const l of a){const c=o[l[0]],h=o[l[1]],u=o[l[2]];(h.x-c.x)*(u.y-c.y)-(h.y-c.y)*(u.x-c.x)>0?this.tri(c.x,e,c.y,u.x,e,u.y,h.x,e,h.y,n,s):this.tri(c.x,e,c.y,h.x,e,h.y,u.x,e,u.y,n,s)}}build(){const t=new Ae;return t.setAttribute("position",new Ce(new Float32Array(this.pos),3)),t.setAttribute("normal",new Ce(new Float32Array(this.nor),3)),t.setAttribute("color",new Ce(new Float32Array(this.col),3)),t.setAttribute("glow",new Ce(new Float32Array(this.glo),1)),t.computeBoundingSphere(),t.computeBoundingBox(),this.pos=[],this.nor=[],this.col=[],this.glo=[],t}}function Lr(i){let t=0;const e=i.length/2;for(let n=0;n<e;n++){const s=(n+1)%e;t+=i[n*2]*i[s*2+1]-i[s*2]*i[n*2+1]}return t/2}const zo={value:0};function Rs(i={}){const t=new zn({vertexColors:!0,roughness:i.roughness??.86,metalness:0,side:i.side??ye}),e=new Dt(i.glowColor??16761722);return t.onBeforeCompile=n=>{n.uniforms.uNight=zo,n.uniforms.uGlowColor={value:e},n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
attribute float glow;
varying float vGlow;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vGlow = glow;`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
varying float vGlow;
uniform float uNight;
uniform vec3 uGlowColor;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
totalEmissiveRadiance += uGlowColor * vGlow * uNight * 2.4;`)},t.customProgramCacheKey=()=>"inverloch-model",t}function Is(i){return i.onBeforeCompile=t=>{t.uniforms.uNight=zo,t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
uniform float uNight;`).replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.rgb *= 1.0 - 0.82 * uNight;`)},i.customProgramCacheKey=()=>"inverloch-unlit",i}const Ax=8192,fi=256,Dx=420,sd=2048,rd=[-1,1],od=`
uniform sampler2D uCloudMap;
uniform vec2 uCloudOffset;
uniform float uCloudCover;
uniform float uCloudFlash;
const float cloudHeight = ${Dx.toFixed(1)};

float cloudDensity(vec2 position) {
  float density = texture2D(uCloudMap, position / ${Ax.toFixed(1)} - uCloudOffset).r;
  float edge = mix(0.78, 0.29, uCloudCover);
  return smoothstep(edge, edge + 0.13, density) * smoothstep(0.0, 0.08, uCloudCover);
}
`,Nx=`
uniform vec3 uCloudSunDir;
uniform float uCloudShadowStrength;

float cloudSunlight(vec3 position) {
  float layerDistance = cloudHeight - position.y;
  if (layerDistance <= 0.0 || uCloudShadowStrength <= 0.0 || uCloudCover <= 0.0) return 1.0;
  vec2 projection = position.xz + layerDistance * uCloudSunDir.xz / max(uCloudSunDir.y, 0.06);
  return 1.0 - uCloudShadowStrength * cloudDensity(projection) * smoothstep(0.0, 70.0, layerDistance);
}
`;function Fo(i,t,e){const n=Math.imul(i%e,374761393)^Math.imul(t%e,668265263)^Math.imul(e,1442695041),s=Math.imul(n^n>>>13,1274126177);return((s^s>>>16)>>>0)/4294967295}function ec(i,t,e){const n=Math.floor(i*e),s=Math.floor(t*e),r=i*e-n,o=t*e-s,a=r*r*(3-2*r),l=o*o*(3-2*o),c=ne.lerp(Fo(n,s,e),Fo(n+1,s,e),a),h=ne.lerp(Fo(n,s+1,e),Fo(n+1,s+1,e),a);return ne.lerp(c,h,l)}function Rx(){const i=new Uint8Array(fi*fi);for(let e=0;e<fi;e++)for(let n=0;n<fi;n++){const s=(n+.5)/fi,r=(e+.5)/fi,o=.67*ec(s,r,24)+.23*ec(s,r,48)+.1*ec(s,r,96);i[e*fi+n]=Math.round(255*o)}const t=new ur(i,fi,fi,Br);return t.wrapS=t.wrapT=$s,t.magFilter=Re,t.minFilter=bn,t.generateMipmaps=!0,t.needsUpdate=!0,t}class Ix{constructor(){G(this,"uniforms",{uCloudMap:{value:Rx()},uCloudOffset:{value:new Ct},uCloudCover:{value:.38},uCloudFlash:{value:0},uFlashCenter:{value:new Ct}})}update(t){const e=ne.euclideanModulo(t,sd)/sd;this.uniforms.uCloudOffset.value.set(rd[0]*e,rd[1]*e)}setCover(t){this.uniforms.uCloudCover.value=ne.clamp(t,0,1)}setFlash(t){this.uniforms.uCloudFlash.value=ne.clamp(t,0,1)}dispose(){this.uniforms.uCloudMap.value.dispose()}}const pi={day:{sunDir:[-.42,.78,-.46],sunColor:16774109,sunIntensity:3.1,hemiSky:13953279,hemiGround:9280120,hemiIntensity:1.25,zenith:4163279,horizon:13625078,below:1582638,sunGlow:1,shallow:7129789,deep:1201018,waterSky:12903158,foam:1,night:0,exposure:1},golden:{sunDir:[-.84,.22,.36],sunColor:16756848,sunIntensity:3,hemiSky:15781309,hemiGround:6973032,hemiIntensity:1.15,zenith:4153244,horizon:16760970,below:1645863,sunGlow:1.6,shallow:7320486,deep:1390942,waterSky:16763040,foam:.9,night:.25,exposure:1},night:{sunDir:[.38,.72,-.42],sunColor:10467071,sunIntensity:.5,hemiSky:3821436,hemiGround:1053980,hemiIntensity:.55,zenith:396056,horizon:1582922,below:263948,sunGlow:.5,shallow:1920092,deep:331552,waterSky:2242140,foam:.45,night:1,exposure:1.05}},Px=`
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0);
  gl_Position = p.xyww;
}`,Ux=`
${od}
uniform vec2 uFlashCenter;
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uBelow;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uSunGlow;
uniform float uNight;
varying vec3 vDir;
float sHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
void main() {
  vec3 dir = normalize(vDir);
  float h = dir.y;
  vec3 col = mix(uHorizon, uZenith, pow(clamp(h, 0.0, 1.0), 0.5));
  col = mix(col, uBelow, smoothstep(0.015, -0.3, h));
  float sd = max(dot(dir, uSunDir), 0.0);
  float above = smoothstep(-0.04, 0.03, h);
  col += uSunColor * (pow(sd, 900.0) * 3.0 + pow(sd, 40.0) * 0.35 + pow(sd, 6.0) * 0.12) * uSunGlow * above;
  vec3 cell = floor(dir * 190.0);
  float star = step(0.9972, sHash(cell)) * uNight * smoothstep(0.04, 0.35, h);
  col += vec3(0.85, 0.9, 1.0) * star * (0.5 + 0.5 * sHash(cell + 3.0));
  float layerDistance = cloudHeight - cameraPosition.y;
  if (h > 0.025 && layerDistance > 0.0 && uCloudCover > 0.0) {
    vec2 projection = cameraPosition.xz + dir.xz * layerDistance / h;
    float cloud = cloudDensity(projection);
    float fade = smoothstep(0.025, 0.17, h) * smoothstep(0.0, 70.0, layerDistance);
    vec3 litCloud = mix(vec3(0.87, 0.92, 0.99), uSunColor, 0.25 + 0.25 * sd);
    vec3 nightCloud = mix(vec3(0.019, 0.027, 0.047), vec3(0.046, 0.061, 0.089), sd);
    vec3 cloudColor = mix(litCloud, nightCloud, smoothstep(0.15, 1.0, uNight));
    cloudColor *= mix(0.93, 0.72, cloud);
    cloudColor *= mix(1.0, 0.36, smoothstep(0.54, 0.98, uCloudCover));
    if (uCloudFlash > 0.0) {
      float glow = 1.0 - smoothstep(150.0, 960.0, distance(projection, uFlashCenter));
      cloudColor += vec3(0.63, 0.73, 1.0) * (uCloudFlash * glow);
    }
    col = mix(col, cloudColor, cloud * fade);
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;class Ox{constructor(t,e,n,s,r=()=>!0){G(this,"sun",new xu(16777215,3));G(this,"hemi",new du(16777215,8947848,1));G(this,"sky");G(this,"horizon",{value:new Dt});G(this,"sunDir",new K);G(this,"cloudShadowStrength",{value:0});G(this,"skyUniforms");G(this,"from");G(this,"to");G(this,"t",1);G(this,"mode","day");G(this,"exposure",1);G(this,"night",0);this.renderer=t,this.water=e,this.isDisplayed=r,this.from=this.to=pi.day,this.skyUniforms={...s.uniforms,uZenith:{value:new Dt},uHorizon:this.horizon,uBelow:{value:new Dt},uSunDir:{value:new K},uSunColor:{value:new Dt},uSunGlow:{value:1},uNight:{value:0}},this.sky=new Jt(new Bl(1,32,16),new Ve({uniforms:this.skyUniforms,vertexShader:Px,fragmentShader:Ux,side:qe,depthWrite:!1,depthTest:!1})),this.sky.frustumCulled=!1,this.sky.renderOrder=-10,this.setShadowSize(n),this.apply(1)}setShadowSize(t){var e;this.sun.castShadow=t>0,this.isDisplayed()&&(this.renderer.shadowMap.enabled=this.sun.castShadow),t>0?(this.sun.shadow.mapSize.set(t,t),this.sun.shadow.radius=1.5):((e=this.sun.shadow.map)==null||e.dispose(),this.sun.shadow.map=null,this.sun.position.copy(this.sunDir),this.sun.target.position.set(0,0,0))}set(t,e=!1){t===this.mode&&this.t>=1||(this.from=this.snapshot(),this.to=pi[t],this.mode=t,this.t=e?1:0,this.apply(this.t))}update(t){return this.t>=1?!1:(this.t=Math.min(1,this.t+t/1.4),this.apply(this.t),!0)}aimShadow(t,e){if(!this.sun.castShadow)return;const n=ne.clamp(e*.7,90,2400),s=this.sun.shadow,r=s.camera,o=n*2/s.mapSize.x,a=Math.round(t.x/o)*o,l=Math.round(t.z/o)*o,c=n*2.4+300;this.sun.target.position.set(a,0,l),this.sun.position.set(a,0,l).addScaledVector(this.sunDir,c),this.sun.target.updateMatrixWorld(),r.right!==n&&(r.left=-n,r.right=n,r.top=n,r.bottom=-n,r.near=1,r.far=c*2+400,r.updateProjectionMatrix(),s.bias=-.3/(r.far-r.near),s.normalBias=ne.clamp(o*1.6,.06,1.2))}setSolar(t){const e=(t%1440+1440)%1440,n=6*60,s=20.5*60;let r,o;if(e>=n&&e<=s)o=(e-n)/(s-n),r=Math.sin(Math.PI*o)*70;else{const p=((e<n?e+1440:e)-s)/(1440-(s-n));o=p<.5?1:0,r=-Math.sin(Math.PI*p)*40}const a=ne.degToRad(110*(1-2*o)),l=ne.degToRad(Math.max(r,5)),c=[Math.sin(a)*Math.cos(l),Math.sin(l),-Math.cos(a)*Math.cos(l)];let h;r>=25?h=pi.day:r>=6?h=nc(pi.golden,pi.day,(r-6)/19):r>=-6?h=nc(pi.night,pi.golden,(r+6)/12):h=pi.night;const u=ne.clamp((2-r)/6,0,1),d=pi.night.sunDir,f=[c[0]+(d[0]-c[0])*u,c[1]+(d[1]-c[1])*u,c[2]+(d[2]-c[2])*u];this.from=this.to={...h,sunDir:f},this.mode=r>=25?"day":r>=-6?"golden":"night",this.apply(1)}snapshot(){return nc(this.from,this.to,zx(this.t))}apply(t){this.t=t;const e=this.snapshot();this.sunDir.set(...e.sunDir).normalize(),this.sun.castShadow||this.sun.position.copy(this.sunDir),this.cloudShadowStrength.value=.64*(1-ne.smoothstep(e.night,.25,.95)),this.sun.color.set(e.sunColor),this.sun.intensity=e.sunIntensity,this.hemi.color.set(e.hemiSky),this.hemi.groundColor.set(e.hemiGround),this.hemi.intensity=e.hemiIntensity;const n=this.skyUniforms;n.uZenith.value.set(e.zenith),n.uHorizon.value.set(e.horizon),n.uBelow.value.set(e.below),n.uSunDir.value.copy(this.sunDir),n.uSunColor.value.set(e.sunColor),n.uSunGlow.value=e.sunGlow,n.uNight.value=e.night;const s=this.water.uniforms;s.uSunDir.value.copy(this.sunDir),s.uSunColor.value.set(e.sunColor).multiplyScalar(Math.min(1,e.sunIntensity/2.5)),s.uShallow.value.set(e.shallow),s.uDeep.value.set(e.deep),s.uSky.value.set(e.waterSky),s.uFoam.value=e.foam,this.water.skirt.material.color.set(e.deep).lerp(new Dt(e.shallow),.35),this.night=e.night,this.exposure=e.exposure,this.isDisplayed()&&this.applyRendererSettings()}applyRendererSettings(){this.renderer.shadowMap.enabled=this.sun.castShadow,this.renderer.toneMappingExposure=this.exposure,zo.value=this.night}}function zx(i){return i*i*(3-2*i)}function nc(i,t,e){if(e<=0)return i;if(e>=1)return t;const n=(r,o)=>new Dt(r).lerp(new Dt(o),e).getHex(),s=(r,o)=>r+(o-r)*e;return{sunDir:[s(i.sunDir[0],t.sunDir[0]),s(i.sunDir[1],t.sunDir[1]),s(i.sunDir[2],t.sunDir[2])],sunColor:n(i.sunColor,t.sunColor),sunIntensity:s(i.sunIntensity,t.sunIntensity),hemiSky:n(i.hemiSky,t.hemiSky),hemiGround:n(i.hemiGround,t.hemiGround),hemiIntensity:s(i.hemiIntensity,t.hemiIntensity),zenith:n(i.zenith,t.zenith),horizon:n(i.horizon,t.horizon),below:n(i.below,t.below),sunGlow:s(i.sunGlow,t.sunGlow),shallow:n(i.shallow,t.shallow),deep:n(i.deep,t.deep),waterSky:n(i.waterSky,t.waterSky),foam:s(i.foam,t.foam),night:s(i.night,t.night),exposure:s(i.exposure,t.exposure)}}const mn=1.5;class ad{constructor(t,e,n,s,r,o,a,l,c=[]){G(this,"nx");G(this,"nz");G(this,"y");G(this,"xMin");G(this,"zMin");G(this,"xMax");G(this,"zMax");G(this,"dx");G(this,"dz");G(this,"cellX");G(this,"cellZ");if(this.raw=t,this.exposure=e,this.w=n,this.h=s,this.sizeX=r,this.sizeZ=o,this.patches=c,this.cellX=r/n,this.cellZ=o/s,this.nx=Math.floor((n-1)/a)+1,this.nz=Math.floor((s-1)/a)+1,this.dx=this.cellX*a,this.dz=this.cellZ*a,this.xMin=-r/2+this.cellX/2,this.zMin=-o/2+this.cellZ/2,this.xMax=this.xMin+(this.nx-1)*this.dx,this.zMax=this.zMin+(this.nz-1)*this.dz,this.y=l??new Float32Array(this.nx*this.nz),!l)for(let h=0;h<this.nz;h++)for(let u=0;u<this.nx;u++)this.y[h*this.nx+u]=t[h*a*n+u*a]*mn}yAt(t,e){for(const n of this.patches)if(t>=n.xMin&&t<=n.xMax&&e>=n.zMin&&e<=n.zMax)return ld(n,t,e);return this.baseYAt(t,e)}baseYAt(t,e){return ld(this,t,e)}patchOverlaps(t,e,n,s){return this.patches.some(r=>t<r.xMax&&n>r.xMin&&e<r.zMax&&s>r.zMin)}bilinear(t,e,n){let s=(e+this.sizeX/2)/this.cellX-.5,r=(n+this.sizeZ/2)/this.cellZ-.5;s<0?s=0:s>this.w-1.0001&&(s=this.w-1.0001),r<0?r=0:r>this.h-1.0001&&(r=this.h-1.0001);const o=s|0,a=r|0,l=s-o,c=r-a,h=a*this.w+o;return(t[h]*(1-l)+t[h+1]*l)*(1-c)+(t[h+this.w]*(1-l)+t[h+this.w+1]*l)*c}metresAt(t,e){return this.bilinear(this.raw,t,e)}exposureAt(t,e){return this.bilinear(this.exposure,t,e)}inside(t,e,n=0){return t>this.xMin+n&&t<this.xMax-n&&e>this.zMin+n&&e<this.zMax-n}}function ld(i,t,e){let n=(t-i.xMin)/i.dx,s=(e-i.zMin)/i.dz;n<0?n=0:n>i.nx-1&&(n=i.nx-1),s<0?s=0:s>i.nz-1&&(s=i.nz-1);const r=Math.min(n|0,i.nx-2),o=Math.min(s|0,i.nz-2),a=n-r,l=s-o,c=o*i.nx+r,h=i.y[c],u=i.y[c+1],d=i.y[c+i.nx],f=i.y[c+i.nx+1];return a+l<=1?h+(u-h)*a+(d-h)*l:f+(d-f)*(1-a)+(u-f)*(1-l)}const Fx=[{ends:[40013,27439,27602,20489],tie:24,anchors:[[1280,11.8],[1300,10.8],[1320,9.98],[1330,9.81],[1340,9.67],[1350,9.93],[1365,10.17],[1380,10.55],[1400,10.77]]},{ends:[-4743,-403,-2772,-122],tie:12,anchors:[[59,24.62],[74,22.63],[89,19.69],[100,17.7],[110,15.95],[120,14.19],[132,12.07],[144,10.23]]},{ends:[-30214,11968,-40013,21095],tie:25,anchors:[[1080,5.14],[1100,5.2],[1120,5.57],[1135,6.65],[1150,8.61],[1155,9.24],[1165,10.35],[1175,11.65],[1192,15],[1210,18.4],[1235,20.68],[1255,21.63]]},{ends:[-17855,6215,-16707,-2373],tie:8,anchors:[[180,13.65],[192,16],[204,18.6],[220,21.02],[244,23.53]]},{ends:[-28032,6727,-24278,8117],tie:7,anchors:[[8,11.72],[14,11.51],[23,10.28],[33,8.42],[43,6.69],[52,5.53]]},{ends:[-30103,11645,-35027,11244],tie:13,anchors:[[428,5.87],[442,7.08],[457,10.26],[475,14.18],[495,17.64],[510,19.05],[529,20.38]]}],kx=.015,cd=1.5;function ic(i){const t=Math.max(0,Math.min(1,i));return t*t*(3-2*t)}function Bx(i){const t=i[5];return Fx.find(({ends:e})=>e[0]===t[0]&&e[1]===t[1]&&e[2]===t[t.length-2]&&e[3]===t[t.length-1])}class Gx{constructor(t,e){G(this,"start");G(this,"end");G(this,"outer");G(this,"points",[]);G(this,"slopes");G(this,"halfWidth");this.profile=e,this.halfWidth=t[3]/20,this.outer=this.halfWidth+cd+(t[0]<3?20:12);const{anchors:n,tie:s}=e;this.start=n[0][0]-s,this.end=n[n.length-1][0]+s;const r=n.slice(1).map(([l,c],h)=>(c-n[h][1])/(l-n[h][0]));this.slopes=[r[0]];for(let l=1;l<r.length;l++){const c=r[l-1],h=r[l];this.slopes.push(c*h>0?2*c*h/(c+h):0)}this.slopes.push(r[r.length-1]);const o=t[5];let a=0;for(let l=2;l<o.length;l+=2){const c=o[l-2]/10,h=o[l-1]/10,u=o[l]/10-c,d=o[l+1]/10-h,f=Math.hypot(u,d);if(f&&a+f>=this.start&&a<=this.end){const p=Math.max(this.start,a),M=Math.min(this.end,a+f);for(const m of this.points.length?[M]:[p,M])this.points.push({x:c+u*(m-a)/f,z:h+d*(m-a)/f,s:m})}a+=f}}weight(t){return ic(Math.min(t-this.start,this.end-t)/this.profile.tie)}deckLift(t,e){return e+(.11-e)*this.weight(t)}elevation(t,e){const{anchors:n}=this.profile;let s=0;for(;s+2<n.length&&t>n[s+1][0];)s++;const[r,o]=n[s],[a,l]=n[s+1],c=a-r,h=(t-r)/c;return(h<0?o+(t-r)*this.slopes[s]:h>1?l+(t-a)*this.slopes[s+1]:o+(l-o)*ic(h)+c*h*(1-h)*((1-h)*this.slopes[s]-h*this.slopes[s+1]))-Math.abs(e)*kx}ground(t,e,n,s,r=0){const o=t.baseYAt(e,n),a=this.weight(s);return o+(this.elevation(s,r)-o)*a}shoulder(t,e,n){let s=this.outer**2,r=0;for(let c=1;c<this.points.length;c++){const h=this.points[c-1],u=this.points[c],d=u.x-h.x,f=u.z-h.z,p=Math.max(0,Math.min(1,((t-h.x)*d+(e-h.z)*f)/(d*d+f*f||1))),M=(t-h.x-p*d)**2+(e-h.z-p*f)**2;M<s&&(s=M,r=h.s+(u.s-h.s)*p)}const o=this.weight(r);if(!o)return n;const a=Math.sqrt(s),l=ic((this.outer-a)/(this.outer-this.halfWidth-cd));return n+(this.elevation(r,a)-n)*o*l}}function hd(i){const t=Bx(i);return t&&new Gx(i,t)}function jx(i,t){const e=[];for(const s of t){const r=hd(s);if(!r||r.points.length<2)continue;const o=r.points.map(h=>h.x),a=r.points.map(h=>h.z),l=r.outer,c={i0:Math.max(0,Math.floor((Math.min(...o)-l-i.xMin)/i.dx)),i1:Math.min(i.nx-1,Math.ceil((Math.max(...o)+l-i.xMin)/i.dx)),j0:Math.max(0,Math.floor((Math.min(...a)-l-i.zMin)/i.dz)),j1:Math.min(i.nz-1,Math.ceil((Math.max(...a)+l-i.zMin)/i.dz)),grades:[r]};for(let h=0;h<e.length;){const u=e[h];if(c.i0>=u.i1||u.i0>=c.i1||c.j0>=u.j1||u.j0>=c.j1){h++;continue}c.i0=Math.min(c.i0,u.i0),c.i1=Math.max(c.i1,u.i1),c.j0=Math.min(c.j0,u.j0),c.j1=Math.max(c.j1,u.j1),c.grades.push(...u.grades),e.splice(h,1),h=0}e.push(c)}const n=Math.ceil(Math.max(i.dx,i.dz)/3);return e.map(({i0:s,i1:r,j0:o,j1:a,grades:l})=>{const c=i.xMin+s*i.dx,h=i.zMin+o*i.dz,u=i.xMin+r*i.dx,d=i.zMin+a*i.dz,f=(r-s)*n+1,p=(a-o)*n+1,M=i.dx/n,m=i.dz/n,g=new Float32Array(f*p);for(let w=0;w<p;w++)for(let x=0;x<f;x++){const v=c+x*M,L=h+w*m,_=i.baseYAt(v,L);let y=_;if(x>0&&x<f-1&&w>0&&w<p-1)for(const S of l)y+=S.shoulder(v,L,_)-_;g[w*f+x]=y}return{i0:s,i1:r,j0:o,j1:a,xMin:c,zMin:h,xMax:u,zMax:d,nx:f,nz:p,dx:M,dz:m,y:g}})}const Hx=[-98.63,-135.74,3,1,-102.3,-134.55,3,1,-100.86,-137.32,3,1,-100.64,-138.1,3,1,-100.86,-138.37,3,1,-103.27,-137.12,3,1,-104.67,-135.88,3,1,-104.14,-136.67,3,1,-99.32,-141.04,3,1,-98.25,-143.13,3,1,-97.9,-145.52,3,1,-96.99,-146.46,3,1,-94.46,-146.7,3,1,-92.84,-149.17,3,1,-94.84,-148.99,3,1,-92.55,-149.7,3,1,-92.12,-150.55,3,1,-89.71,-152.98,3,1,-90.25,-154.5,3,1,-85.08,-158.36,3,1,-85.29,-159.49,3,1,-85.11,-159.7,3,1,-81.12,-162.47,3,1,-74.36,-166.35,3,1,-70.22,-170.2,3,1,-65.99,-171.62,3,1,-62.15,-172.06,3,1,-60.91,-172.49,3,1,-53.31,-178.43,3,1,-52.88,-179.25,3,1,-51.08,-180.53,3,1,-51.18,-181.45,3,1,-50.4,-182.17,3,1,-44.4,-184.07,3,1,-32.12,-189.56,3,1,-31.69,-189.52,3,1,-29.62,-187.62,3,1,-29.09,-187.46,3,1,-16.63,-192.6,3,1,-13.9,-189.73,3,1,-10.79,-187.15,3,1,-7.38,-186.02,3,1,-7.39,-185.12,3,1,-7.9,-183.32,3,1,-10.77,-180.08,3,1,-9.93,-179.09,3,1,-10.5,-176.34,3,1,-11.06,-175.69,3,1,-8.26,-168.48,3,1,-7.63,-167.73,3,1,-6.53,-167.24,3,1,-6.59,-160.01,3,1,-5.25,-158.99,3,1,-7.07,-158.15,3,1,-9.09,-154.12,3,1,-9.42,-153.94,3,1,-9.53,-149.02,3,1,-9.99,-145.58,3,1,-8.18,-143.42,3,1,-3.6,-148.78,3,1,-3.39,-148.76,3,1,-3.4,-150.36,3,1,-.11,-156.16,3,1,1.23,-158.34,3,1,2.66,-159.35,3,1,3.36,-164.05,3,1,3.96,-165.68,3,1,5.15,-165.96,3,1,7.13,-166,3,1,11.41,-165.63,3,1,11.67,-163.89,3,1,12.47,-162.17,3,1,17.98,-160.88,3,1,29.83,-164.14,3,1,31.19,-164.83,3,1,35.23,-165.41,3,1,35.08,-166.46,3,1,36.24,-170.73,3,1,35.96,-173.96,3,1,36.95,-176.43,3,1,35.09,-177.39,3,1,29.31,-179.57,3,1,29.3,-179.32,3,1,24.7,-179.25,3,1,23.95,-180.53,3,1,23.34,-182.62,3,1,23.45,-183,3,1,24.73,-183.31,3,1,31.31,-183.6,3,1,33.06,-184.6,3,1,34.56,-186.54,3,1,39.77,-194.52,3,1,39.96,-194.46,3,1,39.87,-194.66,3,1,44.19,-198.84,3,1,44.53,-199.98,3,1,44.24,-200.47,3,1,41.43,-201.92,3,1,36.41,-203.58,3,1,35.46,-204.28,3,1,35.91,-204.66,3,1,40.67,-205.25,3,1,51.54,-202.24,3,1,58.12,-199.27,3,1,60.41,-197.91,3,1,64.37,-193.5,3,1,68.25,-192.88,3,1,70.97,-191.33,3,1,72.66,-190.23,3,1,79.55,-184.27,3,1,80.5,-182.72,3,1,81.54,-183.29,3,1,85.82,-180.07,3,1,-52.24,-181.41,3.2,1,-51.88,-181.48,3.2,1,-50.01,-183.18,3.2,1,-44.41,-184.92,3.2,1,-36.22,-188.48,3.2,1,-34.63,-189.65,3.2,1,-32.14,-190.61,3.2,1,-29.92,-191.26,3.2,1,-28.48,-189.99,3.2,1,-28.1,-189.99,3.2,1,-18.78,-193.96,3.2,1,-15.74,-194.47,3.2,1,-11.55,-196.12,3.2,1,-9.67,-194.14,3.2,1,-2.28,-191.24,3.2,1,-3.89,-182.88,3.2,1,-4.63,-182.06,3.2,1,-2,-179.16,3.2,1,-2.14,-178.66,3.2,1,-4.07,-176.57,3.2,1,-4.39,-175.81,3.2,1,-2.85,-171.66,3.2,1,-.31,-170.97,3.2,1,6.44,-175.97,3.2,1,6.13,-177.39,3.2,1,4.21,-179.38,3.2,1,5.75,-182.27,3.2,1,5.71,-182.79,3.2,1,4.94,-183.98,3.2,1,1.41,-188.07,3.2,1,.86,-188.99,3.2,1,.8,-189.57,3.2,1,1.17,-189.72,3.2,1,2.2,-189.55,3.2,1,8.09,-186.96,3.2,1,9.36,-186.73,3.2,1,11.1,-187.94,3.2,1,13.38,-190.1,3.2,1,14.79,-193.05,3.2,1,16.31,-194.52,3.2,1,19.47,-197.2,3.2,1,23.82,-199.17,3.2,1,25.6,-203.72,3.2,1,26.2,-204.7,3.2,1,27.78,-204.93,3.2,1,33.31,-204.79,3.2,1,41.17,-206.19,3.2,1,51.8,-203.33,3.2,1,58.3,-200.42,3.2,1,66.22,-195.73,3.2,1,66.72,-195.18,3.2,1,67.18,-195.12,3.2,1,73.78,-191.2,3.2,1,78.91,-186.9,3.2,1,79.54,-187.11,3.2,1,81.78,-185.37,3.2,1,83.3,-185.09,3.2,1,83.5,-184.66,3.2,1,85.82,-183.03,3.2,1,85.82,-185.72,3.4,1,85.42,-186.12,3.4,1,82.18,-186.75,3.4,1,75.76,-191.63,3.4,1,59.91,-200.47,3.4,1,58.26,-201.69,3.4,1,52.03,-204.43,3.4,1,41.97,-207.13,3.4,1,32.95,-205.76,3.4,1,17.95,-205.58,3.4,1,15.07,-203.11,3.4,1,9.35,-194.47,3.4,1,7.81,-195.05,3.4,1,-.61,-194.99,3.4,1,-6,-198.67,3.4,1,-8.05,-198.56,3.4,1,-16.01,-195.42,3.4,1,-23.78,-194.07,3.4,1,-27.26,-192.49,3.4,1,-28.04,-192.93,3.4,1,-34.56,-190.74,3.4,1,-36.55,-189.2,3.4,1,-41.48,-187,3.4,1,-44.42,-185.75,3.4,1,-49.69,-184.17,3.4,1,-52.01,-182.09,3.4,1,-52.89,-181.92,3.4,1,16.48,-206.88,3.6,1,15.88,-206,3.6,1,13.15,-204.36,3.6,1,13.13,-203.98,3.6,1,8.6,-197.14,3.6,1,4.27,-198.7,3.6,1,.83,-198.68,3.6,1,-1.4,-200.19,3.6,1,-7.31,-199.59,3.6,1,-7.8,-199.76,3.6,1,-16.37,-196.33,3.6,1,-24.35,-195.11,3.6,1,-24.81,-194.75,3.6,1,-27.39,-194.18,3.6,1,-34.84,-191.67,3.6,1,-37.72,-189.51,3.6,1,-44.43,-186.6,3.6,1,-49.19,-185.24,3.6,1,-52.12,-182.72,3.6,1,-53.52,-182.44,3.6,1,16.44,-207.44,3.8,1,15.79,-207.38,3.8,1,15.42,-206.62,3.8,1,9.59,-203.13,3.8,1,9.5,-202.3,3.8,1,7.83,-199.81,3.8,1,6.7,-199.98,3.8,1,3.54,-201.22,3.8,1,3.34,-201.32,3.8,1,3.35,-201.72,3.8,1,-6.76,-200.66,3.8,1,-7.56,-200.94,3.8,1,-9,-200.12,3.8,1,-16.77,-197.24,3.8,1,-23.3,-196.12,3.8,1,-24.5,-196.24,3.8,1,-25.37,-195.51,3.8,1,-28.64,-194.78,3.8,1,-34.8,-192.74,3.8,1,-35.76,-192.33,3.8,1,-38.55,-190,3.8,1,-44.44,-187.44,3.8,1,-48.84,-186.24,3.8,1,-52.22,-183.35,3.8,1,-54.17,-182.96,3.8,1,16.41,-208,4,1,15.28,-207.89,4,1,14.96,-207.26,4,1,7.88,-203.05,4,1,6.02,-203.21,4,1,1.99,-202.97,4,1,1.06,-202.47,4,1,-6.25,-201.72,4,1,-7.3,-202.14,4,1,-9.34,-200.96,4,1,-10.51,-200.72,4,1,-17.1,-198.16,4,1,-22.74,-197.18,4,1,-24.69,-197.36,4,1,-25.86,-196.31,4,1,-29.75,-195.43,4,1,-35.98,-193.31,4,1,-39.37,-190.47,4,1,-44.45,-188.27,4,1,-48.35,-187.31,4,1,-52.4,-183.93,4,1,-54.81,-183.48,4,1,16.37,-208.55,4.2,1,14.75,-208.4,4.2,1,14.51,-207.89,4.2,1,14.18,-207.91,4.2,1,8.61,-204.49,4.2,1,5.92,-204.58,4.2,1,2.03,-204.31,4.2,1,.47,-203.43,4.2,1,-5.04,-202.83,4.2,1,-5.86,-202.8,4.2,1,-7.07,-203.32,4.2,1,-9.65,-201.83,4.2,1,-11.18,-201.5,4.2,1,-17.44,-199.08,4.2,1,-22.2,-198.25,4.2,1,-24.86,-198.49,4.2,1,-26.48,-197.05,4.2,1,-31.07,-196.01,4.2,1,-36.27,-194.25,4.2,1,-40.2,-190.96,4.2,1,-44.46,-189.12,4.2,1,-48.01,-188.3,4.2,1,-52.52,-184.55,4.2,1,-55.45,-184,4.2,1,16.34,-209.11,4.4,1,14.23,-208.91,4.4,1,14.05,-208.53,4.4,1,13.64,-208.54,4.4,1,9.34,-205.94,4.4,1,5.73,-205.95,4.4,1,2.15,-205.65,4.4,1,-.13,-204.38,4.4,1,-3.82,-203.95,4.4,1,-5.35,-203.87,4.4,1,-6.83,-204.51,4.4,1,-10.02,-202.67,4.4,1,-11.89,-202.27,4.4,1,-17.81,-200,4.4,1,-21.7,-199.32,4.4,1,-25.03,-199.61,4.4,1,-27.04,-197.82,4.4,1,-32.33,-196.61,4.4,1,-36.62,-195.16,4.4,1,-40.89,-191.52,4.4,1,-44.47,-189.95,4.4,1,-47.67,-189.3,4.4,1,-52.65,-185.16,4.4,1,-56.09,-184.52,4.4,1,16.31,-209.67,4.6,1,13.7,-209.42,4.6,1,13.6,-209.16,4.6,1,13.09,-209.18,4.6,1,10.24,-207.42,4.6,1,5.64,-207.32,4.6,1,2.18,-206.97,4.6,1,-.89,-205.3,4.6,1,-4.75,-204.93,4.6,1,-6.56,-205.7,4.6,1,-10.37,-203.51,4.6,1,-12.54,-203.06,4.6,1,-18.47,-200.85,4.6,1,-21.21,-200.38,4.6,1,-25.2,-200.74,4.6,1,-27.65,-198.57,4.6,1,-33.56,-197.23,4.6,1,-37.01,-196.05,4.6,1,-41.86,-191.92,4.6,1,-44.48,-190.79,4.6,1,-47.56,-190.1,4.6,1,-52.78,-185.78,4.6,1,-56.73,-185.02,4.6,1,16.28,-210.23,4.8,1,12.55,-209.81,4.8,1,11.05,-208.87,4.8,1,5.49,-208.69,4.8,1,2.28,-208.32,4.8,1,-.17,-206.84,4.8,1,-1.81,-206.2,4.8,1,-4.22,-206,4.8,1,-6.34,-206.89,4.8,1,-10.66,-204.39,4.8,1,-13.25,-203.83,4.8,1,-18.89,-201.75,4.8,1,-20.76,-201.45,4.8,1,-25.37,-201.86,4.8,1,-28.19,-199.34,4.8,1,-34.9,-197.81,4.8,1,-37.32,-196.98,4.8,1,-42.68,-192.41,4.8,1,-47.77,-190.66,4.8,1,-52.88,-186.41,4.8,1,-57.37,-185.54,4.8,1,16.24,-210.78,5,1,11.82,-210.32,5,1,5.35,-210.06,5,1,2.4,-209.66,5,1,-1.19,-207.59,5,1,-2.86,-207.1,5,1,-3.8,-207.1,5,1,-6.1,-208.07,5,1,-11.06,-205.22,5,1,-13.91,-204.61,5,1,-19.46,-202.62,5,1,-20.48,-202.53,5,1,-25.54,-202.98,5,1,-28.75,-200.12,5,1,-37.68,-197.88,5,1,-43.52,-192.9,5,1,-48.01,-191.2,5,1,-53.05,-187,5,1,-58.01,-186.06,5,1,16.21,-211.33,5.2,1,14.98,-211.23,5.2,1,15,-211.51,5.2,1,12.19,-211.83,5.2,1,9.42,-211.7,5.2,1,8.85,-212.17,5.2,1,3.38,-212.71,5.2,1,3.24,-211.09,5.2,1,2.03,-211.11,5.2,1,2.08,-210.69,5.2,1,1.65,-210.35,5.2,1,-2.53,-208.2,5.2,1,-3.17,-208.14,5.2,1,-5.81,-209.27,5.2,1,-11.4,-206.06,5.2,1,-14.63,-205.39,5.2,1,-19.25,-203.66,5.2,1,-25.71,-204.11,5.2,1,-28.02,-202.03,5.2,1,-31.03,-200.56,5.2,1,-38,-198.81,5.2,1,-44.35,-193.38,5.2,1,-48.23,-191.75,5.2,1,-53.17,-187.62,5.2,1,-58.65,-186.58,5.2,1,-53.92,-180.66,3.4,1,-54.46,-179.63,3.4,1,-57.15,-178.21,3.4,1,-62.52,-174,3.4,1,-65.81,-173.54,3.4,1,-74.41,-170.56,3.4,1,-76.55,-168.47,3.4,1,-80.91,-165.93,3.4,1,-88.23,-160.78,3.4,1,-88.17,-160,3.4,1,-93.59,-155.88,3.4,1,-94.95,-154.9,3.4,1,-96.08,-154.65,3.4,1,-96.74,-153.94,3.4,1,-98.87,-152.87,3.4,1,-103.69,-146.26,3.4,1,-108.42,-143.06,3.4,1,-115.19,-141.38,3.4,1,-117.95,-139.78,3.4,1,-119.59,-140.56,3.4,1,-120.05,-141.13,3.4,1,-123.09,-143.41,3.4,1,-124.14,-143.76,3.4,1,-129.36,-141.55,3.4,1,-130.75,-141.57,3.4,1,-132.26,-140.62,3.4,1,-132.89,-140.52,3.4,1,-132.73,-140.22,3.4,1,-134.16,-139.37,3.4,1,-135.69,-139.46,3.4,1,-137.92,-138.28,3.4,1,-146.69,-130.3,3.4,1,-151.21,-126.97,3.4,1,-151.42,-126.3,3.4,1,-153.7,-124.19,3.4,1,-155.21,-120.5,3.4,1,-155.74,-118.16,3.4,1,-157,-115.51,3.4,1,-160.92,-109.64,3.4,1,-163.83,-106.19,3.4,1,-164.93,-105.8,3.4,1,-53.29,-180.18,3.2,1,-53.88,-179.03,3.2,1,-55.41,-178.23,3.2,1,-61.8,-173.18,3.2,1,-65.87,-172.59,3.2,1,-72.35,-170.37,3.2,1,-75.43,-167.43,3.2,1,-80.76,-164.37,3.2,1,-86.8,-160.13,3.2,1,-86.59,-159.21,3.2,1,-94.36,-153.38,3.2,1,-94.26,-153.08,3.2,1,-95.26,-152.08,3.2,1,-95.5,-152.22,3.2,1,-95.93,-151.75,3.2,1,-98.13,-150.55,3.2,1,-101.09,-146.53,3.2,1,-102.72,-144.75,3.2,1,-109.38,-140.35,3.2,1,-113.52,-138.08,3.2,1,-119.2,-134.4,3.2,1,-120.46,-134.17,3.2,1,-120.81,-134.69,3.2,1,-125.87,-137.05,3.2,1,-127.48,-139.04,3.2,1,-128.62,-139.85,3.2,1,-130.22,-139.21,3.2,1,-131.71,-139.23,3.2,1,-131.64,-138.71,3.2,1,-132.47,-138.33,3.2,1,-132.72,-135.34,3.2,1,-133.89,-135.4,3.2,1,-136.9,-134.16,3.2,1,-139.83,-129.15,3.2,1,-143.26,-126.52,3.2,1,-150.55,-118.96,3.2,1,-151.46,-116.75,3.2,1,-156.7,-109.27,3.2,1,-157.96,-107.01,3.2,1,-159.05,-105.79,3.2,1,-159.41,-104.62,3.2,1,-163.1,-103.59,3.2,1,-163.79,-103.03,3.2,1,-164.76,-102.78,3.2,1,-54.56,-181.15,3.6,1,-55.03,-180.23,3.6,1,-58.91,-178.19,3.6,1,-63.14,-174.85,3.6,1,-65.75,-174.5,3.6,1,-76.32,-170.84,3.6,1,-77.74,-169.47,3.6,1,-80.34,-167.97,3.6,1,-89.85,-161.28,3.6,1,-89.75,-160.8,3.6,1,-94.17,-157.43,3.6,1,-97.1,-156.62,3.6,1,-97.52,-156.16,3.6,1,-99.72,-155.12,3.6,1,-104.75,-147.83,3.6,1,-105.32,-147.18,3.6,1,-107,-146.06,3.6,1,-111.94,-144.81,3.6,1,-117.81,-146.8,3.6,1,-119.17,-147.72,3.6,1,-128.5,-143.89,3.6,1,-129.63,-143.9,3.6,1,-130.82,-143.13,3.6,1,-134.83,-142.46,3.6,1,-137.09,-140.94,3.6,1,-139.08,-140.16,3.6,1,-147.18,-133.03,3.6,1,-148.22,-132.36,3.6,1,-149,-131.42,3.6,1,-151.93,-129.31,3.6,1,-152.67,-126.86,3.6,1,-154.66,-124.9,3.6,1,-156.44,-123.34,3.6,1,-157.3,-123.46,3.6,1,-158.52,-122.52,3.6,1,-160.06,-120.3,3.6,1,-160.41,-118.73,3.6,1,-162.53,-114.3,3.6,1,-164.88,-111.12,3.6,1,-55.19,-181.64,3.8,1,-55.62,-180.82,3.8,1,-60.66,-178.17,3.8,1,-63.77,-175.71,3.8,1,-65.68,-175.46,3.8,1,-78.23,-171.13,3.8,1,-91.38,-161.87,3.8,1,-91.31,-161.59,3.8,1,-93.63,-159.79,3.8,1,-98.07,-158.63,3.8,1,-100.49,-157.4,3.8,1,-105.36,-150.42,3.8,1,-107.39,-150.27,3.8,1,-107.67,-149.47,3.8,1,-113.92,-150.65,3.8,1,-114.31,-151.42,3.8,1,-117.15,-151.01,3.8,1,-119.44,-149.58,3.8,1,-127.55,-146.26,3.8,1,-128.49,-146.24,3.8,1,-129.41,-145.65,3.8,1,-132.56,-145.17,3.8,1,-133.41,-145.87,3.8,1,-137.46,-143.11,3.8,1,-140.19,-142.08,3.8,1,-147.78,-135.67,3.8,1,-149.66,-134.49,3.8,1,-151.35,-132.53,3.8,1,-152.84,-131.47,3.8,1,-153.86,-127.61,3.8,1,-154.36,-126.88,3.8,1,-155,-126.38,3.8,1,-157.23,-126.84,3.8,1,-158.03,-126.42,3.8,1,-160.96,-124.06,3.8,1,-162.99,-121.19,3.8,1,-164.76,-119.51,3.8,1,-55.83,-182.12,4,1,-56.19,-181.43,4,1,-62.34,-178.19,4,1,-64.37,-176.59,4,1,-65.62,-176.41,4,1,-80.01,-171.6,4,1,-93.45,-161.94,4,1,-99.06,-160.62,4,1,-101.42,-159.57,4,1,-102.47,-158.03,4,1,-105.16,-157.79,4,1,-111.88,-154.46,4,1,-116.76,-153.9,4,1,-120.83,-151.01,4,1,-126.8,-148.55,4,1,-130.1,-147.85,4,1,-131.92,-149.33,4,1,-136.57,-146.16,4,1,-138.72,-145.84,4,1,-139.84,-144.52,4,1,-141.35,-143.96,4,1,-148.38,-138.32,4,1,-151.19,-136.54,4,1,-153.78,-133.39,4,1,-157.28,-130.44,4,1,-157.7,-130.37,4,1,-162.62,-127.02,4,1,-164.74,-125.16,4,1,-155.62,-143.75,4.2,1,-152.68,-145.57,4.2,1,-150.63,-147.24,4.2,1,-148.75,-147.68,4.2,1,-147.47,-147.65,4.2,1,-143.03,-148.66,4.2,1,-141.84,-149.89,4.2,1,-141.44,-150.03,4.2,1,-133.75,-151.39,4.2,1,-132.67,-151.26,4.2,1,-130.46,-152.79,4.2,1,-129.57,-152.28,4.2,1,-127.67,-150.54,4.2,1,-125.83,-150.94,4.2,1,-122.3,-152.41,4.2,1,-116.43,-156.3,4.2,1,-113.25,-156.54,4.2,1,-112.33,-157.1,4.2,1,-108.5,-158.35,4.2,1,-102.78,-161.2,4.2,1,-99.98,-163.21,4.2,1,-94.85,-163.57,4.2,1,-94.56,-164.38,4.2,1,-92.87,-164.5,4.2,1,-80.76,-173.4,4.2,1,-80.01,-173.39,4.2,1,-71.86,-175.23,4.2,1,-65.03,-177.44,4.2,1,-64.16,-178.12,4.2,1,-56.86,-181.97,4.2,1,-56.46,-182.61,4.2,1,-57.1,-183.1,4.4,1,-57.34,-182.62,4.4,1,-65.24,-178.45,4.4,1,-65.8,-178.6,4.4,1,-79.96,-175.21,4.4,1,-81.57,-175.19,4.4,1,-84.28,-172.85,4.4,1,-92.15,-167.19,4.4,1,-96.33,-166.84,4.4,1,-96.84,-165.13,4.4,1,-97.41,-164.83,4.4,1,-99.67,-164.81,4.4,1,-100.18,-166.1,4.4,1,-104.35,-162.58,4.4,1,-107.53,-161.08,4.4,1,-114.69,-158.61,4.4,1,-116.25,-158.47,4.4,1,-123.77,-153.8,4.4,1,-125.15,-153.21,4.4,1,-127.46,-155.2,4.4,1,-127.08,-156.18,4.4,1,-126.54,-156.61,4.4,1,-127.31,-157.44,4.4,1,-128.75,-158.32,4.4,1,-128.99,-158.28,4.4,1,-129.54,-156.43,4.4,1,-131.13,-156.52,4.4,1,-141.15,-154.64,4.4,1,-142.27,-154.61,4.4,1,-145.46,-156.58,4.4,1,-149,-155.92,4.4,1,-150.53,-155.99,4.4,1,-151.23,-155.64,4.4,1,-57.73,-183.58,4.6,1,-57.92,-183.21,4.6,1,-64.01,-180.01,4.6,1,-64.44,-180.54,4.6,1,-65.35,-180.94,4.6,1,-66.98,-180.82,4.6,1,-70.53,-179.19,4.6,1,-72.31,-178.73,4.6,1,-80.24,-176.96,4.6,1,-82.36,-176.98,4.6,1,-86.54,-173.39,4.6,1,-91.44,-169.88,4.6,1,-95.04,-169.39,4.6,1,-98.03,-169.34,4.6,1,-99.11,-166.28,4.6,1,-99.34,-166.43,4.6,1,-99.64,-169.01,4.6,1,-102.77,-166.32,4.6,1,-106.88,-164.67,4.6,1,-108.21,-163.43,4.6,1,-115.87,-160.83,4.6,1,-118.17,-162.65,4.6,1,-119.59,-162.44,4.6,1,-129.85,-163.85,4.6,1,-131.5,-163.35,4.6,1,-137.47,-160.22,4.6,1,-144.56,-164.66,4.6,1,-147.55,-163.21,4.6,1,-148.18,-163.16,4.6,1,-149.56,-160.09,4.6,1,-150.62,-160.5,4.6,1,-150.51,-164.44,4.8,1,-149.86,-164.15,4.8,1,-149.16,-165.9,4.8,1,-147.34,-166.09,4.8,1,-144.44,-167.75,4.8,1,-143.38,-167.19,4.8,1,-142.44,-167.4,4.8,1,-139.74,-165.32,4.8,1,-138.02,-165.67,4.8,1,-132.12,-168.62,4.8,1,-131.45,-169.91,4.8,1,-131.08,-170.04,4.8,1,-129.56,-169.94,4.8,1,-129.6,-169.01,4.8,1,-120.15,-167.95,4.8,1,-117.48,-170.52,4.8,1,-115.02,-171.3,4.8,1,-113.95,-170.35,4.8,1,-113.59,-169.54,4.8,1,-115.5,-167.09,4.8,1,-116.51,-166.6,4.8,1,-116.78,-164.6,4.8,1,-116.51,-164.37,4.8,1,-114.88,-164.32,4.8,1,-113.88,-164.7,4.8,1,-109.71,-168.65,4.8,1,-105.74,-169.48,4.8,1,-102.12,-169.72,4.8,1,-100.68,-171.01,4.8,1,-98.75,-171.88,4.8,1,-95.66,-171.9,4.8,1,-90.63,-172.61,4.8,1,-88.42,-174.22,4.8,1,-83.08,-178.79,4.8,1,-80.39,-178.74,4.8,1,-75.56,-179.8,4.8,1,-69.88,-182.44,4.8,1,-67.29,-183.16,4.8,1,-65.6,-183.34,4.8,1,-64.25,-182.94,4.8,1,-63.53,-182.49,4.8,1,-62.78,-181.55,4.8,1,-58.5,-183.82,4.8,1,-58.37,-184.07,4.8,1,-59,-184.56,5,1,-61.54,-183.11,5,1,-62.88,-184.62,5,1,-65.25,-185.62,5,1,-69.39,-185.26,5,1,-72.67,-184.04,5,1,-79.18,-180.81,5,1,-80.46,-180.53,5,1,-83.98,-180.54,5,1,-89.2,-176.03,5,1,-91.89,-174.81,5,1,-95.51,-174.28,5,1,-96.62,-174.81,5,1,-98.8,-174.9,5,1,-101.07,-175.56,5,1,-101.54,-174.12,5,1,-104.05,-173.49,5,1,-104.43,-173.57,5,1,-104.16,-173.12,5,1,-104.65,-173.51,5,1,-104.94,-173.46,5,1,-105.92,-172.91,5,1,-107.66,-176.24,5,1,-108.4,-177.11,5,1,-111.74,-176.97,5,1,-114.57,-178.09,5,1,-115.69,-178.31,5,1,-122.08,-174.08,5,1,-122.41,-177.69,5,1,-122.79,-178.28,5,1,-125.48,-179.11,5,1,-131.81,-179.08,5,1,-135.88,-171.59,5,1,-139.64,-170.73,5,1,-141.36,-169.5,5,1,-143.06,-169.34,5,1,-144.24,-169.71,5,1,-147.09,-168.98,5,1,-150.11,-168.65,5,1,-150.39,-168.37,5,1,-140.14,-175.39,5.2,1,-137.78,-176.07,5.2,1,-137.24,-175.91,5.2,1,-133.02,-180.71,5.2,1,-132.29,-183.21,5.2,1,-131.13,-183.47,5.2,1,-127.33,-185.14,5.2,1,-126.34,-185.64,5.2,1,-125.97,-186.09,5.2,1,-121.21,-187.7,5.2,1,-117.44,-186.43,5.2,1,-114.68,-184.07,5.2,1,-110.75,-182.06,5.2,1,-110.57,-182.17,5.2,1,-110.66,-182.51,5.2,1,-97.31,-187.37,5.2,1,-93.56,-185.65,5.2,1,-90.3,-182.28,5.2,1,-89.05,-181.9,5.2,1,-84.1,-183.49,5.2,1,-81.89,-183.53,5.2,1,-78.66,-184.02,5.2,1,-74.47,-186.06,5.2,1,-70.56,-187.48,5.2,1,-65.58,-188.12,5.2,1,-63.11,-187.28,5.2,1,-62.19,-186.73,5.2,1,-60.34,-184.67,5.2,1,-59.64,-185.05,5.2,1,85.82,-187.48,3.6,1,82.58,-188.13,3.6,1,77.54,-192.05,3.6,1,71.53,-195.07,3.6,1,69.34,-196.51,3.6,1,60.69,-201.17,3.6,1,58.74,-202.71,3.6,1,51.79,-205.66,3.6,1,42.83,-208.06,3.6,1,39.67,-207.83,3.6,1,34.66,-206.88,3.6,1,31.96,-206.69,3.6,1,21.28,-206.58,3.6,1,18.48,-206.28,3.6,1,17.96,-207.02,3.6,1,17.66,-206.98,3.6,1,85.82,-188.97,3.8,1,82.99,-189.51,3.8,1,79.22,-192.44,3.8,1,73.63,-195.05,3.8,1,70.58,-197.09,3.8,1,61.48,-201.87,3.8,1,58.97,-203.84,3.8,1,52.84,-206.51,3.8,1,44.55,-208.81,3.8,1,41.75,-208.91,3.8,1,35,-207.89,3.8,1,24.54,-207.58,3.8,1,19.46,-206.98,3.8,1,19.11,-206.98,3.8,1,18.66,-207.63,3.8,1,17.63,-207.53,3.8,1,85.82,-190.31,4,1,83.42,-190.89,4,1,80.71,-192.93,4,1,75.02,-195.41,4,1,71.89,-197.63,4,1,62.26,-202.57,4,1,59.43,-204.85,4,1,53.16,-207.58,4,1,45.23,-209.77,4,1,44.27,-209.93,4,1,40.98,-209.72,4,1,36.05,-208.97,4,1,27.93,-208.58,4,1,19.8,-207.67,4,1,19.41,-208.24,4,1,17.61,-208.08,4,1,85.82,-191.54,4.2,1,84.77,-192.08,4.2,1,83.8,-192.27,4.2,1,82.66,-193.16,4.2,1,80.53,-194.19,4.2,1,77.81,-195.36,4.2,1,76.95,-195.49,4.2,1,73.15,-198.2,4.2,1,63.04,-203.27,4.2,1,60.53,-205.48,4.2,1,53.33,-208.69,4.2,1,45.4,-210.85,4.2,1,38.68,-210.4,4.2,1,36.74,-210.02,4.2,1,31.21,-209.63,4.2,1,20.46,-208.37,4.2,1,20.13,-208.86,4.2,1,17.58,-208.63,4.2,1,17.55,-209.19,4.4,1,20.82,-209.47,4.4,1,21.11,-209.07,4.4,1,22.52,-209.2,4.4,1,29.25,-209.98,4.4,1,33.09,-210.71,4.4,1,45.98,-211.92,4.4,1,53.13,-209.85,4.4,1,59.17,-206.92,4.4,1,61.72,-206.07,4.4,1,62.4,-205.1,4.4,1,63.75,-204.01,4.4,1,68.84,-201.32,4.4,1,69.27,-201.31,4.4,1,74.41,-198.77,4.4,1,77.31,-196.89,4.4,1,83.14,-194.12,4.4,1,84.72,-193.94,4.4,1,82.99,-197.82,4.4,1,17.52,-209.74,4.6,1,21.53,-210.08,4.6,1,21.78,-209.77,4.6,1,22.42,-209.82,4.6,1,28.2,-210.49,4.6,1,30.39,-211.16,4.6,1,32.98,-211.55,4.6,1,38.53,-212.16,4.6,1,44.71,-212.44,4.6,1,46.56,-213.23,4.6,1,49.27,-212.02,4.6,1,52.86,-211.05,4.6,1,58.25,-208.33,4.6,1,60.46,-207.49,4.6,1,63.53,-205.77,4.6,1,64.5,-204.73,4.6,1,68.19,-202.99,4.6,1,68.46,-202.61,4.6,1,69.76,-202.15,4.6,1,69.88,-201.9,4.6,1,70.4,-201.97,4.6,1,71.55,-201.35,4.6,1,73.5,-200.9,4.6,1,72.01,-204.78,4.6,1,62.76,-210.69,4.8,1,63.58,-207.24,4.8,1,64.36,-206.33,4.8,1,64.25,-206.15,4.8,1,65.33,-205.41,4.8,1,56.35,-210.49,4.8,1,47.09,-214.54,4.8,1,44.03,-213.18,4.8,1,37.12,-212.88,4.8,1,30.72,-212.05,4.8,1,26.69,-210.92,4.8,1,22.45,-210.47,4.8,1,22.28,-210.7,4.8,1,18.75,-210.23,4.8,1,17.49,-210.29,4.8,1,17.46,-210.84,5,1,18.86,-210.77,5,1,25.94,-211.47,5,1,30.1,-212.75,5,1,35.4,-213.55,5,1,36.65,-213.66,5,1,37.71,-213.47,5,1,38.5,-213.68,5,1,43.23,-213.89,5,1,47.6,-215.85,5,1,50.51,-214.68,5,1,52.98,-213.19,5,1,55,-212.67,5,1,54.11,-216.22,5,1,17.44,-211.39,5.2,1,19.09,-211.32,5.2,1,25.07,-212.01,5.2,1,29.82,-213.51,5.2,1,34.11,-214.24,5.2,1,35.92,-214.42,5.2,1,37.56,-214.13,5.2,1,38.8,-214.46,5.2,1,42.7,-214.71,5.2,1,47.73,-217.05,5.2,1,46.32,-218.22,5.2,1,46.14,-219.94,5.2,1,44.99,-222.06,5.2,1,-84.66,-146.32,2.8,.5,-83.94,-147.75,2.8,.5,-88.38,-148.13,2.8,.5,-88.37,-148.3,2.8,.5,-88.78,-148.15,2.8,.5,-86.38,-151.37,2.8,.5,-87.21,-151.28,2.8,.5,-86.28,-151.57,2.8,.5,-85.17,-152.84,2.8,.5,-86.1,-155.28,2.8,.5,-86.06,-155.74,2.8,.5,-83.47,-157.6,2.8,.5,-83.76,-158.89,2.8,.5,-83.54,-159.18,2.8,.5,-81.31,-160.68,2.8,.5,-73.13,-165.39,2.8,.5,-68.45,-169.84,2.8,.5,-66,-170.68,2.8,.5,-60.62,-171.41,2.8,.5,-55.23,-175.67,2.8,.5,-50.18,-177.63,2.8,.5,-48.83,-178.65,2.8,.5,-48.57,-178.95,2.8,.5,-48.77,-180.08,2.8,.5,-46.69,-182.53,2.8,.5,-44.39,-183.24,2.8,.5,-33.78,-187.9,2.8,.5,-30.12,-184.93,2.8,.5,-24.73,-187.07,2.8,.5,-69.75,-155.07,2.6,.5,-70.84,-157.04,2.6,.5,-71.34,-157.55,2.6,.5,-74.33,-157.53,2.6,.5,-81.87,-156.31,2.6,.5,-82.22,-158.36,2.6,.5,-71.98,-164.37,2.6,.5,-66.47,-169.6,2.6,.5,-60,-170.56,2.6,.5,-58.18,-172,2.6,.5,-47.93,-175.8,2.6,.5,-46.2,-177.16,2.6,.5,-45.62,-178.28,2.6,.5,-44.95,-178.76,2.6,.5,-42.61,-177.16,2.6,.5,-42.1,-173.14,2.6,.5,-43.84,-172.45,2.6,.5,-47.14,-174.65,2.6,.5,-47.23,-174.1,2.6,.5,-55.33,-167.73,2.6,.5,-54.1,-168.23,2.6,.5,-53.61,-167.97,2.6,.5,-48.72,-168.31,2.6,.5,-48.76,-167.69,2.6,.5,-49.84,-165.9,2.6,.5,17.45,-174.54,3.2,.5,11.5,-175.34,3.2,.5,12.34,-172.4,3.2,.5,12.36,-171.15,3.2,.5,10.94,-169.94,3.2,.5,13,-169.93,3.2,.5,13.57,-166.24,3.2,.5,15.23,-162.64,3.2,.5,18.52,-162.03,3.2,.5,27.67,-164.59,3.2,.5,30.86,-166.22,3.2,.5,31.95,-166.35,3.2,.5,31.65,-168.5,3.2,.5,31.99,-169.79,3.2,.5,31.59,-174.47,3.2,.5,31.95,-175.45,3.2,.5,29.12,-176.6,3.2,.5,29.04,-175.34,3.2,.5,28.21,-175.33,3.2,.5],ko=[0,113,172,199,219,244,266,290,314,337,358,377,402,443,487,526,563,591,622,655,686,730,770,799,815,831,847,865,884,908,923,937,950,979,1004],Wx=1.5,ud=10,Vx=3,dd=14,Bo=18,Zn=8,fd=12,Yx=.2,pd=i=>{const t=Math.max(0,Math.min(1,i));return t*t*(3-2*t)};function Xx(i){const t=Hx,e=Math.floor(t.length/4);if(!e)return null;let n=1/0,s=-1/0,r=1/0,o=-1/0;for(let N=0;N<e;N++){const P=t[N*4],j=t[N*4+1];P<n&&(n=P),P>s&&(s=P),j<r&&(r=j),j>o&&(o=j)}const a=Math.max(0,Math.floor((n-Bo-i.xMin)/i.dx)),l=Math.min(i.nx-1,Math.ceil((s+Bo-i.xMin)/i.dx)),c=Math.max(0,Math.floor((r-Bo-i.zMin)/i.dz)),h=Math.min(i.nz-1,Math.ceil((o+Bo-i.zMin)/i.dz));if(l<=a||h<=c)return null;const u=new Float32Array(e),d=new Map,f=(N,P)=>(N+4096)*8192+P+4096,p=(N,P,j)=>{const z=N.get(P);z?z.push(j):N.set(P,[j])};for(let N=0;N<e;N++){const P=t[N*4],j=t[N*4+1];u[N]=t[N*4+2]*mn-i.baseYAt(P,j),p(d,f(Math.floor(P/Zn),Math.floor(j/Zn)),N)}const M=new Map,m=[];for(let N=0;N<ko.length;N++){const P=N+1<ko.length?ko[N+1]:e;for(let j=ko[N];j+1<P;j++){const z=m.length;m.push(j);const Q=t[j*4],et=t[j*4+1],X=t[j*4+4],q=t[j*4+5];for(let k=Math.floor(Math.min(Q,X)/Zn);k<=Math.floor(Math.max(Q,X)/Zn);k++)for(let J=Math.floor(Math.min(et,q)/Zn);J<=Math.floor(Math.max(et,q)/Zn);J++)p(M,f(k,J),z)}}const g=Math.max(1,Math.round(Math.max(i.dx,i.dz)/Wx)),w=i.xMin+a*i.dx,x=i.zMin+c*i.dz,v=i.xMin+l*i.dx,L=i.zMin+h*i.dz,_=(l-a)*g+1,y=(h-c)*g+1,S=i.dx/g,E=i.dz/g,T=new Float32Array(_*y),C=Math.ceil(ud/Zn),R=Math.ceil(fd/Zn),O=[],A=new Int32Array(m.length);let U=0;for(let N=0;N<y;N++)for(let P=0;P<_;P++){const j=w+P*S,z=x+N*E,Q=i.baseYAt(j,z);let et=Q;if(P>0&&P<_-1&&N>0&&N<y-1){let X=0,q=0,k=1/0;const J=Math.floor(j/Zn),it=Math.floor(z/Zn);for(let $=-C;$<=C;$++)for(let dt=-C;dt<=C;dt++){const ft=d.get(f(J+$,it+dt));if(ft)for(const ot of ft){const gt=Math.hypot(t[ot*4]-j,t[ot*4+1]-z);if(gt<k&&(k=gt),gt>ud)continue;const At=t[ot*4+3]/(gt*gt+1);X+=At*u[ot],q+=At}}const V=q>0?Q+pd((dd-k)/(dd-Vx))*X/q:Q;et=V,O.length=0,U++;for(let $=-R;$<=R;$++)for(let dt=-R;dt<=R;dt++)for(const ft of M.get(f(J+$,it+dt))??[]){if(A[ft]===U)continue;A[ft]=U;const ot=m[ft],gt=t[ot*4],At=t[ot*4+1],Rt=t[ot*4+4]-gt,Zt=t[ot*4+5]-At,Kt=Rt*Rt+Zt*Zt,te=Kt?Math.max(0,Math.min(1,((j-gt)*Rt+(z-At)*Zt)/Kt)):0,Yt=gt+Rt*te,we=At+Zt*te,ce=Math.hypot(Yt-j,we-z);ce<=fd&&O.push({d:ce,h:t[ot*4+2],px:Yt,pz:we})}if(O.length){let $=O[0];for(const ft of O)ft.d<$.d&&($=ft);let dt;for(const ft of O){if(Math.abs(Math.abs(ft.h-$.h)-Yx)>.05)continue;($.px-j)*(ft.px-j)+($.pz-z)*(ft.pz-z)<-.3*$.d*ft.d&&(!dt||ft.d<dt.d)&&(dt=ft)}if(dt)et=($.h+(dt.h-$.h)*$.d/($.d+dt.d))*mn;else{const ft=$.h*mn+Q-i.baseYAt($.px,$.pz);et=ft+(V-ft)*pd(($.d-2)/8)}}}T[N*_+P]=et}return{i0:a,i1:l,j0:c,j1:h,xMin:w,zMin:x,xMax:v,zMax:L,nx:_,nz:y,dx:S,dz:E,y:T}}const Ps=128;function Kx(i,t,e,n,s){const{nx:r,nz:o}=i,a=Math.min(Ps+1,r-t),l=Math.min(Ps+1,o-e),c=new Float32Array(a*l*3),h=new Float32Array(a*l*3),u=new Float32Array(a*l*2);for(let p=e;p<e+l;p++)for(let M=t;M<t+a;M++){const m=(p-e)*a+M-t,g=i.xMin+M*i.dx,w=i.zMin+p*i.dz;c[m*3]=g,c[m*3+1]=i.y[p*r+M],c[m*3+2]=w,u[m*2]=(g+n.sizeX/2)/n.sizeX,u[m*2+1]=1-(w+n.sizeZ/2)/n.sizeZ;const x=i!==n&&(M===0||p===0||M===r-1||p===o-1),v=x?(n.baseYAt(g+n.dx,w)-n.baseYAt(g-n.dx,w))/(2*n.dx):(i.y[p*r+Math.min(M+1,r-1)]-i.y[p*r+Math.max(M-1,0)])/(2*i.dx),L=x?(n.baseYAt(g,w+n.dz)-n.baseYAt(g,w-n.dz))/(2*n.dz):(i.y[Math.min(p+1,o-1)*r+M]-i.y[Math.max(p-1,0)*r+M])/(2*i.dz),_=Math.hypot(v,1,L);h[m*3]=-v/_,h[m*3+1]=1/_,h[m*3+2]=-L/_}const d=new Uint16Array((a-1)*(l-1)*6);let f=0;for(let p=0;p<l-1;p++)for(let M=0;M<a-1;M++){if(s.some(v=>t+M>=v.i0&&t+M<v.i1&&e+p>=v.j0&&e+p<v.j1))continue;const m=p*a+M,g=m+1,w=m+a,x=w+1;d[f++]=m,d[f++]=w,d[f++]=g,d[f++]=g,d[f++]=w,d[f++]=x}return{pos:c,nor:h,uv:u,idx:f===d.length?d:d.slice(0,f)}}function Qx(i){const t=[];for(const e of[i,...i.patches])for(let n=0;n<e.nz-1;n+=Ps)for(let s=0;s<e.nx-1;s+=Ps){const r=e===i?i.patches.filter(o=>s<o.i1&&s+Ps>o.i0&&n<o.j1&&n+Ps>o.j0):[];t.push(Kx(e,s,n,i,r))}return t}const sc=10,Zx=5,Us=4,md=3;function Go(i){const t=atob(i),e=new Uint8Array(t.length);for(let n=0;n<t.length;n++)e[n]=t.charCodeAt(n);return new Int16Array(e.buffer,0,e.length>>1)}async function qx(i){const t=new Uint8Array(i),e=new DataView(i);let n=8,s=0,r=0,o=0,a=0,l=0;const c=[];for(;n<t.length;){const M=e.getUint32(n),m=String.fromCharCode(t[n+4],t[n+5],t[n+6],t[n+7]);if(m==="IHDR")s=e.getUint32(n+8),r=e.getUint32(n+12),o=t[n+16],a=t[n+17],l=t[n+20];else if(m==="IDAT")c.push(t.subarray(n+8,n+8+M));else if(m==="IEND")break;n+=12+M}if(o!==8||a!==2&&a!==6||l)throw new Error("Unsupported terrain image format");const h=a===2?3:4,u=new Blob(c).stream().pipeThrough(new DecompressionStream("deflate")),d=new Uint8Array(await new Response(u).arrayBuffer()),f=s*h,p=new Uint8Array(f*r);for(let M=0;M<r;M++){const m=d[M*(f+1)],g=M*(f+1)+1,w=M*f;for(let x=0;x<f;x++){const v=x>=h?p[w+x-h]:0,L=M>0?p[w-f+x]:0,_=x>=h&&M>0?p[w-f+x-h]:0;let y=d[g+x];if(m===1)y+=v;else if(m===2)y+=L;else if(m===3)y+=v+L>>1;else if(m===4){const S=Math.abs(L-_),E=Math.abs(v-_),T=Math.abs(v+L-2*_);y+=S<=E&&S<=T?v:E<=T?L:_}p[w+x]=y&255}}return{width:s,height:r,channels:h,data:p}}async function Jx(i,t,e){const[n,s]=await Promise.all([fetch(i.town,{signal:e}).then(h=>{if(!h.ok)throw new Error("Could not load the town data");return h.json()}).then(h=>(t("Streets and buildings"),h)),fetch(i.height,{signal:e}).then(h=>{if(!h.ok)throw new Error("Could not load the terrain");return h.arrayBuffer()}).then(qx).then(h=>(t("Terrain"),h))]);if(e.aborted)throw e.reason;const{meta:r}=n,o=s.width*s.height,a=new Float32Array(o),l=new Float32Array(o),c=s.channels;for(let h=0;h<o;h++)a[h]=(s.data[h*c]<<8|s.data[h*c+1])/r.heightScale-r.heightOffset,l[h]=s.data[h*c+2]/255;return{town:{...n,houses:Go(n.houses),cabins:Go(n.cabins),cars:Go(n.cars),trees:Go(n.trees)},heights:a,exposure:l,...Md({heights:a,exposure:l,meta:r,roads:n.roads,terrainStep:i.terrainStep})}}function Md({heights:i,exposure:t,meta:e,roads:n,terrainStep:s}){const r=new ad(i,t,e.grid[0],e.grid[1],e.size[0],e.size[1],s),o=jx(r,n),a=Xx(r),l=a&&o.some(h=>a.i0<h.i1&&h.i0<a.i1&&a.j0<h.j1&&h.j0<a.j1),c=[...a&&!l?[a]:[],...o];return r.patches.push(...c),{surface:r.y,terrainPatches:c,terrainTiles:Qx(r)}}const _r=new Map;async function $x(i,t,e,n){var u;const s=JSON.stringify([i.town,i.height]),r=(u=_r.get(s))==null?void 0:u.values().next().value;let o;if(r){n("Streets and buildings"),n("Terrain");const{town:d,heights:f,exposure:p}=r,M={meta:d.meta,roads:d.roads,heights:f,exposure:p,terrainStep:i.terrainStep},m=await t.run({kind:"terrain",source:M},async()=>Md(M),e);o={town:d,heights:f,exposure:p,...m}}else o=await t.run({kind:"world",source:i},()=>Jx(i,n,e),e,n);if(e.aborted)throw e.reason;const a=_r.get(s)??new Map,{town:l,heights:c,exposure:h}=o;return a.set(e,{town:l,heights:c,exposure:h}),_r.set(s,a),e.addEventListener("abort",()=>{a.delete(e),!a.size&&_r.get(s)===a&&_r.delete(s)},{once:!0}),o}async function t2(i,t,e,n,s,r){const o=new Set,a=u=>{s.aborted||o.has(u)||(o.add(u),e(o.size/4,u))};e(0,"Fetching map data");const l={town:new URL(i.town,document.baseURI).href,height:new URL(i.height,document.baseURI).href,terrainStep:t},c=$x(l,n,s,a),h=(r?Promise.resolve(r):new Xp().loadAsync(i.ground)).then(u=>(a("Ground texture"),u));try{const[u,d]=await Promise.all([c,h]);if(s.aborted)throw s.reason;return r||(d.colorSpace=ke,d.anisotropy=8,d.generateMipmaps=!0,d.minFilter=bn),a("Building the model"),{...u,ground:d}}catch(u){throw r||h.then(d=>d.dispose(),()=>{}),u}}const Tr=-1617.09,Er=414.46,Ii=2.6721,De=-4.38,cn=1.66,rn=-11.13,on=-10.87,kn=-1.98,Mn=10.93,jo=2.72,rc=4.16,Pi=.24,e2=4.615,Cr=[De,Mn,cn,Mn,cn,on,rn,on,rn,kn,De,kn],gd=Math.cos(Ii),xd=Math.sin(Ii),qi=(i,t)=>Tr+i*gd+t*xd,Ji=(i,t)=>Er-i*xd+t*gd;function wd(i,t,e,n){const s=(i+e)/2,r=(t+n)/2;return[qi(s,r),Ji(s,r),e-i,n-t,Ii]}const Ho=[...wd(De,on,cn,Mn),...wd(rn,on,De,kn)],Os=F(13222830),n2=F(10262404),Ui=F(14144967),Oi=F(6712936),vd=F(3884352),yd=F(3887959),i2=F(8217937);function Wo(i,t,e,n,s,r){for(let o=e+.32;o<n-.18;o+=.64){const a=o+.036,l=jo+.024,c=rc+.024,h=Wt(Oi,.74);if(t){const[u,d]=s>r?[o,a]:[a,o];i.quad(s,l,d,s,l,u,r,c,u,r,c,d,h)}else{const[u,d]=s>r?[o,a]:[a,o];i.quad(u,l,s,d,l,s,d,c,r,u,c,r,h)}}}function s2(i){const t=De-Pi,e=cn+Pi,n=rn-Pi,s=Mn+Pi,r=on-Pi,o=kn+Pi,a=(t+e)/2,l=(r+o)/2,c=jo,h=rc;i.quad(e,c,s,e,c,r,a,h,r,a,h,s,Oi),i.quad(t,c,o,t,c,s,a,h,s,a,h,l,Wt(Oi,1.07)),i.tri(t,c,r,a,h,l,a,h,r,Wt(Oi,1.07)),i.quad(n,c,o,t,c,o,a,h,l,n,h,l,Wt(Oi,1.02)),i.quad(t,c,r,n,c,r,n,h,l,a,h,l,Wt(Oi,.92)),Wo(i,!0,r,s,e,a),Wo(i,!0,o,s,t,a),Wo(i,!1,n,t,o,l),Wo(i,!1,n,t,r,l);for(const[m,g,w,x,v,L]of[[t,c,s,a,h,s],[a,h,s,e,c,s],[e,c,r,a,h,r],[a,h,r,t,c,r],[n,c,r,n,h,l],[n,h,l,n,c,o]])i.quad(m,g-.16,w,x,v-.16,L,x,v,L,m,g,w,Ui);i.box(e-.09,c-.12,r,e+.035,c-.025,s,Ui),i.box(t-.035,c-.12,o,t+.09,c-.025,s,Ui),i.box(n,c-.12,o-.09,t,c-.025,o+.035,Ui),i.box(n,c-.12,r-.035,t,c-.025,r+.09,Ui),i.box(a-.075,h-.037,r,a+.075,h+.028,s,Wt(Oi,.78)),i.box(n,h-.037,l-.075,a,h+.028,l+.075,Wt(Oi,.78));const u=h-c,d=h-u*Pi/((e-t)/2),f=h-u*Pi/((o-r)/2),p=[De,c,cn,c,cn,c+h-d,a,h,De,c+h-d],M=(m,g)=>{const w=g?p:[De,c+h-d,a,h,cn,c+h-d,cn,c,De,c];for(let x=2;x<w.length/2;x++)i.tri(w[0],w[1],m,w[(x-1)*2],w[(x-1)*2+1],m,w[x*2],w[x*2+1],m,Os)};M(Mn,!0),M(on,!1),i.quad(rn,c,on,rn,c,kn,rn,c+h-f,kn,rn,c+h-f,on,Os),i.tri(rn,c+h-f,on,rn,c+h-f,kn,rn,h,l,Os);for(let m=De+.1;m<cn-.09;m+=.19){const g=h-Math.abs(m-a)*u/((e-t)/2)-.04;i.quad(m,c,Mn+.02,m+.034,c,Mn+.02,m+.034,g,Mn+.02,m,g,Mn+.02,Wt(Os,.75))}}function oc(i,t,e,n,s,r,o=!1){for(let u=.24;u<r;u+=.17)i.quad(t,u,s+.014,e,u,s+.014,e,u+.019,s+.014,t,u+.019,s+.014,Wt(Os,.67));const a=t+n/2,l=Math.min(n*.29,1.17),c=a-l,h=a+l;i.box(c,.87,s,h,2.17,s+.085,vd);for(let u=0;u<3;u++){const d=(h-c-.14)/3,f=c+.07+u*d,p=f+d-.034,M=s+.087;i.quad(f,.94,M,p,.94,M,p,2.1,M,f,2.1,M,Wt(yd,.78+u*.11),.3),i.tri(f,2.03,M+.002,p,1.59,M+.002,p,2.04,M+.002,Wt(yd,1.14))}if(i.box(c-.045,.84,s,h+.045,.92,s+.15,Ui),i.box(c-.045,2.17,s,h+.045,2.245,s+.12,Ui),o){const u=e-1.42;i.box(u,.04,s,u+1.04,2.22,s+.09,vd),i.box(u+.065,.1,s+.087,u+.975,2.14,s+.115,i2),i.box(u+.77,.98,s+.11,u+.88,1.035,s+.16,Ui)}}function r2(i,t){const e=(f,p)=>t.yAt(qi(f,p),Ji(f,p)),n=[];for(let f=0;f<Cr.length;f+=2)n.push(e(Cr[f],Cr[f+1]));const s=Math.max(...n)+.12,r=(cn-De)*(Mn-on),o=(De-rn)*(kn-on),a=e((De+cn)/2,(on+Mn)/2),l=e((rn+De)/2,(on+kn)/2),c=(r*a+o*l)/(r+o),h=Math.max(-.18,Math.min(.45,e2-(jo+rc)/2-(s-c))),u=jo+h;i.frame(Tr,s,Er,Ii),i.walls(Cr,Math.min(...n)-s-.2,.13,n2),i.walls(Cr,.13,u,Os),i.frame(Tr,s+h,Er,Ii),s2(i),i.frame(Tr,s,Er,Ii),oc(i,De,cn,cn-De,Mn,u),oc(i,rn,De,4.2,kn,u,!0);for(const f of[1.3,5.1,8.4])i.frame(qi(De,f),s,Ji(De,f),Ii-Math.PI/2),oc(i,-1.32,1.32,2.64,0,u);const d=Ue(13);for(const[f,p]of[[-2.94,13.1],[.39,15.7],[-.65,21.4]])for(let M=0;M<5;M++){const m=f+(d()-.5)*.96,g=p+(d()-.5)*1.68,w=.15+d()*.23;i.frame(Tr,e(m,g),Er,Ii),i.blob(m,w*.64,g,w*1.18,w,w*.84,7,4,F(5134386),F(M%3===0?9671258:7241808));for(let x=0;x<4;x++){const v=(d()-.5)*w,L=(d()-.5)*w;i.tri(m+v-.028,.02,g+L,m+v+.028,.02,g+L,m+v*3.2,w*2.4,g+L*2.7,F(8686162))}}return i.frame(),[[De,on,cn,Mn],[rn,on,De,kn]].map(([f,p,M,m])=>[qi(f,p),Ji(f,p),qi(M,p),Ji(M,p),qi(M,m),Ji(M,m),qi(f,m),Ji(f,m)])}const $i=[-1744.02,317.57,-1733.46,317.97,-1503.52,434.33,-1494.98,439.14,-1405.07,484.77],ac=[{address:"24",centre:[-1701.99,305.1],roof:[-1694.2,305.76,-1703.13,297.4,-1709.77,304.44,-1700.85,312.79],height:5.56,kind:"house"},{address:"22",centre:[-1686.63,316.01],roof:[-1682.95,322.15,-1679.69,314.17,-1690.31,309.86,-1693.57,317.84],height:4.38,kind:"house"},{address:"22",centre:[-1663.52,295.86],roof:[-1662.91,301.89,-1659.09,291.69,-1664.12,289.82,-1667.95,300.03],height:5.18,kind:"secondary"},{address:"20",centre:[-1668.03,323.5],roof:[-1672.26,328.93,-1664.85,329.6,-1663.8,318.06,-1671.21,317.39],height:4,kind:"house"},{address:"18",centre:[-1645.6,335.06],roof:[-1641.76,340.86,-1638.92,333.05,-1649.45,329.25,-1652.29,337.07],height:4.81,kind:"house"},{address:"16",centre:[-1616,330.48],roof:[-1607.06,329.27,-1620.01,322.43,-1624.94,331.69,-1611.99,338.53],height:5.25,kind:"house"},{address:"14",centre:[-1610.04,351.3],roof:[-1606.74,360.93,-1603.37,352.49,-1608.82,350.34,-1605.21,341.3,-1610.26,339.3,-1617.23,356.78],height:4.26,kind:"house"},{address:"12",centre:[-1594.09,360.99],roof:[-1588.05,358.59,-1595.81,354.74,-1600.13,363.38,-1592.37,367.23],height:4.54,kind:"house"},{address:"10",centre:[-1572.46,363.34],roof:[-1570.76,376.84,-1561.58,355.11,-1574.17,349.83,-1583.35,371.57],height:4.45,kind:"house"},{address:"8",centre:[-1556.72,363.65],roof:[-1551.65,367.39,-1553.74,366.39,-1549.17,356.96,-1557.12,353.13,-1564.8,368.98,-1554.76,373.8],height:4.1,kind:"house"},{address:"8",centre:[-1563.95,372.88],roof:[-1559.23,371.36,-1565.87,368.32,-1568.67,374.4,-1562.03,377.44],height:4.12,kind:"secondary"},{address:"6",centre:[-1542.14,379.99],roof:[-1551.03,382.31,-1537.6,387.31,-1533.69,376.91,-1543.52,373.25,-1544.41,375.62,-1548.01,374.28],height:3.72,kind:"house"},{address:"4",centre:[-1529.85,390.46],roof:[-1531.13,388.55,-1536.03,388.7,-1535.85,394.36,-1524.65,394.02,-1524.91,385.65,-1531.21,385.85],height:6.74,kind:"house"},{address:"2",centre:[-1509.94,392.08],roof:[-1508.19,389.1,-1507.02,386.34,-1512.57,384,-1517.08,394.67,-1505.98,399.33,-1502.64,391.43],height:4.92,kind:"house",levels:2},{address:"2B",centre:[-1425.23,448.85],roof:[-1421.59,460.6,-1412.87,448.89,-1428.87,437.1,-1437.58,448.82],height:4.57,kind:"house"},{address:"29",centre:[-1729.27,353.36],roof:[-1736.21,359.75,-1727.91,362.68,-1722.32,346.97,-1730.63,344.05],height:4.65,kind:"house"},{address:"27",centre:[-1712.78,354.08],roof:[-1705.12,350.56,-1718.27,346.57,-1720.66,354.36,-1716.17,355.72,-1717.37,359.63,-1708.71,362.27],height:4.32,kind:"house"},{address:"25",centre:[-1703.96,376.46],roof:[-1701.67,386.2,-1696.78,369.48,-1706.25,366.73,-1711.14,383.45],height:4.21,kind:"house"},{address:"21",centre:[-1665.11,377.39],roof:[-1672.48,381.63,-1662.53,385.48,-1657.73,373.15,-1667.68,369.3],height:3.36,kind:"house"},{address:"17",centre:[-1639.76,395.04],roof:[-1633.19,393.09,-1642.49,388.78,-1646.33,397,-1637.04,401.31],height:4.86,kind:"house"},{address:"15",centre:[-1626.67,406.68],roof:[-1624.06,415.42,-1618.76,400.01,-1622.61,398.7,-1623.4,400.99,-1630,398.74,-1634.51,411.85],height:4.88,kind:"house",rearGlazing:!0},{address:"15",centre:[-1629.65,418.37],roof:[-1626.59,415.38,-1631.01,414.32,-1632.71,421.36,-1628.29,422.41],height:4.69,kind:"secondary"},{address:"7-9",centre:[-1574.55,442.33],roof:[-1566.73,436.97,-1577.92,433.49,-1582.37,447.69,-1571.18,451.17],height:5.03,kind:"house",rearGlazing:!0},{address:"5",centre:[-1559.58,439.93],roof:[-1565.44,444.23,-1557.3,446.82,-1553.71,435.63,-1561.86,433.04],height:5.7,kind:"house",levels:2,rearEntry:!0},{address:"1B",centre:[-1439.22,491.94],roof:[-1448.73,495.12,-1433.72,500.3,-1429.71,488.76,-1444.72,483.58],height:4.63,kind:"house"},{address:"1A",centre:[-1447.24,505.79],roof:[-1441.04,510.74,-1439.57,503.75,-1453.43,500.84,-1454.91,507.83],height:4.5,kind:"house"}],o2=[[-1671.48,279.2,-1694.63,323.85,-1732.03,304.61,-1732.02,304.47,-1677.56,276.05],[-1676.05,333.48,-1694.63,323.85,-1671.48,279.2,-1652.91,288.83],[-1634.33,298.46,-1657.48,343.11,-1676.05,333.48,-1652.91,288.83],[-1638.9,352.74,-1657.48,343.11,-1634.33,298.46,-1615.75,308.1],[-1620.32,362.39,-1638.9,352.74,-1615.75,308.1,-1597.17,317.73,-1608.51,339.6],[-1608.94,368.28,-1620.32,362.39,-1608.51,339.6,-1597.17,317.73,-1581.39,325.91,-1604.53,370.57],[-1598.06,347.27,-1598.91,344.58,-1608.51,339.6,-1597.17,317.73,-1581.39,325.91,-1604.53,370.57,-1608.94,368.28],[-1565.96,333.91,-1589.12,378.55,-1604.53,370.57,-1581.39,325.91],[-1573.84,386.48,-1589.12,378.55,-1565.96,333.91,-1550.68,341.84],[-1535.11,349.91,-1558.27,394.55,-1573.21,386.8,-1573.84,386.48,-1550.68,341.84,-1550.2,342.09],[-1519.68,357.91,-1542.85,402.55,-1558.27,394.55,-1535.11,349.91],[-1527.42,410.56,-1542.85,402.55,-1519.68,357.91,-1504.26,365.92],[-1478.83,379.11,-1510.34,419.41,-1527.42,410.56,-1504.26,365.92],[-1401.78,446.35,-1415.18,468.77,-1442.29,454.72,-1422.86,429.87],[-1714.99,335.99,-1725.28,382.16,-1741.12,373.95,-1735.19,328.74,-1732.09,327.12],[-1713.88,388.08,-1725.28,382.16,-1714.99,335.99,-1697.74,344.94],[-1675.21,356.62,-1696.27,397.21,-1713.88,388.08,-1697.74,344.94],[-1661.66,363.65,-1648.12,370.68,-1669.17,411.27,-1682.72,404.25],[-1648.12,370.68,-1634.59,377.7,-1655.65,418.29,-1669.17,411.27],[-1621.06,384.71,-1642.12,425.3,-1655.65,418.29,-1634.59,377.7],[-1628.59,432.32,-1642.12,425.3,-1621.06,384.71,-1607.54,391.73],[-1594.01,398.75,-1615.07,439.34,-1628.59,432.32,-1607.54,391.73],[-1588.01,453.37,-1601.54,446.36,-1580.48,405.76,-1566.96,412.78,-1553.43,419.79,-1574.48,460.39],[-1574.48,460.39,-1553.43,419.79,-1539.9,426.81,-1546.92,440.34,-1553.93,453.87,-1560.95,467.4],[-1424.09,490.19,-1427.85,502.63,-1464.32,491.61,-1457.62,469.43,-1425.92,485.87],[-1427.85,502.63,-1432.34,517.51,-1468.82,506.5,-1464.32,491.61]],zs=[["23",[-1683.5,379.63,11,25,2.6798],1,2,15789800,15000798,"","t"],["2 Ebor (outbuilding)",[-1540.1,440.05,7.53,5.25,2.5613],1,0,14078146,11313563,"","s"],["2 Ebor",[-1526.07,445.23,16.31,7.93,2.7377],1,0,13617336,9211790,"","o"]],a2=[...ac.filter(i=>i.kind==="house").map(i=>i.centre),[Ho[0],Ho[1]],[zs[0][1][0],zs[0][1][1]],[zs[2][1][0],zs[2][1][1]]],Sd=[-1592.2,410.8],l2=-1744,c2=-1495;function Ld(i,t,[e,n,s,r]){const o=s-e,a=r-n,l=Math.max(0,Math.min(1,((i-e)*o+(t-n)*a)/(o*o+a*a||1)));return[e+o*l,n+a*l]}function lc(i,t,e){const[n,s]=Ld(i,t,e);return Math.hypot(i-n,t-s)}function h2(i,t){let e=[$i[0],$i[1]];for(let n=0;n+3<$i.length;n+=2){const s=Ld(i,t,[$i[n],$i[n+1],$i[n+2],$i[n+3]]);Math.hypot(i-s[0],t-s[1])<Math.hypot(i-e[0],t-e[1])&&(e=s)}return e}function _d(i){const t=i.filter((n,s)=>s%2===0),e=i.filter((n,s)=>s%2===1);return{poly:i,minX:Math.min(...t),maxX:Math.max(...t),minZ:Math.min(...e),maxZ:Math.max(...e)}}function Td({poly:i,minX:t,maxX:e,minZ:n,maxZ:s},r,o,a){if(r<t-a||r>e+a||o<n-a||o>s+a)return!1;let l=!1;for(let c=0,h=i.length-2;c<i.length;h=c,c+=2){const u=i[c],d=i[c+1],f=i[h],p=i[h+1];if(a>0&&lc(r,o,[u,d,f,p])<a)return!0;d>o!=p>o&&r<u+(f-u)*(o-d)/(p-d)&&(l=!l)}return l}const u2=o2.map(_d),d2=ac.map(i=>_d(i.roof));function Ed(i,t,e=0){return d2.some(n=>Td(n,i,t,e))}const Cd=new WeakMap;function bd(i){const t=Cd.get(i);if(t)return t;const e=[],n=[];for(const[r,,,,o,a]of i.roads)if(!(r>4))for(let l=0;l+3<a.length;l+=2){const c=[a[l]/10,a[l+1]/10,a[l+2]/10,a[l+3]/10];if(Math.max(c[0],c[2])<-1864||Math.min(c[0],c[2])>-1375||Math.max(c[1],c[3])<197.6||Math.min(c[1],c[3])>559.1)continue;const h=(c[0]+c[2])/2;(i.names[o]==="Norman Road"&&h>=l2-1&&h<=c2+1?e:n).push(c)}const s=(r,o)=>{if(r<-1790||r>-1355||o<270||o>535)return!1;if(u2.some(l=>Td(l,r,o,0)))return!0;if(Math.hypot(r-Sd[0],o-Sd[1])<24)return!1;const a=Math.min(...e.map(l=>lc(r,o,l)));return a<=45&&n.every(l=>a<lc(r,o,l))};return Cd.set(i,s),s}const f2=[Ho,...zs.map(i=>i[1])];function p2(i,t,e=1.5){if(Ed(i,t,e))return!0;for(const n of f2)for(let s=0;s<n.length;s+=5){const[r,o,a,l,c]=n.slice(s,s+5),h=i-r,u=t-o;if(h*h+u*u>400)continue;const d=Math.cos(c),f=Math.sin(c),p=h*d-u*f,M=h*f+u*d;if(Math.abs(p)<a/2+e&&Math.abs(M)<l/2+e)return!0}return!1}const Ad=[{wall:13223346,roof:5660254,trim:15724260,boards:"horizontal"},{wall:10319973,roof:11908007,trim:15130317,boards:"horizontal"},{wall:12830396,roof:5330260,trim:15789797,boards:"vertical"},{wall:10849655,roof:7761508,trim:15656920,boards:"horizontal"},{wall:14866372,roof:5593957,trim:5988437,boards:"vertical"},{wall:11450284,roof:12040624,trim:15855074,boards:"horizontal"}],Dd=F(4278855),Nd=F(3427669),m2=F(7561807),M2=F(9538691),g2=F(11183254);function mi([i,t],[e,n,s]){return i*e+t*n+s}function cc(i,t){const e=[];for(let n=0;n<i.length;n++){const s=i[n],r=i[(n+1)%i.length],o=mi(s,t),a=mi(r,t);if(o<=0&&e.push(s),o<0&&a>0||o>0&&a<0){const l=o/(o-a);e.push([s[0]+(r[0]-s[0])*l,s[1]+(r[1]-s[1])*l])}}return e}function Rd(i,t,e,n,s=0){for(let r=1;r+1<t.length;r++){const o=t[0],a=t[r],l=t[r+1],c=(a[0]-o[0])*(l[1]-o[1])-(a[1]-o[1])*(l[0]-o[0]);if(Math.abs(c)<5e-5)continue;const[h,u]=c>0?[l,a]:[a,l];i.tri(o[0],mi(o,e)+s,o[1],h[0],mi(h,e)+s,h[1],u[0],mi(u,e)+s,u[1],n)}}function x2(i,t){const e=i.map(([r,o])=>new Ct(r,o)),n=Yn.triangulateShape(e,[]),s=[];for(const[r,o]of t.entries())for(const a of n){let l=a.map(c=>i[c]);for(const c of t)c!==o&&(l=cc(l,[o[0]-c[0],o[1]-c[1],o[2]-c[2]]));l.length>=3&&s.push({points:l,plane:o,slope:r})}return s}function w2(i,t,e){let n=0,s=0;for(const{points:[r,...o],plane:a}of i)for(let l=1;l<o.length;l++){const c=o[l-1],h=o[l],u=Math.abs((c[0]-r[0])*(h[1]-r[1])-(c[1]-r[1])*(h[0]-r[0])),d=(r[0]+c[0]+h[0])/3,f=(r[1]+c[1]+h[1])/3;n+=u,s+=u*(e+mi([d,f],a)-t(d,f))}return n>0?s/n:0}function v2(i,t,e,n,s){for(const{points:r,plane:o,slope:a}of t){const l=Wt(n,1-a*.042);if(Rd(i,r,o,l,e),!s)continue;const c=Math.abs(o[0])>Math.abs(o[1])?1:0,h=Math.min(...r.map(d=>d[c])),u=Math.max(...r.map(d=>d[c]));for(let d=Math.ceil(h/.74)*.74;d<u;d+=.74){const f=c===0?[-1,0,d]:[0,-1,d],p=c===0?[1,0,-d-.035]:[0,1,-d-.035];Rd(i,cc(cc(r,f),p),o,Wt(l,.76),e+.021)}}}function y2(i,t,e,n,s,r){i.box(t,n,.015,e,s,.11,r),i.box(t+.045,n+.045,.09,e-.045,s-.045,.145,Dd);const o=(t+e)/2;for(const[a,l,c]of[[t+.092,o-.025,1],[o+.025,e-.092,.79]]){const h=n+.09,u=s-.09;i.quad(a,h,.148,l,h,.148,l,u,.148,a,u,.148,Wt(Nd,c),.28),i.tri(a,u-.035,.15,l,u-.4,.15,l,u-.035,.15,Wt(Nd,c*1.2))}i.box(t-.06,n-.045,.01,e+.06,n+.02,.2,r)}function S2(i,t){const a=l=>[t(i-.65,l),t(i,l),t(i+.65,l)];for(let l=1;l<=3;l++){const c=.4+(l-1)*.28,h=Math.max(0,.05-Math.min(...a(c)))/l;if(h>.18)continue;const u=[];for(let d=0;d<l;d++){const f=d===0?.01:.4+(d-1)*.28,p=.4+d*.28,M=.05-h*d,m=[...a(f),...a((f+p)/2),...a(p)],g=Math.min(...m);if(Math.max(...m)>M+.015||M-g>.54)break;u.push({back:f,front:p,top:M,bottom:g-.06})}if(u.length===l)return u}}function L2(i,t,e,n,s,r,o,a,l,c){if(t<1.5)return;if(a){const d=Wt(s,.72);if(o==="vertical")for(let f=.19;f<t-.08;f+=.23)i.quad(f,.17,.017,f+.023,.17,.017,f+.023,e-.1,.017,f,e-.1,.017,d);else for(let f=.26;f<e-.05;f+=.18)i.quad(.035,f,.017,t-.035,f,.017,t-.035,f+.018,.017,.035,f+.018,.017,d);i.box(0,-.02,.005,.1,e-.08,.072,r),i.box(t-.1,-.02,.005,t,e-.08,.072,r)}const h=Math.max(1,Math.min(4,Math.floor(t/2.75))),u=c&&t>2.65?S2(t*(h-.5)/h,c):void 0;for(let d=0;d<n;d++)for(let f=0;f<h;f++){const p=t*(f+.5)/h,M=2.65*d;if(u&&d===0&&f===h-1){i.box(p-.55,.02,.015,p+.55,2.18,.14,r),i.box(p-.46,.05,.13,p+.46,2.1,.17,m2),i.box(p+.27,.97,.16,p+.38,1.03,.208,Dd);for(const m of u)i.box(p-.65,m.bottom,m.back,p+.65,m.top,m.front,g2);i.box(p-.68,2.21,0,p+.68,2.29,.48,r)}else{const m=l?Math.min(1.45,t/h*.42):Math.min(.89,t/h*.3);y2(i,p-m,p+m,M+(l?.34:.86),Math.min(e-.18,M+2.1),r)}}}function _2(i,t,e,n,s,r){const o=[];for(let ot=0;ot<e.roof.length;ot+=2)o.push([e.roof[ot],e.roof[ot+1]]);const a=e.centre[0],l=e.centre[1],c=Math.round(a*337+l*191)>>>0,h=Ue(c),u=Ad[Math.floor(h()*Ad.length)],d=F(u.wall),f=F(u.trim),p=F(u.roof),M=e.kind==="house",m=o.map(([ot,gt])=>t.yAt(ot,gt)),g=Math.max(t.yAt(a,l),...m)+.08,w=Lr(n)>0,x=o.map((ot,gt)=>{const At=(gt+1)%o.length,Rt=w?At:gt,Zt=w?gt:At,Kt=n[Rt*2],te=n[Rt*2+1],Yt=n[Zt*2]-Kt,we=n[Zt*2+1]-te,ce=Math.hypot(Yt,we),_e=Math.atan2(-we,Yt),ve=s-(Kt+Yt/2),Ne=r-(te+we/2),W=(ve*Math.sin(_e)+Ne*Math.cos(_e))/Math.max(1,Math.hypot(ve,Ne));return{x:Kt,z:te,dx:Yt,dz:we,heading:_e,length:ce,facing:W,i:gt}}),v=x.reduce((ot,gt)=>{const At=Rt=>Rt.facing*Math.min(5,Rt.length);return At(gt)>At(ot)?gt:ot}),_=x.reduce((ot,gt)=>gt.length>ot.length?gt:ot).heading,y=Math.cos(_),S=Math.sin(_),E=o.map(([ot,gt])=>[(ot-a)*y-(gt-l)*S,(ot-a)*S+(gt-l)*y]),T=Math.min(...E.map(ot=>ot[1])),C=Math.max(...E.map(ot=>ot[1])),R=Math.min(...E.map(ot=>ot[0])),O=Math.max(...E.map(ot=>ot[0])),A=Math.max(1,Math.min(O-R,C-T)),U=M?.78+h()*.75:.38,N=U*2/A,P=[[0,N,-N*T],[0,-N,N*C]],j=h(),z=!M||j<.22?[[0,U/(C-T||1),-U*T/(C-T||1)]]:j<.67?P:[...P,[N,0,-N*R],[-N,0,N*O]],Q=x2(E,z),et=w2(Q,(ot,gt)=>t.yAt(a+ot*y+gt*S,l-ot*S+gt*y),g),X=e.height===null?M?2.72:2.38:e.height-et-.16,q=e.levels??(M&&X>=4.55?2:1),it=Math.max(M?q===2?4.6:2.45:2.2,Math.min(M?q===2?5.9:4.45:4.3,X)),V=it+.16;i.frame(0,g,0),i.walls(n,Math.min(...m)-g-.28,.13,M2),i.walls(n,.13,it,d),i.frame(a,g,l,_),v2(i,Q,V,p,M);const $=ot=>V+Math.min(...z.map(gt=>mi(ot,gt))),dt=(ot,gt)=>[(ot-a)*y-(gt-l)*S,(ot-a)*S+(gt-l)*y];for(const ot of x){if(ot.length<.06)continue;const{x:gt,z:At,dx:Rt,dz:Zt,length:Kt,heading:te}=ot,Yt=dt(gt,At),we=dt(gt+Rt,At+Zt),ce=z.map(W=>mi(Yt,W)),_e=z.map(W=>mi(we,W)),ve=[0,1];for(let W=0;W<z.length;W++)for(let fe=W+1;fe<z.length;fe++){const kt=ce[W]-ce[fe],xt=_e[W]-_e[fe];kt*xt<0&&ve.push(kt/(kt-xt))}ve.sort((W,fe)=>W-fe),i.frame(gt,g,At,te);const Ne=W=>V+Math.min(...z.map((fe,kt)=>ce[kt]+(_e[kt]-ce[kt])*W));for(let W=1;W<ve.length;W++){const fe=ve[W-1],kt=ve[W];i.quad(fe*Kt,it-.006,0,kt*Kt,it-.006,0,kt*Kt,Ne(kt),0,fe*Kt,Ne(fe),0,d)}if(M&&(ot.facing>.25||ot.length>4.5)){const W=ot.i===v.i&&!e.rearEntry?(kt,xt)=>t.yAt(i.wx(kt,xt),i.wz(kt,xt))-g:void 0,fe=!!e.rearGlazing&&ot.facing<-.65;L2(i,Kt,it,q,d,f,u.boards,ot.facing>.2,fe,W)}}i.frame(a,g,l,_);const ft=Lr(e.roof)<0;for(let ot=0;ot<E.length;ot++){const gt=(ot+1)%E.length,At=E[ft?ot:gt],Rt=E[ft?gt:ot],Zt=$(At),Kt=$(Rt);i.quad(At[0],Zt-.145,At[1],Rt[0],Kt-.145,Rt[1],Rt[0],Kt,Rt[1],At[0],Zt,At[1],f)}i.frame()}function qn(i,t,e,n,s){return[i.wx(t,e),i.wz(t,e),i.wx(n,e),i.wz(n,e),i.wx(n,s),i.wz(n,s),i.wx(t,s),i.wz(t,s)]}function Jn(i,t,e,n,s,r,o,a){i.box(e-s,r,n-s,e+s,o,n+s,a,null),t==null||t.circles.push([i.wx(e,n),i.wz(e,n),s*Math.SQRT2])}const Vo=[15921126,15261640,13619920,11120043,12110550,11845800,14272936,5988452,11036494,14205088,15327150,16448250].map(F),zi=[15000277,12435386,8948618,4934726,3487290,6957594,8160360,3555666,11888447,11644323].map(F),Xe=F(3163994),br=[7031348,3098712,9056042,15658730,4151878].map(F),Fs=F(9138002),gn=F(16053230),Yo=F(12171184),Xo=F(1846090),Id=[15327951,3099196,2504783,8007210,3816770,13214282,5209226].map(F);function hc(i,t,e,n,s,r){const o=Wt(r,.9);if(t>=e){const a=t-e;i.quad(-t,n,e,t,n,e,a,n+s,0,-a,n+s,0,r),i.quad(t,n,-e,-t,n,-e,-a,n+s,0,a,n+s,0,r),i.tri(t,n,e,t,n,-e,a,n+s,0,o),i.tri(-t,n,-e,-t,n,e,-a,n+s,0,o)}else{const a=e-t;i.quad(t,n,e,t,n,-e,0,n+s,-a,0,n+s,a,r),i.quad(-t,n,-e,-t,n,e,0,n+s,a,0,n+s,-a,r),i.tri(-t,n,e,t,n,e,0,n+s,a,o),i.tri(t,n,-e,-t,n,-e,0,n+s,-a,o)}}function ts(i,t,e,n,s,r,o,a){const l=t/2,c=e/2;if(t>=e){const u=c*s;return i.quad(-l-r,n-r*s,c+r,l+r,n-r*s,c+r,l+r,n+u,0,-l-r,n+u,0,o),i.quad(l+r,n-r*s,-c-r,-l-r,n-r*s,-c-r,-l-r,n+u,0,l+r,n+u,0,o),i.tri(l,n,c,l,n,-c,l,n+u,0,a),i.tri(-l,n,-c,-l,n,c,-l,n+u,0,a),u}const h=l*s;return i.quad(l+r,n-r*s,c+r,l+r,n-r*s,-c-r,0,n+h,-c-r,0,n+h,c+r,o),i.quad(-l-r,n-r*s,-c-r,-l-r,n-r*s,c+r,0,n+h,c+r,0,n+h,-c-r,o),i.tri(-l,n,c,l,n,c,0,n+h,c,a),i.tri(l,n,-c,-l,n,-c,0,n+h,-c,a),h}function Ar(i,t,e,n,s,r,o,a,l){const c=t/2,h=e/2,u=n+s,d=n+r,f=(u-d)/e;i.quad(-c-o,u+o*f,h+o,c+o,u+o*f,h+o,c+o,d-o*f,-h-o,-c-o,d-o*f,-h-o,a),i.quad(-c,n,h,c,n,h,c,u,h,-c,u,h,l),i.quad(c,n,h,c,n,-h,c,d,-h,c,u,h,l),i.quad(-c,n,-h,-c,n,h,-c,u,h,-c,d,-h,l),i.quad(c,n,-h,-c,n,-h,-c,d,-h,c,d,-h,l)}const _n=.05;function Tn(i,t,e,n,s,r,o,a=0){const l=t/2+_n;i.quad(e,s,l,n,s,l,n,r,l,e,r,l,o,a)}function Pd(i,t,e,n,s,r,o,a=0){const l=-t/2-_n;i.quad(n,s,l,e,s,l,e,r,l,n,r,l,o,a)}function uc(i,t,e,n,s,r,o,a=0){const l=t/2+_n;i.quad(l,s,n,l,s,e,l,r,e,l,r,n,o,a)}function dc(i,t,e,n,s,r,o,a=0){const l=-t/2-_n;i.quad(l,s,e,l,s,n,l,r,n,l,r,e,o,a)}function Ko(i,t,e,n){let s=1/0,r=-1/0;for(const[o,a]of[[-e,-n],[e,-n],[e,n],[-e,n],[0,0]]){const l=i.yAt(t.wx(o,a),t.wz(o,a));l<s&&(s=l),l>r&&(r=l)}return{lo:s,hi:r}}function T2(i,t,e,n,s,r,o,a,l,c,h,u,d){i.frame(e,0,n,o);const f=Ko(t,i,s/2,r/2),p=f.hi+.18;i.frame(e,p,n,o);const M=Vo[c%Vo.length],m=zi[h%zi.length],g=a===2?5.5:2.85,w=s/2,x=r/2,v=Wt(M,.7);i.box(-w,f.lo-p-.3,-x,w,0,x,v,null),i.box(-w,0,-x,w,g,x,M,l===3?Wt(m,1):null),d.polygons.push(qn(i,-w,-x,w,x));let L=g;if(l===0){const E=Math.min(w,x)+.5;hc(i,w+.5,x+.5,g,E*.44,m),L=g+E*.44}else l===1?L=g+ts(i,s,r,g,.5,.4,m,M):l===2?(Ar(i,s,r,g,1.35,.25,.5,m,M),Tn(i,r,-w+.5,w-.5,g+.25,g+1.05,Xe,u()<.5?1:0),L=g+1.4):(i.box(-w-.15,g,-x-.15,w+.15,g+.3,x+.15,Wt(M,.92),m),L=g+.3);const _=br[Math.floor(u()*br.length)];for(let S=0;S<a;S++){const E=S*2.75+.85,T=E+1.3,C=Math.max(2,Math.floor(s/3.2)),R=S===0?Math.floor(u()*C):-1;for(let U=0;U<C;U++){const N=-w+(U+.5)/C*s;U===R?Tn(i,r,N-.5,N+.5,0,2.1,_):Tn(i,r,N-.85,N+.85,E,T,Xe,u()<.55?1:0)}const O=Math.max(1,Math.floor(s/3.8));for(let U=0;U<O;U++){const N=-w+(U+.5)/O*s;Pd(i,r,N-.75,N+.75,E,T,Xe,u()<.5?1:0)}const A=Math.max(1,Math.floor(r/4.2));for(let U=0;U<A;U++){const N=-x+(U+.5)/A*r;uc(i,s,N-.7,N+.7,E,T,Xe,u()<.45?1:0),dc(i,s,N-.7,N+.7,E,T,Xe,u()<.45?1:0)}}const y=u();if(a===1&&y<.36){const S=w*(.6+u()*.4),E=1.9;i.box(-S,-.12,x,S,.02,x+E,Fs),i.quad(-S-.2,2.3,x+E+.2,S+.2,2.3,x+E+.2,S+.2,2.7,x,-S-.2,2.7,x,Wt(m,.93));const T=Math.max(2,Math.round(S*2/3));for(let C=0;C<=T;C++){const R=-S+C/T*S*2;Jn(i,d,R,x+E-.06,.06,0,2.32,gn)}}else if(a===2&&y<.5){const S=w*(.55+u()*.45),E=2;i.box(-S,2.62,x,S,2.78,x+E,Yo,Fs,Wt(Yo,.8));const T=u()<.5?F(10469580):gn;i.box(-S,2.78,x+E-.05,S,3.75,x+E,T,null),i.box(-S,2.78,x,-S+.05,3.75,x+E,T,null),i.box(S-.05,2.78,x,S,3.75,x+E,T,null);for(const C of[-S+.1,S-.1])Jn(i,d,C,x+E-.12,.08,0,2.62,gn);u()<.5&&i.quad(-S-.2,5.05,x+E+.2,S+.2,5.05,x+E+.2,S+.2,5.4,x,-S-.2,5.4,x,Wt(m,.93))}if(u()<.1&&l<=1){const S=(u()-.5)*w,E=(u()-.5)*x*.6;i.box(S-.32,g,E-.32,S+.32,L+.55,E+.32,F(10116936))}if(u()<.24&&l<=1&&E2(i,s,r,g,o,l,u),u()<.15){const S=(u()<.5?-1:1)*(w+1.25),E=-x+1.3;i.cyl(S,f.hi-p,E,1.05,1.05,2.1,8,u()<.5?F(9347975):F(12370625),F(11120814)),d.circles.push([i.wx(S,E),i.wz(S,E),1.05])}}function E2(i,t,e,n,s,r,o){const a=t/2,l=e/2,c=r===0?.5:.4,h=.22,u=.74,d=.09;if(t>=e){const f=l+c,p=r===0?f*.44:l*.5*(1+c/l),M=r===0?n:n-c*.5,m=Math.max(1.4,(r===0?a-l:a)*.7)*(.6+o()*.4),g=Math.cos(s)<0,w=g?1:-1,x=w*f*(1-h),v=w*f*(1-u),L=M+p*h+d,_=M+p*u+d;g?i.quad(-m,L,x,m,L,x,m,_,v,-m,_,v,Xo):i.quad(m,L,x,-m,L,x,-m,_,v,m,_,v,Xo)}else{const f=a+c,p=r===0?f*.44:a*.5*(1+c/a),M=r===0?n:n-c*.5,m=Math.max(1.4,(r===0?l-a:l)*.7)*(.6+o()*.4),g=Math.sin(s)>0,w=g?1:-1,x=w*f*(1-h),v=w*f*(1-u),L=M+p*h+d,_=M+p*u+d;g?i.quad(x,L,m,x,L,-m,v,_,-m,v,_,m,Xo):i.quad(x,L,-m,x,L,m,v,_,m,v,_,-m,Xo)}}const C2=F(9075302);function b2(i,t,e,n,s){const[,r,o,a,l,c,h]=e;let u=-1/0,d=1/0;for(let p=0;p<r.length;p+=5){const[M,m,g,w,x]=r.slice(p,p+5);i.frame(M,0,m,x);const v=qn(i,-g/2,-w/2,g/2,w/2);n.push(v),s.polygons.push(v);const L=Ko(t,i,g/2,w/2);u=Math.max(u,L.hi),d=Math.min(d,L.lo)}const f=u+.18;for(let p=0;p<r.length;p+=5)A2(i,f,d,r.slice(p,p+5),o,a,l,c,p===0?h:"",p===0,s)}function A2(i,t,e,[n,s,r,o,a],l,c,h,u,d,f,p){const M=Ue(Math.round(n*31+s*17)>>>0);i.frame(n,t,s,a);const m=F(h),g=F(u),w=l===2?5.5:2.85,x=r/2,v=o/2;if(i.box(-x,e-t-.3,-v,x,0,v,Wt(m,.7),null),i.box(-x,0,-v,x,w,v,m,c===3?g:null),c===0){const E=Math.min(x,v)+.5;hc(i,x+.5,v+.5,w,E*.44,g)}else c===1?ts(i,r,o,w,.5,.4,g,m):c===2?Ar(i,r,o,w,1.1,.2,.5,g,m):i.box(-x-.15,w,-v-.15,x+.15,w+.3,v+.15,Wt(m,.92),g);if(r<5||o<3)return;const L=d.includes("g")?Math.min(4.8,r*.42):0;L&&Tn(i,o,x-.4-L,x-.4,0,2.2,C2);const _=-x,y=x-(L?L+.8:0);for(let S=0;S<l;S++){const E=S*2.75+.85,T=E+1.3,C=Math.max(2,Math.floor((y-_)/3.2));for(let A=0;A<C;A++){const U=_+(A+.5)/C*(y-_);f&&S===0&&A===C-1?Tn(i,o,U-.5,U+.5,0,2.1,br[0]):Tn(i,o,U-.85,U+.85,E,T,Xe,M()<.5?1:0)}const R=Math.max(1,Math.floor(r/3.8));for(let A=0;A<R;A++){const U=-x+(A+.5)/R*r;Pd(i,o,U-.75,U+.75,E,T,Xe,M()<.5?1:0)}const O=Math.max(1,Math.floor(o/4.2));for(let A=0;A<O;A++){const U=-v+(A+.5)/O*o;uc(i,r,U-.7,U+.7,E,T,Xe,M()<.45?1:0),dc(i,r,U-.7,U+.7,E,T,Xe,M()<.45?1:0)}}if(d.includes("v")){const S=Math.min(x-.3,(y-_)/2),E=(_+y)/2,T=2.2;i.box(E-S,-.12,v,E+S,.02,v+T,Fs),i.quad(E-S-.2,2.3,v+T+.2,E+S+.2,2.3,v+T+.2,E+S+.2,2.7,v,E-S-.2,2.7,v,Wt(g,.93));const C=Math.max(2,Math.round(S*2/3));for(let R=0;R<=C;R++){const O=E-S+R/C*S*2;Jn(i,p,O,v+T-.06,.06,0,2.32,gn)}}if(d.includes("b")&&l===2){const S=x*.8,E=1.8;i.box(-S,2.62,v,S,2.78,v+E,Yo,Fs,Wt(Yo,.8)),i.box(-S,2.78,v+E-.05,S,3.75,v+E,gn,null),i.box(-S,2.78,v,-S+.05,3.75,v+E,gn,null),i.box(S-.05,2.78,v,S,3.75,v+E,gn,null);for(const T of[-S+.1,S-.1])Jn(i,p,T,v+E-.12,.08,0,2.62,gn)}}function D2(i,t,e,n,s,r,o,a,l,c,h){i.frame(e,0,n,o);const u=Ko(t,i,s/2,r/2);i.frame(e,u.hi+.05,n,o);const d=[F(14275778),F(9083526),F(12041145),F(7305842)][l%4],f=zi[c%zi.length],p=2.4,M=s/2,m=r/2;i.box(-M,u.lo-u.hi-.3,-m,M,p,m,d,null),h.polygons.push(qn(i,-M,-m,M,m)),a===1?ts(i,s,r,p,.32,.2,f,d):Ar(i,s,r,p,.6,.1,.2,f,d),Tn(i,r,-M*.72,M*.72,0,2.05,Wt(d,1.12))}const Qo=[14243375,3112880,6266970,14725690,9134e3,4170656,14252591,4878261].map(F);function N2(i,t,e,n,s,r,o,a,l){const c={0:[8,4.2],1:[6.4,4.8],2:[3.6,3.6],3:[10.5,7.5]},[h,u]=c[r];i.frame(e,0,n,s);const d=Ko(t,i,h/2,u/2);i.frame(e,d.hi+.05,n,s);const f=d.lo-d.hi-.3;if(r===0){const p=[F(15129798),F(12175305),F(13219994),F(10465434)][o%4],M=zi[(o*3+1)%zi.length];i.box(-4,f,-2.1,4,.35,2.1,Wt(p,.6),null),i.box(-4,.35,-2.1,4,2.75,2.1,p,null),l.polygons.push(qn(i,-4,-2.1,4,2.1)),ts(i,8,4.2,2.75,.42,.35,M,p),i.box(-3.2,.2,2.1,1.2,.35,3.7,Fs),i.box(-3.2,.35,3.62,1.2,1.25,3.7,gn,null),l.polygons.push(qn(i,-3.2,3.62,1.2,3.7)),Tn(i,4.2,-2.8,-1.2,1.2,2.3,Xe,a()<.5?1:0),Tn(i,4.2,-.4,.5,.35,2.4,br[o%br.length]),Tn(i,4.2,1.4,3.2,1.2,2.3,Xe,a()<.5?1:0)}else if(r===1){const p=Qo[o%Qo.length];i.box(-2.9,.45,-2.3,2.9,2.55,-.1,gn,F(15263972),F(9079432)),i.box(-2.92,1.05,-2.32,2.92,1.3,-.08,p,null),i.box(-1.4,0,-2.2,-.8,.5,-.2,F(2763308)),i.box(.8,0,-2.2,1.4,.5,-.2,F(2763308)),Tn(i,-.2,-2.2,-1,1.45,2.15,Xe,a()<.4?1:0),i.box(-2.6,0,-.1,2.6,2,2.3,Sr(p,gn,.72),null),l.polygons.push(qn(i,-2.9,-2.3,2.9,-.1),qn(i,-2.6,-.1,2.6,2.3)),i.quad(-2.7,2,2.4,2.7,2,2.4,2.7,2.5,-.1,-2.7,2.5,-.1,Sr(p,gn,.55))}else if(r===2){const p=Qo[o%Qo.length],M=1.75,m=6,g=[];i.blob(0,0,0,M,1.55,M,m,4,Wt(p,.85),p);for(let w=0;w<m;w++){const x=w/m*Math.PI*2,v=M*Math.cos(x),L=M*Math.sin(x);g.push(i.wx(v,L),i.wz(v,L))}l.polygons.push(g)}else{const p=F(14209732),M=F(5922659);i.box(-5.25,f,-3.75,5.25,3,3.75,p,null),l.polygons.push(qn(i,-5.25,-3.75,5.25,3.75)),Ar(i,10.5,7.5,3,1.5,.2,.7,M,F(9072466)),Tn(i,7.5,-4.4,4.4,.3,2.6,Xe,a()<.6?1:0),i.box(-5.25,.05,3.75,5.25,.25,6.2,Fs),uc(i,10.5,-2,2,.9,2.3,Xe,a()<.5?1:0),dc(i,10.5,-2,2,.9,2.3,Xe,a()<.5?1:0)}}function R2(i){const t=i.length/2;let e={cx:0,cz:0,w:0,d:0,heading:0,area:1/0};for(let n=0;n<t;n++){const s=(n+1)%t;let r=i[s*2]-i[n*2],o=i[s*2+1]-i[n*2+1];const a=Math.hypot(r,o);if(a<.5)continue;r/=a,o/=a;let l=1/0,c=-1/0,h=1/0,u=-1/0;for(let f=0;f<t;f++){const p=i[f*2],M=i[f*2+1],m=p*r+M*o,g=-p*o+M*r;m<l&&(l=m),m>c&&(c=m),g<h&&(h=g),g>u&&(u=g)}const d=(c-l)*(u-h);if(d<e.area){const f=(l+c)/2,p=(h+u)/2;e={cx:f*r-p*o,cz:f*o+p*r,w:c-l,d:u-h,heading:Math.atan2(-o,r),area:d}}}return e}function Ud(i,t){const e=i.length/2,n=Lr(i)>0?1:-1,s=[];for(let r=0;r<e;r++){const o=(r+e-1)%e,a=(r+1)%e;let l=i[r*2]-i[o*2],c=i[r*2+1]-i[o*2+1],h=i[a*2]-i[r*2],u=i[a*2+1]-i[r*2+1];const d=Math.hypot(l,c)||1,f=Math.hypot(h,u)||1;l/=d,c/=d,h/=f,u/=f;const p=-c*n,M=l*n,m=-u*n,g=h*n;let w=p+m,x=M+g;const v=Math.hypot(w,x)||1;w/=v,x/=v;const L=t/Math.max(.4,w*p+x*M);s.push(i[r*2]+w*L,i[r*2+1]+x*L)}return s}const I2=new Set(["house","detached","residential","terrace","yes;house","semidetached_house","bungalow"]),P2=new Set(["shed","garage","garages","toilets","hut"]);function Od(i,t,e,n,s,r,o){const a=e.p.map(T=>T/10),l=a.length/2;let c=0,h=0,u=1/0,d=-1/0;for(let T=0;T<l;T++){c+=a[T*2],h+=a[T*2+1];const C=t.yAt(a[T*2],a[T*2+1]);C<u&&(u=C),C>d&&(d=C)}c/=l,h/=l;const f=Math.abs(Lr(a)),p=R2(a),M=f/(p.w*p.d||1),m=d+.15,g=Math.hypot(c-r[0],h-r[1])<420,w=e.k==="retail"||e.k==="commercial"||!!e.u||!!e.n||e.k==="yes"&&(f>300||g&&f>110),x=!w&&(I2.has(e.k)||e.k==="yes"&&f<=300),v=P2.has(e.k)||f<28;let L;e.l?L=e.l*3.1:e.k==="roof"?L=3:e.k==="hangar"?L=6.5:e.k==="church"?L=5:v?L=2.5:x?L=s()<.2?5.5:2.9:L=f>1200?7:f>500?5.6:4.3+s()*.8;const _={name:e.n,use:e.u,kind:e.k,poly:a,cx:c,cz:h,area:f,obb:p,floorY:m,wallH:L,topY:m+L};let y=26;for(let T=0;T<l;T++){const C=(T+1)%l,R=a[T*2],O=a[T*2+1],A=a[C*2],U=a[C*2+1],N=Math.hypot(A-R,U-O);if(N<4.5)continue;const P=(R+A)/2,j=(O+U)/2,z=n.nearest(P,j,y);if(!z)continue;let Q=-(U-O)/N,et=(A-R)/N;if(Q*(P-c)+et*(j-h)<0&&(Q=-Q,et=-et),(z.px-P)*Q+(z.pz-j)*et<z.dist*.5)continue;y=z.dist;const X=Math.atan2(Q,et),q=(A-R)*Math.cos(X)-(U-O)*Math.sin(X);_.street={x:q>0?R:A,z:q>0?O:U,heading:X,length:N,footpath:z.dist-z.half}}if(i.frame(0,m,0,0),e.k==="roof"){const T=F(12172728);i.walls(a,L-.25,L,T),i.cap(a,L,T);for(let C=0;C<l;C++)Jn(i,o,a[C*2],a[C*2+1],.12,u-m,L-.25,F(6974832));return _}const S=w?[F(15328470),F(14275266),F(13620178),F(15128768),F(12568777),F(15789540),F(13220258)][Math.floor(s()*7)]:Vo[Math.floor(s()*Vo.length)],E=w&&f>300?[F(13225160),F(11777972),F(14211280),F(10133405)][Math.floor(s()*4)]:zi[Math.floor(s()*zi.length)];if(i.walls(a,u-m-.3,L,S),o==null||o.polygons.push(a),e.k==="church"){i.frame(p.cx,m,p.cz,p.heading);const T=ts(i,p.w,p.d,L,1.15,.3,F(5922659),S);_.topY=m+L+T}else if((x||v||e.k==="hangar")&&M>.8&&l<=8)if(i.frame(p.cx,m,p.cz,p.heading),e.k==="hangar")_.topY=m+L+ts(i,p.w,p.d,L,.3,.3,F(12172728),S);else if(v)Ar(i,p.w,p.d,L,.5,.1,.2,E,S);else if(s()<.55){const T=Math.min(p.w,p.d)/2+.45;hc(i,p.w/2+.45,p.d/2+.45,L,T*.44,E),_.topY=m+L+T*.44}else _.topY=m+L+ts(i,p.w,p.d,L,.5,.4,E,S);else if(f<420&&!w){const T=Ud(a,Math.min(2.2,Math.sqrt(f)*.18)),C=1.15;for(let R=0;R<l;R++){const O=(R+1)%l;i.quad(a[R*2],L,a[R*2+1],a[O*2],L,a[O*2+1],T[O*2],L+C,T[O*2+1],T[R*2],L+C,T[R*2+1],E)}i.cap(T,L+C,Wt(E,1.05)),_.topY=m+L+C}else{i.cap(a,L-.05,E),i.walls(a,L,L+.45,Wt(S,.96)),_.topY=m+L+.45;const T=Math.min(6,Math.floor(f/220));for(let C=0;C<T;C++){const R=(s()-.5)*p.w*.5,O=(s()-.5)*p.d*.5,A=Math.cos(p.heading),U=Math.sin(p.heading),N=p.cx+R*A+O*U,P=p.cz-R*U+O*A;i.box(N-1.1,L,P-.8,N+1.1,L+.9,P+.8,F(11120304))}}if(!v&&e.k!=="hangar"){const T=Math.max(1,Math.round(L/3));for(let C=0;C<l;C++){const R=(C+1)%l,O=a[C*2],A=a[C*2+1],U=a[R*2],N=a[R*2+1],P=Math.hypot(U-O,N-A);if(P<3.2)continue;let j=-(N-A)/P,z=(U-O)/P;j*((O+U)/2-c)+z*((A+N)/2-h)<0&&(j=-j,z=-z);const Q=Math.atan2(j,z),et=(U-O)*Math.cos(Q)-(N-A)*Math.sin(Q);i.frame(et>0?O:U,m,et>0?A:N,Q);const X=Math.floor(P/(w?4.2:3.4));for(let q=0;q<T;q++){const k=q*3+.9;if(!(w&&q===0&&_.street&&Math.abs(Q-_.street.heading)<.01))for(let J=0;J<X;J++){const it=(J+.5)/X*P;i.quad(it-.8,k,_n,it+.8,k,_n,it+.8,k+1.3,_n,it-.8,k+1.3,_n,Xe,s()<.5?1:0)}}}}if(w&&_.street&&!e.k.includes("church")&&f>60){const T=_.street;i.frame(T.x,m,T.z,T.heading);const C=Id[Math.floor(s()*Id.length)];i.quad(.5,.35,_n,T.length-.5,.35,_n,T.length-.5,2.7,_n,.5,2.7,_n,Xe,.9);const R=Math.min(2.7,T.footpath-.35);if(g&&T.length>6&&L<9&&R>=1){i.box(.2,3,0,T.length-.2,3.16,R,C,Wt(C,.9),Wt(C,.75)),i.box(.2,2.75,R-.08,T.length-.2,3.3,R,Sr(C,gn,.25),null);const O=Math.max(1,Math.round(T.length/4.5));for(let A=0;A<=O;A++){const U=.35+A/O*(T.length-.7);Jn(i,o,U,R-.14,.06,0,3,F(4869456))}}}return i.frame(),_}function U2(i,t,e,n,s=()=>!1){const r=new $e;r.name="buildings";const o=Rs(),a=900,l=new Map,c=(_,y)=>{const S=`${Math.floor(_/a)}:${Math.floor(y/a)}`;let E=l.get(S);return E||l.set(S,E=new ee),E},h=i.meta,u=[(145.7285-h.origin[0])*h.metresPerDegree[0],-(-38.63385-h.origin[1])*h.metresPerDegree[1]],d=Ue(3996),f=[],p={polygons:[],circles:[]};for(const _ of i.buildings){let y=0,S=0;for(let E=0;E<_.p.length;E+=2)y+=_.p[E],S+=_.p[E+1];if(y/=_.p.length*5,S/=_.p.length*5,!(s(y,S)||Ed(y,S))){if(n.has(_.n)){const E=new ee,T=Od(E,t,_,e,Ue(1),u);T.custom=!0,f.push(T);continue}f.push(Od(c(y,S),t,_,e,d,u,p))}}const M=i.houses,m=bd(i);for(let _=0;_<M.length;_+=sc){const y=M[_]/4,S=M[_+1]/4,E=M[_+2]/10,T=M[_+3]/10,C=M[_+4]/10*(Math.PI/180),R=Ue(_*7919+17);s(y,S)||m(y,S)||(M[_+5]===1?D2(c(y,S),t,y,S,E,T,C,M[_+7],M[_+8],M[_+9],p):T2(c(y,S),t,y,S,E,T,C,M[_+6],M[_+7],M[_+8],M[_+9],R,p))}const g=i.cabins;for(let _=0;_<g.length;_+=Zx){const y=g[_]/4,S=g[_+1]/4;s(y,S)||N2(c(y,S),t,y,S,g[_+2]/10*(Math.PI/180),g[_+3],g[_+4],Ue(_*31+5),p)}const w=[];for(const _ of zs){const[y,S]=_[1];s(y,S)||b2(c(y,S),t,_,w,p)}const[x,v]=Ho;if(!s(x,v)){const _=r2(c(x,v),t);w.push(..._),p.polygons.push(..._)}for(const _ of ac){const[y,S]=_.centre;if(s(y,S))continue;const[E,T]=h2(y,S),C=Ud(_.roof,.18);_2(c(y,S),t,_,C,E,T),w.push(C),p.polygons.push(C)}let L=0;for(const _ of l.values()){_.frame(),L+=_.vertexCount/3;const y=new Jt(_.build(),o);y.castShadow=!0,y.receiveShadow=!0,r.add(y)}return{group:r,footprints:f,designedWalls:w,blockers:p,triangles:L}}class O2{constructor(t){G(this,"targetFps");G(this,"deadline",-1/0);G(this,"lastDraw");this.targetFps=t===30?30:60}get target(){return this.targetFps}setTarget(t){const e=t===30?30:60;return e===this.targetFps?!1:(this.targetFps=e,this.reset(),!0)}reset(){this.deadline=-1/0,this.lastDraw=void 0}takeFrame(t){if(t+1<this.deadline)return;const e=1e3/this.targetFps,n=this.deadline+e;this.deadline=n<=t?t+e:n;const s=this.lastDraw===void 0?0:(t-this.lastDraw)/1e3;return this.lastDraw=t,s}}const z2=.1,F2=180,k2=425,B2=650,G2=360,j2=480,H2=1.8,zd=450,W2=.25,Fd=12;function fc(i,t,e){const n=Math.max(i.x-t,0,t-i.x-i.size),s=Math.max(i.z-e,0,e-i.z-i.size);return Math.hypot(n,s)}function kd(i){"close"in i&&i.close()}function Zo(i){i.texture.dispose(),kd(i.image)}function V2(i,t){return new Promise((e,n)=>{if(t.aborted){n(t.reason);return}const s=new Image;s.crossOrigin="anonymous";const r=()=>{s.onload=s.onerror=null,t.removeEventListener("abort",o)},o=()=>{r(),s.removeAttribute("src"),n(t.reason)};s.onload=()=>{r(),e(s)},s.onerror=()=>{r(),n(new Error("Could not load ground detail"))},t.addEventListener("abort",o,{once:!0}),s.src=i})}class Y2{constructor(t,e,n,s,r,o){G(this,"patches");G(this,"manifest");G(this,"manifestRetryAt",0);G(this,"load");G(this,"ready");G(this,"residents");G(this,"desired",[]);G(this,"routeHint");G(this,"previous");G(this,"vx",0);G(this,"vz",0);G(this,"closed",!1);this.urls=t,this.small=e,this.detail=n,this.anisotropy=s,this.worker=r,this.markDirty=o,this.residents=n.maps.map(()=>{})}setDrivingRouteHint(t,e){Number.isFinite(t)&&Number.isFinite(e)&&(this.routeHint={x:t,z:e,time:performance.now()/1e3})}setSmall(t){if(t!==this.small){this.small=t,this.cancelLoad(),this.ready&&Zo(this.ready),this.ready=void 0;for(const e of this.patches??[])e.failures=e.retryAt=0}}url(t){return this.small?t.smallUrl:t.fullUrl}update(t,e,n,s,r){if(!this.urls.detail||this.closed)return;const o=this.previous,a=o?t-o.time:0,l=o&&Math.hypot(e-o.x,n-o.y,s-o.z)>F2;if(o&&!l&&a<z2)return;if(this.previous={time:t,x:e,y:n,z:s},!o||l||a>1)this.vx=this.vz=0;else{const g=Math.min(1,a*4);this.vx+=((e-o.x)/a-this.vx)*g,this.vz+=((s-o.z)/a-this.vz)*g}if(!this.patches){!this.manifest&&t>=this.manifestRetryAt&&this.loadManifest(this.urls.detail);return}const c=Math.hypot(this.vx,this.vz),h=Math.min(H2,zd/Math.max(1,c)),u=this.routeHint,d=u&&c>4&&t-u.time<=.7&&!l&&Math.hypot(u.x-e,u.z-s)<zd+45;l&&(this.routeHint=void 0);const f=d?u.x:e+this.vx*h,p=d?u.z:s+this.vz*h,M=Math.min(35,c*h*.2),m=this.patches.map(g=>{const w=g.slot!==-1,x=Math.min(fc(g,e,s),fc(g,f,p)+M);return{patch:g,score:x,present:w}}).filter(({score:g,present:w})=>r<=(w?j2:G2)&&g<=(w?B2:k2)).sort((g,w)=>g.score-(g.present?Fd:0)-(w.score-(w.present?Fd:0))).slice(0,this.residents.length).map(({patch:g})=>g);if((m.length!==this.desired.length||m.some((g,w)=>g!==this.desired[w]))&&this.markDirty(),this.desired=m,this.load&&!m.includes(this.load.patch)&&this.cancelLoad(),this.ready&&!m.includes(this.ready.patch)&&(Zo(this.ready),this.ready=void 0),!this.load&&!this.ready){const g=m.find(w=>{var x;return((x=this.residents[w.slot])==null?void 0:x.url)!==this.url(w)&&t>=w.retryAt});g&&this.start(g)}}applyReady(t){const e=this.ready,n=this.residents.indexOf(void 0);let s=e&&e.patch.slot>=0?e.patch.slot:n;if(e&&s<0){let a=-1;for(const l of this.residents){if(!l||this.desired.includes(l.patch))continue;const c=this.previous?fc(l.patch,this.previous.x,this.previous.z):0;c>a&&(a=c,s=l.patch.slot)}}const r=Math.min(.25,Math.max(0,t)/W2),o=this.desired.some(a=>a.slot===-1);for(const a of this.residents){if(!a)continue;const l=a.patch.slot,c=this.detail.rects[l].value,h=e&&l===s||!o&&!this.desired.includes(a.patch),u=h?0:1;c.w!==u&&(c.w+=Math.sign(u-c.w)*Math.min(r,Math.abs(u-c.w)),c.w!==u&&this.markDirty()),h&&c.w===0&&this.evict(a)}!e||s<0||this.residents[s]||(this.ready=void 0,this.residents[s]=e,e.patch.slot=s,this.detail.maps[s].value=e.texture,this.detail.rects[s].value.set(e.patch.x,e.patch.z,1/e.patch.size,0),this.markDirty())}dispose(){var t;if(!this.closed){this.closed=!0,(t=this.manifest)==null||t.abort(),this.cancelLoad(),this.ready&&Zo(this.ready),this.ready=void 0;for(const e of this.residents)e&&this.evict(e);this.detail.fallback.dispose()}}async loadManifest(t){var n;const e=this.manifest=new AbortController;try{const s=new URL(t,document.baseURI),r=await fetch(s,{signal:e.signal});if(r.status===404){this.patches=[];return}if(!r.ok)throw new Error("Could not load the ground detail list");const{patches:o}=await r.json();if(e.signal.aborted)return;this.patches=(Array.isArray(o)?o:[]).flatMap(a=>{if(!a||!Number.isFinite(a.x)||!Number.isFinite(a.z)||!(a.size>0)||!Number.isFinite(a.size))return[];if(typeof a.file!="string"||!a.file)return[];const l=c=>{var h;return(h=this.urls.detailFiles)!=null&&h[c]?new URL(this.urls.detailFiles[c],document.baseURI).href:new URL(c,s).href};try{return[{x:a.x,z:a.z,size:a.size,fullUrl:l(a.file),smallUrl:l(a.lo||a.file),slot:-1,failures:0,retryAt:0}]}catch{return[]}})}catch{e.signal.aborted||(this.manifestRetryAt=(((n=this.previous)==null?void 0:n.time)??0)+20)}finally{this.manifest=void 0}}start(t){const e=this.url(t),n=new AbortController,s=this.load={patch:t,controller:n},{signal:r}=n;this.worker.run({kind:"detail",url:e},()=>V2(e,r),r).then(o=>{if(this.load!==s){kd(o);return}this.load=void 0,t.failures=0,t.retryAt=0;const a=new Ee(o);a.flipY=!("close"in o),a.colorSpace=ke,a.anisotropy=this.anisotropy,a.generateMipmaps=!0,a.minFilter=bn,a.needsUpdate=!0,this.ready={patch:t,url:e,texture:a,image:o},this.markDirty()},()=>{var o;this.load===s&&(this.load=void 0,t.failures++,t.retryAt=(((o=this.previous)==null?void 0:o.time)??0)+Math.min(30,2**t.failures))})}cancelLoad(){const t=this.load;this.load=void 0,t==null||t.controller.abort()}evict(t){const e=t.patch.slot;this.detail.maps[e].value=this.detail.fallback,this.detail.rects[e].value.w=0,this.residents[e]=void 0,t.patch.slot=-1,Zo(t),this.markDirty()}}class X2{constructor(t,e,n){G(this,"items",[]);G(this,"v",new K);G(this,"visible",!0);G(this,"obstacles",[]);this.layer=t;for(const s of[...e].sort((r,o)=>r.priority-o.priority)){const r=document.createElement("button");r.type="button",r.tabIndex=-1,r.className=`inv-label inv-label--${s.kind}`,r.textContent=s.name,r.style.visibility="hidden",r.addEventListener("click",()=>n(s.id)),t.appendChild(r),this.items.push({place:s,el:r,w:0,h:0,shown:!1})}}setVisible(t){this.visible=t,this.layer.style.display=t?"":"none"}setObstacles(t){this.obstacles=t}update(t,e,n,s=1/0){if(!this.visible)return;const r=[...this.obstacles];for(const o of this.items){o.w||(o.w=o.el.offsetWidth,o.h=o.el.offsetHeight);const a=o.place;this.v.set(a.x,a.y,a.z);const l=this.v.distanceTo(t.position);this.v.project(t);let c=this.v.z<1&&this.v.z>-1&&l<(a.maxDist??1/0)&&l<s;const h=(this.v.x*.5+.5)*e,u=(-this.v.y*.5+.5)*n,d=h-o.w/2,f=u-o.h,p=h+o.w/2,M=u;if(c&&(p<0||d>e||M<0||f>n)&&(c=!1),c){for(const m of r)if(d<m[2]+6&&p>m[0]-6&&f<m[3]+4&&M>m[1]-4){c=!1;break}}c&&(r.push([d,f,p,M]),o.el.style.transform=`translate3d(${Math.round(d)}px, ${Math.round(f)}px, 0)`),c!==o.shown&&(o.el.style.visibility=c?"visible":"hidden",o.shown=c)}}dispose(){for(const t of this.items)t.el.remove();this.items=[]}}const K2=[{id:"town",name:"A'Beckett Street",kind:"landmark",lat:-38.63372,lon:145.7283,blurb:"Inverloch's main street: bakeries, fish and chips, cafes and shops, a short walk from the inlet.",view:[380,58,-28],priority:1,lift:26},{id:"jetty",name:"Inverloch Jetty",kind:"landmark",lat:-38.63591,lon:145.73413,blurb:"Timber jetty reaching into Anderson Inlet, with the boat ramp alongside. A favourite for fishing and an evening walk.",view:[190,63,32],priority:1,lift:16},{id:"surf",name:"Surf Beach & Life Saving Club",kind:"landmark",lat:-38.64634,lon:145.70199,blurb:"Ocean beach facing Bass Strait, watched over by the Inverloch Surf Life Saving Club on the dune.",view:[330,62,-32],priority:1,lift:20},{id:"inlet",name:"Anderson Inlet",kind:"water",lat:-38.6412,lon:145.7445,blurb:"A shallow tidal estuary where the Tarwin River meets the sea. The sandbars here come from LiDAR survey data: slide the tide to cover and uncover them.",view:[3e3,50,8],priority:2},{id:"hub",name:"The Hub",kind:"landmark",lat:-38.63332,lon:145.72762,blurb:"Inverloch Community Hub on A'Beckett Street, home to the library and visitor information.",view:[300,60,20],priority:3,maxDist:2600,lift:18},{id:"espy",name:"Esplanade Hotel",kind:"landmark",lat:-38.63419,lon:145.72889,blurb:"The pub at the foreshore end of the main street.",view:[280,62,-40],priority:3,maxDist:2200,lift:18},{id:"rainbow",name:"Rainbow Park",kind:"landmark",lat:-38.63529,lon:145.72876,blurb:"Foreshore playground with picnic lawns and barbecues beside the inlet beach.",view:[150,60,14],priority:3,maxDist:2200,lift:14},{id:"bunurong",name:"Bunurong Environment Centre",kind:"landmark",lat:-38.63465,lon:145.72917,blurb:"Environment centre and shell museum on The Esplanade.",view:[260,60,-15],priority:5,maxDist:1100,lift:15},{id:"glade",name:"The Glade",kind:"landmark",lat:-38.63539,lon:145.7302,blurb:"Foreshore reserve and picnic shelter between the town centre and the jetty.",view:[300,62,5],priority:5,maxDist:1300,lift:13},{id:"oval",name:"Recreation Reserve",kind:"landmark",lat:-38.63194,lon:145.72681,blurb:"The town's football oval, a block back from the main street.",view:[460,58,15],priority:4,maxDist:2600,lift:16},{id:"school",name:"Primary School",kind:"landmark",lat:-38.63062,lon:145.72813,blurb:"Inverloch Primary School.",view:[380,58,0],priority:6,maxDist:1500,lift:14},{id:"bowls",name:"Bowls Club",kind:"landmark",lat:-38.63556,lon:145.73245,blurb:"Inverloch Bowls Club, two greens beside the foreshore.",view:[260,60,0],priority:6,maxDist:1300,lift:12},{id:"tennis",name:"Tennis Club & Oval",kind:"landmark",lat:-38.62722,lon:145.7372,blurb:"Tennis courts and a second football oval on the north-east side of town.",view:[520,58,10],priority:6,maxDist:2e3,lift:14},{id:"camping",name:"Foreshore Holiday Parks",kind:"landmark",lat:-38.63425,lon:145.7442,blurb:"Cabins, caravans and tents under the trees along The Esplanade, steps from the inlet.",view:[560,60,15],priority:4,maxDist:2800,lift:16},{id:"screw",name:"Screw Creek & Townsend Bluff",kind:"nature",lat:-38.6338,lon:145.7546,blurb:"A tidal creek in a nature conservation reserve, with a walking circuit up to the lookout on Townsend Bluff.",view:[900,60,-20],priority:3,lift:24},{id:"norman",name:"Point Norman",kind:"nature",lat:-38.648,lon:145.7118,blurb:"The corner where the surf beach turns into the inlet.",view:[900,60,-35],priority:4,maxDist:4200,lift:14},{id:"smythe",name:"Point Smythe",kind:"nature",lat:-38.6466,lon:145.7366,blurb:"The tip of the Venus Bay peninsula, across the entrance from town: coastal scrub, dunes and walking tracks.",view:[1300,58,150],priority:3,lift:22},{id:"racv",name:"RACV Inverloch Resort",kind:"landmark",lat:-38.6487,lon:145.6876,blurb:"Resort and villas on the Cape Paterson road, on the hill above the coast.",view:[520,60,40],priority:5,maxDist:3200,lift:18},{id:"strait",name:"Bass Strait",kind:"water",lat:-38.6565,lon:145.7075,blurb:"Open ocean. Swell rolls in to the surf beach from here.",view:[2300,50,-12],priority:4}];function Q2(i,t){return K2.map(e=>{const n=(e.lon-i.origin[0])*i.metresPerDegree[0],s=-(e.lat-i.origin[1])*i.metresPerDegree[1],r=Math.max(t.yAt(n,s),0);return{...e,x:n,z:s,y:r+(e.lift??6)}})}function En(i,t,e){return[(e-i.origin[0])*i.metresPerDegree[0],-(t-i.origin[1])*i.metresPerDegree[1]]}const Z2=new Set(["Inverloch Surf Life Saving Club","The Hub"]),Ke=F(10126440),Oe=F(6113848),Cn=F(16053230),ks=F(11842219),Le=F(7304312),Dr=F(3163994),Bs=F(13644844),Gs=F(15909424),q2=F(16119022),pc=2.05*mn;function Bd(i,t,e,n=35){let s=1/0,r=0,o=1;for(let a=0;a<24;a++){const l=a/24*Math.PI*2,c=i.metresAt(t+Math.cos(l)*n,e+Math.sin(l)*n)+i.metresAt(t+Math.cos(l)*n*2,e+Math.sin(l)*n*2);c<s&&(s=c,r=Math.cos(l),o=Math.sin(l))}return[r,o]}function qo(i){let t=0,e=0;for(let n=0;n<i.length;n+=2)t+=i[n],e+=i[n+1];return[t/(i.length/2)/10,e/(i.length/2)/10]}function J2(i,t,e){const n=[];for(let x=0;x<e.length;x+=2)n.push([e[x]/10,e[x+1]/10]);t.metresAt(n[0][0],n[0][1])<t.metresAt(n[n.length-1][0],n[n.length-1][1])&&n.reverse();const s=1.7,r=pc,[o,a]=n[0];let l=o-n[1][0],c=a-n[1][1];const h=Math.hypot(l,c)||1;l/=h,c/=h;let u=0;for(;u<30&&t.yAt(o+l*u,a+c*u)<r-.25;)u+=1.5;const d=Math.max(t.yAt(o+l*u,a+c*u),r-1.2),f=Math.atan2(-l,-c);i.frame(o+l*u,0,a+c*u,f),i.quad(-s,d+.05,0,s,d+.05,0,s,r,u,-s,r,u,Ke),i.quad(-s,d-1.2,0,-s,r-.4,u,-s,r,u,-s,d+.05,0,Oe),i.quad(s,d-1.2,0,s,d+.05,0,s,r,u,s,r-.4,u,Oe);for(let x=0;x<n.length-1;x++){const[v,L]=n[x],[_,y]=n[x+1],S=Math.hypot(_-v,y-L),E=Math.atan2(_-v,y-L);i.frame(v,r,L,E);const T=Math.ceil(S/1.2);for(let R=0;R<T;R++){const O=R/T*S,A=(R+1)/T*S;i.box(-s,-.14,O,s,0,A,Wt(Ke,.9+R*7%5*.04),void 0,Oe)}i.box(-s+.25,-.5,0,-s+.5,-.14,S,Oe,null),i.box(s-.5,-.5,0,s-.25,-.14,S,Oe,null);const C=Math.max(1,Math.round(S/3.6));for(let R=0;R<=C;R++){const O=R/C*S;for(const A of[-1,1]){const U=A*(s-.12),N=t.yAt(i.wx(U,O),i.wz(U,O));i.cyl(U,N-r-.6,O,.17,.15,r-N+.6+1.1,6,Oe,Wt(Ke,.8))}i.box(-s,-.78,O-.12,s,-.5,O+.12,Oe),i.quad(-s+.1,-2.6,O,s-.1,-.8,O,s-.1,-.6,O,-s+.1,-2.4,O,Wt(Oe,.9))}for(const R of[-1,1]){const O=R*(s-.12);i.box(O-.05,1.02,0,O+.05,1.1,S,Ke,void 0,Oe),i.box(O-.03,.52,0,O+.03,.58,S,Ke,void 0,Oe)}i.box(-s,-.14,-s,s,0,.01,Ke,void 0,Oe)}const[p,M]=n[n.length-1],[m,g]=n[n.length-2],w=Math.atan2(p-m,M-g);i.frame(p,r,M,w),i.box(-3.2,-.14,0,3.2,0,5.2,Wt(Ke,.96),void 0,Oe);for(const[x,v]of[[-3.05,.2],[3.05,.2],[-3.05,5],[3.05,5],[0,5]]){const L=t.yAt(i.wx(x,v),i.wz(x,v));i.cyl(x,L-r-.6,v,.19,.17,r-L+.6+(x===0?0:1.1),6,Oe,Wt(Ke,.8))}i.box(-3.1,1.02,4.9,3.1,1.1,5,Ke,void 0,Oe),i.box(-3.1,1.02,0,-3,1.1,5,Ke,void 0,Oe),i.box(3,1.02,0,3.1,1.1,5,Ke,void 0,Oe),i.cyl(2.6,0,4.5,.07,.05,4.6,5,Le),i.blob(2.6,4.75,4.5,.28,.2,.28,6,3,F(16773320),void 0,1.6),i.box(-.35,-3.6,5.22,-.3,.9,5.28,Le,null),i.box(.3,-3.6,5.22,.35,.9,5.28,Le,null);for(let x=-3.3;x<.6;x+=.42)i.box(-.3,x,5.22,.3,x+.05,5.28,Le);return i.frame(),{head:new K(p,r,M),points:n}}function $2(i,t,e,n){const[s,r]=Bd(t,e,n,25),o=Math.atan2(s,r);i.frame(e,0,n,o);const a=4.2,l=-8,c=[];for(let p=l;p<=46;p+=3){const M=t.yAt(i.wx(0,p),i.wz(0,p));if(c.push([p,M]),M<-1.6*mn)break}const h=c[0][1]+.12,u=Math.min(c[c.length-1][1]+.25,-.9*mn),d=c[c.length-1][0],f=c.length-1;for(let p=0;p<f;p++){const M=l+(d-l)*p/f,m=l+(d-l)*(p+1)/f,g=h+(u-h)*p/f,w=h+(u-h)*(p+1)/f;i.quad(-a,g,M,-a,w,m,a,w,m,a,g,M,p%2?ks:Wt(ks,.94));for(const x of[-1,1])i.quad(x*a,g-1.5,M,x*a,w-1.5,m,x*a,w+.15,m,x*a,g+.15,M,Wt(ks,.8))}i.frame()}function t3(i,t,e,n){const[s,r]=Bd(t,e.cx,e.cz,60),o=e.obb;let a=o.heading,l=o.w,c=o.d,h=-1/0;for(let y=0;y<4;y++){const S=o.heading+y*Math.PI/2,E=Math.sin(S)*s+Math.cos(S)*r;E>h&&(h=E,a=S,l=y%2?o.d:o.w,c=y%2?o.w:o.d)}const u=l/2,d=c/2;i.frame(o.cx,e.floorY,o.cz,a);const f=F(13223611),p=F(15394522),M=F(6975604);i.box(-u,-4,-d,u,3.1,d,f,null),i.box(-u,3.1,-d,u,6.1,d,p,null),n.polygons.push(qn(i,-u,-d,u,d));const m=Math.max(2,Math.floor(l/5));for(let y=0;y<m;y++){const S=-u+(y+.5)/m*l;i.quad(S-1.7,.05,d+.05,S+1.7,.05,d+.05,S+1.7,2.7,d+.05,S-1.7,2.7,d+.05,y%2?Bs:Gs)}i.quad(-u+.6,3.6,d+.05,u-.6,3.6,d+.05,u-.6,5.7,d+.05,-u+.6,5.7,d+.05,Dr,.9),i.box(-u-.6,2.95,d,u+.6,3.12,d+3.4,ks,Ke,Wt(ks,.8)),i.box(-u-.6,3.12,d+3.32,u+.6,4.15,d+3.4,F(10469580),null);for(const y of[-u-.4,-u/3,u/3,u+.4])Jn(i,n,y,d+3.12,.12,-4,2.95,Le);i.quad(-u-.8,7.5,d+3.8,u+.8,7.5,d+3.8,u+.8,6.2,-d-.6,-u-.8,6.2,-d-.6,M),i.quad(-u,6.1,d,u,6.1,d,u,7.1,d,-u,7.1,d,p),i.quad(u,6.1,d,u,6.1,-d,u,6.3,-d,u,7.1,d,p),i.quad(-u,6.1,-d,-u,6.1,d,-u,7.1,d,-u,6.3,-d,p);const g=u-2.2,w=d-1.8;i.box(g-1.8,6.1,w-1.8,g+1.8,9.2,w+1.8,p,null),i.box(g-1.85,9.2,w-1.85,g+1.85,10.5,w+1.85,Dr,null,null,.7),i.box(g-2.3,10.5,w-2.3,g+2.3,10.72,w+2.3,M),i.cyl(g,10.72,w,.06,.04,5.2,5,Cn),i.quad(g,15.6,w,g+1.9,15.6,w,g+1.9,14.5,w,g,14.5,w,Bs),i.quad(g,14.5,w,g+1.9,14.5,w,g+1.9,13.4,w,g,13.4,w,Gs);for(let y=0;y<4;y++){const S=-u+(y+.5)/4*l;i.quad(S+.9,3.9,-d-.05,S-.9,3.9,-d-.05,S-.9,5.3,-d-.05,S+.9,5.3,-d-.05,Dr,y%2)}let x=d+14;for(;x<160&&t.metresAt(o.cx+s*x,o.cz+r*x)>1.75;)x+=3;const v=o.cx+s*x,L=o.cz+r*x,_=Math.atan2(s,r);i.frame(v,t.yAt(v,L),L,_);for(const y of[-1,1]){const S=y*32,E=t.yAt(i.wx(S,0),i.wz(S,0))-t.yAt(v,L);i.cyl(S,E,0,.05,.04,4.4,5,Cn),i.quad(S,E+4.4,0,S+.95,E+4.4,0,S+.95,E+3.1,0,S,E+3.1,0,Bs),i.quad(S,E+3.1,0,S+.95,E+3.1,0,S+.95,E+1.8,0,S,E+1.8,0,Gs)}for(const[y,S]of[[-1.5,-5.5],[1.5,-5.5],[-1.5,-8.5],[1.5,-8.5]])i.cyl(y,0,S,.04,.04,2.2,4,Le);i.tri(-1.7,2.2,-5.3,1.7,2.2,-5.3,0,3,-7,Bs),i.tri(1.7,2.2,-8.7,-1.7,2.2,-8.7,0,3,-7,Bs),i.tri(1.7,2.2,-5.3,1.7,2.2,-8.7,0,3,-7,Gs),i.tri(-1.7,2.2,-8.7,-1.7,2.2,-5.3,0,3,-7,Gs),i.blob(6,.35,-6,.95,.4,2.1,8,3,F(14238751),F(15755818)),i.box(5.6,.3,-7.9,6.4,.95,-7.5,F(2763308));for(let y=0;y<4;y++)i.box(-7+y*.5,.2,-7.2,-6.85+y*.5,.75,-4.6,y%2?Gs:F(3116992));return i.frame(),{beach:new K(v,t.yAt(v,L),L),seaward:[s,r]}}function Gd(i,t){const e=i.length/2;let n=0;for(let o=0;o<e;o++){const a=(o+1)%e;n+=i[o*2]*i[a*2+1]-i[a*2]*i[o*2+1]}const s=n>0?1:-1,r=[];for(let o=0;o<e;o++){const a=(o+e-1)%e,l=(o+1)%e;let c=i[o*2]-i[a*2],h=i[o*2+1]-i[a*2+1],u=i[l*2]-i[o*2],d=i[l*2+1]-i[o*2+1];const f=Math.hypot(c,h)||1,p=Math.hypot(u,d)||1;c/=f,h/=f,u/=p,d/=p;const M=-h*s,m=c*s;let g=M-d*s,w=m+u*s;const x=Math.hypot(g,w)||1;g/=x,w/=x;const v=t/Math.max(.45,g*M+w*m);r.push(i[o*2]+g*v,i[o*2+1]+w*v)}return r}function e3(i,t,e,n){i.frame(0,e.floorY,0,0);const s=F(11111014),r=F(15328470),o=F(9410458);let a=1/0;for(let u=0;u<e.poly.length;u+=2)a=Math.min(a,t.yAt(e.poly[u],e.poly[u+1]));const l=e.poly.length/2;i.walls(e.poly,a-e.floorY-.3,3.2,s),i.walls(e.poly,3.2,6.2,r),n.polygons.push(e.poly);const c=Gd(e.poly,3.2),h=Gd(e.poly,4.4);for(let u=0;u<l;u++){const d=(u+1)%l;i.quad(e.poly[u*2],6.6,e.poly[u*2+1],e.poly[d*2],6.6,e.poly[d*2+1],c[d*2],6.05,c[d*2+1],c[u*2],6.05,c[u*2+1],o)}if(i.walls(e.poly,6.2,6.6,Wt(r,.92)),i.walls(c,6.05,7.9,Dr,.8),i.cap(c,7.9,Wt(o,1.08)),i.walls(h,7.9,8.3,Wt(o,.9)),i.cap(h,8.3,o),e.street){const u=e.street;i.frame(u.x,e.floorY,u.z,u.heading),i.quad(.6,.3,.06,u.length-.6,.3,.06,u.length-.6,5.6,.06,.6,5.6,.06,Dr,.9),i.box(u.length*.3,3.3,0,u.length*.7,3.5,3.4,F(14263361),void 0,Wt(F(14263361),.8)),Jn(i,n,u.length*.3+.3,3.2,.1,0,3.3,Le),Jn(i,n,u.length*.7-.3,3.2,.1,0,3.3,Le)}i.frame()}function xn(i,t,e,n,s,r=q2){const o=e.length,a=.22,l=s?o:o-1;for(let c=0;c<l;c++){const[h,u]=e[c],[d,f]=e[(c+1)%o];let p=-(f-u),M=d-h;const m=Math.hypot(p,M)||1;p=p/m*n*.5,M=M/m*n*.5;const g=t.yAt(h,u)+a,w=t.yAt(d,f)+a;i.quad(h+p,g,u+M,d+p,w,f+M,d-p,w,f-M,h-p,g,u-M,r)}}function n3(i,t,e,n,s){const r=[];for(let x=0;x<n.length;x+=2)r.push([n[x]/10,n[x+1]/10]);const[o,a]=qo(n);let l=0,c=0,h=0;for(const[x,v]of r)l+=(x-o)**2,c+=(v-a)**2,h+=(x-o)*(v-a);const u=.5*Math.atan2(2*h,l-c),d=Math.cos(u),f=Math.sin(u);let p=0,M=0;for(const[x,v]of r)p=Math.max(p,Math.abs((x-o)*d+(v-a)*f)),M=Math.max(M,Math.abs(-(x-o)*f+(v-a)*d));p-=5,M-=5;const m=(x,v)=>[o+x*d-v*f,a+x*f+v*d],g=[];for(let x=0;x<72;x++){const v=x/72*Math.PI*2;g.push(m(Math.cos(v)*p,Math.sin(v)*M))}xn(t,e,g,.35,!0),xn(t,e,[m(-25,-25),m(25,-25),m(25,25),m(-25,25)],.3,!0);const w=x=>Array.from({length:24},(v,L)=>m(Math.cos(L/24*Math.PI*2)*x,Math.sin(L/24*Math.PI*2)*x));xn(t,e,w(5),.3,!0),xn(t,e,w(1.5),.3,!0);for(const x of[-1,1]){xn(t,e,[m(x*p,-3.2),m(x*(p-9),-3.2),m(x*(p-9),3.2),m(x*p,3.2)],.3,!1);const v=[];for(let L=-8;L<=8;L++){const _=L/8*1.05,y=x*(p-50*Math.cos(_)),S=50*Math.sin(_);(y/p)**2+(S/M)**2<1&&v.push(m(y,S))}v.length>2&&xn(t,e,v,.3,!1);for(const[L,_]of[[-3.2,9.5],[3.2,9.5],[-9.6,6.2],[9.6,6.2]]){const[y,S]=m(x*p,L);i.frame(y,e.yAt(y,S),S,0),i.cyl(0,0,0,.11,.09,_,6,Cn),i.cyl(0,0,0,.2,.2,1.6,6,L*L<12?F(2973608):F(12597806))}}if(s)for(const[x,v]of[[-.62,-1],[.62,-1],[-.62,1],[.62,1]]){const[L,_]=m(x*(p+6),v*(M+9));i.frame(L,e.yAt(L,_),_,Math.atan2(o-L,a-_)),i.cyl(0,0,0,.28,.16,24,6,Le),i.box(-1.7,24,-.2,1.7,25.3,.2,F(4869972)),i.quad(-1.6,24.1,.22,1.6,24.1,.22,1.6,25.2,.22,-1.6,25.2,.22,F(16774876),2.2)}i.frame()}function i3(i,t,e,n,s){const r=[];for(let v=0;v<n.length;v+=2)r.push([n[v]/10,n[v+1]/10]);if(r.length<4)return;if(s==="bowls"){xn(t,e,r,.5,!0,F(15328986));return}const[o,a,l,c]=r,h=Math.hypot(a[0]-o[0],a[1]-o[1])>Math.hypot(l[0]-a[0],l[1]-a[1]),u=h?o:a,d=h?a:l,f=h?l:c,p=h?c:o,M=(v,L)=>{const _=u[0]+(d[0]-u[0])*v,y=u[1]+(d[1]-u[1])*v,S=p[0]+(f[0]-p[0])*v,E=p[1]+(f[1]-p[1])*v;return[_+(S-_)*L,y+(E-y)*L]},m=.14;xn(t,e,[M(0,0),M(1,0),M(1,1),M(0,1)],m,!0),xn(t,e,[M(0,.125),M(1,.125)],m,!1),xn(t,e,[M(0,.875),M(1,.875)],m,!1),xn(t,e,[M(.23,.125),M(.23,.875)],m,!1),xn(t,e,[M(.77,.125),M(.77,.875)],m,!1),xn(t,e,[M(.23,.5),M(.77,.5)],m,!1);const g=M(.5,-.04),w=M(.5,1.04),x=e.yAt(g[0],g[1])+.2;i.frame(0,x,0,0),i.quad(g[0],0,g[1],w[0],0,w[1],w[0],.95,w[1],g[0],.95,g[1],F(2830131)),i.quad(g[0],.95,g[1],w[0],.95,w[1],w[0],1.05,w[1],g[0],1.05,g[1],Cn);for(const v of[g,w])i.cyl(v[0],0,v[1],.06,.06,1.1,5,Le);i.frame()}const Mi=[14826299,15764004,15909424,5025616,3117008,8280002].map(F);function s3(i,t,e,n,s){const[r,o]=qo(e),a=t.yAt(r,o)+.05,l=s()*Math.PI;i.frame(r,a,o,l);const c=(d,f,p,M)=>{for(const[m,g]of[[-.9,-.9],[.9,-.9],[.9,.9],[-.9,.9]])i.cyl(d+m,0,f+g,.07,.07,p+2,5,F(8018492));i.box(d-1,p-.1,f-1,d+1,p,f+1,Ke,void 0,Oe),i.cyl(d,p+2,f,1.5,0,1,4,M)};c(-2.2,0,1.5,Mi[0]),c(2.2,0,2.1,Mi[4]),i.box(-1.2,1.4,-.35,1.2,1.5,.35,Ke),i.quad(3.2,2.1,-.4,6.4,.15,-.4,6.4,.15,.4,3.2,2.1,.4,Mi[2]),i.quad(-3.2,1.5,.4,-5.6,.15,.4,-5.6,.15,-.4,-3.2,1.5,-.4,Mi[1]);const h=0,u=5.2;for(const d of[-2.2,2.2])i.quad(h+d,0,u-1.1,h+d+.08,0,u-1.1,h+d+.08,2.6,u,h+d,2.6,u,Le),i.quad(h+d,0,u+1.1,h+d+.08,0,u+1.1,h+d+.08,2.6,u,h+d,2.6,u,Le);i.box(h-2.25,2.55,u-.05,h+2.25,2.65,u+.05,Mi[3]);for(const d of[-1.1,0,1.1])i.box(h+d-.25,.5,u-.1,h+d+.25,.56,u+.1,F(2763308)),i.box(h+d-.24,.56,u-.01,h+d-.22,2.55,u+.01,Le,null),i.box(h+d+.22,.56,u-.01,h+d+.24,2.55,u+.01,Le,null);if(n){i.cyl(-6.5,0,-5.5,.09,.07,5.2,5,Le);for(let d=0;d<6;d++){const f=d/6*Math.PI*2,p=-6.5+Math.cos(f)*3.2,M=-5.5+Math.sin(f)*3.2;i.quad(p-.04,0,M,p+.04,0,M,-6.46,5.1,-5.5,-6.54,5.1,-5.5,F(3104672))}for(let d=0;d<6;d++){const f=-9+d*3.4,p=Mi[d],M=4.6,m=3.3;i.cyl(f,0,-11,.08,.07,M,5,Le),i.cyl(f+1.7,0,-7.2,.08,.07,m,5,Le),i.tri(f,M,-11,f+3.4,M,-11,f+1.7,m,-7.2,p)}i.cyl(11.399999999999999,0,-11,.08,.07,4.6,5,Le),i.cyl(6.5,.3,5.5,1.3,1.3,.12,10,Mi[5],Mi[2]),i.cyl(6.5,0,5.5,.1,.1,1.1,5,Le);for(let d=0;d<3;d++)i.blob(9.5+d*1.6,.55,-1.5,.3,.3,.55,5,3,Mi[(d*2+1)%6])}i.frame()}function r3(i,t,e){const n=[];for(let u=0;u<e.length;u+=2)n.push([e[u]/10,e[u+1]/10]);const[s,r]=qo(e),o=Math.hypot(n[1][0]-n[0][0],n[1][1]-n[0][1])>Math.hypot(n[2][0]-n[1][0],n[2][1]-n[1][1])?[n[0],n[1]]:[n[1],n[2]],a=Math.atan2(o[1][0]-o[0][0],o[1][1]-o[0][1]),l=Math.hypot(o[1][0]-o[0][0],o[1][1]-o[0][1])/2-1;i.frame(s,t.yAt(s,r)+.1,r,a);const c=F(13092286),h=Wt(c,.88);for(const u of[-1,1]){const d=u*l,f=[[0,0],[1.4,.35],[2.4,1.1],[3,2]];for(let p=0;p<3;p++){const[M,m]=f[p],[g,w]=f[p+1],x=d-u*(3-M),v=d-u*(3-g);u>0?i.quad(-4,m,x,4,m,x,4,w,v,-4,w,v,p%2?c:h):i.quad(4,m,x,-4,m,x,-4,w,v,4,w,v,p%2?c:h)}i.box(-4,0,Math.min(d,d+u*1.2),4,2,Math.max(d,d+u*1.2),h,c)}i.box(-1.5,0,-1.2,1.5,.45,1.2,h,c),i.quad(-1.5,.45,1.2,1.5,.45,1.2,1.5,0,3,-1.5,0,3,c),i.quad(1.5,.45,-1.2,-1.5,.45,-1.2,-1.5,0,-3,1.5,0,-3,c),i.box(3.2,.45,-2.5,3.28,.5,2.5,Le),i.frame()}function o3(i,t){const e=t.obb,n=e.w>=e.d,s=(n?e.w:e.d)/2;i.frame(e.cx,t.floorY,e.cz,e.heading);const r=n?s+1.2:0,o=n?0:s+1.2,a=F(15262418);i.box(r-1.4,-1,o-1.4,r+1.4,t.wallH+4.6,o+1.4,a,null),i.cyl(r,t.wallH+4.6,o,2.1,0,4.2,4,F(5922659)),i.box(r-.07,t.wallH+8.8,o-.07,r+.07,t.wallH+10.6,o+.07,Cn),i.box(r-.5,t.wallH+9.8,o-.07,r+.5,t.wallH+9.95,o+.07,Cn),i.frame()}function a3(i,t,e,n){i.frame(e,t.yAt(e,n),n,.4);const s=46;for(let r=0;r<6;r++){const o=r/6*s,a=1.5-r/6*1.1,l=1.5-(r+1)/6*1.1;i.cyl(0,o,0,a,l,s/6,3,r%2?Cn:Bs)}i.cyl(0,s,0,.08,.05,5,4,Le),i.blob(0,s+5.1,0,.3,.3,.3,5,3,F(16726832),void 0,2.5);for(const[r,o]of[[.3,38],[2.4,35],[4.4,40]])i.cyl(Math.cos(r)*.9,o,Math.sin(r)*.9,.55,.55,.35,8,Cn,Cn);i.box(2.5,0,-1.5,5.5,2.6,1.5,F(13619919),F(9080716)),i.frame()}function l3(i,t,e,n,s,r){const o=s.nearest(e,n,60),a=o?Math.atan2(o.px-e,o.pz-n):0;i.frame(e,t.yAt(e,n)+.1,n,a);const l=F(3116874);for(const[c,h]of[[-6,3.5],[6,3.5],[-6,9.5],[6,9.5]])Jn(i,r,c,h,.2,0,5,Cn);i.box(-8,5,2,8,5.25,11,Cn,F(14277590),F(15921902),.5),i.box(-8.05,5.25,1.95,8.05,5.9,11.05,l,F(14277590));for(const c of[-4,0,4])i.box(c-1.3,0,6.2,c+1.3,.2,6.8,ks),i.box(c-.4,.2,6.25,c+.4,1.7,6.75,Cn,l),r.polygons.push(qn(i,c-.4,6.25,c+.4,6.75));i.frame()}function c3(i,t,e,n,s){for(let r=0;r<3;r++){const o=e+(s()-.5)*16,a=n+(s()-.5)*16;i.frame(o,t.yAt(o,a)+.05,a,s()*Math.PI),i.box(-1,.7,-.4,1,.78,.4,Ke,void 0,Oe),i.box(-1,.4,-.85,1,.46,-.6,Ke,void 0,Oe),i.box(-1,.4,.6,1,.46,.85,Ke,void 0,Oe),i.box(-.75,0,-.7,-.65,.7,.7,Le,null),i.box(.65,0,-.7,.75,.7,.7,Le,null)}i.frame()}function Jo(i,t,e){if(i.roads.onPavement(t,e,.7))return!1;for(const n of i.footprints){if(Math.hypot(t-n.cx,e-n.cz)>Math.hypot(n.obb.w,n.obb.d)/2+1)continue;const s=n.poly;let r=!1;for(let o=0,a=s.length-2;o<s.length;a=o,o+=2)s[o+1]>e!=s[a+1]>e&&t<(s[a]-s[o])*(e-s[o+1])/(s[a+1]-s[o+1])+s[o]&&(r=!r);if(r)return!1}return!0}function h3(i){if(!i.hasDetail)return null;const{town:t,hf:e,roads:n,paths:s}=i,r=new ee,o=Ue(4411),a=[12597547,3108687,15921902,3426654,9268810,14266938,10134443].map(F),l=F(7301730),c=F(3103290),h=[F(13115434),F(15254046)],u=t.houses,d=bd(t),f=[];for(let _=0;_<u.length;_+=sc)u[_+5]!==1&&f.push(u[_]/4,u[_+1]/4);const p=f.length;for(const[_,y]of a2)f.push(_,y);for(let _=0;_<f.length;_+=2){const y=f[_],S=f[_+1];if(!i.isDetail(y,S)||i.isClear(y,S))continue;const E=n.nearest(y,S,45),T=o()<.5?-1:1,C=T*(2.5+o()*2.5),R=Math.floor(o()*a.length),O=o()<.7;if(!E||_<p&&d(y,S))continue;const A=E.cls<=3?6.4:3.6;if(E.dist<A+3)continue;const U=(y-E.px)/E.dist,N=(S-E.pz)/E.dist,P=-N,j=U,z=Math.atan2(U,N),Q=E.px+U*A+P*C,et=E.pz+N*A+j*C;if(!i.isClear(Q,et)&&(r.frame(Q,e.yAt(Q,et),et,z),r.box(-.05,0,-.05,.05,.95,.05,l),r.box(-.17,.95,-.22,.17,1.22,.22,a[R],Wt(a[R],.8)),O)){const X=E.px+U*(A-1.1)+P*(C+T*1.5),q=E.pz+N*(A-1.1)+j*(C+T*1.5);r.frame(X,e.yAt(X,q),q,z),h.forEach((k,J)=>{r.box(J*.72-.28,0,-.33,J*.72+.28,.96,.33,c),r.box(J*.72-.3,.96,-.36,J*.72+.3,1.04,.36,k)})}}const M=F(7034692),m=F(5917242),g=F(2829102),w=F(14276303),x=42,v=new ee;for(const _ of s){if(_.cls>3||_.flags)continue;const y=_.pts.length/3;let S=x*.4,E=null;for(let T=1;T<y;T++){const C=_.pts[T*3-3],R=_.pts[T*3-1],O=_.pts[T*3],A=_.pts[T*3+2],U=Math.hypot(O-C,A-R);if(S+=U,S<x)continue;S=0;const N=(O-C)/(U||1),P=(A-R)/(U||1),j=_.width/2+2.5;let z=O+P*j,Q=A-N*j;if(!Jo(i,z,Q)&&(z=O-P*j,Q=A+N*j,!Jo(i,z,Q))){E=null;continue}if(!i.isDetail(z,Q)||i.isClear(z,Q)||!e.inside(z,Q,20)){E=null;continue}const et=e.yAt(z,Q);v.frame(z,et,Q,Math.atan2(N,P)),v.cyl(0,0,0,.15,.1,9.2,6,M),v.box(-1.15,8.45,-.06,1.15,8.58,.06,m);for(const q of[-.95,0,.95])v.box(q-.04,8.58,-.04,q+.04,8.72,.04,w);const X={x:z,y:et+8.72,z:Q,nx:P,nz:-N};if(E&&Math.hypot(X.x-E.x,X.z-E.z)<x*1.8){v.frame();for(const q of[-.95,0,.95]){const k=E.x+E.nx*q,J=E.z+E.nz*q,it=X.x+X.nx*q,V=X.z+X.nz*q,$=(k+it)/2,dt=(J+V)/2,ft=(E.y+X.y)/2-.5;for(const[ot,gt,At,Rt,Zt,Kt]of[[k,E.y,J,$,ft,dt],[$,ft,dt,it,X.y,V]])v.quad(ot,gt,At,Rt,Zt,Kt,Rt,Zt+.035,Kt,ot,gt+.035,At,g),v.quad(ot,gt,At,Rt,Zt,Kt,Rt+X.nx*.035,Zt,Kt+X.nz*.035,ot+X.nx*.035,gt,At+X.nz*.035,g)}}E=X}}if(!r.vertexCount&&!v.vertexCount)return null;const L=new Jt(r.build(),Rs());if(L.castShadow=!0,L.receiveShadow=!0,L.name="street-detail",v.vertexCount){const _=new Jt(v.build(),Rs());_.castShadow=!1,_.receiveShadow=!0,_.name="power-poles",L.add(_)}return L}function u3(i){const{town:t,hf:e,paths:n}=i,s=120,r=new Map,o=t.houses;for(let C=0;C<o.length;C+=sc){const R=Math.floor(o[C]/4/s)*4096+Math.floor(o[C+1]/4/s)+8390656;r.set(R,(r.get(R)??0)+1)}const[a,l]=En(t.meta,-38.63385,145.7285),c=(C,R)=>(r.get(Math.floor(C/s)*4096+Math.floor(R/s)+2048*4097)??0)>=4||Math.hypot(C-a,R-l)<380,h=[];for(const C of n){if(C.cls>2||C.flags)continue;const R=C.cls===0?48:58,O=C.pts.length/3;let A=R*.5,U=1;for(let N=1;N<O;N++){const P=C.pts[N*3-3],j=C.pts[N*3-1],z=C.pts[N*3],Q=C.pts[N*3+2],et=Math.hypot(z-P,Q-j);if(A+=et,A<R)continue;A=0,U=-U;const X=(z-P)/(et||1),q=(Q-j)/(et||1),k=C.width/2+1.6;let J=z-q*k*U,it=Q+X*k*U,V=U;!Jo(i,J,it)&&(V=-U,J=z-q*k*V,it=Q+X*k*V,!Jo(i,J,it))||!c(J,it)||!e.inside(J,it,20)||i.isClear(J,it)||h.push(J,e.yAt(J,it),it,Math.atan2(q*V,-X*V))}}const u=new ee,d=F(9278358);u.cyl(0,0,0,.11,.07,8.2,5,d),u.box(-.05,8.1,0,.05,8.22,2.2,d),u.box(-.22,8,1.7,.22,8.14,2.5,F(5922659)),u.quad(-.2,7.99,2.48,.2,7.99,2.48,.2,7.99,1.72,-.2,7.99,1.72,F(16773320),3);const f=h.length/4,p=new Pe(u.build(),Rs(),f),M=document.createElement("canvas");M.width=M.height=64;const m=M.getContext("2d"),g=m.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,214,150,0.85)"),g.addColorStop(.45,"rgba(255,196,120,0.32)"),g.addColorStop(1,"rgba(255,180,100,0)"),m.fillStyle=g,m.fillRect(0,0,64,64);const w=new Pl(M);w.colorSpace=ke;const x=new On(34,34);x.rotateX(-Math.PI/2);const v=new pn({map:w,transparent:!0,opacity:0,blending:fa,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-6,polygonOffsetUnits:-12}),L=new Pe(x,v,f);L.renderOrder=3;const _=new qt,y=new vn,S=new K(0,1,0),E=new K(1,1,1),T=new K;for(let C=0;C<f;C++){const R=h[C*4],O=h[C*4+1],A=h[C*4+2],U=h[C*4+3];y.setFromAxisAngle(S,U),p.setMatrixAt(C,_.compose(T.set(R,O,A),y,E));const N=R+Math.sin(U)*2.1,P=A+Math.cos(U)*2.1;L.setMatrixAt(C,_.compose(T.set(N,e.yAt(N,P)+.5,P),y.identity(),E))}return p.castShadow=!1,p.computeBoundingSphere(),L.computeBoundingSphere(),L.onBeforeRender=()=>{v.opacity=zo.value*.9},L.visible=!0,{lights:p,pools:L,poolMat:v}}function d3(i){const{town:t,hf:e,footprints:n,roads:s}=i,r=new $e;r.name="landmarks";const o=new ee,a=new ee,l=Ue(20261111),c={polygons:[],circles:[]},h={group:r,nightMaterials:[],blockers:c};t.piers[0]&&(h.jetty=J2(o,e,t.piers[0]));for(const[E,T]of[[-38.63578,145.73393],[-38.63595,145.73085]]){const[C,R]=En(t.meta,E,T);$2(o,e,C,R)}const u=n.find(E=>E.name==="Inverloch Surf Life Saving Club");u&&(h.surf=t3(o,e,u,c));const d=n.find(E=>E.name==="The Hub");d&&e3(o,e,d,c);for(const E of n)E.kind==="church"&&o3(o,E);let f=0;for(const E of t.pitches)E.s==="australian_football"?n3(o,a,e,E.p,f++===0):E.s==="tennis"||E.s==="bowls"?i3(o,a,e,E.p,E.s):E.s==="skateboard"&&r3(o,e,E.p);const[p,M]=En(t.meta,-38.63529,145.72876);for(const E of t.playgrounds){const[T,C]=qo(E);s3(o,e,E,Math.hypot(T-p,C-M)<60,l)}const[m,g]=En(t.meta,-38.62462,145.71011);a3(o,e,m,g);const[w,x]=En(t.meta,-38.63161,145.72943);l3(o,e,w,x,s,c);for(const[E,T]of[[-38.6358,145.72885],[-38.63447,145.72923],[-38.63545,145.72875]]){const[C,R]=En(t.meta,E,T);c3(o,e,C,R,l)}const v=new Jt(o.build(),Rs());v.castShadow=!0,v.receiveShadow=!0,r.add(v);const L=a.build();L.deleteAttribute("glow");const _=new Jt(L,Is(new pn({vertexColors:!0,side:ye,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-8})));r.add(_);const y=h3(i);y&&r.add(y);const S=u3(i);return r.add(S.lights,S.pools),h.nightMaterials.push(S.poolMat),h}const f3=Qt.lights_fragment_begin.replace("getDirectionalLightInfo( directionalLight, directLight );",`getDirectionalLightInfo( directionalLight, directLight );
    // The atmosphere owns the scene's only directional light.
    directLight.color *= cloudSunlight(vCoastalWorld);`),p3=`
  vec4 coastalPosition = vec4(transformed, 1.0);
  #ifdef USE_BATCHING
    coastalPosition = batchingMatrix * coastalPosition;
  #endif
  #ifdef USE_INSTANCING
    coastalPosition = instanceMatrix * coastalPosition;
  #endif
  vCoastalWorld = (modelMatrix * coastalPosition).xyz;
`,m3=`
uniform vec3 uCoastalColor;
uniform vec3 uInletCenter;
uniform float uCoastalMist;
varying vec3 vCoastalWorld;

// Integrate a compact quadratic density over the ray's chord through the inlet volume.
// The visible surface ends the integration, including when it is the water surface itself.
float inletOpticalDepth(vec3 ray, float distanceToSurface) {
  vec3 inverseRadii = vec3(1.0 / 1350.0, 1.0 / 32.0, 1.0 / 625.0);
  vec3 start = (cameraPosition - uInletCenter) * inverseRadii;
  vec3 delta = ray * inverseRadii;
  float a = dot(delta, delta);
  float center = -dot(start, delta) / a;
  vec3 closest = start + center * delta;
  float radius = 1.0 - dot(closest, closest);
  if (radius <= 0.0) return 0.0;
  float halfChord = sqrt(radius / a);
  float enter = max(90.0 / distanceToSurface, center - halfChord);
  float exit = min(1.0, center + halfChord);
  float width = exit - enter;
  if (width <= 0.0) return 0.0;
  vec3 midpoint = start + (0.5 * (enter + exit)) * delta;
  float meanDensity = max(0.0, 1.0 - dot(midpoint, midpoint) - a * width * width / 12.0);
  return width * distanceToSurface * meanDensity;
}

vec3 coastalLight(vec3 lit) {
  vec3 ray = vCoastalWorld - cameraPosition;
  float d = length(ray);
  float height = max(0.0, 0.5 * (vCoastalWorld.y + cameraPosition.y) - uInletCenter.y);
  float base = 0.20 * smoothstep(130.0, 3800.0, d) * mix(1.0, 0.32, smoothstep(35.0, 750.0, height));
  float mist = 0.0;
  if (uCoastalMist > 0.0 && d > 90.0) {
    mist = 0.38 * (1.0 - exp(-0.0021 * inletOpticalDepth(ray, d)));
  }
  return mix(lit, uCoastalColor, 1.0 - (1.0 - base) * (1.0 - mist));
}
`;class M3{constructor(t,e,n,s,r,o,a){G(this,"prepared",new WeakSet);G(this,"inlet",{value:new K});G(this,"mist");this.color=n,this.clouds=r,this.sunDir=o,this.cloudShadowStrength=a,this.inlet.value.set(t,0,e),this.mist={value:Number(s)}}setMist(t){this.mist.value=Number(t)}setWaterLevel(t){this.inlet.value.y=t}add(t){t.traverse(e=>{const{material:n}=e;if(n)for(const s of Array.isArray(n)?n:[n])this.prepare(s)})}addWater(t){this.prepare(t.material,!0)}prepare(t,e=!1){if(!t.toneMapped||this.prepared.has(t)||t instanceof Ve&&!e)return;this.prepared.add(t);const n=t.onBeforeCompile,s=t.customProgramCacheKey();t.customProgramCacheKey=()=>s+(e?":coastal-water-cloud":":coastal-haze-cloud"),t.onBeforeCompile=(r,o)=>{n.call(t,r,o),r.uniforms.uCoastalColor=this.color,r.uniforms.uInletCenter=this.inlet,r.uniforms.uCoastalMist=this.mist;const a=e||t instanceof zn||t instanceof Lo||t instanceof Gp||t instanceof jp;a&&Object.assign(r.uniforms,this.clouds.uniforms,{uCloudSunDir:this.sunDir,uCloudShadowStrength:this.cloudShadowStrength});const l=(a?od+Nx:"")+m3;e||(r.vertexShader=`varying vec3 vCoastalWorld;
`+r.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
`+p3));const c=e?r.fragmentShader.replace("varying vec3 vW;","").replace("col += uSunColor *",`float sunlight = cloudSunlight(vW);
          col *= mix(1.0, sunlight, 0.22);
          col += uSunColor * sunlight *`):a?r.fragmentShader.replace("#include <lights_fragment_begin>",f3):r.fragmentShader;r.fragmentShader=(e?l.replace(/vCoastalWorld/g,"vW"):l)+c.replace("#include <tonemapping_fragment>",`gl_FragColor.rgb = coastalLight(gl_FragColor.rgb);
#include <tonemapping_fragment>`)},t.needsUpdate=!0}}const jd=330;function es(i,t){let e=Math.imul(i^t,73244475);return e=Math.imul(e^e>>>16,73244475),((e^e>>>16)>>>0)/4294967296}function js(i,t){const e=Math.min(1,Math.max(0,i/t));return e*e*(3-2*e)}class g3{constructor(){G(this,"window",0);G(this,"age",0);G(this,"duration",0);G(this,"rain",0);G(this,"wetness",0);G(this,"cover",.38);G(this,"storm",!1)}update(t){this.window=Math.floor(t/jd);const e=90+48*es(this.window,17);this.duration=60+22*es(this.window,29),this.age=t-this.window*jd-e;const n=this.age-this.duration,s=js(this.age+42,42)*(1-js(n,36));this.storm=this.window%4===0,this.cover=.38+(this.storm?.6:.4)*s;const r=this.storm?.97:.55+.15*es(this.window,41);this.rain=r*js(this.age,9)*(1-js(n+14,14)),this.wetness=js(this.age,23)*(1-js(n,68))}}const mc=[18,45],$o=8;class x3{constructor(t,e,n){G(this,"line");G(this,"vertices",new Float32Array(($o+1)*2*3));G(this,"center",new Ct);G(this,"key");G(this,"previousTime");G(this,"arrival");this.inletX=e,this.inletZ=n;const s=new Ae;s.setAttribute("position",new Ce(this.vertices,3).setUsage(ji));const r=[];for(let o=0;o<$o;o++){const a=2*o;r.push(a,a+1,a+2,a+1,a+3,a+2)}s.setIndex(r),this.line=new Jt(s,new pn({color:15002367,transparent:!0,depthWrite:!1,side:ye})),this.line.material.forceSinglePass=!0,this.line.name="inlet lightning",this.line.visible=!1,t.add(this.line)}shape(t,e){const n=this.inletX+640*(es(t,3)-.5),s=this.inletZ+490*(es(t,13)-.5);this.center.set(n,s);const r=Math.atan2(e.x-n,e.z-s),o=Math.cos(r),a=-Math.sin(r);for(let l=0;l<=$o;l++){const c=l/$o,h=n+34*c+33*(es(t,60+l)-.5),u=s+18*(es(t,30+l)-.5),d=422-400*c;for(let f=0;f<2;f++){const p=(f?1:-1)*(1.9-c*1.1),M=3*(2*l+f);this.vertices[M]=h+p*o,this.vertices[M+1]=d,this.vertices[M+2]=u+p*a}}this.line.geometry.attributes.position.needsUpdate=!0,this.line.geometry.computeBoundingSphere()}update(t,e,n,s){const r=this.previousTime;this.previousTime=t,this.line.visible=!1;const o=r!==void 0&&t>=r&&t-r<1.5&&!document.hidden;if(o||(this.arrival=void 0),!e.storm||e.age<mc[0])return 0;const a=e.age>=mc[1]?1:0,l=e.age-mc[a],c=e.window*2+a;if(c!==this.key&&(this.key=c,this.shape(c,n),o&&l<.45)){const u=Math.hypot(this.center.x-n.x,110-n.y,this.center.y-n.z);u<6500&&(this.arrival=t-l+Math.max(.35,u/343))}if(this.arrival!==void 0&&t>=this.arrival){this.arrival=void 0;const u=Math.hypot(this.center.x-n.x,this.center.y-n.z);s==null||s(ne.clamp(1-u/7e3,.1,1))}const h=Math.max(0,1-l/.32);return this.line.visible=h>0,this.line.material.opacity=h,h}dispose(){this.line.removeFromParent(),this.line.geometry.dispose(),this.line.material.dispose()}}const Hd="dmFyIE8xPU9iamVjdC5kZWZpbmVQcm9wZXJ0eTt2YXIgUDE9KEIsVSxYKT0+VSBpbiBCP08xKEIsVSx7ZW51bWVyYWJsZTohMCxjb25maWd1cmFibGU6ITAsd3JpdGFibGU6ITAsdmFsdWU6WH0pOkJbVV09WDt2YXIgdj0oQixVLFgpPT5QMShCLHR5cGVvZiBVIT0ic3ltYm9sIj9VKyIiOlUsWCk7KGZ1bmN0aW9uKCl7InVzZSBzdHJpY3QiO2NsYXNzIFV7Y29uc3RydWN0b3IodCxvLGUscixpLGwsYSxjLGg9W10pe3YodGhpcywibngiKTt2KHRoaXMsIm56Iik7dih0aGlzLCJ5Iik7dih0aGlzLCJ4TWluIik7dih0aGlzLCJ6TWluIik7dih0aGlzLCJ4TWF4Iik7dih0aGlzLCJ6TWF4Iik7dih0aGlzLCJkeCIpO3YodGhpcywiZHoiKTt2KHRoaXMsImNlbGxYIik7dih0aGlzLCJjZWxsWiIpO2lmKHRoaXMucmF3PXQsdGhpcy5leHBvc3VyZT1vLHRoaXMudz1lLHRoaXMuaD1yLHRoaXMuc2l6ZVg9aSx0aGlzLnNpemVaPWwsdGhpcy5wYXRjaGVzPWgsdGhpcy5jZWxsWD1pL2UsdGhpcy5jZWxsWj1sL3IsdGhpcy5ueD1NYXRoLmZsb29yKChlLTEpL2EpKzEsdGhpcy5uej1NYXRoLmZsb29yKChyLTEpL2EpKzEsdGhpcy5keD10aGlzLmNlbGxYKmEsdGhpcy5kej10aGlzLmNlbGxaKmEsdGhpcy54TWluPS1pLzIrdGhpcy5jZWxsWC8yLHRoaXMuek1pbj0tbC8yK3RoaXMuY2VsbFovMix0aGlzLnhNYXg9dGhpcy54TWluKyh0aGlzLm54LTEpKnRoaXMuZHgsdGhpcy56TWF4PXRoaXMuek1pbisodGhpcy5uei0xKSp0aGlzLmR6LHRoaXMueT1jPz9uZXcgRmxvYXQzMkFycmF5KHRoaXMubngqdGhpcy5ueiksIWMpZm9yKGxldCBzPTA7czx0aGlzLm56O3MrKylmb3IobGV0IHU9MDt1PHRoaXMubng7dSsrKXRoaXMueVtzKnRoaXMubngrdV09dFtzKmEqZSt1KmFdKjEuNX15QXQodCxvKXtmb3IoY29uc3QgZSBvZiB0aGlzLnBhdGNoZXMpaWYodD49ZS54TWluJiZ0PD1lLnhNYXgmJm8+PWUuek1pbiYmbzw9ZS56TWF4KXJldHVybiBYKGUsdCxvKTtyZXR1cm4gdGhpcy5iYXNlWUF0KHQsbyl9YmFzZVlBdCh0LG8pe3JldHVybiBYKHRoaXMsdCxvKX1wYXRjaE92ZXJsYXBzKHQsbyxlLHIpe3JldHVybiB0aGlzLnBhdGNoZXMuc29tZShpPT50PGkueE1heCYmZT5pLnhNaW4mJm88aS56TWF4JiZyPmkuek1pbil9YmlsaW5lYXIodCxvLGUpe2xldCByPShvK3RoaXMuc2l6ZVgvMikvdGhpcy5jZWxsWC0uNSxpPShlK3RoaXMuc2l6ZVovMikvdGhpcy5jZWxsWi0uNTtyPDA/cj0wOnI+dGhpcy53LTEuMDAwMSYmKHI9dGhpcy53LTEuMDAwMSksaTwwP2k9MDppPnRoaXMuaC0xLjAwMDEmJihpPXRoaXMuaC0xLjAwMDEpO2NvbnN0IGw9cnwwLGE9aXwwLGM9ci1sLGg9aS1hLHM9YSp0aGlzLncrbDtyZXR1cm4odFtzXSooMS1jKSt0W3MrMV0qYykqKDEtaCkrKHRbcyt0aGlzLnddKigxLWMpK3Rbcyt0aGlzLncrMV0qYykqaH1tZXRyZXNBdCh0LG8pe3JldHVybiB0aGlzLmJpbGluZWFyKHRoaXMucmF3LHQsbyl9ZXhwb3N1cmVBdCh0LG8pe3JldHVybiB0aGlzLmJpbGluZWFyKHRoaXMuZXhwb3N1cmUsdCxvKX1pbnNpZGUodCxvLGU9MCl7cmV0dXJuIHQ+dGhpcy54TWluK2UmJnQ8dGhpcy54TWF4LWUmJm8+dGhpcy56TWluK2UmJm88dGhpcy56TWF4LWV9fWZ1bmN0aW9uIFgobix0LG8pe2xldCBlPSh0LW4ueE1pbikvbi5keCxyPShvLW4uek1pbikvbi5kejtlPDA/ZT0wOmU+bi5ueC0xJiYoZT1uLm54LTEpLHI8MD9yPTA6cj5uLm56LTEmJihyPW4ubnotMSk7Y29uc3QgaT1NYXRoLm1pbihlfDAsbi5ueC0yKSxsPU1hdGgubWluKHJ8MCxuLm56LTIpLGE9ZS1pLGM9ci1sLGg9bCpuLm54K2kscz1uLnlbaF0sdT1uLnlbaCsxXSx6PW4ueVtoK24ubnhdLGY9bi55W2grbi5ueCsxXTtyZXR1cm4gYStjPD0xP3MrKHUtcykqYSsoei1zKSpjOmYrKHotZikqKDEtYSkrKHUtZikqKDEtYyl9Y29uc3QgajE9W3tlbmRzOls0MDAxMywyNzQzOSwyNzYwMiwyMDQ4OV0sdGllOjI0LGFuY2hvcnM6W1sxMjgwLDExLjhdLFsxMzAwLDEwLjhdLFsxMzIwLDkuOThdLFsxMzMwLDkuODFdLFsxMzQwLDkuNjddLFsxMzUwLDkuOTNdLFsxMzY1LDEwLjE3XSxbMTM4MCwxMC41NV0sWzE0MDAsMTAuNzddXX0se2VuZHM6Wy00NzQzLC00MDMsLTI3NzIsLTEyMl0sdGllOjEyLGFuY2hvcnM6W1s1OSwyNC42Ml0sWzc0LDIyLjYzXSxbODksMTkuNjldLFsxMDAsMTcuN10sWzExMCwxNS45NV0sWzEyMCwxNC4xOV0sWzEzMiwxMi4wN10sWzE0NCwxMC4yM11dfSx7ZW5kczpbLTMwMjE0LDExOTY4LC00MDAxMywyMTA5NV0sdGllOjI1LGFuY2hvcnM6W1sxMDgwLDUuMTRdLFsxMTAwLDUuMl0sWzExMjAsNS41N10sWzExMzUsNi42NV0sWzExNTAsOC42MV0sWzExNTUsOS4yNF0sWzExNjUsMTAuMzVdLFsxMTc1LDExLjY1XSxbMTE5MiwxNV0sWzEyMTAsMTguNF0sWzEyMzUsMjAuNjhdLFsxMjU1LDIxLjYzXV19LHtlbmRzOlstMTc4NTUsNjIxNSwtMTY3MDcsLTIzNzNdLHRpZTo4LGFuY2hvcnM6W1sxODAsMTMuNjVdLFsxOTIsMTZdLFsyMDQsMTguNl0sWzIyMCwyMS4wMl0sWzI0NCwyMy41M11dfSx7ZW5kczpbLTI4MDMyLDY3MjcsLTI0Mjc4LDgxMTddLHRpZTo3LGFuY2hvcnM6W1s4LDExLjcyXSxbMTQsMTEuNTFdLFsyMywxMC4yOF0sWzMzLDguNDJdLFs0Myw2LjY5XSxbNTIsNS41M11dfSx7ZW5kczpbLTMwMTAzLDExNjQ1LC0zNTAyNywxMTI0NF0sdGllOjEzLGFuY2hvcnM6W1s0MjgsNS44N10sWzQ0Miw3LjA4XSxbNDU3LDEwLjI2XSxbNDc1LDE0LjE4XSxbNDk1LDE3LjY0XSxbNTEwLDE5LjA1XSxbNTI5LDIwLjM4XV19XSxFMT0uMDE1LHIxPTEuNTtmdW5jdGlvbiBvMShuKXtjb25zdCB0PU1hdGgubWF4KDAsTWF0aC5taW4oMSxuKSk7cmV0dXJuIHQqdCooMy0yKnQpfWZ1bmN0aW9uIGsxKG4pe2NvbnN0IHQ9bls1XTtyZXR1cm4gajEuZmluZCgoe2VuZHM6b30pPT5vWzBdPT09dFswXSYmb1sxXT09PXRbMV0mJm9bMl09PT10W3QubGVuZ3RoLTJdJiZvWzNdPT09dFt0Lmxlbmd0aC0xXSl9Y2xhc3MgdjF7Y29uc3RydWN0b3IodCxvKXt2KHRoaXMsInN0YXJ0Iik7dih0aGlzLCJlbmQiKTt2KHRoaXMsIm91dGVyIik7dih0aGlzLCJwb2ludHMiLFtdKTt2KHRoaXMsInNsb3BlcyIpO3YodGhpcywiaGFsZldpZHRoIik7dGhpcy5wcm9maWxlPW8sdGhpcy5oYWxmV2lkdGg9dFszXS8yMCx0aGlzLm91dGVyPXRoaXMuaGFsZldpZHRoK3IxKyh0WzBdPDM/MjA6MTIpO2NvbnN0e2FuY2hvcnM6ZSx0aWU6cn09bzt0aGlzLnN0YXJ0PWVbMF1bMF0tcix0aGlzLmVuZD1lW2UubGVuZ3RoLTFdWzBdK3I7Y29uc3QgaT1lLnNsaWNlKDEpLm1hcCgoW2MsaF0scyk9PihoLWVbc11bMV0pLyhjLWVbc11bMF0pKTt0aGlzLnNsb3Blcz1baVswXV07Zm9yKGxldCBjPTE7YzxpLmxlbmd0aDtjKyspe2NvbnN0IGg9aVtjLTFdLHM9aVtjXTt0aGlzLnNsb3Blcy5wdXNoKGgqcz4wPzIqaCpzLyhoK3MpOjApfXRoaXMuc2xvcGVzLnB1c2goaVtpLmxlbmd0aC0xXSk7Y29uc3QgbD10WzVdO2xldCBhPTA7Zm9yKGxldCBjPTI7YzxsLmxlbmd0aDtjKz0yKXtjb25zdCBoPWxbYy0yXS8xMCxzPWxbYy0xXS8xMCx1PWxbY10vMTAtaCx6PWxbYysxXS8xMC1zLGY9TWF0aC5oeXBvdCh1LHopO2lmKGYmJmErZj49dGhpcy5zdGFydCYmYTw9dGhpcy5lbmQpe2NvbnN0IHg9TWF0aC5tYXgodGhpcy5zdGFydCxhKSxNPU1hdGgubWluKHRoaXMuZW5kLGErZik7Zm9yKGNvbnN0IGQgb2YgdGhpcy5wb2ludHMubGVuZ3RoP1tNXTpbeCxNXSl0aGlzLnBvaW50cy5wdXNoKHt4OmgrdSooZC1hKS9mLHo6cyt6KihkLWEpL2YsczpkfSl9YSs9Zn19d2VpZ2h0KHQpe3JldHVybiBvMShNYXRoLm1pbih0LXRoaXMuc3RhcnQsdGhpcy5lbmQtdCkvdGhpcy5wcm9maWxlLnRpZSl9ZGVja0xpZnQodCxvKXtyZXR1cm4gbysoLjExLW8pKnRoaXMud2VpZ2h0KHQpfWVsZXZhdGlvbih0LG8pe2NvbnN0e2FuY2hvcnM6ZX09dGhpcy5wcm9maWxlO2xldCByPTA7Zm9yKDtyKzI8ZS5sZW5ndGgmJnQ+ZVtyKzFdWzBdOylyKys7Y29uc3RbaSxsXT1lW3JdLFthLGNdPWVbcisxXSxoPWEtaSxzPSh0LWkpL2g7cmV0dXJuKHM8MD9sKyh0LWkpKnRoaXMuc2xvcGVzW3JdOnM+MT9jKyh0LWEpKnRoaXMuc2xvcGVzW3IrMV06bCsoYy1sKSpvMShzKStoKnMqKDEtcykqKCgxLXMpKnRoaXMuc2xvcGVzW3JdLXMqdGhpcy5zbG9wZXNbcisxXSkpLU1hdGguYWJzKG8pKkUxfWdyb3VuZCh0LG8sZSxyLGk9MCl7Y29uc3QgbD10LmJhc2VZQXQobyxlKSxhPXRoaXMud2VpZ2h0KHIpO3JldHVybiBsKyh0aGlzLmVsZXZhdGlvbihyLGkpLWwpKmF9c2hvdWxkZXIodCxvLGUpe2xldCByPXRoaXMub3V0ZXIqKjIsaT0wO2ZvcihsZXQgaD0xO2g8dGhpcy5wb2ludHMubGVuZ3RoO2grKyl7Y29uc3Qgcz10aGlzLnBvaW50c1toLTFdLHU9dGhpcy5wb2ludHNbaF0sej11Lngtcy54LGY9dS56LXMueix4PU1hdGgubWF4KDAsTWF0aC5taW4oMSwoKHQtcy54KSp6KyhvLXMueikqZikvKHoqeitmKmZ8fDEpKSksTT0odC1zLngteCp6KSoqMisoby1zLnoteCpmKSoqMjtNPHImJihyPU0saT1zLnMrKHUucy1zLnMpKngpfWNvbnN0IGw9dGhpcy53ZWlnaHQoaSk7aWYoIWwpcmV0dXJuIGU7Y29uc3QgYT1NYXRoLnNxcnQociksYz1vMSgodGhpcy5vdXRlci1hKS8odGhpcy5vdXRlci10aGlzLmhhbGZXaWR0aC1yMSkpO3JldHVybiBlKyh0aGlzLmVsZXZhdGlvbihpLGEpLWUpKmwqY319ZnVuY3Rpb24gSTEobil7Y29uc3QgdD1rMShuKTtyZXR1cm4gdCYmbmV3IHYxKG4sdCl9ZnVuY3Rpb24gVDEobix0KXtjb25zdCBvPVtdO2Zvcihjb25zdCByIG9mIHQpe2NvbnN0IGk9STEocik7aWYoIWl8fGkucG9pbnRzLmxlbmd0aDwyKWNvbnRpbnVlO2NvbnN0IGw9aS5wb2ludHMubWFwKHM9PnMueCksYT1pLnBvaW50cy5tYXAocz0+cy56KSxjPWkub3V0ZXIsaD17aTA6TWF0aC5tYXgoMCxNYXRoLmZsb29yKChNYXRoLm1pbiguLi5sKS1jLW4ueE1pbikvbi5keCkpLGkxOk1hdGgubWluKG4ubngtMSxNYXRoLmNlaWwoKE1hdGgubWF4KC4uLmwpK2Mtbi54TWluKS9uLmR4KSksajA6TWF0aC5tYXgoMCxNYXRoLmZsb29yKChNYXRoLm1pbiguLi5hKS1jLW4uek1pbikvbi5keikpLGoxOk1hdGgubWluKG4ubnotMSxNYXRoLmNlaWwoKE1hdGgubWF4KC4uLmEpK2Mtbi56TWluKS9uLmR6KSksZ3JhZGVzOltpXX07Zm9yKGxldCBzPTA7czxvLmxlbmd0aDspe2NvbnN0IHU9b1tzXTtpZihoLmkwPj11LmkxfHx1LmkwPj1oLmkxfHxoLmowPj11LmoxfHx1LmowPj1oLmoxKXtzKys7Y29udGludWV9aC5pMD1NYXRoLm1pbihoLmkwLHUuaTApLGguaTE9TWF0aC5tYXgoaC5pMSx1LmkxKSxoLmowPU1hdGgubWluKGguajAsdS5qMCksaC5qMT1NYXRoLm1heChoLmoxLHUuajEpLGguZ3JhZGVzLnB1c2goLi4udS5ncmFkZXMpLG8uc3BsaWNlKHMsMSkscz0wfW8ucHVzaChoKX1jb25zdCBlPU1hdGguY2VpbChNYXRoLm1heChuLmR4LG4uZHopLzMpO3JldHVybiBvLm1hcCgoe2kwOnIsaTE6aSxqMDpsLGoxOmEsZ3JhZGVzOmN9KT0+e2NvbnN0IGg9bi54TWluK3Iqbi5keCxzPW4uek1pbitsKm4uZHosdT1uLnhNaW4raSpuLmR4LHo9bi56TWluK2Eqbi5keixmPShpLXIpKmUrMSx4PShhLWwpKmUrMSxNPW4uZHgvZSxkPW4uZHovZSxBPW5ldyBGbG9hdDMyQXJyYXkoZip4KTtmb3IobGV0IHk9MDt5PHg7eSsrKWZvcihsZXQgYj0wO2I8ZjtiKyspe2NvbnN0IEU9aCtiKk0sVD1zK3kqZCxrPW4uYmFzZVlBdChFLFQpO2xldCBSPWs7aWYoYj4wJiZiPGYtMSYmeT4wJiZ5PHgtMSlmb3IoY29uc3QgWSBvZiBjKVIrPVkuc2hvdWxkZXIoRSxULGspLWs7QVt5KmYrYl09Un1yZXR1cm57aTA6cixpMTppLGowOmwsajE6YSx4TWluOmgsek1pbjpzLHhNYXg6dSx6TWF4Onosbng6Zixuejp4LGR4Ok0sZHo6ZCx5OkF9fSl9Y29uc3QgUjE9Wy05OC42MywtMTM1Ljc0LDMsMSwtMTAyLjMsLTEzNC41NSwzLDEsLTEwMC44NiwtMTM3LjMyLDMsMSwtMTAwLjY0LC0xMzguMSwzLDEsLTEwMC44NiwtMTM4LjM3LDMsMSwtMTAzLjI3LC0xMzcuMTIsMywxLC0xMDQuNjcsLTEzNS44OCwzLDEsLTEwNC4xNCwtMTM2LjY3LDMsMSwtOTkuMzIsLTE0MS4wNCwzLDEsLTk4LjI1LC0xNDMuMTMsMywxLC05Ny45LC0xNDUuNTIsMywxLC05Ni45OSwtMTQ2LjQ2LDMsMSwtOTQuNDYsLTE0Ni43LDMsMSwtOTIuODQsLTE0OS4xNywzLDEsLTk0Ljg0LC0xNDguOTksMywxLC05Mi41NSwtMTQ5LjcsMywxLC05Mi4xMiwtMTUwLjU1LDMsMSwtODkuNzEsLTE1Mi45OCwzLDEsLTkwLjI1LC0xNTQuNSwzLDEsLTg1LjA4LC0xNTguMzYsMywxLC04NS4yOSwtMTU5LjQ5LDMsMSwtODUuMTEsLTE1OS43LDMsMSwtODEuMTIsLTE2Mi40NywzLDEsLTc0LjM2LC0xNjYuMzUsMywxLC03MC4yMiwtMTcwLjIsMywxLC02NS45OSwtMTcxLjYyLDMsMSwtNjIuMTUsLTE3Mi4wNiwzLDEsLTYwLjkxLC0xNzIuNDksMywxLC01My4zMSwtMTc4LjQzLDMsMSwtNTIuODgsLTE3OS4yNSwzLDEsLTUxLjA4LC0xODAuNTMsMywxLC01MS4xOCwtMTgxLjQ1LDMsMSwtNTAuNCwtMTgyLjE3LDMsMSwtNDQuNCwtMTg0LjA3LDMsMSwtMzIuMTIsLTE4OS41NiwzLDEsLTMxLjY5LC0xODkuNTIsMywxLC0yOS42MiwtMTg3LjYyLDMsMSwtMjkuMDksLTE4Ny40NiwzLDEsLTE2LjYzLC0xOTIuNiwzLDEsLTEzLjksLTE4OS43MywzLDEsLTEwLjc5LC0xODcuMTUsMywxLC03LjM4LC0xODYuMDIsMywxLC03LjM5LC0xODUuMTIsMywxLC03LjksLTE4My4zMiwzLDEsLTEwLjc3LC0xODAuMDgsMywxLC05LjkzLC0xNzkuMDksMywxLC0xMC41LC0xNzYuMzQsMywxLC0xMS4wNiwtMTc1LjY5LDMsMSwtOC4yNiwtMTY4LjQ4LDMsMSwtNy42MywtMTY3LjczLDMsMSwtNi41MywtMTY3LjI0LDMsMSwtNi41OSwtMTYwLjAxLDMsMSwtNS4yNSwtMTU4Ljk5LDMsMSwtNy4wNywtMTU4LjE1LDMsMSwtOS4wOSwtMTU0LjEyLDMsMSwtOS40MiwtMTUzLjk0LDMsMSwtOS41MywtMTQ5LjAyLDMsMSwtOS45OSwtMTQ1LjU4LDMsMSwtOC4xOCwtMTQzLjQyLDMsMSwtMy42LC0xNDguNzgsMywxLC0zLjM5LC0xNDguNzYsMywxLC0zLjQsLTE1MC4zNiwzLDEsLS4xMSwtMTU2LjE2LDMsMSwxLjIzLC0xNTguMzQsMywxLDIuNjYsLTE1OS4zNSwzLDEsMy4zNiwtMTY0LjA1LDMsMSwzLjk2LC0xNjUuNjgsMywxLDUuMTUsLTE2NS45NiwzLDEsNy4xMywtMTY2LDMsMSwxMS40MSwtMTY1LjYzLDMsMSwxMS42NywtMTYzLjg5LDMsMSwxMi40NywtMTYyLjE3LDMsMSwxNy45OCwtMTYwLjg4LDMsMSwyOS44MywtMTY0LjE0LDMsMSwzMS4xOSwtMTY0LjgzLDMsMSwzNS4yMywtMTY1LjQxLDMsMSwzNS4wOCwtMTY2LjQ2LDMsMSwzNi4yNCwtMTcwLjczLDMsMSwzNS45NiwtMTczLjk2LDMsMSwzNi45NSwtMTc2LjQzLDMsMSwzNS4wOSwtMTc3LjM5LDMsMSwyOS4zMSwtMTc5LjU3LDMsMSwyOS4zLC0xNzkuMzIsMywxLDI0LjcsLTE3OS4yNSwzLDEsMjMuOTUsLTE4MC41MywzLDEsMjMuMzQsLTE4Mi42MiwzLDEsMjMuNDUsLTE4MywzLDEsMjQuNzMsLTE4My4zMSwzLDEsMzEuMzEsLTE4My42LDMsMSwzMy4wNiwtMTg0LjYsMywxLDM0LjU2LC0xODYuNTQsMywxLDM5Ljc3LC0xOTQuNTIsMywxLDM5Ljk2LC0xOTQuNDYsMywxLDM5Ljg3LC0xOTQuNjYsMywxLDQ0LjE5LC0xOTguODQsMywxLDQ0LjUzLC0xOTkuOTgsMywxLDQ0LjI0LC0yMDAuNDcsMywxLDQxLjQzLC0yMDEuOTIsMywxLDM2LjQxLC0yMDMuNTgsMywxLDM1LjQ2LC0yMDQuMjgsMywxLDM1LjkxLC0yMDQuNjYsMywxLDQwLjY3LC0yMDUuMjUsMywxLDUxLjU0LC0yMDIuMjQsMywxLDU4LjEyLC0xOTkuMjcsMywxLDYwLjQxLC0xOTcuOTEsMywxLDY0LjM3LC0xOTMuNSwzLDEsNjguMjUsLTE5Mi44OCwzLDEsNzAuOTcsLTE5MS4zMywzLDEsNzIuNjYsLTE5MC4yMywzLDEsNzkuNTUsLTE4NC4yNywzLDEsODAuNSwtMTgyLjcyLDMsMSw4MS41NCwtMTgzLjI5LDMsMSw4NS44MiwtMTgwLjA3LDMsMSwtNTIuMjQsLTE4MS40MSwzLjIsMSwtNTEuODgsLTE4MS40OCwzLjIsMSwtNTAuMDEsLTE4My4xOCwzLjIsMSwtNDQuNDEsLTE4NC45MiwzLjIsMSwtMzYuMjIsLTE4OC40OCwzLjIsMSwtMzQuNjMsLTE4OS42NSwzLjIsMSwtMzIuMTQsLTE5MC42MSwzLjIsMSwtMjkuOTIsLTE5MS4yNiwzLjIsMSwtMjguNDgsLTE4OS45OSwzLjIsMSwtMjguMSwtMTg5Ljk5LDMuMiwxLC0xOC43OCwtMTkzLjk2LDMuMiwxLC0xNS43NCwtMTk0LjQ3LDMuMiwxLC0xMS41NSwtMTk2LjEyLDMuMiwxLC05LjY3LC0xOTQuMTQsMy4yLDEsLTIuMjgsLTE5MS4yNCwzLjIsMSwtMy44OSwtMTgyLjg4LDMuMiwxLC00LjYzLC0xODIuMDYsMy4yLDEsLTIsLTE3OS4xNiwzLjIsMSwtMi4xNCwtMTc4LjY2LDMuMiwxLC00LjA3LC0xNzYuNTcsMy4yLDEsLTQuMzksLTE3NS44MSwzLjIsMSwtMi44NSwtMTcxLjY2LDMuMiwxLC0uMzEsLTE3MC45NywzLjIsMSw2LjQ0LC0xNzUuOTcsMy4yLDEsNi4xMywtMTc3LjM5LDMuMiwxLDQuMjEsLTE3OS4zOCwzLjIsMSw1Ljc1LC0xODIuMjcsMy4yLDEsNS43MSwtMTgyLjc5LDMuMiwxLDQuOTQsLTE4My45OCwzLjIsMSwxLjQxLC0xODguMDcsMy4yLDEsLjg2LC0xODguOTksMy4yLDEsLjgsLTE4OS41NywzLjIsMSwxLjE3LC0xODkuNzIsMy4yLDEsMi4yLC0xODkuNTUsMy4yLDEsOC4wOSwtMTg2Ljk2LDMuMiwxLDkuMzYsLTE4Ni43MywzLjIsMSwxMS4xLC0xODcuOTQsMy4yLDEsMTMuMzgsLTE5MC4xLDMuMiwxLDE0Ljc5LC0xOTMuMDUsMy4yLDEsMTYuMzEsLTE5NC41MiwzLjIsMSwxOS40NywtMTk3LjIsMy4yLDEsMjMuODIsLTE5OS4xNywzLjIsMSwyNS42LC0yMDMuNzIsMy4yLDEsMjYuMiwtMjA0LjcsMy4yLDEsMjcuNzgsLTIwNC45MywzLjIsMSwzMy4zMSwtMjA0Ljc5LDMuMiwxLDQxLjE3LC0yMDYuMTksMy4yLDEsNTEuOCwtMjAzLjMzLDMuMiwxLDU4LjMsLTIwMC40MiwzLjIsMSw2Ni4yMiwtMTk1LjczLDMuMiwxLDY2LjcyLC0xOTUuMTgsMy4yLDEsNjcuMTgsLTE5NS4xMiwzLjIsMSw3My43OCwtMTkxLjIsMy4yLDEsNzguOTEsLTE4Ni45LDMuMiwxLDc5LjU0LC0xODcuMTEsMy4yLDEsODEuNzgsLTE4NS4zNywzLjIsMSw4My4zLC0xODUuMDksMy4yLDEsODMuNSwtMTg0LjY2LDMuMiwxLDg1LjgyLC0xODMuMDMsMy4yLDEsODUuODIsLTE4NS43MiwzLjQsMSw4NS40MiwtMTg2LjEyLDMuNCwxLDgyLjE4LC0xODYuNzUsMy40LDEsNzUuNzYsLTE5MS42MywzLjQsMSw1OS45MSwtMjAwLjQ3LDMuNCwxLDU4LjI2LC0yMDEuNjksMy40LDEsNTIuMDMsLTIwNC40MywzLjQsMSw0MS45NywtMjA3LjEzLDMuNCwxLDMyLjk1LC0yMDUuNzYsMy40LDEsMTcuOTUsLTIwNS41OCwzLjQsMSwxNS4wNywtMjAzLjExLDMuNCwxLDkuMzUsLTE5NC40NywzLjQsMSw3LjgxLC0xOTUuMDUsMy40LDEsLS42MSwtMTk0Ljk5LDMuNCwxLC02LC0xOTguNjcsMy40LDEsLTguMDUsLTE5OC41NiwzLjQsMSwtMTYuMDEsLTE5NS40MiwzLjQsMSwtMjMuNzgsLTE5NC4wNywzLjQsMSwtMjcuMjYsLTE5Mi40OSwzLjQsMSwtMjguMDQsLTE5Mi45MywzLjQsMSwtMzQuNTYsLTE5MC43NCwzLjQsMSwtMzYuNTUsLTE4OS4yLDMuNCwxLC00MS40OCwtMTg3LDMuNCwxLC00NC40MiwtMTg1Ljc1LDMuNCwxLC00OS42OSwtMTg0LjE3LDMuNCwxLC01Mi4wMSwtMTgyLjA5LDMuNCwxLC01Mi44OSwtMTgxLjkyLDMuNCwxLDE2LjQ4LC0yMDYuODgsMy42LDEsMTUuODgsLTIwNiwzLjYsMSwxMy4xNSwtMjA0LjM2LDMuNiwxLDEzLjEzLC0yMDMuOTgsMy42LDEsOC42LC0xOTcuMTQsMy42LDEsNC4yNywtMTk4LjcsMy42LDEsLjgzLC0xOTguNjgsMy42LDEsLTEuNCwtMjAwLjE5LDMuNiwxLC03LjMxLC0xOTkuNTksMy42LDEsLTcuOCwtMTk5Ljc2LDMuNiwxLC0xNi4zNywtMTk2LjMzLDMuNiwxLC0yNC4zNSwtMTk1LjExLDMuNiwxLC0yNC44MSwtMTk0Ljc1LDMuNiwxLC0yNy4zOSwtMTk0LjE4LDMuNiwxLC0zNC44NCwtMTkxLjY3LDMuNiwxLC0zNy43MiwtMTg5LjUxLDMuNiwxLC00NC40MywtMTg2LjYsMy42LDEsLTQ5LjE5LC0xODUuMjQsMy42LDEsLTUyLjEyLC0xODIuNzIsMy42LDEsLTUzLjUyLC0xODIuNDQsMy42LDEsMTYuNDQsLTIwNy40NCwzLjgsMSwxNS43OSwtMjA3LjM4LDMuOCwxLDE1LjQyLC0yMDYuNjIsMy44LDEsOS41OSwtMjAzLjEzLDMuOCwxLDkuNSwtMjAyLjMsMy44LDEsNy44MywtMTk5LjgxLDMuOCwxLDYuNywtMTk5Ljk4LDMuOCwxLDMuNTQsLTIwMS4yMiwzLjgsMSwzLjM0LC0yMDEuMzIsMy44LDEsMy4zNSwtMjAxLjcyLDMuOCwxLC02Ljc2LC0yMDAuNjYsMy44LDEsLTcuNTYsLTIwMC45NCwzLjgsMSwtOSwtMjAwLjEyLDMuOCwxLC0xNi43NywtMTk3LjI0LDMuOCwxLC0yMy4zLC0xOTYuMTIsMy44LDEsLTI0LjUsLTE5Ni4yNCwzLjgsMSwtMjUuMzcsLTE5NS41MSwzLjgsMSwtMjguNjQsLTE5NC43OCwzLjgsMSwtMzQuOCwtMTkyLjc0LDMuOCwxLC0zNS43NiwtMTkyLjMzLDMuOCwxLC0zOC41NSwtMTkwLDMuOCwxLC00NC40NCwtMTg3LjQ0LDMuOCwxLC00OC44NCwtMTg2LjI0LDMuOCwxLC01Mi4yMiwtMTgzLjM1LDMuOCwxLC01NC4xNywtMTgyLjk2LDMuOCwxLDE2LjQxLC0yMDgsNCwxLDE1LjI4LC0yMDcuODksNCwxLDE0Ljk2LC0yMDcuMjYsNCwxLDcuODgsLTIwMy4wNSw0LDEsNi4wMiwtMjAzLjIxLDQsMSwxLjk5LC0yMDIuOTcsNCwxLDEuMDYsLTIwMi40Nyw0LDEsLTYuMjUsLTIwMS43Miw0LDEsLTcuMywtMjAyLjE0LDQsMSwtOS4zNCwtMjAwLjk2LDQsMSwtMTAuNTEsLTIwMC43Miw0LDEsLTE3LjEsLTE5OC4xNiw0LDEsLTIyLjc0LC0xOTcuMTgsNCwxLC0yNC42OSwtMTk3LjM2LDQsMSwtMjUuODYsLTE5Ni4zMSw0LDEsLTI5Ljc1LC0xOTUuNDMsNCwxLC0zNS45OCwtMTkzLjMxLDQsMSwtMzkuMzcsLTE5MC40Nyw0LDEsLTQ0LjQ1LC0xODguMjcsNCwxLC00OC4zNSwtMTg3LjMxLDQsMSwtNTIuNCwtMTgzLjkzLDQsMSwtNTQuODEsLTE4My40OCw0LDEsMTYuMzcsLTIwOC41NSw0LjIsMSwxNC43NSwtMjA4LjQsNC4yLDEsMTQuNTEsLTIwNy44OSw0LjIsMSwxNC4xOCwtMjA3LjkxLDQuMiwxLDguNjEsLTIwNC40OSw0LjIsMSw1LjkyLC0yMDQuNTgsNC4yLDEsMi4wMywtMjA0LjMxLDQuMiwxLC40NywtMjAzLjQzLDQuMiwxLC01LjA0LC0yMDIuODMsNC4yLDEsLTUuODYsLTIwMi44LDQuMiwxLC03LjA3LC0yMDMuMzIsNC4yLDEsLTkuNjUsLTIwMS44Myw0LjIsMSwtMTEuMTgsLTIwMS41LDQuMiwxLC0xNy40NCwtMTk5LjA4LDQuMiwxLC0yMi4yLC0xOTguMjUsNC4yLDEsLTI0Ljg2LC0xOTguNDksNC4yLDEsLTI2LjQ4LC0xOTcuMDUsNC4yLDEsLTMxLjA3LC0xOTYuMDEsNC4yLDEsLTM2LjI3LC0xOTQuMjUsNC4yLDEsLTQwLjIsLTE5MC45Niw0LjIsMSwtNDQuNDYsLTE4OS4xMiw0LjIsMSwtNDguMDEsLTE4OC4zLDQuMiwxLC01Mi41MiwtMTg0LjU1LDQuMiwxLC01NS40NSwtMTg0LDQuMiwxLDE2LjM0LC0yMDkuMTEsNC40LDEsMTQuMjMsLTIwOC45MSw0LjQsMSwxNC4wNSwtMjA4LjUzLDQuNCwxLDEzLjY0LC0yMDguNTQsNC40LDEsOS4zNCwtMjA1Ljk0LDQuNCwxLDUuNzMsLTIwNS45NSw0LjQsMSwyLjE1LC0yMDUuNjUsNC40LDEsLS4xMywtMjA0LjM4LDQuNCwxLC0zLjgyLC0yMDMuOTUsNC40LDEsLTUuMzUsLTIwMy44Nyw0LjQsMSwtNi44MywtMjA0LjUxLDQuNCwxLC0xMC4wMiwtMjAyLjY3LDQuNCwxLC0xMS44OSwtMjAyLjI3LDQuNCwxLC0xNy44MSwtMjAwLDQuNCwxLC0yMS43LC0xOTkuMzIsNC40LDEsLTI1LjAzLC0xOTkuNjEsNC40LDEsLTI3LjA0LC0xOTcuODIsNC40LDEsLTMyLjMzLC0xOTYuNjEsNC40LDEsLTM2LjYyLC0xOTUuMTYsNC40LDEsLTQwLjg5LC0xOTEuNTIsNC40LDEsLTQ0LjQ3LC0xODkuOTUsNC40LDEsLTQ3LjY3LC0xODkuMyw0LjQsMSwtNTIuNjUsLTE4NS4xNiw0LjQsMSwtNTYuMDksLTE4NC41Miw0LjQsMSwxNi4zMSwtMjA5LjY3LDQuNiwxLDEzLjcsLTIwOS40Miw0LjYsMSwxMy42LC0yMDkuMTYsNC42LDEsMTMuMDksLTIwOS4xOCw0LjYsMSwxMC4yNCwtMjA3LjQyLDQuNiwxLDUuNjQsLTIwNy4zMiw0LjYsMSwyLjE4LC0yMDYuOTcsNC42LDEsLS44OSwtMjA1LjMsNC42LDEsLTQuNzUsLTIwNC45Myw0LjYsMSwtNi41NiwtMjA1LjcsNC42LDEsLTEwLjM3LC0yMDMuNTEsNC42LDEsLTEyLjU0LC0yMDMuMDYsNC42LDEsLTE4LjQ3LC0yMDAuODUsNC42LDEsLTIxLjIxLC0yMDAuMzgsNC42LDEsLTI1LjIsLTIwMC43NCw0LjYsMSwtMjcuNjUsLTE5OC41Nyw0LjYsMSwtMzMuNTYsLTE5Ny4yMyw0LjYsMSwtMzcuMDEsLTE5Ni4wNSw0LjYsMSwtNDEuODYsLTE5MS45Miw0LjYsMSwtNDQuNDgsLTE5MC43OSw0LjYsMSwtNDcuNTYsLTE5MC4xLDQuNiwxLC01Mi43OCwtMTg1Ljc4LDQuNiwxLC01Ni43MywtMTg1LjAyLDQuNiwxLDE2LjI4LC0yMTAuMjMsNC44LDEsMTIuNTUsLTIwOS44MSw0LjgsMSwxMS4wNSwtMjA4Ljg3LDQuOCwxLDUuNDksLTIwOC42OSw0LjgsMSwyLjI4LC0yMDguMzIsNC44LDEsLS4xNywtMjA2Ljg0LDQuOCwxLC0xLjgxLC0yMDYuMiw0LjgsMSwtNC4yMiwtMjA2LDQuOCwxLC02LjM0LC0yMDYuODksNC44LDEsLTEwLjY2LC0yMDQuMzksNC44LDEsLTEzLjI1LC0yMDMuODMsNC44LDEsLTE4Ljg5LC0yMDEuNzUsNC44LDEsLTIwLjc2LC0yMDEuNDUsNC44LDEsLTI1LjM3LC0yMDEuODYsNC44LDEsLTI4LjE5LC0xOTkuMzQsNC44LDEsLTM0LjksLTE5Ny44MSw0LjgsMSwtMzcuMzIsLTE5Ni45OCw0LjgsMSwtNDIuNjgsLTE5Mi40MSw0LjgsMSwtNDcuNzcsLTE5MC42Niw0LjgsMSwtNTIuODgsLTE4Ni40MSw0LjgsMSwtNTcuMzcsLTE4NS41NCw0LjgsMSwxNi4yNCwtMjEwLjc4LDUsMSwxMS44MiwtMjEwLjMyLDUsMSw1LjM1LC0yMTAuMDYsNSwxLDIuNCwtMjA5LjY2LDUsMSwtMS4xOSwtMjA3LjU5LDUsMSwtMi44NiwtMjA3LjEsNSwxLC0zLjgsLTIwNy4xLDUsMSwtNi4xLC0yMDguMDcsNSwxLC0xMS4wNiwtMjA1LjIyLDUsMSwtMTMuOTEsLTIwNC42MSw1LDEsLTE5LjQ2LC0yMDIuNjIsNSwxLC0yMC40OCwtMjAyLjUzLDUsMSwtMjUuNTQsLTIwMi45OCw1LDEsLTI4Ljc1LC0yMDAuMTIsNSwxLC0zNy42OCwtMTk3Ljg4LDUsMSwtNDMuNTIsLTE5Mi45LDUsMSwtNDguMDEsLTE5MS4yLDUsMSwtNTMuMDUsLTE4Nyw1LDEsLTU4LjAxLC0xODYuMDYsNSwxLDE2LjIxLC0yMTEuMzMsNS4yLDEsMTQuOTgsLTIxMS4yMyw1LjIsMSwxNSwtMjExLjUxLDUuMiwxLDEyLjE5LC0yMTEuODMsNS4yLDEsOS40MiwtMjExLjcsNS4yLDEsOC44NSwtMjEyLjE3LDUuMiwxLDMuMzgsLTIxMi43MSw1LjIsMSwzLjI0LC0yMTEuMDksNS4yLDEsMi4wMywtMjExLjExLDUuMiwxLDIuMDgsLTIxMC42OSw1LjIsMSwxLjY1LC0yMTAuMzUsNS4yLDEsLTIuNTMsLTIwOC4yLDUuMiwxLC0zLjE3LC0yMDguMTQsNS4yLDEsLTUuODEsLTIwOS4yNyw1LjIsMSwtMTEuNCwtMjA2LjA2LDUuMiwxLC0xNC42MywtMjA1LjM5LDUuMiwxLC0xOS4yNSwtMjAzLjY2LDUuMiwxLC0yNS43MSwtMjA0LjExLDUuMiwxLC0yOC4wMiwtMjAyLjAzLDUuMiwxLC0zMS4wMywtMjAwLjU2LDUuMiwxLC0zOCwtMTk4LjgxLDUuMiwxLC00NC4zNSwtMTkzLjM4LDUuMiwxLC00OC4yMywtMTkxLjc1LDUuMiwxLC01My4xNywtMTg3LjYyLDUuMiwxLC01OC42NSwtMTg2LjU4LDUuMiwxLC01My45MiwtMTgwLjY2LDMuNCwxLC01NC40NiwtMTc5LjYzLDMuNCwxLC01Ny4xNSwtMTc4LjIxLDMuNCwxLC02Mi41MiwtMTc0LDMuNCwxLC02NS44MSwtMTczLjU0LDMuNCwxLC03NC40MSwtMTcwLjU2LDMuNCwxLC03Ni41NSwtMTY4LjQ3LDMuNCwxLC04MC45MSwtMTY1LjkzLDMuNCwxLC04OC4yMywtMTYwLjc4LDMuNCwxLC04OC4xNywtMTYwLDMuNCwxLC05My41OSwtMTU1Ljg4LDMuNCwxLC05NC45NSwtMTU0LjksMy40LDEsLTk2LjA4LC0xNTQuNjUsMy40LDEsLTk2Ljc0LC0xNTMuOTQsMy40LDEsLTk4Ljg3LC0xNTIuODcsMy40LDEsLTEwMy42OSwtMTQ2LjI2LDMuNCwxLC0xMDguNDIsLTE0My4wNiwzLjQsMSwtMTE1LjE5LC0xNDEuMzgsMy40LDEsLTExNy45NSwtMTM5Ljc4LDMuNCwxLC0xMTkuNTksLTE0MC41NiwzLjQsMSwtMTIwLjA1LC0xNDEuMTMsMy40LDEsLTEyMy4wOSwtMTQzLjQxLDMuNCwxLC0xMjQuMTQsLTE0My43NiwzLjQsMSwtMTI5LjM2LC0xNDEuNTUsMy40LDEsLTEzMC43NSwtMTQxLjU3LDMuNCwxLC0xMzIuMjYsLTE0MC42MiwzLjQsMSwtMTMyLjg5LC0xNDAuNTIsMy40LDEsLTEzMi43MywtMTQwLjIyLDMuNCwxLC0xMzQuMTYsLTEzOS4zNywzLjQsMSwtMTM1LjY5LC0xMzkuNDYsMy40LDEsLTEzNy45MiwtMTM4LjI4LDMuNCwxLC0xNDYuNjksLTEzMC4zLDMuNCwxLC0xNTEuMjEsLTEyNi45NywzLjQsMSwtMTUxLjQyLC0xMjYuMywzLjQsMSwtMTUzLjcsLTEyNC4xOSwzLjQsMSwtMTU1LjIxLC0xMjAuNSwzLjQsMSwtMTU1Ljc0LC0xMTguMTYsMy40LDEsLTE1NywtMTE1LjUxLDMuNCwxLC0xNjAuOTIsLTEwOS42NCwzLjQsMSwtMTYzLjgzLC0xMDYuMTksMy40LDEsLTE2NC45MywtMTA1LjgsMy40LDEsLTUzLjI5LC0xODAuMTgsMy4yLDEsLTUzLjg4LC0xNzkuMDMsMy4yLDEsLTU1LjQxLC0xNzguMjMsMy4yLDEsLTYxLjgsLTE3My4xOCwzLjIsMSwtNjUuODcsLTE3Mi41OSwzLjIsMSwtNzIuMzUsLTE3MC4zNywzLjIsMSwtNzUuNDMsLTE2Ny40MywzLjIsMSwtODAuNzYsLTE2NC4zNywzLjIsMSwtODYuOCwtMTYwLjEzLDMuMiwxLC04Ni41OSwtMTU5LjIxLDMuMiwxLC05NC4zNiwtMTUzLjM4LDMuMiwxLC05NC4yNiwtMTUzLjA4LDMuMiwxLC05NS4yNiwtMTUyLjA4LDMuMiwxLC05NS41LC0xNTIuMjIsMy4yLDEsLTk1LjkzLC0xNTEuNzUsMy4yLDEsLTk4LjEzLC0xNTAuNTUsMy4yLDEsLTEwMS4wOSwtMTQ2LjUzLDMuMiwxLC0xMDIuNzIsLTE0NC43NSwzLjIsMSwtMTA5LjM4LC0xNDAuMzUsMy4yLDEsLTExMy41MiwtMTM4LjA4LDMuMiwxLC0xMTkuMiwtMTM0LjQsMy4yLDEsLTEyMC40NiwtMTM0LjE3LDMuMiwxLC0xMjAuODEsLTEzNC42OSwzLjIsMSwtMTI1Ljg3LC0xMzcuMDUsMy4yLDEsLTEyNy40OCwtMTM5LjA0LDMuMiwxLC0xMjguNjIsLTEzOS44NSwzLjIsMSwtMTMwLjIyLC0xMzkuMjEsMy4yLDEsLTEzMS43MSwtMTM5LjIzLDMuMiwxLC0xMzEuNjQsLTEzOC43MSwzLjIsMSwtMTMyLjQ3LC0xMzguMzMsMy4yLDEsLTEzMi43MiwtMTM1LjM0LDMuMiwxLC0xMzMuODksLTEzNS40LDMuMiwxLC0xMzYuOSwtMTM0LjE2LDMuMiwxLC0xMzkuODMsLTEyOS4xNSwzLjIsMSwtMTQzLjI2LC0xMjYuNTIsMy4yLDEsLTE1MC41NSwtMTE4Ljk2LDMuMiwxLC0xNTEuNDYsLTExNi43NSwzLjIsMSwtMTU2LjcsLTEwOS4yNywzLjIsMSwtMTU3Ljk2LC0xMDcuMDEsMy4yLDEsLTE1OS4wNSwtMTA1Ljc5LDMuMiwxLC0xNTkuNDEsLTEwNC42MiwzLjIsMSwtMTYzLjEsLTEwMy41OSwzLjIsMSwtMTYzLjc5LC0xMDMuMDMsMy4yLDEsLTE2NC43NiwtMTAyLjc4LDMuMiwxLC01NC41NiwtMTgxLjE1LDMuNiwxLC01NS4wMywtMTgwLjIzLDMuNiwxLC01OC45MSwtMTc4LjE5LDMuNiwxLC02My4xNCwtMTc0Ljg1LDMuNiwxLC02NS43NSwtMTc0LjUsMy42LDEsLTc2LjMyLC0xNzAuODQsMy42LDEsLTc3Ljc0LC0xNjkuNDcsMy42LDEsLTgwLjM0LC0xNjcuOTcsMy42LDEsLTg5Ljg1LC0xNjEuMjgsMy42LDEsLTg5Ljc1LC0xNjAuOCwzLjYsMSwtOTQuMTcsLTE1Ny40MywzLjYsMSwtOTcuMSwtMTU2LjYyLDMuNiwxLC05Ny41MiwtMTU2LjE2LDMuNiwxLC05OS43MiwtMTU1LjEyLDMuNiwxLC0xMDQuNzUsLTE0Ny44MywzLjYsMSwtMTA1LjMyLC0xNDcuMTgsMy42LDEsLTEwNywtMTQ2LjA2LDMuNiwxLC0xMTEuOTQsLTE0NC44MSwzLjYsMSwtMTE3LjgxLC0xNDYuOCwzLjYsMSwtMTE5LjE3LC0xNDcuNzIsMy42LDEsLTEyOC41LC0xNDMuODksMy42LDEsLTEyOS42MywtMTQzLjksMy42LDEsLTEzMC44MiwtMTQzLjEzLDMuNiwxLC0xMzQuODMsLTE0Mi40NiwzLjYsMSwtMTM3LjA5LC0xNDAuOTQsMy42LDEsLTEzOS4wOCwtMTQwLjE2LDMuNiwxLC0xNDcuMTgsLTEzMy4wMywzLjYsMSwtMTQ4LjIyLC0xMzIuMzYsMy42LDEsLTE0OSwtMTMxLjQyLDMuNiwxLC0xNTEuOTMsLTEyOS4zMSwzLjYsMSwtMTUyLjY3LC0xMjYuODYsMy42LDEsLTE1NC42NiwtMTI0LjksMy42LDEsLTE1Ni40NCwtMTIzLjM0LDMuNiwxLC0xNTcuMywtMTIzLjQ2LDMuNiwxLC0xNTguNTIsLTEyMi41MiwzLjYsMSwtMTYwLjA2LC0xMjAuMywzLjYsMSwtMTYwLjQxLC0xMTguNzMsMy42LDEsLTE2Mi41MywtMTE0LjMsMy42LDEsLTE2NC44OCwtMTExLjEyLDMuNiwxLC01NS4xOSwtMTgxLjY0LDMuOCwxLC01NS42MiwtMTgwLjgyLDMuOCwxLC02MC42NiwtMTc4LjE3LDMuOCwxLC02My43NywtMTc1LjcxLDMuOCwxLC02NS42OCwtMTc1LjQ2LDMuOCwxLC03OC4yMywtMTcxLjEzLDMuOCwxLC05MS4zOCwtMTYxLjg3LDMuOCwxLC05MS4zMSwtMTYxLjU5LDMuOCwxLC05My42MywtMTU5Ljc5LDMuOCwxLC05OC4wNywtMTU4LjYzLDMuOCwxLC0xMDAuNDksLTE1Ny40LDMuOCwxLC0xMDUuMzYsLTE1MC40MiwzLjgsMSwtMTA3LjM5LC0xNTAuMjcsMy44LDEsLTEwNy42NywtMTQ5LjQ3LDMuOCwxLC0xMTMuOTIsLTE1MC42NSwzLjgsMSwtMTE0LjMxLC0xNTEuNDIsMy44LDEsLTExNy4xNSwtMTUxLjAxLDMuOCwxLC0xMTkuNDQsLTE0OS41OCwzLjgsMSwtMTI3LjU1LC0xNDYuMjYsMy44LDEsLTEyOC40OSwtMTQ2LjI0LDMuOCwxLC0xMjkuNDEsLTE0NS42NSwzLjgsMSwtMTMyLjU2LC0xNDUuMTcsMy44LDEsLTEzMy40MSwtMTQ1Ljg3LDMuOCwxLC0xMzcuNDYsLTE0My4xMSwzLjgsMSwtMTQwLjE5LC0xNDIuMDgsMy44LDEsLTE0Ny43OCwtMTM1LjY3LDMuOCwxLC0xNDkuNjYsLTEzNC40OSwzLjgsMSwtMTUxLjM1LC0xMzIuNTMsMy44LDEsLTE1Mi44NCwtMTMxLjQ3LDMuOCwxLC0xNTMuODYsLTEyNy42MSwzLjgsMSwtMTU0LjM2LC0xMjYuODgsMy44LDEsLTE1NSwtMTI2LjM4LDMuOCwxLC0xNTcuMjMsLTEyNi44NCwzLjgsMSwtMTU4LjAzLC0xMjYuNDIsMy44LDEsLTE2MC45NiwtMTI0LjA2LDMuOCwxLC0xNjIuOTksLTEyMS4xOSwzLjgsMSwtMTY0Ljc2LC0xMTkuNTEsMy44LDEsLTU1LjgzLC0xODIuMTIsNCwxLC01Ni4xOSwtMTgxLjQzLDQsMSwtNjIuMzQsLTE3OC4xOSw0LDEsLTY0LjM3LC0xNzYuNTksNCwxLC02NS42MiwtMTc2LjQxLDQsMSwtODAuMDEsLTE3MS42LDQsMSwtOTMuNDUsLTE2MS45NCw0LDEsLTk5LjA2LC0xNjAuNjIsNCwxLC0xMDEuNDIsLTE1OS41Nyw0LDEsLTEwMi40NywtMTU4LjAzLDQsMSwtMTA1LjE2LC0xNTcuNzksNCwxLC0xMTEuODgsLTE1NC40Niw0LDEsLTExNi43NiwtMTUzLjksNCwxLC0xMjAuODMsLTE1MS4wMSw0LDEsLTEyNi44LC0xNDguNTUsNCwxLC0xMzAuMSwtMTQ3Ljg1LDQsMSwtMTMxLjkyLC0xNDkuMzMsNCwxLC0xMzYuNTcsLTE0Ni4xNiw0LDEsLTEzOC43MiwtMTQ1Ljg0LDQsMSwtMTM5Ljg0LC0xNDQuNTIsNCwxLC0xNDEuMzUsLTE0My45Niw0LDEsLTE0OC4zOCwtMTM4LjMyLDQsMSwtMTUxLjE5LC0xMzYuNTQsNCwxLC0xNTMuNzgsLTEzMy4zOSw0LDEsLTE1Ny4yOCwtMTMwLjQ0LDQsMSwtMTU3LjcsLTEzMC4zNyw0LDEsLTE2Mi42MiwtMTI3LjAyLDQsMSwtMTY0Ljc0LC0xMjUuMTYsNCwxLC0xNTUuNjIsLTE0My43NSw0LjIsMSwtMTUyLjY4LC0xNDUuNTcsNC4yLDEsLTE1MC42MywtMTQ3LjI0LDQuMiwxLC0xNDguNzUsLTE0Ny42OCw0LjIsMSwtMTQ3LjQ3LC0xNDcuNjUsNC4yLDEsLTE0My4wMywtMTQ4LjY2LDQuMiwxLC0xNDEuODQsLTE0OS44OSw0LjIsMSwtMTQxLjQ0LC0xNTAuMDMsNC4yLDEsLTEzMy43NSwtMTUxLjM5LDQuMiwxLC0xMzIuNjcsLTE1MS4yNiw0LjIsMSwtMTMwLjQ2LC0xNTIuNzksNC4yLDEsLTEyOS41NywtMTUyLjI4LDQuMiwxLC0xMjcuNjcsLTE1MC41NCw0LjIsMSwtMTI1LjgzLC0xNTAuOTQsNC4yLDEsLTEyMi4zLC0xNTIuNDEsNC4yLDEsLTExNi40MywtMTU2LjMsNC4yLDEsLTExMy4yNSwtMTU2LjU0LDQuMiwxLC0xMTIuMzMsLTE1Ny4xLDQuMiwxLC0xMDguNSwtMTU4LjM1LDQuMiwxLC0xMDIuNzgsLTE2MS4yLDQuMiwxLC05OS45OCwtMTYzLjIxLDQuMiwxLC05NC44NSwtMTYzLjU3LDQuMiwxLC05NC41NiwtMTY0LjM4LDQuMiwxLC05Mi44NywtMTY0LjUsNC4yLDEsLTgwLjc2LC0xNzMuNCw0LjIsMSwtODAuMDEsLTE3My4zOSw0LjIsMSwtNzEuODYsLTE3NS4yMyw0LjIsMSwtNjUuMDMsLTE3Ny40NCw0LjIsMSwtNjQuMTYsLTE3OC4xMiw0LjIsMSwtNTYuODYsLTE4MS45Nyw0LjIsMSwtNTYuNDYsLTE4Mi42MSw0LjIsMSwtNTcuMSwtMTgzLjEsNC40LDEsLTU3LjM0LC0xODIuNjIsNC40LDEsLTY1LjI0LC0xNzguNDUsNC40LDEsLTY1LjgsLTE3OC42LDQuNCwxLC03OS45NiwtMTc1LjIxLDQuNCwxLC04MS41NywtMTc1LjE5LDQuNCwxLC04NC4yOCwtMTcyLjg1LDQuNCwxLC05Mi4xNSwtMTY3LjE5LDQuNCwxLC05Ni4zMywtMTY2Ljg0LDQuNCwxLC05Ni44NCwtMTY1LjEzLDQuNCwxLC05Ny40MSwtMTY0LjgzLDQuNCwxLC05OS42NywtMTY0LjgxLDQuNCwxLC0xMDAuMTgsLTE2Ni4xLDQuNCwxLC0xMDQuMzUsLTE2Mi41OCw0LjQsMSwtMTA3LjUzLC0xNjEuMDgsNC40LDEsLTExNC42OSwtMTU4LjYxLDQuNCwxLC0xMTYuMjUsLTE1OC40Nyw0LjQsMSwtMTIzLjc3LC0xNTMuOCw0LjQsMSwtMTI1LjE1LC0xNTMuMjEsNC40LDEsLTEyNy40NiwtMTU1LjIsNC40LDEsLTEyNy4wOCwtMTU2LjE4LDQuNCwxLC0xMjYuNTQsLTE1Ni42MSw0LjQsMSwtMTI3LjMxLC0xNTcuNDQsNC40LDEsLTEyOC43NSwtMTU4LjMyLDQuNCwxLC0xMjguOTksLTE1OC4yOCw0LjQsMSwtMTI5LjU0LC0xNTYuNDMsNC40LDEsLTEzMS4xMywtMTU2LjUyLDQuNCwxLC0xNDEuMTUsLTE1NC42NCw0LjQsMSwtMTQyLjI3LC0xNTQuNjEsNC40LDEsLTE0NS40NiwtMTU2LjU4LDQuNCwxLC0xNDksLTE1NS45Miw0LjQsMSwtMTUwLjUzLC0xNTUuOTksNC40LDEsLTE1MS4yMywtMTU1LjY0LDQuNCwxLC01Ny43MywtMTgzLjU4LDQuNiwxLC01Ny45MiwtMTgzLjIxLDQuNiwxLC02NC4wMSwtMTgwLjAxLDQuNiwxLC02NC40NCwtMTgwLjU0LDQuNiwxLC02NS4zNSwtMTgwLjk0LDQuNiwxLC02Ni45OCwtMTgwLjgyLDQuNiwxLC03MC41MywtMTc5LjE5LDQuNiwxLC03Mi4zMSwtMTc4LjczLDQuNiwxLC04MC4yNCwtMTc2Ljk2LDQuNiwxLC04Mi4zNiwtMTc2Ljk4LDQuNiwxLC04Ni41NCwtMTczLjM5LDQuNiwxLC05MS40NCwtMTY5Ljg4LDQuNiwxLC05NS4wNCwtMTY5LjM5LDQuNiwxLC05OC4wMywtMTY5LjM0LDQuNiwxLC05OS4xMSwtMTY2LjI4LDQuNiwxLC05OS4zNCwtMTY2LjQzLDQuNiwxLC05OS42NCwtMTY5LjAxLDQuNiwxLC0xMDIuNzcsLTE2Ni4zMiw0LjYsMSwtMTA2Ljg4LC0xNjQuNjcsNC42LDEsLTEwOC4yMSwtMTYzLjQzLDQuNiwxLC0xMTUuODcsLTE2MC44Myw0LjYsMSwtMTE4LjE3LC0xNjIuNjUsNC42LDEsLTExOS41OSwtMTYyLjQ0LDQuNiwxLC0xMjkuODUsLTE2My44NSw0LjYsMSwtMTMxLjUsLTE2My4zNSw0LjYsMSwtMTM3LjQ3LC0xNjAuMjIsNC42LDEsLTE0NC41NiwtMTY0LjY2LDQuNiwxLC0xNDcuNTUsLTE2My4yMSw0LjYsMSwtMTQ4LjE4LC0xNjMuMTYsNC42LDEsLTE0OS41NiwtMTYwLjA5LDQuNiwxLC0xNTAuNjIsLTE2MC41LDQuNiwxLC0xNTAuNTEsLTE2NC40NCw0LjgsMSwtMTQ5Ljg2LC0xNjQuMTUsNC44LDEsLTE0OS4xNiwtMTY1LjksNC44LDEsLTE0Ny4zNCwtMTY2LjA5LDQuOCwxLC0xNDQuNDQsLTE2Ny43NSw0LjgsMSwtMTQzLjM4LC0xNjcuMTksNC44LDEsLTE0Mi40NCwtMTY3LjQsNC44LDEsLTEzOS43NCwtMTY1LjMyLDQuOCwxLC0xMzguMDIsLTE2NS42Nyw0LjgsMSwtMTMyLjEyLC0xNjguNjIsNC44LDEsLTEzMS40NSwtMTY5LjkxLDQuOCwxLC0xMzEuMDgsLTE3MC4wNCw0LjgsMSwtMTI5LjU2LC0xNjkuOTQsNC44LDEsLTEyOS42LC0xNjkuMDEsNC44LDEsLTEyMC4xNSwtMTY3Ljk1LDQuOCwxLC0xMTcuNDgsLTE3MC41Miw0LjgsMSwtMTE1LjAyLC0xNzEuMyw0LjgsMSwtMTEzLjk1LC0xNzAuMzUsNC44LDEsLTExMy41OSwtMTY5LjU0LDQuOCwxLC0xMTUuNSwtMTY3LjA5LDQuOCwxLC0xMTYuNTEsLTE2Ni42LDQuOCwxLC0xMTYuNzgsLTE2NC42LDQuOCwxLC0xMTYuNTEsLTE2NC4zNyw0LjgsMSwtMTE0Ljg4LC0xNjQuMzIsNC44LDEsLTExMy44OCwtMTY0LjcsNC44LDEsLTEwOS43MSwtMTY4LjY1LDQuOCwxLC0xMDUuNzQsLTE2OS40OCw0LjgsMSwtMTAyLjEyLC0xNjkuNzIsNC44LDEsLTEwMC42OCwtMTcxLjAxLDQuOCwxLC05OC43NSwtMTcxLjg4LDQuOCwxLC05NS42NiwtMTcxLjksNC44LDEsLTkwLjYzLC0xNzIuNjEsNC44LDEsLTg4LjQyLC0xNzQuMjIsNC44LDEsLTgzLjA4LC0xNzguNzksNC44LDEsLTgwLjM5LC0xNzguNzQsNC44LDEsLTc1LjU2LC0xNzkuOCw0LjgsMSwtNjkuODgsLTE4Mi40NCw0LjgsMSwtNjcuMjksLTE4My4xNiw0LjgsMSwtNjUuNiwtMTgzLjM0LDQuOCwxLC02NC4yNSwtMTgyLjk0LDQuOCwxLC02My41MywtMTgyLjQ5LDQuOCwxLC02Mi43OCwtMTgxLjU1LDQuOCwxLC01OC41LC0xODMuODIsNC44LDEsLTU4LjM3LC0xODQuMDcsNC44LDEsLTU5LC0xODQuNTYsNSwxLC02MS41NCwtMTgzLjExLDUsMSwtNjIuODgsLTE4NC42Miw1LDEsLTY1LjI1LC0xODUuNjIsNSwxLC02OS4zOSwtMTg1LjI2LDUsMSwtNzIuNjcsLTE4NC4wNCw1LDEsLTc5LjE4LC0xODAuODEsNSwxLC04MC40NiwtMTgwLjUzLDUsMSwtODMuOTgsLTE4MC41NCw1LDEsLTg5LjIsLTE3Ni4wMyw1LDEsLTkxLjg5LC0xNzQuODEsNSwxLC05NS41MSwtMTc0LjI4LDUsMSwtOTYuNjIsLTE3NC44MSw1LDEsLTk4LjgsLTE3NC45LDUsMSwtMTAxLjA3LC0xNzUuNTYsNSwxLC0xMDEuNTQsLTE3NC4xMiw1LDEsLTEwNC4wNSwtMTczLjQ5LDUsMSwtMTA0LjQzLC0xNzMuNTcsNSwxLC0xMDQuMTYsLTE3My4xMiw1LDEsLTEwNC42NSwtMTczLjUxLDUsMSwtMTA0Ljk0LC0xNzMuNDYsNSwxLC0xMDUuOTIsLTE3Mi45MSw1LDEsLTEwNy42NiwtMTc2LjI0LDUsMSwtMTA4LjQsLTE3Ny4xMSw1LDEsLTExMS43NCwtMTc2Ljk3LDUsMSwtMTE0LjU3LC0xNzguMDksNSwxLC0xMTUuNjksLTE3OC4zMSw1LDEsLTEyMi4wOCwtMTc0LjA4LDUsMSwtMTIyLjQxLC0xNzcuNjksNSwxLC0xMjIuNzksLTE3OC4yOCw1LDEsLTEyNS40OCwtMTc5LjExLDUsMSwtMTMxLjgxLC0xNzkuMDgsNSwxLC0xMzUuODgsLTE3MS41OSw1LDEsLTEzOS42NCwtMTcwLjczLDUsMSwtMTQxLjM2LC0xNjkuNSw1LDEsLTE0My4wNiwtMTY5LjM0LDUsMSwtMTQ0LjI0LC0xNjkuNzEsNSwxLC0xNDcuMDksLTE2OC45OCw1LDEsLTE1MC4xMSwtMTY4LjY1LDUsMSwtMTUwLjM5LC0xNjguMzcsNSwxLC0xNDAuMTQsLTE3NS4zOSw1LjIsMSwtMTM3Ljc4LC0xNzYuMDcsNS4yLDEsLTEzNy4yNCwtMTc1LjkxLDUuMiwxLC0xMzMuMDIsLTE4MC43MSw1LjIsMSwtMTMyLjI5LC0xODMuMjEsNS4yLDEsLTEzMS4xMywtMTgzLjQ3LDUuMiwxLC0xMjcuMzMsLTE4NS4xNCw1LjIsMSwtMTI2LjM0LC0xODUuNjQsNS4yLDEsLTEyNS45NywtMTg2LjA5LDUuMiwxLC0xMjEuMjEsLTE4Ny43LDUuMiwxLC0xMTcuNDQsLTE4Ni40Myw1LjIsMSwtMTE0LjY4LC0xODQuMDcsNS4yLDEsLTExMC43NSwtMTgyLjA2LDUuMiwxLC0xMTAuNTcsLTE4Mi4xNyw1LjIsMSwtMTEwLjY2LC0xODIuNTEsNS4yLDEsLTk3LjMxLC0xODcuMzcsNS4yLDEsLTkzLjU2LC0xODUuNjUsNS4yLDEsLTkwLjMsLTE4Mi4yOCw1LjIsMSwtODkuMDUsLTE4MS45LDUuMiwxLC04NC4xLC0xODMuNDksNS4yLDEsLTgxLjg5LC0xODMuNTMsNS4yLDEsLTc4LjY2LC0xODQuMDIsNS4yLDEsLTc0LjQ3LC0xODYuMDYsNS4yLDEsLTcwLjU2LC0xODcuNDgsNS4yLDEsLTY1LjU4LC0xODguMTIsNS4yLDEsLTYzLjExLC0xODcuMjgsNS4yLDEsLTYyLjE5LC0xODYuNzMsNS4yLDEsLTYwLjM0LC0xODQuNjcsNS4yLDEsLTU5LjY0LC0xODUuMDUsNS4yLDEsODUuODIsLTE4Ny40OCwzLjYsMSw4Mi41OCwtMTg4LjEzLDMuNiwxLDc3LjU0LC0xOTIuMDUsMy42LDEsNzEuNTMsLTE5NS4wNywzLjYsMSw2OS4zNCwtMTk2LjUxLDMuNiwxLDYwLjY5LC0yMDEuMTcsMy42LDEsNTguNzQsLTIwMi43MSwzLjYsMSw1MS43OSwtMjA1LjY2LDMuNiwxLDQyLjgzLC0yMDguMDYsMy42LDEsMzkuNjcsLTIwNy44MywzLjYsMSwzNC42NiwtMjA2Ljg4LDMuNiwxLDMxLjk2LC0yMDYuNjksMy42LDEsMjEuMjgsLTIwNi41OCwzLjYsMSwxOC40OCwtMjA2LjI4LDMuNiwxLDE3Ljk2LC0yMDcuMDIsMy42LDEsMTcuNjYsLTIwNi45OCwzLjYsMSw4NS44MiwtMTg4Ljk3LDMuOCwxLDgyLjk5LC0xODkuNTEsMy44LDEsNzkuMjIsLTE5Mi40NCwzLjgsMSw3My42MywtMTk1LjA1LDMuOCwxLDcwLjU4LC0xOTcuMDksMy44LDEsNjEuNDgsLTIwMS44NywzLjgsMSw1OC45NywtMjAzLjg0LDMuOCwxLDUyLjg0LC0yMDYuNTEsMy44LDEsNDQuNTUsLTIwOC44MSwzLjgsMSw0MS43NSwtMjA4LjkxLDMuOCwxLDM1LC0yMDcuODksMy44LDEsMjQuNTQsLTIwNy41OCwzLjgsMSwxOS40NiwtMjA2Ljk4LDMuOCwxLDE5LjExLC0yMDYuOTgsMy44LDEsMTguNjYsLTIwNy42MywzLjgsMSwxNy42MywtMjA3LjUzLDMuOCwxLDg1LjgyLC0xOTAuMzEsNCwxLDgzLjQyLC0xOTAuODksNCwxLDgwLjcxLC0xOTIuOTMsNCwxLDc1LjAyLC0xOTUuNDEsNCwxLDcxLjg5LC0xOTcuNjMsNCwxLDYyLjI2LC0yMDIuNTcsNCwxLDU5LjQzLC0yMDQuODUsNCwxLDUzLjE2LC0yMDcuNTgsNCwxLDQ1LjIzLC0yMDkuNzcsNCwxLDQ0LjI3LC0yMDkuOTMsNCwxLDQwLjk4LC0yMDkuNzIsNCwxLDM2LjA1LC0yMDguOTcsNCwxLDI3LjkzLC0yMDguNTgsNCwxLDE5LjgsLTIwNy42Nyw0LDEsMTkuNDEsLTIwOC4yNCw0LDEsMTcuNjEsLTIwOC4wOCw0LDEsODUuODIsLTE5MS41NCw0LjIsMSw4NC43NywtMTkyLjA4LDQuMiwxLDgzLjgsLTE5Mi4yNyw0LjIsMSw4Mi42NiwtMTkzLjE2LDQuMiwxLDgwLjUzLC0xOTQuMTksNC4yLDEsNzcuODEsLTE5NS4zNiw0LjIsMSw3Ni45NSwtMTk1LjQ5LDQuMiwxLDczLjE1LC0xOTguMiw0LjIsMSw2My4wNCwtMjAzLjI3LDQuMiwxLDYwLjUzLC0yMDUuNDgsNC4yLDEsNTMuMzMsLTIwOC42OSw0LjIsMSw0NS40LC0yMTAuODUsNC4yLDEsMzguNjgsLTIxMC40LDQuMiwxLDM2Ljc0LC0yMTAuMDIsNC4yLDEsMzEuMjEsLTIwOS42Myw0LjIsMSwyMC40NiwtMjA4LjM3LDQuMiwxLDIwLjEzLC0yMDguODYsNC4yLDEsMTcuNTgsLTIwOC42Myw0LjIsMSwxNy41NSwtMjA5LjE5LDQuNCwxLDIwLjgyLC0yMDkuNDcsNC40LDEsMjEuMTEsLTIwOS4wNyw0LjQsMSwyMi41MiwtMjA5LjIsNC40LDEsMjkuMjUsLTIwOS45OCw0LjQsMSwzMy4wOSwtMjEwLjcxLDQuNCwxLDQ1Ljk4LC0yMTEuOTIsNC40LDEsNTMuMTMsLTIwOS44NSw0LjQsMSw1OS4xNywtMjA2LjkyLDQuNCwxLDYxLjcyLC0yMDYuMDcsNC40LDEsNjIuNCwtMjA1LjEsNC40LDEsNjMuNzUsLTIwNC4wMSw0LjQsMSw2OC44NCwtMjAxLjMyLDQuNCwxLDY5LjI3LC0yMDEuMzEsNC40LDEsNzQuNDEsLTE5OC43Nyw0LjQsMSw3Ny4zMSwtMTk2Ljg5LDQuNCwxLDgzLjE0LC0xOTQuMTIsNC40LDEsODQuNzIsLTE5My45NCw0LjQsMSw4Mi45OSwtMTk3LjgyLDQuNCwxLDE3LjUyLC0yMDkuNzQsNC42LDEsMjEuNTMsLTIxMC4wOCw0LjYsMSwyMS43OCwtMjA5Ljc3LDQuNiwxLDIyLjQyLC0yMDkuODIsNC42LDEsMjguMiwtMjEwLjQ5LDQuNiwxLDMwLjM5LC0yMTEuMTYsNC42LDEsMzIuOTgsLTIxMS41NSw0LjYsMSwzOC41MywtMjEyLjE2LDQuNiwxLDQ0LjcxLC0yMTIuNDQsNC42LDEsNDYuNTYsLTIxMy4yMyw0LjYsMSw0OS4yNywtMjEyLjAyLDQuNiwxLDUyLjg2LC0yMTEuMDUsNC42LDEsNTguMjUsLTIwOC4zMyw0LjYsMSw2MC40NiwtMjA3LjQ5LDQuNiwxLDYzLjUzLC0yMDUuNzcsNC42LDEsNjQuNSwtMjA0LjczLDQuNiwxLDY4LjE5LC0yMDIuOTksNC42LDEsNjguNDYsLTIwMi42MSw0LjYsMSw2OS43NiwtMjAyLjE1LDQuNiwxLDY5Ljg4LC0yMDEuOSw0LjYsMSw3MC40LC0yMDEuOTcsNC42LDEsNzEuNTUsLTIwMS4zNSw0LjYsMSw3My41LC0yMDAuOSw0LjYsMSw3Mi4wMSwtMjA0Ljc4LDQuNiwxLDYyLjc2LC0yMTAuNjksNC44LDEsNjMuNTgsLTIwNy4yNCw0LjgsMSw2NC4zNiwtMjA2LjMzLDQuOCwxLDY0LjI1LC0yMDYuMTUsNC44LDEsNjUuMzMsLTIwNS40MSw0LjgsMSw1Ni4zNSwtMjEwLjQ5LDQuOCwxLDQ3LjA5LC0yMTQuNTQsNC44LDEsNDQuMDMsLTIxMy4xOCw0LjgsMSwzNy4xMiwtMjEyLjg4LDQuOCwxLDMwLjcyLC0yMTIuMDUsNC44LDEsMjYuNjksLTIxMC45Miw0LjgsMSwyMi40NSwtMjEwLjQ3LDQuOCwxLDIyLjI4LC0yMTAuNyw0LjgsMSwxOC43NSwtMjEwLjIzLDQuOCwxLDE3LjQ5LC0yMTAuMjksNC44LDEsMTcuNDYsLTIxMC44NCw1LDEsMTguODYsLTIxMC43Nyw1LDEsMjUuOTQsLTIxMS40Nyw1LDEsMzAuMSwtMjEyLjc1LDUsMSwzNS40LC0yMTMuNTUsNSwxLDM2LjY1LC0yMTMuNjYsNSwxLDM3LjcxLC0yMTMuNDcsNSwxLDM4LjUsLTIxMy42OCw1LDEsNDMuMjMsLTIxMy44OSw1LDEsNDcuNiwtMjE1Ljg1LDUsMSw1MC41MSwtMjE0LjY4LDUsMSw1Mi45OCwtMjEzLjE5LDUsMSw1NSwtMjEyLjY3LDUsMSw1NC4xMSwtMjE2LjIyLDUsMSwxNy40NCwtMjExLjM5LDUuMiwxLDE5LjA5LC0yMTEuMzIsNS4yLDEsMjUuMDcsLTIxMi4wMSw1LjIsMSwyOS44MiwtMjEzLjUxLDUuMiwxLDM0LjExLC0yMTQuMjQsNS4yLDEsMzUuOTIsLTIxNC40Miw1LjIsMSwzNy41NiwtMjE0LjEzLDUuMiwxLDM4LjgsLTIxNC40Niw1LjIsMSw0Mi43LC0yMTQuNzEsNS4yLDEsNDcuNzMsLTIxNy4wNSw1LjIsMSw0Ni4zMiwtMjE4LjIyLDUuMiwxLDQ2LjE0LC0yMTkuOTQsNS4yLDEsNDQuOTksLTIyMi4wNiw1LjIsMSwtODQuNjYsLTE0Ni4zMiwyLjgsLjUsLTgzLjk0LC0xNDcuNzUsMi44LC41LC04OC4zOCwtMTQ4LjEzLDIuOCwuNSwtODguMzcsLTE0OC4zLDIuOCwuNSwtODguNzgsLTE0OC4xNSwyLjgsLjUsLTg2LjM4LC0xNTEuMzcsMi44LC41LC04Ny4yMSwtMTUxLjI4LDIuOCwuNSwtODYuMjgsLTE1MS41NywyLjgsLjUsLTg1LjE3LC0xNTIuODQsMi44LC41LC04Ni4xLC0xNTUuMjgsMi44LC41LC04Ni4wNiwtMTU1Ljc0LDIuOCwuNSwtODMuNDcsLTE1Ny42LDIuOCwuNSwtODMuNzYsLTE1OC44OSwyLjgsLjUsLTgzLjU0LC0xNTkuMTgsMi44LC41LC04MS4zMSwtMTYwLjY4LDIuOCwuNSwtNzMuMTMsLTE2NS4zOSwyLjgsLjUsLTY4LjQ1LC0xNjkuODQsMi44LC41LC02NiwtMTcwLjY4LDIuOCwuNSwtNjAuNjIsLTE3MS40MSwyLjgsLjUsLTU1LjIzLC0xNzUuNjcsMi44LC41LC01MC4xOCwtMTc3LjYzLDIuOCwuNSwtNDguODMsLTE3OC42NSwyLjgsLjUsLTQ4LjU3LC0xNzguOTUsMi44LC41LC00OC43NywtMTgwLjA4LDIuOCwuNSwtNDYuNjksLTE4Mi41MywyLjgsLjUsLTQ0LjM5LC0xODMuMjQsMi44LC41LC0zMy43OCwtMTg3LjksMi44LC41LC0zMC4xMiwtMTg0LjkzLDIuOCwuNSwtMjQuNzMsLTE4Ny4wNywyLjgsLjUsLTY5Ljc1LC0xNTUuMDcsMi42LC41LC03MC44NCwtMTU3LjA0LDIuNiwuNSwtNzEuMzQsLTE1Ny41NSwyLjYsLjUsLTc0LjMzLC0xNTcuNTMsMi42LC41LC04MS44NywtMTU2LjMxLDIuNiwuNSwtODIuMjIsLTE1OC4zNiwyLjYsLjUsLTcxLjk4LC0xNjQuMzcsMi42LC41LC02Ni40NywtMTY5LjYsMi42LC41LC02MCwtMTcwLjU2LDIuNiwuNSwtNTguMTgsLTE3MiwyLjYsLjUsLTQ3LjkzLC0xNzUuOCwyLjYsLjUsLTQ2LjIsLTE3Ny4xNiwyLjYsLjUsLTQ1LjYyLC0xNzguMjgsMi42LC41LC00NC45NSwtMTc4Ljc2LDIuNiwuNSwtNDIuNjEsLTE3Ny4xNiwyLjYsLjUsLTQyLjEsLTE3My4xNCwyLjYsLjUsLTQzLjg0LC0xNzIuNDUsMi42LC41LC00Ny4xNCwtMTc0LjY1LDIuNiwuNSwtNDcuMjMsLTE3NC4xLDIuNiwuNSwtNTUuMzMsLTE2Ny43MywyLjYsLjUsLTU0LjEsLTE2OC4yMywyLjYsLjUsLTUzLjYxLC0xNjcuOTcsMi42LC41LC00OC43MiwtMTY4LjMxLDIuNiwuNSwtNDguNzYsLTE2Ny42OSwyLjYsLjUsLTQ5Ljg0LC0xNjUuOSwyLjYsLjUsMTcuNDUsLTE3NC41NCwzLjIsLjUsMTEuNSwtMTc1LjM0LDMuMiwuNSwxMi4zNCwtMTcyLjQsMy4yLC41LDEyLjM2LC0xNzEuMTUsMy4yLC41LDEwLjk0LC0xNjkuOTQsMy4yLC41LDEzLC0xNjkuOTMsMy4yLC41LDEzLjU3LC0xNjYuMjQsMy4yLC41LDE1LjIzLC0xNjIuNjQsMy4yLC41LDE4LjUyLC0xNjIuMDMsMy4yLC41LDI3LjY3LC0xNjQuNTksMy4yLC41LDMwLjg2LC0xNjYuMjIsMy4yLC41LDMxLjk1LC0xNjYuMzUsMy4yLC41LDMxLjY1LC0xNjguNSwzLjIsLjUsMzEuOTksLTE2OS43OSwzLjIsLjUsMzEuNTksLTE3NC40NywzLjIsLjUsMzEuOTUsLTE3NS40NSwzLjIsLjUsMjkuMTIsLTE3Ni42LDMuMiwuNSwyOS4wNCwtMTc1LjM0LDMuMiwuNSwyOC4yMSwtMTc1LjMzLDMuMiwuNV0sSj1bMCwxMTMsMTcyLDE5OSwyMTksMjQ0LDI2NiwyOTAsMzE0LDMzNywzNTgsMzc3LDQwMiw0NDMsNDg3LDUyNiw1NjMsNTkxLDYyMiw2NTUsNjg2LDczMCw3NzAsNzk5LDgxNSw4MzEsODQ3LDg2NSw4ODQsOTA4LDkyMyw5MzcsOTUwLDk3OSwxMDA0XSxTMT0xLjUsYzE9MTAsQzE9MyxoMT0xNCxLPTE4LEY9OCxsMT0xMixGMT0uMixmMT1uPT57Y29uc3QgdD1NYXRoLm1heCgwLE1hdGgubWluKDEsbikpO3JldHVybiB0KnQqKDMtMip0KX07ZnVuY3Rpb24gVTEobil7Y29uc3QgdD1SMSxvPU1hdGguZmxvb3IodC5sZW5ndGgvNCk7aWYoIW8pcmV0dXJuIG51bGw7bGV0IGU9MS8wLHI9LTEvMCxpPTEvMCxsPS0xLzA7Zm9yKGxldCBwPTA7cDxvO3ArKyl7Y29uc3QgZz10W3AqNF0sbT10W3AqNCsxXTtnPGUmJihlPWcpLGc+ciYmKHI9ZyksbTxpJiYoaT1tKSxtPmwmJihsPW0pfWNvbnN0IGE9TWF0aC5tYXgoMCxNYXRoLmZsb29yKChlLUstbi54TWluKS9uLmR4KSksYz1NYXRoLm1pbihuLm54LTEsTWF0aC5jZWlsKChyK0stbi54TWluKS9uLmR4KSksaD1NYXRoLm1heCgwLE1hdGguZmxvb3IoKGktSy1uLnpNaW4pL24uZHopKSxzPU1hdGgubWluKG4ubnotMSxNYXRoLmNlaWwoKGwrSy1uLnpNaW4pL24uZHopKTtpZihjPD1hfHxzPD1oKXJldHVybiBudWxsO2NvbnN0IHU9bmV3IEZsb2F0MzJBcnJheShvKSx6PW5ldyBNYXAsZj0ocCxnKT0+KHArNDA5NikqODE5MitnKzQwOTYseD0ocCxnLG0pPT57Y29uc3QgUz1wLmdldChnKTtTP1MucHVzaChtKTpwLnNldChnLFttXSl9O2ZvcihsZXQgcD0wO3A8bztwKyspe2NvbnN0IGc9dFtwKjRdLG09dFtwKjQrMV07dVtwXT10W3AqNCsyXSoxLjUtbi5iYXNlWUF0KGcsbSkseCh6LGYoTWF0aC5mbG9vcihnL0YpLE1hdGguZmxvb3IobS9GKSkscCl9Y29uc3QgTT1uZXcgTWFwLGQ9W107Zm9yKGxldCBwPTA7cDxKLmxlbmd0aDtwKyspe2NvbnN0IGc9cCsxPEoubGVuZ3RoP0pbcCsxXTpvO2ZvcihsZXQgbT1KW3BdO20rMTxnO20rKyl7Y29uc3QgUz1kLmxlbmd0aDtkLnB1c2gobSk7Y29uc3QgTD10W20qNF0sTz10W20qNCsxXSwkPXRbbSo0KzRdLHE9dFttKjQrNV07Zm9yKGxldCBQPU1hdGguZmxvb3IoTWF0aC5taW4oTCwkKS9GKTtQPD1NYXRoLmZsb29yKE1hdGgubWF4KEwsJCkvRik7UCsrKWZvcihsZXQgSD1NYXRoLmZsb29yKE1hdGgubWluKE8scSkvRik7SDw9TWF0aC5mbG9vcihNYXRoLm1heChPLHEpL0YpO0grKyl4KE0sZihQLEgpLFMpfX1jb25zdCBBPU1hdGgubWF4KDEsTWF0aC5yb3VuZChNYXRoLm1heChuLmR4LG4uZHopL1MxKSkseT1uLnhNaW4rYSpuLmR4LGI9bi56TWluK2gqbi5keixFPW4ueE1pbitjKm4uZHgsVD1uLnpNaW4rcypuLmR6LGs9KGMtYSkqQSsxLFI9KHMtaCkqQSsxLFk9bi5keC9BLEc9bi5kei9BLF89bmV3IEZsb2F0MzJBcnJheShrKlIpLHQxPU1hdGguY2VpbChjMS9GKSxuMT1NYXRoLmNlaWwobDEvRiksWj1bXSxwMT1uZXcgSW50MzJBcnJheShkLmxlbmd0aCk7bGV0IGExPTA7Zm9yKGxldCBwPTA7cDxSO3ArKylmb3IobGV0IGc9MDtnPGs7ZysrKXtjb25zdCBtPXkrZypZLFM9YitwKkcsTD1uLmJhc2VZQXQobSxTKTtsZXQgTz1MO2lmKGc+MCYmZzxrLTEmJnA+MCYmcDxSLTEpe2xldCAkPTAscT0wLFA9MS8wO2NvbnN0IEg9TWF0aC5mbG9vcihtL0YpLHoxPU1hdGguZmxvb3IoUy9GKTtmb3IobGV0IHc9LXQxO3c8PXQxO3crKylmb3IobGV0IEk9LXQxO0k8PXQxO0krKyl7Y29uc3Qgaj16LmdldChmKEgrdyx6MStJKSk7aWYoailmb3IoY29uc3QgQyBvZiBqKXtjb25zdCBEPU1hdGguaHlwb3QodFtDKjRdLW0sdFtDKjQrMV0tUyk7aWYoRDxQJiYoUD1EKSxEPmMxKWNvbnRpbnVlO2NvbnN0IFY9dFtDKjQrM10vKEQqRCsxKTskKz1WKnVbQ10scSs9Vn19Y29uc3QgbTE9cT4wP0wrZjEoKGgxLVApLyhoMS1DMSkpKiQvcTpMO089bTEsWi5sZW5ndGg9MCxhMSsrO2ZvcihsZXQgdz0tbjE7dzw9bjE7dysrKWZvcihsZXQgST0tbjE7STw9bjE7SSsrKWZvcihjb25zdCBqIG9mIE0uZ2V0KGYoSCt3LHoxK0kpKT8/W10pe2lmKHAxW2pdPT09YTEpY29udGludWU7cDFbal09YTE7Y29uc3QgQz1kW2pdLEQ9dFtDKjRdLFY9dFtDKjQrMV0sZTE9dFtDKjQrNF0tRCxzMT10W0MqNCs1XS1WLHkxPWUxKmUxK3MxKnMxLGIxPXkxP01hdGgubWF4KDAsTWF0aC5taW4oMSwoKG0tRCkqZTErKFMtVikqczEpL3kxKSk6MCx3MT1EK2UxKmIxLGcxPVYrczEqYjEsQTE9TWF0aC5oeXBvdCh3MS1tLGcxLVMpO0ExPD1sMSYmWi5wdXNoKHtkOkExLGg6dFtDKjQrMl0scHg6dzEscHo6ZzF9KX1pZihaLmxlbmd0aCl7bGV0IHc9WlswXTtmb3IoY29uc3QgaiBvZiBaKWouZDx3LmQmJih3PWopO2xldCBJO2Zvcihjb25zdCBqIG9mIFope2lmKE1hdGguYWJzKE1hdGguYWJzKGouaC13LmgpLUYxKT4uMDUpY29udGludWU7KHcucHgtbSkqKGoucHgtbSkrKHcucHotUykqKGoucHotUyk8LS4zKncuZCpqLmQmJighSXx8ai5kPEkuZCkmJihJPWopfWlmKEkpTz0ody5oKyhJLmgtdy5oKSp3LmQvKHcuZCtJLmQpKSoxLjU7ZWxzZXtjb25zdCBqPXcuaCoxLjUrTC1uLmJhc2VZQXQody5weCx3LnB6KTtPPWorKG0xLWopKmYxKCh3LmQtMikvOCl9fX1fW3AqaytnXT1PfXJldHVybntpMDphLGkxOmMsajA6aCxqMTpzLHhNaW46eSx6TWluOmIseE1heDpFLHpNYXg6VCxueDprLG56OlIsZHg6WSxkejpHLHk6X319Y29uc3QgTj0xMjg7ZnVuY3Rpb24gRDEobix0LG8sZSxyKXtjb25zdHtueDppLG56Omx9PW4sYT1NYXRoLm1pbihOKzEsaS10KSxjPU1hdGgubWluKE4rMSxsLW8pLGg9bmV3IEZsb2F0MzJBcnJheShhKmMqMykscz1uZXcgRmxvYXQzMkFycmF5KGEqYyozKSx1PW5ldyBGbG9hdDMyQXJyYXkoYSpjKjIpO2ZvcihsZXQgeD1vO3g8bytjO3grKylmb3IobGV0IE09dDtNPHQrYTtNKyspe2NvbnN0IGQ9KHgtbykqYStNLXQsQT1uLnhNaW4rTSpuLmR4LHk9bi56TWluK3gqbi5kejtoW2QqM109QSxoW2QqMysxXT1uLnlbeCppK01dLGhbZCozKzJdPXksdVtkKjJdPShBK2Uuc2l6ZVgvMikvZS5zaXplWCx1W2QqMisxXT0xLSh5K2Uuc2l6ZVovMikvZS5zaXplWjtjb25zdCBiPW4hPT1lJiYoTT09PTB8fHg9PT0wfHxNPT09aS0xfHx4PT09bC0xKSxFPWI/KGUuYmFzZVlBdChBK2UuZHgseSktZS5iYXNlWUF0KEEtZS5keCx5KSkvKDIqZS5keCk6KG4ueVt4KmkrTWF0aC5taW4oTSsxLGktMSldLW4ueVt4KmkrTWF0aC5tYXgoTS0xLDApXSkvKDIqbi5keCksVD1iPyhlLmJhc2VZQXQoQSx5K2UuZHopLWUuYmFzZVlBdChBLHktZS5keikpLygyKmUuZHopOihuLnlbTWF0aC5taW4oeCsxLGwtMSkqaStNXS1uLnlbTWF0aC5tYXgoeC0xLDApKmkrTV0pLygyKm4uZHopLGs9TWF0aC5oeXBvdChFLDEsVCk7c1tkKjNdPS1FL2ssc1tkKjMrMV09MS9rLHNbZCozKzJdPS1UL2t9Y29uc3Qgej1uZXcgVWludDE2QXJyYXkoKGEtMSkqKGMtMSkqNik7bGV0IGY9MDtmb3IobGV0IHg9MDt4PGMtMTt4KyspZm9yKGxldCBNPTA7TTxhLTE7TSsrKXtpZihyLnNvbWUoRT0+dCtNPj1FLmkwJiZ0K008RS5pMSYmbyt4Pj1FLmowJiZvK3g8RS5qMSkpY29udGludWU7Y29uc3QgZD14KmErTSxBPWQrMSx5PWQrYSxiPXkrMTt6W2YrK109ZCx6W2YrK109eSx6W2YrK109QSx6W2YrK109QSx6W2YrK109eSx6W2YrK109Yn1yZXR1cm57cG9zOmgsbm9yOnMsdXY6dSxpZHg6Zj09PXoubGVuZ3RoP3o6ei5zbGljZSgwLGYpfX1mdW5jdGlvbiBYMShuKXtjb25zdCB0PVtdO2Zvcihjb25zdCBvIG9mW24sLi4ubi5wYXRjaGVzXSlmb3IobGV0IGU9MDtlPG8ubnotMTtlKz1OKWZvcihsZXQgcj0wO3I8by5ueC0xO3IrPU4pe2NvbnN0IGk9bz09PW4/bi5wYXRjaGVzLmZpbHRlcihsPT5yPGwuaTEmJnIrTj5sLmkwJiZlPGwuajEmJmUrTj5sLmowKTpbXTt0LnB1c2goRDEobyxyLGUsbixpKSl9cmV0dXJuIHR9ZnVuY3Rpb24gUShuKXtjb25zdCB0PWF0b2Iobiksbz1uZXcgVWludDhBcnJheSh0Lmxlbmd0aCk7Zm9yKGxldCBlPTA7ZTx0Lmxlbmd0aDtlKyspb1tlXT10LmNoYXJDb2RlQXQoZSk7cmV0dXJuIG5ldyBJbnQxNkFycmF5KG8uYnVmZmVyLDAsby5sZW5ndGg+PjEpfWFzeW5jIGZ1bmN0aW9uIFkxKG4pe2NvbnN0IHQ9bmV3IFVpbnQ4QXJyYXkobiksbz1uZXcgRGF0YVZpZXcobik7bGV0IGU9OCxyPTAsaT0wLGw9MCxhPTAsYz0wO2NvbnN0IGg9W107Zm9yKDtlPHQubGVuZ3RoOyl7Y29uc3QgTT1vLmdldFVpbnQzMihlKSxkPVN0cmluZy5mcm9tQ2hhckNvZGUodFtlKzRdLHRbZSs1XSx0W2UrNl0sdFtlKzddKTtpZihkPT09IklIRFIiKXI9by5nZXRVaW50MzIoZSs4KSxpPW8uZ2V0VWludDMyKGUrMTIpLGw9dFtlKzE2XSxhPXRbZSsxN10sYz10W2UrMjBdO2Vsc2UgaWYoZD09PSJJREFUIiloLnB1c2godC5zdWJhcnJheShlKzgsZSs4K00pKTtlbHNlIGlmKGQ9PT0iSUVORCIpYnJlYWs7ZSs9MTIrTX1pZihsIT09OHx8YSE9PTImJmEhPT02fHxjKXRocm93IG5ldyBFcnJvcigiVW5zdXBwb3J0ZWQgdGVycmFpbiBpbWFnZSBmb3JtYXQiKTtjb25zdCBzPWE9PT0yPzM6NCx1PW5ldyBCbG9iKGgpLnN0cmVhbSgpLnBpcGVUaHJvdWdoKG5ldyBEZWNvbXByZXNzaW9uU3RyZWFtKCJkZWZsYXRlIikpLHo9bmV3IFVpbnQ4QXJyYXkoYXdhaXQgbmV3IFJlc3BvbnNlKHUpLmFycmF5QnVmZmVyKCkpLGY9cipzLHg9bmV3IFVpbnQ4QXJyYXkoZippKTtmb3IobGV0IE09MDtNPGk7TSsrKXtjb25zdCBkPXpbTSooZisxKV0sQT1NKihmKzEpKzEseT1NKmY7Zm9yKGxldCBiPTA7YjxmO2IrKyl7Y29uc3QgRT1iPj1zP3hbeStiLXNdOjAsVD1NPjA/eFt5LWYrYl06MCxrPWI+PXMmJk0+MD94W3ktZitiLXNdOjA7bGV0IFI9eltBK2JdO2lmKGQ9PT0xKVIrPUU7ZWxzZSBpZihkPT09MilSKz1UO2Vsc2UgaWYoZD09PTMpUis9RStUPj4xO2Vsc2UgaWYoZD09PTQpe2NvbnN0IFk9TWF0aC5hYnMoVC1rKSxHPU1hdGguYWJzKEUtayksXz1NYXRoLmFicyhFK1QtMiprKTtSKz1ZPD1HJiZZPD1fP0U6Rzw9Xz9UOmt9eFt5K2JdPVImMjU1fX1yZXR1cm57d2lkdGg6cixoZWlnaHQ6aSxjaGFubmVsczpzLGRhdGE6eH19YXN5bmMgZnVuY3Rpb24gTDEobix0LG8pe2NvbnN0W2Uscl09YXdhaXQgUHJvbWlzZS5hbGwoW2ZldGNoKG4udG93bix7c2lnbmFsOm99KS50aGVuKHM9PntpZighcy5vayl0aHJvdyBuZXcgRXJyb3IoIkNvdWxkIG5vdCBsb2FkIHRoZSB0b3duIGRhdGEiKTtyZXR1cm4gcy5qc29uKCl9KS50aGVuKHM9Pih0KCJTdHJlZXRzIGFuZCBidWlsZGluZ3MiKSxzKSksZmV0Y2gobi5oZWlnaHQse3NpZ25hbDpvfSkudGhlbihzPT57aWYoIXMub2spdGhyb3cgbmV3IEVycm9yKCJDb3VsZCBub3QgbG9hZCB0aGUgdGVycmFpbiIpO3JldHVybiBzLmFycmF5QnVmZmVyKCl9KS50aGVuKFkxKS50aGVuKHM9Pih0KCJUZXJyYWluIikscykpXSk7aWYoby5hYm9ydGVkKXRocm93IG8ucmVhc29uO2NvbnN0e21ldGE6aX09ZSxsPXIud2lkdGgqci5oZWlnaHQsYT1uZXcgRmxvYXQzMkFycmF5KGwpLGM9bmV3IEZsb2F0MzJBcnJheShsKSxoPXIuY2hhbm5lbHM7Zm9yKGxldCBzPTA7czxsO3MrKylhW3NdPShyLmRhdGFbcypoXTw8OHxyLmRhdGFbcypoKzFdKS9pLmhlaWdodFNjYWxlLWkuaGVpZ2h0T2Zmc2V0LGNbc109ci5kYXRhW3MqaCsyXS8yNTU7cmV0dXJue3Rvd246ey4uLmUsaG91c2VzOlEoZS5ob3VzZXMpLGNhYmluczpRKGUuY2FiaW5zKSxjYXJzOlEoZS5jYXJzKSx0cmVlczpRKGUudHJlZXMpfSxoZWlnaHRzOmEsZXhwb3N1cmU6YywuLi5NMSh7aGVpZ2h0czphLGV4cG9zdXJlOmMsbWV0YTppLHJvYWRzOmUucm9hZHMsdGVycmFpblN0ZXA6bi50ZXJyYWluU3RlcH0pfX1mdW5jdGlvbiBNMSh7aGVpZ2h0czpuLGV4cG9zdXJlOnQsbWV0YTpvLHJvYWRzOmUsdGVycmFpblN0ZXA6cn0pe2NvbnN0IGk9bmV3IFUobix0LG8uZ3JpZFswXSxvLmdyaWRbMV0sby5zaXplWzBdLG8uc2l6ZVsxXSxyKSxsPVQxKGksZSksYT1VMShpKSxjPWEmJmwuc29tZShzPT5hLmkwPHMuaTEmJnMuaTA8YS5pMSYmYS5qMDxzLmoxJiZzLmowPGEuajEpLGg9Wy4uLmEmJiFjP1thXTpbXSwuLi5sXTtyZXR1cm4gaS5wYXRjaGVzLnB1c2goLi4uaCkse3N1cmZhY2U6aS55LHRlcnJhaW5QYXRjaGVzOmgsdGVycmFpblRpbGVzOlgxKGkpfX1jb25zdCB1MT1zZWxmLGkxPW5ldyBNYXA7ZnVuY3Rpb24gVyhuLHQ9W10pe3UxLnBvc3RNZXNzYWdlKG4sdCl9ZnVuY3Rpb24geDEobil7cmV0dXJuIG4ubWFwKHQ9PnQuYnVmZmVyKX1mdW5jdGlvbiBkMSh7c3VyZmFjZTpuLHRlcnJhaW5QYXRjaGVzOnQsdGVycmFpblRpbGVzOm99KXtyZXR1cm4geDEoW24sLi4udC5tYXAoKHt5OmV9KT0+ZSksLi4uby5mbGF0TWFwKCh7cG9zOmUsbm9yOnIsdXY6aSxpZHg6bH0pPT5bZSxyLGksbF0pXSl9dTEub25tZXNzYWdlPWFzeW5jIG49Pnt2YXIgaTtjb25zdCB0PW4uZGF0YSx7aWQ6b309dDtpZigiY2FuY2VsImluIHQpeyhpPWkxLmdldChvKSk9PW51bGx8fGkuYWJvcnQoKTtyZXR1cm59Y29uc3QgZT1uZXcgQWJvcnRDb250cm9sbGVyLHtzaWduYWw6cn09ZTtpMS5zZXQobyxlKTt0cnl7Y29uc3R7am9iOmx9PXQ7aWYobC5raW5kPT09IndvcmxkIil7Y29uc3QgYT1hd2FpdCBMMShsLnNvdXJjZSx1PT5XKHtpZDpvLHByb2dyZXNzOnV9KSxyKSx7dG93bjpjLGhlaWdodHM6aCxleHBvc3VyZTpzfT1hO1coe2lkOm8sdmFsdWU6YX0sWy4uLngxKFtoLHMsYy5ob3VzZXMsYy5jYWJpbnMsYy5jYXJzLGMudHJlZXNdKSwuLi5kMShhKV0pfWVsc2UgaWYobC5raW5kPT09InRlcnJhaW4iKXtjb25zdCBhPU0xKGwuc291cmNlKTtXKHtpZDpvLHZhbHVlOmF9LGQxKGEpKX1lbHNle2NvbnN0IGE9YXdhaXQgZmV0Y2gobC51cmwse3NpZ25hbDpyfSk7aWYoIWEub2spdGhyb3cgbmV3IEVycm9yKCJDb3VsZCBub3QgbG9hZCBncm91bmQgZGV0YWlsIik7Y29uc3QgYz1hd2FpdCBjcmVhdGVJbWFnZUJpdG1hcChhd2FpdCBhLmJsb2IoKSx7aW1hZ2VPcmllbnRhdGlvbjoiZmxpcFkiLHByZW11bHRpcGx5QWxwaGE6Im5vbmUifSk7aWYoci5hYm9ydGVkKWMuY2xvc2UoKTtlbHNlIHRyeXtXKHtpZDpvLHZhbHVlOmN9LFtjXSl9Y2F0Y2goaCl7dGhyb3cgYy5jbG9zZSgpLGh9fX1jYXRjaChsKXtyLmFib3J0ZWR8fFcoe2lkOm8sZXJyb3I6bCBpbnN0YW5jZW9mIEVycm9yP2wubWVzc2FnZTpTdHJpbmcobCl9KX1maW5hbGx5e2kxLmRlbGV0ZShvKX19fSkoKTsK",w3=i=>Uint8Array.from(atob(i),t=>t.charCodeAt(0)),Wd=typeof self<"u"&&self.Blob&&new Blob([w3(Hd)],{type:"text/javascript;charset=utf-8"});function v3(i){let t;try{if(t=Wd&&(self.URL||self.webkitURL).createObjectURL(Wd),!t)throw"";const e=new Worker(t,{name:i==null?void 0:i.name});return e.addEventListener("error",()=>{(self.URL||self.webkitURL).revokeObjectURL(t)}),e}catch{return new Worker("data:text/javascript;base64,"+Hd,{name:i==null?void 0:i.name})}finally{t&&(self.URL||self.webkitURL).revokeObjectURL(t)}}class y3{constructor(){G(this,"worker");G(this,"pending",new Map);G(this,"nextId",0);try{const t=new v3;this.worker=t,t.onmessage=e=>{const n=e.data,s=this.pending.get(n.id);s?s.receive(n):"value"in n&&"close"in n.value&&n.value.close()},t.onerror=e=>{e.preventDefault(),this.close(new Error("Could not start the model worker"))},t.onmessageerror=()=>this.close(new Error("Could not receive data from the model worker"))}catch{}}async run(t,e,n,s){if(n.aborted)throw n.reason;if(this.worker)try{return await this.request(this.worker,t,n,s)}catch{if(n.aborted)throw n.reason}return e()}close(t=new DOMException("Model closed","AbortError")){var e;(e=this.worker)==null||e.terminate(),this.worker=void 0;for(const n of this.pending.values())n.reject(t)}request(t,e,n,s){return new Promise((r,o)=>{const a=++this.nextId,l=()=>{this.pending.delete(a),n.removeEventListener("abort",c)},c=()=>{l(),t.postMessage({id:a,cancel:!0}),o(n.reason)},h=u=>{l(),o(u)};this.pending.set(a,{receive:u=>{if("progress"in u){s==null||s(u.progress);return}l(),"error"in u?o(new Error(u.error)):r(u.value)},reject:h}),n.addEventListener("abort",c,{once:!0});try{t.postMessage({id:a,job:e})}catch(u){h(u)}})}}class Vd{constructor(t,e){G(this,"bounds",new Ai);G(this,"level",-1);this.levels=t;for(const s of t)for(const r of s)r.computeBoundingBox(),this.bounds.union(r.boundingBox),r.castShadow=!0,e.add(r);const n=this.bounds.getBoundingSphere(new Vi);for(const s of t.flat())s.boundingSphere=n,s.visible=!1}update(t,e,n){const s=this.bounds.distanceToPoint(t),[r,o,a]=n,l=a+e*8,c=u=>this.level<0?1:this.level<=u?1.1:.9,h=s<=r*c(0)?0:s<=o*c(1)?1:s<=l*c(2)?2:3;if(h!==this.level){for(const u of this.levels[this.level]??[])u.visible=!1;for(const u of this.levels[h]??[])u.visible=!0;this.level=h}}}const Yd=.25,Hs=[16053490,16053490,16053490,13225168,10725291,5593438,2040100,2838410,11020586,2054728,14266938,8368595],Xd=[15223869,3113154,15909424,3843690,16777215,9329589,15764004,2042422,15231654,4899008],gi=[14826299,15764004,15909424,3715691,3117008,13651872,3720896,16053490].map(F);function Kd(){return xc(0,!1)}function Mc(i){const t=new ee,e=new ee,n=new ee;return wc(i,t,e,F(16777215),n),{body:t.build(),trim:e.build(),panes:n.build()}}function S3(){return Is(new pn({vertexColors:!0,transparent:!0,opacity:.34,depthTest:!0,depthWrite:!1,side:ye,forceSinglePass:!0}))}function gc(i){const t=i===1,e=i===2,n=e?-2.3:-2.18,s=e?2.22:2.18,r=e?1.035:t?.99:.93;return{wagon:t,ute:e,tail:n,nose:s,sill:r,belt:a=>{const l=Math.max(0,(n+.58-a)/.58,(a-s+.55)/.55),c=a<0?t||e?.045:.095:.14,h=r-l*c;return{width:.88-.13*l,shoulder:h-.105,top:h}}}}function xc(i,t){const e=new ee,{wagon:n,ute:s,tail:r,nose:o,sill:a}=gc(i),l=F(16777215),c=F(6584713),h=F(2236966),u=s?1.63:n?1.6:1.49,d=s?-.37:n?-1.72:-.74,f=s?.64:.42,p=(M,m,g,w,x,v,L,_)=>{e.quad(-M,m,w,M,m,w,.65,x,L,-.65,x,L,_),e.quad(M,m,g,-M,m,g,-.65,x,v,.65,x,v,_),e.quad(M,m,w,M,m,g,.65,x,v,.65,x,L,_),e.quad(-M,m,g,-M,m,w,-.65,x,L,-.65,x,v,_),e.quad(-.65,x,L,.65,x,L,.65,x,v,-.65,x,v,l)};if(t)p(.88,.3,r,o,u,d,f,l);else{e.box(-.88,.3,r,.88,a,o,l),p(.77,a,s?-.52:n?-1.95:-1.47,1.02,u,d,f,c);for(const M of[-1.35,1.38])e.quad(.9,.02,M+.32,.9,.02,M-.32,.9,.57,M-.32,.9,.57,M+.32,h),e.quad(-.9,.02,M-.32,-.9,.02,M+.32,-.9,.57,M+.32,-.9,.57,M-.32,h)}return e.build()}function Qd(i,t,e,n,s,r,o){const a=t>0?r-.025:r-.1,l=t<0&&(i===1||i===2);return[[e*.42,a,n],[e*(s-.022),a-(l?.13:0),n],[e*(s-.064),o-.025,n],[e*(t>0?.31:.43),o-.052,n]]}const Zd=12,ta=64;function qd(i){const t=new ee,e=gc(i);for(const s of[1,-1])for(const r of[1,-1]){const o=i<0?r*2.1:r>0?e.nose:e.tail,a=o+r*.02;let l;if(i<0){const c=r>0?.755:.59,h=.865;l=[[s*c,.62,a],[s*h,.62,a],[s*h,.77,a],[s*c,.77,a]]}else{const{width:c,shoulder:h,top:u}=e.belt(o),[d,f,p,M]=Qd(i,r,s,a,c,h,u),m=(g,w,x)=>[g[0]+(w[0]-g[0])*x,g[1]+(w[1]-g[1])*x,a];l=[m(d,f,.59),m(d,f,.99),m(M,p,.99),m(M,p,.59)]}s!==r&&l.reverse(),t.quad(...l[0],...l[1],...l[2],...l[3],F(16777215))}const n=new Jt(t.build(),new pn({color:16752666,toneMapped:!1}));return n.visible=!1,n}function Jd(i,t){i.visible=t===-1||t===1,i.visible&&(i.name=t<0?"left-turn-indicator":"right-turn-indicator",i.geometry.setDrawRange(t<0?0:Zd,Zd))}function wc(i,t,e,n,s){const r=F(4413799),o=F(3425876),a=F(2635588),l=F(8624550),c=F(6651533),h=s??e,u=F(2105636),d=F(2566960),f=F(11252924),p=F(5793135),M=(X,q,k,J,it,V,$=!1,dt=0)=>{$?X.quad(...it,...J,...k,...q,V,dt):X.quad(...q,...k,...J,...it,V,dt)},{wagon:m,ute:g,tail:w,nose:x,sill:v,belt:L}=gc(i),_=g||m?1.55:1.42,y=g?1.63:m?1.6:1.49,S=g?-.52:m?-1.95:-1.47,E=g?-.37:m?-1.72:-.74,T=1.02,C=g?.64:.42,R=-1.35,O=1.38,A=.34,U=.387,N=[w,w+.58,x-.55,x];for(const X of[R,O])for(let q=0;q<=5;q++)N.push(X-U*Math.cos(Math.PI*q/5));N.sort((X,q)=>X-q);const P=X=>{const q=Math.min(Math.abs(X-R),Math.abs(X-O));return q<U+1e-5?A+Math.sqrt(Math.max(0,U*U-q*q)):.3};for(const X of[-1,1])for(let q=1;q<N.length;q++){const k=N[q-1],J=N[q],it=L(k),V=L(J);M(t,[X*it.width,P(k),k],[X*it.width,it.shoulder,k],[X*V.width,V.shoulder,J],[X*V.width,P(J),J],n,X<0)}const j=[w,w+.15,w+.58,S,T,x-.55,x].sort((X,q)=>X-q);for(let X=1;X<j.length;X++){const q=j[X-1],k=j[X],J=L(q),it=L(k);for(const ft of[-1,1])M(t,[ft*J.width,J.shoulder,q],[ft*(J.width-.08),J.top,q],[ft*(it.width-.08),it.top,k],[ft*it.width,it.shoulder,k],n,ft<0);if(q>=S&&k<=T)continue;const V=g&&q>=w+.15&&k<=S,$=J.width-.08,dt=it.width-.08;if(V)for(const ft of[-1,1])M(t,[ft*$,J.top,q],[ft*.665,J.top,q],[ft*.665,it.top,k],[ft*dt,it.top,k],n,ft<0),M(e,[ft*.665,J.top,q],[ft*.665,.7,q],[ft*.665,.7,k],[ft*.665,it.top,k],d,ft<0);else M(t,[-$,J.top,q],[-dt,it.top,k],[dt,it.top,k],[$,J.top,q],n)}if(g){const X=w+.15,q=S;M(e,[-.665,.7,X],[-.665,.7,q],[.665,.7,q],[.665,.7,X],F(4343627));for(const[k,J]of[[X,1],[q,0]])M(e,[-.665,.7,k],[.665,.7,k],[.665,L(k).top,k],[-.665,L(k).top,k],d,!J)}const z=(X,q,k)=>{const J=S+(E-S)*k,it=T+(C-T)*k;return[X*(.8-.145*k),v+(_-v)*k,J+(it-J)*q]},Q=m?[0,.07,.275,.32,.56,.6,.935,1]:g?[0,.12,.33,.395,.925,1]:[0,.09,.47,.525,.925,1];for(const X of[-1,1]){const q=(k,J,it,V,$,dt)=>M($,z(X,k,it),z(X,k,V),z(X,J,V),z(X,J,it),dt,X<0);q(0,1,0,.07,t,n),q(0,1,.93,1,t,n);for(let k=1;k<Q.length;k++){const J=k%2===0,it=k!==1&&k!==Q.length-1,V=h.vertexCount;q(Q[k-1],Q[k],.07,.93,J?h:it?e:t,J?k===2?a:o:it?d:n),J&&h.gradientY(V,v,_,k===2?a:o,k===2?c:l)}}for(const X of[-1,1])M(t,z(X,0,1),[X*.58,y,E+.045],[X*.58,y,C-.045],z(X,1,1),n,X<0);M(t,[-.58,y,E+.045],[-.58,y,C-.045],[.58,y,C-.045],[.58,y,E+.045],n);for(const X of[0,1]){const q=X?C-.045:E+.045;M(t,z(-1,X,1),z(1,X,1),[.58,y,q],[-.58,y,q],n,!X);const k=(V,$)=>[(V*2-1)*(.8-.145*$),v+(_-v)*$,z(1,X,$)[2]],J=(V,$,dt,ft,ot,gt)=>M(V,k($,ft),k(dt,ft),k(dt,ot),k($,ot),gt,!X),it=h.vertexCount;s?(J(t,0,.055,0,1,n),J(t,.945,1,0,1,n),J(e,.055,.945,0,.06,d),J(e,.055,.945,.94,1,d),J(h,.055,.945,.06,.94,X?r:a)):J(h,0,1,0,1,X?r:a),h.gradientY(it,v,_,X?r:a,X?l:c)}if(s){const q=F(3620678),k=F(4935251),J=F(3685700),it=V=>{for(const $ of[-.38,.38])e.box($-.23,.695,V-.22,$+.23,v-.06,V+.27,k),e.box($-.23,v-.085,V-.21,$+.23,v+.24,V-.075,k),e.box($-.103,v+.235,V-.185,$+.103,v+.36,V-.08,J)};e.box(-.7,.6829999999999999,S+.05,.7,.695,T-.05,F(2698545)),e.box(-.71,v-.23,T-.4,.71,v+.022,T-.14,q),e.box(-.6,v,T-.43,-.22,v+.105,T-.26,d),it((S+T)/2+.17),g||it(S+.62)}if(m)for(const X of[-1,1]){const q=X*.56;e.box(q-.032,y,E+.17,q+.032,1.67,C-.21,d)}for(const X of[-1,1]){const q=X>0?x:w,{width:k,shoulder:J,top:it}=L(q);if(g&&X<0){const dt=[[-k,.3,q],[k,.3,q],[k,J,q],[-k,J,q]],ft=[[-.41,.59,q],[.41,.59,q],[.46,.74,q],[-.46,.74,q]],ot=[[-.39,.612,q+.024],[.39,.612,q+.024],[.43,.716,q+.024],[-.43,.716,q+.024]];for(let gt=0;gt<4;gt++){const At=(gt+1)%4;M(t,dt[gt],dt[At],ft[At],ft[gt],n,!0),M(t,ft[gt],ft[At],ot[At],ot[gt],n,!0)}M(t,ot[0],ot[1],ot[2],ot[3],Wt(n,.88),!0)}else M(t,[-k,.3,q],[k,.3,q],[k,J,q],[-k,J,q],n,X<0);M(t,[-k,J,q],[k,J,q],[k-.08,it,q],[-k+.08,it,q],n,X<0);const V=q+X*.008;for(const dt of[-1,1])M(e,...Qd(i,X,dt,V,k,J,it),X>0?F(14477800):F(12003881),dt!==X,X>0?1.1:.6);X>0?M(e,[-.48,.39,V],[.48,.39,V],[.53,.54,V],[-.53,.54,V],d):g&&M(e,[-.12,.76,V],[.12,.76,V],[.12,.8,V],[-.12,.8,V],d,!0);const $=q+X*.012;M(e,[-.2,.44,$],[.2,.44,$],[.2,.55,$],[-.2,.55,$],F(14014927),X<0)}e.box(-.7,.23,w+.22,.7,.69,x-.22,d,null);const et=(X,q,k,J)=>[X,A+J*Math.sin(k)*Math.sin(.4*Math.PI),q+J*Math.cos(k)];for(const X of[-1,1])for(const q of[R,O]){const k=X*.69,J=X*.9,it=X*.912;for(let V=0;V<8;V++){const $=V*Math.PI/4,dt=(V+1)*Math.PI/4,ft=et(J,q,$,.34),ot=et(J,q,dt,.34);M(e,et(k,q,$,.34),ft,ot,et(k,q,dt,.34),u,X<0),X>0?e.tri(J,A,q,...ot,...ft,u):e.tri(J,A,q,...ft,...ot,u)}for(let V=0;V<6;V++){const $=et(it,q,V*Math.PI/3,.188),dt=et(it,q,(V+1)*Math.PI/3,.188),ft=V%2?f:p;X>0?e.tri(X*.905,A,q,...dt,...$,ft):e.tri(X*.905,A,q,...$,...dt,ft)}}}function ea(i,t,e,n,s,r){const o=-t/2,a=t*.12,l=t/2,c=e/2,h=c*.5,u=Wt(s,.72);for(const f of[-1,1])f>0?(i.quad(h,0,o,c*.88,n,o,c,n,a,h,0,a,s),i.quad(h,0,a,c,n,a,0,n*1.12,l,0,.1,l*.86,s)):(i.quad(-h,0,a,-c,n,a,-c*.88,n,o,-h,0,o,s),i.quad(0,.1,l*.86,0,n*1.12,l,-c,n,a,-h,0,a,s));i.quad(-h,0,o,-c*.88,n,o,c*.88,n,o,h,0,o,u),i.quad(-h,0,o,h,0,o,h,0,a,-h,0,a,u),i.tri(-h,0,a,h,0,a,0,.1,l*.86,u);const d=n*.8;i.quad(-c*.84,d,o+.05,c*.84,d,o+.05,c*.95,d,a,-c*.95,d,a,r),i.tri(-c*.95,d,a,c*.95,d,a,0,d,l*.95,r)}function L3(i,t){const e=new ee,n=F(16119280);if(i===0)ea(e,4.6,1.9,.75,t()<.5?F(12962767):gi[Math.floor(t()*6)],F(10133668)),e.box(-.2,.55,-2.65,.2,1.25,-2.25,F(1974822)),e.box(-.75,.6,-.9,.75,.72,-.5,F(9138002)),e.box(-.75,.6,.4,.75,.72,.8,F(9138002));else if(i===1){const s=gi[Math.floor(t()*gi.length)];ea(e,7.4,2.7,1.25,n,F(15131350)),e.box(-1.37,.72,-3.7,1.37,.9,3,s,null),e.box(-1.05,1,-1.2,1.05,2.25,1.9,n,F(15329248)),e.quad(-1,1.45,1.92,1,1.45,1.92,.9,2.2,1.92,-.9,2.2,1.92,F(2240572),.4),e.box(-1.06,1.5,-.9,-1.05,2.1,1.6,F(2240572),null),e.box(1.05,1.5,-.9,1.06,2.1,1.6,F(2240572),null),e.box(-.9,2.25,-1,.9,2.33,1.2,n),e.cyl(0,2.33,-.6,.03,.02,1.6,4,F(9278358))}else ea(e,9,2.8,1.3,t()<.6?n:F(2377070),F(14208952)),e.box(-.85,1.05,-1.6,.85,1.55,1.6,n,F(15329248)),e.cyl(0,1.05,.9,.08,.05,11.5,5,F(14014682)),e.box(-.06,2.45,-3,.06,2.57,.9,F(14014682)),e.blob(0,2.72,-1.05,.17,.17,1.9,5,3,F(3104666)),e.quad(-.01,12.4,.9,.01,12.4,.9,.01,1.4,4.4,-.01,1.4,4.4,F(10133154));return e.build()}function _3(i){const t=new ee;return ea(t,4.2,1.5,.55,F(16119280),F(14736588)),t.cyl(0,.45,.5,.04,.03,6,4,F(14014682)),t.tri(.02,6.3,.5,.02,1.1,.45,.6,1.2,-2,i),t.tri(.02,4.6,.6,.3,1,1.9,.02,1,.6,F(16250866)),t.blob(.35,.95,-.9,.22,.4,.22,5,3,F(14238767)),t.build()}function T3(i,t){const e=new ee,n=8,s=9,r=2.6;for(let o=0;o<n;o++){const a=-1.15+o/n*2.3,l=-1.15+(o+1)/n*2.3,c=Math.sin(a)*s*.5,h=Math.cos(a)*s*.42,u=Math.sin(l)*s*.5,d=Math.cos(l)*s*.42,f=o===0||o===n-1||o===3||o===4?t:i;e.quad(c,h,-r/2,u,d,-r/2,u,d,r/2,c,h,r/2,f)}return e.build()}function E3(i,t){const e=new ee;return e.box(-.22,0,-.75,.22,.06,.75,i),e.blob(-.25,.75,0,.2,.62,.22,5,3,t),e.blob(-.42,1.48,0,.13,.14,.13,5,3,F(14264711)),e.build()}function C3(i){const t=new ee;return t.blob(0,.02,0,.27,.05,1.05,6,2,i),t.blob(0,.42,-.1,.2,.4,.18,5,3,F(1976112)),t.blob(0,.9,-.1,.12,.13,.12,5,3,F(14264711)),t.build()}function b3(i){const t=new Map;for(const r of i){if(r.cls>1||!r.name||r.flags)continue;const o=t.get(r.name)??[];o.push(r),t.set(r.name,o)}const e=[],n=(r,o)=>o?[r[r.length-3],r[r.length-1]]:[r[0],r[2]],s=r=>{const o=new Float32Array(r.length);for(let a=0;a<r.length/3;a++)o.set(r.subarray(a*3,a*3+3),r.length-3-a*3);return o};for(const r of t.values()){const o=r.map(l=>l.pts),a=r[0].width;for(;o.length;){let l=Array.from(o.pop()),c=!0;for(;c;){c=!1;for(let f=0;f<o.length;f++){const p=o[f],M=[l[l.length-3],l[l.length-1]],m=[l[0],l[2]],g=(v,L)=>Math.hypot(v[0]-L[0],v[1]-L[1])<2.5;let w=null,x=!0;if(g(M,n(p,!1))?w=p:g(M,n(p,!0))?w=s(p):g(m,n(p,!0))?(w=p,x=!1):g(m,n(p,!1))&&(w=s(p),x=!1),!!w){l=x?l.concat(Array.from(w.subarray(3))):Array.from(w.subarray(0,w.length-3)).concat(l),o.splice(f,1),c=!0;break}}}const h=new Float32Array(l),u=h.length/3,d=new Float32Array(u);for(let f=1;f<u;f++)d[f]=d[f-1]+Math.hypot(h[f*3]-h[f*3-3],h[f*3+2]-h[f*3-1]);d[u-1]>380&&e.push({pts:h,cum:d,length:d[u-1],width:a})}}return e}const Fi=(i,t)=>`${Math.round(i*4)}_${Math.round(t*4)}`;function vc(i,t=2,e=320){if(i.length<=(e<320?24:96)||t===0)return[i];let n=1/0,s=-1/0,r=1/0,o=-1/0;for(const u of i)n=Math.min(n,u.x),s=Math.max(s,u.x),r=Math.min(r,u.z),o=Math.max(o,u.z);const a=s-n,l=o-r;if(Math.max(a,l)<e)return[i];const c=a>l?"x":"z";i.sort((u,d)=>u[c]-d[c]);const h=Math.floor(i.length/2);return[...vc(i.slice(0,h),t-1,e),...vc(i.slice(h),t-1,e)]}class A3{constructor(t,e,n,s,r){G(this,"group",new $e);G(this,"afloat",new $e);G(this,"boats",[]);G(this,"dinghies",[]);G(this,"kites",[]);G(this,"kiteLines");G(this,"surfers",[]);G(this,"traffic");G(this,"trafficTrim");G(this,"cars",[]);G(this,"parkedAt",new Map);G(this,"parkedSets",[]);G(this,"hiddenCars",new Set);G(this,"cabinCar");G(this,"drivenAt",new Map);G(this,"drivenSets",[]);G(this,"carMat",Rs());G(this,"carGlass",S3());G(this,"tmpE",new Sn);G(this,"nothing",new qt().makeScale(0,0,0));G(this,"gulls");G(this,"gullState",[]);G(this,"tmpM",new qt);G(this,"tmpQ",new vn);G(this,"tmpP",new K);G(this,"up",new K(0,1,0));G(this,"one",new K(1,1,1));G(this,"contact");this.ctx=t,this.closeCarShadows=n,this.roadSurfaceAt=s,this.hostCarLift=r,this.group.name="life",this.group.add(this.afloat);const o=this.carMat;this.addParkedCars(),this.addTraffic(o),this.addBoats(o,e),this.addKites(o),this.addSurfers(o,e),this.addPeople(e),this.addGulls(e),this.update(0,0)}setTide(t){this.afloat.position.y=t}sit(t,e,n,s){const r=this.ctx.hf,o=Math.sin(n),a=Math.cos(n),l=(f,p)=>this.roadSurfaceAt(f,p)??r.yAt(f,p),c=l(t+o*1.3,e+a*1.3),h=l(t-o*1.3,e-a*1.3),u=l(t-a*.8,e+o*.8),d=l(t+a*.8,e-o*.8);return this.tmpQ.setFromEuler(this.tmpE.set(-Math.atan2(c-h,2.6),n,Math.atan2(d-u,1.6),"YXZ")),this.tmpM.compose(this.tmpP.set(t,(c+h+u+d)/4+s,e),this.tmpQ,this.one)}carShapes(t){return t?Mc(t-1):{body:Kd(),trim:void 0,panes:void 0}}makeCabinCar(t,e){const n=new ee,s=new ee;wc(t,n,n,e,s);const r=new $e,o=new Jt(n.build(),this.carMat);o.name="vehicle-cabin-shell",o.castShadow=o.receiveShadow=!0;const a=new Jt(s.build(),Is(new pn({vertexColors:!0,transparent:!0,opacity:.34,depthTest:!0,depthWrite:!1,side:ye,forceSinglePass:!0})));return a.name="vehicle-window-panes",r.add(o,a),{group:r,shell:o,panes:a,remove(){r.removeFromParent(),o.geometry.dispose(),a.geometry.dispose(),a.material.dispose()}}}makeTrafficCar(t,e,n,s,r){const o=new ee,a=F(e);wc(t,o,o,a);const l=o.build(),c=l.boundingBox,h=(M,m)=>Math.min(1,M/m),u=new K(h(n,Math.max(-c.min.x,c.max.x)),h(r,c.max.y),h(s,Math.max(-c.min.z,c.max.z))),d=new Jt(l,this.carMat);d.name="traffic-stock-shell",d.castShadow=d.receiveShadow=!0,d.scale.copy(u);const f=new $e;f.name=["traffic-sedan","traffic-wagon","traffic-ute"][t],f.matrixAutoUpdate=!1,f.visible=!1,f.add(d),this.group.add(f);let p;return{mesh:f,scale:u,setCabin:M=>{M&&!p&&(p=this.makeCabinCar(t,a),p.group.scale.copy(u),f.add(p.group)),p&&(p.group.visible=M),d.visible=!M},remove:()=>{f.removeFromParent(),l.dispose(),p==null||p.remove()}}}addParkedCars(){const{town:t,hf:e,paths:n}=this.ctx,s=t.cars,r=s.length/Us,o=[[],[],[],[]],a=new Set,l=(u,d)=>`${Math.round(u/7)}_${Math.round(d/7)}`;for(let u=0;u<r;u++){const d=s[u*Us]/4,f=s[u*Us+1]/4;if(this.ctx.isClear(d,f)||!this.ctx.isDetail(d,f)&&this.ctx.roads.nearest(d,f,5.5))continue;const p=1+(s[u*Us+3]+u)%3;o[p].push({x:d,z:f,heading:s[u*Us+2]/10*(Math.PI/180),colour:Hs[(s[u*Us+3]*7+u)%Hs.length]}),a.add(l(d,f))}const c=Ue(911);let h=0;for(const u of n){if(h>=1100||u.width<3.4||u.width>12)continue;const d=u.pts.length/3;let f=20+c()*60;for(let p=1;p<d;p++){const M=u.pts[(p-1)*3],m=u.pts[(p-1)*3+2],g=u.pts[p*3],w=u.pts[p*3+2],x=Math.hypot(g-M,w-m);if(f-=x,f>0||x<.01)continue;f=28+c()*70;const v=c()<.5?1:-1,L=(g-M)/x,_=(w-m)/x,y=Math.max(u.width/2-.55,1.5),S=g+_*y*v,E=w-L*y*v,T=Math.floor(c()*Hs.length),C=Math.floor(c()*3);if(e.metresAt(S,E)<.6||!e.inside(S,E,30)||this.ctx.isClear(S,E))continue;let R=!0;for(let O=-1;O<=1&&R;O++)for(let A=-1;A<=1;A++)if(a.has(`${Math.round(S/7)+O}_${Math.round(E/7)+A}`)){R=!1;break}R&&(a.add(l(S,E)),o[1+C].push({x:S,z:E,heading:Math.atan2(L*v,_*v),colour:Hs[T]}),h++)}}o.forEach((u,d)=>this.addParkedShape(u,d))}addParkedShape(t,e){if(!t.length)return;const n=Mc(e-1),s=n.body.boundingBox.clone().union(n.trim.boundingBox),r={halfWidth:Math.max(-s.min.x,s.max.x),halfLength:Math.max(-s.min.z,s.max.z),height:s.max.y},o=xc(e-1,!1),a=xc(e-1,!0);for(const l of vc(t,5,140)){const c=this.parkedSets.length,h=new Pe(n.body,this.carMat,l.length),u=new Pe(n.trim,this.carMat,l.length),d=new Pe(n.panes,this.carGlass,l.length),f=new Pe(o,this.carMat,l.length),p=new Pe(a,this.carMat,l.length);h.name="parked-car-near-body",u.name="parked-car-near-trim",d.name="parked-car-near-panes",f.name="parked-car-mid",p.name="parked-car-far";const M=[h,u,d,f,p],m=[h,f,p],g=new Dt;l.forEach((x,v)=>{const{x:L,z:_,heading:y,colour:S}=x,E=this.sit(L,_,y,.02);for(const T of M)T.setMatrixAt(v,E);g.set(S);for(const T of m)T.setColorAt(v,g);this.parkedAt.set(Fi(L,_),{set:c,k:v,x:L,y:E.elements[13],z:_,heading:y})});const w=new Vd([[h,u,d],[f],[p]],this.group);d.castShadow=!1,this.closeCarShadows&&this.addContactShadow(h),this.parkedSets.push({body:h,meshes:M,homeMatrices:Float32Array.from(h.instanceMatrix.array),lod:w,shape:e,envelope:r}),l.forEach(({x,z:v})=>{const L=Fi(x,v);this.hiddenCars.has(L)&&this.showParkedCar(this.parkedAt.get(L),!1)})}}addContactShadow(t){this.contact??(this.contact={geometry:new On(2.5,5.1).rotateX(-Math.PI/2).translate(0,.027,0),material:new Ve({transparent:!0,depthWrite:!1,vertexShader:`varying vec2 patchUV;
          void main(){patchUV=2.*uv-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 patchUV;
          void main(){float edge=length(max(abs(patchUV)-vec2(.49,.57),0.)/vec2(.50,.42));
            gl_FragColor=vec4(.012,.015,.016,.32*(1.-smoothstep(.05,1.,edge)));
            #include <colorspace_fragment>
          }`})});const e=new Pe(this.contact.geometry,this.contact.material,t.count);e.name="parked-car-contact",e.instanceMatrix=t.instanceMatrix,e.boundingSphere=t.boundingSphere,t.add(e)}addCars(t){const e=[[],[],[],[]];for(const n of t)e[1+(n.kind??0)%3].push(n);e.forEach((n,s)=>this.addParkedShape(n,s))}setControlledCar(t,e=0){var r,o,a;const n=t===null?void 0:t>=9e5?`t${t-9e5}`:Fi(t,e);if(n&&!this.parkedAt.has(n)&&!this.drivenAt.has(n))return!1;const s=(r=this.cabinCar)==null?void 0:r.key;if(s===n)return!0;(a=(o=this.cabinCar)==null?void 0:o.view)==null||a.remove(),this.cabinCar=n?{key:n}:void 0;for(const l of[s,n]){if(l===void 0)continue;const c=!this.hiddenCars.has(l),h=this.drivenAt.get(l),u=this.parkedAt.get(l);h?this.showDrivenCar(l,h,c):u&&this.showParkedCar(u,c)}return!0}showCabinCar(t,e,n,s){const r=this.cabinCar;if((r==null?void 0:r.key)!==t)return!1;if(n&&!r.view){const o=this.parkedAt.get(t),a=this.drivenAt.get(t),l=o&&this.parkedSets[o.set],c=new Dt;o&&l?l.body.getColorAt(o.k,c):a&&this.drivenSets[a.set].body.getColorAt(a.k,c);const h=(l==null?void 0:l.shape)??(a==null?void 0:a.set)??1,u=r.view=this.makeCabinCar(Math.max(0,h-1),[c.r,c.g,c.b]);u.group.name="native-close-car",u.group.matrixAutoUpdate=!1,this.contact&&(u.contact=new Pe(this.contact.geometry,this.contact.material,1),u.contact.name="parked-car-contact",u.group.add(u.contact)),this.group.add(u.group)}return r.view&&(r.view.group.visible=n,r.view.group.matrix.copy(e),r.view.group.matrixWorldNeedsUpdate=!0,r.view.contact&&(r.view.contact.visible=s)),!0}showParkedCar(t,e){const n=this.parkedSets[t.set],s=Fi(t.x,t.z),r=this.tmpM.fromArray(n.homeMatrices,t.k*16),o=!this.drivenAt.has(s)&&this.showCabinCar(s,r,e,!0),a=e&&!o?r:this.nothing;for(const l of n.meshes)l.setMatrixAt(t.k,a),l.instanceMatrix.needsUpdate=!0}setHiddenCars(t){const e=new Set(t.map(([n,s])=>Fi(n,s)));for(const[n,s]of this.parkedAt){const r=!e.has(n);if(r===!this.hiddenCars.has(n))continue;const o=this.drivenAt.get(n);o?this.showDrivenCar(n,o,r):this.showParkedCar(s,r)}this.hiddenCars=e}carBlocker(t,e){const n=this.drivenAt.get(t),s=n??e;return{id:[e.x,e.z],x:s.x,y:n?n.y+this.hostCarLift:e.y,z:s.z,heading:s.heading,...this.parkedSets[e.set].envelope}}parkedCarBlockers(){const t=[];for(const[e,n]of this.parkedAt)this.hiddenCars.has(e)||t.push(this.carBlocker(e,n));return t}parkedCarBlocker(t,e){const n=Fi(t,e),s=this.parkedAt.get(n);return s&&!this.hiddenCars.has(n)?this.carBlocker(n,s):null}nearestCar(t,e,n){let s=null;for(const[r,o]of this.parkedAt){if(this.hiddenCars.has(r))continue;const a=this.drivenAt.get(r)??o,l=Math.hypot(a.x-t,a.z-e);l<(s?s.distance:n)&&(s={id:[o.x,o.z],x:a.x,z:a.z,heading:a.heading,distance:l})}return this.cars.forEach((r,o)=>{const a=this.drivenAt.get(`t${o}`)??r,l=Math.hypot(a.x-t,a.z-e);l<(s?s.distance:n)&&(s={id:[9e5+o,0],x:a.x,z:a.z,heading:a.heading,distance:l})}),s}resetCar(t,e){var c,h;const n=t>=9e5?this.cars[t-9e5]:void 0,s=n?`t${t-9e5}`:Fi(t,e),r=this.drivenAt.get(s);if(!r)return!1;this.drivenAt.delete(s),((c=this.cabinCar)==null?void 0:c.key)===s&&((h=this.cabinCar.view)==null||h.remove(),this.cabinCar=void 0);const o=this.drivenSets[r.set],a=--o.n;if(r.k!==a)for(const[u,d]of this.drivenAt){if(d.set!==r.set||d.k!==a)continue;const f=new Dt;o.body.getColorAt(a,f),d.k=r.k,o.body.setColorAt(d.k,f),o.body.instanceColor.needsUpdate=!0,this.showDrivenCar(u,d,!this.hiddenCars.has(u));break}o.body.count=a,o.trim&&(o.trim.count=a),o.panes&&(o.panes.count=a),r.indicator&&(r.indicator.removeFromParent(),r.indicator.geometry.dispose(),r.indicator.material.dispose()),n&&(n.gone=!1);const l=this.parkedAt.get(s);return l&&!this.hiddenCars.has(s)&&this.showParkedCar(l,!0),!0}showDrivenCar(t,e,n){const s=this.drivenSets[e.set],r=this.showCabinCar(t,e.matrix,n,!1),o=n&&!r?e.matrix:this.nothing;s.body.setMatrixAt(e.k,o),s.body.instanceMatrix.needsUpdate=!0;for(const a of[s.trim,s.panes])a&&(a.setMatrixAt(e.k,o),a.instanceMatrix.needsUpdate=!0);e.indicator&&(Jd(e.indicator,n?e.signal:0),e.indicator.visible&&(e.indicator.matrix.copy(e.matrix),e.indicator.matrixWorldNeedsUpdate=!0))}driveCar(t,e,n,s,r,o,a=0,l=0,c=0){const h=t>=9e5?this.cars[t-9e5]:void 0,u=h?`t${t-9e5}`:Fi(t,e),d=h?void 0:this.parkedAt.get(u);if(!d&&!h)return!1;let f=this.drivenAt.get(u);if(!f){if(this.drivenAt.size>=ta||this.hiddenCars.has(u))return!1;const p=d?this.parkedSets[d.set].shape:this.trafficTrim?1:0;let M=this.drivenSets[p];if(!M){const g=this.carShapes(p);M=this.drivenSets[p]={body:new Pe(g.body,this.carMat,ta),trim:g.trim?new Pe(g.trim,this.carMat,ta):void 0,panes:g.panes?new Pe(g.panes,this.carGlass,ta):void 0,n:0};for(const w of[M.body,M.trim,M.panes])w&&(w.count=0,w.frustumCulled=!1,w.castShadow=w!==M.panes,this.group.add(w))}f={set:p,k:M.n++,x:n,y:s,z:r,heading:o,matrix:new qt,signal:c},this.drivenAt.set(u,f),M.body.count=M.n,M.trim&&(M.trim.count=M.n),M.panes&&(M.panes.count=M.n);const m=new Dt;d?(this.parkedSets[d.set].body.getColorAt(d.k,m),this.showParkedCar(d,!1)):(this.traffic.getColorAt(t-9e5,m),h.gone=!0),M.body.setColorAt(f.k,m),M.body.instanceColor.needsUpdate=!0}return f.x=n,f.y=s,f.z=r,f.heading=o,f.signal=c,this.tmpQ.setFromEuler(this.tmpE.set(-a,o,l,"YXZ")),f.matrix.compose(this.tmpP.set(n,s+this.hostCarLift,r),this.tmpQ,this.one),c&&!f.indicator&&(f.indicator=qd(f.set-1),f.indicator.matrixAutoUpdate=!1,this.group.add(f.indicator)),this.showDrivenCar(u,f,!this.hiddenCars.has(u)),!0}addTraffic(t){const e=b3(this.ctx.paths);if(!e.length)return;const n=e.reduce((c,h)=>c+h.length,0),s=0,r=Ue(77),o=this.ctx.hasDetail?Mc(0):null,a=this.traffic=new Pe(o?o.body:Kd(),t,s);if(a.instanceMatrix.setUsage(ji),a.frustumCulled=!1,o){const c=this.trafficTrim=new Pe(o.trim,t,s);c.instanceMatrix.setUsage(ji),c.frustumCulled=!1,c.castShadow=!0,this.group.add(c)}const l=new Dt;for(let c=0;c<s;c++){let h=r()*n,u=e[0];for(const d of e)if((h-=d.length)<=0){u=d;break}this.cars.push({route:u,s:r()*u.length,dir:r()<.5?1:-1,speed:9+r()*6,x:0,z:0,heading:0}),a.setColorAt(c,l.set(Hs[Math.floor(r()*Hs.length)]))}a.castShadow=!0,this.group.add(a)}addBoats(t,e){var c;const{hf:n}=this.ctx,s=Ue(451),r=((c=e.jetty)==null?void 0:c.head)??new K(380,0,-117),o=[];for(let h=0;h<4e3&&o.length<16;h++){const u=s()*Math.PI*2,d=55+s()*420,f=r.x+Math.cos(u)*d,p=r.z+Math.sin(u)*d;n.metresAt(f,p)>-1.9||!n.inside(f,p,40)||o.some(([M,m])=>Math.hypot(M-f,m-p)<26)||o.push([f,p])}const a=2.2+s()*.4;o.forEach(([h,u],d)=>{const f=d%5===0?2:d%2?0:1,p=new Jt(L3(f,s),t);p.position.set(h,0,u),p.rotation.y=a+(s()-.5)*.5,p.castShadow=!0,this.afloat.add(p),this.boats.push({obj:p,phase:s()*6.28,y:f===0?-.22:-.42})});const l=[F(16250866),F(15222589),F(3117008),F(15909424)];for(let h=0;h<600&&this.dinghies.length<4;h++){const u=s()*Math.PI*2,d=150+s()*900,f=r.x+Math.cos(u)*d,p=r.z+160+Math.sin(u)*d*.5,M=45+s()*70,m=30+s()*40;let g=n.inside(f,p,160);for(let x=0;x<12&&g;x++){const v=x/12*Math.PI*2;n.metresAt(f+Math.cos(v)*M,p+Math.sin(v)*m)>-1.5&&(g=!1)}if(!g||this.dinghies.some(x=>Math.hypot(x.cx-f,x.cz-p)<170))continue;const w=new Jt(_3(l[this.dinghies.length%l.length]),t);w.castShadow=!0,this.afloat.add(w),this.dinghies.push({obj:w,cx:f,cz:p,rx:M,rz:m,phase:s()*6.28,speed:(2.2+s())/Math.max(M,m)})}}addKites(t){const{hf:e,town:n}=this.ctx,s=Ue(990),[r,o]=En(n.meta,-38.6385,145.714),[a,l]=En(n.meta,-38.645,145.731),c=[];for(let d=0;d<3e3&&c.length<6;d++){const f=r+s()*(a-r),p=o+s()*(l-o);e.metresAt(f,p)>-1.6||c.some(M=>Math.hypot(M.x-f,M.z-p)<110)||c.push(new K(f,0,p))}const h=new Float32Array(c.length*12);c.forEach((d,f)=>{let p=85;for(;p>15&&(e.metresAt(d.x+.65*p,d.z+.76*p)>-1.2||e.metresAt(d.x-.65*p,d.z-.76*p)>-1.2);)p-=10;const M=gi[Math.floor(s()*7)],m=gi[Math.floor(s()*7)],g=new Jt(T3(M,m===M?gi[7]:m),t),w=new Jt(E3(gi[Math.floor(s()*7)],F(1976112)),t);g.castShadow=!0,this.afloat.add(g,w),this.kites.push({base:d,reach:p,phase:s()*6.28,speed:.12+s()*.06,kite:g,rider:w})});const u=new Ae;u.setAttribute("position",new Ce(h,3).setUsage(ji)),this.kiteLines=new Zh(u,Is(new Vh({color:15921906,transparent:!0,opacity:.7}))),this.kiteLines.frustumCulled=!1,this.afloat.add(this.kiteLines)}addSurfers(t,e){if(!e.surf)return;const{hf:n}=this.ctx,s=Ue(31),[r,o]=e.surf.seaward,a=e.surf.beach;let l=20;for(;l<420&&n.metresAt(a.x+r*l,a.z+o*l)>-2;)l+=5;for(let c=0;c<9;c++){const h=(c-4)*13+(s()-.5)*8,u=l+(s()-.5)*30,d=a.x+r*u-o*h,f=a.z+o*u+r*h,p=new Jt(C3(gi[Math.floor(s()*gi.length)]),t);p.position.set(d,0,f),p.rotation.y=Math.atan2(r,o)+(s()-.5)*.8,this.afloat.add(p),this.surfers.push({obj:p,phase:s()*6.28})}}addPeople(t){const{hf:e,town:n,paths:s,roads:r,footprints:o}=this.ctx,a=Ue(2026),l=[],c=[],h=(N,P)=>o.some(j=>{if(Math.hypot(N-j.cx,P-j.cz)>Math.max(j.obb.w,j.obb.d))return!1;let z=!1;for(let Q=0,et=j.poly.length-2;Q<j.poly.length;et=Q,Q+=2){const X=j.poly[Q],q=j.poly[Q+1],k=j.poly[et],J=j.poly[et+1];q>P!=J>P&&N<(k-X)*(P-q)/(J-q)+X&&(z=!z)}return z}),u=(N,P)=>!r.nearest(N,P,6.4)&&!h(N,P),d=(N,P,j,z,Q,et,X=0)=>{for(let q=0,k=0;q<z*40&&k<z;q++){const J=a()*Math.PI*2,it=Math.sqrt(a())*j,V=N+Math.cos(J)*it,$=P+Math.sin(J)*it,dt=e.metresAt(V,$);dt<Q||dt>et||!u(V,$)||(l.push(V,e.yAt(V,$),$),a()<X&&c.push(V+1.2,e.yAt(V+1.2,$),$+.6),k++)}};t.surf&&d(t.surf.beach.x,t.surf.beach.z,130,60,1.5,3,.32);const[f,p]=En(n.meta,-38.63575,145.729);d(f,p,120,34,1.5,2.4,.3);const[M,m]=En(n.meta,-38.6356,145.7337);d(M,m,110,26,1.5,2.6,.2);const[g,w]=En(n.meta,-38.63194,145.72681);d(g,w,55,14,0,99);const[x,v]=En(n.meta,-38.63385,145.7285);for(const N of s){if(N.cls>3||N.flags)continue;const P=N.pts.length/3;for(let j=1;j<P;j++){const z=N.pts[j*3],Q=N.pts[j*3+2];if(Math.hypot(z-x,Q-v)>300||a()>.42||this.ctx.isClear(z,Q))continue;const et=z-N.pts[j*3-3],X=Q-N.pts[j*3-1],q=Math.hypot(et,X)||1,k=a()<.5?1:-1,J=N.width/2+2.3+a()*1,it=z-X/q*J*k,V=Q+et/q*J*k;u(it,V)&&l.push(it,e.yAt(it,V),V)}}if(t.jetty){const N=t.jetty.points;for(let P=0;P<N.length-1;P++)for(let j=0;j<3;j++){const z=a();l.push(N[P][0]+(N[P+1][0]-N[P][0])*z+(a()-.5)*2,pc,N[P][1]+(N[P+1][1]-N[P][1])*z+(a()-.5)*2)}}const L=l.length/3,_=new ee;_.cyl(0,0,0,.17,.22,.85,5,F(2765632)),_.cyl(0,.85,0,.24,.2,.6,5,F(16777215),F(16777215));const y=new ee;y.blob(0,1.6,0,.14,.15,.14,5,3,F(14264711));const S=new Lo({vertexColors:!0}),E=N=>(N.deleteAttribute("glow"),N),T=new Pe(E(_.build()),S,L),C=new Pe(E(y.build()),S,L),R=new Dt,O=[16777215,15255976,12159590,9068354];for(let N=0;N<L;N++){const P=.92+a()*.2;this.tmpQ.setFromAxisAngle(this.up,a()*6.28),this.tmpM.compose(this.tmpP.set(l[N*3],l[N*3+1],l[N*3+2]),this.tmpQ,new K(P,P,P)),T.setMatrixAt(N,this.tmpM),C.setMatrixAt(N,this.tmpM),T.setColorAt(N,R.set(Xd[Math.floor(a()*Xd.length)])),C.setColorAt(N,R.set(O[Math.floor(a()*O.length)]))}T.computeBoundingSphere(),C.computeBoundingSphere(),this.group.add(T,C);const A=new ee;A.cyl(0,0,0,.03,.03,2,4,F(14277081)),A.cyl(0,1.75,0,1.25,0,.5,8,F(16777215));const U=new Pe(E(A.build()),S,c.length/3);for(let N=0;N<c.length/3;N++)this.tmpQ.setFromAxisAngle(new K(1,0,0),(a()-.5)*.3),U.setMatrixAt(N,this.tmpM.compose(this.tmpP.set(c[N*3],c[N*3+1],c[N*3+2]),this.tmpQ,this.one)),U.setColorAt(N,R.set([14826299,3117008,15909424,3715691,15764004,16053490][Math.floor(a()*6)]));U.castShadow=!0,U.computeBoundingSphere(),this.group.add(U)}addGulls(t){if(!t.jetty)return;const e=Ue(8),n=16;for(let r=0;r<n;r++)this.gullState.push({cx:t.jetty.head.x+(e()-.5)*90,cz:t.jetty.head.z+(e()-.5)*90,r:18+e()*55,h:pc+6+e()*16,w:(.25+e()*.3)*(e()<.5?1:-1),phase:e()*6.28});const s=new Ae;s.setAttribute("position",new Ce(new Float32Array(n*18),3).setUsage(ji)),this.gulls=new Jt(s,Is(new pn({color:16185074,side:ye}))),this.gulls.frustumCulled=!1,this.group.add(this.gulls)}updateParkedLod(t,e,n){for(const s of this.parkedSets)s.lod.update(t,e,n)}update(t,e){for(const n of this.boats)n.obj.rotation.z=Math.sin(e*.9+n.phase)*.04,n.obj.rotation.x=Math.sin(e*.7+n.phase*1.7)*.025,n.obj.position.y=n.y+Math.sin(e*1.1+n.phase)*.06;for(const n of this.dinghies){const s=n.phase+e*n.speed;n.obj.position.set(n.cx+Math.cos(s)*n.rx,-.15,n.cz+Math.sin(s)*n.rz),n.obj.rotation.y=Math.atan2(-Math.sin(s)*n.rx,Math.cos(s)*n.rz),n.obj.rotation.z=.12+Math.sin(e*.8+n.phase)*.04}for(const n of this.surfers)n.obj.position.y=-.05+Math.sin(e*.9+n.phase)*.22;if(this.kiteLines){const n=this.kiteLines.geometry.getAttribute("position");this.kites.forEach((s,r)=>{const o=Math.sin(e*s.speed*6.28+s.phase),a=Math.cos(e*s.speed*6.28+s.phase)>=0?1:-1,l=s.base.x+.65*s.reach*o,c=s.base.z+.76*s.reach*o;s.rider.position.set(l,.05,c),s.rider.rotation.y=Math.atan2(.65*a,.76*a),s.rider.rotation.z=.28;const h=e*1.3+s.phase,u=l+12+a*5+Math.sin(h)*4.5,d=c-10+Math.cos(h)*1.5,f=17+Math.sin(h*2)*2.4;s.kite.position.set(u,f,d),s.kite.lookAt(l,1.2,c),s.kite.rotateX(-Math.PI/2),n.setXYZ(r*4,l-.3,1.25,c),n.setXYZ(r*4+1,u-2.6,f-1,d),n.setXYZ(r*4+2,l-.3,1.25,c),n.setXYZ(r*4+3,u+2.6,f-1,d)}),n.needsUpdate=!0}if(this.traffic&&(this.cars.forEach((n,s)=>{var x,v;if(n.gone){this.traffic.setMatrixAt(s,this.nothing),(x=this.trafficTrim)==null||x.setMatrixAt(s,this.nothing);return}const r=n.route;n.s+=n.dir*n.speed*t,n.s>r.length&&(n.s=r.length,n.dir=-1),n.s<0&&(n.s=0,n.dir=1);let o=0,a=r.cum.length-1;for(;a-o>1;){const L=o+a>>1;r.cum[L]<=n.s?o=L:a=L}const l=(n.s-r.cum[o])/(r.cum[a]-r.cum[o]||1),c=r.pts[o*3],h=r.pts[o*3+2],u=r.pts[a*3],d=r.pts[a*3+2];let f=u-c,p=d-h;const M=Math.hypot(f,p)||1;f=f/M*n.dir,p=p/M*n.dir;const m=Math.min(r.width*.24,2),g=c+(u-c)*l+p*m,w=h+(d-h)*l-f*m;n.x=g,n.z=w,n.heading=Math.atan2(f,p),this.traffic.setMatrixAt(s,this.sit(g,w,n.heading,.02)),(v=this.trafficTrim)==null||v.setMatrixAt(s,this.tmpM)}),this.traffic.instanceMatrix.needsUpdate=!0,this.trafficTrim&&(this.trafficTrim.instanceMatrix.needsUpdate=!0)),this.gulls){const n=this.gulls.geometry.getAttribute("position");this.gullState.forEach((s,r)=>{const o=s.phase+e*s.w,a=s.cx+Math.cos(o)*s.r,l=s.cz+Math.sin(o)*s.r,c=s.h+Math.sin(o*2.3)*1.5,h=s.w>0?1:-1,u=-Math.sin(o)*h,d=Math.cos(o)*h,f=d,p=-u,M=Math.sin(e*7+s.phase*3)*.45,m=r*6;n.setXYZ(m,a+u*.35,c,l+d*.35),n.setXYZ(m+1,a-u*.3,c,l-d*.3),n.setXYZ(m+2,a+f*.85,c+M,l+p*.85),n.setXYZ(m+3,a+u*.35,c,l+d*.35),n.setXYZ(m+4,a-f*.85,c+M,l-p*.85),n.setXYZ(m+5,a-u*.3,c,l-d*.3)}),n.needsUpdate=!0}}}const wn=(i,t,e)=>{const n=[],s=[];for(let r=0;r<i.length;r++){const o=i[r],a=i[(r+1)%i.length],l=t(o)-e,c=t(a)-e;if(l<=1e-9&&n.push(o),l>=-1e-9&&s.push(o),l<-1e-9&&c>1e-9||l>1e-9&&c<-1e-9){const h=l/(l-c),u=new Float64Array(o.length);for(let d=0;d<u.length;d++)u[d]=o[d]+(a[d]-o[d])*h;n.push(u),s.push(u)}}return[n,s]},yc=(i,t)=>{const e=[];for(let n of i){let s=1/0,r=-1/0;for(const o of n){const a=t(o);a<s&&(s=a),a>r&&(r=a)}for(let o=Math.floor(s+1e-9)+1;o<r-1e-9&&n.length>=3;o++){const[a,l]=wn(n,t,o);a.length>=3&&e.push(a),n=l}n.length>=3&&e.push(n)}return e};function Sc(i,t,e,n,s){const r=[Math.min(t[0],e[0],n[0]),Math.min(t[2],e[2],n[2]),Math.max(t[0],e[0],n[0]),Math.max(t[2],e[2],n[2])];let o=[[t,e,n]];for(const a of i.patches){if(r[0]>=a.xMax||r[2]<=a.xMin||r[1]>=a.zMax||r[3]<=a.zMin)continue;const l=[];for(const c of o){const[h,u]=wn(c,w=>w[0],a.xMin),[d,f]=wn(u,w=>w[0],a.xMax),[p,M]=wn(d,w=>w[2],a.zMin),[m,g]=wn(M,w=>w[2],a.zMax);for(const w of[h,f,p,g])w.length>=3&&l.push(w);m.length>=3&&$d(a,m,s)}o=l}for(const a of o)$d(i,a,s)}function $d(i,t,e){const n=o=>(o[0]-i.xMin)/i.dx,s=o=>(o[2]-i.zMin)/i.dz,r=o=>n(o)+s(o);if(t.length===3){const[o,a,l]=t,c=Math.min(n(o),n(a),n(l)),h=Math.max(n(o),n(a),n(l)),u=Math.min(s(o),s(a),s(l)),d=Math.max(s(o),s(a),s(l)),f=Math.min(r(o),r(a),r(l)),p=Math.max(r(o),r(a),r(l));if(Math.floor(c)===Math.floor(h-1e-9)&&Math.floor(u)===Math.floor(d-1e-9)&&Math.floor(f)===Math.floor(p-1e-9)){e(o,a,l);return}}for(const o of yc(yc(yc([t],n),s),r))for(let a=1;a+1<o.length;a++)e(o[0],o[a],o[a+1])}class na{constructor(t,e,n,s=!0,r){G(this,"fitted",{tri:this.emitFitted.bind(this)});this.hf=t,this.mesh=e,this.clearance=n,this.fitTerrain=s,this.coverage=r}quad(t,e,n,s,r,o,a,l,c,h,u,d,f,p=0){this.tri(t,e,n,s,r,o,a,l,c,f,p),this.tri(t,e,n,a,l,c,h,u,d,f,p)}edgeCrosses(t,e,n,s,r,o){const a=this.hf;for(let l=0;l<3;l++){const c=l===0?t:l===1?e:t+e,h=l===0?s:l===1?r:s+r,u=Math.max(c,h);for(let d=Math.floor(Math.min(c,h))+1;d<u;d++){const f=(d-c)/(h-c),p=a.xMin+(t+(s-t)*f)*a.dx,M=a.zMin+(e+(r-e)*f)*a.dz;if(n+(o-n)*f<a.yAt(p,M)+this.clearance)return!0}}return!1}needsFitting(t,e,n,s,r,o,a,l,c){const h=this.hf;if(e<h.yAt(t,n)+this.clearance||r<h.yAt(s,o)+this.clearance||l<h.yAt(a,c)+this.clearance)return!0;const u=(t-h.xMin)/h.dx,d=(n-h.zMin)/h.dz,f=(s-h.xMin)/h.dx,p=(o-h.zMin)/h.dz,M=(a-h.xMin)/h.dx,m=(c-h.zMin)/h.dz;if(this.edgeCrosses(u,d,e,f,p,r)||this.edgeCrosses(f,p,r,M,m,l)||this.edgeCrosses(M,m,l,u,d,e))return!0;const g=(f-u)*(m-d)-(p-d)*(M-u);if(Math.abs(g)<1e-12)return!1;const w=Math.min(h.nx-1,Math.floor(Math.max(u,f,M))),x=Math.min(h.nz-1,Math.floor(Math.max(d,p,m)));for(let v=Math.max(0,Math.ceil(Math.min(d,p,m)));v<=x;v++)for(let L=Math.max(0,Math.ceil(Math.min(u,f,M)));L<=w;L++){const _=((L-u)*(m-d)-(v-d)*(M-u))/g,y=((f-u)*(v-d)-(p-d)*(L-u))/g;if(_>=0&&y>=0&&_+y<=1&&e+_*(r-e)+y*(l-e)<h.y[v*h.nx+L]+this.clearance)return!0}return!1}tri(t,e,n,s,r,o,a,l,c,h,u=0){this.coverage?this.coverage.emit(this.fitted,t,e,n,s,r,o,a,l,c,h,u):this.emitFitted(t,e,n,s,r,o,a,l,c,h,u)}emitFitted(t,e,n,s,r,o,a,l,c,h,u){if(!this.fitTerrain){this.mesh.tri(t,e,n,s,r,o,a,l,c,h,u);return}if(!this.hf.patchOverlaps(Math.min(t,s,a),Math.min(n,o,c),Math.max(t,s,a),Math.max(n,o,c))&&!this.needsFitting(t,e,n,s,r,o,a,l,c)){this.mesh.tri(t,e,n,s,r,o,a,l,c,h,u);return}const f=m=>Math.max(m[1],this.hf.yAt(m[0],m[2])+this.clearance),p=[];let M=!1;if(Sc(this.hf,new Float64Array([t,e,n]),new Float64Array([s,r,o]),new Float64Array([a,l,c]),(m,g,w)=>{p.push([m,g,w]),M||(M=f(m)>m[1]||f(g)>g[1]||f(w)>w[1])}),!M){this.mesh.tri(t,e,n,s,r,o,a,l,c,h,u);return}for(const[m,g,w]of p)this.mesh.tri(m[0],f(m),m[2],g[0],f(g),g[2],w[0],f(w),w[2],h,u)}}const tf=i=>i[0],ef=i=>i[2],Lc=1.5,_c=.16,ia=Math.hypot(Lc,_c),Ws=12,nf=(i,t)=>(i+2048)*8192+t+2048;class D3{constructor(t,e,n){G(this,"bins",new Map);this.asphalt=t,this.marks=e,this.color=n}addDash(t,e,n,s,r,o,a=Lc,l=_c){const c={x:t+a*s,z:n+a*r,dx:s,dz:r,y:e+a*o,grade:o,hl:Math.min(a,Lc),hw:Math.min(l,_c),flat:!0,area:0,pieces:[]},h=nf(Math.floor(c.x/Ws),Math.floor(c.z/Ws));let u=this.bins.get(h);u||this.bins.set(h,u=[]),u.push(c)}tri(t,e,n,s,r,o,a,l,c,h,u=0){this.asphalt.tri(t,e,n,s,r,o,a,l,c,h,u);const d=Math.min(t,s,a)-ia,f=Math.max(t,s,a)+ia,p=Math.min(n,o,c)-ia,M=Math.max(n,o,c)+ia;for(let m=Math.floor(p/Ws);m<=Math.floor(M/Ws);m++)for(let g=Math.floor(d/Ws);g<=Math.floor(f/Ws);g++){const w=this.bins.get(nf(g,m));if(w)for(const x of w){if(x.x<d||x.x>f||x.z<p||x.z>M)continue;const v=(_,y,S)=>new Float64Array([(_-x.x)*x.dx+(S-x.z)*x.dz,y,-(_-x.x)*x.dz+(S-x.z)*x.dx]);let L=[v(t,e,n),v(s,r,o),v(a,l,c)];if(L=wn(L,tf,-x.hl)[1],L=wn(L,tf,x.hl)[0],L=wn(L,ef,-x.hw)[1],L=wn(L,ef,x.hw)[0],!(L.length<3)){x.pieces.push(L);for(let _=0;_<L.length;_++){const y=L[_],S=L[(_+1)%L.length];x.area+=(S[0]*y[2]-S[2]*y[0])/2,Math.abs(x.y+y[0]*x.grade-y[1])>.03&&(x.flat=!1)}}}}}finish(){for(const t of this.bins.values())for(const e of t){if(Math.abs(e.area)<3.4*e.hl*e.hw)continue;const n=s=>[e.x+s[0]*e.dx-s[2]*e.dz,s[1]+.05,e.z+s[0]*e.dz+s[2]*e.dx];if(e.flat&&Math.abs(e.area-4*e.hl*e.hw)<1e-4){const s=(r,o)=>n(new Float64Array([r,e.y+r*e.grade,o]));this.marks.quad(...s(-e.hl,e.hw),...s(e.hl,e.hw),...s(e.hl,-e.hw),...s(-e.hl,-e.hw),this.color)}else for(const s of e.pieces)for(let r=1;r+1<s.length;r++)this.marks.tri(...n(s[0]),...n(s[r]),...n(s[r+1]),this.color)}}}const N3=[{planted:!0,kerb:[-59.22,-306.8,-59.45,-306.43,-59.49,-306.21,-59.4,-305.78,-59.29,-305.59,-56.45,-303.46,-53.91,-301.78,-50.67,-300.02,-49.99,-299.8,-49.55,-299.92,-49.36,-300.06,-49.22,-300.25,-49.1,-300.69,-49.09,-308.86,-48.17,-317.46,-48.24,-317.92,-48.54,-318.29,-48.97,-318.45,-49.2,-318.45,-49.63,-318.26,-49.79,-318.09,-55.04,-310.95],top:[-58.95,-306.58,-59.13,-306.21,-59.02,-305.83,-56.25,-303.75,-53.73,-302.08,-50.53,-300.34,-49.98,-300.16,-49.61,-300.31,-49.45,-300.74,-49.43,-308.9,-48.52,-317.46,-48.57,-317.78,-48.75,-317.99,-49.13,-318.1,-49.52,-317.87,-54.76,-310.75],shrubs:[-58.19,-306.21,-56.25,-304.75,-54.25,-303.39,-52.17,-302.14,-50.25,-301.33,-50.25,-303.76,-50.24,-306.18,-50.23,-308.6,-50.01,-311.01,-49.76,-313.42,-49.5,-315.83,-50.35,-315.39,-51.78,-313.44,-53.22,-311.49,-54.75,-309.62,-56.47,-307.91]},{planted:!0,kerb:[-68.81,-312.71,-69,-312.31,-69.01,-312.08,-68.96,-311.86,-68.72,-311.49,-66.49,-309.5,-66.05,-309.4,-65.62,-309.52,-59.86,-315.18,-54.63,-322.31,-54.52,-322.53,-54.48,-323.03,-54.71,-323.47,-54.91,-323.62,-56.4,-324.23,-58.15,-325.31,-58.61,-325.34,-59.02,-325.14,-60.51,-323.12],top:[-68.51,-312.53,-68.66,-312.11,-68.45,-311.72,-66.32,-309.82,-66.06,-309.76,-65.8,-309.83,-60.12,-315.41,-54.93,-322.5,-54.84,-322.95,-54.99,-323.24,-56.58,-323.93,-58.26,-324.97,-58.54,-324.98,-58.79,-324.86,-60.23,-322.9],shrubs:[-67.77,-312.18,-65.97,-310.79,-64.24,-312.48,-62.52,-314.18,-60.79,-315.87,-59.35,-317.81,-57.93,-319.77,-56.5,-321.72,-56.86,-323.18,-58.76,-323.55,-60.22,-321.63,-61.73,-319.74,-63.24,-317.85,-64.75,-315.96,-66.26,-314.07]},{planted:!1,kerb:[-78.06,-300.93,-78.21,-300.49,-78.11,-300.04,-77.98,-299.85,-77.81,-299.69,-77.37,-299.54,-77.14,-299.55,-76.72,-299.75,-70.84,-304.75,-70.67,-304.94,-70.52,-305.42,-70.66,-305.9,-72.19,-307.3,-72.67,-307.39,-73.12,-307.22],top:[-77.75,-300.76,-77.84,-300.47,-77.78,-300.18,-77.63,-300,-77.23,-299.9,-76.92,-300.05,-71.09,-305,-70.89,-305.42,-70.97,-305.71,-72.35,-306.98,-72.64,-307.03,-72.91,-306.93],shrubs:[]},{planted:!1,kerb:[-46.55,-343.76,-49.68,-338.89,-49.69,-338.4,-49.45,-337.97,-49.25,-337.83,-48.62,-337.48,-47.98,-336.99,-47.75,-336.91,-47.27,-336.95,-46.88,-337.23,-46.44,-338.25,-45.08,-342.84,-45.07,-343.3,-45.28,-343.71,-45.68,-343.95,-45.91,-343.99,-46.14,-343.97],top:[-46.3,-343.49,-49.34,-338.78,-49.34,-338.49,-49.18,-338.21,-47.71,-337.27,-47.39,-337.29,-47.16,-337.46,-46.77,-338.37,-45.43,-342.89,-45.42,-343.21,-45.55,-343.46,-45.92,-343.64],shrubs:[]},{planted:!1,kerb:[-52.61,-329.85,-52.72,-329.39,-52.68,-329.16,-52.43,-328.76,-52.24,-328.62,-51.68,-328.47,-51.23,-328.48,-51.02,-328.58,-50.7,-328.91,-50.05,-330.16,-50.09,-330.68,-50.46,-331.49,-50.85,-331.78,-51.09,-331.84,-51.33,-331.83,-51.77,-331.62,-51.93,-331.43],top:[-52.28,-329.74,-52.36,-329.38,-52.17,-329.01,-51.64,-328.82,-51.22,-328.87,-50.99,-329.11,-50.4,-330.23,-50.44,-330.59,-50.74,-331.27,-51.12,-331.49,-51.55,-331.33],shrubs:[]}],R3=[{name:"A'Beckett Street",end:[-57.6,-332.8],back:3.5},{name:"The Esplanade",end:[-65.6,-305],back:3.4}],sf=[-58,-322],I3=4,rf=F(14276301),P3=F(11184031),U3=F(9674844),of=[F(6126908),F(7047746),F(5403453)],O3=F(9347934);function z3(i){let t=0;for(const e of i)!(e[2]&I3)||e[5].length<4||Math.hypot(e[5][0]/10-sf[0],e[5][1]/10-sf[1])<70&&t++;return t>=8}function F3(i,t,e){const n=new na(t,i,.05),s=(a,l,c)=>t.yAt(a,l)+e+c,r=a=>Array.from({length:a.length/2},(l,c)=>new Ct(a[c*2],a[c*2+1])),o=(a,l,c,h)=>{const u=(l.x-a.x)*(c.y-a.y)-(l.y-a.y)*(c.x-a.x)<0,[d,f]=u?[l,c]:[c,l];n.tri(a.x,s(a.x,a.y,.15),a.y,d.x,s(d.x,d.y,.15),d.y,f.x,s(f.x,f.y,.15),f.y,h)};i.frame();for(const a of N3){const l=r(a.kerb),c=r(a.top);for(let u=0;u<l.length;u++){const d=l[u],f=l[(u+1)%l.length],p=Math.max(1,Math.ceil(d.distanceTo(f)/3));for(let M=0;M<p;M++){const m=d.x+(f.x-d.x)*M/p,g=d.y+(f.y-d.y)*M/p,w=d.x+(f.x-d.x)*(M+1)/p,x=d.y+(f.y-d.y)*(M+1)/p;i.quad(m,s(m,g,-.2),g,w,s(w,x,-.2),x,w,s(w,x,.15),x,m,s(m,g,.15),g,rf)}}const h=[...l,...c];for(const[u,d,f]of Yn.triangulateShape(l,[c]))o(h[u],h[d],h[f],rf);for(const[u,d,f]of Yn.triangulateShape(c,[]))o(c[u],c[d],c[f],a.planted?U3:P3);for(let u=0;u<a.shrubs.length;u+=2){const d=a.shrubs[u],f=a.shrubs[u+1],p=.9+u*7%5*.1;i.blob(d,s(d,f,.15)+.2*p,f,.62*p,.45*p,.62*p,8,3,of[u/2%of.length],O3)}}}function k3(i,t){if(!i)return null;for(const e of R3){if(e.name!==i)continue;const n=t.length;if(Math.hypot(t[0]/10-e.end[0],t[1]/10-e.end[1])<.5)return{atStart:!0,back:e.back};if(Math.hypot(t[n-2]/10-e.end[0],t[n-1]/10-e.end[1])<.5)return{atStart:!1,back:e.back}}return null}const Nr=12,Tc=(i,t)=>Math.abs(i+130.6)<24&&Math.abs(t+627.1)<24;function B3(i){const t=[],e=[],n=[];function s([l,c,h]){let u=Nr*Nr,d=l,f=h,p=c;for(const[g,w]of t){const x=w[0]-g[0],v=w[2]-g[2],L=x*x+v*v;if(!L)continue;const _=Math.max(0,Math.min(1,((l-g[0])*x+(h-g[2])*v)/L)),y=g[0]+_*x,S=g[2]+_*v,E=(y-l)**2+(S-h)**2;E>=u||(u=E,d=y,f=S,p=g[1]+_*(w[1]-g[1]))}if(u===Nr*Nr)return c;const M=1-Math.sqrt(u)/Nr,m=M*M*(3-2*M);return c+m*(p+i.yAt(l,h)-i.yAt(d,f)-c)}function r(l,c){return l!=="Bayview Avenue"&&l!=="Reilly Street"?c:{tri(h,u,d,f,p,M,m,g,w,x,v){if(Tc(h,d)||Tc(f,M)||Tc(m,w)){const L=[h,u,d],_=[f,p,M],y=[m,g,w];if(e.push(L,_,y),l==="Bayview Avenue")t.push([L,_],[_,y],[y,L]);else{n.push({a:L,b:_,c:y,color:x,mask:v});return}}c.tri(h,u,d,f,p,M,m,g,w,x,v)}}}function o(l,c){const h=c[0]-l[0],u=c[2]-l[2],d=h*h+u*u,f=[];for(const[M,,m]of e){const g=((M-l[0])*h+(m-l[2])*u)/d;g>1e-6&&g<.999999&&Math.hypot(l[0]+g*h-M,l[2]+g*u-m)<1e-5&&f.push(g)}f.sort((M,m)=>M-m);const p=[l];for(let M=0;M<f.length;M++){const m=f[M];(!M||m-f[M-1]>1e-6)&&p.push([l[0]+m*h,l[1]+m*(c[1]-l[1]),l[2]+m*u])}return p}function a(l){for(const{a:c,b:h,c:u,color:d,mask:f}of n){const p=[...o(c,h),...o(h,u),...o(u,c)],M=(m,g,w)=>l.tri(m[0],s(m),m[2],g[0],s(g),g[2],w[0],s(w),w[2],d,f);if(p.length===3)M(c,h,u);else{const m=[(c[0]+h[0]+u[0])/3,(c[1]+h[1]+u[1])/3,(c[2]+h[2]+u[2])/3];for(let g=0;g<p.length;g++)M(m,p[g],p[(g+1)%p.length])}}n.length=0}return{pavement:r,finish:a}}const ki=16,sa=1e-6,af=(i,t)=>i*65536+t;function ra(i,t,e){return(t[0]-i[0])*(e[2]-i[2])-(t[2]-i[2])*(e[0]-i[0])}function lf(i){let t=0;for(let e=1;e+1<i.length;e++)t+=ra(i[0],i[e],i[e+1]);return Math.abs(t)/2}function G3(i,t){const e=[];let n=i;for(let s=0;s<t.length;s++){const r=t[s],o=t[(s+1)%t.length],[a,l]=wn(n,c=>ra(r,o,c),0);if(lf(a)<=sa)return[i];lf(l)>sa&&e.push(l),n=a}return e}class j3{constructor(){G(this,"cells",new Map);G(this,"seen",new Set)}reserve(t){if(t.length<3)return;const e=t.map(([o,a])=>new Float64Array([o,0,a]));ra(e[0],e[1],e[2])>0&&e.reverse();const n=t.map(([o])=>o),s=t.map(([,o])=>o),r={corners:e,minX:Math.min(...n),maxX:Math.max(...n),minZ:Math.min(...s),maxZ:Math.max(...s)};for(let o=Math.floor(r.minZ/ki);o<=Math.floor(r.maxZ/ki);o++)for(let a=Math.floor(r.minX/ki);a<=Math.floor(r.maxX/ki);a++){const l=af(a,o),c=this.cells.get(l);c?c.push(r):this.cells.set(l,[r])}}emit(t,e,n,s,r,o,a,l,c,h,u,d=0){const f=(r-e)*(h-s)-(a-s)*(l-e);if(Math.abs(f)<=2*sa)return;const p=new Float64Array([e,n,s]),M=new Float64Array([r,o,a]),m=new Float64Array([l,c,h]),g=f<0?[p,M,m]:[p,m,M],w=(A,U,N)=>t.tri(A[0],A[1],A[2],U[0],U[1],U[2],N[0],N[1],N[2],u,d),x=Math.min(e,r,l),v=Math.max(e,r,l),L=Math.min(s,a,h),_=Math.max(s,a,h),y=Math.floor(x/ki),S=Math.floor(v/ki),E=Math.floor(L/ki),T=Math.floor(_/ki),C=[];let R=[g];this.seen.clear();for(let A=E;A<=T;A++)for(let U=y;U<=S;U++){const N=af(U,A);let P=this.cells.get(N);P||this.cells.set(N,P=[]),C.push(P);for(const j of P)if(!(j.maxX<=x||v<=j.minX||j.maxZ<=L||_<=j.minZ||this.seen.has(j))&&(this.seen.add(j),R=R.flatMap(z=>G3(z,j.corners)),!R.length))return}for(const A of R)for(let U=1;U+1<A.length;U++)ra(A[0],A[U],A[U+1])<-2*sa&&w(A[0],A[U],A[U+1]);const O={corners:g,minX:x,maxX:v,minZ:L,maxZ:_};for(const A of C)A.push(O)}}const Ec=2,Cc=1,oa=(i,t)=>{const e=i[5],n=t?e.length-2:0;return[e[n]/10,e[n+1]/10]};function H3(i,t){const e=i.length;let n=0,s=0;for(let L=0;L<e;L++)n+=i[L],s+=t[L];n/=e,s/=e;let r=0,o=0,a=0,l=0,c=0,h=0,u=0;for(let L=0;L<e;L++){const _=i[L]-n,y=t[L]-s;r+=_*_,o+=y*y,a+=_*y,l+=_*_*_,c+=y*y*y,h+=_*y*y,u+=y*_*_}const d=r*o-a*a;if(Math.abs(d)<1e-9)return null;const f=(l+h)/2,p=(c+u)/2,M=(f*o-a*p)/d,m=(r*p-a*f)/d,g=n+M,w=s+m,x=Math.sqrt(M*M+m*m+(r+o)/e);let v=0;for(let L=0;L<e;L++)v=Math.max(v,Math.abs(Math.hypot(i[L]-g,t[L]-w)-x));return{x:g,z:w,r:x,worst:v}}function W3(i,t,e){const n=[],s=new Map,r=i.filter(d=>d[2]&Ec&&d[5].length>=4),o=r.map((d,f)=>f),a=d=>o[d]===d?d:o[d]=a(o[d]);for(let d=0;d<r.length;d++)for(let f=d+1;f<r.length;f++)[0,1].some(M=>[0,1].some(m=>{const[g,w]=oa(r[d],M),[x,v]=oa(r[f],m);return Math.hypot(g-x,w-v)<.6}))&&(o[a(d)]=a(f));const l=new Map;for(let d=0;d<r.length;d++){const f=a(d),p=l.get(f);p?p.push(r[d]):l.set(f,[r[d]])}for(const d of l.values()){if(d.some(v=>v[0]>3||v[1]!==0||v[2]&Cc))continue;const f=[],p=[];let M=0;for(const v of d){const L=v[5];for(let _=0;_<L.length;_+=2)f.push(L[_]/10),p.push(L[_+1]/10),_&&(M+=Math.hypot(L[_]-L[_-2],L[_+1]-L[_-1])/10)}const m=H3(f,p);if(!m||m.worst>1.5||m.r<4||m.r>40||M<1.7*Math.PI*m.r||e!=null&&e(m.x,m.z))continue;const g=Math.max(...d.map(v=>v[3]/10)),w=Math.min(...d.map(v=>v[0])),x=m.r-g/2;x<1.5||n.push({x:m.x,z:m.z,r:m.r,w:g,island:x,lift:t(w),streets:[],ways:d,entries:[]})}const c=n.map(d=>{const f=[];for(const p of i)if(!(p[0]>3||p[2]&(Ec|Cc)||p[5].length<4))for(const M of[0,1]){const m=oa(p,M);Math.abs(Math.hypot(m[0]-d.x,m[1]-d.z)-d.r)<2.5&&f.push({road:p,end:M,at:m,far:oa(p,M?0:1),w:p[3]/10})}return f}),h=(d,f,p)=>{const M=Math.atan2(f.at[0]-d.x,f.at[1]-d.z)-Math.atan2(p.at[0]-d.x,p.at[1]-d.z);return Math.abs(Math.atan2(Math.sin(M),Math.cos(M)))},u=n.map((d,f)=>{const p=[],M=c[f];for(const m of M){if(m.used)continue;const g=M.find(w=>w!==m&&!w.used&&w.road!==m.road&&w.road[4]===m.road[4]&&m.road[1]===0&&w.road[1]===0&&Math.hypot(m.far[0]-w.far[0],m.far[1]-w.far[1])<1.5&&h(d,m,w)<2);if(g){m.used=g.used=!0,p.push([m,g]);for(const w of[m,g]){const x=[void 0,void 0];x[w.end?0:1]=w.w,s.set(w.road,{width:Math.min(w.w,w.road[0]<=1?5:4.5),taper:x})}}}return p});for(const[d,f]of V3(i,s))s.set(d,f);return n.forEach((d,f)=>{const p=c[f],M=x=>Math.atan2(x[0]-d.x,x[1]-d.z),m=new Map;for(const x of p){const v=x.road[5],L=[];for(let S=0;S<v.length;S+=2)L.push([v[S]/10,v[S+1]/10]);x.end&&L.reverse();let _=0;for(let S=1;S<L.length;S++)_+=Math.hypot(L[S][0]-L[S-1][0],L[S][1]-L[S-1][1]);const y=s.get(x.road);m.set(x,d.entries.length),d.entries.push({pts:L,w:(y==null?void 0:y.width)??x.w,far:y==null?void 0:y.taper[x.end?0:1],len:_,partner:-1})}const g=(x,v)=>{v&&(d.entries[m.get(x)].partner=m.get(v),d.entries[m.get(v)].partner=m.get(x))},w=(x,v)=>{const L=v?[x,v]:[x],_=L.reduce((T,C)=>T+C.at[0],0)/L.length-d.x,y=L.reduce((T,C)=>T+C.at[1],0)/L.length-d.z,S=Math.hypot(_,y)||1,E=Math.max(...L.map(T=>Math.abs((_*(T.at[1]-d.z)-y*(T.at[0]-d.x))/S)+s.get(T.road).width/2));d.streets.push([Math.atan2(_,y),2*E,1])};for(const[x,v]of u[f])w(x,v),g(x,v);for(const x of p){if(x.used)continue;if(x.used=!0,!s.has(x.road)){d.streets.push([M(x.at),x.w,0]);continue}const v=p.find(L=>!L.used&&L.road[4]===x.road[4]&&s.has(L.road)&&h(d,x,L)<2);v&&(v.used=!0),w(x,v),g(x,v)}}),{rings:n,flares:s}}function V3(i,t){const e=i.filter(a=>a[0]<=3&&a[4]>=0&&!(a[2]&(Ec|Cc))&&a[5].length>=4),n=new Map,s=new Map;for(const a of e){const l=a[5],c=[];for(let u=0;u<l.length;u+=2)c.push([l[u]/10,l[u+1]/10]);n.set(a,c);const h=s.get(a[4]);h?h.push(a):s.set(a[4],[a])}const r=new Map;for(const a of e){if(t.has(a))continue;const l=s.get(a[4]).filter(d=>d!==a&&d[0]===a[0]);if(!l.length)continue;const c=n.get(a),h=[];let u=0;for(let d=1;d<c.length;d++){const[f,p]=c[d-1],[M,m]=c[d],g=Math.hypot(M-f,m-p);if(!g)continue;const w=(M-f)/g,x=(m-p)/g;for(let v=2;v<g;v+=8){const L=f+w*v,_=p+x*v;u++;let y=1/0;for(const S of l){const E=n.get(S);for(let T=1;T<E.length;T++){const[C,R]=E[T-1],[O,A]=E[T],U=O-C,N=A-R,P=U*U+N*N;if(!P)continue;const j=((L-C)*U+(_-R)*N)/P;j<=0||j>=1||Math.abs((U*w+N*x)/Math.sqrt(P))<.9||(y=Math.min(y,Math.hypot(C+U*j-L,R+N*j-_)))}}y>3&&y<12&&h.push(y)}}h.length>=3&&h.length>=u/2&&r.set(a,h.sort((d,f)=>d-f)[h.length>>1])}const o=new Map;for(const[a,l]of r){const c=a[3]/10,h=Math.min(c,a[0]<=1?5.5:4.8,Math.max(4,l-1.2)),u=[void 0,void 0],d=n.get(a);[0,1].forEach(f=>{const[p,M]=d[f?d.length-1:0];for(const m of s.get(a[4])){if(m===a||r.has(m)||t.has(m))continue;const g=n.get(m);if([g[0],g[g.length-1]].some(([w,x])=>Math.hypot(w-p,x-M)<1.5)){u[f]=m[3]/10;break}}}),o.set(a,{width:h,taper:u})}return o}function Y3(i,t,e,n,s){const r=e.island-.3,o=e.r+e.w/2,a=Math.max(48,Math.ceil(2*Math.PI*o/2)),l=(c,h)=>{const u=e.x+Math.sin(h)*c,d=e.z+Math.cos(h)*c;return[u,t.yAt(u,d)+e.lift,d]};for(let c=0;c<a;c++){const h=c/a*Math.PI*2,u=(c+1)/a*Math.PI*2;i.quad(...l(r,h),...l(o,h),...l(o,u),...l(r,u),n,s)}}function X3(i,t=32){const e=i.island-.3,n=[];for(let s=0;s<t;s++){const r=s/t*Math.PI*2;n.push([i.x+Math.sin(r)*e,i.z+Math.cos(r)*e])}return n}function K3(i,t,e){const n=F(14934232),s=F(7314002),r=F(8037210),o=[F(5077560),F(5999167),F(4090428)],a=e.island,l=Math.max(24,Math.round(2*Math.PI*a/1.2)),c=a-.2,h=Math.min(.6,c*.07),u=(S,E)=>t.yAt(S,E)+e.lift,d=(S,E)=>u(S,E)+.17+h*Math.max(0,1-((S-e.x)**2+(E-e.z)**2)/(c*c)),f=(S,E)=>{const T=[];for(let C=0;C<=l;C++){const R=C/l*Math.PI*2,O=e.x+Math.sin(R)*S,A=e.z+Math.cos(R)*S;T.push([O,E(O,A),A])}return T},p=(S,E,T)=>{for(let C=0;C<l;C++)i.quad(...S[C],...S[C+1],...E[C+1],...E[C],T)};i.frame();const M=f(a,(S,E)=>u(S,E)-.1),m=f(a,(S,E)=>u(S,E)+.15),g=f(c,(S,E)=>u(S,E)+.15);p(M,m,n),p(m,g,n);let w=f(c,d);p(g,w,n);for(const S of[.75,.5,.25]){const E=f(c*S,d);p(w,E,S===.5?r:s),w=E}const x=[e.x,d(e.x,e.z),e.z];for(let S=0;S<l;S++)i.tri(...w[S],...w[S+1],...x,s);let v=Math.round(e.x*7+e.z*13)|0;const L=()=>((v=(v*16807+11)%2147483647)&65535)/65535,_=c-.7,y=Math.max(4,Math.round(2*Math.PI*_/1.6));if(_>.8)for(let S=0;S<y;S++){const E=S/y*Math.PI*2+L()*.2,T=e.x+Math.sin(E)*_,C=e.z+Math.cos(E)*_,R=.8+L()*.4,O=o[S%o.length];i.blob(T,d(T,C)+.2*R,C,.45*R,.38*R,.45*R,8,3,O,F(8823642))}if(c>=4.5){const S=d(e.x,e.z),E=2.2+c*.12,T=Math.min(3.4,1.4+c*.18);i.frame(e.x,S,e.z,0),i.cyl(0,0,0,.22,.14,E+.4,6,F(7299151)),i.blob(0,E+T*.55,0,T,T*.75,T,10,4,F(4286778),F(5933632)),i.frame()}else i.blob(e.x,d(e.x,e.z)+.3,e.z,.7,.55,.7,8,3,o[1],F(8823642))}const cf=F(14276301),Q3=F(9674844),Z3=F(11184031);function hf(i,t){for(let e=1;e<i.length;e++){const[n,s]=i[e-1],[r,o]=i[e],a=Math.hypot(r-n,o-s);if(t<=a)return[n+(r-n)*t/(a||1),s+(o-s)*t/(a||1)];t-=a}return i[i.length-1]}function q3(i,t,e,n,s){const r=e.r+e.w/2,o=Math.min(12,Math.max(4,e.r*.55)),a=(l,c)=>t.yAt(l,c)+e.lift;for(const l of e.entries){const c=l.pts[0],h=hf(l.pts,Math.min(6,l.len));let u=h[0]-c[0],d=h[1]-c[1];const f=Math.hypot(u,d);if(f<1)continue;u/=f,d/=f;const p=l.w/2;for(const M of[1,-1]){const m=-d*M,g=u*M;if(l.partner>=0){const J=e.entries[l.partner].pts[0];if((J[0]-c[0])*m+(J[1]-c[1])*g>0)continue}const w=c[0]+m*(p+o)-e.x,x=c[1]+g*(p+o)-e.z,v=w*u+x*d,L=v*v-(w*w+x*x)+(r+o)**2,_=c[0]+m*p-e.x,y=c[1]+g*p-e.z,S=_*u+y*d,E=S*S-(_*_+y*y)+r*r;if(L<0||E<0)continue;const T=-v+Math.sqrt(L),C=-S+Math.sqrt(E);if(T<=C+.2||T>C+3*o||T>l.len)continue;const R=c[0]+m*(p+o)+u*T,O=c[1]+g*(p+o)+d*T,A=c[0]+m*p+u*T,U=c[1]+g*p+d*T,N=r/(r+o),P=e.x+(R-e.x)*N,j=e.z+(O-e.z)*N,z=c[0]+m*p+u*C,Q=c[1]+g*p+d*C,et=Math.atan2(U-O,A-R);let X=Math.atan2(j-O,P-R)-et;X=Math.atan2(Math.sin(X),Math.cos(X));const q=Math.max(3,Math.ceil(Math.abs(X)*o/.6)),k=[];for(let J=0;J<=q;J++)k.push([R+Math.cos(et+X*J/q)*o,O+Math.sin(et+X*J/q)*o]);for(let J=0;J<q;J++){const[it,V]=k[J],[$,dt]=k[J+1];i.tri(z,a(z,Q),Q,it,a(it,V),V,$,a($,dt),dt,n,s)}}}}function J3(i,t,e,n){const s=(r,o,a)=>(o.x-r.x)*(a.y-r.y)-(o.y-r.y)*(a.x-r.x);return s(i,t,e)*s(i,t,n)<0&&s(e,n,i)*s(e,n,t)<0}const $3=i=>{for(let t=0;t<i.length;t++)for(let e=t+2;e<i.length;e++)if(!(t===0&&e===i.length-1)&&J3(i[t],i[(t+1)%i.length],i[e],i[(e+1)%i.length]))return!1;return!0};function uf(i,t,e,n){const s=i.r+i.w/2,r=(L,_)=>L.far===void 0?L.w:L.w+(L.far-L.w)*Math.max(0,1-(L.len-_)/Math.min(25,L.len/2)),o=(L,_)=>{let y={d:1/0,x:0,z:0,s:0},S=0;for(let E=1;E<e.pts.length&&S<150;E++){const[T,C]=e.pts[E-1],[R,O]=e.pts[E],A=R-T,U=O-C,N=A*A+U*U,P=Math.sqrt(N),j=N?Math.max(0,Math.min(1,((L-T)*A+(_-C)*U)/N)):0,z=T+A*j,Q=C+U*j,et=Math.hypot(z-L,Q-_);et<y.d&&(y={d:et,x:z,z:Q,s:S+P*j}),S+=P}return y},a=[],l=[];for(let L=0;L<=Math.min(90,t.len);L+=1){const[_,y]=hf(t.pts,L),S=o(_,y);if(S.d<.5)break;const E=(S.x-_)/S.d,T=(S.z-y)/S.d,C=r(t,L)/2+n,R=r(e,S.s)/2+n,O=new Ct(_+E*C,y+T*C),A=new Ct(S.x-E*R,S.z-T*R),U=S.d-C-R,N=(O.x+A.x)/2,P=(O.y+A.y)/2;if(Math.hypot(N-i.x,P-i.z)<s+.6+n){if(a.length)break;continue}if(U<.3)break;a.push(O),l.push(A)}if(a.length<3)return null;const c=a[0],h=l[0],u=(c.x+h.x)/2,d=(c.y+h.y)/2,f=c.x-u,p=c.y-d;let M=i.x-u,m=i.z-d;const g=Math.hypot(M,m)||1,w=Math.min(1,Math.hypot(f,p));M/=g,m/=g;const x=[];for(let L=1;L<8;L++){const _=L/8*Math.PI;x.push(new Ct(u-f*Math.cos(_)+M*w*Math.sin(_),d-p*Math.cos(_)+m*w*Math.sin(_)))}const v=[...a,...l.reverse(),...x];return $3(v)?v:null}function tw(i,t,e){const n=(s,r,o)=>t.yAt(s,r)+e.lift+o;i.frame(),e.entries.forEach((s,r)=>{if(s.partner<r)return;const o=uf(e,s,e.entries[s.partner],.45);if(!o)return;const a=uf(e,s,e.entries[s.partner],.8);for(let h=0;h<o.length;h++){const u=o[h],d=o[(h+1)%o.length],f=Math.max(1,Math.ceil(u.distanceTo(d)/3));for(let p=0;p<f;p++){const M=u.x+(d.x-u.x)*p/f,m=u.y+(d.y-u.y)*p/f,g=u.x+(d.x-u.x)*(p+1)/f,w=u.y+(d.y-u.y)*(p+1)/f;i.quad(M,n(M,m,-.2),m,g,n(g,w,-.2),w,g,n(g,w,.15),w,M,n(M,m,.15),m,cf)}}const l=(h,u,d,f)=>{const p=(u.x-h.x)*(d.y-h.y)-(u.y-h.y)*(d.x-h.x)<0,[M,m]=p?[u,d]:[d,u];i.tri(h.x,n(h.x,h.y,.15),h.y,M.x,n(M.x,M.y,.15),M.y,m.x,n(m.x,m.y,.15),m.y,f)},c=Math.abs(Yn.area(o));if(a&&c>=12){const h=[...o,...a];for(const[u,d,f]of Yn.triangulateShape(o,[a]))l(h[u],h[d],h[f],cf);for(const[u,d,f]of Yn.triangulateShape(a,[]))l(a[u],a[d],a[f],Q3)}else for(const[h,u,d]of Yn.triangulateShape(o,[]))l(o[h],o[u],o[d],Z3)})}const Rr=1,aa=2,ew=4,la=F(4474957),nw=[[-130.6,-627.1]],df=.92,iw=[la,F(11575168),F(9072466),F(12434356)],sw=F(4474957),rw=F(15921382),ff={polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-8},bc=[.34,.3,.26,.22,.16,.15,.13,.11],pf=new Float32Array(9);function ow(i,t,e){const n=[i[0]/10,i[1]/10];let s=0;for(let r=2;r<i.length;r+=2){const o=i[r-2]/10,a=i[r-1]/10,l=i[r]/10,c=i[r+1]/10,h=Math.hypot(l-o,c-a);if(!h)continue;const u=e&&s+h>=e.start&&s<=e.end?3:t,d=Math.ceil(h/u);s+=h;for(let f=1;f<=d;f++)n.push(o+(l-o)*f/d,a+(c-a)*f/d)}return n}class aw{constructor(){G(this,"cells",new Map);G(this,"segs",[]);G(this,"halves",[]);G(this,"size",40)}add(t,e,n,s,r,o,a=0){const l=this.segs.length/6;this.segs.push(t,e,n,s,r,o),this.halves.push(a);const c=Math.floor(Math.min(t,n)/this.size),h=Math.floor(Math.max(t,n)/this.size),u=Math.floor(Math.min(e,s)/this.size),d=Math.floor(Math.max(e,s)/this.size);for(let f=c;f<=h;f++)for(let p=u;p<=d;p++){const M=(f+512)*4096+(p+512);let m=this.cells.get(M);m||this.cells.set(M,m=[]),m.push(l)}}nearest(t,e,n){let s=null;const r=Math.ceil(n/this.size),o=Math.floor(t/this.size),a=Math.floor(e/this.size);for(let l=o-r;l<=o+r;l++)for(let c=a-r;c<=a+r;c++){const h=this.cells.get((l+512)*4096+(c+512));if(h)for(const u of h){const d=this.segs[u*6],f=this.segs[u*6+1],p=this.segs[u*6+2],M=this.segs[u*6+3],m=p-d,g=M-f,w=Math.max(0,Math.min(1,((t-d)*m+(e-f)*g)/(m*m+g*g||1))),x=d+m*w,v=f+g*w,L=Math.hypot(t-x,e-v);L<=n&&(!s||L<s.dist)&&(s={dist:L,px:x,pz:v,cls:this.segs[u*6+4],name:this.segs[u*6+5],half:this.halves[u]})}}return s}onPavement(t,e,n=0){const s=Math.floor(t/this.size),r=Math.floor(e/this.size);for(let o=s-1;o<=s+1;o++)for(let a=r-1;a<=r+1;a++){const l=this.cells.get((o+512)*4096+(a+512));if(l)for(const c of l){const h=this.segs[c*6],u=this.segs[c*6+1],d=this.segs[c*6+2]-h,f=this.segs[c*6+3]-u,p=Math.max(0,Math.min(1,((t-h)*d+(e-u)*f)/(d*d+f*f||1)));if(Math.hypot(t-h-d*p,e-u-f*p)<=this.halves[c]+n)return!0}}return!1}}function lw(i,t){const e=new Map,n=(r,o)=>r+","+o;for(const r of i){if(r[0]>3)continue;const o=r[5];if(!(o.length<4))for(const a of[0,1]){const l=a?o.length-2:0,c=l+(a?-2:2),h=(o[c]-o[l])/10,u=(o[c+1]-o[l+1])/10,d=Math.hypot(h,u);if(!d)continue;const f=n(o[l],o[l+1]),p=e.get(f)??[];p.push({road:r,end:a,x:o[l]/10,z:o[l+1]/10,dx:h/d,dz:u/d,length:d}),e.set(f,p)}}const s=new Map;for(const r of e.values()){if(r.length!==2)continue;const o=r.find(T=>T.road[2]&Rr),a=r.find(T=>!(T.road[2]&Rr));if(!o||!a||o.road[0]!==a.road[0]||o.road[3]!==a.road[3]||o.road[4]!==a.road[4]||a.dx*o.dx+a.dz*o.dz>-.75)continue;const l=o.end?-1:1,c=o.road[3]/20,h=(o.dx-a.dx)*l,u=(o.dz-a.dz)*l,d=c/((o.dx*h+o.dz*u)*l),f=-u*d,p=h*d,{x:M,z:m}=o,g=Math.min(4,a.length),w=t.yAt(M,m),x=[t.yAt(M+f,m+p),w,t.yAt(M-f,m-p)],v=(T,C)=>{const R=M+a.dx*g-T*a.dz*l*c,O=m+a.dz*g+T*a.dx*l*c;return(C-t.yAt(R,O))*l/g},L=[v(-1,x[0]),v(0,w),v(1,x[2])],_={hx:f,hz:p,offset:[x[0]-w,0,x[2]-w],slope:L},y=s.get(o.road)??[];y[o.end]=_,s.set(o.road,y);const S=s.get(a.road)??[],E=a.end===o.end;S[a.end]={..._,hx:E?-f:f,hz:E?-p:p},s.set(a.road,S)}return s}function mf(i,t,e,n,s,r){if(!i||t>=e)return 0;const o=t/e;return((1+2*o)*i.offset[r]+t*(i.slope[r]-n)*s)*(1-o)**2}function cw(i,t,e,n,s=[],{islands:r=!0}={}){const o=new ee,a=new ee,l=new aw,c=lw(i.roads,t),h=new Map,u=new j3,d=B3(t);for(const N of s)u.reserve(N);const f=[],{rings:p,flares:M}=W3(i.roads,N=>bc[N],e),m=new Set(p.flatMap(N=>N.ways));{const N=new na(t,o,.04,!0,u);for(const P of p)u.reserve(X3(P)),Y3(N,t,P,la,1)}const g=new uw(i.roads,M),w=new Map;{const N=new Map,P=(z,Q)=>`${Math.round(z/2)},${Math.round(Q/2)}`,j=i.roads.filter(z=>z[1]===0&&z[0]<=3&&z[4]>=0&&!(z[2]&(Rr|aa))&&z[5].length>=4&&!M.has(z));for(const z of j)for(const Q of[0,z[5].length-2]){const et=P(z[5][Q]/10,z[5][Q+1]/10);let X=N.get(et);X||N.set(et,X=[]),X.push({road:z,w:z[3]/10})}for(const z of j){const Q=[void 0,void 0];[0,z[5].length-2].forEach((et,X)=>{const q=z[5][et]/10,k=z[5][et+1]/10,J=z[3]/10;if(!nw.some(([it,V])=>Math.hypot(q-it,k-V)<50))for(const it of N.get(P(q,k))??[]){if(it.road===z||it.road[4]!==z[4]||Math.abs(it.w-J)<.05)continue;const V=it.road[5];if([0,V.length-2].some(dt=>Math.hypot(V[dt]/10-q,V[dt+1]/10-k)<1.5)){Q[X]=(J+it.w)/2;break}}}),(Q[0]!==void 0||Q[1]!==void 0)&&w.set(z,Q)}for(const[z,Q]of M)(Q.taper[0]!==void 0||Q.taper[1]!==void 0)&&w.set(z,[...Q.taper])}const x=z3(i.roads);for(const N of[...i.roads].sort((P,j)=>P[0]-j[0]||j[3]-P[3])){const[P,j,z,Q,et,X]=N,q=M.get(N),k=m.has(N),J=(q==null?void 0:q.width)??Q/10,it=hd(N),V=(z&Rr)!==0,[$,dt]=c.get(N)??[],ft=ow(X,V&&($||dt)?1.8:P<=3?6:5,it),ot=ft.length/2;if(ot<2)continue;const gt=j===0&&P<=1?sw:iw[j],At=j===0?1:0,Rt=bc[P],Zt=t.yAt(ft[0],ft[1]),Kt=t.yAt(ft[ot*2-2],ft[ot*2-1]),te=new Float32Array(ot);for(let H=1;H<ot;H++)te[H]=te[H-1]+Math.hypot(ft[H*2]-ft[H*2-2],ft[H*2+1]-ft[H*2-1]);const Yt=te[ot-1]||1,we=(Kt-Zt)/Yt,ce=Math.PI/Yt,_e=Math.min(9,Yt/2),[ve,Ne]=w.get(N)??[],W=Math.min(25,Yt/2),fe=H=>J+(ve!==void 0?(ve-J)*Math.max(0,1-H/W):0)+(Ne!==void 0?(Ne-J)*Math.max(0,1-(Yt-H)/W):0),kt=new Float32Array(ot*3),xt=new Float32Array(ot*3),St=new Float32Array(ot*3);for(let H=0;H<ot;H++){const tt=ft[H*2],Z=ft[H*2+1],pt=Math.max(H-1,0),ut=Math.min(H+1,ot-1);let lt=ft[ut*2]-ft[pt*2],at=ft[ut*2+1]-ft[pt*2+1];const mt=Math.hypot(lt,at)||1;lt/=mt,at/=mt;let B=1;if(H>0&&H<ot-1){const ue=ft[H*2]-ft[H*2-2],Qe=ft[H*2+1]-ft[H*2-1],Ks=Math.hypot(ue,Qe)||1;B=1/Math.max(.6,(ue*lt+Qe*at)/Ks)}const ht=H===0?$:H===ot-1?dt:void 0,rt=te[H],wt=fe(rt)/2,Mt=(ht==null?void 0:ht.hx)??-at*wt*B,vt=(ht==null?void 0:ht.hz)??lt*wt*B,It=V?Zt+we*rt+Rt+Math.sin(ce*rt):0,jt=ue=>It+mf($,rt,_e,we+ce,1,ue)+mf(dt,Yt-rt,_e,we-ce,-1,ue),yt=(it==null?void 0:it.deckLift(rt,Rt))??Rt,Nt=(ue,Qe,Ks)=>(it!=null&&it.weight(rt)?it.ground(t,ue,Qe,rt,Ks):t.yAt(ue,Qe))+yt,zt=V?jt(1):Nt(tt,Z,0),Lt=V?jt(0):Nt(tt+Mt,Z+vt,wt),oe=V?jt(2):Nt(tt-Mt,Z-vt,wt);kt.set([tt+Mt,Lt,Z+vt],H*3),xt.set([tt,zt,Z],H*3),St.set([tt-Mt,oe,Z-vt],H*3)}const be=(P<=1||P<=3&&j===0&&J>=6)&&!(z&(aa|ew))&&!q&&Yt>9,Bt=j===0&&!V&&x?k3(i.names[et],X):null,Gt=be||Bt?new D3(o,a,rw):void 0;if(be){const H=Math.max(1,Math.round(Yt/hw)),tt=Yt/H;let Z=0;for(let pt=0;pt<H;pt++){const ut=(pt+.5)*tt-Ac/2;for(;Z<ot-2&&te[Z+1]<ut;)Z++;const lt=(ut-te[Z])/(te[Z+1]-te[Z]||1),at=xt[Z*3]+(xt[Z*3+3]-xt[Z*3])*lt,mt=xt[Z*3+1]+(xt[Z*3+4]-xt[Z*3+1])*lt,B=xt[Z*3+2]+(xt[Z*3+5]-xt[Z*3+2])*lt;if(e!=null&&e(at,B))continue;let ht=xt[Z*3+3]-xt[Z*3],rt=xt[Z*3+5]-xt[Z*3+2];const wt=Math.hypot(ht,rt)||1;ht/=wt,rt/=wt;const Mt=at+ht*Ac/2,vt=B+rt*Ac/2;if(p.some(jt=>Math.hypot(Mt-jt.x,vt-jt.z)<jt.r+jt.w/2+3)||g.crosses(N,P,Mt,vt,ht,rt,J/2))continue;const It=(xt[Z*3+4]-xt[Z*3+1])/wt;Gt==null||Gt.addDash(at,mt,B,ht,rt,It)}}if(Bt&&Gt){const H=Bt.atStart?Bt.back:Yt-Bt.back;let tt=0;for(;tt<ot-2&&te[tt+1]<H;)tt++;const Z=Math.min(1,(H-te[tt])/(te[tt+1]-te[tt]||1)),pt=xt[tt*3]+(xt[tt*3+3]-xt[tt*3])*Z,ut=xt[tt*3+1]+(xt[tt*3+4]-xt[tt*3+1])*Z,lt=xt[tt*3+2]+(xt[tt*3+5]-xt[tt*3+2])*Z;let at=xt[tt*3+3]-xt[tt*3],mt=xt[tt*3+5]-xt[tt*3+2];const B=Math.hypot(at,mt)||1;at/=B,mt/=B,Bt.atStart&&(at=-at,mt=-mt);const ht=mt,rt=-at,wt=fe(H)/2;for(let Mt=.15;Mt+.6<=wt-.25;Mt+=1.2)Gt.addDash(pt+ht*Mt,ut,lt+rt*Mt,ht,rt,0,.3,.15)}const I=new na(t,d.pavement(i.names[et],Gt??o),.04,!V,V?void 0:u),b=s.length&&!V?void 0:e;for(let H=0;H<ot-1&&!k;H++){const tt=H*3,Z=tt+3;if(b){const pt=b(xt[tt],xt[tt+2]),ut=b(xt[Z],xt[Z+2]);if(pt&&ut)continue;if(pt!==ut){let lt=0,at=1;for(let Nt=0;Nt<12;Nt++){const zt=(lt+at)/2;b(xt[tt]+(xt[Z]-xt[tt])*zt,xt[tt+2]+(xt[Z+2]-xt[tt+2])*zt)===pt?lt=zt:at=zt}const mt=(lt+at)/2;for(const Nt of[kt,xt,St])for(let zt=0;zt<3;zt++)pf[(Nt===kt?0:Nt===xt?3:6)+zt]=Nt[tt+zt]+(Nt[Z+zt]-Nt[tt+zt])*mt;const[B,ht,rt,wt,Mt,vt,It,jt,yt]=pf;pt?(I.quad(B,ht,rt,kt[Z],kt[Z+1],kt[Z+2],xt[Z],xt[Z+1],xt[Z+2],wt,Mt,vt,gt,At),I.quad(wt,Mt,vt,xt[Z],xt[Z+1],xt[Z+2],St[Z],St[Z+1],St[Z+2],It,jt,yt,gt,At)):(I.quad(kt[tt],kt[tt+1],kt[tt+2],B,ht,rt,wt,Mt,vt,xt[tt],xt[tt+1],xt[tt+2],gt,At),I.quad(xt[tt],xt[tt+1],xt[tt+2],wt,Mt,vt,It,jt,yt,St[tt],St[tt+1],St[tt+2],gt,At));continue}}if(I.quad(kt[tt],kt[tt+1],kt[tt+2],kt[Z],kt[Z+1],kt[Z+2],xt[Z],xt[Z+1],xt[Z+2],xt[tt],xt[tt+1],xt[tt+2],gt,At),I.quad(xt[tt],xt[tt+1],xt[tt+2],xt[Z],xt[Z+1],xt[Z+2],St[Z],St[Z+1],St[Z+2],St[tt],St[tt+1],St[tt+2],gt,At),V){const pt=F(j===2?7297604:13225162);for(const ut of[kt,St])o.quad(ut[tt],ut[tt+1],ut[tt+2],ut[Z],ut[Z+1],ut[Z+2],ut[Z],ut[Z+1]+1.05,ut[Z+2],ut[tt],ut[tt+1]+1.05,ut[tt+2],pt),o.quad(ut[tt],ut[tt+1]-.7,ut[tt+2],ut[Z],ut[Z+1]-.7,ut[Z+2],ut[Z],ut[Z+1],ut[Z+2],ut[tt],ut[tt+1],ut[tt+2],F(9276036))}}if(P<=5&&!V&&!k)for(const H of[0,ot-1]){if(H===0?$:dt)continue;const tt=xt[H*3],Z=xt[H*3+1],pt=xt[H*3+2];if(b!=null&&b(tt,pt))continue;const ut=H*3,lt=(H===0?1:ot-2)*3,at=H===0?St:kt,mt=H===0?kt:St,B=tt-xt[lt],ht=pt-xt[lt+2],rt=Math.hypot(B,ht),wt=at[ut]-tt,Mt=at[ut+2]-pt,vt=fe(te[H])/2,It=(it==null?void 0:it.deckLift(te[H],Rt))??Rt;let jt=at[ut],yt=at[ut+1],Nt=at[ut+2];for(let zt=1;zt<=8;zt++){const Lt=zt*Math.PI/8,oe=zt===8?mt[ut]:tt+wt*Math.cos(Lt)+B/rt*vt*Math.sin(Lt),ue=zt===8?mt[ut+2]:pt+Mt*Math.cos(Lt)+ht/rt*vt*Math.sin(Lt),Qe=zt===8?mt[ut+1]:t.yAt(oe,ue)+It;I.tri(tt,Z,pt,jt,yt,Nt,oe,Qe,ue,gt,At),jt=oe,yt=Qe,Nt=ue}}if(i.names[et]==="Reilly Street"&&d.finish(o),Gt==null||Gt.finish(),z&aa&&!k){let H=0,tt=0;for(let mt=0;mt<ot;mt++)H+=ft[mt*2],tt+=ft[mt*2+1];H/=ot,tt/=ot;const Z=ot>>1,pt=dw(ft[0],ft[1],ft[Z*2],ft[Z*2+1],ft[ot*2-2],ft[ot*2-1]),ut=pt?pt.x:H,lt=pt?pt.z:tt,at=pt?pt.r:Math.hypot(ft[0]-H,ft[1]-tt);at>3&&at<40&&!(e!=null&&e(ut,lt))&&!f.some(mt=>Math.hypot(mt.x-ut,mt.z-lt)<12)&&f.push({x:ut,z:lt,r:at,w:J})}P<=3&&h.set(N,{cls:P,name:et>=0?i.names[et]:"",width:J,flags:z,pts:xt,length:Yt})}if(p.length){const N=new na(t,o,.04,!0,u);for(const P of p)q3(N,t,P,la,1)}const v=o.vertexCount*3;if(r)for(const N of p)K3(o,t,N);for(const N of p)tw(o,t,N);x&&F3(o,t,bc[1]);const L=F(13158078),_=F(7314002),y=F(4943936);for(const N of f){const P=N.r-N.w/2-.3;if(P<1.2)continue;const j=t.yAt(N.x,N.z)+.2;o.frame(N.x,j,N.z,0),o.cyl(0,0,0,P,P,.4,20,L,_),o.blob(0,.9,0,P*.45,.8,P*.45,10,3,y,F(7181400)),o.frame()}const S=new zn({vertexColors:!0,roughness:df,metalness:0,side:ye,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),E=o.build();n&&(E.setAttribute("aAsphalt",E.getAttribute("glow")),n(S,!0));const T=new Jt(Mf(E),S);T.receiveShadow=!0,T.name="roads";const C=Is(new pn({vertexColors:!0,...ff})),R=new Jt(Mf(a.build()),C);R.name="road-markings";const O=new $e;O.add(T,R);const A=i.roads.flatMap(N=>{const P=h.get(N);if(!P)return[];const j=P.pts;for(let z=3;z<j.length;z+=3)l.add(j[z-3],j[z-1],j[z],j[z+2],P.cls,N[4],P.width/2);return[P]}),U=p.map(({ways:N,entries:P,...j})=>j);return{group:O,index:l,paths:A,pavement:E.getAttribute("position").array,pavementEnd:v,roundabouts:U}}const hw=12,Ac=3;class uw{constructor(t,e){G(this,"cells",new Map);G(this,"segs",[]);G(this,"ends",new Map);G(this,"size",25);G(this,"key",(t,e)=>`${Math.round(t)},${Math.round(e)}`);var n;for(const s of t){const[r,,o,a,,l]=s;if(r>3||o&(Rr|aa)||l.length<4)continue;const c=(((n=e.get(s))==null?void 0:n.width)??a/10)/2;let h=0;for(let d=2;d<l.length;d+=2)h+=Math.hypot(l[d]-l[d-2],l[d+1]-l[d-1])/10;let u=0;for(let d=2;d<l.length;d+=2){const f=l[d-2]/10,p=l[d-1]/10,M=l[d]/10,m=l[d+1]/10,g=Math.hypot(M-f,m-p);if(!g)continue;const w=this.segs.length;this.segs.push({road:s,cls:r,half:c,ax:f,az:p,bx:M,bz:m,s0:u,total:h}),u+=g;for(let x=Math.floor((Math.min(f,M)-8)/this.size);x<=Math.floor((Math.max(f,M)+8)/this.size);x++)for(let v=Math.floor((Math.min(p,m)-8)/this.size);v<=Math.floor((Math.max(p,m)+8)/this.size);v++){const L=(x+1024)*4096+v+1024,_=this.cells.get(L);_?_.push(w):this.cells.set(L,[w])}}for(const d of[0,1]){const f=d?l.length-2:0,p=d?l.length-4:2,M=(l[f]-l[p])/10,m=(l[f+1]-l[p+1])/10,g=Math.hypot(M,m)||1,w=this.key(l[f]/10,l[f+1]/10),x=this.ends.get(w),v={road:s,dx:M/g,dz:m/g};x?x.push(v):this.ends.set(w,[v])}}}goesOn(t,e,n,s,r){for(let o=-1;o<=1;o++)for(let a=-1;a<=1;a++)for(const l of this.ends.get(this.key(e+o,n+a))??[])if(l.road!==t&&-(l.dx*s+l.dz*r)>.85)return!0;return!1}crosses(t,e,n,s,r,o,a){const l=this.cells.get((Math.floor(n/this.size)+1024)*4096+Math.floor(s/this.size)+1024);if(!l)return!1;for(const c of l){const h=this.segs[c];if(h.road===t||h.cls>e)continue;const u=h.bx-h.ax,d=h.bz-h.az,f=Math.hypot(u,d);if(Math.abs((u*r+d*o)/f)>.85)continue;const p=Math.max(0,Math.min(1,((n-h.ax)*u+(s-h.az)*d)/(f*f)));if(Math.hypot(h.ax+u*p-n,h.az+d*p-s)>h.half+1)continue;const M=h.s0+p*f,m=a+1;if(!(M<m&&h.s0===0&&!this.goesOn(h.road,h.ax,h.az,-u/f,-d/f))&&!(h.total-M<m&&Math.abs(h.s0+f-h.total)<.01&&!this.goesOn(h.road,h.bx,h.bz,u/f,d/f)))return!0}return!1}}function Mf(i){return i.deleteAttribute("glow"),i}function dw(i,t,e,n,s,r){const o=2*(i*(n-r)+e*(r-t)+s*(t-n));if(Math.abs(o)<.001)return null;const a=i*i+t*t,l=e*e+n*n,c=s*s+r*r,h=(a*(n-r)+l*(r-t)+c*(t-n))/o,u=(a*(s-e)+l*(i-s)+c*(e-i))/o;return{x:h,z:u,r:Math.hypot(i-h,t-u)}}const fw=`
varying vec2 vRoadXZ;
uniform vec2 uRoadWest;
uniform vec2 uRoadEast;
uniform vec2 uRoadFade;
uniform vec3 uRoadColor;
uniform float uRoadRoughness;

float roadEndBlend(vec2 end, float distanceIn) {
  float across = 1.0 - smoothstep(uRoadFade.y * 0.8, uRoadFade.y, abs(vRoadXZ.y - end.y));
  return across * (1.0 - smoothstep(0.0, uRoadFade.x, distanceIn));
}
`,ca={low:320,medium:640,high:1040,ultra:1520},ns=new K(31,18,31),pw=`
uniform vec3 uEye;
uniform vec3 uVolume;
uniform vec2 uDrift;
uniform vec2 uSlant;
uniform float uFall;
uniform float uRain;
uniform float uShelter;
attribute vec4 aDrop;
varying float vOpacity;

void main() {
  vec3 flow = vec3(uDrift.x, -uFall, uDrift.y);
  vec3 offset = mod(position + flow - uEye + uVolume * 0.5, uVolume) - uVolume * 0.5;
  offset.y += 2.0;
  vec3 edge = abs((offset - vec3(0.0, 2.0, 0.0)) / (uVolume * 0.5));
  float outer = 1.0 - smoothstep(0.79, 0.99, max(edge.x, max(edge.y, edge.z)));
  vec3 tail = vec3(-uSlant.x, 1.0, -uSlant.y) * aDrop.x * aDrop.y;
  float distanceToEye = length(offset);
  float nearFade = smoothstep(1.3, 3.4, distanceToEye);
  float shelter = mix(1.0, smoothstep(5.0, 10.0, distanceToEye), uShelter);
  float density = 1.0 - smoothstep(uRain - 0.08, uRain + 0.08, aDrop.w);
  vOpacity = outer * nearFade * shelter * density * mix(1.0, 0.24, aDrop.y)
    * mix(0.10, 0.48, uRain) * aDrop.z;
  gl_Position = projectionMatrix * viewMatrix * vec4(uEye + offset + tail, 1.0);
}`,mw=`
varying float vOpacity;
void main() {
  gl_FragColor = vec4(0.54, 0.65, 0.76, vOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;class Mw{constructor(t,e,n){G(this,"eye",new K);G(this,"material");G(this,"streaks");G(this,"wetness",{value:0});G(this,"ultra");G(this,"disposed",!1);G(this,"inletRain",{value:0});this.camera=e,this.ultra=n==="ultra";const s=Math.max(ca.medium,ca[n]),r=Ue(1229870668),o=new Float32Array(s*6),a=new Float32Array(s*8);for(let c=0;c<s;c++){const h=r()*ns.x,u=r()*ns.y,d=r()*ns.z,f=.25+r()*.54,p=.55+r()*.45,M=r();o.set([h,u,d,h,u,d],c*6),a.set([f,0,p,M,f,1,p,M],c*8)}const l=new Ae;l.setAttribute("position",new Ce(o,3)),l.setAttribute("aDrop",new Ce(a,4)),l.setDrawRange(0,ca[n]*2),this.material=new Ve({uniforms:{uEye:{value:this.eye},uVolume:{value:ns},uDrift:{value:new Ct},uSlant:{value:new Ct},uFall:{value:0},uRain:{value:0},uShelter:{value:0}},vertexShader:pw,fragmentShader:mw,transparent:!0,depthWrite:!1}),this.streaks=new Zh(l,this.material),this.streaks.name="local rain streaks",this.streaks.frustumCulled=!1,this.streaks.renderOrder=4,this.streaks.visible=!1,t.add(this.streaks)}setDensity(t){this.streaks.geometry.setDrawRange(0,ca[t]*2)}shadeAsphalt(t,e=!1,n){const s=t.onBeforeCompile,r=t.customProgramCacheKey();t.customProgramCacheKey=()=>r+(e?":rain-asphalt-mask":":rain-asphalt")+(n?":ends":""),t.onBeforeCompile=(o,a)=>{s.call(t,o,a),o.uniforms.uRoadWetness=this.wetness,e&&(o.vertexShader=`attribute float aAsphalt;
varying float vAsphalt;
`+o.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vAsphalt = aAsphalt;`)),n&&(o.uniforms.uRoadWest={value:new Ct(...n.west)},o.uniforms.uRoadEast={value:new Ct(...n.east)},o.uniforms.uRoadFade={value:new Ct(n.distance,n.halfWidth)},o.uniforms.uRoadColor={value:new Dt().setRGB(...la)},o.uniforms.uRoadRoughness={value:df},o.vertexShader=`varying vec2 vRoadXZ;
`+o.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vRoadXZ = (modelMatrix * vec4(transformed, 1.0)).xz;`));const l=e?"(uRoadWetness * vAsphalt)":"uRoadWetness";o.fragmentShader=`uniform float uRoadWetness;
`+(e?`varying float vAsphalt;
`:"")+(n?fw:"")+o.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+(n?`
float endBlend = max(roadEndBlend(uRoadWest, vRoadXZ.x - uRoadWest.x), roadEndBlend(uRoadEast, uRoadEast.x - vRoadXZ.x));
diffuseColor.rgb = mix(diffuseColor.rgb, uRoadColor, endBlend);
`:"")+"diffuseColor.rgb *= mix(1.0, 0.66, "+l+");").replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
`+(n?`roughnessFactor = mix(roughnessFactor, uRoadRoughness, endBlend);
`:"")+"roughnessFactor = mix(roughnessFactor, 0.56, "+l+");")},t.needsUpdate=!0}update(t,e,n,s=2.9,r=-1,o=!1){if(this.disposed)return;const a=ne.clamp(t,0,1);if(this.wetness.value=ne.clamp(e,0,1),this.inletRain.value=this.ultra?a:0,this.streaks.visible=a>.015,!this.streaks.visible)return;this.camera.getWorldPosition(this.eye);const l=this.material.uniforms,c=12.5;l.uRain.value=a,l.uShelter.value=o?1:0,l.uFall.value=n*c%ns.y,l.uDrift.value.set(n*s%ns.x,n*r%ns.z),l.uSlant.value.set(s/c,r/c)}dispose(){this.disposed||(this.disposed=!0,this.wetness.value=this.inletRain.value=0,this.streaks.removeFromParent(),this.streaks.geometry.dispose(),this.material.dispose())}}const $n=24,gf=.08,Ir=.07,gw=.35,Pr=1e-8,Ur=.001,Dc=(i,t)=>i*65536+t;class xw{constructor(){G(this,"surfaces",new Map);G(this,"index")}add(t,e=t.length){const n=this.surfaces.get(t);e!==n&&(this.surfaces.set(t,e),n!==void 0?this.index=void 0:this.index&&xf(this.index,t,e))}remove(t){this.surfaces.delete(t)&&(this.index=void 0)}buildIndex(){const t={buffers:[],faces:[],cells:new Map};for(const[e,n]of this.surfaces)xf(t,e,n);return t}heightAt(t,e){const{buffers:n,faces:s,cells:r}=this.index??(this.index=this.buildIndex()),o=r.get(Dc(Math.floor(t/$n),Math.floor(e/$n)));let a=-1/0;if(o)for(const l of o)a=Math.max(a,wf(n[s[l]],s[l+1],t,e,!0));return Number.isFinite(a)?a:null}project(t,e,n){const{buffers:s,faces:r,cells:o}=this.index??(this.index=this.buildIndex()),a=[],l=new Set,c=(n==null?void 0:n.length)??e.length/3,h=f=>{const p=(n?n[f]:f)*3;return new Float64Array([e[p],0,e[p+2]])},u=(f,p,M,m,g,w)=>{const x=(p[2]-f[2])*(M[0]-f[0])-(p[0]-f[0])*(M[2]-f[2]);Math.abs(x)<=Pr||a.push(f[0],m,f[2],p[0],g,p[2],M[0],w,M[2])},d=(f,p)=>{const[M,,m]=f,g=this.heightAt(M,m);return g===null?Ir:Math.max(Ir,g-p+gf-.01)};for(let f=0;f+2<c;f+=3){const p=h(f),M=h(f+1),m=h(f+2);Sc(t,p,M,m,(L,_,y)=>{const S=t.yAt(L[0],L[2]),E=t.yAt(_[0],_[2]),T=t.yAt(y[0],y[2]),C=d(L,S),R=d(_,E),O=d(y,T);Math.max(C,R,O)-Math.min(C,R,O)>gw?u(L,_,y,S+Ir,E+Ir,T+Ir):u(L,_,y,S+C,E+R,T+O)});const g=Math.min(p[0],M[0],m[0]),w=Math.max(p[0],M[0],m[0]),x=Math.min(p[2],M[2],m[2]),v=Math.max(p[2],M[2],m[2]);l.clear();for(let L=Math.floor(g/$n);L<=Math.floor(w/$n);L++)for(let _=Math.floor(x/$n);_<=Math.floor(v/$n);_++){const y=o.get(Dc(L,_));if(y)for(const S of y){if(l.has(S))continue;l.add(S);const E=s[r[S]],T=r[S+1],C=E[T],R=E[T+2],O=E[T+3],A=E[T+5],U=E[T+6],N=E[T+8];if(Math.max(C,O,U)<g||Math.min(C,O,U)>w||Math.max(R,A,N)<x||Math.min(R,A,N)>v)continue;const P=ww([p,M,m],C,R,O,A,U,N);if(P.length<3)continue;const j=et=>wf(E,T,et[0],et[2],!1)+gf,z=P[0],Q=j(z);for(let et=1;et+1<P.length;et++){const X=P[et],q=P[et+1];u(z,X,q,Q,j(X),j(q))}}}}return Float32Array.from(a)}}function xf({buffers:i,faces:t,cells:e},n,s){const r=i.length;i.push(n);for(let o=0;o+8<s;o+=9){const a=n[o],l=n[o+2],c=n[o+3],h=n[o+5],u=n[o+6],d=n[o+8];if((h-l)*(u-a)-(c-a)*(d-l)<=Pr)continue;const f=t.length;t.push(r,o);const p=Math.floor((Math.min(a,c,u)-Ur)/$n),M=Math.floor((Math.max(a,c,u)+Ur)/$n),m=Math.floor((Math.min(l,h,d)-Ur)/$n),g=Math.floor((Math.max(l,h,d)+Ur)/$n);for(let w=p;w<=M;w++)for(let x=m;x<=g;x++){const v=Dc(w,x);let L=e.get(v);L||e.set(v,L=[]),L.push(f)}}}function wf(i,t,e,n,s){const r=i[t],o=i[t+1],a=i[t+2],l=i[t+3]-r,c=i[t+5]-a,h=i[t+6]-r,u=i[t+8]-a,d=e-r,f=n-a,p=c*h-l*u,M=(f*h-d*u)/p,m=(c*d-l*f)/p;if(s&&(M<-Pr||m<-Pr||M+m>1+Pr)){const g=i[t+4],w=i[t+7];let x=-1/0;return M<0&&(x=Nc(d,f,h,u,o,w)),m<0&&(x=Math.max(x,Nc(d,f,l,c,o,g))),M+m>1&&(x=Math.max(x,Nc(d-l,f-c,h-l,u-c,g,w))),x}return o+M*(i[t+4]-o)+m*(i[t+7]-o)}function Nc(i,t,e,n,s,r){const o=Math.max(0,Math.min(1,(i*e+t*n)/(e*e+n*n)));return(i-o*e)**2+(t-o*n)**2<=Ur**2?s+o*(r-s):-1/0}function ww(i,t,e,n,s,r,o){const a=(c,h,u,d,f)=>(c[0]-h)*(f-u)-(c[2]-u)*(d-h);let l=wn(i,c=>a(c,t,e,n,s),0)[1];return l.length>=3&&(l=wn(l,c=>a(c,n,s,r,o),0)[1]),l.length>=3&&(l=wn(l,c=>a(c,r,o,t,e),0)[1]),l}class vf{constructor(t,e=1){G(this,"ratio");G(this,"floor");G(this,"sampleSeconds",0);G(this,"sampleFrames",0);G(this,"slowSeconds",0);G(this,"smoothSeconds",0);G(this,"retryAfter",0);G(this,"lastRaise",-1/0);this.ceiling=t,this.ratio=t,this.floor=Math.min(t,e)}resetSampling(){this.sampleSeconds=this.sampleFrames=this.slowSeconds=this.smoothSeconds=0}update(t,e,n){if(e<=0||e>=.25)return this.resetSampling(),!1;if(this.sampleSeconds+=e,this.sampleFrames+=1,this.sampleSeconds<1)return!1;const s=this.sampleSeconds,r=this.sampleFrames/s;return this.sampleSeconds=this.sampleFrames=0,this.slowSeconds=r<n*.9?this.slowSeconds+s:0,this.slowSeconds>=2&&this.ratio>this.floor?(this.ratio=Math.max(this.floor,this.ratio*.75),this.retryAfter=t+(t-this.lastRaise<15?90:20),this.resetSampling(),!0):this.ratio>=this.ceiling||t<this.retryAfter||(this.smoothSeconds=r>=n*.97?this.smoothSeconds+s:0,this.smoothSeconds<8)?!1:(this.ratio=Math.min(this.ceiling,this.ratio/.75),this.lastRaise=t,this.resetSampling(),!0)}}const Or=-36,Rc=170,vw=`
float invHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float invNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(invHash(i), invHash(i + vec2(1.0, 0.0)), f.x), mix(invHash(i + vec2(0.0, 1.0)), invHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
vec2 invHash2(vec2 p) {
  float h = invHash(p);
  return vec2(h, fract(h * 37.17));
}
vec2 invNoise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(invHash2(i), invHash2(i + vec2(1.0, 0.0)), f.x), mix(invHash2(i + vec2(0.0, 1.0)), invHash2(i + vec2(1.0, 1.0)), f.x), f.y);
}
// How strongly a layer of generated texture shows, from the ground one screen pixel covers: "spot" is the side of
// a square of that area (metres), "reach" its longer way across. 1 while the layer's cells (so many to the metre)
// are about a pixel or more, fading out as they get smaller. Ground seen at a low angle is long and thin under a
// pixel, so a layer that still fits across it is kept, and turned down by as much as averaging along it would.
float invShows(float spot, float reach, float cellsPerMetre) {
  float shows = (1.0 - smoothstep(0.45, 1.3, spot * cellsPerMetre)) * min(1.0, inversesqrt(1.4 * reach * cellsPerMetre + 0.0001));
  return max(shows - 0.08, 0.0) * 1.087;  // (nothing at all below a faint showing, so the layer need not be worked out there)
}
// A layer with firmer edges: clumps and specks, where plain noise is only soft blobs.
float invFirm(vec2 p) {
  return smoothstep(0.25, 0.75, invNoise(p)) - 0.5;
}
// The ground's picture read through a smooth curve (a Keys cubic, a little sharper than Catmull-Rom, its four corner
// taps left out: five reads). Plain filtering joins the pixels with straight ramps, which shows the pixel grid once
// a pixel covers metres of ground.
vec3 invSmoothGround(sampler2D tex, vec2 st, vec2 size) {
  const float SHARP = -0.75;
  vec2 c = floor(st - 0.5) + 0.5, f = st - c, g = 1.0 - f;
  vec2 w0 = SHARP * f * g * g, w3 = SHARP * g * f * f;
  vec2 w2 = ((SHARP + 2.0) * g - (SHARP + 3.0)) * g * g + 1.0;
  vec2 w12 = 1.0 - w0 - w3;
  vec2 t0 = (c - 1.0) / size, t3 = (c + 2.0) / size, t12 = (c + w2 / w12) / size;
  float mid = w12.x * w12.y, north = w12.x * w0.y, south = w12.x * w3.y, west = w0.x * w12.y, east = w3.x * w12.y;
  vec3 sum = textureLod(tex, t12, 0.0).rgb * mid
    + textureLod(tex, vec2(t12.x, t0.y), 0.0).rgb * north + textureLod(tex, vec2(t12.x, t3.y), 0.0).rgb * south
    + textureLod(tex, vec2(t0.x, t12.y), 0.0).rgb * west + textureLod(tex, vec2(t3.x, t12.y), 0.0).rgb * east;
  return max(sum / (mid + north + south + west + east), 0.0);
}
`,Vs=(i,t)=>{const e=i*Math.PI/180,n=Math.cos(e)*t,s=Math.sin(e)*t;return`mat2(${n.toFixed(5)}, ${s.toFixed(5)}, ${(-s).toFixed(5)}, ${n.toFixed(5)})`},Ic=2;function yw(){const i=new ur(new Uint8Array([128,128,128,255]),1,1);return i.needsUpdate=!0,{fallback:i,maps:Array.from({length:Ic},()=>({value:i})),rects:Array.from({length:Ic},()=>({value:new ge(0,0,1,0)}))}}function Sw({pos:i,nor:t,uv:e,idx:n}){const s=new Ae;return s.setAttribute("position",new Ce(i,3)),s.setAttribute("normal",new Ce(t,3)),s.setAttribute("uv",new Ce(e,2)),s.setIndex(new Ce(n,1)),s.computeBoundingSphere(),s}function Lw(i,t,e,n,s){const r=new zn({map:e,roughness:.96,metalness:0});r.onBeforeCompile=a=>{a.uniforms.uTide=n,a.uniforms.uGround={value:new Ct(i.sizeX,i.sizeZ)};for(let l=0;l<Ic;l++)a.uniforms["uDetail"+l]=s.maps[l],a.uniforms["uDetailRect"+l]=s.rects[l];a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vWPos;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vWPos;
uniform float uTide;
uniform vec2 uGround;
uniform sampler2D uDetail0;
uniform vec4 uDetailRect0;
uniform sampler2D uDetail1;
uniform vec4 uDetailRect1;
${vw}`).replace("#include <map_fragment>",`
        {
          // Metres of ground under one screen pixel: its longer way across it (reach), and the side of a square of
          // the same area (spot), which is the smaller of the two when the ground is seen at a low angle.
          vec2 reachX = dFdx(vWPos.xz), reachZ = dFdy(vWPos.xz);
          float reach = sqrt(max(dot(reachX, reachX), dot(reachZ, reachZ)));
          float spot = sqrt(abs(reachX.x * reachZ.y - reachX.y * reachZ.x));
          // (one slow noise does two jobs: it nudges where the picture is read, and it is the broadest mottling)
          float broad = invShows(spot, reach, 0.13);
          vec2 slow = broad > 0.0 ? invNoise2(${Vs(34,.13)} * vWPos.xz) - 0.5 : vec2(0.0);
          // A close-up picture of a square of the map, where one is loaded, faded in over 25 m at its edge: how much
          // of this pixel each one covers. A picture is read only for the ground inside its square, and the ground's
          // own picture only where they leave some of it showing (the slopes are handed over, which is what lets a
          // read sit inside a test). Every pixel of ground used to read all three.
          float cover0 = 0.0, cover1 = 0.0;
          vec2 at0 = vec2(0.0), at1 = vec2(0.0);
          if (uDetailRect0.w > 0.0) {
            at0 = (vWPos.xz - uDetailRect0.xy) * uDetailRect0.z;
            cover0 = uDetailRect0.w * clamp(min(min(at0.x, 1.0 - at0.x), min(at0.y, 1.0 - at0.y)) / (25.0 * uDetailRect0.z), 0.0, 1.0);
          }
          if (uDetailRect1.w > 0.0) {
            at1 = (vWPos.xz - uDetailRect1.xy) * uDetailRect1.z;
            cover1 = uDetailRect1.w * clamp(min(min(at1.x, 1.0 - at1.x), min(at1.y, 1.0 - at1.y)) / (25.0 * uDetailRect1.z), 0.0, 1.0);
          }
          vec3 ground = vec3(1.0);
          #ifdef USE_MAP
          if ((1.0 - cover0) * (1.0 - cover1) > 0.0) {
            // The ground's picture is two to four metres to the pixel. Wherever one of its pixels covers more than
            // a screen pixel it is read through a smooth curve, from a spot nudged by slow noise: where grass meets
            // sand or a paddock meets its neighbour the line is clean and a little uneven, with no squares or steps
            // in it (it was sharpened pixel by pixel before, which drew every pixel's corners). It is then firmed
            // up against a blurred read of itself, by a bounded amount, so edges are crisp without bright or dark
            // fringes (Ash, 6 December 2026: "still blurry. Sharpen a little"). Further off, where the picture's
            // pixels are smaller than the screen's, it is read the ordinary way, a touch sharper than plain.
            vec2 size = vec2(textureSize(map, 0));
            float big = 1.0 - smoothstep(0.45, 0.95, reach * size.x / uGround.x);
            vec2 slopeX = dFdx(vMapUv) * 0.75, slopeY = dFdy(vMapUv) * 0.75;
            if (big < 1.0) ground = textureGrad(map, vMapUv, slopeX, slopeY).rgb;
            if (big > 0.0) {
              float quick = 1.0 - smoothstep(0.15, 0.36, reach);  // (a finer nudge, close up only)
              vec2 nudge = slow * 0.9;
              if (quick > 0.0) nudge += (invNoise2(${Vs(121,.55)} * vWPos.xz + 17.0) - 0.5) * 0.36 * quick;
              vec2 st = vMapUv * size + nudge;
              vec3 crisp = invSmoothGround(map, st, size);
              // (by brightness alone, so no colour creeps in where grass meets grey)
              const vec3 LUMA = vec3(0.3, 0.59, 0.11);
              float light = dot(crisp, LUMA), lift = (light - dot(textureLod(map, st / size, 1.0).rgb, LUMA)) * 1.1;
              crisp *= clamp(1.0 + lift / ((1.0 + abs(lift) * 12.0) * max(light, 0.04)), 0.7, 1.35);
              ground = big < 1.0 ? mix(ground, crisp, big) : crisp;
            }
          }
          #endif
          if (cover0 > 0.0 && cover1 < 1.0) ground = mix(ground, textureGrad(uDetail0, vec2(at0.x, 1.0 - at0.y),
            vec2(reachX.x, -reachX.y) * uDetailRect0.z * 0.75, vec2(reachZ.x, -reachZ.y) * uDetailRect0.z * 0.75).rgb, cover0);
          if (cover1 > 0.0) ground = mix(ground, textureGrad(uDetail1, vec2(at1.x, 1.0 - at1.y),
            vec2(reachX.x, -reachX.y) * uDetailRect1.z * 0.75, vec2(reachZ.x, -reachZ.y) * uDetailRect1.z * 0.75).rgb, cover1);
          diffuseColor.rgb *= ground;
          // Texture for the ground itself, from broad mottling down to specks underfoot. Each layer shows only while
          // its cells are about a screen pixel or more: all five close up, the broad ones alone from the air. The
          // three fine ones have firm edges, so grass and gravel look crisp where the pictures are soft.
          float mottle = invShows(spot, reach, 0.5), tuft = invShows(spot, reach, 2.2), grit = invShows(spot, reach, 10.0), speck = invShows(spot, reach, 36.0);
          float shade = slow.y * 0.144 * broad;
          if (mottle > 0.0) shade += (invNoise(${Vs(73,.5)} * vWPos.xz + 41.0) - 0.5) * 0.176 * mottle;
          if (tuft > 0.0) shade += invFirm(${Vs(52,2.2)} * vWPos.xz + 7.0) * 0.13 * tuft;
          if (grit > 0.0) shade += invFirm(${Vs(11,10)} * vWPos.xz + 23.0) * 0.11 * grit;
          if (speck > 0.0) shade += invFirm(${Vs(63,36)} * vWPos.xz + 3.0) * 0.07 * speck;
          diffuseColor.rgb *= 1.0 + shade;
          float above = vWPos.y / ${mn.toFixed(2)} - uTide;
          float wet = smoothstep(0.45, 0.03, above);
          diffuseColor.rgb *= mix(1.0, 0.76, wet);
        }`)},r.customProgramCacheKey=()=>"inverloch-terrain-5";const o=new $e;for(const a of t){const l=new Jt(Sw(a),r);l.receiveShadow=!0,l.name="terrain",o.add(l)}return o.add(Tw(i),Ew(i)),o}function _w(i){const t=[];for(let e=0;e<i.nx;e++)t.push([i.xMin+e*i.dx,i.zMin]);for(let e=1;e<i.nz;e++)t.push([i.xMax,i.zMin+e*i.dz]);for(let e=i.nx-2;e>=0;e--)t.push([i.xMin+e*i.dx,i.zMax]);for(let e=i.nz-2;e>=1;e--)t.push([i.xMin,i.zMin+e*i.dz]);return t}function Tw(i){const t=_w(i),e=t.length,n=[],s=[],r=[],o=new Dt(9074780),a=new Dt(6180669),l=new Dt(3813673),c=[[0,o,a],[1,a,l]];for(let d=0;d<e;d++){const[f,p]=t[d],[M,m]=t[(d+1)%e],g=i.yAt(f,p),w=i.yAt(M,m),x=M-f,v=m-p,L=Math.hypot(x,v)||1,_=-v/L*-1,y=x/L*-1;for(const[S,E,T]of c){const R=S===0?g:g-6,O=S===0?g-6:Or,A=S===0?w:w-6,U=S===0?w-6:Or;n.push(f,R,p,M,A,m,M,U,m,f,R,p,M,U,m,f,O,p);for(const N of[E,E,T,E,T,T])s.push(N.r,N.g,N.b);for(let N=0;N<6;N++)r.push(_,0,y)}}const h=new Ae;h.setAttribute("position",new xe(n,3)),h.setAttribute("normal",new xe(r,3)),h.setAttribute("color",new xe(s,3));const u=new Jt(h,new zn({vertexColors:!0,roughness:1,side:ye}));return u.name="skirt",u}function Ew(i){const t=new $e,e=i.xMax-i.xMin+Rc*2,n=i.zMax-i.zMin+Rc*2,s=190,r=(i.xMin+i.xMax)/2,o=(i.zMin+i.zMax)/2,a=new Jt(new Qi(e,s,n),new zn({color:1779245,roughness:.75,metalness:.1}));a.position.set(r,Or-s/2,o),a.receiveShadow=!0,t.add(a);const l=document.createElement("canvas");l.width=2048,l.height=160;const c=l.getContext("2d");c.fillStyle="#1b262d",c.fillRect(0,0,l.width,l.height),c.fillStyle="#e9d9a6",c.textBaseline="middle",c.font="600 78px 'Space Grotesk', system-ui, sans-serif",c.fillText("INVERLOCH",40,84);const h=c.measureText("INVERLOCH").width;c.fillStyle="#9fb4bd",c.font="400 42px 'Space Grotesk', system-ui, sans-serif",c.fillText("Bass Coast, Victoria   ·   38.63° S  145.73° E   ·   Anderson Inlet & Bass Strait",40+h+46,88);const u=new Pl(l);u.colorSpace=ke,u.anisotropy=8;const d=1700,f=new Jt(new On(d,d*(l.height/l.width)),new pn({map:u,toneMapped:!1}));f.position.set(r-e/2+d/2+110,Or-s/2,o+n/2+.6),t.add(f);const p=document.createElement("canvas");p.width=p.height=256;const M=p.getContext("2d");M.fillStyle="#e9d9a6",M.beginPath(),M.moveTo(128,18),M.lineTo(176,150),M.lineTo(128,122),M.lineTo(80,150),M.closePath(),M.fill(),M.font="700 86px 'Space Grotesk', system-ui, sans-serif",M.textAlign="center",M.fillText("N",128,240);const m=new Pl(p);m.colorSpace=ke;const g=new Jt(new On(130,130),new pn({map:m,transparent:!0,toneMapped:!1}));return g.rotation.x=-Math.PI/2,g.position.set(i.xMax+Rc/2,Or+.6,i.zMin+120),t.add(g),t}const yf=[[-.375,-.125],[.125,-.375],[.375,.125],[-.125,.375]],Cw=4e3,bw=12e3;class Aw{constructor(t,e){G(this,"size",new Ct);G(this,"screen",new ar);G(this,"screenCamera",new Eo);G(this,"blend",new Ve({depthTest:!1,depthWrite:!1,toneMapped:!1,uniforms:{previous:{value:null},currentFrame:{value:null},weight:{value:1}},vertexShader:`
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,fragmentShader:`
      varying vec2 vUv;
      uniform sampler2D previous, currentFrame;
      uniform float weight;
      void main() {
        vec4 history = sRGBTransferEOTF(texture2D(previous, vUv));
        vec4 current = sRGBTransferEOTF(texture2D(currentFrame, vUv));
        gl_FragColor = sRGBTransferOETF(mix(history, current, weight));
      }
    `}));G(this,"quad",new Jt(new On(2,2),this.blend));G(this,"history");G(this,"sample");G(this,"capture");this.renderer=t,this.onFinish=e,this.quad.frustumCulled=!1,this.screen.add(this.quad)}get pending(){return!!this.capture&&!this.capture.encoding}start(){return this.capture?Promise.reject(new Error("An antialiased photo is already being captured.")):new Promise((t,e)=>{const n=this.capture={resolve:t,reject:e,deadline:performance.now()+bw,samples:0,bestSamples:0,encoding:!1};this.armTimeout(n)})}draw(t,e,n){var a,l;const s=this.capture;if(!s||s.encoding)return!1;this.renderer.getDrawingBufferSize(this.size);const{x:r,y:o}=this.size;(((a=this.history)==null?void 0:a.image.width)!==r||((l=this.history)==null?void 0:l.image.height)!==o)&&(this.releaseTextures(),this.history=new qh(r,o),this.sample=new qh(r,o),this.blend.uniforms.previous.value=this.history,this.blend.uniforms.currentFrame.value=this.sample,n=!0),n&&(s.samples=0);try{return this.drawSample(t,e,s.samples),s.samples++,s.samples===yf.length?this.encode(s):(this.renderer.copyFramebufferToTexture(this.history),s.samples>s.bestSamples&&(s.bestSamples=s.samples,this.armTimeout(s))),!0}catch{return this.cancel("The browser could not capture an antialiased photo."),!1}}drawSample(t,e,n){const[s,r]=yf[n],o=e.projectionMatrix.elements,a=o[8],l=o[9];o[8]+=2*s/this.size.x,o[9]+=2*r/this.size.y,e.projectionMatrixInverse.copy(e.projectionMatrix).invert();const c=this.renderer.shadowMap.autoUpdate;n>0&&(this.renderer.shadowMap.autoUpdate=!1);try{this.renderer.render(t,e)}finally{o[8]=a,o[9]=l,e.projectionMatrixInverse.copy(e.projectionMatrix).invert(),this.renderer.shadowMap.autoUpdate=c}n>0&&(this.renderer.copyFramebufferToTexture(this.sample),this.blend.uniforms.weight.value=1/(n+1),this.renderer.render(this.screen,this.screenCamera))}encode(t){t.encoding=!0,this.armTimeout(t),this.releaseTextures(),this.onFinish(),this.renderer.domElement.toBlob(e=>{this.finish(t)&&(e?t.resolve(e):t.reject(new Error("The browser did not write the antialiased PNG.")))},"image/png")}armTimeout(t){window.clearTimeout(t.timeout);const e=Math.min(Cw,Math.max(0,t.deadline-performance.now())),n=t.encoding?"The browser did not finish writing the antialiased PNG.":"The view did not stay still long enough to save an antialiased photo.";t.timeout=window.setTimeout(()=>this.cancel(n),e)}cancel(t){const e=this.capture;!e||!this.finish(e)||e.reject(new Error(t))}finish(t){return this.capture!==t?!1:(window.clearTimeout(t.timeout),this.capture=void 0,t.encoding||(this.releaseTextures(),this.onFinish()),!0)}releaseTextures(){var t,e;(t=this.history)==null||t.dispose(),(e=this.sample)==null||e.dispose(),this.history=this.sample=void 0,this.blend.uniforms.previous.value=null,this.blend.uniforms.currentFrame.value=null}dispose(){this.cancel("The Inverloch view was closed before saving the photo."),this.quad.geometry.dispose(),this.blend.dispose()}}const Pc="inverloch-driving-aa",Sf=[[-.25,-.25],[.25,.25],[-.25,.25],[.25,-.25]],Lf=2560*1080;function Dw(i){try{localStorage.setItem(Pc,i)}catch{}const t=new URL(window.location.href);if(t.searchParams.has("invAA")){t.searchParams.set("invAA",i);try{history.replaceState(history.state,"",t)}catch{}}}function Nw(){const i=new URLSearchParams(window.location.search).get("invAA");try{return(i==="temporal"||i==="msaa")&&localStorage.setItem(Pc,i),(i==="temporal"||i==="msaa"?i:localStorage.getItem(Pc))==="temporal"}catch{return i==="temporal"}}const Rw=`
  varying vec2 vUv;
  uniform sampler2D currentColor, currentDepth, previousColor, previousDepth;
  uniform vec2 pixelSize, previousRange;
  uniform mat4 clipToPrevious;
  void main() {
    vec4 current = texture2D(currentColor, vUv);
    gl_FragColor = current;
    float depth = texture2D(currentDepth, vUv).r;
    if (depth >= 1.0) return; // sky and other surfaces without a stable depth
    vec4 oldClip = clipToPrevious * vec4(vUv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
    if (oldClip.w <= 0.0) return;
    vec3 oldNdc = oldClip.xyz / oldClip.w;
    vec2 uv = oldNdc.xy * .5 + .5;
    if (any(lessThan(uv, pixelSize * .5)) || any(greaterThan(uv, 1.0 - pixelSize * .5)) || abs(oldNdc.z) >= 1.0) return;
    // Compare metres at the old camera. Far-plane depth differences are tiny in device coordinates.
    float n = previousRange.x, f = previousRange.y;
    float expected = n * f / (f - (.5 * oldNdc.z + .5) * (f - n));
    float seen = n * f / (f - texture2D(previousDepth, uv).r * (f - n));
    if (abs(seen - expected) > max(.045, expected * .004)) return;
    vec3 prev = texture2D(previousColor, uv).rgb;
    vec3 x1 = texture2D(currentColor, vUv + vec2(pixelSize.x, 0.)).rgb;
    vec3 x2 = texture2D(currentColor, vUv - vec2(pixelSize.x, 0.)).rgb;
    vec3 y1 = texture2D(currentColor, vUv + vec2(0., pixelSize.y)).rgb;
    vec3 y2 = texture2D(currentColor, vUv - vec2(0., pixelSize.y)).rgb;
    vec3 lo = min(current.rgb, min(min(x1,x2),min(y1,y2)));
    vec3 hi = max(current.rgb, max(max(x1,x2),max(y1,y2)));
    // Surface motion and transparency need a reactive response even at matching depths.
    vec3 delta = abs(prev - current.rgb);
    float difference = max(delta.r, max(delta.g, delta.b));
    float history = .65 * (1. - smoothstep(.045, .16, difference));
    vec4 clipped = vec4(clamp(prev, lo, hi), current.a);
    gl_FragColor.rgb = sRGBTransferOETF(mix(sRGBTransferEOTF(current), sRGBTransferEOTF(clipped), history)).rgb;
  }
`;class _f{constructor(t){G(this,"gl");G(this,"scene",new ar);G(this,"screenCamera",new Eo);G(this,"size",new Ct);G(this,"previousMatrix",new qt);G(this,"inverseMatrix",new qt);G(this,"previousPosition",new K);G(this,"previousOrientation",new vn);G(this,"material",new Ve({depthWrite:!1,depthTest:!1,toneMapped:!1,uniforms:{currentColor:{value:null},previousColor:{value:null},currentDepth:{value:null},previousDepth:{value:null},pixelSize:{value:new Ct},previousRange:{value:new Ct},clipToPrevious:{value:new qt}},vertexShader:"varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:Rw}));G(this,"quad",new Jt(new On(2,2),this.material));G(this,"targets");G(this,"current",0);G(this,"sequence",0);G(this,"last",-1/0);G(this,"unsupported",!1);this.renderer=t,this.gl=t.getContext(),this.quad.frustumCulled=!1,this.scene.add(this.quad)}get usingFallback(){const{width:t,height:e}=this.renderer.domElement;return this.unsupported||!t||!e||t*e>Lf}invalidate(){this.last=-1/0}target(t,e){const n=new Ki(t,e,Gi);return n.format=si,new yn(t,e,{depthTexture:n,stencilBuffer:!0,minFilter:Re,magFilter:Re})}copyCanvas(t,e){const n=this.gl;this.renderer.setRenderTarget(t);try{n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.blitFramebuffer(0,0,t.width,t.height,0,0,t.width,t.height,e,n.NEAREST)}finally{this.renderer.setRenderTarget(null)}}releaseTargets(){if(this.targets){this.targets.forEach(r=>r.dispose()),this.targets=void 0;const{currentColor:t,previousColor:e,currentDepth:n,previousDepth:s}=this.material.uniforms;t.value=e.value=n.value=s.value=null}this.invalidate()}draw(t,e,n){var m;if(this.unsupported)return!1;const{x:s,y:r}=this.renderer.getDrawingBufferSize(this.size);if(s*r>Lf||!s||!r)return this.releaseTargets(),!1;const o=this.gl;if((((m=this.targets)==null?void 0:m[0].width)!==s||this.targets[0].height!==r)&&(this.releaseTargets(),this.targets=[this.target(s,r),this.target(s,r)],this.copyCanvas(this.targets[0],o.DEPTH_BUFFER_BIT),o.getError()!==o.NO_ERROR))return this.unsupported=!0,this.releaseTargets(),!1;const a=this.targets[this.current],l=this.targets[1-this.current],c=n-this.last<160&&this.previousPosition.distanceToSquared(e.position)<100&&Math.abs(this.previousOrientation.dot(e.quaternion))>.985,[h,u]=c?Sf[this.sequence++%Sf.length]:[0,0],d=e.projectionMatrix.elements,f=d[8],p=d[9],M=this.material.uniforms;try{d[8]+=2*h/s,d[9]+=2*u/r,e.projectionMatrixInverse.copy(e.projectionMatrix).invert(),this.renderer.render(t,e),this.copyCanvas(a,o.COLOR_BUFFER_BIT|o.DEPTH_BUFFER_BIT),this.inverseMatrix.multiplyMatrices(e.matrixWorld,e.projectionMatrixInverse),M.clipToPrevious.value.multiplyMatrices(this.previousMatrix,this.inverseMatrix),this.previousMatrix.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse)}finally{d[8]=f,d[9]=p,e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}return c&&(M.currentColor.value=a.texture,M.currentDepth.value=a.depthTexture,M.previousColor.value=l.texture,M.previousDepth.value=l.depthTexture,M.pixelSize.value.set(1/s,1/r),this.renderer.render(this.scene,this.screenCamera),this.copyCanvas(a,o.COLOR_BUFFER_BIT)),M.previousRange.value.set(e.near,e.far),this.previousPosition.copy(e.position),this.previousOrientation.copy(e.quaternion),this.last=n,this.current=1-this.current,!0}dispose(){this.releaseTargets(),this.material.dispose(),this.quad.geometry.dispose()}}function ti(i,t,e,n,s,r,o,a,l,c){const h=new kl(1,0),u=h.getAttribute("position"),d=[];for(let f=0;f<u.count;f++){const p=u.getX(f),M=u.getY(f),m=u.getZ(f),g=Math.sin(p*12.9898+M*78.233+m*37.719+a*4.1)*43758.5453,w=.8+(g-Math.floor(g))*.42;d.push([t+p*s*w,e+M*r*(M<0?.75:w),n+m*o*w])}for(let f=0;f<d.length;f+=3){const[p,M,m]=[d[f],d[f+1],d[f+2]],g=ne.clamp(((p[1]+M[1]+m[1])/3-(e-r))/(2*r),0,1);i.tri(p[0],p[1],p[2],M[0],M[1],M[2],m[0],m[1],m[2],Sr(l,c,g))}h.dispose()}function xi(i){const t=i.build();return t.deleteAttribute("glow"),t}function Iw(){const i=[];let t=new ee;return ti(t,0,.44,0,.82,.56,.82,1,F(3098152),F(7507285)),i.push(xi(t)),t=new ee,t.cyl(0,0,0,.04,.026,.56,4,F(11905429)),ti(t,0,.72,0,.36,.3,.36,2,F(4151352),F(9349240)),ti(t,.17,.52,.1,.24,.19,.24,3,F(3887925),F(8362603)),i.push(xi(t)),t=new ee,t.cyl(0,0,0,.055,.04,.4,4,F(7297608)),ti(t,0,.64,0,.46,.38,.46,4,F(3695150),F(9091170)),i.push(xi(t)),t=new ee,t.cyl(0,0,0,.035,.03,.16,4,F(5916728)),t.cyl(0,.12,0,.23,.11,.42,6,F(2506539)),t.cyl(0,.5,0,.15,0,.5,6,F(4020796)),i.push(xi(t)),i}function Tf(i){const t=[],e=i?5:7;let n=new ee;return n.blob(0,.48,0,.81,.52,.81,e,2,F(4018735),F(7507285)),t.push(xi(n)),n=new ee,i||(n.cyl(0,0,0,.04,.026,.56,3,F(11905429)),n.blob(.17,.52,.1,.24,.19,.24,4,2,F(3887925),F(8362603))),n.blob(i?.05:0,.72,0,i?.39:.36,.3,.36,e,2,F(4546110),F(9349240)),t.push(xi(n)),n=new ee,i||n.cyl(0,0,0,.055,.04,.4,3,F(7297608)),n.blob(0,.64,0,.46,.38,.46,e,2,F(3695150),F(9091170)),t.push(xi(n)),n=new ee,i?n.cyl(0,.15,0,.23,0,.85,e,F(4020796)):(n.cyl(0,.12,0,.23,.11,.42,4,F(2506539)),n.cyl(0,.5,0,.15,0,.5,5,F(4020796))),t.push(xi(n)),t}function wi(i,t,e,n,s,r,o){const a=new K(...t),l=new K(...e),c=l.clone().sub(a).normalize(),h=new K(c.z,0,-c.x);h.lengthSq()<1e-6&&h.set(1,0,0),h.normalize();const u=c.clone().cross(h),d=(f,p,M)=>{const m=M*2*Math.PI/5,g=f.clone().addScaledVector(h,p*Math.cos(m)).addScaledVector(u,p*Math.sin(m));return[g.x,g.y,g.z]};for(let f=0;f<5;f++)i.quad(...d(a,n,f),...d(a,n,f+1),...d(l,s,f+1),...d(l,s,f),f%3===0?r:o)}function Pw(i,t){const e=new ee,n=t?1:-1,s=31+i*17+t*41;if(i===1){const r=F(9537397),o=F(13682093),a=F(3887925),l=F(9349240),c=[.025*n,.39,.015],h=[-.09*n,.67,-.025],u=[-.2*n,t?.91:.87,-.09],d=[.225*n,t?.61:.7,.1],f=[.06*n,.8,t?.2:.16];wi(e,[0,-.015,0],c,.054,.037,r,o),wi(e,[c[0],c[1]-.018,c[2]],h,.038,.023,r,o),wi(e,[h[0],h[1]-.018,h[2]],u,.024,.007,r,o),wi(e,[c[0],c[1]-.035,c[2]],d,.025,.007,r,o),wi(e,[h[0],h[1]-.055,h[2]],f,.02,.006,r,o),ti(e,...u,.25,.15,.24,s,a,l),ti(e,...d,.2,.15,.215,s+1,a,l),ti(e,...f,t?.17:.205,.13,.2,s+2,a,l)}else{const r=F(5326391),o=F(8681061),a=F(3098152),l=F(7507285),c=[-.04*n,.23,-.03],h=[-.25*n,t?.57:.62,-.1],u=[.405*n,t?.44:.41,.13],d=[-.08*n,.4,t?.34:.36];wi(e,[0,-.015,0],c,.073,.042,r,o),wi(e,[c[0],c[1]-.06,c[2]],h,.044,.01,r,o),wi(e,[c[0],c[1]-.09,c[2]],u,.039,.009,r,o),wi(e,[c[0],c[1]-.07,c[2]],d,.033,.009,r,o),ti(e,...h,.57,.39,t?.45:.54,s,a,l),ti(e,...u,.45,.29,.45,s+1,a,l),ti(e,...d,.38,.27,.42,s+2,a,l)}return xi(e)}const Uw=32,Uc=6,Ef=48,Ow=64,zw=32,Fw=4,kw=30,Ys=i=>Math.floor(i/Uw),Cf=(i,t)=>i*65536+t;class Bw{constructor(t,e,n){G(this,"cells",new Map);G(this,"meshes");G(this,"active",new Map);G(this,"previous",new K(1/0,1/0,1/0));G(this,"hidden",new qt().makeScale(0,0,0));G(this,"tint",new Dt);G(this,"range",0);this.roads=n,this.meshes=Array.from({length:4},(s,r)=>{const o=new Pe(Pw(r>>1,r&1),e,Ef);return o.name=["roadside-scrub","roadside-gum"][r>>1],o.instanceMatrix.setUsage(ji),o.count=0,o.visible=!1,o.castShadow=!0,t.add(o),o})}consider(t,e,n,s,r,o){if(s>1)return;let a=Math.imul(Math.round(t*4),73244475)^Math.imul(Math.round(n*4),668265261)^s;a=Math.imul(a^a>>>16,73244475)>>>0;const l=Cf(Ys(t),Ys(n)),c=this.cells.get(l);if((c==null?void 0:c.length)===Uc&&a>=c[Uc-1].rank)return;const h=this.roads.nearest(t,n,kw);if(!h||h.cls>3)return;r.instanceMatrix.setUsage(ji);const u={x:t,y:e,z:n,style:s*2+(a>>>8&1),rank:a,fallback:r,slot:o};c?(c.push(u),c.sort((d,f)=>d.rank-f.rank),c.length>Uc&&c.pop()):this.cells.set(l,[u])}setFallback(t,e){var s;const n=t.fallback.instanceMatrix;t.fallback.setMatrixAt(t.slot,e),((s=n.updateRanges[0])==null?void 0:s.count)!==n.array.length&&(n.updateRanges.length>=48?(n.clearUpdateRanges(),n.addUpdateRange(0,n.array.length)):n.addUpdateRange(t.slot*16,16)),n.needsUpdate=!0}show(t){if(t.length===this.active.size&&t.every(n=>this.active.has(n)))return;const e=new Set(t);for(const[n,s]of this.active)e.has(n)||(this.setFallback(n,s),this.active.delete(n));for(const n of this.meshes)n.count=0;for(const n of t){let s=this.active.get(n);s||(s=new qt,n.fallback.getMatrixAt(n.slot,s),this.active.set(n,s),this.setFallback(n,this.hidden));const r=this.meshes[n.style],o=r.count++;r.setMatrixAt(o,s),n.fallback.getColorAt(n.slot,this.tint),r.setColorAt(o,this.tint)}for(const n of this.meshes)n.visible=n.count>0,n.visible&&(n.instanceMatrix.needsUpdate=!0,n.instanceColor.needsUpdate=!0,n.computeBoundingSphere())}update(t,e,n){const s=e<=zw?Math.min(Ow,n*.65):0;if(s===this.range&&this.previous.distanceToSquared(t)<Fw**2){let o=!0;for(const a of this.active.keys())if(!a.fallback.visible){o=!1;break}if(o)return}if(this.range=s,this.previous.copy(t),!s){this.show([]);return}const r=[];for(let o=Ys(t.x-s);o<=Ys(t.x+s);o++)for(let a=Ys(t.z-s);a<=Ys(t.z+s);a++)for(const l of this.cells.get(Cf(o,a))??[]){if(!l.fallback.visible)continue;const c=(t.x-l.x)**2+(t.y-l.y)**2+(t.z-l.z)**2;c<s**2&&r.push({tree:l,distance:c})}r.sort((o,a)=>o.distance-a.distance||o.tree.rank-a.tree.rank),this.show(r.slice(0,Ef).map(({tree:o})=>o))}}function*bf(i,t,e,n=()=>!1,s){const r=new $e;r.name="trees";const o=[Iw(),Tf(!1),Tf(!0)],a=[],l=new Lo({vertexColors:!0}),c=s&&e>.35?new Bw(r,l,s):void 0,h=650,u=new Map,d=i.trees,f=Ue(88);for(let L=0;L<d.length;L+=md){if(L/md%256===0&&(yield),e<1&&f()>e||n(d[L]/4,d[L+1]/4))continue;const y=`${d[L+2]>>8}:${Math.floor(d[L]/4/h)}:${Math.floor(d[L+1]/4/h)}`;let S=u.get(y);S||u.set(y,S=[]),S.push(L)}const p=new qt,M=new vn,m=new K,g=new K,w=new K(0,1,0),x=new Dt;let v=0;for(const[L,_]of u){const y=Number(L.split(":")[0]),S=o.map((E,T)=>{const C=new Pe(E[y],l,_.length);return C.name=["tree-near","tree-mid","tree-far"][T],C});for(let E=0;E<_.length;E++){E%64===0&&(yield);const T=_[E],C=d[T]/4,R=d[T+1]/4,O=(d[T+2]&255)/10,A=Ue(T*2654435761+11);g.set(C,t.yAt(C,R)-.15,R),M.setFromAxisAngle(w,A()*Math.PI*2);const U=.85+A()*.35;m.set(O*U,O,O*(.85+A()*.35)),p.compose(g,M,m);const N=.8+A()*.34;x.setRGB(N*(.94+A()*.14),N,N*(.9+A()*.12));for(const P of S)P.setMatrixAt(E,p),P.setColorAt(E,x);c==null||c.consider(C,g.y,R,y,S[0],E)}a.push(new Vd(S.map(E=>[E]),r)),v+=_.length}return{group:r,count:v,dispose(){r.removeFromParent();const L=new Set(o.flat());r.traverse(_=>{_ instanceof Pe&&(L.add(_.geometry),_.dispose())});for(const _ of L)_.dispose();l.dispose()},updateLod(L,_,y){for(const S of a)S.update(L,_,y);c==null||c.update(L,_,y[0])}}}function Gw(...i){const t=bf(...i);let e=t.next();for(;!e.done;)e=t.next();return e.value}async function jw(i,...t){const e=bf(...t);for(;!i.aborted;){const n=performance.now()+3;let s=e.next();for(;!s.done&&performance.now()<n;)s=e.next();if(s.done)return s.value;await new Promise(r=>requestAnimationFrame(()=>r()))}return null}function Hw(i){return new Promise(t=>{const e=()=>{cancelAnimationFrame(n),i.removeEventListener("abort",e),t()},n=requestAnimationFrame(e);i.addEventListener("abort",e,{once:!0})})}async function Ww(i,t,e,n){if(!(n.aborted||!i.extensions.has("KHR_parallel_shader_compile")))return Df(i,Af(i,t,48),t,e,n,1,4)}function Oc(i){var n,s;const t=i,e=t.geometry;return[i.type,!!t.isInstancedMesh,!!t.instanceColor,!!t.morphTexture,(n=e==null?void 0:e.attributes.color)==null?void 0:n.itemSize,!!(e!=null&&e.attributes.tangent),!!(e!=null&&e.attributes.normal),(s=e==null?void 0:e.morphAttributes.position)==null?void 0:s.length].join(":")}function Af(i,t,e){const n=i.renderLists.get(t,0),s=new Set,r=[];for(const o of[...n.opaque,...n.transmissive,...n.transparent]){const{object:a,material:l}=o,c=i.properties.get(l).currentProgram;if(!c)continue;const h=c.id+":"+Oc(a);if(!s.has(h)&&(s.add(h),r.push({object:a,material:l}),r.length>=e))break}return r}function Vw(i){var e;const t=new Map;for(const{object:n,material:s}of i){const r=n,o=s;if(!r.castShadow||r.customDepthMaterial||!o.visible||o.transparent||o.wireframe||o.alphaMap||o.alphaTest||o.alphaToCoverage||o.displacementMap||o.clipShadows||o.map instanceof gp)continue;const a=o.shadowSide??(o.side===ye?ye:o.side===Gn?qe:Gn),l=[Oc(n),(e=o.map)==null?void 0:e.channel,a].join(":");t.has(l)||t.set(l,{object:n,material:new hu({map:o.map??null,side:a})})}return Array.from(t.values())}async function Yw(i,t,e,n,s,r){if(s.aborted||!i.extensions.has("KHR_parallel_shader_compile"))return;const o=n.clone();o.updateMatrixWorld();const a=new _s().setFromProjectionMatrix(new qt().multiplyMatrices(o.projectionMatrix,o.matrixWorldInverse)),l=Af(i,e,64),c=new Set;t.updateMatrixWorld(!0),t.traverseVisible(d=>{const f=d;if(!(!f.material||!f.layers.test(o.layers)||f.frustumCulled&&!f.intersectsFrustum(a)))for(const p of Array.isArray(f.material)?f.material:[f.material]){const M=p.id+":"+Oc(d);c.has(M)||(c.add(M),l.push({object:d,material:p}))}});const h=r&&i.shadowMap.type===os?Vw(l):[],u=await Df(i,[...h.map(d=>({...d,depth:"later"})),...h.map(d=>({...d,depth:"first"})),...l],t,o,s,8,16,h.length?r:void 0);for(const d of h)d.material.dispose();return u}async function Df(i,t,e,n,s,r,o,a){var w;if(!t.length)return;const l=x=>i.properties.get(x),c=new ar,h=new xu;h.castShadow=!0,c.add(h,new du),c.environment=e.environment,c.fog=e.fog;const u=new ar,d=new Zp(0,0);d.castShadow=!0,u.add(d);const f=a&&new yn(1,1),p=[],M=new Set,m=new Set,g=()=>{s.removeEventListener("abort",g);for(const x of p.splice(0))x.dispose()};s.addEventListener("abort",g,{once:!0});try{let x=0;const v=performance.now()+2500;for(;!s.aborted&&(x<t.length||M.size)&&(await Hw(s),!(s.aborted||performance.now()>v||i.getContext().isContextLost()));){const L=performance.now()+3;for(let _=0;_<r&&x<t.length&&M.size<o;_++){const{object:y,material:S,depth:E}=t[x++],C=(S instanceof Ve?Object.assign(Object.create(S),{uniforms:{}}):S).clone();if(C instanceof Ve&&S instanceof Ve)for(const[A,U]of Object.entries(S.uniforms))C.uniforms[A]={...U};C.onBeforeCompile=S.onBeforeCompile,C.customProgramCacheKey=()=>S.customProgramCacheKey(),p.push(C);const R=Object.assign(Object.create(y),{children:[],material:C}),O=i.shadowMap.enabled;try{if(i.shadowMap.enabled=!0,E&&a&&f){const A=i.getRenderTarget(),U=i.getActiveCubeFace(),N=i.getActiveMipmapLevel();try{i.setRenderTarget(f),i.compile(R,a,E==="first"?u:c)}finally{i.setRenderTarget(A,U,N)}}else i.compile(R,n,c)}finally{i.shadowMap.enabled=O}for(const A of((w=l(C).programs)==null?void 0:w.values())??[])m.has(A)||M.add(A);if(performance.now()>=L)break}for(const _ of M)if(_.isReady()&&(_.getUniforms(),_.getAttributes(),M.delete(_),m.add(_),r===1||performance.now()>=L))break}if(!s.aborted)return g}catch{}finally{f==null||f.dispose()}g()}const Xw=`
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,Kw=`
uniform sampler2D tField;   // r = sea bed / ground height (m), g = open-ocean exposure
uniform vec2 uSize;
uniform float uTide;
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uShallow;
uniform vec3 uDeep;
uniform vec3 uSky;
uniform float uFoam;
#ifdef RAIN_RIPPLES
uniform float uInletRain;
#endif
varying vec3 vW;

float wHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float wNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(wHash(i), wHash(i + vec2(1.0, 0.0)), f.x), mix(wHash(i + vec2(0.0, 1.0)), wHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
// wind chop: several octaves of drifting noise, each faded out before it can alias
float chopHeight(vec2 p, float pix) {
  float h = 0.0;
  h += wNoise(p / 2.4 + vec2(uTime * 0.42, uTime * 0.27)) * 0.085 * (1.0 - smoothstep(0.22, 0.6, pix / 2.4));
  h += wNoise(p / 6.1 + vec2(-uTime * 0.25, uTime * 0.33)) * 0.20 * (1.0 - smoothstep(0.22, 0.6, pix / 6.1));
  h += wNoise(p / 16.0 + vec2(uTime * 0.14, -uTime * 0.19)) * 0.46 * (1.0 - smoothstep(0.22, 0.6, pix / 16.0));
  h += wNoise(p / 47.0 + vec2(uTime * 0.07, uTime * 0.05)) * 1.05 * (1.0 - smoothstep(0.22, 0.6, pix / 47.0));
  return h;
}
vec2 swell(vec2 p, vec2 dir, float wavelength, float speed, float slope, float pix) {
  float k = 6.2831853 / wavelength;
  float fade = 1.0 - smoothstep(0.18, 0.5, pix / wavelength);
  return dir * (cos(dot(dir, p) * k + uTime * speed * k) * slope * fade);
}

#ifdef RAIN_RIPPLES
// One seeded impact per metre tile. The ring dies before reaching a tile edge.
vec2 inletImpact(vec2 p, float pix) {
  vec2 tile = floor(p);
  float phase = uTime * 1.65 + wHash(tile) * 11.0;
  float life = fract(phase);
  vec2 key = tile + floor(phase) * vec2(19.5, 7.5);
  float chance = wHash(key + 31.7);
  vec2 centre = 0.5 + (vec2(wHash(key), wHash(key + 51.4)) - 0.5) * 0.29;
  vec2 delta = fract(p) - centre;
  float radius = length(delta);
  float ring = radius - 0.29 * life;
  float envelope = smoothstep(0.02, 0.14, life) * (1.0 - smoothstep(0.5, 1.0, life));
  float width = max(0.025, pix * 0.95);
  float slope = sin(ring * 57.0) * (1.0 - smoothstep(width, width * 2.0, abs(ring)));
  float density = 1.0 - smoothstep(uInletRain - 0.08, uInletRain + 0.08, chance);
  return delta / max(radius, 0.002) * (slope * envelope * density);
}
#endif

void main() {
  vec2 uv = (vW.xz + uSize * 0.5) / uSize;
  vec2 field = texture2D(tField, uv).rg;
  float depth = uTide - field.r;
  if (depth < -0.03) discard;
  float expo = field.g;
  vec2 p = vW.xz;
  float pix = max(fwidth(p.x), fwidth(p.y));

  float chop = mix(0.6, 1.2, expo);
  float e = max(0.45, pix);
  float h0 = chopHeight(p, pix);
  vec2 g = vec2(chopHeight(p + vec2(e, 0.0), pix) - h0, chopHeight(p + vec2(0.0, e), pix) - h0) / e * chop;
  // long ocean swell, only on the open coast
  g += swell(p, normalize(vec2(0.25, -0.97)), 38.0, 2.4, 0.03 * expo, pix);
  g += swell(p, normalize(vec2(-0.2, -0.98)), 21.0, 1.8, 0.022 * expo, pix);
  #ifdef RAIN_RIPPLES
  if (uInletRain > 0.015 && expo < 0.65 && pix < 0.11) {
    float shelteredWater = (1.0 - smoothstep(0.20, 0.65, expo)) * smoothstep(0.03, 0.20, depth);
    float visibleRing = 1.0 - smoothstep(0.035, 0.11, pix);
    g += inletImpact(p, pix) * (0.23 * uInletRain * shelteredWater * visibleRing);
  }
  #endif
  vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
  vec3 V = normalize(cameraPosition - vW);

  // body colour: sand shows through the shallows, channels go deep green-blue
  float k = 1.0 - exp(-depth * 0.5);
  vec3 col = mix(uShallow, uDeep, k);
  float patches = wNoise(p * 0.004 + uTime * 0.01) * 0.5 + wNoise(p * 0.0011) * 0.5;
  col *= 0.93 + 0.14 * patches;
  float alpha = (0.26 + 0.70 * (1.0 - exp(-depth * 1.15))) * smoothstep(-0.03, 0.06, depth);

  float fres = 0.03 + 0.97 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
  col = mix(col, uSky, fres * 0.7);
  alpha = max(alpha, fres * 0.75 * smoothstep(0.0, 0.2, depth));

  vec3 H = normalize(V + uSunDir);
  float ndh = max(dot(n, H), 0.0);
  col += uSunColor * (pow(ndh, 140.0) * 0.75 + pow(ndh, 18.0) * 0.035);

  // surf: a few lines of white water rolling in over the open-coast shallows
  float breakup = wNoise(p * 0.05 + vec2(uTime * 0.05, 0.0));
  float phase = depth * 9.0 + uTime * 0.7 + breakup * 3.2;
  float crisp = 1.0 - smoothstep(0.7, 2.0, fwidth(phase));
  float zone = smoothstep(1.7, 0.5, depth) * smoothstep(0.03, 0.25, depth);
  float band = pow(max(sin(phase), 0.0), 9.0);
  float surf = mix(0.14, band, crisp) * zone * expo * expo * (0.3 + 0.7 * breakup);
  float lace = smoothstep(0.16, 0.0, depth) * (0.35 + 0.65 * wNoise(p * 0.6 + uTime * 0.3)) * mix(0.45, 1.0, expo);
  float foam = clamp(max(surf, lace) * uFoam, 0.0, 1.0);
  col = mix(col, vec3(0.97, 0.98, 0.98) * (0.35 + 0.65 * uFoam), foam);
  alpha = max(alpha, foam * 0.92);

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function Qw(i,t,e){const n=i.w*i.h,s=new Uint16Array(n*2);for(let p=0;p<n;p++)s[p*2]=Uh.toHalfFloat(i.raw[p]),s[p*2+1]=Uh.toHalfFloat(i.exposure[p]);const r=new ur(s,i.w,i.h,_i,Dn);r.minFilter=r.magFilter=Re,r.wrapS=r.wrapT=jn,r.needsUpdate=!0;const o={tField:{value:r},uSize:{value:new Ct(i.sizeX,i.sizeZ)},uTide:t,uTime:{value:0},uSunDir:{value:new K(.4,.8,.3).normalize()},uSunColor:{value:new Dt(16773848)},uShallow:{value:new Dt(7129789)},uDeep:{value:new Dt(937848)},uSky:{value:new Dt(12573938)},uFoam:{value:1}};e&&(o.uInletRain=e);const a=new Ve({uniforms:o,vertexShader:Xw,fragmentShader:Kw,transparent:!0,depthWrite:!1,defines:e?{RAIN_RIPPLES:1}:{}}),l=new On(i.xMax-i.xMin,i.zMax-i.zMin);l.rotateX(-Math.PI/2);const c=new Jt(l,a);c.position.set((i.xMin+i.xMax)/2,t.value*mn,(i.zMin+i.zMax)/2),c.renderOrder=2,c.name="water";const h=new Jt(new Ae,new pn({color:1929103,transparent:!0,opacity:.8,side:ye,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));h.renderOrder=1,h.name="water-edge";const u=[];for(let p=0;p<i.nx;p++)u.push([i.xMin+p*i.dx,i.zMin]);for(let p=1;p<i.nz;p++)u.push([i.xMax,i.zMin+p*i.dz]);for(let p=i.nx-2;p>=0;p--)u.push([i.xMin+p*i.dx,i.zMax]);for(let p=i.nz-2;p>=1;p--)u.push([i.xMin,i.zMin+p*i.dz]);const d=u.map(([p,M])=>i.yAt(p,M)),f=p=>{t.value=p;const M=p*mn;c.position.y=M;const m=[],g=u.length;for(let x=0;x<g;x++){const v=(x+1)%g,L=d[x],_=d[v];if(L>=M&&_>=M)continue;const[y,S]=u[x],[E,T]=u[v],C=Math.min(L,M),R=Math.min(_,M);m.push(y,M,S,E,M,T,E,R,T,y,M,S,E,R,T,y,C,S)}h.geometry.dispose();const w=new Ae;w.setAttribute("position",new xe(m,3)),h.geometry=w};return f(t.value),{mesh:c,skirt:h,uniforms:o,setTide:f}}const Zw="detail-abeckett-ultra-v1.json",zc=-38.63351,Nf=145.72774,qw=111320*Math.cos(zc*Math.PI/180);class Jw{constructor(t,e,n,s,r){G(this,"group");G(this,"daylight",{value:1});G(this,"request");G(this,"retryAt",0);G(this,"origin");G(this,"sx");G(this,"sz");this.scene=t,this.manifest=e,this.ground=s,this.redraw=r,this.origin=n(zc,Nf);const o=n(zc-100/110540,Nf+100/qw);this.sx=(o[0]-this.origin[0])/100,this.sz=(o[1]-this.origin[1])/100}update(t,e){this.daylight.value=Math.min(1,.08+e*.3);const n=this.origin[0]+22*this.sx,s=this.origin[1]+37*this.sz,r=Math.hypot(t.x-n,t.y-this.ground(n,s),t.z-s);if(this.group)this.group.visible=r<(this.group.visible?155:130);else if(r>220&&this.request)this.request.abort(),this.request=void 0;else if(r<155&&!this.request&&performance.now()>=this.retryAt){const o=this.request=new AbortController;this.load(o)}}async load(t){try{const e=new URL(Zw,new URL(this.manifest,document.baseURI)),n=await fetch(e,{signal:t.signal});if(!n.ok)throw new Error(String(n.status));const s=await n.json();if(t.signal.aborted)return;const r=this.build(s);this.group=r,this.scene.add(r),this.redraw()}catch{t.signal.aborted||(this.retryAt=performance.now()+3e4)}finally{this.request===t&&(this.request=void 0)}}build(t){const e=new ee,n=new ee,s=new ee,r=F(6842465),o=F(10196618),a=F(3883588),l=F(12039851),c=F(16777215);for(const[d,f,p,M,m,g,w]of t.fronts){const x=Math.hypot(p-d,M-f),v=Math.atan2(m,g);e.frame(d,0,f,v),n.frame(d,0,f,v);const L=T=>3.15+(w?.24*(1-T/3.2):0);for(const T of[.32,1.58,2.97]){const C=L(T);e.box(.05,C-.09,T-.045,x-.05,C,T+.045,r)}const _=Math.max(2,Math.round(x/1.25));for(let T=0;T<=_;T++){const C=.095+T*(x-.19)/_;e.quad(C,L(.22)-.06,.22,C,L(3.05)-.06,3.05,C+.07,L(3.05)-.06,3.05,C+.07,L(.22)-.06,.22,o)}e.box(.055,3.045,3.14,x-.055,3.105,3.3,r);const y=x-1.7,S=Math.max(2,Math.round((x-1.4)/2.1)),E=w?.22:.34;for(let T=0;T<S;T++){const C=.18+y*T/S+.055,R=.18+y*(T+1)/S-.055;n.quad(C,.57,E,R,.57,E,R,2.72,E,C,2.72,E,c),e.box(C-.035,.51,E-.045,R+.035,.56,E+.04,a),e.box(C-.035,2.25,E-.025,R+.035,2.28,E+.02,l)}e.box(x-1.17,.93,E+.05,x-1.135,1.35,E+.085,l),e.box(x-1.28,.13,.15,x-.2,.17,.42,o)}for(const[d,f,p,M]of t.trees){const m=Ue(M+431),g=[5466952,7701590,8819806,6781777].map(F);s.frame(d,0,f);for(let w=0;w<90;w++){const x=m()*Math.PI*2,v=(1.05+m()*2.25)*p,L=v*Math.sin(x),_=v*Math.cos(x),y=(6.55+1.6*m()-.35*v)*p,S=(.11+.22*m())*p,E=(.16+.28*m())*p,T=g[w%4];s.tri(L-S,y+E,_,L+S,y+.42*E,_+.1,L,y-E,_+.18,T)}}const h=new $e;h.name="A'Beckett Street close detail";const u=(d,f,p)=>{const M=d.build(),m=M.getAttribute("position");for(let w=0;w<m.count;w++){const x=this.origin[0]+m.getX(w)*this.sx,v=this.origin[1]+m.getZ(w)*this.sz;m.setXYZ(w,x,this.ground(x,v)+.08+m.getY(w),v)}M.deleteAttribute("glow"),M.computeBoundingSphere();const g=new Jt(M,f);g.castShadow=p,g.receiveShadow=p,h.add(g)};return u(e,new zn({vertexColors:!0,roughness:.73,metalness:.1,side:ye}),!0),u(s,new Lo({vertexColors:!0,side:ye}),!0),u(n,new Ve({uniforms:{daylight:this.daylight},transparent:!0,depthWrite:!1,vertexShader:`varying vec3 world, facing;
        void main(){vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;facing=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`varying vec3 world, facing; uniform float daylight;
        void main(){vec3 eye=normalize(cameraPosition-world),n=normalize(facing),r=reflect(-eye,n);
          float sky=smoothstep(-.09,.27,r.y),f=pow(1.-clamp(dot(eye,n),0.,1.),3.);
          gl_FragColor=vec4(daylight*mix(vec3(.13,.18,.15),vec3(.54,.68,.78),sky),.045+.19*f+.085*sky);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}),!1),h}dispose(){var t;(t=this.request)==null||t.abort()}}const Rf=-.9,If=1.3,Pf=.2,Xs={x:260,z:150,dist:3900,polar:55,azimuth:16},Uf={ultra:{step:1,trees:1,shadow:4096,pixelRatio:2},high:{step:1,trees:1,shadow:4096,pixelRatio:2},medium:{step:2,trees:.6,shadow:2048,pixelRatio:1.3},low:{step:2,trees:.35,shadow:0,pixelRatio:1}},$w={ultra:{cars:[200,400,1100],trees:[260,770,4e3]},high:{cars:[170,340,1050],trees:[235,710,3800]},medium:{cars:[120,270,820],trees:[160,530,2850]},low:{cars:[85,190,600],trees:[100,380,2200]}},tv=()=>new Promise(i=>requestAnimationFrame(()=>i()));function ev(i,t){const n=t.positions,s=t.normals,r=t.colors,o=t.uvs,a=t.indices,l=a?a.length:n.length/3,c=new qt().fromArray(Array.from(t.matrix)),h=new Vt().getNormalMatrix(c),u=new K,d=x=>{const v=a?a[x]:x,L=new Float64Array(11);return u.set(n[v*3],n[v*3+1],n[v*3+2]).applyMatrix4(c),L[0]=u.x,L[1]=u.y,L[2]=u.z,s&&(u.set(s[v*3],s[v*3+1],s[v*3+2]).applyMatrix3(h).normalize(),L[3]=u.x,L[4]=u.y,L[5]=u.z),r&&(L[6]=r[v*3],L[7]=r[v*3+1],L[8]=r[v*3+2]),o&&(L[9]=o[v*2],L[10]=o[v*2+1]),L},f=[],p=[],M=[],m=[],g=x=>{f.push(x[0],x[1]+i.yAt(x[0],x[2]),x[2]),s&&p.push(x[3],x[4],x[5]),r&&M.push(x[6],x[7],x[8]),o&&m.push(x[9],x[10])},w=(x,v,L)=>{g(x),g(v),g(L)};for(let x=0;x+2<l;x+=3){const v=d(x),L=d(x+1),_=d(x+2);Sc(i,v,L,_,w)}return{positions:new Float32Array(f),normals:s?new Float32Array(p):void 0,colors:r?new Float32Array(M):void 0,uvs:o?new Float32Array(m):void 0}}function nv(i,t,e){let n=0;for(let s=0;s<i.length;s++){const r=i[s],o=i[(s+1)%i.length],a=(o[0]-r[0])*(e-r[1])-(o[1]-r[1])*(t-r[0]);if(a!==0){if(n===0)n=Math.sign(a);else if(Math.sign(a)!==n)return!1}}return!0}const iv=i=>i<.5?4*i*i*i:1-Math.pow(-2*i+2,3)/2;class sv{constructor(t,e,n,s,r){G(this,"renderer");G(this,"ownsRenderer");G(this,"staged");G(this,"initialized",!1);G(this,"contextLost",t=>{var e,n,s;t.preventDefault(),(e=this.drivingAA)==null||e.invalidate(),(n=this.stillPhoto)==null||n.cancel("The browser lost the graphics context during the photo."),this.staged&&(this.staged.cb.onError("The browser lost the graphics context during the quality change."),(s=this.staged)==null||s.dispose()),this.disposed||this.cb.onError("The browser reclaimed the graphics memory this model was using.")});G(this,"scene",new ar);G(this,"camera",new Fn(38,1,5,9e4));G(this,"controls");G(this,"atmosphere");G(this,"clouds");G(this,"hasWeatherTime",!1);G(this,"weather",new g3);G(this,"showers");G(this,"storm");G(this,"water");G(this,"coastalHaze");G(this,"stillPhoto");G(this,"drivingAA");G(this,"onPhotoVisibilityChange",()=>{var t;document.hidden&&((t=this.stillPhoto)==null||t.cancel("Keep the Inverloch view visible while saving the photo."))});G(this,"hf");G(this,"life");G(this,"trees");G(this,"prepareTrees");G(this,"qualityChange",Promise.resolve(!1));G(this,"releaseWarmPrograms");G(this,"warmProgramFrames",1);G(this,"solid");G(this,"designedWalls",[]);G(this,"blockers",{polygons:[],circles:[]});G(this,"labels");G(this,"places",[]);G(this,"tide",{value:Pf});G(this,"raf",0);G(this,"last",0);G(this,"time",0);G(this,"dirty",!0);G(this,"ultraStreet");G(this,"animating",!0);G(this,"disposed",!1);G(this,"abort",new AbortController);G(this,"worker");G(this,"ground");G(this,"detailStreaming");G(this,"resizeObserver");G(this,"flight");G(this,"lastCompass",NaN);G(this,"width",1);G(this,"height",1);G(this,"quality","high");G(this,"resolution");G(this,"pacing");G(this,"solarMinutes",NaN);G(this,"roadPaths",[]);G(this,"roundabouts",[]);G(this,"roadOverlay",new xw);G(this,"external");G(this,"meta");G(this,"shadowAim",new K);G(this,"lookDir",new K);G(this,"onKey",t=>{if(t.altKey||t.ctrlKey||t.metaKey)return;const e=this.currentView(),n=e.dist*.12,s=ne.degToRad(e.azimuth),r=-Math.sin(s),o=-Math.cos(s),a=Math.cos(s),l=-Math.sin(s);let c=null;switch(t.key){case"ArrowUp":c={...e,x:e.x+r*n,z:e.z+o*n};break;case"ArrowDown":c={...e,x:e.x-r*n,z:e.z-o*n};break;case"ArrowLeft":c={...e,x:e.x-a*n,z:e.z-l*n};break;case"ArrowRight":c={...e,x:e.x+a*n,z:e.z+l*n};break;case"+":case"=":c={...e,dist:e.dist*.8};break;case"-":case"_":c={...e,dist:e.dist*1.25};break;case"q":case"Q":c={...e,azimuth:e.azimuth-15};break;case"e":case"E":c={...e,azimuth:e.azimuth+15};break;case"r":case"R":c={...e,polar:e.polar-6};break;case"f":case"F":c={...e,polar:e.polar+6};break;case"Home":c=Xs;break;default:return}t.preventDefault(),this.fly(c,.3)});G(this,"frame",t=>{var p,M,m,g,w,x,v,L,_,y,S,E;if(this.disposed)return;this.raf=requestAnimationFrame(this.frame);const e=Math.min(.1,(t-this.last)/1e3);if(this.last=t,document.hidden){this.pacing.reset(),this.resolution.resetSampling();return}if(this.flight){const T=this.flight;T.t=Math.min(1,T.t+e/T.duration);const C=iv(T.t),R=(O,A)=>O+(A-O)*C;this.applyView({x:R(T.from.x,T.to.x),z:R(T.from.z,T.to.z),dist:Math.exp(R(Math.log(T.from.dist),Math.log(T.to.dist))),polar:R(T.from.polar,T.to.polar),azimuth:R(T.from.azimuth,T.to.azimuth)}),T.t>=1&&(this.flight=void 0)}this.controls&&!this.external&&this.controls.update()&&(this.dirty=!0);const n=(p=this.stillPhoto)!=null&&p.pending?this.stillPhoto:void 0;if(!n&&this.atmosphere.update(e)&&(this.dirty=!0),!n&&this.animating&&(this.time+=e,this.water.uniforms.uTime.value=this.time,(M=this.life)==null||M.update(e,this.time),this.dirty=!0),!n&&this.opts.assets.detail){const{x:T,y:C,z:R}=this.camera.position;(m=this.detailStreaming)==null||m.update(t/1e3,T,C,R,C-this.hf.yAt(T,R))}if(!this.dirty&&!n)return;const s=this.pacing.takeFrame(t);if(s===void 0)return;const r=this.dirty;this.dirty=!1,!n&&this.animating&&this.resolution.update(t/1e3,s,this.pacing.target)&&this.renderer.setPixelRatio(this.resolution.ratio);const o=this.camera;(g=this.ultraStreet)==null||g.update(o.position,this.atmosphere.sun.intensity);let a,l=1/0;const c=!!this.controls&&!this.external,h=this.hf.yAt(o.position.x,o.position.z);if(c&&(o.position.y=Math.max(o.position.y,h+12)),!n||!this.hasWeatherTime){const T=this.weatherTime(),C=this.weather;C.update(T),this.clouds.update(T),this.clouds.setCover(C.cover),this.clouds.setFlash(((w=this.storm)==null?void 0:w.update(T,C,o.position,this.opts.onThunder))??0);const R=C.rain>.015&&o.position.y-h<4&&this.solidAt(o.position.x,o.position.z);(x=this.showers)==null||x.update(C.rain,C.wetness,this.time,void 0,void 0,R),this.hasWeatherTime=!0}const u=Math.max(1,o.position.y-Math.max(h,this.waterLevel));if(this.controls&&c)a=o.position.distanceTo(this.controls.target),this.shadowAim.copy(this.controls.target);else{o.getWorldDirection(this.lookDir);const T=Math.min(this.lookDir.y<-.05?u/-this.lookDir.y:1e9,40+u*3,3e3);this.shadowAim.copy(o.position).addScaledVector(this.lookDir,T),a=Math.max(T,u)*1.3,l=Math.max(350,u*10)}const d=c?ne.clamp(a*.02,2,80):ne.clamp(a*.012,.4,60);Math.abs(d-o.near)>o.near*.05&&(o.near=d,o.updateProjectionMatrix());const f=$w[this.quality];if((v=this.life)==null||v.updateParkedLod(o.position,u,f.cars),(L=this.trees)==null||L.updateLod(o.position,u,f.trees),this.atmosphere.aimShadow(this.shadowAim,a),n||(_=this.detailStreaming)==null||_.applyReady(s),(n||!this.external)&&((y=this.drivingAA)==null||y.invalidate()),!(n!=null&&n.draw(this.scene,o,r))&&!(this.external&&!n&&((S=this.drivingAA)!=null&&S.draw(this.scene,o,t)))&&this.renderer.render(this.scene,o),this.releaseWarmPrograms&&--this.warmProgramFrames===0&&(this.releaseWarmPrograms(),this.releaseWarmPrograms=void 0),(E=this.labels)==null||E.update(o,this.width,this.height,l),c){const T=Math.round(this.currentView().azimuth);T!==this.lastCompass&&(this.lastCompass=T,this.cb.onCompass(T))}});this.container=t,this.labelLayer=e,this.cb=n,this.opts=s,this.previous=r,this.ownsRenderer=!r,r&&(r.staged=this),this.external=!!s.external,this.pacing=new O2(s.frameTarget)}async init(){var q,k,J,it;try{this.renderer=((q=this.previous)==null?void 0:q.renderer)??new fx({antialias:!0,powerPreference:"high-performance"})}catch{this.cb.onError("This browser could not start WebGL, which the 3D model needs.");return}const t=this.renderer;this.quality=this.pickQuality(),Nw()&&this.quality==="ultra"&&(this.drivingAA=new _f(t));let e=Uf[this.quality];const n=(navigator.deviceMemory??8)>4;this.quality==="medium"&&n&&!this.opts.quality&&(e={...e,pixelRatio:2,trees:.8}),this.resolution=new vf(Math.min(window.devicePixelRatio||1,e.pixelRatio),this.quality==="low"?.6:1),this.ownsRenderer&&(t.setPixelRatio(this.resolution.ratio),t.outputColorSpace=ke,t.toneMapping=ya,t.shadowMap.enabled=e.shadow>0,t.shadowMap.type=os);const s=t.domElement;this.opts.external?(s.setAttribute("role","img"),s.setAttribute("aria-label","3D model of Inverloch")):(s.tabIndex=0,s.setAttribute("role","application"),s.setAttribute("aria-label","3D model of Inverloch. Drag to pan, right-drag to rotate, scroll to zoom. Arrow keys pan, plus and minus zoom, Q and E rotate.")),s.style.display="block",s.style.outlineOffset="-3px",this.ownsRenderer&&(this.container.appendChild(s),s.addEventListener("webglcontextlost",this.contextLost));const r=this.worker=new y3,o=new URL(this.opts.assets.ground,document.baseURI).href,a=(k=this.previous)==null?void 0:k.ground;(a==null?void 0:a.url)===o&&(this.ground=a,a.owners++);const l=(J=this.ground)==null?void 0:J.texture;let c;try{c=await t2(this.opts.assets,e.step,(V,$)=>this.cb.onProgress(V*.6,$),r,this.abort.signal,l)}catch(V){r.close(),this.disposed||this.cb.onError(V instanceof Error?V.message:"The model data could not be loaded.");return}if(this.disposed){l||c.ground.dispose();return}const{town:h,heights:u,exposure:d,surface:f,terrainPatches:p,terrainTiles:M,ground:m}=c;this.ground??(this.ground={url:o,texture:m,owners:1}),this.meta=h.meta,this.quality==="ultra"&&this.opts.external&&((it=this.opts.clearPolygons)!=null&&it.length)&&this.opts.assets.detail&&(this.ultraStreet=new Jw(this.scene,this.opts.assets.detail,this.fromLatLon.bind(this),(V,$)=>this.hf.yAt(V,$),()=>{this.dirty=!0}));const g=[...this.opts.clear??[],...(this.opts.clearLatLon??[]).map(V=>{const[$,dt]=this.fromLatLon(V.lat,V.lon);return{x:$,z:dt,r:V.r}})],w=(this.opts.clearPolygons??[]).map(V=>({pts:V.latLon.map(([$,dt])=>this.fromLatLon($,dt)),roads:!!V.roads})),x=(V,$,dt)=>w.some(ft=>(!dt||ft.roads)&&nv(ft.pts,V,$)),v=(V,$)=>g.some(dt=>(V-dt.x)**2+($-dt.z)**2<dt.r*dt.r)||x(V,$,!1),L=(this.opts.detailLatLon??[]).map(V=>{const[$,dt]=this.fromLatLon(V.lat,V.lon);return{x:$,z:dt,r:V.r}}),_=(V,$)=>L.some(dt=>(V-dt.x)**2+($-dt.z)**2<dt.r*dt.r);l||(m.anisotropy=Math.min(8,t.capabilities.getMaxAnisotropy()));const y=async(V,$)=>{this.cb.onProgress(V,$),await tv()};if(await y(.62,"Shaping the terrain"),this.disposed)return;const S=this.hf=new ad(u,d,h.meta.grid[0],h.meta.grid[1],h.meta.size[0],h.meta.size[1],e.step,f,p),E=yw();this.scene.add(Lw(S,M,m,this.tide,E));const T=navigator.deviceMemory??8;this.detailStreaming=new Y2(this.opts.assets,this.quality==="low"||T<=4,E,m.anisotropy,r,()=>{this.dirty=!0});const C=this.showers=new Mw(this.scene,this.camera,this.quality);if(this.water=Qw(S,this.tide,this.quality==="ultra"?C.inletRain:void 0),this.scene.add(this.water.skirt,this.water.mesh),await y(.7,"Laying out the streets"),this.disposed)return;const R=w.some(V=>V.roads)?(V,$)=>x(V,$,!0):void 0,O=w.filter(V=>V.roads).map(V=>V.pts),A=cw(h,S,R,(V,$)=>C.shadeAsphalt(V,$),O,{islands:this.opts.roundaboutIslands!==!1});if(this.roundabouts=A.roundabouts,this.scene.add(A.group),this.roadPaths=A.paths,this.roadOverlay.add(A.pavement,A.pavementEnd),await y(.78,"Raising the buildings"),this.disposed)return;const U=U2(h,S,A.index,Z2,v);if(this.scene.add(U.group),await y(.86,"Planting trees"),this.disposed)return;const N=(V,$)=>v(V,$)||p2(V,$),P=this.trees=Gw(h,S,e.trees,N,A.index);if((this.quality==="low"||this.quality==="medium")&&(this.prepareTrees=V=>jw(this.abort.signal,h,S,V,N,A.index)),this.scene.add(P.group),await y(.92,"Adding landmarks"),this.disposed)return;const j={town:h,hf:S,footprints:U.footprints,roads:A.index,paths:A.paths,isClear:v,isDetail:_,hasDetail:L.length>0},z=d3(j);this.scene.add(z.group),this.blockers=U.blockers,this.blockers.polygons.push(...z.blockers.polygons),this.blockers.circles.push(...z.blockers.circles),this.solid=new Map,this.designedWalls=U.designedWalls;for(const V of[...U.footprints.map($=>$.poly),...this.designedWalls]){if(V.length<6)continue;let $=1/0,dt=-1/0,ft=1/0,ot=-1/0;for(let gt=0;gt<V.length;gt+=2)$=Math.min($,V[gt]),dt=Math.max(dt,V[gt]),ft=Math.min(ft,V[gt+1]),ot=Math.max(ot,V[gt+1]);for(let gt=Math.floor($/16);gt<=Math.floor(dt/16);gt++)for(let At=Math.floor(ft/16);At<=Math.floor(ot/16);At++){const Rt=`${gt}_${At}`,Zt=this.solid.get(Rt);Zt?Zt.push(V):this.solid.set(Rt,[V])}}if(this.life=new A3(j,z,this.quality==="ultra",(V,$)=>this.roadSurfaceAt(V,$),this.opts.roadGrounding?0:Yd),this.life.setTide(this.tide.value*mn),this.scene.add(this.life.group),this.disposed)return;this.clouds=new Ix,this.atmosphere=new Ox(t,this.water,e.shadow,this.clouds,()=>this.ownsRenderer),this.places=Q2(h.meta,S);const Q=this.places.find(V=>V.id==="inlet");this.storm=new x3(this.scene,Q.x,Q.z),this.clouds.uniforms.uFlashCenter.value=this.storm.center;const et=this.coastalHaze=new M3(Q.x,Q.z,this.atmosphere.horizon,this.quality==="ultra"&&this.opts.coastalMist!==!1,this.clouds,{value:this.atmosphere.sunDir},this.atmosphere.cloudShadowStrength);et.setWaterLevel(this.waterLevel),et.addWater(this.water.mesh),et.add(this.scene),this.scene.addEventListener("childadded",V=>et.add(V.child)),this.scene.add(this.atmosphere.sky,this.atmosphere.sun,this.atmosphere.sun.target,this.atmosphere.hemi),this.labels=new X2(this.labelLayer,this.places,V=>this.flyToPlace(V)),this.external||this.setupControls(),this.resizeObserver=new ResizeObserver(()=>this.resize()),this.resizeObserver.observe(this.container),this.resize();const X=window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(X&&(this.animating=!1),this.external?this.setExternalCamera(300,900,2600,0,-.42):X?this.applyView(Xs):(this.applyView({...Xs,dist:9500,polar:24,azimuth:-20}),this.fly(Xs,3.4)),this.previous&&this.quality==="high"){const V=this.previous;if(this.releaseWarmPrograms=await Yw(t,this.scene,V.scene,V.camera,this.abort.signal,this.atmosphere.sun.shadow.camera),this.warmProgramFrames=2,this.disposed||this.abort.signal.aborted||(this.opts.beforeQualityCommit&&await this.waitForHostInput(),this.disposed||this.abort.signal.aborted))return}this.cb.onProgress(1,"Ready"),this.initialized=!0,this.cb.onReady({quality:this.quality,houses:h.counts.houses,mappedBuildings:h.counts.buildings,trees:P.count,roadPieces:h.counts.roads,sources:h.meta.sources,places:this.places}),this.last=performance.now(),this.ownsRenderer&&(this.raf=requestAnimationFrame(this.frame))}async waitForHostInput(){var t,e;try{await((e=(t=this.opts).beforeQualityCommit)==null?void 0:e.call(t,this.abort.signal))}catch{}}canStageWorld(){var t;return this.external&&this.initialized&&this.ownsRenderer&&!this.staged&&!this.disposed&&!((t=this.stillPhoto)!=null&&t.pending)&&!this.renderer.getContext().isContextLost()}commitStagedWorld(){var n;const t=this.previous;if(!t||t.staged!==this||!t.external||t.disposed||this.disposed||!this.initialized||this.renderer.getContext().isContextLost())return!1;const e=this.renderer.domElement;this.ownsRenderer=!0;try{this.renderer.setPixelRatio(this.resolution.ratio),this.atmosphere.applyRendererSettings(),this.resize(),this.container.appendChild(e)}catch(s){throw this.ownsRenderer=!1,e.parentElement!==t.container&&t.container.appendChild(e),this.renderer.setPixelRatio(t.resolution.ratio),t.atmosphere.applyRendererSettings(),t.resize(),s}return t.staged=void 0,this.previous=void 0,t.ownsRenderer=!1,cancelAnimationFrame(t.raf),(n=t.resizeObserver)==null||n.disconnect(),e.removeEventListener("webglcontextlost",t.contextLost),e.addEventListener("webglcontextlost",this.contextLost),this.last=performance.now(),this.raf=requestAnimationFrame(this.frame),!0}get isAnimating(){return this.animating}setAnimating(t){var e;t!==this.animating&&((e=this.resolution)==null||e.resetSampling()),this.animating=t,this.dirty=!0}setFrameTarget(t){var e;this.pacing.setTarget(t)&&((e=this.resolution)==null||e.resetSampling())}setQualityInPlace(t){return this.previous||t!=="low"&&t!=="medium"?Promise.resolve(!1):(this.qualityChange=this.qualityChange.then(async()=>{var r,o;if(this.disposed||!this.prepareTrees||!this.atmosphere||!this.trees)return!1;if(this.quality===t)return!0;const e=Uf[t],n=await this.prepareTrees(e.trees);if(!n)return!1;if(t==="medium"&&!this.disposed&&(this.releaseWarmPrograms=await Ww(this.renderer,this.scene,this.camera,this.abort.signal),this.warmProgramFrames=1,!this.disposed&&this.opts.beforeQualityCommit&&await this.waitForHostInput()),this.disposed)return n.dispose(),!1;this.trees.dispose(),this.trees=n,this.scene.add(n.group),this.quality=t,this.atmosphere.setShadowSize(e.shadow),(r=this.showers)==null||r.setDensity(t);const s=navigator.deviceMemory??8;return(o=this.detailStreaming)==null||o.setSmall(t==="low"||s<=4),this.resolution=new vf(Math.min(window.devicePixelRatio||1,e.pixelRatio),t==="low"?.6:1),this.renderer.setPixelRatio(this.resolution.ratio),this.dirty=!0,!0}).catch(()=>!1),this.qualityChange)}weatherTime(){return Date.now()/1e3}setDrivingRouteHint(t,e){var n;(n=this.detailStreaming)==null||n.setDrivingRouteHint(t,e)}setExternalCamera(t,e,n,s,r){if(!this.external)return;const o=this.camera.position,a=this.camera.rotation,l=o.x===t&&o.y===e&&o.z===n,c=a.order==="YXZ"&&a.x===r&&a.y===s&&a.z===0;l&&c||(this.camera.position.set(t,e,n),this.camera.rotation.set(r,s,0,"YXZ"),this.dirty=!0)}setExternal(t){if(!this.previous&&!(t===this.external||!this.hf)){if(this.external=t,t)this.flight=void 0,this.controls&&(this.controls.enabled=!1);else{this.controls||this.setupControls(),this.controls.enabled=!0;const e=this.camera;e.getWorldDirection(this.lookDir);const n=Math.max(1,e.position.y),s=this.lookDir.y<-.05?Math.min(n/-this.lookDir.y,6e3):900,r=this.controls.target.copy(e.position).addScaledVector(this.lookDir,s);r.x=ne.clamp(r.x,this.hf.xMin,this.hf.xMax),r.z=ne.clamp(r.z,this.hf.zMin,this.hf.zMax),r.y=0,this.controls.update(),this.fly(Xs,1.6)}this.resize()}}getCamera(){const t=new Sn().setFromQuaternion(this.camera.quaternion,"YXZ"),e=this.camera.position;return{x:e.x,y:e.y,z:e.z,yaw:t.y,pitch:t.x}}fromLatLon(t,e){const n=this.meta;return n?[(e-n.origin[0])*n.metresPerDegree[0],-(t-n.origin[1])*n.metresPerDegree[1]]:[0,0]}addParts(t){const e=new $e;e.name="guest";const n=t.map(s=>{var f;const r=s.roadOverlay?{...s,positions:this.roadOverlay.project(this.hf,s.positions,s.indices),indices:void 0,normals:void 0,colors:void 0,uvs:void 0,onGround:!0}:s.onGround?{...s,...ev(this.hf,s),indices:void 0}:s,o=new Ae,a=(p,M)=>new Ce(p instanceof Float32Array?p:Float32Array.from(p),M);o.setAttribute("position",a(r.positions,3)),r.colors&&o.setAttribute("color",a(r.colors,3)),r.uvs&&o.setAttribute("uv",a(r.uvs,2)),r.indices&&o.setIndex(Array.from(r.indices)),r.normals?o.setAttribute("normal",a(r.normals,3)):r.roadOverlay||o.computeVertexNormals();let l=null;r.map&&(l=new Ee(r.map),l.colorSpace=ke,l.wrapS=l.wrapT=$s,r.mapRepeat&&l.repeat.set(r.mapRepeat[0],r.mapRepeat[1]),l.anisotropy=4,l.needsUpdate=!0);const c=r.opacity??1,h={color:new Dt().setRGB(...r.color??[1,1,1]),map:l,vertexColors:!!r.colors,transparent:c<1,opacity:c,side:r.doubleSide?ye:Gn,...r.roadOverlay?ff:{}},u=r.unlit?new pn(h):new zn({...h,roughness:r.roughness??.9,metalness:r.metalness??0,emissive:new Dt().setRGB(...r.emissive??[0,0,0]),emissiveIntensity:r.emissiveIntensity??1,emissiveMap:r.glowMap?l:null,flatShading:!!r.flatShading}),d=new Jt(o,u);return d.matrixAutoUpdate=!1,r.onGround||d.matrix.fromArray(Array.from(r.matrix)),r.wetAsphalt&&u instanceof zn&&((f=this.showers)==null||f.shadeAsphalt(u,!1,r.asphaltEnds)),r.wetAsphalt&&r.onGround&&!r.roadOverlay&&this.roadOverlay.add(o.getAttribute("position").array),d.userData.fixed=!!r.onGround,d.castShadow=!r.roadOverlay&&c>=1,d.receiveShadow=!r.roadOverlay,e.add(d),d});return this.scene.add(e),this.dirty=!0,{setMatrix:(s,r)=>{const o=n[s];!o||o.userData.fixed||(o.matrix.fromArray(Array.from(r)),o.matrixWorldNeedsUpdate=!0,this.dirty=!0)},setEmissive:(s,r,o,a,l)=>{var h;const c=(h=n[s])==null?void 0:h.material;c instanceof zn&&(c.emissive.setRGB(r,o,a),c.emissiveIntensity=l,this.dirty=!0)},remove:()=>{var s;this.scene.remove(e);for(const r of n){this.roadOverlay.remove(r.geometry.getAttribute("position").array),r.geometry.dispose();const o=r.material;(s=o.map)==null||s.dispose(),o.dispose()}this.dirty=!0}}}addTrafficCar(t,e,n,s,r){if(!this.life)throw new Error("Wait for the Inverloch model before adding traffic");const o=this.life.makeTrafficCar(t,e,n,s,r),{mesh:a,scale:l}=o;let c;return{setMatrix:(h,u)=>{h===0&&(a.matrix.fromArray(u),this.opts.roadGrounding||(a.matrix.elements[13]+=Yd),a.matrixWorldNeedsUpdate=!0,a.visible=!!(u[0]||u[1]||u[2]),this.dirty=!0)},setSignal:h=>{!c&&h&&(c=qd(t),c.scale.copy(l),a.add(c)),c&&(Jd(c,h),this.dirty=!0)},setCabin:h=>{o.setCabin(h),this.dirty=!0},remove:()=>{o.remove(),c==null||c.geometry.dispose(),c==null||c.material.dispose(),this.dirty=!0}}}addPad(t){const e=t.radius??t.halfWidth??5,n=t.radius??t.halfDepth??5,s=t.heading??0,r=Math.cos(s),o=Math.sin(s);let a=1/0,l=-1/0;for(const[f,p]of[[0,0],[-e,-n],[e,-n],[e,n],[-e,n],[0,-n],[0,n],[-e,0],[e,0]]){const M=this.hf.yAt(t.x+f*r+p*o,t.z-f*o+p*r);a=Math.min(a,M),l=Math.max(l,M)}const c=l+(t.lift??.25),h=c-a+1,u=t.radius?new Ul(t.radius,t.radius,h,24):new Qi(e*2,h,n*2),d=new Jt(u,new zn({color:new Dt().setRGB(...t.color),roughness:1}));return d.position.set(t.x,c-h/2,t.z),d.rotation.y=s,d.receiveShadow=!0,d.name="guest-pad",this.scene.add(d),this.dirty=!0,c}setSolarMinutes(t){!this.atmosphere||t===this.solarMinutes||(this.solarMinutes=t,this.atmosphere.setSolar(t),this.dirty=!0)}roadSpot(t){const e=t.trim().toLowerCase();let n=null;for(const p of this.roadPaths)p.name.toLowerCase()===e&&(!n||p.length>n.length)&&(n=p);if(!n)return null;const s=n.pts.length/3,r=0,o=s-1,a=s>>1;let l=n.pts[o*3]-n.pts[r*3],c=n.pts[o*3+2]-n.pts[r*3+2];const h=Math.hypot(l,c)||1;l/=h,c/=h;const u=Math.min(70,h*.5),d=n.pts[a*3]-l*u,f=n.pts[a*3+2]-c*u;return{x:d,y:this.hf.yAt(d,f)+38,z:f,yaw:Math.atan2(-l,-c),pitch:-.42}}groundAt(t,e){return this.hf?this.hf.yAt(t,e):0}roadSurfaceAt(t,e){if(!this.hf||!Number.isFinite(t)||!Number.isFinite(e))return null;const n=this.roadOverlay.heightAt(t,e);return n!==null&&n>=this.hf.yAt(t,e)-.01?n:null}nearestCar(t,e,n){var s;return((s=this.life)==null?void 0:s.nearestCar(t,e,n))??null}addCars(t){var e;(e=this.life)==null||e.addCars(t),this.dirty=!0}driveCar(t,e,n,s,r,o,a=0,l=0,c=0){var u;const h=((u=this.life)==null?void 0:u.driveCar(t,e,n,s,r,o,a,l,c))??!1;return this.dirty=!0,h}setControlledCar(t,e){var s;const n=((s=this.life)==null?void 0:s.setControlledCar(t,e))??!1;return n&&(this.dirty=!0),n}resetCar(t,e){var s;const n=((s=this.life)==null?void 0:s.resetCar(t,e))??!1;return n&&(this.dirty=!0),n}setRemoved({cars:t=[]}){var e;(e=this.life)==null||e.setHiddenCars(t),this.dirty=!0}designedWallFootprints(){return this.designedWalls.map(t=>t.slice())}buildingBlockers(){return this.blockers}parkedCarBlockers(){var t;return((t=this.life)==null?void 0:t.parkedCarBlockers())??[]}parkedCarBlocker(t,e){var n;return((n=this.life)==null?void 0:n.parkedCarBlocker(t,e))??null}solidAt(t,e){var s;const n=(s=this.solid)==null?void 0:s.get(`${Math.floor(t/16)}_${Math.floor(e/16)}`);if(!n)return!1;for(const r of n){let o=!1;for(let a=0,l=r.length/2-1;a<r.length/2;l=a++){const c=r[a*2],h=r[a*2+1],u=r[l*2],d=r[l*2+1];h>e!=d>e&&t<(u-c)*(e-h)/(d-h)+c&&(o=!o)}if(o)return!0}return!1}get waterLevel(){return this.tide.value*mn}get bounds(){return this.hf?[this.hf.xMin,this.hf.xMax,this.hf.zMin,this.hf.zMax]:[-4e3,4e3,-3440,3440]}setTimeOfDay(t){var e;(e=this.atmosphere)==null||e.set(t,!this.animating),this.dirty=!0}setTide(t){var e,n;this.water&&(this.water.setTide(ne.clamp(t,Rf,If)),(e=this.life)==null||e.setTide(this.tide.value*mn),(n=this.coastalHaze)==null||n.setWaterLevel(this.waterLevel),this.dirty=!0)}captureStill(){return this.disposed||!this.atmosphere||this.quality!=="ultra"?Promise.reject(new Error("Antialiased photos are available after the Ultra view loads.")):document.hidden?Promise.reject(new Error("Open the Inverloch view to save a photo.")):(this.stillPhoto||(this.stillPhoto=new Aw(this.renderer,()=>{this.dirty=!0,this.resolution.resetSampling()}),document.addEventListener("visibilitychange",this.onPhotoVisibilityChange)),this.resolution.resetSampling(),this.stillPhoto.start())}getDrivingAA(){var t;return{mode:this.drivingAA?"temporal":"msaa",fallback:((t=this.drivingAA)==null?void 0:t.usingFallback)??!1}}setDrivingAA(t){var e;this.disposed||this.quality!=="ultra"||!this.renderer||t!=="temporal"&&t!=="msaa"||(Dw(t),t==="temporal"?this.drivingAA??(this.drivingAA=new _f(this.renderer)):((e=this.drivingAA)==null||e.dispose(),this.drivingAA=void 0),this.dirty=!0)}setCoastalMist(t){var e;this.opts.coastalMist=t,(e=this.coastalHaze)==null||e.setMist(this.quality==="ultra"&&t),this.dirty=!0}setLabelsVisible(t){var e;(e=this.labels)==null||e.setVisible(t),this.dirty=!0}setLabelObstacles(t){var e;(e=this.labels)==null||e.setObstacles(t),this.dirty=!0}flyToPlace(t){const e=this.places.find(n=>n.id===t);e&&this.fly({x:e.x,z:e.z,dist:e.view[0],polar:e.view[1],azimuth:e.view[2]},2.2)}resetView(){this.fly(Xs,1.8)}setView(t,e,n,s,r,o=1.5){this.fly({x:t,z:e,dist:n,polar:s,azimuth:r},o)}faceNorth(){const t=this.currentView();this.fly({...t,azimuth:0},.8)}zoomBy(t){const e=this.currentView();this.fly({...e,dist:ne.clamp(e.dist*t,this.controls.minDistance,this.controls.maxDistance)},.35)}dispose(){var t,e,n,s,r,o,a,l,c,h,u,d,f,p;this.disposed||(this.disposed=!0,((t=this.previous)==null?void 0:t.staged)===this&&(this.previous.staged=void 0),this.previous=void 0,this.staged&&(this.staged.cb.onError("The active Inverloch view closed before the quality change finished."),(e=this.staged)==null||e.dispose()),this.abort.abort(),(n=this.ultraStreet)==null||n.dispose(),(s=this.detailStreaming)==null||s.dispose(),(r=this.worker)==null||r.close(),cancelAnimationFrame(this.raf),(o=this.resizeObserver)==null||o.disconnect(),(a=this.labels)==null||a.dispose(),(l=this.stillPhoto)==null||l.dispose(),(c=this.drivingAA)==null||c.dispose(),(h=this.clouds)==null||h.dispose(),(u=this.atmosphere)==null||u.sun.shadow.dispose(),(d=this.showers)==null||d.dispose(),(f=this.storm)==null||f.dispose(),document.removeEventListener("visibilitychange",this.onPhotoVisibilityChange),(p=this.controls)==null||p.dispose(),this.renderer&&(this.renderer.domElement.removeEventListener("keydown",this.onKey),this.scene.traverse(M=>{var w,x,v;const m=M;(x=(w=m.geometry)==null?void 0:w.dispose)==null||x.call(w);const g=Array.isArray(m.material)?m.material:m.material?[m.material]:[];for(const L of g){for(const _ of Object.values(L))_ instanceof Ee&&_!==((v=this.ground)==null?void 0:v.texture)&&_.dispose();L.dispose()}}),this.ground&&--this.ground.owners===0&&this.ground.texture.dispose(),this.ground=void 0,this.ownsRenderer&&(this.renderer.domElement.removeEventListener("webglcontextlost",this.contextLost),this.renderer.dispose(),this.renderer.domElement.remove())))}pickQuality(){if(this.opts.quality)return this.opts.quality;const t=new URLSearchParams(window.location.search).get("quality");if(t==="ultra"||t==="high"||t==="medium"||t==="low")return t;const e=this.renderer.getContext(),n=e.getExtension("WEBGL_debug_renderer_info"),s=n?String(e.getParameter(n.UNMASKED_RENDERER_WEBGL)):"";if(/swiftshader|llvmpipe|software/i.test(s))return"low";const r=navigator.deviceMemory??8;return window.matchMedia("(pointer: coarse)").matches||r<=4?"medium":"high"}setupControls(){const t=this.controls=new bx(this.camera,this.renderer.domElement);t.enableDamping=!0,t.dampingFactor=.09,t.screenSpacePanning=!1,t.zoomToCursor=!0,t.minDistance=70,t.maxDistance=12e3,t.maxPolarAngle=ne.degToRad(84),t.zoomSpeed=1.1,t.addEventListener("start",()=>{this.flight=void 0}),t.addEventListener("change",()=>{const e=t.target,n=this.hf;e.x=ne.clamp(e.x,n.xMin,n.xMax),e.z=ne.clamp(e.z,n.zMin,n.zMax),e.y=0,this.dirty=!0}),this.renderer.domElement.addEventListener("keydown",this.onKey)}clampView(t){var e,n;return{x:ne.clamp(t.x,this.hf.xMin,this.hf.xMax),z:ne.clamp(t.z,this.hf.zMin,this.hf.zMax),dist:ne.clamp(t.dist,((e=this.controls)==null?void 0:e.minDistance)??70,((n=this.controls)==null?void 0:n.maxDistance)??12e3),polar:ne.clamp(t.polar,2,84),azimuth:t.azimuth}}currentView(){const t=this.controls.target,e=this.camera.position.clone().sub(t),n=new Co().setFromVector3(e);return{x:t.x,z:t.z,dist:n.radius,polar:ne.radToDeg(n.phi),azimuth:ne.radToDeg(n.theta)}}applyView(t){const e=new Co(t.dist,ne.degToRad(t.polar),ne.degToRad(t.azimuth)),n=this.controls.target.set(t.x,0,t.z);this.camera.position.setFromSpherical(e).add(n),this.camera.lookAt(n),this.dirty=!0}fly(t,e){if(!this.controls||this.external)return;if(t=this.clampView(t),!this.animating){this.flight=void 0,this.applyView(t),this.controls.update();return}const n=this.currentView();let s=(t.azimuth-n.azimuth)%360;s>180&&(s-=360),s<-180&&(s+=360),this.flight={from:n,to:{...t,azimuth:n.azimuth+s},t:0,duration:e}}resize(){const t=Math.max(1,this.container.clientWidth),e=Math.max(1,this.container.clientHeight);this.width=t,this.height=e,this.ownsRenderer&&(this.renderer.setSize(t,e,!1),this.renderer.domElement.style.width="100%",this.renderer.domElement.style.height="100%"),this.camera.aspect=t/e,this.camera.fov=this.external?60:t/e<.8?52:38,this.camera.updateProjectionMatrix(),this.dirty=!0}}const Fc="Map data © OpenStreetMap contributors · Elevation © Geoscience Australia (CC BY 4.0)",rv=`
.inv-embed, .inv-embed-layer { position: absolute; inset: 0; overflow: hidden; }
/* the labels sit over the model but never take a touch: drags and pinches must reach the canvas underneath */
.inv-embed-labels, .inv-embed .inv-label { pointer-events: none; }
.inv-embed-credit { position: absolute; left: 50%; bottom: var(--inv-credit-bottom, 6px); transform: translateX(-50%); margin: 0; max-width: calc(100% - 24px);
  padding: 2px 8px; border-radius: 4px; background: rgba(13, 24, 30, 0.7); color: rgba(255, 255, 255, 0.82); font: 10px/1.4 system-ui, sans-serif; white-space: nowrap;
  overflow: hidden; text-overflow: ellipsis; pointer-events: none; }
`,ov=!0,av=["low","medium","high","ultra"],kc=new WeakMap;function lv(i,t,e){const n=kc.get(e);return!n||n.container!==i||!n.scene.canStageWorld()||t.quality!=="high"&&t.quality!=="low"?null:Of(i,t,n.scene)}function cv(i,t){return Of(i,t)}function Of(i,t,e){const n=!!e;if(!document.querySelector("style[data-inverloch-model]")){const M=document.createElement("style");M.setAttribute("data-inverloch-model",""),M.textContent=ei+rv,document.head.appendChild(M)}const s=document.createElement("div");s.className="inv-embed";const r=document.createElement("div");r.className="inv-embed-layer";const o=document.createElement("div");o.className="inv-embed-layer inv-embed-labels";const a=document.createElement("p");a.className="inv-embed-credit",a.textContent=Fc,s.append(r,o,a),i.appendChild(s);const l=typeof t.assets=="string"?{height:t.assets+"height.png",ground:t.assets+(typeof window<"u"&&window.anSmallGround?"ground-2k.webp":"ground.webp"),town:t.assets+"town.json",detail:t.assets+"detail.json"}:t.assets;let c=[],h=!1,u;const d=new Promise((M,m)=>u={ok:M,fail:m}),f=new sv(r,o,{onProgress:(M,m)=>{var g;return(g=t.onProgress)==null?void 0:g.call(t,M,m)},onReady:M=>{c=M.places.map(m=>{const g=Math.min(Math.max(m.view[0]*.55,90),1500),w=m.view[1]*Math.PI/180,x=m.view[2]*Math.PI/180,v=m.x+g*Math.sin(w)*Math.sin(x),L=m.z+g*Math.sin(w)*Math.cos(x),_=Math.max(f.groundAt(v,L),f.waterLevel)+Math.max(g*Math.cos(w),20),y=m.x-v,S=m.y-10-_,E=m.z-L;return{id:m.id,name:m.name,kind:m.kind,x:v,y:_,z:L,yaw:Math.atan2(-y,-E),pitch:Math.atan2(S,Math.hypot(y,E)),tx:m.x,tz:m.z}}),t.labels===!1&&f.setLabelsVisible(!1),h=!0,u.ok()},onError:M=>{var m;return h?(m=t.onError)==null?void 0:m.call(t,M):u.fail(new Error(M))},onCompass:()=>{}},{assets:l,external:!0,quality:t.quality,beforeQualityCommit:t.beforeQualityCommit,frameTarget:t.frameTarget,coastalMist:t.coastalMist,onThunder:t.onThunder,clear:t.clear,clearLatLon:t.clearLatLon,clearPolygons:t.clearPolygons,roadGrounding:t.roadGrounding,detailLatLon:t.detailLatLon,roundaboutIslands:t.roundaboutIslands},e);f.init().catch(M=>{var m;h?(m=t.onError)==null||m.call(t,M instanceof Error?M.message:String(M)):u.fail(M instanceof Error?M:new Error(String(M)))});const p={ready:d,setCamera:(M,m,g,w,x)=>f.setExternalCamera(M,m,g,w,x),setMinutes:M=>f.setSolarMinutes(M),setDrivingRouteHint:(M,m)=>f.setDrivingRouteHint(M,m),setTide:M=>f.setTide(M),setAnimating:M=>f.setAnimating(M),setFrameTarget:M=>f.setFrameTarget(M),setQualityInPlace:M=>f.setQualityInPlace(M),...n?{commitStagedWorld:()=>f.commitStagedWorld()}:{},captureStill:()=>f.captureStill(),getDrivingAA:()=>f.getDrivingAA(),setDrivingAA:M=>f.setDrivingAA(M),setCoastalMist:M=>f.setCoastalMist(M),setLabelsVisible:M=>f.setLabelsVisible(M),groundAt:(M,m)=>f.groundAt(M,m),roadSurfaceAt:(M,m)=>f.roadSurfaceAt(M,m),waterLevel:()=>f.waterLevel,bounds:()=>f.bounds,fromLatLon:(M,m)=>f.fromLatLon(M,m),setMode:M=>f.setExternal(M!=="bird"),getCamera:()=>f.getCamera(),flyToPlace:M=>f.flyToPlace(M),lookAt:(M,m,g,w,x)=>f.setView(M,m,g,w,x),addParts:M=>f.addParts(M),roundabouts:()=>f.roundabouts,addTrafficCar:(M,m,g,w,x)=>f.addTrafficCar(M,m,g,w,x),addPad:M=>f.addPad(M),spots:()=>c,nearestCar:(M,m,g)=>f.nearestCar(M,m,g),driveCar:(M,m,g,w,x,v,L,_,y)=>f.driveCar(M,m,g,w,x,v,L,_,y),setControlledCar:(M,m)=>f.setControlledCar(M,m),resetCar:(M,m)=>f.resetCar(M,m),setRemoved:M=>f.setRemoved(M),solidAt:(M,m)=>f.solidAt(M,m),designedWallFootprints:()=>f.designedWallFootprints(),buildingBlockers:()=>f.buildingBlockers(),parkedCarBlockers:()=>f.parkedCarBlockers(),parkedCarBlocker:(M,m)=>f.parkedCarBlocker(M,m),addCars:M=>f.addCars(M),roadSpot:M=>{const m=f.roadSpot(M);return m?{id:"road:"+M,name:M,kind:"landmark",...m,tx:m.x-Math.sin(m.yaw)*70,tz:m.z-Math.cos(m.yaw)*70}:null},tide:{min:Rf,max:If,initial:Pf},credit:Fc,dispose:()=>{n&&!h&&u.fail(new Error("The staged quality change was cancelled.")),kc.delete(p),f.dispose(),s.remove()}};return kc.set(p,{scene:f,container:i}),p}return hn.CREDIT=Fc,hn.canYieldQualityCommit=ov,hn.create=cv,hn.createStaged=lv,hn.qualityPresets=av,Object.defineProperty(hn,Symbol.toStringTag,{value:"Module"}),hn}({});
