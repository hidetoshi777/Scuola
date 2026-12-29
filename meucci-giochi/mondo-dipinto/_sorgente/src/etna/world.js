// ================= the place: an orange grove at the foot of Etna, the morning after an ash fall =================
const SUN=V.norm([-.70,.58,.30]);
const EYE=[.15,15.2,14.7], AIM=[-.02,.98,-.42];
const BOX={x0:-3.9,z0:-1.6,x1:4.1,z1:3.9,nx:240,nz:166};
const LOWLAND=9, FRAME=[1.20,-.055];
const SNOWS=false,WATERY=()=>false;                  // what falls from a cloud here, and where it meets water
const P={
  ashL:['#918491','#877A89','#9D8F98','#7E7282','#948594'], ashS:['#54507A','#4C4872','#5D5983','#464470','#525680'],
  lavaL:['#A89690','#958483','#B4A196','#877879'], lavaS:['#504C6E','#474468','#5B5678','#46506C'],
  greenL:['#8FA25A','#A2AE64','#7C9356','#B0B472'], greenS:['#3F6468','#4A6F68','#375A66','#52736E'],
  soilL:['#A78268','#967059','#B48F70'], soilS:['#5A4A66','#4E4260','#66546B'],
};
const snowTint=()=>[pick(P.ashL),pick(P.ashS)];
// ---------- ground plan ----------
function isleSD(x,z){const u=x/4.95,v=(z-.12)/3.95,r=Math.hypot(u,v),a=Math.atan2(v,u);
  return (r-(1+.04*Math.sin(2*a+.4)+.045*Math.sin(3*a+2.4)+.03*Math.sin(5*a+1)+.018*Math.sin(9*a+2)))*4.2}
const CC=[-.22,1.00];                               // the clearing in front of the wall
function clearSD(x,z){const u=(x-CC[0])/3.30,v=(z-CC[1])/1.88,r=Math.hypot(u,v),a=Math.atan2(v,u);return (r-(1+.08*Math.sin(2*a+1)+.07*Math.sin(3*a)+.05*Math.sin(5*a+2)+.03*Math.sin(8*a)))*1.8}
const wallZ=x=>-1.10-.16*Math.sin(x*.75+.6)-.05*x;
const OT=[2.72,-.38], LT=[-3.05,-2.0];              // the orange, the lemon
function ground(x,z){const e=isleSD(x,z);let y=.05*noise(x*.7+3,z*.9)+.03*Math.sin(x*1.3+z*2.1);
  y+=.10*sstep(0,1.2,clearSD(x,z));y+=.46*sstep(.03,-.09,z-wallZ(x));
  y+=.16*Math.exp(-((x-OT[0])**2+(z-OT[1])**2)/.5)+.10*Math.exp(-((x-LT[0])**2+(z-LT[1])**2)/.3);
  y-=.62*sstep(-.62,.30,e+.09*noise(x*1.3+2,z*1.5))**2;return y}
// ash lies in low wind ripples
const baseSnow=(x,z)=>.128+.034*noise(x*1.1,z*1.3+5)+.022*Math.sin(x*1.7+z*4.6+noise(x*.9,z*.9)*2.6)*sstep(-.4,.5,noise(x*.6+3,z*.7));
const surf=(x,z)=>ground(x,z)+baseSnow(x,z);
const CAN=(x,z)=>sstep(.10,-.12,clearSD(x,z)+.08*noise(x*3,z*3))*sstep(.10,.26,z-wallZ(x)), FRONT=(x,z)=>clamp((z+1.5)*.55+1.5+1.7*noise(x*1.1,z*1.4,3)+.9*noise(x*3.2,z*3.6,9),0,6.3);
// ---------- 1. the ash, as it fell ----------
function mantle(part){if(part===0){const n=150,a=i=>-5.4+10.8*i/n,b=j=>-4.6+9.4*j/n;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(isleSD(a(i+.5),b(j+.5))+.16*fbm(a(i)*2.3,b(j)*2.3)>-.42)continue;
      for(const[u,v]of[[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]]){const x=a(u),z=b(v),g=ground(x,z);under([x,g,z],gNormal(ground,x,z),'#9A8B89','#5B5678',{k:K.SNOW,x:[g,0,0,0]})}}}
  const lay=(N,L,W,lift)=>{N*=Q;for(let i=0;i<N;i++){const x=rr(-5.5,5.5),z=rr(-4.7,4.8),e=isleSD(x,z),ed=e+.20*fbm(x*2.3,z*2.3);
      if(ed>-.02)continue;if(ed>-.35&&rnd()<sstep(-.42,.05,ed)*.72)continue;const g=ground(x,z);if(z<-2.4&&Math.hypot((x-ET[0])/2.0,(z-ET[1])/1.5)<.72)continue;
      let ang=-.12+.7*noise(x*.4+2,z*.5)+gauss()*.24;const cl=clearSD(x,z);if(cl>-.4&&cl<.6)ang=lerp(Math.atan2((x-CC[0])*.9,-(z-CC[1])*2.2),ang,.35+.65*Math.abs(cl-.1)/.5);
      let ek=1,t=[Math.cos(ang),0,Math.sin(ang)];const edge=sstep(-.7,-.05,ed);
      if(edge>.2){const o2=V.norm([x/4.9,0,z/3.9]),wa=ang+noise(x*.8+9,z)*1.0+gauss()*.3,sw=V.norm(V.add([Math.cos(wa),0,Math.sin(wa)],V.mul(o2,.18*(o2[0]<0?-1:1))));t=V.norm(V.mix(t,sw,edge*.9));if(W<.05&&edge>.75)continue;ek=1+edge*.8}
      const q=rr(.65,1.35),v=clamp(.5+.62*noise(x*.9,z*1.3,4)+.25*noise(x*2.6,z*3.4,8)+gauss()*.15);let c=[mixc(rnd()<.18?'#8C7568':'#776A7C',rnd()<.25?'#B7A497':'#A99AA0',v),mixc('#4D4974',rnd()<.3?'#6A7396':'#68638C',v)];
      if(edge>.45&&rnd()<.42)c=rnd()<.6?[pick(P.soilL),pick(P.soilS)]:[pick(P.greenL),pick(P.greenS)];      // the cut edge shows what the ash lies on
      const drE=edge>.35&&rnd()<.75;
      stroke([x,g,z],gNormal(ground,x,z),t,L*q*rr(.8,1.3)*(drE?1+edge*.25:1),W*q*ek,vary(c[0],6,3),vary(c[1],6,5),{k:K.SNOW,lift:lift*rr(.3,1.3),x:[g,0,0,0],br:drE?8+(rnd()*4|0):undefined})}};
  if(part===0)lay(40000,.48,.112,.12);if(part===1)lay(40000,.27,.060,.28);if(part===2)lay(44000,.13,.028,.42);
  if(part===3)for(let i=0;i<15000*Math.max(.7,Q);i++){const x=rr(-3.4,3.2),z=rr(-1.0,3.1);if(clearSD(x,z)>.4)continue;const g=ground(x,z),nn=V.norm([gauss()*1.1,.75,gauss()*1.1]),t=V.norm(V.cross(nn,[gauss(),gauss(),gauss()])),c=snowTint(),q=rr(.5,1.4);
    stroke([x,g+rr(0,.05),z],nn,t,.070*q,.032*q,vary(c[0],8,3),vary(c[1],8,5),{k:K.CRUMB,lift:rr(.2,.6),x:[g,0,0,0]})}}
