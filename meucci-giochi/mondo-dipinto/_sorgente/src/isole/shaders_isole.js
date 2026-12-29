// ---------- shader per la galleria delle isole (Tappe 2-5: ferma, lineare, nuvole, vortice) ----------
const VS_PAPER_I = `#version 300 es
layout(location=0) in vec2 q; out vec2 u;
void main(){ u=q*.5+.5; gl_Position=vec4(q,.9999,1.); }`;

const FS_PAPER_I = `#version 300 es
precision highp float; in vec2 u; uniform vec2 uRes; out vec4 o;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec2 p=u*uRes/uRes.y*1080.;
  float g=n(p*.55)*.5+n(p*.21+9.)*.35+n(vec2(p.x*.05,p.y*.6))*.3-.57;
  o=vec4(vec3(241.,234.,219.)/255.*(1.+g*.022),1.);
}`;

const VS_ISOLA = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) in vec2 q;
// Isola A (partenza): 6 attributi (location 1..6)
layout(location=1) in vec3 aPA;
layout(location=2) in vec3 aNA;
layout(location=3) in vec3 aTA;
layout(location=4) in vec2 aSA;
layout(location=5) in uvec4 aUA; // L, C, R, K impacchettati RGBA8
layout(location=6) in vec4 aXA;
// Isola B (arrivo): 6 attributi (location 7..12)
layout(location=7) in vec3 aPB;
layout(location=8) in vec3 aNB;
layout(location=9) in vec3 aTB;
layout(location=10) in vec2 aSB;
layout(location=11) in uvec4 aUB;
layout(location=12) in vec4 aXB;

uniform mat4 uVP, uLVP;
uniform int uPass;
uniform int uMode;      // 0 ferma, 1 stampa dalle nuvole, 2 vortice di colore, 3 passaggio semplice
uniform float uProg;    // 0..1
uniform float uDir;     // +1 / -1
uniform float uTime;
uniform int uOctaves;   // 1 su telefono, 2 su PC
uniform sampler2D uShadow;
uniform vec4 uCloud1;   // x, y, z, alpha
uniform vec4 uCloud2;   // x, y, z, alpha

// Illuminazione isola A
uniform vec3 uSunA, uEyeA;
uniform float uScaleA;
uniform vec4 uGlowA, uDoorA, uShutA;
// Illuminazione isola B
uniform vec3 uSunB, uEyeB;
uniform float uScaleB;
uniform vec4 uGlowB, uDoorB, uShutB;

flat out vec3 vC;
flat out vec4 vI;
flat out vec2 vL2;
out vec2 vU;

const vec2 PD[8]=vec2[8](
  vec2(-.33,.94),vec2(.87,.5),vec2(-.94,.1),vec2(.2,-.98),
  vec2(-.4,-.45),vec2(.45,.1),vec2(-.1,.35),vec2(.75,-.6)
);

float shadowAt(vec3 p, float r, float s){
  vec4 qq=uLVP*vec4(p,1.);
  vec3 c=qq.xyz*.5+.5;
  float a=s*6.283, S=sin(a), C=cos(a), o=0.;
  for(int i=0;i<8;i++){
    vec2 d=mat2(C,S,-S,C)*PD[i]*r;
    o+=step(c.z-.0035,textureLod(uShadow,c.xy+d,0.).r);
  }
  return o/8.;
}

