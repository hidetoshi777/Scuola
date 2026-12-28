// ---------- what is alive in the pool ----------
const wet=(S,x,z)=>S.h[S.at(x,z)]>.075;
// a shore crab. it lives under a stone, walks sideways, picks at the rock, shows its claws and is gone when a hand is near
class Crab{
  constructor(i,size,yaw){this.i=i;this.G=size;this.a=yaw;this.home(i);this.wait=rr(.6,1.8)+i*.35;this.v=0;this.d=0;this.up=0;this.eat=0;this.dir=0;this.go=0;this.beat=1;this.ph=rr(0,6)}
  home(i){this.i=i;this.x=STONES[i][0];this.z=STONES[i][1];this.mode='in';this.wait=rr(2,5);this.v=0}
  free(S,x,z,hand){if(clearSD(x,z)>-.30||S.h[S.at(x,z)]>.05)return 0;for(const s of STONES)if(Math.hypot(x-s[0],z-s[1])<s[2]+.20)return 0;for(const c of this.mates)if(c!==this&&c.mode!=='in'&&Math.min(Math.hypot(x-c.x,z-c.z),c.to?Math.hypot(x-c.to[0],z-c.to[1]):9)<.55)return 0;return!hand||Math.hypot(x-hand[0],z-hand[1])>.95}
  seek(S,hand){for(let i=0;i<30;i++){const a=rr(0,TAU),l=rr(.45,1.15),x=this.x+Math.cos(a)*l,z=this.z+Math.sin(a)*l;if(this.free(S,x,z,hand)&&this.free(S,(x+this.x)/2+Math.cos(a)*.1,(z+this.z)/2+Math.sin(a)*.1,null)|(this.free(S,x,z,hand)&&i>18))return[x,z]}return null}
  hole(){let b=0,d=9;STONES.forEach((s,i)=>{if(this.mates.some(c=>c!==this&&c.i===i))return;const l=Math.hypot(s[0]-this.x,s[1]-this.z);if(l<d){d=l;b=i}});return b}
  step(dt,S,hand,alarm){const dh=hand?Math.hypot(hand[0]-this.x,hand[1]-this.z):9;this.fled=0;this.wait-=dt;
    if(this.mode==='in'){if(this.wait<0){const t=!alarm&&dh>1.25?this.seek(S,hand):null;if(t){this.to=t;this.mode='out'}else this.wait=.4}return}
    const drown=wet(S,this.x,this.z);if(this.mode!=='flee'&&(alarm||dh<.72||drown)){this.mode='flee';this.fled=dh<1?1:0;this.i=this.hole()}
    this.up+=((dh<1.15&&!alarm?1:0)-this.up)*(1-Math.exp(-dt*(dh<1.15?11:2.2)));
    let goal=null,want=0;
    if(this.mode==='flee'){const s=STONES[this.i];goal=[s[0],s[1]];want=drown&&!alarm?1.1:2.0;if(Math.hypot(goal[0]-this.x,goal[1]-this.z)<.05){this.home(this.i);return}}
    else if(this.mode==='out'){goal=this.to;const l=Math.hypot(goal[0]-this.x,goal[1]-this.z);this.beat-=dt;if(this.beat<-rr(.2,.9))this.beat=rr(.4,1.1);want=this.beat>0?Math.min(.62,.12+l*2):0;if(l<.05){this.mode='rest';this.wait=rr(2.5,7)}}
    else if(this.wait<0){this.to=rnd()<.8?this.seek(S,hand):null;if(this.to)this.mode='out';else{this.mode='flee';this.i=this.hole()}}
    this.v+=(want-this.v)*(1-Math.exp(-dt*(want>this.v?9:14)));
    if(goal){const w=Math.atan2(goal[1]-this.z,goal[0]-this.x);let e=wrapA(w-this.a),s=1;if(Math.abs(e)>Math.PI/2){e=wrapA(e+Math.PI);s=-1}this.a+=clamp(e*7,-6,6)*dt;const m=this.v*dt;this.x+=Math.cos(w)*m;this.z+=Math.sin(w)*m;this.d+=m*s;
      if(this.mode!=='flee')for(const q of STONES){const x=this.x-q[0],z=this.z-q[1],l=Math.hypot(x,z)||1,r=q[2]+.10;if(l<r){const k=(r-l)*Math.min(1,dt*8);this.x+=x/l*k;this.z+=z/l*k}}}
    else if(dh<1.6)this.a+=clamp(wrapA(Math.atan2(hand[1]-this.z,hand[0]-this.x)-Math.PI/2-this.a)*3,-2.4,2.4)*dt;                                                     // it turns to face you
    this.eat+=((this.mode==='rest'&&dh>1.4?1:0)-this.eat)*(1-Math.exp(-dt*3))}
  draw(show){if(this.mode==='in')return;const t=show.t+this.ph,R=turnY(this.a),G=this.G,e=.07,gx=(ground(this.x+e,this.z)-ground(this.x-e,this.z))/(2*e),gz=(ground(this.x,this.z+e)-ground(this.x,this.z-e))/(2*e),mv=Math.min(1,this.v*5),br=.004*Math.sin(t*2.6),gy=ground(this.x,this.z);
    const st=k=>{const u=((this.d/.13+((k*3)%4)/4)%1+1)%1;return u<.6?[lerp(.5,-.5,u/.6),0]:[lerp(-.5,.5,sstep(0,1,(u-.6)/.4)),Math.sin((u-.6)/.4*Math.PI)]};
    show.emit(CRAB,(id,p)=>{let v=p.slice(),r=q=>q;if(id===0)v[1]+=br+.010*mv*Math.sin(this.d*48);
      else if(id<9){const s=id&1?1:-1,k=(id-1)>>1,[sw,l]=st(k+(s<0?2:0)),an=s*(.30*sw*s*mv+.45*l*mv),c=Math.cos(an),n=Math.sin(an),px=s*.09,py=.062,x=v[0]-px,y=v[1]-py;r=q=>[c*q[0]-n*q[1],n*q[0]+c*q[1],q[2]];v=[px+c*x-n*y+sw*.022*mv,py+n*x+c*y,v[2]]}
      else{const s=id===9?1:-1,ea=this.eat*Math.pow(Math.max(0,Math.sin(t*1.5+(s>0?0:2.4))),3),an=-(this.up*.85+ea*.30),yw=-s*(ea*.42-this.up*.35),c=Math.cos(an),n=Math.sin(an),cy=Math.cos(yw),sy=Math.sin(yw),o=[s*.09,.058,.060];r=q=>{const y=c*q[1]-n*q[2],z=n*q[1]+c*q[2];return[cy*q[0]+sy*z,y,-sy*q[0]+cy*z]};const w=r([v[0]-o[0],v[1]-o[1],v[2]-o[2]]);v=[o[0]+w[0],o[1]+w[1]+br,o[2]+w[2]]}
      const w=R(V.mul(v,G));return{p:[this.x+w[0],gy+w[1]+(w[0]*gx+w[2]*gz)*.8+.006,this.z+w[2]],r:q=>R(r(q))}},1,undefined,G)}
}
// where the gull of the stacks likes to stand
const PERCH=[stackTop(0),stackTop(1),stackTop(2),[-3.72,0,2.62],[3.75,0,.95]].map((p,i)=>i<3?p:[p[0],ground(p[0],p[2])+.01,p[2]]);
class Pool extends Place{
  constructor(){super();this.crab=[new Crab(0,.92,.4),new Crab(2,1.05,-.5),new Crab(3,.80,.2)];for(const c of this.crab)c.mates=this.crab;this.herm=[new Housed(-.75,1.42,1.0,()=>HERMIT,STONES),new Housed(1.05,1.20,.86,()=>HERMIT,STONES)];this.gull=new Flyer(PERCH,()=>GULL);this.surf=new Surf(SW,SD,.66,900,3.7,(x,z)=>SEA);this.wash=0;this.gale=.30;this.lead=1.5}
  // water jumps higher and falls faster than snow
  rim(p,u,s,sp,G){const e=rr(.35,.85);this.puff([p[0]+u[0]*rr(.3,.7)-u[1]*s*e,G+.16+rr(0,.06),p[1]+u[1]*rr(.3,.7)+u[0]*s*e],[u[0]*sp*rr(.12,.34)-u[1]*s*rr(.2,.8),rr(.6,1.7),u[1]*sp*rr(.12,.34)+u[0]*s*rr(.2,.8)],rr(.3,.55),rr(.025,.065),rr(.013,.026),5.2)}
  drizzle(x,z){this.puff([x,ground(x,z)+rr(.4,.8),z],[rr(-.05,.1),rr(-2.0,-1.3),rr(-.05,.05)],rr(.3,.45),rr(.05,.10),rr(.010,.018),.5)}
  during(dt,g){const s=this.surf;if(this.er>=0&&g<0&&this.er<this.lead){const u=sstep(0,this.lead,this.er);s.s=lerp(-1.3,-.25,u);s.a=u}else if(g>=0){s.s=g*2.4-.25;s.a=1-sstep(2.7,3.5,g)}else s.a*=Math.exp(-dt*3);
    this.wash+=((g>=0?1:0)-this.wash)*(1-Math.exp(-dt*(g>=0?3:.55)));
    // where the lip meets rock it throws a little water up
    if(g>=0&&g<3)for(let i=0,n=dt*420;i<n;i++){const y=rr(-3.2,3.2),d=s.D,l=s.s/s.k+.34*noise(y*.9+SW[0],3.1),x=SW[0]+d[0]*l-d[2]*y,z=SW[1]+d[2]*l+d[0]*y;if(isleSD(x,z)>-.4)continue;const G=ground(x,z),up=sstep(-.12,.14,G-SEA);if(G>SEA+.30||rnd()>.25+up)continue;this.puff([x,Math.max(G,SEA)+.08,z],[d[0]*rr(.4,1.3),rr(.5,1.1)+up*rr(0,1.1),d[2]*rr(.4,1.3)],rr(.35,.6),rr(.03,.07),rr(.014,.028),4.6)}}
  live(dt,o){const S=this.snow;for(const c of this.crab){c.step(dt,S,o.at,o.alarm);if(c.fled)this.ev.push('dash')}for(const h of this.herm)h.step(dt,S,o.at,o.alarm);this.gull.step(dt,o.ray||(o.at?V.sub([o.at[0],0,o.at[1]],EYE):null),o.alarm);if(this.gull.call)this.ev.push('gull')}
  show(D){for(const c of this.crab)c.draw(this);for(const h of this.herm)h.draw(this);this.gull.draw(this);this.surf.draw(this.dy,this);this.foam(D)}
  beasts(){return[...this.crab.map(c=>['granchio',c.mode,c.x,c.z]),...this.herm.map(h=>['paguro',h.in>.5?'chiuso':'fuori',h.x,h.z]),['gabbiano',this.gull.u<0?'fermo':'vola',this.gull.p[0],this.gull.p[2]]]}
  heard(d){return{...super.heard(d),wash:this.wash,run:this.crab.reduce((a,c)=>a+(c.mode!=='in'?c.v:0),0)}}
}
const HINT=v=>[lerp(-2.5,1.6,softRamp(v,.4)),1.25-.40*Math.sin(v*Math.PI)],newShow=()=>new Pool(),newSound=(c,o)=>new SeaSound(c,o);