// ---------- 2. what the ash is hiding ----------
function meadow(part){if(part===0){const n=80,a=i=>-3.6+7*i/n,b=j=>-1.2+4.5*j/n;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(clearSD(a(i+.5),b(j+.5))>.35)continue;for(const[u,v]of[[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]]){const x=a(u),z=b(v);under([x,ground(x,z)-.004,z],gNormal(ground,x,z),'#8C9455','#4A6668',{k:K.STATIC})}}
    for(let i=0;i<26000;i++){const x=rr(-3.6,3.3),z=rr(-1.2,3.2),s=clearSD(x,z);if(s>.3)continue;const v=fbm(x*1.3,z*1.5,2)-.55*sstep(-.5,.15,s),n2=noise(x*1.9+7,z*2.3),an=.2+noise(x*.8,z*.8)*1.5+gauss()*.5,q=rr(.6,1.4);
      const c=v>-.10?[pick(P.greenL),pick(P.greenS)]:v>-.22?[pick(['#A39A5C','#8F8752']),pick(['#50666A','#5A6070'])]:[pick(P.soilL),pick(P.soilS)];
      stroke([x,ground(x,z),z],gNormal(ground,x,z),[Math.cos(an),0,Math.sin(an)],(i<9000?.24:.12)*q,(i<9000?.07:.036)*q,vary(v>-.1?mixc(c[0],n2>0?'#C2BC78':'#5F7E5A',Math.abs(n2)*.75):c[0],8),vary(c[1],7),{k:K.STATIC,lift:(i<9000?.08:.2)*rr(.4,1.2)})}
    // a few small lava stones
    for(let i=0;i<20;i++){const x=rr(-2.9,2.3),z=rr(-.7,2.5);if(clearSD(x,z)>-.1)continue;const r=rr(.035,.075),y=ground(x,z);layMesh(block([x,y+r*.4,z],[r,0,r*.3],[0,r*.6,0],[-r*.25,0,r*.8],.25),()=>[pick(P.lavaL),pick(P.lavaS)],{w:.022,l:.055,cover:4})}}
  if(part===1){ // blades and clover
    const N=Math.round(11500*Math.max(.62,Q));for(let i=0;i<N;i++){const x=rr(-3.4,3.1),z=rr(-1.05,2.95),s=clearSD(x,z),d=fbm(x*1.3,z*1.5,2);if(s>-.02||d<-.16&&rnd()<.85)continue;const g=ground(x,z),tf=sstep(.12,.45,noise(x*2.4+1,z*2.9,6)),h=rr(.07,.16)*(1+.7*d+1.1*tf)*(1-.4*sstep(-.4,0,s)),n2=noise(x*1.9+7,z*2.3),ln=gauss()*.5+.15,wait=clamp(.30+.25*d+rr(-.12,.12),.12,.6),ph=x*2+rr(0,2),c=[pick(P.greenL),pick(P.greenS)];
      for(let j=0;j<2;j++){const t=(j+.5)/2;stroke([x+ln*h*t*t,g+h*t,z+gauss()*.004],[0,.3,1],V.norm([ln*t*1.6,1,0]),h*.85,lerp(.024,.013,t),vary(mixc(mixc(c[0],n2>0?'#C2BC78':'#5C7A58',Math.abs(n2)*.8),'#D2CF90',t*(.25+.3*tf)),9),vary(c[1],6),{k:K.BLADE,lift:rr(.1,.5),x:[wait,0,h*t,ph],br:16+(rnd()*4|0)})}
      if(i%3===0)for(let k=0;k<3;k++){const a=k*2.094+ph,y=h*.6;stroke([x+Math.cos(a)*.022,g+y,z+Math.sin(a)*.02],[0,1,0],[Math.cos(a),.1,Math.sin(a)],.044,.032,vary('#9DB45A',8),vary('#44706A',6),{k:K.BLOOM,lift:.4,x:[wait,0,y,ph],br:12+k})}}}
  if(part===2){ // flowers: drifts of yellow sorrel, a scatter of daisies, a few poppies, borage by the wall
    const flower=(x,z,h,R,n,pl,ps,cl,cs,w,tilt=.25)=>{const g=ground(x,z),wait=rr(.42,.60),ph=x*2+rr(0,2);BLOOMS.push([x,g+h,z]);for(let j=0;j<2;j++)stroke([x,g+h*(.25+.5*j),z],[0,.3,1],[.05,1,0],h*.6,.011,vary('#93A85A',6),vary('#4B7369',6),{k:K.BLADE,lift:.1,x:[wait-.1,0,h*(.25+.5*j),ph]});
      const nn=V.norm([gauss()*tilt,1,gauss()*tilt+.35]),u=V.norm(V.cross(nn,[0,0,1])),v=V.cross(nn,u);for(let k=0;k<n;k++){const a=k/n*6.283+rr(-.12,.12),d=V.add(V.mul(u,Math.cos(a)),V.mul(v,Math.sin(a)));stroke(V.add([x,g+h,z],V.mul(d,R*.52)),V.norm(V.add(nn,V.mul(d,-.25))),d,R*1.05,w,vary(pl,6),vary(ps,6),{k:K.BLOOM,lift:.5+.03*k,x:[wait,0,h,ph],br:12+(k&3)})}
      stroke([x,g+h+.006,z],nn,u,R*.55,R*.45,vary(cl,5),vary(cs,5),{k:K.BLOOM,lift:.9,x:[wait,0,h,ph],br:12})};
    for(let i=0;i<2300;i++){const x=rr(-3.4,3.0),z=rr(-1,2.9),s=clearSD(x,z);if(s>-.10)continue;const d=noise(x*1.15+4,z*1.35,12);if(rnd()>.05+.95*sstep(.02,.34,d))continue;flower(x,z,rr(.12,.21),rr(.036,.050),5,pick(['#F2CD52','#EBC044','#F6DA74']),'#B09A5E','#D9A83A','#93804E',.034)}
    for(let i=0;i<420;i++){const x=rr(-3.3,2.9),z=rr(-.9,2.9);if(clearSD(x,z)>-.12||noise(x*1.6,z*1.6,31)<.16)continue;flower(x,z,rr(.07,.13),rr(.034,.046),8,'#FBF6EA','#B4BDD8','#E9BE4C','#A68A5C',.018)}
    for(const[x,z]of[[-1.92,1.72],[-1.72,1.88],[-2.10,1.95],[.95,.02],[1.15,.16],[.42,2.35],[.60,2.28],[-.35,-.28]])for(let k=0;k<4;k++)flower(x+gauss()*.17,z+gauss()*.13,rr(.17,.28),rr(.050,.070),5,pick(['#D9583F','#CE4B3C']),'#8C4058','#4A3444','#3A2F4C',.056,.4);
    for(let i=0;i<46;i++){const x=rr(-2.4,1.4);flower(x,wallZ(x)+rr(.34,.62),rr(.16,.27),.042,5,pick(['#7D8CC8','#8E97D2']),'#5D649C','#F1ECE6','#A5A8C8',.026,.5)}}}
