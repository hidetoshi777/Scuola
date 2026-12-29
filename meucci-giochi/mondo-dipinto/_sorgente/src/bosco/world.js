// ================= the place: an old chestnut on the side of Etna, in November =================
const SUN=V.norm([-.66,.62,.30]);
const EYE=[.15,15.2,14.7], AIM=[-.02,.85,-.42];
const BOX={x0:-4.6,z0:-3.7,x1:4.9,z1:3.6,nx:240,nz:186};
const LOWLAND=9, FRAME=[1.42,.0,-.12];
const SNOWS=false,WATERY=()=>false;                  // what falls from a cloud here, and where it meets water
LOOSE.crumb=.075;const DAPPLE=.93;
const P={leafL:['#C8954F','#D9B566','#A9743F','#BC8C50','#93643F','#CBAA6E','#B5793F','#DCC07C'],leafS:['#7F6070','#8E7480','#6C4C66','#7A5C6A','#624A64','#87737E','#745062','#958088'],
  mossL:['#98A35A','#87965A','#A8AC63','#7C8B55'],mossS:['#4A6468','#42596A','#566A68'],soilL:['#8E7460','#7E6656','#9C826A'],soilS:['#574A66','#4C4160','#62546C'],
  lavaL:['#94838A','#7E7079','#A8968F'],lavaS:['#4C4668','#403C60','#585272']};
const leafC=()=>{const i=rnd()*8|0;return[P.leafL[i],P.leafS[i]]}, snowTint=leafC;
function isleSD(x,z){const u=x/4.92,v=(z-.10)/3.98,r=Math.hypot(u,v),a=Math.atan2(v,u);return (r-(1+.045*Math.sin(2*a+.5)+.035*Math.sin(3*a+2)+.03*Math.sin(5*a+1)+.018*Math.sin(9*a+3)))*4.2}
const CC=[.20,1.00];
function clearSD(x,z){const u=(x-CC[0])/3.15,v=(z-CC[1])/1.80,r=Math.hypot(u,v),a=Math.atan2(v,u);return (r-(1+.08*Math.sin(2*a+2)+.07*Math.sin(3*a+1)+.05*Math.sin(5*a)+.03*Math.sin(8*a+2)))*1.8}
const OLD=[-2.45,-1.70], YNG=[3.15,-2.05], NEST=[1.30,1.10], LOG=[[2.75,2.02],[4.12,1.02]];
const wallZ=x=>-1.62+.10*Math.sin(x*2+1)-.05*x;
function ground(x,z){const e=isleSD(x,z);let y=.06*noise(x*.7+9,z*.8)+.03*Math.sin(x*1.4+z*1.9)+.10*sstep(0,1.2,clearSD(x,z));
  y+=.24*Math.exp(-((x-OLD[0])**2+(z-OLD[1])**2)/1.1)+.12*Math.exp(-((x-YNG[0])**2+(z-YNG[1])**2)/.4)+.16*sstep(-.6,-2.6,z);
  return y-.62*sstep(-.62,.30,e+.09*noise(x*1.3+2,z*1.5))**2}
