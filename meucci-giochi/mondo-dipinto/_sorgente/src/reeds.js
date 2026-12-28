// ---------- stems the hand can bend: every reed, whip, briar and sapling is its own little spring ----------
class Stems{
  constructor(){this.n=0;this.tex=new Float32Array(64*64*4);this.dirty=true;this.awake=0;this.rustle=0;this.hits=[];this.picked=[]}
  // stems arrive as the painter plants them
  load(list){const old=this.n,N=list.length/11|0,g=(a)=>{const b=new Float32Array(N);if(a)b.set(a);return b};if(N>4096)throw Error('troppi steli');this.s=list;this.n=N;
    for(const k of['bx','bz','vx','vz','side'])this[k]=g(this[k]);for(let i=old;i<N;i++){this.tex[i*4+2]=list[i*11+8];this.tex[i*4+3]=list[i*11+10]===4?1:list[i*11+7]}this.dirty=true}
  // ray: where the finger points, from the eye. each stem is met on the upright sheet it stands in
  step(dt,ray){this.hits.length=this.picked.length=0;if(!this.n||(!ray&&!this.awake)){this.rustle*=Math.exp(-dt*6);return}
    const s=this.s,RR=.34;let e=0,on=0;
    for(let i=0;i<this.n;i++){const o=i*11,x0=s[o],y0=s[o+1],z0=s[o+2],H=s[o+4]-y0,L=s[o+6]*s[o+7],w=s[o+9],q=s[o+10],cap=q===3?.26:q>1?.75:1.3,R=q===3?.55:RR;let held=false;
      if(q===4){if(ray&&this.tex[i*4+3]>.9){const c=[x0-EYE[0],s[o+4]-EYE[1],z0-EYE[2]],k=V.dot(c,ray)/V.dot(ray,ray);if(V.len(V.sub(c,V.mul(ray,k)))<.17)this.picked.push(i)}continue}
      if(ray){const k=(z0-EYE[2])/ray[2],hx=EYE[0]+ray[0]*k,ly=EYE[1]+ray[1]*k-y0;
        if(ly>-R*.4&&ly<H+R*.5){const u=clamp(ly/H,.55,1),px=x0+(s[o+3]-x0)*(q===1?u*u:u),l=u*L,cur=px+this.bx[i]*l*l/(2*L)-hx;
          if(!this.side[i]&&Math.abs(cur)<R){this.side[i]=cur>=0?1:-1;this.hits.push(i)}
          const sd=this.side[i];
          if(sd){const need=hx+sd*R-px;                                 // how far this height has to give way
            if(need*sd<=0||Math.abs(need)>.80*L)this.side[i]=0;         // the hand went past, or the tip slipped free
            else{held=true;const th=clamp(2*need*L/(l*l),-cap,cap),a=1-Math.exp(-dt*15),nx=lerp(this.bx[i],th,a),nz=lerp(this.bz[i],-.38*Math.abs(th),a);
              this.vx[i]=clamp((nx-this.bx[i])/dt,-7,7);this.vz[i]=clamp((nz-this.bz[i])/dt,-4,4);this.bx[i]=nx;this.bz[i]=nz}}
          else if(Math.abs(cur)<R*2){this.vx[i]+=(cur>=0?1:-1)*(2-Math.abs(cur)/R)*w*w*.16*dt}   // neighbours are nudged
        }else this.side[i]=0}else this.side[i]=0;
      if(!held){const c=.30*w;this.vx[i]+=(-w*w*this.bx[i]-c*this.vx[i])*dt;this.vz[i]+=(-w*w*this.bz[i]-c*this.vz[i])*dt;this.bx[i]+=this.vx[i]*dt;this.bz[i]+=this.vz[i]*dt}
      const m=Math.abs(this.vx[i]);if(m+Math.abs(this.bx[i])*w+Math.abs(this.bz[i])*w>.012)on++;else this.bx[i]=this.bz[i]=this.vx[i]=this.vz[i]=0;e+=m*L;
      this.tex[i*4]=this.bx[i]/L;this.tex[i*4+1]=this.bz[i]/L}
    this.awake=on;this.dirty=true;this.rustle+=(Math.min(1,e/70)-this.rustle)*Math.min(1,dt*9)}
}