// Rumore 3D compatto e curl noise (1 o 2 ottave)
float h31(vec3 p){
  p=fract(p*.1031);
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float noise3(vec3 p){
  vec3 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  float n000=h31(i+vec3(0,0,0)), n100=h31(i+vec3(1,0,0));
  float n010=h31(i+vec3(0,1,0)), n110=h31(i+vec3(1,1,0));
  float n001=h31(i+vec3(0,0,1)), n101=h31(i+vec3(1,0,1));
  float n011=h31(i+vec3(0,1,1)), n111=h31(i+vec3(1,1,1));
  float nx00=mix(n000,n100,f.x), nx10=mix(n010,n110,f.x);
  float nx01=mix(n001,n101,f.x), nx11=mix(n011,n111,f.x);
  return mix(mix(nx00,nx10,f.y),mix(nx01,nx11,f.y),f.z)*2.-1.;
}
vec3 curlField(vec3 p){
  float e=.18;
  float px1=noise3(p+vec3(0.,e,0.))-noise3(p-vec3(0.,e,0.));
  float px2=noise3(p+vec3(0.,0.,e))-noise3(p-vec3(0.,0.,e));
  float py1=noise3(p+vec3(0.,0.,e)+vec3(19.1,7.3,3.7))-noise3(p-vec3(0.,0.,e)+vec3(19.1,7.3,3.7));
  float py2=noise3(p+vec3(e,0.,0.)+vec3(19.1,7.3,3.7))-noise3(p-vec3(e,0.,0.)+vec3(19.1,7.3,3.7));
  float pz1=noise3(p+vec3(e,0.,0.)+vec3(5.2,23.7,11.3))-noise3(p-vec3(e,0.,0.)+vec3(5.2,23.7,11.3));
  float pz2=noise3(p+vec3(0.,e,0.)+vec3(5.2,23.7,11.3))-noise3(p-vec3(0.,e,0.)+vec3(5.2,23.7,11.3));
  return vec3(pz2-py1, px2-pz1, py2-px1)/(2.*e);
}
vec3 curlNoise(vec3 p, int oct){
  vec3 v=curlField(p);
  if(oct>1) v+=curlField(p*2.05+vec3(3.1,1.7,2.3))*.48;
  return v;
}

// Interpolazione colore anti-ingrigimento: preserva la saturazione a metà transizione
vec3 mixPaint(vec3 a, vec3 b, float t){
  vec3 m=mix(a,b,t);
  float la=dot(a,vec3(.299,.587,.114));
  float lb=dot(b,vec3(.299,.587,.114));
  float lm=dot(m,vec3(.299,.587,.114));
  float ca=length(a-vec3(la));
  float cb=length(b-vec3(lb));
  float cm=length(m-vec3(lm));
  float target=mix(ca,cb,t);
  if(cm>.004 && cm<target){
    float boost=min(1.45, target/cm);
    m=mix(m, vec3(lm)+(m-vec3(lm))*boost, sin(clamp(t,0.,1.)*3.14159265)*.85);
  }
  return clamp(m,0.,1.);
}

vec3 shade(int k, vec3 p, vec3 n, vec3 lit, vec3 sha, vec4 aux, vec4 sd,
           vec3 sun, vec4 glow, vec4 door, vec4 shut, float shMix, out float K){
  float nl=dot(n,sun);
  if(k==3||k==4||k==6){
    float f=k==4?.8:smoothstep(-.35,.45,nl*.75+n.y*.35);
    K=smoothstep(.12,.8,f+(sd.x-.5)*.22);
    vec3 c=mix(sha,lit,K);
    float d=max(-p.y,0.);
    float ab=1.-exp(-d*mix(.80,.36,K));
    c=mix(c,vec3(.120,.330,.400)*(.9+.35*sd.z),ab*(1.-.35*K));
    return c;
  }
  float S=shMix>.001 ? mix(1., shadowAt(p+n*.03,(k==1||k==7)?.0075:.004,sd.x), shMix) : 1.;
  float f;
  if(k==1) f=aux.z>.5?smoothstep(.34,.84,nl):smoothstep(.20,.45,nl);
  else if(k==7) f=smoothstep(.1,.5,nl);
  else if(k==5) f=.35+.65*step(.36,sd.z);
  else if(k==11) f=.45+.55*step(.30,sd.z);
  else if(k==12||k==2||k==8) f=1.;
  else f=smoothstep(-.02,.34,nl);
  K=smoothstep(.22,.74,f*S+(sd.x-.5)*.2);
  vec3 c=mix(sha,lit,K);
  if(k==0||k==9||k==10){
    float up=clamp(n.y*.6+.5,0.,1.);
    c*=mix(vec3(1.),mix(vec3(.82,.83,.95),vec3(1.03,1.02,1.01),up),1.-K);
  }
  if(glow.w>.005){
    vec3 gd=glow.xyz-p;
    float gdist=length(gd);
    float gf=glow.w*smoothstep(2.6,.08,gdist);
    float gn=.55+.45*max(dot(n,gd/(gdist+.01)),0.);
    float gsp=clamp(gf*gn*1.18,0.,1.);
    vec3 warm=mix(lit*vec3(1.16,.66,.30),vec3(1.,.54,.18),.62);
    c=mix(c,warm,gsp*.78);
  }
  if(door.w>.01){
    if(k==10&&aux.z>.5) return lit;
    float dusk=min(door.w,1.), lampOn=clamp(door.w-1.,0.,1.);
    vec3 L=door.xyz;
    bool inside=p.z<-1.19&&p.x>-2.50&&p.x<1.50&&p.y>.30&&p.y<2.48;
    if(inside){
      float opM=max(shut.x,shut.y);
      float ld=length(p-L), lf=.52+.48*smoothstep(2.8,.15,ld);
      vec3 roomC=mix(sha*vec3(.86,.68,.58),lit*vec3(1.16,.95,.66),clamp(.42+.58*lf,0.,1.));
      roomC=mix(roomC,vec3(1.,.93,.72),smoothstep(.34,.09,ld)*.88);
      vec3 darkIn=c*vec3(.28,.34,.56)+vec3(.01,.015,.04);
      c=mix(c,mix(darkIn,roomC,lampOn*mix(.28,1.,smoothstep(0.,.3,opM))),dusk);
    }else{
      vec3 dayC=c;
      vec3 nightC=dayC*vec3(.46,.54,.78)+vec3(.02,.035,.075)+vec3(.035,.055,.095)*smoothstep(.55,.95,K);
      float spill=0.;
      if(p.z>-1.20){
        float tH=(-1.15-L.z)/max(p.z-L.z,.001);
        vec2 H=L.xy+(p.xy-L.xy)*tH;
        float xm=.5*(shut.z+shut.w);
        float opM=max(shut.x,shut.y);
        float xl=mix(xm-.008,shut.z,smoothstep(0.,.72,shut.x));
        float xr=mix(xm+.008,shut.w,smoothstep(0.,.72,shut.y));
        float fth=mix(.05,.14,smoothstep(0.,.25,opM));
        float bx=smoothstep(xl-fth,xl+.04,H.x)*(1.-smoothstep(xr-.04,xr+fth,H.x));
        float by=smoothstep(.40,.56,H.y)*(1.-smoothstep(2.18,2.34,H.y));
        float distF=smoothstep(mix(2.6,6.4,smoothstep(0.,.3,opM)),.35,length(p-L));
        float dirF=.44+.56*max(dot(n,normalize(L-p)),0.);
        float nearD=smoothstep(1.95,.25,length(p-vec3(xm,1.35,-1.05)))*(.04+.52*opM);
        spill=clamp(bx*by*distF*dirF*mix(.55,1.18,smoothstep(0.,.2,opM))+nearD*dirF,0.,1.)*lampOn;
      }
      vec3 warmC=mix(dayC*vec3(1.16,.95,.64),vec3(1.,.84,.50),.20);
      c=mix(c,mix(nightC,warmC,spill),dusk);
    }
  }
  return c;
}

vec3 safeNorm(vec3 v, vec3 fb){
  float l2=dot(v,v);
  return l2>1e-6 ? v*inversesqrt(l2) : fb;
}

vec4 unpack4(uint u){
  return vec4(float(u&255u), float((u>>8u)&255u), float((u>>16u)&255u), float(u>>24u))/255.;
}

void main(){
  vec4 aLA=unpack4(aUA.x), aCA=unpack4(aUA.y), aRA=unpack4(aUA.z), aKA=unpack4(aUA.w);
  int kA=int(aKA.x*255.+.5);

  if(uMode==0){
    vec3 p=aPA, n=safeNorm(aNA,vec3(0.,1.,0.)), t=safeNorm(aTA,vec3(1.,0.,0.));
    float vis=(kA==10)?aXA.x:1.;
    bool bill=kA==5||kA==4||kA==9||kA==11;
    vec3 see=uPass==1?uSunA:safeNorm(uEyeA-p,vec3(0.,1.,0.));
    if(bill){
      vec3 bb=cross(see,t);
      if(dot(bb,bb)>1e-6){ bb=normalize(bb); n=safeNorm(cross(t,bb),n); }
    }
    if(vis<.02||(uPass==1&&((kA==10&&aXA.y<.5)||kA==1||kA==2||kA==3||kA==4||kA==6||kA==7||kA==8||kA==11||kA==12))){
      gl_Position=vec4(2.,2.,2.,1.); return;
    }
    vec3 b=safeNorm(cross(n,t),vec3(0.,0.,1.));
    float lift=aKA.w;
    float K=0.;
    vec3 col=uPass==1?vec3(0.):shade(kA,p,n,aLA.rgb,aCA.rgb,aXA,aRA,uSunA,uGlowA,uDoorA,uShutA,1.,K);
    vec2 sz=aSA*uScaleA;
    vec3 w=p+n*(lift*.045)+t*(q.x*sz.x)+b*(q.y*sz.y);
    gl_Position=(uPass==1?uLVP:uVP)*vec4(w,1.);
    if(uPass==0) gl_Position.z-=(lift*.0011+aRA.w*.0004)*gl_Position.w;
    vU=vec2(q.x*.5+.5,q.y*.5+.5);
    vC=col;
    vI=vec4(floor(aKA.y*255.+.5),vis,K,(kA==3||kA==4||kA==6)?.45:1.);
    vL2=vec2(dot(uSunA,t),dot(uSunA,b));
    return;
  }

  // Passaggio shadow map per B (una volta per transizione)
  vec4 aLB=unpack4(aUB.x), aCB=unpack4(aUB.y), aRB=unpack4(aUB.z), aKB=unpack4(aUB.w);
  int kB=int(aKB.x*255.+.5);
  if(uPass==1){
    float visB=(kB==10)?aXB.x:1.;
    if(visB<.02||(kB==10&&aXB.y<.5)||kB==1||kB==2||kB==3||kB==4||kB==6||kB==7||kB==8||kB==11||kB==12){
      gl_Position=vec4(2.,2.,2.,1.); return;
    }
    vec3 n=safeNorm(aNB,vec3(0.,1.,0.)), t=safeNorm(aTB,vec3(1.,0.,0.));
    vec3 b=safeNorm(cross(n,t),vec3(0.,0.,1.));
    vec2 sz=aSB*uScaleB;
    vec3 w=aPB+n*(aKB.w*.045)+t*(q.x*sz.x)+b*(q.y*sz.y);
    gl_Position=uLVP*vec4(w,1.);
    vU=vec2(q.x*.5+.5,q.y*.5+.5);
    vC=vec3(0.);
    vI=vec4(floor(aKB.y*255.+.5),visB,0.,1.);
    vL2=vec2(0.);
    return;
  }

  vec3 nA=safeNorm(aNA,vec3(0.,1.,0.)), tA=safeNorm(aTA,vec3(1.,0.,0.));
  vec3 nB=safeNorm(aNB,vec3(0.,1.,0.)), tB=safeNorm(aTB,vec3(1.,0.,0.));
  float KA=0., KB=0.;
  vec3 colA=shade(kA,aPA,nA,aLA.rgb,aCA.rgb,aXA,aRA,uSunA,uGlowA,uDoorA,uShutA,0.,KA);
  vec3 colB=shade(kB,aPB,nB,aLB.rgb,aCB.rgb,aXB,aRB,uSunB,uGlowB,uDoorB,uShutB,smoothstep(.75,1.,uProg),KB);
  vec3 eyeM=mix(uEyeA,uEyeB,uProg);
  vec3 sunM=safeNorm(mix(uSunA,uSunB,uProg),uSunB);

  vec3 p=aPB, n=nB, t=tB, col=colB;
  vec2 sz=aSB*uScaleB;
  float K=KB, br=floor(aKB.y*255.+.5), lift=aKB.w, vis=1., relW=1.;

  if(uMode==3){
    // Tappa 3: passaggio semplice continuo con ritardo morbido
    float d=aRA.x*.14;
    float u=smoothstep(d,1.-(.14-d),uProg);
    float arc=sin(u*3.14159265)*.35;
    p=mix(aPA,aPB,u)+vec3(0.,arc,0.);
    n=safeNorm(mix(nA,nB,u),vec3(0.,1.,0.));
    t=safeNorm(mix(tA,tB,u),vec3(1.,0.,0.));
    sz=mix(aSA*uScaleA,aSB*uScaleB,u);
    col=mixPaint(colA,colB,u);
    K=mix(KA,KB,u);
    br=floor(mix(aKA.y,aKB.y,step(.5,u))*255.+.5);
    lift=mix(aKA.w,aKB.w,u);
    vis=mix((kA==10)?aXA.x:1.,(kB==10)?aXB.x:1.,u);
  }
  else if(uMode==1){
    // Tappa 4: stampa dalle nuvole
    // Fase 0 (0..0.18): raccolta nel mucchietto centrale
    // Fase 1 (0.16..0.96): pioggia dalle due nuvole-testina dall'alto verso il basso
    float topB=clamp((aPB.z+3.8)/7.6-aPB.y*.055+.04*(aRB.z-.5),0.,1.);
    float pAng=aRA.x*6.2831853;
    float pRad=sqrt(aRA.y);
    float dome=(1.-pRad*pRad)*(.55+.25*aRA.z);
    vec3 pile=vec3(cos(pAng)*pRad*1.35, .14+dome, sin(pAng)*pRad*.95+.25);

    // Sceglie la nuvola più vicina in X alla pennellata di arrivo
    float d1=abs(aPB.x-uCloud1.x);
    float d2=abs(aPB.x-uCloud2.x);
    vec3 cl=d1<=d2?uCloud1.xyz:uCloud2.xyz;
    vec3 spawn=cl+vec3((aRB.x-.5)*1.45,(aRB.y-.5)*.22,(aRB.z-.5)*.55);

    float tStart=.16+.56*topB+.05*clamp(min(d1,d2)/4.,0.,1.)+.035*aRB.z;
    float tFall=.19;

    if(uProg<tStart){
      // Ancora nel quadro A o raccolta nel mucchietto
      float g=smoothstep(0.,.18,uProg);
      float arc=sin(g*3.14159265)*.95*(.4+.6*aRA.y);
      p=mix(aPA,pile,g)+vec3(0.,arc,0.);
      float pileFade=1.-smoothstep(.18,.62,uProg);
      float sc=mix(1.,.64,g)*mix(.20,1.,pileFade);
      sz=aSA*uScaleA*sc;
      vec3 see=safeNorm(eyeM-p,vec3(0.,1.,0.));
      n=safeNorm(mix(nA,see,g*.65),vec3(0.,1.,0.));
      t=safeNorm(mix(tA,safeNorm(pile-aPA,vec3(1.,0.,0.)),g*.55),vec3(1.,0.,0.));
      col=mixPaint(colA,aLA.rgb,g*.22);
      K=KA;
      br=floor(aKA.y*255.+.5);
      lift=aKA.w;
      vis=mix(1.,pileFade,smoothstep(.45,.65,uProg))*((kA==10)?aXA.x:1.);
      relW=mix(1.,.5,g);
    } else {
      // Pioggia dalla nuvola verso la posizione finale B
      float f=clamp((uProg-tStart)/tFall,0.,1.);
      float ease=f*f*(2.2-1.2*f);
      float wob=sin(f*9.5+aRB.x*6.283)*.16*(1.-f);
      vec3 dropP=mix(spawn,aPB,ease)+vec3(wob,0.,sin(f*7.+aRB.y*6.283)*.08*(1.-f));
      float land=smoothstep(.76,1.,f);
      float bounce=1.+.16*sin(land*3.14159265);
      float air=sin(f*3.14159265);
      p=dropP;
      vec3 fallDir=safeNorm(aPB-spawn+vec3(0.,-1.8,0.),vec3(0.,-1.,0.));
      vec3 see=safeNorm(eyeM-p,vec3(0.,1.,0.));
      n=safeNorm(mix(see,nB,land),vec3(0.,1.,0.));
      t=safeNorm(mix(fallDir,tB,land),vec3(1.,0.,0.));
      vec2 baseSz=aSB*uScaleB;
      sz=vec2(baseSz.x*mix(1.+1.9*air,1.,land)*bounce, baseSz.y*mix(.72,1.,land)*bounce);
      col=mixPaint(mix(colB,vec3(1.,.98,.94),.16),colB,land);
      K=KB;
      br=floor(aKB.y*255.+.5);
      lift=aKB.w;
      vis=((kB==10)?aXB.x:1.)*smoothstep(0.,.06,f);
      relW=mix(.45,1.,land);
    }
  }
  else if(uMode==2){
    // Tappa 5: vortice di colore a olio con curl noise
    float stagger=aRA.x*.10+aRB.y*.06;
    float u=clamp((uProg-stagger*.55)/.88,0.,1.);
    float s1=sin(u*3.14159265);
    float swirl=pow(max(s1,0.),.82);

    vec3 pBase=mix(aPA,aPB,smoothstep(.08,.92,u));
    float r0=length(pBase.xz);
    float rPull=mix(1.,.74+.26*sin(u*6.283+aRA.y*3.14),.80*swirl);
    float theta=swirl*(4.8+2.8/(.55+r0*.38))*uDir;
    float cT=cos(theta), sT=sin(theta);
    vec2 xzR=vec2(cT*pBase.x-sT*pBase.z, sT*pBase.x+cT*pBase.z)*rPull;
    vec3 pRot=vec3(xzR.x, pBase.y+swirl*(.65+.60*sin(aRA.z*3.14+r0*.7)), xzR.y);
    vec3 cn=curlNoise(pRot*.48+vec3(0.,uTime*.32,0.),uOctaves);
    p=pRot+cn*(swirl*1.42);

    // Tangente del flusso rotatorio + curl per allungare la pennellata lungo la scia
    vec3 tanRot=safeNorm(vec3(-xzR.y*uDir, swirl*.25*cn.y, xzR.x*uDir)+cn*.55,vec3(1.,0.,0.));
    vec3 see=safeNorm(eyeM-p,vec3(0.,1.,0.));
    n=safeNorm(mix(mix(nA,nB,u),see,swirl*.92),vec3(0.,1.,0.));
    t=safeNorm(mix(mix(tA,tB,smoothstep(.15,.85,u)),tanRot,swirl),vec3(1.,0.,0.));

    vec2 baseSz=mix(aSA*uScaleA,aSB*uScaleB,smoothstep(.2,.8,u));
    sz=vec2(baseSz.x*(1.+swirl*2.05), baseSz.y*(1.-swirl*.18));
    col=mixPaint(colA,colB,smoothstep(.18,.82,u));
    K=mix(KA,KB,u);
    br=floor(mix(aKA.y,aKB.y,step(.5,u))*255.+.5);
    lift=mix(aKA.w,aKB.w,u);
    vis=mix((kA==10)?aXA.x:1.,(kB==10)?aXB.x:1.,u);
    relW=mix(1.,.55,swirl);
  }

  if(vis<.02){ gl_Position=vec4(2.,2.,2.,1.); return; }
  vec3 b=safeNorm(cross(n,t),vec3(0.,0.,1.));
  vec3 w=p+n*(lift*.045)+t*(q.x*sz.x)+b*(q.y*sz.y);
  gl_Position=uVP*vec4(w,1.);
  gl_Position.z-=(lift*.0011+aRB.w*.0004)*gl_Position.w;
  vU=vec2(q.x*.5+.5,q.y*.5+.5);
  vC=col;
  vI=vec4(br,vis,K,relW);
  vL2=vec2(dot(sunM,t),dot(sunM,b));
}`;

const FS_ISOLA = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray;
uniform sampler2DArray uBr;
uniform int uPass;
flat in vec3 vC;
flat in vec4 vI;
flat in vec2 vL2;
in vec2 vU;
out vec4 o;
void main(){
  vec4 b=texture(uBr,vec3(vU,vI.x));
  float a=b.a-(1.-vI.y)*(.25+.75*b.r);
  if(uPass==1){ if(a<.4) discard; o=vec4(1.); return; }
  float w=max(fwidth(a),.02);
  a=clamp((a-.42)/w+.5,0.,1.);
  if(a<.02) discard;
  vec2 g=(b.gb-.5)*2.;
  float r=-(g.x*vL2.x+g.y*vL2.y);
  float rel=clamp(r,-.8,.8)*vI.w*mix(.075,.13,vI.z);
  vec3 c=vC*(1.+rel)+vec3(1.,.97,.9)*smoothstep(.45,1.,r)*.035*vI.z*vI.w;
  o=vec4(c,a);
}`;

// ---------- shader delle due nuvole-testina dipinte ----------
const VS_CLOUD = `#version 300 es
precision highp float;
layout(location=0) in vec2 q;
layout(location=1) in vec3 aOff;   // offset locale rispetto al centro della nuvola
layout(location=2) in vec2 aSz;    // raggio x, y
layout(location=3) in vec4 aMeta;  // x=shade(0..1), y=brush(12..15), z=cloudId(0/1), w=rot

uniform mat4 uVP;
uniform vec3 uEye;
uniform vec4 uCloud1;
uniform vec4 uCloud2;

flat out vec3 vC;
flat out vec2 vI; // x=brush, y=alpha
out vec2 vU;

void main(){
  vec4 cl=aMeta.z<.5?uCloud1:uCloud2;
  if(cl.w<.01){ gl_Position=vec4(2.,2.,2.,1.); return; }
  vec3 p=cl.xyz+aOff;
  vec3 f=normalize(uEye-p);
  vec3 r=normalize(cross(vec3(0.,1.,0.),f));
  vec3 u=cross(f,r);
  float cs=cos(aMeta.w), sn=sin(aMeta.w);
  vec2 rot=vec2(q.x*cs-q.y*sn, q.x*sn+q.y*cs)*aSz*.78;
  vec3 w=p+r*rot.x+u*rot.y;
  gl_Position=uVP*vec4(w,1.);
  vU=vec2(q.x*.5+.5,q.y*.5+.5);
  vec3 hi=vec3(1.00,.992,.968);
  vec3 lo=vec3(.755,.792,.878);
  vC=mix(lo,hi,aMeta.x);
  vI=vec2(aMeta.y,cl.w);
}`;

const FS_CLOUD = `#version 300 es
precision highp float; precision highp sampler2DArray;
uniform sampler2DArray uBr;
flat in vec3 vC;
flat in vec2 vI;
in vec2 vU;
out vec4 o;
void main(){
  vec4 b=texture(uBr,vec3(vU,vI.x));
  float a=b.a*vI.y*.92;
  if(a<.03) discard;
  o=vec4(vC*(.95+.07*b.r),a);
}`;
