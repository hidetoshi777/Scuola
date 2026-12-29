// ---------- trees and stems, shared ----------
// one crown of leaf masses on a trunk. o: lean, trunk colours, leaf colours hi/mid/lo with shades, leaves per area, size of a leaf, fruit per mass and how to paint one
let FRUITS=[];
function tree(X,Z,H,R,c,o){const g=surf(X,Z)-.14,top=[X+o.lean,g+H,Z+.02],path=t=>[X+o.lean*t*t+.05*Math.sin(t*5),g+H*t,Z+.02*t],r0=o.r,fl=o.flute||.10;
  layMesh(tube(path,(t,a)=>r0*(1-.30*t)+r0*(o.foot||.8)*Math.exp(-t*9)*(1+.35*Math.sin(a*5+1))+r0*fl*(Math.sin(a*4+t*6)+.6*Math.sin(a*9-t*4)),22,o.nv||18),(p,n)=>{const h=o.hollow&&o.hollow(p);if(h)return h;const v=noise(p[0]*7,p[1]*2.6,p[2]*7);if(o.moss&&v>.05&&p[1]<g+H*.55&&n[0]>-.2&&noise(p[0]*3,p[1]*3,p[2]*3)>.02)return[pick(['#97A05C','#87955A','#A9AA66']),pick(['#4E6468','#465A66'])];return v>.14?o.bark[0]:v<-.22?o.bark[2]:o.bark[1]},{w:o.bw||.03,l:o.bl||.15,cover:5.5,jit:.12});
  const cl=[];for(const q of c)cl.push({c:[X+o.lean+q[0]*R[0],g+H+q[1]*R[1],Z+q[2]*R[2]],r:q[3]*R[0]});
  for(const k of cl){const e=k.c,d=V.sub(e,top);layMesh(tube(t=>V.add(top,[d[0]*t,d[1]*t*(1.2-.2*t)-.10*(1-t)*t-.08*(1-t),d[2]*t]),t=>r0*.36*(1-.62*t),7,8),()=>o.bark[1],{w:.024,l:.13,cover:3.4,jit:.1})}
  for(const k of cl){const root=[top[0],top[1]-.1,top[2]],L=V.len(V.sub(k.c,root)),id=plant(root,[k.c[0],Math.max(k.c[1],root[1]+.35),k.c[2]],1,Math.max(.5,L),k.c[0]*2+k.c[2],o.quick||6,3),X4=()=>[root[0],root[2],.75,id];
    const leaf=(p,n)=>{const v=noise(p[0]*4,p[1]*4,p[2]*4)+.38*(p[1]-k.c[1])/k.r+gauss()*.17,s=v>.26?0:v<-.14?2:1;return[pick(o.lit[s]),pick(o.sha[s]),1,9]};
    layMesh(blob(k.c,[k.r,k.r*.80,k.r*.94],d=>.18*noise(d[0]*3+k.c[0]*5,d[1]*3,d[2]*3)+.12*noise(d[0]*7,d[1]*7,d[2]*7+k.c[0]),[.35,-.8,.2],11,16),leaf,{w:.056,l:.12,cover:3.4,jit:.75,k:K.LEAF,x:X4,lift:.5});
    const N=Math.round(k.r*k.r*o.leaves*Math.max(.62,Q));for(let i=0;i<N;i++){const a=rr(0,6.283),y=rr(-.8,1),s=Math.sqrt(Math.max(0,1-y*y)),d=[Math.cos(a)*s,y,Math.sin(a)*s],n=V.norm(V.add(d,[gauss()*.55,gauss()*.4+.15,gauss()*.55])),hang=o.hang||0,t=V.norm(V.cross(n,[gauss()+.3,gauss()*.6,gauss()+hang])),e=rr(.92,1.22),p=V.add(k.c,[d[0]*k.r*e,d[1]*k.r*.8*e,d[2]*k.r*.94*e]),c=leaf(p,d);
      stroke(p,n,t,rr(o.leaf[0],o.leaf[1]),rr(o.leaf[2],o.leaf[3]),vary(c[0],9),vary(c[1],7),{k:K.LEAF,lift:rr(.3,1),x:X4(),br:rnd()<.45?16+(rnd()*4|0):rnd()<.75?12+(rnd()*4|0):undefined})}
    for(let i=0,tr=0;i<o.fruit&&tr<60;tr++){const a=rr(-.4,3.5),y=rr(-.75,.45),s=Math.sqrt(1-y*y),d=[Math.cos(a)*s,y,Math.sin(a)*s],p=V.add(k.c,[d[0]*k.r*1.05,d[1]*k.r*.86,d[2]*k.r*1.0]);if(cl.some(j=>j!==k&&V.len(V.sub(p,j.c))<j.r*.98)||FRUITS.some(f=>V.len(V.sub(p,f))<.26))continue;i++;FRUITS.push(p);
      const fid=plant([p[0],p[1]+.1,p[2]],p,.1,1,p[0]*3+p[2],1,4);o.hangFruit(p,K.FRUIT,()=>[root[0],root[2],.75,fid])}}
  return cl}
