// ================= the place: a tide pool in the black lava at Aci Trezza, with the Cyclops' stacks behind =================
const SUN=V.norm([-.66,.62,.30]);
const EYE=[.15,15.2,14.7], AIM=[-.02,.70,-.42];
const BOX={x0:-4.6,z0:-3.7,x1:4.9,z1:3.6,nx:240,nz:186};
const LOWLAND=9, FRAME=[1.52,-.02], SEA=.10;
const SNOWS=false,WATERY=(x,z,h)=>seaSD(x,z)<-.05||clearSD(x,z)<-.05&&h>.05;                  // what falls from a cloud here, and where it meets water
LOOSE.crumb=.030;LOOSE.level=1.1;
const P={rockL:['#A2918E','#8D7F83','#B29F94','#7F737B'],rockS:['#4E4969','#454163','#595372','#434B68'],wetL:['#7A6F76','#6C6470','#8A7C7C'],wetS:['#3D3B5C','#363656','#47456A'],
  weedL:['#8C9A5C','#7A8C58','#A0A565'],weedS:['#3F5F62','#37565E'],sandL:['#DCC8A2','#CDB792','#E6D6B4'],sandS:['#8C86A0','#7F7C98']};
const snowTint=()=>[pick(['#EFF7F1','#DDEEEA','#B9DCD8','#F9FAF4']),pick(['#9FC2D3','#86B3C8','#B2CADC'])];     // drops and foam
// ---------- ground plan ----------
function isleSD(x,z){const u=x/4.95,v=(z-.05)/4.05,r=Math.hypot(u,v),a=Math.atan2(v,u);return (r-(1+.045*Math.sin(2*a+1.9)+.04*Math.sin(3*a+.4)+.03*Math.sin(5*a+2)+.018*Math.sin(9*a+1)))*4.2}
const CC=[-.35,1.10];
const seg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
function clearSD(x,z){const u=(x-CC[0])/2.95,v=(z-CC[1])/1.72,r=Math.hypot(u,v),a=Math.atan2(v,u);const p=(r-(1+.09*Math.sin(2*a+.6)+.08*Math.sin(3*a+2)+.05*Math.sin(5*a)+.03*Math.sin(8*a+1)))*1.8;return Math.min(p,seg(x,z,[1.9,.55],[4.4,-1.0])-.44+.10*noise(x*2,z*2))}
const seaSD=(x,z)=>.83*(z+1.42)-.55*(x-1.0)+.42*noise(x*.9,z*.9,5)+.16*noise(x*2.6,z*2.6);
// lava cooled into columns: each has its own height, and a dark joint all round
const H2=(i,j,k)=>{const s=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
function column(x,z,s=.43){const X=x/s,Z=z/s,I=Math.floor(X),J=Math.floor(Z);let a=9,b=9,id=0;for(let i=I-1;i<=I+1;i++)for(let j=J-1;j<=J+1;j++){const d=Math.hypot(i+.5+(H2(i,j,1)-.5)*.8-X,j+.5+(H2(i,j,2)-.5)*.8-Z);if(d<a){b=a;a=d;id=H2(i,j,3)*2-1}else if(d<b)b=d}return[id,b-a]}
function land(x,z){const p=clearSD(x,z),c=column(x,z);let y=.33+.10*c[0]+.10*noise(x*.6,z*.7)+.20*sstep(.3,1.8,p)+.16*sstep(-1.5,-3.6,x)*sstep(1.6,-1,z);
  y=lerp(-.075+.012*noise(x*3,z*3),y,sstep(-.10,.16,p+.10*noise(x*2.5,z*2.5)));return lerp(y,SEA-.17,sstep(.10,-.14,seaSD(x,z)))}
const edge=(x,z)=>.62*sstep(-.62,.30,isleSD(x,z)+.09*noise(x*1.3+2,z*1.5))**2;
const ground=(x,z)=>land(x,z)-edge(x,z), baseSnow=(x,z)=>clamp(SEA-land(x,z),0,.20), surf=(x,z)=>ground(x,z)+baseSnow(x,z);
const CAN=(x,z)=>sstep(.04,-.12,clearSD(x,z));
const SW=[4.6,-2.3],SD=[-.86,.51],FRONT=(x,z)=>clamp(.66*((x-SW[0])*SD[0]+(z-SW[1])*SD[1])+.35*noise(x*1.1,z*1.4,3)+.15*noise(x*3,z*3,9),0,6.3);
// ---------- 1. the sea, and what is left of it in the pool ----------
const deepK=(x,z)=>clamp(.04+.62*sstep(-.05,-1.15,Math.min(seaSD(x,z)*.8,clearSD(x,z)*1.25))+.20*noise(x*.42+1,z*.6,4)+.10*noise(x*1.5,z*2.1,4));
function water(part){const L0=['#A9D4C6','#7DBDBE','#4F9DB0'],S0=['#5E9FAE','#3F839B','#2E6A8B'],mix3=(a,t)=>t<.5?mixc(a[0],a[1],t*2):mixc(a[1],a[2],t*2-1);
  if(part===0){const n=150,a=i=>-5.4+10.8*i/n,b=j=>-4.6+9.4*j/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const cx=a(i+.5),cz=b(j+.5);if(isleSD(cx,cz)+.16*fbm(a(i)*2.3,b(j)*2.3)>-.42||baseSnow(cx,cz)<.004)continue;for(const[u,v]of[[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]]){const x=a(u),z=b(v),g=ground(x,z),k=deepK(x,z);under([x,g,z],[0,1,0],mix3(L0,k),mix3(S0,k),{k:K.SNOW,x:[g,0,1,0]})}}}
  const lay=(N,L,W,lift)=>{N*=Q;for(let i=0;i<N;i++){const x=rr(-5.5,5.5),z=rr(-4.7,4.8),h=baseSnow(x,z);if(h<.012)continue;const e=isleSD(x,z),ed=e+.20*fbm(x*2.3,z*2.3);if(ed>-.02)continue;if(ed>-.35&&rnd()<sstep(-.42,.05,ed)*.72)continue;
      const g=ground(x,z),q=rr(.65,1.35),k=clamp(deepK(x,z)+gauss()*.11);let ang=-.30+.5*noise(x*.5+2,z*.7)+gauss()*.20,c=[mix3(L0,k),mix3(S0,k)];const sp=rnd(),shore=sstep(.10,.03,h);
      if(sp<.05)c=['#EAF5EC','#7FB6C2'];else if(sp<.11)c=['#C4E2CF','#5A9BB0'];if(shore>rnd())c=[pick(['#F6F8F0','#DCEDE6']),'#A5C3D4'];
      const ew=sstep(-.7,-.05,ed);if(ew>.2){const o=V.norm([x/4.9,0,z/3.9]);ang=Math.atan2(o[0],-o[2])+gauss()*.35;if(W<.05&&ew>.75)continue;if(ew>.45&&rnd()<.45)c=[pick(['#5FA9B6','#8CC8C6','#F3F7EF']),pick(['#2F6C8E','#3D7F9C'])]}
      const drE=ew>.35&&rnd()<.75;
      stroke([x,g,z],[0,1,0],[Math.cos(ang),0,Math.sin(ang)],L*q*rr(.8,1.3)*(drE?1+ew*.25:1),W*q*(1+ew*.7),vary(c[0],5,3),vary(c[1],6,4),{k:K.SNOW,lift:lift*rr(.3,1.3),x:[g,0,1,0],br:drE?8+(rnd()*4|0):undefined})}};
  if(part===0)lay(26000,.46,.105,.12);if(part===1)lay(30000,.26,.055,.28);if(part===2)lay(24000,.14,.026,.42)}
