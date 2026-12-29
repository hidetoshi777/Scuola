// ================= the place: a Sicilian courtyard at blue hour, behind green louvered shutters =================
const SUN=V.norm([-.64,.52,.30]);
const EYE=[2.9,13.5,14.6], AIM=[-.15,1.05,-.20];
const BOX={x0:-4.6,z0:-3.7,x1:4.9,z1:3.6,nx:32,nz:24};
const LOWLAND=9, FRAME=[1.36,.02,-.05];
const SNOWS=false, WATERY=()=>false;
// doorway, shutter hinges, lamp, perches
const WZ=-1.15, DX0=-1.18, DX1=.08, DMID=-.55, DY0=.48, DY1=2.26;
const HL=[DX0,DY0,WZ+.08], HR=[DX1,DY0,WZ+.08];
const LAMP=[-.55,1.38,-1.90], CHIMNEY=[.85,3.68,-2.12], CAT_SPOT=[.78,.56,-.32];
const POTS=[[-1.35,.56,-.32],[-1.95,.02,-.76],[1.38,.02,-.42],[1.92,.02,.46]];
const JAR=[-2.78,0,-.45], OLIVE=[2.72,0,-.42];
const TWO_PI=Math.PI*2;
const P={
  plasterL:['#EFE1C4','#E4D2B2','#DEC7A2','#F2E6CE'], plasterS:['#8D86A8','#7E799E','#968EB0','#847EA2'],
  lavaL:['#968A8E','#857B84','#A69896','#756E7C'], lavaS:['#4D496A','#434062','#575375','#3D3B5E'],
  stoneL:['#E4D5BC','#D7C6AC','#EDE0C8'], stoneS:['#8B84A4','#7C779A','#948DAC'],
  roofL:['#C7744E','#B66242','#D68A60','#BC6A46'], roofS:['#6C4A68','#5E4160','#7A5470'],
  soilL:['#9B7D63','#8B6E57','#A88A6C'], soilS:['#544764','#493E5C','#60516A'],
  mossL:['#8F9C5D','#7F8E58','#A1A968'], mossS:['#476268','#3F5864'],
};
const snowTint=()=>['#E8D8BE','#7A7FA0'];
function isleSD(x,z){const u=x/4.85,v=(z-.10)/3.85,r=Math.hypot(u,v),a=Math.atan2(v,u);return(r-(1+.042*Math.sin(2*a+1.2)+.036*Math.sin(3*a+2.6)+.028*Math.sin(5*a+.7)+.016*Math.sin(9*a+1.5)))*4.2}
const gardenK=(x,z)=>sstep(1.35,2.35,x+.25*Math.sin(z*1.6+.5)+.18*noise(x*1.2,z*1.2,4))*sstep(2.4,1.2,z);
function ground(x,z){const e=isleSD(x,z),gk=gardenK(x,z);
  let y=.02+.02*noise(x*.7+2,z*.8)+.10*gk+.06*sstep(-1.0,-2.6,z)*gk;
  return y-.58*sstep(-.62,.30,e+.09*noise(x*1.3+2,z*1.5))**2}
