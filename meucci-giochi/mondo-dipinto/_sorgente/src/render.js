function brushAtlas(){const W=256,H=64,L=16,d=new Uint8Array(W*H*4*L);let o=0;
  for(let l=0;l<L;l++){const dab=l>=12,dry=l>=8&&l<12,sd=l*17.3,hh=new Float32Array(W*H),al=new Float32Array(W*H),N=dab?13:dry?22:19;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=(x+.5)/W,v=(y+.5)/H*2-1;const wob=.05*noise(u*3,sd)+.03*noise(u*9,sd+4),vv=v+wob;
      const br=noise((vv+.18*noise(vv*2.3,sd))*N*.5+sd,u*1.6,l)*.6+noise((vv+.12*noise(vv*3.1,sd+5))*N+sd*2,u*3.2,l)*.4;                 // bristle tracks
      const st=.030+.09*vv*vv+.05*Math.abs(noise(vv*7,sd+1))+.03*Math.abs(noise(vv*20,sd+2)),en=(dab?.05:.06)+(dry?.42:.20)*Math.abs(noise(vv*9,sd+7))+.10*Math.abs(noise(vv*24,sd+8))+.10*vv*vv;
      let halfw=dab?Math.sqrt(Math.max(0,1-Math.pow(Math.abs(u*2-1),2.3)))*.95:Math.min(1,.55+Math.sqrt(u*4))*.9*(1-.30*Math.pow(u,3));
      let e=Math.min(sstep(0,.025,u-st),sstep(0,.03,1-en-u),sstep(0,.10,halfw-Math.abs(vv)));
      const dr=(dry?1.15:.55)*sstep(dry?.25:.55,1,u)+(dry?.28:0);e*=sstep(-.12,.10,br+.62-dr*(dab?.3:1)-.12);
      const rim=sstep(.30,.02,halfw-Math.abs(vv))*.28+sstep(.10,.0,1-en-u)*.25;
      al[y*W+x]=e;hh[y*W+x]=clamp(.45+br*.42+rim+.08*noise(u*5,vv*3,l))*e}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const g=(a,b)=>hh[clamp(b,0,H-1)*W+clamp(a,0,W-1)];const gx=(g(x+2,y)-g(x-2,y))*1.1,gy=(g(x,y+1)-g(x,y-1))*1.5;
      d[o++]=g(x,y)*255;d[o++]=clamp(gx*.5+.5)*255;d[o++]=clamp(gy*.5+.5)*255;d[o++]=al[y*W+x]*255}}
  return{W,H,L,d}}
