// ================= the place: a pollard-willow pond under snow =================
const SUN=V.norm([-.80,.50,-.13]);
const EYE=[.15,15.2,14.7], AIM=[-.02,.98,-.42];
const BOX={x0:-3.4,z0:-2.6,x1:4.6,z1:3.6,nx:240,nz:186};
// ---------- ground plan ----------
const PC=[.55,.42]; 
function pondSD(x,z){const u=(x-PC[0])/2.98,v=(z-PC[1])/2.16,r=Math.hypot(u,v),a=Math.atan2(v,u);
  return (r-(1+.10*Math.sin(2*a+.6)+.06*Math.sin(3*a+2)+.03*Math.sin(5*a+1)))*2.15}
function isleSD(x,z){const u=x/4.95,v=(z-.12)/3.95,r=Math.hypot(u,v),a=Math.atan2(v,u);
  return (r-(1+.045*Math.sin(2*a+1.9)+.04*Math.sin(3*a+.4)+.03*Math.sin(5*a+4)+.018*Math.sin(9*a)))*4.2}
function ground(x,z){const s=pondSD(x,z),e=isleSD(x,z);
  let y=.30*sstep(-.02,.85,s)+.16*sstep(.5,2,s);
  y+=sstep(.1,1.2,s)*(.13*noise(x*.62+3,z*.8+1)+.05*Math.sin((x*.55+z*1.25)*2.1+noise(x,z)*1.6));
  y+=.42*Math.exp(-((x+2.75)**2+(z+1.45)**2)/1.3)+.13*Math.exp(-((x+2.72)**2/.42+(z+.86)**2/.07));                      // mound the willow stands on
  y+=.30*sstep(-1.7,-3.2,z);
  y-=.60*sstep(-.62,.30,e+.09*noise(x*1.3+2,z*1.5))**2; return y}
const baseSnow=(x,z)=>.145+.03*noise(x*.9,z*1.1+5)+.022*Math.sin(x*1.5+z*2.6+noise(x*.8,z*.8)*2)*sstep(.3,-.4,pondSD(x,z));
const surf=(x,z)=>ground(x,z)+baseSnow(x,z);
function bed(x,z){const s=pondSD(x,z);return .02-1.02*sstep(.12,-1.0,s)+.10*noise(x*1.3,z*1.3)*sstep(0,-.6,s)}
// ---------- palette: every material has a warm family and a cool family ----------
const P={
  snowL:['#FFFEF6','#FFFBEC','#FFFFFB','#FDF7E4','#FFFCF2'], snowS:['#A7B9DA','#9AAFD4','#B3BBDE','#94B4CF','#A6ACD3','#B9C8E2'],
  barkL:'#B99A72', barkS:'#5F5A78', mossL:'#9AA05A', mossS:'#4F6B70',
  stoneL:['#D3BE9C','#C7AE8E','#D9C8AC','#BCA78F'], stoneS:['#737AA3','#666E98','#7F82A8','#6B7F9C'],
};
const snowTint=()=>[pick(P.snowL),pick(P.snowS)];
// ---------- 1. snowfield ----------
function snowfield(part){if(part===0){
  const n=150,a=(i)=>-5.4+10.8*i/n,b=(j)=>-4.6+9.4*j/n; // underpainting
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const c=[[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]];
    if(isleSD(a(i+.5),b(j+.5))+.16*fbm(a(i)*2.3,b(j)*2.3)>-.42)continue;
    for(const[u,v]of c){const x=a(u),z=b(v),g=ground(x,z);under([x,g,z],gNormal(ground,x,z),'#FCF2E0','#A2B1DB',{k:K.SNOW,x:[g,0,0,0]})}}
  }const lay=(N,L,W,lift,o={})=>{N*=Q;for(let i=0;i<N;i++){const x=rr(-5.5,5.5),z=rr(-4.7,4.8),e=isleSD(x,z),ed=e+.20*fbm(x*2.3,z*2.3);
      if(ed>-.02)continue; if(ed>-.35&&rnd()<sstep(-.42,.05,ed)*.72)continue;
      const g=ground(x,z),s=pondSD(x,z);if(o.only&&!o.only(x,z,s,e))continue;
      const N0=gNormal(surf,x,z);                          // drift lines: the brush follows the lie of the snow
      let ang=.22+.55*noise(x*.35+2,z*.45)+gauss()*.20; if(s>-.1&&s<.75)ang=lerp(Math.atan2((x-PC[0])*1.2,-(z-PC[1])*2)+Math.PI/2*0,ang,sstep(.35,.75,s));
      let ek=1;const edge=sstep(-.7,-.05,ed);let t=[Math.cos(ang),0,Math.sin(ang)];
      if(edge>.2){const o2=V.norm([x/4.9,0,z/3.9]);const wa=ang+noise(x*.8+9,z*1.0)*1.0+gauss()*.30,sw=V.norm(V.add([Math.cos(wa),0,Math.sin(wa)],V.mul(o2,.18*(o2[0]<0?-1:1))));t=V.norm(V.mix(t,sw,edge*.9));if(W<.05&&edge>.75)continue;ek=1+edge*.8}
      const gn=gNormal(ground,x,z);let c=snowTint(),q=rr(.65,1.35);
      if(noise(x*1.1,z*1.6,4)>.35){c=[pick(['#FFFAE6','#FFF8F0','#FCFAF2']),pick(['#8CA3CC','#A5A1CB','#83AAC6'])]}
      const drE=edge>.35&&rnd()<.75;
      stroke([x,g,z],gn,t,L*q*rr(.8,1.3)*(drE?1+edge*.25:1),W*q*ek,vary(c[0],3,2),vary(c[1],7,5),{k:K.SNOW,lift:lift*rr(.3,1.3),x:[g,0,0,0],br:drE?8+(rnd()*4|0):(rnd()*12)|0})}};
  if(part===0)lay(42000,.50,.115,.12); if(part===1)lay(42000,.29,.062,.28); if(part===2)lay(52000,.16,.030,.42,{only:(x,z,s)=>s<.6||noise(x*.8,z*.8,8)>.05});
  // crumbs: only appear where the hand has piled snow up
  if(part===3)for(let i=0;i<17000;i++){const x=rr(-2.9,4.2),z=rr(-2.2,3.1),s=pondSD(x,z);if(s>.35)continue;const nn=V.norm([gauss()*1.1,.75,gauss()*1.1]),t=V.norm(V.cross(nn,[gauss(),gauss(),gauss()]));const c=snowTint(),q=rr(.5,1.5);
    stroke([x,ground(x,z)+rr(.0,.05),z],nn,t,.085*q,.034*q,vary(c[0],3,2),vary(c[1],9,5),{k:K.CRUMB,lift:rr(.2,.6),x:[ground(x,z),0,0,0]})}
}
// tracks of a hare: loping over the bank and straight across the hidden pond
function hareTracks(){const path=t=>[lerp(-3.5,2.9,t)+.12*Math.sin(t*9),lerp(2.55,-.75,t)-.45*Math.sin(t*3.1)];
  for(let i=0;i<17;i++){const t=i/16.5,[x,z]=path(t),[x2,z2]=path(t+.01),d=V.norm([x2-x,0,z2-z]),r=[-d[2],0,d[0]];
    for(const[f,s,l]of[[.13,.055,.105],[.10,-.06,.105],[-.06,.012,.06],[-.15,-.01,.06]]){const px=x+d[0]*f+r[0]*s,pz=z+d[2]*f+r[2]*s,g=ground(px,pz);
      for(let k=0;k<5;k++){const o=[rr(-.012,.012),0,rr(-.012,.012)];stroke([px+o[0],g,pz+o[2]],[0,1,0],V.norm(V.add(d,[gauss()*.15,0,gauss()*.15])),l*rr(.8,1.15),.034,vary('#A9B4DA',6),vary('#7F90C4',6),{k:K.SNOW,lift:.75,x:[g,0,0,0],br:12+(k%4)})}
      stroke([px+.03,g,pz+.012],[0,1,0],d,l*.9,.014,'#FFFDF4','#BAC6E6',{k:K.SNOW,lift:.9,x:[g,0,0,0],br:13})}}}