// ---------- 3. Etna ----------
const ET=[-.42,-3.12,2.30];                          // x, z, height above its foot
// a broad old shield with a younger cone on its shoulder, a second mouth to the south-east, and the great bite of the Valle del Bove
const STR=1.9,etnaH=(x,d)=>{const z=d*STR,r=Math.hypot(x*(x>0?1:.92),z),a=Math.atan2(z,x),rib=noise(Math.cos(a)*5,Math.sin(a)*5,r*1.3);
  let y=1.62*Math.pow(clamp(1-r/3.15),1.28)+.72*Math.pow(clamp(1-r/.92),1.12)+.05*rib*sstep(.1,.8,r)*sstep(3,1.6,r);y=Math.max(y,1.72*clamp(1-.9*Math.hypot(x-.50,z)/1.0)-.02);
  y-=.30*Math.exp(-(((x-1.28)/.42)**2+((z-.62)/.55)**2));for(const[X,D,h,w]of[[1.30,.80,.30,.30],[-1.42,.72,.24,.26],[.62,1.02,.17,.20]]){const q=Math.hypot(x-X,(d-D)*1.25)/w;y+=h*Math.pow(clamp(1-q),1.1)-h*.42*sstep(.34,.10,q)}
  return y-.26*sstep(.22,.06,r)-.12*sstep(.12,.03,Math.hypot(x-.50,z))};
function etna(){const foot=.42,NR=54,NA=96,pt=(i,j)=>{const r=.015+3.1*Math.pow(i/NR,1.35),a=j/NA*TAU,x=Math.cos(a)*r,d=Math.sin(a)*r/STR;return[ET[0]+x,foot+etnaH(x,d),ET[1]+d]},no=(i,j)=>{const p=pt(i,j),e=.03,x=p[0]-ET[0],d=p[2]-ET[1];return V.norm([etnaH(x-e,d)-etnaH(x+e,d),2*e,etnaH(x,d-e)-etnaH(x,d+e)])},fl=(i,j)=>V.norm(V.sub(pt(i+.6,j),pt(Math.max(0,i-.6),j)));
  const m=mesh();for(let i=0;i<NR;i++)for(let j=0;j<NA;j++){const c=pt(i+.5,j+.5);if(isleSD(c[0],c[2])>-.20)continue;const q=(a,b)=>[.015+3.1*Math.pow(a/NR,1.35),b/NA,0];quad(m,pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),no(i,j),no(i+1,j),no(i+1,j+1),no(i,j+1),[fl(i,j),fl(i+1,j),fl(i+1,j+1),fl(i,j+1)],q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1))}
  const sn=[['#FFFBF0','#A9B6DA'],['#FBF4E8','#9CA9D2'],['#FFFDF6','#B6BEDF']];
  layMesh(m,(p,n,q)=>{const h=(p[1]-foot)/ET[2],a=q[1]*TAU,rill=noise(Math.cos(a)*9,Math.sin(a)*9,q[0]*2.2),flow=noise(Math.cos(a)*3.2+5,Math.sin(a)*3.2,q[0]*1.1),x=p[0]-ET[0];
      if(q[0]<.20||Math.hypot(x-.5,(p[2]-ET[1])*STR)<.13)return rill>0?['#94766E','#4C3F5E']:['#75606A','#3F3856'];
      if([[1.30,.80,.30],[-1.42,.72,.26],[.62,1.02,.20]].some(c=>Math.hypot(x-c[0],(p[2]-ET[1]-c[1])*1.25)<c[2]*.72+.03*rill))return rill>0?['#A87E70','#6A5A7E']:['#B58E7C','#746688'];
      if(h>.40+.15*rill+.07*flow&&flow>-.34+.25*sstep(0,1.2,x))return pick(sn);          // the lee side is streaked with old ash
      if(h>.20+.09*rill||flow<-.26)return flow<-.26?['#84747F','#524E78']:rill>.1?['#B5A09A','#746E9A']:['#9C888C','#625D88'];
      return rill>.02?[pick(['#A2A46E','#8E9A66','#B0A768']),pick(['#5E7A84','#567080'])]:[pick(['#A88F78','#8A9464','#988470']),pick(['#66638A','#54707E'])]},{w:.036,l:.15,cover:5.5,jit:.20});
  for(let i=0;i<620;i++){const x=rr(-2.9,2.2),z=rr(-2.75,-1.75);if(isleSD(x,z)>-.5||noise(x*1.5,z*2.2,7)<-.05)continue;const e=.42+etnaH(x-ET[0],z-ET[1]),y=Math.max(surf(x,z),e);if(e>1.02+.12*noise(x*3,z*5))continue;const c=pick([['#96A35E','#4F7074'],['#B2A862','#5F7478'],['#B98F5E','#6B6484'],['#7E945A','#456A70']]);
    for(let k=0;k<4;k++)stroke([x+gauss()*.035,y+.02+k*.022,z+gauss()*.025],V.norm([gauss()*.6,.8,.5]),V.norm([gauss(),.7,gauss()]),.062,.046,vary(c[0],8),vary(c[1],7),{k:K.STATIC,lift:.3+.1*k,br:12+(k&3)})}}