const baseSnow=()=>0, surf=ground, CAN=()=>0, FRONT=()=>0;
const H2=(i,j,k)=>{const s=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
// basalt slab pattern: slightly staggered flagstones with dark seams
function slab(x,z){const rz=Math.floor(z/.56),ox=(rz&1)*.34,fx=(x+ox)/.68,fz=z/.56,ix=Math.floor(fx),u=fx-ix,v=fz-rz;
  const seam=u<.055||u>.945||v<.065||v>.935;return[H2(ix,rz,1)*2-1,seam,H2(ix,rz,2)]}
// ---------- 1. courtyard basolato ----------
function courtyard(part){if(part===0){const n=110,a=i=>-5.3+10.6*i/n,b=j=>-4.4+8.8*j/n;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){const cx=a(i+.5),cz=b(j+.5);if(isleSD(cx,cz)+.16*fbm(a(i)*2.3,b(j)*2.3)>-.38)continue;
      if(cx>-2.52&&cx<1.52&&cz<-1.18&&cz>-2.92)continue;
      for(const[u,v]of[[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]]){const x=a(u),z=b(v),gk=gardenK(x,z);under([x,ground(x,z),z],gNormal(ground,x,z),gk>.5?'#8E755C':'#8E838A',gk>.5?'#4E4460':'#494668',{k:K.STATIC})}}}
  const lay=(N,L,W,lift)=>{N*=Q;for(let i=0;i<N;i++){const x=rr(-5.3,5.3),z=rr(-4.5,4.6),e=isleSD(x,z),ed=e+.20*fbm(x*2.3,z*2.3);
      if(ed>-.02)continue;if(ed>-.35&&rnd()<sstep(-.42,.05,ed)*.72)continue;
      if(x>-2.52&&x<1.52&&z<-1.18&&z>-2.92)continue;
      const g=ground(x,z),n=gNormal(ground,x,z,.05),q=rr(.68,1.32),edge=sstep(-.7,-.05,ed),gk=gardenK(x,z);
      if(W<.04&&edge>.75)continue;
      let c,ang=.04+gauss()*.18;
      if(gk>.55){c=noise(x*1.8,z*1.9,7)>.12?[pick(P.mossL),pick(P.mossS)]:[pick(P.soilL),pick(P.soilS)];ang=noise(x*.9,z*.9)*1.6+gauss()*.4}
      else{const[id,seam,tn]=slab(x,z);
        if(seam&&rnd()<.82){c=rnd()<.25?[pick(P.mossL),pick(P.mossS)]:['#5A5162','#343252']}
        else if(z>-.22&&z<1.15&&x>-1.55&&x<.45&&tn>.62){c=[pick(P.stoneL),pick(P.stoneS)]}
        else{const k=clamp(.5+.36*id+.20*noise(x*1.2,z*1.3,3));c=[mixc(P.lavaL[1],P.lavaL[2],k),mixc(P.lavaS[1],P.lavaS[2],k)]}
        ang=(tn>.5?.02:-.02)+gauss()*.12}
      const drE=edge>.35&&rnd()<.75;
      if(edge>.45&&rnd()<.35)c=gk>.4?[pick(P.mossL),pick(P.mossS)]:[pick(P.soilL),pick(P.soilS)];
      stroke([x,g,z],n,[Math.cos(ang),0,Math.sin(ang)],L*q*rr(.8,1.25)*(drE?1+edge*.25:1),W*q*(1+edge*.75),vary(c[0],6,3),vary(c[1],5,4),{k:K.STATIC,lift:lift*rr(.3,1.2),br:drE?8+(rnd()*4|0):undefined})}};
  if(part===0)lay(22000,.42,.105,.10);if(part===1)lay(24000,.24,.054,.24);if(part===2)lay(20000,.13,.028,.38)}
// helper for clean masonry boxes
const plaster=(p,n,bias=0)=>{const v=noise(p[0]*2.6,p[1]*2.4,p[2]*2.6)+bias,damp=sstep(.72,.05,p[1]);
  if(damp>.35&&rnd()<damp*.55)return[mixc(P.plasterL[2],'#BDA68C',damp*.65),mixc(P.plasterS[1],'#6E698C',damp*.5)];
  return v>.22?[P.plasterL[3],P.plasterS[2]]:v<-.25?[P.plasterL[2],P.plasterS[1]]:[P.plasterL[0],P.plasterS[0]]};
