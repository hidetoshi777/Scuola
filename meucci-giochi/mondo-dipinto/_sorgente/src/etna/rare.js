// ---------- the rare thing at the grove: a small fountain of lava on the summit. no light of its own spills on anything: only hot colours, which cool as they fall ----------
const HOT=['#FFE9A8','#FBC65A','#F29A3C','#E0662E','#B8432F','#7C3A3C','#54414E','#4A4258'].map(rgb);
const hot=t=>{t=clamp(t)*(HOT.length-1.001);const i=t|0;return V.mix(HOT[i],HOT[i+1],t-i)};
const flank=(x,z)=>.42+etnaH(x-ET[0],z-ET[1]);
class Fountain{
  constructor(){this.t=0;this.q=[];this.flow=[];this.k=0;this.nb=0;this.len=17+rnd()*4;
    // the way a little tongue of lava finds: always downhill, from the lip towards us, and never quite straight
    let x=ET[0]+.05,z=ET[1]+.115,a=1.35;this.way=[];for(let i=0;i<64;i++){const e=.05,gx=flank(x+e,z)-flank(x-e,z),gz=(flank(x,z+e)-flank(x,z-e)),g=Math.atan2(-gz,-gx);a+=wrapA(g-a)*.22+.34*noise(i*.21,7.7);this.way.push([x,z,a]);x+=Math.cos(a)*.020;z+=Math.sin(a)*.020*.8}
    for(let i=0;i<64;i++)for(let k=0;k<5;k++){const[X,Z,A]=this.way[i],o=(k-2)*.0095*(1+.7*noise(i*.3,k)),wd=(1.25-.6*i/64)*(1+.55*noise(i*.19,2.2));this.flow.push({i,x:X-Math.sin(A)*o*wd,z:Z+Math.cos(A)*o*wd,a:A+gauss()*.22,l:rr(.045,.080),w:rr(.013,.021)*(1.15-.4*i/64),h:rnd(),e:Math.abs(k-2)*.10,r:[rnd(),rnd(),.1,rnd()],b:(rnd()*8)|0})}}
  // how strongly it plays just now: it wakes, throws in bursts, and dies down
  get force(){const t=this.t;return sstep(1.4,3.2,t)*(1-sstep(this.len-3.5,this.len,t))*(.62+.38*Math.sin(t*2.1)*Math.sin(t*.83+1))}
  step(dt,show,o){this.t+=dt;const t=this.t,f=this.force;this.k=f;
    this.nb-=dt;if(this.nb<0&&t<this.len+2){this.nb=rr(.34,.60);show.breath(rnd()<.30?1:0)}
    for(let i=0,n=dt*(620*f*f+(f>.02?20:0));i<n;i++){if(i+rnd()>n)continue;const a=rr(0,TAU),s=Math.pow(rnd(),1.9)*.46,up=(1.1+1.75*Math.pow(rnd(),.7)*(1-s*.9))*(.50+.60*f);this.q.push({p:[VENT[0]+Math.cos(a)*.035,VENT[1]+.10,VENT[2]+Math.sin(a)*.025],v:[Math.cos(a)*s+.10,up,Math.sin(a)*s],a:0,c:rr(.0,.12),l:rr(.045,.110),w:rr(.016,.032),r:[rnd(),rnd(),.1,rnd()],b:(rnd()*8)|0,life:rr(1.0,3.6),on:0})}
    for(const q of this.q){q.a+=dt;if(q.on){q.c+=dt*.16;continue}q.c+=dt*.34;q.v[1]-=3.0*dt;for(let k=0;k<3;k++)q.p[k]+=q.v[k]*dt;const y=flank(q.p[0],q.p[2]);if(q.v[1]<0&&q.p[1]<y+.012){if(q.a>3||Math.hypot(q.p[0]-ET[0],q.p[2]-ET[1])<.13){q.a=99;continue}q.on=1;q.t=q.a;q.p[1]=y+.012;const n=gNormal(flank,q.p[0],q.p[2]);q.n=n;q.d=V.norm([n[0],-.3,n[2]]);q.l*=.7}}
    this.q=this.q.filter(q=>q.a<(q.on?q.t+q.life:4));
    // white breath where the tongue meets the snow
    const h=this.head;if(h>1&&h<62&&t<this.len&&rnd()<dt*9){const[x,z]=this.way[h|0];show.puff([x,flank(x,z)+.03,z],[rr(-.02,.12),rr(.12,.26),rr(0,.05)],rr(.7,1.2),rr(.04,.08),rr(.022,.040),-.02);const p=show.dust[show.dust.length-1];if(p){p.L=rgb('#F3EADF');p.S=rgb('#BDB9D2')}}
    if(t>this.len+17)this.gone=1}
  // how far down the tongue has come
  get head(){return 62*Math.pow(sstep(3.2,this.len+1,this.t),.8)}
  get glow(){const h=Math.min(63,this.head|0),end=sstep(this.len+13,this.len+17,this.t),wp=this.way[h>>1],gx=lerp(VENT[0],wp[0],.55),gz=lerp(VENT[2],wp[1],.55)+.18,gy=Math.max(VENT[1],flank(gx,gz)+.24),gi=clamp((this.force*.85+.40*sstep(2.0,5.5,this.t))*(1-end),0,1);return gi>.01?[gx,gy,gz,gi]:null}
  draw(show){const D=show.dy,t=this.t,h=this.head,end=sstep(this.len+13,this.len+17,t);
    for(const s of this.flow){if(s.i>h)continue;const age=Math.max(0,(h-s.i)/62*.25)+Math.max(0,t-this.len+2)*.075*(.7+.6*s.h),young=sstep(0,3,h-s.i),flick=.05*Math.sin(t*3+s.i*.5+s.h*6),c=hot(.14+s.e+age+flick*(1-age)),v=young*(1-end);if(v<.03)continue;const y=flank(s.x,s.z),n=gNormal(flank,s.x,s.z);D.put([s.x,y+.008,s.z],n,V.norm([Math.cos(s.a),-.9,Math.sin(s.a)*.8]),s.l*.5,s.w*.5,c,V.mix(c,[96,70,104],.22),{k:10,x:[v,0,0,0],r:s.r,br:s.b,lift:.5})}
    for(const q of this.q){const c=hot(q.c),v=q.on?1-sstep(.6,1,(q.a-q.t)/q.life):sstep(0,.05,q.a),d=q.on?q.d:V.norm(q.v),m=q.on?q.n:V.norm([-.1,.6,.8]);if(v<.03)continue;D.put(q.p,V.norm(V.sub(m,V.mul(d,V.dot(m,d)))),d,q.l*.5*(q.on?1:1+.25*Math.hypot(...q.v)),q.w*.5,c,V.mix(c,[96,70,104],.18),{k:10,x:[v,0,0,0],r:q.r,br:q.b,lift:.4})}}
}
Grove.prototype.rare=function(dt,o){this.rarely(dt,o,!o.down&&this.er<0&&this.snow.gust<0,()=>new Fountain())};
