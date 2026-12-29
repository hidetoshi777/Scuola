// ---------- the rare thing: something each place does only once in a while ----------
// it comes after a minute or two of looking, never at the same moment, then not again for a good while. with #raro in the address it comes at once
const SOON=()=>{try{if(/raro/.test(location.hash))return true}catch(_){}try{return /raro/.test(parent.location.hash)}catch(_){return false}};
Scene.prototype.rarely=function(dt,o,calm,make){if(this.guest){this.guest.step(dt,this,o);if(this.guest.gone)this.guest=null;return}if(!o.live)return;const R=(a,b)=>a+(b-a)*Math.random();
  if(this.rareIn===undefined)this.rareIn=SOON()?4:R(70,130);this.rareIn-=dt;if(this.rareIn<0&&calm&&!(this.sky&&this.sky.busy)){this.guest=make();this.rareIn=SOON()?20:R(200,360)}};
Scene.prototype.visit=function(make){this.guest=make();return this.guest};
const ofLimb=(id,fn)=>{const a=ST.n;fn();for(let i=a;i<ST.n;i++)ST.f[i*FL+15]=id};
const ease=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-dt*r));
const near2=(o,x,z)=>o.at?Math.hypot(o.at[0]-x,o.at[1]-z):9;
// ---------- a path drawn once and then walked: smooth through its points, measured in length ----------
class Trail{
  constructor(P){const g=i=>P[clamp(i,0,P.length-1)],q=[];for(let i=0;i<P.length-1;i++)for(let k=0;k<24;k++){const f=k/24,a=g(i-1),b=g(i),c=g(i+1),e=g(i+2);q.push([0,1].map(d=>.5*(2*b[d]+(c[d]-a[d])*f+(2*a[d]-5*b[d]+4*c[d]-e[d])*f*f+(3*b[d]-a[d]-3*c[d]+e[d])*f*f*f)))}q.push(P[P.length-1]);this.q=q;this.s=[0];for(let i=1;i<q.length;i++)this.s.push(this.s[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));this.len=this.s[q.length-1]}
  at(s){const S=this.s,q=this.q;s=clamp(s,0,this.len);let a=0,b=q.length-1;while(b-a>1){const m=a+b>>1;S[m]<=s?a=m:b=m}const f=(s-S[a])/(S[b]-S[a]||1);return[lerp(q[a][0],q[b][0],f),lerp(q[a][1],q[b][1],f)]}
  way(s){const a=this.at(s-.06),b=this.at(s+.06);return Math.atan2(b[1]-a[1],b[0]-a[0])}
}
// ---------- four-legged ones: fox and wildcat share their joints ----------
// x forward, y up. 0 trunk, 1 head, 2 neck, 3 4 / 5 6 fore legs, 7 8 9 / 10 11 12 hind legs, 13 14 15 tail. legs hang down from their joint, tail pieces run back from theirs
const QL={fa:.128,fb:.150,ha:.128,hb:.118,hc:.098};
function quadBody(o){const w=.019,L={w,l:.062,cover:8,jit:.25,lift:.25},T=o.tint;
  ofLimb(0,()=>{const c=(p,n)=>T(0,p,n);layMesh(blob([.115,.002,0],[.118,.086*o.deep,.068],null,[-1,-.1,0],9,14),c,L);layMesh(blob([-.02,.012,0],[.150,.070*o.deep,.060],null,[-1,0,0],10,14),c,L);layMesh(blob([-.155,.006,0],[.090,.080*o.deep,.064],null,[-1,-.25,0],8,13),c,L)});
  ofLimb(2,()=>{layMesh(blob([.050,.040,0],[.082,.062,.052],null,[-1,-.6,0],8,12),(p,n)=>T(2,p,n),{...L,l:.055});if(o.ruff)for(let i=0;i<34;i++){const z=rr(-.042,.042);stroke([.075+rr(-.03,.03),-.004+rr(-.03,.02),z],V.norm([.4,.1,z*20]),V.norm([.25,-1,0]),.062,.020,vary('#FBF3E4',5),vary('#B9BBD4',5),{lift:rr(.2,.5)})}});
  ofLimb(1,()=>{const c=(p,n)=>T(1,p,n),m=o.muzzle;layMesh(blob([.030,.012,0],o.skull,null,[1,-.1,0],8,13),c,{w:.015,l:.036,cover:8});layMesh(blob([.075+m*.35,-.008,0],[m*.75,.022,.021],d=>-.30*Math.max(0,d[0]),[1,0,0],7,11),c,{w:.013,l:.032,cover:8});
    stroke([.074+m*.92,-.003,0],V.norm([.7,.7,0]),[0,0,1],.022,.017,'#2B2733','#26263C',{lift:.6,br:12});
    for(const s of[-1,1]){const[ex,ez,eg,ef]=o.ey||[.064,.74,1,0],en=ef?[1,.55,s*.35]:[.55,.45,s*.8],ed=ef?[.1,.15*1,s]:[1,.35,0];stroke([ex,.024,s*(o.skull[2]*ez)],V.norm(en),V.norm(ed),.022*eg,.017*eg,...o.eye,{lift:.55,br:12});stroke([ex+.004,.025,s*(o.skull[2]*(ez-.01))],V.norm(en),ef?[0,1,0]:[1,0,0],.012*eg,.013*eg,'#25222E','#22223A',{lift:.85,br:12});
      const E=[-.004,.036,s*o.skull[2]*.60],h=o.ear,d=V.norm([-.12,1,s*.24]);layMesh(tube(t=>V.add(E,V.mul(d,h*1.1*t)),(t,a)=>h*.40*Math.pow(1-t*.97,.8)*(1-.35*Math.abs(Math.cos(a+.6))),5,9),(p,n)=>{const t=(p[1]-E[1])/h;return n[0]>.35?o.earIn:t>.60?o.earTip:o.earOut},{w:.013,l:.034,cover:7,jit:.12})}});
  const seg=(id,len,w0,w1,k)=>ofLimb(id,()=>{const n=Math.max(4,Math.round(len/.021));for(let j=0;j<n;j++){const t=(j+.5)/n,ww=lerp(w0,w1,t);for(const[X,Z,N]of[[0,ww*.32,[0,.1,1]],[0,-ww*.32,[0,.1,-1]],[ww*.30,0,[1,.1,0]],[-ww*.30,0,[-1,.1,0]]]){const c=T(k,[X,-t*len,Z],N,t);stroke([X,-t*len,Z],N,[gauss()*.06,-1,gauss()*.06],len/n*3.2,ww*1.05,vary(c[0],6),vary(c[1],5),{lift:rr(.1,.4)})}}});
  for(const i of[3,5]){seg(i,QL.fa,.062,.044,3);seg(i+1,QL.fb,.038,.028,4)}for(const i of[7,10]){seg(i,QL.ha,.098,.058,5);seg(i+1,QL.hb,.052,.032,6);seg(i+2,QL.hc,.030,.027,7)}
  for(const i of[4,6,9,12])ofLimb(i,()=>{const y=-(i===4||i===6?QL.fb:QL.hc);for(let k=0;k<3;k++){const c=T(8,[0,y,0],[0,1,0],1);stroke([.012+k*.006,y+.012-k*.003,(k-1)*.010],[.2,1,(k-1)*.4],[1,-.1,0],.046,.022,vary(c[0],6),vary(c[1],5),{lift:.5,br:12})}});
  for(let k=0;k<3;k++)ofLimb(13+k,()=>{const[a,b]=[o.tail[k],o.tail[k+1]];layMesh(tube(t=>[-o.tl*t*1.12,0,0],t=>lerp(a,b,t),6,11),(p,n)=>T(9,[p[0]-k*o.tl,p[1],p[2]],n,(k-p[0]/o.tl)/3),{w:w*1.1,l:.070,cover:7,jit:.30,lift:.3});if(k===2)for(let i=0;i<14;i++){const c=T(9,[-3*o.tl,0,0],[0,1,0],1),z=rr(-1,1)*b;stroke([-o.tl*1.10+rr(-.02,.02),rr(-1,1)*b,z],V.norm([-.3,.6,z*30]),[-1,rr(-.3,.3),0],.05,.018,vary(c[0],5),vary(c[1],5),{lift:.4})}})}