// ---------- 2. willow ----------
const WR=[-2.75,0,-1.5]; WR[1]=surf(WR[0],WR[2])-.16;
const trunkPath=t=>[WR[0]+.42*t*t+.10*Math.sin(t*4),WR[1]+2.45*t,WR[2]+.22*t];
function capped(n,p,thr=.62){return n[1]>thr+.16*noise(p[0]*7,p[1]*7,p[2]*7)}
function willow(){
  const rad=(t,a)=>{const flare=.24*Math.exp(-t*8)*(1+.22*Math.sin(a*5+1));const bur=.13*Math.exp(-((t-.95)**2)/.02);
    return .41-.07*t+flare+bur+.045*Math.sin(a*5+t*5)+.035*Math.sin(a*9-t*9)+.05*noise(Math.cos(a)*2,Math.sin(a)*2,t*5)};
  const m=tube(trunkPath,rad,44,40);
  layMesh(m,(p,n,q)=>{const c=trunkPath(q[0]);
    const hx=(p[0]-c[0]-.02)/.13,hy=(q[0]-.47)/.17;const hol=n[2]>.2?hx*hx+hy*hy+.25*noise(p[0]*9,p[1]*9):9;
    if(hol<.75)return['#5A4A52','#332F4E',.8,5]; if(hol<1.25)return['#D2B283','#8B80A0',.8];
    if(capped(n,p,.66))return snowTint();
    const v=noise(q[1]*26,q[0]*5,3)+.4*noise(q[1]*60,q[0]*9);const mo=noise(p[0]*2.6,p[1]*2.6,p[2]*2.6)+.55*(-n[0])*0+.3*(1-q[0]);
    let L=v>.18?'#D9BE93':v<-.25?'#8E7258':P.barkL,S=v>.18?'#8583A8':v<-.25?'#433F60':P.barkS;if(mo>.42){L=mixc(L,'#A3A765',.6);S=mixc(S,'#4C7276',.65)}return[L,S,v<-.25?.8:1]},{w:.034,l:.21,cover:5.5,jit:.13});
  // the knuckled crown
  const top1=trunkPath(1),knots=[[0,.05,.05,.34],[-.30,-.02,.02,.26],[.32,.0,.10,.27],[.05,-.05,-.28,.24],[.12,-.10,.30,.25],[-.2,.12,-.18,.22],[.24,.14,-.12,.2]];
  for(const k of knots)layMesh(blob(V.add(top1,k),[k[3],k[3]*.86,k[3]],d=>.16*noise(d[0]*3+k[0]*9,d[1]*3,d[2]*3),[.2,1,.1],9,14),(p,n)=>capped(n,p,.5)?[...snowTint(),1.1,6,.25]:(noise(p[0]*9,p[1]*9,p[2]*9)>.1?['#CDAF84','#7C7899']:['#93775B','#4A4666']),{w:.034,l:.13,cover:5,jit:.5});
  // three old boughs give the crown its lopsided outline
  const boughs=[[[.18,.10,.06],[1.05,.62,.18],.135],[[-.20,.06,.0],[-.62,.78,.05],.115],[[.02,.10,-.10],[.18,1.02,-.18],.12]];
  for(const[o,d,r]of boughs){const b0=V.add(top1,o),pt=t=>V.add(b0,[d[0]*t+.05*Math.sin(t*6),d[1]*(t*.55+t*t*.45),d[2]*t]);
    layMesh(tube(pt,(t,a)=>r*(1-.38*t)+.018*Math.sin(a*4+t*8)+.05*Math.exp(-((t-1)**2)/.015),16,16),(p,n)=>capped(n,p,.58)?[...snowTint(),1,6,.25]:noise(p[0]*8,p[1]*8,p[2]*8)>.05?['#D3B688','#7F7BA0']:['#977B5E','#4B4768'],{w:.030,l:.15,cover:5.5,jit:.15});
    knots.push([...V.sub(pt(1),top1),r*1.15]);knots.push([...V.sub(pt(.96),top1),r*1.15]);
    layMesh(blob(pt(1),[r*1.15,r*1.0,r*1.15],dd=>.2*noise(dd[0]*3+d[0]*5,dd[1]*3,dd[2]*3),[.2,1,.1],8,12),(p,n)=>capped(n,p,.45)?[...snowTint(),1,6,.25]:['#A98B69','#5A5678'],{w:.028,l:.10,cover:5,jit:.5})}
  // a season's worth of whips
  for(let i=0;i<190;i++){const k=rnd()<.62?knots[7+(rnd()*(knots.length-7)|0)]:pick(knots),a=rr(0,6.283),up=rr(.8,2.0),d0=V.norm([Math.cos(a)*.62+k[0]*.45,up,Math.sin(a)*.5]);const st=V.add(top1,V.add(k.slice(0,3),V.mul(d0,k[3]*.8)));
    const len=rr(.7,1.75)*(rnd()<.3?.55:1),cv=rr(.1,.6),sd=rr(0,6.28),warm=rnd();
    const pt=t=>V.add(st,[d0[0]*len*t*(1-.25*t)+.09*Math.sin(t*4+sd)*t,len*(d0[1]*t+cv*t*t*.35)*.78,d0[2]*len*t*(1-.25*t)+.05*Math.cos(t*4+sd)*t]);
    const id=plant(st,pt(1),1,V.len?V.len(V.sub(pt(1),st)):Math.hypot(...V.sub(pt(1),st)),sd,12.5/Math.sqrt(Math.max(.6,len)),0);const n=Math.ceil(len/.15);for(let j=0;j<n;j++){const t=(j+.5)/n;if(t>.8&&rnd()<(t-.8)*2)continue;const p=pt(t),d=V.norm(V.sub(pt(t+.03),pt(t-.03)));
      const L=mixc('#CCA872','#AC7D5E',warm*.65+t*.35),S=mixc('#86708A','#5F5D86',warm);
      stroke(p,[0,0,1],d,.33*rr(.85,1.2),lerp(.033,.012,t),vary(L,9),vary(S,8),{k:K.STEM,lift:.3,x:[st[0],st[2],t*1.0,id],br:16+(rnd()*4|0)});
      if(rnd()<.10&&t<.7)stroke(V.add(p,[-.006,.014,0]),[0,0,1],d,.12,.018,'#FFF9EA','#B5C2E4',{k:K.STEM,lift:.5,x:[st[0],st[2],t,id]})}}
  // dead leaves and sedge at the foot, drifted snow against the bole
  for(let i=0;i<150;i++){const a=rr(0,6.28),r=rr(.5,.85),x=WR[0]+Math.cos(a)*r,z=WR[2]+Math.sin(a)*r*.8+.1;stem(x,z,rr(.12,.3),rr(-.5,.6),['#CDA96B','#8F7F96'],.018)}
}
// ---------- stems ----------
function stem(x,z,h,lean,c,w=.02,o={}){const g=surf(x,z)-.03,ph=x*1.3+z+rr(0,1.5),lz=rr(-.25,.25)*h,n=Math.max(2,Math.round(h/.17));
  const pt=t=>[x+lean*h*t*t,g+h*(t-.18*lean*lean*t*t),z+lz*t*t],id=plant([x,g,z],pt(1),h/1.2,1.2,ph,9.5/Math.sqrt(Math.max(.3,h)),1);
  for(let j=0;j<n;j++){const t=(j+.5)/n,p=pt(t),d=V.norm(V.sub(pt(t+.05),pt(t-.05)));stroke(p,[0,0,1],d,h/n*1.55,w*lerp(1.1,.6,t)*rr(.8,1.25),vary(c[0],10),vary(c[1],8),{k:K.STEM,lift:rr(.1,.5),x:[x,z,t*h/1.2,id],br:o.br!==undefined?o.br:16+(rnd()*4|0)})}
  return{pt,g,ph:id}}