// ---------- 2. the rock ----------
function rock(part){const col=(x,z,y,big)=>{const c=column(x,z),l=land(x,z)-SEA,v=.5+.45*c[0]+.30*noise(x*1.4,z*1.7,2)+gauss()*.14;if(c[1]<.085&&rnd()<.80)return['#5C5263','#322F4E'];
      if(l<.10&&l>-.10&&rnd()<.55)return[pick(P.weedL),pick(P.weedS)];if(l<.16)return[pick(P.wetL),pick(P.wetS)];if(noise(x*1.6,z*1.8,14)>.44&&rnd()<.42)return[pick(['#C2AE78','#CDBE90','#ADA070']),pick(['#706F90','#697484'])];
      return[mixc('#6E636E','#B7A096',clamp(v)),mixc('#3B375A','#605A7B',clamp(v))]};
  if(part===0){const n=168,a=i=>-5.4+10.8*i/n,b=j=>-4.6+9.4*j/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=a(i+.5),z=b(j+.5);if(isleSD(x,z)+.16*fbm(a(i)*2.3,b(j)*2.3)>-.42||seaSD(x,z)<-.25)continue;for(const[u,v]of[[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]]){const x=a(u),z=b(v);under([x,ground(x,z),z],gNormal(ground,x,z),'#887B80','#4A4666',{k:K.STATIC})}}}
  const lay=(N,L,W,lift)=>{N*=Q;for(let i=0;i<N;i++){const x=rr(-5.5,5.5),z=rr(-4.7,4.8);if(seaSD(x,z)<-.12||clearSD(x,z)<-.02)continue;const e=isleSD(x,z),ed=e+.20*fbm(x*2.3,z*2.3);if(ed>-.02)continue;if(ed>-.35&&rnd()<sstep(-.42,.05,ed)*.72)continue;
      const g=ground(x,z),n=gNormal(ground,x,z,.045),q=rr(.65,1.35),ew=sstep(-.7,-.05,ed);let c=col(x,z,g),t;const co=column(x,z);const a=co[0]*3.1+gauss()*.35;t=[Math.cos(a),0,Math.sin(a)];if(n[1]<.75)t=V.norm(V.cross([0,1,0],n));t=V.norm(V.sub(t,V.mul(n,V.dot(t,n))));
      if(ew>.2){const o=V.norm([x/4.9,0,z/3.9]);t=V.norm(V.add(t,V.mul(o,.5)));if(W<.05&&ew>.75)continue;if(ew>.45&&rnd()<.4)c=rnd()<.6?[pick(P.wetL),pick(P.wetS)]:[pick(P.weedL),pick(P.weedS)]}
      const drE=ew>.35&&rnd()<.75;
      stroke([x,g,z],n,t,L*q*rr(.8,1.3)*(drE?1+ew*.25:1),W*q*(1+ew*.7),vary(c[0],7,3),vary(c[1],6,5),{k:K.STATIC,lift:lift*rr(.3,1.3),br:drE?8+(rnd()*4|0):undefined})}};
  if(part===0)lay(30000,.26,.080,.10);if(part===1)lay(38000,.15,.042,.24);if(part===2)lay(26000,.085,.024,.38)}
