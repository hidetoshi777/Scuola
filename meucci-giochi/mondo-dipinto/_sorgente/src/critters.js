// ---------- animals that more than one place has ----------
// a slow one with its house on its back: hermit crab, snail
class Housed{
  constructor(x,z,G,body,rocks=[],pace=1){this.B=body;this.rocks=rocks;this.pace=pace;this.x=x;this.z=z;this.G=G;this.a=rr(-2,2);this.v=0;this.d=0;this.in=1;this.wait=rr(1,2.5);this.w=0}
  step(dt,S,hand,alarm){const dh=hand?Math.hypot(hand[0]-this.x,hand[1]-this.z):9,sh=alarm||dh<.75;this.wait-=dt;if(sh)this.wait=Math.max(this.wait,1.8+rnd());this.in+=((this.wait>0&&(sh||this.shy)?1:0)-this.in)*(1-Math.exp(-dt*(sh?16:1.6)));this.shy=sh||this.shy&&this.wait>0;
    const go=!this.shy&&this.in<.1;this.w-=dt;if(this.w<0){this.w=rr(1.2,3);this.tn=rr(-.7,.7)}let tn=this.tn||0;const X=this.x+Math.cos(this.a)*.32,Z=this.z+Math.sin(this.a)*.32;if(clearSD(X,Z)>-.32||this.rocks.some(s=>Math.hypot(X-s[0],Z-s[1])<s[2]+.16))tn=1.5;
    const st=.5+.5*Math.sin(this.d*46+this.w*4);this.v+=((go?(.03+.10*st)*this.pace:0)-this.v)*(1-Math.exp(-dt*6));this.a+=tn*dt*Math.min(1,this.v*14);this.x+=Math.cos(this.a)*this.v*dt;this.z+=Math.sin(this.a)*this.v*dt;this.d+=this.v*dt}
  draw(show){const R=turnY(this.a),G=this.G,y=ground(this.x,this.z),ro=.10*Math.sin(this.d*46)*(1-this.in),c=Math.cos(ro),s=Math.sin(ro);show.emit(this.B(),(id,p)=>{const v=id?[p[0]*(1-.55*this.in)-.045*this.in,p[1]*(1-.25*this.in)+.006*Math.sin(show.t*3+this.x),p[2]*(1-.4*this.in)]:p,r=q=>id?q:[q[0],c*q[1]-s*q[2],s*q[1]+c*q[2]],w=R(V.mul(r(v),G));return{p:[this.x+w[0],y+w[1]+.004,this.z+w[2]],r:q=>R(r(q))}},id=>id?1-sstep(.75,.98,this.in):1,undefined,G)}
}
// a bird that watches from its perches, shifts its weight, and goes round when something bothers it
class Flyer{
  constructor(perch,body,k=1,G=1.15,room=[-4.3,4.3,-3.6,2.6]){this.P=perch;this.B=body;this.room=room;this.k=k;this.p=perch[k].slice();this.a=2.6;this.u=-1;this.wait=rr(9,14);this.hd=0;this.ht=0;this.b=1;this.open=0;this.fl=0;this.roll=0;this.pit=0;this.t=0;this.G=G}
  fly(){let j;do j=rnd()*this.P.length|0;while(j===this.k);const A=this.p.slice(),B=this.P[j],d=Math.hypot(B[0]-A[0],B[2]-A[2]),s=rnd()<.5?1:-1,mx=(A[0]+B[0])/2,mz=(A[2]+B[2])/2,n=[-(B[2]-A[2])/d,(B[0]-A[0])/d],w=1.7+d*.25,H=Math.max(A[1],B[1])+.75;
    this.C=[A,[lerp(A[0],mx,.6)+n[0]*w*s*.9,H,lerp(A[2],mz,.6)+n[1]*w*s*.7],[lerp(B[0],mx,.45)+n[0]*w*s,H+.25,lerp(B[2],mz,.45)+n[1]*w*s*.7],B].map(p=>[clamp(p[0],this.room[0],this.room[1]),p[1],clamp(p[2],this.room[2],this.room[3])]);this.k=j;this.u=0;this.T=3.2+d*.42;this.call=1}
  at(u){const c=1-u,C=this.C;return[0,1,2].map(d=>c*c*c*C[0][d]+3*c*c*u*C[1][d]+3*c*u*u*C[2][d]+u*u*u*C[3][d])}
  step(dt,ray,alarm){this.t+=dt;this.call=0;if(this.u<0){this.wait-=dt;this.open+=(0-this.open)*(1-Math.exp(-dt*7));this.b-=dt;if(this.b<0){this.b=rr(.8,3);this.ht=rr(-1.1,1.1)}this.hd+=(this.ht-this.hd)*(1-Math.exp(-dt*9));this.pit*=Math.exp(-dt*5);this.roll*=Math.exp(-dt*5);
      const near=ray&&nearRay([this.p[0],this.p[1]+.2,this.p[2]],ray)<.6;if(near||this.wait<0||alarm&&!this.al&&this.p[1]<.8){this.fly()}this.al=alarm;return}
    this.u=Math.min(1,this.u+dt/this.T*(.55+.9*sstep(0,.18,this.u))*(1-.45*sstep(.82,1,this.u)));const u=this.u,q=this.at(u),n=this.at(Math.min(1,u+.012)),v=V.sub(n,this.at(Math.max(0,u-.012)));this.p=q;const h=Math.hypot(v[0],v[2]);
    if(h>1e-3){const da=wrapA(Math.atan2(v[2],v[0])-this.a),k=1-Math.exp(-dt*(u<.1?5:9));this.a+=da*k;this.roll+=(clamp(da*k/dt*.55,-.6,.6)-this.roll)*(1-Math.exp(-dt*4))}
    this.open+=(1-this.open)*(1-Math.exp(-dt*12));const eff=clamp(1.15-u*2.1,0,1)+sstep(.80,.94,u)*.9;this.eff=(this.eff||0)+(eff-(this.eff||0))*(1-Math.exp(-dt*5));this.fl+=dt*lerp(6,19,Math.min(1,this.eff));this.pit+=(clamp(v[1]/(h+1e-3),-.5,.6)*.7+sstep(.8,.97,u)*.6-this.pit)*(1-Math.exp(-dt*6));this.hd*=Math.exp(-dt*5);if(u>=1){this.u=-1;this.wait=rr(10,20);this.p=this.P[this.k].slice()}}
  draw(show){const G=this.G,o=this.open,cp=Math.cos(this.pit),sp=Math.sin(this.pit),cr=Math.cos(this.roll),sr=Math.sin(this.roll),Y=turnY(this.a),f=(.62*Math.min(1,.12+(this.eff||0))*Math.sin(this.fl)+.16)*o+(1-o)*1.25,cf=Math.cos(f),sf=Math.sin(f),hy=turnY(this.hd),bob=.035+(1-o)*.004*Math.sin(this.t*2.2)-o*.02*Math.sin(this.fl)*(this.eff||0);
    const B=v=>{let[x,y,z]=v;[y,z]=[cr*y-sr*z,sr*y+cr*z];[x,y]=[cp*x-sp*y,sp*x+cp*y];return Y([x,y,z])};
    show.emit(this.B(),(id,p)=>{let v=p,r=q=>q;if(id===1||id===2){const s=id===1?1:-1;r=q=>[q[0],cf*q[1]+s*sf*q[2],cf*q[2]-s*sf*q[1]];const w=r(p);v=[w[0]*1+.01,w[1]+.150,w[2]]}else if(id===3){const c=[.105,.15,0],w=hy(V.sub(p,c));v=V.add(c,w);r=hy}
      const w=B(V.mul(V.sub(v,[0,o*.12,0]),G));return{p:[this.p[0]+w[0],this.p[1]+w[1]+bob+o*.12*G,this.p[2]+w[2]],r:q=>B(r(q))}},id=>id===1||id===2?sstep(.15,.6,o):id===4?1-sstep(.1,.5,o):1,undefined,G)}
}