function reeds(){
  const mass=(cx,cz,rx,rz,N,H,seedn)=>{for(let i=0;i<N;i++){let a=rr(0,6.28),r=Math.sqrt(rnd());const x=cx+Math.cos(a)*r*rx,z=cz+Math.sin(a)*r*rz;const dn=noise(x*2.4+seedn,z*2.4);if(dn<-.25&&rnd()<.8)continue;
      const h=H*(1-.45*r*r)*rr(.6,1.12)*(1+.25*dn),lean=.22+gauss()*.22+(rnd()<.08?rr(.5,.9):0);const c=pick([['#E2C68E','#9A8FA8'],['#D3AF72','#80799B'],['#EBD6A6','#A6A0BC'],['#B9935F','#6C6789'],['#C9A772','#6F7F9C']]);
      const s=stem(x,z,h,lean,c,.024);
      if(rnd()<.55){const t0=rr(.25,.75),b=s.pt(t0),ll=rr(.25,.5),sg=rnd()<.72?1:-1,dr=rr(.1,.9);let p=b;for(let j=0;j<3;j++){const u=(j+.5)/3,d=V.norm([sg*.9,.75-u*1.5*dr-.1,rr(-.2,.2)]);const q=V.add(p,V.mul(d,ll/3));stroke(V.mix(p,q,.5),[0,0,1],d,ll/3*1.7,.03*(1-u*.6),vary(c[0],10),vary(c[1],8),{k:K.STEM,lift:rr(.2,.7),x:[x,z,(t0+.1*j)*h/1.2,s.ph],br:16+(rnd()*4|0)});p=q}}
      if(rnd()<.06&&h>.8){const p=s.pt(1.0),d=V.norm([lean*1.6,1,0]);for(let j=0;j<4;j++)stroke(V.add(p,[rr(-.012,.012),.07+rr(-.02,.02),.0]),[0,0,1],d,.17,.040,vary(j<2?'#8A5A3C':'#A87148',6),vary('#4E3F5C',6),{k:K.STEM,lift:.6+j*.08,x:[x,z,h/1.2,s.ph],br:12+(j&3)});
        stroke(V.add(p,[-.012,.165,0]),[0,0,1],d,.05,.05,'#FFFAEC','#C3CDEA',{k:K.STEM,lift:.95,x:[x,z,h/1.2,s.ph],br:12})}}};
  mass(3.35,-1.15,.85,.55,430,1.35,1); mass(2.35,-1.72,.75,.28,150,1.0,5); mass(3.95,-.1,.36,.5,110,.85,9);
  mass(-2.45,1.55,.32,.30,70,.62,3); mass(-1.15,2.55,.5,.16,46,.40,7);
  // stragglers
  for(const[x,z,n,h]of[[-3.7,.55,14,.36],[1.4,3.05,16,.34],[3.0,2.75,18,.42],[-3.2,2.35,12,.3],[4.3,1.1,12,.34],[-.4,-2.0,16,.4],[.25,3.35,9,.24]])for(let i=0;i<n;i++)stem(x+gauss()*.16,z+gauss()*.09,h*rr(.5,1.1),.25+gauss()*.35,pick([['#DDBF86','#9088A6'],['#C6A06A','#7A7597']]),.019);
}
// ---------- 3. old field wall ----------
const wallAt=s=>[lerp(-1.65,4.15,s),lerp(-2.95,-2.35,s)-.28*Math.sin(s*3.0)];
function wall(){
  const len=5.9,dir=s=>{const a=wallAt(s-.01),b=wallAt(s+.01);return V.norm([b[0]-a[0],0,b[1]-a[1]])};
  const H=s=>(.86+.10*noise(s*7,1))*(1-.86*sstep(.62,.99,s))*(1-.35*sstep(.08,0,s));
  const stone=(s,y,w,h,d,off,rot)=>{const[x,z]=wallAt(s),t=dir(s),n=[-t[2],0,t[0]];const g=surf(x,z)-.16;const tt=V.norm(V.add(t,[0,rot,0]));const c=[x+n[0]*off,g+y,z+n[2]*off];const L=pick(P.stoneL),S=pick(P.stoneS),mo=rnd()<.2,tone=rr(-.45,.45);
    layMesh(block(c,V.mul(tt,w/2),V.mul(V.norm([-t[1]*rot+rr(-.05,.05),1,rr(-.06,.06)]),h/2),V.mul(n,d/2),.21),(p,nn)=>{if(nn[1]>.7&&noise(p[0]*5,p[2]*5,y*9)>-.55)return snowTint();const v=noise(p[0]*5+y*7,p[1]*9+s*40,p[2]*4),e=(p[1]-c[1])/h;const br=v*.7+e*1.1+tone;let l=br>.3?mixc(L,'#F0E2C6',.55):br<-.35?mixc(L,'#8C7564',.5):L,q=br>.3?mixc(S,'#A9B2D2',.6):br<-.35?mixc(S,'#474B78',.6):S;if(mo&&nn[1]>-.2){l=mixc(l,'#A5A768',.45);q=mixc(q,'#53787E',.45)}return[l,q]},{w:.038,l:.10,cover:5,jit:.35})};
  let y=.05;for(let c=0;c<6;c++){const h=rr(.15,.25)-c*.012;let u=rr(-.03,0);while(u<1){const w=rr(.22,.66)*(rnd()<.3?.55:1),s=u+w/2/len;if(s<1&&y+h<H(s)+.015)stone(clamp(s),y+h/2+rr(-.012,.012),w*.87,h*rr(.72,.90),rr(.32,.52),rr(-.05,.05),rr(-.10,.10));u+=w/len}y+=h}
  // dark heart behind the joints
  const core=mesh();for(let i=0;i<40;i++){const a=i/40,b=(i+1)/40,A=wallAt(a),B=wallAt(b),t=dir(a),n=[-t[2],0,t[0]];if(a<.045||a>.70)continue;const p=(P0,s,y)=>[P0[0]+n[0]*.12,surf(P0[0],P0[1])-.16+y,P0[1]+n[2]*.12];quad(core,p(A,a,0),p(B,b,0),p(B,b,H(b)*.74),p(A,a,H(a)*.74),n,n,n,n,t,[0,0,0],[0,0,0],[0,0,0],[0,0,0])}
  layMesh(core,()=>['#54465A','#2F3158'],{w:.05,l:.10,cover:1.5});
  // tumbled stones in the gap
  for(const[s,y,w,h,o,r]of[[.80,.05,.30,.17,.40,.25],[.90,.03,.27,.15,.52,-.3],[.74,.03,.22,.14,.66,.4]])stone(s,y+.06,w,h,.26,o,r);
  // the snow lying along the top, thick and broken
  const cap=mesh(),NU=150,NV=9,cp=(i,j)=>{const s=i/NU,a=(j/NV)*Math.PI,[x,z]=wallAt(s),t=dir(s),n=[-t[2],0,t[0]];const th=.105*(.75+.5*noise(s*13,3)),wd=.185+.05*noise(s*17,8);const g=surf(x,z)-.16+Math.max(.04,H(s)-.085);return[x-n[0]*Math.cos(a)*wd,g+Math.sin(a)*th+(.03*noise(s*24,1)),z-n[2]*Math.cos(a)*wd]};
  for(let i=0;i<NU;i++){const s=i/NU;if(s>.90||s<.012||noise(s*20,4)<-.55)continue;for(let j=0;j<NV;j++){const A=cp(i,j),B=cp(i+1,j),C=cp(i+1,j+1),D=cp(i,j+1);let n=V.norm(V.cross(V.sub(D,A),V.sub(B,A)));if(n[1]<0)n=V.mul(n,-1);const t=dir(s);quad(cap,A,B,C,D,n,n,n,n,t,[0,0,0],[0,0,0],[0,0,0],[0,0,0])}}
  layMesh(cap,()=>snowTint(),{w:.05,l:.17,cover:5,jit:.25,lift:.35});
}
// ---------- 3b. young alders beyond the wall, brushed in lightly ----------
function saplings(){
  const twig=(o,d,len,w,dep,root,ph,h0)=>{const bend=[gauss()*.14,.12,gauss()*.05],pt=t=>V.add(o,V.add(V.mul(d,len*t),V.mul(bend,len*t*t)));const n=Math.max(2,Math.ceil(len/.16));
    for(let j=0;j<n;j++){const t=(j+.5)/n,p=pt(t),hh=p[1]-h0;if(rnd()<sstep(1.3,2.7,hh)*.8)continue;const dd=V.norm(V.sub(pt(t+.05),pt(t-.05)));stroke(p,[0,0,1],dd,len/n*1.7,w*(1-.5*t)*rr(.85,1.2),vary(dep>2?'#CDBBA0':'#CDB1A0',8),vary(dep>2?'#8D8AAE':'#A8A1C0',7),{k:K.STEM,lift:.2,x:[root[0],root[1],hh/2.6,ph]});
      if(dep>1&&rnd()<.2&&hh<1.6)stroke(V.add(p,[-.008,0,0]),[0,0,1],dd,.13,w*.7,'#FFFDF2','#BBC7E2',{k:K.STEM,lift:.4,x:[root[0],root[1],hh/2.6,ph]})}
    if(dep>0){const m=dep>2?12:dep>1?6:4;for(let i=0;i<m;i++){const t=rr(dep>2?.25:.15,.99),sg=rnd()<.5?-1:1;twig(pt(t),V.norm([d[0]*.8+sg*rr(.25,.75),d[1]*rr(.6,1.1)+.15,rr(-.25,.25)]),len*rr(.24,.44)*(1.25-t*.6),Math.max(.011,w*.45),dep-1,root,ph,h0)}}};
  for(const[x,z,h]of[[1.35,-3.36,1.7],[1.72,-3.42,2.35],[2.02,-3.28,2.75],[2.55,-3.40,2.1],[3.55,-3.05,1.5]]){const g=surf(x,z);const d0=V.norm([rr(-.10,.14),1,0]);twig([x,g-.05,z],d0,h,.050,3,[x,z],plant([x,g,z],[x+d0[0]*h,g+h*.9,z],h/2.6,2.6,x*2,7.5,0),g)}
}
// ---------- 4. landing stage with a robin ----------
const JT={a:[3.75,2.05],b:[2.35,1.30]};
function jetty(){const d=V.norm([JT.b[0]-JT.a[0],0,JT.b[1]-JT.a[1]]),n=[-d[2],0,d[0]],Y=.40;
  const wood=(p,nn)=>{const v=noise(p[0]*3+p[2]*9,p[1]*20,p[2]*3);return[v>.15?'#CDB496':v<-.25?'#87705F':'#AD9378',v>.15?'#8488AC':v<-.25?'#4A4A70':'#666A92']};
  const board=(c,l,w,yaw)=>{const ax=V.norm(V.add(n,V.mul(d,yaw)));layMesh(block(c,V.mul(ax,l/2),[0,.028,0],V.mul(d,w/2),.06),(p,nn)=>nn[1]>.7?(noise(p[0]*2.2,p[2]*2.2,7)>-.42?[...snowTint(),1,6,.2]:wood(p,nn)):wood(p,nn),{w:.032,l:.17,cover:5,jit:.1,br:()=>20+(rnd()*4|0)})};
  for(let i=0;i<9;i++){const s=i/8*1.62-.06;if(i==5)continue;board([JT.a[0]+d[0]*s,Y+rr(-.012,.012)-(i==8?.03:0),JT.a[1]+d[2]*s],rr(.62,.74),.155,rr(-.05,.05))}
  for(const[s,o]of[[1.5,.40],[1.5,-.40],[.62,.42],[.62,-.41]]){const x=JT.a[0]+d[0]*s+n[0]*o,z=JT.a[1]+d[2]*s+n[2]*o,h=s>1?rr(.36,.44):.2;const p=t=>[x+.03*t,lerp(-.9,Y+h,t),z];
    layMesh(tube(p,(t,a)=>.058+.008*Math.sin(a*3+t*9),12,10),wood,{w:.026,l:.17,cover:5,jit:.08});
    layMesh(blob([x+.03,Y+h+.01,z],[.085,.065,.085],dd=>.12*noise(dd[0]*2+x,dd[1]*2,dd[2]*2),[1,0,0],7,10),()=>snowTint(),{w:.035,l:.075,cover:6,lift:.3})}
  // snow roof lines on the boards
  const S=1.5,O=-.40,rx=JT.a[0]+d[0]*S+n[0]*O+.03,rz=JT.a[1]+d[2]*S+n[2]*O; RC=[rx,Y+.53,rz];ROBIN=record(()=>robin([0,0,0]));
}
function robin(c){const s=1.35,q=(x,y,z)=>V.add(c,[x*s,y*s,z*s]);const o={w:.017,l:.045,cover:9,jit:.3,lift:.3};
  layMesh(blob(q(0,.075,0),[.082*s,.075*s,.064*s],null,[.7,.7,0],9,14),(p,n)=>n[0]<-.12&&n[1]>-.5?['#D9643C','#A8465A',1,6]:n[1]<-.05?['#F3E7D2','#A9AFD0']:['#A08763','#5E5C80'],o);
  layMesh(blob(q(-.05,.150,0),[.052*s,.049*s,.047*s],null,[.7,.7,0],8,12),(p,n)=>n[0]<-.05&&n[1]<.62?['#DD683E','#AE4A5A',1,6]:['#A58B66','#625F84'],o);
  stroke(q(-.108,.150,0),[0,.6,.8],[-1,-.05,0],.05,.017,'#5C4A48','#3C3854',{lift:.6,br:14});
  for(const z of[.042])stroke(q(-.070,.165,z),[-.2,.35,.9],[1,0,0],.021,.019,'#2E2838','#2A2740',{lift:.95,br:12});
  for(let i=0;i<7;i++)stroke(q(.115+rr(-.01,.01),.062+i*.003,rr(-.014,.014)),[0,.9,.4],[1,-.25,0],.11,.02,vary('#8E7657',6),vary('#55537A',6),{lift:.5});
  for(let i=0;i<9;i++)stroke(q(.03+rr(-.02,.02),.085+rr(-.02,.02),.058),[0,.35,.95],[1,-.3,0],.08,.016,vary('#8B7253',7),vary('#54527A',6),{lift:.7});
  for(const z of[-.018,.022])stroke(q(.0,-.005,z),[0,0,1],[0,1,0],.05,.01,'#8A6450','#5A4C66',{k:K.DOT,lift:.2});
  // wings, folded away until they are needed: seen from the shoulder, each feather a stroke. aux.x 1 left, 2 right
  for(const[id,sg]of[[1,1],[2,-1]]){const a=ST.n;for(let i=0;i<9;i++){const u=i/8,l=lerp(.085,.150,Math.sin(u*2.2))*s,d=V.norm([lerp(.95,.10,u),0,sg*lerp(.25,1,u)]),o0=[.015*(1-u)*s,0,sg*(.012+.105*u)*s];stroke(V.add(o0,V.mul(d,l*.42)),[0,1,0],d,l*1.15,.034*s,vary(i<3?'#B4946A':'#8C7252',6),vary(i<3?'#6E698E':'#514E74',6),{lift:.3+.06*i,br:i&7})}
    for(let i=0;i<5;i++){const u=i/4;stroke([-.012*s,.004,sg*(.02+.10*u)*s],[0,1,0],[.25,0,sg],.055*s,.026*s,vary('#AE8A5E',6),vary('#6A648A',6),{lift:.8})}for(let i=a;i<ST.n;i++)ST.f[i*FL+15]=id}}
