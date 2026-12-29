// ---------- a place with something lying over it: the hand, the loose layer, and what brings it back. each scene adds its own life ----------
const NOFISH={F:new Float32Array(32),G:new Float32Array(32)};
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a)),inBox=(x,z)=>x>BOX.x0&&x<BOX.x1&&z>BOX.z0&&z<BOX.z1;
const crust=(S,x,z)=>ground(x,z)+(inBox(x,z)?S.h[S.at(x,z)]:baseSnow(x,z));               // height of whatever lies on top here
const bare=(S,x,z,m=-.18)=>clearSD(x,z)<m&&S.h[S.at(x,z)]<.045;
const nearRay=(p,ray)=>{const c=V.sub(p,EYE),t=V.dot(c,ray)/V.dot(ray,ray);return V.len(V.sub(c,V.mul(ray,t)))};
const turnY=(a)=>{const c=Math.cos(a),s=Math.sin(a);return v=>[c*v[0]-s*v[2],v[1],s*v[0]+c*v[2]]};
class Place extends Scene{
  constructor(){super();this.snow=new Snow();this.stems=new Stems();this.t=0;this.wind=0;this.dust=[];this.dy=new Buf(9000);this.R=.72;this.wait=4.5;this.since=99;this.speed=0;this.openv=0;this.up=0;this.ev=[];this.er=-1;this.rum=0;this.fall=0;this.lead=1.25;this.span=7;this.gale=.5;this.pk=0;this.fruit=[];this.gone=new Map();this.rocks=[]}
  breeze(){if(this.er<0&&this.snow.gust<0){this.er=0;this.ev2='cause'}}
  // what flies off the leading edge of the hand; scenes may replace these four
  rim(p,u,s,sp,G){const e=rr(.35,.8);this.puff([p[0]+u[0]*rr(.3,.7)-u[1]*s*e,G+.14+rr(0,.08),p[1]+u[1]*rr(.3,.7)+u[0]*s*e],[u[0]*sp*rr(.10,.30)-u[1]*s*rr(.2,.7),rr(.35,1.05),u[1]*sp*rr(.10,.30)+u[0]*s*rr(.2,.7)],rr(.35,.7),rr(.03,.07),rr(.016,.032),2.9)}
  drizzle(x,z){this.puff([x,ground(x,z)+rr(.45,.95),z],[rr(-.05,.22),rr(-1.0,-.6),rr(-.06,.12)],rr(.5,.8),rr(.028,.055),rr(.016,.030),.5)}
  shed(p,side,tree){this.puff(p,[side*rr(.1,.5),rr(-.2,.25),rr(0,.35)],rr(.4,.8),rr(.03,.06),rr(.014,.026),2.2)}
  // touched on its branch, a fruit lets go. it grows back once the fallen one has been covered
  drop(i,B,R,v){const s=this.stems.s,o=i*11;if(this.gone.has(i))return null;this.gone.set(i,{t:0});this.stems.tex[i*4+3]=0;this.stems.dirty=true;const p=[s[o+3],s[o+4],s[o+5]],q=this.fling(B,R,p,v||[rr(-.25,.25),-.1,rr(.35,.8)],i);
    this.ev.push('snap');const T=this.stems;for(let k=0;k<T.n;k++)if(s[k*11+10]===3&&Math.hypot(s[k*11+3]-p[0],s[k*11+4]-p[1],s[k*11+5]-p[2])<.8){T.vx[k]+=rr(-.9,.9);T.vz[k]+=.5;T.awake=1}for(let k=0;k<4;k++)this.shed([p[0]+rr(-.1,.1),p[1]+rr(0,.12),p[2]+.05],rr(-1,1),1);return q}
  fling(B,R,p,v,home=-1){const q={p,v,R,B,m:[[1,0,0],[0,1,0],[0,0,1]],vis:1,a:0,home};this.fruit.push(q);if(this.fruit.length>14)this.fruit[0].out=1;return q}
  landed(){}
  roll(q,dt,hand,hv){const S=this.snow;q.a+=dt;if(q.out){q.vis-=dt*1.2}
    const e=.05,[x,,z]=q.p,g=ground(x,z)+S.h[S.at(x,z)]*.55,gx=(ground(x+e,z)-ground(x-e,z))/(2*e),gz=(ground(x,z+e)-ground(x,z-e))/(2*e);const onG=q.p[1]<=g+q.R+.004;
    q.v[1]-=7.5*dt;if(onG){q.p[1]+=(g+q.R-q.p[1])*Math.min(1,dt*30);const ash=S.h[S.at(x,z)];if(q.v[1]<-.5){const hit=-q.v[1];q.v[1]=hit*(ash>.05?.16:.34);if(hit>.9){this.landed(q,hit);this.ev.push('thud');this.hit=hit;for(let i=0,n=ash>.05?12:4;i<n;i++){const a=rr(0,TAU);this.puff([x+Math.cos(a)*q.R,g+.02,z+Math.sin(a)*q.R],[Math.cos(a)*rr(.2,.8),rr(.3,1),Math.sin(a)*rr(.2,.8)],rr(.3,.6),rr(.03,.06),rr(.014,.028),3.4)}}}else q.v[1]=Math.max(0,q.v[1]);
      q.v[0]-=gx*3.2*dt;q.v[2]-=gz*3.2*dt;const fr=(ash>.05?2.6:.85)*(q.fr||1),sp=Math.hypot(q.v[0],q.v[2]),k=Math.max(0,1-(fr*dt+(sp?.10*dt/sp:0)));q.v[0]*=k;q.v[2]*=k}
    if(hand){const dx=x-hand[0],dz=z-hand[1],d=Math.hypot(dx,dz)||1;if(d<.34&&q.p[1]<g+.5){const n=[dx/d,dz/d],vn=hv[0]*n[0]+hv[1]*n[1],push=Math.max(.5*(1-d/.34),Math.min(2.6,vn));const c=q.v[0]*n[0]+q.v[2]*n[1];if(push>c){q.v[0]+=n[0]*(push-c)*.5;q.v[2]+=n[1]*(push-c)*.5}}}
    for(const o of this.fruit)if(o!==q){const dx=x-o.p[0],dy=q.p[1]-o.p[1],dz=z-o.p[2],d=Math.hypot(dx,dy,dz)||1,m=q.R+o.R;if(d<m){const s=(m-d)*.5;q.p[0]+=dx/d*s;q.p[2]+=dz/d*s;o.p[0]-=dx/d*s;o.p[2]-=dz/d*s;const c=(q.v[0]-o.v[0])*dx/d+(q.v[2]-o.v[2])*dz/d;if(c<0){q.v[0]-=dx/d*c*.8;q.v[2]-=dz/d*c*.8;o.v[0]+=dx/d*c*.8;o.v[2]+=dz/d*c*.8}}}
    for(const T of this.rocks){const dx=x-T[0],dz=z-T[1],d=Math.hypot(dx,dz)||1;if(d<T[2]+q.R){q.p[0]=T[0]+dx/d*(T[2]+q.R);q.p[2]=T[1]+dz/d*(T[2]+q.R);const c=(q.v[0]*dx+q.v[2]*dz)/d;if(c<0){q.v[0]-=dx/d*c*1.25;q.v[2]-=dz/d*c*1.25}}}
    const E=isleSD(x,z);if(E>-.62){const nx=isleSD(x+e,z)-isleSD(x-e,z),nz=isleSD(x,z+e)-isleSD(x,z-e),l=Math.hypot(nx,nz)||1,c=(q.v[0]*nx+q.v[2]*nz)/l;const f=1-Math.exp(-dt*9*(E+.62)/.2);q.v[0]-=nx/l*(Math.max(0,c)*f+(E+.62)*5*dt);q.v[2]-=nz/l*(Math.max(0,c)*f+(E+.62)*5*dt)}
    for(let k=0;k<3;k++)q.p[k]+=q.v[k]*dt;
    const vx=q.v[0]*dt/q.R,vz=q.v[2]*dt/q.R,an=Math.hypot(vx,vz);if(an>1e-5){const ax=[vz/an,0,-vx/an],c=Math.cos(an),s=Math.sin(an);q.m=q.m.map(v=>V.add(V.add(V.mul(v,c),V.mul(V.cross(ax,v),s)),V.mul(ax,V.dot(ax,v)*(1-c))))}}
  // something light that turns over as it falls
  leaf(p,v,life,l,w,g,f){const n=this.dust.length;this.puff(p,v,life,l,w,g);if(this.dust.length>n)this.dust[n].f=f}
  during(){} live(){} show(){} picked(){}
  step(dt,hand,o={}){const S=this.snow;this.ev=[];if(this.ev2){this.ev.push(this.ev2);this.ev2=null}this.t+=dt;const at=o.at;
    const B=this.stems;B.step(dt,o.ray);this.rustle=B.rustle;this.pk-=dt;for(const i of B.picked)if(this.pk<0&&o.live){this.picked(i);this.pk=.22}
    for(const i of B.hits){const s=B.s,q=i*11,tr=s[q+10]===3;if(!tr&&rnd()>.3)continue;for(let k=0;k<(tr?4:1);k++){const u=rr(.7,1.1),j=tr?.35:.02;this.shed([lerp(s[q],s[q+3],u)+gauss()*j,lerp(s[q+1],s[q+4],u)+rr(0,j),lerp(s[q+2],s[q+5],u)+j],B.side[i],tr)}}
    if(o.lay){this.since=0;this.last=null;if(o.lay!==true){const p=o.lay,m=S.lay(p);for(let i=0,n=m>8?dt*230:0;i<n;i++){const a=rr(0,TAU),r=Math.sqrt(rnd())*.8,x=p[0]+Math.cos(a)*r,z=p[1]+Math.sin(a)*r;if(isleSD(x,z)<-.3)this.drizzle(x,z)}
        const l=this.lp||p;o.sp=Math.hypot(p[0]-l[0],p[1]-l[1])/dt*.4;this.lp=p}hand=null}else this.lp=null;
    let sp=0,hv=[0,0];if(hand){if(this.last){const a=this.last,d=Math.hypot(hand[0]-a[0],hand[1]-a[1]);sp=d/dt;hv=[(hand[0]-a[0])/dt,(hand[1]-a[1])/dt];if(d>1e-4&&clearSD(hand[0],hand[1])<.6){S.wipe(a,hand,this.R);const u=[(hand[0]-a[0])/d,(hand[1]-a[1])/d],f=S.h[S.at(hand[0]+u[0]*.7,hand[1]+u[1]*.7)],G=ground(hand[0],hand[1]);
          for(let i=0,n=Math.min(8,d*62*sstep(.03,.12,f));i<n;i++)this.rim(hand,u,rnd()<.5?-1:1,sp,G)}}
      this.last=hand;this.since=0}else{this.last=null;if(!o.lay)this.since+=dt;else sp=Math.min(4,o.sp||0)}
    this.speed+=(sp-this.speed)*Math.min(1,dt*10);
    // the natural cause: first it gathers, then it goes over everything
    if(this.er>=0){this.er+=dt;if(this.er>this.lead&&this.er-dt<=this.lead){S.touched=true;S.startGust()}if(this.er>this.span)this.er=-1}
    if(S.gust>=0)S.blow(dt);else if(S.touched){this.k2=((this.k2||0)+1)&3;if(!o.live)S.settle(dt);else if(this.k2&1)S.settle(dt*2);if(S.lying)S.refill(dt);else if(!hand&&!o.lay&&this.since>this.wait&&this.er<0){this.er=0;this.ev.push('cause')}}
    const g=S.gust;this.rum+=((this.er>=0&&this.er<2.6?1:0)-this.rum)*(1-Math.exp(-dt*(this.rum<.5?3.2:1.1)));
    const wt=g>=0?this.gale*sstep(0,.9,g)*(1-.8*sstep(2.6,3.6,g)):0;this.wind+=(wt-this.wind)*Math.min(1,dt*1.8);if(!wt&&this.wind<.0004)this.wind=0;this.fall+=((g>=0?sstep(0,.4,g)*(1-sstep(2.6,3.5,g)):0)-this.fall)*Math.min(1,dt*4);
    this.during(dt,g);
    if(!o.live||!this.k2||g>=0||!S.touched)this.openv=S.touched?S.open():0;this.up+=(this.openv-this.up)*(1-Math.exp(-dt));
    for(const q of this.fruit)this.roll(q,dt,hand,hv);if(g>2.4)for(const q of this.fruit)q.out=1;this.fruit=this.fruit.filter(q=>q.vis>0);
    for(const[i,q]of this.gone){q.t+=dt;if(!this.fruit.some(f=>f.home===i)&&q.t>5){q.g=(q.g||0)+dt/1.6;B.tex[i*4+3]=Math.min(1,q.g);B.dirty=true;if(q.g>=1)this.gone.delete(i)}}
    const lo={...o,hand,hv,alarm:this.er>=0||g>=0};this.live(dt,lo);this.rare(dt,lo);this.weather(dt,lo);
    for(const q of this.dust){q.a+=dt;q.v[1]-=q.g*dt;q.p[0]+=q.v[0]*dt+(q.f?Math.sin(q.a*6+q.h)*q.f*dt:0);q.p[1]+=q.v[1]*dt;q.p[2]+=q.v[2]*dt+(q.f?Math.cos(q.a*5+q.h)*q.f*.6*dt:0)}
    this.dust=this.dust.filter(q=>q.a<q.life&&q.p[1]>ground(q.p[0],q.p[2])-.02)}
  compose(){const D=this.dy;D.n=0;this.show(D);if(this.guest)this.guest.draw(this);if(this.sky)this.sky.draw(this);for(const q of this.fruit){const m=q.m,r=v=>[0,1,2].map(d=>m[0][d]*v[0]+m[1][d]*v[1]+m[2][d]*v[2]);this.emit(q.B(),(id,p)=>({p:V.add(q.p,r(p)),r}),clamp(q.vis))}
    for(const q of this.dust){const k=q.a/q.life,v=sstep(0,.18,k)*(1-sstep(.6,1,k)),d=q.f?V.norm([Math.cos(q.a*7+q.h),.4*Math.sin(q.a*5+q.h),Math.sin(q.a*7+q.h)]):V.norm(q.v),m=q.f?V.norm([Math.sin(q.a*6+q.h)*.8,.6,.7]):V.norm([-.25,.75,.6]);D.put(q.p,V.norm(V.sub(m,V.mul(d,V.dot(m,d)))),d,q.l*.5,q.w*.5,q.L,q.S,{k:10,x:[v,0,0,0],r:q.r,br:q.b,lift:.3})}
    return{t:this.t%LOOP,wind:this.wind+this.air(),sky:this.sky,shake:0,fish:NOFISH,snow:this.snow,stems:this.stems,dyn:D,wet:this.sea}}
  idle(){return{t:0,fish:NOFISH,snow:this.snow}}
  heard(down){const E=this.ev;return{rain:this.sky?this.sky.k:0,speed:this.speed,open:this.openv,up:this.up,wind:this.wind,shake:Math.min(1.2,(this.rustle||0)*1.3),hand:down,rum:this.rum,fall:this.fall,ev:E,vx:this.guest?clamp((this.guest.x||0)/5,-.8,.8):0}}
}
// ---------- a sheet of sea that runs in, breaks white along its lip, thins out and drains ----------
class Surf{
  constructor(O,D,scale,n,half,level){this.O=O;this.D=V.norm([D[0],0,D[1]]);this.k=scale;this.half=half;this.lv=level;this.q=[];this.s=-9;this.a=0;
    for(let i=0;i<n;i++){const lip=i<n*.55,b=lip?Math.abs(gauss())*.16:Math.pow(rnd(),1.3)*1.7;this.q.push({y:rr(-half,half),b,l:lip?rr(.10,.24):rr(.16,.36),w:lip?rr(.035,.07):rr(.05,.09),L:rgb(vary(lip?pick(['#FBFBF4','#F2F6EF','#E3EFEC']):pick(['#A9D3CC','#8FC3C6','#BFE0D6']),4)),S:rgb(vary(lip?'#B4CADD':'#5B9DB2',5)),r:[rnd(),rnd(),.1,rnd()],br:(rnd()*8)|0,h:rr(0,6.28),j:gauss()*.35})}}
  // s: how far the lip has come, a: how much of the sheet there is
  draw(D,show){if(this.a<.02)return;const d=this.D,L=[-d[2],0,d[0]],S=show.snow,t=show.t;for(const q of this.q){const lipx=.34*noise(q.y*.9+this.O[0],3.1)+.10*Math.sin(q.y*3.1+t*1.3)-q.b,s=this.s/this.k+lipx,x=this.O[0]+d[0]*s+L[0]*q.y,z=this.O[1]+d[2]*s+L[2]*q.y;if(s<-1||isleSD(x,z)>-.32)continue;
      const g=ground(x,z),y=Math.max(g+.012,this.lv(x,z)),dry=sstep(.34,.12,g-this.lv(x,z));if(dry<.05)continue;const v=this.a*dry*(1-sstep(.9,1.7,q.b))*sstep(-1,-.6,s);if(v<.03)continue;const lift=.15*Math.exp(-((q.b/.20)**2))*this.a,a=q.j,c=Math.cos(a),n=Math.sin(a),T=[L[0]*c+d[0]*n,0,L[2]*c+d[2]*n];
      D.put([x,y+lift+.02+.012*Math.sin(q.h+t*4),z],V.norm([-d[0]*.4*(q.b<.2?-1:1)*this.a,1,-d[2]*.4*(q.b<.2?-1:1)*this.a]),T,q.l*.5,q.w*.5,q.L,q.S,{k:10,x:[v,0,0,0],r:q.r,br:q.br,lift:.4})}}
}
