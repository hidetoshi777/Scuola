// ---------- the grove by ear: still air, dry ash under a palm, leaves, bees, a far mountain ----------
class GroveSound extends Sound{
  constructor(c,o){super(c,o);this.bird=.4;this.bee=0;this.rm=0}
  voices(){this.loop('wind','wind','lowpass',1200,{wet:.15});this.loop('hand','hand','lowpass',3500,{wet:.2});this.loop('fall','hand','highpass',3800,{rate:1.35,wet:.3});this.loop('leaf','leaf','highpass',1300);this.loop('lava','wind','lowpass',300,{rate:.55,wet:.3});this.loop('birds','birds','highpass',900,{one:1,wet:.5})}
  play(t,s,z,sp,V,R){
    z(V.wind.g,.20+.46*Math.pow(s.wind,1.15),.25);z(V.wind.f,1000+3600*s.wind,.3);z(V.hand.g,s.hand?.40*Math.pow(sp,.75):0,s.hand?.045:.11);z(V.hand.f,1700+4200*sp,.1);
    z(V.fall.g,.20*s.fall,.2);z(V.leaf.g,.07*s.wind+.55*Math.min(1,s.shake),.08);
    // the mountain: one long low roll each time it wakes
    if(s.rum>.1){if(!this.rm)this.shot('thun',t,.62,{from:.9,in:.5,wet:.5,lp:1500,rate:.9});this.rm=t}else if(this.rm&&t>this.rm+6)this.rm=0;
    if(s.puff)this.shot('far',t,.13,{lp:700,rate:.8,wet:1.1,pan:-.05});
    // the fountain: a low breath, and small far thuds that never keep time
    const F=s.fire;z(V.lava.g,.55*F,.4);z(V.lava.f,170+230*F,.3);if(F>.25&&t>(this.ft||0)){this.shot('far',t,.05+.07*F*R(),{lp:500+500*R(),rate:.8+.5*R(),wet:1,pan:-.05});this.ft=t+.45+R()*1.3}
    // bees find the sorrel once it is open to the sun
    if(s.up>.2&&s.rum<.1&&t>this.bee){const p=R()<.5?-1:1,b=this.shot('bee',t,.040+.035*R(),{pan:.7*p,to:-.6*p,lp:3800,from:.05,in:.5,rate:.9+.2*R(),dur:3.6});this.bee=t+b.d+.5+R()*3}
    this.sing(t,s.rum>.1||s.wind>.08||F>.3,.17);
    if(s.snap)this.shot('twig',t,.30,{dur:.22,wet:.3});if(s.thud)this.shot('thud',t,.42*Math.min(1,s.hit/3.2),{pan:.2,wet:.15});if(s.dash)this.bits('leaf',t,9,.034,.9,3200)}
}