// ---------- 3. what lives under the water ----------
const STONES=[[-2.35,.92,.27,.30],[-.62,.12,.30,.34],[1.30,.55,.24,.27],[.72,2.05,.27,.28],[-1.50,2.18,.22,.24]];
function floor(){const n=70,a=i=>-3.7+7.4*i/n,b=j=>-1.0+4.2*j/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(clearSD(a(i+.5),b(j+.5))>.3)continue;for(const[u,v]of[[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]]){const x=a(u),z=b(v);under([x,ground(x,z)-.004,z],gNormal(ground,x,z),'#C9B693','#7C7A98',{k:K.STATIC})}}
  for(let i=0;i<30000;i++){const x=rr(-3.7,4.2),z=rr(-1.2,3.2),s=clearSD(x,z);if(s>.12)continue;const v=fbm(x*1.2+3,z*1.4,2)-.5*sstep(-.5,.05,s),an=.2+noise(x*.8,z*.8)*1.6+gauss()*.5,q=rr(.6,1.4),w=noise(x*1.7,z*1.9,22);
    const rim=sstep(-.55,-.10,s+.18*w),ns=Math.min(...STONES.map(q=>Math.hypot(x-q[0],z-q[1])-q[2]));const c=rim>rnd()+.12?(noise(x*1.1,z*1.3,51)>-.05?[pick(['#C99C9A','#BE8C92','#D6B0A8','#A99290']),pick(['#77648A','#806E92'])]:[pick(P.weedL),pick(P.weedS)]):ns<.22+.15*w&&rnd()<.8?[pick(['#8A9468','#7C8A66','#9A9A74']),pick(['#4C6070','#465A6C'])]:v>-.22?[pick(P.sandL),pick(P.sandS)]:[pick(['#9A8A86','#877A7E','#AE9C8E']),pick(['#54506F','#5E5876'])];
    stroke([x,ground(x,z),z],gNormal(ground,x,z),[Math.cos(an),0,Math.sin(an)],(i<9000?.22:.11)*q,(i<9000?.07:.036)*q,vary(c[0],7),vary(c[1],6),{k:K.STATIC,lift:(i<9000?.08:.2)*rr(.4,1.2)})}
  for(let i=0;i<150;i++){const x=rr(-3.4,2.9),z=rr(-.8,2.9);if(clearSD(x,z)>-.05)continue;const r=rr(.018,.045),C=pick([['#E9E0CE','#9C99B2'],['#B7A79A','#6C6788'],['#8F8488','#4D4A6A'],['#D9A79A','#8C6C8C'],['#A8B79A','#5F7C8C']]);layMesh(blob([x,ground(x,z)+r*.4,z],[r*1.2,r*.7,r],null,[1,0,.3],5,8),()=>C,{w:.022,l:.040,cover:3.5})}
  for(const[x,z,r,h]of STONES)layMesh(blob([x,ground(x,z)-.02,z],[r,h,r*.86],d=>.16*noise(d[0]*3+x*7,d[1]*3,d[2]*3)-.10*Math.abs(noise(d[0]*6,d[1]*6+x,d[2]*6)),[.6,-.5,.3],11,17),(p,n)=>{const v=noise(p[0]*6,p[1]*8,p[2]*6);return p[1]<SEA+.03&&v>-.1?[pick(P.weedL),pick(P.weedS)]:v>.15?['#B5A298','#66607F']:[pick(P.wetL),pick(P.wetS)]},{w:.036,l:.085,cover:5,jit:.35})}