// the fox in its winter coat, and the wildcat of the mountain
const foxTint=(k,p,n,t)=>{const v=noise(p[0]*26,p[1]*26,p[2]*26+k);const W=['#FBF3E4','#B6B8D2'],D=['#4A3B42','#2F2B45'];
  if(k===0)return n[1]<-.45?W:n[1]>.72?(v>0?['#B9663A','#6E4660']:['#A8562F','#603C58']):v>.18?['#DD8E54','#8A5E72']:['#CC7440','#7C5069'];
  if(k===2)return n[1]<-.15?W:v>.1?['#DA8A50','#885C70']:['#C97040','#7A4E68'];
  if(k===1)return p[1]<-.012||n[1]<-.25||p[0]>.075&&n[1]<.35?W:v>.1?['#DC8C52','#8A5E72']:['#CB7341','#7C5069'];
  if(k===3||k===5)return v>0?['#CF7A46','#7F546C']:['#BE693A','#724A64'];if(k===4||k===6)return t<.35?['#B4633A','#69455F']:D;if(k>6&&k<9)return D;return t>.86?W:t>.62&&v>.25?['#8A5038','#543850']:n[1]>.4?(v>0?['#C97243','#7B4F68']:['#B25F37','#68445E']):['#DB9058','#8B6074']};