const stoneC=(p,n)=>{const v=noise(p[0]*5,p[1]*7,p[2]*5);return v>.2?[P.stoneL[2],P.stoneS[2]]:v<-.25?[P.stoneL[1],P.stoneS[1]]:[P.stoneL[0],P.stoneS[0]]};
const wallBox=(x0,x1,y0,y1,z0,z1,fn,o={})=>layMesh(block([(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[(x1-x0)/2,0,0],[0,(y1-y0)/2,0],[0,0,(z1-z0)/2],o.j||.015),fn,{w:o.w||.038,l:o.l||.14,cover:o.cover||4.8,jit:o.jit||.12,br:o.br});
// ---------- 2. Sicilian house shell ----------
function house(){const WT=.14, Y1=2.84, ZR=-2.96, XL=-2.55, XR=1.55;
  // front facade around the doorway [DX0..DX1] x [DY0..DY1]
  wallBox(XL,DX0,0,Y1,WZ-WT,WZ+.06,plaster);
  wallBox(DX1,XR,0,Y1,WZ-WT,WZ+.06,plaster);
  wallBox(DX0,DX1,DY1,Y1,WZ-WT,WZ+.06,plaster);
  wallBox(DX0,DX1,0,DY0,WZ-WT,WZ+.06,plaster);
  // limestone doorway architrave & sill (solid brush for crisp edges)
  const sb=()=>20+(rnd()*4|0);
  wallBox(DX0-.13,DX0+.01,DY0-.04,DY1+.12,WZ-.02,WZ+.11,stoneC,{w:.030,l:.13,cover:5.2,jit:.05,br:sb});
  wallBox(DX1-.01,DX1+.13,DY0-.04,DY1+.12,WZ-.02,WZ+.11,stoneC,{w:.030,l:.13,cover:5.2,jit:.05,br:sb});
  wallBox(DX0-.16,DX1+.16,DY1-.01,DY1+.16,WZ-.02,WZ+.13,stoneC,{w:.030,l:.14,cover:5.2,jit:.05,br:sb});
  wallBox(DX0-.18,DX1+.18,DY0-.07,DY0+.02,WZ-.06,WZ+.15,stoneC,{w:.028,l:.12,cover:5.2,jit:.05,br:sb});
  // side walls & back wall (seals the interior room)
  wallBox(XR-.12,XR,0,Y1,ZR,WZ+.02,plaster);
  wallBox(XL,XL+.12,0,Y1,ZR,WZ+.02,plaster);
  wallBox(XL,XR,0,Y1,ZR-.08,ZR+.06,plaster);
  // corner limestone quoins on front-right and front-left corners
  for(let i=0;i<7;i++){const y=.22+i*.37,w=i&1?.16:.24;wallBox(XR-w,XR+.02,y-.14,y+.14,WZ-.08,WZ+.08,stoneC,{w:.028,l:.10,cover:4.8,jit:.06,br:sb});wallBox(XL-.02,XL+w,y-.14,y+.14,WZ-.08,WZ+.08,stoneC,{w:.028,l:.10,cover:4.8,jit:.06,br:sb})}
  // gable triangles above the eaves (ridge at z = -2.06, y = 3.56)
  const ZM=-2.06, RY=3.56;
  const gbl=(x,dir)=>{const m=mesh(),f=[0,0,1],n=[dir,0,0];m.p.push([x,Y1,ZR],[x,Y1,WZ+.04],[x,RY,ZM]);m.n.push(n,n,n);m.f.push(f,f,f);m.q.push([0,0,0],[1,0,0],[.5,1,0]);layMesh(m,plaster,{w:.036,l:.13,cover:4.8,jit:.12})};
  gbl(XR,1);gbl(XL,-1);
  // pitched terracotta coppi roof (front and back slopes)
  const slope=(z0,y0,z1,y1,sg)=>{const m=mesh(),NU=22,NV=10;for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){
      const x=a=>lerp(XL-.22,XR+.22,a/NU),z=b=>lerp(z0,z1,b/NV),y=b=>lerp(y0,y1,b/NV)+.032*Math.sin(b/NV*Math.PI);
      const rib=a=>.022*Math.sin(a/NU*TWO_PI*13);
      const p=(a,b)=>[x(a),y(b)+rib(a),z(b)],n=V.norm([0,1,sg*(y1-y0)/(z1-z0)]);
      quad(m,p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),n,n,n,n,[0,Math.sign(y1-y0||1),1],[i/NU,j/NV,0],[(i+1)/NU,j/NV,0],[(i+1)/NU,(j+1)/NV,0],[i/NU,(j+1)/NV,0])}
    layMesh(m,(p,n,q)=>{const k=Math.sin(q[0]*TWO_PI*13)>.35?1:0,v=noise(p[0]*3.4,p[1]*4,p[2]*3.4);return k?[pick([P.roofL[2],P.roofL[0]]),P.roofS[2]]:v<-.15?[P.roofL[1],P.roofS[1]]:[P.roofL[3],P.roofS[0]]},{w:.036,l:.15,cover:5.2,jit:.12})};
  slope(WZ+.24,Y1-.08,ZM,RY+.05,-1);
  slope(ZM,RY+.05,ZR-.20,Y1-.06,1);
  // ridge tiles
  layMesh(tube(t=>[lerp(XL-.22,XR+.22,t),RY+.08,ZM],()=>.078,18,8),()=>[P.roofL[2],P.roofS[1]],{w:.032,l:.14,cover:5,jit:.08,br:sb});
  // eaves cornice timber trim
  wallBox(XL-.22,XR+.22,Y1-.06,Y1+.02,WZ+.06,WZ+.19,()=>['#7A5D4B','#463B58'],{w:.026,l:.14,cover:4.8,jit:.06,br:sb});
  // small Sicilian chimney (owl perch)
  wallBox(.65,1.05,3.18,3.62,-2.30,-1.94,plaster,{w:.030,l:.11,cover:4.8,jit:.08,br:sb});
  wallBox(.60,1.10,3.60,3.69,-2.34,-1.90,()=>[P.roofL[0],P.roofS[0]],{w:.026,l:.10,cover:5,jit:.06,br:sb})}
