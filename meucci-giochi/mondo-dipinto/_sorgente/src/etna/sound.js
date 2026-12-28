// ---------- the grove by ear: still air, dry ash under a palm, leaves, a far mountain ----------
class GroveSound extends Sound{
  constructor(c,o){super(c,o);this.bird=.8;this.bee=0;this.beeA=0;const G=c.createGain(),f=c.createBiquadFilter(),q=this.bz=c.createOscillator(),lf=c.createOscillator(),lg=c.createGain();q.type='sawtooth';q.frequency.value=212;lf.frequency.value=5.3;lg.gain.value=7;lf.connect(lg);lg.connect(q.frequency);f.type='bandpass';f.frequency.value=520;f.Q.value=1.1;G.gain.value=0;q.connect(f);f.connect(G);G.connect(this.master);q.start();lf.start();this.bg=G.gain}
  // a great tit somewhere up the slope: two notes, sawn back and forth
  tit(t){const R=this.rnd,f=3100+R()*500,n=2+(R()*3|0),pan=R()*1.2-.6;for(let i=0;i<n;i++){this.tone(t+i*.36,f*1.32,f*1.30,.12,.017,'sine',1.6,pan);this.tone(t+i*.36+.16,f,f*.985,.15,.015,'sine',1.6,pan)}return n*.36}
  grains(t,n,gap,a,f0){const c=this.c,R=this.rnd;for(let i=0;i<n;i++){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),u=t+i*gap*(.8+.4*R());s.buffer=this.grain;f.type='bandpass';f.frequency.value=f0*(.8+.5*R());f.Q.value=.8;g.gain.setValueAtTime(0,u);g.gain.linearRampToValueAtTime(a*(1-i/n*.6),u+.004);g.gain.exponentialRampToValueAtTime(.001,u+.035);s.connect(f);f.connect(g);g.connect(this.master);s.start(u,R()*5,.05)}}
  at(t,s){const z=(p,v,k=.06)=>p.setTargetAtTime(v,t,k),sp=Math.min(1,s.speed/4.2),R=this.rnd;
    z(this.air.g,.085,.4);z(this.brush.g,s.hand?.34*Math.pow(sp,.8):0,s.hand?.05:.12);z(this.brush.f,1100+1000*sp,.1);z(this.body.g,s.hand?.11*sp:0,.09);
    z(this.wind.g,.30*Math.pow(s.wind,1.2),.15);z(this.wind.f,300+420*s.wind,.25);z(this.hiss.g,.016*s.fall,.2);z(this.reed.g,.05*s.wind+.13*s.fall+.22*s.shake,.08);z(this.deep.g,.36*s.rum*s.rum,.25);
    if(s.puff){this.tone(t,68,38,1.5,.055,'sine',1.2,-.05);this.tone(t+.12,92,44,.9,.024,'triangle',1.2,.05)}
    // bees find the sorrel once it is open to the sun
    if(t>this.bee){this.beeA=R()<.6?.012+.012*R():0;this.bee=t+.8+R()*2.2;z(this.bz.frequency,195+R()*45,.3)}z(this.bg,s.up>.2&&s.rum<.1?this.beeA*sstep(.2,.6,s.up):0,.45);
    if(s.rum>.1||s.wind>.08)this.bird=t+2.2;else if(t>this.bird)this.bird=t+this.tit(t+.05)+2.6+R()*4.5;
    if(s.snap){this.grains(t,4,.028,.8,2600)}if(s.thud){const k=Math.min(1,s.hit/3.2);this.tone(t,170,72,.15,.30*k,'sine',.3,.2);this.grains(t,3,.018,.75*k,900)}if(s.dash)this.grains(t,9,.034,.42,3000)}
}
