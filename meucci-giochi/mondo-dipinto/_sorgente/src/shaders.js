const GL_COMMON=`#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform mat4 uVP, uLVP; uniform vec3 uSun, uEye; uniform float uT; uniform int uPass;
uniform sampler2D uSnow;            // r thickness, g frost, ba drift of the snow itself
uniform sampler2D uShadow;
uniform sampler2D uBend;            // one texel per stem: bend xz, phase, length
uniform vec4 uBox;                  // snow grid: min xz, 1/size
uniform vec4 uF[8]; uniform vec4 uG[8];
uniform sampler2D uWet; uniform float uSea; // r wet, g water over it, b still shining, a height of the sand
uniform sampler2D uRef; uniform float uWaterY; uniform vec4 uGlow; uniform vec4 uDoor; uniform vec4 uShut;
uniform vec4 uSky;                  // a cloud: where its front and its tail have come; how wet the ground is; warmth of the light
uniform float uWind, uPer, uBorn; uniform vec3 uShake; uniform float uLow;
vec4 snowAt(vec2 p){ return textureLod(uSnow, clamp((p-uBox.xy)*uBox.zw,0.004,0.996), 0.); }
const vec2 PD[8]=vec2[8](vec2(-.33,.94),vec2(.87,.5),vec2(-.94,.1),vec2(.2,-.98),vec2(-.4,-.45),vec2(.45,.1),vec2(-.1,.35),vec2(.75,-.6));
float shadowAt(vec3 p,float r,float s){
  vec4 q=uLVP*vec4(p,1.); vec3 c=q.xyz*.5+.5; float a=s*6.283, S=sin(a),C=cos(a), o=0.;
  for(int i=0;i<8;i++){ vec2 d=mat2(C,S,-S,C)*PD[i]*r; o+=step(c.z-.0035,textureLod(uShadow,c.xy+d,0.).r); }
  return o/8.;
}
float swayAt(vec2 root,float ph){ // slow breeze; every frequency is a whole number of cycles per loop
  float w=6.2831853/uPer; vec2 d=root-uShake.xy;
  return .55*sin(uT*w*3.+ph+root.x*.7)+.3*sin(uT*w*5.+ph*1.7+root.y)+.25+uWind*(1.9+.55*sin(uT*w*25.+ph*2.-root.x*1.6)+.25*sin(uT*w*41.+ph*5.))
    +uShake.z*exp(-dot(d,d)*4.)*2.2*sin(uT*w*58.+ph*4.); }
// position + frame for every kind of stroke. returns visibility 0..1
float place(int k, inout vec3 p, inout vec3 n, inout vec3 t, vec4 aux, vec4 sd, bool under){
  float vis=1.;
  if(k==1||k==7){
    vec4 s0=snowAt(p.xz); if(!under) p.xz+=s0.ba; vec4 s=snowAt(p.xz);
    float e=.055; float hx=snowAt(p.xz+vec2(e,0)).r-snowAt(p.xz-vec2(e,0)).r, hz=snowAt(p.xz+vec2(0,e)).r-snowAt(p.xz-vec2(0,e)).r;
    vec3 g=vec3(-hx/(2.*e),0.,-hz/(2.*e));
    p.y+=s.r; n=normalize(n/max(n.y,.2)+g*1.1);
    if(k==1&&aux.z>.5){ // water: three slow swells cross each other and tip the strokes to and from the sun
      float w=6.2831853/uPer, A=smoothstep(.02,.15,s.r)*(1.+uWind*1.3), a1=dot(p.xz,vec2(3.1,1.7))-uT*w*9., a2=dot(p.xz,vec2(-4.2,7.3))-uT*w*13., a3=dot(p.xz,vec2(6.3,-3.1))+uT*w*17.;
      p.y+=A*(.013*sin(a1)+.010*sin(a2)); n=normalize(n-A*vec3(.88,0.,.48)*.15*cos(a1)-A*vec3(-.45,0.,.89)*.07*cos(a2)-A*vec3(.90,0.,-.44)*.12*cos(a3)); } t=normalize(t-n*dot(t,n));
    vis = aux.x<uLow ? smoothstep(.015,.085,s.r+(sd.y-.5)*.05) : 1.;
    if(k==1) vis*=1.-aux.y;
    if(k==7){ vis*=smoothstep(.235,.36,s.r+(sd.y-.5)*.12); }
    if(under) vis = aux.x<uLow ? smoothstep(.0,.09,s.r) : 1.;
  } else if(k==2){
    vec4 s=snowAt(p.xz); vis=smoothstep(sd.y*.8+.12-.13,sd.y*.8+.12+.13,s.g)*(1.-step(.2,s.r)); p.y+=.004;
  } else if(k==8){
    vec4 s=snowAt(p.xz); vis=(1.-smoothstep(.02,.07,s.r))*(1.-smoothstep(.3,.75,s.g)); p.y+=.006;
  } else if(k==11||k==12){ // what grows under the ash: it lies flat while covered, and stands up once it has light. aux: patience, turn, height, phase
    vec4 s=snowAt(p.xz); float g=smoothstep(aux.x,aux.x+.34,1.-s.g)*(1.-smoothstep(.05,.13,s.r)); float w=6.2831853/uPer,h=aux.z;
    p.y-=h*(1.-g); float sw=(.5*sin(uT*w*4.+aux.w+p.x*2.)+.3*sin(uT*w*7.+aux.w*2.)+uWind*(1.6+.6*sin(uT*w*31.+aux.w-p.x*3.)))*h*.12; p.x+=sw*g+(1.-g)*h*.5; p.z+=sw*.3;
    t=normalize(mix(vec3(1.,.15,.2),t,k==11?.25+.75*g:1.)); vis=smoothstep(.03,.30,g);
  } else if(k==14){ vec4 B=texelFetch(uBend,ivec2(int(aux.w+.5)&63,int(aux.w+.5)>>6),0); vis=B.w; float s=swayAt(aux.xy,B.z); p.x+=s*aux.z*.05; p.y+=abs(s)*aux.z*.008;
  } else if(k==10){ vis=aux.x;
  } else if(k==4){
    float w=6.2831853/uPer; float a=aux.z; p.x+=a*a*(.10*sin(uT*w*2.+aux.w+p.x)+.05*sin(uT*w*3.+aux.w*2.)); p.z+=a*a*.06*sin(uT*w*2.+aux.w*1.3);
  } else if(k==5||k==13){
    int id=int(aux.w+.5); vec4 B=texelFetch(uBend,ivec2(id&63,id>>6),0);
    float a=aux.z; float s=swayAt(aux.xy,B.z); p.x+=a*a*s*.075; p.z+=a*a*s*.02;
    float q=length(B.xy); if(q>.0008){ // bent into an arc that keeps its length; the stroke turns with it
      vec2 d=B.xy/q; float l=a*B.w,h=q*l,S=sin(h),C=cos(h); p.xz+=d*(1.-C)/q; p.y+=S/q-l;
      float f=dot(t.xz,d); vec2 o=t.xz-d*f; t=vec3(0.,t.y*C-f*S,0.)+vec3(d.x,0.,d.y)*(f*C+t.y*S)+vec3(o.x,0.,o.y); }
  } else if(k==6){
    int i=int(aux.x+.5); vec4 F=uF[i],G=uG[i]; float L=G.z; float s=.35-p.x/L;
    float lat=G.w*L*(.015+.085*s*s)*sin(G.x-4.6*s)+G.y*L*(s-.35)*(s-.35);
    float dl=G.w*(.17*s*sin(G.x-4.6*s)-4.6*(.015+.085*s*s)*cos(G.x-4.6*s))+2.*G.y*(s-.35);
    float r=atan(dl); mat2 B=mat2(cos(r),-sin(r),sin(r),cos(r));
    p.z+=lat; n.xz=B*n.xz; t.xz=B*t.xz;
    float c=cos(F.w),S=sin(F.w); mat2 R=mat2(c,S,-S,c); p.xz=R*p.xz; n.xz=R*n.xz; t.xz=R*t.xz; p+=F.xyz;
  }
  return vis;
}
const float DAP=0.;             // how much light a crown lets through; the gaps line up with the sun, so it falls on the ground in patches
bool gapAt(vec3 p){ vec2 q=(uLVP*vec4(p,1.)).xy; q+=.016*vec2(sin(q.y*41.),sin(q.x*37.+1.)); return DAP>0.&&sin(q.x*36.+1.6*sin(q.y*19.))*sin(q.y*33.+1.6*sin(q.x*21.+2.))>1.-DAP; }
float cloudAt(vec2 p,float j){ float s=dot(p,vec2(.93,.36))+.45*sin(p.y*1.3+p.x*.4)+.22*sin(p.y*3.1-p.x*1.7+2.)+j; return smoothstep(0.,1.7,uSky.x-s)*(1.-smoothstep(0.,1.7,uSky.y-s)); }
const vec3 DEEP=vec3(.120,.330,.400);
vec4 refAt(vec3 p,float amp){
  vec4 q=uVP*vec4(p,1.); vec2 uv=q.xy/q.w*.5+.5;
  vec2 rip=vec2(sin(p.x*5.5+uT*1.8)+cos(p.z*7.-uT*1.3),cos(p.x*4.2-uT*1.5))*amp;
  return textureLod(uRef,clamp(uv+rip,.004,.996),0.);
}
vec3 paint(int k, vec3 p, vec3 n, vec3 lit, vec3 sha, vec4 aux, vec4 sd, out float K){
  float nl=dot(n,uSun), cl=cloudAt(p.xz,(sd.x-.5)*.5);
  float ww=max(uSky.w,0.), cw=max(-uSky.w,0.);
  lit*=vec3(1.+.085*ww-.03*cw,1.-.015*ww,1.-.13*ww+.04*cw);
  sha*=vec3(1.-.10*ww,1.-.08*ww,1.+.04*ww+.03*cw);
  if(k==3||k==4||k==6){
    float d=max(-p.y,0.); vec2 q=p.xz+vec2(uSun.x,uSun.z)/uSun.y*d*.36;   // sun bends down as it enters the ice
    float op=0.; op+=1.-smoothstep(.01,.10,snowAt(q).r); op+=1.-smoothstep(.01,.10,snowAt(q+vec2(.12,.05)).r); op+=1.-smoothstep(.01,.10,snowAt(q+vec2(-.07,.13)).r); op/=3.;
    op*=1.-.55*snowAt(q).g; op*=mix(.25,1.,shadowAt(vec3(q.x,.03,q.y),.010,sd.x));
    if(k!=6) for(int i=0;i<5;i++){ float up=uF[i].y-p.y; if(up<.04) continue; vec2 w=p.xz+vec2(uSun.x,uSun.z)/uSun.y*up*.36-uF[i].xz; float c=cos(uF[i].w),s=sin(uF[i].w),L=uG[i].z; w=vec2(c*w.x+s*w.y,-s*w.x+c*w.y);
      op*=mix(.18,1.,smoothstep(.65,1.25,length(vec2((w.x+.08*L)/(L*.44),w.y/(L*.12))))); }  // each carp drops its own shadow on the bed
    float f=k==4?.8:smoothstep(-.35,.45,nl*.75+n.y*.35);
    K=op*f; K=smoothstep(.12,.8,K+(sd.x-.5)*.22); K=mix(K,min(K,.42*K+.10),cl);
    vec3 c=mix(sha,lit,K); float ab=1.-exp(-d*mix(.80,.36,K)); c=mix(c,DEEP*(.9+.35*sd.z),ab*(1.-.35*K));
    if(k==3&&uPass==0&&uWaterY>-1.&&uWaterY<.05&&op>.15){ vec4 rf=refAt(vec3(p.x,0.,p.z),.004); c=mix(c,mix(rf.rgb,vec3(.86,.91,.96),.12),.30*op*rf.a); }
    return c;
  }
  float film=0.;
  float roll=0.;
  float wetRef=0.;
  if(uSea>.5&&(k==0||k==1||k==7)){ vec4 w=textureLod(uWet,clamp((p.xz-uBox.xy)*uBox.zw,0.004,0.996),0.); film=w.g*smoothstep(.16,.05,p.y-w.a*.8);
    if(aux.z<.5){ float on=smoothstep(.16,.05,p.y-w.a*.8), m=on*smoothstep(sd.y*.6,sd.y*.6+.4,w.r)*(k==0?.5:1.), sh=on*w.b*step(.70,sd.z);
      lit=mix(lit,lit*vec3(.835,.785,.745),m); sha=mix(sha,sha*vec3(.84,.82,.86),m); lit=mix(lit,vec3(.875,.905,.875),sh*.62); sha=mix(sha,vec3(.66,.74,.83),sh*.6);
      float wv=smoothstep(.02+sd.y*.10,.12+sd.y*.12,film); vec3 wl=mix(vec3(.835,.880,.800),vec3(.585,.800,.790),smoothstep(.35,.95,film)), ws=mix(vec3(.640,.720,.780),vec3(.505,.700,.775),smoothstep(.35,.95,film));
      float o=wv*mix(.42,.93,smoothstep(.30,.80,film)); lit=mix(lit,wl,o); sha=mix(sha,ws,o); roll=o*smoothstep(.35,.85,film); wetRef=on*max(w.b*.24,film*.18); }
    else { float o=.80*smoothstep(.10,.80,film+(sd.y-.5)*.3); lit=mix(lit,vec3(.640,.835,.810),o); sha=mix(sha,vec3(.490,.685,.770),o); } }
  float S=shadowAt(p+n*.03,k==1||k==7?.0075:.004,sd.x);
  if(k==1||k==7||k==2){ // the snow shades itself: march through its own thickness
    float o=0.; for(int i=1;i<8;i++){ vec3 q=p+uSun*(float(i)*.075); o=max(o,(snowAt(q.xz).r+(k==2?0.:aux.x)-q.y)/.05); } if((k==2||aux.x<uLow)&&(k!=1||aux.z<.5)) S*=1.-clamp(o,0.,1.);
  }
  float f;
  if(k==1) f=aux.z>.5?smoothstep(.34,.84,nl):smoothstep(.20,.45,nl); else if(k==7) f=smoothstep(.1,.5,nl); else if(k==5) f=.35+.65*step(.36,sd.z); else if(k==11) f=.45+.55*step(.30,sd.z); else if(k==12) f=1.; else if(k==2||k==8) f=1.; else f=smoothstep(-.02,.34,nl);
  if(roll>.01){ // the sheet carries the same swell as the sea behind it
    float w=6.2831853/uPer, a1=dot(p.xz,vec2(3.1,1.7))-uT*w*9., a2=dot(p.xz,vec2(-4.2,7.3))-uT*w*13., a3=dot(p.xz,vec2(6.3,-3.1))+uT*w*17.;
    vec3 m=normalize(vec3(0.,1.,0.)-vec3(.88,0.,.48)*.15*cos(a1)-vec3(-.45,0.,.89)*.07*cos(a2)-vec3(.90,0.,-.44)*.12*cos(a3)); f=mix(f,smoothstep(.34,.84,dot(m,uSun)),roll); }
  K=f*S; K=smoothstep(.22,.74,K+(sd.x-.5)*.2);
  K=mix(K,(.12+.44*smoothstep(-.45,1.,n.y*.7+nl*.5))*(.8+.2*S),cl*.92);           // under a cloud the light comes from everywhere: forms stay, cast shadows go
  if(uSky.z>.01&&(k==0||k==9||k==7||(k==1&&aux.z<.5))){ float m=uSky.z*clamp(n.y*.9+.3,0.,1.); lit*=mix(vec3(1.),vec3(.85,.83,.84),m); sha*=mix(1.,.92,m); }
  vec3 c=mix(sha,lit,K);
  if(k==1&&aux.z>.5){
    if(uPass==0&&uWaterY>-90.){ vec4 rf=refAt(p,.009); float rAmt=.58*smoothstep(.04,.12,snowAt(p.xz).r)*(1.-min(1.,film*2.5)); c=mix(c,mix(rf.rgb,c,.22),rAmt*rf.a); }
    c=mix(c,mix(vec3(.66,.76,.88),vec3(.97,.985,.96),K),.85*(1.-min(1.,film*2.5))*(1.-smoothstep(.035,.105,snowAt(p.xz).r+(sd.y-.5)*.05))); // it breaks white where it runs thin
  }
  if(uPass==0&&uWaterY>-90.&&wetRef>.01){ vec4 rf=refAt(p,.006); c=mix(c,mix(rf.rgb,c,.25),min(1.,wetRef*1.25)*rf.a); }
  c*=mix(vec3(1.),vec3(.965,.985,1.02),cl);
  if(k==0||k==9||k==10){ float up=clamp(n.y*.6+.5,0.,1.); c*=mix(vec3(1.),mix(vec3(.82,.83,.95),vec3(1.03,1.02,1.01),up),1.-K); }
  if(uGlow.w>.005){ vec3 gd=uGlow.xyz-p; float gdist=length(gd); float gf=uGlow.w*smoothstep(2.6,.08,gdist); float gn=.55+.45*max(dot(n,gd/(gdist+.01)),0.); float gsp=clamp(gf*gn*1.18,0.,1.); vec3 warm=mix(lit*vec3(1.16,.66,.30),vec3(1.,.54,.18),.62); c=mix(c,warm,gsp*.78); }
  if(uDoor.w>.01){
    if(k==10&&aux.z>.5) return lit;
    float dusk=min(uDoor.w,1.), lampOn=clamp(uDoor.w-1.,0.,1.);
    vec3 L=uDoor.xyz;
    bool inside=p.z<-1.19&&p.x>-2.50&&p.x<1.50&&p.y>.30&&p.y<2.48;
    if(inside){
      float ld=length(p-L), lf=.52+.48*smoothstep(2.8,.15,ld);
      vec3 roomC=mix(sha*vec3(.86,.68,.58),lit*vec3(1.16,.95,.66),clamp(.42+.58*lf,0.,1.));
      roomC=mix(roomC,vec3(1.,.93,.72),smoothstep(.34,.09,ld)*.88);
      vec3 darkIn=c*vec3(.28,.34,.56)+vec3(.01,.015,.04);
      c=mix(c,mix(darkIn,roomC,lampOn),dusk);
    }else{
      vec3 dayC=c;
      vec3 nightC=dayC*vec3(.46,.54,.78)+vec3(.02,.035,.075)+vec3(.035,.055,.095)*smoothstep(.55,.95,K);
      float spill=0.;
      if(p.z>-1.20){
        float tH=(-1.15-L.z)/max(p.z-L.z,.001);
        vec2 H=L.xy+(p.xy-L.xy)*tH;
        float xm=.5*(uShut.z+uShut.w);
        float opM=max(uShut.x,uShut.y);
        float xl=mix(xm-.008,uShut.z,smoothstep(0.,.72,uShut.x));
        float xr=mix(xm+.008,uShut.w,smoothstep(0.,.72,uShut.y));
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
`;
const VS_STROKE=GL_COMMON+`
layout(location=0) in vec2 q; layout(location=1) in vec3 aP; layout(location=2) in vec3 aN; layout(location=3) in vec3 aT;
layout(location=4) in vec2 aS; layout(location=5) in vec4 aL; layout(location=6) in vec4 aC; layout(location=7) in vec4 aR; layout(location=8) in vec4 aK; layout(location=9) in vec4 aX;
flat out vec3 vC; flat out vec4 vI; flat out vec2 vL2; out vec2 vU;
void main(){
  int k=int(aK.x*255.+.5); vec3 p=aP,n=aN,t=aT; float vis=place(k,p,n,t,aX,aR,false);
  float sw=clamp(.5+.078*p.x+.024*p.z+.16*(aR.z-.5)+.05*sin(p.z*1.3+p.x*.5),0.,1.);
  float brn=smoothstep(sw*.68,sw*.68+.30,uBorn);
  vis*=brn; bool bill=k==5||k==4||k==9||k==11; vec3 see=uPass==1?uSun:normalize(uEye-p);
  if(bill){ vec3 b=normalize(cross(see,t)); n=normalize(cross(t,b)); if(k!=9) n=normalize(n); }
  if(vis<.02||(uPass==1&&((k==13&&gapAt(p))||(k==10&&aX.y<.5)||k==1||k==2||k==3||k==4||k==6||k==7||k==8||k==11||k==12))){ gl_Position=vec4(2.,2.,2.,1.); return; }
  vec3 b=normalize(cross(n,t)); float lift=aK.w;
  float K; vec3 col=uPass==1?vec3(0.):paint(k,p,n,aL.rgb,aC.rgb,aX,aR,K);
  float qx=uBorn<.999?mix(-1.,q.x,brn):q.x;
  float sc=mix(.55,1.,vis);
  vec3 w=p+n*(lift*.045)+t*(qx*aS.x*(uBorn<.999?1.:sc))+b*(q.y*aS.y*mix(.45,1.,brn)*mix(.7,1.,vis/max(brn,.001)));
  gl_Position=(uPass==1?uLVP:uVP)*vec4(w,1.);
  if(uPass==0) gl_Position.z-=(lift*.0011+aR.w*.0004)*gl_Position.w;
  vU=vec2(q.x*.5+.5,q.y*.5+.5); vC=col; vI=vec4(floor(aK.y*255.+.5),vis,K,(k==3||k==4||k==6)?.45:1.);
  vL2=vec2(dot(uSun,t),dot(uSun,b));
}`;
const FS_STROKE=`#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray;
uniform sampler2DArray uBr; uniform int uPass; uniform float uAA;
flat in vec3 vC; flat in vec4 vI; flat in vec2 vL2; in vec2 vU; out vec4 o;
void main(){
  vec4 b=texture(uBr,vec3(vU,vI.x)); float a=b.a-(1.-vI.y)*(.25+.75*b.r);
  if(uPass==1){ if(a<.4) discard; o=vec4(1.); return; }
  float w=max(fwidth(a),.02); a=clamp((a-.42)/w+.5,0.,1.); if(a<.02) discard;
  vec2 g=(b.gb-.5)*2.; float r=-(g.x*vL2.x+g.y*vL2.y);
  float rel=clamp(r,-.8,.8)*vI.w*mix(.075,.13,vI.z);
  vec3 c=vC*(1.+rel)+vec3(1.,.97,.9)*smoothstep(.45,1.,r)*.035*vI.z*vI.w;
  o=vec4(c,a);
}`;
const VS_UNDER=GL_COMMON+`
layout(location=1) in vec3 aP; layout(location=2) in vec3 aN; layout(location=5) in vec4 aL; layout(location=6) in vec4 aC; layout(location=8) in vec4 aK; layout(location=9) in vec4 aX;
flat out vec3 vC; out float vV; out float vH;
void main(){ int k=int(aK.x*255.+.5); vec3 p=aP,n=aN,t=vec3(1.,0.,0.); vec4 r=vec4(.5);
  if(uPass==2&&(k==1||k==2||k==3||k==6||k==7||k==8)){ gl_Position=vec4(2.,2.,2.,1.); vV=-10.; vH=-1.; return; }
  float sw=clamp(.5+.078*aP.x+.024*aP.z+.05*sin(aP.z*1.3+aP.x*.5),0.,1.);
  vV=place(k,p,n,t,aX,r,true)*smoothstep(sw*.68+.16,sw*.68+.38,uBorn); float K; vC=uPass==1?vec3(0.):paint(k,p,n,aL.rgb,aC.rgb,aX,r,K)*.985;
  vH=uPass==2?(p.y-uWaterY):1.;
  if(uPass!=2) p-=n*(k==1?.022:.012);
  if(uPass==1&&k==13&&gapAt(p)) vV=-1.;
  if(uPass==1&&(k==1||k==3||k==6)){ gl_Position=vec4(2.,2.,2.,1.); vV=-10.; return; }
  gl_Position=(uPass==1?uLVP:uVP)*vec4(p,1.); }`;