function creatures(){
  // urchins: a dark ball, and spines that never stop feeling about
  for(const[x,z,r,v]of[[-1.62,.70,.085,0],[-1.40,.52,.070,1],[-1.75,.42,.075,0],[.30,.98,.085,1],[.52,1.16,.070,0],[2.05,1.25,.080,0],[1.86,1.45,.066,1],[-.62,2.42,.080,0],[-2.72,1.72,.075,1],[.15,.10,.070,0]]){const y=ground(x,z)+r*.55,C=v?[['#8E5A86','#4B3262'],['#A8709A','#5D4176']]:[['#54465F','#2A2744'],['#6C5872','#37315A']];
    layMesh(blob([x,y,z],[r,r*.72,r],null,[0,1,0],6,10),()=>C[0],{w:.024,l:.05,cover:4});const N=74;for(let i=0;i<N;i++){const h=1-(i+.5)/N*1.15,s=Math.sqrt(Math.max(0,1-h*h)),a=i*2.4,d=V.norm([Math.cos(a)*s,h+.12,Math.sin(a)*s]),l=r*rr(.95,1.35),p=V.add([x,y,z],V.mul(d,r*.8+l*.5)),n=V.norm(V.cross(d,V.cross(V.norm(V.sub(EYE,p)),d)));stroke(p,n,d,l,.0095,vary(C[1][0],9),vary(C[1][1],7),{k:K.BLOOM,lift:.3+.4*rnd(),x:[.02,0,.055,a],br:rnd()*8|0})}}
  // starfish
  for(const[x,z,r,a0,c]of[[-.10,1.62,.20,.3,0],[-2.12,1.62,.16,1.1,1],[1.42,1.62,.15,.7,0],[-.98,.88,.13,.2,1]]){const C=c?[['#E3A063','#9A5F6A'],['#F0BC84','#B07A78']]:[['#D8694E','#8A3F58'],['#E88C68','#A25468']],y=ground(x,z)+.03;for(let k=0;k<5;k++){const a=a0+k*1.2566,bend=.25*Math.sin(k*2.1+a0);for(let j=0;j<7;j++){const t=(j+.6)/7,A=a+bend*t*t,p=[x+Math.cos(A)*r*t,y+.012*(1-t),z+Math.sin(A)*r*t],w=r*.40*(1-t*.72);stroke(p,[0,1,0],[Math.cos(A),0,Math.sin(A)],r*.30,w,vary(C[0][0],6),vary(C[0][1],6),{lift:.25+.05*j,br:12+(j&3)});stroke(p,[0,1,0],[Math.cos(A),0,Math.sin(A)],r*.12,w*.26,vary(C[1][0],5),C[1][1],{lift:.8,br:12})}}stroke([x,y+.014,z],[0,1,0],[1,0,0],r*.42,r*.38,C[1][0],C[1][1],{lift:.7,br:13})}
  // beadlet anemones, "sea tomatoes"
  for(const[x,z,r]of[[-2.02,.98,.075],[-2.20,1.26,.060],[-.28,.40,.075],[.98,.86,.062],[1.02,2.20,.070],[-1.20,1.98,.062],[-.95,.36,.055]]){const y=ground(x,z);layMesh(blob([x,y+r*.4,z],[r,r*.8,r],null,[0,1,0],6,10),(p,n)=>n[1]>.5?['#D65A52','#7E3054']:['#B8444A','#64294E'],{w:.026,l:.05,cover:5});for(let i=0;i<34;i++){const a=i*2.4,q=.45+.55*(i%3)/2,d=V.norm([Math.cos(a)*q,.75,Math.sin(a)*q]),p=V.add([x,y+r*.95,z],V.mul(d,r*.72));stroke(p,V.norm([-.2,.5,.8]),d,r*1.05,.017,vary('#EE8E7C',8),vary('#9C4466',7),{k:K.BLOOM,lift:.4+.4*rnd(),x:[.22,0,.10,a*.3+x],br:rnd()*8|0})}}
  // sea lettuce and a brown fringe, laid flat by the water and lifting when it goes
  for(let i=0;i<2600*Math.max(.6,Q);i++){const x=rr(-3.5,3.2),z=rr(-.9,3),s=clearSD(x,z);const nst=Math.min(...STONES.map(q=>Math.hypot(x-q[0],z-q[1])-q[2]));if(s>-.02||(nst>.20&&s<-.34)||noise(x*1.7,z*1.8,8)<-.05)continue;const g=ground(x,z),h=rr(.05,.13),a=rr(-.6,.6),gr=noise(x*1.2,z*1.2,33)>-.1,c=gr?[pick(['#A6BC62','#8FAE5C','#BECB7C']),pick(['#4A7C74','#3D6C6C'])]:[pick(['#A9855A','#8F7050']),pick(['#5C4A64','#4E4260'])];stroke([x,g+h*.5,z],[0,.4,.9],V.norm([a,1,0]),h*1.1,gr?.044:.022,vary(c[0],8),vary(c[1],6),{k:K.BLADE,lift:rr(.1,.5),x:[rr(.1,.4),0,h*.5,x*2+rr(0,2)],br:gr?12+(i&3):16+(i&3)})}
  // limpets
  for(let i=0;i<60;i++){const s=STONES[i%5],a=rr(0,6.28),x=s[0]+Math.cos(a)*s[2]*rr(1,1.5),z=s[1]+Math.sin(a)*s[2]*rr(1,1.5);if(clearSD(x,z)>-.05)continue;stroke([x,ground(x,z)+.02,z],[0,1,.3],[1,0,rr(-1,1)],.045,.038,vary('#E4D3B4',8),vary('#8D84A0',6),{lift:.6,br:12+(i&3)})}}