// ---------- 4. the terrace wall, dry lava stone ----------
const wallDir=x=>V.norm([1,0,(wallZ(x+.02)-wallZ(x-.02))/.04]);
function capped(n,p,thr=.62){return n[1]>thr+.16*noise(p[0]*7,p[1]*7,p[2]*7)}
function wall(){const X0=-4.15,X1=3.75,H=x=>(.60+.07*noise(x*1.6,1))*sstep(X0-.1,X0+.5,x)*(1-.75*sstep(1.2,1.42,x)*sstep(2.0,1.78,x));
  const stone=(x,y,w,h,d,off,rot)=>{const t=wallDir(x),n=[-t[2],0,t[0]],z=wallZ(x),b=ground(x,z+.24)-.03,tt=V.norm(V.add(t,[0,rot,0])),c=[x+n[0]*off,b+y,z+.07+n[2]*off],L=pick(P.lavaL),S=pick(P.lavaS),li=rnd()<.22,tone=rr(-.5,.4);
    layMesh(block(c,V.mul(tt,w/2),V.mul(V.norm([-t[1]*rot+rr(-.05,.05),1,rr(-.06,.06)]),h/2),V.mul(n,d/2),.21),(p,nn)=>{if(nn[1]>.7&&noise(p[0]*5,p[2]*5,y*9)>-.35)return snowTint();const v=noise(p[0]*5+y*7,p[1]*9,p[2]*4+x*9),br=v*.7+(p[1]-c[1])/h*1.0+tone;let l=br>.3?mixc(L,'#CDB9A8',.5):br<-.35?mixc(L,'#6F6069',.55):L,q=br>.3?mixc(S,'#7E7A9E',.55):br<-.35?mixc(S,'#35345A',.55):S;if(li&&v>.1){l=mixc(l,'#C9B45E',.55);q=mixc(q,'#6F7A78',.5)}return[l,q]},{w:.034,l:.085,cover:5,jit:.4})};
  let y=.05;for(let c=0;c<5;c++){const h=rr(.13,.19);let u=X0+rr(0,.15);while(u<X1){const w=rr(.16,.42)*(rnd()<.3?.6:1),x=u+w/2;if(y+h<H(x)+.05)stone(x,y+h/2+rr(-.012,.012),w*.88,h*rr(.74,.92),rr(.26,.42),rr(-.04,.04),rr(-.12,.12));u+=w}y+=h}
  const core=mesh();for(let i=0;i<60;i++){const a=X0+.2+(X1-X0-.3)*i/60,b=X0+.2+(X1-X0-.3)*(i+1)/60,p=(x,y)=>[x,ground(x,wallZ(x)+.24)-.05+y,wallZ(x)+.03];quad(core,p(a,0),p(b,0),p(b,H(b)*.8),p(a,H(a)*.8),[0,0,1],[0,0,1],[0,0,1],[0,0,1],[1,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0])}
  layMesh(core,()=>['#4C4052','#2E2C4A'],{w:.05,l:.10,cover:1.5});
  // steps in the gap, and a caper bush that has made its home in the joints
  for(let i=0;i<3;i++){const x=1.60;layMesh(block([x+rr(-.02,.02),ground(x,wallZ(x)+.4)+.07+i*.15,wallZ(x)+.34-i*.15],[.27,0,rr(-.02,.02)],[0,.070,0],[0,0,.13],.09),(p,n)=>n[1]>.7&&noise(p[0]*6,p[2]*6,i)>-.2?snowTint():[pick(P.lavaL),pick(P.lavaS)],{w:.032,l:.09,cover:5,jit:.3})}
  for(let i=0;i<190;i++){const a=rr(0,6.28),r=Math.sqrt(rnd())*.34,x=-.75+Math.cos(a)*r*1.5,y0=.50+Math.sin(a)*r*.8,z=wallZ(x)+.34+rr(0,.10);stroke([x,y0+rr(-.03,.03),z],V.norm([gauss()*.5,.5,.8]),V.norm([gauss(),-.4,.3]),.062,.046,vary(pick(['#9FB062','#88A05A','#B4BC70']),8),vary(pick(['#4A736E','#3F6670']),7),{k:K.STATIC,lift:rr(.2,.7),br:12+(i&3)})}}
