// ---------- the wood by ear: dry leaves, a slow wind in a big crown, small feet ----------
class WoodSound extends Sound{
  constructor(c,o){super(c,o);this.bird=.6;this.sn=0;this.lf=1;this.st=0;const N=c.sampleRate*2|0,b=this.breath=c.createBuffer(1,N,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<N;i++)d[i]=(this.rnd()*2-1)*.5}
  voices(){this.loop('wind','wind','lowpass',1500,{wet:.12});this.loop('hand','hand','lowpass',6000,{wet:.15});this.loop('fall','hand','highpass',2200,{rate:.92,wet:.25});this.loop('birds','birds','highpass',900,{one:1,wet:.5})}
  puff(t,f0,a,d,q,rate=1){const c=this.c,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.breath;f.type='bandpass';f.frequency.value=f0;f.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+d*.25);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(this.master);s.start(t,this.rnd()*1.5,d+.02);return g}
  // the porcupine's nose: a breath, still made in code
  sniff(t,a){this.puff(t,1500+this.rnd()*700,a,.075,1.6)}
  play(t,s,z,sp,V,R){const E=s.ev;
    z(V.wind.g,.21+.60*Math.pow(s.wind,1.1)+.22*s.rum,.3);z(V.wind.f,1300+4600*s.wind+900*s.rum,.35);z(V.hand.g,s.hand?.40*Math.pow(sp,.7):0,s.hand?.04:.10);z(V.hand.f,3000+8000*sp,.1);
    z(V.fall.g,.05*s.wind+.24*s.fall+.45*Math.min(1,s.shake),.12);
    if(E.includes('wake'))this.shot('leaf',t,.10,{rate:1.2});if(E.includes('huff')){this.sniff(t,.30);this.shot('leaf',t+.03,.13,{rate:1.35,dur:.35})}if(E.includes('stir'))this.shot('leaf',t,.12,{rate:1.15});
    // the cat is almost silent: a leaf gives under a paw, a push, a landing on moss
    if(E.includes('paw')&&R()<.7)this.bits('hand',t,2,.03,.20,2700,{d:.07,pan:s.vx});if(E.includes('spring'))this.bits('hand',t,4,.03,.45,2300,{d:.09,pan:s.vx});if(E.includes('land'))this.shot('thud',t,.045,{pan:s.vx,rate:1.5});
    if(E.includes('snap'))this.shot('twig',t,.26,{dur:.22,wet:.3});if(E.includes('thud')){const k=Math.min(1,s.hit/3.4);this.shot('thud',t,.26*k,{rate:1.25,pan:.1});this.shot('leaf',t+.01,.17*k,{rate:1.1,pan:.1})}
    if(s.sniff>.4&&t>this.sn){const n=2+(R()*4|0);for(let i=0;i<n;i++)this.sniff(t+i*.115,.08*s.sniff*(.6+.6*R()));this.sn=t+n*.115+.5+R()*1.6}
    if(s.walk>.06&&t>this.st){this.bits('hand',t,1,.02,.45,2600,{d:.09});this.st=t+.13+R()*.05}
    // one leaf lands, now and then
    if(t>this.lf&&s.fall<.1){this.bits('hand',t,2,.06,.16,3600,{d:.08,pan:R()*1.4-.7});this.lf=t+1+R()*3}
    this.sing(t,s.rum>.1||s.wind>.08,.16)}
}