// ---------- 4. the stacks ----------
const STACK=[[-1.02,-2.82,.98,2.65],[.84,-3.02,.56,1.72],[1.84,-2.66,.36,.86],[2.82,-2.5,.24,.42]];
const LEAN=i=>[.16,-.12,.10,0][i];
const stackTop=i=>{const[x,z,r,h]=STACK[i];return[x+LEAN(i)*r,SEA+h+.02,z+.02]};
function stacks(){STACK.forEach(([X,Z,R0,Hh],q)=>{const rad=(t,a)=>{const k=Math.floor((a+q)*R0*9/1.0),top=.70+.30*H2(k,3,q)-.10*Math.sin(a+q),st=.15*(H2(k,Math.floor(t*4+H2(k,1,q)*3),q)-.5);return R0*((1-.46*t)*Math.pow(clamp((1.02-t)/(1.02-Math.min(.97,top)+.10)),.55)+.14*Math.exp(-t*8))*(1+.13*Math.sin(2*a+q)+.08*Math.sin(3*a+q*2)+st)};
    layMesh(tube(t=>[X+LEAN(q)*R0*t,SEA-.12+(Hh+.12)*t,Z],rad,30,46),(p,n)=>{const t=(p[1]-SEA)/Hh,a=Math.atan2(p[2]-Z,p[0]-X),v=noise(p[0]*4,p[1]*2.2,p[2]*4);if(p[1]<SEA+.10)return v>0?['#5F6455','#33405A']:['#574F5E','#302E4C'];if(t>.80&&n[1]>.35&&v>-.25)return[pick(['#A3A864','#8E9C5E','#B8B373']),pick(['#5A7478','#4E6C72'])];
      return v>.12?['#BFA895','#6C6686']:v<-.2?['#83767C','#474264']:t<.35?['#B9A184','#665F7E']:['#A3928C','#58526F']},{w:.040,l:.21,cover:5.5,jit:.07});
    // the joints between the columns, drawn as long broken lines
    const P=(t,a)=>{const r=rad(t,a);return[X+LEAN(q)*R0*t+Math.cos(a)*r,SEA-.12+(Hh+.12)*t,Z+Math.sin(a)*r]};const NC=Math.round(TAU*R0*7);for(let k=0;k<NC;k++){let a=(k+rr(-.2,.2))/NC*TAU,t=rr(.02,.12);while(t<.80){const d=rr(.07,.17);if(rnd()<.80){const A=P(t,a),B=P(t+d,a),n=[Math.cos(a),.15,Math.sin(a)];stroke(V.mul(V.add(A,B),.5),n,V.norm(V.sub(B,A)),V.len(V.sub(B,A))*1.1,.016*rr(.7,1.5)*Math.sqrt(R0),vary('#645868',6),vary('#37325A',5),{lift:rr(.45,.7),br:rnd()*8|0})}t+=d*.92}}
    // a white collar where the swell works at the foot
    for(let i=0;i<120*R0/.8;i++){const a=rr(0,6.28),r=R0*rr(1.08,1.38),x=X+Math.cos(a)*r,z=Z+Math.sin(a)*r;if(isleSD(x,z)>-.4||baseSnow(x,z)<.05)continue;stroke([x,ground(x,z),z],[0,1,0],[-Math.sin(a),0,Math.cos(a)],rr(.08,.2),rr(.022,.045),vary('#F7F8F1',4),vary('#A9C6D6',5),{k:K.SNOW,lift:rr(.5,1),x:[ground(x,z),0,1,0]})}})}