// ---------- 5. trees that hold their fruit through the winter ----------
let FRUITS=[];
function tree(X,Z,H,R,c,o){const g=surf(X,Z)-.14,top=[X+o.lean,g+H,Z+.02],path=t=>[X+o.lean*t*t+.05*Math.sin(t*5),g+H*t,Z+.02*t],r0=o.r;
  layMesh(tube(path,(t,a)=>r0*(1-.35*t)+r0*.8*Math.exp(-t*9)*(1+.25*Math.sin(a*5))+r0*.10*Math.sin(a*4+t*6),18,16),(p,n)=>{const v=noise(p[0]*9,p[1]*4,p[2]*9);return v>.12?['#C3AB8C','#7F789A']:v<-.25?['#85705F','#474263']:['#A58D74','#625C80']},{w:.028,l:.14,cover:5.5,jit:.14});
  const cl=[];for(const q of c)cl.push({c:[X+o.lean+q[0]*R[0],g+H+q[1]*R[1],Z+q[2]*R[2]],r:q[3]*R[0]});
  for(const k of cl){const e=k.c,d=V.sub(e,top);layMesh(tube(t=>V.add(top,[d[0]*t,d[1]*t*(1.2-.2*t)-.05*(1-t)*t,d[2]*t]),t=>r0*.42*(1-.6*t),6,7),()=>['#98806A','#544F74'],{w:.022,l:.12,cover:3,jit:.1})}
  // leaves: small stiff strokes over rounded masses, lifted and turned so that the crown breaks into light and shade
  for(const k of cl){const root=[top[0],top[1]-.1,top[2]],L=V.len(V.sub(k.c,root)),id=plant(root,[k.c[0],Math.max(k.c[1],root[1]+.35),k.c[2]],1,Math.max(.5,L),k.c[0]*2+k.c[2],7,3),X4=()=>[root[0],root[2],.75,id];
    const leaf=(p,n)=>{const v=noise(p[0]*5,p[1]*5,p[2]*5)+.35*(p[1]-k.c[1])/k.r;if(n[1]>.72&&noise(p[0]*7,p[1]*7,p[2]*7+3)>.38)return[...snowTint(),.8,6,.2];const w=v+gauss()*.17;return w>.24?[pick(o.hi),pick(['#56806E','#5E8A78']),1,9]:w<-.16?[pick(o.lo),pick(['#2B4E60','#325860']),1,10]:[pick(o.mid),pick(['#3E6A6A','#46746C']),1,9]};
    layMesh(blob(k.c,[k.r,k.r*.80,k.r*.94],d=>.16*noise(d[0]*3+k.c[0]*5,d[1]*3,d[2]*3)+.10*noise(d[0]*7,d[1]*7,d[2]*7+k.c[0]),[.35,-.8,.2],11,16),leaf,{w:.050,l:.105,cover:3.4,jit:.75,k:K.LEAF,x:X4,lift:.5});
    const N=Math.round(k.r*k.r*o.leaves);for(let i=0;i<N;i++){const a=rr(0,6.283),y=rr(-.75,1),s=Math.sqrt(Math.max(0,1-y*y)),d=[Math.cos(a)*s,y,Math.sin(a)*s],n=V.norm(V.add(d,[gauss()*.55,gauss()*.4+.15,gauss()*.55])),t=V.norm(V.cross(n,[gauss()+.3,gauss()*.6,gauss()])),p=V.add(k.c,[d[0]*k.r*rr(.93,1.20),d[1]*k.r*.8*rr(.93,1.20),d[2]*k.r*.94*rr(.93,1.20)]),c=leaf(p,d);
      stroke(p,n,t,rr(.085,.135),rr(.034,.050),vary(c[0],9),vary(c[1],7),{k:K.LEAF,lift:rr(.3,1),x:X4(),br:rnd()<.6?12+(rnd()*4|0):undefined})}
    // fruit, sitting in the outer leaves where the light finds it, and white blossom beside it
    for(let i=0,tr=0;i<o.fruit&&tr<60;tr++){const a=rr(-.5,3.6),y=rr(-.62,.62),s=Math.sqrt(1-y*y),d=[Math.cos(a)*s,y,Math.sin(a)*s],p=V.add(k.c,[d[0]*k.r*1.03,d[1]*k.r*.84,d[2]*k.r*.98]);if(cl.some(j=>j!==k&&V.len(V.sub(p,j.c))<j.r*.98)||FRUITS.some(f=>V.len(V.sub(p,f))<.24))continue;i++;FRUITS.push(p);
      const fid=plant([p[0],p[1]+.1,p[2]],p,.1,1,p[0]*3+p[2],1,4),XF=()=>[root[0],root[2],.75,fid];orb(p,o.fr,o.kind,K.FRUIT,XF)}
    for(let i=0;i<o.bloom;i++){const a=rr(-.3,3.4),y=rr(-.3,.9),s=Math.sqrt(1-y*y),p=V.add(k.c,[Math.cos(a)*s*k.r*1.08,y*k.r*.88,Math.sin(a)*s*k.r*1.03]);for(let j=0;j<4;j++){const b=j*1.6+a;stroke(V.add(p,[Math.cos(b)*.016,Math.sin(b)*.016,.01]),[0,.4,.9],V.norm([Math.cos(b),Math.sin(b),.2]),.036,.020,vary('#FFFAEE',3),vary('#BFC6E0',5),{k:K.LEAF,lift:.95,x:X4(),br:12+j})}}}}
function orb(p,r,kind,k,X){const C=kind==='lemon'?[['#F2D968','#A79A66'],['#F8E68E','#B5A878'],['#E2C24E','#8F8560']]:[['#EC9A42','#A85A50'],['#F3B061','#B8685A'],['#DC7F35','#8E4A52']];
  layMesh(blob(p,kind==='lemon'?[r*.9,r*1.15,r*.9]:[r,r*.95,r],null,[.6,.5,.2],8,12),(q,n)=>n[1]>.25&&n[0]<-.1?C[1]:n[1]<-.45?C[2]:C[0],{w:.024,l:.055,cover:6,jit:.4,k,x:X,lift:.2});
  stroke(V.add(p,[-r*.34,r*.62,r*.55]),V.norm([-.4,.7,.6]),[1,.2,0],r*.55,r*.26,kind==='lemon'?'#FDF3C2':'#FBD59E',C[1][1],{k,x:X(),lift:.9,br:12});stroke(V.add(p,[0,r*.95,0]),[0,1,.2],[1,0,.3],r*.42,r*.30,'#8FA052','#48706A',{k,x:X(),lift:.9,br:13})}