// leaves gather in drifts, and there is one heap that is a little too round
const baseSnow=(x,z)=>.140+.030*noise(x*1.3,z*1.5+5)+.022*noise(x*3.6,z*3.9,2)+.135*Math.exp(-((x-NEST[0])**2+(z-NEST[1])**2)/.085);
const surf=(x,z)=>ground(x,z)+baseSnow(x,z);
const CAN=(x,z)=>sstep(.10,-.12,clearSD(x,z)+.08*noise(x*3,z*3));
const FRONT=(x,z)=>clamp((x*.34+z*.55)+2.7+.95*noise(x*1.1,z*1.4,3)+.55*noise(x*3.2,z*3.6,9),0,6.3);
// ---------- 1. the leaves ----------
function litter(part){if(part===0){const n=150,a=i=>-5.4+10.8*i/n,b=j=>-4.6+9.4*j/n;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(isleSD(a(i+.5),b(j+.5))+.16*fbm(a(i)*2.3,b(j)*2.3)>-.42)continue;for(const[u,v]of[[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]]){const x=a(u),z=b(v),g=ground(x,z);under([x,g,z],gNormal(ground,x,z),'#A87E50','#644E68',{k:K.SNOW,x:[g,0,0,0]})}}}
  const lay=(N,L,W,lift,tilt)=>{N*=Q;for(let i=0;i<N;i++){const x=rr(-5.5,5.5),z=rr(-4.7,4.8),e=isleSD(x,z),ed=e+.20*fbm(x*2.3,z*2.3);if(ed>-.02)continue;if(ed>-.35&&rnd()<sstep(-.42,.05,ed)*.72)continue;
      const g=ground(x,z),n0=gNormal(ground,x,z),n=V.norm(V.add(n0,[gauss()*tilt,0,gauss()*tilt])),an=rr(0,6.283),q=rr(.75,1.25),edge=sstep(-.7,-.05,ed);if(W<.05&&edge>.75)continue;
      // drifts: golden where the crown has just let go, browner further out, a little green still
      const v=noise(x*.75+2,z*.9,4)+.35*noise(x*2.2,z*2.6,8)+gauss()*.30;let c=v>.30?[pick(['#D9B566','#DCC07C','#CFA65A']),pick(['#87707E','#8E7C88'])]:v>-.12?[pick(['#C8954F','#BC8C50','#CBAA6E','#B8864E']),pick(['#7A5C70','#73586C','#80707F'])]:[pick(['#A57C50','#936D4C','#A98358','#86624C']),pick(['#66496A','#5C4664','#6C4C66'])];
      if(rnd()<.045)c=[pick(['#AFAA5C','#9DA058']),pick(['#5E6A70','#566870'])];if(edge>.45&&rnd()<.36)c=rnd()<.6?[pick(P.soilL),pick(P.soilS)]:[pick(P.mossL),pick(P.mossS)];
      const drE=edge>.40&&rnd()<.72;
      const t=V.norm(V.cross(n,[Math.cos(an),.0,Math.sin(an)]));stroke([x,g,z],n,t,L*q*(drE?1+edge*.25:1),W*q*(1+edge*.5),vary(c[0],8,3),vary(c[1],7,5),{k:K.SNOW,lift:lift*rr(.3,1.3),x:[g,0,0,0],br:drE?8+(rnd()*4|0):(W<.09&&rnd()<.72?(rnd()<.5?16:12)+(rnd()*4|0):undefined)})}};
  if(part===0)lay(26000,.36,.115,.12,.06);if(part===1)lay(34000,.205,.074,.30,.20);if(part===2)lay(30000,.150,.050,.48,.30);
  if(part===3)for(let i=0;i<13000*Math.max(.7,Q);i++){const x=rr(-3.4,3.4),z=rr(-1.0,3.1);if(clearSD(x,z)>.4)continue;const g=ground(x,z),nn=V.norm([gauss()*1.1,.75,gauss()*1.1]),t=V.norm(V.cross(nn,[gauss(),gauss(),gauss()])),c=leafC(),q=rr(.7,1.2);stroke([x,g+rr(0,.05),z],nn,t,.140*q,.048*q,vary(c[0],8,3),vary(c[1],8,5),{k:K.CRUMB,lift:rr(.2,.6),x:[g,0,0,0],br:12+(i&3)})}}
