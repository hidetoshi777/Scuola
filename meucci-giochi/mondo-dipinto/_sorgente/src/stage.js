// ---------- the carp swim real circuits, always forward; `up` only lifts them towards the light ----------
const RING=[ // centre, radii, direction, phase, laps per loop, depth risen, depth at rest, tail beats per loop
  {c:[.42,-.16],r:[1.42,.78],d:-1,a:.675,n:1,y:-.29,z:-.72,b:12},{c:[1.02,.42],r:[1.20,.70],d:1,a:.690,n:1,y:-.45,z:-.74,b:14},
  {c:[-.05,.35],r:[1.15,.88],d:-1,a:1.02,n:1,y:-.60,z:-.80,b:13},{c:[1.75,-.10],r:[.95,.78],d:1,a:.10,n:1,y:-.62,z:-.80,b:14},{c:[.10,.75],r:[.80,.55],d:1,a:.80,n:1,y:-.40,z:-.70,b:20}];
RING.forEach(R=>{const N=400,s=[0];for(let i=1;i<=N;i++){const p=i/N*TAU,q=(i-1)/N*TAU;s.push(s[i-1]+Math.hypot(R.r[0]*(Math.cos(p)-Math.cos(q)),R.r[1]*(Math.sin(p)-Math.sin(q))))}R.s=s;R.len=s[N];
  R.at=u=>{u=(u%1+1)%1*R.len;let a=0,b=N;while(b-a>1){const m=a+b>>1;R.s[m]<=u?a=m:b=m}return(a+(u-R.s[a])/(R.s[b]-R.s[a]))/N*TAU}});
function school(t,up){const F=new Float32Array(32),G=new Float32Array(32),w=TAU/LOOP;
  RING.forEach((R,i)=>{const L=FISH[i].L,a=R.at(R.d*(R.n*t/LOOP)+R.a),c=Math.cos(a),s=Math.sin(a),A=R.r[0],B=R.r[1];const u=sstep(i*.08,.68+i*.08,up);
    const x=R.c[0]+A*c,z=R.c[1]+B*s,dx=-A*s*R.d,dz=B*c*R.d,k=A*B/Math.pow(A*A*s*s+B*B*c*c,1.5);
    F.set([x,Math.max(lerp(R.z,R.y,u)+.025*Math.sin(2*w*t+i*2),bed(x,z)+.15*L),z,Math.atan2(dz,dx)],i*4);
    G.set([w*R.b*t+i*1.9,R.d*Math.min(.62,k*L*.40),L,.62],i*4)});return{F,G}}