// ---------- 5. dog-rose with its hips ----------
function rose(){const B=[-3.35,1.45];
  for(let i=0;i<26;i++){const a=rr(-.6,3.7),r=rr(.5,1.0),h=rr(.45,.95),x=B[0]+gauss()*.12,z=B[1]+gauss()*.08,g=surf(x,z)-.04,ph=rr(0,1.5)+x;const pt=t=>[x+Math.cos(a)*r*t,g+h*(1.9*t-1.35*t*t),z+Math.sin(a)*r*.45*t];const n=9,id=plant([x,g,z],pt(1),.6,Math.hypot(r,h*.8)/.6,ph,12,2);
    for(let j=0;j<n;j++){const t=(j+.5)/n;stroke(pt(t),[0,0,1],V.norm(V.sub(pt(t+.04),pt(t-.04))),.155,lerp(.024,.012,t),vary(t>.6?'#B5745A':'#A5805C',9),vary('#645C84',8),{k:K.STEM,lift:.3,x:[x,z,t*.6,id]});
      if(rnd()<.24&&t>.2)stroke(V.add(pt(t),[-.005,.012,0]),[0,0,1],V.norm(V.sub(pt(t+.04),pt(t-.04))),.10,.02,'#FFFAEC','#B9C5E6',{k:K.STEM,lift:.5,x:[x,z,t*.6,id]});
      if(t>.42&&rnd()<.30){const p=V.add(pt(t),[rr(-.05,.05),rr(-.02,.06),rr(-.02,.02)]);for(let b=0;b<2;b++)stroke(V.add(p,[b*.006,b*-.006,0]),[0,0,1],V.norm([rr(-.4,.4),1,0]),.060,.046,vary('#CB4336',8),vary('#8E3558',7),{k:K.STEM,lift:.75+b*.08,x:[x,z,t*.6,id],br:12+(rnd()*4|0)});stroke(V.add(p,[-.010,.012,0]),[0,0,1],[0,1,0],.018,.014,'#F5B79A','#B26A86',{k:K.STEM,lift:.98,x:[x,z,t*.6,id],br:12,r:[.9,.5,.9,.9]})}}}}
