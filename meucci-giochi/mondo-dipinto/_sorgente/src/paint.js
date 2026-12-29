// ---------- strokes, meshes and recorded parts: everything a scene is painted with ----------
const K={STATIC:0,SNOW:1,FROST:2,BED:3,WEED:4,STEM:5,FISH:6,CRUMB:7,ICE:8,DOT:9,DYN:10,BLADE:11,BLOOM:12,LEAF:13,FRUIT:14};
// ---------- strokes + underpainting buffers ----------
const FL=24;                                     // floats per stroke record
class Buf{constructor(n){this.f=new Float32Array(n*FL);this.u=new Uint8Array(this.f.buffer);this.n=0}
  room(){if((this.n+1)*FL>this.f.length){const g=new Float32Array(this.f.length*1.6|0);g.set(this.f);this.f=g;this.u=new Uint8Array(g.buffer)}}
  put(p,n,t,l,w,lit,sha,o){this.room();const i=this.n*FL,f=this.f,u=this.u,b=i*4;
    f[i]=p[0];f[i+1]=p[1];f[i+2]=p[2];f[i+3]=n[0];f[i+4]=n[1];f[i+5]=n[2];f[i+6]=t[0];f[i+7]=t[1];f[i+8]=t[2];f[i+9]=l;f[i+10]=w;
    const c=(k,a)=>{u[b+k]=clamp(a[0],0,255);u[b+k+1]=clamp(a[1],0,255);u[b+k+2]=clamp(a[2],0,255);u[b+k+3]=255};
    c(44,lit);c(48,sha);const r=o.r||[rnd(),rnd(),rnd(),rnd()];for(let k=0;k<4;k++)u[b+52+k]=r[k]*255;
    u[b+56]=o.k||0;u[b+57]=o.br===undefined?(rnd()*12)|0:o.br;u[b+58]=0;u[b+59]=clamp(o.lift===undefined?.3:o.lift)*255;
    const x=o.x||[0,0,0,0];f[i+15]=x[0];f[i+16]=x[1];f[i+17]=x[2];f[i+18]=x[3];this.n++}}
let ST=new Buf(120000), UN=new Buf(120000);    // UN: triangle vertices in the same layout
const stroke=(p,n,t,l,w,lit,sha,o={})=>ST.put(p,n,t,l*.5,w*.5,rgb(lit),rgb(sha),o);
const uv0=[.5,.5,.5,.5];
const under=(p,n,lit,sha,o)=>UN.put(p,n,[1,0,0],0,0,rgb(lit),rgb(sha),{...o,r:uv0,br:0});
let Q=1; // thins the finest strokes on small devices
// ---------- generic painter: strokes laid over any triangle mesh ----------
function mesh(){return{p:[],n:[],f:[],q:[]}}              // f = flow direction, q = free vec per vertex
let _REC=false;
const AO_C=[68,66,102];
function aoCol(p,n,L,S,kk,o){
  if(_REC||kk!==0||o.ao===false||typeof ground!=='function')return[L,S];
  const dy=p[1]-ground(p[0],p[2]);
  if(dy<-.08||dy>.24)return[L,S];
  const cr=(1-sstep(-.02,.24,dy))*sstep(.72,-.15,n[1])*.26;
  return cr>.005?[mixc(L,AO_C,cr),mixc(S,AO_C,cr*.75)]:[L,S];
}
function layMesh(m,tint,o={}){const w=o.w||.03,l=o.l||.14,cover=o.cover||4,kk=o.k||0;
  for(let i=0;i<m.p.length;i+=3){const A=m.p[i],B=m.p[i+1],C=m.p[i+2];
    for(let j=0;j<3;j++){const c=tint(m.p[i+j],m.n[i+j],m.q[i+j],true),ac=aoCol(m.p[i+j],m.n[i+j],c[0],c[1],kk,o);under(m.p[i+j],m.n[i+j],ac[0],ac[1],{k:kk,x:o.x?o.x(m.p[i+j]):undefined})}
    const cr=V.cross(V.sub(B,A),V.sub(C,A)),ar=V.len(cr)*.5;let N=ar*cover/(w*l*.8);N=Math.floor(N)+(rnd()<N%1?1:0);
    for(let s=0;s<N;s++){let a=rnd(),b=rnd();if(a+b>1){a=1-a;b=1-b}const c=1-a-b;const mx=(X)=>[0,1,2].map(d=>X[i][d]*c+X[i+1][d]*a+X[i+2][d]*b);
      const p=mx(m.p),n=V.norm(mx(m.n)),q=m.q[i]?m.q[i].map((_,d)=>m.q[i][d]*c+m.q[i+1][d]*a+m.q[i+2][d]*b):null;let t=mx(m.f);
      t=V.norm(V.sub(t,V.mul(n,V.dot(t,n))));const bt=V.cross(n,t),g=gauss()*(o.jit===undefined?.22:o.jit);t=V.norm(V.add(t,V.mul(bt,g)));
      const T=tint(p,n,q,false);if(!T)continue;const ac=aoCol(p,n,T[0],T[1],kk,o),z=T[2]||1,sm=rr(.6,1.35)*z;
      stroke(p,n,t,l*sm*rr(.8,1.25),w*sm,vary(ac[0],T[3]||8),vary(ac[1],T[3]?T[3]*.7:6),{k:kk,br:typeof o.br==='function'?o.br():o.br,lift:(o.lift||.25)*rr(.4,1.4)+(T[4]||0),x:o.x?o.x(p):undefined})}}}
