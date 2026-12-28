// ---------- the beach by ear: small slow waves, sand under a palm, a very small bird ----------
class BeachSound extends Sound{
  constructor(c,o){super(c,o);this.bird=2.5;this.ft=0}
  peep(t,n,a=.016){const R=this.rnd,f=2500+R()*250,p=R()*1.2-.6;for(let i=0;i<n;i++){this.tone(t+i*.19,f*.92,f*1.12,.07,a,'sine',1.4,p);this.tone(t+i*.19+.06,f*1.12,f*1.02,.09,a*.8,'sine',1.4,p)}}
  scr(t,n,a,f0){const c=this.c,R=this.rnd;for(let i=0;i<n;i++){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),u=t+i*.05*(.7+.6*R());s.buffer=this.grain;f.type='bandpass';f.frequency.value=f0*(.8+.5*R());f.Q.value=.8;g.gain.setValueAtTime(0,u);g.gain.linearRampToValueAtTime(a,u+.006);g.gain.exponentialRampToValueAtTime(.001,u+.05);s.connect(f);f.connect(g);g.connect(this.master);s.start(u,R()*5,.07)}}
  at(t,s){const z=(p,v,k=.06)=>p.setTargetAtTime(v,t,k),sp=Math.min(1,s.speed/4.2),R=this.rnd,E=s.ev,w=s.wash;
    z(this.air.g,.055,.5);z(this.brush.g,s.hand?.30*Math.pow(sp,.8):0,s.hand?.05:.12);z(this.brush.f,1500+1300*sp,.1);z(this.body.g,s.hand?.08*sp:0,.09);
    // each wave: a soft body as it climbs, a long fizz as it drains
    z(this.wind.g,.035+.075*w*w+.42*s.rush,.14);z(this.wind.f,400+300*w+520*s.rush,.22);z(this.hiss.g,.003+.007*w+.010*s.rush+.030*s.fizz+.010*s.fall,.25);z(this.hiss.f,3300+1500*s.fizz,.4);z(this.deep.g,.22*s.rum*s.rum+.30*s.rush*s.rush,.22);z(this.reed.g,.12*s.shake+.05*s.fall,.1);
    if(E.includes('stir'))this.scr(t,5,.26,1500);if(E.includes('wake'))this.scr(t,9,.34,1300);if(E.includes('out'))this.scr(t,3,.30,1700);if(E.includes('plip')){const f=520+R()*300;this.tone(t,f,f*1.9,.06,.030,'sine',.35,.35);this.scr(t,2,.22,3200)}
    if(s.feet&&t>this.ft){this.scr(t,1,.05+.012*Math.min(6,s.feet),2100);this.ft=t+.34/Math.min(5,s.feet)+R()*.09}
    if(E.includes('peep')){this.peep(t+.03,3,.018);this.bird=t+4}else if(s.tide<.05&&t>this.bird){this.peep(t,1+(R()*2|0),.010);this.bird=t+4+R()*7}}
}