// ---------- 2. the wood floor ----------
const mossK=(x,z)=>{const a=x+.38*noise(x*1.7,z*1.9,31),b=z+.32*noise(x*1.8+5,z*1.7,37);return noise(a*.95+4+b*.4,b*1.15-a*.3,2)+.34*noise(a*2.7,b*3.1,7)-.02};
function floor(part){if(part===0){const n=80,a=i=>-3.6+7.4*i/n,b=j=>-1.2+4.5*j/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(clearSD(a(i+.5),b(j+.5))>.35)continue;for(const[u,v]of[[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]]){const x=a(u),z=b(v);under([x,ground(x,z)-.004,z],gNormal(ground,x,z),'#87775A','#51506A',{k:K.STATIC})}}
    for(let i=0;i<30000;i++){const x=rr(-3.6,3.7),z=rr(-1.2,3.2),s=clearSD(x,z);if(s>.3)continue;const m=mossK(x,z),an=noise(x*.8,z*.8)*2+gauss()*.6,q=rr(.6,1.4),fine=i>=10000;const c=m>.02+gauss()*.16?[pick(P.mossL),pick(P.mossS)]:rnd()<.10?leafC():[pick(P.soilL),pick(P.soilS)];
      stroke([x,ground(x,z),z],gNormal(ground,x,z),[Math.cos(an),0,Math.sin(an)],(fine?.10:.22)*q,(fine?.038:.075)*q,vary(c[0],8),vary(c[1],7),{k:K.STATIC,lift:(fine?.25:.08)*rr(.4,1.2),br:fine&&rnd()<.5?12+(i&3):undefined})}}
  if(part===1){ // moss has a pile; a thin grass comes up through it
    const N=9000*Math.max(.62,Q);for(let i=0;i<N;i++){const x=rr(-3.4,3.4),z=rr(-1.05,2.95),s=clearSD(x,z),m=mossK(x,z);if(s>-.02||m<.0)continue;const g=ground(x,z),tall=noise(x*2.1+1,z*2.4,6)>.30,h=tall?rr(.08,.17):rr(.022,.045),ln=gauss()*.5+.1,c=tall?[pick(['#A9B062','#BDB772','#96A458']),pick(['#566E6C','#4B656A'])]:[pick(P.mossL),pick(P.mossS)];
      stroke([x+ln*h*.4,g+h*.5,z],[0,.3,1],V.norm([ln,1,0]),h*1.1,tall?.014:.024,vary(mixc(c[0],'#C6C27C',rnd()*.35),8),vary(c[1],6),{k:K.BLADE,lift:rr(.1,.5),x:[rr(.15,.5),0,h*.5,x*2+rr(0,2)],br:16+(rnd()*4|0)})}
    // cyclamen, in small companies
    for(const[cx,cz,n]of[[-1.75,.55,7],[-.35,2.20,6],[2.05,.42,6],[-2.35,1.55,4]])for(let i=0;i<n;i++){const x=cx+gauss()*.24,z=cz+gauss()*.15;if(clearSD(x,z)>-.1)continue;const g=ground(x,z),w=rr(.38,.58),ph=x*2+i,L=[pick(['#7F9A64','#8CA36C']),'#46646C'];
        for(let j=0;j<2;j++){const a=rr(0,6.28),l=rr(.05,.09);stroke([x+Math.cos(a)*l,g+.035,z+Math.sin(a)*l],V.norm([Math.cos(a)*.3,1,.3]),[Math.cos(a),0,Math.sin(a)],.080,.066,vary(L[0],6),L[1],{k:K.BLOOM,lift:.3,x:[w-.15,0,.035,ph],br:12+j});stroke([x+Math.cos(a)*l,g+.040,z+Math.sin(a)*l],V.norm([Math.cos(a)*.3,1,.3]),[Math.cos(a),0,Math.sin(a)],.046,.022,'#BFCBAA','#7E95A0',{k:K.BLOOM,lift:.6,x:[w-.15,0,.035,ph],br:13})}
        const h=rr(.12,.19);for(let j=0;j<2;j++)stroke([x,g+h*(.25+.5*j),z],[0,.2,1],[.06,1,0],h*.58,.010,'#B07F7C','#6E5270',{k:K.BLADE,lift:.2,x:[w,0,h*(.25+.5*j),ph]});for(let k=0;k<5;k++){const a=k*1.257+ph,d=V.norm([Math.cos(a)*.55,1,Math.sin(a)*.4]);stroke(V.add([x,g+h,z],V.mul(d,.030)),V.norm([-Math.cos(a)*.3,.2,1]),d,.066,.026,vary(pick(['#D98DA6','#E3A3B8','#CC7C9A']),6),vary('#8A5C8A',6),{k:K.BLOOM,lift:.5+.05*k,x:[w,0,h,ph],br:12+(k&3)})}stroke([x,g+h-.004,z+.01],[0,-.1,1],[1,0,0],.030,.018,'#A64E78','#6E3C68',{k:K.BLOOM,lift:.9,x:[w,0,h,ph],br:12})}}}
// ---------- 3. mushrooms, burs, nuts ----------
function mushroom(x,z,r,h,kind,tilt=0){const g=ground(x,z),C={porcino:[['#B27C50','#6E4C62'],['#94603F','#573E5C'],['#C99A68','#86667A']],chiodino:[['#CFA05C','#86687A'],['#B98548','#70566E'],['#DDBB7C','#94788A']],rosso:[['#C6503F','#6E2F50'],['#B04038','#5E2A4A'],['#D9705A','#85405C']]}[kind],fat=kind==='porcino'?.50:.22,top=[x+tilt*h,g+h,z];
  layMesh(tube(t=>[x+tilt*h*t*t,g-.02+(h+.02)*t,z],t=>r*fat*(1.15-.35*t+(kind==='porcino'?.25*Math.sin(Math.PI*(1-t)*.8):0)),6,10),(p,n)=>noise(p[0]*30,p[1]*12,p[2]*30)>.2?['#EFE2C8','#A39AB6']:['#DCC8A6','#8E86A6'],{w:.018,l:.05,cover:5.5});
  layMesh(blob([top[0],top[1]+r*.05,top[2]],[r,r*(kind==='rosso'?.50:.62),r],d=>d[1]<0?-.32*-d[1]:.05*noise(d[0]*4,d[1]*4,d[2]*4+x),[.6,.1,.5],9,16),(p,n)=>n[1]<-.15?['#E6D3A6','#8F829E']:n[1]>.72&&n[0]<.15?C[2]:noise(p[0]*14,p[1]*14,p[2]*14)>.12?C[0]:C[1],{w:.028*Math.min(1.2,.5+r*5),l:.075*Math.min(1.2,.5+r*5),cover:6,jit:.35});
  stroke([top[0]-r*.34,top[1]+r*.50,top[2]+r*.30],V.norm([-.5,.8,.4]),[1,.2,.3],r*.5,r*.17,mixc(C[2][0],'#FFF4DC',.55),C[2][1],{lift:.6,br:12});
  if(kind==='rosso')for(let i=0;i<13;i++){const a=i*2.4,s=Math.sqrt((i+.5)/13)*.88,d=[Math.cos(a)*s,Math.sqrt(1-s*s)*.50,Math.sin(a)*s];stroke(V.add(top,V.mul(d,r*1.03)),V.norm([d[0],d[1]*3,d[2]]),[1,0,.2],r*.17,r*.14,'#FBF3E2','#BDB6CE',{lift:.8,br:12+(i&3)})}}