// ---------- 5. the boat, the pot, the plants of the rock ----------
const boat=()=>boatAt([-3.10,-.62],-.20,ground(-3.10,-.62)+.16,1,[['#EFE6D0','#9E9BB8'],['#E3B954','#96805E'],['#C9533F','#7E3B55'],['#4F8FB4','#345C87'],['#C75A48','#743A55']]);
function pot(){const C=[-3.62,1.42],g=ground(C[0],C[1]);for(let i=0;i<9;i++){const t=i/8,r=.23*Math.sin(.5+t*2.0),y=g+.04+t*.36;layMesh(tube(u=>[C[0]+Math.cos(u*TAU+.5)*r,y,C[1]+Math.sin(u*TAU+.5)*r],()=>.011,26,5),()=>pick([['#D8BA86','#8A7C98'],['#C4A06C','#75698A']]),{w:.016,l:.07,cover:4})}
  for(let i=0;i<16;i++){const a=i/16*TAU;layMesh(tube(t=>{const r=.235*Math.sin(.5+t*2.0);return[C[0]+Math.cos(a)*r,g+.03+t*.38,C[1]+Math.sin(a)*r]},()=>.008,8,5),()=>['#BE9A68','#6C6084'],{w:.013,l:.08,cover:4})}
  // a net put out to dry, with its corks
  for(let i=0;i<460;i++){const u=rnd(),v=rnd(),x=3.05+u*1.0+.18*Math.sin(v*5),z=1.35+v*.95+.15*Math.sin(u*6);if(isleSD(x,z)>-.5)continue;const d=i&1?[.8,.0,.6]:[.7,0,-.7];stroke([x,ground(x,z)+.03+.05*Math.abs(noise(x*4,z*4)),z],gNormal(ground,x,z,.12),V.norm(d),.10,.0085,vary('#C9977A',7),vary('#7E6480',6),{lift:rr(.3,.8)})}
  for(let i=0;i<11;i++){const u=i/10,x=3.0+u*1.02,z=1.32+.22*Math.sin(u*5)+.05,y=ground(x,z)+.06;layMesh(blob([x,y,z],[.045,.036,.036],null,[1,0,0],6,9),()=>['#EBCB92','#94829A'],{w:.024,l:.045,cover:4})}}
