// ---------- light and weather: the sun goes slowly to and fro, now and then a cloud passes over, and it rains or snows for a little while ----------
// with #tempo in the address the weather comes at once
const ASK=w=>{try{if(location.hash.includes(w))return true}catch(_){}try{return parent.location.hash.includes(w)}catch(_){return false}};
const SUN0=SUN.slice(),DAY=420,FAR=-20;
class Sky{
  constructor(){this.day=ASK('sera')?DAY*0.35:0;this.warm=0;this.a=FAR;this.b=FAR;this.k=0;this.want=0;this.wet=0;this.mode='clear';this.u=0;this.next=null;this.q=[];this.t=0;if(ASK('sera'))this.light(0)}
  get busy(){return this.mode!=='clear'}
  start(){this.mode='come';this.u=0;this.a=-7;this.b=FAR;this.rain=ASK('tempo')||Math.random()<.75}
  light(dt){this.day+=dt;const w=Math.sin(this.day/DAY*TAU),az=Math.atan2(SUN0[2],SUN0[0])+.27*w,el=Math.max(.26,Math.asin(SUN0[1])-.14*Math.sin(this.day/DAY*TAU*.7)),c=Math.cos(el);SUN[0]=Math.cos(az)*c;SUN[1]=Math.sin(el);SUN[2]=Math.sin(az)*c;this.warm=Math.sin(this.day/DAY*TAU*.7)}
  step(dt,show,o){const R=(a,b)=>a+(b-a)*Math.random();this.t+=dt;if(o.live)this.light(dt);
    if(this.mode==='clear'){if(o.live){if(this.next===null)this.next=ASK('tempo')?3:R(75,140);this.next-=dt;if(this.next<0&&!show.guest)this.start()}}
    else{this.u+=dt;
      if(this.mode==='come'){this.a+=dt*.95;if(this.a>8){this.mode='over';this.u=0;this.stay=this.rain?R(24,40):R(5,14)}}
      if(this.mode==='over'){if(this.u>this.stay){this.mode='go';this.u=0;this.b=-7}}
      if(this.mode==='go'){this.b+=dt*.95;if(this.b>8.5){this.mode='clear';this.a=this.b=FAR;this.next=ASK('tempo')?25:R(170,320)}}}
    // it starts when the shade has covered half the ground, and stops before the light comes back
    this.want=this.rain&&(this.mode==='come'&&this.a>2.5||this.mode==='over'&&this.u<this.stay-5)?1:0;this.k+=clamp(this.want-this.k,-dt/6,dt/7);
    this.wet=clamp(this.wet+(this.k>.2?dt/11*this.k:-dt/45));if(this.k>0||this.q.some(q=>q.on))this.fall(dt,show)}
  fall(dt,show){const F=SNOWS,N=Math.round((F?430:270)*(Q<1?.55:1));while(this.q.length<N)this.q.push({on:0,w:rnd()*(F?4:.6),i:this.q.length/N,r:[rnd(),rnd(),.1,rnd()],b:(rnd()*8)|0,h:rr(0,6.28),L:rgb(vary(F?pick(['#FFFFFF','#F6F6FA','#E2E7F4']):pick(['#CDD6E5','#B9C5DB','#DDE3EA']),4)),S:rgb(vary(F?'#BCC8E6':'#93A3C6',4))});const S=show.snow;
    for(const q of this.q){if(!q.on){q.w-=dt;if(q.w<0&&q.i<this.k){let n=0;do{q.x=rr(-5,5);q.z=rr(-4.2,4)}while(isleSD(q.x,q.z)>-.12&&++n<9);if(n>8){q.w=.1;continue}const inB=q.x>BOX.x0&&q.x<BOX.x1&&q.z>BOX.z0&&q.z<BOX.z1,h=inB?S.h[S.at(q.x,q.z)]:baseSnow(q.x,q.z),sea=WATERY(q.x,q.z,h);q.g=sea&&typeof SEA!=='undefined'?Math.max(SEA,ground(q.x,q.z)+h):ground(q.x,q.z)+h;q.sea=sea;q.on=1;q.a=0;q.v=F?rr(.50,.80):rr(5.0,6.4);q.H=F?rr(1.6,2.9):rr(2.2,3.2);q.l=F?rr(.030,.052):rr(.15,.27);q.t=F?rr(.026,.042):rr(.008,.013)}continue}
      q.a+=dt;const T=q.H/q.v;if(q.a>T+(F?.5:.38)){q.on=0;q.w=F?rnd()*.6:rnd()*.25}}}
  draw(show){const D=show.dy,F=SNOWS,O={k:10,x:[1,0,0,0],lift:.3};for(const q of this.q){if(!q.on)continue;const T=q.H/q.v,y=q.H-q.a*q.v;O.r=q.r;O.br=q.b;
      if(F){const up=Math.max(0,y),v=sstep(0,.5,q.a)*(y>0?1:1-sstep(0,.5,q.a-T)),sw=up>0?1:0,x=q.x-up*.16+.09*Math.sin(q.a*1.5+q.h)*Math.min(1,up*2),z=q.z+.06*Math.cos(q.a*1.2+q.h)*Math.min(1,up*2);if(v<.03)continue;O.x=[v,0,0,0];const a=q.h+(sw?q.a*.9:T*.9);D.put([x,q.g+up+.012,z],[-.15,.75,.62],V.norm([Math.cos(a),.15,Math.sin(a)*.6]),q.l*.5,q.t*.5,q.L,q.S,O)}
      else if(y>0){const v=sstep(0,.16,q.a);O.x=[v,0,0,0];D.put([q.x-y*.10,q.g+y+q.l*.5,q.z],[-.1,.12,.98],[.0995,-.995,0],q.l*.5,q.t*.5,q.L,q.S,O)}
      else{const u=(q.a-T)/.38,v=(1-u)*(q.sea?.95:.8);if(v<.05)continue;O.x=[v,0,0,0];
        if(q.sea){const r=.02+.085*Math.sqrt(u);for(let k=0;k<5;k++){const a=q.h+k*1.2566,c=Math.cos(a),n=Math.sin(a);D.put([q.x+c*r,q.g+.014,q.z+n*r*.9],[0,1,0],[-n,0,c],.030+.030*u,.0052,q.L,q.S,O)}}
        else for(let k=0;k<2;k++){const s=k?1:-1,h=.05*Math.sin(Math.min(1,u*1.1)*Math.PI);D.put([q.x+s*(.015+.05*u),q.g+.012+h,q.z+.01],[-.1,.5,.85],V.norm([s,.9-1.6*u,0]),.015,.0055,q.L,q.S,O)}}}}
}
Scene.prototype.weather=function(dt,o){(this.sky||(this.sky=new Sky())).step(dt,this,o)};
Scene.prototype.air=function(){const s=this.sky;return s?.10*s.k+(s.busy?.05*clamp((s.a+7)/8)*(1-clamp((s.b+7)/12)):0):0};