const quad=(m,a,b,c,d,na,nb,nc,nd,f,qa,qb,qc,qd)=>{m.p.push(a,b,c,a,c,d);m.n.push(na,nb,nc,na,nc,nd);for(let i=0;i<6;i++)m.f.push(Array.isArray(f[0])?f[[0,1,2,0,2,3][i]]:f);m.q.push(qa,qb,qc,qa,qc,qd)};
function tube(path,rad,nu,nv){const m=mesh(),P=[],N=[],F=[];let ref=[0,0,1];
  for(let i=0;i<=nu;i++){const t=i/nu,p=path(t),d=V.norm(V.sub(path(Math.min(1,t+.01)),path(Math.max(0,t-.01))));const u=V.norm(V.cross(ref,d)),v=V.cross(d,u);P.push([]);N.push([]);F.push(d);
    for(let j=0;j<=nv;j++){const a=j/nv*Math.PI*2,r=rad(t,a);P[i].push(V.add(p,V.add(V.mul(u,Math.cos(a)*r),V.mul(v,Math.sin(a)*r))))}}
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const a=V.sub(P[Math.min(nu,i+1)][j],P[Math.max(0,i-1)][j]),b=V.sub(P[i][j==nv?1:j+1],P[i][j==0?nv-1:j-1]);N[i].push(V.norm(V.cross(a,b)))}
  const s=V.dot(N[nu>>1][0],V.sub(P[nu>>1][0],path(.5)))<0?-1:1;
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const n=(a,b)=>V.mul(N[a][b],s),q=(a,b)=>[a/nu,b/nv,0];
    quad(m,P[i][j],P[i+1][j],P[i+1][j+1],P[i][j+1],n(i,j),n(i+1,j),n(i+1,j+1),n(i,j+1),[F[i],F[i+1],F[i+1],F[i]],q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1))}
  return m}
function blob(c,r,bump,flow=[1,0,0],nu=10,nv=14,lo=0){const m=mesh(),P=(i,j)=>{const a=lerp(lo,Math.PI,i/nu)-(0),b=j/nv*Math.PI*2;const th=Math.PI-a;const d=[Math.sin(th)*Math.cos(b),Math.cos(th),Math.sin(th)*Math.sin(b)];const k=1+(bump?bump(d):0);return V.add(c,[d[0]*r[0]*k,d[1]*r[1]*k,d[2]*r[2]*k])};
  const N=(i,j)=>V.norm(V.sub(P(i,j),c).map((v,d)=>v/(r[d]*r[d])));
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)quad(m,P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),N(i,j),N(i+1,j),N(i+1,j+1),N(i,j+1),flow,[0,0,0],[0,0,0],[0,0,0],[0,0,0]);return m}
function block(c,ax,ay,az,j){const s=[];for(let i=0;i<8;i++){const sx=i&1?1:-1,sy=i&2?1:-1,sz=i&4?1:-1;s.push(V.add(c,V.add(V.mul(ax,sx*(1+rr(-j,j))),V.add(V.mul(ay,sy*(1+rr(-j,j))),V.mul(az,sz*(1+rr(-j,j)))))))}
  const m=mesh(),F=(a,b,d,e,f)=>{let n=V.norm(V.cross(V.sub(s[b],s[a]),V.sub(s[e],s[a])));const o=V.sub(V.mul(V.add(V.add(s[a],s[b]),V.add(s[d],s[e])),.25),c);if(V.dot(n,o)<0)n=V.mul(n,-1);quad(m,s[a],s[b],s[d],s[e],n,n,n,n,f,[0,0,0],[0,0,0],[0,0,0],[0,0,0])};
  F(4,5,7,6,ax);F(0,1,3,2,ax);F(0,4,6,2,az);F(1,5,7,3,az);F(2,3,7,6,ax);F(0,1,5,4,ax);return m}
// the parts that move by themselves are recorded once and re-placed every frame
function record(fn){const a=ST,b=UN,p=_REC;_REC=true;ST=new Buf(4000);UN=new Buf(8000);fn();const r=ST;ST=a;UN=b;_REC=p;return r}
// foot, tip, reach, length per unit of reach, phase, quickness, habit (0 straight, 1 curving, 2 arching briar)
const STEMS=[];const plant=(a,b,m,len,ph,w,q)=>{STEMS.push(a[0],a[1],a[2],b[0],b[1],b[2],m,len,ph,w*(1+.12*Math.sin(ph*7.3+a[0]*31)),q);return STEMS.length/11-1};
const gNormal=(f,x,z,e=.05)=>V.norm([f(x-e,z)-f(x+e,z),2*e,f(x,z-e)-f(x,z+e)]);
const asBuf=(f,n)=>({f,u:new Uint8Array(f.buffer),n});

// how the loose layer behaves: slope at which it slips, and how fast heaps sink back to their level (water does, snow does not)
const LOOSE={crumb:.052,level:0};
