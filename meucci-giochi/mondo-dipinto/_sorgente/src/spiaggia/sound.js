// ---------- the beach by ear: small slow waves, sand under a palm, a very small bird ----------
class BeachSound extends Sound{
  constructor(c,o){super(c,o);this.bird=2.5;this.ft=0}
  voices(){this.loop('sea','sea','lowpass',900,{wet:.1});this.loop('surf','surf','lowpass',1200,{wet:.12});this.loop('fizz','fizz','highpass',1100);this.loop('hand','hand','lowpass',5000,{wet:.1})}
  peep(t,n,a=.016){const R=this.rnd,f=2500+R()*250,p=R()*1.2-.6;for(let i=0;i<n;i++){this.tone(t+i*.19,f*.92,f*1.12,.07,a,'sine',1.4,p);this.tone(t+i*.19+.06,f*1.12,f*1.02,.09,a*.8,'sine',1.4,p)}}
  play(t,s,z,sp,V,R){const E=s.ev,w=s.wash;
    z(V.hand.g,s.hand?.31*Math.pow(sp,.75):0,s.hand?.05:.12);z(V.hand.f,2600+6000*sp,.1);z(V.sea.g,.10,.5);
    // each wave: a soft body as it climbs, a long fizz as it drains into the sand
    z(V.surf.g,.012+.10*w*w+.50*s.rush+.25*s.rum*s.rum+.10*s.fall,.14);z(V.surf.f,700+900*w+5200*s.rush,.22);z(V.fizz.g,.02*w+.05*s.rush+.21*s.fizz+.06*s.fall,.25);z(V.fizz.f,900+1500*s.fizz,.4);
    const g=(n,a,f)=>this.bits('hand',t,n,.05,a,f,{d:.09});
    if(E.includes('stir'))g(5,.55,1900);if(E.includes('wake'))g(9,.7,1700);if(E.includes('out'))g(3,.6,2200);if(E.includes('plip')){this.shot('drop',t,.07,{pan:.35,wet:.3});this.shot('plop',t,.03,{pan:.35,rate:1.5})}
    if(s.feet&&t>this.ft){this.bits('hand',t,1,.05,.13+.03*Math.min(6,s.feet),2800,{d:.06});this.ft=t+.34/Math.min(5,s.feet)+R()*.09}
    // the mother: the long drag of a heavy shell, sand thrown behind her, a breath when she stops
    if(E.includes('heave'))this.bits('hand',t,2,.30,.62,1000,{d:.75,pan:s.vx});if(E.includes('dig'))this.bits('hand',t+.18,4,.05,.55,1700,{d:.12,pan:s.vx});if(E.includes('rest')&&R()<.5)this.bits('hand',t+.15,1,.02,.20,700,{d:.6,pan:s.vx});
    if(E.includes('peep')){this.peep(t+.03,3,.016);this.bird=t+4}else if(s.tide<.05&&t>this.bird){this.peep(t,1+(R()*2|0),.009);this.bird=t+4+R()*7}}
}