// ---------- 6. under the ice ----------
function underwater(){
  const n=90,a=i=>-3+7*i/n,b=j=>-2.2+5.2*j/n;const bn=(x,z)=>gNormal(bed,x,z);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(pondSD(a(i+.5),b(j+.5))>.22)continue;for(const[u,v]of[[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]]){const x=a(u),z=b(v);under([x,bed(x,z),z],bn(x,z),'#A5A873','#28606C',{k:K.BED})}}
  const lay=(N,L,W,lift)=>{for(let i=0;i<N;i++){const x=rr(-2.9,4.1),z=rr(-2.1,2.9),s=pondSD(x,z);if(s>.2)continue;const v=noise(x*1.7,z*2.1,2),ang=.3+noise(x*.6,z*.6)*1.2+gauss()*.3,q=rr(.6,1.4);
      const c=s>-.45?['#B79E74','#566382']:v>.15?['#CFC48C','#3A7480']:v<-.25?['#83995F','#235A69']:['#ABAE70','#2D6673'];
      stroke([x,bed(x,z),z],bn(x,z),[Math.cos(ang),0,Math.sin(ang)],L*q,W*q,vary(c[0],9),vary(c[1],7),{k:K.BED,lift:lift*rr(.4,1.3)})}};
  lay(12000,.32,.085,.15);lay(14000,.17,.042,.35);
  // pebbles and sunk leaves
  for(let i=0;i<46;i++){const x=rr(-1.8,3.0),z=rr(-1.2,2.2);if(pondSD(x,z)>-.4)continue;const y=bed(x,z),r=rr(.045,.12);layMesh(block([x,y+r*.3,z],[r,0,r*.3],[0,r*.55,0],[-r*.25,0,r*.75],.25),(p,nn)=>[pick(['#C9BF9C','#B0AC88','#A9A38F']),pick(['#3F7080','#356374'])],{w:.026,l:.07,cover:4,k:K.BED})}
  for(let i=0;i<85;i++){const x=rr(-2,3.2),z=rr(-1.3,2.3);if(pondSD(x,z)>-.2)continue;const y=bed(x,z)+.03,an=rr(0,6.28);for(let k=0;k<2;k++)stroke([x,y,z+k*.016],V.norm([gauss()*.2,1,gauss()*.2]),[Math.cos(an),0,Math.sin(an)],.13,.042,vary(pick(['#D9A65A','#C98A4A','#E0BE78']),8),vary('#46667A',6),{k:K.BED,lift:.6+k*.1,br:12+(rnd()*4|0)})}
  // the meadow that never died back: ribbons of eelgrass, pondweed, starwort
  const ribbon=(x,z,h,lean,c,w,ph,az)=>{const y=bed(x,z),nS=Math.max(3,Math.round(h/.13));const pt=t=>{const u=t*h;return[x+lean*t*t*h+.05*Math.sin(t*5+ph)*t,Math.min(-.07,y+u*(1-.30*t*Math.abs(lean))),z+az*t*t*h+.03*Math.sin(t*4+ph*2)*t]};
    for(let j=0;j<nS;j++){const t=(j+.5)/nS,p=pt(t),d=V.norm(V.sub(pt(t+.05),pt(t-.05)));stroke(p,[0,.3,1],d,h/nS*1.75,w*lerp(1.1,.55,t),vary(mixc(c[0],'#C6CF82',t*.35),9),vary(c[1],7),{k:K.WEED,lift:rr(.1,.6),x:[x,z,t*h,ph],br:16+(rnd()*4|0)})}return pt};
  const G=[['#8DB062','#28696C'],['#A5BE6A','#33766F'],['#78A366','#225F6A'],['#BBC878','#3C7F78'],['#6B9C78','#256674']];
  const bedOf=(cx,cz,rx,rz,N,H,w,ln)=>{for(let i=0;i<N;i++){const a=rr(0,6.28),r=Math.sqrt(rnd()),x=cx+Math.cos(a)*r*rx,z=cz+Math.sin(a)*r*rz;if(pondSD(x,z)>-.22)continue;const dn=noise(x*2.2,z*2.6,6);if(dn<-.2&&rnd()<.75)continue;ribbon(x,z,H*(1-.4*r*r)*rr(.55,1.15),ln+gauss()*.25,pick(G),w*rr(.7,1.25),x*1.1+rr(0,1.2),rr(-.15,.25))}};
  bedOf(-.95,-.15,.95,.70,620,.95,.036,.42);bedOf(2.65,-.15,.80,.60,480,.95,.034,-.18);bedOf(.9,-.95,1.3,.32,420,.75,.03,.3);bedOf(1.5,1.75,.9,.25,200,.38,.03,.35);bedOf(-1.2,1.15,.5,.35,220,.55,.03,.35);
  // starwort rosettes: little lit stars, the calm sprinkle
  for(let i=0;i<120;i++){const x=rr(-1.6,3.2),z=rr(-1.1,1.9);if(pondSD(x,z)>-.4||noise(x*1.4,z*1.4,11)<.12)continue;const y=bed(x,z)+rr(.05,.28);for(let k=0;k<7;k++){const a=k/7*6.283+rr(-.2,.2);stroke([x+Math.cos(a)*.035,y,z+Math.sin(a)*.03],[0,1,0],V.norm([Math.cos(a),.3,Math.sin(a)]),.075,.03,vary('#B7C878',8),vary('#34747A',6),{k:K.BED,lift:.7,br:12+(k&3)})}}
}
// ---------- 7. ice ----------
function ice(){
  for(let i=0;i<26000;i++){const x=rr(-2.7,4),z=rr(-1.9,2.7),s=pondSD(x,z);if(s>.12)continue;const a=.35+noise(x*.7,z*.7)*.9+gauss()*.35,q=rr(.6,1.5);
    stroke([x,0,z],[0,1,0],[Math.cos(a),0,Math.sin(a)],.23*q,.055*q,vary(pick(['#D3E4E6','#C2DADF','#E2ECE8']),5),vary(pick(['#8FB2CB','#86A6C6','#9DBBD0']),6),{k:K.FROST,lift:rr(.05,.35)})}
  const crack=(p,ang,len,w,dep)=>{let q=p.slice();const n=Math.ceil(len/.13);for(let i=0;i<n;i++){ang+=gauss()*.17;const d=[Math.cos(ang),0,Math.sin(ang)],l=.13;const m=[q[0]+d[0]*l/2,0,q[1]+d[2]*l/2];if(pondSD(m[0],m[2])<-.05){const tp=w*(1-.75*i/n);stroke(m,[0,1,0],d,l*1.5,tp,vary('#DCEDEA',4),vary('#86B4C6',5),{k:K.ICE,lift:.5,br:(rnd()*8)|0});if(rnd()<.5)stroke([m[0]+.012,-.0,m[2]+.03],[0,1,0],d,l*1.3,tp*1.6,vary('#8FC0C6',5),vary('#5E9AB0',5),{k:K.ICE,lift:.3,br:8+(rnd()*4|0)})}q=[q[0]+d[0]*l,q[1]+d[2]*l];if(dep&&rnd()<.09)crack(q.slice(),ang+pick([-1,1])*rr(.5,1.1),len*rr(.2,.4),w*.6,dep-1)}};
  crack([-1.75,-.25],-.03,4.4,.022,1);crack([1.02,2.0],-1.75,2.3,.018,1);
  // breath of the pond, caught as it froze
  for(const[cx,cz,N]of[[-.95,.80,11],[-.30,1.55,7],[2.45,.15,6],[.25,-.60,6]])for(let i=0;i<N;i++){const x=cx+gauss()*.24,z=cz+gauss()*.15,r=rr(.018,.055);stroke([x,-.0,z],[0,1,0],[1,0,rr(-.3,.3)],r*2.3,r*1.7,vary('#DDEBE8',4),vary('#93BACB',5),{k:K.ICE,lift:.5,br:12+(i&3)})}
  // last dry scratches of snow that the hand leaves behind
  for(let i=0;i<170;i++){const x=rr(-2.4,3.6),z=rr(-1.6,2.4);if(pondSD(x,z)>-.05||noise(x*1.2,z*2.4,21)<.16)continue;const a=-.08+gauss()*.22;stroke([x,0,z],[0,1,0],[Math.cos(a),0,Math.sin(a)],rr(.12,.42),rr(.010,.026),vary('#F4F3EA',3),vary('#A9C2DA',5),{k:K.ICE,lift:.6,br:8+(rnd()*4|0)})}
}
// ---------- 8. carp ----------
const FISH=[ // L, colours
  {L:1.72,kind:'gold'},{L:1.34,kind:'pied'},{L:1.20,kind:'bronze'},{L:1.0,kind:'bronze'},{L:.66,kind:'pale'}];