// a grass or herb stem the hand can bend. t runs 0..1 from foot to tip
function stem(x,z,h,lean,c,w,habit=1){const g=surf(x,z)-.03,ph=x*1.3+z+rr(0,1.5),lz=rr(-.25,.25)*h,n=Math.max(2,Math.round(h/.13)),pt=t=>[x+lean*h*t*t,g+h*(t-.18*lean*lean*t*t),z+lz*t*t],id=plant([x,g,z],pt(1),h/1.2,1.2,ph,9.5/Math.sqrt(Math.max(.3,h)),habit);
  for(let j=0;j<n;j++){const t=(j+.5)/n;stroke(pt(t),[0,0,1],V.norm(V.sub(pt(t+.05),pt(t-.05))),h/n*1.55,w*lerp(1.1,.6,t)*rr(.8,1.25),vary(c[0],10),vary(c[1],8),{k:K.STEM,lift:rr(.1,.5),x:[x,z,t*h/1.2,id],br:16+(rnd()*4|0)})}return{pt,id,x,z,h,X:t=>[x,z,t*h/1.2,id]}}
// a fern: fronds that rise and arch over, feathered on both sides
function fern(x,z,n,h,c){const g=surf(x,z)-.04;for(let i=0;i<n;i++){const a=i/n*6.283+rr(-.3,.3),l=h*rr(.75,1.15),dx=Math.cos(a)*l*.95,dz=Math.sin(a)*l*.75,pt=t=>[x+dx*Math.pow(t,1.35),g+l*.85*(1.55*t-.95*t*t),z+dz*Math.pow(t,1.35)],id=plant([x,g,z],pt(1),h/1.2,1.2,x*2+i,8,2),X=t=>[x,z,t*h/1.2,id],C=pick(c);
    for(let j=0;j<4;j++){const t=(j+.5)/4;stroke(pt(t),[0,.4,.9],V.norm(V.sub(pt(t+.05),pt(t-.05))),l*.36,.013,vary(C[0],6),vary(C[1],6),{k:K.STEM,lift:.2,x:X(t)})}
    const m=Math.round(11*Math.max(.7,Q));for(let j=1;j<m;j++){const t=.12+.86*j/m,f=V.norm(V.sub(pt(t+.04),pt(t-.04))),sd=V.norm(V.cross(f,[0,1,0])),w=l*.34*Math.sin(Math.min(1,(1.03-t)*1.5)*1.45)*rr(.85,1.1);for(const s of[-1,1]){const d=V.norm(V.add(V.mul(sd,s),V.add(V.mul(f,.45),[0,-.18,0])));stroke(V.add(pt(t),V.mul(d,w*.5)),V.norm(V.add([0,1,.2],V.mul(sd,s*.3))),d,w,.026*(1.15-.5*t),vary(C[0],9),vary(C[1],7),{k:K.STEM,lift:rr(.3,.7),x:X(t),br:rnd()<.65?16+(j&3):12+(j&3)})}}}}