function nut(p,r,k,X,yaw=0){const c=Math.cos(yaw),s=Math.sin(yaw);layMesh(blob(p,[r,r*.78,r*.86],null,[.2,1,.1],7,11),(q,n)=>n[1]>.86?['#D9BE94','#8E7F98']:n[0]<-.1&&n[1]>.1?['#A8623F','#5E3550']:['#824630','#4A2B48'],{w:.018,l:.045,cover:6,k,x:X,lift:.15});stroke(V.add(p,[-r*.36,r*.42,r*.56]),V.norm([-.45,.55,.7]),[c,.3,s],r*.62,r*.20,'#E9C49C','#8A6076',{k,x:X?X():undefined,lift:.8,br:12})}
// a bur: all spines. split=1 when it has opened on its nuts
function bur(p,r,split,k,X){const C=[['#B5B25C','#66746C'],['#C9BE74','#7A8078'],['#9A9C4E','#566866']],D=[['#B99258','#6E5A6E'],['#CDAE74','#827084']],T=split?D:C;const x=()=>X?X():undefined;
  if(!split)layMesh(blob(p,[r*.70,r*.66,r*.70],null,[0,1,0],6,9),()=>['#8E8F4C','#4E5E62'],{w:.03,l:.05,cover:3.6,k,x:X});
  else{layMesh(blob([p[0],p[1]-r*.25,p[2]],[r*.95,r*.42,r*.80],d=>d[1]>.2?-.35:0,[1,0,0],6,10),(q,n)=>n[1]>.5?['#E6D8B4','#A294AC']:D[0],{w:.026,l:.05,cover:4.5,k,x:X});nut([p[0]-r*.36,p[1]+r*.02,p[2]+r*.05],r*.44,k,X,.3);nut([p[0]+r*.38,p[1]+r*.00,p[2]-r*.06],r*.42,k,X,-.4)}
  const N=Math.round((split?120:150)*Math.max(.7,Q));for(let i=0;i<N;i++){const y=split?lerp(-.75,.28,(i+.5)/N):1-2*(i+.5)/N,s=Math.sqrt(1-y*y),a=i*2.3999,d=V.norm([Math.cos(a)*s+gauss()*.22,y+gauss()*.22,Math.sin(a)*s+gauss()*.22]),n=V.norm(V.cross(d,V.cross([-.1,.72,.69],d))),b=split?V.add(p,[d[0]*r*.86,(d[1]-.1)*r*.55,d[2]*r*.74]):V.add(p,V.mul(d,r*.78));stroke(b,n,d,r*.62,.0085,vary(pick(T)[0],10),vary(pick(T)[1],8),{k,x:x(),lift:rr(.2,.6),br:rnd()*8|0})}}
const MUSH=[];
function finds(){const m=(x,z,r,h,k,t)=>{MUSH.push([x,z,r]);mushroom(x,z,r,h,k,t)};
  m(-1.10,1.35,.155,.17,'porcino',.1);m(-.84,1.52,.10,.11,'porcino',-.1);m(-1.32,1.62,.075,.085,'porcino',.2);
  m(2.30,1.30,.13,.15,'porcino',-.12);m(2.52,1.12,.085,.10,'porcino',.15);
  m(-2.10,.95,.105,.19,'rosso',.1);m(-1.92,1.14,.070,.12,'rosso',-.15);
  for(const[cx,cz,n]of[[-.55,-.05,11],[1.72,-.22,9],[.30,2.35,9]])for(let i=0;i<n;i++){const a=i*2.4,q=.045*Math.sqrt(i+.3);m(cx+Math.cos(a)*q*1.25,cz+Math.sin(a)*q,rr(.036,.060),rr(.09,.16),'chiodino',Math.cos(a)*.35)}
  for(const[x,z,r,s]of[[.05,.62,.090,1],[.36,1.62,.080,1],[-.42,.98,.074,0],[-1.62,2.02,.082,1],[1.02,.30,.080,1],[2.02,2.05,.076,1],[-2.62,.62,.074,0],[1.62,1.80,.070,0]])bur([x,ground(x,z)+r*(s?.55:.72),z],r,s,K.STATIC);
  for(const[x,z]of[[.20,.52],[-.06,.50],[.52,1.74],[.62,1.48],[-1.44,2.12],[1.18,.42],[.88,.18],[2.16,2.14],[-.20,1.10],[-2.44,.72],[1.45,.62]])nut([x,ground(x,z)+.028,z],rr(.034,.042),K.STATIC,null,rr(0,3));
  // twigs, small stones
  for(let i=0;i<34;i++){const x=rr(-3,3),z=rr(-.8,2.7);if(clearSD(x,z)>-.15)continue;const a=rr(0,3.14),l=rr(.12,.34);stroke([x,ground(x,z)+.012,z],[0,1,.1],[Math.cos(a),0,Math.sin(a)],l,.017,vary('#8A7060',8),vary('#4E4460',6),{lift:.4,br:rnd()*8|0})}
  for(let i=0;i<16;i++){const x=rr(-2.9,2.9),z=rr(-.7,2.6);if(clearSD(x,z)>-.1)continue;const r=rr(.03,.06),y=ground(x,z),C=[pick(P.lavaL),pick(P.lavaS)];layMesh(block([x,y+r*.4,z],[r,0,r*.3],[0,r*.6,0],[-r*.25,0,r*.8],.25),()=>C,{w:.022,l:.055,cover:4})}}
