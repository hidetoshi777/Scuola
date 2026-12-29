// ---------- il cortile di sera: hinged shutters, lamp switch, pettable cat, flocking fireflies, wall gecko, reactive foliage & jar ----------
const NOFISH={F:new Float32Array(32),G:new Float32Array(32)};
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
const MAX_ANG=2.55; // ~146 deg swing outward against the facade
const rotY=(a)=>{const c=Math.cos(a),s=Math.sin(a);return v=>[c*v[0]-s*v[2],v[1],s*v[0]+c*v[2]]};
// exact height map matching world.js cheek wall and lava-stone steps
const catFloor=(x,z)=>{if(x>=.16&&x<=1.12&&z>=-1.15&&z<=-.04)return .56;if(x>=-1.26&&x<=.16){if(z>=-1.15&&z<-.72)return .46;if(z>=-.72&&z<-.40)return .30;if(z>=-.40&&z<=-.08)return .15}return ground(x,z)};
class Cortile extends Scene{
  constructor(){super();this.snow=new Snow();this.stems=new Stems();this.t=0;this.wind=0;this.gust=-1;this.dust=[];this.dy=new Buf(10500);
    this.aL=0;this.aR=0;this.vL=0;this.vR=0;this.hx=null;this.creak=0;this.since=99;this.wait=26;this.speed=0;this.ev=[];
    this.lampOn=true;this.lampK=1;this.pet=0;this.purr=0;this.lastSp=0;this.rusT=0;this.shimT=0;
    this.wasDown=false;this.wasLay=false;this.pressT=0;this.dragDist=0;this.pressH=null;this.pressG=null;this.stepHold=0;
    // ginger courtyard cat (hops between right parapet and warm lit steps)
    this.cat=new Beast(()=>CAT,1.02,catFloor,.115);this.cat.x=CAT_SPOT[0];this.cat.z=CAT_SPOT[2];this.cat.a=1.18;this.cat.sit=1;this.cat.vis=1;this.cat.low=.18;this.cat.hp=-.28;this.cat.neck=[.074,.050];this.cat.up=.88;this.cat.rump=.150;
    this.catMode='wall';this.catT=0;this.catFrom=[CAT_SPOT[0],CAT_SPOT[2]];this.catTo=[CAT_SPOT[0],CAT_SPOT[2]];this.catIdle=0;this.catWait=2;
    this.moths=Array.from({length:6},(_,i)=>({ph:rr(0,TAU),r:rr(.22,.58),h:rr(.95,2.05),s:rr(.7,1.45),d:i&1?1:-1,vis:0,ox:0,oy:0,vx:0,vy:0}));
    this.flies=Array.from({length:22},(_,i)=>{const hx=i<9?rr(-2.65,-1.25):rr(1.30,3.60),hy=rr(.38,2.05),hz=i<9?rr(-1.05,1.35):rr(-1.05,1.85);return{x:hx,y:hy,z:hz,vx:0,vy:0,vz:0,hx,hy,hz,ph:rr(0,TAU),s:rr(.4,.9),free:0}});
    // Sicilian wall gecko behind jasmine on warm facade plaster
    this.gk={mode:'hide',x:-2.25,y:1.55,a:.3,tx:-2.25,ty:1.55,v:0,d:0,wait:1.2,run:0,vis:0};
    this.petals=[]}
  get openv(){return(this.aL+this.aR)*.5}
  breeze(){if(this.gust<0){this.gust=0;this.ev.push('breeze')}}
  shed(x,y,z,n,kind){const C=kind==='jas'?['#FCF8EC','#BFC6E0']:kind==='ger'?['#E85A4A','#8C3E58']:['#A8B686','#526E6A'];
    for(let i=0;i<n&&this.petals.length<90;i++)this.petals.push({x:x+rr(-.12,.12),y:y+rr(-.06,.12),z:z+rr(-.08,.08),vx:rr(-.45,.45)+this.wind*.8,vy:rr(.15,.75),vz:rr(-.25,.45),a:0,life:rr(2.4,4.2),h:rr(0,TAU),L:rgb(vary(C[0],6)),S:rgb(vary(C[1],5)),b:12+(rnd()*4|0),l:kind==='oli'?rr(.055,.085):rr(.036,.056),w:kind==='oli'?rr(.018,.026):rr(.028,.040)})}
  rustleNow(){if(this.rusT<=0){this.ev.push('rustle');this.rusT=.25}}
  doTap(h,g){
    const op=this.openv;
    // 1. lamp switch inside open doorway
    if(this.aL>.38&&this.aR>.38&&h&&h[0]>DX0+.06&&h[0]<DX1-.06&&h[1]>DY0+.06&&h[1]<DY1-.06){this.lampOn=!this.lampOn;this.ev.push('switch');return}
    // 2. shutters (tap-to-open / tap-to-close)
    if(h&&h[1]>DY0-.25&&h[1]<DY1+.20){
      const hitL=this.aL<.5?(h[0]>DX0-.15&&h[0]<DMID+.06):(h[0]>DX0-.75&&h[0]<DX0+.18);
      const hitR=this.aR<.5?(h[0]>DMID-.06&&h[0]<DX1+.15):(h[0]>DX1-.18&&h[0]<DX1+.75);
      if(hitL){this.vL=this.aL<.5?4.5:-4.5;this.since=0;return}
      if(hitR){this.vR=this.aR<.5?4.5:-4.5;this.since=0;return}}
    // 3. terracotta jar: hollow toc + 3 fireflies fly out!
    if(g&&Math.hypot(g[0]-JAR[0],g[1]-JAR[2])<.58){this.ev.push('jar');let spawned=0;
      for(const f of this.flies){if(f.free<=0&&spawned<3){f.x=JAR[0]+rr(-.08,.08);f.y=.78;f.z=JAR[2]+rr(-.08,.08);f.vx=rr(-.35,.55);f.vy=rr(.85,1.45);f.vz=rr(.2,.65);f.free=7;spawned++}}
      if(spawned<3)this.shed(JAR[0],.74,JAR[2],4,'jas');return}
    // 4. pet the cat
    if(g&&Math.hypot(g[0]-this.cat.x,g[1]-this.cat.z)<.60){this.pet=1.9;return}
    // 5. geranium pots
    if(g)for(const p of POTS)if(Math.hypot(g[0]-p[0],g[1]-p[2])<.44){this.shed(p[0],p[1]+.30,p[2],6,'ger');this.rustleNow();return}
    // 6. jasmine vine
    if(h&&h[0]>-2.48&&h[0]<-1.12&&h[1]>.12&&h[1]<2.60){this.shed(h[0],h[1],WZ+.14,7,'jas');this.rustleNow();return}
    // 7. olive tree canopy
    if(g&&Math.hypot(g[0]-OLIVE[0],g[1]-OLIVE[2])<1.15){this.shed(OLIVE[0]+rr(-.4,.4),1.75,OLIVE[2]+rr(-.3,.3),8,'oli');this.rustleNow()}}
  step(dt,hand,o={}){this.ev=[];this.t+=dt;this.rusT-=dt;this.shimT-=dt;
    const B=this.stems;B.step(dt,o.ray);this.rustle=B.rustle;
    if(B.hits.length){for(const i of B.hits){if(rnd()<.38){const s=B.s,q=i*11;this.shed(s[q+3],s[q+4],s[q+5],1,'oli')}}this.rustleNow()}
    // facade plane intersection
    let h=null;if(o.ray){const t=(WZ+.08-EYE[2])/o.ray[2];if(t>0&&t<60)h=[EYE[0]+o.ray[0]*t,EYE[1]+o.ray[1]*t]}
    const at=o.at||null;
    // track clean tap on release (pointerup)
    if(o.down){if(!this.wasDown){this.pressT=0;this.dragDist=0;this.pressH=h;this.pressG=at;this.wasLay=!!o.lay}
      else{this.pressT+=dt;if(at&&this.lastG)this.dragDist+=Math.hypot(at[0]-this.lastG[0],at[1]-this.lastG[1]);if(o.lay)this.wasLay=true}}
    else if(this.wasDown){if(!this.wasLay&&this.pressT<.30&&this.dragDist<.22)this.doTap(this.pressH,this.pressG);this.wasLay=false}
    this.wasDown=!!o.down;this.lastG=at;
    // direct hinged shutter dragging + foliage brushing
    let sp=0,active=false;
    if(o.ray&&!o.lay&&h){
      const hx=h[0],hy=h[1];
      if(hy>DY0-.85&&hy<DY1+.70&&hx>DX0-1.6&&hx<DX1+1.6){active=true;
        if(this.hx!==null){const dx=hx-this.hx;sp=Math.abs(dx)/dt;
          if(hx<DMID+.65){if(dx<0){this.vL+=-dx*8.5;if(this.aL>.30)this.vR+=-dx*3.2}else if(this.aL>.02&&hx<DMID+.20){this.vL-=dx*7.5}}
          if(hx>DMID-.65){if(dx>0){this.vR+=dx*8.5;if(this.aR>.30)this.vL+=dx*3.2}else if(this.aR>.02&&hx>DMID-.20){this.vR+=dx*7.5}}
          if(Math.abs(dx)>.001)this.since=0}
        this.hx=hx}else this.hx=null;
      // brush jasmine vine while dragging
      if(o.down&&hx>-2.48&&hx<-1.12&&hy>.15&&hy<2.58&&sp>.25&&rnd()<dt*16){this.shed(hx,hy,WZ+.14,1,'jas');this.rustleNow()}}
    else this.hx=null;
    // brush geranium pots while moving hand across them
    if(at&&o.down){for(const p of POTS)if(Math.hypot(at[0]-p[0],at[1]-p[2])<.38&&rnd()<dt*11){this.shed(p[0],p[1]+.28,p[2],1,'ger');this.rustleNow()}}
    if(o.lay){this.vL-=dt*2.4*clamp(this.aL*4);this.vR-=dt*2.4*clamp(this.aR*4);this.since=0;sp=1.2}
    if(!active&&!o.lay)this.since+=dt;
    // evening breeze
    if(this.gust>=0){this.gust+=dt;if(this.gust>4.2)this.gust=-1}
    else if(this.openv>.08&&this.since>this.wait&&!active&&!o.lay){this.gust=0;this.since=0}
    const wt=this.gust>=0?.85*sstep(0,.7,this.gust)*(1-sstep(2.6,4.2,this.gust)):0;
    this.wind+=(wt-this.wind)*Math.min(1,dt*2.2);
    if(this.gust>=0&&this.since>4){this.vL-=wt*dt*.55*this.aL;this.vR-=wt*dt*.55*this.aR}
    // spring-damped hinge integration
    const damp=Math.exp(-dt*5.5);this.vL*=damp;this.vR*=damp;
    this.aL+=this.vL*dt;this.aR+=this.vR*dt;
    for(const[k,vk]of[['aL','vL'],['aR','vR']]){
      if(this[k]<=0){if(this[vk]<-.32)this.ev.push('latch');this[k]=0;this[vk]=Math.max(0,-this[vk]*.16)}
      if(this[k]>=1){if(this[vk]>.32)this.ev.push('thud');this[k]=1;this[vk]=Math.min(0,-this[vk]*.16)}}
    this.creak+=(Math.min(1,(Math.abs(this.vL)+Math.abs(this.vR))*.65)-this.creak)*Math.min(1,dt*10);
    if(at&&this.prevAt)sp=Math.max(sp,Math.hypot(at[0]-this.prevAt[0],at[1]-this.prevAt[1])/dt);
    this.prevAt=at?at.slice():null;
    this.speed+=(sp-this.speed)*Math.min(1,dt*10);
    this.lampK=ease(this.lampK,this.lampOn?1:0,12,dt);
    const op=this.openv;
    // cat: pet, purr, hop onto warm lit steps and explore
    this.stepCat(dt,op,at,sp);
    // moths flutter around open warm doorway and dodge the pointer
    for(const m of this.moths){m.vis=ease(m.vis,sstep(.12,.52,op)*this.lampK,2.8,dt);
      if(h&&m.vis>.1){const a=this.t*m.s*m.d+m.ph,mx=DMID+Math.sin(a)*m.r+m.ox,my=m.h+.14*Math.sin(a*2.1+m.ph)+m.oy,d=Math.hypot(mx-h[0],my-h[1]);
        if(d<.48&&d>.001){m.vx+=(mx-h[0])/d*dt*3.4;m.vy+=(my-h[1])/d*dt*3.4}}
      m.vx+=(-m.ox*2.5-m.vx*3.2)*dt;m.vy+=(-m.oy*2.5-m.vy*3.2)*dt;m.ox+=m.vx*dt;m.oy+=m.vy*dt}
    // flocking fireflies drawn to gentle hand, scattered by fast flick
    for(const f of this.flies){if(f.free>0)f.free-=dt;
      const wx=f.hx+.20*Math.sin(this.t*f.s+f.ph),wy=f.hy+.14*Math.sin(this.t*f.s*1.4+f.ph*2),wz=f.hz+.18*Math.cos(this.t*f.s*.9+f.ph);
      const fk=f.free>0?.22:.95;f.vx+=(wx-f.x)*fk*dt;f.vy+=(wy-f.y)*fk*dt;f.vz+=(wz-f.z)*fk*dt;
      if(at){const tx=at[0],tz=at[1],ty=Math.max(.35,ground(tx,tz)+.48),dx=tx-f.x,dy=ty-f.y,dz=tz-f.z,d=Math.hypot(dx,dy,dz)+.001;
        if(sp<2.2&&d<2.6){const orb=Math.atan2(dz,dx)+1.3;f.vx+=(dx/d*1.8+Math.cos(orb)*.9)*dt;f.vy+=dy/d*1.6*dt;f.vz+=(dz/d*1.8+Math.sin(orb)*.9)*dt}
        else if(sp>=2.2&&d<1.35){f.vx+=(-dx/d*4.5-dz/d*1.8)*dt;f.vy+=1.5*dt;f.vz+=(-dz/d*4.5+dx/d*1.8)*dt;if(this.shimT<=0){this.ev.push('shimmer');this.shimT=.22}}}
      f.vx+=this.wind*.6*Math.sin(this.t*2+f.ph)*dt;
      const fd=Math.exp(-dt*2.4);f.vx*=fd;f.vy*=fd;f.vz*=fd;f.x+=f.vx*dt;f.y=clamp(f.y+f.vy*dt,.18,2.6);f.z+=f.vz*dt}
    // wall gecko
    this.stepGecko(dt,op,h);
    // tumbling petals and olive leaves
    for(const q of this.petals){q.a+=dt;q.vy-=1.15*dt;q.vx+=(this.wind*.9+.35*Math.sin(q.a*4+q.h)-q.vx*.9)*dt;q.vz+=(-q.vz*.9+.22*Math.cos(q.a*3.5+q.h))*dt;
      const g=catFloor(q.x,q.z)+.018;if(q.y>g){q.x+=q.vx*dt;q.y=Math.max(g,q.y+q.vy*dt);q.z+=q.vz*dt}else{q.vx=q.vz=0}}
    this.petals=this.petals.filter(q=>q.a<q.life);
    this.rare(dt,o);this.weather(dt,o)}
  stepCat(dt,op,at,sp){const c=this.cat;c.t=this.t;const lit=op>.30&&this.lampOn;
    if(at&&Math.hypot(at[0]-c.x,at[1]-c.z)<.56&&sp<3.5)this.pet=Math.max(this.pet,.55);
    this.pet=Math.max(0,this.pet-dt);this.purr=ease(this.purr,this.pet>.05?1:0,5,dt);
    const onSteps=at&&at[0]>-1.05&&at[0]<.15&&at[1]>-.95&&at[1]<.20;
    if(this.catMode==='wall'){
      c.sit=ease(c.sit,1,4,dt);c.v=0;c.air=0;
      c.low=ease(c.low,lerp(.18,0,sstep(.15,.55,op)*this.lampK),3,dt);
      c.hp=ease(c.hp,this.pet>.05?.14:lerp(-.28,.06,sstep(.15,.55,op)*this.lampK),3,dt);
      c.nk=ease(c.nk,this.pet>.05?.14:0,3,dt);
      c.hr=ease(c.hr,this.pet>.05?.18*Math.sin(this.t*3.1):0,3,dt);
      c.tp=ease(c.tp,this.pet>.05?.62:.12,3.5,dt);
      c.wag=(this.pet>.05?.38:.18*sstep(.2,.6,op)*this.lampK)*Math.sin(this.t*(this.pet>.05?3.6:1.9));
      const wantY=lit||this.pet>.05?(at?clamp(wrapA(Math.atan2(at[1]-c.z,at[0]-c.x)-c.a)*.7,-.9,.9):.35*Math.sin(this.t*.45)):0;
      c.hy=ease(c.hy,wantY,2.8,dt);
      if(lit&&op>.55&&onSteps)this.stepHold+=dt;else this.stepHold=Math.max(0,this.stepHold-dt);
      if(this.stepHold>.65){this.stepHold=0;this.catMode='hop_down';this.catT=0;this.catFrom=[c.x,c.z];this.catTo=[-.22,-.56];c.sit=.2;c.a=Math.atan2(-.56-c.z,-.22-c.x)}}
    else if(this.catMode==='hop_down'||this.catMode==='hop_up'){this.catT+=dt/.58;const u=clamp(this.catT);
      c.x=lerp(this.catFrom[0],this.catTo[0],u);c.z=lerp(this.catFrom[1],this.catTo[1],u);c.air=.18*Math.sin(u*Math.PI);c.sit=lerp(.25,.65,u);c.v=.3;c.d+=dt*.35;
      if(u>=1){c.air=0;if(this.catMode==='hop_down'){this.catMode='steps';this.catIdle=0;this.catWait=1.6;this.catTo=[-.48,-.52]}else{this.catMode='wall';c.a=1.18}}}
    else{ // walking curiously on the warm lit steps
      this.catIdle=onSteps||this.pet>.05?0:this.catIdle+dt;
      const dx=this.catTo[0]-c.x,dz=this.catTo[1]-c.z,l=Math.hypot(dx,dz);
      if(l>.05){c.sit=ease(c.sit,0,6,dt);c.v=ease(c.v,.34,6,dt);c.a+=clamp(wrapA(Math.atan2(dz,dx)-c.a)*6,-5,5)*dt;c.x+=Math.cos(c.a)*c.v*dt;c.z+=Math.sin(c.a)*c.v*dt;c.d+=c.v*dt}
      else{c.v=ease(c.v,0,9,dt);c.sit=ease(c.sit,.95,3.5,dt);this.catWait-=dt;
        if(this.catWait<0){this.catWait=rr(2.2,4.5);this.catTo=onSteps?[clamp(at[0],-.88,-.06),clamp(at[1],-.80,-.22)]:[rr(-.85,-.08),rr(-.76,-.24)]}}
      c.hp=ease(c.hp,this.pet>.05?.16:.05,3,dt);c.tp=ease(c.tp,this.pet>.05?.65:.35,3,dt);c.wag=(this.pet>.05?.4:.22)*Math.sin(this.t*3);
      c.hy=ease(c.hy,at?clamp(wrapA(Math.atan2(at[1]-c.z,at[0]-c.x)-c.a)*.7,-.9,.9):.25*Math.sin(this.t*.6),3,dt);
      if(!lit||op<.30||this.catIdle>11){this.catMode='hop_up';this.catT=0;this.catFrom=[c.x,c.z];this.catTo=[CAT_SPOT[0],CAT_SPOT[2]];c.a=Math.atan2(CAT_SPOT[2]-c.z,CAT_SPOT[0]-c.x)}}}
  stepGecko(dt,op,h){const g=this.gk,warm=op>.35&&this.lampOn;g.wait-=dt;
    const dh=h?Math.hypot(h[0]-g.x,h[1]-g.y):9;
    if(g.mode==='hide'){g.vis=ease(g.vis,0,6,dt);if(warm&&g.wait<0&&dh>.95){g.mode='out';g.tx=rr(-2.30,-1.84);g.ty=rr(1.52,2.34);g.run=.55}return}
    g.vis=ease(g.vis,1,8,dt);
    if(g.mode!=='flee'&&(!warm||dh<.78)){g.mode='flee';g.tx=-2.36;g.ty=1.50;this.rustleNow()}
    if(g.mode==='flee'){const l=Math.hypot(g.tx-g.x,g.ty-g.y);g.v=ease(g.v,1.8,14,dt);if(l<.08){g.mode='hide';g.wait=rr(4,8);g.v=0;return}}
    else{const l=Math.hypot(g.tx-g.x,g.ty-g.y);g.run-=dt;if(g.run<-rr(.9,2.8)){g.run=rr(.30,.65);if(l<.08){g.tx=rr(-2.30,-1.84);g.ty=rr(1.50,2.36)}}
      g.v=ease(g.v,g.run>0&&l>.04?.65:0,16,dt)}
    if(g.v>.03){const w=Math.atan2(g.ty-g.y,g.tx-g.x);g.a+=clamp(wrapA(w-g.a)*12,-10,10)*dt;g.x+=Math.cos(g.a)*g.v*dt;g.y+=Math.sin(g.a)*g.v*dt;g.d+=g.v*dt}}
  compose(){const D=this.dy,t=this.t;D.n=0;
    const rL=rotY(this.aL*MAX_ANG),rR=rotY(-this.aR*MAX_ANG);
    this.emit(SHUTTER_L,(id,p)=>{const q=rL(p);return{p:[HL[0]+q[0],HL[1]+q[1],HL[2]+q[2]],r:rL}},1);
    this.emit(SHUTTER_R,(id,p)=>{const q=rR(p);return{p:[HR[0]+q[0],HR[1]+q[1],HR[2]+q[2]],r:rR}},1);
    this.cat.draw(this);
    // wall gecko hugging facade plaster
    if(this.gk.vis>.04){const g=this.gk,ca=Math.cos(g.a),sa=Math.sin(g.a),wig=g.v>.05?.18*Math.sin(g.d*26):0;
      const R=(a)=>{const c=Math.cos(a),s=Math.sin(a);return v=>[c*v[0]-s*v[1],s*v[0]+c*v[1],v[2]]};
      this.emit(GECKO,(id,p)=>{const la=id===1?wig:id===2?-wig*1.3:id>2?(id&1?wig:-wig)*.8:0,r=R(g.a+la),q=r(p);return{p:[g.x+q[0],g.y+q[1],WZ+.090+q[2]],r}},g.vis)}
    // moths fluttering around warm open doorway
    for(const m of this.moths){if(m.vis<.03)continue;const a=t*m.s*m.d+m.ph,x=DMID+Math.sin(a)*m.r+m.ox,z=WZ+.32+Math.abs(Math.cos(a*1.3))*.42,y=m.h+.14*Math.sin(a*2.1+m.ph)+m.oy,yaw=Math.atan2(Math.cos(a*1.3)*.4,Math.cos(a)*m.r),f=.25+.85*Math.sin(t*22+m.ph),cf=Math.cos(f),sf=Math.sin(f),RY=rotY(yaw);
      this.emit(MOTH,(id,p)=>{const g=id===1?1:id===2?-1:0,r0=v=>g?[v[0],cf*v[1]+g*sf*v[2],cf*v[2]-g*sf*v[1]]:v,q=RY(r0(p));return{p:[x+q[0],y+q[1],z+q[2]],r:v=>RY(r0(v))}},m.vis)}
    // glowing fireflies (aux.z = 1 -> emissive)
    const FL1=rgb('#FFF3A6'),FS1=rgb('#D8CA68');
    for(const f of this.flies){const p=.5+.5*Math.sin(t*3.2+f.ph),v=.24+.76*p*p;D.put([f.x,f.y,f.z],[0,0,1],[1,0,0],.030,.026,FL1,FS1,{k:10,x:[v,0,1,0],r:[.5,.5,.1,.5],br:12,lift:.9})}
    // falling jasmine/geranium petals & olive leaves
    for(const q of this.petals){const k=q.a/q.life,v=1-sstep(.68,1,k),an=q.a*4+q.h;D.put([q.x,q.y,q.z],[0,.4,.9],[Math.cos(an),Math.sin(an)*.4,Math.sin(an)*.3],q.l*.5,q.w*.5,q.L,q.S,{k:10,x:[v,0,0,0],r:[.5,.5,.1,.5],br:q.b,lift:.4})}
    if(this.guest)this.guest.draw(this);if(this.sky)this.sky.draw(this);
    return{t:t%LOOP,wind:this.wind+this.air(),sky:this.sky,shake:0,fish:NOFISH,snow:this.snow,stems:this.stems,dyn:D,door:[LAMP[0],LAMP[1],LAMP[2],1+this.lampK],shut:[this.aL,this.aR,DX0,DX1]}}
  idle(){return{t:0,fish:NOFISH,snow:this.snow,door:[LAMP[0],LAMP[1],LAMP[2],2],shut:[0,0,DX0,DX1]}}
  heard(down){return{rain:this.sky?this.sky.k:0,speed:this.speed,open:this.openv,wind:this.wind,creak:this.creak,purr:this.purr,shake:Math.min(1.2,(this.rustle||0)*1.3),hand:down,ev:this.ev,vx:this.guest?clamp((this.guest.x||0)/5,-.8,.8):0}}
}
const HINT=v=>[lerp(DMID,DMID+1.45,softRamp(v,.35)),WZ+.35+.25*Math.sin(v*Math.PI)],newShow=()=>new Cortile(),newSound=(c,o)=>new CortileSound(c,o);