function plants(){const G=[['#A9B86C','#527F78'],['#94AA62','#467470'],['#BCC384','#628C84']],D=[['#D8C08C','#8C86A6'],['#C4A874','#77759A']];
  for(const[x,z,n,h,k]of[[-4.0,.35,20,.32,0],[-3.95,2.25,20,.30,0],[-2.7,-1.75,24,.36,1],[-3.6,-1.75,22,.40,0],[2.3,3.05,20,.30,1],[-1.7,3.45,16,.26,0],[4.15,1.55,16,.34,1],[2.75,1.95,14,.26,0],[-2.05,-.98,14,.26,0]])for(let i=0;i<n;i++){const X=x+gauss()*.22,Z=z+gauss()*.12;if(baseSnow(X,Z)>.01||isleSD(X,Z)>-.35)continue;const s=stem(X,Z,h*rr(.5,1.1),.15+gauss()*.4,pick(k&&rnd()<.6?D:G),.020);
      // sea lavender above, samphire below
      const fl=rnd()<.55;for(let j=0;j<(fl?7:4);j++){const t=fl?rr(.6,1.05):rr(.3,1),p=s.pt(t),d=V.norm([gauss(),rr(.4,1),gauss()*.5]);stroke(V.add(p,V.mul(d,.03)),[0,.5,.9],d,fl?.030:.075,fl?.024:.016,vary(fl?pick(['#A78CC4','#BBA2D2','#9280B8']):pick(G)[0],8),vary(fl?'#6A5E96':'#4C7A76',7),{k:K.STEM,lift:.5+.4*rnd(),x:[s.x,s.z,t*s.h/1.2,s.id],br:fl?12+(j&3):16+(j&3)})}}}
// ---------- 6. the parts that move by themselves ----------
// a crab, facing +z, walking along x. 0 shell, 1..8 legs (odd = +x side), 9 and 10 claws
function crabBody(){const A=()=>vary(pick(['#C4684A','#B95B44','#D07E58']),7),B=()=>vary('#6E3E58',6);
  part(0,()=>{layMesh(blob([0,.055,0],[.105,.044,.078],d=>.10*Math.max(0,d[2])-.06*noise(d[0]*4,d[1]*4,d[2]*4),[1,0,0],8,14),(p,n)=>n[1]>.55?(noise(p[0]*40,p[2]*40)>.15?['#D88C62','#8A5468']:['#C36A4C','#74425C']):n[1]<-.2?['#EBCFA6','#9A8AA0']:['#A9533F','#5F3652'],{w:.022,l:.05,cover:6});for(const s of[-1,1]){stroke([s*.034,.092,.070],[0,.3,1],[0,1,0],.034,.011,A(),B(),{lift:.7});stroke([s*.034,.110,.074],[0,.4,1],[1,0,0],.020,.019,'#2B2836','#25263C',{lift:.95,br:12})}});
  for(let k=0;k<4;k++)for(const s of[1,-1])part(1+k*2+(s<0?1:0),()=>{const z=.040-k*.030,o=(1.5-k)*.32;stroke([s*.128,.070,z+o*.03],[0,1,.3],V.norm([s,.30,o]),.085,.017,A(),B(),{lift:.4});stroke([s*.186,.052,z+o*.075],[0,.8,.6],V.norm([s*.75,-1,o*.6]),.090,.012,A(),B(),{lift:.45})});
  for(const s of[1,-1])part(s>0?9:10,()=>{stroke([s*.105,.060,.080],[0,1,.2],V.norm([s*.6,.1,1]),.085,.026,A(),B(),{lift:.5});stroke([s*.100,.066,.140],[0,1,.2],V.norm([-s*.7,.0,1]),.085,.040,A(),B(),{lift:.6,br:12});stroke([s*.070,.070,.178],[0,1,.2],V.norm([-s*.5,0,1]),.045,.014,'#F0D3AC','#8A7896',{lift:.75})})}
// a hermit crab: 0 shell, 1 the animal
function hermitBody(){part(0,()=>{for(let k=0;k<4;k++){const r=.075*Math.pow(.66,k),x=-.02-.062*k*(1-.09*k),y=.075+.022*k;layMesh(blob([x,y,0],[r*.85,r,r],null,[0,.3,1],7,11),(p,n)=>Math.sin(p[0]*150+p[2]*40)>.35?['#A9745A','#6A4A68']:n[1]>.2?['#EAD2AC','#9A8AA2']:['#D6B48C','#7F7090'],{w:.020,l:.046,cover:6})}});
  part(1,()=>{const A=()=>vary('#D27A52',8),B=()=>vary('#84485C',6);for(const s of[-1,1]){stroke([.075,.050,s*.028],[0,1,0],V.norm([1,.1,s*.4]),.085,.030,A(),B(),{lift:.4,br:12});stroke([.115,.036,s*.050],[0,1,0],V.norm([1,-.5,s*.2]),.060,.022,A(),B(),{lift:.5});stroke([.060,.036,s*.066],[0,1,0],V.norm([.6,-.5,s]),.080,.012,A(),B(),{lift:.5});stroke([.070,.095,s*.016],[0,.4,.9],V.norm([.8,.7,s*.2]),.050,.007,A(),B(),{lift:.6});stroke([.088,.112,s*.021],[0,.5,.9],[1,0,0],.013,.013,'#2B2836','#25263C',{lift:.95,br:12})}})}
