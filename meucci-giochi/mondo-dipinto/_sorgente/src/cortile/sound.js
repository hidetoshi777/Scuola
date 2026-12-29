// ---------- evening courtyard sound: soft breeze, wooden hinge creak, latch, distant cricket, rare scops owl ----------
class CortileSound extends Sound{
  constructor(c,o){super(c,o);this.crick=1.5;this.crG=null}
  voices(){this.loop('wind','wind','lowpass',1100,{wet:.20});
    // soft procedural wooden hinge creak driven by angular speed
    const c=this.c,o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();
    o.type='sawtooth';o.frequency.value=195;f.type='bandpass';f.frequency.value=520;f.Q.value=4.5;g.gain.value=0;
    o.connect(f);f.connect(g);g.connect(this.master);o.start();this.V.creak={g:g.gain,f:o.frequency,bp:f.frequency}}
  play(t,s,z,sp,V,R){const E=s.ev;
    z(V.wind.g,.19*(1-.28*s.open)+.48*Math.pow(s.wind,1.1),.28);z(V.wind.f,780+2200*s.wind,.35);
    const ck=s.creak||0;z(V.creak.g,ck>.02?.028*ck:0,.04);z(V.creak.f,165+95*ck+22*Math.sin(t*19),.06);z(V.creak.bp,480+380*ck,.06);
    if(E.includes('latch'))this.shot('twig',t,.18,{rate:1.3,wet:.25});
    if(E.includes('thud'))this.shot('thud',t,.22,{rate:.85,wet:.25});
    if(E.includes('owl_in')||E.includes('owl_out'))this.shot('wing',t,.22,{pan:s.vx||0,wet:.35,dur:.9});
    if(E.includes('hoot'))this.tone(t,1340,1255,.24,.065,'sine',.85,s.vx||0);
    // distant quiet evening cricket
    if(t>this.crick){for(let i=0;i<2;i++)this.tone(t+i*.09,4350,4280,.032,.008,'sine',.4,.55);this.crick=t+1.4+R()*2.8}}
}