// ---------- 3. cozy interior room ----------
function room(){const sb=()=>20+(rnd()*4|0);
  // warm terracotta floor
  wallBox(-2.48,1.48,.43,.49,-2.90,-1.18,(p)=>{const ck=(Math.floor(p[0]*3.4)+Math.floor(p[2]*3.4))&1;return ck?['#C7825A','#8A545E']:['#D79C70','#9A6468']},{w:.034,l:.12,cover:4.8,jit:.06,ao:false});
  // warm ochre interior backing walls (slightly inside shell)
  wallBox(-2.42,1.42,.48,2.45,-2.88,-2.82,()=>['#EED19A','#B9936C'],{w:.042,l:.16,cover:4.2,jit:.08,ao:false});
  wallBox(-2.42,-2.36,.48,2.45,-2.84,-1.24,()=>['#E6C488','#B28A66'],{w:.042,l:.16,cover:4.2,jit:.08,ao:false});
  wallBox(1.36,1.42,.48,2.45,-2.84,-1.24,()=>['#E0BA7E','#A88262'],{w:.042,l:.16,cover:4.2,jit:.08,ao:false});
  // wooden table & chairs inside
  wallBox(-1.08,-.02,1.02,1.08,-2.28,-1.64,()=>['#9E6B47','#6B4646'],{w:.030,l:.14,cover:5,jit:.06,br:sb,ao:false});
  for(const[lx,lz]of[[-1.02,-2.22],[-.08,-2.22],[-1.02,-1.70],[-.08,-1.70]])wallBox(lx-.03,lx+.03,.48,1.02,lz-.03,lz+.03,()=>['#7F5338','#533840'],{w:.020,l:.10,cover:4,ao:false});
  // table lamp centered at LAMP = [-.55, 1.38, -1.90]
  layMesh(tube(t=>[LAMP[0],1.08+.24*t,LAMP[2]],t=>.065*(1-.45*t)+.018*Math.sin(t*3.1),8,9),()=>['#C79468','#875F5C'],{w:.020,l:.06,cover:5,ao:false});
  layMesh(tube(t=>[LAMP[0],1.26+.28*t,LAMP[2]],t=>lerp(.19,.11,t),8,14),()=>['#FFF3CE','#F5D28A'],{w:.028,l:.09,cover:5.8,ao:false});
  // open book + ceramic pitcher on table
  wallBox(-.92,-.66,1.08,1.12,-1.96,-1.78,()=>['#FBF2DC','#D8C2A2'],{w:.020,l:.08,cover:5,br:sb,ao:false});
  layMesh(tube(t=>[-.22,1.08+.26*t,-1.84],t=>.045+.035*Math.sin(t*3.1),8,9),()=>['#4F828A','#365A6E'],{w:.018,l:.06,cover:5,ao:false});
  // warm framed painting on the back wall
  wallBox(-.96,-.14,1.52,2.08,-2.81,-2.76,()=>['#7A543E','#503940'],{w:.024,l:.10,cover:5,br:sb,ao:false});
  wallBox(-.89,-.21,1.59,2.01,-2.78,-2.74,p=>p[1]>1.82?['#E0BA74','#B89060']:['#6B8480','#465E6A'],{w:.026,l:.08,cover:5,ao:false})}
