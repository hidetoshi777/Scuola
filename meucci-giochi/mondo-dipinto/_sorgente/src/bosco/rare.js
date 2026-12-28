// ---------- the rare thing in the wood: a wildcat goes round behind the old trunk, up on the wall, sits, looks at you, and goes ----------
let CAT;
const WTOP=x=>{let m=0;for(let k=-2;k<3;k++)m+=noise((x+k*.06)*2,4)>.15?.33:.455;return ground(x,wallZ(x))+m/5};
class Cat extends Beast{
  constructor(show){super(()=>CAT,1.22,(x,z)=>this.wall?WTOP(clamp(x,.12,4.15)):crust(show.snow,x,z)-.045,.115);const wl=[];for(let x=.42;x<3.35;x+=.35)wl.push([x,wallZ(x)]);
    this.legs=[{w:new Trail([[-4.10,-1.15],[-3.75,-1.85],[-3.15,-2.45],[-2.35,-2.62],[-1.55,-2.35],[-.80,-1.98],[-.18,-1.74]]),wall:0},{w:new Trail(wl),wall:1},{w:new Trail([[3.72,-2.16],[4.02,-2.02],[4.30,-1.62],[4.45,-1.30]]),wall:0}];
    this.i=0;this.s=0;this.u=0;this.mode='go';this.beat=[0,.25,.5,.75];this.duty=.64;this.stride=.42;this.stops=[[2.05,'look'],[-1]];this.seat=1.90;this.sat=0;this.neck=[.074,.068];this.up=1.00;this.rump=.188}
  step(dt,show,o){this.t+=dt;this.u+=dt;const u=this.u,W=this.legs[this.i],dh=o.at?Math.min(near2(o,this.x,this.z),o.ray?nearRay([this.x,this.floor(this.x,this.z)+.25,this.z],o.ray):9):9,go=m=>{this.mode=m;this.u=0};if((dh<.75||o.alarm)&&!this.run){this.run=1;if(this.mode==='sit'||this.mode==='look')go('go')}
    let v=0,nk=-.55,hp=.10,hy=0,tp=.30,sit=0,low=0,pit=0,wag=0;
    if(this.mode==='go'){v=this.run?1.45:.46;nk=this.run?-.60:-.50;hp=-.05;tp=.45;low=this.run?.4:.15;
      if(this.i===0&&!this.run&&this.stops[0][0]>0){const l=this.stops[0][0]+1.55-this.s;v=Math.min(v,.06+l*1.4);if(l<.03){this.stops.shift();go('look')}}
      if(this.i===1&&!this.sat&&!this.run){const l=this.seat-this.s;v=Math.min(v,.06+l*1.2);if(l<.03){this.sat=1;go('sit')}}
      if(this.s>=W.w.len-.015){if(this.i===2)this.gone=1;else go('set')}}
    else if(this.mode==='look'){hy=u<1.6?1.15:-.2;nk=-.15;hp=-.10;low=.2;tp=.1;if(u>2.4)go('go')}
    else if(this.mode==='set'){low=1;nk=.05;hp=.25;pit=.10;tp=.1;if(u>(this.run?.12:.55)){go('hop');const N=this.legs[this.i+1],p=[this.x,this.z],q=N.w.at(0);this.H=[p,q,this.floor(...p),0,this.a,Math.atan2(q[1]-p[1],q[0]-p[0])];this.wall=N.wall;this.H[3]=this.floor(...q);show.ev.push('spring')}}
    // sitting: it looks at whoever is looking, blinks at a sound, washes nothing, waits
    else if(this.mode==='sit'){sit=1;nk=-.55;hp=.35;const w=o.at?Math.atan2(o.at[1]-this.z,o.at[0]-this.x):Math.PI/2;hy=u<.9?0:u<5.2?clamp(wrapA(w-this.a),-1.35,1.45):u<6.6?-.35:.9;tp=-1.05;wag=.75+.35*Math.sin(u*1.3)*Math.sin(u*.7);if(u>8.2)go('go')}
    if(this.mode==='hop'){const T=.46,q=Math.min(1,u/T),H=this.H,up=H[3]-H[2];this.x=lerp(H[0][0],H[1][0],q);this.z=lerp(H[0][1],H[1][1],q);const y=lerp(H[2],H[3],q)+(.16+.10*Math.abs(up))*4*q*(1-q);const c=Math.cos(this.a),s=Math.sin(this.a),g=(this.floor(this.x+c*.16,this.z+s*.16)+this.floor(this.x-c*.17,this.z-s*.17))/2;this.air=y-g;this.tuck=sstep(0,.2,q)*(1-sstep(.85,1,q));this.pit=lerp(up>0?.75:.15,up>0?-.10:-.65,q);this.a+=wrapA(H[5]-this.a)*Math.min(1,dt*9);this.low=0;if(q>=1){this.air=0;this.tuck=0;this.i++;this.s=0;this.v=.25;go('go');show.ev.push('land')}}
    else{const K=(k,b,r)=>this[k]=ease(this[k],b,r,dt);K('v',v,v>this.v?3:7);K('nk',nk,4.5);K('hp',hp,4.5);K('hy',hy,4);K('low',low,5);K('tp',tp,3);K('pit',pit,6);K('sit',sit,2.6);K('wag',wag,4);if(this.sit<.25||this.mode!=='go'){this.s+=this.v*dt;this.d+=this.v*dt}const L=this.legs[this.i];if(this.mode!=='hop'){const p=L.w.at(this.s);this.x=p[0];this.z=p[1];this.a+=wrapA(L.w.way(this.s)-this.a)*Math.min(1,dt*(this.s<.05&&!this.t0?99:8));this.t0=1}}
    this.stride=lerp(.42,.60,sstep(.6,1.3,this.v));this.vis=this.i===0?sstep(0,.35,this.s):this.i===2?1-sstep(this.legs[2].w.len-.45,this.legs[2].w.len-.05,this.s):1;
    if(this.falls().length&&this.mode==='go'&&!this.wall&&this.vis>.5)show.ev.push('paw');
    // birds do not stay to see
    const j=show.jay;if(j.u<0&&Math.hypot(j.p[0]-this.x,j.p[2]-this.z)<1.25){j.fly()}}
}
Wood.prototype.rare=function(dt,o){this.rarely(dt,o,!o.alarm&&!o.down&&this.since>1.5,()=>new Cat(this))};
