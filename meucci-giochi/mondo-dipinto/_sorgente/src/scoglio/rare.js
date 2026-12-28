// ---------- the rare thing at the rocks: dolphins pass between the stacks and the pool ----------
let DOLPH;
const DL=.86,DN=9;                                      // length, and into how many slices it bends
const dgirth=u=>u<.30?.034+.066*Math.pow(clamp((u-.03)/.27),.62):.100*Math.pow(clamp(1-(u-.30)/.68),.88)*(1+.10*Math.sin((u-.3)*5))+.006;   // u: 0 beak, 1 tail
function dolphinBody(){const X=u=>DL*(.5-u),id=x=>clamp(Math.floor((.5-x/DL)*DN),0,DN-1),o={x:p=>[id(p[0]),0,0,0]},B=['#66798F','#3A4570'],M=['#9FAEB9','#6C779C'],W=['#F1EDE2','#A9B3CF'];
  layMesh(tube(t=>[X(.045+t*.90),.012*Math.sin(t*3.1),0],(t,a)=>dgirth(.045+t*.90)*DL*(1+.10*Math.abs(Math.sin(a))),40,16),(p,n)=>{const u=.5-p[0]/DL,s=n[1]+.35*Math.sin(u*6.5-.4)*(u<.8?1:.4);return s>.30?B:s>-.28?(noise(p[0]*30,p[1]*40)>.2?['#B3BEC4','#7C86A8']:M):W},{w:.021,l:.085,cover:8,jit:.07,lift:.25,...o});
  // beak, melon, eye
  layMesh(blob([X(.020),-.014,0],[.066,.016,.019],null,[1,0,0],6,10),(p,n)=>n[1]>.15?B:W,{w:.014,l:.04,cover:7,...o});for(const s of[-1,1]){stroke([X(.135),.010,s*.062],[.2,.2,s],[1,0,0],.017,.015,'#23222E','#20223A',{lift:.6,br:12,x:[1,0,0,0]});stroke([X(.075),-.010,s*.036],[.3,.1,s],V.norm([1,-.12,0]),.060,.007,'#4C566E','#33395E',{lift:.6,x:[0,0,0,0]})}
  // the fin on the back leans to the tail; the flippers; the flukes lie flat
  for(let k=0;k<11;k++){const u=k/10,h=.165*Math.pow(1-u,.8)*(u<.12?.8:1)+.02;for(const z of[-1,1])stroke([X(.40+.15*u)-h*.40,.072+h*.40,z*.007],[0,.05,z],V.norm([-.72,1,0]),h*1.08,.030,vary(B[0],5),vary(B[1],5),{lift:.3,x:[id(X(.47)),0,0,0]})}
  for(const s of[-1,1]){for(let k=0;k<5;k++)stroke([X(.27+.018*k)-.035,-.050-.010*k,s*(.075+.012*k)],V.norm([0,1,s*.4]),V.norm([-.9,-.35,s*.85]),.125-.012*k,.022,vary(B[0],6),vary(B[1],5),{lift:.3+.05*k,x:[id(X(.28)),0,0,0]});
    for(let k=0;k<7;k++){const u=k/6;stroke([X(.955+.030*u)-.010,.004,s*(.020+.060*(1-u)+.012)],[0,1,0],V.norm([-.55-.5*u,0,s*(1-.45*u)]),.165-.070*u,.030,vary(B[0],6),vary(B[1],5),{lift:.3+.04*k,x:[DN-1,0,0,0]})}}}