// ---------- 4. steps, cheek walls, geraniums, bench, amphora ----------
function pot(x,y,z,r,h,flowers){layMesh(tube(t=>[x,y+h*t,z],t=>lerp(r*.68,r,t)+(t>.84?.020:0),8,12),(p,n)=>n[1]>.8?['#6E5048','#42364E']:noise(p[0]*9,p[1]*9,p[2]*9)>.1?['#C77452','#7C4B60']:['#B26146','#6C4058'],{w:.022,l:.07,cover:5});
  if(!flowers)return;for(let i=0;i<36;i++){const a=rr(0,TWO_PI),q=Math.sqrt(rnd())*r*1.05,py=y+h+rr(.03,.16);
    stroke([x+Math.cos(a)*q,py,z+Math.sin(a)*q],V.norm([Math.cos(a)*.4,.7,.6]),V.norm([Math.cos(a),rr(-.3,.5),Math.sin(a)]),.072,.042,vary(pick(['#5C7E4E','#71925C','#4E6E46']),7),vary('#385258',6),{lift:.35,br:12+(i&3)})}
  for(let i=0;i<11;i++){const a=rr(0,TWO_PI),q=Math.sqrt(rnd())*r*.82,py=y+h+rr(.12,.26);
    for(let k=0;k<3;k++)stroke([x+Math.cos(a)*q+rr(-.02,.02),py+k*.012,z+Math.sin(a)*q+rr(-.02,.02)],V.norm([0,.5,.85]),V.norm([rr(-1,1),rr(.2,1),0]),.054,.044,vary(pick(['#DE4F42','#E86852','#C83F3C']),6),vary('#863A56',6),{lift:.7+k*.08,br:12+(k&3)})}}
function props(){const sb=()=>20+(rnd()*4|0);
  // three broad lava-stone steps
  wallBox(-1.26,.16,0,.46,-1.15,-.72,stoneC,{w:.034,l:.14,cover:4.8,jit:.08,br:sb});
  wallBox(-1.26,.16,0,.30,-.72,-.40,stoneC,{w:.034,l:.14,cover:4.8,jit:.08,br:sb});
  wallBox(-1.26,.16,0,.15,-.40,-.08,stoneC,{w:.034,l:.14,cover:4.8,jit:.08,br:sb});
  // flanking cheek walls (right extended as warm cat perch)
  wallBox(-1.46,-1.24,0,.56,-1.15,-.06,stoneC,{w:.034,l:.13,cover:4.8,jit:.08,br:sb});
  wallBox(.16,1.12,0,.56,-1.15,-.04,stoneC,{w:.034,l:.13,cover:4.8,jit:.08,br:sb});
  // geraniums on left parapet & along courtyard
  for(let i=0;i<POTS.length;i++){const[x,y,z]=POTS[i];pot(x,y,z,i===1?.16:i===2?.15:.14,i===1?.22:i===2?.20:.18,1)}
  // terracotta water amphora (giara) on left
  const gx=JAR[0],gz=JAR[2],gy=ground(gx,gz)-.02;
  layMesh(tube(t=>[gx,gy+.72*t,gz],t=>.09+.19*Math.sin(clamp(t*1.12)*Math.PI*.84+.20)-.06*sstep(.72,.88,t)+.04*sstep(.92,1,t),16,16),(p,n)=>{const t=(p[1]-gy)/.72;return Math.abs(t-.58)<.035?['#EAD8B6','#9D92AC']:noise(p[0]*7,p[1]*10,p[2]*7)>0?['#D28C63','#825670']:['#BA7250','#724A68']},{w:.028,l:.09,cover:5.4});
  // weathered wooden bench in foreground left
  const bx=-2.45,bz=1.52,by=ground(bx,bz);
  wallBox(bx-.68,bx+.68,by+.36,by+.42,bz-.18,bz+.18,()=>['#A67F5E','#5F4D6A'],{w:.028,l:.14,cover:5,jit:.05,br:sb});
  wallBox(bx-.58,bx-.48,by,by+.36,bz-.14,bz+.14,()=>['#8A684E','#4E405C'],{w:.024,l:.10,cover:4.8,br:sb});
  wallBox(bx+.48,bx+.58,by,by+.36,bz-.14,bz+.14,()=>['#8A684E','#4E405C'],{w:.024,l:.10,cover:4.8,br:sb});
  // low dry lava-stone garden border curving around the olive tree
  for(let i=0;i<14;i++){const u=i/13,x=lerp(1.62,3.85,u),z=lerp(-1.12,1.18,u*u)+.16*Math.sin(u*3.2),y=ground(x,z)+.08;if(isleSD(x,z)>-.45)continue;
    layMesh(block([x,y,z],[rr(.14,.22),0,rr(-.03,.03)],[0,rr(.08,.12),0],[rr(-.02,.02),0,rr(.12,.16)],.14),()=>[pick(P.lavaL),pick(P.lavaS)],{w:.030,l:.08,cover:4.6})}}