const part=(id,fn)=>{const a=ST.n;fn();for(let i=a;i<ST.n;i++)ST.f[i*FL+15]=id};
// a small painted boat, leaning to show its side. c = the five bands from the rail down
function boatAt(C,yaw,y0,G,c){const L=1.10*G,cy=Math.cos(yaw),sy=Math.sin(yaw),tilt=-.42,to=(u,v,y)=>{const Y=y*Math.cos(tilt)-v*Math.sin(tilt),V2=y*Math.sin(tilt)+v*Math.cos(tilt);return[C[0]+cy*u+sy*V2*G,y0+Y*G,C[1]-sy*u+cy*V2*G]};
  const half=u=>.40*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.4)),.62),sheer=u=>.30+.20*u*u*u*u+.10*Math.max(0,u)**3,keel=u=>.0+.24*Math.pow(Math.abs(u),5);
  const hull=(u,s,k)=>{const h=half(u)*k,a=s*1.45,y=lerp(keel(u),sheer(u),Math.pow(Math.abs(s),1.25));return to(u*L,h*Math.sin(a)/Math.sin(1.45),y)};
  const paint=(s,u)=>{const t=Math.abs(s);return t>.90?c[0]:t>.76?c[1]:t>.70?c[2]:t>.30?c[3]:c[4]};
  for(const[k,ins]of[[1,0],[.90,1]]){const m=mesh(),NU=26,NV=18;for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const U=a=>-1+2*a/NU,S=b=>-1+2*b/NV,p=(a,b)=>hull(U(a)*.995,S(b),k),nn=(a,b)=>{const A=V.sub(p(Math.min(NU,a+.5),b),p(Math.max(0,a-.5),b)),B=V.sub(p(a,Math.min(NV,b+.5)),p(a,Math.max(0,b-.5)));let n=V.norm(V.cross(A,B));const o=V.sub(p(a,b),to(U(a)*L,0,.25));if((V.dot(n,o)<0)!==(!!ins))n=V.mul(n,-1);return n};const q=(a,b)=>[S(b),U(a),0];quad(m,p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),nn(i,j),nn(i+1,j),nn(i+1,j+1),nn(i,j+1),V.norm(V.sub(p(i+1,j),p(i,j))),q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1))}
    layMesh(m,(p,n,q)=>ins?(noise(q[0]*9,q[1]*2)>.1?['#D9BE94','#83799A']:['#C2A27A','#6E6584']):paint(q[0],q[1]),{w:.026,l:.11,cover:6,jit:.05,br:()=>20+(rnd()*4|0)})}
  const wd=()=>pick([['#DCC39A','#8A80A0'],['#C6A67E','#736A8A']]);for(const u of[-.45,.02,.48]){const h=half(u)*.86;layMesh(block(to(u*L,0,.25),V.sub(to(u*L+.05,0,.25),to(u*L,0,.25)),[0,.012,0],V.sub(to(u*L,h,.25),to(u*L,0,.25)),.02),wd,{w:.024,l:.11,cover:5,jit:.05,br:()=>20+(rnd()*4|0)})}
  for(const s of[-1,1])layMesh(tube(t=>to(-.62*L+1.25*L*t,s*.10+.05*t*s,.33+.03*s),t=>.013+(t>.78?.022*Math.sin((t-.78)/.22*Math.PI):0),14,6),wd,{w:.018,l:.12,cover:5});
  // the eye at the bow
  for(const s of[1]){const p=hull(.80,s*.62,1.02),n=V.norm(V.sub(p,to(.80*L,0,.25)));stroke(p,n,V.norm(V.sub(to(1,0,.3),to(0,0,.3))),.10,.052,'#F6EFDD','#A9A8C4',{lift:.7,br:12});stroke(p,n,[1,0,0],.034,.034,'#3A3550','#2A2844',{lift:.95,br:13})}}
