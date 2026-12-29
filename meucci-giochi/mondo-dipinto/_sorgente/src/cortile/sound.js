// ---------- evening courtyard sound: breeze, hinge creak, switch click, hollow jar toc, cat purr, rustle, shimmer, cricket, rare owl ----------
class CortileSound extends Sound{
  constructor(c,o){super(c,o);this.crick=1.5}
  voices(){this.loop('wind','wind','lowpass',1100,{wet:.20});
    // wooden hinge creak driven by shutter angular speed
    const c=this.c,o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();
    o.type='sawtooth';o.frequency.value=195;f.type='bandpass';f.frequency.value=520;f.Q.value=4.5;g.gain.value=0;
    o.connect(f);f.connect(g);g.connect(this.master);o.start();this.V.creak={g:g.gain,f:o.frequency,bp:f.frequency};
    // soft cat purr: warm low triangle pulsed at ~26 Hz, gated by outer gain pe (zero bleed when idle)
    const po=c.createOscillator(),pl=c.createOscillator(),pg=c.createGain(),pe=c.createGain(),pm=c.createGain(),pf=c.createBiquadFilter(),pp=c.createStereoPanner();
    po.type='triangle';po.frequency.value=112;pl.type='sine';pl.frequency.value=26;pg.gain.value=.55;pm.gain.value=.40;pe.gain.value=0;pf.type='lowpass';pf.frequency.value=240;pp.pan.value=.20;
    pl.connect(pm);pm.connect(pg.gain);po.connect(pf);pf.connect(pg);pg.connect(pe);pe.connect(pp);pp.connect(this.master);po.start();pl.start();
    this.V.purr={g:pe.gain}}
  play(t,s,z,sp,V,R){const E=s.ev;
    z(V.wind.g,.19*(1-.28*s.open)+.48*Math.pow(s.wind,1.1),.28);z(V.wind.f,780+2200*s.wind,.35);
    const ck=s.creak||0;z(V.creak.g,ck>.02?.028*ck:0,.04);z(V.creak.f,165+95*ck+22*Math.sin(t*19),.06);z(V.creak.bp,480+380*ck,.06);
    const pr=s.purr||0;z(V.purr.g,pr>.05?.042*pr:0,.15);
    if(E.includes('latch'))this.shot('twig',t,.18,{rate:1.3,wet:.25});
    if(E.includes('thud'))this.shot('thud',t,.22,{rate:.85,wet:.25});
    if(E.includes('switch'))this.shot('twig',t,.14,{rate:2.1,hp:1800,dur:.08});
    if(E.includes('jar')){this.tone(t,315,245,.20,.11,'sine',.75,-.55);this.tone(t,640,520,.09,.035,'triangle',.5,-.55)}
    if(E.includes('rustle'))this.shot('twig',t,.07,{rate:1.6,hp:2200,dur:.12,pan:R()*.8-.4});
    if(E.includes('shimmer'))this.tone(t,2200+R()*600,2600+R()*400,.14,.012,'sine',.8,R()*.8-.4);
    if(E.includes('owl_in')||E.includes('owl_out'))this.shot('wing',t,.22,{pan:s.vx||0,wet:.35,dur:.9});
    if(E.includes('hoot'))this.tone(t,1340,1255,.24,.065,'sine',.85,s.vx||0);
    if(t>this.crick){for(let i=0;i<2;i++)this.tone(t+i*.09,4350,4280,.032,.008,'sine',.4,.55);this.crick=t+1.4+R()*2.8}}
}