// ---------- 5. olive tree, climbing jasmine, rosemary ----------
function plants(){
  // gnarled young Sicilian olive tree on the right garden
  const OX=OLIVE[0], OZ=OLIVE[2];
  tree(OX,OZ,1.25,[1.12,.92,.98],[[0,.85,-.08,.44],[-.58,.50,.18,.42],[.58,.54,.08,.42],[.02,.32,.56,.40],[-.32,.86,.24,.34],[.34,.84,-.22,.34]],
    {lean:-.18,r:.15,flute:.15,foot:.72,nv:28,bark:[['#B4A492','#726C8C'],['#93867C','#585474'],['#736966','#444262']],bw:.032,bl:.16,moss:0,quick:6,
     lit:[['#BAC496','#A8B686','#C4CC9F'],['#94A874','#899E6D','#9FB07E'],['#738A62','#697E5B']],sha:[['#6D828C','#657A86'],['#526A78','#4B6472'],['#3F5666','#3B5060']],
     leaves:1100,leaf:[.10,.16,.028,.046],hang:.8,fruit:0,hangFruit:()=>{}});
  // climbing jasmine vine up the left facade pier
  for(let i=0;i<150;i++){const u=rnd(),x=-2.40+u*1.12+gauss()*.08,y=.18+Math.pow(u,.85)*2.38+gauss()*.18,z=WZ+.10+rr(0,.08);
    if(x>DX0-.14&&y>DY0-.05)continue;
    stroke([x,y,z],[0,.35,.94],V.norm([gauss()*.9,rr(-.4,.9),0]),rr(.07,.13),rr(.028,.044),vary(pick(['#5C7D4C','#71925C','#4E6E46']),7),vary('#38525A',6),{lift:rr(.25,.65),br:16+(i&3)});
    if(rnd()<.34)stroke([x+rr(-.03,.03),y+rr(-.03,.03),z+.03],[0,.35,.94],[rr(-1,1),rr(-1,1),0],.042,.038,vary('#FCF8EC',3),vary('#BFC6E0',4),{lift:.9,br:12+(i&3)})}
  // flexible rosemary & lavender tufts along garden border and bench
  const G=[['#8EA474','#4B6B6E'],['#7B926A','#426168'],['#A0B280','#567474']];
  for(const[cx,cz,n,h]of[[2.08,.95,22,.34],[2.65,1.45,18,.30],[3.25,.85,18,.36],[-3.22,1.15,20,.32],[-1.72,1.95,14,.28],[1.42,2.15,16,.28]])
    for(let i=0;i<n;i++){const X=cx+gauss()*.22,Z=cz+gauss()*.14;if(isleSD(X,Z)>-.42)continue;const s=stem(X,Z,h*rr(.55,1.1),gauss()*.38,pick(G),.017);
      if(rnd()<.48)for(let k=0;k<4;k++){const t=rr(.62,1.0),p=s.pt(t);stroke([p[0]+rr(-.02,.02),p[1]+rr(0,.03),p[2]],[0,.4,.9],V.norm([gauss()*.5,1,0]),.034,.024,vary('#9B8CC4',6),vary('#5E5890',6),{k:K.STEM,lift:.7,x:s.X(t),br:12+(k&3)})}}}