// ---------- 4. the two chestnuts ----------
const LEAVES={lit:[['#E2BE66','#DDB45A','#E8CB82','#C9B464'],['#C99850','#BE8B48','#CFA95E','#B9A052'],['#9C6F40','#A87C48','#8C6540','#94864A']],sha:[['#8C7480','#94808A'],['#785C70','#80687A'],['#5C4664','#664E68']]};
const BARK=[['#B7A492','#746C8C'],['#97857A','#5A5476'],['#75665F','#433F60']];
function oldTree(){const g=surf(OLD[0],OLD[1])-.14;tree(OLD[0],OLD[1],1.50,[1.85,1.05,1.30],[[0,.78,-.10,.42],[-.62,.52,.10,.40],[.60,.56,.05,.40],[.02,.34,.60,.38],[-.40,.18,.60,.33],[.52,.18,.55,.34],[.05,.95,-.45,.36],[-.86,.12,-.12,.33],[.92,.16,-.08,.33],[-.30,.95,.22,.32],[.36,.90,.25,.33],[-.50,.30,-.60,.36],[.55,.35,-.60,.36]],
    {lean:.12,r:.50,flute:.13,foot:.62,nv:40,bark:BARK,bw:.036,bl:.21,moss:1,quick:5,...LEAVES,leaves:950,leaf:[.12,.19,.040,.062],hang:1.2,fruit:2,hangFruit:(p,k,X)=>bur(p,.080,0,k,X),
     hollow:p=>{const x=p[0]-OLD[0]-.05,y=p[1]-g;if(p[2]<OLD[1])return null;const w=.20*Math.sqrt(Math.max(0,1-((y-.36)/.36)**2))+.02*noise(p[1]*14,1),q=Math.abs(x);return q<w-.03?[noise(p[0]*9,p[1]*5)>.1?'#4C3D50':'#3C3348','#2C2842']:q<w+.035?['#C7B49C','#847C98']:null}})}