const orangeTree=()=>tree(OT[0],OT[1],1.12,[1.12,.92,.98],[[0,.92,0,.48],[-.62,.52,.18,.46],[.60,.55,.12,.45],[.05,.42,.62,.50],[-.30,.30,.52,.40],[.52,.20,.55,.38],[.05,.55,-.55,.46],[-.72,.12,-.12,.36],[.80,.14,-.10,.35],[-.28,.98,-.25,.38],[.36,.90,.22,.38]],{lean:-.12,r:.105,hi:['#AFBE68','#BDC672'],mid:['#8BA452','#7E9A50'],lo:['#66884C','#5C7F4E'],leaves:1250,fruit:3,fr:.092,kind:'orange',bloom:5});
const lemonTree=()=>tree(LT[0],LT[1],.62,[.72,.62,.62],[[0,.85,0,.52],[-.55,.42,.15,.48],[.55,.45,.15,.48],[0,.25,.55,.50],[.1,.5,-.5,.45]],{lean:.06,r:.062,hi:['#C2C878','#B6C16C'],mid:['#98AC5A','#8AA355'],lo:['#6E8D52','#668650'],leaves:1500,fruit:3,fr:.064,kind:'lemon',bloom:4});
// ---------- 6. prickly pear, crate, jar ----------
function pear(){const B=[-1.95,-1.46];const g=surf(B[0],B[1])-.12;
  const pad=(o,up,yaw,h,w,dep)=>{const u=V.norm(up),f0=[Math.sin(yaw),0,Math.cos(yaw)],n=V.norm(V.sub(f0,V.mul(u,V.dot(f0,u)))),s=V.cross(u,n),c=V.add(o,V.mul(u,h*.92)),m=mesh(),NU=10,NV=18,pt=(i,j)=>{const a=i/NU*Math.PI,b=j/NV*TAU,y=-Math.cos(a),q=Math.sin(a)*(1+.18*y);return V.add(c,V.add(V.mul(u,y*h),V.add(V.mul(s,q*Math.cos(b)*w),V.mul(n,q*Math.sin(b)*.052))))},no=(i,j)=>{const a=i/NU*Math.PI,b=j/NV*TAU;return V.norm(V.add(V.mul(u,-Math.cos(a)/h),V.add(V.mul(s,Math.sin(a)*Math.cos(b)/w),V.mul(n,Math.sin(a)*Math.sin(b)/.052))))};
    for(let i=0;i<NU;i++)for(let j=0;j<NV;j++)quad(m,pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),no(i,j),no(i+1,j),no(i+1,j+1),no(i,j+1),u,[0,0,0],[0,0,0],[0,0,0],[0,0,0]);
    const tone=rr(-.2,.2);layMesh(m,(p,nn)=>{if(nn[1]>.80)return snowTint();const v=noise(p[0]*6,p[1]*6,p[2]*6)+tone;return v>.15?['#BCCB94','#6C97A0']:v<-.2?['#8AA56C','#446F7C']:['#A3B97E','#55828C']},{w:.034,l:.085,cover:5.5,jit:.35});
    for(let i=0;i<9;i++){const a=rr(0,6.28),r=Math.sqrt(rnd())*.75,p=V.add(c,V.add(V.mul(u,Math.sin(a)*r*h),V.add(V.mul(s,Math.cos(a)*r*w),V.mul(n,.055))));stroke(p,n,V.norm([gauss(),1,gauss()]),.022,.012,'#F1E6C6','#A9A8B4',{lift:.9,br:12})}
    const tip=V.add(c,V.mul(u,h));if(dep>0){const k=dep>1?2:1+(rnd()*2|0);for(let i=0;i<k;i++){const sd=k===1?gauss()*.4:i?1:-1,a=sd*rr(.45,.75),o2=V.add(c,V.add(V.mul(u,h*Math.cos(a*.9)*.86),V.mul(s,w*Math.sin(a)*.95)));pad(o2,V.add(V.mul(u,1),V.mul(s,a*1.0)),yaw+gauss()*.5,h*rr(.72,.88),w*rr(.76,.9),dep-1)}}
    else for(let i=0,k=2+(rnd()*3|0);i<k;i++){const a=(i-(k-1)/2)*.48,p=V.add(c,V.add(V.mul(u,h*Math.cos(a)*1.02),V.mul(s,w*Math.sin(a)*1.05))),d=V.norm(V.add(u,V.mul(s,a)));layMesh(blob(V.add(p,V.mul(d,.045)),[.034,.056,.034],null,d,6,9),()=>rnd()<.4?['#E8A85A','#9C5F5C']:['#D9694A','#8C4358'],{w:.020,l:.045,cover:5})}};
  pad([B[0],g,B[1]],[.05,1,0],.1,.27,.19,2);pad([B[0]-.36,g,B[1]+.05],[-.35,1,.05],.45,.22,.16,1);pad([B[0]+.36,g,B[1]+.08],[.45,1,.1],-.3,.21,.155,1)}
function crate(){const C=[-3.32,1.02],y0=surf(C[0],C[1])-.05,ax=V.norm([1,0,-.32]),az=[-ax[2],0,ax[0]],wd=(p,n)=>n[1]>.8&&noise(p[0]*7,p[2]*7)>.1?snowTint():noise(p[0]*4,p[1]*16,p[2]*4)>.05?['#D8BC90','#8781A6']:['#B9986F','#6A6488'];
  const at=(u,v,y)=>V.add([C[0],y0+y,C[1]],V.add(V.mul(ax,u),V.mul(az,v))),bd=(u,v,y,a,b,h)=>layMesh(block(at(u,v,y),V.mul(ax,a),[0,h,0],V.mul(az,b),.04),wd,{w:.028,l:.13,cover:5,jit:.1,br:()=>20+(rnd()*4|0)});
  for(const y of[.07,.18]){bd(0,.27,y,.40,.014,.042);bd(0,-.27,y,.40,.014,.042);bd(.40,0,y,.014,.27,.042);bd(-.40,0,y,.014,.27,.042)}for(const u of[-.38,.38])for(const v of[-.25,.25])bd(u,v,.14,.026,.026,.135);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)orb(at(-.28+i*.187+rr(-.02,.02),-.17+j*.17+rr(-.02,.02),.15+rr(0,.03)),.088,'orange',K.STATIC,()=>[0,0,0,0]);for(const[u,v]of[[-.10,-.05],[.12,.08],[.02,.16]])orb(at(u,v,.285),.088,'orange',K.STATIC,()=>[0,0,0,0])}