function carp(i,f){const L=f.L,X=()=>[i,0,0,0];
  const W=s=>L*(.118*Math.pow(sstep(-.03,.30,s),.62)*(1-.80*sstep(.34,.90,s))+.004),H=s=>W(s)*1.22+L*.012*sstep(.7,.9,s);
  const m=mesh(),nu=26,nv=16,pt=(a,b)=>{const s=a/nu*.9,t=b/nv*6.283;return[(.35-s)*L,Math.cos(t)*H(s)*(Math.cos(t)<0?.85:1),Math.sin(t)*W(s)]},no=(a,b)=>{const s=a/nu*.9,t=b/nv*6.283,sl=(W(s+.01)-W(s-.01))/(.02*L);return V.norm([sl,Math.cos(t)/1.22,Math.sin(t)])};
  for(let a=0;a<nu;a++)for(let b=0;b<nv;b++)quad(m,pt(a,b),pt(a+1,b),pt(a+1,b+1),pt(a,b+1),no(a,b),no(a+1,b),no(a+1,b+1),no(a,b+1),[-1,0,0],[a/nu*.9,b/nv,0],[(a+1)/nu*.9,b/nv,0],[(a+1)/nu*.9,(b+1)/nv,0],[a/nu*.9,(b+1)/nv,0]);
  const col=(p,n)=>{const s=.35-p[0]/L,up=n[1],sc=noise(s*46,p[2]/L*46+(Math.floor(s*23)%2)*.5,i);
    if(f.kind==='gold'){if(up<-.15)return['#F6D9A6','#8C7F8C'];if(s<.17)return['#F0B673','#9A6A74'];return sc>.15?['#F6B56C','#A86E70']:up>.80?['#D26E3C','#7D4F64']:['#EA9150','#93606A']}
    if(f.kind==='pied'){const k=noise(s*5.2+3,p[2]/L*7+1)+(s<.22&&s>.07?.4:0)-(s<.06?.6:0);return k>.12?['#D2553A','#7C4562']:sc>.2?['#FFF8E8','#8FB0C0']:['#F3E9D3','#83A3B8']}
    if(f.kind==='pale')return sc>.1?['#F2DDA0','#86988F']:['#E0BE74','#728494'];
    if(up<-.2)return['#C9B27A','#4F6E78'];return sc>.2?['#C2A868','#6B8C92']:up>.7?['#6B6444','#2B5466']:['#998850','#4A7380']};
  layMesh(m,col,{w:.026,l:.085,cover:7,jit:.16,k:K.FISH,x:X,lift:.2});
  const F={gold:['#F2BE86','#A07A80'],pied:['#F6EEDC','#8FB0C2'],bronze:['#9C8856','#3C5F6E'],pale:['#F0E0B0','#8CA3A0']}[f.kind];
  const fan=(o,d,n,sp,len,N,w)=>{const s=V.norm(V.cross(n,d));for(let k=0;k<N;k++){const u=k/(N-1)*2-1,dd=V.norm(V.add(d,V.mul(s,u*sp))),l=len*rr(.85,1.05);for(let j=0;j<3;j++)stroke(V.add(o,V.mul(dd,l*(.2+.3*j))),n,dd,l*.5,w*(.7+.35*j),vary(F[0],8),vary(F[1],6),{k:K.FISH,lift:rr(.1,.5),x:X(),br:j==2?8+(rnd()*4|0):undefined})}};
  const at=(s,y,z)=>[(.35-s)*L,y*L,z*L];
  for(const q of[-1,1]){fan(at(.24,-.03,q*.088),V.norm([-.55,-.10,q*.85]),V.norm([0,1,q*.12]),.50,.155*L,8,.024*L+.006);fan(at(.52,-.05,q*.055),V.norm([-.8,-.1,q*.6]),V.norm([0,1,q*.1]),.40,.10*L,6,.02*L+.005)}
  // tail: tall forked fan, leaning so it can be read from above
  for(let k=0;k<13;k++){const u=k/12*2-1,l=L*(.19+.11*Math.abs(u)),d=V.norm([-1,u*.72,u*.30]);for(let j=0;j<3;j++)stroke(V.add(at(.86,0,0),V.mul(d,l*(.18+.32*j))),V.norm([0,-.38,.92]),d,l*.52,.024*L+.007,vary(F[0],8),vary(F[1],6),{k:K.FISH,lift:rr(.1,.5),x:X(),br:j==2?8+(rnd()*4|0):undefined})}
  for(let k=0;k<17;k++){const u=k/16,s=.27+u*.30,h=.085*(1-.55*u),d=V.norm([-.75,.8,.10]);stroke(V.add(at(s,H(s)/L*.9,0),V.mul(d,h*L*.5)),[0,.25,.97],d,h*L*1.2,.026*L,vary(F[0],8),vary(F[1],6),{k:K.FISH,lift:.3,x:X()})}
  for(const q of[-1,1]){stroke(at(.052,.030,q*.052),V.norm([.3,.75,q*.7]),[1,0,0],.030*L,.026*L,'#33303C','#1E2C40',{k:K.FISH,lift:.9,x:X(),br:12});stroke(at(.008,-.012,q*.025),V.norm([.5,.6,q*.6]),V.norm([.6,-.2,q*.8]),.055*L,.007*L+.003,F[0],F[1],{k:K.FISH,lift:.5,x:X()})}
}
function fry(){for(let i=0;i<22;i++){const x=2.1+gauss()*.36,z=1.05+gauss()*.2,y=-.35+gauss()*.12,a=-2.75+gauss()*.18;for(let k=0;k<2;k++)stroke([x,y,z+k*.006],[0,1,0],[Math.cos(a),0,Math.sin(a)],.105,.021,vary('#E6E3BE',6),vary('#5D98A2',6),{k:K.WEED,lift:.6,x:[x,z,.6,i*.4],br:14})}}
const HP=t=>[lerp(-3.5,2.9,t)+.12*Math.sin(t*9),lerp(2.55,-.75,t)-.45*Math.sin(t*3.1)],HN=11;  // the hare's line, and its bounds
function prints(){for(let i=0;i<HN;i++){const t=i/(HN-.5),[x,z]=HP(t),[x2,z2]=HP(t+.01),d=V.norm([x2-x,0,z2-z]),r=[-d[2],0,d[0]];
    for(const[f,s,l]of[[.17,.058,.115],[.14,-.062,.115],[-.07,.014,.065],[-.19,-.012,.065]]){const px=x+d[0]*f+r[0]*s,pz=z+d[2]*f+r[2]*s,g=ground(px,pz);
      for(let k=0;k<5;k++)stroke([px+rr(-.012,.012),g,pz+rr(-.012,.012)],[0,1,0],V.norm(V.add(d,[gauss()*.15,0,gauss()*.15])),l*rr(.8,1.15),.036,vary('#A9B4DA',6),vary('#7F90C4',6),{k:K.SNOW,lift:.75,x:[g,0,t,0],br:12+(k%4)});
      stroke([px+.03,g,pz+.012],[0,1,0],d,l*.9,.014,'#FFFDF4','#BAC6E6',{k:K.SNOW,lift:.9,x:[g,0,t,0],br:13})}}}