// a gull, beak to +x. 0 body, 1 and 2 wings, 3 head, 4 legs
function gullBody(){const W=['#FCFAF2','#B4BCDA'],G=['#C3C8D2','#7C83A6'];part(0,()=>{layMesh(blob([0,.12,0],[.165,.070,.072],d=>.10*Math.max(0,d[0])-.16*Math.max(0,-d[0]),[1,0,0],9,14),(p,n)=>n[1]>.35&&p[0]<.05?G:W,{w:.026,l:.07,cover:6});for(let k=-1;k<2;k++)stroke([-.19,.125,k*.018],[0,1,0],V.norm([-1,.05,k*.25]),.11,.028,...W,{lift:.4});for(const s of[-1,1])for(let k=0;k<3;k++)stroke([-.045-k*.045,.150-k*.006,s*(.052-k*.008)],V.norm([0,.8,s]),V.norm([-1,-.05,-s*.12]),.15,.030,...(k===2?['#5E5A70','#3A3858']:G),{lift:.5+k*.1})});
  part(3,()=>{layMesh(blob([.155,.190,0],[.050,.046,.043],null,[1,0,0],7,11),()=>W,{w:.024,l:.045,cover:6});layMesh(blob([.120,.155,0],[.050,.055,.045],null,[.4,1,0],6,10),()=>W,{w:.024,l:.05,cover:4});layMesh(blob([.208,.184,0],[.034,.0075,.007],null,[1,0,0],5,8),p=>p[0]>.226?['#D8664A','#8E4A58']:['#F0BE50','#B08A5C'],{w:.010,l:.030,cover:7});for(const s of[-1,1])stroke([.182,.200,s*.033],V.norm([.25,.3,s]),[1,0,0],.013,.012,'#2B2836','#25263C',{lift:.25,br:12})});
  for(const[id,s]of[[1,1],[2,-1]])part(id,()=>{const f=(x,z,l,w,dx,c,li)=>stroke([x,0,s*z],[0,1,0],V.norm([dx,0,s]),l,w,vary(c[0],4),vary(c[1],5),{lift:li});for(let k=0;k<5;k++)f(.02-k*.022,.10,.20,.036,.10-k*.10,G,.3+k*.06);for(let k=0;k<5;k++)f(.005-k*.026,.25,.20,.034,-.10-k*.16,G,.35+k*.06);f(-.03,.35,.14,.030,-.45,['#5E5A70','#3A3858'],.7);f(-.055,.33,.12,.026,-.7,['#5E5A70','#3A3858'],.7);f(.030,.14,.24,.018,.05,W,.8)});
  part(4,()=>{for(const s of[-1,1])for(const n of[[0,0,1],[1,0,0]])stroke([.01,.020,s*.024],n,[0,1,0],.105,.011,'#E2A35A','#A4745E',{lift:.1})})}
let PRINTS,ROBIN=1,CRAB,HERMIT,GULL;
const packParts=()=>({C:[CRAB.f,CRAB.n],H:[HERMIT.f,HERMIT.n],G:[GULL.f,GULL.n],D:[DOLPH.f,DOLPH.n]}),takeParts=m=>{CRAB=asBuf(...m.C);HERMIT=asBuf(...m.H);GULL=asBuf(...m.G);DOLPH=asBuf(...m.D);PRINTS={n:0,f:new Float32Array(0)}};
const STEPS=[()=>{seed(20270611);rock(0)},()=>rock(1),()=>{rock(2);water(0)},()=>water(1),()=>{water(2);floor()},stacks,()=>{seed(44);creatures()},()=>{seed(12);boat();pot()},()=>{seed(31);plants()},()=>{seed(9);CRAB=record(crabBody);HERMIT=record(hermitBody);GULL=record(gullBody);DOLPH=record(dolphinBody);PRINTS=new Buf(1);seed(5)}];
