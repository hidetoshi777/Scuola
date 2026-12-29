(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))i(r);new MutationObserver(r=>{for(const s of r)if(s.type==="childList")for(const a of s.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function t(r){const s={};return r.integrity&&(s.integrity=r.integrity),r.referrerPolicy&&(s.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?s.credentials="include":r.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function i(r){if(r.ep)return;r.ep=!0;const s=t(r);fetch(r.href,s)}})();/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Ao="187",xd=0,ml=1,Sd=2,gs=1,Md=2,cr=3,ui=0,Qt=1,Sn=2,Oi=0,hr=1,wa=2,gl=3,vl=4,yd=5,Ii=100,bd=101,Ed=102,Td=103,wd=104,Ad=200,Cd=201,Rd=202,Ld=203,Fc=204,Uc=205,Pd=206,Dd=207,Nd=208,Id=209,Fd=210,Ud=211,Od=212,Bd=213,zd=214,Aa=0,Ca=1,Ra=2,xr=3,La=4,Pa=5,Da=6,Na=7,Oc=0,kd=1,Hd=2,En=0,Bc=1,zc=2,kc=3,Hc=4,Gc=5,Vc=6,Wc=7,Xc=300,Gi=301,Sr=302,Ws=303,Xs=304,Ia=1e3,In=1001,Fa=1002,Mt=1003,Gd=1004,Hr=1005,qt=1006,qs=1007,Yn=1008,Jt=1009,qc=1010,Yc=1011,Mr=1012,Co=1013,Tn=1014,Mn=1015,ln=1016,Ro=1017,Lo=1018,Vi=1020,Zc=35902,$c=35899,Kc=1021,Jc=1022,pn=1023,Kn=1026,Zn=1027,Qc=1028,Po=1029,di=1030,Do=1031,No=1033,vs=33776,_s=33777,xs=33778,Ss=33779,Ua=35840,Oa=35841,Ba=35842,za=35843,ka=36196,Ha=37492,Ga=37496,Va=37488,Wa=37489,bs=37490,Xa=37491,qa=37808,Ya=37809,Za=37810,$a=37811,Ka=37812,Ja=37813,Qa=37814,ja=37815,eo=37816,to=37817,no=37818,io=37819,ro=37820,so=37821,ao=36492,oo=36494,lo=36495,co=36283,uo=36284,Es=36285,fo=36286,Vd=3200,ho=0,Wd=1,Nn="",Ot="srgb",Ts="srgb-linear",ws="linear",pt="srgb",Ys=7680,Xd=519,qd=512,Yd=513,Zd=514,jc=515,$d=516,Kd=517,eu=518,tu=519,nu=35044,Jn="300 es",mn=2e3,yr=2001;function Jd(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function As(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Qd(){const n=As("canvas");return n.style.display="block",n}const _l={};function Cs(...n){const e="THREE."+n.shift();console.log(e,...n)}function iu(n){const e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Xe(...n){n=iu(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function lt(...n){n=iu(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function Ms(...n){const e=n.join(" ");e in _l||(_l[e]=!0,Xe(...n))}function jd(n,e,t){return new Promise(function(i,r){function s(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:i()}}setTimeout(s,t)})}const ef={[Aa]:Aa,[Ra]:Da,[La]:La,[xr]:Pa,[Ca]:Ca,[Da]:Ra,[Na]:Na,[Pa]:xr};class mi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){const i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){const i=this._listeners;if(i===void 0)return;const r=i[e];if(r!==void 0){const s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const i=t[e.type];if(i!==void 0){e.target=this;const r=i.slice(0);for(let s=0,a=r.length;s<a;s++)r[s].call(this,e);e.target=null}}}const Ht=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let xl=1234567;const pr=Math.PI/180,br=180/Math.PI;function On(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ht[n&255]+Ht[n>>8&255]+Ht[n>>16&255]+Ht[n>>24&255]+"-"+Ht[e&255]+Ht[e>>8&255]+"-"+Ht[e>>16&15|64]+Ht[e>>24&255]+"-"+Ht[t&63|128]+Ht[t>>8&255]+"-"+Ht[t>>16&255]+Ht[t>>24&255]+Ht[i&255]+Ht[i>>8&255]+Ht[i>>16&255]+Ht[i>>24&255]).toLowerCase()}function tt(n,e,t){return Math.max(e,Math.min(t,n))}function Io(n,e){return(n%e+e)%e}function tf(n,e,t,i,r){return i+(n-e)*(r-i)/(t-e)}function nf(n,e,t){return n!==e?(t-n)/(e-n):0}function mr(n,e,t){return(1-t)*n+t*e}function rf(n,e,t,i){return mr(n,e,1-Math.exp(-t*i))}function sf(n,e=1){return e-Math.abs(Io(n,e*2)-e)}function af(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function of(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function lf(n,e){return n+Math.floor(Math.random()*(e-n+1))}function cf(n,e){return n+Math.random()*(e-n)}function uf(n){return n*(.5-Math.random())}function df(n){n!==void 0&&(xl=n);let e=xl+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function ff(n){return n*pr}function hf(n){return n*br}function pf(n){return n>0&&Number.isInteger(n)&&2**Math.round(Math.log2(n))===n}function mf(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function ru(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function gf(n,e,t,i,r){const s=Math.cos,a=Math.sin,o=s(t/2),l=a(t/2),c=s((e+i)/2),u=a((e+i)/2),h=s((e-i)/2),d=a((e-i)/2),f=s((i-e)/2),g=a((i-e)/2);switch(r){case"XYX":n.set(o*u,l*h,l*d,o*c);break;case"YZY":n.set(l*d,o*u,l*h,o*c);break;case"ZXZ":n.set(l*h,l*d,o*u,o*c);break;case"XZX":n.set(o*u,l*g,l*f,o*c);break;case"YXY":n.set(l*f,o*u,l*g,o*c);break;case"ZYZ":n.set(l*g,l*f,o*u,o*c);break;default:Xe("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function Fs(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Fo(n,e){if(e.constructor===Float32Array)return n;const t=Fs(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function Uo(n,e){if(e.constructor===Float32Array)return n;const t=Fs(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}const At={DEG2RAD:pr,RAD2DEG:br,generateUUID:On,clamp:tt,euclideanModulo:Io,mapLinear:tf,inverseLerp:nf,lerp:mr,damp:rf,pingpong:sf,smoothstep:af,smootherstep:of,randInt:lf,randFloat:cf,randFloatSpread:uf,seededRandom:df,degToRad:ff,radToDeg:hf,isPowerOfTwo:pf,ceilPowerOfTwo:mf,floorPowerOfTwo:ru,setQuaternionFromProperEuler:gf,normalize:Uo,denormalize:Fo};class se{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6],this.y=r[1]*t+r[4]*i+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(tt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(tt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),r=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*i-a*r+e.x,this.y=s*r+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class $i{constructor(e=0,t=0,i=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=r}static slerpFlat(e,t,i,r,s,a,o){let l=i[r+0],c=i[r+1],u=i[r+2],h=i[r+3],d=s[a+0],f=s[a+1],g=s[a+2],x=s[a+3];if(h!==x||l!==d||c!==f||u!==g){let m=l*d+c*f+u*g+h*x;m<0&&(d=-d,f=-f,g=-g,x=-x,m=-m);let p=1-o;if(m<.9995){const _=Math.acos(m),T=Math.sin(_);p=Math.sin(p*_)/T,o=Math.sin(o*_)/T,l=l*p+d*o,c=c*p+f*o,u=u*p+g*o,h=h*p+x*o}else{l=l*p+d*o,c=c*p+f*o,u=u*p+g*o,h=h*p+x*o;const _=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=_,c*=_,u*=_,h*=_}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,i,r,s,a){const o=i[r],l=i[r+1],c=i[r+2],u=i[r+3],h=s[a],d=s[a+1],f=s[a+2],g=s[a+3];return e[t]=o*g+u*h+l*f-c*d,e[t+1]=l*g+u*d+c*h-o*f,e[t+2]=c*g+u*f+o*d-l*h,e[t+3]=u*g-o*h-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,r){return this._x=e,this._y=t,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,r=e._y,s=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),u=o(r/2),h=o(s/2),d=l(i/2),f=l(r/2),g=l(s/2);switch(a){case"XYZ":this._x=d*u*h+c*f*g,this._y=c*f*h-d*u*g,this._z=c*u*g+d*f*h,this._w=c*u*h-d*f*g;break;case"YXZ":this._x=d*u*h+c*f*g,this._y=c*f*h-d*u*g,this._z=c*u*g-d*f*h,this._w=c*u*h+d*f*g;break;case"ZXY":this._x=d*u*h-c*f*g,this._y=c*f*h+d*u*g,this._z=c*u*g+d*f*h,this._w=c*u*h-d*f*g;break;case"ZYX":this._x=d*u*h-c*f*g,this._y=c*f*h+d*u*g,this._z=c*u*g-d*f*h,this._w=c*u*h+d*f*g;break;case"YZX":this._x=d*u*h+c*f*g,this._y=c*f*h+d*u*g,this._z=c*u*g-d*f*h,this._w=c*u*h-d*f*g;break;case"XZY":this._x=d*u*h-c*f*g,this._y=c*f*h-d*u*g,this._z=c*u*g+d*f*h,this._w=c*u*h+d*f*g;break;default:Xe("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,r=Math.sin(i);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],r=t[4],s=t[8],a=t[1],o=t[5],l=t[9],c=t[2],u=t[6],h=t[10],d=i+o+h;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-l)*f,this._y=(s-c)*f,this._z=(a-r)*f}else if(i>o&&i>h){const f=2*Math.sqrt(1+i-o-h);this._w=(u-l)/f,this._x=.25*f,this._y=(r+a)/f,this._z=(s+c)/f}else if(o>h){const f=2*Math.sqrt(1+o-i-h);this._w=(s-c)/f,this._x=(r+a)/f,this._y=.25*f,this._z=(l+u)/f}else{const f=2*Math.sqrt(1+h-i-o);this._w=(a-r)/f,this._x=(s+c)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(tt(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const r=Math.min(1,t/i);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,r=e._y,s=e._z,a=e._w,o=t._x,l=t._y,c=t._z,u=t._w;return this._x=i*u+a*o+r*c-s*l,this._y=r*u+a*l+s*o-i*c,this._z=s*u+a*c+i*l-r*o,this._w=a*u-i*o-r*l-s*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,r=e._y,s=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,r=-r,s=-s,a=-a,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),u=Math.sin(c);l=Math.sin(l*c)/u,t=Math.sin(t*c)/u,this._x=this._x*l+i*t,this._y=this._y*l+r*t,this._z=this._z*l+s*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+r*t,this._z=this._z*l+s*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class O{static{this.prototype.isVector3=!0}constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Sl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Sl.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6]*r,this.y=s[1]*t+s[4]*i+s[7]*r,this.z=s[2]*t+s[5]*i+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,r=this.z,s=e.elements,a=1/(s[3]*t+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*i+s[8]*r+s[12])*a,this.y=(s[1]*t+s[5]*i+s[9]*r+s[13])*a,this.z=(s[2]*t+s[6]*i+s[10]*r+s[14])*a,this}applyQuaternion(e){const t=this.x,i=this.y,r=this.z,s=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*r-o*i),u=2*(o*t-s*r),h=2*(s*i-a*t);return this.x=t+l*c+a*h-o*u,this.y=i+l*u+o*c-s*h,this.z=r+l*h+s*u-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*i+s[8]*r,this.y=s[1]*t+s[5]*i+s[9]*r,this.z=s[2]*t+s[6]*i+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this.z=tt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this.z=tt(this.z,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(tt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,r=e.y,s=e.z,a=t.x,o=t.y,l=t.z;return this.x=r*l-s*o,this.y=s*a-i*l,this.z=i*o-r*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Zs.copy(this).projectOnVector(e),this.sub(Zs)}reflect(e){return this.sub(Zs.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(tt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,r=this.z-e.z;return t*t+i*i+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const r=Math.sin(t)*e;return this.x=r*Math.sin(i),this.y=Math.cos(t)*e,this.z=r*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Zs=new O,Sl=new $i;class Ke{static{this.prototype.isMatrix3=!0}constructor(e,t,i,r,s,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,a,o,l,c)}set(e,t,i,r,s,a,o,l,c){const u=this.elements;return u[0]=e,u[1]=r,u[2]=o,u[3]=t,u[4]=s,u[5]=l,u[6]=i,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,r=t.elements,s=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],u=i[4],h=i[7],d=i[2],f=i[5],g=i[8],x=r[0],m=r[3],p=r[6],_=r[1],T=r[4],M=r[7],E=r[2],w=r[5],v=r[8];return s[0]=a*x+o*_+l*E,s[3]=a*m+o*T+l*w,s[6]=a*p+o*M+l*v,s[1]=c*x+u*_+h*E,s[4]=c*m+u*T+h*w,s[7]=c*p+u*M+h*v,s[2]=d*x+f*_+g*E,s[5]=d*m+f*T+g*w,s[8]=d*p+f*M+g*v,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8];return t*a*u-t*o*c-i*s*u+i*o*l+r*s*c-r*a*l}invert(){const e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],h=u*a-o*c,d=o*l-u*s,f=c*s-a*l,g=t*h+i*d+r*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/g;return e[0]=h*x,e[1]=(r*c-u*i)*x,e[2]=(o*i-r*a)*x,e[3]=d*x,e[4]=(u*t-r*l)*x,e[5]=(r*s-o*t)*x,e[6]=f*x,e[7]=(i*l-c*t)*x,e[8]=(a*t-i*s)*x,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,r,s,a,o){const l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-r*c,r*l,-r*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return Ms("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply($s.makeScale(e,t)),this}rotate(e){return Ms("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply($s.makeRotation(-e)),this}translate(e,t){return Ms("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply($s.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let r=0;r<9;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const $s=new Ke,Ml=new Ke().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),yl=new Ke().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function vf(){const n={enabled:!0,workingColorSpace:Ts,spaces:{},convert:function(r,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===pt&&(r.r=Fn(r.r),r.g=Fn(r.g),r.b=Fn(r.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===pt&&(r.r=Bi(r.r),r.g=Bi(r.g),r.b=Bi(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===Nn?ws:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,a){return r.copy(this.spaces[a].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Ts]:{primaries:e,whitePoint:i,transfer:ws,toXYZ:Ml,fromXYZ:yl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Ot},outputColorSpaceConfig:{drawingBufferColorSpace:Ot}},[Ot]:{primaries:e,whitePoint:i,transfer:pt,toXYZ:Ml,fromXYZ:yl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Ot}}}),n}const st=vf();function Fn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Bi(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let vi;class _f{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{vi===void 0&&(vi=As("canvas")),vi.width=e.width,vi.height=e.height;const r=vi.getContext("2d");e instanceof ImageData?r.putImageData(e,0,0):r.drawImage(e,0,0,e.width,e.height),i=vi}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=As("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const r=i.getImageData(0,0,e.width,e.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=Fn(s[a]/255)*255;return i.putImageData(r,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Fn(t[i]/255)*255):t[i]=Fn(t[i]);return{data:t,width:e.width,height:e.height}}else return Xe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let xf=0;class Oo{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xf++}),this.uuid=On(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(Ks(r[a].image)):s.push(Ks(r[a]))}else s=Ks(r);i.url=s}return t||(e.images[this.uuid]=i),i}}function Ks(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?_f.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Xe("Texture: Unable to serialize Texture."),{})}let Sf=0;const Js=new O;class Yt extends mi{constructor(e=Yt.DEFAULT_IMAGE,t=Yt.DEFAULT_MAPPING,i=In,r=In,s=qt,a=Yn,o=pn,l=Jt,c=Yt.DEFAULT_ANISOTROPY,u=Nn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Sf++}),this.uuid=On(),this.name="",this.source=new Oo(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new se(0,0),this.repeat=new se(1,1),this.center=new se(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ke,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Js).x}get height(){return this.source.getSize(Js).y}get depth(){return this.source.getSize(Js).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const i=e[t];if(i===void 0){Xe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const r=this[t];if(r===void 0){Xe(`Texture.setValues(): property '${t}' does not exist.`);continue}r&&i&&r.isVector2&&i.isVector2||r&&i&&r.isVector3&&i.isVector3||r&&i&&r.isMatrix3&&i.isMatrix3?r.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Xc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ia:e.x=e.x-Math.floor(e.x);break;case In:e.x=e.x<0?0:1;break;case Fa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ia:e.y=e.y-Math.floor(e.y);break;case In:e.y=e.y<0?0:1;break;case Fa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Yt.DEFAULT_IMAGE=null;Yt.DEFAULT_MAPPING=Xc;Yt.DEFAULT_ANISOTROPY=1;class Et{static{this.prototype.isVector4=!0}constructor(e=0,t=0,i=0,r=1){this.x=e,this.y=t,this.z=i,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,r){return this.x=e,this.y=t,this.z=i,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,r=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*r+a[12]*s,this.y=a[1]*t+a[5]*i+a[9]*r+a[13]*s,this.z=a[2]*t+a[6]*i+a[10]*r+a[14]*s,this.w=a[3]*t+a[7]*i+a[11]*r+a[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,r,s;const l=e.elements,c=l[0],u=l[4],h=l[8],d=l[1],f=l[5],g=l[9],x=l[2],m=l[6],p=l[10];if(Math.abs(u-d)<.01&&Math.abs(h-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+x)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const T=(c+1)/2,M=(f+1)/2,E=(p+1)/2,w=(u+d)/4,v=(h+x)/4,b=(g+m)/4;return T>M&&T>E?T<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(T),r=w/i,s=v/i):M>E?M<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(M),i=w/r,s=b/r):E<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(E),i=v/s,r=b/s),this.set(i,r,s,t),this}let _=Math.sqrt((m-g)*(m-g)+(h-x)*(h-x)+(d-u)*(d-u));return Math.abs(_)<.001&&(_=1),this.x=(m-g)/_,this.y=(h-x)/_,this.z=(d-u)/_,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this.z=tt(this.z,e.z,t.z),this.w=tt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this.z=tt(this.z,e,t),this.w=tt(this.w,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(tt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Mf extends mi{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:qt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Et(0,0,e,t),this.scissorTest=!1,this.viewport=new Et(0,0,e,t),this.textures=[];const r=i.count;for(let s=0;s<r;s++)this.textures[s]=new Yt({width:e,height:t,depth:i.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:qt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=i,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const r=Object.assign({},e.textures[t].image);this.textures[t].source=new Oo(r)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class rn extends Mf{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class su extends Yt{constructor(e=null,t=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=Mt,this.minFilter=Mt,this.wrapR=In,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class yf extends Yt{constructor(e=null,t=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=Mt,this.minFilter=Mt,this.wrapR=In,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}class _t{static{this.prototype.isMatrix4=!0}constructor(e,t,i,r,s,a,o,l,c,u,h,d,f,g,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,a,o,l,c,u,h,d,f,g,x,m)}set(e,t,i,r,s,a,o,l,c,u,h,d,f,g,x,m){const p=this.elements;return p[0]=e,p[4]=t,p[8]=i,p[12]=r,p[1]=s,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=u,p[10]=h,p[14]=d,p[3]=f,p[7]=g,p[11]=x,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new _t().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,i=e.elements,r=1/_i.setFromMatrixColumn(e,0).length(),s=1/_i.setFromMatrixColumn(e,1).length(),a=1/_i.setFromMatrixColumn(e,2).length();return t[0]=i[0]*r,t[1]=i[1]*r,t[2]=i[2]*r,t[3]=0,t[4]=i[4]*s,t[5]=i[5]*s,t[6]=i[6]*s,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,r=e.y,s=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(r),c=Math.sin(r),u=Math.cos(s),h=Math.sin(s);if(e.order==="XYZ"){const d=a*u,f=a*h,g=o*u,x=o*h;t[0]=l*u,t[4]=-l*h,t[8]=c,t[1]=f+g*c,t[5]=d-x*c,t[9]=-o*l,t[2]=x-d*c,t[6]=g+f*c,t[10]=a*l}else if(e.order==="YXZ"){const d=l*u,f=l*h,g=c*u,x=c*h;t[0]=d+x*o,t[4]=g*o-f,t[8]=a*c,t[1]=a*h,t[5]=a*u,t[9]=-o,t[2]=f*o-g,t[6]=x+d*o,t[10]=a*l}else if(e.order==="ZXY"){const d=l*u,f=l*h,g=c*u,x=c*h;t[0]=d-x*o,t[4]=-a*h,t[8]=g+f*o,t[1]=f+g*o,t[5]=a*u,t[9]=x-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const d=a*u,f=a*h,g=o*u,x=o*h;t[0]=l*u,t[4]=g*c-f,t[8]=d*c+x,t[1]=l*h,t[5]=x*c+d,t[9]=f*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const d=a*l,f=a*c,g=o*l,x=o*c;t[0]=l*u,t[4]=x-d*h,t[8]=g*h+f,t[1]=h,t[5]=a*u,t[9]=-o*u,t[2]=-c*u,t[6]=f*h+g,t[10]=d-x*h}else if(e.order==="XZY"){const d=a*l,f=a*c,g=o*l,x=o*c;t[0]=l*u,t[4]=-h,t[8]=c*u,t[1]=d*h+x,t[5]=a*u,t[9]=f*h-g,t[2]=g*h-f,t[6]=o*u,t[10]=x*h+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(bf,e,Ef)}lookAt(e,t,i){const r=this.elements;return tn.subVectors(e,t),tn.lengthSq()===0&&(tn.z=1),tn.normalize(),kn.crossVectors(i,tn),kn.lengthSq()===0&&(Math.abs(i.z)===1?tn.x+=1e-4:tn.z+=1e-4,tn.normalize(),kn.crossVectors(i,tn)),kn.normalize(),Gr.crossVectors(tn,kn),r[0]=kn.x,r[4]=Gr.x,r[8]=tn.x,r[1]=kn.y,r[5]=Gr.y,r[9]=tn.y,r[2]=kn.z,r[6]=Gr.z,r[10]=tn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,r=t.elements,s=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],u=i[1],h=i[5],d=i[9],f=i[13],g=i[2],x=i[6],m=i[10],p=i[14],_=i[3],T=i[7],M=i[11],E=i[15],w=r[0],v=r[4],b=r[8],N=r[12],R=r[1],C=r[5],L=r[9],U=r[13],P=r[2],z=r[6],W=r[10],B=r[14],ne=r[3],G=r[7],Y=r[11],ee=r[15];return s[0]=a*w+o*R+l*P+c*ne,s[4]=a*v+o*C+l*z+c*G,s[8]=a*b+o*L+l*W+c*Y,s[12]=a*N+o*U+l*B+c*ee,s[1]=u*w+h*R+d*P+f*ne,s[5]=u*v+h*C+d*z+f*G,s[9]=u*b+h*L+d*W+f*Y,s[13]=u*N+h*U+d*B+f*ee,s[2]=g*w+x*R+m*P+p*ne,s[6]=g*v+x*C+m*z+p*G,s[10]=g*b+x*L+m*W+p*Y,s[14]=g*N+x*U+m*B+p*ee,s[3]=_*w+T*R+M*P+E*ne,s[7]=_*v+T*C+M*z+E*G,s[11]=_*b+T*L+M*W+E*Y,s[15]=_*N+T*U+M*B+E*ee,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],r=e[8],s=e[12],a=e[1],o=e[5],l=e[9],c=e[13],u=e[2],h=e[6],d=e[10],f=e[14],g=e[3],x=e[7],m=e[11],p=e[15],_=l*f-c*d,T=o*f-c*h,M=o*d-l*h,E=a*f-c*u,w=a*d-l*u,v=a*h-o*u;return t*(x*_-m*T+p*M)-i*(g*_-m*E+p*w)+r*(g*T-x*E+p*v)-s*(g*M-x*w+m*v)}determinantAffine(){const e=this.elements,t=e[0],i=e[4],r=e[8],s=e[1],a=e[5],o=e[9],l=e[2],c=e[6],u=e[10];return t*(a*u-o*c)-i*(s*u-o*l)+r*(s*c-a*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],h=e[9],d=e[10],f=e[11],g=e[12],x=e[13],m=e[14],p=e[15],_=t*o-i*a,T=t*l-r*a,M=t*c-s*a,E=i*l-r*o,w=i*c-s*o,v=r*c-s*l,b=u*x-h*g,N=u*m-d*g,R=u*p-f*g,C=h*m-d*x,L=h*p-f*x,U=d*p-f*m,P=_*U-T*L+M*C+E*R-w*N+v*b;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const z=1/P;return e[0]=(o*U-l*L+c*C)*z,e[1]=(r*L-i*U-s*C)*z,e[2]=(x*v-m*w+p*E)*z,e[3]=(d*w-h*v-f*E)*z,e[4]=(l*R-a*U-c*N)*z,e[5]=(t*U-r*R+s*N)*z,e[6]=(m*M-g*v-p*T)*z,e[7]=(u*v-d*M+f*T)*z,e[8]=(a*L-o*R+c*b)*z,e[9]=(i*R-t*L-s*b)*z,e[10]=(g*w-x*M+p*_)*z,e[11]=(h*M-u*w-f*_)*z,e[12]=(o*N-a*C-l*b)*z,e[13]=(t*C-i*N+r*b)*z,e[14]=(x*T-g*E-m*_)*z,e[15]=(u*E-h*T+d*_)*z,this}scale(e){const t=this.elements,i=e.x,r=e.y,s=e.z;return t[0]*=i,t[4]*=r,t[8]*=s,t[1]*=i,t[5]*=r,t[9]*=s,t[2]*=i,t[6]*=r,t[10]*=s,t[3]*=i,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,r))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),r=Math.sin(t),s=1-i,a=e.x,o=e.y,l=e.z,c=s*a,u=s*o;return this.set(c*a+i,c*o-r*l,c*l+r*o,0,c*o+r*l,u*o+i,u*l-r*a,0,c*l-r*o,u*l+r*a,s*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,r,s,a){return this.set(1,i,s,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,i){const r=this.elements,s=t._x,a=t._y,o=t._z,l=t._w,c=s+s,u=a+a,h=o+o,d=s*c,f=s*u,g=s*h,x=a*u,m=a*h,p=o*h,_=l*c,T=l*u,M=l*h,E=i.x,w=i.y,v=i.z;return r[0]=(1-(x+p))*E,r[1]=(f+M)*E,r[2]=(g-T)*E,r[3]=0,r[4]=(f-M)*w,r[5]=(1-(d+p))*w,r[6]=(m+_)*w,r[7]=0,r[8]=(g+T)*v,r[9]=(m-_)*v,r[10]=(1-(d+x))*v,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,i){const r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];const s=this.determinantAffine();if(s===0)return i.set(1,1,1),t.identity(),this;let a=_i.set(r[0],r[1],r[2]).length();const o=_i.set(r[4],r[5],r[6]).length(),l=_i.set(r[8],r[9],r[10]).length();s<0&&(a=-a),un.copy(this);const c=1/a,u=1/o,h=1/l;return un.elements[0]*=c,un.elements[1]*=c,un.elements[2]*=c,un.elements[4]*=u,un.elements[5]*=u,un.elements[6]*=u,un.elements[8]*=h,un.elements[9]*=h,un.elements[10]*=h,t.setFromRotationMatrix(un),i.x=a,i.y=o,i.z=l,this}makePerspective(e,t,i,r,s,a,o=mn,l=!1){const c=this.elements,u=2*s/(t-e),h=2*s/(i-r),d=(t+e)/(t-e),f=(i+r)/(i-r);let g,x;if(l)g=s/(a-s),x=a*s/(a-s);else if(o===mn)g=-(a+s)/(a-s),x=-2*a*s/(a-s);else if(o===yr)g=-a/(a-s),x=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,r,s,a,o=mn,l=!1){const c=this.elements,u=2/(t-e),h=2/(i-r),d=-(t+e)/(t-e),f=-(i+r)/(i-r);let g,x;if(l)g=1/(a-s),x=a/(a-s);else if(o===mn)g=-2/(a-s),x=-(a+s)/(a-s);else if(o===yr)g=-1/(a-s),x=-s/(a-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=h,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let r=0;r<16;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}}const _i=new O,un=new _t,bf=new O(0,0,0),Ef=new O(1,1,1),kn=new O,Gr=new O,tn=new O,bl=new _t,El=new $i;class Qn{constructor(e=0,t=0,i=0,r=Qn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,r=this._order){return this._x=e,this._y=t,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const r=e.elements,s=r[0],a=r[4],o=r[8],l=r[1],c=r[5],u=r[9],h=r[2],d=r[6],f=r[10];switch(t){case"XYZ":this._y=Math.asin(tt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-tt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,s),this._z=0);break;case"ZXY":this._x=Math.asin(tt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-tt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(tt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,s)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-tt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-u,f),this._y=0);break;default:Xe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return bl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(bl,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return El.setFromEuler(this),this.setFromQuaternion(El,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Qn.DEFAULT_ORDER="XYZ";class au{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Tf=0;const Tl=new O,xi=new $i,Cn=new _t,Vr=new O,ji=new O,wf=new O,Af=new $i,wl=new O(1,0,0),Al=new O(0,1,0),Cl=new O(0,0,1),Rl={type:"added"},Cf={type:"removed"},Si={type:"childadded",child:null},Qs={type:"childremoved",child:null};class Ft extends mi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Tf++}),this.uuid=On(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ft.DEFAULT_UP.clone();const e=new O,t=new Qn,i=new $i,r=new O(1,1,1);function s(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(s),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new _t},normalMatrix:{value:new Ke}}),this.matrix=new _t,this.matrixWorld=new _t,this.matrixAutoUpdate=Ft.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ft.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new au,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return xi.setFromAxisAngle(e,t),this.quaternion.multiply(xi),this}rotateOnWorldAxis(e,t){return xi.setFromAxisAngle(e,t),this.quaternion.premultiply(xi),this}rotateX(e){return this.rotateOnAxis(wl,e)}rotateY(e){return this.rotateOnAxis(Al,e)}rotateZ(e){return this.rotateOnAxis(Cl,e)}translateOnAxis(e,t){return Tl.copy(e).applyQuaternion(this.quaternion),this.position.add(Tl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(wl,e)}translateY(e){return this.translateOnAxis(Al,e)}translateZ(e){return this.translateOnAxis(Cl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Cn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Vr.copy(e):Vr.set(e,t,i);const r=this.parent;this.updateWorldMatrix(!0,!1),ji.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Cn.lookAt(ji,Vr,this.up):Cn.lookAt(Vr,ji,this.up),this.quaternion.setFromRotationMatrix(Cn),r&&(Cn.extractRotation(r.matrixWorld),xi.setFromRotationMatrix(Cn),this.quaternion.premultiply(xi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(lt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Rl),Si.child=e,this.dispatchEvent(Si),Si.child=null):lt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Cf),Qs.child=e,this.dispatchEvent(Qs),Qs.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Cn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Cn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Cn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Rl),Si.child=e,this.dispatchEvent(Si),Si.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,r=this.children.length;i<r;i++){const a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ji,e,wf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ji,Af,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,i=e.y,r=e.z,s=this.matrix.elements;s[12]+=t-s[0]*t-s[4]*i-s[8]*r,s[13]+=i-s[1]*t-s[5]*i-s[9]*r,s[14]+=r-s[2]*t-s[6]*i-s[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){const r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){const s=this.children;for(let a=0,o=s.length;a<o;a++)s[a].updateWorldMatrix(!1,!0,i)}}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(o=>({...o})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const h=l[c];s(e.shapes,h)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));r.material=o}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];r.animations.push(s(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),u=a(e.images),h=a(e.shapes),d=a(e.skeletons),f=a(e.animations),g=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),h.length>0&&(i.shapes=h),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),g.length>0&&(i.nodes=g)}return i.object=r,i;function a(o){const l=[];for(const c in o){const u=o[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const r=e.children[i];this.add(r.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}Ft.DEFAULT_UP=new O(0,1,0);Ft.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ft.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class yn extends Ft{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Rf={type:"move"};class js{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new yn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new yn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new yn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let r=null,s=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const x of e.hand.values()){const m=t.getJointPose(x,i),p=this._getHandJoint(c,x);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Rf)))}return o!==null&&(o.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new yn;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}const ou={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Hn={h:0,s:0,l:0},Wr={h:0,s:0,l:0};function ea(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class Ie{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ot){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,st.colorSpaceToWorking(this,t),this}setRGB(e,t,i,r=st.workingColorSpace){return this.r=e,this.g=t,this.b=i,st.colorSpaceToWorking(this,r),this}setHSL(e,t,i,r=st.workingColorSpace){if(e=Io(e,1),t=tt(t,0,1),i=tt(i,0,1),t===0)this.r=this.g=this.b=i;else{const s=i<=.5?i*(1+t):i+t-i*t,a=2*i-s;this.r=ea(a,s,e+1/3),this.g=ea(a,s,e),this.b=ea(a,s,e-1/3)}return st.colorSpaceToWorking(this,r),this}setStyle(e,t=Ot){function i(s){s!==void 0&&parseFloat(s)<1&&Xe("Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,t);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:Xe("Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);Xe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ot){const i=ou[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Xe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Fn(e.r),this.g=Fn(e.g),this.b=Fn(e.b),this}copyLinearToSRGB(e){return this.r=Bi(e.r),this.g=Bi(e.g),this.b=Bi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ot){return st.workingToColorSpace(Gt.copy(this),e),Math.round(tt(Gt.r*255,0,255))*65536+Math.round(tt(Gt.g*255,0,255))*256+Math.round(tt(Gt.b*255,0,255))}getHexString(e=Ot){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=st.workingColorSpace){st.workingToColorSpace(Gt.copy(this),t);const i=Gt.r,r=Gt.g,s=Gt.b,a=Math.max(i,r,s),o=Math.min(i,r,s);let l,c;const u=(o+a)/2;if(o===a)l=0,c=0;else{const h=a-o;switch(c=u<=.5?h/(a+o):h/(2-a-o),a){case i:l=(r-s)/h+(r<s?6:0);break;case r:l=(s-i)/h+2;break;case s:l=(i-r)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=st.workingColorSpace){return st.workingToColorSpace(Gt.copy(this),t),e.r=Gt.r,e.g=Gt.g,e.b=Gt.b,e}getStyle(e=Ot){st.workingToColorSpace(Gt.copy(this),e);const t=Gt.r,i=Gt.g,r=Gt.b;return e!==Ot?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(e,t,i){return this.getHSL(Hn),this.setHSL(Hn.h+e,Hn.s+t,Hn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Hn),e.getHSL(Wr);const i=mr(Hn.h,Wr.h,t),r=mr(Hn.s,Wr.s,t),s=mr(Hn.l,Wr.l,t);return this.setHSL(i,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*i+s[6]*r,this.g=s[1]*t+s[4]*i+s[7]*r,this.b=s[2]*t+s[5]*i+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Gt=new Ie;Ie.NAMES=ou;class lu extends Ft{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Qn,this.environmentIntensity=1,this.environmentRotation=new Qn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const dn=new O,Rn=new O,ta=new O,Ln=new O,Mi=new O,yi=new O,Ll=new O,na=new O,ia=new O,ra=new O,sa=new Et,aa=new Et,oa=new Et;class on{constructor(e=new O,t=new O,i=new O){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,r){r.subVectors(i,t),dn.subVectors(e,t),r.cross(dn);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,i,r,s){dn.subVectors(r,t),Rn.subVectors(i,t),ta.subVectors(e,t);const a=dn.dot(dn),o=dn.dot(Rn),l=dn.dot(ta),c=Rn.dot(Rn),u=Rn.dot(ta),h=a*c-o*o;if(h===0)return s.set(0,0,0),null;const d=1/h,f=(c*l-o*u)*d,g=(a*u-o*l)*d;return s.set(1-f-g,g,f)}static containsPoint(e,t,i,r){return this.getBarycoord(e,t,i,r,Ln)===null?!1:Ln.x>=0&&Ln.y>=0&&Ln.x+Ln.y<=1}static getInterpolation(e,t,i,r,s,a,o,l){return this.getBarycoord(e,t,i,r,Ln)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Ln.x),l.addScaledVector(a,Ln.y),l.addScaledVector(o,Ln.z),l)}static getInterpolatedAttribute(e,t,i,r,s,a){return sa.setScalar(0),aa.setScalar(0),oa.setScalar(0),sa.fromBufferAttribute(e,t),aa.fromBufferAttribute(e,i),oa.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(sa,s.x),a.addScaledVector(aa,s.y),a.addScaledVector(oa,s.z),a}static isFrontFacing(e,t,i,r){return dn.subVectors(i,t),Rn.subVectors(e,t),dn.cross(Rn).dot(r)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,r){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,i,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return dn.subVectors(this.c,this.b),Rn.subVectors(this.a,this.b),dn.cross(Rn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return on.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return on.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,r,s){return on.getInterpolation(e,this.a,this.b,this.c,t,i,r,s)}containsPoint(e){return on.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return on.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,r=this.b,s=this.c;let a,o;Mi.subVectors(r,i),yi.subVectors(s,i),na.subVectors(e,i);const l=Mi.dot(na),c=yi.dot(na);if(l<=0&&c<=0)return t.copy(i);ia.subVectors(e,r);const u=Mi.dot(ia),h=yi.dot(ia);if(u>=0&&h<=u)return t.copy(r);const d=l*h-u*c;if(d<=0&&l>=0&&u<=0&&l-u>0)return a=l/(l-u),t.copy(i).addScaledVector(Mi,a);ra.subVectors(e,s);const f=Mi.dot(ra),g=yi.dot(ra);if(g>=0&&f<=g)return t.copy(s);const x=f*c-l*g;if(x<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(i).addScaledVector(yi,o);const m=u*g-f*h;if(m<=0&&h-u>=0&&f-g>=0)return Ll.subVectors(s,r),o=(h-u)/(h-u+(f-g)),t.copy(r).addScaledVector(Ll,o);const p=1/(m+x+d);return a=x*p,o=d*p,t.copy(i).addScaledVector(Mi,a).addScaledVector(yi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class Ir{constructor(e=new O(1/0,1/0,1/0),t=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(fn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(fn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=fn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const s=i.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,fn):fn.fromBufferAttribute(s,a),fn.applyMatrix4(e.matrixWorld),this.expandByPoint(fn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Xr.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Xr.copy(i.boundingBox)),Xr.applyMatrix4(e.matrixWorld),this.union(Xr)}const r=e.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,fn),fn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(er),qr.subVectors(this.max,er),bi.subVectors(e.a,er),Ei.subVectors(e.b,er),Ti.subVectors(e.c,er),Gn.subVectors(Ei,bi),Vn.subVectors(Ti,Ei),ni.subVectors(bi,Ti);let t=[0,-Gn.z,Gn.y,0,-Vn.z,Vn.y,0,-ni.z,ni.y,Gn.z,0,-Gn.x,Vn.z,0,-Vn.x,ni.z,0,-ni.x,-Gn.y,Gn.x,0,-Vn.y,Vn.x,0,-ni.y,ni.x,0];return!la(t,bi,Ei,Ti,qr)||(t=[1,0,0,0,1,0,0,0,1],!la(t,bi,Ei,Ti,qr))?!1:(Yr.crossVectors(Gn,Vn),t=[Yr.x,Yr.y,Yr.z],la(t,bi,Ei,Ti,qr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,fn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(fn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Pn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Pn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Pn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Pn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Pn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Pn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Pn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Pn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Pn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const Pn=[new O,new O,new O,new O,new O,new O,new O,new O],fn=new O,Xr=new Ir,bi=new O,Ei=new O,Ti=new O,Gn=new O,Vn=new O,ni=new O,er=new O,qr=new O,Yr=new O,ii=new O;function la(n,e,t,i,r){for(let s=0,a=n.length-3;s<=a;s+=3){ii.fromArray(n,s);const o=r.x*Math.abs(ii.x)+r.y*Math.abs(ii.y)+r.z*Math.abs(ii.z),l=e.dot(ii),c=t.dot(ii),u=i.dot(ii);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}const wt=new O,Zr=new se;let Lf=0;class $n extends mi{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Lf++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=nu,this.updateRanges=[],this.gpuType=Mn,this.version=0,this._normalizationScale=e!==void 0?Fs(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[i+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Zr.fromBufferAttribute(this,t),Zr.applyMatrix3(e),this.setXY(t,Zr.x,Zr.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)wt.fromBufferAttribute(this,t),wt.applyMatrix3(e),this.setXYZ(t,wt.x,wt.y,wt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)wt.fromBufferAttribute(this,t),wt.applyMatrix4(e),this.setXYZ(t,wt.x,wt.y,wt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)wt.fromBufferAttribute(this,t),wt.applyNormalMatrix(e),this.setXYZ(t,wt.x,wt.y,wt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)wt.fromBufferAttribute(this,t),wt.transformDirection(e),this.setXYZ(t,wt.x,wt.y,wt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this}setXYZW(e,t,i,r,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),r=this._normalize(r),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Fo(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):Uo(e,this.array)}}class cu extends $n{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class uu extends $n{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class ut extends $n{constructor(e,t,i){super(new Float32Array(e),t,i)}}const Pf=new Ir,tr=new O,ca=new O;class Bo{constructor(e=new O,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):Pf.setFromPoints(e).getCenter(i);let r=0;for(let s=0,a=e.length;s<a;s++)r=Math.max(r,i.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;tr.subVectors(e,this.center);const t=tr.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),r=(i-this.radius)*.5;this.center.addScaledVector(tr,r/i),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ca.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(tr.copy(e.center).add(ca)),this.expandByPoint(tr.copy(e.center).sub(ca))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let Df=0;const an=new _t,ua=new Ft,wi=new O,nn=new Ir,nr=new Ir,It=new O;class Bt extends mi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Df++}),this.uuid=On(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Jd(e)?uu:cu)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const s=new Ke().getNormalMatrix(e);i.applyNormalMatrix(s),i.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return an.makeRotationFromQuaternion(e),this.applyMatrix4(an),this}rotateX(e){return an.makeRotationX(e),this.applyMatrix4(an),this}rotateY(e){return an.makeRotationY(e),this.applyMatrix4(an),this}rotateZ(e){return an.makeRotationZ(e),this.applyMatrix4(an),this}translate(e,t,i){return an.makeTranslation(e,t,i),this.applyMatrix4(an),this}scale(e,t,i){return an.makeScale(e,t,i),this.applyMatrix4(an),this}lookAt(e){return ua.lookAt(e),ua.updateMatrix(),this.applyMatrix4(ua.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(wi).negate(),this.translate(wi.x,wi.y,wi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const i=[];for(let r=0,s=e.length;r<s;r++){const a=e[r];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ut(i,3))}else{const i=Math.min(e.length,t.count);for(let r=0;r<i;r++){const s=e[r];t.setXYZ(r,s.x,s.y,s.z||0)}e.length>t.count&&Xe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ir);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){lt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,r=t.length;i<r;i++){const s=t[i];nn.setFromBufferAttribute(s),this.morphTargetsRelative?(It.addVectors(this.boundingBox.min,nn.min),this.boundingBox.expandByPoint(It),It.addVectors(this.boundingBox.max,nn.max),this.boundingBox.expandByPoint(It)):(this.boundingBox.expandByPoint(nn.min),this.boundingBox.expandByPoint(nn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&lt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Bo);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){lt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(e){const i=this.boundingSphere.center;if(nn.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){const o=t[s];nr.setFromBufferAttribute(o),this.morphTargetsRelative?(It.addVectors(nn.min,nr.min),nn.expandByPoint(It),It.addVectors(nn.max,nr.max),nn.expandByPoint(It)):(nn.expandByPoint(nr.min),nn.expandByPoint(nr.max))}nn.getCenter(i);let r=0;for(let s=0,a=e.count;s<a;s++)It.fromBufferAttribute(e,s),r=Math.max(r,i.distanceToSquared(It));if(t)for(let s=0,a=t.length;s<a;s++){const o=t[s],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)It.fromBufferAttribute(o,c),l&&(wi.fromBufferAttribute(e,c),It.add(wi)),r=Math.max(r,i.distanceToSquared(It))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&lt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){lt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.position,r=t.normal,s=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new $n(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(i.count);for(let N=0;N<i.count;N++)o[N]=new O,l[N]=new O;const u=new O,h=new O,d=new O,f=new se,g=new se,x=new se,m=new O,p=new O;function _(N,R,C){c[N]=c[R]=c[C]=1,u.fromBufferAttribute(i,N),h.fromBufferAttribute(i,R),d.fromBufferAttribute(i,C),f.fromBufferAttribute(s,N),g.fromBufferAttribute(s,R),x.fromBufferAttribute(s,C),h.sub(u),d.sub(u),g.sub(f),x.sub(f);const L=1/(g.x*x.y-x.x*g.y);isFinite(L)&&(m.copy(h).multiplyScalar(x.y).addScaledVector(d,-g.y).multiplyScalar(L),p.copy(d).multiplyScalar(g.x).addScaledVector(h,-x.x).multiplyScalar(L),o[N].add(m),o[R].add(m),o[C].add(m),l[N].add(p),l[R].add(p),l[C].add(p))}let T=this.groups;T.length===0&&(T=[{start:0,count:e.count}]);for(let N=0,R=T.length;N<R;++N){const C=T[N],L=C.start,U=C.count;for(let P=L,z=L+U;P<z;P+=3)_(e.getX(P+0),e.getX(P+1),e.getX(P+2))}const M=new O,E=new O,w=new O,v=new O;function b(N){w.fromBufferAttribute(r,N),v.copy(w);const R=o[N];M.copy(R),M.sub(w.multiplyScalar(w.dot(R))).normalize(),E.crossVectors(v,R);const L=E.dot(l[N])<0?-1:1;a.setXYZW(N,M.x,M.y,M.z,L)}for(let N=0,R=i.count;N<R;++N)c[N]&&b(N);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new $n(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);const r=new O,s=new O,a=new O,o=new O,l=new O,c=new O,u=new O,h=new O;if(e)for(let d=0,f=e.count;d<f;d+=3){const g=e.getX(d+0),x=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,g),s.fromBufferAttribute(t,x),a.fromBufferAttribute(t,m),u.subVectors(a,s),h.subVectors(r,s),u.cross(h),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,m),o.add(u),l.add(u),c.add(u),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)r.fromBufferAttribute(t,d+0),s.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),u.subVectors(a,s),h.subVectors(r,s),u.cross(h),i.setXYZ(d+0,u.x,u.y,u.z),i.setXYZ(d+1,u.x,u.y,u.z),i.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)It.fromBufferAttribute(e,t),It.normalize(),e.setXYZ(t,It.x,It.y,It.z)}toNonIndexed(){function e(o,l){const c=o.array,u=o.itemSize,h=o.normalized,d=new c.constructor(l.length*u);let f=0,g=0;for(let x=0,m=l.length;x<m;x++){o.isInterleavedBufferAttribute?f=l[x]*o.data.stride+o.offset:f=l[x]*u;for(let p=0;p<u;p++)d[g++]=c[f++]}return new $n(d,u,h)}if(this.index===null)return Xe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Bt,i=this.index.array,r=this.attributes;for(const o in r){const l=r[o],c=e(l,i);t.setAttribute(o,c)}const s=this.morphAttributes;for(const o in s){const l=[],c=s[o];for(let u=0,h=c.length;u<h;u++){const d=c[u],f=e(d,i);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const l in i){const c=i[l];e.data.attributes[l]=c.toJSON(e.data)}const r={};let s=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let h=0,d=c.length;h<d;h++){const f=c[h];u.push(f.toJSON(e.data))}u.length>0&&(r[l]=u,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone());const r=e.attributes;for(const c in r){const u=r[c];this.setAttribute(c,u.clone(t))}const s=e.morphAttributes;for(const c in s){const u=[],h=s[c];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,u=a.length;c<u;c++){const h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Nf{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=nu,this.updateRanges=[],this.version=0,this.uuid=On()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let r=0,s=this.stride;r<s;r++)this.array[e+r]=t.array[i+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});const t=Pl(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);const i=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(i,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});const t=Pl(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const i={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}}function Pl(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=On()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}const $t=new O;class Rs{constructor(e,t,i,r=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=r,this._normalizationScale=e!==void 0?Fs(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)$t.fromBufferAttribute(this,t),$t.applyMatrix4(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)$t.fromBufferAttribute(this,t),$t.applyNormalMatrix(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)$t.fromBufferAttribute(this,t),$t.transformDirection(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=r,this}setXYZW(e,t,i,r,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),r=this._normalize(r),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=r,this.data.array[e+3]=s,this}clone(e){if(e===void 0){Cs("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let i=0;i<this.count;i++){const r=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[r+s])}return new $n(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new Rs(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Cs("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let i=0;i<this.count;i++){const r=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[r+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Fo(e,this.data.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):Uo(e,this.data.array)}}const da=new O,If=new O,Ff=new Ke;class Xn{constructor(e=new O(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,r){return this.normal.set(e,t,i),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const r=da.subVectors(i,t).cross(If.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){const r=e.delta(da),s=this.normal.dot(r);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/s;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||Ff.getNormalMatrix(e),r=this.coplanarPoint(da).applyMatrix4(e),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let Uf=0;class Ki extends mi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Uf++}),this.uuid=On(),this.name="",this.type="Material",this.blending=hr,this.side=ui,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Fc,this.blendDst=Uc,this.blendEquation=Ii,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ie(0,0,0),this.blendAlpha=0,this.depthFunc=xr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Xd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ys,this.stencilZFail=Ys,this.stencilZPass=Ys,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){Xe(`Material: parameter '${t}' has value of undefined.`);continue}const r=this[t];if(r===void 0){Xe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector2&&i&&i.isVector2||r&&r.isEuler&&i&&i.isEuler||r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){const a=[];for(const o in s){const l=s[o];delete l.metadata,a.push(l)}return a}if(t){const s=r(e.textures),a=r(e.images);s.length>0&&(i.textures=s),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ie().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Xn().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new se().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new se().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const r=t.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=t[s].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class zo extends Ki{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ie(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let Ai;const ir=new O,Ci=new O,Ri=new O,Li=new se,rr=new se,du=new _t,$r=new O,sr=new O,Kr=new O,Dl=new se,fa=new se,Nl=new se;class fu extends Ft{constructor(e=new zo){if(super(),this.isSprite=!0,this.type="Sprite",Ai===void 0){Ai=new Bt;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Nf(t,5);Ai.setIndex([0,1,2,0,2,3]),Ai.setAttribute("position",new Rs(i,3,0,!1)),Ai.setAttribute("uv",new Rs(i,2,3,!1))}this.geometry=Ai,this.material=e,this.center=new se(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&lt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Ci.setFromMatrixScale(this.matrixWorld),du.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Ri.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Ci.multiplyScalar(-Ri.z);const i=this.material.rotation;let r,s;i!==0&&(s=Math.cos(i),r=Math.sin(i));const a=this.center;Jr($r.set(-.5,-.5,0),Ri,a,Ci,r,s),Jr(sr.set(.5,-.5,0),Ri,a,Ci,r,s),Jr(Kr.set(.5,.5,0),Ri,a,Ci,r,s),Dl.set(0,0),fa.set(1,0),Nl.set(1,1);let o=e.ray.intersectTriangle($r,sr,Kr,!1,ir);if(o===null&&(Jr(sr.set(-.5,.5,0),Ri,a,Ci,r,s),fa.set(0,1),o=e.ray.intersectTriangle($r,Kr,sr,!1,ir),o===null))return;const l=e.ray.origin.distanceTo(ir);l<e.near||l>e.far||t.push({distance:l,point:ir.clone(),uv:on.getInterpolation(ir,$r,sr,Kr,Dl,fa,Nl,new se),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){const t=super.toJSON(e);return t.object.center=this.center.toArray(),t}}function Jr(n,e,t,i,r,s){Li.subVectors(n,t).addScalar(.5).multiply(i),r!==void 0?(rr.x=s*Li.x-r*Li.y,rr.y=r*Li.x+s*Li.y):rr.copy(Li),n.copy(e),n.x+=rr.x,n.y+=rr.y,n.applyMatrix4(du)}const Dn=new O,ha=new O,Qr=new O,jr=new O;class Of{constructor(e=new O,t=new O(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Dn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Dn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Dn.copy(this.origin).addScaledVector(this.direction,t),Dn.distanceToSquared(e))}distanceSqToSegment(e,t,i,r){ha.copy(e).add(t).multiplyScalar(.5),Qr.copy(t).sub(e).normalize(),jr.copy(this.origin).sub(ha);const s=e.distanceTo(t)*.5,a=-this.direction.dot(Qr),o=jr.dot(this.direction),l=-jr.dot(Qr),c=jr.lengthSq(),u=Math.abs(1-a*a);let h,d,f,g;if(u>0)if(h=a*l-o,d=a*o-l,g=s*u,h>=0)if(d>=-g)if(d<=g){const x=1/u;h*=x,d*=x,f=h*(h+a*d+2*o)+d*(a*h+d+2*l)+c}else d=s,h=Math.max(0,-(a*d+o)),f=-h*h+d*(d+2*l)+c;else d=-s,h=Math.max(0,-(a*d+o)),f=-h*h+d*(d+2*l)+c;else d<=-g?(h=Math.max(0,-(-a*s+o)),d=h>0?-s:Math.min(Math.max(-s,-l),s),f=-h*h+d*(d+2*l)+c):d<=g?(h=0,d=Math.min(Math.max(-s,-l),s),f=d*(d+2*l)+c):(h=Math.max(0,-(a*s+o)),d=h>0?s:Math.min(Math.max(-s,-l),s),f=-h*h+d*(d+2*l)+c);else d=a>0?-s:s,h=Math.max(0,-(a*d+o)),f=-h*h+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,h),r&&r.copy(ha).addScaledVector(Qr,d),f}intersectSphere(e,t){if(e.radius<0)return null;Dn.subVectors(e.center,this.origin);const i=Dn.dot(this.direction),r=Dn.dot(Dn)-i*i,s=e.radius*e.radius;if(r>s)return null;const a=Math.sqrt(s-r),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,r,s,a,o,l;const c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return c>=0?(i=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(i=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),u>=0?(s=(e.min.y-d.y)*u,a=(e.max.y-d.y)*u):(s=(e.max.y-d.y)*u,a=(e.min.y-d.y)*u),i>a||s>r||((s>i||isNaN(i))&&(i=s),(a<r||isNaN(r))&&(r=a),h>=0?(o=(e.min.z-d.z)*h,l=(e.max.z-d.z)*h):(o=(e.max.z-d.z)*h,l=(e.min.z-d.z)*h),i>l||o>r)||((o>i||i!==i)&&(i=o),(l<r||r!==r)&&(r=l),r<0)?null:this.at(i>=0?i:r,t)}intersectsBox(e){return this.intersectBox(e,Dn)!==null}intersectTriangle(e,t,i,r,s){const a=this.origin,o=this.direction,l=o.x,c=o.y,u=o.z,h=e.x-a.x,d=e.y-a.y,f=e.z-a.z,g=t.x-a.x,x=t.y-a.y,m=t.z-a.z,p=i.x-a.x,_=i.y-a.y,T=i.z-a.z,M=Math.abs(l),E=Math.abs(c),w=Math.abs(u);let v,b,N,R,C,L,U,P,z,W,B,ne;if(M>=E&&M>=w?(N=l,L=h,z=g,ne=p,l>=0?(v=c,b=u,R=d,C=f,U=x,P=m,W=_,B=T):(v=u,b=c,R=f,C=d,U=m,P=x,W=T,B=_)):E>=w?(N=c,L=d,z=x,ne=_,c>=0?(v=u,b=l,R=f,C=h,U=m,P=g,W=T,B=p):(v=l,b=u,R=h,C=f,U=g,P=m,W=p,B=T)):(N=u,L=f,z=m,ne=T,u>=0?(v=l,b=c,R=h,C=d,U=g,P=x,W=p,B=_):(v=c,b=l,R=d,C=h,U=x,P=g,W=_,B=p)),N===0)return null;const G=v/N,Y=b/N,ee=1/N,Te=R-G*L,Ce=C-Y*L,Z=U-G*z,fe=P-Y*z,we=W-G*ne,Fe=B-Y*ne,ce=we*fe-Fe*Z,pe=Te*Fe-Ce*we,Pe=Z*Ce-fe*Te;if(r){if(ce<0||pe<0||Pe<0)return null}else if((ce<0||pe<0||Pe<0)&&(ce>0||pe>0||Pe>0))return null;const Me=ce+pe+Pe;if(Me===0)return null;const Re=ee*(ce*L+pe*z+Pe*ne);return(Me>0?Re<0:Re>0)?null:this.at(Re/Me,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class po extends Ki{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ie(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.combine=Oc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Il=new _t,ri=new Of,es=new Bo,Fl=new O,ts=new O,ns=new O,is=new O,pa=new O,rs=new O,Ul=new O,ss=new O;class yt extends Ft{constructor(e=new Bt,t=new po){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){const i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(r,e);const o=this.morphTargetInfluences;if(s&&o){rs.set(0,0,0);for(let l=0,c=s.length;l<c;l++){const u=o[l],h=s[l];u!==0&&(pa.fromBufferAttribute(h,e),a?rs.addScaledVector(pa,u):rs.addScaledVector(pa.sub(t),u))}t.add(rs)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),es.copy(i.boundingSphere),es.applyMatrix4(s),ri.copy(e.ray).recast(e.near),!(es.containsPoint(ri.origin)===!1&&(ri.intersectSphere(es,Fl)===null||ri.origin.distanceToSquared(Fl)>(e.far-e.near)**2))&&(Il.copy(s).invert(),ri.copy(e.ray).applyMatrix4(Il),!(i.boundingBox!==null&&ri.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,ri)))}_computeIntersections(e,t,i){let r;const s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,u=s.attributes.uv1,h=s.attributes.normal,d=s.groups,f=s.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,x=d.length;g<x;g++){const m=d[g],p=a[m.materialIndex],_=Math.max(m.start,f.start),T=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let M=_,E=T;M<E;M+=3){const w=o.getX(M),v=o.getX(M+1),b=o.getX(M+2);r=as(this,p,e,i,c,u,h,w,v,b),r&&(r.faceIndex=Math.floor(M/3),r.face.materialIndex=m.materialIndex,t.push(r))}}else{const g=Math.max(0,f.start),x=Math.min(o.count,f.start+f.count);for(let m=g,p=x;m<p;m+=3){const _=o.getX(m),T=o.getX(m+1),M=o.getX(m+2);r=as(this,a,e,i,c,u,h,_,T,M),r&&(r.faceIndex=Math.floor(m/3),t.push(r))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,x=d.length;g<x;g++){const m=d[g],p=a[m.materialIndex],_=Math.max(m.start,f.start),T=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let M=_,E=T;M<E;M+=3){const w=M,v=M+1,b=M+2;r=as(this,p,e,i,c,u,h,w,v,b),r&&(r.faceIndex=Math.floor(M/3),r.face.materialIndex=m.materialIndex,t.push(r))}}else{const g=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let m=g,p=x;m<p;m+=3){const _=m,T=m+1,M=m+2;r=as(this,a,e,i,c,u,h,_,T,M),r&&(r.faceIndex=Math.floor(m/3),t.push(r))}}}}function Bf(n,e,t,i,r,s,a,o){let l;if(e.side===Qt?l=i.intersectTriangle(a,s,r,!0,o):l=i.intersectTriangle(r,s,a,e.side===ui,o),l===null)return null;ss.copy(o),ss.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(ss);return c<t.near||c>t.far?null:{distance:c,point:ss.clone(),object:n}}function as(n,e,t,i,r,s,a,o,l,c){n.getVertexPosition(o,ts),n.getVertexPosition(l,ns),n.getVertexPosition(c,is);const u=Bf(n,e,t,i,ts,ns,is,Ul);if(u){const h=new O;on.getBarycoord(Ul,ts,ns,is,h),r&&(u.uv=on.getInterpolatedAttribute(r,o,l,c,h,new se)),s&&(u.uv1=on.getInterpolatedAttribute(s,o,l,c,h,new se)),a&&(u.normal=on.getInterpolatedAttribute(a,o,l,c,h,new O),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new O,materialIndex:0};on.getNormal(ts,ns,is,d.normal),u.face=d,u.barycoord=h}return u}class hu extends Yt{constructor(e=null,t=1,i=1,r,s,a,o,l,c=Mt,u=Mt,h,d){super(null,a,o,l,c,u,r,s,h,d),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const si=new Bo,zf=new se(.5,.5),os=new O;class Er{constructor(e=new Xn,t=new Xn,i=new Xn,r=new Xn,s=new Xn,a=new Xn){this.planes=[e,t,i,r,s,a]}set(e,t,i,r,s,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=mn,i=!1){const r=this.planes,s=e.elements,a=s[0],o=s[1],l=s[2],c=s[3],u=s[4],h=s[5],d=s[6],f=s[7],g=s[8],x=s[9],m=s[10],p=s[11],_=s[12],T=s[13],M=s[14],E=s[15];if(r[0].setComponents(c-a,f-u,p-g,E-_).normalize(),r[1].setComponents(c+a,f+u,p+g,E+_).normalize(),r[2].setComponents(c+o,f+h,p+x,E+T).normalize(),r[3].setComponents(c-o,f-h,p-x,E-T).normalize(),i)r[4].setComponents(l,d,m,M).normalize(),r[5].setComponents(c-l,f-d,p-m,E-M).normalize();else if(r[4].setComponents(c-l,f-d,p-m,E-M).normalize(),t===mn)r[5].setComponents(c+l,f+d,p+m,E+M).normalize();else if(t===yr)r[5].setComponents(l,d,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),si.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),si.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(si)}intersectsSprite(e){si.center.set(0,0,0);const t=zf.distanceTo(e.center);return si.radius=.7071067811865476+t,si.applyMatrix4(e.matrixWorld),this.intersectsSphere(si)}intersectsSphere(e){const t=this.planes,i=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const r=t[i];if(os.x=r.normal.x>0?e.max.x:e.min.x,os.y=r.normal.y>0?e.max.y:e.min.y,os.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(os)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Ol=new _t;class ko{constructor(){this.coordinateSystem=mn,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,i=this._frustums;for(let r=0;r<t.length;r++){const s=t[r];Ol.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),i[r]===void 0&&(i[r]=new Er),i[r].setFromProjectionMatrix(Ol,s.coordinateSystem,s.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,i=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Er),t[r].copy(i[r]);return this._count=e._count,this}clone(){return new ko().copy(this)}}class pu extends Yt{constructor(e=[],t=Gi,i,r,s,a,o,l,c,u){super(e,t,i,r,s,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Us extends Yt{constructor(e,t,i,r,s,a,o,l,c){super(e,t,i,r,s,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Wi extends Yt{constructor(e,t,i=Tn,r,s,a,o=Mt,l=Mt,c,u=Kn,h=1){if(u!==Kn&&u!==Zn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:e,height:t,depth:h};super(d,r,s,a,o,l,u,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Oo(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class mu extends Wi{constructor(e,t=Tn,i=Gi,r,s,a=Mt,o=Mt,l,c=Kn){const u={width:e,height:e,depth:1},h=[u,u,u,u,u,u];super(e,e,t,i,r,s,a,o,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class gu extends Yt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Fr extends Bt{constructor(e=1,t=1,i=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:r,heightSegments:s,depthSegments:a};const o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);const l=[],c=[],u=[],h=[];let d=0,f=0;g("z","y","x",-1,-1,i,t,e,a,s,0),g("z","y","x",1,-1,i,t,-e,a,s,1),g("x","z","y",1,1,e,i,t,r,a,2),g("x","z","y",1,-1,e,i,-t,r,a,3),g("x","y","z",1,-1,e,t,i,r,s,4),g("x","y","z",-1,-1,e,t,-i,r,s,5),this.setIndex(l),this.setAttribute("position",new ut(c,3)),this.setAttribute("normal",new ut(u,3)),this.setAttribute("uv",new ut(h,2));function g(x,m,p,_,T,M,E,w,v,b,N){const R=M/v,C=E/b,L=M/2,U=E/2,P=w/2,z=v+1,W=b+1;let B=0,ne=0;const G=new O;for(let Y=0;Y<W;Y++){const ee=Y*C-U;for(let Te=0;Te<z;Te++){const Ce=Te*R-L;G[x]=Ce*_,G[m]=ee*T,G[p]=P,c.push(G.x,G.y,G.z),G[x]=0,G[m]=0,G[p]=w>0?1:-1,u.push(G.x,G.y,G.z),h.push(Te/v),h.push(1-Y/b),B+=1}}for(let Y=0;Y<b;Y++)for(let ee=0;ee<v;ee++){const Te=d+ee+z*Y,Ce=d+ee+z*(Y+1),Z=d+(ee+1)+z*(Y+1),fe=d+(ee+1)+z*Y;l.push(Te,Ce,fe),l.push(Ce,Z,fe),ne+=6}o.addGroup(f,ne,N),f+=ne,d+=B}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Fr(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Ho extends Bt{constructor(e=1,t=1,i=4,r=8,s=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:r,heightSegments:s},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),r=Math.max(3,Math.floor(r)),s=Math.max(1,Math.floor(s));const a=[],o=[],l=[],c=[],u=t/2,h=Math.PI/2*e,d=t,f=2*h+d,g=i*2+s,x=r+1,m=new O,p=new O;for(let _=0;_<=g;_++){let T=0,M=0,E=0,w=0;if(_<=i){const N=_/i,R=N*Math.PI/2;M=-u-e*Math.cos(R),E=e*Math.sin(R),w=-e*Math.cos(R),T=N*h}else if(_<=i+s){const N=(_-i)/s;M=-u+N*t,E=e,w=0,T=h+N*d}else{const N=(_-i-s)/i,R=N*Math.PI/2;M=u+e*Math.sin(R),E=e*Math.cos(R),w=e*Math.sin(R),T=h+d+N*h}const v=Math.max(0,Math.min(1,T/f));let b=0;_===0?b=.5/r:_===g&&(b=-.5/r);for(let N=0;N<=r;N++){const R=N/r,C=R*Math.PI*2,L=Math.sin(C),U=Math.cos(C);p.x=-E*U,p.y=M,p.z=E*L,o.push(p.x,p.y,p.z),m.set(-E*U,w,E*L),m.normalize(),l.push(m.x,m.y,m.z),c.push(R+b,v)}if(_>0){const N=(_-1)*x;for(let R=0;R<r;R++){const C=N+R,L=N+R+1,U=_*x+R,P=_*x+R+1;a.push(C,L,U),a.push(L,P,U)}}}this.setIndex(a),this.setAttribute("position",new ut(o,3)),this.setAttribute("normal",new ut(l,3)),this.setAttribute("uv",new ut(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ho(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}}class Tr extends Bt{constructor(e=1,t=1,i=1,r=32,s=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:r,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:l};const c=this;r=Math.floor(r),s=Math.floor(s);const u=[],h=[],d=[],f=[];let g=0;const x=[],m=i/2;let p=0;_(),a===!1&&(e>0&&T(!0),t>0&&T(!1)),this.setIndex(u),this.setAttribute("position",new ut(h,3)),this.setAttribute("normal",new ut(d,3)),this.setAttribute("uv",new ut(f,2));function _(){const M=new O,E=new O;let w=0;const v=(t-e)/i;for(let b=0;b<=s;b++){const N=[],R=b/s,C=R*(t-e)+e;for(let L=0;L<=r;L++){const U=L/r,P=U*l+o,z=Math.sin(P),W=Math.cos(P);E.x=C*z,E.y=-R*i+m,E.z=C*W,h.push(E.x,E.y,E.z),M.set(z,v,W).normalize(),d.push(M.x,M.y,M.z),f.push(U,1-R),N.push(g++)}x.push(N)}for(let b=0;b<r;b++)for(let N=0;N<s;N++){const R=x[N][b],C=x[N+1][b],L=x[N+1][b+1],U=x[N][b+1];(e>0||N!==0)&&(u.push(R,C,U),w+=3),(t>0||N!==s-1)&&(u.push(C,L,U),w+=3)}c.addGroup(p,w,0),p+=w}function T(M){const E=g,w=new se,v=new O;let b=0;const N=M===!0?e:t,R=M===!0?1:-1;for(let L=1;L<=r;L++)h.push(0,m*R,0),d.push(0,R,0),f.push(.5,.5),g++;const C=g;for(let L=0;L<=r;L++){const P=L/r*l+o,z=Math.cos(P),W=Math.sin(P);v.x=N*W,v.y=m*R,v.z=N*z,h.push(v.x,v.y,v.z),d.push(0,R,0),w.x=z*.5+.5,w.y=W*.5*R+.5,f.push(w.x,w.y),g++}for(let L=0;L<r;L++){const U=E+L,P=C+L;M===!0?u.push(P,P+1,U):u.push(P+1,P,U),b+=3}c.addGroup(p,b,M===!0?1:2),p+=b}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Tr(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Go extends Tr{constructor(e=1,t=1,i=32,r=1,s=!1,a=0,o=Math.PI*2){super(0,e,t,i,r,s,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:r,openEnded:s,thetaStart:a,thetaLength:o}}static fromJSON(e){return new Go(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class wn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Xe("Curve: .getPoint() not implemented.")}getPointAt(e,t){const i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let i,r=this.getPoint(0),s=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),s+=i.distanceTo(r),t.push(s),r=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){const i=this.getLengths();let r=0;const s=i.length;let a;t?a=t:a=e*i[s-1];let o=0,l=s-1,c;for(;o<=l;)if(r=Math.floor(o+(l-o)/2),c=i[r]-a,c<0)o=r+1;else if(c>0)l=r-1;else{l=r;break}if(r=l,i[r]===a)return r/(s-1);const u=i[r],d=i[r+1]-u,f=(a-u)/d;return(r+f)/(s-1)}getTangent(e,t){let r=e-1e-4,s=e+1e-4;r<0&&(r=0),s>1&&(s=1);const a=this.getPoint(r),o=this.getPoint(s),l=t||(a.isVector2?new se:new O);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){const i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){const i=new O,r=[],s=[],a=[],o=new O,l=new _t;for(let f=0;f<=e;f++){const g=f/e;r[f]=this.getTangentAt(g,new O)}s[0]=new O,a[0]=new O;let c=Number.MAX_VALUE;const u=Math.abs(r[0].x),h=Math.abs(r[0].y),d=Math.abs(r[0].z);u<=c&&(c=u,i.set(1,0,0)),h<=c&&(c=h,i.set(0,1,0)),d<=c&&i.set(0,0,1),o.crossVectors(r[0],i).normalize(),s[0].crossVectors(r[0],o),a[0].crossVectors(r[0],s[0]);for(let f=1;f<=e;f++){if(s[f]=s[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(r[f-1],r[f]),o.length()>Number.EPSILON){o.normalize();const g=Math.acos(tt(r[f-1].dot(r[f]),-1,1));s[f].applyMatrix4(l.makeRotationAxis(o,g))}a[f].crossVectors(r[f],s[f])}if(t===!0){let f=Math.acos(tt(s[0].dot(s[e]),-1,1));f/=e,r[0].dot(o.crossVectors(s[0],s[e]))>0&&(f=-f);for(let g=1;g<=e;g++)s[g].applyMatrix4(l.makeRotationAxis(r[g],f*g)),a[g].crossVectors(r[g],s[g])}return{tangents:r,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}}class Vo extends wn{constructor(e=0,t=0,i=1,r=1,s=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=r,this.aStartAngle=s,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new se){const i=t,r=Math.PI*2;let s=this.aEndAngle-this.aStartAngle;const a=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=r;for(;s>r;)s-=r;s<Number.EPSILON&&(a?s=0:s=r),this.aClockwise===!0&&!a&&(s===r?s=-r:s=s-r);const o=this.aStartAngle+e*s;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*u-f*h+this.aX,c=d*h+f*u+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class kf extends Vo{constructor(e,t,i,r,s,a){super(e,t,i,i,r,s,a),this.isArcCurve=!0,this.type="ArcCurve"}}function Wo(){let n=0,e=0,t=0,i=0;function r(s,a,o,l){n=s,e=o,t=-3*s+3*a-2*o-l,i=2*s-2*a+o+l}return{initCatmullRom:function(s,a,o,l,c){r(a,o,c*(o-s),c*(l-a))},initNonuniformCatmullRom:function(s,a,o,l,c,u,h){let d=(a-s)/c-(o-s)/(c+u)+(o-a)/u,f=(o-a)/u-(l-a)/(u+h)+(l-o)/h;d*=u,f*=u,r(a,o,d,f)},calc:function(s){const a=s*s,o=a*s;return n+e*s+t*a+i*o}}}const Bl=new O,zl=new O,ma=new Wo,ga=new Wo,va=new Wo;class Hf extends wn{constructor(e=[],t=!1,i="centripetal",r=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=r}getPoint(e,t=new O){const i=t,r=this.points,s=r.length,a=(s-(this.closed?0:1))*e;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:l===0&&o===s-1&&(o=s-2,l=1);let c,u;this.closed||o>0?c=r[(o-1)%s]:(zl.subVectors(r[0],r[1]).add(r[0]),c=zl);const h=r[o%s],d=r[(o+1)%s];if(this.closed||o+2<s?u=r[(o+2)%s]:(Bl.subVectors(r[s-1],r[s-2]).add(r[s-1]),u=Bl),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(h),f),x=Math.pow(h.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(u),f);x<1e-4&&(x=1),g<1e-4&&(g=x),m<1e-4&&(m=x),ma.initNonuniformCatmullRom(c.x,h.x,d.x,u.x,g,x,m),ga.initNonuniformCatmullRom(c.y,h.y,d.y,u.y,g,x,m),va.initNonuniformCatmullRom(c.z,h.z,d.z,u.z,g,x,m)}else this.curveType==="catmullrom"&&(ma.initCatmullRom(c.x,h.x,d.x,u.x,this.tension),ga.initCatmullRom(c.y,h.y,d.y,u.y,this.tension),va.initCatmullRom(c.z,h.z,d.z,u.z,this.tension));return i.set(ma.calc(l),ga.calc(l),va.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const r=e.points[t];this.points.push(r.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const r=this.points[t];e.points.push(r.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const r=e.points[t];this.points.push(new O().fromArray(r))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function kl(n,e,t,i,r){const s=(i-e)*.5,a=(r-t)*.5,o=n*n,l=n*o;return(2*t-2*i+s+a)*l+(-3*t+3*i-2*s-a)*o+s*n+t}function Gf(n,e){const t=1-n;return t*t*e}function Vf(n,e){return 2*(1-n)*n*e}function Wf(n,e){return n*n*e}function gr(n,e,t,i){return Gf(n,e)+Vf(n,t)+Wf(n,i)}function Xf(n,e){const t=1-n;return t*t*t*e}function qf(n,e){const t=1-n;return 3*t*t*n*e}function Yf(n,e){return 3*(1-n)*n*n*e}function Zf(n,e){return n*n*n*e}function vr(n,e,t,i,r){return Xf(n,e)+qf(n,t)+Yf(n,i)+Zf(n,r)}class vu extends wn{constructor(e=new se,t=new se,i=new se,r=new se){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=r}getPoint(e,t=new se){const i=t,r=this.v0,s=this.v1,a=this.v2,o=this.v3;return i.set(vr(e,r.x,s.x,a.x,o.x),vr(e,r.y,s.y,a.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class $f extends wn{constructor(e=new O,t=new O,i=new O,r=new O){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=r}getPoint(e,t=new O){const i=t,r=this.v0,s=this.v1,a=this.v2,o=this.v3;return i.set(vr(e,r.x,s.x,a.x,o.x),vr(e,r.y,s.y,a.y,o.y),vr(e,r.z,s.z,a.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class _u extends wn{constructor(e=new se,t=new se){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new se){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new se){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Kf extends wn{constructor(e=new O,t=new O){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new O){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new O){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class xu extends wn{constructor(e=new se,t=new se,i=new se){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new se){const i=t,r=this.v0,s=this.v1,a=this.v2;return i.set(gr(e,r.x,s.x,a.x),gr(e,r.y,s.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Jf extends wn{constructor(e=new O,t=new O,i=new O){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new O){const i=t,r=this.v0,s=this.v1,a=this.v2;return i.set(gr(e,r.x,s.x,a.x),gr(e,r.y,s.y,a.y),gr(e,r.z,s.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Su extends wn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new se){const i=t,r=this.points,s=(r.length-1)*e,a=Math.floor(s),o=s-a,l=r[a===0?a:a-1],c=r[a],u=r[a>r.length-2?r.length-1:a+1],h=r[a>r.length-3?r.length-1:a+2];return i.set(kl(o,l.x,c.x,u.x,h.x),kl(o,l.y,c.y,u.y,h.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const r=e.points[t];this.points.push(r.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const r=this.points[t];e.points.push(r.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const r=e.points[t];this.points.push(new se().fromArray(r))}return this}}var mo=Object.freeze({__proto__:null,ArcCurve:kf,CatmullRomCurve3:Hf,CubicBezierCurve:vu,CubicBezierCurve3:$f,EllipseCurve:Vo,LineCurve:_u,LineCurve3:Kf,QuadraticBezierCurve:xu,QuadraticBezierCurve3:Jf,SplineCurve:Su});class Qf extends wn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new mo[i](t,e))}return this}getPoint(e,t){const i=e*this.getLength(),r=this.getCurveLengths();let s=0;for(;s<r.length;){if(r[s]>=i){const a=r[s]-i,o=this.curves[s],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}s++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let i=0,r=this.curves.length;i<r;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let i;for(let r=0,s=this.curves;r<s.length;r++){const a=s[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){const u=l[c];i&&i.equals(u)||(t.push(u),i=u)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){const r=e.curves[t];this.curves.push(r.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){const r=this.curves[t];e.curves.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){const r=e.curves[t];this.curves.push(new mo[r.type]().fromJSON(r))}return this.cacheLengths=null,this}}class Hl extends Qf{constructor(e){super(),this.type="Path",this.currentPoint=new se,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const i=new _u(this.currentPoint.clone(),new se(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,r){const s=new xu(this.currentPoint.clone(),new se(e,t),new se(i,r));return this.curves.push(s),this.currentPoint.set(i,r),this}bezierCurveTo(e,t,i,r,s,a){const o=new vu(this.currentPoint.clone(),new se(e,t),new se(i,r),new se(s,a));return this.curves.push(o),this.currentPoint.set(s,a),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),i=new Su(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,r,s,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,r,s,a),this}absarc(e,t,i,r,s,a){return this.absellipse(e,t,i,i,r,s,a),this}ellipse(e,t,i,r,s,a,o,l){const c=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(e+c,t+u,i,r,s,a,o,l),this}absellipse(e,t,i,r,s,a,o,l){const c=new Vo(e,t,i,r,s,a,o,l);if(this.curves.length>0){const h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);const u=c.getPoint(1);return this.currentPoint.copy(u),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class Mu extends Hl{constructor(e){super(e),this.uuid=On(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let i=0,r=this.holes.length;i<r;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){const r=e.holes[t];this.holes.push(r.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){const r=this.holes[t];e.holes.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){const r=e.holes[t];this.holes.push(new Hl().fromJSON(r))}return this}}function jf(n,e,t=2){const i=e&&e.length,r=i?e[0]*t:n.length;let s=yu(n,0,r,t,!0);const a=[];if(!s||s.next===s.prev)return a;let o,l,c;if(i&&(s=rh(n,e,s,t)),n.length>80*t){o=n[0],l=n[1];let u=o,h=l;for(let d=t;d<r;d+=t){const f=n[d],g=n[d+1];f<o&&(o=f),g<l&&(l=g),f>u&&(u=f),g>h&&(h=g)}c=Math.max(u-o,h-l),c=c!==0?32767/c:0}return wr(s,a,t,o,l,c,0),a}function yu(n,e,t,i,r){let s;if(r===mh(n,e,t,i)>0)for(let a=e;a<t;a+=i)s=Gl(a/i|0,n[a],n[a+1],s);else for(let a=t-i;a>=e;a-=i)s=Gl(a/i|0,n[a],n[a+1],s);return s&&Xi(s,s.next)&&(Cr(s),s=s.next),s}function fi(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Xi(t,t.next)||bt(t.prev,t,t.next)===0)){if(Cr(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function wr(n,e,t,i,r,s,a){if(!n)return;!a&&s&&ch(n,i,r,s);let o=n;for(;n.prev!==n.next;){const l=n.prev,c=n.next;if(s?th(n,i,r,s):eh(n)){e.push(l.i,n.i,c.i),Cr(n),n=c.next,o=c.next;continue}if(n=c,n===o){a?a===1?(n=nh(fi(n),e),wr(n,e,t,i,r,s,2)):a===2&&ih(n,e,t,i,r,s):wr(fi(n),e,t,i,r,s,1);break}}}function eh(n){const e=n.prev,t=n,i=n.next;if(bt(e,t,i)>=0)return!1;const r=e.x,s=t.x,a=i.x,o=e.y,l=t.y,c=i.y,u=Math.min(r,s,a),h=Math.min(o,l,c),d=Math.max(r,s,a),f=Math.max(o,l,c);let g=i.next;for(;g!==e;){if(g.x>=u&&g.x<=d&&g.y>=h&&g.y<=f&&ur(r,o,s,l,a,c,g.x,g.y)&&bt(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function th(n,e,t,i){const r=n.prev,s=n,a=n.next;if(bt(r,s,a)>=0)return!1;const o=r.x,l=s.x,c=a.x,u=r.y,h=s.y,d=a.y,f=Math.min(o,l,c),g=Math.min(u,h,d),x=Math.max(o,l,c),m=Math.max(u,h,d),p=go(f,g,e,t,i),_=go(x,m,e,t,i);let T=n.prevZ,M=n.nextZ;for(;T&&T.z>=p&&M&&M.z<=_;){if(T.x>=f&&T.x<=x&&T.y>=g&&T.y<=m&&T!==r&&T!==a&&ur(o,u,l,h,c,d,T.x,T.y)&&bt(T.prev,T,T.next)>=0||(T=T.prevZ,M.x>=f&&M.x<=x&&M.y>=g&&M.y<=m&&M!==r&&M!==a&&ur(o,u,l,h,c,d,M.x,M.y)&&bt(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;T&&T.z>=p;){if(T.x>=f&&T.x<=x&&T.y>=g&&T.y<=m&&T!==r&&T!==a&&ur(o,u,l,h,c,d,T.x,T.y)&&bt(T.prev,T,T.next)>=0)return!1;T=T.prevZ}for(;M&&M.z<=_;){if(M.x>=f&&M.x<=x&&M.y>=g&&M.y<=m&&M!==r&&M!==a&&ur(o,u,l,h,c,d,M.x,M.y)&&bt(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function nh(n,e){let t=n;do{const i=t.prev,r=t.next.next;!Xi(i,r)&&Eu(i,t,t.next,r)&&Ar(i,r)&&Ar(r,i)&&(e.push(i.i,t.i,r.i),Cr(t),Cr(t.next),t=n=r),t=t.next}while(t!==n);return fi(t)}function ih(n,e,t,i,r,s){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&fh(a,o)){let l=Tu(a,o);a=fi(a,a.next),l=fi(l,l.next),wr(a,e,t,i,r,s,0),wr(l,e,t,i,r,s,0);return}o=o.next}a=a.next}while(a!==n)}function rh(n,e,t,i){const r=[];for(let s=0,a=e.length;s<a;s++){const o=e[s]*i,l=s<a-1?e[s+1]*i:n.length,c=yu(n,o,l,i,!1);c===c.next&&(c.steiner=!0),r.push(dh(c))}r.sort(sh);for(let s=0;s<r.length;s++)t=ah(r[s],t);return t}function sh(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){const i=(n.next.y-n.y)/(n.next.x-n.x),r=(e.next.y-e.y)/(e.next.x-e.x);t=i-r}return t}function ah(n,e){const t=oh(n,e);if(!t)return e;const i=Tu(t,n);return fi(i,i.next),fi(t,t.next)}function oh(n,e){let t=e;const i=n.x,r=n.y;let s=-1/0,a;if(Xi(n,t))return t;do{if(Xi(n,t.next))return t.next;if(r<=t.y&&r>=t.next.y&&t.next.y!==t.y){const h=t.x+(r-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(h<=i&&h>s&&(s=h,a=t.x<t.next.x?t:t.next,h===i))return a}t=t.next}while(t!==e);if(!a)return null;const o=a,l=a.x,c=a.y;let u=1/0;t=a;do{if(i>=t.x&&t.x>=l&&i!==t.x&&bu(r<c?i:s,r,l,c,r<c?s:i,r,t.x,t.y)){const h=Math.abs(r-t.y)/(i-t.x);Ar(t,n)&&(h<u||h===u&&(t.x>a.x||t.x===a.x&&lh(a,t)))&&(a=t,u=h)}t=t.next}while(t!==o);return a}function lh(n,e){return bt(n.prev,n,e.prev)<0&&bt(e.next,n,n.next)<0}function ch(n,e,t,i){let r=n;do r.z===0&&(r.z=go(r.x,r.y,e,t,i)),r.prevZ=r.prev,r.nextZ=r.next,r=r.next;while(r!==n);r.prevZ.nextZ=null,r.prevZ=null,uh(r)}function uh(n){let e,t=1;do{let i=n,r;n=null;let s=null;for(e=0;i;){e++;let a=i,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(r=i,i=i.nextZ,o--):(r=a,a=a.nextZ,l--),s?s.nextZ=r:n=r,r.prevZ=s,s=r;i=a}s.nextZ=null,t*=2}while(e>1);return n}function go(n,e,t,i,r){return n=(n-t)*r|0,e=(e-i)*r|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function dh(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function bu(n,e,t,i,r,s,a,o){return(r-a)*(e-o)>=(n-a)*(s-o)&&(n-a)*(i-o)>=(t-a)*(e-o)&&(t-a)*(s-o)>=(r-a)*(i-o)}function ur(n,e,t,i,r,s,a,o){return!(n===a&&e===o)&&bu(n,e,t,i,r,s,a,o)}function fh(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!hh(n,e)&&(Ar(n,e)&&Ar(e,n)&&ph(n,e)&&(bt(n.prev,n,e.prev)||bt(n,e.prev,e))||Xi(n,e)&&bt(n.prev,n,n.next)>0&&bt(e.prev,e,e.next)>0)}function bt(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Xi(n,e){return n.x===e.x&&n.y===e.y}function Eu(n,e,t,i){const r=cs(bt(n,e,t)),s=cs(bt(n,e,i)),a=cs(bt(t,i,n)),o=cs(bt(t,i,e));return!!(r!==s&&a!==o||r===0&&ls(n,t,e)||s===0&&ls(n,i,e)||a===0&&ls(t,n,i)||o===0&&ls(t,e,i))}function ls(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function cs(n){return n>0?1:n<0?-1:0}function hh(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&Eu(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function Ar(n,e){return bt(n.prev,n,n.next)<0?bt(n,e,n.next)>=0&&bt(n,n.prev,e)>=0:bt(n,e,n.prev)<0||bt(n,n.next,e)<0}function ph(n,e){let t=n,i=!1;const r=(n.x+e.x)/2,s=(n.y+e.y)/2;do t.y>s!=t.next.y>s&&t.next.y!==t.y&&r<(t.next.x-t.x)*(s-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function Tu(n,e){const t=vo(n.i,n.x,n.y),i=vo(e.i,e.x,e.y),r=n.next,s=e.prev;return n.next=e,e.prev=n,t.next=r,r.prev=t,i.next=t,t.prev=i,s.next=i,i.prev=s,i}function Gl(n,e,t,i){const r=vo(n,e,t);return i?(r.next=i.next,r.prev=i,i.next.prev=r,i.next=r):(r.prev=r,r.next=r),r}function Cr(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function vo(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function mh(n,e,t,i){let r=0;for(let s=e,a=t-i;s<t;s+=i)r+=(n[a]-n[s])*(n[s+1]+n[a+1]),a=s;return r}class gh{static triangulate(e,t,i=2){return jf(e,t,i)}}class Fi{static area(e){const t=e.length;let i=0;for(let r=t-1,s=0;s<t;r=s++)i+=e[r].x*e[s].y-e[s].x*e[r].y;return i*.5}static isClockWise(e){return Fi.area(e)<0}static triangulateShape(e,t){const i=[],r=[],s=[];Vl(e),Wl(i,e);let a=e.length;t.forEach(Vl);for(let l=0;l<t.length;l++)r.push(a),a+=t[l].length,Wl(i,t[l]);const o=gh.triangulate(i,r);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}}function Vl(n){const e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function Wl(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}class Xo extends Bt{constructor(e=new Mu([new se(.5,.5),new se(-.5,.5),new se(-.5,-.5),new se(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const i=this,r=[],s=[];for(let o=0,l=e.length;o<l;o++){const c=e[o];a(c)}this.setAttribute("position",new ut(r,3)),this.setAttribute("uv",new ut(s,2)),this.computeVertexNormals();function a(o){const l=[],c=t.curveSegments!==void 0?t.curveSegments:12,u=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1;let d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:f-.1,x=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3;const p=t.extrudePath,_=t.UVGenerator!==void 0?t.UVGenerator:vh;let T,M=!1,E,w,v,b;if(p){T=p.getSpacedPoints(u),M=!0,d=!1;const J=p.isCatmullRomCurve3?p.closed:!1;E=p.computeFrenetFrames(u,J),w=new O,v=new O,b=new O}d||(m=0,f=0,g=0,x=0);const N=o.extractPoints(c);let R=N.shape;const C=N.holes;if(!Fi.isClockWise(R)){R=R.reverse();for(let J=0,q=C.length;J<q;J++){const ie=C[J];Fi.isClockWise(ie)&&(C[J]=ie.reverse())}}function U(J){const ie=10000000000000001e-36;let oe=J[0];for(let re=1;re<=J.length;re++){const Ue=re%J.length,ye=J[Ue],Ge=ye.x-oe.x,$e=ye.y-oe.y,Qe=Ge*Ge+$e*$e,I=Math.max(Math.abs(ye.x),Math.abs(ye.y),Math.abs(oe.x),Math.abs(oe.y)),Ve=ie*I*I;if(Qe<=Ve){J.splice(Ue,1),re--;continue}oe=ye}}U(R),C.forEach(U);const P=C.length,z=R;for(let J=0;J<P;J++){const q=C[J];R=R.concat(q)}function W(J,q,ie){return q||lt("ExtrudeGeometry: vec does not exist"),J.clone().addScaledVector(q,ie)}const B=R.length;function ne(J,q,ie){let oe,re,Ue;const ye=J.x-q.x,Ge=J.y-q.y,$e=ie.x-J.x,Qe=ie.y-J.y,I=ye*ye+Ge*Ge,Ve=ye*Qe-Ge*$e;if(Math.abs(Ve)>Number.EPSILON){const Ye=Math.sqrt(I),at=Math.sqrt($e*$e+Qe*Qe),he=q.x-Ge/Ye,mt=q.y+ye/Ye,ze=ie.x-Qe/at,We=ie.y+$e/at,A=((ze-he)*Qe-(We-mt)*$e)/(ye*Qe-Ge*$e);oe=he+ye*A-J.x,re=mt+Ge*A-J.y;const S=oe*oe+re*re;if(S<=2)return new se(oe,re);Ue=Math.sqrt(S/2)}else{let Ye=!1;ye>Number.EPSILON?$e>Number.EPSILON&&(Ye=!0):ye<-Number.EPSILON?$e<-Number.EPSILON&&(Ye=!0):Math.sign(Ge)===Math.sign(Qe)&&(Ye=!0),Ye?(oe=-Ge,re=ye,Ue=Math.sqrt(I)):(oe=ye,re=Ge,Ue=Math.sqrt(I/2))}return new se(oe/Ue,re/Ue)}const G=[];for(let J=0,q=z.length,ie=q-1,oe=J+1;J<q;J++,ie++,oe++)ie===q&&(ie=0),oe===q&&(oe=0),G[J]=ne(z[J],z[ie],z[oe]);const Y=[];let ee,Te=G.concat();for(let J=0,q=P;J<q;J++){const ie=C[J];ee=[];for(let oe=0,re=ie.length,Ue=re-1,ye=oe+1;oe<re;oe++,Ue++,ye++)Ue===re&&(Ue=0),ye===re&&(ye=0),ee[oe]=ne(ie[oe],ie[Ue],ie[ye]);Y.push(ee),Te=Te.concat(ee)}let Ce;if(m===0)Ce=Fi.triangulateShape(z,C);else{const J=[],q=[];for(let ie=0;ie<m;ie++){const oe=ie/m,re=f*Math.cos(oe*Math.PI/2),Ue=g*Math.sin(oe*Math.PI/2)+x;for(let ye=0,Ge=z.length;ye<Ge;ye++){const $e=W(z[ye],G[ye],Ue);pe($e.x,$e.y,-re),oe===0&&J.push($e)}for(let ye=0,Ge=P;ye<Ge;ye++){const $e=C[ye];ee=Y[ye];const Qe=[];for(let I=0,Ve=$e.length;I<Ve;I++){const Ye=W($e[I],ee[I],Ue);pe(Ye.x,Ye.y,-re),oe===0&&Qe.push(Ye)}oe===0&&q.push(Qe)}}Ce=Fi.triangulateShape(J,q)}const Z=Ce.length,fe=g+x;for(let J=0;J<B;J++){const q=d?W(R[J],Te[J],fe):R[J];M?(v.copy(E.normals[0]).multiplyScalar(q.x),w.copy(E.binormals[0]).multiplyScalar(q.y),b.copy(T[0]).add(v).add(w),pe(b.x,b.y,b.z)):pe(q.x,q.y,0)}for(let J=1;J<=u;J++)for(let q=0;q<B;q++){const ie=d?W(R[q],Te[q],fe):R[q];M?(v.copy(E.normals[J]).multiplyScalar(ie.x),w.copy(E.binormals[J]).multiplyScalar(ie.y),b.copy(T[J]).add(v).add(w),pe(b.x,b.y,b.z)):pe(ie.x,ie.y,h/u*J)}for(let J=m-1;J>=0;J--){const q=J/m,ie=f*Math.cos(q*Math.PI/2),oe=g*Math.sin(q*Math.PI/2)+x;for(let re=0,Ue=z.length;re<Ue;re++){const ye=W(z[re],G[re],oe);pe(ye.x,ye.y,h+ie)}for(let re=0,Ue=C.length;re<Ue;re++){const ye=C[re];ee=Y[re];for(let Ge=0,$e=ye.length;Ge<$e;Ge++){const Qe=W(ye[Ge],ee[Ge],oe);M?pe(Qe.x,Qe.y+T[u-1].y,T[u-1].x+ie):pe(Qe.x,Qe.y,h+ie)}}}we(),Fe();function we(){const J=r.length/3;if(d){let q=0,ie=B*q;for(let oe=0;oe<Z;oe++){const re=Ce[oe];Pe(re[2]+ie,re[1]+ie,re[0]+ie)}q=u+m*2,ie=B*q;for(let oe=0;oe<Z;oe++){const re=Ce[oe];Pe(re[0]+ie,re[1]+ie,re[2]+ie)}}else{for(let q=0;q<Z;q++){const ie=Ce[q];Pe(ie[2],ie[1],ie[0])}for(let q=0;q<Z;q++){const ie=Ce[q];Pe(ie[0]+B*u,ie[1]+B*u,ie[2]+B*u)}}i.addGroup(J,r.length/3-J,0)}function Fe(){const J=r.length/3;let q=0;ce(z,q),q+=z.length;for(let ie=0,oe=C.length;ie<oe;ie++){const re=C[ie];ce(re,q),q+=re.length}i.addGroup(J,r.length/3-J,1)}function ce(J,q){let ie=J.length;for(;--ie>=0;){const oe=ie;let re=ie-1;re<0&&(re=J.length-1);for(let Ue=0,ye=u+m*2;Ue<ye;Ue++){const Ge=B*Ue,$e=B*(Ue+1),Qe=q+oe+Ge,I=q+re+Ge,Ve=q+re+$e,Ye=q+oe+$e;Me(Qe,I,Ve,Ye)}}}function pe(J,q,ie){l.push(J),l.push(q),l.push(ie)}function Pe(J,q,ie){Re(J),Re(q),Re(ie);const oe=r.length/3,re=_.generateTopUV(i,r,oe-3,oe-2,oe-1);qe(re[0]),qe(re[1]),qe(re[2])}function Me(J,q,ie,oe){Re(J),Re(q),Re(oe),Re(q),Re(ie),Re(oe);const re=r.length/3,Ue=_.generateSideWallUV(i,r,re-6,re-3,re-2,re-1);qe(Ue[0]),qe(Ue[1]),qe(Ue[3]),qe(Ue[1]),qe(Ue[2]),qe(Ue[3])}function Re(J){r.push(l[J*3+0]),r.push(l[J*3+1]),r.push(l[J*3+2])}function qe(J){s.push(J.x),s.push(J.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return _h(t,i,e)}static fromJSON(e,t){const i=[];for(let s=0,a=e.shapes.length;s<a;s++){const o=t[e.shapes[s]];i.push(o)}const r=e.options.extrudePath;return r!==void 0&&(e.options.extrudePath=new mo[r.type]().fromJSON(r)),new Xo(i,e.options)}}const vh={generateTopUV:function(n,e,t,i,r){const s=e[t*3],a=e[t*3+1],o=e[i*3],l=e[i*3+1],c=e[r*3],u=e[r*3+1];return[new se(s,a),new se(o,l),new se(c,u)]},generateSideWallUV:function(n,e,t,i,r,s){const a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[i*3],u=e[i*3+1],h=e[i*3+2],d=e[r*3],f=e[r*3+1],g=e[r*3+2],x=e[s*3],m=e[s*3+1],p=e[s*3+2];return Math.abs(o-u)<Math.abs(a-c)?[new se(a,1-l),new se(c,1-h),new se(d,1-g),new se(x,1-p)]:[new se(o,1-l),new se(u,1-h),new se(f,1-g),new se(m,1-p)]}};function _h(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,r=n.length;i<r;i++){const s=n[i];t.shapes.push(s.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class qo extends Bt{constructor(e=[new se(0,-.5),new se(.5,0),new se(0,.5)],t=12,i=0,r=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:i,phiLength:r},t=Math.floor(t),r=tt(r,0,Math.PI*2);const s=[],a=[],o=[],l=[],c=[],u=1/t,h=new O,d=new se,f=new O,g=new O,x=new O;let m=0,p=0;for(let _=0;_<=e.length-1;_++)switch(_){case 0:m=e[_+1].x-e[_].x,p=e[_+1].y-e[_].y,f.x=p*1,f.y=-m,f.z=p*0,x.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case e.length-1:x.normalize(),l.push(x.x,x.y,x.z);break;default:m=e[_+1].x-e[_].x,p=e[_+1].y-e[_].y,f.x=p*1,f.y=-m,f.z=p*0,g.copy(f),f.x+=x.x,f.y+=x.y,f.z+=x.z,f.normalize(),l.push(f.x,f.y,f.z),x.copy(g)}for(let _=0;_<=t;_++){const T=i+_*u*r,M=Math.sin(T),E=Math.cos(T);for(let w=0;w<=e.length-1;w++){h.x=e[w].x*M,h.y=e[w].y,h.z=e[w].x*E,a.push(h.x,h.y,h.z),d.x=_/t,d.y=w/(e.length-1),o.push(d.x,d.y);const v=l[3*w+0]*M,b=l[3*w+1],N=l[3*w+0]*E;c.push(v,b,N)}}for(let _=0;_<t;_++)for(let T=0;T<e.length-1;T++){const M=T+_*e.length,E=M,w=M+e.length,v=M+e.length+1,b=M+1;s.push(E,w,b),s.push(v,b,w)}this.setIndex(s),this.setAttribute("position",new ut(a,3)),this.setAttribute("uv",new ut(o,2)),this.setAttribute("normal",new ut(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new qo(e.points,e.segments,e.phiStart,e.phiLength)}}class gi extends Bt{constructor(e=1,t=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:r};const s=e/2,a=t/2,o=Math.floor(i),l=Math.floor(r),c=o+1,u=l+1,h=e/o,d=t/l,f=[],g=[],x=[],m=[];for(let p=0;p<u;p++){const _=p*d-a;for(let T=0;T<c;T++){const M=T*h-s;g.push(M,-_,0),x.push(0,0,1),m.push(T/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let _=0;_<o;_++){const T=_+c*p,M=_+c*(p+1),E=_+1+c*(p+1),w=_+1+c*p;f.push(T,M,w),f.push(M,E,w)}this.setIndex(f),this.setAttribute("position",new ut(g,3)),this.setAttribute("normal",new ut(x,3)),this.setAttribute("uv",new ut(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new gi(e.width,e.height,e.widthSegments,e.heightSegments)}}class Rr extends Bt{constructor(e=1,t=32,i=16,r=0,s=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:r,phiLength:s,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));const l=Math.min(a+o,Math.PI);let c=0;const u=[],h=new O,d=new O,f=[],g=[],x=[],m=[];for(let p=0;p<=i;p++){const _=[],T=p/i,M=a+T*o,E=e*Math.cos(M),w=Math.sqrt(e*e-E*E);let v=0;p===0&&a===0?v=.5/t:p===i&&l===Math.PI&&(v=-.5/t);for(let b=0;b<=t;b++){const N=b/t,R=r+N*s;h.x=-w*Math.cos(R),h.y=E,h.z=w*Math.sin(R),g.push(h.x,h.y,h.z),d.copy(h).normalize(),x.push(d.x,d.y,d.z),m.push(N+v,1-T),_.push(c++)}u.push(_)}for(let p=0;p<i;p++)for(let _=0;_<t;_++){const T=u[p][_+1],M=u[p][_],E=u[p+1][_],w=u[p+1][_+1];(p!==0||a>0)&&f.push(T,M,w),(p!==i-1||l<Math.PI)&&f.push(M,E,w)}this.setIndex(f),this.setAttribute("position",new ut(g,3)),this.setAttribute("normal",new ut(x,3)),this.setAttribute("uv",new ut(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Rr(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class Yo extends Bt{constructor(e=1,t=.4,i=12,r=48,s=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:r,arc:s,thetaStart:a,thetaLength:o},i=Math.floor(i),r=Math.floor(r);const l=[],c=[],u=[],h=[],d=new O,f=new O,g=new O;for(let x=0;x<=i;x++){const m=a+x/i*o;for(let p=0;p<=r;p++){const _=p/r*s;f.x=(e+t*Math.cos(m))*Math.cos(_),f.y=(e+t*Math.cos(m))*Math.sin(_),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(_),d.y=e*Math.sin(_),g.subVectors(f,d).normalize(),u.push(g.x,g.y,g.z),h.push(p/r),h.push(x/i)}}for(let x=1;x<=i;x++)for(let m=1;m<=r;m++){const p=(r+1)*x+m-1,_=(r+1)*(x-1)+m-1,T=(r+1)*(x-1)+m,M=(r+1)*x+m;l.push(p,_,M),l.push(_,T,M)}this.setIndex(l),this.setAttribute("position",new ut(c,3)),this.setAttribute("normal",new ut(u,3)),this.setAttribute("uv",new ut(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Yo(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}}function qi(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const r=n[t][i];if(Xl(r))r.isRenderTargetTexture?(Xe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=r.clone();else if(Array.isArray(r))if(Xl(r[0])){const s=[];for(let a=0,o=r.length;a<o;a++)s[a]=r[a].clone();e[t][i]=s}else e[t][i]=r.slice();else e[t][i]=r}}return e}function Kt(n){const e={};for(let t=0;t<n.length;t++){const i=qi(n[t]);for(const r in i)e[r]=i[r]}return e}function Xl(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function xh(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function wu(n){const e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:st.workingColorSpace}const Sh={clone:qi,merge:Kt};var Mh=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,yh=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class sn extends Ki{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Mh,this.fragmentShader=yh,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=qi(e.uniforms),this.uniformsGroups=xh(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const r in this.uniforms){const a=this.uniforms[r].value;a&&a.isTexture?t.uniforms[r]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[r]={type:"m4",value:a.toArray()}:t.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const i in e.uniforms){const r=e.uniforms[i];switch(this.uniforms[i]={},r.type){case"t":this.uniforms[i].value=t[r.value]||null;break;case"c":this.uniforms[i].value=new Ie().setHex(r.value);break;case"v2":this.uniforms[i].value=new se().fromArray(r.value);break;case"v3":this.uniforms[i].value=new O().fromArray(r.value);break;case"v4":this.uniforms[i].value=new Et().fromArray(r.value);break;case"m3":this.uniforms[i].value=new Ke().fromArray(r.value);break;case"m4":this.uniforms[i].value=new _t().fromArray(r.value);break;default:this.uniforms[i].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class bh extends sn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Pi extends Ki{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ie(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ie(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ho,this.normalScale=new se(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Eh extends Ki{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Vd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Th extends Ki{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class Au extends Ft{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ie(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class wh extends Au{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ft.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ie(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const _a=new _t,ql=new O,Yl=new O;class Ah{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new se(512,512),this.mapType=Jt,this.map=null,this.mapPass=null,this.matrix=new _t,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Er,this._frameExtents=new se(1,1),this._viewportCount=1,this._viewports=[new Et(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;ql.setFromMatrixPosition(e.matrixWorld),t.position.copy(ql),Yl.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Yl),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,r){_a.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(_a,e.coordinateSystem,e.reversedDepth);const s=this._frameExtents,a=r?r.z/s.x:1,o=r?r.w/s.y:1,l=r?r.x/s.x:0,c=r?r.y/s.y:0;e.coordinateSystem===yr||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(_a)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const us=new O,ds=new $i,vn=new O;class Cu extends Ft{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new _t,this.projectionMatrix=new _t,this.projectionMatrixInverse=new _t,this.coordinateSystem=mn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(us,ds,vn),vn.x===1&&vn.y===1&&vn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(us,ds,vn.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(us,ds,vn),vn.x===1&&vn.y===1&&vn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(us,ds,vn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const Wn=new O,Zl=new se,$l=new se;class hn extends Cu{constructor(e=50,t=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=br*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(pr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return br*2*Math.atan(Math.tan(pr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Wn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Wn.x,Wn.y).multiplyScalar(-e/Wn.z),Wn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Wn.x,Wn.y).multiplyScalar(-e/Wn.z)}getViewSize(e,t){return this.getViewBounds(e,Zl,$l),t.subVectors($l,Zl)}setViewOffset(e,t,i,r,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(pr*.5*this.fov)/this.zoom,i=2*t,r=this.aspect*i,s=-.5*r;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*r/l,t-=a.offsetY*i/c,r*=a.width/l,i*=a.height/c}const o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class Zo extends Cu{constructor(e=-1,t=1,i=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let s=i-e,a=i+e,o=r+t,l=r-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Ch extends Ah{constructor(){super(new Zo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Kl extends Au{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ft.DEFAULT_UP),this.updateMatrix(),this.target=new Ft,this.shadow=new Ch}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const Di=-90,Ni=1;class _o extends Ft{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new hn(Di,Ni,e,t);r.layers=this.layers,this.add(r);const s=new hn(Di,Ni,e,t);s.layers=this.layers,this.add(s);const a=new hn(Di,Ni,e,t);a.layers=this.layers,this.add(a);const o=new hn(Di,Ni,e,t);o.layers=this.layers,this.add(o);const l=new hn(Di,Ni,e,t);l.layers=this.layers,this.add(l);const c=new hn(Di,Ni,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,r,s,a,o,l]=t;for(const c of t)this.remove(c);if(e===mn)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===yr)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,l,c,u]=this.children,h=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const x=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(i,0,r),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(i,1,r),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,r),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,r),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,r),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=x,e.setRenderTarget(i,5,r),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(h,d,f),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class Rh extends hn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}class Lh{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=Ph.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}}function Ph(){this._document.hidden===!1&&this.reset()}function Jl(n,e,t,i){const r=Dh(i);switch(t){case Kc:return n*e;case Qc:return n*e/r.components*r.byteLength;case Po:return n*e/r.components*r.byteLength;case di:return n*e*2/r.components*r.byteLength;case Do:return n*e*2/r.components*r.byteLength;case Jc:return n*e*3/r.components*r.byteLength;case pn:return n*e*4/r.components*r.byteLength;case No:return n*e*4/r.components*r.byteLength;case vs:case _s:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case xs:case Ss:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Oa:case za:return Math.max(n,16)*Math.max(e,8)/4;case Ua:case Ba:return Math.max(n,8)*Math.max(e,8)/2;case ka:case Ha:case Va:case Wa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Ga:case bs:case Xa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case qa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ya:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Za:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case $a:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Ka:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Ja:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Qa:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case ja:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case eo:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case to:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case no:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case io:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case ro:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case so:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case ao:case oo:case lo:return Math.ceil(n/4)*Math.ceil(e/4)*16;case co:case uo:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Es:case fo:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Dh(n){switch(n){case Jt:case qc:return{byteLength:1,components:1};case Mr:case Yc:case ln:return{byteLength:2,components:1};case Ro:case Lo:return{byteLength:2,components:4};case Tn:case Co:case Mn:return{byteLength:4,components:1};case Zc:case $c:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ao}}));typeof window<"u"&&(window.__THREE__?Xe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ao);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Ru(){let n=null,e=!1,t=null,i=null;function r(s,a){i=n.requestAnimationFrame(r),t(s,a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(r),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){n=s}}}function Nh(n){const e=new WeakMap;function t(o,l){const c=o.array,u=o.usage,h=c.byteLength,d=n.createBuffer();n.bindBuffer(l,d),n.bufferData(l,c,u),o.onUploadCallback();let f;if(c instanceof Float32Array)f=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=n.SHORT;else if(c instanceof Uint32Array)f=n.UNSIGNED_INT;else if(c instanceof Int32Array)f=n.INT;else if(c instanceof Int8Array)f=n.BYTE;else if(c instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function i(o,l,c){const u=l.array,h=l.updateRanges;if(n.bindBuffer(c,o),h.length===0)n.bufferSubData(c,0,u);else{h.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<h.length;f++){const g=h[d],x=h[f];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++d,h[d]=x)}h.length=d+1;for(let f=0,g=h.length;f<g;f++){const x=h[f];n.bufferSubData(c,x.start*u.BYTES_PER_ELEMENT,u,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const u=e.get(o);(!u||u.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:r,remove:s,update:a}}var Ih=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Fh=`#ifdef USE_ALPHAHASH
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
#endif`,Uh=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Oh=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Bh=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,zh=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,kh=`#ifdef USE_AOMAP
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
#endif`,Hh=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Gh=`#ifdef USE_BATCHING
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
#endif`,Vh=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Wh=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Xh=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,qh=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Yh=`#ifdef USE_IRIDESCENCE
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
#endif`,Zh=`#ifdef USE_BUMPMAP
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
#endif`,$h=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Kh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Jh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Qh=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,jh=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,ep=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,tp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,np=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,ip=`#define PI 3.141592653589793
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
} // validated`,rp=`vec3 transformedNormal = objectNormal;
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
#endif`,sp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ap=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,op=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,lp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,cp="gl_FragColor = linearToOutputTexel( gl_FragColor );",up=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,dp=`#ifdef USE_ENVMAP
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
#endif`,fp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,hp=`#ifdef USE_ENVMAP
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
#endif`,pp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,mp=`#ifdef USE_ENVMAP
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
#endif`,gp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,vp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,_p=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,xp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Sp=`#ifdef USE_GRADIENTMAP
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
}`,Mp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,yp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,bp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ep=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Tp=`#ifdef USE_ENVMAP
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
#endif`,wp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ap=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Cp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Rp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Lp=`PhysicalMaterial material;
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
#endif`,Pp=`uniform sampler2D dfgLUT;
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
}`,Dp=`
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
#endif`,Np=`#if defined( RE_IndirectDiffuse )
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
#endif`,Ip=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Fp=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Up=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Op=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Bp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,zp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,kp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Hp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Gp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Vp=`#if defined( USE_POINTS_UV )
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
#endif`,Wp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Xp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,qp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Yp=`#if defined( USE_MORPHCOLORS )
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
#endif`,Zp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,$p=`#ifdef USE_MORPHTARGETS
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
#endif`,Kp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Jp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Qp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,jp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,e0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,t0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,n0=`#ifdef USE_NORMALMAP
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
#endif`,i0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,r0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,s0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,a0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,o0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,l0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,c0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,u0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,d0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,f0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,h0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,p0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,m0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,g0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,v0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,_0=`float getShadowMask() {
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
}`,x0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,S0=`#ifdef USE_SKINNING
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
#endif`,M0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,y0=`#ifdef USE_SKINNING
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
#endif`,b0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,E0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,T0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,w0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,A0=`#ifdef USE_TRANSMISSION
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
#endif`,C0=`#ifdef USE_TRANSMISSION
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
#endif`,R0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,L0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,P0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,D0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const N0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,I0=`uniform sampler2D t2D;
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
}`,F0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,U0=`uniform float backgroundBlurriness;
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
}`,O0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,B0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,z0=`#include <common>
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
}`,k0=`#if DEPTH_PACKING == 3200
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
}`,H0=`#define DISTANCE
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
}`,G0=`#define DISTANCE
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
}`,V0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,W0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,X0=`uniform float scale;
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
}`,q0=`uniform vec3 diffuse;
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
}`,Y0=`#include <common>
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
}`,Z0=`uniform vec3 diffuse;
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
}`,$0=`#define LAMBERT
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
}`,K0=`#define LAMBERT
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
}`,J0=`#define MATCAP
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
}`,Q0=`#define MATCAP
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
}`,j0=`#define NORMAL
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
}`,em=`#define NORMAL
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
}`,tm=`#define PHONG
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
}`,nm=`#define PHONG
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
}`,im=`#define STANDARD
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
}`,rm=`#define STANDARD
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
}`,sm=`#define TOON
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
}`,am=`#define TOON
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
}`,om=`uniform float size;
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
}`,lm=`uniform vec3 diffuse;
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
}`,cm=`#include <common>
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
}`,um=`uniform vec3 color;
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
}`,dm=`uniform float rotation;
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
}`,fm=`uniform vec3 diffuse;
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
}`,et={alphahash_fragment:Ih,alphahash_pars_fragment:Fh,alphamap_fragment:Uh,alphamap_pars_fragment:Oh,alphatest_fragment:Bh,alphatest_pars_fragment:zh,aomap_fragment:kh,aomap_pars_fragment:Hh,batching_pars_vertex:Gh,batching_vertex:Vh,begin_vertex:Wh,beginnormal_vertex:Xh,bsdfs:qh,iridescence_fragment:Yh,bumpmap_pars_fragment:Zh,clipping_planes_fragment:$h,clipping_planes_pars_fragment:Kh,clipping_planes_pars_vertex:Jh,clipping_planes_vertex:Qh,color_fragment:jh,color_pars_fragment:ep,color_pars_vertex:tp,color_vertex:np,common:ip,defaultnormal_vertex:rp,displacementmap_pars_vertex:sp,displacementmap_vertex:ap,emissivemap_fragment:op,emissivemap_pars_fragment:lp,colorspace_fragment:cp,colorspace_pars_fragment:up,envmap_fragment:dp,envmap_common_pars_fragment:fp,envmap_pars_fragment:hp,envmap_pars_vertex:pp,envmap_physical_pars_fragment:Tp,envmap_vertex:mp,fog_vertex:gp,fog_pars_vertex:vp,fog_fragment:_p,fog_pars_fragment:xp,gradientmap_pars_fragment:Sp,lightmap_pars_fragment:Mp,lights_lambert_fragment:yp,lights_lambert_pars_fragment:bp,lights_pars_begin:Ep,lights_toon_fragment:wp,lights_toon_pars_fragment:Ap,lights_phong_fragment:Cp,lights_phong_pars_fragment:Rp,lights_physical_fragment:Lp,lights_physical_pars_fragment:Pp,lights_fragment_begin:Dp,lights_fragment_maps:Np,lights_fragment_end:Ip,lightprobes_pars_fragment:Fp,logdepthbuf_fragment:Up,logdepthbuf_pars_fragment:Op,logdepthbuf_pars_vertex:Bp,logdepthbuf_vertex:zp,map_fragment:kp,map_pars_fragment:Hp,map_particle_fragment:Gp,map_particle_pars_fragment:Vp,metalnessmap_fragment:Wp,metalnessmap_pars_fragment:Xp,morphinstance_vertex:qp,morphcolor_vertex:Yp,morphnormal_vertex:Zp,morphtarget_pars_vertex:$p,morphtarget_vertex:Kp,normal_fragment_begin:Jp,normal_fragment_maps:Qp,normal_pars_fragment:jp,normal_pars_vertex:e0,normal_vertex:t0,normalmap_pars_fragment:n0,clearcoat_normal_fragment_begin:i0,clearcoat_normal_fragment_maps:r0,clearcoat_pars_fragment:s0,iridescence_pars_fragment:a0,opaque_fragment:o0,packing:l0,premultiplied_alpha_fragment:c0,project_vertex:u0,dithering_fragment:d0,dithering_pars_fragment:f0,roughnessmap_fragment:h0,roughnessmap_pars_fragment:p0,shadowmap_pars_fragment:m0,shadowmap_pars_vertex:g0,shadowmap_vertex:v0,shadowmask_pars_fragment:_0,skinbase_vertex:x0,skinning_pars_vertex:S0,skinning_vertex:M0,skinnormal_vertex:y0,specularmap_fragment:b0,specularmap_pars_fragment:E0,tonemapping_fragment:T0,tonemapping_pars_fragment:w0,transmission_fragment:A0,transmission_pars_fragment:C0,uv_pars_fragment:R0,uv_pars_vertex:L0,uv_vertex:P0,worldpos_vertex:D0,background_vert:N0,background_frag:I0,backgroundCube_vert:F0,backgroundCube_frag:U0,cube_vert:O0,cube_frag:B0,depth_vert:z0,depth_frag:k0,distance_vert:H0,distance_frag:G0,equirect_vert:V0,equirect_frag:W0,linedashed_vert:X0,linedashed_frag:q0,meshbasic_vert:Y0,meshbasic_frag:Z0,meshlambert_vert:$0,meshlambert_frag:K0,meshmatcap_vert:J0,meshmatcap_frag:Q0,meshnormal_vert:j0,meshnormal_frag:em,meshphong_vert:tm,meshphong_frag:nm,meshphysical_vert:im,meshphysical_frag:rm,meshtoon_vert:sm,meshtoon_frag:am,points_vert:om,points_frag:lm,shadow_vert:cm,shadow_frag:um,sprite_vert:dm,sprite_frag:fm},Ee={common:{diffuse:{value:new Ie(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ke}},envmap:{envMap:{value:null},envMapRotation:{value:new Ke},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ke},normalScale:{value:new se(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ie(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Ie(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0},uvTransform:{value:new Ke}},sprite:{diffuse:{value:new Ie(16777215)},opacity:{value:1},center:{value:new se(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}}},xn={basic:{uniforms:Kt([Ee.common,Ee.specularmap,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.fog]),vertexShader:et.meshbasic_vert,fragmentShader:et.meshbasic_frag},lambert:{uniforms:Kt([Ee.common,Ee.specularmap,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.fog,Ee.lights,{emissive:{value:new Ie(0)},envMapIntensity:{value:1}}]),vertexShader:et.meshlambert_vert,fragmentShader:et.meshlambert_frag},phong:{uniforms:Kt([Ee.common,Ee.specularmap,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.fog,Ee.lights,{emissive:{value:new Ie(0)},specular:{value:new Ie(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:et.meshphong_vert,fragmentShader:et.meshphong_frag},standard:{uniforms:Kt([Ee.common,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.roughnessmap,Ee.metalnessmap,Ee.fog,Ee.lights,{emissive:{value:new Ie(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:et.meshphysical_vert,fragmentShader:et.meshphysical_frag},toon:{uniforms:Kt([Ee.common,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.gradientmap,Ee.fog,Ee.lights,{emissive:{value:new Ie(0)}}]),vertexShader:et.meshtoon_vert,fragmentShader:et.meshtoon_frag},matcap:{uniforms:Kt([Ee.common,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.fog,{matcap:{value:null}}]),vertexShader:et.meshmatcap_vert,fragmentShader:et.meshmatcap_frag},points:{uniforms:Kt([Ee.points,Ee.fog]),vertexShader:et.points_vert,fragmentShader:et.points_frag},dashed:{uniforms:Kt([Ee.common,Ee.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:et.linedashed_vert,fragmentShader:et.linedashed_frag},depth:{uniforms:Kt([Ee.common,Ee.displacementmap]),vertexShader:et.depth_vert,fragmentShader:et.depth_frag},normal:{uniforms:Kt([Ee.common,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,{opacity:{value:1}}]),vertexShader:et.meshnormal_vert,fragmentShader:et.meshnormal_frag},sprite:{uniforms:Kt([Ee.sprite,Ee.fog]),vertexShader:et.sprite_vert,fragmentShader:et.sprite_frag},background:{uniforms:{uvTransform:{value:new Ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:et.background_vert,fragmentShader:et.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ke}},vertexShader:et.backgroundCube_vert,fragmentShader:et.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:et.cube_vert,fragmentShader:et.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:et.equirect_vert,fragmentShader:et.equirect_frag},distance:{uniforms:Kt([Ee.common,Ee.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:et.distance_vert,fragmentShader:et.distance_frag},shadow:{uniforms:Kt([Ee.lights,Ee.fog,{color:{value:new Ie(0)},opacity:{value:1}}]),vertexShader:et.shadow_vert,fragmentShader:et.shadow_frag}};xn.physical={uniforms:Kt([xn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ke},clearcoatNormalScale:{value:new se(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ke},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ke},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ke},sheen:{value:0},sheenColor:{value:new Ie(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ke},transmissionSamplerSize:{value:new se},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ke},attenuationDistance:{value:0},attenuationColor:{value:new Ie(0)},specularColor:{value:new Ie(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ke},anisotropyVector:{value:new se},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ke}}]),vertexShader:et.meshphysical_vert,fragmentShader:et.meshphysical_frag};const fs={r:0,b:0,g:0},hm=new _t,Lu=new Ke;Lu.set(-1,0,0,0,1,0,0,0,1);function pm(n,e,t,i,r,s){const a=new Ie(0);let o=r===!0?0:1,l,c,u=null,h=0,d=null;function f(_){let T=_.isScene===!0?_.background:null;if(T&&T.isTexture){const M=_.backgroundBlurriness>0;T=e.get(T,M)}return T}function g(_){let T=!1;const M=f(_);M===null?m(a,o):M&&M.isColor&&(m(M,1),T=!0);const E=n.xr.getEnvironmentBlendMode();E==="additive"?t.buffers.color.setClear(0,0,0,1,s):E==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,s),(n.autoClear||T)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function x(_,T){const M=f(T);M&&M.isCubeTexture?(c===void 0&&(c=new yt(new Fr(1,1,1),new sn({name:"BackgroundCubeMaterial",uniforms:qi(xn.backgroundCube.uniforms),vertexShader:xn.backgroundCube.vertexShader,fragmentShader:xn.backgroundCube.fragmentShader,side:Qt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(E,w,v){this.matrixWorld.copyPosition(v.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=M,c.material.uniforms.backgroundBlurriness.value=T.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(hm.makeRotationFromEuler(T.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Lu),c.material.toneMapped=st.getTransfer(M.colorSpace)!==pt,(u!==M||h!==M.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,u=M,h=M.version,d=n.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null)):M&&M.isTexture&&(l===void 0&&(l=new yt(new gi(2,2),new sn({name:"BackgroundMaterial",uniforms:qi(xn.background.uniforms),vertexShader:xn.background.vertexShader,fragmentShader:xn.background.fragmentShader,side:ui,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=M,l.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,l.material.toneMapped=st.getTransfer(M.colorSpace)!==pt,M.matrixAutoUpdate===!0&&M.updateMatrix(),l.material.uniforms.uvTransform.value.copy(M.matrix),(u!==M||h!==M.version||d!==n.toneMapping)&&(l.material.needsUpdate=!0,u=M,h=M.version,d=n.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null))}function m(_,T){_.getRGB(fs,wu(n)),t.buffers.color.setClear(fs.r,fs.g,fs.b,T,s)}function p(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(_,T=1){a.set(_),o=T,m(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(_){o=_,m(a,o)},render:g,addToRenderList:x,dispose:p}}function mm(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=d(null);let s=r,a=!1;function o(C,L,U,P,z){let W=!1;const B=h(C,P,U,L);s!==B&&(s=B,c(s.object)),W=f(C,P,U,z),W&&g(C,P,U,z),z!==null&&e.update(z,n.ELEMENT_ARRAY_BUFFER),(W||a)&&(a=!1,M(C,L,U,P),z!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(z).buffer))}function l(){return n.createVertexArray()}function c(C){return n.bindVertexArray(C)}function u(C){return n.deleteVertexArray(C)}function h(C,L,U,P){const z=P.wireframe===!0;let W=i[L.id];W===void 0&&(W={},i[L.id]=W);const B=C.isInstancedMesh===!0?C.id:0;let ne=W[B];ne===void 0&&(ne={},W[B]=ne);let G=ne[U.id];G===void 0&&(G={},ne[U.id]=G);let Y=G[z];return Y===void 0&&(Y=d(l()),G[z]=Y),Y}function d(C){const L=[],U=[],P=[];for(let z=0;z<t;z++)L[z]=0,U[z]=0,P[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:U,attributeDivisors:P,object:C,attributes:{},index:null}}function f(C,L,U,P){const z=s.attributes,W=L.attributes;let B=0;const ne=U.getAttributes();for(const G in ne)if(ne[G].location>=0){const ee=z[G];let Te=W[G];if(Te===void 0&&(G==="instanceMatrix"&&C.instanceMatrix&&(Te=C.instanceMatrix),G==="instanceColor"&&C.instanceColor&&(Te=C.instanceColor)),ee===void 0||ee.attribute!==Te||Te&&ee.data!==Te.data)return!0;B++}return s.attributesNum!==B||s.index!==P}function g(C,L,U,P){const z={},W=L.attributes;let B=0;const ne=U.getAttributes();for(const G in ne)if(ne[G].location>=0){let ee=W[G];ee===void 0&&(G==="instanceMatrix"&&C.instanceMatrix&&(ee=C.instanceMatrix),G==="instanceColor"&&C.instanceColor&&(ee=C.instanceColor));const Te={};Te.attribute=ee,ee&&ee.data&&(Te.data=ee.data),z[G]=Te,B++}s.attributes=z,s.attributesNum=B,s.index=P}function x(){const C=s.newAttributes;for(let L=0,U=C.length;L<U;L++)C[L]=0}function m(C){p(C,0)}function p(C,L){const U=s.newAttributes,P=s.enabledAttributes,z=s.attributeDivisors;U[C]=1,P[C]===0&&(n.enableVertexAttribArray(C),P[C]=1),z[C]!==L&&(n.vertexAttribDivisor(C,L),z[C]=L)}function _(){const C=s.newAttributes,L=s.enabledAttributes;for(let U=0,P=L.length;U<P;U++)L[U]!==C[U]&&(n.disableVertexAttribArray(U),L[U]=0)}function T(C,L,U,P,z,W,B){B===!0?n.vertexAttribIPointer(C,L,U,z,W):n.vertexAttribPointer(C,L,U,P,z,W)}function M(C,L,U,P){x();const z=P.attributes,W=U.getAttributes(),B=L.defaultAttributeValues;for(const ne in W){const G=W[ne];if(G.location>=0){let Y=z[ne];if(Y===void 0&&(ne==="instanceMatrix"&&C.instanceMatrix&&(Y=C.instanceMatrix),ne==="instanceColor"&&C.instanceColor&&(Y=C.instanceColor)),Y!==void 0){const ee=Y.normalized,Te=Y.itemSize,Ce=e.get(Y);if(Ce===void 0)continue;const Z=Ce.buffer,fe=Ce.type,we=Ce.bytesPerElement,Fe=fe===n.INT||fe===n.UNSIGNED_INT||Y.gpuType===Co;if(Y.isInterleavedBufferAttribute){const ce=Y.data,pe=ce.isInterleavedBuffer===!0?ce.stride:ce.itemSize,Pe=Y.offset;if(ce.isInstancedInterleavedBuffer||ce.isInstancedBufferAttribute){for(let Me=0;Me<G.locationSize;Me++)p(G.location+Me,ce.meshPerAttribute);C.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=ce.meshPerAttribute*ce.count)}else for(let Me=0;Me<G.locationSize;Me++)m(G.location+Me);n.bindBuffer(n.ARRAY_BUFFER,Z);for(let Me=0;Me<G.locationSize;Me++)T(G.location+Me,Te/G.locationSize,fe,ee,pe*we,(Pe+Te/G.locationSize*Me)*we,Fe)}else{if(Y.isInstancedBufferAttribute){for(let ce=0;ce<G.locationSize;ce++)p(G.location+ce,Y.meshPerAttribute);C.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let ce=0;ce<G.locationSize;ce++)m(G.location+ce);n.bindBuffer(n.ARRAY_BUFFER,Z);for(let ce=0;ce<G.locationSize;ce++)T(G.location+ce,Te/G.locationSize,fe,ee,Te*we,Te/G.locationSize*ce*we,Fe)}}else if(B!==void 0){const ee=B[ne];if(ee!==void 0)switch(ee.length){case 2:n.vertexAttrib2fv(G.location,ee);break;case 3:n.vertexAttrib3fv(G.location,ee);break;case 4:n.vertexAttrib4fv(G.location,ee);break;default:n.vertexAttrib1fv(G.location,ee)}}}}_()}function E(){N();for(const C in i){const L=i[C];for(const U in L){const P=L[U];for(const z in P){const W=P[z];for(const B in W)u(W[B].object),delete W[B];delete P[z]}}delete i[C]}}function w(C){if(i[C.id]===void 0)return;const L=i[C.id];for(const U in L){const P=L[U];for(const z in P){const W=P[z];for(const B in W)u(W[B].object),delete W[B];delete P[z]}}delete i[C.id]}function v(C){for(const L in i){const U=i[L];for(const P in U){const z=U[P];if(z[C.id]===void 0)continue;const W=z[C.id];for(const B in W)u(W[B].object),delete W[B];delete z[C.id]}}}function b(C){for(const L in i){const U=i[L],P=C.isInstancedMesh===!0?C.id:0,z=U[P];if(z!==void 0){for(const W in z){const B=z[W];for(const ne in B)u(B[ne].object),delete B[ne];delete z[W]}delete U[P],Object.keys(U).length===0&&delete i[L]}}}function N(){R(),a=!0,s!==r&&(s=r,c(s.object))}function R(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:N,resetDefaultState:R,dispose:E,releaseStatesOfGeometry:w,releaseStatesOfObject:b,releaseStatesOfProgram:v,initAttributes:x,enableAttribute:m,disableUnusedAttributes:_}}function gm(n,e,t){let i;function r(l){i=l}function s(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function a(l,c,u){u!==0&&(n.drawArraysInstanced(i,l,c,u),t.update(c,i,u))}function o(l,c,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,u);let d=0;for(let f=0;f<u;f++)d+=c[f];t.update(d,i,1)}this.setMode=r,this.render=s,this.renderInstances=a,this.renderMultiDraw=o}function vm(n,e,t,i){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){const v=e.get("EXT_texture_filter_anisotropic");r=n.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(v){return!(v!==pn&&i.convert(v)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(v){const b=v===ln&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(v!==Jt&&v!==Mn&&!b&&i.convert(v)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(v){if(v==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const u=l(c);u!==c&&(Xe("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);const h=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&h===!1;t.reversedDepthBuffer===!0&&h===!1&&Xe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&h===!0&&Xe("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),_=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),T=n.getParameter(n.MAX_VARYING_VECTORS),M=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),E=n.getParameter(n.MAX_SAMPLES),w=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:f,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:_,maxVaryings:T,maxFragmentUniforms:M,maxSamples:E,samples:w}}function _m(n){const e=this;let t=null,i=0,r=!1,s=!1;const a=new Xn,o=new Ke,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){const f=h.length!==0||d||i!==0||r;return r=d,i=h.length,f},this.beginShadows=function(){s=!0,u(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(h,d){t=u(h,d,0)},this.setState=function(h,d,f){const g=h.clippingPlanes,x=h.clipIntersection,m=h.clipShadows,p=n.get(h);if(!r||g===null||g.length===0||s&&!m)s?u(null):c();else{const _=s?0:i,T=_*4;let M=p.clippingState||null;l.value=M,M=u(g,d,T,f);for(let E=0;E!==T;++E)M[E]=t[E];p.clippingState=M,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function u(h,d,f,g){const x=h!==null?h.length:0;let m=null;if(x!==0){if(m=l.value,g!==!0||m===null){const p=f+x*4,_=d.matrixWorldInverse;o.getNormalMatrix(_),(m===null||m.length<p)&&(m=new Float32Array(p));for(let T=0,M=f;T!==x;++T,M+=4)a.copy(h[T]).applyMatrix4(_,o),a.normal.toArray(m,M),m[M+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,m}}class $o extends rn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},r=[i,i,i,i,i,i];this.texture=new pu(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new Fr(5,5,5),s=new sn({name:"CubemapFromEquirect",uniforms:qi(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Qt,blending:Oi});s.uniforms.tEquirect.value=t;const a=new yt(r,s),o=t.minFilter;return t.minFilter===Yn&&(t.minFilter=qt),new _o(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,r=!0){const s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,r);e.setRenderTarget(s)}}const Ql=256,xm=3,Sm=20,Pu=256,Du=16,Mm=3,ym=new O,bm=new Ie;class Ls{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new _o(1,10,null),this._boxMesh=new yt(new Fr(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,r=100,s={}){const{size:a=256,position:o=ym}=s,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);const h=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,g=l.autoClearStencil,x=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(e.background=l.getClearColor(bm));const m=new _o(i,r,u);return m.position.copy(o),m.update(l,e),l.autoClear=h,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=g,e.background=x,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=tc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ec(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Ql,ru(e))}_fromTexture(e,t){e.mapping===Gi||e.mapping===Sr?this._setSize(e.image.length===0?Ql:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const i=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(i),i}_allocateTarget(){const e=this._cubeSize,t=jl(e,!1,!1),i=Math.log2(e)-xm;for(let r=0;r<=i;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=jl(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,i){const r=this._boxMesh,s=this._cubeCamera;r.material=i,s.renderTarget=e,s.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),s.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Gi||e.mapping===Sr?(this._cubemapMaterial===null&&(this._cubemapMaterial=tc()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=ec()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Em(),this._integrationMaterial=Tm());const t=this._cubeSize,i=e.texture.mipmaps.length-1,r=this._ggxMaterial.uniforms;r.envMap.value=this._sourceTarget.texture;const s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(t/Du);for(let a=0;a<=i;a++){const o=Ls.lodToRoughness(a,i);if(a>i-Mm)s.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{const l=o>0?Math.log2(t)+.5*Math.log2(6/(Pu*Math.pow(o,4)))+.5:0;r.roughness.value=o,r.lodBias.value=l,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=wm());const i=this._blurMaterial,r=i.uniforms,s=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=s.texture,this._renderCube(e,0,i),r.envMap.value=e.texture,this._renderCube(s,0,i)}}function jl(n,e,t){return new $o(n,{minFilter:Yn,generateMipmaps:e,type:ln,colorSpace:Ts,depthBuffer:t})}function Ur(n,e,t){return new sn({name:n,uniforms:e,vertexShader:et.cube_vert,fragmentShader:t,side:Qt,blending:Oi,depthTest:!1,depthWrite:!1})}function Em(){return Ur("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Pu}u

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
	`)}function Tm(){return Ur("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Du}},`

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
	`)}function wm(){return Ur("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Sm}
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
	`)}function ec(){return Ur("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function tc(){return Ur("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Am(n){let e=new WeakMap,t=new WeakMap,i=null;function r(d,f=!1){return d==null?null:f?a(d):s(d)}function s(d){if(d&&d.isTexture){const f=d.mapping;if(f===Ws||f===Xs)if(e.has(d)){const g=e.get(d).texture;return o(g,d.mapping)}else{const g=d.image;if(g&&g.height>0){const x=new $o(g.height);return x.fromEquirectangularTexture(n,d),e.set(d,x),d.addEventListener("dispose",c),o(x.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){const f=d.mapping,g=f===Ws||f===Xs,x=f===Gi||f===Sr;if(g||x){let m=t.get(d);const p=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==p)return i===null&&(i=new Ls(n)),m=g?i.fromEquirectangular(d,m):i.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,t.set(d,m),m.texture;if(m!==void 0)return m.texture;{const _=d.image;return g&&_&&_.height>0||x&&_&&l(_)?(i===null&&(i=new Ls(n)),m=g?i.fromEquirectangular(d):i.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,t.set(d,m),d.addEventListener("dispose",u),m.texture):null}}}return d}function o(d,f){return f===Ws?d.mapping=Gi:f===Xs&&(d.mapping=Sr),d}function l(d){let f=0;const g=6;for(let x=0;x<g;x++)d[x]!==void 0&&f++;return f===g}function c(d){const f=d.target;f.removeEventListener("dispose",c);const g=e.get(f);g!==void 0&&(e.delete(f),g.dispose())}function u(d){const f=d.target;f.removeEventListener("dispose",u);const g=t.get(f);g!==void 0&&(t.delete(f),g.dispose())}function h(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:r,dispose:h}}function Cm(n){const e={};function t(i){if(e[i]!==void 0)return e[i];const r=n.getExtension(i);return e[i]=r,r}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const r=t(i);return r===null&&Ms("WebGLRenderer: "+i+" extension not supported."),r}}}function Rm(n,e,t,i){const r={},s=new WeakMap,a=new FinalizationRegistry(g=>delete r[g]);function o(g){l(g.target)}function l(g){g.index!==null&&e.remove(g.index);for(const m in g.attributes)e.remove(g.attributes[m]);g.removeEventListener("dispose",o),delete r[g.id],a.unregister(g);const x=s.get(g);x&&(e.remove(x),s.delete(g)),i.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,t.memory.geometries--}function c(g,x){return r[x.id]!==void 0||(x.addEventListener("dispose",o),r[x.id]=new WeakRef(x),a.register(x,x.id,x),t.memory.geometries++),x}function u(g){const x=g.attributes;for(const m in x)e.update(x[m],n.ARRAY_BUFFER)}function h(g){const x=g.index,m=g.attributes.position;let p=0;if(m===void 0)return;const _=x!==null?x.array.length:m.array.length/3-1,T=m.count>=65535?uu:cu,M=new T(Math.ceil(_/3)*6,1),E=M.array;if(x!==null){const v=x.array;p=x.version;for(let b=0,N=0;b<_;b+=3){const R=v[b+0],C=v[b+1],L=v[b+2];E[N++]=R,E[N++]=C,E[N++]=C,E[N++]=L,E[N++]=L,E[N++]=R}}else{p=m.version;for(let v=0,b=0;v<_;v+=3){const N=v+0,R=v+1,C=v+2;E[b++]=N,E[b++]=R,E[b++]=R,E[b++]=C,E[b++]=C,E[b++]=N}}M.version=p;const w=s.get(g);w&&e.remove(w),s.set(g,M)}function d(g){const x=s.get(g);if(x){const m=g.index;m!==null&&x.version<m.version&&h(g)}else h(g);return s.get(g)}function f(){for(const g in r){const x=r[g].deref();x!==void 0&&l(x)}}return{get:c,update:u,getWireframeAttribute:d,dispose:f}}function Lm(n,e,t){let i;function r(h){i=h}let s,a;function o(h){s=h.type,a=h.bytesPerElement}function l(h,d){n.drawElements(i,d,s,h*a),t.update(d,i,1)}function c(h,d,f){f!==0&&(n.drawElementsInstanced(i,d,s,h*a,f),t.update(d,i,f))}function u(h,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,s,h,0,f);let x=0;for(let m=0;m<f;m++)x+=d[m];t.update(x,i,1)}this.setMode=r,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function Pm(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(s/3);break;case n.LINES:t.lines+=o*(s/2);break;case n.LINE_STRIP:t.lines+=o*(s-1);break;case n.LINE_LOOP:t.lines+=o*s;break;case n.POINTS:t.points+=o*s;break;default:lt("WebGLInfo: Unknown draw mode:",a);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:i}}function Dm(n,e,t){const i=new WeakMap,r=new Et;function s(a,o,l){const c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=u!==void 0?u.length:0;let d=i.get(o);if(d===void 0||d.count!==h){let R=function(){b.dispose(),i.delete(o),o.removeEventListener("dispose",R)};var f=R;d!==void 0&&d.texture.dispose();const g=o.morphAttributes.position!==void 0,x=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],_=o.morphAttributes.normal||[],T=o.morphAttributes.color||[];let M=0;g===!0&&(M=1),x===!0&&(M=2),m===!0&&(M=3);let E=o.attributes.position.count*M,w=1;E>e.maxTextureSize&&(w=Math.ceil(E/e.maxTextureSize),E=e.maxTextureSize);const v=new Float32Array(E*w*4*h),b=new su(v,E,w,h);b.type=Mn,b.needsUpdate=!0;const N=M*4;for(let C=0;C<h;C++){const L=p[C],U=_[C],P=T[C],z=E*w*4*C;for(let W=0;W<L.count;W++){const B=W*N;g===!0&&(r.fromBufferAttribute(L,W),v[z+B+0]=r.x,v[z+B+1]=r.y,v[z+B+2]=r.z,v[z+B+3]=0),x===!0&&(r.fromBufferAttribute(U,W),v[z+B+4]=r.x,v[z+B+5]=r.y,v[z+B+6]=r.z,v[z+B+7]=0),m===!0&&(r.fromBufferAttribute(P,W),v[z+B+8]=r.x,v[z+B+9]=r.y,v[z+B+10]=r.z,v[z+B+11]=P.itemSize===4?r.w:1)}}d={count:h,texture:b,size:new se(E,w)},i.set(o,d),o.addEventListener("dispose",R)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const x=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(n,"morphTargetBaseInfluence",x),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:s}}function Nm(n,e,t,i,r){let s=new WeakMap;function a(c){const u=r.render.frame,h=c.geometry,d=e.get(c,h);if(s.get(d)!==u&&(e.update(d),s.set(d,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==u&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,u))),c.isSkinnedMesh){const f=c.skeleton;s.get(f)!==u&&(f.update(),s.set(f,u))}return d}function o(){s=new WeakMap}function l(c){const u=c.target;u.removeEventListener("dispose",l),i.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:a,dispose:o}}const Im={[Bc]:"LINEAR_TONE_MAPPING",[zc]:"REINHARD_TONE_MAPPING",[kc]:"CINEON_TONE_MAPPING",[Hc]:"ACES_FILMIC_TONE_MAPPING",[Vc]:"AGX_TONE_MAPPING",[Wc]:"NEUTRAL_TONE_MAPPING",[Gc]:"CUSTOM_TONE_MAPPING"};function Fm(n,e,t,i,r,s){const a=new rn(e,t,{type:n,depthBuffer:r,stencilBuffer:s,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const u=new Bt;u.setAttribute("position",new ut([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new ut([0,2,0,0,2,0],2));const h=new bh({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new yt(u,h),f=new Zo(-1,1,1,-1,0,1);let g=null,x=null,m=!1,p,_=null,T=[],M=!1;this.setSize=function(E,w){a.setSize(E,w),o!==null&&o.setSize(E,w),l!==null&&l.setSize(E,w);for(let v=0;v<T.length;v++){const b=T[v];b.setSize&&b.setSize(E,w)}},this.setEffects=function(E){T=E,M=T.length>0&&T[0].isRenderPass===!0;const w=a.width,v=a.height;T.length>0&&o===null&&(o=new rn(w,v,{type:ln,depthBuffer:!1,stencilBuffer:!1}),l=new rn(w,v,{type:ln,depthBuffer:!1,stencilBuffer:!1}));const b=r===!0&&T.some(N=>N.needsDepthTexture===!0);b!==(a.depthTexture!==null)&&(b===!0&&c===null&&(c=new Wi(w,v),s===!0&&(c.format=Zn,c.type=Vi)),a.dispose(),a.depthTexture=b?c:null,a.resolveDepthBuffer=b,a.storeMultisampledDepthBuffer=b);for(let N=0;N<T.length;N++){const R=T[N];R.setSize&&R.setSize(w,v),b&&R.needsDepthTexture===!0&&R.setDepthTexture&&R.setDepthTexture(c)}},this.begin=function(E,w){if(m||E.toneMapping===En&&T.length===0)return!1;if(_=w,w!==null){const v=w.width,b=w.height;(a.width!==v||a.height!==b)&&this.setSize(v,b)}return M===!1&&E.setRenderTarget(a),p=E.toneMapping,E.toneMapping=En,!0},this.hasRenderPass=function(){return M},this.end=function(E,w){E.toneMapping=p,m=!0;let v=a,b=o;for(let N=0;N<T.length;N++){const R=T[N];R.enabled!==!1&&(R.render(E,b,v,w),R.needsSwap!==!1&&(v=b,b=b===o?l:o))}if(g!==E.outputColorSpace||x!==E.toneMapping){g=E.outputColorSpace,x=E.toneMapping,h.defines={},st.getTransfer(g)===pt&&(h.defines.SRGB_TRANSFER="");const N=Im[x];N&&(h.defines[N]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=v.texture,E.setRenderTarget(_),E.render(d,f),_=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),u.dispose(),h.dispose()}}const Nu=new Yt,Iu=new Wi(1,1),Fu=new mu(1),Uu=new su,Ou=new yf,Bu=new pu,nc=[],ic=[],rc=new Float32Array(16),sc=new Float32Array(9),ac=new Float32Array(4);function Ji(n,e,t){const i=n[0];if(i<=0||i>0)return n;const r=e*t;let s=nc[r];if(s===void 0&&(s=new Float32Array(r),nc[r]=s),e!==0){i.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(s,o)}return s}function Lt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Pt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Os(n,e){let t=ic[e];t===void 0&&(t=new Int32Array(e),ic[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Um(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function Om(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Lt(t,e))return;n.uniform2fv(this.addr,e),Pt(t,e)}}function Bm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Lt(t,e))return;n.uniform3fv(this.addr,e),Pt(t,e)}}function zm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Lt(t,e))return;n.uniform4fv(this.addr,e),Pt(t,e)}}function km(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Lt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Pt(t,e)}else{if(Lt(t,i))return;ac.set(i),n.uniformMatrix2fv(this.addr,!1,ac),Pt(t,i)}}function Hm(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Lt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Pt(t,e)}else{if(Lt(t,i))return;sc.set(i),n.uniformMatrix3fv(this.addr,!1,sc),Pt(t,i)}}function Gm(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Lt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Pt(t,e)}else{if(Lt(t,i))return;rc.set(i),n.uniformMatrix4fv(this.addr,!1,rc),Pt(t,i)}}function Vm(n,e){const t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function Wm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Lt(t,e))return;n.uniform2iv(this.addr,e),Pt(t,e)}}function Xm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Lt(t,e))return;n.uniform3iv(this.addr,e),Pt(t,e)}}function qm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Lt(t,e))return;n.uniform4iv(this.addr,e),Pt(t,e)}}function Ym(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Zm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Lt(t,e))return;n.uniform2uiv(this.addr,e),Pt(t,e)}}function $m(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Lt(t,e))return;n.uniform3uiv(this.addr,e),Pt(t,e)}}function Km(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Lt(t,e))return;n.uniform4uiv(this.addr,e),Pt(t,e)}}function Bs(n){return n.version===0&&(n.compareFunction=tu,n.needsUpdate=!0),n}function Jm(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_2D_SHADOW?s=Bs(Iu):s=Nu,t.setTexture2D(e||s,r)}function Qm(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture3D(e||Ou,r)}function jm(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_CUBE_SHADOW?s=Bs(Fu):s=Bu,t.setTextureCube(e||s,r)}function eg(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture2DArray(e||Uu,r)}function tg(n){switch(n){case 5126:return Um;case 35664:return Om;case 35665:return Bm;case 35666:return zm;case 35674:return km;case 35675:return Hm;case 35676:return Gm;case 5124:case 35670:return Vm;case 35667:case 35671:return Wm;case 35668:case 35672:return Xm;case 35669:case 35673:return qm;case 5125:return Ym;case 36294:return Zm;case 36295:return $m;case 36296:return Km;case 35678:case 36198:case 36298:case 36306:case 35682:return Jm;case 35679:case 36299:case 36307:return Qm;case 35680:case 36300:case 36308:case 36293:return jm;case 36289:case 36303:case 36311:case 36292:return eg}}function ng(n,e){n.uniform1fv(this.addr,e)}function ig(n,e){const t=Ji(e,this.size,2);n.uniform2fv(this.addr,t)}function rg(n,e){const t=Ji(e,this.size,3);n.uniform3fv(this.addr,t)}function sg(n,e){const t=Ji(e,this.size,4);n.uniform4fv(this.addr,t)}function ag(n,e){const t=Ji(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function og(n,e){const t=Ji(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function lg(n,e){const t=Ji(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function cg(n,e){n.uniform1iv(this.addr,e)}function ug(n,e){n.uniform2iv(this.addr,e)}function dg(n,e){n.uniform3iv(this.addr,e)}function fg(n,e){n.uniform4iv(this.addr,e)}function hg(n,e){n.uniform1uiv(this.addr,e)}function pg(n,e){n.uniform2uiv(this.addr,e)}function mg(n,e){n.uniform3uiv(this.addr,e)}function gg(n,e){n.uniform4uiv(this.addr,e)}function vg(n,e,t){const i=this.cache,r=e.length,s=Os(t,r);Lt(i,s)||(n.uniform1iv(this.addr,s),Pt(i,s));let a;this.type===n.SAMPLER_2D_SHADOW?a=Bs(Iu):a=Nu;for(let o=0;o!==r;++o)t.setTexture2D(e[o]||a,s[o])}function _g(n,e,t){const i=this.cache,r=e.length,s=Os(t,r);Lt(i,s)||(n.uniform1iv(this.addr,s),Pt(i,s));for(let a=0;a!==r;++a)t.setTexture3D(e[a]||Ou,s[a])}function xg(n,e,t){const i=this.cache,r=e.length,s=Os(t,r);Lt(i,s)||(n.uniform1iv(this.addr,s),Pt(i,s));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=Bs(Fu):a=Bu;for(let o=0;o!==r;++o)t.setTextureCube(e[o]||a,s[o])}function Sg(n,e,t){const i=this.cache,r=e.length,s=Os(t,r);Lt(i,s)||(n.uniform1iv(this.addr,s),Pt(i,s));for(let a=0;a!==r;++a)t.setTexture2DArray(e[a]||Uu,s[a])}function Mg(n){switch(n){case 5126:return ng;case 35664:return ig;case 35665:return rg;case 35666:return sg;case 35674:return ag;case 35675:return og;case 35676:return lg;case 5124:case 35670:return cg;case 35667:case 35671:return ug;case 35668:case 35672:return dg;case 35669:case 35673:return fg;case 5125:return hg;case 36294:return pg;case 36295:return mg;case 36296:return gg;case 35678:case 36198:case 36298:case 36306:case 35682:return vg;case 35679:case 36299:case 36307:return _g;case 35680:case 36300:case 36308:case 36293:return xg;case 36289:case 36303:case 36311:case 36292:return Sg}}class yg{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=tg(t.type)}}class bg{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Mg(t.type)}}class Eg{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const r=this.seq;for(let s=0,a=r.length;s!==a;++s){const o=r[s];o.setValue(e,t[o.id],i)}}}const xa=/(\w+)(\])?(\[|\.)?/g;function oc(n,e){n.seq.push(e),n.map[e.id]=e}function Tg(n,e,t){const i=n.name,r=i.length;for(xa.lastIndex=0;;){const s=xa.exec(i),a=xa.lastIndex;let o=s[1];const l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===r){oc(t,c===void 0?new yg(o,n,e):new bg(o,n,e));break}else{let h=t.map[o];h===void 0&&(h=new Eg(o),oc(t,h)),t=h}}}class ys{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){const o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);Tg(o,l,this)}const r=[],s=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(a):s.push(a);r.length>0&&(this.seq=r.concat(s))}setValue(e,t,i,r){const s=this.map[t];s!==void 0&&s.setValue(e,i,r)}setOptional(e,t,i){const r=t[i];r!==void 0&&this.setValue(e,i,r)}static upload(e,t,i,r){for(let s=0,a=t.length;s!==a;++s){const o=t[s],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,r)}}static seqWithValue(e,t){const i=[];for(let r=0,s=e.length;r!==s;++r){const a=e[r];a.id in t&&i.push(a)}return i}}function lc(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const wg=37297;let Ag=0;function Cg(n,e){const t=n.split(`
`),i=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let a=r;a<s;a++){const o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}const cc=new Ke;function Rg(n){st._getMatrix(cc,st.workingColorSpace,n);const e=`mat3( ${cc.elements.map(t=>t.toFixed(4))} )`;switch(st.getTransfer(n)){case ws:return[e,"LinearTransferOETF"];case pt:return[e,"sRGBTransferOETF"];default:return Xe("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function uc(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),s=(n.getShaderInfoLog(e)||"").trim();if(i&&s==="")return"";const a=/ERROR: 0:(\d+)/.exec(s);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+s+`

`+Cg(n.getShaderSource(e),o)}else return s}function Lg(n,e){const t=Rg(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Pg={[Bc]:"Linear",[zc]:"Reinhard",[kc]:"Cineon",[Hc]:"ACESFilmic",[Vc]:"AgX",[Wc]:"Neutral",[Gc]:"Custom"};function Dg(n,e){const t=Pg[e];return t===void 0?(Xe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const hs=new O;function Ng(){st.getLuminanceCoefficients(hs);const n=hs.x.toFixed(4),e=hs.y.toFixed(4),t=hs.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Ig(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(dr).join(`
`)}function Fg(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function Ug(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){const s=n.getActiveAttrib(e,r),a=s.name;let o=1;s.type===n.FLOAT_MAT2&&(o=2),s.type===n.FLOAT_MAT3&&(o=3),s.type===n.FLOAT_MAT4&&(o=4),t[a]={type:s.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function dr(n){return n!==""}function dc(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function fc(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Og=/^[ \t]*#include +<([\w\d./]+)>/gm;function xo(n){return n.replace(Og,Bg)}function Bg(n,e){const t=et[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return xo(t)}const zg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function hc(n){return n.replace(zg,kg)}function kg(n,e,t,i){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function pc(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const Hg={[gs]:"SHADOWMAP_TYPE_PCF",[cr]:"SHADOWMAP_TYPE_VSM"};function Gg(n){return Hg[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const Vg={[Sr]:"ENVMAP_MODE_REFRACTION"};function Wg(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":Vg[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Xg={[Oc]:"ENVMAP_BLENDING_MULTIPLY",[kd]:"ENVMAP_BLENDING_MIX",[Hd]:"ENVMAP_BLENDING_ADD"};function qg(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":Xg[n.combine]||"ENVMAP_BLENDING_NONE"}function Yg(n,e,t,i){const r=n.getContext(),s=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=Gg(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=Wg(t),h=qg(t),d=Ig(t),f=Fg(s),g=r.createProgram();let x,m,p=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(dr).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(dr).join(`
`),m.length>0&&(m+=`
`)):(x=[pc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(dr).join(`
`),m=[pc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==En?"#define TONE_MAPPING":"",t.toneMapping!==En?et.tonemapping_pars_fragment:"",t.toneMapping!==En?Dg("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",et.colorspace_pars_fragment,Lg("linearToOutputTexel",t.outputColorSpace),Ng(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(dr).join(`
`)),a=xo(a),a=dc(a,t),a=fc(a,t),o=xo(o),o=dc(o,t),o=fc(o,t),a=hc(a),o=hc(o),t.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",t.glslVersion===Jn?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Jn?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const _=p+x+a,T=p+m+o,M=lc(r,r.VERTEX_SHADER,_),E=lc(r,r.FRAGMENT_SHADER,T);r.attachShader(g,M),r.attachShader(g,E),t.index0AttributeName!==void 0?r.bindAttribLocation(g,0,t.index0AttributeName):t.hasPositionAttribute===!0&&r.bindAttribLocation(g,0,"position"),r.linkProgram(g);function w(R){if(n.debug.checkShaderErrors){const C=r.getProgramInfoLog(g)||"",L=r.getShaderInfoLog(M)||"",U=r.getShaderInfoLog(E)||"",P=C.trim(),z=L.trim(),W=U.trim();let B=!0,ne=!0;if(r.getProgramParameter(g,r.LINK_STATUS)===!1)if(B=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,g,M,E);else{const G=uc(r,M,"vertex"),Y=uc(r,E,"fragment");lt("WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(g,r.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+P+`
`+G+`
`+Y)}else P!==""?Xe("WebGLProgram: Program Info Log:",P):(z===""||W==="")&&(ne=!1);ne&&(R.diagnostics={runnable:B,programLog:P,vertexShader:{log:z,prefix:x},fragmentShader:{log:W,prefix:m}})}r.deleteShader(M),r.deleteShader(E),v=new ys(r,g),b=Ug(r,g)}let v;this.getUniforms=function(){return v===void 0&&w(this),v};let b;this.getAttributes=function(){return b===void 0&&w(this),b};let N=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return N===!1&&(N=r.getProgramParameter(g,wg)),N},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Ag++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=M,this.fragmentShader=E,this}let Zg=0;class $g{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){const r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(i)===!1&&(r.add(i),i.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new Kg(e),t.set(e,i)),i}}class Kg{constructor(e){this.id=Zg++,this.code=e,this.usedTimes=0}}function Jg(n){return n===di||n===bs||n===Es}function Qg(n,e,t,i,r,s){const a=new au,o=new $g,l=new Set,c=[],u=new Map,h=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(v){return l.add(v),v===0?"uv":`uv${v}`}function g(v,b,N,R,C,L){const U=R.fog,P=C.geometry,z=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?R.environment:null,W=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,B=e.get(v.envMap||z,W),ne=d[v.type];let G=i.precision;v.precision!==null&&(G=i.getMaxPrecision(v.precision),G!==v.precision&&Xe("WebGLProgram.getParameters:",v.precision,"not supported, using",G,"instead."));const Y=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,ee=Y!==void 0?Y.length:0;let Te=0;P.morphAttributes.position!==void 0&&(Te=1),P.morphAttributes.normal!==void 0&&(Te=2),P.morphAttributes.color!==void 0&&(Te=3);let Ce,Z,fe,we;if(ne){const be=xn[ne];Ce=be.vertexShader,Z=be.fragmentShader}else{Ce=v.vertexShader,Z=v.fragmentShader;const be=o.getVertexShaderStage(v),ht=o.getFragmentShaderStage(v);o.update(v,be,ht),fe=be.id,we=ht.id}const Fe=n.getRenderTarget(),ce=n.state.buffers.depth.getReversed(),pe=C.isInstancedMesh===!0,Pe=C.isBatchedMesh===!0,Me=!!v.map,Re=!!v.matcap,qe=!!B,J=qe&&B.isPMREMTexture===!0,q=!!v.aoMap,ie=!!v.lightMap,oe=!!v.bumpMap&&v.wireframe===!1,re=!!v.normalMap,Ue=!!v.displacementMap,ye=!!v.emissiveMap,Ge=!!v.metalnessMap,$e=!!v.roughnessMap,Qe=v.anisotropy>0,I=v.clearcoat>0,Ve=v.diffuseRoughness>0,Ye=v.dispersion>0,at=v.retroreflectivity>0,he=v.iridescence>0,mt=v.sheen>0,ze=v.transmission>0,We=Qe&&!!v.anisotropyMap,A=I&&!!v.clearcoatMap,S=I&&!!v.clearcoatNormalMap,k=I&&!!v.clearcoatRoughnessMap,ae=Ve&&!!v.diffuseRoughnessMap,te=he&&!!v.iridescenceMap,de=he&&!!v.iridescenceThicknessMap,xe=mt&&!!v.sheenColorMap,K=mt&&!!v.sheenRoughnessMap,Q=!!v.specularMap,ge=!!v.specularColorMap,D=!!v.specularIntensityMap,j=ze&&!!v.transmissionMap,$=ze&&!!v.thicknessMap,ve=!!v.gradientMap,ue=!!v.alphaMap,me=v.alphaTest>0,ke=!!v.alphaHash,je=!!v.extensions;let le=En;v.toneMapped&&(Fe===null||Fe.isXRRenderTarget===!0)&&(le=n.toneMapping);const He=J?B.isCompressedCubeTexture?B.image[0].mipmaps:B.mipmaps:null,Je={shaderID:ne,shaderType:v.type,shaderName:v.name,vertexShader:Ce,fragmentShader:Z,defines:v.defines,customVertexShaderID:fe,customFragmentShaderID:we,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:G,batching:Pe,batchingColor:Pe&&C._colorsTexture!==null,instancing:pe,instancingColor:pe&&C.instanceColor!==null,instancingMorph:pe&&C.morphTexture!==null,outputColorSpace:Fe===null?n.outputColorSpace:Fe.isXRRenderTarget===!0?Fe.texture.colorSpace:st.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:Me,matcap:Re,envMap:qe,envMapMode:qe&&B.mapping,envMapPMREM:J,envMapMaxLod:J?He.length-1:null,envMapSize:J?He[0].width:null,aoMap:q,lightMap:ie,bumpMap:oe,normalMap:re,displacementMap:Ue,emissiveMap:ye,normalMapObjectSpace:re&&v.normalMapType===Wd,normalMapTangentSpace:re&&v.normalMapType===ho,packedNormalMap:re&&v.normalMapType===ho&&Jg(v.normalMap.format),metalnessMap:Ge,roughnessMap:$e,anisotropy:Qe,anisotropyMap:We,clearcoat:I,clearcoatMap:A,clearcoatNormalMap:S,clearcoatRoughnessMap:k,diffuseRoughness:Ve,diffuseRoughnessMap:ae,dispersion:Ye,retroreflection:at,iridescence:he,iridescenceMap:te,iridescenceThicknessMap:de,sheen:mt,sheenColorMap:xe,sheenRoughnessMap:K,specularMap:Q,specularColorMap:ge,specularIntensityMap:D,transmission:ze,transmissionMap:j,thicknessMap:$,gradientMap:ve,opaque:v.transparent===!1&&v.blending===hr&&v.alphaToCoverage===!1,alphaMap:ue,alphaTest:me,alphaHash:ke,combine:v.combine,mapUv:Me&&f(v.map.channel),aoMapUv:q&&f(v.aoMap.channel),lightMapUv:ie&&f(v.lightMap.channel),bumpMapUv:oe&&f(v.bumpMap.channel),normalMapUv:re&&f(v.normalMap.channel),displacementMapUv:Ue&&f(v.displacementMap.channel),emissiveMapUv:ye&&f(v.emissiveMap.channel),metalnessMapUv:Ge&&f(v.metalnessMap.channel),roughnessMapUv:$e&&f(v.roughnessMap.channel),anisotropyMapUv:We&&f(v.anisotropyMap.channel),clearcoatMapUv:A&&f(v.clearcoatMap.channel),clearcoatNormalMapUv:S&&f(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:k&&f(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ae&&f(v.diffuseRoughnessMap.channel),iridescenceMapUv:te&&f(v.iridescenceMap.channel),iridescenceThicknessMapUv:de&&f(v.iridescenceThicknessMap.channel),sheenColorMapUv:xe&&f(v.sheenColorMap.channel),sheenRoughnessMapUv:K&&f(v.sheenRoughnessMap.channel),specularMapUv:Q&&f(v.specularMap.channel),specularColorMapUv:ge&&f(v.specularColorMap.channel),specularIntensityMapUv:D&&f(v.specularIntensityMap.channel),transmissionMapUv:j&&f(v.transmissionMap.channel),thicknessMapUv:$&&f(v.thicknessMap.channel),alphaMapUv:ue&&f(v.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(re||Qe),vertexNormals:!!P.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!P.attributes.uv&&(Me||ue),fog:!!U,useFog:v.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||P.attributes.normal===void 0&&re===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:ce,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:ee,morphTextureStride:Te,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numLightProbeGrids:L.filter(be=>be.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:v.dithering,shadowMapEnabled:n.shadowMap.enabled&&N.length>0,shadowMapType:n.shadowMap.type,toneMapping:le,decodeVideoTexture:Me&&v.map.isVideoTexture===!0&&st.getTransfer(v.map.colorSpace)===pt,decodeVideoTextureEmissive:ye&&v.emissiveMap.isVideoTexture===!0&&st.getTransfer(v.emissiveMap.colorSpace)===pt,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Sn,flipSided:v.side===Qt,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:je&&v.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(je&&v.extensions.multiDraw===!0||Pe)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Je.vertexUv1s=l.has(1),Je.vertexUv2s=l.has(2),Je.vertexUv3s=l.has(3),l.clear(),Je}function x(v){const b=[];if(v.shaderID?b.push(v.shaderID):(b.push(v.customVertexShaderID),b.push(v.customFragmentShaderID)),v.defines!==void 0)for(const N in v.defines)b.push(N),b.push(v.defines[N]);return v.isRawShaderMaterial===!1&&(m(b,v),p(b,v),b.push(n.outputColorSpace)),b.push(v.customProgramCacheKey),b.join()}function m(v,b){v.push(b.precision),v.push(b.outputColorSpace),v.push(b.envMapMode),v.push(b.envMapPMREM),v.push(b.envMapMaxLod),v.push(b.envMapSize),v.push(b.mapUv),v.push(b.alphaMapUv),v.push(b.lightMapUv),v.push(b.aoMapUv),v.push(b.bumpMapUv),v.push(b.normalMapUv),v.push(b.displacementMapUv),v.push(b.emissiveMapUv),v.push(b.metalnessMapUv),v.push(b.roughnessMapUv),v.push(b.anisotropyMapUv),v.push(b.clearcoatMapUv),v.push(b.clearcoatNormalMapUv),v.push(b.clearcoatRoughnessMapUv),v.push(b.diffuseRoughnessMapUv),v.push(b.iridescenceMapUv),v.push(b.iridescenceThicknessMapUv),v.push(b.sheenColorMapUv),v.push(b.sheenRoughnessMapUv),v.push(b.specularMapUv),v.push(b.specularColorMapUv),v.push(b.specularIntensityMapUv),v.push(b.transmissionMapUv),v.push(b.thicknessMapUv),v.push(b.combine),v.push(b.fogExp2),v.push(b.sizeAttenuation),v.push(b.morphTargetsCount),v.push(b.numSunLights),v.push(b.numDirLights),v.push(b.numPointLights),v.push(b.numSpotLights),v.push(b.numSpotLightMaps),v.push(b.numHemiLights),v.push(b.numRectAreaLights),v.push(b.numSunLightShadows),v.push(b.numDirLightShadows),v.push(b.numPointLightShadows),v.push(b.numSpotLightShadows),v.push(b.numSpotLightShadowsWithMaps),v.push(b.numLightProbes),v.push(b.numLightProbeGrids),v.push(b.shadowMapType),v.push(b.toneMapping),v.push(b.numClippingPlanes),v.push(b.numClipIntersection),v.push(b.depthPacking)}function p(v,b){a.disableAll(),b.instancing&&a.enable(0),b.instancingColor&&a.enable(1),b.instancingMorph&&a.enable(2),b.matcap&&a.enable(3),b.envMap&&a.enable(4),b.normalMapObjectSpace&&a.enable(5),b.normalMapTangentSpace&&a.enable(6),b.clearcoat&&a.enable(7),b.iridescence&&a.enable(8),b.alphaTest&&a.enable(9),b.vertexColors&&a.enable(10),b.vertexAlphas&&a.enable(11),b.vertexUv1s&&a.enable(12),b.vertexUv2s&&a.enable(13),b.vertexUv3s&&a.enable(14),b.vertexTangents&&a.enable(15),b.anisotropy&&a.enable(16),b.alphaHash&&a.enable(17),b.batching&&a.enable(18),b.dispersion&&a.enable(19),b.retroreflection&&a.enable(24),b.diffuseRoughness&&a.enable(25),b.batchingColor&&a.enable(20),b.gradientMap&&a.enable(21),b.packedNormalMap&&a.enable(22),b.vertexNormals&&a.enable(23),v.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reversedDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),b.numLightProbeGrids>0&&a.enable(22),b.hasPositionAttribute&&a.enable(23),v.push(a.mask)}function _(v){const b=d[v.type];let N;if(b){const R=xn[b];N=Sh.clone(R.uniforms)}else N=v.uniforms;return N}function T(v,b){let N=u.get(b);return N!==void 0?++N.usedTimes:(N=new Yg(n,b,v,r),c.push(N),u.set(b,N)),N}function M(v){if(--v.usedTimes===0){const b=c.indexOf(v);c[b]=c[c.length-1],c.pop(),u.delete(v.cacheKey),v.destroy()}}function E(v){o.remove(v)}function w(){o.dispose()}return{getParameters:g,getProgramCacheKey:x,getUniforms:_,acquireProgram:T,releaseProgram:M,releaseShaderCache:E,programs:c,dispose:w}}function jg(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function r(a,o,l){n.get(a)[o]=l}function s(){n=new WeakMap}return{has:e,get:t,remove:i,update:r,dispose:s}}function ev(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function mc(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function gc(){const n=[];let e=0;const t=[],i=[],r=[];function s(){e=0,t.length=0,i.length=0,r.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,g,x,m,p){let _=n[e];return _===void 0?(_={id:d.id,object:d,geometry:f,material:g,materialVariant:a(d),groupOrder:x,renderOrder:d.renderOrder,z:m,group:p},n[e]=_):(_.id=d.id,_.object=d,_.geometry=f,_.material=g,_.materialVariant=a(d),_.groupOrder=x,_.renderOrder=d.renderOrder,_.z=m,_.group=p),e++,_}function l(d,f,g,x,m,p,_){_.reversedDepth===!0&&(m=-m);const T=o(d,f,g,x,m,p);g.transmission>0?i.push(T):g.transparent===!0?r.push(T):t.push(T)}function c(d,f,g,x,m,p){const _=o(d,f,g,x,m,p);g.transmission>0?i.unshift(_):g.transparent===!0?r.unshift(_):t.unshift(_)}function u(d,f){t.length>1&&t.sort(d||ev),i.length>1&&i.sort(f||mc),r.length>1&&r.sort(f||mc)}function h(){for(let d=e,f=n.length;d<f;d++){const g=n[d];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:i,transparent:r,init:s,push:l,unshift:c,finish:h,sort:u}}function tv(){let n=new WeakMap;function e(i,r){const s=n.get(i);let a;return s===void 0?(a=new gc,n.set(i,[a])):r>=s.length?(a=new gc,s.push(a)):a=s[r],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function nv(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new O,color:new Ie};break;case"SpotLight":t={position:new O,direction:new O,color:new Ie,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new O,color:new Ie,distance:0,decay:0};break;case"HemisphereLight":t={direction:new O,skyColor:new Ie,groundColor:new Ie};break;case"RectAreaLight":t={color:new Ie,position:new O,halfWidth:new O,halfHeight:new O};break}return n[e.id]=t,t}}}function iv(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new se};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new se};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new se,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let rv=0;function sv(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function av(n){const e=new nv,t=iv(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new O);const r=new O,s=new _t,a=new _t;function o(c){let u=0,h=0,d=0;for(let L=0;L<9;L++)i.probe[L].set(0,0,0);let f=0,g=0,x=0,m=0,p=0,_=0,T=0,M=0,E=0,w=0,v=0,b=0,N=0,R=0;c.sort(sv);for(let L=0,U=c.length;L<U;L++){const P=c[L],z=P.color,W=P.intensity,B=P.distance;let ne=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===di?ne=P.shadow.map.texture:ne=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)u+=z.r*W,h+=z.g*W,d+=z.b*W;else if(P.isLightProbe){for(let G=0;G<9;G++)i.probe[G].addScaledVector(P.sh.coefficients[G],W);R++}else if(P.isSunLight){const G=e.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const Y=P.shadow,ee=t.get(P);ee.shadowIntensity=Y.intensity,ee.shadowBias=Y.bias,ee.shadowNormalBias=Y.normalBias,ee.shadowRadius=Y.radius,ee.shadowMapSize.copy(Y.mapSize).multiply(Y.getFrameExtents()),i.sunShadow[g]=ee,i.sunShadowMap[g]=ne;const Te=Y.getViewportCount();for(let Ce=0;Ce<Te;Ce++)i.sunShadowMatrix[x+Ce]=Y.getMatrix(Ce),i.sunShadowCascade[x+Ce]=Y._cascadeData[Ce];x+=Te,g++}i.sun[f]=G,f++}else if(P.isDirectionalLight){const G=e.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const Y=P.shadow,ee=t.get(P);ee.shadowIntensity=Y.intensity,ee.shadowBias=Y.bias,ee.shadowNormalBias=Y.normalBias,ee.shadowRadius=Y.radius,ee.shadowMapSize=Y.mapSize,i.directionalShadow[m]=ee,i.directionalShadowMap[m]=ne,i.directionalShadowMatrix[m]=P.shadow.matrix,E++}i.directional[m]=G,m++}else if(P.isSpotLight){const G=e.get(P);G.position.setFromMatrixPosition(P.matrixWorld),G.color.copy(z).multiplyScalar(W),G.distance=B,G.coneCos=Math.cos(P.angle),G.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),G.decay=P.decay,i.spot[_]=G;const Y=P.shadow;if(P.map&&(i.spotLightMap[b]=P.map,b++,Y.updateMatrices(P),P.castShadow&&N++),i.spotLightMatrix[_]=Y.matrix,P.castShadow){const ee=t.get(P);ee.shadowIntensity=Y.intensity,ee.shadowBias=Y.bias,ee.shadowNormalBias=Y.normalBias,ee.shadowRadius=Y.radius,ee.shadowMapSize=Y.mapSize,i.spotShadow[_]=ee,i.spotShadowMap[_]=ne,v++}_++}else if(P.isRectAreaLight){const G=e.get(P);G.color.copy(z).multiplyScalar(W),G.halfWidth.set(P.width*.5,0,0),G.halfHeight.set(0,P.height*.5,0),i.rectArea[T]=G,T++}else if(P.isPointLight){const G=e.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),G.distance=P.distance,G.decay=P.decay,P.castShadow){const Y=P.shadow,ee=t.get(P);ee.shadowIntensity=Y.intensity,ee.shadowBias=Y.bias,ee.shadowNormalBias=Y.normalBias,ee.shadowRadius=Y.radius,ee.shadowMapSize=Y.mapSize,ee.shadowCameraNear=Y.camera.near,ee.shadowCameraFar=Y.camera.far,i.pointShadow[p]=ee,i.pointShadowMap[p]=ne,i.pointShadowMatrix[p]=P.shadow.matrix,w++}i.point[p]=G,p++}else if(P.isHemisphereLight){const G=e.get(P);G.skyColor.copy(P.color).multiplyScalar(W),G.groundColor.copy(P.groundColor).multiplyScalar(W),i.hemi[M]=G,M++}}T>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Ee.LTC_FLOAT_1,i.rectAreaLTC2=Ee.LTC_FLOAT_2):(i.rectAreaLTC1=Ee.LTC_HALF_1,i.rectAreaLTC2=Ee.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=h,i.ambient[2]=d;const C=i.hash;(C.sunLength!==f||C.directionalLength!==m||C.pointLength!==p||C.spotLength!==_||C.rectAreaLength!==T||C.hemiLength!==M||C.numSunShadows!==g||C.numDirectionalShadows!==E||C.numPointShadows!==w||C.numSpotShadows!==v||C.numSpotMaps!==b||C.numLightProbes!==R)&&(i.sun.length=f,i.directional.length=m,i.spot.length=_,i.rectArea.length=T,i.point.length=p,i.hemi.length=M,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=E,i.directionalShadowMap.length=E,i.directionalShadowMatrix.length=E,i.pointShadow.length=w,i.pointShadowMap.length=w,i.pointShadowMatrix.length=w,i.spotShadow.length=v,i.spotShadowMap.length=v,i.spotLightMatrix.length=v+b-N,i.spotLightMap.length=b,i.numSpotLightShadowsWithMaps=N,i.numLightProbes=R,C.sunLength=f,C.directionalLength=m,C.pointLength=p,C.spotLength=_,C.rectAreaLength=T,C.hemiLength=M,C.numSunShadows=g,C.numDirectionalShadows=E,C.numPointShadows=w,C.numSpotShadows=v,C.numSpotMaps=b,C.numLightProbes=R,i.version=rv++)}function l(c,u){let h=0,d=0,f=0,g=0,x=0,m=0;const p=u.matrixWorldInverse;for(let _=0,T=c.length;_<T;_++){const M=c[_];if(M.isSunLight){const E=i.sun[h];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(p),h++}else if(M.isDirectionalLight){const E=i.directional[d];E.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(p),d++}else if(M.isSpotLight){const E=i.spot[g];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(p),E.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(p),g++}else if(M.isRectAreaLight){const E=i.rectArea[x];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(p),a.identity(),s.copy(M.matrixWorld),s.premultiply(p),a.extractRotation(s),E.halfWidth.set(M.width*.5,0,0),E.halfHeight.set(0,M.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),x++}else if(M.isPointLight){const E=i.point[f];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(p),f++}else if(M.isHemisphereLight){const E=i.hemi[m];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(p),m++}}}return{setup:o,setupView:l,state:i}}function vc(n){const e=new av(n),t=[],i=[],r=[];function s(h){u.camera=h,t.length=0,i.length=0,r.length=0}function a(h){h.isLightProbeGrid?r.push(h):t.push(h)}function o(h){i.push(h)}function l(){e.setup(t),r.sort((h,d)=>h.priority-d.priority||h.id-d.id)}function c(h){e.setupView(t,h)}const u={lightsArray:t,shadowsArray:i,lightProbeGridArray:r,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:u,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function ov(n){let e=new WeakMap;function t(r,s=0){const a=e.get(r);let o;return a===void 0?(o=new vc(n),e.set(r,[o])):s>=a.length?(o=new vc(n),a.push(o)):o=a[s],o}function i(){e=new WeakMap}return{get:t,dispose:i}}const lv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,cv=`uniform sampler2D shadow_pass;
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
}`,uv=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],dv=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],_c=new _t,ar=new O,Sa=new O;function fv(n,e,t){let i=new Er;const r=new se,s=new se,a=new Et,o=new Eh,l=new Th,c={},u=t.maxTextureSize,h={[ui]:Qt,[Qt]:ui,[Sn]:Sn},d=new sn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new se},radius:{value:4}},vertexShader:lv,fragmentShader:cv}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const g=new Bt;g.setAttribute("position",new $n(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new yt(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=gs;let p=this.type;this.render=function(w,v,b){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;this.type===Md&&(Xe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=gs);const N=n.getRenderTarget(),R=n.getActiveCubeFace(),C=n.getActiveMipmapLevel(),L=n.state;L.setBlending(Oi),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);const U=p!==this.type;U&&v.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(z=>z.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,z=w.length;P<z;P++){const W=w[P],B=W.shadow;if(B===void 0){Xe("WebGLShadowMap:",W,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;r.copy(B.mapSize);const ne=B.getFrameExtents();r.multiply(ne),s.copy(B.mapSize),(r.x>u||r.y>u)&&(r.x>u&&(s.x=Math.floor(u/ne.x),r.x=s.x*ne.x,B.mapSize.x=s.x),r.y>u&&(s.y=Math.floor(u/ne.y),r.y=s.y*ne.y,B.mapSize.y=s.y));const G=n.state.buffers.depth.getReversed();if(B.camera._reversedDepth=G,B.map===null||U===!0){if(B.map!==null&&(B.map.depthTexture!==null&&(B.map.depthTexture.dispose(),B.map.depthTexture=null),B.map.dispose()),this.type===cr){if(W.isPointLight){Xe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}B.map=new rn(r.x,r.y,{format:di,type:ln,minFilter:qt,magFilter:qt,generateMipmaps:!1}),B.map.texture.name=W.name+".shadowMap",B.map.depthTexture=new Wi(r.x,r.y,Mn),B.map.depthTexture.name=W.name+".shadowMapDepth",B.map.depthTexture.format=Kn,B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=Mt,B.map.depthTexture.magFilter=Mt}else W.isPointLight?(B.map=new $o(r.x),B.map.depthTexture=new mu(r.x,Tn)):(B.map=new rn(r.x,r.y),B.map.depthTexture=new Wi(r.x,r.y,Tn)),B.map.depthTexture.name=W.name+".shadowMap",B.map.depthTexture.format=Kn,this.type===gs?(B.map.depthTexture.compareFunction=G?eu:jc,B.map.depthTexture.minFilter=qt,B.map.depthTexture.magFilter=qt):(B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=Mt,B.map.depthTexture.magFilter=Mt);B.camera.updateProjectionMatrix()}B.map.isWebGLCubeRenderTarget!==!0&&(B.map.width!==r.x||B.map.height!==r.y)&&B.map.setSize(r.x,r.y);const Y=B.map.isWebGLCubeRenderTarget?6:B.getViewportCount();W.isPointLight!==!0&&B.updateMatrices(W,b);const ee=(B.camera.layers.mask&4294967294)!==0?B.camera.layers:b.layers;for(let Te=0;Te<Y;Te++){const Ce=B.getCamera(Te);if(W.isPointLight){const Z=B.camera,fe=B.matrix,we=W.distance||Z.far;we!==Z.far&&(Z.far=we,Z.updateProjectionMatrix()),ar.setFromMatrixPosition(W.matrixWorld),Z.position.copy(ar),Sa.copy(Z.position),Sa.add(uv[Te]),Z.up.copy(dv[Te]),Z.lookAt(Sa),Z.updateMatrixWorld(),fe.makeTranslation(-ar.x,-ar.y,-ar.z),_c.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),B._frustum.setFromProjectionMatrix(_c,Z.coordinateSystem,Z.reversedDepth)}if(B.map.isWebGLCubeRenderTarget)n.setRenderTarget(B.map,Te),n.clear();else{Te===0&&(n.setRenderTarget(B.map),n.clear());const Z=B.getViewport(Te);a.set(s.x*Z.x,s.y*Z.y,s.x*Z.z,s.y*Z.w),L.viewport(a)}i=B.getFrustum(Te),M(v,b,Ce,W,ee,this.type)}B.isPointLightShadow!==!0&&this.type===cr&&_(B,b),B.needsUpdate=!1}p=this.type,m.needsUpdate=!1,n.setRenderTarget(N,R,C)};function _(w,v){const b=e.update(x);d.defines.VSM_SAMPLES!==w.blurSamples&&(d.defines.VSM_SAMPLES=w.blurSamples,f.defines.VSM_SAMPLES=w.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),w.mapPass===null?w.mapPass=new rn(r.x,r.y,{format:di,type:ln}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),d.uniforms.shadow_pass.value=w.map.depthTexture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,n.setRenderTarget(w.mapPass),n.clear(),n.renderBufferDirect(v,null,b,d,x,null),f.uniforms.shadow_pass.value=w.mapPass.texture,f.uniforms.resolution.value.set(w.map.width,w.map.height),f.uniforms.radius.value=w.radius,n.setRenderTarget(w.map),n.clear(),n.renderBufferDirect(v,null,b,f,x,null)}function T(w,v,b,N){let R=null;const C=b.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(C!==void 0)R=C;else if(R=b.isPointLight===!0?l:o,n.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){const L=R.uuid,U=v.uuid;let P=c[L];P===void 0&&(P={},c[L]=P);let z=P[U];z===void 0&&(z=R.clone(),P[U]=z,v.addEventListener("dispose",E)),R=z}if(R.visible=v.visible,R.wireframe=v.wireframe,N===cr?R.side=v.shadowSide!==null?v.shadowSide:v.side:R.side=v.shadowSide!==null?v.shadowSide:h[v.side],R.alphaMap=v.alphaMap,R.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,R.map=v.map,R.clipShadows=v.clipShadows,R.clippingPlanes=v.clippingPlanes,R.clipIntersection=v.clipIntersection,R.displacementMap=v.displacementMap,R.displacementScale=v.displacementScale,R.displacementBias=v.displacementBias,R.wireframeLinewidth=v.wireframeLinewidth,R.linewidth=v.linewidth,b.isPointLight===!0&&R.isMeshDistanceMaterial===!0){const L=n.properties.get(R);L.light=b}return R}function M(w,v,b,N,R,C){if(w.visible===!1)return;if(w.layers.test(R)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&C===cr)&&(!w.frustumCulled||w.intersectsFrustum(i))){w.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,w.matrixWorld);const P=e.update(w),z=w.material;if(Array.isArray(z)){const W=P.groups;for(let B=0,ne=W.length;B<ne;B++){const G=W[B],Y=z[G.materialIndex];if(Y&&Y.visible){const ee=T(w,Y,N,C);w.onBeforeShadow(n,w,v,b,P,ee,G),n.renderBufferDirect(b,null,P,ee,w,G),w.onAfterShadow(n,w,v,b,P,ee,G)}}}else if(z.visible){const W=T(w,z,N,C);w.onBeforeShadow(n,w,v,b,P,W,null),n.renderBufferDirect(b,null,P,W,w,null),w.onAfterShadow(n,w,v,b,P,W,null)}}const U=w.children;for(let P=0,z=U.length;P<z;P++)M(U[P],v,b,N,R,C)}function E(w){w.target.removeEventListener("dispose",E);for(const b in c){const N=c[b],R=w.target.uuid;R in N&&(N[R].dispose(),delete N[R])}}}function hv(n,e){function t(){let D=!1;const j=new Et;let $=null;const ve=new Et(0,0,0,0);return{setMask:function(ue){$!==ue&&!D&&(n.colorMask(ue,ue,ue,ue),$=ue)},setLocked:function(ue){D=ue},setClear:function(ue,me,ke,je,le){le===!0&&(ue*=je,me*=je,ke*=je),j.set(ue,me,ke,je),ve.equals(j)===!1&&(n.clearColor(ue,me,ke,je),ve.copy(j))},reset:function(){D=!1,$=null,ve.set(-1,0,0,0)}}}function i(){let D=!1,j=!1,$=null,ve=null,ue=null;return{setReversed:function(me){if(j!==me){const ke=e.get("EXT_clip_control");me?ke.clipControlEXT(ke.LOWER_LEFT_EXT,ke.ZERO_TO_ONE_EXT):ke.clipControlEXT(ke.LOWER_LEFT_EXT,ke.NEGATIVE_ONE_TO_ONE_EXT),j=me;const je=ue;ue=null,this.setClear(je)}},getReversed:function(){return j},setTest:function(me){me?ce(n.DEPTH_TEST):pe(n.DEPTH_TEST)},setMask:function(me){$!==me&&!D&&(n.depthMask(me),$=me)},setFunc:function(me){if(j&&(me=ef[me]),ve!==me){switch(me){case Aa:n.depthFunc(n.NEVER);break;case Ca:n.depthFunc(n.ALWAYS);break;case Ra:n.depthFunc(n.LESS);break;case xr:n.depthFunc(n.LEQUAL);break;case La:n.depthFunc(n.EQUAL);break;case Pa:n.depthFunc(n.GEQUAL);break;case Da:n.depthFunc(n.GREATER);break;case Na:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}ve=me}},setLocked:function(me){D=me},setClear:function(me){ue!==me&&(ue=me,j&&(me=1-me),n.clearDepth(me))},reset:function(){D=!1,$=null,ve=null,ue=null,j=!1}}}function r(){let D=!1,j=null,$=null,ve=null,ue=null,me=null,ke=null,je=null,le=null;return{setTest:function(He){D||(He?ce(n.STENCIL_TEST):pe(n.STENCIL_TEST))},setMask:function(He){j!==He&&!D&&(n.stencilMask(He),j=He)},setFunc:function(He,Je,be){($!==He||ve!==Je||ue!==be)&&(n.stencilFunc(He,Je,be),$=He,ve=Je,ue=be)},setOp:function(He,Je,be){(me!==He||ke!==Je||je!==be)&&(n.stencilOp(He,Je,be),me=He,ke=Je,je=be)},setLocked:function(He){D=He},setClear:function(He){le!==He&&(n.clearStencil(He),le=He)},reset:function(){D=!1,j=null,$=null,ve=null,ue=null,me=null,ke=null,je=null,le=null}}}const s=new t,a=new i,o=new r;let l={};const c=new WeakMap;let u={},h={},d={},f=new WeakMap,g=[],x=null,m=!1,p=null,_=null,T=null,M=null,E=null,w=null,v=null,b=new Ie(0,0,0),N=0,R=!1,C=null,L=null,U=null,P=null,z=null;const W=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let B=!1,ne=0;const G=n.getParameter(n.VERSION);G.indexOf("WebGL")!==-1?(ne=parseFloat(/^WebGL (\d)/.exec(G)[1]),B=ne>=1):G.indexOf("OpenGL ES")!==-1&&(ne=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),B=ne>=2);let Y=null,ee={};const Te=n.getParameter(n.SCISSOR_BOX),Ce=n.getParameter(n.VIEWPORT),Z=new Et().fromArray(Te),fe=new Et().fromArray(Ce);function we(D,j,$,ve){const ue=new Uint8Array(4),me=n.createTexture();n.bindTexture(D,me),n.texParameteri(D,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(D,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let ke=0;ke<$;ke++)D===n.TEXTURE_3D||D===n.TEXTURE_2D_ARRAY?n.texImage3D(j,0,n.RGBA,1,1,ve,0,n.RGBA,n.UNSIGNED_BYTE,ue):n.texImage2D(j+ke,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ue);return me}const Fe={};Fe[n.TEXTURE_2D]=we(n.TEXTURE_2D,n.TEXTURE_2D,1),Fe[n.TEXTURE_CUBE_MAP]=we(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Fe[n.TEXTURE_2D_ARRAY]=we(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Fe[n.TEXTURE_3D]=we(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ce(n.DEPTH_TEST),a.setFunc(xr),oe(!1),re(ml),ce(n.CULL_FACE),q(Oi);function ce(D){u[D]!==!0&&(n.enable(D),u[D]=!0)}function pe(D){u[D]!==!1&&(n.disable(D),u[D]=!1)}function Pe(D,j){return d[D]!==j?(n.bindFramebuffer(D,j),d[D]=j,D===n.DRAW_FRAMEBUFFER&&(d[n.FRAMEBUFFER]=j),D===n.FRAMEBUFFER&&(d[n.DRAW_FRAMEBUFFER]=j),!0):!1}function Me(D,j){let $=g,ve=!1;if(D){$=f.get(j),$===void 0&&($=[],f.set(j,$));const ue=D.textures;if($.length!==ue.length||$[0]!==n.COLOR_ATTACHMENT0){for(let me=0,ke=ue.length;me<ke;me++)$[me]=n.COLOR_ATTACHMENT0+me;$.length=ue.length,ve=!0}}else $[0]!==n.BACK&&($[0]=n.BACK,ve=!0);ve&&n.drawBuffers($)}function Re(D){return x!==D?(n.useProgram(D),x=D,!0):!1}const qe={[Ii]:n.FUNC_ADD,[bd]:n.FUNC_SUBTRACT,[Ed]:n.FUNC_REVERSE_SUBTRACT};qe[Td]=n.MIN,qe[wd]=n.MAX;const J={[Ad]:n.ZERO,[Cd]:n.ONE,[Rd]:n.SRC_COLOR,[Fc]:n.SRC_ALPHA,[Fd]:n.SRC_ALPHA_SATURATE,[Nd]:n.DST_COLOR,[Pd]:n.DST_ALPHA,[Ld]:n.ONE_MINUS_SRC_COLOR,[Uc]:n.ONE_MINUS_SRC_ALPHA,[Id]:n.ONE_MINUS_DST_COLOR,[Dd]:n.ONE_MINUS_DST_ALPHA,[Ud]:n.CONSTANT_COLOR,[Od]:n.ONE_MINUS_CONSTANT_COLOR,[Bd]:n.CONSTANT_ALPHA,[zd]:n.ONE_MINUS_CONSTANT_ALPHA};function q(D,j,$,ve,ue,me,ke,je,le,He){if(D===Oi){m===!0&&(pe(n.BLEND),m=!1);return}if(m===!1&&(ce(n.BLEND),m=!0),D!==yd){if(D!==p||He!==R){if((_!==Ii||E!==Ii)&&(n.blendEquation(n.FUNC_ADD),_=Ii,E=Ii),He)switch(D){case hr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case wa:n.blendFunc(n.ONE,n.ONE);break;case gl:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case vl:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:lt("WebGLState: Invalid blending: ",D);break}else switch(D){case hr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case wa:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case gl:lt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case vl:lt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:lt("WebGLState: Invalid blending: ",D);break}T=null,M=null,w=null,v=null,b.set(0,0,0),N=0,p=D,R=He}return}ue=ue||j,me=me||$,ke=ke||ve,(j!==_||ue!==E)&&(n.blendEquationSeparate(qe[j],qe[ue]),_=j,E=ue),($!==T||ve!==M||me!==w||ke!==v)&&(n.blendFuncSeparate(J[$],J[ve],J[me],J[ke]),T=$,M=ve,w=me,v=ke),(je.equals(b)===!1||le!==N)&&(n.blendColor(je.r,je.g,je.b,le),b.copy(je),N=le),p=D,R=!1}function ie(D,j){D.side===Sn?pe(n.CULL_FACE):ce(n.CULL_FACE);let $=D.side===Qt;j&&($=!$),oe($),D.blending===hr&&D.transparent===!1?q(Oi):q(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),s.setMask(D.colorWrite);const ve=D.stencilWrite;o.setTest(ve),ve&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),ye(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?ce(n.SAMPLE_ALPHA_TO_COVERAGE):pe(n.SAMPLE_ALPHA_TO_COVERAGE)}function oe(D){C!==D&&(D?n.frontFace(n.CW):n.frontFace(n.CCW),C=D)}function re(D){D!==xd?(ce(n.CULL_FACE),D!==L&&(D===ml?n.cullFace(n.BACK):D===Sd?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):pe(n.CULL_FACE),L=D}function Ue(D){D!==U&&(B&&n.lineWidth(D),U=D)}function ye(D,j,$){D?(ce(n.POLYGON_OFFSET_FILL),(P!==j||z!==$)&&(P=j,z=$,a.getReversed()&&(j=-j,$=-$),n.polygonOffset(j,$))):pe(n.POLYGON_OFFSET_FILL)}function Ge(D){D?ce(n.SCISSOR_TEST):pe(n.SCISSOR_TEST)}function $e(D){D===void 0&&(D=n.TEXTURE0+W-1),Y!==D&&(n.activeTexture(D),Y=D)}function Qe(D,j,$){$===void 0&&(Y===null?$=n.TEXTURE0+W-1:$=Y);let ve=ee[$];ve===void 0&&(ve={type:void 0,texture:void 0},ee[$]=ve),(ve.type!==D||ve.texture!==j)&&(Y!==$&&(n.activeTexture($),Y=$),n.bindTexture(D,j||Fe[D]),ve.type=D,ve.texture=j)}function I(){const D=ee[Y];D!==void 0&&D.type!==void 0&&(n.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function Ve(){try{n.compressedTexImage2D(...arguments)}catch(D){lt("WebGLState:",D)}}function Ye(){try{n.compressedTexImage3D(...arguments)}catch(D){lt("WebGLState:",D)}}function at(){try{n.texSubImage2D(...arguments)}catch(D){lt("WebGLState:",D)}}function he(){try{n.texSubImage3D(...arguments)}catch(D){lt("WebGLState:",D)}}function mt(){try{n.compressedTexSubImage2D(...arguments)}catch(D){lt("WebGLState:",D)}}function ze(){try{n.compressedTexSubImage3D(...arguments)}catch(D){lt("WebGLState:",D)}}function We(){try{n.texStorage2D(...arguments)}catch(D){lt("WebGLState:",D)}}function A(){try{n.texStorage3D(...arguments)}catch(D){lt("WebGLState:",D)}}function S(){try{n.texImage2D(...arguments)}catch(D){lt("WebGLState:",D)}}function k(){try{n.texImage3D(...arguments)}catch(D){lt("WebGLState:",D)}}function ae(D){return h[D]!==void 0?h[D]:n.getParameter(D)}function te(D,j){h[D]!==j&&(n.pixelStorei(D,j),h[D]=j)}function de(D){Z.equals(D)===!1&&(n.scissor(D.x,D.y,D.z,D.w),Z.copy(D))}function xe(D){fe.equals(D)===!1&&(n.viewport(D.x,D.y,D.z,D.w),fe.copy(D))}function K(D,j){let $=c.get(j);$===void 0&&($=new WeakMap,c.set(j,$));let ve=$.get(D);ve===void 0&&(ve=n.getUniformBlockIndex(j,D.name),n.uniformBlockBinding(j,ve,ve),$.set(D,ve))}function Q(D,j,$){const ue=c.get(j).get(D);l[ue]!==$&&(n.bindBufferBase(n.UNIFORM_BUFFER,ue,$),l[ue]=$)}function ge(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),u={},h={},Y=null,ee={},d={},l={},f=new WeakMap,g=[],x=null,m=!1,p=null,_=null,T=null,M=null,E=null,w=null,v=null,b=new Ie(0,0,0),N=0,R=!1,C=null,L=null,U=null,P=null,z=null,Z.set(0,0,n.canvas.width,n.canvas.height),fe.set(0,0,n.canvas.width,n.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:ce,disable:pe,bindFramebuffer:Pe,drawBuffers:Me,useProgram:Re,setBlending:q,setMaterial:ie,setFlipSided:oe,setCullFace:re,setLineWidth:Ue,setPolygonOffset:ye,setScissorTest:Ge,activeTexture:$e,bindTexture:Qe,unbindTexture:I,compressedTexImage2D:Ve,compressedTexImage3D:Ye,texImage2D:S,texImage3D:k,pixelStorei:te,getParameter:ae,updateUBOMapping:K,uniformBlockBinding:Q,texStorage2D:We,texStorage3D:A,texSubImage2D:at,texSubImage3D:he,compressedTexSubImage2D:mt,compressedTexSubImage3D:ze,scissor:de,viewport:xe,reset:ge}}function pv(n,e,t,i,r,s,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new se,u=new WeakMap,h=new Set;let d;const f=new WeakMap,g=new Set,x=new FinalizationRegistry(A=>g.delete(A));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(A,S){return m?new OffscreenCanvas(A,S):As("canvas")}function _(A,S,k){let ae=1;const te=We(A);if((te.width>k||te.height>k)&&(ae=k/Math.max(te.width,te.height)),ae<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const de=Math.floor(ae*te.width),xe=Math.floor(ae*te.height);d===void 0&&(d=p(de,xe));const K=S?p(de,xe):d;return K.width=de,K.height=xe,K.getContext("2d").drawImage(A,0,0,de,xe),Xe("WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+de+"x"+xe+")."),K}else return"data"in A&&Xe("WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),A;return A}function T(A){return A.generateMipmaps}function M(A){n.generateMipmap(A)}function E(A){return A.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?n.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function w(A,S,k,ae,te,de=!1){if(A!==null){if(n[A]!==void 0)return n[A];Xe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let xe;ae&&(xe=e.get("EXT_texture_norm16"),xe||Xe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let K=S;if(S===n.RED&&(k===n.FLOAT&&(K=n.R32F),k===n.HALF_FLOAT&&(K=n.R16F),k===n.UNSIGNED_BYTE&&(K=n.R8),k===n.UNSIGNED_SHORT&&xe&&(K=xe.R16_EXT),k===n.SHORT&&xe&&(K=xe.R16_SNORM_EXT)),S===n.RED_INTEGER&&(k===n.UNSIGNED_BYTE&&(K=n.R8UI),k===n.UNSIGNED_SHORT&&(K=n.R16UI),k===n.UNSIGNED_INT&&(K=n.R32UI),k===n.BYTE&&(K=n.R8I),k===n.SHORT&&(K=n.R16I),k===n.INT&&(K=n.R32I)),S===n.RG&&(k===n.FLOAT&&(K=n.RG32F),k===n.HALF_FLOAT&&(K=n.RG16F),k===n.UNSIGNED_BYTE&&(K=n.RG8),k===n.UNSIGNED_SHORT&&xe&&(K=xe.RG16_EXT),k===n.SHORT&&xe&&(K=xe.RG16_SNORM_EXT)),S===n.RG_INTEGER&&(k===n.UNSIGNED_BYTE&&(K=n.RG8UI),k===n.UNSIGNED_SHORT&&(K=n.RG16UI),k===n.UNSIGNED_INT&&(K=n.RG32UI),k===n.BYTE&&(K=n.RG8I),k===n.SHORT&&(K=n.RG16I),k===n.INT&&(K=n.RG32I)),S===n.RGB_INTEGER&&(k===n.UNSIGNED_BYTE&&(K=n.RGB8UI),k===n.UNSIGNED_SHORT&&(K=n.RGB16UI),k===n.UNSIGNED_INT&&(K=n.RGB32UI),k===n.BYTE&&(K=n.RGB8I),k===n.SHORT&&(K=n.RGB16I),k===n.INT&&(K=n.RGB32I)),S===n.RGBA_INTEGER&&(k===n.UNSIGNED_BYTE&&(K=n.RGBA8UI),k===n.UNSIGNED_SHORT&&(K=n.RGBA16UI),k===n.UNSIGNED_INT&&(K=n.RGBA32UI),k===n.BYTE&&(K=n.RGBA8I),k===n.SHORT&&(K=n.RGBA16I),k===n.INT&&(K=n.RGBA32I)),S===n.RGB&&(k===n.UNSIGNED_SHORT&&xe&&(K=xe.RGB16_EXT),k===n.SHORT&&xe&&(K=xe.RGB16_SNORM_EXT),k===n.UNSIGNED_INT_5_9_9_9_REV&&(K=n.RGB9_E5),k===n.UNSIGNED_INT_10F_11F_11F_REV&&(K=n.R11F_G11F_B10F)),S===n.RGBA){const Q=de?ws:st.getTransfer(te);k===n.FLOAT&&(K=n.RGBA32F),k===n.HALF_FLOAT&&(K=n.RGBA16F),k===n.UNSIGNED_BYTE&&(K=Q===pt?n.SRGB8_ALPHA8:n.RGBA8),k===n.UNSIGNED_SHORT&&xe&&(K=xe.RGBA16_EXT),k===n.SHORT&&xe&&(K=xe.RGBA16_SNORM_EXT),k===n.UNSIGNED_SHORT_4_4_4_4&&(K=n.RGBA4),k===n.UNSIGNED_SHORT_5_5_5_1&&(K=n.RGB5_A1)}return(K===n.R16F||K===n.R32F||K===n.RG16F||K===n.RG32F||K===n.RGBA16F||K===n.RGBA32F)&&e.get("EXT_color_buffer_float"),K}function v(A,S){let k;return A?S===null||S===Tn||S===Vi?k=n.DEPTH24_STENCIL8:S===Mn?k=n.DEPTH32F_STENCIL8:S===Mr&&(k=n.DEPTH24_STENCIL8,Xe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Tn||S===Vi?k=n.DEPTH_COMPONENT24:S===Mn?k=n.DEPTH_COMPONENT32F:S===Mr&&(k=n.DEPTH_COMPONENT16),k}function b(A,S){return T(A)===!0||A.isFramebufferTexture&&A.minFilter!==Mt&&A.minFilter!==qt?Math.log2(Math.max(S.width,S.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?S.mipmaps.length:1}function N(A){const S=new WeakRef(A);i.get(A).__ref=S,g.add(S),x.register(A,S,S)}function R(A){const S=i.get(A).__ref;S!==void 0&&(g.delete(S),x.unregister(S))}function C(A){U(A.target)}function L(A){P(A.target)}function U(A){A.removeEventListener("dispose",C),R(A),W(A),A.isVideoTexture&&u.delete(A),A.isHTMLTexture&&h.delete(A)}function P(A){A.removeEventListener("dispose",L),R(A),ne(A)}function z(){for(const A of g){const S=A.deref();S!==void 0&&(S.isRenderTarget===!0?P(S):U(S))}g.clear(),h.clear()}function W(A){const S=i.get(A);if(S.__webglInit===void 0)return;const k=A.source,ae=f.get(k);if(ae){const te=ae[S.__cacheKey];te.usedTimes--,te.usedTimes===0&&B(A),Object.keys(ae).length===0&&f.delete(k)}i.remove(A)}function B(A){const S=i.get(A);n.deleteTexture(S.__webglTexture);const k=A.source,ae=f.get(k);delete ae[S.__cacheKey],a.memory.textures--}function ne(A){const S=i.get(A);S.__depthDisposeCallback&&S.__depthDisposeCallback();const k=A.depthTexture;if(k&&k.renderTarget===A&&U(k),A.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(S.__webglFramebuffer[te]))for(let de=0;de<S.__webglFramebuffer[te].length;de++)n.deleteFramebuffer(S.__webglFramebuffer[te][de]);else n.deleteFramebuffer(S.__webglFramebuffer[te]);S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer[te])}else{if(Array.isArray(S.__webglFramebuffer))for(let te=0;te<S.__webglFramebuffer.length;te++)n.deleteFramebuffer(S.__webglFramebuffer[te]);else n.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&n.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let te=0;te<S.__webglColorRenderbuffer.length;te++)S.__webglColorRenderbuffer[te]&&n.deleteRenderbuffer(S.__webglColorRenderbuffer[te]);S.__webglDepthRenderbuffer&&n.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const ae=A.textures;for(let te=0,de=ae.length;te<de;te++){const xe=i.get(ae[te]);xe.__webglTexture&&(n.deleteTexture(xe.__webglTexture),a.memory.textures--),i.remove(ae[te])}i.remove(A)}let G=0;function Y(){G=0}function ee(){return G}function Te(A){G=A}function Ce(){const A=G;return A>=r.maxTextures&&Xe("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+r.maxTextures),G+=1,A}function Z(A){const S=[];return S.push(A.wrapS),S.push(A.wrapT),S.push(A.wrapR||0),S.push(A.magFilter),S.push(A.minFilter),S.push(A.anisotropy),S.push(A.internalFormat),S.push(A.format),S.push(A.type),S.push(A.generateMipmaps),S.push(A.mipmapsAutoUpdate),S.push(A.premultiplyAlpha),S.push(A.flipY),S.push(A.unpackAlignment),S.push(A.colorSpace),S.join()}function fe(A,S){const k=i.get(A);if(A.isVideoTexture&&mt(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&k.__version!==A.version){const ae=A.image;if(ae===null)Xe("WebGLRenderer: Texture marked for update but no image data found.");else if(ae.complete===!1)Xe("WebGLRenderer: Texture marked for update but image is incomplete");else{ie(k,A,S);return}}else A.isExternalTexture&&(k.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,k.__webglTexture,n.TEXTURE0+S)}function we(A,S){const k=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&k.__version!==A.version){ie(k,A,S);return}else A.isExternalTexture&&(k.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,k.__webglTexture,n.TEXTURE0+S)}function Fe(A,S){const k=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&k.__version!==A.version){ie(k,A,S);return}t.bindTexture(n.TEXTURE_3D,k.__webglTexture,n.TEXTURE0+S)}function ce(A,S){const k=i.get(A);if(A.version>0&&k.__version!==A.version){oe(k,A,S);return}t.bindTexture(n.TEXTURE_CUBE_MAP,k.__webglTexture,n.TEXTURE0+S)}const pe={[Ia]:n.REPEAT,[In]:n.CLAMP_TO_EDGE,[Fa]:n.MIRRORED_REPEAT},Pe={[Mt]:n.NEAREST,[Gd]:n.NEAREST_MIPMAP_NEAREST,[Hr]:n.NEAREST_MIPMAP_LINEAR,[qt]:n.LINEAR,[qs]:n.LINEAR_MIPMAP_NEAREST,[Yn]:n.LINEAR_MIPMAP_LINEAR},Me={[qd]:n.NEVER,[tu]:n.ALWAYS,[Yd]:n.LESS,[jc]:n.LEQUAL,[Zd]:n.EQUAL,[eu]:n.GEQUAL,[$d]:n.GREATER,[Kd]:n.NOTEQUAL};function Re(A,S){if(S.type===Mn&&e.has("OES_texture_float_linear")===!1&&(S.magFilter===qt||S.magFilter===qs||S.magFilter===Hr||S.magFilter===Yn||S.minFilter===qt||S.minFilter===qs||S.minFilter===Hr||S.minFilter===Yn)&&Xe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(A,n.TEXTURE_WRAP_S,pe[S.wrapS]),n.texParameteri(A,n.TEXTURE_WRAP_T,pe[S.wrapT]),(A===n.TEXTURE_3D||A===n.TEXTURE_2D_ARRAY)&&n.texParameteri(A,n.TEXTURE_WRAP_R,pe[S.wrapR]),n.texParameteri(A,n.TEXTURE_MAG_FILTER,Pe[S.magFilter]),n.texParameteri(A,n.TEXTURE_MIN_FILTER,Pe[S.minFilter]),S.compareFunction&&(n.texParameteri(A,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(A,n.TEXTURE_COMPARE_FUNC,Me[S.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===Mt||S.minFilter!==Hr&&S.minFilter!==Yn||S.type===Mn&&e.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){const k=e.get("EXT_texture_filter_anisotropic");n.texParameterf(A,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,r.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function qe(A,S){let k=!1;A.__webglInit===void 0&&(A.__webglInit=!0,S.addEventListener("dispose",C),N(S));const ae=S.source;let te=f.get(ae);te===void 0&&(te={},f.set(ae,te));const de=Z(S);if(de!==A.__cacheKey){te[de]===void 0&&(te[de]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,k=!0),te[de].usedTimes++;const xe=te[A.__cacheKey];xe!==void 0&&(te[A.__cacheKey].usedTimes--,xe.usedTimes===0&&B(S)),A.__cacheKey=de,A.__webglTexture=te[de].texture}return k}function J(A,S,k){return Math.floor(Math.floor(A/k)/S)}function q(A,S,k,ae){const de=A.updateRanges;if(de.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,S.width,S.height,k,ae,S.data);else{de.sort((D,j)=>D.start-j.start);let xe=0;for(let D=1;D<de.length;D++){const j=de[xe],$=de[D],ve=j.start+j.count,ue=J($.start,S.width,4),me=J(j.start,S.width,4);$.start<=ve+1&&ue===me&&J($.start+$.count-1,S.width,4)===ue?j.count=Math.max(j.count,$.start+$.count-j.start):(++xe,de[xe]=$)}de.length=xe+1;const K=t.getParameter(n.UNPACK_ROW_LENGTH),Q=t.getParameter(n.UNPACK_SKIP_PIXELS),ge=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,S.width);for(let D=0,j=de.length;D<j;D++){const $=de[D],ve=Math.floor($.start/4),ue=Math.ceil($.count/4),me=ve%S.width,ke=Math.floor(ve/S.width),je=ue,le=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,me),t.pixelStorei(n.UNPACK_SKIP_ROWS,ke),t.texSubImage2D(n.TEXTURE_2D,0,me,ke,je,le,k,ae,S.data)}A.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,K),t.pixelStorei(n.UNPACK_SKIP_PIXELS,Q),t.pixelStorei(n.UNPACK_SKIP_ROWS,ge)}}function ie(A,S,k){let ae=n.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(ae=n.TEXTURE_2D_ARRAY),S.isData3DTexture&&(ae=n.TEXTURE_3D);const te=qe(A,S),de=S.source;t.bindTexture(ae,A.__webglTexture,n.TEXTURE0+k);const xe=i.get(de);if(de.version!==xe.__version||te===!0){if(t.activeTexture(n.TEXTURE0+k),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){const le=st.getPrimaries(st.workingColorSpace),He=S.colorSpace===Nn?null:st.getPrimaries(S.colorSpace),Je=S.colorSpace===Nn||le===He?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Je)}t.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment);let Q=_(S.image,!1,r.maxTextureSize);Q=ze(S,Q);const ge=s.convert(S.format,S.colorSpace),D=s.convert(S.type);let j=w(S.internalFormat,ge,D,S.normalized,S.colorSpace,S.isVideoTexture);Re(ae,S);let $;const ve=S.mipmaps,ue=S.isVideoTexture!==!0,me=xe.__version===void 0||te===!0,ke=de.dataReady,je=b(S,Q);if(S.isDepthTexture)j=v(S.format===Zn,S.type),me&&(ue?t.texStorage2D(n.TEXTURE_2D,1,j,Q.width,Q.height):t.texImage2D(n.TEXTURE_2D,0,j,Q.width,Q.height,0,ge,D,null));else if(S.isDataTexture)if(ve.length>0){ue&&me&&t.texStorage2D(n.TEXTURE_2D,je,j,ve[0].width,ve[0].height);for(let le=0,He=ve.length;le<He;le++)$=ve[le],ue?ke&&t.texSubImage2D(n.TEXTURE_2D,le,0,0,$.width,$.height,ge,D,$.data):t.texImage2D(n.TEXTURE_2D,le,j,$.width,$.height,0,ge,D,$.data);S.generateMipmaps=!1}else ue?(me&&t.texStorage2D(n.TEXTURE_2D,je,j,Q.width,Q.height),ke&&q(S,Q,ge,D)):t.texImage2D(n.TEXTURE_2D,0,j,Q.width,Q.height,0,ge,D,Q.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){ue&&me&&t.texStorage3D(n.TEXTURE_2D_ARRAY,je,j,ve[0].width,ve[0].height,Q.depth);for(let le=0,He=ve.length;le<He;le++)if($=ve[le],S.format!==pn)if(ge!==null)if(ue){if(ke)if(S.layerUpdates.size>0){const Je=Jl($.width,$.height,S.format,S.type);for(const be of S.layerUpdates){const ht=$.data.subarray(be*Je/$.data.BYTES_PER_ELEMENT,(be+1)*Je/$.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,le,0,0,be,$.width,$.height,1,ge,ht)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,le,0,0,0,$.width,$.height,Q.depth,ge,$.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,le,j,$.width,$.height,Q.depth,0,$.data,0,0);else Xe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ue?ke&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,le,0,0,0,$.width,$.height,Q.depth,ge,D,$.data):t.texImage3D(n.TEXTURE_2D_ARRAY,le,j,$.width,$.height,Q.depth,0,ge,D,$.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{ue&&me&&t.texStorage2D(n.TEXTURE_2D,je,j,ve[0].width,ve[0].height);for(let le=0,He=ve.length;le<He;le++)$=ve[le],S.format!==pn?ge!==null?ue?ke&&t.compressedTexSubImage2D(n.TEXTURE_2D,le,0,0,$.width,$.height,ge,$.data):t.compressedTexImage2D(n.TEXTURE_2D,le,j,$.width,$.height,0,$.data):Xe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ue?ke&&t.texSubImage2D(n.TEXTURE_2D,le,0,0,$.width,$.height,ge,D,$.data):t.texImage2D(n.TEXTURE_2D,le,j,$.width,$.height,0,ge,D,$.data)}else if(S.isDataArrayTexture)if(ue){if(me&&t.texStorage3D(n.TEXTURE_2D_ARRAY,je,j,Q.width,Q.height,Q.depth),ke)if(S.layerUpdates.size>0){const le=Jl(Q.width,Q.height,S.format,S.type);for(const He of S.layerUpdates){const Je=Q.data.subarray(He*le/Q.data.BYTES_PER_ELEMENT,(He+1)*le/Q.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,He,Q.width,Q.height,1,ge,D,Je)}S.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,ge,D,Q.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,j,Q.width,Q.height,Q.depth,0,ge,D,Q.data);else if(S.isData3DTexture)ue?(me&&t.texStorage3D(n.TEXTURE_3D,je,j,Q.width,Q.height,Q.depth),ke&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,ge,D,Q.data)):t.texImage3D(n.TEXTURE_3D,0,j,Q.width,Q.height,Q.depth,0,ge,D,Q.data);else if(S.isFramebufferTexture){if(me)if(ue)t.texStorage2D(n.TEXTURE_2D,je,j,Q.width,Q.height);else{let le=Q.width,He=Q.height;for(let Je=0;Je<je;Je++)t.texImage2D(n.TEXTURE_2D,Je,j,le,He,0,ge,D,null),le>>=1,He>>=1}}else if(S.isHTMLTexture){if("texElementImage2D"in n){const le=n.canvas;if(le.hasAttribute("layoutsubtree")||le.setAttribute("layoutsubtree","true"),Q.parentNode!==le){le.appendChild(Q),h.add(S),le.onpaint=He=>{const Je=He.changedElements;for(const be of h)Je.includes(be.image)&&(be.needsUpdate=!0)},le.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,Q);else{const Je=n.RGBA,be=n.RGBA,ht=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,Je,be,ht,Q)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(ve.length>0){if(ue&&me){const le=We(ve[0]);t.texStorage2D(n.TEXTURE_2D,je,j,le.width,le.height)}for(let le=0,He=ve.length;le<He;le++)$=ve[le],ue?ke&&t.texSubImage2D(n.TEXTURE_2D,le,0,0,ge,D,$):t.texImage2D(n.TEXTURE_2D,le,j,ge,D,$);S.generateMipmaps=!1}else if(ue){if(me){const le=We(Q);t.texStorage2D(n.TEXTURE_2D,je,j,le.width,le.height)}ke&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ge,D,Q)}else t.texImage2D(n.TEXTURE_2D,0,j,ge,D,Q);T(S)&&S.mipmapsAutoUpdate===!0&&M(ae),xe.__version=de.version,S.onUpdate&&S.onUpdate(S)}A.__version=S.version}function oe(A,S,k){if(S.image.length!==6)return;const ae=qe(A,S),te=S.source;t.bindTexture(n.TEXTURE_CUBE_MAP,A.__webglTexture,n.TEXTURE0+k);const de=i.get(te);if(te.version!==de.__version||ae===!0){t.activeTexture(n.TEXTURE0+k);const xe=st.getPrimaries(st.workingColorSpace),K=S.colorSpace===Nn?null:st.getPrimaries(S.colorSpace),Q=S.colorSpace===Nn||xe===K?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q);const ge=S.isCompressedTexture||S.image[0].isCompressedTexture,D=S.image[0]&&S.image[0].isDataTexture,j=[];for(let be=0;be<6;be++)!ge&&!D?j[be]=_(S.image[be],!0,r.maxCubemapSize):j[be]=D?S.image[be].image:S.image[be],j[be]=ze(S,j[be]);const $=j[0],ve=s.convert(S.format,S.colorSpace),ue=s.convert(S.type);let me=w(S.internalFormat,ve,ue,S.normalized,S.colorSpace);const ke=S.isVideoTexture!==!0,je=de.__version===void 0||ae===!0,le=te.dataReady;let He=b(S,$);Re(n.TEXTURE_CUBE_MAP,S);let Je;if(S.isDepthTexture){if(me=v(S.format===Zn,S.type),je)if(ke)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,me,$.width,$.height);else for(let be=0;be<6;be++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+be,0,me,$.width,$.height,0,ve,ue,null)}else if(ge){ke&&je&&t.texStorage2D(n.TEXTURE_CUBE_MAP,He,me,$.width,$.height);for(let be=0;be<6;be++){Je=j[be].mipmaps;for(let ht=0;ht<Je.length;ht++){const Dt=Je[ht];S.format!==pn?ve!==null?ke?le&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+be,ht,0,0,Dt.width,Dt.height,ve,Dt.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+be,ht,me,Dt.width,Dt.height,0,Dt.data):Xe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ke?le&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+be,ht,0,0,Dt.width,Dt.height,ve,ue,Dt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+be,ht,me,Dt.width,Dt.height,0,ve,ue,Dt.data)}}}else{if(Je=S.mipmaps,ke&&je){Je.length>0&&He++;const be=We(j[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,He,me,be.width,be.height)}for(let be=0;be<6;be++)if(D){ke?le&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+be,0,0,0,j[be].width,j[be].height,ve,ue,j[be].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+be,0,me,j[be].width,j[be].height,0,ve,ue,j[be].data);for(let ht=0;ht<Je.length;ht++){const Bn=Je[ht].image[be].image;ke?le&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+be,ht+1,0,0,Bn.width,Bn.height,ve,ue,Bn.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+be,ht+1,me,Bn.width,Bn.height,0,ve,ue,Bn.data)}}else{ke?le&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+be,0,0,0,ve,ue,j[be]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+be,0,me,ve,ue,j[be]);for(let ht=0;ht<Je.length;ht++){const Dt=Je[ht];ke?le&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+be,ht+1,0,0,ve,ue,Dt.image[be]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+be,ht+1,me,ve,ue,Dt.image[be])}}}T(S)&&S.mipmapsAutoUpdate===!0&&M(n.TEXTURE_CUBE_MAP),de.__version=te.version,S.onUpdate&&S.onUpdate(S)}A.__version=S.version}function re(A,S,k,ae,te,de){const xe=s.convert(k.format,k.colorSpace),K=s.convert(k.type),Q=w(k.internalFormat,xe,K,k.normalized,k.colorSpace),ge=i.get(S),D=i.get(k);if(D.__renderTarget=S,!ge.__hasExternalTextures){const j=Math.max(1,S.width>>de),$=Math.max(1,S.height>>de);te===n.TEXTURE_3D||te===n.TEXTURE_2D_ARRAY?t.texImage3D(te,de,Q,j,$,S.depth,0,xe,K,null):t.texImage2D(te,de,Q,j,$,0,xe,K,null)}t.bindFramebuffer(n.FRAMEBUFFER,A),he(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ae,te,D.__webglTexture,0,at(S)):(te===n.TEXTURE_2D||te>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ae,te,D.__webglTexture,de),t.bindFramebuffer(n.FRAMEBUFFER,null)}function Ue(A,S,k){if(n.bindRenderbuffer(n.RENDERBUFFER,A),S.depthBuffer){const ae=S.depthTexture,te=ae&&ae.isDepthTexture?ae.type:null,de=v(S.stencilBuffer,te),xe=S.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;he(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,at(S),de,S.width,S.height):k?n.renderbufferStorageMultisample(n.RENDERBUFFER,at(S),de,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,de,S.width,S.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,xe,n.RENDERBUFFER,A)}else{const ae=S.textures;for(let te=0;te<ae.length;te++){const de=ae[te],xe=s.convert(de.format,de.colorSpace),K=s.convert(de.type),Q=w(de.internalFormat,xe,K,de.normalized,de.colorSpace);he(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,at(S),Q,S.width,S.height):k?n.renderbufferStorageMultisample(n.RENDERBUFFER,at(S),Q,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,Q,S.width,S.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function ye(A,S,k){const ae=S.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,A),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const te=i.get(S.depthTexture);te.__renderTarget=S;const de=ae?S.depthTexture.image[0]:S.depthTexture.image;(!te.__webglTexture||de.width!==S.width||de.height!==S.height)&&(de.width=S.width,de.height=S.height,S.depthTexture.needsUpdate=!0),ae?ce(S.depthTexture,0):fe(S.depthTexture,0);const xe=te.__webglTexture,K=at(S),Q=ae?n.TEXTURE_CUBE_MAP_POSITIVE_X+k:n.TEXTURE_2D,ge=S.depthTexture.format===Zn?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(S.depthTexture.format===Kn)he(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ge,Q,xe,0,K):n.framebufferTexture2D(n.FRAMEBUFFER,ge,Q,xe,0);else if(S.depthTexture.format===Zn)he(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ge,Q,xe,0,K):n.framebufferTexture2D(n.FRAMEBUFFER,ge,Q,xe,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Ge(A){const S=i.get(A),k=A.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==A.depthTexture){const ae=A.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),ae){const te=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,ae.removeEventListener("dispose",te)};ae.addEventListener("dispose",te),S.__depthDisposeCallback=te}S.__boundDepthTexture=ae}if(A.depthTexture&&!S.__autoAllocateDepthBuffer)if(k)for(let ae=0;ae<6;ae++)ye(S.__webglFramebuffer[ae],A,ae);else A.texture.mipmaps.length>0?ye(S.__webglFramebuffer[0],A,0):ye(S.__webglFramebuffer,A,0);else if(k){S.__webglDepthbuffer=[];for(let ae=0;ae<6;ae++)if(t.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[ae]),S.__webglDepthbuffer[ae]===void 0)S.__webglDepthbuffer[ae]=n.createRenderbuffer(),Ue(S.__webglDepthbuffer[ae],A,!1);else{const te=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,de=S.__webglDepthbuffer[ae];n.bindRenderbuffer(n.RENDERBUFFER,de),n.framebufferRenderbuffer(n.FRAMEBUFFER,te,n.RENDERBUFFER,de)}}else if(A.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=n.createRenderbuffer(),Ue(S.__webglDepthbuffer,A,!1);else{const te=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,de=S.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,de),n.framebufferRenderbuffer(n.FRAMEBUFFER,te,n.RENDERBUFFER,de)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function $e(A,S,k){const ae=i.get(A);S!==void 0&&re(ae.__webglFramebuffer,A,A.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),k!==void 0&&Ge(A)}function Qe(A){const S=A.texture,k=i.get(A),ae=i.get(S);A.addEventListener("dispose",L),N(A);const te=A.textures,de=A.isWebGLCubeRenderTarget===!0,xe=te.length>1;if(xe||(ae.__webglTexture===void 0&&(ae.__webglTexture=n.createTexture()),ae.__version=S.version,a.memory.textures++),de){k.__webglFramebuffer=[];for(let K=0;K<6;K++)if(S.mipmaps.length>0){k.__webglFramebuffer[K]=[];for(let Q=0;Q<S.mipmaps.length;Q++)k.__webglFramebuffer[K][Q]=n.createFramebuffer()}else k.__webglFramebuffer[K]=n.createFramebuffer()}else{if(S.mipmaps.length>0){k.__webglFramebuffer=[];for(let K=0;K<S.mipmaps.length;K++)k.__webglFramebuffer[K]=n.createFramebuffer()}else k.__webglFramebuffer=n.createFramebuffer();if(xe)for(let K=0,Q=te.length;K<Q;K++){const ge=i.get(te[K]);ge.__webglTexture===void 0&&(ge.__webglTexture=n.createTexture(),a.memory.textures++)}if(A.samples>0&&he(A)===!1){k.__webglMultisampledFramebuffer=n.createFramebuffer(),k.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let K=0;K<te.length;K++){const Q=te[K];k.__webglColorRenderbuffer[K]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,k.__webglColorRenderbuffer[K]);const ge=s.convert(Q.format,Q.colorSpace),D=s.convert(Q.type),j=w(Q.internalFormat,ge,D,Q.normalized,Q.colorSpace,A.isXRRenderTarget===!0),$=at(A);n.renderbufferStorageMultisample(n.RENDERBUFFER,$,j,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+K,n.RENDERBUFFER,k.__webglColorRenderbuffer[K])}n.bindRenderbuffer(n.RENDERBUFFER,null),A.depthBuffer&&(k.__webglDepthRenderbuffer=n.createRenderbuffer(),Ue(k.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(de){t.bindTexture(n.TEXTURE_CUBE_MAP,ae.__webglTexture),Re(n.TEXTURE_CUBE_MAP,S);for(let K=0;K<6;K++)if(S.mipmaps.length>0)for(let Q=0;Q<S.mipmaps.length;Q++)re(k.__webglFramebuffer[K][Q],A,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+K,Q);else re(k.__webglFramebuffer[K],A,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+K,0);T(S)?M(n.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),t.unbindTexture()}else if(xe){for(let K=0,Q=te.length;K<Q;K++){const ge=te[K],D=i.get(ge);let j=n.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(j=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(j,D.__webglTexture),Re(j,ge),re(k.__webglFramebuffer,A,ge,n.COLOR_ATTACHMENT0+K,j,0),T(ge)&&M(j)}t.unbindTexture()}else{let K=n.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(K=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(K,ae.__webglTexture),Re(K,S),S.mipmaps.length>0)for(let Q=0;Q<S.mipmaps.length;Q++)re(k.__webglFramebuffer[Q],A,S,n.COLOR_ATTACHMENT0,K,Q);else re(k.__webglFramebuffer,A,S,n.COLOR_ATTACHMENT0,K,0);T(S)?M(K):S.mipmaps.length>0&&n.texParameteri(K,n.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),t.unbindTexture()}A.depthBuffer&&Ge(A)}function I(A){const S=A.textures;for(let k=0,ae=S.length;k<ae;k++){const te=S[k];if(T(te)&&te.mipmapsAutoUpdate===!0){const de=E(A),xe=i.get(te).__webglTexture;t.bindTexture(de,xe),M(de),t.unbindTexture()}}}const Ve=[];function Ye(A){if(A.samples>0){if(he(A)===!1){const S=A.textures,k=A.width,ae=A.height;let te=n.COLOR_BUFFER_BIT;const de=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,xe=i.get(A),K=S.length>1;if(K)for(let ge=0;ge<S.length;ge++)t.bindFramebuffer(n.FRAMEBUFFER,xe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ge,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,xe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ge,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,xe.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,xe.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,xe.__webglFramebuffer);for(let ge=0;ge<S.length;ge++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(te|=n.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(te|=n.STENCIL_BUFFER_BIT)),K){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,xe.__webglColorRenderbuffer[ge]);const D=i.get(S[ge]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,D,0)}n.blitFramebuffer(0,0,k,ae,0,0,k,ae,te,n.NEAREST),l===!0&&(Ve.length=0,Ve.push(n.COLOR_ATTACHMENT0+ge),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&Ve.push(de),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Ve))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),K)for(let ge=0;ge<S.length;ge++){t.bindFramebuffer(n.FRAMEBUFFER,xe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ge,n.RENDERBUFFER,xe.__webglColorRenderbuffer[ge]);const D=i.get(S[ge]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,xe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ge,n.TEXTURE_2D,D,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,xe.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&l){const S=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[S])}}}function at(A){return Math.min(r.maxSamples,A.samples)}function he(A){const S=i.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function mt(A){const S=a.render.frame;u.get(A)!==S&&(u.set(A,S),A.update())}function ze(A,S){const k=A.colorSpace,ae=A.format,te=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||k!==Ts&&k!==Nn&&(st.getTransfer(k)===pt?(ae!==pn||te!==Jt)&&Xe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):lt("WebGLTextures: Unsupported texture color space:",k)),S}function We(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=Ce,this.resetTextureUnits=Y,this.getTextureUnits=ee,this.setTextureUnits=Te,this.setTexture2D=fe,this.setTexture2DArray=we,this.setTexture3D=Fe,this.setTextureCube=ce,this.rebindTextures=$e,this.setupRenderTarget=Qe,this.updateRenderTargetMipmap=I,this.updateMultisampleRenderTarget=Ye,this.setupDepthRenderbuffer=Ge,this.setupFrameBufferTexture=re,this.useMultisampledRTT=he,this.dispose=z}function mv(n,e){function t(i,r=Nn){let s;const a=st.getTransfer(r);if(i===Jt)return n.UNSIGNED_BYTE;if(i===Ro)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Lo)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Zc)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===$c)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===qc)return n.BYTE;if(i===Yc)return n.SHORT;if(i===Mr)return n.UNSIGNED_SHORT;if(i===Co)return n.INT;if(i===Tn)return n.UNSIGNED_INT;if(i===Mn)return n.FLOAT;if(i===ln)return n.HALF_FLOAT;if(i===Kc)return n.ALPHA;if(i===Jc)return n.RGB;if(i===pn)return n.RGBA;if(i===Kn)return n.DEPTH_COMPONENT;if(i===Zn)return n.DEPTH_STENCIL;if(i===Qc)return n.RED;if(i===Po)return n.RED_INTEGER;if(i===di)return n.RG;if(i===Do)return n.RG_INTEGER;if(i===No)return n.RGBA_INTEGER;if(i===vs||i===_s||i===xs||i===Ss)if(a===pt)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===vs)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===_s)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===xs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Ss)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===vs)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===_s)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===xs)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Ss)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Ua||i===Oa||i===Ba||i===za)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===Ua)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Oa)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Ba)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===za)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===ka||i===Ha||i===Ga||i===Va||i===Wa||i===bs||i===Xa)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(i===ka||i===Ha)return a===pt?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===Ga)return a===pt?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(i===Va)return s.COMPRESSED_R11_EAC;if(i===Wa)return s.COMPRESSED_SIGNED_R11_EAC;if(i===bs)return s.COMPRESSED_RG11_EAC;if(i===Xa)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===qa||i===Ya||i===Za||i===$a||i===Ka||i===Ja||i===Qa||i===ja||i===eo||i===to||i===no||i===io||i===ro||i===so)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(i===qa)return a===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Ya)return a===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Za)return a===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===$a)return a===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ka)return a===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Ja)return a===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Qa)return a===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===ja)return a===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===eo)return a===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===to)return a===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===no)return a===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===io)return a===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===ro)return a===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===so)return a===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===ao||i===oo||i===lo)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(i===ao)return a===pt?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===oo)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===lo)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===co||i===uo||i===Es||i===fo)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(i===co)return s.COMPRESSED_RED_RGTC1_EXT;if(i===uo)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Es)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===fo)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Vi?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}const gv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,vv=`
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

}`;class _v{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const i=new gu(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,i=new sn({vertexShader:gv,fragmentShader:vv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new yt(new gi(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class xv extends mi{constructor(e,t){super();const i=this;let r=null,s=1,a=null,o="local-floor",l=1,c=null,u=null,h=null,d=null,f=null,g=null;const x=typeof XRWebGLBinding<"u",m=new _v,p={},_=t.getContextAttributes();let T=null,M=null;const E=[],w=[],v=new se;let b=null,N=null;const R=new hn;R.viewport=new Et;const C=new hn;C.viewport=new Et;const L=[R,C],U=new Rh;let P=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let fe=E[Z];return fe===void 0&&(fe=new js,E[Z]=fe),fe.getTargetRaySpace()},this.getControllerGrip=function(Z){let fe=E[Z];return fe===void 0&&(fe=new js,E[Z]=fe),fe.getGripSpace()},this.getHand=function(Z){let fe=E[Z];return fe===void 0&&(fe=new js,E[Z]=fe),fe.getHandSpace()};function W(Z){const fe=w.indexOf(Z.inputSource);if(fe===-1)return;const we=E[fe];we!==void 0&&(we.update(Z.inputSource,Z.frame,c||a),we.dispatchEvent({type:Z.type,data:Z.inputSource}))}function B(){r.removeEventListener("select",W),r.removeEventListener("selectstart",W),r.removeEventListener("selectend",W),r.removeEventListener("squeeze",W),r.removeEventListener("squeezestart",W),r.removeEventListener("squeezeend",W),r.removeEventListener("end",B),r.removeEventListener("inputsourceschange",ne);for(let Z=0;Z<E.length;Z++){const fe=w[Z];fe!==null&&(w[Z]=null,E[Z].disconnect(fe))}P=null,z=null,m.reset();for(const Z in p)delete p[Z];if(e.setRenderTarget(T),f=null,d=null,h=null,r=null,M=null,Ce.stop(),i.isPresenting=!1,e.setPixelRatio(b),e.setSize(v.width,v.height,!1),N!==null){const Z=N.camera;Z.fov=N.fov,Z.zoom=N.zoom,Z.updateProjectionMatrix(),N=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){s=Z,i.isPresenting===!0&&Xe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,i.isPresenting===!0&&Xe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(r,t)),h},this.getFrame=function(){return g},this.getSession=function(){return r},this.setSession=async function(Z){if(r=Z,r!==null){if(T=e.getRenderTarget(),r.addEventListener("select",W),r.addEventListener("selectstart",W),r.addEventListener("selectend",W),r.addEventListener("squeeze",W),r.addEventListener("squeezestart",W),r.addEventListener("squeezeend",W),r.addEventListener("end",B),r.addEventListener("inputsourceschange",ne),_.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(v),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let we=null,Fe=null,ce=null;_.depth&&(ce=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,we=_.stencil?Zn:Kn,Fe=_.stencil?Vi:Tn);const pe={colorFormat:t.RGBA8,depthFormat:ce,scaleFactor:s};h=this.getBinding(),d=h.createProjectionLayer(pe),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),M=new rn(d.textureWidth,d.textureHeight,{format:pn,type:Jt,depthTexture:new Wi(d.textureWidth,d.textureHeight,Fe,void 0,void 0,void 0,void 0,void 0,void 0,we),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{const we={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(r,t,we),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new rn(f.framebufferWidth,f.framebufferHeight,{format:pn,type:Jt,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await r.requestReferenceSpace(o),Ce.setContext(r),Ce.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function ne(Z){for(let fe=0;fe<Z.removed.length;fe++){const we=Z.removed[fe],Fe=w.indexOf(we);Fe>=0&&(w[Fe]=null,E[Fe].disconnect(we))}for(let fe=0;fe<Z.added.length;fe++){const we=Z.added[fe];let Fe=w.indexOf(we);if(Fe===-1){for(let pe=0;pe<E.length;pe++)if(pe>=w.length){w.push(we),Fe=pe;break}else if(w[pe]===null){w[pe]=we,Fe=pe;break}if(Fe===-1)break}const ce=E[Fe];ce&&ce.connect(we)}}function G(Z,fe){fe===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(fe.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(r===null)return;let fe=Z.near,we=Z.far;m.texture!==null&&(m.depthNear>0&&(fe=m.depthNear),m.depthFar>0&&(we=m.depthFar)),U.near=C.near=R.near=fe,U.far=C.far=R.far=we,(P!==U.near||z!==U.far)&&(r.updateRenderState({depthNear:U.near,depthFar:U.far}),P=U.near,z=U.far),U.layers.mask=Z.layers.mask|6,R.layers.mask=U.layers.mask&-5,C.layers.mask=U.layers.mask&-3;const Fe=Z.parent,ce=U.cameras;G(U,Fe);for(let pe=0;pe<ce.length;pe++)G(ce[pe],Fe);U.projectionMatrix.copy(R.projectionMatrix),U.projectionMatrixInverse.copy(R.projectionMatrixInverse),N===null&&Z.isPerspectiveCamera&&(N={camera:Z,fov:Z.fov,zoom:Z.zoom}),Y(Z,U,Fe)};function Y(Z,fe,we){we===null?Z.matrix.copy(fe.matrixWorld):(Z.matrix.copy(we.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(fe.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(fe.projectionMatrix),Z.projectionMatrixInverse.copy(fe.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=br*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return U},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Z){l=Z,d!==null&&(d.fixedFoveation=Z),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Z)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(U)},this.getCameraTexture=function(Z){return p[Z]};let ee=null;function Te(Z,fe){if(u=fe.getViewerPose(c||a),g=fe,u!==null){const we=u.views;f!==null&&(e.setRenderTargetFramebuffer(M,f.framebuffer),e.setRenderTarget(M));let Fe=!1;we.length!==U.cameras.length&&(U.cameras.length=0,Fe=!0);for(let Me=0;Me<we.length;Me++){const Re=we[Me];let qe=null;if(f!==null)qe=f.getViewport(Re);else{const q=h.getViewSubImage(d,Re);qe=q.viewport,Me===0&&(e.setRenderTargetTextures(M,q.colorTexture,q.depthStencilTexture),e.setRenderTarget(M))}let J=L[Me];J===void 0&&(J=new hn,J.layers.enable(Me),J.viewport=new Et,L[Me]=J),J.matrix.fromArray(Re.transform.matrix),J.matrix.decompose(J.position,J.quaternion,J.scale),J.projectionMatrix.fromArray(Re.projectionMatrix),J.projectionMatrixInverse.copy(J.projectionMatrix).invert(),J.viewport.set(qe.x,qe.y,qe.width,qe.height),Me===0&&(U.matrix.copy(J.matrix),U.matrix.decompose(U.position,U.quaternion,U.scale)),Fe===!0&&U.cameras.push(J)}const ce=r.enabledFeatures;if(ce&&ce.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&x){h=i.getBinding();const Me=h.getDepthInformation(we[0]);Me&&Me.isValid&&Me.texture&&m.init(Me,r.renderState)}if(ce&&ce.includes("camera-access")&&x){e.state.unbindTexture(),h=i.getBinding();for(let Me=0;Me<we.length;Me++){const Re=we[Me].camera;if(Re){let qe=p[Re];qe||(qe=new gu,p[Re]=qe);const J=h.getCameraImage(Re);qe.sourceTexture=J}}}}for(let we=0;we<E.length;we++){const Fe=w[we],ce=E[we];Fe!==null&&ce!==void 0&&ce.update(Fe,fe,c||a)}ee&&ee(Z,fe),fe.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:fe}),g=null}const Ce=new Ru;Ce.setAnimationLoop(Te),this.setAnimationLoop=function(Z){ee=Z},this.dispose=function(){}}}const Sv=new _t,zu=new Ke;zu.set(-1,0,0,0,1,0,0,0,1);function Mv(n,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,wu(n)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function r(m,p,_,T,M){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?s(m,p):p.isMeshLambertMaterial?(s(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(s(m,p),h(m,p)):p.isMeshPhongMaterial?(s(m,p),u(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(s(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,M)):p.isMeshMatcapMaterial?(s(m,p),g(m,p)):p.isMeshDepthMaterial?s(m,p):p.isMeshDistanceMaterial?(s(m,p),x(m,p)):p.isMeshNormalMaterial?s(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,_,T):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Qt&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Qt&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const _=e.get(p),T=_.envMap,M=_.envMapRotation;T&&(m.envMap.value=T,m.envMapRotation.value.setFromMatrix4(Sv.makeRotationFromEuler(M)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(zu),m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,_,T){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*_,m.scale.value=T*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function u(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function h(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,_){m.ior.value=p.ior,p.diffuseRoughness>0&&(m.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=p.diffuseRoughnessMap,t(p.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Qt&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.retroreflectivity>0&&(m.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function x(m,p){const _=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function yv(n,e,t,i){let r={},s={};function a(_,T){const M=T.program;i.uniformBlockBinding(_,M,r[_.id])}function o(_,T){let M=r[_.id];M===void 0&&(g(_),M=l(_),r[_.id]=M,_.addEventListener("dispose",m));const E=T.program;i.updateUBOMapping(_,E);const w=e.render.frame;s[_.id]!==w&&(c(_),s[_.id]=w)}function l(_){const T=n.createBuffer(),M=_.__size,E=_.usage;return n.bindBuffer(n.UNIFORM_BUFFER,T),n.bufferData(n.UNIFORM_BUFFER,M,E),n.bindBuffer(n.UNIFORM_BUFFER,null),T}function c(_){const T=r[_.id],M=_.uniforms,E=_.__cache;n.bindBuffer(n.UNIFORM_BUFFER,T);for(let w=0,v=M.length;w<v;w++){const b=M[w];if(Array.isArray(b))for(let N=0,R=b.length;N<R;N++)u(b[N],w,N,E);else u(b,w,0,E)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function u(_,T,M,E){if(d(_,T,M,E)===!0){const w=_.__offset,v=_.value;if(Array.isArray(v)){let b=0;for(let N=0;N<v.length;N++){const R=v[N],C=x(R,!0);h(R,_.__data,b),b+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else h(v,_.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,w,_.__data)}}function h(_,T,M){typeof _=="number"||typeof _=="boolean"?T[M]=_:_.isMatrix3?(T[M]=_.elements[0],T[M+1]=_.elements[1],T[M+2]=_.elements[2],T[M+3]=0,T[M+4]=_.elements[3],T[M+5]=_.elements[4],T[M+6]=_.elements[5],T[M+7]=0,T[M+8]=_.elements[6],T[M+9]=_.elements[7],T[M+10]=_.elements[8],T[M+11]=0):ArrayBuffer.isView(_)?T.set(_.subarray(0,T.length-M),M):_.toArray(T,M)}function d(_,T,M,E){const w=_.value,v=T+"_"+M;if(Array.isArray(w)){E[v]===void 0&&(E[v]=[]);const b=E[v];let N=!1;for(let R=0;R<w.length;R++)f(w[R],b,R)===!0&&(N=!0);return N}return f(w,E,v)}function f(_,T,M){if(T[M]===void 0)return typeof _=="number"||typeof _=="boolean"?T[M]=_:ArrayBuffer.isView(_)?T[M]=_.slice():T[M]=_.clone(),!0;{const E=T[M];if(typeof _=="number"||typeof _=="boolean"){if(E!==_)return T[M]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(E.equals(_)===!1)return E.copy(_),!0}}return!1}function g(_){const T=_.uniforms;let M=0;const E=16;for(let v=0,b=T.length;v<b;v++){const N=Array.isArray(T[v])?T[v]:[T[v]];for(let R=0,C=N.length;R<C;R++){const L=N[R],U=Array.isArray(L.value)?L.value:[L.value],P=Array.isArray(T[v])||Array.isArray(L.value);let z=M;for(let B=0,ne=U.length;B<ne;B++){const G=U[B],Y=x(G,P),ee=M%E,Te=ee%Y.boundary,Ce=ee+Te;M+=Te,Ce!==0&&E-Ce<Y.storage&&(M+=E-Ce),B===0&&(z=M),M+=Y.storage}const W=L.type==="int"?Int32Array:L.type==="uint"?Uint32Array:Float32Array;L.__data=new W((M-z)/Float32Array.BYTES_PER_ELEMENT),L.__offset=z}}const w=M%E;return w>0&&(M+=E-w),_.__size=M,_.__cache={},this}function x(_,T){const M={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(M.boundary=4,M.storage=4):_.isVector2?(M.boundary=8,M.storage=8):_.isVector3||_.isColor?(M.boundary=16,M.storage=12):_.isVector4?(M.boundary=16,M.storage=16):_.isMatrix3?(M.boundary=16,M.storage=48):_.isMatrix4?(M.boundary=16,M.storage=64):_.isTexture?Xe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(M.boundary=16,M.storage=_.byteLength):Xe("WebGLRenderer: Unsupported uniform value type.",_),T===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(_){const T=_.target;T.removeEventListener("dispose",m),n.deleteBuffer(r[T.id]),delete r[T.id],delete s[T.id]}function p(){for(const _ in r)n.deleteBuffer(r[_]);r={},s={}}return{bind:a,update:o,dispose:p}}const bv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let _n=null;function Ev(){return _n===null&&(_n=new hu(bv,16,16,di,ln),_n.name="DFG_LUT",_n.minFilter=qt,_n.magFilter=qt,_n.wrapS=In,_n.wrapT=In,_n.generateMipmaps=!1,_n.needsUpdate=!0),_n}class Tv{constructor(e={}){const{canvas:t=Qd(),context:i=null,depth:r=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Jt}=e;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=a;const x=f,m=new Set([No,Do,Po]),p=new Set([Jt,Tn,Mr,Vi,Ro,Lo]),_=new Uint32Array(4),T=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[]};let E=null,w=null;const v=[],b=[];let N=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=En,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const R=this;let C=!1,L=null,U=null,P=null,z=null;this._outputColorSpace=Ot;let W=0,B=0,ne=null,G=-1,Y=null;const ee=new Et,Te=new Et;let Ce=null;const Z=new Ie(0);let fe=0,we=t.width,Fe=t.height,ce=1,pe=null,Pe=null;const Me=new Et(0,0,we,Fe),Re=new Et(0,0,we,Fe);let qe=!1;const J=new Er,q=new ko;let ie=!1,oe=!1;const re=new _t,Ue=new O,ye=new Et,Ge={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let $e=!1;function Qe(){return ne===null?ce:1}let I=i;function Ve(y,F){return t.getContext(y,F)}let Ye,at,he,mt,ze,We,A,S,k,ae,te,de,xe,K,Q,ge,D,j,$,ve,ue,me,ke;try{const y={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Ao}`),t.addEventListener("webglcontextlost",He,!1),t.addEventListener("webglcontextrestored",Je,!1),t.addEventListener("webglcontextcreationerror",be,!1),I===null){const F="webgl2";if(I=Ve(F,y),I===null)throw Ve(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}je()}catch(y){throw t.removeEventListener("webglcontextlost",He,!1),t.removeEventListener("webglcontextrestored",Je,!1),t.removeEventListener("webglcontextcreationerror",be,!1),lt("WebGLRenderer: "+y.message),y}function je(){Ye=new Cm(I),Ye.init(),ue=new mv(I,Ye),at=new vm(I,Ye,e,ue),he=new hv(I,Ye),at.reversedDepthBuffer&&d&&he.buffers.depth.setReversed(!0),U=I.createFramebuffer(),P=I.createFramebuffer(),z=I.createFramebuffer(),mt=new Pm(I),ze=new jg,We=new pv(I,Ye,he,ze,at,ue,mt),A=new Am(R),S=new Nh(I),me=new mm(I,S),k=new Rm(I,S,mt,me),ae=new Nm(I,k,S,me,mt),j=new Dm(I,at,We),Q=new _m(ze),te=new Qg(R,A,Ye,at,me,Q),de=new Mv(R,ze),xe=new tv,K=new ov(Ye),D=new pm(R,A,he,ae,g,l),ge=new fv(R,ae,at),ke=new yv(I,mt,at,he),$=new gm(I,Ye,mt),ve=new Lm(I,Ye,mt),mt.programs=te.programs,R.capabilities=at,R.extensions=Ye,R.properties=ze,R.renderLists=xe,R.shadowMap=ge,R.state=he,R.info=mt}x!==Jt&&(N=new Fm(x,t.width,t.height,o,r,s));const le=new xv(R,I);this.xr=le,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){const y=Ye.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){const y=Ye.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return ce},this.setPixelRatio=function(y){y!==void 0&&(ce=y,this.setSize(we,Fe,!1))},this.getSize=function(y){return y.set(we,Fe)},this.setSize=function(y,F,X=!0){if(le.isPresenting){Xe("WebGLRenderer: Can't change size while VR device is presenting.");return}we=y,Fe=F,t.width=Math.floor(y*ce),t.height=Math.floor(F*ce),X===!0&&(t.style.width=y+"px",t.style.height=F+"px"),N!==null&&N.setSize(t.width,t.height),this.setViewport(0,0,y,F)},this.getDrawingBufferSize=function(y){return y.set(we*ce,Fe*ce).floor()},this.setDrawingBufferSize=function(y,F,X){we=y,Fe=F,ce=X,t.width=Math.floor(y*X),t.height=Math.floor(F*X),this.setViewport(0,0,y,F)},this.setEffects=function(y){if(x===Jt){lt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(y){for(let F=0;F<y.length;F++)if(y[F].isOutputPass===!0){Xe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}N.setEffects(y||[])},this.getCurrentViewport=function(y){return y.copy(ee)},this.getViewport=function(y){return y.copy(Me)},this.setViewport=function(y,F,X,H){y.isVector4?Me.set(y.x,y.y,y.z,y.w):Me.set(y,F,X,H),he.viewport(ee.copy(Me).multiplyScalar(Qe()).round())},this.getScissor=function(y){return y.copy(Re)},this.setScissor=function(y,F,X,H){y.isVector4?Re.set(y.x,y.y,y.z,y.w):Re.set(y,F,X,H),he.scissor(Te.copy(Re).multiplyScalar(Qe()).round())},this.getScissorTest=function(){return qe},this.setScissorTest=function(y){he.setScissorTest(qe=y)},this.setOpaqueSort=function(y){pe=y},this.setTransparentSort=function(y){Pe=y},this.getClearColor=function(y){return y.copy(D.getClearColor())},this.setClearColor=function(){D.setClearColor(...arguments)},this.getClearAlpha=function(){return D.getClearAlpha()},this.setClearAlpha=function(){D.setClearAlpha(...arguments)},this.clear=function(y=!0,F=!0,X=!0){let H=0;if(y){let V=!1;if(ne!==null){const Se=ne.texture.format;V=m.has(Se)}if(V){const Se=ne.texture.type,Le=p.has(Se),_e=D.getClearColor(),Ae=D.getClearAlpha(),Be=_e.r,Ze=_e.g,nt=_e.b;Le?(_[0]=Be,_[1]=Ze,_[2]=nt,_[3]=Ae,I.clearBufferuiv(I.COLOR,0,_)):(T[0]=Be,T[1]=Ze,T[2]=nt,T[3]=Ae,I.clearBufferiv(I.COLOR,0,T))}else H|=I.COLOR_BUFFER_BIT}F&&(H|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(H|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&I.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(y){y.setRenderer(this),L=y},this.dispose=function(){t.removeEventListener("webglcontextlost",He,!1),t.removeEventListener("webglcontextrestored",Je,!1),t.removeEventListener("webglcontextcreationerror",be,!1),D.dispose(),xe.dispose(),K.dispose(),We.dispose(),ze.dispose(),A.dispose(),ae.dispose(),k.dispose(),me.dispose(),ke.dispose(),te.dispose(),le.dispose(),le.removeEventListener("sessionstart",sl),le.removeEventListener("sessionend",al),jn.stop()};function He(y){y.preventDefault(),Cs("WebGLRenderer: Context Lost."),C=!0}function Je(){Cs("WebGLRenderer: Context Restored."),C=!1;const y=mt.autoReset,F=ge.enabled,X=ge.autoUpdate,H=ge.needsUpdate,V=ge.type;je(),mt.autoReset=y,ge.enabled=F,ge.autoUpdate=X,ge.needsUpdate=H,ge.type=V}function be(y){lt("WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function ht(y){const F=y.target;F.removeEventListener("dispose",ht),Dt(F)}function Dt(y){Bn(y),ze.remove(y)}function Bn(y){const F=ze.get(y).programs;F!==void 0&&(F.forEach(function(X){te.releaseProgram(X)}),y.isShaderMaterial&&te.releaseShaderCache(y))}this.renderBufferDirect=function(y,F,X,H,V,Se){F===null&&(F=Ge);const Le=V.isMesh&&V.matrixWorld.determinantAffine()<0,_e=gd(y,F,X,H,V);he.setMaterial(H,Le);let Ae=X.index,Be=1;if(H.wireframe===!0){if(Ae=k.getWireframeAttribute(X),Ae===void 0)return;Be=2}const Ze=X.drawRange,nt=X.attributes.position;let De=Ze.start*Be,it=(Ze.start+Ze.count)*Be;Se!==null&&(De=Math.max(De,Se.start*Be),it=Math.min(it,(Se.start+Se.count)*Be)),Ae!==null?(De=Math.max(De,0),it=Math.min(it,Ae.count)):nt!=null&&(De=Math.max(De,0),it=Math.min(it,nt.count));const Tt=it-De;if(Tt<0||Tt===1/0)return;me.setup(V,H,_e,X,Ae);let vt,gt=$;if(Ae!==null&&(vt=S.get(Ae),gt=ve,gt.setIndex(vt)),V.isMesh)H.wireframe===!0?(he.setLineWidth(H.wireframeLinewidth*Qe()),gt.setMode(I.LINES)):gt.setMode(I.TRIANGLES);else if(V.isLine){let zt=H.linewidth;zt===void 0&&(zt=1),he.setLineWidth(zt*Qe()),V.isLineSegments?gt.setMode(I.LINES):V.isLineLoop?gt.setMode(I.LINE_LOOP):gt.setMode(I.LINE_STRIP)}else V.isPoints?gt.setMode(I.POINTS):V.isSprite&&gt.setMode(I.TRIANGLES);if(V.isBatchedMesh)if(Ye.get("WEBGL_multi_draw"))gt.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{const zt=V._multiDrawStarts,Ne=V._multiDrawCounts,Zt=V._multiDrawCount,dt=Ae?S.get(Ae).bytesPerElement:1,ei=ze.get(H).currentProgram.getUniforms();for(let kt=0;kt<Zt;kt++)ei.setValue(I,"_gl_DrawID",kt),gt.render(zt[kt]/dt,Ne[kt])}else if(V.isInstancedMesh)gt.renderInstances(De,Tt,V.count);else if(X.isInstancedBufferGeometry){const zt=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Ne=Math.min(X.instanceCount,zt);gt.renderInstances(De,Tt,Ne)}else gt.render(De,Tt)};function rl(y,F,X,H){L!==null&&y.isNodeMaterial&&L.setObject(H,y),ie===!0&&Q.setState(y,X,!1),y.transparent===!0&&y.side===Sn&&y.forceSinglePass===!1?(y.side=Qt,y.needsUpdate=!0,Qi(y,F,H),y.side=ui,y.needsUpdate=!0,Qi(y,F,H),y.side=Sn):Qi(y,F,H)}this.compile=function(y,F,X=null){X===null&&(X=y),L!==null&&L.renderStart(y,F,X),w=K.get(X),w.init(F),b.push(w),X.traverseVisible(function(V){V.isLight&&V.layers.test(F.layers)&&(w.pushLight(V),V.castShadow&&w.pushShadow(V))}),y!==X&&y.traverseVisible(function(V){V.isLight&&V.layers.test(F.layers)&&(w.pushLight(V),V.castShadow&&w.pushShadow(V))}),w.setupLights(),L!==null&&L.updateLights(w.state.lightsArray),oe=this.localClippingEnabled,ie=Q.init(this.clippingPlanes,oe),ie===!0&&Q.setGlobalState(this.clippingPlanes,F),L!==null&&ge.render(w.state.shadowsArray,X,F);const H=new Set;return y.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;const Se=V.material;if(Se)if(Array.isArray(Se))for(let Le=0;Le<Se.length;Le++){const _e=Se[Le];rl(_e,X,F,V),H.add(_e)}else rl(Se,X,F,V),H.add(Se)}),w=b.pop(),L!==null&&L.renderEnd(),H},this.compileAsync=function(y,F,X=null){const H=this.compile(y,F,X);return new Promise(V=>{function Se(){if(H.forEach(function(Le){const Ae=ze.get(Le).currentProgram;(Ae===void 0||Ae.isReady())&&H.delete(Le)}),H.size===0){V(y);return}setTimeout(Se,10)}Ye.get("KHR_parallel_shader_compile")!==null?Se():setTimeout(Se,10)})};let Gs=null;function pd(y){Gs&&Gs(y)}function sl(){jn.stop()}function al(){jn.start()}const jn=new Ru;jn.setAnimationLoop(pd),typeof self<"u"&&jn.setContext(self),this.setAnimationLoop=function(y){Gs=y,le.setAnimationLoop(y),y===null?jn.stop():jn.start()},le.addEventListener("sessionstart",sl),le.addEventListener("sessionend",al),this.render=function(y,F){if(F!==void 0&&F.isCamera!==!0){lt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;L!==null&&L.renderStart(y,F);const X=le.enabled===!0&&le.isPresenting===!0,H=N!==null&&(ne===null||X)&&N.begin(R,ne);if(y.matrixWorldAutoUpdate===!0&&y.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),le.enabled===!0&&le.isPresenting===!0&&(N===null||N.isCompositing()===!1)&&(le.cameraAutoUpdate===!0&&le.updateCamera(F),F=le.getCamera()),y.isScene===!0&&y.onBeforeRender(R,y,F,ne),w=K.get(y,b.length),w.init(F),w.state.textureUnits=We.getTextureUnits(),b.push(w),re.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?q.setFromArrayCamera(F):J.setFromProjectionMatrix(re,mn,F.reversedDepth),oe=this.localClippingEnabled,ie=Q.init(this.clippingPlanes,oe),E=xe.get(y,v.length),E.init(),v.push(E),this.info.render.frame++,le.enabled===!0&&le.isPresenting===!0){const Le=R.xr.getDepthSensingMesh();Le!==null&&Vs(Le,F,-1/0,R.sortObjects)}Vs(y,F,0,R.sortObjects),E.finish(),L!==null&&L.updateLights(w.state.lightsArray),R.sortObjects===!0&&E.sort(pe,Pe),$e=le.enabled===!1||le.isPresenting===!1||le.hasDepthSensing()===!1,$e&&D.addToRenderList(E,y),this.info.autoReset===!0&&this.info.reset(),ie===!0&&Q.beginShadows();const V=w.state.shadowsArray;if(ge.render(V,y,F),ie===!0&&Q.endShadows(),(H&&N.hasRenderPass())===!1){const Le=E.opaque,_e=E.transmissive;if(w.setupLights(),F.isArrayCamera){const Ae=F.cameras;if(_e.length>0)for(let Be=0,Ze=Ae.length;Be<Ze;Be++){const nt=Ae[Be];ll(Le,_e,y,nt)}$e&&D.render(y);for(let Be=0,Ze=Ae.length;Be<Ze;Be++){const nt=Ae[Be];ol(E,y,nt,nt.viewport)}}else _e.length>0&&ll(Le,_e,y,F),$e&&D.render(y),ol(E,y,F)}ne!==null&&B===0&&(We.updateMultisampleRenderTarget(ne),We.updateRenderTargetMipmap(ne)),H&&N.end(R),y.isScene===!0&&y.onAfterRender(R,y,F),me.resetDefaultState(),G=-1,Y=null,b.pop(),b.length>0?(w=b[b.length-1],We.setTextureUnits(w.state.textureUnits),ie===!0&&Q.setGlobalState(R.clippingPlanes,w.state.camera)):w=null,v.pop(),v.length>0?E=v[v.length-1]:E=null,L!==null&&L.renderEnd()};function Vs(y,F,X,H){if(y.visible===!1)return;if(y.layers.test(F.layers)){if(y.isGroup)X=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(F);else if(y.isLight)w.pushLight(y),y.castShadow&&w.pushShadow(y);else if(y.isSprite){const Le=F.isArrayCamera?q:J;if(!y.frustumCulled||y.intersectsFrustum(Le)){H&&ye.setFromMatrixPosition(y.matrixWorld).applyMatrix4(re);const _e=ae.update(y),Ae=y.material;Ae.visible&&E.push(y,_e,Ae,X,ye.z,null,F)}}else if(y.isMesh||y.isLine||y.isPoints){const Le=F.isArrayCamera?q:J;if(!y.frustumCulled||y.intersectsFrustum(Le)){const _e=ae.update(y),Ae=y.material;if(H&&(y.boundingSphere!==void 0?(y.boundingSphere===null&&y.computeBoundingSphere(),ye.copy(y.boundingSphere.center)):(_e.boundingSphere===null&&_e.computeBoundingSphere(),ye.copy(_e.boundingSphere.center)),ye.applyMatrix4(y.matrixWorld).applyMatrix4(re)),Array.isArray(Ae)){const Be=_e.groups;for(let Ze=0,nt=Be.length;Ze<nt;Ze++){const De=Be[Ze],it=Ae[De.materialIndex];it&&it.visible&&E.push(y,_e,it,X,ye.z,De,F)}}else Ae.visible&&E.push(y,_e,Ae,X,ye.z,null,F)}}}const Se=y.children;for(let Le=0,_e=Se.length;Le<_e;Le++)Vs(Se[Le],F,X,H)}function ol(y,F,X,H){const{opaque:V,transmissive:Se,transparent:Le}=y;w.setupLightsView(X),ie===!0&&Q.setGlobalState(R.clippingPlanes,X),H&&he.viewport(ee.copy(H)),V.length>0&&zr(V,F,X),Se.length>0&&zr(Se,F,X),Le.length>0&&zr(Le,F,X),he.buffers.depth.setTest(!0),he.buffers.depth.setMask(!0),he.buffers.color.setMask(!0),he.setPolygonOffset(!1)}function ll(y,F,X,H){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[H.id]===void 0){const De=Ye.has("EXT_color_buffer_half_float")||Ye.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[H.id]=new rn(1,1,{generateMipmaps:!0,type:De?ln:Jt,minFilter:Yn,samples:Math.max(4,at.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:st.workingColorSpace})}const Se=w.state.transmissionRenderTarget[H.id],Le=H.viewport||ee;Se.setSize(Le.z*R.transmissionResolutionScale,Le.w*R.transmissionResolutionScale);const _e=R.getRenderTarget(),Ae=R.getActiveCubeFace(),Be=R.getActiveMipmapLevel();R.setRenderTarget(Se),R.getClearColor(Z),fe=R.getClearAlpha(),fe<1&&R.setClearColor(16777215,.5),R.clear(),$e&&D.render(X);const Ze=R.toneMapping;R.toneMapping=En;const nt=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),w.setupLightsView(H),ie===!0&&Q.setGlobalState(R.clippingPlanes,H),zr(y,X,H),We.updateMultisampleRenderTarget(Se),We.updateRenderTargetMipmap(Se),Ye.has("WEBGL_multisampled_render_to_texture")===!1){let De=!1;for(let it=0,Tt=F.length;it<Tt;it++){const vt=F[it],{object:gt,geometry:zt,material:Ne,group:Zt}=vt;if(Ne.side===Sn&&gt.layers.test(H.layers)){const dt=Ne.side;Ne.side=Qt,Ne.needsUpdate=!0,cl(gt,X,H,zt,Ne,Zt),Ne.side=dt,Ne.needsUpdate=!0,De=!0}}De===!0&&(We.updateMultisampleRenderTarget(Se),We.updateRenderTargetMipmap(Se))}R.setRenderTarget(_e,Ae,Be),R.setClearColor(Z,fe),nt!==void 0&&(H.viewport=nt),R.toneMapping=Ze}function zr(y,F,X){const H=F.isScene===!0?F.overrideMaterial:null;for(let V=0,Se=y.length;V<Se;V++){const Le=y[V],{object:_e,geometry:Ae,group:Be}=Le;let Ze=Le.material;Ze.allowOverride===!0&&H!==null&&(Ze=H),_e.layers.test(X.layers)&&cl(_e,F,X,Ae,Ze,Be)}}function cl(y,F,X,H,V,Se){L!==null&&V.isNodeMaterial&&L.setObject(y,V),y.onBeforeRender(R,F,X,H,V,Se),y.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),V.onBeforeRender(R,F,X,H,y,Se),V.transparent===!0&&V.side===Sn&&V.forceSinglePass===!1?(V.side=Qt,V.needsUpdate=!0,R.renderBufferDirect(X,F,H,V,y,Se),V.side=ui,V.needsUpdate=!0,R.renderBufferDirect(X,F,H,V,y,Se),V.side=Sn):R.renderBufferDirect(X,F,H,V,y,Se),y.onAfterRender(R,F,X,H,V,Se)}function ul(y){let F=0;for(const X of y)X.texture!==null&&F++;return F}function Qi(y,F,X){F.isScene!==!0&&(F=Ge);const H=ze.get(y),V=w.state.lights,Se=w.state.shadowsArray,Le=V.state.version,_e=te.getParameters(y,V.state,Se,F,X,w.state.lightProbeGridArray),Ae=te.getProgramCacheKey(_e);let Be=H.programs;H.environment=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?F.environment:null,H.fog=F.fog;const Ze=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap;H.envMap=A.get(y.envMap||H.environment,Ze),H.envMapRotation=H.environment!==null&&y.envMap===null?F.environmentRotation:y.envMapRotation,Be===void 0&&(y.addEventListener("dispose",ht),Be=new Map,H.programs=Be,H.programVariants=new Map);let nt=Be.get(Ae);if(nt!==void 0){if(H.currentProgram===nt&&H.lightsStateVersion===Le)return fl(y,_e),nt}else _e.uniforms=te.getUniforms(y),L!==null&&y.isNodeMaterial&&L.build(y,X,_e),y.onBeforeCompile(_e,R),nt=te.acquireProgram(_e,Ae),Be.set(Ae,nt),H.uniforms=_e.uniforms;const De=H.uniforms;return(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(De.clippingPlanes=Q.uniform),fl(y,_e),H.needsLights=_d(y),H.lightsStateVersion=Le,H.needsLights&&(De.ambientLightColor.value=V.state.ambient,De.lightProbe.value=V.state.probe,De.sunLights.value=V.state.sun,De.sunLightShadows.value=V.state.sunShadow,De.directionalLights.value=V.state.directional,De.directionalLightShadows.value=V.state.directionalShadow,De.spotLights.value=V.state.spot,De.spotLightShadows.value=V.state.spotShadow,De.rectAreaLights.value=V.state.rectArea,De.ltc_1.value=V.state.rectAreaLTC1,De.ltc_2.value=V.state.rectAreaLTC2,De.pointLights.value=V.state.point,De.pointLightShadows.value=V.state.pointShadow,De.hemisphereLights.value=V.state.hemi,De.sunShadowMatrix.value=V.state.sunShadowMatrix,De.sunShadowCascade.value=V.state.sunShadowCascade,De.directionalShadowMatrix.value=V.state.directionalShadowMatrix,De.spotLightMatrix.value=V.state.spotLightMatrix,De.spotLightMap.value=V.state.spotLightMap,De.pointShadowMatrix.value=V.state.pointShadowMatrix),H.numLightProbeGrids=ul(w.state.lightProbeGridArray),H.currentProgram=nt,H.uniformsList=null,nt}function md(y,F,X,H,V){const Se=ze.get(y),Le=Se.currentProgram.id+","+H+","+V;let _e=Se.programVariants.get(Le);return _e===void 0?(_e=Qi(y,F,X),Se.programVariants.set(Le,_e)):(Se.currentProgram=_e,Se.uniformsList=null,Se.outputColorSpace=H,Se.toneMapping=V),_e}function dl(y){if(y.uniformsList===null){const F=y.currentProgram.getUniforms();y.uniformsList=ys.seqWithValue(F.seq,y.uniforms)}return y.uniformsList}function fl(y,F){const X=ze.get(y);X.outputColorSpace=F.outputColorSpace,X.batching=F.batching,X.batchingColor=F.batchingColor,X.instancing=F.instancing,X.instancingColor=F.instancingColor,X.instancingMorph=F.instancingMorph,X.skinning=F.skinning,X.morphTargets=F.morphTargets,X.morphNormals=F.morphNormals,X.morphColors=F.morphColors,X.morphTargetsCount=F.morphTargetsCount,X.numClippingPlanes=F.numClippingPlanes,X.numIntersection=F.numClipIntersection,X.vertexAlphas=F.vertexAlphas,X.vertexTangents=F.vertexTangents,X.toneMapping=F.toneMapping}function gd(y,F,X,H,V){F.isScene!==!0&&(F=Ge),We.resetTextureUnits();const Se=F.fog,Le=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?F.environment:null,_e=ne===null?R.outputColorSpace:ne.isXRRenderTarget===!0?ne.texture.colorSpace:st.workingColorSpace,Ae=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Be=A.get(H.envMap||Le,Ae),Ze=H.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,nt=!!X.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),De=!!X.morphAttributes.position,it=!!X.morphAttributes.normal,Tt=!!X.morphAttributes.color;let vt=En;H.toneMapped&&(ne===null||ne.isXRRenderTarget===!0)&&(vt=R.toneMapping);const gt=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,zt=gt!==void 0?gt.length:0,Ne=ze.get(H),Zt=w.state.lights;if(ie===!0&&(oe===!0||y!==Y)){const xt=y===Y&&H.id===G;Q.setState(H,y,xt)}let dt=!1,ei=!1;H.version===Ne.__version?Ne.needsLights&&Ne.lightsStateVersion!==Zt.state.version||V.isBatchedMesh&&Ne.batching===!1||!V.isBatchedMesh&&Ne.batching===!0||V.isBatchedMesh&&Ne.batchingColor===!0&&V._colorsTexture===null||V.isBatchedMesh&&Ne.batchingColor===!1&&V._colorsTexture!==null||V.isInstancedMesh&&Ne.instancing===!1||!V.isInstancedMesh&&Ne.instancing===!0||V.isSkinnedMesh&&Ne.skinning===!1||!V.isSkinnedMesh&&Ne.skinning===!0||V.isInstancedMesh&&Ne.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Ne.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Ne.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Ne.instancingMorph===!1&&V.morphTexture!==null||Ne.envMap!==Be||H.fog===!0&&Ne.fog!==Se||Ne.numClippingPlanes!==void 0&&(Ne.numClippingPlanes!==Q.numPlanes||Ne.numIntersection!==Q.numIntersection)||Ne.vertexAlphas!==Ze||Ne.vertexTangents!==nt||Ne.morphTargets!==De||Ne.morphNormals!==it||Ne.morphColors!==Tt||Ne.morphTargetsCount!==zt||Ne.numLightProbeGrids!==ul(w.state.lightProbeGridArray)?dt=!0:(Ne.outputColorSpace!==_e||Ne.toneMapping!==vt)&&(ei=!0):(dt=!0,Ne.__version=H.version);let kt=Ne.currentProgram;(dt===!0||ei===!0)&&(kt=ei===!0?md(H,F,V,_e,vt):Qi(H,F,V),L&&H.isNodeMaterial&&L.onUpdateProgram(H,kt,Ne));let kr=!1,zn=!1,ti=!1;const ot=kt.getUniforms(),Ut=Ne.uniforms;if(he.useProgram(kt.program)&&(kr=!0,zn=!0,ti=!0),H.id!==G&&(G=H.id,zn=!0),kr||Y!==y){he.buffers.depth.getReversed()&&y.reversedDepth!==!0&&(y._reversedDepth=!0,y.updateProjectionMatrix()),ot.setValue(I,"projectionMatrix",y.projectionMatrix),ot.setValue(I,"viewMatrix",y.matrixWorldInverse);const Nt=ot.map.cameraPosition;Nt!==void 0&&Nt.setValue(I,Ue.setFromMatrixPosition(y.matrixWorld)),at.logarithmicDepthBuffer&&ot.setValue(I,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&ot.setValue(I,"isOrthographic",y.isOrthographicCamera===!0),Y!==y&&(Y=y,zn=!0,ti=!0)}if(Ne.needsLights&&(Zt.state.sunShadowMap.length>0&&ot.setValue(I,"sunShadowMap",Zt.state.sunShadowMap,We),Zt.state.directionalShadowMap.length>0&&ot.setValue(I,"directionalShadowMap",Zt.state.directionalShadowMap,We),Zt.state.spotShadowMap.length>0&&ot.setValue(I,"spotShadowMap",Zt.state.spotShadowMap,We),Zt.state.pointShadowMap.length>0&&ot.setValue(I,"pointShadowMap",Zt.state.pointShadowMap,We)),V.isSkinnedMesh){ot.setOptional(I,V,"bindMatrix"),ot.setOptional(I,V,"bindMatrixInverse");const xt=V.skeleton;xt&&(xt.boneTexture===null&&xt.computeBoneTexture(),ot.setValue(I,"boneTexture",xt.boneTexture,We))}V.isBatchedMesh&&(ot.setOptional(I,V,"batchingTexture"),ot.setValue(I,"batchingTexture",V._matricesTexture,We),ot.setOptional(I,V,"batchingIdTexture"),ot.setValue(I,"batchingIdTexture",V._indirectTexture,We),ot.setOptional(I,V,"batchingColorTexture"),V._colorsTexture!==null&&ot.setValue(I,"batchingColorTexture",V._colorsTexture,We));const cn=X.morphAttributes;if((cn.position!==void 0||cn.normal!==void 0||cn.color!==void 0)&&j.update(V,X,kt),(zn||Ne.receiveShadow!==V.receiveShadow)&&(Ne.receiveShadow=V.receiveShadow,ot.setValue(I,"receiveShadow",V.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&F.environment!==null&&(Ut.envMapIntensity.value=F.environmentIntensity),Ut.dfgLUT!==void 0&&(Ut.dfgLUT.value=Ev()),zn){if(ot.setValue(I,"toneMappingExposure",R.toneMappingExposure),Ne.needsLights&&vd(Ut,ti),Se&&H.fog===!0&&de.refreshFogUniforms(Ut,Se),de.refreshMaterialUniforms(Ut,H,ce,Fe,w.state.transmissionRenderTarget[y.id]),Ne.needsLights&&Ne.numLightProbeGrids>0){const xt=M;let Nt=0;for(const An of w.state.lightProbeGridArray)An.texture!==null&&(xt.textures[Nt]=An.texture,xt.min[Nt]=An.boundingBox.min,xt.max[Nt]=An.boundingBox.max,xt.resolution[Nt]=An.resolution,Nt++);for(const An in xt)xt[An].length=Nt;Ut.probesSH.value=xt.textures,Ut.probesMin.value=xt.min,Ut.probesMax.value=xt.max,Ut.probesResolution.value=xt.resolution}ys.upload(I,dl(Ne),Ut,We)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(ys.upload(I,dl(Ne),Ut,We),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&ot.setValue(I,"center",V.center),ot.setValue(I,"modelViewMatrix",V.modelViewMatrix),ot.setValue(I,"normalMatrix",V.normalMatrix),ot.setValue(I,"modelMatrix",V.matrixWorld),H.uniformsGroups!==void 0){const xt=H.uniformsGroups;for(let Nt=0,An=xt.length;Nt<An;Nt++){const pl=xt[Nt];ke.update(pl,kt),ke.bind(pl,kt)}}return kt}function vd(y,F){y.ambientLightColor.needsUpdate=F,y.lightProbe.needsUpdate=F,y.sunLights.needsUpdate=F,y.sunLightShadows.needsUpdate=F,y.directionalLights.needsUpdate=F,y.directionalLightShadows.needsUpdate=F,y.pointLights.needsUpdate=F,y.pointLightShadows.needsUpdate=F,y.spotLights.needsUpdate=F,y.spotLightShadows.needsUpdate=F,y.rectAreaLights.needsUpdate=F,y.hemisphereLights.needsUpdate=F}function _d(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return W},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return ne},this.setRenderTargetTextures=function(y,F,X){const H=ze.get(y);H.__autoAllocateDepthBuffer=y.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),ze.get(y.texture).__webglTexture=F,ze.get(y.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:X,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(y,F){const X=ze.get(y);X.__webglFramebuffer=F,X.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(y,F=0,X=0){ne=y,W=F,B=X;let H=null,V=!1,Se=!1;if(y){const _e=ze.get(y);if(_e.__useDefaultFramebuffer!==void 0){he.bindFramebuffer(I.FRAMEBUFFER,_e.__webglFramebuffer),ee.copy(y.viewport),Te.copy(y.scissor),Ce=y.scissorTest,he.viewport(ee),he.scissor(Te),he.setScissorTest(Ce),G=-1;return}else if(_e.__webglFramebuffer===void 0)We.setupRenderTarget(y);else if(_e.__hasExternalTextures)We.rebindTextures(y,ze.get(y.texture).__webglTexture,ze.get(y.depthTexture).__webglTexture);else if(y.depthBuffer){const Ze=y.depthTexture;if(_e.__boundDepthTexture!==Ze){if(Ze!==null&&ze.has(Ze)&&(y.width!==Ze.image.width||y.height!==Ze.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");We.setupDepthRenderbuffer(y)}}const Ae=y.texture;(Ae.isData3DTexture||Ae.isDataArrayTexture||Ae.isCompressedArrayTexture)&&(Se=!0);const Be=ze.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(Array.isArray(Be[F])?H=Be[F][X]:H=Be[F],V=!0):y.samples>0&&We.useMultisampledRTT(y)===!1?H=ze.get(y).__webglMultisampledFramebuffer:Array.isArray(Be)?H=Be[X]:H=Be,ee.copy(y.viewport),Te.copy(y.scissor),Ce=y.scissorTest}else ee.copy(Me).multiplyScalar(ce).floor(),Te.copy(Re).multiplyScalar(ce).floor(),Ce=qe;if(X!==0&&(H=U),he.bindFramebuffer(I.FRAMEBUFFER,H)&&he.drawBuffers(y,H),he.viewport(ee),he.scissor(Te),he.setScissorTest(Ce),V){const _e=ze.get(y.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+F,_e.__webglTexture,X)}else if(Se){const _e=F;for(let Ae=0;Ae<y.textures.length;Ae++){const Be=ze.get(y.textures[Ae]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+Ae,Be.__webglTexture,X,_e)}}else if(y!==null&&X!==0){const _e=ze.get(y.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,_e.__webglTexture,X)}G=-1};function hl(y){const F=ze.get(y);return(F.__readFormat!==y.format||F.__readType!==y.type)&&(F.__readFormat=y.format,F.__readType=y.type,F.__formatReadable=at.textureFormatReadable(y.format),F.__typeReadable=at.textureTypeReadable(y.type)),F}this.readRenderTargetPixels=function(y,F,X,H,V,Se,Le,_e=0){if(!(y&&y.isWebGLRenderTarget)){lt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ae=ze.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&Le!==void 0&&(Ae=Ae[Le],Array.isArray(Ae)&&(Ae=Ae[0])),Ae){he.bindFramebuffer(I.FRAMEBUFFER,Ae);try{const Be=y.textures[_e],Ze=Be.format,nt=Be.type;y.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+_e);const De=hl(Be);if(De.__formatReadable===!1){lt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(De.__typeReadable===!1){lt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=y.width-H&&X>=0&&X<=y.height-V&&I.readPixels(F,X,H,V,ue.convert(Ze),ue.convert(nt),Se)}finally{const Be=ne!==null?ze.get(ne).__webglFramebuffer:null;he.bindFramebuffer(I.FRAMEBUFFER,Be)}}},this.readRenderTargetPixelsAsync=async function(y,F,X,H,V,Se,Le,_e=0){if(!(y&&y.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ae=ze.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&Le!==void 0&&(Ae=Ae[Le],Array.isArray(Ae)&&(Ae=Ae[0])),Ae)if(F>=0&&F<=y.width-H&&X>=0&&X<=y.height-V){he.bindFramebuffer(I.FRAMEBUFFER,Ae);const Be=y.textures[_e],Ze=Be.format,nt=Be.type;y.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+_e);const De=hl(Be);if(De.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(De.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const it=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,it),I.bufferData(I.PIXEL_PACK_BUFFER,Se.byteLength,I.STREAM_READ),I.readPixels(F,X,H,V,ue.convert(Ze),ue.convert(nt),0),I.bindBuffer(I.PIXEL_PACK_BUFFER,null);const Tt=ne!==null?ze.get(ne).__webglFramebuffer:null;he.bindFramebuffer(I.FRAMEBUFFER,Tt);const vt=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await jd(I,vt,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,it),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,Se),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),I.deleteBuffer(it),I.deleteSync(vt),Se}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(y,F=null,X=0){const H=Math.pow(2,-X),V=Math.floor(y.image.width*H),Se=Math.floor(y.image.height*H),Le=F!==null?F.x:0,_e=F!==null?F.y:0;We.setTexture2D(y,0),I.copyTexSubImage2D(I.TEXTURE_2D,X,0,0,Le,_e,V,Se),he.unbindTexture()},this.copyTextureToTexture=function(y,F,X=null,H=null,V=0,Se=0){let Le,_e,Ae,Be,Ze,nt,De,it,Tt;const vt=y.isCompressedTexture?y.mipmaps[Se]:y.image;if(X!==null)Le=X.max.x-X.min.x,_e=X.max.y-X.min.y,Ae=X.isBox3?X.max.z-X.min.z:1,Be=X.min.x,Ze=X.min.y,nt=X.isBox3?X.min.z:0;else{const ot=Math.pow(2,-V);Le=Math.floor(vt.width*ot),_e=Math.floor(vt.height*ot),y.isDataArrayTexture?Ae=vt.depth:y.isData3DTexture?Ae=Math.floor(vt.depth*ot):Ae=1,Be=0,Ze=0,nt=0}H!==null?(De=H.x,it=H.y,Tt=H.z):(De=0,it=0,Tt=0);const gt=ue.convert(F.format),zt=ue.convert(F.type);let Ne;F.isData3DTexture?(We.setTexture3D(F,0),Ne=I.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(We.setTexture2DArray(F,0),Ne=I.TEXTURE_2D_ARRAY):(We.setTexture2D(F,0),Ne=I.TEXTURE_2D),he.activeTexture(I.TEXTURE0),he.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,F.flipY),he.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),he.pixelStorei(I.UNPACK_ALIGNMENT,F.unpackAlignment);const Zt=he.getParameter(I.UNPACK_ROW_LENGTH),dt=he.getParameter(I.UNPACK_IMAGE_HEIGHT),ei=he.getParameter(I.UNPACK_SKIP_PIXELS),kt=he.getParameter(I.UNPACK_SKIP_ROWS),kr=he.getParameter(I.UNPACK_SKIP_IMAGES);he.pixelStorei(I.UNPACK_ROW_LENGTH,vt.width),he.pixelStorei(I.UNPACK_IMAGE_HEIGHT,vt.height),he.pixelStorei(I.UNPACK_SKIP_PIXELS,Be),he.pixelStorei(I.UNPACK_SKIP_ROWS,Ze),he.pixelStorei(I.UNPACK_SKIP_IMAGES,nt);const zn=y.isDataArrayTexture||y.isData3DTexture,ti=F.isDataArrayTexture||F.isData3DTexture;if(y.isDepthTexture){const ot=ze.get(y),Ut=ze.get(F),cn=ze.get(ot.__renderTarget),xt=ze.get(Ut.__renderTarget);he.bindFramebuffer(I.READ_FRAMEBUFFER,cn.__webglFramebuffer),he.bindFramebuffer(I.DRAW_FRAMEBUFFER,xt.__webglFramebuffer);for(let Nt=0;Nt<Ae;Nt++)zn&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,ze.get(y).__webglTexture,V,nt+Nt),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,ze.get(F).__webglTexture,Se,Tt+Nt)),I.blitFramebuffer(Be,Ze,Be+Le,Ze+_e,De,it,De+Le,it+_e,I.DEPTH_BUFFER_BIT,I.NEAREST);he.bindFramebuffer(I.READ_FRAMEBUFFER,null),he.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(V!==0||y.isRenderTargetTexture||ze.has(y)){const ot=ze.get(y),Ut=ze.get(F);he.bindFramebuffer(I.READ_FRAMEBUFFER,P),he.bindFramebuffer(I.DRAW_FRAMEBUFFER,z);for(let cn=0;cn<Ae;cn++)zn?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,ot.__webglTexture,V,nt+cn):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,ot.__webglTexture,V),ti?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Ut.__webglTexture,Se,Tt+cn):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Ut.__webglTexture,Se),V!==0?I.blitFramebuffer(Be,Ze,Be+Le,Ze+_e,De,it,De+Le,it+_e,I.COLOR_BUFFER_BIT,I.NEAREST):ti?I.copyTexSubImage3D(Ne,Se,De,it,Tt+cn,Be,Ze,Le,_e):I.copyTexSubImage2D(Ne,Se,De,it,Be,Ze,Le,_e);he.bindFramebuffer(I.READ_FRAMEBUFFER,null),he.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else ti?y.isDataTexture||y.isData3DTexture?I.texSubImage3D(Ne,Se,De,it,Tt,Le,_e,Ae,gt,zt,vt.data):F.isCompressedArrayTexture?I.compressedTexSubImage3D(Ne,Se,De,it,Tt,Le,_e,Ae,gt,vt.data):I.texSubImage3D(Ne,Se,De,it,Tt,Le,_e,Ae,gt,zt,vt):y.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,Se,De,it,Le,_e,gt,zt,vt.data):y.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,Se,De,it,vt.width,vt.height,gt,vt.data):I.texSubImage2D(I.TEXTURE_2D,Se,De,it,Le,_e,gt,zt,vt);he.pixelStorei(I.UNPACK_ROW_LENGTH,Zt),he.pixelStorei(I.UNPACK_IMAGE_HEIGHT,dt),he.pixelStorei(I.UNPACK_SKIP_PIXELS,ei),he.pixelStorei(I.UNPACK_SKIP_ROWS,kt),he.pixelStorei(I.UNPACK_SKIP_IMAGES,kr),Se===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&I.generateMipmap(Ne),he.unbindTexture()},this.initRenderTarget=function(y){ze.get(y).__webglFramebuffer===void 0&&We.setupRenderTarget(y)},this.initTexture=function(y){y.isCubeTexture?We.setTextureCube(y,0):y.isData3DTexture?We.setTexture3D(y,0):y.isDataArrayTexture||y.isCompressedArrayTexture?We.setTexture2DArray(y,0):We.setTexture2D(y,0),he.unbindTexture()},this.resetState=function(){W=0,B=0,ne=null,he.reset(),me.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return mn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=st._getDrawingBufferColorSpace(e),t.unpackColorSpace=st._getUnpackColorSpace()}}const Xt=["#e2e7ed","#9fa9b5","#424d5a","#df342d"],Ct=[{at:0,region:"Catania",skyTop:"#6d7782",skyHorizon:"#9ea8b2",fogColor:"#98a2ac",fogDensity:.017,sunDirection:[-.36,.24,-.9],sunColor:"#dde4ea",sunIntensity:1,ambient:1.05,cloudDensity:.78,terrainWeights:{sea:0,plain:0,snowMountains:0,tundra:0,city:0,runway:1},altitudeM:0,timeZoneOffsetH:0,uiBackground:"#8a939c",rain:.85,aurora:0,night:0,palette:["#1d242c","#2a333d","#3a444f","#4f5963","#616c77","#737e89","#848f9a","#96a1ab","#a8b2bc","#bac3cc","#cdd5dc","#e7edf2",...Xt]},{at:.06,region:"Catania",skyTop:"#5f7e9c",skyHorizon:"#c6cab4",fogColor:"#babfa9",fogDensity:.0125,sunDirection:[-.3,.29,-.91],sunColor:"#f6ebd0",sunIntensity:1.55,ambient:.98,cloudDensity:.65,terrainWeights:{sea:.4,plain:.3,snowMountains:0,tundra:0,city:0,runway:.3},altitudeM:900,timeZoneOffsetH:0,uiBackground:"#a9a68b",rain:.35,aurora:0,night:0,palette:["#243038","#38464d","#4f5e58","#687771","#818c7d","#989e8a","#b0b199","#c6c5ad","#d8d7c2","#6d849a","#8da3b4","#ecead8",...Xt]},{at:.15,region:"Etna",skyTop:"#2f6fb3",skyHorizon:"#c2def0",fogColor:"#c4deee",fogDensity:.0085,sunDirection:[-.22,.38,-.89],sunColor:"#fff4d6",sunIntensity:2.15,ambient:.96,cloudDensity:.56,terrainWeights:{sea:.15,plain:0,snowMountains:.85,tundra:0,city:0,runway:0},altitudeM:4200,timeZoneOffsetH:0,uiBackground:"#decb7e",rain:0,aurora:0,night:0,palette:["#183c66","#2a5f9c","#3d7ec2","#5ea0d8","#86bde6","#afd5ee","#cee3f2","#dce6ee","#f5f8fa","#b7c6d4","#5c7282","#355666",...Xt]},{at:.26,region:"Stretto di Messina",skyTop:"#3574ab",skyHorizon:"#bdd8e4",fogColor:"#b7d2de",fogDensity:.009,sunDirection:[-.16,.34,-.92],sunColor:"#ffefd1",sunIntensity:2.05,ambient:.92,cloudDensity:.44,terrainWeights:{sea:.72,plain:.28,snowMountains:0,tundra:0,city:0,runway:0},altitudeM:8200,timeZoneOffsetH:0,uiBackground:"#9ec0cc",rain:0,aurora:0,night:0,palette:["#15364d","#224f6e","#3574ab","#5b96bd","#88b8d0","#b7d2de","#d9e9f0","#f4f8fa","#3f6350","#6c8566","#98a684","#234a5c",...Xt]},{at:.38,region:"Isole Eolie",skyTop:"#4c7cb3",skyHorizon:"#ebd0b8",fogColor:"#dec8b8",fogDensity:.009,sunDirection:[-.12,.28,-.95],sunColor:"#ffe1be",sunIntensity:2.05,ambient:.88,cloudDensity:.48,terrainWeights:{sea:.85,plain:0,snowMountains:.15,tundra:0,city:0,runway:0},altitudeM:10400,timeZoneOffsetH:0,uiBackground:"#ecc8aa",rain:0,aurora:0,night:0,palette:["#1e3248","#334d69","#4c7cb3","#7aa0c6","#b8cde0","#ebd0b8","#f5e2cf","#fcf4e8","#2a4a63","#526f82","#8a8286","#5e5b66",...Xt]},{at:.52,region:"Mar Tirreno",skyTop:"#5c5d8c",skyHorizon:"#f2b082",fogColor:"#e4a67e",fogDensity:.0095,sunDirection:[-.04,.18,-.98],sunColor:"#ffc28f",sunIntensity:2.1,ambient:.78,cloudDensity:.55,terrainWeights:{sea:.95,plain:.05,snowMountains:0,tundra:0,city:0,runway:0},altitudeM:10700,timeZoneOffsetH:0,uiBackground:"#eda47b",rain:0,aurora:0,night:.06,palette:["#22253d","#3a3d61","#545882","#75688f","#9b7b92","#bf8e8d","#d89d88","#eca985","#f7be95","#fcd7b2","#fff0d4","#263e54",...Xt]},{at:.65,region:"Golfo di Napoli",skyTop:"#33294d",skyHorizon:"#f57633",fogColor:"#d96938",fogDensity:.011,sunDirection:[.02,.08,-.996],sunColor:"#ffa154",sunIntensity:2.35,ambient:.62,cloudDensity:.42,terrainWeights:{sea:.55,plain:0,snowMountains:.25,tundra:0,city:.2,runway:0},altitudeM:9800,timeZoneOffsetH:0,uiBackground:"#df662c",rain:0,aurora:0,night:.22,palette:["#1a162b","#2b203f","#482c4f","#6b334e","#923d42","#b84c35","#d9622d","#ee7c35","#f99c4c","#ffc072","#ffe0a3","#fff4cc",...Xt]},{at:.78,region:"Isole Pontine",skyTop:"#0d1930",skyHorizon:"#2a415e",fogColor:"#223650",fogDensity:.0115,sunDirection:[.14,-.14,-.98],sunColor:"#698bb2",sunIntensity:.58,ambient:.42,cloudDensity:.3,terrainWeights:{sea:.75,plain:0,snowMountains:0,tundra:0,city:.25,runway:0},altitudeM:6200,timeZoneOffsetH:0,uiBackground:"#192742",rain:0,aurora:0,night:.74,palette:["#000f1b","#001d29","#002934","#003641","#164b61","#2b617a","#4a7f96","#72a1b3","#b85a20","#eb5a00","#ff8d43","#ffd09f",...Xt]},{at:.89,region:"Costa Laziale",skyTop:"#091428",skyHorizon:"#1f324d",fogColor:"#1a2b44",fogDensity:.012,sunDirection:[.22,-.22,-.95],sunColor:"#56799f",sunIntensity:.46,ambient:.38,cloudDensity:.24,terrainWeights:{sea:.3,plain:.1,snowMountains:0,tundra:0,city:.6,runway:0},altitudeM:2400,timeZoneOffsetH:0,uiBackground:"#142038",rain:0,aurora:0,night:.84,palette:["#000f1b","#001d29","#002934","#003641","#16455a","#2b596e","#49758a","#6c92a4","#c25414","#eb5a00","#ff8d43","#ffd09f",...Xt]},{at:.97,region:"Roma Fiumicino",skyTop:"#101d33",skyHorizon:"#2a3f5c",fogColor:"#253952",fogDensity:.0125,sunDirection:[.26,-.18,-.95],sunColor:"#6687ab",sunIntensity:.5,ambient:.44,cloudDensity:.2,terrainWeights:{sea:0,plain:0,snowMountains:0,tundra:0,city:.28,runway:.72},altitudeM:180,timeZoneOffsetH:0,uiBackground:"#1c2a40",rain:0,aurora:0,night:.78,palette:["#071321","#101d33","#1c2a40","#2a3f5c","#3d5470","#546b85","#7288a1","#95a8bd","#c95c18","#eb5a00","#ff8d43","#ffdfb8",...Xt]},{at:1,region:"Roma Fiumicino",skyTop:"#122036",skyHorizon:"#2e4461",fogColor:"#283d57",fogDensity:.013,sunDirection:[.28,-.16,-.94],sunColor:"#6d8db0",sunIntensity:.52,ambient:.48,cloudDensity:.18,terrainWeights:{sea:0,plain:0,snowMountains:0,tundra:0,city:0,runway:1},altitudeM:0,timeZoneOffsetH:0,uiBackground:"#1f2e45",rain:0,aurora:0,night:.74,palette:["#081422","#122036","#1f2e45","#2e4461","#425975","#5a718c","#788fa8","#9eb1c4","#c9d4de","#eb5a00","#ff8d43","#ffdfb8",...Xt]}],wv=[{at:0,region:"Roma Fiumicino",skyTop:"#6b7987",skyHorizon:"#aab6c2",fogColor:"#a2aeb9",fogDensity:.015,sunDirection:[-.32,.28,-.9],sunColor:"#e9eff4",sunIntensity:1.15,ambient:1.04,cloudDensity:.7,terrainWeights:{sea:0,plain:0,snowMountains:0,tundra:0,city:0,runway:1},altitudeM:0,timeZoneOffsetH:0,uiBackground:"#8b99a6",rain:.6,aurora:0,night:0,palette:Ct[0].palette},{at:.1,region:"Costa Laziale",skyTop:"#477db5",skyHorizon:"#c9e0ee",fogColor:"#c2dce9",fogDensity:.01,sunDirection:[-.24,.36,-.9],sunColor:"#fff4d6",sunIntensity:2,ambient:.96,cloudDensity:.56,terrainWeights:{sea:.4,plain:.3,snowMountains:0,tundra:0,city:.3,runway:0},altitudeM:2800,timeZoneOffsetH:0,uiBackground:"#b5d0dc",rain:0,aurora:0,night:0,palette:Ct[3].palette},{at:.22,region:"Isole Pontine",skyTop:"#2e6fb3",skyHorizon:"#b9dbf0",fogColor:"#bcd9eb",fogDensity:.0085,sunDirection:[-.18,.42,-.89],sunColor:"#fff6dd",sunIntensity:2.2,ambient:.98,cloudDensity:.4,terrainWeights:{sea:.9,plain:.1,snowMountains:0,tundra:0,city:0,runway:0},altitudeM:7600,timeZoneOffsetH:0,uiBackground:"#9ec4db",rain:0,aurora:0,night:0,palette:Ct[2].palette},{at:.36,region:"Golfo di Napoli",skyTop:"#296cb0",skyHorizon:"#cbe1ef",fogColor:"#c4dcea",fogDensity:.0085,sunDirection:[-.1,.46,-.88],sunColor:"#fff7e0",sunIntensity:2.25,ambient:.98,cloudDensity:.45,terrainWeights:{sea:.55,plain:0,snowMountains:.25,tundra:0,city:.2,runway:0},altitudeM:10200,timeZoneOffsetH:0,uiBackground:"#d9d38b",rain:0,aurora:0,night:0,palette:Ct[2].palette},{at:.52,region:"Mar Tirreno",skyTop:"#2b6cb0",skyHorizon:"#c2def0",fogColor:"#bdd8e9",fogDensity:.008,sunDirection:[.02,.48,-.88],sunColor:"#fff6de",sunIntensity:2.25,ambient:.98,cloudDensity:.52,terrainWeights:{sea:.96,plain:.04,snowMountains:0,tundra:0,city:0,runway:0},altitudeM:10600,timeZoneOffsetH:0,uiBackground:"#8fbcd6",rain:0,aurora:0,night:0,palette:Ct[3].palette},{at:.66,region:"Isole Eolie",skyTop:"#3876b3",skyHorizon:"#d4e2e6",fogColor:"#cbdbe2",fogDensity:.0085,sunDirection:[.12,.45,-.88],sunColor:"#fff3d6",sunIntensity:2.2,ambient:.96,cloudDensity:.44,terrainWeights:{sea:.8,plain:0,snowMountains:.2,tundra:0,city:0,runway:0},altitudeM:8800,timeZoneOffsetH:0,uiBackground:"#b2ccd4",rain:0,aurora:0,night:0,palette:Ct[4].palette},{at:.78,region:"Stretto di Messina",skyTop:"#3d79b3",skyHorizon:"#dbe3d8",fogColor:"#d0dacd",fogDensity:.009,sunDirection:[.18,.42,-.89],sunColor:"#ffefd0",sunIntensity:2.15,ambient:.95,cloudDensity:.36,terrainWeights:{sea:.65,plain:.35,snowMountains:0,tundra:0,city:0,runway:0},altitudeM:5400,timeZoneOffsetH:0,uiBackground:"#a4c4bd",rain:0,aurora:0,night:0,palette:Ct[3].palette},{at:.89,region:"Etna",skyTop:"#427bb3",skyHorizon:"#e4ddd0",fogColor:"#d8d3c6",fogDensity:.0095,sunDirection:[.24,.4,-.89],sunColor:"#fff0d4",sunIntensity:2.1,ambient:.95,cloudDensity:.3,terrainWeights:{sea:.2,plain:0,snowMountains:.8,tundra:0,city:0,runway:0},altitudeM:2200,timeZoneOffsetH:0,uiBackground:"#dfd2a6",rain:0,aurora:0,night:0,palette:Ct[4].palette},{at:.97,region:"Catania",skyTop:"#4881b5",skyHorizon:"#d3e1e8",fogColor:"#cbdbe4",fogDensity:.01,sunDirection:[.26,.38,-.89],sunColor:"#fff3da",sunIntensity:2.05,ambient:.96,cloudDensity:.22,terrainWeights:{sea:.25,plain:.1,snowMountains:0,tundra:0,city:0,runway:.65},altitudeM:160,timeZoneOffsetH:0,uiBackground:"#9ec2d4",rain:0,aurora:0,night:0,palette:Ct[2].palette},{at:1,region:"Catania",skyTop:"#4b82b5",skyHorizon:"#cfe0ea",fogColor:"#c6dae5",fogDensity:.0105,sunDirection:[.28,.37,-.89],sunColor:"#fff4dc",sunIntensity:2.05,ambient:.96,cloudDensity:.2,terrainWeights:{sea:0,plain:0,snowMountains:0,tundra:0,city:0,runway:1},altitudeM:0,timeZoneOffsetH:0,uiBackground:"#9abed1",rain:0,aurora:0,night:0,palette:Ct[2].palette}],Av=[{at:0,region:"Lisbon",skyTop:"#6d7782",skyHorizon:"#9ea8b2",fogColor:"#98a2ac",fogDensity:.018,sunDirection:[-.36,.24,-.9],sunColor:"#dde4ea",sunIntensity:.95,ambient:1.05,cloudDensity:.85,terrainWeights:{sea:0,plain:0,snowMountains:0,tundra:0,city:0,runway:1},altitudeM:0,timeZoneOffsetH:0,uiBackground:"#8b939b",rain:1,aurora:0,night:0,palette:Ct[0].palette},{at:.04,region:"Lisbon",skyTop:"#677e94",skyHorizon:"#c2c8b2",fogColor:"#b7bda9",fogDensity:.013,sunDirection:[-.32,.28,-.91],sunColor:"#f5ebd1",sunIntensity:1.45,ambient:.98,cloudDensity:.72,terrainWeights:{sea:.2,plain:.45,snowMountains:0,tundra:0,city:0,runway:.35},altitudeM:600,timeZoneOffsetH:.25,uiBackground:"#a8a688",rain:.45,aurora:0,night:0,palette:Ct[1].palette},{at:.12,region:"Asturias",skyTop:"#2f6fb3",skyHorizon:"#bddcf0",fogColor:"#c4dfef",fogDensity:.0085,sunDirection:[-.24,.38,-.89],sunColor:"#fff4d6",sunIntensity:2.15,ambient:.95,cloudDensity:.88,terrainWeights:{sea:.55,plain:.45,snowMountains:0,tundra:0,city:0,runway:0},altitudeM:6e3,timeZoneOffsetH:.9,uiBackground:"#dec873",rain:0,aurora:0,night:0,palette:Ct[2].palette},{at:.23,region:"Norway",skyTop:"#4c7fb8",skyHorizon:"#e9ccb5",fogColor:"#dcc7b8",fogDensity:.009,sunDirection:[-.14,.31,-.94],sunColor:"#ffe3c2",sunIntensity:2.05,ambient:.88,cloudDensity:.58,terrainWeights:{sea:.2,plain:0,snowMountains:.8,tundra:0,city:0,runway:0},altitudeM:10600,timeZoneOffsetH:1.9,uiBackground:"#ecc6a8",rain:0,aurora:0,night:0,palette:Ct[4].palette},{at:.32,region:"Lapland",skyTop:"#5b5e8d",skyHorizon:"#f2b185",fogColor:"#e4a782",fogDensity:.01,sunDirection:[-.06,.19,-.98],sunColor:"#ffc594",sunIntensity:2,ambient:.78,cloudDensity:.62,terrainWeights:{sea:0,plain:0,snowMountains:.5,tundra:.5,city:0,runway:0},altitudeM:11e3,timeZoneOffsetH:2.8,uiBackground:"#eba982",rain:0,aurora:0,night:.05,palette:Ct[5].palette},{at:.4,region:"Barents Sea",skyTop:"#33294d",skyHorizon:"#f57633",fogColor:"#d96938",fogDensity:.011,sunDirection:[.02,.08,-.996],sunColor:"#ffa154",sunIntensity:2.35,ambient:.62,cloudDensity:.45,terrainWeights:{sea:.9,plain:0,snowMountains:.1,tundra:0,city:0,runway:0},altitudeM:11100,timeZoneOffsetH:3.8,uiBackground:"#e0662b",rain:0,aurora:0,night:.18,palette:Ct[6].palette},{at:.51,region:"Norilsk/Siberia",skyTop:"#070e1f",skyHorizon:"#162d42",fogColor:"#13263a",fogDensity:.012,sunDirection:[.16,-.28,-.94],sunColor:"#4a7099",sunIntensity:.4,ambient:.34,cloudDensity:.32,terrainWeights:{sea:0,plain:0,snowMountains:0,tundra:.55,city:.45,runway:0},altitudeM:11600,timeZoneOffsetH:5,uiBackground:"#121d33",rain:0,aurora:1,night:.96,palette:["#000f1b","#001d29","#002934","#003641","#16616e","#317784","#5295a1","#2eb87e","#65e09e","#6b4cb8","#eb5a00","#ff8d43",...Xt]},{at:.64,region:"Yakutia",skyTop:"#0b1428",skyHorizon:"#1f364d",fogColor:"#1a2f44",fogDensity:.0115,sunDirection:[.22,-.22,-.95],sunColor:"#5c7fa6",sunIntensity:.48,ambient:.38,cloudDensity:.38,terrainWeights:{sea:0,plain:0,snowMountains:.15,tundra:.85,city:0,runway:0},altitudeM:11500,timeZoneOffsetH:6.3,uiBackground:"#162238",rain:0,aurora:.42,night:.92,palette:["#000f1b","#001d29","#002934","#003641","#0d4a58","#1f6370","#357d8a","#599aa6","#83b5c0","#2d9e78","#5e4c9c","#c8804a",...Xt]},{at:.74,region:"The Amur",skyTop:"#564c82",skyHorizon:"#f4a9bd",fogColor:"#e59fb2",fogDensity:.0095,sunDirection:[.1,.1,-.99],sunColor:"#ffcad9",sunIntensity:1.75,ambient:.74,cloudDensity:.76,terrainWeights:{sea:0,plain:.45,snowMountains:.2,tundra:.35,city:0,runway:0},altitudeM:10500,timeZoneOffsetH:7.3,uiBackground:"#e39cb0",rain:0,aurora:0,night:.14,palette:["#282342","#413863","#5c4c80","#7e6694","#a17ca2","#c290ab","#dca1b4","#edb4c4","#f7cbd7","#fce0e8","#fff4f7","#6c5a74",...Xt]},{at:.86,region:"Sea of Japan",skyTop:"#4e798a",skyHorizon:"#bdd4cf",fogColor:"#b1c9c3",fogDensity:.01,sunDirection:[.22,.3,-.93],sunColor:"#e8f0e6",sunIntensity:1.65,ambient:.9,cloudDensity:.42,terrainWeights:{sea:.95,plain:.05,snowMountains:0,tundra:0,city:0,runway:0},altitudeM:5400,timeZoneOffsetH:8.3,uiBackground:"#92aba4",rain:0,aurora:0,night:0,palette:["#152f3d","#244859","#386375","#527e8d","#6e979e","#8aaea9","#a8c5bf","#c2d7d2","#d9e7e4","#f1f6f4","#2e5552","#5b7570",...Xt]},{at:.94,region:"Tokyo",skyTop:"#567896",skyHorizon:"#b5c8d6",fogColor:"#aabec9",fogDensity:.011,sunDirection:[.28,.33,-.9],sunColor:"#eef2f5",sunIntensity:1.5,ambient:.92,cloudDensity:.3,terrainWeights:{sea:.35,plain:.45,snowMountains:.2,tundra:0,city:0,runway:0},altitudeM:1800,timeZoneOffsetH:8.85,uiBackground:"#8aa0b2",rain:0,aurora:0,night:0,palette:["#1e3042","#314961","#486682","#62839e","#7e9cb4","#9ab4c6","#b6cad7","#d0dee6","#ebf1f5","#3e594d","#637868","#838f86",...Xt]},{at:.98,region:"Tokyo",skyTop:"#59748c",skyHorizon:"#aabcc9",fogColor:"#a2b4c2",fogDensity:.012,sunDirection:[.3,.31,-.9],sunColor:"#eaf0f4",sunIntensity:1.38,ambient:.94,cloudDensity:.22,terrainWeights:{sea:.1,plain:0,snowMountains:0,tundra:0,city:.25,runway:.65},altitudeM:150,timeZoneOffsetH:8.98,uiBackground:"#8498a9",rain:0,aurora:0,night:0,palette:Ct[0].palette},{at:1,region:"Tokyo",skyTop:"#566f87",skyHorizon:"#a4b6c4",fogColor:"#9db0be",fogDensity:.0125,sunDirection:[.32,.3,-.89],sunColor:"#e8eef2",sunIntensity:1.35,ambient:.95,cloudDensity:.2,terrainWeights:{sea:0,plain:0,snowMountains:0,tundra:0,city:0,runway:1},altitudeM:0,timeZoneOffsetH:9,uiBackground:"#8094a6",rain:0,aurora:0,night:0,palette:Ct[0].palette}],Lr={"cta-fco":{id:"cta-fco",fromLabel:"Catania Fontanarossa",fromCode:"CTA",toLabel:"Roma Fiumicino",toCode:"FCO",durationMin:80,departureLocalMin:1e3,keyframes:Ct,reversibleTo:"fco-cta"},"fco-cta":{id:"fco-cta",fromLabel:"Roma Fiumicino",fromCode:"FCO",toLabel:"Catania Fontanarossa",toCode:"CTA",durationMin:80,departureLocalMin:615,keyframes:wv,reversibleTo:"cta-fco"},"lis-hnd":{id:"lis-hnd",fromLabel:"Lisbon airport",fromCode:"LIS",toLabel:"Tokyo Haneda airport",toCode:"HND",durationMin:776,departureLocalMin:720,keyframes:Av,reversibleTo:null}},hi="cta-fco";Lr[hi].durationMin;Lr[hi].departureLocalMin;Lr[hi].keyframes;const Cv=["sea","plain","snowMountains","tundra","city","runway"];function ku(n=hi){return n&&typeof n=="object"&&Array.isArray(n.keyframes)?n:Lr[n]??Lr[hi]}function Rv(n){return ku(n).reversibleTo??null}function Rt(n){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0}function Wt(n,e,t){return n+(e-n)*t}function Lv(n){const e=Rt(n);return e*e*(3-2*e)}function So(n){const e=n.replace("#",""),t=e.length===3?e[0]+e[0]+e[1]+e[1]+e[2]+e[2]:e,i=Number.parseInt(t,16);return[(i>>16&255)/255,(i>>8&255)/255,(i&255)/255]}function Ma(n){const e=Math.max(0,n);return e<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4)}function ya(n){const e=Math.max(0,n);return e<=.0031308?e*12.92:1.055*Math.pow(e,1/2.4)-.055}function Mo(n){return[Ma(n[0]),Ma(n[1]),Ma(n[2])]}function Pv(n){return[ya(n[0]),ya(n[1]),ya(n[2])]}function fr(n){const e=Pv(n),t=i=>Math.round(Rt(i)*255).toString(16).padStart(2,"0");return`#${t(e[0])}${t(e[1])}${t(e[2])}`}function xc([n,e,t]){const i=.4122214708*n+.5363325363*e+.0514459929*t,r=.2119034982*n+.6806995451*e+.1073969566*t,s=.0883024619*n+.2817188376*e+.6299787005*t,a=Math.cbrt(i),o=Math.cbrt(r),l=Math.cbrt(s);return[.2104542553*a+.793617785*o-.0040720468*l,1.9779984951*a-2.428592205*o+.4505937099*l,.0259040371*a+.7827717662*o-.808675766*l]}function Dv([n,e,t]){const i=n+.3963377774*e+.2158037573*t,r=n-.1055613458*e-.0638541728*t,s=n-.0894841775*e-1.291485548*t,a=i*i*i,o=r*r*r,l=s*s*s;return[Math.max(0,4.0767416621*a-3.3077115913*o+.2309699292*l),Math.max(0,-1.2684380046*a+2.6097574011*o-.3413193965*l),Math.max(0,-.0041960863*a-.7034186147*o+1.707614701*l)]}function Hu(n,e,t){const i=xc(n),r=xc(e),s=Dv([Wt(i[0],r[0],t),Wt(i[1],r[1],t),Wt(i[2],r[2],t)]);return[Rt(s[0]),Rt(s[1]),Rt(s[2])]}function or(n,e,t){const i=Hu(Mo(So(n)),Mo(So(e)),t);return{linear:i,hex:fr(i)}}function Nv([n,e,t]){const i=Math.hypot(n,e,t);return i<=1e-8?[0,0,-1]:[n/i,e/i,t/i]}function Iv(n){const e=(Math.round(n)%1440+1440)%1440,t=Math.floor(e/60),i=e%60;return`${String(t).padStart(2,"0")}:${String(i).padStart(2,"0")}`}function Gu(n){if(n<=0)return"Landed";const e=Math.floor(n/60),t=n%60;return e===0?`${t} min left`:`${e} h ${String(t).padStart(2,"0")} left`}function Ko(n,e=hi){const t=ku(e),i=t.keyframes,r=Rt(n);let s=i[0],a=i[i.length-1];for(let U=0;U<i.length-1;U+=1){const P=i[U],z=i[U+1];if(r>=P.at&&r<=z.at){s=P,a=z;break}}const o=a.at-s.at,l=o>0?Rt((r-s.at)/o):0,c=Lv(l),u=or(s.skyTop,a.skyTop,c),h=or(s.skyHorizon,a.skyHorizon,c),d=or(s.fogColor,a.fogColor,c),f=or(s.sunColor,a.sunColor,c),g=or(s.uiBackground,a.uiBackground,c),x={};for(const U of Cv)x[U]=Wt(s.terrainWeights[U]??0,a.terrainWeights[U]??0,c);const m=Nv([Wt(s.sunDirection[0],a.sunDirection[0],c),Wt(s.sunDirection[1],a.sunDirection[1],c),Wt(s.sunDirection[2],a.sunDirection[2],c)]),p=Math.max(0,Wt(s.altitudeM,a.altitudeM,l)),_=Math.max(0,Wt(s.timeZoneOffsetH,a.timeZoneOffsetH,l));let T=l<.5?s.region:a.region;r<=0&&(T=i[0].region),r>=1&&(T=i[i.length-1].region);const M=Math.round((1-r)*t.durationMin),E=r>=1,w=p<=.5,v=(t.departureLocalMin+r*t.durationMin+_*60)%1440,b=Iv(v),N=w?"On the ground":`${Math.round(p).toLocaleString("en-US")} m up`,R=w?`${b} local time`:`${b} down there`,L=.2126*g.linear[0]+.7152*g.linear[1]+.0722*g.linear[2]<.22?"#eef3f8":"#11161c";return{progress:r,routeId:t.id,fromLabel:t.fromLabel,fromCode:t.fromCode,toLabel:t.toLabel,toCode:t.toCode,reversibleTo:t.reversibleTo??null,region:T,skyTop:u.hex,skyTopLinear:u.linear,skyHorizon:h.hex,skyHorizonLinear:h.linear,fogColor:d.hex,fogColorLinear:d.linear,fogDensity:Wt(s.fogDensity,a.fogDensity,c),sunDirection:m,sunColor:f.hex,sunColorLinear:f.linear,sunIntensity:Wt(s.sunIntensity,a.sunIntensity,c),ambient:Wt(s.ambient,a.ambient,c),cloudDensity:Wt(s.cloudDensity,a.cloudDensity,c),terrainWeights:x,altitudeM:p,altitudeLabel:N,timeZoneOffsetH:_,uiBackground:g.hex,uiBackgroundLinear:g.linear,uiTextColor:L,rain:Rt(Wt(s.rain,a.rain,c)),aurora:Rt(Wt(s.aurora,a.aurora,c)),night:Rt(Wt(s.night,a.night,c)),remainingMinutes:M,remainingLabel:Gu(M),isLanded:E,isOnGround:w,localTimeMinutes:v,localTimeLabel:b,timeContextLabel:R,paletteFrom:s.palette,paletteTo:a.palette,paletteBlend:c}}const Sc={default:{id:"default",name:"Standard",wingletBg:"#e6322d",wingletEmissive:"#6e100c",wingletAccent:"#ffffff",wingletSecondary:"#b81d18",nacelleColor:"#d8dde3",wingStripe:null,emblemType:"default",shortMark:""},ryanair:{id:"ryanair",name:"Ryanair",wingletBg:"#073590",wingletEmissive:"#07225e",wingletAccent:"#f1c933",wingletSecondary:"#0d47b8",nacelleColor:"#0b3c9e",wingStripe:"#073590",emblemType:"ryanair",shortMark:"RYANAIR"},ita:{id:"ita",name:"ITA Airways",wingletBg:"#00519e",wingletEmissive:"#003468",wingletAccent:"#009246",wingletSecondary:"#ce2b37",nacelleColor:"#0057a8",wingStripe:"#00519e",emblemType:"ita",shortMark:"ITA"},alitalia:{id:"alitalia",name:"Alitalia",wingletBg:"#f2f5f8",wingletEmissive:"#3b4a56",wingletAccent:"#007a3d",wingletSecondary:"#d62828",nacelleColor:"#eef2f5",wingStripe:"#007a3d",emblemType:"alitalia",shortMark:"ALITALIA"},easyjet:{id:"easyjet",name:"easyJet",wingletBg:"#ff6600",wingletEmissive:"#7c2b00",wingletAccent:"#ffffff",wingletSecondary:"#d94f00",nacelleColor:"#ff6600",wingStripe:"#ff6600",emblemType:"easyjet",shortMark:"easyJet"},wizz:{id:"wizz",name:"Wizz Air",wingletBg:"#1d1e6b",wingletEmissive:"#4b083b",wingletAccent:"#c6007e",wingletSecondary:"#ffffff",nacelleColor:"#c6007e",wingStripe:"#c6007e",emblemType:"wizz",shortMark:"WIZZ"},aeroitalia:{id:"aeroitalia",name:"Aeroitalia",wingletBg:"#0d2446",wingletEmissive:"#09182e",wingletAccent:"#009246",wingletSecondary:"#ce2b37",nacelleColor:"#eef2f6",wingStripe:"#0d2446",emblemType:"aeroitalia",shortMark:"AEROITALIA"},vueling:{id:"vueling",name:"Vueling",wingletBg:"#f4f6f8",wingletEmissive:"#4d4614",wingletAccent:"#ffcc00",wingletSecondary:"#4d4f53",nacelleColor:"#f2f4f6",wingStripe:"#ffcc00",emblemType:"vueling",shortMark:"vueling"},lufthansa:{id:"lufthansa",name:"Lufthansa",wingletBg:"#05164d",wingletEmissive:"#030d30",wingletAccent:"#f9b000",wingletSecondary:"#ffffff",nacelleColor:"#dce2e8",wingStripe:"#05164d",emblemType:"lufthansa",shortMark:"LH"},airfrance:{id:"airfrance",name:"Air France",wingletBg:"#f4f6f9",wingletEmissive:"#283650",wingletAccent:"#e1000f",wingletSecondary:"#002157",nacelleColor:"#eef2f6",wingStripe:"#002157",emblemType:"airfrance",shortMark:"AF"},british:{id:"british",name:"British Airways",wingletBg:"#075aaa",wingletEmissive:"#052b58",wingletAccent:"#ce1126",wingletSecondary:"#ffffff",nacelleColor:"#e4e8ec",wingStripe:"#075aaa",emblemType:"british",shortMark:"BA"},klm:{id:"klm",name:"KLM",wingletBg:"#00a1de",wingletEmissive:"#004e6e",wingletAccent:"#ffffff",wingletSecondary:"#003145",nacelleColor:"#00a1de",wingStripe:"#00a1de",emblemType:"klm",shortMark:"KLM"},volotea:{id:"volotea",name:"Volotea",wingletBg:"#f5f6f8",wingletEmissive:"#561420",wingletAccent:"#d81e35",wingletSecondary:"#9c1024",nacelleColor:"#d81e35",wingStripe:"#d81e35",emblemType:"volotea",shortMark:"VOLOTEA"},neos:{id:"neos",name:"Neos",wingletBg:"#1b75bc",wingletEmissive:"#0d3e68",wingletAccent:"#f7b500",wingletSecondary:"#ffffff",nacelleColor:"#1b75bc",wingStripe:"#1b75bc",emblemType:"neos",shortMark:"NEOS"}},Fv=[{re:/alitalia/i,id:"alitalia"},{re:/\bita\s*airways\b|\bitalia\s*trasporto\b/i,id:"ita"},{re:/ryanair|malta\s*air|\bbuzz\b|lauda\s*europe/i,id:"ryanair"},{re:/easy\s*jet/i,id:"easyjet"},{re:/wizz/i,id:"wizz"},{re:/aeroitalia/i,id:"aeroitalia"},{re:/vueling/i,id:"vueling"},{re:/lufthansa/i,id:"lufthansa"},{re:/air\s*france|\bhop!/i,id:"airfrance"},{re:/british\s*airways/i,id:"british"},{re:/\bklm\b/i,id:"klm"},{re:/volotea/i,id:"volotea"},{re:/\bneos\b/i,id:"neos"}],Mc={RYR:"ryanair",RUK:"ryanair",LDA:"ryanair",MAY:"ryanair",RYS:"ryanair",ITY:"ita",AZA:"alitalia",EJU:"easyjet",EZY:"easyjet",EZS:"easyjet",WMT:"wizz",WZZ:"wizz",WUK:"wizz",AEZ:"aeroitalia",VLG:"vueling",DLH:"lufthansa",CLH:"lufthansa",AFR:"airfrance",HOP:"airfrance",BAW:"british",SHT:"british",KLM:"klm",KLC:"klm",VOE:"volotea",NOS:"neos"},yc={FR:"ryanair",AZ:"ita",U2:"easyjet",W4:"wizz",W6:"wizz",W9:"wizz",XZ:"aeroitalia",VY:"vueling",LH:"lufthansa",AF:"airfrance",BA:"british",KL:"klm",V7:"volotea",NO:"neos"};function yo(n){return Sc[n]??Sc.default}function Uv(n="",e=""){const t=String(e||"").trim();if(t){for(const r of Fv)if(r.re.test(t))return r.id}const i=String(n||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(!i)return"default";if(i.length>=3){const r=i.slice(0,3),s=i.slice(3);if(Mc[r]&&(s===""||/^\d/.test(s)))return Mc[r]}if(i.length>=2){const r=i.slice(0,2),s=i.slice(2);if(yc[r]&&(s===""||/^\d/.test(s)))return yc[r]}return"default"}const gn=Math.PI/180,Vu=180/Math.PI,Ov=6371,Bv=.3048,zv=1.852,ft={CTA:{code:"CTA",icao:"LICC",name:"Catania",label:"Catania (CTA)",lat:37.4668,lon:15.0664},FCO:{code:"FCO",icao:"LIRF",name:"Roma",label:"Roma (FCO)",lat:41.8003,lon:12.2389},CIA:{code:"CIA",icao:"LIRA",name:"Roma Ciampino",label:"Ciampino (CIA)",lat:41.7994,lon:12.5949},PMO:{code:"PMO",icao:"LICJ",name:"Palermo",label:"Palermo (PMO)",lat:38.1759,lon:13.091},NAP:{code:"NAP",icao:"LIRN",name:"Napoli",label:"Napoli (NAP)",lat:40.886,lon:14.2908},REG:{code:"REG",icao:"LICR",name:"Reggio Calabria",label:"Reggio C. (REG)",lat:38.0712,lon:15.6516},LIS:{code:"LIS",icao:"LPPT",name:"Lisbona",label:"Lisbona (LIS)",lat:38.7742,lon:-9.1342},HND:{code:"HND",icao:"RJTT",name:"Tokyo",label:"Tokyo (HND)",lat:35.5494,lon:139.7798}},kv=Object.fromEntries(Object.values(ft).map(n=>[n.icao,n])),Hv=[{id:"etna",name:"Etna",lat:37.751,lon:14.993},{id:"stretto",name:"Stretto",lat:38.22,lon:15.63},{id:"stromboli",name:"Stromboli",lat:38.789,lon:15.213},{id:"vesuvio",name:"Vesuvio",lat:40.822,lon:14.426},{id:"pontine",name:"Pontine",lat:40.9,lon:12.96}],bo={AZ:"ITY",FR:"RYR",W4:"WMT",W6:"WZZ",U2:"EJU",XZ:"AEZ",VY:"VLG",LH:"DLH",BA:"BAW",AF:"AFR",KL:"KLM"},bc=Object.fromEntries(Object.entries(bo).map(([n,e])=>[e,n]));function lr(n,e,t){const i=Rt((t-n)/(e-n));return i*i*(3-2*i)}function ai(n,e,t){return n+(e-n)*t}function Ec(n,e){let t=(n-e+540)%360-180;return t<-180&&(t+=360),Math.abs(t)}function Gv([n,e,t]){const i=Math.hypot(n,e,t);return i<=1e-8?[0,.25,-.968]:[n/i,e/i,t/i]}function Vv(n){if(typeof n!="string")return[];const e=n.toUpperCase().replace(/[^A-Z0-9]/g,"");if(!e)return[];const t=[e],i=e.slice(0,2),r=e.slice(2);bo[i]&&r&&t.push(`${bo[i]}${r}`);const s=e.slice(0,3),a=e.slice(3);return bc[s]&&a&&t.push(`${bc[s]}${a}`),[...new Set(t)]}function zi(n,e,t,i){const r=(t-n)*gn,s=(i-e)*gn,a=Math.sin(r/2)**2+Math.cos(n*gn)*Math.cos(t*gn)*Math.sin(s/2)**2;return 2*Ov*Math.asin(Math.min(1,Math.sqrt(a)))}function Pr(n,e,t,i){const r=n*gn,s=t*gn,a=(i-e)*gn,o=Math.sin(a)*Math.cos(s),l=Math.cos(r)*Math.sin(s)-Math.sin(r)*Math.cos(s)*Math.cos(a);return(Math.atan2(o,l)*Vu+360)%360}function Jo(n,e,t=ft.CTA,i=ft.FCO){const r=(t.lat+i.lat)*.5*gn,s=Math.cos(r),a=(_,T)=>({x:(T-t.lon)*s*111.32,y:(_-t.lat)*110.574}),o=a(i.lat,i.lon),l=a(n,e),c=o.x*o.x+o.y*o.y,u=c>1e-6?(l.x*o.x+l.y*o.y)/c:0,h=Rt(u),d=o.x*h,f=o.y*h,g=Math.hypot(l.x-d,l.y-f),x=zi(n,e,t.lat,t.lon),m=zi(n,e,i.lat,i.lon),p=zi(t.lat,t.lon,i.lat,i.lon);return{progress:u,clampedProgress:h,crossTrackKm:g,distFromStartKm:x,distToDestKm:m,totalDistKm:p}}function Wv(n){if(!n||!Number.isFinite(n.lat)||!Number.isFinite(n.lon))return!1;const e=Jo(n.lat,n.lon,ft.CTA,ft.FCO);return e.crossTrackKm<=120&&e.progress>=-.15&&e.progress<=1.15||zi(n.lat,n.lon,ft.CTA.lat,ft.CTA.lon)<=40?!0:zi(n.lat,n.lon,ft.FCO.lat,ft.FCO.lon)<=40}function Qo(n){return n?String(n.iata_code||n.iata||n.code||"").toUpperCase():""}function jo(n){return n?String(n.icao_code||n.icao||"").toUpperCase():""}function Ps(n){return Qo(n)==="CTA"||jo(n)==="LICC"}function Ds(n){return Qo(n)==="FCO"||jo(n)==="LIRF"}function el(n){return!n?.origin||!n?.destination?!1:Ps(n.origin)&&Ds(n.destination)||Ds(n.origin)&&Ps(n.destination)}function Xv(n,e){if(e?.origin&&e?.destination){if(Ps(e.origin)&&Ds(e.destination))return"cta-fco";if(Ds(e.origin)&&Ps(e.destination))return"fco-cta"}const t=Number.isFinite(n?.lat)?n.lat:39.6,i=Number.isFinite(n?.lon)?n.lon:13.7,r=Number.isFinite(n?.track)?n.track:Number.isFinite(n?.true_heading)?n.true_heading:null;if(r!==null){const s=Pr(t,i,ft.FCO.lat,ft.FCO.lon),a=Pr(t,i,ft.CTA.lat,ft.CTA.lon);return Ec(r,s)<=Ec(r,a)?"cta-fco":"fco-cta"}return e?.origin?.latitude&&e?.destination?.latitude?e.destination.latitude>=e.origin.latitude?"cta-fco":"fco-cta":"cta-fco"}function qv(n,e,t=new Date){const i=t instanceof Date?t:new Date(t),r=Date.UTC(i.getUTCFullYear(),0,1,0,0,0),s=Math.floor((i.getTime()-r)/864e5)+1,a=i.getUTCHours()+i.getUTCMinutes()/60+i.getUTCSeconds()/3600,o=2*Math.PI/365*(s-1+(a-12)/24),l=229.18*(75e-6+.001868*Math.cos(o)-.032077*Math.sin(o)-.014615*Math.cos(2*o)-.040849*Math.sin(2*o)),c=.006918-.399912*Math.cos(o)+.070257*Math.sin(o)-.006758*Math.cos(2*o)+907e-6*Math.sin(2*o)-.002697*Math.cos(3*o)+.00148*Math.sin(3*o),u=l+4*e,f=(((a*60+u)%1440+1440)%1440/4-180)*gn,g=n*gn,x=Math.sin(g)*Math.sin(c)+Math.cos(g)*Math.cos(c)*Math.cos(f);return Math.asin(Math.max(-1,Math.min(1,x)))*Vu}function Yv(n){return Number.isFinite(n)?n===0?"Sereno":n===1||n===2?"Poco nuvoloso":n===3?"Coperto":n===45||n===48?"Nebbia":n>=51&&n<=57?"Pioviggine":n>=61&&n<=65?"Pioggia":n===66||n===67?"Pioggia gelata":n>=71&&n<=77?"Neve":n>=80&&n<=82?"Rovesci":n===85||n===86?"Rovesci di neve":n>=95&&n<=99?"Temporale":"Variabile":"Variabile"}function Zv(n,e="cta-fco"){const t=Rt(n);if(e==="lis-hnd"){const c=ft.LIS,u=ft.HND,h=Math.sin(t*Math.PI)*14,d=ai(c.lat,u.lat,t)+h,f=ai(c.lon,u.lon,t),g=Math.min(1,t+.01),x=ai(c.lat,u.lat,g)+Math.sin(g*Math.PI)*14,m=ai(c.lon,u.lon,g);return{lat:d,lon:f,headingDeg:Pr(d,f,x,m)}}const i=e==="fco-cta",r=i?ft.FCO:ft.CTA,s=i?ft.CTA:ft.FCO,a=-.35*Math.sin(t*Math.PI),o=ai(r.lat,s.lat,t),l=ai(r.lon,s.lon,t)+a;return{lat:o,lon:l,headingDeg:Pr(r.lat,r.lon,s.lat,s.lon)}}function Tc(n,e){if(!n)return e;const t=Qo(n),i=jo(n),r=ft[t]||kv[i],s=Number(n.latitude??n.lat??r?.lat),a=Number(n.longitude??n.lon??r?.lon),o=n.municipality||n.name||r?.name||t||e.name,l=t||i||e.code;return{code:l,icao:i||r?.icao||"",name:o,label:r?r.label:`${o} (${l})`,lat:Number.isFinite(s)?s:e.lat,lon:Number.isFinite(a)?a:e.lon}}function $v(n,e){if(Number.isFinite(e)){const t=new Date(n.getTime()+e*1e3),i=String(t.getUTCHours()).padStart(2,"0"),r=String(t.getUTCMinutes()).padStart(2,"0");return{label:`${i}:${r}`,minutes:t.getUTCHours()*60+t.getUTCMinutes()}}try{const t=new Intl.DateTimeFormat("it-IT",{timeZone:"Europe/Rome",hour:"2-digit",minute:"2-digit",hour12:!1}).formatToParts(n),i=t.find(s=>s.type==="hour")?.value??"12",r=t.find(s=>s.type==="minute")?.value??"00";return{label:`${i}:${r}`,minutes:Number(i)*60+Number(r)}}catch{const t=String(n.getUTCHours()).padStart(2,"0"),i=String(n.getUTCMinutes()).padStart(2,"0");return{label:`${t}:${i}`,minutes:n.getUTCHours()*60+n.getUTCMinutes()}}}function Vt(n,e,t){if(t<=.001)return n;const i=Mo(So(e));return Hu(n,i,Rt(t))}function Kv(n){if(!n)return 0;const e=Math.max(0,(Number(n.rain)||0)+(Number(n.showers)||0)),t=Number(n.weather_code);let i=0;return e>0?i=Rt(.32+e*.22):t>=95&&t<=99?i=.85:t>=80&&t<=82?i=.65:t>=61&&t<=67?i=.58:t>=51&&t<=57&&(i=.34),i}function Eo(n,e=null,t=null,i=new Date){const r=Number.isFinite(n?.lat)?n.lat:39.6,s=Number.isFinite(n?.lon)?n.lon:13.7,a=Xv(n,e),o=a==="fco-cta"?ft.FCO:ft.CTA,l=a==="fco-cta"?ft.CTA:ft.FCO,c=Tc(e?.origin,o),u=Tc(e?.destination,l),h=Jo(r,s,c,u),d=n?.alt_baro==="ground",f=d?0:Number.isFinite(n?.alt_baro)?n.alt_baro:Number.isFinite(n?.alt_geom)?n.alt_geom:null,g=f===null?6e3:Math.max(0,f*Bv),x=d||g<=25;let m=h.clampedProgress;x?m=h.distToDestKm<=h.distFromStartKm?1:0:m=Math.min(.98,Math.max(.02,m));const p=Ko(m,a),_=Number.isFinite(n?.gs)?Math.max(0,n.gs):null,T=_!==null?Math.round(_*zv):null,M=T&&T>120?T:720;let E=0,w="A terra",v=!1;x?h.distToDestKm<=25?(v=!0,w="Atterrato"):w="A terra":(E=Math.max(1,Math.round(h.distToDestKm/M*60)),w=Gu(E));const b=$v(i,t?.utc_offset_seconds),N=x?"On the ground":`${Math.round(g).toLocaleString("en-US")} m up`,R=x?`${b.label} local time`:`${b.label} down there`,C=qv(r,s,i),L=1-lr(-6,8,C),U=Math.max(0,1-Math.abs(C-1)/9)*(1-L*.5),P=Math.max(-.22,C*gn),z=Gv([.45*(1-L)-.1*L,Math.sin(P),-Math.cos(P)]);let W=p.skyTopLinear,B=p.skyHorizonLinear,ne=p.fogColorLinear,G=p.uiBackgroundLinear;if(L>.01&&(W=Vt(W,"#03121b",L*.94),B=Vt(B,"#0d2e38",L*.9),ne=Vt(ne,"#081f29",L*.9),G=Vt(G,"#081822",L*.92)),U>.01&&(W=Vt(W,"#2c3e66",U*.38),B=Vt(B,"#f08242",U*.62),ne=Vt(ne,"#c67a63",U*.42),G=Vt(G,"#7f5b58",U*.35)),C>14){const Me=lr(14,34,C);W=Vt(W,"#4f86c2",Me*.55),B=Vt(B,"#cfe1f2",Me*.5),ne=Vt(ne,"#c0d2e2",Me*.38),G=Vt(G,"#b8c8d8",Me*.35)}const Y=t?.current??null;let ee=p.cloudDensity,Te=0,Ce=null;if(Y){const Me=Number.isFinite(Y.cloud_cover)?Rt(Y.cloud_cover/100):null;if(Me!==null){ee=Rt(Math.max(Me>.25?.15:0,Me*.95));const J=lr(.6,1,Me)*(1-L*.7);W=Vt(W,"#6b7988",J*.45),B=Vt(B,"#98a4b0",J*.42),ne=Vt(ne,"#8f9ba6",J*.35),G=Vt(G,"#8894a0",J*.32)}const Re=Kv(Y),qe=g<=2800?1:1-lr(2800,4500,g);Te=Rt(Re*qe),Ce={tempC:Number.isFinite(Y.temperature_2m)?Math.round(Y.temperature_2m):null,cloudCover:Me!==null?Math.round(Me*100):null,rainMm:Number.isFinite(Y.rain)||Number.isFinite(Y.showers)?Number(((Number(Y.rain)||0)+(Number(Y.showers)||0)).toFixed(1)):0,code:Number.isFinite(Y.weather_code)?Y.weather_code:null,label:Yv(Number(Y.weather_code)),isDay:Y.is_day===1}}const fe=.2126*G[0]+.7152*G[1]+.0722*G[2]<.22?"#eef3f8":"#11161c",we=Number.isFinite(n?.track)?n.track:Number.isFinite(n?.true_heading)?n.true_heading:Pr(c.lat,c.lon,u.lat,u.lon),Fe=String(n?.flight||e?.callsign||n?.hex||"LIVE").trim().toUpperCase(),ce=!!(e?.origin&&e?.destination),pe=Rt((1-L)*(.45+.55*lr(-2,24,C))*(1-ee*.45))*1.15,Pe=ai(.32,.96,1-L)*(1-ee*.15);return{...p,progress:m,fromCode:c.code,fromLabel:c.label,toCode:u.code,toLabel:u.label,reversibleTo:null,skyTop:fr(W),skyTopLinear:W,skyHorizon:fr(B),skyHorizonLinear:B,fogColor:fr(ne),fogColorLinear:ne,uiBackground:fr(G),uiBackgroundLinear:G,uiTextColor:fe,sunDirection:z,sunIntensity:pe,ambient:Pe,night:L,cloudDensity:ee,rain:Te,altitudeM:g,altitudeLabel:N,isOnGround:x,isLanded:v,remainingMinutes:E,remainingLabel:w,localTimeMinutes:b.minutes,localTimeLabel:b.label,timeContextLabel:R,solarElevDeg:C,liveMeta:{isLive:!0,callsign:Fe,hex:String(n?.hex||"").toUpperCase(),airline:e?.airline?.name||"",lat:r,lon:s,headingDeg:we,speedKmh:T,speedKt:_!==null?Math.round(_):null,altitudeFt:f!==null?Math.round(f):null,squawk:n?.squawk?String(n.squawk):"",updatedAtMs:i.getTime(),weather:Ce,routeConfirmed:ce,distToDestKm:Math.round(h.distToDestKm),liveryId:Uv(Fe,e?.airline?.name||""),originLat:c.lat,originLon:c.lon,destLat:u.lat,destLon:u.lon,isCtaFcoRoute:el(e)}}}const Jv="https://finestrino-volo-meucci.netlify.app";function Wu(n,e){if(typeof window<"u"){if(e&&window.location?.search)try{const t=new URLSearchParams(window.location.search).get(e);if(t&&/^https?:\/\//i.test(t.trim()))return t.trim().replace(/\/+$/,"")}catch{}if(window.location?.hostname?.toLowerCase().endsWith("github.io"))return`${Jv}${n}`}return n}const Xu=Wu("/api/adsb","adsbProxy"),Qv=Wu("/api/adsbdb",null),jv="https://api.open-meteo.com/v1/forecast",qu=39.6,Yu=13.7,e_=180,wc=600*1e3,t_=300*1e3,ba=new Map,Ac=new Map;async function zs(n,e=6e3){const t=new AbortController,i=globalThis.setTimeout(()=>t.abort(),e);try{const r=await fetch(n,{method:"GET",signal:t.signal,headers:{Accept:"application/json"}});if(!r.ok){const s=new Error(`HTTP ${r.status} per ${n}`);throw s.status=r.status,s}return await r.json()}finally{globalThis.clearTimeout(i)}}function ks(n){return n?.status===404||n?.code==="PROXY_UNAVAILABLE"}function Zu(n){const e=new Error("Proxy /api/adsb non disponibile su hosting statico.");return e.code="PROXY_UNAVAILABLE",e.status=n?.status??404,e}function $u(n){const e=String(n?.flight||"").trim().toUpperCase();if(!e||!Number.isFinite(n?.lat)||!Number.isFinite(n?.lon))return null;const t=Jo(n.lat,n.lon,ft.CTA,ft.FCO);return{...n,flight:e,_corridorDistKm:t.crossTrackKm,_centerDistKm:zi(n.lat,n.lon,qu,Yu),_isCorridor:Wv(n)}}async function Ku(n){const e=String(n||"").trim().toUpperCase();if(!e)return null;const t=ba.get(e),i=Date.now();if(t&&i-t.ts<wc)return t.data;try{const s=(await zs(`${Qv}/${encodeURIComponent(e)}`,5e3))?.response?.flightroute??null;return ba.set(e,{ts:i,data:s}),s}catch{return ba.set(e,{ts:i-wc+6e4,data:null}),null}}async function n_(){const n=`${Xu}/v2/point/${qu}/${Yu}/${e_}`;let e;try{e=await zs(n,7e3)}catch(c){throw ks(c)?Zu(c):c}const t=Array.isArray(e?.ac)?e.ac:[],i=t.map($u).filter(Boolean);let s=i.filter(c=>c._isCorridor).sort((c,u)=>c._corridorDistKm-u._corridorDistKm).slice(0,14);if(s.length<6){const c=new Set(s.map(h=>h.hex)),u=i.filter(h=>!c.has(h.hex)).sort((h,d)=>h._centerDistKm-d._centerDistKm).slice(0,14-s.length);s=[...s,...u]}const a=s.slice(0,10),o=await Promise.allSettled(a.map(c=>Ku(c.flight))),l=s.map((c,u)=>{const h=u<o.length&&o[u].status==="fulfilled"?o[u].value:null,d=el(h);return{callsign:c.flight,telemetry:c,route:h,isCtaFco:d,isCorridor:c._isCorridor,corridorDistKm:c._corridorDistKm}});return l.sort((c,u)=>c.isCtaFco!==u.isCtaFco?c.isCtaFco?-1:1:c.isCorridor!==u.isCorridor?c.isCorridor?-1:1:c.corridorDistKm-u.corridorDistKm),{flights:l,totalInArea:t.length,fetchedAtMs:Date.now()}}async function Ju(n){const e=Vv(n);if(e.length===0)return null;for(const t of e)try{const i=await zs(`${Xu}/v2/callsign/${encodeURIComponent(t)}`,6500),s=(Array.isArray(i?.ac)?i.ac:[]).map($u).find(Boolean);if(s){const a=await Ku(s.flight);return{callsign:s.flight,telemetry:s,route:a,isCtaFco:el(a),isCorridor:s._isCorridor,corridorDistKm:s._corridorDistKm}}}catch(i){if(ks(i))throw Zu(i)}return null}async function Qu(n,e){if(!Number.isFinite(n)||!Number.isFinite(e))return null;const t=Math.round(n*5)/5,i=Math.round(e*5)/5,r=`${t.toFixed(1)},${i.toFixed(1)}`,s=Date.now(),a=Ac.get(r);if(a&&s-a.ts<t_)return a.data;const o=new URLSearchParams({latitude:t.toFixed(2),longitude:i.toFixed(2),current:"temperature_2m,cloud_cover,rain,showers,weather_code,is_day",timezone:"auto"});try{const l=await zs(`${jv}?${o.toString()}`,5500);return Ac.set(r,{ts:s,data:l}),l}catch{return null}}const i_=`out vec3 vWorldDir;

void main() {
  vWorldDir = position;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,r_=`uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uFogColor;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uSunIntensity;
uniform float uCloudDensity;
uniform float uRain;
uniform float uAurora;
uniform float uNight;
uniform float uTime;

in vec3 vWorldDir;
out vec4 outColor;

float hash12(vec2 p) {
  vec3 a = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  a += dot(a, a.yzx + 33.33);
  return fract((a.x + a.y) * a.z);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

// Disco solare con limb darkening (Neckel 1996) adattato da glsl-studies fn-271-sunDisk.glsl (MIT)
vec3 sunDisk(vec3 rd, vec3 sunDir, float angularRadius, float pixelAngle) {
  float ang = acos(clamp(dot(rd, sunDir), -1.0, 1.0));
  float edge = 1.0 - smoothstep(angularRadius - pixelAngle, angularRadius + pixelAngle, ang);
  float r = clamp(ang / max(angularRadius, 1e-4), 0.0, 1.0);
  float muLimb = sqrt(max(1.0 - r * r, 0.0));
  vec3 limb = pow(vec3(muLimb), vec3(0.397, 0.503, 0.652));
  return edge * limb;
}

// Tenda aurorale piegata (verde ossigeno in basso -> viola in alto)
// adattata da glsl-studies volumes/animated/13_auroral_curtain.glsl (MIT)
vec3 auroraLayer(vec3 rd, float phase, float bandCenter, float freqX, float speed, float weight) {
  float x = rd.x * freqX;
  float fold = 0.052 * sin(x * 1.9 + phase * speed) + 0.024 * sin(x * 3.7 - phase * speed * 0.7);
  float nFold = (vnoise(vec2(x * 2.2, phase * 0.12)) - 0.5) * 0.035;
  float h = rd.y - (bandCenter + fold + nFold);
  float bottom = smoothstep(-0.02, 0.03, h);
  float green = bottom * exp(-max(h, 0.0) * 11.5);
  float violet = smoothstep(0.025, 0.15, h) * exp(-max(h - 0.11, 0.0) * 12.0);
  float fine = 0.45 + 0.55 * vnoise(vec2(x * 14.0 + sin(phase * 0.4) * 0.8, 1.7));
  float pack = 0.5 + 0.5 * vnoise(vec2(x * 5.2 - phase * 0.15, 3.1));
  float rays = (0.32 + 0.95 * fine * pack);
  vec3 col = vec3(0.09, 0.92, 0.46) * green + vec3(0.48, 0.22, 0.88) * violet * 0.82;
  return col * rays * weight;
}

void main() {
  vec3 rd = normalize(vWorldDir);
  vec3 sunDir = normalize(uSunDir);

  float h = clamp(rd.y, 0.0, 1.0);
  vec3 skyCol = mix(uSkyHorizon, uSkyTop, pow(h, 0.52));

  float band = exp(-abs(rd.y) * 9.0);
  skyCol = mix(skyCol, uFogColor, band * 0.55);

  float below = 1.0 - smoothstep(-0.08, 0.005, rd.y);
  skyCol = mix(skyCol, uFogColor * 0.88, below);

  float sunVis = (1.0 - uNight * 0.88) * (1.0 - uRain * 0.72) * smoothstep(-0.05, 0.04, sunDir.y);
  float mu = max(dot(rd, sunDir), 0.0);
  float overcast = clamp(uCloudDensity * 0.55 + uRain * 0.45, 0.0, 1.0);

  vec3 glow = uSunColor * (
    0.26 * pow(mu, 6.0) +
    0.45 * pow(mu, 36.0) +
    0.95 * pow(mu, 180.0)
  ) * sunVis * (1.0 - overcast * 0.45);
  skyCol += glow * smoothstep(-0.08, 0.02, rd.y);

  float sunRadius = mix(0.036, 0.056, smoothstep(0.28, 0.06, abs(sunDir.y)));
  vec3 disk = sunDisk(rd, sunDir, sunRadius, 0.0045);
  skyCol += disk * uSunColor * (2.6 * uSunIntensity * 0.45) * sunVis * (1.0 - uRain * 0.85) * smoothstep(-0.02, 0.015, rd.y);

  // Stelle multi-magnitudine stabili di notte (Siberia + sera su Roma)
  if (uNight > 0.15 && rd.y > 0.02) {
    vec2 sUv = rd.xz / (rd.y + 0.18) * 145.0;
    vec2 cell = floor(sUv);
    vec2 f = fract(sUv) - 0.5;
    float rnd = hash21(cell);
    if (rnd > 0.962) {
      vec2 jitter = vec2(hash12(cell + 13.7), hash12(cell + 41.2)) - 0.5;
      float d = length(f - jitter * 0.65);
      float mag = mix(0.35, 1.0, smoothstep(0.962, 0.998, rnd));
      float twinkle = 0.82 + 0.18 * sin(uTime * 1.9 + rnd * 62.8);
      float star = smoothstep(0.18, 0.02, d) * twinkle * mag;
      vec3 starTint = mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.92, 0.8), fract(rnd * 37.3));
      float elevFade = smoothstep(0.03, 0.22, rd.y);
      skyCol += starTint * star * elevFade * smoothstep(0.2, 0.88, uNight) * 0.92;
    }
  }

  // Aurora a due tende piegate sovrapposte
  if (uAurora > 0.02 && rd.y > 0.01) {
    float p = uTime * 0.55;
    vec3 aur = auroraLayer(rd, p, 0.17, 2.8, 0.8, 0.65)
             + auroraLayer(rd, p + 2.4, 0.25, 3.6, -0.55, 0.42);
    skyCol += aur * uAurora * smoothstep(0.01, 0.08, rd.y);
  }

  outColor = vec4(max(skyCol, vec3(0.0)), 1.0);
}
`;function s_(){const n=new Rr(180,48,32),e=new sn({glslVersion:Jn,vertexShader:i_,fragmentShader:r_,side:Qt,depthWrite:!1,depthTest:!0,uniforms:{uSkyTop:{value:new Ie("#6d7782")},uSkyHorizon:{value:new Ie("#9ea8b2")},uFogColor:{value:new Ie("#98a2ac")},uSunDir:{value:new O(-.36,.24,-.9).normalize()},uSunColor:{value:new Ie("#dde4ea")},uSunIntensity:{value:1},uCloudDensity:{value:.85},uRain:{value:1},uAurora:{value:0},uNight:{value:0},uTime:{value:0}}}),t=new yt(n,e);t.name="sky_dome",t.renderOrder=-10,t.frustumCulled=!1;function i(s,a,o){o&&t.position.copy(o);const l=e.uniforms;l.uSkyTop.value.setRGB(a.skyTopLinear[0],a.skyTopLinear[1],a.skyTopLinear[2]),l.uSkyHorizon.value.setRGB(a.skyHorizonLinear[0],a.skyHorizonLinear[1],a.skyHorizonLinear[2]),l.uFogColor.value.setRGB(a.fogColorLinear[0],a.fogColorLinear[1],a.fogColorLinear[2]),l.uSunDir.value.set(a.sunDirection[0],a.sunDirection[1],a.sunDirection[2]).normalize(),l.uSunColor.value.setRGB(a.sunColorLinear[0],a.sunColorLinear[1],a.sunColorLinear[2]),l.uSunIntensity.value=a.sunIntensity,l.uCloudDensity.value=a.cloudDensity,l.uRain.value=a.rain,l.uAurora.value=a.aurora,l.uNight.value=a.night,l.uTime.value=s}function r(){n.dispose(),e.dispose()}return{mesh:t,update:i,dispose:r}}const a_=`uniform float uScrollX;
uniform float uAltitudeFactor;
uniform float uWSea;
uniform float uWPlain;
uniform float uWSnowMountains;
uniform float uWTundra;
uniform float uWCity;
uniform float uWRunway;

out vec2 vWorldXZ;
out float vHeight;
out vec3 vWorldPos;

float hash12(vec2 p) {
  vec3 a = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  a += dot(a, a.yzx + 33.33);
  return fract((a.x + a.y) * a.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

// Creste multifrattali morbide (ispirate a mountainCrag in glsl-studies 51_cloud_inversion_fir_islands.glsl, MIT)
float ridgeFbm(vec2 p) {
  const mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  float sum = 0.0;
  float amp = 0.58;
  for (int i = 0; i < 4; i++) {
    float s = 2.0 * vnoise(p) - 1.0;
    float r = 1.0 - sqrt(s * s + 0.045);
    sum += amp * r * r;
    p = rot * p * 2.05 + vec2(11.3, -7.1);
    amp *= 0.48;
  }
  return sum;
}

float fbm(vec2 p) {
  const mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  float sum = 0.0;
  float amp = 0.52;
  for (int i = 0; i < 3; i++) {
    sum += amp * vnoise(p);
    p = rot * p * 2.03 + vec2(17.1, -8.3);
    amp *= 0.5;
  }
  return sum;
}

float sampleElevation(vec2 wp) {
  float flatMask = clamp(1.0 - uWRunway * 0.96 - uWSea * 0.65, 0.0, 1.0);
  float mnt = ridgeFbm(wp * 0.019) * 20.5 + fbm(wp * 0.042) * 3.8 - 1.4;
  float plain = (fbm(wp * 0.022) - 0.35) * 3.0;
  float tundra = (fbm(wp * 0.026) - 0.4) * 3.6 + ridgeFbm(wp * 0.013) * 3.0;
  float h = plain * uWPlain + max(0.0, mnt) * uWSnowMountains + tundra * uWTundra;
  // Rende il terreno leggibile solo oltre la pista piatta
  return max(0.0, h) * flatMask * (0.35 + 0.65 * uAltitudeFactor);
}

void main() {
  vec2 wp = vec2(position.x + uScrollX, position.z);
  float h = sampleElevation(wp);
  vec3 displaced = position;
  displaced.y += h;

  vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
  vWorldXZ = wp;
  vHeight = h;
  vWorldPos = worldPos.xyz;

  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`,o_=`uniform float uScrollX;
uniform float uAltitudeFactor;
uniform float uTime;
uniform float uFogDensity;
uniform float uNight;
uniform float uRain;
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uFogColor;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uSunIntensity;

uniform float uWSea;
uniform float uWPlain;
uniform float uWSnowMountains;
uniform float uWTundra;
uniform float uWCity;
uniform float uWRunway;

in vec2 vWorldXZ;
in float vHeight;
in vec3 vWorldPos;

out vec4 outColor;

float hash12(vec2 p) {
  vec3 a = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  a += dot(a, a.yzx + 33.33);
  return fract((a.x + a.y) * a.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float ridgeFbm(vec2 p) {
  const mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  float sum = 0.0;
  float amp = 0.58;
  for (int i = 0; i < 4; i++) {
    float s = 2.0 * vnoise(p) - 1.0;
    float r = 1.0 - sqrt(s * s + 0.045);
    sum += amp * r * r;
    p = rot * p * 2.05 + vec2(11.3, -7.1);
    amp *= 0.48;
  }
  return sum;
}

float fbm(vec2 p) {
  const mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  float sum = 0.0;
  float amp = 0.52;
  for (int i = 0; i < 3; i++) {
    sum += amp * vnoise(p);
    p = rot * p * 2.03 + vec2(17.1, -8.3);
    amp *= 0.5;
  }
  return sum;
}

float sampleElevation(vec2 wp) {
  float flatMask = clamp(1.0 - uWRunway * 0.96 - uWSea * 0.65, 0.0, 1.0);
  float mnt = ridgeFbm(wp * 0.019) * 20.5 + fbm(wp * 0.042) * 3.8 - 1.4;
  float plain = (fbm(wp * 0.022) - 0.35) * 3.0;
  float tundra = (fbm(wp * 0.026) - 0.4) * 3.6 + ridgeFbm(wp * 0.013) * 3.0;
  float h = plain * uWPlain + max(0.0, mnt) * uWSnowMountains + tundra * uWTundra;
  return max(0.0, h) * flatMask * (0.35 + 0.65 * uAltitudeFactor);
}

// Nebbia analitica in quota adattata da glsl-studies showcases/volume/fn-253-heightFog.glsl (MIT)
float heightFog(vec3 ro, vec3 rd, float t, float a, float b) {
  if (a <= 0.0 || t <= 0.0) return 0.0;
  float rise = t * rd.y * b;
  float x = abs(rise);
  float mean = x < 0.01 ? 1.0 - x * (0.5 - x / 6.0) : (1.0 - exp(-x)) / x;
  float peak = a * exp(-ro.y * b - min(rise, 0.0));
  return 1.0 - exp(-peak * t * mean);
}

void main() {
  vec2 wp = vWorldXZ;
  float eps = 1.6;
  float hL = sampleElevation(wp - vec2(eps, 0.0));
  float hR = sampleElevation(wp + vec2(eps, 0.0));
  float hD = sampleElevation(wp - vec2(0.0, eps));
  float hU = sampleElevation(wp + vec2(0.0, eps));
  vec3 nrm = normalize(vec3(hL - hR, 2.0 * eps, hD - hU));

  vec3 viewVec = vWorldPos - cameraPosition;
  float dist = length(viewVec);
  vec3 rd = viewVec / max(dist, 1e-4);
  vec3 sunDir = normalize(uSunDir);

  float ndl = max(dot(nrm, sunDir), 0.0);
  float slope = 1.0 - clamp(nrm.y, 0.0, 1.0);

  float detail = fbm(wp * 0.14);
  float fine = vnoise(wp * 0.45);
  float micro = vnoise(wp * 1.9);

  // 1) Mare profondo con increspature, fascia di scintillio solare e leggera variazione costiera
  vec3 seaDeep = vec3(0.016, 0.068, 0.145);
  vec3 seaShallow = vec3(0.048, 0.165, 0.225);
  float waveA = vnoise(wp * 0.24 + vec2(uTime * 0.35, 0.0));
  float waveB = vnoise(wp * 0.62 - vec2(0.0, uTime * 0.28));
  float wavePat = waveA * 0.58 + waveB * 0.42;
  vec3 seaNrm = normalize(vec3((wavePat - 0.5) * 0.18, 1.0, (detail - 0.5) * 0.14));
  vec3 halfV = normalize(sunDir - rd);
  float glintBroad = pow(max(dot(seaNrm, halfV), 0.0), 18.0);
  float glintSharp = pow(max(dot(seaNrm, halfV), 0.0), 96.0);
  float seaSpec = (glintBroad * 0.28 + glintSharp * 1.15) * (1.0 - uNight * 0.88);
  float coastMix = smoothstep(0.15, 0.65, uWPlain + uWCity);
  vec3 seaCol = mix(seaDeep, seaShallow, clamp(detail * 0.48 + coastMix * 0.42, 0.0, 1.0));
  seaCol += uSunColor * seaSpec * uSunIntensity * 0.55;
  float fres = clamp(pow(1.0 - max(dot(seaNrm, -rd), 0.0), 3.4) * 0.72, 0.0, 0.72);
  seaCol = mix(seaCol, uSkyHorizon * mix(0.56, 0.24, uNight), fres);

  // 2) Pianura mediterranea (uliveti/campi/macchia calda)
  vec3 plainCol = mix(vec3(0.088, 0.132, 0.070), vec3(0.20, 0.205, 0.105), detail);
  plainCol = mix(plainCol, vec3(0.155, 0.12, 0.085), smoothstep(0.18, 0.42, slope));

  // 3) Montagne innevate scolpite (ombre blu-ghiaccio, creste luminose, isp. 28_corniced_ridge.glsl)
  vec3 rockCol = mix(vec3(0.062, 0.075, 0.105), vec3(0.17, 0.178, 0.20), fine);
  float snowMask = smoothstep(3.0, 8.6, vHeight + detail * 2.7 - slope * 4.0);
  vec3 snowShadowTint = mix(vec3(0.56, 0.67, 0.82), vec3(0.88, 0.91, 0.95), smoothstep(0.12, 0.75, ndl));
  vec3 mntCol = mix(rockCol, snowShadowTint, snowMask);

  // 4) Tundra artica innevata
  vec3 tundraCol = mix(vec3(0.42, 0.48, 0.56), vec3(0.74, 0.80, 0.88), smoothstep(0.28, 0.72, detail));
  tundraCol = mix(tundraCol, vec3(0.16, 0.19, 0.23), smoothstep(0.15, 0.35, slope) * 0.65);

  // 5) Città (fondo scuro + reticolo fitto e organico di luci calde Blaze Orange di notte)
  vec3 cityCol = vec3(0.075, 0.084, 0.102) * (0.75 + 0.45 * fine);
  vec2 gridUv = wp * 0.95;
  vec2 gCell = floor(gridUv);
  vec2 gF = fract(gridUv) - 0.5;
  float cellRand = hash12(gCell);
  float cellRand2 = hash12(gCell + vec2(37.1, 19.7));
  vec2 jitter = vec2(cellRand - 0.5, cellRand2 - 0.5) * 0.55;
  float district = smoothstep(0.36, 0.72, fbm(wp * 0.036 + vec2(3.1, 7.4)));
  float streetGlow = smoothstep(0.46, 0.50, max(abs(gF.x), abs(gF.y))) * 0.28 * step(0.32, cellRand2);
  float lamp = step(0.40, cellRand) * smoothstep(0.24, 0.03, length(gF - jitter));
  float cityGlow = (streetGlow + lamp * 1.48) * district;
  float cityDistFade = 1.0 - smoothstep(45.0, 150.0, dist);
  vec3 cityLights = vec3(1.45, 0.56, 0.11) * cityGlow * cityDistFade * smoothstep(0.15, 0.85, uNight) * 2.25;

  // 6) Pista aeroportuale dettagliata (isp. urban/lib/01_asphalt_aggregate e 04_wet_asphalt_puddle)
  // Il piano terreno è centrato a z = -92, quindi wp.y ≈ +62 è la fascia ben visibile sotto l'ala.
  float rwyOffset = wp.y - 62.0;
  float absRwy = abs(rwyOffset);
  float rwyHalf = 9.0;
  float shoulderBand = 1.0 - smoothstep(rwyHalf + 2.4, rwyHalf + 3.2, absRwy);
  float rwyBand = 1.0 - smoothstep(rwyHalf - 0.3, rwyHalf + 0.3, absRwy);

  // Aggregato minerale multi-scala + giunti di bitume + tracce di gomma sull'asse
  float agg = fine * 0.45 + micro * 0.35 + detail * 0.2;
  float joints = 1.0 - smoothstep(0.0, 0.09, abs(fract(wp.x * 0.065) - 0.5));
  float tireTrack = exp(-pow(absRwy - 1.9, 2.0) * 0.85) * (0.45 + 0.55 * detail);
  vec3 asphalt = mix(vec3(0.088, 0.095, 0.106), vec3(0.162, 0.170, 0.180), agg);
  asphalt *= 1.0 - joints * 0.18 - tireTrack * 0.26;

  // Pozzanghere bagnate con riflesso cielo Fresnel (attive con pioggia uRain)
  float puddleMask = smoothstep(0.50, 0.72, fbm(wp * vec2(0.095, 0.16) + vec2(5.2, 1.3))) * clamp(uRain, 0.0, 1.0);
  vec3 wetAsphalt = asphalt * 0.58;
  float wetFres = clamp(pow(1.0 - max(dot(vec3(0.0, 1.0, 0.0), -rd), 0.0), 3.0) * 0.85, 0.0, 0.85);
  vec3 puddleReflect = mix(uSkyHorizon * 0.68, uSkyTop * 0.52, 0.35) + uSunColor * pow(max(dot(vec3(0.0, 1.0, 0.0), halfV), 0.0), 36.0) * 0.4;
  asphalt = mix(asphalt, mix(wetAsphalt, puddleReflect, wetFres * 0.72), puddleMask * rwyBand);

  // Segnaletica aeroportuale: asse tratteggiato, linee bordo, piano keys periodiche, vie di raccordo
  float centerDash = step(0.36, fract(wp.x * 0.12)) * (1.0 - smoothstep(0.28, 0.52, absRwy));
  float edgeLine = (1.0 - smoothstep(0.22, 0.46, abs(absRwy - 7.8))) * rwyBand;
  float tdZone = step(0.90, fract(wp.x * 0.011)) * (1.0 - smoothstep(0.5, 1.0, abs(absRwy - 4.4) - 1.6));
  float pianoBars = step(0.32, fract(rwyOffset * 0.78)) * step(0.02, fract(wp.x * 0.011)) * step(fract(wp.x * 0.011), 0.14) * (1.0 - smoothstep(6.2, 7.2, absRwy));
  float markings = clamp(centerDash + edgeLine * 0.92 + pianoBars * 0.88 + tdZone * 0.35, 0.0, 1.0);

  // Bordo pavimentato (shoulder) + prato umido aeroportuale
  vec3 shoulderCol = mix(vec3(0.072, 0.078, 0.086), vec3(0.11, 0.116, 0.124), fine) * (1.0 - puddleMask * 0.25);
  vec3 tarmacField = mix(vec3(0.068, 0.092, 0.066), vec3(0.105, 0.118, 0.098), 0.5 * detail);
  // Subtle taxiway cross-line far behind
  float taxiEdge = smoothstep(0.45, 0.5, abs(fract(wp.x * 0.025) - 0.5)) * (1.0 - rwyBand) * step(rwyHalf + 3.0, absRwy);
  tarmacField = mix(tarmacField, shoulderCol * 1.15, taxiEdge * 0.45);

  vec3 rwyCol = mix(tarmacField, shoulderCol, shoulderBand);
  rwyCol = mix(rwyCol, asphalt, rwyBand);
  rwyCol = mix(rwyCol, vec3(0.84, 0.86, 0.87) * mix(1.0, 0.72, uNight * 0.6), markings);

  // Luci di pista emissive (edge lights ambrate + centerline bianche calde + soglia verde/rossa)
  float lightVis = mix(0.28, 1.0, smoothstep(0.12, 0.72, uNight)) * (uWRunway / max(uWSea + uWPlain + uWSnowMountains + uWTundra + uWCity + uWRunway, 1e-4));
  float lightPitch = fract(wp.x * 0.16) - 0.5;
  float edgeLightGlow = exp(-(pow(lightPitch * 11.0, 2.0) + pow((absRwy - 8.55) * 2.2, 2.0)));
  float centerLightPitch = fract(wp.x * 0.24) - 0.5;
  float centerLightGlow = exp(-(pow(centerLightPitch * 12.0, 2.0) + pow(absRwy * 3.1, 2.0)));
  float threshMask = step(0.991, fract(wp.x * 0.011)) * (1.0 - smoothstep(7.2, 8.2, absRwy));
  float threshLightGlow = threshMask * exp(-pow((fract(rwyOffset * 0.9) - 0.5) * 7.0, 2.0));
  vec3 rwyLights = (
    vec3(1.55, 0.88, 0.30) * edgeLightGlow * 1.35 +
    vec3(1.25, 1.18, 0.96) * centerLightGlow * 0.85 +
    vec3(0.25, 1.35, 0.45) * threshLightGlow * 1.1
  ) * lightVis * (1.0 - smoothstep(55.0, 145.0, dist));

  float wSum = max(uWSea + uWPlain + uWSnowMountains + uWTundra + uWCity + uWRunway, 1e-4);
  vec3 albedo = (
    seaCol * uWSea +
    plainCol * uWPlain +
    mntCol * uWSnowMountains +
    tundraCol * uWTundra +
    cityCol * uWCity +
    rwyCol * uWRunway
  ) / wSum;

  // Illuminazione coerente: ombre tinte dal cielo, mai nero puro
  vec3 skyFill = mix(uSkyHorizon, uSkyTop, 0.42) * mix(0.68, 0.42, uNight);
  vec3 sunKey = uSunColor * uSunIntensity * 0.62 * ndl * (1.0 - uWSea * 0.65);
  vec3 lit = albedo * (skyFill * 0.78 + sunKey + vec3(0.03, 0.04, 0.065) * uNight);

  // Nebbia in quota + fade morbido verso i bordi del piano (ridotta vicino alla pista a terra)
  float fogScale = mix(0.32, 0.66, uAltitudeFactor);
  float fogAmt = heightFog(cameraPosition, rd, dist, uFogDensity * fogScale, 0.055);
  float edgeX = smoothstep(82.0, 134.0, abs(vWorldPos.x));
  float edgeZ = smoothstep(-105.0, -172.0, vWorldPos.z);
  float distFade = smoothstep(82.0, 165.0, dist);
  float totalFog = clamp(max(fogAmt, max(edgeX, max(edgeZ, distFade))), 0.0, 1.0);

  vec3 finalCol = mix(lit, uFogColor, totalFog);
  // Luci urbane e luci pista bucano la foschia restando nitide e calde
  float lightFogPass = (1.0 - max(edgeX, edgeZ)) * (1.0 - distFade * 0.65);
  finalCol += cityLights * (uWCity / wSum) * lightFogPass;
  finalCol += rwyLights * lightFogPass;
  outColor = vec4(max(finalCol, vec3(0.0)), 1.0);
}
`,l_=920;function c_(){const n=new gi(280,190,144,100);n.rotateX(-Math.PI/2);const e=new sn({glslVersion:Jn,vertexShader:a_,fragmentShader:o_,uniforms:{uScrollX:{value:0},uAltitudeFactor:{value:0},uTime:{value:0},uFogDensity:{value:.012},uNight:{value:0},uRain:{value:0},uSkyTop:{value:new Ie("#6d7782")},uSkyHorizon:{value:new Ie("#9ea8b2")},uFogColor:{value:new Ie("#98a2ac")},uSunDir:{value:new O(0,.3,-1).normalize()},uSunColor:{value:new Ie("#dde4ea")},uSunIntensity:{value:1},uWSea:{value:0},uWPlain:{value:0},uWSnowMountains:{value:0},uWTundra:{value:0},uWCity:{value:0},uWRunway:{value:1}}}),t=new yt(n,e);t.name="terrain_plane",t.position.set(0,-1.65,-92),t.renderOrder=0;let i=0,r=null;function s(o,l,c=!1){const u=At.clamp(l.altitudeM/11e3,0,1);t.position.y=At.lerp(-1.65,-18.5,Math.pow(u,.72));const h=r===null?0:Math.min(.1,Math.max(0,o-r));r=o;let d=0;if(!c)if(l.isOnGround){const _=l.liveMeta?.speedKmh;Number.isFinite(_)&&_>=18&&(d=_/250*6)}else{const _=l.liveMeta?.speedKmh?At.clamp(l.liveMeta.speedKmh/750,.35,1.45):1,T=At.lerp(4.6,1,Math.pow(u,.45));d=1.65*_*T}i=(i+h*d)%1e5;const f=e.uniforms;f.uScrollX.value=l.progress*l_+i,f.uAltitudeFactor.value=u,f.uTime.value=o,f.uFogDensity.value=l.fogDensity,f.uNight.value=l.night,f.uRain.value=l.rain,f.uSkyTop.value.setRGB(l.skyTopLinear[0],l.skyTopLinear[1],l.skyTopLinear[2]),f.uSkyHorizon.value.setRGB(l.skyHorizonLinear[0],l.skyHorizonLinear[1],l.skyHorizonLinear[2]),f.uFogColor.value.setRGB(l.fogColorLinear[0],l.fogColorLinear[1],l.fogColorLinear[2]),f.uSunDir.value.set(l.sunDirection[0],l.sunDirection[1],l.sunDirection[2]).normalize(),f.uSunColor.value.setRGB(l.sunColorLinear[0],l.sunColorLinear[1],l.sunColorLinear[2]),f.uSunIntensity.value=l.sunIntensity;const g=l.terrainWeights,x=1-At.smoothstep(l.altitudeM,350,950),m=g.runway*x,p=g.runway-m;f.uWSea.value=g.sea,f.uWPlain.value=g.plain+p*.38,f.uWSnowMountains.value=g.snowMountains,f.uWTundra.value=g.tundra,f.uWCity.value=g.city+p*.62,f.uWRunway.value=m}function a(){n.dispose(),e.dispose()}return{mesh:t,update:s,dispose:a}}const u_=`out vec2 vUv;
out vec3 vWorldPos;

void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,d_=`uniform float uScrollX;
uniform float uTime;
uniform float uNoiseScale;
uniform float uThreshold;
uniform float uSoftness;
uniform float uOpacity;
uniform float uSeedOffset;
uniform float uLayerHeightNorm;
uniform float uCloudDensity;
uniform float uNight;
uniform float uRain;
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uFogColor;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uSunIntensity;

in vec2 vUv;
in vec3 vWorldPos;
out vec4 outColor;

float hash12(vec2 p) {
  vec3 a = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  a += dot(a, a.yzx + 33.33);
  return fract((a.x + a.y) * a.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  const mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  float sum = 0.0;
  float amp = 0.54;
  for (int i = 0; i < 4; i++) {
    sum += amp * vnoise(p);
    p = rot * p * 2.04 + vec2(13.7, -5.2);
    amp *= 0.49;
  }
  return sum;
}

// Funzione di fase Henyey-Greenstein adattata da glsl-studies volumes/animated/01_backlit_cumulus.glsl (MIT)
float phaseHG(float mu, float g) {
  float d = 1.0 + g * g - 2.0 * g * clamp(mu, -1.0, 1.0);
  return (1.0 - g * g) / (12.5663706 * d * sqrt(d));
}

void main() {
  // Coordinate mondo scorse in funzione di progress (+ leggera deriva temporale)
  vec2 p = vec2(vWorldPos.x + uScrollX + uTime, vWorldPos.z + uSeedOffset) * uNoiseScale;

  // Leggero domain warp per forme cumulo naturali
  vec2 warp = vec2(
    fbm(p * 0.6 + vec2(4.2, 1.7)),
    fbm(p * 0.6 + vec2(-2.9, 6.4))
  ) - 0.5;
  float n = fbm(p + warp * 0.9);

  // Copertura modulata da cloudDensity
  float thresh = uThreshold - (uCloudDensity - 0.55) * 0.44;
  float alpha = smoothstep(thresh, thresh + uSoftness, n);

  // Fading morbido radiale ai bordi del piano (zero bordi rettangolari o linee sui vulcani)
  vec2 edge = abs(vUv - 0.5) * 2.0;
  float edgeFade = (1.0 - smoothstep(0.55, 0.96, edge.x)) * (1.0 - smoothstep(0.45, 0.90, edge.y));
  alpha *= edgeFade * uOpacity;

  if (alpha < 0.008) discard;

  // Gradiente luce verso il sole (auto-ombreggiatura economica a 1 campione)
  vec3 sunDir = normalize(uSunDir);
  vec2 sunStep = sunDir.xz * (0.045 / max(uNoiseScale, 0.005)) * uNoiseScale;
  float nSun = fbm(p + warp * 0.9 + sunStep);
  float litSlope = clamp((n - nSun) * 2.8 + 0.52, 0.0, 1.0);

  vec3 rd = normalize(vWorldPos - cameraPosition);
  float mu = dot(rd, sunDir);
  float forwardScatter = phaseHG(mu, 0.58) * 1.45;

  // Tinte nube: base fredda tinta dal cielo/nebbia, sommità calda colpita dal sole
  vec3 shadowBase = mix(uSkyHorizon, uSkyTop, 0.25) * mix(0.62, 0.45, uNight);
  shadowBase = mix(shadowBase, vec3(0.42, 0.46, 0.50), uRain * 0.5);

  vec3 litTop = mix(vec3(0.92, 0.93, 0.95), uSunColor, 0.58);
  litTop *= mix(1.0, 0.34, uNight);
  litTop = mix(litTop, vec3(0.64, 0.68, 0.72), uRain * 0.62);

  float heightBoost = clamp(n * 1.15 + uLayerHeightNorm * 0.18, 0.0, 1.0);
  vec3 cloudCol = mix(shadowBase, litTop, clamp(litSlope * 0.72 + heightBoost * 0.28, 0.0, 1.0));

  // Bordo retroilluminato (silver/gold lining)
  float rimMask = (1.0 - smoothstep(0.45, 0.92, alpha)) * smoothstep(0.05, 0.38, alpha);
  cloudCol += uSunColor * forwardScatter * (0.28 + 0.55 * rimMask) * uSunIntensity * 0.28 * (1.0 - uNight * 0.85) * (1.0 - uRain * 0.7);

  // Sfuma dolcemente nella nebbia all'orizzonte
  float dist = length(vWorldPos - cameraPosition);
  float fogFade = smoothstep(55.0, 155.0, dist);
  cloudCol = mix(cloudCol, uFogColor, fogFade * 0.85);

  outColor = vec4(max(cloudCol, vec3(0.0)), alpha);
}
`,f_=920,h_=[{name:"clouds_sea",width:260,depth:128,posZ:-84,cruiseY:-14.8,groundY:16,scrollSpeed:1,driftSpeed:2.2,noiseScale:.036,threshold:.45,softness:.24,opacity:.88,seedOffset:11.4,heightNorm:.25,renderOrder:2},{name:"clouds_mid",width:205,depth:96,posZ:-66,cruiseY:-6.8,groundY:22,scrollSpeed:2,driftSpeed:3.6,noiseScale:.052,threshold:.57,softness:.23,opacity:.65,seedOffset:47.9,heightNorm:.58,renderOrder:3},{name:"clouds_near",width:155,depth:82,posZ:-48,cruiseY:-2,groundY:28,scrollSpeed:3.4,driftSpeed:5.4,noiseScale:.075,threshold:.64,softness:.24,opacity:.42,seedOffset:89.3,heightNorm:.88,renderOrder:4}];function p_(){const n=new yn;n.name="clouds_group";const e=h_.map(s=>{const a=new gi(s.width,s.depth,1,1);a.rotateX(-Math.PI/2);const o=new sn({glslVersion:Jn,vertexShader:u_,fragmentShader:d_,transparent:!0,depthWrite:!1,side:Sn,uniforms:{uScrollX:{value:0},uTime:{value:0},uNoiseScale:{value:s.noiseScale},uThreshold:{value:s.threshold},uSoftness:{value:s.softness},uOpacity:{value:s.opacity},uSeedOffset:{value:s.seedOffset},uLayerHeightNorm:{value:s.heightNorm},uCloudDensity:{value:.6},uNight:{value:0},uRain:{value:0},uSkyTop:{value:new Ie("#6d7782")},uSkyHorizon:{value:new Ie("#9ea8b2")},uFogColor:{value:new Ie("#98a2ac")},uSunDir:{value:new O(0,.3,-1).normalize()},uSunColor:{value:new Ie("#dde4ea")},uSunIntensity:{value:1}}}),l=new yt(a,o);return l.name=s.name,l.position.set(0,s.cruiseY,s.posZ),l.renderOrder=s.renderOrder,n.add(l),{cfg:s,geometry:a,material:o,mesh:l}});function t(s,a,o=!1){const l=At.clamp(a.altitudeM/6e3,0,1),c=At.smoothstep(a.altitudeM,180,2600),u=o?0:s;for(const h of e){const{cfg:d,material:f,mesh:g}=h;g.position.y=At.lerp(d.groundY,d.cruiseY,Math.pow(l,.65));const x=f.uniforms;x.uScrollX.value=a.progress*f_*d.scrollSpeed,x.uTime.value=u*d.driftSpeed,x.uOpacity.value=d.opacity*(.28+.72*c)*(d.name==="clouds_near"?c:1),x.uCloudDensity.value=a.cloudDensity,x.uNight.value=a.night,x.uRain.value=a.rain,x.uSkyTop.value.setRGB(a.skyTopLinear[0],a.skyTopLinear[1],a.skyTopLinear[2]),x.uSkyHorizon.value.setRGB(a.skyHorizonLinear[0],a.skyHorizonLinear[1],a.skyHorizonLinear[2]),x.uFogColor.value.setRGB(a.fogColorLinear[0],a.fogColorLinear[1],a.fogColorLinear[2]),x.uSunDir.value.set(a.sunDirection[0],a.sunDirection[1],a.sunDirection[2]).normalize(),x.uSunColor.value.setRGB(a.sunColorLinear[0],a.sunColorLinear[1],a.sunColorLinear[2]),x.uSunIntensity.value=a.sunIntensity}}function i(s){for(const a of e)a.cfg.name==="clouds_near"&&(a.mesh.visible=!s)}function r(){for(const s of e)s.geometry.dispose(),s.material.dispose()}return{group:n,update:t,setMobileMode:i,dispose:r}}const m_=`uniform float uSecondaryPeak;
uniform float uRidgeAmp;

out vec3 vLocalPos;
out float vHeightNorm;
out vec3 vWorldPos;

float hash12(vec2 p) {
  vec3 a = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  a += dot(a, a.yzx + 33.33);
  return fract((a.x + a.y) * a.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

// Restituisce altezza in spazio locale [0..1+] per una coordinata radiale (x, z)
float volcanoHeight(vec2 p) {
  float r = length(p);
  float angle = atan(p.y, p.x);

  // Cono principale concavo (profilo vulcanico classico Etna / Fuji / Stromboli)
  float cone = exp(-pow(r * 1.48, 1.32));
  // Leggera depressione del cratere sommitale
  float crater = 0.095 * exp(-pow(r * 10.5, 2.0));
  // Solchi radiali naturali sui fianchi (gullies)
  float gullies = (sin(angle * 11.0 + vnoise(p * 3.5) * 2.4) * 0.5 + 0.5) * smoothstep(0.08, 0.35, r) * (1.0 - smoothstep(0.55, 0.98, r));
  float noiseRelief = (vnoise(p * 4.8) - 0.5) * 0.14 + (vnoise(p * 11.0) - 0.5) * 0.05;

  // Spalla secondaria opzionale (profilo bicipite Monte Somma + Vesuvio)
  vec2 sOff = p - vec2(-0.34, 0.08);
  float shoulder = uSecondaryPeak * 0.62 * exp(-pow(length(sOff) * 2.65, 1.45));

  float h = cone - crater + shoulder + (gullies * 0.055 + noiseRelief) * uRidgeAmp * cone;
  float edgeMask = 1.0 - smoothstep(0.72, 1.0, r);
  return max(0.0, h * edgeMask);
}

void main() {
  vec2 p = position.xz;
  float h = volcanoHeight(p);
  vec3 displaced = vec3(position.x, h, position.z);
  vec4 wp = modelMatrix * vec4(displaced, 1.0);

  vLocalPos = displaced;
  vHeightNorm = h;
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,g_=`uniform float uSecondaryPeak;
uniform float uRidgeAmp;
uniform float uSnowLine;
uniform float uOpacity;
uniform float uNight;
uniform vec3 uRockColor;
uniform vec3 uSnowColor;
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uFogColor;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uSunIntensity;

in vec3 vLocalPos;
in float vHeightNorm;
in vec3 vWorldPos;

out vec4 outColor;

float hash12(vec2 p) {
  vec3 a = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  a += dot(a, a.yzx + 33.33);
  return fract((a.x + a.y) * a.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float volcanoHeight(vec2 p) {
  float r = length(p);
  float angle = atan(p.y, p.x);
  float cone = exp(-pow(r * 1.48, 1.32));
  float crater = 0.095 * exp(-pow(r * 10.5, 2.0));
  float gullies = (sin(angle * 11.0 + vnoise(p * 3.5) * 2.4) * 0.5 + 0.5) * smoothstep(0.08, 0.35, r) * (1.0 - smoothstep(0.55, 0.98, r));
  float noiseRelief = (vnoise(p * 4.8) - 0.5) * 0.14 + (vnoise(p * 11.0) - 0.5) * 0.05;
  vec2 sOff = p - vec2(-0.34, 0.08);
  float shoulder = uSecondaryPeak * 0.62 * exp(-pow(length(sOff) * 2.65, 1.45));
  float h = cone - crater + shoulder + (gullies * 0.055 + noiseRelief) * uRidgeAmp * cone;
  float edgeMask = 1.0 - smoothstep(0.72, 1.0, r);
  return max(0.0, h * edgeMask);
}

void main() {
  vec2 p = vLocalPos.xz;
  float r = length(p);
  if (r > 0.98 || uOpacity < 0.01) discard;

  float eps = 0.025;
  float hL = volcanoHeight(p - vec2(eps, 0.0));
  float hR = volcanoHeight(p + vec2(eps, 0.0));
  float hD = volcanoHeight(p - vec2(0.0, eps));
  float hU = volcanoHeight(p + vec2(0.0, eps));
  vec3 nrm = normalize(vec3(hL - hR, 2.0 * eps * 0.55, hD - hU));

  vec3 sunDir = normalize(uSunDir);
  float ndl = max(dot(nrm, sunDir), 0.0);
  float nDetail = vnoise(p * 9.0) * 0.6 + vnoise(p * 22.0) * 0.4;

  // Calotta nevosa frastagliata con lingue lungo i solchi (bianca nitida anche in lieve controluce)
  float snowEdge = vHeightNorm + (nDetail - 0.5) * 0.14;
  float snowMask = smoothstep(uSnowLine - 0.08, uSnowLine + 0.09, snowEdge);
  vec3 rock = uRockColor * (0.78 + 0.42 * nDetail);
  vec3 snowShade = mix(vec3(0.76, 0.84, 0.94), vec3(1.0, 0.99, 0.97), clamp(ndl * 0.75 + 0.25, 0.0, 1.0));
  vec3 snow = uSnowColor * snowShade;
  vec3 albedo = mix(rock, snow, snowMask);

  // Illuminazione coerente con il cielo: ombre tinte (mai nero puro) + scatter luminoso sulla neve
  vec3 skyFill = mix(uSkyHorizon, uSkyTop, 0.4) * mix(0.72, 0.35, uNight);
  vec3 litRock = rock * (skyFill * 0.82 + uSunColor * uSunIntensity * 0.68 * ndl + vec3(0.03, 0.04, 0.06) * uNight);
  vec3 litSnow = snow * (skyFill * 1.15 + uSunColor * uSunIntensity * 0.52 * ndl + vec3(0.28, 0.30, 0.34) * (1.0 - uNight));
  vec3 lit = mix(litRock, litSnow, snowMask);

  // Fusione atmosferica verso la base e la distanza (nessun cono galleggiante!)
  float baseHaze = 1.0 - smoothstep(0.05, 0.36, vHeightNorm);
  float distFade = smoothstep(145.0, 235.0, length(vWorldPos - cameraPosition));
  vec3 finalCol = mix(lit, uFogColor, clamp(baseHaze * 0.82 + distFade * 0.30, 0.0, 0.90));

  float edgeAlpha = (1.0 - smoothstep(0.72, 0.98, r)) * smoothstep(0.015, 0.11, vHeightNorm);
  outColor = vec4(max(finalCol, vec3(0.0)), edgeAlpha * uOpacity);
}
`,v_={"cta-fco":[{name:"Etna",progressAt:.15,span:.17,radiusX:44,radiusZ:24,height:36,posX:18,posY:-21.5,posZ:-140,snowLine:.44,secondaryPeak:0,ridgeAmp:1.05,plume:.95,rockColor:"#36353a",snowColor:"#f5f7fa"},{name:"Stromboli",progressAt:.38,span:.15,radiusX:29,radiusZ:24,height:25.5,posX:22,posY:-22.2,posZ:-142,snowLine:1.2,secondaryPeak:0,ridgeAmp:1.2,plume:.65,rockColor:"#2d3036",snowColor:"#e0e6ed"},{name:"Vesuvio",progressAt:.65,span:.16,radiusX:42,radiusZ:26,height:29,posX:25,posY:-21.5,posZ:-144,snowLine:1.2,secondaryPeak:.78,ridgeAmp:.95,plume:0,rockColor:"#3a343b",snowColor:"#e6dce0"}],"fco-cta":[{name:"Vesuvio",progressAt:.36,span:.16,radiusX:42,radiusZ:26,height:29,posX:23,posY:-21.5,posZ:-144,snowLine:1.2,secondaryPeak:.78,ridgeAmp:.95,plume:0,rockColor:"#3f3d40",snowColor:"#e8e4df"},{name:"Stromboli",progressAt:.66,span:.15,radiusX:29,radiusZ:24,height:25.5,posX:21,posY:-22.2,posZ:-142,snowLine:1.2,secondaryPeak:0,ridgeAmp:1.2,plume:.6,rockColor:"#2f343a",snowColor:"#dde2e8"},{name:"Etna",progressAt:.89,span:.17,radiusX:46,radiusZ:24,height:36,posX:18,posY:-18.8,posZ:-140,snowLine:.44,secondaryPeak:0,ridgeAmp:1.05,plume:.95,rockColor:"#3b393e",snowColor:"#f5f7fa"}],"lis-hnd":[{name:"Fuji",progressAt:.94,span:.12,radiusX:46,radiusZ:24,height:36,posX:20,posY:-18.2,posZ:-142,snowLine:.48,secondaryPeak:0,ridgeAmp:.62,plume:0,rockColor:"#343b47",snowColor:"#f7f9fc"}]};function __(){const e=document.createElement("canvas");e.width=128,e.height=128;const t=e.getContext("2d"),i=128*.5,r=128*.5,s=t.createRadialGradient(i,r,4,i,r,128*.48);s.addColorStop(0,"rgba(255, 255, 255, 0.90)"),s.addColorStop(.42,"rgba(218, 224, 232, 0.52)"),s.addColorStop(1,"rgba(200, 208, 218, 0.0)"),t.fillStyle=s,t.fillRect(0,0,128,128);const a=new Us(e);return a.colorSpace=Ot,a}function x_(){const n=new yn;n.name="landmarks_group";const e=new gi(2,2,72,72);e.rotateX(-Math.PI/2);const t=new sn({glslVersion:Jn,vertexShader:m_,fragmentShader:g_,transparent:!0,depthWrite:!0,depthTest:!0,uniforms:{uSecondaryPeak:{value:0},uRidgeAmp:{value:1},uSnowLine:{value:.5},uOpacity:{value:0},uNight:{value:0},uRockColor:{value:new Ie("#36353a")},uSnowColor:{value:new Ie("#eef2f6")},uSkyTop:{value:new Ie("#6d7782")},uSkyHorizon:{value:new Ie("#9ea8b2")},uFogColor:{value:new Ie("#98a2ac")},uSunDir:{value:new O(0,.3,-1).normalize()},uSunColor:{value:new Ie("#ffffff")},uSunIntensity:{value:1.5}}}),i=new yt(e,t);i.name="volcanic_landmark",i.renderOrder=1,i.visible=!1,n.add(i);const r=__(),s=new zo({map:r,color:15265010,transparent:!0,opacity:0,depthWrite:!1}),a=[0,1,2].map(()=>{const c=new fu(s);return c.renderOrder=5,c.visible=!1,n.add(c),c});function o(c,u,h=!1){const d=v_[u.routeId];if(!d||d.length===0){i.visible=!1,a.forEach(M=>{M.visible=!1});return}let f=null,g=1/0;for(const M of d){const E=Math.abs(u.progress-M.progressAt)/M.span;E<1&&E<g&&(g=E,f=M)}if(!f){i.visible=!1,a.forEach(M=>{M.visible=!1});return}const x=(u.progress-f.progressAt)/f.span,m=1-At.smoothstep(Math.abs(x),.55,.98),p=f.posX-x*36;i.visible=m>.01,i.position.set(p,f.posY,f.posZ),i.scale.set(f.radiusX,f.height,f.radiusZ);const _=t.uniforms;_.uSecondaryPeak.value=f.secondaryPeak,_.uRidgeAmp.value=f.ridgeAmp,_.uSnowLine.value=f.snowLine,_.uOpacity.value=m,_.uNight.value=u.night,_.uRockColor.value.set(f.rockColor),_.uSnowColor.value.set(f.snowColor),_.uSkyTop.value.setRGB(u.skyTopLinear[0],u.skyTopLinear[1],u.skyTopLinear[2]),_.uSkyHorizon.value.setRGB(u.skyHorizonLinear[0],u.skyHorizonLinear[1],u.skyHorizonLinear[2]),_.uFogColor.value.setRGB(u.fogColorLinear[0],u.fogColorLinear[1],u.fogColorLinear[2]),_.uSunDir.value.set(u.sunDirection[0],u.sunDirection[1],u.sunDirection[2]).normalize(),_.uSunColor.value.setRGB(u.sunColorLinear[0],u.sunColorLinear[1],u.sunColorLinear[2]),_.uSunIntensity.value=u.sunIntensity;const T=f.plume*m;if(T>.02){const M=h?0:c*.35;s.color.setRGB(.86,.89,.94),s.opacity=T*.56*(1-u.night*.7);for(let E=0;E<a.length;E+=1){const w=(E/a.length+M*.12)%1,v=a[E];v.visible=!0,v.position.set(p+w*18,f.posY+f.height*.86+w*9.5,f.posZ);const b=6.5+w*14.5;v.scale.set(b*1.65,b*.88,1)}}else a.forEach(M=>{M.visible=!1})}function l(){e.dispose(),t.dispose(),r.dispose(),s.dispose()}return{group:n,update:o,dispose:l}}function ju(n=16,e=.135,t=.025,i=.4){const r=[],s=[];for(let o=0;o<=n;o+=1){const l=o/n*Math.PI,c=.5*(1-Math.cos(l)),u=5*e*(.2969*Math.sqrt(Math.max(c,0))-.126*c-.3516*c*c+.2843*c*c*c-.1015*c*c*c*c);let h=0,d=0;if(c<i)h=t/(i*i)*(2*i*c-c*c),d=2*t/(i*i)*(i-c);else{const g=(1-i)*(1-i);h=t/g*(1-2*i+2*i*c-c*c),d=2*t/g*(i-c)}const f=Math.atan(d);r.push([c-u*Math.sin(f),h+u*Math.cos(f)]),s.push([c+u*Math.sin(f),h-u*Math.cos(f)])}const a=[];for(let o=s.length-1;o>=1;o-=1)a.push(s[o]);for(let o=0;o<r.length;o+=1)a.push(r[o]);return a}function S_(){const e=document.createElement("canvas");e.width=128,e.height=128;const t=e.getContext("2d"),i=128*.5,r=t.createRadialGradient(i,i,0,i,i,i);r.addColorStop(0,"rgba(255, 255, 255, 1.0)"),r.addColorStop(.22,"rgba(255, 120, 100, 0.72)"),r.addColorStop(.55,"rgba(255, 52, 42, 0.22)"),r.addColorStop(1,"rgba(255, 40, 32, 0.0)"),t.fillStyle=r,t.fillRect(0,0,128,128);const s=new Us(e);return s.colorSpace=Ot,s}function oi(n,e,t,i,r,s=!1){switch(n.save(),n.translate(t,i),e.emblemType){case"ryanair":{n.fillStyle="#f1c933",n.strokeStyle="#f1c933",n.beginPath(),n.moveTo(-r*.62,r*.68),n.quadraticCurveTo(-r*.56,-r*.25,-r*.12,-r*.72),n.lineTo(r*.08,-r*.72),n.quadraticCurveTo(r*.72,-r*.56,r*.85,-r*.1),n.quadraticCurveTo(r*.42,-r*.26,r*.12,-r*.12),n.quadraticCurveTo(r*.45,r*.18,r*.55,r*.68),n.closePath(),n.fill(),n.strokeStyle=s?"#ffffff":"#073590",n.lineWidth=Math.max(2,r*.085);for(const a of[-.22,-.02,.16])n.beginPath(),n.moveTo(r*a,-r*.22),n.lineTo(r*(a-.12),r*.54),n.stroke();n.fillStyle="#f1c933",n.beginPath(),n.ellipse(r*.36,-r*.42,r*.34,r*.12,-.22,0,Math.PI*2),n.fill();break}case"alitalia":{n.beginPath(),n.moveTo(-r*.82,r*.62),n.lineTo(-r*.06,-r*.68),n.lineTo(r*.28,-r*.68),n.lineTo(r*.86,r*.62),n.lineTo(r*.34,r*.62),n.lineTo(r*.04,-r*.06),n.lineTo(-r*.28,r*.62),n.closePath(),n.fillStyle="#007a3d",n.fill(),n.beginPath(),n.moveTo(-r*.18,r*.62),n.lineTo(r*.05,r*.12),n.lineTo(r*.28,r*.62),n.closePath(),n.fillStyle="#d62828",n.fill(),n.strokeStyle="#ffffff",n.lineWidth=Math.max(3,r*.11),n.beginPath(),n.moveTo(-r*.28,r*.68),n.lineTo(r*.08,-r*.14),n.lineTo(r*.36,r*.68),n.stroke();break}case"ita":{n.transform(1,0,-.22,1,0,0),n.fillStyle="#009246",n.fillRect(-r*.72,-r*.54,r*.44,r*.16),n.fillStyle="#ffffff",n.fillRect(-r*.28,-r*.54,r*.44,r*.16),n.fillStyle="#ce2b37",n.fillRect(r*.16,-r*.54,r*.44,r*.16),n.fillStyle=s?"#00519e":"#ffffff",n.font=`900 ${Math.round(r*.92)}px system-ui, -apple-system, sans-serif`,n.textAlign="center",n.textBaseline="middle",n.fillText("ITA",0,r*.16);break}case"easyjet":{n.fillStyle=s?"#ff6600":"#ffffff",n.font=`900 ${Math.round(r*1.18)}px system-ui, -apple-system, sans-serif`,n.textAlign="center",n.textBaseline="middle",n.fillText("eJ",0,r*.02),n.fillRect(-r*.62,r*.54,r*1.24,Math.max(3,r*.11));break}case"wizz":{n.fillStyle="#c6007e",n.beginPath(),n.roundRect(-r*.85,-r*.48,r*1.7,r*.96,r*.2),n.fill(),n.fillStyle="#ffffff",n.font=`900 italic ${Math.round(r*.62)}px system-ui, -apple-system, sans-serif`,n.textAlign="center",n.textBaseline="middle",n.fillText("WIZZ",0,r*.04);break}case"aeroitalia":{n.lineWidth=Math.max(4,r*.2),n.lineCap="round",n.strokeStyle="#009246",n.beginPath(),n.arc(0,r*.4,r*.72,Math.PI*1.1,Math.PI*1.48),n.stroke(),n.strokeStyle="#ffffff",n.beginPath(),n.arc(0,r*.4,r*.72,Math.PI*1.48,Math.PI*1.64),n.stroke(),n.strokeStyle="#ce2b37",n.beginPath(),n.arc(0,r*.4,r*.72,Math.PI*1.64,Math.PI*1.9),n.stroke(),n.fillStyle=s?"#0d2446":"#ffffff",n.font=`800 ${Math.round(r*.48)}px system-ui, -apple-system, sans-serif`,n.textAlign="center",n.textBaseline="middle",n.fillText("AERO",0,r*.34);break}case"vueling":{n.fillStyle="#ffcc00";const a=[[-.52,-.25,.16],[-.14,-.45,.13],[.28,-.34,.18],[-.36,.24,.14],[.12,.12,.2],[.56,.18,.12]];for(const[o,l,c]of a)n.beginPath(),n.arc(r*o,r*l,r*c,0,Math.PI*2),n.fill();n.fillStyle="#4d4f53",n.font=`800 ${Math.round(r*.42)}px system-ui, -apple-system, sans-serif`,n.textAlign="center",n.fillText("vueling",0,r*.62);break}case"lufthansa":{n.strokeStyle=s?"#05164d":"#ffffff",n.lineWidth=Math.max(3,r*.1),n.beginPath(),n.arc(0,0,r*.74,0,Math.PI*2),n.stroke(),n.fillStyle="#f9b000",n.beginPath(),n.moveTo(-r*.56,r*.08),n.lineTo(r*.56,-r*.22),n.lineTo(r*.12,r*.1),n.lineTo(r*.44,r*.34),n.lineTo(-r*.12,r*.18),n.closePath(),n.fill();break}case"airfrance":{n.fillStyle="#002157",n.fillRect(-r*.64,-r*.55,r*.36,r*1.1),n.fillStyle="#e1000f",n.beginPath(),n.moveTo(-r*.12,r*.55),n.lineTo(r*.28,-r*.55),n.lineTo(r*.72,-r*.55),n.lineTo(r*.28,r*.55),n.closePath(),n.fill();break}case"british":{n.fillStyle="#ce1126",n.beginPath(),n.moveTo(-r*.78,r*.22),n.quadraticCurveTo(0,-r*.56,r*.8,-r*.06),n.quadraticCurveTo(r*.05,-r*.12,-r*.78,r*.52),n.closePath(),n.fill(),n.fillStyle=s?"#075aaa":"#ffffff",n.fillRect(-r*.52,r*.32,r*1.04,r*.12);break}case"klm":{n.fillStyle=s?"#00a1de":"#ffffff",n.beginPath(),n.arc(0,-r*.42,r*.12,0,Math.PI*2),n.fill(),n.fillRect(-r*.05,-r*.32,r*.1,r*.24);for(const a of[-.46,-.18,.18,.46])n.beginPath(),n.arc(r*a,r*.02,r*.15,0,Math.PI*2),n.fill();n.fillRect(-r*.54,r*.26,r*1.08,r*.18);break}case"volotea":{const a=[[-.5,-.4],[0,-.4],[-.25,-.1],[.25,-.1],[-.5,.2],[0,.2]];n.fillStyle="#d81e35";for(const[o,l]of a)n.fillRect(r*o,r*l,r*.34,r*.26);break}case"neos":{n.strokeStyle="#f7b500",n.lineWidth=Math.max(4,r*.24),n.lineCap="round",n.beginPath(),n.moveTo(-r*.72,r*.4),n.quadraticCurveTo(0,-r*.58,r*.72,r*.06),n.stroke();break}}n.restore()}function M_(n){const t=document.createElement("canvas");t.width=512,t.height=512;const i=t.getContext("2d");if(i.fillStyle=n.wingletBg,i.fillRect(0,0,512,512),n.id==="ryanair"){const a=i.createLinearGradient(0,0,0,512);a.addColorStop(0,"#0d47b8"),a.addColorStop(1,"#062c78"),i.fillStyle=a,i.fillRect(0,0,512,512),i.fillStyle="#f1c933",i.fillRect(0,0,512,42),i.fillRect(478,0,34,512),oi(i,n,512*.46,512*.46,138,!1),i.fillStyle="#f1c933",i.font="900 44px system-ui, -apple-system, sans-serif",i.textAlign="center",i.fillText("RYANAIR",512*.46,512*.8)}else if(n.id==="ita"){const a=i.createLinearGradient(0,0,512,512);a.addColorStop(0,"#0062bd"),a.addColorStop(1,"#003e7d"),i.fillStyle=a,i.fillRect(0,0,512,512),i.save(),i.beginPath(),i.moveTo(0,0),i.lineTo(512,0),i.lineTo(512,76),i.lineTo(0,120),i.closePath(),i.clip(),i.fillStyle="#009246",i.fillRect(0,0,512*.36,130),i.fillStyle="#ffffff",i.fillRect(512*.36,0,512*.28,130),i.fillStyle="#ce2b37",i.fillRect(512*.64,0,512*.36,130),i.restore(),oi(i,n,512*.5,512*.58,148,!1)}else if(n.id==="alitalia")i.fillStyle="#f2f5f8",i.fillRect(0,0,512,512),i.fillStyle="#007a3d",i.fillRect(0,464,512,48),i.fillStyle="#d62828",i.fillRect(0,450,512,14),oi(i,n,512*.5,512*.45,165,!0),i.fillStyle="#007a3d",i.font="800 42px system-ui, -apple-system, sans-serif",i.textAlign="center",i.fillText("ALITALIA",512*.5,512*.8);else if(n.id==="easyjet"){const a=i.createLinearGradient(0,0,0,512);a.addColorStop(0,"#ff771a"),a.addColorStop(1,"#e65300"),i.fillStyle=a,i.fillRect(0,0,512,512),oi(i,n,512*.5,512*.48,148,!1),i.fillStyle="#ffffff",i.font="800 46px system-ui, -apple-system, sans-serif",i.textAlign="center",i.fillText("easyJet",512*.5,512*.82)}else if(n.id==="wizz")i.fillStyle="#1d1e6b",i.fillRect(0,0,512,512),i.fillStyle="#c6007e",i.beginPath(),i.moveTo(0,0),i.lineTo(512,0),i.lineTo(512,512*.42),i.lineTo(0,512*.72),i.closePath(),i.fill(),oi(i,n,512*.5,512*.52,130,!1);else if(n.id==="default"){const a=i.createLinearGradient(0,0,0,512);a.addColorStop(0,"#ee3b36"),a.addColorStop(1,"#c7221d"),i.fillStyle=a,i.fillRect(0,0,512,512),i.fillStyle="rgba(255, 255, 255, 0.08)",i.fillRect(512*.62,0,512*.14,512)}else{const a=["#vueling","#airfrance","#volotea"].includes(`#${n.id}`);oi(i,n,512*.5,512*.48,152,a),n.shortMark&&(i.fillStyle=a?"#182230":"#ffffff",i.font="800 40px system-ui, -apple-system, sans-serif",i.textAlign="center",i.fillText(n.shortMark,512*.5,512*.82))}const r=i.createLinearGradient(0,454,0,512);r.addColorStop(0,"rgba(0, 0, 0, 0)"),r.addColorStop(1,"rgba(0, 0, 0, 0.22)"),i.fillStyle=r,i.fillRect(0,454,512,58);const s=new Us(t);return s.colorSpace=Ot,s.anisotropy=4,s}function y_(n=yo("default")){const i=document.createElement("canvas");i.width=512,i.height=512;const r=i.getContext("2d");r.fillStyle="#dde2e7",r.fillRect(0,0,512,512);const s=r.createLinearGradient(0,0,0,512);s.addColorStop(0,"#ccd4dc"),s.addColorStop(.16,"#e2e6eb"),s.addColorStop(.7,"#d4dae1"),s.addColorStop(1,"#c2cbd4"),r.fillStyle=s,r.fillRect(0,0,512,512),r.fillStyle="#9ea8b2",r.fillRect(0,0,512,46),r.fillStyle="#c5ced7",r.fillRect(0,8,512,14),r.strokeStyle="rgba(58, 68, 80, 0.40)",r.lineWidth=2;for(const o of[46,130,260,382,430])r.beginPath(),r.moveTo(0,o),r.lineTo(512,o),r.stroke();r.strokeStyle="rgba(58, 68, 80, 0.25)",r.lineWidth=1.5;for(let o=1;o<10;o+=1){const l=o/10*512;r.beginPath(),r.moveTo(l,46),r.lineTo(l,382),r.stroke()}r.strokeStyle="rgba(42, 50, 60, 0.52)",r.lineWidth=2.5;for(const o of[.22,.48,.72])r.beginPath(),r.moveTo(o*512,382),r.lineTo(o*512,512),r.stroke();if(r.strokeStyle="rgba(72, 82, 94, 0.48)",r.lineWidth=4,r.setLineDash([14,8]),r.beginPath(),r.moveTo(16,196),r.lineTo(512*.76,196),r.stroke(),r.setLineDash([]),r.fillStyle="rgba(202, 54, 46, 0.58)",r.fillRect(512*.14,344,512*.18,6),r.fillRect(512*.4,344,512*.16,6),r.fillStyle="rgba(155, 165, 176, 0.28)",r.fillRect(512*.08,146,512*.12,96),r.fillRect(512*.28,152,512*.16,86),n&&n.id!=="default"){r.save(),n.wingStripe&&(r.fillStyle=n.wingStripe,r.globalAlpha=.88,r.fillRect(512*.14,240,512*.54,26),r.globalAlpha=1),r.translate(512*.4,178),r.scale(1,-1);const o=["ryanair","ita","easyjet","wizz","aeroitalia","lufthansa","british","klm","neos"].includes(n.id);o&&(r.fillStyle=n.wingletBg,r.beginPath(),r.roundRect(-64,-52,128,104,18),r.fill(),r.strokeStyle="rgba(255,255,255,0.65)",r.lineWidth=3,r.stroke()),oi(r,n,0,0,46,!o),r.restore()}const a=new Us(i);return a.colorSpace=Ot,a.anisotropy=4,a}function Or(n){const t=At.lerp(2.75,.88,Math.pow(n,.92)),i=At.lerp(1.18,.76,n),r=-n*1.48,s=-n*6.2,a=Math.pow(n,1.05)*.46,o=At.lerp(.055,-.02,n),l=r+t*.38;return{chord:t,thicknessScale:i,z:s,y:a,twist:o,leadX:l}}function b_(n){const e=ju(18,.14,.026,.4),t=16,i=e.length,r=[],s=[],a=[];for(let c=0;c<=t;c+=1){const u=c/t,h=Or(u),d=Math.cos(h.twist),f=Math.sin(h.twist);for(let g=0;g<i;g+=1){const[x,m]=e[g],p=-x*h.chord,_=m*h.chord*h.thicknessScale,T=p*d-_*f,M=p*f+_*d;r.push(h.leadX+T,h.y+M,h.z),s.push(u,x)}}for(let c=0;c<t;c+=1){const u=c*i,h=(c+1)*i;for(let d=0;d<i-1;d+=1){const f=u+d,g=u+d+1,x=h+d+1,m=h+d;a.push(f,m,g),a.push(g,m,x)}}const o=new Bt;o.setAttribute("position",new ut(r,3)),o.setAttribute("uv",new ut(s,2)),o.setIndex(a),o.computeVertexNormals();const l=new yt(o,n);return l.name="wing_main",l}function E_(n){const e=new yn;e.name="flap_track_fairings";const t=[.22,.44,.66],i=new Ho(.068,.62,6,10);i.rotateZ(Math.PI/2);for(let r=0;r<t.length;r+=1){const s=t[r],a=Or(s),o=At.lerp(1.05,.64,r/(t.length-1)),l=new yt(i,n);l.scale.set(o*1.15,o*.82,o*.78),l.position.set(a.leadX-a.chord*.78,a.y-.14*o,a.z),e.add(l)}return e}function T_(n){const e=new yn;e.name="engine_assembly";const t=Or(.32),i=[new se(.01,-.84),new se(.16,-.71),new se(.27,-.52),new se(.36,-.3),new se(.41,-.02),new se(.43,.25),new se(.42,.5),new se(.38,.69),new se(.34,.73),new se(.31,.65),new se(.31,.42)],r=new qo(i,28);r.rotateZ(-Math.PI/2);const s=new yt(r,n.nacelle);e.add(s);const a=new Yo(.355,.042,12,28);a.rotateY(Math.PI/2);const o=new yt(a,n.metal);o.position.x=.68,e.add(o);const l=new Tr(.32,.32,.08,24);l.rotateZ(Math.PI/2);const c=new yt(l,n.darkMetal);c.position.x=.45,e.add(c);const u=new Go(.1,.24,16);u.rotateZ(-Math.PI/2);const h=new yt(u,n.metal);h.position.x=.57,e.add(h);const d=new Tr(.21,.27,.3,20);d.rotateZ(Math.PI/2);const f=new yt(d,n.darkMetal);f.position.x=-.65,e.add(f);const g=new Mu;g.moveTo(-.56,.02),g.lineTo(.24,.04),g.lineTo(.1,.28),g.lineTo(-.5,.28),g.closePath();const x=new Xo(g,{depth:.12,bevelEnabled:!0,bevelThickness:.022,bevelSize:.02,bevelSegments:2});x.translate(0,0,-.06);const m=new yt(x,n.fairing);return m.position.set(0,.3,0),e.add(m),e.position.set(t.leadX-.12,t.y-.58,t.z),e}function w_(n){const e=Or(1),t=e.chord*.94,i=ju(12,.09,.012,.42),r=10,s=i.length,a=[],o=[],l=[];for(let h=0;h<=r;h+=1){const d=h/r,f=Math.sin(d*Math.PI*.5)*.34,g=Math.pow(d,1.18)*1.12,x=-Math.pow(d,1.12)*.58,m=At.lerp(t,t*.34,Math.pow(d,.95)),p=At.lerp(1,.65,d),_=At.lerp(.18,1.32,Math.pow(d,.72)),T=Math.cos(_),M=Math.sin(_);for(let E=0;E<s;E+=1){const[w,v]=i[E],b=x-w*m,N=v*m*p,R=e.leadX+b,C=e.y+g+N*T,L=e.z-f+N*M;a.push(R,C,L),o.push(1-w,d)}}for(let h=0;h<r;h+=1){const d=h*s,f=(h+1)*s;for(let g=0;g<s-1;g+=1){const x=d+g,m=d+g+1,p=f+g+1,_=f+g;l.push(x,_,m),l.push(m,_,p)}}const c=new Bt;c.setAttribute("position",new ut(a,3)),c.setAttribute("uv",new ut(o,2)),c.setIndex(l),c.computeVertexNormals();const u=new yt(c,n);return u.name="winglet_red",u}function A_(){const n=new lu,e=new Kl(16773334,2.1);e.position.set(6,5,2),n.add(e);const t=new wh(12111846,6451325,.95);n.add(t);const i=new Kl(14279662,.72);i.position.set(-5,3,4),n.add(i);const r=new Map;let s="default";function a(C){const L=yo(C);return r.has(L.id)||r.set(L.id,{livery:L,wingTex:y_(L),wingletTex:M_(L)}),r.get(L.id)}const o=a("default"),l=S_(),c={wing:new Pi({map:o.wingTex,roughness:.46,metalness:.16}),fairing:new Pi({color:13357785,roughness:.5,metalness:.14}),nacelle:new Pi({color:new Ie(o.livery.nacelleColor),roughness:.42,metalness:.2}),metal:new Pi({color:12897492,roughness:.28,metalness:.76}),darkMetal:new Pi({color:2765372,roughness:.55,metalness:.62}),wingletRed:new Pi({color:16777215,map:o.wingletTex,emissive:new Ie(o.livery.wingletEmissive),emissiveIntensity:.62,roughness:.36,metalness:.08}),navRed:new po({color:16726832}),strobe:new po({color:16775408})};function u(C){const L=yo(C).id;if(L===s)return;s=L;const U=a(L);c.wing.map=U.wingTex,c.wing.needsUpdate=!0,c.wingletRed.map=U.wingletTex,c.wingletRed.emissive.set(U.livery.wingletEmissive),c.wingletRed.needsUpdate=!0,c.nacelle.color.set(U.livery.nacelleColor)}const h=new yn;h.name="wing_root";const d=new yn;d.name="wing_flex_pivot",h.add(d);const f=b_(c.wing),g=E_(c.fairing),x=T_(c),m=w_(c.wingletRed);d.add(f,g,x,m);const p=Or(1),_=new Rr(.052,10,10),T=new yt(_,c.navRed);T.position.set(p.leadX+.04,p.y+.05,p.z-.05),d.add(T);const M=new Rr(.068,10,10),E=new yt(M,c.strobe);E.position.set(p.leadX-.04,p.y+.06,p.z-.08),E.visible=!1,d.add(E);const w=new zo({map:l,color:16730682,transparent:!0,opacity:.45,blending:wa,depthWrite:!1}),v=new fu(w);v.position.copy(T.position),v.scale.setScalar(.36),d.add(v),h.position.set(-1.55,-.78,-2.55),h.rotation.set(.02,-.56,.03),n.add(h);const b=0;function N(C,L,U=!1){e.color.copy(L.sunColor),e.intensity=L.sunIntensity,L.sunDirection&&e.position.copy(L.sunDirection).multiplyScalar(12),t.color.copy(L.skyTop).lerp(L.skyHorizon,.45),t.groundColor.copy(L.groundBounce),t.intensity=L.ambient,i.color.copy(L.skyHorizon).lerp(L.sunColor,.25),i.intensity=At.lerp(.85,.35,L.night),c.wingletRed.emissiveIntensity=At.lerp(.68,.28,L.night),U||L.altitudeM<50?(d.rotation.x=b,d.position.y=0):(d.rotation.x=b+Math.sin(C*2.1)*.0022,d.position.y=Math.sin(C*1.45+.7)*.004);const P=C%1.65,z=!U&&(P>0&&P<.07||P>.16&&P<.22),W=At.lerp(.32,1,L.night),B=U?.65:.6+.4*Math.sin(C*3.8);E.visible=z&&L.night>.15,w.opacity=W*(.3+.38*B),v.scale.setScalar(At.lerp(.28,.68,L.night)*(z?1.35:1))}function R(){for(const C of r.values())C.wingTex.dispose(),C.wingletTex.dispose();r.clear(),l.dispose(),d.traverse(C=>{C.isMesh&&C.geometry&&C.geometry.dispose()}),Object.values(c).forEach(C=>C.dispose()),w.dispose()}return{scene:n,wingRoot:h,setLivery:u,update:N,dispose:R}}const C_=new Zo(-1,1,1,-1,0,1);class R_ extends Bt{constructor(){super(),this.setAttribute("position",new ut([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ut([0,2,0,0,2,0],2))}}const L_=new R_;class Cc{constructor(e){this._mesh=new yt(L_,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,C_)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}const Rc=`out vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,P_=`uniform sampler2D tLowRes;
uniform sampler2D tPalette;
uniform int uPaletteCount;
uniform float uPaletteBlend;

in vec2 vUv;
out vec4 outColor;

// Matrice Bayer 4x4 e criteri da SKILL pixelcore/assets/engine/paint/dither.js
float bayer4Threshold(ivec2 px) {
  int x = px.x & 3;
  int y = px.y & 3;
  int idx = y * 4 + x;
  int m = 0;
  if (idx == 0) m = 0;
  else if (idx == 1) m = 8;
  else if (idx == 2) m = 2;
  else if (idx == 3) m = 10;
  else if (idx == 4) m = 12;
  else if (idx == 5) m = 4;
  else if (idx == 6) m = 14;
  else if (idx == 7) m = 6;
  else if (idx == 8) m = 3;
  else if (idx == 9) m = 11;
  else if (idx == 10) m = 1;
  else if (idx == 11) m = 9;
  else if (idx == 12) m = 15;
  else if (idx == 13) m = 7;
  else if (idx == 14) m = 13;
  else m = 5;
  return (float(m) + 0.5) / 16.0;
}

// Conversione esatta lineare -> sRGB da glsl-studies showcases/color/fn-230-linearToSrgb.glsl (MIT)
vec3 linearToSrgb(vec3 c) {
  c = max(c, vec3(0.0));
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}

// Tone mapping morbido per preservare tramonto, aurora e winglet rosso senza bruciare le nuvole
vec3 softTonemap(vec3 c) {
  c = max(c, vec3(0.0));
  return c / (vec3(1.0) + max(c - vec3(0.72), vec3(0.0)) * 0.55);
}

// Distanza percettiva redmean in sRGB
float colorDistSq(vec3 a, vec3 b) {
  vec3 d = a - b;
  float rMean = 0.5 * (a.r + b.r);
  return (2.0 + rMean) * d.r * d.r + 4.0 * d.g * d.g + (3.0 - rMean) * d.b * d.b;
}

vec3 quantizeRow(vec3 srgb, int row, float threshold) {
  float d0 = 1e9;
  float d1 = 1e9;
  vec3 c0 = vec3(0.0);
  vec3 c1 = vec3(0.0);

  for (int i = 0; i < 16; i++) {
    if (i >= uPaletteCount) break;
    vec3 pal = texelFetch(tPalette, ivec2(i, row), 0).rgb;
    float d = colorDistSq(srgb, pal);
    if (d < d0) {
      d1 = d0;
      c1 = c0;
      d0 = d;
      c0 = pal;
    } else if (d < d1) {
      d1 = d;
      c1 = pal;
    }
  }

  float dist0 = sqrt(max(d0, 0.0));
  float dist1 = sqrt(max(d1, 0.0));
  float ratio = dist0 / max(dist0 + dist1, 1e-5);

  // Banda Bayer 4x4 morbida lungo i gradienti senza puntinatura rumorosa sulle zone piatte
  float u = clamp((ratio - 0.04) / 0.44, 0.0, 1.0);
  return u > threshold ? c1 : c0;
}

void main() {
  ivec2 px = ivec2(floor(gl_FragCoord.xy));
  float threshold = bayer4Threshold(px);

  vec3 lin = texture(tLowRes, vUv).rgb;
  vec3 srgb = clamp(linearToSrgb(softTonemap(lin)), 0.0, 1.0);

  vec3 result;
  if (uPaletteBlend <= 0.001) {
    result = quantizeRow(srgb, 0, threshold);
  } else if (uPaletteBlend >= 0.999) {
    result = quantizeRow(srgb, 1, threshold);
  } else {
    vec3 colA = quantizeRow(srgb, 0, threshold);
    vec3 colB = quantizeRow(srgb, 1, threshold);
    float fadeThresh = bayer4Threshold(px + ivec2(2, 1));
    result = uPaletteBlend > fadeThresh ? colB : colA;
  }

  outColor = vec4(result, 1.0);
}
`,D_=`uniform sampler2D tScene;
uniform vec2 uResolution;
uniform float uPixelRatio;
uniform vec2 uWindowCenter;
uniform vec2 uWindowHalfSize;
uniform float uWindowRadius;
uniform vec3 uUiBg;
uniform vec3 uSunColor;
uniform float uNight;
uniform float uSceneIsLinear;
uniform float uRain;
uniform float uRainShear;
uniform float uTime;

in vec2 vUv;
out vec4 outColor;

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

vec3 linearToSrgb(vec3 c) {
  c = max(c, vec3(0.0));
  vec3 lo = c * 12.92;
  vec3 hi = 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055;
  return mix(lo, hi, step(vec3(0.0031308), c));
}

vec3 srgbToLinear(vec3 c) {
  c = clamp(c, vec3(0.0), vec3(1.0));
  vec3 lo = c / 12.92;
  vec3 hi = pow((c + 0.055) / 1.055, vec3(2.4));
  return mix(lo, hi, step(vec3(0.04045), c));
}

// Pioggia rifrangente sul vetro (senza polvere/sedimenti) adattata da
// glsl-studies wear/lib/09_rain_cleaned_tracks_through_dust.glsl (MIT)
float rHash(vec2 p) {
  uvec2 cell = uvec2(ivec2(floor(p)));
  uint h = (cell.x + 731u) * 15485863u ^ (cell.y + 1871u) * 32452843u;
  h = (h ^ (h >> 13u)) * 49979687u;
  h = (h ^ (h >> 16u)) * 67867967u;
  return float((h ^ (h >> 11u)) >> 8u) / 16777216.0;
}

float rNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(rHash(i), rHash(i + vec2(1.0, 0.0)), f.x),
    mix(rHash(i + vec2(0.0, 1.0)), rHash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float rPath(float y, float seed) {
  return 0.08 * (rNoise(vec2(y * 2.5, seed)) - 0.5)
       + 0.03 * (rNoise(vec2(y * 6.0, seed + 4.0)) - 0.5);
}

void main() {
  // Coordinate CSS con origine in basso a sinistra
  vec2 pCss = gl_FragCoord.xy / max(uPixelRatio, 0.001);
  vec2 rel = pCss - uWindowCenter;
  float d = sdRoundedBox(rel, uWindowHalfSize, uWindowRadius);

  // Gradiente normale SDF per smusso e ombre della cornice
  float eps = 1.0;
  float dx = sdRoundedBox(rel + vec2(eps, 0.0), uWindowHalfSize, uWindowRadius)
           - sdRoundedBox(rel - vec2(eps, 0.0), uWindowHalfSize, uWindowRadius);
  float dy = sdRoundedBox(rel + vec2(0.0, eps), uWindowHalfSize, uWindowRadius)
           - sdRoundedBox(rel - vec2(0.0, eps), uWindowHalfSize, uWindowRadius);
  vec2 nrm = normalize(vec2(dx, dy) + vec2(1e-5, 0.0));

  vec2 keyDir = normalize(vec2(-0.55, 0.83));
  float nDotL = dot(nrm, keyDir);

  // 1) Scena dentro il vetro + pioggia rifrangente (saltata a costo zero quando uRain == 0)
  vec2 glassUv = clamp((rel + uWindowHalfSize) / max(2.0 * uWindowHalfSize, vec2(1.0)), 0.0, 1.0);
  float dropDark = 0.0;
  float dropSpec = 0.0;
  float dropRim = 0.0;
  float wakeAmt = 0.0;

  if (uRain > 0.005 && d < 0.0) {
    float halfH = max(uWindowHalfSize.y, 1.0);
    vec2 rp = rel / halfH;
    // Inclinazione leggera delle scie all'indietro durante il decollo
    rp.x += rp.y * uRainShear;

    float bestD = 10.0;
    vec2 bestQ = vec2(0.0);
    float bestRad = 0.0;
    float wake = 0.0;

    // a) Gocce statiche ("spray") su 2 scale
    for (int layer = 0; layer < 2; layer++) {
      float scale = layer == 0 ? 7.5 : 15.0;
      float seed = layer == 0 ? 3.0 : 28.0;
      vec2 id = floor(rp * scale) + seed;
      float keep = rHash(id + 3.0);
      if (keep > mix(0.92, 0.42, clamp(uRain, 0.0, 1.0))) {
        float rr = 0.065 + 0.14 * pow(rHash(id), 2.1);
        vec2 jitter = (0.78 - 2.0 * rr) * (vec2(rHash(id + 8.0), rHash(id + 12.0)) - 0.5);
        vec2 f = fract(rp * scale) - 0.5 + jitter;
        vec2 q = f / vec2(rr, rr * (1.0 + 0.34 * rr));
        float lq = length(q);
        if (lq < 1.0 && lq < bestD) {
          bestD = lq;
          bestQ = q;
          bestRad = rr / scale;
        }
      }
    }

    // b) Gocce che scendono a scatti ("run") con scia umida
    float phase = uTime * 0.19;
    const float TAU = 6.2831853;
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float x0 = -0.82 + fi * 0.33 + (rHash(vec2(fi, 5.0)) - 0.5) * 0.18;
      float seed = 11.0 + fi * 13.7;
      float offset = rHash(vec2(fi, 9.0));
      float speed = 0.72 + rHash(vec2(fi, 14.0)) * 0.55;
      float t = fract(phase * speed + offset);
      // Discesa a scatti naturali
      float headY = 1.25 - 2.5 * (t - 0.055 * sin(TAU * 2.0 * t) / 2.0 - 0.015 * sin(TAU * 4.0 * t));
      float w = 0.036 + rHash(vec2(fi, 21.0)) * 0.022;
      float cx = x0 + rPath(rp.y, seed);
      float hx = x0 + rPath(headY, seed);

      float dyH = (rp.y - headY) / w;
      float dxH = (rp.x - hx) / w;
      float tailStretch = 1.45 - 0.25 * cos(TAU * 2.0 * t);
      vec2 q = vec2(dxH * (1.0 + 0.18 * clamp(dyH, -0.5, 1.4)), dyH / tailStretch);
      float lq = length(q);
      if (lq < 1.0 && lq < bestD) {
        bestD = lq;
        bestQ = q;
        bestRad = w;
      }

      // Scia bagnata dietro la testa della goccia
      float age = mod(rp.y - headY, 2.5);
      if (age > 0.0 && age < 1.45) {
        float film = exp(-age * 2.7) * smoothstep(0.0, 0.05, age);
        float ribbon = (rp.x - cx) / (0.34 * w + 0.004);
        wake = max(wake, film * exp(-ribbon * ribbon));
      }
    }

    if (bestD < 1.0) {
      float r = bestD;
      float z = sqrt(max(0.001, 1.0 - r * r));
      // Sposta le UV secondo la normale sferica della lente, clampato STRETTAMENTE dentro il vetro
      vec2 refrOffset = -bestQ * (0.042 + 0.03 * (1.0 - z)) * (0.55 + 0.45 * smoothstep(0.02, 0.055, bestRad));
      vec2 refrUv = glassUv + refrOffset * clamp(uRain, 0.0, 1.0);
      glassUv = clamp(refrUv, vec2(0.002), vec2(0.998));

      float rainFade = clamp(uRain, 0.0, 1.0);
      dropDark = smoothstep(0.76, 0.99, r) * 0.26 * rainFade;
      vec2 specPos = vec2(-0.34, 0.44);
      dropSpec = exp(-dot((bestQ - specPos) * vec2(3.6, 4.8), (bestQ - specPos) * vec2(3.6, 4.8))) * 0.55 * rainFade;
      dropRim = exp(-pow((r - 0.85) / 0.09, 2.0)) * max(0.0, -bestQ.y) * 0.24 * rainFade;
    }

    wakeAmt = wake * clamp(uRain, 0.0, 1.0) * 0.14;
  }

  vec3 sceneCol = texture(tScene, glassUv).rgb;
  if (uSceneIsLinear < 0.5) {
    sceneCol = srgbToLinear(sceneCol);
  } else {
    sceneCol = max(sceneCol, vec3(0.0));
    sceneCol = sceneCol / (vec3(1.0) + max(sceneCol - vec3(0.72), vec3(0.0)) * 0.55);
  }

  // Applica riflessi e bordi scuri delle gocce / scie
  if (uRain > 0.005 && d < 0.0) {
    sceneCol *= 1.0 - dropDark;
    vec3 dropTint = mix(vec3(0.72, 0.82, 0.90), uSunColor, 0.25) * (1.0 - uNight * 0.55);
    sceneCol += dropTint * (dropRim + wakeAmt * 0.45) + vec3(0.95, 0.97, 1.0) * dropSpec * (1.0 - uNight * 0.45);
  }

  // Doppio vetro: leggero incasso interno più profondo sul lato alto-sinistra
  float innerRim = smoothstep(-22.0, 0.0, d);
  float topLeftDepth = smoothstep(-34.0, 0.0, d) * clamp(nDotL * 0.65 + 0.35, 0.0, 1.0);
  vec3 innerShadowTint = mix(vec3(0.14, 0.18, 0.24), uUiBg * 0.4, 0.32);
  sceneCol = mix(sceneCol, innerShadowTint, innerRim * 0.20 + topLeftDepth * 0.09);

  // Accenno di riflesso curvo del doppio vetro
  float sheenBand = smoothstep(0.56, 0.96, glassUv.y * 0.82 - glassUv.x * 0.22 + 0.16);
  float edgeSheen = smoothstep(-48.0, -4.0, d) * (1.0 - smoothstep(-4.0, 0.0, d));
  vec3 glassSheen = mix(vec3(0.75, 0.84, 0.95), uSunColor, 0.28);
  sceneCol += glassSheen * (sheenBand * 0.022 + edgeSheen * 0.032) * (1.0 - uNight * 0.65);

  // Foro di sfiato (breather hole) in basso al centro del vetro interno
  vec2 holePos = vec2(0.0, -uWindowHalfSize.y + 22.0);
  float holeDist = length(rel - holePos);
  float holeRing = smoothstep(5.4, 4.1, holeDist) * smoothstep(2.4, 3.2, holeDist);
  float holeCore = 1.0 - smoothstep(2.1, 2.8, holeDist);
  float holeSpec = 1.0 - smoothstep(0.6, 1.5, length(rel - (holePos + vec2(-1.1, 1.2))));
  sceneCol = mix(sceneCol, mix(vec3(0.58, 0.64, 0.70), uSunColor, 0.22), holeRing * 0.32);
  sceneCol = mix(sceneCol, mix(vec3(0.07, 0.09, 0.11), uUiBg * 0.2, 0.35), holeCore * 0.55);
  sceneCol += vec3(0.65, 0.72, 0.80) * holeSpec * 0.22 * (1.0 - uNight * 0.6);

  // Micro-canalina laterale per la tendina
  float sideRail = smoothstep(-7.5, -3.5, d) * smoothstep(0.45, 0.85, abs(nrm.x));
  sceneCol *= 1.0 - sideRail * 0.14;

  // 2) Guarnizione scura interna (0..5 px) — mai nero puro
  vec3 gasketBase = mix(vec3(0.055, 0.068, 0.085), uUiBg * 0.22, 0.38);
  float gasketProfile = smoothstep(0.0, 2.2, d) * (1.0 - smoothstep(3.2, 5.2, d));
  vec3 gasketCol = gasketBase * (0.85 + 0.35 * gasketProfile + 0.16 * max(nDotL, 0.0));
  gasketCol += uSunColor * 0.04 * (1.0 - uNight) * smoothstep(2.0, 0.0, d);

  // 3) Cornice spessa smussata (5..32 px)
  float frameWidth = 27.0;
  float ft = clamp((d - 5.0) / frameWidth, 0.0, 1.0);
  float bevelCurve = sin(ft * 3.14159265);
  float outerLip = smoothstep(0.76, 0.98, ft);
  float innerWall = 1.0 - smoothstep(0.0, 0.22, ft);

  vec3 frameTone = mix(uUiBg, vec3(0.84, 0.82, 0.78), 0.38);
  frameTone = mix(frameTone, uUiBg * 0.92 + vec3(0.06, 0.08, 0.12), uNight * 0.55);

  float frameShade = 0.76
    + 0.22 * bevelCurve
    + 0.14 * nDotL * (0.55 + 0.45 * bevelCurve)
    - 0.18 * innerWall
    - 0.09 * outerLip;

  float bounceMask = innerWall * clamp(-nDotL * 0.6 + 0.5, 0.0, 1.0);
  vec3 frameCol = frameTone * max(frameShade, 0.35) + uSunColor * bounceMask * 0.09 * (1.0 - uNight * 0.7);

  float seamDist = abs(d - 11.5);
  float seam = 1.0 - smoothstep(0.35, 1.35, seamDist);
  frameCol *= 1.0 - seam * 0.16;

  float sill = smoothstep(0.68, 0.98, -nrm.y) * smoothstep(6.0, 18.0, d) * (1.0 - smoothstep(22.0, 31.0, d));
  frameCol += mix(vec3(0.08, 0.09, 0.10), uSunColor * 0.08, 0.35) * sill * (1.0 - uNight * 0.7);

  // 4) Parete della cabina (d >= 32 px) coordinata con --ui-bg
  vec3 wallCol = uUiBg;
  float dropShadow = (1.0 - smoothstep(31.0, 56.0, d)) * smoothstep(30.0, 32.5, d);
  float dropBias = 0.58 + 0.42 * clamp(-nDotL, -0.2, 1.0);
  wallCol *= 1.0 - dropShadow * 0.14 * dropBias * (1.0 - uNight * 0.25);

  float ringFade = 1.0 - smoothstep(46.0, 210.0, d);
  float bottomGuard = smoothstep(0.08, 0.36, gl_FragCoord.y / max(uResolution.y, 1.0));
  float ringAmp = mix(0.065, 0.045, uNight) * (0.35 + 0.65 * bottomGuard);

  float r1 = d - 54.0;
  float r2 = d - 88.0;
  float r3 = d - 128.0;
  float g1 = (1.0 - smoothstep(0.5, 1.6, abs(r1))) - 0.65 * (1.0 - smoothstep(0.5, 1.6, abs(r1 - 1.5)));
  float g2 = (1.0 - smoothstep(0.5, 1.6, abs(r2))) - 0.65 * (1.0 - smoothstep(0.5, 1.6, abs(r2 - 1.5)));
  float g3 = (1.0 - smoothstep(0.5, 1.6, abs(r3))) - 0.65 * (1.0 - smoothstep(0.5, 1.6, abs(r3 - 1.5)));
  float rings = g1 + g2 * 0.72 + g3 * 0.45;
  wallCol *= 1.0 - rings * ringAmp * (0.35 + 0.65 * ringFade);

  float aa = max(1.0 / max(uPixelRatio, 1.0), 0.75);
  vec3 col = sceneCol;
  col = mix(col, gasketCol, smoothstep(-aa * 0.5, aa * 0.8, d));
  col = mix(col, frameCol, smoothstep(5.0 - aa, 5.0 + aa, d));
  col = mix(col, wallCol, smoothstep(32.0 - aa, 32.0 + aa, d));

  outColor = vec4(linearToSrgb(col), 1.0);
}
`,ps=(n,e,t)=>Math.min(t,Math.max(e,n)),N_=32,li=16;function Lc(n,e,t){const i=e*li*4,r=Math.min(t.length,li);for(let s=0;s<li;s+=1){const o=(t[Math.min(s,Math.max(0,r-1))]||"#000000").replace("#",""),l=Number.parseInt(o,16),c=i+s*4;n[c]=l>>16&255,n[c+1]=l>>8&255,n[c+2]=l&255,n[c+3]=255}}function Pc(n,e){const t=n<e,r=n<768?24:N_,s=t?ps(e*.28,175,240):ps(e*.235,148,195),a=t?ps(e*.048,22,44):ps(e*.032,12,30),o=Math.max(180,e-s-a),l=Math.min(o-r*1.05,e*(t?.56:.65)),c=n*(t?.86:.78)-r*2,u=t?.8:1.18;let h=Math.max(120,l),d=h*u;d>c&&(d=Math.max(120,c),h=d/u);const f=Math.min(d,h)*.23,g=(n-d)*.5,x=a+(o-h)*.5,m=g+d*.5,p=x+h*.5,_=e-p,T=document.documentElement.style;return T.setProperty("--win-x",`${g.toFixed(1)}px`),T.setProperty("--win-y",`${x.toFixed(1)}px`),T.setProperty("--win-w",`${d.toFixed(1)}px`),T.setProperty("--win-h",`${h.toFixed(1)}px`),T.setProperty("--win-r",`${f.toFixed(1)}px`),{left:g,top:x,width:d,height:h,radius:f,centerX:m,centerYBottom:_,aspect:d/h,outerHeight:h+r*2,outerRatioH:(h+r*2)/Math.max(1,e)}}function I_(n){const e=new rn(1,1,{type:ln,minFilter:Mt,magFilter:Mt,generateMipmaps:!1,depthBuffer:!0,stencilBuffer:!1}),t=new rn(1,1,{type:Jt,minFilter:Mt,magFilter:Mt,generateMipmaps:!1,depthBuffer:!1,stencilBuffer:!1}),i=new rn(1,1,{type:ln,minFilter:qt,magFilter:qt,generateMipmaps:!1,depthBuffer:!0,stencilBuffer:!1}),r=new Uint8Array(li*2*4),s=new hu(r,li,2,pn,Jt);s.minFilter=Mt,s.magFilter=Mt,s.generateMipmaps=!1,s.colorSpace=Nn,s.needsUpdate=!0;let a=null,o=null;const l=new sn({glslVersion:Jn,vertexShader:Rc,fragmentShader:P_,depthTest:!1,depthWrite:!1,uniforms:{tLowRes:{value:e.texture},tPalette:{value:s},uPaletteCount:{value:li},uPaletteBlend:{value:0}}}),c=new Cc(l),u=new sn({glslVersion:Jn,vertexShader:Rc,fragmentShader:D_,depthTest:!1,depthWrite:!1,uniforms:{tScene:{value:t.texture},uResolution:{value:new se(1,1)},uPixelRatio:{value:1},uWindowCenter:{value:new se(.5,.5)},uWindowHalfSize:{value:new se(.5,.5)},uWindowRadius:{value:24},uUiBg:{value:new Ie("#8a949e")},uSunColor:{value:new Ie("#fff3d4")},uNight:{value:0},uSceneIsLinear:{value:0},uRain:{value:0},uRainShear:{value:0},uTime:{value:0}}}),h=new Cc(u);let d=Pc(window.innerWidth,window.innerHeight);function f(p,_,T){d=Pc(p,_);const M=p<768,E=M?220:320,w=Math.max(2,Math.round(E*d.aspect));e.setSize(w,E),t.setSize(w,E);const v=Math.round(d.height*T),b=Math.max(2,M?Math.min(v,540):v),N=Math.max(2,Math.round(b*d.aspect));i.setSize(N,b);const R=u.uniforms;return R.uResolution.value.set(Math.round(p*T),Math.round(_*T)),R.uPixelRatio.value=T,R.uWindowCenter.value.set(d.centerX,d.centerYBottom),R.uWindowHalfSize.value.set(d.width*.5,d.height*.5),R.uWindowRadius.value=d.radius,d}function g(p,_,T,M){n.setRenderTarget(p),n.autoClear=!0,n.render(_,M),n.autoClear=!1,n.clearDepth(),n.render(T,M),n.autoClear=!0}function x(p,_,T,M,E){(E?.ditherEnabled??!0)&&E?.paletteFrom&&E?.paletteTo?((E.paletteFrom!==a||E.paletteTo!==o)&&(Lc(r,0,E.paletteFrom),Lc(r,1,E.paletteTo),s.needsUpdate=!0,a=E.paletteFrom,o=E.paletteTo),g(e,p,_,T),l.uniforms.uPaletteCount.value=Math.min(E.paletteFrom.length,E.paletteTo.length,li),l.uniforms.uPaletteBlend.value=E.paletteBlend??0,n.setRenderTarget(t),c.render(n),u.uniforms.tScene.value=t.texture,u.uniforms.uSceneIsLinear.value=0):(g(i,p,_,T),u.uniforms.tScene.value=i.texture,u.uniforms.uSceneIsLinear.value=1),n.setRenderTarget(null);const v=u.uniforms;v.uUiBg.value.copy(M.uiBg),v.uSunColor.value.copy(M.sunColor),v.uNight.value=M.night,v.uRain.value=E?.rain??0,v.uRainShear.value=E?.rainShear??0,v.uTime.value=E?.time??0,h.render(n)}function m(){e.dispose(),t.dispose(),i.dispose(),s.dispose(),l.dispose(),c.dispose(),u.dispose(),h.dispose()}return{resize:f,render:x,dispose:m,getLayout:()=>d}}const ms=n=>Math.min(1,Math.max(0,n)),F_=`
<svg class="scrubber-plane-svg" viewBox="0 0 28 24" width="26" height="22" aria-hidden="true" focusable="false">
  <path
    d="M25.5 12c0 .9-1.1 1.6-2.9 1.7l-5.7.2-5.4 8.2c-.3.5-.9.8-1.5.8H8.3c-.5 0-.8-.5-.6-1l3-8-4.7-.1-2.5 3.1c-.2.3-.6.5-1 .5H1.4c-.4 0-.7-.4-.5-.8L2.5 12 .9 7.4c-.2-.4.1-.8.5-.8h1.1c.4 0 .8.2 1 .5L6 10.2l4.7-.1-3-8c-.2-.5.1-1 .6-1h1.7c.6 0 1.2.3 1.5.8l5.4 8.2 5.7.2c1.8.1 2.9.8 2.9 1.7z"
    fill="currentColor"
  />
</svg>
`;function U_(n,{onChange:e}){const t=document.createElement("div");t.className="scrubber";const i=document.createElement("div");i.className="scrubber-track",i.setAttribute("role","slider"),i.setAttribute("tabindex","0"),i.setAttribute("aria-label","Avanzamento del volo"),i.setAttribute("aria-valuemin","0"),i.setAttribute("aria-valuemax","100"),i.setAttribute("aria-valuenow","0");const r=document.createElement("div");r.className="scrubber-line-remaining";const s=document.createElement("div");s.className="scrubber-line-elapsed";const a=document.createElement("span");a.className="scrubber-dot scrubber-dot-start";const o=document.createElement("span");o.className="scrubber-dot scrubber-dot-end";const l=document.createElement("div");l.className="scrubber-thumb",l.innerHTML=F_;const c=document.createElement("div");c.className="scrubber-region",i.append(r,s,a,o,l,c),t.appendChild(i),n.appendChild(t);let u=0,h="",d=0,f=0,g=!1,x=null,m=0;function p(){d=Math.max(1,i.getBoundingClientRect().width),f=c.getBoundingClientRect().width}function _(){d<=1&&p();const C=u*d;s.style.transform=`scaleX(${u.toFixed(5)})`,l.style.transform=`translate3d(${C.toFixed(2)}px, -50%, 0)`;const L=f*.5,U=Math.min(d*.5,L),P=Math.max(d*.5,d-L),z=Math.min(P,Math.max(U,C));c.style.transform=`translate3d(${(z-L).toFixed(2)}px, 0, 0)`}function T(C,L){const U=ms(C),P=L!==h;u=U,P&&(h=L,c.textContent=L,f=c.getBoundingClientRect().width);const z=Math.round(U*100);i.setAttribute("aria-valuenow",String(z)),i.setAttribute("aria-valuetext",`${z}%, ${L}`),_()}function M(C,L=0){const U=i.getBoundingClientRect(),P=Math.max(1,U.width);return ms((C-L-U.left)/P)}function E(C){if(C.button!==0&&C.pointerType==="mouse")return;C.preventDefault(),i.focus({preventScroll:!0}),p();const L=l.getBoundingClientRect();if(C.target===l||l.contains(C.target)||C.clientX>=L.left-8&&C.clientX<=L.right+8){const P=L.left+L.width*.5;m=C.clientX-P}else{m=0;const P=M(C.clientX,0);e(P)}g=!0,x=C.pointerId,l.dataset.dragging="true",i.dataset.dragging="true";try{i.setPointerCapture(C.pointerId)}catch{}}function w(C){if(!g||C.pointerId!==x)return;const L=M(C.clientX,m);e(L)}function v(C){if(!(!g||C.pointerId!==x)){g=!1,x=null,m=0,delete l.dataset.dragging,delete i.dataset.dragging;try{i.hasPointerCapture(C.pointerId)&&i.releasePointerCapture(C.pointerId)}catch{}}}function b(C){const L=C.shiftKey?.05:.01;let U=null;C.key==="ArrowLeft"||C.key==="ArrowDown"?U=ms(u-L):C.key==="ArrowRight"||C.key==="ArrowUp"?U=ms(u+L):C.key==="Home"?U=0:C.key==="End"&&(U=1),U!==null&&(C.preventDefault(),e(U))}i.addEventListener("pointerdown",E),i.addEventListener("pointermove",w),i.addEventListener("pointerup",v),i.addEventListener("pointercancel",v),i.addEventListener("keydown",b);const N=typeof ResizeObserver<"u"?new ResizeObserver(()=>{p(),_()}):null;N&&N.observe(i),p(),_();function R(){i.removeEventListener("pointerdown",E),i.removeEventListener("pointermove",w),i.removeEventListener("pointerup",v),i.removeEventListener("pointercancel",v),i.removeEventListener("keydown",b),N&&N.disconnect(),t.remove()}return{update:T,dispose:R}}function O_(n,{onProgressChange:e,onFlipRoute:t}){const i=document.createElement("section");i.className="hud-shell",i.setAttribute("aria-label","Stato del volo e percorso");const r=document.createElement("div");r.className="hud-top-row";const s=document.createElement("div");s.className="hud-remaining";const a=document.createElement("div");a.className="hud-meta-right";const o=document.createElement("div");o.className="hud-altitude";const l=document.createElement("div");l.className="hud-localtime",a.append(o,l),r.append(s,a);const c=document.createElement("div");c.className="hud-scrubber-mount";const u=document.createElement("div");u.className="hud-airports";const h=document.createElement("span");h.className="hud-airport hud-airport-from";const d=document.createElement("button");d.type="button",d.className="hud-flip-btn",d.textContent="⇄",d.title="Inverti tratta Catania ↔ Roma",d.setAttribute("aria-label","Inverti tratta Catania–Roma"),d.addEventListener("click",()=>{t&&t()});const f=document.createElement("span");f.className="hud-airport hud-airport-to",u.append(h,d,f),i.append(r,c,u),n.appendChild(i);const g=U_(c,{onChange:e}),x={remaining:"",altitude:"",localTime:"",from:"",to:"",reversible:null,bg:"",fg:""};function m(_){_.uiBackground!==x.bg&&(x.bg=_.uiBackground,document.documentElement.style.setProperty("--ui-bg",_.uiBackground)),_.uiTextColor!==x.fg&&(x.fg=_.uiTextColor,document.documentElement.style.setProperty("--ui-fg",_.uiTextColor)),_.remainingLabel!==x.remaining&&(x.remaining=_.remainingLabel,s.textContent=_.remainingLabel),_.altitudeLabel!==x.altitude&&(x.altitude=_.altitudeLabel,o.textContent=_.altitudeLabel),_.timeContextLabel!==x.localTime&&(x.localTime=_.timeContextLabel,l.textContent=_.timeContextLabel),_.fromLabel!==x.from&&(x.from=_.fromLabel,h.textContent=_.fromLabel),_.toLabel!==x.to&&(x.to=_.toLabel,f.textContent=_.toLabel);const T=!!_.reversibleTo;T!==x.reversible&&(x.reversible=T,d.hidden=!T),g.update(_.progress,_.region)}function p(){g.dispose(),i.remove()}return{update:m,dispose:p}}const B_=n=>Math.min(1,Math.max(0,n)),Ea=26;function z_(n){const e=document.createElement("div");e.className="window-shade-viewport";const t=document.createElement("div");t.className="window-shade-panel";const i=document.createElement("div");i.className="window-shade-slats";const r=document.createElement("div");r.className="window-shade-handle",r.setAttribute("role","slider"),r.setAttribute("aria-orientation","vertical"),r.setAttribute("tabindex","0"),r.setAttribute("aria-label","Tendina del finestrino"),r.setAttribute("aria-valuemin","0"),r.setAttribute("aria-valuemax","100"),r.setAttribute("aria-valuenow","0");const s=document.createElement("span");s.className="window-shade-grip",r.appendChild(s),t.append(i,r),e.appendChild(t),n.appendChild(e);let a=0,o=400,l=!1,c=null,u=0;function h(){o=Math.max(1,e.getBoundingClientRect().height)}function d(){o<=1&&h();const E=Math.max(1,o-Ea),w=-(1-a)*E;t.style.transform=`translate3d(0, ${w.toFixed(2)}px, 0)`;const v=Math.round(a*100);r.setAttribute("aria-valuenow",String(v)),r.setAttribute("aria-valuetext",v===0?"Aperta":v===100?"Chiusa":`${v}% chiusa`)}function f(E){a=B_(E),d()}function g(E){if(E.button!==0&&E.pointerType==="mouse")return;E.preventDefault(),E.stopPropagation(),r.focus({preventScroll:!0}),h();const w=r.getBoundingClientRect(),v=w.top+w.height*.5;u=E.clientY-v,l=!0,c=E.pointerId,t.dataset.dragging="true",r.dataset.dragging="true";try{r.setPointerCapture(E.pointerId)}catch{}}function x(E){if(!l||E.pointerId!==c)return;E.stopPropagation();const w=e.getBoundingClientRect(),v=Math.max(1,w.height-Ea),b=E.clientY-u-w.top-Ea*.5;f(b/v)}function m(E){if(!(!l||E.pointerId!==c)){E.stopPropagation(),l=!1,c=null,u=0,delete t.dataset.dragging,delete r.dataset.dragging;try{r.hasPointerCapture(E.pointerId)&&r.releasePointerCapture(E.pointerId)}catch{}}}function p(E){const w=E.shiftKey?.15:.05;let v=null;E.key==="ArrowDown"||E.key==="ArrowRight"?v=a+w:E.key==="ArrowUp"||E.key==="ArrowLeft"?v=a-w:E.key==="Home"?v=0:E.key==="End"&&(v=1),v!==null&&(E.preventDefault(),E.stopPropagation(),f(v))}r.addEventListener("pointerdown",g),r.addEventListener("pointermove",x),r.addEventListener("pointerup",m),r.addEventListener("pointercancel",m),r.addEventListener("keydown",p);const _=typeof ResizeObserver<"u"?new ResizeObserver(()=>{h(),d()}):null;_&&_.observe(e);function T(){h(),d()}function M(){r.removeEventListener("pointerdown",g),r.removeEventListener("pointermove",x),r.removeEventListener("pointerup",m),r.removeEventListener("pointercancel",m),r.removeEventListener("keydown",p),_&&_.disconnect(),e.remove()}return T(),{setShade:f,getShade:()=>a,sync:T,dispose:M}}const k_="http://www.w3.org/2000/svg",bn={latMin:36.45,latMax:42.55,lonMin:10.8,lonMax:17.6},ed=Math.cos(39.5*Math.PI/180),ci=180,ki=160,Dc=8,H_=60,td=(bn.lonMax-bn.lonMin)*ed,nd=bn.latMax-bn.latMin,Ns=Math.min((ci-Dc*2)/td,(ki-Dc*2)/nd),G_=td*Ns,V_=nd*Ns,W_=(ci-G_)*.5,X_=(ki-V_)*.5;function jt(n,e){const t=W_+(e-bn.lonMin)*ed*Ns,i=X_+(bn.latMax-n)*Ns;return[t,i]}function q_(n,e,t=10){return n>=t&&n<=ci-t&&e>=t&&e<=ki-t}function Nc(n,e=!0){if(!n.length)return"";const t=n.map(([i,r],s)=>{const[a,o]=jt(i,r);return`${s===0?"M":"L"}${a.toFixed(1)},${o.toFixed(1)}`}).join(" ");return e?`${t} Z`:t}const Y_=[[38.26,15.63],[38.18,15.22],[38.04,14.68],[38.02,14.18],[38.06,13.72],[38.18,13.36],[38.19,13.06],[38.12,12.74],[37.98,12.51],[37.78,12.44],[37.64,12.59],[37.54,12.92],[37.36,13.32],[37.16,13.75],[37.05,14.22],[36.73,14.7],[36.65,15.08],[36.82,15.16],[37.06,15.29],[37.24,15.22],[37.48,15.09],[37.73,15.19],[37.98,15.39],[38.14,15.56]],Z_=[[42.55,11.12],[42.39,11.16],[42.25,11.46],[42.06,11.79],[41.8,12.22],[41.58,12.48],[41.36,12.66],[41.23,13.05],[41.25,13.42],[41.21,13.59],[41.02,13.94],[40.82,14.08],[40.84,14.25],[40.71,14.47],[40.61,14.37],[40.63,14.66],[40.52,14.95],[40.28,14.91],[40.04,15.26],[39.92,15.68],[39.65,15.83],[39.32,16.02],[39.02,16.12],[38.8,16.14],[38.68,15.88],[38.45,15.86],[38.24,15.65],[38.04,15.64],[37.93,15.79],[37.92,16.08],[38.18,16.19],[38.45,16.56],[38.88,16.62],[39.01,17.16],[39.38,17.14],[39.72,16.62],[39.98,16.66],[40.38,16.82],[40.48,17.24],[40.2,17.6],[42.55,17.6]],$_=[{lat:38.789,lon:15.213,r:1.5,title:"Stromboli"},{lat:38.48,lon:14.95,r:2,title:"Lipari"},{lat:38.4,lon:14.96,r:1.2,title:"Vulcano"},{lat:38.56,lon:14.84,r:1.3,title:"Salina"},{lat:40.9,lon:12.96,r:1.5,title:"Ponza"},{lat:40.73,lon:13.9,r:1.6,title:"Ischia"},{lat:40.55,lon:14.23,r:1.3,title:"Capri"},{lat:37.96,lon:12.04,r:1.2,title:"Favignana"}];function rt(n,e={}){const t=document.createElementNS(k_,n);for(const[i,r]of Object.entries(e))t.setAttribute(i,String(r));return t}function Ta(n,e){const t=`${Math.abs(n).toFixed(1)}°${n>=0?"N":"S"}`,i=`${Math.abs(e).toFixed(1)}°${e>=0?"E":"W"}`;return`${t} ${i}`}function K_(n,{onClose:e}={}){const t=document.createElement("aside");t.className="minimap-card",t.setAttribute("aria-label","Mini-mappa della rotta");const i=document.createElement("div");i.className="minimap-header";const r=document.createElement("span");r.className="minimap-title",r.textContent="Rotta Tirreno";const s=document.createElement("span");s.className="minimap-badge",s.textContent="DEMO";const a=document.createElement("button");a.type="button",a.className="minimap-close",a.textContent="×",a.setAttribute("aria-label","Chiudi mini-mappa"),a.addEventListener("click",()=>{we(!1),e&&e()}),i.append(r,s,a);const o=rt("svg",{class:"minimap-svg",viewBox:`0 0 ${ci} ${ki}`,role:"img","aria-label":"Posizione aereo tra Catania e Roma"}),l=rt("defs"),c=rt("clipPath",{id:"minimap-clip"});c.append(rt("rect",{x:0,y:0,width:ci,height:ki})),l.append(c);const u=rt("g",{class:"minimap-grid"});for(const q of[37,38,39,40,41,42]){const[ie,oe]=jt(q,bn.lonMin),[re,Ue]=jt(q,bn.lonMax);u.append(rt("line",{x1:ie.toFixed(1),y1:oe.toFixed(1),x2:re.toFixed(1),y2:Ue.toFixed(1)}))}for(const q of[12,13,14,15,16]){const[ie,oe]=jt(bn.latMin,q),[re,Ue]=jt(bn.latMax,q);u.append(rt("line",{x1:ie.toFixed(1),y1:oe.toFixed(1),x2:re.toFixed(1),y2:Ue.toFixed(1)}))}const h=rt("g",{class:"minimap-italy"});h.append(rt("path",{class:"minimap-land",d:Nc(Z_)})),h.append(rt("path",{class:"minimap-land",d:Nc(Y_)}));for(const q of $_){const[ie,oe]=jt(q.lat,q.lon);h.append(rt("circle",{class:"minimap-land",cx:ie.toFixed(1),cy:oe.toFixed(1),r:q.r}))}for(const q of Hv){if(q.id!=="etna"&&q.id!=="vesuvio")continue;const[ie,oe]=jt(q.lat,q.lon);h.append(rt("path",{class:"minimap-landmark",d:`M${ie.toFixed(1)},${(oe-3.1).toFixed(1)} L${(ie+2.8).toFixed(1)},${(oe+1.8).toFixed(1)} L${(ie-2.8).toFixed(1)},${(oe+1.8).toFixed(1)} Z`}));const re=rt("text",{class:"minimap-lm-label",x:(q.id==="etna"?ie-5:ie+4).toFixed(1),y:(q.id==="etna"?oe-1.5:oe+1.5).toFixed(1),"text-anchor":q.id==="etna"?"end":"start"});re.textContent=q.name,h.append(re)}const d=rt("g",{class:"minimap-corridor"}),[f,g]=jt(ft.CTA.lat,ft.CTA.lon),[x,m]=jt(ft.FCO.lat,ft.FCO.lon),[p,_]=jt(39.63,13.3),T=`M${f.toFixed(1)},${g.toFixed(1)} Q${p.toFixed(1)},${_.toFixed(1)} ${x.toFixed(1)},${m.toFixed(1)}`,M=rt("path",{class:"minimap-route-dashed",d:T}),E=rt("path",{class:"minimap-route-elapsed",d:""}),w=rt("circle",{class:"minimap-airport",cx:f.toFixed(1),cy:g.toFixed(1),r:3}),v=rt("circle",{class:"minimap-airport",cx:x.toFixed(1),cy:m.toFixed(1),r:3}),b=rt("text",{class:"minimap-ap-label",x:(f+5).toFixed(1),y:(g+3).toFixed(1)});b.textContent="CTA";const N=rt("text",{class:"minimap-ap-label",x:(x-24).toFixed(1),y:(m+3).toFixed(1)});N.textContent="FCO",d.append(M,E,w,v,b,N),h.append(d);const R=rt("g",{class:"minimap-dynamic-route","clip-path":"url(#minimap-clip)",style:"display:none"}),C=rt("line",{class:"minimap-live-route-dashed",x1:0,y1:0,x2:0,y2:0}),L=rt("polyline",{class:"minimap-trail",points:""}),U=rt("circle",{class:"minimap-airport",cx:0,cy:0,r:3}),P=rt("circle",{class:"minimap-airport",cx:0,cy:0,r:3}),z=rt("text",{class:"minimap-ap-label",x:0,y:0}),W=rt("text",{class:"minimap-ap-label",x:0,y:0});R.append(C,L,U,P,z,W),h.append(R);const B=rt("g",{class:"minimap-world",style:"display:none"});B.append(rt("path",{class:"minimap-route-dashed",d:"M24,104 Q90,26 156,108"}));const ne=rt("path",{class:"minimap-route-elapsed",d:""});B.append(ne),B.append(rt("circle",{class:"minimap-airport",cx:24,cy:104,r:3})),B.append(rt("circle",{class:"minimap-airport",cx:156,cy:108,r:3}));const G=rt("text",{class:"minimap-ap-label",x:18,y:120});G.textContent="LIS";const Y=rt("text",{class:"minimap-ap-label",x:142,y:124});Y.textContent="HND",B.append(G,Y);const ee=rt("g",{class:"minimap-plane"});ee.append(rt("path",{d:"M0,-6.5 L1.3,-2 L6,1.3 L6,2.8 L1.3,1.1 L1.1,4.2 L2.8,5.6 L2.8,6.7 L0,5.8 L-2.8,6.7 L-2.8,5.6 L-1.1,4.2 L-1.3,1.1 L-6,2.8 L-6,1.3 L-1.3,-2 Z"})),o.append(l,u,h,B,ee);const Te=document.createElement("div");Te.className="minimap-footer";const Ce=document.createElement("span");Ce.className="minimap-footer-primary";const Z=document.createElement("span");Z.className="minimap-footer-secondary",Te.append(Ce,Z),t.append(i,o,Te),n.appendChild(t);let fe=!1;function we(q){fe=!!q,t.dataset.open=fe?"true":"false"}we(!1);let Fe="",ce=[];function pe(){Fe="",ce=[],L.setAttribute("points","")}function Pe(q,ie,oe){q!==Fe&&(Fe=q,ce=[]);const re=ce[ce.length-1];if(re&&Math.hypot(ie-re[0],oe-re[1])<.4)return;ce.push([ie,oe]),ce.length>H_&&ce.shift();const Ue=ce.map(([ye,Ge])=>`${ye.toFixed(1)},${Ge.toFixed(1)}`).join(" ");L.setAttribute("points",Ue)}function Me(q,ie,oe,re,Ue){if(!Number.isFinite(oe)||!Number.isFinite(re)||!Ue){q.style.display="none",ie.style.display="none";return}const[ye,Ge]=jt(oe,re);if(!q_(ye,Ge,8)){q.style.display="none",ie.style.display="none";return}q.style.display="",ie.style.display="",q.setAttribute("cx",ye.toFixed(1)),q.setAttribute("cy",Ge.toFixed(1));const $e=ye>ci-36;ie.setAttribute("x",($e?ye-5:ye+5).toFixed(1)),ie.setAttribute("y",(Ge+3).toFixed(1)),ie.setAttribute("text-anchor",$e?"end":"start"),ie.textContent=Ue}const Re={title:"",badge:"",badgeLive:null,primary:"",secondary:"",worldMode:null};function qe({flight:q,lat:ie,lon:oe,headingDeg:re}){const Ue=!q.liveMeta&&q.routeId==="lis-hnd";Ue!==Re.worldMode&&(Re.worldMode=Ue,h.style.display=Ue?"none":"",B.style.display=Ue?"":"none",u.style.display=Ue?"none":"");const ye=!!q.liveMeta?.isLive,Ge=Ue?"Lisbona → Tokyo":ye?q.liveMeta.callsign:`${q.fromCode} → ${q.toCode}`;Ge!==Re.title&&(Re.title=Ge,r.textContent=Ge);const $e=ye?"LIVE":"DEMO";if(($e!==Re.badge||ye!==Re.badgeLive)&&(Re.badge=$e,Re.badgeLive=ye,s.textContent=$e,s.dataset.live=ye?"true":"false"),Ue){pe();const Ve=Math.min(1,Math.max(0,q.progress)),Ye=(1-Ve)*(1-Ve)*24+2*(1-Ve)*Ve*90+Ve*Ve*156,at=(1-Ve)*(1-Ve)*104+2*(1-Ve)*Ve*26+Ve*Ve*108,he=2*(1-Ve)*66+2*Ve*66,mt=2*(1-Ve)*-78+2*Ve*82,ze=Math.atan2(mt,he)*180/Math.PI+90;ee.setAttribute("transform",`translate(${Ye.toFixed(1)} ${at.toFixed(1)}) rotate(${ze.toFixed(1)})`),ne.setAttribute("d",`M24,104 Q${((24+Ye)*.5).toFixed(1)},${Math.min(104,(104+at)*.5-24*Ve).toFixed(1)} ${Ye.toFixed(1)},${at.toFixed(1)}`)}else{const Ve=Number.isFinite(ie)?ie:39.6,Ye=Number.isFinite(oe)?oe:13.7,[at,he]=jt(Ve,Ye),mt=Math.min(ci-8,Math.max(8,at)),ze=Math.min(ki-8,Math.max(8,he)),We=Number.isFinite(re)?re:326;if(ee.setAttribute("transform",`translate(${mt.toFixed(1)} ${ze.toFixed(1)}) rotate(${We.toFixed(1)})`),ye){const A=q.liveMeta,S=!!(A.routeConfirmed&&!A.isCtaFcoRoute);if(R.style.display="",E.setAttribute("d",""),S){d.classList.add("minimap-corridor-dimmed");const[k,ae]=jt(A.originLat,A.originLon),[te,de]=jt(A.destLat,A.destLon);C.style.display="",C.setAttribute("x1",k.toFixed(1)),C.setAttribute("y1",ae.toFixed(1)),C.setAttribute("x2",te.toFixed(1)),C.setAttribute("y2",de.toFixed(1)),Me(U,z,A.originLat,A.originLon,q.fromCode),Me(P,W,A.destLat,A.destLon,q.toCode)}else d.classList.remove("minimap-corridor-dimmed"),C.style.display="none",U.style.display="none",P.style.display="none",z.style.display="none",W.style.display="none";Pe(A.callsign,mt,ze)}else{pe(),R.style.display="none",d.classList.remove("minimap-corridor-dimmed");const A=q.routeId==="fco-cta",[S,k]=A?[x,m]:[f,g];E.setAttribute("d",`M${S.toFixed(1)},${k.toFixed(1)} L${mt.toFixed(1)},${ze.toFixed(1)}`)}}let Qe="",I="";if(ye){const Ve=q.liveMeta.weather;Ve&&Ve.tempC!==null?Qe=`${Ve.tempC}°C · ${Ve.label}`:Ve?Qe=Ve.label:Qe=Ta(q.liveMeta.lat,q.liveMeta.lon),I=q.liveMeta.speedKmh!==null?`${q.liveMeta.speedKmh} km/h`:Ta(q.liveMeta.lat,q.liveMeta.lon)}else{const Ve=Math.round(q.progress*100);Qe=`${q.fromCode} → ${q.toCode} · ${Ve}%`,I=Ta(ie,oe)}Qe!==Re.primary&&(Re.primary=Qe,Ce.textContent=Qe),I!==Re.secondary&&(Re.secondary=I,Z.textContent=I)}function J(){pe(),t.remove()}return{update:qe,setOpen:we,resetTrail:pe,isOpen:()=>fe,dispose:J}}function J_(n,{onSelectDemo:e,onOpenLivePicker:t,onRefreshList:i,onSearchCallsign:r,onSelectFlight:s,onRefreshActive:a,onShareActive:o,onToggleAudio:l,onToggleMap:c}){const u=document.createElement("div");u.className="live-bar";const h=document.createElement("div");h.className="live-bar-controls";const d=document.createElement("div");d.className="mode-switch",d.setAttribute("role","group"),d.setAttribute("aria-label","Modalità dati di volo");const f=document.createElement("button");f.type="button",f.className="mode-btn",f.textContent="Demo",f.setAttribute("aria-pressed","true"),f.addEventListener("click",()=>{G(!1),e&&e()});const g=document.createElement("button");g.type="button",g.className="mode-btn",g.textContent="Dal vivo",g.setAttribute("aria-pressed","false"),g.addEventListener("click",()=>{G(!0),t&&t()}),d.append(f,g);const x=document.createElement("button");x.type="button",x.className="audio-toggle-btn",x.textContent="🔇",x.title="Audio cabina (off di default)",x.setAttribute("aria-pressed","false"),x.setAttribute("aria-label","Attiva o disattiva audio cabina"),x.addEventListener("click",()=>{l&&l()});const m=document.createElement("button");m.type="button",m.className="map-toggle-btn",m.textContent="Mappa",m.setAttribute("aria-pressed","false"),m.setAttribute("aria-label","Mostra o nascondi mini-mappa"),m.addEventListener("click",()=>{c&&c()}),h.append(d,x,m);const p=document.createElement("div");p.className="live-pill",p.hidden=!0;const _=document.createElement("span");_.className="live-dot",_.setAttribute("aria-hidden","true");const T=document.createElement("span");T.className="live-pill-text";const M=document.createElement("button");M.type="button",M.className="live-pill-btn",M.textContent="Cambia",M.addEventListener("click",()=>{G(!B),B&&t&&t()});const E=document.createElement("button");E.type="button",E.className="live-pill-btn live-pill-icon",E.textContent="↻",E.title="Aggiorna posizione",E.setAttribute("aria-label","Aggiorna posizione volo"),E.addEventListener("click",()=>{a&&a()});const w=document.createElement("button");w.type="button",w.className="live-pill-btn live-pill-icon",w.textContent="🔗",w.title="Copia link volo",w.setAttribute("aria-label","Copia link condivisibile del volo"),w.addEventListener("click",()=>{o&&o()}),p.append(_,T,M,w,E);const v=document.createElement("section");v.className="live-popover",v.hidden=!0,v.setAttribute("aria-label","Ricerca voli reali");const b=document.createElement("div");b.className="live-popover-header";const N=document.createElement("span");N.className="live-popover-title",N.textContent="Voli reali sull’Italia";const R=document.createElement("button");R.type="button",R.className="live-popover-close",R.textContent="×",R.setAttribute("aria-label","Chiudi elenco voli"),R.addEventListener("click",()=>{G(!1)}),b.append(N,R);const C=document.createElement("form");C.className="live-search-form";const L=document.createElement("input");L.type="text",L.id="live-flight-search",L.name="live-flight-search",L.className="live-search-input",L.placeholder="AZ1720, ITY1720, FR…",L.setAttribute("aria-label","Cerca numero volo o callsign"),L.autocomplete="off",L.spellcheck=!1;const U=document.createElement("button");U.type="submit",U.className="live-action-btn live-action-primary",U.textContent="Cerca";const P=document.createElement("button");P.type="button",P.className="live-action-btn",P.textContent="↻",P.title="Aggiorna elenco",P.setAttribute("aria-label","Aggiorna elenco voli"),P.addEventListener("click",()=>{i&&i()}),C.addEventListener("submit",pe=>{pe.preventDefault();const Pe=L.value.trim();Pe&&r&&r(Pe)}),C.append(L,U,P);const z=document.createElement("div");z.className="live-status",z.setAttribute("aria-live","polite");const W=document.createElement("div");W.className="live-list",W.setAttribute("role","list"),v.append(b,C,z,W),u.append(h,p,v),n.appendChild(u);let B=!1,ne="";function G(pe){B=!!pe,v.hidden=!B}function Y(pe){const Pe=pe==="live";f.setAttribute("aria-pressed",Pe?"false":"true"),g.setAttribute("aria-pressed",Pe?"true":"false"),f.dataset.active=Pe?"false":"true",g.dataset.active=Pe?"true":"false",Pe||(p.hidden=!0,ne="")}function ee(pe){m.setAttribute("aria-pressed",pe?"true":"false"),m.dataset.active=pe?"true":"false"}function Te(pe){x.setAttribute("aria-pressed",pe?"true":"false"),x.dataset.active=pe?"true":"false",x.textContent=pe?"🔊":"🔇",x.title=pe?"Disattiva audio cabina":"Attiva audio cabina"}let Ce=0;function Z(){w.textContent="✓",w.title="Link copiato",Ce&&window.clearTimeout(Ce),Ce=window.setTimeout(()=>{Ce=0,w.textContent="🔗",w.title="Copia link volo"},1800)}function fe(pe,Pe=!1){z.textContent=pe,z.dataset.error=Pe?"true":"false"}function we(pe){if(W.replaceChildren(),!pe||pe.length===0){const Pe=document.createElement("div");Pe.className="live-empty",Pe.textContent="Nessun volo nel corridoio al momento.",W.appendChild(Pe);return}for(const Pe of pe){const Me=Pe.telemetry,Re=document.createElement("button");Re.type="button",Re.className="live-flight-item",Re.setAttribute("role","listitem"),Pe.isCtaFco&&(Re.dataset.corridor="true"),ne&&Me.hex===ne&&(Re.dataset.selected="true");const qe=document.createElement("div");qe.className="live-flight-top";const J=document.createElement("span");J.className="live-flight-callsign",J.textContent=Pe.callsign;const q=document.createElement("span");q.className="live-flight-route";const ie=Pe.route?.origin?.iata_code||Pe.route?.origin?.icao_code||"",oe=Pe.route?.destination?.iata_code||Pe.route?.destination?.icao_code||"";ie&&oe?q.textContent=`${ie} → ${oe}`:Pe.isCorridor?q.textContent="Corridoio CTA/FCO":q.textContent="Tirreno",Pe.isCtaFco&&(q.dataset.highlight="true"),qe.append(J,q);const re=document.createElement("div");re.className="live-flight-meta";const Ue=Me.alt_baro==="ground"?"A terra":Number.isFinite(Me.alt_baro)?`${Math.round(Me.alt_baro*.3048).toLocaleString("it-IT")} m`:"Quota n.d.",ye=Number.isFinite(Me.gs)?`${Math.round(Me.gs*1.852)} km/h`:"",Ge=Pe.route?.airline?.name||"";re.textContent=[Ge,Ue,ye].filter(Boolean).join(" · "),Re.append(qe,re),Re.addEventListener("click",()=>{ne=Me.hex||"",G(!1),s&&s(Pe)}),W.appendChild(Re)}}function Fe(pe){const Pe=pe?.liveMeta;if(!Pe?.isLive){p.hidden=!0;return}ne=Pe.hex||"";const Me=Pe.weather?.tempC!==null&&Pe.weather?.tempC!==void 0?` · ${Pe.weather.tempC}°C`:"",Re=`${pe.fromCode}→${pe.toCode}`;T.textContent=`LIVE · ${Pe.callsign} · ${Re}${Me}`,p.hidden=!1}Y("demo");function ce(){Ce&&(window.clearTimeout(Ce),Ce=0),u.remove()}return{setMode:Y,setPopoverOpen:G,setStatus:fe,renderFlights:we,updateActivePill:Fe,setMapButtonPressed:ee,setAudioButtonPressed:Te,showCopiedFeedback:Z,dispose:ce}}function Q_(){let n=null,e=!1,t=!1,i=[],r=null,s=null,a=null,o=null,l=null,c=null;function u(p,_,T=!1){const M=Math.max(1,Math.floor(p.sampleRate*_)),E=p.createBuffer(1,M,p.sampleRate),w=E.getChannelData(0);let v=0;for(let b=0;b<M;b+=1){const N=Math.random()*2-1;T?(v=(v+.03*N)/1.03,w[b]=v*2.4):w[b]=N*.55}return E}function h(){if(n)return!0;const p=window.AudioContext||window.webkitAudioContext;if(!p)return!1;n=new p;const _=n.createBufferSource();_.buffer=u(n,4,!0),_.loop=!0,s=n.createBiquadFilter(),s.type="lowpass",s.frequency.value=320,s.Q.value=.7,r=n.createGain(),r.gain.value=1e-4,_.connect(s),s.connect(r),r.connect(n.destination),o=n.createOscillator(),o.type="sine",o.frequency.value=92;const T=n.createGain();T.gain.value=.014,o.connect(T),T.connect(r),l=n.createOscillator(),l.type="sine",l.frequency.value=138;const M=n.createGain();M.gain.value=.008,l.connect(M),M.connect(r);const E=n.createBufferSource();E.buffer=u(n,3,!1),E.loop=!0;const w=n.createBiquadFilter();return w.type="bandpass",w.frequency.value=1400,w.Q.value=.8,a=n.createGain(),a.gain.value=1e-4,E.connect(w),w.connect(a),a.connect(n.destination),_.start(),o.start(),l.start(),E.start(),i=[_,o,l,E],!0}function d(p){if(!n||!r||!s||!a||!o||!l)return;const _=n.currentTime;if(!e||t||!p){r.gain.setTargetAtTime(1e-4,_,.25),a.gain.setTargetAtTime(1e-4,_,.25);return}const T=Math.max(0,Number(p.altitudeM)||0),M=Math.min(1,T/11e3),E=Number(p.liveMeta?.speedKmh),w=Number.isFinite(E)?Math.min(1.2,Math.max(.25,E/780)):1;let v=.075,b=310;p.isOnGround?(v=Number.isFinite(E)&&E>=18?.065:.025,b=240):T<2500?(v=.1,b=385):(v=.075+.015*(1-M),b=290+90*(1-M));const N=(86+18*w)*(p.isOnGround?.92:1),C=(p.rain>.01?Math.min(1,p.rain):0)*.065;r.gain.setTargetAtTime(v,_,.35),s.frequency.setTargetAtTime(b,_,.45),o.frequency.setTargetAtTime(N,_,.45),l.frequency.setTargetAtTime(N*1.5,_,.45),a.gain.setTargetAtTime(C,_,.35)}function f(p){if(e=!!p,e){if(!h())return e=!1,!1;!t&&n.state==="suspended"&&n.resume().catch(()=>{}),d(c)}else n&&d(c);return e}function g(p){c=p,e&&n&&!t&&d(p)}function x(p){t=!!p,n&&(t&&n.state==="running"?n.suspend().catch(()=>{}):!t&&e&&n.state==="suspended"&&(n.resume().catch(()=>{}),d(c)))}function m(){e=!1;for(const p of i)try{p.stop()}catch{}i=[],n&&(n.close().catch(()=>{}),n=null),r=null,s=null,a=null,o=null,l=null}return{setEnabled:f,isEnabled:()=>e,update:g,setSuspended:x,dispose:m}}const j_=12e3,ex=n=>Math.min(1,Math.max(0,n));function tx(){const n=new URLSearchParams(window.location.search),e=n.get("route")||hi,t=n.get("flight"),i=t?t.trim().toUpperCase().slice(0,12):null;return{progress:0,ditherEnabled:!1,routeId:e,liveryId:null,initialFlight:i}}const id=document.getElementById("scene-canvas"),Br=document.getElementById("ui-overlay");if(!(id instanceof HTMLCanvasElement)||!(Br instanceof HTMLElement))throw new Error("Elementi base #scene-canvas o #ui-overlay mancanti.");const rd=window.matchMedia("(prefers-reduced-motion: reduce)"),Ui=tx(),Oe={mode:"demo",progress:Ui.progress,ditherEnabled:Ui.ditherEnabled,routeId:Ui.routeId,devLiveryId:Ui.liveryId,reducedMotion:rd.matches,activeLive:null,liveFlightState:null,listLoading:!1,listLoadedOnce:!1,flightsCache:[]},Yi=new Tv({canvas:id,antialias:!1,powerPreference:"high-performance"});Yi.outputColorSpace=Ot;Yi.toneMapping=En;const nx=Yi.capabilities.isWebGL2;nx||console.warn("WebGL2 non disponibile: alcuni shader richiedono WebGL2.");const Zi=new hn(42,1.18,.1,260);Zi.position.set(0,.35,0);Zi.lookAt(.15,-.05,-6);const sd=new lu,ad=s_(),od=c_(),tl=p_(),ld=x_();sd.add(ad.mesh,od.mesh,ld.group,tl.group);const To=A_(),cd=I_(Yi),en={skyTop:new Ie,skyHorizon:new Ie,groundBounce:new Ie,fogColor:new Ie,uiBg:new Ie,sunColor:new Ie,sunDirection:new O(0,.3,-1),sunIntensity:1,ambient:.9,night:0,altitudeM:0};let ct=Ko(Oe.progress,Oe.routeId),_r=0,Un=0;function ix(n){en.skyTop.setRGB(n.skyTopLinear[0],n.skyTopLinear[1],n.skyTopLinear[2]),en.skyHorizon.setRGB(n.skyHorizonLinear[0],n.skyHorizonLinear[1],n.skyHorizonLinear[2]),en.fogColor.setRGB(n.fogColorLinear[0],n.fogColorLinear[1],n.fogColorLinear[2]),en.groundBounce.copy(en.fogColor).multiplyScalar(.75),en.uiBg.setRGB(n.uiBackgroundLinear[0],n.uiBackgroundLinear[1],n.uiBackgroundLinear[2]),en.sunColor.setRGB(n.sunColorLinear[0],n.sunColorLinear[1],n.sunColorLinear[2]),en.sunDirection.set(n.sunDirection[0],n.sunDirection[1],n.sunDirection[2]).normalize(),en.sunIntensity=n.sunIntensity,en.ambient=n.ambient,en.night=n.night,en.altitudeM=n.altitudeM}function Hs(){_r&&(window.clearTimeout(_r),_r=0)}function wo(){Un+=1,Hs(),Oe.mode="demo",Oe.activeLive=null,Oe.liveFlightState=null,Dr.resetTrail(),St.setMode("demo")}function nl(n){Hs(),!(document.hidden||Oe.mode!=="live"||!Oe.activeLive)&&(_r=window.setTimeout(()=>{_r=0,ud(n)},j_))}async function ud(n){if(n!==Un||Oe.mode!=="live"||!Oe.activeLive)return;const e=Oe.activeLive.callsign;try{const t=await Ju(e);if(Is||n!==Un||Oe.mode!=="live")return;if(t){const i=t.telemetry.lat,r=t.telemetry.lon,s=await Qu(i,r);if(Is||n!==Un||Oe.mode!=="live")return;Oe.activeLive={callsign:t.callsign,telemetry:t.telemetry,route:t.route||Oe.activeLive.route,weather:s??Oe.activeLive.weather},Oe.liveFlightState=Eo(Oe.activeLive.telemetry,Oe.activeLive.route,Oe.activeLive.weather,new Date),pi()}}catch{}finally{nl(n)}}async function dd(n){if(!n?.telemetry)return;Un+=1;const e=Un;Hs(),Oe.mode="live",Oe.activeLive={callsign:n.callsign,telemetry:n.telemetry,route:n.route||null,weather:null},Oe.liveFlightState=Eo(Oe.activeLive.telemetry,Oe.activeLive.route,null,new Date),St.setMode("live"),pi();const t=await Qu(n.telemetry.lat,n.telemetry.lon);e!==Un||Oe.mode!=="live"||!Oe.activeLive||(t&&(Oe.activeLive.weather=t,Oe.liveFlightState=Eo(Oe.activeLive.telemetry,Oe.activeLive.route,t,new Date),pi()),nl(e))}async function Ic(n=!1){if(!Oe.listLoading){if(!n&&Oe.listLoadedOnce&&Oe.flightsCache.length>0){St.renderFlights(Oe.flightsCache),St.setStatus(`${Oe.flightsCache.length} voli pronti (corridoio CTA–FCO).`);return}Oe.listLoading=!0,St.setStatus("Caricamento voli reali sul Tirreno…");try{const e=await n_();Oe.flightsCache=e.flights,Oe.listLoadedOnce=!0,St.renderFlights(e.flights);const t=e.flights.filter(r=>r.isCtaFco).length,i=t>0?`${t} CTA↔FCO confermati · ${e.totalInArea} aerei in area.`:`${e.flights.length} voli vicini · ${e.totalInArea} aerei in area.`;St.setStatus(i)}catch(e){const t=ks(e)?"I dati ADS-B dal vivo richiedono il proxy /api/adsb (attivo in locale o su Netlify). Su GitHub Pages usa la modalità Demo.":"Impossibile leggere adsb.lol al momento. Riprova.";St.setStatus(t,!0),St.renderFlights([])}finally{Oe.listLoading=!1}}}async function fd(n){St.setStatus(`Ricerca ${n.toUpperCase()}…`);try{const e=await Ju(n);if(!e){St.setStatus(`Volo "${n.toUpperCase()}" non trovato in volo.`,!0);return}St.setStatus(`Trovato ${e.callsign}.`),St.setPopoverOpen(!1),await dd(e)}catch(e){const t=ks(e)?"I dati ADS-B dal vivo richiedono il proxy /api/adsb (attivo in locale o su Netlify). Su GitHub Pages usa la modalità Demo.":"Errore durante la ricerca. Riprova.";St.setStatus(t,!0)}}const Hi=Q_(),Dr=K_(Br,{onClose(){St.setMapButtonPressed(!1)}});async function rx(){const n=Oe.activeLive?.callsign;if(!n)return;const e=new URL(window.location.href);e.search="",e.searchParams.set("flight",n);const t=e.toString();try{navigator.clipboard?.writeText?await navigator.clipboard.writeText(t):window.history.replaceState(null,"",`?flight=${encodeURIComponent(n)}`),St.showCopiedFeedback()}catch{window.history.replaceState(null,"",`?flight=${encodeURIComponent(n)}`),St.showCopiedFeedback()}}const St=J_(Br,{onSelectDemo(){wo(),pi()},onOpenLivePicker(){Ic(!1)},onRefreshList(){Ic(!0)},onSearchCallsign(n){fd(n)},onSelectFlight(n){dd(n)},onRefreshActive(){Oe.mode==="live"&&Oe.activeLive&&ud(Un)},onShareActive(){rx()},onToggleAudio(){const n=Hi.setEnabled(!Hi.isEnabled());St.setAudioButtonPressed(n),n&&Hi.update(ct)},onToggleMap(){const n=!Dr.isOpen();Dr.setOpen(n),St.setMapButtonPressed(n)}}),sx=O_(Br,{onProgressChange(n){Oe.mode==="live"&&wo(),Oe.progress=ex(n),pi()},onFlipRoute(){Oe.mode==="live"&&wo();const n=Rv(Oe.routeId);n&&(Oe.routeId=n,pi())}});function pi(){Oe.mode==="live"&&Oe.liveFlightState?(ct=Oe.liveFlightState,St.updateActivePill(ct)):(ct=Ko(Oe.progress,Oe.routeId),St.updateActivePill(null)),ix(ct),sx.update(ct),Hi.update(ct);const n=ct.liveMeta?.isLive?ct.liveMeta.liveryId||"default":Oe.devLiveryId||"default";if(To.setLivery(n),ct.liveMeta?.isLive)Dr.update({flight:ct,lat:ct.liveMeta.lat,lon:ct.liveMeta.lon,headingDeg:ct.liveMeta.headingDeg}),document.title=`LIVE ${ct.liveMeta.callsign} — ${ct.fromCode} → ${ct.toCode}`;else{const e=Zv(ct.progress,ct.routeId);Dr.update({flight:ct,lat:e.lat,lon:e.lon,headingDeg:e.headingDeg}),document.title=`Finestrino di volo — ${ct.fromCode} → ${ct.toCode}`}}function ax(){const n=window.innerWidth<768?1.5:2;return Math.min(window.devicePixelRatio||1,n)}function hd(){const n=Math.max(1,window.innerWidth),e=Math.max(1,window.innerHeight),t=ax();Yi.setPixelRatio(t),Yi.setSize(n,e,!1);const i=cd.resize(n,e,t);Zi.aspect=i.aspect,Zi.updateProjectionMatrix(),tl.setMobileMode(n<768),lx.sync()}function ox(n){Oe.reducedMotion=n.matches}const lx=z_(Br);rd.addEventListener("change",ox);window.addEventListener("resize",hd);hd();pi();Ui.initialFlight&&(St.setMode("live"),St.setPopoverOpen(!0),fd(Ui.initialFlight));const Nr=new Lh;typeof Nr.connect=="function"&&Nr.connect(document);let qn=0,Is=!1;function il(n){if(document.hidden){qn=0;return}qn=window.requestAnimationFrame(il),Nr.update(n);const e=Nr.getElapsed(),t=Oe.reducedMotion?0:e;ad.update(t,ct,Zi.position),od.update(t,ct,Oe.reducedMotion),ld.update(e,ct,Oe.reducedMotion),tl.update(e,ct,Oe.reducedMotion),To.update(e,en,Oe.reducedMotion);const i=ct.rain>.005?Math.min(1,ct.altitudeM/800)*.28:0;cd.render(sd,To.scene,Zi,en,{ditherEnabled:Oe.ditherEnabled,paletteFrom:ct.paletteFrom,paletteTo:ct.paletteTo,paletteBlend:ct.paletteBlend,rain:ct.rain,rainShear:i,time:t})}function cx(){document.hidden?(Hs(),Hi.setSuspended(!0),qn&&(window.cancelAnimationFrame(qn),qn=0)):(Hi.setSuspended(!1),qn||(Nr.reset(),qn=window.requestAnimationFrame(il)),Oe.mode==="live"&&Oe.activeLive&&nl(Un))}document.addEventListener("visibilitychange",cx);document.hidden||(qn=window.requestAnimationFrame(il));
