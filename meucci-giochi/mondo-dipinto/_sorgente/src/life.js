// ---------- the carp think for themselves: each keeps its own round, comes up to a quiet finger, bolts from a sudden one ----------
class Shoal{
  constructor(){this.f=RING.map((R,i)=>{const a=R.at(R.a),L=FISH[i].L,x=R.c[0]+R.r[0]*Math.cos(a),z=R.c[1]+R.r[1]*Math.sin(a);return{L,R,u:R.a,x,z,y:R.z,a:Math.atan2(R.r[1]*Math.cos(a)*R.d,-R.r[0]*Math.sin(a)*R.d),v:.35,w:0,k:0,fear:0,ph:i*1.9,b:0,shy:[1.0,.62,.42,.34,1.5][i],side:i&1?1:-1}});this.near=0;this.bolt=0}
  step(dt,o){const f=this.f,g=o.finger,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));this.bolt=0;let near=0;
    for(let i=0;i<f.length;i++){const q=f[i],R=q.R,L=q.L;
      // its own round: a point that swims ahead and waits if the fish has wandered off
      let A=R.at(q.u),tx=R.c[0]+R.r[0]*Math.cos(A),tz=R.c[1]+R.r[1]*Math.sin(A);const td=Math.hypot(tx-q.x,tz-q.z);if(td<.55+.25*L)q.u=(q.u+R.d*dt*.62/R.len+1)%1;
      let dx=tx-q.x,dz=tz-q.z,l=Math.hypot(dx,dz)||1,want=lerp(.12,.44,sstep(.15,.7,l));dx/=l;dz/=l;
      if(g){const gx=g[0]-q.x,gz=g[1]-q.z,d=Math.hypot(gx,gz)||1;
        if(o.tap&&d<1.5){q.fear=Math.max(q.fear,1.15-d*.35);q.k=0;this.bolt=1}
        const calm=o.speed<1.5&&q.fear<.12;q.k+=((calm?1:0)-q.k)*(1-Math.exp(-dt*(calm?q.shy:2.2)));
        if(q.fear>.12){dx=-gx/d;dz=-gz/d;want=.5+2.3*q.fear}
        else if(q.k>.25){const r=.40*L+.16,n=1-sstep(r*.8,r+.55,d),e=q.k*sstep(.25,.7,q.k);  // up to the fingertip, then slowly round it
          const cx=gx/d*(1-n)-gz/d*q.side*n+gx/d*(d>r?.5:-.45)*n,cz=gz/d*(1-n)+gx/d*q.side*n+gz/d*(d>r?.5:-.45)*n;dx=lerp(dx,cx,e);dz=lerp(dz,cz,e);want=lerp(want,lerp(.95,.17,n),e);near=Math.max(near,n*q.k)}
      }else q.k*=Math.exp(-dt*.7);
      q.fear*=Math.exp(-dt*1.5);
      // banks and neighbours
      const hx=q.x+Math.cos(q.a)*L*.45,hz=q.z+Math.sin(q.a)*L*.45,s=pondSD(hx,hz),e=.05,nx=(pondSD(hx+e,hz)-pondSD(hx-e,hz))/(2*e),nz=(pondSD(hx,hz+e)-pondSD(hx,hz-e))/(2*e),nl=Math.hypot(nx,nz)||1,push=sstep(-.85,-.25,s)*1.9;dx-=nx/nl*push;dz-=nz/nl*push;
      for(let j=0;j<f.length;j++)if(j!==i){const p=f[j],ex=q.x-p.x,ez=q.z-p.z,d=Math.hypot(ex,ez)||1,m=.42*(L+p.L);if(d<m&&Math.abs(q.y-p.y)<.3){const k=(1-d/m)*1.5*(p.L>=L?1:.35);dx+=ex/d*k;dz+=ez/d*k}}
      const diff=wrap(Math.atan2(dz,dx)-q.a),lim=(1.0+2.6*q.fear+.7*q.k)/Math.sqrt(L);q.w+=(clamp(diff*2.4,-lim,lim)-q.w)*(1-Math.exp(-dt*(4+8*q.fear)));q.a+=q.w*dt;
      want*=1-.45*sstep(.8,2.4,Math.abs(diff))*(q.fear>.3?0:1);q.v+=(want-q.v)*(1-Math.exp(-dt*(want>q.v?1.5+7*q.fear:1.3)));q.x+=Math.cos(q.a)*q.v*dt;q.z+=Math.sin(q.a)*q.v*dt;
      const c=pondSD(q.x,q.z);if(c>-.30){q.x-=nx/nl*(c+.30)*Math.min(1,dt*5);q.z-=nz/nl*(c+.30)*Math.min(1,dt*5)}
      q.ph+=dt*(2.3+5.6*q.v/L);q.b+=(clamp(q.w/Math.max(.3,q.v)*L*.40,-.62,.62)-q.b)*(1-Math.exp(-dt*5));
      const rise=sstep(i*.08,.68+i*.08,o.up),top=-(.165*L+.03+.05*(i%3)),ty=Math.max(lerp(R.z,lerp(R.y,Math.max(R.y,top),q.k),rise)-.22*q.fear,bed(q.x,q.z)+.15*L);q.y+=(ty-q.y)*(1-Math.exp(-dt*1.6))}
    this.near+=(near-this.near)*Math.min(1,dt*3)}
  out(){const F=new Float32Array(32),G=new Float32Array(32);this.f.forEach((q,i)=>{F.set([q.x,q.y+.012*Math.sin(q.ph*.5),q.z,q.a],i*4);G.set([q.ph,q.b,q.L,.62*(.62+.38*Math.min(1,q.v/.4))+.35*q.fear],i*4)});return{F,G}}
}
// ---------- the robin: four perches, and a mind of its own about hands ----------
function perches(){const [wx,wz]=wallAt(.36),H=s=>(.86+.10*noise(s*7,1)),kn=V.add(trunkPath(1),[1.22,.92,.24]);
  return[{p:RC,y:0},{p:[wx,surf(wx,wz)-.16+H(.36)+.035,wz],y:.7},{p:kn,y:.6},{p:[-.25,surf(-.25,3.02)+.01,3.02],y:1.0},{p:[.95,surf(.95,-1.98)+.01,-1.98],y:.9}]}