const youngTree=()=>tree(YNG[0],YNG[1],1.05,[.92,.80,.80],[[0,.85,0,.52],[-.58,.42,.15,.46],[.58,.45,.10,.46],[0,.25,.58,.48],[.1,.5,-.55,.46]],{lean:-.10,r:.105,flute:.08,bark:BARK,quick:7,...LEAVES,leaves:950,leaf:[.12,.18,.038,.058],hang:1.2,fruit:2,hangFruit:(p,k,X)=>bur(p,.076,0,k,X)});
// ---------- 5. wall, log, basket, posts ----------
const POSTS=[[-4.12,.98,.52],[-3.22,.60,.50]];
function things(){for(let r=0;r<3;r++)for(let x=.10+r*.07;x<4.25;){const w=rr(.13,.24),h=rr(.105,.14),z=wallZ(x)+rr(-.03,.03),y=ground(x,z)+.06+r*.135;if(isleSD(x,z)<-.35&&!(r===2&&noise(x*2,4)>.15)){const C=r===2&&rnd()<.6||rnd()<.12?[pick(P.mossL),pick(P.mossS)]:[pick(P.lavaL),pick(P.lavaS)],a=rr(-.12,.12);layMesh(block([x+w*.5,y,z],[w*.52,rr(-.01,.01),a*w],[0,h*.52,0],[-a*.1,0,.11],.13),(p,n)=>n[1]>.6&&rnd()<.4?[pick(P.mossL),pick(P.mossS)]:C,{w:.034,l:.085,cover:4.6})}x+=w*.98}
  // the fallen trunk, with shelves of fungus
  const A=LOG[0],B=LOG[1],ya=surf(A[0],A[1])+.05,yb=surf(B[0],B[1])+.02,pa=t=>[lerp(A[0],B[0],t),lerp(ya,yb,t)+.02*Math.sin(t*6),lerp(A[1],B[1],t)];layMesh(tube(pa,(t,a)=>.175*(1+.08*Math.sin(a*5+t*4)+.05*Math.sin(a*11))*(1-.12*t),16,18),(p,n)=>n[1]>.45&&noise(p[0]*3,p[2]*3,4)>-.15?[pick(P.mossL),pick(P.mossS)]:noise(p[0]*6,p[1]*9,p[2]*6)>.05?BARK[0]:BARK[1],{w:.034,l:.16,cover:5.5,jit:.12});
  const d=V.norm(V.sub(pa(0),pa(1)));for(let i=0;i<70;i++){const q=Math.sqrt(rnd())*.165,a=rr(0,6.28),u=V.norm(V.cross(d,[0,1,0])),v=V.cross(u,d);stroke(V.add(pa(0),V.add(V.mul(u,Math.cos(a)*q),V.mul(v,Math.sin(a)*q))),d,V.add(V.mul(u,-Math.sin(a)),V.mul(v,Math.cos(a))),.07,.018,vary(q>.13?'#A48A72':'#DCC49A',7),vary('#8A7C96',6),{lift:.3})}
  for(const[t,r]of[[.28,.075],[.36,.055],[.62,.070],[.70,.05]]){const p=pa(t),e=V.norm([.45,0,.9]);for(let k=0;k<2;k++)layMesh(blob(V.add(p,[e[0]*.17,.02+k*.06,e[2]*.17]),[r*(1-.2*k),r*.22,r*(1-.2*k)],null,[1,0,0],5,10),(q,n)=>n[1]>.3?(k?['#D9B27C','#8C7488']:['#C89A62','#7E667C']):['#F0E2C4','#A89CB6'],{w:.02,l:.05,cover:5})}
  // the basket somebody left half full
  const C=[-3.05,2.02],g=surf(C[0],C[1])-.05,rad=t=>.20+.055*t;for(let i=0;i<9;i++){const t=i/8,y=g+.02+t*.22;layMesh(tube(u=>[C[0]+Math.cos(u*TAU2+.5)*rad(t),y,C[1]+Math.sin(u*TAU2+.5)*rad(t)],u=>.016+.004*Math.sin(u*70+i*3.1),30,6),(p,n)=>(Math.floor((Math.atan2(p[2]-C[1],p[0]-C[0])+7)*4.4)+i)%2?['#C9A46E','#7E6C84']:['#A9834F','#65566E'],{w:.017,l:.06,cover:4.6})}
  layMesh(tube(u=>[C[0]+Math.cos(u*Math.PI)*.15,g+.24+.24*Math.sin(u*Math.PI),C[1]+.02+Math.cos(u*Math.PI)*.20],()=>.020,18,7),()=>['#C9A46E','#7E6C84'],{w:.017,l:.07,cover:6});under([C[0]-.2,g+.16,C[1]-.2],[0,1,0],'#7A5648','#4A3A54',{});under([C[0],g+.16,C[1]+.24],[0,1,0],'#7A5648','#4A3A54',{});under([C[0]+.2,g+.16,C[1]-.2],[0,1,0],'#7A5648','#4A3A54',{});for(let i=0;i<46;i++){const a=i*2.4,q=.205*Math.sqrt((i+.4)/46);nut([C[0]+Math.cos(a)*q,g+.19+.045*(1-q/.2)+rr(0,.012),C[1]+Math.sin(a)*q],.036,K.STATIC,null,a)}
  for(const[x,z,h]of POSTS){const g=surf(x,z)-.12;layMesh(tube(t=>[x+.03*t,g+(h+.12)*t,z],()=>.055,8,9),(p,n)=>n[1]>.7?['#C9B596','#8A82A0']:noise(p[0]*9,p[1]*3,p[2]*9)>0?BARK[0]:BARK[1],{w:.026,l:.14,cover:5.5,jit:.08})}
  layMesh(tube(t=>[lerp(POSTS[0][0]-.22,POSTS[1][0]+.30,t),lerp(surf(POSTS[0][0],POSTS[0][1])+.34,surf(POSTS[1][0],POSTS[1][1])+.30,t)-.02*Math.sin(t*3.1),lerp(POSTS[0][1]+.06,POSTS[1][1]+.06,t)],()=>.030,12,7),()=>BARK[0],{w:.024,l:.16,cover:5,jit:.08})}
