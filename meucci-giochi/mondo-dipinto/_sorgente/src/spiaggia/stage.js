// ---------- what is alive on the beach ----------
const ROCK=[[AMPH[0]-.18,AMPH[1]+.08,.15],[AMPH[0]+.12,AMPH[1]-.06,.13],[-2.98,1.76,.13]], SEAWARD=Math.atan2(-IN[1],-IN[0]);
// a hatchling. it climbs out, finds the brightest edge of the world, and does not stop until it is wet
class Turtle{
  constructor(i){this.i=i;this.wait=.4+i*rr(.55,.85);this.u=0;this.mode='nest';this.x=NEST[0]+gauss()*.10;this.z=NEST[1]+gauss()*.09;this.a=SEAWARD+gauss()*1.1;this.v=0;this.d=rr(0,1);this.ph=rr(0,6);this.pace=rr(.34,.56);this.G=rr(1.22,1.38);this.vis=0;this.px=this.pz=0;this.mk=0;this.rest=rr(2,5)}
  step(dt,show,hand,hv){const S=show.snow;this.ph+=dt;this.ev=0;if(this.mode==='nest'){this.wait-=dt;if(this.wait<0){this.mode='rise';this.ev=1}return}
    if(this.mode==='rise'){this.u+=dt/.9;this.vis=sstep(0,.35,this.u);if(this.u>=1){this.mode='run';this.vis=1}return}
    const d=seaD(this.x,this.z);if(this.mode==='swim'){this.sw+=dt;this.vis=1-sstep(.7,1.9,this.sw);this.v+=(.55-this.v)*dt*2;this.a+=wrapA(SEAWARD+.3*Math.sin(this.ph)-this.a)*dt*2;this.x+=Math.cos(this.a)*this.v*dt;this.z+=Math.sin(this.a)*this.v*dt;this.d+=this.v*dt;if(this.vis<=.01||isleSD(this.x,this.z)>-.5)this.mode='gone';return}
    if(d<-.04||d<show.tide.s-.1){this.mode='swim';this.sw=0;this.ev=2;return}
    const dh=hand?Math.hypot(hand[0]-this.x,hand[1]-this.z):9;let goal=SEAWARD+.42*Math.sin(this.ph*.8+this.i),go=.62+.38*Math.sin(this.ph*2.1+this.i*2);this.rest-=dt;if(this.rest<0){go=0;if(this.rest<-rr(.4,1.1))this.rest=rr(1.6,4.5)}
    if(dh<.85){const w=Math.atan2(this.z-hand[1],this.x-hand[0]);goal+=wrapA(w-goal)*sstep(.85,.35,dh)*.8;go=Math.max(go,.9)}
    for(const o of show.turtles)if(o!==this&&o.mode==='run'){const dx=this.x-o.x,dz=this.z-o.z,l=Math.hypot(dx,dz)||1;if(l<.30){this.x+=dx/l*(.30-l)*dt*3.4;this.z+=dz/l*(.30-l)*dt*3.4}}for(const q of ROCK){const dx=this.x-q[0],dz=this.z-q[1],l=Math.hypot(dx,dz)||1,r=q[2]+.10;if(l<r+.12)goal+=wrapA(Math.atan2(dz,dx)-goal)*.5*sstep(r+.12,r,l);if(l<r){this.x+=dx/l*(r-l)*dt*9;this.z+=dz/l*(r-l)*dt*9}}
    if(clearSD(this.x+Math.cos(goal)*.3,this.z+Math.sin(goal)*.3)>.6&&d>.9)goal=SEAWARD;
    this.a+=clamp(wrapA(goal-this.a)*3,-2.6,2.6)*dt;this.v+=(this.pace*go-this.v)*(1-Math.exp(-dt*6));
    // the hand carries them along a little, if it insists
    if(hand&&hv&&dh<.38){const n=[(this.x-hand[0])/(dh||1),(this.z-hand[1])/(dh||1)],p=Math.max(0,Math.min(1.6,hv[0]*n[0]+hv[1]*n[1])),c=this.px*n[0]+this.pz*n[1];if(p>c){this.px+=n[0]*(p-c)*.5;this.pz+=n[1]*(p-c)*.5}}const f=Math.exp(-dt*5);this.px*=f;this.pz*=f;
    this.x+=(Math.cos(this.a)*this.v+this.px)*dt;this.z+=(Math.sin(this.a)*this.v+this.pz)*dt;const E=isleSD(this.x,this.z);if(E>-.7){this.x*=1-dt*.4;this.z*=1-dt*.4}this.d+=this.v*dt;
    if(this.d-this.mk>.042){this.mk=this.d;show.track(this,Math.round(this.d/.042)&1?1:-1)}}
  draw(show){if(this.vis<.02)return;const S=show.snow,G=this.G,e=.06,sw=this.mode==='swim',cx=Math.cos(this.a),cz=Math.sin(this.a),y0=sw?SEA+.0:crust(S,this.x,this.z),mv=Math.min(1,this.v*4+(this.mode==='rise'?.8:0)),k=this.d/.135*Math.PI+(this.mode==='rise'?this.ph*7:0),R=turnY(this.a+.10*mv*Math.sin(k)),pit=sw?-.10:Math.atan2(crust(S,this.x+cx*e,this.z+cz*e)-crust(S,this.x-cx*e,this.z-cz*e),2*e)*.7+(this.mode==='rise'?.75*(1-this.u):0),cp=Math.cos(pit),sp=Math.sin(pit),y=y0-(this.mode==='rise'?.075*(1-this.u):0)-(sw?.05*sstep(.2,1.6,this.sw):0)+.004*mv*Math.abs(Math.sin(k))+(sw?.008*Math.sin(this.ph*5):0);
    show.emit(TURT,(id,p)=>{let v=p,r=q=>q;if(id===1){const u=.22*Math.sin(this.ph*1.3)*(1-mv*.6),c=Math.cos(u),s=Math.sin(u);r=q=>[c*q[0]-s*q[2],q[1],s*q[0]+c*q[2]];const w=r([p[0]-.07,p[1],p[2]]);v=[w[0]+.07,w[1]+.004,w[2]]}
      else if(id>1){const s=id&1?-1:1,fr=id<4,q0=Math.sin(k+(s>0?0:Math.PI)+(fr?0:Math.PI)),u=s*(fr?.62:.40)*q0*mv,l=(fr?.26:.12)*Math.max(0,Math.cos(k+(s>0?0:Math.PI)+(fr?0:Math.PI)))*mv,c=Math.cos(u),n=Math.sin(u),o=fr?[.045,.024,s*.046]:[-.045,.018,s*.040],cl=Math.cos(l),sl=Math.sin(l);r=q=>{const yy=cl*q[1]+sl*s*q[2],zz=cl*q[2]-sl*s*q[1];return[c*q[0]+n*zz,yy,-n*q[0]+c*zz]};const w=r(V.sub(p,o));v=V.add(o,w)}
      const T=q=>R([cp*q[0]-sp*q[1],sp*q[0]+cp*q[1],q[2]]),w=T(V.mul(v,G));return{p:[this.x+w[0],y+w[1]+.003,this.z+w[2]],r:q=>T(r(q))}},this.vis,undefined,G)}
}
// the plover runs, stops dead, looks, picks something up, runs
class Plover{
  constructor(){this.x=.15;this.z=2.15;this.a=0;this.v=0;this.d=0;this.wait=1;this.mode='stand';this.t=0;this.pk=0;this.hd=0;this.G=1.12}
  ok(x,z){return isleSD(x,z)<-.75&&seaD(x,z)>.22&&seaD(x,z)<2.4&&!ROCK.some(r=>Math.hypot(x-r[0],z-r[1])<r[2]+.15)}
  step(dt,show,hand,alarm){this.t+=dt;this.wait-=dt;this.ev=0;const dh=hand?Math.hypot(hand[0]-this.x,hand[1]-this.z):9,wet=seaD(this.x,this.z)<show.tide.s+.45||seaD(this.x,this.z)<show.wash.s+.08,sc=dh<1.05;
    if((sc||wet)&&(this.mode!=='run'||this.wait<-1||(sc&&!this.sc))){let b=null,m=-9;for(let i=0;i<26;i++){const a=rr(0,TAU),l=rr(.6,1.5),x=this.x+Math.cos(a)*l,z=this.z+Math.sin(a)*l;if(!wet&&!this.ok(x,z)||isleSD(x,z)>-.7)continue;const q=(hand?Math.min(2,Math.hypot(x-hand[0],z-hand[1])):0)+(wet?seaD(x,z)*1.5:0)+rnd()*.4;if(q>m){m=q;b=[x,z]}}if(b){this.to=b;this.mode='run';this.wait=2;this.fast=1;if(sc&&!this.sc)this.ev=1}}
    this.sc=sc;if(this.mode==='stand'){if(this.wait<0){for(let i=0;i<12;i++){const a=this.a+gauss()*1.6,l=rr(.35,1.1),x=this.x+Math.cos(a)*l,z=this.z+Math.sin(a)*l;if(this.ok(x,z)&&(!hand||Math.hypot(x-hand[0],z-hand[1])>1.2)){this.to=[x,z];this.mode='run';this.wait=3;this.fast=0;break}}if(this.mode==='stand')this.wait=.5}else{if(this.pk<=0&&rnd()<dt*.55)this.pk=1;if(rnd()<dt*1.1)this.ht=rr(-.9,.9)}}
    let want=0;if(this.mode==='run'){const l=Math.hypot(this.to[0]-this.x,this.to[1]-this.z);want=Math.min(this.fast?1.75:.95,.15+l*5);this.ht=0;const w=wrapA(Math.atan2(this.to[1]-this.z,this.to[0]-this.x)-this.a);this.a+=clamp(w*12,-11,11)*dt;if(Math.abs(w)>1.2)want*=.3;if(l<.05){this.mode='stand';this.wait=rr(.7,2.8)}}
    this.v+=(want-this.v)*(1-Math.exp(-dt*(want>this.v?12:20)));this.x+=Math.cos(this.a)*this.v*dt;this.z+=Math.sin(this.a)*this.v*dt;this.d+=this.v*dt;this.pk=Math.max(0,this.pk-dt*2.1);this.hd+=((this.ht||0)-this.hd)*(1-Math.exp(-dt*13));if(this.d-(this.mk||0)>.075){this.mk=this.d;show.track(this,Math.round(this.d/.075)&1?1:-1,1)}}
  draw(show){const y=crust(show.snow,this.x,this.z),G=this.G,R=turnY(this.a),mv=Math.min(1,this.v*3),k=this.d/.125*Math.PI,pe=Math.sin(Math.min(1,this.pk)*Math.PI),pit=-.95*pe-.10*mv+.02*Math.sin(this.t*2.4),c=Math.cos(pit),s=Math.sin(pit),H=turnY(this.hd),bob=.004*mv*Math.sin(k*2);
    show.emit(PLOV,(id,p)=>{let v,r;if(id>1){const q=.62*mv*Math.sin(k+(id===3?Math.PI:0)),a=Math.cos(q),b=Math.sin(q);r=u=>[a*u[0]-b*u[1],b*u[0]+a*u[1],u[2]];const w=r([p[0],p[1]-.112,p[2]]);v=[w[0],w[1]+.112+.018*mv*Math.max(0,Math.cos(k+(id===3?Math.PI:0))),w[2]]}else{const o=[0,.115,0];let q=p;r=u=>[c*u[0]-s*u[1],s*u[0]+c*u[1],u[2]];if(id===1){const n=[.080,.17,0];q=V.add(n,H(V.sub(p,n)));const r0=r;r=u=>r0(H(u));v=V.add(o,r0(V.sub(q,o)))}else v=V.add(o,r(V.sub(q,o)));v=[v[0],v[1]+bob,v[2]]}
      const w=R(V.mul(v,G));return{p:[this.x+w[0],y+w[1],this.z+w[2]],r:u=>R(r(u))}},1,undefined,G)}
}
// a sheet of water over the sand. s is how far up the beach its lip has come; the strokes ride in and out with it
class Tide{
  constructor(n,lipShare,half,big){this.s=0;this.a=0;this.q=[];const d=IN,L=[-d[1],d[0]];for(let i=0;i<n;i++){const lip=i<n*lipShare,y=rr(-half,half);let x=SHO[0]+L[0]*y,z=SHO[1]+L[1]*y;for(let k=0;k<3;k++){const e=seaD(x,z);x-=d[0]*e;z-=d[1]*e}const f=lip?1:Math.pow(rnd(),1.15),k=clamp(f+gauss()*.12),c=lip?foamTint():k>.86?[pick(['#E9E3CF','#DDE6DA','#E3D6BC']),pick(['#A9AAC2','#A2B0C6'])]:k>.45?[pick(['#D3E7DE','#BEDDD6','#C9E2DA']),pick(['#9DBBCC','#92B3C8'])]:[pick(['#A9D2CF','#95C6C8','#B4D8D2']),pick(['#7FA6BF','#8DB0C6'])];if(!lip&&rnd()<.05){c[0]='#F8EDDD';c[1]='#B3C3D6'}
      this.q.push({x,z,y,f,b:lip?Math.abs(gauss())*.11:0,lip,l:lip?rr(.10,.22):rr(.26,.46)*big,w:lip?rr(.030,.060):rr(.075,.125)*big,L:rgb(vary(c[0],4)),S:rgb(vary(c[1],5)),r:[rnd(),rnd(),.1,rnd()],br:(rnd()*8)|0,h:rr(0,6.28),j:gauss()*(lip?.35:.25)})}}
  draw(D,show){if(this.a<.02)return;const S=show.snow,t=show.t,d=IN;for(const q of this.q){const w=.20*noise(q.y*1.1,7+this.s*.3)+.07*Math.sin(q.y*3.3+t*.9),s=q.lip?this.s+w-q.b:lerp(-.12,this.s+w-.08,q.f);if(s<-.22)continue;const x=q.x+d[0]*s,z=q.z+d[1]*s;if(isleSD(x,z)>-.34)continue;const y=s<0?SEA:Math.max(crust(S,x,z),SEA-.02),v=this.a*(q.lip?1-sstep(.10,.30,q.b)*.5:sstep(1.02,.90,q.f)*.4+.6)*sstep(-.22,-.05,s);if(v<.04)continue;
      const lift=.055*Math.exp(-(((this.s+w-s)/.13)**2))*Math.min(1,this.a*1.2),c=Math.cos(q.j),n=Math.sin(q.j),T=[-d[1]*c+d[0]*n,0,d[0]*c+d[1]*n],g=.10*Math.sin(q.h+t*2.6);D.put([x,y+.012+lift+.005*Math.sin(q.h+t*3),z],V.norm([g,1,g*.6]),T,q.l*.5,q.w*.5,q.L,q.S,{k:10,x:[v,0,0,0],r:q.r,br:q.br,lift:q.lip?.5:.2+.2*q.r[0]})}}
}
class Beach extends Place{
  constructor(){super();this.turtles=[];this.done=false;this.plov=new Plover();this.whelk=[new Housed(-1.0,.30,.78,()=>WHELK,ROCK,.8)];this.wash=new Tide(1250,.30,3.9,.9);this.tide=new Tide((Q<1)?2300:3300,.16,4.1,(Q<1)?1.5:1.3);this.gale=.13;this.lead=1.7;this.tr=[];this.back=9;this.bd=0;this.rocks=ROCK}
  rim(p,u,s,sp,G){const e=rr(.35,.8);this.puff([p[0]+u[0]*rr(.3,.7)-u[1]*s*e,G+.14+rr(0,.06),p[1]+u[1]*rr(.3,.7)+u[0]*s*e],[u[0]*sp*rr(.10,.28)-u[1]*s*rr(.2,.6),rr(.35,.95),u[1]*sp*rr(.10,.28)+u[0]*s*rr(.2,.6)],rr(.3,.55),rr(.022,.050),rr(.012,.024),4.2)}
  drizzle(x,z){this.puff([x,ground(x,z)+rr(.35,.8),z],[rr(-.03,.08),rr(-1.5,-1.0),rr(-.04,.06)],rr(.3,.5),rr(.03,.06),rr(.010,.020),.5)}
  track(o,s,bird){if(this.tr.length>640)this.tr.shift();const n=s*(bird?.018:.052),c=Math.cos(o.a),q=Math.sin(o.a),x=o.x-q*n-c*(bird?0:.02),z=o.z+c*n-q*(bird?0:.02);if(seaD(x,z)<.03)return;this.tr.push({x,z,a:o.a+(bird?0:s*.9),v:0,l:bird?.030:.042,w:bird?.014:.018,r:[rnd(),rnd(),.1,rnd()],b:12+(rnd()*4|0)})}
  splash(x,z,n,h){for(let i=0;i<n;i++){const a=rr(0,TAU);this.puff([x+Math.cos(a)*.04,SEA+.04,z+Math.sin(a)*.04],[Math.cos(a)*rr(.1,.4),rr(.3,.7)*h,Math.sin(a)*rr(.1,.4)],rr(.25,.42),rr(.022,.045),rr(.010,.020),4);const c=foamTint(),q=this.dust[this.dust.length-1];if(q){q.L=rgb(c[0]);q.S=rgb(c[1])}}}
  during(dt,g){const W=this.wash,T=this.tide,ph=(this.t/6.8)%1,run=ph<.34?sstep(0,.34,ph):1-sstep(.34,1,ph);let up=lerp(-.16,.40,run)*(1+.25*Math.sin(this.t*.31));
    // the sea draws its breath first, then comes all the way
    if(this.er>=0&&g<0){this.bd+=(1-this.bd)*dt*2}else this.bd*=Math.exp(-dt*1.6);W.s=up-.30*this.bd;W.a=(.35+.65*sstep(0,.25,run))*(1-.6*this.bd);
    if(g>=0){this.back=0;T.s=Math.max(-.1,(g*2.4-.12)/TK);T.s=6.3*(1-Math.exp(-T.s/4.6))*1.12;T.a=sstep(0,.25,g);this.top=T.s;W.a=1;W.s=Math.max(W.s,.25*sstep(0,.2,g))}else if(this.back<4){this.back+=dt;const u=this.back/3.0;T.s=lerp(this.top,-.15,sstep(0,1,u));T.a=1-sstep(.55,1,u)}else{T.s=-1;T.a=0}
    if(g>=0)for(let i=0,n=dt*170;i<n;i++){const q=T.q[rnd()*T.q.length*.2|0],s=T.s-.05,x=q.x+IN[0]*s,z=q.z+IN[1]*s;if(isleSD(x,z)>-.4)continue;this.splash(x,z,1,1);const p=this.dust[this.dust.length-1];if(p){p.p[1]=crust(this.snow,x,z)+.07;p.v[0]+=IN[0]*.6;p.v[2]+=IN[1]*.6}}}
  live(dt,o){const S=this.snow,nest=S.h[S.at(NEST[0],NEST[1])];
    if(!this.done&&nest<.055&&!o.alarm&&S.touched){this.open=(this.open||0)+dt;if(this.open>.5){this.done=true;this.turtles=Array.from({length:(Q<1)?12:15},(_,i)=>new Turtle(i));this.ev.push('wake')}}else if(!this.done)this.open=0;
    if(this.done&&!S.touched&&!this.turtles.length)this.done=false;
    if(!this.done&&!o.alarm&&nest>.1&&(this.stir=(this.stir===undefined?3:this.stir)-dt)<0){this.stir=rr(3,6);for(let i=0;i<9;i++){const a=rr(0,TAU),r=rr(.02,.14);this.puff([NEST[0]+Math.cos(a)*r,crust(S,...NEST)-.02,NEST[1]+Math.sin(a)*r],[Math.cos(a)*.2,rr(.3,.7),Math.sin(a)*.2],rr(.3,.5),rr(.025,.05),rr(.012,.022),3)}this.ev.push('stir')}
    for(const t of this.turtles){t.step(dt,this,o.at,o.hand?o.hv:null);if(t.ev===1){this.ev.push('out');for(let i=0;i<5;i++){const a=rr(0,TAU);this.puff([t.x+Math.cos(a)*.05,ground(t.x,t.z)+.04,t.z+Math.sin(a)*.05],[Math.cos(a)*.3,rr(.3,.7),Math.sin(a)*.3],rr(.3,.45),rr(.022,.04),rr(.011,.02),3.6)}}if(t.ev===2){this.ev.push('plip');this.splash(t.x,t.z,6,.8)}}
    this.turtles=this.turtles.filter(t=>t.mode!=='gone');
    // the sea waits for the last of them
    if(this.turtles.some(t=>t.mode!=='swim'))this.since=Math.min(this.since,this.wait-1.8);
    this.plov.step(dt,this,o.at,o.alarm);if(this.plov.ev)this.ev.push('peep');for(const w of this.whelk)w.step(dt,S,o.at,o.alarm);
    for(const m of this.tr){m.v=Math.min(1,m.v+dt*5);if(o.hand&&Math.hypot(m.x-o.hand[0],m.z-o.hand[1])<.62||seaD(m.x,m.z)<Math.max(this.tide.s,this.wash.s)+.05)m.out=1;if(m.out)m.v-=dt*9}this.tr=this.tr.filter(m=>m.v>0)}
  show(D){for(const m of this.tr){const y=crust(this.snow,m.x,m.z)+.006;D.put([m.x,y,m.z],[-.35,.9,.1],[Math.cos(m.a),0,Math.sin(m.a)],m.l*.5,m.w*.5,TRK[0],TRK[1],{k:10,x:[m.v,0,0,0],r:m.r,br:m.b,lift:.3})}
    for(const t of this.turtles)t.draw(this);this.plov.draw(this);for(const w of this.whelk)w.draw(this);this.wash.draw(this.dy,this);this.tide.draw(this.dy,this)}
  beasts(){return[...this.turtles.map(t=>['tartarughina',t.mode,t.x,t.z]),['fratino',this.plov.mode==='stand'?'fermo':'corre',this.plov.x,this.plov.z],...this.whelk.map(h=>['paguro',h.in>.5?'chiuso':'fermo',h.x,h.z])]}
  heard(d){const n=this.turtles.filter(t=>t.mode==='run').length;return{...super.heard(d),wash:clamp((this.wash.s+.2)/.6)*(1-this.bd),tide:this.tide.a*Math.min(1,Math.max(0,this.tide.s)/2),back:this.back<4?1:0,feet:n}}
}
const TRK=[rgb('#AB8C76'),rgb('#776E94')];
const HINT=v=>[lerp(-3.1,.1,softRamp(v,.4)),.75+.30*Math.sin(v*Math.PI)],newShow=()=>new Beach(),newSound=(c,o)=>new BeachSound(c,o);
