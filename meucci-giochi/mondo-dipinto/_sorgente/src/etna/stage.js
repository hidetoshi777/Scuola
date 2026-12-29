// ---------- what is alive in the grove ----------
const NOFISH={F:new Float32Array(32),G:new Float32Array(32)};
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
// height of whatever lies on the ground here: earth, or ash if the ash is still there
const crust=(S,x,z)=>ground(x,z)+S.h[S.at(x,z)]*(x>BOX.x0&&x<BOX.x1&&z>BOX.z0&&z<BOX.z1?1:0)+(x>BOX.x0&&x<BOX.x1&&z>BOX.z0&&z<BOX.z1?0:baseSnow(x,z));
const bare=(S,x,z)=>clearSD(x,z)<-.18&&S.h[S.at(x,z)]<.045;
// a green lizard. it lives in the wall, comes out when there is warm earth to lie on, and is gone when a hand is near.
// its body follows the line its head has drawn, so it always bends the way it ran
class Lizard{
  constructor(x,side){this.hx=x;this.side=side;this.z0=wallZ(x);this.home();this.wait=rr(1.2,2.6)+side*2.2}
  home(){this.x=this.hx;this.z=this.z0-.20;this.a=Math.PI/2;this.tr=[];for(let i=0;i<100;i++)this.tr.push([this.x,this.z-i*.012]);this.mode='in';this.v=0;this.d=0;this.turn=0;this.beat=0;this.run=0;this.q=0;this.wait=rr(3,7)}
  back(s){const i=Math.min(this.tr.length-1.001,s/.012),k=i|0,f=i-k,a=this.tr[k],b=this.tr[k+1];return[lerp(a[0],b[0],f),lerp(a[1],b[1],f)]}
  seek(S,hand){let best=null,bs=-1e9;for(let i=0;i<40;i++){const x=rr(-2.7,2.2),z=rr(-.6,2.3);if(this.mate&&this.mate.mode!=='in'&&Math.min(Math.hypot(x-this.mate.x,z-this.mate.z),this.mate.to?Math.hypot(x-this.mate.to[0],z-this.mate.to[1]):9)<.95)continue;if(!bare(S,x,z)||!bare(S,x+.2,z)||!bare(S,x-.2,z))continue;const dh=hand?Math.hypot(x-hand[0],z-hand[1]):3,q=Math.min(dh,2.2)*1.4-Math.abs(Math.hypot(x-this.x,z-this.z)-1.0)*.8+rnd()*.9-2.6*sstep(-.24,.05,fbm(x*1.3,z*1.5,2)-.55*sstep(-.5,.15,clearSD(x,z)));if(dh>1.1&&q>bs){bs=q;best=[x,z]}}return best}
  step(dt,S,hand,alarm){const dh=hand?Math.hypot(hand[0]-this.x,hand[1]-this.z):9;this.fled=0;this.wait-=dt;
    if(this.mode==='in'){if(this.wait<0){const t=!alarm&&(!hand||Math.hypot(hand[0]-this.hx,hand[1]-this.z0)>1.3)?this.seek(S,hand):null;if(t){this.to=t;this.mode='out';this.run=.45}else this.wait=.5}return}
    if(this.mode!=='flee'&&(alarm||dh<.85)){this.mode='flee';this.fled=1}
    let want=0,goal=null;
    if(this.mode==='flee'){goal=this.z<this.z0+.42&&Math.abs(this.x-this.hx)<.14?[this.hx,this.z0-1]:[this.hx,this.z0+.34];want=3.1;if(this.z<this.z0-.95){this.home();return}}
    else if(this.mode==='out'){goal=this.to;const l=Math.hypot(goal[0]-this.x,goal[1]-this.z);this.run-=dt;if(this.run<-rr(.15,.9))this.run=rr(.18,.5);want=this.run>0?Math.min(1.5,.35+l*2.2):0;if(this.z<this.z0+.6)want=1.1;if(l<.10){this.mode='bask';this.wait=rr(5,11)}}
    else{if(this.wait<0){const t=rnd()<.75?this.seek(S,hand):null;if(t){this.to=t;this.mode='out';this.run=.3}else{this.mode='flee'}}if(S.h[S.at(this.x,this.z)]>.075)this.mode='flee'}
    this.v+=(want-this.v)*(1-Math.exp(-dt*(want>this.v?14:18)));
    if(goal){const w=wrapA(Math.atan2(goal[1]-this.z,goal[0]-this.x)+.34*Math.sin(this.d*17)-this.a);this.a+=clamp(w*9,-9,9)*dt*Math.min(1,this.v*1.5)}
    const m=this.v*dt;if(m>1e-5){this.x+=Math.cos(this.a)*m;this.z+=Math.sin(this.a)*m;this.d+=m;const h=this.tr[0],l=Math.hypot(this.x-h[0],this.z-h[1]);this.lead=l;
      // lay the line down in even steps
      let n=Math.floor(l/.012);for(let i=1;i<=n;i++)this.tr.unshift([h[0]+(this.x-h[0])*i*.012/l,h[1]+(this.z-h[1])*i*.012/l]);if(this.tr.length>100)this.tr.length=100}
    // looking about: quick, then still
    this.beat-=dt;if(this.beat<0){this.beat=rr(.7,2.4);this.look=this.v>.2?0:rr(-.65,.65);this.nod=rnd()<.4?rr(.1,.28):0}
    this.turn+=((this.v>.2?0:this.look||0)-this.turn)*(1-Math.exp(-dt*13));this.q+=((this.v>.2?0:this.nod||0)-this.q)*(1-Math.exp(-dt*9))}
  draw(show){if(this.mode==='in')return;const S=show.snow,t=show.t,J={},G=1.18,y=(p)=>crust(S,p[0],Math.max(p[1],wallZ(p[0])+.26))+.040;let d=0;const br=this.v<.1?1+.05*Math.sin(t*5.2+this.side):1;
    const frame=(d0,l)=>{const a=this.back(d0*G),b=this.back((d0+l)*G),ya=y(a),yb=y(b),c=Math.atan2(a[1]-b[1],a[0]-b[0]),p=Math.atan2(ya-yb,l*G);return{o:[a[0],ya,a[1]],c,p}};
    J[0]=frame(0,.085);J[0].c+=this.turn;J[0].p+=this.q;for(let k=1;k<9;k++){J[k]=frame(d,LSEG[k]);d+=LSEG[k]}
    const leg=(k,seg,at,ph)=>{const f=frame(at,.05),u=((this.d/.17+ph)%1+1)%1,st=u<.6,sw=st?lerp(.62,-.62,u/.6):lerp(-.62,.62,sstep(0,1,(u-.6)/.4)),mv=Math.min(1,this.v*4);this.mv=mv;J[k]={...f,sw:sw*mv,up:st?0:.022*Math.sin((u-.6)/.4*Math.PI)*mv}};
    leg(9,1,.055,0);leg(10,1,.055,.5);leg(11,3,.225,.5);leg(12,3,.225,0);
    show.emit(LIZ,(id,p)=>{const j=J[id],cp=Math.cos(j.p),sp=Math.sin(j.p),c=Math.cos(j.c),s=Math.sin(j.c),q=j.sw?(id&1?1:-1)*j.sw:0,cq=Math.cos(q),sq=Math.sin(q),sz=id===9||id===11?.030:id>9?-.030:0;
      const r=v=>{let[x,Y,z]=v;if(q)[x,z]=[cq*x+sq*z,-sq*x+cq*z];[x,Y]=[cp*x-sp*Y,sp*x+cp*Y];return[c*x-s*z,Y,s*x+c*z]};let P=p;if(id>8)P=[p[0],p[1],p[2]-sz];else if(id>0&&id<4)P=[p[0],p[1]*br,p[2]*br];
      const w=V.mul(r(P),G),e=id>8?[-s*sz*G,0,c*sz*G]:[0,0,0];return{p:[j.o[0]+w[0]+e[0],j.o[1]+w[1]+(j.up||0),j.o[2]+w[2]+e[2]],r}},1,undefined,G)}
}
// one butterfly. it keeps to the trees while the meadow is covered, and goes from flower to flower when it is not
class Moth{
  constructor(i){this.i=i;this.p=[i?1.6:-2.4,2.3,i?.9:-.9];this.v=[0,0,0];this.yaw=0;this.ph=rr(0,6);this.on=0;this.wait=1;this.fold=0;this.pick()}
  spots(){return this.i?[[2.0,1.75,.62],[2.9,1.9,.65],[2.3,1.45,.85],[3.72,1.55,1.72]]:[[-2.7,1.55,-1.35],[-3.3,1.35,-1.3],[-2.2,1.55,-1.15],[-.7,1.0,-.55]]}
  pick(S){let g=null;if(S)for(let i=0;i<30;i++){const b=BLOOMS[rnd()*BLOOMS.length|0];if(b&&bare(S,b[0],b[2])&&S.f[S.at(b[0],b[2])]<.15&&Math.hypot(b[0]-this.p[0],b[2]-this.p[2])>.35){g=[b[0],b[1]+.035,b[2]];break}}
    this.fl=!!g;this.to=g||this.spots()[rnd()*4|0];this.on=0}
  step(dt,S,ray,alarm){this.wait-=dt;let near=9;if(ray){const c=V.sub(this.p,EYE),t=V.dot(c,ray)/V.dot(ray,ray);near=V.len(V.sub(c,V.mul(ray,t)))}
    if(this.on){this.fold+=((Math.sin(this.ph*.35)*.5+.5)*1.15+.2-this.fold)*Math.min(1,dt*3);this.ph+=dt*4;if(near<.42||alarm&&this.fl||this.wait<0||this.fl&&S.h[S.at(this.p[0],this.p[2])]>.07){this.pick(alarm?null:S);if(near<.42)this.v=[rr(-1,1),1.7,rr(-.9,.3)]}return}
    if(alarm&&this.fl)this.pick(null);const d=V.sub(this.to,this.p),l=V.len(d)+1e-6,h=Math.hypot(d[0],d[2]);this.t=(this.t||rr(0,9))+dt;const t=this.t;
    const cr=Math.min(1,h*.9),w=[d[0]/l*Math.min(.95,l*1.5)+cr*.55*Math.sin(t*2.3+this.i),(d[1]+cr*.55)*1.5+cr*.5*Math.sin(t*5.1),d[2]/l*Math.min(.95,l*1.5)+cr*.5*Math.cos(t*1.9+this.i*2)];if(near<.5)w[1]+=1.6;
    for(let k=0;k<3;k++){this.v[k]+=(w[k]-this.v[k])*(1-Math.exp(-dt*4.2));this.p[k]+=this.v[k]*dt}
    this.p[1]=Math.max(this.p[1],crust(S,this.p[0],this.p[2])+.06);const sp=Math.hypot(this.v[0],this.v[2]);if(sp>.08)this.yaw+=clamp(wrapA(Math.atan2(this.v[2],this.v[0])-this.yaw)*5,-6,6)*dt;
    this.ph+=dt*(21+10*clamp(this.v[1],-.6,1));this.fold=.25+.85*Math.sin(this.ph);if(l<.045){this.on=1;this.p=this.to.slice();this.wait=this.fl?rr(2.5,6):rr(4,10);this.ph=0}}
}
Moth.prototype.draw=function(show){const c=Math.cos(this.yaw),s=Math.sin(this.yaw),f=this.fold,cf=Math.cos(f),sf=Math.sin(f),G=1.2,bob=this.on?0:-.014*Math.sin(this.ph),pt=this.on?0:.25,cp=Math.cos(pt),sp=Math.sin(pt);
  const w=v=>{const x=cp*v[0]-sp*v[1],y=sp*v[0]+cp*v[1];return[c*x-s*v[2],y,s*x+c*v[2]]};
  show.emit(MOTH,(id,p)=>{const g=id===1?1:id===2?-1:0,r0=v=>g?[v[0],cf*v[1]+g*sf*v[2],cf*v[2]-g*sf*v[1]]:v,q=V.mul(w(r0(p)),G);return{p:[this.p[0]+q[0],this.p[1]+q[1]+bob,this.p[2]+q[2]],r:v=>w(r0(v))}},1,undefined,G)};