const TAU2=Math.PI*2;
// ---------- 6. what grows at the edge ----------
function edges(){const G=[['#A8AE62','#566E6C'],['#C2B676','#7A7A8C'],['#94A058','#4B656A']],D=[['#D2B47A','#8A8098'],['#BE9C68','#786C88']],F=[['#9BA65A','#4C6870'],['#B8B066','#66747A'],['#C6A45C','#7C6878']];
  for(const[x,z,n,h]of[[-4.05,-.30,9,.62],[-.75,-1.75,10,.62],[.55,-2.35,9,.56],[3.75,.10,9,.58],[-3.90,2.45,7,.40],[1.75,-2.75,8,.48],[-1.75,3.12,8,.42],[2.35,2.95,8,.44]])if(isleSD(x,z)<-.4)fern(x,z,n,h,F);
  for(const[x,z,n,h,g]of[[-4.25,1.0,16,.30,1],[-1.0,3.35,16,.26,0],[1.2,3.40,18,.28,1],[3.4,2.55,16,.30,0],[4.35,.55,16,.32,1],[-3.6,-1.55,18,.34,0],[2.2,-2.75,18,.34,1],[-.2,-1.35,10,.22,0]])for(let i=0;i<n;i++){const X=x+gauss()*.24,Z=z+gauss()*.13;if(isleSD(X,Z)<-.35)stem(X,Z,h*rr(.5,1.1),.15+gauss()*.4,pick(g?G:D),.017)}}
// ---------- 7. the parts that move by themselves ----------
// hedgehog, nose to +x. 0 the coat, 1 head, 2..5 feet
function hogBody(){part(0,()=>{layMesh(blob([-.02,.105,0],[.165,.105,.122],null,[-1,.2,0],8,13),(p,n)=>n[1]<-.35?['#C9AC88','#7C6C88']:['#7E6450','#443A58'],{w:.034,l:.07,cover:4});
    const N=620;for(let i=0;i<N;i++){const y=1-1.32*(i+.5)/N,s=Math.sqrt(Math.max(0,1-y*y)),a=i*2.39996,d=[Math.cos(a)*s,y,Math.sin(a)*s];if(d[0]>.80)continue;const n=V.norm([d[0]/.165,d[1]/.105,d[2]/.122]),t=V.norm(V.add(V.mul(n,.75),[-.95,.22+gauss()*.15,gauss()*.28])),b=V.add([-.02,.105,0],[d[0]*.168,d[1]*.110,d[2]*.126]),sd=V.norm(V.cross(t,V.cross([-.1,.72,.69],t)));
      stroke(V.add(b,V.mul(t,.020)),n,t,.066,.0105,vary(i%3?'#6E5648':'#8C715A',8),vary('#3C3452',6),{lift:.35,br:rnd()*8|0});stroke(V.add(b,V.mul(t,.052)),n,t,.040,.0075,vary(i%4?'#E3CFA8':'#C4A47C',8),vary('#8E829C',6),{lift:.6,br:rnd()*8|0})}});
  part(1,()=>{const f=(p,n)=>n[1]>.3?['#C9A67E','#7E6A84']:['#E2C9A4','#978AA4'];layMesh(blob([.135,.082,0],[.062,.060,.064],null,[1,-.2,0],7,11),f,{w:.020,l:.045,cover:6});layMesh(blob([.196,.066,0],[.050,.026,.027],d=>-.25*Math.max(0,d[0]),[1,0,0],6,9),f,{w:.016,l:.038,cover:6});stroke([.244,.068,0],[.5,.6,.5],[0,0,1],.024,.022,'#35303C','#2A2842',{lift:.5,br:12});for(const s of[-1,1]){stroke([.170,.100,s*.042],V.norm([.3,.5,s]),[1,0,0],.017,.016,'#2B2836','#25263C',{lift:.35,br:12});stroke([.115,.128,s*.050],V.norm([.6,.5,s*.4]),[0,1,s*.5],.036,.034,'#B48A6C','#6E5872',{lift:.4,br:13})}});
  for(let k=0;k<4;k++)part(2+k,()=>{const x=k<2?.085:-.090,s=k&1?-1:1;for(let j=0;j<2;j++)stroke([x+.012*j,.024-.014*j,s*.070],j?[0,1,.2]:[0,.2,1],j?[1,0,0]:[.2,1,0],j?.052:.050,.026,vary('#B48E6E',6),vary('#6A5870',5),{lift:.3,br:12})})}
// snail: 0 shell, 1 body
function snailBody(){part(0,()=>{layMesh(blob([-.030,.062,0],[.052,.050,.034],null,[.3,1,0],7,12),(p,n)=>{const a=Math.atan2(p[1]-.062,p[0]+.030),r=Math.hypot(p[1]-.062,p[0]+.030);return Math.sin(a+r*190)>.2?['#D9B488','#8C7A96']:['#A6764F','#66506C']},{w:.013,l:.034,cover:7})});
  part(1,()=>{const C=()=>vary('#CDB694',6),D=()=>vary('#807692',5);for(let k=0;k<5;k++)stroke([-.075+k*.036,.013+(k===4?.012:0),0],[0,1,.1],V.norm([1,k>3?.5:0,0]),.062,.034-.004*Math.abs(k-2),C(),D(),{lift:.3,br:12});for(const s of[-1,1]){stroke([.100,.050,s*.012],[0,.2,1],V.norm([.6,1,s*.3]),.050,.006,C(),D(),{lift:.5});stroke([.112,.074,s*.016],[0,.5,1],[1,0,0],.010,.010,'#4A3E4C','#35304A',{lift:.7,br:12})}})}
