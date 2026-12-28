// ---------- what is alive under the chestnut ----------
// the hedgehog. asleep in the heap; uncovered, it uncurls, sniffs about for its supper, and is a ball the moment a hand comes near
class Hog{
  constructor(){[this.x,this.z]=NEST;this.a=.5;this.c=1;this.v=0;this.d=0;this.mode='sleep';this.wait=2;this.t=0;this.sn=0;this.G=1.12;this.lift=0;this.vx=this.vz=0}
  free(x,z){return clearSD(x,z)<-.34&&!MUSH.some(m=>Math.hypot(x-m[0],z-m[1])<m[2]+.20)}
  seek(S){for(let i=0;i<30;i++){const a=this.a+gauss()*1.5,l=rr(.4,1.2),x=this.x+Math.cos(a)*l,z=this.z+Math.sin(a)*l;if(this.free(x,z)&&S.h[S.at(x,z)]<.06&&this.free((x+this.x)/2,(z+this.z)/2))return[x,z]}return null}
  step(dt,S,hand,hv,alarm){this.t+=dt;this.wait-=dt;this.ev=0;const dh=hand?Math.hypot(hand[0]-this.x,hand[1]-this.z):9,lid=S.h[S.at(this.x,this.z)],far=Math.hypot(this.x-NEST[0],this.z-NEST[1]);
    if(this.mode==='sleep'){this.a+=wrapA(.5-this.a)*dt;if(lid<.06&&!alarm){if(this.wait<0&&dh>.9){this.mode='rest';this.wait=rr(.8,1.6);this.ev=1}}else this.wait=rr(.9,1.6)}
    else if(this.mode==='ball'){if(dh<.95)this.wait=rr(1.3,2.2);if(alarm&&dh>.9)this.wait=Math.min(this.wait,.25);if(this.wait<0){this.mode='rest';this.wait=rr(.7,1.4)}}
    else if(dh<.80){this.mode='ball';this.wait=1.8;this.ev=2}
    else if(alarm||lid>.08){this.mode='home';this.to=NEST;if(far<.07){this.mode='sleep';this.wait=2}}
    else if(this.mode==='home')this.mode='rest';
    else if(this.wait<0){if(this.mode==='rest'){this.to=this.seek(S);if(this.to){this.mode='go';this.wait=5}else this.wait=.8}else{this.mode='rest';this.wait=rr(1.2,3.6)}}
    const cu=this.mode==='sleep'||this.mode==='ball'?1:0;this.c+=(cu-this.c)*(1-Math.exp(-dt*(cu?(this.mode==='ball'?15:4):2.6)));
    let want=0;if((this.mode==='go'||this.mode==='home')&&this.c<.35){const l=Math.hypot(this.to[0]-this.x,this.to[1]-this.z);want=this.mode==='home'?Math.min(1.15,.2+l*3):Math.min(.34,.08+l*1.2)*(.6+.4*Math.sin(this.t*1.7));if(l<.06){if(this.mode==='go'){this.mode='rest';this.wait=rr(1.4,3.8)}want=0}else{const w=wrapA(Math.atan2(this.to[1]-this.z,this.to[0]-this.x)+(this.mode==='go'?.35*Math.sin(this.t*2.3):0)-this.a);this.a+=clamp(w*5,-3.4,3.4)*dt;if(Math.abs(w)>1)want*=.35}}
    this.v+=(want-this.v)*(1-Math.exp(-dt*6));let mx=Math.cos(this.a)*this.v,mz=Math.sin(this.a)*this.v;
    // a ball can be nudged along
    if(this.c>.7&&hand&&dh<.42&&hv){const n=[(this.x-hand[0])/(dh||1),(this.z-hand[1])/(dh||1)],p=Math.max(0,Math.min(1.5,hv[0]*n[0]+hv[1]*n[1]))+.4*(1-dh/.42);const c=this.vx*n[0]+this.vz*n[1];if(p>c){this.vx+=n[0]*(p-c)*.4;this.vz+=n[1]*(p-c)*.4}}const f=Math.exp(-dt*3.2);this.vx*=f;this.vz*=f;mx+=this.vx;mz+=this.vz;
    const X=this.x+mx*dt,Z=this.z+mz*dt;if(clearSD(X,Z)<-.30){this.x=X;this.z=Z}else{this.vx=this.vz=0;if(this.mode==='go')this.mode='rest'}this.a+=(this.vx*.8)*dt*this.c;this.d+=this.v*dt;
    for(const m of MUSH){const dx=this.x-m[0],dz=this.z-m[1],l=Math.hypot(dx,dz)||1,r=m[2]*.6+.13;if(l<r){this.x+=dx/l*(r-l)*Math.min(1,dt*10);this.z+=dz/l*(r-l)*Math.min(1,dt*10)}}
    this.sn+=(((this.mode==='rest'||this.mode==='go')&&this.c<.3?1:0)-this.sn)*(1-Math.exp(-dt*3))}
  draw(show){const S=show.snow,R=turnY(this.a),G=this.G,c=this.c,t=this.t,y=ground(this.x,this.z)+(this.mode==='home'?Math.min(.05,S.h[S.at(this.x,this.z)]*.35):0),mv=Math.min(1,this.v*5),br=1+.022*Math.sin(t*(this.mode==='sleep'?1.7:3.2)),bob=.006*mv*Math.abs(Math.sin(this.d*34)),ro=.05*mv*Math.sin(this.d*34)*(1-c);
    const sx=1-.20*c,sy=(1+.10*c)*br,sz=1+.05*c,dn=-.012*c,cr=Math.cos(ro),sr=Math.sin(ro),nod=-.10-.16*this.sn*Math.sin(t*2.1)-.05*this.sn*Math.sin(t*15)+.75*c,yw=.40*this.sn*Math.sin(t*.9+1),cn=Math.cos(-nod),sn=Math.sin(-nod),Y=turnY(yw);
    show.emit(HOG,(id,p)=>{let v,r=q=>q;if(id===0){r=q=>[q[0],cr*q[1]-sr*q[2],sr*q[1]+cr*q[2]];v=r([(p[0]+.02*c)*sx,p[1]*sy+dn,p[2]*sz])}
      else if(id===1){const o=[.095,.090,0];r=q=>Y([cn*q[0]-sn*q[1],sn*q[0]+cn*q[1],q[2]]);const k=1-.42*c,w=r(V.mul(V.sub(p,o),k));v=[o[0]-.085*c+w[0],o[1]-.018*c+w[1]+bob,w[2]]}
      else{const k=id-2,u=((this.d/.15+(k===0||k===3?0:.5))%1+1)%1,sw=(u<.6?lerp(.034,-.034,u/.6):lerp(-.034,.034,sstep(0,1,(u-.6)/.4)))*mv,up=u<.6?0:.020*Math.sin((u-.6)/.4*Math.PI)*mv;v=[p[0]*(1-.3*c)+sw,p[1]+up+.045*c,p[2]*(1-.35*c)]}
      const w=R(V.mul([v[0],v[1]+(id===0?bob:0),v[2]],G));return{p:[this.x+w[0],y+w[1],this.z+w[2]],r:q=>R(r(q))}},id=>id===1?1-sstep(.55,.92,c):id>1?1-sstep(.4,.8,c):1,undefined,G)}
}
const JPERCH=[[LOG[0][0]*.45+LOG[1][0]*.55,surf(...LOG[1])+.20,LOG[0][1]*.45+LOG[1][1]*.55],[POSTS[0][0]+.03,surf(POSTS[0][0],POSTS[0][1])+POSTS[0][2]-.01,POSTS[0][1]],[-3.05,surf(-3.05,2.02)+.42,2.04],[2.35,surf(2.35,wallZ(2.35))+.24,wallZ(2.35)],[.95,surf(.95,wallZ(.95))+.24,wallZ(.95)]];
class Wood extends Place{
  constructor(){super();this.hog=[new Hog()];this.snail=[new Housed(-.35,1.72,1.0,()=>SNAIL,MUSH,.16),new Housed(-1.85,1.62,.85,()=>SNAIL,MUSH,.14)];this.jay=new Flyer(JPERCH,()=>JAY,3,1.12);this.gale=.55;this.lead=1.3;this.nl=1;this.rocks=[[OLD[0],OLD[1],.72],[YNG[0],YNG[1],.18],[LOG[0][0]*.8+LOG[1][0]*.2,LOG[0][1]*.8+LOG[1][1]*.2,.2],[LOG[0][0]*.5+LOG[1][0]*.5,LOG[0][1]*.5+LOG[1][1]*.5,.2],[-3.05,2.02,.27],...Array.from({length:9},(_,i)=>[.3+i*.46,wallZ(.3+i*.46),.16]),...MUSHR()]}
  rim(p,u,s,sp,G){const e=rr(.35,.85);this.leaf([p[0]+u[0]*rr(.3,.7)-u[1]*s*e,G+.16+rr(0,.10),p[1]+u[1]*rr(.3,.7)+u[0]*s*e],[u[0]*sp*rr(.12,.34)-u[1]*s*rr(.2,.7),rr(.45,1.25),u[1]*sp*rr(.12,.34)+u[0]*s*rr(.2,.7)],rr(.55,1.05),rr(.10,.16),rr(.034,.052),2.3,rr(.2,.7))}
  drizzle(x,z){if(rnd()<.45)this.leaf([x,ground(x,z)+rr(.6,1.1),z],[rr(-.1,.2),rr(-1.0,-.7),rr(-.06,.1)],rr(.7,1.0),rr(.11,.17),rr(.036,.054),.2,.7)}
  shed(p,side,tree){if(tree||rnd()<.3)this.leaf(p,[side*rr(.1,.4),rr(-.35,.1),rr(0,.35)],rr(.9,1.6),rr(.10,.16),rr(.034,.050),.55,rr(.5,1))}
  picked(i){this.drop(i,()=>BURR,.074)}
  // it lands, splits, and a nut or two rolls out
  landed(q,hit){if(q.open||q.nut||hit<1.6)return;q.open=1;q.B=()=>OPEN;q.fr=3.2;q.m=[[1,0,0],[0,1,0],[0,0,1]];q.v[0]*=.3;q.v[2]*=.3;q.still=1;for(let k=0;k<2;k++){const a=rr(-.5,3.6),n=this.fling(()=>NUT,.036,[q.p[0]+Math.cos(a)*.10,q.p[1]+.05,q.p[2]+Math.sin(a)*.10],[Math.cos(a)*rr(.5,1),rr(.6,1.1),Math.sin(a)*rr(.5,1)],q.home);n.nut=1;n.fr=1.5}}
  roll(q,dt,h,v){if(q.still){const m=q.m;super.roll(q,dt,h,v);q.m=m}else super.roll(q,dt,h,v)}
  crown(){const k=rnd()<.8?[OLD[0]+rr(-1.8,2.0),surf(...OLD)+rr(1.3,2.2),OLD[1]+rr(-.2,1.2)]:[YNG[0]+rr(-.8,.8),surf(...YNG)+rr(.9,1.6),YNG[1]+rr(-.2,.7)];return k}
  during(dt,g){ // a leaf now and then; a whole crownful when the wind comes
    this.nl-=dt;if(this.nl<0){this.nl=rr(.35,1.3);const p=this.crown();this.leaf(p,[rr(.02,.22),rr(-.62,-.45),rr(.05,.30)],rr(2.6,3.8),rr(.13,.18),rr(.042,.056),.001,.8)}
    if(this.er>=0&&g<0&&rnd()<dt*26){const p=this.crown();this.leaf(p,[rr(.2,.6),rr(-.7,-.3),rr(.1,.5)],rr(1.4,2.4),rr(.12,.18),rr(.04,.056),.1,1)}
    if(g>=0&&g<3.3)for(let i=0,n=dt*560*sstep(0,.5,g)*(1-sstep(2.6,3.3,g));i<n;i++){const x=rr(-4.4,4.3),z=rr(-1.6,3.2);if(isleSD(x,z)>-.3||Math.abs(FRONT(x,z)+.6-g*2.4)>1.6&&rnd()<.8)continue;const v=rr(1.0,1.7),L=rr(.7,1.2);if(isleSD(x-.55*L,z-.2*L)>-.2)continue;this.leaf([x-.55*L,crust(this.snow,x,z)+v*L*.94,z-.2*L],[rr(.4,.75),-v,rr(.1,.3)],L,rr(.11,.18),rr(.038,.056),.02,.8)}
    if(g>=0&&!this.shaken){this.shaken=1;const s=this.stems,f=[];for(let i=0;i<s.n;i++)if(s.s[i*11+10]===4&&!this.gone.has(i))f.push(i);for(let k=0;k<3&&f.length;k++)this.late=[...(this.late||[]),[rr(.2,1.1),f.splice(rnd()*f.length|0,1)[0]]]}if(g<0)this.shaken=0;
    if(this.late){for(const q of this.late){q[0]-=dt;if(q[0]<0)this.drop(q[1],()=>BURR,.074)}this.late=this.late.filter(q=>q[0]>=0)}}
  live(dt,o){const S=this.snow;for(const h of this.hog){h.step(dt,S,o.at,o.hand?o.hv:null,o.alarm);if(h.ev)this.ev.push(h.ev===1?'wake':'huff');
      // now and then the heap stirs, before anyone has found out why
      if(h.mode==='sleep'&&!o.alarm&&S.h[S.at(h.x,h.z)]>.1&&(this.stir=(this.stir||4)-dt)<0){this.stir=rr(4,8);for(let i=0;i<5;i++){const a=rr(0,6.28);this.leaf([h.x+Math.cos(a)*.12,crust(S,h.x,h.z)+.02,h.z+Math.sin(a)*.12],[Math.cos(a)*.35,rr(.3,.6),Math.sin(a)*.35],rr(.4,.6),rr(.10,.15),rr(.034,.048),2.4,.2)}this.ev.push('stir')}}
    for(const s of this.snail)s.step(dt,S,o.at,o.alarm);this.jay.step(dt,o.ray||(o.at?V.sub([o.at[0],0,o.at[1]],EYE):null),o.alarm);if(this.jay.call)this.ev.push('jay')}
  show(){for(const h of this.hog)h.draw(this);for(const s of this.snail)s.draw(this);this.jay.draw(this)}
  beasts(){return[...this.hog.map(c=>['porcospino',c.mode==='sleep'||c.mode==='ball'?'chiuso':c.mode,c.x,c.z]),...this.snail.map(h=>['lumaca',h.in>.5?'chiuso':'fermo',h.x,h.z]),['ghiandaia',this.jay.u<0?'fermo':'vola',this.jay.p[0],this.jay.p[2]]]}
  heard(d){const h=this.hog[0];return{...super.heard(d),hit:this.hit||1,sniff:h.sn*(1-h.c),walk:h.v}}
}
// mushrooms are painted on the other thread; their places are worked out again here
function MUSHR(){if(!MUSH.length){for(const m of[[-1.10,1.35,.155],[-.84,1.52,.10],[-1.32,1.62,.075],[2.30,1.30,.13],[2.52,1.12,.085],[-2.10,.95,.105],[-1.92,1.14,.070],[-.55,-.05,.15],[1.72,-.22,.14],[.30,2.35,.14],[.05,.62,.07],[.36,1.62,.06],[1.02,.30,.06]])MUSH.push(m)}return MUSH.map(m=>[m[0],m[1],m[2]*.7])}
const HINT=v=>[lerp(-2.3,1.9,softRamp(v,.4)),1.30-.45*Math.sin(v*Math.PI)],newShow=()=>new Wood(),newSound=(c,o)=>new WoodSound(c,o);
