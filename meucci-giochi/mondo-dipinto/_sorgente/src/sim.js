// ---------- snow the hand can push ----------
const DT=1/60;
class Snow{
  constructor(){const n=this.n=BOX.nx*BOX.nz;this.h=new Float32Array(n);this.h0=new Float32Array(n);this.f=new Float32Array(n);this.dx=new Float32Array(n);this.dz=new Float32Array(n);this.tmp=new Float32Array(n);this.can=new Float32Array(n);this.tex=new Float32Array(n*4);this.w=new Float32Array(n);this.rf=new Float32Array(n);this.lying=false;
    this.cx=(BOX.x1-BOX.x0)/(BOX.nx-1);this.cz=(BOX.z1-BOX.z0)/(BOX.nz-1);
    for(let j=0;j<BOX.nz;j++)for(let i=0;i<BOX.nx;i++){const x=BOX.x0+i*this.cx,z=BOX.z0+j*this.cz,k=j*BOX.nx+i;this.h0[k]=this.h[k]=baseSnow(x,z);this.can[k]=CAN(x,z)}
    this.f.fill(1);this.touched=false;this.gust=-1;this.fz=new Float32Array(n);for(let j=0;j<BOX.nz;j++)for(let i=0;i<BOX.nx;i++){const x=BOX.x0+i*this.cx,z=BOX.z0+j*this.cz;this.fz[j*BOX.nx+i]=FRONT(x,z)}}
  at(x,z){const i=clamp(Math.round((x-BOX.x0)/this.cx),0,BOX.nx-1),j=clamp(Math.round((z-BOX.z0)/this.cz),0,BOX.nz-1);return j*BOX.nx+i}
  // the wind lays the snow back, from the willow side to the reeds
  startGust(){this.gust=0;this.hs=this.h.slice();this.xs=this.dx.slice();this.zs=this.dz.slice()}
  blow(dt){this.dirty=true;this.gust+=dt;const g=this.gust*2.4;let left=0;for(let k=0;k<this.n;k++){const r=sstep(0,2.1,g-this.fz[k]);if(r<1)left++;this.h[k]=lerp(this.hs[k],this.h0[k],r);const q=(1-r)*(1-r);this.dx[k]=this.xs[k]*q;this.dz[k]=this.zs[k]*q}
    this.frost(dt);if(!left){this.gust=-1;this.h.set(this.h0);this.dx.fill(0);this.dz.fill(0);this.w.fill(0);this.rf.fill(0);this.lying=false;this.f.fill(1);this.touched=false;this.dirty=true;return true}return false}
  open(){let a=0,n=0;for(let j=30;j<BOX.nz-30;j+=6)for(let i=40;i<BOX.nx-50;i+=6){const k=j*BOX.nx+i;if(this.can[k]<.9)continue;n++;if(this.h[k]<.035)a++}return a/n}
  // the fingertip travels from a to b: snow is lifted out of the way and dropped on the rim, a little ahead
  wipe(a,b,R=.6,force=1){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<1e-5)return;this.touched=this.dirty=true;if(this.gust>=0)this.gust=-1;const ux=dx/L,uz=dz/L,steps=Math.max(1,Math.ceil(L/(R*.10)));
    for(let s=1;s<=steps;s++){const px=a[0]+dx*s/steps,pz=a[1]+dz*s/steps,k0=Math.min(1,.34*force*(L/steps)/(R*.10));
      const i0=Math.max(1,((px-R-BOX.x0)/this.cx)|0),i1=Math.min(BOX.nx-2,((px+R-BOX.x0)/this.cx+1)|0),j0=Math.max(1,((pz-R-BOX.z0)/this.cz)|0),j1=Math.min(BOX.nz-2,((pz+R-BOX.z0)/this.cz+1)|0);
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*BOX.nx+i,x=BOX.x0+i*this.cx-px,z=BOX.z0+j*this.cz-pz,rough=1+.16*noise((x+px)*4.5,(z+pz)*4.5),r=Math.hypot(x,z)/(R*rough);if(r>=1)continue;
        const m=this.h[k]*k0*sstep(1,.55,r)*this.can[k];if(m<1e-5)continue;this.h[k]-=m;this.w[k]=1;this.rf[k]=0;
        const side=(x*-uz+z*ux)>=0?1:-1,out=R*rr(.95,1.28);const along=x*ux+z*uz;
        const tx=px+ux*(along+.16)+-uz*side*out,tz=pz+uz*(along+.16)+ux*side*out;const fi=(tx-BOX.x0)/this.cx,fj=(tz-BOX.z0)/this.cz,I=fi|0,J=fj|0;
        if(I>0&&J>0&&I<BOX.nx-2&&J<BOX.nz-2){const u=fi-I,v=fj-J,q=J*BOX.nx+I,mm=m*(this.w[q]>.5?.04:.40);this.h[q]+=mm*(1-u)*(1-v);this.h[q+1]+=mm*u*(1-v);this.h[q+BOX.nx]+=mm*(1-u)*v;this.h[q+BOX.nx+1]+=mm*u*v}}
      // the strokes ride with the snow they were painted on
      const Rr=R*1.02;for(let j=Math.max(0,j0-14);j<=Math.min(BOX.nz-1,j1+14);j++)for(let i=Math.max(0,i0-14);i<=Math.min(BOX.nx-1,i1+14);i++){const k=j*BOX.nx+i;if(this.can[k]<.5)continue;const x=BOX.x0+i*this.cx+this.dx[k]-px,z=BOX.z0+j*this.cz+this.dz[k]-pz,r=Math.hypot(x,z);if(r<Rr&&r>1e-4){const p=(Rr-r)*.10*Math.min(1,k0*3);const nx=this.dx[k]+(x/r*.8+ux*.35)*p,nz=this.dz[k]+(z/r*.8+uz*.35)*p,l=Math.hypot(nx,nz),c=l>.7?.7/l:1;this.dx[k]=nx*c;this.dz[k]=nz*c}}}}
  // the hand lays snow back: each place it passes over goes on filling, softly, after it has gone
  lay(p,R=.85){if(!this.touched)return 0;if(this.gust>=0)this.gust=-1;const i0=Math.max(0,((p[0]-R-BOX.x0)/this.cx)|0),i1=Math.min(BOX.nx-1,((p[0]+R-BOX.x0)/this.cx+1)|0),j0=Math.max(0,((p[1]-R-BOX.z0)/this.cz)|0),j1=Math.min(BOX.nz-1,((p[1]+R-BOX.z0)/this.cz+1)|0);let need=0;
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*BOX.nx+i,x=BOX.x0+i*this.cx,z=BOX.z0+j*this.cz,r=Math.hypot(x-p[0],z-p[1])/(R*(1+.2*noise(x*3.5,z*4.5,5))),f=sstep(1,.35,r);if(f>this.rf[k])this.rf[k]=f;if(f>.3&&this.h0[k]-this.h[k]>.03)need++}
    this.lying=true;return need}
  refill(dt){this.dirty=true;let on=0,off=0;for(let k=0;k<this.n;k++){const r=this.rf[k];if(r>.02){const a=1-Math.exp(-dt*3.4*r);this.h[k]+=(this.h0[k]-this.h[k])*a;this.dx[k]-=this.dx[k]*a;this.dz[k]-=this.dz[k]*a;
      if(Math.abs(this.h[k]-this.h0[k])<.003&&Math.abs(this.dx[k])+Math.abs(this.dz[k])<.004){this.h[k]=this.h0[k];this.dx[k]=this.dz[k]=0;this.rf[k]=0;this.w[k]=0}else on++}else if(Math.abs(this.h[k]-this.h0[k])>.012||Math.abs(this.dx[k])+Math.abs(this.dz[k])>.02)off++}
    if(!on)this.lying=false;if(on+off)return false;
    this.h.set(this.h0);this.dx.fill(0);this.dz.fill(0);this.w.fill(0);this.rf.fill(0);this.f.fill(1);this.lying=this.touched=false;this.dirty=true;return true}
  settle(dt=DT){this.dirty=true;const W=BOX.nx,h=this.h,c=LOOSE.crumb;             // steep heaps crumble
    for(let j=1;j<BOX.nz-1;j++)for(let i=1;i<W-1;i++){const k=j*W+i;for(const o of[1,W]){const d=h[k]-h[k+o],lim=c*(this.can[k]>.5?.62:.9);if(Math.abs(d)>lim){const m=(Math.abs(d)-lim)*.22*Math.sign(d);if(m>0&&h[k]<m)continue;h[k]-=m;h[k+o]+=m}}}
    if(LOOSE.level){const e=1-Math.exp(-dt*LOOSE.level);for(let k=0;k<this.n;k++)if(h[k]>this.h0[k])h[k]-=(h[k]-this.h0[k])*e}
    this.frost(dt)}
  frost(dt){const W=BOX.nx,h=this.h;
    // frost: thick under snow, clears from the middle of the opening outwards
    const t=this.tmp;for(let j=0;j<BOX.nz;j++){let s=0;const R=5;for(let i=-R;i<W;i++){if(i+R<W)s+=Math.min(.16,h[j*W+i+R]);if(i-R-1>=0)s-=Math.min(.16,h[j*W+i-R-1]);if(i>=0)t[j*W+i]=s/(2*R+1)}}
    for(let i=0;i<W;i++){let s=0;const R=5;for(let j=-R;j<BOX.nz;j++){if(j+R<BOX.nz)s+=t[(j+R)*W+i];if(j-R-1>=0)s-=t[(j-R-1)*W+i];if(j>=0){const k=j*W+i,g=sstep(.004,.075,s/(2*R+1));const d=g-this.f[k];this.f[k]+=d*(d<0?Math.min(1,dt*1.05):Math.min(1,dt*6))}}}}
  upload(gl,tx){const t=this.tex;for(let k=0;k<this.n;k++){t[k*4]=this.h[k];t[k*4+1]=this.f[k];t[k*4+2]=this.dx[k];t[k*4+3]=this.dz[k]}
    gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,BOX.nx,BOX.nz,0,gl.RGBA,gl.FLOAT,t)}
}
