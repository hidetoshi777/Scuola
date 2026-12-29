// ---------- the rare visitor: a Sicilian scops owl (assiolo) glides in, rests on the chimney, calls "chiù", and flies off ----------
function owlBody(){const B=['#A88868','#60526C'],D=['#7C6250','#483E5C'],C=['#E6D6BC','#988CA6'],E=['#F0B642','#9E784E'];
  ofLimb(0,()=>{layMesh(blob([0,.13,0],[.092,.118,.082],null,[0,1,0],8,12),(p,n)=>n[0]>.22?C:noise(p[0]*28,p[1]*22,p[2]*24)>.12?B:D,{w:.020,l:.048,cover:6})});
  ofLimb(3,()=>{layMesh(blob([.01,.245,0],[.064,.058,.062],null,[0,1,0],8,12),(p,n)=>noise(p[0]*30,p[1]*28,p[2]*28)>.15?B:C,{w:.018,l:.040,cover:6});
    for(const s of[-1,1]){stroke([.0,.305,s*.042],[.3,.6,s*.5],[0,1,s*.45],.048,.020,...D,{lift:.6});
      stroke([.054,.252,s*.026],[.85,.2,s*.45],[0,1,0],.020,.018,...E,{lift:.7,br:12});
      stroke([.060,.252,s*.026],[.85,.2,s*.45],[0,1,0],.010,.010,'#26222E','#201E34',{lift:.9,br:12})}
    stroke([.068,.230,0],[.9,.2,0],[0,-1,0],.028,.012,'#5E4E4A','#3A344E',{lift:.7,br:12})});
  for(const[id,s]of[[1,1],[2,-1]])ofLimb(id,()=>{for(let k=0;k<5;k++)stroke([-.02-k*.02,.0,s*(.08+.06*k)],[0,1,0],V.norm([-.25-.12*k,0,s]),.18,.034,...(k>2?D:B),{lift:.3+.06*k})});
  ofLimb(4,()=>{for(const s of[-1,1])stroke([.01,.015,s*.032],[0,.3,1],[0,1,0],.045,.014,'#8A7464','#544A64',{lift:.4})})}
class Owl{
  constructor(){this.t=0;this.mode='in';this.x=-5.2;this.y=4.8;this.z=-2.8;this.yaw=.15;this.hd=0;this.ht=0;this.flap=0;this.span=1;this.call=2.1;this.wait=9+rnd()*3;this.gone=0}
  get look(){return[this.x,this.y,this.z]}
  step(dt,show,o){this.t+=dt;const dh=o.at?Math.hypot(o.at[0]-this.x,o.at[1]-this.z):9;
    if(this.mode==='in'){if(this.t<.05)show.ev.push('owl_in');const u=sstep(0,2.8,this.t);
      this.x=lerp(-5.2,CHIMNEY[0],u);this.z=lerp(-2.8,CHIMNEY[2],u);this.y=lerp(4.8,CHIMNEY[1],u)+.35*Math.sin(u*Math.PI);
      this.yaw=lerp(.25,-.95,sstep(.7,1,u));this.span=1-sstep(.85,1,u);this.flap+=dt*11;
      if(this.t>=2.8){this.mode='sit';this.t=0;this.span=0}}
    else if(this.mode==='sit'){this.call-=dt;if(this.call<0){show.ev.push('hoot');this.call=3.2+rnd()*1.6}
      if(rnd()<dt*.9)this.ht=rr(-.85,.85);this.hd=ease(this.hd,this.ht,4,dt);
      if(this.t>this.wait||(o.down&&dh<1.35)){this.mode='out';this.t=0;show.ev.push('owl_out')}}
    else{const u=sstep(0,2.8,this.t);this.x=lerp(CHIMNEY[0],5.8,u);this.z=lerp(CHIMNEY[2],-2.6,u);this.y=lerp(CHIMNEY[1],5.0,u)+.3*Math.sin(u*Math.PI);
      this.yaw=lerp(-.95,.05,sstep(0,.3,u));this.span=sstep(0,.22,u);this.flap+=dt*13;if(this.t>=2.8)this.gone=1}}
  draw(show){const c=Math.cos(this.yaw),s=Math.sin(this.yaw),fa=.2+.9*Math.sin(this.flap)*this.span,fc=Math.cos(fa),fs=Math.sin(fa),hc=Math.cos(this.hd),hs=Math.sin(this.hd);
    const w=v=>[c*v[0]+s*v[2],v[1],-s*v[0]+c*v[2]];
    show.emit(OWL,(id,p)=>{const wing=id===1||id===2,sg=id===1?1:-1;
      const r0=v=>{if(wing)return[v[0],fc*v[1]+sg*fs*v[2],fc*v[2]-sg*fs*v[1]];if(id===3)return[hc*v[0]+hs*v[2],v[1],-hs*v[0]+hc*v[2]];return v};
      const q=wing?V.add([0,.16,sg*.07],r0(V.mul(p,.45+.55*this.span))):r0(p);
      return{p:[this.x+w(q)[0],this.y+w(q)[1],this.z+w(q)[2]],r:v=>w(r0(v))}},id=>id===1||id===2?sstep(.05,.25,this.span):1)}
}
Cortile.prototype.rare=function(dt,o){this.rarely(dt,o,!o.down&&this.gust<0,()=>new Owl())};
