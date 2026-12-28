// ---------- quiet, close sounds, all synthesised. the same voices serve the page (live) and the film (offline) ----------
class Sound{
  constructor(ctx,out){this.c=ctx;const c=ctx,sr=c.sampleRate,G=v=>{const g=c.createGain();g.gain.value=v;return g};this.rnd=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(4711);const R=this.rnd;
    this.master=G(.9);const lim=c.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=4;const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=75;this.master.connect(hp);hp.connect(lim);lim.connect(out);
    // open air: a short, soft, snowy space
    const L=sr*1.6|0,ir=c.createBuffer(2,L,sr);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<L;i++){const t=i/L;lp+=((R()*2-1)-lp)*(.55-.42*t);d[i]=lp*Math.pow(1-t,3.2)*(i<sr*.012?0:1)}}this.rev=c.createConvolver();this.rev.buffer=ir;const rg=G(.35);this.rev.connect(rg);rg.connect(this.master);
    const N=sr*7|0,mk=pink=>{const b=c.createBuffer(2,N,sr),X=sr*.5|0;for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch),e=new Float32Array(N+X);let a=0,b2=0,c2=0;for(let i=0;i<N+X;i++){const w=R()*2-1;if(pink){a=.99765*a+w*.099;b2=.963*b2+w*.2965;c2=.57*c2+w*1.0527;e[i]=(a+b2+c2+w*.1848)*.16}else e[i]=w*.6}for(let i=0;i<N;i++){const k=i<X?i/X:1;d[i]=e[i]*Math.sqrt(k)+(i<X?e[N+i]*Math.sqrt(1-k):0)}}return b};
    this.pink=mk(true);this.white=mk(false);
    // snow under a palm: noise broken into grains
    const gr=c.createBuffer(2,N,sr);for(let ch=0;ch<2;ch++){const d=gr.getChannelData(ch);for(let k=0;k<7*230;k++){const p=R()*N|0,l=(.0015+R()*.007)*sr|0,a=.12+.88*Math.pow(R(),3);let s=0;const br=.25+.65*R();for(let i=0;i<l*4;i++){s+=((R()*2-1)-s)*br;d[(p+i)%N]+=s*a*Math.exp(-i/l)*Math.min(1,i/12)}}}this.grain=gr;
    const voice=(buf,type,f,q,rate=1)=>{const s=c.createBufferSource();s.buffer=buf;s.loop=true;s.playbackRate.value=rate;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=G(0);s.connect(fl);fl.connect(g);g.connect(this.master);s.start(0,R()*6);return{g:g.gain,f:fl.frequency,out:g}};
    this.air=voice(this.pink,'lowpass',420,.3);this.wind=voice(this.pink,'bandpass',500,.8);this.hiss=voice(this.white,'bandpass',4200,.6);this.brush=voice(this.grain,'bandpass',2100,.45);this.body=voice(this.pink,'bandpass',260,.9);this.deep=voice(this.pink,'lowpass',170,.9);this.reed=voice(this.grain,'highpass',3800,.4,1.25);
    this.brush.out.connect(this.rev);this.next=0;this.bub=0;this.ice=0;this.wasOpen=0}
  tone(t,f0,f1,d,a,type='sine',wet=.6,pan=0){const c=this.c,o=c.createOscillator(),g=c.createGain(),p=c.createStereoPanner();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+Math.min(.012,d*.3));g.gain.exponentialRampToValueAtTime(a*.004,t+d);p.pan.value=pan;o.connect(g);g.connect(p);p.connect(this.master);const w=c.createGain();w.gain.value=wet;p.connect(w);w.connect(this.rev);o.start(t);o.stop(t+d+.02)}
  // a winter robin: thin, silvery, unhurried, never the same phrase twice
  robin(t){const R=this.rnd;let u=t;const n=5+(R()*5|0);let f=4300+R()*1100;for(let i=0;i<n;i++){const k=R();const a=.034*(.6+.5*R())*(i?1:.6);if(k<.35){for(let j=0,m=3+(R()*4|0);j<m;j++){this.tone(u,f*1.06,f*.95,.05,a*.8,'sine',1.2,.32);u+=.058}}else if(k<.7){this.tone(u,f*(1+.08*R()),f*(.72+.2*R()),.13+.09*R(),a,'sine',1.2,.32);u+=.17+R()*.08}else{this.tone(u,f*.86,f*1.12,.09,a*.8,'sine',1.2,.32);u+=.12+R()*.09}f=clamp(f*(.80+.42*R()),3000,6400)}return u-t}
  pad(t,pan){const c=this.c,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner();s.buffer=this.grain;f.type='bandpass';f.frequency.value=900+this.rnd()*300;f.Q.value=.5;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.17);p.pan.value=pan;s.connect(f);f.connect(g);g.connect(p);p.connect(this.master);s.start(t,this.rnd()*5,.25);this.tone(t,120,62,.12,.045,'sine',.1,pan)}
  // a flurry of small wings, and the dry tick of a robin that has been disturbed
  flit(t,pan,cross){const c=this.c,R=this.rnd;for(let i=0;i<9;i++){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner(),u=t+.09+i*.066;s.buffer=this.pink;f.type='bandpass';f.frequency.value=820+R()*260;f.Q.value=.9;g.gain.setValueAtTime(0,u);g.gain.linearRampToValueAtTime(.20*(1-i*.085),u+.014);g.gain.exponentialRampToValueAtTime(.001,u+.058);p.pan.value=pan;s.connect(f);f.connect(g);g.connect(p);p.connect(this.master);s.start(u,R()*5,.08)}
    if(cross)for(let i=0,n=2+(R()*3|0);i<n;i++)this.tone(t+.75+i*(.13+R()*.05),4700,3300,.028,.034,'triangle',.7,pan)}
  // called once per frame with what is happening in the picture
  at(t,s){const z=(p,v,k=.06)=>p.setTargetAtTime(v,t,k),sp=Math.min(1,s.speed/4.2),R=this.rnd;
    z(this.air.g,.105*(1-.45*s.up),.4);z(this.brush.g,s.hand?.44*Math.pow(sp,.8):0,s.hand?.05:.12);z(this.brush.f,1500+1500*sp,.1);z(this.body.g,s.hand?.10*sp:0,.09);
    z(this.wind.g,.40*Math.pow(s.wind,1.3),.12);z(this.wind.f,330+620*s.wind,.25);z(this.hiss.g,.020*Math.pow(s.wind,1.5),.12);z(this.reed.g,.07*s.wind+.20*s.shake,.07);z(this.deep.g,.30*s.up,.35);
    // the pond breathes while it is open
    if(s.up>.35&&t>this.bub){const f=260+R()*420,n=1+(R()*3|0);for(let i=0;i<n;i++)this.tone(t+i*(.05+R()*.05),f*(1+i*.12),f*(1.5+i*.15),.05+R()*.05,.042*s.up,'sine',.25,R()*.8-.4);this.bub=t+.45+R()*1.1}
    // ice, far away, twice, as the light reaches it
    if(s.open>.22&&s.hand&&t>this.ice){this.tone(t,1500,190,.34,.017,'sine',1.6,-.3);this.tone(t+.045,900,150,.5,.012,'sine',1.6,.2);this.ice=t+2.6+R()}
    // the robin sings over closed snow, and stops when the ground opens
    if(s.open>.03||s.wind>.08){this.next=t+1.3}else if(t>this.next)this.next=t+this.robin(t+.05)+1.5+R()*1.6;
    if(s.flit)this.flit(t,s.birdx||0,s.cross);if(s.bolt){this.tone(t,150,58,.22,.10,'sine',.2,0);this.tone(t+.03,320,150,.12,.03,'sine',.3,.1)}
    if(s.pad)this.pad(t,clamp(s.padx||0,-.7,.7))}
}