// ---------- 6. recorded dynamic parts ----------
// Sicilian louvered shutter: dir = +1 for left leaf [0..+0.625], -1 for right leaf [-0.625..0]
function shutterBody(dir){const W=.625, H=DY1-DY0-.01, x0=dir>0?0:-W, x1=dir>0?W:0, xm=(x0+x1)/2, sb=()=>20+(rnd()*4|0);
  const gr=(p,n)=>{const v=noise(p[0]*6,p[1]*6,p[2]*6);return v>.18?['#6E9676','#3A5864']:v<-.22?['#4B705D','#284252']:['#5C846A','#304D5A']};
  const bx=(a,b,y0,y1,z0,z1,c,cov=3.2)=>layMesh(block([(a+b)/2,(y0+y1)/2,(z0+z1)/2],[(b-a)/2,0,0],[0,(y1-y0)/2,0],[0,0,(z1-z0)/2],.008),c,{w:.038,l:.15,cover:cov,jit:.04,br:sb});
  // outer stiles & three rails
  bx(x0,x0+.078,0,H,-.026,.026,gr);
  bx(x1-.078,x1,0,H,-.026,.026,gr);
  bx(x0+.07,x1-.07,0,.10,-.026,.026,gr);
  bx(x0+.07,x1-.07,H*.47,H*.47+.09,-.026,.026,gr);
  bx(x0+.07,x1-.07,H-.10,H,-.026,.026,gr);
  // louver slats (stecche) painted on both sides so they read from front & back
  for(const[ya,yb]of[[.12,H*.45],[H*.47+.11,H-.12]])for(let k=0;k<5;k++){const y=lerp(ya,yb,(k+.5)/5);
    bx(x0+.074,x1-.074,y-.030,y+.030,-.020,.020,(p,n)=>n[1]>.2?['#6E9676','#385662']:['#3F5E50','#243A4C'],2.5)}
  // wrought-iron hinge straps on hinge edge (x ≈ 0)
  for(const y of[.26,H-.26]){const ha=dir>0?0:-.14,hb=dir>0?.14:0;bx(ha,hb,y-.022,y+.022,.025,.038,()=>['#3E3A46','#28273A'],3.0)}
  // brass latch handle on meeting edge
  const lx=dir>0?x1-.055:x0+.055;bx(lx-.018,lx+.018,H*.48,H*.56,.025,.046,()=>['#D9B664','#8F7350'],3.0)}
// warm ginger-marmalade tabby cat (shares quadBody skeleton from rare.js)
const gingerTint=(k,p,n,t)=>{const v=noise(p[0]*24,p[1]*24,p[2]*24+k),A=v>0?['#E09858','#945C68']:['#CE8044','#824F60'],D=['#B56234','#6C3E52'],W=['#F6E9D2','#B2AAC4'];
  if(k===0)return n[1]<-.5?W:Math.sin(p[0]*56+Math.abs(p[2])*18)>.55?D:A;
  if(k===2)return n[1]<-.2?W:A;
  if(k===1)return p[1]<-.015||p[0]>.078&&n[1]<.4?W:Math.sin(p[2]*150)>.5?D:A;
  if(k===9)return t>.82||Math.sin(t*22)>.38?D:A;
  if(k===8)return W;return Math.sin(t*14+k)>.55?D:A};