const foxBody=()=>quadBody({tint:foxTint,deep:1,ruff:1,muzzle:.056,skull:[.058,.044,.046],ear:.060,eye:['#C98F45','#7A5A60'],earIn:['#F3E6D2','#A9A4C2'],earOut:['#C97040','#7A4E68'],earTip:['#40343C','#2C2942'],tl:.125,tail:[.026,.052,.058,.024]});
const catTint=(k,p,n,t)=>{const v=noise(p[0]*24,p[1]*24,p[2]*24+k),A=v>0?['#D6C0A0','#857B9C']:['#C6AE8E','#786E92'],D=['#8C745E','#574D6C'],W=['#F0E2C8','#AAA2BE'];
  if(k===0)return n[1]<-.5?W:n[1]>.86&&Math.abs(p[2])<.012?D:Math.sin(p[0]*62+Math.abs(p[2])*18+1.6*noise(p[1]*14,p[2]*9))>.62?D:A;if(k===2)return n[1]<-.2?W:Math.sin(p[0]*58)>.6?D:A;
  if(k===1)return p[1]<-.016||p[0]>.078&&n[1]<.4?['#F6EBD6','#B2AAC4']:n[1]>.35&&Math.sin(p[2]*170+1.5)>.45||n[1]<=.35&&Math.sin(p[1]*150)>.75?D:A;if(k===9)return t>.82||Math.sin(t*24-1.2)>.35&&t>.30?['#54463F','#38324E']:A;if(k===8)return['#CDB697','#7F7598'];return Math.sin(t*15+k)>.55?D:A};