// a brown hare. local axes: x forward, y up; aux.x = which limb a stroke belongs to
function hareBody(){const o={w:.017,l:.055,cover:8,jit:.25,lift:.25};const part=(id,fn)=>{const a=ST.n;fn();for(let i=a;i<ST.n;i++)ST.f[i*FL+15]=id};
  const fur=(p,n)=>n[1]<-.35?['#F1E4CC','#A3A6C6']:noise(p[0]*30,p[1]*30,p[2]*30)>.15?['#D2A878','#867A98']:['#B0855A','#665A7C'];
  part(0,()=>{layMesh(blob([-.01,.004,0],[.150,.056,.052],d=>.14*d[0]*-1,[-1,0,0],10,14),fur,o);layMesh(blob([-.105,-.002,0],[.080,.074,.066],null,[-1,-.3,0],8,12),fur,o);
    for(let i=0;i<9;i++)stroke([-.20+rr(-.012,.012),.045+rr(-.012,.02),rr(-.014,.014)],[-.3,.5,.8],V.norm([-.6,.8,0]),.055,.022,'#FFFAF0','#C3CBE4',{lift:.6})});
  part(1,()=>{layMesh(blob([.045,.012,0],[.062,.043,.036],null,[1,-.2,0],8,12),(p,n)=>p[0]>.085?['#E3C8A0','#9A90AC']:fur(p,n),o);
    stroke([.052,.028,.034],[0,.3,1],[1,0,0],.017,.015,'#2B2430','#2A2640',{lift:.9,br:12});stroke([.092,.006,.012],[.5,.3,.8],[0,1,0],.014,.012,'#6A4A48','#4A4060',{lift:.8,br:12})});
  part(2,()=>{for(const[z,a]of[[-.016,.16],[.018,-.12]])for(let j=0;j<6;j++){const d=V.norm([-.55+a,.95,0]),q=V.mul(d,.012+j*.042);stroke([q[0],q[1],z],[.1,.2,1],d,.088,[.026,.038,.044,.042,.034,.022][j],j>4?'#4E3E4C':vary(a>0?'#B68C62':'#D6AE82',6),j>4?'#38324F':vary(a>0?'#6D6287':'#897E9E',6),{lift:.4+j*.05})}});
  part(7,()=>{for(let i=0;i<26;i++)stroke([rr(-.03,.045),rr(-.02,.055),rr(-.03,.034)],V.norm([.1,.5,rr(.2,1)]),V.norm([.62,.70,0]),.075,.026,vary('#C0976A',9),vary('#73688A',7),{lift:rr(.1,.4)})});
  const leg=(id,len,w,z)=>part(id,()=>{for(let j=0;j<4;j++)for(let k=0;k<2;k++)stroke([(k-.5)*w*.5,-len*(j+.5)/4,z],[.1,.1,1],[0,-1,0],len/4*1.9,w*(1.15-.18*j),vary('#BE9468',7),vary('#71668A',6),{lift:.35+k*.1})});
  leg(3,.175,.036,.034);leg(4,.175,.036,-.034);
  const hind=(id,z)=>part(id,()=>{for(let k=0;k<3;k++)stroke([rr(-.012,.012),-.050,z],[0,.1,1],V.norm([-.25,-1,0]),.150,.070-k*.008,vary('#C49A6C',7),vary('#75698C',6),{lift:.35+k*.1});for(let k=0;k<2;k++)stroke([.0,-.112-k*.024,z],[0,.2,1],V.norm([.45+k*.35,-.75,0]),.150,.034,vary('#D0A87C',6),vary('#83789A',6),{lift:.5+k*.1})});
  hind(5,.050);hind(6,-.050)}