const FS_UNDER=`#version 300 es
precision highp float; flat in vec3 vC; in float vV; in float vH; out vec4 o; void main(){ if(vV<.5||vH<.005) discard; o=vec4(vC,1.); }`;
const VS_PAPER=`#version 300 es
layout(location=0) in vec2 q; out vec2 u; void main(){u=q*.5+.5;gl_Position=vec4(q,.9999,1.);}`;
const FS_PAPER=`#version 300 es
precision highp float; in vec2 u; uniform vec2 uRes; out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){ vec2 p=u*uRes/uRes.y*1080.; float g=n(p*.55)*.5+n(p*.21+9.)*.35+n(vec2(p.x*.05,p.y*.6))*.3-.57;
  o=vec4(vec3(241.,234.,219.)/255.*(1.+g*.022),1.); }`;

const VS_HAND=`#version 300 es
layout(location=0) in vec2 q; uniform vec4 uC; uniform vec2 uS; out vec2 u; void main(){u=q;gl_Position=vec4(uC.xy+q*uS,0.,1.);}`;
const FS_HAND=`#version 300 es
precision highp float; in vec2 u; uniform vec4 uC; out vec4 o;
void main(){ float r=length(u); float fill=smoothstep(.62,.40,r), rim=smoothstep(.16,.0,abs(r-.56)), sh=smoothstep(1.,.5,r)*smoothstep(.45,.62,r);
  vec3 c=mix(vec3(.50,.58,.76),vec3(1.,.995,.97),clamp(fill+rim,0.,1.)); float a=max(sh*.50,max(fill*.46,rim*.92)); o=vec4(c,a*uC.w); }`;