function windfall(){for(const[x,z,k]of[[3.35,.52,1],[3.02,.86,1],[3.62,.30,1],[2.30,-1.02,1],[-2.55,-2.35,0],[-3.75,-1.55,0]])orb([x,surf(x,z)+(k?.045:.03),z],k?.092:.064,k?'orange':'lemon',K.STATIC,()=>[0,0,0,0])}
function jar(){const J=[-3.70,.02],g=surf(J[0],J[1])-.06,rad=t=>.07+.165*Math.pow(Math.sin(Math.min(1,t*1.16)*Math.PI*.86+.18),.9)*(t<.88?1:1)-.06*sstep(.70,.86,t)+.045*sstep(.90,1,t);
  layMesh(tube(t=>[J[0],g+.60*t,J[1]],t=>rad(t),20,20),(p,n)=>{const t=(p[1]-g)/.6;if(n[1]>.72)return snowTint();const v=noise(p[0]*6,p[1]*14,p[2]*6);return Math.abs(t-.56)<.035?['#EBD9B4','#A79CB4']:v>.1?['#DDA077','#96677A']:['#C68560','#7C526E']},{w:.028,l:.09,cover:6,jit:.12});
  for(const s of[-1,1])layMesh(tube(t=>[J[0]+s*(.10+.115*Math.sin(t*Math.PI)),g+.56-.20*t,J[1]+.02],()=>.018,8,6),()=>['#D2946C','#8A5E74'],{w:.02,l:.06,cover:5});
  stroke([J[0],g+.605,J[1]],[0,1,0],[1,0,0],.15,.10,'#5A3E48','#3C304C',{lift:.6,br:12})}
// ---------- 7. dry stems and wild fennel along the edges ----------
function stem(x,z,h,lean,c,w){const g=surf(x,z)-.03,ph=x*1.3+z+rr(0,1.5),lz=rr(-.25,.25)*h,n=Math.max(2,Math.round(h/.15)),pt=t=>[x+lean*h*t*t,g+h*(t-.18*lean*lean*t*t),z+lz*t*t],id=plant([x,g,z],pt(1),h/1.2,1.2,ph,9.5/Math.sqrt(Math.max(.3,h)),1);
  for(let j=0;j<n;j++){const t=(j+.5)/n;stroke(pt(t),[0,0,1],V.norm(V.sub(pt(t+.05),pt(t-.05))),h/n*1.55,w*lerp(1.1,.6,t)*rr(.8,1.25),vary(c[0],10),vary(c[1],8),{k:K.STEM,lift:rr(.1,.5),x:[x,z,t*h/1.2,id],br:16+(rnd()*4|0)})}return{pt,id}}
function edges(){const D=[['#D8B97E','#8C86A6'],['#C3A06C','#77759A'],['#E2C993','#9A93B0']],G=[['#A3B162','#4F7A70'],['#8DA25A','#44706C'],['#B9BE74','#5E867A']];
  for(const[x,z,n,h,gr]of[[-4.1,.75,20,.42,0],[-3.9,1.95,24,.40,0],[-2.6,2.95,22,.36,1],[-.9,3.32,16,.30,0],[1.5,3.30,24,.38,1],[3.1,2.45,28,.46,0],[4.1,1.0,24,.50,1],[4.25,-.2,18,.42,0],[3.4,-1.9,26,.46,1],[1.6,-2.2,22,.40,0],[-3.9,-1.2,20,.44,1],[2.05,.25,10,.26,1]])for(let i=0;i<n;i++)stem(x+gauss()*.24,z+gauss()*.12,h*rr(.5,1.1),.2+gauss()*.35,pick(gr?G:D),.019);
  for(const[x,z,h]of[[3.72,1.72,1.15],[3.95,1.55,.92],[-4.15,-.35,.95],[3.55,1.95,.80]]){const s=stem(x,z,h,.12+gauss()*.12,['#B4BC74','#66877C'],.026),X=t=>[x,z,t*h/1.2,s.id];
    for(let i=0;i<46;i++){const t=rr(.15,.92),p=s.pt(t),a=rr(0,6.28),l=rr(.06,.17)*(1.15-t),d=V.norm([Math.cos(a),rr(.3,1),Math.sin(a)*.6]);stroke(V.add(p,V.mul(d,l*.5)),[0,.2,1],d,l,.010,vary('#A9B768',9),vary('#54807A',7),{k:K.STEM,lift:rr(.1,.6),x:X(t)})}
    const u0=s.pt(1);for(let i=0;i<15;i++){const a=i*2.4,r=.032*Math.sqrt(i),d=V.norm([Math.cos(a)*r*6,1,Math.sin(a)*r*6]);const e=V.add(u0,[Math.cos(a)*r,.07,Math.sin(a)*r]);stroke(V.mix(u0,e,.5),[0,0,1],d,.08,.008,'#A9B568','#5E8478',{k:K.STEM,lift:.2,x:X(1)});stroke(e,[0,.8,.6],[1,0,0],.034,.028,vary('#E9CB5C',8),vary('#9F9660',6),{k:K.STEM,lift:.7,x:X(1),br:12+(i&3)})}}}
