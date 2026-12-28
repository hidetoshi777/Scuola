// ---------- the pool by ear: a slack sea breathing on the rock, water under the hand, one wave ----------
class SeaSound extends Sound{
  constructor(c,o){super(c,o);this.sw=0;this.drop=0;this.cry=6;this.tick=0;this.t0=0}
  // a gull some way off: a call that climbs, cracks and falls
  gull(t,n,pan){const R=this.rnd,f=900+R()*160;for(let i=0;i<n;i++){const u=t+i*.40,k=f*(1-.03*i);this.tone(u,k*.80,k*1.42,.11,.018,'triangle',1.7,pan);this.tone(u+.10,k*1.42,k*.92,.25,.021,'triangle',1.7,pan);this.tone(u+.10,k*2.84,k*1.86,.20,.005,'sine',1.7,pan)}}
  plip(t,a){const R=this.rnd,f=420+R()*640;this.tone(t,f,f*(1.7+R()*.6),.045+R()*.05,a,'sine',.35,R()*1.2-.6)}
  at(t,s){const z=(p,v,k=.06)=>p.setTargetAtTime(v,t,k),sp=Math.min(1,s.speed/4.2),R=this.rnd,b=.5+.5*Math.sin(t*1.05)*Math.sin(t*.37+1);
    z(this.air.g,.07+.075*b,.5);z(this.air.f,360+240*b,.5);z(this.wind.g,.05*b+.30*s.fall+.10*s.wash,.18);z(this.wind.f,620+500*s.fall+160*b,.3);
    z(this.brush.g,s.hand?.16*Math.pow(sp,.8):0,s.hand?.06:.18);z(this.brush.f,700+800*sp,.1);z(this.body.g,s.hand?.34*Math.pow(sp,.9):0,s.hand?.08:.22);z(this.body.f,380+260*sp,.1);
    z(this.hiss.g,.030*s.fall+.016*Math.pow(s.wash,1.5)+(s.hand?.012*sp:0),.12);z(this.hiss.f,3200+1600*(1-s.fall),.3);z(this.reed.g,.05*s.wash+.10*s.shake,.10);z(this.deep.g,.42*s.rum*s.rum+.16*s.fall,.3);
    // drops: many while the hand is in the water, a few from the wet rock once it lies open
    const rate=s.hand&&sp>.08?.05+.10*(1-sp):s.up>.15&&s.fall<.1?.55+R()*.9:s.wash>.25?.09:9;if(rate<9&&t>this.drop){this.plip(t,(s.hand?.030:.022)*(.4+R()*.8));this.drop=t+rate*(.5+R())}
    if(s.ev.includes('gull'))this.gull(t+.05,2+(R()*2|0),R()*1.2-.6);else if(t>this.cry){this.gull(t,1+(R()*3|0),R()*1.4-.7);this.cry=t+11+R()*12}
    if((s.run||0)>.12&&t>this.tick){this.tone(t,2300+R()*900,1500,.016,.010,'triangle',.4,R()-.5);this.tick=t+.045+R()*.07}}
}