let PRINTS,HARE,ROBIN,RC;

function buildWorld(){seed(20261228);for(const s of STEPS)s()}

const STEPS=[()=>{seed(20261228);snowfield(0)},()=>snowfield(1),()=>snowfield(2),()=>snowfield(3),()=>{record(hareTracks);underwater()},()=>{ice();FISH.forEach((f,i)=>carp(i,f));fry()},willow,()=>{wall();saplings()},reeds,rose,jetty,
  ()=>{seed(77);PRINTS=record(prints);HARE=record(hareBody);seed(6);FOX=record(foxBody);seed(5)}];
// what the hand may clear, and the order in which the wind covers it again
const CAN=(x,z)=>sstep(.02,-.14,pondSD(x,z)+.05*noise(x*3,z*3)),FRONT=(x,z)=>Math.min(6.5,x+2.9+.75*noise(x*.7,z*3.2,3)+.35*noise(x*2.6,z*7,9));
const packParts=()=>({P:[PRINTS.f,PRINTS.n],H:[HARE.f,HARE.n],R:[ROBIN.f,ROBIN.n],F:[FOX.f,FOX.n],RC}),takeParts=m=>{PRINTS=asBuf(...m.P);HARE=asBuf(...m.H);ROBIN=asBuf(...m.R);FOX=asBuf(...m.F);RC=m.RC};
const LOWLAND=.12;                                // ground lower than this can be laid bare
const SNOWS=true,WATERY=()=>false;                  // what falls from a cloud here, and where it meets water
const FRAME=[1.24,.075];                            // closest view on a wide screen, and how far the picture sits below the middle