// ---------- 8. the parts that move by themselves ----------
const part=(id,fn)=>{const a=ST.n;fn();for(let i=a;i<ST.n;i++)ST.f[i*FL+15]=id};
// wall lizard, nose to +x. 0 head, 1..3 body, 4..8 tail, 9..12 legs; every piece is drawn about its own joint
const LSEG=[.085,.085,.085,.085,.082,.085,.085,.08,.075];
function lizardBody(){const o={w:.017,l:.046,cover:6.5,jit:.14,lift:.12},sk=(p,n,k)=>{const v=noise(p[0]*50+k*9,p[2]*55);return n[1]<-.3?['#EDE7B8','#A3B4A8']:v>.36?['#637F48','#42625F']:n[1]>.30?[k>5?pick(['#A8B062','#9A9C5C']):pick(['#95BA60','#A8C86E','#84AC58']),k>5?'#6A7A70':'#4F7C72']:k===0?['#8DB4B0','#5E8A9C']:['#C4CE72','#7C9E8A']};
  const seg=(id,l,w0,w1)=>part(id,()=>layMesh(tube(t=>[-l*t+.014-.026*t,0,0],(t,a)=>lerp(w0,w1,t)*(1-.30*Math.cos(a)**2),4,10),(p,n)=>sk(p,n,id),o));
  part(0,()=>{layMesh(blob([.040,.006,0],[.066,.023,.036],d=>-.42*Math.pow(Math.max(0,d[0]),1.5)-.16*Math.max(0,-d[0]),[1,0,0],8,12),(p,n)=>sk(p,n,0),o);for(const s of[-1,1])stroke([.050,.022,s*.026],V.norm([.1,.7,s]),[1,0,0],.017,.015,'#2B2836','#25263C',{lift:.95,br:12});stroke([.090,.004,0],[.6,.7,0],[0,0,1],.020,.010,'#C9DB96','#7FA08E',{lift:.6,br:12})});
  seg(1,.085,.023,.033);seg(2,.085,.034,.037);seg(3,.085,.037,.026);seg(4,.082,.024,.019);seg(5,.085,.019,.014);seg(6,.085,.014,.010);seg(7,.08,.010,.006);seg(8,.075,.006,.003);
  // legs held out to the side: upper arm, forearm, long fingers
  for(const[id,s]of[[9,1],[10,-1],[11,1],[12,-1]])part(id,()=>{const f=id<11?1:-1,G=()=>vary('#93B05F',7),H=()=>vary('#4F7A70',6);for(let k=0;k<2;k++){stroke([f*.012,.006-k*.004,s*.052],[0,1,0],V.norm([f*.32,-.12,s]),.078,.022,G(),H(),{lift:.5+k*.1});stroke([f*.040,-.006,s*.088],[0,1,0],V.norm([f*.9,-.22,s*.45]),.056,.015,G(),H(),{lift:.55+k*.1})}for(let k=-1;k<2;k++)stroke([f*.072,-.014,s*(.102+k*.011)],[0,1,0],V.norm([f,-.05,s*(.35+k*.55)]),.038,.007,'#A3A05E','#5F7470',{lift:.7})})}
// brimstone-coloured butterfly, nose to +x: 0 body, 1 left wing, 2 right wing
function flutter(){part(0,()=>{for(let k=0;k<3;k++)stroke([.012-k*.022,.0,0],[0,1,.2],[1,0,0],.040,.014-.002*k,'#6E5A50','#4A4360',{lift:.6+k*.05,br:12});for(const s of[-1,1])stroke([.046,.012,s*.010],[0,1,0],V.norm([1,.4,s*.45]),.036,.004,'#6E5A50','#4A4360',{lift:.7})});
  for(const[id,s]of[[1,1],[2,-1]])part(id,()=>{const f=(x,z,dx,dz,l,w,c)=>stroke([x,0,s*z],[0,1,0],V.norm([dx,0,s*dz]),l,w,vary(c[0],5),vary(c[1],5),{lift:.3+rnd()*.3,br:12+(rnd()*4|0)});const Y=['#F3DD7C','#B3A878'],O=['#F0B25A','#B08466'],W=['#FBF0B4','#C2BC98'];
    f(.022,.050,.55,1,.105,.052,Y);f(.034,.066,.8,1,.090,.044,W);f(.040,.058,.7,1,.050,.030,O);f(.008,.062,.15,1,.095,.050,Y);f(-.018,.040,-.55,1,.085,.056,W);f(-.030,.046,-.9,1,.070,.046,Y);f(.050,.092,.3,1,.030,.014,['#8E7A58','#5E5A74']);f(-.036,.066,-.6,1,.026,.012,['#C59A54','#7E7078'])})}
// a billow of the plume, one unit across, in two tempers: pale breath, and ash
const billow=c=>layMesh(blob([0,0,0],[1,.86,.92],d=>.30*noise(d[0]*2.2+4,d[1]*2.2,d[2]*2.2)+.12*noise(d[0]*5,d[1]*5,d[2]*5),[.6,.5,.1],7,11),(p,n)=>n[1]>.1&&noise(p[0]*2,p[1]*2,p[2]*2)>-.1?c[0]:c[1],{w:.40,l:.80,cover:3.4,jit:.8,lift:.3});
let PRINTS,ROBIN=1,ORANGE,LEMON,LIZ,MOTH,PALE,DARK,BLOOMS=[];
const packParts=()=>({O:[ORANGE.f,ORANGE.n],L:[LEMON.f,LEMON.n],Z:[LIZ.f,LIZ.n],M:[MOTH.f,MOTH.n],A:[PALE.f,PALE.n],D:[DARK.f,DARK.n],B:BLOOMS}),takeParts=m=>{ORANGE=asBuf(...m.O);LEMON=asBuf(...m.L);LIZ=asBuf(...m.Z);MOTH=asBuf(...m.M);PALE=asBuf(...m.A);DARK=asBuf(...m.D);BLOOMS=m.B;PRINTS={n:0,f:new Float32Array(0)}};
const STEPS=[()=>{seed(20270214);mantle(0)},()=>mantle(1),()=>{meadow(0);mantle(2)},()=>mantle(3),etna,wall,()=>{FRUITS=[];lemonTree();orangeTree()},()=>{pear();crate();jar();windfall()},edges,()=>{seed(99);meadow(1)},()=>{seed(101);meadow(2)},
  ()=>{seed(77);ORANGE=record(()=>orb([0,0,0],.092,'orange',K.DYN,()=>[0,0,0,0]));LEMON=record(()=>orb([0,0,0],.064,'lemon',K.DYN,()=>[0,0,0,0]));LIZ=record(lizardBody);MOTH=record(flutter);PALE=record(()=>billow([['#F6EDE2','#B9B6D2'],['#E9DFD8','#A9A6C8']]));DARK=record(()=>billow([['#B5A49E','#6E6888'],['#9C8B8A','#5C567A']]));PRINTS=new Buf(1);seed(5)}];