// ---------- the gesture ----------
const HAND=[[-1.45,-.10],[-.3,-.34],[1.2,-.48],[2.45,-.26],[2.68,.26],[1.6,.36],[.2,.42],[-1.15,.52],[-1.28,1.02],[-.2,1.22],[1.0,1.30],[2.05,1.10]];
function handRaw(u){const n=HAND.length-1,x=clamp(u)*n,i=Math.min(n-1,x|0),f=x-i,g=k=>HAND[clamp(k,0,n)];return[0,1].map(d=>{const a=g(i-1)[d],b=g(i)[d],c=g(i+1)[d],e=g(i+2)[d];return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-e)*f*f+(3*b-a-3*c+e)*f*f*f)})}
const HL=[0];for(let i=1;i<=600;i++){const a=handRaw((i-1)/600),b=handRaw(i/600);HL.push(HL[i-1]+Math.hypot(a[0]-b[0],a[1]-b[1]))}
function handAt(u){const s=clamp(u)*HL[600];let a=0,b=600;while(b-a>1){const m=a+b>>1;HL[m]<=s?a=m:b=m}return handRaw((a+(s-HL[a])/(HL[b]-HL[a]||1))/600)}
// ---------- everything that is alive ----------
class Show extends Scene{
  constructor(){super();this.snow=new Snow();this.t=0;this.up=0;this.wind=0;this.shake=0;this.hare=-1;this.since=99;this.dust=[];this.dy=new Buf(6000);this.pv=new Float32Array(HN).fill(1);this.pt=new Float32Array(HN).fill(1);this.wait=2.6;this.speed=0;this.look=0;this.ev=[];this.stir=0;this.openv=0;this.stems=new Stems();this.shoal=null;this.bird=null;this.rustle=0}
  // call the wind now
  breeze(){const S=this.snow;if(S.gust>=0)return;S.touched=true;S.startGust()}
  step(dt,hand,o={}){const S=this.snow;this.ev=[];this.t+=dt;
    // reeds and branches give way under the finger, and shed a little snow
    const B=this.stems;B.step(dt,o.ray);this.rustle=B.rustle;for(const i of B.hits){if(rnd()>.34||i<0)continue;const s=B.s,q=i*11,u=rr(.55,1);this.puff([lerp(s[q],s[q+3],u),lerp(s[q+1],s[q+4],u),lerp(s[q+2],s[q+5],u)+.05],[B.side[i]*rr(.1,.5),rr(-.1,.35),rr(0,.35)],rr(.4,.75),rr(.03,.07),rr(.014,.026),2.4)}
    // the other gesture: snow sinks back under the hand
    if(o.lay){this.since=0;this.last=null;if(o.lay!==true){const p=o.lay,m=S.lay(p);for(let i=0,n=m>8?dt*230:0;i<n;i++){const a=rr(0,TAU),r=Math.sqrt(rnd())*.8,x=p[0]+Math.cos(a)*r,z=p[1]+Math.sin(a)*r;if(isleSD(x,z)<-.3)this.puff([x,rr(.45,.95),z],[rr(-.12,.22),rr(-1.0,-.6),rr(-.06,.12)],rr(.5,.8),rr(.028,.06),rr(.018,.032),.5)}
        const l=this.lp||p;o.sp=Math.hypot(p[0]-l[0],p[1]-l[1])/dt*.4;this.lp=p}hand=null}else this.lp=null;
    // hand
    let sp=0;if(hand){if(this.last){const a=this.last,d=Math.hypot(hand[0]-a[0],hand[1]-a[1]);sp=d/dt;if(d>1e-4&&pondSD(hand[0],hand[1])<.6){S.wipe(a,hand,this.R||.80);const f=S.h[S.at(hand[0]+(hand[0]-a[0])/d*.7,hand[1]+(hand[1]-a[1])/d*.7)];
          const n=Math.min(9,d*70*sstep(.03,.12,f));for(let i=0;i<n;i++){const ux=(hand[0]-a[0])/d,uz=(hand[1]-a[1])/d,s=rnd()<.5?-1:1,e=rr(.35,.85);this.puff([hand[0]+ux*rr(.3,.7)-uz*s*e,.14+rr(0,.08),hand[1]+uz*rr(.3,.7)+ux*s*e],[ux*sp*rr(.10,.32)-uz*s*rr(.2,.8),rr(.5,1.35),uz*sp*rr(.10,.32)+ux*s*rr(.2,.8)],rr(.35,.65),rr(.035,.085),rr(.018,.036),3.6)}}}
      this.last=hand;this.since=0}else{this.last=null;if(!o.lay)this.since+=dt;else sp=Math.min(4,o.sp||0)}
    this.speed+=(sp-this.speed)*Math.min(1,dt*10);
    if(S.touched){if(S.gust<0){this.k2=((this.k2||0)+1)&3;if(!o.live)S.settle(dt);else if(this.k2&1)S.settle(dt*2);if(S.lying&&S.refill(dt)){if(this.pt.some(v=>v<1)&&this.hare<0)this.hare=-.12}else if(!hand&&!o.lay&&this.since>this.wait&&this.hare<0)S.startGust()}else if(S.blow(dt)&&this.pt.some(v=>v<1))this.hare=-.12}
    // wind
    const g=S.gust,wt=g>=0?sstep(0,.9,g)*(1-.75*sstep(2.6,3.8,g)):0;this.wind+=(wt-this.wind)*Math.min(1,dt*(wt>this.wind?3:1.7));if(g<0&&this.wind<.0004)this.wind=0;
    if(g>=0&&g<3.3){const fx=-2.9+g*2.4;for(let i=0,n=dt*760*sstep(0,.5,g)*(1-sstep(2.7,3.3,g));i<n;i++){const z=rr(-1.7,2.4),x=fx+rr(-1.6,.7);this.puff([x,surf(x,z)*sstep(-.1,.4,pondSD(x,z))+.10+Math.abs(gauss())*.16,z],[rr(2.0,3.4),rr(-.06,.16),rr(-.25,.35)],rr(.55,1.15),rr(.13,.36),rr(.014,.034),.12)}
      for(let i=0,n=dt*85*sstep(.3,.9,g)*(1-sstep(1.6,2.4,g));i<n;i++){const T=trunkPath(1);this.puff([T[0]+rr(-.7,1.2),T[1]+rr(.2,1.0),T[2]+rr(-.3,.4)],[rr(.9,1.9),rr(-.5,-.1),rr(-.1,.5)],rr(.8,1.5),rr(.06,.16),rr(.014,.030),.9)}}
    // openness -> carp, robin, sound
    if(!o.live||!this.k2||S.gust>=0||!S.touched)this.openv=S.touched?S.open():0;this.up+=(this.openv-this.up)*(1-Math.exp(-dt*(this.openv>this.up?1.15:1.0)));this.look+=((this.openv>.12&&g<0?1:0)-this.look)*(1-Math.exp(-dt*2.2));
    // prints vanish with their snow; the hare writes them again
    for(let i=0;i<HN;i++){const[x,z]=HP(i/(HN-.5));if(pondSD(x,z)<.1){const k=S.at(x,z);if(S.h[k]<.06||Math.hypot(S.dx[k],S.dz[k])>.12)this.pt[i]=0}this.pv[i]+=(this.pt[i]-this.pv[i])*(1-Math.exp(-dt*(this.pt[i]?26:14)));if(Math.abs(this.pv[i]-this.pt[i])<.004)this.pv[i]=this.pt[i]}
    if(this.hare>-.5){const b0=Math.floor(this.hare*(HN-.5)+.02);this.hare+=dt/3.15;const b1=Math.floor(this.hare*(HN-.5)+.02);if(b1!==b0){if(b1>=0&&b1<HN)this.pt[b1]=1;this.ev.push('pad');const[x,z]=HP(Math.max(0,b1/(HN-.5)));if(this.hare<1.02)for(let i=0;i<9;i++)this.puff([x+rr(-.08,.08),surf(x,z)+.02,z+rr(-.05,.05)],[rr(-.5,.5),rr(.3,.8),rr(-.3,.3)],rr(.25,.45),rr(.03,.06),rr(.012,.024),3.4)}
      if(this.hare>.93&&this.hare<1.02)this.stir=1;if(this.hare>1.2){this.hare=-1;this.pt.fill(1)}}
    if(this.shoal){const p=o.at,wet=p&&pondSD(p[0],p[1])<-.12&&S.h[S.at(p[0],p[1])]<.05&&this.up>.12;const v=this.lw&&p?Math.hypot(p[0]-this.lw[0],p[1]-this.lw[1])/dt:0;this.ws=(this.ws||0)+(v-(this.ws||0))*Math.min(1,dt*6);this.lw=p;this.shoal.step(dt,{up:this.up,finger:wet&&!o.lay?p:null,speed:this.ws,tap:wet&&o.tap});if(this.shoal.bolt)this.ev.push('bolt')}
    if(ROBIN&&o.live){const b=this.bird||(this.bird=new Bird());b.step(dt,{ray:o.ray,at:o.at,down:o.down,busy:S.gust>=0||this.hare!==-1});for(const e of b.ev){this.ev.push(e);const p=e==='flit'?b.a:b.p;for(let i=0;i<(e==='flit'?12:5);i++)this.puff([p[0]+rr(-.07,.07),p[1]+rr(0,.05),p[2]+rr(-.04,.08)],[rr(-.45,.45),rr(.1,.6),rr(-.1,.4)],rr(.35,.6),rr(.03,.06),rr(.014,.026),2.8)}}
    this.rare(dt,o);this.weather(dt,o);
    this.stir*=Math.exp(-dt*4.4);this.shake+=(this.stir-this.shake)*Math.min(1,dt*9);if(this.shake<.0004)this.shake=0;
    for(const q of this.dust){q.a+=dt;q.v[1]-=q.g*dt;q.p[0]+=q.v[0]*dt;q.p[1]+=q.v[1]*dt+(q.g<1?.10*Math.sin(q.a*5+q.h)*dt:0);q.p[2]+=q.v[2]*dt}
    this.dust=this.dust.filter(q=>q.a<q.life&&q.p[1]>-.02)}
  compose(){const D=this.dy,w=TAU/LOOP,t=this.t;D.n=0;
    // robin: breath, small glances, and a long look down once the ice is clear
    const br=1+.018*Math.sin(w*27*t),gl=Math.sin(w*2*t+.6),turn=.42*sstep(.35,.6,gl)-.35*sstep(.4,.7,-gl),cs=Math.cos(turn*(1-this.look)),sn=Math.sin(turn*(1-this.look)),dn=this.look*.42,cd=Math.cos(dn),sd=Math.sin(dn),tail=.10*Math.pow(Math.max(0,Math.sin(w*9*t)),12);
    const N=[-.067,.160,0],b=this.bird||(this.bird=new Bird());{const hd=b.fly?0:clamp(b.head-turn*(1-Math.min(1,Math.abs(b.head)*2)),-1.1,1.1),hc=Math.cos(hd),hs=Math.sin(hd),c=Math.cos(b.yaw),s=Math.sin(b.yaw),pit=b.pit-(b.hop?.25*Math.sin(b.hop*Math.PI):0),pc=Math.cos(pit),ps=Math.sin(pit),fa=.15+1.05*Math.sin(b.flap)*Math.min(1,b.span*1.2),up=[0,(b.hop?.05*Math.sin(b.hop*Math.PI):0),0];
      const LB=(id,p)=>id||(p[1]>.150&&p[0]<.0||p[0]<-.115&&p[1]>.13?8:p[0]>.09?9:0);this.emit(ROBIN,(id,p,l)=>{const head=l===8,wing=id===1||id===2,sg=id===1?1:-1,fc=Math.cos(fa),fs=Math.sin(fa);const w=v=>{let[x,y,z]=v;[x,y]=[pc*x+ps*y,-ps*x+pc*y];return[c*x+s*z,y,-s*x+c*z]};
        const r0=v=>{let[x,y,z]=v;if(wing)return[x,fc*y+sg*fs*z,fc*z-sg*fs*y];if(!head)return v;[x,z]=[hc*x+hs*z,-hs*x+hc*z];const cd=Math.cos(this.look*.3),sd=Math.sin(this.look*.3);[x,y]=[cd*x+sd*y,-sd*x+cd*y];return[x,y,z]};
        const q=wing?V.add([-.012,.125,sg*.058],r0(V.mul(p,.55+.45*b.span))):head?V.add(N,r0(V.sub(p,N))):[p[0],p[1]*br+(l===9?tail*(p[0]-.09)*4:0),p[2]*br];return{p:V.add(V.add(b.p,up),w(q)),r:v=>w(r0(v))}},id=>id===1||id===2?sstep(.04,.3,b.span):1,LB)}
    // hare
    if(this.hare!==-1){const u=this.hare,b=u*(HN-.5),ph=(b%1+1)%1,[x,z]=HP(u),[x2,z2]=HP(u+.01),h=Math.atan2(-(z2-z),x2-x),ch=Math.cos(h),sh=Math.sin(h);
      const hop=.135*Math.pow(Math.sin(Math.PI*ph),.9),pit=.26*Math.cos(TAU*(ph-.02))*(.4+.6*Math.sin(Math.PI*ph))-.04,gather=Math.cos(TAU*(ph-.08)),y=surf(clamp(x,-4.4,4.4),z)+.165+hop,cp=Math.cos(pit),sp=Math.sin(pit);
      const fore=.25+1.0*Math.sin(TAU*(ph+.02)),hind=-.35-1.05*Math.sin(TAU*(ph+.02)),ear=.02+.40*Math.sin(Math.PI*ph);
      const J={0:[[0,0,0],0],1:[[.128,.072,0],-pit*.75],2:[[.158,.108,0],-pit*.7+ear],7:[[.095,.030,0],-pit*.2],3:[[.095,-.035,0],fore],4:[[.095,-.035,0],fore-.28],5:[[-.105,-.020,0],hind],6:[[-.105,-.020,0],hind+.22]};
      const vis=sstep(-.07,.03,u)*(1-sstep(1.07,1.16,u));
      if(vis>.01)this.emit(HARE,(id,p)=>{const[o,a]=J[id],ca=Math.cos(a),sa=Math.sin(a);const r=v=>{let[X,Y,Z]=v;[X,Y]=[ca*X-sa*Y,sa*X+ca*Y];[X,Y]=[cp*X-sp*Y,sp*X+cp*Y];return[ch*X+sh*Z,Y,-sh*X+ch*Z]};const lo=[ca*p[0]-sa*p[1]+o[0],sa*p[0]+ca*p[1]+o[1],p[2]+o[2]];const q=[cp*lo[0]-sp*lo[1],sp*lo[0]+cp*lo[1],lo[2]];const G=1.12;return{p:[x+G*(ch*q[0]+sh*q[2]),y+G*q[1],z+G*(-sh*q[0]+ch*q[2])],r}},vis)}
    this.marks(D);if(this.guest)this.guest.draw(this);if(this.sky)this.sky.draw(this);
    // loose snow
    for(const q of this.dust){const k=q.a/q.life,v=sstep(0,.18,k)*(1-sstep(.55,1,k)),d=V.norm(q.v),n=V.norm([-.25,.75,.6]);D.put(q.p,V.norm(V.sub(n,V.mul(d,V.dot(n,d)))),d,q.l*.5,q.w*.5,q.L,q.S,{k:10,x:[v,0,0,0],r:q.r,br:q.b,lift:.3})}
    for(let i=0;i<PRINTS.n;i++){const t=PRINTS.f[i*FL+17],j=Math.round(t*(HN-.5));PRINTS.f[i*FL+16]=1-this.pv[j]}
    return{t:this.t%LOOP,wind:this.wind+this.air(),sky:this.sky,shake:this.shake,fish:this.shoal?this.shoal.out():school(this.t%LOOP,this.up),snow:this.snow,stems:this.stems,dyn:D}}
}
// what the ear should know about this instant
Show.prototype.heard=function(down){const E=this.ev,b=this.bird;return{rain:this.sky?this.sky.k:0,speed:this.speed,open:this.openv,wind:this.wind,shake:Math.min(1.2,this.shake+this.rustle*1.3),up:this.up,hand:down,pad:E.includes('pad'),flit:E.includes('flit'),bolt:E.includes('bolt'),cross:b&&b.scared,birdx:b?clamp(b.p[0]/5,-.8,.8):0,padx:this.hare*1.4-.7,ev:E,vx:this.guest?clamp(this.guest.x/5,-.8,.8):0}};
Show.prototype.idle=function(){return{t:0,fish:school(0,0),snow:this.snow}};
const HINT=v=>[lerp(-1.1,2.1,softRamp(v,.4)),.35-.35*Math.sin(v*Math.PI)],newShow=()=>{const s=new Show();s.R=.72;s.wait=2.4;s.shoal=new Shoal();return s},newSound=(c,o)=>new Sound(c,o);
// ---------- the film script ----------
const FILM={dt:1/60,n:LOOP*60,down:1.35,go:1.55,end:6.75,lift:9.3,
  hand(t){return t>=this.go&&t<this.lift?handAt(softRamp((t-this.go)/(this.end-this.go))):null},
  dot(t){const a=sstep(this.down-.35,this.down+.1,t)*(1-sstep(this.lift-.05,this.lift+.45,t));return a>0?{p:handAt(softRamp((t-this.go)/(this.end-this.go))),a}:null}};