class Painter{
  constructor(cv,o={}){this.cv=cv;const gl=this.gl=cv.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl)throw Error('WebGL2');
    this.SH=o.shadow||4096;const dap=typeof DAPPLE==='undefined'?0:DAPPLE;const prog=(v,f)=>{v=v.replace('DAP=0.','DAP='+dap.toFixed(3));const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h)+s.split('\n').slice(0,3));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}return{p,u}};
    this.ps=prog(VS_STROKE,FS_STROKE);this.pu=prog(VS_UNDER,FS_UNDER);this.pp=prog(VS_PAPER,FS_PAPER);this.ph=prog(VS_HAND,FS_HAND);this.chunks=[];
    const a=o.atlas||brushAtlas();this.br=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,this.br);gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,a.W,a.H,a.L,0,gl.RGBA,gl.UNSIGNED_BYTE,a.d);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    const T=gl.TEXTURE_2D_ARRAY;gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const ax=gl.getExtension('EXT_texture_filter_anisotropic');if(ax)gl.texParameterf(T,ax.TEXTURE_MAX_ANISOTROPY_EXT,8);
    this.sn=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.sn);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    this.sh=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.sh);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,this.SH,this.SH);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    this.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.sh,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    const quadB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quadB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const vao=this.vao=(B,inst,room=0)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);if(inst){gl.bindBuffer(gl.ARRAY_BUFFER,quadB);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)}const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);if(room)gl.bufferData(gl.ARRAY_BUFFER,room*FL*4,gl.DYNAMIC_DRAW);else gl.bufferData(gl.ARRAY_BUFFER,B.f.subarray(0,B.n*FL),gl.STATIC_DRAW);v.buf=b;
      const at=(i,n,t,o,nm=false)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,nm,FL*4,o);if(inst)gl.vertexAttribDivisor(i,1)};at(1,3,gl.FLOAT,0);at(2,3,gl.FLOAT,12);if(inst){at(3,3,gl.FLOAT,24);at(4,2,gl.FLOAT,36);at(7,4,gl.UNSIGNED_BYTE,52,true)}at(5,4,gl.UNSIGNED_BYTE,44,true);at(6,4,gl.UNSIGNED_BYTE,48,true);at(8,4,gl.UNSIGNED_BYTE,56,true);at(9,4,gl.FLOAT,60);gl.bindVertexArray(null);return v};
    this.bt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.bt);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,64,64);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    this.quadB=quadB;this.vd=vao(null,true,6000);this.vp=null;this.vq=gl.createVertexArray();gl.bindVertexArray(this.vq);gl.bindBuffer(gl.ARRAY_BUFFER,quadB);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
    this.view(1);const c=[0,.8,0];this.LVP=M.mul(M.ortho(6.6,5.2,1,26),M.look(V.add(c,V.mul(SUN,13)),c,[0,1,0]))}
  view(asp,zoom=1,lift=0,side=0){this.lift=lift;this.side=side;const t=Math.tan(16*Math.PI/180)/zoom,h=asp<1?t/asp:t;this.asp=asp;this.th=h;this.VP=M.mul(M.persp(2*Math.atan(h),asp,5,40),M.look(EYE,AIM,[0,1,0]));for(let c=0;c<4;c++){this.VP[1+4*c]-=lift*this.VP[3+4*c];this.VP[4*c]-=side*this.VP[3+4*c]}}
  // screen point (-1..1) -> the snow it touches
  ray(x,y){const f=V.norm(V.sub(AIM,EYE)),r=V.norm(V.cross(f,[0,1,0])),u=V.cross(r,f),d=V.add(f,V.add(V.mul(r,(x+this.side)*this.th*this.asp),V.mul(u,(y+this.lift)*this.th)));return d}
  touch(x,y,h=.12){const d=this.ray(x,y),k=(h-EYE[1])/d[1];return k>0&&k<60?[EYE[0]+d[0]*k,EYE[2]+d[2]*k]:[99,99]}
  // take whatever has been painted so far and hand it to the GPU as one layer
  add(S,U,born){this.chunks.push({s:S.n&&this.vao(S,true),sn:S.n,u:U.n&&this.vao(U,false),un:U.n,born});this.total=(this.total||0)+S.n}
  take(born=1){this.add(ST,UN,born);ST=new Buf(60000);UN=new Buf(60000);if(PRINTS&&PRINTS.n&&!this.vp)this.vp=this.vao(null,true,PRINTS.n)}
  project(p){const m=this.VP,v=[0,1,2,3].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+m[12+r]);return[v[0]/v[3],v[1]/v[3]]}
  draw(st){const gl=this.gl,{t,wind=0,shake=0,fish,snow,dyn,dot}=st;if(snow.dirty!==false){snow.upload(gl,this.sn);snow.dirty=false}
    const B=st.stems;gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,this.bt);if(B&&B.dirty&&B.n){gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,64,Math.ceil(B.n/64),gl.RGBA,gl.FLOAT,B.tex);B.dirty=false}gl.activeTexture(gl.TEXTURE0);
    const fill=(v,B)=>{gl.bindBuffer(gl.ARRAY_BUFFER,v.buf);if(B.n>(v.cap||6000)){v.cap=B.n*1.4|0;gl.bufferData(gl.ARRAY_BUFFER,v.cap*FL*4,gl.DYNAMIC_DRAW)}gl.bufferSubData(gl.ARRAY_BUFFER,0,B.f.subarray(0,B.n*FL))};if(dyn&&dyn.n)fill(this.vd,dyn);if(this.vp)fill(this.vp,PRINTS);
    const set=(P,pass)=>{gl.useProgram(P.p);const u=P.u;gl.uniformMatrix4fv(u.uVP,false,this.VP);gl.uniformMatrix4fv(u.uLVP,false,this.LVP);gl.uniform3fv(u.uSun,SUN);if(u.uEye)gl.uniform3fv(u.uEye,EYE);gl.uniform1f(u.uT,t);gl.uniform1i(u.uPass,pass);gl.uniform1f(u.uWind,wind);gl.uniform1f(u.uPer,LOOP);gl.uniform1f(u.uLow,LOWLAND);gl.uniform3f(u.uShake,3.15,-.95,shake);gl.uniform4f(u.uBox,BOX.x0,BOX.z0,1/(BOX.x1-BOX.x0),1/(BOX.z1-BOX.z0));gl.uniform4fv(u.uF,fish.F);gl.uniform4fv(u.uG,fish.G);gl.uniform1i(u.uSnow,0);gl.uniform1i(u.uShadow,1);if(u.uBend)gl.uniform1i(u.uBend,3);if(u.uBr)gl.uniform1i(u.uBr,2)};
    const inst=(v,n)=>{gl.bindVertexArray(v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)};
    const all=pass=>{set(this.pu,pass);for(const c of this.chunks)if(c.un){gl.uniform1f(this.pu.u.uBorn,c.born);gl.bindVertexArray(c.u);gl.drawArrays(gl.TRIANGLES,0,c.un)}set(this.ps,pass);for(const c of this.chunks)if(c.sn){gl.uniform1f(this.ps.u.uBorn,c.born);inst(c.s,c.sn)}
      const last=this.chunks.length?this.chunks[this.chunks.length-1].born:0;gl.uniform1f(this.ps.u.uBorn,last);if(dyn&&dyn.n&&last>0)inst(this.vd,dyn.n);if(this.vp&&!pass)inst(this.vp,PRINTS.n)};
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.sn);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D_ARRAY,this.br);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.viewport(0,0,this.SH,this.SH);if(!st.keepShadow){gl.clear(gl.DEPTH_BUFFER_BIT);all(1)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,this.sh);gl.viewport(0,0,this.cv.width,this.cv.height);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
    gl.depthMask(false);gl.useProgram(this.pp.p);gl.uniform2f(this.pp.u.uRes,this.cv.width,this.cv.height);gl.bindVertexArray(this.vq);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.depthMask(true);
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);all(0);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    if(dot&&dot.a>.002){const c=dot.c||this.project([dot.p[0],.12,dot.p[1]]);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(this.ph.p);const r=.052*Math.tan(16*Math.PI/180)/this.th*(dot.s||1);gl.uniform4f(this.ph.u.uC,c[0],c[1],0,dot.a);gl.uniform2f(this.ph.u.uS,r/this.asp,r);gl.bindVertexArray(this.vq);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.BLEND)}gl.activeTexture(gl.TEXTURE0)}
}
