// ---------- il cortile di sera: hinged wooden shutters, warm doorway spill, cat, moths, fireflies ----------
const NOFISH={F:new Float32Array(32),G:new Float32Array(32)};
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
const MAX_ANG=2.55; // ~146 deg swing outward against the facade
const rotY=(a)=>{const c=Math.cos(a),s=Math.sin(a);return v=>[c*v[0]-s*v[2],v[1],s*v[0]+c*v[2]]};
class Cortile extends Scene{
  constructor(){super();this.snow=new Snow();this.stems=new Stems();this.t=0;this.wind=0;this.gust=-1;this.dust=[];this.dy=new Buf(9000);
    this.aL=0;this.aR=0;this.vL=0;this.vR=0;this.hx=null;this.creak=0;this.since=99;this.wait=24;this.speed=0;this.ev=[];
    this.cat=new Beast(()=>CAT,1.02,()=>CAT_SPOT[1],.115);this.cat.x=CAT_SPOT[0];this.cat.z=CAT_SPOT[2];this.cat.a=1.18;this.cat.sit=1;this.cat.vis=1;this.cat.low=.18;this.cat.hp=-.28;this.cat.neck=[.074,.050];this.cat.up=.88;this.cat.rump=.150;
    this.moths=Array.from({length:5},(_,i)=>({ph:rr(0,TAU),r:rr(.22,.58),h:rr(.95,2.05),s:rr(.7,1.45),d:i&1?1:-1,vis:0}));
    this.flies=Array.from({length:16},(_,i)=>({x:i<7?rr(-2.6,-1.25):rr(1.35,3.55),y:rr(.35,2.05),z:i<7?rr(-1.05,1.25):rr(-1.05,1.75),ph:rr(0,TAU),s:rr(.4,.9)}))}
  get openv(){return(this.aL+this.aR)*.5}
  breeze(){if(this.gust<0){this.gust=0;this.ev.push('breeze')}}
  step(dt,hand,o={}){this.ev=[];this.t+=dt;const B=this.stems;B.step(dt,o.ray);this.rustle=B.rustle;
    // direct hinged shutter dragging on the facade plane z = WZ + .08
    let sp=0,active=false;
    if(o.ray&&!o.lay){const t=(WZ+.08-EYE[2])/o.ray[2];
      if(t>0&&t<60){const hx=EYE[0]+o.ray[0]*t,hy=EYE[1]+o.ray[1]*t;
        if(hy>DY0-.55&&hy<DY1+.65&&hx>DX0-1.6&&hx<DX1+1.6){active=true;
          if(this.hx!==null){const dx=hx-this.hx;sp=Math.abs(dx)/dt;
            // outward drag opens, inward drag closes; pulling one past 0.30 softly brings the twin along
            if(hx<DMID+.65){if(dx<0){this.vL+=-dx*8.5;if(this.aL>.30)this.vR+=-dx*3.2}else if(this.aL>.02&&hx<DMID+.20){this.vL-=dx*7.5}}
            if(hx>DMID-.65){if(dx>0){this.vR+=dx*8.5;if(this.aR>.30)this.vL+=dx*3.2}else if(this.aR>.02&&hx>DMID-.20){this.vR+=dx*7.5}}
            if(Math.abs(dx)>.001)this.since=0}
          this.hx=hx}else this.hx=null}}
    else this.hx=null;
    if(o.lay){this.vL-=dt*2.4*clamp(this.aL*4);this.vR-=dt*2.4*clamp(this.aR*4);this.since=0;sp=1.2}
    if(!active&&!o.lay)this.since+=dt;
    // evening breeze: rustles plants and softly nudges open shutters after sitting idle
    if(this.gust>=0){this.gust+=dt;if(this.gust>4.2)this.gust=-1}
    else if(this.openv>.08&&this.since>this.wait&&!active&&!o.lay){this.gust=0;this.since=0}
    const wt=this.gust>=0?.85*sstep(0,.7,this.gust)*(1-sstep(2.6,4.2,this.gust)):0;
    this.wind+=(wt-this.wind)*Math.min(1,dt*2.2);
    if(this.gust>=0&&this.since>4){this.vL-=wt*dt*.55*this.aL;this.vR-=wt*dt*.55*this.aR}
    // spring-damped hinge integration + latch/wall bounce
    const damp=Math.exp(-dt*5.5);this.vL*=damp;this.vR*=damp;
    this.aL+=this.vL*dt;this.aR+=this.vR*dt;
    for(const[k,vk]of[['aL','vL'],['aR','vR']]){
      if(this[k]<=0){if(this[vk]<-.32)this.ev.push('latch');this[k]=0;this[vk]=Math.max(0,-this[vk]*.16)}
      if(this[k]>=1){if(this[vk]>.32)this.ev.push('thud');this[k]=1;this[vk]=Math.min(0,-this[vk]*.16)}}
    this.creak+=(Math.min(1,(Math.abs(this.vL)+Math.abs(this.vR))*.65)-this.creak)*Math.min(1,dt*10);
    this.speed+=(sp-this.speed)*Math.min(1,dt*10);
    // courtyard cat wakes up as warm doorway light reaches it
    const op=this.openv,c=this.cat;c.t=this.t;
    c.low=ease(c.low,lerp(.18,0,sstep(.15,.55,op)),3,dt);
    c.hp=ease(c.hp,lerp(-.28,.06,sstep(.15,.55,op)),2.8,dt);
    const wantY=op>.2?(o.at?clamp(wrapA(Math.atan2(o.at[1]-c.z,o.at[0]-c.x)-c.a)*.7,-.9,.9):.35*Math.sin(this.t*.45)):0;
    c.hy=ease(c.hy,wantY,2.5,dt);c.wag=.18*sstep(.2,.6,op)*Math.sin(this.t*1.9);
    // moths appear around the warm lamp glow
    for(const m of this.moths)m.vis=ease(m.vis,sstep(.12,.52,op),2.6,dt);
    this.rare(dt,o);this.weather(dt,o)}
  compose(){const D=this.dy,t=this.t;D.n=0;
    // hinged shutters around exact facade pivots HL / HR
    const rL=rotY(this.aL*MAX_ANG),rR=rotY(-this.aR*MAX_ANG);
    this.emit(SHUTTER_L,(id,p)=>{const q=rL(p);return{p:[HL[0]+q[0],HL[1]+q[1],HL[2]+q[2]],r:rL}},1);
    this.emit(SHUTTER_R,(id,p)=>{const q=rR(p);return{p:[HR[0]+q[0],HR[1]+q[1],HR[2]+q[2]],r:rR}},1);
    this.cat.draw(this);
    // moths fluttering in the doorway beam
    for(const m of this.moths){if(m.vis<.03)continue;const a=t*m.s*m.d+m.ph,x=DMID+Math.sin(a)*m.r,z=WZ+.32+Math.abs(Math.cos(a*1.3))*.42,y=m.h+.14*Math.sin(a*2.1+m.ph),yaw=Math.atan2(Math.cos(a*1.3)*.4,Math.cos(a)*m.r),f=.25+.85*Math.sin(t*22+m.ph),cf=Math.cos(f),sf=Math.sin(f),RY=rotY(yaw);
      this.emit(MOTH,(id,p)=>{const g=id===1?1:id===2?-1:0,r0=v=>g?[v[0],cf*v[1]+g*sf*v[2],cf*v[2]-g*sf*v[1]]:v,q=RY(r0(p));return{p:[x+q[0],y+q[1],z+q[2]],r:v=>RY(r0(v))}},m.vis)}
    // glowing fireflies over the jasmine and olive garden (aux.z = 1 -> emissive)
    const FL1=rgb('#FFF3A6'),FS1=rgb('#D8CA68');
    for(const f of this.flies){const p=.5+.5*Math.sin(t*3.2+f.ph),v=.22+.78*p*p;
      const x=f.x+.16*Math.sin(t*f.s+f.ph)+this.wind*.18*Math.sin(t*2+f.ph),y=f.y+.12*Math.sin(t*f.s*1.4+f.ph*2),z=f.z+.14*Math.cos(t*f.s*.9+f.ph);
      D.put([x,y,z],[0,0,1],[1,0,0],.030,.026,FL1,FS1,{k:10,x:[v,0,1,0],r:[.5,.5,.1,.5],br:12,lift:.9})}
    if(this.guest)this.guest.draw(this);if(this.sky)this.sky.draw(this);
    return{t:t%LOOP,wind:this.wind+this.air(),sky:this.sky,shake:0,fish:NOFISH,snow:this.snow,stems:this.stems,dyn:D,door:[LAMP[0],LAMP[1],LAMP[2],1],shut:[this.aL,this.aR,DX0,DX1]}}
  idle(){return{t:0,fish:NOFISH,snow:this.snow,door:[LAMP[0],LAMP[1],LAMP[2],1],shut:[0,0,DX0,DX1]}}
  heard(down){return{rain:this.sky?this.sky.k:0,speed:this.speed,open:this.openv,wind:this.wind,creak:this.creak,shake:Math.min(1.2,(this.rustle||0)*1.3),hand:down,ev:this.ev,vx:this.guest?clamp((this.guest.x||0)/5,-.8,.8):0}}
}
const HINT=v=>[lerp(DMID,DMID+1.45,softRamp(v,.35)),WZ+.35+.25*Math.sin(v*Math.PI)],newShow=()=>new Cortile(),newSound=(c,o)=>new CortileSound(c,o);

