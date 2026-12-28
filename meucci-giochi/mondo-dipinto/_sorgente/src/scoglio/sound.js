// ---------- the pool by ear: a slack sea breathing on the rock, water under the hand, one wave ----------
class SeaSound extends Sound{
  constructor(c,o){super(c,o);this.drop=0;this.spl=0;this.cry=6;this.tick=0}
  voices(){this.loop('sea','sea','lowpass',1500,{wet:.1});this.loop('surf','surf','lowpass',700,{wet:.2});this.loop('hand','hand','lowpass',2500,{wet:.15})}
  // a gull some way off: a call that climbs, cracks and falls (no recording of one: still made in code)
  gull(t,n,pan){const R=this.rnd,f=900+R()*160;for(let i=0;i<n;i++){const u=t+i*.40,k=f*(1-.03*i);this.tone(u,k*.80,k*1.42,.11,.016,'triangle',1.7,pan);this.tone(u+.10,k*1.42,k*.92,.25,.019,'triangle',1.7,pan);this.tone(u+.10,k*2.84,k*1.86,.20,.005,'sine',1.7,pan)}}
  play(t,s,z,sp,V,R){
    z(V.sea.g,.20*(1-.3*s.up),.5);z(V.sea.f,1300+900*(1-s.up),.6);
    // the wave: it gathers low, breaks bright, and washes out
    z(V.surf.g,.30*s.rum*s.rum+.50*s.fall+.26*Math.pow(s.wash,1.3),.18);z(V.surf.f,320+260*s.rum+7500*s.fall+3800*s.wash,.25);
    z(V.hand.g,s.hand?.46*Math.pow(sp,.75):0,s.hand?.07:.22);z(V.hand.f,1100+4200*sp,.12);
    // drops: many while the hand is in the water, a few from the wet rock once it lies open
    const rate=s.hand&&sp>.08?.09+.14*(1-sp):s.up>.15&&s.fall<.1?.6+R()*1.1:s.wash>.25?.12:9;if(rate<9&&t>this.drop){this.shot('drop',t,(s.hand?.075:.060)*(.35+R()*.8),{pan:R()*1.3-.65,wet:.35,rate:.7+R()*.75});this.drop=t+rate*(.5+R())}
    if(s.hand&&sp>.35&&t>this.spl){this.shot('spl',t,.09+.09*R(),{pan:R()*.8-.4,lp:5000,wet:.2});this.spl=t+.5+R()*.9}
    if(s.fall>.5&&!this.hitw)this.shot('plop',t+.15,.22,{wet:.5,rate:.7});this.hitw=s.fall>.2;
    if(s.ev.includes('gull'))this.gull(t+.05,2+(R()*2|0),R()*1.2-.6);else if(t>this.cry){this.gull(t,1+(R()*3|0),R()*1.4-.7);this.cry=t+14+R()*14}
    // dolphins: a breath at the surface, the burst out of it, the fall back in
    const E=s.ev,X=s.vx;if(E.includes('blow'))this.bits('hand',t,1,.02,.35,1500,{d:.40,pan:X});if(E.includes('burst')){this.shot('spl',t,.12,{pan:X,wet:.4,lp:5200,rate:.9});this.bits('hand',t+.05,1,.02,.35,1700,{d:.35,pan:X})}if(E.includes('plunge')){this.shot('spl',t,.20,{pan:X,wet:.5,lp:4200,rate:.72});this.shot('plop',t+.03,.16,{pan:X,wet:.5,rate:.62})}
    if((s.run||0)>.12&&t>this.tick){this.tone(t,2300+R()*900,1500,.016,.010,'triangle',.4,R()-.5);this.tick=t+.045+R()*.07}}
}