class Bird{
  constructor(){this.P=perches();this.at=0;this.p=this.P[0].p.slice();this.yaw=0;this.fly=0;this.pit=0;this.hop=0;this.wait=30;this.duck=0;this.head=0;this.flap=0;this.span=0;this.ev=[]}
  go(to){this.to=to;this.a=this.p.slice();this.b=this.P[to].p;this.u=0;const d=V.len(V.sub(this.b,this.a));this.T=.42+d/3.1;this.arc=.22+.16*d;this.y0=this.yaw;this.duck=.10;this.fly=1;this.ev.push('flit')}
  step(dt,o){this.ev.length=0;this.wait-=dt;const r=o.ray;
    if(!this.fly){let near=9;if(r){const c=V.sub(V.add(this.p,[0,.12,0]),EYE),t=V.dot(c,r)/V.dot(r,r);near=V.len(V.sub(c,V.mul(r,t)))}
      if(near<.46){let best=1,bd=-1;for(let i=0;i<this.P.length;i++)if(i!==this.at){const q=V.sub(this.P[i].p,EYE),t=V.dot(q,r)/V.dot(r,r),d=Math.min(2.6,V.len(V.sub(q,V.mul(r,t))))+rnd()*1.6;if(d>bd){bd=d;best=i}}this.scared=true;this.go(best);this.wait=rr(6,10)}
      else if(this.wait<0&&!o.busy){this.scared=false;this.go(this.at?0:1+(rnd()*(this.P.length-1)|0));this.wait=this.to?rr(7,12):rr(24,40)}
      else if(this.at>=3&&!this.hop&&rnd()<dt*.9)this.hop=1e-3;
      if(this.hop){this.hop+=dt/.20;if(this.hop>=1)this.hop=0}
      this.span+=(0-this.span)*Math.min(1,dt*16);this.pit+=(0-this.pit)*Math.min(1,dt*9)}
    else if(this.duck>0){this.duck-=dt;this.pit+=(-.30-this.pit)*Math.min(1,dt*22)}
    else{this.u+=dt/this.T;const u=Math.min(1,this.u),e=softRamp(u,.22),q=V.mix(this.a,this.b,e);const before=this.p;q[1]+=this.arc*4*e*(1-e)*(1-.25*e)+.05*Math.sin(u*TAU*1.5)*Math.sin(Math.PI*u);
      const d=V.sub(this.b,this.a),yf=Math.atan2(d[2],-d[0]),w=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;this.yaw=u<.75?w(this.y0,yf,sstep(0,.18,u)):w(yf,this.P[this.to].y,sstep(.75,1,u));
      const vy=(q[1]-before[1])/dt;this.pit+=((u>.84?.75:clamp(vy*.34,-.45,.6))-this.pit)*Math.min(1,dt*10);this.p=q;
      this.flap+=dt*TAU*(12.5-3*sstep(.2,.5,u));const burst=u<.3||u>.72||Math.sin(u*TAU*1.5+.6)>-.2;this.span+=((burst?1:.25)-this.span)*Math.min(1,dt*18);
      if(this.u>=1){this.fly=0;this.at=this.to;this.p=this.b.slice();this.yaw=this.P[this.to].y;this.ev.push('land')}}
    if(this.fly===0&&this.span<.02)this.span=0;
    // the head follows the hand
    let h=0;if(o.at&&!this.fly){const a=Math.atan2(o.at[1]-this.p[2],-(o.at[0]-this.p[0]))-this.yaw;h=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1.1,1.1)*(o.down?1:.55)}this.head+=(h-this.head)*Math.min(1,dt*6)}
}