const catBody=()=>quadBody({tint:catTint,deep:1.04,ruff:0,muzzle:.020,skull:[.066,.059,.064],ear:.050,ey:[.094,.44,1.35,1],eye:['#B9C063','#5F7A62'],earIn:['#D9BCA4','#9C88A4'],earOut:['#9A846C','#5C5474'],earTip:['#6A5A4E','#433C58'],tl:.115,tail:[.028,.036,.040,.036]});
// two bones between a joint and a foot; k says to which side the middle one bends
const bones=(J,F,a,b,k)=>{const dx=F[0]-J[0],dy=F[1]-J[1],d=clamp(Math.hypot(dx,dy),Math.abs(a-b)+.004,a+b-.001),f=Math.atan2(dx,-dy),q=f+k*Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),M=[J[0]+a*Math.sin(q),J[1]-a*Math.cos(q)];return[q,M,Math.atan2(F[0]-M[0],-(F[1]-M[1]))]};
class Beast{
  constructor(B,G,floor,tl){this.B=B;this.tl=tl;this.G=G;this.floor=floor;this.x=this.z=this.a=this.v=this.d=this.t=0;this.sit=this.low=this.pit=this.air=this.tuck=this.ro=0;this.nk=this.hp=this.hy=this.hr=0;this.wag=0;this.tp=.1;this.vis=0;this.stride=.50;this.duty=.5;this.beat=[0,.5,.5,0];this.fall=[0,0,0,0];this.neck=[.098,.082];this.up=.74;this.rump=.170}
  get look(){return this.vis>.3?[this.x,.5,this.z]:null}
  // where foot i is in its step: [along, height]. planted, it goes back exactly as fast as the body goes forward
  foot(i){const u=((this.d/this.stride+this.beat[i])%1+1)%1,S=this.stride*this.duty,m=clamp(this.v/.22);return u<this.duty?[lerp(S/2,-S/2,u/this.duty)*m,0]:[lerp(-S/2,S/2,sstep(0,1,(u-this.duty)/(1-this.duty)))*m,Math.sin((u-this.duty)/(1-this.duty)*Math.PI)*.055*m]}
  // which feet have just come down
  falls(){const out=[];for(let i=0;i<4;i++){const u=((this.d/this.stride+this.beat[i])%1+1)%1,on=u<this.duty?1:0;if(on&&!this.fall[i]&&this.v>.05)out.push(i);this.fall[i]=on}return out}
  draw(show){if(this.vis<.02)return;const G=this.G,Y=turnY2(this.a),ca=Math.cos(this.a),sa=Math.sin(this.a),fl=(x,z=0)=>this.floor(this.x+(ca*x-sa*z)*G,this.z+(sa*x+ca*z)*G),y1=fl(.16),y0=fl(-.17),mv=clamp(this.v/.3),u=this.d/this.stride*TAU,base=(y0+y1)/2+this.air;
    const h=lerp(.272,this.rump,this.sit)-this.low*.07+.008*mv*Math.cos(u*2)*(1-this.tuck),pit=Math.atan2(y1-y0,.33*G)*(1-this.tuck)+this.pit+this.up*this.sit+.02*mv*Math.sin(u*2),cp=Math.cos(pit),sp=Math.sin(pit),cr=Math.cos(this.ro),sr=Math.sin(this.ro),br=1+.012*Math.sin(this.t*2.6);
    const P=p=>[cp*p[0]-sp*p[1],h+sp*p[0]+cp*p[1]],Rz=a=>{const c=Math.cos(a),s=Math.sin(a);return v=>[c*v[0]-s*v[1],s*v[0]+c*v[1],v[2]]},Rx=v=>[v[0],cr*v[1]-sr*v[2],sr*v[1]+cr*v[2]],J={};
    J[0]=[[0,h,0],v=>Rz(pit)(Rx(v))];
    const na=pit*(1-.55*this.sit)+this.nk,N=P([.170,.030]),rn=Rz(na),e=rn([...this.neck,0]);J[2]=[[N[0],N[1],0],rn];const ch=Math.cos(this.hy),sh=Math.sin(this.hy),cq=Math.cos(this.hr),sq=Math.sin(this.hr),rh=Rz(this.hp);J[1]=[[N[0]+e[0],N[1]+e[1],0],v=>{let[x,y,z]=v;[y,z]=[cq*y-sq*z,sq*y+cq*z];[x,y,z]=rh([x,y,z]);return[ch*x-sh*z,y,sh*x+ch*z]}];
    for(let i=0;i<4;i++){const fore=i&1,s=i<2?1:-1,q=P(fore?[.140,-.018]:[-.150,.002]),z=s*.040,[fx,fy]=this.foot(i);let X=(fore?lerp(.150,.092,this.sit):lerp(-.165,.000,this.sit))+fx*(1-this.tuck),Yf=(fl(X,z)-(y0+y1)/2)/G+fy-this.air/G;
      const k=this.tuck,T=fore?[q[0]+.12+.05*this.pit,q[1]-.15]:[q[0]-.10-.06*this.pit,q[1]-.17];X=lerp(X,T[0],k);Yf=lerp(Yf,T[1],k);
      if(fore){const[a,m,b]=bones(q,[X,Yf+.012],QL.fa,QL.fb,-1),o=i===1?3:5;J[o]=[[q[0],q[1],z],Rz(a)];J[o+1]=[[m[0],m[1],z],Rz(b)]}
      else{const sw=clamp(fy/.05),l=lerp(.42+.35*sw,1.32,this.sit)*(1-.4*k)+fx*-1.2,H=[X-QL.hc*Math.sin(l),Yf+.010+QL.hc*Math.cos(l)],[a,m,b]=bones(q,H,QL.ha,QL.hb,1),o=i===0?7:10;J[o]=[[q[0],q[1],z],Rz(a)];J[o+1]=[[m[0],m[1],z],Rz(b)];J[o+2]=[[H[0],H[1],z],Rz(l)]}}
    let at=P([-.225,.030]),z=0;const tl=this.tl;for(let k=0;k<3;k++){const an=pit*(1-k*.4)+this.tp*(k===0?1:k===1?.35:-.5)+.05*mv*Math.sin(u*2-k),yw=(this.wag+.10*Math.sin(this.t*1.7-k*.9))*(k+1)*.5,c=Math.cos(yw),n=Math.sin(yw),r0=Rz(an),r=v=>{const q=r0(v);return[c*q[0]-n*q[2],q[1],n*q[0]+c*q[2]]};J[13+k]=[[at[0],at[1],z],r];const q=r([-tl,0,0]);at=[at[0]+q[0],at[1]+q[1]];z+=q[2]}
    show.emit(this.B(),(id,p)=>{const[o,r]=J[id],q=r(id===0?[p[0],p[1]*br,p[2]*br]:p),w=Y([(o[0]+q[0])*G,(o[1]+q[1])*G,(o[2]+q[2])*G]);return{p:[this.x+w[0],base+w[1],this.z+w[2]],r:v=>Y(r(v))}},this.vis,undefined,G)}
}
const turnY2=a=>{const c=Math.cos(a),s=Math.sin(a);return v=>[c*v[0]-s*v[2],v[1],s*v[0]+c*v[2]]};