class Dolphin{
  // P: the line it keeps under the water, seen from above. humps: [where, half width, how high]. a leap has a height over the sea, a breath only shows the back
  constructor(P,humps,G,v,late){this.w=new Trail(P);this.H=humps;this.G=G;this.v=v;this.s=-late;this.in=new Uint8Array(DN);this.t=0}
  y(s){let y=-.30;for(const[c,w,h]of this.H){const u=(s-c)/w;y=Math.max(y,h>.1?h+.0-(h+.12)*u*u:-.30+(h+.30)*Math.exp(-u*u*1.6))}return SEA+y}
  pos(s){const p=this.w.at(s);if(s<0){const a=this.w.way(0);p[0]+=Math.cos(a)*s;p[1]+=Math.sin(a)*s}if(s>this.w.len){const a=this.w.way(this.w.len),e=s-this.w.len;p[0]+=Math.cos(a)*e;p[1]+=Math.sin(a)*e}return[p[0],(this.y(s-.05)+2*this.y(s)+this.y(s+.05))/4,p[1]]}
  step(dt,show){this.t+=dt;this.s+=this.v*dt;const E=[];this.out=0;for(let k=0;k<DN;k++){const p=this.pos(this.s+(.5-(k+.5)/DN)*DL*this.G),o=p[1]>SEA-.02?1:0;if(isleSD(p[0],p[2])>-.45){this.in[k]=0;continue}if(o)this.out++;if(o!==this.in[k]){this.in[k]=o;const big=this.H.some(h=>h[2]>.1&&Math.abs(this.s-h[0])<h[1]*1.5),n=big?(o?9:15):3;for(let i=0;i<n;i++){const a=rr(0,TAU),r=rr(.02,.09)*this.G,h=big?(o?1:1.35):.55;show.puff([p[0]+Math.cos(a)*r,SEA+.03,p[2]+Math.sin(a)*r],[Math.cos(a)*rr(.1,.7)*h+(o?.4:.2)*Math.cos(this.w.way(this.s)),rr(.5,1.9)*h,Math.sin(a)*rr(.1,.6)*h],rr(.35,.62),rr(.03,.08),rr(.013,.028),4.4)}
        if(k===0||k===DN-1||k===4){show.ring(p[0],p[2],big?.24:.13)}if(k===0)E.push(o?(big?'burst':'blow'):(big?'plunge':''))}}
    for(const e of E)if(e)show.ev.push(e);this.x=this.pos(this.s)[0];return this.s>this.w.len+DL}
  draw(show){const G=this.G,L=[],c0=this.pos(this.s),d0=V.norm(V.sub(this.pos(this.s+.30*G),this.pos(this.s-.30*G))),RG=.5;for(let k=0;k<DN;k++){const u=(.5-(k+.5)/DN)*DL,p=this.pos(this.s+u*G),a=this.pos(this.s+u*G+.05),b=this.pos(this.s+u*G-.05);p[1]+=(k>5?.020*(k-5)/3*Math.sin(this.t*9):0)*G;const f=V.norm(V.mix(V.norm(V.sub(a,b)),d0,RG)),pr=V.add(c0,V.mul(d0,u*G));for(let i=0;i<3;i++)p[i]=lerp(p[i],pr[i],RG);const z=V.norm([-f[2],0,f[0]]),y=V.cross(z,f);L.push([p,f,y,z,u,p[1]>SEA-.13*G&&isleSD(p[0],p[2])<-.42?1:0])}
    show.emit(DOLPH,(id,p)=>{const[c,f,y,z,u]=L[id],r=v=>[0,1,2].map(d=>f[d]*v[0]+y[d]*v[1]+z[d]*v[2]),w=r([(p[0]-u)*G,p[1]*G,p[2]*G]);return{p:V.add(c,w),r}},id=>L[id][5],undefined,G)}
}
class Pod{
  constructor(){this.t=0;const A=[[4.35,.10],[3.55,-.55],[2.70,-1.15],[1.95,-1.72],[1.45,-2.10]],B=A.slice().reverse().map(p=>[p[0]+.10,p[1]-.16]),C=B.map(p=>[p[0]-.12,p[1]+.30]);
    this.q=[new Dolphin(A,[[.55,.26,.045],[1.95,.74,.50],[3.25,.26,.045]],1,1.55,1.7)];this.then=[[6.0,()=>[new Dolphin(B,[[.75,.26,.045],[2.15,.78,.54]],1,1.65,.5),new Dolphin(C,[[.95,.22,.035],[2.35,.60,.34]],.66,1.60,.62)]]]}
  step(dt,show){this.t+=dt;this.q=this.q.filter(d=>!d.step(dt,show));if(this.then.length&&this.t>this.then[0][0])this.q.push(...this.then.shift()[1]());if(!this.q.length&&!this.then.length&&!(show.rings||[]).length)this.gone=1}
  get look(){return[2.45,.4,-1.15]}
  draw(show){for(const d of this.q)d.draw(show)}
}
// a ring of foam that opens on the water and goes out
Pool.prototype.ring=function(x,z,R){(this.rings||(this.rings=[])).push({x,z,R,a:0,q:Array.from({length:14},(_,i)=>({a:i/14*TAU+rr(-.2,.2),k:rr(.75,1.1),l:rr(.06,.13),w:rr(.014,.026),L:rgb(vary(pick(['#F8F8F1','#E6F1EC','#CFE6E0']),4)),S:rgb(vary('#A6C6D6',4)),r:[rnd(),rnd(),.1,rnd()],b:rnd()*8|0}))})};
Pool.prototype.foam=function(D){for(const g of this.rings||[]){const u=g.a/1.9,R=g.R*(.35+1.1*(1-(1-u)*(1-u))),v=sstep(0,.08,u)*(1-sstep(.45,1,u));if(v<.04)continue;for(const q of g.q){const r=R*q.k,x=g.x+Math.cos(q.a)*r,z=g.z+Math.sin(q.a)*r*.9;if(isleSD(x,z)>-.4||seaSD(x,z)>-.05)continue;D.put([x,SEA+.014,z],[0,1,0],[-Math.sin(q.a),0,Math.cos(q.a)],q.l*.5,q.w*.5*(1-.4*u),q.L,q.S,{k:10,x:[v,0,0,0],r:q.r,br:q.b,lift:.5})}}};
Pool.prototype.rare=function(dt,o){this.rarely(dt,o,!o.alarm&&!o.down,()=>new Pod());if(this.rings){for(const g of this.rings)g.a+=dt;this.rings=this.rings.filter(g=>g.a<1.9)}};
