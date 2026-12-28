// ---------- the wood by ear: dry leaves, a slow wind in a big crown, small feet ----------
class WoodSound extends Sound{
  constructor(c,o){super(c,o);this.bird=1;this.sn=0;this.lf=0;this.st=0}
  tit(t){const R=this.rnd,f=3100+R()*500,n=2+(R()*3|0),pan=R()*1.2-.6;for(let i=0;i<n;i++){this.tone(t+i*.36,f*1.32,f*1.30,.12,.013,'sine',1.7,pan);this.tone(t+i*.36+.16,f,f*.985,.15,.011,'sine',1.7,pan)}return n*.36}
  grains(t,n,gap,a,f0,q=.8){const c=this.c,R=this.rnd;for(let i=0;i<n;i++){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),u=t+i*gap*(.7+.6*R());s.buffer=this.grain;f.type='bandpass';f.frequency.value=f0*(.8+.5*R());f.Q.value=q;g.gain.setValueAtTime(0,u);g.gain.linearRampToValueAtTime(a*(1-i/n*.6),u+.004);g.gain.exponentialRampToValueAtTime(.001,u+.045);s.connect(f);f.connect(g);g.connect(this.master);s.start(u,R()*5,.06)}}
  // a jay a few trees away: a torn, dry rasp, twice
  rasp(t){const c=this.c,R=this.rnd,p=R()*1.2-.6;for(let i=0;i<2;i++){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),k=c.createStereoPanner(),u=t+i*.30;s.buffer=this.grain;s.playbackRate.value=1.7;f.type='bandpass';f.frequency.setValueAtTime(2300,u);f.frequency.linearRampToValueAtTime(1700,u+.2);f.Q.value=2.2;g.gain.setValueAtTime(0,u);g.gain.linearRampToValueAtTime(.30,u+.02);g.gain.setValueAtTime(.26,u+.13);g.gain.exponentialRampToValueAtTime(.001,u+.22);k.pan.value=p;s.connect(f);f.connect(g);g.connect(k);k.connect(this.rev);const d=c.createGain();d.gain.value=.35;k.connect(d);d.connect(this.master);s.start(u,R()*5,.26)}}
  sniff(t,a){const c=this.c,R=this.rnd,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.pink;f.type='bandpass';f.frequency.value=1500+R()*700;f.Q.value=1.6;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.018);g.gain.exponentialRampToValueAtTime(.001,t+.075);s.connect(f);f.connect(g);g.connect(this.master);s.start(t,R()*5,.09)}
  at(t,s){const z=(p,v,k=.06)=>p.setTargetAtTime(v,t,k),sp=Math.min(1,s.speed/4.2),R=this.rnd,E=s.ev,b=.5+.5*Math.sin(t*.42)*Math.sin(t*.17+2);
    z(this.air.g,.06+.035*b,.5);z(this.brush.g,s.hand?.34*Math.pow(sp,.75):0,s.hand?.04:.10);z(this.brush.f,2100+1300*sp,.1);z(this.body.g,s.hand?.06*sp:0,.09);
    z(this.wind.g,.035*b+.34*Math.pow(s.wind,1.1)+.10*s.rum,.25);z(this.wind.f,420+420*s.wind+80*b,.3);z(this.hiss.g,.014*s.wind+.010*s.fall,.2);z(this.reed.g,.018*b+.16*s.wind+.17*s.fall+.24*s.shake,.10);z(this.deep.g,.10*s.wind,.3);
    if(E.includes('wake'))this.grains(t,5,.07,.35,2100);if(E.includes('huff')){this.sniff(t,.34);this.grains(t+.03,4,.03,.4,2800)}if(E.includes('stir'))this.grains(t,6,.06,.40,2600);
    if(E.includes('snap'))this.grains(t,3,.026,.7,2400);if(E.includes('thud')){const k=Math.min(1,s.hit/3.4);this.tone(t,190,84,.11,.20*k,'sine',.3,.1);this.grains(t,5,.016,.85*k,1900)}
    if(s.sniff>.4&&t>this.sn){const n=2+(R()*4|0);for(let i=0;i<n;i++)this.sniff(t+i*.115,.085*s.sniff*(.6+.6*R()));this.sn=t+n*.115+.5+R()*1.6}if(s.walk>.06&&t>this.st){this.grains(t,1,.02,.22,1800);this.st=t+.13+R()*.05}
    if(t>this.lf&&s.fall<.1){this.grains(t,2,.05,.10,3400);this.lf=t+.8+R()*2.4}
    if(E.includes('jay'))this.rasp(t+.05);if(s.rum>.1||s.wind>.08)this.bird=t+2.4;else if(t>this.bird)this.bird=t+(R()<.22?(this.rasp(t),.6):this.tit(t+.05))+4+R()*6}
}
