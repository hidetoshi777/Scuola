// ---------- small maths ----------
const V = {
  add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s], dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  len:a=>Math.hypot(a[0],a[1],a[2]), norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},
  mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],
};
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let _s=1; const seed=n=>{_s=n>>>0};
const rnd=()=>{_s=(_s+0x6D2B79F5)>>>0;let t=_s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
const rr=(a,b)=>a+(b-a)*rnd(), gauss=()=>(rnd()+rnd()+rnd()+rnd()-2)/1.0, pick=a=>a[(rnd()*a.length)|0];
const h3=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483647-1274126177);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
function noise(x,y,z=0){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let a=x-X,b=y-Y,c=z-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
  const f=(i,j,k)=>h3(X+i,Y+j,Z+k);
  return lerp(lerp(lerp(f(0,0,0),f(1,0,0),a),lerp(f(0,1,0),f(1,1,0),a),b),lerp(lerp(f(0,0,1),f(1,0,1),a),lerp(f(0,1,1),f(1,1,1),a),b),c)*2-1}
const fbm=(x,y,z=0)=>noise(x,y,z)*.6+noise(x*2.1+7,y*2.1+3,z*2.1)*.3+noise(x*4.3,y*4.3+9,z*4.3)*.15;
const hex=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];
const rgb=c=>typeof c==='string'?hex(c):c;
// small hue/value drift so that no two strokes come from the same puddle of paint
const vary=(c,v=7,h=5)=>{c=rgb(c);const d=gauss()*v;return[c[0]+d+gauss()*h,c[1]+d+gauss()*h*.6,c[2]+d+gauss()*h]};
const mixc=(a,b,t)=>V.mix(rgb(a),rgb(b),clamp(t));
// ---------- matrices (column major) ----------
const M={
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
  look(e,t,u){const z=V.norm(V.sub(e,t)),x=V.norm(V.cross(u,z)),y=V.cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1])},
  persp(f,a,n,r){const s=1/Math.tan(f/2);return new Float32Array([s/a,0,0,0,0,s,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])},
  ortho(w,h,n,f){return new Float32Array([1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])},
};
