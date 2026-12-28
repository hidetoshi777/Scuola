// ---------- quiet, close sounds. the takes come from BANK (tools/bank.py): loops whose level follows the picture, and small groups of single sounds ----------
class Sound{
  constructor(ctx,out){this.c=ctx;const c=ctx,sr=c.sampleRate,G=v=>{const g=c.createGain();g.gain.value=v;return g};this.rnd=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(4711);const R=this.rnd;
    this.master=G(.9);const lim=c.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=4;const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=75;this.master.connect(hp);hp.connect(lim);lim.connect(out);
    // open air: a short, soft space
    const L=sr*1.6|0,ir=c.createBuffer(2,L,sr);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<L;i++){const t=i/L;lp+=((R()*2-1)-lp)*(.55-.42*t);d[i]=lp*Math.pow(1-t,3.2)*(i<sr*.012?0:1)}}this.rev=c.createConvolver();this.rev.buffer=ir;const rg=G(.35);this.rev.connect(rg);rg.connect(this.master);
    this.V={};this.B={};this.last={};this.bub=0;this.ice=0;this.next=0;this.on=false;
    this.loaded=Promise.all(Object.keys(BANK).map(async k=>{const s=atob(BANK[k].b),u=new Uint8Array(s.length);for(let i=0;i<u.length;i++)u[i]=s.charCodeAt(i);this.B[k]=await new Promise((y,n)=>{const p=c.decodeAudioData(u.buffer,y,n);if(p&&p.catch)p.catch(()=>{})});if(BANK[k].l)this.close(k)})).then(()=>{this.voices();this.on=true})}
  // the packing changes the samples a little: the end of the loop is melted into what comes before its start, so the seam is exact
  close(k){const b=this.B[k],sr=b.sampleRate,[p,l]=BANK[k].l,a=Math.round(p*.6*sr),L=Math.round(l*sr),X=.06*sr|0;for(let ch=0;ch<b.numberOfChannels;ch++){const d=b.getChannelData(ch);for(let i=1;i<=X;i++){const w=i/X,q=1/Math.sqrt(w*w+(1-w)*(1-w)+w*(1-w)*1.4);d[a+L-X+i]=(d[a+L-X+i]*(1-w)+d[a-X+i]*w)*q}}b.a=a/sr;b.z=(a+L)/sr}
  // an endless sound: two readings of the same loop, far apart in time, one to each side. it carries a margin on both sides, so where the decoder makes it begin does not matter
  loop(name,key,type,f,o={}){const c=this.c,[p,l]=BANK[key].l,fl=c.createBiquadFilter(),g=c.createGain(),R=this.rnd;fl.type=type;fl.frequency.value=f;fl.Q.value=o.q||.3;g.gain.value=0;const a=R()*l,src=[];
    for(const w of o.one?[0]:[-1,1]){const s=c.createBufferSource(),n=c.createStereoPanner();s.buffer=this.B[key];s.loop=true;s.loopStart=s.buffer.a;s.loopEnd=s.buffer.z;s.playbackRate.value=o.rate||1;n.pan.value=w*.75;s.connect(n);n.connect(fl);s.start(0,p*.6+(a+(w>0?l*.47:0))%l);src.push(s.playbackRate)}
    fl.connect(g);g.connect(this.master);if(o.wet){const w=c.createGain();w.gain.value=o.wet;g.connect(w);w.connect(this.rev)}return this.V[name]={g:g.gain,f:fl.frequency,r:src}}
  // one single sound of a group, never the same twice in a row
  shot(key,t,a,o={}){const c=this.c,R=this.rnd,S=BANK[key].s;let i=R()*S.length|0;if(i===this.last[key])i=(i+1)%S.length;this.last[key]=i;const[p,d]=S[i],from=o.from||0,rate=(o.rate||1)*(.95+.1*R()),D=Math.min((d-from)/rate,o.dur||99),s=c.createBufferSource(),g=c.createGain(),n=c.createStereoPanner();s.buffer=this.B[key];s.playbackRate.value=rate;
    g.gain.setValueAtTime(from?0:a,t);if(from)g.gain.linearRampToValueAtTime(a,t+(o.in||.03));if(o.dur){g.gain.setValueAtTime(a,t+D*.6);g.gain.linearRampToValueAtTime(0,t+D)}n.pan.value=o.pan||0;if(o.to!==undefined)n.pan.linearRampToValueAtTime(o.to,t+D);
    let x=s;if(o.lp){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;f.Q.value=.3;s.connect(f);x=f}if(o.hp){const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=o.hp;f.Q.value=.3;x.connect(f);x=f}
    x.connect(g);g.connect(n);n.connect(this.master);if(o.wet){const w=c.createGain();w.gain.value=o.wet;n.connect(w);w.connect(this.rev)}s.start(t,p+from,D*rate);return{g:g.gain,d:D}}
  // small touches of what the hand moves: short pieces of the same loop
  bits(key,t,n,gap,a,f0,o={}){const c=this.c,R=this.rnd,[p,l]=BANK[key].l;for(let i=0;i<n;i++){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),k=c.createStereoPanner(),u=t+i*gap*(.7+.6*R()),d=(o.d||.07)*(.7+.6*R());s.buffer=this.B[key];s.playbackRate.value=(o.rate||1)*(.9+.25*R());f.type='bandpass';f.frequency.value=f0*(.8+.5*R());f.Q.value=.5;g.gain.setValueAtTime(0,u);g.gain.linearRampToValueAtTime(a*(1-i/n*.5),u+.006);g.gain.exponentialRampToValueAtTime(.001,u+d);k.pan.value=o.pan||0;s.connect(f);f.connect(g);g.connect(k);k.connect(this.master);s.start(u,p+R()*(l-.5),d+.05)}}
  tone(t,f0,f1,d,a,type='sine',wet=.6,pan=0){const c=this.c,o=c.createOscillator(),g=c.createGain(),p=c.createStereoPanner();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+Math.min(.012,d*.3));g.gain.exponentialRampToValueAtTime(a*.004,t+d);p.pan.value=pan;o.connect(g);g.connect(p);p.connect(this.master);const w=c.createGain();w.gain.value=wet;p.connect(w);w.connect(this.rev);o.start(t);o.stop(t+d+.02)}
  // the birds of the loop sing for a while and are quiet for a while, never on the same beat: the loop is not recognised
  sing(t,busy,a){const R=this.rnd;if(busy){this.bird=t+2.2;this.hush=0}else if(t>(this.hush||0)+(this.rest||0)){this.hush=t+7+R()*9;this.rest=4+R()*8}const on=t>this.bird&&t<this.hush;this.V.birds.g.setTargetAtTime(on?a:0,t,on?1.1:busy?.35:1.4)}
  at(t,s){if(this.on)this.play(t,s,(p,v,k=.06)=>p.setTargetAtTime(v,t,k),Math.min(1,s.speed/4.2),this.V,this.rnd)}
  // ---- the pond
  voices(){this.loop('wind','wind','lowpass',900,{wet:.15});this.loop('hand','hand','lowpass',5000,{wet:.25});this.loop('reed','reed','highpass',1500)}
  play(t,s,z,sp,V,R){
    z(V.wind.g,.21*(1-.30*s.up)+.50*Math.pow(s.wind,1.2),.25);z(V.wind.f,750+3600*s.wind,.3);
    z(V.hand.g,s.hand?.42*Math.pow(sp,.75):0,s.hand?.045:.11);z(V.hand.f,2200+8000*sp,.1);z(V.reed.g,.10*s.wind+.55*Math.min(1,s.shake),.07);
    // the water breathes while it is open
    if(s.up>.35&&t>this.bub){const a=s.up*(.35+.65*R());if(R()<.62)this.shot('drop',t,.055*a,{pan:R()*1.2-.6,wet:.35,rate:.75+R()*.6});else this.shot('bub',t,.075*a,{pan:R()*.8-.4,wet:.2,rate:.8+R()*.4});this.bub=t+.4+R()*1.5}
    // ice, somewhere under the snow, as the light reaches it
    if(s.open>.2&&s.hand&&t>this.ice){this.shot('ice',t,.07,{lp:2600,rate:.72,wet:1.1,pan:R()*1.2-.6});this.ice=t+3+R()*2.5}
    // the robin sings over closed snow, and stops when the ground opens
    if(s.open>.03||s.wind>.08){this.next=t+1.4;if(this.song){z(this.song.g,0,.05);this.song=null}}else if(t>this.next){this.song=this.shot('robin',t+.05,.12,{pan:.3,wet:.7,hp:1500});this.next=t+this.song.d+1.4+R()*2.6}
    if(s.flit){this.shot('wing',t+.05,.34,{pan:s.birdx||0,wet:.25,rate:1.25,dur:.85});if(s.cross)for(let i=0,n=2+(R()*3|0);i<n;i++)this.tone(t+.75+i*(.13+R()*.05),4700,3300,.028,.030,'triangle',.7,s.birdx||0)}
    if(s.bolt)this.shot('plop',t,.20,{wet:.4,rate:.8});if(s.pad)this.shot('pad',t,.20,{pan:clamp(s.padx||0,-.7,.7),lp:4200});
    // the fox: dry snow under light feet, and the dive
    const E=s.ev,X=s.vx;if(E.includes('paw'))this.shot('pad',t,.045,{pan:X,lp:3000,rate:1.35});if(E.includes('leap'))this.shot('pad',t,.10,{pan:X,lp:3600,rate:1.1});if(E.includes('dive')){this.shot('pad',t,.26,{pan:X,lp:3400,rate:.8});this.bits('hand',t,7,.05,.5,2600,{d:.12,pan:X})}}
}