// ---------- everything together ----------
const VENT=[ET[0],.42+ET[2]-.24,ET[1]];
class Grove extends Scene{
  constructor(){super();this.snow=new Snow();this.stems=new Stems();this.t=0;this.wind=0;this.dust=[];this.dy=new Buf(9000);this.R=.72;this.wait=4.5;this.since=99;this.speed=0;this.openv=0;this.up=0;this.ev=[];this.er=-1;this.rum=0;this.fall=0;
    this.liz=[new Lizard(-.05,0),new Lizard(-2.35,1)];this.liz[0].mate=this.liz[1];this.liz[1].mate=this.liz[0];this.moth=[new Moth(0),new Moth(1)];this.fruit=[];this.gone=new Map();this.pk=0;this.bl=[];this.nb=0;for(let i=0;i<16;i++)this.breath(0,i*.62)}
  // one more billow leaves the crater
  breath(dark,a=0){const s=dark?rr(1.15,1.5):rr(.8,1.1);this.bl.push({a,life:dark?rr(6,8):rr(9,11),dark,s,x:gauss()*.05,z:gauss()*.05,w:rr(.8,1.25),r:rr(0,6.28),o:rr(-1,1)})}
  breeze(){if(this.er<0&&this.snow.gust<0){this.er=0;this.ev2='puff'}}
  drop(i){const s=this.stems.s,o=i*11;if(this.gone.has(i))return;this.gone.set(i,{t:0});this.stems.tex[i*4+3]=0;this.stems.dirty=true;const p=[s[o+3],s[o+4],s[o+5]],lem=p[0]<0;
    this.fruit.push({p,v:[rr(-.25,.25),-.1,rr(.35,.8)],R:lem?.064:.092,B:lem?LEMON:ORANGE,m:[[1,0,0],[0,1,0],[0,0,1]],vis:1,a:0,home:i});if(this.fruit.length>9)this.fruit[0].out=1;
    this.ev.push('snap');const B=this.stems;for(let k=0;k<B.n;k++)if(s[k*11+10]===3&&Math.hypot(s[k*11+3]-p[0],s[k*11+4]-p[1],s[k*11+5]-p[2])<.7){B.vx[k]+=rr(-.9,.9);B.vz[k]+=.5;B.awake=1}
    for(let k=0;k<5;k++)this.puff([p[0]+rr(-.1,.1),p[1]+rr(0,.12),p[2]+.05],[rr(-.3,.3),rr(-.1,.3),rr(0,.3)],rr(.4,.7),rr(.03,.06),rr(.014,.026),2.4)}
  roll(q,dt,hand,hv){const S=this.snow;q.a+=dt;if(q.out){q.vis-=dt*1.2}
    const e=.05,[x,,z]=q.p,g=ground(x,z)+S.h[S.at(x,z)]*.55,gx=(ground(x+e,z)-ground(x-e,z))/(2*e),gz=(ground(x,z+e)-ground(x,z-e))/(2*e);const onG=q.p[1]<=g+q.R+.004;
    q.v[1]-=7.5*dt;if(onG){q.p[1]+=(g+q.R-q.p[1])*Math.min(1,dt*30);const ash=S.h[S.at(x,z)];if(q.v[1]<-.5){const hit=-q.v[1];q.v[1]=hit*(ash>.05?.16:.34);if(hit>.9){this.ev.push('thud');this.hit=hit;for(let i=0,n=ash>.05?12:4;i<n;i++){const a=rr(0,TAU);this.puff([x+Math.cos(a)*q.R,g+.02,z+Math.sin(a)*q.R],[Math.cos(a)*rr(.2,.8),rr(.3,1),Math.sin(a)*rr(.2,.8)],rr(.3,.6),rr(.03,.06),rr(.014,.028),3.4)}}}else q.v[1]=Math.max(0,q.v[1]);
      q.v[0]-=gx*3.2*dt;q.v[2]-=gz*3.2*dt;const fr=ash>.05?2.6:.85,sp=Math.hypot(q.v[0],q.v[2]),k=Math.max(0,1-(fr*dt+(sp?.10*dt/sp:0)));q.v[0]*=k;q.v[2]*=k}
    if(hand){const dx=x-hand[0],dz=z-hand[1],d=Math.hypot(dx,dz)||1;if(d<.34&&q.p[1]<g+.5){const n=[dx/d,dz/d],vn=hv[0]*n[0]+hv[1]*n[1],push=Math.max(.5*(1-d/.34),Math.min(2.6,vn));const c=q.v[0]*n[0]+q.v[2]*n[1];if(push>c){q.v[0]+=n[0]*(push-c)*.5;q.v[2]+=n[1]*(push-c)*.5}}}
    for(const o of this.fruit)if(o!==q){const dx=x-o.p[0],dy=q.p[1]-o.p[1],dz=z-o.p[2],d=Math.hypot(dx,dy,dz)||1,m=q.R+o.R;if(d<m){const s=(m-d)*.5;q.p[0]+=dx/d*s;q.p[2]+=dz/d*s;o.p[0]-=dx/d*s;o.p[2]-=dz/d*s;const c=(q.v[0]-o.v[0])*dx/d+(q.v[2]-o.v[2])*dz/d;if(c<0){q.v[0]-=dx/d*c*.8;q.v[2]-=dz/d*c*.8;o.v[0]+=dx/d*c*.8;o.v[2]+=dz/d*c*.8}}}
    // the wall, the tree trunk, the edge of the island
    const wz=wallZ(x)+.27+q.R;if(z<wz&&z>wz-.7&&x<3.75&&(x<1.25||x>1.95)){q.p[2]=wz;if(q.v[2]<0)q.v[2]*=-.3}for(const T of[OT,LT]){const dx=x-T[0],dz=z-T[1],d=Math.hypot(dx,dz)||1;if(d<.2+q.R){q.p[0]=T[0]+dx/d*(.2+q.R);q.p[2]=T[1]+dz/d*(.2+q.R)}}
    const E=isleSD(x,z);if(E>-.62){const nx=isleSD(x+e,z)-isleSD(x-e,z),nz=isleSD(x,z+e)-isleSD(x,z-e),l=Math.hypot(nx,nz)||1,c=(q.v[0]*nx+q.v[2]*nz)/l;const f=1-Math.exp(-dt*9*(E+.62)/.2);q.v[0]-=nx/l*(Math.max(0,c)*f+(E+.62)*5*dt);q.v[2]-=nz/l*(Math.max(0,c)*f+(E+.62)*5*dt)}
    for(let k=0;k<3;k++)q.p[k]+=q.v[k]*dt;
    const vx=q.v[0]*dt/q.R,vz=q.v[2]*dt/q.R,an=Math.hypot(vx,vz);if(an>1e-5){const ax=[vz/an,0,-vx/an],c=Math.cos(an),s=Math.sin(an);q.m=q.m.map(v=>V.add(V.add(V.mul(v,c),V.mul(V.cross(ax,v),s)),V.mul(ax,V.dot(ax,v)*(1-c))))}}
  step(dt,hand,o={}){const S=this.snow;this.ev=[];if(this.ev2){this.ev.push(this.ev2);this.ev2=null}this.t+=dt;const at=o.at;
    const B=this.stems;B.step(dt,o.ray);this.rustle=B.rustle;this.pk-=dt;for(const i of B.picked)if(this.pk<0&&o.live){this.drop(i);this.pk=.22}
    for(const i of B.hits){const s=B.s,q=i*11,tr=s[q+10]===3;if(!tr&&rnd()>.3)continue;for(let k=0;k<(tr?4:1);k++){const u=rr(.7,1.1),j=tr?.35:.02;this.puff([lerp(s[q],s[q+3],u)+gauss()*j,lerp(s[q+1],s[q+4],u)+rr(0,j),lerp(s[q+2],s[q+5],u)+j],[B.side[i]*rr(.1,.5),rr(-.2,.25),rr(0,.35)],rr(.4,.8),rr(.03,.06),rr(.014,.026),2.2)}}
    // laying ash back
    if(o.lay){this.since=0;this.last=null;if(o.lay!==true){const p=o.lay,m=S.lay(p);for(let i=0,n=m>8?dt*230:0;i<n;i++){const a=rr(0,TAU),r=Math.sqrt(rnd())*.8,x=p[0]+Math.cos(a)*r,z=p[1]+Math.sin(a)*r;if(isleSD(x,z)<-.3)this.puff([x,ground(x,z)+rr(.45,.95),z],[rr(-.05,.22),rr(-1.0,-.6),rr(-.06,.12)],rr(.5,.8),rr(.028,.055),rr(.016,.030),.5)}
        const l=this.lp||p;o.sp=Math.hypot(p[0]-l[0],p[1]-l[1])/dt*.4;this.lp=p}hand=null}else this.lp=null;
    let sp=0,hv=[0,0];if(hand){if(this.last){const a=this.last,d=Math.hypot(hand[0]-a[0],hand[1]-a[1]);sp=d/dt;hv=[(hand[0]-a[0])/dt,(hand[1]-a[1])/dt];if(d>1e-4&&clearSD(hand[0],hand[1])<.6){S.wipe(a,hand,this.R);const f=S.h[S.at(hand[0]+(hand[0]-a[0])/d*.7,hand[1]+(hand[1]-a[1])/d*.7)],G=ground(hand[0],hand[1]);
          const n=Math.min(8,d*62*sstep(.03,.12,f));for(let i=0;i<n;i++){const ux=(hand[0]-a[0])/d,uz=(hand[1]-a[1])/d,s=rnd()<.5?-1:1,e=rr(.35,.8);this.puff([hand[0]+ux*rr(.3,.7)-uz*s*e,G+.14+rr(0,.08),hand[1]+uz*rr(.3,.7)+ux*s*e],[ux*sp*rr(.10,.30)-uz*s*rr(.2,.7),rr(.35,1.05),uz*sp*rr(.10,.30)+ux*s*rr(.2,.7)],rr(.35,.7),rr(.03,.07),rr(.016,.032),2.9)}}}
      this.last=hand;this.since=0}else{this.last=null;if(!o.lay)this.since+=dt;else sp=Math.min(4,o.sp||0)}
    this.speed+=(sp-this.speed)*Math.min(1,dt*10);
    // Etna. a dark breath, the cloud leans over, and the ash comes down
    if(this.er>=0){this.er+=dt;const e=this.er;if(e<1.9&&(this.nd=(this.nd||0)-dt)<0){this.breath(1);this.nd=.13+e*.10}if(e>1.25&&e-dt<=1.25){S.touched=true;S.startGust()}if(e>7)this.er=-1}
    if(S.gust>=0){S.blow(dt)}else if(S.touched){this.k2=((this.k2||0)+1)&3;if(!o.live)S.settle(dt);else if(this.k2&1)S.settle(dt*2);if(S.lying)S.refill(dt);else if(!hand&&!o.lay&&this.since>this.wait&&this.er<0){this.er=0;this.ev.push('puff')}}
    const g=S.gust;this.rum+=((this.er>=0&&this.er<2.6?1:0)-this.rum)*(1-Math.exp(-dt*(this.rum<.5?3.2:1.1)));
    const wt=g>=0?.42*sstep(0,.9,g)*(1-.8*sstep(2.6,3.6,g)):0;this.wind+=(wt-this.wind)*Math.min(1,dt*1.8);if(!wt&&this.wind<.0004)this.wind=0;this.fall+=((g>=0?sstep(0,.4,g)*(1-sstep(2.6,3.5,g)):0)-this.fall)*Math.min(1,dt*4);
    if(g>=0&&g<3.3)for(let i=0,n=dt*1150*sstep(0,.5,g)*(1-sstep(2.6,3.3,g));i<n;i++){const x=rr(-4.4,4.3),z=rr(-1.4,3.2);if(isleSD(x,z)>-.3||Math.abs(FRONT(x,z)+.7-g*2.4)>1.5&&rnd()<.8)continue;const v=rr(1.7,2.7),L=rr(.6,1.15);this.puff([x-.25*L,crust(S,x,z)+v*L*.96,z],[rr(.12,.34),-v,rr(-.05,.1)],L,rr(.05,.12),rr(.016,.032),.02)}
    // plume
    this.nb-=dt;if(this.nb<0&&!(this.er>=0&&this.er<2)){this.breath(0);this.nb=rr(.5,.75)}for(const q of this.bl)q.a+=dt;this.bl=this.bl.filter(q=>q.a<q.life);
    if(!o.live||!this.k2||g>=0||!S.touched)this.openv=S.touched?S.open():0;this.up+=(this.openv-this.up)*(1-Math.exp(-dt*(this.openv>this.up?1.0:1.0)));
    // fruit on the ground, and new fruit once the old has been covered
    for(const q of this.fruit)this.roll(q,dt,hand,hv);if(g>=0&&g>2.4)for(const q of this.fruit)q.out=1;this.fruit=this.fruit.filter(q=>q.vis>0);
    for(const[i,q]of this.gone){q.t+=dt;if(!this.fruit.some(f=>f.home===i)&&q.t>5){q.g=(q.g||0)+dt/1.6;B.tex[i*4+3]=Math.min(1,q.g);B.dirty=true;if(q.g>=1)this.gone.delete(i)}}
    if(o.live){const al=this.er>=0||g>=0;for(const l of this.liz){l.step(dt,S,at,al);if(l.fled)this.ev.push('dash')}for(const m of this.moth)m.step(dt,S,o.ray||(at&&o.at?V.sub([at[0],0,at[1]],EYE):null),al)}
    this.rare(dt,o);this.weather(dt,o);
    for(const q of this.dust){q.a+=dt;q.v[1]-=q.g*dt;q.p[0]+=q.v[0]*dt;q.p[1]+=q.v[1]*dt;q.p[2]+=q.v[2]*dt}
    this.dust=this.dust.filter(q=>q.a<q.life&&q.p[1]>ground(q.p[0],q.p[2])-.02)}
  compose(){const D=this.dy;D.n=0;
    // the plume: each billow rises, slows, leans with the high wind and thins away
    for(const q of this.bl){const u=q.a/q.life,h=(q.dark?1.15:.92)*q.w*(1-Math.exp(-3.4*u)),x=VENT[0]+q.x+(q.dark?2.7:2.2)*Math.pow(u,1.45)*q.w,y=VENT[1]+h+.10*Math.sin(u*5+q.o),z=VENT[2]+q.z+(q.dark?.9:.15)*u*u,s=q.s*(.085+.33*Math.pow(u,.75)),v=sstep(0,.05,u)*(1-sstep(.58,1,u)),a=q.r+u*1.5*(q.o>0?1:-.4),c=Math.cos(a),n=Math.sin(a);
      if(v<.03)continue;const r=k=>[c*k[0]-n*k[1],n*k[0]+c*k[1],k[2]];this.emit(q.dark?DARK:PALE,(id,p)=>{const w=r(p);return{p:[x+w[0]*s,y+w[1]*s,z+w[2]*s],r}},v,undefined,s)}
    for(const q of this.fruit){const m=q.m,r=v=>[0,1,2].map(d=>m[0][d]*v[0]+m[1][d]*v[1]+m[2][d]*v[2]);this.emit(q.B,(id,p)=>({p:V.add(q.p,r(p)),r}),clamp(q.vis))}
    for(const l of this.liz)l.draw(this);for(const m of this.moth)m.draw(this);if(this.guest)this.guest.draw(this);if(this.sky)this.sky.draw(this);
    for(const q of this.dust){const k=q.a/q.life,v=sstep(0,.18,k)*(1-sstep(.6,1,k)),d=V.norm(q.v),n=V.norm([-.25,.75,.6]);D.put(q.p,V.norm(V.sub(n,V.mul(d,V.dot(n,d)))),d,q.l*.5,q.w*.5,q.L,q.S,{k:10,x:[v,0,0,0],r:q.r,br:q.b,lift:.3})}
    return{t:this.t%LOOP,wind:this.wind+this.air(),sky:this.sky,shake:0,fish:NOFISH,snow:this.snow,stems:this.stems,dyn:D,glow:this.guest&&this.guest.glow?this.guest.glow:null}}
  idle(){return{t:0,fish:NOFISH,snow:this.snow}}
  heard(down){const E=this.ev,m=this.moth;return{rain:this.sky?this.sky.k:0,speed:this.speed,open:this.openv,up:this.up,wind:this.wind,shake:Math.min(1.2,(this.rustle||0)*1.3),hand:down,rum:this.rum,fall:this.fall,puff:E.includes('puff'),snap:E.includes('snap'),thud:E.includes('thud'),hit:this.hit||1,dash:E.includes('dash'),busy:m.filter(q=>q.fl).length,fire:this.guest?this.guest.k:0}}
}
const HINT=v=>[lerp(-2.0,1.6,softRamp(v,.4)),1.25-.45*Math.sin(v*Math.PI)],newShow=()=>new Grove(),newSound=(c,o)=>new GroveSound(c,o);
