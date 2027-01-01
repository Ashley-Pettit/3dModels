var InverlochModel=function(wn){"use strict";var iw=Object.defineProperty;var sw=(wn,Mi,zi)=>Mi in wn?iw(wn,Mi,{enumerable:!0,configurable:!0,writable:!0,value:zi}):wn[Mi]=zi;var k=(wn,Mi,zi)=>sw(wn,typeof Mi!="symbol"?Mi+"":Mi,zi);var c0;const Mi='.inv-label{position:absolute;left:0;top:0;pointer-events:auto;font:600 12px/1 Space Grotesk,system-ui,sans-serif;padding:6px 10px;border-radius:999px;background:#0c1c24e6;color:#fff;border:1px solid rgba(255,255,255,.2);white-space:nowrap;cursor:pointer;will-change:transform}.inv-label:after{content:"";position:absolute;left:50%;bottom:-8px;width:1px;height:8px;background:#ffffffbf}.inv-label:hover{background:#0b7d9c}.inv-label--nature{background:#183826eb}.inv-label--nature:hover{background:#2c7a4b}.inv-label--water{background:none;border-color:transparent;color:#f1fbff;font-style:italic;font-weight:500;font-size:13px;letter-spacing:.1em;text-shadow:0 1px 2px rgba(0,35,60,.95),0 0 8px rgba(0,35,60,.7)}.inv-label--water:after{display:none}.inv-label--water:hover{background:#0c1c2499}.inv-range{-moz-appearance:none;appearance:none;-webkit-appearance:none;height:28px;background:transparent;cursor:pointer}.inv-range::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,#d8c79a,#58c7bb 45%,#1b6f9a)}.inv-range::-moz-range-track{height:6px;border-radius:3px;background:linear-gradient(90deg,#d8c79a,#58c7bb 45%,#1b6f9a)}.inv-range::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;margin-top:-6px;border-radius:50%;background:#fff;border:2px solid #0b3a4d}.inv-range::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#fff;border:2px solid #0b3a4d}.inv-range:focus-visible{outline:2px solid #ffd200;outline-offset:4px;border-radius:4px}';/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const zi="187",gi={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Fi={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},f0=0,dh=1,p0=2,Ls=1,m0=2,mr=3,ii=0,ln=1,be=2,Ts=0,Mr=1,Ia=2,fh=3,ph=4,M0=5,Es=100,g0=101,x0=102,v0=103,y0=104,w0=200,S0=201,_0=202,L0=203,mh=204,Mh=205,T0=206,E0=207,C0=208,b0=209,A0=210,D0=211,N0=212,R0=213,I0=214,Pa=0,Ua=1,Oa=2,gr=3,za=4,Fa=5,ka=6,Ba=7,so=0,P0=1,U0=2,xi=0,gh=1,xh=2,vh=3,yh=4,wh=5,Sh=6,Ga=7,_h=300,Cs=301,xr=302,ja=303,Ha=304,vr=1e3,si=1001,Wa=1002,Ke=1003,O0=1004,ro=1005,Ue=1006,Va=1007,In=1008,Sn=1009,Lh=1010,Th=1011,yr=1012,Ya=1013,ri=1014,jn=1015,Hn=1016,Xa=1017,Ka=1018,is=1020,Eh=35902,Ch=35899,bh=1021,Ah=1022,oi=1023,ki=1026,vi=1027,oo=1028,Qa=1029,Bi=1030,Za=1031,qa=1033,ao=33776,lo=33777,co=33778,ho=33779,Ja=35840,$a=35841,tl=35842,el=35843,nl=36196,il=37492,sl=37496,rl=37488,ol=37489,uo=37490,al=37491,ll=37808,cl=37809,hl=37810,ul=37811,dl=37812,fl=37813,pl=37814,ml=37815,Ml=37816,gl=37817,xl=37818,vl=37819,yl=37820,wl=37821,Sl=36492,_l=36494,Ll=36495,Tl=36283,El=36284,fo=36285,Cl=36286,z0=3200,bs=0,F0=1,yi="",Be="srgb",po="srgb-linear",mo="linear",me="srgb",bl=7680,k0=519,B0=512,G0=513,j0=514,Dh=515,H0=516,W0=517,Nh=518,Rh=519,Ih=35044,ss=35048,Ph="300 es",Wn=2e3,wr=2001;function V0(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Sr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Y0(){const i=Sr("canvas");return i.style.display="block",i}const Uh={};function Oh(...i){const t="THREE."+i.shift();console.log(t,...i)}function zh(i){const t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Yt(...i){i=zh(i);const t="THREE."+i.shift();{const e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function ce(...i){i=zh(i);const t="THREE."+i.shift();{const e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Mo(...i){const t=i.join(" ");t in Uh||(Uh[t]=!0,Yt(...i))}function X0(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}const K0={[Pa]:Pa,[Oa]:ka,[za]:za,[gr]:Fa,[Ua]:Ua,[ka]:Oa,[Ba]:Ba,[Fa]:gr};class Gi{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const s=n[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const cn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Fh=1234567;const _r=Math.PI/180,Lr=180/Math.PI;function As(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(cn[i&255]+cn[i>>8&255]+cn[i>>16&255]+cn[i>>24&255]+"-"+cn[t&255]+cn[t>>8&255]+"-"+cn[t>>16&15|64]+cn[t>>24&255]+"-"+cn[e&63|128]+cn[e>>8&255]+"-"+cn[e>>16&255]+cn[e>>24&255]+cn[n&255]+cn[n>>8&255]+cn[n>>16&255]+cn[n>>24&255]).toLowerCase()}function ne(i,t,e){return Math.max(t,Math.min(e,i))}function Al(i,t){return(i%t+t)%t}function Q0(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function Z0(i,t,e){return i!==t?(e-i)/(t-i):0}function Tr(i,t,e){return(1-e)*i+e*t}function q0(i,t,e,n){return Tr(i,t,1-Math.exp(-e*n))}function J0(i,t=1){return t-Math.abs(Al(i,t*2)-t)}function $0(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function tp(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function ep(i,t){return i+Math.floor(Math.random()*(t-i+1))}function np(i,t){return i+Math.random()*(t-i)}function ip(i){return i*(.5-Math.random())}function sp(i){i!==void 0&&(Fh=i);let t=Fh+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function rp(i){return i*_r}function op(i){return i*Lr}function ap(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function lp(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function kh(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function cp(i,t,e,n,s){const r=Math.cos,o=Math.sin,a=r(e/2),l=o(e/2),c=r((t+n)/2),h=o((t+n)/2),u=r((t-n)/2),d=o((t-n)/2),f=r((n-t)/2),p=o((n-t)/2);switch(s){case"XYX":i.set(a*h,l*u,l*d,a*c);break;case"YZY":i.set(l*d,a*h,l*u,a*c);break;case"ZXZ":i.set(l*u,l*d,a*h,a*c);break;case"XZX":i.set(a*h,l*p,l*f,a*c);break;case"YXY":i.set(l*f,a*h,l*p,a*c);break;case"ZYZ":i.set(l*p,l*f,a*h,a*c);break;default:Yt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Dl(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Bh(i,t){if(t.constructor===Float32Array)return i;const e=Dl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function Gh(i,t){if(t.constructor===Float32Array)return i;const e=Dl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}const ie={DEG2RAD:_r,RAD2DEG:Lr,generateUUID:As,clamp:ne,euclideanModulo:Al,mapLinear:Q0,inverseLerp:Z0,lerp:Tr,damp:q0,pingpong:J0,smoothstep:$0,smootherstep:tp,randInt:ep,randFloat:np,randFloatSpread:ip,seededRandom:sp,degToRad:rp,radToDeg:op,isPowerOfTwo:ap,ceilPowerOfTwo:lp,floorPowerOfTwo:kh,setQuaternionFromProperEuler:cp,normalize:Gh,denormalize:Bh},ah=class ah{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ne(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(ne(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};ah.prototype.isVector2=!0;let Rt=ah;class Pn{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[o+0],f=r[o+1],p=r[o+2],M=r[o+3];if(u!==M||l!==d||c!==f||h!==p){let m=l*d+c*f+h*p+u*M;m<0&&(d=-d,f=-f,p=-p,M=-M,m=-m);let g=1-a;if(m<.9995){const v=Math.acos(m),x=Math.sin(v);g=Math.sin(g*v)/x,a=Math.sin(a*v)/x,l=l*g+d*a,c=c*g+f*a,h=h*g+p*a,u=u*g+M*a}else{l=l*g+d*a,c=c*g+f*a,h=h*g+p*a,u=u*g+M*a;const v=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=v,c*=v,h*=v,u*=v}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,o){const a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[o],d=r[o+1],f=r[o+2],p=r[o+3];return t[e]=a*p+h*u+l*f-c*d,t[e+1]=l*p+h*d+c*u-a*f,t[e+2]=c*p+h*f+a*d-l*u,t[e+3]=h*p-a*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),u=a(r/2),d=l(n/2),f=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"YZX":this._x=d*h*u+c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u-d*f*p;break;case"XZY":this._x=d*h*u-c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u+d*f*p;break;default:Yt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+a+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(n>a&&n>u){const f=2*Math.sqrt(1+n-a-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>u){const f=2*Math.sqrt(1+a-n-u);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-n-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ne(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let l=1-e;if(a<.9995){const c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const lh=class lh{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(jh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(jh.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),h=2*(a*e-r*s),u=2*(r*n-o*e);return this.x=e+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this.z=ne(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this.z=ne(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ne(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Nl.copy(this).projectOnVector(t),this.sub(Nl)}reflect(t){return this.sub(Nl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(ne(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};lh.prototype.isVector3=!0;let X=lh;const Nl=new X,jh=new Pn,ch=class ch{constructor(t,e,n,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){const h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],p=n[8],M=s[0],m=s[3],g=s[6],v=s[1],x=s[4],y=s[7],_=s[2],L=s[5],w=s[8];return r[0]=o*M+a*v+l*_,r[3]=o*m+a*x+l*L,r[6]=o*g+a*y+l*w,r[1]=c*M+h*v+u*_,r[4]=c*m+h*x+u*L,r[7]=c*g+h*y+u*w,r[2]=d*M+f*v+p*_,r[5]=d*m+f*x+p*L,r[8]=d*g+f*y+p*w,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,d=a*l-h*r,f=c*r-o*l,p=e*u+n*d+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const M=1/p;return t[0]=u*M,t[1]=(s*c-h*n)*M,t[2]=(a*n-s*o)*M,t[3]=d*M,t[4]=(h*e-s*l)*M,t[5]=(s*r-a*e)*M,t[6]=f*M,t[7]=(n*l-c*e)*M,t[8]=(o*e-n*r)*M,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return Mo("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Rl.makeScale(t,e)),this}rotate(t){return Mo("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Rl.makeRotation(-t)),this}translate(t,e){return Mo("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Rl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};ch.prototype.isMatrix3=!0;let Kt=ch;const Rl=new Kt,Hh=new Kt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Wh=new Kt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function hp(){const i={enabled:!0,workingColorSpace:po,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===me&&(s.r=wi(s.r),s.g=wi(s.g),s.b=wi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===me&&(s.r=Ds(s.r),s.g=Ds(s.g),s.b=Ds(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===yi?mo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[po]:{primaries:t,whitePoint:n,transfer:mo,toXYZ:Hh,fromXYZ:Wh,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Be},outputColorSpaceConfig:{drawingBufferColorSpace:Be}},[Be]:{primaries:t,whitePoint:n,transfer:me,toXYZ:Hh,fromXYZ:Wh,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Be}}}),i}const oe=hp();function wi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ds(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Ns;class up{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Ns===void 0&&(Ns=Sr("canvas")),Ns.width=t.width,Ns.height=t.height;const s=Ns.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Ns}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Sr("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=wi(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(wi(e[n]/255)*255):e[n]=wi(e[n]);return{data:e,width:t.width,height:t.height}}else return Yt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let dp=0;class go{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:dp++}),this.uuid=As(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Il(s[o].image)):r.push(Il(s[o]))}else r=Il(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function Il(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?up.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Yt("Texture: Unable to serialize Texture."),{})}let fp=0;const Pl=new X;class Le extends Gi{constructor(t=Le.DEFAULT_IMAGE,e=Le.DEFAULT_MAPPING,n=si,s=si,r=Ue,o=In,a=oi,l=Sn,c=Le.DEFAULT_ANISOTROPY,h=yi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:fp++}),this.uuid=As(),this.name="",this.source=new go(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Rt(0,0),this.repeat=new Rt(1,1),this.center=new Rt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Kt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Pl).x}get height(){return this.source.getSize(Pl).y}get depth(){return this.source.getSize(Pl).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const n=t[e];if(n===void 0){Yt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){Yt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==_h)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case vr:t.x=t.x-Math.floor(t.x);break;case si:t.x=t.x<0?0:1;break;case Wa:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case vr:t.y=t.y-Math.floor(t.y);break;case si:t.y=t.y<0?0:1;break;case Wa:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Le.DEFAULT_IMAGE=null,Le.DEFAULT_MAPPING=_h,Le.DEFAULT_ANISOTROPY=1;const hh=class hh{constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],p=l[9],M=l[2],m=l[6],g=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-M)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+M)<.1&&Math.abs(p+m)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const x=(c+1)/2,y=(f+1)/2,_=(g+1)/2,L=(h+d)/4,w=(u+M)/4,S=(p+m)/4;return x>y&&x>_?x<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(x),s=L/n,r=w/n):y>_?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=L/s,r=S/s):_<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(_),n=w/r,s=S/r),this.set(n,s,r,e),this}let v=Math.sqrt((m-p)*(m-p)+(u-M)*(u-M)+(d-h)*(d-h));return Math.abs(v)<.001&&(v=1),this.x=(m-p)/v,this.y=(u-M)/v,this.z=(d-h)/v,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this.z=ne(this.z,t.z,e.z),this.w=ne(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this.z=ne(this.z,t,e),this.w=ne(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ne(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};hh.prototype.isVector4=!0;let ye=hh;class pp extends Gi{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ue,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ye(0,0,t,e),this.scissorTest=!1,this.viewport=new ye(0,0,t,e),this.textures=[];const s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Le({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){const e={minFilter:Ue,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new go(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Un extends pp{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Vh extends Le{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ke,this.minFilter=Ke,this.wrapR=si,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class mp extends Le{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ke,this.minFilter=Ke,this.wrapR=si,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}const Na=class Na{constructor(t,e,n,s,r,o,a,l,c,h,u,d,f,p,M,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,h,u,d,f,p,M,m)}set(t,e,n,s,r,o,a,l,c,h,u,d,f,p,M,m){const g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=M,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Na().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const e=this.elements,n=t.elements,s=1/Rs.setFromMatrixColumn(t,0).length(),r=1/Rs.setFromMatrixColumn(t,1).length(),o=1/Rs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const d=o*h,f=o*u,p=a*h,M=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+p*c,e[5]=d-M*c,e[9]=-a*l,e[2]=M-d*c,e[6]=p+f*c,e[10]=o*l}else if(t.order==="YXZ"){const d=l*h,f=l*u,p=c*h,M=c*u;e[0]=d+M*a,e[4]=p*a-f,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=f*a-p,e[6]=M+d*a,e[10]=o*l}else if(t.order==="ZXY"){const d=l*h,f=l*u,p=c*h,M=c*u;e[0]=d-M*a,e[4]=-o*u,e[8]=p+f*a,e[1]=f+p*a,e[5]=o*h,e[9]=M-d*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){const d=o*h,f=o*u,p=a*h,M=a*u;e[0]=l*h,e[4]=p*c-f,e[8]=d*c+M,e[1]=l*u,e[5]=M*c+d,e[9]=f*c-p,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){const d=o*l,f=o*c,p=a*l,M=a*c;e[0]=l*h,e[4]=M-d*u,e[8]=p*u+f,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=f*u+p,e[10]=d-M*u}else if(t.order==="XZY"){const d=o*l,f=o*c,p=a*l,M=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+M,e[5]=o*h,e[9]=f*u-p,e[2]=p*u-f,e[6]=a*h,e[10]=M*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Mp,t,gp)}lookAt(t,e,n){const s=this.elements;return _n.subVectors(t,e),_n.lengthSq()===0&&(_n.z=1),_n.normalize(),ji.crossVectors(n,_n),ji.lengthSq()===0&&(Math.abs(n.z)===1?_n.x+=1e-4:_n.z+=1e-4,_n.normalize(),ji.crossVectors(n,_n)),ji.normalize(),xo.crossVectors(_n,ji),s[0]=ji.x,s[4]=xo.x,s[8]=_n.x,s[1]=ji.y,s[5]=xo.y,s[9]=_n.y,s[2]=ji.z,s[6]=xo.z,s[10]=_n.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],p=n[2],M=n[6],m=n[10],g=n[14],v=n[3],x=n[7],y=n[11],_=n[15],L=s[0],w=s[4],S=s[8],T=s[12],E=s[1],C=s[5],N=s[9],R=s[13],A=s[2],U=s[6],z=s[10],G=s[14],B=s[3],F=s[7],Z=s[11],$=s[15];return r[0]=o*L+a*E+l*A+c*B,r[4]=o*w+a*C+l*U+c*F,r[8]=o*S+a*N+l*z+c*Z,r[12]=o*T+a*R+l*G+c*$,r[1]=h*L+u*E+d*A+f*B,r[5]=h*w+u*C+d*U+f*F,r[9]=h*S+u*N+d*z+f*Z,r[13]=h*T+u*R+d*G+f*$,r[2]=p*L+M*E+m*A+g*B,r[6]=p*w+M*C+m*U+g*F,r[10]=p*S+M*N+m*z+g*Z,r[14]=p*T+M*R+m*G+g*$,r[3]=v*L+x*E+y*A+_*B,r[7]=v*w+x*C+y*U+_*F,r[11]=v*S+x*N+y*z+_*Z,r[15]=v*T+x*R+y*G+_*$,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],p=t[3],M=t[7],m=t[11],g=t[15],v=l*f-c*d,x=a*f-c*u,y=a*d-l*u,_=o*f-c*h,L=o*d-l*h,w=o*u-a*h;return e*(M*v-m*x+g*y)-n*(p*v-m*_+g*L)+s*(p*x-M*_+g*w)-r*(p*y-M*L+m*w)}determinantAffine(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],o=t[5],a=t[9],l=t[2],c=t[6],h=t[10];return e*(o*h-a*c)-n*(r*h-a*l)+s*(r*c-o*l)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],p=t[12],M=t[13],m=t[14],g=t[15],v=e*a-n*o,x=e*l-s*o,y=e*c-r*o,_=n*l-s*a,L=n*c-r*a,w=s*c-r*l,S=h*M-u*p,T=h*m-d*p,E=h*g-f*p,C=u*m-d*M,N=u*g-f*M,R=d*g-f*m,A=v*R-x*N+y*C+_*E-L*T+w*S;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const U=1/A;return t[0]=(a*R-l*N+c*C)*U,t[1]=(s*N-n*R-r*C)*U,t[2]=(M*w-m*L+g*_)*U,t[3]=(d*L-u*w-f*_)*U,t[4]=(l*E-o*R-c*T)*U,t[5]=(e*R-s*E+r*T)*U,t[6]=(m*y-p*w-g*x)*U,t[7]=(h*w-d*y+f*x)*U,t[8]=(o*N-a*E+c*S)*U,t[9]=(n*E-e*N-r*S)*U,t[10]=(p*L-M*y+g*v)*U,t[11]=(u*y-h*L-f*v)*U,t[12]=(a*T-o*C-l*S)*U,t[13]=(e*C-n*T+s*S)*U,t[14]=(M*x-p*_-m*v)*U,t[15]=(h*_-u*x+d*v)*U,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,u=a+a,d=r*c,f=r*h,p=r*u,M=o*h,m=o*u,g=a*u,v=l*c,x=l*h,y=l*u,_=n.x,L=n.y,w=n.z;return s[0]=(1-(M+g))*_,s[1]=(f+y)*_,s[2]=(p-x)*_,s[3]=0,s[4]=(f-y)*L,s[5]=(1-(d+g))*L,s[6]=(m+v)*L,s[7]=0,s[8]=(p+x)*w,s[9]=(m-v)*w,s[10]=(1-(d+M))*w,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];const r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=Rs.set(s[0],s[1],s[2]).length();const a=Rs.set(s[4],s[5],s[6]).length(),l=Rs.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Vn.copy(this);const c=1/o,h=1/a,u=1/l;return Vn.elements[0]*=c,Vn.elements[1]*=c,Vn.elements[2]*=c,Vn.elements[4]*=h,Vn.elements[5]*=h,Vn.elements[6]*=h,Vn.elements[8]*=u,Vn.elements[9]*=u,Vn.elements[10]*=u,e.setFromRotationMatrix(Vn),n.x=o,n.y=a,n.z=l,this}makePerspective(t,e,n,s,r,o,a=Wn,l=!1){const c=this.elements,h=2*r/(e-t),u=2*r/(n-s),d=(e+t)/(e-t),f=(n+s)/(n-s);let p,M;if(l)p=r/(o-r),M=o*r/(o-r);else if(a===Wn)p=-(o+r)/(o-r),M=-2*o*r/(o-r);else if(a===wr)p=-o/(o-r),M=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=M,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Wn,l=!1){const c=this.elements,h=2/(e-t),u=2/(n-s),d=-(e+t)/(e-t),f=-(n+s)/(n-s);let p,M;if(l)p=1/(o-r),M=o/(o-r);else if(a===Wn)p=-2/(o-r),M=-(o+r)/(o-r);else if(a===wr)p=-1/(o-r),M=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=M,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};Na.prototype.isMatrix4=!0;let $t=Na;const Rs=new X,Vn=new $t,Mp=new X(0,0,0),gp=new X(1,1,1),ji=new X,xo=new X,_n=new X,Yh=new $t,Xh=new Pn;class On{constructor(t=0,e=0,n=0,s=On.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(ne(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ne(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ne(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ne(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(ne(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-ne(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Yt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Yh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Yh,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Xh.setFromEuler(this),this.setFromQuaternion(Xh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}On.DEFAULT_ORDER="XYZ";class Ul{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let xp=0;const Kh=new X,Is=new Pn,Si=new $t,vo=new X,Er=new X,vp=new X,yp=new Pn,Qh=new X(1,0,0),Zh=new X(0,1,0),qh=new X(0,0,1),Jh={type:"added"},wp={type:"removed"},Ps={type:"childadded",child:null},Ol={type:"childremoved",child:null};class Oe extends Gi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:xp++}),this.uuid=As(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Oe.DEFAULT_UP.clone();const t=new X,e=new On,n=new Pn,s=new X(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new $t},normalMatrix:{value:new Kt}}),this.matrix=new $t,this.matrixWorld=new $t,this.matrixAutoUpdate=Oe.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Oe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ul,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Is.setFromAxisAngle(t,e),this.quaternion.multiply(Is),this}rotateOnWorldAxis(t,e){return Is.setFromAxisAngle(t,e),this.quaternion.premultiply(Is),this}rotateX(t){return this.rotateOnAxis(Qh,t)}rotateY(t){return this.rotateOnAxis(Zh,t)}rotateZ(t){return this.rotateOnAxis(qh,t)}translateOnAxis(t,e){return Kh.copy(t).applyQuaternion(this.quaternion),this.position.add(Kh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Qh,t)}translateY(t){return this.translateOnAxis(Zh,t)}translateZ(t){return this.translateOnAxis(qh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Si.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?vo.copy(t):vo.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Er.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Si.lookAt(Er,vo,this.up):Si.lookAt(vo,Er,this.up),this.quaternion.setFromRotationMatrix(Si),s&&(Si.extractRotation(s.matrixWorld),Is.setFromRotationMatrix(Si),this.quaternion.premultiply(Is.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(ce("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Jh),Ps.child=t,this.dispatchEvent(Ps),Ps.child=null):ce("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(wp),Ol.child=t,this.dispatchEvent(Ol),Ol.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Si.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Si.multiply(t.parent.matrixWorld)),t.applyMatrix4(Si),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Jh),Ps.child=t,this.dispatchEvent(Ps),Ps.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Er,t,vp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Er,yp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){const s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){const r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){const a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),d=o(t.skeletons),f=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){const l=[];for(const c in a){const h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}Oe.DEFAULT_UP=new X(0,1,0),Oe.DEFAULT_MATRIX_AUTO_UPDATE=!0,Oe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class hn extends Oe{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Sp={type:"move"};class zl{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new hn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new hn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new X,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new X),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new hn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new X,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new X,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(const M of t.hand.values()){const m=e.getJointPose(M,n),g=this._getHandJoint(c,M);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Sp)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new hn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const $h={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Hi={h:0,s:0,l:0},yo={h:0,s:0,l:0};function Fl(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<.16666666666666666?i+(t-i)*6*e:e<.5?t:e<.6666666666666666?i+(t-i)*6*(.6666666666666666-e):i}class Pt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Be){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,oe.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=oe.workingColorSpace){return this.r=t,this.g=e,this.b=n,oe.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=oe.workingColorSpace){if(t=Al(t,1),e=ne(e,0,1),n=ne(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=Fl(o,r,t+.3333333333333333),this.g=Fl(o,r,t),this.b=Fl(o,r,t-.3333333333333333)}return oe.colorSpaceToWorking(this,s),this}setStyle(t,e=Be){function n(r){r!==void 0&&parseFloat(r)<1&&Yt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Yt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);Yt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Be){const n=$h[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Yt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=wi(t.r),this.g=wi(t.g),this.b=wi(t.b),this}copyLinearToSRGB(t){return this.r=Ds(t.r),this.g=Ds(t.g),this.b=Ds(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Be){return oe.workingToColorSpace(un.copy(this),t),Math.round(ne(un.r*255,0,255))*65536+Math.round(ne(un.g*255,0,255))*256+Math.round(ne(un.b*255,0,255))}getHexString(t=Be){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=oe.workingColorSpace){oe.workingToColorSpace(un.copy(this),e);const n=un.r,s=un.g,r=un.b,o=Math.max(n,s,r),a=Math.min(n,s,r);let l,c;const h=(a+o)/2;if(a===o)l=0,c=0;else{const u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=oe.workingColorSpace){return oe.workingToColorSpace(un.copy(this),e),t.r=un.r,t.g=un.g,t.b=un.b,t}getStyle(t=Be){oe.workingToColorSpace(un.copy(this),t);const e=un.r,n=un.g,s=un.b;return t!==Be?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Hi),this.setHSL(Hi.h+t,Hi.s+e,Hi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Hi),t.getHSL(yo);const n=Tr(Hi.h,yo.h,e),s=Tr(Hi.s,yo.s,e),r=Tr(Hi.l,yo.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const un=new Pt;Pt.NAMES=$h;class Cr extends Oe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new On,this.environmentIntensity=1,this.environmentRotation=new On,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}}const Yn=new X,_i=new X,kl=new X,Li=new X,Us=new X,Os=new X,tu=new X,Bl=new X,Gl=new X,jl=new X,Hl=new ye,Wl=new ye,Vl=new ye;class Xn{constructor(t=new X,e=new X,n=new X){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Yn.subVectors(t,e),s.cross(Yn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Yn.subVectors(s,e),_i.subVectors(n,e),kl.subVectors(t,e);const o=Yn.dot(Yn),a=Yn.dot(_i),l=Yn.dot(kl),c=_i.dot(_i),h=_i.dot(kl),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;const d=1/u,f=(c*l-a*h)*d,p=(o*h-a*l)*d;return r.set(1-f-p,p,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Li)===null?!1:Li.x>=0&&Li.y>=0&&Li.x+Li.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,Li)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Li.x),l.addScaledVector(o,Li.y),l.addScaledVector(a,Li.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return Hl.setScalar(0),Wl.setScalar(0),Vl.setScalar(0),Hl.fromBufferAttribute(t,e),Wl.fromBufferAttribute(t,n),Vl.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Hl,r.x),o.addScaledVector(Wl,r.y),o.addScaledVector(Vl,r.z),o}static isFrontFacing(t,e,n,s){return Yn.subVectors(n,e),_i.subVectors(t,e),Yn.cross(_i).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Yn.subVectors(this.c,this.b),_i.subVectors(this.a,this.b),Yn.cross(_i).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(.3333333333333333)}getNormal(t){return Xn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Xn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return Xn.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return Xn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Xn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let o,a;Us.subVectors(s,n),Os.subVectors(r,n),Bl.subVectors(t,n);const l=Us.dot(Bl),c=Os.dot(Bl);if(l<=0&&c<=0)return e.copy(n);Gl.subVectors(t,s);const h=Us.dot(Gl),u=Os.dot(Gl);if(h>=0&&u<=h)return e.copy(s);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),e.copy(n).addScaledVector(Us,o);jl.subVectors(t,r);const f=Us.dot(jl),p=Os.dot(jl);if(p>=0&&f<=p)return e.copy(r);const M=f*c-l*p;if(M<=0&&c>=0&&p<=0)return a=c/(c-p),e.copy(n).addScaledVector(Os,a);const m=h*p-f*u;if(m<=0&&u-h>=0&&f-p>=0)return tu.subVectors(r,s),a=(u-h)/(u-h+(f-p)),e.copy(s).addScaledVector(tu,a);const g=1/(m+M+d);return o=M*g,a=d*g,e.copy(n).addScaledVector(Us,o).addScaledVector(Os,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class Wi{constructor(t=new X(1/0,1/0,1/0),e=new X(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Kn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Kn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Kn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Kn):Kn.fromBufferAttribute(r,o),Kn.applyMatrix4(t.matrixWorld),this.expandByPoint(Kn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),wo.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),wo.copy(n.boundingBox)),wo.applyMatrix4(t.matrixWorld),this.union(wo)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Kn),Kn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(br),So.subVectors(this.max,br),zs.subVectors(t.a,br),Fs.subVectors(t.b,br),ks.subVectors(t.c,br),Vi.subVectors(Fs,zs),Yi.subVectors(ks,Fs),rs.subVectors(zs,ks);let e=[0,-Vi.z,Vi.y,0,-Yi.z,Yi.y,0,-rs.z,rs.y,Vi.z,0,-Vi.x,Yi.z,0,-Yi.x,rs.z,0,-rs.x,-Vi.y,Vi.x,0,-Yi.y,Yi.x,0,-rs.y,rs.x,0];return!Yl(e,zs,Fs,ks,So)||(e=[1,0,0,0,1,0,0,0,1],!Yl(e,zs,Fs,ks,So))?!1:(_o.crossVectors(Vi,Yi),e=[_o.x,_o.y,_o.z],Yl(e,zs,Fs,ks,So))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Kn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Kn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ti[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ti[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ti[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ti[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ti[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ti[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ti[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ti[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ti),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const Ti=[new X,new X,new X,new X,new X,new X,new X,new X],Kn=new X,wo=new Wi,zs=new X,Fs=new X,ks=new X,Vi=new X,Yi=new X,rs=new X,br=new X,So=new X,_o=new X,os=new X;function Yl(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){os.fromArray(i,r);const a=s.x*Math.abs(os.x)+s.y*Math.abs(os.y)+s.z*Math.abs(os.z),l=t.dot(os),c=e.dot(os),h=n.dot(os);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}const Ei=_p();function _p(){const i=new ArrayBuffer(4),t=new Float32Array(i),e=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let l=0;l<256;++l){const c=l-127;c<-27?(n[l]=0,n[l|256]=32768,s[l]=24,s[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,s[l]=-c-1,s[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,s[l]=13,s[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,s[l]=24,s[l|256]=24):(n[l]=31744,n[l|256]=64512,s[l]=13,s[l|256]=13)}const r=new Uint32Array(2048),o=new Uint32Array(64),a=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;!(c&8388608);)c<<=1,h-=8388608;c&=-8388609,h+=947912704,r[l]=c|h}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)o[l]=l<<23;o[31]=1199570944,o[32]=2147483648;for(let l=33;l<63;++l)o[l]=2147483648+(l-32<<23);o[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(a[l]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:o,offsetTable:a}}function Lp(i){Math.abs(i)>65504&&Yt("DataUtils.toHalfFloat(): Value out of range."),i=ne(i,-65504,65504),Ei.floatView[0]=i;const t=Ei.uint32View[0],e=t>>23&511;return Ei.baseTable[e]+((t&8388607)>>Ei.shiftTable[e])}function Tp(i){const t=i>>10;return Ei.uint32View[0]=Ei.mantissaTable[Ei.offsetTable[t]+(i&1023)]+Ei.exponentTable[t],Ei.floatView[0]}class eu{static toHalfFloat(t){return Lp(t)}static fromHalfFloat(t){return Tp(t)}}const Ge=new X,Lo=new Rt;let Ep=0;class Ie extends Gi{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ep++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Ih,this.updateRanges=[],this.gpuType=jn,this.version=0,this._normalizationScale=t!==void 0?Dl(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Lo.fromBufferAttribute(this,e),Lo.applyMatrix3(t),this.setXY(e,Lo.x,Lo.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix3(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix4(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyNormalMatrix(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.transformDirection(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Bh(t,this.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):Gh(t,this.array)}}class nu extends Ie{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class iu extends Ie{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class Te extends Ie{constructor(t,e,n){super(new Float32Array(t),e,n)}}const Cp=new Wi,Ar=new X,Xl=new X;class as{constructor(t=new X,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Cp.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ar.subVectors(t,this.center);const e=Ar.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Ar,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Xl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ar.copy(t.center).add(Xl)),this.expandByPoint(Ar.copy(t.center).sub(Xl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let bp=0;const zn=new $t,Kl=new Oe,Bs=new X,Ln=new Wi,Dr=new Wi,$e=new X;class ze extends Gi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:bp++}),this.uuid=As(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(V0(t)?iu:nu)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Kt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return zn.makeRotationFromQuaternion(t),this.applyMatrix4(zn),this}rotateX(t){return zn.makeRotationX(t),this.applyMatrix4(zn),this}rotateY(t){return zn.makeRotationY(t),this.applyMatrix4(zn),this}rotateZ(t){return zn.makeRotationZ(t),this.applyMatrix4(zn),this}translate(t,e,n){return zn.makeTranslation(t,e,n),this.applyMatrix4(zn),this}scale(t,e,n){return zn.makeScale(t,e,n),this.applyMatrix4(zn),this}lookAt(t){return Kl.lookAt(t),Kl.updateMatrix(),this.applyMatrix4(Kl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Bs).negate(),this.translate(Bs.x,Bs.y,Bs.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,r=t.length;s<r;s++){const o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Te(n,3))}else{const n=Math.min(t.length,e.count);for(let s=0;s<n;s++){const r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Yt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Wi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ce("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new X(-1/0,-1/0,-1/0),new X(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];Ln.setFromBufferAttribute(r),this.morphTargetsRelative?($e.addVectors(this.boundingBox.min,Ln.min),this.boundingBox.expandByPoint($e),$e.addVectors(this.boundingBox.max,Ln.max),this.boundingBox.expandByPoint($e)):(this.boundingBox.expandByPoint(Ln.min),this.boundingBox.expandByPoint(Ln.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ce('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new as);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ce("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new X,1/0);return}if(t){const n=this.boundingSphere.center;if(Ln.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];Dr.setFromBufferAttribute(a),this.morphTargetsRelative?($e.addVectors(Ln.min,Dr.min),Ln.expandByPoint($e),$e.addVectors(Ln.max,Dr.max),Ln.expandByPoint($e)):(Ln.expandByPoint(Dr.min),Ln.expandByPoint(Dr.max))}Ln.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)$e.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared($e));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)$e.fromBufferAttribute(a,c),l&&(Bs.fromBufferAttribute(t,c),$e.add(Bs)),s=Math.max(s,n.distanceToSquared($e))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ce('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){ce("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,r=e.uv;let o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Ie(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));const a=[],l=[],c=new Uint8Array(n.count);for(let T=0;T<n.count;T++)a[T]=new X,l[T]=new X;const h=new X,u=new X,d=new X,f=new Rt,p=new Rt,M=new Rt,m=new X,g=new X;function v(T,E,C){c[T]=c[E]=c[C]=1,h.fromBufferAttribute(n,T),u.fromBufferAttribute(n,E),d.fromBufferAttribute(n,C),f.fromBufferAttribute(r,T),p.fromBufferAttribute(r,E),M.fromBufferAttribute(r,C),u.sub(h),d.sub(h),p.sub(f),M.sub(f);const N=1/(p.x*M.y-M.x*p.y);isFinite(N)&&(m.copy(u).multiplyScalar(M.y).addScaledVector(d,-p.y).multiplyScalar(N),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-M.x).multiplyScalar(N),a[T].add(m),a[E].add(m),a[C].add(m),l[T].add(g),l[E].add(g),l[C].add(g))}let x=this.groups;x.length===0&&(x=[{start:0,count:t.count}]);for(let T=0,E=x.length;T<E;++T){const C=x[T],N=C.start,R=C.count;for(let A=N,U=N+R;A<U;A+=3)v(t.getX(A+0),t.getX(A+1),t.getX(A+2))}const y=new X,_=new X,L=new X,w=new X;function S(T){L.fromBufferAttribute(s,T),w.copy(L);const E=a[T];y.copy(E),y.sub(L.multiplyScalar(L.dot(E))).normalize(),_.crossVectors(w,E);const N=_.dot(l[T])<0?-1:1;o.setXYZW(T,y.x,y.y,y.z,N)}for(let T=0,E=n.count;T<E;++T)c[T]&&S(T);this._transformed=!0}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Ie(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const s=new X,r=new X,o=new X,a=new X,l=new X,c=new X,h=new X,u=new X;if(t)for(let d=0,f=t.count;d<f;d+=3){const p=t.getX(d+0),M=t.getX(d+1),m=t.getX(d+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,M),o.fromBufferAttribute(e,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,M),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(M,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)$e.fromBufferAttribute(t,e),$e.normalize(),t.setXYZ(e,$e.x,$e.y,$e.z)}toNonIndexed(){function t(a,l){const c=a.array,h=a.itemSize,u=a.normalized,d=new c.constructor(l.length*h);let f=0,p=0;for(let M=0,m=l.length;M<m;M++){a.isInterleavedBufferAttribute?f=l[M]*a.data.stride+a.offset:f=l[M]*h;for(let g=0;g<h;g++)d[p++]=c[f++]}return new Ie(d,h,u)}if(this.index===null)return Yt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new ze,n=this.index.array,s=this.attributes;for(const a in s){const l=s[a],c=t(l,n);e.setAttribute(a,c)}const r=this.morphAttributes;for(const a in r){const l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,l=o.length;a<l;a++){const c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const s=t.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let c=0,h=o.length;c<h;c++){const u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Ql=new X,Ap=new X,Dp=new Kt;class ai{constructor(t=new X(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=Ql.subVectors(n,e).cross(Ap.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){const s=t.delta(Ql),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Dp.getNormalMatrix(t),s=this.coplanarPoint(Ql).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let Np=0;class Ci extends Gi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Np++}),this.uuid=As(),this.name="",this.type="Material",this.blending=Mr,this.side=ii,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=mh,this.blendDst=Mh,this.blendEquation=Es,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Pt(0,0,0),this.blendAlpha=0,this.depthFunc=gr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=k0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=bl,this.stencilZFail=bl,this.stencilZPass=bl,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){Yt(`Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){Yt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const a in r){const l=r[a];delete l.metadata,o.push(l)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Pt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new ai().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Rt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Rt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}const bi=new X,Zl=new X,To=new X,Eo=new X;class Co{constructor(t=new X,e=new X(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,bi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=bi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(bi.copy(this.origin).addScaledVector(this.direction,e),bi.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Zl.copy(t).add(e).multiplyScalar(.5),To.copy(e).sub(t).normalize(),Eo.copy(this.origin).sub(Zl);const r=t.distanceTo(e)*.5,o=-this.direction.dot(To),a=Eo.dot(this.direction),l=-Eo.dot(To),c=Eo.lengthSq(),h=Math.abs(1-o*o);let u,d,f,p;if(h>0)if(u=o*l-a,d=o*a-l,p=r*h,u>=0)if(d>=-p)if(d<=p){const M=1/h;u*=M,d*=M,f=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d<=-p?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=p?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Zl).addScaledVector(To,d),f}intersectSphere(t,e){if(t.radius<0)return null;bi.subVectors(t.center,this.origin);const n=bi.dot(this.direction),s=bi.dot(bi)-n*n,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,o=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,o=(t.min.y-d.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(a=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,bi)!==null}intersectTriangle(t,e,n,s,r){const o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,u=t.x-o.x,d=t.y-o.y,f=t.z-o.z,p=e.x-o.x,M=e.y-o.y,m=e.z-o.z,g=n.x-o.x,v=n.y-o.y,x=n.z-o.z,y=Math.abs(l),_=Math.abs(c),L=Math.abs(h);let w,S,T,E,C,N,R,A,U,z,G,B;if(y>=_&&y>=L?(T=l,N=u,U=p,B=g,l>=0?(w=c,S=h,E=d,C=f,R=M,A=m,z=v,G=x):(w=h,S=c,E=f,C=d,R=m,A=M,z=x,G=v)):_>=L?(T=c,N=d,U=M,B=v,c>=0?(w=h,S=l,E=f,C=u,R=m,A=p,z=x,G=g):(w=l,S=h,E=u,C=f,R=p,A=m,z=g,G=x)):(T=h,N=f,U=m,B=x,h>=0?(w=l,S=c,E=u,C=d,R=p,A=M,z=g,G=v):(w=c,S=l,E=d,C=u,R=M,A=p,z=v,G=g)),T===0)return null;const F=w/T,Z=S/T,$=1/T,V=E-F*N,q=C-Z*N,I=R-F*U,H=A-Z*U,tt=z-F*B,J=G-Z*B,W=tt*H-J*I,rt=V*J-q*tt,mt=I*q-H*V;if(s){if(W<0||rt<0||mt<0)return null}else if((W<0||rt<0||mt<0)&&(W>0||rt>0||mt>0))return null;const at=W+rt+mt;if(at===0)return null;const xt=$*(W*N+rt*U+mt*B);return(at>0?xt<0:xt>0)?null:this.at(xt/at,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Tn extends Ci{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Pt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new On,this.combine=so,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const su=new $t,ls=new Co,bo=new as,ru=new X,Ao=new X,Do=new X,No=new X,ql=new X,Ro=new X,ou=new X,Io=new X;class ee extends Oe{constructor(t=new ze,e=new Tn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){Ro.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=a[l],u=r[l];h!==0&&(ql.fromBufferAttribute(u,t),o?Ro.addScaledVector(ql,h):Ro.addScaledVector(ql.sub(e),h))}e.add(Ro)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),bo.copy(n.boundingSphere),bo.applyMatrix4(r),ls.copy(t.ray).recast(t.near),!(bo.containsPoint(ls.origin)===!1&&(ls.intersectSphere(bo,ru)===null||ls.origin.distanceToSquared(ru)>(t.far-t.near)**2))&&(su.copy(r).invert(),ls.copy(t.ray).applyMatrix4(su),!(n.boundingBox!==null&&ls.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ls)))}_computeIntersections(t,e,n){let s;const r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,M=d.length;p<M;p++){const m=d[p],g=o[m.materialIndex],v=Math.max(m.start,f.start),x=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let y=v,_=x;y<_;y+=3){const L=a.getX(y),w=a.getX(y+1),S=a.getX(y+2);s=Po(this,g,t,n,c,h,u,L,w,S),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const p=Math.max(0,f.start),M=Math.min(a.count,f.start+f.count);for(let m=p,g=M;m<g;m+=3){const v=a.getX(m),x=a.getX(m+1),y=a.getX(m+2);s=Po(this,o,t,n,c,h,u,v,x,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,M=d.length;p<M;p++){const m=d[p],g=o[m.materialIndex],v=Math.max(m.start,f.start),x=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let y=v,_=x;y<_;y+=3){const L=y,w=y+1,S=y+2;s=Po(this,g,t,n,c,h,u,L,w,S),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const p=Math.max(0,f.start),M=Math.min(l.count,f.start+f.count);for(let m=p,g=M;m<g;m+=3){const v=m,x=m+1,y=m+2;s=Po(this,o,t,n,c,h,u,v,x,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function Rp(i,t,e,n,s,r,o,a){let l;if(t.side===ln?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===ii,a),l===null)return null;Io.copy(a),Io.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(Io);return c<e.near||c>e.far?null:{distance:c,point:Io.clone(),object:i}}function Po(i,t,e,n,s,r,o,a,l,c){i.getVertexPosition(a,Ao),i.getVertexPosition(l,Do),i.getVertexPosition(c,No);const h=Rp(i,t,e,n,Ao,Do,No,ou);if(h){const u=new X;Xn.getBarycoord(ou,Ao,Do,No,u),s&&(h.uv=Xn.getInterpolatedAttribute(s,a,l,c,u,new Rt)),r&&(h.uv1=Xn.getInterpolatedAttribute(r,a,l,c,u,new Rt)),o&&(h.normal=Xn.getInterpolatedAttribute(o,a,l,c,u,new X),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a,b:l,c,normal:new X,materialIndex:0};Xn.getNormal(Ao,Do,No,d.normal),h.face=d,h.barycoord=u}return h}class Gs extends Le{constructor(t=null,e=1,n=1,s,r,o,a,l,c=Ke,h=Ke,u,d){super(null,o,a,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class au extends Ie{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const js=new $t,lu=new $t,Uo=[],cu=new Wi,Ip=new $t,Nr=new ee,Rr=new as;class je extends ee{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new au(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Ip)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Wi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,js),cu.copy(t.boundingBox).applyMatrix4(js),this.boundingBox.union(cu)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new as),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,js),Rr.copy(t.boundingSphere).applyMatrix4(js),this.boundingSphere.union(Rr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){const n=this.matrixWorld,s=this.count;if(Nr.geometry=this.geometry,Nr.material=this.material,Nr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Rr.copy(this.boundingSphere),Rr.applyMatrix4(n),t.ray.intersectsSphere(Rr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,js),lu.multiplyMatrices(n,js),Nr.matrixWorld=lu,Nr.raycast(t,Uo);for(let o=0,a=Uo.length;o<a;o++){const l=Uo[o];l.instanceId=r,l.object=this,e.push(l)}Uo.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new au(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){const n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Gs(new Float32Array(s*this.count),s,this.count,oo,jn));const r=this.morphTexture.source.data.data;let o=0;for(let c=0;c<n.length;c++)o+=n[c];const a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const cs=new as,Pp=new Rt(.5,.5),Oo=new X;class Hs{constructor(t=new ai,e=new ai,n=new ai,s=new ai,r=new ai,o=new ai){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Wn,n=!1){const s=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],p=r[8],M=r[9],m=r[10],g=r[11],v=r[12],x=r[13],y=r[14],_=r[15];if(s[0].setComponents(c-o,f-h,g-p,_-v).normalize(),s[1].setComponents(c+o,f+h,g+p,_+v).normalize(),s[2].setComponents(c+a,f+u,g+M,_+x).normalize(),s[3].setComponents(c-a,f-u,g-M,_-x).normalize(),n)s[4].setComponents(l,d,m,y).normalize(),s[5].setComponents(c-l,f-d,g-m,_-y).normalize();else if(s[4].setComponents(c-l,f-d,g-m,_-y).normalize(),e===Wn)s[5].setComponents(c+l,f+d,g+m,_+y).normalize();else if(e===wr)s[5].setComponents(l,d,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),cs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),cs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(cs)}intersectsSprite(t){cs.center.set(0,0,0);const e=Pp.distanceTo(t.center);return cs.radius=.7071067811865476+e,cs.applyMatrix4(t.matrixWorld),this.intersectsSphere(cs)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(Oo.x=s.normal.x>0?t.max.x:t.min.x,Oo.y=s.normal.y>0?t.max.y:t.min.y,Oo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Oo)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const hu=new $t;class Jl{constructor(){this.coordinateSystem=Wn,this._frustums=[],this._count=0}setFromArrayCamera(t){const e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){const r=e[s];hu.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Hs),n[s].setFromProjectionMatrix(hu,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Hs),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new Jl().copy(this)}}class uu extends Ci{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Pt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const zo=new X,Fo=new X,du=new $t,Ir=new Co,ko=new as,$l=new X,fu=new X;class Up extends Oe{constructor(t=new ze,e=new uu){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)zo.fromBufferAttribute(e,s-1),Fo.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=zo.distanceTo(Fo);t.setAttribute("lineDistance",new Te(n,1))}else Yt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ko.copy(n.boundingSphere),ko.applyMatrix4(s),ko.radius+=r,t.ray.intersectsSphere(ko)===!1)return;du.copy(s).invert(),Ir.copy(t.ray).applyMatrix4(du);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){const f=Math.max(0,o.start),p=Math.min(h.count,o.start+o.count);for(let M=f,m=p-1;M<m;M+=c){const g=h.getX(M),v=h.getX(M+1),x=Bo(this,t,Ir,l,g,v,M);x&&e.push(x)}if(this.isLineLoop){const M=h.getX(p-1),m=h.getX(f),g=Bo(this,t,Ir,l,M,m,p-1);g&&e.push(g)}}else{const f=Math.max(0,o.start),p=Math.min(d.count,o.start+o.count);for(let M=f,m=p-1;M<m;M+=c){const g=Bo(this,t,Ir,l,M,M+1,M);g&&e.push(g)}if(this.isLineLoop){const M=Bo(this,t,Ir,l,p-1,f,p-1);M&&e.push(M)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Bo(i,t,e,n,s,r,o){const a=i.geometry.attributes.position;if(zo.fromBufferAttribute(a,s),Fo.fromBufferAttribute(a,r),e.distanceSqToSegment(zo,Fo,$l,fu)>n)return;$l.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo($l);if(!(c<t.near||c>t.far))return{distance:c,point:fu.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}const pu=new X,mu=new X;class Mu extends Up{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)pu.fromBufferAttribute(e,s),mu.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+pu.distanceTo(mu);t.setAttribute("lineDistance",new Te(n,1))}else Yt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Op extends Le{constructor(t,e,n,s,r=Ue,o=Ue,a,l,c){super(t,e,n,s,r,o,a,l,c),this.isVideoTexture=!0,this.generateMipmaps=!1,this._requestVideoFrameCallbackId=0;const h=this;function u(){h.needsUpdate=!0,h._requestVideoFrameCallbackId=t.requestVideoFrameCallback(u)}"requestVideoFrameCallback"in t&&(this._requestVideoFrameCallbackId=t.requestVideoFrameCallback(u))}clone(){return new this.constructor(this.image).copy(this)}update(){const t=this.image;"requestVideoFrameCallback"in t===!1&&t.readyState>=t.HAVE_CURRENT_DATA&&(this.needsUpdate=!0)}dispose(){this._requestVideoFrameCallbackId!==0&&(this.source.data.cancelVideoFrameCallback(this._requestVideoFrameCallbackId),this._requestVideoFrameCallbackId=0),super.dispose()}}class gu extends Le{constructor(t,e){super({width:t,height:e}),this.isFramebufferTexture=!0,this.magFilter=Ke,this.minFilter=Ke,this.generateMipmaps=!1,this.needsUpdate=!0}copy(t){return super.copy(t),this.source=new go(Object.assign({},t.image)),this}}class xu extends Le{constructor(t=[],e=Cs,n,s,r,o,a,l,c,h){super(t,e,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class tc extends Le{constructor(t,e,n,s,r,o,a,l,c){super(t,e,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class hs extends Le{constructor(t,e,n=ri,s,r,o,a=Ke,l=Ke,c,h=ki,u=1){if(h!==ki&&h!==vi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:t,height:e,depth:u};super(d,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new go(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}}class vu extends hs{constructor(t,e=ri,n=Cs,s,r,o=Ke,a=Ke,l,c=ki){const h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,s,r,o,a,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class yu extends Le{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class us extends ze{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const l=[],c=[],h=[],u=[];let d=0,f=0;p("z","y","x",-1,-1,n,e,t,o,r,0),p("z","y","x",1,-1,n,e,-t,o,r,1),p("x","z","y",1,1,t,n,e,s,o,2),p("x","z","y",1,-1,t,n,-e,s,o,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Te(c,3)),this.setAttribute("normal",new Te(h,3)),this.setAttribute("uv",new Te(u,2));function p(M,m,g,v,x,y,_,L,w,S,T){const E=y/w,C=_/S,N=y/2,R=_/2,A=L/2,U=w+1,z=S+1;let G=0,B=0;const F=new X;for(let Z=0;Z<z;Z++){const $=Z*C-R;for(let V=0;V<U;V++){const q=V*E-N;F[M]=q*v,F[m]=$*x,F[g]=A,c.push(F.x,F.y,F.z),F[M]=0,F[m]=0,F[g]=L>0?1:-1,h.push(F.x,F.y,F.z),u.push(V/w),u.push(1-Z/S),G+=1}}for(let Z=0;Z<S;Z++)for(let $=0;$<w;$++){const V=d+$+U*Z,q=d+$+U*(Z+1),I=d+($+1)+U*(Z+1),H=d+($+1)+U*Z;l.push(V,q,H),l.push(q,I,H),B+=6}a.addGroup(f,B,T),f+=B,d+=G}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new us(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class ec extends ze{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],u=[],d=[],f=[];let p=0;const M=[],m=n/2;let g=0;v(),o===!1&&(t>0&&x(!0),e>0&&x(!1)),this.setIndex(h),this.setAttribute("position",new Te(u,3)),this.setAttribute("normal",new Te(d,3)),this.setAttribute("uv",new Te(f,2));function v(){const y=new X,_=new X;let L=0;const w=(e-t)/n;for(let S=0;S<=r;S++){const T=[],E=S/r,C=E*(e-t)+t;for(let N=0;N<=s;N++){const R=N/s,A=R*l+a,U=Math.sin(A),z=Math.cos(A);_.x=C*U,_.y=-E*n+m,_.z=C*z,u.push(_.x,_.y,_.z),y.set(U,w,z).normalize(),d.push(y.x,y.y,y.z),f.push(R,1-E),T.push(p++)}M.push(T)}for(let S=0;S<s;S++)for(let T=0;T<r;T++){const E=M[T][S],C=M[T+1][S],N=M[T+1][S+1],R=M[T][S+1];(t>0||T!==0)&&(h.push(E,C,R),L+=3),(e>0||T!==r-1)&&(h.push(C,N,R),L+=3)}c.addGroup(g,L,0),g+=L}function x(y){const _=p,L=new Rt,w=new X;let S=0;const T=y===!0?t:e,E=y===!0?1:-1;for(let N=1;N<=s;N++)u.push(0,m*E,0),d.push(0,E,0),f.push(.5,.5),p++;const C=p;for(let N=0;N<=s;N++){const A=N/s*l+a,U=Math.cos(A),z=Math.sin(A);w.x=T*z,w.y=m*E,w.z=T*U,u.push(w.x,w.y,w.z),d.push(0,E,0),L.x=U*.5+.5,L.y=z*.5*E+.5,f.push(L.x,L.y),p++}for(let N=0;N<s;N++){const R=_+N,A=C+N;y===!0?h.push(A,A+1,R):h.push(A+1,A,R),S+=3}c.addGroup(g,S,y===!0?1:2),g+=S}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ec(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class nc extends ze{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};const r=[],o=[];a(s),c(n),h(),this.setAttribute("position",new Te(r,3)),this.setAttribute("normal",new Te(r.slice(),3)),this.setAttribute("uv",new Te(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(v){const x=new X,y=new X,_=new X;for(let L=0;L<e.length;L+=3)f(e[L+0],x),f(e[L+1],y),f(e[L+2],_),l(x,y,_,v)}function l(v,x,y,_){const L=_+1,w=[];for(let S=0;S<=L;S++){w[S]=[];const T=v.clone().lerp(y,S/L),E=x.clone().lerp(y,S/L),C=L-S;for(let N=0;N<=C;N++)N===0&&S===L?w[S][N]=T:w[S][N]=T.clone().lerp(E,N/C)}for(let S=0;S<L;S++)for(let T=0;T<2*(L-S)-1;T++){const E=Math.floor(T/2);T%2===0?(d(w[S][E+1]),d(w[S+1][E]),d(w[S][E])):(d(w[S][E+1]),d(w[S+1][E+1]),d(w[S+1][E]))}}function c(v){const x=new X;for(let y=0;y<r.length;y+=3)x.x=r[y+0],x.y=r[y+1],x.z=r[y+2],x.normalize().multiplyScalar(v),r[y+0]=x.x,r[y+1]=x.y,r[y+2]=x.z}function h(){const v=new X;for(let x=0;x<r.length;x+=3){v.x=r[x+0],v.y=r[x+1],v.z=r[x+2];const y=m(v)/2/Math.PI+.5,_=g(v)/Math.PI+.5;o.push(y,1-_)}p(),u()}function u(){for(let v=0;v<o.length;v+=6){const x=o[v+0],y=o[v+2],_=o[v+4],L=Math.max(x,y,_),w=Math.min(x,y,_);L>.9&&w<.1&&(x<.2&&(o[v+0]+=1),y<.2&&(o[v+2]+=1),_<.2&&(o[v+4]+=1))}}function d(v){r.push(v.x,v.y,v.z)}function f(v,x){const y=v*3;x.x=t[y+0],x.y=t[y+1],x.z=t[y+2]}function p(){const v=new X,x=new X,y=new X,_=new X,L=new Rt,w=new Rt,S=new Rt;for(let T=0,E=0;T<r.length;T+=9,E+=6){v.set(r[T+0],r[T+1],r[T+2]),x.set(r[T+3],r[T+4],r[T+5]),y.set(r[T+6],r[T+7],r[T+8]),L.set(o[E+0],o[E+1]),w.set(o[E+2],o[E+3]),S.set(o[E+4],o[E+5]),_.copy(v).add(x).add(y).divideScalar(3);const C=m(_);M(L,E+0,v,C),M(w,E+2,x,C),M(S,E+4,y,C)}}function M(v,x,y,_){_<0&&v.x===1&&(o[x]=v.x-1),y.x===0&&y.z===0&&(o[x]=_/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function g(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new nc(t.vertices,t.indices,t.radius,t.detail)}}function zp(i,t,e=2){const n=t&&t.length,s=n?t[0]*e:i.length;let r=wu(i,0,s,e,!0);const o=[];if(!r||r.next===r.prev)return o;let a,l,c;if(n&&(r=jp(i,t,r,e)),i.length>80*e){a=i[0],l=i[1];let h=a,u=l;for(let d=e;d<s;d+=e){const f=i[d],p=i[d+1];f<a&&(a=f),p<l&&(l=p),f>h&&(h=f),p>u&&(u=p)}c=Math.max(h-a,u-l),c=c!==0?32767/c:0}return Pr(r,o,e,a,l,c,0),o}function wu(i,t,e,n,s){let r;if(s===$p(i,t,e,n)>0)for(let o=t;o<e;o+=n)r=Tu(o/n|0,i[o],i[o+1],r);else for(let o=e-n;o>=t;o-=n)r=Tu(o/n|0,i[o],i[o+1],r);return r&&Ws(r,r.next)&&(zr(r),r=r.next),r}function ds(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Ws(e,e.next)||Ae(e.prev,e,e.next)===0)){if(zr(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Pr(i,t,e,n,s,r,o){if(!i)return;!o&&r&&Xp(i,n,s,r);let a=i;for(;i.prev!==i.next;){const l=i.prev,c=i.next;if(r?kp(i,n,s,r):Fp(i)){t.push(l.i,i.i,c.i),zr(i),i=c.next,a=c.next;continue}if(i=c,i===a){o?o===1?(i=Bp(ds(i),t),Pr(i,t,e,n,s,r,2)):o===2&&Gp(i,t,e,n,s,r):Pr(ds(i),t,e,n,s,r,1);break}}}function Fp(i){const t=i.prev,e=i,n=i.next;if(Ae(t,e,n)>=0)return!1;const s=t.x,r=e.x,o=n.x,a=t.y,l=e.y,c=n.y,h=Math.min(s,r,o),u=Math.min(a,l,c),d=Math.max(s,r,o),f=Math.max(a,l,c);let p=n.next;for(;p!==t;){if(p.x>=h&&p.x<=d&&p.y>=u&&p.y<=f&&Ur(s,a,r,l,o,c,p.x,p.y)&&Ae(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function kp(i,t,e,n){const s=i.prev,r=i,o=i.next;if(Ae(s,r,o)>=0)return!1;const a=s.x,l=r.x,c=o.x,h=s.y,u=r.y,d=o.y,f=Math.min(a,l,c),p=Math.min(h,u,d),M=Math.max(a,l,c),m=Math.max(h,u,d),g=ic(f,p,t,e,n),v=ic(M,m,t,e,n);let x=i.prevZ,y=i.nextZ;for(;x&&x.z>=g&&y&&y.z<=v;){if(x.x>=f&&x.x<=M&&x.y>=p&&x.y<=m&&x!==s&&x!==o&&Ur(a,h,l,u,c,d,x.x,x.y)&&Ae(x.prev,x,x.next)>=0||(x=x.prevZ,y.x>=f&&y.x<=M&&y.y>=p&&y.y<=m&&y!==s&&y!==o&&Ur(a,h,l,u,c,d,y.x,y.y)&&Ae(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;x&&x.z>=g;){if(x.x>=f&&x.x<=M&&x.y>=p&&x.y<=m&&x!==s&&x!==o&&Ur(a,h,l,u,c,d,x.x,x.y)&&Ae(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;y&&y.z<=v;){if(y.x>=f&&y.x<=M&&y.y>=p&&y.y<=m&&y!==s&&y!==o&&Ur(a,h,l,u,c,d,y.x,y.y)&&Ae(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function Bp(i,t){let e=i;do{const n=e.prev,s=e.next.next;!Ws(n,s)&&_u(n,e,e.next,s)&&Or(n,s)&&Or(s,n)&&(t.push(n.i,e.i,s.i),zr(e),zr(e.next),e=i=s),e=e.next}while(e!==i);return ds(e)}function Gp(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Zp(o,a)){let l=Lu(o,a);o=ds(o,o.next),l=ds(l,l.next),Pr(o,t,e,n,s,r,0),Pr(l,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function jp(i,t,e,n){const s=[];for(let r=0,o=t.length;r<o;r++){const a=t[r]*n,l=r<o-1?t[r+1]*n:i.length,c=wu(i,a,l,n,!1);c===c.next&&(c.steiner=!0),s.push(Qp(c))}s.sort(Hp);for(let r=0;r<s.length;r++)e=Wp(s[r],e);return e}function Hp(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){const n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function Wp(i,t){const e=Vp(i,t);if(!e)return t;const n=Lu(e,i);return ds(n,n.next),ds(e,e.next)}function Vp(i,t){let e=t;const n=i.x,s=i.y;let r=-1/0,o;if(Ws(i,e))return e;do{if(Ws(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){const u=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,o=e.x<e.next.x?e:e.next,u===n))return o}e=e.next}while(e!==t);if(!o)return null;const a=o,l=o.x,c=o.y;let h=1/0;e=o;do{if(n>=e.x&&e.x>=l&&n!==e.x&&Su(s<c?n:r,s,l,c,s<c?r:n,s,e.x,e.y)){const u=Math.abs(s-e.y)/(n-e.x);Or(e,i)&&(u<h||u===h&&(e.x>o.x||e.x===o.x&&Yp(o,e)))&&(o=e,h=u)}e=e.next}while(e!==a);return o}function Yp(i,t){return Ae(i.prev,i,t.prev)<0&&Ae(t.next,i,i.next)<0}function Xp(i,t,e,n){let s=i;do s.z===0&&(s.z=ic(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Kp(s)}function Kp(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let o=n,a=0;for(let c=0;c<e&&(a++,o=o.nextZ,!!o);c++);let l=e;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,e*=2}while(t>1);return i}function ic(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function Qp(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Su(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function Ur(i,t,e,n,s,r,o,a){return!(i===o&&t===a)&&Su(i,t,e,n,s,r,o,a)}function Zp(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!qp(i,t)&&(Or(i,t)&&Or(t,i)&&Jp(i,t)&&(Ae(i.prev,i,t.prev)||Ae(i,t.prev,t))||Ws(i,t)&&Ae(i.prev,i,i.next)>0&&Ae(t.prev,t,t.next)>0)}function Ae(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Ws(i,t){return i.x===t.x&&i.y===t.y}function _u(i,t,e,n){const s=jo(Ae(i,t,e)),r=jo(Ae(i,t,n)),o=jo(Ae(e,n,i)),a=jo(Ae(e,n,t));return!!(s!==r&&o!==a||s===0&&Go(i,e,t)||r===0&&Go(i,n,t)||o===0&&Go(e,i,n)||a===0&&Go(e,t,n))}function Go(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function jo(i){return i>0?1:i<0?-1:0}function qp(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&_u(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Or(i,t){return Ae(i.prev,i,i.next)<0?Ae(i,t,i.next)>=0&&Ae(i,i.prev,t)>=0:Ae(i,t,i.prev)<0||Ae(i,i.next,t)<0}function Jp(i,t){let e=i,n=!1;const s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Lu(i,t){const e=sc(i.i,i.x,i.y),n=sc(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Tu(i,t,e,n){const s=sc(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function zr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function sc(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function $p(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}class tm{static triangulate(t,e,n=2){return zp(t,e,n)}}class Qn{static area(t){const e=t.length;let n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return Qn.area(t)<0}static triangulateShape(t,e){const n=[],s=[],r=[];Eu(t),Cu(n,t);let o=t.length;e.forEach(Eu);for(let l=0;l<e.length;l++)s.push(o),o+=e[l].length,Cu(n,e[l]);const a=tm.triangulate(n,s);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}}function Eu(i){const t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Cu(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}class rc extends nc{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new rc(t.radius,t.detail)}}class Zn extends ze{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,u=t/a,d=e/l,f=[],p=[],M=[],m=[];for(let g=0;g<h;g++){const v=g*d-o;for(let x=0;x<c;x++){const y=x*u-r;p.push(y,-v,0),M.push(0,0,1),m.push(x/a),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let v=0;v<a;v++){const x=v+c*g,y=v+c*(g+1),_=v+1+c*(g+1),L=v+1+c*g;f.push(x,y,L),f.push(y,_,L)}this.setIndex(f),this.setAttribute("position",new Te(p,3)),this.setAttribute("normal",new Te(M,3)),this.setAttribute("uv",new Te(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Zn(t.width,t.height,t.widthSegments,t.heightSegments)}}class oc extends ze{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(o+a,Math.PI);let c=0;const h=[],u=new X,d=new X,f=[],p=[],M=[],m=[];for(let g=0;g<=n;g++){const v=[],x=g/n,y=o+x*a,_=t*Math.cos(y),L=Math.sqrt(t*t-_*_);let w=0;g===0&&o===0?w=.5/e:g===n&&l===Math.PI&&(w=-.5/e);for(let S=0;S<=e;S++){const T=S/e,E=s+T*r;u.x=-L*Math.cos(E),u.y=_,u.z=L*Math.sin(E),p.push(u.x,u.y,u.z),d.copy(u).normalize(),M.push(d.x,d.y,d.z),m.push(T+w,1-x),v.push(c++)}h.push(v)}for(let g=0;g<n;g++)for(let v=0;v<e;v++){const x=h[g][v+1],y=h[g][v],_=h[g+1][v],L=h[g+1][v+1];(g!==0||o>0)&&f.push(x,y,L),(g!==n-1||l<Math.PI)&&f.push(y,_,L)}this.setIndex(f),this.setAttribute("position",new Te(p,3)),this.setAttribute("normal",new Te(M,3)),this.setAttribute("uv",new Te(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new oc(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}function Vs(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];if(bu(s))s.isRenderTargetTexture?(Yt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(bu(s[0])){const r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function mn(i){const t={};for(let e=0;e<i.length;e++){const n=Vs(i[e]);for(const s in n)t[s]=n[s]}return t}function bu(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function em(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Au(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:oe.workingColorSpace}const nm={clone:Vs,merge:mn};var im=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,sm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class tn extends Ci{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=im,this.fragmentShader=sm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Vs(t.uniforms),this.uniformsGroups=em(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(const n in t.uniforms){const s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Pt().setHex(s.value);break;case"v2":this.uniforms[n].value=new Rt().fromArray(s.value);break;case"v3":this.uniforms[n].value=new X().fromArray(s.value);break;case"v4":this.uniforms[n].value=new ye().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Kt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new $t().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class rm extends tn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class qn extends Ci{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Pt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Pt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=bs,this.normalScale=new Rt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new On,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class om extends Ci{constructor(t){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new Pt(16777215),this.specular=new Pt(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Pt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=bs,this.normalScale=new Rt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new On,this.combine=so,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.specular.copy(t.specular),this.shininess=t.shininess,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class am extends Ci{constructor(t){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new Pt(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Pt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=bs,this.normalScale=new Rt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.gradientMap=t.gradientMap,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}class Ho extends Ci{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Pt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Pt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=bs,this.normalScale=new Rt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new On,this.combine=so,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Du extends Ci{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=z0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class lm extends Ci{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const ac={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(Nu(i)||(this.files[i]=t))},get:function(i){if(this.enabled!==!1&&!Nu(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function Nu(i){try{const t=i.slice(i.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}class cm{constructor(t,e,n){const s=this;let r=!1,o=0,a=0,l;const c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){const u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){const f=c[u],p=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}}const hm=new cm;class lc{constructor(t){this.manager=t!==void 0?t:hm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){const n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}}lc.DEFAULT_MATERIAL_NAME="__DEFAULT";const Ys=new WeakMap;class um extends lc{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);const r=this,o=ac.get(`image:${t}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);else{let u=Ys.get(o);u===void 0&&(u=[],Ys.set(o,u)),u.push({onLoad:e,onError:s})}return o}const a=Sr("img");function l(){h(),e&&e(this);const u=Ys.get(this)||[];for(let d=0;d<u.length;d++){const f=u[d];f.onLoad&&f.onLoad(this)}Ys.delete(this),r.manager.itemEnd(t)}function c(u){h(),s&&s(u),ac.remove(`image:${t}`);const d=Ys.get(this)||[];for(let f=0;f<d.length;f++){const p=d[f];p.onError&&p.onError(u)}Ys.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),ac.add(`image:${t}`,a),r.manager.itemStart(t),a.fetchPriority=this.priority,a.src=t,a}}class dm extends lc{constructor(t){super(t)}load(t,e,n,s){const r=new Le,o=new um(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},n,s),r}}class cc extends Oe{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Pt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}}class Ru extends cc{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Oe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Pt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){const e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}}const hc=new $t,Iu=new X,Pu=new X;class fm{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Rt(512,512),this.mapType=Sn,this.map=null,this.mapPass=null,this.matrix=new $t,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Hs,this._frameExtents=new Rt(1,1),this._viewportCount=1,this._viewports=[new ye(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera;Iu.setFromMatrixPosition(t.matrixWorld),e.position.copy(Iu),Pu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Pu),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){hc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(hc,t.coordinateSystem,t.reversedDepth);const r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===wr||t.reversedDepth?e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),e.multiply(hc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const Wo=new X,Vo=new Pn,li=new X;class Yo extends Oe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new $t,this.projectionMatrix=new $t,this.projectionMatrixInverse=new $t,this.coordinateSystem=Wn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Wo,Vo,li),li.x===1&&li.y===1&&li.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Wo,Vo,li.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(Wo,Vo,li),li.x===1&&li.y===1&&li.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Wo,Vo,li.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const Xi=new X,Uu=new Rt,Ou=new Rt;class Jn extends Yo{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Lr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(_r*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Lr*2*Math.atan(Math.tan(_r*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Xi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Xi.x,Xi.y).multiplyScalar(-t/Xi.z),Xi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Xi.x,Xi.y).multiplyScalar(-t/Xi.z)}getViewSize(t,e){return this.getViewBounds(t,Uu,Ou),e.subVectors(Ou,Uu)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(_r*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class zu extends Yo{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class pm extends fm{constructor(){super(new zu(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Fu extends cc{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Oe.DEFAULT_UP),this.updateMatrix(),this.target=new Oe,this.shadow=new pm}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}}class mm extends cc{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}}const Xs=-90,Ks=1;class uc extends Oe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Jn(Xs,Ks,t,e);s.layers=this.layers,this.add(s);const r=new Jn(Xs,Ks,t,e);r.layers=this.layers,this.add(r);const o=new Jn(Xs,Ks,t,e);o.layers=this.layers,this.add(o);const a=new Jn(Xs,Ks,t,e);a.layers=this.layers,this.add(a);const l=new Jn(Xs,Ks,t,e);l.layers=this.layers,this.add(l);const c=new Jn(Xs,Ks,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(const c of e)this.remove(c);if(t===Wn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===wr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;const M=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=M,t.setRenderTarget(n,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}}class Mm extends Jn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}const ku=new $t;class gm{constructor(t,e,n=0,s=1/0){this.ray=new Co(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Ul,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):ce("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return ku.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(ku),this}intersectObject(t,e=!0,n=[]){return dc(t,this,n,e),n.sort(Bu),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)dc(t[s],this,n,e);return n.sort(Bu),n}}function Bu(i,t){return i.distance-t.distance}function dc(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){const r=i.children;for(let o=0,a=r.length;o<a;o++)dc(r[o],t,e,!0)}}class Xo{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=ne(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(ne(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}const uh=class uh{constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){const r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};uh.prototype.isMatrix2=!0;let Gu=uh;class xm extends Gi{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}}function ju(i,t,e,n){const s=vm(n);switch(e){case bh:return i*t;case oo:return i*t/s.components*s.byteLength;case Qa:return i*t/s.components*s.byteLength;case Bi:return i*t*2/s.components*s.byteLength;case Za:return i*t*2/s.components*s.byteLength;case Ah:return i*t*3/s.components*s.byteLength;case oi:return i*t*4/s.components*s.byteLength;case qa:return i*t*4/s.components*s.byteLength;case ao:case lo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case co:case ho:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case $a:case el:return Math.max(i,16)*Math.max(t,8)/4;case Ja:case tl:return Math.max(i,8)*Math.max(t,8)/2;case nl:case il:case rl:case ol:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case sl:case uo:case al:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ll:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case cl:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case hl:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case ul:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case dl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case fl:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case pl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case ml:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Ml:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case gl:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case xl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case vl:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case yl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case wl:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Sl:case _l:case Ll:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Tl:case El:return Math.ceil(i/4)*Math.ceil(t/4)*8;case fo:case Cl:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function vm(i){switch(i){case Sn:case Lh:return{byteLength:1,components:1};case yr:case Th:case Hn:return{byteLength:2,components:1};case Xa:case Ka:return{byteLength:2,components:4};case ri:case Ya:case jn:return{byteLength:4,components:1};case Eh:case Ch:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:zi}})),typeof window<"u"&&(window.__THREE__?Yt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=zi);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Hu(){let i=null,t=!1,e=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function ym(i){const t=new WeakMap;function e(a,l){const c=a.array,h=a.usage,u=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){const h=l.array,u=l.updateRanges;if(i.bindBuffer(c,a),u.length===0)i.bufferSubData(c,0,h);else{u.sort((f,p)=>f.start-p.start);let d=0;for(let f=1;f<u.length;f++){const p=u[d],M=u[f];M.start<=p.start+p.count+1?p.count=Math.max(p.count,M.start+M.count-p.start):(++d,u[d]=M)}u.length=d+1;for(let f=0,p=u.length;f<p;f++){const M=u[f];i.bufferSubData(c,M.start*h.BYTES_PER_ELEMENT,h,M.start,M.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var wm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Sm=`#ifdef USE_ALPHAHASH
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
#endif`,_m=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Lm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Tm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Em=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Cm=`#ifdef USE_AOMAP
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
#endif`,bm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Am=`#ifdef USE_BATCHING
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
#endif`,Dm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Nm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Rm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Im=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Pm=`#ifdef USE_IRIDESCENCE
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
#endif`,Um=`#ifdef USE_BUMPMAP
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
#endif`,Om=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,zm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Fm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,km=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Bm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Gm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,jm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Hm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Wm=`#define PI 3.141592653589793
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
} // validated`,Vm=`vec3 transformedNormal = objectNormal;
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
#endif`,Ym=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Xm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Km=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Qm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Zm="gl_FragColor = linearToOutputTexel( gl_FragColor );",qm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Jm=`#ifdef USE_ENVMAP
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
#endif`,$m=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,t1=`#ifdef USE_ENVMAP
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
#endif`,e1=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,n1=`#ifdef USE_ENVMAP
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
#endif`,i1=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,s1=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,r1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,o1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,a1=`#ifdef USE_GRADIENTMAP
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
}`,l1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,c1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,h1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,u1=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,d1=`#ifdef USE_ENVMAP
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
#endif`,f1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,p1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,m1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,M1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,g1=`PhysicalMaterial material;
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
#endif`,x1=`uniform sampler2D dfgLUT;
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
}`,v1=`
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
#endif`,y1=`#if defined( RE_IndirectDiffuse )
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
#endif`,w1=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,S1=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,_1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,L1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,T1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,E1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,C1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,b1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,A1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,D1=`#if defined( USE_POINTS_UV )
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
#endif`,N1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,R1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,I1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,P1=`#if defined( USE_MORPHCOLORS )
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
#endif`,U1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,O1=`#ifdef USE_MORPHTARGETS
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
#endif`,z1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,F1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,k1=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,B1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,G1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,j1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,H1=`#ifdef USE_NORMALMAP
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
#endif`,W1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,V1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Y1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,X1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,K1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Q1=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Z1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,q1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,J1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,$1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,tM=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,eM=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,nM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,iM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,sM=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,rM=`float getShadowMask() {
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
}`,oM=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,aM=`#ifdef USE_SKINNING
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
#endif`,lM=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,cM=`#ifdef USE_SKINNING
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
#endif`,hM=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,uM=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,dM=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,fM=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,pM=`#ifdef USE_TRANSMISSION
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
#endif`,mM=`#ifdef USE_TRANSMISSION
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
#endif`,MM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,gM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,xM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,vM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const te={alphahash_fragment:wm,alphahash_pars_fragment:Sm,alphamap_fragment:_m,alphamap_pars_fragment:Lm,alphatest_fragment:Tm,alphatest_pars_fragment:Em,aomap_fragment:Cm,aomap_pars_fragment:bm,batching_pars_vertex:Am,batching_vertex:Dm,begin_vertex:Nm,beginnormal_vertex:Rm,bsdfs:Im,iridescence_fragment:Pm,bumpmap_pars_fragment:Um,clipping_planes_fragment:Om,clipping_planes_pars_fragment:zm,clipping_planes_pars_vertex:Fm,clipping_planes_vertex:km,color_fragment:Bm,color_pars_fragment:Gm,color_pars_vertex:jm,color_vertex:Hm,common:Wm,defaultnormal_vertex:Vm,displacementmap_pars_vertex:Ym,displacementmap_vertex:Xm,emissivemap_fragment:Km,emissivemap_pars_fragment:Qm,colorspace_fragment:Zm,colorspace_pars_fragment:qm,envmap_fragment:Jm,envmap_common_pars_fragment:$m,envmap_pars_fragment:t1,envmap_pars_vertex:e1,envmap_physical_pars_fragment:d1,envmap_vertex:n1,fog_vertex:i1,fog_pars_vertex:s1,fog_fragment:r1,fog_pars_fragment:o1,gradientmap_pars_fragment:a1,lightmap_pars_fragment:l1,lights_lambert_fragment:c1,lights_lambert_pars_fragment:h1,lights_pars_begin:u1,lights_toon_fragment:f1,lights_toon_pars_fragment:p1,lights_phong_fragment:m1,lights_phong_pars_fragment:M1,lights_physical_fragment:g1,lights_physical_pars_fragment:x1,lights_fragment_begin:v1,lights_fragment_maps:y1,lights_fragment_end:w1,lightprobes_pars_fragment:S1,logdepthbuf_fragment:_1,logdepthbuf_pars_fragment:L1,logdepthbuf_pars_vertex:T1,logdepthbuf_vertex:E1,map_fragment:C1,map_pars_fragment:b1,map_particle_fragment:A1,map_particle_pars_fragment:D1,metalnessmap_fragment:N1,metalnessmap_pars_fragment:R1,morphinstance_vertex:I1,morphcolor_vertex:P1,morphnormal_vertex:U1,morphtarget_pars_vertex:O1,morphtarget_vertex:z1,normal_fragment_begin:F1,normal_fragment_maps:k1,normal_pars_fragment:B1,normal_pars_vertex:G1,normal_vertex:j1,normalmap_pars_fragment:H1,clearcoat_normal_fragment_begin:W1,clearcoat_normal_fragment_maps:V1,clearcoat_pars_fragment:Y1,iridescence_pars_fragment:X1,opaque_fragment:K1,packing:Q1,premultiplied_alpha_fragment:Z1,project_vertex:q1,dithering_fragment:J1,dithering_pars_fragment:$1,roughnessmap_fragment:tM,roughnessmap_pars_fragment:eM,shadowmap_pars_fragment:nM,shadowmap_pars_vertex:iM,shadowmap_vertex:sM,shadowmask_pars_fragment:rM,skinbase_vertex:oM,skinning_pars_vertex:aM,skinning_vertex:lM,skinnormal_vertex:cM,specularmap_fragment:hM,specularmap_pars_fragment:uM,tonemapping_fragment:dM,tonemapping_pars_fragment:fM,transmission_fragment:pM,transmission_pars_fragment:mM,uv_pars_fragment:MM,uv_pars_vertex:gM,uv_vertex:xM,worldpos_vertex:vM,background_vert:`varying vec2 vUv;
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
}`},Nt={common:{diffuse:{value:new Pt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Kt}},envmap:{envMap:{value:null},envMapRotation:{value:new Kt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Kt},normalScale:{value:new Rt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Pt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Pt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0},uvTransform:{value:new Kt}},sprite:{diffuse:{value:new Pt(16777215)},opacity:{value:1},center:{value:new Rt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}}},ci={basic:{uniforms:mn([Nt.common,Nt.specularmap,Nt.envmap,Nt.aomap,Nt.lightmap,Nt.fog]),vertexShader:te.meshbasic_vert,fragmentShader:te.meshbasic_frag},lambert:{uniforms:mn([Nt.common,Nt.specularmap,Nt.envmap,Nt.aomap,Nt.lightmap,Nt.emissivemap,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.fog,Nt.lights,{emissive:{value:new Pt(0)},envMapIntensity:{value:1}}]),vertexShader:te.meshlambert_vert,fragmentShader:te.meshlambert_frag},phong:{uniforms:mn([Nt.common,Nt.specularmap,Nt.envmap,Nt.aomap,Nt.lightmap,Nt.emissivemap,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.fog,Nt.lights,{emissive:{value:new Pt(0)},specular:{value:new Pt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:te.meshphong_vert,fragmentShader:te.meshphong_frag},standard:{uniforms:mn([Nt.common,Nt.envmap,Nt.aomap,Nt.lightmap,Nt.emissivemap,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.roughnessmap,Nt.metalnessmap,Nt.fog,Nt.lights,{emissive:{value:new Pt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:te.meshphysical_vert,fragmentShader:te.meshphysical_frag},toon:{uniforms:mn([Nt.common,Nt.aomap,Nt.lightmap,Nt.emissivemap,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.gradientmap,Nt.fog,Nt.lights,{emissive:{value:new Pt(0)}}]),vertexShader:te.meshtoon_vert,fragmentShader:te.meshtoon_frag},matcap:{uniforms:mn([Nt.common,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.fog,{matcap:{value:null}}]),vertexShader:te.meshmatcap_vert,fragmentShader:te.meshmatcap_frag},points:{uniforms:mn([Nt.points,Nt.fog]),vertexShader:te.points_vert,fragmentShader:te.points_frag},dashed:{uniforms:mn([Nt.common,Nt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:te.linedashed_vert,fragmentShader:te.linedashed_frag},depth:{uniforms:mn([Nt.common,Nt.displacementmap]),vertexShader:te.depth_vert,fragmentShader:te.depth_frag},normal:{uniforms:mn([Nt.common,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,{opacity:{value:1}}]),vertexShader:te.meshnormal_vert,fragmentShader:te.meshnormal_frag},sprite:{uniforms:mn([Nt.sprite,Nt.fog]),vertexShader:te.sprite_vert,fragmentShader:te.sprite_frag},background:{uniforms:{uvTransform:{value:new Kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:te.background_vert,fragmentShader:te.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Kt}},vertexShader:te.backgroundCube_vert,fragmentShader:te.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:te.cube_vert,fragmentShader:te.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:te.equirect_vert,fragmentShader:te.equirect_frag},distance:{uniforms:mn([Nt.common,Nt.displacementmap,{referencePosition:{value:new X},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:te.distance_vert,fragmentShader:te.distance_frag},shadow:{uniforms:mn([Nt.lights,Nt.fog,{color:{value:new Pt(0)},opacity:{value:1}}]),vertexShader:te.shadow_vert,fragmentShader:te.shadow_frag}};ci.physical={uniforms:mn([ci.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Kt},clearcoatNormalScale:{value:new Rt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Kt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Kt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Kt},sheen:{value:0},sheenColor:{value:new Pt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Kt},transmissionSamplerSize:{value:new Rt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Kt},attenuationDistance:{value:0},attenuationColor:{value:new Pt(0)},specularColor:{value:new Pt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Kt},anisotropyVector:{value:new Rt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Kt}}]),vertexShader:te.meshphysical_vert,fragmentShader:te.meshphysical_frag};const Ko={r:0,b:0,g:0},yM=new $t,Wu=new Kt;Wu.set(-1,0,0,0,1,0,0,0,1);function wM(i,t,e,n,s,r){const o=new Pt(0);let a=s===!0?0:1,l,c,h=null,u=0,d=null;function f(v){let x=v.isScene===!0?v.background:null;if(x&&x.isTexture){const y=v.backgroundBlurriness>0;x=t.get(x,y)}return x}function p(v){let x=!1;const y=f(v);y===null?m(o,a):y&&y.isColor&&(m(y,1),x=!0);const _=i.xr.getEnvironmentBlendMode();_==="additive"?e.buffers.color.setClear(0,0,0,1,r):_==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||x)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function M(v,x){const y=f(x);y&&y.isCubeTexture?(c===void 0&&(c=new ee(new us(1,1,1),new tn({name:"BackgroundCubeMaterial",uniforms:Vs(ci.backgroundCube.uniforms),vertexShader:ci.backgroundCube.vertexShader,fragmentShader:ci.backgroundCube.fragmentShader,side:ln,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(_,L,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=y,c.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(yM.makeRotationFromEuler(x.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Wu),c.material.toneMapped=oe.getTransfer(y.colorSpace)!==me,(h!==y||u!==y.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=y,u=y.version,d=i.toneMapping),c.layers.enableAll(),v.unshift(c,c.geometry,c.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new ee(new Zn(2,2),new tn({name:"BackgroundMaterial",uniforms:Vs(ci.background.uniforms),vertexShader:ci.background.vertexShader,fragmentShader:ci.background.fragmentShader,side:ii,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,l.material.toneMapped=oe.getTransfer(y.colorSpace)!==me,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(h!==y||u!==y.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=y,u=y.version,d=i.toneMapping),l.layers.enableAll(),v.unshift(l,l.geometry,l.material,0,0,null))}function m(v,x){v.getRGB(Ko,Au(i)),e.buffers.color.setClear(Ko.r,Ko.g,Ko.b,x,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(v,x=1){o.set(v),a=x,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(v){a=v,m(o,a)},render:p,addToRenderList:M,dispose:g}}function SM(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let r=s,o=!1;function a(C,N,R,A,U){let z=!1;const G=u(C,A,R,N);r!==G&&(r=G,c(r.object)),z=f(C,A,R,U),z&&p(C,A,R,U),U!==null&&t.update(U,i.ELEMENT_ARRAY_BUFFER),(z||o)&&(o=!1,y(C,N,R,A),U!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(U).buffer))}function l(){return i.createVertexArray()}function c(C){return i.bindVertexArray(C)}function h(C){return i.deleteVertexArray(C)}function u(C,N,R,A){const U=A.wireframe===!0;let z=n[N.id];z===void 0&&(z={},n[N.id]=z);const G=C.isInstancedMesh===!0?C.id:0;let B=z[G];B===void 0&&(B={},z[G]=B);let F=B[R.id];F===void 0&&(F={},B[R.id]=F);let Z=F[U];return Z===void 0&&(Z=d(l()),F[U]=Z),Z}function d(C){const N=[],R=[],A=[];for(let U=0;U<e;U++)N[U]=0,R[U]=0,A[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:R,attributeDivisors:A,object:C,attributes:{},index:null}}function f(C,N,R,A){const U=r.attributes,z=N.attributes;let G=0;const B=R.getAttributes();for(const F in B)if(B[F].location>=0){const $=U[F];let V=z[F];if(V===void 0&&(F==="instanceMatrix"&&C.instanceMatrix&&(V=C.instanceMatrix),F==="instanceColor"&&C.instanceColor&&(V=C.instanceColor)),$===void 0||$.attribute!==V||V&&$.data!==V.data)return!0;G++}return r.attributesNum!==G||r.index!==A}function p(C,N,R,A){const U={},z=N.attributes;let G=0;const B=R.getAttributes();for(const F in B)if(B[F].location>=0){let $=z[F];$===void 0&&(F==="instanceMatrix"&&C.instanceMatrix&&($=C.instanceMatrix),F==="instanceColor"&&C.instanceColor&&($=C.instanceColor));const V={};V.attribute=$,$&&$.data&&(V.data=$.data),U[F]=V,G++}r.attributes=U,r.attributesNum=G,r.index=A}function M(){const C=r.newAttributes;for(let N=0,R=C.length;N<R;N++)C[N]=0}function m(C){g(C,0)}function g(C,N){const R=r.newAttributes,A=r.enabledAttributes,U=r.attributeDivisors;R[C]=1,A[C]===0&&(i.enableVertexAttribArray(C),A[C]=1),U[C]!==N&&(i.vertexAttribDivisor(C,N),U[C]=N)}function v(){const C=r.newAttributes,N=r.enabledAttributes;for(let R=0,A=N.length;R<A;R++)N[R]!==C[R]&&(i.disableVertexAttribArray(R),N[R]=0)}function x(C,N,R,A,U,z,G){G===!0?i.vertexAttribIPointer(C,N,R,U,z):i.vertexAttribPointer(C,N,R,A,U,z)}function y(C,N,R,A){M();const U=A.attributes,z=R.getAttributes(),G=N.defaultAttributeValues;for(const B in z){const F=z[B];if(F.location>=0){let Z=U[B];if(Z===void 0&&(B==="instanceMatrix"&&C.instanceMatrix&&(Z=C.instanceMatrix),B==="instanceColor"&&C.instanceColor&&(Z=C.instanceColor)),Z!==void 0){const $=Z.normalized,V=Z.itemSize,q=t.get(Z);if(q===void 0)continue;const I=q.buffer,H=q.type,tt=q.bytesPerElement,J=H===i.INT||H===i.UNSIGNED_INT||Z.gpuType===Ya;if(Z.isInterleavedBufferAttribute){const W=Z.data,rt=W.isInterleavedBuffer===!0?W.stride:W.itemSize,mt=Z.offset;if(W.isInstancedInterleavedBuffer||W.isInstancedBufferAttribute){for(let at=0;at<F.locationSize;at++)g(F.location+at,W.meshPerAttribute);C.isInstancedMesh!==!0&&A._maxInstanceCount===void 0&&(A._maxInstanceCount=W.meshPerAttribute*W.count)}else for(let at=0;at<F.locationSize;at++)m(F.location+at);i.bindBuffer(i.ARRAY_BUFFER,I);for(let at=0;at<F.locationSize;at++)x(F.location+at,V/F.locationSize,H,$,rt*tt,(mt+V/F.locationSize*at)*tt,J)}else{if(Z.isInstancedBufferAttribute){for(let W=0;W<F.locationSize;W++)g(F.location+W,Z.meshPerAttribute);C.isInstancedMesh!==!0&&A._maxInstanceCount===void 0&&(A._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let W=0;W<F.locationSize;W++)m(F.location+W);i.bindBuffer(i.ARRAY_BUFFER,I);for(let W=0;W<F.locationSize;W++)x(F.location+W,V/F.locationSize,H,$,V*tt,V/F.locationSize*W*tt,J)}}else if(G!==void 0){const $=G[B];if($!==void 0)switch($.length){case 2:i.vertexAttrib2fv(F.location,$);break;case 3:i.vertexAttrib3fv(F.location,$);break;case 4:i.vertexAttrib4fv(F.location,$);break;default:i.vertexAttrib1fv(F.location,$)}}}}v()}function _(){T();for(const C in n){const N=n[C];for(const R in N){const A=N[R];for(const U in A){const z=A[U];for(const G in z)h(z[G].object),delete z[G];delete A[U]}}delete n[C]}}function L(C){if(n[C.id]===void 0)return;const N=n[C.id];for(const R in N){const A=N[R];for(const U in A){const z=A[U];for(const G in z)h(z[G].object),delete z[G];delete A[U]}}delete n[C.id]}function w(C){for(const N in n){const R=n[N];for(const A in R){const U=R[A];if(U[C.id]===void 0)continue;const z=U[C.id];for(const G in z)h(z[G].object),delete z[G];delete U[C.id]}}}function S(C){for(const N in n){const R=n[N],A=C.isInstancedMesh===!0?C.id:0,U=R[A];if(U!==void 0){for(const z in U){const G=U[z];for(const B in G)h(G[B].object),delete G[B];delete U[z]}delete R[A],Object.keys(R).length===0&&delete n[N]}}}function T(){E(),o=!0,r!==s&&(r=s,c(r.object))}function E(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:T,resetDefaultState:E,dispose:_,releaseStatesOfGeometry:L,releaseStatesOfObject:S,releaseStatesOfProgram:w,initAttributes:M,enableAttribute:m,disableUnusedAttributes:v}}function _M(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function o(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function a(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];e.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function LM(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const w=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(w){return!(w!==oi&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(w){const S=w===Hn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(w!==Sn&&w!==jn&&!S&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(w){if(w==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(Yt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Yt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Yt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),x=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),_=i.getParameter(i.MAX_SAMPLES),L=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:M,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:v,maxVaryings:x,maxFragmentUniforms:y,maxSamples:_,samples:L}}function TM(i){const t=this;let e=null,n=0,s=!1,r=!1;const o=new ai,a=new Kt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){const p=u.clippingPlanes,M=u.clipIntersection,m=u.clipShadows,g=i.get(u);if(!s||p===null||p.length===0||r&&!m)r?h(null):c();else{const v=r?0:n,x=v*4;let y=g.clippingState||null;l.value=y,y=h(p,d,x,f);for(let _=0;_!==x;++_)y[_]=e[_];g.clippingState=y,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,p){const M=u!==null?u.length:0;let m=null;if(M!==0){if(m=l.value,p!==!0||m===null){const g=f+M*4,v=d.matrixWorldInverse;a.getNormalMatrix(v),(m===null||m.length<g)&&(m=new Float32Array(g));for(let x=0,y=f;x!==M;++x,y+=4)o.copy(u[x]).applyMatrix4(v,a),o.normal.toArray(m,y),m[y+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=M,t.numIntersection=0,m}}class fc extends Un{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new xu(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new us(5,5,5),r=new tn({name:"CubemapFromEquirect",uniforms:Vs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:ln,blending:Ts});r.uniforms.tEquirect.value=e;const o=new ee(s,r),a=e.minFilter;return e.minFilter===In&&(e.minFilter=Ue),new uc(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}}const Vu=256,EM=3,CM=20,Yu=256,Xu=16,bM=3,AM=new X,DM=new Pt;class Qo{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new uc(1,10,null),this._boxMesh=new ee(new us(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){const{size:o=256,position:a=AM}=r,l=this._renderer;this._setSize(o);const c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);const u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,M=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,M===null&&(t.background=l.getClearColor(DM));const m=new uc(n,s,h);return m.position.copy(a),m.update(l,t),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=p,t.background=M,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Zu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Qu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Vu,kh(t))}_fromTexture(t,e){t.mapping===Cs||t.mapping===xr?this._setSize(t.image.length===0?Vu:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const n=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(n),n}_allocateTarget(){const t=this._cubeSize,e=Ku(t,!1,!1),n=Math.log2(t)-EM;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){const e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Ku(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,n){const s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;const o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===Cs||t.mapping===xr?(this._cubemapMaterial===null&&(this._cubemapMaterial=Zu()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Qu()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=NM(),this._integrationMaterial=RM());const e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Xu);for(let o=0;o<=n;o++){const a=Qo.lodToRoughness(o,n);if(o>n-bM)r.roughness.value=a,this._renderCube(t,o,this._integrationMaterial);else{const l=a>0?Math.log2(e)+.5*Math.log2(6/(Yu*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._renderCube(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=IM());const n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(t,0,n),s.envMap.value=t.texture,this._renderCube(r,0,n)}}function Ku(i,t,e){return new fc(i,{minFilter:In,generateMipmaps:t,type:Hn,colorSpace:po,depthBuffer:e})}function Fr(i,t,e){return new tn({name:i,uniforms:t,vertexShader:te.cube_vert,fragmentShader:e,side:ln,blending:Ts,depthTest:!1,depthWrite:!1})}function NM(){return Fr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Yu}u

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
	`)}function RM(){return Fr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Xu}},`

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
	`)}function IM(){return Fr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${CM}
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
	`)}function Qu(){return Fr("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Zu(){return Fr("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function PM(i){let t=new WeakMap,e=new WeakMap,n=null;function s(d,f=!1){return d==null?null:f?o(d):r(d)}function r(d){if(d&&d.isTexture){const f=d.mapping;if(f===ja||f===Ha)if(t.has(d)){const p=t.get(d).texture;return a(p,d.mapping)}else{const p=d.image;if(p&&p.height>0){const M=new fc(p.height);return M.fromEquirectangularTexture(i,d),t.set(d,M),d.addEventListener("dispose",c),a(M.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){const f=d.mapping,p=f===ja||f===Ha,M=f===Cs||f===xr;if(p||M){let m=e.get(d);const g=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return n===null&&(n=new Qo(i)),m=p?n.fromEquirectangular(d,m):n.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),m.texture;if(m!==void 0)return m.texture;{const v=d.image;return p&&v&&v.height>0||M&&v&&l(v)?(n===null&&(n=new Qo(i)),m=p?n.fromEquirectangular(d):n.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),d.addEventListener("dispose",h),m.texture):null}}}return d}function a(d,f){return f===ja?d.mapping=Cs:f===Ha&&(d.mapping=xr),d}function l(d){let f=0;const p=6;for(let M=0;M<p;M++)d[M]!==void 0&&f++;return f===p}function c(d){const f=d.target;f.removeEventListener("dispose",c);const p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function h(d){const f=d.target;f.removeEventListener("dispose",h);const p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function UM(i){const t={};function e(n){if(t[n]!==void 0)return t[n];const s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&Mo("WebGLRenderer: "+n+" extension not supported."),s}}}function OM(i,t,e,n){const s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(const m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);const M=r.get(p);M&&(t.remove(M),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,M){return s[M.id]!==void 0||(M.addEventListener("dispose",a),s[M.id]=new WeakRef(M),o.register(M,M.id,M),e.memory.geometries++),M}function h(p){const M=p.attributes;for(const m in M)t.update(M[m],i.ARRAY_BUFFER)}function u(p){const M=p.index,m=p.attributes.position;let g=0;if(m===void 0)return;const v=M!==null?M.array.length:m.array.length/3-1,x=m.count>=65535?iu:nu,y=new x(Math.ceil(v/3)*6,1),_=y.array;if(M!==null){const w=M.array;g=M.version;for(let S=0,T=0;S<v;S+=3){const E=w[S+0],C=w[S+1],N=w[S+2];_[T++]=E,_[T++]=C,_[T++]=C,_[T++]=N,_[T++]=N,_[T++]=E}}else{g=m.version;for(let w=0,S=0;w<v;w+=3){const T=w+0,E=w+1,C=w+2;_[S++]=T,_[S++]=E,_[S++]=E,_[S++]=C,_[S++]=C,_[S++]=T}}y.version=g;const L=r.get(p);L&&t.remove(L),r.set(p,y)}function d(p){const M=r.get(p);if(M){const m=p.index;m!==null&&M.version<m.version&&u(p)}else u(p);return r.get(p)}function f(){for(const p in s){const M=s[p].deref();M!==void 0&&l(M)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function zM(i,t,e){let n;function s(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,d){i.drawElements(n,d,r,u*o),e.update(d,n,1)}function c(u,d,f){f!==0&&(i.drawElementsInstanced(n,d,r,u*o,f),e.update(d,n,f))}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,f);let M=0;for(let m=0;m<f;m++)M+=d[m];e.update(M,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function FM(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:ce("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function kM(i,t,e){const n=new WeakMap,s=new ye;function r(o,a,l){const c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(a);if(d===void 0||d.count!==u){let T=function(){w.dispose(),n.delete(a),a.removeEventListener("dispose",T)};d!==void 0&&d.texture.dispose();const f=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,M=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],v=a.morphAttributes.color||[];let x=0;f===!0&&(x=1),p===!0&&(x=2),M===!0&&(x=3);let y=a.attributes.position.count*x,_=1;y>t.maxTextureSize&&(_=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);const L=new Float32Array(y*_*4*u),w=new Vh(L,y,_,u);w.type=jn,w.needsUpdate=!0;const S=x*4;for(let E=0;E<u;E++){const C=m[E],N=g[E],R=v[E],A=y*_*4*E;for(let U=0;U<C.count;U++){const z=U*S;f===!0&&(s.fromBufferAttribute(C,U),L[A+z+0]=s.x,L[A+z+1]=s.y,L[A+z+2]=s.z,L[A+z+3]=0),p===!0&&(s.fromBufferAttribute(N,U),L[A+z+4]=s.x,L[A+z+5]=s.y,L[A+z+6]=s.z,L[A+z+7]=0),M===!0&&(s.fromBufferAttribute(R,U),L[A+z+8]=s.x,L[A+z+9]=s.y,L[A+z+10]=s.z,L[A+z+11]=R.itemSize===4?s.w:1)}}d={count:u,texture:w,size:new Rt(y,_)},n.set(a,d),a.addEventListener("dispose",T)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let f=0;for(let M=0;M<c.length;M++)f+=c[M];const p=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function BM(i,t,e,n,s){let r=new WeakMap;function o(c){const h=s.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){const f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function a(){r=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}const GM={[gh]:"LINEAR_TONE_MAPPING",[xh]:"REINHARD_TONE_MAPPING",[vh]:"CINEON_TONE_MAPPING",[yh]:"ACES_FILMIC_TONE_MAPPING",[Sh]:"AGX_TONE_MAPPING",[Ga]:"NEUTRAL_TONE_MAPPING",[wh]:"CUSTOM_TONE_MAPPING"};function jM(i,t,e,n,s,r){const o=new Un(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let a=null,l=null,c=null;const h=new ze;h.setAttribute("position",new Te([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Te([0,2,0,0,2,0],2));const u=new rm({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new ee(h,u),f=new zu(-1,1,1,-1,0,1);let p=null,M=null,m=!1,g,v=null,x=[],y=!1;this.setSize=function(_,L){o.setSize(_,L),a!==null&&a.setSize(_,L),l!==null&&l.setSize(_,L);for(let w=0;w<x.length;w++){const S=x[w];S.setSize&&S.setSize(_,L)}},this.setEffects=function(_){x=_,y=x.length>0&&x[0].isRenderPass===!0;const L=o.width,w=o.height;x.length>0&&a===null&&(a=new Un(L,w,{type:Hn,depthBuffer:!1,stencilBuffer:!1}),l=new Un(L,w,{type:Hn,depthBuffer:!1,stencilBuffer:!1}));const S=s===!0&&x.some(T=>T.needsDepthTexture===!0);S!==(o.depthTexture!==null)&&(S===!0&&c===null&&(c=new hs(L,w),r===!0&&(c.format=vi,c.type=is)),o.dispose(),o.depthTexture=S?c:null,o.resolveDepthBuffer=S,o.storeMultisampledDepthBuffer=S);for(let T=0;T<x.length;T++){const E=x[T];E.setSize&&E.setSize(L,w),S&&E.needsDepthTexture===!0&&E.setDepthTexture&&E.setDepthTexture(c)}},this.begin=function(_,L){if(m||_.toneMapping===xi&&x.length===0)return!1;if(v=L,L!==null){const w=L.width,S=L.height;(o.width!==w||o.height!==S)&&this.setSize(w,S)}return y===!1&&_.setRenderTarget(o),g=_.toneMapping,_.toneMapping=xi,!0},this.hasRenderPass=function(){return y},this.end=function(_,L){_.toneMapping=g,m=!0;let w=o,S=a;for(let T=0;T<x.length;T++){const E=x[T];E.enabled!==!1&&(E.render(_,S,w,L),E.needsSwap!==!1&&(w=S,S=S===a?l:a))}if(p!==_.outputColorSpace||M!==_.toneMapping){p=_.outputColorSpace,M=_.toneMapping,u.defines={},oe.getTransfer(p)===me&&(u.defines.SRGB_TRANSFER="");const T=GM[M];T&&(u.defines[T]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=w.texture,_.setRenderTarget(v),_.render(d,f),v=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}const qu=new Le,Ju=new hs(1,1),$u=new vu(1),td=new Vh,ed=new mp,nd=new xu,id=[],sd=[],rd=new Float32Array(16),od=new Float32Array(9),ad=new Float32Array(4);function Qs(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=id[s];if(r===void 0&&(r=new Float32Array(s),id[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Qe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ze(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Zo(i,t){let e=sd[t];e===void 0&&(e=new Int32Array(t),sd[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function HM(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function WM(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Qe(e,t))return;i.uniform2fv(this.addr,t),Ze(e,t)}}function VM(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Qe(e,t))return;i.uniform3fv(this.addr,t),Ze(e,t)}}function YM(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Qe(e,t))return;i.uniform4fv(this.addr,t),Ze(e,t)}}function XM(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Qe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ze(e,t)}else{if(Qe(e,n))return;ad.set(n),i.uniformMatrix2fv(this.addr,!1,ad),Ze(e,n)}}function KM(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Qe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ze(e,t)}else{if(Qe(e,n))return;od.set(n),i.uniformMatrix3fv(this.addr,!1,od),Ze(e,n)}}function QM(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Qe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ze(e,t)}else{if(Qe(e,n))return;rd.set(n),i.uniformMatrix4fv(this.addr,!1,rd),Ze(e,n)}}function ZM(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function qM(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Qe(e,t))return;i.uniform2iv(this.addr,t),Ze(e,t)}}function JM(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Qe(e,t))return;i.uniform3iv(this.addr,t),Ze(e,t)}}function $M(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Qe(e,t))return;i.uniform4iv(this.addr,t),Ze(e,t)}}function tg(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function eg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Qe(e,t))return;i.uniform2uiv(this.addr,t),Ze(e,t)}}function ng(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Qe(e,t))return;i.uniform3uiv(this.addr,t),Ze(e,t)}}function ig(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Qe(e,t))return;i.uniform4uiv(this.addr,t),Ze(e,t)}}function qo(i){return i.version===0&&(i.compareFunction=Rh,i.needsUpdate=!0),i}function sg(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=qo(Ju):r=qu,e.setTexture2D(t||r,s)}function rg(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||ed,s)}function og(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=qo($u):r=nd,e.setTextureCube(t||r,s)}function ag(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||td,s)}function lg(i){switch(i){case 5126:return HM;case 35664:return WM;case 35665:return VM;case 35666:return YM;case 35674:return XM;case 35675:return KM;case 35676:return QM;case 5124:case 35670:return ZM;case 35667:case 35671:return qM;case 35668:case 35672:return JM;case 35669:case 35673:return $M;case 5125:return tg;case 36294:return eg;case 36295:return ng;case 36296:return ig;case 35678:case 36198:case 36298:case 36306:case 35682:return sg;case 35679:case 36299:case 36307:return rg;case 35680:case 36300:case 36308:case 36293:return og;case 36289:case 36303:case 36311:case 36292:return ag}}function cg(i,t){i.uniform1fv(this.addr,t)}function hg(i,t){const e=Qs(t,this.size,2);i.uniform2fv(this.addr,e)}function ug(i,t){const e=Qs(t,this.size,3);i.uniform3fv(this.addr,e)}function dg(i,t){const e=Qs(t,this.size,4);i.uniform4fv(this.addr,e)}function fg(i,t){const e=Qs(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function pg(i,t){const e=Qs(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function mg(i,t){const e=Qs(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Mg(i,t){i.uniform1iv(this.addr,t)}function gg(i,t){i.uniform2iv(this.addr,t)}function xg(i,t){i.uniform3iv(this.addr,t)}function vg(i,t){i.uniform4iv(this.addr,t)}function yg(i,t){i.uniform1uiv(this.addr,t)}function wg(i,t){i.uniform2uiv(this.addr,t)}function Sg(i,t){i.uniform3uiv(this.addr,t)}function _g(i,t){i.uniform4uiv(this.addr,t)}function Lg(i,t,e){const n=this.cache,s=t.length,r=Zo(e,s);Qe(n,r)||(i.uniform1iv(this.addr,r),Ze(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=qo(Ju):o=qu;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function Tg(i,t,e){const n=this.cache,s=t.length,r=Zo(e,s);Qe(n,r)||(i.uniform1iv(this.addr,r),Ze(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||ed,r[o])}function Eg(i,t,e){const n=this.cache,s=t.length,r=Zo(e,s);Qe(n,r)||(i.uniform1iv(this.addr,r),Ze(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=qo($u):o=nd;for(let a=0;a!==s;++a)e.setTextureCube(t[a]||o,r[a])}function Cg(i,t,e){const n=this.cache,s=t.length,r=Zo(e,s);Qe(n,r)||(i.uniform1iv(this.addr,r),Ze(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||td,r[o])}function bg(i){switch(i){case 5126:return cg;case 35664:return hg;case 35665:return ug;case 35666:return dg;case 35674:return fg;case 35675:return pg;case 35676:return mg;case 5124:case 35670:return Mg;case 35667:case 35671:return gg;case 35668:case 35672:return xg;case 35669:case 35673:return vg;case 5125:return yg;case 36294:return wg;case 36295:return Sg;case 36296:return _g;case 35678:case 36198:case 36298:case 36306:case 35682:return Lg;case 35679:case 36299:case 36307:return Tg;case 35680:case 36300:case 36308:case 36293:return Eg;case 36289:case 36303:case 36311:case 36292:return Cg}}class Ag{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=lg(e.type)}}class Dg{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=bg(e.type)}}class Ng{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],n)}}}const pc=/(\w+)(\])?(\[|\.)?/g;function ld(i,t){i.seq.push(t),i.map[t.id]=t}function Rg(i,t,e){const n=i.name,s=n.length;for(pc.lastIndex=0;;){const r=pc.exec(n),o=pc.lastIndex;let a=r[1];const l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){ld(e,c===void 0?new Ag(a,i,t):new Dg(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new Ng(a),ld(e,u)),e=u}}}class Jo{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){const a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);Rg(a,l,this)}const s=[],r=[];for(const o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&n.push(o)}return n}}function cd(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const Ig=37297;let Pg=0;function Ug(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}const hd=new Kt;function Og(i){oe._getMatrix(hd,oe.workingColorSpace,i);const t=`mat3( ${hd.elements.map(e=>e.toFixed(4))} )`;switch(oe.getTransfer(i)){case mo:return[t,"LinearTransferOETF"];case me:return[t,"sRGBTransferOETF"];default:return Yt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function ud(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";const o=/ERROR: 0:(\d+)/.exec(r);if(o){const a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+Ug(i.getShaderSource(t),a)}else return r}function zg(i,t){const e=Og(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Fg={[gh]:"Linear",[xh]:"Reinhard",[vh]:"Cineon",[yh]:"ACESFilmic",[Sh]:"AgX",[Ga]:"Neutral",[wh]:"Custom"};function kg(i,t){const e=Fg[t];return e===void 0?(Yt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const $o=new X;function Bg(){oe.getLuminanceCoefficients($o);const i=$o.x.toFixed(4),t=$o.y.toFixed(4),e=$o.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Gg(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(kr).join(`
`)}function jg(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Hg(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),o=r.name;let a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function kr(i){return i!==""}function dd(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function fd(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Wg=/^[ \t]*#include +<([\w\d./]+)>/gm;function mc(i){return i.replace(Wg,Vg)}function Vg(i,t){const e=te[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return mc(e)}const Yg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function pd(i){return i.replace(Yg,Xg)}function Xg(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function md(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}const Kg={[Ls]:"SHADOWMAP_TYPE_PCF",[mr]:"SHADOWMAP_TYPE_VSM"};function Qg(i){return Kg[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const Zg={[xr]:"ENVMAP_MODE_REFRACTION"};function qg(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Zg[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Jg={[so]:"ENVMAP_BLENDING_MULTIPLY",[P0]:"ENVMAP_BLENDING_MIX",[U0]:"ENVMAP_BLENDING_ADD"};function $g(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Jg[i.combine]||"ENVMAP_BLENDING_NONE"}function tx(i,t,e,n){const s=i.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const l=Qg(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=qg(e),u=$g(e),d=Gg(e),f=jg(r),p=s.createProgram();let M,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(M=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(kr).join(`
`),M.length>0&&(M+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(kr).join(`
`),m.length>0&&(m+=`
`)):(M=[md(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(kr).join(`
`),m=[md(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==xi?"#define TONE_MAPPING":"",e.toneMapping!==xi?te.tonemapping_pars_fragment:"",e.toneMapping!==xi?kg("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",te.colorspace_pars_fragment,zg("linearToOutputTexel",e.outputColorSpace),Bg(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(kr).join(`
`)),o=mc(o),o=dd(o,e),o=fd(o,e),a=mc(a),a=dd(a,e),a=fd(a,e),o=pd(o),a=pd(a),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,M=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+M,m=["#define varying in",e.glslVersion===Ph?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ph?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const v=g+M+o,x=g+m+a,y=cd(s,s.VERTEX_SHADER,v),_=cd(s,s.FRAGMENT_SHADER,x);s.attachShader(p,y),s.attachShader(p,_),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function L(E){if(i.debug.checkShaderErrors){const C=s.getProgramInfoLog(p)||"",N=s.getShaderInfoLog(y)||"",R=s.getShaderInfoLog(_)||"",A=C.trim(),U=N.trim(),z=R.trim();let G=!0,B=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(G=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,y,_);else{const F=ud(s,y,"vertex"),Z=ud(s,_,"fragment");ce("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+A+`
`+F+`
`+Z)}else A!==""?Yt("WebGLProgram: Program Info Log:",A):(U===""||z==="")&&(B=!1);B&&(E.diagnostics={runnable:G,programLog:A,vertexShader:{log:U,prefix:M},fragmentShader:{log:z,prefix:m}})}s.deleteShader(y),s.deleteShader(_),w=new Jo(s,p),S=Hg(s,p)}let w;this.getUniforms=function(){return w===void 0&&L(this),w};let S;this.getAttributes=function(){return S===void 0&&L(this),S};let T=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=s.getProgramParameter(p,Ig)),T},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Pg++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=y,this.fragmentShader=_,this}let ex=0;class nx{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){const s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new ix(t),e.set(t,n)),n}}class ix{constructor(t){this.id=ex++,this.code=t,this.usedTimes=0}}function sx(i){return i===Bi||i===uo||i===fo}function rx(i,t,e,n,s,r){const o=new Ul,a=new nx,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(w){return l.add(w),w===0?"uv":`uv${w}`}function p(w,S,T,E,C,N){const R=E.fog,A=C.geometry,U=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?E.environment:null,z=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap,G=t.get(w.envMap||U,z),B=d[w.type];let F=n.precision;w.precision!==null&&(F=n.getMaxPrecision(w.precision),F!==w.precision&&Yt("WebGLProgram.getParameters:",w.precision,"not supported, using",F,"instead."));const Z=A.morphAttributes.position||A.morphAttributes.normal||A.morphAttributes.color,$=Z!==void 0?Z.length:0;let V=0;A.morphAttributes.position!==void 0&&(V=1),A.morphAttributes.normal!==void 0&&(V=2),A.morphAttributes.color!==void 0&&(V=3);let q,I,H,tt;if(B){const vt=ci[B];q=vt.vertexShader,I=vt.fragmentShader}else{q=w.vertexShader,I=w.fragmentShader;const vt=a.getVertexShaderStage(w),Gt=a.getFragmentShaderStage(w);a.update(w,vt,Gt),H=vt.id,tt=Gt.id}const J=i.getRenderTarget(),W=i.state.buffers.depth.getReversed(),rt=C.isInstancedMesh===!0,mt=C.isBatchedMesh===!0,at=!!w.map,xt=!!w.matcap,wt=!!G,St=wt&&G.isPMREMTexture===!0,kt=!!w.aoMap,Vt=!!w.lightMap,de=!!w.bumpMap&&w.wireframe===!1,Ut=!!w.normalMap,Qt=!!w.displacementMap,Me=!!w.emissiveMap,fe=!!w.metalnessMap,he=!!w.roughnessMap,Ee=w.anisotropy>0,Y=w.clearcoat>0,ge=w.diffuseRoughness>0,jt=w.dispersion>0,qt=w.retroreflectivity>0,bt=w.iridescence>0,Ne=w.sheen>0,Ht=w.transmission>0,Xt=Ee&&!!w.anisotropyMap,O=Y&&!!w.clearcoatMap,b=Y&&!!w.clearcoatNormalMap,et=Y&&!!w.clearcoatRoughnessMap,ft=ge&&!!w.diffuseRoughnessMap,Q=bt&&!!w.iridescenceMap,Mt=bt&&!!w.iridescenceThicknessMap,Et=Ne&&!!w.sheenColorMap,ut=Ne&&!!w.sheenRoughnessMap,dt=!!w.specularMap,_t=!!w.specularColorMap,j=!!w.specularIntensityMap,pt=Ht&&!!w.transmissionMap,ht=Ht&&!!w.thicknessMap,Lt=!!w.gradientMap,yt=!!w.alphaMap,Tt=w.alphaTest>0,ct=!!w.alphaHash,ot=!!w.extensions;let st=xi;w.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(st=i.toneMapping);const Ct=St?G.isCompressedCubeTexture?G.image[0].mipmaps:G.mipmaps:null,gt={shaderID:B,shaderType:w.type,shaderName:w.name,vertexShader:q,fragmentShader:I,defines:w.defines,customVertexShaderID:H,customFragmentShaderID:tt,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:F,batching:mt,batchingColor:mt&&C._colorsTexture!==null,instancing:rt,instancingColor:rt&&C.instanceColor!==null,instancingMorph:rt&&C.morphTexture!==null,outputColorSpace:J===null?i.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:oe.workingColorSpace,alphaToCoverage:!!w.alphaToCoverage,map:at,matcap:xt,envMap:wt,envMapMode:wt&&G.mapping,envMapPMREM:St,envMapMaxLod:St?Ct.length-1:null,envMapSize:St?Ct[0].width:null,aoMap:kt,lightMap:Vt,bumpMap:de,normalMap:Ut,displacementMap:Qt,emissiveMap:Me,normalMapObjectSpace:Ut&&w.normalMapType===F0,normalMapTangentSpace:Ut&&w.normalMapType===bs,packedNormalMap:Ut&&w.normalMapType===bs&&sx(w.normalMap.format),metalnessMap:fe,roughnessMap:he,anisotropy:Ee,anisotropyMap:Xt,clearcoat:Y,clearcoatMap:O,clearcoatNormalMap:b,clearcoatRoughnessMap:et,diffuseRoughness:ge,diffuseRoughnessMap:ft,dispersion:jt,retroreflection:qt,iridescence:bt,iridescenceMap:Q,iridescenceThicknessMap:Mt,sheen:Ne,sheenColorMap:Et,sheenRoughnessMap:ut,specularMap:dt,specularColorMap:_t,specularIntensityMap:j,transmission:Ht,transmissionMap:pt,thicknessMap:ht,gradientMap:Lt,opaque:w.transparent===!1&&w.blending===Mr&&w.alphaToCoverage===!1,alphaMap:yt,alphaTest:Tt,alphaHash:ct,combine:w.combine,mapUv:at&&f(w.map.channel),aoMapUv:kt&&f(w.aoMap.channel),lightMapUv:Vt&&f(w.lightMap.channel),bumpMapUv:de&&f(w.bumpMap.channel),normalMapUv:Ut&&f(w.normalMap.channel),displacementMapUv:Qt&&f(w.displacementMap.channel),emissiveMapUv:Me&&f(w.emissiveMap.channel),metalnessMapUv:fe&&f(w.metalnessMap.channel),roughnessMapUv:he&&f(w.roughnessMap.channel),anisotropyMapUv:Xt&&f(w.anisotropyMap.channel),clearcoatMapUv:O&&f(w.clearcoatMap.channel),clearcoatNormalMapUv:b&&f(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:et&&f(w.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ft&&f(w.diffuseRoughnessMap.channel),iridescenceMapUv:Q&&f(w.iridescenceMap.channel),iridescenceThicknessMapUv:Mt&&f(w.iridescenceThicknessMap.channel),sheenColorMapUv:Et&&f(w.sheenColorMap.channel),sheenRoughnessMapUv:ut&&f(w.sheenRoughnessMap.channel),specularMapUv:dt&&f(w.specularMap.channel),specularColorMapUv:_t&&f(w.specularColorMap.channel),specularIntensityMapUv:j&&f(w.specularIntensityMap.channel),transmissionMapUv:pt&&f(w.transmissionMap.channel),thicknessMapUv:ht&&f(w.thicknessMap.channel),alphaMapUv:yt&&f(w.alphaMap.channel),vertexTangents:!!A.attributes.tangent&&(Ut||Ee),vertexNormals:!!A.attributes.normal,vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!A.attributes.color&&A.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!A.attributes.uv&&(at||yt),fog:!!R,useFog:w.fog===!0,fogExp2:!!R&&R.isFogExp2,flatShading:w.wireframe===!1&&(w.flatShading===!0||A.attributes.normal===void 0&&Ut===!1&&(w.isMeshLambertMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isMeshPhysicalMaterial)),sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:W,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:A.attributes.position!==void 0,morphTargets:A.morphAttributes.position!==void 0,morphNormals:A.morphAttributes.normal!==void 0,morphColors:A.morphAttributes.color!==void 0,morphTargetsCount:$,morphTextureStride:V,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numLightProbeGrids:N.filter(vt=>vt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:w.dithering,shadowMapEnabled:i.shadowMap.enabled&&T.length>0,shadowMapType:i.shadowMap.type,toneMapping:st,decodeVideoTexture:at&&w.map.isVideoTexture===!0&&oe.getTransfer(w.map.colorSpace)===me,decodeVideoTextureEmissive:Me&&w.emissiveMap.isVideoTexture===!0&&oe.getTransfer(w.emissiveMap.colorSpace)===me,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===be,flipSided:w.side===ln,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:ot&&w.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ot&&w.extensions.multiDraw===!0||mt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return gt.vertexUv1s=l.has(1),gt.vertexUv2s=l.has(2),gt.vertexUv3s=l.has(3),l.clear(),gt}function M(w){const S=[];if(w.shaderID?S.push(w.shaderID):(S.push(w.customVertexShaderID),S.push(w.customFragmentShaderID)),w.defines!==void 0)for(const T in w.defines)S.push(T),S.push(w.defines[T]);return w.isRawShaderMaterial===!1&&(m(S,w),g(S,w),S.push(i.outputColorSpace)),S.push(w.customProgramCacheKey),S.join()}function m(w,S){w.push(S.precision),w.push(S.outputColorSpace),w.push(S.envMapMode),w.push(S.envMapPMREM),w.push(S.envMapMaxLod),w.push(S.envMapSize),w.push(S.mapUv),w.push(S.alphaMapUv),w.push(S.lightMapUv),w.push(S.aoMapUv),w.push(S.bumpMapUv),w.push(S.normalMapUv),w.push(S.displacementMapUv),w.push(S.emissiveMapUv),w.push(S.metalnessMapUv),w.push(S.roughnessMapUv),w.push(S.anisotropyMapUv),w.push(S.clearcoatMapUv),w.push(S.clearcoatNormalMapUv),w.push(S.clearcoatRoughnessMapUv),w.push(S.diffuseRoughnessMapUv),w.push(S.iridescenceMapUv),w.push(S.iridescenceThicknessMapUv),w.push(S.sheenColorMapUv),w.push(S.sheenRoughnessMapUv),w.push(S.specularMapUv),w.push(S.specularColorMapUv),w.push(S.specularIntensityMapUv),w.push(S.transmissionMapUv),w.push(S.thicknessMapUv),w.push(S.combine),w.push(S.fogExp2),w.push(S.sizeAttenuation),w.push(S.morphTargetsCount),w.push(S.numSunLights),w.push(S.numDirLights),w.push(S.numPointLights),w.push(S.numSpotLights),w.push(S.numSpotLightMaps),w.push(S.numHemiLights),w.push(S.numRectAreaLights),w.push(S.numSunLightShadows),w.push(S.numDirLightShadows),w.push(S.numPointLightShadows),w.push(S.numSpotLightShadows),w.push(S.numSpotLightShadowsWithMaps),w.push(S.numLightProbes),w.push(S.numLightProbeGrids),w.push(S.shadowMapType),w.push(S.toneMapping),w.push(S.numClippingPlanes),w.push(S.numClipIntersection),w.push(S.depthPacking)}function g(w,S){o.disableAll(),S.instancing&&o.enable(0),S.instancingColor&&o.enable(1),S.instancingMorph&&o.enable(2),S.matcap&&o.enable(3),S.envMap&&o.enable(4),S.normalMapObjectSpace&&o.enable(5),S.normalMapTangentSpace&&o.enable(6),S.clearcoat&&o.enable(7),S.iridescence&&o.enable(8),S.alphaTest&&o.enable(9),S.vertexColors&&o.enable(10),S.vertexAlphas&&o.enable(11),S.vertexUv1s&&o.enable(12),S.vertexUv2s&&o.enable(13),S.vertexUv3s&&o.enable(14),S.vertexTangents&&o.enable(15),S.anisotropy&&o.enable(16),S.alphaHash&&o.enable(17),S.batching&&o.enable(18),S.dispersion&&o.enable(19),S.retroreflection&&o.enable(24),S.diffuseRoughness&&o.enable(25),S.batchingColor&&o.enable(20),S.gradientMap&&o.enable(21),S.packedNormalMap&&o.enable(22),S.vertexNormals&&o.enable(23),w.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),S.numLightProbeGrids>0&&o.enable(22),S.hasPositionAttribute&&o.enable(23),w.push(o.mask)}function v(w){const S=d[w.type];let T;if(S){const E=ci[S];T=nm.clone(E.uniforms)}else T=w.uniforms;return T}function x(w,S){let T=h.get(S);return T!==void 0?++T.usedTimes:(T=new tx(i,S,w,s),c.push(T),h.set(S,T)),T}function y(w){if(--w.usedTimes===0){const S=c.indexOf(w);c[S]=c[c.length-1],c.pop(),h.delete(w.cacheKey),w.destroy()}}function _(w){a.remove(w)}function L(){a.dispose()}return{getParameters:p,getProgramCacheKey:M,getUniforms:v,acquireProgram:x,releaseProgram:y,releaseShaderCache:_,programs:c,dispose:L}}function ox(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function ax(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Md(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function gd(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function a(d,f,p,M,m,g){let v=i[t];return v===void 0?(v={id:d.id,object:d,geometry:f,material:p,materialVariant:o(d),groupOrder:M,renderOrder:d.renderOrder,z:m,group:g},i[t]=v):(v.id=d.id,v.object=d,v.geometry=f,v.material=p,v.materialVariant=o(d),v.groupOrder=M,v.renderOrder=d.renderOrder,v.z=m,v.group=g),t++,v}function l(d,f,p,M,m,g,v){v.reversedDepth===!0&&(m=-m);const x=a(d,f,p,M,m,g);p.transmission>0?n.push(x):p.transparent===!0?s.push(x):e.push(x)}function c(d,f,p,M,m,g){const v=a(d,f,p,M,m,g);p.transmission>0?n.unshift(v):p.transparent===!0?s.unshift(v):e.unshift(v)}function h(d,f){e.length>1&&e.sort(d||ax),n.length>1&&n.sort(f||Md),s.length>1&&s.sort(f||Md)}function u(){for(let d=t,f=i.length;d<f;d++){const p=i[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function lx(){let i=new WeakMap;function t(n,s){const r=i.get(n);let o;return r===void 0?(o=new gd,i.set(n,[o])):s>=r.length?(o=new gd,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function cx(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new X,color:new Pt};break;case"SpotLight":e={position:new X,direction:new X,color:new Pt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new X,color:new Pt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new X,skyColor:new Pt,groundColor:new Pt};break;case"RectAreaLight":e={color:new Pt,position:new X,halfWidth:new X,halfHeight:new X};break}return i[t.id]=e,e}}}function hx(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Rt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Rt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Rt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let ux=0;function dx(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function fx(i){const t=new cx,e=hx(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new X);const s=new X,r=new $t,o=new $t;function a(c){let h=0,u=0,d=0;for(let N=0;N<9;N++)n.probe[N].set(0,0,0);let f=0,p=0,M=0,m=0,g=0,v=0,x=0,y=0,_=0,L=0,w=0,S=0,T=0,E=0;c.sort(dx);for(let N=0,R=c.length;N<R;N++){const A=c[N],U=A.color,z=A.intensity,G=A.distance;let B=null;if(A.shadow&&A.shadow.map&&(A.shadow.map.texture.format===Bi?B=A.shadow.map.texture:B=A.shadow.map.depthTexture||A.shadow.map.texture),A.isAmbientLight)h+=U.r*z,u+=U.g*z,d+=U.b*z;else if(A.isLightProbe){for(let F=0;F<9;F++)n.probe[F].addScaledVector(A.sh.coefficients[F],z);E++}else if(A.isSunLight){const F=t.get(A);if(F.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){const Z=A.shadow,$=e.get(A);$.shadowIntensity=Z.intensity,$.shadowBias=Z.bias,$.shadowNormalBias=Z.normalBias,$.shadowRadius=Z.radius,$.shadowMapSize.copy(Z.mapSize).multiply(Z.getFrameExtents()),n.sunShadow[p]=$,n.sunShadowMap[p]=B;const V=Z.getViewportCount();for(let q=0;q<V;q++)n.sunShadowMatrix[M+q]=Z.getMatrix(q),n.sunShadowCascade[M+q]=Z._cascadeData[q];M+=V,p++}n.sun[f]=F,f++}else if(A.isDirectionalLight){const F=t.get(A);if(F.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){const Z=A.shadow,$=e.get(A);$.shadowIntensity=Z.intensity,$.shadowBias=Z.bias,$.shadowNormalBias=Z.normalBias,$.shadowRadius=Z.radius,$.shadowMapSize=Z.mapSize,n.directionalShadow[m]=$,n.directionalShadowMap[m]=B,n.directionalShadowMatrix[m]=A.shadow.matrix,_++}n.directional[m]=F,m++}else if(A.isSpotLight){const F=t.get(A);F.position.setFromMatrixPosition(A.matrixWorld),F.color.copy(U).multiplyScalar(z),F.distance=G,F.coneCos=Math.cos(A.angle),F.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),F.decay=A.decay,n.spot[v]=F;const Z=A.shadow;if(A.map&&(n.spotLightMap[S]=A.map,S++,Z.updateMatrices(A),A.castShadow&&T++),n.spotLightMatrix[v]=Z.matrix,A.castShadow){const $=e.get(A);$.shadowIntensity=Z.intensity,$.shadowBias=Z.bias,$.shadowNormalBias=Z.normalBias,$.shadowRadius=Z.radius,$.shadowMapSize=Z.mapSize,n.spotShadow[v]=$,n.spotShadowMap[v]=B,w++}v++}else if(A.isRectAreaLight){const F=t.get(A);F.color.copy(U).multiplyScalar(z),F.halfWidth.set(A.width*.5,0,0),F.halfHeight.set(0,A.height*.5,0),n.rectArea[x]=F,x++}else if(A.isPointLight){const F=t.get(A);if(F.color.copy(A.color).multiplyScalar(A.intensity),F.distance=A.distance,F.decay=A.decay,A.castShadow){const Z=A.shadow,$=e.get(A);$.shadowIntensity=Z.intensity,$.shadowBias=Z.bias,$.shadowNormalBias=Z.normalBias,$.shadowRadius=Z.radius,$.shadowMapSize=Z.mapSize,$.shadowCameraNear=Z.camera.near,$.shadowCameraFar=Z.camera.far,n.pointShadow[g]=$,n.pointShadowMap[g]=B,n.pointShadowMatrix[g]=A.shadow.matrix,L++}n.point[g]=F,g++}else if(A.isHemisphereLight){const F=t.get(A);F.skyColor.copy(A.color).multiplyScalar(z),F.groundColor.copy(A.groundColor).multiplyScalar(z),n.hemi[y]=F,y++}}x>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Nt.LTC_FLOAT_1,n.rectAreaLTC2=Nt.LTC_FLOAT_2):(n.rectAreaLTC1=Nt.LTC_HALF_1,n.rectAreaLTC2=Nt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const C=n.hash;(C.sunLength!==f||C.directionalLength!==m||C.pointLength!==g||C.spotLength!==v||C.rectAreaLength!==x||C.hemiLength!==y||C.numSunShadows!==p||C.numDirectionalShadows!==_||C.numPointShadows!==L||C.numSpotShadows!==w||C.numSpotMaps!==S||C.numLightProbes!==E)&&(n.sun.length=f,n.directional.length=m,n.spot.length=v,n.rectArea.length=x,n.point.length=g,n.hemi.length=y,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=M,n.sunShadowCascade.length=M,n.directionalShadow.length=_,n.directionalShadowMap.length=_,n.directionalShadowMatrix.length=_,n.pointShadow.length=L,n.pointShadowMap.length=L,n.pointShadowMatrix.length=L,n.spotShadow.length=w,n.spotShadowMap.length=w,n.spotLightMatrix.length=w+S-T,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=E,C.sunLength=f,C.directionalLength=m,C.pointLength=g,C.spotLength=v,C.rectAreaLength=x,C.hemiLength=y,C.numSunShadows=p,C.numDirectionalShadows=_,C.numPointShadows=L,C.numSpotShadows=w,C.numSpotMaps=S,C.numLightProbes=E,n.version=ux++)}function l(c,h){let u=0,d=0,f=0,p=0,M=0,m=0;const g=h.matrixWorldInverse;for(let v=0,x=c.length;v<x;v++){const y=c[v];if(y.isSunLight){const _=n.sun[u];_.direction.setFromMatrixPosition(y.matrixWorld),_.direction.transformDirection(g),u++}else if(y.isDirectionalLight){const _=n.directional[d];_.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(g),d++}else if(y.isSpotLight){const _=n.spot[p];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),_.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(g),p++}else if(y.isRectAreaLight){const _=n.rectArea[M];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),o.identity(),r.copy(y.matrixWorld),r.premultiply(g),o.extractRotation(r),_.halfWidth.set(y.width*.5,0,0),_.halfHeight.set(0,y.height*.5,0),_.halfWidth.applyMatrix4(o),_.halfHeight.applyMatrix4(o),M++}else if(y.isPointLight){const _=n.point[f];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),f++}else if(y.isHemisphereLight){const _=n.hemi[m];_.direction.setFromMatrixPosition(y.matrixWorld),_.direction.transformDirection(g),m++}}}return{setup:a,setupView:l,state:n}}function xd(i){const t=new fx(i),e=[],n=[],s=[];function r(u){h.camera=u,e.length=0,n.length=0,s.length=0}function o(u){u.isLightProbeGrid?s.push(u):e.push(u)}function a(u){n.push(u)}function l(){t.setup(e),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(e,u)}const h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function px(i){let t=new WeakMap;function e(s,r=0){const o=t.get(s);let a;return o===void 0?(a=new xd(i),t.set(s,[a])):r>=o.length?(a=new xd(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}const mx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Mx=`uniform sampler2D shadow_pass;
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
}`,gx=[new X(1,0,0),new X(-1,0,0),new X(0,1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1)],xx=[new X(0,-1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1),new X(0,-1,0),new X(0,-1,0)],vd=new $t,Br=new X,Mc=new X;function vx(i,t,e){let n=new Hs;const s=new Rt,r=new Rt,o=new ye,a=new Du,anDepthI=new Du,anDepthC=new Du,l=new lm,c={},h=e.maxTextureSize,u={[ii]:ln,[ln]:ii,[be]:be},d=new tn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Rt},radius:{value:4}},vertexShader:mx,fragmentShader:Mx}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const p=new ze;p.setAttribute("position",new Ie(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const M=new ee(p,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ls;let g=this.type;this.render=function(L,w,S){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||L.length===0)return;this.type===m0&&(Yt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ls);const T=i.getRenderTarget(),E=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),N=i.state;N.setBlending(Ts),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const R=g!==this.type;R&&w.traverse(function(A){A.material&&(Array.isArray(A.material)?A.material.forEach(U=>U.needsUpdate=!0):A.material.needsUpdate=!0)});for(let A=0,U=L.length;A<U;A++){const z=L[A],G=z.shadow;if(G===void 0){Yt("WebGLShadowMap:",z,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);const B=G.getFrameExtents();s.multiply(B),r.copy(G.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/B.x),s.x=r.x*B.x,G.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/B.y),s.y=r.y*B.y,G.mapSize.y=r.y));const F=i.state.buffers.depth.getReversed();if(G.camera._reversedDepth=F,G.map===null||R===!0){if(G.map!==null&&(G.map.depthTexture!==null&&(G.map.depthTexture.dispose(),G.map.depthTexture=null),G.map.dispose()),this.type===mr){if(z.isPointLight){Yt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}G.map=new Un(s.x,s.y,{format:Bi,type:Hn,minFilter:Ue,magFilter:Ue,generateMipmaps:!1}),G.map.texture.name=z.name+".shadowMap",G.map.depthTexture=new hs(s.x,s.y,jn),G.map.depthTexture.name=z.name+".shadowMapDepth",G.map.depthTexture.format=ki,G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=Ke,G.map.depthTexture.magFilter=Ke}else z.isPointLight?(G.map=new fc(s.x),G.map.depthTexture=new vu(s.x,ri)):(G.map=new Un(s.x,s.y),G.map.depthTexture=new hs(s.x,s.y,ri)),G.map.depthTexture.name=z.name+".shadowMap",G.map.depthTexture.format=ki,this.type===Ls?(G.map.depthTexture.compareFunction=F?Nh:Dh,G.map.depthTexture.minFilter=Ue,G.map.depthTexture.magFilter=Ue):(G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=Ke,G.map.depthTexture.magFilter=Ke);G.camera.updateProjectionMatrix()}G.map.isWebGLCubeRenderTarget!==!0&&(G.map.width!==s.x||G.map.height!==s.y)&&G.map.setSize(s.x,s.y);const Z=G.map.isWebGLCubeRenderTarget?6:G.getViewportCount();z.isPointLight!==!0&&G.updateMatrices(z,S);const $=G.camera.layers.mask&4294967294?G.camera.layers:S.layers;for(let V=0;V<Z;V++){const q=G.getCamera(V);if(z.isPointLight){const I=G.camera,H=G.matrix,tt=z.distance||I.far;tt!==I.far&&(I.far=tt,I.updateProjectionMatrix()),Br.setFromMatrixPosition(z.matrixWorld),I.position.copy(Br),Mc.copy(I.position),Mc.add(gx[V]),I.up.copy(xx[V]),I.lookAt(Mc),I.updateMatrixWorld(),H.makeTranslation(-Br.x,-Br.y,-Br.z),vd.multiplyMatrices(I.projectionMatrix,I.matrixWorldInverse),G._frustum.setFromProjectionMatrix(vd,I.coordinateSystem,I.reversedDepth)}if(G.map.isWebGLCubeRenderTarget)i.setRenderTarget(G.map,V),i.clear();else{V===0&&(i.setRenderTarget(G.map),i.clear());const I=G.getViewport(V);o.set(r.x*I.x,r.y*I.y,r.x*I.z,r.y*I.w),N.viewport(o)}n=G.getFrustum(V),y(w,S,q,z,$,this.type)}G.isPointLightShadow!==!0&&this.type===mr&&v(G,S),G.needsUpdate=!1}g=this.type,m.needsUpdate=!1,i.setRenderTarget(T,E,C)};function v(L,w){const S=t.update(M);d.defines.VSM_SAMPLES!==L.blurSamples&&(d.defines.VSM_SAMPLES=L.blurSamples,f.defines.VSM_SAMPLES=L.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),L.mapPass===null?L.mapPass=new Un(s.x,s.y,{format:Bi,type:Hn}):(L.mapPass.width!==L.map.width||L.mapPass.height!==L.map.height)&&L.mapPass.setSize(L.map.width,L.map.height),d.uniforms.shadow_pass.value=L.map.depthTexture,d.uniforms.resolution.value.set(L.map.width,L.map.height),d.uniforms.radius.value=L.radius,i.setRenderTarget(L.mapPass),i.clear(),i.renderBufferDirect(w,null,S,d,M,null),f.uniforms.shadow_pass.value=L.mapPass.texture,f.uniforms.resolution.value.set(L.map.width,L.map.height),f.uniforms.radius.value=L.radius,i.setRenderTarget(L.map),i.clear(),i.renderBufferDirect(w,null,S,f,M,null)}function x(L,w,S,T){let E=null;const C=S.isPointLight===!0?L.customDistanceMaterial:L.customDepthMaterial;if(C!==void 0)E=C;else if(E=S.isPointLight===!0?l:L.isInstancedMesh?L.instanceColor?anDepthC:anDepthI:a,i.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0||w.alphaToCoverage===!0){const N=E.uuid,R=w.uuid;let A=c[N];A===void 0&&(A={},c[N]=A);let U=A[R];U===void 0&&(U=E.clone(),A[R]=U,w.addEventListener("dispose",_)),E=U}if(E.visible=w.visible,E.wireframe=w.wireframe,T===mr?E.side=w.shadowSide!==null?w.shadowSide:w.side:E.side=w.shadowSide!==null?w.shadowSide:u[w.side],E.alphaMap=w.alphaMap,E.alphaTest=w.alphaToCoverage===!0?.5:w.alphaTest,E.map=w.map,E.clipShadows=w.clipShadows,E.clippingPlanes=w.clippingPlanes,E.clipIntersection=w.clipIntersection,E.displacementMap=w.displacementMap,E.displacementScale=w.displacementScale,E.displacementBias=w.displacementBias,E.wireframeLinewidth=w.wireframeLinewidth,E.linewidth=w.linewidth,S.isPointLight===!0&&E.isMeshDistanceMaterial===!0){const N=i.properties.get(E);N.light=S}return E}function y(L,w,S,T,E,C){if(L.visible===!1)return;if(L.layers.test(E)&&(L.isMesh||L.isLine||L.isPoints)&&(L.castShadow||L.receiveShadow&&C===mr)&&(!L.frustumCulled||L.intersectsFrustum(n))){L.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,L.matrixWorld);const A=t.update(L),U=L.material;if(Array.isArray(U)){const z=A.groups;for(let G=0,B=z.length;G<B;G++){const F=z[G],Z=U[F.materialIndex];if(Z&&Z.visible){const $=x(L,Z,T,C);L.onBeforeShadow(i,L,w,S,A,$,F),i.renderBufferDirect(S,null,A,$,L,F),L.onAfterShadow(i,L,w,S,A,$,F)}}}else if(U.visible){const z=x(L,U,T,C);L.onBeforeShadow(i,L,w,S,A,z,null),i.renderBufferDirect(S,null,A,z,L,null),L.onAfterShadow(i,L,w,S,A,z,null)}}const R=L.children;for(let A=0,U=R.length;A<U;A++)y(R[A],w,S,T,E,C)}function _(L){L.target.removeEventListener("dispose",_);for(const S in c){const T=c[S],E=L.target.uuid;E in T&&(T[E].dispose(),delete T[E])}}}function yx(i,t){function e(){let j=!1;const pt=new ye;let ht=null;const Lt=new ye(0,0,0,0);return{setMask:function(yt){ht!==yt&&!j&&(i.colorMask(yt,yt,yt,yt),ht=yt)},setLocked:function(yt){j=yt},setClear:function(yt,Tt,ct,ot,st){st===!0&&(yt*=ot,Tt*=ot,ct*=ot),pt.set(yt,Tt,ct,ot),Lt.equals(pt)===!1&&(i.clearColor(yt,Tt,ct,ot),Lt.copy(pt))},reset:function(){j=!1,ht=null,Lt.set(-1,0,0,0)}}}function n(){let j=!1,pt=!1,ht=null,Lt=null,yt=null;return{setReversed:function(Tt){if(pt!==Tt){const ct=t.get("EXT_clip_control");Tt?ct.clipControlEXT(ct.LOWER_LEFT_EXT,ct.ZERO_TO_ONE_EXT):ct.clipControlEXT(ct.LOWER_LEFT_EXT,ct.NEGATIVE_ONE_TO_ONE_EXT),pt=Tt;const ot=yt;yt=null,this.setClear(ot)}},getReversed:function(){return pt},setTest:function(Tt){Tt?W(i.DEPTH_TEST):rt(i.DEPTH_TEST)},setMask:function(Tt){ht!==Tt&&!j&&(i.depthMask(Tt),ht=Tt)},setFunc:function(Tt){if(pt&&(Tt=K0[Tt]),Lt!==Tt){switch(Tt){case Pa:i.depthFunc(i.NEVER);break;case Ua:i.depthFunc(i.ALWAYS);break;case Oa:i.depthFunc(i.LESS);break;case gr:i.depthFunc(i.LEQUAL);break;case za:i.depthFunc(i.EQUAL);break;case Fa:i.depthFunc(i.GEQUAL);break;case ka:i.depthFunc(i.GREATER);break;case Ba:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Lt=Tt}},setLocked:function(Tt){j=Tt},setClear:function(Tt){yt!==Tt&&(yt=Tt,pt&&(Tt=1-Tt),i.clearDepth(Tt))},reset:function(){j=!1,ht=null,Lt=null,yt=null,pt=!1}}}function s(){let j=!1,pt=null,ht=null,Lt=null,yt=null,Tt=null,ct=null,ot=null,st=null;return{setTest:function(Ct){j||(Ct?W(i.STENCIL_TEST):rt(i.STENCIL_TEST))},setMask:function(Ct){pt!==Ct&&!j&&(i.stencilMask(Ct),pt=Ct)},setFunc:function(Ct,gt,vt){(ht!==Ct||Lt!==gt||yt!==vt)&&(i.stencilFunc(Ct,gt,vt),ht=Ct,Lt=gt,yt=vt)},setOp:function(Ct,gt,vt){(Tt!==Ct||ct!==gt||ot!==vt)&&(i.stencilOp(Ct,gt,vt),Tt=Ct,ct=gt,ot=vt)},setLocked:function(Ct){j=Ct},setClear:function(Ct){st!==Ct&&(i.clearStencil(Ct),st=Ct)},reset:function(){j=!1,pt=null,ht=null,Lt=null,yt=null,Tt=null,ct=null,ot=null,st=null}}}const r=new e,o=new n,a=new s;let l={};const c=new WeakMap;let h={},u={},d={},f=new WeakMap,p=[],M=null,m=!1,g=null,v=null,x=null,y=null,_=null,L=null,w=null,S=new Pt(0,0,0),T=0,E=!1,C=null,N=null,R=null,A=null,U=null;const z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let G=!1,B=0;const F=i.getParameter(i.VERSION);F.indexOf("WebGL")!==-1?(B=parseFloat(/^WebGL (\d)/.exec(F)[1]),G=B>=1):F.indexOf("OpenGL ES")!==-1&&(B=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),G=B>=2);let Z=null,$={};const V=i.getParameter(i.SCISSOR_BOX),q=i.getParameter(i.VIEWPORT),I=new ye().fromArray(V),H=new ye().fromArray(q);function tt(j,pt,ht,Lt){const yt=new Uint8Array(4),Tt=i.createTexture();i.bindTexture(j,Tt),i.texParameteri(j,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(j,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ct=0;ct<ht;ct++)j===i.TEXTURE_3D||j===i.TEXTURE_2D_ARRAY?i.texImage3D(pt,0,i.RGBA,1,1,Lt,0,i.RGBA,i.UNSIGNED_BYTE,yt):i.texImage2D(pt+ct,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,yt);return Tt}const J={};J[i.TEXTURE_2D]=tt(i.TEXTURE_2D,i.TEXTURE_2D,1),J[i.TEXTURE_CUBE_MAP]=tt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),J[i.TEXTURE_2D_ARRAY]=tt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),J[i.TEXTURE_3D]=tt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),W(i.DEPTH_TEST),o.setFunc(gr),de(!1),Ut(dh),W(i.CULL_FACE),kt(Ts);function W(j){h[j]!==!0&&(i.enable(j),h[j]=!0)}function rt(j){h[j]!==!1&&(i.disable(j),h[j]=!1)}function mt(j,pt){return d[j]!==pt?(i.bindFramebuffer(j,pt),d[j]=pt,j===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=pt),j===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=pt),!0):!1}function at(j,pt){let ht=p,Lt=!1;if(j){ht=f.get(pt),ht===void 0&&(ht=[],f.set(pt,ht));const yt=j.textures;if(ht.length!==yt.length||ht[0]!==i.COLOR_ATTACHMENT0){for(let Tt=0,ct=yt.length;Tt<ct;Tt++)ht[Tt]=i.COLOR_ATTACHMENT0+Tt;ht.length=yt.length,Lt=!0}}else ht[0]!==i.BACK&&(ht[0]=i.BACK,Lt=!0);Lt&&i.drawBuffers(ht)}function xt(j){return M!==j?(i.useProgram(j),M=j,!0):!1}const wt={[Es]:i.FUNC_ADD,[g0]:i.FUNC_SUBTRACT,[x0]:i.FUNC_REVERSE_SUBTRACT};wt[v0]=i.MIN,wt[y0]=i.MAX;const St={[w0]:i.ZERO,[S0]:i.ONE,[_0]:i.SRC_COLOR,[mh]:i.SRC_ALPHA,[A0]:i.SRC_ALPHA_SATURATE,[C0]:i.DST_COLOR,[T0]:i.DST_ALPHA,[L0]:i.ONE_MINUS_SRC_COLOR,[Mh]:i.ONE_MINUS_SRC_ALPHA,[b0]:i.ONE_MINUS_DST_COLOR,[E0]:i.ONE_MINUS_DST_ALPHA,[D0]:i.CONSTANT_COLOR,[N0]:i.ONE_MINUS_CONSTANT_COLOR,[R0]:i.CONSTANT_ALPHA,[I0]:i.ONE_MINUS_CONSTANT_ALPHA};function kt(j,pt,ht,Lt,yt,Tt,ct,ot,st,Ct){if(j===Ts){m===!0&&(rt(i.BLEND),m=!1);return}if(m===!1&&(W(i.BLEND),m=!0),j!==M0){if(j!==g||Ct!==E){if((v!==Es||_!==Es)&&(i.blendEquation(i.FUNC_ADD),v=Es,_=Es),Ct)switch(j){case Mr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ia:i.blendFunc(i.ONE,i.ONE);break;case fh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ph:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:ce("WebGLState: Invalid blending: ",j);break}else switch(j){case Mr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ia:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case fh:ce("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ph:ce("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ce("WebGLState: Invalid blending: ",j);break}x=null,y=null,L=null,w=null,S.set(0,0,0),T=0,g=j,E=Ct}return}yt=yt||pt,Tt=Tt||ht,ct=ct||Lt,(pt!==v||yt!==_)&&(i.blendEquationSeparate(wt[pt],wt[yt]),v=pt,_=yt),(ht!==x||Lt!==y||Tt!==L||ct!==w)&&(i.blendFuncSeparate(St[ht],St[Lt],St[Tt],St[ct]),x=ht,y=Lt,L=Tt,w=ct),(ot.equals(S)===!1||st!==T)&&(i.blendColor(ot.r,ot.g,ot.b,st),S.copy(ot),T=st),g=j,E=!1}function Vt(j,pt){j.side===be?rt(i.CULL_FACE):W(i.CULL_FACE);let ht=j.side===ln;pt&&(ht=!ht),de(ht),j.blending===Mr&&j.transparent===!1?kt(Ts):kt(j.blending,j.blendEquation,j.blendSrc,j.blendDst,j.blendEquationAlpha,j.blendSrcAlpha,j.blendDstAlpha,j.blendColor,j.blendAlpha,j.premultipliedAlpha),o.setFunc(j.depthFunc),o.setTest(j.depthTest),o.setMask(j.depthWrite),r.setMask(j.colorWrite);const Lt=j.stencilWrite;a.setTest(Lt),Lt&&(a.setMask(j.stencilWriteMask),a.setFunc(j.stencilFunc,j.stencilRef,j.stencilFuncMask),a.setOp(j.stencilFail,j.stencilZFail,j.stencilZPass)),Me(j.polygonOffset,j.polygonOffsetFactor,j.polygonOffsetUnits),j.alphaToCoverage===!0?W(i.SAMPLE_ALPHA_TO_COVERAGE):rt(i.SAMPLE_ALPHA_TO_COVERAGE)}function de(j){C!==j&&(j?i.frontFace(i.CW):i.frontFace(i.CCW),C=j)}function Ut(j){j!==f0?(W(i.CULL_FACE),j!==N&&(j===dh?i.cullFace(i.BACK):j===p0?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):rt(i.CULL_FACE),N=j}function Qt(j){j!==R&&(G&&i.lineWidth(j),R=j)}function Me(j,pt,ht){j?(W(i.POLYGON_OFFSET_FILL),(A!==pt||U!==ht)&&(A=pt,U=ht,o.getReversed()&&(pt=-pt,ht=-ht),i.polygonOffset(pt,ht))):rt(i.POLYGON_OFFSET_FILL)}function fe(j){j?W(i.SCISSOR_TEST):rt(i.SCISSOR_TEST)}function he(j){j===void 0&&(j=i.TEXTURE0+z-1),Z!==j&&(i.activeTexture(j),Z=j)}function Ee(j,pt,ht){ht===void 0&&(Z===null?ht=i.TEXTURE0+z-1:ht=Z);let Lt=$[ht];Lt===void 0&&(Lt={type:void 0,texture:void 0},$[ht]=Lt),(Lt.type!==j||Lt.texture!==pt)&&(Z!==ht&&(i.activeTexture(ht),Z=ht),i.bindTexture(j,pt||J[j]),Lt.type=j,Lt.texture=pt)}function Y(){const j=$[Z];j!==void 0&&j.type!==void 0&&(i.bindTexture(j.type,null),j.type=void 0,j.texture=void 0)}function ge(){try{i.compressedTexImage2D(...arguments)}catch(j){ce("WebGLState:",j)}}function jt(){try{i.compressedTexImage3D(...arguments)}catch(j){ce("WebGLState:",j)}}function qt(){try{i.texSubImage2D(...arguments)}catch(j){ce("WebGLState:",j)}}function bt(){try{i.texSubImage3D(...arguments)}catch(j){ce("WebGLState:",j)}}function Ne(){try{i.compressedTexSubImage2D(...arguments)}catch(j){ce("WebGLState:",j)}}function Ht(){try{i.compressedTexSubImage3D(...arguments)}catch(j){ce("WebGLState:",j)}}function Xt(){try{i.texStorage2D(...arguments)}catch(j){ce("WebGLState:",j)}}function O(){try{i.texStorage3D(...arguments)}catch(j){ce("WebGLState:",j)}}function b(){try{i.texImage2D(...arguments)}catch(j){ce("WebGLState:",j)}}function et(){try{i.texImage3D(...arguments)}catch(j){ce("WebGLState:",j)}}function ft(j){return u[j]!==void 0?u[j]:i.getParameter(j)}function Q(j,pt){u[j]!==pt&&(i.pixelStorei(j,pt),u[j]=pt)}function Mt(j){I.equals(j)===!1&&(i.scissor(j.x,j.y,j.z,j.w),I.copy(j))}function Et(j){H.equals(j)===!1&&(i.viewport(j.x,j.y,j.z,j.w),H.copy(j))}function ut(j,pt){let ht=c.get(pt);ht===void 0&&(ht=new WeakMap,c.set(pt,ht));let Lt=ht.get(j);Lt===void 0&&(Lt=i.getUniformBlockIndex(pt,j.name),i.uniformBlockBinding(pt,Lt,Lt),ht.set(j,Lt))}function dt(j,pt,ht){const yt=c.get(pt).get(j);l[yt]!==ht&&(i.bindBufferBase(i.UNIFORM_BUFFER,yt,ht),l[yt]=ht)}function _t(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},Z=null,$={},d={},l={},f=new WeakMap,p=[],M=null,m=!1,g=null,v=null,x=null,y=null,_=null,L=null,w=null,S=new Pt(0,0,0),T=0,E=!1,C=null,N=null,R=null,A=null,U=null,I.set(0,0,i.canvas.width,i.canvas.height),H.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:W,disable:rt,bindFramebuffer:mt,drawBuffers:at,useProgram:xt,setBlending:kt,setMaterial:Vt,setFlipSided:de,setCullFace:Ut,setLineWidth:Qt,setPolygonOffset:Me,setScissorTest:fe,activeTexture:he,bindTexture:Ee,unbindTexture:Y,compressedTexImage2D:ge,compressedTexImage3D:jt,texImage2D:b,texImage3D:et,pixelStorei:Q,getParameter:ft,updateUBOMapping:ut,uniformBlockBinding:dt,texStorage2D:Xt,texStorage3D:O,texSubImage2D:qt,texSubImage3D:bt,compressedTexSubImage2D:Ne,compressedTexSubImage3D:Ht,scissor:Mt,viewport:Et,reset:_t}}function wx(i,t,e,n,s,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Rt,h=new WeakMap,u=new Set;let d;const f=new WeakMap,p=new Set,M=new FinalizationRegistry(O=>p.delete(O));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(O,b){return m?new OffscreenCanvas(O,b):Sr("canvas")}function v(O,b,et){let ft=1;const Q=Xt(O);if((Q.width>et||Q.height>et)&&(ft=et/Math.max(Q.width,Q.height)),ft<1)if(typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&O instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&O instanceof ImageBitmap||typeof VideoFrame<"u"&&O instanceof VideoFrame){const Mt=Math.floor(ft*Q.width),Et=Math.floor(ft*Q.height);d===void 0&&(d=g(Mt,Et));const ut=b?g(Mt,Et):d;return ut.width=Mt,ut.height=Et,ut.getContext("2d").drawImage(O,0,0,Mt,Et),Yt("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+Mt+"x"+Et+")."),ut}else return"data"in O&&Yt("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),O;return O}function x(O){return O.generateMipmaps}function y(O){i.generateMipmap(O)}function _(O){return O.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:O.isWebGL3DRenderTarget?i.TEXTURE_3D:O.isWebGLArrayRenderTarget||O.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function L(O,b,et,ft,Q,Mt=!1){if(O!==null){if(i[O]!==void 0)return i[O];Yt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+O+"'")}let Et;ft&&(Et=t.get("EXT_texture_norm16"),Et||Yt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ut=b;if(b===i.RED&&(et===i.FLOAT&&(ut=i.R32F),et===i.HALF_FLOAT&&(ut=i.R16F),et===i.UNSIGNED_BYTE&&(ut=i.R8),et===i.UNSIGNED_SHORT&&Et&&(ut=Et.R16_EXT),et===i.SHORT&&Et&&(ut=Et.R16_SNORM_EXT)),b===i.RED_INTEGER&&(et===i.UNSIGNED_BYTE&&(ut=i.R8UI),et===i.UNSIGNED_SHORT&&(ut=i.R16UI),et===i.UNSIGNED_INT&&(ut=i.R32UI),et===i.BYTE&&(ut=i.R8I),et===i.SHORT&&(ut=i.R16I),et===i.INT&&(ut=i.R32I)),b===i.RG&&(et===i.FLOAT&&(ut=i.RG32F),et===i.HALF_FLOAT&&(ut=i.RG16F),et===i.UNSIGNED_BYTE&&(ut=i.RG8),et===i.UNSIGNED_SHORT&&Et&&(ut=Et.RG16_EXT),et===i.SHORT&&Et&&(ut=Et.RG16_SNORM_EXT)),b===i.RG_INTEGER&&(et===i.UNSIGNED_BYTE&&(ut=i.RG8UI),et===i.UNSIGNED_SHORT&&(ut=i.RG16UI),et===i.UNSIGNED_INT&&(ut=i.RG32UI),et===i.BYTE&&(ut=i.RG8I),et===i.SHORT&&(ut=i.RG16I),et===i.INT&&(ut=i.RG32I)),b===i.RGB_INTEGER&&(et===i.UNSIGNED_BYTE&&(ut=i.RGB8UI),et===i.UNSIGNED_SHORT&&(ut=i.RGB16UI),et===i.UNSIGNED_INT&&(ut=i.RGB32UI),et===i.BYTE&&(ut=i.RGB8I),et===i.SHORT&&(ut=i.RGB16I),et===i.INT&&(ut=i.RGB32I)),b===i.RGBA_INTEGER&&(et===i.UNSIGNED_BYTE&&(ut=i.RGBA8UI),et===i.UNSIGNED_SHORT&&(ut=i.RGBA16UI),et===i.UNSIGNED_INT&&(ut=i.RGBA32UI),et===i.BYTE&&(ut=i.RGBA8I),et===i.SHORT&&(ut=i.RGBA16I),et===i.INT&&(ut=i.RGBA32I)),b===i.RGB&&(et===i.UNSIGNED_SHORT&&Et&&(ut=Et.RGB16_EXT),et===i.SHORT&&Et&&(ut=Et.RGB16_SNORM_EXT),et===i.UNSIGNED_INT_5_9_9_9_REV&&(ut=i.RGB9_E5),et===i.UNSIGNED_INT_10F_11F_11F_REV&&(ut=i.R11F_G11F_B10F)),b===i.RGBA){const dt=Mt?mo:oe.getTransfer(Q);et===i.FLOAT&&(ut=i.RGBA32F),et===i.HALF_FLOAT&&(ut=i.RGBA16F),et===i.UNSIGNED_BYTE&&(ut=dt===me?i.SRGB8_ALPHA8:i.RGBA8),et===i.UNSIGNED_SHORT&&Et&&(ut=Et.RGBA16_EXT),et===i.SHORT&&Et&&(ut=Et.RGBA16_SNORM_EXT),et===i.UNSIGNED_SHORT_4_4_4_4&&(ut=i.RGBA4),et===i.UNSIGNED_SHORT_5_5_5_1&&(ut=i.RGB5_A1)}return(ut===i.R16F||ut===i.R32F||ut===i.RG16F||ut===i.RG32F||ut===i.RGBA16F||ut===i.RGBA32F)&&t.get("EXT_color_buffer_float"),ut}function w(O,b){let et;return O?b===null||b===ri||b===is?et=i.DEPTH24_STENCIL8:b===jn?et=i.DEPTH32F_STENCIL8:b===yr&&(et=i.DEPTH24_STENCIL8,Yt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===ri||b===is?et=i.DEPTH_COMPONENT24:b===jn?et=i.DEPTH_COMPONENT32F:b===yr&&(et=i.DEPTH_COMPONENT16),et}function S(O,b){return x(O)===!0||O.isFramebufferTexture&&O.minFilter!==Ke&&O.minFilter!==Ue?Math.log2(Math.max(b.width,b.height))+1:O.mipmaps.length>0?O.mipmaps.length:O.isCompressedTexture&&Array.isArray(O.image)?b.mipmaps.length:1}function T(O){const b=new WeakRef(O);n.get(O).__ref=b,p.add(b),M.register(O,b,b)}function E(O){const b=n.get(O).__ref;b!==void 0&&(p.delete(b),M.unregister(b))}function C(O){R(O.target)}function N(O){A(O.target)}function R(O){O.removeEventListener("dispose",C),E(O),z(O),O.isVideoTexture&&h.delete(O),O.isHTMLTexture&&u.delete(O)}function A(O){O.removeEventListener("dispose",N),E(O),B(O)}function U(){for(const O of p){const b=O.deref();b!==void 0&&(b.isRenderTarget===!0?A(b):R(b))}p.clear(),u.clear()}function z(O){const b=n.get(O);if(b.__webglInit===void 0)return;const et=O.source,ft=f.get(et);if(ft){const Q=ft[b.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&G(O),Object.keys(ft).length===0&&f.delete(et)}n.remove(O)}function G(O){const b=n.get(O);i.deleteTexture(b.__webglTexture);const et=O.source,ft=f.get(et);delete ft[b.__cacheKey],o.memory.textures--}function B(O){const b=n.get(O);b.__depthDisposeCallback&&b.__depthDisposeCallback();const et=O.depthTexture;if(et&&et.renderTarget===O&&R(et),O.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(b.__webglFramebuffer[Q]))for(let Mt=0;Mt<b.__webglFramebuffer[Q].length;Mt++)i.deleteFramebuffer(b.__webglFramebuffer[Q][Mt]);else i.deleteFramebuffer(b.__webglFramebuffer[Q]);b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer[Q])}else{if(Array.isArray(b.__webglFramebuffer))for(let Q=0;Q<b.__webglFramebuffer.length;Q++)i.deleteFramebuffer(b.__webglFramebuffer[Q]);else i.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&i.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let Q=0;Q<b.__webglColorRenderbuffer.length;Q++)b.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer(b.__webglColorRenderbuffer[Q]);b.__webglDepthRenderbuffer&&i.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const ft=O.textures;for(let Q=0,Mt=ft.length;Q<Mt;Q++){const Et=n.get(ft[Q]);Et.__webglTexture&&(i.deleteTexture(Et.__webglTexture),o.memory.textures--),n.remove(ft[Q])}n.remove(O)}let F=0;function Z(){F=0}function $(){return F}function V(O){F=O}function q(){const O=F;return O>=s.maxTextures&&Yt("WebGLTextures: Trying to use "+(O+1)+" texture units while this GPU supports only "+s.maxTextures),F+=1,O}function I(O){const b=[];return b.push(O.wrapS),b.push(O.wrapT),b.push(O.wrapR||0),b.push(O.magFilter),b.push(O.minFilter),b.push(O.anisotropy),b.push(O.internalFormat),b.push(O.format),b.push(O.type),b.push(O.generateMipmaps),b.push(O.mipmapsAutoUpdate),b.push(O.premultiplyAlpha),b.push(O.flipY),b.push(O.unpackAlignment),b.push(O.colorSpace),b.join()}function H(O,b){const et=n.get(O);if(O.isVideoTexture&&Ne(O),O.isRenderTargetTexture===!1&&O.isExternalTexture!==!0&&O.version>0&&et.__version!==O.version){const ft=O.image;if(ft===null)Yt("WebGLRenderer: Texture marked for update but no image data found.");else if(ft.complete===!1)Yt("WebGLRenderer: Texture marked for update but image is incomplete");else{Vt(et,O,b);return}}else O.isExternalTexture&&(et.__webglTexture=O.sourceTexture?O.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,et.__webglTexture,i.TEXTURE0+b)}function tt(O,b){const et=n.get(O);if(O.isRenderTargetTexture===!1&&O.version>0&&et.__version!==O.version){Vt(et,O,b);return}else O.isExternalTexture&&(et.__webglTexture=O.sourceTexture?O.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,et.__webglTexture,i.TEXTURE0+b)}function J(O,b){const et=n.get(O);if(O.isRenderTargetTexture===!1&&O.version>0&&et.__version!==O.version){Vt(et,O,b);return}e.bindTexture(i.TEXTURE_3D,et.__webglTexture,i.TEXTURE0+b)}function W(O,b){const et=n.get(O);if(O.version>0&&et.__version!==O.version){de(et,O,b);return}e.bindTexture(i.TEXTURE_CUBE_MAP,et.__webglTexture,i.TEXTURE0+b)}const rt={[vr]:i.REPEAT,[si]:i.CLAMP_TO_EDGE,[Wa]:i.MIRRORED_REPEAT},mt={[Ke]:i.NEAREST,[O0]:i.NEAREST_MIPMAP_NEAREST,[ro]:i.NEAREST_MIPMAP_LINEAR,[Ue]:i.LINEAR,[Va]:i.LINEAR_MIPMAP_NEAREST,[In]:i.LINEAR_MIPMAP_LINEAR},at={[B0]:i.NEVER,[Rh]:i.ALWAYS,[G0]:i.LESS,[Dh]:i.LEQUAL,[j0]:i.EQUAL,[Nh]:i.GEQUAL,[H0]:i.GREATER,[W0]:i.NOTEQUAL};function xt(O,b){if(b.type===jn&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===Ue||b.magFilter===Va||b.magFilter===ro||b.magFilter===In||b.minFilter===Ue||b.minFilter===Va||b.minFilter===ro||b.minFilter===In)&&Yt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(O,i.TEXTURE_WRAP_S,rt[b.wrapS]),i.texParameteri(O,i.TEXTURE_WRAP_T,rt[b.wrapT]),(O===i.TEXTURE_3D||O===i.TEXTURE_2D_ARRAY)&&i.texParameteri(O,i.TEXTURE_WRAP_R,rt[b.wrapR]),i.texParameteri(O,i.TEXTURE_MAG_FILTER,mt[b.magFilter]),i.texParameteri(O,i.TEXTURE_MIN_FILTER,mt[b.minFilter]),b.compareFunction&&(i.texParameteri(O,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(O,i.TEXTURE_COMPARE_FUNC,at[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===Ke||b.minFilter!==ro&&b.minFilter!==In||b.type===jn&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){const et=t.get("EXT_texture_filter_anisotropic");i.texParameterf(O,et.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,s.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function wt(O,b){let et=!1;O.__webglInit===void 0&&(O.__webglInit=!0,b.addEventListener("dispose",C),T(b));const ft=b.source;let Q=f.get(ft);Q===void 0&&(Q={},f.set(ft,Q));const Mt=I(b);if(Mt!==O.__cacheKey){Q[Mt]===void 0&&(Q[Mt]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,et=!0),Q[Mt].usedTimes++;const Et=Q[O.__cacheKey];Et!==void 0&&(Q[O.__cacheKey].usedTimes--,Et.usedTimes===0&&G(b)),O.__cacheKey=Mt,O.__webglTexture=Q[Mt].texture}return et}function St(O,b,et){return Math.floor(Math.floor(O/et)/b)}function kt(O,b,et,ft){const Mt=O.updateRanges;if(Mt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,b.width,b.height,et,ft,b.data);else{Mt.sort((j,pt)=>j.start-pt.start);let Et=0;for(let j=1;j<Mt.length;j++){const pt=Mt[Et],ht=Mt[j],Lt=pt.start+pt.count,yt=St(ht.start,b.width,4),Tt=St(pt.start,b.width,4);ht.start<=Lt+1&&yt===Tt&&St(ht.start+ht.count-1,b.width,4)===yt?pt.count=Math.max(pt.count,ht.start+ht.count-pt.start):(++Et,Mt[Et]=ht)}Mt.length=Et+1;const ut=e.getParameter(i.UNPACK_ROW_LENGTH),dt=e.getParameter(i.UNPACK_SKIP_PIXELS),_t=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,b.width);for(let j=0,pt=Mt.length;j<pt;j++){const ht=Mt[j],Lt=Math.floor(ht.start/4),yt=Math.ceil(ht.count/4),Tt=Lt%b.width,ct=Math.floor(Lt/b.width),ot=yt,st=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,Tt),e.pixelStorei(i.UNPACK_SKIP_ROWS,ct),e.texSubImage2D(i.TEXTURE_2D,0,Tt,ct,ot,st,et,ft,b.data)}O.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,ut),e.pixelStorei(i.UNPACK_SKIP_PIXELS,dt),e.pixelStorei(i.UNPACK_SKIP_ROWS,_t)}}function Vt(O,b,et){let ft=i.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(ft=i.TEXTURE_2D_ARRAY),b.isData3DTexture&&(ft=i.TEXTURE_3D);const Q=wt(O,b),Mt=b.source;e.bindTexture(ft,O.__webglTexture,i.TEXTURE0+et);const Et=n.get(Mt);if(Mt.version!==Et.__version||Q===!0){if(e.activeTexture(i.TEXTURE0+et),(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)===!1){const st=oe.getPrimaries(oe.workingColorSpace),Ct=b.colorSpace===yi?null:oe.getPrimaries(b.colorSpace),gt=b.colorSpace===yi||st===Ct?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,gt)}e.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment);let dt=v(b.image,!1,s.maxTextureSize);dt=Ht(b,dt);const _t=r.convert(b.format,b.colorSpace),j=r.convert(b.type);let pt=L(b.internalFormat,_t,j,b.normalized,b.colorSpace,b.isVideoTexture);xt(ft,b);let ht;const Lt=b.mipmaps,yt=b.isVideoTexture!==!0,Tt=Et.__version===void 0||Q===!0,ct=Mt.dataReady,ot=S(b,dt);if(b.isDepthTexture)pt=w(b.format===vi,b.type),Tt&&(yt?e.texStorage2D(i.TEXTURE_2D,1,pt,dt.width,dt.height):e.texImage2D(i.TEXTURE_2D,0,pt,dt.width,dt.height,0,_t,j,null));else if(b.isDataTexture)if(Lt.length>0){yt&&Tt&&e.texStorage2D(i.TEXTURE_2D,ot,pt,Lt[0].width,Lt[0].height);for(let st=0,Ct=Lt.length;st<Ct;st++)ht=Lt[st],yt?ct&&e.texSubImage2D(i.TEXTURE_2D,st,0,0,ht.width,ht.height,_t,j,ht.data):e.texImage2D(i.TEXTURE_2D,st,pt,ht.width,ht.height,0,_t,j,ht.data);b.generateMipmaps=!1}else yt?(Tt&&e.texStorage2D(i.TEXTURE_2D,ot,pt,dt.width,dt.height),ct&&kt(b,dt,_t,j)):e.texImage2D(i.TEXTURE_2D,0,pt,dt.width,dt.height,0,_t,j,dt.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){yt&&Tt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ot,pt,Lt[0].width,Lt[0].height,dt.depth);for(let st=0,Ct=Lt.length;st<Ct;st++)if(ht=Lt[st],b.format!==oi)if(_t!==null)if(yt){if(ct)if(b.layerUpdates.size>0){const gt=ju(ht.width,ht.height,b.format,b.type);for(const vt of b.layerUpdates){const Gt=ht.data.subarray(vt*gt/ht.data.BYTES_PER_ELEMENT,(vt+1)*gt/ht.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,st,0,0,vt,ht.width,ht.height,1,_t,Gt)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,st,0,0,0,ht.width,ht.height,dt.depth,_t,ht.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,st,pt,ht.width,ht.height,dt.depth,0,ht.data,0,0);else Yt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else yt?ct&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,st,0,0,0,ht.width,ht.height,dt.depth,_t,j,ht.data):e.texImage3D(i.TEXTURE_2D_ARRAY,st,pt,ht.width,ht.height,dt.depth,0,_t,j,ht.data);b.layerUpdates.size>0&&b.clearLayerUpdates()}else{yt&&Tt&&e.texStorage2D(i.TEXTURE_2D,ot,pt,Lt[0].width,Lt[0].height);for(let st=0,Ct=Lt.length;st<Ct;st++)ht=Lt[st],b.format!==oi?_t!==null?yt?ct&&e.compressedTexSubImage2D(i.TEXTURE_2D,st,0,0,ht.width,ht.height,_t,ht.data):e.compressedTexImage2D(i.TEXTURE_2D,st,pt,ht.width,ht.height,0,ht.data):Yt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):yt?ct&&e.texSubImage2D(i.TEXTURE_2D,st,0,0,ht.width,ht.height,_t,j,ht.data):e.texImage2D(i.TEXTURE_2D,st,pt,ht.width,ht.height,0,_t,j,ht.data)}else if(b.isDataArrayTexture)if(yt){if(Tt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ot,pt,dt.width,dt.height,dt.depth),ct)if(b.layerUpdates.size>0){const st=ju(dt.width,dt.height,b.format,b.type);for(const Ct of b.layerUpdates){const gt=dt.data.subarray(Ct*st/dt.data.BYTES_PER_ELEMENT,(Ct+1)*st/dt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Ct,dt.width,dt.height,1,_t,j,gt)}b.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,dt.width,dt.height,dt.depth,_t,j,dt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,pt,dt.width,dt.height,dt.depth,0,_t,j,dt.data);else if(b.isData3DTexture)yt?(Tt&&e.texStorage3D(i.TEXTURE_3D,ot,pt,dt.width,dt.height,dt.depth),ct&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,dt.width,dt.height,dt.depth,_t,j,dt.data)):e.texImage3D(i.TEXTURE_3D,0,pt,dt.width,dt.height,dt.depth,0,_t,j,dt.data);else if(b.isFramebufferTexture){if(Tt)if(yt)e.texStorage2D(i.TEXTURE_2D,ot,pt,dt.width,dt.height);else{let st=dt.width,Ct=dt.height;for(let gt=0;gt<ot;gt++)e.texImage2D(i.TEXTURE_2D,gt,pt,st,Ct,0,_t,j,null),st>>=1,Ct>>=1}}else if(b.isHTMLTexture){if("texElementImage2D"in i){const st=i.canvas;if(st.hasAttribute("layoutsubtree")||st.setAttribute("layoutsubtree","true"),dt.parentNode!==st){st.appendChild(dt),u.add(b),st.onpaint=Ct=>{const gt=Ct.changedElements;for(const vt of u)gt.includes(vt.image)&&(vt.needsUpdate=!0)},st.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,dt);else{const gt=i.RGBA,vt=i.RGBA,Gt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,gt,vt,Gt,dt)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(Lt.length>0){if(yt&&Tt){const st=Xt(Lt[0]);e.texStorage2D(i.TEXTURE_2D,ot,pt,st.width,st.height)}for(let st=0,Ct=Lt.length;st<Ct;st++)ht=Lt[st],yt?ct&&e.texSubImage2D(i.TEXTURE_2D,st,0,0,_t,j,ht):e.texImage2D(i.TEXTURE_2D,st,pt,_t,j,ht);b.generateMipmaps=!1}else if(yt){if(Tt){const st=Xt(dt);e.texStorage2D(i.TEXTURE_2D,ot,pt,st.width,st.height)}ct&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,_t,j,dt)}else e.texImage2D(i.TEXTURE_2D,0,pt,_t,j,dt);x(b)&&b.mipmapsAutoUpdate===!0&&y(ft),Et.__version=Mt.version,b.onUpdate&&b.onUpdate(b)}O.__version=b.version}function de(O,b,et){if(b.image.length!==6)return;const ft=wt(O,b),Q=b.source;e.bindTexture(i.TEXTURE_CUBE_MAP,O.__webglTexture,i.TEXTURE0+et);const Mt=n.get(Q);if(Q.version!==Mt.__version||ft===!0){e.activeTexture(i.TEXTURE0+et);const Et=oe.getPrimaries(oe.workingColorSpace),ut=b.colorSpace===yi?null:oe.getPrimaries(b.colorSpace),dt=b.colorSpace===yi||Et===ut?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,dt);const _t=b.isCompressedTexture||b.image[0].isCompressedTexture,j=b.image[0]&&b.image[0].isDataTexture,pt=[];for(let vt=0;vt<6;vt++)!_t&&!j?pt[vt]=v(b.image[vt],!0,s.maxCubemapSize):pt[vt]=j?b.image[vt].image:b.image[vt],pt[vt]=Ht(b,pt[vt]);const ht=pt[0],Lt=r.convert(b.format,b.colorSpace),yt=r.convert(b.type);let Tt=L(b.internalFormat,Lt,yt,b.normalized,b.colorSpace);const ct=b.isVideoTexture!==!0,ot=Mt.__version===void 0||ft===!0,st=Q.dataReady;let Ct=S(b,ht);xt(i.TEXTURE_CUBE_MAP,b);let gt;if(b.isDepthTexture){if(Tt=w(b.format===vi,b.type),ot)if(ct)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,Tt,ht.width,ht.height);else for(let vt=0;vt<6;vt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,Tt,ht.width,ht.height,0,Lt,yt,null)}else if(_t){ct&&ot&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Ct,Tt,ht.width,ht.height);for(let vt=0;vt<6;vt++){gt=pt[vt].mipmaps;for(let Gt=0;Gt<gt.length;Gt++){const Zt=gt[Gt];b.format!==oi?Lt!==null?ct?st&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,Gt,0,0,Zt.width,Zt.height,Lt,Zt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,Gt,Tt,Zt.width,Zt.height,0,Zt.data):Yt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ct?st&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,Gt,0,0,Zt.width,Zt.height,Lt,yt,Zt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,Gt,Tt,Zt.width,Zt.height,0,Lt,yt,Zt.data)}}}else{if(gt=b.mipmaps,ct&&ot){gt.length>0&&Ct++;const vt=Xt(pt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Ct,Tt,vt.width,vt.height)}for(let vt=0;vt<6;vt++)if(j){ct?st&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,0,0,pt[vt].width,pt[vt].height,Lt,yt,pt[vt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,Tt,pt[vt].width,pt[vt].height,0,Lt,yt,pt[vt].data);for(let Gt=0;Gt<gt.length;Gt++){const we=gt[Gt].image[vt].image;ct?st&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,Gt+1,0,0,we.width,we.height,Lt,yt,we.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,Gt+1,Tt,we.width,we.height,0,Lt,yt,we.data)}}else{ct?st&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,0,0,Lt,yt,pt[vt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,Tt,Lt,yt,pt[vt]);for(let Gt=0;Gt<gt.length;Gt++){const Zt=gt[Gt];ct?st&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,Gt+1,0,0,Lt,yt,Zt.image[vt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,Gt+1,Tt,Lt,yt,Zt.image[vt])}}}x(b)&&b.mipmapsAutoUpdate===!0&&y(i.TEXTURE_CUBE_MAP),Mt.__version=Q.version,b.onUpdate&&b.onUpdate(b)}O.__version=b.version}function Ut(O,b,et,ft,Q,Mt){const Et=r.convert(et.format,et.colorSpace),ut=r.convert(et.type),dt=L(et.internalFormat,Et,ut,et.normalized,et.colorSpace),_t=n.get(b),j=n.get(et);if(j.__renderTarget=b,!_t.__hasExternalTextures){const pt=Math.max(1,b.width>>Mt),ht=Math.max(1,b.height>>Mt);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?e.texImage3D(Q,Mt,dt,pt,ht,b.depth,0,Et,ut,null):e.texImage2D(Q,Mt,dt,pt,ht,0,Et,ut,null)}e.bindFramebuffer(i.FRAMEBUFFER,O),bt(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ft,Q,j.__webglTexture,0,qt(b)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ft,Q,j.__webglTexture,Mt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Qt(O,b,et){if(i.bindRenderbuffer(i.RENDERBUFFER,O),b.depthBuffer){const ft=b.depthTexture,Q=ft&&ft.isDepthTexture?ft.type:null,Mt=w(b.stencilBuffer,Q),Et=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;bt(b)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,qt(b),Mt,b.width,b.height):et?i.renderbufferStorageMultisample(i.RENDERBUFFER,qt(b),Mt,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,Mt,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Et,i.RENDERBUFFER,O)}else{const ft=b.textures;for(let Q=0;Q<ft.length;Q++){const Mt=ft[Q],Et=r.convert(Mt.format,Mt.colorSpace),ut=r.convert(Mt.type),dt=L(Mt.internalFormat,Et,ut,Mt.normalized,Mt.colorSpace);bt(b)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,qt(b),dt,b.width,b.height):et?i.renderbufferStorageMultisample(i.RENDERBUFFER,qt(b),dt,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,dt,b.width,b.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Me(O,b,et){const ft=b.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,O),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const Q=n.get(b.depthTexture);Q.__renderTarget=b;const Mt=ft?b.depthTexture.image[0]:b.depthTexture.image;(!Q.__webglTexture||Mt.width!==b.width||Mt.height!==b.height)&&(Mt.width=b.width,Mt.height=b.height,b.depthTexture.needsUpdate=!0),ft?W(b.depthTexture,0):H(b.depthTexture,0);const Et=Q.__webglTexture,ut=qt(b),dt=ft?i.TEXTURE_CUBE_MAP_POSITIVE_X+et:i.TEXTURE_2D,_t=b.depthTexture.format===vi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(b.depthTexture.format===ki)bt(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,_t,dt,Et,0,ut):i.framebufferTexture2D(i.FRAMEBUFFER,_t,dt,Et,0);else if(b.depthTexture.format===vi)bt(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,_t,dt,Et,0,ut):i.framebufferTexture2D(i.FRAMEBUFFER,_t,dt,Et,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function fe(O){const b=n.get(O),et=O.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==O.depthTexture){const ft=O.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),ft){const Q=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,ft.removeEventListener("dispose",Q)};ft.addEventListener("dispose",Q),b.__depthDisposeCallback=Q}b.__boundDepthTexture=ft}if(O.depthTexture&&!b.__autoAllocateDepthBuffer)if(et)for(let ft=0;ft<6;ft++)Me(b.__webglFramebuffer[ft],O,ft);else O.texture.mipmaps.length>0?Me(b.__webglFramebuffer[0],O,0):Me(b.__webglFramebuffer,O,0);else if(et){b.__webglDepthbuffer=[];for(let ft=0;ft<6;ft++)if(e.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[ft]),b.__webglDepthbuffer[ft]===void 0)b.__webglDepthbuffer[ft]=i.createRenderbuffer(),Qt(b.__webglDepthbuffer[ft],O,!1);else{const Q=O.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Mt=b.__webglDepthbuffer[ft];i.bindRenderbuffer(i.RENDERBUFFER,Mt),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,Mt)}}else if(O.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=i.createRenderbuffer(),Qt(b.__webglDepthbuffer,O,!1);else{const Q=O.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Mt=b.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Mt),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,Mt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function he(O,b,et){const ft=n.get(O);b!==void 0&&Ut(ft.__webglFramebuffer,O,O.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),et!==void 0&&fe(O)}function Ee(O){const b=O.texture,et=n.get(O),ft=n.get(b);O.addEventListener("dispose",N),T(O);const Q=O.textures,Mt=O.isWebGLCubeRenderTarget===!0,Et=Q.length>1;if(Et||(ft.__webglTexture===void 0&&(ft.__webglTexture=i.createTexture()),ft.__version=b.version,o.memory.textures++),Mt){et.__webglFramebuffer=[];for(let ut=0;ut<6;ut++)if(b.mipmaps.length>0){et.__webglFramebuffer[ut]=[];for(let dt=0;dt<b.mipmaps.length;dt++)et.__webglFramebuffer[ut][dt]=i.createFramebuffer()}else et.__webglFramebuffer[ut]=i.createFramebuffer()}else{if(b.mipmaps.length>0){et.__webglFramebuffer=[];for(let ut=0;ut<b.mipmaps.length;ut++)et.__webglFramebuffer[ut]=i.createFramebuffer()}else et.__webglFramebuffer=i.createFramebuffer();if(Et)for(let ut=0,dt=Q.length;ut<dt;ut++){const _t=n.get(Q[ut]);_t.__webglTexture===void 0&&(_t.__webglTexture=i.createTexture(),o.memory.textures++)}if(O.samples>0&&bt(O)===!1){et.__webglMultisampledFramebuffer=i.createFramebuffer(),et.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,et.__webglMultisampledFramebuffer);for(let ut=0;ut<Q.length;ut++){const dt=Q[ut];et.__webglColorRenderbuffer[ut]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,et.__webglColorRenderbuffer[ut]);const _t=r.convert(dt.format,dt.colorSpace),j=r.convert(dt.type),pt=L(dt.internalFormat,_t,j,dt.normalized,dt.colorSpace,O.isXRRenderTarget===!0),ht=qt(O);i.renderbufferStorageMultisample(i.RENDERBUFFER,ht,pt,O.width,O.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ut,i.RENDERBUFFER,et.__webglColorRenderbuffer[ut])}i.bindRenderbuffer(i.RENDERBUFFER,null),O.depthBuffer&&(et.__webglDepthRenderbuffer=i.createRenderbuffer(),Qt(et.__webglDepthRenderbuffer,O,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Mt){e.bindTexture(i.TEXTURE_CUBE_MAP,ft.__webglTexture),xt(i.TEXTURE_CUBE_MAP,b);for(let ut=0;ut<6;ut++)if(b.mipmaps.length>0)for(let dt=0;dt<b.mipmaps.length;dt++)Ut(et.__webglFramebuffer[ut][dt],O,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,dt);else Ut(et.__webglFramebuffer[ut],O,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0);x(b)?y(i.TEXTURE_CUBE_MAP):b.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),e.unbindTexture()}else if(Et){for(let ut=0,dt=Q.length;ut<dt;ut++){const _t=Q[ut],j=n.get(_t);let pt=i.TEXTURE_2D;(O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(pt=O.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(pt,j.__webglTexture),xt(pt,_t),Ut(et.__webglFramebuffer,O,_t,i.COLOR_ATTACHMENT0+ut,pt,0),x(_t)&&y(pt)}e.unbindTexture()}else{let ut=i.TEXTURE_2D;if((O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(ut=O.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ut,ft.__webglTexture),xt(ut,b),b.mipmaps.length>0)for(let dt=0;dt<b.mipmaps.length;dt++)Ut(et.__webglFramebuffer[dt],O,b,i.COLOR_ATTACHMENT0,ut,dt);else Ut(et.__webglFramebuffer,O,b,i.COLOR_ATTACHMENT0,ut,0);x(b)?y(ut):b.mipmaps.length>0&&i.texParameteri(ut,i.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),e.unbindTexture()}O.depthBuffer&&fe(O)}function Y(O){const b=O.textures;for(let et=0,ft=b.length;et<ft;et++){const Q=b[et];if(x(Q)&&Q.mipmapsAutoUpdate===!0){const Mt=_(O),Et=n.get(Q).__webglTexture;e.bindTexture(Mt,Et),y(Mt),e.unbindTexture()}}}const ge=[];function jt(O){if(O.samples>0){if(bt(O)===!1){const b=O.textures,et=O.width,ft=O.height;let Q=i.COLOR_BUFFER_BIT;const Mt=O.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Et=n.get(O),ut=b.length>1;if(ut)for(let _t=0;_t<b.length;_t++)e.bindFramebuffer(i.FRAMEBUFFER,Et.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Et.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Et.__webglMultisampledFramebuffer),O.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Et.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Et.__webglFramebuffer);for(let _t=0;_t<b.length;_t++){if(O.resolveDepthBuffer&&(O.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),O.stencilBuffer&&O.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),ut){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Et.__webglColorRenderbuffer[_t]);const j=n.get(b[_t]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,j,0)}i.blitFramebuffer(0,0,et,ft,0,0,et,ft,Q,i.NEAREST),l===!0&&(ge.length=0,ge.push(i.COLOR_ATTACHMENT0+_t),O.depthBuffer&&O.storeMultisampledDepthBuffer===!1&&ge.push(Mt),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ge))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ut)for(let _t=0;_t<b.length;_t++){e.bindFramebuffer(i.FRAMEBUFFER,Et.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.RENDERBUFFER,Et.__webglColorRenderbuffer[_t]);const j=n.get(b[_t]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Et.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.TEXTURE_2D,j,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Et.__webglMultisampledFramebuffer)}else if(O.depthBuffer&&O.storeMultisampledDepthBuffer===!1&&l){const b=O.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[b])}}}function qt(O){return Math.min(s.maxSamples,O.samples)}function bt(O){const b=n.get(O);return O.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function Ne(O){const b=o.render.frame;h.get(O)!==b&&(h.set(O,b),O.update())}function Ht(O,b){const et=O.colorSpace,ft=O.format,Q=O.type;return O.isCompressedTexture===!0||O.isVideoTexture===!0||et!==po&&et!==yi&&(oe.getTransfer(et)===me?(ft!==oi||Q!==Sn)&&Yt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ce("WebGLTextures: Unsupported texture color space:",et)),b}function Xt(O){return typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement?(c.width=O.naturalWidth||O.width,c.height=O.naturalHeight||O.height):typeof VideoFrame<"u"&&O instanceof VideoFrame?(c.width=O.displayWidth,c.height=O.displayHeight):(c.width=O.width,c.height=O.height),c}this.allocateTextureUnit=q,this.resetTextureUnits=Z,this.getTextureUnits=$,this.setTextureUnits=V,this.setTexture2D=H,this.setTexture2DArray=tt,this.setTexture3D=J,this.setTextureCube=W,this.rebindTextures=he,this.setupRenderTarget=Ee,this.updateRenderTargetMipmap=Y,this.updateMultisampleRenderTarget=jt,this.setupDepthRenderbuffer=fe,this.setupFrameBufferTexture=Ut,this.useMultisampledRTT=bt,this.dispose=U}function Sx(i,t){function e(n,s=yi){let r;const o=oe.getTransfer(s);if(n===Sn)return i.UNSIGNED_BYTE;if(n===Xa)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ka)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Eh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Ch)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Lh)return i.BYTE;if(n===Th)return i.SHORT;if(n===yr)return i.UNSIGNED_SHORT;if(n===Ya)return i.INT;if(n===ri)return i.UNSIGNED_INT;if(n===jn)return i.FLOAT;if(n===Hn)return i.HALF_FLOAT;if(n===bh)return i.ALPHA;if(n===Ah)return i.RGB;if(n===oi)return i.RGBA;if(n===ki)return i.DEPTH_COMPONENT;if(n===vi)return i.DEPTH_STENCIL;if(n===oo)return i.RED;if(n===Qa)return i.RED_INTEGER;if(n===Bi)return i.RG;if(n===Za)return i.RG_INTEGER;if(n===qa)return i.RGBA_INTEGER;if(n===ao||n===lo||n===co||n===ho)if(o===me)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ao)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===lo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===co)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ho)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ao)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===lo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===co)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ho)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ja||n===$a||n===tl||n===el)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ja)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===$a)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===tl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===el)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===nl||n===il||n===sl||n===rl||n===ol||n===uo||n===al)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===nl||n===il)return o===me?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===sl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===rl)return r.COMPRESSED_R11_EAC;if(n===ol)return r.COMPRESSED_SIGNED_R11_EAC;if(n===uo)return r.COMPRESSED_RG11_EAC;if(n===al)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===ll||n===cl||n===hl||n===ul||n===dl||n===fl||n===pl||n===ml||n===Ml||n===gl||n===xl||n===vl||n===yl||n===wl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ll)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===cl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===hl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ul)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===dl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===fl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===pl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ml)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ml)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===gl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===xl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===vl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===yl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===wl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Sl||n===_l||n===Ll)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Sl)return o===me?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===_l)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ll)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Tl||n===El||n===fo||n===Cl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Tl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===El)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===fo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Cl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===is?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}const _x=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Lx=`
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

}`;class Tx{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const n=new yu(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new tn({vertexShader:_x,fragmentShader:Lx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ee(new Zn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Ex extends Gi{constructor(t,e){super();const n=this;let s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,p=null;const M=typeof XRWebGLBinding<"u",m=new Tx,g={},v=e.getContextAttributes();let x=null,y=null;const _=[],L=[],w=new Rt;let S=null,T=null;const E=new Jn;E.viewport=new ye;const C=new Jn;C.viewport=new ye;const N=[E,C],R=new Mm;let A=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(I){let H=_[I];return H===void 0&&(H=new zl,_[I]=H),H.getTargetRaySpace()},this.getControllerGrip=function(I){let H=_[I];return H===void 0&&(H=new zl,_[I]=H),H.getGripSpace()},this.getHand=function(I){let H=_[I];return H===void 0&&(H=new zl,_[I]=H),H.getHandSpace()};function z(I){const H=L.indexOf(I.inputSource);if(H===-1)return;const tt=_[H];tt!==void 0&&(tt.update(I.inputSource,I.frame,c||o),tt.dispatchEvent({type:I.type,data:I.inputSource}))}function G(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",G),s.removeEventListener("inputsourceschange",B);for(let I=0;I<_.length;I++){const H=L[I];H!==null&&(L[I]=null,_[I].disconnect(H))}A=null,U=null,m.reset();for(const I in g)delete g[I];if(t.setRenderTarget(x),f=null,d=null,u=null,s=null,y=null,q.stop(),n.isPresenting=!1,t.setPixelRatio(S),t.setSize(w.width,w.height,!1),T!==null){const I=T.camera;I.fov=T.fov,I.zoom=T.zoom,I.updateProjectionMatrix(),T=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(I){r=I,n.isPresenting===!0&&Yt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(I){a=I,n.isPresenting===!0&&Yt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(I){c=I},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&M&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(I){if(s=I,s!==null){if(x=t.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",G),s.addEventListener("inputsourceschange",B),v.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(w),M&&"createProjectionLayer"in XRWebGLBinding.prototype){let tt=null,J=null,W=null;v.depth&&(W=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,tt=v.stencil?vi:ki,J=v.stencil?is:ri);const rt={colorFormat:e.RGBA8,depthFormat:W,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(rt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),y=new Un(d.textureWidth,d.textureHeight,{format:oi,type:Sn,depthTexture:new hs(d.textureWidth,d.textureHeight,J,void 0,void 0,void 0,void 0,void 0,void 0,tt),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{const tt={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,tt),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Un(f.framebufferWidth,f.framebufferHeight,{format:oi,type:Sn,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),q.setContext(s),q.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function B(I){for(let H=0;H<I.removed.length;H++){const tt=I.removed[H],J=L.indexOf(tt);J>=0&&(L[J]=null,_[J].disconnect(tt))}for(let H=0;H<I.added.length;H++){const tt=I.added[H];let J=L.indexOf(tt);if(J===-1){for(let rt=0;rt<_.length;rt++)if(rt>=L.length){L.push(tt),J=rt;break}else if(L[rt]===null){L[rt]=tt,J=rt;break}if(J===-1)break}const W=_[J];W&&W.connect(tt)}}function F(I,H){H===null?I.matrixWorld.copy(I.matrix):I.matrixWorld.multiplyMatrices(H.matrixWorld,I.matrix),I.matrixWorldInverse.copy(I.matrixWorld).invert()}this.updateCamera=function(I){if(s===null)return;let H=I.near,tt=I.far;m.texture!==null&&(m.depthNear>0&&(H=m.depthNear),m.depthFar>0&&(tt=m.depthFar)),R.near=C.near=E.near=H,R.far=C.far=E.far=tt,(A!==R.near||U!==R.far)&&(s.updateRenderState({depthNear:R.near,depthFar:R.far}),A=R.near,U=R.far),R.layers.mask=I.layers.mask|6,E.layers.mask=R.layers.mask&-5,C.layers.mask=R.layers.mask&-3;const J=I.parent,W=R.cameras;F(R,J);for(let rt=0;rt<W.length;rt++)F(W[rt],J);R.projectionMatrix.copy(E.projectionMatrix),R.projectionMatrixInverse.copy(E.projectionMatrixInverse),T===null&&I.isPerspectiveCamera&&(T={camera:I,fov:I.fov,zoom:I.zoom}),Z(I,R,J)};function Z(I,H,tt){tt===null?I.matrix.copy(H.matrixWorld):(I.matrix.copy(tt.matrixWorld),I.matrix.invert(),I.matrix.multiply(H.matrixWorld)),I.matrix.decompose(I.position,I.quaternion,I.scale),I.updateMatrixWorld(!0),I.projectionMatrix.copy(H.projectionMatrix),I.projectionMatrixInverse.copy(H.projectionMatrixInverse),I.isPerspectiveCamera&&(I.fov=Lr*2*Math.atan(1/I.projectionMatrix.elements[5]),I.zoom=1)}this.getCamera=function(){return R},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(I){l=I,d!==null&&(d.fixedFoveation=I),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=I)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(R)},this.getCameraTexture=function(I){return g[I]};let $=null;function V(I,H){if(h=H.getViewerPose(c||o),p=H,h!==null){const tt=h.views;f!==null&&(t.setRenderTargetFramebuffer(y,f.framebuffer),t.setRenderTarget(y));let J=!1;tt.length!==R.cameras.length&&(R.cameras.length=0,J=!0);for(let at=0;at<tt.length;at++){const xt=tt[at];let wt=null;if(f!==null)wt=f.getViewport(xt);else{const kt=u.getViewSubImage(d,xt);wt=kt.viewport,at===0&&(t.setRenderTargetTextures(y,kt.colorTexture,kt.depthStencilTexture),t.setRenderTarget(y))}let St=N[at];St===void 0&&(St=new Jn,St.layers.enable(at),St.viewport=new ye,N[at]=St),St.matrix.fromArray(xt.transform.matrix),St.matrix.decompose(St.position,St.quaternion,St.scale),St.projectionMatrix.fromArray(xt.projectionMatrix),St.projectionMatrixInverse.copy(St.projectionMatrix).invert(),St.viewport.set(wt.x,wt.y,wt.width,wt.height),at===0&&(R.matrix.copy(St.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),J===!0&&R.cameras.push(St)}const W=s.enabledFeatures;if(W&&W.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&M){u=n.getBinding();const at=u.getDepthInformation(tt[0]);at&&at.isValid&&at.texture&&m.init(at,s.renderState)}if(W&&W.includes("camera-access")&&M){t.state.unbindTexture(),u=n.getBinding();for(let at=0;at<tt.length;at++){const xt=tt[at].camera;if(xt){let wt=g[xt];wt||(wt=new yu,g[xt]=wt);const St=u.getCameraImage(xt);wt.sourceTexture=St}}}}for(let tt=0;tt<_.length;tt++){const J=L[tt],W=_[tt];J!==null&&W!==void 0&&W.update(J,H,c||o)}$&&$(I,H),H.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:H}),p=null}const q=new Hu;q.setAnimationLoop(V),this.setAnimationLoop=function(I){$=I},this.dispose=function(){}}}const Cx=new $t,yd=new Kt;yd.set(-1,0,0,0,1,0,0,0,1);function bx(i,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,Au(i)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,v,x,y){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),u(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),d(m,g),g.isMeshPhysicalMaterial&&f(m,g,y)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),M(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?l(m,g,v,x):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===ln&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===ln&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);const v=t.get(g),x=v.envMap,y=v.envMapRotation;x&&(m.envMap.value=x,m.envMapRotation.value.setFromMatrix4(Cx.makeRotationFromEuler(y)).transpose(),x.isCubeTexture&&x.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(yd),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,v,x){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*v,m.scale.value=x*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function u(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function d(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,v){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===ln&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function M(m,g){const v=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Ax(i,t,e,n){let s={},r={};function o(v,x){const y=x.program;n.uniformBlockBinding(v,y,s[v.id])}function a(v,x){let y=s[v.id];y===void 0&&(p(v),y=l(v),s[v.id]=y,v.addEventListener("dispose",m));const _=x.program;n.updateUBOMapping(v,_);const L=t.render.frame;r[v.id]!==L&&(c(v),r[v.id]=L)}function l(v){const x=i.createBuffer(),y=v.__size,_=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,y,_),i.bindBuffer(i.UNIFORM_BUFFER,null),x}function c(v){const x=s[v.id],y=v.uniforms,_=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,x);for(let L=0,w=y.length;L<w;L++){const S=y[L];if(Array.isArray(S))for(let T=0,E=S.length;T<E;T++)h(S[T],L,T,_);else h(S,L,0,_)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(v,x,y,_){if(d(v,x,y,_)===!0){const L=v.__offset,w=v.value;if(Array.isArray(w)){let S=0;for(let T=0;T<w.length;T++){const E=w[T],C=M(E,!0);u(E,v.__data,S),S+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else u(w,v.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,L,v.__data)}}function u(v,x,y){typeof v=="number"||typeof v=="boolean"?x[y]=v:v.isMatrix3?(x[y]=v.elements[0],x[y+1]=v.elements[1],x[y+2]=v.elements[2],x[y+3]=0,x[y+4]=v.elements[3],x[y+5]=v.elements[4],x[y+6]=v.elements[5],x[y+7]=0,x[y+8]=v.elements[6],x[y+9]=v.elements[7],x[y+10]=v.elements[8],x[y+11]=0):ArrayBuffer.isView(v)?x.set(v.subarray(0,x.length-y),y):v.toArray(x,y)}function d(v,x,y,_){const L=v.value,w=x+"_"+y;if(Array.isArray(L)){_[w]===void 0&&(_[w]=[]);const S=_[w];let T=!1;for(let E=0;E<L.length;E++)f(L[E],S,E)===!0&&(T=!0);return T}return f(L,_,w)}function f(v,x,y){if(x[y]===void 0)return typeof v=="number"||typeof v=="boolean"?x[y]=v:ArrayBuffer.isView(v)?x[y]=v.slice():x[y]=v.clone(),!0;{const _=x[y];if(typeof v=="number"||typeof v=="boolean"){if(_!==v)return x[y]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(_.equals(v)===!1)return _.copy(v),!0}}return!1}function p(v){const x=v.uniforms;let y=0;const _=16;for(let w=0,S=x.length;w<S;w++){const T=Array.isArray(x[w])?x[w]:[x[w]];for(let E=0,C=T.length;E<C;E++){const N=T[E],R=Array.isArray(N.value)?N.value:[N.value],A=Array.isArray(x[w])||Array.isArray(N.value);let U=y;for(let G=0,B=R.length;G<B;G++){const F=R[G],Z=M(F,A),$=y%_,V=$%Z.boundary,q=$+V;y+=V,q!==0&&_-q<Z.storage&&(y+=_-q),G===0&&(U=y),y+=Z.storage}const z=N.type==="int"?Int32Array:N.type==="uint"?Uint32Array:Float32Array;N.__data=new z((y-U)/Float32Array.BYTES_PER_ELEMENT),N.__offset=U}}const L=y%_;return L>0&&(y+=_-L),v.__size=y,v.__cache={},this}function M(v,x){const y={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(y.boundary=4,y.storage=4):v.isVector2?(y.boundary=8,y.storage=8):v.isVector3||v.isColor?(y.boundary=16,y.storage=12):v.isVector4?(y.boundary=16,y.storage=16):v.isMatrix3?(y.boundary=16,y.storage=48):v.isMatrix4?(y.boundary=16,y.storage=64):v.isTexture?Yt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(y.boundary=16,y.storage=v.byteLength):Yt("WebGLRenderer: Unsupported uniform value type.",v),x===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function m(v){const x=v.target;x.removeEventListener("dispose",m),i.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function g(){for(const v in s)i.deleteBuffer(s[v]);s={},r={}}return{bind:o,update:a,dispose:g}}const Dx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let hi=null;function Nx(){return hi===null&&(hi=new Gs(Dx,16,16,Bi,Hn),hi.name="DFG_LUT",hi.minFilter=Ue,hi.magFilter=Ue,hi.wrapS=si,hi.wrapT=si,hi.generateMipmaps=!1,hi.needsUpdate=!0),hi}class Rx{constructor(t={}){const{canvas:e=Y0(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Sn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;const M=f,m=new Set([qa,Za,Qa]),g=new Set([Sn,ri,yr,is,Xa,Ka]),v=new Uint32Array(4),x=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]};let _=null,L=null;const w=[],S=[];let T=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=xi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const E=this;let C=!1,N=null,R=null,A=null,U=null;this._outputColorSpace=Be;let z=0,G=0,B=null,F=-1,Z=null;const $=new ye,V=new ye;let q=null;const I=new Pt(0);let H=0,tt=e.width,J=e.height,W=1,rt=null,mt=null;const at=new ye(0,0,tt,J),xt=new ye(0,0,tt,J);let wt=!1;const St=new Hs,kt=new Jl;let Vt=!1,de=!1;const Ut=new $t,Qt=new X,Me=new ye,fe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let he=!1;function Ee(){return B===null?W:1}let Y=n;function ge(D,K){return e.getContext(D,K)}let jt,qt,bt,Ne,Ht,Xt,O,b,et,ft,Q,Mt,Et,ut,dt,_t,j,pt,ht,Lt,yt,Tt,ct;try{const D={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${zi}`),e.addEventListener("webglcontextlost",Ct,!1),e.addEventListener("webglcontextrestored",gt,!1),e.addEventListener("webglcontextcreationerror",vt,!1),Y===null){const K="webgl2";if(Y=ge(K,D),Y===null)throw ge(K)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ot()}catch(D){throw e.removeEventListener("webglcontextlost",Ct,!1),e.removeEventListener("webglcontextrestored",gt,!1),e.removeEventListener("webglcontextcreationerror",vt,!1),ce("WebGLRenderer: "+D.message),D}function ot(){jt=new UM(Y),jt.init(),yt=new Sx(Y,jt),qt=new LM(Y,jt,t,yt),bt=new yx(Y,jt),qt.reversedDepthBuffer&&d&&bt.buffers.depth.setReversed(!0),R=Y.createFramebuffer(),A=Y.createFramebuffer(),U=Y.createFramebuffer(),Ne=new FM(Y),Ht=new ox,Xt=new wx(Y,jt,bt,Ht,qt,yt,Ne),O=new PM(E),b=new ym(Y),Tt=new SM(Y,b),et=new OM(Y,b,Ne,Tt),ft=new BM(Y,et,b,Tt,Ne),pt=new kM(Y,qt,Xt),dt=new TM(Ht),Q=new rx(E,O,jt,qt,Tt,dt),Mt=new bx(E,Ht),Et=new lx,ut=new px(jt),j=new wM(E,O,bt,ft,p,l),_t=new vx(E,ft,qt),ct=new Ax(Y,Ne,qt,bt),ht=new _M(Y,jt,Ne),Lt=new zM(Y,jt,Ne),Ne.programs=Q.programs,E.capabilities=qt,E.extensions=jt,E.properties=Ht,E.renderLists=Et,E.shadowMap=_t,E.state=bt,E.info=Ne}M!==Sn&&(T=new jM(M,e.width,e.height,a,s,r));const st=new Ex(E,Y);this.xr=st,this.getContext=function(){return Y},this.getContextAttributes=function(){return Y.getContextAttributes()},this.forceContextLoss=function(){const D=jt.get("WEBGL_lose_context");D&&D.loseContext()},this.forceContextRestore=function(){const D=jt.get("WEBGL_lose_context");D&&D.restoreContext()},this.getPixelRatio=function(){return W},this.setPixelRatio=function(D){D!==void 0&&(W=D,this.setSize(tt,J,!1))},this.getSize=function(D){return D.set(tt,J)},this.setSize=function(D,K,lt=!0){if(st.isPresenting){Yt("WebGLRenderer: Can't change size while VR device is presenting.");return}tt=D,J=K,e.width=Math.floor(D*W),e.height=Math.floor(K*W),lt===!0&&(e.style.width=D+"px",e.style.height=K+"px"),T!==null&&T.setSize(e.width,e.height),this.setViewport(0,0,D,K)},this.getDrawingBufferSize=function(D){return D.set(tt*W,J*W).floor()},this.setDrawingBufferSize=function(D,K,lt){tt=D,J=K,W=lt,e.width=Math.floor(D*lt),e.height=Math.floor(K*lt),this.setViewport(0,0,D,K)},this.setEffects=function(D){if(M===Sn){ce("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(D){for(let K=0;K<D.length;K++)if(D[K].isOutputPass===!0){Yt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}T.setEffects(D||[])},this.getCurrentViewport=function(D){return D.copy($)},this.getViewport=function(D){return D.copy(at)},this.setViewport=function(D,K,lt,nt){D.isVector4?at.set(D.x,D.y,D.z,D.w):at.set(D,K,lt,nt),bt.viewport($.copy(at).multiplyScalar(Ee()).round())},this.getScissor=function(D){return D.copy(xt)},this.setScissor=function(D,K,lt,nt){D.isVector4?xt.set(D.x,D.y,D.z,D.w):xt.set(D,K,lt,nt),bt.scissor(V.copy(xt).multiplyScalar(Ee()).round())},this.getScissorTest=function(){return wt},this.setScissorTest=function(D){bt.setScissorTest(wt=D)},this.setOpaqueSort=function(D){rt=D},this.setTransparentSort=function(D){mt=D},this.getClearColor=function(D){return D.copy(j.getClearColor())},this.setClearColor=function(){j.setClearColor(...arguments)},this.getClearAlpha=function(){return j.getClearAlpha()},this.setClearAlpha=function(){j.setClearAlpha(...arguments)},this.clear=function(D=!0,K=!0,lt=!0){let nt=0;if(D){let it=!1;if(B!==null){const Dt=B.texture.format;it=m.has(Dt)}if(it){const Dt=B.texture.type,Ot=g.has(Dt),At=j.getClearColor(),It=j.getClearAlpha(),Bt=At.r,Jt=At.g,se=At.b;Ot?(v[0]=Bt,v[1]=Jt,v[2]=se,v[3]=It,Y.clearBufferuiv(Y.COLOR,0,v)):(x[0]=Bt,x[1]=Jt,x[2]=se,x[3]=It,Y.clearBufferiv(Y.COLOR,0,x))}else nt|=Y.COLOR_BUFFER_BIT}K&&(nt|=Y.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),lt&&(nt|=Y.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),nt!==0&&Y.clear(nt)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(D){D.setRenderer(this),N=D},this.dispose=function(){e.removeEventListener("webglcontextlost",Ct,!1),e.removeEventListener("webglcontextrestored",gt,!1),e.removeEventListener("webglcontextcreationerror",vt,!1),j.dispose(),Et.dispose(),ut.dispose(),Xt.dispose(),Ht.dispose(),O.dispose(),ft.dispose(),et.dispose(),Tt.dispose(),ct.dispose(),Q.dispose(),st.dispose(),st.removeEventListener("sessionstart",_e),st.removeEventListener("sessionend",Je),rn.stop()};function Ct(D){D.preventDefault(),Oh("WebGLRenderer: Context Lost."),C=!0}function gt(){Oh("WebGLRenderer: Context Restored."),C=!1;const D=Ne.autoReset,K=_t.enabled,lt=_t.autoUpdate,nt=_t.needsUpdate,it=_t.type;ot(),Ne.autoReset=D,_t.enabled=K,_t.autoUpdate=lt,_t.needsUpdate=nt,_t.type=it}function vt(D){ce("WebGLRenderer: A WebGL context could not be created. Reason: ",D.statusMessage)}function Gt(D){const K=D.target;K.removeEventListener("dispose",Gt),Zt(K)}function Zt(D){we(D),Ht.remove(D)}function we(D){const K=Ht.get(D).programs;K!==void 0&&(K.forEach(function(lt){Q.releaseProgram(lt)}),D.isShaderMaterial&&Q.releaseShaderCache(D))}this.renderBufferDirect=function(D,K,lt,nt,it,Dt){K===null&&(K=fe);const Ot=it.isMesh&&it.matrixWorld.determinantAffine()<0,At=tw(D,K,lt,nt,it);bt.setMaterial(nt,Ot);let It=lt.index,Bt=1;if(nt.wireframe===!0){if(It=et.getWireframeAttribute(lt),It===void 0)return;Bt=2}const Jt=lt.drawRange,se=lt.attributes.position;let zt=Jt.start*Bt,re=(Jt.start+Jt.count)*Bt;Dt!==null&&(zt=Math.max(zt,Dt.start*Bt),re=Math.min(re,(Dt.start+Dt.count)*Bt)),It!==null?(zt=Math.max(zt,0),re=Math.min(re,It.count)):se!=null&&(zt=Math.max(zt,0),re=Math.min(re,se.count));const Xe=re-zt;if(Xe<0||Xe===1/0)return;Tt.setup(it,nt,At,lt,It);let ve,xe=ht;if(It!==null&&(ve=b.get(It),xe=Lt,xe.setIndex(ve)),it.isMesh)nt.wireframe===!0?(bt.setLineWidth(nt.wireframeLinewidth*Ee()),xe.setMode(Y.LINES)):xe.setMode(Y.TRIANGLES);else if(it.isLine){let fn=nt.linewidth;fn===void 0&&(fn=1),bt.setLineWidth(fn*Ee()),it.isLineSegments?xe.setMode(Y.LINES):it.isLineLoop?xe.setMode(Y.LINE_LOOP):xe.setMode(Y.LINE_STRIP)}else it.isPoints?xe.setMode(Y.POINTS):it.isSprite&&xe.setMode(Y.TRIANGLES);if(it.isBatchedMesh)if(jt.get("WEBGL_multi_draw"))xe.renderMultiDraw(it._multiDrawStarts,it._multiDrawCounts,it._multiDrawCount);else{const fn=it._multiDrawStarts,Ft=it._multiDrawCounts,xn=it._multiDrawCount,pe=It?b.get(It).bytesPerElement:1,Ss=Ht.get(nt).currentProgram.getUniforms();for(let pn=0;pn<xn;pn++)Ss.setValue(Y,"_gl_DrawID",pn),xe.render(fn[pn]/pe,Ft[pn])}else if(it.isInstancedMesh)xe.renderInstances(zt,Xe,it.count);else if(lt.isInstancedBufferGeometry){const fn=lt._maxInstanceCount!==void 0?lt._maxInstanceCount:1/0,Ft=Math.min(lt.instanceCount,fn);xe.renderInstances(zt,Xe,Ft)}else xe.render(zt,Xe)};function We(D,K,lt,nt){N!==null&&D.isNodeMaterial&&N.setObject(nt,D),Vt===!0&&dt.setState(D,lt,!1),D.transparent===!0&&D.side===be&&D.forceSinglePass===!1?(D.side=ln,D.needsUpdate=!0,Ye(D,K,nt),D.side=ii,D.needsUpdate=!0,Ye(D,K,nt),D.side=be):Ye(D,K,nt)}this.compile=function(D,K,lt=null){lt===null&&(lt=D),N!==null&&N.renderStart(D,K,lt),L=ut.get(lt),L.init(K),S.push(L),lt.traverseVisible(function(it){it.isLight&&it.layers.test(K.layers)&&(L.pushLight(it),it.castShadow&&L.pushShadow(it))}),D!==lt&&D.traverseVisible(function(it){it.isLight&&it.layers.test(K.layers)&&(L.pushLight(it),it.castShadow&&L.pushShadow(it))}),L.setupLights(),N!==null&&N.updateLights(L.state.lightsArray),de=this.localClippingEnabled,Vt=dt.init(this.clippingPlanes,de),Vt===!0&&dt.setGlobalState(this.clippingPlanes,K),N!==null&&_t.render(L.state.shadowsArray,lt,K);const nt=new Set;return D.traverse(function(it){if(!(it.isMesh||it.isPoints||it.isLine||it.isSprite))return;const Dt=it.material;if(Dt)if(Array.isArray(Dt))for(let Ot=0;Ot<Dt.length;Ot++){const At=Dt[Ot];We(At,lt,K,it),nt.add(At)}else We(Dt,lt,K,it),nt.add(Dt)}),L=S.pop(),N!==null&&N.renderEnd(),nt},this.compileAsync=function(D,K,lt=null){const nt=this.compile(D,K,lt);return new Promise(it=>{function Dt(){if(nt.forEach(function(Ot){const It=Ht.get(Ot).currentProgram;(It===void 0||It.isReady())&&nt.delete(Ot)}),nt.size===0){it(D);return}setTimeout(Dt,10)}jt.get("KHR_parallel_shader_compile")!==null?Dt():setTimeout(Dt,10)})};let Se=null;function ke(D){Se&&Se(D)}function _e(){rn.stop()}function Je(){rn.start()}const rn=new Hu;rn.setAnimationLoop(ke),typeof self<"u"&&rn.setContext(self),this.setAnimationLoop=function(D){Se=D,st.setAnimationLoop(D),D===null?rn.stop():rn.start()},st.addEventListener("sessionstart",_e),st.addEventListener("sessionend",Je),this.render=function(D,K){if(K!==void 0&&K.isCamera!==!0){ce("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;N!==null&&N.renderStart(D,K);const lt=st.enabled===!0&&st.isPresenting===!0,nt=T!==null&&(B===null||lt)&&T.begin(E,B);if(D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),K.parent===null&&K.matrixWorldAutoUpdate===!0&&K.updateMatrixWorld(),st.enabled===!0&&st.isPresenting===!0&&(T===null||T.isCompositing()===!1)&&(st.cameraAutoUpdate===!0&&st.updateCamera(K),K=st.getCamera()),D.isScene===!0&&D.onBeforeRender(E,D,K,B),L=ut.get(D,S.length),L.init(K),L.state.textureUnits=Xt.getTextureUnits(),S.push(L),Ut.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),K.isArrayCamera?kt.setFromArrayCamera(K):St.setFromProjectionMatrix(Ut,Wn,K.reversedDepth),de=this.localClippingEnabled,Vt=dt.init(this.clippingPlanes,de),_=Et.get(D,w.length),_.init(),w.push(_),this.info.render.frame++,st.enabled===!0&&st.isPresenting===!0){const Ot=E.xr.getDepthSensingMesh();Ot!==null&&on(Ot,K,-1/0,E.sortObjects)}on(D,K,0,E.sortObjects),_.finish(),N!==null&&N.updateLights(L.state.lightsArray),E.sortObjects===!0&&_.sort(rt,mt),he=st.enabled===!1||st.isPresenting===!1||st.hasDepthSensing()===!1,he&&j.addToRenderList(_,D),this.info.autoReset===!0&&this.info.reset(),Vt===!0&&dt.beginShadows();const it=L.state.shadowsArray;if(_t.render(it,D,K),Vt===!0&&dt.endShadows(),(nt&&T.hasRenderPass())===!1){const Ot=_.opaque,At=_.transmissive;if(L.setupLights(),K.isArrayCamera){const It=K.cameras;if(At.length>0)for(let Bt=0,Jt=It.length;Bt<Jt;Bt++){const se=It[Bt];Ce(Ot,At,D,se)}he&&j.render(D);for(let Bt=0,Jt=It.length;Bt<Jt;Bt++){const se=It[Bt];Nn(_,D,se,se.viewport)}}else At.length>0&&Ce(Ot,At,D,K),he&&j.render(D),Nn(_,D,K)}B!==null&&G===0&&(Xt.updateMultisampleRenderTarget(B),Xt.updateRenderTargetMipmap(B)),nt&&T.end(E),D.isScene===!0&&D.onAfterRender(E,D,K),Tt.resetDefaultState(),F=-1,Z=null,S.pop(),S.length>0?(L=S[S.length-1],Xt.setTextureUnits(L.state.textureUnits),Vt===!0&&dt.setGlobalState(E.clippingPlanes,L.state.camera)):L=null,w.pop(),w.length>0?_=w[w.length-1]:_=null,N!==null&&N.renderEnd()};function on(D,K,lt,nt){if(D.visible===!1)return;if(D.layers.test(K.layers)){if(D.isGroup)lt=D.renderOrder;else if(D.isLOD)D.autoUpdate===!0&&D.update(K);else if(D.isLight)L.pushLight(D),D.castShadow&&L.pushShadow(D);else if(D.isSprite){const Ot=K.isArrayCamera?kt:St;if(!D.frustumCulled||D.intersectsFrustum(Ot)){nt&&Me.setFromMatrixPosition(D.matrixWorld).applyMatrix4(Ut);const At=ft.update(D),It=D.material;It.visible&&_.push(D,At,It,lt,Me.z,null,K)}}else if(D.isMesh||D.isLine||D.isPoints){const Ot=K.isArrayCamera?kt:St;if(!D.frustumCulled||D.intersectsFrustum(Ot)){const At=ft.update(D),It=D.material;if(nt&&(D.boundingSphere!==void 0?(D.boundingSphere===null&&D.computeBoundingSphere(),Me.copy(D.boundingSphere.center)):(At.boundingSphere===null&&At.computeBoundingSphere(),Me.copy(At.boundingSphere.center)),Me.applyMatrix4(D.matrixWorld).applyMatrix4(Ut)),Array.isArray(It)){const Bt=At.groups;for(let Jt=0,se=Bt.length;Jt<se;Jt++){const zt=Bt[Jt],re=It[zt.materialIndex];re&&re.visible&&_.push(D,At,re,lt,Me.z,zt,K)}}else It.visible&&_.push(D,At,It,lt,Me.z,null,K)}}}const Dt=D.children;for(let Ot=0,At=Dt.length;Ot<At;Ot++)on(Dt[Ot],K,lt,nt)}function Nn(D,K,lt,nt){const{opaque:it,transmissive:Dt,transparent:Ot}=D;L.setupLightsView(lt),Vt===!0&&dt.setGlobalState(E.clippingPlanes,lt),nt&&bt.viewport($.copy(nt)),it.length>0&&Ve(it,K,lt),Dt.length>0&&Ve(Dt,K,lt),Ot.length>0&&Ve(Ot,K,lt),bt.buffers.depth.setTest(!0),bt.buffers.depth.setMask(!0),bt.buffers.color.setMask(!0),bt.setPolygonOffset(!1)}function Ce(D,K,lt,nt){if((lt.isScene===!0?lt.overrideMaterial:null)!==null)return;if(L.state.transmissionRenderTarget[nt.id]===void 0){const zt=jt.has("EXT_color_buffer_half_float")||jt.has("EXT_color_buffer_float");L.state.transmissionRenderTarget[nt.id]=new Un(1,1,{generateMipmaps:!0,type:zt?Hn:Sn,minFilter:In,samples:Math.max(4,qt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:oe.workingColorSpace})}const Dt=L.state.transmissionRenderTarget[nt.id],Ot=nt.viewport||$;Dt.setSize(Ot.z*E.transmissionResolutionScale,Ot.w*E.transmissionResolutionScale);const At=E.getRenderTarget(),It=E.getActiveCubeFace(),Bt=E.getActiveMipmapLevel();E.setRenderTarget(Dt),E.getClearColor(I),H=E.getClearAlpha(),H<1&&E.setClearColor(16777215,.5),E.clear(),he&&j.render(lt);const Jt=E.toneMapping;E.toneMapping=xi;const se=nt.viewport;if(nt.viewport!==void 0&&(nt.viewport=void 0),L.setupLightsView(nt),Vt===!0&&dt.setGlobalState(E.clippingPlanes,nt),Ve(D,lt,nt),Xt.updateMultisampleRenderTarget(Dt),Xt.updateRenderTargetMipmap(Dt),jt.has("WEBGL_multisampled_render_to_texture")===!1){let zt=!1;for(let re=0,Xe=K.length;re<Xe;re++){const ve=K[re],{object:xe,geometry:fn,material:Ft,group:xn}=ve;if(Ft.side===be&&xe.layers.test(nt.layers)){const pe=Ft.side;Ft.side=ln,Ft.needsUpdate=!0,ei(xe,lt,nt,fn,Ft,xn),Ft.side=pe,Ft.needsUpdate=!0,zt=!0}}zt===!0&&(Xt.updateMultisampleRenderTarget(Dt),Xt.updateRenderTargetMipmap(Dt))}E.setRenderTarget(At,It,Bt),E.setClearColor(I,H),se!==void 0&&(nt.viewport=se),E.toneMapping=Jt}function Ve(D,K,lt){const nt=K.isScene===!0?K.overrideMaterial:null;for(let it=0,Dt=D.length;it<Dt;it++){const Ot=D[it],{object:At,geometry:It,group:Bt}=Ot;let Jt=Ot.material;Jt.allowOverride===!0&&nt!==null&&(Jt=nt),At.layers.test(lt.layers)&&ei(At,K,lt,It,Jt,Bt)}}function ei(D,K,lt,nt,it,Dt){N!==null&&it.isNodeMaterial&&N.setObject(D,it),D.onBeforeRender(E,K,lt,nt,it,Dt),D.modelViewMatrix.multiplyMatrices(lt.matrixWorldInverse,D.matrixWorld),D.normalMatrix.getNormalMatrix(D.modelViewMatrix),it.onBeforeRender(E,K,lt,nt,D,Dt),it.transparent===!0&&it.side===be&&it.forceSinglePass===!1?(it.side=ln,it.needsUpdate=!0,E.renderBufferDirect(lt,K,nt,it,D,Dt),it.side=ii,it.needsUpdate=!0,E.renderBufferDirect(lt,K,nt,it,D,Dt),it.side=be):E.renderBufferDirect(lt,K,nt,it,D,Dt),D.onAfterRender(E,K,lt,nt,it,Dt)}function Ui(D){let K=0;for(const lt of D)lt.texture!==null&&K++;return K}function Ye(D,K,lt){K.isScene!==!0&&(K=fe);const nt=Ht.get(D),it=L.state.lights,Dt=L.state.shadowsArray,Ot=it.state.version,At=Q.getParameters(D,it.state,Dt,K,lt,L.state.lightProbeGridArray),It=Q.getProgramCacheKey(At);let Bt=nt.programs;nt.environment=D.isMeshStandardMaterial||D.isMeshLambertMaterial||D.isMeshPhongMaterial?K.environment:null,nt.fog=K.fog;const Jt=D.isMeshStandardMaterial||D.isMeshLambertMaterial&&!D.envMap||D.isMeshPhongMaterial&&!D.envMap;nt.envMap=O.get(D.envMap||nt.environment,Jt),nt.envMapRotation=nt.environment!==null&&D.envMap===null?K.environmentRotation:D.envMapRotation,Bt===void 0&&(D.addEventListener("dispose",Gt),Bt=new Map,nt.programs=Bt,nt.programVariants=new Map);let se=Bt.get(It);if(se!==void 0){if(nt.currentProgram===se&&nt.lightsStateVersion===Ot)return h0(D,At),se}else At.uniforms=Q.getUniforms(D),N!==null&&D.isNodeMaterial&&N.build(D,lt,At),D.onBeforeCompile(At,E),se=Q.acquireProgram(At,It),Bt.set(It,se),nt.uniforms=At.uniforms;const zt=nt.uniforms;return(!D.isShaderMaterial&&!D.isRawShaderMaterial||D.clipping===!0)&&(zt.clippingPlanes=dt.uniform),h0(D,At),nt.needsLights=nw(D),nt.lightsStateVersion=Ot,nt.needsLights&&(zt.ambientLightColor.value=it.state.ambient,zt.lightProbe.value=it.state.probe,zt.sunLights.value=it.state.sun,zt.sunLightShadows.value=it.state.sunShadow,zt.directionalLights.value=it.state.directional,zt.directionalLightShadows.value=it.state.directionalShadow,zt.spotLights.value=it.state.spot,zt.spotLightShadows.value=it.state.spotShadow,zt.rectAreaLights.value=it.state.rectArea,zt.ltc_1.value=it.state.rectAreaLTC1,zt.ltc_2.value=it.state.rectAreaLTC2,zt.pointLights.value=it.state.point,zt.pointLightShadows.value=it.state.pointShadow,zt.hemisphereLights.value=it.state.hemi,zt.sunShadowMatrix.value=it.state.sunShadowMatrix,zt.sunShadowCascade.value=it.state.sunShadowCascade,zt.directionalShadowMatrix.value=it.state.directionalShadowMatrix,zt.spotLightMatrix.value=it.state.spotLightMatrix,zt.spotLightMap.value=it.state.spotLightMap,zt.pointShadowMatrix.value=it.state.pointShadowMatrix),nt.numLightProbeGrids=Ui(L.state.lightProbeGridArray),nt.currentProgram=se,nt.uniformsList=null,se}function Rn(D,K,lt,nt,it){const Dt=Ht.get(D),Ot=Dt.currentProgram.id+","+nt+","+it;let At=Dt.programVariants.get(Ot);return At===void 0?(At=Ye(D,K,lt),Dt.programVariants.set(Ot,At)):(Dt.currentProgram=At,Dt.uniformsList=null,Dt.outputColorSpace=nt,Dt.toneMapping=it),At}function mi(D){if(D.uniformsList===null){const K=D.currentProgram.getUniforms();D.uniformsList=Jo.seqWithValue(K.seq,D.uniforms)}return D.uniformsList}function h0(D,K){const lt=Ht.get(D);lt.outputColorSpace=K.outputColorSpace,lt.batching=K.batching,lt.batchingColor=K.batchingColor,lt.instancing=K.instancing,lt.instancingColor=K.instancingColor,lt.instancingMorph=K.instancingMorph,lt.skinning=K.skinning,lt.morphTargets=K.morphTargets,lt.morphNormals=K.morphNormals,lt.morphColors=K.morphColors,lt.morphTargetsCount=K.morphTargetsCount,lt.numClippingPlanes=K.numClippingPlanes,lt.numIntersection=K.numClipIntersection,lt.vertexAlphas=K.vertexAlphas,lt.vertexTangents=K.vertexTangents,lt.toneMapping=K.toneMapping}function tw(D,K,lt,nt,it){K.isScene!==!0&&(K=fe),Xt.resetTextureUnits();const Dt=K.fog,Ot=nt.isMeshStandardMaterial||nt.isMeshLambertMaterial||nt.isMeshPhongMaterial?K.environment:null,At=B===null?E.outputColorSpace:B.isXRRenderTarget===!0?B.texture.colorSpace:oe.workingColorSpace,It=nt.isMeshStandardMaterial||nt.isMeshLambertMaterial&&!nt.envMap||nt.isMeshPhongMaterial&&!nt.envMap,Bt=O.get(nt.envMap||Ot,It),Jt=nt.vertexColors===!0&&!!lt.attributes.color&&lt.attributes.color.itemSize===4,se=!!lt.attributes.tangent&&(!!nt.normalMap||nt.anisotropy>0),zt=!!lt.morphAttributes.position,re=!!lt.morphAttributes.normal,Xe=!!lt.morphAttributes.color;let ve=xi;nt.toneMapped&&(B===null||B.isXRRenderTarget===!0)&&(ve=E.toneMapping);const xe=lt.morphAttributes.position||lt.morphAttributes.normal||lt.morphAttributes.color,fn=xe!==void 0?xe.length:0,Ft=Ht.get(nt),xn=L.state.lights;if(Vt===!0&&(de===!0||D!==Z)){const Re=D===Z&&nt.id===F;dt.setState(nt,D,Re)}let pe=!1,Ss=!1;nt.version===Ft.__version?Ft.needsLights&&Ft.lightsStateVersion!==xn.state.version||it.isBatchedMesh&&Ft.batching===!1||!it.isBatchedMesh&&Ft.batching===!0||it.isBatchedMesh&&Ft.batchingColor===!0&&it._colorsTexture===null||it.isBatchedMesh&&Ft.batchingColor===!1&&it._colorsTexture!==null||it.isInstancedMesh&&Ft.instancing===!1||!it.isInstancedMesh&&Ft.instancing===!0||it.isSkinnedMesh&&Ft.skinning===!1||!it.isSkinnedMesh&&Ft.skinning===!0||it.isInstancedMesh&&Ft.instancingColor===!0&&it.instanceColor===null||it.isInstancedMesh&&Ft.instancingColor===!1&&it.instanceColor!==null||it.isInstancedMesh&&Ft.instancingMorph===!0&&it.morphTexture===null||it.isInstancedMesh&&Ft.instancingMorph===!1&&it.morphTexture!==null||Ft.envMap!==Bt||nt.fog===!0&&Ft.fog!==Dt||Ft.numClippingPlanes!==void 0&&(Ft.numClippingPlanes!==dt.numPlanes||Ft.numIntersection!==dt.numIntersection)||Ft.vertexAlphas!==Jt||Ft.vertexTangents!==se||Ft.morphTargets!==zt||Ft.morphNormals!==re||Ft.morphColors!==Xe||Ft.morphTargetsCount!==fn||Ft.numLightProbeGrids!==Ui(L.state.lightProbeGridArray)?pe=!0:(Ft.outputColorSpace!==At||Ft.toneMapping!==ve)&&(Ss=!0):(pe=!0,Ft.__version=nt.version);let pn=Ft.currentProgram;(pe===!0||Ss===!0)&&(pn=Ss===!0?Rn(nt,K,it,At,ve):Ye(nt,K,it),N&&nt.isNodeMaterial&&N.onUpdateProgram(nt,pn,Ft));let Ra=!1,ns=!1,_s=!1;const le=pn.getUniforms(),an=Ft.uniforms;if(bt.useProgram(pn.program)&&(Ra=!0,ns=!0,_s=!0),nt.id!==F&&(F=nt.id,ns=!0),Ra||Z!==D){bt.buffers.depth.getReversed()&&D.reversedDepth!==!0&&(D._reversedDepth=!0,D.updateProjectionMatrix()),le.setValue(Y,"projectionMatrix",D.projectionMatrix),le.setValue(Y,"viewMatrix",D.matrixWorldInverse);const nn=le.map.cameraPosition;nn!==void 0&&nn.setValue(Y,Qt.setFromMatrixPosition(D.matrixWorld)),qt.logarithmicDepthBuffer&&le.setValue(Y,"logDepthBufFC",2/(Math.log(D.far+1)/Math.LN2)),(nt.isMeshPhongMaterial||nt.isMeshToonMaterial||nt.isMeshLambertMaterial||nt.isMeshBasicMaterial||nt.isMeshStandardMaterial||nt.isShaderMaterial)&&le.setValue(Y,"isOrthographic",D.isOrthographicCamera===!0),Z!==D&&(Z=D,ns=!0,_s=!0)}if(Ft.needsLights&&(xn.state.sunShadowMap.length>0&&le.setValue(Y,"sunShadowMap",xn.state.sunShadowMap,Xt),xn.state.directionalShadowMap.length>0&&le.setValue(Y,"directionalShadowMap",xn.state.directionalShadowMap,Xt),xn.state.spotShadowMap.length>0&&le.setValue(Y,"spotShadowMap",xn.state.spotShadowMap,Xt),xn.state.pointShadowMap.length>0&&le.setValue(Y,"pointShadowMap",xn.state.pointShadowMap,Xt)),it.isSkinnedMesh){le.setOptional(Y,it,"bindMatrix"),le.setOptional(Y,it,"bindMatrixInverse");const Re=it.skeleton;Re&&(Re.boneTexture===null&&Re.computeBoneTexture(),le.setValue(Y,"boneTexture",Re.boneTexture,Xt))}it.isBatchedMesh&&(le.setOptional(Y,it,"batchingTexture"),le.setValue(Y,"batchingTexture",it._matricesTexture,Xt),le.setOptional(Y,it,"batchingIdTexture"),le.setValue(Y,"batchingIdTexture",it._indirectTexture,Xt),le.setOptional(Y,it,"batchingColorTexture"),it._colorsTexture!==null&&le.setValue(Y,"batchingColorTexture",it._colorsTexture,Xt));const ni=lt.morphAttributes;if((ni.position!==void 0||ni.normal!==void 0||ni.color!==void 0)&&pt.update(it,lt,pn),(ns||Ft.receiveShadow!==it.receiveShadow)&&(Ft.receiveShadow=it.receiveShadow,le.setValue(Y,"receiveShadow",it.receiveShadow)),(nt.isMeshStandardMaterial||nt.isMeshLambertMaterial||nt.isMeshPhongMaterial)&&nt.envMap===null&&K.environment!==null&&(an.envMapIntensity.value=K.environmentIntensity),an.dfgLUT!==void 0&&(an.dfgLUT.value=Nx()),ns){if(le.setValue(Y,"toneMappingExposure",E.toneMappingExposure),Ft.needsLights&&ew(an,_s),Dt&&nt.fog===!0&&Mt.refreshFogUniforms(an,Dt),Mt.refreshMaterialUniforms(an,nt,W,J,L.state.transmissionRenderTarget[D.id]),Ft.needsLights&&Ft.numLightProbeGrids>0){const Re=y;let nn=0;for(const Oi of L.state.lightProbeGridArray)Oi.texture!==null&&(Re.textures[nn]=Oi.texture,Re.min[nn]=Oi.boundingBox.min,Re.max[nn]=Oi.boundingBox.max,Re.resolution[nn]=Oi.resolution,nn++);for(const Oi in Re)Re[Oi].length=nn;an.probesSH.value=Re.textures,an.probesMin.value=Re.min,an.probesMax.value=Re.max,an.probesResolution.value=Re.resolution}Jo.upload(Y,mi(Ft),an,Xt)}if(nt.isShaderMaterial&&nt.uniformsNeedUpdate===!0&&(Jo.upload(Y,mi(Ft),an,Xt),nt.uniformsNeedUpdate=!1),nt.isSpriteMaterial&&le.setValue(Y,"center",it.center),le.setValue(Y,"modelViewMatrix",it.modelViewMatrix),le.setValue(Y,"normalMatrix",it.normalMatrix),le.setValue(Y,"modelMatrix",it.matrixWorld),nt.uniformsGroups!==void 0){const Re=nt.uniformsGroups;for(let nn=0,Oi=Re.length;nn<Oi;nn++){const d0=Re[nn];ct.update(d0,pn),ct.bind(d0,pn)}}return pn}function ew(D,K){D.ambientLightColor.needsUpdate=K,D.lightProbe.needsUpdate=K,D.sunLights.needsUpdate=K,D.sunLightShadows.needsUpdate=K,D.directionalLights.needsUpdate=K,D.directionalLightShadows.needsUpdate=K,D.pointLights.needsUpdate=K,D.pointLightShadows.needsUpdate=K,D.spotLights.needsUpdate=K,D.spotLightShadows.needsUpdate=K,D.rectAreaLights.needsUpdate=K,D.hemisphereLights.needsUpdate=K}function nw(D){return D.isMeshLambertMaterial||D.isMeshToonMaterial||D.isMeshPhongMaterial||D.isMeshStandardMaterial||D.isShadowMaterial||D.isShaderMaterial&&D.lights===!0}this.getActiveCubeFace=function(){return z},this.getActiveMipmapLevel=function(){return G},this.getRenderTarget=function(){return B},this.setRenderTargetTextures=function(D,K,lt){const nt=Ht.get(D);nt.__autoAllocateDepthBuffer=D.resolveDepthBuffer===!1,nt.__autoAllocateDepthBuffer===!1&&(nt.__useRenderToTexture=!1),Ht.get(D.texture).__webglTexture=K,Ht.get(D.depthTexture).__webglTexture=nt.__autoAllocateDepthBuffer?void 0:lt,nt.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(D,K){const lt=Ht.get(D);lt.__webglFramebuffer=K,lt.__useDefaultFramebuffer=K===void 0},this.setRenderTarget=function(D,K=0,lt=0){B=D,z=K,G=lt;let nt=null,it=!1,Dt=!1;if(D){const At=Ht.get(D);if(At.__useDefaultFramebuffer!==void 0){bt.bindFramebuffer(Y.FRAMEBUFFER,At.__webglFramebuffer),$.copy(D.viewport),V.copy(D.scissor),q=D.scissorTest,bt.viewport($),bt.scissor(V),bt.setScissorTest(q),F=-1;return}else if(At.__webglFramebuffer===void 0)Xt.setupRenderTarget(D);else if(At.__hasExternalTextures)Xt.rebindTextures(D,Ht.get(D.texture).__webglTexture,Ht.get(D.depthTexture).__webglTexture);else if(D.depthBuffer){const Jt=D.depthTexture;if(At.__boundDepthTexture!==Jt){if(Jt!==null&&Ht.has(Jt)&&(D.width!==Jt.image.width||D.height!==Jt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Xt.setupDepthRenderbuffer(D)}}const It=D.texture;(It.isData3DTexture||It.isDataArrayTexture||It.isCompressedArrayTexture)&&(Dt=!0);const Bt=Ht.get(D).__webglFramebuffer;D.isWebGLCubeRenderTarget?(Array.isArray(Bt[K])?nt=Bt[K][lt]:nt=Bt[K],it=!0):D.samples>0&&Xt.useMultisampledRTT(D)===!1?nt=Ht.get(D).__webglMultisampledFramebuffer:Array.isArray(Bt)?nt=Bt[lt]:nt=Bt,$.copy(D.viewport),V.copy(D.scissor),q=D.scissorTest}else $.copy(at).multiplyScalar(W).floor(),V.copy(xt).multiplyScalar(W).floor(),q=wt;if(lt!==0&&(nt=R),bt.bindFramebuffer(Y.FRAMEBUFFER,nt)&&bt.drawBuffers(D,nt),bt.viewport($),bt.scissor(V),bt.setScissorTest(q),it){const At=Ht.get(D.texture);Y.framebufferTexture2D(Y.FRAMEBUFFER,Y.COLOR_ATTACHMENT0,Y.TEXTURE_CUBE_MAP_POSITIVE_X+K,At.__webglTexture,lt)}else if(Dt){const At=K;for(let It=0;It<D.textures.length;It++){const Bt=Ht.get(D.textures[It]);Y.framebufferTextureLayer(Y.FRAMEBUFFER,Y.COLOR_ATTACHMENT0+It,Bt.__webglTexture,lt,At)}}else if(D!==null&&lt!==0){const At=Ht.get(D.texture);Y.framebufferTexture2D(Y.FRAMEBUFFER,Y.COLOR_ATTACHMENT0,Y.TEXTURE_2D,At.__webglTexture,lt)}F=-1};function u0(D){const K=Ht.get(D);return(K.__readFormat!==D.format||K.__readType!==D.type)&&(K.__readFormat=D.format,K.__readType=D.type,K.__formatReadable=qt.textureFormatReadable(D.format),K.__typeReadable=qt.textureTypeReadable(D.type)),K}this.readRenderTargetPixels=function(D,K,lt,nt,it,Dt,Ot,At=0){if(!(D&&D.isWebGLRenderTarget)){ce("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let It=Ht.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&Ot!==void 0&&(It=It[Ot],Array.isArray(It)&&(It=It[0])),It){bt.bindFramebuffer(Y.FRAMEBUFFER,It);try{const Bt=D.textures[At],Jt=Bt.format,se=Bt.type;D.textures.length>1&&Y.readBuffer(Y.COLOR_ATTACHMENT0+At);const zt=u0(Bt);if(zt.__formatReadable===!1){ce("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(zt.__typeReadable===!1){ce("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}K>=0&&K<=D.width-nt&&lt>=0&&lt<=D.height-it&&Y.readPixels(K,lt,nt,it,yt.convert(Jt),yt.convert(se),Dt)}finally{const Bt=B!==null?Ht.get(B).__webglFramebuffer:null;bt.bindFramebuffer(Y.FRAMEBUFFER,Bt)}}},this.readRenderTargetPixelsAsync=async function(D,K,lt,nt,it,Dt,Ot,At=0){if(!(D&&D.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let It=Ht.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&Ot!==void 0&&(It=It[Ot],Array.isArray(It)&&(It=It[0])),It)if(K>=0&&K<=D.width-nt&&lt>=0&&lt<=D.height-it){bt.bindFramebuffer(Y.FRAMEBUFFER,It);const Bt=D.textures[At],Jt=Bt.format,se=Bt.type;D.textures.length>1&&Y.readBuffer(Y.COLOR_ATTACHMENT0+At);const zt=u0(Bt);if(zt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(zt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const re=Y.createBuffer();Y.bindBuffer(Y.PIXEL_PACK_BUFFER,re),Y.bufferData(Y.PIXEL_PACK_BUFFER,Dt.byteLength,Y.STREAM_READ),Y.readPixels(K,lt,nt,it,yt.convert(Jt),yt.convert(se),0),Y.bindBuffer(Y.PIXEL_PACK_BUFFER,null);const Xe=B!==null?Ht.get(B).__webglFramebuffer:null;bt.bindFramebuffer(Y.FRAMEBUFFER,Xe);const ve=Y.fenceSync(Y.SYNC_GPU_COMMANDS_COMPLETE,0);return Y.flush(),await X0(Y,ve,4),Y.bindBuffer(Y.PIXEL_PACK_BUFFER,re),Y.getBufferSubData(Y.PIXEL_PACK_BUFFER,0,Dt),Y.bindBuffer(Y.PIXEL_PACK_BUFFER,null),Y.deleteBuffer(re),Y.deleteSync(ve),Dt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(D,K=null,lt=0){const nt=Math.pow(2,-lt),it=Math.floor(D.image.width*nt),Dt=Math.floor(D.image.height*nt),Ot=K!==null?K.x:0,At=K!==null?K.y:0;Xt.setTexture2D(D,0),Y.copyTexSubImage2D(Y.TEXTURE_2D,lt,0,0,Ot,At,it,Dt),bt.unbindTexture()},this.copyTextureToTexture=function(D,K,lt=null,nt=null,it=0,Dt=0){let Ot,At,It,Bt,Jt,se,zt,re,Xe;const ve=D.isCompressedTexture?D.mipmaps[Dt]:D.image;if(lt!==null)Ot=lt.max.x-lt.min.x,At=lt.max.y-lt.min.y,It=lt.isBox3?lt.max.z-lt.min.z:1,Bt=lt.min.x,Jt=lt.min.y,se=lt.isBox3?lt.min.z:0;else{const le=Math.pow(2,-it);Ot=Math.floor(ve.width*le),At=Math.floor(ve.height*le),D.isDataArrayTexture?It=ve.depth:D.isData3DTexture?It=Math.floor(ve.depth*le):It=1,Bt=0,Jt=0,se=0}nt!==null?(zt=nt.x,re=nt.y,Xe=nt.z):(zt=0,re=0,Xe=0);const xe=yt.convert(K.format),fn=yt.convert(K.type);let Ft;K.isData3DTexture?(Xt.setTexture3D(K,0),Ft=Y.TEXTURE_3D):K.isDataArrayTexture||K.isCompressedArrayTexture?(Xt.setTexture2DArray(K,0),Ft=Y.TEXTURE_2D_ARRAY):(Xt.setTexture2D(K,0),Ft=Y.TEXTURE_2D),bt.activeTexture(Y.TEXTURE0),bt.pixelStorei(Y.UNPACK_FLIP_Y_WEBGL,K.flipY),bt.pixelStorei(Y.UNPACK_PREMULTIPLY_ALPHA_WEBGL,K.premultiplyAlpha),bt.pixelStorei(Y.UNPACK_ALIGNMENT,K.unpackAlignment);const xn=bt.getParameter(Y.UNPACK_ROW_LENGTH),pe=bt.getParameter(Y.UNPACK_IMAGE_HEIGHT),Ss=bt.getParameter(Y.UNPACK_SKIP_PIXELS),pn=bt.getParameter(Y.UNPACK_SKIP_ROWS),Ra=bt.getParameter(Y.UNPACK_SKIP_IMAGES);bt.pixelStorei(Y.UNPACK_ROW_LENGTH,ve.width),bt.pixelStorei(Y.UNPACK_IMAGE_HEIGHT,ve.height),bt.pixelStorei(Y.UNPACK_SKIP_PIXELS,Bt),bt.pixelStorei(Y.UNPACK_SKIP_ROWS,Jt),bt.pixelStorei(Y.UNPACK_SKIP_IMAGES,se);const ns=D.isDataArrayTexture||D.isData3DTexture,_s=K.isDataArrayTexture||K.isData3DTexture;if(D.isDepthTexture){const le=Ht.get(D),an=Ht.get(K),ni=Ht.get(le.__renderTarget),Re=Ht.get(an.__renderTarget);bt.bindFramebuffer(Y.READ_FRAMEBUFFER,ni.__webglFramebuffer),bt.bindFramebuffer(Y.DRAW_FRAMEBUFFER,Re.__webglFramebuffer);for(let nn=0;nn<It;nn++)ns&&(Y.framebufferTextureLayer(Y.READ_FRAMEBUFFER,Y.COLOR_ATTACHMENT0,Ht.get(D).__webglTexture,it,se+nn),Y.framebufferTextureLayer(Y.DRAW_FRAMEBUFFER,Y.COLOR_ATTACHMENT0,Ht.get(K).__webglTexture,Dt,Xe+nn)),Y.blitFramebuffer(Bt,Jt,Bt+Ot,Jt+At,zt,re,zt+Ot,re+At,Y.DEPTH_BUFFER_BIT,Y.NEAREST);bt.bindFramebuffer(Y.READ_FRAMEBUFFER,null),bt.bindFramebuffer(Y.DRAW_FRAMEBUFFER,null)}else if(it!==0||D.isRenderTargetTexture||Ht.has(D)){const le=Ht.get(D),an=Ht.get(K);bt.bindFramebuffer(Y.READ_FRAMEBUFFER,A),bt.bindFramebuffer(Y.DRAW_FRAMEBUFFER,U);for(let ni=0;ni<It;ni++)ns?Y.framebufferTextureLayer(Y.READ_FRAMEBUFFER,Y.COLOR_ATTACHMENT0,le.__webglTexture,it,se+ni):Y.framebufferTexture2D(Y.READ_FRAMEBUFFER,Y.COLOR_ATTACHMENT0,Y.TEXTURE_2D,le.__webglTexture,it),_s?Y.framebufferTextureLayer(Y.DRAW_FRAMEBUFFER,Y.COLOR_ATTACHMENT0,an.__webglTexture,Dt,Xe+ni):Y.framebufferTexture2D(Y.DRAW_FRAMEBUFFER,Y.COLOR_ATTACHMENT0,Y.TEXTURE_2D,an.__webglTexture,Dt),it!==0?Y.blitFramebuffer(Bt,Jt,Bt+Ot,Jt+At,zt,re,zt+Ot,re+At,Y.COLOR_BUFFER_BIT,Y.NEAREST):_s?Y.copyTexSubImage3D(Ft,Dt,zt,re,Xe+ni,Bt,Jt,Ot,At):Y.copyTexSubImage2D(Ft,Dt,zt,re,Bt,Jt,Ot,At);bt.bindFramebuffer(Y.READ_FRAMEBUFFER,null),bt.bindFramebuffer(Y.DRAW_FRAMEBUFFER,null)}else _s?D.isDataTexture||D.isData3DTexture?Y.texSubImage3D(Ft,Dt,zt,re,Xe,Ot,At,It,xe,fn,ve.data):K.isCompressedArrayTexture?Y.compressedTexSubImage3D(Ft,Dt,zt,re,Xe,Ot,At,It,xe,ve.data):Y.texSubImage3D(Ft,Dt,zt,re,Xe,Ot,At,It,xe,fn,ve):D.isDataTexture?Y.texSubImage2D(Y.TEXTURE_2D,Dt,zt,re,Ot,At,xe,fn,ve.data):D.isCompressedTexture?Y.compressedTexSubImage2D(Y.TEXTURE_2D,Dt,zt,re,ve.width,ve.height,xe,ve.data):Y.texSubImage2D(Y.TEXTURE_2D,Dt,zt,re,Ot,At,xe,fn,ve);bt.pixelStorei(Y.UNPACK_ROW_LENGTH,xn),bt.pixelStorei(Y.UNPACK_IMAGE_HEIGHT,pe),bt.pixelStorei(Y.UNPACK_SKIP_PIXELS,Ss),bt.pixelStorei(Y.UNPACK_SKIP_ROWS,pn),bt.pixelStorei(Y.UNPACK_SKIP_IMAGES,Ra),Dt===0&&K.generateMipmaps===!0&&K.mipmapsAutoUpdate===!0&&Y.generateMipmap(Ft),bt.unbindTexture()},this.initRenderTarget=function(D){Ht.get(D).__webglFramebuffer===void 0&&Xt.setupRenderTarget(D)},this.initTexture=function(D){D.isCubeTexture?Xt.setTextureCube(D,0):D.isData3DTexture?Xt.setTexture3D(D,0):D.isDataArrayTexture||D.isCompressedArrayTexture?Xt.setTexture2DArray(D,0):Xt.setTexture2D(D,0),bt.unbindTexture()},this.resetState=function(){z=0,G=0,B=null,bt.reset(),Tt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Wn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=oe._getDrawingBufferColorSpace(t),e.unpackColorSpace=oe._getUnpackColorSpace()}}const wd={type:"change"},gc={type:"start"},Sd={type:"end"},ta=new Co,_d=new ai,Ix=Math.cos(70*ie.DEG2RAD),qe=new X,vn=2*Math.PI,ue={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},xc=1e-6;class Px extends xm{constructor(t,e=null){super(t,e),this.state=ue.NONE,this.target=new X,this.cursor=new X,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:gi.ROTATE,MIDDLE:gi.DOLLY,RIGHT:gi.PAN},this.touches={ONE:Fi.ROTATE,TWO:Fi.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new X,this._lastQuaternion=new Pn,this._lastTargetPosition=new X,this._quat=new Pn().setFromUnitVectors(t.up,new X(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Xo,this._sphericalDelta=new Xo,this._scale=1,this._panOffset=new X,this._rotateStart=new Rt,this._rotateEnd=new Rt,this._rotateDelta=new Rt,this._panStart=new Rt,this._panEnd=new Rt,this._panDelta=new Rt,this._dollyStart=new Rt,this._dollyEnd=new Rt,this._dollyDelta=new Rt,this._dollyDirection=new X,this._mouse=new Rt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Ox.bind(this),this._onPointerDown=Ux.bind(this),this._onPointerUp=zx.bind(this),this._onContextMenu=Wx.bind(this),this._onMouseWheel=Bx.bind(this),this._onKeyDown=Gx.bind(this),this._onTouchStart=jx.bind(this),this._onTouchMove=Hx.bind(this),this._onMouseDown=Fx.bind(this),this._onMouseMove=kx.bind(this),this._interceptControlDown=Vx.bind(this),this._interceptControlUp=Yx.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(t){this._cursorStyle=t,t==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=ue.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(wd),this.update(),this.state=ue.NONE}pan(t,e){this._pan(t,e),this.update()}dollyIn(t){this._dollyIn(t),this.update()}dollyOut(t){this._dollyOut(t),this.update()}rotateLeft(t){this._rotateLeft(t),this.update()}rotateUp(t){this._rotateUp(t),this.update()}update(t=null){const e=this.object.position;qe.copy(e).sub(this.target),qe.applyQuaternion(this._quat),this._spherical.setFromVector3(qe),this.autoRotate&&this.state===ue.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=vn:n>Math.PI&&(n-=vn),s<-Math.PI?s+=vn:s>Math.PI&&(s-=vn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(qe.setFromSpherical(this._spherical),qe.applyQuaternion(this._quatInverse),e.copy(this.target).add(qe),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){const a=qe.length();o=this._clampDistance(a*this._scale);const l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){const a=new X(this._mouse.x,this._mouse.y,0);a.unproject(this.object);const l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;const c=new X(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=qe.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(ta.origin.copy(this.object.position),ta.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(ta.direction))<Ix?this.object.lookAt(this.target):(_d.setFromNormalAndCoplanarPoint(this.object.up,this.target),ta.intersectPlane(_d,this.target))))}else if(this.object.isOrthographicCamera){const o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>xc||8*(1-this._lastQuaternion.dot(this.object.quaternion))>xc||this._lastTargetPosition.distanceToSquared(this.target)>xc?(this.dispatchEvent(wd),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?vn/60*this.autoRotateSpeed*t:vn/60/60*this.autoRotateSpeed}_getZoomScale(t){const e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){qe.setFromMatrixColumn(e,0),qe.multiplyScalar(-t),this._panOffset.add(qe)}_panUp(t,e){this.screenSpacePanning===!0?qe.setFromMatrixColumn(e,1):(qe.setFromMatrixColumn(e,0),qe.crossVectors(this.object.up,qe)),qe.multiplyScalar(t),this._panOffset.add(qe)}_pan(t,e){const n=this.domElement;if(this.object.isPerspectiveCamera){const s=this.object.position;qe.copy(s).sub(this.target);let r=qe.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/n.clientHeight,this.object.matrix),this._panUp(2*e*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const n=this.domElement.getBoundingClientRect(),s=t-n.left,r=e-n.top,o=n.width,a=n.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientY),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(vn*this._rotateDelta.x/e.clientHeight),this._rotateUp(vn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(vn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-vn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(vn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-vn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(n,s)}}_handleTouchStartDolly(t){const e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{const n=this._getSecondPointerPosition(t),s=.5*(t.pageX+n.x),r=.5*(t.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(vn*this._rotateDelta.x/e.clientHeight),this._rotateUp(vn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){const e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const o=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new Rt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){const e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){const e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}}function Ux(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function Ox(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function zx(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Sd),this.state=ue.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:const t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function Fx(i){let t;switch(i.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case gi.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=ue.DOLLY;break;case gi.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ue.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ue.ROTATE}break;case gi.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ue.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ue.PAN}break;default:this.state=ue.NONE}this.state!==ue.NONE&&this.dispatchEvent(gc)}function kx(i){switch(this.state){case ue.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case ue.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case ue.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function Bx(i){this.enabled===!1||this.enableZoom===!1||this.state!==ue.NONE||(i.preventDefault(),this.dispatchEvent(gc),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Sd))}function Gx(i){this.enabled!==!1&&this._handleKeyDown(i)}function jx(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Fi.ROTATE:if(this.enableRotate===!1){this.state=ue.NONE;break}this._handleTouchStartRotate(i),this.state=ue.TOUCH_ROTATE;break;case Fi.PAN:if(this.enablePan===!1){this.state=ue.NONE;break}this._handleTouchStartPan(i),this.state=ue.TOUCH_PAN;break;default:this.state=ue.NONE}break;case 2:switch(this.touches.TWO){case Fi.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=ue.TOUCH_DOLLY_PAN;break;case Fi.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=ue.TOUCH_DOLLY_ROTATE;break;default:this.state=ue.NONE}break;default:this.state=ue.NONE}this.state!==ue.NONE&&this.dispatchEvent(gc)}function Hx(i){switch(this._trackPointer(i),this.state){case ue.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case ue.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case ue.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case ue.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=ue.NONE}}function Wx(i){this.enabled!==!1&&i.preventDefault()}function Vx(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Yx(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}const vc=new ai,ea=new gm,Zs=new Rt,yc=new X;class Xx extends Px{constructor(t,e){super(t,e),this.screenSpacePanning=!1,this.mouseButtons={LEFT:gi.PAN,MIDDLE:gi.DOLLY,RIGHT:gi.ROTATE},this.touches={ONE:Fi.PAN,TWO:Fi.DOLLY_ROTATE},this._panWorldStart=new X}_handleMouseDownPan(t){if(super._handleMouseDownPan(t),this._panOffset.set(0,0,0),this.screenSpacePanning===!0)return;vc.setFromNormalAndCoplanarPoint(this.object.up,this.target);const n=this.domElement.getBoundingClientRect();Zs.x=(t.clientX-n.left)/n.width*2-1,Zs.y=-((t.clientY-n.top)/n.height)*2+1,ea.setFromCamera(Zs,this.object),ea.ray.intersectPlane(vc,this._panWorldStart)}_handleMouseMovePan(t){if(this.screenSpacePanning===!0){super._handleMouseMovePan(t);return}const n=this.domElement.getBoundingClientRect();Zs.x=(t.clientX-n.left)/n.width*2-1,Zs.y=-((t.clientY-n.top)/n.height)*2+1,ea.setFromCamera(Zs,this.object),ea.ray.intersectPlane(vc,yc)&&(yc.sub(this._panWorldStart),this._panOffset.copy(yc).negate(),this.update())}}const na=new Pt;function P(i){return na.set(i),[na.r,na.g,na.b]}function Wt(i,t){return[i[0]*t,i[1]*t,i[2]*t]}function qs(i,t,e){return[i[0]+(t[0]-i[0])*e,i[1]+(t[1]-i[1])*e,i[2]+(t[2]-i[2])*e]}function Pe(i){let t=i>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}class ae{constructor(){k(this,"pos",[]);k(this,"nor",[]);k(this,"col",[]);k(this,"glo",[]);k(this,"ox",0);k(this,"oy",0);k(this,"oz",0);k(this,"c",1);k(this,"s",0)}get vertexCount(){return this.pos.length/3}gradientY(t,e,n,s,r){for(let o=t*3;o<this.pos.length;o+=3){const a=ie.clamp((this.pos[o+1]-e)/(n-e),0,1);for(let l=0;l<3;l++)this.col[o+l]=s[l]+(r[l]-s[l])*a}}frame(t=0,e=0,n=0,s=0){return this.ox=t,this.oy=e,this.oz=n,this.c=Math.cos(s),this.s=Math.sin(s),this}wx(t,e){return this.ox+t*this.c+e*this.s}wz(t,e){return this.oz-t*this.s+e*this.c}tri(t,e,n,s,r,o,a,l,c,h,u=0){const d=this.wx(t,n),f=this.wz(t,n),p=this.oy+e,M=this.wx(s,o),m=this.wz(s,o),g=this.oy+r,v=this.wx(a,c),x=this.wz(a,c),y=this.oy+l,_=M-d,L=g-p,w=m-f,S=v-d,T=y-p,E=x-f;let C=L*E-w*T,N=w*S-_*E,R=_*T-L*S;const A=Math.hypot(C,N,R)||1;C/=A,N/=A,R/=A,this.pos.push(d,p,f,M,g,m,v,y,x),this.nor.push(C,N,R,C,N,R,C,N,R),this.col.push(h[0],h[1],h[2],h[0],h[1],h[2],h[0],h[1],h[2]),this.glo.push(u,u,u)}quad(t,e,n,s,r,o,a,l,c,h,u,d,f,p=0){this.tri(t,e,n,s,r,o,a,l,c,f,p),this.tri(t,e,n,a,l,c,h,u,d,f,p)}box(t,e,n,s,r,o,a,l=void 0,c=null,h=0){this.quad(t,e,o,s,e,o,s,r,o,t,r,o,a,h),this.quad(s,e,n,t,e,n,t,r,n,s,r,n,a,h),this.quad(s,e,o,s,e,n,s,r,n,s,r,o,a,h),this.quad(t,e,n,t,e,o,t,r,o,t,r,n,a,h),l!==null&&this.quad(t,r,o,s,r,o,s,r,n,t,r,n,l??a,h),c&&this.quad(t,e,n,s,e,n,s,e,o,t,e,o,c,h)}cyl(t,e,n,s,r,o,a,l,c=null,h=0){const u=e+o;for(let d=0;d<a;d++){const f=d/a*Math.PI*2,p=(d+1)/a*Math.PI*2,M=Math.cos(f),m=Math.sin(f),g=Math.cos(p),v=Math.sin(p);r>1e-4?(this.quad(t+M*s,e,n+m*s,t+M*r,u,n+m*r,t+g*r,u,n+v*r,t+g*s,e,n+v*s,l,h),c&&this.tri(t,u,n,t+g*r,u,n+v*r,t+M*r,u,n+m*r,c,h)):this.tri(t+M*s,e,n+m*s,t,u,n,t+g*s,e,n+v*s,l,h)}}blob(t,e,n,s,r,o,a,l,c,h,u=0){const d=h??c;for(let f=0;f<l;f++){const p=f/l*Math.PI,M=(f+1)/l*Math.PI,m=Math.cos(p),g=Math.cos(M),v=Math.sin(p),x=Math.sin(M),y=qs(c,d,1-(f+.5)/l);for(let _=0;_<a;_++){const L=_/a*Math.PI*2,w=(_+1)/a*Math.PI*2,S=Math.cos(L),T=Math.sin(L),E=Math.cos(w),C=Math.sin(w),N=t+S*v*s,R=e+m*r,A=n+T*v*o,U=t+E*v*s,z=n+C*v*o,G=t+S*x*s,B=e+g*r,F=n+T*x*o,Z=t+E*x*s,$=n+C*x*o;f>0&&this.tri(N,R,A,U,R,z,Z,B,$,y,u),f<l-1&&this.tri(N,R,A,Z,B,$,G,B,F,y,u)}}}walls(t,e,n,s,r=0){const o=t.length/2,a=Gr(t)>0;for(let l=0;l<o;l++){const c=(l+1)%o,h=t[l*2],u=t[l*2+1],d=t[c*2],f=t[c*2+1];a?this.quad(d,e,f,h,e,u,h,n,u,d,n,f,s,r):this.quad(h,e,u,d,e,f,d,n,f,h,n,u,s,r)}}cap(t,e,n,s=0){const r=t.length/2,o=[];for(let l=0;l<r;l++)o.push(new Rt(t[l*2],t[l*2+1]));const a=Qn.triangulateShape(o,[]);for(const l of a){const c=o[l[0]],h=o[l[1]],u=o[l[2]];(h.x-c.x)*(u.y-c.y)-(h.y-c.y)*(u.x-c.x)>0?this.tri(c.x,e,c.y,u.x,e,u.y,h.x,e,h.y,n,s):this.tri(c.x,e,c.y,h.x,e,h.y,u.x,e,u.y,n,s)}}build(){const t=new ze;return t.setAttribute("position",new Ie(new Float32Array(this.pos),3)),t.setAttribute("normal",new Ie(new Float32Array(this.nor),3)),t.setAttribute("color",new Ie(new Float32Array(this.col),3)),t.setAttribute("glow",new Ie(new Float32Array(this.glo),1)),t.computeBoundingSphere(),t.computeBoundingBox(),this.pos=[],this.nor=[],this.col=[],this.glo=[],t}}function Gr(i){let t=0;const e=i.length/2;for(let n=0;n<e;n++){const s=(n+1)%e;t+=i[n*2]*i[s*2+1]-i[s*2]*i[n*2+1]}return t/2}const ia={value:0};function Js(i={}){const t=new qn({vertexColors:!0,roughness:i.roughness??.86,metalness:0,side:i.side??be}),e=new Pt(i.glowColor??16761722);return t.onBeforeCompile=n=>{n.uniforms.uNight=ia,n.uniforms.uGlowColor={value:e},n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
attribute float glow;
varying float vGlow;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vGlow = glow;`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
varying float vGlow;
uniform float uNight;
uniform vec3 uGlowColor;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
totalEmissiveRadiance += uGlowColor * vGlow * uNight * 2.4;`)},t.customProgramCacheKey=()=>"inverloch-model",t}function $s(i){return i.onBeforeCompile=t=>{t.uniforms.uNight=ia,t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
uniform float uNight;`).replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.rgb *= 1.0 - 0.82 * uNight;`)},i.customProgramCacheKey=()=>"inverloch-unlit",i}const Kx=8192,Ai=256,Qx=420,Ld=2048,Td=[-1,1],Ed=`
uniform sampler2D uCloudMap;
uniform vec2 uCloudOffset;
uniform float uCloudCover;
uniform float uCloudFlash;
const float cloudHeight = ${Qx.toFixed(1)};

float cloudDensity(vec2 position) {
  float density = texture2D(uCloudMap, position / ${Kx.toFixed(1)} - uCloudOffset).r;
  float edge = mix(0.78, 0.29, uCloudCover);
  return smoothstep(edge, edge + 0.13, density) * smoothstep(0.0, 0.08, uCloudCover);
}
`,Zx=`
uniform vec3 uCloudSunDir;
uniform float uCloudShadowStrength;

float cloudSunlight(vec3 position) {
  float layerDistance = cloudHeight - position.y;
  if (layerDistance <= 0.0 || uCloudShadowStrength <= 0.0 || uCloudCover <= 0.0) return 1.0;
  vec2 projection = position.xz + layerDistance * uCloudSunDir.xz / max(uCloudSunDir.y, 0.06);
  return 1.0 - uCloudShadowStrength * cloudDensity(projection) * smoothstep(0.0, 70.0, layerDistance);
}
`;function sa(i,t,e){const n=Math.imul(i%e,374761393)^Math.imul(t%e,668265263)^Math.imul(e,1442695041),s=Math.imul(n^n>>>13,1274126177);return((s^s>>>16)>>>0)/4294967295}function wc(i,t,e){const n=Math.floor(i*e),s=Math.floor(t*e),r=i*e-n,o=t*e-s,a=r*r*(3-2*r),l=o*o*(3-2*o),c=ie.lerp(sa(n,s,e),sa(n+1,s,e),a),h=ie.lerp(sa(n,s+1,e),sa(n+1,s+1,e),a);return ie.lerp(c,h,l)}function qx(){const i=new Uint8Array(Ai*Ai);for(let e=0;e<Ai;e++)for(let n=0;n<Ai;n++){const s=(n+.5)/Ai,r=(e+.5)/Ai,o=.67*wc(s,r,24)+.23*wc(s,r,48)+.1*wc(s,r,96);i[e*Ai+n]=Math.round(255*o)}const t=new Gs(i,Ai,Ai,oo);return t.wrapS=t.wrapT=vr,t.magFilter=Ue,t.minFilter=In,t.generateMipmaps=!0,t.needsUpdate=!0,t}class Jx{constructor(){k(this,"uniforms",{uCloudMap:{value:qx()},uCloudOffset:{value:new Rt},uCloudCover:{value:.38},uCloudFlash:{value:0},uFlashCenter:{value:new Rt}})}update(t){const e=ie.euclideanModulo(t,Ld)/Ld;this.uniforms.uCloudOffset.value.set(Td[0]*e,Td[1]*e)}setCover(t){this.uniforms.uCloudCover.value=ie.clamp(t,0,1)}setFlash(t){this.uniforms.uCloudFlash.value=ie.clamp(t,0,1)}dispose(){this.uniforms.uCloudMap.value.dispose()}}const Di={day:{sunDir:[-.42,.78,-.46],sunColor:16774109,sunIntensity:3.1,hemiSky:13953279,hemiGround:9280120,hemiIntensity:1.25,zenith:4163279,horizon:13625078,below:1582638,sunGlow:1,shallow:7129789,deep:1201018,waterSky:12903158,foam:1,night:0,exposure:1},golden:{sunDir:[-.84,.22,.36],sunColor:16756848,sunIntensity:3,hemiSky:15781309,hemiGround:6973032,hemiIntensity:1.15,zenith:4153244,horizon:16760970,below:1645863,sunGlow:1.6,shallow:7320486,deep:1390942,waterSky:16763040,foam:.9,night:.25,exposure:1},night:{sunDir:[.38,.72,-.42],sunColor:10467071,sunIntensity:.5,hemiSky:3821436,hemiGround:1053980,hemiIntensity:.55,zenith:396056,horizon:1582922,below:263948,sunGlow:.5,shallow:1920092,deep:331552,waterSky:2242140,foam:.45,night:1,exposure:1.05}},$x=`
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0);
  gl_Position = p.xyww;
}`,t2=`
${Ed}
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
}`;class e2{constructor(t,e,n,s,r=()=>!0){k(this,"sun",new Fu(16777215,3));k(this,"hemi",new Ru(16777215,8947848,1));k(this,"sky");k(this,"horizon",{value:new Pt});k(this,"sunDir",new X);k(this,"cloudShadowStrength",{value:0});k(this,"skyUniforms");k(this,"from");k(this,"to");k(this,"t",1);k(this,"mode","day");k(this,"exposure",1);k(this,"night",0);this.renderer=t,this.water=e,this.isDisplayed=r,this.from=this.to=Di.day,this.skyUniforms={...s.uniforms,uZenith:{value:new Pt},uHorizon:this.horizon,uBelow:{value:new Pt},uSunDir:{value:new X},uSunColor:{value:new Pt},uSunGlow:{value:1},uNight:{value:0}},this.sky=new ee(new oc(1,32,16),new tn({uniforms:this.skyUniforms,vertexShader:$x,fragmentShader:t2,side:ln,depthWrite:!1,depthTest:!1})),this.sky.frustumCulled=!1,this.sky.renderOrder=-10,this.setShadowSize(n),this.apply(1)}setShadowSize(t){var e;this.sun.castShadow=t>0,this.isDisplayed()&&(this.renderer.shadowMap.enabled=this.sun.castShadow),t>0?(this.sun.shadow.map&&this.sun.shadow.mapSize.x!==t&&(this.sun.shadow.map.dispose(),this.sun.shadow.map=null),this.sun.shadow.mapSize.set(t,t),this.sun.shadow.radius=1.5):((e=this.sun.shadow.map)==null||e.dispose(),this.sun.shadow.map=null,this.sun.position.copy(this.sunDir),this.sun.target.position.set(0,0,0))}set(t,e=!1){t===this.mode&&this.t>=1||(this.from=this.snapshot(),this.to=Di[t],this.mode=t,this.t=e?1:0,this.apply(this.t))}update(t){return this.t>=1?!1:(this.t=Math.min(1,this.t+t/1.4),this.apply(this.t),!0)}aimShadow(t,e){if(!this.sun.castShadow)return;const n=ie.clamp(e*.7,this.sun.shadow.mapSize.x<2048?55:90,2400),s=this.sun.shadow,r=s.camera,o=n*2/s.mapSize.x,a=Math.round(t.x/o)*o,l=Math.round(t.z/o)*o,c=n*2.4+300;this.sun.target.position.set(a,0,l),this.sun.position.set(a,0,l).addScaledVector(this.sunDir,c),this.sun.target.updateMatrixWorld(),r.right!==n&&(r.left=-n,r.right=n,r.top=n,r.bottom=-n,r.near=1,r.far=c*2+400,r.updateProjectionMatrix(),s.bias=-.3/(r.far-r.near),s.normalBias=ie.clamp(o*1.6,.06,1.2))}setSolar(t){const e=(t%1440+1440)%1440,n=6*60,s=20.5*60;let r,o;if(e>=n&&e<=s)o=(e-n)/(s-n),r=Math.sin(Math.PI*o)*70;else{const p=((e<n?e+1440:e)-s)/(1440-(s-n));o=p<.5?1:0,r=-Math.sin(Math.PI*p)*40}const a=ie.degToRad(110*(1-2*o)),l=ie.degToRad(Math.max(r,5)),c=[Math.sin(a)*Math.cos(l),Math.sin(l),-Math.cos(a)*Math.cos(l)];let h;r>=25?h=Di.day:r>=6?h=Sc(Di.golden,Di.day,(r-6)/19):r>=-6?h=Sc(Di.night,Di.golden,(r+6)/12):h=Di.night;const u=ie.clamp((2-r)/6,0,1),d=Di.night.sunDir,f=[c[0]+(d[0]-c[0])*u,c[1]+(d[1]-c[1])*u,c[2]+(d[2]-c[2])*u];this.from=this.to={...h,sunDir:f},this.mode=r>=25?"day":r>=-6?"golden":"night",this.apply(1)}snapshot(){return Sc(this.from,this.to,n2(this.t))}apply(t){this.t=t;const e=this.snapshot();this.sunDir.set(...e.sunDir).normalize(),this.sun.castShadow||this.sun.position.copy(this.sunDir),this.cloudShadowStrength.value=.64*(1-ie.smoothstep(e.night,.25,.95)),this.sun.color.set(e.sunColor),this.sun.intensity=e.sunIntensity,this.hemi.color.set(e.hemiSky),this.hemi.groundColor.set(e.hemiGround),this.hemi.intensity=e.hemiIntensity;const n=this.skyUniforms;n.uZenith.value.set(e.zenith),n.uHorizon.value.set(e.horizon),n.uBelow.value.set(e.below),n.uSunDir.value.copy(this.sunDir),n.uSunColor.value.set(e.sunColor),n.uSunGlow.value=e.sunGlow,n.uNight.value=e.night;const s=this.water.uniforms;s.uSunDir.value.copy(this.sunDir),s.uSunColor.value.set(e.sunColor).multiplyScalar(Math.min(1,e.sunIntensity/2.5)),s.uShallow.value.set(e.shallow),s.uDeep.value.set(e.deep),s.uSky.value.set(e.waterSky),s.uFoam.value=e.foam,this.water.skirt.material.color.set(e.deep).lerp(new Pt(e.shallow),.35),this.night=e.night,this.exposure=e.exposure,this.isDisplayed()&&this.applyRendererSettings()}applyRendererSettings(){this.renderer.shadowMap.enabled=this.sun.castShadow,this.renderer.toneMappingExposure=this.exposure,ia.value=this.night}}function n2(i){return i*i*(3-2*i)}function Sc(i,t,e){if(e<=0)return i;if(e>=1)return t;const n=(r,o)=>new Pt(r).lerp(new Pt(o),e).getHex(),s=(r,o)=>r+(o-r)*e;return{sunDir:[s(i.sunDir[0],t.sunDir[0]),s(i.sunDir[1],t.sunDir[1]),s(i.sunDir[2],t.sunDir[2])],sunColor:n(i.sunColor,t.sunColor),sunIntensity:s(i.sunIntensity,t.sunIntensity),hemiSky:n(i.hemiSky,t.hemiSky),hemiGround:n(i.hemiGround,t.hemiGround),hemiIntensity:s(i.hemiIntensity,t.hemiIntensity),zenith:n(i.zenith,t.zenith),horizon:n(i.horizon,t.horizon),below:n(i.below,t.below),sunGlow:s(i.sunGlow,t.sunGlow),shallow:n(i.shallow,t.shallow),deep:n(i.deep,t.deep),waterSky:n(i.waterSky,t.waterSky),foam:s(i.foam,t.foam),night:s(i.night,t.night),exposure:s(i.exposure,t.exposure)}}const En=1.5;class Cd{constructor(t,e,n,s,r,o,a,l,c=[],anW){k(this,"nx");k(this,"nz");k(this,"y");k(this,"xMin");k(this,"zMin");k(this,"xMax");k(this,"zMax");k(this,"dx");k(this,"dz");k(this,"cellX");k(this,"cellZ");if(this.raw=t,this.exposure=e,this.w=n,this.h=s,this.sizeX=r,this.sizeZ=o,this.patches=c,this.cellX=r/n,this.cellZ=o/s,this.anOx=anW?anW[0]:0,this.anOz=anW?anW[1]:0,this.nx=Math.floor((n-1)/a)+1,this.nz=Math.floor((s-1)/a)+1,this.dx=this.cellX*a,this.dz=this.cellZ*a,this.xMin=this.anOx-r/2+this.cellX/2,this.zMin=this.anOz-o/2+this.cellZ/2,this.xMax=this.xMin+(this.nx-1)*this.dx,this.zMax=this.zMin+(this.nz-1)*this.dz,this.y=l??new Float32Array(this.nx*this.nz),!l)for(let h=0;h<this.nz;h++)for(let u=0;u<this.nx;u++)this.y[h*this.nx+u]=t[h*a*n+u*a]*En}yAt(t,e){for(const n of this.patches)if(t>=n.xMin&&t<=n.xMax&&e>=n.zMin&&e<=n.zMax)return bd(n,t,e);return this.baseYAt(t,e)}baseYAt(t,e){return bd(this,t,e)}patchOverlaps(t,e,n,s){return this.patches.some(r=>t<r.xMax&&n>r.xMin&&e<r.zMax&&s>r.zMin)}bilinear(t,e,n){let s=(e-this.anOx+this.sizeX/2)/this.cellX-.5,r=(n-this.anOz+this.sizeZ/2)/this.cellZ-.5;s<0?s=0:s>this.w-1.0001&&(s=this.w-1.0001),r<0?r=0:r>this.h-1.0001&&(r=this.h-1.0001);const o=s|0,a=r|0,l=s-o,c=r-a,h=a*this.w+o;return(t[h]*(1-l)+t[h+1]*l)*(1-c)+(t[h+this.w]*(1-l)+t[h+this.w+1]*l)*c}metresAt(t,e){return this.bilinear(this.raw,t,e)}exposureAt(t,e){return this.bilinear(this.exposure,t,e)}inside(t,e,n=0){return t>this.xMin+n&&t<this.xMax-n&&e>this.zMin+n&&e<this.zMax-n}}function bd(i,t,e){let n=(t-i.xMin)/i.dx,s=(e-i.zMin)/i.dz;n<0?n=0:n>i.nx-1&&(n=i.nx-1),s<0?s=0:s>i.nz-1&&(s=i.nz-1);const r=Math.min(n|0,i.nx-2),o=Math.min(s|0,i.nz-2),a=n-r,l=s-o,c=o*i.nx+r,h=i.y[c],u=i.y[c+1],d=i.y[c+i.nx],f=i.y[c+i.nx+1];return a+l<=1?h+(u-h)*a+(d-h)*l:f+(d-f)*(1-a)+(u-f)*(1-l)}const i2=[{ends:[40013,27439,27602,20489],tie:24,anchors:[[1280,11.8],[1300,10.8],[1320,9.98],[1330,9.81],[1340,9.67],[1350,9.93],[1365,10.17],[1380,10.55],[1400,10.77]]},{ends:[-4743,-403,-2772,-122],tie:12,anchors:[[59,24.62],[74,22.63],[89,19.69],[100,17.7],[110,15.95],[120,14.19],[132,12.07],[144,10.23]]},{ends:[-30214,11968,-40013,21095],tie:25,anchors:[[1080,5.14],[1100,5.2],[1120,5.57],[1135,6.65],[1150,8.61],[1155,9.24],[1165,10.35],[1175,11.65],[1192,15],[1210,18.4],[1235,20.68],[1255,21.63]]},{ends:[-17855,6215,-16707,-2373],tie:8,anchors:[[180,13.65],[192,16],[204,18.6],[220,21.02],[244,23.53]]},{ends:[-28032,6727,-24278,8117],tie:7,anchors:[[8,11.72],[14,11.51],[23,10.28],[33,8.42],[43,6.69],[52,5.53]]},{ends:[-30103,11645,-35027,11244],tie:13,anchors:[[428,5.87],[442,7.08],[457,10.26],[475,14.18],[495,17.64],[510,19.05],[529,20.38]]}],s2=.015,Ad=1.5;function _c(i){const t=Math.max(0,Math.min(1,i));return t*t*(3-2*t)}function r2(i){const t=i[5];return i2.find(({ends:e})=>e[0]===t[0]&&e[1]===t[1]&&e[2]===t[t.length-2]&&e[3]===t[t.length-1])}class o2{constructor(t,e){k(this,"start");k(this,"end");k(this,"outer");k(this,"points",[]);k(this,"slopes");k(this,"halfWidth");this.profile=e,this.halfWidth=t[3]/20,this.outer=this.halfWidth+Ad+(t[0]<3?20:12);const{anchors:n,tie:s}=e;this.start=n[0][0]-s,this.end=n[n.length-1][0]+s;const r=n.slice(1).map(([l,c],h)=>(c-n[h][1])/(l-n[h][0]));this.slopes=[r[0]];for(let l=1;l<r.length;l++){const c=r[l-1],h=r[l];this.slopes.push(c*h>0?2*c*h/(c+h):0)}this.slopes.push(r[r.length-1]);const o=t[5];let a=0;for(let l=2;l<o.length;l+=2){const c=o[l-2]/10,h=o[l-1]/10,u=o[l]/10-c,d=o[l+1]/10-h,f=Math.hypot(u,d);if(f&&a+f>=this.start&&a<=this.end){const p=Math.max(this.start,a),M=Math.min(this.end,a+f);for(const m of this.points.length?[M]:[p,M])this.points.push({x:c+u*(m-a)/f,z:h+d*(m-a)/f,s:m})}a+=f}}weight(t){return _c(Math.min(t-this.start,this.end-t)/this.profile.tie)}deckLift(t,e){return e+(.11-e)*this.weight(t)}elevation(t,e){const{anchors:n}=this.profile;let s=0;for(;s+2<n.length&&t>n[s+1][0];)s++;const[r,o]=n[s],[a,l]=n[s+1],c=a-r,h=(t-r)/c;return(h<0?o+(t-r)*this.slopes[s]:h>1?l+(t-a)*this.slopes[s+1]:o+(l-o)*_c(h)+c*h*(1-h)*((1-h)*this.slopes[s]-h*this.slopes[s+1]))-Math.abs(e)*s2}ground(t,e,n,s,r=0){const o=t.baseYAt(e,n),a=this.weight(s);return o+(this.elevation(s,r)-o)*a}shoulder(t,e,n){let s=this.outer**2,r=0;for(let c=1;c<this.points.length;c++){const h=this.points[c-1],u=this.points[c],d=u.x-h.x,f=u.z-h.z,p=Math.max(0,Math.min(1,((t-h.x)*d+(e-h.z)*f)/(d*d+f*f||1))),M=(t-h.x-p*d)**2+(e-h.z-p*f)**2;M<s&&(s=M,r=h.s+(u.s-h.s)*p)}const o=this.weight(r);if(!o)return n;const a=Math.sqrt(s),l=_c((this.outer-a)/(this.outer-this.halfWidth-Ad));return n+(this.elevation(r,a)-n)*o*l}}function Dd(i){const t=r2(i);return t&&new o2(i,t)}function a2(i,t){const e=[];for(const s of t){const r=Dd(s);if(!r||r.points.length<2)continue;const o=r.points.map(h=>h.x),a=r.points.map(h=>h.z),l=r.outer,c={i0:Math.max(0,Math.floor((Math.min(...o)-l-i.xMin)/i.dx)),i1:Math.min(i.nx-1,Math.ceil((Math.max(...o)+l-i.xMin)/i.dx)),j0:Math.max(0,Math.floor((Math.min(...a)-l-i.zMin)/i.dz)),j1:Math.min(i.nz-1,Math.ceil((Math.max(...a)+l-i.zMin)/i.dz)),grades:[r]};for(let h=0;h<e.length;){const u=e[h];if(c.i0>=u.i1||u.i0>=c.i1||c.j0>=u.j1||u.j0>=c.j1){h++;continue}c.i0=Math.min(c.i0,u.i0),c.i1=Math.max(c.i1,u.i1),c.j0=Math.min(c.j0,u.j0),c.j1=Math.max(c.j1,u.j1),c.grades.push(...u.grades),e.splice(h,1),h=0}e.push(c)}const n=Math.ceil(Math.max(i.dx,i.dz)/3);return e.map(({i0:s,i1:r,j0:o,j1:a,grades:l})=>{const c=i.xMin+s*i.dx,h=i.zMin+o*i.dz,u=i.xMin+r*i.dx,d=i.zMin+a*i.dz,f=(r-s)*n+1,p=(a-o)*n+1,M=i.dx/n,m=i.dz/n,g=new Float32Array(f*p);for(let v=0;v<p;v++)for(let x=0;x<f;x++){const y=c+x*M,_=h+v*m,L=i.baseYAt(y,_);let w=L;if(x>0&&x<f-1&&v>0&&v<p-1)for(const S of l)w+=S.shoulder(y,_,L)-L;g[v*f+x]=w}return{i0:s,i1:r,j0:o,j1:a,xMin:c,zMin:h,xMax:u,zMax:d,nx:f,nz:p,dx:M,dz:m,y:g}})}const l2=[-98.63,-135.74,3,1,-102.3,-134.55,3,1,-100.86,-137.32,3,1,-100.64,-138.1,3,1,-100.86,-138.37,3,1,-103.27,-137.12,3,1,-104.67,-135.88,3,1,-104.14,-136.67,3,1,-99.32,-141.04,3,1,-98.25,-143.13,3,1,-97.9,-145.52,3,1,-96.99,-146.46,3,1,-94.46,-146.7,3,1,-92.84,-149.17,3,1,-94.84,-148.99,3,1,-92.55,-149.7,3,1,-92.12,-150.55,3,1,-89.71,-152.98,3,1,-90.25,-154.5,3,1,-85.08,-158.36,3,1,-85.29,-159.49,3,1,-85.11,-159.7,3,1,-81.12,-162.47,3,1,-74.36,-166.35,3,1,-70.22,-170.2,3,1,-65.99,-171.62,3,1,-62.15,-172.06,3,1,-60.91,-172.49,3,1,-53.31,-178.43,3,1,-52.88,-179.25,3,1,-51.08,-180.53,3,1,-51.18,-181.45,3,1,-50.4,-182.17,3,1,-44.4,-184.07,3,1,-32.12,-189.56,3,1,-31.69,-189.52,3,1,-29.62,-187.62,3,1,-29.09,-187.46,3,1,-16.63,-192.6,3,1,-13.9,-189.73,3,1,-10.79,-187.15,3,1,-7.38,-186.02,3,1,-7.39,-185.12,3,1,-7.9,-183.32,3,1,-10.77,-180.08,3,1,-9.93,-179.09,3,1,-10.5,-176.34,3,1,-11.06,-175.69,3,1,-8.26,-168.48,3,1,-7.63,-167.73,3,1,-6.53,-167.24,3,1,-6.59,-160.01,3,1,-5.25,-158.99,3,1,-7.07,-158.15,3,1,-9.09,-154.12,3,1,-9.42,-153.94,3,1,-9.53,-149.02,3,1,-9.99,-145.58,3,1,-8.18,-143.42,3,1,-3.6,-148.78,3,1,-3.39,-148.76,3,1,-3.4,-150.36,3,1,-.11,-156.16,3,1,1.23,-158.34,3,1,2.66,-159.35,3,1,3.36,-164.05,3,1,3.96,-165.68,3,1,5.15,-165.96,3,1,7.13,-166,3,1,11.41,-165.63,3,1,11.67,-163.89,3,1,12.47,-162.17,3,1,17.98,-160.88,3,1,29.83,-164.14,3,1,31.19,-164.83,3,1,35.23,-165.41,3,1,35.08,-166.46,3,1,36.24,-170.73,3,1,35.96,-173.96,3,1,36.95,-176.43,3,1,35.09,-177.39,3,1,29.31,-179.57,3,1,29.3,-179.32,3,1,24.7,-179.25,3,1,23.95,-180.53,3,1,23.34,-182.62,3,1,23.45,-183,3,1,24.73,-183.31,3,1,31.31,-183.6,3,1,33.06,-184.6,3,1,34.56,-186.54,3,1,39.77,-194.52,3,1,39.96,-194.46,3,1,39.87,-194.66,3,1,44.19,-198.84,3,1,44.53,-199.98,3,1,44.24,-200.47,3,1,41.43,-201.92,3,1,36.41,-203.58,3,1,35.46,-204.28,3,1,35.91,-204.66,3,1,40.67,-205.25,3,1,51.54,-202.24,3,1,58.12,-199.27,3,1,60.41,-197.91,3,1,64.37,-193.5,3,1,68.25,-192.88,3,1,70.97,-191.33,3,1,72.66,-190.23,3,1,79.55,-184.27,3,1,80.5,-182.72,3,1,81.54,-183.29,3,1,85.82,-180.07,3,1,-52.24,-181.41,3.2,1,-51.88,-181.48,3.2,1,-50.01,-183.18,3.2,1,-44.41,-184.92,3.2,1,-36.22,-188.48,3.2,1,-34.63,-189.65,3.2,1,-32.14,-190.61,3.2,1,-29.92,-191.26,3.2,1,-28.48,-189.99,3.2,1,-28.1,-189.99,3.2,1,-18.78,-193.96,3.2,1,-15.74,-194.47,3.2,1,-11.55,-196.12,3.2,1,-9.67,-194.14,3.2,1,-2.28,-191.24,3.2,1,-3.89,-182.88,3.2,1,-4.63,-182.06,3.2,1,-2,-179.16,3.2,1,-2.14,-178.66,3.2,1,-4.07,-176.57,3.2,1,-4.39,-175.81,3.2,1,-2.85,-171.66,3.2,1,-.31,-170.97,3.2,1,6.44,-175.97,3.2,1,6.13,-177.39,3.2,1,4.21,-179.38,3.2,1,5.75,-182.27,3.2,1,5.71,-182.79,3.2,1,4.94,-183.98,3.2,1,1.41,-188.07,3.2,1,.86,-188.99,3.2,1,.8,-189.57,3.2,1,1.17,-189.72,3.2,1,2.2,-189.55,3.2,1,8.09,-186.96,3.2,1,9.36,-186.73,3.2,1,11.1,-187.94,3.2,1,13.38,-190.1,3.2,1,14.79,-193.05,3.2,1,16.31,-194.52,3.2,1,19.47,-197.2,3.2,1,23.82,-199.17,3.2,1,25.6,-203.72,3.2,1,26.2,-204.7,3.2,1,27.78,-204.93,3.2,1,33.31,-204.79,3.2,1,41.17,-206.19,3.2,1,51.8,-203.33,3.2,1,58.3,-200.42,3.2,1,66.22,-195.73,3.2,1,66.72,-195.18,3.2,1,67.18,-195.12,3.2,1,73.78,-191.2,3.2,1,78.91,-186.9,3.2,1,79.54,-187.11,3.2,1,81.78,-185.37,3.2,1,83.3,-185.09,3.2,1,83.5,-184.66,3.2,1,85.82,-183.03,3.2,1,85.82,-185.72,3.4,1,85.42,-186.12,3.4,1,82.18,-186.75,3.4,1,75.76,-191.63,3.4,1,59.91,-200.47,3.4,1,58.26,-201.69,3.4,1,52.03,-204.43,3.4,1,41.97,-207.13,3.4,1,32.95,-205.76,3.4,1,17.95,-205.58,3.4,1,15.07,-203.11,3.4,1,9.35,-194.47,3.4,1,7.81,-195.05,3.4,1,-.61,-194.99,3.4,1,-6,-198.67,3.4,1,-8.05,-198.56,3.4,1,-16.01,-195.42,3.4,1,-23.78,-194.07,3.4,1,-27.26,-192.49,3.4,1,-28.04,-192.93,3.4,1,-34.56,-190.74,3.4,1,-36.55,-189.2,3.4,1,-41.48,-187,3.4,1,-44.42,-185.75,3.4,1,-49.69,-184.17,3.4,1,-52.01,-182.09,3.4,1,-52.89,-181.92,3.4,1,16.48,-206.88,3.6,1,15.88,-206,3.6,1,13.15,-204.36,3.6,1,13.13,-203.98,3.6,1,8.6,-197.14,3.6,1,4.27,-198.7,3.6,1,.83,-198.68,3.6,1,-1.4,-200.19,3.6,1,-7.31,-199.59,3.6,1,-7.8,-199.76,3.6,1,-16.37,-196.33,3.6,1,-24.35,-195.11,3.6,1,-24.81,-194.75,3.6,1,-27.39,-194.18,3.6,1,-34.84,-191.67,3.6,1,-37.72,-189.51,3.6,1,-44.43,-186.6,3.6,1,-49.19,-185.24,3.6,1,-52.12,-182.72,3.6,1,-53.52,-182.44,3.6,1,16.44,-207.44,3.8,1,15.79,-207.38,3.8,1,15.42,-206.62,3.8,1,9.59,-203.13,3.8,1,9.5,-202.3,3.8,1,7.83,-199.81,3.8,1,6.7,-199.98,3.8,1,3.54,-201.22,3.8,1,3.34,-201.32,3.8,1,3.35,-201.72,3.8,1,-6.76,-200.66,3.8,1,-7.56,-200.94,3.8,1,-9,-200.12,3.8,1,-16.77,-197.24,3.8,1,-23.3,-196.12,3.8,1,-24.5,-196.24,3.8,1,-25.37,-195.51,3.8,1,-28.64,-194.78,3.8,1,-34.8,-192.74,3.8,1,-35.76,-192.33,3.8,1,-38.55,-190,3.8,1,-44.44,-187.44,3.8,1,-48.84,-186.24,3.8,1,-52.22,-183.35,3.8,1,-54.17,-182.96,3.8,1,16.41,-208,4,1,15.28,-207.89,4,1,14.96,-207.26,4,1,7.88,-203.05,4,1,6.02,-203.21,4,1,1.99,-202.97,4,1,1.06,-202.47,4,1,-6.25,-201.72,4,1,-7.3,-202.14,4,1,-9.34,-200.96,4,1,-10.51,-200.72,4,1,-17.1,-198.16,4,1,-22.74,-197.18,4,1,-24.69,-197.36,4,1,-25.86,-196.31,4,1,-29.75,-195.43,4,1,-35.98,-193.31,4,1,-39.37,-190.47,4,1,-44.45,-188.27,4,1,-48.35,-187.31,4,1,-52.4,-183.93,4,1,-54.81,-183.48,4,1,16.37,-208.55,4.2,1,14.75,-208.4,4.2,1,14.51,-207.89,4.2,1,14.18,-207.91,4.2,1,8.61,-204.49,4.2,1,5.92,-204.58,4.2,1,2.03,-204.31,4.2,1,.47,-203.43,4.2,1,-5.04,-202.83,4.2,1,-5.86,-202.8,4.2,1,-7.07,-203.32,4.2,1,-9.65,-201.83,4.2,1,-11.18,-201.5,4.2,1,-17.44,-199.08,4.2,1,-22.2,-198.25,4.2,1,-24.86,-198.49,4.2,1,-26.48,-197.05,4.2,1,-31.07,-196.01,4.2,1,-36.27,-194.25,4.2,1,-40.2,-190.96,4.2,1,-44.46,-189.12,4.2,1,-48.01,-188.3,4.2,1,-52.52,-184.55,4.2,1,-55.45,-184,4.2,1,16.34,-209.11,4.4,1,14.23,-208.91,4.4,1,14.05,-208.53,4.4,1,13.64,-208.54,4.4,1,9.34,-205.94,4.4,1,5.73,-205.95,4.4,1,2.15,-205.65,4.4,1,-.13,-204.38,4.4,1,-3.82,-203.95,4.4,1,-5.35,-203.87,4.4,1,-6.83,-204.51,4.4,1,-10.02,-202.67,4.4,1,-11.89,-202.27,4.4,1,-17.81,-200,4.4,1,-21.7,-199.32,4.4,1,-25.03,-199.61,4.4,1,-27.04,-197.82,4.4,1,-32.33,-196.61,4.4,1,-36.62,-195.16,4.4,1,-40.89,-191.52,4.4,1,-44.47,-189.95,4.4,1,-47.67,-189.3,4.4,1,-52.65,-185.16,4.4,1,-56.09,-184.52,4.4,1,16.31,-209.67,4.6,1,13.7,-209.42,4.6,1,13.6,-209.16,4.6,1,13.09,-209.18,4.6,1,10.24,-207.42,4.6,1,5.64,-207.32,4.6,1,2.18,-206.97,4.6,1,-.89,-205.3,4.6,1,-4.75,-204.93,4.6,1,-6.56,-205.7,4.6,1,-10.37,-203.51,4.6,1,-12.54,-203.06,4.6,1,-18.47,-200.85,4.6,1,-21.21,-200.38,4.6,1,-25.2,-200.74,4.6,1,-27.65,-198.57,4.6,1,-33.56,-197.23,4.6,1,-37.01,-196.05,4.6,1,-41.86,-191.92,4.6,1,-44.48,-190.79,4.6,1,-47.56,-190.1,4.6,1,-52.78,-185.78,4.6,1,-56.73,-185.02,4.6,1,16.28,-210.23,4.8,1,12.55,-209.81,4.8,1,11.05,-208.87,4.8,1,5.49,-208.69,4.8,1,2.28,-208.32,4.8,1,-.17,-206.84,4.8,1,-1.81,-206.2,4.8,1,-4.22,-206,4.8,1,-6.34,-206.89,4.8,1,-10.66,-204.39,4.8,1,-13.25,-203.83,4.8,1,-18.89,-201.75,4.8,1,-20.76,-201.45,4.8,1,-25.37,-201.86,4.8,1,-28.19,-199.34,4.8,1,-34.9,-197.81,4.8,1,-37.32,-196.98,4.8,1,-42.68,-192.41,4.8,1,-47.77,-190.66,4.8,1,-52.88,-186.41,4.8,1,-57.37,-185.54,4.8,1,16.24,-210.78,5,1,11.82,-210.32,5,1,5.35,-210.06,5,1,2.4,-209.66,5,1,-1.19,-207.59,5,1,-2.86,-207.1,5,1,-3.8,-207.1,5,1,-6.1,-208.07,5,1,-11.06,-205.22,5,1,-13.91,-204.61,5,1,-19.46,-202.62,5,1,-20.48,-202.53,5,1,-25.54,-202.98,5,1,-28.75,-200.12,5,1,-37.68,-197.88,5,1,-43.52,-192.9,5,1,-48.01,-191.2,5,1,-53.05,-187,5,1,-58.01,-186.06,5,1,16.21,-211.33,5.2,1,14.98,-211.23,5.2,1,15,-211.51,5.2,1,12.19,-211.83,5.2,1,9.42,-211.7,5.2,1,8.85,-212.17,5.2,1,3.38,-212.71,5.2,1,3.24,-211.09,5.2,1,2.03,-211.11,5.2,1,2.08,-210.69,5.2,1,1.65,-210.35,5.2,1,-2.53,-208.2,5.2,1,-3.17,-208.14,5.2,1,-5.81,-209.27,5.2,1,-11.4,-206.06,5.2,1,-14.63,-205.39,5.2,1,-19.25,-203.66,5.2,1,-25.71,-204.11,5.2,1,-28.02,-202.03,5.2,1,-31.03,-200.56,5.2,1,-38,-198.81,5.2,1,-44.35,-193.38,5.2,1,-48.23,-191.75,5.2,1,-53.17,-187.62,5.2,1,-58.65,-186.58,5.2,1,-53.92,-180.66,3.4,1,-54.46,-179.63,3.4,1,-57.15,-178.21,3.4,1,-62.52,-174,3.4,1,-65.81,-173.54,3.4,1,-74.41,-170.56,3.4,1,-76.55,-168.47,3.4,1,-80.91,-165.93,3.4,1,-88.23,-160.78,3.4,1,-88.17,-160,3.4,1,-93.59,-155.88,3.4,1,-94.95,-154.9,3.4,1,-96.08,-154.65,3.4,1,-96.74,-153.94,3.4,1,-98.87,-152.87,3.4,1,-103.69,-146.26,3.4,1,-108.42,-143.06,3.4,1,-115.19,-141.38,3.4,1,-117.95,-139.78,3.4,1,-119.59,-140.56,3.4,1,-120.05,-141.13,3.4,1,-123.09,-143.41,3.4,1,-124.14,-143.76,3.4,1,-129.36,-141.55,3.4,1,-130.75,-141.57,3.4,1,-132.26,-140.62,3.4,1,-132.89,-140.52,3.4,1,-132.73,-140.22,3.4,1,-134.16,-139.37,3.4,1,-135.69,-139.46,3.4,1,-137.92,-138.28,3.4,1,-146.69,-130.3,3.4,1,-151.21,-126.97,3.4,1,-151.42,-126.3,3.4,1,-153.7,-124.19,3.4,1,-155.21,-120.5,3.4,1,-155.74,-118.16,3.4,1,-157,-115.51,3.4,1,-160.92,-109.64,3.4,1,-163.83,-106.19,3.4,1,-164.93,-105.8,3.4,1,-53.29,-180.18,3.2,1,-53.88,-179.03,3.2,1,-55.41,-178.23,3.2,1,-61.8,-173.18,3.2,1,-65.87,-172.59,3.2,1,-72.35,-170.37,3.2,1,-75.43,-167.43,3.2,1,-80.76,-164.37,3.2,1,-86.8,-160.13,3.2,1,-86.59,-159.21,3.2,1,-94.36,-153.38,3.2,1,-94.26,-153.08,3.2,1,-95.26,-152.08,3.2,1,-95.5,-152.22,3.2,1,-95.93,-151.75,3.2,1,-98.13,-150.55,3.2,1,-101.09,-146.53,3.2,1,-102.72,-144.75,3.2,1,-109.38,-140.35,3.2,1,-113.52,-138.08,3.2,1,-119.2,-134.4,3.2,1,-120.46,-134.17,3.2,1,-120.81,-134.69,3.2,1,-125.87,-137.05,3.2,1,-127.48,-139.04,3.2,1,-128.62,-139.85,3.2,1,-130.22,-139.21,3.2,1,-131.71,-139.23,3.2,1,-131.64,-138.71,3.2,1,-132.47,-138.33,3.2,1,-132.72,-135.34,3.2,1,-133.89,-135.4,3.2,1,-136.9,-134.16,3.2,1,-139.83,-129.15,3.2,1,-143.26,-126.52,3.2,1,-150.55,-118.96,3.2,1,-151.46,-116.75,3.2,1,-156.7,-109.27,3.2,1,-157.96,-107.01,3.2,1,-159.05,-105.79,3.2,1,-159.41,-104.62,3.2,1,-163.1,-103.59,3.2,1,-163.79,-103.03,3.2,1,-164.76,-102.78,3.2,1,-54.56,-181.15,3.6,1,-55.03,-180.23,3.6,1,-58.91,-178.19,3.6,1,-63.14,-174.85,3.6,1,-65.75,-174.5,3.6,1,-76.32,-170.84,3.6,1,-77.74,-169.47,3.6,1,-80.34,-167.97,3.6,1,-89.85,-161.28,3.6,1,-89.75,-160.8,3.6,1,-94.17,-157.43,3.6,1,-97.1,-156.62,3.6,1,-97.52,-156.16,3.6,1,-99.72,-155.12,3.6,1,-104.75,-147.83,3.6,1,-105.32,-147.18,3.6,1,-107,-146.06,3.6,1,-111.94,-144.81,3.6,1,-117.81,-146.8,3.6,1,-119.17,-147.72,3.6,1,-128.5,-143.89,3.6,1,-129.63,-143.9,3.6,1,-130.82,-143.13,3.6,1,-134.83,-142.46,3.6,1,-137.09,-140.94,3.6,1,-139.08,-140.16,3.6,1,-147.18,-133.03,3.6,1,-148.22,-132.36,3.6,1,-149,-131.42,3.6,1,-151.93,-129.31,3.6,1,-152.67,-126.86,3.6,1,-154.66,-124.9,3.6,1,-156.44,-123.34,3.6,1,-157.3,-123.46,3.6,1,-158.52,-122.52,3.6,1,-160.06,-120.3,3.6,1,-160.41,-118.73,3.6,1,-162.53,-114.3,3.6,1,-164.88,-111.12,3.6,1,-55.19,-181.64,3.8,1,-55.62,-180.82,3.8,1,-60.66,-178.17,3.8,1,-63.77,-175.71,3.8,1,-65.68,-175.46,3.8,1,-78.23,-171.13,3.8,1,-91.38,-161.87,3.8,1,-91.31,-161.59,3.8,1,-93.63,-159.79,3.8,1,-98.07,-158.63,3.8,1,-100.49,-157.4,3.8,1,-105.36,-150.42,3.8,1,-107.39,-150.27,3.8,1,-107.67,-149.47,3.8,1,-113.92,-150.65,3.8,1,-114.31,-151.42,3.8,1,-117.15,-151.01,3.8,1,-119.44,-149.58,3.8,1,-127.55,-146.26,3.8,1,-128.49,-146.24,3.8,1,-129.41,-145.65,3.8,1,-132.56,-145.17,3.8,1,-133.41,-145.87,3.8,1,-137.46,-143.11,3.8,1,-140.19,-142.08,3.8,1,-147.78,-135.67,3.8,1,-149.66,-134.49,3.8,1,-151.35,-132.53,3.8,1,-152.84,-131.47,3.8,1,-153.86,-127.61,3.8,1,-154.36,-126.88,3.8,1,-155,-126.38,3.8,1,-157.23,-126.84,3.8,1,-158.03,-126.42,3.8,1,-160.96,-124.06,3.8,1,-162.99,-121.19,3.8,1,-164.76,-119.51,3.8,1,-55.83,-182.12,4,1,-56.19,-181.43,4,1,-62.34,-178.19,4,1,-64.37,-176.59,4,1,-65.62,-176.41,4,1,-80.01,-171.6,4,1,-93.45,-161.94,4,1,-99.06,-160.62,4,1,-101.42,-159.57,4,1,-102.47,-158.03,4,1,-105.16,-157.79,4,1,-111.88,-154.46,4,1,-116.76,-153.9,4,1,-120.83,-151.01,4,1,-126.8,-148.55,4,1,-130.1,-147.85,4,1,-131.92,-149.33,4,1,-136.57,-146.16,4,1,-138.72,-145.84,4,1,-139.84,-144.52,4,1,-141.35,-143.96,4,1,-148.38,-138.32,4,1,-151.19,-136.54,4,1,-153.78,-133.39,4,1,-157.28,-130.44,4,1,-157.7,-130.37,4,1,-162.62,-127.02,4,1,-164.74,-125.16,4,1,-155.62,-143.75,4.2,1,-152.68,-145.57,4.2,1,-150.63,-147.24,4.2,1,-148.75,-147.68,4.2,1,-147.47,-147.65,4.2,1,-143.03,-148.66,4.2,1,-141.84,-149.89,4.2,1,-141.44,-150.03,4.2,1,-133.75,-151.39,4.2,1,-132.67,-151.26,4.2,1,-130.46,-152.79,4.2,1,-129.57,-152.28,4.2,1,-127.67,-150.54,4.2,1,-125.83,-150.94,4.2,1,-122.3,-152.41,4.2,1,-116.43,-156.3,4.2,1,-113.25,-156.54,4.2,1,-112.33,-157.1,4.2,1,-108.5,-158.35,4.2,1,-102.78,-161.2,4.2,1,-99.98,-163.21,4.2,1,-94.85,-163.57,4.2,1,-94.56,-164.38,4.2,1,-92.87,-164.5,4.2,1,-80.76,-173.4,4.2,1,-80.01,-173.39,4.2,1,-71.86,-175.23,4.2,1,-65.03,-177.44,4.2,1,-64.16,-178.12,4.2,1,-56.86,-181.97,4.2,1,-56.46,-182.61,4.2,1,-57.1,-183.1,4.4,1,-57.34,-182.62,4.4,1,-65.24,-178.45,4.4,1,-65.8,-178.6,4.4,1,-79.96,-175.21,4.4,1,-81.57,-175.19,4.4,1,-84.28,-172.85,4.4,1,-92.15,-167.19,4.4,1,-96.33,-166.84,4.4,1,-96.84,-165.13,4.4,1,-97.41,-164.83,4.4,1,-99.67,-164.81,4.4,1,-100.18,-166.1,4.4,1,-104.35,-162.58,4.4,1,-107.53,-161.08,4.4,1,-114.69,-158.61,4.4,1,-116.25,-158.47,4.4,1,-123.77,-153.8,4.4,1,-125.15,-153.21,4.4,1,-127.46,-155.2,4.4,1,-127.08,-156.18,4.4,1,-126.54,-156.61,4.4,1,-127.31,-157.44,4.4,1,-128.75,-158.32,4.4,1,-128.99,-158.28,4.4,1,-129.54,-156.43,4.4,1,-131.13,-156.52,4.4,1,-141.15,-154.64,4.4,1,-142.27,-154.61,4.4,1,-145.46,-156.58,4.4,1,-149,-155.92,4.4,1,-150.53,-155.99,4.4,1,-151.23,-155.64,4.4,1,-57.73,-183.58,4.6,1,-57.92,-183.21,4.6,1,-64.01,-180.01,4.6,1,-64.44,-180.54,4.6,1,-65.35,-180.94,4.6,1,-66.98,-180.82,4.6,1,-70.53,-179.19,4.6,1,-72.31,-178.73,4.6,1,-80.24,-176.96,4.6,1,-82.36,-176.98,4.6,1,-86.54,-173.39,4.6,1,-91.44,-169.88,4.6,1,-95.04,-169.39,4.6,1,-98.03,-169.34,4.6,1,-99.11,-166.28,4.6,1,-99.34,-166.43,4.6,1,-99.64,-169.01,4.6,1,-102.77,-166.32,4.6,1,-106.88,-164.67,4.6,1,-108.21,-163.43,4.6,1,-115.87,-160.83,4.6,1,-118.17,-162.65,4.6,1,-119.59,-162.44,4.6,1,-129.85,-163.85,4.6,1,-131.5,-163.35,4.6,1,-137.47,-160.22,4.6,1,-144.56,-164.66,4.6,1,-147.55,-163.21,4.6,1,-148.18,-163.16,4.6,1,-149.56,-160.09,4.6,1,-150.62,-160.5,4.6,1,-150.51,-164.44,4.8,1,-149.86,-164.15,4.8,1,-149.16,-165.9,4.8,1,-147.34,-166.09,4.8,1,-144.44,-167.75,4.8,1,-143.38,-167.19,4.8,1,-142.44,-167.4,4.8,1,-139.74,-165.32,4.8,1,-138.02,-165.67,4.8,1,-132.12,-168.62,4.8,1,-131.45,-169.91,4.8,1,-131.08,-170.04,4.8,1,-129.56,-169.94,4.8,1,-129.6,-169.01,4.8,1,-120.15,-167.95,4.8,1,-117.48,-170.52,4.8,1,-115.02,-171.3,4.8,1,-113.95,-170.35,4.8,1,-113.59,-169.54,4.8,1,-115.5,-167.09,4.8,1,-116.51,-166.6,4.8,1,-116.78,-164.6,4.8,1,-116.51,-164.37,4.8,1,-114.88,-164.32,4.8,1,-113.88,-164.7,4.8,1,-109.71,-168.65,4.8,1,-105.74,-169.48,4.8,1,-102.12,-169.72,4.8,1,-100.68,-171.01,4.8,1,-98.75,-171.88,4.8,1,-95.66,-171.9,4.8,1,-90.63,-172.61,4.8,1,-88.42,-174.22,4.8,1,-83.08,-178.79,4.8,1,-80.39,-178.74,4.8,1,-75.56,-179.8,4.8,1,-69.88,-182.44,4.8,1,-67.29,-183.16,4.8,1,-65.6,-183.34,4.8,1,-64.25,-182.94,4.8,1,-63.53,-182.49,4.8,1,-62.78,-181.55,4.8,1,-58.5,-183.82,4.8,1,-58.37,-184.07,4.8,1,-59,-184.56,5,1,-61.54,-183.11,5,1,-62.88,-184.62,5,1,-65.25,-185.62,5,1,-69.39,-185.26,5,1,-72.67,-184.04,5,1,-79.18,-180.81,5,1,-80.46,-180.53,5,1,-83.98,-180.54,5,1,-89.2,-176.03,5,1,-91.89,-174.81,5,1,-95.51,-174.28,5,1,-96.62,-174.81,5,1,-98.8,-174.9,5,1,-101.07,-175.56,5,1,-101.54,-174.12,5,1,-104.05,-173.49,5,1,-104.43,-173.57,5,1,-104.16,-173.12,5,1,-104.65,-173.51,5,1,-104.94,-173.46,5,1,-105.92,-172.91,5,1,-107.66,-176.24,5,1,-108.4,-177.11,5,1,-111.74,-176.97,5,1,-114.57,-178.09,5,1,-115.69,-178.31,5,1,-122.08,-174.08,5,1,-122.41,-177.69,5,1,-122.79,-178.28,5,1,-125.48,-179.11,5,1,-131.81,-179.08,5,1,-135.88,-171.59,5,1,-139.64,-170.73,5,1,-141.36,-169.5,5,1,-143.06,-169.34,5,1,-144.24,-169.71,5,1,-147.09,-168.98,5,1,-150.11,-168.65,5,1,-150.39,-168.37,5,1,-140.14,-175.39,5.2,1,-137.78,-176.07,5.2,1,-137.24,-175.91,5.2,1,-133.02,-180.71,5.2,1,-132.29,-183.21,5.2,1,-131.13,-183.47,5.2,1,-127.33,-185.14,5.2,1,-126.34,-185.64,5.2,1,-125.97,-186.09,5.2,1,-121.21,-187.7,5.2,1,-117.44,-186.43,5.2,1,-114.68,-184.07,5.2,1,-110.75,-182.06,5.2,1,-110.57,-182.17,5.2,1,-110.66,-182.51,5.2,1,-97.31,-187.37,5.2,1,-93.56,-185.65,5.2,1,-90.3,-182.28,5.2,1,-89.05,-181.9,5.2,1,-84.1,-183.49,5.2,1,-81.89,-183.53,5.2,1,-78.66,-184.02,5.2,1,-74.47,-186.06,5.2,1,-70.56,-187.48,5.2,1,-65.58,-188.12,5.2,1,-63.11,-187.28,5.2,1,-62.19,-186.73,5.2,1,-60.34,-184.67,5.2,1,-59.64,-185.05,5.2,1,85.82,-187.48,3.6,1,82.58,-188.13,3.6,1,77.54,-192.05,3.6,1,71.53,-195.07,3.6,1,69.34,-196.51,3.6,1,60.69,-201.17,3.6,1,58.74,-202.71,3.6,1,51.79,-205.66,3.6,1,42.83,-208.06,3.6,1,39.67,-207.83,3.6,1,34.66,-206.88,3.6,1,31.96,-206.69,3.6,1,21.28,-206.58,3.6,1,18.48,-206.28,3.6,1,17.96,-207.02,3.6,1,17.66,-206.98,3.6,1,85.82,-188.97,3.8,1,82.99,-189.51,3.8,1,79.22,-192.44,3.8,1,73.63,-195.05,3.8,1,70.58,-197.09,3.8,1,61.48,-201.87,3.8,1,58.97,-203.84,3.8,1,52.84,-206.51,3.8,1,44.55,-208.81,3.8,1,41.75,-208.91,3.8,1,35,-207.89,3.8,1,24.54,-207.58,3.8,1,19.46,-206.98,3.8,1,19.11,-206.98,3.8,1,18.66,-207.63,3.8,1,17.63,-207.53,3.8,1,85.82,-190.31,4,1,83.42,-190.89,4,1,80.71,-192.93,4,1,75.02,-195.41,4,1,71.89,-197.63,4,1,62.26,-202.57,4,1,59.43,-204.85,4,1,53.16,-207.58,4,1,45.23,-209.77,4,1,44.27,-209.93,4,1,40.98,-209.72,4,1,36.05,-208.97,4,1,27.93,-208.58,4,1,19.8,-207.67,4,1,19.41,-208.24,4,1,17.61,-208.08,4,1,85.82,-191.54,4.2,1,84.77,-192.08,4.2,1,83.8,-192.27,4.2,1,82.66,-193.16,4.2,1,80.53,-194.19,4.2,1,77.81,-195.36,4.2,1,76.95,-195.49,4.2,1,73.15,-198.2,4.2,1,63.04,-203.27,4.2,1,60.53,-205.48,4.2,1,53.33,-208.69,4.2,1,45.4,-210.85,4.2,1,38.68,-210.4,4.2,1,36.74,-210.02,4.2,1,31.21,-209.63,4.2,1,20.46,-208.37,4.2,1,20.13,-208.86,4.2,1,17.58,-208.63,4.2,1,17.55,-209.19,4.4,1,20.82,-209.47,4.4,1,21.11,-209.07,4.4,1,22.52,-209.2,4.4,1,29.25,-209.98,4.4,1,33.09,-210.71,4.4,1,45.98,-211.92,4.4,1,53.13,-209.85,4.4,1,59.17,-206.92,4.4,1,61.72,-206.07,4.4,1,62.4,-205.1,4.4,1,63.75,-204.01,4.4,1,68.84,-201.32,4.4,1,69.27,-201.31,4.4,1,74.41,-198.77,4.4,1,77.31,-196.89,4.4,1,83.14,-194.12,4.4,1,84.72,-193.94,4.4,1,82.99,-197.82,4.4,1,17.52,-209.74,4.6,1,21.53,-210.08,4.6,1,21.78,-209.77,4.6,1,22.42,-209.82,4.6,1,28.2,-210.49,4.6,1,30.39,-211.16,4.6,1,32.98,-211.55,4.6,1,38.53,-212.16,4.6,1,44.71,-212.44,4.6,1,46.56,-213.23,4.6,1,49.27,-212.02,4.6,1,52.86,-211.05,4.6,1,58.25,-208.33,4.6,1,60.46,-207.49,4.6,1,63.53,-205.77,4.6,1,64.5,-204.73,4.6,1,68.19,-202.99,4.6,1,68.46,-202.61,4.6,1,69.76,-202.15,4.6,1,69.88,-201.9,4.6,1,70.4,-201.97,4.6,1,71.55,-201.35,4.6,1,73.5,-200.9,4.6,1,72.01,-204.78,4.6,1,62.76,-210.69,4.8,1,63.58,-207.24,4.8,1,64.36,-206.33,4.8,1,64.25,-206.15,4.8,1,65.33,-205.41,4.8,1,56.35,-210.49,4.8,1,47.09,-214.54,4.8,1,44.03,-213.18,4.8,1,37.12,-212.88,4.8,1,30.72,-212.05,4.8,1,26.69,-210.92,4.8,1,22.45,-210.47,4.8,1,22.28,-210.7,4.8,1,18.75,-210.23,4.8,1,17.49,-210.29,4.8,1,17.46,-210.84,5,1,18.86,-210.77,5,1,25.94,-211.47,5,1,30.1,-212.75,5,1,35.4,-213.55,5,1,36.65,-213.66,5,1,37.71,-213.47,5,1,38.5,-213.68,5,1,43.23,-213.89,5,1,47.6,-215.85,5,1,50.51,-214.68,5,1,52.98,-213.19,5,1,55,-212.67,5,1,54.11,-216.22,5,1,17.44,-211.39,5.2,1,19.09,-211.32,5.2,1,25.07,-212.01,5.2,1,29.82,-213.51,5.2,1,34.11,-214.24,5.2,1,35.92,-214.42,5.2,1,37.56,-214.13,5.2,1,38.8,-214.46,5.2,1,42.7,-214.71,5.2,1,47.73,-217.05,5.2,1,46.32,-218.22,5.2,1,46.14,-219.94,5.2,1,44.99,-222.06,5.2,1,-84.66,-146.32,2.8,.5,-83.94,-147.75,2.8,.5,-88.38,-148.13,2.8,.5,-88.37,-148.3,2.8,.5,-88.78,-148.15,2.8,.5,-86.38,-151.37,2.8,.5,-87.21,-151.28,2.8,.5,-86.28,-151.57,2.8,.5,-85.17,-152.84,2.8,.5,-86.1,-155.28,2.8,.5,-86.06,-155.74,2.8,.5,-83.47,-157.6,2.8,.5,-83.76,-158.89,2.8,.5,-83.54,-159.18,2.8,.5,-81.31,-160.68,2.8,.5,-73.13,-165.39,2.8,.5,-68.45,-169.84,2.8,.5,-66,-170.68,2.8,.5,-60.62,-171.41,2.8,.5,-55.23,-175.67,2.8,.5,-50.18,-177.63,2.8,.5,-48.83,-178.65,2.8,.5,-48.57,-178.95,2.8,.5,-48.77,-180.08,2.8,.5,-46.69,-182.53,2.8,.5,-44.39,-183.24,2.8,.5,-33.78,-187.9,2.8,.5,-30.12,-184.93,2.8,.5,-24.73,-187.07,2.8,.5,-69.75,-155.07,2.6,.5,-70.84,-157.04,2.6,.5,-71.34,-157.55,2.6,.5,-74.33,-157.53,2.6,.5,-81.87,-156.31,2.6,.5,-82.22,-158.36,2.6,.5,-71.98,-164.37,2.6,.5,-66.47,-169.6,2.6,.5,-60,-170.56,2.6,.5,-58.18,-172,2.6,.5,-47.93,-175.8,2.6,.5,-46.2,-177.16,2.6,.5,-45.62,-178.28,2.6,.5,-44.95,-178.76,2.6,.5,-42.61,-177.16,2.6,.5,-42.1,-173.14,2.6,.5,-43.84,-172.45,2.6,.5,-47.14,-174.65,2.6,.5,-47.23,-174.1,2.6,.5,-55.33,-167.73,2.6,.5,-54.1,-168.23,2.6,.5,-53.61,-167.97,2.6,.5,-48.72,-168.31,2.6,.5,-48.76,-167.69,2.6,.5,-49.84,-165.9,2.6,.5,17.45,-174.54,3.2,.5,11.5,-175.34,3.2,.5,12.34,-172.4,3.2,.5,12.36,-171.15,3.2,.5,10.94,-169.94,3.2,.5,13,-169.93,3.2,.5,13.57,-166.24,3.2,.5,15.23,-162.64,3.2,.5,18.52,-162.03,3.2,.5,27.67,-164.59,3.2,.5,30.86,-166.22,3.2,.5,31.95,-166.35,3.2,.5,31.65,-168.5,3.2,.5,31.99,-169.79,3.2,.5,31.59,-174.47,3.2,.5,31.95,-175.45,3.2,.5,29.12,-176.6,3.2,.5,29.04,-175.34,3.2,.5,28.21,-175.33,3.2,.5],ra=[0,113,172,199,219,244,266,290,314,337,358,377,402,443,487,526,563,591,622,655,686,730,770,799,815,831,847,865,884,908,923,937,950,979,1004],c2=1.5,Nd=10,h2=3,Rd=14,oa=18,ui=8,Id=12,u2=.2,Pd=i=>{const t=Math.max(0,Math.min(1,i));return t*t*(3-2*t)};function d2(i){const gladeBankAt=(x,z)=>{const c=v=>Math.max(0,Math.min(1,v)),f=v=>c(v)*c(v)*(3-2*c(v)),a=c((17-x)/70),w=f((x+150)/55)*f((90-x)/26)*f((z+254.3)/18.3)*f((-72-z)/28);return[w*(2*a-4.4),-w*(6.9+1.4*a)]},gladeBase=(x,z)=>{const d=gladeBankAt(x,z);return i.baseYAt(x-d[0],z-d[1])},t=l2.slice();for(let k=0;k<t.length;k+=4){const d=gladeBankAt(t[k],t[k+1]);t[k]+=d[0];t[k+1]+=d[1]}const e=Math.floor(t.length/4);if(!e)return null;let n=1/0,s=-1/0,r=1/0,o=-1/0;for(let z=0;z<e;z++){const G=t[z*4],B=t[z*4+1];G<n&&(n=G),G>s&&(s=G),B<r&&(r=B),B>o&&(o=B)}const a=Math.max(0,Math.floor((n-oa-i.xMin)/i.dx)),l=Math.min(i.nx-1,Math.ceil((s+oa-i.xMin)/i.dx)),c=Math.max(0,Math.floor((r-oa-i.zMin)/i.dz)),h=Math.min(i.nz-1,Math.ceil((o+oa-i.zMin)/i.dz));if(l<=a||h<=c)return null;const u=new Float32Array(e),d=new Map,f=(z,G)=>(z+4096)*8192+G+4096,p=(z,G,B)=>{const F=z.get(G);F?F.push(B):z.set(G,[B])};for(let z=0;z<e;z++){const G=t[z*4],B=t[z*4+1];u[z]=t[z*4+2]*En-gladeBase(G,B),p(d,f(Math.floor(G/ui),Math.floor(B/ui)),z)}const M=new Map,m=[];for(let z=0;z<ra.length;z++){const G=z+1<ra.length?ra[z+1]:e;for(let B=ra[z];B+1<G;B++){const F=m.length;m.push(B);const Z=t[B*4],$=t[B*4+1],V=t[B*4+4],q=t[B*4+5];for(let I=Math.floor(Math.min(Z,V)/ui);I<=Math.floor(Math.max(Z,V)/ui);I++)for(let H=Math.floor(Math.min($,q)/ui);H<=Math.floor(Math.max($,q)/ui);H++)p(M,f(I,H),F)}}const g=Math.max(1,Math.round(Math.max(i.dx,i.dz)/c2)),v=i.xMin+a*i.dx,x=i.zMin+c*i.dz,y=i.xMin+l*i.dx,_=i.zMin+h*i.dz,L=(l-a)*g+1,w=(h-c)*g+1,S=i.dx/g,T=i.dz/g,E=new Float32Array(L*w),C=Math.ceil(Nd/ui),N=Math.ceil(Id/ui),R=[],A=new Int32Array(m.length);let U=0;for(let z=0;z<w;z++)for(let G=0;G<L;G++){const B=v+G*S,F=x+z*T,Z=gladeBase(B,F);let $=Z;if(G>0&&G<L-1&&z>0&&z<w-1){let V=0,q=0,I=1/0;const H=Math.floor(B/ui),tt=Math.floor(F/ui);for(let W=-C;W<=C;W++)for(let rt=-C;rt<=C;rt++){const mt=d.get(f(H+W,tt+rt));if(mt)for(const at of mt){const xt=Math.hypot(t[at*4]-B,t[at*4+1]-F);if(xt<I&&(I=xt),xt>Nd)continue;const wt=t[at*4+3]/(xt*xt+1);V+=wt*u[at],q+=wt}}const J=q>0?Z+Pd((Rd-I)/(Rd-h2))*V/q:Z;$=J,R.length=0,U++;for(let W=-N;W<=N;W++)for(let rt=-N;rt<=N;rt++)for(const mt of M.get(f(H+W,tt+rt))??[]){if(A[mt]===U)continue;A[mt]=U;const at=m[mt],xt=t[at*4],wt=t[at*4+1],St=t[at*4+4]-xt,kt=t[at*4+5]-wt,Vt=St*St+kt*kt,de=Vt?Math.max(0,Math.min(1,((B-xt)*St+(F-wt)*kt)/Vt)):0,Ut=xt+St*de,Qt=wt+kt*de,Me=Math.hypot(Ut-B,Qt-F);Me<=Id&&R.push({d:Me,h:t[at*4+2],px:Ut,pz:Qt})}if(R.length){let W=R[0];for(const mt of R)mt.d<W.d&&(W=mt);let rt;for(const mt of R){if(Math.abs(Math.abs(mt.h-W.h)-u2)>.05)continue;(W.px-B)*(mt.px-B)+(W.pz-F)*(mt.pz-F)<-.3*W.d*mt.d&&(!rt||mt.d<rt.d)&&(rt=mt)}if(rt)$=(W.h+(rt.h-W.h)*W.d/(W.d+rt.d))*En;else{const mt=W.h*En+Z-gladeBase(W.px,W.pz);$=mt+(J-mt)*Pd((W.d-2)/8)}}}E[z*L+G]=$}return{i0:a,i1:l,j0:c,j1:h,xMin:v,zMin:x,xMax:y,zMax:_,nx:L,nz:w,dx:S,dz:T,y:E}}const tr=128;/*anWider1*/function anMerge(t,w){const N=t.names.length,I=new Map(t.names.map((n,i)=>[n,i])),id=n=>{if(n==null)return-1;let i=I.get(n);i===void 0&&(i=t.names.length,t.names.push(n),I.set(n,i));return i};for(const[x,z,p]of w.join||[]){const r=t.roads.find(q=>{const f=q[5],l=f.length;return Math.hypot(f[0]-x,f[1]-z)<30||Math.hypot(f[l-2]-x,f[l-1]-z)<30});if(!r)continue;const f=r[5];if(Math.hypot(f[f.length-2]-x,f[f.length-1]-z)<30)f.push(...p);else{const q=[];for(let i=p.length-2;i>=0;i-=2)q.push(p[i],p[i+1]);f.unshift(...q)}}for(const r of w.roads||[])t.roads.push([r[0],r[1],r[2],r[3],id(r[4]),r[5]]);t.buildings.push(...w.buildings||[]);for(const k of["houses","cabins","cars","trees"])w[k]&&(t[k]=[t[k],w[k]]);t.meta={...t.meta,...w.meta,sources:t.meta.sources+" "+w.meta.sources,fine:w.fine};return t}function anSet(a,b){const c=Math.min(a.channels,b.channels),n=b.channels,m=a.channels,x0=b.width-a.width;for(let j=0;j<a.height;j++)for(let i=0;i<a.width;i++){const p=(j*a.width+i)*m,q=(j*b.width+i+x0)*n;for(let k=0;k<c;k++)b.data[q+k]=a.data[p+k]}return b}function anFine(h,m,s){const raw=q=>{const a=atob(q),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u};return(m.fine||[]).map(q=>{const[a,b,c,d]=q.c,k=q.k,v=new Int16Array(raw(q.h).buffer),w=raw(q.w),nx=(b-a)*k+1,nz=(d-c)*k+1,dx=h.cellX/k,dz=h.cellZ/k,x0=h.xMin+a*h.cellX,z0=h.zMin+c*h.cellZ,y=new Float32Array(nx*nz);let e=0;for(let j=0,n=0;j<nz;j++)for(let i=0;i<nx;i++,n++){e=e+v[n]<<16>>16;const g=h.baseYAt(x0+i*dx,z0+j*dz);y[n]=g+(e/100*1.5-g)*Math.min(1,w[n]/3)}return{i0:a/s,i1:b/s,j0:c/s,j1:d/s,xMin:x0,zMin:z0,xMax:x0+(nx-1)*dx,zMax:z0+(nz-1)*dz,nx,nz,dx,dz,y,anFine:1}})}function anUnder(g,h,x,z){const m=h.an;if(!m||!m.core)return 0;if(g!==h)return g.xMax<-m.core[0]/2+20?1:0;const s=Math.round(h.dx/h.cellX);return x<m.breaks[0]/s?1:z>=m.breaks[1]/s?2:0}function anRect(h,k){const m=h.an;if(!m||!m.core)return[h.anOx-h.sizeX/2,h.sizeX,h.anOz-h.sizeZ/2,h.sizeZ];if(!k)return[-m.core[0]/2,m.core[0],-m.core[1]/2,m.core[1]];const p=m.pictures[k-1];return[p.x0,p.x1-p.x0,p.z0,p.z1-p.z0]}function anStop(g,h,a,q){const m=h.an;if(g!==h||!m||!m.core)return 1/0;const s=Math.round(h.dx/h.cellX),b=m.breaks[q]/s;return a<b?b:1/0}function f2(i,t,e,n,s){const{nx:r,nz:o}=i,anK=anUnder(i,n,t,e),anR=anRect(n,anK),a=Math.min(tr+1,r-t,anStop(i,n,t,0)-t+1),l=Math.min(tr+1,o-e,anStop(i,n,e,1)-e+1),c=new Float32Array(a*l*3),h=new Float32Array(a*l*3),u=new Float32Array(a*l*2);for(let p=e;p<e+l;p++)for(let M=t;M<t+a;M++){const m=(p-e)*a+M-t,g=i.xMin+M*i.dx,v=i.zMin+p*i.dz;c[m*3]=g,c[m*3+1]=i.y[p*r+M],c[m*3+2]=v,u[m*2]=(g-anR[0])/anR[1],u[m*2+1]=1-(v-anR[2])/anR[3];const x=i!==n&&(M===0||p===0||M===r-1||p===o-1),y=i.anFine?(n.yAt(g+i.dx,v)-n.yAt(g-i.dx,v))/(2*i.dx):x?(n.baseYAt(g+n.dx,v)-n.baseYAt(g-n.dx,v))/(2*n.dx):(i.y[p*r+Math.min(M+1,r-1)]-i.y[p*r+Math.max(M-1,0)])/(2*i.dx),_=i.anFine?(n.yAt(g,v+i.dz)-n.yAt(g,v-i.dz))/(2*i.dz):x?(n.baseYAt(g,v+n.dz)-n.baseYAt(g,v-n.dz))/(2*n.dz):(i.y[Math.min(p+1,o-1)*r+M]-i.y[Math.max(p-1,0)*r+M])/(2*i.dz),L=Math.hypot(y,1,_);h[m*3]=-y/L,h[m*3+1]=1/L,h[m*3+2]=-_/L}const d=new Uint16Array((a-1)*(l-1)*6);let f=0;for(let p=0;p<l-1;p++)for(let M=0;M<a-1;M++){if(s.some(y=>t+M>=y.i0&&t+M<y.i1&&e+p>=y.j0&&e+p<y.j1))continue;const m=p*a+M,g=m+1,v=m+a,x=v+1;d[f++]=m,d[f++]=v,d[f++]=g,d[f++]=g,d[f++]=v,d[f++]=x}return{wing:anK,pos:c,nor:h,uv:u,idx:f===d.length?d:d.slice(0,f)}}function p2(i){const t=[];for(const e of[i,...i.patches])for(let n=0;n<e.nz-1;n=Math.min(n+tr,anStop(e,i,n,1)))for(let s=0;s<e.nx-1;s=Math.min(s+tr,anStop(e,i,s,0))){const r=e===i?i.patches.filter(o=>s<o.i1&&s+tr>o.i0&&n<o.j1&&n+tr>o.j0):[];t.push(f2(e,s,n,i,r))}return t}const aa=10,m2=5,er=4,Ud=3;function la(i){if(Array.isArray(i)){const q=i.map(la),r=new Int16Array(q.reduce((n,p)=>n+p.length,0));let n=0;for(const p of q)r.set(p,n),n+=p.length;return r}const t=atob(i),e=new Uint8Array(t.length);for(let n=0;n<t.length;n++)e[n]=t.charCodeAt(n);return new Int16Array(e.buffer,0,e.length>>1)}async function M2(i){const t=new Uint8Array(i),e=new DataView(i);let n=8,s=0,r=0,o=0,a=0,l=0;const c=[];for(;n<t.length;){const M=e.getUint32(n),m=String.fromCharCode(t[n+4],t[n+5],t[n+6],t[n+7]);if(m==="IHDR")s=e.getUint32(n+8),r=e.getUint32(n+12),o=t[n+16],a=t[n+17],l=t[n+20];else if(m==="IDAT")c.push(t.subarray(n+8,n+8+M));else if(m==="IEND")break;n+=12+M}if(o!==8||a!==2&&a!==6||l)throw new Error("Unsupported terrain image format");const h=a===2?3:4,u=new Blob(c).stream().pipeThrough(new DecompressionStream("deflate")),d=new Uint8Array(await new Response(u).arrayBuffer()),f=s*h,p=new Uint8Array(f*r);for(let M=0;M<r;M++){const m=d[M*(f+1)],g=M*(f+1)+1,v=M*f;for(let x=0;x<f;x++){const y=x>=h?p[v+x-h]:0,_=M>0?p[v-f+x]:0,L=x>=h&&M>0?p[v-f+x-h]:0;let w=d[g+x];if(m===1)w+=y;else if(m===2)w+=_;else if(m===3)w+=y+_>>1;else if(m===4){const S=Math.abs(_-L),T=Math.abs(y-L),E=Math.abs(y+_-2*L);w+=S<=T&&S<=E?y:T<=E?_:L}p[v+x]=w&255}}return{width:s,height:r,channels:h,data:p}}async function g2(i,t,e){const anG=(u,f)=>{const q=u?fetch(u,{signal:e}).then(q=>{if(!q.ok)throw new Error("Could not load the town data");return f(q)}):null;q&&q.catch(()=>{});return q},anX=anG(i.wider,q=>q.json()),anH=anG(i.wider&&i.widerHeight,q=>q.arrayBuffer().then(M2));let[n,s]=await Promise.all([fetch(i.town,{signal:e}).then(h=>{if(!h.ok)throw new Error("Could not load the town data");return h.json()}).then(h=>(t("Streets and buildings"),h)),fetch(i.height,{signal:e}).then(h=>{if(!h.ok)throw new Error("Could not load the terrain");return h.arrayBuffer()}).then(M2).then(h=>(t("Terrain"),h))]);anX&&(anMerge(n,await anX),s=anSet(s,await anH));if(e.aborted)throw e.reason;const{meta:r}=n,o=s.width*s.height,a=new Float32Array(o),l=new Float32Array(o),c=s.channels;for(let h=0;h<o;h++)a[h]=(s.data[h*c]<<8|s.data[h*c+1])/r.heightScale-r.heightOffset,l[h]=s.data[h*c+2]/255;return{town:{...n,houses:la(n.houses),cabins:la(n.cabins),cars:la(n.cars),trees:la(n.trees)},heights:a,exposure:l,...Od({heights:a,exposure:l,meta:r,roads:n.roads,terrainStep:i.terrainStep})}}function anSkateLevel(i,L){const lo=(a,b,d)=>Math.max(0,Math.floor((a-b)/d)),hi=(a,b,d,n)=>Math.min(n-1,Math.ceil((a-b)/d)),a=lo(-242,i.xMin,i.dx),b=hi(-150,i.xMin,i.dx,i.nx),l=lo(-512,i.zMin,i.dz),h=hi(-416,i.zMin,i.dz,i.nz);if(b<=a||h<=l||L.some(o=>a<o.i1&&o.i0<b&&l<o.j1&&o.j0<h))return null;const N=[[-21,9.9],[-19.6,9.3],[-10.85,9.3],[-10.75,12.5],[-5.3,12.5],[-5.1,9.6],[5,9.6],[8.8,11.6],[15.6,9.7],[21.7,6.5],[26.5,6.5]],R=(q,w)=>Math.max(0,Math.min(1,q/w)),K=18.35,n=Math.max(1,Math.round(Math.max(i.dx,i.dz)/1.25)),x0=i.xMin+a*i.dx,z0=i.zMin+l*i.dz,w=(b-a)*n+1,k=(h-l)*n+1,dx=i.dx/n,dz=i.dz/n,y=new Float32Array(w*k);for(let q=0;q<k;q++)for(let p=0;p<w;p++){const x=x0+p*dx,z=z0+q*dz,g=i.baseYAt(x,z);let t=g;if(p&&q&&p<w-1&&q<k-1){const u=(x+183.1)*.9885+(z+443.2)*.1513+8.05,v=(x+183.1)*.1513-(z+443.2)*.9885;const U=(x+182.62)*.98438+(z+481.56)*.17608,V=(z+481.56)*.98438-(x+182.62)*.17608;let up=g;if(V<=20.6){const kw=V>-11&&V<7?R(-34.6-U,1.6):V<=-11?R(-27-U,9)*R(-11-V,3):R(-33-U,4),kn=U<-19.7?R(-19-V,7):R(-21.3-V,1.2);up=K+(g-K)*Math.max(kw,kn,R(U-20.6,2.4));}else if(v>=12.5){const gate=R(-15.5-u,2.5);let e=v>=14.5?Math.min(K,K-.6+.16*(v-14.5)):K-.6-.29*(14.5-v);e+=(K-.1-e)*gate;up=e+(g-e)*Math.max(R(u-10,14),R(-24-u,5));}let e=N[0][1];for(let c=0;c+1<N.length;c++)if(u>N[c][0])e=N[c][1]+(N[c+1][1]-N[c][1])*Math.min(1,(u-N[c][0])/(N[c+1][0]-N[c][0]));const s=Math.max(0,v-e),bank=R(-15.5-u,2.5)*R(u+29,5),soft=Math.min(s,3)*.3+Math.max(0,s-3)*.6+Math.max(0,v-12.55)*.9*R(u+29,5),steep=Math.min(s,1)*.3+Math.max(0,s-1)*.8;t=Math.min(up,16.08+soft+(steep-soft)*bank+Math.max(0,-41-u)*.35+Math.max(0,u-26.5)*.5+Math.max(0,-26-v)*.5);}y[q*w+p]=t;}return{i0:a,i1:b,j0:l,j1:h,xMin:x0,zMin:z0,xMax:i.xMin+b*i.dx,zMax:i.zMin+h*i.dz,nx:w,nz:k,dx,dz,y}}function anCourtLevel(i,L){const lo=(a,b,d)=>Math.max(0,Math.floor((a-b)/d)),hi=(a,b,d,n)=>Math.min(n-1,Math.ceil((a-b)/d));return [[-3796,-3700,1214,1311,0.9537,-0.3007,0.45,[[-3747.75,1262.45,-20,20,-19.4,18.8,25.6]]],[450,552,-1122,-1007,0.9907,0.136,0.35,[[493.35,-1041.95,-34.8,34.8,-20,20.6,25.75],[493.35,-1041.95,-9,17,-27,-19,25.75],[516.8,-1091.2,-20,20,-19.3,20,23.7]]],[4,31,-284,-264.5,1,0,0.35,[[9.5,-273.8,-2.8,3.6,-2.6,2.4,9.86],[17,-268.6,-4.5,6,-1.6,2,9.72]]],[165,303,-210,-121,0.9588,-0.284,0.3,[[212.9,-171.3,-44.1,44.1,-22.9,24.6,4.5],[212.9,-171.3,-11.3,41.5,18.6,30.6,4.5],[212.9,-171.3,-41.7,41.7,-20.8,20.4,4.2],[288.44,-167.05,-8.2,8.2,-6.4,6.4,5.42]]],[-411,-354,-521,-476,0.9937,0.112,0.5,[[-364.44,-493.46,-5.45,5.45,-5.3,5.3,22.68],[-366.09,-507.38,-4.65,4.65,-10.15,10.15,22.72],[-371.43,-501.09,-1.95,1.95,-3.3,3.3,22.72],[-372.72,-499.93,-3.1,3.1,-1.8,1.8,22.72],[-369.37,-496.53,-1.9,1.9,-2,2,22.72],[-388.22,-490.05,-15.5,15.5,-8.25,8.25,23.2]]]].flatMap(([X,E,Z,F,c,s,G,Q])=>{const a=lo(X,i.xMin,i.dx),b=hi(E,i.xMin,i.dx,i.nx),l=lo(Z,i.zMin,i.dz),h=hi(F,i.zMin,i.dz,i.nz);if(b<=a||h<=l||L.some(o=>a<o.i1&&o.i0<b&&l<o.j1&&o.j0<h))return[];const n=Math.max(1,Math.round(Math.max(i.dx,i.dz)/2.5)),x0=i.xMin+a*i.dx,z0=i.zMin+l*i.dz,w=(b-a)*n+1,k=(h-l)*n+1,dx=i.dx/n,dz=i.dz/n,y=new Float32Array(w*k);for(let q=0;q<k;q++)for(let p=0;p<w;p++){const x=x0+p*dx,z=z0+q*dz;let t=i.baseYAt(x,z);if(p&&q&&p<w-1&&q<k-1)for(const[m,o,A,B,C,D,K]of Q){const u=(x-m)*c+(z-o)*s,v=(z-o)*c-(x-m)*s,d=Math.hypot(Math.max(A-u,0,u-B),Math.max(C-v,0,v-D))*G;t=Math.max(K-d,Math.min(K+d,t));}y[q*w+p]=t;}return[{i0:a,i1:b,j0:l,j1:h,xMin:x0,zMin:z0,xMax:i.xMin+b*i.dx,zMax:i.zMin+h*i.dz,nx:w,nz:k,dx,dz,y}];})}/*anCourts*/function Od({heights:i,exposure:t,meta:e,roads:n,terrainStep:s}){const r=new Cd(i,t,e.grid[0],e.grid[1],e.size[0],e.size[1],s,void 0,void 0,e.shift),anQ=(r.an=e,anFine(r,e,s)),o=a2(r,n),a=d2(r),l=a&&o.some(h=>a.i0<h.i1&&h.i0<a.i1&&a.j0<h.j1&&h.j0<a.j1),c=[...a&&!l?[a]:[],...o,...anQ];const anSk=anSkateLevel(r,c);anSk&&c.push(anSk);anCourtLevel(r,c).forEach(o=>c.push(o));return r.patches.push(...c),{surface:r.y,terrainPatches:c,terrainTiles:p2(r)}}const jr=new Map;async function x2(i,t,e,n){var u;const s=JSON.stringify([i.town,i.height]),r=(u=jr.get(s))==null?void 0:u.values().next().value;let o;if(r){n("Streets and buildings"),n("Terrain");const{town:d,heights:f,exposure:p}=r,M={meta:d.meta,roads:d.roads,heights:f,exposure:p,terrainStep:i.terrainStep},m=await t.run({kind:"terrain",source:M},async()=>Od(M),e);o={town:d,heights:f,exposure:p,...m}}else o=await t.run({kind:"world",source:i},()=>g2(i,n,e),e,n);if(e.aborted)throw e.reason;const a=jr.get(s)??new Map,{town:l,heights:c,exposure:h}=o;return a.set(e,{town:l,heights:c,exposure:h}),jr.set(s,a),e.addEventListener("abort",()=>{a.delete(e),!a.size&&jr.get(s)===a&&jr.delete(s)},{once:!0}),o}async function v2(i,t,e,n,s,r){const o=new Set,a=u=>{s.aborted||o.has(u)||(o.add(u),e(o.size/4,u))};e(0,"Fetching map data");const l={town:new URL(i.town,document.baseURI).href,wider:i.wider?new URL(i.wider,document.baseURI).href:void 0,widerHeight:i.widerHeight?new URL(i.widerHeight,document.baseURI).href:void 0,height:new URL(i.height,document.baseURI).href,terrainStep:t},c=x2(l,n,s,a),h=(r?Promise.resolve(r):Promise.all([i.ground,...i.wings||[]].map((q,k)=>Promise.resolve(globalThis.anGroundPack?.picture(new URL(q,document.baseURI).href,Le)).then(anT=>anT||new dm().loadAsync(q)).catch(e=>{if(!k)throw e;return null}))).then(q=>(q[0].anWings=q.slice(1),q[0]))).then(u=>(a("Ground texture"),u));try{const[u,d]=await Promise.all([c,h]);if(s.aborted)throw s.reason;return r||([d,...d.anWings].forEach(q=>{q&&(q.colorSpace=Be,q.anisotropy=8,q.generateMipmaps=!q.isCompressedTexture,q.minFilter=In)})),a("Building the model"),{...u,ground:d}}catch(u){throw r||h.then(d=>d.dispose(),()=>{}),u}}const Hr=-1617.09,Wr=414.46,Ki=2.6721,Fe=-4.38,yn=1.66,Mn=-11.13,gn=-10.87,$n=-1.98,Cn=10.93,ca=2.72,Lc=4.16,Qi=.24,y2=4.615,Vr=[Fe,Cn,yn,Cn,yn,gn,Mn,gn,Mn,$n,Fe,$n],zd=Math.cos(Ki),Fd=Math.sin(Ki),fs=(i,t)=>Hr+i*zd+t*Fd,ps=(i,t)=>Wr-i*Fd+t*zd;function kd(i,t,e,n){const s=(i+e)/2,r=(t+n)/2;return[fs(s,r),ps(s,r),e-i,n-t,Ki]}const ha=[...kd(Fe,gn,yn,Cn),...kd(Mn,gn,Fe,$n)],nr=P(13222830),w2=P(10262404),Zi=P(14144967),qi=P(6712936),Bd=P(3884352),Gd=P(3887959),S2=P(8217937);function ua(i,t,e,n,s,r){for(let o=e+.32;o<n-.18;o+=.64){const a=o+.036,l=ca+.024,c=Lc+.024,h=Wt(qi,.74);if(t){const[u,d]=s>r?[o,a]:[a,o];i.quad(s,l,d,s,l,u,r,c,u,r,c,d,h)}else{const[u,d]=s>r?[o,a]:[a,o];i.quad(u,l,s,d,l,s,d,c,r,u,c,r,h)}}}function _2(i){const t=Fe-Qi,e=yn+Qi,n=Mn-Qi,s=Cn+Qi,r=gn-Qi,o=$n+Qi,a=(t+e)/2,l=(r+o)/2,c=ca,h=Lc;i.quad(e,c,s,e,c,r,a,h,r,a,h,s,qi),i.quad(t,c,o,t,c,s,a,h,s,a,h,l,Wt(qi,1.07)),i.tri(t,c,r,a,h,l,a,h,r,Wt(qi,1.07)),i.quad(n,c,o,t,c,o,a,h,l,n,h,l,Wt(qi,1.02)),i.quad(t,c,r,n,c,r,n,h,l,a,h,l,Wt(qi,.92)),ua(i,!0,r,s,e,a),ua(i,!0,o,s,t,a),ua(i,!1,n,t,o,l),ua(i,!1,n,t,r,l);for(const[m,g,v,x,y,_]of[[t,c,s,a,h,s],[a,h,s,e,c,s],[e,c,r,a,h,r],[a,h,r,t,c,r],[n,c,r,n,h,l],[n,h,l,n,c,o]])i.quad(m,g-.16,v,x,y-.16,_,x,y,_,m,g,v,Zi);i.box(e-.09,c-.12,r,e+.035,c-.025,s,Zi),i.box(t-.035,c-.12,o,t+.09,c-.025,s,Zi),i.box(n,c-.12,o-.09,t,c-.025,o+.035,Zi),i.box(n,c-.12,r-.035,t,c-.025,r+.09,Zi),i.box(a-.075,h-.037,r,a+.075,h+.028,s,Wt(qi,.78)),i.box(n,h-.037,l-.075,a,h+.028,l+.075,Wt(qi,.78));const u=h-c,d=h-u*Qi/((e-t)/2),f=h-u*Qi/((o-r)/2),p=[Fe,c,yn,c,yn,c+h-d,a,h,Fe,c+h-d],M=(m,g)=>{const v=g?p:[Fe,c+h-d,a,h,yn,c+h-d,yn,c,Fe,c];for(let x=2;x<v.length/2;x++)i.tri(v[0],v[1],m,v[(x-1)*2],v[(x-1)*2+1],m,v[x*2],v[x*2+1],m,nr)};M(Cn,!0),M(gn,!1),i.quad(Mn,c,gn,Mn,c,$n,Mn,c+h-f,$n,Mn,c+h-f,gn,nr),i.tri(Mn,c+h-f,gn,Mn,c+h-f,$n,Mn,h,l,nr);for(let m=Fe+.1;m<yn-.09;m+=.19){const g=h-Math.abs(m-a)*u/((e-t)/2)-.04;i.quad(m,c,Cn+.02,m+.034,c,Cn+.02,m+.034,g,Cn+.02,m,g,Cn+.02,Wt(nr,.75))}}function Tc(i,t,e,n,s,r,o=!1){for(let u=.24;u<r;u+=.17)i.quad(t,u,s+.014,e,u,s+.014,e,u+.019,s+.014,t,u+.019,s+.014,Wt(nr,.67));const a=t+n/2,l=Math.min(n*.29,1.17),c=a-l,h=a+l;i.box(c,.87,s,h,2.17,s+.085,Bd);for(let u=0;u<3;u++){const d=(h-c-.14)/3,f=c+.07+u*d,p=f+d-.034,M=s+.087;i.quad(f,.94,M,p,.94,M,p,2.1,M,f,2.1,M,Wt(Gd,.78+u*.11),.3),i.tri(f,2.03,M+.002,p,1.59,M+.002,p,2.04,M+.002,Wt(Gd,1.14))}if(i.box(c-.045,.84,s,h+.045,.92,s+.15,Zi),i.box(c-.045,2.17,s,h+.045,2.245,s+.12,Zi),o){const u=e-1.42;i.box(u,.04,s,u+1.04,2.22,s+.09,Bd),i.box(u+.065,.1,s+.087,u+.975,2.14,s+.115,S2),i.box(u+.77,.98,s+.11,u+.88,1.035,s+.16,Zi)}}function L2(i,t){const e=(f,p)=>t.yAt(fs(f,p),ps(f,p)),n=[];for(let f=0;f<Vr.length;f+=2)n.push(e(Vr[f],Vr[f+1]));const s=Math.max(...n)+.12,r=(yn-Fe)*(Cn-gn),o=(Fe-Mn)*($n-gn),a=e((Fe+yn)/2,(gn+Cn)/2),l=e((Mn+Fe)/2,(gn+$n)/2),c=(r*a+o*l)/(r+o),h=Math.max(-.18,Math.min(.45,y2-(ca+Lc)/2-(s-c))),u=ca+h;i.frame(Hr,s,Wr,Ki),i.walls(Vr,Math.min(...n)-s-.2,.13,w2),i.walls(Vr,.13,u,nr),i.frame(Hr,s+h,Wr,Ki),_2(i),i.frame(Hr,s,Wr,Ki),Tc(i,Fe,yn,yn-Fe,Cn,u),Tc(i,Mn,Fe,4.2,$n,u,!0);for(const f of[1.3,5.1,8.4])i.frame(fs(Fe,f),s,ps(Fe,f),Ki-Math.PI/2),Tc(i,-1.32,1.32,2.64,0,u);const d=Pe(13);for(const[f,p]of[[-2.94,13.1],[.39,15.7],[-.65,21.4]])for(let M=0;M<5;M++){const m=f+(d()-.5)*.96,g=p+(d()-.5)*1.68,v=.15+d()*.23;i.frame(Hr,e(m,g),Wr,Ki),i.blob(m,v*.64,g,v*1.18,v,v*.84,7,4,P(5134386),P(M%3===0?9671258:7241808));for(let x=0;x<4;x++){const y=(d()-.5)*v,_=(d()-.5)*v;i.tri(m+y-.028,.02,g+_,m+y+.028,.02,g+_,m+y*3.2,v*2.4,g+_*2.7,P(8686162))}}return i.frame(),[[Fe,gn,yn,Cn],[Mn,gn,Fe,$n]].map(([f,p,M,m])=>[fs(f,p),ps(f,p),fs(M,p),ps(M,p),fs(M,m),ps(M,m),fs(f,m),ps(f,m)])}const ms=[-1744.02,317.57,-1733.46,317.97,-1503.52,434.33,-1494.98,439.14,-1405.07,484.77],Ec=[{address:"24",centre:[-1701.99,305.1],roof:[-1694.2,305.76,-1703.13,297.4,-1709.77,304.44,-1700.85,312.79],height:5.56,kind:"house"},{address:"22",centre:[-1686.63,316.01],roof:[-1682.95,322.15,-1679.69,314.17,-1690.31,309.86,-1693.57,317.84],height:4.38,kind:"house"},{address:"22",centre:[-1663.52,295.86],roof:[-1662.91,301.89,-1659.09,291.69,-1664.12,289.82,-1667.95,300.03],height:5.18,kind:"secondary"},{address:"20",centre:[-1668.03,323.5],roof:[-1672.26,328.93,-1664.85,329.6,-1663.8,318.06,-1671.21,317.39],height:4,kind:"house"},{address:"18",centre:[-1645.6,335.06],roof:[-1641.76,340.86,-1638.92,333.05,-1649.45,329.25,-1652.29,337.07],height:4.81,kind:"house"},{address:"16",centre:[-1616,330.48],roof:[-1607.06,329.27,-1620.01,322.43,-1624.94,331.69,-1611.99,338.53],height:5.25,kind:"house"},{address:"14",centre:[-1610.04,351.3],roof:[-1606.74,360.93,-1603.37,352.49,-1608.82,350.34,-1605.21,341.3,-1610.26,339.3,-1617.23,356.78],height:4.26,kind:"house"},{address:"12",centre:[-1594.09,360.99],roof:[-1588.05,358.59,-1595.81,354.74,-1600.13,363.38,-1592.37,367.23],height:4.54,kind:"house"},{address:"10",centre:[-1572.46,363.34],roof:[-1570.76,376.84,-1561.58,355.11,-1574.17,349.83,-1583.35,371.57],height:4.45,kind:"house"},{address:"8",centre:[-1556.72,363.65],roof:[-1551.65,367.39,-1553.74,366.39,-1549.17,356.96,-1557.12,353.13,-1564.8,368.98,-1554.76,373.8],height:4.1,kind:"house"},{address:"8",centre:[-1563.95,372.88],roof:[-1559.23,371.36,-1565.87,368.32,-1568.67,374.4,-1562.03,377.44],height:4.12,kind:"secondary"},{address:"6",centre:[-1542.14,379.99],roof:[-1551.03,382.31,-1537.6,387.31,-1533.69,376.91,-1543.52,373.25,-1544.41,375.62,-1548.01,374.28],height:3.72,kind:"house"},{address:"4",centre:[-1529.85,390.46],roof:[-1531.13,388.55,-1536.03,388.7,-1535.85,394.36,-1524.65,394.02,-1524.91,385.65,-1531.21,385.85],height:6.74,kind:"house"},{address:"2",centre:[-1509.94,392.08],roof:[-1508.19,389.1,-1507.02,386.34,-1512.57,384,-1517.08,394.67,-1505.98,399.33,-1502.64,391.43],height:4.92,kind:"house",levels:2},{address:"2B",centre:[-1425.23,448.85],roof:[-1421.59,460.6,-1412.87,448.89,-1428.87,437.1,-1437.58,448.82],height:4.57,kind:"house"},{address:"29",centre:[-1729.27,353.36],roof:[-1736.21,359.75,-1727.91,362.68,-1722.32,346.97,-1730.63,344.05],height:4.65,kind:"house"},{address:"27",centre:[-1712.78,354.08],roof:[-1705.12,350.56,-1718.27,346.57,-1720.66,354.36,-1716.17,355.72,-1717.37,359.63,-1708.71,362.27],height:4.32,kind:"house"},{address:"25",centre:[-1703.96,376.46],roof:[-1701.67,386.2,-1696.78,369.48,-1706.25,366.73,-1711.14,383.45],height:4.21,kind:"house"},{address:"21",centre:[-1665.11,377.39],roof:[-1672.48,381.63,-1662.53,385.48,-1657.73,373.15,-1667.68,369.3],height:3.36,kind:"house"},{address:"17",centre:[-1639.76,395.04],roof:[-1633.19,393.09,-1642.49,388.78,-1646.33,397,-1637.04,401.31],height:4.86,kind:"house"},{address:"15",centre:[-1626.67,406.68],roof:[-1624.06,415.42,-1618.76,400.01,-1622.61,398.7,-1623.4,400.99,-1630,398.74,-1634.51,411.85],height:4.88,kind:"house",rearGlazing:!0},{address:"15",centre:[-1629.65,418.37],roof:[-1626.59,415.38,-1631.01,414.32,-1632.71,421.36,-1628.29,422.41],height:4.69,kind:"secondary"},{address:"7-9",centre:[-1574.55,442.33],roof:[-1566.73,436.97,-1577.92,433.49,-1582.37,447.69,-1571.18,451.17],height:5.03,kind:"house",rearGlazing:!0},{address:"5",centre:[-1559.58,439.93],roof:[-1565.44,444.23,-1557.3,446.82,-1553.71,435.63,-1561.86,433.04],height:5.7,kind:"house",levels:2,rearEntry:!0},{address:"1B",centre:[-1439.22,491.94],roof:[-1448.73,495.12,-1433.72,500.3,-1429.71,488.76,-1444.72,483.58],height:4.63,kind:"house"},{address:"1A",centre:[-1447.24,505.79],roof:[-1441.04,510.74,-1439.57,503.75,-1453.43,500.84,-1454.91,507.83],height:4.5,kind:"house"}],T2=[[-1671.48,279.2,-1694.63,323.85,-1732.03,304.61,-1732.02,304.47,-1677.56,276.05],[-1676.05,333.48,-1694.63,323.85,-1671.48,279.2,-1652.91,288.83],[-1634.33,298.46,-1657.48,343.11,-1676.05,333.48,-1652.91,288.83],[-1638.9,352.74,-1657.48,343.11,-1634.33,298.46,-1615.75,308.1],[-1620.32,362.39,-1638.9,352.74,-1615.75,308.1,-1597.17,317.73,-1608.51,339.6],[-1608.94,368.28,-1620.32,362.39,-1608.51,339.6,-1597.17,317.73,-1581.39,325.91,-1604.53,370.57],[-1598.06,347.27,-1598.91,344.58,-1608.51,339.6,-1597.17,317.73,-1581.39,325.91,-1604.53,370.57,-1608.94,368.28],[-1565.96,333.91,-1589.12,378.55,-1604.53,370.57,-1581.39,325.91],[-1573.84,386.48,-1589.12,378.55,-1565.96,333.91,-1550.68,341.84],[-1535.11,349.91,-1558.27,394.55,-1573.21,386.8,-1573.84,386.48,-1550.68,341.84,-1550.2,342.09],[-1519.68,357.91,-1542.85,402.55,-1558.27,394.55,-1535.11,349.91],[-1527.42,410.56,-1542.85,402.55,-1519.68,357.91,-1504.26,365.92],[-1478.83,379.11,-1510.34,419.41,-1527.42,410.56,-1504.26,365.92],[-1401.78,446.35,-1415.18,468.77,-1442.29,454.72,-1422.86,429.87],[-1714.99,335.99,-1725.28,382.16,-1741.12,373.95,-1735.19,328.74,-1732.09,327.12],[-1713.88,388.08,-1725.28,382.16,-1714.99,335.99,-1697.74,344.94],[-1675.21,356.62,-1696.27,397.21,-1713.88,388.08,-1697.74,344.94],[-1661.66,363.65,-1648.12,370.68,-1669.17,411.27,-1682.72,404.25],[-1648.12,370.68,-1634.59,377.7,-1655.65,418.29,-1669.17,411.27],[-1621.06,384.71,-1642.12,425.3,-1655.65,418.29,-1634.59,377.7],[-1628.59,432.32,-1642.12,425.3,-1621.06,384.71,-1607.54,391.73],[-1594.01,398.75,-1615.07,439.34,-1628.59,432.32,-1607.54,391.73],[-1588.01,453.37,-1601.54,446.36,-1580.48,405.76,-1566.96,412.78,-1553.43,419.79,-1574.48,460.39],[-1574.48,460.39,-1553.43,419.79,-1539.9,426.81,-1546.92,440.34,-1553.93,453.87,-1560.95,467.4],[-1424.09,490.19,-1427.85,502.63,-1464.32,491.61,-1457.62,469.43,-1425.92,485.87],[-1427.85,502.63,-1432.34,517.51,-1468.82,506.5,-1464.32,491.61]],ir=[["23",[-1683.5,379.63,11,25,2.6798],1,2,15789800,15000798,"","t"],["2 Ebor (outbuilding)",[-1540.1,440.05,7.53,5.25,2.5613],1,0,14078146,11313563,"","s"],["2 Ebor",[-1526.07,445.23,16.31,7.93,2.7377],1,0,13617336,9211790,"","o"]],E2=[...Ec.filter(i=>i.kind==="house").map(i=>i.centre),[ha[0],ha[1]],[ir[0][1][0],ir[0][1][1]],[ir[2][1][0],ir[2][1][1]]],jd=[-1592.2,410.8],C2=-1744,b2=-1495;function Hd(i,t,[e,n,s,r]){const o=s-e,a=r-n,l=Math.max(0,Math.min(1,((i-e)*o+(t-n)*a)/(o*o+a*a||1)));return[e+o*l,n+a*l]}function Cc(i,t,e){const[n,s]=Hd(i,t,e);return Math.hypot(i-n,t-s)}function A2(i,t){let e=[ms[0],ms[1]];for(let n=0;n+3<ms.length;n+=2){const s=Hd(i,t,[ms[n],ms[n+1],ms[n+2],ms[n+3]]);Math.hypot(i-s[0],t-s[1])<Math.hypot(i-e[0],t-e[1])&&(e=s)}return e}function Wd(i){const t=i.filter((n,s)=>s%2===0),e=i.filter((n,s)=>s%2===1);return{poly:i,minX:Math.min(...t),maxX:Math.max(...t),minZ:Math.min(...e),maxZ:Math.max(...e)}}function Vd({poly:i,minX:t,maxX:e,minZ:n,maxZ:s},r,o,a){if(r<t-a||r>e+a||o<n-a||o>s+a)return!1;let l=!1;for(let c=0,h=i.length-2;c<i.length;h=c,c+=2){const u=i[c],d=i[c+1],f=i[h],p=i[h+1];if(a>0&&Cc(r,o,[u,d,f,p])<a)return!0;d>o!=p>o&&r<u+(f-u)*(o-d)/(p-d)&&(l=!l)}return l}const D2=T2.map(Wd),N2=Ec.map(i=>Wd(i.roof));function Yd(i,t,e=0){return N2.some(n=>Vd(n,i,t,e))}const Xd=new WeakMap;function Kd(i){const t=Xd.get(i);if(t)return t;const e=[],n=[];for(const[r,,,,o,a]of i.roads)if(!(r>4))for(let l=0;l+3<a.length;l+=2){const c=[a[l]/10,a[l+1]/10,a[l+2]/10,a[l+3]/10];if(Math.max(c[0],c[2])<-1864||Math.min(c[0],c[2])>-1375||Math.max(c[1],c[3])<197.6||Math.min(c[1],c[3])>559.1)continue;const h=(c[0]+c[2])/2;(i.names[o]==="Norman Road"&&h>=C2-1&&h<=b2+1?e:n).push(c)}const s=(r,o)=>{if(r<-1790||r>-1355||o<270||o>535)return!1;if(D2.some(l=>Vd(l,r,o,0)))return!0;if(Math.hypot(r-jd[0],o-jd[1])<24)return!1;const a=Math.min(...e.map(l=>Cc(r,o,l)));return a<=45&&n.every(l=>a<Cc(r,o,l))};return Xd.set(i,s),s}const R2=[ha,...ir.map(i=>i[1])];function I2(i,t,e=1.5){if(Yd(i,t,e))return!0;for(const n of R2)for(let s=0;s<n.length;s+=5){const[r,o,a,l,c]=n.slice(s,s+5),h=i-r,u=t-o;if(h*h+u*u>400)continue;const d=Math.cos(c),f=Math.sin(c),p=h*d-u*f,M=h*f+u*d;if(Math.abs(p)<a/2+e&&Math.abs(M)<l/2+e)return!0}return!1}const Qd=[{wall:13223346,roof:5660254,trim:15724260,boards:"horizontal"},{wall:10319973,roof:11908007,trim:15130317,boards:"horizontal"},{wall:12830396,roof:5330260,trim:15789797,boards:"vertical"},{wall:10849655,roof:7761508,trim:15656920,boards:"horizontal"},{wall:14866372,roof:5593957,trim:5988437,boards:"vertical"},{wall:11450284,roof:12040624,trim:15855074,boards:"horizontal"}],Zd=P(4278855),qd=P(3427669),P2=P(7561807),U2=P(9538691),O2=P(11183254);function Ni([i,t],[e,n,s]){return i*e+t*n+s}function bc(i,t){const e=[];for(let n=0;n<i.length;n++){const s=i[n],r=i[(n+1)%i.length],o=Ni(s,t),a=Ni(r,t);if(o<=0&&e.push(s),o<0&&a>0||o>0&&a<0){const l=o/(o-a);e.push([s[0]+(r[0]-s[0])*l,s[1]+(r[1]-s[1])*l])}}return e}function Jd(i,t,e,n,s=0){for(let r=1;r+1<t.length;r++){const o=t[0],a=t[r],l=t[r+1],c=(a[0]-o[0])*(l[1]-o[1])-(a[1]-o[1])*(l[0]-o[0]);if(Math.abs(c)<5e-5)continue;const[h,u]=c>0?[l,a]:[a,l];i.tri(o[0],Ni(o,e)+s,o[1],h[0],Ni(h,e)+s,h[1],u[0],Ni(u,e)+s,u[1],n)}}function z2(i,t){const e=i.map(([r,o])=>new Rt(r,o)),n=Qn.triangulateShape(e,[]),s=[];for(const[r,o]of t.entries())for(const a of n){let l=a.map(c=>i[c]);for(const c of t)c!==o&&(l=bc(l,[o[0]-c[0],o[1]-c[1],o[2]-c[2]]));l.length>=3&&s.push({points:l,plane:o,slope:r})}return s}function F2(i,t,e){let n=0,s=0;for(const{points:[r,...o],plane:a}of i)for(let l=1;l<o.length;l++){const c=o[l-1],h=o[l],u=Math.abs((c[0]-r[0])*(h[1]-r[1])-(c[1]-r[1])*(h[0]-r[0])),d=(r[0]+c[0]+h[0])/3,f=(r[1]+c[1]+h[1])/3;n+=u,s+=u*(e+Ni([d,f],a)-t(d,f))}return n>0?s/n:0}function k2(i,t,e,n,s){for(const{points:r,plane:o,slope:a}of t){const l=Wt(n,1-a*.042);if(Jd(i,r,o,l,e),!s)continue;const c=Math.abs(o[0])>Math.abs(o[1])?1:0,h=Math.min(...r.map(d=>d[c])),u=Math.max(...r.map(d=>d[c]));for(let d=Math.ceil(h/.74)*.74;d<u;d+=.74){const f=c===0?[-1,0,d]:[0,-1,d],p=c===0?[1,0,-d-.035]:[0,1,-d-.035];Jd(i,bc(bc(r,f),p),o,Wt(l,.76),e+.021)}}}function B2(i,t,e,n,s,r){i.box(t,n,.015,e,s,.11,r),i.box(t+.045,n+.045,.09,e-.045,s-.045,.145,Zd);const o=(t+e)/2;for(const[a,l,c]of[[t+.092,o-.025,1],[o+.025,e-.092,.79]]){const h=n+.09,u=s-.09;i.quad(a,h,.148,l,h,.148,l,u,.148,a,u,.148,Wt(qd,c),.28),i.tri(a,u-.035,.15,l,u-.4,.15,l,u-.035,.15,Wt(qd,c*1.2))}i.box(t-.06,n-.045,.01,e+.06,n+.02,.2,r)}function G2(i,t){const a=l=>[t(i-.65,l),t(i,l),t(i+.65,l)];for(let l=1;l<=3;l++){const c=.4+(l-1)*.28,h=Math.max(0,.05-Math.min(...a(c)))/l;if(h>.18)continue;const u=[];for(let d=0;d<l;d++){const f=d===0?.01:.4+(d-1)*.28,p=.4+d*.28,M=.05-h*d,m=[...a(f),...a((f+p)/2),...a(p)],g=Math.min(...m);if(Math.max(...m)>M+.015||M-g>.54)break;u.push({back:f,front:p,top:M,bottom:g-.06})}if(u.length===l)return u}}function j2(i,t,e,n,s,r,o,a,l,c){if(t<1.5)return;if(a){const d=Wt(s,.72);if(o==="vertical")for(let f=.19;f<t-.08;f+=.23)i.quad(f,.17,.017,f+.023,.17,.017,f+.023,e-.1,.017,f,e-.1,.017,d);else for(let f=.26;f<e-.05;f+=.18)i.quad(.035,f,.017,t-.035,f,.017,t-.035,f+.018,.017,.035,f+.018,.017,d);i.box(0,-.02,.005,.1,e-.08,.072,r),i.box(t-.1,-.02,.005,t,e-.08,.072,r)}const h=Math.max(1,Math.min(4,Math.floor(t/2.75))),u=c&&t>2.65?G2(t*(h-.5)/h,c):void 0;for(let d=0;d<n;d++)for(let f=0;f<h;f++){const p=t*(f+.5)/h,M=2.65*d;if(u&&d===0&&f===h-1){i.box(p-.55,.02,.015,p+.55,2.18,.14,r),i.box(p-.46,.05,.13,p+.46,2.1,.17,P2),i.box(p+.27,.97,.16,p+.38,1.03,.208,Zd);for(const m of u)i.box(p-.65,m.bottom,m.back,p+.65,m.top,m.front,O2);i.box(p-.68,2.21,0,p+.68,2.29,.48,r)}else{const m=l?Math.min(1.45,t/h*.42):Math.min(.89,t/h*.3);B2(i,p-m,p+m,M+(l?.34:.86),Math.min(e-.18,M+2.1),r)}}}function H2(i,t,e,n,s,r){const o=[];for(let at=0;at<e.roof.length;at+=2)o.push([e.roof[at],e.roof[at+1]]);const a=e.centre[0],l=e.centre[1],c=Math.round(a*337+l*191)>>>0,h=Pe(c),u=Qd[Math.floor(h()*Qd.length)],d=P(u.wall),f=P(u.trim),p=P(u.roof),M=e.kind==="house",m=o.map(([at,xt])=>t.yAt(at,xt)),g=Math.max(t.yAt(a,l),...m)+.08,v=Gr(n)>0,x=o.map((at,xt)=>{const wt=(xt+1)%o.length,St=v?wt:xt,kt=v?xt:wt,Vt=n[St*2],de=n[St*2+1],Ut=n[kt*2]-Vt,Qt=n[kt*2+1]-de,Me=Math.hypot(Ut,Qt),fe=Math.atan2(-Qt,Ut),he=s-(Vt+Ut/2),Ee=r-(de+Qt/2),Y=(he*Math.sin(fe)+Ee*Math.cos(fe))/Math.max(1,Math.hypot(he,Ee));return{x:Vt,z:de,dx:Ut,dz:Qt,heading:fe,length:Me,facing:Y,i:xt}}),y=x.reduce((at,xt)=>{const wt=St=>St.facing*Math.min(5,St.length);return wt(xt)>wt(at)?xt:at}),L=x.reduce((at,xt)=>xt.length>at.length?xt:at).heading,w=Math.cos(L),S=Math.sin(L),T=o.map(([at,xt])=>[(at-a)*w-(xt-l)*S,(at-a)*S+(xt-l)*w]),E=Math.min(...T.map(at=>at[1])),C=Math.max(...T.map(at=>at[1])),N=Math.min(...T.map(at=>at[0])),R=Math.max(...T.map(at=>at[0])),A=Math.max(1,Math.min(R-N,C-E)),U=M?.78+h()*.75:.38,z=U*2/A,G=[[0,z,-z*E],[0,-z,z*C]],B=h(),F=!M||B<.22?[[0,U/(C-E||1),-U*E/(C-E||1)]]:B<.67?G:[...G,[z,0,-z*N],[-z,0,z*R]],Z=z2(T,F),$=F2(Z,(at,xt)=>t.yAt(a+at*w+xt*S,l-at*S+xt*w),g),V=e.height===null?M?2.72:2.38:e.height-$-.16,q=e.levels??(M&&V>=4.55?2:1),tt=Math.max(M?q===2?4.6:2.45:2.2,Math.min(M?q===2?5.9:4.45:4.3,V)),J=tt+.16;i.frame(0,g,0),i.walls(n,Math.min(...m)-g-.28,.13,U2),i.walls(n,.13,tt,d),i.frame(a,g,l,L),k2(i,Z,J,p,M);const W=at=>J+Math.min(...F.map(xt=>Ni(at,xt))),rt=(at,xt)=>[(at-a)*w-(xt-l)*S,(at-a)*S+(xt-l)*w];for(const at of x){if(at.length<.06)continue;const{x:xt,z:wt,dx:St,dz:kt,length:Vt,heading:de}=at,Ut=rt(xt,wt),Qt=rt(xt+St,wt+kt),Me=F.map(Y=>Ni(Ut,Y)),fe=F.map(Y=>Ni(Qt,Y)),he=[0,1];for(let Y=0;Y<F.length;Y++)for(let ge=Y+1;ge<F.length;ge++){const jt=Me[Y]-Me[ge],qt=fe[Y]-fe[ge];jt*qt<0&&he.push(jt/(jt-qt))}he.sort((Y,ge)=>Y-ge),i.frame(xt,g,wt,de);const Ee=Y=>J+Math.min(...F.map((ge,jt)=>Me[jt]+(fe[jt]-Me[jt])*Y));for(let Y=1;Y<he.length;Y++){const ge=he[Y-1],jt=he[Y];i.quad(ge*Vt,tt-.006,0,jt*Vt,tt-.006,0,jt*Vt,Ee(jt),0,ge*Vt,Ee(ge),0,d)}if(M&&(at.facing>.25||at.length>4.5)){const Y=at.i===y.i&&!e.rearEntry?(jt,qt)=>t.yAt(i.wx(jt,qt),i.wz(jt,qt))-g:void 0,ge=!!e.rearGlazing&&at.facing<-.65;j2(i,Vt,tt,q,d,f,u.boards,at.facing>.2,ge,Y)}}i.frame(a,g,l,L);const mt=Gr(e.roof)<0;for(let at=0;at<T.length;at++){const xt=(at+1)%T.length,wt=T[mt?at:xt],St=T[mt?xt:at],kt=W(wt),Vt=W(St);i.quad(wt[0],kt-.145,wt[1],St[0],Vt-.145,St[1],St[0],Vt,St[1],wt[0],kt,wt[1],f)}i.frame()}function di(i,t,e,n,s){return[i.wx(t,e),i.wz(t,e),i.wx(n,e),i.wz(n,e),i.wx(n,s),i.wz(n,s),i.wx(t,s),i.wz(t,s)]}function fi(i,t,e,n,s,r,o,a){i.box(e-s,r,n-s,e+s,o,n+s,a,null),t==null||t.circles.push([i.wx(e,n),i.wz(e,n),s*Math.SQRT2])}const da=[15921126,15261640,13619920,11120043,12110550,11845800,14272936,5988452,11036494,14205088,15327150,16448250].map(P),Ji=[15000277,12435386,8948618,4934726,3487290,6957594,8160360,3555666,11888447,11644323].map(P),en=P(3163994),Yr=[7031348,3098712,9056042,15658730,4151878].map(P),sr=P(9138002),bn=P(16053230),fa=P(12171184),pa=P(1846090),$d=[15327951,3099196,2504783,8007210,3816770,13214282,5209226].map(P);function Ac(i,t,e,n,s,r){const o=Wt(r,.9);if(t>=e){const a=t-e;i.quad(-t,n,e,t,n,e,a,n+s,0,-a,n+s,0,r),i.quad(t,n,-e,-t,n,-e,-a,n+s,0,a,n+s,0,r),i.tri(t,n,e,t,n,-e,a,n+s,0,o),i.tri(-t,n,-e,-t,n,e,-a,n+s,0,o)}else{const a=e-t;i.quad(t,n,e,t,n,-e,0,n+s,-a,0,n+s,a,r),i.quad(-t,n,-e,-t,n,e,0,n+s,a,0,n+s,-a,r),i.tri(-t,n,e,t,n,e,0,n+s,a,o),i.tri(t,n,-e,-t,n,-e,0,n+s,-a,o)}}function Ms(i,t,e,n,s,r,o,a){const l=t/2,c=e/2;if(t>=e){const u=c*s;return i.quad(-l-r,n-r*s,c+r,l+r,n-r*s,c+r,l+r,n+u,0,-l-r,n+u,0,o),i.quad(l+r,n-r*s,-c-r,-l-r,n-r*s,-c-r,-l-r,n+u,0,l+r,n+u,0,o),i.tri(l,n,c,l,n,-c,l,n+u,0,a),i.tri(-l,n,-c,-l,n,c,-l,n+u,0,a),u}const h=l*s;return i.quad(l+r,n-r*s,c+r,l+r,n-r*s,-c-r,0,n+h,-c-r,0,n+h,c+r,o),i.quad(-l-r,n-r*s,-c-r,-l-r,n-r*s,c+r,0,n+h,c+r,0,n+h,-c-r,o),i.tri(-l,n,c,l,n,c,0,n+h,c,a),i.tri(l,n,-c,-l,n,-c,0,n+h,-c,a),h}function Xr(i,t,e,n,s,r,o,a,l){const c=t/2,h=e/2,u=n+s,d=n+r,f=(u-d)/e;i.quad(-c-o,u+o*f,h+o,c+o,u+o*f,h+o,c+o,d-o*f,-h-o,-c-o,d-o*f,-h-o,a),i.quad(-c,n,h,c,n,h,c,u,h,-c,u,h,l),i.quad(c,n,h,c,n,-h,c,d,-h,c,u,h,l),i.quad(-c,n,-h,-c,n,h,-c,u,h,-c,d,-h,l),i.quad(c,n,-h,-c,n,-h,-c,d,-h,c,d,-h,l)}const dn=.05;function Fn(i,t,e,n,s,r,o,a=0){const l=t/2+dn;i.quad(e,s,l,n,s,l,n,r,l,e,r,l,o,a)}function tf(i,t,e,n,s,r,o,a=0){const l=-t/2-dn;i.quad(n,s,l,e,s,l,e,r,l,n,r,l,o,a)}function Dc(i,t,e,n,s,r,o,a=0){const l=t/2+dn;i.quad(l,s,n,l,s,e,l,r,e,l,r,n,o,a)}function Nc(i,t,e,n,s,r,o,a=0){const l=-t/2-dn;i.quad(l,s,e,l,s,n,l,r,n,l,r,e,o,a)}function ma(i,t,e,n){let s=1/0,r=-1/0;for(const[o,a]of[[-e,-n],[e,-n],[e,n],[-e,n],[0,0]]){const l=i.yAt(t.wx(o,a),t.wz(o,a));l<s&&(s=l),l>r&&(r=l)}return{lo:s,hi:r,mid:i.yAt(t.wx(0,0),t.wz(0,0))}}function W2(i,t,e,n,s,r,o,a,l,c,h,u,d){i.frame(e,0,n,o);const f=ma(t,i,s/2,r/2),p=f.mid+.05;i.frame(e,p,n,o);const M=da[c%da.length],m=Ji[h%Ji.length],g=a===2?5.5:2.85,v=s/2,x=r/2,y=Wt(M,.7);i.box(-v,f.lo-p-.3,-x,v,0,x,y,null),i.box(-v,0,-x,v,g,x,M,l===3?Wt(m,1):null),d.polygons.push(di(i,-v,-x,v,x));let _=g;if(l===0){const T=Math.min(v,x)+.5;Ac(i,v+.5,x+.5,g,T*.44,m),_=g+T*.44}else l===1?_=g+Ms(i,s,r,g,.5,.4,m,M):l===2?(Xr(i,s,r,g,1.35,.25,.5,m,M),Fn(i,r,-v+.5,v-.5,g+.25,g+1.05,en,u()<.5?1:0),_=g+1.4):(i.box(-v-.15,g,-x-.15,v+.15,g+.3,x+.15,Wt(M,.92),m),_=g+.3);const L=Yr[Math.floor(u()*Yr.length)];for(let S=0;S<a;S++){const T=S*2.75+.85,E=T+1.3,C=Math.max(2,Math.floor(s/3.2)),N=S===0?Math.floor(u()*C):-1;for(let U=0;U<C;U++){const z=-v+(U+.5)/C*s;U===N?Fn(i,r,z-.5,z+.5,0,2.1,L):Fn(i,r,z-.85,z+.85,T,E,en,u()<.55?1:0)}const R=Math.max(1,Math.floor(s/3.8));for(let U=0;U<R;U++){const z=-v+(U+.5)/R*s;tf(i,r,z-.75,z+.75,T,E,en,u()<.5?1:0)}const A=Math.max(1,Math.floor(r/4.2));for(let U=0;U<A;U++){const z=-x+(U+.5)/A*r;Dc(i,s,z-.7,z+.7,T,E,en,u()<.45?1:0),Nc(i,s,z-.7,z+.7,T,E,en,u()<.45?1:0)}}const w=u();if(a===1&&w<.36){const S=v*(.6+u()*.4),T=1.9;anDeck(i,t,-S,S,x,x+T,sr),i.quad(-S-.2,2.3,x+T+.2,S+.2,2.3,x+T+.2,S+.2,2.7,x,-S-.2,2.7,x,Wt(m,.93));const E=Math.max(2,Math.round(S*2/3));for(let C=0;C<=E;C++){const N=-S+C/E*S*2;fi(i,d,N,x+T-.08,.06,0,2.32,bn)}}else if(a===2&&w<.5){const S=v*(.55+u()*.45),T=2;i.box(-S,2.62,x,S,2.78,x+T,fa,sr,Wt(fa,.8));const E=u()<.5?P(10469580):bn;i.box(-S,2.78,x+T-.05,S,3.75,x+T,E,null),i.box(-S,2.78,x,-S+.05,3.75,x+T,E,null),i.box(S-.05,2.78,x,S,3.75,x+T,E,null);for(const C of[-S+.1,S-.1])fi(i,d,C,x+T-.12,.08,0,2.62,bn);u()<.5&&i.quad(-S-.2,5.05,x+T+.2,S+.2,5.05,x+T+.2,S+.2,5.4,x,-S-.2,5.4,x,Wt(m,.93))}if(u()<.1&&l<=1){const S=(u()-.5)*v,T=(u()-.5)*x*.6;i.box(S-.32,g,T-.32,S+.32,_+.55,T+.32,P(10116936))}if(u()<.24&&l<=1&&V2(i,s,r,g,o,l,u),u()<.15){const S=(u()<.5?-1:1)*(v+1.25),T=-x+1.3;i.cyl(S,f.hi-p,T,1.05,1.05,2.1,8,u()<.5?P(9347975):P(12370625),P(11120814)),d.circles.push([i.wx(S,T),i.wz(S,T),1.05])}}function V2(i,t,e,n,s,r,o){const a=t/2,l=e/2,c=r===0?.5:.4,h=.22,u=.74,d=.09;if(t>=e){const f=l+c,p=r===0?f*.44:l*.5*(1+c/l),M=r===0?n:n-c*.5,m=Math.max(1.4,(r===0?a-l:a)*.7)*(.6+o()*.4),g=Math.cos(s)<0,v=g?1:-1,x=v*f*(1-h),y=v*f*(1-u),_=M+p*h+d,L=M+p*u+d;g?i.quad(-m,_,x,m,_,x,m,L,y,-m,L,y,pa):i.quad(m,_,x,-m,_,x,-m,L,y,m,L,y,pa)}else{const f=a+c,p=r===0?f*.44:a*.5*(1+c/a),M=r===0?n:n-c*.5,m=Math.max(1.4,(r===0?l-a:l)*.7)*(.6+o()*.4),g=Math.sin(s)>0,v=g?1:-1,x=v*f*(1-h),y=v*f*(1-u),_=M+p*h+d,L=M+p*u+d;g?i.quad(x,_,m,x,_,-m,y,L,-m,y,L,m,pa):i.quad(x,_,-m,x,_,m,y,L,m,y,L,-m,pa)}}const Y2=P(9075302);function X2(i,t,e,n,s){const[,r,o,a,l,c,h]=e;let u=1/0,d=NaN;for(let p=0;p<r.length;p+=5){const[M,m,g,v,x]=r.slice(p,p+5);i.frame(M,0,m,x);const y=di(i,-g/2,-v/2,g/2,v/2);n.push(y),s.polygons.push(y);const _=ma(t,i,g/2,v/2);u=Math.min(u,_.lo),p===0&&(d=_.mid)}const f=d+.05;for(let p=0;p<r.length;p+=5)K2(i,f,u,r.slice(p,p+5),o,a,l,c,p===0?h:"",p===0,s,t)}/*anDecks1*/function anDeck(b,f,l,r,n,o,t){let h=-9;const c=Math.ceil((r-l)/.5);for(let i=0;i<=c;i++)for(let j=0;j<=4;j++){const x=l+(r-l)*i/c,z=n+(o-n)*j/4;h=Math.max(h,f.yAt(b.wx(x,z),b.wz(x,z))-(b.oy||0))}if(h>.67)return;b.box(l,-.12,n,r,Math.max(.02,h+.04),o,t)}function K2(i,t,e,[n,s,r,o,a],l,c,h,u,d,f,p,$hf){const M=Pe(Math.round(n*31+s*17)>>>0);i.frame(n,t,s,a);const m=P(h),g=P(u),v=l===2?5.5:2.85,x=r/2,y=o/2;if(i.box(-x,e-t-.3,-y,x,0,y,Wt(m,.7),null),i.box(-x,0,-y,x,v,y,m,c===3?g:null),c===0){const T=Math.min(x,y)+.5;Ac(i,x+.5,y+.5,v,T*.44,g)}else c===1?Ms(i,r,o,v,.5,.4,g,m):c===2?Xr(i,r,o,v,1.1,.2,.5,g,m):i.box(-x-.15,v,-y-.15,x+.15,v+.3,y+.15,Wt(m,.92),g);if(r<5||o<3)return;const _=d.includes("g")?Math.min(4.8,r*.42):0;_&&Fn(i,o,x-.4-_,x-.4,0,2.2,Y2);const L=-x,w=x-(_?_+.8:0);for(let S=0;S<l;S++){const T=S*2.75+.85,E=T+1.3,C=Math.max(2,Math.floor((w-L)/3.2));for(let A=0;A<C;A++){const U=L+(A+.5)/C*(w-L);f&&S===0&&A===C-1?Fn(i,o,U-.5,U+.5,0,2.1,Yr[0]):Fn(i,o,U-.85,U+.85,T,E,en,M()<.5?1:0)}const N=Math.max(1,Math.floor(r/3.8));for(let A=0;A<N;A++){const U=-x+(A+.5)/N*r;tf(i,o,U-.75,U+.75,T,E,en,M()<.5?1:0)}const R=Math.max(1,Math.floor(o/4.2));for(let A=0;A<R;A++){const U=-y+(A+.5)/R*o;Dc(i,r,U-.7,U+.7,T,E,en,M()<.45?1:0),Nc(i,r,U-.7,U+.7,T,E,en,M()<.45?1:0)}}if(d.includes("v")){const S=Math.min(x-.3,(w-L)/2),T=(L+w)/2,E=2.2;anDeck(i,$hf,T-S,T+S,y,y+E,sr),i.quad(T-S-.2,2.3,y+E+.2,T+S+.2,2.3,y+E+.2,T+S+.2,2.7,y,T-S-.2,2.7,y,Wt(g,.93));const C=Math.max(2,Math.round(S*2/3));for(let N=0;N<=C;N++){const R=T-S+N/C*S*2;fi(i,p,R,y+E-.08,.06,0,2.32,bn)}}if(d.includes("b")&&l===2){const S=x*.8,T=1.8;i.box(-S,2.62,y,S,2.78,y+T,fa,sr,Wt(fa,.8)),i.box(-S,2.78,y+T-.05,S,3.75,y+T,bn,null),i.box(-S,2.78,y,-S+.05,3.75,y+T,bn,null),i.box(S-.05,2.78,y,S,3.75,y+T,bn,null);for(const E of[-S+.1,S-.1])fi(i,p,E,y+T-.12,.08,0,2.62,bn)}}function Q2(i,t,e,n,s,r,o,a,l,c,h){i.frame(e,0,n,o);const u=ma(t,i,s/2,r/2);i.frame(e,u.hi+.05,n,o);const d=[P(14275778),P(9083526),P(12041145),P(7305842)][l%4],f=Ji[c%Ji.length],p=2.4,M=s/2,m=r/2;i.box(-M,u.lo-u.hi-.3,-m,M,p,m,d,null),h.polygons.push(di(i,-M,-m,M,m)),a===1?Ms(i,s,r,p,.32,.2,f,d):Xr(i,s,r,p,.6,.1,.2,f,d),Fn(i,r,-M*.72,M*.72,0,2.05,Wt(d,1.12))}const Ma=[14243375,3112880,6266970,14725690,9134e3,4170656,14252591,4878261].map(P);function Z2(i,t,e,n,s,r,o,a,l){const c={0:[8,4.2],1:[6.4,4.8],2:[3.6,3.6],3:[10.5,7.5]},[h,u]=c[r];i.frame(e,0,n,s);const d=ma(t,i,h/2,u/2);i.frame(e,d.hi+.05,n,s);const f=d.lo-d.hi-.3;if(r===0){const p=[P(15129798),P(12175305),P(13219994),P(10465434)][o%4],M=Ji[(o*3+1)%Ji.length];i.box(-4,f,-2.1,4,.35,2.1,Wt(p,.6),null),i.box(-4,.35,-2.1,4,2.75,2.1,p,null),l.polygons.push(di(i,-4,-2.1,4,2.1)),Ms(i,8,4.2,2.75,.42,.35,M,p),i.box(-3.2,.2,2.1,1.2,.35,3.7,sr),i.box(-3.2,.35,3.62,1.2,1.25,3.7,bn,null),l.polygons.push(di(i,-3.2,3.62,1.2,3.7)),Fn(i,4.2,-2.8,-1.2,1.2,2.3,en,a()<.5?1:0),Fn(i,4.2,-.4,.5,.35,2.4,Yr[o%Yr.length]),Fn(i,4.2,1.4,3.2,1.2,2.3,en,a()<.5?1:0)}else if(r===1){const p=Ma[o%Ma.length];i.box(-2.9,.45,-2.3,2.9,2.55,-.1,bn,P(15263972),P(9079432)),i.box(-2.92,1.05,-2.32,2.92,1.3,-.08,p,null),i.box(-1.4,0,-2.2,-.8,.5,-.2,P(2763308)),i.box(.8,0,-2.2,1.4,.5,-.2,P(2763308)),Fn(i,-.2,-2.2,-1,1.45,2.15,en,a()<.4?1:0),i.box(-2.6,0,-.1,2.6,2,2.3,qs(p,bn,.72),null),l.polygons.push(di(i,-2.9,-2.3,2.9,-.1),di(i,-2.6,-.1,2.6,2.3)),i.quad(-2.7,2,2.4,2.7,2,2.4,2.7,2.5,-.1,-2.7,2.5,-.1,qs(p,bn,.55))}else if(r===2){const p=Ma[o%Ma.length],M=1.75,m=6,g=[];i.blob(0,0,0,M,1.55,M,m,4,Wt(p,.85),p);for(let v=0;v<m;v++){const x=v/m*Math.PI*2,y=M*Math.cos(x),_=M*Math.sin(x);g.push(i.wx(y,_),i.wz(y,_))}l.polygons.push(g)}else{const p=P(14209732),M=P(5922659);i.box(-5.25,f,-3.75,5.25,3,3.75,p,null),l.polygons.push(di(i,-5.25,-3.75,5.25,3.75)),Xr(i,10.5,7.5,3,1.5,.2,.7,M,P(9072466)),Fn(i,7.5,-4.4,4.4,.3,2.6,en,a()<.6?1:0),i.box(-5.25,.05,3.75,5.25,.25,6.2,sr),Dc(i,10.5,-2,2,.9,2.3,en,a()<.5?1:0),Nc(i,10.5,-2,2,.9,2.3,en,a()<.5?1:0)}}function q2(i){const t=i.length/2;let e={cx:0,cz:0,w:0,d:0,heading:0,area:1/0};for(let n=0;n<t;n++){const s=(n+1)%t;let r=i[s*2]-i[n*2],o=i[s*2+1]-i[n*2+1];const a=Math.hypot(r,o);if(a<.5)continue;r/=a,o/=a;let l=1/0,c=-1/0,h=1/0,u=-1/0;for(let f=0;f<t;f++){const p=i[f*2],M=i[f*2+1],m=p*r+M*o,g=-p*o+M*r;m<l&&(l=m),m>c&&(c=m),g<h&&(h=g),g>u&&(u=g)}const d=(c-l)*(u-h);if(d<e.area){const f=(l+c)/2,p=(h+u)/2;e={cx:f*r-p*o,cz:f*o+p*r,w:c-l,d:u-h,heading:Math.atan2(-o,r),area:d}}}return e}function ef(i,t){const e=i.length/2,n=Gr(i)>0?1:-1,s=[];for(let r=0;r<e;r++){const o=(r+e-1)%e,a=(r+1)%e;let l=i[r*2]-i[o*2],c=i[r*2+1]-i[o*2+1],h=i[a*2]-i[r*2],u=i[a*2+1]-i[r*2+1];const d=Math.hypot(l,c)||1,f=Math.hypot(h,u)||1;l/=d,c/=d,h/=f,u/=f;const p=-c*n,M=l*n,m=-u*n,g=h*n;let v=p+m,x=M+g;const y=Math.hypot(v,x)||1;v/=y,x/=y;const _=t/Math.max(.4,v*p+x*M);s.push(i[r*2]+v*_,i[r*2+1]+x*_)}return s}const J2=new Set(["house","detached","residential","terrace","yes;house","semidetached_house","bungalow"]),$2=new Set(["shed","garage","garages","toilets","hut"]);function nf(i,t,e,n,s,r,o){const a=e.p.map(E=>E/10),l=a.length/2;let c=0,h=0,u=1/0,d=-1/0;for(let E=0;E<l;E++){c+=a[E*2],h+=a[E*2+1];const C=t.yAt(a[E*2],a[E*2+1]);C<u&&(u=C),C>d&&(d=C)}c/=l,h/=l;const f=Math.abs(Gr(a)),p=q2(a),M=f/(p.w*p.d||1),m=Math.hypot(c-r[0],h-r[1])<420,g=e.k==="retail"||e.k==="commercial"||!!e.u||!!e.n||e.k==="yes"&&(f>300||m&&f>110),v=!g&&(J2.has(e.k)||e.k==="yes"&&f<=300),x=$2.has(e.k)||f<28,y=v?t.yAt(c,h)+.05:d+.15;let _;e.l?_=e.l*3.1:e.k==="roof"?_=3:e.k==="hangar"?_=6.5:e.k==="church"?_=5:x?_=2.5:v?_=s()<.2?5.5:2.9:_=f>1200?7:f>500?5.6:4.3+s()*.8;const L={name:e.n,use:e.u,kind:e.k,poly:a,cx:c,cz:h,area:f,obb:p,floorY:y,wallH:_,topY:y+_};let w=26;for(let E=0;E<l;E++){const C=(E+1)%l,N=a[E*2],R=a[E*2+1],A=a[C*2],U=a[C*2+1],z=Math.hypot(A-N,U-R);if(z<4.5)continue;const G=(N+A)/2,B=(R+U)/2,F=n.nearest(G,B,w);if(!F)continue;let Z=-(U-R)/z,$=(A-N)/z;if(Z*(G-c)+$*(B-h)<0&&(Z=-Z,$=-$),(F.px-G)*Z+(F.pz-B)*$<F.dist*.5)continue;w=F.dist;const V=Math.atan2(Z,$),q=(A-N)*Math.cos(V)-(U-R)*Math.sin(V);L.street={x:q>0?N:A,z:q>0?R:U,heading:V,length:z,footpath:F.dist-F.half}}if(i.frame(0,y,0,0),e.k==="roof"){const E=P(12172728);i.walls(a,_-.25,_,E),i.cap(a,_,E);for(let C=0;C<l;C++)fi(i,o,a[C*2],a[C*2+1],.12,u-y,_-.25,P(6974832));return L}const S=g?[P(15328470),P(14275266),P(13620178),P(15128768),P(12568777),P(15789540),P(13220258)][Math.floor(s()*7)]:da[Math.floor(s()*da.length)],T=g&&f>300?[P(13225160),P(11777972),P(14211280),P(10133405)][Math.floor(s()*4)]:Ji[Math.floor(s()*Ji.length)];if(i.walls(a,u-y-.3,_,S),o==null||o.polygons.push(a),e.k==="church"){i.frame(p.cx,y,p.cz,p.heading);const E=Ms(i,p.w,p.d,_,1.15,.3,P(5922659),S);L.topY=y+_+E}else if((v||x||e.k==="hangar")&&M>.8&&l<=8)if(i.frame(p.cx,y,p.cz,p.heading),e.k==="hangar")L.topY=y+_+Ms(i,p.w,p.d,_,.3,.3,P(12172728),S);else if(x)Xr(i,p.w,p.d,_,.5,.1,.2,T,S);else if(s()<.55){const E=Math.min(p.w,p.d)/2+.45;Ac(i,p.w/2+.45,p.d/2+.45,_,E*.44,T),L.topY=y+_+E*.44}else L.topY=y+_+Ms(i,p.w,p.d,_,.5,.4,T,S);else if(f<420&&!g){const E=ef(a,Math.min(2.2,Math.sqrt(f)*.18)),C=1.15;for(let N=0;N<l;N++){const R=(N+1)%l;i.quad(a[N*2],_,a[N*2+1],a[R*2],_,a[R*2+1],E[R*2],_+C,E[R*2+1],E[N*2],_+C,E[N*2+1],T)}i.cap(E,_+C,Wt(T,1.05)),L.topY=y+_+C}else{i.cap(a,_-.05,T),i.walls(a,_,_+.45,Wt(S,.96)),L.topY=y+_+.45;/*anRoofs1*/const anU=[];const E=Math.min(6,Math.floor(f/220));for(let C=0;C<E;C++){const N=(s()-.5)*p.w*.5,R=(s()-.5)*p.d*.5,A=Math.cos(p.heading),U=Math.sin(p.heading),z=p.cx+N*A+R*U,G=p.cz-N*U+R*A;/*anRoofUnits1*/[[-1.3,-1],[1.3,-1],[1.3,1],[-1.3,1]].every(([$x,$z])=>{$x+=z;$z+=G;let $n=0;const $p=a;for(let $i=0,$j=$p.length-2;$i<$p.length;$j=$i,$i+=2)$p[$i+1]>$z!=$p[$j+1]>$z&&$x<($p[$j]-$p[$i])*($z-$p[$i+1])/($p[$j+1]-$p[$i+1])+$p[$i]&&($n^=1);return $n})&&(anU.push(z,G),i.box(z-1.1,_,G-.8,z+1.1,_+.9,G+.8,P(11120304)))}m&&globalThis.anRoofDetail?.(a,_-.05,{roof:T,wall:Wt(S,.96),rim:.5,units:anU,few:!!globalThis.anRoofFew},(...q)=>i.quad(...q))}if(!x&&e.k!=="hangar"){const E=Math.max(1,Math.round(_/3));for(let C=0;C<l;C++){const N=(C+1)%l,R=a[C*2],A=a[C*2+1],U=a[N*2],z=a[N*2+1],G=Math.hypot(U-R,z-A);if(G<3.2)continue;let B=-(z-A)/G,F=(U-R)/G;B*((R+U)/2-c)+F*((A+z)/2-h)<0&&(B=-B,F=-F);const Z=Math.atan2(B,F),$=(U-R)*Math.cos(Z)-(z-A)*Math.sin(Z);i.frame($>0?R:U,y,$>0?A:z,Z);const V=Math.floor(G/(g?4.2:3.4));for(let q=0;q<E;q++){const I=q*3+.9;if(!(g&&q===0&&L.street&&Math.abs(Z-L.street.heading)<.01))for(let H=0;H<V;H++){const tt=(H+.5)/V*G;i.quad(tt-.8,I,dn,tt+.8,I,dn,tt+.8,I+1.3,dn,tt-.8,I+1.3,dn,en,s()<.5?1:0)}}}}if(g&&L.street&&!e.k.includes("church")&&f>60){const E=L.street;i.frame(E.x,y,E.z,E.heading);let C=1/0;for(const U of[0,.25,.5,.75,1])C=Math.min(C,t.yAt(i.wx(U*E.length,.3),i.wz(U*E.length,.3)));const N=Math.min(y,C+.12);i.frame(E.x,N,E.z,E.heading);const R=$d[Math.floor(s()*$d.length)];m&&E.length>3?t3(i,E.length,Math.round(E.x*37+E.z*101)|0):i.quad(.5,.35,dn,E.length-.5,.35,dn,E.length-.5,2.7,dn,.5,2.7,dn,en,.9);const A=Math.min(2.7,E.footpath-.35);if(m&&E.length>6&&_<9&&A>=1&&N+3.35<=y+_){/*anCornerPosts1*/const O=Math.hypot(c+114.8,h+309.2)<2||Math.hypot(c+72.3,h+364.03)<2;O||(/*anAwning1*/i.box(.21,3,-.05,E.length-.21,3.16,A-.04,R,Wt(R,.9),Wt(R,.75)),i.box(.2,2.75,A-.08,E.length-.2,3.3,A,qs(R,bn,.25),void 0,Wt(R,.75)));const U=Math.hypot(c+72.3,h+364.03)<2?-1:Math.max(1,Math.round(E.length/4.5));for(let z=0;z<=U;z++){const G=.35+z/U*(E.length-.7),B=t.yAt(i.wx(G,A-.14),i.wz(G,A-.14))-N-.1;if(globalThis.anNoPost?.(i.wx(G,A-.14),i.wz(G,A-.14)))continue;fi(i,o,G,A-.14,.06,Math.min(0,B),O?B+3.3:3,P(4869456))}}}return i.frame(),L}const Rc=[{back:P(7032634),floor:P(3812130),shelf:P(13212259),goods:[14262867,13208124,14923626,15918799,9063212].map(P)},{back:P(13616308),floor:P(7234906),shelf:P(2829099),goods:[3100527,13199962,15260868,8032106,14263361,3752007].map(P)},{back:P(15002346),floor:P(8029575),shelf:P(16185592),goods:[3050327,3832767,15320170,14242639,8215462,16032353].map(P)},{back:P(5074822),floor:P(3814445),shelf:P(14273976),goods:[16052714,15167313,16765286,2792847,9358054,15681391].map(P)},{back:P(14673626),floor:P(5595215),shelf:P(9071178),goods:[15105570,12597547,8368233,16044894,10733163].map(P)},{back:P(6121072),floor:P(2764339),shelf:P(16184558),goods:[8369109,10273674,14268810,16184558,13129021].map(P)}];function t3(i,t,e){const n=Pe(e),s=Rc[Math.floor(n()*Rc.length)],r=Rc.indexOf(s),o=.5,a=t-.5,l=.35,c=2.7,h=dn+.012,u=dn+.024,/*anWindows1*/d=dn+.036,anBar=d+.024,f=(x,y,_,L,w,S,T=.9)=>i.quad(x,_,w,y,_,w,y,_+L,w,x,_+L,w,S,T);f(o,a,l,c-l,dn,s.back),f(o,a,c-.28,.28,h,Wt(s.back,.72)),f(o,a,l,.22,h,s.floor);const p=n()<.5?o+.15:a-1.15;f(p,p+1,l,2.25,u,qs(en,s.back,.35)),f(p+.8,p+.84,l+.85,.5,d,P(13225682),0);const M=(x,y)=>y>p-.05&&x<p+1.05,m=()=>s.goods[Math.floor(n()*s.goods.length)],g=(x,y)=>{if(!(y-x<.5))if(r===0){f(x+.2,y-.2,l,.75,u,Wt(s.shelf,.8)),f(x+.2,y-.2,l+.72,.05,d,P(15327954));for(let _=x+.3;_<y-.35;_+=.22+n()*.1)f(_,_+.14,l+.78,.1+n()*.06,d,m());y-x>1.6&&f(x+.4,Math.min(y-.4,x+1.5),1.85,.42,u,P(2040609))}else if(r===1){f(x+.15,y-.15,2.05,.03,u,s.shelf,.3);for(let _=x+.2;_<y-.3;_+=.13+n()*.06)f(_,_+.11,2.05-(.45+n()*.3),.45+n()*.3,d,m());f(x+.3,y-.3,l+.2,.35,u,P(15722972));for(let _=x+.35;_<y-.45;_+=.28)f(_,_+.22,l+.55,.06+n()*.06,d,m())}else if(r===5)for(let _=.85;_<2.2;_+=.48)for(let L=x+.15;L<y-.5;L+=.42)f(L,L+.34,_,.38,u,P(16184558)),f(L+.03,L+.31,_+.18,.17,d,m());else{const _=r===4?[1.35,1.85]:[.95,1.45,1.95];for(const L of _){f(x+.1,y-.1,L,.04,u,s.shelf,.5);for(let w=x+.14,anTurn=0;w<y-.25;w+=.1+n()*.12){const S=.07+n()*.08;f(w,w+S,L+.04,.08+n()*.22,d+.012*(anTurn^=1),m())}}if(r===4)for(let L=x+.15;L<y-.6;L+=.55){f(L,L+.5,l,.4,u,s.shelf);const w=m();for(let S=0;S<4;S++)f(L+.04+S*.11,L+.13+S*.11,l+.4,.08,d,w)}}};g(o,Math.min(a,p-.05)),g(Math.max(o,p+1.05),a);const v=Math.max(1,Math.round((a-o)/2.4));for(let x=0;x<=v;x++){const y=o+(a-o)*x/v;M(y-.03,y+.03)||f(y-.03,y+.03,l,c-l,anBar,P(2829873),0)}f(o,a,l,.05,anBar,P(2829873),0),f(o,a,c-.05,.05,anBar,P(2829873),0),f(p-.03,p+1.03,l+2.22,.05,anBar,P(2829873),0)}function e3(i,t,e,n,s=()=>!1){const r=new hn;r.name="buildings";const o=Js(),a=900,l=new Map,/*anPlain1*/c=(L,w,keep)=>{const S=`${keep?"s":"p"}:${Math.floor(L/a)}:${Math.floor(w/a)}`;let T=l.get(S);return T||l.set(S,T=new ae),T},h=i.meta,u=[(145.7285-h.origin[0])*h.metresPerDegree[0],-(-38.63385-h.origin[1])*h.metresPerDegree[1]],d=Pe(3996),f=[],p={polygons:[],circles:[]};for(const L of i.buildings){let w=0,S=0;for(let T=0;T<L.p.length;T+=2)w+=L.p[T],S+=L.p[T+1];if(w/=L.p.length*5,S/=L.p.length*5,!(s(w,S)||Yd(w,S))){if(typeof window<"u"&&window.anGoneKeepColours?.(w,S)){nf(new ae,t,L,e,d,u,{polygons:[],circles:[]});continue}{/*anOutline1*/const anP=globalThis.anOutline?.(w,S);if(anP){nf(new ae,t,L,e,d,u,{polygons:[],circles:[]});nf(c(w,S,Math.hypot(w-u[0],S-u[1])<420),t,{...L,p:anP},e,Pe(9),u,p);continue}}if(n.has(L.n)){const T=new ae,E=nf(T,t,L,e,Pe(1),u);E.custom=!0,f.push(E);continue}f.push(nf(c(w,S,Math.hypot(w-u[0],S-u[1])<420),t,L,e,d,u,p))}}const M=i.houses,m=Kd(i);for(let L=0;L<M.length;L+=aa){const w=M[L]/4,S=M[L+1]/4,T=M[L+2]/10,E=M[L+3]/10,C=M[L+4]/10*(Math.PI/180),N=Pe(L*7919+17);s(w,S)||m(w,S)||(M[L+5]===1?Q2(c(w,S),t,w,S,T,E,C,M[L+7],M[L+8],M[L+9],p):W2(c(w,S),t,w,S,T,E,C,M[L+6],M[L+7],M[L+8],M[L+9],N,p))}const g=i.cabins;for(let L=0;L<g.length;L+=m2){const w=g[L]/4,S=g[L+1]/4;s(w,S)||Z2(c(w,S),t,w,S,g[L+2]/10*(Math.PI/180),g[L+3],g[L+4],Pe(L*31+5),p)}const v=[];for(const L of ir){const[w,S]=L[1];s(w,S)||X2(c(w,S,1),t,L,v,p)}const[x,y]=ha;if(!s(x,y)){const L=L2(c(x,y,1),t);v.push(...L),p.polygons.push(...L)}for(const L of Ec){const[w,S]=L.centre;if(s(w,S))continue;const[T,E]=A2(w,S),C=ef(L.roof,.18);H2(c(w,S,1),t,L,C,T,E),v.push(C),p.polygons.push(C)}let _=0;for(const[key,L]of l){L.frame(),_+=L.vertexCount/3;const w=new ee(L.build(),o);w.castShadow=!0,w.receiveShadow=key[0]==="s",r.add(...anInBlocks(w,12e3,150,300,5000).map(q=>(anPack(q.geometry),q)))}return{group:r,footprints:f,designedWalls:v,blockers:p,triangles:_}}class n3{constructor(t){k(this,"targetFps");k(this,"deadline",-1/0);k(this,"lastDraw");this.targetFps=t===30?30:60}get target(){return this.targetFps}setTarget(t){const e=t===30?30:60;return e===this.targetFps?!1:(this.targetFps=e,this.reset(),!0)}reset(){this.deadline=-1/0,this.lastDraw=void 0}takeFrame(t){if(t+1<this.deadline)return;const e=1e3/this.targetFps,n=this.deadline+e;this.deadline=n<=t?t+e:n;const s=this.lastDraw===void 0?0:(t-this.lastDraw)/1e3;return this.lastDraw=t,s}}const i3=.1,s3=180,r3=425,o3=650,a3=360,l3=480,c3=1.8,sf=450,h3=.25,rf=12;function Ic(i,t,e){const n=Math.max(i.x-t,0,t-i.x-i.size),s=Math.max(i.z-e,0,e-i.z-i.size);return Math.hypot(n,s)}function Pc(i){"close"in i&&i.close()}function ga(i){i.texture.dispose(),Pc(i.image)}function u3(i,t){return new Promise((e,n)=>{if(t.aborted){n(t.reason);return}const s=new Image;s.crossOrigin="anonymous";const r=()=>{s.onload=s.onerror=null,t.removeEventListener("abort",o)},o=()=>{r(),s.removeAttribute("src"),n(t.reason)};s.onload=()=>{r(),e(s)},s.onerror=()=>{r(),n(new Error("Could not load ground detail"))},t.addEventListener("abort",o,{once:!0}),s.src=i})}class d3{constructor(t,e,n,s,r,o){k(this,"patches");k(this,"manifest");k(this,"manifestRetryAt",0);k(this,"load");k(this,"ready");k(this,"residents");k(this,"desired",[]);k(this,"routeHint");k(this,"previous");k(this,"vx",0);k(this,"vz",0);k(this,"closed",!1);this.urls=t,this.small=e,this.detail=n,this.anisotropy=s,this.worker=r,this.markDirty=o,this.residents=n.maps.map(()=>{})}setDrivingRouteHint(t,e){Number.isFinite(t)&&Number.isFinite(e)&&(this.routeHint={x:t,z:e,time:performance.now()/1e3})}setSmall(t){if(t!==this.small){this.small=t,this.cancelLoad(),this.ready&&ga(this.ready),this.ready=void 0;for(const e of this.patches??[])e.failures=e.retryAt=0}}url(t){return this.small?t.smallUrl:t.fullUrl}update(t,e,n,s,r){if(!this.urls.detail||this.closed)return;const o=this.previous,a=o?t-o.time:0,l=o&&Math.hypot(e-o.x,n-o.y,s-o.z)>s3;if(o&&!l&&a<i3)return;if(this.previous={time:t,x:e,y:n,z:s},!o||l||a>1)this.vx=this.vz=0;else{const g=Math.min(1,a*4);this.vx+=((e-o.x)/a-this.vx)*g,this.vz+=((s-o.z)/a-this.vz)*g}if(!this.patches){!this.manifest&&t>=this.manifestRetryAt&&this.loadManifest(this.urls.detail);return}const c=Math.hypot(this.vx,this.vz),h=Math.min(c3,sf/Math.max(1,c)),u=this.routeHint,d=u&&c>4&&t-u.time<=.7&&!l&&Math.hypot(u.x-e,u.z-s)<sf+45;l&&(this.routeHint=void 0);const f=d?u.x:e+this.vx*h,p=d?u.z:s+this.vz*h,M=Math.min(35,c*h*.2),m=this.patches.map(g=>{const v=g.slot!==-1,x=Math.min(Ic(g,e,s),Ic(g,f,p)+M);return{patch:g,score:x,present:v}}).filter(({score:g,present:v})=>r<=(v?l3:a3)&&g<=(v?o3:r3)).sort((g,v)=>g.score-(g.present?rf:0)-(v.score-(v.present?rf:0))).slice(0,this.residents.length).map(({patch:g})=>g);if((m.length!==this.desired.length||m.some((g,v)=>g!==this.desired[v]))&&this.markDirty(),this.desired=m,this.load&&!m.includes(this.load.patch)&&this.cancelLoad(),this.ready&&!m.includes(this.ready.patch)&&(ga(this.ready),this.ready=void 0),!this.load&&!this.ready){const g=m.find(v=>{var x;return((x=this.residents[v.slot])==null?void 0:x.url)!==this.url(v)&&t>=v.retryAt});g&&this.start(g)}}applyReady(t){const e=this.ready,n=this.residents.indexOf(void 0);let s=e&&e.patch.slot>=0?e.patch.slot:n;if(e&&s<0){let a=-1;for(const l of this.residents){if(!l||this.desired.includes(l.patch))continue;const c=this.previous?Ic(l.patch,this.previous.x,this.previous.z):0;c>a&&(a=c,s=l.patch.slot)}}const r=Math.min(.25,Math.max(0,t)/h3),o=this.desired.some(a=>a.slot===-1);for(const a of this.residents){if(!a)continue;const l=a.patch.slot,c=this.detail.rects[l].value,h=e&&l===s||!o&&!this.desired.includes(a.patch),u=h?0:1;c.w!==u&&(c.w+=Math.sign(u-c.w)*Math.min(r,Math.abs(u-c.w)),c.w!==u&&this.markDirty()),h&&c.w===0&&this.evict(a)}!e||s<0||this.residents[s]||(this.ready=void 0,this.residents[s]=e,e.patch.slot=s,this.detail.maps[s].value=e.texture,this.detail.rects[s].value.set(e.patch.x,e.patch.z,1/e.patch.size,0),this.markDirty())}dispose(){var t;if(!this.closed){this.closed=!0,(t=this.manifest)==null||t.abort(),this.cancelLoad(),this.ready&&ga(this.ready),this.ready=void 0;for(const e of this.residents)e&&this.evict(e);this.detail.fallback.dispose()}}async loadManifest(t){var n;const e=this.manifest=new AbortController;try{const s=new URL(t,document.baseURI),r=await fetch(s,{signal:e.signal});if(r.status===404){this.patches=[];return}if(!r.ok)throw new Error("Could not load the ground detail list");const{patches:o}=await r.json();if(e.signal.aborted)return;this.patches=(Array.isArray(o)?o:[]).flatMap(a=>{if(!a||!Number.isFinite(a.x)||!Number.isFinite(a.z)||!(a.size>0)||!Number.isFinite(a.size))return[];if(typeof a.file!="string"||!a.file)return[];const l=c=>{var h;return(h=this.urls.detailFiles)!=null&&h[c]?new URL(this.urls.detailFiles[c],document.baseURI).href:new URL(c,s).href};try{return[{x:a.x,z:a.z,size:a.size,fullUrl:l(a.file),smallUrl:l(a.lo||a.file),slot:-1,failures:0,retryAt:0}]}catch{return[]}})}catch{e.signal.aborted||(this.manifestRetryAt=(((n=this.previous)==null?void 0:n.time)??0)+20)}finally{this.manifest=void 0}}start(t){const e=this.url(t),n=new AbortController,s=this.load={patch:t,controller:n},{signal:r}=n;Promise.resolve(globalThis.anGroundPack?.picture(e,Le,r)).then(anT=>anT||this.worker.run({kind:"detail",url:e},()=>u3(e,r),r)).then(o=>{if(this.load!==s){Pc(o);return}this.load=void 0,t.failures=0,t.retryAt=0;const a=o.isTexture?o:new Le(o);a.anisotropy=this.anisotropy,o.isTexture||(a.flipY=!("close"in o),a.colorSpace=Be,a.generateMipmaps=!0,a.minFilter=In,a.needsUpdate=!0,a.onUpdate=()=>Pc(o)),this.ready={patch:t,url:e,texture:a,image:o},this.markDirty()},()=>{var o;this.load===s&&(this.load=void 0,t.failures++,t.retryAt=(((o=this.previous)==null?void 0:o.time)??0)+Math.min(30,2**t.failures))})}cancelLoad(){const t=this.load;this.load=void 0,t==null||t.controller.abort()}evict(t){const e=t.patch.slot;this.detail.maps[e].value=this.detail.fallback,this.detail.rects[e].value.w=0,this.residents[e]=void 0,t.patch.slot=-1,ga(t),this.markDirty()}}class f3{constructor(t,e,n){k(this,"items",[]);k(this,"v",new X);k(this,"visible",!0);k(this,"obstacles",[]);this.layer=t;for(const s of[...e].sort((r,o)=>r.priority-o.priority)){const r=document.createElement("button");r.type="button",r.tabIndex=-1,r.className=`inv-label inv-label--${s.kind}`,r.textContent=s.name,r.style.visibility="hidden",r.addEventListener("click",()=>n(s.id)),t.appendChild(r),this.items.push({place:s,el:r,w:0,h:0,shown:!1})}}setVisible(t){this.visible=t,this.layer.style.display=t?"":"none"}setObstacles(t){this.obstacles=t}update(t,e,n,s=1/0){if(!this.visible)return;const anF=globalThis.anOnFoot?.()?globalThis.anFootNames?.(t.position):null,r=[...this.obstacles];for(const o of this.items){o.w||(o.w=o.el.offsetWidth,o.h=o.el.offsetHeight);const a=anF?anF(o.place):o.place;this.v.set(a.x,a.y,a.z);const l=this.v.distanceTo(t.position);this.v.project(t);let c=this.v.z<1&&this.v.z>-1&&l<(a.maxDist??1/0)&&l<s;const h=(this.v.x*.5+.5)*e,u=(-this.v.y*.5+.5)*n,d=h-o.w/2,f=u-o.h,p=h+o.w/2,M=u;if(c&&(p<0||d>e||M<0||f>n)&&(c=!1),c){for(const m of r)if(d<m[2]+6&&p>m[0]-6&&f<m[3]+4&&M>m[1]-4){c=!1;break}}c&&(r.push([d,f,p,M]),o.el.style.transform=`translate3d(${Math.round(d)}px, ${Math.round(f)}px, 0)`),c!==o.shown&&(o.el.style.visibility=c?"visible":"hidden",o.shown=c)}}dispose(){for(const t of this.items)t.el.remove();this.items=[]}}const p3=[{id:"town",name:"Town Centre",kind:"landmark",lat:-38.63372,lon:145.7283,blurb:"Inverloch's main street: bakeries, fish and chips, cafes and shops, a short walk from the inlet.",view:[380,58,-28],priority:1,lift:26},{id:"jetty",name:"Inverloch Jetty",kind:"landmark",lat:-38.635961,lon:145.734107,blurb:"Timber jetty reaching into Anderson Inlet, with the boat ramp alongside. A favourite for fishing and an evening walk.",view:[190,63,32],priority:1,lift:16},{id:"surf",name:"Surf Beach & Life Saving Club",kind:"landmark",lat:-38.64634,lon:145.70199,blurb:"Ocean beach facing Bass Strait, watched over by the Inverloch Surf Life Saving Club on the dune.",view:[330,62,-32],priority:1,lift:20},{id:"inlet",name:"Anderson Inlet",kind:"water",lat:-38.6412,lon:145.7445,blurb:"A shallow tidal estuary where the Tarwin River meets the sea. The sandbanks and channels are where satellites saw them in late 2026: slide the tide to cover and uncover them.",view:[3e3,50,8],priority:2},{id:"hub",name:"The Hub",kind:"landmark",lat:-38.63332,lon:145.72762,blurb:"Inverloch Community Hub on A'Beckett Street, home to the library and visitor information.",view:[300,60,20],priority:3,maxDist:2600,lift:18},{id:"espy",name:"Esplanade Hotel",kind:"landmark",lat:-38.63419,lon:145.72889,blurb:"The pub at the foreshore end of the main street.",view:[280,62,-40],priority:3,maxDist:2200,lift:18},{id:"rainbow",name:"Rainbow Park",kind:"landmark",lat:-38.63529,lon:145.72876,blurb:"Foreshore playground with picnic lawns and barbecues beside the inlet beach.",view:[150,60,14],priority:3,maxDist:2200,lift:14},{id:"bunurong",name:"Bunurong Environment Centre",kind:"landmark",lat:-38.63465,lon:145.72917,blurb:"Environment centre and shell museum on The Esplanade.",view:[260,60,-15],priority:5,maxDist:1100,lift:15},{id:"glade",name:"The Glade",kind:"landmark",lat:-38.63539,lon:145.7302,blurb:"Foreshore reserve and picnic shelter between the town centre and the jetty.",view:[300,62,5],priority:5,maxDist:1300,lift:13},{id:"oval",name:"Recreation Reserve",kind:"landmark",lat:-38.63194,lon:145.72681,blurb:"The town's football oval, a block back from the main street.",view:[460,58,15],priority:4,maxDist:2600,lift:16},{id:"school",name:"Primary School",kind:"landmark",lat:-38.631086,lon:145.728408,blurb:"Inverloch Primary School.",view:[380,58,0],priority:6,maxDist:1500,lift:14},{id:"bowls",name:"Bowls Club",kind:"landmark",lat:-38.63556,lon:145.73245,blurb:"Inverloch Bowls Club, two greens beside the foreshore.",view:[260,60,0],priority:6,maxDist:1300,lift:12},{id:"tennis",name:"Tennis Club",kind:"landmark",lat:-38.627451,lon:145.735731,blurb:"Inverloch Tennis Club: six courts, with the clubhouse between them.",view:[300,58,10],priority:6,maxDist:2000,lift:14},{id:"camping",name:"Foreshore Holiday Parks",kind:"landmark",lat:-38.63464,lon:145.744494,blurb:"Cabins, caravans and tents under the trees along The Esplanade, steps from the inlet.",view:[560,60,15],priority:4,maxDist:2800,lift:16},{id:"screw",name:"Screw Creek & Townsend Bluff",kind:"nature",lat:-38.6338,lon:145.7546,blurb:"A tidal creek in a nature conservation reserve, with a walking circuit up to the lookout on Townsend Bluff.",view:[900,60,-20],priority:3,lift:24},{id:"norman",name:"Point Norman",kind:"nature",lat:-38.646279,lon:145.711601,blurb:"The corner where the surf beach turns into the inlet.",view:[900,60,-35],priority:4,maxDist:4200,lift:14},{id:"smythe",name:"Point Smythe",kind:"nature",lat:-38.6466,lon:145.7366,blurb:"The tip of the Venus Bay peninsula, across the entrance from town: coastal scrub, dunes and walking tracks.",view:[1300,58,150],priority:3,lift:22},{id:"racv",name:"RACV Inverloch Resort",kind:"landmark",lat:-38.648984,lon:145.686696,blurb:"Resort and villas on the Cape Paterson road, on the hill above the coast.",view:[520,60,40],priority:5,maxDist:3200,lift:18},{id:"caves",name:"The Caves",kind:"nature",lat:-38.66235,lon:145.68015,blurb:"Sandstone cliffs, sea caves and rock pools at low tide, off the Bunurong road.",view:[420,60,40],priority:4,maxDist:3600,lift:24},{id:"eagles",name:"Eagles Nest",kind:"nature",lat:-38.671187,lon:145.671347,blurb:"The rock stack on the Bunurong coast, near where Australia's first dinosaur bone was found in 1903.",view:[420,60,30],priority:2,maxDist:5200,lift:26},{id:"shack",name:"Shack Bay",kind:"nature",lat:-38.67189,lon:145.65864,blurb:"A small sandy bay under the cliffs, down a long flight of steps.",view:[420,60,30],priority:5,maxDist:3000,lift:24},{id:"strait",name:"Bass Strait",kind:"water",lat:-38.6565,lon:145.7075,blurb:"Open ocean. Swell rolls in to the surf beach from here.",view:[2300,50,-12],priority:4},{id:"yacht",name:"Yacht Club",kind:"landmark",lat:-38.635631,lon:145.731148,blurb:"South Gippsland Yacht Club, by its own ramp on the inlet.",view:[260,60,0],priority:5,maxDist:1800,lift:13},{id:"angling",name:"Angling Club",kind:"landmark",lat:-38.634505,lon:145.741531,blurb:"Anderson Inlet Angling Club, 88 The Esplanade.",view:[280,60,0],priority:4,maxDist:2800,lift:13},{id:"rsl",name:"RSL",kind:"landmark",lat:-38.633063,lon:145.726026,blurb:"Inverloch RSL, the hall in Bolding Place.",view:[240,60,0],priority:5,maxDist:1800,lift:13},{id:"inlethotel",name:"Inlet Hotel",kind:"landmark",lat:-38.634514,lon:145.730172,blurb:"The pub at 3-5 The Esplanade, opposite The Glade.",view:[240,60,0],priority:5,maxDist:1800,lift:15},{id:"cornerstore",name:"Corner Store",kind:"landmark",lat:-38.634117,lon:145.740842,blurb:"The Inverloch Corner Store, 2 Cuttriss Street.",view:[240,60,0],priority:5,maxDist:1800,lift:13},{id:"industrial",name:"Industrial Area",kind:"landmark",lat:-38.629865,lon:145.717688,blurb:"The industrial estate: Cashin, Bear, McIntosh and Dixon Streets, off Wonthaggi Road.",view:[620,58,0],priority:4,maxDist:4200,lift:16},{id:"transfer",name:"Transfer Station",kind:"landmark",lat:-38.631451,lon:145.751109,blurb:"Inverloch Transfer Station, 61 Old Ford Road.",view:[380,58,0],priority:4,maxDist:3600,lift:16},{id:"police",name:"Police Station",kind:"landmark",lat:-38.630955,lon:145.72729,blurb:"The police station, Bayview Avenue.",view:[240,60,0],priority:6,maxDist:1500,lift:13},{id:"flatrocks",name:"Flat Rocks",kind:"nature",lat:-38.656107,lon:145.686105,blurb:"The rock platform north-east of The Caves, where the Dinosaur Dreaming dig found its fossils.",view:[420,60,40],priority:4,maxDist:3600,lift:20},{id:"thompson",name:"Thompson Reserve",kind:"landmark",lat:-38.627037,lon:145.739038,blurb:"Cricket and soccer, off Cuttriss Street, with the BMX track behind.",view:[460,58,15],priority:6,maxDist:2000,lift:14}];function m3(i,t){return p3.map(e=>{const n=(e.lon-i.origin[0])*i.metresPerDegree[0],s=-(e.lat-i.origin[1])*i.metresPerDegree[1],r=Math.max(t.yAt(n,s),0);return{...e,x:n,z:s,y:r+(e.lift??6)}})}function kn(i,t,e){return[(e-i.origin[0])*i.metresPerDegree[0],-(t-i.origin[1])*i.metresPerDegree[1]]}const M3=new Set(["Inverloch Surf Life Saving Club","The Hub"]),sn=P(10126440),He=P(6113848),Bn=P(16053230),rr=P(11842219),De=P(7304312),Kr=P(3163994),or=P(13644844),ar=P(15909424),g3=P(16119022),xa=2.05*En;function of(i,t,e,n=35){let s=1/0,r=0,o=1;for(let a=0;a<24;a++){const l=a/24*Math.PI*2,c=i.metresAt(t+Math.cos(l)*n,e+Math.sin(l)*n)+i.metresAt(t+Math.cos(l)*n*2,e+Math.sin(l)*n*2);c<s&&(s=c,r=Math.cos(l),o=Math.sin(l))}return[r,o]}function va(i){let t=0,e=0;for(let n=0;n<i.length;n+=2)t+=i[n],e+=i[n+1];return[t/(i.length/2)/10,e/(i.length/2)/10]}function x3(i,t,e){const n=[];for(let x=0;x<e.length;x+=2)n.push([e[x]/10,e[x+1]/10]);t.metresAt(n[0][0],n[0][1])<t.metresAt(n[n.length-1][0],n[n.length-1][1])&&n.reverse();const s=1.7,r=xa,[o,a]=n[0];let l=o-n[1][0],c=a-n[1][1];const h=Math.hypot(l,c)||1;l/=h,c/=h;let u=0;for(;u<30&&t.yAt(o+l*u,a+c*u)<r-.25;)u+=1.5;const d=Math.max(t.yAt(o+l*u,a+c*u),r-1.2),f=Math.atan2(-l,-c);i.frame(o+l*u,0,a+c*u,f),i.quad(-s,d+.05,0,s,d+.05,0,s,r,u,-s,r,u,sn),i.quad(-s,d-1.2,0,-s,r-.4,u,-s,r,u,-s,d+.05,0,He),i.quad(s,d-1.2,0,s,d+.05,0,s,r,u,s,r-.4,u,He);for(let x=0;x<n.length-1;x++){const[y,_]=n[x],[L,w]=n[x+1],S=Math.hypot(L-y,w-_),T=Math.atan2(L-y,w-_);i.frame(y,r,_,T);const E=Math.ceil(S/1.2);for(let N=0;N<E;N++){const R=N/E*S,A=(N+1)/E*S;i.box(-s,-.14,R,s,0,A,Wt(sn,.9+N*7%5*.04),void 0,He)}i.box(-s+.25,-.5,0,-s+.5,-.14,S,He,null),i.box(s-.5,-.5,0,s-.25,-.14,S,He,null);const C=Math.max(1,Math.round(S/3.6));for(let N=0;N<=C;N++){const R=N/C*S;for(const A of[-1,1]){const U=A*(s-.12),z=t.yAt(i.wx(U,R),i.wz(U,R));i.cyl(U,z-r-.6,R,.17,.15,r-z+.6+1.1,6,He,Wt(sn,.8))}i.box(-s,-.78,R-.12,s,-.5,R+.12,He),i.quad(-s+.1,-2.6,R,s-.1,-.8,R,s-.1,-.6,R,-s+.1,-2.4,R,Wt(He,.9))}for(const N of[-1,1]){const R=N*(s-.12);i.box(R-.05,1.02,0,R+.05,1.1,S,sn,void 0,He),i.box(R-.03,.52,0,R+.03,.58,S,sn,void 0,He)}i.box(-s,-.14,-s,s,0,.01,sn,void 0,He)}const[p,M]=n[n.length-1],[m,g]=n[n.length-2],v=Math.atan2(p-m,M-g);i.frame(p,r,M,v),i.box(-3.2,-.14,0,3.2,0,5.2,Wt(sn,.96),void 0,He);for(const[x,y]of[[-3.05,.2],[3.05,.2],[-3.05,5],[3.05,5],[0,5]]){const _=t.yAt(i.wx(x,y),i.wz(x,y));i.cyl(x,_-r-.6,y,.19,.17,r-_+.6+(x===0?0:1.1),6,He,Wt(sn,.8))}i.box(-3.1,1.02,4.9,3.1,1.1,5,sn,void 0,He),i.box(-3.1,1.02,0,-3,1.1,5,sn,void 0,He),i.box(3,1.02,0,3.1,1.1,5,sn,void 0,He),i.cyl(2.6,0,4.5,.07,.05,4.6,5,De),i.blob(2.6,4.75,4.5,.28,.2,.28,6,3,P(16773320),void 0,1.6),i.box(-.35,-3.6,5.22,-.3,.9,5.28,De,null),i.box(.3,-3.6,5.22,.35,.9,5.28,De,null);for(let x=-3.3;x<.6;x+=.42)i.box(-.3,x,5.22,.3,x+.05,5.28,De);return i.frame(),{head:new X(p,r,M),points:n}}function v3(i,t,e,n){const[s,r]=of(t,e,n,25),o=Math.atan2(s,r);i.frame(e,0,n,o);const a=4.2,l=-8,c=[];for(let p=l;p<=46;p+=3){const M=t.yAt(i.wx(0,p),i.wz(0,p));if(c.push([p,M]),M<-1.6*En)break}const h=c[0][1]+.12,u=Math.min(c[c.length-1][1]+.25,-.9*En),d=c[c.length-1][0],f=c.length-1;for(let p=0;p<f;p++){const M=l+(d-l)*p/f,m=l+(d-l)*(p+1)/f,g=h+(u-h)*p/f,v=h+(u-h)*(p+1)/f;i.quad(-a,g,M,-a,v,m,a,v,m,a,g,M,p%2?rr:Wt(rr,.94));for(const x of[-1,1])i.quad(x*a,g-1.5,M,x*a,v-1.5,m,x*a,v+.15,m,x*a,g+.15,M,Wt(rr,.8))}i.frame()}function y3(i,t,e,n){const[s,r]=of(t,e.cx,e.cz,60),o=e.obb;let a=o.heading,l=o.w,c=o.d,h=-1/0;for(let w=0;w<4;w++){const S=o.heading+w*Math.PI/2,T=Math.sin(S)*s+Math.cos(S)*r;T>h&&(h=T,a=S,l=w%2?o.d:o.w,c=w%2?o.w:o.d)}const u=l/2,d=c/2;i.frame(o.cx,e.floorY,o.cz,a);/*anOwnClub1*/if(!globalThis.anOwnClub){const f=P(13223611),p=P(15394522),M=P(6975604);i.box(-u,-4,-d,u,3.1,d,f,null),i.box(-u,3.1,-d,u,6.1,d,p,null),n.polygons.push(di(i,-u,-d,u,d));const m=Math.max(2,Math.floor(l/5));for(let w=0;w<m;w++){const S=-u+(w+.5)/m*l;i.quad(S-1.7,.05,d+.05,S+1.7,.05,d+.05,S+1.7,2.7,d+.05,S-1.7,2.7,d+.05,w%2?or:ar)}i.quad(-u+.6,3.6,d+.05,u-.6,3.6,d+.05,u-.6,5.7,d+.05,-u+.6,5.7,d+.05,Kr,.9),i.box(-u-.6,2.95,d,u+.6,3.12,d+3.4,rr,sn,Wt(rr,.8)),i.box(-u-.6,3.12,d+3.32,u+.6,4.15,d+3.4,P(10469580),null);for(const w of[-u-.4,-u/3,u/3,u+.4])fi(i,n,w,d+3.12,.12,-4,2.95,De);i.quad(-u-.8,7.5,d+3.8,u+.8,7.5,d+3.8,u+.8,6.2,-d-.6,-u-.8,6.2,-d-.6,M),i.quad(-u,6.1,d,u,6.1,d,u,7.1,d,-u,7.1,d,p),i.quad(u,6.1,d,u,6.1,-d,u,6.3,-d,u,7.1,d,p),i.quad(-u,6.1,-d,-u,6.1,d,-u,7.1,d,-u,6.3,-d,p);const g=u-2.2,v=d-1.8;i.box(g-1.8,6.1,v-1.8,g+1.8,9.2,v+1.8,p,null),i.box(g-1.85,9.2,v-1.85,g+1.85,10.5,v+1.85,Kr,null,null,.7),i.box(g-2.3,10.5,v-2.3,g+2.3,10.72,v+2.3,M),i.cyl(g,10.72,v,.06,.04,5.2,5,Bn),i.quad(g,15.6,v,g+1.9,15.6,v,g+1.9,14.5,v,g,14.5,v,or),i.quad(g,14.5,v,g+1.9,14.5,v,g+1.9,13.4,v,g,13.4,v,ar);for(let w=0;w<4;w++){const S=-u+(w+.5)/4*l;i.quad(S+.9,3.9,-d-.05,S-.9,3.9,-d-.05,S-.9,5.3,-d-.05,S+.9,5.3,-d-.05,Kr,w%2)}}let x=d+14;for(;x<160&&t.metresAt(o.cx+s*x,o.cz+r*x)>1.75;)x+=3;const y=o.cx+s*x,_=o.cz+r*x,L=Math.atan2(s,r);i.frame(y,t.yAt(y,_),_,L);/*anOwnBeach1*/if(!globalThis.anOwnBeach){for(const w of[-1,1]){const S=w*32,T=t.yAt(i.wx(S,0),i.wz(S,0))-t.yAt(y,_);i.cyl(S,T,0,.05,.04,4.4,5,Bn),i.quad(S,T+4.4,0,S+.95,T+4.4,0,S+.95,T+3.1,0,S,T+3.1,0,or),i.quad(S,T+3.1,0,S+.95,T+3.1,0,S+.95,T+1.8,0,S,T+1.8,0,ar)}for(const[w,S]of[[-1.5,-5.5],[1.5,-5.5],[-1.5,-8.5],[1.5,-8.5]])i.cyl(w,0,S,.04,.04,2.2,4,De);i.tri(-1.7,2.2,-5.3,1.7,2.2,-5.3,0,3,-7,or),i.tri(1.7,2.2,-8.7,-1.7,2.2,-8.7,0,3,-7,or),i.tri(1.7,2.2,-5.3,1.7,2.2,-8.7,0,3,-7,ar),i.tri(-1.7,2.2,-8.7,-1.7,2.2,-5.3,0,3,-7,ar),i.blob(6,.35,-6,.95,.4,2.1,8,3,P(14238751),P(15755818)),i.box(5.6,.3,-7.9,6.4,.95,-7.5,P(2763308));for(let w=0;w<4;w++)i.box(-7+w*.5,.2,-7.2,-6.85+w*.5,.75,-4.6,w%2?ar:P(3116992));}return i.frame(),{beach:new X(y,t.yAt(y,_),_),seaward:[s,r]}}function af(i,t){const e=i.length/2;let n=0;for(let o=0;o<e;o++){const a=(o+1)%e;n+=i[o*2]*i[a*2+1]-i[a*2]*i[o*2+1]}const s=n>0?1:-1,r=[];for(let o=0;o<e;o++){const a=(o+e-1)%e,l=(o+1)%e;let c=i[o*2]-i[a*2],h=i[o*2+1]-i[a*2+1],u=i[l*2]-i[o*2],d=i[l*2+1]-i[o*2+1];const f=Math.hypot(c,h)||1,p=Math.hypot(u,d)||1;c/=f,h/=f,u/=p,d/=p;const M=-h*s,m=c*s;let g=M-d*s,v=m+u*s;const x=Math.hypot(g,v)||1;g/=x,v/=x;const y=t/Math.max(.45,g*M+v*m);r.push(i[o*2]+g*y,i[o*2+1]+v*y)}return r}function w3(i,t,e,n){i.frame(0,e.floorY,0,0);const s=P(11111014),r=P(15328470),o=P(9410458);let a=1/0;for(let u=0;u<e.poly.length;u+=2)a=Math.min(a,t.yAt(e.poly[u],e.poly[u+1]));const l=e.poly.length/2;i.walls(e.poly,a-e.floorY-.3,3.2,s),i.walls(e.poly,3.2,6.2,r),n.polygons.push(e.poly);const c=af(e.poly,3.2),h=af(e.poly,4.4);for(let u=0;u<l;u++){const d=(u+1)%l;i.quad(e.poly[u*2],6.6,e.poly[u*2+1],e.poly[d*2],6.6,e.poly[d*2+1],c[d*2],6.05,c[d*2+1],c[u*2],6.05,c[u*2+1],o)}if(i.walls(e.poly,6.2,6.6,Wt(r,.92)),i.walls(c,6.05,7.9,Kr,.8),i.cap(c,7.9,Wt(o,1.08)),i.walls(h,7.9,8.3,Wt(o,.9)),i.cap(h,8.3,o),e.street){const u=e.street;i.frame(u.x,e.floorY,u.z,u.heading),i.quad(.6,.3,.06,u.length-.6,.3,.06,u.length-.6,5.6,.06,.6,5.6,.06,Kr,.9),i.box(u.length*.3,3.3,0,u.length*.7,3.5,3.4,P(14263361),void 0,Wt(P(14263361),.8)),fi(i,n,u.length*.3+.3,3.2,.1,0,3.3,De),fi(i,n,u.length*.7-.3,3.2,.1,0,3.3,De)}i.frame()}function An(i,t,e,n,s,r=g3){const o=e.length,a=.035,l=s?o:o-1;/*anLines1*/for(let c=0;c<l;c++){const[h,u]=e[c],[d,f]=e[(c+1)%o];let p=-(f-u),M=d-h;const m=Math.hypot(p,M)||1;p=p/m*n*.5,M=M/m*n*.5;const N=Math.max(1,Math.ceil(m/1.5));let hx=h,hz=u;for(let k=1;k<=N;k++){const dx=h+(d-h)*k/N,dz=u+(f-u)*k/N,y=(q,w)=>t.yAt(q,w)+a;i.quad(hx+p,y(hx+p,hz+M),hz+M,dx+p,y(dx+p,dz+M),dz+M,dx-p,y(dx-p,dz-M),dz-M,hx-p,y(hx-p,hz-M),hz-M,r),hx=dx,hz=dz}}}function S3(i,t,e,n,s){const r=[];for(let x=0;x<n.length;x+=2)r.push([n[x]/10,n[x+1]/10]);const[o,a]=va(n);let l=0,c=0,h=0;for(const[x,y]of r)l+=(x-o)**2,c+=(y-a)**2,h+=(x-o)*(y-a);const u=.5*Math.atan2(2*h,l-c),d=Math.cos(u),f=Math.sin(u);let p=0,M=0;for(const[x,y]of r)p=Math.max(p,Math.abs((x-o)*d+(y-a)*f)),M=Math.max(M,Math.abs(-(x-o)*f+(y-a)*d));p-=5,M-=5;const m=(x,y)=>[o+x*d-y*f,a+x*f+y*d],g=[];for(let x=0;x<72;x++){const y=x/72*Math.PI*2;g.push(m(Math.cos(y)*p,Math.sin(y)*M))}An(t,e,g,.35,!0),An(t,e,[m(-25,-25),m(25,-25),m(25,25),m(-25,25)],.3,!0);const v=x=>Array.from({length:24},(y,_)=>m(Math.cos(_/24*Math.PI*2)*x,Math.sin(_/24*Math.PI*2)*x));An(t,e,v(5),.3,!0),An(t,e,v(1.5),.3,!0);for(const x of[-1,1]){An(t,e,[m(x*p,-3.2),m(x*(p-9),-3.2),m(x*(p-9),3.2),m(x*p,3.2)],.3,!1);const y=[];for(let _=-8;_<=8;_++){const L=_/8*1.05,w=x*(p-50*Math.cos(L)),S=50*Math.sin(L);(w/p)**2+(S/M)**2<1&&y.push(m(w,S))}y.length>2&&An(t,e,y,.3,!1);for(const[_,L]of[[-3.2,9.5],[3.2,9.5],[-9.6,6.2],[9.6,6.2]]){const[w,S]=m(x*p,_);i.frame(w,e.yAt(w,S),S,0),i.cyl(0,0,0,.11,.09,L,6,Bn),i.cyl(0,0,0,.2,.2,1.6,6,_*_<12?P(2973608):P(12597806))}}if(s)for(const[x,y]of[[-.62,-1],[.62,-1],[-.62,1],[.62,1]]){const[_,L]=(w=>/*anTower1*/globalThis.anTower?.(w[0],w[1])??w)(m(x*(p+6),y*(M+9)));i.frame(_,e.yAt(_,L),L,Math.atan2(o-_,a-L)),i.cyl(0,0,0,.28,.16,24,6,De),i.box(-1.7,24,-.2,1.7,25.3,.2,P(4869972)),i.quad(-1.6,24.1,.22,1.6,24.1,.22,1.6,25.2,.22,-1.6,25.2,.22,P(16774876),2.2)}i.frame()}function _3(i,t,e,n,s){const r=[];for(let y=0;y<n.length;y+=2)r.push([n[y]/10,n[y+1]/10]);if(r.length<4)return;if(s==="bowls"){globalThis.anOwnBowls||An(t,e,r,.5,!0,P(15328986));return}const[o,a,l,c]=r,h=Math.hypot(a[0]-o[0],a[1]-o[1])>Math.hypot(l[0]-a[0],l[1]-a[1]),u=h?o:a,d=h?a:l,f=h?l:c,p=h?c:o,M=(y,_)=>{const L=u[0]+(d[0]-u[0])*y,w=u[1]+(d[1]-u[1])*y,S=p[0]+(f[0]-p[0])*y,T=p[1]+(f[1]-p[1])*y;return[L+(S-L)*_,w+(T-w)*_]},m=.14;An(t,e,[M(0,0),M(1,0),M(1,1),M(0,1)],m,!0),An(t,e,[M(0,.125),M(1,.125)],m,!1),An(t,e,[M(0,.875),M(1,.875)],m,!1),An(t,e,[M(.23,.125),M(.23,.875)],m,!1),An(t,e,[M(.77,.125),M(.77,.875)],m,!1),An(t,e,[M(.23,.5),M(.77,.5)],m,!1);const g=M(.5,-.04),v=M(.5,1.04),x=e.yAt(g[0],g[1])+.2;i.frame(0,x,0,0),i.quad(g[0],0,g[1],v[0],0,v[1],v[0],.95,v[1],g[0],.95,g[1],P(2830131)),i.quad(g[0],.95,g[1],v[0],.95,v[1],v[0],1.05,v[1],g[0],1.05,g[1],Bn);for(const y of[g,v])i.cyl(y[0],0,y[1],.06,.06,1.1,5,De);i.frame()}const Ri=[14826299,15764004,15909424,5025616,3117008,8280002].map(P);function L3(i,t,e,n,s){const[r,o]=va(e),a=t.yAt(r,o)+.05,l=s()*Math.PI;/*anRainbow1*/if(n&&globalThis.anOwnRainbow)return;i.frame(r,a,o,l);const c=(d,f,p,M)=>{for(const[m,g]of[[-.9,-.9],[.9,-.9],[.9,.9],[-.9,.9]])i.cyl(d+m,0,f+g,.07,.07,p+2,5,P(8018492));i.box(d-1,p-.1,f-1,d+1,p,f+1,sn,void 0,He),i.cyl(d,p+2,f,1.5,0,1,4,M)};c(-2.2,0,1.5,Ri[0]),c(2.2,0,2.1,Ri[4]),i.box(-1.2,1.4,-.35,1.2,1.5,.35,sn),i.quad(3.2,2.1,-.4,6.4,.15,-.4,6.4,.15,.4,3.2,2.1,.4,Ri[2]),i.quad(-3.2,1.5,.4,-5.6,.15,.4,-5.6,.15,-.4,-3.2,1.5,-.4,Ri[1]);const h=0,u=5.2;for(const d of[-2.2,2.2])i.quad(h+d,0,u-1.1,h+d+.08,0,u-1.1,h+d+.08,2.6,u,h+d,2.6,u,De),i.quad(h+d,0,u+1.1,h+d+.08,0,u+1.1,h+d+.08,2.6,u,h+d,2.6,u,De);i.box(h-2.25,2.55,u-.05,h+2.25,2.65,u+.05,Ri[3]);for(const d of[-1.1,0,1.1])i.box(h+d-.25,.5,u-.1,h+d+.25,.56,u+.1,P(2763308)),i.box(h+d-.24,.56,u-.01,h+d-.22,2.55,u+.01,De,null),i.box(h+d+.22,.56,u-.01,h+d+.24,2.55,u+.01,De,null);if(n){i.cyl(-6.5,0,-5.5,.09,.07,5.2,5,De);for(let d=0;d<6;d++){const f=d/6*Math.PI*2,p=-6.5+Math.cos(f)*3.2,M=-5.5+Math.sin(f)*3.2;i.quad(p-.04,0,M,p+.04,0,M,-6.46,5.1,-5.5,-6.54,5.1,-5.5,P(3104672))}for(let d=0;d<6;d++){const f=-9+d*3.4,p=Ri[d],M=4.6,m=3.3;i.cyl(f,0,-11,.08,.07,M,5,De),i.cyl(f+1.7,0,-7.2,.08,.07,m,5,De),i.tri(f,M,-11,f+3.4,M,-11,f+1.7,m,-7.2,p)}i.cyl(11.399999999999999,0,-11,.08,.07,4.6,5,De),i.cyl(6.5,.3,5.5,1.3,1.3,.12,10,Ri[5],Ri[2]),i.cyl(6.5,0,5.5,.1,.1,1.1,5,De);for(let d=0;d<3;d++)i.blob(9.5+d*1.6,.55,-1.5,.3,.3,.55,5,3,Ri[(d*2+1)%6])}i.frame()}function T3(i,t,e){const n=[];for(let u=0;u<e.length;u+=2)n.push([e[u]/10,e[u+1]/10]);const[s,r]=va(e),o=Math.hypot(n[1][0]-n[0][0],n[1][1]-n[0][1])>Math.hypot(n[2][0]-n[1][0],n[2][1]-n[1][1])?[n[0],n[1]]:[n[1],n[2]],a=Math.atan2(o[1][0]-o[0][0],o[1][1]-o[0][1]),l=Math.hypot(o[1][0]-o[0][0],o[1][1]-o[0][1])/2-1;i.frame(s,t.yAt(s,r)+.1,r,a);const c=P(13092286),h=Wt(c,.88);for(const u of[-1,1]){const d=u*l,f=[[0,0],[1.4,.35],[2.4,1.1],[3,2]];for(let p=0;p<3;p++){const[M,m]=f[p],[g,v]=f[p+1],x=d-u*(3-M),y=d-u*(3-g);u>0?i.quad(-4,m,x,4,m,x,4,v,y,-4,v,y,p%2?c:h):i.quad(4,m,x,-4,m,x,-4,v,y,4,v,y,p%2?c:h)}i.box(-4,0,Math.min(d,d+u*1.2),4,2,Math.max(d,d+u*1.2),h,c)}i.box(-1.5,0,-1.2,1.5,.45,1.2,h,c),i.quad(-1.5,.45,1.2,1.5,.45,1.2,1.5,0,3,-1.5,0,3,c),i.quad(1.5,.45,-1.2,-1.5,.45,-1.2,-1.5,0,-3,1.5,0,-3,c),i.box(3.2,.45,-2.5,3.28,.5,2.5,De),i.frame()}function E3(i,t){const e=t.obb,n=e.w>=e.d,s=(n?e.w:e.d)/2;i.frame(e.cx,t.floorY,e.cz,e.heading);const r=n?s+1.2:0,o=n?0:s+1.2,a=P(15262418);i.box(r-1.4,-1,o-1.4,r+1.4,t.wallH+4.6,o+1.4,a,null),i.cyl(r,t.wallH+4.6,o,2.1,0,4.2,4,P(5922659)),i.box(r-.07,t.wallH+8.8,o-.07,r+.07,t.wallH+10.6,o+.07,Bn),i.box(r-.5,t.wallH+9.8,o-.07,r+.5,t.wallH+9.95,o+.07,Bn),i.frame()}function C3(i,t,e,n){i.frame(e,t.yAt(e,n),n,.4);const s=46;for(let r=0;r<6;r++){const o=r/6*s,a=1.5-r/6*1.1,l=1.5-(r+1)/6*1.1;i.cyl(0,o,0,a,l,s/6,3,r%2?Bn:or)}i.cyl(0,s,0,.08,.05,5,4,De),i.blob(0,s+5.1,0,.3,.3,.3,5,3,P(16726832),void 0,2.5);for(const[r,o]of[[.3,38],[2.4,35],[4.4,40]])i.cyl(Math.cos(r)*.9,o,Math.sin(r)*.9,.55,.55,.35,8,Bn,Bn);i.box(2.5,0,-1.5,5.5,2.6,1.5,P(13619919),P(9080716)),i.frame()}function b3(i,t,e,n,s,r){const o=s.nearest(e,n,60),a=o?Math.atan2(o.px-e,o.pz-n):0;i.frame(e,t.yAt(e,n)+.1,n,a);const l=P(3116874);for(const[c,h]of[[-6,3.5],[6,3.5],[-6,9.5],[6,9.5]])fi(i,r,c,h,.2,0,5,Bn);i.box(-8,5,2,8,5.25,11,Bn,P(14277590),P(15921902),.5),i.box(-8.05,5.25,1.95,8.05,5.9,11.05,l,P(14277590));for(const c of[-4,0,4])i.box(c-1.3,0,6.2,c+1.3,.2,6.8,rr),i.box(c-.4,.2,6.25,c+.4,1.7,6.75,Bn,l),r.polygons.push(di(i,c-.4,6.25,c+.4,6.75));i.frame()}function A3(i,t,e,n,s){if(n>-200&&globalThis.anOwnRainbow){for(let r=0;r<9;r++)s();return}for(let r=0;r<3;r++){const o=e+(s()-.5)*16,a=n+(s()-.5)*16;i.frame(o,t.yAt(o,a)+.05,a,s()*Math.PI),i.box(-1,.7,-.4,1,.78,.4,sn,void 0,He),i.box(-1,.4,-.85,1,.46,-.6,sn,void 0,He),i.box(-1,.4,.6,1,.46,.85,sn,void 0,He),i.box(-.75,0,-.7,-.65,.7,.7,De,null),i.box(.65,0,-.7,.75,.7,.7,De,null)}i.frame()}/*anPoles1*/function ya(i,t,e,anM=.7){if(i.roads.onPavement(t,e,anM))return!1;for(const n of i.footprints){if(Math.hypot(t-n.cx,e-n.cz)>Math.hypot(n.obb.w,n.obb.d)/2+1)continue;const s=n.poly;let r=!1;for(let o=0,a=s.length-2;o<s.length;a=o,o+=2)s[o+1]>e!=s[a+1]>e&&t<(s[a]-s[o])*(e-s[o+1])/(s[a+1]-s[o+1])+s[o]&&(r=!r);if(r)return!1}return!0}function D3(i){if(!i.hasDetail)return null;const{town:t,hf:e,roads:n,paths:s}=i,r=new ae,o=Pe(4411),a=[12597547,3108687,15921902,3426654,9268810,14266938,10134443].map(P),l=P(7301730),c=P(3103290),h=[P(13115434),P(15254046),P(0x6fae2e)],/*anBins1*/stood=[],stand=(x,z,F,a,b,d)=>{const c=Math.cos(F),s=Math.sin(F),C=[[a,-d],[b,-d],[b,d],[a,d],[(a+b)/2,0]].map(([i,j])=>[x+i*c+j*s,z-i*s+j*c]),f=globalThis.anStandY??((p,q)=>e.yAt(p,q)),y=Math.max(...C.map(q=>f(q[0],q[1])));stood.push([r.vertexCount,y,C]);r.frame(x,y,z,F)},u=t.houses,d=Kd(t),f=[];for(let L=0;L<u.length;L+=aa)u[L+5]!==1&&f.push(u[L]/4,u[L+1]/4);const p=f.length;for(const[L,w]of E2)f.push(L,w);for(let L=0;L<f.length;L+=2){const w=f[L],S=f[L+1];if(!i.isDetail(w,S)||i.isClear(w,S))continue;const T=n.nearest(w,S,45),E=o()<.5?-1:1,C=E*(2.5+o()*2.5),N=Math.floor(o()*a.length),R=o()<.7;if(!T||L<p&&d(w,S))continue;const A=T.cls<=3?6.4:3.6;if(T.dist<A+3)continue;const U=(w-T.px)/T.dist,z=(S-T.pz)/T.dist,G=-z,B=U,F=Math.atan2(U,z),Z=T.px+U*A+G*C,$=T.pz+z*A+B*C;if(!i.isClear(Z,$)&&(stand(Z,$,F,-.06,.06,.06),r.box(-.05,-.12,-.05,.05,.95,.05,l),r.box(-.17,.95,-.22,.17,1.22,.22,a[N],Wt(a[N],.8)),R&&!globalThis.anBinSpots)){let k=A-1.1;const X=()=>T.px+U*k+G*(C+E*1.5),Y=()=>T.pz+z*k+B*(C+E*1.5);for(;k<A+2.2&&n.onPavement(X(),Y(),.85);)k+=.15;if(k<A+2.2){const V=X(),q=Y();h.forEach((I,Hi)=>{/*anBinWeek1*//*anBinLid1*/const anW=globalThis.anBinOut?+globalThis.anBinOut(Hi):1;if(!anW)return;const H=Hi<2?Hi:E>0?-1:2;stand(V,q,F,H*.72-.28,H*.72+.28,.33);stood[stood.length-1].push(Hi);globalThis.anBinDraw?globalThis.anBinDraw(r,H*.72,I,{body:c,hex:P,back:anW>1,foot:-.06}):(r.box(H*.72-.28,-.08,-.33,H*.72+.28,.96,.33,c),r.box(H*.72-.3,.96,-.36,H*.72+.3,1.04,.36,I))})}}}/*anBinSpots1*/for(const[V,q,F]of globalThis.anBinSpots||[]){const go=h.map((I,Hi)=>[I,Hi,globalThis.anBinOut?+globalThis.anBinOut(Hi):1]).filter(w=>w[2]);go.forEach(([I,Hi,anW],j)=>{const X=(j-(go.length-1)/2)*1.08;stand(V,q,F,X-.28,X+.28,.33);stood[stood.length-1].push(Hi);globalThis.anBinDraw(r,X,I,{body:c,hex:P,back:anW>1,foot:-.06})})}const M=P(7034692),m=P(5917242),g=P(2829102),v=P(14276303),x=42,y=new ae;for(const L of s){if(L.cls>3||L.flags)continue;const w=L.pts.length/3;let S=x*.4,T=null;for(let E=1;E<w;E++){const C=L.pts[E*3-3],N=L.pts[E*3-1],R=L.pts[E*3],A=L.pts[E*3+2],U=Math.hypot(R-C,A-N);if(S+=U,S<x)continue;S=0;const z=(R-C)/(U||1),G=(A-N)/(U||1),B=L.width/2+(globalThis.anPoleOut??2.5);let F=R+G*B,Z=A-z*B;if(!ya(i,F,Z,globalThis.anPoleM??.7)&&(F=R-G*B,Z=A+z*B,!ya(i,F,Z,globalThis.anPoleM??.7))){T=null;continue}if(!i.isDetail(F,Z)||i.isClear(F,Z)||!e.inside(F,Z,20)){T=null;continue}const sf=t.standFix&&t.standFix[Math.round(F*10)+","+Math.round(Z*10)];(globalThis.anPoleSpots||=[]).push([F,Z]);if(sf===0)continue;sf&&(F=sf[0],Z=sf[1]);const $=e.yAt(F,Z);y.frame(F,$,Z,Math.atan2(z,G)),y.cyl(0,0,0,.15,.1,9.2,6,M),y.box(-1.15,8.45,-.06,1.15,8.58,.06,m);for(const q of[-.95,0,.95])y.box(q-.04,8.58,-.04,q+.04,8.72,.04,v);const V={x:F,y:$+8.72,z:Z,nx:G,nz:-z};if(T&&Math.hypot(V.x-T.x,V.z-T.z)<x*2.15){y.frame();for(const q of[-.95,0,.95]){const I=T.x+T.nx*q,H=T.z+T.nz*q,tt=V.x+V.nx*q,J=V.z+V.nz*q,W=(I+tt)/2,rt=(H+J)/2,mt=(T.y+V.y)/2-.5;for(const[at,xt,wt,St,kt,Vt]of[[I,T.y,H,W,mt,rt],[W,mt,rt,tt,V.y,J]])y.quad(at,xt,wt,St,kt,Vt,St,kt+.035,Vt,at,xt+.035,wt,g),y.quad(at,xt,wt,St,kt,Vt,St+V.nx*.035,kt,Vt+V.nz*.035,at+V.nx*.035,xt,wt+V.nz*.035,g)}}T=V}}if(!r.vertexCount&&!y.vertexCount)return null;const _=new ee(r.build(),Js());if(_.castShadow=!0,_.receiveShadow=!0,_.name="street-detail",_.geometry.userData.keepArrays=!0,_.userData.anStood=stood,y.vertexCount){const L=new ee(y.build(),Js());L.castShadow=!1,L.receiveShadow=!0,L.name="power-poles",_.add(L)}return _}function N3(i){const{town:t,hf:e,paths:n}=i,s=120,r=new Map,o=t.houses;for(let C=0;C<o.length;C+=aa){const N=Math.floor(o[C]/4/s)*4096+Math.floor(o[C+1]/4/s)+8390656;r.set(N,(r.get(N)??0)+1)}const[a,l]=kn(t.meta,-38.63385,145.7285),c=(C,N)=>(r.get(Math.floor(C/s)*4096+Math.floor(N/s)+2048*4097)??0)>=4||Math.hypot(C-a,N-l)<380,h=[];for(const C of n){if(C.cls>2||C.flags)continue;const N=C.cls===0?48:58,R=C.pts.length/3;let A=N*.5,U=1;for(let z=1;z<R;z++){const G=C.pts[z*3-3],B=C.pts[z*3-1],F=C.pts[z*3],Z=C.pts[z*3+2],$=Math.hypot(F-G,Z-B);if(A+=$,A<N)continue;A=0,U=-U;const V=(F-G)/($||1),q=(Z-B)/($||1),I=C.width/2+1.6;let H=F-q*I*U,tt=Z+V*I*U,J=U;!ya(i,H,tt)&&(J=-U,H=F-q*I*J,tt=Z+V*I*J,!ya(i,H,tt))||!c(H,tt)||!e.inside(H,tt,20)||i.isClear(H,tt)||(()=>{const sf=t.standFix&&t.standFix[Math.round(H*10)+","+Math.round(tt*10)];(globalThis.anLampSpots||=[]).push([H,tt]);if(sf===0)return;sf&&(H=sf[0],tt=sf[1]);h.push(H,e.yAt(H,tt),tt,Math.atan2(q*J,-V*J))})()}}const u=new ae,d=P(9278358);u.cyl(0,0,0,.11,.07,8.2,5,d),u.box(-.05,8.1,0,.05,8.22,2.2,d),u.box(-.22,8,1.7,.22,8.14,2.5,P(5922659)),u.quad(-.2,7.99,2.48,.2,7.99,2.48,.2,7.99,1.72,-.2,7.99,1.72,P(16773320),3);const f=h.length/4,p=new je(u.build(),Js(),f),M=document.createElement("canvas");M.width=M.height=64;const m=M.getContext("2d"),g=m.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,214,150,0.85)"),g.addColorStop(.45,"rgba(255,196,120,0.32)"),g.addColorStop(1,"rgba(255,180,100,0)"),m.fillStyle=g,m.fillRect(0,0,64,64);const v=new tc(M);v.colorSpace=Be;const x=new Zn(34,34);x.rotateX(-Math.PI/2);const y=new Tn({map:v,transparent:!0,opacity:0,blending:Ia,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-6,polygonOffsetUnits:-12}),_=new je(x,y,f);_.renderOrder=3;const L=new $t,w=new Pn,S=new X(0,1,0),T=new X(1,1,1),E=new X;for(let C=0;C<f;C++){const N=h[C*4],R=h[C*4+1],A=h[C*4+2],U=h[C*4+3];w.setFromAxisAngle(S,U),p.setMatrixAt(C,L.compose(E.set(N,R,A),w,T));const z=N+Math.sin(U)*2.1,G=A+Math.cos(U)*2.1;_.setMatrixAt(C,L.compose(E.set(z,e.yAt(z,G)+.5,G),w.identity(),T))}return p.castShadow=!1,p.computeBoundingSphere(),_.computeBoundingSphere(),_.onBeforeRender=()=>{y.opacity=ia.value*.9},_.visible=!0,{lights:p,pools:_,poolMat:y}}function R3(i){const{town:t,hf:e,footprints:n,roads:s}=i,r=new hn;r.name="landmarks";const o=new ae,a=new ae,l=Pe(20261111),c={polygons:[],circles:[]},h={group:r,nightMaterials:[],blockers:c};t.piers[0]&&(h.jetty=x3(globalThis.anOwnJetty?{frame(){},quad(){},box(){},cyl(){},blob(){},wx:()=>0,wz:()=>0}:o,e,t.piers[0]));for(const[T,E]of globalThis.anOwnRamp?[]:[[-38.63595,145.73085]]){const[C,N]=kn(t.meta,T,E);v3(o,e,C,N)}const u=n.find(T=>T.name==="Inverloch Surf Life Saving Club");u&&(h.surf=y3(o,e,u,c));const d=n.find(T=>T.name==="The Hub");d&&w3(o,e,d,c);for(const T of n)T.kind==="church"&&E3(o,T);let f=0;for(const T of t.pitches)T.s==="australian_football"?S3(o,a,e,T.p,f++===0):T.s==="tennis"||T.s==="bowls"?_3(o,a,e,T.p,T.s):T.s==="skateboard"&&!globalThis.anOwnSkatePark&&T3(o,e,T.p);const[p,M]=kn(t.meta,-38.63529,145.72876);for(const T of t.playgrounds){const[E,C]=va(T);L3(o,e,T,Math.hypot(E-p,C-M)<60,l)}const[m,g]=kn(t.meta,-38.62462,145.71011);C3(o,e,m,g);const[v,x]=kn(t.meta,-38.63161,145.72943);globalThis.anOwnServo||b3(o,e,v,x,s,c);for(const[T,E]of[[-38.6358,145.72885],[-38.63447,145.72923],[-38.63545,145.72875]]){const[C,N]=kn(t.meta,T,E);A3(o,e,C,N,l)}const y=new ee(o.build(),Js());y.castShadow=!0,y.receiveShadow=!0,r.add(y);const _=a.build();_.deleteAttribute("glow");const L=new ee(_,$s(new Tn({vertexColors:!0,side:be,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-8})));r.add(L);const w=D3(i);w&&r.add(w);const S=N3(i);return r.add(S.lights,S.pools),h.nightMaterials.push(S.poolMat),h}const I3=te.lights_fragment_begin.replace("getDirectionalLightInfo( directionalLight, directLight );",`getDirectionalLightInfo( directionalLight, directLight );
    // The atmosphere owns the scene's only directional light.
    directLight.color *= cloudSunlight(vCoastalWorld);`),P3=`
  vec4 coastalPosition = vec4(transformed, 1.0);
  #ifdef USE_BATCHING
    coastalPosition = batchingMatrix * coastalPosition;
  #endif
  #ifdef USE_INSTANCING
    coastalPosition = instanceMatrix * coastalPosition;
  #endif
  vCoastalWorld = (modelMatrix * coastalPosition).xyz;
`,U3=`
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
`;class O3{constructor(t,e,n,s,r,o,a){k(this,"prepared",new WeakSet);k(this,"inlet",{value:new X});k(this,"mist");this.color=n,this.clouds=r,this.sunDir=o,this.cloudShadowStrength=a,this.inlet.value.set(t,0,e),this.mist={value:Number(s)}}setMist(t){this.mist.value=Number(t)}setWaterLevel(t){this.inlet.value.y=t}add(t){t.traverse(e=>{const{material:n}=e;if(n)for(const s of Array.isArray(n)?n:[n])this.prepare(s)})}addWater(t){this.prepare(t.material,!0)}prepare(t,e=!1){if(!t.toneMapped||this.prepared.has(t)||t instanceof tn&&!e)return;this.prepared.add(t);const n=t.onBeforeCompile,s=t.customProgramCacheKey();t.customProgramCacheKey=()=>s+(e?":coastal-water-cloud":":coastal-haze-cloud"),t.onBeforeCompile=(r,o)=>{n.call(t,r,o),r.uniforms.uCoastalColor=this.color,r.uniforms.uInletCenter=this.inlet,r.uniforms.uCoastalMist=this.mist;const a=e||t instanceof qn||t instanceof Ho||t instanceof om||t instanceof am;a&&Object.assign(r.uniforms,this.clouds.uniforms,{uCloudSunDir:this.sunDir,uCloudShadowStrength:this.cloudShadowStrength});const l=(a?Ed+Zx:"")+U3;e||(r.vertexShader=`varying vec3 vCoastalWorld;
`+r.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
`+P3));const c=e?r.fragmentShader.replace("varying vec3 vW;","").replace("col += uSunColor *",`float sunlight = cloudSunlight(vW);
          col *= mix(1.0, sunlight, 0.22);
          col += uSunColor * sunlight *`):a?r.fragmentShader.replace("#include <lights_fragment_begin>",I3):r.fragmentShader;r.fragmentShader=(e?l.replace(/vCoastalWorld/g,"vW"):l)+c.replace("#include <tonemapping_fragment>",`gl_FragColor.rgb = coastalLight(gl_FragColor.rgb);
#include <tonemapping_fragment>`)},t.needsUpdate=!0}}const lf=330;function gs(i,t){let e=Math.imul(i^t,73244475);return e=Math.imul(e^e>>>16,73244475),((e^e>>>16)>>>0)/4294967296}function lr(i,t){const e=Math.min(1,Math.max(0,i/t));return e*e*(3-2*e)}class z3{constructor(){k(this,"window",0);k(this,"age",0);k(this,"duration",0);k(this,"rain",0);k(this,"wetness",0);k(this,"cover",.38);k(this,"storm",!1)}update(t){this.window=Math.floor(t/lf);this.age=0;this.duration=0;this.storm=!1;this.cover=.38;this.rain=0;this.wetness=0}}const Uc=[18,45],wa=8;class F3{constructor(t,e,n){k(this,"line");k(this,"vertices",new Float32Array((wa+1)*2*3));k(this,"center",new Rt);k(this,"key");k(this,"previousTime");k(this,"arrival");this.inletX=e,this.inletZ=n;const s=new ze;s.setAttribute("position",new Ie(this.vertices,3).setUsage(ss));const r=[];for(let o=0;o<wa;o++){const a=2*o;r.push(a,a+1,a+2,a+1,a+3,a+2)}s.setIndex(r),this.line=new ee(s,new Tn({color:15002367,transparent:!0,depthWrite:!1,side:be})),this.line.material.forceSinglePass=!0,this.line.name="inlet lightning",this.line.visible=!1,t.add(this.line)}shape(t,e){const n=this.inletX+640*(gs(t,3)-.5),s=this.inletZ+490*(gs(t,13)-.5);this.center.set(n,s);const r=Math.atan2(e.x-n,e.z-s),o=Math.cos(r),a=-Math.sin(r);for(let l=0;l<=wa;l++){const c=l/wa,h=n+34*c+33*(gs(t,60+l)-.5),u=s+18*(gs(t,30+l)-.5),d=422-400*c;for(let f=0;f<2;f++){const p=(f?1:-1)*(1.9-c*1.1),M=3*(2*l+f);this.vertices[M]=h+p*o,this.vertices[M+1]=d,this.vertices[M+2]=u+p*a}}this.line.geometry.attributes.position.needsUpdate=!0,this.line.geometry.computeBoundingSphere()}update(t,e,n,s){const r=this.previousTime;this.previousTime=t,this.line.visible=!1;const o=r!==void 0&&t>=r&&t-r<1.5&&!document.hidden;if(o||(this.arrival=void 0),!e.storm||e.age<Uc[0])return 0;const a=e.age>=Uc[1]?1:0,l=e.age-Uc[a],c=e.window*2+a;if(c!==this.key&&(this.key=c,this.shape(c,n),o&&l<.45)){const u=Math.hypot(this.center.x-n.x,110-n.y,this.center.y-n.z);u<6500&&(this.arrival=t-l+Math.max(.35,u/343))}if(this.arrival!==void 0&&t>=this.arrival){this.arrival=void 0;const u=Math.hypot(this.center.x-n.x,this.center.y-n.z);s==null||s(ie.clamp(1-u/7e3,.1,1))}const h=Math.max(0,1-l/.32);return this.line.visible=h>0,this.line.material.opacity=h,h}dispose(){this.line.removeFromParent(),this.line.geometry.dispose(),this.line.material.dispose()}}const cf="dmFyIE8xPU9iamVjdC5kZWZpbmVQcm9wZXJ0eTt2YXIgUDE9KEIsVSxYKT0+VSBpbiBCP08xKEIsVSx7ZW51bWVyYWJsZTohMCxjb25maWd1cmFibGU6ITAsd3JpdGFibGU6ITAsdmFsdWU6WH0pOkJbVV09WDt2YXIgdj0oQixVLFgpPT5QMShCLHR5cGVvZiBVIT0ic3ltYm9sIj9VKyIiOlUsWCk7KGZ1bmN0aW9uKCl7InVzZSBzdHJpY3QiO2NsYXNzIFV7Y29uc3RydWN0b3IodCxvLGUscixpLGMsYSxoLGw9W10sYW5XKXt2KHRoaXMsIm54Iik7dih0aGlzLCJueiIpO3YodGhpcywieSIpO3YodGhpcywieE1pbiIpO3YodGhpcywiek1pbiIpO3YodGhpcywieE1heCIpO3YodGhpcywiek1heCIpO3YodGhpcywiZHgiKTt2KHRoaXMsImR6Iik7dih0aGlzLCJjZWxsWCIpO3YodGhpcywiY2VsbFoiKTtpZih0aGlzLnJhdz10LHRoaXMuZXhwb3N1cmU9byx0aGlzLnc9ZSx0aGlzLmg9cix0aGlzLnNpemVYPWksdGhpcy5zaXplWj1jLHRoaXMucGF0Y2hlcz1sLHRoaXMuY2VsbFg9aS9lLHRoaXMuY2VsbFo9Yy9yLHRoaXMuYW5PeD1hblc/YW5XWzBdOjAsdGhpcy5hbk96PWFuVz9hbldbMV06MCx0aGlzLm54PU1hdGguZmxvb3IoKGUtMSkvYSkrMSx0aGlzLm56PU1hdGguZmxvb3IoKHItMSkvYSkrMSx0aGlzLmR4PXRoaXMuY2VsbFgqYSx0aGlzLmR6PXRoaXMuY2VsbFoqYSx0aGlzLnhNaW49dGhpcy5hbk94LWkvMit0aGlzLmNlbGxYLzIsdGhpcy56TWluPXRoaXMuYW5Pei1jLzIrdGhpcy5jZWxsWi8yLHRoaXMueE1heD10aGlzLnhNaW4rKHRoaXMubngtMSkqdGhpcy5keCx0aGlzLnpNYXg9dGhpcy56TWluKyh0aGlzLm56LTEpKnRoaXMuZHosdGhpcy55PWg/P25ldyBGbG9hdDMyQXJyYXkodGhpcy5ueCp0aGlzLm56KSwhaClmb3IobGV0IHM9MDtzPHRoaXMubno7cysrKWZvcihsZXQgdT0wO3U8dGhpcy5ueDt1KyspdGhpcy55W3MqdGhpcy5ueCt1XT10W3MqYSplK3UqYV0qMS41fXlBdCh0LG8pe2Zvcihjb25zdCBlIG9mIHRoaXMucGF0Y2hlcylpZih0Pj1lLnhNaW4mJnQ8PWUueE1heCYmbz49ZS56TWluJiZvPD1lLnpNYXgpcmV0dXJuIFgoZSx0LG8pO3JldHVybiB0aGlzLmJhc2VZQXQodCxvKX1iYXNlWUF0KHQsbyl7cmV0dXJuIFgodGhpcyx0LG8pfXBhdGNoT3ZlcmxhcHModCxvLGUscil7cmV0dXJuIHRoaXMucGF0Y2hlcy5zb21lKGk9PnQ8aS54TWF4JiZlPmkueE1pbiYmbzxpLnpNYXgmJnI+aS56TWluKX1iaWxpbmVhcih0LG8sZSl7bGV0IHI9KG8tdGhpcy5hbk94K3RoaXMuc2l6ZVgvMikvdGhpcy5jZWxsWC0uNSxpPShlLXRoaXMuYW5Peit0aGlzLnNpemVaLzIpL3RoaXMuY2VsbFotLjU7cjwwP3I9MDpyPnRoaXMudy0xLjAwMDEmJihyPXRoaXMudy0xLjAwMDEpLGk8MD9pPTA6aT50aGlzLmgtMS4wMDAxJiYoaT10aGlzLmgtMS4wMDAxKTtjb25zdCBjPXJ8MCxhPWl8MCxoPXItYyxsPWktYSxzPWEqdGhpcy53K2M7cmV0dXJuKHRbc10qKDEtaCkrdFtzKzFdKmgpKigxLWwpKyh0W3MrdGhpcy53XSooMS1oKSt0W3MrdGhpcy53KzFdKmgpKmx9bWV0cmVzQXQodCxvKXtyZXR1cm4gdGhpcy5iaWxpbmVhcih0aGlzLnJhdyx0LG8pfWV4cG9zdXJlQXQodCxvKXtyZXR1cm4gdGhpcy5iaWxpbmVhcih0aGlzLmV4cG9zdXJlLHQsbyl9aW5zaWRlKHQsbyxlPTApe3JldHVybiB0PnRoaXMueE1pbitlJiZ0PHRoaXMueE1heC1lJiZvPnRoaXMuek1pbitlJiZvPHRoaXMuek1heC1lfX1mdW5jdGlvbiBYKG4sdCxvKXtsZXQgZT0odC1uLnhNaW4pL24uZHgscj0oby1uLnpNaW4pL24uZHo7ZTwwP2U9MDplPm4ubngtMSYmKGU9bi5ueC0xKSxyPDA/cj0wOnI+bi5uei0xJiYocj1uLm56LTEpO2NvbnN0IGk9TWF0aC5taW4oZXwwLG4ubngtMiksYz1NYXRoLm1pbihyfDAsbi5uei0yKSxhPWUtaSxoPXItYyxsPWMqbi5ueCtpLHM9bi55W2xdLHU9bi55W2wrMV0sej1uLnlbbCtuLm54XSxmPW4ueVtsK24ubngrMV07cmV0dXJuIGEraDw9MT9zKyh1LXMpKmErKHotcykqaDpmKyh6LWYpKigxLWEpKyh1LWYpKigxLWgpfWNvbnN0IGoxPVt7ZW5kczpbNDAwMTMsMjc0MzksMjc2MDIsMjA0ODldLHRpZToyNCxhbmNob3JzOltbMTI4MCwxMS44XSxbMTMwMCwxMC44XSxbMTMyMCw5Ljk4XSxbMTMzMCw5LjgxXSxbMTM0MCw5LjY3XSxbMTM1MCw5LjkzXSxbMTM2NSwxMC4xN10sWzEzODAsMTAuNTVdLFsxNDAwLDEwLjc3XV19LHtlbmRzOlstNDc0MywtNDAzLC0yNzcyLC0xMjJdLHRpZToxMixhbmNob3JzOltbNTksMjQuNjJdLFs3NCwyMi42M10sWzg5LDE5LjY5XSxbMTAwLDE3LjddLFsxMTAsMTUuOTVdLFsxMjAsMTQuMTldLFsxMzIsMTIuMDddLFsxNDQsMTAuMjNdXX0se2VuZHM6Wy0zMDIxNCwxMTk2OCwtNDAwMTMsMjEwOTVdLHRpZToyNSxhbmNob3JzOltbMTA4MCw1LjE0XSxbMTEwMCw1LjJdLFsxMTIwLDUuNTddLFsxMTM1LDYuNjVdLFsxMTUwLDguNjFdLFsxMTU1LDkuMjRdLFsxMTY1LDEwLjM1XSxbMTE3NSwxMS42NV0sWzExOTIsMTVdLFsxMjEwLDE4LjRdLFsxMjM1LDIwLjY4XSxbMTI1NSwyMS42M11dfSx7ZW5kczpbLTE3ODU1LDYyMTUsLTE2NzA3LC0yMzczXSx0aWU6OCxhbmNob3JzOltbMTgwLDEzLjY1XSxbMTkyLDE2XSxbMjA0LDE4LjZdLFsyMjAsMjEuMDJdLFsyNDQsMjMuNTNdXX0se2VuZHM6Wy0yODAzMiw2NzI3LC0yNDI3OCw4MTE3XSx0aWU6NyxhbmNob3JzOltbOCwxMS43Ml0sWzE0LDExLjUxXSxbMjMsMTAuMjhdLFszMyw4LjQyXSxbNDMsNi42OV0sWzUyLDUuNTNdXX0se2VuZHM6Wy0zMDEwMywxMTY0NSwtMzUwMjcsMTEyNDRdLHRpZToxMyxhbmNob3JzOltbNDI4LDUuODddLFs0NDIsNy4wOF0sWzQ1NywxMC4yNl0sWzQ3NSwxNC4xOF0sWzQ5NSwxNy42NF0sWzUxMCwxOS4wNV0sWzUyOSwyMC4zOF1dfV0sRTE9LjAxNSxyMT0xLjU7ZnVuY3Rpb24gbzEobil7Y29uc3QgdD1NYXRoLm1heCgwLE1hdGgubWluKDEsbikpO3JldHVybiB0KnQqKDMtMip0KX1mdW5jdGlvbiBrMShuKXtjb25zdCB0PW5bNV07cmV0dXJuIGoxLmZpbmQoKHtlbmRzOm99KT0+b1swXT09PXRbMF0mJm9bMV09PT10WzFdJiZvWzJdPT09dFt0Lmxlbmd0aC0yXSYmb1szXT09PXRbdC5sZW5ndGgtMV0pfWNsYXNzIHYxe2NvbnN0cnVjdG9yKHQsbyl7dih0aGlzLCJzdGFydCIpO3YodGhpcywiZW5kIik7dih0aGlzLCJvdXRlciIpO3YodGhpcywicG9pbnRzIixbXSk7dih0aGlzLCJzbG9wZXMiKTt2KHRoaXMsImhhbGZXaWR0aCIpO3RoaXMucHJvZmlsZT1vLHRoaXMuaGFsZldpZHRoPXRbM10vMjAsdGhpcy5vdXRlcj10aGlzLmhhbGZXaWR0aCtyMSsodFswXTwzPzIwOjEyKTtjb25zdHthbmNob3JzOmUsdGllOnJ9PW87dGhpcy5zdGFydD1lWzBdWzBdLXIsdGhpcy5lbmQ9ZVtlLmxlbmd0aC0xXVswXStyO2NvbnN0IGk9ZS5zbGljZSgxKS5tYXAoKFtoLGxdLHMpPT4obC1lW3NdWzFdKS8oaC1lW3NdWzBdKSk7dGhpcy5zbG9wZXM9W2lbMF1dO2ZvcihsZXQgaD0xO2g8aS5sZW5ndGg7aCsrKXtjb25zdCBsPWlbaC0xXSxzPWlbaF07dGhpcy5zbG9wZXMucHVzaChsKnM+MD8yKmwqcy8obCtzKTowKX10aGlzLnNsb3Blcy5wdXNoKGlbaS5sZW5ndGgtMV0pO2NvbnN0IGM9dFs1XTtsZXQgYT0wO2ZvcihsZXQgaD0yO2g8Yy5sZW5ndGg7aCs9Mil7Y29uc3QgbD1jW2gtMl0vMTAscz1jW2gtMV0vMTAsdT1jW2hdLzEwLWwsej1jW2grMV0vMTAtcyxmPU1hdGguaHlwb3QodSx6KTtpZihmJiZhK2Y+PXRoaXMuc3RhcnQmJmE8PXRoaXMuZW5kKXtjb25zdCB4PU1hdGgubWF4KHRoaXMuc3RhcnQsYSksTT1NYXRoLm1pbih0aGlzLmVuZCxhK2YpO2Zvcihjb25zdCBkIG9mIHRoaXMucG9pbnRzLmxlbmd0aD9bTV06W3gsTV0pdGhpcy5wb2ludHMucHVzaCh7eDpsK3UqKGQtYSkvZix6OnMreiooZC1hKS9mLHM6ZH0pfWErPWZ9fXdlaWdodCh0KXtyZXR1cm4gbzEoTWF0aC5taW4odC10aGlzLnN0YXJ0LHRoaXMuZW5kLXQpL3RoaXMucHJvZmlsZS50aWUpfWRlY2tMaWZ0KHQsbyl7cmV0dXJuIG8rKC4xMS1vKSp0aGlzLndlaWdodCh0KX1lbGV2YXRpb24odCxvKXtjb25zdHthbmNob3JzOmV9PXRoaXMucHJvZmlsZTtsZXQgcj0wO2Zvcig7cisyPGUubGVuZ3RoJiZ0PmVbcisxXVswXTspcisrO2NvbnN0W2ksY109ZVtyXSxbYSxoXT1lW3IrMV0sbD1hLWkscz0odC1pKS9sO3JldHVybihzPDA/YysodC1pKSp0aGlzLnNsb3Blc1tyXTpzPjE/aCsodC1hKSp0aGlzLnNsb3Blc1tyKzFdOmMrKGgtYykqbzEocykrbCpzKigxLXMpKigoMS1zKSp0aGlzLnNsb3Blc1tyXS1zKnRoaXMuc2xvcGVzW3IrMV0pKS1NYXRoLmFicyhvKSpFMX1ncm91bmQodCxvLGUscixpPTApe2NvbnN0IGM9dC5iYXNlWUF0KG8sZSksYT10aGlzLndlaWdodChyKTtyZXR1cm4gYysodGhpcy5lbGV2YXRpb24ocixpKS1jKSphfXNob3VsZGVyKHQsbyxlKXtsZXQgcj10aGlzLm91dGVyKioyLGk9MDtmb3IobGV0IGw9MTtsPHRoaXMucG9pbnRzLmxlbmd0aDtsKyspe2NvbnN0IHM9dGhpcy5wb2ludHNbbC0xXSx1PXRoaXMucG9pbnRzW2xdLHo9dS54LXMueCxmPXUuei1zLnoseD1NYXRoLm1heCgwLE1hdGgubWluKDEsKCh0LXMueCkqeisoby1zLnopKmYpLyh6KnorZipmfHwxKSkpLE09KHQtcy54LXgqeikqKjIrKG8tcy56LXgqZikqKjI7TTxyJiYocj1NLGk9cy5zKyh1LnMtcy5zKSp4KX1jb25zdCBjPXRoaXMud2VpZ2h0KGkpO2lmKCFjKXJldHVybiBlO2NvbnN0IGE9TWF0aC5zcXJ0KHIpLGg9bzEoKHRoaXMub3V0ZXItYSkvKHRoaXMub3V0ZXItdGhpcy5oYWxmV2lkdGgtcjEpKTtyZXR1cm4gZSsodGhpcy5lbGV2YXRpb24oaSxhKS1lKSpjKmh9fWZ1bmN0aW9uIEkxKG4pe2NvbnN0IHQ9azEobik7cmV0dXJuIHQmJm5ldyB2MShuLHQpfWZ1bmN0aW9uIFMxKG4sdCl7Y29uc3Qgbz1bXTtmb3IoY29uc3QgciBvZiB0KXtjb25zdCBpPUkxKHIpO2lmKCFpfHxpLnBvaW50cy5sZW5ndGg8Miljb250aW51ZTtjb25zdCBjPWkucG9pbnRzLm1hcChzPT5zLngpLGE9aS5wb2ludHMubWFwKHM9PnMueiksaD1pLm91dGVyLGw9e2kwOk1hdGgubWF4KDAsTWF0aC5mbG9vcigoTWF0aC5taW4oLi4uYyktaC1uLnhNaW4pL24uZHgpKSxpMTpNYXRoLm1pbihuLm54LTEsTWF0aC5jZWlsKChNYXRoLm1heCguLi5jKStoLW4ueE1pbikvbi5keCkpLGowOk1hdGgubWF4KDAsTWF0aC5mbG9vcigoTWF0aC5taW4oLi4uYSktaC1uLnpNaW4pL24uZHopKSxqMTpNYXRoLm1pbihuLm56LTEsTWF0aC5jZWlsKChNYXRoLm1heCguLi5hKStoLW4uek1pbikvbi5keikpLGdyYWRlczpbaV19O2ZvcihsZXQgcz0wO3M8by5sZW5ndGg7KXtjb25zdCB1PW9bc107aWYobC5pMD49dS5pMXx8dS5pMD49bC5pMXx8bC5qMD49dS5qMXx8dS5qMD49bC5qMSl7cysrO2NvbnRpbnVlfWwuaTA9TWF0aC5taW4obC5pMCx1LmkwKSxsLmkxPU1hdGgubWF4KGwuaTEsdS5pMSksbC5qMD1NYXRoLm1pbihsLmowLHUuajApLGwuajE9TWF0aC5tYXgobC5qMSx1LmoxKSxsLmdyYWRlcy5wdXNoKC4uLnUuZ3JhZGVzKSxvLnNwbGljZShzLDEpLHM9MH1vLnB1c2gobCl9Y29uc3QgZT1NYXRoLmNlaWwoTWF0aC5tYXgobi5keCxuLmR6KS8zKTtyZXR1cm4gby5tYXAoKHtpMDpyLGkxOmksajA6YyxqMTphLGdyYWRlczpofSk9Pntjb25zdCBsPW4ueE1pbityKm4uZHgscz1uLnpNaW4rYypuLmR6LHU9bi54TWluK2kqbi5keCx6PW4uek1pbithKm4uZHosZj0oaS1yKSplKzEseD0oYS1jKSplKzEsTT1uLmR4L2UsZD1uLmR6L2UsQT1uZXcgRmxvYXQzMkFycmF5KGYqeCk7Zm9yKGxldCB5PTA7eTx4O3krKylmb3IobGV0IGI9MDtiPGY7YisrKXtjb25zdCBFPWwrYipNLFM9cyt5KmQsaz1uLmJhc2VZQXQoRSxTKTtsZXQgVD1rO2lmKGI+MCYmYjxmLTEmJnk+MCYmeTx4LTEpZm9yKGNvbnN0IFkgb2YgaClUKz1ZLnNob3VsZGVyKEUsUyxrKS1rO0FbeSpmK2JdPVR9cmV0dXJue2kwOnIsaTE6aSxqMDpjLGoxOmEseE1pbjpsLHpNaW46cyx4TWF4OnUsek1heDp6LG54OmYsbno6eCxkeDpNLGR6OmQseTpBfX0pfWNvbnN0IFQxPVstOTguNjMsLTEzNS43NCwzLDEsLTEwMi4zLC0xMzQuNTUsMywxLC0xMDAuODYsLTEzNy4zMiwzLDEsLTEwMC42NCwtMTM4LjEsMywxLC0xMDAuODYsLTEzOC4zNywzLDEsLTEwMy4yNywtMTM3LjEyLDMsMSwtMTA0LjY3LC0xMzUuODgsMywxLC0xMDQuMTQsLTEzNi42NywzLDEsLTk5LjMyLC0xNDEuMDQsMywxLC05OC4yNSwtMTQzLjEzLDMsMSwtOTcuOSwtMTQ1LjUyLDMsMSwtOTYuOTksLTE0Ni40NiwzLDEsLTk0LjQ2LC0xNDYuNywzLDEsLTkyLjg0LC0xNDkuMTcsMywxLC05NC44NCwtMTQ4Ljk5LDMsMSwtOTIuNTUsLTE0OS43LDMsMSwtOTIuMTIsLTE1MC41NSwzLDEsLTg5LjcxLC0xNTIuOTgsMywxLC05MC4yNSwtMTU0LjUsMywxLC04NS4wOCwtMTU4LjM2LDMsMSwtODUuMjksLTE1OS40OSwzLDEsLTg1LjExLC0xNTkuNywzLDEsLTgxLjEyLC0xNjIuNDcsMywxLC03NC4zNiwtMTY2LjM1LDMsMSwtNzAuMjIsLTE3MC4yLDMsMSwtNjUuOTksLTE3MS42MiwzLDEsLTYyLjE1LC0xNzIuMDYsMywxLC02MC45MSwtMTcyLjQ5LDMsMSwtNTMuMzEsLTE3OC40MywzLDEsLTUyLjg4LC0xNzkuMjUsMywxLC01MS4wOCwtMTgwLjUzLDMsMSwtNTEuMTgsLTE4MS40NSwzLDEsLTUwLjQsLTE4Mi4xNywzLDEsLTQ0LjQsLTE4NC4wNywzLDEsLTMyLjEyLC0xODkuNTYsMywxLC0zMS42OSwtMTg5LjUyLDMsMSwtMjkuNjIsLTE4Ny42MiwzLDEsLTI5LjA5LC0xODcuNDYsMywxLC0xNi42MywtMTkyLjYsMywxLC0xMy45LC0xODkuNzMsMywxLC0xMC43OSwtMTg3LjE1LDMsMSwtNy4zOCwtMTg2LjAyLDMsMSwtNy4zOSwtMTg1LjEyLDMsMSwtNy45LC0xODMuMzIsMywxLC0xMC43NywtMTgwLjA4LDMsMSwtOS45MywtMTc5LjA5LDMsMSwtMTAuNSwtMTc2LjM0LDMsMSwtMTEuMDYsLTE3NS42OSwzLDEsLTguMjYsLTE2OC40OCwzLDEsLTcuNjMsLTE2Ny43MywzLDEsLTYuNTMsLTE2Ny4yNCwzLDEsLTYuNTksLTE2MC4wMSwzLDEsLTUuMjUsLTE1OC45OSwzLDEsLTcuMDcsLTE1OC4xNSwzLDEsLTkuMDksLTE1NC4xMiwzLDEsLTkuNDIsLTE1My45NCwzLDEsLTkuNTMsLTE0OS4wMiwzLDEsLTkuOTksLTE0NS41OCwzLDEsLTguMTgsLTE0My40MiwzLDEsLTMuNiwtMTQ4Ljc4LDMsMSwtMy4zOSwtMTQ4Ljc2LDMsMSwtMy40LC0xNTAuMzYsMywxLC0uMTEsLTE1Ni4xNiwzLDEsMS4yMywtMTU4LjM0LDMsMSwyLjY2LC0xNTkuMzUsMywxLDMuMzYsLTE2NC4wNSwzLDEsMy45NiwtMTY1LjY4LDMsMSw1LjE1LC0xNjUuOTYsMywxLDcuMTMsLTE2NiwzLDEsMTEuNDEsLTE2NS42MywzLDEsMTEuNjcsLTE2My44OSwzLDEsMTIuNDcsLTE2Mi4xNywzLDEsMTcuOTgsLTE2MC44OCwzLDEsMjkuODMsLTE2NC4xNCwzLDEsMzEuMTksLTE2NC44MywzLDEsMzUuMjMsLTE2NS40MSwzLDEsMzUuMDgsLTE2Ni40NiwzLDEsMzYuMjQsLTE3MC43MywzLDEsMzUuOTYsLTE3My45NiwzLDEsMzYuOTUsLTE3Ni40MywzLDEsMzUuMDksLTE3Ny4zOSwzLDEsMjkuMzEsLTE3OS41NywzLDEsMjkuMywtMTc5LjMyLDMsMSwyNC43LC0xNzkuMjUsMywxLDIzLjk1LC0xODAuNTMsMywxLDIzLjM0LC0xODIuNjIsMywxLDIzLjQ1LC0xODMsMywxLDI0LjczLC0xODMuMzEsMywxLDMxLjMxLC0xODMuNiwzLDEsMzMuMDYsLTE4NC42LDMsMSwzNC41NiwtMTg2LjU0LDMsMSwzOS43NywtMTk0LjUyLDMsMSwzOS45NiwtMTk0LjQ2LDMsMSwzOS44NywtMTk0LjY2LDMsMSw0NC4xOSwtMTk4Ljg0LDMsMSw0NC41MywtMTk5Ljk4LDMsMSw0NC4yNCwtMjAwLjQ3LDMsMSw0MS40MywtMjAxLjkyLDMsMSwzNi40MSwtMjAzLjU4LDMsMSwzNS40NiwtMjA0LjI4LDMsMSwzNS45MSwtMjA0LjY2LDMsMSw0MC42NywtMjA1LjI1LDMsMSw1MS41NCwtMjAyLjI0LDMsMSw1OC4xMiwtMTk5LjI3LDMsMSw2MC40MSwtMTk3LjkxLDMsMSw2NC4zNywtMTkzLjUsMywxLDY4LjI1LC0xOTIuODgsMywxLDcwLjk3LC0xOTEuMzMsMywxLDcyLjY2LC0xOTAuMjMsMywxLDc5LjU1LC0xODQuMjcsMywxLDgwLjUsLTE4Mi43MiwzLDEsODEuNTQsLTE4My4yOSwzLDEsODUuODIsLTE4MC4wNywzLDEsLTUyLjI0LC0xODEuNDEsMy4yLDEsLTUxLjg4LC0xODEuNDgsMy4yLDEsLTUwLjAxLC0xODMuMTgsMy4yLDEsLTQ0LjQxLC0xODQuOTIsMy4yLDEsLTM2LjIyLC0xODguNDgsMy4yLDEsLTM0LjYzLC0xODkuNjUsMy4yLDEsLTMyLjE0LC0xOTAuNjEsMy4yLDEsLTI5LjkyLC0xOTEuMjYsMy4yLDEsLTI4LjQ4LC0xODkuOTksMy4yLDEsLTI4LjEsLTE4OS45OSwzLjIsMSwtMTguNzgsLTE5My45NiwzLjIsMSwtMTUuNzQsLTE5NC40NywzLjIsMSwtMTEuNTUsLTE5Ni4xMiwzLjIsMSwtOS42NywtMTk0LjE0LDMuMiwxLC0yLjI4LC0xOTEuMjQsMy4yLDEsLTMuODksLTE4Mi44OCwzLjIsMSwtNC42MywtMTgyLjA2LDMuMiwxLC0yLC0xNzkuMTYsMy4yLDEsLTIuMTQsLTE3OC42NiwzLjIsMSwtNC4wNywtMTc2LjU3LDMuMiwxLC00LjM5LC0xNzUuODEsMy4yLDEsLTIuODUsLTE3MS42NiwzLjIsMSwtLjMxLC0xNzAuOTcsMy4yLDEsNi40NCwtMTc1Ljk3LDMuMiwxLDYuMTMsLTE3Ny4zOSwzLjIsMSw0LjIxLC0xNzkuMzgsMy4yLDEsNS43NSwtMTgyLjI3LDMuMiwxLDUuNzEsLTE4Mi43OSwzLjIsMSw0Ljk0LC0xODMuOTgsMy4yLDEsMS40MSwtMTg4LjA3LDMuMiwxLC44NiwtMTg4Ljk5LDMuMiwxLC44LC0xODkuNTcsMy4yLDEsMS4xNywtMTg5LjcyLDMuMiwxLDIuMiwtMTg5LjU1LDMuMiwxLDguMDksLTE4Ni45NiwzLjIsMSw5LjM2LC0xODYuNzMsMy4yLDEsMTEuMSwtMTg3Ljk0LDMuMiwxLDEzLjM4LC0xOTAuMSwzLjIsMSwxNC43OSwtMTkzLjA1LDMuMiwxLDE2LjMxLC0xOTQuNTIsMy4yLDEsMTkuNDcsLTE5Ny4yLDMuMiwxLDIzLjgyLC0xOTkuMTcsMy4yLDEsMjUuNiwtMjAzLjcyLDMuMiwxLDI2LjIsLTIwNC43LDMuMiwxLDI3Ljc4LC0yMDQuOTMsMy4yLDEsMzMuMzEsLTIwNC43OSwzLjIsMSw0MS4xNywtMjA2LjE5LDMuMiwxLDUxLjgsLTIwMy4zMywzLjIsMSw1OC4zLC0yMDAuNDIsMy4yLDEsNjYuMjIsLTE5NS43MywzLjIsMSw2Ni43MiwtMTk1LjE4LDMuMiwxLDY3LjE4LC0xOTUuMTIsMy4yLDEsNzMuNzgsLTE5MS4yLDMuMiwxLDc4LjkxLC0xODYuOSwzLjIsMSw3OS41NCwtMTg3LjExLDMuMiwxLDgxLjc4LC0xODUuMzcsMy4yLDEsODMuMywtMTg1LjA5LDMuMiwxLDgzLjUsLTE4NC42NiwzLjIsMSw4NS44MiwtMTgzLjAzLDMuMiwxLDg1LjgyLC0xODUuNzIsMy40LDEsODUuNDIsLTE4Ni4xMiwzLjQsMSw4Mi4xOCwtMTg2Ljc1LDMuNCwxLDc1Ljc2LC0xOTEuNjMsMy40LDEsNTkuOTEsLTIwMC40NywzLjQsMSw1OC4yNiwtMjAxLjY5LDMuNCwxLDUyLjAzLC0yMDQuNDMsMy40LDEsNDEuOTcsLTIwNy4xMywzLjQsMSwzMi45NSwtMjA1Ljc2LDMuNCwxLDE3Ljk1LC0yMDUuNTgsMy40LDEsMTUuMDcsLTIwMy4xMSwzLjQsMSw5LjM1LC0xOTQuNDcsMy40LDEsNy44MSwtMTk1LjA1LDMuNCwxLC0uNjEsLTE5NC45OSwzLjQsMSwtNiwtMTk4LjY3LDMuNCwxLC04LjA1LC0xOTguNTYsMy40LDEsLTE2LjAxLC0xOTUuNDIsMy40LDEsLTIzLjc4LC0xOTQuMDcsMy40LDEsLTI3LjI2LC0xOTIuNDksMy40LDEsLTI4LjA0LC0xOTIuOTMsMy40LDEsLTM0LjU2LC0xOTAuNzQsMy40LDEsLTM2LjU1LC0xODkuMiwzLjQsMSwtNDEuNDgsLTE4NywzLjQsMSwtNDQuNDIsLTE4NS43NSwzLjQsMSwtNDkuNjksLTE4NC4xNywzLjQsMSwtNTIuMDEsLTE4Mi4wOSwzLjQsMSwtNTIuODksLTE4MS45MiwzLjQsMSwxNi40OCwtMjA2Ljg4LDMuNiwxLDE1Ljg4LC0yMDYsMy42LDEsMTMuMTUsLTIwNC4zNiwzLjYsMSwxMy4xMywtMjAzLjk4LDMuNiwxLDguNiwtMTk3LjE0LDMuNiwxLDQuMjcsLTE5OC43LDMuNiwxLC44MywtMTk4LjY4LDMuNiwxLC0xLjQsLTIwMC4xOSwzLjYsMSwtNy4zMSwtMTk5LjU5LDMuNiwxLC03LjgsLTE5OS43NiwzLjYsMSwtMTYuMzcsLTE5Ni4zMywzLjYsMSwtMjQuMzUsLTE5NS4xMSwzLjYsMSwtMjQuODEsLTE5NC43NSwzLjYsMSwtMjcuMzksLTE5NC4xOCwzLjYsMSwtMzQuODQsLTE5MS42NywzLjYsMSwtMzcuNzIsLTE4OS41MSwzLjYsMSwtNDQuNDMsLTE4Ni42LDMuNiwxLC00OS4xOSwtMTg1LjI0LDMuNiwxLC01Mi4xMiwtMTgyLjcyLDMuNiwxLC01My41MiwtMTgyLjQ0LDMuNiwxLDE2LjQ0LC0yMDcuNDQsMy44LDEsMTUuNzksLTIwNy4zOCwzLjgsMSwxNS40MiwtMjA2LjYyLDMuOCwxLDkuNTksLTIwMy4xMywzLjgsMSw5LjUsLTIwMi4zLDMuOCwxLDcuODMsLTE5OS44MSwzLjgsMSw2LjcsLTE5OS45OCwzLjgsMSwzLjU0LC0yMDEuMjIsMy44LDEsMy4zNCwtMjAxLjMyLDMuOCwxLDMuMzUsLTIwMS43MiwzLjgsMSwtNi43NiwtMjAwLjY2LDMuOCwxLC03LjU2LC0yMDAuOTQsMy44LDEsLTksLTIwMC4xMiwzLjgsMSwtMTYuNzcsLTE5Ny4yNCwzLjgsMSwtMjMuMywtMTk2LjEyLDMuOCwxLC0yNC41LC0xOTYuMjQsMy44LDEsLTI1LjM3LC0xOTUuNTEsMy44LDEsLTI4LjY0LC0xOTQuNzgsMy44LDEsLTM0LjgsLTE5Mi43NCwzLjgsMSwtMzUuNzYsLTE5Mi4zMywzLjgsMSwtMzguNTUsLTE5MCwzLjgsMSwtNDQuNDQsLTE4Ny40NCwzLjgsMSwtNDguODQsLTE4Ni4yNCwzLjgsMSwtNTIuMjIsLTE4My4zNSwzLjgsMSwtNTQuMTcsLTE4Mi45NiwzLjgsMSwxNi40MSwtMjA4LDQsMSwxNS4yOCwtMjA3Ljg5LDQsMSwxNC45NiwtMjA3LjI2LDQsMSw3Ljg4LC0yMDMuMDUsNCwxLDYuMDIsLTIwMy4yMSw0LDEsMS45OSwtMjAyLjk3LDQsMSwxLjA2LC0yMDIuNDcsNCwxLC02LjI1LC0yMDEuNzIsNCwxLC03LjMsLTIwMi4xNCw0LDEsLTkuMzQsLTIwMC45Niw0LDEsLTEwLjUxLC0yMDAuNzIsNCwxLC0xNy4xLC0xOTguMTYsNCwxLC0yMi43NCwtMTk3LjE4LDQsMSwtMjQuNjksLTE5Ny4zNiw0LDEsLTI1Ljg2LC0xOTYuMzEsNCwxLC0yOS43NSwtMTk1LjQzLDQsMSwtMzUuOTgsLTE5My4zMSw0LDEsLTM5LjM3LC0xOTAuNDcsNCwxLC00NC40NSwtMTg4LjI3LDQsMSwtNDguMzUsLTE4Ny4zMSw0LDEsLTUyLjQsLTE4My45Myw0LDEsLTU0LjgxLC0xODMuNDgsNCwxLDE2LjM3LC0yMDguNTUsNC4yLDEsMTQuNzUsLTIwOC40LDQuMiwxLDE0LjUxLC0yMDcuODksNC4yLDEsMTQuMTgsLTIwNy45MSw0LjIsMSw4LjYxLC0yMDQuNDksNC4yLDEsNS45MiwtMjA0LjU4LDQuMiwxLDIuMDMsLTIwNC4zMSw0LjIsMSwuNDcsLTIwMy40Myw0LjIsMSwtNS4wNCwtMjAyLjgzLDQuMiwxLC01Ljg2LC0yMDIuOCw0LjIsMSwtNy4wNywtMjAzLjMyLDQuMiwxLC05LjY1LC0yMDEuODMsNC4yLDEsLTExLjE4LC0yMDEuNSw0LjIsMSwtMTcuNDQsLTE5OS4wOCw0LjIsMSwtMjIuMiwtMTk4LjI1LDQuMiwxLC0yNC44NiwtMTk4LjQ5LDQuMiwxLC0yNi40OCwtMTk3LjA1LDQuMiwxLC0zMS4wNywtMTk2LjAxLDQuMiwxLC0zNi4yNywtMTk0LjI1LDQuMiwxLC00MC4yLC0xOTAuOTYsNC4yLDEsLTQ0LjQ2LC0xODkuMTIsNC4yLDEsLTQ4LjAxLC0xODguMyw0LjIsMSwtNTIuNTIsLTE4NC41NSw0LjIsMSwtNTUuNDUsLTE4NCw0LjIsMSwxNi4zNCwtMjA5LjExLDQuNCwxLDE0LjIzLC0yMDguOTEsNC40LDEsMTQuMDUsLTIwOC41Myw0LjQsMSwxMy42NCwtMjA4LjU0LDQuNCwxLDkuMzQsLTIwNS45NCw0LjQsMSw1LjczLC0yMDUuOTUsNC40LDEsMi4xNSwtMjA1LjY1LDQuNCwxLC0uMTMsLTIwNC4zOCw0LjQsMSwtMy44MiwtMjAzLjk1LDQuNCwxLC01LjM1LC0yMDMuODcsNC40LDEsLTYuODMsLTIwNC41MSw0LjQsMSwtMTAuMDIsLTIwMi42Nyw0LjQsMSwtMTEuODksLTIwMi4yNyw0LjQsMSwtMTcuODEsLTIwMCw0LjQsMSwtMjEuNywtMTk5LjMyLDQuNCwxLC0yNS4wMywtMTk5LjYxLDQuNCwxLC0yNy4wNCwtMTk3LjgyLDQuNCwxLC0zMi4zMywtMTk2LjYxLDQuNCwxLC0zNi42MiwtMTk1LjE2LDQuNCwxLC00MC44OSwtMTkxLjUyLDQuNCwxLC00NC40NywtMTg5Ljk1LDQuNCwxLC00Ny42NywtMTg5LjMsNC40LDEsLTUyLjY1LC0xODUuMTYsNC40LDEsLTU2LjA5LC0xODQuNTIsNC40LDEsMTYuMzEsLTIwOS42Nyw0LjYsMSwxMy43LC0yMDkuNDIsNC42LDEsMTMuNiwtMjA5LjE2LDQuNiwxLDEzLjA5LC0yMDkuMTgsNC42LDEsMTAuMjQsLTIwNy40Miw0LjYsMSw1LjY0LC0yMDcuMzIsNC42LDEsMi4xOCwtMjA2Ljk3LDQuNiwxLC0uODksLTIwNS4zLDQuNiwxLC00Ljc1LC0yMDQuOTMsNC42LDEsLTYuNTYsLTIwNS43LDQuNiwxLC0xMC4zNywtMjAzLjUxLDQuNiwxLC0xMi41NCwtMjAzLjA2LDQuNiwxLC0xOC40NywtMjAwLjg1LDQuNiwxLC0yMS4yMSwtMjAwLjM4LDQuNiwxLC0yNS4yLC0yMDAuNzQsNC42LDEsLTI3LjY1LC0xOTguNTcsNC42LDEsLTMzLjU2LC0xOTcuMjMsNC42LDEsLTM3LjAxLC0xOTYuMDUsNC42LDEsLTQxLjg2LC0xOTEuOTIsNC42LDEsLTQ0LjQ4LC0xOTAuNzksNC42LDEsLTQ3LjU2LC0xOTAuMSw0LjYsMSwtNTIuNzgsLTE4NS43OCw0LjYsMSwtNTYuNzMsLTE4NS4wMiw0LjYsMSwxNi4yOCwtMjEwLjIzLDQuOCwxLDEyLjU1LC0yMDkuODEsNC44LDEsMTEuMDUsLTIwOC44Nyw0LjgsMSw1LjQ5LC0yMDguNjksNC44LDEsMi4yOCwtMjA4LjMyLDQuOCwxLC0uMTcsLTIwNi44NCw0LjgsMSwtMS44MSwtMjA2LjIsNC44LDEsLTQuMjIsLTIwNiw0LjgsMSwtNi4zNCwtMjA2Ljg5LDQuOCwxLC0xMC42NiwtMjA0LjM5LDQuOCwxLC0xMy4yNSwtMjAzLjgzLDQuOCwxLC0xOC44OSwtMjAxLjc1LDQuOCwxLC0yMC43NiwtMjAxLjQ1LDQuOCwxLC0yNS4zNywtMjAxLjg2LDQuOCwxLC0yOC4xOSwtMTk5LjM0LDQuOCwxLC0zNC45LC0xOTcuODEsNC44LDEsLTM3LjMyLC0xOTYuOTgsNC44LDEsLTQyLjY4LC0xOTIuNDEsNC44LDEsLTQ3Ljc3LC0xOTAuNjYsNC44LDEsLTUyLjg4LC0xODYuNDEsNC44LDEsLTU3LjM3LC0xODUuNTQsNC44LDEsMTYuMjQsLTIxMC43OCw1LDEsMTEuODIsLTIxMC4zMiw1LDEsNS4zNSwtMjEwLjA2LDUsMSwyLjQsLTIwOS42Niw1LDEsLTEuMTksLTIwNy41OSw1LDEsLTIuODYsLTIwNy4xLDUsMSwtMy44LC0yMDcuMSw1LDEsLTYuMSwtMjA4LjA3LDUsMSwtMTEuMDYsLTIwNS4yMiw1LDEsLTEzLjkxLC0yMDQuNjEsNSwxLC0xOS40NiwtMjAyLjYyLDUsMSwtMjAuNDgsLTIwMi41Myw1LDEsLTI1LjU0LC0yMDIuOTgsNSwxLC0yOC43NSwtMjAwLjEyLDUsMSwtMzcuNjgsLTE5Ny44OCw1LDEsLTQzLjUyLC0xOTIuOSw1LDEsLTQ4LjAxLC0xOTEuMiw1LDEsLTUzLjA1LC0xODcsNSwxLC01OC4wMSwtMTg2LjA2LDUsMSwxNi4yMSwtMjExLjMzLDUuMiwxLDE0Ljk4LC0yMTEuMjMsNS4yLDEsMTUsLTIxMS41MSw1LjIsMSwxMi4xOSwtMjExLjgzLDUuMiwxLDkuNDIsLTIxMS43LDUuMiwxLDguODUsLTIxMi4xNyw1LjIsMSwzLjM4LC0yMTIuNzEsNS4yLDEsMy4yNCwtMjExLjA5LDUuMiwxLDIuMDMsLTIxMS4xMSw1LjIsMSwyLjA4LC0yMTAuNjksNS4yLDEsMS42NSwtMjEwLjM1LDUuMiwxLC0yLjUzLC0yMDguMiw1LjIsMSwtMy4xNywtMjA4LjE0LDUuMiwxLC01LjgxLC0yMDkuMjcsNS4yLDEsLTExLjQsLTIwNi4wNiw1LjIsMSwtMTQuNjMsLTIwNS4zOSw1LjIsMSwtMTkuMjUsLTIwMy42Niw1LjIsMSwtMjUuNzEsLTIwNC4xMSw1LjIsMSwtMjguMDIsLTIwMi4wMyw1LjIsMSwtMzEuMDMsLTIwMC41Niw1LjIsMSwtMzgsLTE5OC44MSw1LjIsMSwtNDQuMzUsLTE5My4zOCw1LjIsMSwtNDguMjMsLTE5MS43NSw1LjIsMSwtNTMuMTcsLTE4Ny42Miw1LjIsMSwtNTguNjUsLTE4Ni41OCw1LjIsMSwtNTMuOTIsLTE4MC42NiwzLjQsMSwtNTQuNDYsLTE3OS42MywzLjQsMSwtNTcuMTUsLTE3OC4yMSwzLjQsMSwtNjIuNTIsLTE3NCwzLjQsMSwtNjUuODEsLTE3My41NCwzLjQsMSwtNzQuNDEsLTE3MC41NiwzLjQsMSwtNzYuNTUsLTE2OC40NywzLjQsMSwtODAuOTEsLTE2NS45MywzLjQsMSwtODguMjMsLTE2MC43OCwzLjQsMSwtODguMTcsLTE2MCwzLjQsMSwtOTMuNTksLTE1NS44OCwzLjQsMSwtOTQuOTUsLTE1NC45LDMuNCwxLC05Ni4wOCwtMTU0LjY1LDMuNCwxLC05Ni43NCwtMTUzLjk0LDMuNCwxLC05OC44NywtMTUyLjg3LDMuNCwxLC0xMDMuNjksLTE0Ni4yNiwzLjQsMSwtMTA4LjQyLC0xNDMuMDYsMy40LDEsLTExNS4xOSwtMTQxLjM4LDMuNCwxLC0xMTcuOTUsLTEzOS43OCwzLjQsMSwtMTE5LjU5LC0xNDAuNTYsMy40LDEsLTEyMC4wNSwtMTQxLjEzLDMuNCwxLC0xMjMuMDksLTE0My40MSwzLjQsMSwtMTI0LjE0LC0xNDMuNzYsMy40LDEsLTEyOS4zNiwtMTQxLjU1LDMuNCwxLC0xMzAuNzUsLTE0MS41NywzLjQsMSwtMTMyLjI2LC0xNDAuNjIsMy40LDEsLTEzMi44OSwtMTQwLjUyLDMuNCwxLC0xMzIuNzMsLTE0MC4yMiwzLjQsMSwtMTM0LjE2LC0xMzkuMzcsMy40LDEsLTEzNS42OSwtMTM5LjQ2LDMuNCwxLC0xMzcuOTIsLTEzOC4yOCwzLjQsMSwtMTQ2LjY5LC0xMzAuMywzLjQsMSwtMTUxLjIxLC0xMjYuOTcsMy40LDEsLTE1MS40MiwtMTI2LjMsMy40LDEsLTE1My43LC0xMjQuMTksMy40LDEsLTE1NS4yMSwtMTIwLjUsMy40LDEsLTE1NS43NCwtMTE4LjE2LDMuNCwxLC0xNTcsLTExNS41MSwzLjQsMSwtMTYwLjkyLC0xMDkuNjQsMy40LDEsLTE2My44MywtMTA2LjE5LDMuNCwxLC0xNjQuOTMsLTEwNS44LDMuNCwxLC01My4yOSwtMTgwLjE4LDMuMiwxLC01My44OCwtMTc5LjAzLDMuMiwxLC01NS40MSwtMTc4LjIzLDMuMiwxLC02MS44LC0xNzMuMTgsMy4yLDEsLTY1Ljg3LC0xNzIuNTksMy4yLDEsLTcyLjM1LC0xNzAuMzcsMy4yLDEsLTc1LjQzLC0xNjcuNDMsMy4yLDEsLTgwLjc2LC0xNjQuMzcsMy4yLDEsLTg2LjgsLTE2MC4xMywzLjIsMSwtODYuNTksLTE1OS4yMSwzLjIsMSwtOTQuMzYsLTE1My4zOCwzLjIsMSwtOTQuMjYsLTE1My4wOCwzLjIsMSwtOTUuMjYsLTE1Mi4wOCwzLjIsMSwtOTUuNSwtMTUyLjIyLDMuMiwxLC05NS45MywtMTUxLjc1LDMuMiwxLC05OC4xMywtMTUwLjU1LDMuMiwxLC0xMDEuMDksLTE0Ni41MywzLjIsMSwtMTAyLjcyLC0xNDQuNzUsMy4yLDEsLTEwOS4zOCwtMTQwLjM1LDMuMiwxLC0xMTMuNTIsLTEzOC4wOCwzLjIsMSwtMTE5LjIsLTEzNC40LDMuMiwxLC0xMjAuNDYsLTEzNC4xNywzLjIsMSwtMTIwLjgxLC0xMzQuNjksMy4yLDEsLTEyNS44NywtMTM3LjA1LDMuMiwxLC0xMjcuNDgsLTEzOS4wNCwzLjIsMSwtMTI4LjYyLC0xMzkuODUsMy4yLDEsLTEzMC4yMiwtMTM5LjIxLDMuMiwxLC0xMzEuNzEsLTEzOS4yMywzLjIsMSwtMTMxLjY0LC0xMzguNzEsMy4yLDEsLTEzMi40NywtMTM4LjMzLDMuMiwxLC0xMzIuNzIsLTEzNS4zNCwzLjIsMSwtMTMzLjg5LC0xMzUuNCwzLjIsMSwtMTM2LjksLTEzNC4xNiwzLjIsMSwtMTM5LjgzLC0xMjkuMTUsMy4yLDEsLTE0My4yNiwtMTI2LjUyLDMuMiwxLC0xNTAuNTUsLTExOC45NiwzLjIsMSwtMTUxLjQ2LC0xMTYuNzUsMy4yLDEsLTE1Ni43LC0xMDkuMjcsMy4yLDEsLTE1Ny45NiwtMTA3LjAxLDMuMiwxLC0xNTkuMDUsLTEwNS43OSwzLjIsMSwtMTU5LjQxLC0xMDQuNjIsMy4yLDEsLTE2My4xLC0xMDMuNTksMy4yLDEsLTE2My43OSwtMTAzLjAzLDMuMiwxLC0xNjQuNzYsLTEwMi43OCwzLjIsMSwtNTQuNTYsLTE4MS4xNSwzLjYsMSwtNTUuMDMsLTE4MC4yMywzLjYsMSwtNTguOTEsLTE3OC4xOSwzLjYsMSwtNjMuMTQsLTE3NC44NSwzLjYsMSwtNjUuNzUsLTE3NC41LDMuNiwxLC03Ni4zMiwtMTcwLjg0LDMuNiwxLC03Ny43NCwtMTY5LjQ3LDMuNiwxLC04MC4zNCwtMTY3Ljk3LDMuNiwxLC04OS44NSwtMTYxLjI4LDMuNiwxLC04OS43NSwtMTYwLjgsMy42LDEsLTk0LjE3LC0xNTcuNDMsMy42LDEsLTk3LjEsLTE1Ni42MiwzLjYsMSwtOTcuNTIsLTE1Ni4xNiwzLjYsMSwtOTkuNzIsLTE1NS4xMiwzLjYsMSwtMTA0Ljc1LC0xNDcuODMsMy42LDEsLTEwNS4zMiwtMTQ3LjE4LDMuNiwxLC0xMDcsLTE0Ni4wNiwzLjYsMSwtMTExLjk0LC0xNDQuODEsMy42LDEsLTExNy44MSwtMTQ2LjgsMy42LDEsLTExOS4xNywtMTQ3LjcyLDMuNiwxLC0xMjguNSwtMTQzLjg5LDMuNiwxLC0xMjkuNjMsLTE0My45LDMuNiwxLC0xMzAuODIsLTE0My4xMywzLjYsMSwtMTM0LjgzLC0xNDIuNDYsMy42LDEsLTEzNy4wOSwtMTQwLjk0LDMuNiwxLC0xMzkuMDgsLTE0MC4xNiwzLjYsMSwtMTQ3LjE4LC0xMzMuMDMsMy42LDEsLTE0OC4yMiwtMTMyLjM2LDMuNiwxLC0xNDksLTEzMS40MiwzLjYsMSwtMTUxLjkzLC0xMjkuMzEsMy42LDEsLTE1Mi42NywtMTI2Ljg2LDMuNiwxLC0xNTQuNjYsLTEyNC45LDMuNiwxLC0xNTYuNDQsLTEyMy4zNCwzLjYsMSwtMTU3LjMsLTEyMy40NiwzLjYsMSwtMTU4LjUyLC0xMjIuNTIsMy42LDEsLTE2MC4wNiwtMTIwLjMsMy42LDEsLTE2MC40MSwtMTE4LjczLDMuNiwxLC0xNjIuNTMsLTExNC4zLDMuNiwxLC0xNjQuODgsLTExMS4xMiwzLjYsMSwtNTUuMTksLTE4MS42NCwzLjgsMSwtNTUuNjIsLTE4MC44MiwzLjgsMSwtNjAuNjYsLTE3OC4xNywzLjgsMSwtNjMuNzcsLTE3NS43MSwzLjgsMSwtNjUuNjgsLTE3NS40NiwzLjgsMSwtNzguMjMsLTE3MS4xMywzLjgsMSwtOTEuMzgsLTE2MS44NywzLjgsMSwtOTEuMzEsLTE2MS41OSwzLjgsMSwtOTMuNjMsLTE1OS43OSwzLjgsMSwtOTguMDcsLTE1OC42MywzLjgsMSwtMTAwLjQ5LC0xNTcuNCwzLjgsMSwtMTA1LjM2LC0xNTAuNDIsMy44LDEsLTEwNy4zOSwtMTUwLjI3LDMuOCwxLC0xMDcuNjcsLTE0OS40NywzLjgsMSwtMTEzLjkyLC0xNTAuNjUsMy44LDEsLTExNC4zMSwtMTUxLjQyLDMuOCwxLC0xMTcuMTUsLTE1MS4wMSwzLjgsMSwtMTE5LjQ0LC0xNDkuNTgsMy44LDEsLTEyNy41NSwtMTQ2LjI2LDMuOCwxLC0xMjguNDksLTE0Ni4yNCwzLjgsMSwtMTI5LjQxLC0xNDUuNjUsMy44LDEsLTEzMi41NiwtMTQ1LjE3LDMuOCwxLC0xMzMuNDEsLTE0NS44NywzLjgsMSwtMTM3LjQ2LC0xNDMuMTEsMy44LDEsLTE0MC4xOSwtMTQyLjA4LDMuOCwxLC0xNDcuNzgsLTEzNS42NywzLjgsMSwtMTQ5LjY2LC0xMzQuNDksMy44LDEsLTE1MS4zNSwtMTMyLjUzLDMuOCwxLC0xNTIuODQsLTEzMS40NywzLjgsMSwtMTUzLjg2LC0xMjcuNjEsMy44LDEsLTE1NC4zNiwtMTI2Ljg4LDMuOCwxLC0xNTUsLTEyNi4zOCwzLjgsMSwtMTU3LjIzLC0xMjYuODQsMy44LDEsLTE1OC4wMywtMTI2LjQyLDMuOCwxLC0xNjAuOTYsLTEyNC4wNiwzLjgsMSwtMTYyLjk5LC0xMjEuMTksMy44LDEsLTE2NC43NiwtMTE5LjUxLDMuOCwxLC01NS44MywtMTgyLjEyLDQsMSwtNTYuMTksLTE4MS40Myw0LDEsLTYyLjM0LC0xNzguMTksNCwxLC02NC4zNywtMTc2LjU5LDQsMSwtNjUuNjIsLTE3Ni40MSw0LDEsLTgwLjAxLC0xNzEuNiw0LDEsLTkzLjQ1LC0xNjEuOTQsNCwxLC05OS4wNiwtMTYwLjYyLDQsMSwtMTAxLjQyLC0xNTkuNTcsNCwxLC0xMDIuNDcsLTE1OC4wMyw0LDEsLTEwNS4xNiwtMTU3Ljc5LDQsMSwtMTExLjg4LC0xNTQuNDYsNCwxLC0xMTYuNzYsLTE1My45LDQsMSwtMTIwLjgzLC0xNTEuMDEsNCwxLC0xMjYuOCwtMTQ4LjU1LDQsMSwtMTMwLjEsLTE0Ny44NSw0LDEsLTEzMS45MiwtMTQ5LjMzLDQsMSwtMTM2LjU3LC0xNDYuMTYsNCwxLC0xMzguNzIsLTE0NS44NCw0LDEsLTEzOS44NCwtMTQ0LjUyLDQsMSwtMTQxLjM1LC0xNDMuOTYsNCwxLC0xNDguMzgsLTEzOC4zMiw0LDEsLTE1MS4xOSwtMTM2LjU0LDQsMSwtMTUzLjc4LC0xMzMuMzksNCwxLC0xNTcuMjgsLTEzMC40NCw0LDEsLTE1Ny43LC0xMzAuMzcsNCwxLC0xNjIuNjIsLTEyNy4wMiw0LDEsLTE2NC43NCwtMTI1LjE2LDQsMSwtMTU1LjYyLC0xNDMuNzUsNC4yLDEsLTE1Mi42OCwtMTQ1LjU3LDQuMiwxLC0xNTAuNjMsLTE0Ny4yNCw0LjIsMSwtMTQ4Ljc1LC0xNDcuNjgsNC4yLDEsLTE0Ny40NywtMTQ3LjY1LDQuMiwxLC0xNDMuMDMsLTE0OC42Niw0LjIsMSwtMTQxLjg0LC0xNDkuODksNC4yLDEsLTE0MS40NCwtMTUwLjAzLDQuMiwxLC0xMzMuNzUsLTE1MS4zOSw0LjIsMSwtMTMyLjY3LC0xNTEuMjYsNC4yLDEsLTEzMC40NiwtMTUyLjc5LDQuMiwxLC0xMjkuNTcsLTE1Mi4yOCw0LjIsMSwtMTI3LjY3LC0xNTAuNTQsNC4yLDEsLTEyNS44MywtMTUwLjk0LDQuMiwxLC0xMjIuMywtMTUyLjQxLDQuMiwxLC0xMTYuNDMsLTE1Ni4zLDQuMiwxLC0xMTMuMjUsLTE1Ni41NCw0LjIsMSwtMTEyLjMzLC0xNTcuMSw0LjIsMSwtMTA4LjUsLTE1OC4zNSw0LjIsMSwtMTAyLjc4LC0xNjEuMiw0LjIsMSwtOTkuOTgsLTE2My4yMSw0LjIsMSwtOTQuODUsLTE2My41Nyw0LjIsMSwtOTQuNTYsLTE2NC4zOCw0LjIsMSwtOTIuODcsLTE2NC41LDQuMiwxLC04MC43NiwtMTczLjQsNC4yLDEsLTgwLjAxLC0xNzMuMzksNC4yLDEsLTcxLjg2LC0xNzUuMjMsNC4yLDEsLTY1LjAzLC0xNzcuNDQsNC4yLDEsLTY0LjE2LC0xNzguMTIsNC4yLDEsLTU2Ljg2LC0xODEuOTcsNC4yLDEsLTU2LjQ2LC0xODIuNjEsNC4yLDEsLTU3LjEsLTE4My4xLDQuNCwxLC01Ny4zNCwtMTgyLjYyLDQuNCwxLC02NS4yNCwtMTc4LjQ1LDQuNCwxLC02NS44LC0xNzguNiw0LjQsMSwtNzkuOTYsLTE3NS4yMSw0LjQsMSwtODEuNTcsLTE3NS4xOSw0LjQsMSwtODQuMjgsLTE3Mi44NSw0LjQsMSwtOTIuMTUsLTE2Ny4xOSw0LjQsMSwtOTYuMzMsLTE2Ni44NCw0LjQsMSwtOTYuODQsLTE2NS4xMyw0LjQsMSwtOTcuNDEsLTE2NC44Myw0LjQsMSwtOTkuNjcsLTE2NC44MSw0LjQsMSwtMTAwLjE4LC0xNjYuMSw0LjQsMSwtMTA0LjM1LC0xNjIuNTgsNC40LDEsLTEwNy41MywtMTYxLjA4LDQuNCwxLC0xMTQuNjksLTE1OC42MSw0LjQsMSwtMTE2LjI1LC0xNTguNDcsNC40LDEsLTEyMy43NywtMTUzLjgsNC40LDEsLTEyNS4xNSwtMTUzLjIxLDQuNCwxLC0xMjcuNDYsLTE1NS4yLDQuNCwxLC0xMjcuMDgsLTE1Ni4xOCw0LjQsMSwtMTI2LjU0LC0xNTYuNjEsNC40LDEsLTEyNy4zMSwtMTU3LjQ0LDQuNCwxLC0xMjguNzUsLTE1OC4zMiw0LjQsMSwtMTI4Ljk5LC0xNTguMjgsNC40LDEsLTEyOS41NCwtMTU2LjQzLDQuNCwxLC0xMzEuMTMsLTE1Ni41Miw0LjQsMSwtMTQxLjE1LC0xNTQuNjQsNC40LDEsLTE0Mi4yNywtMTU0LjYxLDQuNCwxLC0xNDUuNDYsLTE1Ni41OCw0LjQsMSwtMTQ5LC0xNTUuOTIsNC40LDEsLTE1MC41MywtMTU1Ljk5LDQuNCwxLC0xNTEuMjMsLTE1NS42NCw0LjQsMSwtNTcuNzMsLTE4My41OCw0LjYsMSwtNTcuOTIsLTE4My4yMSw0LjYsMSwtNjQuMDEsLTE4MC4wMSw0LjYsMSwtNjQuNDQsLTE4MC41NCw0LjYsMSwtNjUuMzUsLTE4MC45NCw0LjYsMSwtNjYuOTgsLTE4MC44Miw0LjYsMSwtNzAuNTMsLTE3OS4xOSw0LjYsMSwtNzIuMzEsLTE3OC43Myw0LjYsMSwtODAuMjQsLTE3Ni45Niw0LjYsMSwtODIuMzYsLTE3Ni45OCw0LjYsMSwtODYuNTQsLTE3My4zOSw0LjYsMSwtOTEuNDQsLTE2OS44OCw0LjYsMSwtOTUuMDQsLTE2OS4zOSw0LjYsMSwtOTguMDMsLTE2OS4zNCw0LjYsMSwtOTkuMTEsLTE2Ni4yOCw0LjYsMSwtOTkuMzQsLTE2Ni40Myw0LjYsMSwtOTkuNjQsLTE2OS4wMSw0LjYsMSwtMTAyLjc3LC0xNjYuMzIsNC42LDEsLTEwNi44OCwtMTY0LjY3LDQuNiwxLC0xMDguMjEsLTE2My40Myw0LjYsMSwtMTE1Ljg3LC0xNjAuODMsNC42LDEsLTExOC4xNywtMTYyLjY1LDQuNiwxLC0xMTkuNTksLTE2Mi40NCw0LjYsMSwtMTI5Ljg1LC0xNjMuODUsNC42LDEsLTEzMS41LC0xNjMuMzUsNC42LDEsLTEzNy40NywtMTYwLjIyLDQuNiwxLC0xNDQuNTYsLTE2NC42Niw0LjYsMSwtMTQ3LjU1LC0xNjMuMjEsNC42LDEsLTE0OC4xOCwtMTYzLjE2LDQuNiwxLC0xNDkuNTYsLTE2MC4wOSw0LjYsMSwtMTUwLjYyLC0xNjAuNSw0LjYsMSwtMTUwLjUxLC0xNjQuNDQsNC44LDEsLTE0OS44NiwtMTY0LjE1LDQuOCwxLC0xNDkuMTYsLTE2NS45LDQuOCwxLC0xNDcuMzQsLTE2Ni4wOSw0LjgsMSwtMTQ0LjQ0LC0xNjcuNzUsNC44LDEsLTE0My4zOCwtMTY3LjE5LDQuOCwxLC0xNDIuNDQsLTE2Ny40LDQuOCwxLC0xMzkuNzQsLTE2NS4zMiw0LjgsMSwtMTM4LjAyLC0xNjUuNjcsNC44LDEsLTEzMi4xMiwtMTY4LjYyLDQuOCwxLC0xMzEuNDUsLTE2OS45MSw0LjgsMSwtMTMxLjA4LC0xNzAuMDQsNC44LDEsLTEyOS41NiwtMTY5Ljk0LDQuOCwxLC0xMjkuNiwtMTY5LjAxLDQuOCwxLC0xMjAuMTUsLTE2Ny45NSw0LjgsMSwtMTE3LjQ4LC0xNzAuNTIsNC44LDEsLTExNS4wMiwtMTcxLjMsNC44LDEsLTExMy45NSwtMTcwLjM1LDQuOCwxLC0xMTMuNTksLTE2OS41NCw0LjgsMSwtMTE1LjUsLTE2Ny4wOSw0LjgsMSwtMTE2LjUxLC0xNjYuNiw0LjgsMSwtMTE2Ljc4LC0xNjQuNiw0LjgsMSwtMTE2LjUxLC0xNjQuMzcsNC44LDEsLTExNC44OCwtMTY0LjMyLDQuOCwxLC0xMTMuODgsLTE2NC43LDQuOCwxLC0xMDkuNzEsLTE2OC42NSw0LjgsMSwtMTA1Ljc0LC0xNjkuNDgsNC44LDEsLTEwMi4xMiwtMTY5LjcyLDQuOCwxLC0xMDAuNjgsLTE3MS4wMSw0LjgsMSwtOTguNzUsLTE3MS44OCw0LjgsMSwtOTUuNjYsLTE3MS45LDQuOCwxLC05MC42MywtMTcyLjYxLDQuOCwxLC04OC40MiwtMTc0LjIyLDQuOCwxLC04My4wOCwtMTc4Ljc5LDQuOCwxLC04MC4zOSwtMTc4Ljc0LDQuOCwxLC03NS41NiwtMTc5LjgsNC44LDEsLTY5Ljg4LC0xODIuNDQsNC44LDEsLTY3LjI5LC0xODMuMTYsNC44LDEsLTY1LjYsLTE4My4zNCw0LjgsMSwtNjQuMjUsLTE4Mi45NCw0LjgsMSwtNjMuNTMsLTE4Mi40OSw0LjgsMSwtNjIuNzgsLTE4MS41NSw0LjgsMSwtNTguNSwtMTgzLjgyLDQuOCwxLC01OC4zNywtMTg0LjA3LDQuOCwxLC01OSwtMTg0LjU2LDUsMSwtNjEuNTQsLTE4My4xMSw1LDEsLTYyLjg4LC0xODQuNjIsNSwxLC02NS4yNSwtMTg1LjYyLDUsMSwtNjkuMzksLTE4NS4yNiw1LDEsLTcyLjY3LC0xODQuMDQsNSwxLC03OS4xOCwtMTgwLjgxLDUsMSwtODAuNDYsLTE4MC41Myw1LDEsLTgzLjk4LC0xODAuNTQsNSwxLC04OS4yLC0xNzYuMDMsNSwxLC05MS44OSwtMTc0LjgxLDUsMSwtOTUuNTEsLTE3NC4yOCw1LDEsLTk2LjYyLC0xNzQuODEsNSwxLC05OC44LC0xNzQuOSw1LDEsLTEwMS4wNywtMTc1LjU2LDUsMSwtMTAxLjU0LC0xNzQuMTIsNSwxLC0xMDQuMDUsLTE3My40OSw1LDEsLTEwNC40MywtMTczLjU3LDUsMSwtMTA0LjE2LC0xNzMuMTIsNSwxLC0xMDQuNjUsLTE3My41MSw1LDEsLTEwNC45NCwtMTczLjQ2LDUsMSwtMTA1LjkyLC0xNzIuOTEsNSwxLC0xMDcuNjYsLTE3Ni4yNCw1LDEsLTEwOC40LC0xNzcuMTEsNSwxLC0xMTEuNzQsLTE3Ni45Nyw1LDEsLTExNC41NywtMTc4LjA5LDUsMSwtMTE1LjY5LC0xNzguMzEsNSwxLC0xMjIuMDgsLTE3NC4wOCw1LDEsLTEyMi40MSwtMTc3LjY5LDUsMSwtMTIyLjc5LC0xNzguMjgsNSwxLC0xMjUuNDgsLTE3OS4xMSw1LDEsLTEzMS44MSwtMTc5LjA4LDUsMSwtMTM1Ljg4LC0xNzEuNTksNSwxLC0xMzkuNjQsLTE3MC43Myw1LDEsLTE0MS4zNiwtMTY5LjUsNSwxLC0xNDMuMDYsLTE2OS4zNCw1LDEsLTE0NC4yNCwtMTY5LjcxLDUsMSwtMTQ3LjA5LC0xNjguOTgsNSwxLC0xNTAuMTEsLTE2OC42NSw1LDEsLTE1MC4zOSwtMTY4LjM3LDUsMSwtMTQwLjE0LC0xNzUuMzksNS4yLDEsLTEzNy43OCwtMTc2LjA3LDUuMiwxLC0xMzcuMjQsLTE3NS45MSw1LjIsMSwtMTMzLjAyLC0xODAuNzEsNS4yLDEsLTEzMi4yOSwtMTgzLjIxLDUuMiwxLC0xMzEuMTMsLTE4My40Nyw1LjIsMSwtMTI3LjMzLC0xODUuMTQsNS4yLDEsLTEyNi4zNCwtMTg1LjY0LDUuMiwxLC0xMjUuOTcsLTE4Ni4wOSw1LjIsMSwtMTIxLjIxLC0xODcuNyw1LjIsMSwtMTE3LjQ0LC0xODYuNDMsNS4yLDEsLTExNC42OCwtMTg0LjA3LDUuMiwxLC0xMTAuNzUsLTE4Mi4wNiw1LjIsMSwtMTEwLjU3LC0xODIuMTcsNS4yLDEsLTExMC42NiwtMTgyLjUxLDUuMiwxLC05Ny4zMSwtMTg3LjM3LDUuMiwxLC05My41NiwtMTg1LjY1LDUuMiwxLC05MC4zLC0xODIuMjgsNS4yLDEsLTg5LjA1LC0xODEuOSw1LjIsMSwtODQuMSwtMTgzLjQ5LDUuMiwxLC04MS44OSwtMTgzLjUzLDUuMiwxLC03OC42NiwtMTg0LjAyLDUuMiwxLC03NC40NywtMTg2LjA2LDUuMiwxLC03MC41NiwtMTg3LjQ4LDUuMiwxLC02NS41OCwtMTg4LjEyLDUuMiwxLC02My4xMSwtMTg3LjI4LDUuMiwxLC02Mi4xOSwtMTg2LjczLDUuMiwxLC02MC4zNCwtMTg0LjY3LDUuMiwxLC01OS42NCwtMTg1LjA1LDUuMiwxLDg1LjgyLC0xODcuNDgsMy42LDEsODIuNTgsLTE4OC4xMywzLjYsMSw3Ny41NCwtMTkyLjA1LDMuNiwxLDcxLjUzLC0xOTUuMDcsMy42LDEsNjkuMzQsLTE5Ni41MSwzLjYsMSw2MC42OSwtMjAxLjE3LDMuNiwxLDU4Ljc0LC0yMDIuNzEsMy42LDEsNTEuNzksLTIwNS42NiwzLjYsMSw0Mi44MywtMjA4LjA2LDMuNiwxLDM5LjY3LC0yMDcuODMsMy42LDEsMzQuNjYsLTIwNi44OCwzLjYsMSwzMS45NiwtMjA2LjY5LDMuNiwxLDIxLjI4LC0yMDYuNTgsMy42LDEsMTguNDgsLTIwNi4yOCwzLjYsMSwxNy45NiwtMjA3LjAyLDMuNiwxLDE3LjY2LC0yMDYuOTgsMy42LDEsODUuODIsLTE4OC45NywzLjgsMSw4Mi45OSwtMTg5LjUxLDMuOCwxLDc5LjIyLC0xOTIuNDQsMy44LDEsNzMuNjMsLTE5NS4wNSwzLjgsMSw3MC41OCwtMTk3LjA5LDMuOCwxLDYxLjQ4LC0yMDEuODcsMy44LDEsNTguOTcsLTIwMy44NCwzLjgsMSw1Mi44NCwtMjA2LjUxLDMuOCwxLDQ0LjU1LC0yMDguODEsMy44LDEsNDEuNzUsLTIwOC45MSwzLjgsMSwzNSwtMjA3Ljg5LDMuOCwxLDI0LjU0LC0yMDcuNTgsMy44LDEsMTkuNDYsLTIwNi45OCwzLjgsMSwxOS4xMSwtMjA2Ljk4LDMuOCwxLDE4LjY2LC0yMDcuNjMsMy44LDEsMTcuNjMsLTIwNy41MywzLjgsMSw4NS44MiwtMTkwLjMxLDQsMSw4My40MiwtMTkwLjg5LDQsMSw4MC43MSwtMTkyLjkzLDQsMSw3NS4wMiwtMTk1LjQxLDQsMSw3MS44OSwtMTk3LjYzLDQsMSw2Mi4yNiwtMjAyLjU3LDQsMSw1OS40MywtMjA0Ljg1LDQsMSw1My4xNiwtMjA3LjU4LDQsMSw0NS4yMywtMjA5Ljc3LDQsMSw0NC4yNywtMjA5LjkzLDQsMSw0MC45OCwtMjA5LjcyLDQsMSwzNi4wNSwtMjA4Ljk3LDQsMSwyNy45MywtMjA4LjU4LDQsMSwxOS44LC0yMDcuNjcsNCwxLDE5LjQxLC0yMDguMjQsNCwxLDE3LjYxLC0yMDguMDgsNCwxLDg1LjgyLC0xOTEuNTQsNC4yLDEsODQuNzcsLTE5Mi4wOCw0LjIsMSw4My44LC0xOTIuMjcsNC4yLDEsODIuNjYsLTE5My4xNiw0LjIsMSw4MC41MywtMTk0LjE5LDQuMiwxLDc3LjgxLC0xOTUuMzYsNC4yLDEsNzYuOTUsLTE5NS40OSw0LjIsMSw3My4xNSwtMTk4LjIsNC4yLDEsNjMuMDQsLTIwMy4yNyw0LjIsMSw2MC41MywtMjA1LjQ4LDQuMiwxLDUzLjMzLC0yMDguNjksNC4yLDEsNDUuNCwtMjEwLjg1LDQuMiwxLDM4LjY4LC0yMTAuNCw0LjIsMSwzNi43NCwtMjEwLjAyLDQuMiwxLDMxLjIxLC0yMDkuNjMsNC4yLDEsMjAuNDYsLTIwOC4zNyw0LjIsMSwyMC4xMywtMjA4Ljg2LDQuMiwxLDE3LjU4LC0yMDguNjMsNC4yLDEsMTcuNTUsLTIwOS4xOSw0LjQsMSwyMC44MiwtMjA5LjQ3LDQuNCwxLDIxLjExLC0yMDkuMDcsNC40LDEsMjIuNTIsLTIwOS4yLDQuNCwxLDI5LjI1LC0yMDkuOTgsNC40LDEsMzMuMDksLTIxMC43MSw0LjQsMSw0NS45OCwtMjExLjkyLDQuNCwxLDUzLjEzLC0yMDkuODUsNC40LDEsNTkuMTcsLTIwNi45Miw0LjQsMSw2MS43MiwtMjA2LjA3LDQuNCwxLDYyLjQsLTIwNS4xLDQuNCwxLDYzLjc1LC0yMDQuMDEsNC40LDEsNjguODQsLTIwMS4zMiw0LjQsMSw2OS4yNywtMjAxLjMxLDQuNCwxLDc0LjQxLC0xOTguNzcsNC40LDEsNzcuMzEsLTE5Ni44OSw0LjQsMSw4My4xNCwtMTk0LjEyLDQuNCwxLDg0LjcyLC0xOTMuOTQsNC40LDEsODIuOTksLTE5Ny44Miw0LjQsMSwxNy41MiwtMjA5Ljc0LDQuNiwxLDIxLjUzLC0yMTAuMDgsNC42LDEsMjEuNzgsLTIwOS43Nyw0LjYsMSwyMi40MiwtMjA5LjgyLDQuNiwxLDI4LjIsLTIxMC40OSw0LjYsMSwzMC4zOSwtMjExLjE2LDQuNiwxLDMyLjk4LC0yMTEuNTUsNC42LDEsMzguNTMsLTIxMi4xNiw0LjYsMSw0NC43MSwtMjEyLjQ0LDQuNiwxLDQ2LjU2LC0yMTMuMjMsNC42LDEsNDkuMjcsLTIxMi4wMiw0LjYsMSw1Mi44NiwtMjExLjA1LDQuNiwxLDU4LjI1LC0yMDguMzMsNC42LDEsNjAuNDYsLTIwNy40OSw0LjYsMSw2My41MywtMjA1Ljc3LDQuNiwxLDY0LjUsLTIwNC43Myw0LjYsMSw2OC4xOSwtMjAyLjk5LDQuNiwxLDY4LjQ2LC0yMDIuNjEsNC42LDEsNjkuNzYsLTIwMi4xNSw0LjYsMSw2OS44OCwtMjAxLjksNC42LDEsNzAuNCwtMjAxLjk3LDQuNiwxLDcxLjU1LC0yMDEuMzUsNC42LDEsNzMuNSwtMjAwLjksNC42LDEsNzIuMDEsLTIwNC43OCw0LjYsMSw2Mi43NiwtMjEwLjY5LDQuOCwxLDYzLjU4LC0yMDcuMjQsNC44LDEsNjQuMzYsLTIwNi4zMyw0LjgsMSw2NC4yNSwtMjA2LjE1LDQuOCwxLDY1LjMzLC0yMDUuNDEsNC44LDEsNTYuMzUsLTIxMC40OSw0LjgsMSw0Ny4wOSwtMjE0LjU0LDQuOCwxLDQ0LjAzLC0yMTMuMTgsNC44LDEsMzcuMTIsLTIxMi44OCw0LjgsMSwzMC43MiwtMjEyLjA1LDQuOCwxLDI2LjY5LC0yMTAuOTIsNC44LDEsMjIuNDUsLTIxMC40Nyw0LjgsMSwyMi4yOCwtMjEwLjcsNC44LDEsMTguNzUsLTIxMC4yMyw0LjgsMSwxNy40OSwtMjEwLjI5LDQuOCwxLDE3LjQ2LC0yMTAuODQsNSwxLDE4Ljg2LC0yMTAuNzcsNSwxLDI1Ljk0LC0yMTEuNDcsNSwxLDMwLjEsLTIxMi43NSw1LDEsMzUuNCwtMjEzLjU1LDUsMSwzNi42NSwtMjEzLjY2LDUsMSwzNy43MSwtMjEzLjQ3LDUsMSwzOC41LC0yMTMuNjgsNSwxLDQzLjIzLC0yMTMuODksNSwxLDQ3LjYsLTIxNS44NSw1LDEsNTAuNTEsLTIxNC42OCw1LDEsNTIuOTgsLTIxMy4xOSw1LDEsNTUsLTIxMi42Nyw1LDEsNTQuMTEsLTIxNi4yMiw1LDEsMTcuNDQsLTIxMS4zOSw1LjIsMSwxOS4wOSwtMjExLjMyLDUuMiwxLDI1LjA3LC0yMTIuMDEsNS4yLDEsMjkuODIsLTIxMy41MSw1LjIsMSwzNC4xMSwtMjE0LjI0LDUuMiwxLDM1LjkyLC0yMTQuNDIsNS4yLDEsMzcuNTYsLTIxNC4xMyw1LjIsMSwzOC44LC0yMTQuNDYsNS4yLDEsNDIuNywtMjE0LjcxLDUuMiwxLDQ3LjczLC0yMTcuMDUsNS4yLDEsNDYuMzIsLTIxOC4yMiw1LjIsMSw0Ni4xNCwtMjE5Ljk0LDUuMiwxLDQ0Ljk5LC0yMjIuMDYsNS4yLDEsLTg0LjY2LC0xNDYuMzIsMi44LC41LC04My45NCwtMTQ3Ljc1LDIuOCwuNSwtODguMzgsLTE0OC4xMywyLjgsLjUsLTg4LjM3LC0xNDguMywyLjgsLjUsLTg4Ljc4LC0xNDguMTUsMi44LC41LC04Ni4zOCwtMTUxLjM3LDIuOCwuNSwtODcuMjEsLTE1MS4yOCwyLjgsLjUsLTg2LjI4LC0xNTEuNTcsMi44LC41LC04NS4xNywtMTUyLjg0LDIuOCwuNSwtODYuMSwtMTU1LjI4LDIuOCwuNSwtODYuMDYsLTE1NS43NCwyLjgsLjUsLTgzLjQ3LC0xNTcuNiwyLjgsLjUsLTgzLjc2LC0xNTguODksMi44LC41LC04My41NCwtMTU5LjE4LDIuOCwuNSwtODEuMzEsLTE2MC42OCwyLjgsLjUsLTczLjEzLC0xNjUuMzksMi44LC41LC02OC40NSwtMTY5Ljg0LDIuOCwuNSwtNjYsLTE3MC42OCwyLjgsLjUsLTYwLjYyLC0xNzEuNDEsMi44LC41LC01NS4yMywtMTc1LjY3LDIuOCwuNSwtNTAuMTgsLTE3Ny42MywyLjgsLjUsLTQ4LjgzLC0xNzguNjUsMi44LC41LC00OC41NywtMTc4Ljk1LDIuOCwuNSwtNDguNzcsLTE4MC4wOCwyLjgsLjUsLTQ2LjY5LC0xODIuNTMsMi44LC41LC00NC4zOSwtMTgzLjI0LDIuOCwuNSwtMzMuNzgsLTE4Ny45LDIuOCwuNSwtMzAuMTIsLTE4NC45MywyLjgsLjUsLTI0LjczLC0xODcuMDcsMi44LC41LC02OS43NSwtMTU1LjA3LDIuNiwuNSwtNzAuODQsLTE1Ny4wNCwyLjYsLjUsLTcxLjM0LC0xNTcuNTUsMi42LC41LC03NC4zMywtMTU3LjUzLDIuNiwuNSwtODEuODcsLTE1Ni4zMSwyLjYsLjUsLTgyLjIyLC0xNTguMzYsMi42LC41LC03MS45OCwtMTY0LjM3LDIuNiwuNSwtNjYuNDcsLTE2OS42LDIuNiwuNSwtNjAsLTE3MC41NiwyLjYsLjUsLTU4LjE4LC0xNzIsMi42LC41LC00Ny45MywtMTc1LjgsMi42LC41LC00Ni4yLC0xNzcuMTYsMi42LC41LC00NS42MiwtMTc4LjI4LDIuNiwuNSwtNDQuOTUsLTE3OC43NiwyLjYsLjUsLTQyLjYxLC0xNzcuMTYsMi42LC41LC00Mi4xLC0xNzMuMTQsMi42LC41LC00My44NCwtMTcyLjQ1LDIuNiwuNSwtNDcuMTQsLTE3NC42NSwyLjYsLjUsLTQ3LjIzLC0xNzQuMSwyLjYsLjUsLTU1LjMzLC0xNjcuNzMsMi42LC41LC01NC4xLC0xNjguMjMsMi42LC41LC01My42MSwtMTY3Ljk3LDIuNiwuNSwtNDguNzIsLTE2OC4zMSwyLjYsLjUsLTQ4Ljc2LC0xNjcuNjksMi42LC41LC00OS44NCwtMTY1LjksMi42LC41LDE3LjQ1LC0xNzQuNTQsMy4yLC41LDExLjUsLTE3NS4zNCwzLjIsLjUsMTIuMzQsLTE3Mi40LDMuMiwuNSwxMi4zNiwtMTcxLjE1LDMuMiwuNSwxMC45NCwtMTY5Ljk0LDMuMiwuNSwxMywtMTY5LjkzLDMuMiwuNSwxMy41NywtMTY2LjI0LDMuMiwuNSwxNS4yMywtMTYyLjY0LDMuMiwuNSwxOC41MiwtMTYyLjAzLDMuMiwuNSwyNy42NywtMTY0LjU5LDMuMiwuNSwzMC44NiwtMTY2LjIyLDMuMiwuNSwzMS45NSwtMTY2LjM1LDMuMiwuNSwzMS42NSwtMTY4LjUsMy4yLC41LDMxLjk5LC0xNjkuNzksMy4yLC41LDMxLjU5LC0xNzQuNDcsMy4yLC41LDMxLjk1LC0xNzUuNDUsMy4yLC41LDI5LjEyLC0xNzYuNiwzLjIsLjUsMjkuMDQsLTE3NS4zNCwzLjIsLjUsMjguMjEsLTE3NS4zMywzLjIsLjVdLEo9WzAsMTEzLDE3MiwxOTksMjE5LDI0NCwyNjYsMjkwLDMxNCwzMzcsMzU4LDM3Nyw0MDIsNDQzLDQ4Nyw1MjYsNTYzLDU5MSw2MjIsNjU1LDY4Niw3MzAsNzcwLDc5OSw4MTUsODMxLDg0Nyw4NjUsODg0LDkwOCw5MjMsOTM3LDk1MCw5NzksMTAwNF0sUjE9MS41LGMxPTEwLEMxPTMsaDE9MTQsSz0xOCxGPTgsbDE9MTIsRjE9LjIsZjE9bj0+e2NvbnN0IHQ9TWF0aC5tYXgoMCxNYXRoLm1pbigxLG4pKTtyZXR1cm4gdCp0KigzLTIqdCl9O2Z1bmN0aW9uIFUxKG4pe2NvbnN0IGdsYWRlQmFua0F0PSh4LHopPT57Y29uc3QgYz12PT5NYXRoLm1heCgwLE1hdGgubWluKDEsdikpLGY9dj0+Yyh2KSpjKHYpKigzLTIqYyh2KSksYT1jKCgxNy14KS83MCksdz1mKCh4KzE1MCkvNTUpKmYoKDkwLXgpLzI2KSpmKCh6KzI1NC4zKS8xOC4zKSpmKCgtNzIteikvMjgpO3JldHVyblt3KigyKmEtNC40KSwtdyooNi45KzEuNCphKV19LGdsYWRlQmFzZT0oeCx6KT0+e2NvbnN0IGQ9Z2xhZGVCYW5rQXQoeCx6KTtyZXR1cm4gbi5iYXNlWUF0KHgtZFswXSx6LWRbMV0pfSx0PVQxLnNsaWNlKCk7Zm9yKGxldCBrPTA7azx0Lmxlbmd0aDtrKz00KXtjb25zdCBkPWdsYWRlQmFua0F0KHRba10sdFtrKzFdKTt0W2tdKz1kWzBdO3RbaysxXSs9ZFsxXX1jb25zdCBvPU1hdGguZmxvb3IodC5sZW5ndGgvNCk7aWYoIW8pcmV0dXJuIG51bGw7bGV0IGU9MS8wLHI9LTEvMCxpPTEvMCxjPS0xLzA7Zm9yKGxldCBwPTA7cDxvO3ArKyl7Y29uc3QgZz10W3AqNF0sbT10W3AqNCsxXTtnPGUmJihlPWcpLGc+ciYmKHI9ZyksbTxpJiYoaT1tKSxtPmMmJihjPW0pfWNvbnN0IGE9TWF0aC5tYXgoMCxNYXRoLmZsb29yKChlLUstbi54TWluKS9uLmR4KSksaD1NYXRoLm1pbihuLm54LTEsTWF0aC5jZWlsKChyK0stbi54TWluKS9uLmR4KSksbD1NYXRoLm1heCgwLE1hdGguZmxvb3IoKGktSy1uLnpNaW4pL24uZHopKSxzPU1hdGgubWluKG4ubnotMSxNYXRoLmNlaWwoKGMrSy1uLnpNaW4pL24uZHopKTtpZihoPD1hfHxzPD1sKXJldHVybiBudWxsO2NvbnN0IHU9bmV3IEZsb2F0MzJBcnJheShvKSx6PW5ldyBNYXAsZj0ocCxnKT0+KHArNDA5NikqODE5MitnKzQwOTYseD0ocCxnLG0pPT57Y29uc3QgUj1wLmdldChnKTtSP1IucHVzaChtKTpwLnNldChnLFttXSl9O2ZvcihsZXQgcD0wO3A8bztwKyspe2NvbnN0IGc9dFtwKjRdLG09dFtwKjQrMV07dVtwXT10W3AqNCsyXSoxLjUtZ2xhZGVCYXNlKGcsbSkseCh6LGYoTWF0aC5mbG9vcihnL0YpLE1hdGguZmxvb3IobS9GKSkscCl9Y29uc3QgTT1uZXcgTWFwLGQ9W107Zm9yKGxldCBwPTA7cDxKLmxlbmd0aDtwKyspe2NvbnN0IGc9cCsxPEoubGVuZ3RoP0pbcCsxXTpvO2ZvcihsZXQgbT1KW3BdO20rMTxnO20rKyl7Y29uc3QgUj1kLmxlbmd0aDtkLnB1c2gobSk7Y29uc3QgTD10W20qNF0sTz10W20qNCsxXSwkPXRbbSo0KzRdLHE9dFttKjQrNV07Zm9yKGxldCBQPU1hdGguZmxvb3IoTWF0aC5taW4oTCwkKS9GKTtQPD1NYXRoLmZsb29yKE1hdGgubWF4KEwsJCkvRik7UCsrKWZvcihsZXQgSD1NYXRoLmZsb29yKE1hdGgubWluKE8scSkvRik7SDw9TWF0aC5mbG9vcihNYXRoLm1heChPLHEpL0YpO0grKyl4KE0sZihQLEgpLFIpfX1jb25zdCBBPU1hdGgubWF4KDEsTWF0aC5yb3VuZChNYXRoLm1heChuLmR4LG4uZHopL1IxKSkseT1uLnhNaW4rYSpuLmR4LGI9bi56TWluK2wqbi5keixFPW4ueE1pbitoKm4uZHgsUz1uLnpNaW4rcypuLmR6LGs9KGgtYSkqQSsxLFQ9KHMtbCkqQSsxLFk9bi5keC9BLEc9bi5kei9BLF89bmV3IEZsb2F0MzJBcnJheShrKlQpLHQxPU1hdGguY2VpbChjMS9GKSxuMT1NYXRoLmNlaWwobDEvRiksWj1bXSxwMT1uZXcgSW50MzJBcnJheShkLmxlbmd0aCk7bGV0IGExPTA7Zm9yKGxldCBwPTA7cDxUO3ArKylmb3IobGV0IGc9MDtnPGs7ZysrKXtjb25zdCBtPXkrZypZLFI9YitwKkcsTD1nbGFkZUJhc2UobSxSKTtsZXQgTz1MO2lmKGc+MCYmZzxrLTEmJnA+MCYmcDxULTEpe2xldCAkPTAscT0wLFA9MS8wO2NvbnN0IEg9TWF0aC5mbG9vcihtL0YpLHoxPU1hdGguZmxvb3IoUi9GKTtmb3IobGV0IHc9LXQxO3c8PXQxO3crKylmb3IobGV0IEk9LXQxO0k8PXQxO0krKyl7Y29uc3Qgaj16LmdldChmKEgrdyx6MStJKSk7aWYoailmb3IoY29uc3QgQyBvZiBqKXtjb25zdCBEPU1hdGguaHlwb3QodFtDKjRdLW0sdFtDKjQrMV0tUik7aWYoRDxQJiYoUD1EKSxEPmMxKWNvbnRpbnVlO2NvbnN0IFY9dFtDKjQrM10vKEQqRCsxKTskKz1WKnVbQ10scSs9Vn19Y29uc3QgbTE9cT4wP0wrZjEoKGgxLVApLyhoMS1DMSkpKiQvcTpMO089bTEsWi5sZW5ndGg9MCxhMSsrO2ZvcihsZXQgdz0tbjE7dzw9bjE7dysrKWZvcihsZXQgST0tbjE7STw9bjE7SSsrKWZvcihjb25zdCBqIG9mIE0uZ2V0KGYoSCt3LHoxK0kpKT8/W10pe2lmKHAxW2pdPT09YTEpY29udGludWU7cDFbal09YTE7Y29uc3QgQz1kW2pdLEQ9dFtDKjRdLFY9dFtDKjQrMV0sZTE9dFtDKjQrNF0tRCxzMT10W0MqNCs1XS1WLHkxPWUxKmUxK3MxKnMxLGIxPXkxP01hdGgubWF4KDAsTWF0aC5taW4oMSwoKG0tRCkqZTErKFItVikqczEpL3kxKSk6MCx3MT1EK2UxKmIxLGcxPVYrczEqYjEsQTE9TWF0aC5oeXBvdCh3MS1tLGcxLVIpO0ExPD1sMSYmWi5wdXNoKHtkOkExLGg6dFtDKjQrMl0scHg6dzEscHo6ZzF9KX1pZihaLmxlbmd0aCl7bGV0IHc9WlswXTtmb3IoY29uc3QgaiBvZiBaKWouZDx3LmQmJih3PWopO2xldCBJO2Zvcihjb25zdCBqIG9mIFope2lmKE1hdGguYWJzKE1hdGguYWJzKGouaC13LmgpLUYxKT4uMDUpY29udGludWU7KHcucHgtbSkqKGoucHgtbSkrKHcucHotUikqKGoucHotUik8LS4zKncuZCpqLmQmJighSXx8ai5kPEkuZCkmJihJPWopfWlmKEkpTz0ody5oKyhJLmgtdy5oKSp3LmQvKHcuZCtJLmQpKSoxLjU7ZWxzZXtjb25zdCBqPXcuaCoxLjUrTC1nbGFkZUJhc2Uody5weCx3LnB6KTtPPWorKG0xLWopKmYxKCh3LmQtMikvOCl9fX1fW3AqaytnXT1PfXJldHVybntpMDphLGkxOmgsajA6bCxqMTpzLHhNaW46eSx6TWluOmIseE1heDpFLHpNYXg6UyxueDprLG56OlQsZHg6WSxkejpHLHk6X319Y29uc3QgTj0xMjg7LyphbldpZGVyMSovZnVuY3Rpb24gYW5NZXJnZSh0LHcpe2NvbnN0IE49dC5uYW1lcy5sZW5ndGgsST1uZXcgTWFwKHQubmFtZXMubWFwKChuLGkpPT5bbixpXSkpLGlkPW49PntpZihuPT1udWxsKXJldHVybi0xO2xldCBpPUkuZ2V0KG4pO2k9PT12b2lkIDAmJihpPXQubmFtZXMubGVuZ3RoLHQubmFtZXMucHVzaChuKSxJLnNldChuLGkpKTtyZXR1cm4gaX07Zm9yKGNvbnN0W3gseixwXW9mIHcuam9pbnx8W10pe2NvbnN0IHI9dC5yb2Fkcy5maW5kKHE9Pntjb25zdCBmPXFbNV0sbD1mLmxlbmd0aDtyZXR1cm4gTWF0aC5oeXBvdChmWzBdLXgsZlsxXS16KTwzMHx8TWF0aC5oeXBvdChmW2wtMl0teCxmW2wtMV0teik8MzB9KTtpZighciljb250aW51ZTtjb25zdCBmPXJbNV07aWYoTWF0aC5oeXBvdChmW2YubGVuZ3RoLTJdLXgsZltmLmxlbmd0aC0xXS16KTwzMClmLnB1c2goLi4ucCk7ZWxzZXtjb25zdCBxPVtdO2ZvcihsZXQgaT1wLmxlbmd0aC0yO2k+PTA7aS09MilxLnB1c2gocFtpXSxwW2krMV0pO2YudW5zaGlmdCguLi5xKX19Zm9yKGNvbnN0IHIgb2Ygdy5yb2Fkc3x8W10pdC5yb2Fkcy5wdXNoKFtyWzBdLHJbMV0sclsyXSxyWzNdLGlkKHJbNF0pLHJbNV1dKTt0LmJ1aWxkaW5ncy5wdXNoKC4uLncuYnVpbGRpbmdzfHxbXSk7Zm9yKGNvbnN0IGsgb2ZbImhvdXNlcyIsImNhYmlucyIsImNhcnMiLCJ0cmVlcyJdKXdba10mJih0W2tdPVt0W2tdLHdba11dKTt0Lm1ldGE9ey4uLnQubWV0YSwuLi53Lm1ldGEsc291cmNlczp0Lm1ldGEuc291cmNlcysiICIrdy5tZXRhLnNvdXJjZXMsZmluZTp3LmZpbmV9O3JldHVybiB0fWZ1bmN0aW9uIGFuU2V0KGEsYil7Y29uc3QgYz1NYXRoLm1pbihhLmNoYW5uZWxzLGIuY2hhbm5lbHMpLG49Yi5jaGFubmVscyxtPWEuY2hhbm5lbHMseDA9Yi53aWR0aC1hLndpZHRoO2ZvcihsZXQgaj0wO2o8YS5oZWlnaHQ7aisrKWZvcihsZXQgaT0wO2k8YS53aWR0aDtpKyspe2NvbnN0IHA9KGoqYS53aWR0aCtpKSptLHE9KGoqYi53aWR0aCtpK3gwKSpuO2ZvcihsZXQgaz0wO2s8YztrKyspYi5kYXRhW3Era109YS5kYXRhW3Ara119cmV0dXJuIGJ9ZnVuY3Rpb24gYW5GaW5lKGgsbSxzKXtjb25zdCByYXc9cT0+e2NvbnN0IGE9YXRvYihxKSx1PW5ldyBVaW50OEFycmF5KGEubGVuZ3RoKTtmb3IobGV0IGk9MDtpPGEubGVuZ3RoO2krKyl1W2ldPWEuY2hhckNvZGVBdChpKTtyZXR1cm4gdX07cmV0dXJuKG0uZmluZXx8W10pLm1hcChxPT57Y29uc3RbYSxiLGMsZF09cS5jLGs9cS5rLHY9bmV3IEludDE2QXJyYXkocmF3KHEuaCkuYnVmZmVyKSx3PXJhdyhxLncpLG54PShiLWEpKmsrMSxuej0oZC1jKSprKzEsZHg9aC5jZWxsWC9rLGR6PWguY2VsbFovayx4MD1oLnhNaW4rYSpoLmNlbGxYLHowPWguek1pbitjKmguY2VsbFoseT1uZXcgRmxvYXQzMkFycmF5KG54Km56KTtsZXQgZT0wO2ZvcihsZXQgaj0wLG49MDtqPG56O2orKylmb3IobGV0IGk9MDtpPG54O2krKyxuKyspe2U9ZSt2W25dPDwxNj4+MTY7Y29uc3QgZz1oLmJhc2VZQXQoeDAraSpkeCx6MCtqKmR6KTt5W25dPWcrKGUvMTAwKjEuNS1nKSpNYXRoLm1pbigxLHdbbl0vMyl9cmV0dXJue2kwOmEvcyxpMTpiL3MsajA6Yy9zLGoxOmQvcyx4TWluOngwLHpNaW46ejAseE1heDp4MCsobngtMSkqZHgsek1heDp6MCsobnotMSkqZHosbngsbnosZHgsZHoseSxhbkZpbmU6MX19KX1mdW5jdGlvbiBhblVuZGVyKGcsaCx4LHope2NvbnN0IG09aC5hbjtpZighbXx8IW0uY29yZSlyZXR1cm4gMDtpZihnIT09aClyZXR1cm4gZy54TWF4PC1tLmNvcmVbMF0vMisyMD8xOjA7Y29uc3Qgcz1NYXRoLnJvdW5kKGguZHgvaC5jZWxsWCk7cmV0dXJuIHg8bS5icmVha3NbMF0vcz8xOno+PW0uYnJlYWtzWzFdL3M/MjowfWZ1bmN0aW9uIGFuUmVjdChoLGspe2NvbnN0IG09aC5hbjtpZighbXx8IW0uY29yZSlyZXR1cm5baC5hbk94LWguc2l6ZVgvMixoLnNpemVYLGguYW5Pei1oLnNpemVaLzIsaC5zaXplWl07aWYoIWspcmV0dXJuWy1tLmNvcmVbMF0vMixtLmNvcmVbMF0sLW0uY29yZVsxXS8yLG0uY29yZVsxXV07Y29uc3QgcD1tLnBpY3R1cmVzW2stMV07cmV0dXJuW3AueDAscC54MS1wLngwLHAuejAscC56MS1wLnowXX1mdW5jdGlvbiBhblN0b3AoZyxoLGEscSl7Y29uc3QgbT1oLmFuO2lmKGchPT1ofHwhbXx8IW0uY29yZSlyZXR1cm4gMS8wO2NvbnN0IHM9TWF0aC5yb3VuZChoLmR4L2guY2VsbFgpLGI9bS5icmVha3NbcV0vcztyZXR1cm4gYTxiP2I6MS8wfWZ1bmN0aW9uIEQxKG4sdCxvLGUscil7Y29uc3R7bng6aSxuejpjfT1uLGFuSz1hblVuZGVyKG4sZSx0LG8pLGFuUj1hblJlY3QoZSxhbkspLGE9TWF0aC5taW4oTisxLGktdCxhblN0b3AobixlLHQsMCktdCsxKSxoPU1hdGgubWluKE4rMSxjLW8sYW5TdG9wKG4sZSxvLDEpLW8rMSksbD1uZXcgRmxvYXQzMkFycmF5KGEqaCozKSxzPW5ldyBGbG9hdDMyQXJyYXkoYSpoKjMpLHU9bmV3IEZsb2F0MzJBcnJheShhKmgqMik7Zm9yKGxldCB4PW87eDxvK2g7eCsrKWZvcihsZXQgTT10O008dCthO00rKyl7Y29uc3QgZD0oeC1vKSphK00tdCxBPW4ueE1pbitNKm4uZHgseT1uLnpNaW4reCpuLmR6O2xbZCozXT1BLGxbZCozKzFdPW4ueVt4KmkrTV0sbFtkKjMrMl09eSx1W2QqMl09KEEtYW5SWzBdKS9hblJbMV0sdVtkKjIrMV09MS0oeS1hblJbMl0pL2FuUlszXTtjb25zdCBiPW4hPT1lJiYoTT09PTB8fHg9PT0wfHxNPT09aS0xfHx4PT09Yy0xKSxFPW4uYW5GaW5lPyhlLnlBdChBK24uZHgseSktZS55QXQoQS1uLmR4LHkpKS8oMipuLmR4KTpiPyhlLmJhc2VZQXQoQStlLmR4LHkpLWUuYmFzZVlBdChBLWUuZHgseSkpLygyKmUuZHgpOihuLnlbeCppK01hdGgubWluKE0rMSxpLTEpXS1uLnlbeCppK01hdGgubWF4KE0tMSwwKV0pLygyKm4uZHgpLFM9bi5hbkZpbmU/KGUueUF0KEEseStuLmR6KS1lLnlBdChBLHktbi5keikpLygyKm4uZHopOmI/KGUuYmFzZVlBdChBLHkrZS5keiktZS5iYXNlWUF0KEEseS1lLmR6KSkvKDIqZS5keik6KG4ueVtNYXRoLm1pbih4KzEsYy0xKSppK01dLW4ueVtNYXRoLm1heCh4LTEsMCkqaStNXSkvKDIqbi5keiksaz1NYXRoLmh5cG90KEUsMSxTKTtzW2QqM109LUUvayxzW2QqMysxXT0xL2ssc1tkKjMrMl09LVMva31jb25zdCB6PW5ldyBVaW50MTZBcnJheSgoYS0xKSooaC0xKSo2KTtsZXQgZj0wO2ZvcihsZXQgeD0wO3g8aC0xO3grKylmb3IobGV0IE09MDtNPGEtMTtNKyspe2lmKHIuc29tZShFPT50K00+PUUuaTAmJnQrTTxFLmkxJiZvK3g+PUUuajAmJm8reDxFLmoxKSljb250aW51ZTtjb25zdCBkPXgqYStNLEE9ZCsxLHk9ZCthLGI9eSsxO3pbZisrXT1kLHpbZisrXT15LHpbZisrXT1BLHpbZisrXT1BLHpbZisrXT15LHpbZisrXT1ifXJldHVybnt3aW5nOmFuSyxwb3M6bCxub3I6cyx1djp1LGlkeDpmPT09ei5sZW5ndGg/ejp6LnNsaWNlKDAsZil9fWZ1bmN0aW9uIFgxKG4pe2NvbnN0IHQ9W107Zm9yKGNvbnN0IG8gb2ZbbiwuLi5uLnBhdGNoZXNdKWZvcihsZXQgZT0wO2U8by5uei0xO2U9TWF0aC5taW4oZStOLGFuU3RvcChvLG4sZSwxKSkpZm9yKGxldCByPTA7cjxvLm54LTE7cj1NYXRoLm1pbihyK04sYW5TdG9wKG8sbixyLDApKSl7Y29uc3QgaT1vPT09bj9uLnBhdGNoZXMuZmlsdGVyKGM9PnI8Yy5pMSYmcitOPmMuaTAmJmU8Yy5qMSYmZStOPmMuajApOltdO3QucHVzaChEMShvLHIsZSxuLGkpKX1yZXR1cm4gdH1mdW5jdGlvbiBRKG4pe2lmKEFycmF5LmlzQXJyYXkobikpe2NvbnN0IHE9bi5tYXAoUSkscj1uZXcgSW50MTZBcnJheShxLnJlZHVjZSgobixwKT0+bitwLmxlbmd0aCwwKSk7bGV0IG49MDtmb3IoY29uc3QgcCBvZiBxKXIuc2V0KHAsbiksbis9cC5sZW5ndGg7cmV0dXJuIHJ9Y29uc3QgdD1hdG9iKG4pLG89bmV3IFVpbnQ4QXJyYXkodC5sZW5ndGgpO2ZvcihsZXQgZT0wO2U8dC5sZW5ndGg7ZSsrKW9bZV09dC5jaGFyQ29kZUF0KGUpO3JldHVybiBuZXcgSW50MTZBcnJheShvLmJ1ZmZlciwwLG8ubGVuZ3RoPj4xKX1hc3luYyBmdW5jdGlvbiBZMShuKXtjb25zdCB0PW5ldyBVaW50OEFycmF5KG4pLG89bmV3IERhdGFWaWV3KG4pO2xldCBlPTgscj0wLGk9MCxjPTAsYT0wLGg9MDtjb25zdCBsPVtdO2Zvcig7ZTx0Lmxlbmd0aDspe2NvbnN0IE09by5nZXRVaW50MzIoZSksZD1TdHJpbmcuZnJvbUNoYXJDb2RlKHRbZSs0XSx0W2UrNV0sdFtlKzZdLHRbZSs3XSk7aWYoZD09PSJJSERSIilyPW8uZ2V0VWludDMyKGUrOCksaT1vLmdldFVpbnQzMihlKzEyKSxjPXRbZSsxNl0sYT10W2UrMTddLGg9dFtlKzIwXTtlbHNlIGlmKGQ9PT0iSURBVCIpbC5wdXNoKHQuc3ViYXJyYXkoZSs4LGUrOCtNKSk7ZWxzZSBpZihkPT09IklFTkQiKWJyZWFrO2UrPTEyK019aWYoYyE9PTh8fGEhPT0yJiZhIT09Nnx8aCl0aHJvdyBuZXcgRXJyb3IoIlVuc3VwcG9ydGVkIHRlcnJhaW4gaW1hZ2UgZm9ybWF0Iik7Y29uc3Qgcz1hPT09Mj8zOjQsdT1uZXcgQmxvYihsKS5zdHJlYW0oKS5waXBlVGhyb3VnaChuZXcgRGVjb21wcmVzc2lvblN0cmVhbSgiZGVmbGF0ZSIpKSx6PW5ldyBVaW50OEFycmF5KGF3YWl0IG5ldyBSZXNwb25zZSh1KS5hcnJheUJ1ZmZlcigpKSxmPXIqcyx4PW5ldyBVaW50OEFycmF5KGYqaSk7Zm9yKGxldCBNPTA7TTxpO00rKyl7Y29uc3QgZD16W00qKGYrMSldLEE9TSooZisxKSsxLHk9TSpmO2ZvcihsZXQgYj0wO2I8ZjtiKyspe2NvbnN0IEU9Yj49cz94W3krYi1zXTowLFM9TT4wP3hbeS1mK2JdOjAsaz1iPj1zJiZNPjA/eFt5LWYrYi1zXTowO2xldCBUPXpbQStiXTtpZihkPT09MSlUKz1FO2Vsc2UgaWYoZD09PTIpVCs9UztlbHNlIGlmKGQ9PT0zKVQrPUUrUz4+MTtlbHNlIGlmKGQ9PT00KXtjb25zdCBZPU1hdGguYWJzKFMtayksRz1NYXRoLmFicyhFLWspLF89TWF0aC5hYnMoRStTLTIqayk7VCs9WTw9RyYmWTw9Xz9FOkc8PV8/UzprfXhbeStiXT1UJjI1NX19cmV0dXJue3dpZHRoOnIsaGVpZ2h0OmksY2hhbm5lbHM6cyxkYXRhOnh9fWFzeW5jIGZ1bmN0aW9uIEwxKG4sdCxvKXtjb25zdCBhbkc9KHUsZik9Pntjb25zdCBxPXU/ZmV0Y2godSx7c2lnbmFsOm99KS50aGVuKHE9PntpZighcS5vayl0aHJvdyBuZXcgRXJyb3IoIkNvdWxkIG5vdCBsb2FkIHRoZSB0b3duIGRhdGEiKTtyZXR1cm4gZihxKX0pOm51bGw7cSYmcS5jYXRjaCgoKT0+e30pO3JldHVybiBxfSxhblg9YW5HKG4ud2lkZXIscT0+cS5qc29uKCkpLGFuSD1hbkcobi53aWRlciYmbi53aWRlckhlaWdodCxxPT5xLmFycmF5QnVmZmVyKCkudGhlbihZMSkpO2xldFtlLHJdPWF3YWl0IFByb21pc2UuYWxsKFtmZXRjaChuLnRvd24se3NpZ25hbDpvfSkudGhlbihzPT57aWYoIXMub2spdGhyb3cgbmV3IEVycm9yKCJDb3VsZCBub3QgbG9hZCB0aGUgdG93biBkYXRhIik7cmV0dXJuIHMuanNvbigpfSkudGhlbihzPT4odCgiU3RyZWV0cyBhbmQgYnVpbGRpbmdzIikscykpLGZldGNoKG4uaGVpZ2h0LHtzaWduYWw6b30pLnRoZW4ocz0+e2lmKCFzLm9rKXRocm93IG5ldyBFcnJvcigiQ291bGQgbm90IGxvYWQgdGhlIHRlcnJhaW4iKTtyZXR1cm4gcy5hcnJheUJ1ZmZlcigpfSkudGhlbihZMSkudGhlbihzPT4odCgiVGVycmFpbiIpLHMpKV0pO2FuWCYmKGFuTWVyZ2UoZSxhd2FpdCBhblgpLHI9YW5TZXQocixhd2FpdCBhbkgpKTtpZihvLmFib3J0ZWQpdGhyb3cgby5yZWFzb247Y29uc3R7bWV0YTppfT1lLGM9ci53aWR0aCpyLmhlaWdodCxhPW5ldyBGbG9hdDMyQXJyYXkoYyksaD1uZXcgRmxvYXQzMkFycmF5KGMpLGw9ci5jaGFubmVscztmb3IobGV0IHM9MDtzPGM7cysrKWFbc109KHIuZGF0YVtzKmxdPDw4fHIuZGF0YVtzKmwrMV0pL2kuaGVpZ2h0U2NhbGUtaS5oZWlnaHRPZmZzZXQsaFtzXT1yLmRhdGFbcypsKzJdLzI1NTtyZXR1cm57dG93bjp7Li4uZSxob3VzZXM6UShlLmhvdXNlcyksY2FiaW5zOlEoZS5jYWJpbnMpLGNhcnM6UShlLmNhcnMpLHRyZWVzOlEoZS50cmVlcyl9LGhlaWdodHM6YSxleHBvc3VyZTpoLC4uLk0xKHtoZWlnaHRzOmEsZXhwb3N1cmU6aCxtZXRhOmkscm9hZHM6ZS5yb2Fkcyx0ZXJyYWluU3RlcDpuLnRlcnJhaW5TdGVwfSl9fWZ1bmN0aW9uIGFuU2thdGVMZXZlbChpLEwpe2NvbnN0IGxvPShhLGIsZCk9Pk1hdGgubWF4KDAsTWF0aC5mbG9vcigoYS1iKS9kKSksaGk9KGEsYixkLG4pPT5NYXRoLm1pbihuLTEsTWF0aC5jZWlsKChhLWIpL2QpKSxhPWxvKC0yNDIsaS54TWluLGkuZHgpLGI9aGkoLTE1MCxpLnhNaW4saS5keCxpLm54KSxsPWxvKC01MTIsaS56TWluLGkuZHopLGg9aGkoLTQxNixpLnpNaW4saS5keixpLm56KTtpZihiPD1hfHxoPD1sfHxMLnNvbWUobz0+YTxvLmkxJiZvLmkwPGImJmw8by5qMSYmby5qMDxoKSlyZXR1cm4gbnVsbDtjb25zdCBOPVtbLTIxLDkuOV0sWy0xOS42LDkuM10sWy0xMC44NSw5LjNdLFstMTAuNzUsMTIuNV0sWy01LjMsMTIuNV0sWy01LjEsOS42XSxbNSw5LjZdLFs4LjgsMTEuNl0sWzE1LjYsOS43XSxbMjEuNyw2LjVdLFsyNi41LDYuNV1dLFI9KHEsdyk9Pk1hdGgubWF4KDAsTWF0aC5taW4oMSxxL3cpKSxLPTE4LjM1LG49TWF0aC5tYXgoMSxNYXRoLnJvdW5kKE1hdGgubWF4KGkuZHgsaS5keikvMS4yNSkpLHgwPWkueE1pbithKmkuZHgsejA9aS56TWluK2wqaS5keix3PShiLWEpKm4rMSxrPShoLWwpKm4rMSxkeD1pLmR4L24sZHo9aS5kei9uLHk9bmV3IEZsb2F0MzJBcnJheSh3KmspO2ZvcihsZXQgcT0wO3E8aztxKyspZm9yKGxldCBwPTA7cDx3O3ArKyl7Y29uc3QgeD14MCtwKmR4LHo9ejArcSpkeixnPWkuYmFzZVlBdCh4LHopO2xldCB0PWc7aWYocCYmcSYmcDx3LTEmJnE8ay0xKXtjb25zdCB1PSh4KzE4My4xKSouOTg4NSsoeis0NDMuMikqLjE1MTMrOC4wNSx2PSh4KzE4My4xKSouMTUxMy0oeis0NDMuMikqLjk4ODU7Y29uc3QgVT0oeCsxODIuNjIpKi45ODQzOCsoeis0ODEuNTYpKi4xNzYwOCxWPSh6KzQ4MS41NikqLjk4NDM4LSh4KzE4Mi42MikqLjE3NjA4O2xldCB1cD1nO2lmKFY8PTIwLjYpe2NvbnN0IGt3PVY+LTExJiZWPDc/UigtMzQuNi1VLDEuNik6Vjw9LTExP1IoLTI3LVUsOSkqUigtMTEtViwzKTpSKC0zMy1VLDQpLGtuPVU8LTE5Ljc/UigtMTktViw3KTpSKC0yMS4zLVYsMS4yKTt1cD1LKyhnLUspKk1hdGgubWF4KGt3LGtuLFIoVS0yMC42LDIuNCkpO31lbHNlIGlmKHY+PTEyLjUpe2NvbnN0IGdhdGU9UigtMTUuNS11LDIuNSk7bGV0IGU9dj49MTQuNT9NYXRoLm1pbihLLEstLjYrLjE2Kih2LTE0LjUpKTpLLS42LS4yOSooMTQuNS12KTtlKz0oSy0uMS1lKSpnYXRlO3VwPWUrKGctZSkqTWF0aC5tYXgoUih1LTEwLDE0KSxSKC0yNC11LDUpKTt9bGV0IGU9TlswXVsxXTtmb3IobGV0IGM9MDtjKzE8Ti5sZW5ndGg7YysrKWlmKHU+TltjXVswXSllPU5bY11bMV0rKE5bYysxXVsxXS1OW2NdWzFdKSpNYXRoLm1pbigxLCh1LU5bY11bMF0pLyhOW2MrMV1bMF0tTltjXVswXSkpO2NvbnN0IHM9TWF0aC5tYXgoMCx2LWUpLGJhbms9UigtMTUuNS11LDIuNSkqUih1KzI5LDUpLHNvZnQ9TWF0aC5taW4ocywzKSouMytNYXRoLm1heCgwLHMtMykqLjYrTWF0aC5tYXgoMCx2LTEyLjU1KSouOSpSKHUrMjksNSksc3RlZXA9TWF0aC5taW4ocywxKSouMytNYXRoLm1heCgwLHMtMSkqLjg7dD1NYXRoLm1pbih1cCwxNi4wOCtzb2Z0KyhzdGVlcC1zb2Z0KSpiYW5rK01hdGgubWF4KDAsLTQxLXUpKi4zNStNYXRoLm1heCgwLHUtMjYuNSkqLjUrTWF0aC5tYXgoMCwtMjYtdikqLjUpO315W3EqdytwXT10O31yZXR1cm57aTA6YSxpMTpiLGowOmwsajE6aCx4TWluOngwLHpNaW46ejAseE1heDppLnhNaW4rYippLmR4LHpNYXg6aS56TWluK2gqaS5keixueDp3LG56OmssZHgsZHoseX19ZnVuY3Rpb24gYW5Db3VydExldmVsKGksTCl7Y29uc3QgbG89KGEsYixkKT0+TWF0aC5tYXgoMCxNYXRoLmZsb29yKChhLWIpL2QpKSxoaT0oYSxiLGQsbik9Pk1hdGgubWluKG4tMSxNYXRoLmNlaWwoKGEtYikvZCkpO3JldHVybiBbWy0zNzk2LC0zNzAwLDEyMTQsMTMxMSwwLjk1MzcsLTAuMzAwNywwLjQ1LFtbLTM3NDcuNzUsMTI2Mi40NSwtMjAsMjAsLTE5LjQsMTguOCwyNS42XV1dLFs0NTAsNTUyLC0xMTIyLC0xMDA3LDAuOTkwNywwLjEzNiwwLjM1LFtbNDkzLjM1LC0xMDQxLjk1LC0zNC44LDM0LjgsLTIwLDIwLjYsMjUuNzVdLFs0OTMuMzUsLTEwNDEuOTUsLTksMTcsLTI3LC0xOSwyNS43NV0sWzUxNi44LC0xMDkxLjIsLTIwLDIwLC0xOS4zLDIwLDIzLjddXV0sWzQsMzEsLTI4NCwtMjY0LjUsMSwwLDAuMzUsW1s5LjUsLTI3My44LC0yLjgsMy42LC0yLjYsMi40LDkuODZdLFsxNywtMjY4LjYsLTQuNSw2LC0xLjYsMiw5LjcyXV1dLFsxNjUsMzAzLC0yMTAsLTEyMSwwLjk1ODgsLTAuMjg0LDAuMyxbWzIxMi45LC0xNzEuMywtNDQuMSw0NC4xLC0yMi45LDI0LjYsNC41XSxbMjEyLjksLTE3MS4zLC0xMS4zLDQxLjUsMTguNiwzMC42LDQuNV0sWzIxMi45LC0xNzEuMywtNDEuNyw0MS43LC0yMC44LDIwLjQsNC4yXSxbMjg4LjQ0LC0xNjcuMDUsLTguMiw4LjIsLTYuNCw2LjQsNS40Ml1dXSxbLTQxMSwtMzU0LC01MjEsLTQ3NiwwLjk5MzcsMC4xMTIsMC41LFtbLTM2NC40NCwtNDkzLjQ2LC01LjQ1LDUuNDUsLTUuMyw1LjMsMjIuNjhdLFstMzY2LjA5LC01MDcuMzgsLTQuNjUsNC42NSwtMTAuMTUsMTAuMTUsMjIuNzJdLFstMzcxLjQzLC01MDEuMDksLTEuOTUsMS45NSwtMy4zLDMuMywyMi43Ml0sWy0zNzIuNzIsLTQ5OS45MywtMy4xLDMuMSwtMS44LDEuOCwyMi43Ml0sWy0zNjkuMzcsLTQ5Ni41MywtMS45LDEuOSwtMiwyLDIyLjcyXSxbLTM4OC4yMiwtNDkwLjA1LC0xNS41LDE1LjUsLTguMjUsOC4yNSwyMy4yXV1dXS5mbGF0TWFwKChbWCxFLFosRixjLHMsRyxRXSk9Pntjb25zdCBhPWxvKFgsaS54TWluLGkuZHgpLGI9aGkoRSxpLnhNaW4saS5keCxpLm54KSxsPWxvKFosaS56TWluLGkuZHopLGg9aGkoRixpLnpNaW4saS5keixpLm56KTtpZihiPD1hfHxoPD1sfHxMLnNvbWUobz0+YTxvLmkxJiZvLmkwPGImJmw8by5qMSYmby5qMDxoKSlyZXR1cm5bXTtjb25zdCBuPU1hdGgubWF4KDEsTWF0aC5yb3VuZChNYXRoLm1heChpLmR4LGkuZHopLzIuNSkpLHgwPWkueE1pbithKmkuZHgsejA9aS56TWluK2wqaS5keix3PShiLWEpKm4rMSxrPShoLWwpKm4rMSxkeD1pLmR4L24sZHo9aS5kei9uLHk9bmV3IEZsb2F0MzJBcnJheSh3KmspO2ZvcihsZXQgcT0wO3E8aztxKyspZm9yKGxldCBwPTA7cDx3O3ArKyl7Y29uc3QgeD14MCtwKmR4LHo9ejArcSpkejtsZXQgdD1pLmJhc2VZQXQoeCx6KTtpZihwJiZxJiZwPHctMSYmcTxrLTEpZm9yKGNvbnN0W20sbyxBLEIsQyxELEtdb2YgUSl7Y29uc3QgdT0oeC1tKSpjKyh6LW8pKnMsdj0oei1vKSpjLSh4LW0pKnMsZD1NYXRoLmh5cG90KE1hdGgubWF4KEEtdSwwLHUtQiksTWF0aC5tYXgoQy12LDAsdi1EKSkqRzt0PU1hdGgubWF4KEstZCxNYXRoLm1pbihLK2QsdCkpO315W3EqdytwXT10O31yZXR1cm5be2kwOmEsaTE6YixqMDpsLGoxOmgseE1pbjp4MCx6TWluOnowLHhNYXg6aS54TWluK2IqaS5keCx6TWF4Omkuek1pbitoKmkuZHosbng6dyxuejprLGR4LGR6LHl9XTt9KX0vKmFuQ291cnRzKi9mdW5jdGlvbiBNMSh7aGVpZ2h0czpuLGV4cG9zdXJlOnQsbWV0YTpvLHJvYWRzOmUsdGVycmFpblN0ZXA6cn0pe2NvbnN0IGk9bmV3IFUobix0LG8uZ3JpZFswXSxvLmdyaWRbMV0sby5zaXplWzBdLG8uc2l6ZVsxXSxyLHZvaWQgMCx2b2lkIDAsby5zaGlmdCksYW5RPShpLmFuPW8sYW5GaW5lKGksbyxyKSksYz1TMShpLGUpLGE9VTEoaSksaD1hJiZjLnNvbWUocz0+YS5pMDxzLmkxJiZzLmkwPGEuaTEmJmEuajA8cy5qMSYmcy5qMDxhLmoxKSxsPVsuLi5hJiYhaD9bYV06W10sLi4uYywuLi5hblFdO2NvbnN0IGFuU2s9YW5Ta2F0ZUxldmVsKGksbCk7YW5TayYmbC5wdXNoKGFuU2spO2FuQ291cnRMZXZlbChpLGwpLmZvckVhY2gobz0+bC5wdXNoKG8pKTtyZXR1cm4gaS5wYXRjaGVzLnB1c2goLi4ubCkse3N1cmZhY2U6aS55LHRlcnJhaW5QYXRjaGVzOmwsdGVycmFpblRpbGVzOlgxKGkpfX1jb25zdCB1MT1zZWxmLGkxPW5ldyBNYXA7ZnVuY3Rpb24gVyhuLHQ9W10pe3UxLnBvc3RNZXNzYWdlKG4sdCl9ZnVuY3Rpb24geDEobil7cmV0dXJuIG4ubWFwKHQ9PnQuYnVmZmVyKX1mdW5jdGlvbiBkMSh7c3VyZmFjZTpuLHRlcnJhaW5QYXRjaGVzOnQsdGVycmFpblRpbGVzOm99KXtyZXR1cm4geDEoW24sLi4udC5tYXAoKHt5OmV9KT0+ZSksLi4uby5mbGF0TWFwKCh7cG9zOmUsbm9yOnIsdXY6aSxpZHg6Y30pPT5bZSxyLGksY10pXSl9dTEub25tZXNzYWdlPWFzeW5jIG49Pnt2YXIgaTtjb25zdCB0PW4uZGF0YSx7aWQ6b309dDtpZigiY2FuY2VsImluIHQpeyhpPWkxLmdldChvKSk9PW51bGx8fGkuYWJvcnQoKTtyZXR1cm59Y29uc3QgZT1uZXcgQWJvcnRDb250cm9sbGVyLHtzaWduYWw6cn09ZTtpMS5zZXQobyxlKTt0cnl7Y29uc3R7am9iOmN9PXQ7aWYoYy5raW5kPT09IndvcmxkIil7Y29uc3QgYT1hd2FpdCBMMShjLnNvdXJjZSx1PT5XKHtpZDpvLHByb2dyZXNzOnV9KSxyKSx7dG93bjpoLGhlaWdodHM6bCxleHBvc3VyZTpzfT1hO1coe2lkOm8sdmFsdWU6YX0sWy4uLngxKFtsLHMsaC5ob3VzZXMsaC5jYWJpbnMsaC5jYXJzLGgudHJlZXNdKSwuLi5kMShhKV0pfWVsc2UgaWYoYy5raW5kPT09InRlcnJhaW4iKXtjb25zdCBhPU0xKGMuc291cmNlKTtXKHtpZDpvLHZhbHVlOmF9LGQxKGEpKX1lbHNle2NvbnN0IGE9YXdhaXQgZmV0Y2goYy51cmwse3NpZ25hbDpyfSk7aWYoIWEub2spdGhyb3cgbmV3IEVycm9yKCJDb3VsZCBub3QgbG9hZCBncm91bmQgZGV0YWlsIik7Y29uc3QgaD1hd2FpdCBjcmVhdGVJbWFnZUJpdG1hcChhd2FpdCBhLmJsb2IoKSx7aW1hZ2VPcmllbnRhdGlvbjoiZmxpcFkiLHByZW11bHRpcGx5QWxwaGE6Im5vbmUiLC4uLmMucmF3P3tjb2xvclNwYWNlQ29udmVyc2lvbjoibm9uZSJ9Ont9fSk7aWYoci5hYm9ydGVkKWguY2xvc2UoKTtlbHNlIHRyeXtXKHtpZDpvLHZhbHVlOmh9LFtoXSl9Y2F0Y2gobCl7dGhyb3cgaC5jbG9zZSgpLGx9fX1jYXRjaChjKXtyLmFib3J0ZWR8fFcoe2lkOm8sZXJyb3I6YyBpbnN0YW5jZW9mIEVycm9yP2MubWVzc2FnZTpTdHJpbmcoYyl9KX1maW5hbGx5e2kxLmRlbGV0ZShvKX19fSkoKTsK",k3=i=>Uint8Array.from(atob(i),t=>t.charCodeAt(0)),hf=typeof self<"u"&&self.Blob&&new Blob([k3(cf)],{type:"text/javascript;charset=utf-8"});function B3(i){let t;try{if(t=hf&&(self.URL||self.webkitURL).createObjectURL(hf),!t)throw"";const e=new Worker(t,{name:i==null?void 0:i.name});return e.addEventListener("error",()=>{(self.URL||self.webkitURL).revokeObjectURL(t)}),e}catch{return new Worker("data:text/javascript;base64,"+cf,{name:i==null?void 0:i.name})}finally{t&&(self.URL||self.webkitURL).revokeObjectURL(t)}}class G3{constructor(){k(this,"worker");k(this,"pending",new Map);k(this,"nextId",0);try{const t=new B3;this.worker=t,t.onmessage=e=>{const n=e.data,s=this.pending.get(n.id);s?s.receive(n):"value"in n&&"close"in n.value&&n.value.close()},t.onerror=e=>{e.preventDefault(),this.close(new Error("Could not start the model worker"))},t.onmessageerror=()=>this.close(new Error("Could not receive data from the model worker"))}catch{}}async run(t,e,n,s){if(n.aborted)throw n.reason;if(this.worker)try{return await this.request(this.worker,t,n,s)}catch{if(n.aborted)throw n.reason}return e()}close(t=new DOMException("Model closed","AbortError")){var e;(e=this.worker)==null||e.terminate(),this.worker=void 0;for(const n of this.pending.values())n.reject(t)}request(t,e,n,s){return new Promise((r,o)=>{const a=++this.nextId,l=()=>{this.pending.delete(a),n.removeEventListener("abort",c)},c=()=>{l(),t.postMessage({id:a,cancel:!0}),o(n.reason)},h=u=>{l(),o(u)};this.pending.set(a,{receive:u=>{if("progress"in u){s==null||s(u.progress);return}l(),"error"in u?o(new Error(u.error)):r(u.value)},reject:h}),n.addEventListener("abort",c,{once:!0});try{t.postMessage({id:a,job:e})}catch(u){h(u)}})}}/*anBatches1*/function anBoth(g){const n=g.attributes.position.count,x=g.index?g.index.array:null,m=x?x.length:n,I=new(2*n>65535?Uint32Array:Uint16Array)(2*m),G=new ze;for(const k in g.attributes){const a=g.attributes[k],A=a.array,B=new A.constructor(2*A.length);B.set(A);B.set(A,A.length);if(k==="normal")for(let i=0;i<A.length;i++)B[i]=-A[i];G.setAttribute(k,new Ie(B,a.itemSize,a.normalized))}for(let i=0;i+2<m;i+=3){const a=x?x[i]:i,b=x?x[i+1]:i+1,c=x?x[i+2]:i+2;I[i]=a;I[i+1]=c;I[i+2]=b;I[m+i]=n+a;I[m+i+1]=n+b;I[m+i+2]=n+c}return G.setIndex(new Ie(I,1)),G}
class anCars{constructor(group,sets){this.group=group;this.more(sets)}
more(sets){for(const m of(this.levels||[]).flat())m.removeFromParent(),m.dispose();this.contact=void 0;sets=this.sets=[...(this.sets||[]),...sets];const group=this.group;this.at=new Int8Array(sets.length).fill(3);this.was=new Int32Array(sets.length);let n=0;for(const s of sets)n+=s.body.count;const one=sets[0].meshes;
if(globalThis.anCarInto)return this.anSteps(sets,n);this.levels=[[0,1,2],[3],[4]].map(L=>{const all=L.map(i=>{const q=one[i],m=new je(q.geometry,q.material,n);m.name=q.name;m.castShadow=i===0||i===3;m.receiveShadow=q.receiveShadow;m.visible=!1;m.count=0;m.matrixAutoUpdate=!1;m.boundingSphere=new as;m.userData.anBatch=!0;if(q.instanceColor)m.setColorAt(0,new Pt(1,1,1));group.add(m);return m});
for(const m of all.slice(1))m.instanceMatrix=all[0].instanceMatrix,m.boundingSphere=all[0].boundingSphere;return all});
const c=one[0].children.find(q=>q.name==="parked-car-contact");if(c){const m=new je(c.geometry,c.material,n);m.name=c.name;m.count=0;m.instanceMatrix=this.levels[0][0].instanceMatrix;m.boundingSphere=this.levels[0][0].boundingSphere;this.levels[0][0].add(m);this.contact=m}}
anSteps(sets,n){const one=sets[0].meshes,kind=sets[0].shape-1,c=one[0].children.find(q=>q.name==="parked-car-contact");this.reach=[24,60,110];this.eye=null;this.contact?.removeFromParent();
const mesh=(g,like,sun,k,tint=!0)=>{const m=new je(g,like.material,k);m.name=like.name;m.castShadow=sun;m.receiveShadow=like.receiveShadow;m.visible=!1;m.count=0;m.matrixAutoUpdate=!1;m.boundingSphere=new as;m.userData.anBatch=!0;tint&&m.setColorAt(0,new Pt(1,1,1));this.group.add(m);return m};
const set=(L,k)=>{for(const m of L.slice(1))m.instanceMatrix=L[0].instanceMatrix,m.boundingSphere=L[0].boundingSphere;return L},near=(lv,k)=>{const q=Oc(kind,lv);return set([mesh(q.body,one[0],!0,k),mesh(q.trim,one[1],lv==="close",k,!1),mesh(q.panes,one[2],!1,k,!1)])};
this.levels=[near("close",Math.min(n,48)),near("lite",n),near("bare",n),[mesh(one[3].geometry,one[3],!0,n)],[mesh(one[4].geometry,one[4],!1,n)]];
if(c){const m=new je(c.geometry,c.material,n);m.name=c.name;m.count=0;m.matrixAutoUpdate=!1;m.frustumCulled=!1;this.group.add(m);this.contact=m}}
anStep(eye){let due=!this.eye||this.eye.distanceToSquared(eye)>9;for(let i=0;i<this.sets.length;i++){const s=this.sets[i],l=s.lod.level,v=s.body.instanceMatrix.version;if(l===this.at[i]&&v===this.was[i])continue;due=!0;this.at[i]=l;this.was[i]=v}if(!due)return;
(this.eye||(this.eye=new X)).copy(eye);const N=[0,0,0,0,0],B=this.anB||(this.anB=[0,0,0,0,0].map(()=>new Wi)),p=new X,put=(l,s,k)=>{const f=this.levels[l][0],a=s.body.instanceMatrix.array,i=N[l]++;for(let q=0;q<16;q++)f.instanceMatrix.array[i*16+q]=a[k*16+q];const C=s.body.instanceColor.array;for(let q=0;q<3;q++)f.instanceColor.array[i*3+q]=C[k*3+q];p.set(a[k*16+12],a[k*16+13],a[k*16+14]);B[l].expandByPoint(p)};
for(const b of B)b.makeEmpty();let sh=0;for(const s of this.sets){const v=s.lod.level;if(v>2||v<0)continue;const a=s.body.instanceMatrix.array,n=s.body.count;for(let k=0;k<n;k++){if(!a[k*16+15]||!(a[k*16]||a[k*16+2]))continue;if(v){put(v+2,s,k);continue}
const d=Math.hypot(a[k*16+12]-eye.x,a[k*16+13]-eye.y,a[k*16+14]-eye.z);let l=d<this.reach[0]&&N[0]<48?0:d<this.reach[1]?1:d<this.reach[2]?2:3;put(l,s,k);if(this.contact&&l<3){for(let q=0;q<16;q++)this.contact.instanceMatrix.array[sh*16+q]=a[k*16+q];sh++}}}
this.levels.forEach((L,l)=>{const f=L[0],n=N[l];if(n){for(const a of[f.instanceMatrix,f.instanceColor])a.clearUpdateRanges(),a.addUpdateRange(0,n*a.itemSize),a.needsUpdate=!0;B[l].expandByScalar(3).getBoundingSphere(f.boundingSphere)}for(const m of L)m.count=n,m.visible=n>0});
if(this.contact){this.contact.count=sh;this.contact.visible=sh>0;this.contact.instanceMatrix.needsUpdate=!0}}
update(eye){if(this.reach){if(eye)this.anStep(eye);return}let due=0;for(let i=0;i<this.sets.length;i++){const s=this.sets[i],l=s.lod.level,v=s.body.instanceMatrix.version;if(l===this.at[i]&&v===this.was[i])continue;due|=1<<this.at[i]|1<<l;this.at[i]=l;this.was[i]=v}for(let l=0;l<3;l++)due>>l&1&&this.fill(l)}
fill(l){const all=this.levels[l],first=all[0],box=new Wi;let n=0;for(const s of this.sets){if(s.lod.level!==l)continue;const from=s.meshes[l?l+2:0],k=from.count;first.instanceMatrix.array.set(from.instanceMatrix.array.subarray(0,k*16),n*16);first.instanceColor&&from.instanceColor&&first.instanceColor.array.set(from.instanceColor.array.subarray(0,k*3),n*3);n+=k;box.union(s.lod.bounds)}
for(const a of[first.instanceMatrix,first.instanceColor])if(a&&n){const w=n*a.itemSize;a.clearUpdateRanges();a.addUpdateRange(0,w);a.needsUpdate=!0}if(n)box.getBoundingSphere(first.boundingSphere);for(const m of all)m.count=n,m.visible=n>0;l===0&&this.contact&&(this.contact.count=n)}}
class anTrees{constructor(group,list){const by=new Map;this.all=[];for(const[key,lod,mesh]of list){const[s,x,z]=key.split(":").map(Number),k=s+":"+(x>>1)+":"+(z>>1);by.has(k)||by.set(k,[]);by.get(k).push({lod,mesh})}
for(const L of by.values()){if(L.length<2)continue;const one=L[0].mesh,m=new je(one.geometry,one.material,L.reduce((n,q)=>n+q.mesh.count,0)),box=new Wi;let n=0;m.setColorAt(0,new Pt(1,1,1));
for(const q of L){const k=q.mesh.count;m.instanceMatrix.array.set(q.mesh.instanceMatrix.array.subarray(0,k*16),n*16);m.instanceColor.array.set(q.mesh.instanceColor.array.subarray(0,k*3),n*3);n+=k;box.union(q.lod.bounds)}
m.name=one.name;m.receiveShadow=one.receiveShadow;m.matrixAutoUpdate=!1;m.visible=!1;m.boundingSphere=box.getBoundingSphere(new as);group.add(m);this.all.push({m,L})}}
update(){for(const s of this.all){let on=!0;for(const q of s.L)if(q.lod.level!==2){on=!1;break}if(on===s.m.visible)continue;s.m.visible=on;for(const q of s.L)q.mesh.visible=!on&&q.lod.level===2}}}
class uf{constructor(t,e){k(this,"bounds",new Wi);k(this,"level",-1);this.levels=t;for(const s of t)for(const r of s)r.computeBoundingBox(),this.bounds.union(r.boundingBox),r.castShadow=!0,e.add(r);const n=this.bounds.getBoundingSphere(new as);for(const s of t.flat())s.boundingSphere=n,s.visible=!1}update(t,e,n){const s=this.bounds.distanceToPoint(t),[r,o,a]=n,l=a+e*8,c=u=>this.level<0?1:this.level<=u?1.1:.9,h=s<=r*c(0)?0:s<=o*c(1)?1:s<=l*c(2)?2:3;if(h!==this.level){for(const u of this.levels[this.level]??[])u.visible=!1;for(const u of this.levels[h]??[])u.visible=!0;this.level=h}}}const df=.25,cr=[16053490,16053490,16053490,13225168,10725291,5593438,2040100,2838410,11020586,2054728,14266938,8368595],ff=[15223869,3113154,15909424,3843690,16777215,9329589,15764004,2042422,15231654,4899008],Ii=[14826299,15764004,15909424,3715691,3117008,13651872,3720896,16053490].map(P);function pf(){return Fc(0,!1)}/*anTrim1*/function Oc(i,few){const t=new ae,e=new ae,n=new ae;return kc(i,t,e,P(16777215),n,few),{body:t.build(),trim:e.build(),panes:n.build()}}function anShine(){const m=Js({roughness:.42});return globalThis.anCarGloss?globalThis.anCarGloss(m):m}function anPane(){const m=Js({roughness:.12});m.transparent=!0;m.opacity=.32;m.depthWrite=!1;m.forceSinglePass=!0;return globalThis.anCarGloss(m,!0)}function j3(){if(globalThis.anCarGloss)return anPane();return $s(new Tn({vertexColors:!0,transparent:!0,opacity:.34,depthTest:!0,depthWrite:!1,side:be,forceSinglePass:!0}))}function zc(i){const t=i===1,e=i===2,n=e?-2.3:-2.18,s=e?2.22:2.18,r=e?1.035:t?.99:.93;return{wagon:t,ute:e,tail:n,nose:s,sill:r,belt:a=>{const l=Math.max(0,(n+.58-a)/.58,(a-s+.55)/.55),c=a<0?t||e?.045:.095:.14,h=r-l*c;return{width:.88-.13*l,shoulder:h-.105,top:h}}}}function Fc(i,t){if(globalThis.anCarFar){const b=new ae;globalThis.anCarFar(b,i,null,t);return b.build()}const e=new ae,{wagon:n,ute:s,tail:r,nose:o,sill:a}=zc(i),l=P(16777215),c=P(6584713),h=P(2236966),u=s?1.63:n?1.6:1.49,d=s?-.37:n?-1.72:-.74,f=s?.64:.42,p=(M,m,g,v,x,y,_,L)=>{e.quad(-M,m,v,M,m,v,.65,x,_,-.65,x,_,L),e.quad(M,m,g,-M,m,g,-.65,x,y,.65,x,y,L),e.quad(M,m,v,M,m,g,.65,x,y,.65,x,_,L),e.quad(-M,m,g,-M,m,v,-.65,x,_,-.65,x,y,L),e.quad(-.65,x,_,.65,x,_,.65,x,y,-.65,x,y,l)};if(t)p(.88,.3,r,o,u,d,f,l);else{e.box(-.88,.3,r,.88,a,o,l),p(.77,a,s?-.52:n?-1.95:-1.47,1.02,u,d,f,c);for(const M of[-1.35,1.38])e.quad(.9,.02,M+.32,.9,.02,M-.32,.9,.57,M-.32,.9,.57,M+.32,h),e.quad(-.9,.02,M-.32,-.9,.02,M+.32,-.9,.57,M+.32,-.9,.57,M-.32,h)}return e.build()}function mf(i,t,e,n,s,r,o){const a=t>0?r-.025:r-.1,l=t<0&&(i===1||i===2);return[[e*.42,a,n],[e*(s-.022),a-(l?.13:0),n],[e*(s-.064),o-.025,n],[e*(t>0?.31:.43),o-.052,n]]}const Mf=12,Sa=64;function gf(i){if(globalThis.anCarLamps){const L=[1,-1].map(s=>globalThis.anCarLamps(i,"turn",s)),g=new ze;for(const[k,w]of[["position","positions"],["normal","normals"],["color","colors"]]){const a=new Float32Array(L[0][w].length+L[1][w].length);a.set(L[0][w]);a.set(L[1][w],L[0][w].length);g.setAttribute(k,new Ie(a,3))}g.userData.anSide=L[0].positions.length/3;const n=new ee(g,new Tn({vertexColors:!0,toneMapped:!1,side:be}));return n.visible=!1,n}const t=new ae,e=zc(i);for(const s of[1,-1])for(const r of[1,-1]){const o=i<0?r*2.1:r>0?e.nose:e.tail,a=o+r*.02;let l;if(i<0){const c=r>0?.755:.59,h=.865;l=[[s*c,.62,a],[s*h,.62,a],[s*h,.77,a],[s*c,.77,a]]}else{const{width:c,shoulder:h,top:u}=e.belt(o),[d,f,p,M]=mf(i,r,s,a,c,h,u),m=(g,v,x)=>[g[0]+(v[0]-g[0])*x,g[1]+(v[1]-g[1])*x,a];l=[m(d,f,.59),m(d,f,.99),m(M,p,.99),m(M,p,.59)]}s!==r&&l.reverse(),t.quad(...l[0],...l[1],...l[2],...l[3],P(16777215))}const n=new ee(t.build(),new Tn({color:16752666,toneMapped:!1}));return n.visible=!1,n}function xf(i,t){i.visible=t===-1||t===1,i.visible&&(i.name=t<0?"left-turn-indicator":"right-turn-indicator",i.geometry.setDrawRange(t<0?0:i.geometry.userData.anSide||Mf,i.geometry.userData.anSide||Mf))}function kc(i,t,e,n,s,few){/*anCars2*/if(globalThis.anCarInto)return globalThis.anCarInto(i,t,e,n,s,few);const r=P(4413799),o=P(3425876),a=P(2635588),l=P(8624550),c=P(6651533),h=s??e,u=P(2105636),d=P(2566960),f=P(11252924),p=P(5793135),M=(V,q,I,H,tt,J,W=!1,rt=0)=>{W?V.quad(...tt,...H,...I,...q,J,rt):V.quad(...q,...I,...H,...tt,J,rt)},{wagon:m,ute:g,tail:v,nose:x,sill:y,belt:_}=zc(i),L=g||m?1.55:1.42,w=g?1.63:m?1.6:1.49,S=g?-.52:m?-1.95:-1.47,T=g?-.37:m?-1.72:-.74,E=1.02,C=g?.64:.42,N=-1.35,R=1.38,A=.34,U=.387,z=[v,v+.58,x-.55,x];for(const V of[N,R])for(let q=0;q<=5;q++)z.push(V-U*Math.cos(Math.PI*q/5));z.sort((V,q)=>V-q);const G=V=>{const q=Math.min(Math.abs(V-N),Math.abs(V-R));return q<U+1e-5?A+Math.sqrt(Math.max(0,U*U-q*q)):.3};for(const V of[-1,1])for(let q=1;q<z.length;q++){const I=z[q-1],H=z[q],tt=_(I),J=_(H);M(t,[V*tt.width,G(I),I],[V*tt.width,tt.shoulder,I],[V*J.width,J.shoulder,H],[V*J.width,G(H),H],n,V<0)}const B=[v,v+.15,v+.58,S,E,x-.55,x].sort((V,q)=>V-q);for(let V=1;V<B.length;V++){const q=B[V-1],I=B[V],H=_(q),tt=_(I);for(const mt of[-1,1])M(t,[mt*H.width,H.shoulder,q],[mt*(H.width-.08),H.top,q],[mt*(tt.width-.08),tt.top,I],[mt*tt.width,tt.shoulder,I],n,mt<0);if(q>=S&&I<=E)continue;const J=g&&q>=v+.15&&I<=S,W=H.width-.08,rt=tt.width-.08;if(J)for(const mt of[-1,1])M(t,[mt*W,H.top,q],[mt*.665,H.top,q],[mt*.665,tt.top,I],[mt*rt,tt.top,I],n,mt<0),M(e,[mt*.665,H.top,q],[mt*.665,.7,q],[mt*.665,.7,I],[mt*.665,tt.top,I],d,mt<0);else M(t,[-W,H.top,q],[-rt,tt.top,I],[rt,tt.top,I],[W,H.top,q],n)}if(g){const V=v+.15,q=S;M(e,[-.665,.7,V],[-.665,.7,q],[.665,.7,q],[.665,.7,V],P(4343627));for(const[I,H]of[[V,1],[q,0]])M(e,[-.665,.7,I],[.665,.7,I],[.665,_(I).top,I],[-.665,_(I).top,I],d,!H)}const F=(V,q,I)=>{const H=S+(T-S)*I,tt=E+(C-E)*I;return[V*(.8-.145*I),y+(L-y)*I,H+(tt-H)*q]},Z=m?[0,.07,.275,.32,.56,.6,.935,1]:g?[0,.12,.33,.395,.925,1]:[0,.09,.47,.525,.925,1];for(const V of[-1,1]){const q=(I,H,tt,J,W,rt)=>M(W,F(V,I,tt),F(V,I,J),F(V,H,J),F(V,H,tt),rt,V<0);q(0,1,0,.07,t,n),q(0,1,.93,1,t,n);for(let I=1;I<Z.length;I++){const H=I%2===0,tt=I!==1&&I!==Z.length-1,J=h.vertexCount;q(Z[I-1],Z[I],.07,.93,H?h:tt?e:t,H?I===2?a:o:tt?d:n),H&&h.gradientY(J,y,L,I===2?a:o,I===2?c:l)}}for(const V of[-1,1])M(t,F(V,0,1),[V*.58,w,T+.045],[V*.58,w,C-.045],F(V,1,1),n,V<0);M(t,[-.58,w,T+.045],[-.58,w,C-.045],[.58,w,C-.045],[.58,w,T+.045],n);for(const V of[0,1]){const q=V?C-.045:T+.045;M(t,F(-1,V,1),F(1,V,1),[.58,w,q],[-.58,w,q],n,!V);const I=(J,W)=>[(J*2-1)*(.8-.145*W),y+(L-y)*W,F(1,V,W)[2]],H=(J,W,rt,mt,at,xt)=>M(J,I(W,mt),I(rt,mt),I(rt,at),I(W,at),xt,!V),tt=h.vertexCount;s?(H(t,0,.055,0,1,n),H(t,.945,1,0,1,n),H(e,.055,.945,0,.06,d),H(e,.055,.945,.94,1,d),H(h,.055,.945,.06,.94,V?r:a)):H(h,0,1,0,1,V?r:a),h.gradientY(tt,y,L,V?r:a,V?l:c)}if(s){const q=P(3620678),I=P(4935251),H=P(3685700),tt=J=>{if(few){const w0=.61,f=J-.075,k=J-.21,h=y+.24;e.quad(-w0,y-.06,J+.27,w0,y-.06,J+.27,w0,y-.06,k,-w0,y-.06,k,I);e.quad(-w0,.695,J+.27,w0,.695,J+.27,w0,y-.06,J+.27,-w0,y-.06,J+.27,I);e.quad(-w0,y-.085,f,w0,y-.085,f,w0,h,f,-w0,h,f,I);e.quad(w0,y-.085,k,-w0,y-.085,k,-w0,h,k,w0,h,k,I);e.quad(-w0,h,f,w0,h,f,w0,h,k,-w0,h,k,I);for(const W of[-.38,.38])e.quad(W-.103,h,J-.08,W+.103,h,J-.08,W+.103,y+.36,J-.08,W-.103,y+.36,J-.08,H),e.quad(W+.103,h,J-.1,W-.103,h,J-.1,W-.103,y+.36,J-.1,W+.103,y+.36,J-.1,H);return}for(const W of[-.38,.38])e.box(W-.23,.695,J-.22,W+.23,y-.06,J+.27,I),e.box(W-.23,y-.085,J-.21,W+.23,y+.24,J-.075,I),e.box(W-.103,y+.235,J-.185,W+.103,y+.36,J-.08,H)};e.box(-.7,.6829999999999999,S+.05,.7,.695,E-.05,P(2698545)),e.box(-.71,y-.23,E-.4,.71,y+.022,E-.14,q),few||e.box(-.6,y,E-.43,-.22,y+.105,E-.26,d),tt(g?.05:m?-.1:(S+E)/2+.17),g||tt(S+(m?.62:.79))}if(m)for(const V of[-1,1]){const q=V*.56;e.box(q-.032,w,T+.17,q+.032,1.67,C-.21,d)}for(const V of[-1,1]){const q=V>0?x:v,{width:I,shoulder:H,top:tt}=_(q);if(g&&V<0){const rt=[[-I,.3,q],[I,.3,q],[I,H,q],[-I,H,q]],mt=[[-.41,.59,q],[.41,.59,q],[.46,.74,q],[-.46,.74,q]],at=[[-.39,.612,q+.024],[.39,.612,q+.024],[.43,.716,q+.024],[-.43,.716,q+.024]];for(let xt=0;xt<4;xt++){const wt=(xt+1)%4;M(t,rt[xt],rt[wt],mt[wt],mt[xt],n,!0),M(t,mt[xt],mt[wt],at[wt],at[xt],n,!0)}M(t,at[0],at[1],at[2],at[3],Wt(n,.88),!0)}else M(t,[-I,.3,q],[I,.3,q],[I,H,q],[-I,H,q],n,V<0);M(t,[-I,H,q],[I,H,q],[I-.08,tt,q],[-I+.08,tt,q],n,V<0);const J=q+V*.008;for(const rt of[-1,1])M(e,...mf(i,V,rt,J,I,H,tt),V>0?P(14477800):P(12003881),rt!==V,V>0?1.1:.6);V>0?M(e,[-.48,.39,J],[.48,.39,J],[.53,.54,J],[-.53,.54,J],d):g&&M(e,[-.12,.76,J],[.12,.76,J],[.12,.8,J],[-.12,.8,J],d,!0);const W=q+V*.012;M(e,[-.2,.44,W],[.2,.44,W],[.2,.55,W],[-.2,.55,W],P(14014927),V<0)}/*anMore1*/for(const[q,c]of globalThis.anCarMore?.(i,few||!s)||[])(c?e:t).quad(...q,c||n);e.box(-.7,.23,v+.22,.7,.69,x-.22,d,null);const $=(V,q,I,H)=>[V,A+H*Math.sin(I)*Math.sin(.4*Math.PI),q+H*Math.cos(I)];for(const V of[-1,1])for(const q of[N,R]){const I=V*.69,H=V*.9,tt=V*.912;for(let J=0;J<8;J++){const W=J*Math.PI/4,rt=(J+1)*Math.PI/4,mt=$(H,q,W,.34),at=$(H,q,rt,.34);few&&J<4||M(e,$(I,q,W,.34),mt,at,$(I,q,rt,.34),u,V<0),V>0?e.tri(H,A,q,...at,...mt,u):e.tri(H,A,q,...mt,...at,u)}for(let J=0;J<6;J++){const W=$(tt,q,J*Math.PI/3,.188),rt=$(tt,q,(J+1)*Math.PI/3,.188),mt=J%2?f:p;V>0?e.tri(V*.905,A,q,...rt,...W,mt):e.tri(V*.905,A,q,...W,...rt,mt)}}}function _a(i,t,e,n,s,r){const o=-t/2,a=t*.12,l=t/2,c=e/2,h=c*.5,u=Wt(s,.72);for(const f of[-1,1])f>0?(i.quad(h,0,o,c*.88,n,o,c,n,a,h,0,a,s),i.quad(h,0,a,c,n,a,0,n*1.12,l,0,.1,l*.86,s)):(i.quad(-h,0,a,-c,n,a,-c*.88,n,o,-h,0,o,s),i.quad(0,.1,l*.86,0,n*1.12,l,-c,n,a,-h,0,a,s));i.quad(-h,0,o,-c*.88,n,o,c*.88,n,o,h,0,o,u),i.quad(-h,0,o,h,0,o,h,0,a,-h,0,a,u),i.tri(-h,0,a,h,0,a,0,.1,l*.86,u);const d=n*.8;i.quad(-c*.84,d,o+.05,c*.84,d,o+.05,c*.95,d,a,-c*.95,d,a,r),i.tri(-c*.95,d,a,c*.95,d,a,0,d,l*.95,r)}function H3(i,t){const e=new ae,n=P(16119280);if(i===0)_a(e,4.6,1.9,.75,t()<.5?P(12962767):Ii[Math.floor(t()*6)],P(10133668)),e.box(-.2,.55,-2.65,.2,1.25,-2.25,P(1974822)),e.box(-.75,.6,-.9,.75,.72,-.5,P(9138002)),e.box(-.75,.6,.4,.75,.72,.8,P(9138002));else if(i===1){const s=Ii[Math.floor(t()*Ii.length)];_a(e,7.4,2.7,1.25,n,P(15131350)),/*anBits1*/e.box(-1.37,.72,-3.74,1.37,.9,.95,s,null),e.box(-1.05,1,-1.2,1.05,2.25,1.9,n,P(15329248)),e.quad(-1,1.45,1.92,1,1.45,1.92,.9,2.2,1.92,-.9,2.2,1.92,P(2240572),.4),e.box(-1.07,1.5,-.9,-1.03,2.1,1.6,P(2240572),null),e.box(1.03,1.5,-.9,1.07,2.1,1.6,P(2240572),null),e.box(-.9,2.25,-1,.9,2.33,1.2,n),e.cyl(0,2.33,-.6,.03,.02,1.6,4,P(9278358))}else _a(e,9,2.8,1.3,t()<.6?n:P(2377070),P(14208952)),e.box(-.85,1.05,-1.6,.85,1.55,1.6,n,P(15329248)),e.cyl(0,1.05,.9,.08,.05,11.5,5,P(14014682)),e.box(-.06,2.45,-3,.06,2.57,.9,P(14014682)),e.blob(0,2.72,-1.05,.17,.17,1.9,5,3,P(3104666)),e.quad(-.01,12.4,.9,.01,12.4,.9,.01,1.4,4.4,-.01,1.4,4.4,P(10133154));return e.build()}function W3(i){const t=new ae;return _a(t,4.2,1.5,.55,P(16119280),P(14736588)),t.cyl(0,.45,.5,.04,.03,6,4,P(14014682)),t.tri(.02,6.3,.5,.02,1.1,.45,.6,1.2,-2,i),t.tri(.02,4.6,.6,.3,1,1.9,.02,1,.6,P(16250866)),t.blob(.35,.95,-.9,.22,.4,.22,5,3,P(14238767)),t.build()}function V3(i,t){const e=new ae,n=8,s=9,r=2.6;for(let o=0;o<n;o++){const a=-1.15+o/n*2.3,l=-1.15+(o+1)/n*2.3,c=Math.sin(a)*s*.5,h=Math.cos(a)*s*.42,u=Math.sin(l)*s*.5,d=Math.cos(l)*s*.42,f=o===0||o===n-1||o===3||o===4?t:i;e.quad(c,h,-r/2,u,d,-r/2,u,d,r/2,c,h,r/2,f)}return e.build()}function Y3(i,t){const e=new ae;return e.box(-.22,0,-.75,.22,.06,.75,i),e.blob(-.25,.75,0,.2,.62,.22,5,3,t),e.blob(-.42,1.48,0,.13,.14,.13,5,3,P(14264711)),e.build()}function X3(i){const t=new ae;return t.blob(0,.02,0,.27,.05,1.05,6,2,i),t.blob(0,.42,-.1,.2,.4,.18,5,3,P(1976112)),t.blob(0,.9,-.1,.12,.13,.12,5,3,P(14264711)),t.build()}function K3(i){const t=new Map;for(const r of i){if(r.cls>1||!r.name||r.flags)continue;const o=t.get(r.name)??[];o.push(r),t.set(r.name,o)}const e=[],n=(r,o)=>o?[r[r.length-3],r[r.length-1]]:[r[0],r[2]],s=r=>{const o=new Float32Array(r.length);for(let a=0;a<r.length/3;a++)o.set(r.subarray(a*3,a*3+3),r.length-3-a*3);return o};for(const r of t.values()){const o=r.map(l=>l.pts),a=r[0].width;for(;o.length;){let l=Array.from(o.pop()),c=!0;for(;c;){c=!1;for(let f=0;f<o.length;f++){const p=o[f],M=[l[l.length-3],l[l.length-1]],m=[l[0],l[2]],g=(y,_)=>Math.hypot(y[0]-_[0],y[1]-_[1])<2.5;let v=null,x=!0;if(g(M,n(p,!1))?v=p:g(M,n(p,!0))?v=s(p):g(m,n(p,!0))?(v=p,x=!1):g(m,n(p,!1))&&(v=s(p),x=!1),!!v){l=x?l.concat(Array.from(v.subarray(3))):Array.from(v.subarray(0,v.length-3)).concat(l),o.splice(f,1),c=!0;break}}}const h=new Float32Array(l),u=h.length/3,d=new Float32Array(u);for(let f=1;f<u;f++)d[f]=d[f-1]+Math.hypot(h[f*3]-h[f*3-3],h[f*3+2]-h[f*3-1]);d[u-1]>380&&e.push({pts:h,cum:d,length:d[u-1],width:a})}}return e}const $i=(i,t)=>`${Math.round(i*4)}_${Math.round(t*4)}`;function Bc(i,t=2,e=320){if(i.length<=(e<320?24:96)||t===0)return[i];let n=1/0,s=-1/0,r=1/0,o=-1/0;for(const u of i)n=Math.min(n,u.x),s=Math.max(s,u.x),r=Math.min(r,u.z),o=Math.max(o,u.z);const a=s-n,l=o-r;if(Math.max(a,l)<e)return[i];const c=a>l?"x":"z";i.sort((u,d)=>u[c]-d[c]);const h=Math.floor(i.length/2);return[...Bc(i.slice(0,h),t-1,e),...Bc(i.slice(h),t-1,e)]}class Q3{constructor(t,e,n,s,r){k(this,"group",new hn);k(this,"afloat",new hn);k(this,"boats",[]);k(this,"dinghies",[]);k(this,"kites",[]);k(this,"kiteLines");k(this,"surfers",[]);k(this,"traffic");k(this,"trafficTrim");k(this,"cars",[]);k(this,"parkedAt",new Map);k(this,"parkedSets",[]);k(this,"hiddenCars",new Set);k(this,"cabinCar");k(this,"drivenAt",new Map);k(this,"drivenSets",[]);k(this,"carMat",anShine());k(this,"carMatI",anShine());k(this,"carMatC",anShine());k(this,"carGlass",j3());k(this,"tmpE",new On);k(this,"nothing",new $t().makeScale(0,0,0));k(this,"gulls");k(this,"gullState",[]);k(this,"tmpM",new $t);k(this,"tmpQ",new Pn);k(this,"tmpP",new X);k(this,"up",new X(0,1,0));k(this,"one",new X(1,1,1));k(this,"contact");k(this,"walkers");this.ctx=t,this.closeCarShadows=n,this.roadSurfaceAt=s,this.hostCarLift=r,this.group.name="life",/*anLife1*/this.group.userData.life=this,this.group.add(this.afloat);const o=this.carMat;this.addParkedCars(),this.addTraffic(o),this.addBoats(o,e),this.addKites(o),this.addSurfers(o,e),this.addPeople(e),this.addGulls(e),this.update(0,0)}setTide(t){this.afloat.position.y=t}sit(t,e,n,s){const r=this.ctx.hf,o=Math.sin(n),a=Math.cos(n),l=/*anStand1*/(f,p)=>{const b=this.roadSurfaceAt(f,p)??r.yAt(f,p),q=globalThis.anStandY?.(f,p);return q>b&&q<b+.6?q:b},c=l(t+o*1.3,e+a*1.3),h=l(t-o*1.3,e-a*1.3),u=l(t-a*.8,e+o*.8),d=l(t+a*.8,e-o*.8);return this.tmpQ.setFromEuler(this.tmpE.set(-Math.atan2(c-h,2.6),n,Math.atan2(d-u,1.6),"YXZ")),this.tmpM.compose(this.tmpP.set(t,(c+h+u+d)/4+s,e),this.tmpQ,this.one)}carShapes(t){return t?Oc(t-1,globalThis.anCarInto?"near":void 0):{body:pf(),trim:void 0,panes:void 0}}makeCabinCar(t,e,lv){const n=new ae,s=new ae;kc(t,n,n,e,s,lv);const r=new hn,o=new ee(n.build(),this.carMat);o.name="vehicle-cabin-shell",o.castShadow=o.receiveShadow=!0;const a=new ee(s.build(),j3());return a.name="vehicle-window-panes",r.add(o,a),{group:r,shell:o,panes:a,remove(){r.removeFromParent(),o.geometry.dispose(),a.geometry.dispose(),a.material.dispose()}}}makeTrafficCar(t,e,n,s,r){const o=new ae,a=P(e);kc(t,o,o,a);const l=o.build(),c=l.boundingBox,h=(M,m)=>globalThis.anCarInto?1:Math.min(1,M/m),u=new X(h(n,Math.max(-c.min.x,c.max.x)),h(r,c.max.y),h(s,Math.max(-c.min.z,c.max.z))),d=new ee(l,this.carMat);d.name="traffic-stock-shell",d.castShadow=d.receiveShadow=!0,d.scale.copy(u);const f=new hn;f.name=["traffic-sedan","traffic-wagon","traffic-ute"][t],f.matrixAutoUpdate=!1,f.visible=!1,f.add(d),this.group.add(f);let p;return{mesh:f,scale:u,setCabin:M=>{M&&!p&&(p=this.makeCabinCar(t,a,"near"),p.group.scale.copy(u),f.add(p.group)),p&&(p.group.visible=M),d.visible=!M},remove:()=>{f.removeFromParent(),l.dispose(),p==null||p.remove()}}}addParkedCars(){const{town:t,hf:e,paths:n}=this.ctx,s=t.cars,r=s.length/er,o=[[],[],[],[]],a=new Set,l=(u,d)=>`${Math.round(u/7)}_${Math.round(d/7)}`;for(let u=0;u<r;u++){const d=s[u*er]/4,f=s[u*er+1]/4;if(this.ctx.isClear(d,f)||!this.ctx.isDetail(d,f)&&this.ctx.roads.nearest(d,f,5.5))continue;const p=1+(s[u*er+3]+u)%3;o[p].push({x:d,z:f,heading:s[u*er+2]/10*(Math.PI/180),colour:cr[(s[u*er+3]*7+u)%cr.length]}),a.add(l(d,f))}const c=Pe(911);let h=0;for(const u of n){if(h>=1100||u.width<3.4||u.width>12)continue;const d=u.pts.length/3;let f=20+c()*60;for(let p=1;p<d;p++){const M=u.pts[(p-1)*3],m=u.pts[(p-1)*3+2],g=u.pts[p*3],v=u.pts[p*3+2],x=Math.hypot(g-M,v-m);if(f-=x,f>0||x<.01)continue;f=28+c()*70;const y=c()<.5?1:-1,_=(g-M)/x,L=(v-m)/x,w=Math.max(u.width/2-.55,1.5),S=g+L*w*y,T=v-_*w*y,E=Math.floor(c()*cr.length),C=Math.floor(c()*3);if(e.metresAt(S,T)<.6||!e.inside(S,T,30)||this.ctx.isClear(S,T))continue;let N=!0;for(let R=-1;R<=1&&N;R++)for(let A=-1;A<=1;A++)if(a.has(`${Math.round(S/7)+R}_${Math.round(T/7)+A}`)){N=!1;break}N&&!(u.cls===0||u.flags&4)&&(a.add(l(S,T)),o[1+C].push({x:S,z:T,heading:Math.atan2(_*y,L*y),colour:cr[E]}),h++)}}/*anMix1*/if(globalThis.anCarMix){const q=o.flatMap((u,d)=>u.map(k=>(k.kind=d-1,k)));globalThis.anCarMix(q);for(const u of o)u.length=0;for(const k of q)o[1+k.kind].push(k)}o.forEach((u,d)=>this.addParkedShape(u,d))}/*anPark1*/anPark(t,e,n){const s=Math.sin(n),r=Math.cos(n),o=(l,c)=>this.roadSurfaceAt(l,c)!=null,a=l=>{let c=0;for(const h of[1.3,-1.3])for(const u of[.8,-.8])o(t+r*l+s*h+r*u,e-s*l+r*h-s*u)&&c++;return c},i=a(0);let d=0;if(i>0&&i<4){const l=o(t,e)?4:0;t:for(let c=.1;c<1.65;c+=.1)for(const h of[c,-c])if(a(h)===l){d=h;break t}}return this.sit(t+r*d,e-s*d,n,.02)}addParkedShape(t,e){/*anFewer1*/const anGo=globalThis.anFewerCars;anGo&&(t=t.filter(q=>!anGo(q.x,q.z)));if(!t.length)return;const anFrom=this.parkedSets.length;const n=Oc(e-1,!0),s=n.body.boundingBox.clone().union(n.trim.boundingBox),r={halfWidth:Math.max(-s.min.x,s.max.x),halfLength:Math.max(-s.min.z,s.max.z),height:s.max.y},o=Fc(e-1,!1),a=Fc(e-1,!0);for(const l of Bc(t,5,140)){const c=this.parkedSets.length,h=new je(n.body,this.carMat,l.length),u=new je(n.trim,this.carMat,l.length),d=new je(n.panes,this.carGlass,l.length),f=new je(o,this.carMat,l.length),p=new je(a,this.carMat,l.length);h.material=f.material=p.material=this.carMatC,u.material=this.carMatI,h.name="parked-car-near-body",u.name="parked-car-near-trim",d.name="parked-car-near-panes",f.name="parked-car-mid",p.name="parked-car-far";const M=[h,u,d,f,p],m=[h,f,p],g=new Pt;l.forEach((x,y)=>{const{x:_,z:L,heading:w,colour:S}=x,T=this.anPark(_,L,w);for(const E of M)E.setMatrixAt(y,T);g.set(S);for(const E of m)E.setColorAt(y,g);this.parkedAt.set($i(_,L),{set:c,k:y,x:_,y:T.elements[13],z:L,heading:w})});const v=new uf([[h,u,d],[f],[p]],{add(){}});d.castShadow=!1,this.closeCarShadows&&this.addContactShadow(h),this.parkedSets.push({body:h,meshes:M,homeMatrices:Float32Array.from(h.instanceMatrix.array),lod:v,shape:e,envelope:r}),l.forEach(({x,z:y})=>{const _=$i(x,y);this.hiddenCars.has(_)&&this.showParkedCar(this.parkedAt.get(_),!1)})}const anKind=(this.anKinds??=[])[e],anNew=this.parkedSets.slice(anFrom);anKind?anKind.more(anNew):(this.anCars??=[]).push(this.anKinds[e]=new anCars(this.group,anNew))}/*anResit1*/anResit(){let c=0;const v=new Set;for(const[k,q]of this.parkedAt){const s=this.parkedSets[q.set],a=s.homeMatrices,o=q.k*16,m=this.sit(a[o+12],a[o+14],q.heading,.02);if(Math.abs(m.elements[13]-a[o+13])<.004)continue;m.toArray(a,o),q.y=m.elements[13],c++,v.add(s);if(!this.hiddenCars.has(k)&&!this.drivenAt.has(k)&&this.cabinCar?.key!==k)for(const h of s.meshes)h.setMatrixAt(q.k,m)}for(const s of v)for(const h of s.meshes)h.instanceMatrix.needsUpdate=!0;return c}addContactShadow(t){this.contact??(this.contact={geometry:new Zn(2.5,5.1).rotateX(-Math.PI/2).translate(0,.027,0),material:new tn({transparent:!0,depthWrite:!1,vertexShader:`varying vec2 patchUV;
          void main(){patchUV=2.*uv-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 patchUV;
          void main(){float edge=length(max(abs(patchUV)-vec2(.49,.57),0.)/vec2(.50,.42));
            gl_FragColor=vec4(.012,.015,.016,.32*(1.-smoothstep(.05,1.,edge)));
            #include <colorspace_fragment>
          }`})});const e=new je(this.contact.geometry,this.contact.material,t.count);e.name="parked-car-contact",e.instanceMatrix=t.instanceMatrix,e.boundingSphere=t.boundingSphere,t.add(e)}addCars(t){globalThis.anCarMix&&(t=globalThis.anCarMix(t.map(n=>({...n}))));const e=[[],[],[],[]];for(const n of t)e[1+(n.kind??0)%3].push(n);e.forEach((n,s)=>this.addParkedShape(n,s))}setControlledCar(t,e=0){var r,o,a;const n=t===null?void 0:t>=9e5?`t${t-9e5}`:$i(t,e);if(n&&!this.parkedAt.has(n)&&!this.drivenAt.has(n))return!1;const s=(r=this.cabinCar)==null?void 0:r.key;if(s===n)return!0;(a=(o=this.cabinCar)==null?void 0:o.view)==null||a.remove(),this.cabinCar=n?{key:n}:void 0;for(const l of[s,n]){if(l===void 0)continue;const c=!this.hiddenCars.has(l),h=this.drivenAt.get(l),u=this.parkedAt.get(l);h?this.showDrivenCar(l,h,c):u&&this.showParkedCar(u,c)}return!0}showCabinCar(t,e,n,s){const r=this.cabinCar;if((r==null?void 0:r.key)!==t)return!1;if(n&&!r.view){const o=this.parkedAt.get(t),a=this.drivenAt.get(t),l=o&&this.parkedSets[o.set],c=new Pt;o&&l?l.body.getColorAt(o.k,c):a&&this.drivenSets[a.set].body.getColorAt(a.k,c);const h=(l==null?void 0:l.shape)??(a==null?void 0:a.set)??1,u=r.view=this.makeCabinCar(Math.max(0,h-1),[c.r,c.g,c.b]);u.group.name="native-close-car",u.group.matrixAutoUpdate=!1,this.contact&&(u.contact=new je(this.contact.geometry,this.contact.material,1),u.contact.name="parked-car-contact",u.group.add(u.contact)),this.group.add(u.group)}return r.view&&(r.view.group.visible=n,r.view.group.matrix.copy(e),r.view.group.matrixWorldNeedsUpdate=!0,r.view.contact&&(r.view.contact.visible=s)),!0}showParkedCar(t,e){const n=this.parkedSets[t.set],s=$i(t.x,t.z),r=this.tmpM.fromArray(n.homeMatrices,t.k*16),o=!this.drivenAt.has(s)&&this.showCabinCar(s,r,e,!0),a=e&&!o?r:this.nothing;for(const l of n.meshes)l.setMatrixAt(t.k,a),l.instanceMatrix.needsUpdate=!0}setHiddenCars(t){const e=new Set(t.map(([n,s])=>$i(n,s)));for(const[n,s]of this.parkedAt){const r=!e.has(n);if(r===!this.hiddenCars.has(n))continue;const o=this.drivenAt.get(n);o?this.showDrivenCar(n,o,r):this.showParkedCar(s,r)}this.hiddenCars=e}carBlocker(t,e){const n=this.drivenAt.get(t),s=n??e;return{id:[e.x,e.z],x:s.x,y:n?n.y+this.hostCarLift:e.y,z:s.z,heading:s.heading,...this.parkedSets[e.set].envelope}}parkedCarBlockers(){const t=[];for(const[e,n]of this.parkedAt)this.hiddenCars.has(e)||t.push(this.carBlocker(e,n));return t}parkedCarBlocker(t,e){const n=$i(t,e),s=this.parkedAt.get(n);return s&&!this.hiddenCars.has(n)?this.carBlocker(n,s):null}nearestCar(t,e,n){let s=null;for(const[r,o]of this.parkedAt){if(this.hiddenCars.has(r))continue;const a=this.drivenAt.get(r)??o,l=Math.hypot(a.x-t,a.z-e);l<(s?s.distance:n)&&(s={id:[o.x,o.z],x:a.x,z:a.z,heading:a.heading,distance:l,kind:Math.max(0,(this.parkedSets[o.set]?.shape??1)-1)})}return this.cars.forEach((r,o)=>{const a=this.drivenAt.get(`t${o}`)??r,l=Math.hypot(a.x-t,a.z-e);l<(s?s.distance:n)&&(s={id:[9e5+o,0],x:a.x,z:a.z,heading:a.heading,distance:l})}),s}resetCar(t,e){var c,h;const n=t>=9e5?this.cars[t-9e5]:void 0,s=n?`t${t-9e5}`:$i(t,e),r=this.drivenAt.get(s);if(!r)return!1;this.drivenAt.delete(s),((c=this.cabinCar)==null?void 0:c.key)===s&&((h=this.cabinCar.view)==null||h.remove(),this.cabinCar=void 0);const o=this.drivenSets[r.set],a=--o.n;if(r.k!==a)for(const[u,d]of this.drivenAt){if(d.set!==r.set||d.k!==a)continue;const f=new Pt;o.body.getColorAt(a,f),d.k=r.k,o.body.setColorAt(d.k,f),o.body.instanceColor.needsUpdate=!0,this.showDrivenCar(u,d,!this.hiddenCars.has(u));break}o.body.count=a,o.trim&&(o.trim.count=a),o.panes&&(o.panes.count=a),r.indicator&&(r.indicator.removeFromParent(),r.indicator.geometry.dispose(),r.indicator.material.dispose()),n&&(n.gone=!1);const l=this.parkedAt.get(s);return l&&!this.hiddenCars.has(s)&&this.showParkedCar(l,!0),!0}showDrivenCar(t,e,n){const s=this.drivenSets[e.set],r=this.showCabinCar(t,e.matrix,n,!1),o=n&&!r?e.matrix:this.nothing;s.body.setMatrixAt(e.k,o),s.body.instanceMatrix.needsUpdate=!0;for(const a of[s.trim,s.panes])a&&(a.setMatrixAt(e.k,o),a.instanceMatrix.needsUpdate=!0);e.indicator&&(xf(e.indicator,n?e.signal:0),e.indicator.visible&&(e.indicator.matrix.copy(e.matrix),e.indicator.matrixWorldNeedsUpdate=!0))}driveCar(t,e,n,s,r,o,a=0,l=0,c=0){const h=t>=9e5?this.cars[t-9e5]:void 0,u=h?`t${t-9e5}`:$i(t,e),d=h?void 0:this.parkedAt.get(u);if(!d&&!h)return!1;let f=this.drivenAt.get(u);if(!f){if(this.drivenAt.size>=Sa||this.hiddenCars.has(u))return!1;const p=d?this.parkedSets[d.set].shape:this.trafficTrim?1:0;let M=this.drivenSets[p];if(!M){const g=this.carShapes(p);M=this.drivenSets[p]={body:new je(g.body,this.carMatC,Sa),trim:g.trim?new je(g.trim,this.carMatI,Sa):void 0,panes:g.panes?new je(g.panes,this.carGlass,Sa):void 0,n:0};for(const v of[M.body,M.trim,M.panes])v&&(v.count=0,v.frustumCulled=!1,v.castShadow=v!==M.panes,this.group.add(v))}f={set:p,k:M.n++,x:n,y:s,z:r,heading:o,matrix:new $t,signal:c},this.drivenAt.set(u,f),M.body.count=M.n,M.trim&&(M.trim.count=M.n),M.panes&&(M.panes.count=M.n);const m=new Pt;d?(this.parkedSets[d.set].body.getColorAt(d.k,m),this.showParkedCar(d,!1)):(this.traffic.getColorAt(t-9e5,m),h.gone=!0),M.body.setColorAt(f.k,m),M.body.instanceColor.needsUpdate=!0}return f.x=n,f.y=s,f.z=r,f.heading=o,f.signal=c,this.tmpQ.setFromEuler(this.tmpE.set(-a,o,l,"YXZ")),f.matrix.compose(this.tmpP.set(n,s+this.hostCarLift,r),this.tmpQ,this.one),c&&!f.indicator&&(f.indicator=gf(f.set-1),f.indicator.matrixAutoUpdate=!1,this.group.add(f.indicator)),this.showDrivenCar(u,f,!this.hiddenCars.has(u)),!0}addTraffic(t){const e=K3(this.ctx.paths);if(!e.length)return;const n=e.reduce((c,h)=>c+h.length,0),s=0,r=Pe(77),o=this.ctx.hasDetail?Oc(0):null,a=this.traffic=new je(o?o.body:pf(),this.carMatI,s);if(a.instanceMatrix.setUsage(ss),a.frustumCulled=!1,o){const c=this.trafficTrim=new je(o.trim,this.carMatI,s);c.instanceMatrix.setUsage(ss),c.frustumCulled=!1,c.castShadow=!0,this.group.add(c)}const l=new Pt;for(let c=0;c<s;c++){let h=r()*n,u=e[0];for(const d of e)if((h-=d.length)<=0){u=d;break}this.cars.push({route:u,s:r()*u.length,dir:r()<.5?1:-1,speed:9+r()*6,x:0,z:0,heading:0}),a.setColorAt(c,l.set(cr[Math.floor(r()*cr.length)]))}a.castShadow=!0,this.group.add(a)}addBoats(t,e){var c;const{hf:n}=this.ctx,s=Pe(451),r=((c=e.jetty)==null?void 0:c.head)??new X(380,0,-117),o=[];for(let h=0;h<4e3&&o.length<8;h++){const u=s()*Math.PI*2,d=55+s()*420,f=r.x+Math.cos(u)*d,p=r.z+Math.sin(u)*d;n.metresAt(f,p)>-1.5||f<r.x+45||!n.inside(f,p,40)||o.some(([M,m])=>Math.hypot(M-f,m-p)<26)||o.push([f,p])}const a=2.2+s()*.4;o.forEach(([h,u],d)=>{const f=d%5===0?2:d%2?0:1,p=new ee(H3(f,s),t);p.position.set(h,0,u),p.rotation.y=a+(s()-.5)*.5,p.castShadow=!0,this.afloat.add(p),this.boats.push({obj:p,phase:s()*6.28,y:f===0?-.22:-.42})});const l=[P(16250866),P(15222589),P(3117008),P(15909424)];for(let h=0;h<600&&this.dinghies.length<4;h++){const u=s()*Math.PI*2,d=150+s()*900,f=r.x+Math.cos(u)*d,p=r.z+160+Math.sin(u)*d*.5,M=45+s()*70,m=30+s()*40;let g=n.inside(f,p,160);for(let x=0;x<12&&g;x++){const y=x/12*Math.PI*2;n.metresAt(f+Math.cos(y)*M,p+Math.sin(y)*m)>-1.5&&(g=!1)}if(!g||this.dinghies.some(x=>Math.hypot(x.cx-f,x.cz-p)<170))continue;const v=new ee(W3(l[this.dinghies.length%l.length]),t);v.castShadow=!0,this.afloat.add(v),this.dinghies.push({obj:v,cx:f,cz:p,rx:M,rz:m,phase:s()*6.28,speed:(2.2+s())/Math.max(M,m)})}}addKites(t){const{hf:e,town:n}=this.ctx,s=Pe(990),[r,o]=kn(n.meta,-38.6385,145.714),[a,l]=kn(n.meta,-38.645,145.731),c=[];for(let d=0;d<3e3&&c.length<6;d++){const f=r+s()*(a-r),p=o+s()*(l-o);e.metresAt(f,p)>-1.6||c.some(M=>Math.hypot(M.x-f,M.z-p)<110)||c.push(new X(f,0,p))}const h=new Float32Array(c.length*12);c.forEach((d,f)=>{let p=85;for(;p>15&&(e.metresAt(d.x+.65*p,d.z+.76*p)>-1.2||e.metresAt(d.x-.65*p,d.z-.76*p)>-1.2);)p-=10;const M=Ii[Math.floor(s()*7)],m=Ii[Math.floor(s()*7)],g=new ee(V3(M,m===M?Ii[7]:m),t),v=new ee(Y3(Ii[Math.floor(s()*7)],P(1976112)),t);g.castShadow=!0,this.afloat.add(g,v),this.kites.push({base:d,reach:p,phase:s()*6.28,speed:.12+s()*.06,kite:g,rider:v})});const u=new ze;u.setAttribute("position",new Ie(h,3).setUsage(ss)),this.kiteLines=new Mu(u,$s(new uu({color:15921906,transparent:!0,opacity:.7}))),this.kiteLines.frustumCulled=!1,this.afloat.add(this.kiteLines)}addSurfers(t,e){if(!e.surf)return;const{hf:n}=this.ctx,s=Pe(31),[r,o]=e.surf.seaward,a=e.surf.beach;let l=20;for(;l<420&&n.metresAt(a.x+r*l,a.z+o*l)>-2;)l+=5;for(let c=0;c<9;c++){const h=(c-4)*13+(s()-.5)*8,u=l+(s()-.5)*30,d=a.x+r*u-o*h,f=a.z+o*u+r*h,p=new ee(X3(Ii[Math.floor(s()*Ii.length)]),t);p.position.set(d,0,f),p.rotation.y=Math.atan2(r,o)+(s()-.5)*.8,this.afloat.add(p),this.surfers.push({obj:p,phase:s()*6.28})}}addPeople(t){const{hf:e,town:n,paths:s,roads:r,footprints:o}=this.ctx,a=Pe(2026),l=[],c=[],h=[],u=[],d=(B,F)=>o.some(Z=>{if(Math.hypot(B-Z.cx,F-Z.cz)>Math.max(Z.obb.w,Z.obb.d))return!1;let $=!1;for(let V=0,q=Z.poly.length-2;V<Z.poly.length;q=V,V+=2){const I=Z.poly[V],H=Z.poly[V+1],tt=Z.poly[q],J=Z.poly[q+1];H>F!=J>F&&B<(tt-I)*(F-H)/(J-H)+I&&($=!$)}return $}),f=(B,F)=>!r.nearest(B,F,6.4)&&!d(B,F),p=(B,F,Z,$,V,q,I=0)=>{for(let H=0,tt=0;H<$*40&&tt<$;H++){const J=a()*Math.PI*2,W=Math.sqrt(a())*Z,rt=B+Math.cos(J)*W,mt=F+Math.sin(J)*W,at=e.metresAt(rt,mt);at<V||at>q||!f(rt,mt)||(l.push(rt,e.yAt(rt,mt),mt),h.push(null),u.push((xt,wt)=>{const St=e.metresAt(xt,wt);return St>=V&&St<=q&&f(xt,wt)&&!globalThis.anOwnBeach?.near(xt,wt)}),a()<I&&c.push(rt+1.2,e.yAt(rt+1.2,mt),mt+.6),tt++)}};t.surf&&p(t.surf.beach.x,t.surf.beach.z,130,60,1.5,3,.32);const[M,m]=kn(n.meta,-38.63575,145.729);p(M,m,120,34,1.5,2.4,.3);const[g,v]=kn(n.meta,-38.6356,145.7337);p(g,v,110,26,1.5,2.6,.2);const[x,y]=kn(n.meta,-38.63194,145.72681);p(x,y,55,14,0,99);const[_,L]=kn(n.meta,-38.63385,145.7285);for(const B of s){if(B.cls>3||B.flags)continue;const F=B.pts.length/3;for(let Z=1;Z<F;Z++){const $=B.pts[Z*3],V=B.pts[Z*3+2];if(Math.hypot($-_,V-L)>300||a()>.42||this.ctx.isClear($,V))continue;const q=$-B.pts[Z*3-3],I=V-B.pts[Z*3-1],H=Math.hypot(q,I)||1,tt=a()<.5?1:-1,J=B.width/2+2.3+a()*1,W=$-I/H*J*tt,rt=V+q/H*J*tt;f(W,rt)&&(l.push(W,e.yAt(W,rt),rt),h.push([q/H,I/H]),u.push(f))}}if(t.jetty){const B=t.jetty.points;for(let F=0;F<B.length-1;F++)for(let Z=0;Z<3;Z++){const $=a();l.push(B[F][0]+(B[F+1][0]-B[F][0])*$+(a()-.5)*2,xa,B[F][1]+(B[F+1][1]-B[F][1])*$+(a()-.5)*2);const V=Math.hypot(B[F+1][0]-B[F][0],B[F+1][1]-B[F][1])||1;h.push([(B[F+1][0]-B[F][0])/V,(B[F+1][1]-B[F][1])/V]),u.push(()=>!0)}}if(globalThis.anNoPeople){const no=globalThis.anNoPeople;let k=0;for(let i=0;i<l.length/3;i++)if(!no(Math.fround(l[i*3]),Math.fround(l[i*3+2]))){l[k*3]=l[i*3],l[k*3+1]=l[i*3+1],l[k*3+2]=l[i*3+2],h[k]=h[i],u[k]=u[i],k++}l.length=k*3,h.length=u.length=k;k=0;for(let i=0;i<c.length/3;i++)if(!no(Math.fround(c[i*3]),Math.fround(c[i*3+2]))){for(let j=0;j<3;j++)c[k*3+j]=c[i*3+j];k++}c.length=k*3}const w=l.length/3,S=new ae;/*anLimbs1*/S.box(-.18,.84,-.105,.18,.93,.105,P(2765632)),S.box(-.2,.92,-.12,.2,1.44,.12,P(16777215)),S.box(-.31,1.17,-.075,-.195,1.42,.075,P(16777215)),S.box(.195,1.17,-.075,.31,1.42,.075,P(16777215));const T=new ae;T.box(-.055,1.42,-.055,.055,1.5,.055,P(14264711)),T.blob(0,1.6,.01,.115,.145,.125,7,4,P(14264711)),T.blob(0,1.665,-.025,.128,.1,.128,7,3,P(5914160));const anL=new ae;anL.box(-.08,-.8,-.09,.08,.02,.09,P(16777215)),anL.box(-.08,-.86,-.095,.08,-.79,.15,P(2565927));const anA=new ae;anA.box(-.045,-.64,-.045,.045,-.06,.045,P(14264711));const E=new Ho({vertexColors:!0}),C=B=>(B.deleteAttribute("glow"),B),N=new je(C(S.build()),E,w),R=new je(C(T.build()),E,w),anLg=new je(C(anL.build()),E,w*2),anAm=new je(C(anA.build()),E,w*2),anM=new $t,anN=new $t,A=new Pt,U=[16777215,15255976,12159590,9068354];this.anLimbs=(o,m,s)=>{for(let q=-1,k=0;q<2;q+=2,k++)anM.makeRotationX(q*s).setPosition(q*.1,.86,0),anLg.setMatrixAt(o*2+k,anN.multiplyMatrices(m,anM)),anM.makeRotationX(-q*s).setPosition(q*.253,1.38,0),anAm.setMatrixAt(o*2+k,anN.multiplyMatrices(m,anM));anLg.instanceMatrix.needsUpdate=anAm.instanceMatrix.needsUpdate=!0};for(let B=0;B<w;B++){const F=(.92+a()*.2)*/*anNoPeople1*/(globalThis.anNoPeople?.(l[B*3],l[B*3+2])?.001:1);this.tmpQ.setFromAxisAngle(this.up,a()*6.28),this.tmpM.compose(this.tmpP.set(l[B*3],l[B*3+1],l[B*3+2]),this.tmpQ,new X(F,F,F)),N.setMatrixAt(B,this.tmpM),R.setMatrixAt(B,this.tmpM),N.setColorAt(B,A.set(ff[Math.floor(a()*ff.length)])),R.setColorAt(B,A.set(U[Math.floor(a()*U.length)])),anAm.setColorAt(B*2,A),anAm.setColorAt(B*2+1,A),globalThis.anOwnBeach?.on(l[B*3],l[B*3+2])?A.multiply(new A.constructor(14264711)):A.set([2765632,3817803,6968153,4871020,2236962,9075316][B*7%6]),anLg.setColorAt(B*2,A),anLg.setColorAt(B*2+1,A),this.anLimbs(B,this.tmpM,0)}N.computeBoundingSphere(),R.computeBoundingSphere(),anLg.computeBoundingSphere(),anAm.computeBoundingSphere(),this.group.add(N,R,anLg,anAm);{const B=Pe(4105),F=new Float32Array(w*3),Z=new Float32Array(w*2),$=new Float32Array(w),V=new Float32Array(w),q=new Float32Array(w),I=new Float32Array(w),H=new Uint8Array(w);let tt=0;for(let J=0;J<w;J++){const W=l[J*3],rt=l[J*3+2],mt=new $t;N.getMatrixAt(J,mt),I[J]=new X().setFromMatrixScale(mt).x,F[J*3]=W,F[J*3+1]=l[J*3+1],F[J*3+2]=rt,H[J]=l[J*3+1]===xa?1:0;const at=B()*Math.PI*2,xt=h[J]||[Math.sin(at),Math.cos(at)];if(Z[J*2]=xt[0],Z[J*2+1]=xt[1],V[J]=1+B()*.45,q[J]=B()*2,B()<.34)continue;let wt=H[J]?2+B()*3:3+B()*6;for(;wt>=1.5;wt/=2){let St=!0;for(let kt=0;kt<=4&&St;kt++){const Vt=(kt/4-.5)*wt;St=u[J](W+xt[0]*Vt,rt+xt[1]*Vt)}if(St)break}wt>=1.5&&($[J]=wt,tt++)}tt&&(this.walkers={bodies:N,heads:R,n:w,home:F,dir:Z,len:$,speed:V,phase:q,scale:I,deck:H,street:h.map(q=>!!q),acc:1});for(const J of[N,R,anLg,anAm])J.boundingSphere&&(J.boundingSphere.radius+=70)}const z=new ae;z.cyl(0,0,0,.03,.03,2,4,P(14277081)),z.cyl(0,1.75,0,1.25,0,.5,8,P(16777215));const G=new je(C(z.build()),E,c.length/3);for(let B=0;B<c.length/3;B++)this.tmpQ.setFromAxisAngle(new X(1,0,0),(a()-.5)*.3),G.setMatrixAt(B,this.tmpM.compose(this.tmpP.set(c[B*3],c[B*3+1],c[B*3+2]),this.tmpQ,new X().setScalar((globalThis.anNoPeople?.(c[B*3],c[B*3+2])||globalThis.anOwnBeach?.on(c[B*3],c[B*3+2])?.001:1)))),G.setColorAt(B,A.set([14826299,3117008,15909424,3715691,15764004,16053490][Math.floor(a()*6)]));G.castShadow=!0,G.computeBoundingSphere(),this.group.add(G)}addGulls(t){if(!t.jetty)return;const e=Pe(8),n=16;for(let r=0;r<n;r++)this.gullState.push({cx:t.jetty.head.x+(e()-.5)*90,cz:t.jetty.head.z+(e()-.5)*90,r:18+e()*55,h:xa+6+e()*16,w:(.25+e()*.3)*(e()<.5?1:-1),phase:e()*6.28});const s=new ze;s.setAttribute("position",new Ie(new Float32Array(n*18),3).setUsage(ss)),this.gulls=new ee(s,$s(new Tn({color:16185074,side:be}))),this.gulls.frustumCulled=!1,this.group.add(this.gulls)}updateParkedLod(t,e,n){for(const s of this.parkedSets)s.lod.update(t,e,n);for(const s of this.anCars||[])s.update(t)}walk(t,e){const n=this.walkers;if(!n||(n.acc+=t)<.03333333333333333)return;const anT=n.acc;n.acc=0;const{hf:s}=this.ctx,r=new X;/*anPeople1*/let anB=5;const anH=globalThis.anPeople,anY=globalThis.anStandY,anS=(x,z)=>{const b=s.yAt(x,z),q=anY?.(x,z);return q>b&&q<b+.6?q:b};for(let o=0;o<n.n;o++){const a=n.len[o];if(!n.deck[o]&&n.street[o]&&anH){const q=anH(o,n.home[o*3],n.home[o*3+2],anT,n.speed[o]);if(q){if(q.still)continue;this.tmpQ.setFromAxisAngle(this.up,q.h),this.tmpM.compose(this.tmpP.set(q.x,q.y,q.z),this.tmpQ,r.setScalar(n.scale[o])),n.bodies.setMatrixAt(o,this.tmpM),n.heads.setMatrixAt(o,this.tmpM),this.anLimbs(o,this.tmpM,Math.sin(q.a)*.4);continue}}if(anY&&!n.deck[o]&&!(n.lie??=[])[o]&&anB>0){anB--;const L=n.lie[o]=new Float32Array(25);for(let k=0;k<25;k++){const t=(k/24-.5)*a;L[k]=anS(n.home[o*3]+n.dir[o*2]*t,n.home[o*3+2]+n.dir[o*2+1]*t)}if(!a){this.anM??=new $t,n.bodies.getMatrixAt(o,this.anM),this.anM.elements[13]=L[12],n.bodies.setMatrixAt(o,this.anM),n.heads.setMatrixAt(o,this.anM),this.anLimbs(o,this.anM,0)}}if(!a)continue;const anL=n.lie?.[o];const l=((e*n.speed[o]/a+n.phase[o])%2+2)%2,c=l<1,h=(c?l:2-l)-.5,u=n.dir[o*2],d=n.dir[o*2+1],f=n.home[o*3]+u*h*a,p=n.home[o*3+2]+d*h*a,M=(n.deck[o]?n.home[o*3+1]:anL?(()=>{const q=(h+.5)*24,k=Math.min(23,Math.floor(q));return anL[k]+(anL[k+1]-anL[k])*(q-k)})():s.yAt(f,p))+.035*Math.abs(Math.sin(e*n.speed[o]*4.5+o));this.tmpQ.setFromAxisAngle(this.up,Math.atan2(u,d)+(c?0:Math.PI)),this.tmpM.compose(this.tmpP.set(f,M,p),this.tmpQ,r.setScalar(n.scale[o])),n.bodies.setMatrixAt(o,this.tmpM),n.heads.setMatrixAt(o,this.tmpM),this.anLimbs(o,this.tmpM,Math.sin(e*n.speed[o]*4.5+o)*.4)}n.bodies.instanceMatrix.needsUpdate=!0,n.heads.instanceMatrix.needsUpdate=!0}update(t,e){this.walk(t,e);for(const n of this.boats)n.obj.rotation.z=Math.sin(e*.9+n.phase)*.04,n.obj.rotation.x=Math.sin(e*.7+n.phase*1.7)*.025,n.obj.position.y=n.y+Math.sin(e*1.1+n.phase)*.06;for(const n of this.dinghies){const s=n.phase+e*n.speed;n.obj.position.set(n.cx+Math.cos(s)*n.rx,-.15,n.cz+Math.sin(s)*n.rz),n.obj.rotation.y=Math.atan2(-Math.sin(s)*n.rx,Math.cos(s)*n.rz),n.obj.rotation.z=.12+Math.sin(e*.8+n.phase)*.04}for(const n of this.surfers)n.obj.position.y=-.05+Math.sin(e*.9+n.phase)*.22;if(this.kiteLines){const n=this.kiteLines.geometry.getAttribute("position");this.kites.forEach((s,r)=>{const o=Math.sin(e*s.speed*6.28+s.phase),a=Math.cos(e*s.speed*6.28+s.phase)>=0?1:-1,l=s.base.x+.65*s.reach*o,c=s.base.z+.76*s.reach*o;s.rider.position.set(l,.05,c),s.rider.rotation.y=Math.atan2(.65*a,.76*a),s.rider.rotation.z=.28;const h=e*1.3+s.phase,u=l+12+a*5+Math.sin(h)*4.5,d=c-10+Math.cos(h)*1.5,f=17+Math.sin(h*2)*2.4;s.kite.position.set(u,f,d),s.kite.lookAt(l,1.2,c),s.kite.rotateX(-Math.PI/2),n.setXYZ(r*4,l-.3,1.25,c),n.setXYZ(r*4+1,u-2.6,f-1,d),n.setXYZ(r*4+2,l-.3,1.25,c),n.setXYZ(r*4+3,u+2.6,f-1,d)}),n.needsUpdate=!0}if(this.traffic&&(this.cars.forEach((n,s)=>{var x,y;if(n.gone){this.traffic.setMatrixAt(s,this.nothing),(x=this.trafficTrim)==null||x.setMatrixAt(s,this.nothing);return}const r=n.route;n.s+=n.dir*n.speed*t,n.s>r.length&&(n.s=r.length,n.dir=-1),n.s<0&&(n.s=0,n.dir=1);let o=0,a=r.cum.length-1;for(;a-o>1;){const _=o+a>>1;r.cum[_]<=n.s?o=_:a=_}const l=(n.s-r.cum[o])/(r.cum[a]-r.cum[o]||1),c=r.pts[o*3],h=r.pts[o*3+2],u=r.pts[a*3],d=r.pts[a*3+2];let f=u-c,p=d-h;const M=Math.hypot(f,p)||1;f=f/M*n.dir,p=p/M*n.dir;const m=Math.min(r.width*.24,2),g=c+(u-c)*l+p*m,v=h+(d-h)*l-f*m;n.x=g,n.z=v,n.heading=Math.atan2(f,p),this.traffic.setMatrixAt(s,this.sit(g,v,n.heading,.02)),(y=this.trafficTrim)==null||y.setMatrixAt(s,this.tmpM)}),this.traffic.instanceMatrix.needsUpdate=!0,this.trafficTrim&&(this.trafficTrim.instanceMatrix.needsUpdate=!0)),this.gulls){const n=this.gulls.geometry.getAttribute("position");this.gullState.forEach((s,r)=>{const o=s.phase+e*s.w,a=s.cx+Math.cos(o)*s.r,l=s.cz+Math.sin(o)*s.r,c=s.h+Math.sin(o*2.3)*1.5,h=s.w>0?1:-1,u=-Math.sin(o)*h,d=Math.cos(o)*h,f=d,p=-u,M=Math.sin(e*7+s.phase*3)*.45,m=r*6;n.setXYZ(m,a+u*.35,c,l+d*.35),n.setXYZ(m+1,a-u*.3,c,l-d*.3),n.setXYZ(m+2,a+f*.85,c+M,l+p*.85),n.setXYZ(m+3,a+u*.35,c,l+d*.35),n.setXYZ(m+4,a-f*.85,c+M,l-p*.85),n.setXYZ(m+5,a-u*.3,c,l-d*.3)}),n.needsUpdate=!0}}}const Dn=(i,t,e)=>{const n=[],s=[];for(let r=0;r<i.length;r++){const o=i[r],a=i[(r+1)%i.length],l=t(o)-e,c=t(a)-e;if(l<=1e-9&&n.push(o),l>=-1e-9&&s.push(o),l<-1e-9&&c>1e-9||l>1e-9&&c<-1e-9){const h=l/(l-c),u=new Float64Array(o.length);for(let d=0;d<u.length;d++)u[d]=o[d]+(a[d]-o[d])*h;n.push(u),s.push(u)}}return[n,s]},Gc=(i,t)=>{const e=[];for(let n of i){let s=1/0,r=-1/0;for(const o of n){const a=t(o);a<s&&(s=a),a>r&&(r=a)}for(let o=Math.floor(s+1e-9)+1;o<r-1e-9&&n.length>=3;o++){const[a,l]=Dn(n,t,o);a.length>=3&&e.push(a),n=l}n.length>=3&&e.push(n)}return e};function jc(i,t,e,n,s){const r=[Math.min(t[0],e[0],n[0]),Math.min(t[2],e[2],n[2]),Math.max(t[0],e[0],n[0]),Math.max(t[2],e[2],n[2])];let o=[[t,e,n]];for(const a of i.patches){if(r[0]>=a.xMax||r[2]<=a.xMin||r[1]>=a.zMax||r[3]<=a.zMin)continue;const l=[];for(const c of o){const[h,u]=Dn(c,v=>v[0],a.xMin),[d,f]=Dn(u,v=>v[0],a.xMax),[p,M]=Dn(d,v=>v[2],a.zMin),[m,g]=Dn(M,v=>v[2],a.zMax);for(const v of[h,f,p,g])v.length>=3&&l.push(v);m.length>=3&&vf(a,m,s)}o=l}for(const a of o)vf(i,a,s)}function vf(i,t,e){const n=o=>(o[0]-i.xMin)/i.dx,s=o=>(o[2]-i.zMin)/i.dz,r=o=>n(o)+s(o);if(t.length===3){const[o,a,l]=t,c=Math.min(n(o),n(a),n(l)),h=Math.max(n(o),n(a),n(l)),u=Math.min(s(o),s(a),s(l)),d=Math.max(s(o),s(a),s(l)),f=Math.min(r(o),r(a),r(l)),p=Math.max(r(o),r(a),r(l));if(Math.floor(c)===Math.floor(h-1e-9)&&Math.floor(u)===Math.floor(d-1e-9)&&Math.floor(f)===Math.floor(p-1e-9)){e(o,a,l);return}}for(const o of Gc(Gc(Gc([t],n),s),r))for(let a=1;a+1<o.length;a++)e(o[0],o[a],o[a+1])}class xs{constructor(t,e,n,s=!0,r){k(this,"fitted",{tri:this.emitFitted.bind(this)});this.hf=t,this.mesh=e,this.clearance=n,this.fitTerrain=s,this.coverage=r}quad(t,e,n,s,r,o,a,l,c,h,u,d,f,p=0){this.tri(t,e,n,s,r,o,a,l,c,f,p),this.tri(t,e,n,a,l,c,h,u,d,f,p)}edgeCrosses(t,e,n,s,r,o){const a=this.hf;for(let l=0;l<3;l++){const c=l===0?t:l===1?e:t+e,h=l===0?s:l===1?r:s+r,u=Math.max(c,h);for(let d=Math.floor(Math.min(c,h))+1;d<u;d++){const f=(d-c)/(h-c),p=a.xMin+(t+(s-t)*f)*a.dx,M=a.zMin+(e+(r-e)*f)*a.dz;if(n+(o-n)*f<a.yAt(p,M)+this.clearance)return!0}}return!1}needsFitting(t,e,n,s,r,o,a,l,c){const h=this.hf;if(e<h.yAt(t,n)+this.clearance||r<h.yAt(s,o)+this.clearance||l<h.yAt(a,c)+this.clearance)return!0;const u=(t-h.xMin)/h.dx,d=(n-h.zMin)/h.dz,f=(s-h.xMin)/h.dx,p=(o-h.zMin)/h.dz,M=(a-h.xMin)/h.dx,m=(c-h.zMin)/h.dz;if(this.edgeCrosses(u,d,e,f,p,r)||this.edgeCrosses(f,p,r,M,m,l)||this.edgeCrosses(M,m,l,u,d,e))return!0;const g=(f-u)*(m-d)-(p-d)*(M-u);if(Math.abs(g)<1e-12)return!1;const v=Math.min(h.nx-1,Math.floor(Math.max(u,f,M))),x=Math.min(h.nz-1,Math.floor(Math.max(d,p,m)));for(let y=Math.max(0,Math.ceil(Math.min(d,p,m)));y<=x;y++)for(let _=Math.max(0,Math.ceil(Math.min(u,f,M)));_<=v;_++){const L=((_-u)*(m-d)-(y-d)*(M-u))/g,w=((f-u)*(y-d)-(p-d)*(_-u))/g;if(L>=0&&w>=0&&L+w<=1&&e+L*(r-e)+w*(l-e)<h.y[y*h.nx+_]+this.clearance)return!0}return!1}tri(t,e,n,s,r,o,a,l,c,h,u=0){this.coverage?this.coverage.emit(this.fitted,t,e,n,s,r,o,a,l,c,h,u):this.emitFitted(t,e,n,s,r,o,a,l,c,h,u)}emitFitted(t,e,n,s,r,o,a,l,c,h,u){if(!this.fitTerrain){this.mesh.tri(t,e,n,s,r,o,a,l,c,h,u);return}if(!this.hf.patchOverlaps(Math.min(t,s,a),Math.min(n,o,c),Math.max(t,s,a),Math.max(n,o,c))&&!this.needsFitting(t,e,n,s,r,o,a,l,c)){this.mesh.tri(t,e,n,s,r,o,a,l,c,h,u);return}const f=m=>Math.max(m[1],this.hf.yAt(m[0],m[2])+this.clearance),p=[];let M=!1;if(jc(this.hf,new Float64Array([t,e,n]),new Float64Array([s,r,o]),new Float64Array([a,l,c]),(m,g,v)=>{p.push([m,g,v]),M||(M=f(m)>m[1]||f(g)>g[1]||f(v)>v[1])}),!M){this.mesh.tri(t,e,n,s,r,o,a,l,c,h,u);return}for(const[m,g,v]of p)this.mesh.tri(m[0],f(m),m[2],g[0],f(g),g[2],v[0],f(v),v[2],h,u)}}const yf=i=>i[0],wf=i=>i[2],Hc=1.5,Wc=.16,La=Math.hypot(Hc,Wc),hr=12,Sf=(i,t)=>(i+2048)*8192+t+2048;class Z3{constructor(t,e,n){k(this,"bins",new Map);this.asphalt=t,this.marks=e,this.color=n}addDash(t,e,n,s,r,o,a=Hc,l=Wc){const c={x:t+a*s,z:n+a*r,dx:s,dz:r,y:e+a*o,grade:o,hl:Math.min(a,Hc),hw:Math.min(l,Wc),flat:!0,area:0,pieces:[]},h=Sf(Math.floor(c.x/hr),Math.floor(c.z/hr));let u=this.bins.get(h);u||this.bins.set(h,u=[]),u.push(c)}tri(t,e,n,s,r,o,a,l,c,h,u=0){this.asphalt.tri(t,e,n,s,r,o,a,l,c,h,u);const d=Math.min(t,s,a)-La,f=Math.max(t,s,a)+La,p=Math.min(n,o,c)-La,M=Math.max(n,o,c)+La;for(let m=Math.floor(p/hr);m<=Math.floor(M/hr);m++)for(let g=Math.floor(d/hr);g<=Math.floor(f/hr);g++){const v=this.bins.get(Sf(g,m));if(v)for(const x of v){if(x.x<d||x.x>f||x.z<p||x.z>M)continue;const y=(L,w,S)=>new Float64Array([(L-x.x)*x.dx+(S-x.z)*x.dz,w,-(L-x.x)*x.dz+(S-x.z)*x.dx]);let _=[y(t,e,n),y(s,r,o),y(a,l,c)];if(_=Dn(_,yf,-x.hl)[1],_=Dn(_,yf,x.hl)[0],_=Dn(_,wf,-x.hw)[1],_=Dn(_,wf,x.hw)[0],!(_.length<3)){x.pieces.push(_);for(let L=0;L<_.length;L++){const w=_[L],S=_[(L+1)%_.length];x.area+=(S[0]*w[2]-S[2]*w[0])/2,Math.abs(x.y+w[0]*x.grade-w[1])>.03&&(x.flat=!1)}}}}}finish(){for(const t of this.bins.values())for(const e of t){if(Math.abs(e.area)<3.4*e.hl*e.hw)continue;const n=s=>[e.x+s[0]*e.dx-s[2]*e.dz,s[1]+.05,e.z+s[0]*e.dz+s[2]*e.dx];if(e.flat&&Math.abs(e.area-4*e.hl*e.hw)<1e-4){const s=(r,o)=>n(new Float64Array([r,e.y+r*e.grade,o]));this.marks.quad(...s(-e.hl,e.hw),...s(e.hl,e.hw),...s(e.hl,-e.hw),...s(-e.hl,-e.hw),this.color)}else for(const s of e.pieces)for(let r=1;r+1<s.length;r++)this.marks.tri(...n(s[0]),...n(s[r]),...n(s[r+1]),this.color)}}}const q3=[{planted:!0,kerb:[-59.22,-306.8,-59.45,-306.43,-59.49,-306.21,-59.4,-305.78,-59.29,-305.59,-56.45,-303.46,-53.91,-301.78,-50.67,-300.02,-49.99,-299.8,-49.55,-299.92,-49.36,-300.06,-49.22,-300.25,-49.1,-300.69,-49.09,-308.86,-48.17,-317.46,-48.24,-317.92,-48.54,-318.29,-48.97,-318.45,-49.2,-318.45,-49.63,-318.26,-49.79,-318.09,-55.04,-310.95],top:[-58.95,-306.58,-59.13,-306.21,-59.02,-305.83,-56.25,-303.75,-53.73,-302.08,-50.53,-300.34,-49.98,-300.16,-49.61,-300.31,-49.45,-300.74,-49.43,-308.9,-48.52,-317.46,-48.57,-317.78,-48.75,-317.99,-49.13,-318.1,-49.52,-317.87,-54.76,-310.75],shrubs:[-58.19,-306.21,-56.25,-304.75,-54.25,-303.39,-52.17,-302.14,-50.25,-301.33,-50.25,-303.76,-50.24,-306.18,-50.23,-308.6,-50.01,-311.01,-49.76,-313.42,-49.5,-315.83,-50.35,-315.39,-51.78,-313.44,-53.22,-311.49,-54.75,-309.62,-56.47,-307.91]},{planted:!0,kerb:[-68.81,-312.71,-69,-312.31,-69.01,-312.08,-68.96,-311.86,-68.72,-311.49,-66.49,-309.5,-66.05,-309.4,-65.62,-309.52,-59.86,-315.18,-54.63,-322.31,-54.52,-322.53,-54.48,-323.03,-54.71,-323.47,-54.91,-323.62,-56.4,-324.23,-58.15,-325.31,-58.61,-325.34,-59.02,-325.14,-60.51,-323.12],top:[-68.51,-312.53,-68.66,-312.11,-68.45,-311.72,-66.32,-309.82,-66.06,-309.76,-65.8,-309.83,-60.12,-315.41,-54.93,-322.5,-54.84,-322.95,-54.99,-323.24,-56.58,-323.93,-58.26,-324.97,-58.54,-324.98,-58.79,-324.86,-60.23,-322.9],shrubs:[-67.77,-312.18,-65.97,-310.79,-64.24,-312.48,-62.52,-314.18,-60.79,-315.87,-59.35,-317.81,-57.93,-319.77,-56.5,-321.72,-56.86,-323.18,-58.76,-323.55,-60.22,-321.63,-61.73,-319.74,-63.24,-317.85,-64.75,-315.96,-66.26,-314.07]},{planted:!1,kerb:[-78.06,-300.93,-78.21,-300.49,-78.11,-300.04,-77.98,-299.85,-77.81,-299.69,-77.37,-299.54,-77.14,-299.55,-76.72,-299.75,-70.84,-304.75,-70.67,-304.94,-70.52,-305.42,-70.66,-305.9,-72.19,-307.3,-72.67,-307.39,-73.12,-307.22],top:[-77.75,-300.76,-77.84,-300.47,-77.78,-300.18,-77.63,-300,-77.23,-299.9,-76.92,-300.05,-71.09,-305,-70.89,-305.42,-70.97,-305.71,-72.35,-306.98,-72.64,-307.03,-72.91,-306.93],shrubs:[]},{planted:!1,kerb:[-46.55,-343.76,-49.68,-338.89,-49.69,-338.4,-49.45,-337.97,-49.25,-337.83,-48.62,-337.48,-47.98,-336.99,-47.75,-336.91,-47.27,-336.95,-46.88,-337.23,-46.44,-338.25,-45.08,-342.84,-45.07,-343.3,-45.28,-343.71,-45.68,-343.95,-45.91,-343.99,-46.14,-343.97],top:[-46.3,-343.49,-49.34,-338.78,-49.34,-338.49,-49.18,-338.21,-47.71,-337.27,-47.39,-337.29,-47.16,-337.46,-46.77,-338.37,-45.43,-342.89,-45.42,-343.21,-45.55,-343.46,-45.92,-343.64],shrubs:[]},{planted:!1,kerb:[-52.61,-329.85,-52.72,-329.39,-52.68,-329.16,-52.43,-328.76,-52.24,-328.62,-51.68,-328.47,-51.23,-328.48,-51.02,-328.58,-50.7,-328.91,-50.05,-330.16,-50.09,-330.68,-50.46,-331.49,-50.85,-331.78,-51.09,-331.84,-51.33,-331.83,-51.77,-331.62,-51.93,-331.43],top:[-52.28,-329.74,-52.36,-329.38,-52.17,-329.01,-51.64,-328.82,-51.22,-328.87,-50.99,-329.11,-50.4,-330.23,-50.44,-330.59,-50.74,-331.27,-51.12,-331.49,-51.55,-331.33],shrubs:[]}],J3=[{name:"A'Beckett Street",end:[-57.6,-332.8],back:3.5},{name:"The Esplanade",end:[-65.6,-305],back:3.4}],$3=[[-55.55,-311.51,-61.12,-305.98,-56.9,-302.86,-54.22,-301.08,-48.34,-297.9,-48.34,-308.82,-47.07,-320.73,-47.5,-323.06,-48.64,-321.02,-49.17,-320.22],[-61.05,-323.64,-70.37,-311.97,-66.39,-308.36,-65.6,-308.45,-59.33,-314.64,-53.21,-322.99,-52.63,-323.92,-54.99,-324.45,-55.88,-324.81,-58.18,-326.26,-58.86,-326.74],[-68.93,-305.39,-72.79,-308.91,-78.41,-301.76,-81.64,-296.83,-84.91,-291.25,-84.59,-291.01,-83.55,-292.11,-77.62,-298.01],[-46.59,-345.14,-51.28,-337.86,-50.03,-337.38,-49.03,-336.85,-46.97,-335.04,-45.74,-337.98,-44.28,-342.88,-43.37,-347.82,-43.35,-349.98,-43.84,-350.29,-44.44,-350.77,-45.94,-346.34,-46.14,-345.9],[-50.04,-332.55,-51.23,-333.62,-51.57,-333.8,-52.74,-334.24,-52.6,-333.53,-52.56,-332.55,-52.7,-331.57,-52.85,-331.09,-53.04,-330.63,-53.55,-329.79,-54.21,-329.05,-54.7,-328.65,-54.22,-328.35,-53.82,-328.18,-50.65,-327.47,-49.1,-330.23]],_f=[-58,-322],tv=4,Lf=P(14276301),ev=P(11184031),nv=P(9674844),iv=.015,Tf=[P(6126908),P(7047746),P(5403453)],sv=P(9347934);function rv(i){let t=0;for(const e of i)!(e[2]&tv)||e[5].length<4||Math.hypot(e[5][0]/10-_f[0],e[5][1]/10-_f[1])<70&&t++;return t>=8}function ov(i,t,e,n){const s=new xs(t,i,.05),r=(o,a)=>t.yAt(o,a)+e-iv;i.frame();for(const o of $3){const a=Array.from({length:o.length/2},(l,c)=>new Rt(o[c*2],o[c*2+1]));for(const[l,c,h]of Qn.triangulateShape(a,[])){const u=a[l],d=a[c],f=a[h],p=(d.x-u.x)*(f.y-u.y)-(d.y-u.y)*(f.x-u.x)<0,[M,m]=p?[d,f]:[f,d];s.tri(u.x,r(u.x,u.y),u.y,M.x,r(M.x,M.y),M.y,m.x,r(m.x,m.y),m.y,n,1)}}}function av(i,t,e){const n=new xs(t,i,.05),s=(a,l,c)=>t.yAt(a,l)+e+c,r=a=>Array.from({length:a.length/2},(l,c)=>new Rt(a[c*2],a[c*2+1])),o=(a,l,c,h)=>{const u=(l.x-a.x)*(c.y-a.y)-(l.y-a.y)*(c.x-a.x)<0,[d,f]=u?[l,c]:[c,l];n.tri(a.x,s(a.x,a.y,.15),a.y,d.x,s(d.x,d.y,.15),d.y,f.x,s(f.x,f.y,.15),f.y,h)};i.frame();for(const a of q3){/*anOwnGardens1*/if(globalThis.anOwnIslands?.(a.kerb[0],a.kerb[1]))continue;const l=r(a.kerb),c=r(a.top);for(let u=0;u<l.length;u++){const d=l[u],f=l[(u+1)%l.length],p=Math.max(1,Math.ceil(d.distanceTo(f)/3));for(let M=0;M<p;M++){const m=d.x+(f.x-d.x)*M/p,g=d.y+(f.y-d.y)*M/p,v=d.x+(f.x-d.x)*(M+1)/p,x=d.y+(f.y-d.y)*(M+1)/p;i.quad(m,s(m,g,-.2),g,v,s(v,x,-.2),x,v,s(v,x,.15),x,m,s(m,g,.15),g,Lf)}}const h=[...l,...c];for(const[u,d,f]of Qn.triangulateShape(l,[c]))o(h[u],h[d],h[f],Lf);for(const[u,d,f]of Qn.triangulateShape(c,[]))o(c[u],c[d],c[f],a.planted?nv:ev);for(let u=0;u<a.shrubs.length;u+=2){const d=a.shrubs[u],f=a.shrubs[u+1],p=.9+u*7%5*.1;i.blob(d,s(d,f,.15)+.2*p,f,.62*p,.45*p,.62*p,8,3,Tf[u/2%Tf.length],sv)}}}function lv(i,t){if(!i)return null;for(const e of J3){if(e.name!==i)continue;/*anNoGiveWay1*/if(globalThis.anNoDash?.(e.end[0],e.end[1]))continue;const n=t.length;if(Math.hypot(t[0]/10-e.end[0],t[1]/10-e.end[1])<.5)return{atStart:!0,back:e.back};if(Math.hypot(t[n-2]/10-e.end[0],t[n-1]/10-e.end[1])<.5)return{atStart:!1,back:e.back}}return null}const Qr=12,Vc=(i,t)=>Math.abs(i+130.6)<24&&Math.abs(t+627.1)<24;function cv(i){const t=[],e=[],n=[];function s([l,c,h]){let u=Qr*Qr,d=l,f=h,p=c;for(const[g,v]of t){const x=v[0]-g[0],y=v[2]-g[2],_=x*x+y*y;if(!_)continue;const L=Math.max(0,Math.min(1,((l-g[0])*x+(h-g[2])*y)/_)),w=g[0]+L*x,S=g[2]+L*y,T=(w-l)**2+(S-h)**2;T>=u||(u=T,d=w,f=S,p=g[1]+L*(v[1]-g[1]))}if(u===Qr*Qr)return c;const M=1-Math.sqrt(u)/Qr,m=M*M*(3-2*M);return c+m*(p+i.yAt(l,h)-i.yAt(d,f)-c)}function r(l,c){return l!=="Bayview Avenue"&&l!=="Reilly Street"?c:{tri(h,u,d,f,p,M,m,g,v,x,y){if(Vc(h,d)||Vc(f,M)||Vc(m,v)){const _=[h,u,d],L=[f,p,M],w=[m,g,v];if(e.push(_,L,w),l==="Bayview Avenue")t.push([_,L],[L,w],[w,_]);else{n.push({a:_,b:L,c:w,color:x,mask:y});return}}c.tri(h,u,d,f,p,M,m,g,v,x,y)}}}function o(l,c){const h=c[0]-l[0],u=c[2]-l[2],d=h*h+u*u,f=[];for(const[M,,m]of e){const g=((M-l[0])*h+(m-l[2])*u)/d;g>1e-6&&g<.999999&&Math.hypot(l[0]+g*h-M,l[2]+g*u-m)<1e-5&&f.push(g)}f.sort((M,m)=>M-m);const p=[l];for(let M=0;M<f.length;M++){const m=f[M];(!M||m-f[M-1]>1e-6)&&p.push([l[0]+m*h,l[1]+m*(c[1]-l[1]),l[2]+m*u])}return p}function a(l){for(const{a:c,b:h,c:u,color:d,mask:f}of n){const p=[...o(c,h),...o(h,u),...o(u,c)],M=(m,g,v)=>l.tri(m[0],s(m),m[2],g[0],s(g),g[2],v[0],s(v),v[2],d,f);if(p.length===3)M(c,h,u);else{const m=[(c[0]+h[0]+u[0])/3,(c[1]+h[1]+u[1])/3,(c[2]+h[2]+u[2])/3];for(let g=0;g<p.length;g++)M(m,p[g],p[(g+1)%p.length])}}n.length=0}return{pavement:r,finish:a}}const ts=16,Ta=1e-6,Ef=(i,t)=>i*65536+t;function Ea(i,t,e){return(t[0]-i[0])*(e[2]-i[2])-(t[2]-i[2])*(e[0]-i[0])}function Cf(i){let t=0;for(let e=1;e+1<i.length;e++)t+=Ea(i[0],i[e],i[e+1]);return Math.abs(t)/2}function hv(i,t){const e=[];let n=i;for(let s=0;s<t.length;s++){const r=t[s],o=t[(s+1)%t.length],[a,l]=Dn(n,c=>Ea(r,o,c),0);if(Cf(a)<=Ta)return[i];Cf(l)>Ta&&e.push(l),n=a}return e}class uv{constructor(){k(this,"cells",new Map);k(this,"seen",new Set)}reserve(t){if(t.length<3)return;const e=t.map(([o,a])=>new Float64Array([o,0,a]));Ea(e[0],e[1],e[2])>0&&e.reverse();const n=t.map(([o])=>o),s=t.map(([,o])=>o),r={corners:e,minX:Math.min(...n),maxX:Math.max(...n),minZ:Math.min(...s),maxZ:Math.max(...s)};for(let o=Math.floor(r.minZ/ts);o<=Math.floor(r.maxZ/ts);o++)for(let a=Math.floor(r.minX/ts);a<=Math.floor(r.maxX/ts);a++){const l=Ef(a,o),c=this.cells.get(l);c?c.push(r):this.cells.set(l,[r])}}emit(t,e,n,s,r,o,a,l,c,h,u,d=0){const f=(r-e)*(h-s)-(a-s)*(l-e);if(Math.abs(f)<=2*Ta)return;const p=new Float64Array([e,n,s]),M=new Float64Array([r,o,a]),m=new Float64Array([l,c,h]),g=f<0?[p,M,m]:[p,m,M],v=(A,U,z)=>t.tri(A[0],A[1],A[2],U[0],U[1],U[2],z[0],z[1],z[2],u,d),x=Math.min(e,r,l),y=Math.max(e,r,l),_=Math.min(s,a,h),L=Math.max(s,a,h),w=Math.floor(x/ts),S=Math.floor(y/ts),T=Math.floor(_/ts),E=Math.floor(L/ts),C=[];let N=[g];this.seen.clear();for(let A=T;A<=E;A++)for(let U=w;U<=S;U++){const z=Ef(U,A);let G=this.cells.get(z);G||this.cells.set(z,G=[]),C.push(G);for(const B of G)if(!(B.maxX<=x||y<=B.minX||B.maxZ<=_||L<=B.minZ||this.seen.has(B))&&(this.seen.add(B),N=N.flatMap(F=>hv(F,B.corners)),!N.length))return}for(const A of N)for(let U=1;U+1<A.length;U++)Ea(A[0],A[U],A[U+1])<-2*Ta&&v(A[0],A[U],A[U+1]);anSeam(N,this,C,u,d);const R={corners:g,c:u,g:d,minX:x,maxX:y,minZ:_,maxZ:L};for(const A of C)A.push(R)}}const Yc=2,Xc=1,Ca=(i,t)=>{const e=i[5],n=t?e.length-2:0;return[e[n]/10,e[n+1]/10]};function dv(i,t){const e=i.length;let n=0,s=0;for(let _=0;_<e;_++)n+=i[_],s+=t[_];n/=e,s/=e;let r=0,o=0,a=0,l=0,c=0,h=0,u=0;for(let _=0;_<e;_++){const L=i[_]-n,w=t[_]-s;r+=L*L,o+=w*w,a+=L*w,l+=L*L*L,c+=w*w*w,h+=L*w*w,u+=w*L*L}const d=r*o-a*a;if(Math.abs(d)<1e-9)return null;const f=(l+h)/2,p=(c+u)/2,M=(f*o-a*p)/d,m=(r*p-a*f)/d,g=n+M,v=s+m,x=Math.sqrt(M*M+m*m+(r+o)/e);let y=0;for(let _=0;_<e;_++)y=Math.max(y,Math.abs(Math.hypot(i[_]-g,t[_]-v)-x));return{x:g,z:v,r:x,worst:y}}function fv(i,t,e){const n=[],s=new Map,r=i.filter(d=>d[2]&Yc&&d[5].length>=4),o=r.map((d,f)=>f),a=d=>o[d]===d?d:o[d]=a(o[d]);for(let d=0;d<r.length;d++)for(let f=d+1;f<r.length;f++)[0,1].some(M=>[0,1].some(m=>{const[g,v]=Ca(r[d],M),[x,y]=Ca(r[f],m);return Math.hypot(g-x,v-y)<.6}))&&(o[a(d)]=a(f));const l=new Map;for(let d=0;d<r.length;d++){const f=a(d),p=l.get(f);p?p.push(r[d]):l.set(f,[r[d]])}for(const d of l.values()){if(d.some(y=>y[0]>3||y[1]!==0||y[2]&Xc))continue;const f=[],p=[];let M=0;for(const y of d){const _=y[5];for(let L=0;L<_.length;L+=2)f.push(_[L]/10),p.push(_[L+1]/10),L&&(M+=Math.hypot(_[L]-_[L-2],_[L+1]-_[L-1])/10)}const m=dv(f,p);if(!m||m.worst>1.5||m.r<4||m.r>40||M<1.7*Math.PI*m.r||e!=null&&e(m.x,m.z))continue;const g=Math.max(...d.map(y=>y[3]/10)),v=Math.min(...d.map(y=>y[0])),x=m.r-g/2;x<1.5||n.push({x:m.x,z:m.z,r:m.r,w:g,island:x,lift:t(v),streets:[],ways:d,entries:[]})}const c=n.map(d=>{const f=[];for(const p of i)if(!(p[0]>3||p[2]&(Yc|Xc)||p[5].length<4))for(const M of[0,1]){const m=Ca(p,M);Math.abs(Math.hypot(m[0]-d.x,m[1]-d.z)-d.r)<2.5&&f.push({road:p,end:M,at:m,far:Ca(p,M?0:1),w:p[3]/10})}return f}),h=(d,f,p)=>{const M=Math.atan2(f.at[0]-d.x,f.at[1]-d.z)-Math.atan2(p.at[0]-d.x,p.at[1]-d.z);return Math.abs(Math.atan2(Math.sin(M),Math.cos(M)))},u=n.map((d,f)=>{const p=[],M=c[f];for(const m of M){if(m.used)continue;const g=M.find(v=>v!==m&&!v.used&&v.road!==m.road&&v.road[4]===m.road[4]&&m.road[1]===0&&v.road[1]===0&&Math.hypot(m.far[0]-v.far[0],m.far[1]-v.far[1])<1.5&&h(d,m,v)<2);if(g){m.used=g.used=!0,p.push([m,g]);for(const v of[m,g]){const x=[void 0,void 0];x[v.end?0:1]=v.w,s.set(v.road,{width:Math.min(v.w,v.road[0]<=1?5:4.5),taper:x})}}}return p});for(const[d,f]of pv(i,s))s.set(d,f);return n.forEach((d,f)=>{const p=c[f],M=x=>Math.atan2(x[0]-d.x,x[1]-d.z),m=new Map;for(const x of p){const y=x.road[5],_=[];for(let S=0;S<y.length;S+=2)_.push([y[S]/10,y[S+1]/10]);x.end&&_.reverse();let L=0;for(let S=1;S<_.length;S++)L+=Math.hypot(_[S][0]-_[S-1][0],_[S][1]-_[S-1][1]);const w=s.get(x.road);m.set(x,d.entries.length),d.entries.push({pts:_,w:(w==null?void 0:w.width)??x.w,far:w==null?void 0:w.taper[x.end?0:1],len:L,partner:-1})}const g=(x,y)=>{y&&(d.entries[m.get(x)].partner=m.get(y),d.entries[m.get(y)].partner=m.get(x))},v=(x,y)=>{const _=y?[x,y]:[x],L=_.reduce((E,C)=>E+C.at[0],0)/_.length-d.x,w=_.reduce((E,C)=>E+C.at[1],0)/_.length-d.z,S=Math.hypot(L,w)||1,T=Math.max(..._.map(E=>Math.abs((L*(E.at[1]-d.z)-w*(E.at[0]-d.x))/S)+s.get(E.road).width/2));d.streets.push([Math.atan2(L,w),2*T,1])};for(const[x,y]of u[f])v(x,y),g(x,y);for(const x of p){if(x.used)continue;if(x.used=!0,!s.has(x.road)){d.streets.push([M(x.at),x.w,0]);continue}const y=p.find(_=>!_.used&&_.road[4]===x.road[4]&&s.has(_.road)&&h(d,x,_)<2);y&&(y.used=!0),v(x,y),g(x,y)}}),{rings:n,flares:s}}function pv(i,t){const e=i.filter(a=>a[0]<=3&&a[4]>=0&&!(a[2]&(Yc|Xc))&&a[5].length>=4),n=new Map,s=new Map;for(const a of e){const l=a[5],c=[];for(let u=0;u<l.length;u+=2)c.push([l[u]/10,l[u+1]/10]);n.set(a,c);const h=s.get(a[4]);h?h.push(a):s.set(a[4],[a])}const r=new Map;for(const a of e){if(t.has(a))continue;const l=s.get(a[4]).filter(d=>d!==a&&d[0]===a[0]);if(!l.length)continue;const c=n.get(a),h=[];let u=0;for(let d=1;d<c.length;d++){const[f,p]=c[d-1],[M,m]=c[d],g=Math.hypot(M-f,m-p);if(!g)continue;const v=(M-f)/g,x=(m-p)/g;for(let y=2;y<g;y+=8){const _=f+v*y,L=p+x*y;u++;let w=1/0;for(const S of l){const T=n.get(S);for(let E=1;E<T.length;E++){const[C,N]=T[E-1],[R,A]=T[E],U=R-C,z=A-N,G=U*U+z*z;if(!G)continue;const B=((_-C)*U+(L-N)*z)/G;B<=0||B>=1||Math.abs((U*v+z*x)/Math.sqrt(G))<.9||(w=Math.min(w,Math.hypot(C+U*B-_,N+z*B-L)))}}w>3&&w<12&&h.push(w)}}h.length>=3&&h.length>=u/2&&r.set(a,h.sort((d,f)=>d-f)[h.length>>1])}const o=new Map;for(const[a,l]of r){const c=a[3]/10,h=Math.min(c,a[0]<=1?5.5:4.8,Math.max(4,l-1.2)),u=[void 0,void 0],d=n.get(a);[0,1].forEach(f=>{const[p,M]=d[f?d.length-1:0];for(const m of s.get(a[4])){if(m===a||r.has(m)||t.has(m))continue;const g=n.get(m);if([g[0],g[g.length-1]].some(([v,x])=>Math.hypot(v-p,x-M)<1.5)){u[f]=m[3]/10;break}}}),o.set(a,{width:h,taper:u})}return o}function mv(i,t,e,n,s){const r=e.island-.3,o=e.r+e.w/2,a=Math.max(48,Math.ceil(2*Math.PI*o/2)),l=(c,h)=>{const u=e.x+Math.sin(h)*c,d=e.z+Math.cos(h)*c;return[u,t.yAt(u,d)+e.lift,d]};for(let c=0;c<a;c++){const h=c/a*Math.PI*2,u=(c+1)/a*Math.PI*2;i.quad(...l(r,h),...l(o,h),...l(o,u),...l(r,u),n,s)}}function Mv(i,t=32){const e=i.island-.3,n=[];for(let s=0;s<t;s++){const r=s/t*Math.PI*2;n.push([i.x+Math.sin(r)*e,i.z+Math.cos(r)*e])}return n}function gv(i,t,e){const n=P(14934232),s=P(7314002),r=P(8037210),o=[P(5077560),P(5999167),P(4090428)],a=e.island,l=Math.max(24,Math.round(2*Math.PI*a/1.2)),c=a-.2,h=Math.min(.6,c*.07),u=(S,T)=>t.yAt(S,T)+e.lift,d=(S,T)=>u(S,T)+.17+h*Math.max(0,1-((S-e.x)**2+(T-e.z)**2)/(c*c)),f=(S,T)=>{const E=[];for(let C=0;C<=l;C++){const N=C/l*Math.PI*2,R=e.x+Math.sin(N)*S,A=e.z+Math.cos(N)*S;E.push([R,T(R,A),A])}return E},p=(S,T,E)=>{for(let C=0;C<l;C++)i.quad(...S[C],...S[C+1],...T[C+1],...T[C],E)};i.frame();const M=f(a,(S,T)=>u(S,T)-.1),m=f(a,(S,T)=>u(S,T)+.15),g=f(c,(S,T)=>u(S,T)+.15);p(M,m,n),p(m,g,n);let v=f(c,d);p(g,v,n);for(const S of[.75,.5,.25]){const T=f(c*S,d);p(v,T,S===.5?r:s),v=T}const x=[e.x,d(e.x,e.z),e.z];for(let S=0;S<l;S++)i.tri(...v[S],...v[S+1],...x,s);let y=Math.round(e.x*7+e.z*13)|0;const _=()=>((y=(y*16807+11)%2147483647)&65535)/65535,L=c-.7,w=Math.max(4,Math.round(2*Math.PI*L/1.6));if(L>.8)for(let S=0;S<w;S++){const T=S/w*Math.PI*2+_()*.2,E=e.x+Math.sin(T)*L,C=e.z+Math.cos(T)*L,N=.8+_()*.4,R=o[S%o.length];i.blob(E,d(E,C)+.2*N,C,.45*N,.38*N,.45*N,8,3,R,P(8823642))}if(c>=4.5){const S=d(e.x,e.z),T=2.2+c*.12,E=Math.min(3.4,1.4+c*.18);i.frame(e.x,S,e.z,0),i.cyl(0,0,0,.22,.14,T+.4,6,P(7299151)),i.blob(0,T+E*.55,0,E,E*.75,E,10,4,P(4286778),P(5933632)),i.frame()}else i.blob(e.x,d(e.x,e.z)+.3,e.z,.7,.55,.7,8,3,o[1],P(8823642))}const bf=P(14276301),xv=P(9674844),vv=P(11184031);function Af(i,t){for(let e=1;e<i.length;e++){const[n,s]=i[e-1],[r,o]=i[e],a=Math.hypot(r-n,o-s);if(t<=a)return[n+(r-n)*t/(a||1),s+(o-s)*t/(a||1)];t-=a}return i[i.length-1]}function yv(i,t,e,n,s){const r=e.r+e.w/2,o=Math.min(12,Math.max(4,e.r*.55)),a=(l,c)=>t.yAt(l,c)+e.lift;for(const l of e.entries){const c=l.pts[0],h=Af(l.pts,Math.min(6,l.len));let u=h[0]-c[0],d=h[1]-c[1];const f=Math.hypot(u,d);if(f<1)continue;u/=f,d/=f;const p=l.w/2;for(const M of[1,-1]){const m=-d*M,g=u*M;if(l.partner>=0){const H=e.entries[l.partner].pts[0];if((H[0]-c[0])*m+(H[1]-c[1])*g>0)continue}const v=c[0]+m*(p+o)-e.x,x=c[1]+g*(p+o)-e.z,y=v*u+x*d,_=y*y-(v*v+x*x)+(r+o)**2,L=c[0]+m*p-e.x,w=c[1]+g*p-e.z,S=L*u+w*d,T=S*S-(L*L+w*w)+r*r;if(_<0||T<0)continue;const E=-y+Math.sqrt(_),C=-S+Math.sqrt(T);if(E<=C+.2||E>C+3*o||E>l.len)continue;const N=c[0]+m*(p+o)+u*E,R=c[1]+g*(p+o)+d*E,A=c[0]+m*p+u*E,U=c[1]+g*p+d*E,z=r/(r+o),G=e.x+(N-e.x)*z,B=e.z+(R-e.z)*z,F=c[0]+m*p+u*C,Z=c[1]+g*p+d*C,$=Math.atan2(U-R,A-N);let V=Math.atan2(B-R,G-N)-$;V=Math.atan2(Math.sin(V),Math.cos(V));const q=Math.max(3,Math.ceil(Math.abs(V)*o/.6)),I=[];for(let H=0;H<=q;H++)I.push([N+Math.cos($+V*H/q)*o,R+Math.sin($+V*H/q)*o]);for(let H=0;H<q;H++){const[tt,J]=I[H],[W,rt]=I[H+1];i.tri(F,a(F,Z),Z,tt,a(tt,J),J,W,a(W,rt),rt,n,s)}}}}function wv(i,t,e,n){const s=(r,o,a)=>(o.x-r.x)*(a.y-r.y)-(o.y-r.y)*(a.x-r.x);return s(i,t,e)*s(i,t,n)<0&&s(e,n,i)*s(e,n,t)<0}const Sv=i=>{for(let t=0;t<i.length;t++)for(let e=t+2;e<i.length;e++)if(!(t===0&&e===i.length-1)&&wv(i[t],i[(t+1)%i.length],i[e],i[(e+1)%i.length]))return!1;return!0};function Df(i,t,e,n){const s=i.r+i.w/2,r=(_,L)=>_.far===void 0?_.w:_.w+(_.far-_.w)*Math.max(0,1-(_.len-L)/Math.min(25,_.len/2)),o=(_,L)=>{let w={d:1/0,x:0,z:0,s:0},S=0;for(let T=1;T<e.pts.length&&S<150;T++){const[E,C]=e.pts[T-1],[N,R]=e.pts[T],A=N-E,U=R-C,z=A*A+U*U,G=Math.sqrt(z),B=z?Math.max(0,Math.min(1,((_-E)*A+(L-C)*U)/z)):0,F=E+A*B,Z=C+U*B,$=Math.hypot(F-_,Z-L);$<w.d&&(w={d:$,x:F,z:Z,s:S+G*B}),S+=G}return w},a=[],l=[];for(let _=0;_<=Math.min(90,t.len);_+=1){const[L,w]=Af(t.pts,_),S=o(L,w);if(S.d<.5)break;const T=(S.x-L)/S.d,E=(S.z-w)/S.d,C=r(t,_)/2+n,N=r(e,S.s)/2+n,R=new Rt(L+T*C,w+E*C),A=new Rt(S.x-T*N,S.z-E*N),U=S.d-C-N,z=(R.x+A.x)/2,G=(R.y+A.y)/2;if(Math.hypot(z-i.x,G-i.z)<s+.6+n){if(a.length)break;continue}if(U<.3)break;a.push(R),l.push(A)}if(a.length<3)return null;const c=a[0],h=l[0],u=(c.x+h.x)/2,d=(c.y+h.y)/2,f=c.x-u,p=c.y-d;let M=i.x-u,m=i.z-d;const g=Math.hypot(M,m)||1,v=Math.min(1,Math.hypot(f,p));M/=g,m/=g;const x=[];for(let _=1;_<8;_++){const L=_/8*Math.PI;x.push(new Rt(u-f*Math.cos(L)+M*v*Math.sin(L),d-p*Math.cos(L)+m*v*Math.sin(L)))}const y=[...a,...l.reverse(),...x];return Sv(y)?y:null}function _v(i,t,e){/*anOwnIslands1*/if(globalThis.anOwnIslands?.(e.x,e.z))return;const n=(s,r,o)=>t.yAt(s,r)+e.lift+o;i.frame(),e.entries.forEach((s,r)=>{if(s.partner<r)return;const o=Df(e,s,e.entries[s.partner],.45);if(!o)return;const a=Df(e,s,e.entries[s.partner],.8);for(let h=0;h<o.length;h++){const u=o[h],d=o[(h+1)%o.length],f=Math.max(1,Math.ceil(u.distanceTo(d)/3));for(let p=0;p<f;p++){const M=u.x+(d.x-u.x)*p/f,m=u.y+(d.y-u.y)*p/f,g=u.x+(d.x-u.x)*(p+1)/f,v=u.y+(d.y-u.y)*(p+1)/f;i.quad(M,n(M,m,-.2),m,g,n(g,v,-.2),v,g,n(g,v,.15),v,M,n(M,m,.15),m,bf)}}const l=(h,u,d,f)=>{const p=(u.x-h.x)*(d.y-h.y)-(u.y-h.y)*(d.x-h.x)<0,[M,m]=p?[u,d]:[d,u];i.tri(h.x,n(h.x,h.y,f===xv?.17:.15),h.y,M.x,n(M.x,M.y,f===xv?.17:.15),M.y,m.x,n(m.x,m.y,f===xv?.17:.15),m.y,f)},c=Math.abs(Qn.area(o));if(a&&c>=12){const h=[...o,...a];for(const[u,d,f]of Qn.triangulateShape(o,[a]))l(h[u],h[d],h[f],bf);for(const[u,d,f]of Qn.triangulateShape(a,[]))l(a[u],a[d],a[f],xv)}else for(const[h,u,d]of Qn.triangulateShape(o,[]))l(o[h],o[u],o[d],vv)})}const vs=1,Zr=2,Lv=4,qr=P(4474957),Tv=[[-130.6,-627.1]],Nf=.92,Ev=[qr,P(11575168),P(9072466),P(12434356)],Cv=P(4474957),bv=P(15921382),Rf={polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-8},ba=[.34,.3,.26,.22,.16,.15,.13,.11],Av=new Set(["A'Beckett Street","Reilly Street"]),Jr=4,Dv=.2,Kc=.07,Nv=.3,If=5.5,Qc=P(13222322),Rv=P(14933715),Iv=[-150,-345,260],Pf=new Float32Array(9);function Pv(i,t,e){const n=[i[0]/10,i[1]/10];let s=0;for(let r=2;r<i.length;r+=2){const o=i[r-2]/10,a=i[r-1]/10,l=i[r]/10,c=i[r+1]/10,h=Math.hypot(l-o,c-a);if(!h)continue;const u=e&&s+h>=e.start&&s<=e.end?3:t,d=Math.ceil(h/u);s+=h;for(let f=1;f<=d;f++)n.push(o+(l-o)*f/d,a+(c-a)*f/d)}return n}class Uv{constructor(){k(this,"cells",new Map);k(this,"segs",[]);k(this,"halves",[]);k(this,"size",40)}add(t,e,n,s,r,o,a=0){const l=this.segs.length/6;this.segs.push(t,e,n,s,r,o),this.halves.push(a);const c=Math.floor(Math.min(t,n)/this.size),h=Math.floor(Math.max(t,n)/this.size),u=Math.floor(Math.min(e,s)/this.size),d=Math.floor(Math.max(e,s)/this.size);for(let f=c;f<=h;f++)for(let p=u;p<=d;p++){const M=(f+512)*4096+(p+512);let m=this.cells.get(M);m||this.cells.set(M,m=[]),m.push(l)}}nearest(t,e,n){let s=null;const r=Math.ceil(n/this.size),o=Math.floor(t/this.size),a=Math.floor(e/this.size);for(let l=o-r;l<=o+r;l++)for(let c=a-r;c<=a+r;c++){const h=this.cells.get((l+512)*4096+(c+512));if(h)for(const u of h){const d=this.segs[u*6],f=this.segs[u*6+1],p=this.segs[u*6+2],M=this.segs[u*6+3],m=p-d,g=M-f,v=Math.max(0,Math.min(1,((t-d)*m+(e-f)*g)/(m*m+g*g||1))),x=d+m*v,y=f+g*v,_=Math.hypot(t-x,e-y);_<=n&&(!s||_<s.dist)&&(s={dist:_,px:x,pz:y,cls:this.segs[u*6+4],name:this.segs[u*6+5],half:this.halves[u]})}}return s}onPavement(t,e,n=0){const s=Math.floor(t/this.size),r=Math.floor(e/this.size);for(let o=s-1;o<=s+1;o++)for(let a=r-1;a<=r+1;a++){const l=this.cells.get((o+512)*4096+(a+512));if(l)for(const c of l){const h=this.segs[c*6],u=this.segs[c*6+1],d=this.segs[c*6+2]-h,f=this.segs[c*6+3]-u,p=Math.max(0,Math.min(1,((t-h)*d+(e-u)*f)/(d*d+f*f||1)));if(Math.hypot(t-h-d*p,e-u-f*p)<=this.halves[c]+n)return!0}}return!1}}function Ov(i,t){const e=new Map,n=(r,o)=>r+","+o;for(const r of i){if(r[0]>3)continue;const o=r[5];if(!(o.length<4))for(const a of[0,1]){const l=a?o.length-2:0,c=l+(a?-2:2),h=(o[c]-o[l])/10,u=(o[c+1]-o[l+1])/10,d=Math.hypot(h,u);if(!d)continue;const f=n(o[l],o[l+1]),p=e.get(f)??[];p.push({road:r,end:a,x:o[l]/10,z:o[l+1]/10,dx:h/d,dz:u/d,length:d}),e.set(f,p)}}const s=new Map;for(const r of e.values()){if(r.length!==2)continue;const o=r.find(E=>E.road[2]&vs),a=r.find(E=>!(E.road[2]&vs));if(!o||!a||o.road[0]!==a.road[0]||o.road[3]!==a.road[3]||o.road[4]!==a.road[4]||a.dx*o.dx+a.dz*o.dz>-.75)continue;const l=o.end?-1:1,c=o.road[3]/20,h=(o.dx-a.dx)*l,u=(o.dz-a.dz)*l,d=c/((o.dx*h+o.dz*u)*l),f=-u*d,p=h*d,{x:M,z:m}=o,g=Math.min(4,a.length),v=t.yAt(M,m),x=[t.yAt(M+f,m+p),v,t.yAt(M-f,m-p)],y=(E,C)=>{const N=M+a.dx*g-E*a.dz*l*c,R=m+a.dz*g+E*a.dx*l*c;return(C-t.yAt(N,R))*l/g},_=[y(-1,x[0]),y(0,v),y(1,x[2])],L={hx:f,hz:p,offset:[x[0]-v,0,x[2]-v],slope:_},w=s.get(o.road)??[];w[o.end]=L,s.set(o.road,w);const S=s.get(a.road)??[],T=a.end===o.end;S[a.end]={...L,hx:T?-f:f,hz:T?-p:p},s.set(a.road,S)}return s}function Uf(i,t,e,n,s,r){if(!i||t>=e)return 0;const o=t/e;return((1+2*o)*i.offset[r]+t*(i.slope[r]-n)*s)*(1-o)**2}/*anStreetEnd1*/function anStreetEnd(R,r,k){const p=r[5],n=p.length,e=k?n-2:0,x=p[e]/10,z=p[e+1]/10;let ux=p[e]-p[k?n-4:2],uz=p[e+1]-p[k?n-3:3];const l=Math.hypot(ux,uz)||1;ux/=l;uz/=l;let far=0;const by=[];if(r[0]>3||r[3]<=50)return 1/0;for(const [o,x0,x1,z0,z1] of anStreetEnd.all??=R.filter(o=>o[0]<=3&&!(o[2]&3)).map(o=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<o[5].length;i+=2){a=Math.min(a,o[5][i]);b=Math.max(b,o[5][i]);c=Math.min(c,o[5][i+1]);d=Math.max(d,o[5][i+1])}return[o,a/10-2,b/10+2,c/10-2,d/10+2]})){if(o===r||o[3]>=r[3]||x<x0||x>x1||z<z0||z>z1)continue;const q=o[5],m=q.length,h=o[3]/20-.1;let end=!1;for(const i of[0,m-2])if(Math.hypot(q[i]/10-x,q[i+1]/10-z)<1.5){end=!0;const j=i?m-4:2,dx=q[j]-q[i],dz=q[j+1]-q[i+1],d=Math.hypot(dx,dz)||1;if(Math.abs(dx*ux+dz*uz)<.7*d){for(const b of by)if((b[0]*dx+b[1]*dz)/d<-.8)far=Math.max(far,h,b[2]);by.push([dx/d,dz/d,h])}}if(end||Math.hypot(q[0]/10-x,q[1]/10-z)<3||Math.hypot(q[m-2]/10-x,q[m-1]/10-z)<3)continue;for(let i=2;i<m;i+=2){const ax=q[i-2]/10,az=q[i-1]/10,dx=q[i]/10-ax,dz=q[i+1]/10-az,L=dx*dx+dz*dz;if(!L)continue;const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L));if(Math.hypot(ax+dx*t-x,az+dz*t-z)<.6&&Math.abs(dx*ux+dz*uz)<.7*Math.sqrt(L))far=Math.max(far,h)}}return far||1/0}/*anSeam1*/function anSeam(N,K,C,c,g){const S=K.anSeams??=[],T=K.anTurn=(K.anTurn??0)+1,L=[];if(!g)return;for(const G of C)for(const B of G)B.g&&B.n!==T&&(B.n=T,L.push(B));for(const A of N)for(let i=0;i<A.length;i++){const p=A[i],q=A[(i+1)%A.length];if(Math.hypot(q[0]-p[0],q[2]-p[2])<.02)continue;for(const B of L){if(Math.min(p[0],q[0])>B.maxX+.01||Math.max(p[0],q[0])<B.minX-.01||Math.min(p[2],q[2])>B.maxZ+.01||Math.max(p[2],q[2])<B.minZ-.01)continue;for(let j=0;j<3;j++){const a=B.corners[j],b=B.corners[(j+1)%3],x=b[0]-a[0],z=b[2]-a[2],E=x*x+z*z,e=Math.sqrt(E),off=w=>Math.abs((w[0]-a[0])*z-(w[2]-a[2])*x)>.003*e;if(e<.01||off(p)||off(q))continue;const m=((p[0]-a[0])*x+(p[2]-a[2])*z)/E,n=((q[0]-a[0])*x+(q[2]-a[2])*z)/E,lo=Math.max(0,Math.min(m,n)),hi=Math.min(1,Math.max(m,n));if((hi-lo)*e<.02)continue;const at=t=>[a[0]+x*t,p[1]+(q[1]-p[1])*(t-m)/(n-m),a[2]+z*t,a[1]+(b[1]-a[1])*t],P=at(lo),Q=at(hi),d=P[3]-P[1],f=Q[3]-Q[1];if(Math.max(Math.abs(d),Math.abs(f))<.025)continue;for(const[U,V,k]of d*f<0?[[P,at(lo+(hi-lo)*d/(d-f)),d],[at(lo+(hi-lo)*d/(d-f)),Q,f]]:[[P,Q,d+f]])S.push(k>0?[U,V,B.c,B.g]:[V,U,c,g]);}}}}function anSeams(o,K,z,B,shade){const q=new o.constructor;for(const[P,Q,c,g]of K.anSeams??[]){const a=[P[0],Math.min(P[1],P[3])-.04,P[2]],b=[Q[0],Math.min(Q[1],Q[3])-.04,Q[2]],d=[Q[0],Math.max(Q[1],Q[3]),Q[2]],e=[P[0],Math.max(P[1],P[3]),P[2]];for(const v of[a,b,d,a,d,e]){q.pos.push(...v);q.nor.push(0,1,0);q.col.push(c[0],c[1],c[2]);q.glo.push(g)}}if(!q.pos.length)return[];const G=q.build(),m=new z.constructor({vertexColors:!0,roughness:z.roughness,metalness:0});shade&&(G.setAttribute("aAsphalt",G.getAttribute("glow")),shade(m,!0));G.deleteAttribute("glow");const M=new B.constructor(G,m);M.receiveShadow=!0;M.name="road-seams";return anInBlocks(M,16e3,200,300,5000)}function zv(i,t,e,n,s=[],{islands:r=!0}={}){const o=new ae,a=new ae,l=new Uv,c=Ov(i.roads,t),h=new Map,u=new uv,d=cv(t);for(const I of s)u.reserve(I);const f=[],{rings:p,flares:M}=fv(i.roads,I=>ba[I],e),m=new Set(p.flatMap(I=>I.ways));{const I=new xs(t,o,.04,!0,u);for(const H of p)u.reserve(Mv(H)),mv(I,t,H,qr,1)}const g=new Gv(i.roads,M),v=new Map;{const I=new Map,H=(J,W)=>`${Math.round(J/2)},${Math.round(W/2)}`,tt=i.roads.filter(J=>J[1]===0&&J[0]<=3&&J[4]>=0&&!(J[2]&(vs|Zr))&&J[5].length>=4&&!M.has(J));for(const J of tt)for(const W of[0,J[5].length-2]){const rt=H(J[5][W]/10,J[5][W+1]/10);let mt=I.get(rt);mt||I.set(rt,mt=[]),mt.push({road:J,w:J[3]/10})}for(const J of tt){const W=[void 0,void 0];[0,J[5].length-2].forEach((rt,mt)=>{const at=J[5][rt]/10,xt=J[5][rt+1]/10,wt=J[3]/10;if(!Tv.some(([St,kt])=>Math.hypot(at-St,xt-kt)<50))for(const St of I.get(H(at,xt))??[]){if(St.road===J||St.road[4]!==J[4]||Math.abs(St.w-wt)<.05)continue;const kt=St.road[5];if([0,kt.length-2].some(de=>Math.hypot(kt[de]/10-at,kt[de+1]/10-xt)<1.5)){W[mt]=(wt+St.w)/2;break}}}),(W[0]!==void 0||W[1]!==void 0)&&v.set(J,W)}for(const[J,W]of M)(W.taper[0]!==void 0||W.taper[1]!==void 0)&&v.set(J,[...W.taper])}const x=Bv(i.roads),y=rv(i.roads),_=[],L=new xs(t,{tri:(...I)=>{_.push(I)}},.03,!0),w=new Set(i.roads.filter(I=>I[1]===0&&I[0]<=3&&!(I[2]&(vs|Zr))&&I[5].length>=4&&Av.has(i.names[I[4]]??""))),S=Wv(i,w),T=[];let E=!1;const C=()=>{E=!0,Yv(new xs(t,o,.04,!0,u),t,T,S.standing,S.reach)};for(const I of[...i.roads].sort((H,tt)=>H[0]-tt[0]||tt[3]-H[3])){const[H,tt,J,W,rt,mt]=I;H>=4&&!E&&C();const at=M.get(I),xt=m.has(I),wt=(at==null?void 0:at.width)??W/10,St=Dd(I),kt=(J&vs)!==0,[Vt,de]=c.get(I)??[],Ut=Pv(mt,kt&&(Vt||de)?1.8:H<=3?6:5,St),Qt=Ut.length/2;if(Qt<2)continue;const fe=H>=6&&Hv(Ut)?Qc:tt===0&&H<=1?Cv:Ev[tt],he=tt===0?1:0,Ee=ba[H],Y=t.yAt(Ut[0],Ut[1]),ge=t.yAt(Ut[Qt*2-2],Ut[Qt*2-1]),jt=new Float32Array(Qt);for(let ct=1;ct<Qt;ct++)jt[ct]=jt[ct-1]+Math.hypot(Ut[ct*2]-Ut[ct*2-2],Ut[ct*2+1]-Ut[ct*2-1]);const qt=jt[Qt-1]||1,bt=(ge-Y)/qt,Ne=Math.PI/qt,Ht=Math.min(9,qt/2),[Xt,O]=v.get(I)??[],b=Math.min(25,qt/2),et=ct=>wt+(Xt!==void 0?(Xt-wt)*Math.max(0,1-ct/b):0)+(O!==void 0?(O-wt)*Math.max(0,1-(qt-ct)/b):0),ft=new Float32Array(Qt*3),Q=new Float32Array(Qt*3),Mt=new Float32Array(Qt*3);for(let ct=0;ct<Qt;ct++){const ot=Ut[ct*2],st=Ut[ct*2+1],Ct=Math.max(ct-1,0),gt=Math.min(ct+1,Qt-1);let vt=Ut[gt*2]-Ut[Ct*2],Gt=Ut[gt*2+1]-Ut[Ct*2+1];const Zt=Math.hypot(vt,Gt)||1;vt/=Zt,Gt/=Zt;let we=1;if(ct>0&&ct<Qt-1){const Ye=Ut[ct*2]-Ut[ct*2-2],Rn=Ut[ct*2+1]-Ut[ct*2-1],mi=Math.hypot(Ye,Rn)||1;we=1/Math.max(.6,(Ye*vt+Rn*Gt)/mi)}const We=ct===0?Vt:ct===Qt-1?de:void 0,Se=jt[ct],ke=et(Se)/2,_e=(We==null?void 0:We.hx)??-Gt*ke*we,Je=(We==null?void 0:We.hz)??vt*ke*we,rn=kt?Y+bt*Se+Ee+Math.sin(Ne*Se):0,on=Ye=>rn+Uf(Vt,Se,Ht,bt+Ne,1,Ye)+Uf(de,qt-Se,Ht,bt-Ne,-1,Ye),Nn=(St==null?void 0:St.deckLift(Se,Ee))??Ee,Ce=(Ye,Rn,mi)=>(St!=null&&St.weight(Se)?St.ground(t,Ye,Rn,Se,mi):t.yAt(Ye,Rn))+Nn,Ve=kt?on(1):Ce(ot,st,0),ei=kt?on(0):Ce(ot+_e,st+Je,ke),Ui=kt?on(2):Ce(ot-_e,st-Je,ke);ft.set([ot+_e,ei,st+Je],ct*3),Q.set([ot,Ve,st],ct*3),Mt.set([ot-_e,Ui,st-Je],ct*3)}w.has(I)&&T.push({L:ft,C:Q,R:Mt,n:Qt});const Et=(H<=1||H<=3&&tt===0&&wt>=6)&&!(J&(Zr|Lv))&&!at&&qt>9,ut=tt===0&&!kt&&y?lv(i.names[rt],mt):null,dt=Et||ut?new Z3(o,a,bv):void 0;if(Et){const ct=Math.max(1,Math.round(qt/Fv)),ot=qt/ct,[st,Ct]=x.get(I)??[!1,!1];let gt=0;for(let vt=0;vt<ct;vt++){const Gt=(vt+.5)*ot-Aa/2;if(st&&Gt<Of||Ct&&Gt+Aa>qt-Of)continue;for(;gt<Qt-2&&jt[gt+1]<Gt;)gt++;const Zt=(Gt-jt[gt])/(jt[gt+1]-jt[gt]||1),we=Q[gt*3]+(Q[gt*3+3]-Q[gt*3])*Zt,We=Q[gt*3+1]+(Q[gt*3+4]-Q[gt*3+1])*Zt,Se=Q[gt*3+2]+(Q[gt*3+5]-Q[gt*3+2])*Zt;if(e!=null&&e(we,Se))continue;/*anNoDash1*/if(globalThis.anNoDash?.(we,Se))continue;let ke=Q[gt*3+3]-Q[gt*3],_e=Q[gt*3+5]-Q[gt*3+2];const Je=Math.hypot(ke,_e)||1;ke/=Je,_e/=Je;const rn=we+ke*Aa/2,on=Se+_e*Aa/2;if(p.some(Ce=>Math.hypot(rn-Ce.x,on-Ce.z)<Ce.r+Ce.w/2+3)||g.crosses(I,H,rn,on,ke,_e,wt/2))continue;const Nn=(Q[gt*3+4]-Q[gt*3+1])/Je;dt==null||dt.addDash(we,We,Se,ke,_e,Nn)}}if(ut&&dt){const ct=ut.atStart?ut.back:qt-ut.back;let ot=0;for(;ot<Qt-2&&jt[ot+1]<ct;)ot++;const st=Math.min(1,(ct-jt[ot])/(jt[ot+1]-jt[ot]||1)),Ct=Q[ot*3]+(Q[ot*3+3]-Q[ot*3])*st,gt=Q[ot*3+1]+(Q[ot*3+4]-Q[ot*3+1])*st,vt=Q[ot*3+2]+(Q[ot*3+5]-Q[ot*3+2])*st;let Gt=Q[ot*3+3]-Q[ot*3],Zt=Q[ot*3+5]-Q[ot*3+2];const we=Math.hypot(Gt,Zt)||1;Gt/=we,Zt/=we,ut.atStart&&(Gt=-Gt,Zt=-Zt);const We=Zt,Se=-Gt,ke=et(ct)/2;for(let _e=.15;_e+.6<=ke-.25;_e+=1.2)dt.addDash(Ct+We*_e,gt,vt+Se*_e,We,Se,0,.3,.15)}const _t=new xs(t,d.pavement(i.names[rt],dt??o),.04,!kt,kt?void 0:u),j=s.length&&!kt?void 0:e,[pt,ht]=tt===0&&H<=5/*anLaneUnder1*/&&!kt&&!xt?x.get(I)??[!1,!1]:[!1,!1],Lt=ct=>pt&&jt[ct]<zf||ht&&qt-jt[ct]<zf,yt=(ct,ot)=>!!(e!=null&&e(ct,ot))||s.some(st=>kv(st,ct,ot)),Tt=(ct,ot)=>{yt(ft[ct],ft[ct+2])||yt(Mt[ct],Mt[ct+2])||yt(ft[ot],ft[ot+2])||yt(Mt[ot],Mt[ot+2])||(L.quad(ft[ct],ft[ct+1]-ti,ft[ct+2],ft[ot],ft[ot+1]-ti,ft[ot+2],Q[ot],Q[ot+1]-ti,Q[ot+2],Q[ct],Q[ct+1]-ti,Q[ct+2],fe,he),L.quad(Q[ct],Q[ct+1]-ti,Q[ct+2],Q[ot],Q[ot+1]-ti,Q[ot+2],Mt[ot],Mt[ot+1]-ti,Mt[ot+2],Mt[ct],Mt[ct+1]-ti,Mt[ct+2],fe,he))};for(let ct=0;ct<Qt-1&&!xt;ct++){const ot=ct*3,st=ot+3;if(!(H>=6&&S.alongside(Q[ot],Q[ot+2],Q[st],Q[st+2]))){if(j){const Ct=j(Q[ot],Q[ot+2]),gt=j(Q[st],Q[st+2]);if(Ct&&gt)continue;if(Ct!==gt){let vt=0,Gt=1;for(let Ce=0;Ce<12;Ce++){const Ve=(vt+Gt)/2;j(Q[ot]+(Q[st]-Q[ot])*Ve,Q[ot+2]+(Q[st+2]-Q[ot+2])*Ve)===Ct?vt=Ve:Gt=Ve}const Zt=(vt+Gt)/2;for(const Ce of[ft,Q,Mt])for(let Ve=0;Ve<3;Ve++)Pf[(Ce===ft?0:Ce===Q?3:6)+Ve]=Ce[ot+Ve]+(Ce[st+Ve]-Ce[ot+Ve])*Zt;const[we,We,Se,ke,_e,Je,rn,on,Nn]=Pf;Ct?(_t.quad(we,We,Se,ft[st],ft[st+1],ft[st+2],Q[st],Q[st+1],Q[st+2],ke,_e,Je,fe,he),_t.quad(ke,_e,Je,Q[st],Q[st+1],Q[st+2],Mt[st],Mt[st+1],Mt[st+2],rn,on,Nn,fe,he)):(_t.quad(ft[ot],ft[ot+1],ft[ot+2],we,We,Se,ke,_e,Je,Q[ot],Q[ot+1],Q[ot+2],fe,he),_t.quad(Q[ot],Q[ot+1],Q[ot+2],ke,_e,Je,rn,on,Nn,Mt[ot],Mt[ot+1],Mt[ot+2],fe,he));continue}}if(_t.quad(ft[ot],ft[ot+1],ft[ot+2],ft[st],ft[st+1],ft[st+2],Q[st],Q[st+1],Q[st+2],Q[ot],Q[ot+1],Q[ot+2],fe,he),_t.quad(Q[ot],Q[ot+1],Q[ot+2],Q[st],Q[st+1],Q[st+2],Mt[st],Mt[st+1],Mt[st+2],Mt[ot],Mt[ot+1],Mt[ot+2],fe,he),(Lt(ct)||Lt(ct+1))&&Tt(ot,st),kt){const Ct=P(tt===2?7297604:13225162);for(const gt of[ft,Mt])o.quad(gt[ot],gt[ot+1],gt[ot+2],gt[st],gt[st+1],gt[st+2],gt[st],gt[st+1]+1.05,gt[st+2],gt[ot],gt[ot+1]+1.05,gt[ot+2],Ct),o.quad(gt[ot],gt[ot+1]-.7,gt[ot+2],gt[st],gt[st+1]-.7,gt[st+2],gt[st],gt[st+1],gt[st+2],gt[ot],gt[ot+1],gt[ot+2],P(9276036))}}}if(H<=5&&!kt&&!xt)for(const ct of[0,Qt-1]){if(ct===0?Vt:de)continue;const ot=Q[ct*3],st=Q[ct*3+1],Ct=Q[ct*3+2];if(j!=null&&j(ot,Ct))continue;const gt=ct*3,vt=(ct===0?1:Qt-2)*3,Gt=ct===0?Mt:ft,Zt=ct===0?ft:Mt,we=ot-Q[vt],We=Ct-Q[vt+2],Se=Math.hypot(we,We),ke=Gt[gt]-ot,_e=Gt[gt+2]-Ct,Je=Math.min(et(jt[ct])/2,anStreetEnd(i.roads,I,ct)),rn=(St==null?void 0:St.deckLift(jt[ct],Ee))??Ee;let on=Gt[gt],Nn=Gt[gt+1],Ce=Gt[gt+2];const Ve=(ct===0?pt:ht)&&!yt(ot,Ct);for(let ei=1;ei<=8;ei++){const Ui=ei*Math.PI/8,Ye=ei===8?Zt[gt]:ot+ke*Math.cos(Ui)+we/Se*Je*Math.sin(Ui),Rn=ei===8?Zt[gt+2]:Ct+_e*Math.cos(Ui)+We/Se*Je*Math.sin(Ui),mi=ei===8?Zt[gt+1]:t.yAt(Ye,Rn)+rn;_t.tri(ot,st,Ct,on,Nn,Ce,Ye,mi,Rn,fe,he),Ve&&!yt(Ye,Rn)&&L.tri(ot,st-ti,Ct,on,Nn-ti,Ce,Ye,mi-ti,Rn,fe,he),on=Ye,Nn=mi,Ce=Rn}}if(i.names[rt]==="Reilly Street"&&d.finish(o),dt==null||dt.finish(),J&Zr&&!xt){let ct=0,ot=0;for(let Zt=0;Zt<Qt;Zt++)ct+=Ut[Zt*2],ot+=Ut[Zt*2+1];ct/=Qt,ot/=Qt;const st=Qt>>1,Ct=jv(Ut[0],Ut[1],Ut[st*2],Ut[st*2+1],Ut[Qt*2-2],Ut[Qt*2-1]),gt=Ct?Ct.x:ct,vt=Ct?Ct.z:ot,Gt=Ct?Ct.r:Math.hypot(Ut[0]-ct,Ut[1]-ot);Gt>3&&Gt<40&&!(e!=null&&e(gt,vt))&&!f.some(Zt=>Math.hypot(Zt.x-gt,Zt.z-vt)<12)&&f.push({x:gt,z:vt,r:Gt,w:wt})}H<=3&&h.set(I,{cls:H,name:rt>=0?i.names[rt]:"",width:wt,flags:J,pts:Q,length:qt})}if(E||C(),p.length){const I=new xs(t,o,.04,!0,u);for(const H of p)yv(I,t,H,qr,1)}y&&ov(o,t,ba[1],qr);const N=o.vertexCount*3;for(const I of _)o.tri(...I);if(r)for(const I of p)gv(o,t,I);for(const I of p)_v(o,t,I);y&&av(o,t,ba[1]);const R=P(13158078),A=P(7314002),U=P(4943936);for(const I of f){const H=I.r-I.w/2-.3;if(H<1.2)continue;const tt=t.yAt(I.x,I.z)+.2;o.frame(I.x,tt,I.z,0),o.cyl(0,0,0,H,H,.4,20,R,A),o.blob(0,.9,0,H*.45,.8,H*.45,10,3,U,P(7181400)),o.frame()}const z=new qn({vertexColors:!0,roughness:Nf,metalness:0,side:be,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),G=o.build();n&&(G.setAttribute("aAsphalt",G.getAttribute("glow")),n(z,!0));const B=new ee(Ff(G),z);B.receiveShadow=!0,B.name="roads";const F=$s(new Tn({vertexColors:!0,...Rf})),Z=new ee(Ff(a.build()),F);Z.name="road-markings";const $=new hn;$.add(...anInBlocks(B,16e3,200,300,5000),...anInBlocks(Z,16e3,200,300,5000));$.add(...anSeams(o,u,z,B,n));const V=i.roads.flatMap(I=>{const H=h.get(I);if(!H)return[];const tt=H.pts;for(let J=3;J<tt.length;J+=3)l.add(tt[J-3],tt[J-1],tt[J],tt[J+2],H.cls,I[4],H.width/2);return[H]}),q=p.map(({ways:I,entries:H,...tt})=>tt);return{group:$,index:l,paths:V,pavement:G.getAttribute("position").array,pavementEnd:N,roundabouts:q}}const Fv=12,Aa=3,Of=6,zf=14,ti=.06;function kv(i,t,e){let n=!1;for(let s=0,r=i.length-1;s<i.length;r=s++){const[o,a]=i[s],[l,c]=i[r];a>e!=c>e&&t<(l-o)*(e-a)/(c-a)+o&&(n=!n)}return n}function Bv(i){const t=(l,c)=>`${Math.round(l)},${Math.round(c)}`,e=new Map,n=new Map,s=(l,c)=>`${Math.floor(l/20)},${Math.floor(c/20)}`,r=l=>l[5].length>=4&&!(l[2]&vs);for(const l of i){if(!r(l))continue;const c=l[5];for(const h of[0,1]){const u=h?c.length-2:0,d=h?c.length-4:2,f=c[u]/10,p=c[u+1]/10,M=(c[u]-c[d])/10,m=(c[u+1]-c[d+1])/10,g=Math.hypot(M,m)||1,v=e.get(t(f,p)),x={road:l,x:f,z:p,dx:M/g,dz:m/g};v?v.push(x):e.set(t(f,p),[x])}if(!(l[0]>3))for(let h=2;h<c.length;h+=2){const u=c[h-2]/10,d=c[h-1]/10,f=c[h]/10,p=c[h+1]/10,M={road:l,ax:u,az:d,bx:f,bz:p,half:l[3]/20};for(let m=Math.floor((Math.min(u,f)-8)/20);m<=Math.floor((Math.max(u,f)+8)/20);m++)for(let g=Math.floor((Math.min(d,p)-8)/20);g<=Math.floor((Math.max(d,p)+8)/20);g++){const v=`${m},${g}`,x=n.get(v);x?x.push(M):n.set(v,[M])}}}const o=l=>{const c=[];for(let h=-1;h<=1;h++)for(let u=-1;u<=1;u++)for(const d of e.get(t(l.x+h,l.z+u))??[])d.road!==l.road&&Math.hypot(d.x-l.x,d.z-l.z)<1.5&&(d.road[0]<=3||l.road[0]>3)&&c.push(d);if(c.length>=2)return!0;if(c.length===1){const h=c[0];return!(h.road[4]===l.road[4]&&-(h.dx*l.dx+h.dz*l.dz)>.85)}for(const h of n.get(s(l.x,l.z))??[]){if(h.road===l.road)continue;const u=h.bx-h.ax,d=h.bz-h.az,f=u*u+d*d||1,p=((l.x-h.ax)*u+(l.z-h.az)*d)/f;if(!(p<0||p>1)&&Math.hypot(h.ax+u*p-l.x,h.az+d*p-l.z)<=h.half+.5)return!0}return!1},a=new Map;for(const l of e.values())for(const c of l){const h=c.road[5],u=Math.abs(h[0]/10-c.x)<1e-6&&Math.abs(h[1]/10-c.z)<1e-6,d=a.get(c.road)??[!1,!1];o(c)&&(d[u?0:1]=!0),a.set(c.road,d)}return a}class Gv{constructor(t,e){k(this,"cells",new Map);k(this,"segs",[]);k(this,"ends",new Map);k(this,"size",25);k(this,"key",(t,e)=>`${Math.round(t)},${Math.round(e)}`);var n;for(const s of t){const[r,,o,a,,l]=s;if(r>3||o&(vs|Zr)||l.length<4)continue;const c=(((n=e.get(s))==null?void 0:n.width)??a/10)/2;let h=0;for(let d=2;d<l.length;d+=2)h+=Math.hypot(l[d]-l[d-2],l[d+1]-l[d-1])/10;let u=0;for(let d=2;d<l.length;d+=2){const f=l[d-2]/10,p=l[d-1]/10,M=l[d]/10,m=l[d+1]/10,g=Math.hypot(M-f,m-p);if(!g)continue;const v=this.segs.length;this.segs.push({road:s,cls:r,half:c,ax:f,az:p,bx:M,bz:m,s0:u,total:h}),u+=g;for(let x=Math.floor((Math.min(f,M)-8)/this.size);x<=Math.floor((Math.max(f,M)+8)/this.size);x++)for(let y=Math.floor((Math.min(p,m)-8)/this.size);y<=Math.floor((Math.max(p,m)+8)/this.size);y++){const _=(x+1024)*4096+y+1024,L=this.cells.get(_);L?L.push(v):this.cells.set(_,[v])}}for(const d of[0,1]){const f=d?l.length-2:0,p=d?l.length-4:2,M=(l[f]-l[p])/10,m=(l[f+1]-l[p+1])/10,g=Math.hypot(M,m)||1,v=this.key(l[f]/10,l[f+1]/10),x=this.ends.get(v),y={road:s,dx:M/g,dz:m/g};x?x.push(y):this.ends.set(v,[y])}}}goesOn(t,e,n,s,r){for(let o=-1;o<=1;o++)for(let a=-1;a<=1;a++)for(const l of this.ends.get(this.key(e+o,n+a))??[])if(l.road!==t&&-(l.dx*s+l.dz*r)>.85)return!0;return!1}crosses(t,e,n,s,r,o,a){const l=this.cells.get((Math.floor(n/this.size)+1024)*4096+Math.floor(s/this.size)+1024);if(!l)return!1;for(const c of l){const h=this.segs[c];if(h.road===t||h.cls>e)continue;const u=h.bx-h.ax,d=h.bz-h.az,f=Math.hypot(u,d);if(Math.abs((u*r+d*o)/f)>.85)continue;const p=Math.max(0,Math.min(1,((n-h.ax)*u+(s-h.az)*d)/(f*f)));if(Math.hypot(h.ax+u*p-n,h.az+d*p-s)>h.half+1)continue;const M=h.s0+p*f,m=a+1;if(!(M<m&&h.s0===0&&!this.goesOn(h.road,h.ax,h.az,-u/f,-d/f))&&!(h.total-M<m&&Math.abs(h.s0+f-h.total)<.01&&!this.goesOn(h.road,h.bx,h.bz,u/f,d/f)))return!0}return!1}}function Ff(i){return i.deleteAttribute("glow"),i}function jv(i,t,e,n,s,r){const o=2*(i*(n-r)+e*(r-t)+s*(t-n));if(Math.abs(o)<.001)return null;const a=i*i+t*t,l=e*e+n*n,c=s*s+r*r,h=(a*(n-r)+l*(r-t)+c*(t-n))/o,u=(a*(s-e)+l*(i-s)+c*(e-i))/o;return{x:h,z:u,r:Math.hypot(i-h,t-u)}}function Hv(i){const[t,e,n]=Iv;let s=0;for(let r=0;r<i.length;r+=2)Math.hypot(i[r]-t,i[r+1]-e)<n&&s++;return s*4>i.length}function Wv(i,t){const e=[];for(const h of t)for(let u=2;u<h[5].length;u+=2)e.push(h[5][u-2]/10,h[5][u-1]/10,h[5][u]/10,h[5][u+1]/10,h[3]/20);const n=(h,u,d)=>{for(let f=0;f<e.length;f+=5){const p=e[f],M=e[f+1],m=e[f+2]-p,g=e[f+3]-M,v=m*m+g*g||1,x=Math.max(0,Math.min(1,((h-p)*m+(u-M)*g)/v));if(Math.hypot(p+m*x-h,M+g*x-u)<e[f+4]+d)return f}return-1},s=(h,u,d,f)=>{const p=(h+d)/2,M=(u+f)/2,m=n(p,M,Jr+If);if(m<0)return!1;const g=e[m+2]-e[m],v=e[m+3]-e[m+1],x=d-h,y=f-u;return Math.abs(g*x+v*y)>.8*Math.hypot(g,v)*Math.hypot(x,y)},r=[];for(const h of i.roads){if(h[0]<6)continue;const u=h[5];for(let d=2;d<u.length;d+=2){const f=u[d-2]/10,p=u[d-1]/10,M=u[d]/10,m=u[d+1]/10;s(f,p,M,m)&&r.push(f,p,M,m,h[3]/20)}}const o=(h,u,d,f)=>{let p=Jr;for(let M=0;M<r.length;M+=5){const m=r[M],g=r[M+1],v=r[M+2]-m,x=r[M+3]-g,y=d*x-f*v;if(Math.abs(y)<1e-9)continue;const _=((m-h)*x-(g-u)*v)/y,L=((m-h)*f-(g-u)*d)/y;L>=0&&L<=1&&_>0&&_<Jr+If&&(p=Math.max(p,_+r[M+4]+.15))}return p},a=[];for(const h of i.buildings){const u=h.p.map(f=>f/10);let d=!1;for(let f=0;f<u.length&&!d;f+=2)d=n(u[f],u[f+1],Jr+12)>=0;d&&a.push(u)}const l=i.houses;for(let h=0;h<l.length;h+=aa){const u=l[h]/4,d=l[h+1]/4,f=l[h+2]/20,p=l[h+3]/20,M=l[h+4]/10*(Math.PI/180);if(n(u,d,Jr+12)<0)continue;const m=Math.cos(M),g=Math.sin(M),v=[];for(const[x,y]of[[-f,-p],[f,-p],[f,p],[-f,p]])v.push(u+x*m+y*g,d-x*g+y*m);a.push(v)}return{alongside:s,standing:(h,u)=>a.some(d=>Vv(d,h,u)),reach:o}}function Vv(i,t,e){let n=!1;for(let s=0,r=i.length-2;s<i.length;r=s,s+=2){const o=i[s],a=i[s+1],l=i[r],c=i[r+1];a>e!=c>e&&t<(l-o)*(e-a)/(c-a)+o&&(n=!n)}return n}function Yv(i,t,e,n,s){for(const{L:r,C:o,R:a,n:l}of e)for(const c of[r,a]){const h=new Float32Array(l*3),u=new Float32Array(l*3),d=new Float32Array(l*3);for(let f=0;f<l;f++){const p=f*3,M=c[p],m=c[p+1],g=c[p+2];let v=M-o[p],x=g-o[p+2];const y=Math.hypot(v,x)||1;v/=y,x/=y;const _=t.yAt(M,g),L=(E,C,N)=>{const R=M+v*E,A=g+x*E;N.set([R,m+t.yAt(R,A)-_+C,A],p)},w=s(M,g,v,x);L(Dv,Kc,h),L(w-Nv,Kc,u);const S=M+v*w,T=g+x*w;d.set([S,Math.min(m+t.yAt(S,T)-_+Kc,t.yAt(S,T)+.12),T],p)}for(let f=0;f<l-1;f++){const p=f*3,M=p+3,m=(x,y,_)=>i.quad(x[p],x[p+1],x[p+2],x[M],x[M+1],x[M+2],y[M],y[M+1],y[M+2],y[p],y[p+1],y[p+2],_);m(c,h,Rv);const g=(h[p]+h[M]+d[p]+d[M])/4,v=(h[p+2]+h[M+2]+d[p+2]+d[M+2])/4;n(g,v)||(m(h,u,Qc),m(u,d,Qc))}}}const Xv=`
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
`,Da={low:320,medium:640,high:1040,ultra:1520},ys=new X(31,18,31),Kv=`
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
}`,Qv=`
varying float vOpacity;
void main() {
  gl_FragColor = vec4(0.54, 0.65, 0.76, vOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;class Zv{constructor(t,e,n){k(this,"eye",new X);k(this,"material");k(this,"streaks");k(this,"wetness",{value:0});k(this,"ultra");k(this,"disposed",!1);k(this,"inletRain",{value:0});this.camera=e,this.ultra=n==="ultra";const s=Math.max(Da.medium,Da[n]),r=Pe(1229870668),o=new Float32Array(s*6),a=new Float32Array(s*8);for(let c=0;c<s;c++){const h=r()*ys.x,u=r()*ys.y,d=r()*ys.z,f=.25+r()*.54,p=.55+r()*.45,M=r();o.set([h,u,d,h,u,d],c*6),a.set([f,0,p,M,f,1,p,M],c*8)}const l=new ze;l.setAttribute("position",new Ie(o,3)),l.setAttribute("aDrop",new Ie(a,4)),l.setDrawRange(0,Da[n]*2),this.material=new tn({uniforms:{uEye:{value:this.eye},uVolume:{value:ys},uDrift:{value:new Rt},uSlant:{value:new Rt},uFall:{value:0},uRain:{value:0},uShelter:{value:0}},vertexShader:Kv,fragmentShader:Qv,transparent:!0,depthWrite:!1}),this.streaks=new Mu(l,this.material),this.streaks.name="local rain streaks",this.streaks.frustumCulled=!1,this.streaks.renderOrder=4,this.streaks.visible=!1,t.add(this.streaks)}setDensity(t){this.streaks.geometry.setDrawRange(0,Da[t]*2)}shadeAsphalt(t,e=!1,n){const s=t.onBeforeCompile,r=t.customProgramCacheKey();t.customProgramCacheKey=()=>r+(e?":rain-asphalt-mask":":rain-asphalt")+(n?":ends":""),t.onBeforeCompile=(o,a)=>{s.call(t,o,a),o.uniforms.uRoadWetness=this.wetness,e&&(o.vertexShader=`attribute float aAsphalt;
varying float vAsphalt;
`+o.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vAsphalt = aAsphalt;`)),n&&(o.uniforms.uRoadWest={value:new Rt(...n.west)},o.uniforms.uRoadEast={value:new Rt(...n.east)},o.uniforms.uRoadFade={value:new Rt(n.distance,n.halfWidth)},o.uniforms.uRoadColor={value:new Pt().setRGB(...qr)},o.uniforms.uRoadRoughness={value:Nf},o.vertexShader=`varying vec2 vRoadXZ;
`+o.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vRoadXZ = (modelMatrix * vec4(transformed, 1.0)).xz;`));const l=e?"(uRoadWetness * vAsphalt)":"uRoadWetness";o.fragmentShader=`uniform float uRoadWetness;
`+(e?`varying float vAsphalt;
`:"")+(n?Xv:"")+o.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+(n?`
float endBlend = max(roadEndBlend(uRoadWest, vRoadXZ.x - uRoadWest.x), roadEndBlend(uRoadEast, uRoadEast.x - vRoadXZ.x));
diffuseColor.rgb = mix(diffuseColor.rgb, uRoadColor, endBlend);
`:"")+"diffuseColor.rgb *= mix(1.0, 0.66, "+l+");").replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
`+(n?`roughnessFactor = mix(roughnessFactor, uRoadRoughness, endBlend);
`:"")+"roughnessFactor = mix(roughnessFactor, 0.56, "+l+");")},t.needsUpdate=!0}update(t,e,n,s=2.9,r=-1,o=!1){if(this.disposed)return;const a=ie.clamp(t,0,1);if(this.wetness.value=ie.clamp(e,0,1),this.inletRain.value=this.ultra?a:0,this.streaks.visible=a>.015,!this.streaks.visible)return;this.camera.getWorldPosition(this.eye);const l=this.material.uniforms,c=12.5;l.uRain.value=a,l.uShelter.value=o?1:0,l.uFall.value=n*c%ys.y,l.uDrift.value.set(n*s%ys.x,n*r%ys.z),l.uSlant.value.set(s/c,r/c)}dispose(){this.disposed||(this.disposed=!0,this.wetness.value=this.inletRain.value=0,this.streaks.removeFromParent(),this.streaks.geometry.dispose(),this.material.dispose())}}const pi=12,kf=.08,$r=.07,qv=.35,to=1e-8,eo=.001,Zc=(i,t)=>i*65536+t;class Jv{constructor(){k(this,"surfaces",new Map);k(this,"index")}add(t,e=t.length){const n=this.surfaces.get(t);e!==n&&(this.surfaces.set(t,e),n!==void 0?this.index=void 0:this.index&&Bf(this.index,t,e))}remove(t){this.surfaces.delete(t)&&(this.index=void 0)}buildIndex(){const t={buffers:[],faces:[],cells:new Map};for(const[e,n]of this.surfaces)Bf(t,e,n);return t}heightAt(t,e){const{buffers:n,faces:s,cells:r}=this.index??(this.index=this.buildIndex()),o=r.get(Zc(Math.floor(t/pi),Math.floor(e/pi)));let a=-1/0;if(o)for(const l of o)a=Math.max(a,Gf(n[s[l]],s[l+1],t,e,!0));return Number.isFinite(a)?a:null}project(t,e,n){const{buffers:s,faces:r,cells:o}=this.index??(this.index=this.buildIndex()),a=[],l=new Set,c=(n==null?void 0:n.length)??e.length/3,h=f=>{const p=(n?n[f]:f)*3;return new Float64Array([e[p],0,e[p+2]])},u=(f,p,M,m,g,v)=>{const x=(p[2]-f[2])*(M[0]-f[0])-(p[0]-f[0])*(M[2]-f[2]);Math.abs(x)<=to||a.push(f[0],m,f[2],p[0],g,p[2],M[0],v,M[2])},d=(f,p)=>{const[M,,m]=f,g=this.heightAt(M,m);return g===null?$r:Math.max($r,g-p+kf-.01)};for(let f=0;f+2<c;f+=3){const p=h(f),M=h(f+1),m=h(f+2);jc(t,p,M,m,(_,L,w)=>{const S=t.yAt(_[0],_[2]),T=t.yAt(L[0],L[2]),E=t.yAt(w[0],w[2]),C=d(_,S),N=d(L,T),R=d(w,E);Math.max(C,N,R)-Math.min(C,N,R)>qv?u(_,L,w,S+$r,T+$r,E+$r):u(_,L,w,S+C,T+N,E+R)});const g=Math.min(p[0],M[0],m[0]),v=Math.max(p[0],M[0],m[0]),x=Math.min(p[2],M[2],m[2]),y=Math.max(p[2],M[2],m[2]);l.clear();for(let _=Math.floor(g/pi);_<=Math.floor(v/pi);_++)for(let L=Math.floor(x/pi);L<=Math.floor(y/pi);L++){const w=o.get(Zc(_,L));if(w)for(const S of w){if(l.has(S))continue;l.add(S);const T=s[r[S]],E=r[S+1],C=T[E],N=T[E+2],R=T[E+3],A=T[E+5],U=T[E+6],z=T[E+8];if(Math.max(C,R,U)<g||Math.min(C,R,U)>v||Math.max(N,A,z)<x||Math.min(N,A,z)>y)continue;const G=$v([p,M,m],C,N,R,A,U,z);if(G.length<3)continue;const B=$=>Gf(T,E,$[0],$[2],!1)+kf,F=G[0],Z=B(F);for(let $=1;$+1<G.length;$++){const V=G[$],q=G[$+1];u(F,V,q,Z,B(V),B(q))}}}}return Float32Array.from(a)}}function Bf({buffers:i,faces:t,cells:e},n,s){const r=i.length;i.push(n);for(let o=0;o+8<s;o+=9){const a=n[o],l=n[o+2],c=n[o+3],h=n[o+5],u=n[o+6],d=n[o+8];if((h-l)*(u-a)-(c-a)*(d-l)<=to)continue;const f=t.length;t.push(r,o);const p=Math.floor((Math.min(a,c,u)-eo)/pi),M=Math.floor((Math.max(a,c,u)+eo)/pi),m=Math.floor((Math.min(l,h,d)-eo)/pi),g=Math.floor((Math.max(l,h,d)+eo)/pi);for(let v=p;v<=M;v++)for(let x=m;x<=g;x++){const y=Zc(v,x);let _=e.get(y);_||e.set(y,_=[]),_.push(f)}}}function Gf(i,t,e,n,s){const r=i[t],o=i[t+1],a=i[t+2],l=i[t+3]-r,c=i[t+5]-a,h=i[t+6]-r,u=i[t+8]-a,d=e-r,f=n-a,p=c*h-l*u,M=(f*h-d*u)/p,m=(c*d-l*f)/p;if(s&&(M<-to||m<-to||M+m>1+to)){const g=i[t+4],v=i[t+7];let x=-1/0;return M<0&&(x=qc(d,f,h,u,o,v)),m<0&&(x=Math.max(x,qc(d,f,l,c,o,g))),M+m>1&&(x=Math.max(x,qc(d-l,f-c,h-l,u-c,g,v))),x}return o+M*(i[t+4]-o)+m*(i[t+7]-o)}function qc(i,t,e,n,s,r){const o=Math.max(0,Math.min(1,(i*e+t*n)/(e*e+n*n)));return(i-o*e)**2+(t-o*n)**2<=eo**2?s+o*(r-s):-1/0}function $v(i,t,e,n,s,r,o){const a=(c,h,u,d,f)=>(c[0]-h)*(f-u)-(c[2]-u)*(d-h);let l=Dn(i,c=>a(c,t,e,n,s),0)[1];return l.length>=3&&(l=Dn(l,c=>a(c,n,s,r,o),0)[1]),l.length>=3&&(l=Dn(l,c=>a(c,r,o,t,e),0)[1]),l}class jf{constructor(t,e=1){k(this,"ratio");k(this,"floor");k(this,"sampleSeconds",0);k(this,"sampleFrames",0);k(this,"slowSeconds",0);k(this,"smoothSeconds",0);k(this,"retryAfter",0);k(this,"lastRaise",-1/0);this.ceiling=t,this.ratio=t,this.floor=Math.min(t,e)}resetSampling(){this.sampleSeconds=this.sampleFrames=this.slowSeconds=this.smoothSeconds=0}update(t,e,n){if(e<=0||e>=.25)return this.resetSampling(),!1;if(this.sampleSeconds+=e,this.sampleFrames+=1,this.sampleSeconds<1)return!1;const s=this.sampleSeconds,r=this.sampleFrames/s;return this.sampleSeconds=this.sampleFrames=0,this.slowSeconds=r<n*.9?this.slowSeconds+s:0,this.slowSeconds>=2&&this.ratio>this.floor?(this.ratio=Math.max(this.floor,this.ratio*.75),this.retryAfter=t+(t-this.lastRaise<15?90:20),this.resetSampling(),!0):this.ratio>=this.ceiling||t<this.retryAfter||(this.smoothSeconds=r>=n*.97?this.smoothSeconds+s:0,this.smoothSeconds<8)?!1:(this.ratio=Math.min(this.ceiling,this.ratio/.75),this.lastRaise=t,this.resetSampling(),!0)}}const no=-36,Jc=170,ty=`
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
`,ur=(i,t)=>{const e=i*Math.PI/180,n=Math.cos(e)*t,s=Math.sin(e)*t;return`mat2(${n.toFixed(5)}, ${s.toFixed(5)}, ${(-s).toFixed(5)}, ${n.toFixed(5)})`},$c=2,io=9;function Hf(){const i=new Gs(new Uint8Array([0,0,0,255]),1,1);return i.needsUpdate=!0,{fallback:i,maps:Array.from({length:io},()=>({value:i})),rects:Array.from({length:io},()=>({value:new ye(0,0,1,0)}))}}const ey=`
// A designed block's kinds here, and how much of the ground here is designed (the lowest bit of red, read from the four
// texels round the point and blended, so the line to the picture is a soft one, not 20 cm steps).
void invKinds(sampler2D tex, vec2 at, float perMetre, vec2 rx, vec2 rz, inout vec3 kinds, inout float designed, inout float grassy) {
  vec2 uv = vec2(at.x, 1.0 - at.y);
  kinds = textureGrad(tex, uv, vec2(rx.x, -rx.y) * perMetre, vec2(rz.x, -rz.y) * perMetre).rgb;
  ivec2 size = textureSize(tex, 0);
  vec2 st = uv * vec2(size) - 0.5;
  ivec2 i0 = ivec2(floor(st)), hi = size - 1;
  vec2 f = fract(st);
  ivec2 p00 = ivec2(texelFetch(tex, clamp(i0, ivec2(0), hi), 0).rg * 255.0 + 0.5) & 1;
  ivec2 p10 = ivec2(texelFetch(tex, clamp(i0 + ivec2(1, 0), ivec2(0), hi), 0).rg * 255.0 + 0.5) & 1;
  ivec2 p01 = ivec2(texelFetch(tex, clamp(i0 + ivec2(0, 1), ivec2(0), hi), 0).rg * 255.0 + 0.5) & 1;
  ivec2 p11 = ivec2(texelFetch(tex, clamp(i0 + ivec2(1, 1), ivec2(0), hi), 0).rg * 255.0 + 0.5) & 1;
  vec2 m = mix(mix(vec2(p00), vec2(p10), f.x), mix(vec2(p01), vec2(p11), f.x), f.y);
  designed = m.x;
  grassy = m.y;  // (the lowest bit of green: left to the picture, but grass may replace it where the picture is green)
}
`;function ny(){return`
          vec3 kinds = vec3(0.0);
          float designed = 0.0, grassy = 0.0;
          ${Array.from({length:io},(t,e)=>`
          if (uKindRect${e}.w > 0.0) {
            vec2 at = (vWPos.xz - uKindRect${e}.xy) * uKindRect${e}.z;
            if (at.x >= 0.0 && at.x < 1.0 && at.y >= 0.0 && at.y < 1.0) { invKinds(uKind${e}, at, uKindRect${e}.z, reachX, reachZ, kinds, designed, grassy); designed *= uKindRect${e}.w; grassy *= uKindRect${e}.w; }
          }`).join("")}
          // close to the camera only (200 m, Ash 20 December 2026): from further off the ground picture takes over again
          float nearBy = 1.0 - smoothstep(200.0, 210.0, length(cameraPosition - vWPos));  // full grass to 200 m (blocks load to 210 m)
          designed *= nearBy;
          grassy *= nearBy;
          // the broad colour of the ground here, the picture read very coarsely, so none of its pixels show
          vec3 tone = diffuseColor.rgb, wide = tone;
          #ifdef USE_MAP
            if (designed + grassy > 0.0) { tone = anTone(3.0).rgb; wide = anTone(4.0).rgb; }
          #endif
          // Where the plan leaves the ground to the picture (reserves, empty lots, the foreshore's grass), the picture says what's
          // there and it's drawn as the plan's own lawn, asphalt or concrete; only sand and bare earth keep the picture (Ash, 9
          // December 2026: "it's missing a lot of grass ... Could this perhaps just replace the big photo in parts?", then "Fix
          // inconsistent grass, do the same you did for grass but for pavement"). Read from the picture blurred over about 10 m,
          // so a patch of shade or a dry spot doesn't come and go, with a firm edge where it does change.
          vec3 fill = vec3(0.0);  // how much of the lawn, asphalt and concrete fills the picture here
          if (grassy > 0.0) {
            vec3 q = sqrt(max(mix(wide, tone, 0.35), vec3(0.0)));  // (about as the picture looks, not the linear light it is read as)
            float hi = max(q.r, max(q.g, q.b)), lo = min(q.r, min(q.g, q.b)), lum = dot(q, vec3(0.333));
            float grey = 1.0 - smoothstep(0.035, 0.06, (hi - lo) / max(lum, 0.05) * 0.25);   // colourless: paving
            float warm = smoothstep(0.02, 0.05, q.r - q.g) * smoothstep(0.03, 0.07, q.r - q.b);  // reddish or yellowish: sand, dirt
            float pale = smoothstep(0.50, 0.60, lum);  // (bright: sand. Dry grass is darker, and stays lawn)
            float bare = warm * pale * (1.0 - grey);                                             // sand and bare earth keep the picture
            float paved = grey * (1.0 - warm);
            float dark = 1.0 - smoothstep(0.17, 0.23, lum);                                      // dark paving is asphalt, pale is concrete
            fill = vec3((1.0 - paved) * (1.0 - bare), paved * dark, paved * (1.0 - dark));
            grassy *= (fill.x + fill.y + fill.z) * (1.0 - designed);
          }
          if (designed + grassy > 0.0) {
            const float EDGE = 128.0 / 255.0;
            float v[4];
            v[0] = kinds.r; v[1] = kinds.g; v[2] = kinds.b; v[3] = EDGE;  // lawn, asphalt, concrete, and everything else
            int top = 3, next = 3;
            float a = EDGE, b = -1.0;
            for (int i = 0; i < 3; i++) {
              if (v[i] > a) { b = a; next = top; a = v[i]; top = i; }
              else if (v[i] > b) { b = v[i]; next = i; }
            }
            vec2 w = vWPos.xz;
            float fine = 1.0 - smoothstep(0.03, 0.16, reach);
            float mid = 1.0 - smoothstep(0.2, 0.9, reach);
            vec3 col[4];
            {
              // lawn: a mown green, with clumps, blades and patches gone dry
              // (one green everywhere: tinting it by the picture made lawns a different green from lot to lot)
              vec3 c = vec3(0.105, 0.215, 0.052);
              float clumps = invNoise(w * 2.3) * 0.6 + invNoise(w * 6.1 + 3.0) * 0.4;
              float blades = invNoise(vec2(w.x * 26.0 + invNoise(w * 3.1) * 5.0, w.y * 11.0));
              float dry = smoothstep(0.55, 0.82, invNoise(w * 0.17 + 7.0));
              c *= mix(1.0, 0.82 + 0.34 * clumps, mid);
              c = mix(c, c * vec3(1.22, 1.04, 0.68), dry * 0.45);
              col[0] = c * (1.0 + (blades - 0.5) * 0.5 * fine);
            }
            {
              // asphalt: stains, fine aggregate, and here and there a crack
              float stain = invNoise(w * 1.1 + 5.0) * 0.6 + invNoise(w * 4.7) * 0.4;
              float grit = invHash(floor(w * 31.0)) * 0.6 + invNoise(w * 13.0) * 0.4;
              float crack = (1.0 - smoothstep(0.0, 0.014, abs(invNoise(w * 0.45 + 40.0) - 0.5))) * step(0.55, invNoise(w * 0.12 + 3.0));
              col[1] = vec3(0.082, 0.086, 0.094) * mix(1.0, 0.86 + 0.28 * stain, mid) * (1.0 + (grit - 0.5) * 0.4 * fine) * (1.0 - 0.3 * crack * fine);
            }
            {
              // concrete: paler, with weathering, a finer grit and the odd crack
              float stain = invNoise(w * 1.6 + 21.0) * 0.6 + invNoise(w * 6.3 + 2.0) * 0.4;
              float grit = invHash(floor(w * 43.0)) * 0.5 + invNoise(w * 17.0) * 0.5;
              col[2] = vec3(0.50, 0.485, 0.435) * mix(1.0, 0.9 + 0.2 * stain, mid) * (1.0 + (grit - 0.5) * 0.22 * fine);
            }
            {
              // everything else (garden beds, the floor under thick trees): soil and mulch, lumpy, with leaf litter
              float lumps = invNoise(w * 3.3 + 13.0) * 0.6 + invNoise(w * 9.0) * 0.4;
              float litter = invHash(floor(w * 21.0)) * 0.6 + invNoise(w * 12.0 + 4.0) * 0.4;
              col[3] = mix(vec3(0.118, 0.085, 0.058), tone, 0.4) * mix(1.0, 0.78 + 0.44 * lumps, mid) * (1.0 + (litter - 0.5) * 0.55 * fine);
            }
            // the edge between the two kinds that matter here: sharp, softened only across one screen pixel
            float gap = a - b;
            float t = 0.5 + 0.5 * smoothstep(0.0, max(reach * (160.0 / 255.0), 1e-5) * 1.2, gap);
            vec3 c = mix(col[next], col[top], t);
            // a thin dark line along the edge, as where lawn meets a path
            float edgeMetres = gap * (255.0 / 80.0) * (top == 3 || next == 3 ? 1.0 : 0.5);
            c *= 1.0 - 0.22 * (1.0 - smoothstep(0.02, 0.07, edgeMetres)) * fine;
            // (where the picture is replaced, by what it showed)
            vec3 f = (col[0] * fill.x + col[1] * fill.y + col[2] * fill.z) / max(fill.x + fill.y + fill.z, 1e-4);
            c = mix(f, c, designed / (designed + grassy));
            diffuseColor.rgb = mix(diffuseColor.rgb, c, designed + grassy);
          }`}function iy(){const i=new Gs(new Uint8Array([128,128,128,255]),1,1);return i.needsUpdate=!0,{fallback:i,maps:Array.from({length:$c},()=>({value:i})),rects:Array.from({length:$c},()=>({value:new ye(0,0,1,0)}))}}/*anFarGround2*/let anHalves=null,anErr=null;function anThin(t,most=.15){const S=128,N=129,{pos:P,nor:Q,uv:U,idx:T}=t,all=P.length/3,count=S*S*2-2,parents=count-S*S;if(!anHalves){anHalves=new Uint8Array(count*4);for(let i=0;i<count;i++){let id=i+2,ax=0,ay=0,bx=0,by=0,cx=0,cy=0;id&1?bx=by=cx=S:ax=ay=cy=S;while((id>>=1)>1){const mx=ax+bx>>1,my=ay+by>>1;id&1?(bx=ax,by=ay,ax=cx,ay=cy):(ax=bx,ay=by,bx=cx,by=cy);cx=mx;cy=my}anHalves.set([ax,ay,bx,by],i*4)}}
let W=1;while(W<all&&P[W*3+2]===P[2])W++;const H=all/W;if(W>N||H>N||H%1)return null;
if(anErr?.t!==t){const E=new Float32Array(N*N),keep=new Uint8Array(N*N),none=new Uint8Array(S*S).fill(1),Y=new Float32Array(N*N),X=new Float32Array(N*N),Z=new Float32Array(N*N);for(let i=0;i<T.length;i+=6)none[(T[i]/W|0)*S+T[i]%W]=0;
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*N+x,q=(y*W+x)*3;Y[k]=P[q+1];X[k]=Q[q];Z[k]=Q[q+2]}
for(let i=0;i<N;i++)keep[i]=keep[i*N]=keep[i*N+S]=keep[S*N+i]=1;for(let i=0;i<S*S;i++)if(none[i]){const k=(i/S|0)*N+i%S;keep[k]=keep[k+1]=keep[k+N]=keep[k+N+1]=1}for(let i=0;i<N*N;i++)keep[i]&&(E[i]=1/0);
for(let i=count-1;i>=0;i--){const ax=anHalves[i*4],ay=anHalves[i*4+1],bx=anHalves[i*4+2],by=anHalves[i*4+3],mx=ax+bx>>1,my=ay+by>>1,cx=mx+my-ay,cy=my+ax-mx,a=ay*N+ax,b=by*N+bx,m=my*N+mx;let e=Math.max(E[m],Math.abs((Y[a]+Y[b])/2-Y[m]),Math.hypot((X[a]+X[b])/2-X[m],(Z[a]+Z[b])/2-Z[m])*5);if(i<parents)e=Math.max(e,E[(ay+cy>>1)*N+(ax+cx>>1)],E[(by+cy>>1)*N+(bx+cx>>1)]);E[m]=e}anErr={t,E,keep,none}}
const{E,keep,none}=anErr,at=new Int32Array(N*N).fill(-1),from=[],idx=[],put=(x,y)=>{const k=y*N+x;at[k]<0&&(at[k]=from.length,from.push(k));return at[k]},go=(ax,ay,bx,by,cx,cy)=>{const mx=ax+bx>>1,my=ay+by>>1;if(Math.abs(ax-cx)+Math.abs(ay-cy)>1){if(E[my*N+mx]>most){go(cx,cy,ax,ay,mx,my);go(bx,by,cx,cy,mx,my);return}}else if(none[Math.min(ay,by,cy)*S+Math.min(ax,bx,cx)])return;const a=put(ax,ay),b=put(bx,by),c=put(cx,cy);(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)<0?idx.push(a,b,c):idx.push(a,c,b)};go(0,0,S,S,S,0);go(S,S,0,0,0,S);
const n=from.length,pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2);for(let i=0;i<n;i++){const q=from[i],k=(q/N|0)*W+q%N;for(let c=0;c<3;c++)pos[i*3+c]=P[k*3+c],nor[i*3+c]=Q[k*3+c];uv[i*2]=U[k*2];uv[i*2+1]=U[k*2+1];keep[q]||(pos[i*3+1]-=.25)}return{pos,nor,uv,idx:Uint16Array.from(idx)}}
class anFarGround{constructor(levels){this.tiles=[];this.levels=levels}
add(group,near,t,make){if(t.idx.length<18e3)return;const g=near.geometry,L=[near];let n=t.idx.length;for(const[most]of this.levels){const f=anThin(t,most);if(!f||f.idx.length>n*.75)break;n=f.idx.length;const q=new ee(anPack(make(f)),near.material);q.name="terrain";q.receiveShadow=!0;q.visible=!1;group.add(q);L.push(q)}anErr=null;if(L.length<2)return;g.boundingBox||g.computeBoundingBox();this.tiles.push({L,on:0,box:g.boundingBox.clone()})}
update(p){for(const t of this.tiles){const d=t.box.distanceToPoint(p);let k=0;while(k<t.L.length-1&&d>this.levels[k][1]*(t.on>k?.9:1))k++;k!==t.on&&(t.L[t.on].visible=!1,t.L[t.on=k].visible=!0)}}}
function sy({pos:i,nor:t,uv:e,idx:n}){const s=new ze;return s.setAttribute("position",new Ie(i,3)),s.setAttribute("normal",new Ie(t,3)),s.setAttribute("uv",new Ie(e,2)),s.setIndex(new Ie(n,1)),s.computeBoundingSphere(),s}const Gn={map:{value:null},on:{value:0},shade:{value:0}};function ry(i,t,e,n,s,r=Hf()){const anMk=(anT,anG,anC)=>{const o=new qn({map:anT,roughness:.96,metalness:0});anT||o.color.set(0x7c8c52);anT&&anT.anTone&&(o.defines.AN_TONE=1);i.anFull&&(o.defines.INLET_FULL=1);o.onBeforeCompile=l=>{l.uniforms.uTide=n,l.uniforms.uGround={value:new Rt(anG[0],anG[1])},l.uniforms.uOver=anT&&anT.anTone?{get value(){return!anC&&Gn.on.value>0?Gn.map.value:anT.anTone},set value(q){}}:Gn.map,l.uniforms.uOverOn=anC?{value:0}:Gn.on,l.uniforms.uCoast={value:anC},l.uniforms.uOverShade=Gn.shade;for(let c=0;c<$c;c++)l.uniforms["uDetail"+c]=s.maps[c],l.uniforms["uDetailRect"+c]=s.rects[c];for(let c=0;c<io;c++)l.uniforms["uKind"+c]=r.maps[c],l.uniforms["uKindRect"+c]=r.rects[c];l.vertexShader=l.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vWPos;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),l.fragmentShader=l.fragmentShader.replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.34, anWet);").replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
if (anWet > 0.0) { float anLow = 1.0 - max(normalize(cameraPosition - vWPos).y, 0.0); anLow *= anLow; totalEmissiveRadiance += vec3(0.42, 0.57, 0.72) * (anLow * anLow * 0.62 + 0.05) * anWet; }`).replace("#include <common>",`#include <common>
varying vec3 vWPos;
uniform float uTide;
uniform vec2 uGround;
uniform sampler2D uOver;
uniform float uOverOn;
uniform float uCoast;
uniform float uOverShade;
#ifdef AN_TONE
#define anTone(l) (uOverOn > 0.0 ? textureLod(map, vMapUv, l) : textureLod(uOver, vMapUv, (l) - 3.0))
#else
#define anTone(l) textureLod(map, vMapUv, l)
#endif
uniform sampler2D uDetail0;
uniform vec4 uDetailRect0;
uniform sampler2D uDetail1;
uniform vec4 uDetailRect1;
${Array.from({length:io},(c,h)=>`uniform sampler2D uKind${h};
uniform vec4 uKindRect${h};
`).join("")}${ty}${ey}`).replace("#include <map_fragment>",`
        float anWet = 0.0;
        {
          // Metres of ground under one screen pixel: its longer way across it (reach), and the side of a square of
          // the same area (spot), which is the smaller of the two when the ground is seen at a low angle.
          vec2 reachX = dFdx(vWPos.xz), reachZ = dFdy(vWPos.xz);
          float reach = sqrt(max(dot(reachX, reachX), dot(reachZ, reachZ)));
          float spot = sqrt(abs(reachX.x * reachZ.y - reachX.y * reachZ.x));
          // (one slow noise does two jobs: it nudges where the picture is read, and it is the broadest mottling)
          float broad = invShows(spot, reach, 0.13);
          vec2 slow = broad > 0.0 ? invNoise2(${ur(34,.13)} * vWPos.xz) - 0.5 : vec2(0.0);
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
              if (quick > 0.0) nudge += (invNoise2(${ur(121,.55)} * vWPos.xz + 17.0) - 0.5) * 0.36 * quick;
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
          ${ny()}
          // Texture for the ground itself, from broad mottling down to specks underfoot. Each layer shows only while
          // its cells are about a screen pixel or more: all five close up, the broad ones alone from the air. The
          // three fine ones have firm edges, so grass and gravel look crisp where the pictures are soft.
          float mottle = invShows(spot, reach, 0.5), tuft = invShows(spot, reach, 2.2), grit = invShows(spot, reach, 10.0), speck = invShows(spot, reach, 36.0);
          float shade = slow.y * 0.144 * broad;
          if (mottle > 0.0) shade += (invNoise(${ur(73,.5)} * vWPos.xz + 41.0) - 0.5) * 0.176 * mottle;
          if (tuft > 0.0) shade += invFirm(${ur(52,2.2)} * vWPos.xz + 7.0) * 0.13 * tuft;
          if (grit > 0.0) shade += invFirm(${ur(11,10)} * vWPos.xz + 23.0) * 0.11 * grit;
          if (speck > 0.0) shade += invFirm(${ur(63,36)} * vWPos.xz + 3.0) * 0.07 * speck;
          diffuseColor.rgb *= 1.0 + shade * (1.0 - 0.8 * (designed + grassy));
          if (uCoast > 0.5) {
            // the bare cliffs of the Bunurong coast: golden sandstone and mudstone in beds, wherever the ground stands steep above the beach,
            // with scrub hanging on where it's less sheer (what the picture has there)
            vec3 gn = inverseTransformDirection(normalize(vNormal), viewMatrix);
            float ahd = vWPos.y / 1.5, patchy = invNoise(vWPos.xz * 0.11 + 5.0) * 0.6 + invNoise(vec2(vWPos.x + vWPos.z, vWPos.y) * 0.23) * 0.4;
            float rock = (1.0 - smoothstep(0.50, 0.70, abs(gn.y) + (patchy - 0.5) * 0.42 * smoothstep(3.0, 9.0, ahd))) * smoothstep(0.5, 1.7, ahd);
            if (rock > 0.0) {
              float bed = ahd + (invNoise(vWPos.xz * 0.045) - 0.5) * 2.4 + dot(vWPos.xz, vec2(0.018, -0.011));
              float beds = invNoise(vec2(bed * 0.55, 3.0)), thin = invNoise(vec2(bed * 3.1, 9.0)) * 0.5 + invNoise(vec2(vWPos.x - vWPos.z, bed * 2.0) * 0.33) * 0.5;
              vec3 rc = mix(vec3(0.45, 0.295, 0.145), vec3(0.70, 0.54, 0.315), smoothstep(0.2, 0.8, beds)) * (0.84 + 0.3 * thin);
              float worn = invNoise(vec2(dot(vWPos.xz, vec2(0.71, 0.70)) * 0.42, ahd * 0.16)) * 0.6 + invNoise(vec2(dot(vWPos.xz, vec2(-0.70, 0.71)) * 0.95, ahd * 0.5)) * 0.4;
              rc *= 0.70 + 0.5 * smoothstep(0.2, 0.62, worn);
              rc = mix(rc, vec3(0.13, 0.095, 0.065), (1.0 - smoothstep(0.7, 2.6, ahd)) * 0.7);  // (dark and wet at the foot)
              diffuseColor.rgb = mix(diffuseColor.rgb, rc, rock * 0.94);
            }
          }
          if (uOverOn > 0.0) {
            // the host's picture over the ground; a data layer (heat, moisture) keeps the ground's light and dark under it
            vec2 ouv = vec2((vWPos.x + uGround.x * 0.5) / uGround.x, 1.0 - (vWPos.z + uGround.y * 0.5) / uGround.y);
            vec4 o = texture2D(uOver, ouv);
            vec3 oc = o.rgb;
            if (uOverShade > 0.5) oc *= 0.72 + 0.56 * clamp(dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)) * 2.6, 0.0, 1.0);
            float inside = step(0.0, ouv.x) * step(ouv.x, 1.0) * step(0.0, ouv.y) * step(ouv.y, 1.0);
            diffuseColor.rgb = mix(diffuseColor.rgb, oc, o.a * uOverOn * inside);
          }
          float above = vWPos.y / ${En.toFixed(2)} - uTide;
          float wet = smoothstep(0.45, 0.03, above);
          float high = above + uTide, sandy = smoothstep(0.004, 0.035, diffuseColor.r - diffuseColor.g);  // (its height, whatever the tide's doing)
          #ifdef INLET_FULL
          if (sandy > 0.0 && uCoast < 0.5 && reach < 0.30 && high > 0.55) {
            // the line of weed that the top of the tide leaves (not round the lagoon, behind its bar: no tide gets there)
            float line = smoothstep(0.58, 0.68, high) * smoothstep(0.94, 0.74, high) * (1.0 - step(-1400.0, vWPos.x) * step(vWPos.x, -985.0) * step((vWPos.x + 1000.0) * 0.71 + (vWPos.z - 335.0) * 0.70, 115.0));
            if (line > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.085, 0.062, 0.035), smoothstep(0.56, 0.72, invNoise(vWPos.xz * 1.1 + 4.0) * 0.5 + invNoise(vWPos.xz * 5.5) * 0.5) * line * sandy * 0.72 * (1.0 - smoothstep(0.10, 0.30, reach)));
            // and what the wind does to dry sand, on the spit and on the lagoon's bar (nobody parks on those)
            float blown = smoothstep(0.92, 1.25, high) * sandy * (1.0 - smoothstep(0.018, 0.07, reach)) * max(step(-260.0, vWPos.x) * step(600.0, vWPos.z), step(-1760.0, vWPos.x) * step(vWPos.x, -930.0) * step(55.0, (vWPos.x + 1000.0) * 0.71 + (vWPos.z - 335.0) * 0.70));
            if (blown > 0.0) { vec2 q = vWPos.xz, bend = invNoise2(q * 0.33) - 0.5; diffuseColor.rgb *= 1.0 + sin((dot(q, vec2(0.93, 0.36)) + bend.x * 1.1 + (invNoise(q * 1.7) - 0.5) * 0.2) * 50.0) * 0.075 * blown * smoothstep(0.25, 0.62, invNoise(q * 0.12 + 2.0)); }
          }
          #else
          if (sandy > 0.0 && uCoast < 0.5 && reach < 0.30 && high > 0.58 && high < 0.94) {
            float line = smoothstep(0.58, 0.68, high) * smoothstep(0.94, 0.74, high) * (1.0 - step(-1400.0, vWPos.x) * step(vWPos.x, -985.0) * step((vWPos.x + 1000.0) * 0.71 + (vWPos.z - 335.0) * 0.70, 115.0));
            if (line > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.085, 0.062, 0.035), smoothstep(0.60, 0.84, invNoise(vWPos.xz * 2.7 + 4.0)) * line * sandy * 0.72 * (1.0 - smoothstep(0.10, 0.30, reach)));
          }
          #endif
          // sand the tide covers and leaves
          float between = smoothstep(0.78, 0.46, high) * sandy;
          if (between > 0.0 && uCoast < 0.5) {
            float lying = 0.0;
            #ifdef INLET_FULL
            if (reach < 1.1) {
              vec2 q = vWPos.xz, bend = invNoise2(q * 0.21) - 0.5, wide = invNoise2(q * 0.047 + 3.0) - 0.5;
              float patchy = smoothstep(0.34, 0.72, invNoise(q * 0.031 + 11.0));  // (not everywhere: smooth sand between)
              // sand waves, a metre and a half to two apart, that come and go along their length
              float s1 = (dot(q, vec2(0.62, 0.78)) + bend.x * 3.6 + bend.y * 2.0 + wide.x * 13.0) * (3.5 + wide.y * 0.5);
              float broken = smoothstep(0.22, 0.62, invNoise(vec2(dot(q, vec2(0.78, -0.62)) * 0.30, dot(q, vec2(0.62, 0.78)) * 0.62) + bend.yx));
              float crest = 0.5 + 0.5 * sin(s1 + 0.7 * sin(s1)), far1 = (1.0 - smoothstep(0.14, 1.0, reach)) * patchy * broken;
              float ripple = (crest - 0.5) * 0.17 * far1;
              // ripples underfoot
              float near1 = 1.0 - smoothstep(0.02, 0.085, reach);
              if (near1 > 0.0) ripple += sin((dot(q, vec2(0.80, 0.60)) + bend.x * 0.9 + (invNoise(q * 1.15) - 0.5) * 0.34) * 44.0) * 0.085 * near1 * (0.45 + 0.55 * patchy);
              diffuseColor.rgb *= 1.0 + ripple * between;
              // the tide leaves water in the hollows
              lying = smoothstep(0.36, 0.08, crest) * far1 * smoothstep(0.42, 0.10, above) * 0.9;
            }
            #else
            if (reach < 0.45) {
              vec2 q = vWPos.xz, bend = invNoise2(q * 0.21) - 0.5;
              float crest = 0.5 + 0.5 * sin((dot(q, vec2(0.62, 0.78)) + bend.x * 3.6 + bend.y * 2.0) * 3.5), far1 = (1.0 - smoothstep(0.10, 0.45, reach)) * smoothstep(-0.18, 0.20, bend.y);
              float ripple = (crest - 0.5) * 0.17 * far1;
              if (reach < 0.085) ripple += sin((dot(q, vec2(0.80, 0.60)) + bend.x * 1.3) * 44.0) * 0.085 * (1.0 - smoothstep(0.02, 0.085, reach)) * (0.45 + 0.55 * smoothstep(-0.18, 0.20, bend.y));
              diffuseColor.rgb *= 1.0 + ripple * between;
              lying = smoothstep(0.36, 0.08, crest) * far1 * smoothstep(0.42, 0.10, above) * 0.9;
            }
            #endif
            // and a shine along its edge (let go where a dot on the screen takes in more height than the shine does)
            float hs = fwidth(above);
            anWet = between * smoothstep(-0.004, 0.016 + hs, above) * clamp(lying + smoothstep(0.16, 0.0, above) * 0.75 * (1.0 - smoothstep(0.05, 0.16, hs)), 0.0, 1.0);
          }
          diffuseColor.rgb *= mix(1.0, 0.76, wet);
        }`)},o.customProgramCacheKey=()=>"inverloch-terrain-10";return o},anD=i.an&&i.an.core?i.an:null,anM=[anMk(e,anD?anD.core:[i.sizeX,i.sizeZ],0),...anD?anD.pictures.map((q,k)=>anMk(e.anWings&&e.anWings[k]||null,[q.x1-q.x0,q.z1-q.z0],1)):[]];const a=new hn,anFarG=i.anThins?new anFarGround(i.dx<15?[[.15,620],[.4,1800]]:[[.4,1100]]):null;for(const l of t){const c=new ee(sy(l),anM[l.wing||0]);c.receiveShadow=!0,c.name="terrain",a.add(c);anFarG&&anFarG.add(a,c,l,sy)}a.anFar=anFarG;return a.add(ay(i),ly(i)),a}function oy(i){const t=[];for(let e=0;e<i.nx;e++)t.push([i.xMin+e*i.dx,i.zMin]);for(let e=1;e<i.nz;e++)t.push([i.xMax,i.zMin+e*i.dz]);for(let e=i.nx-2;e>=0;e--)t.push([i.xMin+e*i.dx,i.zMax]);for(let e=i.nz-2;e>=1;e--)t.push([i.xMin,i.zMin+e*i.dz]);return t}function ay(i){const t=oy(i),e=t.length,n=[],s=[],r=[],o=new Pt(9074780),a=new Pt(6180669),l=new Pt(3813673),c=[[0,o,a],[1,a,l]];for(let d=0;d<e;d++){const[f,p]=t[d],[M,m]=t[(d+1)%e],g=i.yAt(f,p),v=i.yAt(M,m),x=M-f,y=m-p,_=Math.hypot(x,y)||1,L=-y/_*-1,w=x/_*-1;for(const[S,T,E]of c){const N=S===0?g:g-6,R=S===0?g-6:no,A=S===0?v:v-6,U=S===0?v-6:no;n.push(f,N,p,M,A,m,M,U,m,f,N,p,M,U,m,f,R,p);for(const z of[T,T,E,T,E,E])s.push(z.r,z.g,z.b);for(let z=0;z<6;z++)r.push(L,0,w)}}const h=new ze;h.setAttribute("position",new Te(n,3)),h.setAttribute("normal",new Te(r,3)),h.setAttribute("color",new Te(s,3));const u=new ee(h,new qn({vertexColors:!0,roughness:1,side:be}));return u.name="skirt",u}function ly(i){const t=new hn,e=i.xMax-i.xMin+Jc*2,n=i.zMax-i.zMin+Jc*2,s=190,r=(i.xMin+i.xMax)/2,o=(i.zMin+i.zMax)/2,a=new ee(new us(e,s,n),new qn({color:1779245,roughness:.75,metalness:.1}));a.position.set(r,no-s/2,o),a.receiveShadow=!0,t.add(a);const l=document.createElement("canvas");l.width=2048,l.height=160;const c=l.getContext("2d");c.fillStyle="#1b262d",c.fillRect(0,0,l.width,l.height),c.fillStyle="#e9d9a6",c.textBaseline="middle",c.font="600 78px 'Space Grotesk', system-ui, sans-serif",c.fillText("INVERLOCH",40,84);const h=c.measureText("INVERLOCH").width;c.fillStyle="#9fb4bd",c.font="400 42px 'Space Grotesk', system-ui, sans-serif",c.fillText("Bass Coast, Victoria   ·   38.63° S  145.73° E   ·   Anderson Inlet & Bass Strait",40+h+46,88);const u=new tc(l);u.colorSpace=Be,u.anisotropy=8;const d=1700,f=new ee(new Zn(d,d*(l.height/l.width)),new Tn({map:u,toneMapped:!1}));f.position.set(r-e/2+d/2+110,no-s/2,o+n/2+.6),t.add(f);const p=document.createElement("canvas");p.width=p.height=256;const M=p.getContext("2d");M.fillStyle="#e9d9a6",M.beginPath(),M.moveTo(128,18),M.lineTo(176,150),M.lineTo(128,122),M.lineTo(80,150),M.closePath(),M.fill(),M.font="700 86px 'Space Grotesk', system-ui, sans-serif",M.textAlign="center",M.fillText("N",128,240);const m=new tc(p);m.colorSpace=Be;const g=new ee(new Zn(130,130),new Tn({map:m,transparent:!0,toneMapped:!1}));return g.rotation.x=-Math.PI/2,g.position.set(i.xMax+Jc/2,no+.6,i.zMin+120),t.add(g),t}const cy=.25,hy=210,uy=290,dy=220,fy=300,py=.35,Wf=(i,t,e)=>Math.hypot(Math.max(i.x-t,0,t-i.x-i.size),Math.max(i.z-e,0,e-i.z-i.size)),dr=i=>{"close"in i&&i.close()};function my(i,t){return new Promise((e,n)=>{const s=new Image;s.crossOrigin="anonymous";const r=()=>{s.onload=s.onerror=null,s.removeAttribute("src"),n(t.reason)};s.onload=()=>{t.removeEventListener("abort",r),e(s)},s.onerror=()=>{t.removeEventListener("abort",r),n(new Error("Could not load a ground block"))},t.addEventListener("abort",r,{once:!0}),s.src=i})}class My{constructor(t,e,n,s,r,o=1/0){k(this,"blocks");k(this,"listing",!1);k(this,"listRetryAt",0);k(this,"load");k(this,"ready");k(this,"residents");k(this,"desired",[]);k(this,"last",-1);k(this,"closed",!1);k(this,"camera",{x:0,z:0});this.index=t,this.on=e,this.surface=n,this.worker=s,this.markDirty=r,this.cap=o,this.residents=n.maps.map(()=>{})}setOn(t){t!==this.on&&(this.on=t,t||(this.cancel(),this.ready&&(this.ready.texture.dispose(),dr(this.ready.image),this.ready=void 0),this.desired=[],this.markDirty()))}update(t,e,n,s){if(this.closed||t-this.last<cy)return;if(this.last=t,this.camera={x:e,z:n},!this.blocks){this.on&&!this.listing&&t>=this.listRetryAt&&this.list(t);return}const r=this.on?this.blocks.map(o=>({block:o,d:Wf(o,e,n),held:o.slot>=0})).filter(({d:o,held:a})=>s<=(a?fy:dy)&&o<=(a?uy:hy)).sort((o,a)=>o.d-(o.held?20:0)-(a.d-(a.held?20:0))).slice(0,Math.min(this.residents.length,this.cap)).map(({block:o})=>o):[];if((r.length!==this.desired.length||r.some((o,a)=>o!==this.desired[a]))&&this.markDirty(),this.desired=r,this.load&&!r.includes(this.load.block)&&this.cancel(),this.ready&&!r.includes(this.ready.block)&&(this.ready.texture.dispose(),dr(this.ready.image),this.ready=void 0),!this.load&&!this.ready){const o=r.find(a=>a.slot<0&&t>=a.retryAt);o&&this.start(o,t)}}applyReady(t){const e=Math.min(.25,Math.max(0,t)/py);for(const r of this.residents){if(!r)continue;const o=this.surface.rects[r.block.slot].value,a=this.desired.includes(r.block)?1:0;o.w!==a&&(o.w+=Math.sign(a-o.w)*Math.min(e,Math.abs(a-o.w)),this.markDirty()),a===0&&o.w===0&&this.evict(r)}const n=this.ready;if(!n)return;let s=this.residents.indexOf(void 0);if(s<0){let r=-1;for(const o of this.residents){if(!o||this.desired.includes(o.block))continue;const a=Wf(o.block,this.camera.x,this.camera.z);a>r&&this.surface.rects[o.block.slot].value.w===0&&(r=a,s=o.block.slot)}if(s<0)return;this.evict(this.residents[s])}this.ready=void 0,this.residents[s]=n,n.block.slot=s,this.surface.maps[s].value=n.texture,this.surface.rects[s].value.set(n.block.x,n.block.z,1/n.block.size,0),this.markDirty()}dispose(){if(!this.closed){this.closed=!0,this.cancel(),this.ready&&(this.ready.texture.dispose(),dr(this.ready.image));for(const t of this.residents)t&&this.evict(t)}}async list(t){this.listing=!0;try{const e=new URL(this.index,document.baseURI),n=await fetch(e);if(n.status===404){this.blocks=[];return}if(!n.ok)throw new Error("Could not load the ground blocks' list");const{block:s,tiles:r}=await n.json(),o=Number(s)>0?Number(s):204.8;this.blocks=(Array.isArray(r)?r:[]).flatMap(a=>{const l=/^(-?\d+)_(-?\d+)$/.exec(String(a)),c=new URL(`${a}.webp`,e);return c.search=e.search,l?[{x:Number(l[2])*o,z:Number(l[1])*o,size:o,url:c.href,slot:-1,failures:0,retryAt:0}]:[]})}catch{this.listRetryAt=t+20}finally{this.listing=!1}}start(t,e){const n=new AbortController,s=this.load={block:t,controller:n};this.worker.run({kind:"detail",url:t.url,raw:!0},()=>my(t.url,n.signal),n.signal).then(r=>{if(this.load!==s||this.closed){dr(r);return}this.load=void 0,t.failures=0;const o=new Le(r);o.flipY=!("close"in r),o.colorSpace=yi,o.generateMipmaps=!0,o.minFilter=In,o.magFilter=Ue,o.needsUpdate=!0,o.onUpdate=()=>dr(r),this.ready={block:t,texture:o,image:r},this.markDirty()},()=>{this.load===s&&(this.load=void 0,t.failures++,t.retryAt=e+Math.min(30,2**t.failures))})}cancel(){const t=this.load;this.load=void 0,t==null||t.controller.abort()}evict(t){const e=t.block.slot;this.surface.maps[e].value=this.surface.fallback,this.surface.rects[e].value.w=0,this.residents[e]=void 0,t.block.slot=-1,t.texture.dispose(),dr(t.image),this.markDirty()}}const Vf=[[-.375,-.125],[.125,-.375],[.375,.125],[-.125,.375]],gy=4e3,xy=12e3;class vy{constructor(t,e){k(this,"size",new Rt);k(this,"screen",new Cr);k(this,"screenCamera",new Yo);k(this,"blend",new tn({depthTest:!1,depthWrite:!1,toneMapped:!1,uniforms:{previous:{value:null},currentFrame:{value:null},weight:{value:1}},vertexShader:`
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
    `}));k(this,"quad",new ee(new Zn(2,2),this.blend));k(this,"history");k(this,"sample");k(this,"capture");this.renderer=t,this.onFinish=e,this.quad.frustumCulled=!1,this.screen.add(this.quad)}get pending(){return!!this.capture&&!this.capture.encoding}start(){return this.capture?Promise.reject(new Error("An antialiased photo is already being captured.")):new Promise((t,e)=>{const n=this.capture={resolve:t,reject:e,deadline:performance.now()+xy,samples:0,bestSamples:0,encoding:!1};this.armTimeout(n)})}draw(t,e,n){var a,l;const s=this.capture;if(!s||s.encoding)return!1;this.renderer.getDrawingBufferSize(this.size);const{x:r,y:o}=this.size;(((a=this.history)==null?void 0:a.image.width)!==r||((l=this.history)==null?void 0:l.image.height)!==o)&&(this.releaseTextures(),this.history=new gu(r,o),this.sample=new gu(r,o),this.blend.uniforms.previous.value=this.history,this.blend.uniforms.currentFrame.value=this.sample,n=!0),n&&(s.samples=0);try{return this.drawSample(t,e,s.samples),s.samples++,s.samples===Vf.length?this.encode(s):(this.renderer.copyFramebufferToTexture(this.history),s.samples>s.bestSamples&&(s.bestSamples=s.samples,this.armTimeout(s))),!0}catch{return this.cancel("The browser could not capture an antialiased photo."),!1}}drawSample(t,e,n){const[s,r]=Vf[n],o=e.projectionMatrix.elements,a=o[8],l=o[9];o[8]+=2*s/this.size.x,o[9]+=2*r/this.size.y,e.projectionMatrixInverse.copy(e.projectionMatrix).invert();const c=this.renderer.shadowMap.autoUpdate;n>0&&(this.renderer.shadowMap.autoUpdate=!1);try{this.renderer.render(t,e)}finally{o[8]=a,o[9]=l,e.projectionMatrixInverse.copy(e.projectionMatrix).invert(),this.renderer.shadowMap.autoUpdate=c}n>0&&(this.renderer.copyFramebufferToTexture(this.sample),this.blend.uniforms.weight.value=1/(n+1),this.renderer.render(this.screen,this.screenCamera))}encode(t){t.encoding=!0,this.armTimeout(t),this.releaseTextures(),this.onFinish(),this.renderer.domElement.toBlob(e=>{this.finish(t)&&(e?t.resolve(e):t.reject(new Error("The browser did not write the antialiased PNG.")))},"image/png")}armTimeout(t){window.clearTimeout(t.timeout);const e=Math.min(gy,Math.max(0,t.deadline-performance.now())),n=t.encoding?"The browser did not finish writing the antialiased PNG.":"The view did not stay still long enough to save an antialiased photo.";t.timeout=window.setTimeout(()=>this.cancel(n),e)}cancel(t){const e=this.capture;!e||!this.finish(e)||e.reject(new Error(t))}finish(t){return this.capture!==t?!1:(window.clearTimeout(t.timeout),this.capture=void 0,t.encoding||(this.releaseTextures(),this.onFinish()),!0)}releaseTextures(){var t,e;(t=this.history)==null||t.dispose(),(e=this.sample)==null||e.dispose(),this.history=this.sample=void 0,this.blend.uniforms.previous.value=null,this.blend.uniforms.currentFrame.value=null}dispose(){this.cancel("The Inverloch view was closed before saving the photo."),this.quad.geometry.dispose(),this.blend.dispose()}}const th="inverloch-driving-aa",Yf=[[-.25,-.25],[.25,.25],[-.25,.25],[.25,-.25]],Xf=2560*1080;function yy(i){try{localStorage.setItem(th,i)}catch{}const t=new URL(window.location.href);if(t.searchParams.has("invAA")){t.searchParams.set("invAA",i);try{history.replaceState(history.state,"",t)}catch{}}}function wy(){const i=new URLSearchParams(window.location.search).get("invAA");try{return(i==="temporal"||i==="msaa")&&localStorage.setItem(th,i),(i==="temporal"||i==="msaa"?i:localStorage.getItem(th))==="temporal"}catch{return i==="temporal"}}const Sy=`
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
`;class Kf{constructor(t){k(this,"gl");k(this,"scene",new Cr);k(this,"screenCamera",new Yo);k(this,"size",new Rt);k(this,"previousMatrix",new $t);k(this,"inverseMatrix",new $t);k(this,"previousPosition",new X);k(this,"previousOrientation",new Pn);k(this,"material",new tn({depthWrite:!1,depthTest:!1,toneMapped:!1,uniforms:{currentColor:{value:null},previousColor:{value:null},currentDepth:{value:null},previousDepth:{value:null},pixelSize:{value:new Rt},previousRange:{value:new Rt},clipToPrevious:{value:new $t}},vertexShader:"varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:Sy}));k(this,"quad",new ee(new Zn(2,2),this.material));k(this,"targets");k(this,"current",0);k(this,"sequence",0);k(this,"last",-1/0);k(this,"unsupported",!1);this.renderer=t,this.gl=t.getContext(),this.quad.frustumCulled=!1,this.scene.add(this.quad)}get usingFallback(){const{width:t,height:e}=this.renderer.domElement;return this.unsupported||!t||!e||t*e>Xf}invalidate(){this.last=-1/0}target(t,e){const n=new hs(t,e,is);return n.format=vi,new Un(t,e,{depthTexture:n,stencilBuffer:!0,minFilter:Ue,magFilter:Ue})}copyCanvas(t,e){const n=this.gl;this.renderer.setRenderTarget(t);try{n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.blitFramebuffer(0,0,t.width,t.height,0,0,t.width,t.height,e,n.NEAREST)}finally{this.renderer.setRenderTarget(null)}}releaseTargets(){if(this.targets){this.targets.forEach(r=>r.dispose()),this.targets=void 0;const{currentColor:t,previousColor:e,currentDepth:n,previousDepth:s}=this.material.uniforms;t.value=e.value=n.value=s.value=null}this.invalidate()}draw(t,e,n){var m;if(this.unsupported)return!1;const{x:s,y:r}=this.renderer.getDrawingBufferSize(this.size);if(s*r>Xf||!s||!r)return this.releaseTargets(),!1;const o=this.gl;if((((m=this.targets)==null?void 0:m[0].width)!==s||this.targets[0].height!==r)&&(this.releaseTargets(),this.targets=[this.target(s,r),this.target(s,r)],this.copyCanvas(this.targets[0],o.DEPTH_BUFFER_BIT),o.getError()!==o.NO_ERROR))return this.unsupported=!0,this.releaseTargets(),!1;const a=this.targets[this.current],l=this.targets[1-this.current],c=n-this.last<160&&this.previousPosition.distanceToSquared(e.position)<100&&Math.abs(this.previousOrientation.dot(e.quaternion))>.985,[h,u]=c?Yf[this.sequence++%Yf.length]:[0,0],d=e.projectionMatrix.elements,f=d[8],p=d[9],M=this.material.uniforms;try{d[8]+=2*h/s,d[9]+=2*u/r,e.projectionMatrixInverse.copy(e.projectionMatrix).invert(),this.renderer.render(t,e),this.copyCanvas(a,o.COLOR_BUFFER_BIT|o.DEPTH_BUFFER_BIT),this.inverseMatrix.multiplyMatrices(e.matrixWorld,e.projectionMatrixInverse),M.clipToPrevious.value.multiplyMatrices(this.previousMatrix,this.inverseMatrix),this.previousMatrix.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse)}finally{d[8]=f,d[9]=p,e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}return c&&(M.currentColor.value=a.texture,M.currentDepth.value=a.depthTexture,M.previousColor.value=l.texture,M.previousDepth.value=l.depthTexture,M.pixelSize.value.set(1/s,1/r),this.renderer.render(this.scene,this.screenCamera),this.copyCanvas(a,o.COLOR_BUFFER_BIT)),M.previousRange.value.set(e.near,e.far),this.previousPosition.copy(e.position),this.previousOrientation.copy(e.quaternion),this.last=n,this.current=1-this.current,!0}dispose(){this.releaseTargets(),this.material.dispose(),this.quad.geometry.dispose()}}function es(i,t,e,n,s,r,o,a,l,c){const h=new rc(1,0),u=h.getAttribute("position"),d=[];for(let f=0;f<u.count;f++){const p=u.getX(f),M=u.getY(f),m=u.getZ(f),g=Math.sin(p*12.9898+M*78.233+m*37.719+a*4.1)*43758.5453,v=.8+(g-Math.floor(g))*.42;d.push([t+p*s*v,e+M*r*(M<0?.75:v),n+m*o*v])}for(let f=0;f<d.length;f+=3){const[p,M,m]=[d[f],d[f+1],d[f+2]],g=ie.clamp(((p[1]+M[1]+m[1])/3-(e-r))/(2*r),0,1);i.tri(p[0],p[1],p[2],M[0],M[1],M[2],m[0],m[1],m[2],qs(l,c,g))}h.dispose()}function ws(i){const t=i.build();return t.deleteAttribute("glow"),t}function _y(){const i=[];let t;for(const e of[0,1]){t=new ae;const n=Zf(e);t.cyl(0,0,0,n.trunk[0],n.trunk[1],n.trunk[2],4,n.bark);for(const[s,r,o,,l]of n.crowns)Pi(t,[0,n.trunk[2]*.92,0],[s*.85,r-l*.35,o*.85],n.trunk[1]*.9,n.trunk[1]*.35,n.bark,n.bark);for(const[s,r,o,a,l,c,h]of n.crowns)es(t,s,r,o,a,l,c,n.seed+h,n.low,n.high);i.push(ws(t))}return t=new ae,t.cyl(0,0,0,.055,.04,.4,4,P(7297608)),es(t,0,.64,0,.46,.38,.46,4,P(3695150),P(9091170)),i.push(ws(t)),t=new ae,t.cyl(0,0,0,.035,.03,.16,4,P(5916728)),t.cyl(0,.12,0,.23,.11,.42,6,P(2506539)),t.cyl(0,.5,0,.15,0,.5,6,P(4020796)),i.push(ws(t)),i}function Qf(i){const t=[],e=i?5:6;let n;for(const s of[0,1]){n=new ae;const r=Zf(s);if(!i){n.cyl(0,0,0,r.trunk[0],r.trunk[1],r.trunk[2],3,r.bark);for(const[o,a,l,,c]of r.crowns)Pi(n,[0,r.trunk[2]*.92,0],[o*.85,a-c*.35,l*.85],r.trunk[1]*.9,r.trunk[1]*.35,r.bark,r.bark)}for(const[o,a,l,c,h,u]of r.crowns)n.blob(o,a,l,c*.95,h*.95,u*.95,e,2,r.low,r.high);t.push(ws(n))}return n=new ae,i||n.cyl(0,0,0,.055,.04,.4,3,P(7297608)),n.blob(0,.64,0,.46,.38,.46,e,2,P(3695150),P(9091170)),t.push(ws(n)),n=new ae,i?n.cyl(0,.15,0,.23,0,.85,e,P(4020796)):(n.cyl(0,.12,0,.23,.11,.42,4,P(2506539)),n.cyl(0,.5,0,.15,0,.5,5,P(4020796))),t.push(ws(n)),t}function Pi(i,t,e,n,s,r,o){const a=new X(...t),l=new X(...e),c=l.clone().sub(a).normalize(),h=new X(c.z,0,-c.x);h.lengthSq()<1e-6&&h.set(1,0,0),h.normalize();const u=c.clone().cross(h),d=(f,p,M)=>{const m=M*2*Math.PI/5,g=f.clone().addScaledVector(h,p*Math.cos(m)).addScaledVector(u,p*Math.sin(m));return[g.x,g.y,g.z]};for(let f=0;f<5;f++)i.quad(...d(a,n,f),...d(a,n,f+1),...d(l,s,f+1),...d(l,s,f),f%3===0?r:o)}function Zf(i){const t=31+i*17;if(i===1){const r=[.2,.87,-.09],o=[-.225,.7,.1],a=[-.06,.8,.16];return{seed:t,bark:P(9537397),low:P(3887925),high:P(9349240),trunk:[.05,.03,.66],crowns:[[...r,.25,.15,.24,0],[...o,.2,.15,.215,1],[...a,.205,.13,.2,2]]}}const e=[.25,.62,-.1],n=[-.405,.41,.13],s=[.08,.4,.36];return{seed:t,bark:P(5326391),low:P(3098152),high:P(7507285),trunk:[.07,.04,.3],crowns:[[...e,.57,.39,.54,0],[...n,.45,.29,.45,1],[...s,.38,.27,.42,2]]}}function Ly(i,t){const e=new ae,n=t?1:-1,s=31+i*17+t*41;if(i===1){const r=P(9537397),o=P(13682093),a=P(3887925),l=P(9349240),c=[.025*n,.39,.015],h=[-.09*n,.67,-.025],u=[-.2*n,t?.91:.87,-.09],d=[.225*n,t?.61:.7,.1],f=[.06*n,.8,t?.2:.16];Pi(e,[0,-.015,0],c,.054,.037,r,o),Pi(e,[c[0],c[1]-.018,c[2]],h,.038,.023,r,o),Pi(e,[h[0],h[1]-.018,h[2]],u,.024,.007,r,o),Pi(e,[c[0],c[1]-.035,c[2]],d,.025,.007,r,o),Pi(e,[h[0],h[1]-.055,h[2]],f,.02,.006,r,o),es(e,...u,.25,.15,.24,s,a,l),es(e,...d,.2,.15,.215,s+1,a,l),es(e,...f,t?.17:.205,.13,.2,s+2,a,l)}else{const r=P(5326391),o=P(8681061),a=P(3098152),l=P(7507285),c=[-.04*n,.23,-.03],h=[-.25*n,t?.57:.62,-.1],u=[.405*n,t?.44:.41,.13],d=[-.08*n,.4,t?.34:.36];Pi(e,[0,-.015,0],c,.073,.042,r,o),Pi(e,[c[0],c[1]-.06,c[2]],h,.044,.01,r,o),Pi(e,[c[0],c[1]-.09,c[2]],u,.039,.009,r,o),Pi(e,[c[0],c[1]-.07,c[2]],d,.033,.009,r,o),es(e,...h,.57,.39,t?.45:.54,s,a,l),es(e,...u,.45,.29,.45,s+1,a,l),es(e,...d,.38,.27,.42,s+2,a,l)}return ws(e)}const Ty=32,eh=6,qf=48,Ey=64,Cy=32,by=4,Ay=30,fr=i=>Math.floor(i/Ty),Jf=(i,t)=>i*65536+t;class Dy{constructor(t,e,n){k(this,"cells",new Map);k(this,"meshes");k(this,"active",new Map);k(this,"previous",new X(1/0,1/0,1/0));k(this,"hidden",new $t().makeScale(0,0,0));k(this,"tint",new Pt);k(this,"range",0);this.roads=n,this.meshes=Array.from({length:4},(s,r)=>{const o=new je(Ly(r>>1,r&1),e,qf);return o.name=["roadside-scrub","roadside-gum"][r>>1],o.instanceMatrix.setUsage(ss),o.count=0,o.visible=!1,o.castShadow=!0,t.add(o),o})}consider(t,e,n,s,r,o){if(s>1)return;let a=Math.imul(Math.round(t*4),73244475)^Math.imul(Math.round(n*4),668265261)^s;a=Math.imul(a^a>>>16,73244475)>>>0;const l=Jf(fr(t),fr(n)),c=this.cells.get(l);if((c==null?void 0:c.length)===eh&&a>=c[eh-1].rank)return;const h=this.roads.nearest(t,n,Ay);if(!h||h.cls>3)return;r.instanceMatrix.setUsage(ss);const u={x:t,y:e,z:n,style:s*2,rank:a,fallback:r,slot:o};c?(c.push(u),c.sort((d,f)=>d.rank-f.rank),c.length>eh&&c.pop()):this.cells.set(l,[u])}setFallback(t,e){var s;const n=t.fallback.instanceMatrix;t.fallback.setMatrixAt(t.slot,e),((s=n.updateRanges[0])==null?void 0:s.count)!==n.array.length&&(n.updateRanges.length>=48?(n.clearUpdateRanges(),n.addUpdateRange(0,n.array.length)):n.addUpdateRange(t.slot*16,16)),n.needsUpdate=!0}show(t){if(t.length===this.active.size&&t.every(n=>this.active.has(n)))return;const e=new Set(t);for(const[n,s]of this.active)e.has(n)||(this.setFallback(n,s),this.active.delete(n));for(const n of this.meshes)n.count=0;for(const n of t){let s=this.active.get(n);s||(s=new $t,n.fallback.getMatrixAt(n.slot,s),this.active.set(n,s),this.setFallback(n,this.hidden));const r=this.meshes[n.style],o=r.count++;r.setMatrixAt(o,s),n.fallback.getColorAt(n.slot,this.tint),r.setColorAt(o,this.tint)}for(const n of this.meshes)n.visible=n.count>0,n.visible&&(n.instanceMatrix.needsUpdate=!0,n.instanceColor.needsUpdate=!0,n.computeBoundingSphere())}update(t,e,n){const s=e<=Cy?Math.min(Ey,n*.65):0;if(s===this.range&&this.previous.distanceToSquared(t)<by**2){let o=!0;for(const a of this.active.keys())if(!a.fallback.visible){o=!1;break}if(o)return}if(this.range=s,this.previous.copy(t),!s){this.show([]);return}const r=[];for(let o=fr(t.x-s);o<=fr(t.x+s);o++)for(let a=fr(t.z-s);a<=fr(t.z+s);a++)for(const l of this.cells.get(Jf(o,a))??[]){if(!l.fallback.visible)continue;const c=(t.x-l.x)**2+(t.y-l.y)**2+(t.z-l.z)**2;c<s**2&&r.push({tree:l,distance:c})}r.sort((o,a)=>o.distance-a.distance||o.tree.rank-a.tree.rank),this.show(r.slice(0,qf).map(({tree:o})=>o))}}function*$f(i,t,e,n=()=>!1,s){const r=new hn;r.name="trees";const o=[_y(),Qf(!1),Qf(!0)],a=[],l=new Ho({vertexColors:!0}),c=s&&e>.35?new Dy(r,l,s):void 0,h=650,u=new Map,d=i.trees,f=Pe(88);for(let _=0;_<d.length;_+=Ud){if(_/Ud%256===0&&(yield),e<1&&f()>e||n(d[_]/4,d[_+1]/4))continue;const w=`${d[_+2]>>8}:${Math.floor(d[_]/4/h)}:${Math.floor(d[_+1]/4/h)}`;let S=u.get(w);S||u.set(w,S=[]),S.push(_)}const p=new $t,M=new Pn,m=new X,g=new X,v=new X(0,1,0),x=new Pt;let y=0;const anFar=[];for(const[_,L]of u){const w=Number(_.split(":")[0]),S=o.map((T,E)=>{const C=new je(T[w],l,E?0:L.length);return C.name=["tree-near","tree-mid","tree-far"][E],C});for(let T=0;T<L.length;T++){T%64===0&&(yield);const E=L[T],C=d[E]/4,N=d[E+1]/4,R=(d[E+2]&255)/10,A=Pe(E*2654435761+11);g.set(C,t.yAt(C,N)-.15,N),M.setFromAxisAngle(v,A()*Math.PI*2);const U=.85+A()*.35;m.set(R*U,R,R*(.85+A()*.35)),p.compose(g,M,m);const z=.8+A()*.34;x.setRGB(z*(.94+A()*.14),z,z*(.9+A()*.12));S[0].setMatrixAt(T,p),S[0].setColorAt(T,x);c==null||c.consider(C,g.y,N,w,S[0],T)}/*anTreesOnce1*/for(const G of[S[1],S[2]])G.count=L.length,G.instanceMatrix=S[0].instanceMatrix,G.instanceColor=S[0].instanceColor;a.push(new uf(S.map(T=>[T]),r)),anFar.push([_,a[a.length-1],S[2]]),y+=L.length}const anTree=new anTrees(r,anFar);return{group:r,count:y,settle(){c&&(c.show([]),c.previous.set(1/0,1/0,1/0))},dispose(){r.removeFromParent();const _=new Set(o.flat());r.traverse(L=>{L instanceof je&&(_.add(L.geometry),L.dispose())});for(const L of _)L.dispose();l.dispose()},updateLod(_,L,w){for(const S of a)S.update(_,L,w);anTree.update();c==null||c.update(_,L,w[0])}}}function Ny(...i){const t=$f(...i);let e=t.next();for(;!e.done;)e=t.next();return e.value}async function Ry(i,...t){const e=$f(...t);for(;!i.aborted;){const n=performance.now()+(globalThis.anPlant?.()||3);let s=e.next();for(;!s.done&&performance.now()<n;)s=e.next();if(s.done)return s.value;await new Promise(r=>requestAnimationFrame(()=>r()))}return null}function Iy(i){return new Promise(t=>{const e=()=>{cancelAnimationFrame(n),i.removeEventListener("abort",e),t()},n=requestAnimationFrame(e);i.addEventListener("abort",e,{once:!0})})}async function Py(i,t,e,n){if(!(n.aborted||!i.extensions.has("KHR_parallel_shader_compile")))return e0(i,t0(i,t,48),t,e,n,1,4)}function nh(i){var n,s;const t=i,e=t.geometry;return[i.type,!!t.isInstancedMesh,!!t.instanceColor,!!t.morphTexture,(n=e==null?void 0:e.attributes.color)==null?void 0:n.itemSize,!!(e!=null&&e.attributes.tangent),!!(e!=null&&e.attributes.normal),(s=e==null?void 0:e.morphAttributes.position)==null?void 0:s.length].join(":")}function t0(i,t,e){const n=i.renderLists.get(t,0),s=new Set,r=[];for(const o of[...n.opaque,...n.transmissive,...n.transparent]){const{object:a,material:l}=o,c=i.properties.get(l).currentProgram;if(!c)continue;const h=c.id+":"+nh(a);if(!s.has(h)&&(s.add(h),r.push({object:a,material:l}),r.length>=e))break}return r}function Uy(i){var e;const t=new Map;for(const{object:n,material:s}of i){const r=n,o=s;if(!r.castShadow||r.customDepthMaterial||!o.visible||o.transparent||o.wireframe||o.alphaMap||o.alphaTest||o.alphaToCoverage||o.displacementMap||o.clipShadows||o.map instanceof Op)continue;const a=o.shadowSide??(o.side===be?be:o.side===ii?ln:ii),l=[nh(n),(e=o.map)==null?void 0:e.channel,a].join(":");t.has(l)||t.set(l,{object:n,material:new Du({map:o.map??null,side:a})})}return Array.from(t.values())}async function Oy(i,t,e,n,s,r){if(s.aborted||!i.extensions.has("KHR_parallel_shader_compile"))return;const o=n.clone();o.updateMatrixWorld();const a=new Hs().setFromProjectionMatrix(new $t().multiplyMatrices(o.projectionMatrix,o.matrixWorldInverse)),l=t0(i,e,64),c=new Set;t.updateMatrixWorld(!0),t.traverseVisible(d=>{const f=d;if(!(!f.material||!f.layers.test(o.layers)||f.frustumCulled&&!f.intersectsFrustum(a)))for(const p of Array.isArray(f.material)?f.material:[f.material]){const M=p.id+":"+nh(d);c.has(M)||(c.add(M),l.push({object:d,material:p}))}});const h=r&&i.shadowMap.type===Ls?Uy(l):[],u=await e0(i,[...h.map(d=>({...d,depth:"later"})),...h.map(d=>({...d,depth:"first"})),...l],t,o,s,8,16,h.length?r:void 0);for(const d of h)d.material.dispose();return u}async function e0(i,t,e,n,s,r,o,a){var v;if(!t.length)return;const l=x=>i.properties.get(x),c=new Cr,h=new Fu;h.castShadow=!0,c.add(h,new Ru),c.environment=e.environment,c.fog=e.fog;const u=new Cr,d=new mm(0,0);d.castShadow=!0,u.add(d);const f=a&&new Un(1,1),p=[],M=new Set,m=new Set,g=()=>{s.removeEventListener("abort",g);for(const x of p.splice(0))x.dispose()};s.addEventListener("abort",g,{once:!0});try{let x=0;const y=performance.now()+2500;for(;!s.aborted&&(x<t.length||M.size)&&(await Iy(s),!(s.aborted||performance.now()>y||i.getContext().isContextLost()));){const _=performance.now()+3;for(let L=0;L<r&&x<t.length&&M.size<o;L++){const{object:w,material:S,depth:T}=t[x++],C=(S instanceof tn?Object.assign(Object.create(S),{uniforms:{}}):S).clone();if(C instanceof tn&&S instanceof tn)for(const[A,U]of Object.entries(S.uniforms))C.uniforms[A]={...U};C.onBeforeCompile=S.onBeforeCompile,C.customProgramCacheKey=()=>S.customProgramCacheKey(),p.push(C);const N=Object.assign(Object.create(w),{children:[],material:C}),R=i.shadowMap.enabled;try{if(i.shadowMap.enabled=!0,T&&a&&f){const A=i.getRenderTarget(),U=i.getActiveCubeFace(),z=i.getActiveMipmapLevel();try{i.setRenderTarget(f),i.compile(N,a,T==="first"?u:c)}finally{i.setRenderTarget(A,U,z)}}else i.compile(N,n,c)}finally{i.shadowMap.enabled=R}for(const A of((v=l(C).programs)==null?void 0:v.values())??[])m.has(A)||M.add(A);if(performance.now()>=_)break}for(const L of M)if(L.isReady()&&(L.getUniforms(),L.getAttributes(),M.delete(L),m.add(L),r===1||performance.now()>=_))break}if(!s.aborted)return g}catch{}finally{f==null||f.dispose()}g()}const zy=`
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,Fy=`
uniform sampler2D tField;   // r = sea bed / ground height (m), g = open-ocean exposure
uniform vec2 uSize;
uniform vec2 uOff;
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
  vec2 uv = (vW.xz - uOff + uSize * 0.5) / uSize;
  vec2 field = texture2D(tField, uv).rg;
  float depth = uTide - field.r;
  if (depth < -0.03) discard;
  float expo = field.g;
  vec2 p = vW.xz;
  float pix = max(fwidth(p.x), fwidth(p.y));

  float chop = mix(0.6, 1.2, expo) + 0.32 * smoothstep(2.2, 4.2, depth) * (1.0 - expo);  // (and rougher where the tide runs hard, in the channels)
  #ifdef LAGOON
  #ifdef INLET_FULL
  chop = 0.20 + 0.34 * smoothstep(0.30, 0.66, wNoise(p * 0.03 + uTime * 0.03));  // (sheltered: still, with the wind crossing it in patches)
  #else
  chop = 0.36;
  #endif
  #endif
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
  #ifdef LAGOON
  // weak tea over the sand at its edge, olive from a stride out, nearly slate where it's deep
  col = mix(mix(vec3(0.360, 0.310, 0.130), uShallow, smoothstep(0.0, 0.30, depth)), uDeep, smoothstep(0.34, 0.90, depth));
  #else
  // green up the inlet, over pale sand; blue out past the bar
  col *= mix(mix(vec3(0.96, 1.0, 0.88), vec3(0.72, 1.12, 0.68), k), vec3(1.0), expo);
  #endif
  float patches = wNoise(p * 0.004 + uTime * 0.01) * 0.5 + wNoise(p * 0.0011) * 0.5;
  col *= 0.93 + 0.14 * patches;
  #ifdef LAGOON
  float alpha = (0.16 + 0.84 * smoothstep(0.0, 0.24, depth)) * smoothstep(-0.03, 0.04, depth);  // (nothing shows through from a quarter of a metre down: the sea stands in the same hollow at high tide)
  #else
  float alpha = mix(0.17 + 0.79 * (1.0 - exp(-depth * 0.74)), 0.26 + 0.70 * (1.0 - exp(-depth * 1.15)), expo) * smoothstep(-0.03, 0.06, depth);
  #endif

  float fres = 0.03 + 0.97 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
  col = mix(col, uSky, fres * 0.7);
  alpha = max(alpha, fres * 0.75 * smoothstep(0.0, 0.2, depth));

  vec3 H = normalize(V + uSunDir);
  float ndh = max(dot(n, H), 0.0);
  #ifdef LAGOON
  col += uSunColor * (pow(ndh, 1500.0) * 0.45 + pow(ndh, 18.0) * 0.006);  // (a small bright glint: still water doesn't spread it)
  #else
  col += uSunColor * (pow(ndh, 140.0) * 0.75 + pow(ndh, 18.0) * 0.035);
  #endif

  #if defined(INLET_FULL) && !defined(LAGOON)
  // the light the ripples throw on the bottom, in the shallows close by
  if (pix < 0.09 && depth > 0.02 && depth < 1.5) {
    float ca = wNoise(p * 1.55 + vec2(uTime * 0.34, uTime * 0.21)), cb = wNoise(p * 1.8 + vec2(-uTime * 0.27, uTime * 0.30) + 7.0);
    float net = 1.0 - min(1.0, abs(ca - cb) * 5.0);
    float lit = net * net * smoothstep(0.02, 0.22, depth) * smoothstep(1.5, 0.35, depth) * (1.0 - smoothstep(0.035, 0.09, pix)) * (1.0 - fres);
    col += uSunColor * lit * 0.20;
    alpha = max(alpha, lit * 0.30);
  }
  #endif

  // surf: a few lines of white water rolling in over the open-coast shallows
  float breakup = wNoise(p * 0.05 + vec2(uTime * 0.05, 0.0));
  float phase = depth * 9.0 + uTime * 0.7 + breakup * 3.2;
  float crisp = 1.0 - smoothstep(0.7, 2.0, fwidth(phase));
  float zone = smoothstep(1.7, 0.5, depth) * smoothstep(0.03, 0.25, depth);
  float band = pow(max(sin(phase), 0.0), 9.0);
  float surf = mix(0.14, band, crisp) * zone * expo * expo * (0.3 + 0.7 * breakup);
  float lace = smoothstep(mix(0.05, 0.16, expo), 0.0, depth) * (0.35 + 0.65 * wNoise(p * 0.6 + uTime * 0.3)) * mix(0.26, 1.0, expo);
  float foam = clamp(max(surf, lace) * uFoam, 0.0, 1.0);
  col = mix(col, vec3(0.97, 0.98, 0.98) * (0.35 + 0.65 * uFoam), foam);
  alpha = max(alpha, foam * 0.92);

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function ky(i,t,e){const n=i.w*i.h,s=new Uint16Array(n*2);for(let p=0;p<n;p++)s[p*2]=eu.toHalfFloat(i.raw[p]),s[p*2+1]=eu.toHalfFloat(i.exposure[p]);const r=new Gs(s,i.w,i.h,Bi,Hn);r.minFilter=r.magFilter=Ue,r.wrapS=r.wrapT=si,r.needsUpdate=!0;const o={tField:{value:r},uSize:{value:new Rt(i.sizeX,i.sizeZ)},uOff:{value:new Rt(i.anOx,i.anOz)},uTide:t,uTime:{value:0},uSunDir:{value:new X(.4,.8,.3).normalize()},uSunColor:{value:new Pt(16773848)},uShallow:{value:new Pt(7129789)},uDeep:{value:new Pt(937848)},uSky:{value:new Pt(12573938)},uFoam:{value:1}};e&&(o.uInletRain=e);const a=new tn({uniforms:o,vertexShader:zy,fragmentShader:Fy,transparent:!0,depthWrite:!1,defines:{...e?{RAIN_RIPPLES:1}:{},...i.anFull?{INLET_FULL:1}:{}}}),l=new Zn(i.xMax-i.xMin,i.zMax-i.zMin);l.rotateX(-Math.PI/2);const c=new ee(l,a);c.position.set((i.xMin+i.xMax)/2,t.value*En,(i.zMin+i.zMax)/2),c.renderOrder=2,c.name="water";/*anInlet1*/const anG=new ze;anG.setAttribute("position",new Te([-1003,0,338,-1026,0,327,-1041,0,326,-1094,0,344,-1109,0,356,-1163,0,426,-1167,0,401,-1175,0,394,-1191,0,396,-1201,0,411,-1214,0,460,-1231,0,463,-1261,0,452,-1279,0,463,-1299,0,510,-1322,0,530,-1341,0,556,-1362,0,595,-1366,0,621,-1358,0,631,-1336,0,630,-1329,0,636,-1321,0,669,-1312,0,683,-1293,0,684,-1263,0,661,-1250,0,643,-1246,0,621,-1219,0,617,-1184,0,598,-1146,0,591,-1092,0,540,-1083,0,524,-1088,0,497,-1084,0,452,-1069,0,432,-1058,0,402,-1008,0,378,-998,0,369,-995,0,350],3)),anG.setIndex([24,23,22,25,24,22,25,22,21,26,25,21,27,26,21,20,19,18,20,18,17,20,17,16,13,12,11,14,13,11,9,8,7,9,7,6,9,6,5,10,9,5,0,39,38,1,0,38,1,38,37,1,37,36,2,1,36,3,2,36,4,3,36,5,4,36,5,36,35,5,35,34,5,34,33,10,5,33,33,32,31,10,33,31,10,31,30,10,30,29,10,29,28,10,28,27,10,27,21,20,16,15,20,15,14,20,14,11,11,10,21,21,20,11]);const anL=new ee(anG,new tn({uniforms:{...o,uTide:{value:.86},uShallow:{value:new Pt(0x64714e)},uDeep:{value:new Pt(0x3c4d44)}},vertexShader:zy,fragmentShader:Fy,transparent:!0,depthWrite:!1,side:be,forceSinglePass:!0,defines:{LAGOON:1,...i.anFull?{INLET_FULL:1}:{}}}));anL.renderOrder=3,anL.name="water-lagoon",anL.position.set(-c.position.x,0,-c.position.z),c.add(anL);const h=new ee(new ze,new Tn({color:1929103,transparent:!0,opacity:.8,side:be,forceSinglePass:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));h.renderOrder=1,h.name="water-edge";const u=[];for(let p=0;p<i.nx;p++)u.push([i.xMin+p*i.dx,i.zMin]);for(let p=1;p<i.nz;p++)u.push([i.xMax,i.zMin+p*i.dz]);for(let p=i.nx-2;p>=0;p--)u.push([i.xMin+p*i.dx,i.zMax]);for(let p=i.nz-2;p>=1;p--)u.push([i.xMin,i.zMin+p*i.dz]);const d=u.map(([p,M])=>i.yAt(p,M)),f=p=>{t.value=p;const M=p*En;c.position.y=M;anL.position.y=.86*En-M,anL.visible=anL.position.y>.02;const m=[],g=u.length;for(let x=0;x<g;x++){const y=(x+1)%g,_=d[x],L=d[y];if(_>=M&&L>=M)continue;const[w,S]=u[x],[T,E]=u[y],C=Math.min(_,M),N=Math.min(L,M);m.push(w,M,S,T,M,E,T,N,E,w,M,S,T,N,E,w,C,S)}h.geometry.dispose();const v=new ze;v.setAttribute("position",new Te(m,3)),h.geometry=v};return f(t.value),{mesh:c,skirt:h,uniforms:o,setTide:f}}const By="detail-abeckett-ultra-v1.json",ih=-38.63351,n0=145.72774,Gy=111320*Math.cos(ih*Math.PI/180);class jy{constructor(t,e,n,s,r){k(this,"group");k(this,"daylight",{value:1});k(this,"request");k(this,"retryAt",0);k(this,"origin");k(this,"sx");k(this,"sz");this.scene=t,this.manifest=e,this.ground=s,this.redraw=r,this.origin=n(ih,n0);const o=n(ih-100/110540,n0+100/Gy);this.sx=(o[0]-this.origin[0])/100,this.sz=(o[1]-this.origin[1])/100}update(t,e){this.daylight.value=Math.min(1,.08+e*.3);const n=this.origin[0]+22*this.sx,s=this.origin[1]+37*this.sz,r=Math.hypot(t.x-n,t.y-this.ground(n,s),t.z-s);if(this.group)this.group.visible=r<(this.group.visible?155:130);else if(r>220&&this.request)this.request.abort(),this.request=void 0;else if(r<155&&!this.request&&performance.now()>=this.retryAt){const o=this.request=new AbortController;this.load(o)}}async load(t){try{const e=new URL(By,new URL(this.manifest,document.baseURI)),n=await fetch(e,{signal:t.signal});if(!n.ok)throw new Error(String(n.status));const s=await n.json();if(t.signal.aborted)return;const r=this.build(s);this.group=r,this.scene.add(r),this.redraw()}catch{t.signal.aborted||(this.retryAt=performance.now()+3e4)}finally{this.request===t&&(this.request=void 0)}}build(t){const e=new ae,n=new ae,s=new ae,r=P(6842465),o=P(10196618),a=P(3883588),l=P(12039851),c=P(16777215);for(const[d,f,p,M,m,g,v]of t.fronts){const x=Math.hypot(p-d,M-f),y=Math.atan2(m,g);e.frame(d,0,f,y),n.frame(d,0,f,y);const _=E=>3.15+(v?.24*(1-E/3.2):0);for(const E of[.32,1.58,2.97]){const C=_(E);e.box(.05,C-.09,E-.045,x-.05,C,E+.045,r)}const L=Math.max(2,Math.round(x/1.25));for(let E=0;E<=L;E++){const C=.095+E*(x-.19)/L;e.quad(C,_(.22)-.06,.22,C,_(3.05)-.06,3.05,C+.07,_(3.05)-.06,3.05,C+.07,_(.22)-.06,.22,o)}e.box(.055,3.045,3.14,x-.055,3.105,3.3,r);const w=x-1.7,S=Math.max(2,Math.round((x-1.4)/2.1)),T=v?.22:.34;for(let E=0;E<S;E++){const C=.18+w*E/S+.055,N=.18+w*(E+1)/S-.055;n.quad(C,.57,T,N,.57,T,N,2.72,T,C,2.72,T,c),e.box(C-.035,.51,T-.045,N+.035,.56,T+.04,a),e.box(C-.035,2.25,T-.025,N+.035,2.28,T+.02,l)}e.box(x-1.17,.93,T+.05,x-1.135,1.35,T+.085,l),e.box(x-1.28,.13,.15,x-.2,.17,.42,o)}for(const[d,f,p,M]of t.trees){const m=Pe(M+431),g=[5466952,7701590,8819806,6781777].map(P);s.frame(d,0,f);for(let v=0;v<90;v++){const x=m()*Math.PI*2,y=(1.05+m()*2.25)*p,_=y*Math.sin(x),L=y*Math.cos(x),w=(6.55+1.6*m()-.35*y)*p,S=(.11+.22*m())*p,T=(.16+.28*m())*p,E=g[v%4];s.tri(_-S,w+T,L,_+S,w+.42*T,L+.1,_,w-T,L+.18,E)}}const h=new hn;h.name="A'Beckett Street close detail";const u=(d,f,p)=>{const M=d.build(),m=M.getAttribute("position");for(let v=0;v<m.count;v++){const x=this.origin[0]+m.getX(v)*this.sx,y=this.origin[1]+m.getZ(v)*this.sz;m.setXYZ(v,x,this.ground(x,y)+.08+m.getY(v),y)}M.deleteAttribute("glow"),M.computeBoundingSphere();const g=new ee(M,f);g.castShadow=p,g.receiveShadow=p,h.add(g)};return u(e,new qn({vertexColors:!0,roughness:.73,metalness:.1,side:be}),!0),u(s,new Ho({vertexColors:!0,side:be}),!0),u(n,new tn({uniforms:{daylight:this.daylight},transparent:!0,depthWrite:!1,vertexShader:`varying vec3 world, facing;
        void main(){vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;facing=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`varying vec3 world, facing; uniform float daylight;
        void main(){vec3 eye=normalize(cameraPosition-world),n=normalize(facing),r=reflect(-eye,n);
          float sky=smoothstep(-.09,.27,r.y),f=pow(1.-clamp(dot(eye,n),0.,1.),3.);
          gl_FragColor=vec4(daylight*mix(vec3(.13,.18,.15),vec3(.54,.68,.78),sky),.045+.19*f+.085*sky);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}),!1),h}dispose(){var t;(t=this.request)==null||t.abort()}}const i0=-.9,s0=1.3,r0=.2,pr={x:260,z:150,dist:3900,polar:55,azimuth:16},o0={ultra:{step:1,trees:1,shadow:4096,pixelRatio:2},high:{step:1,trees:1,shadow:2048,pixelRatio:2},medium:{step:2,trees:.6,shadow:1024,pixelRatio:1.3},low:{step:2,trees:.35,shadow:0,pixelRatio:1}},Hy={ultra:{cars:[200,400,1100],trees:[260,770,4e3]},high:{cars:[170,340,1050],trees:[235,710,3800]},medium:{cars:[90,270,820],trees:[160,530,2850]},low:{cars:[85,190,600],trees:[100,380,2200]}},a0=new WeakSet,sh=new Map;(c0=Oe.prototype).__freesArrays??(c0.__freesArrays=(()=>{const i=Oe.prototype.onAfterRender;return Oe.prototype.onAfterRender=function(t,e,n,s,r,o){i.call(this,t,e,n,s,r,o);const a=s;if(!(!a||!a.isBufferGeometry||a0.has(a)||a.userData.keepArrays)){a0.add(a),a.boundingSphere||a.computeBoundingSphere(),a.boundingBox||a.computeBoundingBox();for(const l of[...Object.values(a.attributes),a.index]){const c=l;if(!c||!c.isBufferAttribute||c.isInstancedBufferAttribute||c.usage!==Ih||c.array.length<192)continue;const h=c.array.constructor;sh.has(h)||sh.set(h,new h(0)),c.array=sh.get(h),c.data&&(c.data.array=c.array)}}},!0})());const Wy=()=>new Promise(i=>requestAnimationFrame(()=>i()));/*anPack1*/class anTight extends Ie{constructor(array){super(array,4,!0);this.itemSize=3;this.isInterleavedBufferAttribute=!0;this.offset=0;this.data=new Ie(array,4,!0);this.data.stride=4;this.top=array instanceof Int8Array?127:65535}
getX(i){return this.data.array[i*4]/this.top}getY(i){return this.data.array[i*4+1]/this.top}getZ(i){return this.data.array[i*4+2]/this.top}}
function anPack(g){if(g.userData.keepArrays)return g;for(const name of["normal","color"]){const a=g.attributes[name],F=a?.array;if(!(F instanceof Float32Array)||a.itemSize!==3||a.isInterleavedBufferAttribute||a.count<300)continue;
const n=a.count,up=name==="normal",O=up?new Int8Array(n*4):new Uint16Array(n*4),top=up?127:65535,low=up?-1.001:0,high=up?1.001:1;let ok=!0;for(let i=0,j=0;i<F.length;i+=3,j+=4){const x=F[i],y=F[i+1],z=F[i+2];if(!(x>=low&&x<=high&&y>=low&&y<=high&&z>=low&&z<=high)){ok=!1;break}O[j]=Math.round(x*top);O[j+1]=Math.round(y*top);O[j+2]=Math.round(z*top)}
ok&&g.setAttribute(name,new anTight(O))}return g}
/*anCast1*/function anCast(d,hf){const g=d.geometry,P=g?.attributes.position,I=g?.index?.array,A=P?.array;if(!d.castShadow||!A?.length||P.itemSize!==3||P.isInterleavedBufferAttribute||g.userData.keepArrays||g.groups.length||g.drawRange.count!==1/0)return;const n=(I?I.length:P.count)/3|0;if(n<60)return;
const all=Object.values(g.attributes);if(all.some(a=>!a.array||a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute))return;const M=d.matrix.elements,k=Math.hypot(M[0],M[1],M[2])||1,V=P.count,up=new Int32Array(V),find=v=>{while(up[v]!==v)v=up[v]=up[up[v]];return v};
let size=1024;while(size<V*2)size*=2;const table=new Int32Array(size).fill(-1),key=new Int32Array(V*3);for(let v=0;v<V;v++){up[v]=v;const x=key[v*3]=Math.round(A[v*3]*500),y=key[v*3+1]=Math.round(A[v*3+1]*500),z=key[v*3+2]=Math.round(A[v*3+2]*500);let h=(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))>>>0;h=(h^h>>>15)&size-1;
for(;;){const w=table[h];if(w<0){table[h]=v;break}if(key[w*3]===x&&key[w*3+1]===y&&key[w*3+2]===z){up[v]=w;break}h=h+1&size-1}}
const at=(t,c)=>I?I[t*3+c]:t*3+c;for(let t=0;t<n;t++){const a=find(at(t,0)),b=find(at(t,1));a!==b&&(up[b]=a);const c=find(at(t,2)),e=find(a);c!==e&&(up[c]=e)}
const box=new Float32Array(V*6),area=new Float32Array(V);for(let v=0;v<V;v++)for(let c=0;c<3;c++)box[v*6+c]=1/0,box[v*6+3+c]=-1/0;
for(let t=0;t<n;t++){const a=at(t,0)*3,b=at(t,1)*3,c=at(t,2)*3,r=find(at(t,0)),x=A[b]-A[a],y=A[b+1]-A[a+1],z=A[b+2]-A[a+2],u=A[c]-A[a],v=A[c+1]-A[a+1],w=A[c+2]-A[a+2];area[r]+=Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)/2;for(const q of[a,b,c])for(let e=0;e<3;e++){const f=A[q+e];f<box[r*6+e]&&(box[r*6+e]=f);f>box[r*6+3+e]&&(box[r*6+3+e]=f)}}
const small=v=>{const r=find(v),L=k*Math.hypot(box[r*6+3]-box[r*6],box[r*6+4]-box[r*6+1],box[r*6+5]-box[r*6+2]);return L<.7||area[r]*k*k/(4*L)<.05},still=hf&&M.every((v,i)=>v===(i%5?0:1)),low=v=>A[v*3+1]-hf.yAt(A[v*3],A[v*3+2])<.4,none=t=>{const a=at(t,0);return small(a)||still&&low(a)&&low(at(t,1))&&low(at(t,2))},off=new Uint8Array(n),T=new Uint32Array(n);let on=0;for(let t=0;t<n;t++)none(t)?off[t]=1:T[on++]=t;if(n-on<40||n-on<n*.05)return;if(!on){d.castShadow=!1;return}
let j=on;for(let t=0;t<n;t++)off[t]&&(T[j++]=t);if(I){const O=I.slice();for(let t=0;t<n;t++)for(let c=0;c<3;c++)I[t*3+c]=O[T[t]*3+c]}else for(const a of all){const s=a.itemSize*3,F=a.array,O=F.slice();for(let t=0;t<n;t++)for(let c=0,f=T[t]*s,o=t*s;c<s;c++)F[o+c]=O[f+c]}
g.userData.anCast=on*3;d.onBeforeShadow=anCastOn;d.onAfterShadow=anCastOff}
function anCastOn(r,o,c,s,g){g.drawRange.count=g.userData.anCast??1/0}function anCastOff(r,o,c,s,g){g.drawRange.count=1/0}
/*anBlocks1*//*anWide1*/function anLow(d){const g=d.geometry,P=g.attributes.position?.array,I=g.index?.array,n=P?(I?I.length:P.length/3)/3|0:0;if(!n||!(d.matrix.elements[5]>.99))return!1;
for(let t=0,s=Math.max(1,n/1500|0);t<n;t+=s){const a=(I?I[t*3]:t*3)*3,b=(I?I[t*3+1]:t*3+1)*3,c=(I?I[t*3+2]:t*3+2)*3,y=P[a+1],u=P[b+1]-y,v=P[c+1]-y;if(Math.max(u,v,0)-Math.min(u,v,0)<.5)continue;
const ux=P[b]-P[a],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vz=P[c+2]-P[a+2],x=u*vz-uz*v,h=uz*vx-ux*vz,z=ux*v-u*vx;if(Math.abs(h)<.7*Math.hypot(x,h,z))return!1}return!0}
function anBlocks(g,most,least,wide=300,few=1200){const P=g.attributes.position,I=g.index?.array,n=P?.array?(I?I.length:P.count)/3|0:0;if(n<=Math.min(most,few)||g.groups.length||g.morphAttributes.position||g.userData.keepArrays||g.drawRange.count!==1/0)return null;
const all=Object.entries(g.attributes);if(all.some(q=>!q[1].isBufferAttribute||q[1].isInterleavedBufferAttribute||!q[1].array||q[1].isInstancedBufferAttribute))return null;const A=P.array,X=new Float32Array(n),Z=new Float32Array(n);
for(let t=0;t<n;t++){const a=(I?I[t*3]:t*3)*3,b=(I?I[t*3+1]:t*3+1)*3,c=(I?I[t*3+2]:t*3+2)*3;X[t]=(A[a]+A[b]+A[c])/3;Z[t]=(A[a+2]+A[b+2]+A[c+2])/3}
let T=new Uint32Array(n),S=new Uint32Array(n);for(let t=0;t<n;t++)T[t]=t;const leaves=[],cut=(i,j)=>{let a=1/0,b=-1/0,c=1/0,d=-1/0;for(let k=i;k<j;k++){const x=X[T[k]],z=Z[T[k]];x<a&&(a=x);x>b&&(b=x);z<c&&(c=z);z>d&&(d=z)}
const w=Math.max(b-a,d-c);if(!(j-i>most&&w>=least||j-i>few&&w>=wide)){leaves.push([i,j]);return}const V=b-a>d-c?X:Z,mid=V===X?(a+b)/2:(c+d)/2;let l=i,r=0;for(let k=i;k<j;k++){const t=T[k];V[t]<mid?T[l++]=t:S[r++]=t}if(l===i||l===j){r&&T.set(S.subarray(0,r),l);leaves.push([i,j]);return}T.set(S.subarray(0,r),l);cut(i,l);cut(l,j)};cut(0,n);if(leaves.length<2)return null;
const at=I?new Int32Array(P.count).fill(-1):null;return leaves.map(([i,j])=>{const q=new ze,m=(j-i)*3,from=new Uint32Array(m);let k=0,ix=null;if(I){ix=new Uint32Array(m);let w=0;for(let t=i;t<j;t++)for(let c=0;c<3;c++){const v=I[T[t]*3+c];at[v]<0&&(at[v]=k,from[k++]=v);ix[w++]=at[v]}for(let v=0;v<k;v++)at[from[v]]=-1;k<65536&&(ix=Uint16Array.from(ix))}else for(let t=i;t<j;t++)for(let c=0;c<3;c++)from[k++]=T[t]*3+c;
for(const[name,a]of all){const s=a.itemSize,F=a.array,O=new F.constructor(k*s);for(let v=0;v<k;v++)for(let c=0,f=from[v]*s,o=v*s;c<s;c++)O[o+c]=F[f+c];q.setAttribute(name,new Ie(O,s,a.normalized))}ix&&q.setIndex(new Ie(ix,1));q.computeBoundingBox();q.computeBoundingSphere();return q})}
function anInBlocks(d,most,least,wide,few){const L=anBlocks(d.geometry,most,least,wide,few);if(!L)return[d];d.geometry=L[0];return[d,...L.slice(1).map(g=>{const q=new ee(g,d.material);q.name=d.name;q.castShadow=d.castShadow;q.receiveShadow=d.receiveShadow;q.renderOrder=d.renderOrder;q.visible=d.visible;q.matrixAutoUpdate=d.matrixAutoUpdate;q.matrix.copy(d.matrix);q.userData.fixed=d.userData.fixed;return q})]}
/*anSettle1*/function anSettle(hf,p){const P=p.positions,I=p.indices,n=P?I?I.length:P.length/3:0;if(n<3||p.onMesh)return p;const M=p.matrix;let own=!1;if(M)for(let i=0;i<16;i++)if(M[i]!==(i%5?0:1))own=!0;
if(own&&(Math.abs(M[13])>3e3||!M[0]&&!M[1]&&!M[2]))return p;const sg=own&&M[0]*(M[5]*M[10]-M[6]*M[9])-M[4]*(M[1]*M[10]-M[2]*M[9])+M[8]*(M[1]*M[6]-M[2]*M[5])<0?-1:1;
const K=p.colors,N=p.normals,U=p.uvs,OVER=.008,least=own?.3:.02,v=new Float64Array(9),found=[],lift=d=>d>=.018?d:.018-.01*(1-Math.exp((d-.018)/.08));
const point=q=>{const a=new Float64Array(11),x=P[q*3],y=P[q*3+1],z=P[q*3+2];if(own){a[0]=M[0]*x+M[4]*y+M[8]*z+M[12];a[1]=M[1]*x+M[5]*y+M[9]*z+M[13];a[2]=M[2]*x+M[6]*y+M[10]*z+M[14]}else a[0]=x,a[1]=y,a[2]=z;if(N)a[3]=N[q*3],a[4]=N[q*3+1],a[5]=N[q*3+2];if(K)a[6]=K[q*3],a[7]=K[q*3+1],a[8]=K[q*3+2];if(U)a[9]=U[q*2],a[10]=U[q*2+1];return a};
for(let t=0;t+2<n;t+=3){for(let c=0;c<3;c++){const q=(I?I[t+c]:t+c)*3,x=P[q],y=P[q+1],z=P[q+2];if(own){v[c*3]=M[0]*x+M[4]*y+M[8]*z+M[12];v[c*3+1]=M[1]*x+M[5]*y+M[9]*z+M[13];v[c*3+2]=M[2]*x+M[6]*y+M[10]*z+M[14]}else v[c*3]=x,v[c*3+1]=y,v[c*3+2]=z}
const ux=v[3]-v[0],uy=v[4]-v[1],uz=v[5]-v[2],wx=v[6]-v[0],wy=v[7]-v[1],wz=v[8]-v[2],up=(uz*wx-ux*wz)*sg;if((p.doubleSide?Math.abs(up):up)<least)continue;const nx=uy*wz-uz*wy,nz=ux*wy-uy*wx;if(nx*nx+nz*nz>.12*up*up)continue;
const d=v[1]-hf.yAt(v[0],v[2]);if(!(d<1&&d>-1))continue;const e=v[4]-hf.yAt(v[3],v[5]),f=v[7]-hf.yAt(v[6],v[8]),low=Math.min(d,e,f),wide=Math.max(Math.abs(ux),Math.abs(uz),Math.abs(wx),Math.abs(wz),Math.abs(ux-wx),Math.abs(uz-wz));if(low>(wide>1.2?.5:OVER)||low<-.45)continue;
const at=[];let lo=9,hi=-9;jc(hf,point(I?I[t]:t),point(I?I[t+1]:t+1),point(I?I[t+2]:t+2),(a,b,c)=>{for(const q of[a,b,c]){const g=hf.yAt(q[0],q[2]),h=q[1]-g;if(h<lo)lo=h;if(h>hi)hi=h;const r=Float64Array.from(q);r[1]=g+lift(h);at.push(r)}});if(lo>=OVER||lo<-.45||hi<-.15)continue;found.push({t,hi,at,on:hi>=0})}
if(!found.length)return p;const seen=new Set,key=a=>Math.round(a[0]*50)+","+Math.round(a[2]*50),mark=q=>{for(const a of q.at)seen.add(key(a))};for(const q of found)q.on&&mark(q);for(let more=!0;more;){more=!1;for(const q of found)!q.on&&q.at.some(a=>seen.has(key(a)))&&(q.on=more=!0,mark(q))}
const list=found.filter(q=>q.on);if(!list.length)return p;const gone=new Set(list.map(q=>q.t)),keep=n-n%3-gone.size*3,base=I?P.length/3:keep,size=base+list.reduce((s,q)=>s+q.at.length,0),mk=w=>new Float32Array(size*w),out={positions:mk(3),normals:N&&mk(3),colors:K&&mk(3),uvs:U&&mk(2)};
const from=[[P,out.positions,3],[N,out.normals,3],[K,out.colors,3],[U,out.uvs,2]].filter(q=>q[0]);let o=0;const idx=I&&[];if(I){for(const[a,b]of from)b.set(a);for(let t=0;t+2<n;t+=3)gone.has(t)||idx.push(I[t],I[t+1],I[t+2]);o=base}else for(let t=0;t+2<n;t+=3){if(gone.has(t))continue;for(const[a,b,w]of from)for(let i=0;i<w*3;i++)b[o*w+i]=a[t*w+i];o+=3}
const back=own?new $t().fromArray(Array.from(M)).invert().elements:null;for(const q of list)for(const a of q.at){const[x,y,z]=a;out.positions[o*3]=back?back[0]*x+back[4]*y+back[8]*z+back[12]:x;out.positions[o*3+1]=back?back[1]*x+back[5]*y+back[9]*z+back[13]:y;out.positions[o*3+2]=back?back[2]*x+back[6]*y+back[10]*z+back[14]:z;if(N)for(let i=0;i<3;i++)out.normals[o*3+i]=a[3+i];if(K)for(let i=0;i<3;i++)out.colors[o*3+i]=a[6+i];if(U)out.uvs[o*2]=a[9],out.uvs[o*2+1]=a[10];idx&&idx.push(o);o++}
return{...p,...out,indices:idx||void 0}}function Vy(i,t){const n=t.positions,s=t.normals,r=t.colors,o=t.uvs,a=t.indices,l=a?a.length:n.length/3,c=new $t().fromArray(Array.from(t.matrix)),h=new Kt().getNormalMatrix(c),u=new X,d=x=>{const y=a?a[x]:x,_=new Float64Array(11);return u.set(n[y*3],n[y*3+1],n[y*3+2]).applyMatrix4(c),_[0]=u.x,_[1]=u.y,_[2]=u.z,s&&(u.set(s[y*3],s[y*3+1],s[y*3+2]).applyMatrix3(h).normalize(),_[3]=u.x,_[4]=u.y,_[5]=u.z),r&&(_[6]=r[y*3],_[7]=r[y*3+1],_[8]=r[y*3+2]),o&&(_[9]=o[y*2],_[10]=o[y*2+1]),_},f=[],p=[],M=[],m=[],g=x=>{f.push(x[0],x[1]+i.yAt(x[0],x[2]),x[2]),s&&p.push(x[3],x[4],x[5]),r&&M.push(x[6],x[7],x[8]),o&&m.push(x[9],x[10])},v=(x,y,_)=>{g(x),g(y),g(_)};for(let x=0;x+2<l;x+=3){const y=d(x),_=d(x+1),L=d(x+2);jc(i,y,_,L,v)}return{positions:new Float32Array(f),normals:s?new Float32Array(p):void 0,colors:r?new Float32Array(M):void 0,uvs:o?new Float32Array(m):void 0}}function Yy(i,t,e){let n=0;for(let s=0;s<i.length;s++){const r=i[s],o=i[(s+1)%i.length],a=(o[0]-r[0])*(e-r[1])-(o[1]-r[1])*(t-r[0]);if(a!==0){if(n===0)n=Math.sign(a);else if(Math.sign(a)!==n)return!1}}return!0}const Xy=i=>i<.5?4*i*i*i:1-Math.pow(-2*i+2,3)/2;class Ky{constructor(t,e,n,s,r){k(this,"renderer");k(this,"ownsRenderer");k(this,"staged");k(this,"initialized",!1);k(this,"contextLost",t=>{var e,n,s;t.preventDefault(),(e=this.drivingAA)==null||e.invalidate(),(n=this.stillPhoto)==null||n.cancel("The browser lost the graphics context during the photo."),this.staged&&(this.staged.cb.onError("The browser lost the graphics context during the quality change."),(s=this.staged)==null||s.dispose()),this.disposed||this.cb.onError("The browser reclaimed the graphics memory this model was using.")});k(this,"scene",new Cr);k(this,"camera",new Jn(38,1,5,9e4));k(this,"controls");k(this,"atmosphere");k(this,"clouds");k(this,"hasWeatherTime",!1);k(this,"weather",new z3);k(this,"showers");k(this,"storm");k(this,"water");k(this,"coastalHaze");k(this,"stillPhoto");k(this,"drivingAA");k(this,"onPhotoVisibilityChange",()=>{var t;document.hidden&&((t=this.stillPhoto)==null||t.cancel("Keep the Inverloch view visible while saving the photo."))});k(this,"hf");k(this,"life");k(this,"trees");k(this,"prepareTrees");k(this,"qualityChange",Promise.resolve(!1));k(this,"releaseWarmPrograms");k(this,"warmProgramFrames",1);k(this,"solid");k(this,"designedWalls",[]);k(this,"blockers",{polygons:[],circles:[]});k(this,"labels");k(this,"places",[]);k(this,"tide",{value:r0});k(this,"raf",0);k(this,"last",0);k(this,"time",0);k(this,"dirty",!0);k(this,"ultraStreet");k(this,"animating",!0);k(this,"disposed",!1);k(this,"abort",new AbortController);k(this,"worker");k(this,"ground");k(this,"detailStreaming");k(this,"surfaceStreaming");k(this,"resizeObserver");k(this,"flight");k(this,"lastCompass",NaN);k(this,"width",1);k(this,"height",1);k(this,"quality","high");k(this,"resolution");k(this,"pacing");k(this,"solarMinutes",NaN);k(this,"roadPaths",[]);k(this,"roundabouts",[]);k(this,"roadOverlay",new Jv);k(this,"external");k(this,"meta");k(this,"shadowAim",new X);k(this,"lookDir",new X);k(this,"onKey",t=>{if(t.altKey||t.ctrlKey||t.metaKey)return;const e=this.currentView(),n=e.dist*.12,s=ie.degToRad(e.azimuth),r=-Math.sin(s),o=-Math.cos(s),a=Math.cos(s),l=-Math.sin(s);let c=null;switch(t.key){case"ArrowUp":c={...e,x:e.x+r*n,z:e.z+o*n};break;case"ArrowDown":c={...e,x:e.x-r*n,z:e.z-o*n};break;case"ArrowLeft":c={...e,x:e.x-a*n,z:e.z-l*n};break;case"ArrowRight":c={...e,x:e.x+a*n,z:e.z+l*n};break;case"+":case"=":c={...e,dist:e.dist*.8};break;case"-":case"_":c={...e,dist:e.dist*1.25};break;case"q":case"Q":c={...e,azimuth:e.azimuth-15};break;case"e":case"E":c={...e,azimuth:e.azimuth+15};break;case"r":case"R":c={...e,polar:e.polar-6};break;case"f":case"F":c={...e,polar:e.polar+6};break;case"Home":c=pr;break;default:return}t.preventDefault(),this.fly(c,.3)});k(this,"frame",t=>{var p,M,m,g,v,x,y,_,L,w,S,T,E;if(this.disposed)return;this.raf=requestAnimationFrame(this.frame);const e=Math.min(.1,(t-this.last)/1e3);if(this.last=t,document.hidden){this.pacing.reset(),this.resolution.resetSampling();return}if(this.flight){const C=this.flight;C.t=Math.min(1,C.t+e/C.duration);const N=Xy(C.t),R=(A,U)=>A+(U-A)*N;this.applyView({x:R(C.from.x,C.to.x),z:R(C.from.z,C.to.z),dist:Math.exp(R(Math.log(C.from.dist),Math.log(C.to.dist))),polar:R(C.from.polar,C.to.polar),azimuth:R(C.from.azimuth,C.to.azimuth)}),C.t>=1&&(this.flight=void 0)}this.controls&&!this.external&&this.controls.update()&&(this.dirty=!0);const n=(p=this.stillPhoto)!=null&&p.pending?this.stillPhoto:void 0;if(!n&&this.atmosphere.update(e)&&(this.dirty=!0),!n&&this.animating&&(this.time+=e,this.water.uniforms.uTime.value=this.time,(M=this.life)==null||M.update(e,this.time),this.dirty=!0),!n&&this.opts.assets.detail){const{x:C,y:N,z:R}=this.camera.position;(m=this.detailStreaming)==null||m.update(t/1e3,C,N,R,N-this.hf.yAt(C,R))}if(!n&&this.surfaceStreaming){const{x:C,y:N,z:R}=this.camera.position;this.surfaceStreaming.update(t/1e3,C,R,N-this.hf.yAt(C,R))}if(!this.dirty&&!n)return;const s=this.pacing.takeFrame(t,this.resolution.ratio<=this.resolution.floor);if(s===void 0)return;const r=this.dirty;this.dirty=!1,!n&&this.animating&&this.resolution.update(t/1e3,s,this.pacing.target)&&this.renderer.setPixelRatio(this.resolution.ratio);const o=this.camera;(g=this.ultraStreet)==null||g.update(o.position,this.atmosphere.sun.intensity);let a,l=1/0;const c=!!this.controls&&!this.external,h=this.hf.yAt(o.position.x,o.position.z);if(c&&(o.position.y=Math.max(o.position.y,h+12)),!n||!this.hasWeatherTime){const C=this.weatherTime(),N=this.weather;N.update(C),this.clouds.update(C),this.clouds.setCover(N.cover),this.clouds.setFlash(((v=this.storm)==null?void 0:v.update(C,N,o.position,this.opts.onThunder))??0);const R=N.rain>.015&&o.position.y-h<4&&this.solidAt(o.position.x,o.position.z);(x=this.showers)==null||x.update(N.rain,N.wetness,this.time,void 0,void 0,R),this.hasWeatherTime=!0}const u=Math.max(1,o.position.y-Math.max(h,this.waterLevel));if(this.controls&&c)a=o.position.distanceTo(this.controls.target),this.shadowAim.copy(this.controls.target);else{o.getWorldDirection(this.lookDir);const C=Math.min(this.lookDir.y<-.05?u/-this.lookDir.y:1e9,40+u*3,3e3);this.shadowAim.copy(o.position).addScaledVector(this.lookDir,C),a=Math.max(C,u)*1.3,l=Math.max(350,u*10)}const d=c?ie.clamp(a*.02,2,80):ie.clamp(a*.012,.4,60);Math.abs(d-o.near)>o.near*.05&&(o.near=d,o.updateProjectionMatrix());const f=Hy[this.quality];if((y=this.life)==null||y.updateParkedLod(o.position,u,f.cars),(_=this.trees)==null||_.updateLod(o.position,u,/*anTreesFoot2*/globalThis.anOnFoot?.()?(f.anFoot??=f.trees.map(q=>Math.min(q*0.8,1800))):f.trees),this.anGround?.anFar?.update(o.position),this.atmosphere.aimShadow(this.shadowAim,a),n||(L=this.detailStreaming)==null||L.applyReady(s),n||(w=this.surfaceStreaming)==null||w.applyReady(s),(n||!this.external)&&((S=this.drivingAA)==null||S.invalidate()),!(n!=null&&n.draw(this.scene,o,r))&&!(this.external&&!n&&((T=this.drivingAA)!=null&&T.draw(this.scene,o,t)))&&this.renderer.render(this.scene,o),this.releaseWarmPrograms&&--this.warmProgramFrames===0&&(this.releaseWarmPrograms(),this.releaseWarmPrograms=void 0),(E=this.labels)==null||E.update(o,this.width,this.height,l),c){const C=Math.round(this.currentView().azimuth);C!==this.lastCompass&&(this.lastCompass=C,this.cb.onCompass(C))}});this.container=t,this.labelLayer=e,this.cb=n,this.opts=s,this.previous=r,this.ownsRenderer=!r,r&&(r.staged=this),this.external=!!s.external,this.pacing=typeof s.frameTarget?.takeFrame=="function"?s.frameTarget:new n3(s.frameTarget)}async init(){var I,H,tt,J;try{this.renderer=((I=this.previous)==null?void 0:I.renderer)??new Rx({antialias:!0,powerPreference:"high-performance"})}catch{this.cb.onError("This browser could not start WebGL, which the 3D model needs.");return}const t=this.renderer;this.quality=this.pickQuality(),wy()&&this.quality==="ultra"&&(this.drivingAA=new Kf(t));let e=/*anGroundStep1*/globalThis.anGroundStep?{...o0[this.quality],step:globalThis.anGroundStep}:o0[this.quality];this.quality==="ultra"&&globalThis.anUltraShadow&&(e={...e,shadow:globalThis.anUltraShadow});this.quality==="high"&&globalThis.anHighShadow&&(e={...e,shadow:globalThis.anHighShadow});const n=(navigator.deviceMemory??8)>4;this.quality==="medium"&&n&&!this.opts.quality&&(e={...e,pixelRatio:2,trees:.8}),this.resolution=new jf(Math.min(window.devicePixelRatio||1,e.pixelRatio),this.quality==="low"?.6:1),this.ownsRenderer&&(t.setPixelRatio(this.resolution.ratio),t.outputColorSpace=Be,t.toneMapping=Ga,t.shadowMap.enabled=e.shadow>0,t.shadowMap.type=Ls);const s=t.domElement;this.opts.external?(s.setAttribute("role","img"),s.setAttribute("aria-label","3D model of Inverloch")):(s.tabIndex=0,s.setAttribute("role","application"),s.setAttribute("aria-label","3D model of Inverloch. Drag to pan, right-drag to rotate, scroll to zoom. Arrow keys pan, plus and minus zoom, Q and E rotate.")),s.style.display="block",s.style.outlineOffset="-3px",this.ownsRenderer&&(this.container.appendChild(s),s.addEventListener("webglcontextlost",this.contextLost));const r=this.worker=new G3,o=new URL(this.opts.assets.ground,document.baseURI).href,a=(H=this.previous)==null?void 0:H.ground;(a==null?void 0:a.url)===o&&(this.ground=a,a.owners++);const l=(tt=this.ground)==null?void 0:tt.texture;/*anGroundPack1*/globalThis.anGroundPack?.use(t.getContext());let c;try{c=await v2(this.opts.assets,e.step,(W,rt)=>this.cb.onProgress(W*.6,rt),r,this.abort.signal,l)}catch(W){r.close(),this.disposed||this.cb.onError(W instanceof Error?W.message:"The model data could not be loaded.");return}if(this.disposed){l||c.ground.dispose();return}const{town:h,heights:u,exposure:d,surface:f,terrainPatches:p,terrainTiles:M,ground:m}=c;this.ground??(this.ground={url:o,texture:m,owners:1}),this.meta=h.meta,this.quality==="ultra"&&this.opts.external&&((J=this.opts.clearPolygons)!=null&&J.length)&&this.opts.assets.detail&&(this.ultraStreet=new jy(this.scene,this.opts.assets.detail,this.fromLatLon.bind(this),(W,rt)=>this.hf.yAt(W,rt),()=>{this.dirty=!0}));const g=[...this.opts.clear??[],...(this.opts.clearLatLon??[]).map(W=>{const[rt,mt]=this.fromLatLon(W.lat,W.lon);return{x:rt,z:mt,r:W.r}})],v=(this.opts.clearPolygons??[]).map(W=>({pts:W.latLon.map(([rt,mt])=>this.fromLatLon(rt,mt)),roads:!!W.roads})),x=(W,rt,mt)=>v.some(at=>(!mt||at.roads)&&Yy(at.pts,W,rt)),y=(W,rt)=>g.some(mt=>(W-mt.x)**2+(rt-mt.z)**2<mt.r*mt.r)||x(W,rt,!1),_=(this.opts.detailLatLon??[]).map(W=>{const[rt,mt]=this.fromLatLon(W.lat,W.lon);return{x:rt,z:mt,r:W.r}}),L=(W,rt)=>_.some(mt=>(W-mt.x)**2+(rt-mt.z)**2<mt.r*mt.r);l||(m.anisotropy=Math.min(8,t.capabilities.getMaxAnisotropy()));const w=async(W,rt)=>{this.cb.onProgress(W,rt),await Wy()};if(await w(.62,"Shaping the terrain"),this.disposed)return;const S=this.hf=new Cd(u,d,h.meta.grid[0],h.meta.grid[1],h.meta.size[0],h.meta.size[1],e.step,f,p,h.meta.shift),T=iy(),E=Hf();S.an=this.meta;/*anInletLight1*/S.anFull=this.quality==="ultra";S.anThins=this.quality!=="low";this.scene.add(this.anGround=ry(S,M,m,this.tide,T,E));for(const q of m.anWings||[])q&&this.renderer.initTexture(q);const C=navigator.deviceMemory??8;if(this.detailStreaming=new d3(this.opts.assets,this.quality==="low"||C<=4,T,m.anisotropy,r,()=>{this.dirty=!0}),this.opts.assets.surface){const W=window.matchMedia("(pointer: coarse)").matches;this.surfaceStreaming=new My(this.opts.assets.surface,/*anGrassLow1*/C>4,E,r,()=>{this.dirty=!0},W?4:void 0)}const N=this.showers=new Zv(this.scene,this.camera,this.quality);if(this.water=ky(S,this.tide,this.quality==="ultra"?N.inletRain:void 0),this.scene.add(this.water.skirt,this.water.mesh),await w(.7,"Laying out the streets"),this.disposed)return;const R=v.some(W=>W.roads)?(W,rt)=>x(W,rt,!0):void 0,A=v.filter(W=>W.roads).map(W=>W.pts),U=zv(h,S,R,(W,rt)=>N.shadeAsphalt(W,rt),A,{islands:this.opts.roundaboutIslands!==!1});if(this.roundabouts=U.roundabouts,this.scene.add(U.group),this.roadPaths=U.paths,this.roadOverlay.add(U.pavement,U.pavementEnd),await w(.78,"Raising the buildings"),this.disposed)return;const z=e3(h,S,U.index,M3,y);if(this.scene.add(z.group),await w(.86,"Planting trees"),this.disposed)return;const G=(W,rt)=>y(W,rt)||I2(W,rt),B=this.trees=Ny(h,S,e.trees,G,U.index);if(this.quality!=="ultra"&&(this.prepareTrees=W=>Ry(this.abort.signal,h,S,W,G,U.index)),this.scene.add(B.group),await w(.92,"Adding landmarks"),this.disposed)return;const F={town:h,hf:S,footprints:z.footprints,roads:U.index,paths:U.paths,isClear:y,isDetail:L,hasDetail:_.length>0},Z=R3(F);this.scene.add(Z.group),this.blockers=z.blockers,this.blockers.polygons.push(...Z.blockers.polygons),this.blockers.circles.push(...Z.blockers.circles),this.solid=new Map,this.designedWalls=z.designedWalls;for(const W of[...z.footprints.map(rt=>rt.poly),...this.designedWalls]){if(W.length<6)continue;let rt=1/0,mt=-1/0,at=1/0,xt=-1/0;for(let wt=0;wt<W.length;wt+=2)rt=Math.min(rt,W[wt]),mt=Math.max(mt,W[wt]),at=Math.min(at,W[wt+1]),xt=Math.max(xt,W[wt+1]);for(let wt=Math.floor(rt/16);wt<=Math.floor(mt/16);wt++)for(let St=Math.floor(at/16);St<=Math.floor(xt/16);St++){const kt=`${wt}_${St}`,Vt=this.solid.get(kt);Vt?Vt.push(W):this.solid.set(kt,[W])}}if(this.life=new Q3(F,Z,this.quality==="ultra",(W,rt)=>this.roadSurfaceAt(W,rt),this.opts.roadGrounding?0:df),this.life.setTide(this.tide.value*En),this.scene.add(this.life.group),this.disposed)return;this.clouds=new Jx,this.atmosphere=new e2(t,this.water,e.shadow,this.clouds,()=>this.ownsRenderer),this.places=m3(h.meta,S);const $=this.places.find(W=>W.id==="inlet");this.storm=new F3(this.scene,$.x,$.z),this.clouds.uniforms.uFlashCenter.value=this.storm.center;const V=this.coastalHaze=new O3($.x,$.z,this.atmosphere.horizon,this.quality==="ultra"&&this.opts.coastalMist!==!1,this.clouds,{value:this.atmosphere.sunDir},this.atmosphere.cloudShadowStrength);V.setWaterLevel(this.waterLevel),V.addWater(this.water.mesh),V.add(this.scene),this.scene.addEventListener("childadded",W=>V.add(W.child)),this.scene.add(this.atmosphere.sky,this.atmosphere.sun,this.atmosphere.sun.target,this.atmosphere.hemi),this.labels=new f3(this.labelLayer,this.places,W=>this.flyToPlace(W)),this.external||this.setupControls(),this.resizeObserver=new ResizeObserver(()=>this.resize()),this.resizeObserver.observe(this.container),this.resize();const q=window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(q&&(this.animating=!1),this.external?this.setExternalCamera(300,900,2600,0,-.42):q?this.applyView(pr):(this.applyView({...pr,dist:9500,polar:24,azimuth:-20}),this.fly(pr,3.4)),this.previous&&this.quality==="high"){const W=this.previous;if(this.releaseWarmPrograms=await Oy(t,this.scene,W.scene,W.camera,this.abort.signal,this.atmosphere.sun.shadow.camera),this.warmProgramFrames=2,this.disposed||this.abort.signal.aborted||(this.opts.beforeQualityCommit&&await this.waitForHostInput(),this.disposed||this.abort.signal.aborted))return}this.cb.onProgress(1,"Ready"),this.initialized=!0,this.cb.onReady({quality:this.quality,houses:h.counts.houses,mappedBuildings:h.counts.buildings,trees:B.count,roadPieces:h.counts.roads,sources:h.meta.sources,places:this.places}),this.last=performance.now(),this.ownsRenderer&&(this.raf=requestAnimationFrame(this.frame))}async waitForHostInput(){var t,e;try{await((e=(t=this.opts).beforeQualityCommit)==null?void 0:e.call(t,this.abort.signal))}catch{}}canStageWorld(){var t;return this.external&&this.initialized&&this.ownsRenderer&&!this.staged&&!this.disposed&&!((t=this.stillPhoto)!=null&&t.pending)&&!this.renderer.getContext().isContextLost()}commitStagedWorld(){var n;const t=this.previous;if(!t||t.staged!==this||!t.external||t.disposed||this.disposed||!this.initialized||this.renderer.getContext().isContextLost())return!1;const e=this.renderer.domElement;this.ownsRenderer=!0;try{this.renderer.setPixelRatio(this.resolution.ratio),this.atmosphere.applyRendererSettings(),this.resize(),this.container.appendChild(e)}catch(s){throw this.ownsRenderer=!1,e.parentElement!==t.container&&t.container.appendChild(e),this.renderer.setPixelRatio(t.resolution.ratio),t.atmosphere.applyRendererSettings(),t.resize(),s}return t.staged=void 0,this.previous=void 0,t.ownsRenderer=!1,cancelAnimationFrame(t.raf),(n=t.resizeObserver)==null||n.disconnect(),e.removeEventListener("webglcontextlost",t.contextLost),e.addEventListener("webglcontextlost",this.contextLost),this.last=performance.now(),this.raf=requestAnimationFrame(this.frame),!0}get isAnimating(){return this.animating}setAnimating(t){var e;t!==this.animating&&((e=this.resolution)==null||e.resetSampling()),this.animating=t,this.dirty=!0}setFrameTarget(t){var e;this.pacing.setTarget(t)&&((e=this.resolution)==null||e.resetSampling())}setQualityInPlace(t){return this.previous||t!=="low"&&t!=="medium"&&t!=="high"?Promise.resolve(!1):(this.qualityChange=this.qualityChange.then(async()=>{var r,o,a;if(this.disposed||!this.prepareTrees||!this.atmosphere||!this.trees)return!1;if(this.quality===t)return!0;const e=o0[t],anL=["low","medium","high"],anDown=anL.indexOf(t)<anL.indexOf(this.quality)&&!window.matchMedia("(pointer: coarse)").matches,anEase=()=>{this.quality=t,this.atmosphere.setShadowSize(t==="high"&&globalThis.anHighShadow||e.shadow),(r=this.showers)==null||r.setDensity(t);const s=navigator.deviceMemory??8;(o=this.detailStreaming)==null||o.setSmall(t==="low"||s<=4),(a=this.surfaceStreaming)==null||a.setOn(s>4),this.resolution=new jf(Math.min(window.devicePixelRatio||1,e.pixelRatio),t==="low"?.6:1),this.renderer.setPixelRatio(this.resolution.ratio),this.dirty=!0};if(anDown&&(this.opts.beforeQualityCommit&&await this.waitForHostInput(),this.disposed||anEase()),this.disposed)return!1;const n=await this.prepareTrees(e.trees);if(!n)return!1;if(t!=="low"&&!anDown&&!this.disposed&&(this.releaseWarmPrograms=await Py(this.renderer,this.scene,this.camera,this.abort.signal),this.warmProgramFrames=1,!this.disposed&&this.opts.beforeQualityCommit&&await this.waitForHostInput()),this.disposed)return n.dispose(),!1;return this.trees.dispose(),this.trees=n,this.scene.add(n.group),anDown||anEase(),this.dirty=!0,!0}).catch(()=>!1),this.qualityChange)}weatherTime(){return Date.now()/1e3}setDrivingRouteHint(t,e){var n;(n=this.detailStreaming)==null||n.setDrivingRouteHint(t,e)}setExternalCamera(t,e,n,s,r){if(!this.external)return;const o=this.camera.position,a=this.camera.rotation,l=o.x===t&&o.y===e&&o.z===n,c=a.order==="YXZ"&&a.x===r&&a.y===s&&a.z===0;l&&c||(this.camera.position.set(t,e,n),this.camera.rotation.set(r,s,0,"YXZ"),this.dirty=!0)}setExternal(t){if(!this.previous&&!(t===this.external||!this.hf)){if(this.external=t,t)this.flight=void 0,this.controls&&(this.controls.enabled=!1);else{this.controls||this.setupControls(),this.controls.enabled=!0;const e=this.camera;e.getWorldDirection(this.lookDir);const n=Math.max(1,e.position.y),s=this.lookDir.y<-.05?Math.min(n/-this.lookDir.y,6e3):900,r=this.controls.target.copy(e.position).addScaledVector(this.lookDir,s);r.x=ie.clamp(r.x,this.hf.xMin,this.hf.xMax),r.z=ie.clamp(r.z,this.hf.zMin,this.hf.zMax),r.y=0,this.controls.update(),this.fly(pr,1.6)}this.resize()}}getCamera(){const t=new On().setFromQuaternion(this.camera.quaternion,"YXZ"),e=this.camera.position;return{x:e.x,y:e.y,z:e.z,yaw:t.y,pitch:t.x}}fromLatLon(t,e){const n=this.meta;return n?[(e-n.origin[0])*n.metresPerDegree[0],-(t-n.origin[1])*n.metresPerDegree[1]]:[0,0]}/*lgBare1*/setBare(t){this.lgBare=!!t;this.scene.traverse(o=>{(o.isLight||o.name==="terrain")&&o.layers.enable(2);o.isLight&&o.shadow&&o.shadow.camera&&o.shadow.camera.layers.set(t?2:0)});this.atmosphere&&this.atmosphere.sky&&this.atmosphere.sky.layers.enable(2);this.camera.layers.set(t?2:0);this.renderer.shadowMap.needsUpdate=!0;this.dirty=!0}/*lgLidar3*/setPoints(t){const e=this.lgPts;if(e){this.scene.remove(e),e.geometry.dispose(),e.material.dispose(),this.lgPts=null}if(t&&t.pos&&t.pos.length){const n=new ze;n.setAttribute("position",new Ie(t.pos,3)),n.setAttribute("aCol",new Ie(t.col,3,!0)),n.computeBoundingSphere();const s=new tn({uniforms:{uSize:{value:t.size||1},uScale:{value:1}},vertexShader:"attribute vec3 aCol;\nuniform float uSize;\nuniform float uScale;\nvarying vec3 vCol;\nvoid main() {\n  vCol = aCol;\n  vec4 mv = modelViewMatrix * vec4(position, 1.0);\n  gl_Position = projectionMatrix * mv;\n  gl_PointSize = clamp(uSize * uScale / max(-mv.z, 0.1), 1.0, 48.0);\n}",fragmentShader:"varying vec3 vCol;\nvoid main() {\n  vec3 c = mix(pow((vCol + 0.055) / 1.055, vec3(2.4)), vCol / 12.92, step(vCol, vec3(0.04045)));\n  gl_FragColor = linearToOutputTexel(vec4(c, 1.0));\n}"}),r=new ee(n,s);r.isMesh=!1,r.isPoints=!0,r.name="lidar-points",r.raycast=()=>{},r.position.set(...(t.origin||[0,0,0])),r.onBeforeRender=(o,a,l)=>{const g=o.getRenderTarget&&o.getRenderTarget();s.uniforms.uScale.value=(g?g.height:o.domElement.height)/(2*Math.tan((l.fov||50)*Math.PI/360))},this.scene.add(r),this.lgPts=r}this.dirty=!0}setCut(t){const P=this.lgCutP||(this.lgCutP=[0,1,2,3,4,5].map(()=>({normal:{x:1,y:0,z:0},constant:1e9})));if(!t||t.length!==6){P[0].normal.x=1,P[0].normal.y=0,P[0].normal.z=0,P[0].constant=1e9;this.dirty=!0;return}for(let k=0;k<6;k++){const q=t[k];P[k].normal.x=q[0],P[k].normal.y=q[1],P[k].normal.z=q[2],P[k].constant=q[3]}this.renderer.localClippingEnabled=!0;const L=this.life,K=new Set([].concat(this.carMat||[],L&&L.carMat||[],L&&L.carMatI||[],L&&L.carMatC||[],L&&L.carGlass||[])),V=/car|traffic|vehicle/;const w=o=>{if(o.lgMv||V.test(o.name))return;for(const m of[].concat(o.material||[])){if(!m||m.clippingPlanes===P||K.has(m))continue;if(m.isShaderMaterial&&!/clipping_planes_fragment/.test(m.fragmentShader||""))continue;m.clippingPlanes=P,m.clipIntersection=!0,m.needsUpdate=!0}for(const c of o.children)w(c)};for(const c of this.scene.children)c.name==="lidar-points"||c.isLight||w(c);this.dirty=!0}lgMoved(o,r){if(o.lgMv||!r)return;const p=o.lgP;if(!p){o.lgP=[r[12],r[13],r[14]];return}if(Math.abs(r[12]-p[0])+Math.abs(r[13]-p[1])+Math.abs(r[14]-p[2])<.5)return;o.lgMv=!0;const P=this.lgCutP;if(P)for(const m of[].concat(o.material||[]))m&&m.clippingPlanes===P&&(m.clippingPlanes=null,m.needsUpdate=!0)}addParts(t){const e=new hn;e.name="guest";const n=t.map(s=>{var f;const r=s.roadOverlay?{...s,positions:this.roadOverlay.project(this.hf,s.positions,s.indices),indices:void 0,normals:void 0,colors:void 0,uvs:void 0,onGround:!0}:s.onGround?{...s,...Vy(this.hf,s),indices:void 0}:anSettle(this.hf,s),o=new ze,a=(p,M)=>new Ie(p instanceof Float32Array?p:Float32Array.from(p),M);o.setAttribute("position",a(r.positions,3)),r.colors&&o.setAttribute("color",a(r.colors,3)),r.uvs&&o.setAttribute("uv",a(r.uvs,2)),r.indices&&o.setIndex(Array.from(r.indices)),r.normals?o.setAttribute("normal",a(r.normals,3)):r.roadOverlay||o.computeVertexNormals();let l=null;r.map&&(l=new Le(r.map),l.colorSpace=Be,l.wrapS=l.wrapT=vr,r.mapRepeat&&l.repeat.set(r.mapRepeat[0],r.mapRepeat[1]),l.anisotropy=4,l.needsUpdate=!0);const c=r.opacity??1,anT=c<1&&!!r.doubleSide,anB=anT&&!r.onMesh&&!r.onGround&&!r.roadOverlay,h={color:new Pt().setRGB(...r.color??[1,1,1]),map:l,vertexColors:!!r.colors,transparent:c<1,opacity:c,side:r.doubleSide&&!anB?be:ii,forceSinglePass:anT,...r.roadOverlay?Rf:{}},u=r.unlit?new Tn(h):new qn({...h,roughness:r.roughness??.9,metalness:r.metalness??0,emissive:new Pt().setRGB(...r.emissive??[0,0,0]),emissiveIntensity:r.emissiveIntensity??1,emissiveMap:r.glowMap?l:null,flatShading:!!r.flatShading}),d=new ee(anB?anBoth(o):o,r.shines&&globalThis.anCarGloss?globalThis.anCarGloss(u,r.shines==="all"):u);return d.matrixAutoUpdate=!1,r.onGround||d.matrix.fromArray(Array.from(r.matrix)),r.onGround||(d.visible=!!(r.matrix[0]||r.matrix[1]||r.matrix[2])),r.wetAsphalt&&u instanceof qn&&((f=this.showers)==null||f.shadeAsphalt(u,!1,r.asphaltEnds)),r.wetAsphalt&&r.onGround&&!r.roadOverlay&&(this.roadOverlay.add(d.anRoad=o.getAttribute("position").array),o.userData.keepArrays=!0),d.userData.fixed=!!r.onGround,d.castShadow=!r.roadOverlay&&c>=1,d.receiveShadow=!r.roadOverlay&&!r.noShade,/*anPartHook1*/r.onMesh&&r.onMesh(d),r.onMesh&&!r.cut||r.opacity<1?e.add(d):(d.anRoad&&(o.userData.keepArrays=!1),d.anBits=anInBlocks(d,9e3,110),d.anRoad&&d.anBits.length<2&&(o.userData.keepArrays=!0),e.add(...d.anBits)),(d.anBits||[d]).forEach(q=>{r.onGround&&(!r.onMesh||r.cut)&&(q.userData.low=anLow(q))&&(q.castShadow=!1);if(d.anRoad)return;r.onMesh||globalThis.anFineShadow||anCast(q,this.hf);anPack(q.geometry)}),d});return this.scene.add(e),this.dirty=!0,{setMatrix:(s,r)=>{const o=n[s];!o||o.userData.fixed||(this.lgMoved(o,r),o.matrix.fromArray(Array.from(r)),/*anUnplaced1*/o.visible=!!(r[0]||r[1]||r[2]),o.matrixWorldNeedsUpdate=!0,o.anBits?.length>1&&o.anBits.forEach(q=>{q.matrix.copy(o.matrix),q.visible=o.visible,q.matrixWorldNeedsUpdate=!0}),this.dirty=!0)},setEmissive:(s,r,o,a,l)=>{var h;const c=(h=n[s])==null?void 0:h.material;c instanceof qn&&(c.emissive.setRGB(r,o,a),c.emissiveIntensity=l,this.dirty=!0)},remove:()=>{var s;this.scene.remove(e);for(const r of n){this.roadOverlay.remove(r.anRoad||r.geometry.getAttribute("position").array),r.anBits?.forEach(q=>q.geometry.dispose()),r.geometry.dispose();const o=r.material;(s=o.map)==null||s.dispose(),o.dispose()}this.dirty=!0}}}addTrafficCar(t,e,n,s,r){if(!this.life)throw new Error("Wait for the Inverloch model before adding traffic");const o=this.life.makeTrafficCar(t,e,n,s,r),{mesh:a,scale:l}=o;let c;return{setMatrix:(h,u)=>{h===0&&(a.matrix.fromArray(u),this.opts.roadGrounding||(a.matrix.elements[13]+=df),a.matrixWorldNeedsUpdate=!0,a.visible=!!(u[0]||u[1]||u[2]),this.dirty=!0)},setSignal:h=>{!c&&h&&(c=gf(t),c.scale.copy(l),a.add(c)),c&&(xf(c,h),this.dirty=!0)},setCabin:h=>{o.setCabin(h),this.dirty=!0},remove:()=>{o.remove(),c==null||c.geometry.dispose(),c==null||c.material.dispose(),this.dirty=!0}}}addPad(t){const e=t.radius??t.halfWidth??5,n=t.radius??t.halfDepth??5,s=t.heading??0,r=Math.cos(s),o=Math.sin(s);let a=1/0,l=-1/0;for(const[f,p]of[[0,0],[-e,-n],[e,-n],[e,n],[-e,n],[0,-n],[0,n],[-e,0],[e,0]]){const M=this.hf.yAt(t.x+f*r+p*o,t.z-f*o+p*r);a=Math.min(a,M),l=Math.max(l,M)}const c=l+(t.lift??.25),h=c-a+1,u=t.radius?new ec(t.radius,t.radius,h,24):new us(e*2,h,n*2),d=new ee(u,new qn({color:new Pt().setRGB(...t.color),roughness:1}));return d.position.set(t.x,c-h/2,t.z),d.rotation.y=s,d.receiveShadow=!0,d.name="guest-pad",this.scene.add(d),this.dirty=!0,c}setSolarMinutes(t){!this.atmosphere||t===this.solarMinutes||(this.solarMinutes=t,this.atmosphere.setSolar(t),this.dirty=!0)}roadSpot(t){const e=t.trim().toLowerCase();let n=null;for(const p of this.roadPaths)p.name.toLowerCase()===e&&(!n||p.length>n.length)&&(n=p);if(!n)return null;const s=n.pts.length/3,r=0,o=s-1,a=s>>1;let l=n.pts[o*3]-n.pts[r*3],c=n.pts[o*3+2]-n.pts[r*3+2];const h=Math.hypot(l,c)||1;l/=h,c/=h;const u=Math.min(70,h*.5),d=n.pts[a*3]-l*u,f=n.pts[a*3+2]-c*u;return{x:d,y:this.hf.yAt(d,f)+38,z:f,yaw:Math.atan2(-l,-c),pitch:-.42}}groundAt(t,e){return this.hf?this.hf.yAt(t,e):0}roadSurfaceAt(t,e){if(!this.hf||!Number.isFinite(t)||!Number.isFinite(e))return null;const n=this.roadOverlay.heightAt(t,e);return n!==null&&n>=this.hf.yAt(t,e)-.01?n:null}nearestCar(t,e,n){var s;return((s=this.life)==null?void 0:s.nearestCar(t,e,n))??null}addCars(t){var e;(e=this.life)==null||e.addCars(t),this.dirty=!0}driveCar(t,e,n,s,r,o,a=0,l=0,c=0){var u;const h=((u=this.life)==null?void 0:u.driveCar(t,e,n,s,r,o,a,l,c))??!1;return this.dirty=!0,h}setControlledCar(t,e){var s;const n=((s=this.life)==null?void 0:s.setControlledCar(t,e))??!1;return n&&(this.dirty=!0),n}resetCar(t,e){var s;const n=((s=this.life)==null?void 0:s.resetCar(t,e))??!1;return n&&(this.dirty=!0),n}setRemoved({cars:t=[]}){var e;(e=this.life)==null||e.setHiddenCars(t),this.dirty=!0}designedWallFootprints(){return this.designedWalls.map(t=>t.slice())}buildingBlockers(){return this.blockers}parkedCarBlockers(){var t;return((t=this.life)==null?void 0:t.parkedCarBlockers())??[]}parkedCarBlocker(t,e){var n;return((n=this.life)==null?void 0:n.parkedCarBlocker(t,e))??null}solidAt(t,e){var s;const n=(s=this.solid)==null?void 0:s.get(`${Math.floor(t/16)}_${Math.floor(e/16)}`);if(!n)return!1;for(const r of n){let o=!1;for(let a=0,l=r.length/2-1;a<r.length/2;l=a++){const c=r[a*2],h=r[a*2+1],u=r[l*2],d=r[l*2+1];h>e!=d>e&&t<(u-c)*(e-h)/(d-h)+c&&(o=!o)}if(o)return!0}return!1}get waterLevel(){return this.tide.value*En}get bounds(){return this.hf?[this.hf.xMin,this.hf.xMax,this.hf.zMin,this.hf.zMax]:[-4e3,4e3,-3440,3440]}setTimeOfDay(t){var e;(e=this.atmosphere)==null||e.set(t,!this.animating),this.dirty=!0}setTide(t){var e,n;this.water&&(this.water.setTide(ie.clamp(t,i0,s0)),(e=this.life)==null||e.setTide(this.tide.value*En),(n=this.coastalHaze)==null||n.setWaterLevel(this.waterLevel),this.dirty=!0)}captureStill(){return this.disposed||!this.atmosphere||this.quality!=="ultra"?Promise.reject(new Error("Antialiased photos are available after the Ultra view loads.")):document.hidden?Promise.reject(new Error("Open the Inverloch view to save a photo.")):(this.stillPhoto||(this.stillPhoto=new vy(this.renderer,()=>{this.dirty=!0,this.resolution.resetSampling()}),document.addEventListener("visibilitychange",this.onPhotoVisibilityChange)),this.resolution.resetSampling(),this.stillPhoto.start())}getDrivingAA(){var t;return{mode:this.drivingAA?"temporal":"msaa",fallback:((t=this.drivingAA)==null?void 0:t.usingFallback)??!1}}setDrivingAA(t){var e;this.disposed||this.quality!=="ultra"||!this.renderer||t!=="temporal"&&t!=="msaa"||(yy(t),t==="temporal"?this.drivingAA??(this.drivingAA=new Kf(this.renderer)):((e=this.drivingAA)==null||e.dispose(),this.drivingAA=void 0),this.dirty=!0)}setCoastalMist(t){var e;this.opts.coastalMist=t,(e=this.coastalHaze)==null||e.setMist(this.quality==="ultra"&&t),this.dirty=!0}setOverlay(t,e={}){const n=Gn.map.value;if(t){const s=new Le(t);s.colorSpace=Be,s.anisotropy=8,s.needsUpdate=!0,Gn.map.value=s,Gn.on.value=e.opacity??1,Gn.shade.value=e.shade?1:0}else Gn.map.value=null,Gn.on.value=0;n&&n!==Gn.map.value&&n.dispose(),this.dirty=!0}overlayOpacity(t){Gn.on.value=Gn.map.value?t:0,this.dirty=!0}setLabelsVisible(t){var e;(e=this.labels)==null||e.setVisible(t),this.dirty=!0}setLabelObstacles(t){var e;(e=this.labels)==null||e.setObstacles(t),this.dirty=!0}flyToPlace(t){const e=this.places.find(n=>n.id===t);e&&this.fly({x:e.x,z:e.z,dist:e.view[0],polar:e.view[1],azimuth:e.view[2]},2.2)}resetView(){this.fly(pr,1.8)}setView(t,e,n,s,r,o=1.5){this.fly({x:t,z:e,dist:n,polar:s,azimuth:r},o)}faceNorth(){const t=this.currentView();this.fly({...t,azimuth:0},.8)}zoomBy(t){const e=this.currentView();this.fly({...e,dist:ie.clamp(e.dist*t,this.controls.minDistance,this.controls.maxDistance)},.35)}dispose(){var t,e,n,s,r,o,a,l,c,h,u,d,f,p,M;this.disposed||(this.disposed=!0,((t=this.previous)==null?void 0:t.staged)===this&&(this.previous.staged=void 0),this.previous=void 0,this.staged&&(this.staged.cb.onError("The active Inverloch view closed before the quality change finished."),(e=this.staged)==null||e.dispose()),this.abort.abort(),(n=this.ultraStreet)==null||n.dispose(),(s=this.detailStreaming)==null||s.dispose(),(r=this.surfaceStreaming)==null||r.dispose(),(o=this.worker)==null||o.close(),cancelAnimationFrame(this.raf),(a=this.resizeObserver)==null||a.disconnect(),(l=this.labels)==null||l.dispose(),(c=this.stillPhoto)==null||c.dispose(),(h=this.drivingAA)==null||h.dispose(),(u=this.clouds)==null||u.dispose(),(d=this.atmosphere)==null||d.sun.shadow.dispose(),(f=this.showers)==null||f.dispose(),(p=this.storm)==null||p.dispose(),document.removeEventListener("visibilitychange",this.onPhotoVisibilityChange),(M=this.controls)==null||M.dispose(),this.renderer&&(this.renderer.domElement.removeEventListener("keydown",this.onKey),this.scene.traverse(m=>{var x,y,_;const g=m;(y=(x=g.geometry)==null?void 0:x.dispose)==null||y.call(x);const v=Array.isArray(g.material)?g.material:g.material?[g.material]:[];for(const L of v){for(const w of Object.values(L))w instanceof Le&&!(this.ground&&this.ground.texture.anWings||[]).includes(w)&&w!==((_=this.ground)==null?void 0:_.texture)&&w.dispose();L.dispose()}}),this.ground&&--this.ground.owners===0&&([this.ground.texture,...this.ground.texture.anWings||[]].forEach(q=>q&&q.dispose())),this.ground=void 0,this.ownsRenderer&&(this.renderer.domElement.removeEventListener("webglcontextlost",this.contextLost),this.renderer.dispose(),this.renderer.domElement.remove())))}pickQuality(){if(this.opts.quality)return this.opts.quality;const t=new URLSearchParams(window.location.search).get("quality");if(t==="ultra"||t==="high"||t==="medium"||t==="low")return t;const e=this.renderer.getContext(),n=e.getExtension("WEBGL_debug_renderer_info"),s=n?String(e.getParameter(n.UNMASKED_RENDERER_WEBGL)):"";if(/swiftshader|llvmpipe|software/i.test(s))return"low";const r=navigator.deviceMemory??8;return window.matchMedia("(pointer: coarse)").matches||r<=4?"medium":"high"}setupControls(){const t=this.controls=new Xx(this.camera,this.renderer.domElement);t.enableDamping=!0,t.dampingFactor=.09,t.screenSpacePanning=!1,t.zoomToCursor=!0,t.minDistance=70,t.maxDistance=12e3,t.maxPolarAngle=ie.degToRad(84),t.zoomSpeed=1.1,t.addEventListener("start",()=>{this.flight=void 0}),t.addEventListener("change",()=>{const e=t.target,n=this.hf;e.x=ie.clamp(e.x,n.xMin,n.xMax),e.z=ie.clamp(e.z,n.zMin,n.zMax),e.y=0,this.dirty=!0}),this.renderer.domElement.addEventListener("keydown",this.onKey)}clampView(t){var e,n;return{x:ie.clamp(t.x,this.hf.xMin,this.hf.xMax),z:ie.clamp(t.z,this.hf.zMin,this.hf.zMax),dist:ie.clamp(t.dist,((e=this.controls)==null?void 0:e.minDistance)??70,((n=this.controls)==null?void 0:n.maxDistance)??12e3),polar:ie.clamp(t.polar,2,84),azimuth:t.azimuth}}currentView(){const t=this.controls.target,e=this.camera.position.clone().sub(t),n=new Xo().setFromVector3(e);return{x:t.x,z:t.z,dist:n.radius,polar:ie.radToDeg(n.phi),azimuth:ie.radToDeg(n.theta)}}applyView(t){const e=new Xo(t.dist,ie.degToRad(t.polar),ie.degToRad(t.azimuth)),n=this.controls.target.set(t.x,0,t.z);this.camera.position.setFromSpherical(e).add(n),this.camera.lookAt(n),this.dirty=!0}fly(t,e){if(!this.controls||this.external)return;if(t=this.clampView(t),!this.animating){this.flight=void 0,this.applyView(t),this.controls.update();return}const n=this.currentView();let s=(t.azimuth-n.azimuth)%360;s>180&&(s-=360),s<-180&&(s+=360),this.flight={from:n,to:{...t,azimuth:n.azimuth+s},t:0,duration:e}}resize(){const t=Math.max(1,this.container.clientWidth),e=Math.max(1,this.container.clientHeight);this.width=t,this.height=e,this.ownsRenderer&&(this.renderer.setSize(t,e,!1),this.renderer.domElement.style.width="100%",this.renderer.domElement.style.height="100%"),this.camera.aspect=t/e,this.camera.fov=this.external?60:t/e<.8?52:38,this.camera.updateProjectionMatrix(),this.dirty=!0}}const rh="Map data © OpenStreetMap contributors · Elevation © Geoscience Australia (CC BY 4.0)",Qy=`
.inv-embed, .inv-embed-layer { position: absolute; inset: 0; overflow: hidden; }
/* the labels sit over the model but never take a touch: drags and pinches must reach the canvas underneath */
.inv-embed-labels, .inv-embed .inv-label { pointer-events: none; }
.inv-embed-credit { position: absolute; left: 50%; bottom: var(--inv-credit-bottom, 6px); transform: translateX(-50%); margin: 0; max-width: calc(100% - 24px);
  padding: 2px 8px; border-radius: 4px; background: rgba(13, 24, 30, 0.7); color: rgba(255, 255, 255, 0.82); font: 10px/1.4 system-ui, sans-serif; white-space: nowrap;
  overflow: hidden; text-overflow: ellipsis; pointer-events: none; }
`,Zy=!0,qy=["low","medium","high","ultra"],oh=new WeakMap;function Jy(i,t,e){const n=oh.get(e);return!n||n.container!==i||!n.scene.canStageWorld()||t.quality!=="high"&&t.quality!=="low"?null:l0(i,t,n.scene)}function $y(i,t){return l0(i,t)}function l0(i,t,e){const n=!!e;if(!document.querySelector("style[data-inverloch-model]")){const M=document.createElement("style");M.setAttribute("data-inverloch-model",""),M.textContent=Mi+Qy,document.head.appendChild(M)}const s=document.createElement("div");s.className="inv-embed";const r=document.createElement("div");r.className="inv-embed-layer";const o=document.createElement("div");o.className="inv-embed-layer inv-embed-labels";const a=document.createElement("p");a.className="inv-embed-credit",a.textContent=rh,s.append(r,o,a),i.appendChild(s);const l=typeof t.assets=="string"?{height:t.assets+"height.png",ground:t.assets+(typeof window<"u"&&window.anSmallGround?"ground-2k.webp":"ground.webp"),town:t.assets+"town.json",detail:t.assets+"detail.json",surface:t.assets+"inverloch-surface/index.json"}:t.assets;let c=[],h=!1,u;const d=new Promise((M,m)=>u={ok:M,fail:m}),f=new Ky(r,o,{onProgress:(M,m)=>{var g;return(g=t.onProgress)==null?void 0:g.call(t,M,m)},onReady:M=>{c=M.places.map(m=>{const g=Math.min(Math.max(m.view[0]*.55,90),1500),v=m.view[1]*Math.PI/180,x=m.view[2]*Math.PI/180,y=m.x+g*Math.sin(v)*Math.sin(x),_=m.z+g*Math.sin(v)*Math.cos(x),L=Math.max(f.groundAt(y,_),f.waterLevel)+Math.max(g*Math.cos(v),20),w=m.x-y,S=m.y-10-L,T=m.z-_;return{id:m.id,name:m.name,kind:m.kind,x:y,y:L,z:_,yaw:Math.atan2(-w,-T),pitch:Math.atan2(S,Math.hypot(w,T)),tx:m.x,tz:m.z}}),t.labels===!1&&f.setLabelsVisible(!1),h=!0,u.ok()},onError:M=>{var m;return h?(m=t.onError)==null?void 0:m.call(t,M):u.fail(new Error(M))},onCompass:()=>{}},{assets:l,external:!0,quality:t.quality,beforeQualityCommit:t.beforeQualityCommit,frameTarget:t.frameTarget,coastalMist:t.coastalMist,onThunder:t.onThunder,clear:t.clear,clearLatLon:t.clearLatLon,clearPolygons:t.clearPolygons,roadGrounding:t.roadGrounding,detailLatLon:t.detailLatLon,roundaboutIslands:t.roundaboutIslands},e);f.init().catch(M=>{var m;h?(m=t.onError)==null||m.call(t,M instanceof Error?M.message:String(M)):u.fail(M instanceof Error?M:new Error(String(M)))});const p={ready:d,setCamera:(M,m,g,v,x)=>f.setExternalCamera(M,m,g,v,x),setMinutes:M=>f.setSolarMinutes(M),setDrivingRouteHint:(M,m)=>f.setDrivingRouteHint(M,m),setTide:M=>f.setTide(M),setOverlay:(M,m)=>f.setOverlay(M,m),overlayOpacity:M=>f.overlayOpacity(M),setAnimating:M=>f.setAnimating(M),setFrameTarget:M=>f.setFrameTarget(M),setQualityInPlace:M=>f.setQualityInPlace(M),...n?{commitStagedWorld:()=>f.commitStagedWorld()}:{},captureStill:()=>f.captureStill(),getDrivingAA:()=>f.getDrivingAA(),setDrivingAA:M=>f.setDrivingAA(M),setCoastalMist:M=>f.setCoastalMist(M),setLabelsVisible:M=>f.setLabelsVisible(M),setLabelObstacles:M=>f.setLabelObstacles(M),groundAt:(M,m)=>f.groundAt(M,m),roadSurfaceAt:(M,m)=>f.roadSurfaceAt(M,m),waterLevel:()=>f.waterLevel,bounds:()=>f.bounds,fromLatLon:(M,m)=>f.fromLatLon(M,m),setMode:M=>f.setExternal(M!=="bird"),getCamera:()=>f.getCamera(),flyToPlace:M=>f.flyToPlace(M),lookAt:(M,m,g,v,x)=>f.setView(M,m,g,v,x),setPoints:M=>f.setPoints(M),setBare:M=>f.setBare(M),setCut:M=>f.setCut(M),addParts:M=>f.addParts(M),insides:/*anInsides1*/()=>({scene:f.scene,camera:f.camera,renderer:f.renderer}),roundabouts:()=>f.roundabouts,addTrafficCar:(M,m,g,v,x)=>f.addTrafficCar(M,m,g,v,x),addPad:M=>f.addPad(M),spots:()=>c,nearestCar:(M,m,g)=>f.nearestCar(M,m,g),driveCar:(M,m,g,v,x,y,_,L,w)=>f.driveCar(M,m,g,v,x,y,_,L,w),setControlledCar:(M,m)=>f.setControlledCar(M,m),resetCar:(M,m)=>f.resetCar(M,m),setRemoved:M=>f.setRemoved(M),solidAt:(M,m)=>f.solidAt(M,m),designedWallFootprints:()=>f.designedWallFootprints(),buildingBlockers:()=>f.buildingBlockers(),parkedCarBlockers:()=>f.parkedCarBlockers(),parkedCarBlocker:(M,m)=>f.parkedCarBlocker(M,m),addCars:M=>f.addCars(M),roadSpot:M=>{const m=f.roadSpot(M);return m?{id:"road:"+M,name:M,kind:"landmark",...m,tx:m.x-Math.sin(m.yaw)*70,tz:m.z-Math.cos(m.yaw)*70}:null},tide:{min:i0,max:s0,initial:r0},credit:rh,dispose:()=>{n&&!h&&u.fail(new Error("The staged quality change was cancelled.")),oh.delete(p),f.dispose(),s.remove()}};return oh.set(p,{scene:f,container:i}),p}return wn.CREDIT=rh,wn.highInPlace=!0,wn.canYieldQualityCommit=Zy,wn.create=$y,wn.createStaged=Jy,wn.qualityPresets=qy,Object.defineProperty(wn,Symbol.toStringTag,{value:"Module"}),wn}({});
