// ---------- what is alive on the beach ----------
const ROCK=[[AMPH[0]-.18,AMPH[1]+.08,.15],[AMPH[0]+.12,AMPH[1]-.06,.13],[-2.98,1.76,.13]], SEAWARD=Math.atan2(-IN[1],-IN[0]);
// a hatchling. it climbs out, finds the brightest edge of the world, and does not stop until it is wet
class Turtle{
  constructor(i){this.i=i;this.wait=.4+i*rr(.55,.85);this.u=0;this.mode='nest';this.x=NEST[0]+gauss()*.10;this.z=NEST[1]+gauss()*.09;this.a=SEAWARD+gauss()*1.1;this.v=0;this.d=rr(0,1);this.ph=rr(0,6);this.pace=rr(.34,.56);this.G=rr(1.22,1.38);this.vis=0;this.px=this.pz=0;this.mk=0;this.rest=rr(2,5)}
  step(dt,show,hand,hv){const S=show.snow;this.ph+=dt;this.ev=0;if(this.mode==='nest'){this.wait-=dt;if(this.wait<0){this.mode='rise';this.ev=1}return}
    if(this.mode==='rise'){this.u+=dt/.9;this.vis=sstep(0,.35,this.u);if(this.u>=1){this.mode='run';this.vis=1}return}
    const d=seaD(this.x,this.z);if(this.mode==='swim'){this.sw+=dt;this.vis=1-sstep(.7,1.9,this.sw);this.v+=(.55-this.v)*dt*2;this.a+=wrapA(SEAWARD+.3*Math.sin(this.ph)-this.a)*dt*2;this.x+=Math.cos(this.a)*this.v*dt;this.z+=Math.sin(this.a)*this.v*dt;this.d+=this.v*dt;if(this.vis<=.01||isleSD(this.x,this.z)>-.5)this.mode='gone';return}
    if(d<-.04||d<2.9&&show.sea.at(this.x,this.z)>.40){this.mode='swim';this.sw=0;this.ev=2;return}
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
  step(dt,show,hand,alarm){this.t+=dt;this.wait-=dt;this.ev=0;const dh=hand?Math.hypot(hand[0]-this.x,hand[1]-this.z):9,wet=show.sea.at(this.x,this.z)>.05||show.sea.near(this.x,this.z)<(show.set?.55:.10),sc=dh<1.05;
    if((sc||wet)&&(this.mode!=='run'||this.wait<-1||(sc&&!this.sc))){let b=null,m=-9;for(let i=0;i<26;i++){const a=rr(0,TAU),l=rr(.6,1.5),x=this.x+Math.cos(a)*l,z=this.z+Math.sin(a)*l;if(!wet&&!this.ok(x,z)||isleSD(x,z)>-.7)continue;const q=(hand?Math.min(2,Math.hypot(x-hand[0],z-hand[1])):0)+(wet?seaD(x,z)*1.5:0)+rnd()*.4;if(q>m){m=q;b=[x,z]}}if(b){this.to=b;this.mode='run';this.wait=2;this.fast=1;if(sc&&!this.sc)this.ev=1}}
    this.sc=sc;if(this.mode==='stand'){if(this.wait<0){for(let i=0;i<12;i++){const a=this.a+gauss()*1.6,l=rr(.35,1.1),x=this.x+Math.cos(a)*l,z=this.z+Math.sin(a)*l;if(this.ok(x,z)&&(!hand||Math.hypot(x-hand[0],z-hand[1])>1.2)){this.to=[x,z];this.mode='run';this.wait=3;this.fast=0;break}}if(this.mode==='stand')this.wait=.5}else{if(this.pk<=0&&rnd()<dt*.55)this.pk=1;if(rnd()<dt*1.1)this.ht=rr(-.9,.9)}}
    let want=0;if(this.mode==='run'){const l=Math.hypot(this.to[0]-this.x,this.to[1]-this.z);want=Math.min(this.fast?1.75:.95,.15+l*5);this.ht=0;const w=wrapA(Math.atan2(this.to[1]-this.z,this.to[0]-this.x)-this.a);this.a+=clamp(w*12,-11,11)*dt;if(Math.abs(w)>1.2)want*=.3;if(l<.05){this.mode='stand';this.wait=rr(.7,2.8)}}
    this.v+=(want-this.v)*(1-Math.exp(-dt*(want>this.v?12:20)));this.x+=Math.cos(this.a)*this.v*dt;this.z+=Math.sin(this.a)*this.v*dt;this.d+=this.v*dt;this.pk=Math.max(0,this.pk-dt*2.1);this.hd+=((this.ht||0)-this.hd)*(1-Math.exp(-dt*13));if(this.d-(this.mk||0)>.075){this.mk=this.d;show.track(this,Math.round(this.d/.075)&1?1:-1,1)}}
  draw(show){const y=crust(show.snow,this.x,this.z),G=this.G,R=turnY(this.a),mv=Math.min(1,this.v*3),k=this.d/.125*Math.PI,pe=Math.sin(Math.min(1,this.pk)*Math.PI),pit=-.95*pe-.10*mv+.02*Math.sin(this.t*2.4),c=Math.cos(pit),s=Math.sin(pit),H=turnY(this.hd),bob=.004*mv*Math.sin(k*2);
    show.emit(PLOV,(id,p)=>{let v,r;if(id>1){const q=.62*mv*Math.sin(k+(id===3?Math.PI:0)),a=Math.cos(q),b=Math.sin(q);r=u=>[a*u[0]-b*u[1],b*u[0]+a*u[1],u[2]];const w=r([p[0],p[1]-.112,p[2]]);v=[w[0],w[1]+.112+.018*mv*Math.max(0,Math.cos(k+(id===3?Math.PI:0))),w[2]]}else{const o=[0,.115,0];let q=p;r=u=>[c*u[0]-s*u[1],s*u[0]+c*u[1],u[2]];if(id===1){const n=[.080,.17,0];q=V.add(n,H(V.sub(p,n)));const r0=r;r=u=>r0(H(u));v=V.add(o,r0(V.sub(q,o)))}else v=V.add(o,r(V.sub(q,o)));v=[v[0],v[1]+bob,v[2]]}
      const w=R(V.mul(v,G));return{p:[this.x+w[0],y+w[1],this.z+w[2]],r:u=>R(r(u))}},1,undefined,G)}
}
// ---------- the swash: every wave is thrown up the sand once, slows, stands still, and slides back thin ----------
// along the shore the water is kept in columns. LIP[j] is how far inland its edge has come there; the sheet behind it stretches with it
const SL=[-IN[1],IN[0]], NC=96, YM=4.7, S0=-1.8, SN=30, DS=.2, GW=120, GH=93;
const tongue=(x,z)=>seaD(x,z)+.16*noise(x*1.7+3,z*1.7)+.05*noise(x*4.6,z*4.6+2);
// foam opens into a net: distance from the nearest cell wall, and which way that wall runs
const h2=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
function web(x,y){const a=Math.floor(x),b=Math.floor(y);let d=9,e=9,p,q;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const u=a+i+.1+.8*h2(a+i,b+j)-x,v=b+j+.1+.8*h2(a+i+40,b+j+17)-y,l=Math.hypot(u,v);if(l<d){e=d;q=p;d=l;p=[u,v]}else if(l<e){e=l;q=[u,v]}}return[e-d,Math.atan2(q[0]-p[0],-(q[1]-p[1]))]}
class Swash{
  constructor(nLip,nNet,nFlow,big){this.t=0;this.big=big;this.q=[];this.line=[];this.film=new Float32Array(GW*GH);this.wet=new Float32Array(GW*GH);this.fresh=new Float32Array(GW*GH);this.w=GW;this.h=GH;this.tex=new Uint8Array(GW*GH*4);this.dg=new Float32Array(GW*GH);this.cg=new Float32Array(GW*GH);this.sg=new Int32Array(GW*GH);this.yg=new Float32Array(GW*GH);this.lag=0;
    for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=lerp(BOX.x0,BOX.x1,i/(GW-1)),z=lerp(BOX.z0,BOX.z1,j/(GH-1)),k=j*GW+i;this.dg[k]=isl(x,z)>.02?-9:tongue(x,z);this.cg[k]=clamp(((x-SHO[0])*SL[0]+(z-SHO[1])*SL[1]+YM)/(2*YM))*(NC-1.001);this.sg[k]=clamp(Math.round((z-BOX.z0)/(BOX.z1-BOX.z0)*(BOX.nz-1)),0,BOX.nz-1)*BOX.nx+clamp(Math.round((x-BOX.x0)/(BOX.x1-BOX.x0)*(BOX.nx-1)),0,BOX.nx-1);this.yg[k]=ground(x,z)}
    // where a given reach lies on the ground, column by column
    this.to=new Float32Array(NC*SN);for(let j=0;j<NC;j++){const y=-YM+2*YM*j/(NC-1);let e=S0;for(let i=0;i<SN;i++){const s=S0+i*DS;for(let k=0;k<5;k++)e-=clamp(tongue(SHO[0]+SL[0]*y+IN[0]*e,SHO[1]+SL[1]*y+IN[1]*e)-s,-.4,.4)*.8;this.to[j*SN+i]=e}}
    const c=(l,s,a,b)=>({L:rgb(vary(pick(l),a)),S:rgb(vary(pick(s),b)),r:[rnd(),rnd(),.1,rnd()],br:(rnd()*8)|0,h:rr(0,6.28)}),W=['#FBF9F2','#F4F6F0','#E6F0EA'],V=['#BCCBDE','#AFC3D8'];
    this.sl=[0,1,2].map(()=>({w:null,L:new Float32Array(NC),T:new Float32Array(NC),R:new Float32Array(NC),
      lip:Array.from({length:nLip},()=>({...c(W,V,3,4),y:rr(-YM,YM),b:Math.abs(gauss())*.085,l:rr(.07,.17),w:rr(.024,.050),j:gauss()*.45,stay:rnd()<.62,left:false})),
      net:Array.from({length:nNet},()=>({...c(W,V,3,4),y:0,f:0,e:0,a:0,l:rr(.12,.21),w:rr(.016,.030)})),
      flow:Array.from({length:nFlow},()=>{const f=Math.pow(rnd(),.8),k=clamp(f+gauss()*.12),q=k>.80?c(['#D8DAC4','#CFDDCF','#DCD2BC'],['#A8AFC4','#A2B3C8'],4,4):k>.45?c(['#CBE3DA','#BADAD4','#D6E8DE'],['#98B8CA','#8FB1C6'],4,4):c(['#A3CFCC','#8FC3C6','#B0D7D1'],['#7AA3BD','#6E9BB6'],4,4);if(rnd()<.03){q.L=rgb('#F8F0E0');q.S=rgb('#B7C8DA')}return{...q,y:rr(-YM,YM),f,l:rr(.16,.38)*big,w:rr(.030,.062)*big,j:gauss()*.22}})}))}
  add(at,R,up,back,H=1){this.q.push({at,R,up,back,H,sd:rnd()*90,ob:rr(-.10,.10)})}
  get last(){let m=-9;for(const w of this.q)m=Math.max(m,w.at);for(const s of this.sl)if(s.w)m=Math.max(m,s.w.at);return m}
  // from open water to the beach at a walking pace, then thrown: fast, slower, still; and back by its own weight
  reach(w,j,o){const y=-YM+2*YM*j/(NC-1),R=Math.min(3.25,w.R*(1+.20*noise(y*.62,w.sd)+.11*noise(y*1.7,w.sd+7)+.05*Math.sin(y*2.6+1))),T=this.t-w.at-w.ob*y-.42*noise(y*.45,w.sd+3);let s;if(T<0)s=Math.max(.75,.55*R)*T;else if(T<w.up){const u=1-T/w.up;s=R*(1-u*u)}else s=R-(R+.35)*Math.pow(Math.min(1,(T-w.up)/w.back),1.75);o.L[j]=s;o.T[j]=T;o.R[j]=R}
  start(o,w){o.w=w;for(const q of o.lip)q.left=false;const A=w.R+.35,k=w.R>.7?1.9:3.6;for(const q of o.net){let i=0,e,m=9;do{const y=rr(-YM,YM),f=1-.62*Math.pow(rnd(),1.35),W=.20*noise(y*2.2,f*A*2.2,w.sd);e=web((y+W)*k+w.sd,(f*A-W)*k*1.15);if(e[0]<m){m=e[0];q.y=y;q.f=f;q.e=e[0];q.a=e[1]}}while(m>.07&&++i<9);q.p=.62+1.05*noise(q.y*1.05+w.sd,q.f*A*1.05)}}
  step(dt,S){this.t+=dt;const t=this.t;for(const w of this.q)if(!w.on&&t>w.at-2.2){const o=this.sl.find(o=>!o.w);if(o){w.on=1;this.start(o,w)}}this.q=this.q.filter(w=>!w.on);
    for(const o of this.sl)if(o.w){let end=true;for(let j=0;j<NC;j++){this.reach(o.w,j,o);if(o.T[j]<o.w.up+o.w.back)end=false}if(end)o.w=null}
    for(const m of this.line)m.a+=dt;this.lag+=dt;if(Q<1&&(this.odd=!this.odd))return;dt=this.lag;this.lag=0;   // on a phone the sand is wetted every other frame
    const act=this.sl.filter(o=>o.w),F=this.film,W=this.wet,N=this.fresh,X=this.tex,dw=dt/13,nf=Math.exp(-dt/1.7);let top=0;for(const o of act)for(let j=0;j<NC;j++)if(o.L[j]>top)top=o.L[j];top+=.5;
    for(let k=0;k<GW*GH;k++){if(this.dg[k]>top&&W[k]<=0)continue;const g=this.sg[k],lie=S.h[g]-S.h0[g],d=this.dg[k]+1.5*lie;let f=0;if(d>-1.5&&d<3.7)for(const o of act){const c=this.cg[k],j=c|0,u=c-j,b=o.L[j]*(1-u)+o.L[j+1]*u-d;if(b<=0)continue;const r=clamp((o.T[j]-o.w.up)/o.w.back);f=Math.max(f,sstep(0,.09+.35*r,b)*lerp(.40,1,sstep(.05,1.7,b))*(1-.62*r)*sstep(-1.5,-.3,d))}
      F[k]=f;if(f>.05){W[k]=1;N[k]=1}else{W[k]=Math.max(0,W[k]-dw);N[k]*=nf}X[k*4]=W[k]*255;X[k*4+1]=f*255;X[k*4+2]=N[k]*255;X[k*4+3]=clamp((this.yg[k]+S.h[g])/.8)*255}
    this.dirty=true;
    // what a wave drops where it turns: a thread of froth that sinks into the sand
    for(const m of this.line){if(m.a>.5&&this.at(m.x,m.z)>.12)m.life=Math.min(m.life,m.a+.25)}this.line=this.line.filter(m=>m.a<m.life)}
  cell(x,z){return clamp(Math.round((z-BOX.z0)/(BOX.z1-BOX.z0)*(GH-1)),0,GH-1)*GW+clamp(Math.round((x-BOX.x0)/(BOX.x1-BOX.x0)*(GW-1)),0,GW-1)}
  at(x,z){return this.film[this.cell(x,z)]}
  // how close the edge is to somebody standing there, if it is still climbing
  near(x,z){const k=this.cell(x,z),c=this.cg[k]|0;let m=9;for(const o of this.sl)if(o.w&&o.T[c]>-.5&&o.T[c]<o.w.up&&o.R[c]>this.dg[k]-.15)m=Math.min(m,this.dg[k]-o.L[c]);return m}
  // sand under moving water goes back to being flat
  smooth(S,dt){let on=false;const nx=BOX.nx,F=this.film;for(let j=0;j<BOX.nz;j++){const gj=Math.round(j/(BOX.nz-1)*(GH-1))*GW;for(let i=0;i<nx;i++){const f=F[gj+((i*(GW-1)/(nx-1)+.5)|0)];if(f<.06)continue;const k=j*nx+i,e=S.h0[k]-S.h[k];if(Math.abs(e)<1e-4&&Math.abs(S.dx[k])+Math.abs(S.dz[k])<1e-4)continue;const a=1-Math.exp(-dt*(.35+.85*f));S.h[k]+=e*a;S.dx[k]*=1-a;S.dz[k]*=1-a;on=true}}if(on)S.dirty=true}
  draw(D,show){const S=show.snow,t=this.t,to=this.to,d=IN,big=this.big;
    const spot=(j,u,s)=>{const i=clamp((s-S0)/DS,0,SN-1.001),a=i|0,v=i-a,p=(to[j*SN+a]*(1-v)+to[j*SN+a+1]*v),q=(to[j*SN+SN+a]*(1-v)+to[j*SN+SN+a+1]*v),e=p*(1-u)+q*u,y=-YM+2*YM*(j+u)/(NC-1);return[SHO[0]+SL[0]*y+d[0]*e,SHO[1]+SL[1]*y+d[1]*e]};
    const put=(q,j,u,s,b,v,H,ang,l,w,lift)=>{let[x,z]=spot(j,u,s);if(s>.1&&inBox(x,z)){const g=S.at(x,z),e=clamp(1.5*(S.h[g]-S.h0[g]),-.35,.35);x-=d[0]*e;z-=d[1]*e}const E=isleSD(x,z);if(E>-.34||v<.04)return;const hump=H*Math.exp(-(((b-.07)/.15)**2)),sl=clamp(H*9*((b<.07?1:-.75)*Math.min(1,Math.abs(b-.07)/.08))*Math.exp(-(((b-.07)/.2)**2)),-.8,.8),c=Math.cos(ang),n=Math.sin(ang),g=.09*Math.sin(q.h+t*2.4);
      const y=s<.02?SEA+.012:Math.max(crust(S,x,z)+.014,lerp(SEA+.012,0,sstep(0,.3,s)));D.put([x,y+hump+.004*Math.sin(q.h+t*3),z],V.norm([d[0]*sl+g,1,d[1]*sl+g*.6]),[SL[0]*c+d[0]*n,0,SL[1]*c+d[1]*n],l*.5,w*.5,q.L,q.S,{k:10,x:[v,0,0,0],r:q.r,br:q.br,lift})};
    for(const o of this.sl){const w=o.w;if(!w)continue;const A=q=>{const c=(q.y+YM)/(2*YM)*(NC-1.001);return[c|0,c-(c|0)]},soft=E=>E;
      for(const q of o.flow){const[j,u]=A(q),T=o.T[j]*(1-u)+o.T[j+1]*u,L=o.L[j]*(1-u)+o.L[j+1]*u,r=clamp((T-w.up)/w.back),up=clamp(T/w.up),len=T<0?.50+.25*w.R:lerp(.50+.25*w.R,Math.max(.2,L+.35),Math.min(1,up*1.6)),b=(1-q.f)*len,s=L-b;if(s<S0+.1||s<-.5&&T>.4)continue;
        const v=sstep(-2.0,-.7,T)*(1-sstep(.55,.98,r))*(1-sstep(.08,.4,r)*sstep(.45,.05,s))*sstep(0,.05,b)*(T<0?sstep(len,len*.6,b):1),H=.095*w.H*sstep(-1.9,-.3,T)*(T<0?1:Math.pow(1-up,1.4));put(q,j,u,s,b,v,H,q.j+1.45*sstep(.05,.45,r)*(q.h>3.14?1:-1),q.l*(1+.4*r),q.w*(1-.35*r),.18+.15*q.r[0])}
      for(const q of o.net){const[j,u]=A(q),T=o.T[j]*(1-u)+o.T[j+1]*u;if(T<-.5)continue;const L=o.L[j]*(1-u)+o.L[j+1]*u,r=clamp((T-w.up)/w.back),up=clamp(T/w.up),len=Math.max(.30,L+.35),b=(1-q.f)*len,s=L-b;if(s<-.4)continue;
        // froth closes over everything as it breaks, then the net opens and lets go strand by strand
        const old=sstep(-.1,w.up+w.back*.75,T),v=sstep(-.5,.1,T)*sstep(1.25*old-.12,1.25*old+.10,q.p*(.55+.45*q.f)+.06)*(1-sstep(.6,.95,r))*(1-sstep(.08,.4,r)*sstep(.45,.05,s));put(q,j,u,s,b,v,.095*w.H*(T<0?1:Math.pow(1-up,1.4)),Math.atan2(Math.sin(q.a)*lerp(.45,1.5,Math.max(up*.6,r)),Math.cos(q.a)),q.l*(1+.5*r),q.w*(1-.25*r),.42)}
      for(const q of o.lip){const[j,u]=A(q),T=o.T[j]*(1-u)+o.T[j+1]*u,L=o.L[j]*(1-u)+o.L[j+1]*u,r=clamp((T-w.up)/w.back),up=clamp(T/w.up);if(T<-1.3)continue;
        if(q.stay&&T>w.up){if(!q.left){q.left=true;const[x,z]=spot(j,u,L-q.b*1.1-.05*Math.abs(noise(q.y*5,w.sd)));if(isleSD(x,z)<-.36&&L>.12&&this.line.length<900)this.line.push({x,z,a:0,life:(rr(1.0,3.4)+rnd()*w.R*1.5)*clamp(.62+.9*noise(q.y*2.3,w.sd+5),.12,1.25),q,g:Math.atan2(SL[1]*Math.cos(q.j)+d[1]*Math.sin(q.j),SL[0]*Math.cos(q.j)+d[0]*Math.sin(q.j))})}continue}
        const b=q.b*(1+1.6*(T<0?1:1-up)*w.H)+r*(.15+.9*q.r[0]),v=sstep(-1.3,-.35,T)*(1-sstep(.05,.42,r))*(1-sstep(.02,.2,r)*sstep(.5,.1,L-b));put(q,j,u,L-b,b,v,.095*w.H*(T<0?1:Math.pow(1-up,1.4)),q.j+1.3*sstep(0,.3,r),q.l*(1+.3*w.H*(1-up)),q.w*(1+.5*w.H*(1-up)),.5)}}
    for(const m of this.line){const q=m.q,k=m.a/m.life,v=1-sstep(.35,1,k);if(v<.04)continue;D.put([m.x,crust(S,m.x,m.z)+.012,m.z],[0,1,0],[Math.cos(m.g),0,Math.sin(m.g)],q.l*.5,q.w*.5*(1-.45*k),q.L,q.S,{k:10,x:[v,0,0,0],r:q.r,br:q.br,lift:.4})}}
}
class Beach extends Place{
  constructor(){super();this.turtles=[];this.done=false;this.plov=new Plover();this.whelk=[new Housed(-1.0,.30,.78,()=>WHELK,ROCK,.8)];this.sea=(Q<1)?new Swash(330,520,420,1.25):new Swash(560,900,760,1);this.gale=.13;this.lead=1.7;this.tr=[];this.set=0;this.rocks=ROCK;this.sea.add(1.6,.40,2.0,3.4,.5);
    // dry sand comes down from the dune on the land breeze, and meets the water half way
    const S=this.snow,n=S.n;this.fb=new Float32Array(n);for(let k=0;k<n;k++){const x=BOX.x0+(k%BOX.nx)*S.cx,z=BOX.z0+((k/BOX.nx)|0)*S.cz;this.fb[k]=3.2+1.25*(4.7-Math.min(4.7,seaD(x,z)))+.55*noise(x*1.3,z*1.3,6)+.25*noise(x*4,z*4,2)}
    S.blow=dt=>{S.dirty=true;S.gust+=dt;const g=S.gust;let left=0;for(let k=0;k<n;k++){const e=S.h0[k]-S.h[k],m=Math.abs(e)+.4*(Math.abs(S.dx[k])+Math.abs(S.dz[k]));if(m<5e-5)continue;const r=sstep(0,1.1,g-this.fb[k])*1.9+(g>12.5?2.5:0),a=1-Math.exp(-dt*r);S.h[k]+=e*a;S.dx[k]*=1-a;S.dz[k]*=1-a;if(m>.0022)left++}
      S.frost(dt);if(left||g<9)return false;S.gust=-1;S.h.set(S.h0);for(const a of[S.dx,S.dz,S.w,S.rf])a.fill(0);S.f.fill(1);S.lying=S.touched=false;S.dirty=true;return true}}
  rim(p,u,s,sp,G){const e=rr(.35,.8);this.puff([p[0]+u[0]*rr(.3,.7)-u[1]*s*e,G+.14+rr(0,.06),p[1]+u[1]*rr(.3,.7)+u[0]*s*e],[u[0]*sp*rr(.10,.28)-u[1]*s*rr(.2,.6),rr(.35,.95),u[1]*sp*rr(.10,.28)+u[0]*s*rr(.2,.6)],rr(.3,.55),rr(.022,.050),rr(.012,.024),4.2)}
  drizzle(x,z){this.puff([x,ground(x,z)+rr(.35,.8),z],[rr(-.03,.08),rr(-1.5,-1.0),rr(-.04,.06)],rr(.3,.5),rr(.03,.06),rr(.010,.020),.5)}
  track(o,s,bird){if(this.tr.length>640)this.tr.shift();const n=s*(bird?.018:.052),c=Math.cos(o.a),q=Math.sin(o.a),x=o.x-q*n-c*(bird?0:.02),z=o.z+c*n-q*(bird?0:.02);if(seaD(x,z)<.03)return;this.tr.push({x,z,a:o.a+(bird?0:s*.9),v:0,l:bird?.030:.042,w:bird?.014:.018,r:[rnd(),rnd(),.1,rnd()],b:12+(rnd()*4|0)})}
  splash(x,z,n,h){for(let i=0;i<n;i++){const a=rr(0,TAU);this.puff([x+Math.cos(a)*.04,SEA+.04,z+Math.sin(a)*.04],[Math.cos(a)*rr(.1,.4),rr(.3,.7)*h,Math.sin(a)*rr(.1,.4)],rr(.25,.42),rr(.022,.045),rr(.010,.020),4);const c=foamTint(),q=this.dust[this.dust.length-1];if(q){q.L=rgb(c[0]);q.S=rgb(c[1])}}}
  during(dt,g){const W=this.sea,t=W.t;
    // the sea holds back a moment, then comes in five times, each time a little further
    if(this.er>=0&&!this.set){this.set=1;W.q=[];const t0=Math.max(t+1.9,W.last+2.2);[[0,1.05,1.5,2.5,.8],[2.4,1.70,1.8,2.9,1],[5.1,2.30,2.1,3.3,1.15],[8.2,2.85,2.4,3.9,1.3],[11.9,1.15,1.7,3.2,.8]].forEach(w=>W.add(t0+w[0],w[1],w[2],w[3],w[4]));this.setEnd=t0+13}
    if(this.set&&t>this.setEnd&&this.er<0&&g<0){this.set=0;if(!W.q.length)W.add(Math.max(t+1.2,W.last+4.4),.42,2.0,3.4,.5)}
    if(!this.set&&!W.q.length)W.add(W.last+rr(5.6,7.0),rr(.28,.46),rr(1.8,2.2),rr(3.0,3.8),rr(.4,.6));if(W.q.length&&!this.set&&W.q[0].at<t-3)W.q[0].at=t+1.5;
    W.step(dt,this.snow);if(this.set&&this.snow.touched)W.smooth(this.snow,dt);
    this.br=g>=0?sstep(2.6,4.2,g)*(1-sstep(7.6,9.2,g)):0;this.gale=g>=0?(g<3.6?.13+.55*this.br:.9*this.br):.13;
    for(let i=0,n=dt*420*this.br;i<n;i++){const k=rnd()*this.snow.n|0;for(let c=0,q=k;c<24;c++,q=(q+997*(c+1))%this.snow.n){const u=g-this.fb[q];if(u<-.25||u>1.1)continue;const x=BOX.x0+(q%BOX.nx)*this.snow.cx,z=BOX.z0+((q/BOX.nx)|0)*this.snow.cz;if(isleSD(x,z)>-.6)continue;const v=rr(.7,1.5);this.puff([x,crust(this.snow,x,z)+rr(.02,.09),z],[-IN[0]*v,rr(-.02,.10),-IN[1]*v],rr(.35,.6),rr(.05,.10),rr(.010,.018),.35);break}}
    // spray where the front breaks
    for(const o of W.sl)if(o.w&&o.w.R>.7)for(let i=0,n=dt*120*o.w.H;i<n;i++){const j=rnd()*(NC-1)|0,T=o.T[j];if(T<-.3||T>o.w.up*.55)continue;const y=-YM+2*YM*j/(NC-1),i0=clamp((o.L[j]-S0)/DS,0,SN-2)|0,e=W.to[j*SN+i0],x=SHO[0]+SL[0]*y+IN[0]*e,z=SHO[1]+SL[1]*y+IN[1]*e;if(isleSD(x,z)>-.45)continue;this.splash(x,z,1,.9);const p=this.dust[this.dust.length-1];if(p){p.p[1]=Math.max(SEA,crust(this.snow,x,z))+.06;p.v[0]+=IN[0]*.9;p.v[2]+=IN[1]*.9}}}
  live(dt,o){const S=this.snow,nest=S.h[S.at(NEST[0],NEST[1])];
    if(!this.done&&nest<.055&&!o.alarm&&S.touched){this.open=(this.open||0)+dt;if(this.open>.5){this.done=true;this.turtles=Array.from({length:(Q<1)?12:15},(_,i)=>new Turtle(i));this.ev.push('wake')}}else if(!this.done)this.open=0;
    if(this.done&&!S.touched&&!this.turtles.length)this.done=false;
    if(!this.done&&!o.alarm&&nest>.1&&(this.stir=(this.stir===undefined?3:this.stir)-dt)<0){this.stir=rr(3,6);for(let i=0;i<9;i++){const a=rr(0,TAU),r=rr(.02,.14);this.puff([NEST[0]+Math.cos(a)*r,crust(S,...NEST)-.02,NEST[1]+Math.sin(a)*r],[Math.cos(a)*.2,rr(.3,.7),Math.sin(a)*.2],rr(.3,.5),rr(.025,.05),rr(.012,.022),3)}this.ev.push('stir')}
    for(const t of this.turtles){t.step(dt,this,o.at,o.hand?o.hv:null);if(t.ev===1){this.ev.push('out');for(let i=0;i<5;i++){const a=rr(0,TAU);this.puff([t.x+Math.cos(a)*.05,ground(t.x,t.z)+.04,t.z+Math.sin(a)*.05],[Math.cos(a)*.3,rr(.3,.7),Math.sin(a)*.3],rr(.3,.45),rr(.022,.04),rr(.011,.02),3.6)}}if(t.ev===2){this.ev.push('plip');this.splash(t.x,t.z,6,.8)}}
    this.turtles=this.turtles.filter(t=>t.mode!=='gone');
    // the sea waits for the last of them
    if(this.turtles.some(t=>t.mode!=='swim'))this.since=Math.min(this.since,this.wait-1.8);
    {const M=this.guest,p=this.plov;p.step(dt,this,M&&Math.hypot(M.x-p.x,M.z-p.z)<.8?[M.x,M.z]:o.at,o.alarm)};if(this.plov.ev)this.ev.push('peep');for(const w of this.whelk)w.step(dt,S,o.at,o.alarm);
    for(const m of this.tr){m.v=Math.min(1,m.v+dt*5);if(o.hand&&Math.hypot(m.x-o.hand[0],m.z-o.hand[1])<.62||this.sea.at(m.x,m.z)>.08)m.out=1;if(m.out)m.v-=dt*9}this.tr=this.tr.filter(m=>m.v>0)}
  show(D){for(const m of this.tr){const y=crust(this.snow,m.x,m.z)+.006;D.put([m.x,y,m.z],[-.35,.9,.1],[Math.cos(m.a),0,Math.sin(m.a)],m.l*.5,m.w*.5,TRK[m.c?2:0],TRK[m.c?3:1],{k:10,x:[m.v,0,0,0],r:m.r,br:m.b,lift:.3})}
    for(const t of this.turtles)t.draw(this);this.plov.draw(this);for(const w of this.whelk)w.draw(this);this.sea.draw(this.dy,this)}
  beasts(){return[...this.turtles.map(t=>['tartarughina',t.mode,t.x,t.z]),['fratino',this.plov.mode==='stand'?'fermo':'corre',this.plov.x,this.plov.z],...this.whelk.map(h=>['paguro',h.in>.5?'chiuso':'fermo',h.x,h.z])]}
  heard(d){const n=this.turtles.filter(t=>t.mode==='run').length,c=NC>>1;let rush=0,fizz=0,wash=0;for(const o of this.sea.sl)if(o.w){const T=o.T[c],w=o.w,k=Math.min(1,w.R/2.6);if(T<w.up)rush=Math.max(rush,k*sstep(-1.2,.15,T)*(1-.75*sstep(.2,1,T/w.up)));fizz=Math.max(fizz,k*sstep(.15*w.up,w.up,T)*(1-sstep(.25,1,(T-w.up)/w.back)));wash=Math.max(wash,sstep(-.6,.6,T)*(1-sstep(w.up,w.up+w.back,T)))}
    return{...super.heard(d),wash,rush,fizz,tide:this.set?1:0,feet:n,fall:this.br||0}}
}
const TRK=[rgb('#AB8C76'),rgb('#776E94'),rgb('#F6E9D1'),rgb('#B2A9C7')];
const HINT=v=>[lerp(-3.1,.1,softRamp(v,.4)),.75+.30*Math.sin(v*Math.PI)],newShow=()=>new Beach(),newSound=(c,o)=>new BeachSound(c,o);