// a jay, beak to +x: same joints as every bird here. 0 body, 1 2 wings, 3 head, 4 legs
function jayBody(){const W=['#D0AA98','#8C7894'],B=['#B78E80','#74627F'],K1=['#4A4452','#312F4A'],N=['#F4EEE2','#B4B4CE'],S=['#7FA8CC','#54749E'];part(0,()=>{layMesh(blob([0,.12,0],[.135,.066,.064],d=>.08*Math.max(0,d[0])-.14*Math.max(0,-d[0]),[1,0,0],9,14),(p,n)=>p[0]<-.075?N:n[1]>.3?B:W,{w:.024,l:.06,cover:6});for(let k=-2;k<3;k++)stroke([-.20,.122,k*.010],[0,1,0],V.norm([-1,.02,k*.12]),.15,.026,...K1,{lift:.4+.03*k});
    for(const s of[-1,1])for(let k=0;k<4;k++)stroke([-.010-k*.038,.142-k*.005,s*(.052-k*.007)],V.norm([0,.75,s]),V.norm([-1,-.05,-s*.12]),.11,.030,...[B,S,N,K1][k],{lift:.5+k*.1})});
  part(3,()=>{layMesh(blob([.135,.180,0],[.046,.044,.040],null,[1,0,0],7,11),(p,n)=>n[1]>.7?['#A07C74','#5E5070']:W,{w:.020,l:.042,cover:6});layMesh(blob([.105,.150,0],[.044,.048,.042],null,[.4,1,0],6,10),()=>W,{w:.022,l:.045,cover:4});layMesh(blob([.186,.176,0],[.030,.008,.008],null,[1,0,0],5,8),()=>K1,{w:.010,l:.028,cover:7});for(const s of[-1,1]){stroke([.158,.194,s*.031],V.norm([.25,.3,s]),[1,0,0],.013,.012,'#2B2836','#25263C',{lift:.25,br:12});stroke([.160,.166,s*.034],V.norm([.2,-.1,s]),[1,-.3,0],.044,.013,...K1,{lift:.3})}});
  for(const[id,s]of[[1,1],[2,-1]])part(id,()=>{const f=(x,z,l,w,dx,c,li)=>stroke([x,0,s*z],[0,1,0],V.norm([dx,0,s]),l,w,vary(c[0],5),vary(c[1],5),{lift:li});for(let k=0;k<4;k++)f(.02-k*.024,.08,.15,.036,.10-k*.10,B,.3+k*.06);for(let k=0;k<5;k++)f(.012-k*.026,.19,.16,.034,-.05-k*.18,k<1?S:k===2?N:K1,.35+k*.06);f(.024,.12,.12,.022,.02,S,.8)});
  part(4,()=>{for(const s of[-1,1])for(const n of[[0,0,1],[1,0,0]])stroke([.005,.020,s*.020],n,[0,1,0],.10,.010,'#A88878','#6A5870',{lift:.1})})}
let PRINTS,ROBIN=1,HOG,SNAIL,JAY,BURR,OPEN,NUT;
const packParts=()=>({H:[HOG.f,HOG.n],S:[SNAIL.f,SNAIL.n],J:[JAY.f,JAY.n],B:[BURR.f,BURR.n],O:[OPEN.f,OPEN.n],N:[NUT.f,NUT.n],C:[CAT.f,CAT.n]}),takeParts=m=>{HOG=asBuf(...m.H);SNAIL=asBuf(...m.S);JAY=asBuf(...m.J);BURR=asBuf(...m.B);OPEN=asBuf(...m.O);NUT=asBuf(...m.N);CAT=asBuf(...m.C);PRINTS={n:0,f:new Float32Array(0)}};
const STEPS=[()=>{seed(20271108);litter(0)},()=>litter(1),()=>{litter(2);floor(0)},()=>litter(3),()=>{seed(7);FRUITS=[];oldTree()},()=>{seed(17);youngTree();things()},()=>{seed(23);edges()},()=>{seed(31);floor(1)},()=>{seed(41);finds()},
  ()=>{seed(9);HOG=record(hogBody);SNAIL=record(snailBody);JAY=record(jayBody);CAT=record(catBody);BURR=record(()=>bur([0,0,0],.080,0,K.DYN));OPEN=record(()=>bur([0,0,0],.086,1,K.DYN));NUT=record(()=>nut([0,0,0],.038,K.DYN));PRINTS=new Buf(1);seed(5)}];