const gingerCatBody=()=>quadBody({tint:gingerTint,deep:1.05,ruff:0,muzzle:.020,skull:[.066,.059,.064],ear:.050,ey:[.094,.44,1.35,1],eye:['#C6C468','#627C62'],earIn:['#E6C0A8','#A08AA4'],earOut:['#CE8044','#824F60'],earTip:['#8C5236','#58384C'],tl:.115,tail:[.028,.036,.040,.036]});
// pale evening moth (0 body, 1 left wing, 2 right wing)
function mothBody(){const W=['#F6EBD2','#B5AFC8'],C=['#D8BA8E','#8F7C98'];
  part(0,()=>{for(let k=0;k<3;k++)stroke([.010-k*.018,0,0],[0,1,.2],[1,0,0],.034,.012,'#6B5A50','#48425E',{lift:.6,br:12})});
  for(const[id,s]of[[1,1],[2,-1]])part(id,()=>{stroke([.016,0,s*.042],[0,1,0],V.norm([.45,0,s]),.085,.046,...W,{lift:.4,br:12});stroke([-.018,0,s*.034],[0,1,0],V.norm([-.45,0,s]),.068,.038,...C,{lift:.5,br:12})})}
// Sicilian wall gecko (tarentola): nose to +x, back facing +z (hugs facade wall). 0 head+trunk, 1..2 tail, 3..6 legs
function geckoBody(){const sk=(p)=>{const v=noise(p[0]*45,p[1]*45,p[2]*45);return v>.25?['#E4D6B8','#A69A86']:v<-.2?['#A99B84','#726A6E']:['#D0C0A0','#92877C']};
  const o={w:.016,l:.040,cover:5.2,jit:.10,lift:.25};
  part(0,()=>{layMesh(blob([.01,0,0],[.088,.032,.022],null,[1,0,0],7,10),sk,o);layMesh(blob([.118,0,.003],[.046,.030,.020],null,[1,0,0],6,9),sk,o);for(const s of[-1,1])stroke([.128,s*.019,.018],[.2,s*.4,.9],[1,0,0],.014,.013,'#26222E','#201E34',{lift:.9,br:12})});
  part(1,()=>layMesh(tube(t=>[-.068-.105*t,0,0],t=>lerp(.020,.012,t),4,6),sk,o));
  part(2,()=>layMesh(tube(t=>[-.170-.095*t,0,0],t=>lerp(.012,.004,t),4,6),sk,o));
  for(const[id,x,s]of[[3,.060,1],[4,.060,-1],[5,-.048,1],[6,-.048,-1]])part(id,()=>{stroke([x,s*.042,0],[0,0,1],V.norm([.22,s,0]),.068,.018,'#D8C8AA','#948A7C',{lift:.45});stroke([x+.012,s*.074,.003],[0,0,1],V.norm([.5,s*.7,0]),.032,.022,'#EDE2CA','#ACA290',{lift:.6,br:12})})}
let PRINTS,ROBIN=1,SHUTTER_L,SHUTTER_R,CAT,MOTH,OWL,GECKO;
const packParts=()=>({SL:[SHUTTER_L.f,SHUTTER_L.n],SR:[SHUTTER_R.f,SHUTTER_R.n],C:[CAT.f,CAT.n],M:[MOTH.f,MOTH.n],O:[OWL.f,OWL.n],G:[GECKO.f,GECKO.n]}),
  takeParts=m=>{SHUTTER_L=asBuf(...m.SL);SHUTTER_R=asBuf(...m.SR);CAT=asBuf(...m.C);MOTH=asBuf(...m.M);OWL=asBuf(...m.O);GECKO=asBuf(...m.G);PRINTS={n:0,f:new Float32Array(0)}};
const STEPS=[()=>{seed(20270518);courtyard(0)},()=>courtyard(1),()=>courtyard(2),house,room,props,plants,
  ()=>{seed(9);SHUTTER_L=record(()=>shutterBody(1));SHUTTER_R=record(()=>shutterBody(-1));CAT=record(gingerCatBody);MOTH=record(mothBody);OWL=record(owlBody);GECKO=record(geckoBody);PRINTS=new Buf(1);seed(5)}];
