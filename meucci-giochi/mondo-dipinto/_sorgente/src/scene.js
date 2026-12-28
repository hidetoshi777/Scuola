// ---------- what every scene shares: loose snow or ash in the air, and parts that move as limbs ----------
const LOOP=18, TAU=Math.PI*2;
const softRamp=(u,e=.16)=>{u=clamp(u);const k=1/(1-e);return u<e?k*u*u/(2*e):u>1-e?1-k*(1-u)*(1-u)/(2*e):k*(u-e/2)};   // eases only at the ends
class Scene{
  puff(p,v,life,l,w,g=1){if(this.dust.length>2600)return;
    // wind-borne snow settles before it would leave the ground for the bare paper
    if(g<1){while(life>.22&&isleSD(p[0]+v[0]*life,p[2]+v[2]*life)>-.45)life-=.07;if(life<=.22)return}
    const c=snowTint();this.dust.push({p,v,life,a:0,l,w,g,L:rgb(c[0]),S:rgb(c[1]),r:[rnd(),rnd(),.1,rnd()],b:(rnd()*8)|0,h:rnd()*6.28})}
  // copy a recorded part through a pose. every limb moves rigidly, so its pose is read off once as a matrix and then applied to all its strokes
  emit(B,pose,vis,limb=(id)=>id,size=1){const D=this.dy,f=B.f,vf=typeof vis==='function'?vis:null;if(!B.limb){B.limb=new Uint8Array(B.n);B.rep={};for(let i=0;i<B.n;i++){const o=i*FL,p=[f[o],f[o+1],f[o+2]],l=limb(f[o+15],p);B.limb[i]=l;if(!B.rep[l])B.rep[l]=[f[o+15],p]}}
    const Ms={};for(const l in B.rep){const[id,p]=B.rep[l],e=.01,m=pose(id,p,+l),ax=[0,1,2].map(d=>{const q=p.slice();q[d]+=e;return V.mul(V.sub(pose(id,q,+l).p,m.p),1/e)}),r=[[1,0,0],[0,1,0],[0,0,1]].map(m.r);Ms[l]=[...m.p,...ax[0],...ax[1],...ax[2],...p,...r[0],...r[1],...r[2],vf?vf(id):vis]}
    while((D.n+B.n)*FL>D.f.length){const g=new Float32Array(D.f.length*1.6|0);g.set(D.f);D.f=g;D.u=new Uint8Array(g.buffer)}
    // colours are four bytes inside a float: copied as floats, some of them come out bluer. so they travel as whole numbers
    if(!B.i)B.i=new Uint32Array(f.buffer,f.byteOffset,f.length);if(!D.i||D.i.buffer!==D.f.buffer)D.i=new Uint32Array(D.f.buffer);const fi=B.i,gi=D.i;
    const g=D.f;for(let i=0;i<B.n;i++){const m=Ms[B.limb[i]];if(m[24]<.02)continue;const o=i*FL,q=D.n*FL,x=f[o]-m[12],y=f[o+1]-m[13],z=f[o+2]-m[14];
      for(let d=9;d<FL;d++)gi[q+d]=fi[o+d];for(let d=0;d<3;d++){g[q+d]=m[d]+x*m[3+d]+y*m[6+d]+z*m[9+d];g[q+3+d]=f[o+3]*m[15+d]+f[o+4]*m[18+d]+f[o+5]*m[21+d];g[q+6+d]=f[o+6]*m[15+d]+f[o+7]*m[18+d]+f[o+8]*m[21+d]}
      D.u[q*4+56]=10;if(size!==1){g[q+9]*=size;g[q+10]*=size}g[q+15]=m[24];g[q+16]=1;g[q+17]=0;g[q+18]=0;D.n++}}
}
