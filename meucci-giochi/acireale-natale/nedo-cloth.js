var yr=class extends Error{code;constructor(e,t,n){super(t,n),this.name="NedoError",this.code=e}},Dr=class extends yr{constructor(e='WebGPU is unavailable in this environment. Provide a GPUDevice or use backend: "cpu-ref" for small test meshes.'){super("WEBGPU_UNAVAILABLE",e),this.name="WebGPUUnavailableError"}};var ye=class extends yr{constructor(e){super("INVALID_CONFIG",e),this.name="ConfigValidationError"}},en=class extends yr{constructor(e){super("INVALID_WEIGHTS",e),this.name="WeightsFormatError"}},na=class extends yr{issues;constructor(e,t){super("INVALID_MESH",e),this.name="MeshValidationError",this.issues=t}},ra={silk:{density:.12,triKe:8,triKa:16,edgeKe:1e-4,friction:.35,clothFriction:.3,dampingRate:.2},cotton:{density:.2,triKe:10,triKa:20,edgeKe:3e-4,friction:.6,clothFriction:.6,dampingRate:.2},denim:{density:.4,triKe:25,triKa:50,edgeKe:.0015,friction:.75,clothFriction:.8,dampingRate:.4},canvas:{density:.5,triKe:40,triKa:80,edgeKe:.003,friction:.7,clothFriction:.7,dampingRate:.5}},Ta={jelly:{density:1e3,youngModulus:3e4,poissonRatio:.44,friction:.5,clothFriction:.5,lameShift:!0,dampingRate:.5},rubber:{density:1100,youngModulus:1e5,poissonRatio:.4,friction:.6,clothFriction:.6,lameShift:!0,dampingRate:.3},foam:{density:250,youngModulus:15e3,poissonRatio:.25,friction:.8,clothFriction:.8,lameShift:!0,dampingRate:1.5},firmGel:{density:1050,youngModulus:3e5,poissonRatio:.42,friction:.6,clothFriction:.6,lameShift:!0,dampingRate:.4}},Rs=1464091982;var qr=113574;var aa=455048;var ia=1e-5;function sa(e,t,n,a){let i=0,r=s=>{let o=i;return i+=s,o};return{inputEnc0W:r(t*e),inputEnc0B:r(t),inputEnc2W:r(t*t),inputEnc2B:r(t),norm1W:r(t),norm1B:r(t),projW:r(t*t),projB:r(t),norm2W:r(t),norm2B:r(t),mlp0W:r(4*t*t),mlp0B:r(4*t),mlp2W:r(t*4*t),mlp2B:r(t),outNormW:r(t),outNormB:r(t),dir0W:r(t*t),dir0B:r(t),dir2W:r(n*t),dir2B:r(n),scale0W:r(t*t),scale0B:r(t),scale2W:r(a*t),scale2B:r(a),totalParams:i}}var tt={inputEnc0W:0,inputEnc0B:864,inputEnc2W:960,inputEnc2B:10176,norm1W:10272,norm1B:10368,projW:10464,projB:19680,norm2W:19776,norm2B:19872,mlp0W:19968,mlp0B:56832,mlp2W:57216,mlp2B:94080,outNormW:94176,outNormB:94272,dir0W:94368,dir0B:103584,dir2W:103680,dir2B:103968,scale0W:103971,scale0B:113187,scale2W:113283,scale2B:113571,totalParams:113574},Ir=sa(42,192,6,2),Ea=new Uint32Array(256);for(let e=0;e<256;e++){let t=e;for(let n=0;n<8;n++)t=t&1?3988292384^t>>>1:t>>>1;Ea[e]=t>>>0}function zs(e){let t=4294967295;for(let n=0;n<e.length;n++)t=Ea[(t^e[n])&255]^t>>>8;return(t^4294967295)>>>0}var oa=new Float32Array(1),Fr=new Uint32Array(oa.buffer);function Fs(e){let t=(e&32768)<<16,n=e>>>10&31,a=e&1023;if(n===0)if(a===0)Fr[0]=t;else{let i=a,r=-14;for(;!(i&1024);)i<<=1,r--;Fr[0]=t|r+127<<23|(i&1023)<<13}else Fr[0]=n===31?t|2139095040|a<<13:t|n+112<<23|a<<13;return oa[0]}function Ds(e){oa[0]=e;let t=Fr[0],n=t>>>16&32768,a=(t>>>23&255)-127,i=t&8388607;if(a===128)return n|31744|(i===0?0:512);if(a>15)return n|31744;if(a>=-14){let r=i>>>13&1,s=i+4095+r;return s>=8388608&&(a+=1,s=0,a>15)?n|31744:n|a+15<<10|s>>>13}if(a>=-24){let r=-14-a,s=8388608|i,o=1<<r+12,u=s>>>r+13&1;return n|s+(o-1)+u>>>r+13}return n}function la(e){let t=new Uint16Array(e.length);for(let n=0;n<e.length;n++)t[n]=Ds(e[n]);return t}function tr(e){let t=e instanceof Uint8Array?e:new Uint8Array(e);if(t.byteLength<32)throw new en(`NEDW buffer too small (${t.byteLength} bytes; expected at least 32).`);let n=new DataView(t.buffer,t.byteOffset,t.byteLength),a=n.getUint32(0,!0);if(a!==1464091982)throw new en(`Invalid NEDW header magic: 0x${a.toString(16)} (expected 0x${Rs.toString(16)} 'NEDW').`);let i=n.getUint32(4,!0);if(i!==1&&i!==2)throw new en(`Unsupported NEDW version ${i} (expected 1 or 2).`);let r=n.getUint32(8,!0);if(r!==0&&r!==1)throw new en(`Unsupported NEDW dtype code ${r} (expected 0=fp32 or 1=fp16).`);let s=r===0?"fp32":"fp16",o=n.getUint32(12,!0),u=n.getUint32(16,!0),l=n.getUint32(20,!0),c=n.getFloat32(24,!0),d=n.getUint32(28,!0),p=32,f="deformable-v1",g=9,h=3,v=3,m=1,b="original",w=0,y=0;if(i===1){if(o!==96||u!==1||l!==113574)throw new en(`Unsupported NEDW v1 architecture: width=${o}, depth=${u}, params=${l} (expected width=96, depth=1, params=${qr}).`)}else{if(p=64,t.byteLength<64)throw new en(`NEDW v2 buffer too small (${t.byteLength} bytes; expected at least 64).`);let R=n.getUint32(32,!0);if(R===0)f="deformable-v1";else if(R===1)f="rigid";else if(R===2)f="deformable-local";else throw new en(`Unsupported NEDW v2 modelKind code ${R}.`);g=n.getUint32(36,!0),h=n.getUint32(40,!0),v=n.getUint32(44,!0),m=n.getUint32(48,!0);let M=n.getUint32(52,!0);if(M===0)b="original";else if(M===1)b="log_reciprocal";else throw new en(`Unsupported NEDW v2 scaleResponse code ${M}.`);if(w=n.getFloat32(56,!0),y=n.getFloat32(60,!0),u!==1)throw new en(`Unsupported NEDW v2 depth=${u} (only depth=1 is supported).`);if(f==="rigid"){if(o!==192||h!==6||v!==2||m<1||g!==6+12*m)throw new en(`Unsupported NeDORigid architecture: input=${g}, width=${o}, vec=${h}, scale=${v}, historyWindow=${m}.`);if(!(Number.isFinite(w)&&w>0))throw new en(`Invalid NeDORigid initialRotationalScale=${w}.`);if(!(Number.isFinite(y)&&y>=1))throw new en(`Invalid NeDORigid scaleCarryRatio=${y}.`)}else if(f==="deformable-local"){if(o!==96||g!==9||h!==3||v!==1||m!==1)throw new en(`Unsupported NeDODeformable local architecture: input=${g}, width=${o}, vec=${h}, scale=${v}.`)}else if(o!==96||g!==9||h!==3||v!==3||m!==1)throw new en(`Unsupported NeDODeformable v1 architecture: input=${g}, width=${o}, vec=${h}, scale=${v}.`)}let _=sa(g,o,h,v);if(l!==_.totalParams)throw new en(`NEDW paramCount mismatch: header says ${l}, architecture requires ${_.totalParams}.`);if(!(Number.isFinite(c)&&c>0))throw new en(`Invalid NEDW initialScale=${c}.`);let B=p+l*(s==="fp32"?4:2);if(t.byteLength!==B)throw new en(`NEDW payload size mismatch: got ${t.byteLength} bytes, expected ${B}.`);let S=t.subarray(p),C=zs(S);if(C!==d)throw new en(`NEDW CRC32 checksum mismatch: got 0x${C.toString(16)}, expected 0x${d.toString(16)}.`);if(s==="fp32"){let R=new Float32Array(l),M=new DataView(S.buffer,S.byteOffset,S.byteLength);for(let k=0;k<l;k++){let D=M.getFloat32(k*4,!0);if(!Number.isFinite(D))throw new en(`Non-finite fp32 weight at index ${k}.`);R[k]=D}return{version:i,dtype:s,modelKind:f,inputSize:g,width:o,depth:u,vectorSize:h,scaleSize:v,historyWindow:m,scaleResponse:b,paramCount:l,initialScale:c,initialRotationalScale:w,scaleCarryRatio:y,payloadCrc32:C,offsets:_,fp32:R}}let z=new Uint16Array(l),F=new Float32Array(l),x=new DataView(S.buffer,S.byteOffset,S.byteLength);for(let R=0;R<l;R++){let M=x.getUint16(R*2,!0);z[R]=M;let k=Fs(M);if(!Number.isFinite(k))throw new en(`Non-finite fp16 weight at index ${R}.`);F[R]=k}return{version:i,dtype:s,modelKind:f,inputSize:g,width:o,depth:u,vectorSize:h,scaleSize:v,historyWindow:m,scaleResponse:b,paramCount:l,initialScale:c,initialRotationalScale:w,scaleCarryRatio:y,payloadCrc32:C,offsets:_,fp32:F,fp16Bits:z}}async function ua(e){if(e instanceof ArrayBuffer||e instanceof Uint8Array)return tr(e);let t=e instanceof URL?e.href:e,n=await fetch(t);if(!n.ok)throw new en(`Failed to fetch weights from ${t}: HTTP ${n.status}`);return tr(await n.arrayBuffer())}var qs=new URL("./nedo-2026-12-05.fp16.nedw",import.meta.url),Is=new URL("./nedo-2026-12-05.fp32.nedw",import.meta.url),Ws=null,Ts=null;async function La(e){let t=await fetch(e);if(!t.ok)throw new Error(`Pesi NeDO non scaricati (${e.href}): HTTP ${t.status}`);return t.arrayBuffer()}function Va(e="fp32"){return e==="fp16"?Ws||=La(qs).then(tr):Ts||=La(Is).then(tr)}function Ga(){return Promise.reject(new Error("Pesi rigidi non inclusi in nedo-cloth.js"))}function Or(e,t){let n=t+e;return{mu:e,bulk:n,slope:(n*(1e-10-1)-e)/2e-10}}function Ur(e,t,n=!0){let a=e/(2*(1+t)),i=e*t/((1+t)*(1-2*t));return{mu:a,lam:n?i+a:i}}function Es(e,t,n,a,i,r,s,o,u,l,c,d,p,f,g=0,h=0){let v=e[n*3]-e[t*3],m=e[n*3+1]-e[t*3+1],b=e[n*3+2]-e[t*3+2],w=e[a*3]-e[t*3],y=e[a*3+1]-e[t*3+1],_=e[a*3+2]-e[t*3+2],B=v*i+w*s,S=m*i+y*s,C=b*i+_*s,z=v*r+w*o,F=m*r+y*o,x=b*r+_*o,R=S*x-C*F,M=C*z-B*x,k=B*F-S*z,D=R*R+M*M+k*k,I=Math.sqrt(Math.max(D,1e-20)),W=B*B+S*S+C*C+z*z+F*F+x*x,P=.5*l*(W-2*I)+.5*c*(I-1)*(I-1);D<1e-20&&(P+=d*(D-1e-20));let q=u*P,H=0,N=0,L=0,J=1;if(f&&g>0&&h>0){let X=f[n*3]-f[t*3],A=f[n*3+1]-f[t*3+1],$=f[n*3+2]-f[t*3+2],Y=f[a*3]-f[t*3],Z=f[a*3+1]-f[t*3+1],V=f[a*3+2]-f[t*3+2],T=X*i+Y*s,K=A*i+Z*s,G=$*i+V*s,ee=X*r+Y*o,le=A*r+Z*o,oe=$*r+V*o,ne=.5*(B*B+S*S+C*C-(T*T+K*K+G*G)),re=.5*(z*z+F*F+x*x-(ee*ee+le*le+oe*oe)),E=.5*(B*z+S*F+C*x-(T*ee+K*le+G*oe)),O=Math.sqrt(ne*ne+re*re+2*E*E);if(O>6){let de=6/O;ne*=de,re*=de,E*=de}let j=Math.sqrt(W);j>4&&(J=4/j);let te=ne+re,ie=u*g*h;q+=ie*(l*(ne*ne+re*re+2*E*E)+.5*c*te*te),H=ie*(2*l*ne+c*te)*J,N=ie*(2*l*re+c*te)*J,L=ie*(2*l*E)*J}if(p){let X=D<1e-20?d:(c*(I-1)-l)/(2*I),A=F*k-x*M,$=x*R-z*k,Y=z*M-F*R,Z=M*C-k*S,V=k*B-R*C,T=R*S-M*B,K=u*(l*B+2*X*A)+B*H+z*L,G=u*(l*S+2*X*$)+S*H+F*L,ee=u*(l*C+2*X*Y)+C*H+x*L,le=u*(l*z+2*X*Z)+B*L+z*N,oe=u*(l*F+2*X*V)+S*L+F*N,ne=u*(l*x+2*X*T)+C*L+x*N,re=K*i+le*r,E=G*i+oe*r,O=ee*i+ne*r,j=K*s+le*o,te=G*s+oe*o,ie=ee*s+ne*o;p[t*3]+=-re-j,p[t*3+1]+=-E-te,p[t*3+2]+=-O-ie,p[n*3]+=re,p[n*3+1]+=E,p[n*3+2]+=O,p[a*3]+=j,p[a*3+1]+=te,p[a*3+2]+=ie}return q}function Ls(e,t,n,a,i,r,s=0,o){let u=e[t*3],l=e[t*3+1],c=e[t*3+2],d=e[n*3],p=e[n*3+1],f=e[n*3+2],g=e[a*3],h=e[a*3+1],v=e[a*3+2],m=e[i*3],b=e[i*3+1],w=e[i*3+2],y=g-u,_=h-l,B=v-c,S=m-u,C=b-l,z=w-c,F=m-d,x=b-p,R=w-f,M=g-d,k=h-p,D=v-f,I=_*z-B*C,W=B*S-y*z,P=y*C-_*S,q=x*D-R*k,H=R*M-F*D,N=F*k-x*M,L=m-g,J=b-h,X=w-v,A=Math.hypot(I,W,P),$=Math.hypot(q,H,N),Y=Math.hypot(L,J,X);if(A<1e-6||$<1e-6||Y<1e-6)return 0;let Z=I/A,V=W/A,T=P/A,K=q/$,G=H/$,ee=N/$,le=L/Y,oe=J/Y,ne=X/Y,re=V*ee-T*G,E=T*K-Z*ee,O=Z*G-V*K,j=Z*K+V*G+T*ee,te=le*re+oe*E+ne*O,ie=Math.atan2(te,j)-s;s!==0&&(ie-=2*Math.PI*Math.round(ie/(2*Math.PI)));let de=.5*r*ie*ie;if(o){let U=r*ie/(j*j+te*te),Q=-te*U,ae=j*U,se=Q*K+ae*(G*ne-ee*oe),fe=Q*G+ae*(ee*le-K*ne),ge=Q*ee+ae*(K*oe-G*le),ve=Z*se+V*fe+T*ge,ce=(se-Z*ve)/A,xe=(fe-V*ve)/A,we=(ge-T*ve)/A,he=Q*Z+ae*(oe*T-ne*V),Ce=Q*V+ae*(ne*Z-le*T),ke=Q*T+ae*(le*V-oe*Z),Se=K*he+G*Ce+ee*ke,me=(he-K*Se)/$,_e=(Ce-G*Se)/$,Pe=(ke-ee*Se)/$,Fe=ae*re,Ve=ae*E,Ee=ae*O,Te=le*Fe+oe*Ve+ne*Ee,ze=(Fe-le*Te)/Y,qe=(Ve-oe*Te)/Y,Ze=(Ee-ne*Te)/Y,Re=C*we-z*xe,pt=z*ce-S*we,xt=S*xe-C*ce,pe=xe*B-we*_,Me=we*y-ce*B,ft=ce*_-xe*y,wt=k*Pe-D*_e,rt=D*me-M*Pe,bt=M*_e-k*me,zt=_e*R-Pe*x,ue=Pe*F-me*R,dt=me*x-_e*F;o[t*3]+=-Re-pe,o[t*3+1]+=-pt-Me,o[t*3+2]+=-xt-ft,o[n*3]+=-wt-zt,o[n*3+1]+=-rt-ue,o[n*3+2]+=-bt-dt,o[a*3]+=Re+zt-ze,o[a*3+1]+=pt+ue-qe,o[a*3+2]+=xt+dt-Ze,o[i*3]+=pe+wt+ze,o[i*3+1]+=Me+rt+qe,o[i*3+2]+=ft+bt+Ze}return de}function Vs(e,t,n,a,i,r,s,o,u,l,c,d,p=0,f=0,g=0){let h=e[n*3]-e[t*3],v=e[n*3+1]-e[t*3+1],m=e[n*3+2]-e[t*3+2],b=e[a*3]-e[t*3],w=e[a*3+1]-e[t*3+1],y=e[a*3+2]-e[t*3+2],_=e[i*3]-e[t*3],B=e[i*3+1]-e[t*3+1],S=e[i*3+2]-e[t*3+2],C=r[s],z=r[s+1],F=r[s+2],x=r[s+3],R=r[s+4],M=r[s+5],k=r[s+6],D=r[s+7],I=r[s+8],W=h*C+b*x+_*k,P=v*C+w*x+B*k,q=m*C+y*x+S*k,H=h*z+b*R+_*D,N=v*z+w*R+B*D,L=m*z+y*R+S*D,J=h*F+b*M+_*I,X=v*F+w*M+B*I,A=m*F+y*M+S*I,$=N*A-L*X,Y=L*J-H*A,Z=H*X-N*J,V=X*q-A*P,T=A*W-J*q,K=J*P-X*W,G=P*L-q*N,ee=q*H-W*L,le=W*N-P*H,oe=W*$+P*Y+q*Z,ne=oe-1-u/l,re=W*W+P*P+q*q+H*H+N*N+L*L+J*J+X*X+A*A,E=.5*u*(re-3)+.5*l*ne*ne-.5*u*u/l,O=l*ne;if(g>0&&oe<g){let se=4*Math.max(l,u),fe=oe-g;E+=.5*se*fe*fe,O+=se*fe}let j=0,te=0,ie=0,de=0,U=0,Q=0;if(d&&p>0&&f>0){let se=d[n*3]-d[t*3],fe=d[n*3+1]-d[t*3+1],ge=d[n*3+2]-d[t*3+2],ve=d[a*3]-d[t*3],ce=d[a*3+1]-d[t*3+1],xe=d[a*3+2]-d[t*3+2],we=d[i*3]-d[t*3],he=d[i*3+1]-d[t*3+1],Ce=d[i*3+2]-d[t*3+2],ke=se*C+ve*x+we*k,Se=fe*C+ce*x+he*k,me=ge*C+xe*x+Ce*k,_e=se*z+ve*R+we*D,Pe=fe*z+ce*R+he*D,Fe=ge*z+xe*R+Ce*D,Ve=se*F+ve*M+we*I,Ee=fe*F+ce*M+he*I,Te=ge*F+xe*M+Ce*I,ze=.5*(W*W+P*P+q*q-(ke*ke+Se*Se+me*me)),qe=.5*(H*H+N*N+L*L-(_e*_e+Pe*Pe+Fe*Fe)),Ze=.5*(J*J+X*X+A*A-(Ve*Ve+Ee*Ee+Te*Te)),Re=.5*(W*H+P*N+q*L-(ke*_e+Se*Pe+me*Fe)),pt=.5*(W*J+P*X+q*A-(ke*Ve+Se*Ee+me*Te)),xt=.5*(H*J+N*X+L*A-(_e*Ve+Pe*Ee+Fe*Te)),pe=ze*ze+qe*qe+Ze*Ze+2*(Re*Re+pt*pt+xt*xt),Me=Math.sqrt(pe);if(Me>6){let dt=6/Me;ze*=dt,qe*=dt,Ze*=dt,Re*=dt,pt*=dt,xt*=dt,pe=36}let ft=Math.sqrt(W*W+P*P+q*q+H*H+N*N+L*L+J*J+X*X+A*A),wt=ft>5?5/ft:1,rt=ze+qe+Ze,bt=p*f;E+=bt*(u*pe+.5*l*rt*rt);let zt=2*u,ue=bt*wt;j=ue*(zt*ze+l*rt),te=ue*(zt*qe+l*rt),ie=ue*(zt*Ze+l*rt),de=zt*Re*ue,U=zt*pt*ue,Q=zt*xt*ue}let ae=o*E;if(c){let se=u*W+O*$+W*j+H*de+J*U,fe=u*P+O*Y+P*j+N*de+X*U,ge=u*q+O*Z+q*j+L*de+A*U,ve=u*H+O*V+W*de+H*te+J*Q,ce=u*N+O*T+P*de+N*te+X*Q,xe=u*L+O*K+q*de+L*te+A*Q,we=u*J+O*G+W*U+H*Q+J*ie,he=u*X+O*ee+P*U+N*Q+X*ie,Ce=u*A+O*le+q*U+L*Q+A*ie,ke=o*(se*C+ve*z+we*F),Se=o*(fe*C+ce*z+he*F),me=o*(ge*C+xe*z+Ce*F),_e=o*(se*x+ve*R+we*M),Pe=o*(fe*x+ce*R+he*M),Fe=o*(ge*x+xe*R+Ce*M),Ve=o*(se*k+ve*D+we*I),Ee=o*(fe*k+ce*D+he*I),Te=o*(ge*k+xe*D+Ce*I);c[t*3]+=-ke-_e-Ve,c[t*3+1]+=-Se-Pe-Ee,c[t*3+2]+=-me-Fe-Te,c[n*3]+=ke,c[n*3+1]+=Se,c[n*3+2]+=me,c[a*3]+=_e,c[a*3+1]+=Pe,c[a*3+2]+=Fe,c[i*3]+=Ve,c[i*3+1]+=Ee,c[i*3+2]+=Te}return ae}function rr(e,t,n){let a=t-e;if(!(a>0))return{energy:0,load:0};let i=2*t;if(a<=i){let f=a/t*n*a;return{energy:f*a/3,load:f}}let r=a-i,s=2*t,o=r/s,u=Math.tanh(o),l=o+Math.log(.5*(1+Math.exp(-2*o))),c=4*n*t,d=8*n*t*t/3,p=c+4*n*s*u;return{energy:d+c*r+4*n*s*s*l,load:p}}function Gr(e,t,n,a,i,r,s,o){let u=e*a+t*i+n*r,l=e-u*a,c=t-u*i,d=n-u*r,p=Math.hypot(l,c,d);if(p<=0||s<=0)return{energy:0,gx:0,gy:0,gz:0};let f,g;if(p<o){let y=p/o;f=s*p*y*(1-y/3),g=s*y*(2-y)}else f=s*(p-o/3),g=s;let h=g/p,v=l*h,m=c*h,b=d*h,w=v*a+m*i+b*r;return v-=w*a,m-=w*i,b-=w*r,{energy:f,gx:v,gy:m,gz:b}}function Gs(e,t,n,a,i,r,s,o,u=0,l=0,c=0,d){let p=0,f=0,g=0,h=0,v=0,m=0;for(let C=0;C<4;C++){let z=a[C];if(z<=0)continue;let F=n[C]*3;p+=z*e[F],f+=z*e[F+1],g+=z*e[F+2],t&&l>0&&(h+=z*t[F],v+=z*t[F+1],m+=z*t[F+2])}let b=p-i,w=f-r,y=g-s,_=o*b,B=o*w,S=o*y;if(t&&l>0&&c>0){let C=l*c;_+=C*(p-h),B+=C*(f-v),S+=C*(g-m)}if(u>0){let C=Math.hypot(_,B,S);if(C>u){let z=u/C;_*=z,B*=z,S*=z}}if(d)for(let C=0;C<4;C++){let z=a[C];if(z<=0)continue;let F=n[C]*3;d[F]+=z*_,d[F+1]+=z*B,d[F+2]+=z*S}return .5*o*(b*b+w*w+y*y)}function Ns(e,t,n,a,i,r,s){let o=e[t*3]-e[n*3]-i*(e[a*3]-e[n*3]),u=e[t*3+1]-e[n*3+1]-i*(e[a*3+1]-e[n*3+1]),l=e[t*3+2]-e[n*3+2]-i*(e[a*3+2]-e[n*3+2]);if(s){let c=r*o,d=r*u,p=r*l;s[t*3]+=c,s[t*3+1]+=d,s[t*3+2]+=p;let f=-(1-i);s[n*3]+=f*c,s[n*3+1]+=f*d,s[n*3+2]+=f*p;let g=-i;s[a*3]+=g*c,s[a*3+1]+=g*d,s[a*3+2]+=g*p}return .5*r*(o*o+u*u+l*l)}var ca=11754943508222875e-54,Os=.7071067811865475;function Us(e){let t=e<0?-1:1,n=Math.abs(e),a=1/(1+.3275911*n);return t*(1-((((1.061405429*a-1.453152027)*a+1.421413741)*a-.284496736)*a+.254829592)*a*Math.exp(-n*n))}function Hs(e){return e/(1+Math.exp(-e))}function js(e){return .5*e*(1+Us(e*Os))}function da(e){return 10*Math.tanh(e*.1)}function ui(e,t=1e-4,n=1){let a=Math.log(t),i=new Float32Array(n*3);return i.fill(a),{lastGradient:new Float32Array(e*3),lastUpdate:new Float32Array(e*3),logScale:i}}function pa(e,t,n,a,i,r,s,o=96){let u=0;for(let p=0;p<o;p++)u+=e[t+p];let l=u/o,c=0;for(let p=0;p<o;p++){let f=e[t+p]-l;c+=f*f}let d=1/Math.sqrt(c/o+ia);for(let p=0;p<o;p++)n[a+p]=(e[t+p]-l)*d*i[r+p]+i[s+p]}function Tn(e,t,n,a,i,r,s,o,u,l="none",c,d=0){for(let p=0;p<u;p++){let f=i[s+p],g=r+p*o;for(let h=0;h<o;h++)f+=i[g+h]*e[t+h];l==="silu"?f=Hs(f):l==="gelu"?f=js(f):l==="tanh"&&(f=Math.tanh(f)),c!==void 0&&(f+=c[d+p]),n[a+p]=f}}function Ks(e,t,n,a,i,r,s=1,o,u=2){let l=a.length,c=new Float32Array(l*3),d=new Float32Array(s),p=new Uint32Array(s),f=new Uint32Array(s);for(let P=0;P<l;P++){if(o&&o[P]!==0)continue;let q=r?r[P]:0;if(f[q]++,a[P]===0){let H=t[P*3],N=t[P*3+1],L=t[P*3+2];if(Number.isFinite(H)&&Number.isFinite(N)&&Number.isFinite(L)&&Math.abs(H)<1e30&&Math.abs(N)<1e30&&Math.abs(L)<1e30){p[q]++,c[P*3]=H,c[P*3+1]=N,c[P*3+2]=L;let J=Math.max(Math.abs(H),Math.abs(N),Math.abs(L));J>d[q]&&(d[q]=J)}}}let g=new Float64Array(s);for(let P=0;P<l;P++){if(a[P]!==0||o&&o[P]!==0)continue;let q=r?r[P]:0,H=d[q]>0?d[q]:1,N=c[P*3]/H,L=c[P*3+1]/H,J=c[P*3+2]/H;g[q]+=N*N+L*L+J*J}let h=new Float32Array(s);for(let P=0;P<s;P++){let q=Math.max(p[P]*3,1),H=Math.max(g[P]/q,ca);h[P]=Math.max(d[P]*Math.sqrt(H),ca)}let v=new Float32Array(l*9),m=new Float32Array(l*96),b=new Float32Array(l*96),w=new Float32Array(96);for(let P=0;P<l;P++){if(o&&o[P]!==0)continue;let q=r?r[P]:0,H=h[q],N=a[P]!==0,L=P*9,J=P*3,X=q*3;for(let A=0;A<3;A++){let $=Math.max(Math.exp(n.logScale[X+A]),ca),Y=c[J+A],Z=N?0:n.lastGradient[J+A],V=N?0:n.lastUpdate[J+A];v[L+A]=da(Y/H),v[L+3+A]=da(Z/H),v[L+6+A]=da(V/$)}Tn(v,L,w,0,e,tt.inputEnc0W,tt.inputEnc0B,9,96,"silu"),Tn(w,0,m,P*96,e,tt.inputEnc2W,tt.inputEnc2B,96,96,"none"),pa(m,P*96,b,P*96,e,tt.norm1W,tt.norm1B,96)}let y=new Float32Array(l*96),_=new Float32Array(l*96),B=new Float32Array(l*3),S=new Float64Array(s*96),C=new Float32Array(96),z=new Float32Array(96),F=new Float32Array(384),x=new Float32Array(96),R=new Float32Array(96);for(let P=0;P<l;P++){if(o&&o[P]!==0)continue;let q=i.rowPtr[P],H=i.rowPtr[P+1],N=1/Math.max(H-q,1),L=P*96;for(let X=q;X<H;X++){let A=i.colIndices[X]*96;for(let $=0;$<96;$++)y[L+$]+=b[A+$]}for(let X=0;X<96;X++)y[L+X]*=N;Tn(y,L,C,0,e,tt.projW,tt.projB,96,96,"none",m,L),pa(C,0,z,0,e,tt.norm2W,tt.norm2B,96),Tn(z,0,F,0,e,tt.mlp0W,tt.mlp0B,96,384,"gelu"),Tn(F,0,x,0,e,tt.mlp2W,tt.mlp2B,384,96,"none",C,0),pa(x,0,_,L,e,tt.outNormW,tt.outNormB,96);let J=(r?r[P]:0)*96;for(let X=0;X<96;X++)S[J+X]+=_[L+X];Tn(_,L,R,0,e,tt.dir0W,tt.dir0B,96,96,"silu"),Tn(R,0,B,P*3,e,tt.dir2W,tt.dir2B,96,3,"tanh")}let M=new Float32Array(s*96),k=new Float32Array(s*3),D=new Float32Array(96),I=new Float32Array(3);for(let P=0;P<s;P++){if(f[P]===0){k[P*3]=n.logScale[P*3],k[P*3+1]=n.logScale[P*3+1],k[P*3+2]=n.logScale[P*3+2];continue}let q=1/Math.max(f[P],1),H=P*96;for(let L=0;L<96;L++)M[H+L]=S[H+L]*q;Tn(M,H,D,0,e,tt.scale0W,tt.scale0B,96,96,"silu"),Tn(D,0,I,0,e,tt.scale2W,tt.scale2B,96,3,"none");let N=Math.max(-20,Math.min(2,u));for(let L=0;L<3;L++){let J=I[L],X=n.logScale[P*3+L];if(!Number.isFinite(J)||!Number.isFinite(X)){let A=Number.isFinite(X)?X:-9;k[P*3+L]=Math.min(N,Math.max(A,-20))}else{let A=2*Math.tanh(J*.5)-1;k[P*3+L]=Math.min(N,Math.max(X+A,-20))}}}let W=new Float32Array(l*3);for(let P=0;P<l;P++){if(o&&o[P]!==0)continue;let q=(r?r[P]:0)*3;W[P*3]=Math.exp(k[q])*B[P*3],W[P*3+1]=Math.exp(k[q+1])*B[P*3+1],W[P*3+2]=Math.exp(k[q+2])*B[P*3+2]}return{features:v,h0:m,v:b,mean:y,normalized:_,pooled:M,direction:B,nextLogScale:k,update:W,rawGradient:c,groupGradRms:h}}function ht(e,t){return e[0]*t[0]+e[1]*t[1]+e[2]*t[2]}function Jn(e,t){return[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]]}function Gt(e,t){return[e[0]+t[0],e[1]+t[1],e[2]+t[2]]}function it(e,t){return[e[0]-t[0],e[1]-t[1],e[2]-t[2]]}function ct(e,t){return[e[0]*t,e[1]*t,e[2]*t]}function Wt(e,t,n){return e<t?t:e>n?n:e}function Kn(e){return Math.hypot(e[0],e[1],e[2])}function Hr(e,t){let n=Math.hypot(e[0],e[1],e[2]);if(n>1e-7){let a=1/n;return[e[0]*a,e[1]*a,e[2]*a]}return[t[0],t[1],t[2]]}function ci(e){return Hr(Jn(e,Math.abs(e[0])<.8?[1,0,0]:[0,1,0]),[0,1,0])}function It(e,t,n){let a=mt(t,n);return[e[0]+a[0],e[1]+a[1],e[2]+a[2]]}function gn(e,t,n){return zn(t,[n[0]-e[0],n[1]-e[1],n[2]-e[2]])}function Qs(e){let t=e[1];if(t>1-1e-6)return[0,0,0,1];if(t<-1+1e-6)return[1,0,0,0];let n=e[2],a=-e[0],i=1+t,r=1/Math.hypot(n,0,a,i);return[n*r,0*r,a*r,i*r]}function Wr(e,t,n,a,i){if(e===0){let g=a[0]+i;return{min:[t[0]-g,t[1]-g,t[2]-g],max:[t[0]+g,t[1]+g,t[2]+g]}}if(e===2){let g=a[0]+i,h=a[1],v=mt(n,[0,1,0]),m=Math.abs(v[0])*h+g,b=Math.abs(v[1])*h+g,w=Math.abs(v[2])*h+g;return{min:[t[0]-m,t[1]-b,t[2]-w],max:[t[0]+m,t[1]+b,t[2]+w]}}let r=mt(n,[1,0,0]),s=mt(n,[0,1,0]),o=mt(n,[0,0,1]),u=a[0],l=a[1],c=a[2],d=Math.abs(r[0])*u+Math.abs(s[0])*l+Math.abs(o[0])*c+i,p=Math.abs(r[1])*u+Math.abs(s[1])*l+Math.abs(o[1])*c+i,f=Math.abs(r[2])*u+Math.abs(s[2])*l+Math.abs(o[2])*c+i;return{min:[t[0]-d,t[1]-p,t[2]-f],max:[t[0]+d,t[1]+p,t[2]+f]}}function Na(e,t,n,a){return e[0]<=a[0]&&t[0]>=n[0]&&e[1]<=a[1]&&t[1]>=n[1]&&e[2]<=a[2]&&t[2]>=n[2]}function wa(e,t,n,a){let i=it(t,e),r=it(a,n),s=it(e,n),o=ht(i,i),u=ht(r,r),l=ht(r,s),c=1e-12,d=0,p=0;if(o<=c&&u<=c)return{s:0,t:0,c1:e,c2:n};if(o<=c)d=0,p=Wt(l/u,0,1);else{let h=ht(i,s);if(u<=c)p=0,d=Wt(-h/o,0,1);else{let v=ht(i,r),m=o*u-v*v;d=m>1e-12?Wt((v*l-h*u)/m,0,1):0,p=(v*d+l)/u,p<0?(p=0,d=Wt(-h/o,0,1)):p>1&&(p=1,d=Wt((v-h)/o,0,1))}}let f=[e[0]+i[0]*d,e[1]+i[1]*d,e[2]+i[2]*d],g=[n[0]+r[0]*p,n[1]+r[1]*p,n[2]+r[2]*p];return{s:d,t:p,c1:f,c2:g}}function $s(e,t,n){let a=it(t,e),i=[0,1];for(let c=0;c<3;c++)if(Math.abs(a[c])>1e-12){let d=(-n[c]-e[c])/a[c];d>0&&d<1&&i.push(d);let p=(n[c]-e[c])/a[c];p>0&&p<1&&i.push(p)}for(let c=1;c<i.length;c++){let d=i[c],p=c-1;for(;p>=0&&i[p]>d;)i[p+1]=i[p],p--;i[p+1]=d}let r=0,s=1/0,o=c=>{let d=e[0]+a[0]*c,p=e[1]+a[1]*c,f=e[2]+a[2]*c,g=Wt(d,-n[0],n[0]),h=Wt(p,-n[1],n[1]),v=Wt(f,-n[2],n[2]),m=d-g,b=p-h,w=f-v,y=m*m+b*b+w*w;y<s&&(s=y,r=c)};o(0),o(1);for(let c=0;c<i.length-1;c++){let d=i[c],p=i[c+1];if(p-d<=1e-12)continue;let f=.5*(d+p),g=0,h=0;for(let v=0;v<3;v++){let m=e[v]+a[v]*f;m<-n[v]?(g+=a[v]*a[v],h+=a[v]*(e[v]+n[v])):m>n[v]&&(g+=a[v]*a[v],h+=a[v]*(e[v]-n[v]))}o(g>1e-14?Wt(-h/g,d,p):f)}let u=[e[0]+a[0]*r,e[1]+a[1]*r,e[2]+a[2]*r],l=[Wt(u[0],-n[0],n[0]),Wt(u[1],-n[1],n[1]),Wt(u[2],-n[2],n[2])];return{t:r,segPt:u,boxPt:l,distSq:s}}function Ys(e,t,n,a,i,r){let s=0,o=1,u=(l,c)=>{if(Math.abs(l)<1e-12)return c>=0;let d=c/l;if(l<0){if(d>o)return!1;d>s&&(s=d)}else{if(d<s)return!1;d<o&&(o=d)}return!0};return!u(-n,e+i)||!u(n,i-e)||!u(-a,t+r)||!u(a,r-t)?{ok:!1,t0:0,t1:0}:{ok:s<=o,t0:s,t1:o}}function Xs(e,t,n,a,i,r){let s=it(n,e);if(Kn(s)>t+a+i)return;let o=Hr(s,[0,1,0]);r.push({p0W:e,p1W:n,normal:o})}function Oa(e,t,n,a,i,r,s,o,u){let l=mt(a,[0,1,0]),c=Gt(n,ct(l,Wt(ht(it(e,n),l),-r,r))),d=it(c,e);if(Kn(d)>t+i+s)return;let p=Hr(d,ci(l));o?u.push({p0W:c,p1W:e,normal:ct(p,-1)}):u.push({p0W:e,p1W:c,normal:p})}function Ua(e,t,n,a,i,r,s,o){let u=gn(n,a,e),l=[Wt(u[0],-i[0],i[0]),Wt(u[1],-i[1],i[1]),Wt(u[2],-i[2],i[2])],c=it(u,l),d=ht(c,c),p,f;if(d>1e-14){let v=Math.sqrt(d);if(v>t+r)return;p=l,f=ct(c,1/v)}else{let v=0,m=i[0]-Math.abs(u[0]);for(let w=1;w<3;w++){let y=i[w]-Math.abs(u[w]);y<m&&(m=y,v=w)}let b=u[v]>=0?1:-1;p=[u[0],u[1],u[2]],p[v]=b*i[v],f=[0,0,0],f[v]=b}let g=It(n,a,p),h=mt(a,f);s?o.push({p0W:g,p1W:e,normal:h}):o.push({p0W:e,p1W:g,normal:ct(h,-1)})}function Js(e,t,n,a,i,r,s,o,u,l){let c=mt(t,[0,1,0]),d=mt(r,[0,1,0]),p=it(e,ct(c,a)),f=Gt(e,ct(c,a)),g=it(i,ct(d,o)),h=Gt(i,ct(d,o)),v=wa(p,f,g,h),m=it(v.c2,v.c1),b=Kn(m),w=n+s+u;if(b>w)return;let y;if(b>1e-7)y=ct(m,1/b);else{let S=Jn(c,d);y=Kn(S)>1e-6?Hr(S,[0,1,0]):ci(c)}let _=2*a,B=2*o;if(_>1e-5&&B>1e-5&&Math.abs(ht(c,d))>.995){let S=ht(it(g,p),c),C=ht(it(h,p),c),z=Math.max(0,Math.min(S,C)),F=Math.min(_,Math.max(S,C));if(F-z>1e-4*(n+s)){let x=0,R=[z,F];for(let M=0;M<2;M++){let k=Gt(p,ct(c,R[M])),D=Gt(g,ct(d,Wt(ht(it(k,g),d),0,B)));ht(y,it(D,k))<=w&&(l.push({p0W:k,p1W:D,normal:y}),x++)}if(x>0)return}}l.push({p0W:v.c1,p1W:v.c2,normal:y})}function Ha(e,t,n,a,i,r,s,o,u,l){let c=mt(t,[0,1,0]),d=it(e,ct(c,a)),p=Gt(e,ct(c,a)),f=gn(i,r,d),g=gn(i,r,p),h=it(g,f),v=n+o,m=$s(f,g,s),b=m.segPt,w=m.boxPt,y;if(m.distSq>1e-14){let S=Math.sqrt(m.distSq);if(S>v)return;y=ct(it(b,w),1/S)}else{let S=0,C=1;for(let M=0;M<3;M++)if(Math.abs(h[M])<1e-12){if(f[M]<-s[M]||f[M]>s[M]){S=1,C=0;break}}else{let k=(-s[M]-f[M])/h[M],D=(s[M]-f[M])/h[M];if(k>D){let I=k;k=D,D=I}k>S&&(S=k),D<C&&(C=D)}let z=S<=C?.5*(S+C):m.t;b=[f[0]+h[0]*z,f[1]+h[1]*z,f[2]+h[2]*z];let F=0,x=s[0]-Math.abs(b[0]);for(let M=1;M<3;M++){let k=s[M]-Math.abs(b[M]);k<x&&(x=k,F=M)}let R=b[F]>=0?1:-1;w=[Wt(b[0],-s[0],s[0]),Wt(b[1],-s[1],s[1]),Wt(b[2],-s[2],s[2])],w[F]=R*s[F],y=[0,0,0],y[F]=R}let _=(S,C,z)=>{let F=It(i,r,S),x=It(i,r,C),R=mt(r,z);u?l.push({p0W:x,p1W:F,normal:R}):l.push({p0W:F,p1W:x,normal:ct(R,-1)})},B=Kn(h);if(B>1e-5){let S=-1;for(let C=0;C<3;C++)if(Math.abs(y[C])>.995){S=C;break}if(S>=0&&Math.abs(ht(h,y))/B<.1){let C=(S+1)%3,z=(S+2)%3,F=y[S]>=0?1:-1,x=Ys(f[C],f[z],h[C],h[z],s[C],s[z]);if(x.ok&&x.t1-x.t0>1e-4){let R=[x.t0,x.t1],M=0;for(let k=0;k<2;k++){let D=R[k],I=[f[0]+h[0]*D,f[1]+h[1]*D,f[2]+h[2]*D],W=[Wt(I[0],-s[0],s[0]),Wt(I[1],-s[1],s[1]),Wt(I[2],-s[2],s[2])];if(W[S]=F*s[S],F*(I[S]-W[S])<=v){let P=[0,0,0];P[S]=F,_(I,W,P),M++}}if(M>0)return}}}_(b,w,y)}function Zs(e,t,n,a,i,r,s,o){let u=[mt(t,[1,0,0]),mt(t,[0,1,0]),mt(t,[0,0,1])],l=[mt(i,[1,0,0]),mt(i,[0,1,0]),mt(i,[0,0,1])],c=it(a,e),d=[ht(c,u[0]),ht(c,u[1]),ht(c,u[2])],p=[ht(c,l[0]),ht(c,l[1]),ht(c,l[2])],f=Array(9),g=Array(9);for(let E=0;E<3;E++)for(let O=0;O<3;O++){let j=ht(u[E],l[O]);f[E*3+O]=j,g[E*3+O]=Math.abs(j)+1e-6}let h=-1/0,v=0;for(let E=0;E<3;E++){let O=n[E],j=r[0]*g[E*3+0]+r[1]*g[E*3+1]+r[2]*g[E*3+2],te=Math.abs(d[E])-(O+j);if(te>s)return;te>h&&(h=te,v=E)}let m=-1/0,b=0;for(let E=0;E<3;E++){let O=n[0]*g[0+E]+n[1]*g[3+E]+n[2]*g[6+E],j=r[E],te=Math.abs(p[E])-(O+j);if(te>s)return;te>m&&(m=te,b=E)}let w=h,y=v;m>h+1e-5&&(w=m,y=3+b);let _=-1/0,B=-1,S=-1,C=[0,1,0];for(let E=0;E<3;E++)for(let O=0;O<3;O++){let j=Jn(u[E],l[O]),te=ht(j,j);if(te<1e-6)continue;let ie=1/Math.sqrt(te),de=[j[0]*ie,j[1]*ie,j[2]*ie];ht(de,c)<0&&(de=[-de[0],-de[1],-de[2]]);let U=n[0]*Math.abs(ht(de,u[0]))+n[1]*Math.abs(ht(de,u[1]))+n[2]*Math.abs(ht(de,u[2])),Q=r[0]*Math.abs(ht(de,l[0]))+r[1]*Math.abs(ht(de,l[1]))+r[2]*Math.abs(ht(de,l[2])),ae=ht(c,de)-(U+Q);if(ae>s)return;ae>_&&(_=ae,B=E,S=O,C=de)}let z=w<0?.95*w+.001:w+.001;if(B>=0&&_>z){let E=C,O=[e[0],e[1],e[2]];for(let U=0;U<3;U++){if(U===B)continue;let Q=ht(u[U],E)>=0?n[U]:-n[U];O=Gt(O,ct(u[U],Q))}let j=it(O,ct(u[B],n[B])),te=Gt(O,ct(u[B],n[B])),ie=[a[0],a[1],a[2]];for(let U=0;U<3;U++){if(U===S)continue;let Q=ht(l[U],E)>=0?-r[U]:r[U];ie=Gt(ie,ct(l[U],Q))}let de=wa(j,te,it(ie,ct(l[S],r[S])),Gt(ie,ct(l[S],r[S])));o.push({p0W:de.c1,p1W:de.c2,normal:E});return}let F=y<3,x=F?y:y-3,R=F?e:a,M=F?t:i,k=F?n:r,D=F?u:l,I=F?a:e,W=F?r:n,P=F?l:u,q=it(I,R),H=ht(D[x],q)>=0?1:-1,N=ct(D[x],H),L=F?N:ct(N,-1),J=0,X=1/0,A=1;for(let E=0;E<3;E++){let O=ht(P[E],N);O<X&&(X=O,J=E,A=1),-O<X&&(X=-O,J=E,A=-1)}let $=(J+1)%3,Y=(J+2)%3,Z=Gt(I,ct(P[J],A*W[J])),V=ct(P[$],W[$]),T=ct(P[Y],W[Y]),K=[Gt(it(Z,V),ct(T,-1)),Gt(Gt(Z,V),ct(T,-1)),Gt(Gt(Z,V),T),Gt(it(Z,V),T)],G=[gn(R,M,K[0]),gn(R,M,K[1]),gn(R,M,K[2]),gn(R,M,K[3])],ee=(x+1)%3,le=(x+2)%3,oe=(E,O,j,te)=>{let ie=[],de=E.length;if(de===0)return ie;for(let U=0;U<de;U++){let Q=E[U],ae=E[(U+1)%de],se=j*Q[O]-te,fe=j*ae[O]-te;if(se<=0){if(ie.push(Q),fe>0){let ge=se/(se-fe);ie.push([Q[0]+(ae[0]-Q[0])*ge,Q[1]+(ae[1]-Q[1])*ge,Q[2]+(ae[2]-Q[2])*ge])}}else if(fe<=0){let ge=se/(se-fe);ie.push([Q[0]+(ae[0]-Q[0])*ge,Q[1]+(ae[1]-Q[1])*ge,Q[2]+(ae[2]-Q[2])*ge])}}return ie};G=oe(G,ee,1,k[ee]),G=oe(G,ee,-1,k[ee]),G=oe(G,le,1,k[le]),G=oe(G,le,-1,k[le]);let ne=[];for(let E=0;E<G.length;E++){let O=G[E],j=H*O[x]-k[x];j<=s&&ne.push({q:O,sep:j})}if(ne.length===0)return;let re;if(ne.length<=4)re=ne.map((E,O)=>O);else{let E=0;for(let he=1;he<ne.length;he++)ne[he].sep<ne[E].sep&&(E=he);let O=E,j=-1;for(let he=0;he<ne.length;he++){let Ce=ne[he].q[ee]-ne[E].q[ee],ke=ne[he].q[le]-ne[E].q[le],Se=Ce*Ce+ke*ke;Se>j&&(j=Se,O=he)}let te=E,ie=-1,de=1,U=ne[O].q[ee]-ne[E].q[ee],Q=ne[O].q[le]-ne[E].q[le];for(let he=0;he<ne.length;he++){let Ce=U*(ne[he].q[le]-ne[E].q[le])-Q*(ne[he].q[ee]-ne[E].q[ee]),ke=Math.abs(Ce);ke>ie&&(ie=ke,te=he,de=Ce>=0?1:-1)}let ae=E,se=-1,fe=ne[E].q[ee],ge=ne[E].q[le],ve=ne[O].q[ee],ce=ne[O].q[le],xe=ne[te].q[ee],we=ne[te].q[le];for(let he=0;he<ne.length;he++){if(he===E||he===O||he===te)continue;let Ce=ne[he].q[ee],ke=ne[he].q[le],Se=-de*((ve-fe)*(ke-ge)-(ce-ge)*(Ce-fe)),me=-de*((xe-ve)*(ke-ce)-(we-ce)*(Ce-ve)),_e=-de*((fe-xe)*(ke-we)-(ge-we)*(Ce-xe)),Pe=Math.max(Se,Math.max(me,_e));Pe>se&&(se=Pe,ae=he)}re=[E];for(let he of[O,te,ae])re.includes(he)||re.push(he)}for(let E=0;E<re.length;E++){let O=ne[re[E]].q,j=[O[0],O[1],O[2]];j[x]=H*k[x];let te=It(R,M,O),ie=It(R,M,j);F?o.push({p0W:ie,p1W:te,normal:L}):o.push({p0W:te,p1W:ie,normal:L})}}function ja(e,t,n,a,i,r,s,o,u,l){e===0?i===0?Xs(t,a[0],r,o[0],u,l):i===2?Oa(t,a[0],r,s,o[0],o[1],u,!1,l):Ua(t,a[0],r,s,o,u,!1,l):e===2?i===0?Oa(r,o[0],t,n,a[0],a[1],u,!0,l):i===2?Js(t,n,a[0],a[1],r,s,o[0],o[1],u,l):Ha(t,n,a[0],a[1],r,s,o,u,!1,l):i===0?Ua(r,o[0],t,n,a,u,!0,l):i===2?Ha(r,s,o[0],o[1],t,n,a,u,!0,l):Zs(t,n,a,r,s,o,u,l)}function fa(e,t,n){let a=e[0],i=e[1],r=e[2],s=Math.hypot(a,r),o=s-t,u=Math.abs(i)-n,l=s>1e-7?a/s:1,c=s>1e-7?r/s:0,d=i<0?-1:1;if(o>0||u>0){let p=Math.max(o,0),f=Math.max(u,0),g=Math.hypot(p,f),h=g>1e-7?1/g:0,v=Math.min(s,t);return{gap:g,normalL:[l*p*h,d*f*h,c*p*h],closestL:[l*v,Wt(i,-n,n),c*v]}}return o>=u?{gap:o,normalL:[l,0,c],closestL:[l*t,i,c*t]}:{gap:u,normalL:[0,d,0],closestL:[a,d*n,r]}}function eo(e,t,n,a,i,r,s,o,u,l){if(i===0){let m=fa(gn(e,t,r),n,a);if(m.gap>o[0]+u)return;l.push({p0W:It(e,t,m.closestL),p1W:r,normal:mt(t,m.normalL)});return}if(i===2){let m=mt(s,[0,1,0]),b=it(r,ct(m,o[1])),w=Gt(r,ct(m,o[1])),y=gn(e,t,b),_=gn(e,t,w),B=o[0]+u,S=[y,_,wa([0,-a,0],[0,a,0],y,_).c2],C=[];for(let z=0;z<S.length;z++){let F=fa(S[z],n,a);F.gap<=B&&C.push({gap:F.gap,p0W:It(e,t,F.closestL),p1W:It(e,t,S[z]),nW:mt(t,F.normalL)})}if(C.length===0)return;C.sort((z,F)=>z.gap-F.gap),l.push({p0W:C[0].p0W,p1W:C[0].p1W,normal:C[0].nW});for(let z=1;z<C.length;z++)if(Kn(it(C[z].p1W,C[0].p1W))>.001){l.push({p0W:C[z].p0W,p1W:C[z].p1W,normal:C[z].nW});break}return}let c=o[0],d=o[1],p=o[2],f=[],g=m=>{let b=fa(gn(e,t,m),n,a);b.gap<=u&&f.push({gap:b.gap,p0W:It(e,t,b.closestL),p1W:m,nW:mt(t,b.normalL)})};for(let m=-1;m<=1;m+=2)for(let b=-1;b<=1;b+=2)for(let w=-1;w<=1;w+=2)g(It(r,s,[m*c,b*d,w*p]));let h=[[0,a,0],[0,-a,0],[n,a,0],[-n,a,0],[0,a,n],[0,a,-n],[n,-a,0],[-n,-a,0],[0,-a,n],[0,-a,-n],[n,0,0],[-n,0,0],[0,0,n],[0,0,-n]];for(let m=0;m<h.length;m++){let b=It(e,t,h[m]),w=gn(r,s,b),y=[Wt(w[0],-c,c),Wt(w[1],-d,d),Wt(w[2],-p,p)],_=it(w,y),B=ht(_,_);if(B>1e-14){let S=Math.sqrt(B);if(S<=u){let C=It(r,s,y),z=mt(s,ct(_,-1/S));f.push({gap:S,p0W:b,p1W:C,nW:z})}}else{let S=0,C=c-Math.abs(w[0]);d-Math.abs(w[1])<C&&(C=d-Math.abs(w[1]),S=1),p-Math.abs(w[2])<C&&(C=p-Math.abs(w[2]),S=2);let z=w[S]>=0?1:-1,F=[w[0],w[1],w[2]];F[S]=z*o[S];let x=[0,0,0];x[S]=z,f.push({gap:-C,p0W:b,p1W:It(r,s,F),nW:mt(s,ct(x,-1))})}}if(f.length===0)return;f.sort((m,b)=>m.gap-b.gap);let v=[];for(let m=0;m<f.length&&v.length<4;m++){let b=f[m],w=!1;for(let y=0;y<v.length;y++)if(Kn(it(b.p1W,v[y].p1W))<.001){w=!0;break}w||v.push(b)}for(let m=0;m<v.length;m++)l.push({p0W:v[m].p0W,p1W:v[m].p1W,normal:v[m].nW})}function to(e,t,n){let a=e.excludedBodyPairs;if(!a||a.rowPtr.length<=t+1)return!1;let i=a.rowPtr[t],r=a.rowPtr[t+1];for(let s=i;s<r;s++)if(a.colIndices[s]===n)return!0;return!1}function Ka(e,t,n){let a=e.shapes.length,i=[];if(a===0)return i;let r=Array(a),s=.5*n;for(let u=0;u<a;u++){let l=e.shapes[u],c=l.bodyIndex,d=[e.bodyPos[c*3],e.bodyPos[c*3+1],e.bodyPos[c*3+2]],p=[e.bodyRot[c*4],e.bodyRot[c*4+1],e.bodyRot[c*4+2],e.bodyRot[c*4+3]],f=It(d,p,l.localPos),g=wn(p,l.localRot),h=Wr(l.type,f,g,l.extents,l.margin+s);r[u]={bodyIdx:c,type:l.type,kinematic:e.bodyKinematic[c]!==0,pos:f,rot:g,extents:l.extents,friction:l.friction,margin:l.margin,ke:l.ke,kd:l.kd,collisionGroup:e.bodyCollisionGroup[c],collisionMask:e.bodyCollisionMask[c],aabbMin:h.min,aabbMax:h.max}}let o=[];for(let u=0;u<a;u++){let l=r[u],c=l.bodyIdx,d=[e.bodyPos[c*3],e.bodyPos[c*3+1],e.bodyPos[c*3+2]],p=[e.bodyRot[c*4],e.bodyRot[c*4+1],e.bodyRot[c*4+2],e.bodyRot[c*4+3]];for(let f=u+1;f<a;f++){let g=r[f],h=g.bodyIdx;if(c===h||l.kinematic&&g.kinematic||(l.collisionGroup&g.collisionMask)===0||(g.collisionGroup&l.collisionMask)===0||to(e,c,h)||!Na(l.aabbMin,l.aabbMax,g.aabbMin,g.aabbMax))continue;o.length=0;let v=l.margin+g.margin+n;if(ja(l.type,l.pos,l.rot,l.extents,g.type,g.pos,g.rot,g.extents,v,o),o.length===0)continue;let m=[e.bodyPos[h*3],e.bodyPos[h*3+1],e.bodyPos[h*3+2]],b=[e.bodyRot[h*4],e.bodyRot[h*4+1],e.bodyRot[h*4+2],e.bodyRot[h*4+3]],w=l.type===1?0:l.extents[0],y=g.type===1?0:g.extents[0],_=w+l.margin,B=y+g.margin,S=.5*(l.ke+g.ke),C=.5*(l.kd+g.kd),z=Math.sqrt(Math.max(0,l.friction)*Math.max(0,g.friction));for(let F=0;F<o.length;F++){let x=o[F];i.push({body0:c,body1:h,colliderIndex:0,point0:gn(d,p,x.p0W),point1:gn(m,b,x.p1W),offset0:w>0?zn(p,ct(x.normal,w)):[0,0,0],offset1:y>0?zn(b,ct(x.normal,-y)):[0,0,0],margin0:_,margin1:B,normal:x.normal,friction:z,ke:S,kd:C})}}}for(let u=0;u<t.length;u++){let l=t[u];if(!l.enabled||l.type==="plane")continue;let c=0,d=[l.p0[0],l.p0[1],l.p0[2]],p=[l.quat[0],l.quat[1],l.quat[2],l.quat[3]],f=[l.radius,0,0],g,h,v=0;if(l.type==="sphere"){c=0,v=l.radius;let w=Wr(0,d,p,f,s);g=w.min,h=w.max}else if(l.type==="capsule"){c=2,v=l.radius;let w=it(l.p1,l.p0),y=Kn(w);d=[.5*(l.p0[0]+l.p1[0]),.5*(l.p0[1]+l.p1[1]),.5*(l.p0[2]+l.p1[2])],p=y>1e-7?Qs(ct(w,1/y)):[0,0,0,1],f=[l.radius,.5*y,0];let _=l.radius+s;g=[Math.min(l.p0[0],l.p1[0])-_,Math.min(l.p0[1],l.p1[1])-_,Math.min(l.p0[2],l.p1[2])-_],h=[Math.max(l.p0[0],l.p1[0])+_,Math.max(l.p0[1],l.p1[1])+_,Math.max(l.p0[2],l.p1[2])+_]}else if(l.type==="box"){c=1,f=[l.p1[0],l.p1[1],l.p1[2]];let w=Wr(1,d,p,f,s);g=w.min,h=w.max}else{let w=[l.radius,l.p1[0],l.radius],y=Wr(1,d,p,w,s);g=y.min,h=y.max}let m=l.collisionGroup??65535,b=l.collisionMask??65535;for(let w=0;w<a;w++){let y=r[w];if(y.kinematic||(m&y.collisionMask)===0||(y.collisionGroup&b)===0||!Na(g,h,y.aabbMin,y.aabbMax))continue;o.length=0;let _=y.margin+n;if(l.type==="cylinder"?eo(d,p,l.radius,l.p1[0],y.type,y.pos,y.rot,y.extents,_,o):ja(c,d,p,f,y.type,y.pos,y.rot,y.extents,_,o),o.length===0)continue;let B=y.bodyIdx,S=[e.bodyPos[B*3],e.bodyPos[B*3+1],e.bodyPos[B*3+2]],C=[e.bodyRot[B*4],e.bodyRot[B*4+1],e.bodyRot[B*4+2],e.bodyRot[B*4+3]],z=y.type===1?0:y.extents[0],F=v,x=z+y.margin,R=Math.sqrt(Math.max(0,l.friction)*Math.max(0,y.friction)),M=l.type==="capsule",k=M?it(l.p1,l.p0):[0,0,0],D=ht(k,k);for(let I=0;I<o.length;I++){let W=o[I],P;P=M?[D>1e-12?Wt(ht(it(W.p0W,l.p0),k)/D,0,1):0,0,0]:gn(l.p0,l.quat,W.p0W);let q=v>0?zn(l.quat,ct(W.normal,v)):[0,0,0];i.push({body0:M?-2:-1,body1:B,colliderIndex:u,point0:P,point1:gn(S,C,W.p1W),offset0:q,offset1:z>0?zn(C,ct(W.normal,-z)):[0,0,0],margin0:F,margin1:x,normal:W.normal,friction:R,ke:y.ke,kd:y.kd})}}}return i}function no(e,t,n,a,i){let r=i*a,s=1/a;for(let o=0;o<t.length;o++){let u=t[o],l=u.body0,c=u.body1,d,p,f,g,h=[0,0,0],v=!1;if(l>=0){let N=[e.bodyPos[l*3],e.bodyPos[l*3+1],e.bodyPos[l*3+2]],L=[e.bodyRot[l*4],e.bodyRot[l*4+1],e.bodyRot[l*4+2],e.bodyRot[l*4+3]],J=[e.bodyPosPrev[l*3],e.bodyPosPrev[l*3+1],e.bodyPosPrev[l*3+2]],X=[e.bodyRotPrev[l*4],e.bodyRotPrev[l*4+1],e.bodyRotPrev[l*4+2],e.bodyRotPrev[l*4+3]];d=It(N,L,u.point0),p=It(J,X,u.point0);let A=Gt(u.point0,u.offset0);f=It(N,L,A),g=It(J,X,A),h=It(N,L,[e.bodyCom[l*3],e.bodyCom[l*3+1],e.bodyCom[l*3+2]]),v=e.bodyKinematic[l]===0}else{let N=n[u.colliderIndex];if(!N||!N.enabled)continue;if(l===-2){let L=u.point0[0];d=[N.p0[0]+(N.p1[0]-N.p0[0])*L,N.p0[1]+(N.p1[1]-N.p0[1])*L,N.p0[2]+(N.p1[2]-N.p0[2])*L],p=[N.prevP0[0]+(N.prevP1[0]-N.prevP0[0])*L,N.prevP0[1]+(N.prevP1[1]-N.prevP0[1])*L,N.prevP0[2]+(N.prevP1[2]-N.prevP0[2])*L],f=Gt(d,mt(N.quat,u.offset0)),g=Gt(p,mt(N.prevQuat,u.offset0))}else{d=It(N.p0,N.quat,u.point0),p=It(N.prevP0,N.prevQuat,u.point0);let L=Gt(u.point0,u.offset0);f=It(N.p0,N.quat,L),g=It(N.prevP0,N.prevQuat,L)}}let m=[e.bodyPos[c*3],e.bodyPos[c*3+1],e.bodyPos[c*3+2]],b=[e.bodyRot[c*4],e.bodyRot[c*4+1],e.bodyRot[c*4+2],e.bodyRot[c*4+3]],w=[e.bodyPosPrev[c*3],e.bodyPosPrev[c*3+1],e.bodyPosPrev[c*3+2]],y=[e.bodyRotPrev[c*4],e.bodyRotPrev[c*4+1],e.bodyRotPrev[c*4+2],e.bodyRotPrev[c*4+3]],_=It(m,b,u.point1),B=It(w,y,u.point1),S=Gt(u.point1,u.offset1),C=It(m,b,S),z=It(w,y,S),F=It(m,b,[e.bodyCom[c*3],e.bodyCom[c*3+1],e.bodyCom[c*3+2]]),x=e.bodyKinematic[c]===0,R=u.normal,M=u.margin0+u.margin1-ht(R,it(_,d));if(M<=0)continue;let k=u.ke*M,D=ht(R,it(it(_,B),it(d,p)))*s,I=k;u.kd>0&&D<0&&(I-=u.kd*D);let W=ct(R,I),P=it(it(C,z),it(f,g)),q=Sa(u.friction,k,R,P,r),H=Gt(W,q);if(v){let N=Gt(Jn(it(d,h),ct(W,-1)),Jn(it(f,h),ct(q,-1)));e.bodyForces[l*3]-=H[0],e.bodyForces[l*3+1]-=H[1],e.bodyForces[l*3+2]-=H[2],e.bodyTorques[l*3]+=N[0],e.bodyTorques[l*3+1]+=N[1],e.bodyTorques[l*3+2]+=N[2]}if(x){let N=Gt(Jn(it(_,F),W),Jn(it(C,F),q));e.bodyForces[c*3]+=H[0],e.bodyForces[c*3+1]+=H[1],e.bodyForces[c*3+2]+=H[2],e.bodyTorques[c*3]+=N[0],e.bodyTorques[c*3+1]+=N[1],e.bodyTorques[c*3+2]+=N[2]}}}var Dt=1e-9,ro=1e-6,ao=11920929e-14,io=4,Tr=1/.94;function On(e){return Math.max(ro,io*ao*e)}function Qa(e,t,n){let a=e.rowPtr[t],i=e.rowPtr[t+1];for(;a<i;){let r=a+i>>>1,s=e.colIndices[r];if(s===n)return!0;s<n?a=r+1:i=r}return!1}function ga(e,t,n,a,i,r,s,o,u){let l=s-a,c=o-i,d=u-r,p=l*l+c*c+d*d,f=0;p>0&&(f=Math.max(0,Math.min(1,((e-a)*l+(t-i)*c+(n-r)*d)/p)));let g=a+f*l,h=i+f*c,v=r+f*d,m=e-g,b=t-h,w=n-v;return{x:g,y:h,z:v,t:f,d2:m*m+b*b+w*w}}function ar(e,t,n,a,i,r,s,o,u,l,c,d){let p=a-e,f=i-t,g=r-n,h=s-e,v=o-t,m=u-n,b=f*m-g*v,w=g*h-p*m,y=p*v-f*h,_=b*b+w*w+y*y;if(_>0){let I=l-e,W=c-t,P=d-n,q=W*m-P*v,H=P*h-I*m,N=I*v-W*h,L=(q*b+H*w+N*y)/_,J=f*P-g*W,X=g*I-p*P,A=p*W-f*I,$=(J*b+X*w+A*y)/_,Y=1-L-$;if(Y>=0&&L>=0&&$>=0){let Z=e+L*p+$*h,V=t+L*f+$*v,T=n+L*g+$*m,K=l-Z,G=c-V,ee=d-T;return{x:Z,y:V,z:T,u:Y,v:L,w:$,d2:K*K+G*G+ee*ee}}}let B=e,S=t,C=n,z=1,F=0,x=0,R=(l-e)**2+(c-t)**2+(d-n)**2,M=ga(l,c,d,e,t,n,a,i,r);M.d2<R&&(R=M.d2,B=M.x,S=M.y,C=M.z,z=1-M.t,F=M.t,x=0);let k=ga(l,c,d,a,i,r,s,o,u);k.d2<R&&(R=k.d2,B=k.x,S=k.y,C=k.z,z=0,F=1-k.t,x=k.t);let D=ga(l,c,d,s,o,u,e,t,n);return D.d2<R&&(R=D.d2,B=D.x,S=D.y,C=D.z,z=D.t,F=0,x=1-D.t),{x:B,y:S,z:C,u:z,v:F,w:x,d2:R}}function ir(e,t,n,a,i,r,s,o,u,l,c,d,p){let f=a-e,g=i-t,h=r-n,v=l-s,m=c-o,b=d-u,w=e-s,y=t-o,_=n-u,B=f*f+g*g+h*h,S=v*v+m*m+b*b,C=v*w+m*y+b*_,z=f*w+g*y+h*_,F=f*v+g*m+h*b,x=0,R=0;if(B<=p&&S<=p)x=0,R=0;else if(B<=p)x=0,R=Math.max(0,Math.min(1,C/S));else if(S<=p)R=0,x=Math.max(0,Math.min(1,-z/B));else{let I=B*S-F*F;x=I>0?Math.max(0,Math.min(1,(F*C-z*S)/I)):0,R=(F*x+C)/S,R<0?(R=0,x=Math.max(0,Math.min(1,-z/B))):R>1&&(R=1,x=Math.max(0,Math.min(1,(F-z)/B)))}let M=e+x*f-(s+R*v),k=t+x*g-(o+R*m),D=n+x*h-(u+R*b);return{s:x,t:R,sepX:M,sepY:k,sepZ:D,d2:M*M+k*k+D*D}}function so(e,t,n,a,i,r,s,o,u,l,c,d,p,f){let g=l*l,h=l+1e-6,v=r.length/4,m=s.length/2,b=(x,R,M)=>Number.isFinite(x)&&Number.isFinite(R)&&Number.isFinite(M)&&Math.abs(x)<1e12&&Math.abs(R)<1e12&&Math.abs(M)<1e12,w=new Float32Array(v*3),y=new Float32Array(v*3),_=new Uint8Array(v);for(let x=0;x<v;x++){let R=r[x*4];if(d&&d[R]!==0){_[x]=1;continue}let M=R*3,k=r[x*4+1]*3,D=r[x*4+2]*3;!b(e[M],e[M+1],e[M+2])||!b(e[k],e[k+1],e[k+2])||!b(e[D],e[D+1],e[D+2])?_[x]=1:(w[x*3]=Math.min(e[M],e[k],e[D]),w[x*3+1]=Math.min(e[M+1],e[k+1],e[D+1]),w[x*3+2]=Math.min(e[M+2],e[k+2],e[D+2]),y[x*3]=Math.max(e[M],e[k],e[D]),y[x*3+1]=Math.max(e[M+1],e[k+1],e[D+1]),y[x*3+2]=Math.max(e[M+2],e[k+2],e[D+2]))}let B=[];for(let x=0;x<t;x++){if(!n[x]||d&&d[x]!==0)continue;let R=p?p[x]!==0:!1,M=i[x]!==0,k=a[x],D=e[x*3],I=e[x*3+1],W=e[x*3+2];if(!b(D,I,W))continue;let P=D-h,q=I-h,H=W-h,N=D+h,L=I+h,J=W+h;for(let X=0;X<v;X++){if(_[X]||!(y[X*3]>=P&&w[X*3]<=N&&y[X*3+1]>=q&&w[X*3+1]<=L&&y[X*3+2]>=H&&w[X*3+2]<=J))continue;let A=r[X*4+3];if(!M&&A===k)continue;let $=r[X*4];if(R&&p&&p[$]!==0)continue;if(A!==k&&f){let V=f[x],T=f[$];if(!(V&65535&T>>>16)||!(T&65535&V>>>16))continue}let Y=r[X*4+1],Z=r[X*4+2];x!==$&&x!==Y&&x!==Z&&ar(e[$*3],e[$*3+1],e[$*3+2],e[Y*3],e[Y*3+1],e[Y*3+2],e[Z*3],e[Z*3+1],e[Z*3+2],D,I,W).d2<g&&(Qa(o,x,X)||B.push(x,X))}}let S=new Float32Array(m*3),C=new Float32Array(m*3),z=new Uint8Array(m);for(let x=0;x<m;x++){let R=s[x*2];if(d&&d[R]!==0){z[x]=1;continue}let M=R*3,k=s[x*2+1]*3;!b(e[M],e[M+1],e[M+2])||!b(e[k],e[k+1],e[k+2])?z[x]=1:(S[x*3]=Math.min(e[M],e[k]),S[x*3+1]=Math.min(e[M+1],e[k+1]),S[x*3+2]=Math.min(e[M+2],e[k+2]),C[x*3]=Math.max(e[M],e[k]),C[x*3+1]=Math.max(e[M+1],e[k+1]),C[x*3+2]=Math.max(e[M+2],e[k+2]))}let F=[];for(let x=0;x<m;x++){if(z[x])continue;let R=s[x*2],M=s[x*2+1],k=p?p[R]!==0:!1,D=i[R]!==0,I=a[R],W=S[x*3]-h,P=S[x*3+1]-h,q=S[x*3+2]-h,H=C[x*3]+h,N=C[x*3+1]+h,L=C[x*3+2]+h;for(let J=x+1;J<m;J++){if(z[J]||!(C[J*3]>=W&&S[J*3]<=H&&C[J*3+1]>=P&&S[J*3+1]<=N&&C[J*3+2]>=q&&S[J*3+2]<=L))continue;let X=s[J*2];if(k&&p&&p[X]!==0)continue;let A=s[J*2+1];if(R===X||R===A||M===X||M===A)continue;let $=a[X];if(D||$!==I){if($!==I&&f){let Y=f[R],Z=f[X];if(!(Y&65535&Z>>>16)||!(Z&65535&Y>>>16))continue}ir(e[R*3],e[R*3+1],e[R*3+2],e[M*3],e[M*3+1],e[M*3+2],e[X*3],e[X*3+1],e[X*3+2],e[A*3],e[A*3+1],e[A*3+2],c).d2<g&&(Qa(u,x,J)||F.push(x,J))}}}return{refPos:new Float32Array(e),vtPairs:new Uint32Array(B),vtCount:B.length/2,eePairs:new Uint32Array(F),eeCount:F.length/2}}function oo(e,t,n,a,i,r,s,o,u,l,c){if(o<=0)return;let d=s*s;for(let p=0;p<r.vtCount;p++){let f=r.vtPairs[p*2],g=r.vtPairs[p*2+1],h=a[g*4],v=a[g*4+1],m=a[g*4+2],b=e[f*3],w=e[f*3+1],y=e[f*3+2],_=e[h*3],B=e[h*3+1],S=e[h*3+2],C=e[v*3],z=e[v*3+1],F=e[v*3+2],x=e[m*3],R=e[m*3+1],M=e[m*3+2],k=Math.max(Math.min(_,C,x)-b,b-Math.max(_,C,x),0),D=Math.max(Math.min(B,z,R)-w,w-Math.max(B,z,R),0),I=Math.max(Math.min(S,F,M)-y,y-Math.max(S,F,M),0);if(k*k+D*D+I*I>=d)continue;let W=ar(_,B,S,C,z,F,x,R,M,b,w,y),P=b-W.x,q=w-W.y,H=y-W.z,N=Math.hypot(P,q,H);if(N<=Dt||N>=s)continue;let L=P/N,J=q/N,X=H/N,{load:A}=rr(N,s,o),$=-W.u,Y=-W.v,Z=-W.w,V=Gr(1*(b-t[f*3])+$*(_-t[h*3])+Y*(C-t[v*3])+Z*(x-t[m*3]),1*(w-t[f*3+1])+$*(B-t[h*3+1])+Y*(z-t[v*3+1])+Z*(R-t[m*3+1]),1*(y-t[f*3+2])+$*(S-t[h*3+2])+Y*(F-t[v*3+2])+Z*(M-t[m*3+2]),L,J,X,Math.min(n[f],n[h])*A,u),T=-A*L+V.gx,K=-A*J+V.gy,G=-A*X+V.gz;c[f*3]+=+T,c[f*3+1]+=+K,c[f*3+2]+=+G,c[h*3]+=$*T,c[h*3+1]+=$*K,c[h*3+2]+=$*G,c[v*3]+=Y*T,c[v*3+1]+=Y*K,c[v*3+2]+=Y*G,c[m*3]+=Z*T,c[m*3+1]+=Z*K,c[m*3+2]+=Z*G}for(let p=0;p<r.eeCount;p++){let f=r.eePairs[p*2],g=r.eePairs[p*2+1],h=i[f*2],v=i[f*2+1],m=i[g*2],b=i[g*2+1],w=e[h*3],y=e[h*3+1],_=e[h*3+2],B=e[v*3],S=e[v*3+1],C=e[v*3+2],z=e[m*3],F=e[m*3+1],x=e[m*3+2],R=e[b*3],M=e[b*3+1],k=e[b*3+2],D=Math.max(Math.min(w,B)-Math.max(z,R),Math.min(z,R)-Math.max(w,B),0),I=Math.max(Math.min(y,S)-Math.max(F,M),Math.min(F,M)-Math.max(y,S),0),W=Math.max(Math.min(_,C)-Math.max(x,k),Math.min(x,k)-Math.max(_,C),0);if(D*D+I*I+W*W>=d)continue;let P=ir(w,y,_,B,S,C,z,F,x,R,M,k,l),q=Math.hypot(P.sepX,P.sepY,P.sepZ);if(q<=Dt||q>=s)continue;let H=P.sepX/q,N=P.sepY/q,L=P.sepZ/q,{load:J}=rr(q,s,o),X=1-P.s,A=P.s,$=P.t-1,Y=-P.t,Z=Gr(X*(w-t[h*3])+A*(B-t[v*3])+$*(z-t[m*3])+Y*(R-t[b*3]),X*(y-t[h*3+1])+A*(S-t[v*3+1])+$*(F-t[m*3+1])+Y*(M-t[b*3+1]),X*(_-t[h*3+2])+A*(C-t[v*3+2])+$*(x-t[m*3+2])+Y*(k-t[b*3+2]),H,N,L,Math.min(n[h],n[m])*J,u),V=-J*H+Z.gx,T=-J*N+Z.gy,K=-J*L+Z.gz;c[h*3]+=X*V,c[h*3+1]+=X*T,c[h*3+2]+=X*K,c[v*3]+=A*V,c[v*3+1]+=A*T,c[v*3+2]+=A*K,c[m*3]+=$*V,c[m*3+1]+=$*T,c[m*3+2]+=$*K,c[b*3]+=Y*V,c[b*3+1]+=Y*T,c[b*3+2]+=Y*K}}function $a(e,t,n,a,i,r,s,o,u,l,c,d,p,f,g){let h=Math.hypot(e,t,n);if(h<=Dt)return{valid:!1,nx:0,ny:0,nz:0,sx:s,sy:o,sz:u,gap:0};let v=e/h,m=t/h,b=n/h,w=v*(a-s)+m*(i-o)+b*(r-u),y=0,_=s,B=o,S=u,C=v*(l-s)+m*(c-o)+b*(d-u);C>y&&(y=C,_=l,B=c,S=d);let z=v*(p-s)+m*(f-o)+b*(g-u);z>y&&(y=z,_=p,B=f,S=g);let F=w-y;return{valid:F>0,nx:v,ny:m,nz:b,sx:_,sy:B,sz:S,gap:F}}function Er(e,t,n,a,i,r,s,o,u,l,c,d,p,f,g){let h=$a(e,t,n,a,i,r,s,o,u,l,c,d,p,f,g);return h.valid?h:$a(-e,-t,-n,a,i,r,s,o,u,l,c,d,p,f,g)}function Ya(e,t,n,a,i,r,s,o,u,l,c,d,p,f,g){let h=Math.hypot(e,t,n);if(h<=Dt)return{valid:!1,nx:0,ny:0,nz:0,sx:l,sy:c,sz:d,gap:0};let v=e/h,m=t/h,b=n/h,w=v*(a-l)+m*(i-c)+b*(r-d),y=v*(s-l)+m*(o-c)+b*(u-d),_=Math.min(w,y),B=0,S=l,C=c,z=d,F=v*(p-l)+m*(f-c)+b*(g-d);F>B&&(B=F,S=p,C=f,z=g);let x=_-B;return{valid:x>0,nx:v,ny:m,nz:b,sx:S,sy:C,sz:z,gap:x}}function Lr(e,t,n,a,i,r,s,o,u,l,c,d,p,f,g){let h=Ya(e,t,n,a,i,r,s,o,u,l,c,d,p,f,g);return h.valid?h:Ya(-e,-t,-n,a,i,r,s,o,u,l,c,d,p,f,g)}function Vr(e,t,n,a,i,r){let s=e*e+t*t+n*n,o=a*a+i*i+r*r;if(s<=Dt*Dt||o<=Dt*Dt)return[0,0,0];let u=t*r-n*i,l=n*a-e*r,c=e*i-t*a,d=u*u+l*l+c*c;if(d<=1e-8*s*o)return[0,0,0];let p=1/Math.sqrt(d);return[u*p,l*p,c*p]}function Un(e,t,n,a,i,r,s,o,u){let l=s-a,c=o-i,d=u-r,p=l*l+c*c+d*d;if(p<=Dt*Dt)return[a,i,r];if((e-a)**2+(t-i)**2+(n-r)**2<=(e-s)**2+(t-o)**2+(n-u)**2){let g=Math.max(0,Math.min(1,((e-a)*l+(t-i)*c+(n-r)*d)/p));return[a+g*l,i+g*c,r+g*d]}let f=Math.max(0,Math.min(1,((e-s)*-l+(t-o)*-c+(n-u)*-d)/p));return[s-f*l,o-f*c,u-f*d]}function lo(e,t,n,a,i,r,s,o,u,l,c,d,p,f){let g=s*(e-l)+o*(t-c)+u*(n-d)-f,h=g+s*a+o*i+u*r;return g<0?+(h>=g):h>=0?1:Math.max(0,Math.min(1,g/(g-h)*p))}function Hn(e,t,n,a,i,r,s,o,u,l,c,d,p,f,g,h){let v=lo(n,a,i,r,s,o,u,l,c,d,p,f,g,h);v<e[t]&&(e[t]=v)}function En(e,t,n,a,i,r,s,o,u){return e*(i*u-r*o)-t*(a*u-r*s)+n*(a*o-i*s)}function uo(e,t,n,a,i){let{tets:r,tetDmInv:s,minJacobian:o}=a,u=Math.max(.005,o*.1),l=r.length/4;for(let c=0;c<l;c++){let d=r[c*4],p=r[c*4+1],f=r[c*4+2],g=r[c*4+3],h=t[d*3],v=t[d*3+1],m=t[d*3+2],b=t[p*3]-h,w=t[p*3+1]-v,y=t[p*3+2]-m,_=t[f*3]-h,B=t[f*3+1]-v,S=t[f*3+2]-m,C=t[g*3]-h,z=t[g*3+1]-v,F=t[g*3+2]-m,x=n[d*3],R=n[d*3+1],M=n[d*3+2],k=n[p*3]-x,D=n[p*3+1]-R,I=n[p*3+2]-M,W=n[f*3]-x,P=n[f*3+1]-R,q=n[f*3+2]-M,H=n[g*3]-x,N=n[g*3+1]-R,L=n[g*3+2]-M;if(k*k+D*D+I*I+W*W+P*P+q*q+H*H+N*N+L*L<1e-24)continue;let J=c*9,X=En(s[J],s[J+1],s[J+2],s[J+3],s[J+4],s[J+5],s[J+6],s[J+7],s[J+8]);if(!(X>0))continue;let A=En(b,w,y,_,B,S,C,z,F)*X;if(A<=u)continue;let $=(En(k,D,I,_,B,S,C,z,F)+En(b,w,y,W,P,q,C,z,F)+En(b,w,y,_,B,S,H,N,L))*X,Y=(En(k,D,I,W,P,q,C,z,F)+En(k,D,I,_,B,S,H,N,L)+En(b,w,y,W,P,q,H,N,L))*X,Z=En(k,D,I,W,P,q,H,N,L)*X,V=A>o+1e-4?o:u,T=A+$/3,K=A+2*$/3+Y/3,G=A+$+Y+Z;if(Math.min(A,T,K,G)>=V)continue;let ee=te=>((Z*te+Y)*te+$)*te+A,le=[0],oe=3*Z,ne=2*Y,re=$,E=-1,O=-1;if(Math.abs(oe)>1e-12){let te=ne*ne-4*oe*re;if(te>=0){let ie=Math.sqrt(te),de=.5/oe,U=(-ne-ie)*de,Q=(-ne+ie)*de;E=Math.min(U,Q),O=Math.max(U,Q)}}else Math.abs(ne)>1e-12&&(E=-re/ne);E>1e-6&&E<1-1e-6&&le.push(E),O>1e-6&&O<1-1e-6&&O>E+1e-6&&le.push(O),le.push(1);let j=1;for(let te=0;te+1<le.length;te++){let ie=le[te],de=le[te+1];if(ee(de)<V){let U=ie,Q=de;for(let ae=0;ae<12;ae++){let se=.5*(U+Q);ee(se)>=V?U=se:Q=se}j=Math.max(0,Math.min(1,U*i));break}}j<1&&(j<e[d]&&(e[d]=j),j<e[p]&&(e[p]=j),j<e[f]&&(e[f]=j),j<e[g]&&(e[g]=j))}}function Xa(e,t,n,a,i,r,s,o,u,l,c,d,p){let f=e.length/3,g=new Float32Array(f*3),h=new Float32Array(f);for(let y=0;y<f;y++){let _=y*3,B=t[_]-e[_],S=t[_+1]-e[_+1],C=t[_+2]-e[_+2];g[_]=B,g[_+1]=S,g[_+2]=C,!n[y]&&u&&u(y,e[_],e[_+1],e[_+2],g,_),h[y]=1}if(c&&c(e,g),r&&p?.enable){let y=p.kinDriven,_=k=>n[k]!==0||y!==void 0&&y[k]!==0,B=p.clampPinBudget&&o>0?o*.75:0,S=(k,D,I,W)=>{if(W>0){let P=k*k+D*D+I*I;if(P>W*W){let q=W/Math.sqrt(P);return[k*q,D*q,I*q]}}return[k,D,I]},C=(k,D,I)=>S(k,D,I,B),z=(k,D,I)=>S(k,D,I,o),F=new Float32Array(f*3),x=new Float32Array(f*3),R=!1,M=(k,D,I,W,P)=>{if(P<=0||_(k))return;let q=D*P,H=I*P,N=W*P,L=k*3;q>F[L]&&(F[L]=q),-q>x[L]&&(x[L]=-q),H>F[L+1]&&(F[L+1]=H),-H>x[L+1]&&(x[L+1]=-H),N>F[L+2]&&(F[L+2]=N),-N>x[L+2]&&(x[L+2]=-N),R=!0};for(let k=0;k<r.vtCount;k++){let D=r.vtPairs[k*2],I=r.vtPairs[k*2+1],W=a[I*4],P=a[I*4+1],q=a[I*4+2],H=n[D]!==0,N=n[W]!==0,L=n[P]!==0,J=n[q]!==0,X=_(D),A=_(W),$=_(P),Y=_(q);if(X&&A&&$&&Y)continue;let Z=g[D*3],V=g[D*3+1],T=g[D*3+2],K=g[W*3],G=g[W*3+1],ee=g[W*3+2],le=g[P*3],oe=g[P*3+1],ne=g[P*3+2],re=g[q*3],E=g[q*3+1],O=g[q*3+2],j=Z*Z+V*V+T*T,te=K*K+G*G+ee*ee,ie=le*le+oe*oe+ne*ne,de=re*re+E*E+O*O,U=X&&j>0,Q=A&&te>0||$&&ie>0||Y&&de>0;if(!U&&!Q)continue;let ae=e[D*3],se=e[D*3+1],fe=e[D*3+2],ge=e[W*3],ve=e[W*3+1],ce=e[W*3+2],xe=e[P*3],we=e[P*3+1],he=e[P*3+2],Ce=e[q*3],ke=e[q*3+1],Se=e[q*3+2],[me,_e,Pe]=H?C(Z,V,T):z(Z,V,T),[Fe,Ve,Ee]=N?C(K,G,ee):z(K,G,ee),[Te,ze,qe]=L?C(le,oe,ne):z(le,oe,ne),[Ze,Re,pt]=J?C(re,E,O):z(re,E,O),xt=Math.min(ae,ae+me),pe=Math.max(ae,ae+me),Me=Math.min(se,se+_e),ft=Math.max(se,se+_e),wt=Math.min(fe,fe+Pe),rt=Math.max(fe,fe+Pe),bt=Math.min(ge,xe,Ce,ge+Fe,xe+Te,Ce+Ze),zt=Math.max(ge,xe,Ce,ge+Fe,xe+Te,Ce+Ze),ue=Math.min(ve,we,ke,ve+Ve,we+ze,ke+Re),dt=Math.max(ve,we,ke,ve+Ve,we+ze,ke+Re),Et=Math.min(ce,he,Se,ce+Ee,he+qe,Se+pt),be=Math.max(ce,he,Se,ce+Ee,he+qe,Se+pt),Qe=5e-4;if(pe+Qe<bt||zt+Qe<xt||ft+Qe<ue||dt+Qe<Me||rt+Qe<Et||be+Qe<wt)continue;let ot=On(Math.max(1,Math.abs(ae),Math.abs(se),Math.abs(fe),Math.abs(ge),Math.abs(ve),Math.abs(ce),Math.abs(xe),Math.abs(we),Math.abs(he),Math.abs(Ce),Math.abs(ke),Math.abs(Se))),Ne=ar(ge,ve,ce,xe,we,he,Ce,ke,Se,ae,se,fe),Ge=Er(ae-Ne.x,se-Ne.y,fe-Ne.z,ae,se,fe,ge,ve,ce,xe,we,he,Ce,ke,Se);if(Ge.valid||(Ge.gap=0),!Ge.valid||Ge.gap<2*ot){let[nt,lt,Ft]=Vr(xe-ge,we-ve,he-ce,Ce-ge,ke-ve,Se-ce),Bt=[[nt,lt,Ft],[lt*(he-ce)-Ft*(we-ve),Ft*(xe-ge)-nt*(he-ce),nt*(we-ve)-lt*(xe-ge)],[lt*(Se-ce)-Ft*(ke-ve),Ft*(Ce-ge)-nt*(Se-ce),nt*(ke-ve)-lt*(Ce-ge)],[lt*(Se-he)-Ft*(ke-we),Ft*(Ce-xe)-nt*(Se-he),nt*(ke-we)-lt*(Ce-xe)]];for(let[Be,De,Ie]of Bt){let We=Er(Be,De,Ie,ae,se,fe,ge,ve,ce,xe,we,he,Ce,ke,Se);We.valid&&We.gap>Ge.gap&&(Ge=We)}}if(!Ge.valid||Ge.gap<=0)continue;let je=Math.max(2*ot,Math.min(Ge.gap*(1-s),2e-4)),et=Ge.nx,$e=Ge.ny,st=Ge.nz;if(U&&(!A||!$||!Y)&&et*me+$e*_e+st*Pe<0){let nt=et*(ae+me)+$e*(se+_e)+st*(fe+Pe);A||M(W,-et,-$e,-st,et*(ge+Fe)+$e*(ve+Ve)+st*(ce+Ee)-(nt-je)),$||M(P,-et,-$e,-st,et*(xe+Te)+$e*(we+ze)+st*(he+qe)-(nt-je)),Y||M(q,-et,-$e,-st,et*(Ce+Ze)+$e*(ke+Re)+st*(Se+pt)-(nt-je))}if(!X&&Q){let nt=-1/0,lt=!1;if(A&&(et*Fe+$e*Ve+st*Ee>0&&(lt=!0),nt=Math.max(nt,et*(ge+Fe)+$e*(ve+Ve)+st*(ce+Ee))),$&&(et*Te+$e*ze+st*qe>0&&(lt=!0),nt=Math.max(nt,et*(xe+Te)+$e*(we+ze)+st*(he+qe))),Y&&(et*Ze+$e*Re+st*pt>0&&(lt=!0),nt=Math.max(nt,et*(Ce+Ze)+$e*(ke+Re)+st*(Se+pt))),lt){let Ft=et*(ae+me)+$e*(se+_e)+st*(fe+Pe);M(D,et,$e,st,nt+je-Ft)}}}for(let k=0;k<r.eeCount;k++){let D=r.eePairs[k*2],I=r.eePairs[k*2+1],W=i[D*2],P=i[D*2+1],q=i[I*2],H=i[I*2+1],N=n[W]!==0,L=n[P]!==0,J=n[q]!==0,X=n[H]!==0,A=_(W),$=_(P),Y=_(q),Z=_(H);if(A&&$&&Y&&Z)continue;let V=g[W*3],T=g[W*3+1],K=g[W*3+2],G=g[P*3],ee=g[P*3+1],le=g[P*3+2],oe=g[q*3],ne=g[q*3+1],re=g[q*3+2],E=g[H*3],O=g[H*3+1],j=g[H*3+2],te=A&&V*V+T*T+K*K>0||$&&G*G+ee*ee+le*le>0,ie=Y&&oe*oe+ne*ne+re*re>0||Z&&E*E+O*O+j*j>0;if(!te&&!ie)continue;let de=e[W*3],U=e[W*3+1],Q=e[W*3+2],ae=e[P*3],se=e[P*3+1],fe=e[P*3+2],ge=e[q*3],ve=e[q*3+1],ce=e[q*3+2],xe=e[H*3],we=e[H*3+1],he=e[H*3+2],[Ce,ke,Se]=N?C(V,T,K):z(V,T,K),[me,_e,Pe]=L?C(G,ee,le):z(G,ee,le),[Fe,Ve,Ee]=J?C(oe,ne,re):z(oe,ne,re),[Te,ze,qe]=X?C(E,O,j):z(E,O,j),Ze=Math.min(de,ae,de+Ce,ae+me),Re=Math.max(de,ae,de+Ce,ae+me),pt=Math.min(U,se,U+ke,se+_e),xt=Math.max(U,se,U+ke,se+_e),pe=Math.min(Q,fe,Q+Se,fe+Pe),Me=Math.max(Q,fe,Q+Se,fe+Pe),ft=Math.min(ge,xe,ge+Fe,xe+Te),wt=Math.max(ge,xe,ge+Fe,xe+Te),rt=Math.min(ve,we,ve+Ve,we+ze),bt=Math.max(ve,we,ve+Ve,we+ze),zt=Math.min(ce,he,ce+Ee,he+qe),ue=Math.max(ce,he,ce+Ee,he+qe),dt=5e-4;if(Re+dt<ft||wt+dt<Ze||xt+dt<rt||bt+dt<pt||Me+dt<zt||ue+dt<pe)continue;let Et=On(Math.max(1,Math.abs(de),Math.abs(U),Math.abs(Q),Math.abs(ae),Math.abs(se),Math.abs(fe),Math.abs(ge),Math.abs(ve),Math.abs(ce),Math.abs(xe),Math.abs(we),Math.abs(he))),be=ae-de,Qe=se-U,ot=fe-Q,Ne=xe-ge,Ge=we-ve,je=he-ce,et=ir(de,U,Q,ae,se,fe,ge,ve,ce,xe,we,he,Dt*Dt),$e=et.sepX,st=et.sepY,nt=et.sepZ,lt=Lr($e,st,nt,de,U,Q,ae,se,fe,ge,ve,ce,xe,we,he);if(lt.valid||(lt.gap=0),!lt.valid||lt.gap<2*Et){let Ie=be*be+Qe*Qe+ot*ot,We=Ne*Ne+Ge*Ge+je*je,Oe=Vr(Ne,Ge,je,be,Qe,ot),Ue=Un(de,U,Q,ge,ve,ce,xe,we,he),Ye=Un(ae,se,fe,ge,ve,ce,xe,we,he),Xe=Un(ge,ve,ce,de,U,Q,ae,se,fe),Je=Un(xe,we,he,de,U,Q,ae,se,fe),at=Ie>Dt*Dt?($e*be+st*Qe+nt*ot)/Ie:0,yt=We>Dt*Dt?($e*Ne+st*Ge+nt*je)/We:0,jt=[Oe,[de-Ue[0],U-Ue[1],Q-Ue[2]],[ae-Ye[0],se-Ye[1],fe-Ye[2]],[Xe[0]-ge,Xe[1]-ve,Xe[2]-ce],[Je[0]-xe,Je[1]-we,Je[2]-he],Ie>Dt*Dt?[$e-at*be,st-at*Qe,nt-at*ot]:[0,0,0],We>Dt*Dt?[$e-yt*Ne,st-yt*Ge,nt-yt*je]:[0,0,0]];for(let[cn,ln,Pn]of jt){let mn=Lr(cn,ln,Pn,de,U,Q,ae,se,fe,ge,ve,ce,xe,we,he);mn.valid&&mn.gap>lt.gap&&(lt=mn)}}if(!lt.valid||lt.gap<=0)continue;let Ft=Math.max(2*Et,Math.min(lt.gap*(1-s),2e-4)),Bt=lt.nx,Be=lt.ny,De=lt.nz;if(te&&(!Y||!Z)){let Ie=1/0,We=!1;A&&(Bt*Ce+Be*ke+De*Se<0&&(We=!0),Ie=Math.min(Ie,Bt*(de+Ce)+Be*(U+ke)+De*(Q+Se))),$&&(Bt*me+Be*_e+De*Pe<0&&(We=!0),Ie=Math.min(Ie,Bt*(ae+me)+Be*(se+_e)+De*(fe+Pe))),We&&(Y||M(q,-Bt,-Be,-De,Bt*(ge+Fe)+Be*(ve+Ve)+De*(ce+Ee)-(Ie-Ft)),Z||M(H,-Bt,-Be,-De,Bt*(xe+Te)+Be*(we+ze)+De*(he+qe)-(Ie-Ft)))}if(ie&&(!A||!$)){let Ie=-1/0,We=!1;Y&&(Bt*Fe+Be*Ve+De*Ee>0&&(We=!0),Ie=Math.max(Ie,Bt*(ge+Fe)+Be*(ve+Ve)+De*(ce+Ee))),Z&&(Bt*Te+Be*ze+De*qe>0&&(We=!0),Ie=Math.max(Ie,Bt*(xe+Te)+Be*(we+ze)+De*(he+qe))),We&&(A||M(W,Bt,Be,De,Ie+Ft-(Bt*(de+Ce)+Be*(U+ke)+De*(Q+Se))),$||M(P,Bt,Be,De,Ie+Ft-(Bt*(ae+me)+Be*(se+_e)+De*(fe+Pe))))}}if(R)for(let k=0;k<f;k++){if(_(k))continue;let D=k*3,I=F[D]-x[D],W=F[D+1]-x[D+1],P=F[D+2]-x[D+2];(I!==0||W!==0||P!==0)&&(g[D]+=I,g[D+1]+=W,g[D+2]+=P,t[D]=e[D]+g[D],t[D+1]=e[D+1]+g[D+1],t[D+2]=e[D+2]+g[D+2])}}if(d&&d(e,g,h),l&&l.tets.length>0&&uo(h,e,g,l,s),r){for(let y=0;y<r.vtCount;y++){let _=r.vtPairs[y*2],B=r.vtPairs[y*2+1],S=a[B*4],C=a[B*4+1],z=a[B*4+2],F=g[_*3],x=g[_*3+1],R=g[_*3+2],M=g[S*3],k=g[S*3+1],D=g[S*3+2],I=g[C*3],W=g[C*3+1],P=g[C*3+2],q=g[z*3],H=g[z*3+1],N=g[z*3+2],L=F*F+x*x+R*R,J=M*M+k*k+D*D,X=I*I+W*W+P*P,A=q*q+H*H+N*N;if(L===0&&J===0&&X===0&&A===0)continue;let $=e[_*3],Y=e[_*3+1],Z=e[_*3+2],V=e[S*3],T=e[S*3+1],K=e[S*3+2],G=e[C*3],ee=e[C*3+1],le=e[C*3+2],oe=e[z*3],ne=e[z*3+1],re=e[z*3+2],E=Math.max(1,Math.abs($),Math.abs(Y),Math.abs(Z)),O=(Math.sqrt(L)+24*On(E))*Tr+1e-5*E,j=Math.min(V,G,oe),te=Math.min(T,ee,ne),ie=Math.min(K,le,re),de=Math.max(V,G,oe),U=Math.max(T,ee,ne),Q=Math.max(K,le,re),ae=Math.max(1,Math.abs(j),Math.abs(te),Math.abs(ie),Math.abs(de),Math.abs(U),Math.abs(Q)),se=Math.max(de-j,U-te,Q-ie),fe=O+((Math.sqrt(Math.max(J,X,A))+24*On(ae)+.01*se)*Tr+1e-5*ae);if($+fe<j||de+fe<$||Y+fe<te||U+fe<Y||Z+fe<ie||Q+fe<Z)continue;let ge=On(Math.max(1,E,Math.abs(V),Math.abs(T),Math.abs(K),Math.abs(G),Math.abs(ee),Math.abs(le),Math.abs(oe),Math.abs(ne),Math.abs(re))),ve=ar(V,T,K,G,ee,le,oe,ne,re,$,Y,Z),ce=Er($-ve.x,Y-ve.y,Z-ve.z,$,Y,Z,V,T,K,G,ee,le,oe,ne,re);if(ce.valid||(ce.gap=0),!ce.valid||ce.gap<2*ge){let[me,_e,Pe]=Vr(G-V,ee-T,le-K,oe-V,ne-T,re-K),Fe=[[me,_e,Pe],[_e*(le-K)-Pe*(ee-T),Pe*(G-V)-me*(le-K),me*(ee-T)-_e*(G-V)],[_e*(re-K)-Pe*(ne-T),Pe*(oe-V)-me*(re-K),me*(ne-T)-_e*(oe-V)],[_e*(re-le)-Pe*(ne-ee),Pe*(oe-G)-me*(re-le),me*(ne-ee)-_e*(oe-G)]];for(let[Ve,Ee,Te]of Fe){let ze=Er(Ve,Ee,Te,$,Y,Z,V,T,K,G,ee,le,oe,ne,re);ze.valid&&ze.gap>ce.gap&&(ce=ze)}}if(!ce.valid||ce.gap<=0)continue;let xe=Math.max(-(ce.nx*F+ce.ny*x+ce.nz*R),0),we=Math.max(0,ce.nx*M+ce.ny*k+ce.nz*D,ce.nx*I+ce.ny*W+ce.nz*P,ce.nx*q+ce.ny*H+ce.nz*N),he=.5;if(ce.gap>=2*ge){let me=xe+we;me>0&&(he=we/me);let _e=Math.max(.05,ge/ce.gap);he=Math.max(_e,Math.min(1-_e,he))}let Ce=ce.sx+he*ce.gap*ce.nx,ke=ce.sy+he*ce.gap*ce.ny,Se=ce.sz+he*ce.gap*ce.nz;Hn(h,_,$,Y,Z,F,x,R,ce.nx,ce.ny,ce.nz,Ce,ke,Se,s,ge),Hn(h,S,V,T,K,M,k,D,-ce.nx,-ce.ny,-ce.nz,Ce,ke,Se,s,ge),Hn(h,C,G,ee,le,I,W,P,-ce.nx,-ce.ny,-ce.nz,Ce,ke,Se,s,ge),Hn(h,z,oe,ne,re,q,H,N,-ce.nx,-ce.ny,-ce.nz,Ce,ke,Se,s,ge)}for(let y=0;y<r.eeCount;y++){let _=r.eePairs[y*2],B=r.eePairs[y*2+1],S=i[_*2],C=i[_*2+1],z=i[B*2],F=i[B*2+1],x=g[S*3],R=g[S*3+1],M=g[S*3+2],k=g[C*3],D=g[C*3+1],I=g[C*3+2],W=g[z*3],P=g[z*3+1],q=g[z*3+2],H=g[F*3],N=g[F*3+1],L=g[F*3+2],J=x*x+R*R+M*M,X=k*k+D*D+I*I,A=W*W+P*P+q*q,$=H*H+N*N+L*L;if(J===0&&X===0&&A===0&&$===0)continue;let Y=e[S*3],Z=e[S*3+1],V=e[S*3+2],T=e[C*3],K=e[C*3+1],G=e[C*3+2],ee=e[z*3],le=e[z*3+1],oe=e[z*3+2],ne=e[F*3],re=e[F*3+1],E=e[F*3+2],O=Math.min(Y,T),j=Math.min(Z,K),te=Math.min(V,G),ie=Math.max(Y,T),de=Math.max(Z,K),U=Math.max(V,G),Q=Math.max(1,Math.abs(O),Math.abs(j),Math.abs(te),Math.abs(ie),Math.abs(de),Math.abs(U)),ae=Math.max(ie-O,de-j,U-te),se=(Math.sqrt(Math.max(J,X))+24*On(Q)+.01*ae)*Tr+1e-5*Q,fe=Math.min(ee,ne),ge=Math.min(le,re),ve=Math.min(oe,E),ce=Math.max(ee,ne),xe=Math.max(le,re),we=Math.max(oe,E),he=Math.max(1,Math.abs(fe),Math.abs(ge),Math.abs(ve),Math.abs(ce),Math.abs(xe),Math.abs(we)),Ce=Math.max(ce-fe,xe-ge,we-ve),ke=se+((Math.sqrt(Math.max(A,$))+24*On(he)+.01*Ce)*Tr+1e-5*he);if(ie+ke<fe||ce+ke<O||de+ke<ge||xe+ke<j||U+ke<ve||we+ke<te)continue;let Se=On(Math.max(Q,he)),me=T-Y,_e=K-Z,Pe=G-V,Fe=ne-ee,Ve=re-le,Ee=E-oe,Te=ir(Y,Z,V,T,K,G,ee,le,oe,ne,re,E,Dt*Dt),ze=Te.sepX,qe=Te.sepY,Ze=Te.sepZ,Re=Lr(ze,qe,Ze,Y,Z,V,T,K,G,ee,le,oe,ne,re,E);if(Re.valid||(Re.gap=0),!Re.valid||Re.gap<2*Se){let rt=me*me+_e*_e+Pe*Pe,bt=Fe*Fe+Ve*Ve+Ee*Ee,zt=Vr(Fe,Ve,Ee,me,_e,Pe),ue=Un(Y,Z,V,ee,le,oe,ne,re,E),dt=Un(T,K,G,ee,le,oe,ne,re,E),Et=Un(ee,le,oe,Y,Z,V,T,K,G),be=Un(ne,re,E,Y,Z,V,T,K,G),Qe=rt>Dt*Dt?(ze*me+qe*_e+Ze*Pe)/rt:0,ot=bt>Dt*Dt?(ze*Fe+qe*Ve+Ze*Ee)/bt:0,Ne=[zt,[Y-ue[0],Z-ue[1],V-ue[2]],[T-dt[0],K-dt[1],G-dt[2]],[Et[0]-ee,Et[1]-le,Et[2]-oe],[be[0]-ne,be[1]-re,be[2]-E],rt>Dt*Dt?[ze-Qe*me,qe-Qe*_e,Ze-Qe*Pe]:[0,0,0],bt>Dt*Dt?[ze-ot*Fe,qe-ot*Ve,Ze-ot*Ee]:[0,0,0]];for(let[Ge,je,et]of Ne){let $e=Lr(Ge,je,et,Y,Z,V,T,K,G,ee,le,oe,ne,re,E);$e.valid&&$e.gap>Re.gap&&(Re=$e)}}if(!Re.valid||Re.gap<=0)continue;let pt=Math.max(0,-(Re.nx*x+Re.ny*R+Re.nz*M),-(Re.nx*k+Re.ny*D+Re.nz*I)),xt=Math.max(0,Re.nx*W+Re.ny*P+Re.nz*q,Re.nx*H+Re.ny*N+Re.nz*L),pe=.5;if(Re.gap>=2*Se){let rt=pt+xt;rt>0&&(pe=xt/rt);let bt=Math.max(.05,Se/Re.gap);pe=Math.max(bt,Math.min(1-bt,pe))}let Me=Re.sx+pe*Re.gap*Re.nx,ft=Re.sy+pe*Re.gap*Re.ny,wt=Re.sz+pe*Re.gap*Re.nz;Hn(h,S,Y,Z,V,x,R,M,Re.nx,Re.ny,Re.nz,Me,ft,wt,s,Se),Hn(h,C,T,K,G,k,D,I,Re.nx,Re.ny,Re.nz,Me,ft,wt,s,Se),Hn(h,z,ee,le,oe,W,P,q,-Re.nx,-Re.ny,-Re.nz,Me,ft,wt,s,Se),Hn(h,F,ne,re,E,H,N,L,-Re.nx,-Re.ny,-Re.nz,Me,ft,wt,s,Se)}}let v=o*(1-1e-6),m=!1,b=r?.refPos??null,w=!!p?.clampPinBudget;for(let y=0;y<f;y++){let _=y*3,B=e[_],S=e[_+1],C=e[_+2],z=n[y]?1:h[y],F=g[_]*z,x=g[_+1]*z,R=g[_+2]*z,M=1,k=n[y]?o*.75:o;if(b&&(!n[y]||w)&&k>0){let P=B-b[_],q=S-b[_+1],H=C-b[_+2],N=F*F+x*x+R*R,L=P+F,J=q+x,X=H+R;if(Math.hypot(L,J,X)>k&&N>0){let A=2*(P*F+q*x+H*R),$=P*P+q*q+H*H-k*k,Y=Math.sqrt(Math.max(A*A-4*N*$,0)),Z=A>=0?-2*$/Math.max(A+Y,1e-30):(-A+Y)/Math.max(2*N,1e-30);M=Math.max(0,Math.min(1,Z))}}let D=B+F*M,I=S+x*M,W=C+R*M;e[_]=D,e[_+1]=I,e[_+2]=W,b&&o>0&&(M<1||Math.hypot(D-b[_],I-b[_+1],W-b[_+2])>=v)&&(m=!0)}return m}function In(e){return[-e[0],-e[1],-e[2],e[3]]}function Ot(e,t,n,a){let i=e[0],r=e[1],s=e[2],o=e[3],u=2*(r*a-s*n),l=2*(s*t-i*a),c=2*(i*n-r*t);return[t+o*u+(r*c-s*l),n+o*l+(s*u-i*c),a+o*c+(i*l-r*u)]}function wr(e,t,n,a,i,r,s,o,u,l,c,d){let p=a-e,f=i-t,g=r-n,h=s-e,v=o-t,m=u-n,b=f*m-g*v,w=g*h-p*m,y=p*v-f*h,_=b*b+w*w+y*y;if(_>1e-14){let k=l-e,D=c-t,I=d-n,W=D*m-I*v,P=I*h-k*m,q=k*v-D*h,H=(W*b+P*w+q*y)/_,N=f*I-g*D,L=g*k-p*I,J=p*D-f*k,X=(N*b+L*w+J*y)/_,A=1-H-X;if(A>=0&&H>=0&&X>=0)return{px:e+H*p+X*h,py:t+H*f+X*v,pz:n+H*g+X*m,bu:A,bv:H,bw:X}}let B=e,S=t,C=n,z=1,F=0,x=0,R=(l-e)**2+(c-t)**2+(d-n)**2,M=(k,D,I,W,P,q,H)=>{let N=W*W+P*P+q*q;if(N>1e-14){let L=Math.max(0,Math.min(1,((l-k)*W+(c-D)*P+(d-I)*q)/N)),J=k+L*W,X=D+L*P,A=I+L*q,$=(l-J)**2+(c-X)**2+(d-A)**2;$<R&&(R=$,B=J,S=X,C=A,H===0?(z=1-L,F=L,x=0):H===1?(z=0,F=1-L,x=L):(z=L,F=0,x=1-L))}};return M(e,t,n,p,f,g,0),M(a,i,r,s-a,o-i,u-r,1),M(s,o,u,e-s,t-o,n-u,2),{px:B,py:S,pz:C,bu:z,bv:F,bw:x}}function co(e,t,n,a,i,r,s,o,u,l,c,d){let p=a-e,f=i-t,g=r-n,h=l-s,v=c-o,m=d-u,b=e-s,w=t-o,y=n-u,_=p*p+f*f+g*g,B=h*h+v*v+m*m,S=h*b+v*w+m*y,C=0,z=0;if(_<=1e-12&&B<=1e-12)return[0,0];if(_<=1e-12)z=Math.max(0,Math.min(1,S/B));else{let F=p*b+f*w+g*y;if(B<=1e-12)C=Math.max(0,Math.min(1,-F/_));else{let x=p*h+f*v+g*m,R=f*m-g*v,M=g*h-p*m,k=p*v-f*h,D=R*R+M*M+k*k;if(D>1e-8*_*B){let I=v*y-m*w,W=m*b-h*y,P=h*w-v*b;C=Math.max(0,Math.min(1,(R*I+M*W+k*P)/D)),z=(x*C+S)/B,z<0?(z=0,C=Math.max(0,Math.min(1,-F/_))):z>1&&(z=1,C=Math.max(0,Math.min(1,(x-F)/_)))}else C=.5*(Math.max(0,Math.min(1,-F/_))+Math.max(0,Math.min(1,(x-F)/_))),z=Math.max(0,Math.min(1,(x*C+S)/B))}}return[C,z]}function ha(e,t,n,a,i,r,s,o,u,l,c,d,p,f,g){let h=a-e,v=i-t,m=r-n,b=s-e,w=o-t,y=u-n,_=v*y-m*w,B=m*b-h*y,S=h*w-v*b,C=_*_+B*B+S*S,z=p-l,F=f-c,x=g-d;if(C>1e-14){let T=_*z+B*F+S*x;if(Math.abs(T)>1e-10){let K=(_*(e-l)+B*(t-c)+S*(n-d))/T;if(K>=0&&K<=1){let G=l+K*z,ee=c+K*F,le=d+K*x,oe=G-e,ne=ee-t,re=le-n,E=((ne*y-re*w)*_+(re*b-oe*y)*B+(oe*w-ne*b)*S)/C,O=((v*re-m*ne)*_+(m*oe-h*re)*B+(h*ne-v*oe)*S)/C,j=1-E-O;if(j>=0&&E>=0&&O>=0)return{bu:j,bv:E,bw:O,tpx:G,tpy:ee,tpz:le,spx:G,spy:ee,spz:le,segT:K,distSq:0}}}}let R=[],M=wr(e,t,n,a,i,r,s,o,u,l,c,d);R.push({bu:M.bu,bv:M.bv,bw:M.bw,tpx:M.px,tpy:M.py,tpz:M.pz,spx:l,spy:c,spz:d,segT:0,distSq:(M.px-l)**2+(M.py-c)**2+(M.pz-d)**2});let k=wr(e,t,n,a,i,r,s,o,u,p,f,g);R.push({bu:k.bu,bv:k.bv,bw:k.bw,tpx:k.px,tpy:k.py,tpz:k.pz,spx:p,spy:f,spz:g,segT:1,distSq:(k.px-p)**2+(k.py-f)**2+(k.pz-g)**2});let D=(T,K,G,ee,le,oe,ne)=>{let[re,E]=co(T,K,G,ee,le,oe,l,c,d,p,f,g),O=T+re*(ee-T),j=K+re*(le-K),te=G+re*(oe-G),ie=l+E*z,de=c+E*F,U=d+E*x;R.push({bu:ne===0?1-re:ne===1?0:re,bv:ne===0?re:ne===1?1-re:0,bw:ne===0?0:ne===1?re:1-re,tpx:O,tpy:j,tpz:te,spx:ie,spy:de,spz:U,segT:E,distSq:(O-ie)**2+(j-de)**2+(te-U)**2})};D(e,t,n,a,i,r,0),D(a,i,r,s,o,u,1),D(s,o,u,e,t,n,2);let I=R[0].distSq;for(let T=1;T<5;T++)R[T].distSq<I&&(I=R[T].distSq);let W=1e-4*Math.max(I,1e-4),P=0,q=0,H=0,N=0,L=0,J=0,X=0,A=0,$=0,Y=0,Z=0;for(let T=0;T<5;T++){let K=R[T].distSq-I;if(K<W){let G=1-K/W;P+=G,q+=G*R[T].bu,H+=G*R[T].bv,N+=G*R[T].bw,L+=G*R[T].tpx,J+=G*R[T].tpy,X+=G*R[T].tpz,A+=G*R[T].spx,$+=G*R[T].spy,Y+=G*R[T].spz,Z+=G*R[T].segT}}let V=1/Math.max(P,1e-12);return q*=V,H*=V,N*=V,L*=V,J*=V,X*=V,A*=V,$*=V,Y*=V,Z*=V,{bu:q,bv:H,bw:N,tpx:L,tpy:J,tpz:X,spx:A,spy:$,spz:Y,segT:Z,distSq:(L-A)**2+(J-$)**2+(X-Y)**2}}function hn(e,t,n,a){if(e.type==="plane"){let M=e.p0[0],k=e.p0[1],D=e.p0[2],I=t*M+n*k+a*D-e.p1[0],W=e.p1[0]-e.prevP1[0];return{gap:I,nx:M,ny:k,nz:D,dispX:M*W,dispY:k*W,dispZ:D*W}}if(e.type==="sphere"){let M=t-e.p0[0],k=n-e.p0[1],D=a-e.p0[2],I=Math.hypot(M,k,D),W=I>1e-7?M/I:0,P=I>1e-7?k/I:1,q=I>1e-7?D/I:0,H=I-e.radius,[N,L,J]=Ot(In(e.quat),W*e.radius,P*e.radius,q*e.radius),[X,A,$]=Ot(e.prevQuat,N,L,J);return{gap:H,nx:W,ny:P,nz:q,dispX:e.p0[0]+W*e.radius-(e.prevP0[0]+X),dispY:e.p0[1]+P*e.radius-(e.prevP0[1]+A),dispZ:e.p0[2]+q*e.radius-(e.prevP0[2]+$)}}if(e.type==="capsule"){let M=e.p1[0]-e.p0[0],k=e.p1[1]-e.p0[1],D=e.p1[2]-e.p0[2],I=M*M+k*k+D*D,W=0;I>1e-12&&(W=Math.max(0,Math.min(1,((t-e.p0[0])*M+(n-e.p0[1])*k+(a-e.p0[2])*D)/I)));let P=e.p0[0]+W*M,q=e.p0[1]+W*k,H=e.p0[2]+W*D,N=e.prevP0[0]+W*(e.prevP1[0]-e.prevP0[0]),L=e.prevP0[1]+W*(e.prevP1[1]-e.prevP0[1]),J=e.prevP0[2]+W*(e.prevP1[2]-e.prevP0[2]),X=t-P,A=n-q,$=a-H,Y=Math.hypot(X,A,$),Z=Y>1e-7?X/Y:0,V=Y>1e-7?A/Y:1,T=Y>1e-7?$/Y:0,K=e.radius,[G,ee,le]=Ot(In(e.quat),Z*K,V*K,T*K),[oe,ne,re]=Ot(e.prevQuat,G,ee,le);return{gap:Y-K,nx:Z,ny:V,nz:T,dispX:P+Z*K-(N+oe),dispY:q+V*K-(L+ne),dispZ:H+T*K-(J+re)}}if(e.type==="cylinder"){let[M,k,D]=Ot(In(e.quat),t-e.p0[0],n-e.p0[1],a-e.p0[2]),I=e.radius,W=e.p1[0],P=Math.hypot(M,D),q=P-I,H=Math.abs(k)-W,N=P>1e-7?M/P:1,L=P>1e-7?D/P:0,J=k<0?-1:1,X,A=0,$=0,Y=0,Z=0,V=0,T=0;if(q>0||H>0){let j=Math.max(q,0),te=Math.max(H,0);X=Math.hypot(j,te);let ie=X>1e-7?1/X:0;A=N*j*ie,$=J*te*ie,Y=L*j*ie;let de=Math.min(P,I);Z=N*de,V=Math.max(-W,Math.min(W,k)),T=L*de}else q>=H?(X=q,A=N,$=0,Y=L,Z=N*I,V=k,T=L*I):(X=H,A=0,$=J,Y=0,Z=M,V=J*W,T=D);let[K,G,ee]=Ot(e.quat,A,$,Y),[le,oe,ne]=Ot(e.quat,Z,V,T),[re,E,O]=Ot(e.prevQuat,Z,V,T);return{gap:X,nx:K,ny:G,nz:ee,dispX:e.p0[0]+le-(e.prevP0[0]+re),dispY:e.p0[1]+oe-(e.prevP0[1]+E),dispZ:e.p0[2]+ne-(e.prevP0[2]+O)}}let[i,r,s]=Ot(In(e.quat),t-e.p0[0],n-e.p0[1],a-e.p0[2]),o=e.p1[0],u=e.p1[1],l=e.p1[2],c=Math.abs(i)-o,d=Math.abs(r)-u,p=Math.abs(s)-l,f,g=0,h=0,v=0,m=Math.max(-o,Math.min(o,i)),b=Math.max(-u,Math.min(u,r)),w=Math.max(-l,Math.min(l,s));if(c>0||d>0||p>0){let M=Math.max(c,0),k=Math.max(d,0),D=Math.max(p,0);f=Math.hypot(M,k,D);let I=f>1e-7?1/f:0;g=(i<0?-M:M)*I,h=(r<0?-k:k)*I,v=(s<0?-D:D)*I}else c>=d&&c>=p?(f=c,g=i<0?-1:1,m=i<0?-o:o):d>=p?(f=d,h=r<0?-1:1,b=r<0?-u:u):(f=p,v=s<0?-1:1,w=s<0?-l:l);let[y,_,B]=Ot(e.quat,g,h,v),[S,C,z]=Ot(e.quat,m,b,w),[F,x,R]=Ot(e.prevQuat,m,b,w);return{gap:f,nx:y,ny:_,nz:B,dispX:e.p0[0]+S-(e.prevP0[0]+F),dispY:e.p0[1]+C-(e.prevP0[1]+x),dispZ:e.p0[2]+z-(e.prevP0[2]+R)}}function nr(e){return e.p0[0]!==e.prevP0[0]||e.p0[1]!==e.prevP0[1]||e.p0[2]!==e.prevP0[2]||e.p1[0]!==e.prevP1[0]||e.p1[1]!==e.prevP1[1]||e.p1[2]!==e.prevP1[2]||e.quat[0]!==e.prevQuat[0]||e.quat[1]!==e.prevQuat[1]||e.quat[2]!==e.prevQuat[2]||e.quat[3]!==e.prevQuat[3]}function di(e,t,n,a,i,r,s,o,u){let l=e*a+t*i+n*r;if(l>.999999)return[s,o,u];if(l<-.999999){let h=Math.abs(e)>.9?0:1,v=+(Math.abs(e)>.9),m=t*0-n*v,b=n*h-e*0,w=e*v-t*h,y=1/(Math.hypot(m,b,w)||1),_=m*y,B=b*y,S=w*y,C=s*_+o*B+u*S;return[2*C*_-s,2*C*B-o,2*C*S-u]}let c=t*r-n*i,d=n*a-e*r,p=e*i-t*a,f=1+l,g=1/Math.hypot(c,d,p,f);return Ot([c*g,d*g,p*g,f*g],s,o,u)}function Ja(e,t,n,a,i,r,s,o){let u=t+i,l=n+r,c=a+s;if(e.type==="plane"){let Y=t*e.prevP0[0]+n*e.prevP0[1]+a*e.prevP0[2]-e.prevP1[0],Z=e.p0[0],V=e.p0[1],T=e.p0[2],K=u*Z+l*V+c*T-e.p1[0];return{hit:Y>o&&K<o,gapPrev:Y,nx:Z,ny:V,nz:T,sx:Z*e.p1[0],sy:V*e.p1[0],sz:T*e.p1[0]}}if(e.type==="sphere"){let Y=t-e.prevP0[0],Z=n-e.prevP0[1],V=a-e.prevP0[2],T=Math.hypot(Y,Z,V),K=e.radius,G=T-K;if(G<=-.5*K)return{hit:!1,gapPrev:G,nx:0,ny:1,nz:0,sx:0,sy:0,sz:0};let ee=i-(e.p0[0]-e.prevP0[0]),le=r-(e.p0[1]-e.prevP0[1]),oe=s-(e.p0[2]-e.prevP0[2]),ne=ee*ee+le*le+oe*oe,re=ne>1e-12?Math.max(0,Math.min(1,-(Y*ee+Z*le+V*oe)/ne)):0,E=Y+re*ee,O=Z+re*le,j=V+re*oe,te=K+o,ie=u-e.p0[0],de=l-e.p0[1],U=c-e.p0[2],Q=T>1e-7?Y/T:0,ae=T>1e-7?Z/T:1,se=T>1e-7?V/T:0,fe=e.p0[0]+Q*K,ge=e.p0[1]+ae*K,ve=e.p0[2]+se*K,ce=!1;if(G>o){let xe=ie*ie+de*de+U*U<te*te,we=E*E+O*O+j*j<te*te&&Q*ie+ae*de+se*U<0;ce=xe||we}else ce=Q*(u-fe)+ae*(l-ge)+se*(c-ve)-o<G-1e-4;return ce?{hit:!0,gapPrev:G,nx:Q,ny:ae,nz:se,sx:fe,sy:ge,sz:ve}:{hit:!1,gapPrev:G,nx:0,ny:1,nz:0,sx:0,sy:0,sz:0}}if(e.type==="capsule"){let Y=e.prevP1[0]-e.prevP0[0],Z=e.prevP1[1]-e.prevP0[1],V=e.prevP1[2]-e.prevP0[2],T=Y*Y+Z*Z+V*V,K=T>1e-12?Math.max(0,Math.min(1,((t-e.prevP0[0])*Y+(n-e.prevP0[1])*Z+(a-e.prevP0[2])*V)/T)):0,G=e.prevP0[0]+K*Y,ee=e.prevP0[1]+K*Z,le=e.prevP0[2]+K*V,oe=t-G,ne=n-ee,re=a-le,E=Math.hypot(oe,ne,re),O=e.radius,j=E-O;if(j<=-.5*O)return{hit:!1,gapPrev:j,nx:0,ny:1,nz:0,sx:0,sy:0,sz:0};let te=e.p1[0]-e.p0[0],ie=e.p1[1]-e.p0[1],de=e.p1[2]-e.p0[2],U=e.p0[0]+K*te,Q=e.p0[1]+K*ie,ae=e.p0[2]+K*de,se=i-(U-G),fe=r-(Q-ee),ge=s-(ae-le),ve=se*se+fe*fe+ge*ge,ce=ve>1e-12?Math.max(0,Math.min(1,-(oe*se+ne*fe+re*ge)/ve)):0,xe=oe+ce*se,we=ne+ce*fe,he=re+ce*ge,Ce=O+o,ke=te*te+ie*ie+de*de,Se=ke>1e-12?Math.max(0,Math.min(1,((u-e.p0[0])*te+(l-e.p0[1])*ie+(c-e.p0[2])*de)/ke)):0,me=e.p0[0]+Se*te,_e=e.p0[1]+Se*ie,Pe=e.p0[2]+Se*de,Fe=u-me,Ve=l-_e,Ee=c-Pe,Te=E>1e-7?oe/E:0,ze=E>1e-7?ne/E:1,qe=E>1e-7?re/E:0;if(T>1e-12&&ke>1e-12){let wt=1/Math.sqrt(T),rt=1/Math.sqrt(ke);[Te,ze,qe]=di(Y*wt,Z*wt,V*wt,te*rt,ie*rt,de*rt,Te,ze,qe)}let Ze=U,Re=Q,pt=ae;if(ke>1e-12&&Se>1e-4&&Se<.9999){let wt=1/Math.sqrt(ke),rt=te*wt,bt=ie*wt,zt=de*wt,ue=Te*rt+ze*bt+qe*zt,dt=Te-ue*rt,Et=ze-ue*bt,be=qe-ue*zt,Qe=Math.hypot(dt,Et,be);Qe>.001&&(Te=dt/Qe,ze=Et/Qe,qe=be/Qe,Ze=me,Re=_e,pt=Pe)}let xt=Ze+Te*O,pe=Re+ze*O,Me=pt+qe*O,ft=!1;if(j>o){let wt=Fe*Fe+Ve*Ve+Ee*Ee<Ce*Ce,rt=xe*xe+we*we+he*he<Ce*Ce&&Te*(u-Ze)+ze*(l-Re)+qe*(c-pt)<0;ft=wt||rt}else ft=Te*(u-xt)+ze*(l-pe)+qe*(c-Me)-o<j-1e-4;return ft?{hit:!0,gapPrev:j,nx:Te,ny:ze,nz:qe,sx:xt,sy:pe,sz:Me}:{hit:!1,gapPrev:j,nx:0,ny:1,nz:0,sx:0,sy:0,sz:0}}if(e.type==="cylinder"){let[Y,Z,V]=Ot(In(e.prevQuat),t-e.prevP0[0],n-e.prevP0[1],a-e.prevP0[2]),T=e.radius,K=e.prevP1[0],G=(Se,me,_e)=>{let Pe=Math.hypot(Se,_e)-T,Fe=Math.abs(me)-K;return Pe>0||Fe>0?Math.hypot(Math.max(Pe,0),Math.max(Fe,0)):Math.max(Pe,Fe)},ee=Math.hypot(Y,V),le=ee-T,oe=Math.abs(Z)-K,ne=ee>1e-7?Y/ee:1,re=ee>1e-7?V/ee:0,E=Z<0?-1:1,O,j=0,te=0,ie=0,de=0,U=0,Q=0;if(le>0||oe>0){let Se=Math.max(le,0),me=Math.max(oe,0);O=Math.hypot(Se,me);let _e=O>1e-7?1/O:0;j=ne*Se*_e,te=E*me*_e,ie=re*Se*_e;let Pe=Math.min(ee,T);de=ne*Pe,U=Math.max(-K,Math.min(K,Z)),Q=re*Pe}else return{hit:!1,gapPrev:Math.max(le,oe),nx:0,ny:1,nz:0,sx:0,sy:0,sz:0};if(O<=o)return{hit:!1,gapPrev:O,nx:0,ny:1,nz:0,sx:0,sy:0,sz:0};let[ae,se,fe]=Ot(In(e.quat),u-e.p0[0],l-e.p0[1],c-e.p0[2]),ge=G(ae,se,fe)<o,ve=G(.75*Y+.25*ae,.75*Z+.25*se,.75*V+.25*fe)<o||G(.5*(Y+ae),.5*(Z+se),.5*(V+fe))<o||G(.25*Y+.75*ae,.25*Z+.75*se,.25*V+.75*fe)<o;if(!(ge||ve&&j*ae+te*se+ie*fe<0))return{hit:!1,gapPrev:O,nx:0,ny:1,nz:0,sx:0,sy:0,sz:0};let[ce,xe,we]=Ot(e.quat,j,te,ie),[he,Ce,ke]=Ot(e.quat,de,U,Q);return{hit:!0,gapPrev:O,nx:ce,ny:xe,nz:we,sx:e.p0[0]+he,sy:e.p0[1]+Ce,sz:e.p0[2]+ke}}let[d,p,f]=Ot(In(e.prevQuat),t-e.prevP0[0],n-e.prevP0[1],a-e.prevP0[2]),g=e.prevP1[0],h=e.prevP1[1],v=e.prevP1[2],m=(Y,Z,V)=>{let T=Math.abs(Y)-g,K=Math.abs(Z)-h,G=Math.abs(V)-v;return T>0||K>0||G>0?Math.hypot(Math.max(T,0),Math.max(K,0),Math.max(G,0)):Math.max(T,K,G)},b=Math.abs(d)-g,w=Math.abs(p)-h,y=Math.abs(f)-v;if(!(b>0||w>0||y>0))return{hit:!1,gapPrev:Math.max(b,w,y),nx:0,ny:1,nz:0,sx:0,sy:0,sz:0};let _=Math.max(b,0),B=Math.max(w,0),S=Math.max(y,0),C=Math.hypot(_,B,S);if(C<=o)return{hit:!1,gapPrev:C,nx:0,ny:1,nz:0,sx:0,sy:0,sz:0};let z=C>1e-7?1/C:0,F=(d<0?-_:_)*z,x=(p<0?-B:B)*z,R=(f<0?-S:S)*z,[M,k,D]=Ot(In(e.quat),u-e.p0[0],l-e.p0[1],c-e.p0[2]),I=m(M,k,D)<o,W=m(.75*d+.25*M,.75*p+.25*k,.75*f+.25*D)<o||m(.5*(d+M),.5*(p+k),.5*(f+D))<o||m(.25*d+.75*M,.25*p+.75*k,.25*f+.75*D)<o;if(!(I||W&&F*M+x*k+R*D<0))return{hit:!1,gapPrev:C,nx:0,ny:1,nz:0,sx:0,sy:0,sz:0};let P=Math.max(-g,Math.min(g,d)),q=Math.max(-h,Math.min(h,p)),H=Math.max(-v,Math.min(v,f)),[N,L,J]=Ot(e.quat,F,x,R),[X,A,$]=Ot(e.quat,P,q,H);return{hit:!0,gapPrev:C,nx:N,ny:L,nz:J,sx:e.p0[0]+X,sy:e.p0[1]+A,sz:e.p0[2]+$}}function pi(e,t,n,a){let i=a!=null&&a.scene.numBodies>0;if(!e||e.numVertices===0){if(i){let K=n.dt,[G,ee,le]=n.gravity,oe=a.scene,ne=a.planes??(e?e.colliders:[]);ii(oe,[G,ee,le],K,n.initialization),oe.activeContacts=oe.rigidContactEnabled?Ka(oe,ne,oe.contactDetectionMargin):[];for(let re=0;re<a.iterations;re++)si(oe,ne,K,n.frictionEps),oi(oe,a.weights,re===0);li(oe,[G,ee,le],K)}return{gradRms:new Float32Array,logScale:new Float32Array}}let r=e.numVertices,s=n.dt,o=1/(s*s),[u,l,c]=n.gravity,d=Math.hypot(u,l,c),p=d>0?u/d:0,f=d>0?l/d:-1,g=d>0?c/d:0,h=n.frictionEps*s;i&&(ii(a.scene,[u,l,c],s,n.initialization),a.scene.activeContacts=a.scene.rigidContactEnabled?Ka(a.scene,e.colliders,a.scene.contactDetectionMargin):[]);let v=!!n.dat,m=n.datGamma??.85,b=n.queryRadius??.01,w=n.clothContactRadius??.002,y=n.clothContactStiffness??1e3,_=n.edgeEps??1e-5,B=(n.refreshMode??"dat-exact")==="dat-exact",S=!!n.selfContact&&e.surfFaces!==void 0&&e.surfEdges!==void 0&&e.surfVertMask!==void 0&&e.vertBodyIds!==void 0&&e.vertAllowSelf!==void 0&&e.vtExcluded!==void 0&&e.eeExcluded!==void 0&&(e.surfFaces.length>0||e.surfEdges.length>0),C=S&&B?.5*m*b:0,z=n.tetInversionGuard&&e.tets.length>0?{tets:e.tets,tetDmInv:e.tetDmInv,minJacobian:n.tetMinJacobian??.05}:null,F=K=>{S&&(e.contactSnapshot=so(K,r,e.surfVertMask,e.vertBodyIds,e.vertAllowSelf,e.surfFaces,e.surfEdges,e.vtExcluded,e.eeExcluded,b,_,e.disabled,e.inactive,e.vertCollisionFilter))},x=(K,G)=>{let ee=e.vertCollisionFilter?e.vertCollisionFilter[K]:4294967295,le=ee&65535,oe=ee>>>16,ne=(G.collisionGroup??65535)&65535;return!!(le&(G.collisionMask??65535)&65535)&&(ne&oe)!==0},R=new Float32Array(r*3),M=new Uint8Array(r),k=K=>(G,ee,le,oe,ne,re)=>{if(e.colliders.length===0)return;let E=1e-5,O=ne[re],j=ne[re+1],te=ne[re+2];if(K){let ie=0,de=0,U=0,Q=0,ae=0,se=0,fe=0,ge=0;for(let Se=0;Se<e.colliders.length;Se++){let me=e.colliders[Se];if(!me.enabled||!x(G,me)||!nr(me))continue;let _e=Ja(me,ee,le,oe,O,j,te,E);if(_e.hit){let Pe=hn(me,ee,le,oe).gap,Fe=_e.gapPrev-E,Ve=Pe>E?Math.max(E,Fe*(1-m)):E,Ee=_e.nx*(ee+O-_e.sx)+_e.ny*(le+j-_e.sy)+_e.nz*(oe+te-_e.sz)-E;if(Ee<Ve){let Te=Ve-Ee;ie+=Te*Te*_e.nx,de+=Te*Te*_e.ny,U+=Te*Te*_e.nz;let ze=me.type==="capsule"?.5*(me.p0[0]+me.p1[0]-(me.prevP0[0]+me.prevP1[0])):me.p0[0]-me.prevP0[0],qe=me.type==="capsule"?.5*(me.p0[1]+me.p1[1]-(me.prevP0[1]+me.prevP1[1])):me.p0[1]-me.prevP0[1],Ze=me.type==="capsule"?.5*(me.p0[2]+me.p1[2]-(me.prevP0[2]+me.prevP1[2])):me.p0[2]-me.prevP0[2];se+=Te*ze,fe+=Te*qe,ge+=Te*Ze,Q+=Te,ae++}}}let ve=0,ce=0,xe=0,we=0,he=0,Ce=0,ke=0;if(Q>0){let Se=Q;if(ae>=2){let _e=Math.hypot(ie,de,U);if(_e>1e-8){let Pe=ie/_e,Fe=de/_e,Ve=U/_e,Ee=0;for(let Te=0;Te<e.colliders.length;Te++){let ze=e.colliders[Te];if(!ze.enabled||!x(G,ze)||!nr(ze))continue;let qe=Ja(ze,ee,le,oe,O,j,te,E);if(qe.hit){let Ze=hn(ze,ee,le,oe).gap,Re=qe.gapPrev-E,pt=Ze>E?Math.max(E,Re*(1-m)):E,xt=qe.nx*(ee+O-qe.sx)+qe.ny*(le+j-qe.sy)+qe.nz*(oe+te-qe.sz)-E;if(xt<pt){let pe=pt-xt,Me=Math.max(qe.nx*Pe+qe.ny*Fe+qe.nz*Ve,0);Ee+=pe*Me*Me}}}Se=Math.max(Ee,.35*Q)}}let me=1/Se;ve=ie*me,ce=de*me,xe=U*me,we=Math.hypot(ve,ce,xe),he=se/Q,Ce=fe/Q,ke=ge/Q,O+=ve,j+=ce,te+=xe}if(O*O+j*j+te*te>0)for(let Se=0;Se<2;Se++)for(let me=0;me<e.colliders.length;me++){let _e=e.colliders[me];if(!_e.enabled||_e.type==="plane"!=(Se===1)||!x(G,_e))continue;let Pe=hn(_e,ee,le,oe),Fe=Pe.gap-E,Ve=!nr(_e),Ee=Ve?Fe>0?Fe:Pe.gap:Fe,Te=Pe.nx*O+Pe.ny*j+Pe.nz*te;if(Ee>0&&Ee+Te<0||Ve&&Ee<=0&&Te<0){let ze=(Ee>0?-Ee*m:0)-Te;if(O+=ze*Pe.nx,j+=ze*Pe.ny,te+=ze*Pe.nz,we>1e-7&&Ve){let qe=ve*Pe.nx+ce*Pe.ny+xe*Pe.nz;if(qe<-.25*we){let Ze=ve-qe*Pe.nx,Re=ce-qe*Pe.ny,pt=xe-qe*Pe.nz,xt=Math.hypot(Ze,Re,pt);if(xt>.08*we){let pe=Math.min(ze,we-xt);if(pe>0){let Me=pe/xt;O+=Ze*Me,j+=Re*Me,te+=pt*Me}}else{let pe=he*Pe.nx+Ce*Pe.ny+ke*Pe.nz,Me=he-pe*Pe.nx,ft=Ce-pe*Pe.ny,wt=ke-pe*Pe.nz,rt=Math.hypot(Me,ft,wt);if(rt>1e-6){let bt=Math.min(ze,rt)/rt;O+=Me*bt,j+=ft*bt,te+=wt*bt}}}}}}Q>0&&(M[G]=1,R[re]=ee+O,R[re+1]=le+j,R[re+2]=oe+te),ne[re]=O,ne[re+1]=j,ne[re+2]=te}else{if(O*O+j*j+te*te>0)for(let ie=0;ie<2;ie++)for(let de=0;de<e.colliders.length;de++){let U=e.colliders[de];if(!U.enabled||U.type==="plane"!=(ie===1)||!x(G,U))continue;let Q=hn(U,ee,le,oe),ae=Q.gap-E,se=Q.nx*O+Q.ny*j+Q.nz*te;if(ae+se<0&&se<0){let fe=Math.max(Math.max(ae,0)*m,1e-4);if(se<-fe){let ge=-fe-se;O+=ge*Q.nx,j+=ge*Q.ny,te+=ge*Q.nz}}}ne[re]=O,ne[re+1]=j,ne[re+2]=te}},D=k(!0),I=k(!1),W=!!n.analyticSurfaceContact&&e.surfFaces!==void 0&&e.surfFaces.length>0&&e.colliders.some(K=>K.enabled&&K.type!=="plane"),P=K=>W?(G,ee)=>{let le=e.surfFaces,oe=le.length/4,ne=1e-5,re=new Float32Array(r*4);for(let E=0;E<oe;E++){let O=le[E*4],j=le[E*4+1],te=le[E*4+2];if(e.inactive&&e.inactive[O]!==0||e.disabled&&e.disabled[O]!==0)continue;let ie=e.pinned[O]===0,de=e.pinned[j]===0,U=e.pinned[te]===0;if(!ie&&!de&&!U)continue;let Q=ee[O*3],ae=ee[O*3+1],se=ee[O*3+2],fe=ee[j*3],ge=ee[j*3+1],ve=ee[j*3+2],ce=ee[te*3],xe=ee[te*3+1],we=ee[te*3+2],he=Q*Q+ae*ae+se*se+fe*fe+ge*ge+ve*ve+ce*ce+xe*xe+we*we>0;if(!K&&!he)continue;let Ce=G[O*3],ke=G[O*3+1],Se=G[O*3+2],me=G[j*3],_e=G[j*3+1],Pe=G[j*3+2],Fe=G[te*3],Ve=G[te*3+1],Ee=G[te*3+2],Te=me-Ce,ze=_e-ke,qe=Pe-Se,Ze=Fe-Ce,Re=Ve-ke,pt=Ee-Se,xt=ze*pt-qe*Re,pe=qe*Ze-Te*pt,Me=Te*Re-ze*Ze,ft=Math.hypot(xt,pe,Me),wt=ft>1e-8?-xt/ft:0,rt=ft>1e-8?-pe/ft:1,bt=ft>1e-8?-Me/ft:0;for(let zt=0;zt<e.colliders.length;zt++){let ue=e.colliders[zt];if(!ue.enabled||ue.type==="plane"||!x(O,ue))continue;let dt=nr(ue);if(!he&&!(K&&dt))continue;if(K&&dt&&(ue.type==="capsule"||ue.type==="sphere")){let Be=1e9,De=0,Ie=1,We=0,Oe=1/3,Ue=1/3,Ye=1/3,Xe=0,Je=0,at=0,yt=!1,jt=Ce+Q,cn=ke+ae,ln=Se+se,Pn=me+fe,mn=_e+ge,Fn=Pe+ve,Dn=Fe+ce,An=Ve+xe,_n=Ee+we;if(ue.type==="capsule"){let vt=ha(Ce,ke,Se,me,_e,Pe,Fe,Ve,Ee,ue.prevP0[0],ue.prevP0[1],ue.prevP0[2],ue.prevP1[0],ue.prevP1[1],ue.prevP1[2]),nn=Math.sqrt(Math.max(vt.distSq,0));if(Be=nn-ue.radius,Oe=vt.bu,Ue=vt.bv,Ye=vt.bw,Be>-.5*ue.radius){let rn=Oe*jt+Ue*Pn+Ye*Dn,Kt=Oe*cn+Ue*mn+Ye*An,Ut=Oe*ln+Ue*Fn+Ye*_n,Lt=ue.p1[0]-ue.p0[0],Qt=ue.p1[1]-ue.p0[1],Nt=ue.p1[2]-ue.p0[2],an=ue.p0[0]+vt.segT*Lt,$t=ue.p0[1]+vt.segT*Qt,qt=ue.p0[2]+vt.segT*Nt,Ct=vt.tpx-vt.spx,Pt=vt.tpy-vt.spy,Yt=vt.tpz-vt.spz,Xt=rn-vt.tpx-(an-vt.spx),kt=Kt-vt.tpy-($t-vt.spy),_t=Ut-vt.tpz-(qt-vt.spz),Mt=Xt*Xt+kt*kt+_t*_t,Ke=Mt>1e-12?Math.max(0,Math.min(1,-(Ct*Xt+Pt*kt+Yt*_t)/Mt)):0,Vt=Ct+Ke*Xt,ut=Pt+Ke*kt,bn=Yt+Ke*_t,sn=ue.radius+ne,on=Lt*Lt+Qt*Qt+Nt*Nt,un=on>1e-12?Math.max(0,Math.min(1,((rn-ue.p0[0])*Lt+(Kt-ue.p0[1])*Qt+(Ut-ue.p0[2])*Nt)/on)):0,yn=ue.p0[0]+un*Lt,dn=ue.p0[1]+un*Qt,Tt=ue.p0[2]+un*Nt,Jt=rn-yn,Zt=Kt-dn,Wn=Ut-Tt;nn>1e-6&&(De=Ct/nn,Ie=Pt/nn,We=Yt/nn);let pr=ue.prevP1[0]-ue.prevP0[0],fr=ue.prevP1[1]-ue.prevP0[1],gr=ue.prevP1[2]-ue.prevP0[2],Br=pr*pr+fr*fr+gr*gr;if(Br>1e-12&&on>1e-12){let kn=1/Math.sqrt(Br),qn=1/Math.sqrt(on);[De,Ie,We]=di(pr*kn,fr*kn,gr*kn,Lt*qn,Qt*qn,Nt*qn,De,Ie,We)}let hr=an,vr=$t,mr=qt;if(on>1e-12&&un>1e-4&&un<.9999){let kn=1/Math.sqrt(on),qn=Lt*kn,Cr=Qt*kn,Ar=Nt*kn,br=De*qn+Ie*Cr+We*Ar,kr=De-br*qn,Mr=Ie-br*Cr,Rr=We-br*Ar,er=Math.hypot(kr,Mr,Rr);er>.001&&(De=kr/er,Ie=Mr/er,We=Rr/er,hr=yn,vr=dn,mr=Tt)}if(Xe=hr+De*ue.radius,Je=vr+Ie*ue.radius,at=mr+We*ue.radius,Be>ne){let kn=Jt*Jt+Zt*Zt+Wn*Wn<sn*sn,qn=Vt*Vt+ut*ut+bn*bn<sn*sn&&De*(rn-hr)+Ie*(Kt-vr)+We*(Ut-mr)<0;yt=kn||qn}else yt=De*(rn-Xe)+Ie*(Kt-Je)+We*(Ut-at)-ne<Be-1e-4}}else{let vt=wr(Ce,ke,Se,me,_e,Pe,Fe,Ve,Ee,ue.prevP0[0],ue.prevP0[1],ue.prevP0[2]),nn=vt.px-ue.prevP0[0],rn=vt.py-ue.prevP0[1],Kt=vt.pz-ue.prevP0[2],Ut=Math.hypot(nn,rn,Kt);if(Be=Ut-ue.radius,Oe=vt.bu,Ue=vt.bv,Ye=vt.bw,Be>-.5*ue.radius){let Lt=Oe*jt+Ue*Pn+Ye*Dn,Qt=Oe*cn+Ue*mn+Ye*An,Nt=Oe*ln+Ue*Fn+Ye*_n,an=Lt-vt.px-(ue.p0[0]-ue.prevP0[0]),$t=Qt-vt.py-(ue.p0[1]-ue.prevP0[1]),qt=Nt-vt.pz-(ue.p0[2]-ue.prevP0[2]),Ct=an*an+$t*$t+qt*qt,Pt=Ct>1e-12?Math.max(0,Math.min(1,-(nn*an+rn*$t+Kt*qt)/Ct)):0,Yt=nn+Pt*an,Xt=rn+Pt*$t,kt=Kt+Pt*qt,_t=ue.radius+ne,Mt=Lt-ue.p0[0],Ke=Qt-ue.p0[1],Vt=Nt-ue.p0[2];if(Ut>1e-6&&(De=nn/Ut,Ie=rn/Ut,We=Kt/Ut),Xe=ue.p0[0]+De*ue.radius,Je=ue.p0[1]+Ie*ue.radius,at=ue.p0[2]+We*ue.radius,Be>ne){let ut=Mt*Mt+Ke*Ke+Vt*Vt<_t*_t,bn=Yt*Yt+Xt*Xt+kt*kt<_t*_t&&De*Mt+Ie*Ke+We*Vt<0;yt=ut||bn}else yt=De*(Lt-Xe)+Ie*(Qt-Je)+We*(Nt-at)-ne<Be-1e-4}}if(yt){let vt=Oe*jt+Ue*Pn+Ye*Dn,nn=Oe*cn+Ue*mn+Ye*An,rn=Oe*ln+Ue*Fn+Ye*_n,Kt=hn(ue,Oe*Ce+Ue*me+Ye*Fe,Oe*ke+Ue*_e+Ye*Ve,Oe*Se+Ue*Pe+Ye*Ee).gap,Ut=Be-ne,Lt=Kt>ne?Math.max(ne,Ut*(1-m)):ne,Qt=De*(vt-Xe)+Ie*(nn-Je)+We*(rn-at)-ne;if(Qt<Lt){let Nt=Lt-Qt,an=Math.min(1,Math.max(0,Oe*50)),$t=Math.min(1,Math.max(0,Ue*50)),qt=Math.min(1,Math.max(0,Ye*50)),Ct=ie&&Oe>0?an*Math.max(0,Lt-(De*(jt-Xe)+Ie*(cn-Je)+We*(ln-at)-ne)):0,Pt=de&&Ue>0?$t*Math.max(0,Lt-(De*(Pn-Xe)+Ie*(mn-Je)+We*(Fn-at)-ne)):0,Yt=U&&Ye>0?qt*Math.max(0,Lt-(De*(Dn-Xe)+Ie*(An-Je)+We*(_n-at)-ne)):0,Xt=Oe*Ct+Ue*Pt+Ye*Yt;if(Xt>1e-9){let kt=Math.min(Nt/Xt,1);if(Ct>0){let _t=Ct*kt;if(_t>1e-9){let Mt=Oe*_t,Ke=O*4;re[Ke]+=Mt*_t*De,re[Ke+1]+=Mt*_t*Ie,re[Ke+2]+=Mt*_t*We,re[Ke+3]+=Mt}}if(Pt>0){let _t=Pt*kt;if(_t>1e-9){let Mt=Ue*_t,Ke=j*4;re[Ke]+=Mt*_t*De,re[Ke+1]+=Mt*_t*Ie,re[Ke+2]+=Mt*_t*We,re[Ke+3]+=Mt}}if(Yt>0){let _t=Yt*kt;if(_t>1e-9){let Mt=Ye*_t,Ke=te*4;re[Ke]+=Mt*_t*De,re[Ke+1]+=Mt*_t*Ie,re[Ke+2]+=Mt*_t*We,re[Ke+3]+=Mt}}}}continue}}let Et=1e9,be=wt,Qe=rt,ot=bt,Ne=1/3,Ge=1/3,je=1/3;if(ue.type==="capsule"){let Be=ha(Ce,ke,Se,me,_e,Pe,Fe,Ve,Ee,ue.p0[0],ue.p0[1],ue.p0[2],ue.p1[0],ue.p1[1],ue.p1[2]),De=Math.sqrt(Math.max(Be.distSq,0));if(Et=De-ue.radius,Ne=Be.bu,Ge=Be.bv,je=Be.bw,De>1e-6)be=(Be.tpx-Be.spx)/De,Qe=(Be.tpy-Be.spy)/De,ot=(Be.tpz-Be.spz)/De;else if(dt){let Ie=.5*(ue.p0[0]+ue.p1[0]-(ue.prevP0[0]+ue.prevP1[0])),We=.5*(ue.p0[1]+ue.p1[1]-(ue.prevP0[1]+ue.prevP1[1])),Oe=.5*(ue.p0[2]+ue.p1[2]-(ue.prevP0[2]+ue.prevP1[2])),Ue=Math.hypot(Ie,We,Oe);Ue>1e-7&&(be=Ie/Ue,Qe=We/Ue,ot=Oe/Ue)}}else if(ue.type==="sphere"){let Be=wr(Ce,ke,Se,me,_e,Pe,Fe,Ve,Ee,ue.p0[0],ue.p0[1],ue.p0[2]),De=Be.px-ue.p0[0],Ie=Be.py-ue.p0[1],We=Be.pz-ue.p0[2],Oe=Math.hypot(De,Ie,We);if(Et=Oe-ue.radius,Ne=Be.bu,Ge=Be.bv,je=Be.bw,Oe>1e-6)be=De/Oe,Qe=Ie/Oe,ot=We/Oe;else if(dt){let Ue=ue.p0[0]-ue.prevP0[0],Ye=ue.p0[1]-ue.prevP0[1],Xe=ue.p0[2]-ue.prevP0[2],Je=Math.hypot(Ue,Ye,Xe);Je>1e-7&&(be=Ue/Je,Qe=Ye/Je,ot=Xe/Je)}}else{let Be=[[.5*(Ce+me),.5*(ke+_e),.5*(Se+Pe),.5,.5,0],[.5*(me+Fe),.5*(_e+Ve),.5*(Pe+Ee),0,.5,.5],[.5*(Fe+Ce),.5*(Ve+ke),.5*(Ee+Se),.5,0,.5],[(Ce+me+Fe)/3,(ke+_e+Ve)/3,(Se+Pe+Ee)/3,.3333333333333333,.3333333333333333,.3333333333333333]];for(let De=0;De<4;De++){let Ie=Be[De],We=hn(ue,Ie[0],Ie[1],Ie[2]);We.gap<Et&&(Et=We.gap,be=We.nx,Qe=We.ny,ot=We.nz,Ne=Ie[3],Ge=Ie[4],je=Ie[5])}}if(K&&dt&&(ue.type==="capsule"||ue.type==="sphere")&&Et<ne){let Be=Ne*Ce+Ge*me+je*Fe,De=Ne*ke+Ge*_e+je*Ve,Ie=Ne*Se+Ge*Pe+je*Ee,We=Ce+Q,Oe=ke+ae,Ue=Se+se,Ye=me+fe,Xe=_e+ge,Je=Pe+ve,at=Fe+ce,yt=Ve+xe,jt=Ee+we,cn=Ne*We+Ge*Ye+je*at,ln=Ne*Oe+Ge*Xe+je*yt,Pn=Ne*Ue+Ge*Je+je*jt,mn=ue.prevP0[0],Fn=ue.prevP0[1],Dn=ue.prevP0[2],An=ue.p0[0],_n=ue.p0[1],vt=ue.p0[2],nn=0;if(ue.type==="capsule"){let Nt=ue.prevP1[0]-ue.prevP0[0],an=ue.prevP1[1]-ue.prevP0[1],$t=ue.prevP1[2]-ue.prevP0[2],qt=Nt*Nt+an*an+$t*$t,Ct=qt>1e-12?Math.max(0,Math.min(1,((Be-ue.prevP0[0])*Nt+(De-ue.prevP0[1])*an+(Ie-ue.prevP0[2])*$t)/qt)):0;mn=ue.prevP0[0]+Ct*Nt,Fn=ue.prevP0[1]+Ct*an,Dn=ue.prevP0[2]+Ct*$t;let Pt=ue.p1[0]-ue.p0[0],Yt=ue.p1[1]-ue.p0[1],Xt=ue.p1[2]-ue.p0[2],kt=Pt*Pt+Yt*Yt+Xt*Xt;nn=kt>1e-12?Math.max(0,Math.min(1,((cn-ue.p0[0])*Pt+(ln-ue.p0[1])*Yt+(Pn-ue.p0[2])*Xt)/kt)):0,An=ue.p0[0]+nn*Pt,_n=ue.p0[1]+nn*Yt,vt=ue.p0[2]+nn*Xt}let rn=Be-mn,Kt=De-Fn,Ut=Ie-Dn,Lt=Math.hypot(rn,Kt,Ut),Qt=Lt-ue.radius;if(Qt>-.5*ue.radius){let Nt=cn-Be-(An-mn),an=ln-De-(_n-Fn),$t=Pn-Ie-(vt-Dn),qt=be,Ct=Qe,Pt=ot;if(Qt>ne){let Ke=ue.radius+ne,Vt=Nt*Nt+an*an+$t*$t,ut=rn*Nt+Kt*an+Ut*$t,bn=rn*rn+Kt*Kt+Ut*Ut-Ke*Ke,sn=0;if(Vt>1e-12&&bn>0){let Tt=Math.max(ut*ut-Vt*bn,0);sn=Math.max(0,Math.min(1,(-ut-Math.sqrt(Tt))/Vt))}let on=rn+sn*Nt,un=Kt+sn*an,yn=Ut+sn*$t,dn=Math.hypot(on,un,yn);dn>1e-6&&(qt=on/dn,Ct=un/dn,Pt=yn/dn)}else Lt>1e-6&&(qt=rn/Lt,Ct=Kt/Lt,Pt=Ut/Lt);if(ue.type==="capsule"){let Ke=ue.p1[0]-ue.p0[0],Vt=ue.p1[1]-ue.p0[1],ut=ue.p1[2]-ue.p0[2],bn=Ke*Ke+Vt*Vt+ut*ut;if(bn>1e-12&&nn>1e-4&&nn<.9999){let sn=1/Math.sqrt(bn),on=Ke*sn,un=Vt*sn,yn=ut*sn,dn=qt*on+Ct*un+Pt*yn,Tt=qt-dn*on,Jt=Ct-dn*un,Zt=Pt-dn*yn,Wn=Math.hypot(Tt,Jt,Zt);Wn>.001&&(qt=Tt/Wn,Ct=Jt/Wn,Pt=Zt/Wn)}}let Yt=An+qt*ue.radius,Xt=_n+Ct*ue.radius,kt=vt+Pt*ue.radius,_t=qt*(cn-Yt)+Ct*(ln-Xt)+Pt*(Pn-kt)-ne,Mt=ne;if((Qt>ne?_t<Mt:_t<Qt-1e-4)&&_t<Mt){let Ke=Mt-_t,Vt=Math.min(1,Math.max(0,Ne*50)),ut=Math.min(1,Math.max(0,Ge*50)),bn=Math.min(1,Math.max(0,je*50)),sn=ie&&Ne>0?Vt*Math.max(0,Mt-(qt*(We-Yt)+Ct*(Oe-Xt)+Pt*(Ue-kt)-ne)):0,on=de&&Ge>0?ut*Math.max(0,Mt-(qt*(Ye-Yt)+Ct*(Xe-Xt)+Pt*(Je-kt)-ne)):0,un=U&&je>0?bn*Math.max(0,Mt-(qt*(at-Yt)+Ct*(yt-Xt)+Pt*(jt-kt)-ne)):0,yn=Ne*sn+Ge*on+je*un;if(yn>1e-9){let dn=Math.min(Ke/yn,1);if(sn>0){let Tt=sn*dn;if(Tt>1e-9){let Jt=Ne*Tt,Zt=O*4;re[Zt]+=Jt*Tt*qt,re[Zt+1]+=Jt*Tt*Ct,re[Zt+2]+=Jt*Tt*Pt,re[Zt+3]+=Jt}}if(on>0){let Tt=on*dn;if(Tt>1e-9){let Jt=Ge*Tt,Zt=j*4;re[Zt]+=Jt*Tt*qt,re[Zt+1]+=Jt*Tt*Ct,re[Zt+2]+=Jt*Tt*Pt,re[Zt+3]+=Jt}}if(un>0){let Tt=un*dn;if(Tt>1e-9){let Jt=je*Tt,Zt=te*4;re[Zt]+=Jt*Tt*qt,re[Zt+1]+=Jt*Tt*Ct,re[Zt+2]+=Jt*Tt*Pt,re[Zt+3]+=Jt}}}}continue}}let et=Et-ne,$e=Ne*Q+Ge*fe+je*ce,st=Ne*ae+Ge*ge+je*xe,nt=Ne*se+Ge*ve+je*we,lt=be*$e+Qe*st+ot*nt,Ft=0,Bt=0;if(K)et>0&&et+lt<0&&(Ft=-et*m,Bt=Ft-lt);else if(et+lt<0&&lt<0){let Be=Math.max(Math.max(et,0)*m,1e-4);lt<-Be&&(Ft=-Be,Bt=Ft-lt)}if(Bt>0){let Be=Math.min(1,Math.max(0,Ne*50)),De=Math.min(1,Math.max(0,Ge*50)),Ie=Math.min(1,Math.max(0,je*50)),We=ie&&Ne>0?Be*Math.max(0,Ft-(be*Q+Qe*ae+ot*se)):0,Oe=de&&Ge>0?De*Math.max(0,Ft-(be*fe+Qe*ge+ot*ve)):0,Ue=U&&je>0?Ie*Math.max(0,Ft-(be*ce+Qe*xe+ot*we)):0,Ye=Ne*We+Ge*Oe+je*Ue;if(Ye>1e-9){let Xe=Math.min(Bt/Ye,1);if(We>0){let Je=We*Xe;if(Je>1e-9){let at=Ne*Je,yt=O*4;re[yt]+=at*Je*be,re[yt+1]+=at*Je*Qe,re[yt+2]+=at*Je*ot,re[yt+3]+=at}}if(Oe>0){let Je=Oe*Xe;if(Je>1e-9){let at=Ge*Je,yt=j*4;re[yt]+=at*Je*be,re[yt+1]+=at*Je*Qe,re[yt+2]+=at*Je*ot,re[yt+3]+=at}}if(Ue>0){let Je=Ue*Xe;if(Je>1e-9){let at=je*Je,yt=te*4;re[yt]+=at*Je*be,re[yt+1]+=at*Je*Qe,re[yt+2]+=at*Je*ot,re[yt+3]+=at}}}}}}for(let E=0;E<r;E++){let O=re[E*4+3];if(O>0){let j=1/O,te=re[E*4]*j,ie=re[E*4+1]*j,de=re[E*4+2]*j,U=ee[E*3]+te,Q=ee[E*3+1]+ie,ae=ee[E*3+2]+de,se=Math.hypot(te,ie,de),fe=G[E*3],ge=G[E*3+1],ve=G[E*3+2];for(let ce=0;ce<e.colliders.length;ce++){let xe=e.colliders[ce];if(!xe.enabled||xe.type!=="plane"||nr(xe)||!x(E,xe))continue;let we=xe.p0[0],he=xe.p0[1],Ce=xe.p0[2],ke=fe*we+ge*he+ve*Ce-xe.p1[0],Se=ke-ne,me=Se>0?Se:ke,_e=we*U+he*Q+Ce*ae;if(me>0&&me+_e<0||me<=0&&_e<0){let Pe=(me>0?-me*m:0)-_e;if(U+=Pe*we,Q+=Pe*he,ae+=Pe*Ce,K&&se>1e-7){let Fe=te*we+ie*he+de*Ce;if(Fe<-.25*se){let Ve=te-Fe*we,Ee=ie-Fe*he,Te=de-Fe*Ce,ze=Math.hypot(Ve,Ee,Te);if(ze>.08*se){let qe=Math.min(Pe,se-ze);if(qe>0){let Ze=qe/ze;U+=Ve*Ze,Q+=Ee*Ze,ae+=Te*Ze}}}}}}ee[E*3]=U,ee[E*3+1]=Q,ee[E*3+2]=ae,K&&(M[E]=1,R[E*3]=fe+U,R[E*3+1]=ge+Q,R[E*3+2]=ve+ae)}}}:void 0,q=P(!0),H=P(!1),N=new Float32Array(r*3),L=e.inactive,J=e.disabled;for(let K=0;K<r;K++){let G=K*3;if(L&&L[K]!==0){N[G]=e.positions[G],N[G+1]=e.positions[G+1],N[G+2]=e.positions[G+2],R[G]=e.positions[G],R[G+1]=e.positions[G+1],R[G+2]=e.positions[G+2];continue}if(e.pinned[K]){N[G]=e.pinTargets[G],N[G+1]=e.pinTargets[G+1],N[G+2]=e.pinTargets[G+2],R[G]=e.pinTargets[G],R[G+1]=e.pinTargets[G+1],R[G+2]=e.pinTargets[G+2];continue}let ee=s*(e.dampingRates[K]>0?Math.exp(-e.dampingRates[K]*s):1),le=e.velocities[G],oe=e.velocities[G+1],ne=e.velocities[G+2],re=e.positions[G]+ee*le,E=e.positions[G+1]+ee*oe,O=e.positions[G+2]+ee*ne;if(N[G]=re,N[G+1]=E,N[G+2]=O,n.initialization==="inertial"||d===0)R[G]=re,R[G+1]=E,R[G+2]=O;else if(n.initialization==="gravity")R[G]=re+u*s*s,R[G+1]=E+l*s*s,R[G+2]=O+c*s*s;else{let j=le-e.prevVelocities[G],te=oe-e.prevVelocities[G+1],ie=ne-e.prevVelocities[G+2],de=(j*p+te*f+ie*g)/s,U=Math.max(0,Math.min(1,de/d));R[G]=re+U*u*s*s,R[G+1]=E+U*l*s*s,R[G+2]=O+U*c*s*s}}let X=i&&a.scene.shapes.length>0?(K,G,ee)=>{Do(a.scene,K,G,ee,e.pinned,L,e.vertCollisionFilter,m)}:void 0,A=new Float32Array(v?e.positions:R);if(!S||e.contactSnapshot&&v||F(A),v){let K=S&&B?6:1;for(let G=0;G<K;G++){let ee=Xa(A,R,e.pinned,e.surfFaces??new Uint32Array,e.surfEdges??new Uint32Array,S?e.contactSnapshot??null:null,m,C,G===0?D:I,z,G===0?q:H,X,{enable:S,clampPinBudget:G<K-1,kinDriven:M});if(S&&B&&ee)F(A);else break}S&&!B&&F(A)}let $=new Float32Array(r*3),Y=new Float32Array(e.numGroups),Z=i?a.iterations:0,V=Math.max(n.iterations,Z);for(let K=0;K<V;K++){let G=K<n.iterations,ee=i&&K<Z;if(G){$.fill(0);for(let j=0;j<r;j++){if(L&&L[j]!==0)continue;let te=j*3,ie=e.masses[j],de=ie*o,U=de*(A[te]-N[te])-ie*u-e.externalForces[te],Q=de*(A[te+1]-N[te+1])-ie*l-e.externalForces[te+1],ae=de*(A[te+2]-N[te+2])-ie*c-e.externalForces[te+2];if(n.bodyContactStiffness>0){let se=e.contactRadii[j]>0?e.contactRadii[j]:n.bodyContactRadius;for(let fe=0;fe<e.colliders.length;fe++){let ge=e.colliders[fe];if(!ge.enabled||!x(j,ge))continue;let ve=hn(ge,A[te],A[te+1],A[te+2]),{load:ce}=rr(ve.gap,se,n.bodyContactStiffness);if(ce>0){U-=ce*ve.nx,Q-=ce*ve.ny,ae-=ce*ve.nz;let xe=Math.min(e.frictionCoefs[j],ge.friction);if(xe>0){let we=Gr(A[te]-e.positions[te]-ve.dispX,A[te+1]-e.positions[te+1]-ve.dispY,A[te+2]-e.positions[te+2]-ve.dispZ,ve.nx,ve.ny,ve.nz,xe*ce,h);U+=we.gx,Q+=we.gy,ae+=we.gz}}}}$[te]=U,$[te+1]=Q,$[te+2]=ae}if(W&&n.bodyContactStiffness>0){let j=e.surfFaces,te=j.length/4,ie=n.bodyContactStiffness;for(let de=0;de<te;de++){let U=j[de*4],Q=j[de*4+1],ae=j[de*4+2];if(L&&L[U]!==0||J&&J[U]!==0)continue;let se=A[U*3],fe=A[U*3+1],ge=A[U*3+2],ve=A[Q*3],ce=A[Q*3+1],xe=A[Q*3+2],we=A[ae*3],he=A[ae*3+1],Ce=A[ae*3+2],ke=e.positions[U*3],Se=e.positions[U*3+1],me=e.positions[U*3+2],_e=e.positions[Q*3],Pe=e.positions[Q*3+1],Fe=e.positions[Q*3+2],Ve=e.positions[ae*3],Ee=e.positions[ae*3+1],Te=e.positions[ae*3+2],ze=e.contactRadii[U]>0?e.contactRadii[U]:n.bodyContactRadius,qe=e.frictionCoefs[U],Ze=ve-se,Re=ce-fe,pt=xe-ge,xt=we-se,pe=he-fe,Me=Ce-ge,ft=Re*Me-pt*pe,wt=pt*xt-Ze*Me,rt=Ze*pe-Re*xt,bt=Math.hypot(ft,wt,rt),zt=bt>1e-8?-ft/bt:0,ue=bt>1e-8?-wt/bt:1,dt=bt>1e-8?-rt/bt:0;for(let Et=0;Et<e.colliders.length;Et++){let be=e.colliders[Et];if(!be.enabled||be.type==="plane"||!x(U,be))continue;let Qe=!1,ot=1,Ne=1/3,Ge=1/3,je=1/3,et=1e9,$e=0,st=1,nt=0,lt=0,Ft=0,Bt=0;if(be.type==="capsule"){let Be=ha(se,fe,ge,ve,ce,xe,we,he,Ce,be.p0[0],be.p0[1],be.p0[2],be.p1[0],be.p1[1],be.p1[2]),De=Math.sqrt(Math.max(Be.distSq,0));et=De-be.radius;let Ie=Math.max(Be.bu,Be.bv,Be.bw);if(et<ze&&Ie<.99){let We=Math.max(0,Math.min(1,(.99-Ie)/.09));if(ot=We*We*(3-2*We),Qe=ot>0,Ne=Be.bu,Ge=Be.bv,je=Be.bw,De>1e-6)$e=(Be.tpx-Be.spx)/De,st=(Be.tpy-Be.spy)/De,nt=(Be.tpz-Be.spz)/De;else if(nr(be)){let yt=.5*(be.p0[0]+be.p1[0]-(be.prevP0[0]+be.prevP1[0])),jt=.5*(be.p0[1]+be.p1[1]-(be.prevP0[1]+be.prevP1[1])),cn=.5*(be.p0[2]+be.p1[2]-(be.prevP0[2]+be.prevP1[2])),ln=Math.hypot(yt,jt,cn);ln>1e-7?($e=yt/ln,st=jt/ln,nt=cn/ln):($e=zt,st=ue,nt=dt)}else $e=zt,st=ue,nt=dt;let Oe=be.radius,Ue=Ot(In(be.quat),$e*Oe,st*Oe,nt*Oe),Ye=be.prevP0[0]+Be.segT*(be.prevP1[0]-be.prevP0[0]),Xe=be.prevP0[1]+Be.segT*(be.prevP1[1]-be.prevP0[1]),Je=be.prevP0[2]+Be.segT*(be.prevP1[2]-be.prevP0[2]),at=Ot(be.prevQuat,Ue[0],Ue[1],Ue[2]);lt=Be.spx+$e*Oe-(Ye+at[0]),Ft=Be.spy+st*Oe-(Xe+at[1]),Bt=Be.spz+nt*Oe-(Je+at[2])}}else if(be.type==="sphere"){let Be=wr(se,fe,ge,ve,ce,xe,we,he,Ce,be.p0[0],be.p0[1],be.p0[2]),De=Be.px-be.p0[0],Ie=Be.py-be.p0[1],We=Be.pz-be.p0[2],Oe=Math.hypot(De,Ie,We);et=Oe-be.radius;let Ue=Math.max(Be.bu,Be.bv,Be.bw);if(et<ze&&Ue<.99){let Ye=Math.max(0,Math.min(1,(.99-Ue)/.09));ot=Ye*Ye*(3-2*Ye),Qe=ot>0,Ne=Be.bu,Ge=Be.bv,je=Be.bw,Oe>1e-6?($e=De/Oe,st=Ie/Oe,nt=We/Oe):($e=zt,st=ue,nt=dt);let Xe=be.radius,Je=Ot(In(be.quat),$e*Xe,st*Xe,nt*Xe),at=Ot(be.prevQuat,Je[0],Je[1],Je[2]);lt=be.p0[0]+$e*Xe-(be.prevP0[0]+at[0]),Ft=be.p0[1]+st*Xe-(be.prevP0[1]+at[1]),Bt=be.p0[2]+nt*Xe-(be.prevP0[2]+at[2])}}else{let Be=hn(be,se,fe,ge).gap,De=hn(be,ve,ce,xe).gap,Ie=hn(be,we,he,Ce).gap,We=Math.min(Be,De,Ie),Oe=[[.5*(se+ve),.5*(fe+ce),.5*(ge+xe),.5,.5,0],[.5*(ve+we),.5*(ce+he),.5*(xe+Ce),0,.5,.5],[.5*(we+se),.5*(he+fe),.5*(Ce+ge),.5,0,.5],[(se+ve+we)/3,(fe+ce+he)/3,(ge+xe+Ce)/3,1/3,1/3,1/3]];for(let Ue=0;Ue<4;Ue++){let Ye=Oe[Ue],Xe=hn(be,Ye[0],Ye[1],Ye[2]);Xe.gap<et&&(et=Xe.gap,$e=Xe.nx,st=Xe.ny,nt=Xe.nz,lt=Xe.dispX,Ft=Xe.dispY,Bt=Xe.dispZ,Ne=Ye[3],Ge=Ye[4],je=Ye[5])}if(et<ze&&et<We-5e-5){let Ue=Math.max(0,Math.min(1,(We-et-5e-5)/2e-4));ot=Ue*Ue*(3-2*Ue),Qe=ot>0}}if(Qe){let{load:Be}=rr(et,ze,.5*ie*ot),De=-Be*$e,Ie=-Be*st,We=-Be*nt,Oe=Math.min(qe,be.friction);if(Oe>0){let Ue=Ne*se+Ge*ve+je*we,Ye=Ne*fe+Ge*ce+je*he,Xe=Ne*ge+Ge*xe+je*Ce,Je=Ne*ke+Ge*_e+je*Ve,at=Ne*Se+Ge*Pe+je*Ee,yt=Ne*me+Ge*Fe+je*Te,jt=Gr(Ue-Je-lt,Ye-at-Ft,Xe-yt-Bt,$e,st,nt,Oe*Be,h);De+=jt.gx,Ie+=jt.gy,We+=jt.gz}$[U*3]+=Ne*De,$[U*3+1]+=Ne*Ie,$[U*3+2]+=Ne*We,$[Q*3]+=Ge*De,$[Q*3+1]+=Ge*Ie,$[Q*3+2]+=Ge*We,$[ae*3]+=je*De,$[ae*3+1]+=je*Ie,$[ae*3+2]+=je*We}}}}let le=1/s,oe=e.faces.length/3;for(let j=0;j<oe;j++){let te=e.faces[j*3];L&&L[te]!==0||Es(A,te,e.faces[j*3+1],e.faces[j*3+2],e.dmInv[j*4],e.dmInv[j*4+1],e.dmInv[j*4+2],e.dmInv[j*4+3],e.faceArea[j],e.faceMu[j],e.faceBulk[j],e.faceSlope[j],$,e.positions,e.faceStrainDamping[j],le)}let ne=e.hinges.length/4;for(let j=0;j<ne;j++){let te=e.hinges[j*4];L&&L[te]!==0||Ls(A,te,e.hinges[j*4+1],e.hinges[j*4+2],e.hinges[j*4+3],e.hingeWeight[j],e.hingeRestAngle[j],$)}let re=n.tetInversionGuard?Math.max((n.tetMinJacobian??.05)*2.5,.15):0,E=e.tets.length/4;for(let j=0;j<E;j++){let te=e.tets[j*4];L&&L[te]!==0||Vs(A,te,e.tets[j*4+1],e.tets[j*4+2],e.tets[j*4+3],e.tetDmInv,j*9,e.tetEffVolume[j],e.tetMu[j],e.tetLam[j],$,e.positions,e.tetStrainDamping[j],le,re)}let O=1/s;for(let j=0;j<e.springs.length;j++){let te=e.springs[j];L&&L[te.verts[0]]!==0||Gs(A,e.positions,te.verts,te.weights,te.tx,te.ty,te.tz,te.k,te.maxForce,te.damping,O,$)}for(let j=0;j<e.stitches.length;j++){let te=e.stitches[j];J&&(J[te.i]!==0||J[te.j]!==0)||L&&L[te.i]!==0&&L[te.j]!==0||Ns(A,te.i,te.j,te.k,te.r,te.stiffness,$)}S&&e.contactSnapshot&&y>0&&oo(A,e.positions,e.clothFrictionCoefs??e.frictionCoefs,e.surfFaces,e.surfEdges,e.contactSnapshot,w,y,h,_,$)}if(ee&&si(a.scene,e.colliders,s,n.frictionEps),i&&(Fo(a.scene,r,A,e.positions,e.frictionCoefs,e.contactRadii,n.bodyContactRadius,n.bodyContactStiffness,n.frictionEps,s,$,e.disabled,e.vertCollisionFilter),qo(a.scene,A,e.positions,s,$,e.disabled)),G){let le=C>0?Math.max(-20,Math.min(2,Math.log(2.5*C))):2,oe=Ks(t.fp32,$,e.history,e.pinned,e.graph,e.groupIds,e.numGroups,L,le);Y=oe.groupGradRms;let ne=new Float32Array(r*3),re=new Float32Array(A);for(let E=0;E<r;E++){let O=E*3;L&&L[E]!==0?(ne[O]=A[O],ne[O+1]=A[O+1],ne[O+2]=A[O+2]):e.pinned[E]?(ne[O]=e.pinTargets[O],ne[O+1]=e.pinTargets[O+1],ne[O+2]=e.pinTargets[O+2]):(ne[O]=A[O]+oe.update[O],ne[O+1]=A[O+1]+oe.update[O+1],ne[O+2]=A[O+2]+oe.update[O+2])}if(v){let E=Xa(A,ne,e.pinned,e.surfFaces??new Uint32Array,e.surfEdges??new Uint32Array,S?e.contactSnapshot??null:null,m,C,I,z,H,X);S&&B&&E&&F(A)}else A.set(ne);for(let E=0;E<r;E++){if(L&&L[E]!==0)continue;let O=E*3;e.history.lastGradient[O]=oe.rawGradient[O],e.history.lastGradient[O+1]=oe.rawGradient[O+1],e.history.lastGradient[O+2]=oe.rawGradient[O+2],e.history.lastUpdate[O]=A[O]-re[O],e.history.lastUpdate[O+1]=A[O+1]-re[O+1],e.history.lastUpdate[O+2]=A[O+2]-re[O+2]}e.history.logScale.set(oe.nextLogScale)}ee&&oi(a.scene,a.weights,K===0)}let T=1/s;for(let K=0;K<r;K++){if(L&&L[K]!==0)continue;let G=K*3;e.prevVelocities[G]=e.velocities[G],e.prevVelocities[G+1]=e.velocities[G+1],e.prevVelocities[G+2]=e.velocities[G+2],e.velocities[G]=(A[G]-e.positions[G])*T,e.velocities[G+1]=(A[G+1]-e.positions[G+1])*T,e.velocities[G+2]=(A[G+2]-e.positions[G+2])*T,e.positions[G]=A[G],e.positions[G+1]=A[G+1],e.positions[G+2]=A[G+2]}return i&&li(a.scene,[u,l,c],s),{gradRms:Y,logScale:e.history.logScale.slice()}}var Za=117549435e-46,ei=10,po=1e-7,fo=1e-4,ti=2*Math.PI;function xr(e){return ei*Math.tanh(e/ei)}function va(e){return e/(1+Math.exp(-e))}function go(e){let t=e<0?-1:1,n=Math.abs(e),a=1/(1+.3275911*n);return t*(1-((((1.061405429*a-1.453152027)*a+1.421413741)*a-.284496736)*a+.254829592)*a*Math.exp(-n*n))}function ho(e){return .5*e*(1+go(e*Math.SQRT1_2))}function wn(e,t){return[e[3]*t[0]+e[0]*t[3]+e[1]*t[2]-e[2]*t[1],e[3]*t[1]-e[0]*t[2]+e[1]*t[3]+e[2]*t[0],e[3]*t[2]+e[0]*t[1]-e[1]*t[0]+e[2]*t[3],e[3]*t[3]-e[0]*t[0]-e[1]*t[1]-e[2]*t[2]]}function Pr(e){return[-e[0],-e[1],-e[2],e[3]]}function ya(e){let t=Math.hypot(e[0],e[1],e[2],e[3]);if(t<=1e-12)return[0,0,0,1];let n=1/t;return[e[0]*n,e[1]*n,e[2]*n,e[3]*n]}function mt(e,t){let n=e[0],a=e[1],i=e[2],r=e[3],s=2*(a*t[2]-i*t[1]),o=2*(i*t[0]-n*t[2]),u=2*(n*t[1]-a*t[0]);return[t[0]+r*s+(a*u-i*o),t[1]+r*o+(i*s-n*u),t[2]+r*u+(n*o-a*s)]}function zn(e,t){let n=e[0],a=e[1],i=e[2],r=e[3],s=2*(a*t[2]-i*t[1]),o=2*(i*t[0]-n*t[2]),u=2*(n*t[1]-a*t[0]);return[t[0]-r*s+(a*u-i*o),t[1]-r*o+(i*s-n*u),t[2]-r*u+(n*o-a*s)]}function vo(e,t){let n=e[0]*t[0]+e[1]*t[1]+e[2]*t[2]+e[3]*t[3],a=n<0?-t[0]:t[0],i=n<0?-t[1]:t[1],r=n<0?-t[2]:t[2],s=n<0?-t[3]:t[3],o=-e[0],u=-e[1],l=-e[2],c=e[3],d=a-e[0],p=i-e[1],f=r-e[2],g=s-e[3];return[c*d+o*g+u*f-l*p,c*p-o*f+u*g+l*d,c*f+o*p-u*d+l*g,e[0]*a+e[1]*i+e[2]*r+e[3]*s]}function mo(e,t){let n=.5*t,a=Math.sin(n),i=Math.cos(n);return[e[0]*a,e[1]*a,e[2]*a,i]}function bo(e){let t=e[3]<0?[-e[0],-e[1],-e[2],-e[3]]:[e[0],e[1],e[2],e[3]],n=Math.hypot(t[0],t[1],t[2]);if(n>1e-12){let a=2*Math.atan2(n,t[3]),i=1/n;return{axis:[t[0]*i,t[1]*i,t[2]*i],angle:a}}return{axis:[1,0,0],angle:0}}function Pa(e){let{axis:t,angle:n}=bo(e);return[t[0]*n,t[1]*n,t[2]*n]}function xa(e,t,n){let a=Pa(wn(e,Pr(t))),i=1/n;return[a[0]*i,a[1]*i,a[2]*i]}function Nr(e){let t=e[0],n=e[1],a=e[2],i=e[3],r=t*t,s=n*n,o=a*a,u=t*n,l=t*a,c=n*a,d=i*t,p=i*n,f=i*a;return[1-2*(s+o),2*(u-f),2*(l+p),2*(u+f),1-2*(r+o),2*(c-d),2*(l-p),2*(c+d),1-2*(r+s)]}function Vn(e,t){return[e[0]*t[0]+e[1]*t[1]+e[2]*t[2],e[3]*t[0]+e[4]*t[1]+e[5]*t[2],e[6]*t[0]+e[7]*t[1]+e[8]*t[2]]}function yo(e,t){return[e[0]*t[0]+e[3]*t[1]+e[6]*t[2],e[1]*t[0]+e[4]*t[1]+e[7]*t[2],e[2]*t[0]+e[5]*t[1]+e[8]*t[2]]}function sr(e,t){return[e[0]*t[0]+e[1]*t[3]+e[2]*t[6],e[0]*t[1]+e[1]*t[4]+e[2]*t[7],e[0]*t[2]+e[1]*t[5]+e[2]*t[8],e[3]*t[0]+e[4]*t[3]+e[5]*t[6],e[3]*t[1]+e[4]*t[4]+e[5]*t[7],e[3]*t[2]+e[4]*t[5]+e[5]*t[8],e[6]*t[0]+e[7]*t[3]+e[8]*t[6],e[6]*t[1]+e[7]*t[4]+e[8]*t[7],e[6]*t[2]+e[7]*t[5]+e[8]*t[8]]}function _a(e){return[e[0],e[3],e[6],e[1],e[4],e[7],e[2],e[5],e[8]]}function fi(e){let t=e[4]*e[8]-e[5]*e[7],n=-(e[3]*e[8]-e[5]*e[6]),a=e[3]*e[7]-e[4]*e[6],i=e[0]*t+e[1]*n+e[2]*a;if(Math.abs(i)<1e-18)return[0,0,0,0,0,0,0,0,0];let r=1/i;return[t*r,-(e[1]*e[8]-e[2]*e[7])*r,(e[1]*e[5]-e[2]*e[4])*r,n*r,(e[0]*e[8]-e[2]*e[6])*r,-(e[0]*e[5]-e[2]*e[3])*r,a*r,-(e[0]*e[7]-e[1]*e[6])*r,(e[0]*e[4]-e[1]*e[3])*r]}function jn(e,t){return[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]]}function Mn(e,t){return e[0]*t[0]+e[1]*t[1]+e[2]*t[2]}function vn(e,t){return[e[0]-t[0],e[1]-t[1],e[2]-t[2]]}function Gn(e,t){return[e[0]+t[0],e[1]+t[1],e[2]+t[2]]}function Bn(e,t){return[e[0]*t,e[1]*t,e[2]*t]}function tn(e,t,n){let a=mt(t,n);return[e[0]+a[0],e[1]+a[1],e[2]+a[2]]}function Rn(e,t,n,a){return{pos:tn(e,t,n),rot:wn(t,a)}}function gi(e,t,n){let a=new Float32Array(e*4);for(let l=0;l<e;l++)a[l*4+3]=1;let i=n.historyWindow,r=Math.log(n.initialScale),s=Math.log(n.initialRotationalScale>0?n.initialRotationalScale:n.initialScale),o=new Float32Array(t*2),u=new Float32Array(t*2);for(let l=0;l<t;l++)o[l*2]=r,o[l*2+1]=s,u[l*2]=r,u[l*2+1]=s;return{rotation:a,lastGradient:new Float32Array(e*6),lastUpdate:new Float32Array(e*6),older:new Float32Array(e*12*Math.max(i-1,0)),logScale:u,initialLogScale:o,historyWindow:i}}function xo(e,t,n){let a=12*Math.max(n.historyWindow-1,0);for(let i=0;i<e;i++){let r=[t[i*4],t[i*4+1],t[i*4+2],t[i*4+3]],s=vo(r,[n.rotation[i*4],n.rotation[i*4+1],n.rotation[i*4+2],n.rotation[i*4+3]]);for(let o=0;o<6;o+=3){let u=i*6+o,l=mt(s,[n.lastGradient[u],n.lastGradient[u+1],n.lastGradient[u+2]]);n.lastGradient[u]=l[0],n.lastGradient[u+1]=l[1],n.lastGradient[u+2]=l[2];let c=mt(s,[n.lastUpdate[u],n.lastUpdate[u+1],n.lastUpdate[u+2]]);n.lastUpdate[u]=c[0],n.lastUpdate[u+1]=c[1],n.lastUpdate[u+2]=c[2]}for(let o=0;o<a;o+=3){let u=i*a+o,l=mt(s,[n.older[u],n.older[u+1],n.older[u+2]]);n.older[u]=l[0],n.older[u+1]=l[1],n.older[u+2]=l[2]}n.rotation[i*4]=r[0],n.rotation[i*4+1]=r[1],n.rotation[i*4+2]=r[2],n.rotation[i*4+3]=r[3]}}function wo(e,t,n,a,i,r,s,o,u){let l=6+12*u,c=12*Math.max(u-1,0),d=new Float32Array(t*2),p=new Float32Array(t);for(let v=0;v<e;v++){if(a[v])continue;let m=n[v];p[m]+=1;let b=Math.max(Math.abs(i[v*6]),Math.abs(i[v*6+1]),Math.abs(i[v*6+2])),w=Math.max(Math.abs(i[v*6+3]),Math.abs(i[v*6+4]),Math.abs(i[v*6+5]));b>d[m*2]&&(d[m*2]=b),w>d[m*2+1]&&(d[m*2+1]=w)}let f=new Float32Array(t*2);for(let v=0;v<e;v++){if(a[v])continue;let m=n[v];for(let b=0;b<2;b++){let w=d[m*2+b];w>0||(w=1);let y=v*6+b*3,_=i[y]/w,B=i[y+1]/w,S=i[y+2]/w;f[m*2+b]+=_*_+B*B+S*S}}let g=new Float32Array(t*2);for(let v=0;v<t;v++){let m=3*Math.max(p[v],1);for(let b=0;b<2;b++){let w=d[v*2+b]*Math.sqrt(f[v*2+b]/m);g[v*2+b]=w<Za?Za:w}}let h=new Float32Array(e*l);for(let v=0;v<e;v++){if(a[v])continue;let m=n[v],b=g[m*2],w=g[m*2+1],y=v*l;for(let _=0;_<6;_++){let B=_<3?b:w;h[y+_]=xr(i[v*6+_]/B),h[y+6+_]=xr(r[v*6+_]/B),h[y+12+_]=xr(s[v*6+_]);for(let S=0;S<c;S+=12)h[y+18+S+_]=xr(o[v*c+S+_]/B),h[y+24+S+_]=xr(o[v*c+S+6+_])}}return{features:h,objectRms:g}}function Ln(e,t,n,a,i,r,s,o,u,l){for(let c=0;c<o;c++){let d=r[s+c],p=i+c*n;for(let f=0;f<n;f++)d+=a[p+f]*e[t+f];u[l+c]=d}}function ma(e,t,n,a,i,r,s,o,u){let l=0;for(let p=0;p<n;p++)l+=e[t+p];l/=n;let c=0;for(let p=0;p<n;p++){let f=e[t+p]-l;c+=f*f}let d=1/Math.sqrt(c/n+ia);for(let p=0;p<n;p++)o[u+p]=(e[t+p]-l)*d*a[i+p]+r[s+p]}function Po(e,t,n,a,i,r){let s=t.rowPtr.length-1,o=e.width,u=e.inputSize,l=e.vectorSize,c=e.scaleSize,d=e.fp32,p=e.offsets,f=new Float32Array(s*o),g=new Float32Array(s*o),h=new Float32Array(o),v=new Float32Array(4*o);for(let R=0;R<s;R++){Ln(i,R*u,u,d,p.inputEnc0W,d,p.inputEnc0B,o,h,0);for(let M=0;M<o;M++)h[M]=va(h[M]);Ln(h,0,o,d,p.inputEnc2W,d,p.inputEnc2B,o,f,R*o),ma(f,R*o,o,d,p.norm1W,d,p.norm1B,g,R*o)}let m=new Float32Array(s*l),b=new Float32Array(n*o),w=new Float32Array(n),y=new Float32Array(o),_=new Float32Array(o),B=new Float32Array(o),S=new Float32Array(o),C=new Float32Array(o),z=new Float32Array(o);for(let R=0;R<s;R++){let M=t.rowPtr[R],k=t.rowPtr[R+1],D=1/Math.max(k-M,1);y.fill(0);for(let q=M;q<k;q++){let H=t.colIndices[q]*o;for(let N=0;N<o;N++)y[N]+=g[H+N]}for(let q=0;q<o;q++)y[q]*=D;Ln(y,0,o,d,p.projW,d,p.projB,o,_,0);let I=R*o;for(let q=0;q<o;q++)B[q]=f[I+q]+_[q];ma(B,0,o,d,p.norm2W,d,p.norm2B,S,0),Ln(S,0,o,d,p.mlp0W,d,p.mlp0B,4*o,v,0);for(let q=0;q<4*o;q++)v[q]=ho(v[q]);Ln(v,0,4*o,d,p.mlp2W,d,p.mlp2B,o,C,0);for(let q=0;q<o;q++)B[q]+=C[q];ma(B,0,o,d,p.outNormW,d,p.outNormB,z,0),Ln(z,0,o,d,p.dir0W,d,p.dir0B,o,h,0);for(let q=0;q<o;q++)h[q]=va(h[q]);Ln(h,0,o,d,p.dir2W,d,p.dir2B,l,m,R*l);for(let q=0;q<l;q++)m[R*l+q]=Math.tanh(m[R*l+q]);let W=a[R],P=W*o;w[W]+=1;for(let q=0;q<o;q++)b[P+q]+=z[q]}let F=new Float32Array(n*c),x=new Float32Array(c);for(let R=0;R<n;R++){let M=R*o,k=1/Math.max(w[R],1);for(let D=0;D<o;D++)b[M+D]*=k;Ln(b,M,o,d,p.scale0W,d,p.scale0B,o,h,0);for(let D=0;D<o;D++)h[D]=va(h[D]);Ln(h,0,o,d,p.scale2W,d,p.scale2B,c,x,0);for(let D=0;D<c;D++){let I=x[D],W;if(e.scaleResponse==="log_reciprocal"){let P=Math.log1p(Math.log1p(Math.abs(I)));W=I>=0?P:-P}else W=2*Math.tanh(I*.5)-1;F[R*c+D]=r[R*c+D]+W}}return{direction:m,newLogScale:F}}function _o(e,t,n,a,i,r){let s=new Float32Array(e*6),o=new Float32Array(e*6);for(let u=0;u<e;u++){if(n[u])continue;let l=a[u],c=Math.exp(r[l*2]),d=Math.exp(r[l*2+1]),p=[t[u*4],t[u*4+1],t[u*4+2],t[u*4+3]],f=[i[u*6],i[u*6+1],i[u*6+2]],g=[i[u*6+3],i[u*6+4],i[u*6+5]];s[u*6]=f[0],s[u*6+1]=f[1],s[u*6+2]=f[2],s[u*6+3]=g[0],s[u*6+4]=g[1],s[u*6+5]=g[2];let h=mt(p,[c*f[0],c*f[1],c*f[2]]),v=mt(p,[d*g[0],d*g[1],d*g[2]]);o[u*6]=h[0],o[u*6+1]=h[1],o[u*6+2]=h[2],o[u*6+3]=v[0],o[u*6+4]=v[1],o[u*6+5]=v[2]}return{keptDirection:s,proposedWorld:o}}function So(e,t,n,a,i,r,s,o){let u=new Uint8Array(t);for(let c=0;c<t;c++)Number.isFinite(s[c*2])&&Number.isFinite(s[c*2+1])||(u[c]=1);for(let c=0;c<e;c++){let d=n[c];if(!u[d]){for(let p=0;p<6;p++)if(!Number.isFinite(a[c*6+p])||!Number.isFinite(i[c*6+p])||!Number.isFinite(r[c*6+p])){u[d]=1;break}}}let l=12*Math.max(o.historyWindow-1,0);for(let c=0;c<e;c++)if(u[n[c]]){for(let d=0;d<6;d++)o.lastGradient[c*6+d]=0,o.lastUpdate[c*6+d]=0;for(let d=0;d<l;d++)o.older[c*l+d]=0}else{if(l>0){for(let d=l-1;d>=12;d--)o.older[c*l+d]=o.older[c*l+d-12];for(let d=0;d<6;d++)o.older[c*l+d]=o.lastGradient[c*6+d],o.older[c*l+6+d]=o.lastUpdate[c*6+d]}for(let d=0;d<6;d++)o.lastGradient[c*6+d]=a[c*6+d],o.lastUpdate[c*6+d]=i[c*6+d]}for(let c=0;c<t;c++)u[c]?(o.logScale[c*2]=o.initialLogScale[c*2],o.logScale[c*2+1]=o.initialLogScale[c*2+1]):(o.logScale[c*2]=s[c*2],o.logScale[c*2+1]=s[c*2+1])}function Bo(e,t){if(!(t>=1))return;let n=Math.log(t);for(let a=0;a<e.logScale.length;a++){let i=e.initialLogScale[a]-n,r=e.initialLogScale[a]+n;e.logScale[a]<i&&(e.logScale[a]=i),e.logScale[a]>r&&(e.logScale[a]=r)}}function ba(e,t,n,a,i,r,s,o,u,l,c,d,p){let f=tn(e,t,s),g=u===0?0:1,h=[n[0]+(i[0]*u+c[0]*g)*p,n[1]+(i[1]*u+c[1]*g)*p,n[2]+(i[2]*u+c[2]*g)*p],v=[f[0]+h[0]*p,f[1]+h[1]*p,f[2]+h[2]*p],m=zn(t,a),b=jn(m,Vn(o,m)),w=zn(t,r),y=Vn(l,[w[0]-b[0],w[1]-b[1],w[2]-b[2]]),_=mt(t,[m[0]+y[0]*p,m[1]+y[1]*p,m[2]+y[2]*p]),B=d>0?Math.exp(-d*p):1,S=[_[0]*B,_[1]*B,_[2]*B],C=wn([S[0],S[1],S[2],0],t),z=.5*p,F=ya([t[0]+C[0]*z,t[1]+C[1]*z,t[2]+C[2]*z,t[3]+C[3]*z]),x=mt(F,s);return{pos:[v[0]-x[0],v[1]-x[1],v[2]-x[2]],rot:F,linVel:h,angVel:S}}function Co(e,t,n,a,i){let r=tn(e,t,n),s=Math.hypot(i[0],i[1],i[2]),o;if(s>po){let d=1/s;o=mo([i[0]*d,i[1]*d,i[2]*d],s)}else o=ya([.5*i[0],.5*i[1],.5*i[2],1]);let u=ya(wn(o,t)),l=[r[0]+a[0],r[1]+a[1],r[2]+a[2]],c=mt(u,n);return{pos:[l[0]-c[0],l[1]-c[1],l[2]-c[2]],rot:u}}function Ao(e,t,n,a,i,r,s,o,u){if(r===0)return{force:[0,0,0],torque:[0,0,0]};let l=1/(u*u),c=tn(e,t,o),d=tn(n,a,o),p=[(d[0]-c[0])*i*l,(d[1]-c[1])*i*l,(d[2]-c[2])*i*l],f=Pa(wn(Pr(t),a));return{force:p,torque:mt(t,Vn(s,[f[0]*l,f[1]*l,f[2]*l]))}}function ko(e){return[0,-e[2],e[1],e[2],0,-e[0],-e[1],e[0],0]}function Mo(e){let t=Math.hypot(e[0],e[1],e[2]),n=ko(e),a=sr(n,n),i=t<fo?1/12:1/(t*t)-Math.cos(.5*t)/(2*t*Math.sin(.5*t));return[1+.5*n[0]+i*a[0],.5*n[1]+i*a[1],.5*n[2]+i*a[2],.5*n[3]+i*a[3],1+.5*n[4]+i*a[4],.5*n[5]+i*a[5],.5*n[6]+i*a[6],.5*n[7]+i*a[7],1+.5*n[8]+i*a[8]]}function hi(e,t,n,a){let i=wn(wn(Pr(e),t),Pr(wn(Pr(n),a)));i[3]<0&&(i=[-i[0],-i[1],-i[2],-i[3]]);let r=Pa(i),s=Mo(r);return{kappa:r,jWorld:sr(Nr(e),sr(Nr(i),_a(s)))}}function vi(e,t){return e+ti*Math.round((t-e)/ti)}function ni(e,t,n){let a=e;return n>=0&&(a=Math.min(a,n)),e-Math.max(a,t)}function ri(e){return[1-e[0]*e[0],-e[0]*e[1],-e[0]*e[2],-e[1]*e[0],1-e[1]*e[1],-e[1]*e[2],-e[2]*e[0],-e[2]*e[1],1-e[2]*e[2]]}function ai(e,t,n,a,i,r,s,o,u,l){let c=0;if((i>0||r>0)&&(c+=i*(e-n)+r*(t-a)),u>0){if(s>-1e20&&e<s){let d=u*(e-s)+l*t;d<0&&(c+=d)}else if(o<1e20&&e>o){let d=u*(e-o)+l*t;d>0&&(c+=d)}}return c}function Ro(e,t,n,a,i,r,s,o,u,l,c){if(!e.enabled)return;let d=e.parent,p=e.child,f=d>=0?[t[d*3],t[d*3+1],t[d*3+2]]:[0,0,0],g=d>=0?[n[d*4],n[d*4+1],n[d*4+2],n[d*4+3]]:[0,0,0,1],h=d>=0?[a[d*3],a[d*3+1],a[d*3+2]]:[0,0,0],v=d>=0?[i[d*4],i[d*4+1],i[d*4+2],i[d*4+3]]:[0,0,0,1],m=d>=0?[o[d*3],o[d*3+1],o[d*3+2]]:[0,0,0],b=[t[p*3],t[p*3+1],t[p*3+2]],w=[n[p*4],n[p*4+1],n[p*4+2],n[p*4+3]],y=[a[p*3],a[p*3+1],a[p*3+2]],_=[i[p*4],i[p*4+1],i[p*4+2],i[p*4+3]],B=[o[p*3],o[p*3+1],o[p*3+2]],S=Rn(f,g,e.parentAnchor,e.parentRot),C=Rn(b,w,e.childAnchor,e.childRot),z=Rn(h,v,e.parentAnchor,e.parentRot),F=Rn(y,_,e.childAnchor,e.childRot),x=d>=0?tn(f,g,m):[0,0,0],R=tn(b,w,B),M=vn(S.pos,x),k=vn(C.pos,R),D=(J,X,A)=>{d>=0&&(l[d*3]+=J[0],l[d*3+1]+=J[1],l[d*3+2]+=J[2],c[d*3]+=X[0],c[d*3+1]+=X[1],c[d*3+2]+=X[2]),l[p*3]-=J[0],l[p*3+1]-=J[1],l[p*3+2]-=J[2],c[p*3]+=A[0],c[p*3+1]+=A[1],c[p*3+2]+=A[2]};if(e.type===4){let J=vn(C.pos,S.pos),X=Math.sqrt(Mn(J,J)+1e-24),A=ni(X,e.limitLower,e.limitUpper);if(A===0)return;let $=e.linearKe*A;if(e.linearKd>0){let Z=vn(F.pos,z.pos),V=Math.sqrt(Mn(Z,Z)+1e-24);$+=e.linearKd/u*(A-ni(V,e.limitLower,e.limitUpper))}let Y=Bn(J,$/X);D(Y,d>=0?jn(M,Y):[0,0,0],jn(k,[-Y[0],-Y[1],-Y[2]]));return}let I=1/u,W=vn(C.pos,S.pos),P=Bn(vn(W,vn(F.pos,z.pos)),I),q=e.type===3?ri(mt(S.rot,e.axis)):[1,0,0,0,1,0,0,0,1],H=[0,0,0];if((e.linearKe>0||e.linearKd>0)&&(H=Bn(Vn(q,W),e.linearKe),e.linearKd>0)){let J=Vn(q,P);H=Gn(H,Bn(J,e.linearKd))}if(e.type===3){let J=mt(S.rot,e.axis),X=ai(Mn(W,J),Mn(P,J),e.targetQ,e.targetQd,e.driveKe,e.driveKd,e.limitLower,e.limitUpper,e.limitKe,e.limitKd);X!==0&&(H=Gn(H,Bn(J,X)))}let N=d>=0?jn(M,H):[0,0,0],L=jn(k,[-H[0],-H[1],-H[2]]);if(e.type!==1){let J=d>=0?[r[d*3],r[d*3+1],r[d*3+2]]:[0,0,0],X=d>=0?[s[d*4],s[d*4+1],s[d*4+2],s[d*4+3]]:[0,0,0,1],A=[r[p*3],r[p*3+1],r[p*3+2]],$=[s[p*4],s[p*4+1],s[p*4+2],s[p*4+3]],Y=Rn(J,X,e.parentAnchor,e.parentRot).rot,Z=Rn(A,$,e.childAnchor,e.childRot).rot,{kappa:V,jWorld:T}=hi(S.rot,C.rot,Y,Z),K=e.type===2?ri(e.axis):[1,0,0,0,1,0,0,0,1],G=[0,0,0],ee=null,le=()=>{if(ee)return ee;let oe=xa(S.rot,z.rot,u),ne=xa(C.rot,F.rot,u);return ee=yo(T,vn(ne,oe)),ee};if(e.angularKe>0||e.angularKd>0){let oe=Bn(Vn(K,V),e.angularKe);e.angularKd>0&&(oe=Gn(oe,Bn(Vn(K,le()),e.angularKd))),G=Vn(T,oe)}if(e.type===2){let oe=e.driveKe>0||e.driveKd>0,ne=e.limitKe>0&&(e.limitLower>-1e20||e.limitUpper<1e20);if(oe||ne){let re=ai(vi(Mn(V,e.axis)+e.restAngle,e.anglePrev),Mn(le(),e.axis),e.targetQ,e.targetQd,e.driveKe,e.driveKd,e.limitLower,e.limitUpper,e.limitKe,e.limitKd);if(re!==0){let E=Vn(T,e.axis);G=Gn(G,Bn(E,re))}}}N=Gn(N,G),L=vn(L,G)}D(H,N,L)}function Sa(e,t,n,a,i){let r=Mn(a,n),s=[a[0]-r*n[0],a[1]-r*n[1],a[2]-r*n[2]],o=Math.hypot(s[0],s[1],s[2]);if(o<=0||e<=0||t<=0)return[0,0,0];let u=e*t;if(o<i&&i>0){let c=o/i;u*=c*(2-c)}let l=-u/o;return[s[0]*l,s[1]*l,s[2]*l]}function zo(e,t,n,a){let i=a*n,r=1/n;for(let s=0;s<t.length;s++){let o=t[s];if(!o.enabled||o.type!=="plane")continue;let u=[o.p0[0],o.p0[1],o.p0[2]],l=o.p1[0],c=Bn(u,o.p1[0]-o.prevP1[0]),d=o.collisionGroup??65535,p=o.collisionMask??65535;for(let f=0;f<e.shapes.length;f++){let g=e.shapes[f],h=g.bodyIndex;if(e.bodyKinematic[h])continue;let v=e.bodyCollisionGroup[h];if((d&e.bodyCollisionMask[h])===0||(v&p)===0)continue;let m=[e.bodyPos[h*3],e.bodyPos[h*3+1],e.bodyPos[h*3+2]],b=[e.bodyRot[h*4],e.bodyRot[h*4+1],e.bodyRot[h*4+2],e.bodyRot[h*4+3]],w=[e.bodyPosPrev[h*3],e.bodyPosPrev[h*3+1],e.bodyPosPrev[h*3+2]],y=[e.bodyRotPrev[h*4],e.bodyRotPrev[h*4+1],e.bodyRotPrev[h*4+2],e.bodyRotPrev[h*4+3]],_=tn(m,b,[e.bodyCom[h*3],e.bodyCom[h*3+1],e.bodyCom[h*3+2]]),B=Rn(m,b,g.localPos,g.localRot),S=Rn(w,y,g.localPos,g.localRot),C=.5*(g.friction+o.friction),z=(F,x)=>{let R=tn(B.pos,B.rot,F),M=Bn(u,-x),k=-(Mn(R,u)-l-x-g.margin);if(k<=0)return;let D=g.ke*k,I=tn(S.pos,S.rot,F),W=Gn(R,M),P=vn(vn(W,Gn(I,M)),c),q=Mn(P,u)*r,H=D;g.kd>0&&q<0&&(H-=g.kd*q);let N=Bn(u,H),L=Sa(C,D,u,P,i),J=Gn(N,L),X=Gn(jn(vn(R,_),N),jn(vn(W,_),L));e.bodyForces[h*3]+=J[0],e.bodyForces[h*3+1]+=J[1],e.bodyForces[h*3+2]+=J[2],e.bodyTorques[h*3]+=X[0],e.bodyTorques[h*3+1]+=X[1],e.bodyTorques[h*3+2]+=X[2]};if(g.type===0)z([0,0,0],g.extents[0]);else if(g.type===2){let F=g.extents[0],x=g.extents[1];z([0,-x,0],F),z([0,x,0],F)}else{let F=g.extents[0],x=g.extents[1],R=g.extents[2];for(let M=-1;M<=1;M+=2)for(let k=-1;k<=1;k+=2)for(let D=-1;D<=1;D+=2)z([M*F,k*x,D*R],0)}}}}function Fo(e,t,n,a,i,r,s,o,u,l,c,d,p){if(e.shapes.length===0||o<=0||t===0)return;let f=u*l,g=[];for(let h=0;h<e.shapes.length;h++){let v=e.shapes[h],m=v.bodyIndex,b=[e.bodyPos[m*3],e.bodyPos[m*3+1],e.bodyPos[m*3+2]],w=[e.bodyRot[m*4],e.bodyRot[m*4+1],e.bodyRot[m*4+2],e.bodyRot[m*4+3]],y=[e.bodyPosPrev[m*3],e.bodyPosPrev[m*3+1],e.bodyPosPrev[m*3+2]],_=[e.bodyRotPrev[m*4],e.bodyRotPrev[m*4+1],e.bodyRotPrev[m*4+2],e.bodyRotPrev[m*4+3]],B=Rn(b,w,v.localPos,v.localRot),S=Rn(y,_,v.localPos,v.localRot),C=tn(b,w,[e.bodyCom[m*3],e.bodyCom[m*3+1],e.bodyCom[m*3+2]]),z;if(v.type===0)z={type:"sphere",enabled:!0,friction:v.friction,p0:B.pos,p1:[0,0,0],prevP0:S.pos,prevP1:[0,0,0],quat:B.rot,prevQuat:S.rot,radius:v.extents[0]};else if(v.type===2){let F=v.extents[1],x=tn(B.pos,B.rot,[0,-F,0]),R=tn(B.pos,B.rot,[0,F,0]),M=tn(S.pos,S.rot,[0,-F,0]),k=tn(S.pos,S.rot,[0,F,0]);z={type:"capsule",enabled:!0,friction:v.friction,p0:x,p1:R,prevP0:M,prevP1:k,quat:B.rot,prevQuat:S.rot,radius:v.extents[0]}}else z={type:"box",enabled:!0,friction:v.friction,p0:B.pos,p1:[v.extents[0],v.extents[1],v.extents[2]],prevP0:S.pos,prevP1:[v.extents[0],v.extents[1],v.extents[2]],quat:B.rot,prevQuat:S.rot,radius:0};g.push({col:z,bodyIndex:m,comW:C,bodyGroup:e.bodyCollisionGroup[m]??65535,bodyMask:e.bodyCollisionMask[m]??65535})}for(let h=0;h<t;h++){if(d&&d[h])continue;let v=p?p[h]:4294967295,m=v&65535,b=v>>>16&65535,w=n[h*3],y=n[h*3+1],_=n[h*3+2],B=r[h]>0?r[h]:s,S=i[h];for(let C=0;C<g.length;C++){let{col:z,bodyIndex:F,comW:x,bodyGroup:R,bodyMask:M}=g[C];if((m&M)===0||(R&b)===0)continue;let k=hn(z,w,y,_),D=B-k.gap;if(D<=0)continue;let I=D/B*o*D,W=I*k.nx,P=I*k.ny,q=I*k.nz,H=Math.min(S,z.friction);if(H>0){let N=[w-a[h*3]-k.dispX,y-a[h*3+1]-k.dispY,_-a[h*3+2]-k.dispZ],L=Sa(H,I,[k.nx,k.ny,k.nz],N,f);W+=L[0],P+=L[1],q+=L[2]}if(c[h*3]-=W,c[h*3+1]-=P,c[h*3+2]-=q,!e.bodyKinematic[F]){let N=w-k.gap*k.nx,L=y-k.gap*k.ny,J=_-k.gap*k.nz,X=N-x[0],A=L-x[1],$=J-x[2],Y=-W,Z=-P,V=-q;e.bodyForces[F*3]+=Y,e.bodyForces[F*3+1]+=Z,e.bodyForces[F*3+2]+=V,e.bodyTorques[F*3]+=A*V-$*Z,e.bodyTorques[F*3+1]+=$*Y-X*V,e.bodyTorques[F*3+2]+=X*Z-A*Y}}}}function Do(e,t,n,a,i,r,s,o){let u=e.shapes.length;if(u===0)return;let l=t.length/3,c=[];for(let d=0;d<u;d++){let p=e.shapes[d],f=p.bodyIndex,g=Rn([e.bodyPos[f*3],e.bodyPos[f*3+1],e.bodyPos[f*3+2]],[e.bodyRot[f*4],e.bodyRot[f*4+1],e.bodyRot[f*4+2],e.bodyRot[f*4+3]],p.localPos,p.localRot),h;if(p.type===0)h={type:"sphere",enabled:!0,friction:p.friction,p0:g.pos,p1:[0,0,0],prevP0:g.pos,prevP1:[0,0,0],quat:g.rot,prevQuat:g.rot,radius:p.extents[0]};else if(p.type===2){let v=p.extents[1],m=tn(g.pos,g.rot,[0,-v,0]),b=tn(g.pos,g.rot,[0,v,0]);h={type:"capsule",enabled:!0,friction:p.friction,p0:m,p1:b,prevP0:m,prevP1:b,quat:g.rot,prevQuat:g.rot,radius:p.extents[0]}}else h={type:"box",enabled:!0,friction:p.friction,p0:g.pos,p1:[p.extents[0],p.extents[1],p.extents[2]],prevP0:g.pos,prevP1:[p.extents[0],p.extents[1],p.extents[2]],quat:g.rot,prevQuat:g.rot,radius:0};c.push({col:h,bodyGroup:e.bodyCollisionGroup[f]??65535,bodyMask:e.bodyCollisionMask[f]??65535})}for(let d=0;d<l;d++){if(i[d]||r&&r[d]!==0)continue;let p=d*3,f=n[p],g=n[p+1],h=n[p+2];if(f*f+g*g+h*h<=0)continue;let v=s?s[d]:4294967295,m=v&65535,b=v>>>16&65535,w=t[p],y=t[p+1],_=t[p+2],B=a[d];for(let S=0;S<c.length;S++){let{col:C,bodyGroup:z,bodyMask:F}=c[S];if((m&F)===0||(z&b)===0)continue;let x=hn(C,w,y,_),R=x.gap-1e-5,M=x.nx*f+x.ny*g+x.nz*h;if(R>0&&R+M<0){let k=R/-M*o,D=k<0?0:k>1?1:k;D<B&&(B=D)}}a[d]=B}}function qo(e,t,n,a,i,r){let s=1/a;for(let o=0;o<e.attachments.length;o++){let u=e.attachments[o];if(!u.enabled||!(u.stiffness>0))continue;let l=u.vertexIndex;if(r&&r[l])continue;let c=u.bodyIndex,d=[e.bodyPos[c*3],e.bodyPos[c*3+1],e.bodyPos[c*3+2]],p=[e.bodyRot[c*4],e.bodyRot[c*4+1],e.bodyRot[c*4+2],e.bodyRot[c*4+3]],f=[e.bodyPosPrev[c*3],e.bodyPosPrev[c*3+1],e.bodyPosPrev[c*3+2]],g=[e.bodyRotPrev[c*4],e.bodyRotPrev[c*4+1],e.bodyRotPrev[c*4+2],e.bodyRotPrev[c*4+3]],h=tn(d,p,u.localPoint),v=tn(f,g,u.localPoint),m=t[l*3]-h[0],b=t[l*3+1]-h[1],w=t[l*3+2]-h[2],y=n[l*3]-v[0],_=n[l*3+1]-v[1],B=n[l*3+2]-v[2],S=-u.stiffness*m-u.damping*(m-y)*s,C=-u.stiffness*b-u.damping*(b-_)*s,z=-u.stiffness*w-u.damping*(w-B)*s;if(i[l*3]-=S,i[l*3+1]-=C,i[l*3+2]-=z,!e.bodyKinematic[c]){let F=jn(vn(h,tn(d,p,[e.bodyCom[c*3],e.bodyCom[c*3+1],e.bodyCom[c*3+2]])),[-S,-C,-z]);e.bodyForces[c*3]-=S,e.bodyForces[c*3+1]-=C,e.bodyForces[c*3+2]-=z,e.bodyTorques[c*3]+=F[0],e.bodyTorques[c*3+1]+=F[1],e.bodyTorques[c*3+2]+=F[2]}}}function ii(e,t,n,a){let i=e.numBodies;for(let r=0;r<i;r++)e.bodyKinematic[r]||(e.bodyPosPrev[r*3]=e.bodyPos[r*3],e.bodyPosPrev[r*3+1]=e.bodyPos[r*3+1],e.bodyPosPrev[r*3+2]=e.bodyPos[r*3+2],e.bodyRotPrev[r*4]=e.bodyRot[r*4],e.bodyRotPrev[r*4+1]=e.bodyRot[r*4+1],e.bodyRotPrev[r*4+2]=e.bodyRot[r*4+2],e.bodyRotPrev[r*4+3]=e.bodyRot[r*4+3]);for(let r=0;r<e.joints.length;r++){let s=e.joints[r];if(s.type!==2||!s.enabled)continue;let o=s.parent,u=s.child,l=o>=0?[e.bodyRot[o*4],e.bodyRot[o*4+1],e.bodyRot[o*4+2],e.bodyRot[o*4+3]]:[0,0,0,1],c=[e.bodyRot[u*4],e.bodyRot[u*4+1],e.bodyRot[u*4+2],e.bodyRot[u*4+3]],d=o>=0?[e.bodyRotRest[o*4],e.bodyRotRest[o*4+1],e.bodyRotRest[o*4+2],e.bodyRotRest[o*4+3]]:[0,0,0,1],p=[e.bodyRotRest[u*4],e.bodyRotRest[u*4+1],e.bodyRotRest[u*4+2],e.bodyRotRest[u*4+3]],{kappa:f}=hi(wn(l,s.parentRot),wn(c,s.childRot),wn(d,s.parentRot),wn(p,s.childRot));s.anglePrev=vi(Mn(f,s.axis)+s.restAngle,s.anglePrev)}for(let r=0;r<i;r++){let s=[e.bodyPos[r*3],e.bodyPos[r*3+1],e.bodyPos[r*3+2]],o=[e.bodyRot[r*4],e.bodyRot[r*4+1],e.bodyRot[r*4+2],e.bodyRot[r*4+3]];if(e.bodyKinematic[r]){e.bodyInertiaPos[r*3]=s[0],e.bodyInertiaPos[r*3+1]=s[1],e.bodyInertiaPos[r*3+2]=s[2],e.bodyInertiaRot[r*4]=o[0],e.bodyInertiaRot[r*4+1]=o[1],e.bodyInertiaRot[r*4+2]=o[2],e.bodyInertiaRot[r*4+3]=o[3];continue}let u=[e.bodyLinVel[r*3],e.bodyLinVel[r*3+1],e.bodyLinVel[r*3+2]],l=[e.bodyAngVel[r*3],e.bodyAngVel[r*3+1],e.bodyAngVel[r*3+2]],c=[e.bodyExtForce[r*3],e.bodyExtForce[r*3+1],e.bodyExtForce[r*3+2]],d=[e.bodyExtTorque[r*3],e.bodyExtTorque[r*3+1],e.bodyExtTorque[r*3+2]],p=[e.bodyCom[r*3],e.bodyCom[r*3+1],e.bodyCom[r*3+2]],f=Array.from(e.bodyInertia.subarray(r*9,r*9+9)),g=Array.from(e.bodyInvInertia.subarray(r*9,r*9+9)),h=e.bodyInvMass[r],v=ba(s,o,u,l,c,d,p,f,h,g,t,e.bodyAngDamping[r],n);e.bodyInertiaPos[r*3]=v.pos[0],e.bodyInertiaPos[r*3+1]=v.pos[1],e.bodyInertiaPos[r*3+2]=v.pos[2],e.bodyInertiaRot[r*4]=v.rot[0],e.bodyInertiaRot[r*4+1]=v.rot[1],e.bodyInertiaRot[r*4+2]=v.rot[2],e.bodyInertiaRot[r*4+3]=v.rot[3];let m=v.pos,b=v.rot;if(a==="adaptive"){let w=e.adaptiveScale[r],y=ba(s,o,u,l,c,d,p,f,h,g,[t[0]*w,t[1]*w,t[2]*w],e.bodyAngDamping[r],n);m=y.pos,b=y.rot}else if(a==="inertial"){let w=ba(s,o,u,l,[0,0,0],[0,0,0],p,f,h,g,[0,0,0],e.bodyAngDamping[r],n);m=w.pos,b=w.rot}e.bodyPos[r*3]=m[0],e.bodyPos[r*3+1]=m[1],e.bodyPos[r*3+2]=m[2],e.bodyRot[r*4]=b[0],e.bodyRot[r*4+1]=b[1],e.bodyRot[r*4+2]=b[2],e.bodyRot[r*4+3]=b[3]}}function si(e,t,n,a){let i=e.numBodies;for(let r=0;r<i;r++){if(e.bodyKinematic[r]){e.bodyForces[r*3]=0,e.bodyForces[r*3+1]=0,e.bodyForces[r*3+2]=0,e.bodyTorques[r*3]=0,e.bodyTorques[r*3+1]=0,e.bodyTorques[r*3+2]=0;continue}let s=Array.from(e.bodyInertia.subarray(r*9,r*9+9)),{force:o,torque:u}=Ao([e.bodyPos[r*3],e.bodyPos[r*3+1],e.bodyPos[r*3+2]],[e.bodyRot[r*4],e.bodyRot[r*4+1],e.bodyRot[r*4+2],e.bodyRot[r*4+3]],[e.bodyInertiaPos[r*3],e.bodyInertiaPos[r*3+1],e.bodyInertiaPos[r*3+2]],[e.bodyInertiaRot[r*4],e.bodyInertiaRot[r*4+1],e.bodyInertiaRot[r*4+2],e.bodyInertiaRot[r*4+3]],e.bodyMass[r],e.bodyInvMass[r],s,[e.bodyCom[r*3],e.bodyCom[r*3+1],e.bodyCom[r*3+2]],n);e.bodyForces[r*3]=o[0],e.bodyForces[r*3+1]=o[1],e.bodyForces[r*3+2]=o[2],e.bodyTorques[r*3]=u[0],e.bodyTorques[r*3+1]=u[1],e.bodyTorques[r*3+2]=u[2]}for(let r=0;r<e.joints.length;r++)Ro(e.joints[r],e.bodyPos,e.bodyRot,e.bodyPosPrev,e.bodyRotPrev,e.bodyPosRest,e.bodyRotRest,e.bodyCom,n,e.bodyForces,e.bodyTorques);zo(e,t,n,a),e.rigidContactEnabled&&e.activeContacts.length>0&&no(e,e.activeContacts,t,n,a)}function oi(e,t,n){let a=e.numBodies;n&&((e.historyAtStepStart==="clear"||e.historyAtStepStart==="keep_scale")&&(e.history.lastGradient.fill(0),e.history.lastUpdate.fill(0),e.history.older.fill(0)),(e.historyAtStepStart==="clear"||e.historyAtStepStart==="reset_scale")&&e.history.logScale.set(e.history.initialLogScale),Bo(e.history,e.scaleCarryRatio));for(let l=0;l<a;l++)e.bodyKinematic[l]&&(e.bodyForces[l*3]=0,e.bodyForces[l*3+1]=0,e.bodyForces[l*3+2]=0,e.bodyTorques[l*3]=0,e.bodyTorques[l*3+1]=0,e.bodyTorques[l*3+2]=0);xo(a,e.bodyRot,e.history);for(let l=0;l<a;l++){if(e.bodyKinematic[l]){for(let f=0;f<6;f++)e.gradBodyFrame[l*6+f]=0;continue}let c=[e.history.rotation[l*4],e.history.rotation[l*4+1],e.history.rotation[l*4+2],e.history.rotation[l*4+3]],d=zn(c,[e.bodyForces[l*3],e.bodyForces[l*3+1],e.bodyForces[l*3+2]]),p=zn(c,[e.bodyTorques[l*3],e.bodyTorques[l*3+1],e.bodyTorques[l*3+2]]);e.gradBodyFrame[l*6]=-d[0],e.gradBodyFrame[l*6+1]=-d[1],e.gradBodyFrame[l*6+2]=-d[2],e.gradBodyFrame[l*6+3]=-p[0],e.gradBodyFrame[l*6+4]=-p[1],e.gradBodyFrame[l*6+5]=-p[2]}let{features:i}=wo(a,e.numObjects,e.bodyObject,e.bodyKinematic,e.gradBodyFrame,e.history.lastGradient,e.history.lastUpdate,e.history.older,e.history.historyWindow),{direction:r,newLogScale:s}=Po(t,e.graph,e.numGroups,e.bodyGroup,i,e.history.logScale),{keptDirection:o,proposedWorld:u}=_o(a,e.history.rotation,e.bodyKinematic,e.bodyGroup,r,s);for(let l=0;l<a;l++){if(e.bodyKinematic[l])continue;let c=!0;for(let p=0;p<6;p++)if(!Number.isFinite(u[l*6+p])){c=!1;break}if(!c)continue;let d=Co([e.bodyPos[l*3],e.bodyPos[l*3+1],e.bodyPos[l*3+2]],[e.bodyRot[l*4],e.bodyRot[l*4+1],e.bodyRot[l*4+2],e.bodyRot[l*4+3]],[e.bodyCom[l*3],e.bodyCom[l*3+1],e.bodyCom[l*3+2]],[u[l*6],u[l*6+1],u[l*6+2]],[u[l*6+3],u[l*6+4],u[l*6+5]]);e.bodyPos[l*3]=d.pos[0],e.bodyPos[l*3+1]=d.pos[1],e.bodyPos[l*3+2]=d.pos[2],e.bodyRot[l*4]=d.rot[0],e.bodyRot[l*4+1]=d.rot[1],e.bodyRot[l*4+2]=d.rot[2],e.bodyRot[l*4+3]=d.rot[3]}So(a,e.numGroups,e.bodyGroup,e.gradBodyFrame,o,u,s,e.history)}function li(e,t,n){let a=e.numBodies,i=Mn(t,t),r=1/n;for(let s=0;s<a;s++){let o=[e.bodyPos[s*3],e.bodyPos[s*3+1],e.bodyPos[s*3+2]],u=[e.bodyRot[s*4],e.bodyRot[s*4+1],e.bodyRot[s*4+2],e.bodyRot[s*4+3]],l=[e.bodyPosPrev[s*3],e.bodyPosPrev[s*3+1],e.bodyPosPrev[s*3+2]],c=[e.bodyRotPrev[s*4],e.bodyRotPrev[s*4+1],e.bodyRotPrev[s*4+2],e.bodyRotPrev[s*4+3]],d=[e.bodyCom[s*3],e.bodyCom[s*3+1],e.bodyCom[s*3+2]],p=Bn(vn(tn(o,u,d),tn(l,c,d)),r);if(!e.bodyKinematic[s]&&i>0){let g=(p[0]-e.bodyLinVel[s*3])*r,h=(p[1]-e.bodyLinVel[s*3+1])*r,v=(p[2]-e.bodyLinVel[s*3+2])*r,m=(g*t[0]+h*t[1]+v*t[2])/i;e.adaptiveScale[s]=Math.max(0,Math.min(1,m))}else e.bodyKinematic[s]&&(e.adaptiveScale[s]=0);let f=xa(u,c,n);e.bodyLinVel[s*3]=p[0],e.bodyLinVel[s*3+1]=p[1],e.bodyLinVel[s*3+2]=p[2],e.bodyAngVel[s*3]=f[0],e.bodyAngVel[s*3+1]=f[1],e.bodyAngVel[s*3+2]=f[2],e.bodyPosPrev[s*3]=o[0],e.bodyPosPrev[s*3+1]=o[1],e.bodyPosPrev[s*3+2]=o[2],e.bodyRotPrev[s*4]=u[0],e.bodyRotPrev[s*4+1]=u[1],e.bodyRotPrev[s*4+2]=u[2],e.bodyRotPrev[s*4+3]=u[3]}}function Ba(e){if(!Number.isFinite(e.density)||e.density<=0)throw new ye(`Cloth material density must be finite and > 0 (got ${e.density}).`);if(!Number.isFinite(e.triKe)||e.triKe<0)throw new ye(`Cloth material triKe must be finite and >= 0 (got ${e.triKe}).`);if(!Number.isFinite(e.triKa)||e.triKa<0)throw new ye(`Cloth material triKa must be finite and >= 0 (got ${e.triKa}).`);if(!Number.isFinite(e.edgeKe)||e.edgeKe<0)throw new ye(`Cloth material edgeKe must be finite and >= 0 (got ${e.edgeKe}).`);if(!Number.isFinite(e.friction)||e.friction<0)throw new ye(`Cloth material friction must be finite and >= 0 (got ${e.friction}).`);if(e.clothFriction!==void 0&&(!Number.isFinite(e.clothFriction)||e.clothFriction<0))throw new ye(`Cloth material clothFriction must be >= 0 (got ${e.clothFriction}).`);if(e.dampingRate!==void 0&&(!Number.isFinite(e.dampingRate)||e.dampingRate<0))throw new ye(`Cloth material dampingRate must be >= 0 (got ${e.dampingRate}).`);if(e.strainDamping!==void 0&&(!Number.isFinite(e.strainDamping)||e.strainDamping<0))throw new ye(`Cloth material strainDamping must be >= 0 (got ${e.strainDamping}).`);if(e.contactRadius!==void 0&&(!Number.isFinite(e.contactRadius)||e.contactRadius<0))throw new ye(`Cloth material contactRadius must be >= 0 (got ${e.contactRadius}).`)}function Ca(e){if(!Number.isFinite(e.density)||e.density<=0)throw new ye(`SoftBody density must be finite and > 0 (got ${e.density}).`);if(!Number.isFinite(e.youngModulus)||e.youngModulus<=0)throw new ye(`SoftBody youngModulus must be finite and > 0 (got ${e.youngModulus}).`);if(!Number.isFinite(e.poissonRatio)||e.poissonRatio<=-1||e.poissonRatio>=.4999)throw new ye(`SoftBody poissonRatio must lie in (-1, 0.4999) (got ${e.poissonRatio}).`);if(!Number.isFinite(e.friction)||e.friction<0)throw new ye(`SoftBody friction must be finite and >= 0 (got ${e.friction}).`);if(e.clothFriction!==void 0&&(!Number.isFinite(e.clothFriction)||e.clothFriction<0))throw new ye(`SoftBody clothFriction must be >= 0 (got ${e.clothFriction}).`);if(e.dampingRate!==void 0&&(!Number.isFinite(e.dampingRate)||e.dampingRate<0))throw new ye(`SoftBody dampingRate must be >= 0 (got ${e.dampingRate}).`);if(e.strainDamping!==void 0&&(!Number.isFinite(e.strainDamping)||e.strainDamping<0))throw new ye(`SoftBody strainDamping must be >= 0 (got ${e.strainDamping}).`);if(e.contactRadius!==void 0&&(!Number.isFinite(e.contactRadius)||e.contactRadius<0))throw new ye(`SoftBody contactRadius must be >= 0 (got ${e.contactRadius}).`)}function mi(e,t){let n=[];(e.length%3!=0||e.length===0)&&n.push({kind:"non_finite",elementIndex:0,message:`positions length (${e.length}) must be a positive multiple of 3.`}),(t.length%3!=0||t.length===0)&&n.push({kind:"degenerate_triangle",elementIndex:0,message:`triangles length (${t.length}) must be a positive multiple of 3.`});let a=Math.floor(e.length/3),i=Math.floor(t.length/3);for(let o=0;o<e.length&&!(!Number.isFinite(e[o])&&(n.push({kind:"non_finite",elementIndex:Math.floor(o/3),message:`Vertex ${Math.floor(o/3)} has non-finite coordinate at component ${o%3}.`}),n.length>=32));o++);let r=new Map,s=new Uint8Array(a);for(let o=0;o<i;o++){let u=t[o*3],l=t[o*3+1],c=t[o*3+2];if(u>=a||l>=a||c>=a){n.push({kind:"index_out_of_bounds",elementIndex:o,message:`Triangle ${o} references vertex index >= ${a} (${u}, ${l}, ${c}).`});continue}if(u===l||l===c||c===u){n.push({kind:"duplicate_vertex_index",elementIndex:o,message:`Triangle ${o} has duplicate vertex indices (${u}, ${l}, ${c}).`});continue}s[u]=1,s[l]=1,s[c]=1;let d=e[l*3]-e[u*3],p=e[l*3+1]-e[u*3+1],f=e[l*3+2]-e[u*3+2],g=e[c*3]-e[u*3],h=e[c*3+1]-e[u*3+1],v=e[c*3+2]-e[u*3+2],m=p*v-f*h,b=f*g-d*v,w=d*h-p*g,y=.5*Math.hypot(m,b,w);y>1e-12||n.push({kind:"degenerate_triangle",elementIndex:o,message:`Triangle ${o} has degenerate rest area (${y}). Remove zero-area faces or weld duplicate vertices.`});let _=[[u,l],[l,c],[c,u]];for(let[B,S]of _){let C=B<S?B:S,z=B<S?S:B,F=C*a+z,x=(r.get(F)??0)+1;r.set(F,x),x===3&&n.push({kind:"non_manifold_edge",elementIndex:o,message:`Edge (${C}, ${z}) belongs to > 2 triangles (non-manifold cloth topology).`})}if(n.length>=64)break}if(n.length<64)for(let o=0;o<a&&!(s[o]===0&&(n.push({kind:"unreferenced_vertex",elementIndex:o,message:`Vertex ${o} is not referenced by any triangle (zero mass).`}),n.length>=64));o++);return{valid:n.length===0,vertexCount:a,elementCount:i,issues:n}}function bi(e,t){let n=[];(e.length%3!=0||e.length===0)&&n.push({kind:"non_finite",elementIndex:0,message:`positions length (${e.length}) must be a positive multiple of 3.`}),(t.length%4!=0||t.length===0)&&n.push({kind:"degenerate_tetrahedron",elementIndex:0,message:`tetrahedra length (${t.length}) must be a positive multiple of 4.`});let a=Math.floor(e.length/3),i=Math.floor(t.length/4);for(let s=0;s<e.length&&!(!Number.isFinite(e[s])&&(n.push({kind:"non_finite",elementIndex:Math.floor(s/3),message:`Vertex ${Math.floor(s/3)} has non-finite coordinate at component ${s%3}.`}),n.length>=32));s++);let r=new Uint8Array(a);for(let s=0;s<i;s++){let o=t[s*4],u=t[s*4+1],l=t[s*4+2],c=t[s*4+3];if(o>=a||u>=a||l>=a||c>=a){n.push({kind:"index_out_of_bounds",elementIndex:s,message:`Tetrahedron ${s} references vertex index >= ${a} (${o}, ${u}, ${l}, ${c}).`});continue}if(o===u||o===l||o===c||u===l||u===c||l===c){n.push({kind:"duplicate_vertex_index",elementIndex:s,message:`Tetrahedron ${s} has duplicate vertex indices (${o}, ${u}, ${l}, ${c}).`});continue}r[o]=1,r[u]=1,r[l]=1,r[c]=1;let d=e[u*3]-e[o*3],p=e[u*3+1]-e[o*3+1],f=e[u*3+2]-e[o*3+2],g=e[l*3]-e[o*3],h=e[l*3+1]-e[o*3+1],v=e[l*3+2]-e[o*3+2],m=e[c*3]-e[o*3],b=e[c*3+1]-e[o*3+1],w=e[c*3+2]-e[o*3+2],y=h*w-v*b,_=v*m-g*w,B=g*b-h*m,S=(d*y+p*_+f*B)/6;if(S<-1e-14?n.push({kind:"inverted_tetrahedron",elementIndex:s,message:`Tetrahedron ${s} has negative signed rest volume (${S.toExponential(3)}). Fix winding or set fixInvertedRestTets: true.`}):S>1e-14||n.push({kind:"degenerate_tetrahedron",elementIndex:s,message:`Tetrahedron ${s} has near-zero rest volume (${S.toExponential(3)}).`}),n.length>=64)break}if(n.length<64)for(let s=0;s<a&&!(r[s]===0&&(n.push({kind:"unreferenced_vertex",elementIndex:s,message:`Vertex ${s} does not belong to any tetrahedron (zero mass).`}),n.length>=64));s++);return{valid:n.length===0,vertexCount:a,elementCount:i,issues:n}}function yi(e,t="mesh"){if(!e.valid){let n=e.issues.slice(0,5).map(a=>`  - [${a.kind}] elem ${a.elementIndex}: ${a.message}`).join(`
`);throw new na(`Invalid ${t} (${e.issues.length} issue${e.issues.length===1?"":"s"}):
${n}`,e.issues)}}function Zn(e,t){let n=e.length/2,a=new Uint32Array(t);a.fill(1);for(let o=0;o<n;o++){let u=e[o*2],l=e[o*2+1];a[u]++,a[l]++}let i=new Uint32Array(t+1);for(let o=0;o<t;o++)i[o+1]=i[o]+a[o];let r=new Uint32Array(i[t]),s=i.slice(0,t);for(let o=0;o<n;o++){let u=e[o*2],l=e[o*2+1];r[s[l]++]=u,r[s[u]++]=l}for(let o=0;o<t;o++)r[s[o]++]=o;for(let o=0;o<t;o++)r.subarray(i[o],i[o+1]).sort();return{rowPtr:i,colIndices:r}}function jr(e,t,n){let a=e.length/t,i=new Uint32Array(n);for(let u=0;u<e.length;u++)i[e[u]]++;let r=new Uint32Array(n+1);for(let u=0;u<n;u++)r[u+1]=r[u]+i[u];let s=new Uint32Array(r[n]),o=r.slice(0,n);for(let u=0;u<a;u++){let l=u*t;for(let c=0;c<t;c++){let d=e[l+c];s[o[d]++]=l+c}}return{rowPtr:r,colIndices:s}}function Io(e,t,n,a,i){let r=e[t*3],s=e[t*3+1],o=e[t*3+2],u=e[n*3],l=e[n*3+1],c=e[n*3+2],d=e[a*3],p=e[a*3+1],f=e[a*3+2],g=e[i*3],h=e[i*3+1],v=e[i*3+2],m=d-r,b=p-s,w=f-o,y=g-r,_=h-s,B=v-o,S=g-u,C=h-l,z=v-c,F=d-u,x=p-l,R=f-c,M=b*B-w*_,k=w*y-m*B,D=m*_-b*y,I=C*R-z*x,W=z*F-S*R,P=S*x-C*F,q=g-d,H=h-p,N=v-f,L=Math.hypot(M,k,D),J=Math.hypot(I,W,P),X=Math.hypot(q,H,N);if(L<1e-6||J<1e-6||X<1e-6)return 0;let A=M/L,$=k/L,Y=D/L,Z=I/J,V=W/J,T=P/J,K=q/X,G=H/X,ee=N/X,le=$*T-Y*V,oe=Y*Z-A*T,ne=A*V-$*Z,re=A*Z+$*V+Y*T,E=K*le+G*oe+ee*ne;return Math.atan2(E,re)}function xi(e,t,n=!1){let a=mi(e,t);yi(a,"cloth mesh");let i=a.vertexCount,r=a.elementCount,s=new Uint32Array(t),o=new Float32Array(r*4),u=new Float32Array(r),l=new Float32Array(i),c=new Map;for(let y=0;y<r;y++){let _=s[y*3],B=s[y*3+1],S=s[y*3+2],C=e[B*3]-e[_*3],z=e[B*3+1]-e[_*3+1],F=e[B*3+2]-e[_*3+2],x=e[S*3]-e[_*3],R=e[S*3+1]-e[_*3+1],M=e[S*3+2]-e[_*3+2],k=z*M-F*R,D=F*x-C*M,I=C*R-z*x,W=Math.hypot(k,D,I),P=.5*W;u[y]=P;let q=P/3;l[_]+=q,l[B]+=q,l[S]+=q;let H=Math.hypot(C,z,F),N=C/H,L=z/H,J=F/H,X=k/W,A=D/W,$=I/W,Y=A*J-$*L,Z=$*N-X*J,V=X*L-A*N,T=Math.hypot(Y,Z,V);Y/=T,Z/=T,V/=T;let K=N*C+L*z+J*F,G=N*x+L*R+J*M,ee=Y*C+Z*z+V*F,le=Y*x+Z*R+V*M,oe=1/(K*le-G*ee);o[y*4]=le*oe,o[y*4+1]=-G*oe,o[y*4+2]=-ee*oe,o[y*4+3]=K*oe;let ne=[[_,B],[B,S],[S,_]];for(let[re,E]of ne){let O=re<E?re:E,j=re<E?E:re,te=O*i+j,ie=c.get(te);ie===void 0?c.set(te,[O,j,y,-1]):ie[3]=y}}let d=Array.from(c.values()).sort((y,_)=>y[0]===_[0]?y[1]-_[1]:y[0]-_[0]),p=d.length,f=new Uint32Array(p*2),g=new Float32Array(p),h=[];for(let y=0;y<p;y++){let[_,B,S,C]=d[y];f[y*2]=_,f[y*2+1]=B;let z=Math.hypot(e[B*3]-e[_*3],e[B*3+1]-e[_*3+1],e[B*3+2]-e[_*3+2]);if(g[y]=z,C>=0){let F=M=>{let k=s[M*3],D=s[M*3+1],I=s[M*3+2];return k!==_&&k!==B?k:D!==_&&D!==B?D:I},x=F(S),R=F(C);h.push([x,R,_,B,z])}}let v=h.length,m=new Uint32Array(v*4),b=new Float32Array(v),w=new Float32Array(v);for(let y=0;y<v;y++){let[_,B,S,C,z]=h[y];m[y*4]=_,m[y*4+1]=B,m[y*4+2]=S,m[y*4+3]=C,b[y]=z,w[y]=n?Io(e,_,B,S,C):0}return{numVertices:i,numFaces:r,numEdges:p,numHinges:v,faces:s,edges:f,restEdgeLength:g,hinges:m,hingeRestLength:b,hingeRestAngle:w,dmInv:o,faceArea:u,vertexArea:l,graphEdges:f}}function Wo(e,t,n,a,i,r,s,o,u){let l=i*u-r*o,c=-(a*u-r*s),d=a*o-i*s,p=e*l+t*c+n*d,f=1/p,g=-(t*u-n*o),h=e*u-n*s,v=-(e*o-t*s),m=t*r-n*i,b=-(e*r-n*a),w=e*i-t*a;return[p,l*f,g*f,m*f,c*f,h*f,b*f,d*f,v*f,w*f]}function wi(e,t,n=!1){let a=new Uint32Array(t),i=Math.floor(a.length/4),r=Math.floor(e.length/3);if(n)for(let B=0;B<i;B++){let S=a[B*4],C=a[B*4+1],z=a[B*4+2],F=a[B*4+3];if(S>=r||C>=r||z>=r||F>=r)continue;let x=e[C*3]-e[S*3],R=e[C*3+1]-e[S*3+1],M=e[C*3+2]-e[S*3+2],k=e[z*3]-e[S*3],D=e[z*3+1]-e[S*3+1],I=e[z*3+2]-e[S*3+2],W=e[F*3]-e[S*3],P=e[F*3+1]-e[S*3+1],q=e[F*3+2]-e[S*3+2];x*(D*q-I*P)+R*(I*W-k*q)+M*(k*P-D*W)<0&&(a[B*4+1]=z,a[B*4+2]=C)}yi(bi(e,a),"tetrahedral mesh");let s=new Float32Array(i*9),o=new Float32Array(i),u=new Float32Array(r),l=new Map,c=new Map,d=[[0,2,1],[0,3,2],[0,1,3],[1,2,3]],p=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];for(let B=0;B<i;B++){let S=[a[B*4],a[B*4+1],a[B*4+2],a[B*4+3]],C=S[0],z=S[1],F=S[2],x=S[3],R=e[z*3]-e[C*3],M=e[z*3+1]-e[C*3+1],k=e[z*3+2]-e[C*3+2],D=e[F*3]-e[C*3],I=e[F*3+1]-e[C*3+1],W=e[F*3+2]-e[C*3+2],[P,q,H,N,L,J,X,A,$,Y]=Wo(R,D,e[x*3]-e[C*3],M,I,e[x*3+1]-e[C*3+1],k,W,e[x*3+2]-e[C*3+2]),Z=P/6;o[B]=Z;let V=Z*.25;u[C]+=V,u[z]+=V,u[F]+=V,u[x]+=V;let T=B*9;s[T]=q,s[T+1]=H,s[T+2]=N,s[T+3]=L,s[T+4]=J,s[T+5]=X,s[T+6]=A,s[T+7]=$,s[T+8]=Y;for(let[K,G,ee]of d){let le=S[K],oe=S[G],ne=S[ee],re=[le,oe,ne].sort((j,te)=>j-te),E=`${re[0]}_${re[1]}_${re[2]}`,O=l.get(E);O===void 0?l.set(E,{tri:[le,oe,ne],count:1}):O.count++}for(let[K,G]of p){let ee=S[K],le=S[G],oe=ee<le?ee:le,ne=ee<le?le:ee,re=oe*r+ne;c.has(re)||c.set(re,[oe,ne])}}let f=[],g=new Uint8Array(r),h=new Map;for(let B of l.values())if(B.count===1){let[S,C,z]=B.tri;f.push(B.tri),g[S]=1,g[C]=1,g[z]=1;let F=[[S,C],[C,z],[z,S]];for(let[x,R]of F){let M=x<R?x:R,k=x<R?R:x,D=M*r+k;h.has(D)||h.set(D,[M,k])}}let v=new Uint32Array(f.length*3);for(let B=0;B<f.length;B++)v[B*3]=f[B][0],v[B*3+1]=f[B][1],v[B*3+2]=f[B][2];let m=Array.from(h.values()).sort((B,S)=>B[0]===S[0]?B[1]-S[1]:B[0]-S[0]),b=new Uint32Array(m.length*2);for(let B=0;B<m.length;B++)b[B*2]=m[B][0],b[B*2+1]=m[B][1];let w=[];for(let B=0;B<r;B++)g[B]&&w.push(B);let y=Array.from(c.values()).sort((B,S)=>B[0]===S[0]?B[1]-S[1]:B[0]-S[0]),_=new Uint32Array(y.length*2);for(let B=0;B<y.length;B++)_[B*2]=y[B][0],_[B*2+1]=y[B][1];return{numVertices:r,numTets:i,numSurfaceFaces:f.length,numSurfaceEdges:m.length,tets:a,tetDmInv:s,tetVolume:o,vertexVolume:u,surfaceFaces:v,surfaceEdges:b,surfaceVertexIds:new Uint32Array(w),graphEdges:_}}async function Pi(e){let t=(typeof navigator<"u"?navigator:void 0)?.gpu;if(!t)throw new Dr("navigator.gpu is not available in this browser/runtime.");let n=await t.requestAdapter({powerPreference:"high-performance"});if(!n)throw new Dr("No WebGPU GPUAdapter could be acquired.");let a=n.features.has("shader-f16"),i=[];e&&a&&i.push("shader-f16");let r=await n.requestDevice({requiredFeatures:i});return{device:r,supportsF16:r.features.has("shader-f16")}}var To=113672;function Aa(e){if(e.length!==113574)throw Error(`packWeightsForGpu expected deformable-v1 weights of length ${qr}, got ${e.length}.`);let t=new Float32Array(To);t.set(e.subarray(0,tt.dir2W),0);let n=[[tt.inputEnc0W,96,9],[tt.inputEnc2W,96,96],[tt.projW,96,96],[tt.mlp2W,96,384],[tt.dir0W,96,96]];for(let[r,s,o]of n)for(let u=0;u<s;u++)for(let l=0;l<o;l++)t[r+l*s+u]=e[r+u*o+l];let a=tt.mlp0W;for(let r=0;r<4;r++)for(let s=0;s<96;s++)for(let o=0;o<96;o++){let u=r*96+o;t[a+r*9216+s*96+o]=e[a+u*96+s]}let i=tt.dir2W;for(let r=0;r<96;r++)t[i+r*4+0]=e[i+0+r],t[i+r*4+1]=e[i+96+r],t[i+r*4+2]=e[i+192+r],t[i+r*4+3]=0;t[104064]=e[tt.dir2B+0],t[104065]=e[tt.dir2B+1],t[104066]=e[tt.dir2B+2],t[104067]=0;for(let r=0;r<96;r++)for(let s=0;s<96;s++)t[104068+s*96+r]=e[tt.scale0W+r*96+s];t.set(e.subarray(tt.scale0B,tt.scale0B+96),113284);for(let r=0;r<3;r++)for(let s=0;s<96;s++)t[113380+s*3+r]=e[tt.scale2W+r*96+s];return t[113668]=e[tt.scale2B+0],t[113669]=e[tt.scale2B+1],t[113670]=e[tt.scale2B+2],t[113671]=0,t}function _i(e){let t=Aa(e);return la(t)}function Si(e){let t=new Float32Array(aa);t.set(e);let n=Ir,a=[[n.inputEnc0W,192,42],[n.inputEnc2W,192,192],[n.projW,192,192],[n.mlp0W,768,192],[n.mlp2W,192,768],[n.dir0W,192,192],[n.scale0W,192,192]];for(let[i,r,s]of a)for(let o=0;o<r;o++){let u=i+o*s;for(let l=0;l<s;l++)t[i+l*r+o]=e[u+l]}return t}var Eo=114051;function Bi(e){let t=new Float32Array(Eo*4),n=Ir,a=(r,s,o,u)=>{let l=Math.ceil(u/4);for(let c=0;c<l;c++){let d=c*4;for(let p=0;p<o;p++){let f=(r+c*o+p)*4,g=s+p*u;for(let h=0;h<4;h++){let v=d+h;t[f+h]=v<u?e[g+v]:0}}}},i=(r,s,o)=>{t.set(e.subarray(s,s+o),r*4)};a(0,n.inputEnc0W,192,42),i(2112,n.inputEnc0B,192),a(2160,n.inputEnc2W,192,192),i(11376,n.inputEnc2B,192),i(11424,n.norm1W,192),i(11472,n.norm1B,192),a(11520,n.projW,192,192),i(20736,n.projB,192),i(20784,n.norm2W,192),i(20832,n.norm2B,192);for(let r=0;r<48;r++){let s=r*4;for(let o=0;o<4;o++)for(let u=0;u<192;u++){let l=u*4+o,c=(20880+(r*4+o)*192+u)*4,d=n.mlp0W+l*192+s;t[c+0]=e[d+0],t[c+1]=e[d+1],t[c+2]=e[d+2],t[c+3]=e[d+3]}}i(57744,n.mlp0B,768),a(57936,n.mlp2W,192,768),i(94800,n.mlp2B,192),i(94848,n.outNormW,192),i(94896,n.outNormB,192),a(94944,n.dir0W,192,192),i(104160,n.dir0B,192);for(let r=0;r<192;r++){let s=(104208+r)*4;t[s+0]=e[n.dir2W+0+r],t[s+1]=e[n.dir2W+192+r],t[s+2]=e[n.dir2W+384+r],t[s+3]=e[n.dir2W+576+r];let o=(104400+r)*4;t[o+0]=e[n.dir2W+768+r],t[o+1]=e[n.dir2W+960+r]}i(104592,n.dir2B,6),a(104594,n.scale0W,192,192),i(113810,n.scale0B,192);for(let r=0;r<192;r++){let s=(113858+r)*4;t[s+0]=e[n.scale2W+0+r],t[s+1]=e[n.scale2W+192+r]}return i(114050,n.scale2B,2),la(t)}function Cn(e){let t=e+3&-4;return Math.max(16,t)}function Rt(e,t,n,a=0){return e.createBuffer({label:t,size:Cn(n),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC|a})}function At(e,t,n,a=0){let i=Cn(n.byteLength),r=e.createBuffer({label:t,size:i,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC|a,mappedAtCreation:!0});return new Uint8Array(r.getMappedRange()).set(new Uint8Array(n.buffer,n.byteOffset,n.byteLength)),r.unmap(),r}function Lo(e){if(!e)return[0,0,0,1];let t=Math.hypot(e[0],e[1],e[2],e[3]);return t>1e-12?[e[0]/t,e[1]/t,e[2]/t,e[3]/t]:[0,0,0,1]}function Vo(e){if(e.type==="sphere"){let f=e.radius,g=4/3*Math.PI*f*f*f,h=.4*f*f;return{vol:g,diagOverMass:[h,h,h]}}if(e.type==="box"){let[f,g,h]=e.halfExtents,v=2*f,m=2*g,b=2*h;return{vol:v*m*b,diagOverMass:[(m*m+b*b)/12,(v*v+b*b)/12,(v*v+m*m)/12]}}let t=e.radius,n=2*e.halfHeight,a=Math.PI*t*t*n,i=4/3*Math.PI*t*t*t,r=a+i;if(!(r>1e-18))return{vol:1e-9,diagOverMass:[1e-4,1e-4,1e-4]};let s=a/r,o=i/r,u=s*.5*t*t+o*.4*t*t,l=(3*t*t+n*n)/12,c=e.halfHeight,d=.4*t*t+c*c+.75*c*t,p=s*l+o*d;return{vol:r,diagOverMass:[p,u,p]}}function Go(e){if(e.kinematic||e.mass!==void 0&&e.mass===0)return{mass:0,invMass:0,com:e.com?[e.com[0],e.com[1],e.com[2]]:[0,0,0],inertia:[0,0,0,0,0,0,0,0,0],invInertia:[0,0,0,0,0,0,0,0,0]};let t=0,n=e.shapes.map(s=>{let o=Vo(s);return t+=o.vol,{sh:s,vol:o.vol,diagOverMass:o.diagOverMass,pos:s.localPosition?[s.localPosition[0],s.localPosition[1],s.localPosition[2]]:[0,0,0],rot:Lo(s.localRotation)}}),a=e.mass===void 0?t>1e-12?t*e.density:1:e.mass,i;if(e.com)i=[e.com[0],e.com[1],e.com[2]];else if(t>1e-12){let s=0,o=0,u=0;for(let l of n){let c=l.vol/t;s+=l.pos[0]*c,o+=l.pos[1]*c,u+=l.pos[2]*c}i=[s,o,u]}else i=[0,0,0];let r;if(e.inertia)r=e.inertia.length===3?[e.inertia[0],0,0,0,e.inertia[1],0,0,0,e.inertia[2]]:[e.inertia[0],e.inertia[1],e.inertia[2],e.inertia[3],e.inertia[4],e.inertia[5],e.inertia[6],e.inertia[7],e.inertia[8]];else if(t>1e-12){r=[0,0,0,0,0,0,0,0,0];for(let s of n){let o=a*(s.vol/t),u=Nr(s.rot),l=s.diagOverMass,c=[o*l[0],0,0,0,o*l[1],0,0,0,o*l[2]],d=sr(sr(u,c),_a(u)),p=s.pos[0]-i[0],f=s.pos[1]-i[1],g=s.pos[2]-i[2],h=p*p+f*f+g*g;r[0]+=d[0]+o*(h-p*p),r[1]+=d[1]+o*(-p*f),r[2]+=d[2]+o*(-p*g),r[3]+=d[3]+o*(-f*p),r[4]+=d[4]+o*(h-f*f),r[5]+=d[5]+o*(-f*g),r[6]+=d[6]+o*(-g*p),r[7]+=d[7]+o*(-g*f),r[8]+=d[8]+o*(h-g*g)}}else{let s=.4*a*.01;r=[s,0,0,0,s,0,0,0,s]}return{mass:a,invMass:1/a,com:i,inertia:r,invInertia:fi(r)}}function Wa(e,t,n,a=2,i,r=0,s=1e-5,o,u,l){let c=e.length/3,d=t.length/2,p=!!(o&&o.length>0),f=Array.from({length:n},()=>new Set),g=Array.from({length:d},()=>new Set);if((a>=2||p)&&(c>0||d>0)){let m=new Int32Array(n);for(let I=0;I<n;I++)m[I]=I;let b=I=>{let W=I;for(;m[W]!==W;)W=m[W];for(;m[I]!==W;){let P=m[I];m[I]=W,I=P}return W},w=(I,W)=>{let P=b(I),q=b(W);P!==q&&(m[q]=P)},y=new Map;if(o&&o.length>0){for(let I=0;I<o.length;I++){let W=o[I];W.r<=0?w(W.i,W.j):W.r>=1&&w(W.i,W.k)}for(let I=0;I<o.length;I++){let W=o[I];if(W.r>0&&W.r<1){let P=b(W.j),q=b(W.k),H=P<q?P:q,N=P<q?q:P,L=H*n+N,J=y.get(L);J||(J=[],y.set(L,J));let X=b(W.i);J.includes(X)||J.push(X)}}}let _=new Int32Array(n);for(let I=0;I<n;I++)_[I]=b(I);let B=Array.from({length:n},()=>new Set),S=Array.from({length:n},()=>[]),C=Array.from({length:n},()=>[]),z=Array(d);for(let I=0;I<d;I++){let W=_[t[I*2]],P=_[t[I*2+1]],q=W<P?W:P,H=W<P?P:W,N=y.get(q*n+H),L=W===P?[W]:[W,P];if(N)for(let J=0;J<N.length;J++)L.includes(N[J])||L.push(N[J]);z[I]=L;for(let J=0;J<L.length;J++){let X=L[J];if(C[X].push(I),a>=2)for(let A=0;A<L.length;A++)J!==A&&B[X].add(L[A])}}for(let I=0;I<c;I++){let W=_[e[I*3]],P=_[e[I*3+1]],q=_[e[I*3+2]],H=[W];if(H.includes(P)||H.push(P),H.includes(q)||H.push(q),y.size>0){let N=[[W,P],[P,q],[q,W]];for(let L=0;L<3;L++){let[J,X]=N[L],A=J<X?J:X,$=J<X?X:J,Y=y.get(A*n+$);if(Y)for(let Z=0;Z<Y.length;Z++)H.includes(Y[Z])||H.push(Y[Z])}}for(let N=0;N<H.length;N++)S[H[N]].push(I)}let F=Math.max(0,a-1),x=new Map,R=new Int32Array(n).fill(-1),M=new Int32Array(n),k=new Int32Array(n),D=I=>{let W=x.get(I);if(W)return W;if(F===0)return W=[I],x.set(I,W),W;let P=0,q=0;for(R[I]=I,M[q++]=I,k[I]=0;P<q;){let H=M[P++],N=k[H];if(N<F)for(let L of B[H])R[L]!==I&&(R[L]=I,k[L]=N+1,M[q++]=L)}return W=Array.from(M.subarray(0,q)),x.set(I,W),W};for(let I=0;I<n;I++){let W=D(_[I]),P=f[I];for(let q=0;q<W.length;q++){let H=S[W[q]];for(let N=0;N<H.length;N++){let L=H[N];e[L*3]!==I&&e[L*3+1]!==I&&e[L*3+2]!==I&&P.add(L)}}}for(let I=0;I<d;I++){let W=t[I*2],P=t[I*2+1],q=g[I],H=z[I];for(let N=0;N<H.length;N++){let L=D(H[N]);for(let J=0;J<L.length;J++){let X=C[L[J]];for(let A=0;A<X.length;A++){let $=X[A];if($===I)continue;let Y=t[$*2],Z=t[$*2+1];W!==Y&&W!==Z&&P!==Y&&P!==Z&&q.add($)}}}}}let h=r;if(u&&u.length>=n)for(let m=0;m<n;m++)u[m]>h&&(h=u[m]);if(i&&h>0&&(c>0||d>0)){let m=h,b=m+1e-6,w=u&&u.length>=n?u:null,y=l&&l.length>=n?l:null,_=(B,S,C)=>(B*73856093^S*19349663^C*83492791)>>>0;if(c>0){let B=0,S=new Float32Array(c*3),C=new Float32Array(c*3);for(let x=0;x<c;x++){let R=e[x*3]*3,M=e[x*3+1]*3,k=e[x*3+2]*3,D=Math.min(i[R],i[M],i[k]),I=Math.min(i[R+1],i[M+1],i[k+1]),W=Math.min(i[R+2],i[M+2],i[k+2]),P=Math.max(i[R],i[M],i[k]),q=Math.max(i[R+1],i[M+1],i[k+1]),H=Math.max(i[R+2],i[M+2],i[k+2]);S[x*3]=D,S[x*3+1]=I,S[x*3+2]=W,C[x*3]=P,C[x*3+1]=q,C[x*3+2]=H;let N=Math.max(P-D,q-I,H-W);N>B&&(B=N)}let z=1/((m+.5*B)*1.001+1e-6),F=new Map;for(let x=0;x<c;x++){let R=_(Math.floor(.5*(S[x*3]+C[x*3])*z),Math.floor(.5*(S[x*3+1]+C[x*3+1])*z),Math.floor(.5*(S[x*3+2]+C[x*3+2])*z)),M=F.get(R);M||(M=[],F.set(R,M)),M.push(x)}for(let x=0;x<n;x++){let R=i[x*3],M=i[x*3+1],k=i[x*3+2],D=Math.floor(R*z),I=Math.floor(M*z),W=Math.floor(k*z),P=R-b,q=M-b,H=k-b,N=R+b,L=M+b,J=k+b,X=f[x];for(let A=-1;A<=1;A++)for(let $=-1;$<=1;$++)for(let Y=-1;Y<=1;Y++){let Z=F.get(_(D+Y,I+$,W+A));if(Z)for(let V=0;V<Z.length;V++){let T=Z[V];if(X.has(T)||C[T*3]<P||S[T*3]>N||C[T*3+1]<q||S[T*3+1]>L||C[T*3+2]<H||S[T*3+2]>J)continue;let K=e[T*3],G=e[T*3+1],ee=e[T*3+2];if(x===K||x===G||x===ee)continue;let le=!y||y[x]===y[K],oe=w&&le?Math.max(r,w[x],w[K],w[G],w[ee]):r;oe<=0||ar(i[K*3],i[K*3+1],i[K*3+2],i[G*3],i[G*3+1],i[G*3+2],i[ee*3],i[ee*3+1],i[ee*3+2],R,M,k).d2<oe*oe&&X.add(T)}}}}if(d>0){let B=0,S=new Float32Array(d*3),C=new Float32Array(d*3);for(let x=0;x<d;x++){let R=t[x*2]*3,M=t[x*2+1]*3,k=Math.min(i[R],i[M]),D=Math.min(i[R+1],i[M+1]),I=Math.min(i[R+2],i[M+2]),W=Math.max(i[R],i[M]),P=Math.max(i[R+1],i[M+1]),q=Math.max(i[R+2],i[M+2]);S[x*3]=k,S[x*3+1]=D,S[x*3+2]=I,C[x*3]=W,C[x*3+1]=P,C[x*3+2]=q;let H=Math.max(W-k,P-D,q-I);H>B&&(B=H)}let z=1/((m+B)*1.001+1e-6),F=new Map;for(let x=0;x<d;x++){let R=_(Math.floor(.5*(S[x*3]+C[x*3])*z),Math.floor(.5*(S[x*3+1]+C[x*3+1])*z),Math.floor(.5*(S[x*3+2]+C[x*3+2])*z)),M=F.get(R);M||(M=[],F.set(R,M)),M.push(x)}for(let x=0;x<d;x++){let R=t[x*2],M=t[x*2+1],k=Math.floor(.5*(S[x*3]+C[x*3])*z),D=Math.floor(.5*(S[x*3+1]+C[x*3+1])*z),I=Math.floor(.5*(S[x*3+2]+C[x*3+2])*z),W=S[x*3]-b,P=S[x*3+1]-b,q=S[x*3+2]-b,H=C[x*3]+b,N=C[x*3+1]+b,L=C[x*3+2]+b;for(let J=-1;J<=1;J++)for(let X=-1;X<=1;X++)for(let A=-1;A<=1;A++){let $=F.get(_(k+A,D+X,I+J));if($)for(let Y=0;Y<$.length;Y++){let Z=$[Y];if(Z<=x||g[x].has(Z)||C[Z*3]<W||S[Z*3]>H||C[Z*3+1]<P||S[Z*3+1]>N||C[Z*3+2]<q||S[Z*3+2]>L)continue;let V=t[Z*2],T=t[Z*2+1];if(R===V||R===T||M===V||M===T)continue;let K=!y||y[R]===y[V],G=w&&K?Math.max(r,w[R],w[M],w[V],w[T]):r;G<=0||ir(i[R*3],i[R*3+1],i[R*3+2],i[M*3],i[M*3+1],i[M*3+2],i[V*3],i[V*3+1],i[V*3+2],i[T*3],i[T*3+1],i[T*3+2],s).d2<G*G&&(g[x].add(Z),g[Z].add(x))}}}}}let v=m=>{let b=new Uint32Array(m.length+1),w=0;for(let B=0;B<m.length;B++)w+=m[B].size,b[B+1]=w;let y=new Uint32Array(w),_=0;for(let B=0;B<m.length;B++){let S=Array.from(m[B]);S.sort((C,z)=>C-z);for(let C=0;C<S.length;C++)y[_++]=S[C]}return{rowPtr:b,colIndices:y}};return{vtExcluded:v(f),eeExcluded:v(g)}}var No=4;function Ci(e,t){let n=e.length/3,a=t.length/3,i=new Float32Array(n*3),r=new Float32Array(a*3),s=new Float32Array(a*3),o=new Float32Array(a*3);for(let m=0;m<a;m++){let b=t[m*3],w=t[m*3+1],y=t[m*3+2],_=e[b*3],B=e[b*3+1],S=e[b*3+2],C=e[w*3],z=e[w*3+1],F=e[w*3+2],x=e[y*3],R=e[y*3+1],M=e[y*3+2];s[m*3]=Math.min(_,C,x),s[m*3+1]=Math.min(B,z,R),s[m*3+2]=Math.min(S,F,M),o[m*3]=Math.max(_,C,x),o[m*3+1]=Math.max(B,z,R),o[m*3+2]=Math.max(S,F,M),r[m*3]=(_+C+x)/3,r[m*3+1]=(B+z+R)/3,r[m*3+2]=(S+F+M)/3;let k=C-_,D=z-B,I=F-S,W=x-_,P=R-B,q=M-S,H=x-C,N=R-z,L=M-F,J=D*q-I*P,X=I*W-k*q,A=k*P-D*W,$=Math.hypot(J,X,A);if($>1e-12){let Y=J/$,Z=X/$,V=A/$,T=Math.hypot(k,D,I)||1,K=Math.hypot(W,P,q)||1,G=Math.hypot(H,N,L)||1,ee=Math.acos(Math.max(-1,Math.min(1,(k*W+D*P+I*q)/(T*K)))),le=Math.acos(Math.max(-1,Math.min(1,(-k*H-D*N-I*L)/(T*G)))),oe=Math.max(0,Math.PI-ee-le);i[b*3]+=Y*ee,i[b*3+1]+=Z*ee,i[b*3+2]+=V*ee,i[w*3]+=Y*le,i[w*3+1]+=Z*le,i[w*3+2]+=V*le,i[y*3]+=Y*oe,i[y*3+1]+=Z*oe,i[y*3+2]+=V*oe}}let u=new Float32Array(n*8);for(let m=0;m<n;m++){u[m*8]=e[m*3],u[m*8+1]=e[m*3+1],u[m*8+2]=e[m*3+2],u[m*8+3]=0;let b=i[m*3],w=i[m*3+1],y=i[m*3+2],_=Math.hypot(b,w,y);_>1e-12?(u[m*8+4]=b/_,u[m*8+5]=w/_,u[m*8+6]=y/_):u[m*8+5]=1,u[m*8+7]=0}let l=new Uint32Array(a);for(let m=0;m<a;m++)l[m]=m;let c=Math.max(1,a*2),d=new ArrayBuffer(c*32),p=new Float32Array(d),f=new Uint32Array(d),g=0;function h(m,b){let w=g++,y=1/0,_=1/0,B=1/0,S=-1/0,C=-1/0,z=-1/0,F=1/0,x=1/0,R=1/0,M=-1/0,k=-1/0,D=-1/0;for(let Y=m;Y<b;Y++){let Z=l[Y];s[Z*3]<y&&(y=s[Z*3]),s[Z*3+1]<_&&(_=s[Z*3+1]),s[Z*3+2]<B&&(B=s[Z*3+2]),o[Z*3]>S&&(S=o[Z*3]),o[Z*3+1]>C&&(C=o[Z*3+1]),o[Z*3+2]>z&&(z=o[Z*3+2]);let V=r[Z*3],T=r[Z*3+1],K=r[Z*3+2];V<F&&(F=V),V>M&&(M=V),T<x&&(x=T),T>k&&(k=T),K<R&&(R=K),K>D&&(D=K)}p[w*8]=y,p[w*8+1]=_,p[w*8+2]=B,p[w*8+4]=S,p[w*8+5]=C,p[w*8+6]=z;let I=b-m;if(I<=No)return f[w*8+3]=m,f[w*8+7]=(2147483648|I)>>>0,w;let W=M-F,P=k-x,q=D-R,H=0;P>W&&P>=q?H=1:q>W&&q>P&&(H=2);let N=H===0?.5*(F+M):H===1?.5*(x+k):.5*(R+D),L=m,J=b-1;for(;L<=J;)if(r[l[L]*3+H]<N)L++;else{let Y=l[L];l[L]=l[J],l[J]=Y,J--}let X=L;(X<=m||X>=b)&&(X=m+b>>>1);let A=h(m,X),$=h(X,b);return f[w*8+3]=A,f[w*8+7]=$,w}a>0&&h(0,a);let v=new Uint32Array(a*4);for(let m=0;m<a;m++){let b=l[m];v[m*4]=t[b*3],v[m*4+1]=t[b*3+1],v[m*4+2]=t[b*3+2],v[m*4+3]=0}return{nodes:new Float32Array(d,0,g*8),nodeCount:g,orderedTris:v,vertPosNorm:u,triCount:a,vertCount:n}}var Ai=`// Implicit Euler prediction (inertial / adaptive / gravity) & step finalization.
// Storage buffers: 8 (<= 8 WebGPU baseline limit).

struct PredictParams {
  dt: f32,
  invDt: f32,
  gravityX: f32,
  gravityY: f32,
  gravityZ: f32,
  gravityMag: f32,
  initMode: u32,    // 0 = inertial, 1 = adaptive, 2 = gravity
  numVerts: u32,
  datEnabled: u32,  // 1 = write targetPos into proposed & keep candPin at posMass for DAT predict projection
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
}

@group(0) @binding(0) var<uniform> params: PredictParams;
@group(0) @binding(1) var<storage, read_write> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> velCurr: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> velPrev: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read_write> inertial: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read_write> candPin: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read> pinTargets: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read> vertProps: array<vec4<f32>>; // x=damping, y=friction, z=clothFriction, w=unused
@group(0) @binding(8) var<storage, read_write> proposed: array<vec4<f32>>;

@compute @workgroup_size(64)
fn predict_step(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts) { return; }

  let flags = bitcast<u32>(candPin[i].w);
  if ((flags & 0x8000u) != 0u) { return; }
  let isPinned = (flags & 1u) != 0u;
  if (isPinned) {
    let pt = pinTargets[i].xyz;
    inertial[i] = vec4<f32>(pt, 0.0);
    if (params.datEnabled != 0u) {
      candPin[i] = vec4<f32>(posMass[i].xyz, bitcast<f32>(flags));
      proposed[i] = vec4<f32>(pt, 0.0);
    } else {
      candPin[i] = vec4<f32>(pt, bitcast<f32>(flags));
      proposed[i] = vec4<f32>(pt, 0.0);
    }
    return;
  }

  let dampRate = vertProps[i].x;
  var damp = 1.0;
  if (dampRate > 0.0) {
    damp = exp(-dampRate * params.dt);
  }
  let v = velCurr[i].xyz;
  let inert = posMass[i].xyz + (params.dt * damp) * v;
  inertial[i] = vec4<f32>(inert, 0.0);

  let g = vec3<f32>(params.gravityX, params.gravityY, params.gravityZ);
  var targetPos = inert;
  if (params.initMode == 2u && params.gravityMag > 0.0) {
    targetPos = inert + g * (params.dt * params.dt);
  } else if (params.initMode == 1u && params.gravityMag > 0.0) {
    let gHat = g / params.gravityMag;
    let dv = v - velPrev[i].xyz;
    let aProj = dot(dv, gHat) * params.invDt;
    let scale = clamp(aProj / params.gravityMag, 0.0, 1.0);
    targetPos = inert + (scale * params.dt * params.dt) * g;
  }

  if (params.datEnabled != 0u) {
    candPin[i] = vec4<f32>(posMass[i].xyz, bitcast<f32>(flags));
    proposed[i] = vec4<f32>(targetPos, 0.0);
  } else {
    candPin[i] = vec4<f32>(targetPos, bitcast<f32>(flags));
    proposed[i] = vec4<f32>(targetPos, 0.0);
  }
}

@compute @workgroup_size(64)
fn finalize_step(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts) { return; }
  let flags = bitcast<u32>(candPin[i].w);
  if ((flags & 0x8000u) != 0u) { return; }

  let oldPos = posMass[i].xyz;
  let newPos = candPin[i].xyz;
  let oldVel = velCurr[i].xyz;
  velPrev[i] = vec4<f32>(oldVel, 0.0);
  velCurr[i] = vec4<f32>((newPos - oldPos) * params.invDt, 0.0);
  posMass[i] = vec4<f32>(newPos, posMass[i].w);
}
`,Ii=`// Deterministic element-centric cloth stretching gradient pass
// with optional rotation-invariant 2D Rayleigh strain-rate damping.
// Writes per-corner gradients (zero atomics!) for subsequent static CSR vertex gather.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).

struct ClothStretchParams {
  numFaces: u32,
  invDt: f32,
  _pad1: u32,
  _pad2: u32,
}

@group(0) @binding(0) var<uniform> params: ClothStretchParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> faces: array<vec4<u32>>;     // w = bodyIdx
@group(0) @binding(4) var<storage, read> faceDmInv: array<vec4<f32>>; // dm00, dm01, dm10, dm11
@group(0) @binding(5) var<storage, read> faceMat: array<vec4<f32>>;   // area, mu, bulk, slope
@group(0) @binding(6) var<storage, read> bodyParams: array<vec4<f32>>;// x = strainDamping (s)
@group(0) @binding(7) var<storage, read_write> faceCornerGrad: array<vec4<f32>>;

@compute @workgroup_size(64)
fn cloth_stretch_elements(@builtin(global_invocation_id) gid: vec3<u32>) {
  let f = gid.x;
  if (f >= params.numFaces) { return; }

  let tri = faces[f];
  let ci = candPin[tri.x];
  if ((bitcast<u32>(ci.w) & 0x8000u) != 0u) { return; }
  let xi = ci.xyz;
  let xj = candPin[tri.y].xyz;
  let xk = candPin[tri.z].xyz;
  let a = xj - xi;
  let b = xk - xi;

  let dm = faceDmInv[f];
  let mat = faceMat[f];
  let area = mat.x;
  let mu = mat.y;
  let bulk = mat.z;
  let slope = mat.w;

  let f0 = a * dm.x + b * dm.z;
  let f1 = a * dm.y + b * dm.w;
  let cr = cross(f0, f1);
  let det = dot(cr, cr);
  let ratio = sqrt(max(det, 1e-20));

  var deriv = (bulk * (ratio - 1.0) - mu) / (2.0 * ratio);
  if (det < 1e-20) {
    deriv = slope;
  }

  var p0 = area * (mu * f0 + 2.0 * deriv * cross(f1, cr));
  var p1 = area * (mu * f1 + 2.0 * deriv * cross(cr, f0));

  // Optional 2D rotation-invariant Rayleigh strain-rate damping
  let beta = bodyParams[tri.w].x;
  if (beta > 0.0) {
    let pxi = posMass[tri.x].xyz;
    let pa = posMass[tri.y].xyz - pxi;
    let pb = posMass[tri.z].xyz - pxi;
    let fp0 = pa * dm.x + pb * dm.z;
    let fp1 = pa * dm.y + pb * dm.w;

    var d00 = 0.5 * (dot(f0, f0) - dot(fp0, fp0));
    var d11 = 0.5 * (dot(f1, f1) - dot(fp1, fp1));
    var d01 = 0.5 * (dot(f0, f1) - dot(fp0, fp1));
    // Bit-exact for normal strains (<= ~280% stretch); saturate extreme snags to prevent O(||F||^3 / dt) FP32 overflow
    let dNorm = sqrt(d00 * d00 + d11 * d11 + 2.0 * d01 * d01);
    if (dNorm > 6.0) {
      let sc = 6.0 / dNorm;
      d00 = d00 * sc;
      d11 = d11 * sc;
      d01 = d01 * sc;
    }
    let fNorm = sqrt(dot(f0, f0) + dot(f1, f1));
    let fViscScale = select(1.0, 4.0 / fNorm, fNorm > 4.0);
    let tr = d00 + d11;
    let rate = area * beta * params.invDt * fViscScale;
    let s00 = rate * (2.0 * mu * d00 + bulk * tr);
    let s11 = rate * (2.0 * mu * d11 + bulk * tr);
    let s01 = rate * (2.0 * mu * d01);

    p0 = p0 + f0 * s00 + f1 * s01;
    p1 = p1 + f0 * s01 + f1 * s11;
  }

  let g1 = p0 * dm.x + p1 * dm.y;
  let g2 = p0 * dm.z + p1 * dm.w;
  let g0 = -g1 - g2;

  let base = f * 3u;
  faceCornerGrad[base] = vec4<f32>(g0, 0.0);
  faceCornerGrad[base + 1u] = vec4<f32>(g1, 0.0);
  faceCornerGrad[base + 2u] = vec4<f32>(g2, 0.0);
}
`,Wi=`// Deterministic element-centric cloth dihedral bending gradient pass.
// Storage buffers: 4 (<= 8 WebGPU baseline limit).

struct ClothBendParams {
  numHinges: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
}

@group(0) @binding(0) var<uniform> params: ClothBendParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> hinges: array<vec4<u32>>;
@group(0) @binding(3) var<storage, read> hingeMat: array<vec4<f32>>; // weight, restAngle, 0, 0
@group(0) @binding(4) var<storage, read_write> hingeCornerGrad: array<vec4<f32>>;

fn normal_deriv(n: vec3<f32>, lenVal: f32, g: vec3<f32>) -> vec3<f32> {
  return (g - n * dot(n, g)) / lenVal;
}

@compute @workgroup_size(64)
fn cloth_bend_elements(@builtin(global_invocation_id) gid: vec3<u32>) {
  let h = gid.x;
  if (h >= params.numHinges) { return; }

  let ids = hinges[h];
  let c0 = candPin[ids.x];
  if ((bitcast<u32>(c0.w) & 0x8000u) != 0u) { return; }
  let x0 = c0.xyz;
  let x1 = candPin[ids.y].xyz;
  let x2 = candPin[ids.z].xyz;
  let x3 = candPin[ids.w].xyz;

  let a = x2 - x0;
  let b = x3 - x0;
  let c = x3 - x1;
  let d = x2 - x1;
  let first = cross(a, b);
  let second = cross(c, d);
  let edge = x3 - x2;
  let al = length(first);
  let bl = length(second);
  let el = length(edge);

  var gi = vec3<f32>(0.0);
  var gj = vec3<f32>(0.0);
  var gk = vec3<f32>(0.0);
  var gl = vec3<f32>(0.0);

  if (al >= 1e-6 && bl >= 1e-6 && el >= 1e-6) {
    let n1 = first / al;
    let n2 = second / bl;
    let tangent = edge / el;
    let cr = cross(n1, n2);
    let cosA = dot(n1, n2);
    let sinA = dot(tangent, cr);
    let mat = hingeMat[h];
    let weight = mat.x;
    let restAngle = mat.y;
    var angle = atan2(sinA, cosA) - restAngle;
    if (restAngle != 0.0) {
      angle = angle - 6.283185307179586 * round(angle * 0.15915494309189535);
    }
    let scale = (weight * angle) / max(cosA * cosA + sinA * sinA, 1e-20);
    let dc = -sinA * scale;
    let ds = cosA * scale;

    let g1 = normal_deriv(n1, al, dc * n2 + ds * cross(n2, tangent));
    let g2 = normal_deriv(n2, bl, dc * n1 + ds * cross(tangent, n1));
    let ge = normal_deriv(tangent, el, ds * cr);

    let ga = cross(b, g1);
    let gb = cross(g1, a);
    let gc = cross(d, g2);
    let gd = cross(g2, c);

    gi = -ga - gb;
    gj = -gc - gd;
    gk = ga + gd - ge;
    gl = gb + gc + ge;
  }

  let base = h * 4u;
  hingeCornerGrad[base] = vec4<f32>(gi, 0.0);
  hingeCornerGrad[base + 1u] = vec4<f32>(gj, 0.0);
  hingeCornerGrad[base + 2u] = vec4<f32>(gk, 0.0);
  hingeCornerGrad[base + 3u] = vec4<f32>(gl, 0.0);
}
`,Ti=`// Deterministic element-centric Stable Neo-Hookean tetrahedral elasticity pass
// with optional rotation-invariant Rayleigh strain-rate damping and C^1 Jacobian inversion barrier.
// Matches Smith et al. (2018) and upstream \`zhojyu/nedo/nedo/energy/tet.py\`.
// Storage buffers: 6 (<= 8 WebGPU baseline limit).

struct TetParams {
  numTets: u32,
  invDt: f32,
  inversionGuard: u32, // 1 = enable C^1 soft Jacobian barrier below barrierJ
  barrierJ: f32,       // Jacobian threshold where soft barrier begins (e.g. 0.15)
}

@group(0) @binding(0) var<uniform> tetParams: TetParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> tets: array<vec4<u32>>;
// Packed per tet: 3 vec4s:
//   [3*t + 0] = (d00, d01, d02, effVolume)
//   [3*t + 1] = (d10, d11, d12, mu)
//   [3*t + 2] = (d20, d21, d22, lam)
@group(0) @binding(4) var<storage, read> tetData: array<vec4<f32>>;
// Per-body extra material params: x = strainDamping (Rayleigh beta in s)
@group(0) @binding(5) var<storage, read> bodyParams: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> tetCornerGrad: array<vec4<f32>>;

@compute @workgroup_size(64)
fn tet_snh_elements(@builtin(global_invocation_id) gid: vec3<u32>) {
  let t = gid.x;
  if (t >= tetParams.numTets) { return; }

  let ids = tets[t];
  let c0v = candPin[ids.x];
  let flags0 = bitcast<u32>(c0v.w);
  if ((flags0 & 0x8000u) != 0u) { return; }
  let x0 = c0v.xyz;
  let e0 = candPin[ids.y].xyz - x0;
  let e1 = candPin[ids.z].xyz - x0;
  let e2 = candPin[ids.w].xyz - x0;

  let r0 = tetData[t * 3u];
  let r1 = tetData[t * 3u + 1u];
  let r2 = tetData[t * 3u + 2u];
  let vol = r0.w;
  let mu = r1.w;
  let lam = r2.w;

  // F = [e0, e1, e2] * Dm_inv -> columns f0, f1, f2
  let f0 = e0 * r0.x + e1 * r1.x + e2 * r2.x;
  let f1 = e0 * r0.y + e1 * r1.y + e2 * r2.y;
  let f2 = e0 * r0.z + e1 * r1.z + e2 * r2.z;

  // Cofactor columns
  let c0 = cross(f1, f2);
  let c1 = cross(f2, f0);
  let c2 = cross(f0, f1);

  let J = dot(f0, c0);
  var pressure = lam * (J - 1.0 - mu / lam);

  // Optional C^1 soft orientation barrier below barrierJ (identically 0 during normal deformation)
  if (tetParams.inversionGuard != 0u && J < tetParams.barrierJ) {
    let kBar = 4.0 * max(lam, mu);
    pressure = pressure + kBar * (J - tetParams.barrierJ);
  }

  var p0 = mu * f0 + pressure * c0;
  var p1 = mu * f1 + pressure * c1;
  var p2 = mu * f2 + pressure * c2;

  // Optional rotation-invariant Rayleigh strain-rate damping:
  //   dE = 0.5 * (F^T F - F_prev^T F_prev)  (exact 0 under rigid translation or rotation!)
  //   P_visc = (beta / dt) * F * (2 * mu * dE + lam * tr(dE) * I)
  let bodyIdx = (flags0 >> 16u) & 0x0fffu;
  let beta = bodyParams[bodyIdx].x;
  if (beta > 0.0) {
    let px0 = posMass[ids.x].xyz;
    let pe0 = posMass[ids.y].xyz - px0;
    let pe1 = posMass[ids.z].xyz - px0;
    let pe2 = posMass[ids.w].xyz - px0;

    let fp0 = pe0 * r0.x + pe1 * r1.x + pe2 * r2.x;
    let fp1 = pe0 * r0.y + pe1 * r1.y + pe2 * r2.y;
    let fp2 = pe0 * r0.z + pe1 * r1.z + pe2 * r2.z;

    var d00 = 0.5 * (dot(f0, f0) - dot(fp0, fp0));
    var d11 = 0.5 * (dot(f1, f1) - dot(fp1, fp1));
    var d22 = 0.5 * (dot(f2, f2) - dot(fp2, fp2));
    var d01 = 0.5 * (dot(f0, f1) - dot(fp0, fp1));
    var d02 = 0.5 * (dot(f0, f2) - dot(fp0, fp2));
    var d12 = 0.5 * (dot(f1, f2) - dot(fp1, fp2));

    let dNorm = sqrt(d00 * d00 + d11 * d11 + d22 * d22 + 2.0 * (d01 * d01 + d02 * d02 + d12 * d12));
    if (dNorm > 6.0) {
      let sc = 6.0 / dNorm;
      d00 = d00 * sc; d11 = d11 * sc; d22 = d22 * sc;
      d01 = d01 * sc; d02 = d02 * sc; d12 = d12 * sc;
    }
    let fNorm = sqrt(dot(f0, f0) + dot(f1, f1) + dot(f2, f2));
    let fScale = select(1.0, 5.0 / fNorm, fNorm > 5.0);
    let tr = d00 + d11 + d22;
    let rate = beta * tetParams.invDt * fScale;
    let twoMu = 2.0 * mu;
    let s00 = rate * (twoMu * d00 + lam * tr);
    let s11 = rate * (twoMu * d11 + lam * tr);
    let s22 = rate * (twoMu * d22 + lam * tr);
    let s01 = rate * (twoMu * d01);
    let s02 = rate * (twoMu * d02);
    let s12 = rate * (twoMu * d12);

    p0 = p0 + f0 * s00 + f1 * s01 + f2 * s02;
    p1 = p1 + f0 * s01 + f1 * s11 + f2 * s12;
    p2 = p2 + f0 * s02 + f1 * s12 + f2 * s22;
  }

  // H = vol * P * Dm_inv^T
  let gj = vol * (p0 * r0.x + p1 * r0.y + p2 * r0.z);
  let gk = vol * (p0 * r1.x + p1 * r1.y + p2 * r1.z);
  let gl = vol * (p0 * r2.x + p1 * r2.y + p2 * r2.z);
  let gi = -gj - gk - gl;

  let base = t * 4u;
  tetCornerGrad[base] = vec4<f32>(gi, 0.0);
  tetCornerGrad[base + 1u] = vec4<f32>(gj, 0.0);
  tetCornerGrad[base + 2u] = vec4<f32>(gk, 0.0);
  tetCornerGrad[base + 3u] = vec4<f32>(gl, 0.0);
}
`,Oo=`// Vertex-centric base potential gradient (inertia + gravity + external forces + analytic SDF colliders)
// Uses GPU per-body culled analytic collider lists (uniform per 64-vert aligned workgroup) & collision masks.
// Storage buffers: 8 (<= 8 WebGPU baseline limit).

struct VertexGradParams {
  invDt2: f32,
  gravityX: f32,
  gravityY: f32,
  gravityZ: f32,
  bodyContactRadius: f32,
  bodyContactStiffness: f32,
  frictionSmooth: f32, // frictionEps * dt
  numVerts: u32,
  numColliders: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
}

// 96-byte aligned analytic collider record (6 vec4s)
struct AnalyticCollider {
  // type: 0=plane, 1=sphere, 2=capsule, 3=box, 4=cylinder; enabled: 0/1
  info: vec4<f32>,      // x=type(f32), y=enabled(0/1), z=friction, w=radius
  p0: vec4<f32>,        // plane normal / sphere center / capsule a / box center / cylinder center
  p1: vec4<f32>,        // [offset,0,0] / unused / capsule b / box halfExtents / [halfHeight,0,0]
  prevP0: vec4<f32>,
  prevP1: vec4<f32>,
  quat: vec4<f32>,      // current rotation quaternion (x,y,z,w)
  prevQuat: vec4<f32>,  // previous rotation quaternion (x,y,z,w)
}

@group(0) @binding(0) var<uniform> vParams: VertexGradParams;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> inertial: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> extForce: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> vertProps: array<vec4<f32>>; // y=friction
@group(0) @binding(6) var<storage, read> colliders: array<AnalyticCollider>;
@group(0) @binding(7) var<storage, read_write> gradBuf: array<vec4<f32>>;
@group(0) @binding(8) var<storage, read> bodyCull: array<u32>; // stride 128/body: [0]=count(0xffffffff=all), [1]=bodyFilter, [2..127]=colIdx

const CULL_STRIDE: u32 = 128u;
const CULL_OVERFLOW: u32 = 0xffffffffu;

fn filters_match(fA: u32, fB: u32) -> bool {
  return (((fA & 0xffffu) & (fB >> 16u)) != 0u) && (((fB & 0xffffu) & (fA >> 16u)) != 0u);
}

fn quat_conj(q: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(-q.xyz, q.w);
}

fn quat_rotate(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

struct SdfSample {
  gap: f32,
  normal: vec3<f32>,
  disp: vec3<f32>,
}

fn eval_collider_sdf(c: AnalyticCollider, p: vec3<f32>) -> SdfSample {
  let ctype = u32(c.info.x + 0.5);
  if (ctype == 0u) {
    // Plane: normal = p0.xyz, offset = p1.x
    let n = c.p0.xyz;
    let gap = dot(p, n) - c.p1.x;
    let dOff = c.p1.x - c.prevP1.x;
    return SdfSample(gap, n, n * dOff);
  }
  if (ctype == 1u) {
    // Sphere: center = p0.xyz, radius = meta.w
    let d = p - c.p0.xyz;
    let lenD = length(d);
    let n = select(vec3<f32>(0.0, 1.0, 0.0), d / lenD, lenD > 1e-7);
    let r = c.info.w;
    let surfLocal = quat_rotate(quat_conj(c.quat), n * r);
    let prevSurfWorld = c.prevP0.xyz + quat_rotate(c.prevQuat, surfLocal);
    let curSurfWorld = c.p0.xyz + n * r;
    return SdfSample(lenD - r, n, curSurfWorld - prevSurfWorld);
  }
  if (ctype == 2u) {
    // Capsule: segment a=p0.xyz, b=p1.xyz, radius=info.w (supports both translation and rigid rotation)
    let ab = c.p1.xyz - c.p0.xyz;
    let abSq = dot(ab, ab);
    var t = 0.0;
    if (abSq > 1e-12) {
      t = clamp(dot(p - c.p0.xyz, ab) / abSq, 0.0, 1.0);
    }
    let curC = c.p0.xyz + t * ab;
    let prevC = c.prevP0.xyz + t * (c.prevP1.xyz - c.prevP0.xyz);
    let d = p - curC;
    let lenD = length(d);
    let n = select(vec3<f32>(0.0, 1.0, 0.0), d / lenD, lenD > 1e-7);
    let r = c.info.w;
    let radLocal = quat_rotate(quat_conj(c.quat), n * r);
    let prevSurf = prevC + quat_rotate(c.prevQuat, radLocal);
    let curSurf = curC + n * r;
    return SdfSample(lenD - r, n, curSurf - prevSurf);
  }
  if (ctype == 4u) {
    // Finite oriented cylinder: center = p0.xyz, radius = info.w, halfHeight = p1.x, local axis Y
    let localP = quat_rotate(quat_conj(c.quat), p - c.p0.xyz);
    let r = c.info.w;
    let hh = c.p1.x;
    let rLen = length(localP.xz);
    let radDist = rLen - r;
    let yDist = abs(localP.y) - hh;
    let rDir = select(vec2<f32>(1.0, 0.0), localP.xz / rLen, rLen > 1e-7);
    let sy = select(1.0, -1.0, localP.y < 0.0);
    var gap = 0.0;
    var localN = vec3<f32>(0.0, 1.0, 0.0);
    var closestLocal = vec3<f32>(0.0);
    if (radDist > 0.0 || yDist > 0.0) {
      let outR = max(radDist, 0.0);
      let outY = max(yDist, 0.0);
      gap = length(vec2<f32>(outR, outY));
      let rawN = vec3<f32>(rDir.x * outR, sy * outY, rDir.y * outR);
      localN = select(vec3<f32>(0.0, sy, 0.0), rawN / gap, gap > 1e-7);
      let clR = min(rLen, r);
      closestLocal = vec3<f32>(rDir.x * clR, clamp(localP.y, -hh, hh), rDir.y * clR);
    } else if (radDist >= yDist) {
      gap = radDist;
      localN = vec3<f32>(rDir.x, 0.0, rDir.y);
      closestLocal = vec3<f32>(rDir.x * r, localP.y, rDir.y * r);
    } else {
      gap = yDist;
      localN = vec3<f32>(0.0, sy, 0.0);
      closestLocal = vec3<f32>(localP.x, sy * hh, localP.z);
    }
    let worldN = quat_rotate(c.quat, localN);
    let curW = c.p0.xyz + quat_rotate(c.quat, closestLocal);
    let prevW = c.prevP0.xyz + quat_rotate(c.prevQuat, closestLocal);
    return SdfSample(gap, worldN, curW - prevW);
  }
  // Oriented Box: center = p0.xyz, halfExtents = p1.xyz
  let localP = quat_rotate(quat_conj(c.quat), p - c.p0.xyz);
  let h = c.p1.xyz;
  let q = abs(localP) - h;
  var gap = 0.0;
  var localN = vec3<f32>(0.0, 1.0, 0.0);
  var closestLocal = clamp(localP, -h, h);

  if (q.x > 0.0 || q.y > 0.0 || q.z > 0.0) {
    let outside = max(q, vec3<f32>(0.0));
    gap = length(outside);
    let s = select(vec3<f32>(1.0), vec3<f32>(-1.0), localP < vec3<f32>(0.0));
    localN = select(vec3<f32>(0.0, 1.0, 0.0), (outside * s) / gap, gap > 1e-7);
  } else {
    if (q.x >= q.y && q.x >= q.z) {
      gap = q.x;
      let sx = select(1.0, -1.0, localP.x < 0.0);
      localN = vec3<f32>(sx, 0.0, 0.0);
      closestLocal.x = sx * h.x;
    } else if (q.y >= q.z) {
      gap = q.y;
      let sy = select(1.0, -1.0, localP.y < 0.0);
      localN = vec3<f32>(0.0, sy, 0.0);
      closestLocal.y = sy * h.y;
    } else {
      gap = q.z;
      let sz = select(1.0, -1.0, localP.z < 0.0);
      localN = vec3<f32>(0.0, 0.0, sz);
      closestLocal.z = sz * h.z;
    }
  }

  let worldN = quat_rotate(c.quat, localN);
  let curW = c.p0.xyz + quat_rotate(c.quat, closestLocal);
  let prevW = c.prevP0.xyz + quat_rotate(c.prevQuat, closestLocal);
  return SdfSample(gap, worldN, curW - prevW);
}

fn eval_contact_load(pen: f32, r: f32, k: f32) -> f32 {
  let pen0 = 2.0 * r;
  if (pen <= pen0) {
    return k * (pen / r) * pen;
  }
  let cap = 2.0 * r;
  let u = min((pen - pen0) / cap, 20.0);
  return 4.0 * k * r + 4.0 * k * cap * tanh(u);
}

fn friction_grad(rel: vec3<f32>, n: vec3<f32>, muLoad: f32, eps: f32) -> vec3<f32> {
  let tangent = rel - dot(rel, n) * n;
  let dist = length(tangent);
  if (dist <= 0.0 || muLoad <= 0.0) {
    return vec3<f32>(0.0);
  }
  var deriv = muLoad;
  if (dist < eps) {
    let ratio = dist / eps;
    deriv = muLoad * ratio * (2.0 - ratio);
  }
  let g = (deriv / dist) * tangent;
  return g - dot(g, n) * n;
}

@compute @workgroup_size(64)
fn vertex_base_grad(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= vParams.numVerts) { return; }

  let cVec = candPin[i];
  let flags = bitcast<u32>(cVec.w);
  if ((flags & 0x8000u) != 0u) { return; }
  let pm = posMass[i];
  let m = pm.w;
  let x = cVec.xyz;
  let inert = inertial[i].xyz;
  let gVec = vec3<f32>(vParams.gravityX, vParams.gravityY, vParams.gravityZ);

  var total = (m * vParams.invDt2) * (x - inert) - m * gVec - extForce[i].xyz;

  if (vParams.bodyContactStiffness > 0.0 && vParams.numColliders > 0u) {
    let bIdx = (flags >> 16u) & 0x0fffu;
    let cullBase = bIdx * CULL_STRIDE;
    let cullCount = bodyCull[cullBase];
    if (cullCount != 0u) {
      let vp = vertProps[i];
      let r = select(vParams.bodyContactRadius, vp.w, vp.w > 0.0);
      let k = vParams.bodyContactStiffness;
      let vFric = vp.y;
      let prevX = pm.xyz;

      let isOverflow = cullCount == CULL_OVERFLOW;
      let bFilter = select(0xffffffffu, bodyCull[cullBase + 1u], isOverflow);
      let loopCount = select(cullCount, vParams.numColliders, isOverflow);
      for (var kIdx = 0u; kIdx < loopCount; kIdx = kIdx + 1u) {
        let cIdx = select(bodyCull[cullBase + 2u + kIdx], kIdx, isOverflow);
        let cInfo = colliders[cIdx].info;
        let cP0 = colliders[cIdx].p0;
        if (isOverflow && (cInfo.y < 0.5 || !filters_match(bFilter, bitcast<u32>(cP0.w)))) { continue; }
        let cP1 = colliders[cIdx].p1;
        let ctype = u32(cInfo.x + 0.5);
        // Conservative per-vertex bounding reject skips full 112B collider load, sqrt, and quat_rotate for distant colliders
        if (ctype == 2u) {
          let thr = cInfo.w + r;
          let lo = min(cP0.xyz, cP1.xyz) - vec3<f32>(thr);
          let hi = max(cP0.xyz, cP1.xyz) + vec3<f32>(thr);
          if (x.x < lo.x || x.y < lo.y || x.z < lo.z || x.x > hi.x || x.y > hi.y || x.z > hi.z) { continue; }
        } else if (ctype == 1u) {
          let d = x - cP0.xyz;
          let thr = cInfo.w + r;
          if (dot(d, d) >= thr * thr) { continue; }
        } else if (ctype == 0u) {
          if (dot(x, cP0.xyz) - cP1.x >= r) { continue; }
        } else if (ctype == 3u) {
          let d = x - cP0.xyz;
          let thr = length(cP1.xyz) + r;
          if (dot(d, d) >= thr * thr) { continue; }
        } else {
          let d = x - cP0.xyz;
          let thr = sqrt(cInfo.w * cInfo.w + cP1.x * cP1.x) + r;
          if (dot(d, d) >= thr * thr) { continue; }
        }
        let col = colliders[cIdx];
        let sdf = eval_collider_sdf(col, x);
        let pen = max(r - sdf.gap, 0.0);
        if (pen > 0.0) {
          let load = eval_contact_load(pen, r, k);
          total = total - load * sdf.normal;
          let muF = min(vFric, cInfo.z);
          if (muF > 0.0) {
            let rel = (x - prevX) - sdf.disp;
            total = total + friction_grad(rel, sdf.normal, muF * load, vParams.frictionSmooth);
          }
        }
      }
    }
  }

  gradBuf[i] = vec4<f32>(total, 0.0);
}
`,ki=`// Deterministic static CSR corner-gradient gather passes.
// Provides both single-table gather (tet or face-only) and fused dual-table gather
// (cloth stretching + cloth bending in one pass, halving gradBuf traffic and dispatches).
// Storage buffers: 5 (single) / 8 (pair) <= 8 WebGPU baseline limit.

struct GatherParams {
  numVerts: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
}

@group(0) @binding(0) var<uniform> params: GatherParams;
@group(0) @binding(1) var<storage, read> rowPtrA: array<u32>;
@group(0) @binding(2) var<storage, read> colIdxA: array<u32>;
@group(0) @binding(3) var<storage, read> cornerGradA: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> rowPtrB: array<u32>;
@group(0) @binding(5) var<storage, read> colIdxB: array<u32>;
@group(0) @binding(6) var<storage, read> cornerGradB: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> outGrad: array<vec4<f32>>;
@group(0) @binding(8) var<storage, read> candPin: array<vec4<f32>>;

@compute @workgroup_size(64)
fn gather_corner_grad(@builtin(global_invocation_id) gid: vec3<u32>) {
  let v = gid.x;
  if (v >= params.numVerts) { return; }
  if ((bitcast<u32>(candPin[v].w) & 0x8000u) != 0u) { return; }

  let start = rowPtrA[v];
  let end = rowPtrA[v + 1u];
  if (start == end) { return; }

  var sum = vec3<f32>(0.0);
  for (var k = start; k < end; k = k + 1u) {
    sum = sum + cornerGradA[colIdxA[k]].xyz;
  }
  outGrad[v] = vec4<f32>(outGrad[v].xyz + sum, 0.0);
}

@compute @workgroup_size(64)
fn gather_corner_grad_pair(@builtin(global_invocation_id) gid: vec3<u32>) {
  let v = gid.x;
  if (v >= params.numVerts) { return; }
  if ((bitcast<u32>(candPin[v].w) & 0x8000u) != 0u) { return; }

  let sA = rowPtrA[v];
  let eA = rowPtrA[v + 1u];
  let sB = rowPtrB[v];
  let eB = rowPtrB[v + 1u];
  if (sA == eA && sB == eB) { return; }

  var sum = vec3<f32>(0.0);
  for (var k = sA; k < eA; k = k + 1u) {
    sum = sum + cornerGradA[colIdxA[k]].xyz;
  }
  for (var k = sB; k < eB; k = k + 1u) {
    sum = sum + cornerGradB[colIdxB[k]].xyz;
  }
  outGrad[v] = vec4<f32>(outGrad[v].xyz + sum, 0.0);
}
`,Uo=`// Point / barycentric / patch spring (grab/attachment with optional force cap & damping)
// and garment edge stitch gradient passes.
// Uses lock-free CAS atomicAddF32 on gradBuf viewed as array<atomic<u32>> (4 u32/vertex).
// Storage buffers: 5 (<= 8 WebGPU baseline limit).

struct ConstraintParams {
  numSprings: u32,
  numStitches: u32,
  invDt: f32,
  _pad1: u32,
}

// 64-byte spring record supporting 1-to-4 weighted vertices (single, triangle, tet, or patch grab)
struct SpringRecord {
  targetAndK: vec4<f32>,  // xyz = target, w = stiffness (N/m)
  verts: vec4<u32>,       // up to 4 global vertex IDs
  weights: vec4<f32>,     // normalized weights summing to 1 (unused slots = 0)
  extra: vec4<f32>,       // x = maxForce (N, 0 = uncapped), y = damping (N*s/m), z = enabled (>0.5), w = 0
}

// 32-byte stitch record
struct StitchRecord {
  ids: vec4<u32>,        // x = i, y = j, z = k, w = enabled (0/1)
  params: vec4<f32>,     // x = ratio, y = stiffness
}

@group(0) @binding(0) var<uniform> cParams: ConstraintParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> springs: array<SpringRecord>;
@group(0) @binding(4) var<storage, read> stitches: array<StitchRecord>;
@group(0) @binding(5) var<storage, read_write> gradU32: array<atomic<u32>>;

fn atomic_add_f32(slot: u32, delta: f32) {
  if (delta == 0.0) { return; }
  var oldBits = atomicLoad(&gradU32[slot]);
  loop {
    let nextBits = bitcast<u32>(bitcast<f32>(oldBits) + delta);
    let res = atomicCompareExchangeWeak(&gradU32[slot], oldBits, nextBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

fn atomic_add_vec3(vid: u32, g: vec3<f32>) {
  let base = vid * 4u;
  atomic_add_f32(base, g.x);
  atomic_add_f32(base + 1u, g.y);
  atomic_add_f32(base + 2u, g.z);
}

@compute @workgroup_size(64)
fn eval_constraints(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;

  if (idx < cParams.numSprings) {
    let sp = springs[idx];
    if (sp.extra.z > 0.5 && sp.targetAndK.w > 0.0 && (bitcast<u32>(candPin[sp.verts.x].w) & 0x8000u) == 0u) {
      let w = sp.weights;
      var p = vec3<f32>(0.0);
      var pPrev = vec3<f32>(0.0);
      if (w.x > 0.0) {
        p = p + w.x * candPin[sp.verts.x].xyz;
        pPrev = pPrev + w.x * posMass[sp.verts.x].xyz;
      }
      if (w.y > 0.0) {
        p = p + w.y * candPin[sp.verts.y].xyz;
        pPrev = pPrev + w.y * posMass[sp.verts.y].xyz;
      }
      if (w.z > 0.0) {
        p = p + w.z * candPin[sp.verts.z].xyz;
        pPrev = pPrev + w.z * posMass[sp.verts.z].xyz;
      }
      if (w.w > 0.0) {
        p = p + w.w * candPin[sp.verts.w].xyz;
        pPrev = pPrev + w.w * posMass[sp.verts.w].xyz;
      }

      let gap = p - sp.targetAndK.xyz;
      var f = sp.targetAndK.w * gap;

      // Optional velocity damping opposing anchor motion: +damping * (p - pPrev) / dt
      let damp = sp.extra.y;
      if (damp > 0.0) {
        f = f + (damp * cParams.invDt) * (p - pPrev);
      }

      // Optional smooth force magnitude cap (Newtons)
      let maxF = sp.extra.x;
      if (maxF > 0.0) {
        let fLen = length(f);
        if (fLen > maxF) {
          f = f * (maxF / fLen);
        }
      }

      if (w.x > 0.0) { atomic_add_vec3(sp.verts.x, w.x * f); }
      if (w.y > 0.0) { atomic_add_vec3(sp.verts.y, w.y * f); }
      if (w.z > 0.0) { atomic_add_vec3(sp.verts.z, w.z * f); }
      if (w.w > 0.0) { atomic_add_vec3(sp.verts.w, w.w * f); }
    }
  }

  if (idx < cParams.numStitches) {
    let st = stitches[idx];
    if (st.ids.w != 0u && st.params.y > 0.0) {
      let i = st.ids.x;
      let j = st.ids.y;
      let k = st.ids.z;
      let fi = bitcast<u32>(candPin[i].w);
      let fj = bitcast<u32>(candPin[j].w);
      if (((fi | fj) & 0x20000000u) == 0u && ((fi & fj) & 0x8000u) == 0u) {
        let r = st.params.x;
        let stiff = st.params.y;
        let xi = candPin[i].xyz;
        let xj = candPin[j].xyz;
        let xk = candPin[k].xyz;
        let gap = (xi - xj) - r * (xk - xj);
        let f = stiff * gap;
        atomic_add_vec3(i, f);
        atomic_add_vec3(j, -(1.0 - r) * f);
        atomic_add_vec3(k, -r * f);
      }
    }
  }
}
`,Ei=`// Vertex-Triangle (VT) self & inter-body contact barrier + smoothed Coulomb friction gradients.
// Matches \`zhojyu/nedo/nedo/energy/kernels.py::cloth_vt_gradient\`.
// Dispatched via dispatchWorkgroupsIndirect from active VT pair count.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).

struct ContactEvalParams {
  radius: f32,
  stiffness: f32,
  frictionSmooth: f32,
  edgeEps: f32,
  vtCap: u32,
  eeCap: u32,
  _pad0: u32,
  _pad1: u32,
}

@group(0) @binding(0) var<uniform> params: ContactEvalParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> vertProps: array<vec4<f32>>; // z = clothFriction
@group(0) @binding(4) var<storage, read> surfFaces: array<vec4<u32>>;
@group(0) @binding(5) var<storage, read> vtPairs: array<vec2<u32>>;   // (vertId, surfFaceId)
@group(0) @binding(6) var<storage, read> counters: array<u32>;        // [0]=vtCount, [1]=eeCount
@group(0) @binding(7) var<storage, read_write> gradU32: array<atomic<u32>>;

fn atomic_add_f32(slot: u32, delta: f32) {
  if (delta == 0.0) { return; }
  var oldBits = atomicLoad(&gradU32[slot]);
  loop {
    let nextBits = bitcast<u32>(bitcast<f32>(oldBits) + delta);
    let res = atomicCompareExchangeWeak(&gradU32[slot], oldBits, nextBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

fn atomic_add_vec3(vid: u32, g: vec3<f32>) {
  let base = vid * 4u;
  atomic_add_f32(base, g.x);
  atomic_add_f32(base + 1u, g.y);
  atomic_add_f32(base + 2u, g.z);
}

struct TriClosest {
  point: vec3<f32>,
  bary: vec3<f32>,
}

fn triangle_closest_point(a: vec3<f32>, b: vec3<f32>, c: vec3<f32>, p: vec3<f32>) -> TriClosest {
  let ab = b - a;
  let ac = c - a;
  let n = cross(ab, ac);
  let areaSq = dot(n, n);
  if (areaSq > 0.0) {
    let v = dot(cross(p - a, ac), n) / areaSq;
    let w = dot(cross(ab, p - a), n) / areaSq;
    let u = 1.0 - v - w;
    if (u >= 0.0 && v >= 0.0 && w >= 0.0) {
      return TriClosest(a + v * ab + w * ac, vec3<f32>(u, v, w));
    }
  }
  var bestPt = a;
  var bestBary = vec3<f32>(1.0, 0.0, 0.0);
  var bestDistSq = dot(p - a, p - a);

  // Edge AB
  {
    let l2 = dot(ab, ab);
    if (l2 > 0.0) {
      let t = clamp(dot(p - a, ab) / l2, 0.0, 1.0);
      let pt = a + t * ab;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestDistSq) { bestDistSq = d2; bestPt = pt; bestBary = vec3<f32>(1.0 - t, t, 0.0); }
    }
  }
  // Edge BC
  {
    let bc = c - b;
    let l2 = dot(bc, bc);
    if (l2 > 0.0) {
      let t = clamp(dot(p - b, bc) / l2, 0.0, 1.0);
      let pt = b + t * bc;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestDistSq) { bestDistSq = d2; bestPt = pt; bestBary = vec3<f32>(0.0, 1.0 - t, t); }
    }
  }
  // Edge CA
  {
    let ca = a - c;
    let l2 = dot(ca, ca);
    if (l2 > 0.0) {
      let t = clamp(dot(p - c, ca) / l2, 0.0, 1.0);
      let pt = c + t * ca;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestDistSq) { bestDistSq = d2; bestPt = pt; bestBary = vec3<f32>(t, 0.0, 1.0 - t); }
    }
  }
  return TriClosest(bestPt, bestBary);
}

fn friction_grad(rel: vec3<f32>, n: vec3<f32>, muLoad: f32, eps: f32) -> vec3<f32> {
  let tangent = rel - dot(rel, n) * n;
  let dist = length(tangent);
  if (dist <= 0.0 || muLoad <= 0.0) { return vec3<f32>(0.0); }
  var deriv = muLoad;
  if (dist < eps) {
    let ratio = dist / eps;
    deriv = muLoad * ratio * (2.0 - ratio);
  }
  let g = (deriv / dist) * tangent;
  return g - dot(g, n) * n;
}

@compute @workgroup_size(64)
fn cloth_vt_gradient(@builtin(global_invocation_id) gid: vec3<u32>) {
  let count = min(counters[0], params.vtCap);
  let pairIdx = gid.x;
  if (pairIdx >= count || params.stiffness <= 0.0) { return; }

  let pair = vtPairs[pairIdx];
  let vId = pair.x;
  let fId = pair.y;
  let tri = surfFaces[fId];
  let t0 = tri.x;
  let t1 = tri.y;
  let t2 = tri.z;

  let p = candPin[vId].xyz;
  let a = candPin[t0].xyz;
  let b = candPin[t1].xyz;
  let c = candPin[t2].xyz;

  // Quick AABB reject
  let lo = min(a, min(b, c));
  let hi = max(a, max(b, c));
  let gapV = max(max(lo - p, p - hi), vec3<f32>(0.0));
  let r = params.radius;
  if (dot(gapV, gapV) >= r * r) { return; }

  let cl = triangle_closest_point(a, b, c, p);
  let sep = p - cl.point;
  let dist = length(sep);
  if (dist <= 1e-9 || dist >= r) { return; }

  let normal = sep / dist;
  let pen = r - dist;
  let load = params.stiffness * (pen / r) * pen;

  let w = vec4<f32>(1.0, -cl.bary.x, -cl.bary.y, -cl.bary.z);
  let rel = w.x * (p - posMass[vId].xyz)
          + w.y * (a - posMass[t0].xyz)
          + w.z * (b - posMass[t1].xyz)
          + w.w * (c - posMass[t2].xyz);

  let muF = min(vertProps[vId].z, vertProps[t0].z);
  let slipG = friction_grad(rel, normal, muF * load, params.frictionSmooth);
  let force = -load * normal + slipG;

  atomic_add_vec3(vId, w.x * force);
  atomic_add_vec3(t0, w.y * force);
  atomic_add_vec3(t1, w.z * force);
  atomic_add_vec3(t2, w.w * force);
}
`,Li=`// Edge-Edge (EE) self & inter-body contact barrier + smoothed Coulomb friction gradients.
// Matches \`zhojyu/nedo/nedo/energy/kernels.py::cloth_ee_gradient\`.
// Dispatched via dispatchWorkgroupsIndirect from active EE pair count.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).

struct ContactEvalParams {
  radius: f32,
  stiffness: f32,
  frictionSmooth: f32,
  edgeEps: f32,
  vtCap: u32,
  eeCap: u32,
  _pad0: u32,
  _pad1: u32,
}

@group(0) @binding(0) var<uniform> params: ContactEvalParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> vertProps: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> surfEdges: array<vec2<u32>>;
@group(0) @binding(5) var<storage, read> eePairs: array<vec2<u32>>;
@group(0) @binding(6) var<storage, read> counters: array<u32>;
@group(0) @binding(7) var<storage, read_write> gradU32: array<atomic<u32>>;

fn atomic_add_f32(slot: u32, delta: f32) {
  if (delta == 0.0) { return; }
  var oldBits = atomicLoad(&gradU32[slot]);
  loop {
    let nextBits = bitcast<u32>(bitcast<f32>(oldBits) + delta);
    let res = atomicCompareExchangeWeak(&gradU32[slot], oldBits, nextBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

fn atomic_add_vec3(vid: u32, g: vec3<f32>) {
  let base = vid * 4u;
  atomic_add_f32(base, g.x);
  atomic_add_f32(base + 1u, g.y);
  atomic_add_f32(base + 2u, g.z);
}

fn diff_prod(a: f32, b: f32, c: f32, d: f32) -> f32 {
  let cd = c * d;
  return fma(a, b, -cd) + fma(-c, d, cd);
}

fn closest_edge_edge(p: vec3<f32>, q: vec3<f32>, c: vec3<f32>, d: vec3<f32>, eps: f32) -> vec2<f32> {
  let u = q - p;
  let v = d - c;
  let r = p - c;
  let a = dot(u, u);
  let e = dot(v, v);
  let f = dot(v, r);
  let cDot = dot(u, r);
  let b = dot(u, v);

  var s = 0.0;
  var t = 0.0;
  if (a <= eps && e <= eps) {
    return vec2<f32>(0.0, 0.0);
  }
  if (a <= eps) {
    t = clamp(f / e, 0.0, 1.0);
    return vec2<f32>(0.0, t);
  }
  if (e <= eps) {
    s = clamp(-cDot / a, 0.0, 1.0);
    return vec2<f32>(s, 0.0);
  }

  let denom = diff_prod(a, e, b, b);
  if (denom > 0.0) {
    s = clamp(diff_prod(b, f, cDot, e) / denom, 0.0, 1.0);
  } else {
    s = 0.0;
  }
  t = (b * s + f) / e;
  if (t < 0.0) {
    t = 0.0;
    s = clamp(-cDot / a, 0.0, 1.0);
  } else if (t > 1.0) {
    t = 1.0;
    s = clamp((b - cDot) / a, 0.0, 1.0);
  }
  return vec2<f32>(s, t);
}

fn friction_grad(rel: vec3<f32>, n: vec3<f32>, muLoad: f32, eps: f32) -> vec3<f32> {
  let tangent = rel - dot(rel, n) * n;
  let dist = length(tangent);
  if (dist <= 0.0 || muLoad <= 0.0) { return vec3<f32>(0.0); }
  var deriv = muLoad;
  if (dist < eps) {
    let ratio = dist / eps;
    deriv = muLoad * ratio * (2.0 - ratio);
  }
  let g = (deriv / dist) * tangent;
  return g - dot(g, n) * n;
}

@compute @workgroup_size(64)
fn cloth_ee_gradient(@builtin(global_invocation_id) gid: vec3<u32>) {
  let count = min(counters[1], params.eeCap);
  let pairIdx = gid.x;
  if (pairIdx >= count || params.stiffness <= 0.0) { return; }

  let pair = eePairs[pairIdx];
  let ea = surfEdges[pair.x];
  let eb = surfEdges[pair.y];
  let a0 = ea.x;
  let a1 = ea.y;
  let b0 = eb.x;
  let b1 = eb.y;

  let pa0 = candPin[a0].xyz;
  let pa1 = candPin[a1].xyz;
  let pb0 = candPin[b0].xyz;
  let pb1 = candPin[b1].xyz;

  // Quick AABB reject
  let lo0 = min(pa0, pa1);
  let hi0 = max(pa0, pa1);
  let lo1 = min(pb0, pb1);
  let hi1 = max(pb0, pb1);
  let gapV = max(max(lo0 - hi1, lo1 - hi0), vec3<f32>(0.0));
  let r = params.radius;
  if (dot(gapV, gapV) >= r * r) { return; }

  let st = closest_edge_edge(pa0, pa1, pb0, pb1, params.edgeEps);
  let sep = (pa0 + st.x * (pa1 - pa0)) - (pb0 + st.y * (pb1 - pb0));
  let dist = length(sep);
  if (dist <= 1e-9 || dist >= r) { return; }

  let normal = sep / dist;
  let pen = r - dist;
  let load = params.stiffness * (pen / r) * pen;

  let w = vec4<f32>(1.0 - st.x, st.x, st.y - 1.0, -st.y);
  let rel = w.x * (pa0 - posMass[a0].xyz)
          + w.y * (pa1 - posMass[a1].xyz)
          + w.z * (pb0 - posMass[b0].xyz)
          + w.w * (pb1 - posMass[b1].xyz);

  let muF = min(vertProps[a0].z, vertProps[b0].z);
  let slipG = friction_grad(rel, normal, muF * load, params.frictionSmooth);
  let force = -load * normal + slipG;

  atomic_add_vec3(a0, w.x * force);
  atomic_add_vec3(a1, w.y * force);
  atomic_add_vec3(b0, w.z * force);
  atomic_add_vec3(b1, w.w * force);
}
`,Vi=`// GPU Flat-BVH Triangle Mesh Collider closest-point signed-distance contact & friction pass.
// Transforms query vertices into collider local space so rigid/kinematic meshes require ZERO BVH refit.
// Uses angle-weighted barycentric pseudo-normals for exact inside/outside sign classification.
// Storage buffers: 8 (<= 8 WebGPU baseline limit).

struct TriMeshParams {
  pos: vec4<f32>,          // xyz = world position, w = friction
  prevPos: vec4<f32>,      // xyz = prev world position, w = maxQueryDist
  quat: vec4<f32>,         // current rotation quaternion
  prevQuat: vec4<f32>,     // previous rotation quaternion
  contactRadius: f32,
  contactStiffness: f32,
  frictionSmooth: f32,
  numVerts: u32,
  collisionFilter: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
}

struct BvhNode {
  minAndLeft: vec4<f32>,   // xyz = aabbMin, w = bitcast<f32>(leftChild or firstTri)
  maxAndRight: vec4<f32>,  // xyz = aabbMax, w = bitcast<f32>(rightChild or 0x80000000|count)
}

struct TriVert {
  pos: vec4<f32>,
  norm: vec4<f32>,
}

@group(0) @binding(0) var<uniform> params: TriMeshParams;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> vertProps: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> bvhNodes: array<BvhNode>;
@group(0) @binding(5) var<storage, read> meshVerts: array<TriVert>;
@group(0) @binding(6) var<storage, read> meshTris: array<vec4<u32>>;
@group(0) @binding(7) var<storage, read_write> gradBuf: array<vec4<f32>>;
@group(0) @binding(8) var<storage, read> bodyCull: array<u32>;

fn quat_conj(q: vec4<f32>) -> vec4<f32> { return vec4<f32>(-q.xyz, q.w); }

fn quat_rotate(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn aabb_dist_sq(p: vec3<f32>, bmin: vec3<f32>, bmax: vec3<f32>) -> f32 {
  let g = max(max(bmin - p, p - bmax), vec3<f32>(0.0));
  return dot(g, g);
}

struct TriClosest {
  point: vec3<f32>,
  bary: vec3<f32>,
}

fn triangle_closest_point(a: vec3<f32>, b: vec3<f32>, c: vec3<f32>, p: vec3<f32>) -> TriClosest {
  let ab = b - a;
  let ac = c - a;
  let n = cross(ab, ac);
  let areaSq = dot(n, n);
  if (areaSq > 0.0) {
    let v = dot(cross(p - a, ac), n) / areaSq;
    let w = dot(cross(ab, p - a), n) / areaSq;
    let u = 1.0 - v - w;
    if (u >= 0.0 && v >= 0.0 && w >= 0.0) {
      return TriClosest(a + v * ab + w * ac, vec3<f32>(u, v, w));
    }
  }
  var bestPt = a;
  var bestBary = vec3<f32>(1.0, 0.0, 0.0);
  var bestDistSq = dot(p - a, p - a);
  {
    let l2 = dot(ab, ab);
    if (l2 > 0.0) {
      let t = clamp(dot(p - a, ab) / l2, 0.0, 1.0);
      let pt = a + t * ab;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestDistSq) { bestDistSq = d2; bestPt = pt; bestBary = vec3<f32>(1.0 - t, t, 0.0); }
    }
  }
  {
    let bc = c - b;
    let l2 = dot(bc, bc);
    if (l2 > 0.0) {
      let t = clamp(dot(p - b, bc) / l2, 0.0, 1.0);
      let pt = b + t * bc;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestDistSq) { bestDistSq = d2; bestPt = pt; bestBary = vec3<f32>(0.0, 1.0 - t, t); }
    }
  }
  {
    let ca = a - c;
    let l2 = dot(ca, ca);
    if (l2 > 0.0) {
      let t = clamp(dot(p - c, ca) / l2, 0.0, 1.0);
      let pt = c + t * ca;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestDistSq) { bestDistSq = d2; bestPt = pt; bestBary = vec3<f32>(t, 0.0, 1.0 - t); }
    }
  }
  return TriClosest(bestPt, bestBary);
}

fn eval_contact_load(pen: f32, r: f32, k: f32) -> f32 {
  let pen0 = 2.0 * r;
  if (pen <= pen0) {
    return k * (pen / r) * pen;
  }
  let cap = 2.0 * r;
  let u = min((pen - pen0) / cap, 20.0);
  return 4.0 * k * r + 4.0 * k * cap * tanh(u);
}

fn friction_grad(rel: vec3<f32>, n: vec3<f32>, muLoad: f32, eps: f32) -> vec3<f32> {
  let tangent = rel - dot(rel, n) * n;
  let dist = length(tangent);
  if (dist <= 0.0 || muLoad <= 0.0) { return vec3<f32>(0.0); }
  var deriv = muLoad;
  if (dist < eps) {
    let ratio = dist / eps;
    deriv = muLoad * ratio * (2.0 - ratio);
  }
  let g = (deriv / dist) * tangent;
  return g - dot(g, n) * n;
}

@compute @workgroup_size(64)
fn trimesh_bvh_contact(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts || params.contactStiffness <= 0.0) { return; }

  let cVec = candPin[i];
  let flags = bitcast<u32>(cVec.w);
  if ((flags & 0x8000u) != 0u) { return; }
  let bIdx = (flags >> 16u) & 0x0fffu;
  let bFilter = bodyCull[bIdx * 128u + 1u];
  let cFilter = params.collisionFilter;
  if ((((bFilter & 0xffffu) & (cFilter >> 16u)) == 0u) || (((cFilter & 0xffffu) & (bFilter >> 16u)) == 0u)) {
    return;
  }
  let xWorld = cVec.xyz;
  let qInv = quat_conj(params.quat);
  let pLocal = quat_rotate(qInv, xWorld - params.pos.xyz);

  let maxD = params.prevPos.w;
  var bestDistSq = maxD * maxD;

  // Quick root AABB cull
  let root = bvhNodes[0];
  if (aabb_dist_sq(pLocal, root.minAndLeft.xyz, root.maxAndRight.xyz) >= bestDistSq) {
    return;
  }

  var stack: array<u32, 64>;
  var sp = 1u;
  stack[0] = 0u;

  var found = false;
  var bestLocalPt = vec3<f32>(0.0);
  var bestPseudoN = vec3<f32>(0.0, 1.0, 0.0);

  while (sp > 0u) {
    sp = sp - 1u;
    let nodeIdx = stack[sp];
    let node = bvhNodes[nodeIdx];
    if (aabb_dist_sq(pLocal, node.minAndLeft.xyz, node.maxAndRight.xyz) >= bestDistSq) {
      continue;
    }

    let leftOrFirst = bitcast<u32>(node.minAndLeft.w);
    let rightOrCount = bitcast<u32>(node.maxAndRight.w);
    if ((rightOrCount & 0x80000000u) != 0u) {
      // Leaf node
      let count = rightOrCount & 0x7fffffffu;
      for (var t = 0u; t < count; t = t + 1u) {
        let tri = meshTris[leftOrFirst + t];
        let va = meshVerts[tri.x];
        let vb = meshVerts[tri.y];
        let vc = meshVerts[tri.z];
        let cl = triangle_closest_point(va.pos.xyz, vb.pos.xyz, vc.pos.xyz, pLocal);
        let diff = pLocal - cl.point;
        let d2 = dot(diff, diff);
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          bestLocalPt = cl.point;
          let interpN = cl.bary.x * va.norm.xyz + cl.bary.y * vb.norm.xyz + cl.bary.z * vc.norm.xyz;
          let fnCross = cross(vb.pos.xyz - va.pos.xyz, vc.pos.xyz - va.pos.xyz);
          let useN = select(fnCross, interpN, dot(interpN, interpN) > 1e-12);
          let useLen = length(useN);
          bestPseudoN = select(vec3<f32>(0.0, 1.0, 0.0), useN / useLen, useLen > 1e-12);
          found = true;
        }
      }
    } else {
      // Internal node: push farther child first so closer child is visited first
      let cL = bvhNodes[leftOrFirst];
      let cR = bvhNodes[rightOrCount];
      let dL = aabb_dist_sq(pLocal, cL.minAndLeft.xyz, cL.maxAndRight.xyz);
      let dR = aabb_dist_sq(pLocal, cR.minAndLeft.xyz, cR.maxAndRight.xyz);
      if (dL < dR) {
        if (dR < bestDistSq && sp < 64u) { stack[sp] = rightOrCount; sp = sp + 1u; }
        if (dL < bestDistSq && sp < 64u) { stack[sp] = leftOrFirst; sp = sp + 1u; }
      } else {
        if (dL < bestDistSq && sp < 64u) { stack[sp] = leftOrFirst; sp = sp + 1u; }
        if (dR < bestDistSq && sp < 64u) { stack[sp] = rightOrCount; sp = sp + 1u; }
      }
    }
  }

  if (!found) { return; }

  let relLocal = pLocal - bestLocalPt;
  let dist = sqrt(bestDistSq);
  let signVal = select(-1.0, 1.0, dot(relLocal, bestPseudoN) >= 0.0);
  let gap = signVal * dist;

  let vp = vertProps[i];
  let r = select(params.contactRadius, vp.w, vp.w > 0.0);
  let pen = max(r - gap, 0.0);
  if (pen <= 0.0) { return; }

  let localN = select(bestPseudoN, signVal * (relLocal / dist), dist > 1e-7);
  let worldN = quat_rotate(params.quat, localN);
  let load = eval_contact_load(pen, r, params.contactStiffness);

  var totalG = -load * worldN;
  let muF = min(vp.y, params.pos.w);
  if (muF > 0.0) {
    let curSurfW = params.pos.xyz + quat_rotate(params.quat, bestLocalPt);
    let prevSurfW = params.prevPos.xyz + quat_rotate(params.prevQuat, bestLocalPt);
    let relW = (xWorld - posMass[i].xyz) - (curSurfW - prevSurfW);
    totalG = totalG + friction_grad(relW, worldN, muF * load, params.frictionSmooth);
  }

  gradBuf[i] = vec4<f32>(gradBuf[i].xyz + totalG, 0.0);
}
`,Kr=`// Stage 1 of NeDO GNN: Pin masking + overflow-safe per-group free-vertex RMS reduction.
// Workgroup-reduced @workgroup_size(128) for BOTH peak/counts and sumSq (128x fewer global atomics!).
// Storage buffers: 6 (<= 8 WebGPU baseline limit).
//
// groupStats layout (4 u32s per solver group g):
//   [g*4 + 0] = bitcast<u32>(peak)   (atomicMax on non-negative f32)
//   [g*4 + 1] = bitcast<u32>(sumSq)  (CAS atomicAddF32)
//   [g*4 + 2] = freeCount            (atomicAdd)
//   [g*4 + 3] = vertCount            (atomicAdd)
//
// groupRanges layout (1 vec4<u32> per solver group g):
//   .x = startVert (64-vert aligned)
//   .y = spanVerts (64-vert aligned)

struct NnReduceParams {
  numVerts: u32,
  numGroups: u32,
  _pad0: u32,
  _pad1: u32,
}

const F32_TINY: f32 = 1.17549435e-38;

@group(0) @binding(0) var<uniform> params: NnReduceParams;
@group(0) @binding(1) var<storage, read> gradBuf: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> rawGrad: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read_write> groupStats: array<atomic<u32>>;
@group(0) @binding(5) var<storage, read_write> groupState: array<vec4<f32>>; // xyz = logScale, w = rms
@group(0) @binding(6) var<storage, read> groupRanges: array<vec4<u32>>;

var<workgroup> smemF32: array<f32, 128>;
var<workgroup> smemFree: array<u32, 128>;
var<workgroup> smemVert: array<u32, 128>;
var<workgroup> smemGrp: array<u32, 128>;

fn atomic_add_f32(idx: u32, delta: f32) {
  if (delta == 0.0) { return; }
  var oldBits = atomicLoad(&groupStats[idx]);
  loop {
    let nextBits = bitcast<u32>(bitcast<f32>(oldBits) + delta);
    let res = atomicCompareExchangeWeak(&groupStats[idx], oldBits, nextBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

@compute @workgroup_size(128)
fn nn_reduce_peak(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let i = gid.x;
  let lane = lid.x;

  var g = 0xffffffffu;
  var pk = 0.0;
  var isFree = 0u;
  var isValid = 0u;
  if (i < params.numVerts) {
    let flags = bitcast<u32>(candPin[i].w);
    if ((flags & 0x8000u) == 0u) {
      isValid = 1u;
      let isPinned = (flags & 1u) != 0u;
      g = (flags >> 1u) & 0x3fffu;
      if (isPinned) {
        rawGrad[i] = vec4<f32>(0.0);
      } else {
        let gr = gradBuf[i].xyz;
        let grFinite = (gr.x == gr.x) && (gr.y == gr.y) && (gr.z == gr.z)
                    && (abs(gr.x) < 1e30) && (abs(gr.y) < 1e30) && (abs(gr.z) < 1e30);
        if (grFinite) {
          rawGrad[i] = vec4<f32>(gr, 0.0);
          isFree = 1u;
          pk = max(abs(gr.x), max(abs(gr.y), abs(gr.z)));
        } else {
          rawGrad[i] = vec4<f32>(0.0);
        }
      }
    }
  }

  smemGrp[lane] = g;
  workgroupBarrier();

  let g0 = smemGrp[0];
  let inG0 = (g0 != 0xffffffffu) && (g == g0);
  smemF32[lane] = select(0.0, pk, inG0);
  smemFree[lane] = select(0u, isFree, inG0);
  smemVert[lane] = select(0u, isValid, inG0);
  workgroupBarrier();

  if (lane < 64u) {
    smemF32[lane] = max(smemF32[lane], smemF32[lane + 64u]);
    smemFree[lane] = smemFree[lane] + smemFree[lane + 64u];
    smemVert[lane] = smemVert[lane] + smemVert[lane + 64u];
  }
  workgroupBarrier();
  if (lane < 32u) {
    smemF32[lane] = max(smemF32[lane], smemF32[lane + 32u]);
    smemFree[lane] = smemFree[lane] + smemFree[lane + 32u];
    smemVert[lane] = smemVert[lane] + smemVert[lane + 32u];
  }
  workgroupBarrier();
  if (lane < 16u) {
    smemF32[lane] = max(smemF32[lane], smemF32[lane + 16u]);
    smemFree[lane] = smemFree[lane] + smemFree[lane + 16u];
    smemVert[lane] = smemVert[lane] + smemVert[lane + 16u];
  }
  workgroupBarrier();
  if (lane < 8u) {
    smemF32[lane] = max(smemF32[lane], smemF32[lane + 8u]);
    smemFree[lane] = smemFree[lane] + smemFree[lane + 8u];
    smemVert[lane] = smemVert[lane] + smemVert[lane + 8u];
  }
  workgroupBarrier();
  if (lane < 4u) {
    smemF32[lane] = max(smemF32[lane], smemF32[lane + 4u]);
    smemFree[lane] = smemFree[lane] + smemFree[lane + 4u];
    smemVert[lane] = smemVert[lane] + smemVert[lane + 4u];
  }
  workgroupBarrier();
  if (lane < 2u) {
    smemF32[lane] = max(smemF32[lane], smemF32[lane + 2u]);
    smemFree[lane] = smemFree[lane] + smemFree[lane + 2u];
    smemVert[lane] = smemVert[lane] + smemVert[lane + 2u];
  }
  workgroupBarrier();

  if (lane == 0u && g0 != 0xffffffffu) {
    let maxPk = max(smemF32[0], smemF32[1]);
    let totFree = smemFree[0] + smemFree[1];
    let totVert = smemVert[0] + smemVert[1];
    if (maxPk > 0.0) { atomicMax(&groupStats[g0 * 4u], bitcast<u32>(maxPk)); }
    if (totFree > 0u) { atomicAdd(&groupStats[g0 * 4u + 2u], totFree); }
    if (totVert > 0u) { atomicAdd(&groupStats[g0 * 4u + 3u], totVert); }
  }
  if (!inG0 && g != 0xffffffffu) {
    atomicAdd(&groupStats[g * 4u + 3u], 1u);
    if (isFree != 0u) {
      atomicAdd(&groupStats[g * 4u + 2u], 1u);
      if (pk > 0.0) { atomicMax(&groupStats[g * 4u], bitcast<u32>(pk)); }
    }
  }
}

@compute @workgroup_size(128)
fn nn_reduce_sq(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let i = gid.x;
  let lane = lid.x;

  var sq = 0.0;
  var g = 0xffffffffu;
  if (i < params.numVerts) {
    let flags = bitcast<u32>(candPin[i].w);
    if ((flags & 0x8000u) == 0u) {
      let isPinned = (flags & 1u) != 0u;
      g = (flags >> 1u) & 0x3fffu;
      if (!isPinned) {
        let pk = bitcast<f32>(atomicLoad(&groupStats[g * 4u]));
        let denom = select(1.0, pk, pk > 0.0);
        let s = rawGrad[i].xyz / denom;
        sq = dot(s, s);
      }
    }
  }
  smemGrp[lane] = g;
  workgroupBarrier();

  let g0 = smemGrp[0];
  let inG0 = (g0 != 0xffffffffu) && (g == g0);
  smemF32[lane] = select(0.0, sq, inG0);
  workgroupBarrier();

  if (lane < 64u) { smemF32[lane] = smemF32[lane] + smemF32[lane + 64u]; }
  workgroupBarrier();
  if (lane < 32u) { smemF32[lane] = smemF32[lane] + smemF32[lane + 32u]; }
  workgroupBarrier();
  if (lane < 16u) { smemF32[lane] = smemF32[lane] + smemF32[lane + 16u]; }
  workgroupBarrier();
  if (lane < 8u) { smemF32[lane] = smemF32[lane] + smemF32[lane + 8u]; }
  workgroupBarrier();
  if (lane < 4u) { smemF32[lane] = smemF32[lane] + smemF32[lane + 4u]; }
  workgroupBarrier();
  if (lane < 2u) { smemF32[lane] = smemF32[lane] + smemF32[lane + 2u]; }
  workgroupBarrier();

  if (lane == 0u && g0 != 0xffffffffu) {
    let tot = smemF32[0] + smemF32[1];
    if (tot > 0.0) {
      atomic_add_f32(g0 * 4u + 1u, tot);
    }
  }
  if (!inG0 && g != 0xffffffffu && sq > 0.0) {
    atomic_add_f32(g * 4u + 1u, sq);
  }
}

@compute @workgroup_size(64)
fn nn_reduce_finalize(@builtin(global_invocation_id) gid: vec3<u32>) {
  let g = gid.x;
  if (g >= params.numGroups) { return; }

  let vertCount = atomicLoad(&groupStats[g * 4u + 3u]);
  if (vertCount == 0u) { return; }

  let pk = bitcast<f32>(atomicLoad(&groupStats[g * 4u]));
  let sumSq = bitcast<f32>(atomicLoad(&groupStats[g * 4u + 1u]));
  let freeCount = atomicLoad(&groupStats[g * 4u + 2u]);
  let count = max(f32(freeCount * 3u), 1.0);
  let meanSq = max(sumSq / count, F32_TINY);
  let rms = max(pk * sqrt(meanSq), F32_TINY);

  let prev = groupState[g];
  groupState[g] = vec4<f32>(prev.xyz, rms);
}

// Generalized per-group fused reduction (1 workgroup per solver group, arbitrary numGroups):
// replaces nn_reduce_peak + nn_reduce_sq + nn_reduce_finalize (3 dispatches -> 1 dispatch)
// with deterministic 256-lane tree reductions and zero atomics.
var<workgroup> smPerGrpF32: array<f32, 256>;
var<workgroup> smPerGrpFree: array<u32, 256>;
var<workgroup> smPerGrpVert: array<u32, 256>;
var<workgroup> smRngStart: u32;
var<workgroup> smRngSpan: u32;
var<workgroup> smPerGrpPeak: f32;
var<workgroup> smPerGrpTotFree: u32;
var<workgroup> smPerGrpTotVert: u32;

@compute @workgroup_size(256)
fn nn_reduce_per_group(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let g = wgId.x;
  if (g >= params.numGroups) { return; }
  let lane = lid.x;

  if (lane == 0u) {
    let rng = groupRanges[g];
    smRngStart = rng.x;
    smRngSpan = rng.y;
  }
  let startVert = workgroupUniformLoad(&smRngStart);
  let spanVerts = workgroupUniformLoad(&smRngSpan);

  // Pass 1: copy/mask rawGrad and accumulate per-lane peak, freeCount, vertCount
  var myPk = 0.0;
  var myFree = 0u;
  var myVert = 0u;
  for (var k = lane; k < spanVerts; k = k + 256u) {
    let i = startVert + k;
    let flags = bitcast<u32>(candPin[i].w);
    if ((flags & 0x8000u) != 0u) { continue; }
    myVert = myVert + 1u;
    if ((flags & 1u) != 0u) {
      rawGrad[i] = vec4<f32>(0.0);
    } else {
      let gr = gradBuf[i].xyz;
      let grFinite = (gr.x == gr.x) && (gr.y == gr.y) && (gr.z == gr.z)
                  && (abs(gr.x) < 1e30) && (abs(gr.y) < 1e30) && (abs(gr.z) < 1e30);
      if (grFinite) {
        rawGrad[i] = vec4<f32>(gr, 0.0);
        myFree = myFree + 1u;
        myPk = max(myPk, max(abs(gr.x), max(abs(gr.y), abs(gr.z))));
      } else {
        rawGrad[i] = vec4<f32>(0.0);
      }
    }
  }

  smPerGrpF32[lane] = myPk;
  smPerGrpFree[lane] = myFree;
  smPerGrpVert[lane] = myVert;
  workgroupBarrier();

  if (lane < 128u) {
    smPerGrpF32[lane] = max(smPerGrpF32[lane], smPerGrpF32[lane + 128u]);
    smPerGrpFree[lane] = smPerGrpFree[lane] + smPerGrpFree[lane + 128u];
    smPerGrpVert[lane] = smPerGrpVert[lane] + smPerGrpVert[lane + 128u];
  }
  workgroupBarrier();
  if (lane < 64u) {
    smPerGrpF32[lane] = max(smPerGrpF32[lane], smPerGrpF32[lane + 64u]);
    smPerGrpFree[lane] = smPerGrpFree[lane] + smPerGrpFree[lane + 64u];
    smPerGrpVert[lane] = smPerGrpVert[lane] + smPerGrpVert[lane + 64u];
  }
  workgroupBarrier();
  if (lane < 32u) {
    smPerGrpF32[lane] = max(smPerGrpF32[lane], smPerGrpF32[lane + 32u]);
    smPerGrpFree[lane] = smPerGrpFree[lane] + smPerGrpFree[lane + 32u];
    smPerGrpVert[lane] = smPerGrpVert[lane] + smPerGrpVert[lane + 32u];
  }
  workgroupBarrier();
  if (lane < 16u) {
    smPerGrpF32[lane] = max(smPerGrpF32[lane], smPerGrpF32[lane + 16u]);
    smPerGrpFree[lane] = smPerGrpFree[lane] + smPerGrpFree[lane + 16u];
    smPerGrpVert[lane] = smPerGrpVert[lane] + smPerGrpVert[lane + 16u];
  }
  workgroupBarrier();
  if (lane < 8u) {
    smPerGrpF32[lane] = max(smPerGrpF32[lane], smPerGrpF32[lane + 8u]);
    smPerGrpFree[lane] = smPerGrpFree[lane] + smPerGrpFree[lane + 8u];
    smPerGrpVert[lane] = smPerGrpVert[lane] + smPerGrpVert[lane + 8u];
  }
  workgroupBarrier();
  if (lane < 4u) {
    smPerGrpF32[lane] = max(smPerGrpF32[lane], smPerGrpF32[lane + 4u]);
    smPerGrpFree[lane] = smPerGrpFree[lane] + smPerGrpFree[lane + 4u];
    smPerGrpVert[lane] = smPerGrpVert[lane] + smPerGrpVert[lane + 4u];
  }
  workgroupBarrier();
  if (lane < 2u) {
    smPerGrpF32[lane] = max(smPerGrpF32[lane], smPerGrpF32[lane + 2u]);
    smPerGrpFree[lane] = smPerGrpFree[lane] + smPerGrpFree[lane + 2u];
    smPerGrpVert[lane] = smPerGrpVert[lane] + smPerGrpVert[lane + 2u];
  }
  workgroupBarrier();

  if (lane == 0u) {
    let totVert = smPerGrpVert[0] + smPerGrpVert[1];
    smPerGrpPeak = max(smPerGrpF32[0], smPerGrpF32[1]);
    smPerGrpTotFree = smPerGrpFree[0] + smPerGrpFree[1];
    smPerGrpTotVert = totVert;
    atomicStore(&groupStats[g * 4u + 3u], totVert);
  }
  let totVertU = workgroupUniformLoad(&smPerGrpTotVert);
  if (totVertU == 0u) { return; }

  // Pass 2: overflow-safe peak-scaled sum of squares
  let pk = smPerGrpPeak;
  let denom = select(1.0, pk, pk > 0.0);
  var mySq = 0.0;
  for (var k = lane; k < spanVerts; k = k + 256u) {
    let i = startVert + k;
    let flags = bitcast<u32>(candPin[i].w);
    if ((flags & 0x8001u) != 0u) { continue; }
    let s = rawGrad[i].xyz / denom;
    mySq = mySq + dot(s, s);
  }

  smPerGrpF32[lane] = mySq;
  workgroupBarrier();
  if (lane < 128u) { smPerGrpF32[lane] = smPerGrpF32[lane] + smPerGrpF32[lane + 128u]; }
  workgroupBarrier();
  if (lane < 64u) { smPerGrpF32[lane] = smPerGrpF32[lane] + smPerGrpF32[lane + 64u]; }
  workgroupBarrier();
  if (lane < 32u) { smPerGrpF32[lane] = smPerGrpF32[lane] + smPerGrpF32[lane + 32u]; }
  workgroupBarrier();
  if (lane < 16u) { smPerGrpF32[lane] = smPerGrpF32[lane] + smPerGrpF32[lane + 16u]; }
  workgroupBarrier();
  if (lane < 8u) { smPerGrpF32[lane] = smPerGrpF32[lane] + smPerGrpF32[lane + 8u]; }
  workgroupBarrier();
  if (lane < 4u) { smPerGrpF32[lane] = smPerGrpF32[lane] + smPerGrpF32[lane + 4u]; }
  workgroupBarrier();
  if (lane < 2u) { smPerGrpF32[lane] = smPerGrpF32[lane] + smPerGrpF32[lane + 2u]; }
  workgroupBarrier();

  if (lane == 0u) {
    let sumSq = smPerGrpF32[0] + smPerGrpF32[1];
    let count = max(f32(smPerGrpTotFree * 3u), 1.0);
    let meanSq = max(sumSq / count, F32_TINY);
    let rms = max(pk * sqrt(meanSq), F32_TINY);
    let prev = groupState[g];
    groupState[g] = vec4<f32>(prev.xyz, rms);
  }
}
`,Ho=`// Stage 2 of NeDO GNN (2D register-tiled 4x8 GEMM, 32 vertices/workgroup, FP32):
// 9D soft-clipped features -> input_encoder(9->96->96, SiLU) -> norm1 -> vec4-packed h0 & v.
// @workgroup_size(12, 8) = 96 threads: tx=0..11 owns 2 vec4s (8 channels), ty=0..7 owns 4 vertices.
// Shared memory: sFeat[32*9] (1.15 KB) + sA[32*4] (2 KB) + sW[16*25] padded (6.4 KB) = 9.55 KB <= 16 KB.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).

struct NnStageParams {
  numVerts: u32,
  numGroups: u32,
  wgStride: u32,
  poolBuckets: u32,
}

const F32_TINY: f32 = 1.17549435e-38;
const LN_EPS: f32 = 1e-5;

// Offsets in vec4<f32> units (element offset / 4):
const WV_ENC0_W: u32 = 0u;      // 0 / 4      (9 * 24)
const WV_ENC0_B: u32 = 216u;    // 864 / 4    (24)
const WV_ENC2_W: u32 = 240u;    // 960 / 4    (96 * 24)
const WV_ENC2_B: u32 = 2544u;   // 10176 / 4  (24)
const WV_NORM1_W: u32 = 2568u;  // 10272 / 4  (24)
const WV_NORM1_B: u32 = 2592u;  // 10368 / 4  (24)

@group(0) @binding(0) var<uniform> params: NnStageParams;
@group(0) @binding(1) var<storage, read> rawGrad: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> histGrad: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> histUpd: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> groupState: array<vec4<f32>>; // xyz=logScale, w=rms
@group(0) @binding(6) var<storage, read> weights: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> h0AndV: array<vec4<f32>>;

var<workgroup> sFeat: array<f32, 288>;    // 32 verts x 9 features (1152 B)
var<workgroup> sA: array<vec4<f32>, 128>; // 32 verts x 4 vec4s (BK=16, 2048 B)
var<workgroup> sW: array<vec4<f32>, 400>; // 16 K-rows x 25 vec4s padded (6400 B), reused for LN
var<workgroup> smSkip: u32;

fn soft_clip(x: f32) -> f32 {
  return 10.0 * tanh(clamp(x * 0.1, -20.0, 20.0));
}

fn silu4(x: vec4<f32>) -> vec4<f32> {
  return x / (vec4<f32>(1.0) + exp(-clamp(x, vec4<f32>(-40.0), vec4<f32>(40.0))));
}

fn reduce_mean_12_x4(tx: u32, ty: u32, v: vec4<f32>) -> vec4<f32> {
  let r = ty * 12u;
  sW[r + tx] = v;
  workgroupBarrier();
  let sum = sW[r + 0u] + sW[r + 1u] + sW[r + 2u] + sW[r + 3u]
          + sW[r + 4u] + sW[r + 5u] + sW[r + 6u] + sW[r + 7u]
          + sW[r + 8u] + sW[r + 9u] + sW[r + 10u] + sW[r + 11u];
  workgroupBarrier();
  return sum * (1.0 / 96.0);
}

@compute @workgroup_size(12, 8)
fn nn_encode(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let baseVid = (wgId.y * params.wgStride + wgId.x) * 32u;
  if (baseVid >= params.numVerts) { return; }
  let tx = lid.x; // 0..11 (2 vec4s = 8 channels)
  let ty = lid.y; // 0..7  (4 verts)
  let tid = ty * 12u + tx;
  // Bodies are 64-vertex aligned, so bit 15 (isInactive) at baseVid is uniform across this 32-vert tile
  if (tid == 0u) {
    smSkip = bitcast<u32>(candPin[baseVid].w) & 0x8000u;
  }
  if (workgroupUniformLoad(&smSkip) != 0u) { return; }
  let vBase = ty * 4u;
  let vid0 = baseVid + vBase;
  let c0 = tx * 2u;

  // 1. Load 9D soft-clipped features for 32 vertices (first 32 threads load 1 vertex each!)
  if (tid < 32u) {
    let vid = baseVid + tid;
    let fOff = tid * 9u;
    var activeVert = false;
    var flags = 0u;
    if (vid < params.numVerts) {
      flags = bitcast<u32>(candPin[vid].w);
      activeVert = (flags & 0x8000u) == 0u;
    }
    if (activeVert) {
      let isPinned = (flags & 1u) != 0u;
      let g = (flags >> 1u) & 0x3fffu;
      let gs = groupState[g];
      let invRms = 1.0 / gs.w;
      let rg = rawGrad[vid].xyz;
      let hg = select(histGrad[vid].xyz, vec3<f32>(0.0), isPinned);
      let hu = select(histUpd[vid].xyz, vec3<f32>(0.0), isPinned);
      let s0 = max(exp(gs.x), F32_TINY);
      let s1 = max(exp(gs.y), F32_TINY);
      let s2 = max(exp(gs.z), F32_TINY);
      sFeat[fOff + 0u] = soft_clip(rg.x * invRms);
      sFeat[fOff + 1u] = soft_clip(rg.y * invRms);
      sFeat[fOff + 2u] = soft_clip(rg.z * invRms);
      sFeat[fOff + 3u] = soft_clip(hg.x * invRms);
      sFeat[fOff + 4u] = soft_clip(hg.y * invRms);
      sFeat[fOff + 5u] = soft_clip(hg.z * invRms);
      sFeat[fOff + 6u] = soft_clip(hu.x / s0);
      sFeat[fOff + 7u] = soft_clip(hu.y / s1);
      sFeat[fOff + 8u] = soft_clip(hu.z / s2);
    } else {
      for (var k = 0u; k < 9u; k = k + 1u) { sFeat[fOff + k] = 0.0; }
    }
  }
  // Cooperatively load W_ENC0_W (9 * 24 = 216 vec4s) into sW with 96 threads!
  {
    let r0 = tid / 24u; let col0 = tid % 24u;
    sW[r0 * 25u + col0] = weights[WV_ENC0_W + tid];
    let i1 = tid + 96u;
    sW[(i1 / 24u) * 25u + (i1 % 24u)] = weights[WV_ENC0_W + i1];
    if (tid < 24u) {
      sW[8u * 25u + tid] = weights[WV_ENC0_W + 192u + tid];
    }
  }
  workgroupBarrier();

  // 2. input_encoder.0: Linear(9 -> 96) + SiLU
  let b0A = weights[WV_ENC0_B + c0];
  let b0B = weights[WV_ENC0_B + c0 + 1u];
  var eA0 = b0A; var eB0 = b0B;
  var eA1 = b0A; var eB1 = b0B;
  var eA2 = b0A; var eB2 = b0B;
  var eA3 = b0A; var eB3 = b0B;
  let f0 = (vBase + 0u) * 9u;
  let f1 = (vBase + 1u) * 9u;
  let f2 = (vBase + 2u) * 9u;
  let f3 = (vBase + 3u) * 9u;
  for (var k = 0u; k < 9u; k = k + 1u) {
    let wA = sW[k * 25u + c0];
    let wB = sW[k * 25u + c0 + 1u];
    let x0 = vec4<f32>(sFeat[f0 + k]);
    let x1 = vec4<f32>(sFeat[f1 + k]);
    let x2 = vec4<f32>(sFeat[f2 + k]);
    let x3 = vec4<f32>(sFeat[f3 + k]);
    eA0 = fma(x0, wA, eA0); eB0 = fma(x0, wB, eB0);
    eA1 = fma(x1, wA, eA1); eB1 = fma(x1, wB, eB1);
    eA2 = fma(x2, wA, eA2); eB2 = fma(x2, wB, eB2);
    eA3 = fma(x3, wA, eA3); eB3 = fma(x3, wB, eB3);
  }
  eA0 = silu4(eA0); eB0 = silu4(eB0);
  eA1 = silu4(eA1); eB1 = silu4(eB1);
  eA2 = silu4(eA2); eB2 = silu4(eB2);
  eA3 = silu4(eA3); eB3 = silu4(eB3);
  workgroupBarrier();

  // 3. input_encoder.2: Linear(96 -> 96) -> h0 (2D-tiled 4x8 GEMM, BK=16)
  let b2A = weights[WV_ENC2_B + c0];
  let b2B = weights[WV_ENC2_B + c0 + 1u];
  var hA0 = b2A; var hB0 = b2B;
  var hA1 = b2A; var hB1 = b2B;
  var hA2 = b2A; var hB2 = b2B;
  var hA3 = b2A; var hB3 = b2B;

  let row0 = tid / 24u; let col0 = tid % 24u;
  let dst0 = row0 * 25u + col0;
  let dst1 = (row0 + 4u) * 25u + col0;
  let dst2 = (row0 + 8u) * 25u + col0;
  let dst3 = (row0 + 12u) * 25u + col0;

  for (var kb = 0u; kb < 6u; kb = kb + 1u) {
    if (tx >= kb * 2u && tx < kb * 2u + 2u) {
      let col = (tx - kb * 2u) * 2u;
      sA[(vBase + 0u) * 4u + col] = eA0; sA[(vBase + 0u) * 4u + col + 1u] = eB0;
      sA[(vBase + 1u) * 4u + col] = eA1; sA[(vBase + 1u) * 4u + col + 1u] = eB1;
      sA[(vBase + 2u) * 4u + col] = eA2; sA[(vBase + 2u) * 4u + col + 1u] = eB2;
      sA[(vBase + 3u) * 4u + col] = eA3; sA[(vBase + 3u) * 4u + col + 1u] = eB3;
    }
    let wOff = WV_ENC2_W + kb * 384u + tid;
    sW[dst0] = weights[wOff + 0u];
    sW[dst1] = weights[wOff + 96u];
    sW[dst2] = weights[wOff + 192u];
    sW[dst3] = weights[wOff + 288u];
    workgroupBarrier();

    for (var col = 0u; col < 4u; col = col + 1u) {
      let x0 = sA[(vBase + 0u) * 4u + col];
      let x1 = sA[(vBase + 1u) * 4u + col];
      let x2 = sA[(vBase + 2u) * 4u + col];
      let x3 = sA[(vBase + 3u) * 4u + col];
      let kr = col * 4u;
      {
        let wA = sW[(kr + 0u) * 25u + c0]; let wB = sW[(kr + 0u) * 25u + c0 + 1u];
        hA0 = fma(vec4<f32>(x0.x), wA, hA0); hB0 = fma(vec4<f32>(x0.x), wB, hB0);
        hA1 = fma(vec4<f32>(x1.x), wA, hA1); hB1 = fma(vec4<f32>(x1.x), wB, hB1);
        hA2 = fma(vec4<f32>(x2.x), wA, hA2); hB2 = fma(vec4<f32>(x2.x), wB, hB2);
        hA3 = fma(vec4<f32>(x3.x), wA, hA3); hB3 = fma(vec4<f32>(x3.x), wB, hB3);
      }
      {
        let wA = sW[(kr + 1u) * 25u + c0]; let wB = sW[(kr + 1u) * 25u + c0 + 1u];
        hA0 = fma(vec4<f32>(x0.y), wA, hA0); hB0 = fma(vec4<f32>(x0.y), wB, hB0);
        hA1 = fma(vec4<f32>(x1.y), wA, hA1); hB1 = fma(vec4<f32>(x1.y), wB, hB1);
        hA2 = fma(vec4<f32>(x2.y), wA, hA2); hB2 = fma(vec4<f32>(x2.y), wB, hB2);
        hA3 = fma(vec4<f32>(x3.y), wA, hA3); hB3 = fma(vec4<f32>(x3.y), wB, hB3);
      }
      {
        let wA = sW[(kr + 2u) * 25u + c0]; let wB = sW[(kr + 2u) * 25u + c0 + 1u];
        hA0 = fma(vec4<f32>(x0.z), wA, hA0); hB0 = fma(vec4<f32>(x0.z), wB, hB0);
        hA1 = fma(vec4<f32>(x1.z), wA, hA1); hB1 = fma(vec4<f32>(x1.z), wB, hB1);
        hA2 = fma(vec4<f32>(x2.z), wA, hA2); hB2 = fma(vec4<f32>(x2.z), wB, hB2);
        hA3 = fma(vec4<f32>(x3.z), wA, hA3); hB3 = fma(vec4<f32>(x3.z), wB, hB3);
      }
      {
        let wA = sW[(kr + 3u) * 25u + c0]; let wB = sW[(kr + 3u) * 25u + c0 + 1u];
        hA0 = fma(vec4<f32>(x0.w), wA, hA0); hB0 = fma(vec4<f32>(x0.w), wB, hB0);
        hA1 = fma(vec4<f32>(x1.w), wA, hA1); hB1 = fma(vec4<f32>(x1.w), wB, hB1);
        hA2 = fma(vec4<f32>(x2.w), wA, hA2); hB2 = fma(vec4<f32>(x2.w), wB, hB2);
        hA3 = fma(vec4<f32>(x3.w), wA, hA3); hB3 = fma(vec4<f32>(x3.w), wB, hB3);
      }
    }
    workgroupBarrier();
  }

  // 4. blocks.0.norm1: LayerNorm(h0) -> v
  let ones = vec4<f32>(1.0);
  let mean = reduce_mean_12_x4(tx, ty, vec4<f32>(
    dot(hA0 + hB0, ones), dot(hA1 + hB1, ones), dot(hA2 + hB2, ones), dot(hA3 + hB3, ones),
  ));
  let dA0 = hA0 - mean.x; let dB0 = hB0 - mean.x;
  let dA1 = hA1 - mean.y; let dB1 = hB1 - mean.y;
  let dA2 = hA2 - mean.z; let dB2 = hB2 - mean.z;
  let dA3 = hA3 - mean.w; let dB3 = hB3 - mean.w;
  let variance = reduce_mean_12_x4(tx, ty, vec4<f32>(
    dot(dA0, dA0) + dot(dB0, dB0), dot(dA1, dA1) + dot(dB1, dB1),
    dot(dA2, dA2) + dot(dB2, dB2), dot(dA3, dA3) + dot(dB3, dB3),
  ));
  let inv = inverseSqrt(variance + vec4<f32>(LN_EPS));
  let nwA = weights[WV_NORM1_W + c0]; let nbA = weights[WV_NORM1_B + c0];
  let nwB = weights[WV_NORM1_W + c0 + 1u]; let nbB = weights[WV_NORM1_B + c0 + 1u];

  let vBufBase = params.numVerts * 24u;
  if (vid0 + 0u < params.numVerts) {
    let o = (vid0 + 0u) * 24u + c0;
    h0AndV[o] = hA0; h0AndV[o + 1u] = hB0;
    h0AndV[vBufBase + o] = dA0 * inv.x * nwA + nbA;
    h0AndV[vBufBase + o + 1u] = dB0 * inv.x * nwB + nbB;
  }
  if (vid0 + 1u < params.numVerts) {
    let o = (vid0 + 1u) * 24u + c0;
    h0AndV[o] = hA1; h0AndV[o + 1u] = hB1;
    h0AndV[vBufBase + o] = dA1 * inv.y * nwA + nbA;
    h0AndV[vBufBase + o + 1u] = dB1 * inv.y * nwB + nbB;
  }
  if (vid0 + 2u < params.numVerts) {
    let o = (vid0 + 2u) * 24u + c0;
    h0AndV[o] = hA2; h0AndV[o + 1u] = hB2;
    h0AndV[vBufBase + o] = dA2 * inv.z * nwA + nbA;
    h0AndV[vBufBase + o + 1u] = dB2 * inv.z * nwB + nbB;
  }
  if (vid0 + 3u < params.numVerts) {
    let o = (vid0 + 3u) * 24u + c0;
    h0AndV[o] = hA3; h0AndV[o + 1u] = hB3;
    h0AndV[vBufBase + o] = dA3 * inv.w * nwA + nbA;
    h0AndV[vBufBase + o + 1u] = dB3 * inv.w * nwB + nbB;
  }
}
`,jo=`// FP16-accelerated 2D register-tiled 2x12 double-buffered Stage 2 (nn_encode) when \`shader-f16\` is supported.
// @workgroup_size(8, 16) = 128 threads, 32 vertices/workgroup (2x workgroup occupancy, half live registers).
// Input feature extraction, SiLU, and LayerNorm stats stay strictly in FP32; hidden linear
// weights and activations use f16 for 2x bandwidth + 2x ALU throughput.
// Shared memory: sFeat[32*9] (1.15 KB) + sA[2*96] f16 (1.5 KB) + sW[2*300] f16 (4.8 KB)
//              + sRed[128] vec2<f32> (1.0 KB) = 8.5 KB <= 16 KB baseline!
// Storage buffers: 7 (<= 8 WebGPU baseline limit).

enable f16;

struct NnStageParams {
  numVerts: u32,
  numGroups: u32,
  wgStride: u32,
  poolBuckets: u32,
}

const F32_TINY: f32 = 1.17549435e-38;
const LN_EPS: f32 = 1e-5;

const WV_ENC0_W: u32 = 0u;
const WV_ENC0_B: u32 = 216u;
const WV_ENC2_W: u32 = 240u;
const WV_ENC2_B: u32 = 2544u;
const WV_NORM1_W: u32 = 2568u;
const WV_NORM1_B: u32 = 2592u;

@group(0) @binding(0) var<uniform> params: NnStageParams;
@group(0) @binding(1) var<storage, read> rawGrad: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> histGrad: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> histUpd: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> groupState: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read> weights: array<vec4<f16>>;
@group(0) @binding(7) var<storage, read_write> h0AndV: array<vec4<f16>>;

var<workgroup> sFeat: array<f32, 288>;      // 32 verts x 9 features (1152 B)
var<workgroup> sA: array<vec4<f16>, 192>;   // double-buffered 2 x (32 verts x 3 vec4<f16>) (1536 B)
var<workgroup> sW: array<vec4<f16>, 600>;   // double-buffered 2 x (12 K-rows x 25 vec4<f16>) (4800 B)
var<workgroup> sRed: array<vec2<f32>, 128>; // 16 ty x 8 tx (1024 B)
var<workgroup> smSkip: u32;

fn soft_clip(x: f32) -> f32 {
  return 10.0 * tanh(clamp(x * 0.1, -20.0, 20.0));
}

fn silu4(x: vec4<f32>) -> vec4<f32> {
  return x / (vec4<f32>(1.0) + exp(-clamp(x, vec4<f32>(-40.0), vec4<f32>(40.0))));
}

fn reduce_mean_8_x2(tx: u32, ty: u32, v: vec2<f32>) -> vec2<f32> {
  let r = ty * 8u;
  sRed[r + tx] = v;
  workgroupBarrier();
  let sum = sRed[r] + sRed[r + 1u] + sRed[r + 2u] + sRed[r + 3u]
          + sRed[r + 4u] + sRed[r + 5u] + sRed[r + 6u] + sRed[r + 7u];
  workgroupBarrier();
  return sum * (1.0 / 96.0);
}

@compute @workgroup_size(8, 16)
fn nn_encode(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let baseVid = (wgId.y * params.wgStride + wgId.x) * 32u;
  if (baseVid >= params.numVerts) { return; }
  let tx = lid.x; // 0..7  (3 vec4s = 12 channels)
  let ty = lid.y; // 0..15 (2 verts)
  let tid = ty * 8u + tx;
  // Bodies are 64-vertex aligned (divisible by 32), so bit 15 (isInactive) at baseVid is uniform across this tile
  if (tid == 0u) {
    smSkip = bitcast<u32>(candPin[baseVid].w) & 0x8000u;
  }
  if (workgroupUniformLoad(&smSkip) != 0u) { return; }
  let vBase = ty * 2u;
  let vid0 = baseVid + vBase;
  let c0 = tx * 3u;

  // 1. Load 9D soft-clipped features for 32 vertices
  if (tid < 32u) {
    let vid = baseVid + tid;
    let fOff = tid * 9u;
    var activeVert = false;
    var flags = 0u;
    if (vid < params.numVerts) {
      flags = bitcast<u32>(candPin[vid].w);
      activeVert = (flags & 0x8000u) == 0u;
    }
    if (activeVert) {
      let isPinned = (flags & 1u) != 0u;
      let g = (flags >> 1u) & 0x3fffu;
      let gs = groupState[g];
      let invRms = 1.0 / gs.w;
      let rg = rawGrad[vid].xyz;
      let hg = select(histGrad[vid].xyz, vec3<f32>(0.0), isPinned);
      let hu = select(histUpd[vid].xyz, vec3<f32>(0.0), isPinned);
      let s0 = max(exp(gs.x), F32_TINY);
      let s1 = max(exp(gs.y), F32_TINY);
      let s2 = max(exp(gs.z), F32_TINY);
      sFeat[fOff + 0u] = soft_clip(rg.x * invRms);
      sFeat[fOff + 1u] = soft_clip(rg.y * invRms);
      sFeat[fOff + 2u] = soft_clip(rg.z * invRms);
      sFeat[fOff + 3u] = soft_clip(hg.x * invRms);
      sFeat[fOff + 4u] = soft_clip(hg.y * invRms);
      sFeat[fOff + 5u] = soft_clip(hg.z * invRms);
      sFeat[fOff + 6u] = soft_clip(hu.x / s0);
      sFeat[fOff + 7u] = soft_clip(hu.y / s1);
      sFeat[fOff + 8u] = soft_clip(hu.z / s2);
    } else {
      for (var k = 0u; k < 9u; k = k + 1u) { sFeat[fOff + k] = 0.0; }
    }
  }
  // Cooperatively load W_ENC0_W (9 * 24 = 216 vec4<f16>) into sW slot 0
  {
    sW[(tid / 24u) * 25u + (tid % 24u)] = weights[WV_ENC0_W + tid];
    if (tid < 88u) {
      let i1 = tid + 128u;
      sW[(i1 / 24u) * 25u + (i1 % 24u)] = weights[WV_ENC0_W + i1];
    }
  }
  workgroupBarrier();

  // 2. input_encoder.0: Linear(9 -> 96) in FP32 + SiLU -> f16
  let b0A = vec4<f32>(weights[WV_ENC0_B + c0]);
  let b0B = vec4<f32>(weights[WV_ENC0_B + c0 + 1u]);
  let b0C = vec4<f32>(weights[WV_ENC0_B + c0 + 2u]);
  var tA0 = b0A; var tB0 = b0B; var tC0 = b0C;
  var tA1 = b0A; var tB1 = b0B; var tC1 = b0C;
  let f0 = (vBase + 0u) * 9u;
  let f1 = (vBase + 1u) * 9u;
  for (var k = 0u; k < 9u; k = k + 1u) {
    let wA = vec4<f32>(sW[k * 25u + c0]);
    let wB = vec4<f32>(sW[k * 25u + c0 + 1u]);
    let wC = vec4<f32>(sW[k * 25u + c0 + 2u]);
    let x0 = vec4<f32>(sFeat[f0 + k]);
    let x1 = vec4<f32>(sFeat[f1 + k]);
    tA0 = fma(x0, wA, tA0); tB0 = fma(x0, wB, tB0); tC0 = fma(x0, wC, tC0);
    tA1 = fma(x1, wA, tA1); tB1 = fma(x1, wB, tB1); tC1 = fma(x1, wC, tC1);
  }
  let eA0 = vec4<f16>(silu4(tA0)); let eB0 = vec4<f16>(silu4(tB0)); let eC0 = vec4<f16>(silu4(tC0));
  let eA1 = vec4<f16>(silu4(tA1)); let eB1 = vec4<f16>(silu4(tB1)); let eC1 = vec4<f16>(silu4(tC1));
  workgroupBarrier();

  // 3. input_encoder.2: Linear(96 -> 96) -> h0 (2D-tiled 2x12 double-buffered f16 GEMM, BK=12)
  let b2A = weights[WV_ENC2_B + c0];
  let b2B = weights[WV_ENC2_B + c0 + 1u];
  let b2C = weights[WV_ENC2_B + c0 + 2u];
  var mA0 = b2A; var mB0 = b2B; var mC0 = b2C;
  var mA1 = b2A; var mB1 = b2B; var mC1 = b2C;

  let dst0 = (tid / 24u) * 25u + (tid % 24u);
  let i1 = tid + 128u;
  let dst1 = (i1 / 24u) * 25u + (i1 % 24u);
  let i2 = tid + 256u;
  let dst2 = (i2 / 24u) * 25u + (i2 % 24u);

  for (var kb = 0u; kb < 8u; kb = kb + 1u) {
    let buf = kb & 1u;
    let aOff = buf * 96u;
    let wSlot = buf * 300u;
    if (tx == kb) {
      sA[aOff + (vBase + 0u) * 3u + 0u] = eA0; sA[aOff + (vBase + 0u) * 3u + 1u] = eB0; sA[aOff + (vBase + 0u) * 3u + 2u] = eC0;
      sA[aOff + (vBase + 1u) * 3u + 0u] = eA1; sA[aOff + (vBase + 1u) * 3u + 1u] = eB1; sA[aOff + (vBase + 1u) * 3u + 2u] = eC1;
    }
    let wOff = WV_ENC2_W + kb * 288u;
    sW[wSlot + dst0] = weights[wOff + tid];
    sW[wSlot + dst1] = weights[wOff + i1];
    if (tid < 32u) { sW[wSlot + dst2] = weights[wOff + i2]; }
    workgroupBarrier();

    for (var col = 0u; col < 3u; col = col + 1u) {
      let x0 = sA[aOff + (vBase + 0u) * 3u + col];
      let x1 = sA[aOff + (vBase + 1u) * 3u + col];
      let kr = col * 4u;
      {
        let wA = sW[wSlot + (kr + 0u) * 25u + c0]; let wB = sW[wSlot + (kr + 0u) * 25u + c0 + 1u]; let wC = sW[wSlot + (kr + 0u) * 25u + c0 + 2u];
        mA0 = fma(vec4<f16>(x0.x), wA, mA0); mB0 = fma(vec4<f16>(x0.x), wB, mB0); mC0 = fma(vec4<f16>(x0.x), wC, mC0);
        mA1 = fma(vec4<f16>(x1.x), wA, mA1); mB1 = fma(vec4<f16>(x1.x), wB, mB1); mC1 = fma(vec4<f16>(x1.x), wC, mC1);
      }
      {
        let wA = sW[wSlot + (kr + 1u) * 25u + c0]; let wB = sW[wSlot + (kr + 1u) * 25u + c0 + 1u]; let wC = sW[wSlot + (kr + 1u) * 25u + c0 + 2u];
        mA0 = fma(vec4<f16>(x0.y), wA, mA0); mB0 = fma(vec4<f16>(x0.y), wB, mB0); mC0 = fma(vec4<f16>(x0.y), wC, mC0);
        mA1 = fma(vec4<f16>(x1.y), wA, mA1); mB1 = fma(vec4<f16>(x1.y), wB, mB1); mC1 = fma(vec4<f16>(x1.y), wC, mC1);
      }
      {
        let wA = sW[wSlot + (kr + 2u) * 25u + c0]; let wB = sW[wSlot + (kr + 2u) * 25u + c0 + 1u]; let wC = sW[wSlot + (kr + 2u) * 25u + c0 + 2u];
        mA0 = fma(vec4<f16>(x0.z), wA, mA0); mB0 = fma(vec4<f16>(x0.z), wB, mB0); mC0 = fma(vec4<f16>(x0.z), wC, mC0);
        mA1 = fma(vec4<f16>(x1.z), wA, mA1); mB1 = fma(vec4<f16>(x1.z), wB, mB1); mC1 = fma(vec4<f16>(x1.z), wC, mC1);
      }
      {
        let wA = sW[wSlot + (kr + 3u) * 25u + c0]; let wB = sW[wSlot + (kr + 3u) * 25u + c0 + 1u]; let wC = sW[wSlot + (kr + 3u) * 25u + c0 + 2u];
        mA0 = fma(vec4<f16>(x0.w), wA, mA0); mB0 = fma(vec4<f16>(x0.w), wB, mB0); mC0 = fma(vec4<f16>(x0.w), wC, mC0);
        mA1 = fma(vec4<f16>(x1.w), wA, mA1); mB1 = fma(vec4<f16>(x1.w), wB, mB1); mC1 = fma(vec4<f16>(x1.w), wC, mC1);
      }
    }
  }
  workgroupBarrier();

  // 4. blocks.0.norm1: LayerNorm(h0) strictly in FP32 -> store h0 & v as vec4<f16>
  let hA0 = vec4<f32>(mA0); let hB0 = vec4<f32>(mB0); let hC0 = vec4<f32>(mC0);
  let hA1 = vec4<f32>(mA1); let hB1 = vec4<f32>(mB1); let hC1 = vec4<f32>(mC1);

  let ones = vec4<f32>(1.0);
  let mean = reduce_mean_8_x2(tx, ty, vec2<f32>(
    dot(hA0 + hB0 + hC0, ones),
    dot(hA1 + hB1 + hC1, ones),
  ));
  let dA0 = hA0 - mean.x; let dB0 = hB0 - mean.x; let dC0 = hC0 - mean.x;
  let dA1 = hA1 - mean.y; let dB1 = hB1 - mean.y; let dC1 = hC1 - mean.y;
  let variance = reduce_mean_8_x2(tx, ty, vec2<f32>(
    dot(dA0, dA0) + dot(dB0, dB0) + dot(dC0, dC0),
    dot(dA1, dA1) + dot(dB1, dB1) + dot(dC1, dC1),
  ));
  let inv = inverseSqrt(variance + vec2<f32>(LN_EPS));
  let nwA = vec4<f32>(weights[WV_NORM1_W + c0]); let nbA = vec4<f32>(weights[WV_NORM1_B + c0]);
  let nwB = vec4<f32>(weights[WV_NORM1_W + c0 + 1u]); let nbB = vec4<f32>(weights[WV_NORM1_B + c0 + 1u]);
  let nwC = vec4<f32>(weights[WV_NORM1_W + c0 + 2u]); let nbC = vec4<f32>(weights[WV_NORM1_B + c0 + 2u]);

  let vBufBase = params.numVerts * 24u;
  if (vid0 + 0u < params.numVerts) {
    let o = (vid0 + 0u) * 24u + c0;
    h0AndV[o] = mA0; h0AndV[o + 1u] = mB0; h0AndV[o + 2u] = mC0;
    h0AndV[vBufBase + o] = vec4<f16>(dA0 * inv.x * nwA + nbA);
    h0AndV[vBufBase + o + 1u] = vec4<f16>(dB0 * inv.x * nwB + nbB);
    h0AndV[vBufBase + o + 2u] = vec4<f16>(dC0 * inv.x * nwC + nbC);
  }
  if (vid0 + 1u < params.numVerts) {
    let o = (vid0 + 1u) * 24u + c0;
    h0AndV[o] = mA1; h0AndV[o + 1u] = mB1; h0AndV[o + 2u] = mC1;
    h0AndV[vBufBase + o] = vec4<f16>(dA1 * inv.y * nwA + nbA);
    h0AndV[vBufBase + o + 1u] = vec4<f16>(dB1 * inv.y * nwB + nbB);
    h0AndV[vBufBase + o + 2u] = vec4<f16>(dC1 * inv.y * nwC + nbC);
  }
}
`,Ko=`// Stage 3 of NeDO GNN (2D register-tiled 4x8 GEMM, 32 vertices/workgroup, FP32):
// Neighbor mean + MeanGraphBlock(96->384->96 GELU) + output_norm + direction_head(96->96->3, tanh)
// + coalesced striped group pool (1 atomic per 32 vertices).
// @workgroup_size(12, 8) = 96 threads: tx=0..11 owns 2 vec4s (8 channels), ty=0..7 owns 4 vertices.
// Shared memory: sA[32*4] (2 KB) + sW[16*25] padded (6.4 KB) = 8.4 KB <= 16 KB baseline!
// Storage buffers: 7 (<= 8 WebGPU baseline limit).

struct NnStageParams {
  numVerts: u32,
  numGroups: u32,
  wgStride: u32,
  poolBuckets: u32,
}

const LN_EPS: f32 = 1e-5;
const INV_SQRT2: f32 = 0.7071067811865475;

// Offsets in vec4<f32> units (element offset / 4):
const WV_PROJ_W: u32 = 2616u;    // 10464 / 4
const WV_PROJ_B: u32 = 4920u;    // 19680 / 4
const WV_NORM2_W: u32 = 4944u;   // 19776 / 4
const WV_NORM2_B: u32 = 4968u;   // 19872 / 4
const WV_MLP0_W: u32 = 4992u;    // 19968 / 4 (4 contiguous [96, 96] slices!)
const WV_MLP0_B: u32 = 14208u;   // 56832 / 4
const WV_MLP2_W: u32 = 14304u;   // 57216 / 4 (4 contiguous [96, 96] slices!)
const WV_MLP2_B: u32 = 23520u;   // 94080 / 4
const WV_OUTNORM_W: u32 = 23544u;// 94176 / 4
const WV_OUTNORM_B: u32 = 23568u;// 94272 / 4
const WV_DIR0_W: u32 = 23592u;   // 94368 / 4
const WV_DIR0_B: u32 = 25896u;   // 103584 / 4
const WV_DIR2_W: u32 = 25920u;   // 103680 / 4 ([96, 4] padded)
const WV_DIR2_B: u32 = 26016u;   // 104064 / 4 ([4] padded)

@group(0) @binding(0) var<uniform> params: NnStageParams;
@group(0) @binding(1) var<storage, read> h0AndV: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> graphRowPtr: array<u32>;
@group(0) @binding(3) var<storage, read> graphColIdx: array<u32>;
@group(0) @binding(4) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> weights: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> direction: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> poolBuckets: array<atomic<u32>>;

var<workgroup> sA: array<vec4<f32>, 128>; // 32 verts x 4 vec4s (BK=16, 2048 B)
var<workgroup> sW: array<vec4<f32>, 400>; // 16 K-rows x 25 vec4s padded (6400 B), reused for LN/pool/dir2
var<workgroup> smSkip: u32;

fn silu4(x: vec4<f32>) -> vec4<f32> {
  return x / (vec4<f32>(1.0) + exp(-clamp(x, vec4<f32>(-40.0), vec4<f32>(40.0))));
}

fn erf_approx4(x: vec4<f32>) -> vec4<f32> {
  let signVal = select(vec4<f32>(1.0), vec4<f32>(-1.0), x < vec4<f32>(0.0));
  let ax = abs(x);
  let t = vec4<f32>(1.0) / (vec4<f32>(1.0) + 0.3275911 * ax);
  let poly = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
  return signVal * (vec4<f32>(1.0) - poly * exp(-ax * ax));
}

fn gelu_exact4(x: vec4<f32>) -> vec4<f32> {
  return 0.5 * x * (vec4<f32>(1.0) + erf_approx4(x * INV_SQRT2));
}

fn atomic_add_pool(idx: u32, delta: f32) {
  if (delta == 0.0) { return; }
  var oldBits = atomicLoad(&poolBuckets[idx]);
  loop {
    let nextBits = bitcast<u32>(bitcast<f32>(oldBits) + delta);
    let res = atomicCompareExchangeWeak(&poolBuckets[idx], oldBits, nextBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

struct M4x8 {
  a0: vec4<f32>, b0: vec4<f32>,
  a1: vec4<f32>, b1: vec4<f32>,
  a2: vec4<f32>, b2: vec4<f32>,
  a3: vec4<f32>, b3: vec4<f32>,
}

fn agg_nbr8(vid: u32, c0: u32, vBase: u32) -> array<vec4<f32>, 2> {
  if (vid >= params.numVerts) { return array<vec4<f32>, 2>(vec4<f32>(0.0), vec4<f32>(0.0)); }
  let rStart = graphRowPtr[vid];
  let rEnd = graphRowPtr[vid + 1u];
  let invDeg = 1.0 / f32(max(rEnd - rStart, 1u));
  var s0 = vec4<f32>(0.0);
  var s1 = vec4<f32>(0.0);
  for (var e = rStart; e < rEnd; e = e + 1u) {
    let off = vBase + graphColIdx[e] * 24u + c0;
    s0 = s0 + h0AndV[off];
    s1 = s1 + h0AndV[off + 1u];
  }
  return array<vec4<f32>, 2>(s0 * invDeg, s1 * invDeg);
}

fn reduce_mean_12_x4(tx: u32, ty: u32, v: vec4<f32>) -> vec4<f32> {
  let r = ty * 12u;
  sW[r + tx] = v;
  workgroupBarrier();
  let sum = sW[r + 0u] + sW[r + 1u] + sW[r + 2u] + sW[r + 3u]
          + sW[r + 4u] + sW[r + 5u] + sW[r + 6u] + sW[r + 7u]
          + sW[r + 8u] + sW[r + 9u] + sW[r + 10u] + sW[r + 11u];
  workgroupBarrier();
  return sum * (1.0 / 96.0);
}

fn gemm_96x96(tx: u32, ty: u32, tid: u32, wVecBase: u32, inp: M4x8, init: M4x8) -> M4x8 {
  var a0 = init.a0; var b0 = init.b0;
  var a1 = init.a1; var b1 = init.b1;
  var a2 = init.a2; var b2 = init.b2;
  var a3 = init.a3; var b3 = init.b3;
  let vBase = ty * 4u;
  let c0 = tx * 2u;
  let row0 = tid / 24u;
  let col0 = tid % 24u;
  let dst0 = row0 * 25u + col0;
  let dst1 = (row0 + 4u) * 25u + col0;
  let dst2 = (row0 + 8u) * 25u + col0;
  let dst3 = (row0 + 12u) * 25u + col0;

  for (var kb = 0u; kb < 6u; kb = kb + 1u) {
    if (tx >= kb * 2u && tx < kb * 2u + 2u) {
      let col = (tx - kb * 2u) * 2u;
      sA[(vBase + 0u) * 4u + col] = inp.a0; sA[(vBase + 0u) * 4u + col + 1u] = inp.b0;
      sA[(vBase + 1u) * 4u + col] = inp.a1; sA[(vBase + 1u) * 4u + col + 1u] = inp.b1;
      sA[(vBase + 2u) * 4u + col] = inp.a2; sA[(vBase + 2u) * 4u + col + 1u] = inp.b2;
      sA[(vBase + 3u) * 4u + col] = inp.a3; sA[(vBase + 3u) * 4u + col + 1u] = inp.b3;
    }
    let wOff = wVecBase + kb * 384u + tid;
    sW[dst0] = weights[wOff + 0u];
    sW[dst1] = weights[wOff + 96u];
    sW[dst2] = weights[wOff + 192u];
    sW[dst3] = weights[wOff + 288u];
    workgroupBarrier();

    for (var col = 0u; col < 4u; col = col + 1u) {
      let x0 = sA[(vBase + 0u) * 4u + col];
      let x1 = sA[(vBase + 1u) * 4u + col];
      let x2 = sA[(vBase + 2u) * 4u + col];
      let x3 = sA[(vBase + 3u) * 4u + col];
      let kr = col * 4u;
      {
        let wA = sW[(kr + 0u) * 25u + c0]; let wB = sW[(kr + 0u) * 25u + c0 + 1u];
        a0 = fma(vec4<f32>(x0.x), wA, a0); b0 = fma(vec4<f32>(x0.x), wB, b0);
        a1 = fma(vec4<f32>(x1.x), wA, a1); b1 = fma(vec4<f32>(x1.x), wB, b1);
        a2 = fma(vec4<f32>(x2.x), wA, a2); b2 = fma(vec4<f32>(x2.x), wB, b2);
        a3 = fma(vec4<f32>(x3.x), wA, a3); b3 = fma(vec4<f32>(x3.x), wB, b3);
      }
      {
        let wA = sW[(kr + 1u) * 25u + c0]; let wB = sW[(kr + 1u) * 25u + c0 + 1u];
        a0 = fma(vec4<f32>(x0.y), wA, a0); b0 = fma(vec4<f32>(x0.y), wB, b0);
        a1 = fma(vec4<f32>(x1.y), wA, a1); b1 = fma(vec4<f32>(x1.y), wB, b1);
        a2 = fma(vec4<f32>(x2.y), wA, a2); b2 = fma(vec4<f32>(x2.y), wB, b2);
        a3 = fma(vec4<f32>(x3.y), wA, a3); b3 = fma(vec4<f32>(x3.y), wB, b3);
      }
      {
        let wA = sW[(kr + 2u) * 25u + c0]; let wB = sW[(kr + 2u) * 25u + c0 + 1u];
        a0 = fma(vec4<f32>(x0.z), wA, a0); b0 = fma(vec4<f32>(x0.z), wB, b0);
        a1 = fma(vec4<f32>(x1.z), wA, a1); b1 = fma(vec4<f32>(x1.z), wB, b1);
        a2 = fma(vec4<f32>(x2.z), wA, a2); b2 = fma(vec4<f32>(x2.z), wB, b2);
        a3 = fma(vec4<f32>(x3.z), wA, a3); b3 = fma(vec4<f32>(x3.z), wB, b3);
      }
      {
        let wA = sW[(kr + 3u) * 25u + c0]; let wB = sW[(kr + 3u) * 25u + c0 + 1u];
        a0 = fma(vec4<f32>(x0.w), wA, a0); b0 = fma(vec4<f32>(x0.w), wB, b0);
        a1 = fma(vec4<f32>(x1.w), wA, a1); b1 = fma(vec4<f32>(x1.w), wB, b1);
        a2 = fma(vec4<f32>(x2.w), wA, a2); b2 = fma(vec4<f32>(x2.w), wB, b2);
        a3 = fma(vec4<f32>(x3.w), wA, a3); b3 = fma(vec4<f32>(x3.w), wB, b3);
      }
    }
    workgroupBarrier();
  }
  return M4x8(a0, b0, a1, b1, a2, b2, a3, b3);
}

@compute @workgroup_size(12, 8)
fn nn_update(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let baseVid = (wgId.y * params.wgStride + wgId.x) * 32u;
  if (baseVid >= params.numVerts) { return; }
  let tx = lid.x; // 0..11
  let ty = lid.y; // 0..7
  let tid = ty * 12u + tx;
  // Bodies are 64-vertex aligned, so bit 15 (isInactive) at baseVid is uniform across this 32-vert tile
  if (tid == 0u) {
    smSkip = bitcast<u32>(candPin[baseVid].w) & 0x8000u;
  }
  if (workgroupUniformLoad(&smSkip) != 0u) { return; }
  let vid0 = baseVid + ty * 4u;
  let c0 = tx * 2u;
  let vBase = params.numVerts * 24u;

  // 1. Neighbor mean aggregation for 32 vertices
  let nb0 = agg_nbr8(vid0 + 0u, c0, vBase);
  let nb1 = agg_nbr8(vid0 + 1u, c0, vBase);
  let nb2 = agg_nbr8(vid0 + 2u, c0, vBase);
  let nb3 = agg_nbr8(vid0 + 3u, c0, vBase);
  let nbr = M4x8(nb0[0], nb0[1], nb1[0], nb1[1], nb2[0], nb2[1], nb3[0], nb3[1]);

  // 2. r = h0 + projection(mean)
  let bpA = weights[WV_PROJ_B + c0];
  let bpB = weights[WV_PROJ_B + c0 + 1u];
  var rA0 = bpA; var rB0 = bpB; if (vid0 + 0u < params.numVerts) { let o = (vid0 + 0u) * 24u + c0; rA0 = rA0 + h0AndV[o]; rB0 = rB0 + h0AndV[o + 1u]; }
  var rA1 = bpA; var rB1 = bpB; if (vid0 + 1u < params.numVerts) { let o = (vid0 + 1u) * 24u + c0; rA1 = rA1 + h0AndV[o]; rB1 = rB1 + h0AndV[o + 1u]; }
  var rA2 = bpA; var rB2 = bpB; if (vid0 + 2u < params.numVerts) { let o = (vid0 + 2u) * 24u + c0; rA2 = rA2 + h0AndV[o]; rB2 = rB2 + h0AndV[o + 1u]; }
  var rA3 = bpA; var rB3 = bpB; if (vid0 + 3u < params.numVerts) { let o = (vid0 + 3u) * 24u + c0; rA3 = rA3 + h0AndV[o]; rB3 = rB3 + h0AndV[o + 1u]; }
  let r = gemm_96x96(tx, ty, tid, WV_PROJ_W, nbr, M4x8(rA0, rB0, rA1, rB1, rA2, rB2, rA3, rB3));

  // 3. norm2(r) -> n2
  let ones = vec4<f32>(1.0);
  let meanR = reduce_mean_12_x4(tx, ty, vec4<f32>(
    dot(r.a0 + r.b0, ones), dot(r.a1 + r.b1, ones), dot(r.a2 + r.b2, ones), dot(r.a3 + r.b3, ones),
  ));
  let da0 = r.a0 - meanR.x; let db0 = r.b0 - meanR.x;
  let da1 = r.a1 - meanR.y; let db1 = r.b1 - meanR.y;
  let da2 = r.a2 - meanR.z; let db2 = r.b2 - meanR.z;
  let da3 = r.a3 - meanR.w; let db3 = r.b3 - meanR.w;
  let varR = reduce_mean_12_x4(tx, ty, vec4<f32>(
    dot(da0, da0) + dot(db0, db0), dot(da1, da1) + dot(db1, db1),
    dot(da2, da2) + dot(db2, db2), dot(da3, da3) + dot(db3, db3),
  ));
  let iR = inverseSqrt(varR + vec4<f32>(LN_EPS));
  let nwA = weights[WV_NORM2_W + c0]; let nbA = weights[WV_NORM2_B + c0];
  let nwB = weights[WV_NORM2_W + c0 + 1u]; let nbB = weights[WV_NORM2_B + c0 + 1u];
  let n2 = M4x8(
    da0 * iR.x * nwA + nbA, db0 * iR.x * nwB + nbB,
    da1 * iR.y * nwA + nbA, db1 * iR.y * nwB + nbB,
    da2 * iR.z * nwA + nbA, db2 * iR.z * nwB + nbB,
    da3 * iR.w * nwA + nbA, db3 * iR.w * nwB + nbB,
  );

  // 4. MLP: Linear(96->384, GELU) -> Linear(384->96) + r, in 4 slices of 96
  let bmA = weights[WV_MLP2_B + c0];
  let bmB = weights[WV_MLP2_B + c0 + 1u];
  var x = M4x8(
    r.a0 + bmA, r.b0 + bmB, r.a1 + bmA, r.b1 + bmB,
    r.a2 + bmA, r.b2 + bmB, r.a3 + bmA, r.b3 + bmB,
  );
  for (var slice = 0u; slice < 4u; slice = slice + 1u) {
    let b0A = weights[WV_MLP0_B + slice * 24u + c0];
    let b0B = weights[WV_MLP0_B + slice * 24u + c0 + 1u];
    let h = gemm_96x96(
      tx, ty, tid, WV_MLP0_W + slice * 96u * 24u, n2,
      M4x8(b0A, b0B, b0A, b0B, b0A, b0B, b0A, b0B),
    );
    let hAct = M4x8(
      gelu_exact4(h.a0), gelu_exact4(h.b0), gelu_exact4(h.a1), gelu_exact4(h.b1),
      gelu_exact4(h.a2), gelu_exact4(h.b2), gelu_exact4(h.a3), gelu_exact4(h.b3),
    );
    x = gemm_96x96(tx, ty, tid, WV_MLP2_W + slice * 96u * 24u, hAct, x);
  }

  // 5. output_norm(x) -> z
  let meanX = reduce_mean_12_x4(tx, ty, vec4<f32>(
    dot(x.a0 + x.b0, ones), dot(x.a1 + x.b1, ones), dot(x.a2 + x.b2, ones), dot(x.a3 + x.b3, ones),
  ));
  let xa0 = x.a0 - meanX.x; let xb0 = x.b0 - meanX.x;
  let xa1 = x.a1 - meanX.y; let xb1 = x.b1 - meanX.y;
  let xa2 = x.a2 - meanX.z; let xb2 = x.b2 - meanX.z;
  let xa3 = x.a3 - meanX.w; let xb3 = x.b3 - meanX.w;
  let varX = reduce_mean_12_x4(tx, ty, vec4<f32>(
    dot(xa0, xa0) + dot(xb0, xb0), dot(xa1, xa1) + dot(xb1, xb1),
    dot(xa2, xa2) + dot(xb2, xb2), dot(xa3, xa3) + dot(xb3, xb3),
  ));
  let iX = inverseSqrt(varX + vec4<f32>(LN_EPS));
  let owA = weights[WV_OUTNORM_W + c0]; let obA = weights[WV_OUTNORM_B + c0];
  let owB = weights[WV_OUTNORM_W + c0 + 1u]; let obB = weights[WV_OUTNORM_B + c0 + 1u];
  let z = M4x8(
    xa0 * iX.x * owA + obA, xb0 * iX.x * owB + obB,
    xa1 * iX.y * owA + obA, xb1 * iX.y * owB + obB,
    xa2 * iX.z * owA + obA, xb2 * iX.z * owB + obB,
    xa3 * iX.w * owA + obA, xb3 * iX.w * owB + obB,
  );

  // 6. Coalesced striped group pool (64-vert body alignment guarantees single group per tile \u2014 zero cross-group CAS!)
  let g0 = (bitcast<u32>(candPin[baseVid].w) >> 1u) & 0x3fffu;
  let bucket = (baseVid >> 5u) % params.poolBuckets;
  var sumA = vec4<f32>(0.0);
  var sumB = vec4<f32>(0.0);
  if (vid0 + 0u < params.numVerts && (bitcast<u32>(candPin[vid0 + 0u].w) & 0x8000u) == 0u) {
    sumA = sumA + z.a0; sumB = sumB + z.b0;
  }
  if (vid0 + 1u < params.numVerts && (bitcast<u32>(candPin[vid0 + 1u].w) & 0x8000u) == 0u) {
    sumA = sumA + z.a1; sumB = sumB + z.b1;
  }
  if (vid0 + 2u < params.numVerts && (bitcast<u32>(candPin[vid0 + 2u].w) & 0x8000u) == 0u) {
    sumA = sumA + z.a2; sumB = sumB + z.b2;
  }
  if (vid0 + 3u < params.numVerts && (bitcast<u32>(candPin[vid0 + 3u].w) & 0x8000u) == 0u) {
    sumA = sumA + z.a3; sumB = sumB + z.b3;
  }
  sW[ty * 24u + c0] = sumA;
  sW[ty * 24u + c0 + 1u] = sumB;
  workgroupBarrier();
  if (ty < 4u) {
    sW[ty * 24u + c0] = sW[ty * 24u + c0] + sW[(ty + 4u) * 24u + c0];
    sW[ty * 24u + c0 + 1u] = sW[ty * 24u + c0 + 1u] + sW[(ty + 4u) * 24u + c0 + 1u];
  }
  workgroupBarrier();
  if (ty < 2u) {
    sW[ty * 24u + c0] = sW[ty * 24u + c0] + sW[(ty + 2u) * 24u + c0];
    sW[ty * 24u + c0 + 1u] = sW[ty * 24u + c0 + 1u] + sW[(ty + 2u) * 24u + c0 + 1u];
  }
  workgroupBarrier();
  if (ty == 0u) {
    let tA = sW[c0] + sW[24u + c0];
    let tB = sW[c0 + 1u] + sW[24u + c0 + 1u];
    let bIdx = (g0 * params.poolBuckets + bucket) * 96u + c0 * 4u;
    atomic_add_pool(bIdx + 0u, tA.x); atomic_add_pool(bIdx + 1u, tA.y);
    atomic_add_pool(bIdx + 2u, tA.z); atomic_add_pool(bIdx + 3u, tA.w);
    atomic_add_pool(bIdx + 4u, tB.x); atomic_add_pool(bIdx + 5u, tB.y);
    atomic_add_pool(bIdx + 6u, tB.z); atomic_add_pool(bIdx + 7u, tB.w);
  }
  workgroupBarrier();

  // 7. direction_head: Linear(96->96, SiLU) -> Linear(96->3, tanh)
  let bdA = weights[WV_DIR0_B + c0];
  let bdB = weights[WV_DIR0_B + c0 + 1u];
  let d0Raw = gemm_96x96(
    tx, ty, tid, WV_DIR0_W, z,
    M4x8(bdA, bdB, bdA, bdB, bdA, bdB, bdA, bdB),
  );

  let wd0 = weights[WV_DIR2_W + c0 * 4u + 0u].xyz;
  let wd1 = weights[WV_DIR2_W + c0 * 4u + 1u].xyz;
  let wd2 = weights[WV_DIR2_W + c0 * 4u + 2u].xyz;
  let wd3 = weights[WV_DIR2_W + c0 * 4u + 3u].xyz;
  let wd4 = weights[WV_DIR2_W + c0 * 4u + 4u].xyz;
  let wd5 = weights[WV_DIR2_W + c0 * 4u + 5u].xyz;
  let wd6 = weights[WV_DIR2_W + c0 * 4u + 6u].xyz;
  let wd7 = weights[WV_DIR2_W + c0 * 4u + 7u].xyz;
  {
    let a = silu4(d0Raw.a0); let b = silu4(d0Raw.b0);
    sW[(ty * 4u + 0u) * 12u + tx] = vec4<f32>(a.x * wd0 + a.y * wd1 + a.z * wd2 + a.w * wd3 + b.x * wd4 + b.y * wd5 + b.z * wd6 + b.w * wd7, 0.0);
  }
  {
    let a = silu4(d0Raw.a1); let b = silu4(d0Raw.b1);
    sW[(ty * 4u + 1u) * 12u + tx] = vec4<f32>(a.x * wd0 + a.y * wd1 + a.z * wd2 + a.w * wd3 + b.x * wd4 + b.y * wd5 + b.z * wd6 + b.w * wd7, 0.0);
  }
  {
    let a = silu4(d0Raw.a2); let b = silu4(d0Raw.b2);
    sW[(ty * 4u + 2u) * 12u + tx] = vec4<f32>(a.x * wd0 + a.y * wd1 + a.z * wd2 + a.w * wd3 + b.x * wd4 + b.y * wd5 + b.z * wd6 + b.w * wd7, 0.0);
  }
  {
    let a = silu4(d0Raw.a3); let b = silu4(d0Raw.b3);
    sW[(ty * 4u + 3u) * 12u + tx] = vec4<f32>(a.x * wd0 + a.y * wd1 + a.z * wd2 + a.w * wd3 + b.x * wd4 + b.y * wd5 + b.z * wd6 + b.w * wd7, 0.0);
  }
  workgroupBarrier();

  if (tid < 32u) {
    let vid = baseVid + tid;
    if (vid < params.numVerts) {
      let rOff = tid * 12u;
      var s3 = weights[WV_DIR2_B].xyz;
      for (var j = 0u; j < 12u; j = j + 1u) {
        s3 = s3 + sW[rOff + j].xyz;
      }
      direction[vid] = vec4<f32>(tanh(clamp(s3, vec3<f32>(-20.0), vec3<f32>(20.0))), 0.0);
    }
  }
}
`,Qo=`// FP16-accelerated 2D register-tiled 2x12 double-buffered Stage 3 (nn_update) when \`shader-f16\` is supported.
// @workgroup_size(8, 16) = 128 threads, 32 vertices/workgroup:
//   - Cuts live registers/thread in half (~136+ -> ~68) to eliminate register spilling & double SIMD occupancy
//   - Doubles workgroup parallelism across GPU cores (exact divisor of 64-vert body alignment)
//   - Double-buffers sA & sW across K-blocks to cut GEMM workgroupBarrier() count from 16 -> 9 (-350 barriers/substep)
// Weights and hidden linear activations use f16 (2x bandwidth + 2x ALU throughput);
// LayerNorm stats, residual accumulation, GELU, SiLU, group pooling, and direction head output stay strictly FP32.
// Shared memory: sA[2*96] f16 (1.5 KB) + sW[2*300] f16 (4.8 KB) + sRed[384] f32 (6.1 KB) = 12.5 KB <= 16 KB!
// Storage buffers: 7 (<= 8 WebGPU baseline limit).

enable f16;

struct NnStageParams {
  numVerts: u32,
  numGroups: u32,
  wgStride: u32,
  poolBuckets: u32,
}

const LN_EPS: f32 = 1e-5;
const INV_SQRT2: f32 = 0.7071067811865475;

const WV_PROJ_W: u32 = 2616u;
const WV_PROJ_B: u32 = 4920u;
const WV_NORM2_W: u32 = 4944u;
const WV_NORM2_B: u32 = 4968u;
const WV_MLP0_W: u32 = 4992u;
const WV_MLP0_B: u32 = 14208u;
const WV_MLP2_W: u32 = 14304u;
const WV_MLP2_B: u32 = 23520u;
const WV_OUTNORM_W: u32 = 23544u;
const WV_OUTNORM_B: u32 = 23568u;
const WV_DIR0_W: u32 = 23592u;
const WV_DIR0_B: u32 = 25896u;
const WV_DIR2_W: u32 = 25920u;
const WV_DIR2_B: u32 = 26016u;

@group(0) @binding(0) var<uniform> params: NnStageParams;
@group(0) @binding(1) var<storage, read> h0AndV: array<vec4<f16>>;
@group(0) @binding(2) var<storage, read> graphRowPtr: array<u32>;
@group(0) @binding(3) var<storage, read> graphColIdx: array<u32>;
@group(0) @binding(4) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> weights: array<vec4<f16>>;
@group(0) @binding(6) var<storage, read_write> direction: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> poolBuckets: array<atomic<u32>>;

var<workgroup> sA: array<vec4<f16>, 192>;   // double-buffered 2 x (32 verts x 3 vec4<f16>) (1536 B)
var<workgroup> sW: array<vec4<f16>, 600>;   // double-buffered 2 x (12 K-rows x 25 vec4<f16>) (4800 B)
var<workgroup> sRed: array<vec4<f32>, 384>; // FP32 scratch for LN, pool, and single-pass dir2 (6144 B)
var<workgroup> smSkip: u32;

fn silu4(x: vec4<f32>) -> vec4<f32> {
  return x / (vec4<f32>(1.0) + exp(-clamp(x, vec4<f32>(-40.0), vec4<f32>(40.0))));
}

fn erf_approx4(x: vec4<f32>) -> vec4<f32> {
  let signVal = select(vec4<f32>(1.0), vec4<f32>(-1.0), x < vec4<f32>(0.0));
  let ax = abs(x);
  let t = vec4<f32>(1.0) / (vec4<f32>(1.0) + 0.3275911 * ax);
  let poly = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
  return signVal * (vec4<f32>(1.0) - poly * exp(-ax * ax));
}

fn gelu_exact4(x: vec4<f32>) -> vec4<f32> {
  return 0.5 * x * (vec4<f32>(1.0) + erf_approx4(x * INV_SQRT2));
}

fn atomic_add_pool(idx: u32, delta: f32) {
  if (delta == 0.0) { return; }
  var oldBits = atomicLoad(&poolBuckets[idx]);
  loop {
    let nextBits = bitcast<u32>(bitcast<f32>(oldBits) + delta);
    let res = atomicCompareExchangeWeak(&poolBuckets[idx], oldBits, nextBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

struct M2x12H {
  a0: vec4<f16>, b0: vec4<f16>, c0: vec4<f16>,
  a1: vec4<f16>, b1: vec4<f16>, c1: vec4<f16>,
}

fn agg_nbr12(vid: u32, col0: u32, vBase: u32) -> array<vec4<f16>, 3> {
  if (vid >= params.numVerts) {
    return array<vec4<f16>, 3>(vec4<f16>(0.0h), vec4<f16>(0.0h), vec4<f16>(0.0h));
  }
  let rStart = graphRowPtr[vid];
  let rEnd = graphRowPtr[vid + 1u];
  let invDeg = 1.0 / f32(max(rEnd - rStart, 1u));
  var s0 = vec4<f32>(0.0);
  var s1 = vec4<f32>(0.0);
  var s2 = vec4<f32>(0.0);
  for (var e = rStart; e < rEnd; e = e + 1u) {
    let off = vBase + graphColIdx[e] * 24u + col0;
    s0 = s0 + vec4<f32>(h0AndV[off]);
    s1 = s1 + vec4<f32>(h0AndV[off + 1u]);
    s2 = s2 + vec4<f32>(h0AndV[off + 2u]);
  }
  return array<vec4<f16>, 3>(vec4<f16>(s0 * invDeg), vec4<f16>(s1 * invDeg), vec4<f16>(s2 * invDeg));
}

fn reduce_mean_8_x2(tx: u32, ty: u32, v: vec2<f32>) -> vec2<f32> {
  let r = ty * 8u;
  sRed[r + tx] = vec4<f32>(v, 0.0, 0.0);
  workgroupBarrier();
  let sum = sRed[r].xy + sRed[r + 1u].xy + sRed[r + 2u].xy + sRed[r + 3u].xy
          + sRed[r + 4u].xy + sRed[r + 5u].xy + sRed[r + 6u].xy + sRed[r + 7u].xy;
  workgroupBarrier();
  return sum * (1.0 / 96.0);
}

fn gemm_96x96(
  tx: u32, ty: u32, tid: u32, wVecBase: u32, inp: M2x12H,
  bA: vec4<f16>, bB: vec4<f16>, bC: vec4<f16>,
) -> M2x12H {
  var a0 = bA; var b0 = bB; var c0v = bC;
  var a1 = bA; var b1 = bB; var c1v = bC;
  let vBase = ty * 2u;
  let col0 = tx * 3u;
  let dst0 = (tid / 24u) * 25u + (tid % 24u);
  let i1 = tid + 128u;
  let dst1 = (i1 / 24u) * 25u + (i1 % 24u);
  let i2 = tid + 256u;
  let dst2 = (i2 / 24u) * 25u + (i2 % 24u);

  for (var kb = 0u; kb < 8u; kb = kb + 1u) {
    let buf = kb & 1u;
    let aOff = buf * 96u;
    let wSlot = buf * 300u;
    if (tx == kb) {
      sA[aOff + (vBase + 0u) * 3u + 0u] = inp.a0; sA[aOff + (vBase + 0u) * 3u + 1u] = inp.b0; sA[aOff + (vBase + 0u) * 3u + 2u] = inp.c0;
      sA[aOff + (vBase + 1u) * 3u + 0u] = inp.a1; sA[aOff + (vBase + 1u) * 3u + 1u] = inp.b1; sA[aOff + (vBase + 1u) * 3u + 2u] = inp.c1;
    }
    let wOff = wVecBase + kb * 288u;
    sW[wSlot + dst0] = weights[wOff + tid];
    sW[wSlot + dst1] = weights[wOff + i1];
    if (tid < 32u) { sW[wSlot + dst2] = weights[wOff + i2]; }
    workgroupBarrier();

    for (var col = 0u; col < 3u; col = col + 1u) {
      let x0 = sA[aOff + (vBase + 0u) * 3u + col];
      let x1 = sA[aOff + (vBase + 1u) * 3u + col];
      let kr = col * 4u;
      {
        let wA = sW[wSlot + (kr + 0u) * 25u + col0]; let wB = sW[wSlot + (kr + 0u) * 25u + col0 + 1u]; let wC = sW[wSlot + (kr + 0u) * 25u + col0 + 2u];
        a0 = fma(vec4<f16>(x0.x), wA, a0); b0 = fma(vec4<f16>(x0.x), wB, b0); c0v = fma(vec4<f16>(x0.x), wC, c0v);
        a1 = fma(vec4<f16>(x1.x), wA, a1); b1 = fma(vec4<f16>(x1.x), wB, b1); c1v = fma(vec4<f16>(x1.x), wC, c1v);
      }
      {
        let wA = sW[wSlot + (kr + 1u) * 25u + col0]; let wB = sW[wSlot + (kr + 1u) * 25u + col0 + 1u]; let wC = sW[wSlot + (kr + 1u) * 25u + col0 + 2u];
        a0 = fma(vec4<f16>(x0.y), wA, a0); b0 = fma(vec4<f16>(x0.y), wB, b0); c0v = fma(vec4<f16>(x0.y), wC, c0v);
        a1 = fma(vec4<f16>(x1.y), wA, a1); b1 = fma(vec4<f16>(x1.y), wB, b1); c1v = fma(vec4<f16>(x1.y), wC, c1v);
      }
      {
        let wA = sW[wSlot + (kr + 2u) * 25u + col0]; let wB = sW[wSlot + (kr + 2u) * 25u + col0 + 1u]; let wC = sW[wSlot + (kr + 2u) * 25u + col0 + 2u];
        a0 = fma(vec4<f16>(x0.z), wA, a0); b0 = fma(vec4<f16>(x0.z), wB, b0); c0v = fma(vec4<f16>(x0.z), wC, c0v);
        a1 = fma(vec4<f16>(x1.z), wA, a1); b1 = fma(vec4<f16>(x1.z), wB, b1); c1v = fma(vec4<f16>(x1.z), wC, c1v);
      }
      {
        let wA = sW[wSlot + (kr + 3u) * 25u + col0]; let wB = sW[wSlot + (kr + 3u) * 25u + col0 + 1u]; let wC = sW[wSlot + (kr + 3u) * 25u + col0 + 2u];
        a0 = fma(vec4<f16>(x0.w), wA, a0); b0 = fma(vec4<f16>(x0.w), wB, b0); c0v = fma(vec4<f16>(x0.w), wC, c0v);
        a1 = fma(vec4<f16>(x1.w), wA, a1); b1 = fma(vec4<f16>(x1.w), wB, b1); c1v = fma(vec4<f16>(x1.w), wC, c1v);
      }
    }
  }
  workgroupBarrier();
  return M2x12H(a0, b0, c0v, a1, b1, c1v);
}

@compute @workgroup_size(8, 16)
fn nn_update(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let baseVid = (wgId.y * params.wgStride + wgId.x) * 32u;
  if (baseVid >= params.numVerts) { return; }
  let tx = lid.x; // 0..7
  let ty = lid.y; // 0..15
  let tid = ty * 8u + tx;
  // Bodies are 64-vertex aligned (divisible by 32), so bit 15 (isInactive) at baseVid is uniform across this tile
  if (tid == 0u) {
    smSkip = bitcast<u32>(candPin[baseVid].w) & 0x8000u;
  }
  if (workgroupUniformLoad(&smSkip) != 0u) { return; }
  let vid0 = baseVid + ty * 2u;
  let c0 = tx * 3u;
  let vBase = params.numVerts * 24u;

  // 1. Neighbor mean aggregation for 32 vertices
  let nb0 = agg_nbr12(vid0 + 0u, c0, vBase);
  let nb1 = agg_nbr12(vid0 + 1u, c0, vBase);
  let nbr = M2x12H(nb0[0], nb0[1], nb0[2], nb1[0], nb1[1], nb1[2]);

  // 2. r = h0 + projection(mean) (residual addition strictly in FP32)
  let pOut = gemm_96x96(
    tx, ty, tid, WV_PROJ_W, nbr,
    weights[WV_PROJ_B + c0], weights[WV_PROJ_B + c0 + 1u], weights[WV_PROJ_B + c0 + 2u],
  );
  var rA0 = vec4<f32>(pOut.a0); var rB0 = vec4<f32>(pOut.b0); var rC0 = vec4<f32>(pOut.c0);
  var rA1 = vec4<f32>(pOut.a1); var rB1 = vec4<f32>(pOut.b1); var rC1 = vec4<f32>(pOut.c1);
  if (vid0 + 0u < params.numVerts) { let o = (vid0 + 0u) * 24u + c0; rA0 = rA0 + vec4<f32>(h0AndV[o]); rB0 = rB0 + vec4<f32>(h0AndV[o + 1u]); rC0 = rC0 + vec4<f32>(h0AndV[o + 2u]); }
  if (vid0 + 1u < params.numVerts) { let o = (vid0 + 1u) * 24u + c0; rA1 = rA1 + vec4<f32>(h0AndV[o]); rB1 = rB1 + vec4<f32>(h0AndV[o + 1u]); rC1 = rC1 + vec4<f32>(h0AndV[o + 2u]); }

  // 3. norm2(r) strictly in FP32 -> n2 (f16)
  let ones = vec4<f32>(1.0);
  let meanR = reduce_mean_8_x2(tx, ty, vec2<f32>(
    dot(rA0 + rB0 + rC0, ones),
    dot(rA1 + rB1 + rC1, ones),
  ));
  let da0 = rA0 - meanR.x; let db0 = rB0 - meanR.x; let dc0 = rC0 - meanR.x;
  let da1 = rA1 - meanR.y; let db1 = rB1 - meanR.y; let dc1 = rC1 - meanR.y;
  let varR = reduce_mean_8_x2(tx, ty, vec2<f32>(
    dot(da0, da0) + dot(db0, db0) + dot(dc0, dc0),
    dot(da1, da1) + dot(db1, db1) + dot(dc1, dc1),
  ));
  let iR = inverseSqrt(varR + vec2<f32>(LN_EPS));
  let nwA = vec4<f32>(weights[WV_NORM2_W + c0]); let nbA = vec4<f32>(weights[WV_NORM2_B + c0]);
  let nwB = vec4<f32>(weights[WV_NORM2_W + c0 + 1u]); let nbB = vec4<f32>(weights[WV_NORM2_B + c0 + 1u]);
  let nwC = vec4<f32>(weights[WV_NORM2_W + c0 + 2u]); let nbC = vec4<f32>(weights[WV_NORM2_B + c0 + 2u]);
  let n2 = M2x12H(
    vec4<f16>(da0 * iR.x * nwA + nbA), vec4<f16>(db0 * iR.x * nwB + nbB), vec4<f16>(dc0 * iR.x * nwC + nbC),
    vec4<f16>(da1 * iR.y * nwA + nbA), vec4<f16>(db1 * iR.y * nwB + nbB), vec4<f16>(dc1 * iR.y * nwC + nbC),
  );

  // 4. MLP: Linear(96->384, GELU) -> Linear(384->96) + r (FP32 residual accumulation!)
  let bmA = vec4<f32>(weights[WV_MLP2_B + c0]);
  let bmB = vec4<f32>(weights[WV_MLP2_B + c0 + 1u]);
  let bmC = vec4<f32>(weights[WV_MLP2_B + c0 + 2u]);
  rA0 = rA0 + bmA; rB0 = rB0 + bmB; rC0 = rC0 + bmC;
  rA1 = rA1 + bmA; rB1 = rB1 + bmB; rC1 = rC1 + bmC;
  let zeroH = vec4<f16>(0.0h);
  for (var slice = 0u; slice < 4u; slice = slice + 1u) {
    let h = gemm_96x96(
      tx, ty, tid, WV_MLP0_W + slice * 96u * 24u, n2,
      weights[WV_MLP0_B + slice * 24u + c0],
      weights[WV_MLP0_B + slice * 24u + c0 + 1u],
      weights[WV_MLP0_B + slice * 24u + c0 + 2u],
    );
    let hAct = M2x12H(
      vec4<f16>(gelu_exact4(vec4<f32>(h.a0))), vec4<f16>(gelu_exact4(vec4<f32>(h.b0))), vec4<f16>(gelu_exact4(vec4<f32>(h.c0))),
      vec4<f16>(gelu_exact4(vec4<f32>(h.a1))), vec4<f16>(gelu_exact4(vec4<f32>(h.b1))), vec4<f16>(gelu_exact4(vec4<f32>(h.c1))),
    );
    let m = gemm_96x96(tx, ty, tid, WV_MLP2_W + slice * 96u * 24u, hAct, zeroH, zeroH, zeroH);
    rA0 = rA0 + vec4<f32>(m.a0); rB0 = rB0 + vec4<f32>(m.b0); rC0 = rC0 + vec4<f32>(m.c0);
    rA1 = rA1 + vec4<f32>(m.a1); rB1 = rB1 + vec4<f32>(m.b1); rC1 = rC1 + vec4<f32>(m.c1);
  }

  // 5. output_norm(x) strictly in FP32 -> z
  let meanX = reduce_mean_8_x2(tx, ty, vec2<f32>(
    dot(rA0 + rB0 + rC0, ones),
    dot(rA1 + rB1 + rC1, ones),
  ));
  let xa0 = rA0 - meanX.x; let xb0 = rB0 - meanX.x; let xc0 = rC0 - meanX.x;
  let xa1 = rA1 - meanX.y; let xb1 = rB1 - meanX.y; let xc1 = rC1 - meanX.y;
  let varX = reduce_mean_8_x2(tx, ty, vec2<f32>(
    dot(xa0, xa0) + dot(xb0, xb0) + dot(xc0, xc0),
    dot(xa1, xa1) + dot(xb1, xb1) + dot(xc1, xc1),
  ));
  let iX = inverseSqrt(varX + vec2<f32>(LN_EPS));
  let owA = vec4<f32>(weights[WV_OUTNORM_W + c0]); let obA = vec4<f32>(weights[WV_OUTNORM_B + c0]);
  let owB = vec4<f32>(weights[WV_OUTNORM_W + c0 + 1u]); let obB = vec4<f32>(weights[WV_OUTNORM_B + c0 + 1u]);
  let owC = vec4<f32>(weights[WV_OUTNORM_W + c0 + 2u]); let obC = vec4<f32>(weights[WV_OUTNORM_B + c0 + 2u]);
  let zA0 = xa0 * iX.x * owA + obA; let zB0 = xb0 * iX.x * owB + obB; let zC0 = xc0 * iX.x * owC + obC;
  let zA1 = xa1 * iX.y * owA + obA; let zB1 = xb1 * iX.y * owB + obB; let zC1 = xc1 * iX.y * owC + obC;

  // 6. Coalesced striped group pool (64-vert body alignment guarantees single group per 32-vert tile)
  let g0 = (bitcast<u32>(candPin[baseVid].w) >> 1u) & 0x3fffu;
  let bucket = (baseVid >> 5u) % params.poolBuckets;
  var sumA = vec4<f32>(0.0);
  var sumB = vec4<f32>(0.0);
  var sumC = vec4<f32>(0.0);
  if (vid0 + 0u < params.numVerts && (bitcast<u32>(candPin[vid0 + 0u].w) & 0x8000u) == 0u) {
    sumA = sumA + zA0; sumB = sumB + zB0; sumC = sumC + zC0;
  }
  if (vid0 + 1u < params.numVerts && (bitcast<u32>(candPin[vid0 + 1u].w) & 0x8000u) == 0u) {
    sumA = sumA + zA1; sumB = sumB + zB1; sumC = sumC + zC1;
  }
  sRed[ty * 24u + c0] = sumA;
  sRed[ty * 24u + c0 + 1u] = sumB;
  sRed[ty * 24u + c0 + 2u] = sumC;
  workgroupBarrier();
  if (ty < 8u) {
    sRed[ty * 24u + c0] = sRed[ty * 24u + c0] + sRed[(ty + 8u) * 24u + c0];
    sRed[ty * 24u + c0 + 1u] = sRed[ty * 24u + c0 + 1u] + sRed[(ty + 8u) * 24u + c0 + 1u];
    sRed[ty * 24u + c0 + 2u] = sRed[ty * 24u + c0 + 2u] + sRed[(ty + 8u) * 24u + c0 + 2u];
  }
  workgroupBarrier();
  if (ty < 4u) {
    sRed[ty * 24u + c0] = sRed[ty * 24u + c0] + sRed[(ty + 4u) * 24u + c0];
    sRed[ty * 24u + c0 + 1u] = sRed[ty * 24u + c0 + 1u] + sRed[(ty + 4u) * 24u + c0 + 1u];
    sRed[ty * 24u + c0 + 2u] = sRed[ty * 24u + c0 + 2u] + sRed[(ty + 4u) * 24u + c0 + 2u];
  }
  workgroupBarrier();
  if (ty < 2u) {
    sRed[ty * 24u + c0] = sRed[ty * 24u + c0] + sRed[(ty + 2u) * 24u + c0];
    sRed[ty * 24u + c0 + 1u] = sRed[ty * 24u + c0 + 1u] + sRed[(ty + 2u) * 24u + c0 + 1u];
    sRed[ty * 24u + c0 + 2u] = sRed[ty * 24u + c0 + 2u] + sRed[(ty + 2u) * 24u + c0 + 2u];
  }
  workgroupBarrier();
  if (ty == 0u) {
    let tA = sRed[c0] + sRed[24u + c0];
    let tB = sRed[c0 + 1u] + sRed[24u + c0 + 1u];
    let tC = sRed[c0 + 2u] + sRed[24u + c0 + 2u];
    let bIdx = (g0 * params.poolBuckets + bucket) * 96u + c0 * 4u;
    atomic_add_pool(bIdx + 0u, tA.x); atomic_add_pool(bIdx + 1u, tA.y);
    atomic_add_pool(bIdx + 2u, tA.z); atomic_add_pool(bIdx + 3u, tA.w);
    atomic_add_pool(bIdx + 4u, tB.x); atomic_add_pool(bIdx + 5u, tB.y);
    atomic_add_pool(bIdx + 6u, tB.z); atomic_add_pool(bIdx + 7u, tB.w);
    atomic_add_pool(bIdx + 8u, tC.x); atomic_add_pool(bIdx + 9u, tC.y);
    atomic_add_pool(bIdx + 10u, tC.z); atomic_add_pool(bIdx + 11u, tC.w);
  }
  workgroupBarrier();

  // 7. direction_head: Linear(96->96, SiLU) -> Linear(96->3, tanh) (single-pass reduction for all 32 verts!)
  let zMat = M2x12H(
    vec4<f16>(zA0), vec4<f16>(zB0), vec4<f16>(zC0),
    vec4<f16>(zA1), vec4<f16>(zB1), vec4<f16>(zC1),
  );
  let d0Raw = gemm_96x96(
    tx, ty, tid, WV_DIR0_W, zMat,
    weights[WV_DIR0_B + c0], weights[WV_DIR0_B + c0 + 1u], weights[WV_DIR0_B + c0 + 2u],
  );

  let wd0 = vec4<f32>(weights[WV_DIR2_W + c0 * 4u + 0u]).xyz;
  let wd1 = vec4<f32>(weights[WV_DIR2_W + c0 * 4u + 1u]).xyz;
  let wd2 = vec4<f32>(weights[WV_DIR2_W + c0 * 4u + 2u]).xyz;
  let wd3 = vec4<f32>(weights[WV_DIR2_W + c0 * 4u + 3u]).xyz;
  let wd4 = vec4<f32>(weights[WV_DIR2_W + c0 * 4u + 4u]).xyz;
  let wd5 = vec4<f32>(weights[WV_DIR2_W + c0 * 4u + 5u]).xyz;
  let wd6 = vec4<f32>(weights[WV_DIR2_W + c0 * 4u + 6u]).xyz;
  let wd7 = vec4<f32>(weights[WV_DIR2_W + c0 * 4u + 7u]).xyz;
  let wd8 = vec4<f32>(weights[WV_DIR2_W + c0 * 4u + 8u]).xyz;
  let wd9 = vec4<f32>(weights[WV_DIR2_W + c0 * 4u + 9u]).xyz;
  let wd10 = vec4<f32>(weights[WV_DIR2_W + c0 * 4u + 10u]).xyz;
  let wd11 = vec4<f32>(weights[WV_DIR2_W + c0 * 4u + 11u]).xyz;
  let pA0 = silu4(vec4<f32>(d0Raw.a0)); let pB0 = silu4(vec4<f32>(d0Raw.b0)); let pC0 = silu4(vec4<f32>(d0Raw.c0));
  let pA1 = silu4(vec4<f32>(d0Raw.a1)); let pB1 = silu4(vec4<f32>(d0Raw.b1)); let pC1 = silu4(vec4<f32>(d0Raw.c1));
  let d3_0 = pA0.x * wd0 + pA0.y * wd1 + pA0.z * wd2 + pA0.w * wd3 + pB0.x * wd4 + pB0.y * wd5 + pB0.z * wd6 + pB0.w * wd7 + pC0.x * wd8 + pC0.y * wd9 + pC0.z * wd10 + pC0.w * wd11;
  let d3_1 = pA1.x * wd0 + pA1.y * wd1 + pA1.z * wd2 + pA1.w * wd3 + pB1.x * wd4 + pB1.y * wd5 + pB1.z * wd6 + pB1.w * wd7 + pC1.x * wd8 + pC1.y * wd9 + pC1.z * wd10 + pC1.w * wd11;
  let bDir2 = vec4<f32>(weights[WV_DIR2_B]).xyz;
  sRed[(ty * 2u + 0u) * 8u + tx] = vec4<f32>(d3_0, 0.0);
  sRed[(ty * 2u + 1u) * 8u + tx] = vec4<f32>(d3_1, 0.0);
  workgroupBarrier();
  if (tid < 32u) {
    let vid = baseVid + tid;
    if (vid < params.numVerts) {
      let rOff = tid * 8u;
      let s3 = bDir2 + sRed[rOff].xyz + sRed[rOff + 1u].xyz + sRed[rOff + 2u].xyz + sRed[rOff + 3u].xyz
             + sRed[rOff + 4u].xyz + sRed[rOff + 5u].xyz + sRed[rOff + 6u].xyz + sRed[rOff + 7u].xyz;
      direction[vid] = vec4<f32>(tanh(clamp(s3, vec3<f32>(-20.0), vec3<f32>(20.0))), 0.0);
    }
  }
}
`,$o=`// Stage 4 of NeDO GNN: Finalize per-group mean pool -> scale_head(96->96->3) -> update log_scale,
// and clear poolBuckets & groupStats in-place so the solver runs in a single compute pass with zero blit clears!
// 1 workgroup of 96 threads = 1 solver group g.
// Storage buffers: 4 (<= 8 WebGPU baseline limit).

struct NnStageParams {
  numVerts: u32,
  numGroups: u32,
  wgStride: u32,
  poolBuckets: u32,
  maxLogScale: f32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
}

const MIN_LOG_SCALE: f32 = -20.0;
const MAX_LOG_SCALE: f32 = 2.0;
const W_SCALE0_W: u32 = 104068u;
const W_SCALE0_B: u32 = 113284u;
const W_SCALE2_W: u32 = 113380u;
const W_SCALE2_B: u32 = 113668u;

@group(0) @binding(0) var<uniform> params: NnStageParams;
@group(0) @binding(1) var<storage, read_write> poolBuckets: array<u32>;
@group(0) @binding(2) var<storage, read_write> groupStats: array<u32>;
@group(0) @binding(3) var<storage, read> weights: array<f32>;
@group(0) @binding(4) var<storage, read_write> groupState: array<vec4<f32>>;

var<workgroup> smem: array<f32, 96>;
var<workgroup> smemOut: array<f32, 4>;
var<workgroup> smVertCount: u32;

fn silu(x: f32) -> f32 {
  return x / (1.0 + exp(-clamp(x, -40.0, 40.0)));
}

@compute @workgroup_size(96)
fn nn_scale_head(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let g = wgId.x;
  if (g >= params.numGroups) { return; }
  let c = lid.x;

  if (c == 0u) {
    smVertCount = groupStats[g * 4u + 3u];
  }
  let vertCountU = workgroupUniformLoad(&smVertCount);
  // Clear groupStats[g * 4 .. g * 4 + 3] in-place after reading vertCount
  if (c < 4u) {
    groupStats[g * 4u + c] = 0u;
  }
  if (vertCountU == 0u) { return; }

  // Sum across all striped pool buckets for group g, clearing each slot in-place for the next iteration
  var sum = 0.0;
  let baseBucket = g * params.poolBuckets;
  for (var b = 0u; b < params.poolBuckets; b = b + 1u) {
    let idx = (baseBucket + b) * 96u + c;
    sum = sum + bitcast<f32>(poolBuckets[idx]);
    poolBuckets[idx] = 0u;
  }
  let vertCount = max(f32(vertCountU), 1.0);
  smem[c] = sum / vertCount;
  workgroupBarrier();

  // scale_head.0: Linear(96 -> 96, SiLU)
  var s0 = weights[W_SCALE0_B + c];
  for (var k = 0u; k < 96u; k = k + 1u) {
    s0 = fma(smem[k], weights[W_SCALE0_W + k * 96u + c], s0);
  }
  let h = silu(s0);
  workgroupBarrier();
  smem[c] = h;
  workgroupBarrier();

  // scale_head.2: Linear(96 -> 3) -> controller = 2 * tanh(z / 2) - 1
  if (c < 3u) {
    var z = weights[W_SCALE2_B + c];
    for (var k = 0u; k < 96u; k = k + 1u) {
      z = fma(smem[k], weights[W_SCALE2_W + k * 3u + c], z);
    }
    let zFinite = (z == z) && (abs(z) < 1e30);
    let ctrl = select(0.0, 2.0 * tanh(clamp(z * 0.5, -20.0, 20.0)) - 1.0, zFinite);
    let prev = groupState[g];
    let prevVal = prev[c];
    let prevFinite = (prevVal == prevVal) && (abs(prevVal) < 1e30);
    let prevSafe = select(-9.0, prevVal, prevFinite);
    let upperLogScale = clamp(params.maxLogScale, MIN_LOG_SCALE, MAX_LOG_SCALE);
    smemOut[c] = clamp(prevSafe + ctrl, MIN_LOG_SCALE, upperLogScale);
  }
  workgroupBarrier();

  if (c == 0u) {
    let prev = groupState[g];
    groupState[g] = vec4<f32>(smemOut[0], smemOut[1], smemOut[2], prev.w);
  }
}
`,Yo=`// Fused nn_propose + non-DAT iteration commit pass.
// Eliminates the intermediate \`proposed\` buffer round-trip and 1 compute dispatch per iteration.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).

struct ProposeParams {
  numVerts: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
}

@group(0) @binding(0) var<uniform> params: ProposeParams;
@group(0) @binding(1) var<storage, read_write> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> direction: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> groupState: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> pinTargets: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> rawGrad: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> histGrad: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> histUpd: array<vec4<f32>>;

@compute @workgroup_size(64)
fn nn_propose_commit_nodat(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts) { return; }

  let cur = candPin[i];
  let flags = bitcast<u32>(cur.w);
  if ((flags & 0x8000u) != 0u) { return; }
  let isPinned = (flags & 1u) != 0u;

  var nextPos: vec3<f32>;
  if (isPinned) {
    nextPos = pinTargets[i].xyz;
  } else {
    let g = (flags >> 1u) & 0x3fffu;
    let stepScale = exp(groupState[g].xyz);
    nextPos = cur.xyz + stepScale * direction[i].xyz;
  }

  candPin[i] = vec4<f32>(nextPos, cur.w);
  histGrad[i] = vec4<f32>(rawGrad[i].xyz, 0.0);
  histUpd[i] = vec4<f32>(nextPos - cur.xyz, 0.0);
}
`,Xo=`// SPDX-FileCopyrightText: Copyright (c) 2025-2026 The Newton Developers
// SPDX-License-Identifier: Apache-2.0
// Fused nn_propose + dat_init pass for solver iterations.
// Eliminates the \`proposed\` buffer round-trip and 1 compute dispatch per iteration.
// Storage buffers: 8 (<= 8 WebGPU baseline limit).

struct DatInitParams {
  numVerts: u32,
  numColliders: u32,
  gamma: f32,
  bodyContactRadius: f32,
  isPredict: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
}

struct AnalyticCollider {
  // type: 0=plane, 1=sphere, 2=capsule, 3=box, 4=cylinder; enabled: 0/1
  info: vec4<f32>,
  p0: vec4<f32>,
  p1: vec4<f32>,
  prevP0: vec4<f32>,
  prevP1: vec4<f32>,
  quat: vec4<f32>,
  prevQuat: vec4<f32>,
}

@group(0) @binding(0) var<uniform> params: DatInitParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> direction: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> groupState: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> pinTargets: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> colliders: array<AnalyticCollider>;
@group(0) @binding(6) var<storage, read_write> dispBuf: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> fractionsU32: array<atomic<u32>>;
@group(0) @binding(8) var<storage, read> bodyCull: array<u32>;

const CULL_STRIDE: u32 = 128u;
const CULL_OVERFLOW: u32 = 0xffffffffu;

fn filters_match(fA: u32, fB: u32) -> bool {
  return (((fA & 0xffffu) & (fB >> 16u)) != 0u) && (((fB & 0xffffu) & (fA >> 16u)) != 0u);
}

fn quat_conj(q: vec4<f32>) -> vec4<f32> { return vec4<f32>(-q.xyz, q.w); }

fn quat_rotate(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn eval_sdf_gap_normal(c: AnalyticCollider, p: vec3<f32>) -> vec4<f32> {
  let ctype = u32(c.info.x + 0.5);
  if (ctype == 0u) {
    let n = c.p0.xyz;
    return vec4<f32>(n, dot(p, n) - c.p1.x);
  }
  if (ctype == 1u) {
    let d = p - c.p0.xyz;
    let l = length(d);
    let n = select(vec3<f32>(0.0, 1.0, 0.0), d / l, l > 1e-7);
    return vec4<f32>(n, l - c.info.w);
  }
  if (ctype == 2u) {
    let ab = c.p1.xyz - c.p0.xyz;
    let abSq = dot(ab, ab);
    let t = select(0.0, clamp(dot(p - c.p0.xyz, ab) / abSq, 0.0, 1.0), abSq > 1e-12);
    let d = p - (c.p0.xyz + t * ab);
    let l = length(d);
    let n = select(vec3<f32>(0.0, 1.0, 0.0), d / l, l > 1e-7);
    return vec4<f32>(n, l - c.info.w);
  }
  if (ctype == 4u) {
    // Finite oriented cylinder (local axis Y, radius = info.w, halfHeight = p1.x)
    let localP = quat_rotate(quat_conj(c.quat), p - c.p0.xyz);
    let r = c.info.w;
    let hh = c.p1.x;
    let rLen = length(localP.xz);
    let radDist = rLen - r;
    let yDist = abs(localP.y) - hh;
    let rDir = select(vec2<f32>(1.0, 0.0), localP.xz / rLen, rLen > 1e-7);
    let sy = select(1.0, -1.0, localP.y < 0.0);
    var gap = 0.0;
    var localN = vec3<f32>(0.0, 1.0, 0.0);
    if (radDist > 0.0 || yDist > 0.0) {
      let outR = max(radDist, 0.0);
      let outY = max(yDist, 0.0);
      gap = length(vec2<f32>(outR, outY));
      let rawN = vec3<f32>(rDir.x * outR, sy * outY, rDir.y * outR);
      localN = select(vec3<f32>(0.0, sy, 0.0), rawN / gap, gap > 1e-7);
    } else if (radDist >= yDist) {
      gap = radDist;
      localN = vec3<f32>(rDir.x, 0.0, rDir.y);
    } else {
      gap = yDist;
      localN = vec3<f32>(0.0, sy, 0.0);
    }
    return vec4<f32>(quat_rotate(c.quat, localN), gap);
  }
  // Box (ctype == 3u)
  let localP = quat_rotate(quat_conj(c.quat), p - c.p0.xyz);
  let h = c.p1.xyz;
  let q = abs(localP) - h;
  var gap = 0.0;
  var localN = vec3<f32>(0.0, 1.0, 0.0);
  if (q.x > 0.0 || q.y > 0.0 || q.z > 0.0) {
    let outside = max(q, vec3<f32>(0.0));
    gap = length(outside);
    let s = select(vec3<f32>(1.0), vec3<f32>(-1.0), localP < vec3<f32>(0.0));
    localN = select(vec3<f32>(0.0, 1.0, 0.0), (outside * s) / gap, gap > 1e-7);
  } else if (q.x >= q.y && q.x >= q.z) {
    gap = q.x;
    localN = vec3<f32>(select(1.0, -1.0, localP.x < 0.0), 0.0, 0.0);
  } else if (q.y >= q.z) {
    gap = q.y;
    localN = vec3<f32>(0.0, select(1.0, -1.0, localP.y < 0.0), 0.0);
  } else {
    gap = q.z;
    localN = vec3<f32>(0.0, 0.0, select(1.0, -1.0, localP.z < 0.0));
  }
  return vec4<f32>(quat_rotate(c.quat, localN), gap);
}

@compute @workgroup_size(64)
fn nn_propose_dat_init(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts) { return; }

  let curVec = candPin[i];
  let flags = bitcast<u32>(curVec.w);
  if ((flags & 0x8000u) != 0u) {
    dispBuf[i] = vec4<f32>(0.0);
    atomicStore(&fractionsU32[i], bitcast<u32>(1.0));
    return;
  }
  let cur = curVec.xyz;
  let isPinned = (flags & 1u) != 0u;

  var d: vec3<f32>;
  if (isPinned) {
    d = pinTargets[i].xyz - cur;
  } else {
    let g = (flags >> 1u) & 0x3fffu;
    let stepScale = exp(groupState[g].xyz);
    d = stepScale * direction[i].xyz;
  }

  // Analytic collider anti-tunneling sliding DAT projection (normal-only clamp preserves tangential rolling)
  if (!isPinned && dot(d, d) > 0.0 && params.numColliders > 0u) {
    let bIdx = (flags >> 16u) & 0x0fffu;
    let cullBase = bIdx * CULL_STRIDE;
    let cullCount = bodyCull[cullBase];
    let minGap = 1e-5;
    let isOverflow = cullCount == CULL_OVERFLOW;
    let bFilter = select(0xffffffffu, bodyCull[cullBase + 1u], isOverflow);
    let loopCount = select(cullCount, params.numColliders, isOverflow);
    // Normal-only projection strictly shrinks |d|, so dMax is a sound upper bound across the entire loop
    let dMax = length(d) + minGap + 1e-5;
    var hasPlane = false;
    // Phase 0: non-plane colliders first (defers planes so no collider pushes vertices through a floor/wall plane)
    for (var kIdx = 0u; kIdx < loopCount; kIdx = kIdx + 1u) {
      let cIdx = select(bodyCull[cullBase + 2u + kIdx], kIdx, isOverflow);
      let cInfo = colliders[cIdx].info;
      let cP0 = colliders[cIdx].p0;
      if (isOverflow && (cInfo.y < 0.5 || !filters_match(bFilter, bitcast<u32>(cP0.w)))) { continue; }
      let ctype = u32(cInfo.x + 0.5);
      if (ctype == 0u) {
        hasPlane = true;
        continue;
      }
      let cP1 = colliders[cIdx].p1;
      if (ctype == 2u) {
        let thr = cInfo.w + dMax;
        let lo = min(cP0.xyz, cP1.xyz) - vec3<f32>(thr);
        let hi = max(cP0.xyz, cP1.xyz) + vec3<f32>(thr);
        if (cur.x < lo.x || cur.y < lo.y || cur.z < lo.z || cur.x > hi.x || cur.y > hi.y || cur.z > hi.z) { continue; }
      } else if (ctype == 1u) {
        let dv = cur - cP0.xyz;
        let thr = cInfo.w + dMax;
        if (dot(dv, dv) >= thr * thr) { continue; }
      } else if (ctype == 3u) {
        let dv = cur - cP0.xyz;
        let thr = length(cP1.xyz) + dMax;
        if (dot(dv, dv) >= thr * thr) { continue; }
      } else {
        let dv = cur - cP0.xyz;
        let thr = sqrt(cInfo.w * cInfo.w + cP1.x * cP1.x) + dMax;
        if (dot(dv, dv) >= thr * thr) { continue; }
      }
      let col = colliders[cIdx];
      let gn = eval_sdf_gap_normal(col, cur);
      let s0 = gn.w - minGap;
      let dn = dot(gn.xyz, d);
      if (s0 + dn < 0.0 && dn < 0.0) {
        let allow = max(max(s0, 0.0) * params.gamma, 1e-4);
        if (dn < -allow) {
          d = d + ((-allow) - dn) * gn.xyz;
        }
      }
    }
    // Phase 1: plane boundaries (floors/walls) enforced last
    if (hasPlane) {
      for (var kIdx = 0u; kIdx < loopCount; kIdx = kIdx + 1u) {
        let cIdx = select(bodyCull[cullBase + 2u + kIdx], kIdx, isOverflow);
        let cInfo = colliders[cIdx].info;
        if (u32(cInfo.x + 0.5) != 0u) { continue; }
        let cP0 = colliders[cIdx].p0;
        if (isOverflow && (cInfo.y < 0.5 || !filters_match(bFilter, bitcast<u32>(cP0.w)))) { continue; }
        let n = cP0.xyz;
        let s0 = dot(cur, n) - colliders[cIdx].p1.x - minGap;
        let dn = dot(n, d);
        if (s0 + dn < 0.0 && dn < 0.0) {
          let allow = max(max(s0, 0.0) * params.gamma, 1e-4);
          if (dn < -allow) {
            d = d + ((-allow) - dn) * n;
          }
        }
      }
    }
  }

  dispBuf[i] = vec4<f32>(d, 0.0);
  atomicStore(&fractionsU32[i], bitcast<u32>(1.0));
}
`,$n=`// Adaptive & fused Face+Edge exclusive prefix sum for spatial hash histograms.
// Supports TWO tiers via unified [face | edge] buffers (wgId.y = 0 for faces, 1 for edges):
//   - Small tier (2,048 cells): \`scan_single_2048\` finishes BOTH face & edge scans in ONE dispatch!
//   - Large tier (32,768 cells): 3-level Blelloch scan finishes BOTH face & edge scans in 3 dispatches (vs 6).
// Always writes finalized offsets into \`counts\` in-place so \`counts\` acts immediately as scatter cursors.
// Storage buffers: 3 (<= 8 WebGPU baseline limit).

struct ScanParams {
  hashCells: u32,      // 2048 or 32768
  offsetsStride: u32,  // hashCells + 2 (leaves room for [total, cellSize])
  blocksPerGrid: u32,  // hashCells / 256 (8 or 128)
  _pad: u32,
}

@group(0) @binding(0) var<uniform> params: ScanParams;
@group(0) @binding(1) var<storage, read_write> counts: array<u32>;    // length 2 * hashCells
@group(0) @binding(2) var<storage, read_write> offsets: array<u32>;   // length 2 * (hashCells + 2)
@group(0) @binding(3) var<storage, read_write> blockSums: array<u32>; // length 2 * 128

var<workgroup> temp: array<u32, 256>;

// \u2500\u2500 Small Tier: 1-Pass 2048-Element Scan (wgId.x = 0 faces, 1 edges) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
@compute @workgroup_size(256)
fn scan_single_2048(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let grid = wgId.x; // 0 = faces, 1 = edges
  let tid = lid.x;
  let cBase = grid * params.hashCells + tid * 8u;
  let oBase = grid * params.offsetsStride + tid * 8u;

  var v0 = counts[cBase + 0u];
  var v1 = counts[cBase + 1u];
  var v2 = counts[cBase + 2u];
  var v3 = counts[cBase + 3u];
  var v4 = counts[cBase + 4u];
  var v5 = counts[cBase + 5u];
  var v6 = counts[cBase + 6u];
  var v7 = counts[cBase + 7u];

  // Local exclusive prefix sum of 8 elements
  let s0 = 0u;
  let s1 = v0;
  let s2 = s1 + v1;
  let s3 = s2 + v2;
  let s4 = s3 + v3;
  let s5 = s4 + v4;
  let s6 = s5 + v5;
  let s7 = s6 + v6;
  let localSum = s7 + v7;

  temp[tid] = localSum;
  workgroupBarrier();

  // Blelloch up-sweep over 256 thread sums
  var offset = 1u;
  for (var d = 128u; d > 0u; d = d >> 1u) {
    if (tid < d) {
      let ai = offset * (2u * tid + 1u) - 1u;
      let bi = offset * (2u * tid + 2u) - 1u;
      temp[bi] = temp[bi] + temp[ai];
    }
    offset = offset << 1u;
    workgroupBarrier();
  }

  if (tid == 0u) {
    offsets[grid * params.offsetsStride + params.hashCells] = temp[255u];
    temp[255u] = 0u;
  }
  workgroupBarrier();

  // Blelloch down-sweep
  for (var d = 1u; d < 256u; d = d << 1u) {
    offset = offset >> 1u;
    if (tid < d) {
      let ai = offset * (2u * tid + 1u) - 1u;
      let bi = offset * (2u * tid + 2u) - 1u;
      let t = temp[ai];
      temp[ai] = temp[bi];
      temp[bi] = temp[bi] + t;
    }
    workgroupBarrier();
  }

  let prefix = temp[tid];
  let r0 = prefix + s0;
  let r1 = prefix + s1;
  let r2 = prefix + s2;
  let r3 = prefix + s3;
  let r4 = prefix + s4;
  let r5 = prefix + s5;
  let r6 = prefix + s6;
  let r7 = prefix + s7;

  offsets[oBase + 0u] = r0; counts[cBase + 0u] = r0;
  offsets[oBase + 1u] = r1; counts[cBase + 1u] = r1;
  offsets[oBase + 2u] = r2; counts[cBase + 2u] = r2;
  offsets[oBase + 3u] = r3; counts[cBase + 3u] = r3;
  offsets[oBase + 4u] = r4; counts[cBase + 4u] = r4;
  offsets[oBase + 5u] = r5; counts[cBase + 5u] = r5;
  offsets[oBase + 6u] = r6; counts[cBase + 6u] = r6;
  offsets[oBase + 7u] = r7; counts[cBase + 7u] = r7;
}

// \u2500\u2500 Large Tier: Fused 3-Level Blelloch Scan (wgId.y = 0 faces, 1 edges) \u2500\u2500\u2500\u2500\u2500
@compute @workgroup_size(128)
fn scan_blocks(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let grid = wgId.y;
  let tid = lid.x;
  let cBase = grid * params.hashCells + wgId.x * 256u;
  let oBase = grid * params.offsetsStride + wgId.x * 256u;
  temp[2u * tid] = counts[cBase + 2u * tid];
  temp[2u * tid + 1u] = counts[cBase + 2u * tid + 1u];

  var offset = 1u;
  for (var d = 128u; d > 0u; d = d >> 1u) {
    workgroupBarrier();
    if (tid < d) {
      let ai = offset * (2u * tid + 1u) - 1u;
      let bi = offset * (2u * tid + 2u) - 1u;
      temp[bi] = temp[bi] + temp[ai];
    }
    offset = offset << 1u;
  }

  if (tid == 0u) {
    blockSums[grid * 128u + wgId.x] = temp[255u];
    temp[255u] = 0u;
  }

  for (var d = 1u; d < 256u; d = d << 1u) {
    offset = offset >> 1u;
    workgroupBarrier();
    if (tid < d) {
      let ai = offset * (2u * tid + 1u) - 1u;
      let bi = offset * (2u * tid + 2u) - 1u;
      let t = temp[ai];
      temp[ai] = temp[bi];
      temp[bi] = temp[bi] + t;
    }
  }
  workgroupBarrier();

  offsets[oBase + 2u * tid] = temp[2u * tid];
  offsets[oBase + 2u * tid + 1u] = temp[2u * tid + 1u];
}

var<workgroup> tempB: array<u32, 128>;

@compute @workgroup_size(64)
fn scan_block_sums(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let grid = wgId.y;
  let tid = lid.x;
  let bBase = grid * 128u;
  tempB[2u * tid] = blockSums[bBase + 2u * tid];
  tempB[2u * tid + 1u] = blockSums[bBase + 2u * tid + 1u];

  var offset = 1u;
  for (var d = 64u; d > 0u; d = d >> 1u) {
    workgroupBarrier();
    if (tid < d) {
      let ai = offset * (2u * tid + 1u) - 1u;
      let bi = offset * (2u * tid + 2u) - 1u;
      tempB[bi] = tempB[bi] + tempB[ai];
    }
    offset = offset << 1u;
  }

  if (tid == 0u) {
    offsets[grid * params.offsetsStride + params.hashCells] = tempB[127u];
    tempB[127u] = 0u;
  }

  for (var d = 1u; d < 128u; d = d << 1u) {
    offset = offset >> 1u;
    workgroupBarrier();
    if (tid < d) {
      let ai = offset * (2u * tid + 1u) - 1u;
      let bi = offset * (2u * tid + 2u) - 1u;
      let t = tempB[ai];
      tempB[ai] = tempB[bi];
      tempB[bi] = tempB[bi] + t;
    }
  }
  workgroupBarrier();

  blockSums[bBase + 2u * tid] = tempB[2u * tid];
  blockSums[bBase + 2u * tid + 1u] = tempB[2u * tid + 1u];
}

@compute @workgroup_size(128)
fn scan_add_offsets(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let grid = wgId.y;
  let tid = lid.x;
  let cBase = grid * params.hashCells + wgId.x * 256u;
  let oBase = grid * params.offsetsStride + wgId.x * 256u;
  let add = blockSums[grid * 128u + wgId.x];
  let v0 = offsets[oBase + 2u * tid] + add;
  let v1 = offsets[oBase + 2u * tid + 1u] + add;
  offsets[oBase + 2u * tid] = v0;
  offsets[oBase + 2u * tid + 1u] = v1;
  counts[cBase + 2u * tid] = v0;
  counts[cBase + 2u * tid + 1u] = v1;
}
`,ur=`// Adaptive 2-Tier AABB-rasterized multi-cell spatial hash builder:
//   - Small tier (HASH_CELLS = 2,048):  Fine 16x16x6 (0..1,535) + Coarse 8x8x4 (1,536..1,791) + ovBucket (2,047)
//   - Large tier (HASH_CELLS = 32,768): Fine 32x32x29 (0..29,695) + Coarse 16x16x8 (29,696..31,743) + ovBucket (32,767)
// Uses a 64-bin half-octave IEEE-754 exponent histogram (scale-invariant from 15 um to 24 km) to select:
//   - fineCell (~65th percentile extent) for dense/fine regions
//   - coarseCell (~99th percentile extent, enabled when coarseCell > 1.35 * fineCell) for larger primitives
//   - ovBucket (mathematically bounded <= 32) for extreme mega-outliers (e.g., 4 m floor triangles).
// Every regular primitive in either tier spans at most 2x2x2 = 8 cells, eliminating both +/- 0.5*maxExt bloat
// and mixed-scale bucket poisoning on non-uniform meshes.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).

struct HashBuildParams {
  numPrims: u32,
  primKind: u32,    // 0 = triangles (vec4<u32> faces), 1 = edges (vec2<u32> edges)
  queryRadius: f32,
  hashCells: u32,   // 2048 or 32768
  maskXY: u32,      // 15 or 31
  shiftY: u32,      // 4 or 5
  shiftZ: u32,      // 8 or 10
  modZ: i32,        // 6 or 29
}

const META_HIST_OFFSET: u32 = 4u;
const HIST_BINS: u32 = 64u;
const HIST_BIAS: i32 = 220;

@group(0) @binding(0) var<uniform> params: HashBuildParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> primsU32: array<u32>; // 4 u32/face OR 2 u32/edge
@group(0) @binding(3) var<storage, read_write> centers: array<vec4<f32>>; // [2*p]=vec4(lo, ext), [2*p+1]=vec4(hi, bitcast(bFilter))
@group(0) @binding(4) var<storage, read_write> countsOrCursors: array<atomic<u32>>; // length 2 * hashCells
@group(0) @binding(5) var<storage, read_write> metaU32: array<atomic<u32>>;         // [0]=active, [1]=fineCell, [2]=maxExt, [3]=coarseCell, [4..67]=hist
@group(0) @binding(6) var<storage, read_write> orderOut: array<vec4<f32>>;          // [2*s]=vec4(lo, bitcast(p)), [2*s+1]=vec4(hi, bitcast(bFilter))
@group(0) @binding(7) var<storage, read_write> offsetsOut: array<u32>;              // length 2 * (hashCells + 3) + 2 * numBodies

var<workgroup> smHist: array<atomic<u32>, 64>;
var<workgroup> smActive: atomic<u32>;
var<workgroup> smMaxExt: atomic<u32>;
var<workgroup> smFineCell: f32;
var<workgroup> smCoarseCell: f32;

fn is_finite_f32(x: f32) -> bool {
  return (x == x) && (abs(x) < 1e30);
}

fn is_finite_vec3(v: vec3<f32>) -> bool {
  return is_finite_f32(v.x) && is_finite_f32(v.y) && is_finite_f32(v.z);
}

fn mod_pos(v: i32, m: i32) -> u32 {
  let r = v % m;
  return u32(select(r, r + m, r < 0));
}

fn is_2x2x2(cLo: vec3<i32>, cHi: vec3<i32>) -> bool {
  let d = cHi - cLo;
  return d.x >= 0 && d.y >= 0 && d.z >= 0 && d.x <= 1 && d.y <= 1 && d.z <= 1;
}

@compute @workgroup_size(64)
fn hash_centers_extent(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let p = gid.x;
  let lane = lid.x;

  atomicStore(&smHist[lane], 0u);
  if (lane == 0u) {
    atomicStore(&smActive, 0u);
    atomicStore(&smMaxExt, 0u);
  }
  workgroupBarrier();

  if (p < params.numPrims) {
    let bodyMetaBase = (params.hashCells + 3u) * 2u;
    var lo = vec3<f32>(0.0);
    var hi = vec3<f32>(0.0);
    var skip = false;
    var bFilter = 0xffffffffu;
    if (params.primKind == 0u) {
      let va = candPin[primsU32[p * 4u]];
      let flags = bitcast<u32>(va.w);
      let bIdx = (flags >> 16u) & 0x0fffu;
      let needsHash = offsetsOut[bodyMetaBase + bIdx * 2u + 1u];
      skip = ((flags & 0x20000000u) != 0u) || (needsHash == 0u);
      if (!skip) {
        bFilter = offsetsOut[bodyMetaBase + bIdx * 2u + 0u];
        let a = va.xyz;
        let b = candPin[primsU32[p * 4u + 1u]].xyz;
        let c = candPin[primsU32[p * 4u + 2u]].xyz;
        if (!is_finite_vec3(a) || !is_finite_vec3(b) || !is_finite_vec3(c)) {
          skip = true;
        } else {
          lo = min(a, min(b, c));
          hi = max(a, max(b, c));
        }
      }
    } else {
      let va = candPin[primsU32[p * 2u]];
      let flags = bitcast<u32>(va.w);
      let bIdx = (flags >> 16u) & 0x0fffu;
      let needsHash = offsetsOut[bodyMetaBase + bIdx * 2u + 1u];
      skip = ((flags & 0x20000000u) != 0u) || (needsHash == 0u);
      if (!skip) {
        bFilter = offsetsOut[bodyMetaBase + bIdx * 2u + 0u];
        let a = va.xyz;
        let b = candPin[primsU32[p * 2u + 1u]].xyz;
        if (!is_finite_vec3(a) || !is_finite_vec3(b)) {
          skip = true;
        } else {
          lo = min(a, b);
          hi = max(a, b);
        }
      }
    }

    if (skip) {
      centers[p * 2u] = vec4<f32>(0.0, 0.0, 0.0, -1.0);
      centers[p * 2u + 1u] = vec4<f32>(0.0);
    } else {
      let ext = max(hi.x - lo.x, max(hi.y - lo.y, hi.z - lo.z));
      centers[p * 2u] = vec4<f32>(lo, ext);
      centers[p * 2u + 1u] = vec4<f32>(hi, bitcast<f32>(bFilter));
      let rawBin = i32(bitcast<u32>(max(ext, 1e-6)) >> 22u) - HIST_BIAS;
      let bin = u32(clamp(rawBin, 0, i32(HIST_BINS - 1u)));
      atomicAdd(&smHist[bin], 1u);
      atomicAdd(&smActive, 1u);
      if (ext > 0.0) {
        atomicMax(&smMaxExt, bitcast<u32>(ext));
      }
    }
  }

  workgroupBarrier();
  let h = atomicLoad(&smHist[lane]);
  if (h > 0u) {
    atomicAdd(&metaU32[META_HIST_OFFSET + lane], h);
  }
  if (lane == 0u) {
    let act = atomicLoad(&smActive);
    if (act > 0u) {
      atomicAdd(&metaU32[0u], act);
    }
    let mExt = atomicLoad(&smMaxExt);
    if (mExt > 0u) {
      atomicMax(&metaU32[2u], mExt);
    }
  }
}

@compute @workgroup_size(64)
fn hash_keys_histogram(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let p = gid.x;
  let lane = lid.x;

  // Cooperatively load the 64-bin histogram into shared memory in 1 coalesced transaction
  atomicStore(&smHist[lane], atomicLoad(&metaU32[META_HIST_OFFSET + lane]));
  workgroupBarrier();
  if (lane == 0u) {
    let total = atomicLoad(&metaU32[0u]);
    let maxExt = bitcast<f32>(atomicLoad(&metaU32[2u]));
    let maxOv = min(32u, max(4u, total >> 6u));
    // Target ~60% of primitives in Tier 0 (Fine) and ~40% in Tier 1 (Coarse) when mixed-scale
    let fineTail = max(maxOv, (total * 40u) / 100u);
    var above = 0u;
    var coarseBin = 0u;
    var fineBin = 0u;
    var foundCoarse = false;
    for (var b = i32(HIST_BINS) - 1; b >= 0; b = b - 1) {
      above = above + atomicLoad(&smHist[u32(b)]);
      if (!foundCoarse && above > maxOv) {
        coarseBin = u32(b);
        foundCoarse = true;
      }
      if (above > fineTail) {
        fineBin = u32(b);
        break;
      }
    }
    let minCell = params.queryRadius * 2.0;
    let coarseUpper = bitcast<f32>((coarseBin + u32(HIST_BIAS) + 1u) << 22u);
    let fineUpper = bitcast<f32>((fineBin + u32(HIST_BIAS) + 1u) << 22u);
    let pCoarse = select(0.0, min(coarseUpper, maxExt), total > 0u && maxExt > 0.0);
    let pFine = select(0.0, min(fineUpper, maxExt), total > 0u && maxExt > 0.0);
    let coarseCand = max(pCoarse, minCell) * 1.001 + 1e-6;
    let fineCand = max(pFine, minCell) * 1.001 + 1e-6;

    // Activate 2-tier mode only when mesh has meaningful scale spread (> 1.35x);
    // uniform meshes stay single-tier (coarseCell = 0.0) with zero Tier-1 query cost.
    var fineVal = coarseCand;
    var coarseVal = 0.0;
    if (coarseCand > fineCand * 1.35) {
      fineVal = fineCand;
      coarseVal = coarseCand;
    }
    smFineCell = fineVal;
    smCoarseCell = coarseVal;
    if (p == 0u) {
      let fineBits = bitcast<u32>(fineVal);
      let coarseBits = bitcast<u32>(coarseVal);
      let offsetsBase = params.primKind * (params.hashCells + 3u);
      atomicStore(&metaU32[1u], fineBits);
      atomicStore(&metaU32[3u], coarseBits);
      offsetsOut[offsetsBase + params.hashCells + 1u] = fineBits;
      offsetsOut[offsetsBase + params.hashCells + 2u] = coarseBits;
    }
  }
  let fineCell = workgroupUniformLoad(&smFineCell);
  let coarseCell = workgroupUniformLoad(&smCoarseCell);
  if (p >= params.numPrims) { return; }

  let loExt = centers[p * 2u];
  if (!(loExt.w >= 0.0) || !is_finite_f32(loExt.w)) { return; }
  let hi = centers[p * 2u + 1u].xyz;
  let invFine = 1.0 / fineCell;
  let cLoF = vec3<i32>(floor(loExt.xyz * invFine));
  let cHiF = vec3<i32>(floor(hi * invFine));
  let countsBase = params.primKind * params.hashCells;

  if (is_2x2x2(cLoF, cHiF)) {
    let modZu = u32(params.modZ);
    var kz = mod_pos(cLoF.z, params.modZ);
    let nZ = u32(cHiF.z - cLoF.z + 1);
    for (var dz = 0u; dz < nZ; dz = dz + 1u) {
      let kzOff = kz << params.shiftZ;
      for (var gy = cLoF.y; gy <= cHiF.y; gy = gy + 1) {
        let rowBase = kzOff | ((u32(gy) & params.maskXY) << params.shiftY);
        for (var gx = cLoF.x; gx <= cHiF.x; gx = gx + 1) {
          let key = rowBase | (u32(gx) & params.maskXY);
          atomicAdd(&countsOrCursors[countsBase + key], 1u);
        }
      }
      kz = select(kz + 1u, 0u, kz + 1u == modZu);
    }
  } else if (coarseCell > 0.0) {
    let invCoarse = 1.0 / coarseCell;
    let cLoC = vec3<i32>(floor(loExt.xyz * invCoarse));
    let cHiC = vec3<i32>(floor(hi * invCoarse));
    if (is_2x2x2(cLoC, cHiC)) {
      let isLarge = params.hashCells > 4096u;
      let coarseBase = select(1536u, 29696u, isLarge);
      let cMaskXY = select(7u, 15u, isLarge);
      let cShiftY = select(3u, 4u, isLarge);
      let cShiftZ = select(6u, 8u, isLarge);
      let cMaskZ = select(3u, 7u, isLarge);
      for (var gz = cLoC.z; gz <= cHiC.z; gz = gz + 1) {
        let kzOff = (u32(gz) & cMaskZ) << cShiftZ;
        for (var gy = cLoC.y; gy <= cHiC.y; gy = gy + 1) {
          let rowBase = coarseBase + (kzOff | ((u32(gy) & cMaskXY) << cShiftY));
          for (var gx = cLoC.x; gx <= cHiC.x; gx = gx + 1) {
            let key = rowBase + (u32(gx) & cMaskXY);
            atomicAdd(&countsOrCursors[countsBase + key], 1u);
          }
        }
      }
    } else {
      atomicAdd(&countsOrCursors[countsBase + params.hashCells - 1u], 1u);
    }
  } else {
    atomicAdd(&countsOrCursors[countsBase + params.hashCells - 1u], 1u);
  }
}

@compute @workgroup_size(64)
fn hash_scatter(@builtin(global_invocation_id) gid: vec3<u32>) {
  let p = gid.x;
  if (p >= params.numPrims) { return; }

  let loExt = centers[p * 2u];
  if (!(loExt.w >= 0.0) || !is_finite_f32(loExt.w)) { return; }
  let fineCell = bitcast<f32>(atomicLoad(&metaU32[1u]));
  if (!(fineCell > 0.0)) { return; }
  let coarseCell = bitcast<f32>(atomicLoad(&metaU32[3u]));
  let invFine = 1.0 / fineCell;
  let lo = loExt.xyz;
  let hiAndFilter = centers[p * 2u + 1u];
  let hi = hiAndFilter.xyz;
  let cLoF = vec3<i32>(floor(lo * invFine));
  let cHiF = vec3<i32>(floor(hi * invFine));
  let countsBase = params.primKind * params.hashCells;
  let entry0 = vec4<f32>(lo, bitcast<f32>(p));

  if (is_2x2x2(cLoF, cHiF)) {
    let modZu = u32(params.modZ);
    var kz = mod_pos(cLoF.z, params.modZ);
    let nZ = u32(cHiF.z - cLoF.z + 1);
    for (var dz = 0u; dz < nZ; dz = dz + 1u) {
      let kzOff = kz << params.shiftZ;
      for (var gy = cLoF.y; gy <= cHiF.y; gy = gy + 1) {
        let rowBase = kzOff | ((u32(gy) & params.maskXY) << params.shiftY);
        for (var gx = cLoF.x; gx <= cHiF.x; gx = gx + 1) {
          let key = rowBase | (u32(gx) & params.maskXY);
          let slot = atomicAdd(&countsOrCursors[countsBase + key], 1u);
          orderOut[slot * 2u] = entry0;
          orderOut[slot * 2u + 1u] = hiAndFilter;
        }
      }
      kz = select(kz + 1u, 0u, kz + 1u == modZu);
    }
  } else if (coarseCell > 0.0) {
    let invCoarse = 1.0 / coarseCell;
    let cLoC = vec3<i32>(floor(lo * invCoarse));
    let cHiC = vec3<i32>(floor(hi * invCoarse));
    if (is_2x2x2(cLoC, cHiC)) {
      let isLarge = params.hashCells > 4096u;
      let coarseBase = select(1536u, 29696u, isLarge);
      let cMaskXY = select(7u, 15u, isLarge);
      let cShiftY = select(3u, 4u, isLarge);
      let cShiftZ = select(6u, 8u, isLarge);
      let cMaskZ = select(3u, 7u, isLarge);
      for (var gz = cLoC.z; gz <= cHiC.z; gz = gz + 1) {
        let kzOff = (u32(gz) & cMaskZ) << cShiftZ;
        for (var gy = cLoC.y; gy <= cHiC.y; gy = gy + 1) {
          let rowBase = coarseBase + (kzOff | ((u32(gy) & cMaskXY) << cShiftY));
          for (var gx = cLoC.x; gx <= cHiC.x; gx = gx + 1) {
            let key = rowBase + (u32(gx) & cMaskXY);
            let slot = atomicAdd(&countsOrCursors[countsBase + key], 1u);
            orderOut[slot * 2u] = entry0;
            orderOut[slot * 2u + 1u] = hiAndFilter;
          }
        }
      }
    } else {
      let slot = atomicAdd(&countsOrCursors[countsBase + params.hashCells - 1u], 1u);
      orderOut[slot * 2u] = entry0;
      orderOut[slot * 2u + 1u] = hiAndFilter;
    }
  } else {
    let slot = atomicAdd(&countsOrCursors[countsBase + params.hashCells - 1u], 1u);
    orderOut[slot * 2u] = entry0;
    orderOut[slot * 2u + 1u] = hiAndFilter;
  }
}
`,Gi=`// Adaptive 2-Tier AABB-rasterized multi-cell + oversized-bucket Vertex-Triangle (VT) broadphase & narrowphase query.
// Supports per-body \`selfContact\` opt-out (bit 30 of candPin.w) while keeping inter-body contact active.
// Storage buffers: 8 (<= 8 WebGPU baseline limit).

struct QueryVtParams {
  numVerts: u32,
  numFaces: u32,
  queryRadius: f32,
  vtCap: u32,
  hashCells: u32,
  maskXY: u32,
  shiftY: u32,
  shiftZ: u32,
  modZ: i32,
  offsetsBase: u32,
  _pad0: u32,
  _pad1: u32,
}

@group(0) @binding(0) var<uniform> params: QueryVtParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> surfFaces: array<vec4<u32>>; // w = bodyIdx
@group(0) @binding(3) var<storage, read> hashOffsets: array<u32>;
@group(0) @binding(4) var<storage, read> hashOrder: array<vec4<f32>>; // [2*s]=vec4(lo, bitcast(f)), [2*s+1]=vec4(hi, bitcast(bFilter))
@group(0) @binding(5) var<storage, read> filterRowPtr: array<u32>;
@group(0) @binding(6) var<storage, read> filterColIdx: array<u32>;
@group(0) @binding(7) var<storage, read_write> vtPairs: array<vec2<u32>>;
@group(0) @binding(8) var<storage, read_write> counters: array<atomic<u32>>; // [0]=vtCount, [2]=vtOverflow

fn is_finite_vec3(v: vec3<f32>) -> bool {
  return (v.x == v.x) && (v.y == v.y) && (v.z == v.z) &&
         (abs(v.x) < 1e30) && (abs(v.y) < 1e30) && (abs(v.z) < 1e30);
}

fn mod_pos(v: i32, m: i32) -> u32 {
  let r = v % m;
  return u32(select(r, r + m, r < 0));
}

fn point_segment_sq(p: vec3<f32>, a: vec3<f32>, b: vec3<f32>) -> f32 {
  let d = b - a;
  let denom = dot(d, d);
  var t = 0.0;
  if (denom > 0.0) {
    t = clamp(dot(p - a, d) / denom, 0.0, 1.0);
  }
  let diff = p - (a + t * d);
  return dot(diff, diff);
}

fn point_triangle_dist_sq(p: vec3<f32>, a: vec3<f32>, b: vec3<f32>, c: vec3<f32>, rSq: f32) -> f32 {
  let ab = b - a;
  let ac = c - a;
  let n = cross(ab, ac);
  let areaSq = dot(n, n);
  if (areaSq > 0.0) {
    let pa = p - a;
    let pn = dot(pa, n);
    // 6-FLOP infinite-plane slab early-out: if perpendicular plane distance >= r, triangle distance >= r
    let planeDistSqScaled = pn * pn;
    if (planeDistSqScaled >= rSq * areaSq * 1.0001) {
      return rSq;
    }
    let v = dot(cross(pa, ac), n) / areaSq;
    let w = dot(cross(ab, pa), n) / areaSq;
    if (v >= 0.0 && w >= 0.0 && (1.0 - v - w) >= 0.0) {
      return planeDistSqScaled / areaSq;
    }
  }
  let d0 = point_segment_sq(p, a, b);
  let d1 = point_segment_sq(p, b, c);
  let d2 = point_segment_sq(p, c, a);
  return min(d0, min(d1, d2));
}

fn is_filtered_range(loIn: u32, hiIn: u32, f: u32) -> bool {
  var lo = loIn;
  var hi = hiIn;
  while (lo < hi) {
    let mid = (lo + hi) >> 1u;
    let val = filterColIdx[mid];
    if (val == f) { return true; }
    if (val < f) { lo = mid + 1u; } else { hi = mid; }
  }
  return false;
}

fn filters_match(fA: u32, fB: u32) -> bool {
  return (((fA & 0xffffu) & (fB >> 16u)) != 0u) && (((fB & 0xffffu) & (fA >> 16u)) != 0u);
}

fn test_vt_face(
  v: u32,
  p: vec3<f32>,
  f: u32,
  rSq: f32,
  allowSelf: bool,
  vBody: u32,
  vInactive: bool,
  vFilter: u32,
  fFilter: u32,
  filtLo: u32,
  filtHi: u32,
) {
  // Early filter rejection skips random surfFaces + candPin loads for excluded cloth neighbors
  if (filtLo < filtHi && is_filtered_range(filtLo, filtHi, f)) { return; }
  let tri = surfFaces[f];
  if (tri.w == vBody) {
    if (!allowSelf) { return; }
  } else {
    if (!filters_match(vFilter, fFilter)) { return; }
  }
  if (v == tri.x || v == tri.y || v == tri.z) { return; }

  let va = candPin[tri.x];
  let fFlags = bitcast<u32>(va.w);
  if ((fFlags & 0x20000000u) != 0u) { return; }
  if (vInactive && (fFlags & 0x8000u) != 0u) { return; }
  let a = va.xyz;
  let b = candPin[tri.y].xyz;
  let c = candPin[tri.z].xyz;
  if (!(point_triangle_dist_sq(p, a, b, c, rSq) < rSq)) { return; }

  let slot = atomicAdd(&counters[0], 1u);
  if (slot < params.vtCap) {
    vtPairs[slot] = vec2<u32>(v, f);
  } else {
    atomicAdd(&counters[2], 1u);
  }
}

@compute @workgroup_size(64)
fn query_vt(@builtin(global_invocation_id) gid: vec3<u32>) {
  let v = gid.x;
  if (v >= params.numVerts || params.numFaces == 0u) { return; }

  let flags = bitcast<u32>(candPin[v].w);
  // Bit 31 marks surface vertices; bit 29 marks disabled/padding vertices
  if ((flags & 0x80000000u) == 0u || (flags & 0x20000000u) != 0u) { return; }
  let allowSelf = (flags & 0x40000000u) != 0u;
  let vInactive = (flags & 0x8000u) != 0u;
  let vBody = (flags >> 16u) & 0x0fffu;

  let bodyMetaBase = (params.hashCells + 3u) * 2u;
  if (hashOffsets[bodyMetaBase + vBody * 2u + 1u] == 0u) { return; }
  let vFilter = hashOffsets[bodyMetaBase + vBody * 2u + 0u];

  let p = candPin[v].xyz;
  if (!is_finite_vec3(p)) { return; }
  let oBase = params.offsetsBase;
  let fineCell = bitcast<f32>(hashOffsets[oBase + params.hashCells + 1u]);
  if (!(fineCell > 0.0)) { return; }
  let coarseCell = bitcast<f32>(hashOffsets[oBase + params.hashCells + 2u]);

  let filtLo = filterRowPtr[v];
  let filtHi = filterRowPtr[v + 1u];

  let r = params.queryRadius;
  let rSq = r * r;
  let rAabb = r + 1e-6;
  let lo0Exp = p - vec3<f32>(rAabb);
  let hi0Exp = p + vec3<f32>(rAabb);

  // Tier 0 (Fine Grid): fineCell >= 2*r guarantees <= 2x2x2 = 8 cells.
  let invFine = 1.0 / fineCell;
  let qLo = vec3<i32>(floor(lo0Exp * invFine));
  let qHi = vec3<i32>(floor(hi0Exp * invFine));
  let modZu = u32(params.modZ);
  var kz = mod_pos(qLo.z, params.modZ);
  let nZ = u32(max(0, qHi.z - qLo.z + 1));
  for (var dz = 0u; dz < nZ; dz = dz + 1u) {
    let gz = qLo.z + i32(dz);
    let kzOff = kz << params.shiftZ;
    for (var gy = qLo.y; gy <= qHi.y; gy = gy + 1) {
      let rowBase = kzOff | ((u32(gy) & params.maskXY) << params.shiftY);
      for (var gx = qLo.x; gx <= qHi.x; gx = gx + 1) {
        let key = rowBase | (u32(gx) & params.maskXY);
        let start = hashOffsets[oBase + key];
        let end = hashOffsets[oBase + key + 1u];
        for (var row = start; row < end; row = row + 1u) {
          let w0 = hashOrder[row * 2u];
          if (w0.x > hi0Exp.x || w0.y > hi0Exp.y || w0.z > hi0Exp.z) { continue; }
          let w1 = hashOrder[row * 2u + 1u];
          if (w1.x < lo0Exp.x || w1.y < lo0Exp.y || w1.z < lo0Exp.z) { continue; }
          let fLo = vec3<i32>(floor(w0.xyz * invFine));
          if (gx != max(qLo.x, fLo.x) || gy != max(qLo.y, fLo.y) || gz != max(qLo.z, fLo.z)) { continue; }
          test_vt_face(v, p, bitcast<u32>(w0.w), rSq, allowSelf, vBody, vInactive, vFilter, bitcast<u32>(w1.w), filtLo, filtHi);
        }
      }
    }
    kz = select(kz + 1u, 0u, kz + 1u == modZu);
  }

  // Tier 1 (Coarse Grid, enabled only on mixed-scale scenes): typically 1-2 coarse cells per vertex.
  if (coarseCell > 0.0) {
    let invCoarse = 1.0 / coarseCell;
    let qLoC = vec3<i32>(floor(lo0Exp * invCoarse));
    let qHiC = vec3<i32>(floor(hi0Exp * invCoarse));
    let isLarge = params.hashCells > 4096u;
    let coarseBase = select(1536u, 29696u, isLarge);
    let cMaskXY = select(7u, 15u, isLarge);
    let cShiftY = select(3u, 4u, isLarge);
    let cShiftZ = select(6u, 8u, isLarge);
    let cMaskZ = select(3u, 7u, isLarge);
    for (var gz = qLoC.z; gz <= qHiC.z; gz = gz + 1) {
      let kzOff = (u32(gz) & cMaskZ) << cShiftZ;
      for (var gy = qLoC.y; gy <= qHiC.y; gy = gy + 1) {
        let rowBase = coarseBase + (kzOff | ((u32(gy) & cMaskXY) << cShiftY));
        for (var gx = qLoC.x; gx <= qHiC.x; gx = gx + 1) {
          let key = rowBase + (u32(gx) & cMaskXY);
          let start = hashOffsets[oBase + key];
          let end = hashOffsets[oBase + key + 1u];
          for (var row = start; row < end; row = row + 1u) {
            let w0 = hashOrder[row * 2u];
            if (w0.x > hi0Exp.x || w0.y > hi0Exp.y || w0.z > hi0Exp.z) { continue; }
            let w1 = hashOrder[row * 2u + 1u];
            if (w1.x < lo0Exp.x || w1.y < lo0Exp.y || w1.z < lo0Exp.z) { continue; }
            let fLo = vec3<i32>(floor(w0.xyz * invCoarse));
            if (gx != max(qLoC.x, fLo.x) || gy != max(qLoC.y, fLo.y) || gz != max(qLoC.z, fLo.z)) { continue; }
            test_vt_face(v, p, bitcast<u32>(w0.w), rSq, allowSelf, vBody, vInactive, vFilter, bitcast<u32>(w1.w), filtLo, filtHi);
          }
        }
      }
    }
  }

  // Tier 2 (Oversized bucket, mathematically bounded <= 32 entries)
  let ovBucket = params.hashCells - 1u;
  let ovStart = hashOffsets[oBase + ovBucket];
  let ovEnd = hashOffsets[oBase + ovBucket + 1u];
  for (var row = ovStart; row < ovEnd; row = row + 1u) {
    let w0 = hashOrder[row * 2u];
    if (w0.x > hi0Exp.x || w0.y > hi0Exp.y || w0.z > hi0Exp.z) { continue; }
    let w1 = hashOrder[row * 2u + 1u];
    if (w1.x < lo0Exp.x || w1.y < lo0Exp.y || w1.z < lo0Exp.z) { continue; }
    test_vt_face(v, p, bitcast<u32>(w0.w), rSq, allowSelf, vBody, vInactive, vFilter, bitcast<u32>(w1.w), filtLo, filtHi);
  }
}
`,Ni=`// Adaptive 2-Tier AABB-rasterized multi-cell + oversized-bucket Edge-Edge (EE) broadphase & narrowphase query.
// Supports per-body \`selfContact\` opt-out (bit 30 of candPin.w) while keeping inter-body contact active.
// Storage buffers: 8 (<= 8 WebGPU baseline limit).

fn is_2x2x2(cLo: vec3<i32>, cHi: vec3<i32>) -> bool {
  let d = cHi - cLo;
  return d.x >= 0 && d.y >= 0 && d.z >= 0 && d.x <= 1 && d.y <= 1 && d.z <= 1;
}

fn filters_match(fA: u32, fB: u32) -> bool {
  return (((fA & 0xffffu) & (fB >> 16u)) != 0u) && (((fB & 0xffffu) & (fA >> 16u)) != 0u);
}

struct QueryEeParams {
  numEdges: u32,
  queryRadius: f32,
  edgeEps: f32,
  eeCap: u32,
  hashCells: u32,
  maskXY: u32,
  shiftY: u32,
  shiftZ: u32,
  modZ: i32,
  offsetsBase: u32,
  _pad0: u32,
  _pad1: u32,
}

@group(0) @binding(0) var<uniform> params: QueryEeParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> surfEdges: array<vec2<u32>>;
@group(0) @binding(3) var<storage, read> hashOffsets: array<u32>;
@group(0) @binding(4) var<storage, read> hashOrder: array<vec4<f32>>; // [2*s]=vec4(lo, bitcast(e)), [2*s+1]=vec4(hi, bitcast(bFilter))
@group(0) @binding(5) var<storage, read> filterRowPtr: array<u32>;
@group(0) @binding(6) var<storage, read> filterColIdx: array<u32>;
@group(0) @binding(7) var<storage, read_write> eePairs: array<vec2<u32>>;
@group(0) @binding(8) var<storage, read_write> counters: array<atomic<u32>>; // [1]=eeCount, [3]=eeOverflow

fn is_finite_vec3(v: vec3<f32>) -> bool {
  return (v.x == v.x) && (v.y == v.y) && (v.z == v.z) &&
         (abs(v.x) < 1e30) && (abs(v.y) < 1e30) && (abs(v.z) < 1e30);
}

fn mod_pos(v: i32, m: i32) -> u32 {
  let r = v % m;
  return u32(select(r, r + m, r < 0));
}

fn diff_prod(a: f32, b: f32, c: f32, d: f32) -> f32 {
  let cd = c * d;
  return fma(a, b, -cd) + fma(-c, d, cd);
}

fn segment_dist_sq(p: vec3<f32>, q: vec3<f32>, c: vec3<f32>, d: vec3<f32>, eps: f32, rSq: f32) -> f32 {
  let u = q - p;
  let v = d - c;
  let r = p - c;
  let a = dot(u, u);
  let e = dot(v, v);
  // Skew infinite-line separation early-out: skips diff_prod & branch cascade for separated crossing edges
  let cr = cross(u, v);
  let cr2 = dot(cr, cr);
  if (cr2 > 1e-8 * a * e && cr2 > 1e-12) {
    let rn = dot(r, cr);
    if (rn * rn >= rSq * cr2 * 1.0001) {
      return rSq;
    }
  }
  let f = dot(v, r);
  let cDot = dot(u, r);
  let b = dot(u, v);

  var s = 0.0;
  var t = 0.0;
  if (a <= eps && e <= eps) {
    return dot(r, r);
  } else if (a <= eps) {
    t = clamp(f / e, 0.0, 1.0);
  } else if (e <= eps) {
    s = clamp(-cDot / a, 0.0, 1.0);
  } else {
    let denom = diff_prod(a, e, b, b);
    if (denom > 0.0) {
      s = clamp(diff_prod(b, f, cDot, e) / denom, 0.0, 1.0);
    }
    t = (b * s + f) / e;
    if (t < 0.0) {
      t = 0.0;
      s = clamp(-cDot / a, 0.0, 1.0);
    } else if (t > 1.0) {
      t = 1.0;
      s = clamp((b - cDot) / a, 0.0, 1.0);
    }
  }
  let sep = t * v - s * u - r;
  return dot(sep, sep);
}

fn is_filtered_range(loIn: u32, hiIn: u32, e1: u32) -> bool {
  var lo = loIn;
  var hi = hiIn;
  while (lo < hi) {
    let mid = (lo + hi) >> 1u;
    let val = filterColIdx[mid];
    if (val == e1) { return true; }
    if (val < e1) { lo = mid + 1u; } else { hi = mid; }
  }
  return false;
}

fn test_ee_pair(
  e0: u32,
  ea: vec2<u32>,
  p: vec3<f32>,
  q: vec3<f32>,
  e1: u32,
  rSq: f32,
  allowSelf: bool,
  e0Body: u32,
  e0Inactive: bool,
  e0Filter: u32,
  e1Filter: u32,
  filtLo: u32,
  filtHi: u32,
) {
  // Early filter rejection skips random surfEdges + candPin loads for excluded cloth neighbors
  if (filtLo < filtHi && is_filtered_range(filtLo, filtHi, e1)) { return; }
  let eb = surfEdges[e1];
  if (ea.x == eb.x || ea.x == eb.y || ea.y == eb.x || ea.y == eb.y) { return; }
  let vu = candPin[eb.x];
  let flags1 = bitcast<u32>(vu.w);
  if ((flags1 & 0x20000000u) != 0u) { return; }
  if (e0Inactive && (flags1 & 0x8000u) != 0u) { return; }
  let e1Body = (flags1 >> 16u) & 0x0fffu;
  if (e1Body == e0Body) {
    if (!allowSelf) { return; }
  } else {
    if (!filters_match(e0Filter, e1Filter)) { return; }
  }

  let u = vu.xyz;
  let v = candPin[eb.y].xyz;
  if (!(segment_dist_sq(p, q, u, v, params.edgeEps, rSq) < rSq)) { return; }

  let slot = atomicAdd(&counters[1], 1u);
  if (slot < params.eeCap) {
    eePairs[slot] = vec2<u32>(min(e0, e1), max(e0, e1));
  } else {
    atomicAdd(&counters[3], 1u);
  }
}

@compute @workgroup_size(64)
fn query_ee(@builtin(global_invocation_id) gid: vec3<u32>) {
  let e0 = gid.x;
  if (e0 >= params.numEdges) { return; }

  let oBase = params.offsetsBase;
  let fineCell = bitcast<f32>(hashOffsets[oBase + params.hashCells + 1u]);
  if (!(fineCell > 0.0)) { return; }
  let coarseCell = bitcast<f32>(hashOffsets[oBase + params.hashCells + 2u]);

  let ea = surfEdges[e0];
  let pVec = candPin[ea.x];
  let flags0 = bitcast<u32>(pVec.w);
  if ((flags0 & 0x20000000u) != 0u) { return; }
  let e0Body = (flags0 >> 16u) & 0x0fffu;
  let bodyMetaBase = (params.hashCells + 3u) * 2u;
  if (hashOffsets[bodyMetaBase + e0Body * 2u + 1u] == 0u) { return; }
  let e0Filter = hashOffsets[bodyMetaBase + e0Body * 2u + 0u];

  let p = pVec.xyz;
  let q = candPin[ea.y].xyz;
  if (!is_finite_vec3(p) || !is_finite_vec3(q)) { return; }
  let allowSelf = (flags0 & 0x40000000u) != 0u;
  let e0Inactive = (flags0 & 0x8000u) != 0u;

  let lo0 = min(p, q);
  let hi0 = max(p, q);
  let filtLo = filterRowPtr[e0];
  let filtHi = filterRowPtr[e0 + 1u];

  let r = params.queryRadius;
  let rSq = r * r;
  let rAabb = r + 1e-6;
  let lo0Exp = lo0 - vec3<f32>(rAabb);
  let hi0Exp = hi0 + vec3<f32>(rAabb);

  let invFine = 1.0 / fineCell;
  let cLoF = vec3<i32>(floor(lo0 * invFine));
  let cHiF = vec3<i32>(floor(hi0 * invFine));

  // Classify e0 identically to spatialHashBuild: 0 = Fine, 1 = Coarse, 2 = Oversized
  var tier = 2u;
  if (is_2x2x2(cLoF, cHiF)) {
    tier = 0u;
  } else if (coarseCell > 0.0) {
    let invCoarse = 1.0 / coarseCell;
    let cLoC = vec3<i32>(floor(lo0 * invCoarse));
    let cHiC = vec3<i32>(floor(hi0 * invCoarse));
    if (is_2x2x2(cLoC, cHiC)) {
      tier = 1u;
    }
  }

  let ovBucket = params.hashCells - 1u;
  let ovStart = hashOffsets[oBase + ovBucket];
  let ovEnd = hashOffsets[oBase + ovBucket + 1u];

  // Tier 0 queries Tier 0 (e1 > e0)
  if (tier == 0u) {
    let qLo = vec3<i32>(floor(lo0Exp * invFine));
    let qHi = vec3<i32>(floor(hi0Exp * invFine));
    let modZu = u32(params.modZ);
    var kz = mod_pos(qLo.z, params.modZ);
    let nZ = u32(max(0, qHi.z - qLo.z + 1));
    for (var dz = 0u; dz < nZ; dz = dz + 1u) {
      let gz = qLo.z + i32(dz);
      let kzOff = kz << params.shiftZ;
      for (var gy = qLo.y; gy <= qHi.y; gy = gy + 1) {
        let rowBase = kzOff | ((u32(gy) & params.maskXY) << params.shiftY);
        for (var gx = qLo.x; gx <= qHi.x; gx = gx + 1) {
          let key = rowBase | (u32(gx) & params.maskXY);
          let start = hashOffsets[oBase + key];
          let end = hashOffsets[oBase + key + 1u];
          for (var row = start; row < end; row = row + 1u) {
            let w0 = hashOrder[row * 2u];
            let e1 = bitcast<u32>(w0.w);
            if (e1 <= e0 || w0.x > hi0Exp.x || w0.y > hi0Exp.y || w0.z > hi0Exp.z) { continue; }
            let w1 = hashOrder[row * 2u + 1u];
            if (w1.x < lo0Exp.x || w1.y < lo0Exp.y || w1.z < lo0Exp.z) { continue; }
            let fLo = vec3<i32>(floor(w0.xyz * invFine));
            if (gx != max(qLo.x, fLo.x) || gy != max(qLo.y, fLo.y) || gz != max(qLo.z, fLo.z)) { continue; }
            test_ee_pair(e0, ea, p, q, e1, rSq, allowSelf, e0Body, e0Inactive, e0Filter, bitcast<u32>(w1.w), filtLo, filtHi);
          }
        }
      }
      kz = select(kz + 1u, 0u, kz + 1u == modZu);
    }
  }

  // Tier 0 queries ALL Tier 1 edges (asymmetric cross-tier); Tier 1 queries Tier 1 (e1 > e0)
  if (tier <= 1u && coarseCell > 0.0) {
    let invCoarse = 1.0 / coarseCell;
    let qLoC = vec3<i32>(floor(lo0Exp * invCoarse));
    let qHiC = vec3<i32>(floor(hi0Exp * invCoarse));
    let isLarge = params.hashCells > 4096u;
    let coarseBase = select(1536u, 29696u, isLarge);
    let cMaskXY = select(7u, 15u, isLarge);
    let cShiftY = select(3u, 4u, isLarge);
    let cShiftZ = select(6u, 8u, isLarge);
    let cMaskZ = select(3u, 7u, isLarge);
    let sameTier = (tier == 1u);
    for (var gz = qLoC.z; gz <= qHiC.z; gz = gz + 1) {
      let kzOff = (u32(gz) & cMaskZ) << cShiftZ;
      for (var gy = qLoC.y; gy <= qHiC.y; gy = gy + 1) {
        let rowBase = coarseBase + (kzOff | ((u32(gy) & cMaskXY) << cShiftY));
        for (var gx = qLoC.x; gx <= qHiC.x; gx = gx + 1) {
          let key = rowBase + (u32(gx) & cMaskXY);
          let start = hashOffsets[oBase + key];
          let end = hashOffsets[oBase + key + 1u];
          for (var row = start; row < end; row = row + 1u) {
            let w0 = hashOrder[row * 2u];
            let e1 = bitcast<u32>(w0.w);
            if ((sameTier && e1 <= e0) || w0.x > hi0Exp.x || w0.y > hi0Exp.y || w0.z > hi0Exp.z) { continue; }
            let w1 = hashOrder[row * 2u + 1u];
            if (w1.x < lo0Exp.x || w1.y < lo0Exp.y || w1.z < lo0Exp.z) { continue; }
            let fLo = vec3<i32>(floor(w0.xyz * invCoarse));
            if (gx != max(qLoC.x, fLo.x) || gy != max(qLoC.y, fLo.y) || gz != max(qLoC.z, fLo.z)) { continue; }
            test_ee_pair(e0, ea, p, q, e1, rSq, allowSelf, e0Body, e0Inactive, e0Filter, bitcast<u32>(w1.w), filtLo, filtHi);
          }
        }
      }
    }
  }

  // Tier 0 & Tier 1 query ALL Tier 2 (ovBucket); Tier 2 queries Tier 2 (e1 > e0)
  let sameOv = (tier == 2u);
  for (var row = ovStart; row < ovEnd; row = row + 1u) {
    let w0 = hashOrder[row * 2u];
    let e1 = bitcast<u32>(w0.w);
    if ((sameOv && e1 <= e0) || w0.x > hi0Exp.x || w0.y > hi0Exp.y || w0.z > hi0Exp.z) { continue; }
    let w1 = hashOrder[row * 2u + 1u];
    if (w1.x < lo0Exp.x || w1.y < lo0Exp.y || w1.z < lo0Exp.z) { continue; }
    test_ee_pair(e0, ea, p, q, e1, rSq, allowSelf, e0Body, e0Inactive, e0Filter, bitcast<u32>(w1.w), filtLo, filtHi);
  }
}
`,Jo=`// SPDX-FileCopyrightText: Copyright (c) 2025-2026 The Newton Developers
// SPDX-License-Identifier: Apache-2.0
// Adapted from Newton / zhojyu/nedo DAT projection & analytic collider truncation.
// Storage buffers: 6 (<= 8 WebGPU baseline limit).

struct DatInitParams {
  numVerts: u32,
  numColliders: u32,
  gamma: f32,
  bodyContactRadius: f32,
  isPredict: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
}

struct AnalyticCollider {
  info: vec4<f32>,
  p0: vec4<f32>,
  p1: vec4<f32>,
  prevP0: vec4<f32>,
  prevP1: vec4<f32>,
  quat: vec4<f32>,
  prevQuat: vec4<f32>,
}

@group(0) @binding(0) var<uniform> params: DatInitParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> proposed: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> colliders: array<AnalyticCollider>;
@group(0) @binding(4) var<storage, read_write> dispBuf: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read_write> fractionsU32: array<atomic<u32>>;
@group(0) @binding(6) var<storage, read> bodyCull: array<u32>;

const CULL_STRIDE: u32 = 128u;
const CULL_OVERFLOW: u32 = 0xffffffffu;

fn filters_match(fA: u32, fB: u32) -> bool {
  return (((fA & 0xffffu) & (fB >> 16u)) != 0u) && (((fB & 0xffffu) & (fA >> 16u)) != 0u);
}

fn quat_conj(q: vec4<f32>) -> vec4<f32> { return vec4<f32>(-q.xyz, q.w); }

fn quat_rotate(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn rotate_shortest_arc(u: vec3<f32>, v: vec3<f32>, vec: vec3<f32>) -> vec3<f32> {
  let d = dot(u, v);
  if (d > 0.999999) { return vec; }
  if (d < -0.999999) {
    let refAxis = select(vec3<f32>(1.0, 0.0, 0.0), vec3<f32>(0.0, 1.0, 0.0), abs(u.x) > 0.9);
    let a = normalize(cross(u, refAxis));
    return 2.0 * dot(a, vec) * a - vec;
  }
  let q = normalize(vec4<f32>(cross(u, v), 1.0 + d));
  return quat_rotate(q, vec);
}

fn collider_moved(c: AnalyticCollider) -> bool {
  return any(c.p0.xyz != c.prevP0.xyz) || any(c.p1.xyz != c.prevP1.xyz) || any(c.quat != c.prevQuat);
}

struct SweptSupport {
  hit: bool,
  gapPrev: f32,
  normal: vec3<f32>,
  surfPt: vec3<f32>,
}

fn eval_cyl_local_gap(p: vec3<f32>, r: f32, hh: f32) -> f32 {
  let rd = length(p.xz) - r;
  let yd = abs(p.y) - hh;
  if (rd > 0.0 || yd > 0.0) {
    return length(vec2<f32>(max(rd, 0.0), max(yd, 0.0)));
  }
  return max(rd, yd);
}

fn eval_box_local_gap(p: vec3<f32>, h: vec3<f32>) -> f32 {
  let q = abs(p) - h;
  if (q.x > 0.0 || q.y > 0.0 || q.z > 0.0) {
    return length(max(q, vec3<f32>(0.0)));
  }
  return max(q.x, max(q.y, q.z));
}

fn eval_swept_support(c: AnalyticCollider, p: vec3<f32>, d: vec3<f32>, minGap: f32) -> SweptSupport {
  let ctype = u32(c.info.x + 0.5);
  let endPt = p + d;
  if (ctype == 0u) {
    let gapPrev = dot(p, c.prevP0.xyz) - c.prevP1.x;
    let n = c.p0.xyz;
    let gapNext = dot(endPt, n) - c.p1.x;
    return SweptSupport(gapPrev > minGap && gapNext < minGap, gapPrev, n, n * c.p1.x);
  }
  if (ctype == 1u) {
    let rVec = p - c.prevP0.xyz;
    let lenR = length(rVec);
    let r = c.info.w;
    let gapPrev = lenR - r;
    if (gapPrev <= -0.5 * r) { return SweptSupport(false, gapPrev, vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(0.0)); }
    let dRel = d - (c.p0.xyz - c.prevP0.xyz);
    let dRelSq = dot(dRel, dRel);
    let tau = select(0.0, clamp(-dot(rVec, dRel) / dRelSq, 0.0, 1.0), dRelSq > 1e-12);
    let q = rVec + tau * dRel;
    let thr = r + minGap;
    let ne = endPt - c.p0.xyz;
    let n = select(vec3<f32>(0.0, 1.0, 0.0), rVec / lenR, lenR > 1e-7);
    let surfPt = c.p0.xyz + n * r;
    var hit = false;
    if (gapPrev > minGap) {
      let insideNext = dot(ne, ne) < thr * thr;
      let tunneled = (dot(q, q) < thr * thr) && (dot(n, ne) < 0.0);
      hit = insideNext || tunneled;
    } else {
      // Shallowly inside (-0.5*r < gapPrev <= minGap): only push if collider advances deeper
      // along the outward normal so retreating/tangential overlapping capsules never interfere.
      let sNext = dot(n, endPt - surfPt) - minGap;
      hit = sNext < gapPrev - 1e-4;
    }
    if (!hit) { return SweptSupport(false, gapPrev, vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(0.0)); }
    return SweptSupport(true, gapPrev, n, surfPt);
  }
  if (ctype == 2u) {
    let pAb = c.prevP1.xyz - c.prevP0.xyz;
    let pAbSq = dot(pAb, pAb);
    let t = select(0.0, clamp(dot(p - c.prevP0.xyz, pAb) / pAbSq, 0.0, 1.0), pAbSq > 1e-12);
    let prevC = c.prevP0.xyz + t * pAb;
    let rVec = p - prevC;
    let lenR = length(rVec);
    let r = c.info.w;
    let gapPrev = lenR - r;
    if (gapPrev <= -0.5 * r) { return SweptSupport(false, gapPrev, vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(0.0)); }
    let curAb = c.p1.xyz - c.p0.xyz;
    let curC = c.p0.xyz + t * curAb;
    let dRel = d - (curC - prevC);
    let dRelSq = dot(dRel, dRel);
    let tau = select(0.0, clamp(-dot(rVec, dRel) / dRelSq, 0.0, 1.0), dRelSq > 1e-12);
    let q = rVec + tau * dRel;
    let thr = r + minGap;
    let curAbSq = dot(curAb, curAb);
    let tNext = select(0.0, clamp(dot(endPt - c.p0.xyz, curAb) / curAbSq, 0.0, 1.0), curAbSq > 1e-12);
    let curCNext = c.p0.xyz + tNext * curAb;
    let ne = endPt - curCNext;
    var n = select(vec3<f32>(0.0, 1.0, 0.0), rVec / lenR, lenR > 1e-7);
    if (pAbSq > 1e-12 && curAbSq > 1e-12) {
      n = rotate_shortest_arc(pAb / sqrt(pAbSq), curAb / sqrt(curAbSq), n);
    }
    var useC = curC;
    if (curAbSq > 1e-12 && tNext > 1e-4 && tNext < 0.9999) {
      let curAxis = curAb / sqrt(curAbSq);
      let nPerp = n - dot(n, curAxis) * curAxis;
      let nPerpLen = length(nPerp);
      if (nPerpLen > 1e-3) {
        n = nPerp / nPerpLen;
        useC = curCNext;
      }
    }
    let surfPt = useC + n * r;
    var hit = false;
    if (gapPrev > minGap) {
      let insideNext = dot(ne, ne) < thr * thr;
      let tunneled = (dot(q, q) < thr * thr) && (dot(n, endPt - useC) < 0.0);
      hit = insideNext || tunneled;
    } else {
      let sNext = dot(n, endPt - surfPt) - minGap;
      hit = sNext < gapPrev - 1e-4;
    }
    if (!hit) { return SweptSupport(false, gapPrev, vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(0.0)); }
    return SweptSupport(true, gapPrev, n, surfPt);
  }
  if (ctype == 4u) {
    let l0 = quat_rotate(quat_conj(c.prevQuat), p - c.prevP0.xyz);
    let r = c.info.w;
    let hh = c.prevP1.x;
    let rLen = length(l0.xz);
    let radDist = rLen - r;
    let yDist = abs(l0.y) - hh;
    if (!(radDist > 0.0 || yDist > 0.0)) {
      return SweptSupport(false, max(radDist, yDist), vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(0.0));
    }
    let outR = max(radDist, 0.0);
    let outY = max(yDist, 0.0);
    let gapPrev = length(vec2<f32>(outR, outY));
    if (gapPrev <= minGap) { return SweptSupport(false, gapPrev, vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(0.0)); }
    let rDir = select(vec2<f32>(1.0, 0.0), l0.xz / rLen, rLen > 1e-7);
    let sy = select(1.0, -1.0, l0.y < 0.0);
    let rawN = vec3<f32>(rDir.x * outR, sy * outY, rDir.y * outR);
    let localN = select(vec3<f32>(0.0, sy, 0.0), rawN / gapPrev, gapPrev > 1e-7);
    let l1 = quat_rotate(quat_conj(c.quat), endPt - c.p0.xyz);
    let insideNext = eval_cyl_local_gap(l1, r, hh) < minGap;
    let midHit = (eval_cyl_local_gap(mix(l0, l1, 0.25), r, hh) < minGap)
              || (eval_cyl_local_gap(mix(l0, l1, 0.5), r, hh) < minGap)
              || (eval_cyl_local_gap(mix(l0, l1, 0.75), r, hh) < minGap);
    if (!(insideNext || (midHit && dot(localN, l1) < 0.0))) {
      return SweptSupport(false, gapPrev, vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(0.0));
    }
    let clR = min(rLen, r);
    let closestLocal = vec3<f32>(rDir.x * clR, clamp(l0.y, -hh, hh), rDir.y * clR);
    return SweptSupport(true, gapPrev, quat_rotate(c.quat, localN), c.p0.xyz + quat_rotate(c.quat, closestLocal));
  }
  // Box
  let l0 = quat_rotate(quat_conj(c.prevQuat), p - c.prevP0.xyz);
  let h = c.prevP1.xyz;
  let qv = abs(l0) - h;
  if (!(qv.x > 0.0 || qv.y > 0.0 || qv.z > 0.0)) {
    return SweptSupport(false, max(qv.x, max(qv.y, qv.z)), vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(0.0));
  }
  let outside = max(qv, vec3<f32>(0.0));
  let gapPrev = length(outside);
  if (gapPrev <= minGap) { return SweptSupport(false, gapPrev, vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(0.0)); }
  let s = select(vec3<f32>(1.0), vec3<f32>(-1.0), l0 < vec3<f32>(0.0));
  let localN = select(vec3<f32>(0.0, 1.0, 0.0), (outside * s) / gapPrev, gapPrev > 1e-7);
  let l1 = quat_rotate(quat_conj(c.quat), endPt - c.p0.xyz);
  let insideNext = eval_box_local_gap(l1, h) < minGap;
  let midHit = (eval_box_local_gap(mix(l0, l1, 0.25), h) < minGap)
            || (eval_box_local_gap(mix(l0, l1, 0.5), h) < minGap)
            || (eval_box_local_gap(mix(l0, l1, 0.75), h) < minGap);
  if (!(insideNext || (midHit && dot(localN, l1) < 0.0))) {
    return SweptSupport(false, gapPrev, vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(0.0));
  }
  let closestLocal = clamp(l0, -h, h);
  return SweptSupport(true, gapPrev, quat_rotate(c.quat, localN), c.p0.xyz + quat_rotate(c.quat, closestLocal));
}

fn eval_sdf_gap_normal(c: AnalyticCollider, p: vec3<f32>) -> vec4<f32> {
  let ctype = u32(c.info.x + 0.5);
  if (ctype == 0u) {
    let n = c.p0.xyz;
    return vec4<f32>(n, dot(p, n) - c.p1.x);
  }
  if (ctype == 1u) {
    let d = p - c.p0.xyz;
    let l = length(d);
    let n = select(vec3<f32>(0.0, 1.0, 0.0), d / l, l > 1e-7);
    return vec4<f32>(n, l - c.info.w);
  }
  if (ctype == 2u) {
    let ab = c.p1.xyz - c.p0.xyz;
    let abSq = dot(ab, ab);
    let t = select(0.0, clamp(dot(p - c.p0.xyz, ab) / abSq, 0.0, 1.0), abSq > 1e-12);
    let d = p - (c.p0.xyz + t * ab);
    let l = length(d);
    let n = select(vec3<f32>(0.0, 1.0, 0.0), d / l, l > 1e-7);
    return vec4<f32>(n, l - c.info.w);
  }
  if (ctype == 4u) {
    // Finite oriented cylinder (local axis Y, radius = info.w, halfHeight = p1.x)
    let localP = quat_rotate(quat_conj(c.quat), p - c.p0.xyz);
    let r = c.info.w;
    let hh = c.p1.x;
    let rLen = length(localP.xz);
    let radDist = rLen - r;
    let yDist = abs(localP.y) - hh;
    let rDir = select(vec2<f32>(1.0, 0.0), localP.xz / rLen, rLen > 1e-7);
    let sy = select(1.0, -1.0, localP.y < 0.0);
    var gap = 0.0;
    var localN = vec3<f32>(0.0, 1.0, 0.0);
    if (radDist > 0.0 || yDist > 0.0) {
      let outR = max(radDist, 0.0);
      let outY = max(yDist, 0.0);
      gap = length(vec2<f32>(outR, outY));
      let rawN = vec3<f32>(rDir.x * outR, sy * outY, rDir.y * outR);
      localN = select(vec3<f32>(0.0, sy, 0.0), rawN / gap, gap > 1e-7);
    } else if (radDist >= yDist) {
      gap = radDist;
      localN = vec3<f32>(rDir.x, 0.0, rDir.y);
    } else {
      gap = yDist;
      localN = vec3<f32>(0.0, sy, 0.0);
    }
    return vec4<f32>(quat_rotate(c.quat, localN), gap);
  }
  // Box
  let localP = quat_rotate(quat_conj(c.quat), p - c.p0.xyz);
  let h = c.p1.xyz;
  let q = abs(localP) - h;
  var gap = 0.0;
  var localN = vec3<f32>(0.0, 1.0, 0.0);
  if (q.x > 0.0 || q.y > 0.0 || q.z > 0.0) {
    let outside = max(q, vec3<f32>(0.0));
    gap = length(outside);
    let s = select(vec3<f32>(1.0), vec3<f32>(-1.0), localP < vec3<f32>(0.0));
    localN = select(vec3<f32>(0.0, 1.0, 0.0), (outside * s) / gap, gap > 1e-7);
  } else if (q.x >= q.y && q.x >= q.z) {
    gap = q.x;
    localN = vec3<f32>(select(1.0, -1.0, localP.x < 0.0), 0.0, 0.0);
  } else if (q.y >= q.z) {
    gap = q.y;
    localN = vec3<f32>(0.0, select(1.0, -1.0, localP.y < 0.0), 0.0);
  } else {
    gap = q.z;
    localN = vec3<f32>(0.0, 0.0, select(1.0, -1.0, localP.z < 0.0));
  }
  return vec4<f32>(quat_rotate(c.quat, localN), gap);
}

@compute @workgroup_size(64)
fn dat_init(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts) { return; }

  let curVec = candPin[i];
  let flags = bitcast<u32>(curVec.w);
  if ((flags & 0x8000u) != 0u) {
    dispBuf[i] = vec4<f32>(0.0);
    atomicStore(&fractionsU32[i], bitcast<u32>(1.0));
    return;
  }
  let cur = curVec.xyz;
  let isPinned = (flags & 1u) != 0u;
  let propVec = proposed[i];
  var d = propVec.xyz - cur;
  var kinDriven = (!isPinned) && (propVec.w > 0.5);

  // Analytic collider anti-tunneling sliding DAT projection (per-body culled & mask-filtered).
  // Predict pass (isPredict != 0): swept supporting half-space projection from T_prev -> T_next
  // with pinch-safe weighted averaging, followed by static T_next sliding clamp.
  if (!isPinned && params.numColliders > 0u) {
    let bIdx = (flags >> 16u) & 0x0fffu;
    let cullBase = bIdx * CULL_STRIDE;
    let cullCount = bodyCull[cullBase];
    if (cullCount != 0u) {
      let minGap = 1e-5;
      let isOverflow = cullCount == CULL_OVERFLOW;
      let bFilter = select(0xffffffffu, bodyCull[cullBase + 1u], isOverflow);
      let loopCount = select(cullCount, params.numColliders, isOverflow);

      var swPush = vec3<f32>(0.0);
      var swPushLen = 0.0;
      var swColMove = vec3<f32>(0.0);
      var hadSwept = false;
      if (params.isPredict != 0u) {
        let endPt = cur + d;
        let vLo = min(cur, endPt);
        let vHi = max(cur, endPt);
        var swSum = vec3<f32>(0.0);
        var swMoveSum = vec3<f32>(0.0);
        var swW = 0.0;
        var swHits = 0u;
        var hN0 = vec3<f32>(0.0); var hP0 = 0.0;
        var hN1 = vec3<f32>(0.0); var hP1 = 0.0;
        var hN2 = vec3<f32>(0.0); var hP2 = 0.0;
        var hN3 = vec3<f32>(0.0); var hP3 = 0.0;
        for (var kIdx = 0u; kIdx < loopCount; kIdx = kIdx + 1u) {
          let cIdx = select(bodyCull[cullBase + 2u + kIdx], kIdx, isOverflow);
          let col = colliders[cIdx];
          if (isOverflow && (col.info.y < 0.5 || !filters_match(bFilter, bitcast<u32>(col.p0.w)))) { continue; }
          if (!collider_moved(col)) { continue; }
          let ctype = u32(col.info.x + 0.5);
          if (ctype == 2u) {
            let thr = col.info.w + minGap + 1e-4;
            let cLo = min(min(col.prevP0.xyz, col.prevP1.xyz), min(col.p0.xyz, col.p1.xyz)) - vec3<f32>(thr);
            let cHi = max(max(col.prevP0.xyz, col.prevP1.xyz), max(col.p0.xyz, col.p1.xyz)) + vec3<f32>(thr);
            if (vHi.x < cLo.x || vHi.y < cLo.y || vHi.z < cLo.z || vLo.x > cHi.x || vLo.y > cHi.y || vLo.z > cHi.z) { continue; }
          } else if (ctype == 1u) {
            let thr = col.info.w + minGap + 1e-4;
            let cLo = min(col.prevP0.xyz, col.p0.xyz) - vec3<f32>(thr);
            let cHi = max(col.prevP0.xyz, col.p0.xyz) + vec3<f32>(thr);
            if (vHi.x < cLo.x || vHi.y < cLo.y || vHi.z < cLo.z || vLo.x > cHi.x || vLo.y > cHi.y || vLo.z > cHi.z) { continue; }
          }
          let sw = eval_swept_support(col, cur, d, minGap);
          if (sw.hit) {
            let sCur = eval_sdf_gap_normal(col, cur).w;
            let sPrev = sw.gapPrev - minGap;
            let targetS = select(minGap, max(minGap, sPrev * (1.0 - params.gamma)), sCur > minGap);
            let sNext = dot(sw.normal, endPt - sw.surfPt) - minGap;
            if (sNext < targetS) {
              let push = targetS - sNext;
              swSum = swSum + (push * push) * sw.normal;
              let cMove = select(
                col.p0.xyz - col.prevP0.xyz,
                0.5 * ((col.p0.xyz + col.p1.xyz) - (col.prevP0.xyz + col.prevP1.xyz)),
                ctype == 2u,
              );
              swMoveSum = swMoveSum + push * cMove;
              swW = swW + push;
              if (swHits == 0u) { hN0 = sw.normal; hP0 = push; }
              else if (swHits == 1u) { hN1 = sw.normal; hP1 = push; }
              else if (swHits == 2u) { hN2 = sw.normal; hP2 = push; }
              else if (swHits == 3u) { hN3 = sw.normal; hP3 = push; }
              swHits = swHits + 1u;
            }
          }
        }
        if (swW > 0.0) {
          var effW = swW;
          if (swHits >= 2u) {
            // Exact orthogonal-corner (e.g. shin + foot ankle) support: divide by projected weight
            // sum(push_k * max(dot(n_k, u), 0)^2) clamped >= 0.35 * swW so parallel hits stay 1x,
            // 90-deg L-corners reach 100% clearance along both normals, and opposing pinches cancel.
            let swLen = length(swSum);
            if (swLen > 1e-8) {
              let u = swSum / swLen;
              var projW = 0.0;
              if (swHits <= 4u) {
                let c0 = max(dot(hN0, u), 0.0); projW = projW + hP0 * c0 * c0;
                let c1 = max(dot(hN1, u), 0.0); projW = projW + hP1 * c1 * c1;
                if (swHits >= 3u) { let c2 = max(dot(hN2, u), 0.0); projW = projW + hP2 * c2 * c2; }
                if (swHits >= 4u) { let c3 = max(dot(hN3, u), 0.0); projW = projW + hP3 * c3 * c3; }
              } else {
                for (var kIdx = 0u; kIdx < loopCount; kIdx = kIdx + 1u) {
                  let cIdx = select(bodyCull[cullBase + 2u + kIdx], kIdx, isOverflow);
                  let col = colliders[cIdx];
                  if (isOverflow && (col.info.y < 0.5 || !filters_match(bFilter, bitcast<u32>(col.p0.w)))) { continue; }
                  if (!collider_moved(col)) { continue; }
                  let sw = eval_swept_support(col, cur, d, minGap);
                  if (sw.hit) {
                    let sCur = eval_sdf_gap_normal(col, cur).w;
                    let sPrev = sw.gapPrev - minGap;
                    let targetS = select(minGap, max(minGap, sPrev * (1.0 - params.gamma)), sCur > minGap);
                    let sNext = dot(sw.normal, endPt - sw.surfPt) - minGap;
                    if (sNext < targetS) {
                      let push = targetS - sNext;
                      let c = max(dot(sw.normal, u), 0.0);
                      projW = projW + push * c * c;
                    }
                  }
                }
              }
              effW = max(projW, 0.35 * swW);
            }
          }
          swPush = swSum / effW;
          swPushLen = length(swPush);
          swColMove = swMoveSum / swW;
          hadSwept = true;
          d = d + swPush;
        }
      }

      if (dot(d, d) > 0.0) {
        let dMax = length(d) + minGap + 1e-5;
        var hasPlane = false;
        // Phase 0: non-plane colliders first (defers planes to Phase 1 so no capsule/sphere/box/cylinder
        // can push a vertex through an earlier-indexed floor or wall plane).
        for (var kIdx = 0u; kIdx < loopCount; kIdx = kIdx + 1u) {
          let cIdx = select(bodyCull[cullBase + 2u + kIdx], kIdx, isOverflow);
          let cInfo = colliders[cIdx].info;
          let cP0 = colliders[cIdx].p0;
          if (isOverflow && (cInfo.y < 0.5 || !filters_match(bFilter, bitcast<u32>(cP0.w)))) { continue; }
          let ctype = u32(cInfo.x + 0.5);
          if (ctype == 0u) {
            hasPlane = true;
            continue;
          }
          let cP1 = colliders[cIdx].p1;
          if (ctype == 2u) {
            let thr = cInfo.w + dMax;
            let lo = min(cP0.xyz, cP1.xyz) - vec3<f32>(thr);
            let hi = max(cP0.xyz, cP1.xyz) + vec3<f32>(thr);
            if (cur.x < lo.x || cur.y < lo.y || cur.z < lo.z || cur.x > hi.x || cur.y > hi.y || cur.z > hi.z) { continue; }
          } else if (ctype == 1u) {
            let dv = cur - cP0.xyz;
            let thr = cInfo.w + dMax;
            if (dot(dv, dv) >= thr * thr) { continue; }
          } else if (ctype == 3u) {
            let dv = cur - cP0.xyz;
            let thr = length(cP1.xyz) + dMax;
            if (dot(dv, dv) >= thr * thr) { continue; }
          } else {
            let dv = cur - cP0.xyz;
            let thr = sqrt(cInfo.w * cInfo.w + cP1.x * cP1.x) + dMax;
            if (dot(dv, dv) >= thr * thr) { continue; }
          }
          let col = colliders[cIdx];
          let gn = eval_sdf_gap_normal(col, cur);
          let s0 = gn.w - minGap;
          let dn = dot(gn.xyz, d);
          if (params.isPredict != 0u) {
            let isStaticCol = !collider_moved(col);
            let effGap = select(s0, select(gn.w, s0, s0 > 0.0), isStaticCol);
            if ((effGap > 0.0 && effGap + dn < 0.0) || (isStaticCol && effGap <= 0.0 && dn < 0.0)) {
              let allowedDn = select(0.0, -effGap * params.gamma, effGap > 0.0);
              let blocked = allowedDn - dn;
              d = d + blocked * gn.xyz;
              if (swPushLen > 1e-7 && isStaticCol) {
                let swDot = dot(swPush, gn.xyz);
                if (swDot < -0.25 * swPushLen) {
                  let swTan = swPush - swDot * gn.xyz;
                  let tLen = length(swTan);
                  if (tLen > 0.08 * swPushLen) {
                    let addT = min(blocked, swPushLen - tLen);
                    if (addT > 0.0) {
                      d = d + (addT / tLen) * swTan;
                    }
                  } else {
                    let mvTan = swColMove - dot(swColMove, gn.xyz) * gn.xyz;
                    let mvLen = length(mvTan);
                    if (mvLen > 1e-6) {
                      let addT = min(blocked, mvLen);
                      d = d + (addT / mvLen) * mvTan;
                    }
                  }
                }
              }
            }
          } else if (s0 + dn < 0.0 && dn < 0.0) {
            let allow = max(max(s0, 0.0) * params.gamma, 1e-4);
            if (dn < -allow) {
              d = d + ((-allow) - dn) * gn.xyz;
            }
          }
        }
        // Phase 1: plane boundaries (floors/walls) enforced last
        if (hasPlane) {
          for (var kIdx = 0u; kIdx < loopCount; kIdx = kIdx + 1u) {
            let cIdx = select(bodyCull[cullBase + 2u + kIdx], kIdx, isOverflow);
            let cInfo = colliders[cIdx].info;
            if (u32(cInfo.x + 0.5) != 0u) { continue; }
            let cP0 = colliders[cIdx].p0;
            if (isOverflow && (cInfo.y < 0.5 || !filters_match(bFilter, bitcast<u32>(cP0.w)))) { continue; }
            let col = colliders[cIdx];
            let n = cP0.xyz;
            let gap = dot(cur, n) - col.p1.x;
            let s0 = gap - minGap;
            let dn = dot(n, d);
            if (params.isPredict != 0u) {
              let isStaticCol = !collider_moved(col);
              let effGap = select(s0, select(gap, s0, s0 > 0.0), isStaticCol);
              if ((effGap > 0.0 && effGap + dn < 0.0) || (isStaticCol && effGap <= 0.0 && dn < 0.0)) {
                let allowedDn = select(0.0, -effGap * params.gamma, effGap > 0.0);
                let blocked = allowedDn - dn;
                d = d + blocked * n;
                if (swPushLen > 1e-7 && isStaticCol) {
                  let swDot = dot(swPush, n);
                  if (swDot < -0.25 * swPushLen) {
                    let swTan = swPush - swDot * n;
                    let tLen = length(swTan);
                    if (tLen > 0.08 * swPushLen) {
                      let addT = min(blocked, swPushLen - tLen);
                      if (addT > 0.0) {
                        d = d + (addT / tLen) * swTan;
                      }
                    } else {
                      let mvTan = swColMove - dot(swColMove, n) * n;
                      let mvLen = length(mvTan);
                      if (mvLen > 1e-6) {
                        let addT = min(blocked, mvLen);
                        d = d + (addT / mvLen) * mvTan;
                      }
                    }
                  }
                }
              }
            } else if (s0 + dn < 0.0 && dn < 0.0) {
              let allow = max(max(s0, 0.0) * params.gamma, 1e-4);
              if (dn < -allow) {
                d = d + ((-allow) - dn) * n;
              }
            }
          }
        }
      }

      if (hadSwept) {
        kinDriven = true;
        // Persist post-clamp target + kinematic-driver tag (.w = 1.0) so subsequent predict DAT sweeps
        // (sw = 1, 2) never pull underground and continue carrying adjacent folded cloth layers cleanly.
        proposed[i] = vec4<f32>(cur + d, 1.0);
      }
    }
  }

  dispBuf[i] = vec4<f32>(d, select(0.0, 1.0, kinDriven));
  atomicStore(&fractionsU32[i], bitcast<u32>(1.0));
}
`,Oi=`// Exact cubic B\xE9zier tetrahedral inversion-guard pass for DAT.
// Ensures det(F(x + t * d)) >= minJacobian across the entire displacement interval t in [0, 1]
// using Bernstein convex-hull fast reject (99.9% early-out) + critical-point monotone bisection.
// Writes safe truncation fractions directly into \`fractionsU32\` via monotonic u32 atomicMin.
// Storage buffers: 5 (<= 8 WebGPU baseline limit).

struct DatTetParams {
  numTets: u32,
  gamma: f32,
  minJacobian: f32,
  _pad: u32,
}

@group(0) @binding(0) var<uniform> params: DatTetParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> dispBuf: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> tets: array<vec4<u32>>;
@group(0) @binding(4) var<storage, read> tetData: array<vec4<f32>>; // rows of Dm_inv in [3*t + 0..2].xyz
@group(0) @binding(5) var<storage, read_write> fractionsU32: array<atomic<u32>>;

fn det3(a: vec3<f32>, b: vec3<f32>, c: vec3<f32>) -> f32 {
  return dot(a, cross(b, c));
}

fn eval_cubic(c0: f32, c1: f32, c2: f32, c3: f32, t: f32) -> f32 {
  return ((c3 * t + c2) * t + c1) * t + c0;
}

@compute @workgroup_size(64)
fn dat_tet_truncate(@builtin(global_invocation_id) gid: vec3<u32>) {
  let t = gid.x;
  if (t >= params.numTets) { return; }

  let ids = tets[t];
  let c0 = candPin[ids.x];
  if ((bitcast<u32>(c0.w) & 0x8000u) != 0u) { return; }
  let x0 = c0.xyz;
  let a0 = candPin[ids.y].xyz - x0;
  let b0 = candPin[ids.z].xyz - x0;
  let c0v = candPin[ids.w].xyz - x0;

  let d0 = dispBuf[ids.x].xyz;
  let da = dispBuf[ids.y].xyz - d0;
  let db = dispBuf[ids.z].xyz - d0;
  let dc = dispBuf[ids.w].xyz - d0;

  // Quick zero-relative-displacement check
  if (dot(da, da) + dot(db, db) + dot(dc, dc) < 1e-24) { return; }

  // Exact geometric invRestDet6 = det(Dm_inv) (invariant to tetStiffnessScale!)
  let r0 = tetData[t * 3u].xyz;
  let r1 = tetData[t * 3u + 1u].xyz;
  let r2 = tetData[t * 3u + 2u].xyz;
  let invRestDet6 = det3(r0, r1, r2);
  if (!(invRestDet6 > 0.0)) { return; }

  // Exact cubic polynomial J(s) = k0 + k1*s + k2*s^2 + k3*s^3 for s in [0, 1]
  let k0 = det3(a0, b0, c0v) * invRestDet6;
  let k1 = (det3(da, b0, c0v) + det3(a0, db, c0v) + det3(a0, b0, dc)) * invRestDet6;
  let k2 = (det3(da, db, c0v) + det3(da, b0, dc) + det3(a0, db, dc)) * invRestDet6;
  let k3 = det3(da, db, dc) * invRestDet6;

  let jMin = params.minJacobian;
  let jFloor = max(0.005, jMin * 0.1);

  // Two-threshold hysteresis:
  // - Already inverted / severely collapsed (k0 <= jFloor): return immediately so Stable Neo-Hookean
  //   + C^1 soft Jacobian barrier can pop vertices freely back toward J = +1 with zero deadlock.
  // - Compressed in (jFloor, jMin]: allow small tangential/recovery dips freely while still blocking
  //   any step that would crush the tet past jFloor into inversion.
  // - Healthy (k0 > jMin): guard against crossing below jMin.
  if (k0 <= jFloor) {
    return;
  }
  let targetJ = select(jFloor, jMin, k0 > jMin + 1e-4);

  // Cubic Bernstein / B\xE9zier control points on [0, 1]
  let bz0 = k0;
  let bz1 = k0 + k1 * (1.0 / 3.0);
  let bz2 = k0 + k1 * (2.0 / 3.0) + k2 * (1.0 / 3.0);
  let bz3 = k0 + k1 + k2 + k3;

  // Convex hull guarantee: if all 4 B\xE9zier control points >= targetJ, J(s) >= targetJ for all s in [0, 1]
  if (min(min(bz0, bz1), min(bz2, bz3)) >= targetJ) {
    return;
  }

  // Find critical points of J'(s) = k1 + 2*k2*s + 3*k3*s^2 = 0 in (0, 1)
  var pts: array<f32, 4>;
  pts[0] = 0.0;
  var nPts = 1u;

  let qa = 3.0 * k3;
  let qb = 2.0 * k2;
  let qc = k1;
  var rA = -1.0;
  var rB = -1.0;
  if (abs(qa) > 1e-12) {
    let disc = qb * qb - 4.0 * qa * qc;
    if (disc >= 0.0) {
      let sq = sqrt(disc);
      let inv2a = 0.5 / qa;
      let t1 = (-qb - sq) * inv2a;
      let t2 = (-qb + sq) * inv2a;
      rA = min(t1, t2);
      rB = max(t1, t2);
    }
  } else if (abs(qb) > 1e-12) {
    rA = -qc / qb;
  }
  if (rA > 1e-6 && rA < 1.0 - 1e-6) {
    pts[nPts] = rA;
    nPts = nPts + 1u;
  }
  if (rB > 1e-6 && rB < 1.0 - 1e-6 && rB > rA + 1e-6) {
    pts[nPts] = rB;
    nPts = nPts + 1u;
  }
  pts[nPts] = 1.0;
  nPts = nPts + 1u;

  var tSafe = 1.0;

  // Valid starting state (k0 > targetJ): find the earliest crossing J(s) == targetJ across monotone intervals.
  for (var m = 0u; m + 1u < nPts; m = m + 1u) {
    let u0 = pts[m];
    let u1 = pts[m + 1u];
    let v1 = eval_cubic(k0, k1, k2, k3, u1);
    if (v1 < targetJ) {
      var lo = u0;
      var hi = u1;
      for (var it = 0u; it < 12u; it = it + 1u) {
        let mid = 0.5 * (lo + hi);
        if (eval_cubic(k0, k1, k2, k3, mid) >= targetJ) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      tSafe = clamp(lo * params.gamma, 0.0, 1.0);
      break;
    }
  }

  if (tSafe < 1.0) {
    let bits = bitcast<u32>(tSafe);
    atomicMin(&fractionsU32[ids.x], bits);
    atomicMin(&fractionsU32[ids.y], bits);
    atomicMin(&fractionsU32[ids.z], bits);
    atomicMin(&fractionsU32[ids.w], bits);
  }
}
`,Ui=`// SPDX-FileCopyrightText: Copyright (c) 2025-2026 The Newton Developers
// SPDX-License-Identifier: Apache-2.0
// Ported from \`zhojyu/nedo/nedo/collision/{dat,separators}.py\` (VT separating-plane DAT).
// Uses monotonic IEEE-754 non-negative float bitcast for 1-instruction lock-free atomicMin!
// Storage buffers: 6 (<= 8 WebGPU baseline limit).

struct DatPairParams {
  gamma: f32,
  vtCap: u32,
  eeCap: u32,
  _pad: u32,
}

const SMALL_LEN_EPS: f32 = 1e-9;
const SEPARATION_EPS: f32 = 1e-6;
const FP32_EPS: f32 = 1.1920929e-7;
const ULP_FACTOR: f32 = 4.0;
const MARGIN_SCALE: f32 = 1.0638298; // 1.0 / 0.94

@group(0) @binding(0) var<uniform> params: DatPairParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> dispBuf: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> surfFaces: array<vec4<u32>>;
@group(0) @binding(4) var<storage, read> vtPairs: array<vec2<u32>>;
@group(0) @binding(5) var<storage, read> counters: array<u32>;
@group(0) @binding(6) var<storage, read_write> fractionsU32: array<atomic<u32>>;

fn separation_eps(scale: f32) -> f32 {
  return max(SEPARATION_EPS, ULP_FACTOR * FP32_EPS * scale);
}

fn vec3_max_abs(v: vec3<f32>) -> f32 {
  let a = abs(v);
  return max(a.x, max(a.y, a.z));
}

fn triangle_closest(a: vec3<f32>, b: vec3<f32>, c: vec3<f32>, p: vec3<f32>) -> vec3<f32> {
  let ab = b - a;
  let ac = c - a;
  let n = cross(ab, ac);
  let areaSq = dot(n, n);
  if (areaSq > 0.0) {
    let v = dot(cross(p - a, ac), n) / areaSq;
    let w = dot(cross(ab, p - a), n) / areaSq;
    if (v >= 0.0 && w >= 0.0 && (1.0 - v - w) >= 0.0) {
      return a + v * ab + w * ac;
    }
  }
  var best = a;
  var bestD2 = dot(p - a, p - a);
  {
    let l2 = dot(ab, ab);
    if (l2 > 0.0) {
      let pt = a + clamp(dot(p - a, ab) / l2, 0.0, 1.0) * ab;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestD2) { bestD2 = d2; best = pt; }
    }
  }
  {
    let bc = c - b;
    let l2 = dot(bc, bc);
    if (l2 > 0.0) {
      let pt = b + clamp(dot(p - b, bc) / l2, 0.0, 1.0) * bc;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestD2) { bestD2 = d2; best = pt; }
    }
  }
  {
    let ca = a - c;
    let l2 = dot(ca, ca);
    if (l2 > 0.0) {
      let pt = c + clamp(dot(p - c, ca) / l2, 0.0, 1.0) * ca;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestD2) { bestD2 = d2; best = pt; }
    }
  }
  return best;
}

struct SepResult {
  valid: bool,
  n: vec3<f32>,
  support: vec3<f32>,
  gap: f32,
}

fn certify_vt(rawN: vec3<f32>, v: vec3<f32>, a: vec3<f32>, b: vec3<f32>, c: vec3<f32>) -> SepResult {
  let lenN = length(rawN);
  if (lenN <= SMALL_LEN_EPS) { return SepResult(false, vec3<f32>(0.0), a, 0.0); }
  let n = rawN / lenN;
  let pv = dot(n, v - a);
  var negMax = 0.0;
  var negSup = a;
  let pb = dot(n, b - a);
  if (pb > negMax) { negMax = pb; negSup = b; }
  let pc = dot(n, c - a);
  if (pc > negMax) { negMax = pc; negSup = c; }
  let gap = pv - negMax;
  return SepResult(gap > 0.0, n, negSup, gap);
}

fn certify_vt_unoriented(axis: vec3<f32>, v: vec3<f32>, a: vec3<f32>, b: vec3<f32>, c: vec3<f32>) -> SepResult {
  let r1 = certify_vt(axis, v, a, b, c);
  if (r1.valid) { return r1; }
  return certify_vt(-axis, v, a, b, c);
}

fn feature_cross(u: vec3<f32>, v: vec3<f32>) -> vec3<f32> {
  let u2 = dot(u, u);
  let v2 = dot(v, v);
  if (u2 <= SMALL_LEN_EPS * SMALL_LEN_EPS || v2 <= SMALL_LEN_EPS * SMALL_LEN_EPS) {
    return vec3<f32>(0.0);
  }
  let cr = cross(u, v);
  let c2 = dot(cr, cr);
  if (c2 <= 1e-8 * u2 * v2) { return vec3<f32>(0.0); }
  return cr / sqrt(c2);
}

fn plane_truncation_t(v: vec3<f32>, dv: vec3<f32>, n: vec3<f32>, d: vec3<f32>, gamma: f32, minDist: f32) -> f32 {
  let s0 = dot(n, v - d) - minDist;
  let s1 = s0 + dot(n, dv);
  if (s0 < 0.0) {
    if (s1 >= s0) { return 1.0; }
    return 0.0;
  }
  if (s1 >= 0.0) { return 1.0; }
  return clamp((s0 / (s0 - s1)) * gamma, 0.0, 1.0);
}

fn clip_vertex(vid: u32, pos: vec3<f32>, delta: vec3<f32>, n: vec3<f32>, plane: vec3<f32>, gamma: f32, eps: f32) {
  let t = plane_truncation_t(pos, delta, n, plane, gamma, eps);
  if (t < 1.0) {
    atomicMin(&fractionsU32[vid], bitcast<u32>(t));
  }
}

@compute @workgroup_size(64)
fn dat_vt_truncate(@builtin(global_invocation_id) gid: vec3<u32>) {
  let count = min(counters[0], params.vtCap);
  let pairIdx = gid.x;
  if (pairIdx >= count) { return; }

  let pair = vtPairs[pairIdx];
  let v = pair.x;
  let f = pair.y;
  let tri = surfFaces[f];
  let t0 = tri.x;
  let t1 = tri.y;
  let t2 = tri.z;

  let dv = dispBuf[v].xyz;
  let dt0 = dispBuf[t0].xyz;
  let dt1 = dispBuf[t1].xyz;
  let dt2 = dispBuf[t2].xyz;
  if (dot(dv, dv) == 0.0 && dot(dt0, dt0) == 0.0 && dot(dt1, dt1) == 0.0 && dot(dt2, dt2) == 0.0) {
    return;
  }

  let pv = candPin[v].xyz;
  let p0 = candPin[t0].xyz;
  let p1 = candPin[t1].xyz;
  let p2 = candPin[t2].xyz;

  // Conservative expanded AABB cull matching upstream dat.py::_expand_box
  let scaleV = max(1.0, vec3_max_abs(pv));
  let padV = (length(dv) + 24.0 * separation_eps(scaleV)) * MARGIN_SCALE + 1e-5 * scaleV;

  let tLo = min(p0, min(p1, p2));
  let tHi = max(p0, max(p1, p2));
  let scaleT = max(1.0, max(vec3_max_abs(tLo), vec3_max_abs(tHi)));
  let extT = max(tHi.x - tLo.x, max(tHi.y - tLo.y, tHi.z - tLo.z));
  let motT = sqrt(max(dot(dt0, dt0), max(dot(dt1, dt1), dot(dt2, dt2))));
  let padT = (motT + 24.0 * separation_eps(scaleT) + 0.01 * extT) * MARGIN_SCALE + 1e-5 * scaleT;

  let sumPad = padV + padT;
  if (pv.x + sumPad < tLo.x || tHi.x + sumPad < pv.x ||
      pv.y + sumPad < tLo.y || tHi.y + sumPad < pv.y ||
      pv.z + sumPad < tLo.z || tHi.z + sumPad < pv.z) {
    return;
  }

  let pairScale = max(1.0, max(max(vec3_max_abs(pv), vec3_max_abs(p0)), max(vec3_max_abs(p1), vec3_max_abs(p2))));
  let eps = separation_eps(pairScale);

  let closest = triangle_closest(p0, p1, p2, pv);
  var best = certify_vt_unoriented(pv - closest, pv, p0, p1, p2);
  if (!best.valid) {
    best.gap = 0.0;
  }
  if (!best.valid || best.gap < 2.0 * eps) {
    let faceN = feature_cross(p1 - p0, p2 - p0);
    for (var k = 0u; k < 4u; k = k + 1u) {
      var axis = faceN;
      if (k == 1u) { axis = cross(faceN, p1 - p0); }
      else if (k == 2u) { axis = cross(faceN, p2 - p0); }
      else if (k == 3u) { axis = cross(faceN, p2 - p1); }
      let cand = certify_vt_unoriented(axis, pv, p0, p1, p2);
      if (cand.valid && cand.gap > best.gap) {
        best = cand;
      }
    }
  }

  if (!best.valid || best.gap <= 0.0) { return; }

  let vApp = max(-dot(best.n, dv), 0.0);
  let tApp = max(0.0, max(dot(best.n, dt0), max(dot(best.n, dt1), dot(best.n, dt2))));
  var ratio = 0.5;
  if (best.gap >= 2.0 * eps) {
    let total = vApp + tApp;
    if (total > 0.0) { ratio = tApp / total; }
    let loR = max(0.05, eps / best.gap);
    ratio = clamp(ratio, loR, 1.0 - loR);
  }
  let plane = best.support + (ratio * best.gap) * best.n;

  clip_vertex(v, pv, dv, best.n, plane, params.gamma, eps);
  clip_vertex(t0, p0, dt0, -best.n, plane, params.gamma, eps);
  clip_vertex(t1, p1, dt1, -best.n, plane, params.gamma, eps);
  clip_vertex(t2, p2, dt2, -best.n, plane, params.gamma, eps);
}
`,Hi=`// SPDX-FileCopyrightText: Copyright (c) 2025-2026 The Newton Developers
// SPDX-License-Identifier: Apache-2.0
// Ported from \`zhojyu/nedo/nedo/collision/{dat,separators}.py\` (EE separating-plane DAT).
// Storage buffers: 6 (<= 8 WebGPU baseline limit).

struct DatPairParams {
  gamma: f32,
  vtCap: u32,
  eeCap: u32,
  _pad: u32,
}

const SMALL_LEN_EPS: f32 = 1e-9;
const SEPARATION_EPS: f32 = 1e-6;
const FP32_EPS: f32 = 1.1920929e-7;
const ULP_FACTOR: f32 = 4.0;
const MARGIN_SCALE: f32 = 1.0638298;

@group(0) @binding(0) var<uniform> params: DatPairParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> dispBuf: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> surfEdges: array<vec2<u32>>;
@group(0) @binding(4) var<storage, read> eePairs: array<vec2<u32>>;
@group(0) @binding(5) var<storage, read> counters: array<u32>;
@group(0) @binding(6) var<storage, read_write> fractionsU32: array<atomic<u32>>;

fn separation_eps(scale: f32) -> f32 {
  return max(SEPARATION_EPS, ULP_FACTOR * FP32_EPS * scale);
}

fn vec3_max_abs(v: vec3<f32>) -> f32 {
  let a = abs(v);
  return max(a.x, max(a.y, a.z));
}

fn diff_prod(a: f32, b: f32, c: f32, d: f32) -> f32 {
  let cd = c * d;
  return fma(a, b, -cd) + fma(-c, d, cd);
}

fn closest_edge_edge(p: vec3<f32>, q: vec3<f32>, c: vec3<f32>, d: vec3<f32>, eps: f32) -> vec2<f32> {
  let u = q - p;
  let v = d - c;
  let r = p - c;
  let a = dot(u, u);
  let e = dot(v, v);
  let f = dot(v, r);
  let cDot = dot(u, r);
  let b = dot(u, v);
  var s = 0.0;
  var t = 0.0;
  if (a <= eps && e <= eps) { return vec2<f32>(0.0, 0.0); }
  if (a <= eps) { return vec2<f32>(0.0, clamp(f / e, 0.0, 1.0)); }
  if (e <= eps) { return vec2<f32>(clamp(-cDot / a, 0.0, 1.0), 0.0); }
  let denom = diff_prod(a, e, b, b);
  if (denom > 0.0) { s = clamp(diff_prod(b, f, cDot, e) / denom, 0.0, 1.0); }
  t = (b * s + f) / e;
  if (t < 0.0) { t = 0.0; s = clamp(-cDot / a, 0.0, 1.0); }
  else if (t > 1.0) { t = 1.0; s = clamp((b - cDot) / a, 0.0, 1.0); }
  return vec2<f32>(s, t);
}

fn closest_on_segment(p: vec3<f32>, a: vec3<f32>, b: vec3<f32>) -> vec3<f32> {
  let d = b - a;
  let d2 = dot(d, d);
  if (d2 <= SMALL_LEN_EPS * SMALL_LEN_EPS) { return a; }
  if (dot(p - a, p - a) <= dot(p - b, p - b)) {
    return a + clamp(dot(p - a, d) / d2, 0.0, 1.0) * d;
  }
  return b - clamp(dot(p - b, -d) / d2, 0.0, 1.0) * d;
}

fn feature_cross(u: vec3<f32>, v: vec3<f32>) -> vec3<f32> {
  let u2 = dot(u, u);
  let v2 = dot(v, v);
  if (u2 <= SMALL_LEN_EPS * SMALL_LEN_EPS || v2 <= SMALL_LEN_EPS * SMALL_LEN_EPS) {
    return vec3<f32>(0.0);
  }
  let cr = cross(u, v);
  let c2 = dot(cr, cr);
  if (c2 <= 1e-8 * u2 * v2) { return vec3<f32>(0.0); }
  return cr / sqrt(c2);
}

struct SepResult {
  valid: bool,
  n: vec3<f32>,
  support: vec3<f32>,
  gap: f32,
}

fn certify_ee(rawN: vec3<f32>, a0: vec3<f32>, a1: vec3<f32>, b0: vec3<f32>, b1: vec3<f32>) -> SepResult {
  let lenN = length(rawN);
  if (lenN <= SMALL_LEN_EPS) { return SepResult(false, vec3<f32>(0.0), b0, 0.0); }
  let n = rawN / lenN;
  let posMin = min(dot(n, a0 - b0), dot(n, a1 - b0));
  var negMax = 0.0;
  var negSup = b0;
  let pb1 = dot(n, b1 - b0);
  if (pb1 > negMax) { negMax = pb1; negSup = b1; }
  let gap = posMin - negMax;
  return SepResult(gap > 0.0, n, negSup, gap);
}

fn certify_ee_unoriented(axis: vec3<f32>, a0: vec3<f32>, a1: vec3<f32>, b0: vec3<f32>, b1: vec3<f32>) -> SepResult {
  let r1 = certify_ee(axis, a0, a1, b0, b1);
  if (r1.valid) { return r1; }
  return certify_ee(-axis, a0, a1, b0, b1);
}

fn plane_truncation_t(v: vec3<f32>, dv: vec3<f32>, n: vec3<f32>, d: vec3<f32>, gamma: f32, minDist: f32) -> f32 {
  let s0 = dot(n, v - d) - minDist;
  let s1 = s0 + dot(n, dv);
  if (s0 < 0.0) {
    if (s1 >= s0) { return 1.0; }
    return 0.0;
  }
  if (s1 >= 0.0) { return 1.0; }
  return clamp((s0 / (s0 - s1)) * gamma, 0.0, 1.0);
}

fn clip_vertex(vid: u32, pos: vec3<f32>, delta: vec3<f32>, n: vec3<f32>, plane: vec3<f32>, gamma: f32, eps: f32) {
  let t = plane_truncation_t(pos, delta, n, plane, gamma, eps);
  if (t < 1.0) {
    atomicMin(&fractionsU32[vid], bitcast<u32>(t));
  }
}

@compute @workgroup_size(64)
fn dat_ee_truncate(@builtin(global_invocation_id) gid: vec3<u32>) {
  let count = min(counters[1], params.eeCap);
  let pairIdx = gid.x;
  if (pairIdx >= count) { return; }

  let pair = eePairs[pairIdx];
  let ea = surfEdges[pair.x];
  let eb = surfEdges[pair.y];
  let a0 = ea.x;
  let a1 = ea.y;
  let b0 = eb.x;
  let b1 = eb.y;

  let da0 = dispBuf[a0].xyz;
  let da1 = dispBuf[a1].xyz;
  let db0 = dispBuf[b0].xyz;
  let db1 = dispBuf[b1].xyz;
  if (dot(da0, da0) == 0.0 && dot(da1, da1) == 0.0 && dot(db0, db0) == 0.0 && dot(db1, db1) == 0.0) {
    return;
  }

  let pa0 = candPin[a0].xyz;
  let pa1 = candPin[a1].xyz;
  let pb0 = candPin[b0].xyz;
  let pb1 = candPin[b1].xyz;

  // Expanded AABB cull
  let lo0 = min(pa0, pa1);
  let hi0 = max(pa0, pa1);
  let sc0 = max(1.0, max(vec3_max_abs(lo0), vec3_max_abs(hi0)));
  let ex0 = max(hi0.x - lo0.x, max(hi0.y - lo0.y, hi0.z - lo0.z));
  let pad0 = (sqrt(max(dot(da0, da0), dot(da1, da1))) + 24.0 * separation_eps(sc0) + 0.01 * ex0) * MARGIN_SCALE + 1e-5 * sc0;

  let lo1 = min(pb0, pb1);
  let hi1 = max(pb0, pb1);
  let sc1 = max(1.0, max(vec3_max_abs(lo1), vec3_max_abs(hi1)));
  let ex1 = max(hi1.x - lo1.x, max(hi1.y - lo1.y, hi1.z - lo1.z));
  let pad1 = (sqrt(max(dot(db0, db0), dot(db1, db1))) + 24.0 * separation_eps(sc1) + 0.01 * ex1) * MARGIN_SCALE + 1e-5 * sc1;

  let sumPad = pad0 + pad1;
  if (hi0.x + sumPad < lo1.x || hi1.x + sumPad < lo0.x ||
      hi0.y + sumPad < lo1.y || hi1.y + sumPad < lo0.y ||
      hi0.z + sumPad < lo1.z || hi1.z + sumPad < lo0.z) {
    return;
  }

  let pairScale = max(1.0, max(max(vec3_max_abs(pa0), vec3_max_abs(pa1)), max(vec3_max_abs(pb0), vec3_max_abs(pb1))));
  let eps = separation_eps(pairScale);

  let da = pa1 - pa0;
  let db = pb1 - pb0;
  let st = closest_edge_edge(pa0, pa1, pb0, pb1, SMALL_LEN_EPS * SMALL_LEN_EPS);
  let axis0 = (pa0 + st.x * da) - (pb0 + st.y * db);
  var best = certify_ee_unoriented(axis0, pa0, pa1, pb0, pb1);
  if (!best.valid) { best.gap = 0.0; }

  if (!best.valid || best.gap < 2.0 * eps) {
    let da2 = dot(da, da);
    let db2 = dot(db, db);
    let crossAxis = feature_cross(db, da);
    for (var k = 1u; k < 8u; k = k + 1u) {
      var axis = crossAxis;
      if (k == 2u) { axis = pa0 - closest_on_segment(pa0, pb0, pb1); }
      else if (k == 3u) { axis = pa1 - closest_on_segment(pa1, pb0, pb1); }
      else if (k == 4u) { axis = closest_on_segment(pb0, pa0, pa1) - pb0; }
      else if (k == 5u) { axis = closest_on_segment(pb1, pa0, pa1) - pb1; }
      else if (k == 6u) {
        axis = select(vec3<f32>(0.0), axis0 - (dot(axis0, da) / da2) * da, da2 > SMALL_LEN_EPS * SMALL_LEN_EPS);
      } else if (k == 7u) {
        axis = select(vec3<f32>(0.0), axis0 - (dot(axis0, db) / db2) * db, db2 > SMALL_LEN_EPS * SMALL_LEN_EPS);
      }
      let cand = certify_ee_unoriented(axis, pa0, pa1, pb0, pb1);
      if (cand.valid && cand.gap > best.gap) { best = cand; }
    }
  }

  if (!best.valid || best.gap <= 0.0) { return; }

  let aApp = max(0.0, max(-dot(best.n, da0), -dot(best.n, da1)));
  let bApp = max(0.0, max(dot(best.n, db0), dot(best.n, db1)));
  var ratio = 0.5;
  if (best.gap >= 2.0 * eps) {
    let total = aApp + bApp;
    if (total > 0.0) { ratio = bApp / total; }
    let loR = max(0.05, eps / best.gap);
    ratio = clamp(ratio, loR, 1.0 - loR);
  }
  let plane = best.support + (ratio * best.gap) * best.n;

  clip_vertex(a0, pa0, da0, best.n, plane, params.gamma, eps);
  clip_vertex(a1, pa1, da1, best.n, plane, params.gamma, eps);
  clip_vertex(b0, pb0, db0, -best.n, plane, params.gamma, eps);
  clip_vertex(b1, pb1, db1, -best.n, plane, params.gamma, eps);
}
`,cr=`// SPDX-FileCopyrightText: Copyright (c) 2025-2026 The Newton Developers
// SPDX-License-Identifier: Apache-2.0
// Swept moving-pinned-vertex vs free-cloth DAT pass (mirrors datRef.ts moving-pin sweep).
// Moving pinned vertices are kinematic Dirichlet BCs (frac = 1.0) and cannot truncate behind
// a static separating plane; this pass carries adjacent free cloth ahead of their swept path
// using order-independent monotonic IEEE-754 atomicMax (posMax - negMax) so animated collars,
// cuffs, and pinned panels never pierce free cloth layers.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).

struct DatPinSweepParams {
  gamma: f32,
  vtCap: u32,
  eeCap: u32,
  numVerts: u32,
  pinMaxStep: f32,
  freeMaxStep: f32,
  _pad0: u32,
  _pad1: u32,
}

const SMALL_LEN_EPS: f32 = 1e-9;
const SEPARATION_EPS: f32 = 1e-6;
const FP32_EPS: f32 = 1.1920929e-7;
const ULP_FACTOR: f32 = 4.0;
const AABB_SLACK: f32 = 5e-4;

@group(0) @binding(0) var<uniform> params: DatPinSweepParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> dispBuf: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> primsU32: array<u32>; // surfFaces (4 u32/face) or surfEdges (2 u32/edge)
@group(0) @binding(4) var<storage, read> pairs: array<vec2<u32>>;
@group(0) @binding(5) var<storage, read> counters: array<u32>;
@group(0) @binding(6) var<storage, read_write> pinDatCorr: array<atomic<u32>>; // 6 u32/vert: [posX,posY,posZ,negX,negY,negZ]
@group(0) @binding(7) var<storage, read_write> proposed: array<vec4<f32>>;

fn separation_eps(scale: f32) -> f32 {
  return max(SEPARATION_EPS, ULP_FACTOR * FP32_EPS * scale);
}

fn vec3_max_abs(v: vec3<f32>) -> f32 {
  let a = abs(v);
  return max(a.x, max(a.y, a.z));
}

fn cap_disp(d: vec3<f32>, maxLen: f32) -> vec3<f32> {
  if (maxLen > 0.0) {
    let l2 = dot(d, d);
    if (l2 > maxLen * maxLen) {
      return d * (maxLen / sqrt(l2));
    }
  }
  return d;
}

fn accum_push(vid: u32, n: vec3<f32>, need: f32) {
  if (!(need > 0.0)) { return; }
  let p = n * need;
  let base = vid * 6u;
  if (p.x > 0.0) { atomicMax(&pinDatCorr[base + 0u], bitcast<u32>(p.x)); }
  else if (p.x < 0.0) { atomicMax(&pinDatCorr[base + 3u], bitcast<u32>(-p.x)); }
  if (p.y > 0.0) { atomicMax(&pinDatCorr[base + 1u], bitcast<u32>(p.y)); }
  else if (p.y < 0.0) { atomicMax(&pinDatCorr[base + 4u], bitcast<u32>(-p.y)); }
  if (p.z > 0.0) { atomicMax(&pinDatCorr[base + 2u], bitcast<u32>(p.z)); }
  else if (p.z < 0.0) { atomicMax(&pinDatCorr[base + 5u], bitcast<u32>(-p.z)); }
}

fn feature_cross(u: vec3<f32>, v: vec3<f32>) -> vec3<f32> {
  let u2 = dot(u, u);
  let v2 = dot(v, v);
  if (u2 <= SMALL_LEN_EPS * SMALL_LEN_EPS || v2 <= SMALL_LEN_EPS * SMALL_LEN_EPS) {
    return vec3<f32>(0.0);
  }
  let cr = cross(u, v);
  let c2 = dot(cr, cr);
  if (c2 <= 1e-8 * u2 * v2) { return vec3<f32>(0.0); }
  return cr / sqrt(c2);
}

fn triangle_closest(a: vec3<f32>, b: vec3<f32>, c: vec3<f32>, p: vec3<f32>) -> vec3<f32> {
  let ab = b - a;
  let ac = c - a;
  let n = cross(ab, ac);
  let areaSq = dot(n, n);
  if (areaSq > 0.0) {
    let v = dot(cross(p - a, ac), n) / areaSq;
    let w = dot(cross(ab, p - a), n) / areaSq;
    if (v >= 0.0 && w >= 0.0 && (1.0 - v - w) >= 0.0) {
      return a + v * ab + w * ac;
    }
  }
  var best = a;
  var bestD2 = dot(p - a, p - a);
  {
    let l2 = dot(ab, ab);
    if (l2 > 0.0) {
      let pt = a + clamp(dot(p - a, ab) / l2, 0.0, 1.0) * ab;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestD2) { bestD2 = d2; best = pt; }
    }
  }
  {
    let bc = c - b;
    let l2 = dot(bc, bc);
    if (l2 > 0.0) {
      let pt = b + clamp(dot(p - b, bc) / l2, 0.0, 1.0) * bc;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestD2) { bestD2 = d2; best = pt; }
    }
  }
  {
    let ca = a - c;
    let l2 = dot(ca, ca);
    if (l2 > 0.0) {
      let pt = c + clamp(dot(p - c, ca) / l2, 0.0, 1.0) * ca;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestD2) { bestD2 = d2; best = pt; }
    }
  }
  return best;
}

fn diff_prod(a: f32, b: f32, c: f32, d: f32) -> f32 {
  let cd = c * d;
  return fma(a, b, -cd) + fma(-c, d, cd);
}

fn closest_edge_edge(p: vec3<f32>, q: vec3<f32>, c: vec3<f32>, d: vec3<f32>, eps: f32) -> vec2<f32> {
  let u = q - p;
  let v = d - c;
  let r = p - c;
  let a = dot(u, u);
  let e = dot(v, v);
  let f = dot(v, r);
  let cDot = dot(u, r);
  let b = dot(u, v);
  var s = 0.0;
  var t = 0.0;
  if (a <= eps && e <= eps) { return vec2<f32>(0.0, 0.0); }
  if (a <= eps) { return vec2<f32>(0.0, clamp(f / e, 0.0, 1.0)); }
  if (e <= eps) { return vec2<f32>(clamp(-cDot / a, 0.0, 1.0), 0.0); }
  let denom = diff_prod(a, e, b, b);
  if (denom > 0.0) { s = clamp(diff_prod(b, f, cDot, e) / denom, 0.0, 1.0); }
  t = (b * s + f) / e;
  if (t < 0.0) { t = 0.0; s = clamp(-cDot / a, 0.0, 1.0); }
  else if (t > 1.0) { t = 1.0; s = clamp((b - cDot) / a, 0.0, 1.0); }
  return vec2<f32>(s, t);
}

fn closest_on_segment(p: vec3<f32>, a: vec3<f32>, b: vec3<f32>) -> vec3<f32> {
  let d = b - a;
  let d2 = dot(d, d);
  if (d2 <= SMALL_LEN_EPS * SMALL_LEN_EPS) { return a; }
  if (dot(p - a, p - a) <= dot(p - b, p - b)) {
    return a + clamp(dot(p - a, d) / d2, 0.0, 1.0) * d;
  }
  return b - clamp(dot(p - b, -d) / d2, 0.0, 1.0) * d;
}

struct SepResult {
  valid: bool,
  n: vec3<f32>,
  gap: f32,
}

fn certify_vt(rawN: vec3<f32>, v: vec3<f32>, a: vec3<f32>, b: vec3<f32>, c: vec3<f32>) -> SepResult {
  let lenN = length(rawN);
  if (lenN <= SMALL_LEN_EPS) { return SepResult(false, vec3<f32>(0.0), 0.0); }
  let n = rawN / lenN;
  let pv = dot(n, v - a);
  let negMax = max(0.0, max(dot(n, b - a), dot(n, c - a)));
  let gap = pv - negMax;
  return SepResult(gap > 0.0, n, gap);
}

fn certify_vt_unoriented(axis: vec3<f32>, v: vec3<f32>, a: vec3<f32>, b: vec3<f32>, c: vec3<f32>) -> SepResult {
  let r1 = certify_vt(axis, v, a, b, c);
  if (r1.valid) { return r1; }
  return certify_vt(-axis, v, a, b, c);
}

fn certify_ee(rawN: vec3<f32>, a0: vec3<f32>, a1: vec3<f32>, b0: vec3<f32>, b1: vec3<f32>) -> SepResult {
  let lenN = length(rawN);
  if (lenN <= SMALL_LEN_EPS) { return SepResult(false, vec3<f32>(0.0), 0.0); }
  let n = rawN / lenN;
  let posMin = min(dot(n, a0 - b0), dot(n, a1 - b0));
  let negMax = max(0.0, dot(n, b1 - b0));
  let gap = posMin - negMax;
  return SepResult(gap > 0.0, n, gap);
}

fn certify_ee_unoriented(axis: vec3<f32>, a0: vec3<f32>, a1: vec3<f32>, b0: vec3<f32>, b1: vec3<f32>) -> SepResult {
  let r1 = certify_ee(axis, a0, a1, b0, b1);
  if (r1.valid) { return r1; }
  return certify_ee(-axis, a0, a1, b0, b1);
}

@compute @workgroup_size(64)
fn dat_pin_sweep_vt(@builtin(global_invocation_id) gid: vec3<u32>) {
  let count = min(counters[0], params.vtCap);
  let pairIdx = gid.x;
  if (pairIdx >= count) { return; }

  let pair = pairs[pairIdx];
  let v = pair.x;
  let f = pair.y;
  let t0 = primsU32[f * 4u];
  let t1 = primsU32[f * 4u + 1u];
  let t2 = primsU32[f * 4u + 2u];

  let cv = candPin[v];
  let c0 = candPin[t0];
  let c1 = candPin[t1];
  let c2 = candPin[t2];
  let vPin = (bitcast<u32>(cv.w) & 1u) != 0u;
  let p0Pin = (bitcast<u32>(c0.w) & 1u) != 0u;
  let p1Pin = (bitcast<u32>(c1.w) & 1u) != 0u;
  let p2Pin = (bitcast<u32>(c2.w) & 1u) != 0u;

  let dv4 = dispBuf[v];
  let dt04 = dispBuf[t0];
  let dt14 = dispBuf[t1];
  let dt24 = dispBuf[t2];
  let vDrv = vPin || (dv4.w > 0.5);
  let p0Drv = p0Pin || (dt04.w > 0.5);
  let p1Drv = p1Pin || (dt14.w > 0.5);
  let p2Drv = p2Pin || (dt24.w > 0.5);
  if (vDrv && p0Drv && p1Drv && p2Drv) { return; }

  let dv = dv4.xyz;
  let dt0 = dt04.xyz;
  let dt1 = dt14.xyz;
  let dt2 = dt24.xyz;
  let anyDrvOnV = vDrv && dot(dv, dv) > 0.0;
  let anyDrvOnT = (p0Drv && dot(dt0, dt0) > 0.0) || (p1Drv && dot(dt1, dt1) > 0.0) || (p2Drv && dot(dt2, dt2) > 0.0);
  if (!anyDrvOnV && !anyDrvOnT) { return; }

  let pv = cv.xyz;
  let p0 = c0.xyz;
  let p1 = c1.xyz;
  let p2 = c2.xyz;

  let ev = cap_disp(dv, select(params.freeMaxStep, params.pinMaxStep, vPin));
  let et0 = cap_disp(dt0, select(params.freeMaxStep, params.pinMaxStep, p0Pin));
  let et1 = cap_disp(dt1, select(params.freeMaxStep, params.pinMaxStep, p1Pin));
  let et2 = cap_disp(dt2, select(params.freeMaxStep, params.pinMaxStep, p2Pin));

  let vLo = min(pv, pv + ev);
  let vHi = max(pv, pv + ev);
  let tLo = min(min(p0, min(p1, p2)), min(p0 + et0, min(p1 + et1, p2 + et2)));
  let tHi = max(max(p0, max(p1, p2)), max(p0 + et0, max(p1 + et1, p2 + et2)));
  if (vHi.x + AABB_SLACK < tLo.x || tHi.x + AABB_SLACK < vLo.x ||
      vHi.y + AABB_SLACK < tLo.y || tHi.y + AABB_SLACK < vLo.y ||
      vHi.z + AABB_SLACK < tLo.z || tHi.z + AABB_SLACK < vLo.z) {
    return;
  }

  let pairScale = max(1.0, max(max(vec3_max_abs(pv), vec3_max_abs(p0)), max(vec3_max_abs(p1), vec3_max_abs(p2))));
  let eps = separation_eps(pairScale);

  let closest = triangle_closest(p0, p1, p2, pv);
  var best = certify_vt_unoriented(pv - closest, pv, p0, p1, p2);
  if (!best.valid) { best.gap = 0.0; }
  if (!best.valid || best.gap < 2.0 * eps) {
    let faceN = feature_cross(p1 - p0, p2 - p0);
    for (var k = 0u; k < 4u; k = k + 1u) {
      var axis = faceN;
      if (k == 1u) { axis = cross(faceN, p1 - p0); }
      else if (k == 2u) { axis = cross(faceN, p2 - p0); }
      else if (k == 3u) { axis = cross(faceN, p2 - p1); }
      let cand = certify_vt_unoriented(axis, pv, p0, p1, p2);
      if (cand.valid && cand.gap > best.gap) { best = cand; }
    }
  }
  if (!best.valid || best.gap <= 0.0) { return; }

  let margin = max(2.0 * eps, min(best.gap * (1.0 - params.gamma), 2e-4));
  let n = best.n;

  if (anyDrvOnV && (!p0Drv || !p1Drv || !p2Drv)) {
    if (dot(n, ev) < 0.0) {
      let vNextProj = dot(n, pv + ev);
      if (!p0Drv) { accum_push(t0, -n, dot(n, p0 + et0) - (vNextProj - margin)); }
      if (!p1Drv) { accum_push(t1, -n, dot(n, p1 + et1) - (vNextProj - margin)); }
      if (!p2Drv) { accum_push(t2, -n, dot(n, p2 + et2) - (vNextProj - margin)); }
    }
  }
  if (!vDrv && anyDrvOnT) {
    var drvMaxProj = -1e30;
    var approaching = false;
    if (p0Drv) {
      if (dot(n, et0) > 0.0) { approaching = true; }
      drvMaxProj = max(drvMaxProj, dot(n, p0 + et0));
    }
    if (p1Drv) {
      if (dot(n, et1) > 0.0) { approaching = true; }
      drvMaxProj = max(drvMaxProj, dot(n, p1 + et1));
    }
    if (p2Drv) {
      if (dot(n, et2) > 0.0) { approaching = true; }
      drvMaxProj = max(drvMaxProj, dot(n, p2 + et2));
    }
    if (approaching) {
      accum_push(v, n, (drvMaxProj + margin) - dot(n, pv + ev));
    }
  }
}

@compute @workgroup_size(64)
fn dat_pin_sweep_ee(@builtin(global_invocation_id) gid: vec3<u32>) {
  let count = min(counters[1], params.eeCap);
  let pairIdx = gid.x;
  if (pairIdx >= count) { return; }

  let pair = pairs[pairIdx];
  let a0 = primsU32[pair.x * 2u];
  let a1 = primsU32[pair.x * 2u + 1u];
  let b0 = primsU32[pair.y * 2u];
  let b1 = primsU32[pair.y * 2u + 1u];

  let ca0 = candPin[a0];
  let ca1 = candPin[a1];
  let cb0 = candPin[b0];
  let cb1 = candPin[b1];
  let a0Pin = (bitcast<u32>(ca0.w) & 1u) != 0u;
  let a1Pin = (bitcast<u32>(ca1.w) & 1u) != 0u;
  let b0Pin = (bitcast<u32>(cb0.w) & 1u) != 0u;
  let b1Pin = (bitcast<u32>(cb1.w) & 1u) != 0u;

  let da04 = dispBuf[a0];
  let da14 = dispBuf[a1];
  let db04 = dispBuf[b0];
  let db14 = dispBuf[b1];
  let a0Drv = a0Pin || (da04.w > 0.5);
  let a1Drv = a1Pin || (da14.w > 0.5);
  let b0Drv = b0Pin || (db04.w > 0.5);
  let b1Drv = b1Pin || (db14.w > 0.5);
  if (a0Drv && a1Drv && b0Drv && b1Drv) { return; }

  let da0 = da04.xyz;
  let da1 = da14.xyz;
  let db0 = db04.xyz;
  let db1 = db14.xyz;
  let anyDrvOnA = (a0Drv && dot(da0, da0) > 0.0) || (a1Drv && dot(da1, da1) > 0.0);
  let anyDrvOnB = (b0Drv && dot(db0, db0) > 0.0) || (b1Drv && dot(db1, db1) > 0.0);
  if (!anyDrvOnA && !anyDrvOnB) { return; }

  let pa0 = ca0.xyz;
  let pa1 = ca1.xyz;
  let pb0 = cb0.xyz;
  let pb1 = cb1.xyz;

  let ea0 = cap_disp(da0, select(params.freeMaxStep, params.pinMaxStep, a0Pin));
  let ea1 = cap_disp(da1, select(params.freeMaxStep, params.pinMaxStep, a1Pin));
  let eb0 = cap_disp(db0, select(params.freeMaxStep, params.pinMaxStep, b0Pin));
  let eb1 = cap_disp(db1, select(params.freeMaxStep, params.pinMaxStep, b1Pin));

  let aLo = min(min(pa0, pa1), min(pa0 + ea0, pa1 + ea1));
  let aHi = max(max(pa0, pa1), max(pa0 + ea0, pa1 + ea1));
  let bLo = min(min(pb0, pb1), min(pb0 + eb0, pb1 + eb1));
  let bHi = max(max(pb0, pb1), max(pb0 + eb0, pb1 + eb1));
  if (aHi.x + AABB_SLACK < bLo.x || bHi.x + AABB_SLACK < aLo.x ||
      aHi.y + AABB_SLACK < bLo.y || bHi.y + AABB_SLACK < aLo.y ||
      aHi.z + AABB_SLACK < bLo.z || bHi.z + AABB_SLACK < aLo.z) {
    return;
  }

  let pairScale = max(1.0, max(max(vec3_max_abs(pa0), vec3_max_abs(pa1)), max(vec3_max_abs(pb0), vec3_max_abs(pb1))));
  let eps = separation_eps(pairScale);

  let da = pa1 - pa0;
  let db = pb1 - pb0;
  let st = closest_edge_edge(pa0, pa1, pb0, pb1, SMALL_LEN_EPS * SMALL_LEN_EPS);
  let axis0 = (pa0 + st.x * da) - (pb0 + st.y * db);
  var best = certify_ee_unoriented(axis0, pa0, pa1, pb0, pb1);
  if (!best.valid) { best.gap = 0.0; }
  if (!best.valid || best.gap < 2.0 * eps) {
    let da2 = dot(da, da);
    let db2 = dot(db, db);
    let crossAxis = feature_cross(db, da);
    for (var k = 1u; k < 8u; k = k + 1u) {
      var axis = crossAxis;
      if (k == 2u) { axis = pa0 - closest_on_segment(pa0, pb0, pb1); }
      else if (k == 3u) { axis = pa1 - closest_on_segment(pa1, pb0, pb1); }
      else if (k == 4u) { axis = closest_on_segment(pb0, pa0, pa1) - pb0; }
      else if (k == 5u) { axis = closest_on_segment(pb1, pa0, pa1) - pb1; }
      else if (k == 6u) {
        axis = select(vec3<f32>(0.0), axis0 - (dot(axis0, da) / da2) * da, da2 > SMALL_LEN_EPS * SMALL_LEN_EPS);
      } else if (k == 7u) {
        axis = select(vec3<f32>(0.0), axis0 - (dot(axis0, db) / db2) * db, db2 > SMALL_LEN_EPS * SMALL_LEN_EPS);
      }
      let cand = certify_ee_unoriented(axis, pa0, pa1, pb0, pb1);
      if (cand.valid && cand.gap > best.gap) { best = cand; }
    }
  }
  if (!best.valid || best.gap <= 0.0) { return; }

  let margin = max(2.0 * eps, min(best.gap * (1.0 - params.gamma), 2e-4));
  let n = best.n;

  if (anyDrvOnA && (!b0Drv || !b1Drv)) {
    var aMinProj = 1e30;
    var approaching = false;
    if (a0Drv) {
      if (dot(n, ea0) < 0.0) { approaching = true; }
      aMinProj = min(aMinProj, dot(n, pa0 + ea0));
    }
    if (a1Drv) {
      if (dot(n, ea1) < 0.0) { approaching = true; }
      aMinProj = min(aMinProj, dot(n, pa1 + ea1));
    }
    if (approaching) {
      if (!b0Drv) { accum_push(b0, -n, dot(n, pb0 + eb0) - (aMinProj - margin)); }
      if (!b1Drv) { accum_push(b1, -n, dot(n, pb1 + eb1) - (aMinProj - margin)); }
    }
  }
  if (anyDrvOnB && (!a0Drv || !a1Drv)) {
    var bMaxProj = -1e30;
    var approaching = false;
    if (b0Drv) {
      if (dot(n, eb0) > 0.0) { approaching = true; }
      bMaxProj = max(bMaxProj, dot(n, pb0 + eb0));
    }
    if (b1Drv) {
      if (dot(n, eb1) > 0.0) { approaching = true; }
      bMaxProj = max(bMaxProj, dot(n, pb1 + eb1));
    }
    if (approaching) {
      if (!a0Drv) { accum_push(a0, n, (bMaxProj + margin) - dot(n, pa0 + ea0)); }
      if (!a1Drv) { accum_push(a1, n, (bMaxProj + margin) - dot(n, pa1 + ea1)); }
    }
  }
}

@compute @workgroup_size(64)
fn dat_pin_sweep_apply(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts) { return; }

  let base = i * 6u;
  let px = bitcast<f32>(atomicExchange(&pinDatCorr[base + 0u], 0u));
  let py = bitcast<f32>(atomicExchange(&pinDatCorr[base + 1u], 0u));
  let pz = bitcast<f32>(atomicExchange(&pinDatCorr[base + 2u], 0u));
  let nx = bitcast<f32>(atomicExchange(&pinDatCorr[base + 3u], 0u));
  let ny = bitcast<f32>(atomicExchange(&pinDatCorr[base + 4u], 0u));
  let nz = bitcast<f32>(atomicExchange(&pinDatCorr[base + 5u], 0u));

  let push = vec3<f32>(px - nx, py - ny, pz - nz);
  if (push.x == 0.0 && push.y == 0.0 && push.z == 0.0) { return; }

  let cur = candPin[i];
  let flags = bitcast<u32>(cur.w);
  let curDisp = dispBuf[i];
  if ((flags & 0x8001u) != 0u || curDisp.w > 0.5) { return; }

  let nextDisp = curDisp.xyz + push;
  dispBuf[i] = vec4<f32>(nextDisp, 0.0);
  proposed[i] = vec4<f32>(cur.xyz + nextDisp, 0.0);
}
`,Zo=`// SPDX-FileCopyrightText: Copyright (c) 2025-2026 The Newton Developers
// SPDX-License-Identifier: Apache-2.0
// Applies DAT truncation fractions + snapshot displacement-sphere budget, commits candPin
// and optimizer history (post-DAT accepted displacement), and flags GPU-resident refresh.
// Storage buffers: 8 (<= 8 WebGPU baseline limit).

struct DatCommitParams {
  numVerts: u32,
  budgetRadius: f32,    // 0.5 * gamma * queryRadius
  refreshRadius: f32,   // budgetRadius * (1 - 1e-6)
  writeHistory: u32,    // 1 = solver iter (write history), 0 = predict final sweep, 2 = predict retry sweep (clamp pinned to 0.75 * budgetRadius)
}

@group(0) @binding(0) var<uniform> params: DatCommitParams;
@group(0) @binding(1) var<storage, read> refPos: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> candPin: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> dispBuf: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> fractionsU32: array<u32>;
@group(0) @binding(5) var<storage, read> rawGrad: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> histGrad: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> histUpd: array<vec4<f32>>;
@group(0) @binding(8) var<storage, read_write> refreshFlag: array<atomic<u32>>;

@compute @workgroup_size(64)
fn dat_apply_commit(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts) { return; }

  let cur = candPin[i];
  let flags = bitcast<u32>(cur.w);
  if ((flags & 0x8000u) != 0u) { return; }
  let isPinned = (flags & 1u) != 0u;
  let point = cur.xyz;
  // Pinned vertices are kinematic Dirichlet boundary conditions: never let cloth/rigid DAT
  // truncation detach a pinned collar/cuff/anchor from its pinTarget.
  let frac = select(bitcast<f32>(fractionsU32[i]), 1.0, isPinned);
  let direction = dispBuf[i].xyz * frac;

  let refP = refPos[i].xyz;
  let offset = point - refP;
  let hashActive = atomicLoad(&refreshFlag[1]) != 0u;
  let radius = select(0.0, params.budgetRadius, hashActive);
  let clampPinBudget = (params.writeHistory == 2u);
  let effRadius = select(radius, radius * 0.75, isPinned);
  let a = dot(direction, direction);
  let b = 2.0 * dot(offset, direction);
  let c = dot(offset, offset) - effRadius * effRadius;

  var budget = 1.0;
  if ((!isPinned || clampPinBudget) && effRadius > 0.0 && length(offset + direction) > effRadius && a > 0.0) {
    let disc = sqrt(max(b * b - 4.0 * a * c, 0.0));
    var root = 0.0;
    if (b >= 0.0) {
      root = (-2.0 * c) / max(b + disc, 1e-30);
    } else {
      root = (-b + disc) / max(2.0 * a, 1e-30);
    }
    budget = clamp(root, 0.0, 1.0);
  }

  let nextPos = point + direction * budget;
  candPin[i] = vec4<f32>(nextPos, cur.w);

  if (params.writeHistory == 1u) {
    histGrad[i] = vec4<f32>(rawGrad[i].xyz, 0.0);
    histUpd[i] = vec4<f32>(nextPos - point, 0.0);
  }

  if (radius > 0.0 && (budget < 1.0 || length(nextPos - refP) >= params.refreshRadius)) {
    atomicMax(&refreshFlag[0], 1u);
  }
}
`,Jr=`// GPU-resident indirect dispatch control for zero-stall conditional spatial-hash refresh
// and pair-count-driven contact & DAT passes (supports adaptive 2048 / 32768 hash tiers).
// Storage buffers: 5 (<= 8 WebGPU baseline limit).

struct IndirectParams {
  numVerts: u32,
  numFaces: u32,
  numEdges: u32,
  vtCap: u32,
  eeCap: u32,
  forceRefresh: u32,
  hashCells: u32,     // 2048 (small tier) or 32768 (large tier)
  smallScan: u32,     // 1 = 1-pass 2048 scan, 0 = fused 3-level 32768 scan
  numTets: u32,
  _p0: u32,
  _p1: u32,
  _p2: u32,
}

// indirectArgs layout (each entry = 3 u32s = (x, y, z) for dispatchWorkgroupsIndirect):
//   [0..2]   = vtPairWg        (ceil(min(vtCount, vtCap) / 64), 1, 1)
//   [3..5]   = eePairWg        (ceil(min(eeCount, eeCap) / 64), 1, 1)
//   [6..8]   = refreshFaceWg   (ceil(numFaces / 64) if refresh else 0)
//   [9..11]  = refreshEdgeWg   (ceil(numEdges / 64) if refresh else 0)
//   [12..14] = refreshVertWg   (ceil(numVerts / 64) if refresh else 0)
//   [15..17] = refreshScanWg   (small: (2,1,1), large: (128,2,1) if refresh else (0,1,1))
//   [18..20] = refreshScan1Wg  ((1,2,1) if refresh else (0,1,1))
//   [21..23] = refreshClearWg  ((2*hashCells/128, 1, 1) if refresh else (0,1,1))
//   [24..26] = refreshVtPairWg (vtPairWg if refresh just ran else 0 -> gates inactive DAT retries!)
//   [27..29] = refreshEePairWg (eePairWg if refresh just ran else 0 -> gates inactive DAT retries!)
//   [30..32] = refreshTetWg    (ceil(numTets / 64) if refresh else 0 -> gates inactive tet DAT retries!)

@group(0) @binding(0) var<uniform> params: IndirectParams;
@group(0) @binding(1) var<storage, read_write> refreshFlag: array<u32>;
@group(0) @binding(2) var<storage, read_write> counters: array<u32>;      // [0]=vtCount, [1]=eeCount, [2]=vtOv, [3]=eeOv
@group(0) @binding(3) var<storage, read_write> indirectArgs: array<u32>;  // length 33
@group(0) @binding(4) var<storage, read_write> faceHashMeta: array<u32>;  // [0]=maxExt, [1]=cellSize
@group(0) @binding(5) var<storage, read_write> edgeHashMeta: array<u32>;

@compute @workgroup_size(1)
fn prepare_refresh_indirect() {
  let anyHash = refreshFlag[1u] != 0u;
  let doRefresh = anyHash && ((params.forceRefresh != 0u) || (refreshFlag[0u] != 0u));
  refreshFlag[0u] = 0u;
  if (!anyHash) {
    counters[0u] = 0u;
    counters[1u] = 0u;
    for (var s = 0u; s < 33u; s = s + 3u) {
      indirectArgs[s] = 0u;
      indirectArgs[s + 1u] = 1u;
      indirectArgs[s + 2u] = 1u;
    }
    return;
  }
  if (doRefresh) {
    let faceWg = select(0u, (params.numFaces + 63u) / 64u, params.numFaces > 0u);
    let edgeWg = select(0u, (params.numEdges + 63u) / 64u, params.numEdges > 0u);
    let vertWg = (params.numVerts + 63u) / 64u;
    let tetWg = select(0u, (params.numTets + 63u) / 64u, params.numTets > 0u);
    let clearWg = (params.hashCells * 2u + 127u) / 128u;

    indirectArgs[6u] = faceWg; indirectArgs[7u] = 1u; indirectArgs[8u] = 1u;
    indirectArgs[9u] = edgeWg; indirectArgs[10u] = 1u; indirectArgs[11u] = 1u;
    indirectArgs[12u] = vertWg; indirectArgs[13u] = 1u; indirectArgs[14u] = 1u;
    if (params.smallScan != 0u) {
      indirectArgs[15u] = 2u; indirectArgs[16u] = 1u; indirectArgs[17u] = 1u;
      indirectArgs[18u] = 0u; indirectArgs[19u] = 1u; indirectArgs[20u] = 1u;
    } else {
      indirectArgs[15u] = 128u; indirectArgs[16u] = 2u; indirectArgs[17u] = 1u;
      indirectArgs[18u] = 1u; indirectArgs[19u] = 2u; indirectArgs[20u] = 1u;
    }
    indirectArgs[21u] = clearWg; indirectArgs[22u] = 1u; indirectArgs[23u] = 1u;
    indirectArgs[30u] = tetWg; indirectArgs[31u] = 1u; indirectArgs[32u] = 1u;

    counters[0u] = 0u;
    counters[1u] = 0u;
    for (var m = 0u; m < 68u; m = m + 1u) {
      faceHashMeta[m] = 0u;
      edgeHashMeta[m] = 0u;
    }
  } else {
    for (var s = 6u; s < 33u; s = s + 3u) {
      indirectArgs[s] = 0u;
      indirectArgs[s + 1u] = 1u;
      indirectArgs[s + 2u] = 1u;
    }
  }
}

@compute @workgroup_size(1)
fn finalize_pair_indirect() {
  let vtN = min(counters[0u], params.vtCap);
  let eeN = min(counters[1u], params.eeCap);
  let vtWg = select(0u, (vtN + 63u) / 64u, vtN > 0u);
  let eeWg = select(0u, (eeN + 63u) / 64u, eeN > 0u);
  indirectArgs[0u] = vtWg;
  indirectArgs[1u] = 1u;
  indirectArgs[2u] = 1u;
  indirectArgs[3u] = eeWg;
  indirectArgs[4u] = 1u;
  indirectArgs[5u] = 1u;

  let didRefresh = indirectArgs[12u] != 0u;
  indirectArgs[24u] = select(0u, vtWg, didRefresh);
  indirectArgs[25u] = 1u;
  indirectArgs[26u] = 1u;
  indirectArgs[27u] = select(0u, eeWg, didRefresh);
  indirectArgs[28u] = 1u;
  indirectArgs[29u] = 1u;
}
`,Zr=`// Conditional GPU buffer utilities (unified histogram clear, copy candPin->refPos)
// all driven by dispatchWorkgroupsIndirect so they become 0-cost no-ops when refreshFlag == 0!
// Storage buffers: 3 (<= 8 WebGPU baseline limit).

struct UtilParams {
  count: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
}

@group(0) @binding(0) var<uniform> params: UtilParams;
@group(0) @binding(1) var<storage, read_write> dstU32: array<u32>;
@group(0) @binding(2) var<storage, read> srcVec4: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> dstVec4: array<vec4<f32>>;

@compute @workgroup_size(128)
fn cond_zero_u32(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i < params.count) {
    dstU32[i] = 0u;
  }
}

@compute @workgroup_size(64)
fn cond_copy_vec4(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i < params.count) {
    dstVec4[i] = srcVec4[i];
  }
}
`,ka=`// GPU Render Export, Smooth Vertex Normal Computation, and Diagnostics Scan.
// Exports packed float32x3 positions and unit normals compatible with bare WebGPU
// and Three.js WebGPURenderer (GPU-to-GPU copy into geometry.attributes.position/normal).
// Render-aware skipping: bodies with FLAG_SKIP_EXPORT (bit 28, e.g. barycentric-embedded-only),
// FLAG_DISABLED (bit 29), or FLAG_INACTIVE (bit 15, sleeping) skip redundant position packing
// and atomic smooth face-normal accumulation while preserving NaN, maxSpeed, and tet inversion
// diagnostics.
// Storage buffers: 8 (<= 8 WebGPU baseline limit).

struct ExportParams {
  numVerts: u32,
  numSurfFaces: u32,
  numTets: u32,
  forceExportAll: u32,
}

const SKIP_EXPORT_MASK: u32 = 0x30008000u; // bit 29 (disabled) | bit 28 (skipExport) | bit 15 (inactive/sleeping)
const FLAG_DISABLED: u32 = 0x20000000u;
const FLAG_INACTIVE: u32 = 0x00008000u;

@group(0) @binding(0) var<uniform> params: ExportParams;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> velCurr: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> surfFaces: array<vec4<u32>>;
@group(0) @binding(4) var<storage, read> tets: array<vec4<u32>>;
@group(0) @binding(5) var<storage, read_write> packedPos: array<f32>;     // 3 * numVerts
@group(0) @binding(6) var<storage, read_write> packedNormU32: array<atomic<u32>>; // 3 * numVerts (atomic for face accum, then normalized)
@group(0) @binding(7) var<storage, read_write> diagU32: array<atomic<u32>>; // [0]=invertedTets, [1]=maxSpeedU32, [2]=nanFlag
@group(0) @binding(8) var<storage, read> candPin: array<vec4<f32>>;

fn atomic_add_norm_f32(slot: u32, delta: f32) {
  if (delta == 0.0) { return; }
  var oldBits = atomicLoad(&packedNormU32[slot]);
  loop {
    let nextBits = bitcast<u32>(bitcast<f32>(oldBits) + delta);
    let res = atomicCompareExchangeWeak(&packedNormU32[slot], oldBits, nextBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

@compute @workgroup_size(64)
fn export_pack_pos_and_zero_norm(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts) { return; }

  let flags = bitcast<u32>(candPin[i].w);
  let isDisabled = (flags & FLAG_DISABLED) != 0u;
  if (isDisabled && params.forceExportAll == 0u) { return; }

  let p = posMass[i].xyz;
  let bad = (p.x != p.x) || (p.y != p.y) || (p.z != p.z) || (abs(p.x) > 1e12) || (abs(p.y) > 1e12) || (abs(p.z) > 1e12);
  if (bad) {
    atomicMax(&diagU32[2u], 1u);
  }
  if ((flags & FLAG_INACTIVE) == 0u) {
    let v = velCurr[i].xyz;
    let speed = length(v);
    if (speed == speed && speed > 0.0) {
      atomicMax(&diagU32[1u], bitcast<u32>(speed));
    }
  }

  if (params.forceExportAll == 0u && (flags & SKIP_EXPORT_MASK) != 0u) {
    return;
  }

  let base = i * 3u;
  packedPos[base] = p.x;
  packedPos[base + 1u] = p.y;
  packedPos[base + 2u] = p.z;

  atomicStore(&packedNormU32[base], 0u);
  atomicStore(&packedNormU32[base + 1u], 0u);
  atomicStore(&packedNormU32[base + 2u], 0u);
}

@compute @workgroup_size(64)
fn export_accum_face_normals(@builtin(global_invocation_id) gid: vec3<u32>) {
  let f = gid.x;
  if (f < params.numSurfFaces) {
    let tri = surfFaces[f];
    let fFlags = bitcast<u32>(candPin[tri.x].w);
    if (params.forceExportAll != 0u || (fFlags & SKIP_EXPORT_MASK) == 0u) {
      let a = posMass[tri.x].xyz;
      let b = posMass[tri.y].xyz;
      let c = posMass[tri.z].xyz;
      let fnArea = cross(b - a, c - a);
      atomic_add_norm_f32(tri.x * 3u, fnArea.x);
      atomic_add_norm_f32(tri.x * 3u + 1u, fnArea.y);
      atomic_add_norm_f32(tri.x * 3u + 2u, fnArea.z);
      atomic_add_norm_f32(tri.y * 3u, fnArea.x);
      atomic_add_norm_f32(tri.y * 3u + 1u, fnArea.y);
      atomic_add_norm_f32(tri.y * 3u + 2u, fnArea.z);
      atomic_add_norm_f32(tri.z * 3u, fnArea.x);
      atomic_add_norm_f32(tri.z * 3u + 1u, fnArea.y);
      atomic_add_norm_f32(tri.z * 3u + 2u, fnArea.z);
    }
  }

  if (f < params.numTets) {
    let ids = tets[f];
    let tFlags = bitcast<u32>(candPin[ids.x].w);
    if ((tFlags & FLAG_DISABLED) == 0u) {
      let x0 = posMass[ids.x].xyz;
      let e0 = posMass[ids.y].xyz - x0;
      let e1 = posMass[ids.z].xyz - x0;
      let e2 = posMass[ids.w].xyz - x0;
      let vol6 = dot(e0, cross(e1, e2));
      if (vol6 <= 0.0) {
        atomicAdd(&diagU32[0u], 1u);
      }
    }
  }
}

@compute @workgroup_size(64)
fn export_normalize_normals(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts) { return; }

  let flags = bitcast<u32>(candPin[i].w);
  if (params.forceExportAll == 0u && (flags & SKIP_EXPORT_MASK) != 0u) {
    return;
  }

  let base = i * 3u;
  let n = vec3<f32>(
    bitcast<f32>(atomicLoad(&packedNormU32[base])),
    bitcast<f32>(atomicLoad(&packedNormU32[base + 1u])),
    bitcast<f32>(atomicLoad(&packedNormU32[base + 2u])),
  );
  let lenN = length(n);
  let unit = select(vec3<f32>(0.0, 1.0, 0.0), n / lenN, lenN > 1e-12);
  atomicStore(&packedNormU32[base], bitcast<u32>(unit.x));
  atomicStore(&packedNormU32[base + 1u], bitcast<u32>(unit.y));
  atomicStore(&packedNormU32[base + 2u], bitcast<u32>(unit.z));
}
`,ji=`// GPU visual mesh skinning / remapping shader:
// - mode 0 (remap): copies sim positions & normals through renderToSim index map (UV-seam splits)
// - mode 1 (barycentric): evaluates sum_{c=0..3} w_c * x_{tet[c]} (normals computed separately by skinNormals.wgsl)
// - mode 2 (barycentric + cofactor normals): evaluates positions AND transforms rest normals by
//           cofactor(F) = [f1 x f2, f2 x f0, f0 x f1] in ONE single O(V) pass with ZERO atomics!
// Storage buffers: 8 (<= 8 WebGPU baseline limit).

struct SkinParams {
  numRenderVerts: u32,
  mode: u32,        // 0 = index remap, 1 = barycentric pos only, 2 = barycentric pos + cof(F) normals
  vertOffset: u32,  // global vertex offset of body inside world posMass
  tetOffset: u32,   // global tet offset of body inside world tets
}

@group(0) @binding(0) var<uniform> params: SkinParams;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> normInF32: array<f32>;     // mode 0: simNormF32; mode 2: visual restNormF32
@group(0) @binding(3) var<storage, read> tets: array<vec4<u32>>;
@group(0) @binding(4) var<storage, read> tetData: array<vec4<f32>>; // Dm_inv rows at [3*t + 0..2].xyz
@group(0) @binding(5) var<storage, read> mapIds: array<u32>;        // renderToSim OR tetIds
@group(0) @binding(6) var<storage, read> baryWeights: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> outPos: array<f32>;  // 3 * numRenderVerts
@group(0) @binding(8) var<storage, read_write> outNorm: array<f32>; // 3 * numRenderVerts

@compute @workgroup_size(64)
fn skin_visual_mesh(@builtin(global_invocation_id) gid: vec3<u32>) {
  let rv = gid.x;
  if (rv >= params.numRenderVerts) { return; }

  let dst = rv * 3u;
  if (params.mode == 0u) {
    let sv = params.vertOffset + mapIds[rv];
    let p = posMass[sv].xyz;
    outPos[dst] = p.x;
    outPos[dst + 1u] = p.y;
    outPos[dst + 2u] = p.z;
    let srcN = sv * 3u;
    outNorm[dst] = normInF32[srcN];
    outNorm[dst + 1u] = normInF32[srcN + 1u];
    outNorm[dst + 2u] = normInF32[srcN + 2u];
    return;
  }

  let tid = params.tetOffset + mapIds[rv];
  let ids = tets[tid];
  let w = baryWeights[rv];
  let p0 = posMass[ids.x].xyz;
  let p1 = posMass[ids.y].xyz;
  let p2 = posMass[ids.z].xyz;
  let p3 = posMass[ids.w].xyz;
  let p = w.x * p0 + w.y * p1 + w.z * p2 + w.w * p3;
  outPos[dst] = p.x;
  outPos[dst + 1u] = p.y;
  outPos[dst + 2u] = p.z;

  if (params.mode == 2u) {
    let e0 = p1 - p0;
    let e1 = p2 - p0;
    let e2 = p3 - p0;
    let r0 = tetData[tid * 3u];
    let r1 = tetData[tid * 3u + 1u];
    let r2 = tetData[tid * 3u + 2u];
    let f0 = e0 * r0.x + e1 * r1.x + e2 * r2.x;
    let f1 = e0 * r0.y + e1 * r1.y + e2 * r2.y;
    let f2 = e0 * r0.z + e1 * r1.z + e2 * r2.z;
    let c0 = cross(f1, f2);
    let c1 = cross(f2, f0);
    let c2 = cross(f0, f1);
    let rn = vec3<f32>(normInF32[dst], normInF32[dst + 1u], normInF32[dst + 2u]);
    let dn = c0 * rn.x + c1 * rn.y + c2 * rn.z;
    let lenN = length(dn);
    let unitN = select(rn, dn / lenN, lenN > 1e-12);
    outNorm[dst] = unitN.x;
    outNorm[dst + 1u] = unitN.y;
    outNorm[dst + 2u] = unitN.z;
  }
}
`,dr=`// GPU area-weighted smooth vertex normal recomputation for deformed barycentric-skinned visual meshes.
// Supports both indexed and non-indexed Three.js BufferGeometries.
// Storage buffers: 3 (<= 8 WebGPU baseline limit).

struct SkinNormParams {
  numVerts: u32,
  numTris: u32,
  isIndexed: u32,
  _pad: u32,
}

@group(0) @binding(0) var<uniform> params: SkinNormParams;
@group(0) @binding(1) var<storage, read> visPos: array<f32>;                // 3 * numVerts
@group(0) @binding(2) var<storage, read> visIndices: array<u32>;            // 3 * numTris (when isIndexed != 0)
@group(0) @binding(3) var<storage, read_write> outNormU32: array<atomic<u32>>; // 3 * numVerts

fn atomic_add_f32(slot: u32, delta: f32) {
  if (delta == 0.0) { return; }
  var oldBits = atomicLoad(&outNormU32[slot]);
  loop {
    let nextBits = bitcast<u32>(bitcast<f32>(oldBits) + delta);
    let res = atomicCompareExchangeWeak(&outNormU32[slot], oldBits, nextBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

@compute @workgroup_size(64)
fn skin_norm_zero(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts) { return; }
  let base = i * 3u;
  atomicStore(&outNormU32[base], 0u);
  atomicStore(&outNormU32[base + 1u], 0u);
  atomicStore(&outNormU32[base + 2u], 0u);
}

@compute @workgroup_size(64)
fn skin_norm_accum(@builtin(global_invocation_id) gid: vec3<u32>) {
  let f = gid.x;
  if (f >= params.numTris) { return; }
  let base = f * 3u;
  var i0 = base;
  var i1 = base + 1u;
  var i2 = base + 2u;
  if (params.isIndexed != 0u) {
    i0 = visIndices[base];
    i1 = visIndices[base + 1u];
    i2 = visIndices[base + 2u];
  }
  let a = vec3<f32>(visPos[i0 * 3u], visPos[i0 * 3u + 1u], visPos[i0 * 3u + 2u]);
  let b = vec3<f32>(visPos[i1 * 3u], visPos[i1 * 3u + 1u], visPos[i1 * 3u + 2u]);
  let c = vec3<f32>(visPos[i2 * 3u], visPos[i2 * 3u + 1u], visPos[i2 * 3u + 2u]);
  let fnArea = cross(b - a, c - a);

  atomic_add_f32(i0 * 3u, fnArea.x);
  atomic_add_f32(i0 * 3u + 1u, fnArea.y);
  atomic_add_f32(i0 * 3u + 2u, fnArea.z);
  atomic_add_f32(i1 * 3u, fnArea.x);
  atomic_add_f32(i1 * 3u + 1u, fnArea.y);
  atomic_add_f32(i1 * 3u + 2u, fnArea.z);
  atomic_add_f32(i2 * 3u, fnArea.x);
  atomic_add_f32(i2 * 3u + 1u, fnArea.y);
  atomic_add_f32(i2 * 3u + 2u, fnArea.z);
}

@compute @workgroup_size(64)
fn skin_norm_normalize(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts) { return; }
  let base = i * 3u;
  let n = vec3<f32>(
    bitcast<f32>(atomicLoad(&outNormU32[base])),
    bitcast<f32>(atomicLoad(&outNormU32[base + 1u])),
    bitcast<f32>(atomicLoad(&outNormU32[base + 2u])),
  );
  let lenN = length(n);
  let unit = select(vec3<f32>(0.0, 1.0, 0.0), n / lenN, lenN > 1e-12);
  atomicStore(&outNormU32[base], bitcast<u32>(unit.x));
  atomicStore(&outNormU32[base + 1u], bitcast<u32>(unit.y));
  atomicStore(&outNormU32[base + 2u], bitcast<u32>(unit.z));
}
`,Ma=`// Batched GPU vertex state patches & whole-body impulse application.
// Allows live-state edits (impulses, targetless pin captures, explicit pins, unpins,
// density mass updates, and solverGroup flag updates) directly on GPU buffers in O(edited)
// without stale CPU mirrors or per-vertex queue.writeBuffer loops.
// Storage buffers: 5 (<= 8 WebGPU baseline limit).

struct PatchParams {
  count: u32,       // apply_vertex_patches: numOps; apply_range_*: vertCount
  start: u32,       // apply_range_*: global vertOffset
  arg2: u32,        // apply_range_impulse: skipPinned; apply_range_flags: clearMask
  arg3: u32,        // apply_range_flags: setMask
  dv: vec4<f32>,    // apply_range_impulse: velocity delta (xyz)
}

struct VertexPatchOp {
  op: u32,          // 0=SET_PIN_EXPLICIT, 1=SET_PIN_CAPTURE, 2=UNPIN, 3=ADD_IMPULSE_VERT, 4=SET_MASS, 5=SET_FLAGS
  vertIndex: u32,
  flagsVal: u32,
  _pad: u32,
  val: vec4<f32>,   // xyz = target or dv; w = mass
}

@group(0) @binding(0) var<uniform> params: PatchParams;
@group(0) @binding(1) var<storage, read> ops: array<VertexPatchOp>;
@group(0) @binding(2) var<storage, read_write> posMass: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> velCurr: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read_write> candPin: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read_write> pinTargets: array<vec4<f32>>;

@compute @workgroup_size(64)
fn apply_vertex_patches(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= params.count) { return; }

  let p = ops[idx];
  let v = p.vertIndex;

  if (p.op == 0u) {
    // SET_PIN_EXPLICIT
    pinTargets[v] = vec4<f32>(p.val.xyz, 0.0);
    let flags = bitcast<u32>(candPin[v].w) | 1u;
    candPin[v].w = bitcast<f32>(flags);
  } else if (p.op == 1u) {
    // SET_PIN_CAPTURE: capture live GPU position as pin target
    pinTargets[v] = vec4<f32>(posMass[v].xyz, 0.0);
    let flags = bitcast<u32>(candPin[v].w) | 1u;
    candPin[v].w = bitcast<f32>(flags);
  } else if (p.op == 2u) {
    // UNPIN
    let flags = bitcast<u32>(candPin[v].w) & (~1u);
    candPin[v].w = bitcast<f32>(flags);
  } else if (p.op == 3u) {
    // ADD_IMPULSE_VERT
    let cur = velCurr[v].xyz;
    velCurr[v] = vec4<f32>(cur + p.val.xyz, 0.0);
  } else if (p.op == 4u) {
    // SET_MASS: update mass while keeping live xyz untouched
    posMass[v].w = p.val.w;
  } else if (p.op == 5u) {
    // SET_FLAGS: update solverGroup/surf/pin flags while keeping live xyz untouched
    candPin[v].w = bitcast<f32>(p.flagsVal);
  }
}

@compute @workgroup_size(64)
fn apply_range_impulse(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.count) { return; }

  let v = params.start + i;
  if (params.arg2 != 0u) {
    let flags = bitcast<u32>(candPin[v].w);
    if ((flags & 1u) != 0u) { return; }
  }
  let cur = velCurr[v].xyz;
  velCurr[v] = vec4<f32>(cur + params.dv.xyz, 0.0);
}

@compute @workgroup_size(64)
fn apply_range_flags(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.count) { return; }

  let v = params.start + i;
  let flags = (bitcast<u32>(candPin[v].w) & (~params.arg2)) | params.arg3;
  candPin[v].w = bitcast<f32>(flags);
}
`,el=`// GPU per-body AABB reduction (1 workgroup of 128 threads per body).
// Computes tight world AABB covering posMass (plus posMass + velCurr * dt and driven pinTargets
// for active bodies) and packs live body state flags + collisionFilter into bodyAabbs[b*2+0..1].w.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).

struct BroadphaseParams {
  numBodies: u32,
  numVerts: u32,
  numColliders: u32,
  bodyMetaBase: u32,
  dt: f32,
  aabbPad: f32,
  sleepingEnabled: u32,
  _pad0: u32,
}

const META_DISABLED: u32 = 1u;
const META_INACTIVE: u32 = 2u;
const META_ALLOW_SELF: u32 = 4u;

@group(0) @binding(0) var<uniform> params: BroadphaseParams;
@group(0) @binding(1) var<storage, read> bodyRanges: array<vec4<u32>>; // x=vOff, y=vCnt, z=id, w=collisionFilter
@group(0) @binding(2) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> velCurr: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read_write> bodyAabbs: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> refreshFlag: array<u32>; // [1]=anyNeedsHash reset each substep
@group(0) @binding(7) var<storage, read> pinTargets: array<vec4<f32>>;

var<workgroup> smMin: array<vec3<f32>, 128>;
var<workgroup> smMax: array<vec3<f32>, 128>;

@compute @workgroup_size(128)
fn reduce_body_aabbs(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let b = wgId.x;
  if (b >= params.numBodies) { return; }
  let lane = lid.x;
  let range = bodyRanges[b];
  let vOff = range.x;
  let vCnt = range.y;

  var lo = vec3<f32>(1e30);
  var hi = vec3<f32>(-1e30);

  if (vCnt > 0u) {
    let flags0 = bitcast<u32>(candPin[vOff].w);
    let isDisabled = (flags0 & 0x20000000u) != 0u;
    let isInactive = (flags0 & 0x8000u) != 0u;
    if (!isDisabled) {
      let dt = params.dt;
      for (var i = lane; i < vCnt; i = i + 128u) {
        let gv = vOff + i;
        let p = posMass[gv].xyz;
        if (p.x == p.x && p.y == p.y && p.z == p.z && abs(p.x) < 1e30 && abs(p.y) < 1e30 && abs(p.z) < 1e30) {
          lo = min(lo, p);
          hi = max(hi, p);
          if (!isInactive) {
            let vFlags = bitcast<u32>(candPin[gv].w);
            let pNext = select(p + velCurr[gv].xyz * dt, pinTargets[gv].xyz, (vFlags & 1u) != 0u);
            if (pNext.x == pNext.x && pNext.y == pNext.y && pNext.z == pNext.z &&
                abs(pNext.x) < 1e30 && abs(pNext.y) < 1e30 && abs(pNext.z) < 1e30) {
              lo = min(lo, pNext);
              hi = max(hi, pNext);
            }
          }
        }
      }
    }
  }

  smMin[lane] = lo;
  smMax[lane] = hi;
  workgroupBarrier();

  for (var s = 64u; s > 0u; s = s >> 1u) {
    if (lane < s) {
      smMin[lane] = min(smMin[lane], smMin[lane + s]);
      smMax[lane] = max(smMax[lane], smMax[lane + s]);
    }
    workgroupBarrier();
  }

  if (lane == 0u) {
    var bMeta = 0u;
    if (vCnt > 0u) {
      let f0 = bitcast<u32>(candPin[vOff].w);
      if ((f0 & 0x20000000u) != 0u) { bMeta = bMeta | META_DISABLED; }
      if ((f0 & 0x8000u) != 0u) { bMeta = bMeta | META_INACTIVE; }
      if ((f0 & 0x40000000u) != 0u) { bMeta = bMeta | META_ALLOW_SELF; }
      let grp = (f0 >> 1u) & 0x3fffu;
      bMeta = bMeta | (grp << 4u);
    } else {
      bMeta = META_DISABLED | META_INACTIVE;
    }
    let valid = (vCnt > 0u) && ((bMeta & META_DISABLED) == 0u);
    let outLo = select(vec3<f32>(0.0), smMin[0], valid);
    let outHi = select(vec3<f32>(0.0), smMax[0], valid);
    bodyAabbs[b * 2u + 0u] = vec4<f32>(outLo, bitcast<f32>(bMeta));
    bodyAabbs[b * 2u + 1u] = vec4<f32>(outHi, bitcast<f32>(range.w));
    if (b == 0u) {
      refreshFlag[1u] = 0u;
    }
  }
}
`,tl=`// GPU per-body swept analytic collider culling, inter-body mask-aware AABB broadphase
// (spatial-hash participation & sleep auto-wake), and hash-refresh transition flagging.
// Storage buffers: 6 (<= 8 WebGPU baseline limit).

struct BroadphaseParams {
  numBodies: u32,
  numVerts: u32,
  numColliders: u32,
  bodyMetaBase: u32,  // offset in hashOffsets where per-body [filter, needsHash] tail starts
  dt: f32,
  aabbPad: f32,
  sleepingEnabled: u32,
  _pad0: u32,
}

struct AnalyticCollider {
  // info: x=type (0=plane,1=sphere,2=capsule,3=box,4=cylinder), y=enabled, z=friction, w=radius
  // p0.w: bitcast<f32>(collisionFilter) where low16=group, high16=mask
  info: vec4<f32>,
  p0: vec4<f32>,
  p1: vec4<f32>,
  prevP0: vec4<f32>,
  prevP1: vec4<f32>,
  quat: vec4<f32>,
  prevQuat: vec4<f32>,
}

const CULL_STRIDE: u32 = 128u;
const CULL_MAX_COLS: u32 = 126u;
const CULL_OVERFLOW: u32 = 0xffffffffu;

const META_DISABLED: u32 = 1u;
const META_INACTIVE: u32 = 2u;
const META_ALLOW_SELF: u32 = 4u;

@group(0) @binding(0) var<uniform> params: BroadphaseParams;
@group(0) @binding(1) var<storage, read> bodyAabbs: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> colliders: array<AnalyticCollider>;
@group(0) @binding(3) var<storage, read_write> bodyCull: array<u32>;
@group(0) @binding(4) var<storage, read_write> hashOffsets: array<u32>;
@group(0) @binding(5) var<storage, read_write> refreshFlag: array<atomic<u32>>;
@group(0) @binding(6) var<storage, read_write> wakeSticky: array<u32>;

fn quat_rotate(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn filters_match(fA: u32, fB: u32) -> bool {
  let gA = fA & 0xffffu;
  let mA = fA >> 16u;
  let gB = fB & 0xffffu;
  let mB = fB >> 16u;
  return ((gA & mB) != 0u) && ((gB & mA) != 0u);
}

fn collider_swept_aabb_overlaps(col: AnalyticCollider, bLo: vec3<f32>, bHi: vec3<f32>) -> bool {
  let ctype = u32(col.info.x + 0.5);
  if (ctype == 0u) {
    return true;
  }
  var cLo = vec3<f32>(0.0);
  var cHi = vec3<f32>(0.0);
  if (ctype == 1u) {
    let r = vec3<f32>(col.info.w);
    cLo = min(col.p0.xyz, col.prevP0.xyz) - r;
    cHi = max(col.p0.xyz, col.prevP0.xyz) + r;
  } else if (ctype == 2u) {
    let r = vec3<f32>(col.info.w);
    cLo = min(min(col.p0.xyz, col.p1.xyz), min(col.prevP0.xyz, col.prevP1.xyz)) - r;
    cHi = max(max(col.p0.xyz, col.p1.xyz), max(col.prevP0.xyz, col.prevP1.xyz)) + r;
  } else if (ctype == 4u) {
    let r = col.info.w;
    let hh = col.p1.x;
    let aCur = quat_rotate(col.quat, vec3<f32>(0.0, 1.0, 0.0));
    let hCur = abs(aCur) * hh + r * sqrt(max(vec3<f32>(1.0) - aCur * aCur, vec3<f32>(0.0)));
    let aPrev = quat_rotate(col.prevQuat, vec3<f32>(0.0, 1.0, 0.0));
    let hPrev = abs(aPrev) * hh + r * sqrt(max(vec3<f32>(1.0) - aPrev * aPrev, vec3<f32>(0.0)));
    cLo = min(col.p0.xyz - hCur, col.prevP0.xyz - hPrev);
    cHi = max(col.p0.xyz + hCur, col.prevP0.xyz + hPrev);
  } else {
    let h = col.p1.xyz;
    let exC = abs(quat_rotate(col.quat, vec3<f32>(h.x, 0.0, 0.0)));
    let eyC = abs(quat_rotate(col.quat, vec3<f32>(0.0, h.y, 0.0)));
    let ezC = abs(quat_rotate(col.quat, vec3<f32>(0.0, 0.0, h.z)));
    let hCur = exC + eyC + ezC;
    let exP = abs(quat_rotate(col.prevQuat, vec3<f32>(h.x, 0.0, 0.0)));
    let eyP = abs(quat_rotate(col.prevQuat, vec3<f32>(0.0, h.y, 0.0)));
    let ezP = abs(quat_rotate(col.prevQuat, vec3<f32>(0.0, 0.0, h.z)));
    let hPrev = exP + eyP + ezP;
    cLo = min(col.p0.xyz - hCur, col.prevP0.xyz - hPrev);
    cHi = max(col.p0.xyz + hCur, col.prevP0.xyz + hPrev);
  }
  return cHi.x >= bLo.x && cLo.x <= bHi.x &&
         cHi.y >= bLo.y && cLo.y <= bHi.y &&
         cHi.z >= bLo.z && cLo.z <= bHi.z;
}

@compute @workgroup_size(64)
fn cull_body_broadphase(@builtin(global_invocation_id) gid: vec3<u32>) {
  let b = gid.x;
  if (b >= params.numBodies) { return; }

  let a0 = bodyAabbs[b * 2u + 0u];
  let a1 = bodyAabbs[b * 2u + 1u];
  let bMeta = bitcast<u32>(a0.w);
  let bFilter = bitcast<u32>(a1.w);
  let cullBase = b * CULL_STRIDE;
  let metaIdx = params.bodyMetaBase + b * 2u;

  bodyCull[cullBase + 1u] = bFilter;
  hashOffsets[metaIdx + 0u] = bFilter;

  if ((bMeta & META_DISABLED) != 0u) {
    bodyCull[cullBase + 0u] = 0u;
    hashOffsets[metaIdx + 1u] = 0u;
    return;
  }

  let pad = vec3<f32>(params.aabbPad);
  let bLo = a0.xyz - pad;
  let bHi = a1.xyz + pad;
  let isInactive = (bMeta & META_INACTIVE) != 0u;

  // 1. Inter-body AABB overlap check (mask-aware) for spatial-hash skipping & sleep auto-wake
  var overlapsOther = false;
  var overlapsInactive = false;
  var shouldWake = isInactive && params.sleepingEnabled != 0u && wakeSticky[b] != 0u;
  let nB = params.numBodies;
  for (var o = 0u; o < nB; o = o + 1u) {
    if (o == b) { continue; }
    let o0 = bodyAabbs[o * 2u + 0u];
    let oMeta = bitcast<u32>(o0.w);
    if ((oMeta & META_DISABLED) != 0u) { continue; }
    let o1 = bodyAabbs[o * 2u + 1u];
    let oFilter = bitcast<u32>(o1.w);
    if (!filters_match(bFilter, oFilter)) { continue; }

    if (o1.x >= bLo.x && o0.x <= bHi.x &&
        o1.y >= bLo.y && o0.y <= bHi.y &&
        o1.z >= bLo.z && o0.z <= bHi.z) {
      overlapsOther = true;
      if ((oMeta & META_INACTIVE) == 0u) {
        if (isInactive && params.sleepingEnabled != 0u) {
          shouldWake = true;
        }
      } else {
        overlapsInactive = true;
      }
    }
  }

  // Also check if a moving kinematic analytic collider swept into a sleeping body
  let nCol = params.numColliders;
  if (isInactive && !shouldWake && params.sleepingEnabled != 0u) {
    for (var cIdx = 0u; cIdx < nCol; cIdx = cIdx + 1u) {
      let col = colliders[cIdx];
      if (col.info.y < 0.5) { continue; }
      let cFilter = bitcast<u32>(col.p0.w);
      if (!filters_match(bFilter, cFilter)) { continue; }
      let moved = any(col.p0.xyz != col.prevP0.xyz) || any(col.p1.xyz != col.prevP1.xyz) || any(col.quat != col.prevQuat);
      if (!moved) { continue; }
      let ctype = u32(col.info.x + 0.5);
      if (ctype == 0u) {
        let n = col.p0.xyz;
        let nearPt = select(bHi, bLo, n >= vec3<f32>(0.0));
        if (dot(nearPt, n) <= max(col.p1.x, col.prevP1.x)) {
          shouldWake = true;
          break;
        }
      } else if (collider_swept_aabb_overlaps(col, bLo, bHi)) {
        shouldWake = true;
        break;
      }
    }
  }

  // Multi-tier sleeping stack safety (A active -> B sleeping -> C sleeping):
  // If \`b\` stays asleep this substep but overlaps an inactive neighbor \`o\` that is waking up right now
  // (because \`o\` overlaps an active body \`a\`), keep \`b\` in the spatial hash on this substep so \`o\`
  // never misses VT/EE contact or DAT against \`b\` while undisturbed sleeping piles stay excluded.
  var neighborWaking = false;
  if (isInactive && !shouldWake && overlapsInactive && params.sleepingEnabled != 0u) {
    for (var o = 0u; o < nB; o = o + 1u) {
      if (o == b) { continue; }
      let o0 = bodyAabbs[o * 2u + 0u];
      let oMeta = bitcast<u32>(o0.w);
      if ((oMeta & META_DISABLED) != 0u || (oMeta & META_INACTIVE) == 0u) { continue; }
      let o1 = bodyAabbs[o * 2u + 1u];
      let oFilter = bitcast<u32>(o1.w);
      if (!filters_match(bFilter, oFilter)) { continue; }
      if (!(o1.x >= bLo.x && o0.x <= bHi.x && o1.y >= bLo.y && o0.y <= bHi.y && o1.z >= bLo.z && o0.z <= bHi.z)) {
        continue;
      }
      let oLo = o0.xyz - pad;
      let oHi = o1.xyz + pad;
      for (var a = 0u; a < nB; a = a + 1u) {
        if (a == o || a == b) { continue; }
        let a0v = bodyAabbs[a * 2u + 0u];
        let aMeta = bitcast<u32>(a0v.w);
        if ((aMeta & (META_DISABLED | META_INACTIVE)) != 0u) { continue; }
        let a1v = bodyAabbs[a * 2u + 1u];
        if (!filters_match(oFilter, bitcast<u32>(a1v.w))) { continue; }
        if (a1v.x >= oLo.x && a0v.x <= oHi.x && a1v.y >= oLo.y && a0v.y <= oHi.y && a1v.z >= oLo.z && a0v.z <= oHi.z) {
          neighborWaking = true;
          break;
        }
      }
      if (neighborWaking) { break; }
    }
  }

  let allowSelf = (bMeta & META_ALLOW_SELF) != 0u;
  let activeNow = (!isInactive) || shouldWake;
  let needsHash = (activeNow && (allowSelf || overlapsOther)) || neighborWaking;
  let newNeedsU32 = select(0u, 1u, needsHash);
  let prevNeedsU32 = hashOffsets[metaIdx + 1u];
  hashOffsets[metaIdx + 1u] = newNeedsU32;
  if (needsHash) {
    atomicMax(&refreshFlag[1u], 1u);
  }

  if (shouldWake) {
    wakeSticky[b] = 1u;
    atomicMax(&refreshFlag[0u], 1u);
  } else if (newNeedsU32 != 0u && prevNeedsU32 == 0u) {
    atomicMax(&refreshFlag[0u], 1u);
  }

  // 2. Analytic collider AABB + mask culling (skip work for still-sleeping bodies)
  if (!activeNow) {
    bodyCull[cullBase + 0u] = 0u;
    return;
  }

  var count = 0u;
  for (var cIdx = 0u; cIdx < nCol; cIdx = cIdx + 1u) {
    let col = colliders[cIdx];
    if (col.info.y < 0.5) { continue; }
    let cFilter = bitcast<u32>(col.p0.w);
    if (!filters_match(bFilter, cFilter)) { continue; }
    if (!collider_swept_aabb_overlaps(col, bLo, bHi)) { continue; }
    if (count < CULL_MAX_COLS) {
      bodyCull[cullBase + 2u + count] = cIdx;
      count = count + 1u;
    } else {
      count = CULL_OVERFLOW;
      atomicAdd(&refreshFlag[2u], 1u);
      break;
    }
  }
  bodyCull[cullBase + 0u] = count;
}
`,nl=`// Clears FLAG_INACTIVE (0x8000u) on vertices belonging to any body auto-woken
// by cull_body_broadphase (or by wake_overlapping_body when a supporting body is
// disabled or reset) so sleepers react immediately without floating in mid-air.
// Storage buffers: <= 2 (<= 8 WebGPU baseline limit).

struct BroadphaseParams {
  numBodies: u32,
  numVerts: u32,
  numColliders: u32,
  bodyMetaBase: u32,
  dt: f32,
  aabbPad: f32,
  sleepingEnabled: u32,
  targetBodyIdx: u32, // used by wake_overlapping_body
}

const META_DISABLED: u32 = 1u;
const META_INACTIVE: u32 = 2u;

@group(0) @binding(0) var<uniform> params: BroadphaseParams;
@group(0) @binding(1) var<storage, read> wakeSticky: array<u32>;
@group(0) @binding(2) var<storage, read_write> candPin: array<vec4<f32>>;

@compute @workgroup_size(64)
fn apply_broadphase_wake(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts) { return; }
  let cur = candPin[i];
  let flags = bitcast<u32>(cur.w);
  // Skip padding/disabled vertices or already-active vertices
  if ((flags & 0x20000000u) != 0u || (flags & 0x8000u) == 0u) { return; }
  let bIdx = (flags >> 16u) & 0x0fffu;
  if (wakeSticky[bIdx] != 0u) {
    let newFlags = flags & (~0x8000u);
    candPin[i] = vec4<f32>(cur.xyz, bitcast<f32>(newFlags));
  }
}
`,rl=`// Marks any sleeping body whose AABB overlaps a target body's previous AABB
// (when that supporting body is disabled or reset/teleported) so stacked sleepers
// never remain frozen in mid-air while distant sleepers stay asleep.
// Storage buffers: 2 (<= 8 WebGPU baseline limit).

struct BroadphaseParams {
  numBodies: u32,
  numVerts: u32,
  numColliders: u32,
  bodyMetaBase: u32,
  dt: f32,
  aabbPad: f32,
  sleepingEnabled: u32,
  targetBodyIdx: u32,
}

const META_DISABLED: u32 = 1u;
const META_INACTIVE: u32 = 2u;

@group(0) @binding(0) var<uniform> params: BroadphaseParams;
@group(0) @binding(1) var<storage, read> bodyAabbs: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> wakeSticky: array<u32>;

fn filters_match(fA: u32, fB: u32) -> bool {
  return (((fA & 0xffffu) & (fB >> 16u)) != 0u) && (((fB & 0xffffu) & (fA >> 16u)) != 0u);
}

@compute @workgroup_size(64)
fn wake_overlapping_body(@builtin(global_invocation_id) gid: vec3<u32>) {
  let b = gid.x;
  let t = params.targetBodyIdx;
  if (b >= params.numBodies || t >= params.numBodies || b == t) { return; }

  let t0 = bodyAabbs[t * 2u + 0u];
  let t1 = bodyAabbs[t * 2u + 1u];
  let tMeta = bitcast<u32>(t0.w);
  if ((tMeta & META_DISABLED) != 0u) { return; }

  let b0 = bodyAabbs[b * 2u + 0u];
  let bMeta = bitcast<u32>(b0.w);
  // Skip disabled bodies; mark any overlapping enabled body (including newly-slept ones)
  if ((bMeta & META_DISABLED) != 0u) { return; }

  let b1 = bodyAabbs[b * 2u + 1u];
  let tFilter = bitcast<u32>(t1.w);
  let bFilter = bitcast<u32>(b1.w);
  if (!filters_match(bFilter, tFilter)) { return; }

  let pad = vec3<f32>(max(params.aabbPad, 0.03));
  let tLo = t0.xyz - pad;
  let tHi = t1.xyz + pad;
  if (b1.x >= tLo.x && b0.x <= tHi.x &&
      b1.y >= tLo.y && b0.y <= tHi.y &&
      b1.z >= tLo.z && b0.z <= tHi.z) {
    wakeSticky[b] = 1u;
  }
}
`,Yn=`// Per-substep broadphase pair builder for surface-triangle analytic collider contact & DAT.
// Runs ONCE per substep after \`predict_step\` to emit only overlapping \`(faceIdx, colliderIdx)\`
// pairs into \`surfColPairs\`, eliminating repeated O(F * C) collider scans across all
// \`energyAnalyticSurface\` and \`datAnalyticSurface\` passes inside the substep.
// If \`surfColPairs\` reaches capacity, sets \`overflowMode = 1u\` so downstream passes fall back
// losslessly to per-face \`bodyCull\` scanning (zero dropped contacts).
// Storage buffers: 7 (<= 8 WebGPU baseline limit).

struct SurfCullParams {
  numSurfFaces: u32,
  numColliders: u32,
  pairCapacity: u32,
  bodyContactRadius: f32,
}

struct AnalyticCollider {
  info: vec4<f32>,
  p0: vec4<f32>,
  p1: vec4<f32>,
  prevP0: vec4<f32>,
  prevP1: vec4<f32>,
  quat: vec4<f32>,
  prevQuat: vec4<f32>,
}

@group(0) @binding(0) var<uniform> params: SurfCullParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> proposed: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> surfFaces: array<vec4<u32>>;
@group(0) @binding(4) var<storage, read> colliders: array<AnalyticCollider>;
@group(0) @binding(5) var<storage, read> bodyCull: array<u32>;
// Header layout (u32 indices):
//   [0] = atomic pairCount, [1] = atomic overflowCount,
//   [2] = finalized activeCount (pairs or faces), [3] = overflowMode (0 = pairs, 1 = face fallback),
//   [8 + 2*k] = faceIdx, [8 + 2*k + 1] = colliderIdx.
@group(0) @binding(6) var<storage, read_write> surfColPairs: array<atomic<u32>>;
// Indirect dispatch args (6 u32s = 24 B):
//   [0..2] = unconditional (wgX, 1, 1)
//   [3..5] = refresh-gated (wgX or 0, 1, 1)
@group(0) @binding(7) var<storage, read_write> surfColIndirect: array<u32>;
// Bound to \`indirectArgs\`: entry [12] is \`refreshVertWg\` (> 0 iff the previous DAT commit
// triggered a conditional spatial-hash refresh in \`prepare_refresh_indirect\`).
@group(0) @binding(8) var<storage, read> indirectArgs: array<u32>;

const CULL_STRIDE: u32 = 128u;
const CULL_OVERFLOW: u32 = 0xffffffffu;
const PAIR_HEADER_U32: u32 = 8u;

fn filters_match(fA: u32, fB: u32) -> bool {
  return (((fA & 0xffffu) & (fB >> 16u)) != 0u) && (((fB & 0xffffu) & (fA >> 16u)) != 0u);
}

fn quat_rotate(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn collider_swept_aabb_overlaps(col: AnalyticCollider, ctype: u32, triLo: vec3<f32>, triHi: vec3<f32>) -> bool {
  var cLo = vec3<f32>(0.0);
  var cHi = vec3<f32>(0.0);
  if (ctype == 1u) {
    let rad = vec3<f32>(col.info.w);
    cLo = min(col.p0.xyz, col.prevP0.xyz) - rad;
    cHi = max(col.p0.xyz, col.prevP0.xyz) + rad;
  } else if (ctype == 2u) {
    let rad = vec3<f32>(col.info.w);
    cLo = min(min(col.p0.xyz, col.p1.xyz), min(col.prevP0.xyz, col.prevP1.xyz)) - rad;
    cHi = max(max(col.p0.xyz, col.p1.xyz), max(col.prevP0.xyz, col.prevP1.xyz)) + rad;
  } else if (ctype == 4u) {
    let rad = col.info.w;
    let hh = col.p1.x;
    let aCur = quat_rotate(col.quat, vec3<f32>(0.0, 1.0, 0.0));
    let hCur = abs(aCur) * hh + rad * sqrt(max(vec3<f32>(1.0) - aCur * aCur, vec3<f32>(0.0)));
    let aPrev = quat_rotate(col.prevQuat, vec3<f32>(0.0, 1.0, 0.0));
    let hPrev = abs(aPrev) * hh + rad * sqrt(max(vec3<f32>(1.0) - aPrev * aPrev, vec3<f32>(0.0)));
    cLo = min(col.p0.xyz - hCur, col.prevP0.xyz - hPrev);
    cHi = max(col.p0.xyz + hCur, col.prevP0.xyz + hPrev);
  } else {
    let h = col.p1.xyz;
    let hCur = abs(quat_rotate(col.quat, vec3<f32>(h.x, 0.0, 0.0)))
             + abs(quat_rotate(col.quat, vec3<f32>(0.0, h.y, 0.0)))
             + abs(quat_rotate(col.quat, vec3<f32>(0.0, 0.0, h.z)));
    let hPrev = abs(quat_rotate(col.prevQuat, vec3<f32>(h.x, 0.0, 0.0)))
              + abs(quat_rotate(col.prevQuat, vec3<f32>(0.0, h.y, 0.0)))
              + abs(quat_rotate(col.prevQuat, vec3<f32>(0.0, 0.0, h.z)));
    cLo = min(col.p0.xyz - hCur, col.prevP0.xyz - hPrev);
    cHi = max(col.p0.xyz + hCur, col.prevP0.xyz + hPrev);
  }
  return cHi.x >= triLo.x && cLo.x <= triHi.x &&
         cHi.y >= triLo.y && cLo.y <= triHi.y &&
         cHi.z >= triLo.z && cLo.z <= triHi.z;
}

@compute @workgroup_size(1)
fn analytic_surface_cull_reset() {
  atomicStore(&surfColPairs[0u], 0u);
  atomicStore(&surfColPairs[1u], 0u);
  atomicStore(&surfColPairs[2u], 0u);
  atomicStore(&surfColPairs[3u], 0u);
}

@compute @workgroup_size(64)
fn analytic_surface_cull(@builtin(global_invocation_id) gid: vec3<u32>) {
  let f = gid.x;
  if (f >= params.numSurfFaces || params.numColliders == 0u) { return; }

  let tri = surfFaces[f];
  let t0 = tri.x;
  let t1 = tri.y;
  let t2 = tri.z;

  let c0 = candPin[t0];
  let flags0 = bitcast<u32>(c0.w);
  // Skip disabled (0x8000) or sleeping/inactive (0x20000000) bodies
  if ((flags0 & 0x20008000u) != 0u) { return; }

  let bIdx = (flags0 >> 16u) & 0x0fffu;
  let cullBase = bIdx * CULL_STRIDE;
  let cullCount = bodyCull[cullBase];
  if (cullCount == 0u) { return; }

  let p0 = c0.xyz;
  let p1 = candPin[t1].xyz;
  let p2 = candPin[t2].xyz;
  let e0 = proposed[t0].xyz;
  let e1 = proposed[t1].xyz;
  let e2 = proposed[t2].xyz;

  let maxDisp = max(length(e0 - p0), max(length(e1 - p1), length(e2 - p2)));
  if (!(maxDisp < 1e6)) { return; }
  // Conservative slack covering predict + all solver iterations inside this substep
  let pad = max(params.bodyContactRadius * 2.5, 0.03) + maxDisp * 1.5;
  let triLo = min(min(p0, min(p1, p2)), min(e0, min(e1, e2))) - vec3<f32>(pad);
  let triHi = max(max(p0, max(p1, p2)), max(e0, max(e1, e2))) + vec3<f32>(pad);
  let triCenter = (p0 + p1 + p2) * (1.0 / 3.0);
  let triRad = max(length(p0 - triCenter), max(length(p1 - triCenter), length(p2 - triCenter)));

  let isOverflow = cullCount == CULL_OVERFLOW;
  let bFilter = select(0xffffffffu, bodyCull[cullBase + 1u], isOverflow);
  let loopCount = select(cullCount, params.numColliders, isOverflow);

  for (var kIdx = 0u; kIdx < loopCount; kIdx = kIdx + 1u) {
    let cIdx = select(bodyCull[cullBase + 2u + kIdx], kIdx, isOverflow);
    let col = colliders[cIdx];
    if (isOverflow && (col.info.y < 0.5 || !filters_match(bFilter, bitcast<u32>(col.p0.w)))) { continue; }
    let ctype = u32(col.info.x + 0.5);
    if (ctype == 0u) { continue; }
    if (!collider_swept_aabb_overlaps(col, ctype, triLo, triHi)) { continue; }

    // Additional conservative bounding-sphere check for capsules & spheres
    if (ctype == 2u) {
      let colMove = max(length(col.p0.xyz - col.prevP0.xyz), length(col.p1.xyz - col.prevP1.xyz));
      let cAb = col.p1.xyz - col.p0.xyz;
      let cAbSq = dot(cAb, cAb);
      let cT = select(0.0, clamp(dot(triCenter - col.p0.xyz, cAb) / cAbSq, 0.0, 1.0), cAbSq > 1e-12);
      let cDiff = triCenter - (col.p0.xyz + cT * cAb);
      let cMaxR = triRad + col.info.w + pad + maxDisp + colMove;
      if (dot(cDiff, cDiff) >= cMaxR * cMaxR) { continue; }
    } else if (ctype == 1u) {
      let colMove = length(col.p0.xyz - col.prevP0.xyz);
      let sDiff = triCenter - col.p0.xyz;
      let sMaxR = triRad + col.info.w + pad + maxDisp + colMove;
      if (dot(sDiff, sDiff) >= sMaxR * sMaxR) { continue; }
    }

    let slot = atomicAdd(&surfColPairs[0u], 1u);
    if (slot < params.pairCapacity) {
      let dst = PAIR_HEADER_U32 + slot * 2u;
      atomicStore(&surfColPairs[dst], f);
      atomicStore(&surfColPairs[dst + 1u], cIdx);
    } else {
      atomicAdd(&surfColPairs[1u], 1u);
    }
  }
}

@compute @workgroup_size(1)
fn analytic_surface_cull_finalize() {
  let cnt = atomicLoad(&surfColPairs[0u]);
  let ov = atomicLoad(&surfColPairs[1u]);
  if (ov == 0u) {
    atomicStore(&surfColPairs[2u], cnt);
    atomicStore(&surfColPairs[3u], 0u);
    surfColIndirect[0u] = (cnt + 63u) / 64u;
  } else {
    atomicStore(&surfColPairs[2u], params.numSurfFaces);
    atomicStore(&surfColPairs[3u], 1u);
    surfColIndirect[0u] = (params.numSurfFaces + 63u) / 64u;
  }
  surfColIndirect[1u] = 1u;
  surfColIndirect[2u] = 1u;
  surfColIndirect[3u] = 0u;
  surfColIndirect[4u] = 1u;
  surfColIndirect[5u] = 1u;
}

@compute @workgroup_size(1)
fn analytic_surface_cull_gate() {
  let doRun = indirectArgs[12u] != 0u;
  surfColIndirect[3u] = select(0u, surfColIndirect[0u], doRun);
  surfColIndirect[4u] = 1u;
  surfColIndirect[5u] = 1u;
}
`,Ki=`// Surface-triangle analytic SDF contact gradient & Coulomb friction for non-plane colliders.
// Prevents thin capsules, rods, pegs, boxes, cylinders, and small spheres from skewering
// through the interior of coarse cloth or tetrahedral surface triangles.
// Skips infinite planes (ctype == 0) because convexity guarantees the minimum is at a vertex.
// Storage buffers: 8 (<= 8 WebGPU baseline limit).

struct VertexGradParams {
  invDt2: f32,
  gravityX: f32,
  gravityY: f32,
  gravityZ: f32,
  bodyContactRadius: f32,
  bodyContactStiffness: f32,
  frictionSmooth: f32,
  numVerts: u32,
  numColliders: u32,
  numSurfFaces: u32,
  _pad1: u32,
  _pad2: u32,
}

struct AnalyticCollider {
  info: vec4<f32>,
  p0: vec4<f32>,
  p1: vec4<f32>,
  prevP0: vec4<f32>,
  prevP1: vec4<f32>,
  quat: vec4<f32>,
  prevQuat: vec4<f32>,
}

@group(0) @binding(0) var<uniform> vParams: VertexGradParams;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> surfFaces: array<vec4<u32>>;
@group(0) @binding(4) var<storage, read> vertProps: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> colliders: array<AnalyticCollider>;
@group(0) @binding(6) var<storage, read> bodyCull: array<u32>;
@group(0) @binding(7) var<storage, read> surfColPairs: array<u32>;
@group(0) @binding(8) var<storage, read_write> gradU32: array<atomic<u32>>;

const CULL_STRIDE: u32 = 128u;
const CULL_OVERFLOW: u32 = 0xffffffffu;
const PAIR_HEADER_U32: u32 = 8u;

fn eval_contact_load(pen: f32, r: f32, k: f32) -> f32 {
  let pen0 = 2.0 * r;
  if (pen <= pen0) {
    return k * (pen / r) * pen;
  }
  let cap = 2.0 * r;
  let u = min((pen - pen0) / cap, 20.0);
  return 4.0 * k * r + 4.0 * k * cap * tanh(u);
}

fn collider_aabb_overlaps_tri(col: AnalyticCollider, ctype: u32, triLo: vec3<f32>, triHi: vec3<f32>) -> bool {
  var cLo = vec3<f32>(0.0);
  var cHi = vec3<f32>(0.0);
  if (ctype == 1u) {
    let rad = vec3<f32>(col.info.w);
    cLo = col.p0.xyz - rad;
    cHi = col.p0.xyz + rad;
  } else if (ctype == 2u) {
    let rad = vec3<f32>(col.info.w);
    cLo = min(col.p0.xyz, col.p1.xyz) - rad;
    cHi = max(col.p0.xyz, col.p1.xyz) + rad;
  } else if (ctype == 4u) {
    let rad = col.info.w;
    let hh = col.p1.x;
    let ax = quat_rotate(col.quat, vec3<f32>(0.0, 1.0, 0.0));
    let ext = abs(ax) * hh + rad * sqrt(max(vec3<f32>(1.0) - ax * ax, vec3<f32>(0.0)));
    cLo = col.p0.xyz - ext;
    cHi = col.p0.xyz + ext;
  } else {
    let h = col.p1.xyz;
    let ext = abs(quat_rotate(col.quat, vec3<f32>(h.x, 0.0, 0.0)))
            + abs(quat_rotate(col.quat, vec3<f32>(0.0, h.y, 0.0)))
            + abs(quat_rotate(col.quat, vec3<f32>(0.0, 0.0, h.z)));
    cLo = col.p0.xyz - ext;
    cHi = col.p0.xyz + ext;
  }
  return cHi.x >= triLo.x && cLo.x <= triHi.x &&
         cHi.y >= triLo.y && cLo.y <= triHi.y &&
         cHi.z >= triLo.z && cLo.z <= triHi.z;
}

fn filters_match(fA: u32, fB: u32) -> bool {
  return (((fA & 0xffffu) & (fB >> 16u)) != 0u) && (((fB & 0xffffu) & (fA >> 16u)) != 0u);
}

fn quat_conj(q: vec4<f32>) -> vec4<f32> { return vec4<f32>(-q.xyz, q.w); }

fn quat_rotate(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn atomic_add_f32(slot: u32, delta: f32) {
  if (delta == 0.0) { return; }
  var oldBits = atomicLoad(&gradU32[slot]);
  loop {
    let nextBits = bitcast<u32>(bitcast<f32>(oldBits) + delta);
    let res = atomicCompareExchangeWeak(&gradU32[slot], oldBits, nextBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

fn atomic_add_vec3(vid: u32, g: vec3<f32>) {
  let base = vid * 4u;
  atomic_add_f32(base, g.x);
  atomic_add_f32(base + 1u, g.y);
  atomic_add_f32(base + 2u, g.z);
}

struct TriClosest {
  point: vec3<f32>,
  bary: vec3<f32>,
}

fn triangle_closest_point(a: vec3<f32>, b: vec3<f32>, c: vec3<f32>, p: vec3<f32>) -> TriClosest {
  let ab = b - a;
  let ac = c - a;
  let n = cross(ab, ac);
  let areaSq = dot(n, n);
  if (areaSq > 1e-14) {
    let v = dot(cross(p - a, ac), n) / areaSq;
    let w = dot(cross(ab, p - a), n) / areaSq;
    let u = 1.0 - v - w;
    if (u >= 0.0 && v >= 0.0 && w >= 0.0) {
      return TriClosest(a + v * ab + w * ac, vec3<f32>(u, v, w));
    }
  }
  var bestPt = a;
  var bestBary = vec3<f32>(1.0, 0.0, 0.0);
  var bestD2 = dot(p - a, p - a);
  {
    let l2 = dot(ab, ab);
    if (l2 > 1e-14) {
      let t = clamp(dot(p - a, ab) / l2, 0.0, 1.0);
      let pt = a + t * ab;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestD2) { bestD2 = d2; bestPt = pt; bestBary = vec3<f32>(1.0 - t, t, 0.0); }
    }
  }
  {
    let bc = c - b;
    let l2 = dot(bc, bc);
    if (l2 > 1e-14) {
      let t = clamp(dot(p - b, bc) / l2, 0.0, 1.0);
      let pt = b + t * bc;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestD2) { bestD2 = d2; bestPt = pt; bestBary = vec3<f32>(0.0, 1.0 - t, t); }
    }
  }
  {
    let ca = a - c;
    let l2 = dot(ca, ca);
    if (l2 > 1e-14) {
      let t = clamp(dot(p - c, ca) / l2, 0.0, 1.0);
      let pt = c + t * ca;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestD2) { bestD2 = d2; bestPt = pt; bestBary = vec3<f32>(t, 0.0, 1.0 - t); }
    }
  }
  return TriClosest(bestPt, bestBary);
}

fn seg_seg_params(p1: vec3<f32>, q1: vec3<f32>, p2: vec3<f32>, q2: vec3<f32>) -> vec2<f32> {
  let d1 = q1 - p1;
  let d2 = q2 - p2;
  let r = p1 - p2;
  let a = dot(d1, d1);
  let e = dot(d2, d2);
  let f = dot(d2, r);
  var s = 0.0;
  var t = 0.0;
  if (a <= 1e-12 && e <= 1e-12) {
    return vec2<f32>(0.0, 0.0);
  }
  if (a <= 1e-12) {
    t = clamp(f / e, 0.0, 1.0);
  } else {
    let c = dot(d1, r);
    if (e <= 1e-12) {
      s = clamp(-c / a, 0.0, 1.0);
    } else {
      let b = dot(d1, d2);
      let n = cross(d1, d2);
      let denom = dot(n, n);
      if (denom > 1e-8 * a * e) {
        s = clamp(dot(n, cross(d2, r)) / denom, 0.0, 1.0);
        t = (b * s + f) / e;
        if (t < 0.0) {
          t = 0.0;
          s = clamp(-c / a, 0.0, 1.0);
        } else if (t > 1.0) {
          t = 1.0;
          s = clamp((b - c) / a, 0.0, 1.0);
        }
      } else {
        // Parallel / nearly-parallel segments: pick midpoint of overlapping interval for symmetric, deterministic contact
        let sLo = clamp(-c / a, 0.0, 1.0);
        let sHi = clamp((b - c) / a, 0.0, 1.0);
        s = 0.5 * (sLo + sHi);
        t = clamp((b * s + f) / e, 0.0, 1.0);
      }
    }
  }
  return vec2<f32>(s, t);
}

struct TriSegResult {
  bary: vec3<f32>,
  triPt: vec3<f32>,
  segPt: vec3<f32>,
  segT: f32,
  distSq: f32,
}

fn closest_tri_segment(
  a: vec3<f32>,
  b: vec3<f32>,
  c: vec3<f32>,
  s0: vec3<f32>,
  s1: vec3<f32>,
  maxDistSq: f32,
) -> TriSegResult {
  // Check direct interior intersection first (segment piercing triangle plane)
  let ab = b - a;
  let ac = c - a;
  let n = cross(ab, ac);
  let areaSq = dot(n, n);
  let sd = s1 - s0;
  if (areaSq > 1e-14) {
    let denom = dot(n, sd);
    if (abs(denom) > 1e-10) {
      let tHit = dot(n, a - s0) / denom;
      if (tHit >= 0.0 && tHit <= 1.0) {
        let hit = s0 + tHit * sd;
        let v = dot(cross(hit - a, ac), n) / areaSq;
        let w = dot(cross(ab, hit - a), n) / areaSq;
        let u = 1.0 - v - w;
        if (u >= 0.0 && v >= 0.0 && w >= 0.0) {
          return TriSegResult(vec3<f32>(u, v, w), hit, hit, tHit, 0.0);
        }
      }
    }
  }

  // Evaluate all 5 convex-boundary candidates in registers (zero stack-spilled arrays) and
  // blend near-ties smoothly so parallel bars across a triangle have a symmetric, C^1 contact.
  let c0 = triangle_closest_point(a, b, c, s0);
  let d0 = dot(c0.point - s0, c0.point - s0);

  let c1 = triangle_closest_point(a, b, c, s1);
  let d1 = dot(c1.point - s1, c1.point - s1);

  let st2 = seg_seg_params(a, b, s0, s1);
  let diff2 = (a + st2.x * ab) - (s0 + st2.y * sd);
  let d2 = dot(diff2, diff2);

  let st3 = seg_seg_params(b, c, s0, s1);
  let diff3 = (b + st3.x * (c - b)) - (s0 + st3.y * sd);
  let d3 = dot(diff3, diff3);

  let st4 = seg_seg_params(c, a, s0, s1);
  let diff4 = (c + st4.x * (a - c)) - (s0 + st4.y * sd);
  let d4 = dot(diff4, diff4);

  let minD2 = min(d0, min(d1, min(d2, min(d3, d4))));
  if (minD2 >= maxDistSq) {
    return TriSegResult(vec3<f32>(1.0, 0.0, 0.0), a, s0, 0.0, minD2);
  }

  let band = 1e-4 * max(minD2, 1e-4);
  let invBand = 1.0 / band;
  let w0 = max(0.0, 1.0 - (d0 - minD2) * invBand);
  let w1 = max(0.0, 1.0 - (d1 - minD2) * invBand);
  let w2 = max(0.0, 1.0 - (d2 - minD2) * invBand);
  let w3 = max(0.0, 1.0 - (d3 - minD2) * invBand);
  let w4 = max(0.0, 1.0 - (d4 - minD2) * invBand);

  let invW = 1.0 / max(w0 + w1 + w2 + w3 + w4, 1e-12);
  let outBary = (
    w0 * c0.bary
    + w1 * c1.bary
    + w2 * vec3<f32>(1.0 - st2.x, st2.x, 0.0)
    + w3 * vec3<f32>(0.0, 1.0 - st3.x, st3.x)
    + w4 * vec3<f32>(st4.x, 0.0, 1.0 - st4.x)
  ) * invW;
  let outT = (w1 + w2 * st2.y + w3 * st3.y + w4 * st4.y) * invW;
  let outTp = outBary.x * a + outBary.y * b + outBary.z * c;
  let outSp = s0 + outT * sd;
  return TriSegResult(outBary, outTp, outSp, outT, dot(outTp - outSp, outTp - outSp));
}

struct SdfSample {
  gap: f32,
  normal: vec3<f32>,
  disp: vec3<f32>,
}

fn eval_box_or_cyl_sdf(c: AnalyticCollider, p: vec3<f32>, ctype: u32) -> SdfSample {
  if (ctype == 4u) {
    let localP = quat_rotate(quat_conj(c.quat), p - c.p0.xyz);
    let r = c.info.w;
    let hh = c.p1.x;
    let rLen = length(localP.xz);
    let radDist = rLen - r;
    let yDist = abs(localP.y) - hh;
    let rDir = select(vec2<f32>(1.0, 0.0), localP.xz / rLen, rLen > 1e-7);
    let sy = select(1.0, -1.0, localP.y < 0.0);
    var gap = 0.0;
    var localN = vec3<f32>(0.0, 1.0, 0.0);
    var closestLocal = vec3<f32>(0.0);
    if (radDist > 0.0 || yDist > 0.0) {
      let outR = max(radDist, 0.0);
      let outY = max(yDist, 0.0);
      gap = length(vec2<f32>(outR, outY));
      let rawN = vec3<f32>(rDir.x * outR, sy * outY, rDir.y * outR);
      localN = select(vec3<f32>(0.0, sy, 0.0), rawN / gap, gap > 1e-7);
      let clR = min(rLen, r);
      closestLocal = vec3<f32>(rDir.x * clR, clamp(localP.y, -hh, hh), rDir.y * clR);
    } else if (radDist >= yDist) {
      gap = radDist;
      localN = vec3<f32>(rDir.x, 0.0, rDir.y);
      closestLocal = vec3<f32>(rDir.x * r, localP.y, rDir.y * r);
    } else {
      gap = yDist;
      localN = vec3<f32>(0.0, sy, 0.0);
      closestLocal = vec3<f32>(localP.x, sy * hh, localP.z);
    }
    let worldN = quat_rotate(c.quat, localN);
    let curW = c.p0.xyz + quat_rotate(c.quat, closestLocal);
    let prevW = c.prevP0.xyz + quat_rotate(c.prevQuat, closestLocal);
    return SdfSample(gap, worldN, curW - prevW);
  }
  // Box (ctype == 3u)
  let localP = quat_rotate(quat_conj(c.quat), p - c.p0.xyz);
  let h = c.p1.xyz;
  let q = abs(localP) - h;
  var gap = 0.0;
  var localN = vec3<f32>(0.0, 1.0, 0.0);
  var closestLocal = clamp(localP, -h, h);
  if (q.x > 0.0 || q.y > 0.0 || q.z > 0.0) {
    let outside = max(q, vec3<f32>(0.0));
    gap = length(outside);
    let s = select(vec3<f32>(1.0), vec3<f32>(-1.0), localP < vec3<f32>(0.0));
    localN = select(vec3<f32>(0.0, 1.0, 0.0), (outside * s) / gap, gap > 1e-7);
  } else if (q.x >= q.y && q.x >= q.z) {
    gap = q.x;
    let sx = select(1.0, -1.0, localP.x < 0.0);
    localN = vec3<f32>(sx, 0.0, 0.0);
    closestLocal.x = sx * h.x;
  } else if (q.y >= q.z) {
    gap = q.y;
    let sy = select(1.0, -1.0, localP.y < 0.0);
    localN = vec3<f32>(0.0, sy, 0.0);
    closestLocal.y = sy * h.y;
  } else {
    gap = q.z;
    let sz = select(1.0, -1.0, localP.z < 0.0);
    localN = vec3<f32>(0.0, 0.0, sz);
    closestLocal.z = sz * h.z;
  }
  let worldN = quat_rotate(c.quat, localN);
  let curW = c.p0.xyz + quat_rotate(c.quat, closestLocal);
  let prevW = c.prevP0.xyz + quat_rotate(c.prevQuat, closestLocal);
  return SdfSample(gap, worldN, curW - prevW);
}

fn friction_grad(rel: vec3<f32>, n: vec3<f32>, muLoad: f32, eps: f32) -> vec3<f32> {
  let tangent = rel - dot(rel, n) * n;
  let dist = length(tangent);
  if (dist <= 0.0 || muLoad <= 0.0) { return vec3<f32>(0.0); }
  var deriv = muLoad;
  if (dist < eps) {
    let ratio = dist / eps;
    deriv = muLoad * ratio * (2.0 - ratio);
  }
  let g = (deriv / dist) * tangent;
  return g - dot(g, n) * n;
}

@compute @workgroup_size(64)
fn analytic_surface_grad(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (vParams.bodyContactStiffness <= 0.0 || vParams.numColliders == 0u) {
    return;
  }

  let activeCount = surfColPairs[2u];
  let pairFallback = surfColPairs[3u] != 0u;
  if (gid.x >= activeCount) { return; }

  var f = gid.x;
  var singleColIdx = 0u;
  if (!pairFallback) {
    let base = PAIR_HEADER_U32 + gid.x * 2u;
    f = surfColPairs[base];
    singleColIdx = surfColPairs[base + 1u];
  }
  if (f >= vParams.numSurfFaces) { return; }

  let tri = surfFaces[f];
  let t0 = tri.x;
  let t1 = tri.y;
  let t2 = tri.z;

  let c0 = candPin[t0];
  let flags0 = bitcast<u32>(c0.w);
  if ((flags0 & 0x20008000u) != 0u) { return; }

  var isOverflow = false;
  var bFilter = 0xffffffffu;
  var cullBase = 0u;
  var loopCount = 1u;
  if (pairFallback) {
    let bIdx = (flags0 >> 16u) & 0x0fffu;
    cullBase = bIdx * CULL_STRIDE;
    let cullCount = bodyCull[cullBase];
    if (cullCount == 0u) { return; }
    isOverflow = cullCount == CULL_OVERFLOW;
    bFilter = select(0xffffffffu, bodyCull[cullBase + 1u], isOverflow);
    loopCount = select(cullCount, vParams.numColliders, isOverflow);
  }

  let p0 = c0.xyz;
  let p1 = candPin[t1].xyz;
  let p2 = candPin[t2].xyz;
  let prev0 = posMass[t0].xyz;
  let prev1 = posMass[t1].xyz;
  let prev2 = posMass[t2].xyz;

  let vp = vertProps[t0];
  let r = select(vParams.bodyContactRadius, vp.w, vp.w > 0.0);
  let k = vParams.bodyContactStiffness;
  let vFric = vp.y;

  // Outward unit face normal fallback when a capsule axis intersects the face plane directly
  let rawFaceN = cross(p1 - p0, p2 - p0);
  let faceNLen = length(rawFaceN);
  let invFaceN = select(vec3<f32>(0.0, 1.0, 0.0), -rawFaceN / faceNLen, faceNLen > 1e-8);

  let triLo = min(p0, min(p1, p2)) - vec3<f32>(r + 1e-5);
  let triHi = max(p0, max(p1, p2)) + vec3<f32>(r + 1e-5);
  let triCenter = (p0 + p1 + p2) * (1.0 / 3.0);
  let triRad = max(length(p0 - triCenter), max(length(p1 - triCenter), length(p2 - triCenter)));

  var g0 = vec3<f32>(0.0);
  var g1 = vec3<f32>(0.0);
  var g2 = vec3<f32>(0.0);

  for (var kIdx = 0u; kIdx < loopCount; kIdx = kIdx + 1u) {
    let cIdx = select(singleColIdx, select(bodyCull[cullBase + 2u + kIdx], kIdx, isOverflow), pairFallback);
    let col = colliders[cIdx];
    if (pairFallback && isOverflow && (col.info.y < 0.5 || !filters_match(bFilter, bitcast<u32>(col.p0.w)))) { continue; }

    let ctype = u32(col.info.x + 0.5);
    // Infinite planes always attain minimum SDF at a triangle vertex; skip completely.
    if (ctype == 0u) { continue; }
    // Conservative 6-compare per-triangle AABB early-out before closest-feature math
    if (!collider_aabb_overlaps_tri(col, ctype, triLo, triHi)) { continue; }

    var hit = false;
    var weight = 1.0;
    var bary = vec3<f32>(1.0 / 3.0);
    var gap = 1e9;
    var normal = vec3<f32>(0.0, 1.0, 0.0);
    var disp = vec3<f32>(0.0);

    if (ctype == 2u) {
      // 1. Conservative triangle-bounding-sphere vs capsule-segment early-out
      let cAb = col.p1.xyz - col.p0.xyz;
      let cAbSq = dot(cAb, cAb);
      let cT = select(0.0, clamp(dot(triCenter - col.p0.xyz, cAb) / cAbSq, 0.0, 1.0), cAbSq > 1e-12);
      let cDiff = triCenter - (col.p0.xyz + cT * cAb);
      let maxHitR = col.info.w + r;
      let cMaxR = triRad + maxHitR + 1e-5;
      if (dot(cDiff, cDiff) >= cMaxR * cMaxR) { continue; }
      // 2. Conservative 6-FLOP triangle-plane slab early-out
      if (faceNLen > 1e-8) {
        let sd0 = dot(col.p0.xyz - p0, invFaceN);
        let sd1 = dot(col.p1.xyz - p0, invFaceN);
        let slabR = maxHitR + 1e-5;
        if ((sd0 > slabR && sd1 > slabR) || (sd0 < -slabR && sd1 < -slabR)) { continue; }
      }
      // 3. Exact triangle-to-capsule-segment closest point
      let res = closest_tri_segment(p0, p1, p2, col.p0.xyz, col.p1.xyz, maxHitR * maxHitR);
      if (res.distSq >= maxHitR * maxHitR) { continue; }
      let d = sqrt(max(res.distSq, 0.0));
      gap = d - col.info.w;
      if (gap < r) {
        // C^1 collar fade near vertices (already handled by energyVertex) while giving 100% strength
        // across edges (maxBary <= 0.90) and face interiors where thin rods could pierce a face
        let maxBary = max(res.bary.x, max(res.bary.y, res.bary.z));
        if (maxBary < 0.99) {
          let u = clamp((0.99 - maxBary) / 0.09, 0.0, 1.0);
          weight = u * u * (3.0 - 2.0 * u);
          hit = weight > 0.0;
          bary = res.bary;
          if (d > 1e-6) {
            normal = (res.triPt - res.segPt) / d;
          } else {
            let mv = 0.5 * ((col.p0.xyz + col.p1.xyz) - (col.prevP0.xyz + col.prevP1.xyz));
            let mLen = length(mv);
            normal = select(invFaceN, mv / mLen, mLen > 1e-7);
          }
          let rad = col.info.w;
          let radLocal = quat_rotate(quat_conj(col.quat), normal * rad);
          let prevC = col.prevP0.xyz + res.segT * (col.prevP1.xyz - col.prevP0.xyz);
          let prevSurf = prevC + quat_rotate(col.prevQuat, radLocal);
          let curSurf = res.segPt + normal * rad;
          disp = curSurf - prevSurf;
        }
      }
    } else if (ctype == 1u) {
      // Conservative bounding-sphere & plane-slab early-out for spheres
      let sDiff = triCenter - col.p0.xyz;
      let maxHitR = col.info.w + r;
      let sMaxR = triRad + maxHitR + 1e-5;
      if (dot(sDiff, sDiff) >= sMaxR * sMaxR) { continue; }
      if (faceNLen > 1e-8 && abs(dot(col.p0.xyz - p0, invFaceN)) > maxHitR + 1e-5) { continue; }
      // Exact triangle-to-sphere closest point
      let cl = triangle_closest_point(p0, p1, p2, col.p0.xyz);
      let sep = cl.point - col.p0.xyz;
      let d = length(sep);
      gap = d - col.info.w;
      if (gap < r) {
        let maxBary = max(cl.bary.x, max(cl.bary.y, cl.bary.z));
        if (maxBary < 0.99) {
          let u = clamp((0.99 - maxBary) / 0.09, 0.0, 1.0);
          weight = u * u * (3.0 - 2.0 * u);
          hit = weight > 0.0;
          bary = cl.bary;
          normal = select(invFaceN, sep / d, d > 1e-6);
          let rad = col.info.w;
          let surfLocal = quat_rotate(quat_conj(col.quat), normal * rad);
          let prevSurf = col.prevP0.xyz + quat_rotate(col.prevQuat, surfLocal);
          let curSurf = col.p0.xyz + normal * rad;
          disp = curSurf - prevSurf;
        }
      }
    } else {
      // Box or Cylinder: only engage when a sharp box edge/corner or cylinder rim pokes strictly
      // deeper into the triangle interior than all 3 vertices (avoids 6x double-counting flat faces!)
      let gV0 = eval_box_or_cyl_sdf(col, p0, ctype).gap;
      let gV1 = eval_box_or_cyl_sdf(col, p1, ctype).gap;
      let gV2 = eval_box_or_cyl_sdf(col, p2, ctype).gap;
      let minVertGap = min(gV0, min(gV1, gV2));
      let pts = array<vec3<f32>, 4>(
        0.5 * (p0 + p1),
        0.5 * (p1 + p2),
        0.5 * (p2 + p0),
        (p0 + p1 + p2) * (1.0 / 3.0),
      );
      let barys = array<vec3<f32>, 4>(
        vec3<f32>(0.5, 0.5, 0.0),
        vec3<f32>(0.0, 0.5, 0.5),
        vec3<f32>(0.5, 0.0, 0.5),
        vec3<f32>(1.0 / 3.0, 1.0 / 3.0, 1.0 / 3.0),
      );
      for (var s = 0u; s < 4u; s = s + 1u) {
        let smp = eval_box_or_cyl_sdf(col, pts[s], ctype);
        if (smp.gap < gap) {
          gap = smp.gap;
          normal = smp.normal;
          disp = smp.disp;
          bary = barys[s];
        }
      }
      if (gap < r && gap < minVertGap - 5e-5) {
        let u = clamp(((minVertGap - gap) - 5e-5) / 2e-4, 0.0, 1.0);
        weight = u * u * (3.0 - 2.0 * u);
        hit = weight > 0.0;
      }
    }

    if (hit) {
      let pen = r - gap;
      // 0.5x stiffness accounts for shared interior edges between adjacent triangles
      let load = eval_contact_load(pen, r, 0.5 * k * weight);
      var force = -load * normal;
      let muF = min(vFric, col.info.z);
      if (muF > 0.0) {
        let curPt = bary.x * p0 + bary.y * p1 + bary.z * p2;
        let prevPt = bary.x * prev0 + bary.y * prev1 + bary.z * prev2;
        let rel = (curPt - prevPt) - disp;
        force = force + friction_grad(rel, normal, muF * load, vParams.frictionSmooth);
      }
      g0 = g0 + bary.x * force;
      g1 = g1 + bary.y * force;
      g2 = g2 + bary.z * force;
    }
  }

  if (dot(g0, g0) > 0.0) { atomic_add_vec3(t0, g0); }
  if (dot(g1, g1) > 0.0) { atomic_add_vec3(t1, g1); }
  if (dot(g2, g2) > 0.0) { atomic_add_vec3(t2, g2); }
}
`,ea=`// SPDX-FileCopyrightText: Copyright (c) 2025-2026 The Newton Developers
// SPDX-License-Identifier: Apache-2.0
// Surface-triangle analytic collider anti-tunneling sliding DAT projection for non-plane colliders.
// Projects ONLY the inward normal displacement of triangle vertices into each convex collider's
// exterior supporting half-space (preserving 100% of tangential rolling/sliding motion and avoiding
// Zeno's-paradox tangential sticking while preventing thin rods/pegs from skewering coarse triangles).
// Storage buffers: 8 (<= 8 WebGPU baseline limit).

struct DatInitParams {
  numVerts: u32,
  numColliders: u32,
  gamma: f32,
  bodyContactRadius: f32,
  isPredict: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
}

struct AnalyticCollider {
  info: vec4<f32>,
  p0: vec4<f32>,
  p1: vec4<f32>,
  prevP0: vec4<f32>,
  prevP1: vec4<f32>,
  quat: vec4<f32>,
  prevQuat: vec4<f32>,
}

@group(0) @binding(0) var<uniform> params: DatInitParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> dispBuf: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> surfFaces: array<vec4<u32>>;
@group(0) @binding(4) var<storage, read> colliders: array<AnalyticCollider>;
@group(0) @binding(5) var<storage, read> bodyCull: array<u32>;
@group(0) @binding(6) var<storage, read> surfColPairs: array<u32>;
@group(0) @binding(7) var<storage, read_write> surfCorrU32: array<atomic<u32>>;
@group(0) @binding(8) var<storage, read_write> proposed: array<vec4<f32>>;

const CULL_STRIDE: u32 = 128u;
const CULL_OVERFLOW: u32 = 0xffffffffu;
const PAIR_HEADER_U32: u32 = 8u;

fn atomic_add_f32(slot: u32, delta: f32) {
  if (delta == 0.0) { return; }
  var oldBits = atomicLoad(&surfCorrU32[slot]);
  loop {
    let nextBits = bitcast<u32>(bitcast<f32>(oldBits) + delta);
    let res = atomicCompareExchangeWeak(&surfCorrU32[slot], oldBits, nextBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

fn accum_vert_corr(vid: u32, w: f32, corr: vec3<f32>) {
  let base = vid * 4u;
  atomic_add_f32(base + 0u, w * corr.x);
  atomic_add_f32(base + 1u, w * corr.y);
  atomic_add_f32(base + 2u, w * corr.z);
  atomic_add_f32(base + 3u, w);
}

fn filters_match(fA: u32, fB: u32) -> bool {
  return (((fA & 0xffffu) & (fB >> 16u)) != 0u) && (((fB & 0xffffu) & (fA >> 16u)) != 0u);
}

fn quat_conj(q: vec4<f32>) -> vec4<f32> { return vec4<f32>(-q.xyz, q.w); }

fn quat_rotate(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn rotate_shortest_arc(u: vec3<f32>, v: vec3<f32>, vec: vec3<f32>) -> vec3<f32> {
  let d = dot(u, v);
  if (d > 0.999999) { return vec; }
  if (d < -0.999999) {
    let refAxis = select(vec3<f32>(1.0, 0.0, 0.0), vec3<f32>(0.0, 1.0, 0.0), abs(u.x) > 0.9);
    let a = normalize(cross(u, refAxis));
    return 2.0 * dot(a, vec) * a - vec;
  }
  let q = normalize(vec4<f32>(cross(u, v), 1.0 + d));
  return quat_rotate(q, vec);
}

fn collider_moved(c: AnalyticCollider) -> bool {
  return any(c.p0.xyz != c.prevP0.xyz) || any(c.p1.xyz != c.prevP1.xyz) || any(c.quat != c.prevQuat);
}

fn collider_aabb_overlaps(col: AnalyticCollider, ctype: u32, swept: bool, triLo: vec3<f32>, triHi: vec3<f32>) -> bool {
  var cLo = vec3<f32>(0.0);
  var cHi = vec3<f32>(0.0);
  if (ctype == 1u) {
    let rad = vec3<f32>(col.info.w);
    if (swept) {
      cLo = min(col.p0.xyz, col.prevP0.xyz) - rad;
      cHi = max(col.p0.xyz, col.prevP0.xyz) + rad;
    } else {
      cLo = col.p0.xyz - rad;
      cHi = col.p0.xyz + rad;
    }
  } else if (ctype == 2u) {
    let rad = vec3<f32>(col.info.w);
    if (swept) {
      cLo = min(min(col.p0.xyz, col.p1.xyz), min(col.prevP0.xyz, col.prevP1.xyz)) - rad;
      cHi = max(max(col.p0.xyz, col.p1.xyz), max(col.prevP0.xyz, col.prevP1.xyz)) + rad;
    } else {
      cLo = min(col.p0.xyz, col.p1.xyz) - rad;
      cHi = max(col.p0.xyz, col.p1.xyz) + rad;
    }
  } else if (ctype == 4u) {
    let rad = col.info.w;
    let hh = col.p1.x;
    let aCur = quat_rotate(col.quat, vec3<f32>(0.0, 1.0, 0.0));
    let hCur = abs(aCur) * hh + rad * sqrt(max(vec3<f32>(1.0) - aCur * aCur, vec3<f32>(0.0)));
    if (swept) {
      let aPrev = quat_rotate(col.prevQuat, vec3<f32>(0.0, 1.0, 0.0));
      let hPrev = abs(aPrev) * hh + rad * sqrt(max(vec3<f32>(1.0) - aPrev * aPrev, vec3<f32>(0.0)));
      cLo = min(col.p0.xyz - hCur, col.prevP0.xyz - hPrev);
      cHi = max(col.p0.xyz + hCur, col.prevP0.xyz + hPrev);
    } else {
      cLo = col.p0.xyz - hCur;
      cHi = col.p0.xyz + hCur;
    }
  } else {
    let h = col.p1.xyz;
    let hCur = abs(quat_rotate(col.quat, vec3<f32>(h.x, 0.0, 0.0)))
             + abs(quat_rotate(col.quat, vec3<f32>(0.0, h.y, 0.0)))
             + abs(quat_rotate(col.quat, vec3<f32>(0.0, 0.0, h.z)));
    if (swept) {
      let hPrev = abs(quat_rotate(col.prevQuat, vec3<f32>(h.x, 0.0, 0.0)))
                + abs(quat_rotate(col.prevQuat, vec3<f32>(0.0, h.y, 0.0)))
                + abs(quat_rotate(col.prevQuat, vec3<f32>(0.0, 0.0, h.z)));
      cLo = min(col.p0.xyz - hCur, col.prevP0.xyz - hPrev);
      cHi = max(col.p0.xyz + hCur, col.prevP0.xyz + hPrev);
    } else {
      cLo = col.p0.xyz - hCur;
      cHi = col.p0.xyz + hCur;
    }
  }
  return cHi.x >= triLo.x && cLo.x <= triHi.x &&
         cHi.y >= triLo.y && cLo.y <= triHi.y &&
         cHi.z >= triLo.z && cLo.z <= triHi.z;
}

struct TriClosest {
  point: vec3<f32>,
  bary: vec3<f32>,
}

fn triangle_closest_point(a: vec3<f32>, b: vec3<f32>, c: vec3<f32>, p: vec3<f32>) -> TriClosest {
  let ab = b - a;
  let ac = c - a;
  let n = cross(ab, ac);
  let areaSq = dot(n, n);
  if (areaSq > 1e-14) {
    let v = dot(cross(p - a, ac), n) / areaSq;
    let w = dot(cross(ab, p - a), n) / areaSq;
    let u = 1.0 - v - w;
    if (u >= 0.0 && v >= 0.0 && w >= 0.0) {
      return TriClosest(a + v * ab + w * ac, vec3<f32>(u, v, w));
    }
  }
  var bestPt = a;
  var bestBary = vec3<f32>(1.0, 0.0, 0.0);
  var bestD2 = dot(p - a, p - a);
  {
    let l2 = dot(ab, ab);
    if (l2 > 1e-14) {
      let t = clamp(dot(p - a, ab) / l2, 0.0, 1.0);
      let pt = a + t * ab;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestD2) { bestD2 = d2; bestPt = pt; bestBary = vec3<f32>(1.0 - t, t, 0.0); }
    }
  }
  {
    let bc = c - b;
    let l2 = dot(bc, bc);
    if (l2 > 1e-14) {
      let t = clamp(dot(p - b, bc) / l2, 0.0, 1.0);
      let pt = b + t * bc;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestD2) { bestD2 = d2; bestPt = pt; bestBary = vec3<f32>(0.0, 1.0 - t, t); }
    }
  }
  {
    let ca = a - c;
    let l2 = dot(ca, ca);
    if (l2 > 1e-14) {
      let t = clamp(dot(p - c, ca) / l2, 0.0, 1.0);
      let pt = c + t * ca;
      let d2 = dot(p - pt, p - pt);
      if (d2 < bestD2) { bestD2 = d2; bestPt = pt; bestBary = vec3<f32>(t, 0.0, 1.0 - t); }
    }
  }
  return TriClosest(bestPt, bestBary);
}

fn seg_seg_params(p1: vec3<f32>, q1: vec3<f32>, p2: vec3<f32>, q2: vec3<f32>) -> vec2<f32> {
  let d1 = q1 - p1;
  let d2 = q2 - p2;
  let r = p1 - p2;
  let a = dot(d1, d1);
  let e = dot(d2, d2);
  let f = dot(d2, r);
  var s = 0.0;
  var t = 0.0;
  if (a <= 1e-12 && e <= 1e-12) { return vec2<f32>(0.0, 0.0); }
  if (a <= 1e-12) {
    t = clamp(f / e, 0.0, 1.0);
  } else {
    let c = dot(d1, r);
    if (e <= 1e-12) {
      s = clamp(-c / a, 0.0, 1.0);
    } else {
      let b = dot(d1, d2);
      let n = cross(d1, d2);
      let denom = dot(n, n);
      if (denom > 1e-8 * a * e) {
        s = clamp(dot(n, cross(d2, r)) / denom, 0.0, 1.0);
        t = (b * s + f) / e;
        if (t < 0.0) {
          t = 0.0;
          s = clamp(-c / a, 0.0, 1.0);
        } else if (t > 1.0) {
          t = 1.0;
          s = clamp((b - c) / a, 0.0, 1.0);
        }
      } else {
        let sLo = clamp(-c / a, 0.0, 1.0);
        let sHi = clamp((b - c) / a, 0.0, 1.0);
        s = 0.5 * (sLo + sHi);
        t = clamp((b * s + f) / e, 0.0, 1.0);
      }
    }
  }
  return vec2<f32>(s, t);
}

struct TriSegResult {
  bary: vec3<f32>,
  triPt: vec3<f32>,
  segPt: vec3<f32>,
  segT: f32,
  distSq: f32,
}

fn closest_tri_segment(
  a: vec3<f32>,
  b: vec3<f32>,
  c: vec3<f32>,
  s0: vec3<f32>,
  s1: vec3<f32>,
  maxDistSq: f32,
) -> TriSegResult {
  let ab = b - a;
  let ac = c - a;
  let n = cross(ab, ac);
  let areaSq = dot(n, n);
  let sd = s1 - s0;
  if (areaSq > 1e-14) {
    let denom = dot(n, sd);
    if (abs(denom) > 1e-10) {
      let tHit = dot(n, a - s0) / denom;
      if (tHit >= 0.0 && tHit <= 1.0) {
        let hit = s0 + tHit * sd;
        let v = dot(cross(hit - a, ac), n) / areaSq;
        let w = dot(cross(ab, hit - a), n) / areaSq;
        let u = 1.0 - v - w;
        if (u >= 0.0 && v >= 0.0 && w >= 0.0) {
          return TriSegResult(vec3<f32>(u, v, w), hit, hit, tHit, 0.0);
        }
      }
    }
  }

  let c0 = triangle_closest_point(a, b, c, s0);
  let d0 = dot(c0.point - s0, c0.point - s0);

  let c1 = triangle_closest_point(a, b, c, s1);
  let d1 = dot(c1.point - s1, c1.point - s1);

  let st2 = seg_seg_params(a, b, s0, s1);
  let diff2 = (a + st2.x * ab) - (s0 + st2.y * sd);
  let d2 = dot(diff2, diff2);

  let st3 = seg_seg_params(b, c, s0, s1);
  let diff3 = (b + st3.x * (c - b)) - (s0 + st3.y * sd);
  let d3 = dot(diff3, diff3);

  let st4 = seg_seg_params(c, a, s0, s1);
  let diff4 = (c + st4.x * (a - c)) - (s0 + st4.y * sd);
  let d4 = dot(diff4, diff4);

  let minD2 = min(d0, min(d1, min(d2, min(d3, d4))));
  if (minD2 >= maxDistSq) {
    return TriSegResult(vec3<f32>(1.0, 0.0, 0.0), a, s0, 0.0, minD2);
  }

  let band = 1e-4 * max(minD2, 1e-4);
  let invBand = 1.0 / band;
  let w0 = max(0.0, 1.0 - (d0 - minD2) * invBand);
  let w1 = max(0.0, 1.0 - (d1 - minD2) * invBand);
  let w2 = max(0.0, 1.0 - (d2 - minD2) * invBand);
  let w3 = max(0.0, 1.0 - (d3 - minD2) * invBand);
  let w4 = max(0.0, 1.0 - (d4 - minD2) * invBand);

  let invW = 1.0 / max(w0 + w1 + w2 + w3 + w4, 1e-12);
  let outBary = (
    w0 * c0.bary
    + w1 * c1.bary
    + w2 * vec3<f32>(1.0 - st2.x, st2.x, 0.0)
    + w3 * vec3<f32>(0.0, 1.0 - st3.x, st3.x)
    + w4 * vec3<f32>(st4.x, 0.0, 1.0 - st4.x)
  ) * invW;
  let outT = (w1 + w2 * st2.y + w3 * st3.y + w4 * st4.y) * invW;
  let outTp = outBary.x * a + outBary.y * b + outBary.z * c;
  let outSp = s0 + outT * sd;
  return TriSegResult(outBary, outTp, outSp, outT, dot(outTp - outSp, outTp - outSp));
}

fn eval_box_or_cyl_gap_normal(c: AnalyticCollider, p: vec3<f32>, ctype: u32) -> vec4<f32> {
  if (ctype == 4u) {
    let localP = quat_rotate(quat_conj(c.quat), p - c.p0.xyz);
    let r = c.info.w;
    let hh = c.p1.x;
    let rLen = length(localP.xz);
    let radDist = rLen - r;
    let yDist = abs(localP.y) - hh;
    let rDir = select(vec2<f32>(1.0, 0.0), localP.xz / rLen, rLen > 1e-7);
    let sy = select(1.0, -1.0, localP.y < 0.0);
    var gap = 0.0;
    var localN = vec3<f32>(0.0, 1.0, 0.0);
    if (radDist > 0.0 || yDist > 0.0) {
      let outR = max(radDist, 0.0);
      let outY = max(yDist, 0.0);
      gap = length(vec2<f32>(outR, outY));
      let rawN = vec3<f32>(rDir.x * outR, sy * outY, rDir.y * outR);
      localN = select(vec3<f32>(0.0, sy, 0.0), rawN / gap, gap > 1e-7);
    } else if (radDist >= yDist) {
      gap = radDist;
      localN = vec3<f32>(rDir.x, 0.0, rDir.y);
    } else {
      gap = yDist;
      localN = vec3<f32>(0.0, sy, 0.0);
    }
    return vec4<f32>(quat_rotate(c.quat, localN), gap);
  }
  let localP = quat_rotate(quat_conj(c.quat), p - c.p0.xyz);
  let h = c.p1.xyz;
  let q = abs(localP) - h;
  var gap = 0.0;
  var localN = vec3<f32>(0.0, 1.0, 0.0);
  if (q.x > 0.0 || q.y > 0.0 || q.z > 0.0) {
    let outside = max(q, vec3<f32>(0.0));
    gap = length(outside);
    let s = select(vec3<f32>(1.0), vec3<f32>(-1.0), localP < vec3<f32>(0.0));
    localN = select(vec3<f32>(0.0, 1.0, 0.0), (outside * s) / gap, gap > 1e-7);
  } else if (q.x >= q.y && q.x >= q.z) {
    gap = q.x;
    localN = vec3<f32>(select(1.0, -1.0, localP.x < 0.0), 0.0, 0.0);
  } else if (q.y >= q.z) {
    gap = q.y;
    localN = vec3<f32>(0.0, select(1.0, -1.0, localP.y < 0.0), 0.0);
  } else {
    gap = q.z;
    localN = vec3<f32>(0.0, 0.0, select(1.0, -1.0, localP.z < 0.0));
  }
  return vec4<f32>(quat_rotate(c.quat, localN), gap);
}

@compute @workgroup_size(64)
fn dat_analytic_surface(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (params.numColliders == 0u) { return; }

  let activeCount = surfColPairs[2u];
  let pairFallback = surfColPairs[3u] != 0u;
  if (gid.x >= activeCount) { return; }

  var f = gid.x;
  var singleColIdx = 0u;
  if (!pairFallback) {
    let base = PAIR_HEADER_U32 + gid.x * 2u;
    f = surfColPairs[base];
    singleColIdx = surfColPairs[base + 1u];
  }
  let numFaces = arrayLength(&surfFaces);
  if (f >= numFaces) { return; }

  let tri = surfFaces[f];
  let t0 = tri.x;
  let t1 = tri.y;
  let t2 = tri.z;

  let c0 = candPin[t0];
  let flags0 = bitcast<u32>(c0.w);
  if ((flags0 & 0x20008000u) != 0u) { return; }

  var isOverflow = false;
  var bFilter = 0xffffffffu;
  var cullBase = 0u;
  var loopCount = 1u;
  if (pairFallback) {
    let bIdx = (flags0 >> 16u) & 0x0fffu;
    cullBase = bIdx * CULL_STRIDE;
    let cullCount = bodyCull[cullBase];
    if (cullCount == 0u) { return; }
    isOverflow = cullCount == CULL_OVERFLOW;
    bFilter = select(0xffffffffu, bodyCull[cullBase + 1u], isOverflow);
    loopCount = select(cullCount, params.numColliders, isOverflow);
  }

  let d0 = dispBuf[t0].xyz;
  let d1 = dispBuf[t1].xyz;
  let d2 = dispBuf[t2].xyz;
  let isPredict = params.isPredict != 0u;
  let hasDisp = (dot(d0, d0) + dot(d1, d1) + dot(d2, d2)) > 0.0;
  if (!isPredict && !hasDisp) { return; }

  let p0 = c0.xyz;
  let p1 = candPin[t1].xyz;
  let p2 = candPin[t2].xyz;
  let end0 = p0 + d0;
  let end1 = p1 + d1;
  let end2 = p2 + d2;

  let minGap = 1e-5;

  let free0 = (flags0 & 1u) == 0u;
  let free1 = (bitcast<u32>(candPin[t1].w) & 1u) == 0u;
  let free2 = (bitcast<u32>(candPin[t2].w) & 1u) == 0u;
  if (!free0 && !free1 && !free2) { return; }

  let triLo = min(min(p0, min(p1, p2)), min(end0, min(end1, end2))) - vec3<f32>(1e-3);
  let triHi = max(max(p0, max(p1, p2)), max(end0, max(end1, end2))) + vec3<f32>(1e-3);
  let triCenter = (p0 + p1 + p2) * (1.0 / 3.0);
  let triRad = max(length(p0 - triCenter), max(length(p1 - triCenter), length(p2 - triCenter)));
  let maxDisp = max(length(d0), max(length(d1), length(d2)));

  let rawFaceN = cross(p1 - p0, p2 - p0);
  let faceNLen = length(rawFaceN);
  let invFaceN = select(vec3<f32>(0.0, 1.0, 0.0), -rawFaceN / faceNLen, faceNLen > 1e-8);

  for (var kIdx = 0u; kIdx < loopCount; kIdx = kIdx + 1u) {
    let cIdx = select(singleColIdx, select(bodyCull[cullBase + 2u + kIdx], kIdx, isOverflow), pairFallback);
    let col = colliders[cIdx];
    if (pairFallback && isOverflow && (col.info.y < 0.5 || !filters_match(bFilter, bitcast<u32>(col.p0.w)))) { continue; }
    let ctype = u32(col.info.x + 0.5);
    if (ctype == 0u) { continue; }
    let moved = collider_moved(col);
    if (!hasDisp && !(isPredict && moved)) { continue; }
    if (!collider_aabb_overlaps(col, ctype, isPredict && moved, triLo, triHi)) { continue; }

    if (isPredict && moved && (ctype == 2u || ctype == 1u)) {
      var gapPrev = 1e9;
      var pN = vec3<f32>(0.0, 1.0, 0.0);
      var sBary = vec3<f32>(1.0 / 3.0);
      var sPt = vec3<f32>(0.0);
      var sweptHit = false;
      if (ctype == 2u) {
        // Conservative swept bounding-sphere & 4-endpoint plane-slab early-out before closest_tri_segment
        let colMove = max(length(col.p0.xyz - col.prevP0.xyz), length(col.p1.xyz - col.prevP1.xyz));
        let pAbEarly = col.prevP1.xyz - col.prevP0.xyz;
        let pAbEarlySq = dot(pAbEarly, pAbEarly);
        let pTEarly = select(0.0, clamp(dot(triCenter - col.prevP0.xyz, pAbEarly) / pAbEarlySq, 0.0, 1.0), pAbEarlySq > 1e-12);
        let pDiff = triCenter - (col.prevP0.xyz + pTEarly * pAbEarly);
        let pMaxR = triRad + col.info.w + maxDisp + colMove + minGap + 1e-4;
        if (dot(pDiff, pDiff) >= pMaxR * pMaxR) { continue; }
        if (faceNLen > 1e-8) {
          let sR = col.info.w + maxDisp + minGap + 1e-4;
          let sp0 = dot(col.prevP0.xyz - p0, invFaceN);
          let sp1 = dot(col.prevP1.xyz - p0, invFaceN);
          let sc0 = dot(col.p0.xyz - p0, invFaceN);
          let sc1 = dot(col.p1.xyz - p0, invFaceN);
          if ((sp0 > sR && sp1 > sR && sc0 > sR && sc1 > sR) ||
              (sp0 < -sR && sp1 < -sR && sc0 < -sR && sc1 < -sR)) { continue; }
        }
        let maxPrevR = col.info.w + maxDisp + colMove + minGap + 1e-4;
        let res = closest_tri_segment(p0, p1, p2, col.prevP0.xyz, col.prevP1.xyz, maxPrevR * maxPrevR);
        if (res.distSq >= maxPrevR * maxPrevR) { continue; }
        let d = sqrt(max(res.distSq, 0.0));
        gapPrev = d - col.info.w;
        sBary = res.bary;
        if (gapPrev > -0.5 * col.info.w) {
          let ePt = sBary.x * end0 + sBary.y * end1 + sBary.z * end2;
          let curAb = col.p1.xyz - col.p0.xyz;
          let curC = col.p0.xyz + res.segT * curAb;
          let rVec = res.triPt - res.segPt;
          let dRel = (ePt - res.triPt) - (curC - res.segPt);
          let dRelSq = dot(dRel, dRel);
          let tau = select(0.0, clamp(-dot(rVec, dRel) / dRelSq, 0.0, 1.0), dRelSq > 1e-12);
          let q = rVec + tau * dRel;
          let thr = col.info.w + minGap;
          let curAbSq = dot(curAb, curAb);
          let tNext = select(0.0, clamp(dot(ePt - col.p0.xyz, curAb) / curAbSq, 0.0, 1.0), curAbSq > 1e-12);
          let curCNext = col.p0.xyz + tNext * curAb;
          let ne = ePt - curCNext;
          if (d > 1e-6) { pN = rVec / d; }
          let pAb = col.prevP1.xyz - col.prevP0.xyz;
          let pAbSq = dot(pAb, pAb);
          if (pAbSq > 1e-12 && curAbSq > 1e-12) {
            pN = rotate_shortest_arc(pAb / sqrt(pAbSq), curAb / sqrt(curAbSq), pN);
          }
          var useC = curC;
          if (curAbSq > 1e-12 && tNext > 1e-4 && tNext < 0.9999) {
            let curAxis = curAb / sqrt(curAbSq);
            let nPerp = pN - dot(pN, curAxis) * curAxis;
            let nPerpLen = length(nPerp);
            if (nPerpLen > 1e-3) {
              pN = nPerp / nPerpLen;
              useC = curCNext;
            }
          }
          sPt = useC + pN * col.info.w;
          if (gapPrev > minGap) {
            let insideNext = dot(ne, ne) < thr * thr;
            let tunneled = (dot(q, q) < thr * thr) && (dot(pN, ePt - useC) < 0.0);
            sweptHit = insideNext || tunneled;
          } else {
            let sNext = dot(pN, ePt - sPt) - minGap;
            sweptHit = sNext < gapPrev - 1e-4;
          }
        }
      } else {
        let cl = triangle_closest_point(p0, p1, p2, col.prevP0.xyz);
        let rVec = cl.point - col.prevP0.xyz;
        let d = length(rVec);
        gapPrev = d - col.info.w;
        sBary = cl.bary;
        if (gapPrev > -0.5 * col.info.w) {
          let ePt = sBary.x * end0 + sBary.y * end1 + sBary.z * end2;
          let dRel = (ePt - cl.point) - (col.p0.xyz - col.prevP0.xyz);
          let dRelSq = dot(dRel, dRel);
          let tau = select(0.0, clamp(-dot(rVec, dRel) / dRelSq, 0.0, 1.0), dRelSq > 1e-12);
          let q = rVec + tau * dRel;
          let thr = col.info.w + minGap;
          let ne = ePt - col.p0.xyz;
          if (d > 1e-6) { pN = rVec / d; }
          sPt = col.p0.xyz + pN * col.info.w;
          if (gapPrev > minGap) {
            let insideNext = dot(ne, ne) < thr * thr;
            let tunneled = (dot(q, q) < thr * thr) && (dot(pN, ne) < 0.0);
            sweptHit = insideNext || tunneled;
          } else {
            let sNext = dot(pN, ePt - sPt) - minGap;
            sweptHit = sNext < gapPrev - 1e-4;
          }
        }
      }
      if (sweptHit) {
        let ePt = sBary.x * end0 + sBary.y * end1 + sBary.z * end2;
        let curPt = sBary.x * p0 + sBary.y * p1 + sBary.z * p2;
        var sCur = 0.0;
        if (ctype == 2u) {
          let cAb = col.p1.xyz - col.p0.xyz;
          let cAbSq = dot(cAb, cAb);
          let tc = select(0.0, clamp(dot(curPt - col.p0.xyz, cAb) / cAbSq, 0.0, 1.0), cAbSq > 1e-12);
          sCur = length(curPt - (col.p0.xyz + tc * cAb)) - col.info.w;
        } else {
          sCur = length(curPt - col.p0.xyz) - col.info.w;
        }
        let sPrev = gapPrev - minGap;
        let targetS = select(minGap, max(minGap, sPrev * (1.0 - params.gamma)), sCur > minGap);
        let sNext = dot(pN, ePt - sPt) - minGap;
        if (sNext < targetS) {
          let deltaDn = targetS - sNext;
          // Proportional distribution so tilted triangles clear 100% of deltaDn at ePt without
          // pushing vertices that are already outside the supporting half-space.
          // Smooth collar fade for near-zero barycentric weights (bary < 0.02) so FP32/FP64 epsilon
          // weights on far vertices never receive 100% of deltaDn after weighted averaging, while
          // keeping 100% exact clearance across edges, faces, and tilted triangles.
          let m0 = clamp(sBary.x * 50.0, 0.0, 1.0);
          let m1 = clamp(sBary.y * 50.0, 0.0, 1.0);
          let m2 = clamp(sBary.z * 50.0, 0.0, 1.0);
          let r0 = select(0.0, m0 * max(0.0, targetS - (dot(pN, end0 - sPt) - minGap)), free0 && sBary.x > 0.0);
          let r1 = select(0.0, m1 * max(0.0, targetS - (dot(pN, end1 - sPt) - minGap)), free1 && sBary.y > 0.0);
          let r2 = select(0.0, m2 * max(0.0, targetS - (dot(pN, end2 - sPt) - minGap)), free2 && sBary.z > 0.0);
          let rBary = sBary.x * r0 + sBary.y * r1 + sBary.z * r2;
          if (rBary > 1e-9) {
            let sc = min(deltaDn / rBary, 1.0);
            if (r0 > 0.0) { let dv = r0 * sc; if (dv > 1e-9) { accum_vert_corr(t0, sBary.x * dv, dv * pN); } }
            if (r1 > 0.0) { let dv = r1 * sc; if (dv > 1e-9) { accum_vert_corr(t1, sBary.y * dv, dv * pN); } }
            if (r2 > 0.0) { let dv = r2 * sc; if (dv > 1e-9) { accum_vert_corr(t2, sBary.z * dv, dv * pN); } }
          }
        }
        continue;
      }
    }

    var gap = 1e9;
    var normal = invFaceN;
    var bary = vec3<f32>(1.0 / 3.0);

    if (ctype == 2u) {
      let cAb = col.p1.xyz - col.p0.xyz;
      let cAbSq = dot(cAb, cAb);
      let cT = select(0.0, clamp(dot(triCenter - col.p0.xyz, cAb) / cAbSq, 0.0, 1.0), cAbSq > 1e-12);
      let cDiff = triCenter - (col.p0.xyz + cT * cAb);
      let maxHitR = col.info.w + maxDisp + minGap + 1e-4;
      let cMaxR = triRad + maxHitR;
      if (dot(cDiff, cDiff) >= cMaxR * cMaxR) { continue; }
      if (faceNLen > 1e-8) {
        let sd0 = dot(col.p0.xyz - p0, invFaceN);
        let sd1 = dot(col.p1.xyz - p0, invFaceN);
        if ((sd0 > maxHitR && sd1 > maxHitR) || (sd0 < -maxHitR && sd1 < -maxHitR)) { continue; }
      }
      let res = closest_tri_segment(p0, p1, p2, col.p0.xyz, col.p1.xyz, maxHitR * maxHitR);
      if (res.distSq >= maxHitR * maxHitR) { continue; }
      let d = sqrt(max(res.distSq, 0.0));
      gap = d - col.info.w;
      bary = res.bary;
      if (d > 1e-6) {
        normal = (res.triPt - res.segPt) / d;
      } else if (moved) {
        let mv = 0.5 * ((col.p0.xyz + col.p1.xyz) - (col.prevP0.xyz + col.prevP1.xyz));
        let mLen = length(mv);
        if (mLen > 1e-7) { normal = mv / mLen; }
      }
    } else if (ctype == 1u) {
      let sDiff = triCenter - col.p0.xyz;
      let maxHitR = col.info.w + maxDisp + minGap + 1e-4;
      let sMaxR = triRad + maxHitR;
      if (dot(sDiff, sDiff) >= sMaxR * sMaxR) { continue; }
      if (faceNLen > 1e-8 && abs(dot(col.p0.xyz - p0, invFaceN)) > maxHitR) { continue; }
      let cl = triangle_closest_point(p0, p1, p2, col.p0.xyz);
      let sep = cl.point - col.p0.xyz;
      let d = length(sep);
      gap = d - col.info.w;
      bary = cl.bary;
      if (d > 1e-6) {
        normal = sep / d;
      } else if (moved) {
        let mv = col.p0.xyz - col.prevP0.xyz;
        let mLen = length(mv);
        if (mLen > 1e-7) { normal = mv / mLen; }
      }
    } else {
      let pts = array<vec3<f32>, 4>(
        0.5 * (p0 + p1),
        0.5 * (p1 + p2),
        0.5 * (p2 + p0),
        (p0 + p1 + p2) * (1.0 / 3.0),
      );
      let barys = array<vec3<f32>, 4>(
        vec3<f32>(0.5, 0.5, 0.0),
        vec3<f32>(0.0, 0.5, 0.5),
        vec3<f32>(0.5, 0.0, 0.5),
        vec3<f32>(1.0 / 3.0, 1.0 / 3.0, 1.0 / 3.0),
      );
      for (var s = 0u; s < 4u; s = s + 1u) {
        let gn = eval_box_or_cyl_gap_normal(col, pts[s], ctype);
        if (gn.w < gap) {
          gap = gn.w;
          normal = gn.xyz;
          bary = barys[s];
        }
      }
    }

    if (isPredict && moved && (ctype == 2u || ctype == 1u) && gap < minGap) {
      // Secondary swept-CCD fallback at the post-move closest point \`bary\`: catches diagonal/tangential
      // sweeps across coarse triangles where the old closest point \`sBary_prev\` missed the shifted
      // collider at T_next while the new closest point \`bary\` penetrated it.
      let curPt = bary.x * p0 + bary.y * p1 + bary.z * p2;
      let endPt = bary.x * end0 + bary.y * end1 + bary.z * end2;
      var prevC = col.prevP0.xyz;
      var curC = col.p0.xyz;
      var tC = 0.0;
      if (ctype == 2u) {
        let pAb = col.prevP1.xyz - col.prevP0.xyz;
        let pAbSq = dot(pAb, pAb);
        let tP = select(0.0, clamp(dot(curPt - col.prevP0.xyz, pAb) / pAbSq, 0.0, 1.0), pAbSq > 1e-12);
        prevC = col.prevP0.xyz + tP * pAb;
        let cAb = col.p1.xyz - col.p0.xyz;
        let cAbSq = dot(cAb, cAb);
        tC = select(0.0, clamp(dot(endPt - col.p0.xyz, cAb) / cAbSq, 0.0, 1.0), cAbSq > 1e-12);
        curC = col.p0.xyz + tC * cAb;
      }
      let rVec = curPt - prevC;
      let dPrev = length(rVec);
      let gapPrev2 = dPrev - col.info.w;
      if (gapPrev2 > -0.5 * col.info.w) {
        let dRel = (endPt - curPt) - (curC - prevC);
        var pN = normal;
        if (gapPrev2 > minGap) {
          let thr = col.info.w + minGap;
          let qa = dot(dRel, dRel);
          let qb = dot(rVec, dRel);
          let qc = dot(rVec, rVec) - thr * thr;
          var tauHit = 0.0;
          if (qa > 1e-12 && qc > 0.0) {
            let disc = max(qb * qb - qa * qc, 0.0);
            tauHit = clamp((-qb - sqrt(disc)) / qa, 0.0, 1.0);
          }
          let hitVec = rVec + tauHit * dRel;
          let hLen = length(hitVec);
          if (hLen > 1e-6) { pN = hitVec / hLen; }
        } else if (dPrev > 1e-6) {
          pN = rVec / dPrev;
        }
        if (ctype == 2u) {
          let cAb = col.p1.xyz - col.p0.xyz;
          let cAbSq = dot(cAb, cAb);
          if (cAbSq > 1e-12 && tC > 1e-4 && tC < 0.9999) {
            let curAxis = cAb / sqrt(cAbSq);
            let nPerp = pN - dot(pN, curAxis) * curAxis;
            let nPerpLen = length(nPerp);
            if (nPerpLen > 1e-3) { pN = nPerp / nPerpLen; }
          }
        }
        let sPt = curC + pN * col.info.w;
        let sNext = dot(pN, endPt - sPt) - minGap;
        let targetS = minGap;
        let hitCond = select((sNext < gapPrev2 - 1e-4), (sNext < targetS), (gapPrev2 > minGap));
        if (hitCond && sNext < targetS) {
          let deltaDn = targetS - sNext;
          let m0 = clamp(bary.x * 50.0, 0.0, 1.0);
          let m1 = clamp(bary.y * 50.0, 0.0, 1.0);
          let m2 = clamp(bary.z * 50.0, 0.0, 1.0);
          let r0 = select(0.0, m0 * max(0.0, targetS - (dot(pN, end0 - sPt) - minGap)), free0 && bary.x > 0.0);
          let r1 = select(0.0, m1 * max(0.0, targetS - (dot(pN, end1 - sPt) - minGap)), free1 && bary.y > 0.0);
          let r2 = select(0.0, m2 * max(0.0, targetS - (dot(pN, end2 - sPt) - minGap)), free2 && bary.z > 0.0);
          let rBary = bary.x * r0 + bary.y * r1 + bary.z * r2;
          if (rBary > 1e-9) {
            let sc = min(deltaDn / rBary, 1.0);
            if (r0 > 0.0) { let dv = r0 * sc; if (dv > 1e-9) { accum_vert_corr(t0, bary.x * dv, dv * pN); } }
            if (r1 > 0.0) { let dv = r1 * sc; if (dv > 1e-9) { accum_vert_corr(t1, bary.y * dv, dv * pN); } }
            if (r2 > 0.0) { let dv = r2 * sc; if (dv > 1e-9) { accum_vert_corr(t2, bary.z * dv, dv * pN); } }
          }
        }
        continue;
      }
    }

    let s0 = gap - minGap;
    let dp = bary.x * d0 + bary.y * d1 + bary.z * d2;
    let dn = dot(normal, dp);
    var deltaDn = 0.0;
    var allowedDn = 0.0;
    if (isPredict) {
      if (s0 > 0.0 && s0 + dn < 0.0) {
        allowedDn = -s0 * params.gamma;
        deltaDn = allowedDn - dn;
      }
    } else if (s0 + dn < 0.0 && dn < 0.0) {
      let allow = max(max(s0, 0.0) * params.gamma, 1e-4);
      if (dn < -allow) {
        allowedDn = -allow;
        deltaDn = allowedDn - dn;
      }
    }
    if (deltaDn > 0.0) {
      let m0 = clamp(bary.x * 50.0, 0.0, 1.0);
      let m1 = clamp(bary.y * 50.0, 0.0, 1.0);
      let m2 = clamp(bary.z * 50.0, 0.0, 1.0);
      let r0 = select(0.0, m0 * max(0.0, allowedDn - dot(normal, d0)), free0 && bary.x > 0.0);
      let r1 = select(0.0, m1 * max(0.0, allowedDn - dot(normal, d1)), free1 && bary.y > 0.0);
      let r2 = select(0.0, m2 * max(0.0, allowedDn - dot(normal, d2)), free2 && bary.z > 0.0);
      let rBary = bary.x * r0 + bary.y * r1 + bary.z * r2;
      if (rBary > 1e-9) {
        let sc = min(deltaDn / rBary, 1.0);
        if (r0 > 0.0) { let dv = r0 * sc; if (dv > 1e-9) { accum_vert_corr(t0, bary.x * dv, dv * normal); } }
        if (r1 > 0.0) { let dv = r1 * sc; if (dv > 1e-9) { accum_vert_corr(t1, bary.y * dv, dv * normal); } }
        if (r2 > 0.0) { let dv = r2 * sc; if (dv > 1e-9) { accum_vert_corr(t2, bary.z * dv, dv * normal); } }
      }
    }
  }
}

@compute @workgroup_size(64)
fn dat_analytic_surface_apply(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts) { return; }
  let base = i * 4u;
  let wBits = atomicLoad(&surfCorrU32[base + 3u]);
  if (wBits == 0u) { return; }
  let wSum = bitcast<f32>(wBits);
  if (wSum > 0.0) {
    let cx = bitcast<f32>(atomicLoad(&surfCorrU32[base + 0u]));
    let cy = bitcast<f32>(atomicLoad(&surfCorrU32[base + 1u]));
    let cz = bitcast<f32>(atomicLoad(&surfCorrU32[base + 2u]));
    let corr = vec3<f32>(cx, cy, cz) / wSum;
    let cpLen = length(corr);
    var nextD = dispBuf[i].xyz + corr;
    let curVec = candPin[i];
    let cur = curVec.xyz;
    let flags = bitcast<u32>(curVec.w);
    // Re-enforce static plane colliders so downward triangle-surface pushes never drive vertices underground
    if (params.numColliders > 0u) {
      let bIdx = (flags >> 16u) & 0x0fffu;
      let cullBase = bIdx * CULL_STRIDE;
      let cullCount = bodyCull[cullBase];
      if (cullCount != 0u) {
        let minGap = 1e-5;
        let isOverflow = cullCount == CULL_OVERFLOW;
        let bFilter = select(0xffffffffu, bodyCull[cullBase + 1u], isOverflow);
        let loopCount = select(cullCount, params.numColliders, isOverflow);
        for (var kIdx = 0u; kIdx < loopCount; kIdx = kIdx + 1u) {
          let cIdx = select(bodyCull[cullBase + 2u + kIdx], kIdx, isOverflow);
          let cInfo = colliders[cIdx].info;
          if (u32(cInfo.x + 0.5) != 0u) { continue; }
          let cP0 = colliders[cIdx].p0;
          if (isOverflow && (cInfo.y < 0.5 || !filters_match(bFilter, bitcast<u32>(cP0.w)))) { continue; }
          let col = colliders[cIdx];
          if (collider_moved(col)) { continue; }
          let n = cP0.xyz;
          let gap = dot(cur, n) - col.p1.x;
          let s0 = gap - minGap;
          let effGap = select(gap, s0, s0 > 0.0);
          let dn = dot(n, nextD);
          if ((effGap > 0.0 && effGap + dn < 0.0) || (effGap <= 0.0 && dn < 0.0)) {
            let allowedDn = select(0.0, -effGap * params.gamma, effGap > 0.0);
            let blocked = allowedDn - dn;
            nextD = nextD + blocked * n;
            if (params.isPredict != 0u && cpLen > 1e-7) {
              let cpDot = dot(corr, n);
              if (cpDot < -0.25 * cpLen) {
                let cpTan = corr - cpDot * n;
                let tLen = length(cpTan);
                if (tLen > 0.08 * cpLen) {
                  let addT = min(blocked, cpLen - tLen);
                  if (addT > 0.0) {
                    nextD = nextD + (addT / tLen) * cpTan;
                  }
                }
              }
            }
          }
        }
      }
    }
    let kinTag = select(dispBuf[i].w, 1.0, params.isPredict != 0u);
    dispBuf[i] = vec4<f32>(nextD, kinTag);
    if (params.isPredict != 0u) {
      proposed[i] = vec4<f32>(cur + nextD, 1.0);
    }
  }
  atomicStore(&surfCorrU32[base + 0u], 0u);
  atomicStore(&surfCorrU32[base + 1u], 0u);
  atomicStore(&surfCorrU32[base + 2u], 0u);
  atomicStore(&surfCorrU32[base + 3u], 0u);
}
`,Qi=`// Compact per-body GPU telemetry reduction (80 bytes / body, zero global atomics).
// 1 workgroup of 128 threads = 1 deformable body.
// Computes: center of mass, total mass, mass-weighted mean velocity, kinetic energy,
// max vertex speed, world-space AABB, active collider contact vertex count, grounded mass,
// and total analytic collider contact normal load.
// Storage buffers: 8 (<= 8 WebGPU baseline limit).

struct TelemetryParams {
  numBodies: u32,
  numColliders: u32,
  bodyContactRadius: f32,
  bodyContactStiffness: f32,
}

struct AnalyticCollider {
  info: vec4<f32>,
  p0: vec4<f32>,
  p1: vec4<f32>,
  prevP0: vec4<f32>,
  prevP1: vec4<f32>,
  quat: vec4<f32>,
  prevQuat: vec4<f32>,
}

// Output layout per body b (5 vec4<f32> = 80 bytes):
//   [5*b + 0] = vec4(com.x, com.y, com.z, totalMass)
//   [5*b + 1] = vec4(meanVel.x, meanVel.y, meanVel.z, kineticEnergy)
//   [5*b + 2] = vec4(aabbMin.x, aabbMin.y, aabbMin.z, maxSpeed)
//   [5*b + 3] = vec4(aabbMax.x, aabbMax.y, aabbMax.z, totalContactLoad)
//   [5*b + 4] = vec4(f32(contactVertexCount), groundedMassFraction, f32(wakeSticky), 0.0)

@group(0) @binding(0) var<uniform> params: TelemetryParams;
@group(0) @binding(1) var<storage, read> bodyRanges: array<vec4<u32>>; // x=vertOffset, y=vertCount, z=id, w=collisionFilter
@group(0) @binding(2) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> velCurr: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> vertProps: array<vec4<f32>>;  // w=per-body contactRadius
@group(0) @binding(5) var<storage, read> colliders: array<AnalyticCollider>;
@group(0) @binding(6) var<storage, read_write> outTelemetry: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> wakeSticky: array<u32>;
@group(0) @binding(8) var<storage, read> candPin: array<vec4<f32>>;

var<workgroup> smComM: array<vec4<f32>, 128>;
var<workgroup> smVelKe: array<vec4<f32>, 128>;
var<workgroup> smMinSpd: array<vec4<f32>, 128>;
var<workgroup> smMaxLoad: array<vec4<f32>, 128>;
var<workgroup> smContact: array<vec2<f32>, 128>; // x=contactCount, y=groundedMass

fn quat_conj(q: vec4<f32>) -> vec4<f32> { return vec4<f32>(-q.xyz, q.w); }

fn quat_rotate(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn eval_sdf_gap(c: AnalyticCollider, p: vec3<f32>) -> f32 {
  let ctype = u32(c.info.x + 0.5);
  if (ctype == 0u) {
    return dot(p, c.p0.xyz) - c.p1.x;
  }
  if (ctype == 1u) {
    return length(p - c.p0.xyz) - c.info.w;
  }
  if (ctype == 2u) {
    let ab = c.p1.xyz - c.p0.xyz;
    let abSq = dot(ab, ab);
    let t = select(0.0, clamp(dot(p - c.p0.xyz, ab) / abSq, 0.0, 1.0), abSq > 1e-12);
    return length(p - (c.p0.xyz + t * ab)) - c.info.w;
  }
  if (ctype == 4u) {
    let localP = quat_rotate(quat_conj(c.quat), p - c.p0.xyz);
    let radDist = length(localP.xz) - c.info.w;
    let yDist = abs(localP.y) - c.p1.x;
    if (radDist > 0.0 || yDist > 0.0) {
      return length(vec2<f32>(max(radDist, 0.0), max(yDist, 0.0)));
    }
    return max(radDist, yDist);
  }
  let localP = quat_rotate(quat_conj(c.quat), p - c.p0.xyz);
  let q = abs(localP) - c.p1.xyz;
  if (q.x > 0.0 || q.y > 0.0 || q.z > 0.0) {
    return length(max(q, vec3<f32>(0.0)));
  }
  return max(q.x, max(q.y, q.z));
}

@compute @workgroup_size(128)
fn reduce_body_telemetry(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let b = wgId.x;
  if (b >= params.numBodies) { return; }
  let lane = lid.x;
  let range = bodyRanges[b];
  let vOff = range.x;
  let vCnt = range.y;

  var com = vec3<f32>(0.0);
  var massSum = 0.0;
  var mom = vec3<f32>(0.0);
  var ke = 0.0;
  var lo = vec3<f32>(1e30);
  var hi = vec3<f32>(-1e30);
  var maxSpd = 0.0;
  var loadSum = 0.0;
  var contactCnt = 0.0;
  var groundedM = 0.0;

  let isDisabled = (vCnt == 0u) || ((bitcast<u32>(candPin[vOff].w) & 0x20000000u) != 0u);

  for (var i = lane; i < vCnt; i = i + 128u) {
    let gv = vOff + i;
    let pm = posMass[gv];
    let p = pm.xyz;
    let m = pm.w;

    com = com + m * p;
    massSum = massSum + m;
    lo = min(lo, p);
    hi = max(hi, p);

    if (!isDisabled) {
      let v = velCurr[gv].xyz;
      let spd2 = dot(v, v);
      let spd = sqrt(spd2);
      mom = mom + m * v;
      ke = ke + 0.5 * m * spd2;
      maxSpd = max(maxSpd, spd);

      if (params.numColliders > 0u && params.bodyContactStiffness > 0.0) {
        let bFilter = range.w;
        let bGroup = bFilter & 0xffffu;
        let bMask = bFilter >> 16u;
        let r = select(params.bodyContactRadius, vertProps[gv].w, vertProps[gv].w > 0.0);
        var vInContact = false;
        for (var cIdx = 0u; cIdx < params.numColliders; cIdx = cIdx + 1u) {
          let col = colliders[cIdx];
          if (col.info.y < 0.5) { continue; }
          let cFilter = bitcast<u32>(col.p0.w);
          if (((bGroup & (cFilter >> 16u)) == 0u) || (((cFilter & 0xffffu) & bMask) == 0u)) { continue; }
          let gap = eval_sdf_gap(col, p);
          let pen = max(r - gap, 0.0);
          if (pen > 0.0) {
            vInContact = true;
            let k = params.bodyContactStiffness;
            if (pen <= 2.0 * r) {
              loadSum = loadSum + k * (pen / r) * pen;
            } else {
              let x = (pen - 2.0 * r) / (2.0 * r);
              loadSum = loadSum + k * r * (4.0 + 8.0 * tanh(clamp(x, 0.0, 20.0)));
            }
          }
        }
        if (vInContact) {
          contactCnt = contactCnt + 1.0;
          groundedM = groundedM + m;
        }
      }
    }
  }

  smComM[lane] = vec4<f32>(com, massSum);
  smVelKe[lane] = vec4<f32>(mom, ke);
  smMinSpd[lane] = vec4<f32>(lo, maxSpd);
  smMaxLoad[lane] = vec4<f32>(hi, loadSum);
  smContact[lane] = vec2<f32>(contactCnt, groundedM);
  workgroupBarrier();

  for (var s = 64u; s > 0u; s = s >> 1u) {
    if (lane < s) {
      smComM[lane] = smComM[lane] + smComM[lane + s];
      smVelKe[lane] = smVelKe[lane] + smVelKe[lane + s];
      let aMin = smMinSpd[lane];
      let bMin = smMinSpd[lane + s];
      smMinSpd[lane] = vec4<f32>(min(aMin.xyz, bMin.xyz), max(aMin.w, bMin.w));
      let aMax = smMaxLoad[lane];
      let bMax = smMaxLoad[lane + s];
      smMaxLoad[lane] = vec4<f32>(max(aMax.xyz, bMax.xyz), aMax.w + bMax.w);
      smContact[lane] = smContact[lane] + smContact[lane + s];
    }
    workgroupBarrier();
  }

  if (lane == 0u) {
    let cm = smComM[0];
    let vk = smVelKe[0];
    let ms = smMinSpd[0];
    let ml = smMaxLoad[0];
    let ct = smContact[0];
    let invM = select(0.0, 1.0 / cm.w, cm.w > 1e-12);
    let base = b * 5u;
    outTelemetry[base + 0u] = vec4<f32>(cm.xyz * invM, cm.w);
    outTelemetry[base + 1u] = vec4<f32>(vk.xyz * invM, vk.w);
    outTelemetry[base + 2u] = vec4<f32>(select(vec3<f32>(0.0), ms.xyz, vCnt > 0u), ms.w);
    outTelemetry[base + 3u] = vec4<f32>(select(vec3<f32>(0.0), ml.xyz, vCnt > 0u), ml.w);
    let woke = wakeSticky[b];
    if (params.bodyContactStiffness < 0.0) {
      wakeSticky[b] = 0u;
    }
    outTelemetry[base + 4u] = vec4<f32>(ct.x, ct.y * invM, f32(woke), 0.0);
  }
}
`,$i=`// Rigid-body substep prediction (gyroscopic semi-implicit Euler inertial target + adaptive/inertial/gravity start)
// and revolute joint angle_prev tracking.
// Storage buffers: <= 6 per entry point (<= 8 WebGPU baseline limit).
// SPDX-FileCopyrightText: Copyright (c) 2026 The Newton Developers (upstream algorithms)
// SPDX-License-Identifier: Apache-2.0

struct RigidPredictParams {
  dt: f32,
  gravityX: f32,
  gravityY: f32,
  gravityZ: f32,
  numBodies: u32,
  numJoints: u32,
  initMode: u32, // 0=inertial (velocity-only), 1=adaptive, 2=gravity (full)
  _pad: u32,
}

@group(0) @binding(0) var<uniform> params: RigidPredictParams;
@group(0) @binding(1) var<storage, read_write> bodyPose: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> bodyPosePrev: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> bodyInertiaPose: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> bodyVel: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> bodyExtWrench: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read> bodyMassProps: array<vec4<f32>>;

fn quat_mul(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(
    a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  );
}

fn quat_norm(q: vec4<f32>) -> vec4<f32> {
  let l = length(q);
  if (l <= 1e-12) { return vec4<f32>(0.0, 0.0, 0.0, 1.0); }
  return q / l;
}

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn quat_rot_inv(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v - q.w * t + cross(q.xyz, t);
}

fn mat3_mul_vec(r0: vec3<f32>, r1: vec3<f32>, r2: vec3<f32>, v: vec3<f32>) -> vec3<f32> {
  return vec3<f32>(dot(r0, v), dot(r1, v), dot(r2, v));
}

struct RigidTransform {
  pos: vec3<f32>,
  rot: vec4<f32>,
}

fn integrate_body(
  pos: vec3<f32>,
  rot: vec4<f32>,
  linVel: vec3<f32>,
  angVel: vec3<f32>,
  extF: vec3<f32>,
  extT: vec3<f32>,
  com: vec3<f32>,
  i0: vec3<f32>, i1: vec3<f32>, i2: vec3<f32>,
  invMass: f32,
  invI0: vec3<f32>, invI1: vec3<f32>, invI2: vec3<f32>,
  grav: vec3<f32>,
  angDamping: f32,
  dt: f32,
) -> RigidTransform {
  let xCom = pos + quat_rot(rot, com);
  let gScale = select(0.0, 1.0, invMass != 0.0);
  let v1 = linVel + (extF * invMass + grav * gScale) * dt;
  let x1 = xCom + v1 * dt;

  let wb = quat_rot_inv(rot, angVel);
  let Iwb = mat3_mul_vec(i0, i1, i2, wb);
  let tb = quat_rot_inv(rot, extT) - cross(wb, Iwb);
  let invITb = mat3_mul_vec(invI0, invI1, invI2, tb);
  let w1Raw = quat_rot(rot, wb + invITb * dt);
  let damp = select(1.0, exp(-angDamping * dt), angDamping > 0.0);
  let w1 = w1Raw * damp;
  let wq = quat_mul(vec4<f32>(w1, 0.0), rot);
  let r1 = quat_norm(rot + wq * (0.5 * dt));
  let posNew = x1 - quat_rot(r1, com);
  return RigidTransform(posNew, r1);
}

@compute @workgroup_size(64)
fn rigid_predict(@builtin(global_invocation_id) gid: vec3<u32>) {
  let b = gid.x;
  if (b >= params.numBodies) { return; }

  let pos = bodyPose[b * 2u].xyz;
  let rot = bodyPose[b * 2u + 1u];

  let mBase = b * 7u;
  let com = bodyMassProps[mBase].xyz;
  let i0 = bodyMassProps[mBase + 1u].xyz;
  let invMass = bodyMassProps[mBase + 1u].w;
  let i1 = bodyMassProps[mBase + 2u].xyz;
  let flags = bitcast<u32>(bodyMassProps[mBase + 2u].w);
  let i2 = bodyMassProps[mBase + 3u].xyz;
  let invI0 = bodyMassProps[mBase + 4u].xyz;
  let invI1 = bodyMassProps[mBase + 5u].xyz;
  let invI2 = bodyMassProps[mBase + 6u].xyz;

  if ((flags & 1u) != 0u || invMass == 0.0) {
    // Preserve kinematic bodyPosePrev from prior substep so coupling and finalize observe
    // caller-driven setTransform() motion; rigid_finalize advances bodyPosePrev after the substep.
    bodyInertiaPose[b * 2u] = vec4<f32>(pos, 0.0);
    bodyInertiaPose[b * 2u + 1u] = rot;
    return;
  }

  bodyPosePrev[b * 2u] = vec4<f32>(pos, 0.0);
  bodyPosePrev[b * 2u + 1u] = rot;

  let v0 = bodyVel[b * 2u];
  let v1 = bodyVel[b * 2u + 1u];
  let linVel = v0.xyz;
  let adaptScale = v0.w;
  let angVel = v1.xyz;
  let angDamp = v1.w;
  let extF = bodyExtWrench[b * 2u].xyz;
  let extT = bodyExtWrench[b * 2u + 1u].xyz;
  let grav = vec3<f32>(params.gravityX, params.gravityY, params.gravityZ);

  let inertiaTgt = integrate_body(pos, rot, linVel, angVel, extF, extT, com, i0, i1, i2, invMass, invI0, invI1, invI2, grav, angDamp, params.dt);
  bodyInertiaPose[b * 2u] = vec4<f32>(inertiaTgt.pos, 0.0);
  bodyInertiaPose[b * 2u + 1u] = inertiaTgt.rot;

  var guess = inertiaTgt;
  if (params.initMode == 1u) {
    guess = integrate_body(pos, rot, linVel, angVel, extF, extT, com, i0, i1, i2, invMass, invI0, invI1, invI2, grav * adaptScale, angDamp, params.dt);
  } else if (params.initMode == 0u) {
    guess = integrate_body(pos, rot, linVel, angVel, vec3<f32>(0.0), vec3<f32>(0.0), com, i0, i1, i2, invMass, invI0, invI1, invI2, vec3<f32>(0.0), angDamp, params.dt);
  }
  bodyPose[b * 2u] = vec4<f32>(guess.pos, 0.0);
  bodyPose[b * 2u + 1u] = guess.rot;
}
`,Yi=`// Rigid-body revolute joint angle_prev snapshot at substep start.
// Separate module so bind group layouts stay clean (4 storage buffers <= 8).

struct JointAngleParams {
  numJoints: u32,
  _p0: u32,
  _p1: u32,
  _p2: u32,
}

@group(0) @binding(0) var<uniform> jParams: JointAngleParams;
@group(0) @binding(1) var<storage, read> bodyPose: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> bodyPoseRest: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> jointMeta: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read_write> jointControl: array<vec4<f32>>;

const TWO_PI: f32 = 6.283185307179586;

fn quat_conj(q: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(-q.xyz, q.w);
}

fn quat_mul(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(
    a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  );
}

fn quat_to_rot_vec(qIn: vec4<f32>) -> vec3<f32> {
  let q = select(qIn, -qIn, qIn.w < 0.0);
  let vLen = length(q.xyz);
  if (vLen > 1e-12) {
    let angle = 2.0 * atan2(vLen, q.w);
    return (q.xyz / vLen) * angle;
  }
  return vec3<f32>(0.0);
}

@compute @workgroup_size(64)
fn rigid_update_joint_angles(@builtin(global_invocation_id) gid: vec3<u32>) {
  let j = gid.x;
  if (j >= jParams.numJoints) { return; }
  let m0 = jointMeta[j * 8u];
  let jType = bitcast<u32>(m0.x);
  let enabled = bitcast<u32>(m0.y);
  if (jType != 2u || enabled == 0u) { return; }

  let pIdx = bitcast<i32>(m0.z);
  let cIdx = bitcast<i32>(m0.w);
  let restAngle = jointMeta[j * 8u + 1u].w;
  let parentRot = jointMeta[j * 8u + 2u];
  let childRot = jointMeta[j * 8u + 4u];
  let axis = jointMeta[j * 8u + 5u].xyz;

  var pQ = vec4<f32>(0.0, 0.0, 0.0, 1.0);
  var pQRest = vec4<f32>(0.0, 0.0, 0.0, 1.0);
  if (pIdx >= 0) {
    let pu = u32(pIdx);
    pQ = bodyPose[pu * 2u + 1u];
    pQRest = bodyPoseRest[pu * 2u + 1u];
  }
  let cu = u32(cIdx);
  let cQ = bodyPose[cu * 2u + 1u];
  let cQRest = bodyPoseRest[cu * 2u + 1u];

  let qWp = quat_mul(pQ, parentRot);
  let qWc = quat_mul(cQ, childRot);
  let qWpRest = quat_mul(pQRest, parentRot);
  let qWcRest = quat_mul(cQRest, childRot);

  let qRel = quat_mul(quat_conj(qWp), qWc);
  let qRelRest = quat_mul(quat_conj(qWpRest), qWcRest);
  let qAlign = quat_mul(qRel, quat_conj(qRelRest));
  let kappa = quat_to_rot_vec(qAlign);

  let ctrl = jointControl[j];
  let rawAngle = dot(kappa, axis) + restAngle;
  let unwrapped = rawAngle + TWO_PI * round((ctrl.z - rawAngle) / TWO_PI);
  jointControl[j] = vec4<f32>(ctrl.x, ctrl.y, unwrapped, ctrl.w);
}
`,Xi=`// Rigid-body inertial force/torque evaluation + shape world-pose sync + rigid-vs-plane contact forces.
// Storage buffers: <= 5 per entry point (<= 8 WebGPU baseline limit).
// SPDX-FileCopyrightText: Copyright (c) 2026 The Newton Developers (upstream algorithms)
// SPDX-License-Identifier: Apache-2.0

struct RigidForceParams {
  dt: f32,
  invDt: f32,
  invDt2: f32,
  frictionSmooth: f32,
  numBodies: u32,
  numShapes: u32,
  numColliders: u32,
  _pad: u32,
}

@group(0) @binding(0) var<uniform> fParams: RigidForceParams;
@group(0) @binding(1) var<storage, read> bodyPose: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> bodyInertiaPose: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> bodyMassProps: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read_write> bodyForceTorque: array<vec4<f32>>;

fn quat_conj(q: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(-q.xyz, q.w);
}

fn quat_mul(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(
    a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  );
}

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn quat_to_rot_vec(qIn: vec4<f32>) -> vec3<f32> {
  let q = select(qIn, -qIn, qIn.w < 0.0);
  let vLen = length(q.xyz);
  if (vLen > 1e-12) {
    let angle = 2.0 * atan2(vLen, q.w);
    return (q.xyz / vLen) * angle;
  }
  return vec3<f32>(0.0);
}

@compute @workgroup_size(64)
fn rigid_inertia_force(@builtin(global_invocation_id) gid: vec3<u32>) {
  let b = gid.x;
  if (b >= fParams.numBodies) { return; }

  let mBase = b * 7u;
  let com = bodyMassProps[mBase].xyz;
  let mass = bodyMassProps[mBase].w;
  let i0 = bodyMassProps[mBase + 1u].xyz;
  let invMass = bodyMassProps[mBase + 1u].w;
  let i1 = bodyMassProps[mBase + 2u].xyz;
  let flags = bitcast<u32>(bodyMassProps[mBase + 2u].w);
  let i2 = bodyMassProps[mBase + 3u].xyz;

  if ((flags & 1u) != 0u || invMass == 0.0) {
    bodyForceTorque[b * 2u] = vec4<f32>(0.0);
    bodyForceTorque[b * 2u + 1u] = vec4<f32>(0.0);
    return;
  }

  let pos = bodyPose[b * 2u].xyz;
  let rot = bodyPose[b * 2u + 1u];
  let posStar = bodyInertiaPose[b * 2u].xyz;
  let rotStar = bodyInertiaPose[b * 2u + 1u];

  let comW = pos + quat_rot(rot, com);
  let comStar = posStar + quat_rot(rotStar, com);
  let f = (comStar - comW) * (mass * fParams.invDt2);

  let qDelta = quat_mul(quat_conj(rot), rotStar);
  let rv = quat_to_rot_vec(qDelta) * fParams.invDt2;
  let tauBody = vec3<f32>(dot(i0, rv), dot(i1, rv), dot(i2, rv));
  let tau = quat_rot(rot, tauBody);

  bodyForceTorque[b * 2u] = vec4<f32>(f, 0.0);
  bodyForceTorque[b * 2u + 1u] = vec4<f32>(tau, 0.0);
}
`,Ji=`// Plain-penalty joint force & torque evaluator for FIXED, BALL, REVOLUTE, PRISMATIC, DISTANCE joints.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).
// SPDX-FileCopyrightText: Copyright (c) 2026 The Newton Developers (upstream algorithms)
// SPDX-License-Identifier: Apache-2.0

struct JointForceParams {
  dt: f32,
  invDt: f32,
  numJoints: u32,
  _pad: u32,
}

@group(0) @binding(0) var<uniform> jParams: JointForceParams;
@group(0) @binding(1) var<storage, read> bodyPose: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> bodyPosePrev: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> bodyPoseRest: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> bodyMassProps: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> jointMeta: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read> jointControl: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> bodyForceTorqueAtomic: array<atomic<u32>>;

const TWO_PI: f32 = 6.283185307179586;

fn atomicAddF32(idx: u32, val: f32) {
  if (val == 0.0) { return; }
  var oldBits = atomicLoad(&bodyForceTorqueAtomic[idx]);
  loop {
    let newBits = bitcast<u32>(bitcast<f32>(oldBits) + val);
    let res = atomicCompareExchangeWeak(&bodyForceTorqueAtomic[idx], oldBits, newBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

fn addBodyWrench(bodyIdx: i32, f: vec3<f32>, tau: vec3<f32>) {
  if (bodyIdx < 0) { return; }
  let base = u32(bodyIdx) * 8u;
  atomicAddF32(base + 0u, f.x);
  atomicAddF32(base + 1u, f.y);
  atomicAddF32(base + 2u, f.z);
  atomicAddF32(base + 4u, tau.x);
  atomicAddF32(base + 5u, tau.y);
  atomicAddF32(base + 6u, tau.z);
}

fn quat_conj(q: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(-q.xyz, q.w);
}

fn quat_mul(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(
    a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  );
}

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn quat_to_rot_vec(qIn: vec4<f32>) -> vec3<f32> {
  let q = select(qIn, -qIn, qIn.w < 0.0);
  let vLen = length(q.xyz);
  if (vLen > 1e-12) {
    let angle = 2.0 * atan2(vLen, q.w);
    return (q.xyz / vLen) * angle;
  }
  return vec3<f32>(0.0);
}

fn quat_velocity(q: vec4<f32>, qPrev: vec4<f32>, invDt: f32) -> vec3<f32> {
  return quat_to_rot_vec(quat_mul(q, quat_conj(qPrev))) * invDt;
}

// Column-major mat3x3<f32> in WGSL: m[col][row], so m * v = m[0]*v.x + m[1]*v.y + m[2]*v.z
fn quat_to_mat3(q: vec4<f32>) -> mat3x3<f32> {
  let x = q.x; let y = q.y; let z = q.z; let w = q.w;
  let xx = x * x; let yy = y * y; let zz = z * z;
  let xy = x * y; let xz = x * z; let yz = y * z;
  let wx = w * x; let wy = w * y; let wz = w * z;
  return mat3x3<f32>(
    vec3<f32>(1.0 - 2.0 * (yy + zz), 2.0 * (xy + wz), 2.0 * (xz - wy)),
    vec3<f32>(2.0 * (xy - wz), 1.0 - 2.0 * (xx + zz), 2.0 * (yz + wx)),
    vec3<f32>(2.0 * (xz + wy), 2.0 * (yz - wx), 1.0 - 2.0 * (xx + yy)),
  );
}

fn skew_mat3(v: vec3<f32>) -> mat3x3<f32> {
  // Row 0: (0, -vz, vy), Row 1: (vz, 0, -vx), Row 2: (-vy, vx, 0)
  return mat3x3<f32>(
    vec3<f32>(0.0, v.z, -v.y),
    vec3<f32>(-v.z, 0.0, v.x),
    vec3<f32>(v.y, -v.x, 0.0),
  );
}

fn right_jac_inv(kappa: vec3<f32>) -> mat3x3<f32> {
  let theta = length(kappa);
  let K = skew_mat3(kappa);
  let K2 = K * K;
  var b = 1.0 / 12.0;
  if (theta >= 1e-4) {
    let halfTheta = 0.5 * theta;
    b = 1.0 / (theta * theta) - cos(halfTheta) / (2.0 * theta * sin(halfTheta));
  }
  let I = mat3x3<f32>(vec3<f32>(1.0, 0.0, 0.0), vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(0.0, 0.0, 1.0));
  return I + 0.5 * K + b * K2;
}

fn distance_beyond_range(len: f32, lower: f32, upper: f32) -> f32 {
  var nearest = len;
  if (upper >= 0.0) { nearest = min(nearest, upper); }
  return len - max(nearest, lower);
}

fn eval_scalar_drive_limit(
  q: f32,
  rate: f32,
  targetQ: f32,
  targetQd: f32,
  driveKe: f32,
  driveKd: f32,
  limitLower: f32,
  limitUpper: f32,
  limitKe: f32,
  limitKd: f32,
) -> f32 {
  var f = 0.0;
  if (driveKe > 0.0 || driveKd > 0.0) {
    f = f + driveKe * (q - targetQ) + driveKd * (rate - targetQd);
  }
  if (limitKe > 0.0) {
    if (limitLower > -1e20 && q < limitLower) {
      let limF = limitKe * (q - limitLower) + limitKd * rate;
      if (limF < 0.0) { f = f + limF; }
    } else if (limitUpper < 1e20 && q > limitUpper) {
      let limF = limitKe * (q - limitUpper) + limitKd * rate;
      if (limF > 0.0) { f = f + limF; }
    }
  }
  return f;
}

@compute @workgroup_size(64)
fn rigid_joint_forces(@builtin(global_invocation_id) gid: vec3<u32>) {
  let j = gid.x;
  if (j >= jParams.numJoints) { return; }

  let m0 = jointMeta[j * 8u];
  let jType = bitcast<u32>(m0.x);
  let enabled = bitcast<u32>(m0.y);
  if (enabled == 0u) { return; }
  let pIdx = bitcast<i32>(m0.z);
  let cIdx = bitcast<i32>(m0.w);

  let m1 = jointMeta[j * 8u + 1u];
  let pAnchor = m1.xyz;
  let restAngle = m1.w;
  let pJointRot = jointMeta[j * 8u + 2u];
  let m3 = jointMeta[j * 8u + 3u];
  let cAnchor = m3.xyz;
  let linearKe = m3.w;
  let cJointRot = jointMeta[j * 8u + 4u];
  let m5 = jointMeta[j * 8u + 5u];
  let axis = m5.xyz;
  let angularKe = m5.w;
  let m6 = jointMeta[j * 8u + 6u];
  let linearKd = m6.x;
  let angularKd = m6.y;
  let limitLower = m6.z;
  let limitUpper = m6.w;
  let m7 = jointMeta[j * 8u + 7u];
  let limitKe = m7.x;
  let limitKd = m7.y;
  let driveKe = m7.z;
  let driveKd = m7.w;
  let ctrl = jointControl[j];

  var pPos = vec3<f32>(0.0);
  var pRot = vec4<f32>(0.0, 0.0, 0.0, 1.0);
  var pPosPrev = vec3<f32>(0.0);
  var pRotPrev = vec4<f32>(0.0, 0.0, 0.0, 1.0);
  var pCom = vec3<f32>(0.0);
  if (pIdx >= 0) {
    let pu = u32(pIdx);
    pPos = bodyPose[pu * 2u].xyz;
    pRot = bodyPose[pu * 2u + 1u];
    pPosPrev = bodyPosePrev[pu * 2u].xyz;
    pRotPrev = bodyPosePrev[pu * 2u + 1u];
    pCom = bodyMassProps[pu * 7u].xyz;
  }

  let cu = u32(cIdx);
  let cPos = bodyPose[cu * 2u].xyz;
  let cRot = bodyPose[cu * 2u + 1u];
  let cPosPrev = bodyPosePrev[cu * 2u].xyz;
  let cRotPrev = bodyPosePrev[cu * 2u + 1u];
  let cCom = bodyMassProps[cu * 7u].xyz;

  let xWp = pPos + quat_rot(pRot, pAnchor);
  let qWp = quat_mul(pRot, pJointRot);
  let xWc = cPos + quat_rot(cRot, cAnchor);
  let qWc = quat_mul(cRot, cJointRot);

  let xWpPrev = pPosPrev + quat_rot(pRotPrev, pAnchor);
  let qWpPrev = quat_mul(pRotPrev, pJointRot);
  let xWcPrev = cPosPrev + quat_rot(cRotPrev, cAnchor);
  let qWcPrev = quat_mul(cRotPrev, cJointRot);

  let comWp = select(vec3<f32>(0.0), pPos + quat_rot(pRot, pCom), pIdx >= 0);
  let comWc = cPos + quat_rot(cRot, cCom);
  let rP = xWp - comWp;
  let rC = xWc - comWc;

  // DISTANCE joint (type == 4)
  if (jType == 4u) {
    let offset = xWc - xWp;
    let len = sqrt(dot(offset, offset) + 1e-24);
    let beyond = distance_beyond_range(len, limitLower, limitUpper);
    if (beyond == 0.0) { return; }
    var load = linearKe * beyond;
    if (linearKd > 0.0) {
      let offPrev = xWcPrev - xWpPrev;
      let lenPrev = sqrt(dot(offPrev, offPrev) + 1e-24);
      load = load + (linearKd * jParams.invDt) * (beyond - distance_beyond_range(lenPrev, limitLower, limitUpper));
    }
    let fP = offset * (load / len);
    addBodyWrench(pIdx, fP, cross(rP, fP));
    addBodyWrench(cIdx, -fP, cross(rC, -fP));
    return;
  }

  let C = xWc - xWp;
  let dCdt = (C - (xWcPrev - xWpPrev)) * jParams.invDt;

  var fAttach = vec3<f32>(0.0);
  if (jType == 3u) {
    // PRISMATIC: project perpendicular to world axis
    let axisW = quat_rot(qWp, axis);
    let dAlong = dot(C, axisW);
    let cPerp = C - axisW * dAlong;
    if (linearKe > 0.0 || linearKd > 0.0) {
      fAttach = cPerp * linearKe;
      if (linearKd > 0.0) {
        let dPerp = dCdt - axisW * dot(dCdt, axisW);
        fAttach = fAttach + dPerp * linearKd;
      }
    }
    let ddDt = dot(dCdt, axisW);
    let fScalar = eval_scalar_drive_limit(dAlong, ddDt, ctrl.x, ctrl.y, driveKe, driveKd, limitLower, limitUpper, limitKe, limitKd);
    fAttach = fAttach + axisW * fScalar;
  } else {
    // FIXED, BALL, REVOLUTE: isotropic 3D anchor constraint
    if (linearKe > 0.0 || linearKd > 0.0) {
      fAttach = C * linearKe + dCdt * linearKd;
    }
  }

  var tauP = cross(rP, fAttach);
  var tauC = cross(rC, -fAttach);

  // Angular constraints (FIXED=0, REVOLUTE=2, PRISMATIC=3)
  if (jType != 1u) {
    var pRotRest = vec4<f32>(0.0, 0.0, 0.0, 1.0);
    if (pIdx >= 0) {
      pRotRest = bodyPoseRest[u32(pIdx) * 2u + 1u];
    }
    let cRotRest = bodyPoseRest[cu * 2u + 1u];
    let qWpRest = quat_mul(pRotRest, pJointRot);
    let qWcRest = quat_mul(cRotRest, cJointRot);

    let qRel = quat_mul(quat_conj(qWp), qWc);
    let qRelRest = quat_mul(quat_conj(qWpRest), qWcRest);
    var qAlign = quat_mul(qRel, quat_conj(qRelRest));
    if (qAlign.w < 0.0) { qAlign = -qAlign; }
    let kappa = quat_to_rot_vec(qAlign);

    let jrInv = right_jac_inv(kappa);
    let jWorld = quat_to_mat3(qWp) * (quat_to_mat3(qAlign) * transpose(jrInv));
    let omegaP = quat_velocity(qWp, qWpPrev, jParams.invDt);
    let omegaC = quat_velocity(qWc, qWcPrev, jParams.invDt);
    let dKappaDt = transpose(jWorld) * (omegaC - omegaP);

    var tauAngP = vec3<f32>(0.0);
    if (jType == 2u) {
      // REVOLUTE: constrain perpendicular to local axis + optional drive/limits
      let ka = dot(kappa, axis);
      let kPerp = kappa - axis * ka;
      var fLocal = kPerp * angularKe;
      if (angularKd > 0.0) {
        let dkPerp = dKappaDt - axis * dot(dKappaDt, axis);
        fLocal = fLocal + dkPerp * angularKd;
      }
      tauAngP = jWorld * fLocal;

      let hasDrive = (driveKe > 0.0 || driveKd > 0.0);
      let hasLimits = (limitKe > 0.0 && (limitLower > -1e20 || limitUpper < 1e20));
      if (hasDrive || hasLimits) {
        let rawAngle = ka + restAngle;
        let thetaAbs = rawAngle + TWO_PI * round((ctrl.z - rawAngle) / TWO_PI);
        let dThetaDt = dot(dKappaDt, axis);
        let fScalar = eval_scalar_drive_limit(thetaAbs, dThetaDt, ctrl.x, ctrl.y, driveKe, driveKd, limitLower, limitUpper, limitKe, limitKd);
        tauAngP = tauAngP + (jWorld * axis) * fScalar;
      }
    } else {
      // FIXED or PRISMATIC: lock all 3 angular DOFs
      var fLocal = kappa * angularKe;
      if (angularKd > 0.0) {
        fLocal = fLocal + dKappaDt * angularKd;
      }
      tauAngP = jWorld * fLocal;
    }

    tauP = tauP + tauAngP;
    tauC = tauC - tauAngP;
  }

  addBodyWrench(pIdx, fAttach, tauP);
  addBodyWrench(cIdx, -fAttach, tauC);
}
`,Zi=`// Sync dynamic rigid primitive shapes to world-space poses for plane contacts,
// two-way deformable coupling, and future rigid-rigid narrowphase.
// Storage buffers: 5 (<= 8 WebGPU baseline limit).

struct SyncShapeParams {
  numShapes: u32,
  _p0: u32,
  _p1: u32,
  _p2: u32,
}

@group(0) @binding(0) var<uniform> sParams: SyncShapeParams;
@group(0) @binding(1) var<storage, read> bodyPose: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> bodyPosePrev: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> bodyMassProps: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> rigidShapes: array<vec4<f32>>; // 4 vec4s/shape
// Output: 6 vec4s/shape:
//   [0] curPos.xyz, bitcast(bodyIdx)
//   [1] curRot.xyzw
//   [2] prevPos.xyz, bitcast(shapeType | (kinematic << 8))
//   [3] prevRot.xyzw
//   [4] comW.xyz, friction
//   [5] extents.xyz, margin (and ke/kd copied in [6] -> let's use 7 vec4s/shape so plane contacts need only 1 buffer!)
@group(0) @binding(5) var<storage, read_write> shapeWorld: array<vec4<f32>>;

fn quat_mul(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(
    a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  );
}

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

@compute @workgroup_size(64)
fn rigid_sync_shapes(@builtin(global_invocation_id) gid: vec3<u32>) {
  let s = gid.x;
  if (s >= sParams.numShapes) { return; }

  let inBase = s * 4u;
  let m0 = rigidShapes[inBase + 0u];
  let m1 = rigidShapes[inBase + 1u];
  let m2 = rigidShapes[inBase + 2u];
  let m3 = rigidShapes[inBase + 3u];

  let bodyIdx = bitcast<u32>(m0.x);
  let shapeType = bitcast<u32>(m0.y);
  let friction = m0.z;
  let margin = m0.w;
  let localPos = m1.xyz;
  let ke = m1.w;
  let localRot = m2;
  let extents = m3.xyz;
  let kd = m3.w;

  let bPos = bodyPose[bodyIdx * 2u].xyz;
  let bRot = bodyPose[bodyIdx * 2u + 1u];
  let bPosPrev = bodyPosePrev[bodyIdx * 2u].xyz;
  let bRotPrev = bodyPosePrev[bodyIdx * 2u + 1u];
  let comLocal = bodyMassProps[bodyIdx * 7u].xyz;
  let bodyFlags = bitcast<u32>(bodyMassProps[bodyIdx * 7u + 2u].w);
  let colFilter = bodyMassProps[bodyIdx * 7u + 3u].w;
  let isKin = bodyFlags & 1u;

  let curPos = bPos + quat_rot(bRot, localPos);
  let curRot = quat_mul(bRot, localRot);
  let prevPos = bPosPrev + quat_rot(bRotPrev, localPos);
  let prevRot = quat_mul(bRotPrev, localRot);
  let comW = bPos + quat_rot(bRot, comLocal);

  let outBase = s * 7u;
  shapeWorld[outBase + 0u] = vec4<f32>(curPos, bitcast<f32>(bodyIdx));
  shapeWorld[outBase + 1u] = curRot;
  shapeWorld[outBase + 2u] = vec4<f32>(prevPos, bitcast<f32>(shapeType | (isKin << 8u)));
  shapeWorld[outBase + 3u] = prevRot;
  shapeWorld[outBase + 4u] = vec4<f32>(comW, friction);
  shapeWorld[outBase + 5u] = vec4<f32>(extents, margin);
  shapeWorld[outBase + 6u] = vec4<f32>(ke, kd, colFilter, 0.0);
}
`,es=`// Dynamic rigid primitive shapes vs static/kinematic plane colliders.
// Quadratic penalty (N = ke * pen) + approach damping + isotropic Coulomb friction.
// Storage buffers: 3 (<= 8 WebGPU baseline limit).
// SPDX-FileCopyrightText: Copyright (c) 2026 The Newton Developers (upstream algorithms)
// SPDX-License-Identifier: Apache-2.0

struct RigidPlaneParams {
  invDt: f32,
  frictionSmooth: f32,
  numShapes: u32,
  numColliders: u32,
}

struct AnalyticCollider {
  info: vec4<f32>,
  p0: vec4<f32>,
  p1: vec4<f32>,
  prevP0: vec4<f32>,
  prevP1: vec4<f32>,
  quat: vec4<f32>,
  prevQuat: vec4<f32>,
}

@group(0) @binding(0) var<uniform> pParams: RigidPlaneParams;
@group(0) @binding(1) var<storage, read> shapeWorld: array<vec4<f32>>; // 7 vec4s/shape
@group(0) @binding(2) var<storage, read> colliders: array<AnalyticCollider>;
@group(0) @binding(3) var<storage, read_write> bodyForceTorqueAtomic: array<atomic<u32>>;

fn atomicAddF32(idx: u32, val: f32) {
  if (val == 0.0) { return; }
  var oldBits = atomicLoad(&bodyForceTorqueAtomic[idx]);
  loop {
    let newBits = bitcast<u32>(bitcast<f32>(oldBits) + val);
    let res = atomicCompareExchangeWeak(&bodyForceTorqueAtomic[idx], oldBits, newBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn friction_force(mu: f32, load: f32, n: vec3<f32>, rel: vec3<f32>, eps: f32) -> vec3<f32> {
  let t = rel - dot(rel, n) * n;
  let dist = length(t);
  if (dist <= 0.0 || mu <= 0.0 || load <= 0.0) { return vec3<f32>(0.0); }
  var mag = mu * load;
  if (dist < eps && eps > 0.0) {
    let r = dist / eps;
    mag = mag * r * (2.0 - r);
  }
  return t * (-mag / dist);
}

struct WrenchAcc {
  f: vec3<f32>,
  tau: vec3<f32>,
}

fn eval_pt_plane(
  localPt: vec3<f32>,
  radius: f32,
  curPos: vec3<f32>, curRot: vec4<f32>,
  prevPos: vec3<f32>, prevRot: vec4<f32>,
  comW: vec3<f32>,
  n: vec3<f32>, offset: f32, planeDisp: vec3<f32>,
  ke: f32, kd: f32, mu: f32, margin: f32,
  invDt: f32, eps: f32,
) -> WrenchAcc {
  let ptW = curPos + quat_rot(curRot, localPt);
  let sep = dot(ptW, n) - offset - radius - margin;
  let pen = -sep;
  if (pen <= 0.0) { return WrenchAcc(vec3<f32>(0.0), vec3<f32>(0.0)); }
  let load = ke * pen;
  let ptWPrev = prevPos + quat_rot(prevRot, localPt);
  let surfOff = n * (-radius);
  let xSurf = ptW + surfOff;
  let xSurfPrev = ptWPrev + surfOff;
  let rel = (xSurf - xSurfPrev) - planeDisp;
  let approach = dot(rel, n) * invDt;
  var fNormMag = load;
  if (kd > 0.0 && approach < 0.0) {
    fNormMag = fNormMag - kd * approach;
  }
  let fN = n * fNormMag;
  let fT = friction_force(mu, load, n, rel, eps);
  let fTot = fN + fT;
  let tau = cross(ptW - comW, fN) + cross(xSurf - comW, fT);
  return WrenchAcc(fTot, tau);
}

@compute @workgroup_size(64)
fn rigid_plane_contacts(@builtin(global_invocation_id) gid: vec3<u32>) {
  let s = gid.x;
  if (s >= pParams.numShapes || pParams.numColliders == 0u) { return; }

  let base = s * 7u;
  let w0 = shapeWorld[base + 0u];
  let curPos = w0.xyz;
  let bodyIdx = bitcast<u32>(w0.w);
  let curRot = shapeWorld[base + 1u];
  let w2 = shapeWorld[base + 2u];
  let prevPos = w2.xyz;
  let packed = bitcast<u32>(w2.w);
  let shapeType = packed & 0xffu;
  let isKin = (packed >> 8u) & 1u;
  if (isKin != 0u) { return; }

  let prevRot = shapeWorld[base + 3u];
  let w4 = shapeWorld[base + 4u];
  let comW = w4.xyz;
  let shFric = w4.w;
  let w5 = shapeWorld[base + 5u];
  let extents = w5.xyz;
  let margin = w5.w;
  let w6 = shapeWorld[base + 6u];
  let ke = w6.x;
  let kd = w6.y;
  let shFilt = bitcast<u32>(w6.z);
  let shGrp = shFilt & 0xffffu;
  let shMsk = (shFilt >> 16u) & 0xffffu;

  var sumF = vec3<f32>(0.0);
  var sumT = vec3<f32>(0.0);

  for (var cIdx = 0u; cIdx < pParams.numColliders; cIdx = cIdx + 1u) {
    let col = colliders[cIdx];
    if (col.info.y < 0.5) { continue; }
    let ctype = u32(col.info.x + 0.5);
    if (ctype != 0u) { continue; } // planes only
    let colFilt = bitcast<u32>(col.p0.w);
    let colGrp = colFilt & 0xffffu;
    let colMsk = (colFilt >> 16u) & 0xffffu;
    if ((colGrp & shMsk) == 0u || (shGrp & colMsk) == 0u) { continue; }

    let n = col.p0.xyz;
    let offset = col.p1.x;
    let planeDisp = n * (col.p1.x - col.prevP1.x);
    let mu = 0.5 * (shFric + col.info.z);

    if (shapeType == 0u) {
      // Sphere
      let r = eval_pt_plane(vec3<f32>(0.0), extents.x, curPos, curRot, prevPos, prevRot, comW, n, offset, planeDisp, ke, kd, mu, margin, pParams.invDt, pParams.frictionSmooth);
      sumF = sumF + r.f; sumT = sumT + r.tau;
    } else if (shapeType == 2u) {
      // Capsule along local Y
      let r0 = eval_pt_plane(vec3<f32>(0.0, -extents.y, 0.0), extents.x, curPos, curRot, prevPos, prevRot, comW, n, offset, planeDisp, ke, kd, mu, margin, pParams.invDt, pParams.frictionSmooth);
      let r1 = eval_pt_plane(vec3<f32>(0.0, extents.y, 0.0), extents.x, curPos, curRot, prevPos, prevRot, comW, n, offset, planeDisp, ke, kd, mu, margin, pParams.invDt, pParams.frictionSmooth);
      sumF = sumF + r0.f + r1.f; sumT = sumT + r0.tau + r1.tau;
    } else {
      // Box: 8 corners
      let hx = extents.x; let hy = extents.y; let hz = extents.z;
      for (var bit = 0u; bit < 8u; bit = bit + 1u) {
        let sx = select(-1.0, 1.0, (bit & 1u) != 0u);
        let sy = select(-1.0, 1.0, (bit & 2u) != 0u);
        let sz = select(-1.0, 1.0, (bit & 4u) != 0u);
        let r = eval_pt_plane(vec3<f32>(sx * hx, sy * hy, sz * hz), 0.0, curPos, curRot, prevPos, prevRot, comW, n, offset, planeDisp, ke, kd, mu, margin, pParams.invDt, pParams.frictionSmooth);
        sumF = sumF + r.f; sumT = sumT + r.tau;
      }
    }
  }

  let outBase = bodyIdx * 8u;
  atomicAddF32(outBase + 0u, sumF.x);
  atomicAddF32(outBase + 1u, sumF.y);
  atomicAddF32(outBase + 2u, sumF.z);
  atomicAddF32(outBase + 4u, sumT.x);
  atomicAddF32(outBase + 5u, sumT.y);
  atomicAddF32(outBase + 6u, sumT.z);
}
`,Xn=`// Rigid-rigid & rigid-analytic broadphase pair generation + indirect dispatch setup.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).
// SPDX-FileCopyrightText: Copyright (c) 2026 The Newton Developers (upstream algorithms)
// SPDX-License-Identifier: Apache-2.0

struct RigidBroadphaseParams {
  numShapes: u32,
  numColliders: u32,
  pairCap: u32,
  contactCap: u32,
  queryGap: f32,
  _p0: f32,
  _p1: f32,
  _p2: f32,
}

struct AnalyticCollider {
  info: vec4<f32>,
  p0: vec4<f32>,
  p1: vec4<f32>,
  prevP0: vec4<f32>,
  prevP1: vec4<f32>,
  quat: vec4<f32>,
  prevQuat: vec4<f32>,
}

struct Aabb {
  bMin: vec3<f32>,
  bMax: vec3<f32>,
}

@group(0) @binding(0) var<uniform> bp: RigidBroadphaseParams;
@group(0) @binding(1) var<storage, read> shapeWorld: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> colliders: array<AnalyticCollider>;
@group(0) @binding(3) var<storage, read> excludedRowPtr: array<u32>;
@group(0) @binding(4) var<storage, read> excludedColIdx: array<u32>;
@group(0) @binding(5) var<storage, read_write> candidatePairs: array<vec2<u32>>;
// rigidContactMeta[0] = numPairs (per substep)
// rigidContactMeta[1] = numContacts (per substep)
// rigidContactMeta[2] = pairOverflow (sticky until cleared by CPU)
// rigidContactMeta[3] = contactOverflow (sticky until cleared by CPU)
@group(0) @binding(6) var<storage, read_write> rigidContactMeta: array<atomic<u32>>;
// rigidIndirectArgs[0..2] = narrowphase dispatch (x, y, z)
// rigidIndirectArgs[4..6] = contactsEval dispatch (x, y, z)
@group(0) @binding(7) var<storage, read_write> rigidIndirectArgs: array<u32>;

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn shape_aabb(shapeType: u32, pos: vec3<f32>, rot: vec4<f32>, ext: vec3<f32>, pad: f32) -> Aabb {
  if (shapeType == 0u) {
    let r = vec3<f32>(ext.x + pad);
    return Aabb(pos - r, pos + r);
  }
  if (shapeType == 2u) {
    let ax = quat_rot(rot, vec3<f32>(0.0, 1.0, 0.0));
    let half = abs(ax) * ext.y + vec3<f32>(ext.x + pad);
    return Aabb(pos - half, pos + half);
  }
  let ax = quat_rot(rot, vec3<f32>(1.0, 0.0, 0.0));
  let ay = quat_rot(rot, vec3<f32>(0.0, 1.0, 0.0));
  let az = quat_rot(rot, vec3<f32>(0.0, 0.0, 1.0));
  let half = abs(ax) * ext.x + abs(ay) * ext.y + abs(az) * ext.z + vec3<f32>(pad);
  return Aabb(pos - half, pos + half);
}

fn aabb_overlap(a: Aabb, b: Aabb) -> bool {
  return all(a.bMin <= b.bMax) && all(a.bMax >= b.bMin);
}

fn is_body_pair_excluded(b0: u32, b1: u32) -> bool {
  let start = excludedRowPtr[b0];
  let end = excludedRowPtr[b0 + 1u];
  for (var k = start; k < end; k = k + 1u) {
    if (excludedColIdx[k] == b1) { return true; }
  }
  return false;
}

@compute @workgroup_size(1)
fn rigid_broadphase_clear() {
  atomicStore(&rigidContactMeta[0], 0u);
  atomicStore(&rigidContactMeta[1], 0u);
  rigidIndirectArgs[0] = 0u;
  rigidIndirectArgs[1] = 1u;
  rigidIndirectArgs[2] = 1u;
  rigidIndirectArgs[3] = 0u;
  rigidIndirectArgs[4] = 0u;
  rigidIndirectArgs[5] = 1u;
  rigidIndirectArgs[6] = 1u;
  rigidIndirectArgs[7] = 0u;
}

@compute @workgroup_size(8, 8)
fn rigid_broadphase_shapes(@builtin(global_invocation_id) gid: vec3<u32>) {
  let s0 = gid.x;
  let s1 = gid.y;
  if (s0 >= s1 || s1 >= bp.numShapes) { return; }

  let base0 = s0 * 7u;
  let base1 = s1 * 7u;
  let w00 = shapeWorld[base0 + 0u];
  let w10 = shapeWorld[base1 + 0u];
  let b0 = bitcast<u32>(w00.w);
  let b1 = bitcast<u32>(w10.w);
  if (b0 == b1) { return; }

  let packed0 = bitcast<u32>(shapeWorld[base0 + 2u].w);
  let packed1 = bitcast<u32>(shapeWorld[base1 + 2u].w);
  let kin0 = (packed0 >> 8u) & 1u;
  let kin1 = (packed1 >> 8u) & 1u;
  if (kin0 != 0u && kin1 != 0u) { return; }

  let filt0 = bitcast<u32>(shapeWorld[base0 + 6u].z);
  let filt1 = bitcast<u32>(shapeWorld[base1 + 6u].z);
  let grp0 = filt0 & 0xffffu;
  let msk0 = (filt0 >> 16u) & 0xffffu;
  let grp1 = filt1 & 0xffffu;
  let msk1 = (filt1 >> 16u) & 0xffffu;
  if ((grp0 & msk1) == 0u || (grp1 & msk0) == 0u) { return; }

  if (is_body_pair_excluded(b0, b1)) { return; }

  let halfGap = 0.5 * bp.queryGap;
  let t0 = packed0 & 0xffu;
  let t1 = packed1 & 0xffu;
  let rot0 = shapeWorld[base0 + 1u];
  let rot1 = shapeWorld[base1 + 1u];
  let extM0 = shapeWorld[base0 + 5u];
  let extM1 = shapeWorld[base1 + 5u];

  let ab0 = shape_aabb(t0, w00.xyz, rot0, extM0.xyz, extM0.w + halfGap);
  let ab1 = shape_aabb(t1, w10.xyz, rot1, extM1.xyz, extM1.w + halfGap);
  if (!aabb_overlap(ab0, ab1)) { return; }

  let slot = atomicAdd(&rigidContactMeta[0], 1u);
  if (slot < bp.pairCap) {
    candidatePairs[slot] = vec2<u32>(s0, s1);
  } else {
    atomicAdd(&rigidContactMeta[2], 1u);
  }
}

@compute @workgroup_size(64)
fn rigid_broadphase_colliders(@builtin(global_invocation_id) gid: vec3<u32>) {
  let total = bp.numColliders * bp.numShapes;
  let idx = gid.x;
  if (idx >= total || bp.numShapes == 0u || bp.numColliders == 0u) { return; }

  let cIdx = idx / bp.numShapes;
  let s = idx - cIdx * bp.numShapes;

  let col = colliders[cIdx];
  let cType = u32(col.info.x + 0.5);
  let enabled = col.info.y > 0.5;
  if (!enabled || cType == 0u) { return; } // skip disabled and planes (handled by rigidPlaneContacts)

  let base = s * 7u;
  let packed = bitcast<u32>(shapeWorld[base + 2u].w);
  let isKin = (packed >> 8u) & 1u;
  if (isKin != 0u) { return; }

  let colFilt = bitcast<u32>(col.p0.w);
  let shFilt = bitcast<u32>(shapeWorld[base + 6u].z);
  let colGrp = colFilt & 0xffffu;
  let colMsk = (colFilt >> 16u) & 0xffffu;
  let shGrp = shFilt & 0xffffu;
  let shMsk = (shFilt >> 16u) & 0xffffu;
  if ((colGrp & shMsk) == 0u || (shGrp & colMsk) == 0u) { return; }

  let halfGap = 0.5 * bp.queryGap;
  var colAb: Aabb;
  if (cType == 1u) {
    // Sphere
    let r = vec3<f32>(col.info.w + halfGap);
    colAb = Aabb(col.p0.xyz - r, col.p0.xyz + r);
  } else if (cType == 2u) {
    // Capsule
    let r = vec3<f32>(col.info.w + halfGap);
    colAb = Aabb(min(col.p0.xyz, col.p1.xyz) - r, max(col.p0.xyz, col.p1.xyz) + r);
  } else if (cType == 3u) {
    // Box
    colAb = shape_aabb(1u, col.p0.xyz, col.quat, col.p1.xyz, halfGap);
  } else {
    // Cylinder (type == 4) bounded by box [radius, halfHeight, radius]
    let cylExt = vec3<f32>(col.info.w, col.p1.x, col.info.w);
    colAb = shape_aabb(1u, col.p0.xyz, col.quat, cylExt, halfGap);
  }

  let shType = packed & 0xffu;
  let shPos = shapeWorld[base + 0u].xyz;
  let shRot = shapeWorld[base + 1u];
  let extM = shapeWorld[base + 5u];
  let shAb = shape_aabb(shType, shPos, shRot, extM.xyz, extM.w + halfGap);
  if (!aabb_overlap(colAb, shAb)) { return; }

  let slot = atomicAdd(&rigidContactMeta[0], 1u);
  if (slot < bp.pairCap) {
    candidatePairs[slot] = vec2<u32>(0x80000000u | cIdx, s);
  } else {
    atomicAdd(&rigidContactMeta[2], 1u);
  }
}

@compute @workgroup_size(1)
fn rigid_broadphase_finalize() {
  let nPairs = min(atomicLoad(&rigidContactMeta[0]), bp.pairCap);
  rigidIndirectArgs[0] = (nPairs + 63u) / 64u;
  rigidIndirectArgs[1] = 1u;
  rigidIndirectArgs[2] = 1u;
}
`,ta=`// Exact WGSL narrowphase for all 6 rigid primitive pairs ({sphere, box, capsule})
// plus rigid-vs-analytic ({sphere, capsule, box, cylinder}) colliders.
// Mirrors \`src/core/cpu/rigidContacts.ts\` 1:1.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).
// SPDX-FileCopyrightText: Copyright (c) 2026 The Newton Developers (upstream algorithms)
// SPDX-License-Identifier: Apache-2.0

struct RigidNarrowphaseParams {
  pairCap: u32,
  contactCap: u32,
  queryGap: f32,
  _p0: f32,
}

struct AnalyticCollider {
  info: vec4<f32>,
  p0: vec4<f32>,
  p1: vec4<f32>,
  prevP0: vec4<f32>,
  prevP1: vec4<f32>,
  quat: vec4<f32>,
  prevQuat: vec4<f32>,
}

struct RawContact {
  p0W: vec3<f32>,
  p1W: vec3<f32>,
  normal: vec3<f32>,
}

struct RawList {
  count: u32,
  items: array<RawContact, 4>,
}

@group(0) @binding(0) var<uniform> np: RigidNarrowphaseParams;
@group(0) @binding(1) var<storage, read> shapeWorld: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> bodyPose: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> colliders: array<AnalyticCollider>;
@group(0) @binding(4) var<storage, read> candidatePairs: array<vec2<u32>>;
// Output: 6 vec4<f32> per contact (96 bytes)
@group(0) @binding(5) var<storage, read_write> rigidContacts: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> rigidContactMeta: array<atomic<u32>>;
@group(0) @binding(7) var<storage, read_write> rigidIndirectArgs: array<u32>;

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn quat_rot_inv(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v - q.w * t + cross(q.xyz, t);
}

fn transform_pt(pos: vec3<f32>, rot: vec4<f32>, p: vec3<f32>) -> vec3<f32> {
  return pos + quat_rot(rot, p);
}

fn inv_transform_pt(pos: vec3<f32>, rot: vec4<f32>, pW: vec3<f32>) -> vec3<f32> {
  return quat_rot_inv(rot, pW - pos);
}

fn normalize_or(v: vec3<f32>, fallback: vec3<f32>) -> vec3<f32> {
  let l = length(v);
  if (l > 1e-7) { return v / l; }
  return fallback;
}

fn any_perp(u: vec3<f32>) -> vec3<f32> {
  let refV = select(vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(1.0, 0.0, 0.0), abs(u.x) < 0.8);
  return normalize_or(cross(u, refV), vec3<f32>(0.0, 1.0, 0.0));
}

fn quat_from_to_unit_y(dir: vec3<f32>) -> vec4<f32> {
  let d = dir.y;
  if (d > 1.0 - 1e-6) { return vec4<f32>(0.0, 0.0, 0.0, 1.0); }
  if (d < -1.0 + 1e-6) { return vec4<f32>(1.0, 0.0, 0.0, 0.0); }
  let q = vec4<f32>(dir.z, 0.0, -dir.x, 1.0 + d);
  return q / length(q);
}

fn vec3_get(v: vec3<f32>, idx: u32) -> f32 {
  if (idx == 0u) { return v.x; }
  if (idx == 1u) { return v.y; }
  return v.z;
}

fn vec3_set(v: vec3<f32>, idx: u32, val: f32) -> vec3<f32> {
  var r = v;
  if (idx == 0u) { r.x = val; }
  else if (idx == 1u) { r.y = val; }
  else { r.z = val; }
  return r;
}

fn push_raw(list: ptr<function, RawList>, p0W: vec3<f32>, p1W: vec3<f32>, n: vec3<f32>) {
  let idx = (*list).count;
  if (idx < 4u) {
    (*list).items[idx] = RawContact(p0W, p1W, n);
    (*list).count = idx + 1u;
  }
}

struct SegSegResult {
  c1: vec3<f32>,
  c2: vec3<f32>,
}

fn closest_pts_segments(p1: vec3<f32>, q1: vec3<f32>, p2: vec3<f32>, q2: vec3<f32>) -> SegSegResult {
  let d1 = q1 - p1;
  let d2 = q2 - p2;
  let r = p1 - p2;
  let a = dot(d1, d1);
  let e = dot(d2, d2);
  let f = dot(d2, r);
  let eps = 1e-12;

  var s = 0.0;
  var t = 0.0;
  if (a <= eps && e <= eps) {
    return SegSegResult(p1, p2);
  }
  if (a <= eps) {
    s = 0.0;
    t = clamp(f / e, 0.0, 1.0);
  } else {
    let c = dot(d1, r);
    if (e <= eps) {
      t = 0.0;
      s = clamp(-c / a, 0.0, 1.0);
    } else {
      let b = dot(d1, d2);
      let denom = a * e - b * b;
      if (denom > 1e-12) {
        s = clamp((b * f - c * e) / denom, 0.0, 1.0);
      } else {
        s = 0.0;
      }
      t = (b * s + f) / e;
      if (t < 0.0) {
        t = 0.0;
        s = clamp(-c / a, 0.0, 1.0);
      } else if (t > 1.0) {
        t = 1.0;
        s = clamp((b - c) / a, 0.0, 1.0);
      }
    }
  }
  return SegSegResult(p1 + d1 * s, p2 + d2 * t);
}

struct SegAabbResult {
  t: f32,
  segPt: vec3<f32>,
  boxPt: vec3<f32>,
  distSq: f32,
}

fn closest_pt_seg_aabb(a: vec3<f32>, b: vec3<f32>, h: vec3<f32>) -> SegAabbResult {
  let d = b - a;
  var breaks: array<f32, 8>;
  var nBreaks = 2u;
  breaks[0] = 0.0;
  breaks[1] = 1.0;

  for (var k = 0u; k < 3u; k = k + 1u) {
    let dk = vec3_get(d, k);
    if (abs(dk) > 1e-12) {
      let ak = vec3_get(a, k);
      let hk = vec3_get(h, k);
      let tLo = (-hk - ak) / dk;
      if (tLo > 0.0 && tLo < 1.0) {
        breaks[nBreaks] = tLo;
        nBreaks = nBreaks + 1u;
      }
      let tHi = (hk - ak) / dk;
      if (tHi > 0.0 && tHi < 1.0) {
        breaks[nBreaks] = tHi;
        nBreaks = nBreaks + 1u;
      }
    }
  }
  // Insertion sort (nBreaks <= 8)
  for (var i = 1u; i < nBreaks; i = i + 1u) {
    let key = breaks[i];
    var j = i;
    while (j > 0u && breaks[j - 1u] > key) {
      breaks[j] = breaks[j - 1u];
      j = j - 1u;
    }
    breaks[j] = key;
  }

  var bestT = 0.0;
  var bestD2 = 1e30;

  // Test endpoints
  for (var e = 0u; e < 2u; e = e + 1u) {
    let tc = f32(e);
    let p = a + d * tc;
    let c = clamp(p, -h, h);
    let diff = p - c;
    let d2 = dot(diff, diff);
    if (d2 < bestD2) {
      bestD2 = d2;
      bestT = tc;
    }
  }

  // Test exact quadratic minimum on each interval
  for (var i = 0u; i + 1u < nBreaks; i = i + 1u) {
    let t0 = breaks[i];
    let t1 = breaks[i + 1u];
    if (t1 - t0 <= 1e-12) { continue; }
    let tMid = 0.5 * (t0 + t1);
    var alpha = 0.0;
    var beta = 0.0;
    for (var k = 0u; k < 3u; k = k + 1u) {
      let ak = vec3_get(a, k);
      let dk = vec3_get(d, k);
      let hk = vec3_get(h, k);
      let pm = ak + dk * tMid;
      if (pm < -hk) {
        alpha = alpha + dk * dk;
        beta = beta + dk * (ak + hk);
      } else if (pm > hk) {
        alpha = alpha + dk * dk;
        beta = beta + dk * (ak - hk);
      }
    }
    let tc = select(tMid, clamp(-beta / alpha, t0, t1), alpha > 1e-14);
    let p = a + d * tc;
    let c = clamp(p, -h, h);
    let diff = p - c;
    let d2 = dot(diff, diff);
    if (d2 < bestD2) {
      bestD2 = d2;
      bestT = tc;
    }
  }

  let segPt = a + d * bestT;
  let boxPt = clamp(segPt, -h, h);
  return SegAabbResult(bestT, segPt, boxPt, bestD2);
}

struct Clip2DResult {
  ok: bool,
  t0: f32,
  t1: f32,
}

fn clip_seg_2d(u0: f32, v0: f32, du: f32, dv: f32, hu: f32, hv: f32) -> Clip2DResult {
  var t0 = 0.0;
  var t1 = 1.0;
  var ps = array<f32, 4>(-du, du, -dv, dv);
  var qs = array<f32, 4>(u0 + hu, hu - u0, v0 + hv, hv - v0);
  for (var i = 0u; i < 4u; i = i + 1u) {
    let p = ps[i];
    let q = qs[i];
    if (abs(p) < 1e-12) {
      if (q < 0.0) { return Clip2DResult(false, 0.0, 0.0); }
    } else {
      let r = q / p;
      if (p < 0.0) {
        if (r > t1) { return Clip2DResult(false, 0.0, 0.0); }
        if (r > t0) { t0 = r; }
      } else {
        if (r < t0) { return Clip2DResult(false, 0.0, 0.0); }
        if (r < t1) { t1 = r; }
      }
    }
  }
  return Clip2DResult(t0 <= t1, t0, t1);
}

fn narrow_sphere_sphere(
  pos0: vec3<f32>, r0: f32,
  pos1: vec3<f32>, r1: f32,
  pad: f32,
  out: ptr<function, RawList>,
) {
  let diff = pos1 - pos0;
  let dist = length(diff);
  if (dist > r0 + r1 + pad) { return; }
  let n = normalize_or(diff, vec3<f32>(0.0, 1.0, 0.0));
  push_raw(out, pos0, pos1, n);
}

fn narrow_sphere_capsule(
  posSph: vec3<f32>, rSph: f32,
  posCap: vec3<f32>, rotCap: vec4<f32>, rCap: f32, hhCap: f32,
  pad: f32,
  flip: bool,
  out: ptr<function, RawList>,
) {
  let axis = quat_rot(rotCap, vec3<f32>(0.0, 1.0, 0.0));
  let proj = clamp(dot(posSph - posCap, axis), -hhCap, hhCap);
  let pCap = posCap + axis * proj;
  let diff = pCap - posSph;
  let dist = length(diff);
  if (dist > rSph + rCap + pad) { return; }
  let nSphToCap = normalize_or(diff, any_perp(axis));
  if (flip) {
    push_raw(out, pCap, posSph, -nSphToCap);
  } else {
    push_raw(out, posSph, pCap, nSphToCap);
  }
}

fn narrow_sphere_box(
  posSph: vec3<f32>, rSph: f32,
  posBox: vec3<f32>, rotBox: vec4<f32>, hBox: vec3<f32>,
  pad: f32,
  flip: bool,
  out: ptr<function, RawList>,
) {
  let local = inv_transform_pt(posBox, rotBox, posSph);
  let clamped = clamp(local, -hBox, hBox);
  let diff = local - clamped;
  let distSq = dot(diff, diff);
  var pBoxL: vec3<f32>;
  var nBoxToSphL: vec3<f32>;

  if (distSq > 1e-14) {
    let dist = sqrt(distSq);
    if (dist > rSph + pad) { return; }
    pBoxL = clamped;
    nBoxToSphL = diff / dist;
  } else {
    var bestAxis = 0u;
    var bestPen = hBox.x - abs(local.x);
    let penY = hBox.y - abs(local.y);
    if (penY < bestPen) { bestPen = penY; bestAxis = 1u; }
    let penZ = hBox.z - abs(local.z);
    if (penZ < bestPen) { bestPen = penZ; bestAxis = 2u; }
    let signVal = select(-1.0, 1.0, vec3_get(local, bestAxis) >= 0.0);
    pBoxL = vec3_set(local, bestAxis, signVal * vec3_get(hBox, bestAxis));
    nBoxToSphL = vec3_set(vec3<f32>(0.0), bestAxis, signVal);
  }

  let pBoxW = transform_pt(posBox, rotBox, pBoxL);
  let nBoxToSph = quat_rot(rotBox, nBoxToSphL);
  if (flip) {
    push_raw(out, pBoxW, posSph, nBoxToSph);
  } else {
    push_raw(out, posSph, pBoxW, -nBoxToSph);
  }
}

fn narrow_capsule_capsule(
  pos0: vec3<f32>, rot0: vec4<f32>, r0: f32, hh0: f32,
  pos1: vec3<f32>, rot1: vec4<f32>, r1: f32, hh1: f32,
  pad: f32,
  out: ptr<function, RawList>,
) {
  let ax0 = quat_rot(rot0, vec3<f32>(0.0, 1.0, 0.0));
  let ax1 = quat_rot(rot1, vec3<f32>(0.0, 1.0, 0.0));
  let a0 = pos0 - ax0 * hh0;
  let b0 = pos0 + ax0 * hh0;
  let a1 = pos1 - ax1 * hh1;
  let b1 = pos1 + ax1 * hh1;

  let cp = closest_pts_segments(a0, b0, a1, b1);
  let diff = cp.c2 - cp.c1;
  let dist = length(diff);
  let maxDist = r0 + r1 + pad;
  if (dist > maxDist) { return; }

  var n: vec3<f32>;
  if (dist > 1e-7) {
    n = diff / dist;
  } else {
    let cr = cross(ax0, ax1);
    if (length(cr) > 1e-6) {
      n = normalize_or(cr, vec3<f32>(0.0, 1.0, 0.0));
    } else {
      n = any_perp(ax0);
    }
  }

  let d0Len = 2.0 * hh0;
  let d1Len = 2.0 * hh1;
  if (d0Len > 1e-5 && d1Len > 1e-5 && abs(dot(ax0, ax1)) > 0.995) {
    let sA1 = dot(a1 - a0, ax0);
    let sB1 = dot(b1 - a0, ax0);
    let lo = max(0.0, min(sA1, sB1));
    let hi = min(d0Len, max(sA1, sB1));
    if (hi - lo > 1e-4 * (r0 + r1)) {
      var emitted = 0u;
      var samples = array<f32, 2>(lo, hi);
      for (var i = 0u; i < 2u; i = i + 1u) {
        let q0 = a0 + ax0 * samples[i];
        let t1 = clamp(dot(q0 - a1, ax1), 0.0, d1Len);
        let q1 = a1 + ax1 * t1;
        if (dot(n, q1 - q0) <= maxDist) {
          push_raw(out, q0, q1, n);
          emitted = emitted + 1u;
        }
      }
      if (emitted > 0u) { return; }
    }
  }

  push_raw(out, cp.c1, cp.c2, n);
}

fn narrow_capsule_box(
  posCap: vec3<f32>, rotCap: vec4<f32>, rCap: f32, hhCap: f32,
  posBox: vec3<f32>, rotBox: vec4<f32>, hBox: vec3<f32>,
  pad: f32,
  flip: bool,
  out: ptr<function, RawList>,
) {
  let axW = quat_rot(rotCap, vec3<f32>(0.0, 1.0, 0.0));
  let aW = posCap - axW * hhCap;
  let bW = posCap + axW * hhCap;
  let aL = inv_transform_pt(posBox, rotBox, aW);
  let bL = inv_transform_pt(posBox, rotBox, bW);
  let dL = bL - aL;
  let maxDist = rCap + pad;

  let cp = closest_pt_seg_aabb(aL, bL, hBox);
  var pCapL = cp.segPt;
  var pBoxL = cp.boxPt;
  var nBoxToCapL: vec3<f32>;

  if (cp.distSq > 1e-14) {
    let dist = sqrt(cp.distSq);
    if (dist > maxDist) { return; }
    nBoxToCapL = (pCapL - pBoxL) / dist;
  } else {
    var tEnter = 0.0;
    var tExit = 1.0;
    for (var k = 0u; k < 3u; k = k + 1u) {
      let dk = vec3_get(dL, k);
      let ak = vec3_get(aL, k);
      let hk = vec3_get(hBox, k);
      if (abs(dk) < 1e-12) {
        if (ak < -hk || ak > hk) {
          tEnter = 1.0;
          tExit = 0.0;
          break;
        }
      } else {
        var ta = (-hk - ak) / dk;
        var tb = (hk - ak) / dk;
        if (ta > tb) {
          let tmp = ta;
          ta = tb;
          tb = tmp;
        }
        if (ta > tEnter) { tEnter = ta; }
        if (tb < tExit) { tExit = tb; }
      }
    }
    let tMid = select(cp.t, 0.5 * (tEnter + tExit), tEnter <= tExit);
    pCapL = aL + dL * tMid;
    var bestAxis = 0u;
    var bestPen = hBox.x - abs(pCapL.x);
    let penY = hBox.y - abs(pCapL.y);
    if (penY < bestPen) { bestPen = penY; bestAxis = 1u; }
    let penZ = hBox.z - abs(pCapL.z);
    if (penZ < bestPen) { bestPen = penZ; bestAxis = 2u; }
    let signVal = select(-1.0, 1.0, vec3_get(pCapL, bestAxis) >= 0.0);
    pBoxL = clamp(pCapL, -hBox, hBox);
    pBoxL = vec3_set(pBoxL, bestAxis, signVal * vec3_get(hBox, bestAxis));
    nBoxToCapL = vec3_set(vec3<f32>(0.0), bestAxis, signVal);
  }

  let segLen = length(dL);
  if (segLen > 1e-5) {
    var fAxis = 3u;
    if (abs(nBoxToCapL.x) > 0.995) { fAxis = 0u; }
    else if (abs(nBoxToCapL.y) > 0.995) { fAxis = 1u; }
    else if (abs(nBoxToCapL.z) > 0.995) { fAxis = 2u; }

    if (fAxis < 3u && abs(dot(dL, nBoxToCapL)) / segLen < 0.1) {
      let uAxis = (fAxis + 1u) % 3u;
      let vAxis = (fAxis + 2u) % 3u;
      let signVal = select(-1.0, 1.0, vec3_get(nBoxToCapL, fAxis) >= 0.0);
      let clipped = clip_seg_2d(
        vec3_get(aL, uAxis), vec3_get(aL, vAxis),
        vec3_get(dL, uAxis), vec3_get(dL, vAxis),
        vec3_get(hBox, uAxis), vec3_get(hBox, vAxis),
      );
      if (clipped.ok && clipped.t1 - clipped.t0 > 1e-4) {
        var ts = array<f32, 2>(clipped.t0, clipped.t1);
        var emitted = 0u;
        let faceN = vec3_set(vec3<f32>(0.0), fAxis, signVal);
        let nOutW = quat_rot(rotBox, faceN);
        for (var i = 0u; i < 2u; i = i + 1u) {
          let cPt = aL + dL * ts[i];
          var bPt = clamp(cPt, -hBox, hBox);
          bPt = vec3_set(bPt, fAxis, signVal * vec3_get(hBox, fAxis));
          let sep = signVal * (vec3_get(cPt, fAxis) - vec3_get(bPt, fAxis));
          if (sep <= maxDist) {
            let capW = transform_pt(posBox, rotBox, cPt);
            let boxW = transform_pt(posBox, rotBox, bPt);
            if (flip) {
              push_raw(out, boxW, capW, nOutW);
            } else {
              push_raw(out, capW, boxW, -nOutW);
            }
            emitted = emitted + 1u;
          }
        }
        if (emitted > 0u) { return; }
      }
    }
  }

  let capW = transform_pt(posBox, rotBox, pCapL);
  let boxW = transform_pt(posBox, rotBox, pBoxL);
  let nOutW = quat_rot(rotBox, nBoxToCapL);
  if (flip) {
    push_raw(out, boxW, capW, nOutW);
  } else {
    push_raw(out, capW, boxW, -nOutW);
  }
}

struct Poly8 {
  count: u32,
  v: array<vec3<f32>, 8>,
}

fn clip_poly_plane(inPoly: Poly8, axisIdx: u32, signSide: f32, limit: f32) -> Poly8 {
  var outPoly: Poly8;
  outPoly.count = 0u;
  let n = inPoly.count;
  if (n == 0u) { return outPoly; }
  for (var i = 0u; i < n; i = i + 1u) {
    let a = inPoly.v[i];
    let b = inPoly.v[(i + 1u) % n];
    let da = signSide * vec3_get(a, axisIdx) - limit;
    let db = signSide * vec3_get(b, axisIdx) - limit;
    if (da <= 0.0) {
      if (outPoly.count < 8u) {
        outPoly.v[outPoly.count] = a;
        outPoly.count = outPoly.count + 1u;
      }
      if (db > 0.0 && outPoly.count < 8u) {
        let frac = da / (da - db);
        outPoly.v[outPoly.count] = a + (b - a) * frac;
        outPoly.count = outPoly.count + 1u;
      }
    } else if (db <= 0.0 && outPoly.count < 8u) {
      let frac = da / (da - db);
      outPoly.v[outPoly.count] = a + (b - a) * frac;
      outPoly.count = outPoly.count + 1u;
    }
  }
  return outPoly;
}

fn narrow_box_box(
  pos0: vec3<f32>, rot0: vec4<f32>, h0: vec3<f32>,
  pos1: vec3<f32>, rot1: vec4<f32>, h1: vec3<f32>,
  pad: f32,
  out: ptr<function, RawList>,
) {
  var A = array<vec3<f32>, 3>(
    quat_rot(rot0, vec3<f32>(1.0, 0.0, 0.0)),
    quat_rot(rot0, vec3<f32>(0.0, 1.0, 0.0)),
    quat_rot(rot0, vec3<f32>(0.0, 0.0, 1.0)),
  );
  var B = array<vec3<f32>, 3>(
    quat_rot(rot1, vec3<f32>(1.0, 0.0, 0.0)),
    quat_rot(rot1, vec3<f32>(0.0, 1.0, 0.0)),
    quat_rot(rot1, vec3<f32>(0.0, 0.0, 1.0)),
  );
  let T = pos1 - pos0;
  var tA = array<f32, 3>(dot(T, A[0]), dot(T, A[1]), dot(T, A[2]));
  var tB = array<f32, 3>(dot(T, B[0]), dot(T, B[1]), dot(T, B[2]));

  var absC: array<f32, 9>;
  for (var i = 0u; i < 3u; i = i + 1u) {
    for (var j = 0u; j < 3u; j = j + 1u) {
      absC[i * 3u + j] = abs(dot(A[i], B[j])) + 1e-6;
    }
  }

  var bestFace0Sep = -1e30;
  var bestFace0Idx = 0u;
  for (var i = 0u; i < 3u; i = i + 1u) {
    let rA = vec3_get(h0, i);
    let rB = h1.x * absC[i * 3u + 0u] + h1.y * absC[i * 3u + 1u] + h1.z * absC[i * 3u + 2u];
    let sep = abs(tA[i]) - (rA + rB);
    if (sep > pad) { return; }
    if (sep > bestFace0Sep) {
      bestFace0Sep = sep;
      bestFace0Idx = i;
    }
  }

  var bestFace1Sep = -1e30;
  var bestFace1Idx = 0u;
  for (var j = 0u; j < 3u; j = j + 1u) {
    let rA = h0.x * absC[0u * 3u + j] + h0.y * absC[1u * 3u + j] + h0.z * absC[2u * 3u + j];
    let rB = vec3_get(h1, j);
    let sep = abs(tB[j]) - (rA + rB);
    if (sep > pad) { return; }
    if (sep > bestFace1Sep) {
      bestFace1Sep = sep;
      bestFace1Idx = j;
    }
  }

  var bestFaceSep = bestFace0Sep;
  var bestFaceCode = bestFace0Idx;
  if (bestFace1Sep > bestFace0Sep + 1e-5) {
    bestFaceSep = bestFace1Sep;
    bestFaceCode = 3u + bestFace1Idx;
  }

  var bestEdgeSep = -1e30;
  var bestEdgeI = 3u;
  var bestEdgeJ = 3u;
  var bestEdgeAxis = vec3<f32>(0.0, 1.0, 0.0);

  for (var i = 0u; i < 3u; i = i + 1u) {
    for (var j = 0u; j < 3u; j = j + 1u) {
      let cr = cross(A[i], B[j]);
      let lenSq = dot(cr, cr);
      if (lenSq < 1e-6) { continue; }
      var L = cr * inverseSqrt(lenSq);
      if (dot(L, T) < 0.0) { L = -L; }
      let rA = h0.x * abs(dot(L, A[0])) + h0.y * abs(dot(L, A[1])) + h0.z * abs(dot(L, A[2]));
      let rB = h1.x * abs(dot(L, B[0])) + h1.y * abs(dot(L, B[1])) + h1.z * abs(dot(L, B[2]));
      let sep = dot(T, L) - (rA + rB);
      if (sep > pad) { return; }
      if (sep > bestEdgeSep) {
        bestEdgeSep = sep;
        bestEdgeI = i;
        bestEdgeJ = j;
        bestEdgeAxis = L;
      }
    }
  }

  let edgeThreshold = select(bestFaceSep + 1e-3, 0.95 * bestFaceSep + 1e-3, bestFaceSep < 0.0);
  if (bestEdgeI < 3u && bestEdgeSep > edgeThreshold) {
    let L = bestEdgeAxis;
    var c0 = pos0;
    for (var k = 0u; k < 3u; k = k + 1u) {
      if (k == bestEdgeI) { continue; }
      let s = select(-vec3_get(h0, k), vec3_get(h0, k), dot(A[k], L) >= 0.0);
      c0 = c0 + A[k] * s;
    }
    let e0a = c0 - A[bestEdgeI] * vec3_get(h0, bestEdgeI);
    let e0b = c0 + A[bestEdgeI] * vec3_get(h0, bestEdgeI);

    var c1 = pos1;
    for (var k = 0u; k < 3u; k = k + 1u) {
      if (k == bestEdgeJ) { continue; }
      let s = select(vec3_get(h1, k), -vec3_get(h1, k), dot(B[k], L) >= 0.0);
      c1 = c1 + B[k] * s;
    }
    let e1a = c1 - B[bestEdgeJ] * vec3_get(h1, bestEdgeJ);
    let e1b = c1 + B[bestEdgeJ] * vec3_get(h1, bestEdgeJ);

    let cp = closest_pts_segments(e0a, e0b, e1a, e1b);
    push_raw(out, cp.c1, cp.c2, L);
    return;
  }

  // Face-face contact
  let refIs0 = bestFaceCode < 3u;
  let refAxis = select(bestFaceCode - 3u, bestFaceCode, refIs0);
  let refPos = select(pos1, pos0, refIs0);
  let refRot = select(rot1, rot0, refIs0);
  let refH = select(h1, h0, refIs0);
  var refAxes = A;
  var incAxes = B;
  if (!refIs0) {
    refAxes = B;
    incAxes = A;
  }
  let incPos = select(pos0, pos1, refIs0);
  let incH = select(h0, h1, refIs0);

  let refSign = select(-1.0, 1.0, dot(refAxes[refAxis], incPos - refPos) >= 0.0);
  let nRefW = refAxes[refAxis] * refSign;
  let normal0To1 = select(-nRefW, nRefW, refIs0);

  var incAxis = 0u;
  var minDot = 1e30;
  var incSign = 1.0;
  for (var k = 0u; k < 3u; k = k + 1u) {
    let d = dot(incAxes[k], nRefW);
    if (d < minDot) { minDot = d; incAxis = k; incSign = 1.0; }
    if (-d < minDot) { minDot = -d; incAxis = k; incSign = -1.0; }
  }

  let iu = (incAxis + 1u) % 3u;
  let iv = (incAxis + 2u) % 3u;
  let incCenter = incPos + incAxes[incAxis] * (incSign * vec3_get(incH, incAxis));
  let incU = incAxes[iu] * vec3_get(incH, iu);
  let incV = incAxes[iv] * vec3_get(incH, iv);

  var poly: Poly8;
  poly.count = 4u;
  poly.v[0] = inv_transform_pt(refPos, refRot, incCenter - incU - incV);
  poly.v[1] = inv_transform_pt(refPos, refRot, incCenter + incU - incV);
  poly.v[2] = inv_transform_pt(refPos, refRot, incCenter + incU + incV);
  poly.v[3] = inv_transform_pt(refPos, refRot, incCenter - incU + incV);

  let ru = (refAxis + 1u) % 3u;
  let rv = (refAxis + 2u) % 3u;
  poly = clip_poly_plane(poly, ru, 1.0, vec3_get(refH, ru));
  poly = clip_poly_plane(poly, ru, -1.0, vec3_get(refH, ru));
  poly = clip_poly_plane(poly, rv, 1.0, vec3_get(refH, rv));
  poly = clip_poly_plane(poly, rv, -1.0, vec3_get(refH, rv));

  var keptQ: array<vec3<f32>, 8>;
  var keptSep: array<f32, 8>;
  var nKept = 0u;
  let refHLim = vec3_get(refH, refAxis);
  for (var i = 0u; i < poly.count; i = i + 1u) {
    let q = poly.v[i];
    let sep = refSign * vec3_get(q, refAxis) - refHLim;
    if (sep <= pad) {
      keptQ[nKept] = q;
      keptSep[nKept] = sep;
      nKept = nKept + 1u;
    }
  }
  if (nKept == 0u) { return; }

  var selIdx: array<u32, 4>;
  var nSel = 0u;
  if (nKept <= 4u) {
    nSel = nKept;
    for (var i = 0u; i < nKept; i = i + 1u) { selIdx[i] = i; }
  } else {
    var idx0 = 0u;
    for (var i = 1u; i < nKept; i = i + 1u) {
      if (keptSep[i] < keptSep[idx0]) { idx0 = i; }
    }
    var idx1 = idx0;
    var maxD2 = -1.0;
    let p0u = vec3_get(keptQ[idx0], ru);
    let p0v = vec3_get(keptQ[idx0], rv);
    for (var i = 0u; i < nKept; i = i + 1u) {
      let du = vec3_get(keptQ[i], ru) - p0u;
      let dv = vec3_get(keptQ[i], rv) - p0v;
      let d2 = du * du + dv * dv;
      if (d2 > maxD2) { maxD2 = d2; idx1 = i; }
    }
    var idx2 = idx0;
    var maxA2 = -1.0;
    var s2 = 1.0;
    let p1u = vec3_get(keptQ[idx1], ru);
    let p1v = vec3_get(keptQ[idx1], rv);
    let e01u = p1u - p0u;
    let e01v = p1v - p0v;
    for (var i = 0u; i < nKept; i = i + 1u) {
      let c = e01u * (vec3_get(keptQ[i], rv) - p0v) - e01v * (vec3_get(keptQ[i], ru) - p0u);
      let ac = abs(c);
      if (ac > maxA2) {
        maxA2 = ac;
        idx2 = i;
        s2 = select(-1.0, 1.0, c >= 0.0);
      }
    }
    var idx3 = idx0;
    var maxA3 = -1.0;
    let p2u = vec3_get(keptQ[idx2], ru);
    let p2v = vec3_get(keptQ[idx2], rv);
    for (var i = 0u; i < nKept; i = i + 1u) {
      if (i == idx0 || i == idx1 || i == idx2) { continue; }
      let pu = vec3_get(keptQ[i], ru);
      let pv = vec3_get(keptQ[i], rv);
      let c01 = -s2 * ((p1u - p0u) * (pv - p0v) - (p1v - p0v) * (pu - p0u));
      let c12 = -s2 * ((p2u - p1u) * (pv - p1v) - (p2v - p1v) * (pu - p1u));
      let c20 = -s2 * ((p0u - p2u) * (pv - p2v) - (p0v - p2v) * (pu - p2u));
      let best = max(c01, max(c12, c20));
      if (best > maxA3) { maxA3 = best; idx3 = i; }
    }
    var cands = array<u32, 4>(idx0, idx1, idx2, idx3);
    for (var k = 0u; k < 4u; k = k + 1u) {
      let ci = cands[k];
      var dup = false;
      for (var j = 0u; j < nSel; j = j + 1u) {
        if (selIdx[j] == ci) { dup = true; }
      }
      if (!dup) {
        selIdx[nSel] = ci;
        nSel = nSel + 1u;
      }
    }
  }

  for (var k = 0u; k < nSel; k = k + 1u) {
    let qIncL = keptQ[selIdx[k]];
    let qRefL = vec3_set(qIncL, refAxis, refSign * refHLim);
    let pIncW = transform_pt(refPos, refRot, qIncL);
    let pRefW = transform_pt(refPos, refRot, qRefL);
    if (refIs0) {
      push_raw(out, pRefW, pIncW, normal0To1);
    } else {
      push_raw(out, pIncW, pRefW, normal0To1);
    }
  }
}

fn narrow_primitive_pair(
  t0: u32, pos0: vec3<f32>, rot0: vec4<f32>, ext0: vec3<f32>,
  t1: u32, pos1: vec3<f32>, rot1: vec4<f32>, ext1: vec3<f32>,
  pad: f32,
  out: ptr<function, RawList>,
) {
  if (t0 == 0u) {
    if (t1 == 0u) {
      narrow_sphere_sphere(pos0, ext0.x, pos1, ext1.x, pad, out);
    } else if (t1 == 2u) {
      narrow_sphere_capsule(pos0, ext0.x, pos1, rot1, ext1.x, ext1.y, pad, false, out);
    } else {
      narrow_sphere_box(pos0, ext0.x, pos1, rot1, ext1, pad, false, out);
    }
  } else if (t0 == 2u) {
    if (t1 == 0u) {
      narrow_sphere_capsule(pos1, ext1.x, pos0, rot0, ext0.x, ext0.y, pad, true, out);
    } else if (t1 == 2u) {
      narrow_capsule_capsule(pos0, rot0, ext0.x, ext0.y, pos1, rot1, ext1.x, ext1.y, pad, out);
    } else {
      narrow_capsule_box(pos0, rot0, ext0.x, ext0.y, pos1, rot1, ext1, pad, false, out);
    }
  } else {
    if (t1 == 0u) {
      narrow_sphere_box(pos1, ext1.x, pos0, rot0, ext0, pad, true, out);
    } else if (t1 == 2u) {
      narrow_capsule_box(pos1, rot1, ext1.x, ext1.y, pos0, rot0, ext0, pad, true, out);
    } else {
      narrow_box_box(pos0, rot0, ext0, pos1, rot1, ext1, pad, out);
    }
  }
}

struct CylSdf {
  gap: f32,
  normalL: vec3<f32>,
  closestL: vec3<f32>,
}

fn eval_cyl_local_sdf(ptL: vec3<f32>, r: f32, hh: f32) -> CylSdf {
  let rLen = length(vec2<f32>(ptL.x, ptL.z));
  let radDist = rLen - r;
  let yDist = abs(ptL.y) - hh;
  let rx = select(1.0, ptL.x / rLen, rLen > 1e-7);
  let rz = select(0.0, ptL.z / rLen, rLen > 1e-7);
  let sy = select(1.0, -1.0, ptL.y < 0.0);

  if (radDist > 0.0 || yDist > 0.0) {
    let outR = max(radDist, 0.0);
    let outY = max(yDist, 0.0);
    let gap = length(vec2<f32>(outR, outY));
    let inv = select(0.0, 1.0 / gap, gap > 1e-7);
    let clR = min(rLen, r);
    return CylSdf(
      gap,
      vec3<f32>(rx * outR * inv, sy * outY * inv, rz * outR * inv),
      vec3<f32>(rx * clR, clamp(ptL.y, -hh, hh), rz * clR),
    );
  }
  if (radDist >= yDist) {
    return CylSdf(radDist, vec3<f32>(rx, 0.0, rz), vec3<f32>(rx * r, ptL.y, rz * r));
  }
  return CylSdf(yDist, vec3<f32>(0.0, sy, 0.0), vec3<f32>(ptL.x, sy * hh, ptL.z));
}

struct CylCand {
  gap: f32,
  p0W: vec3<f32>,
  p1W: vec3<f32>,
  nW: vec3<f32>,
}

fn narrow_cylinder_shape(
  colPos: vec3<f32>, colRot: vec4<f32>, cylR: f32, cylHH: f32,
  shType: u32, shPos: vec3<f32>, shRot: vec4<f32>, shExt: vec3<f32>,
  pad: f32,
  out: ptr<function, RawList>,
) {
  if (shType == 0u) {
    let ptL = inv_transform_pt(colPos, colRot, shPos);
    let sdf = eval_cyl_local_sdf(ptL, cylR, cylHH);
    if (sdf.gap > shExt.x + pad) { return; }
    push_raw(out, transform_pt(colPos, colRot, sdf.closestL), shPos, quat_rot(colRot, sdf.normalL));
    return;
  }

  if (shType == 2u) {
    let axW = quat_rot(shRot, vec3<f32>(0.0, 1.0, 0.0));
    let aL = inv_transform_pt(colPos, colRot, shPos - axW * shExt.y);
    let bL = inv_transform_pt(colPos, colRot, shPos + axW * shExt.y);
    let maxDist = shExt.x + pad;
    let cpAxis = closest_pts_segments(vec3<f32>(0.0, -cylHH, 0.0), vec3<f32>(0.0, cylHH, 0.0), aL, bL);
    var pts = array<vec3<f32>, 3>(aL, bL, cpAxis.c2);
    var res: array<CylCand, 3>;
    var nRes = 0u;
    for (var i = 0u; i < 3u; i = i + 1u) {
      let sdf = eval_cyl_local_sdf(pts[i], cylR, cylHH);
      if (sdf.gap <= maxDist) {
        res[nRes] = CylCand(
          sdf.gap,
          transform_pt(colPos, colRot, sdf.closestL),
          transform_pt(colPos, colRot, pts[i]),
          quat_rot(colRot, sdf.normalL),
        );
        nRes = nRes + 1u;
      }
    }
    if (nRes == 0u) { return; }
    // Find deepest
    var best0 = 0u;
    for (var i = 1u; i < nRes; i = i + 1u) {
      if (res[i].gap < res[best0].gap) { best0 = i; }
    }
    push_raw(out, res[best0].p0W, res[best0].p1W, res[best0].nW);
    var best1 = 3u;
    var best1Gap = 1e30;
    for (var i = 0u; i < nRes; i = i + 1u) {
      if (i != best0 && length(res[i].p1W - res[best0].p1W) > 1e-3 && res[i].gap < best1Gap) {
        best1Gap = res[i].gap;
        best1 = i;
      }
    }
    if (best1 < 3u) {
      push_raw(out, res[best1].p0W, res[best1].p1W, res[best1].nW);
    }
    return;
  }

  // Cylinder 0 vs Box 1
  var cands: array<CylCand, 22>;
  var nCands = 0u;

  for (var corner = 0u; corner < 8u; corner = corner + 1u) {
    let sx = select(-1.0, 1.0, (corner & 1u) != 0u);
    let sy = select(-1.0, 1.0, (corner & 2u) != 0u);
    let sz = select(-1.0, 1.0, (corner & 4u) != 0u);
    let p1W = transform_pt(shPos, shRot, vec3<f32>(sx * shExt.x, sy * shExt.y, sz * shExt.z));
    let ptL = inv_transform_pt(colPos, colRot, p1W);
    let sdf = eval_cyl_local_sdf(ptL, cylR, cylHH);
    if (sdf.gap <= pad && nCands < 22u) {
      cands[nCands] = CylCand(sdf.gap, transform_pt(colPos, colRot, sdf.closestL), p1W, quat_rot(colRot, sdf.normalL));
      nCands = nCands + 1u;
    }
  }

  var samples = array<vec3<f32>, 14>(
    vec3<f32>(0.0, cylHH, 0.0),
    vec3<f32>(0.0, -cylHH, 0.0),
    vec3<f32>(cylR, cylHH, 0.0),
    vec3<f32>(-cylR, cylHH, 0.0),
    vec3<f32>(0.0, cylHH, cylR),
    vec3<f32>(0.0, cylHH, -cylR),
    vec3<f32>(cylR, -cylHH, 0.0),
    vec3<f32>(-cylR, -cylHH, 0.0),
    vec3<f32>(0.0, -cylHH, cylR),
    vec3<f32>(0.0, -cylHH, -cylR),
    vec3<f32>(cylR, 0.0, 0.0),
    vec3<f32>(-cylR, 0.0, 0.0),
    vec3<f32>(0.0, 0.0, cylR),
    vec3<f32>(0.0, 0.0, -cylR),
  );
  for (var i = 0u; i < 14u; i = i + 1u) {
    let pCylW = transform_pt(colPos, colRot, samples[i]);
    let pInBox = inv_transform_pt(shPos, shRot, pCylW);
    let cl = clamp(pInBox, -shExt, shExt);
    let diff = pInBox - cl;
    let d2 = dot(diff, diff);
    if (d2 > 1e-14) {
      let dist = sqrt(d2);
      if (dist <= pad && nCands < 22u) {
        cands[nCands] = CylCand(dist, pCylW, transform_pt(shPos, shRot, cl), quat_rot(shRot, -diff / dist));
        nCands = nCands + 1u;
      }
    } else if (nCands < 22u) {
      var bestAxis = 0u;
      var bestPen = shExt.x - abs(pInBox.x);
      let py = shExt.y - abs(pInBox.y);
      if (py < bestPen) { bestPen = py; bestAxis = 1u; }
      let pz = shExt.z - abs(pInBox.z);
      if (pz < bestPen) { bestPen = pz; bestAxis = 2u; }
      let signVal = select(-1.0, 1.0, vec3_get(pInBox, bestAxis) >= 0.0);
      let facePt = vec3_set(pInBox, bestAxis, signVal * vec3_get(shExt, bestAxis));
      let nOutL = vec3_set(vec3<f32>(0.0), bestAxis, -signVal);
      cands[nCands] = CylCand(-bestPen, pCylW, transform_pt(shPos, shRot, facePt), quat_rot(shRot, nOutL));
      nCands = nCands + 1u;
    }
  }

  // Pick up to 4 deepest distinct contacts
  var used = array<u32, 4>(99u, 99u, 99u, 99u);
  var nUsed = 0u;
  for (var k = 0u; k < 4u; k = k + 1u) {
    var bestIdx = 99u;
    var bestGap = 1e30;
    for (var i = 0u; i < nCands; i = i + 1u) {
      if (cands[i].gap >= bestGap) { continue; }
      var dup = false;
      for (var j = 0u; j < nUsed; j = j + 1u) {
        if (used[j] == i || length(cands[i].p1W - cands[used[j]].p1W) < 1e-3) {
          dup = true;
        }
      }
      if (!dup) {
        bestGap = cands[i].gap;
        bestIdx = i;
      }
    }
    if (bestIdx >= nCands) { break; }
    used[nUsed] = bestIdx;
    nUsed = nUsed + 1u;
    push_raw(out, cands[bestIdx].p0W, cands[bestIdx].p1W, cands[bestIdx].nW);
  }
}

fn emit_contact(
  b0: i32,
  b1: u32,
  colIdx: u32,
  p0: vec3<f32>,
  p1: vec3<f32>,
  off0: vec3<f32>,
  off1: vec3<f32>,
  m0: f32,
  m1: f32,
  n: vec3<f32>,
  mu: f32,
  ke: f32,
  kd: f32,
) {
  let slot = atomicAdd(&rigidContactMeta[1], 1u);
  if (slot < np.contactCap) {
    let base = slot * 6u;
    rigidContacts[base + 0u] = vec4<f32>(p0, bitcast<f32>(b0));
    rigidContacts[base + 1u] = vec4<f32>(p1, bitcast<f32>(b1));
    rigidContacts[base + 2u] = vec4<f32>(off0, m0);
    rigidContacts[base + 3u] = vec4<f32>(off1, m1);
    rigidContacts[base + 4u] = vec4<f32>(n, mu);
    rigidContacts[base + 5u] = vec4<f32>(ke, kd, bitcast<f32>(colIdx), 0.0);
  } else {
    atomicAdd(&rigidContactMeta[3], 1u);
  }
}

@compute @workgroup_size(64)
fn rigid_narrowphase(@builtin(global_invocation_id) gid: vec3<u32>) {
  let pairIdx = gid.x;
  let nPairs = min(atomicLoad(&rigidContactMeta[0]), np.pairCap);
  if (pairIdx >= nPairs) { return; }

  let pair = candidatePairs[pairIdx];
  let isCol = (pair.x & 0x80000000u) != 0u;
  let s1 = pair.y;
  let base1 = s1 * 7u;
  let w10 = shapeWorld[base1 + 0u];
  let pos1 = w10.xyz;
  let b1 = bitcast<u32>(w10.w);
  let rot1 = shapeWorld[base1 + 1u];
  let t1 = bitcast<u32>(shapeWorld[base1 + 2u].w) & 0xffu;
  let fric1 = shapeWorld[base1 + 4u].w;
  let extM1 = shapeWorld[base1 + 5u];
  let keKd1 = shapeWorld[base1 + 6u];

  let b1Pos = bodyPose[b1 * 2u].xyz;
  let b1Rot = bodyPose[b1 * 2u + 1u];
  let r1 = select(extM1.x, 0.0, t1 == 1u);
  let margin1 = r1 + extM1.w;

  var raw: RawList;
  raw.count = 0u;

  if (!isCol) {
    let s0 = pair.x;
    let base0 = s0 * 7u;
    let w00 = shapeWorld[base0 + 0u];
    let pos0 = w00.xyz;
    let b0 = bitcast<u32>(w00.w);
    let rot0 = shapeWorld[base0 + 1u];
    let t0 = bitcast<u32>(shapeWorld[base0 + 2u].w) & 0xffu;
    let fric0 = shapeWorld[base0 + 4u].w;
    let extM0 = shapeWorld[base0 + 5u];
    let keKd0 = shapeWorld[base0 + 6u];

    let pad = extM0.w + extM1.w + np.queryGap;
    narrow_primitive_pair(t0, pos0, rot0, extM0.xyz, t1, pos1, rot1, extM1.xyz, pad, &raw);
    if (raw.count == 0u) { return; }

    let b0Pos = bodyPose[b0 * 2u].xyz;
    let b0Rot = bodyPose[b0 * 2u + 1u];
    let r0 = select(extM0.x, 0.0, t0 == 1u);
    let margin0 = r0 + extM0.w;
    let ke = 0.5 * (keKd0.x + keKd1.x);
    let kd = 0.5 * (keKd0.y + keKd1.y);
    let mu = sqrt(max(0.0, fric0) * max(0.0, fric1));

    for (var k = 0u; k < raw.count; k = k + 1u) {
      let rc = raw.items[k];
      let p0 = inv_transform_pt(b0Pos, b0Rot, rc.p0W);
      let p1 = inv_transform_pt(b1Pos, b1Rot, rc.p1W);
      let off0 = select(vec3<f32>(0.0), quat_rot_inv(b0Rot, rc.normal * r0), r0 > 0.0);
      let off1 = select(vec3<f32>(0.0), quat_rot_inv(b1Rot, rc.normal * (-r1)), r1 > 0.0);
      emit_contact(i32(b0), b1, 0u, p0, p1, off0, off1, margin0, margin1, rc.normal, mu, ke, kd);
    }
    return;
  }

  // Non-plane analytic collider (0) vs rigid shape (1)
  let cIdx = pair.x & 0x7fffffffu;
  let col = colliders[cIdx];
  let cType = u32(col.info.x + 0.5);
  let pad = extM1.w + np.queryGap;
  var colSurfR = 0.0;

  if (cType == 1u) {
    // Sphere
    colSurfR = col.info.w;
    narrow_primitive_pair(0u, col.p0.xyz, col.quat, vec3<f32>(col.info.w, 0.0, 0.0), t1, pos1, rot1, extM1.xyz, pad, &raw);
  } else if (cType == 2u) {
    // Capsule
    colSurfR = col.info.w;
    let ab = col.p1.xyz - col.p0.xyz;
    let abLen = length(ab);
    let mid = 0.5 * (col.p0.xyz + col.p1.xyz);
    let capRot = select(vec4<f32>(0.0, 0.0, 0.0, 1.0), quat_from_to_unit_y(ab / abLen), abLen > 1e-7);
    narrow_primitive_pair(2u, mid, capRot, vec3<f32>(col.info.w, 0.5 * abLen, 0.0), t1, pos1, rot1, extM1.xyz, pad, &raw);
  } else if (cType == 3u) {
    // Box
    narrow_primitive_pair(1u, col.p0.xyz, col.quat, col.p1.xyz, t1, pos1, rot1, extM1.xyz, pad, &raw);
  } else {
    // Cylinder (4)
    narrow_cylinder_shape(col.p0.xyz, col.quat, col.info.w, col.p1.x, t1, pos1, rot1, extM1.xyz, pad, &raw);
  }
  if (raw.count == 0u) { return; }

  let isCap = cType == 2u;
  let capAb = col.p1.xyz - col.p0.xyz;
  let capAbLenSq = dot(capAb, capAb);
  let mu = sqrt(max(0.0, col.info.z) * max(0.0, fric1));
  let b0Code = select(-1i, -2i, isCap);

  for (var k = 0u; k < raw.count; k = k + 1u) {
    let rc = raw.items[k];
    var p0Local: vec3<f32>;
    if (isCap) {
      let tParam = select(0.0, clamp(dot(rc.p0W - col.p0.xyz, capAb) / capAbLenSq, 0.0, 1.0), capAbLenSq > 1e-12);
      p0Local = vec3<f32>(tParam, 0.0, 0.0);
    } else {
      p0Local = inv_transform_pt(col.p0.xyz, col.quat, rc.p0W);
    }
    let off0 = select(vec3<f32>(0.0), quat_rot_inv(col.quat, rc.normal * colSurfR), colSurfR > 0.0);
    let p1 = inv_transform_pt(b1Pos, b1Rot, rc.p1W);
    let off1 = select(vec3<f32>(0.0), quat_rot_inv(b1Rot, rc.normal * (-r1)), r1 > 0.0);
    emit_contact(b0Code, b1, cIdx, p0Local, p1, off0, off1, colSurfR, margin1, rc.normal, mu, keKd1.x, keKd1.y);
  }
}

@compute @workgroup_size(1)
fn rigid_narrowphase_finalize() {
  let nContacts = min(atomicLoad(&rigidContactMeta[1]), np.contactCap);
  rigidIndirectArgs[4] = (nContacts + 63u) / 64u;
  rigidIndirectArgs[5] = 1u;
  rigidIndirectArgs[6] = 1u;
}
`,ts=`// Exact Newton \`body_body_contact\` quadratic penalty + approach damping + isotropic
// Coulomb friction evaluation for rigid-rigid & rigid-analytic contacts.
// Dispatched indirectly every NeDORigid iteration over active contacts.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).
// SPDX-FileCopyrightText: Copyright (c) 2026 The Newton Developers (upstream contact math)
// SPDX-License-Identifier: Apache-2.0

struct RigidContactEvalParams {
  invDt: f32,
  frictionSmooth: f32,
  contactCap: u32,
  _p0: u32,
}

struct AnalyticCollider {
  info: vec4<f32>,
  p0: vec4<f32>,
  p1: vec4<f32>,
  prevP0: vec4<f32>,
  prevP1: vec4<f32>,
  quat: vec4<f32>,
  prevQuat: vec4<f32>,
}

@group(0) @binding(0) var<uniform> ce: RigidContactEvalParams;
@group(0) @binding(1) var<storage, read> rigidContacts: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> rigidContactMeta: array<u32>;
@group(0) @binding(3) var<storage, read> bodyPose: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> bodyPosePrev: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> bodyMassProps: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read> colliders: array<AnalyticCollider>;
@group(0) @binding(7) var<storage, read_write> bodyForceTorqueAtomic: array<atomic<u32>>;

fn atomicAddF32(idx: u32, val: f32) {
  if (val == 0.0) { return; }
  var oldBits = atomicLoad(&bodyForceTorqueAtomic[idx]);
  loop {
    let newBits = bitcast<u32>(bitcast<f32>(oldBits) + val);
    let res = atomicCompareExchangeWeak(&bodyForceTorqueAtomic[idx], oldBits, newBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn friction_force(mu: f32, load: f32, n: vec3<f32>, slip: vec3<f32>, eps: f32) -> vec3<f32> {
  let t = slip - dot(slip, n) * n;
  let dist = length(t);
  if (dist <= 0.0 || mu <= 0.0 || load <= 0.0) { return vec3<f32>(0.0); }
  var mag = mu * load;
  if (dist < eps && eps > 0.0) {
    let r = dist / eps;
    mag = mag * r * (2.0 - r);
  }
  return t * (-mag / dist);
}

@compute @workgroup_size(64)
fn rigid_contacts_eval(@builtin(global_invocation_id) gid: vec3<u32>) {
  let cIdx = gid.x;
  let nContacts = min(rigidContactMeta[1], ce.contactCap);
  if (cIdx >= nContacts) { return; }

  let base = cIdx * 6u;
  let c0 = rigidContacts[base + 0u];
  let c1 = rigidContacts[base + 1u];
  let c2 = rigidContacts[base + 2u];
  let c3 = rigidContacts[base + 3u];
  let c4 = rigidContacts[base + 4u];
  let c5 = rigidContacts[base + 5u];

  let p0Local = c0.xyz;
  let b0 = bitcast<i32>(c0.w);
  let p1Local = c1.xyz;
  let b1 = bitcast<u32>(c1.w);
  let off0 = c2.xyz;
  let m0 = c2.w;
  let off1 = c3.xyz;
  let m1 = c3.w;
  let n = c4.xyz;
  let mu = c4.w;
  let ke = c5.x;
  let kd = c5.y;
  let colIdx = bitcast<u32>(c5.z);

  var xsA: vec3<f32>;
  var xsAPrev: vec3<f32>;
  var xcA: vec3<f32>;
  var xcAPrev: vec3<f32>;
  var comA = vec3<f32>(0.0);
  var applyA = false;

  if (b0 >= 0) {
    let b0u = u32(b0);
    let bp0 = bodyPose[b0u * 2u].xyz;
    let bq0 = bodyPose[b0u * 2u + 1u];
    let bp0Prev = bodyPosePrev[b0u * 2u].xyz;
    let bq0Prev = bodyPosePrev[b0u * 2u + 1u];
    xsA = bp0 + quat_rot(bq0, p0Local);
    xsAPrev = bp0Prev + quat_rot(bq0Prev, p0Local);
    let pc0 = p0Local + off0;
    xcA = bp0 + quat_rot(bq0, pc0);
    xcAPrev = bp0Prev + quat_rot(bq0Prev, pc0);
    comA = bp0 + quat_rot(bq0, bodyMassProps[b0u * 7u].xyz);
    let flags0 = bitcast<u32>(bodyMassProps[b0u * 7u + 2u].w);
    applyA = (flags0 & 1u) == 0u;
  } else {
    let col = colliders[colIdx];
    if (col.info.y <= 0.5) { return; }
    if (b0 == -2) {
      let t = p0Local.x;
      xsA = mix(col.p0.xyz, col.p1.xyz, t);
      xsAPrev = mix(col.prevP0.xyz, col.prevP1.xyz, t);
      xcA = xsA + quat_rot(col.quat, off0);
      xcAPrev = xsAPrev + quat_rot(col.prevQuat, off0);
    } else {
      xsA = col.p0.xyz + quat_rot(col.quat, p0Local);
      xsAPrev = col.prevP0.xyz + quat_rot(col.prevQuat, p0Local);
      let pc0 = p0Local + off0;
      xcA = col.p0.xyz + quat_rot(col.quat, pc0);
      xcAPrev = col.prevP0.xyz + quat_rot(col.prevQuat, pc0);
    }
  }

  let bp1 = bodyPose[b1 * 2u].xyz;
  let bq1 = bodyPose[b1 * 2u + 1u];
  let bp1Prev = bodyPosePrev[b1 * 2u].xyz;
  let bq1Prev = bodyPosePrev[b1 * 2u + 1u];
  let xsB = bp1 + quat_rot(bq1, p1Local);
  let xsBPrev = bp1Prev + quat_rot(bq1Prev, p1Local);
  let pc1 = p1Local + off1;
  let xcB = bp1 + quat_rot(bq1, pc1);
  let xcBPrev = bp1Prev + quat_rot(bq1Prev, pc1);
  let comB = bp1 + quat_rot(bq1, bodyMassProps[b1 * 7u].xyz);
  let flags1 = bitcast<u32>(bodyMassProps[b1 * 7u + 2u].w);
  let applyB = (flags1 & 1u) == 0u;

  let pen = (m0 + m1) - dot(n, xsB - xsA);
  if (pen <= 0.0) { return; }

  let load = ke * pen;
  let approach = dot(n, (xsB - xsBPrev) - (xsA - xsAPrev)) * ce.invDt;
  var fNormMag = load;
  if (kd > 0.0 && approach < 0.0) {
    fNormMag = fNormMag - kd * approach;
  }
  let fN = n * fNormMag;
  let slip = (xcB - xcBPrev) - (xcA - xcAPrev);
  let fT = friction_force(mu, load, n, slip, ce.frictionSmooth);
  let fTot = fN + fT;

  if (applyA) {
    let b0u = u32(b0);
    let tauA = cross(xsA - comA, -fN) + cross(xcA - comA, -fT);
    let fOff = b0u * 8u;
    atomicAddF32(fOff + 0u, -fTot.x);
    atomicAddF32(fOff + 1u, -fTot.y);
    atomicAddF32(fOff + 2u, -fTot.z);
    atomicAddF32(fOff + 4u, tauA.x);
    atomicAddF32(fOff + 5u, tauA.y);
    atomicAddF32(fOff + 6u, tauA.z);
  }
  if (applyB) {
    let tauB = cross(xsB - comB, fN) + cross(xcB - comB, fT);
    let fOff = b1 * 8u;
    atomicAddF32(fOff + 0u, fTot.x);
    atomicAddF32(fOff + 1u, fTot.y);
    atomicAddF32(fOff + 2u, fTot.z);
    atomicAddF32(fOff + 4u, tauB.x);
    atomicAddF32(fOff + 5u, tauB.y);
    atomicAddF32(fOff + 6u, tauB.z);
  }
}
`,ns=`// Two-way deformable vertex <-> dynamic rigid primitive shape contact & friction.
// Adds contact gradient (-force) to deformable gradBufAtomic AND equal-and-opposite
// reaction force & torque to bodyForceTorqueAtomic.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).
// SPDX-FileCopyrightText: Copyright (c) 2026 The Newton Developers (upstream algorithms)
// SPDX-License-Identifier: Apache-2.0

struct RigidCouplingParams {
  bodyContactRadius: f32,
  bodyContactStiffness: f32,
  frictionSmooth: f32,
  numVerts: u32,
  numShapes: u32,
  _p0: u32,
  _p1: u32,
  _p2: u32,
}

@group(0) @binding(0) var<uniform> cParams: RigidCouplingParams;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> vertProps: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> shapeWorld: array<vec4<f32>>; // 7 vec4s/shape
@group(0) @binding(5) var<storage, read_write> gradBufAtomic: array<atomic<u32>>;
@group(0) @binding(6) var<storage, read_write> bodyForceTorqueAtomic: array<atomic<u32>>;
@group(0) @binding(7) var<storage, read> bodyRanges: array<vec4<u32>>; // x=vOff, y=vCnt, z=id, w=collisionFilter

fn atomicAddGrad(idx: u32, val: f32) {
  if (val == 0.0) { return; }
  var oldBits = atomicLoad(&gradBufAtomic[idx]);
  loop {
    let newBits = bitcast<u32>(bitcast<f32>(oldBits) + val);
    let res = atomicCompareExchangeWeak(&gradBufAtomic[idx], oldBits, newBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

fn atomicAddBody(idx: u32, val: f32) {
  if (val == 0.0) { return; }
  var oldBits = atomicLoad(&bodyForceTorqueAtomic[idx]);
  loop {
    let newBits = bitcast<u32>(bitcast<f32>(oldBits) + val);
    let res = atomicCompareExchangeWeak(&bodyForceTorqueAtomic[idx], oldBits, newBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

fn quat_conj(q: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(-q.xyz, q.w);
}

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

struct SdfSample {
  gap: f32,
  normal: vec3<f32>,
  disp: vec3<f32>,
}

fn eval_shape_sdf(
  shapeType: u32,
  curPos: vec3<f32>, curRot: vec4<f32>,
  prevPos: vec3<f32>, prevRot: vec4<f32>,
  extents: vec3<f32>,
  p: vec3<f32>,
) -> SdfSample {
  if (shapeType == 0u) {
    // Sphere
    let d = p - curPos;
    let lenD = length(d);
    let n = select(vec3<f32>(0.0, 1.0, 0.0), d / lenD, lenD > 1e-7);
    let r = extents.x;
    let surfLocal = quat_rot(quat_conj(curRot), n * r);
    let prevSurf = prevPos + quat_rot(prevRot, surfLocal);
    let curSurf = curPos + n * r;
    return SdfSample(lenD - r, n, curSurf - prevSurf);
  }
  if (shapeType == 2u) {
    // Capsule along local Y
    let hh = extents.y;
    let r = extents.x;
    let aCur = curPos + quat_rot(curRot, vec3<f32>(0.0, -hh, 0.0));
    let bCur = curPos + quat_rot(curRot, vec3<f32>(0.0, hh, 0.0));
    let aPrev = prevPos + quat_rot(prevRot, vec3<f32>(0.0, -hh, 0.0));
    let bPrev = prevPos + quat_rot(prevRot, vec3<f32>(0.0, hh, 0.0));
    let ab = bCur - aCur;
    let abSq = dot(ab, ab);
    var t = 0.0;
    if (abSq > 1e-12) { t = clamp(dot(p - aCur, ab) / abSq, 0.0, 1.0); }
    let curC = aCur + ab * t;
    let prevC = aPrev + (bPrev - aPrev) * t;
    let d = p - curC;
    let lenD = length(d);
    let n = select(vec3<f32>(0.0, 1.0, 0.0), d / lenD, lenD > 1e-7);
    let radLocal = quat_rot(quat_conj(curRot), n * r);
    let prevSurf = prevC + quat_rot(prevRot, radLocal);
    let curSurf = curC + n * r;
    return SdfSample(lenD - r, n, curSurf - prevSurf);
  }
  // Box
  let localP = quat_rot(quat_conj(curRot), p - curPos);
  let h = extents;
  let q = abs(localP) - h;
  var gap = 0.0;
  var localN = vec3<f32>(0.0, 1.0, 0.0);
  var closestLocal = clamp(localP, -h, h);
  if (q.x > 0.0 || q.y > 0.0 || q.z > 0.0) {
    let outside = max(q, vec3<f32>(0.0));
    gap = length(outside);
    let s = select(vec3<f32>(1.0), vec3<f32>(-1.0), localP < vec3<f32>(0.0));
    localN = select(vec3<f32>(0.0, 1.0, 0.0), (outside * s) / gap, gap > 1e-7);
  } else if (q.x >= q.y && q.x >= q.z) {
    gap = q.x;
    let sx = select(1.0, -1.0, localP.x < 0.0);
    localN = vec3<f32>(sx, 0.0, 0.0);
    closestLocal.x = sx * h.x;
  } else if (q.y >= q.z) {
    gap = q.y;
    let sy = select(1.0, -1.0, localP.y < 0.0);
    localN = vec3<f32>(0.0, sy, 0.0);
    closestLocal.y = sy * h.y;
  } else {
    gap = q.z;
    let sz = select(1.0, -1.0, localP.z < 0.0);
    localN = vec3<f32>(0.0, 0.0, sz);
    closestLocal.z = sz * h.z;
  }
  let worldN = quat_rot(curRot, localN);
  let curW = curPos + quat_rot(curRot, closestLocal);
  let prevW = prevPos + quat_rot(prevRot, closestLocal);
  return SdfSample(gap, worldN, curW - prevW);
}

fn friction_force(mu: f32, load: f32, n: vec3<f32>, rel: vec3<f32>, eps: f32) -> vec3<f32> {
  let t = rel - dot(rel, n) * n;
  let dist = length(t);
  if (dist <= 0.0 || mu <= 0.0 || load <= 0.0) { return vec3<f32>(0.0); }
  var mag = mu * load;
  if (dist < eps && eps > 0.0) {
    let r = dist / eps;
    mag = mag * r * (2.0 - r);
  }
  return t * (-mag / dist);
}

@compute @workgroup_size(64)
fn rigid_deformable_contacts(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= cParams.numVerts || cParams.numShapes == 0u || cParams.bodyContactStiffness <= 0.0) { return; }

  let cVec = candPin[i];
  let flags = bitcast<u32>(cVec.w);
  if ((flags & 0x20000000u) != 0u) { return; }
  let bIdx = (flags >> 16u) & 0x0fffu;
  let vFilt = bodyRanges[bIdx].w;
  let vGrp = vFilt & 0xffffu;
  let vMsk = (vFilt >> 16u) & 0xffffu;
  let x = cVec.xyz;
  let prevX = posMass[i].xyz;
  let vp = vertProps[i];
  let r = select(cParams.bodyContactRadius, vp.w, vp.w > 0.0);
  let k = cParams.bodyContactStiffness;
  let vFric = vp.y;

  var gradAcc = vec3<f32>(0.0);
  for (var s = 0u; s < cParams.numShapes; s = s + 1u) {
    let base = s * 7u;
    let sFilt = bitcast<u32>(shapeWorld[base + 6u].z);
    let sGrp = sFilt & 0xffffu;
    let sMsk = (sFilt >> 16u) & 0xffffu;
    if ((vGrp & sMsk) == 0u || (sGrp & vMsk) == 0u) { continue; }
    let w0 = shapeWorld[base + 0u];
    let curPos = w0.xyz;
    let bodyIdx = bitcast<u32>(w0.w);
    let curRot = shapeWorld[base + 1u];
    let w2 = shapeWorld[base + 2u];
    let prevPos = w2.xyz;
    let packed = bitcast<u32>(w2.w);
    let shapeType = packed & 0xffu;
    let isKin = (packed >> 8u) & 1u;
    let prevRot = shapeWorld[base + 3u];
    let w4 = shapeWorld[base + 4u];
    let comW = w4.xyz;
    let shFric = w4.w;
    let extents = shapeWorld[base + 5u].xyz;

    let sdf = eval_shape_sdf(shapeType, curPos, curRot, prevPos, prevRot, extents, x);
    let pen = r - sdf.gap;
    if (pen <= 0.0) { continue; }

    let load = k * (pen / r) * pen;
    var fPart = sdf.normal * load;
    let mu = min(vFric, shFric);
    if (mu > 0.0) {
      let rel = (x - prevX) - sdf.disp;
      fPart = fPart + friction_force(mu, load, sdf.normal, rel, cParams.frictionSmooth);
    }
    gradAcc = gradAcc - fPart;

    if (isKin == 0u) {
      let surfPt = x - sdf.normal * sdf.gap;
      let rf = -fPart;
      let rTau = cross(surfPt - comW, rf);
      let bOff = bodyIdx * 8u;
      atomicAddBody(bOff + 0u, rf.x);
      atomicAddBody(bOff + 1u, rf.y);
      atomicAddBody(bOff + 2u, rf.z);
      atomicAddBody(bOff + 4u, rTau.x);
      atomicAddBody(bOff + 5u, rTau.y);
      atomicAddBody(bOff + 6u, rTau.z);
    }
  }

  if (gradAcc.x != 0.0 || gradAcc.y != 0.0 || gradAcc.z != 0.0) {
    let gOff = i * 4u;
    atomicAddGrad(gOff + 0u, gradAcc.x);
    atomicAddGrad(gOff + 1u, gradAcc.y);
    atomicAddGrad(gOff + 2u, gradAcc.z);
  }
}
`,rs=`// Two-way particle <-> rigid body spring-damper attachments.
// Storage buffers: 8 (exact WebGPU baseline limit).
// SPDX-FileCopyrightText: Copyright (c) 2026 The Newton Developers (upstream algorithms)
// SPDX-License-Identifier: Apache-2.0

struct AttachmentParams {
  invDt: f32,
  numAttachments: u32,
  _p0: u32,
  _p1: u32,
}

@group(0) @binding(0) var<uniform> aParams: AttachmentParams;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> bodyPose: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> bodyPosePrev: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> bodyMassProps: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read> attachments: array<vec4<f32>>; // 2 vec4s/attachment
@group(0) @binding(7) var<storage, read_write> gradBufAtomic: array<atomic<u32>>;
@group(0) @binding(8) var<storage, read_write> bodyForceTorqueAtomic: array<atomic<u32>>;

fn atomicAddGrad(idx: u32, val: f32) {
  if (val == 0.0) { return; }
  var oldBits = atomicLoad(&gradBufAtomic[idx]);
  loop {
    let newBits = bitcast<u32>(bitcast<f32>(oldBits) + val);
    let res = atomicCompareExchangeWeak(&gradBufAtomic[idx], oldBits, newBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

fn atomicAddBody(idx: u32, val: f32) {
  if (val == 0.0) { return; }
  var oldBits = atomicLoad(&bodyForceTorqueAtomic[idx]);
  loop {
    let newBits = bitcast<u32>(bitcast<f32>(oldBits) + val);
    let res = atomicCompareExchangeWeak(&bodyForceTorqueAtomic[idx], oldBits, newBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

@compute @workgroup_size(64)
fn rigid_attachment_forces(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= aParams.numAttachments) { return; }

  let a0 = attachments[idx * 2u];
  let a1 = attachments[idx * 2u + 1u];
  let bIdx = bitcast<u32>(a0.x);
  let vIdx = bitcast<u32>(a0.y);
  let enabled = bitcast<u32>(a0.z);
  let k = a0.w;
  if (enabled == 0u || !(k > 0.0)) { return; }
  let localPt = a1.xyz;
  let kd = a1.w;

  let bPos = bodyPose[bIdx * 2u].xyz;
  let bRot = bodyPose[bIdx * 2u + 1u];
  let bPosPrev = bodyPosePrev[bIdx * 2u].xyz;
  let bRotPrev = bodyPosePrev[bIdx * 2u + 1u];
  let comLocal = bodyMassProps[bIdx * 7u].xyz;
  let bodyFlags = bitcast<u32>(bodyMassProps[bIdx * 7u + 2u].w);

  let cVec = candPin[vIdx];
  if ((bitcast<u32>(cVec.w) & 0x20000000u) != 0u) { return; }
  let anchor = bPos + quat_rot(bRot, localPt);
  let anchorPrev = bPosPrev + quat_rot(bRotPrev, localPt);
  let C = cVec.xyz - anchor;
  let CPrev = posMass[vIdx].xyz - anchorPrev;
  let fPart = -k * C - kd * (C - CPrev) * aParams.invDt;

  // Particle gradient = -fPart
  let gOff = vIdx * 4u;
  atomicAddGrad(gOff + 0u, -fPart.x);
  atomicAddGrad(gOff + 1u, -fPart.y);
  atomicAddGrad(gOff + 2u, -fPart.z);

  if ((bodyFlags & 1u) == 0u) {
    let comW = bPos + quat_rot(bRot, comLocal);
    let rf = -fPart;
    let tau = cross(anchor - comW, rf);
    let bOff = bIdx * 8u;
    atomicAddBody(bOff + 0u, rf.x);
    atomicAddBody(bOff + 1u, rf.y);
    atomicAddBody(bOff + 2u, rf.z);
    atomicAddBody(bOff + 4u, tau.x);
    atomicAddBody(bOff + 5u, tau.y);
    atomicAddBody(bOff + 6u, tau.z);
  }
}
`,as=`// Anti-tunneling DAT truncation of deformable vertices against dynamic rigid primitive shapes.
// Storage buffers: 5 (<= 8 WebGPU baseline limit).

struct RigidDatParams {
  numVerts: u32,
  numShapes: u32,
  gamma: f32,
  _pad: u32,
}

@group(0) @binding(0) var<uniform> params: RigidDatParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> dispBuf: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> shapeWorld: array<vec4<f32>>; // 7 vec4s/shape
@group(0) @binding(4) var<storage, read_write> fractionsU32: array<atomic<u32>>;
@group(0) @binding(5) var<storage, read> bodyRanges: array<vec4<u32>>; // x=vOff, y=vCnt, z=id, w=collisionFilter

fn quat_conj(q: vec4<f32>) -> vec4<f32> { return vec4<f32>(-q.xyz, q.w); }

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn eval_shape_gn(shapeType: u32, curPos: vec3<f32>, curRot: vec4<f32>, extents: vec3<f32>, p: vec3<f32>) -> vec4<f32> {
  if (shapeType == 0u) {
    let d = p - curPos;
    let l = length(d);
    let n = select(vec3<f32>(0.0, 1.0, 0.0), d / l, l > 1e-7);
    return vec4<f32>(n, l - extents.x);
  }
  if (shapeType == 2u) {
    let hh = extents.y;
    let a = curPos + quat_rot(curRot, vec3<f32>(0.0, -hh, 0.0));
    let b = curPos + quat_rot(curRot, vec3<f32>(0.0, hh, 0.0));
    let ab = b - a;
    let abSq = dot(ab, ab);
    let t = select(0.0, clamp(dot(p - a, ab) / abSq, 0.0, 1.0), abSq > 1e-12);
    let d = p - (a + ab * t);
    let l = length(d);
    let n = select(vec3<f32>(0.0, 1.0, 0.0), d / l, l > 1e-7);
    return vec4<f32>(n, l - extents.x);
  }
  let localP = quat_rot(quat_conj(curRot), p - curPos);
  let h = extents;
  let q = abs(localP) - h;
  var gap = 0.0;
  var localN = vec3<f32>(0.0, 1.0, 0.0);
  if (q.x > 0.0 || q.y > 0.0 || q.z > 0.0) {
    let outside = max(q, vec3<f32>(0.0));
    gap = length(outside);
    let s = select(vec3<f32>(1.0), vec3<f32>(-1.0), localP < vec3<f32>(0.0));
    localN = select(vec3<f32>(0.0, 1.0, 0.0), (outside * s) / gap, gap > 1e-7);
  } else if (q.x >= q.y && q.x >= q.z) {
    gap = q.x;
    localN = vec3<f32>(select(1.0, -1.0, localP.x < 0.0), 0.0, 0.0);
  } else if (q.y >= q.z) {
    gap = q.y;
    localN = vec3<f32>(0.0, select(1.0, -1.0, localP.y < 0.0), 0.0);
  } else {
    gap = q.z;
    localN = vec3<f32>(0.0, 0.0, select(1.0, -1.0, localP.z < 0.0));
  }
  return vec4<f32>(quat_rot(curRot, localN), gap);
}

@compute @workgroup_size(64)
fn rigid_dat_truncate(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts || params.numShapes == 0u) { return; }

  let flags = bitcast<u32>(candPin[i].w);
  if ((flags & 0x20008001u) != 0u) { return; }
  let d = dispBuf[i].xyz;
  if (dot(d, d) <= 0.0) { return; }

  let bIdx = (flags >> 16u) & 0x0fffu;
  let vFilt = bodyRanges[bIdx].w;
  let vGrp = vFilt & 0xffffu;
  let vMsk = (vFilt >> 16u) & 0xffffu;

  let cur = candPin[i].xyz;
  var tMin = 1.0;
  let minGap = 1e-5;
  for (var s = 0u; s < params.numShapes; s = s + 1u) {
    let base = s * 7u;
    let sFilt = bitcast<u32>(shapeWorld[base + 6u].z);
    let sGrp = sFilt & 0xffffu;
    let sMsk = (sFilt >> 16u) & 0xffffu;
    if ((vGrp & sMsk) == 0u || (sGrp & vMsk) == 0u) { continue; }
    let curPos = shapeWorld[base + 0u].xyz;
    let curRot = shapeWorld[base + 1u];
    let packed = bitcast<u32>(shapeWorld[base + 2u].w);
    let shapeType = packed & 0xffu;
    let extents = shapeWorld[base + 5u].xyz;
    let gn = eval_shape_gn(shapeType, curPos, curRot, extents, cur);
    let s0 = gn.w - minGap;
    let dn = dot(gn.xyz, d);
    if (s0 > 0.0 && s0 + dn < 0.0) {
      let t = clamp((s0 / (-dn)) * params.gamma, 0.0, 1.0);
      tMin = min(tMin, t);
    }
  }
  if (tMin < 1.0) {
    atomicMin(&fractionsU32[i], bitcast<u32>(tMin));
  }
}
`,is=`// Post-solve rigid-shape -> sleeping-deformable wake pass (runs once per substep on
// converged bodyPose vs bodyPosePrev, strictly when sleeping.enabled is true).
// Storage buffers: 5 (<= 8 WebGPU baseline limit).
// SPDX-FileCopyrightText: Copyright (c) 2026 The Newton Developers (upstream algorithms)
// SPDX-License-Identifier: Apache-2.0

struct RigidWakeParams {
  numVerts: u32,
  numShapes: u32,
  numAttachments: u32,
  _pad: u32,
  bodyContactRadius: f32,
  wakeDistSq: f32,
  _p0: f32,
  _p1: f32,
}

@group(0) @binding(0) var<uniform> wParams: RigidWakeParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> vertProps: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> shapeWorld: array<vec4<f32>>; // 7 vec4s/shape
@group(0) @binding(4) var<storage, read> bodyRanges: array<vec4<u32>>; // .w = collisionFilter
@group(0) @binding(5) var<storage, read_write> wakeSticky: array<atomic<u32>>;

fn quat_conj(q: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(-q.xyz, q.w);
}

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn eval_shape_gap(shapeType: u32, pos: vec3<f32>, rot: vec4<f32>, extents: vec3<f32>, p: vec3<f32>) -> f32 {
  if (shapeType == 0u) {
    return length(p - pos) - extents.x;
  }
  if (shapeType == 2u) {
    let hh = extents.y;
    let a = pos + quat_rot(rot, vec3<f32>(0.0, -hh, 0.0));
    let b = pos + quat_rot(rot, vec3<f32>(0.0, hh, 0.0));
    let ab = b - a;
    let abSq = dot(ab, ab);
    let t = select(0.0, clamp(dot(p - a, ab) / abSq, 0.0, 1.0), abSq > 1e-12);
    return length(p - (a + ab * t)) - extents.x;
  }
  let localP = quat_rot(quat_conj(rot), p - pos);
  let q = abs(localP) - extents;
  if (q.x > 0.0 || q.y > 0.0 || q.z > 0.0) {
    return length(max(q, vec3<f32>(0.0)));
  }
  return max(q.x, max(q.y, q.z));
}

@compute @workgroup_size(64)
fn rigid_wake_shapes(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= wParams.numVerts || wParams.numShapes == 0u) { return; }

  let cVec = candPin[i];
  let flags = bitcast<u32>(cVec.w);
  // Only test sleeping (FLAG_INACTIVE) non-disabled vertices
  if ((flags & 0x20000000u) != 0u || (flags & 0x8000u) == 0u) { return; }

  let bIdx = (flags >> 16u) & 0x0fffu;
  let vFilt = bodyRanges[bIdx].w;
  let vGrp = vFilt & 0xffffu;
  let vMsk = (vFilt >> 16u) & 0xffffu;
  let x = cVec.xyz;
  let vp = vertProps[i];
  let r = select(wParams.bodyContactRadius, vp.w, vp.w > 0.0);

  for (var s = 0u; s < wParams.numShapes; s = s + 1u) {
    let base = s * 7u;
    let sFilt = bitcast<u32>(shapeWorld[base + 6u].z);
    let sGrp = sFilt & 0xffffu;
    let sMsk = (sFilt >> 16u) & 0xffffu;
    if ((vGrp & sMsk) == 0u || (sGrp & vMsk) == 0u) { continue; }

    let curPos = shapeWorld[base + 0u].xyz;
    let curRot = shapeWorld[base + 1u];
    let w2 = shapeWorld[base + 2u];
    let prevPos = w2.xyz;
    let prevRot = shapeWorld[base + 3u];

    let shapeType = bitcast<u32>(w2.w) & 0xffu;
    let extents = shapeWorld[base + 5u].xyz;
    // Only consider shapes within contact radius at current (incoming) or previous (support loss) pose
    if (eval_shape_gap(shapeType, curPos, curRot, extents, x) >= r &&
        eval_shape_gap(shapeType, prevPos, prevRot, extents, x) >= r) {
      continue;
    }

    // Wake iff the rigid shape actually moved faster than speedThreshold at its center or at x
    let dPos = curPos - prevPos;
    var shapeMoved = dot(dPos, dPos) > wParams.wakeDistSq;
    if (!shapeMoved) {
      let localPrev = quat_rot(quat_conj(prevRot), x - prevPos);
      let dCarry = (curPos + quat_rot(curRot, localPrev)) - x;
      shapeMoved = dot(dCarry, dCarry) > wParams.wakeDistSq;
    }
    if (shapeMoved) {
      atomicStore(&wakeSticky[bIdx], 1u);
      return;
    }
  }
}
`,ss=`// Post-solve rigid-attachment -> sleeping-deformable wake pass (runs once per substep on
// converged bodyPose vs bodyPosePrev, strictly when sleeping.enabled is true).
// Storage buffers: 5 (<= 8 WebGPU baseline limit).
// SPDX-FileCopyrightText: Copyright (c) 2026 The Newton Developers (upstream algorithms)
// SPDX-License-Identifier: Apache-2.0

struct RigidWakeParams {
  numVerts: u32,
  numShapes: u32,
  numAttachments: u32,
  _pad: u32,
  bodyContactRadius: f32,
  wakeDistSq: f32,
  _p0: f32,
  _p1: f32,
}

@group(0) @binding(0) var<uniform> wParams: RigidWakeParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> bodyPose: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> bodyPosePrev: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> attachments: array<vec4<f32>>; // 2 vec4s/attachment
@group(0) @binding(5) var<storage, read_write> wakeSticky: array<atomic<u32>>;

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

@compute @workgroup_size(64)
fn rigid_wake_attachments(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= wParams.numAttachments) { return; }

  let a0 = attachments[idx * 2u];
  let a1 = attachments[idx * 2u + 1u];
  let rbIdx = bitcast<u32>(a0.x);
  let vIdx = bitcast<u32>(a0.y);
  let enabled = bitcast<u32>(a0.z);
  let k = a0.w;
  if (enabled == 0u || !(k > 0.0)) { return; }

  let flags = bitcast<u32>(candPin[vIdx].w);
  // Skip disabled vertices; fire for both sleeping (to wake immediately) and awake
  // (to reset quietTime while the attached rigid anchor is actively moving).
  if ((flags & 0x20000000u) != 0u) { return; }

  let localPt = a1.xyz;
  let bPos = bodyPose[rbIdx * 2u].xyz;
  let bRot = bodyPose[rbIdx * 2u + 1u];
  let bPosPrev = bodyPosePrev[rbIdx * 2u].xyz;
  let bRotPrev = bodyPosePrev[rbIdx * 2u + 1u];

  let anchor = bPos + quat_rot(bRot, localPt);
  let anchorPrev = bPosPrev + quat_rot(bRotPrev, localPt);
  let d = anchor - anchorPrev;
  if (dot(d, d) > wParams.wakeDistSq) {
    let defBodyIdx = (flags >> 16u) & 0x0fffu;
    atomicStore(&wakeSticky[defBodyIdx], 1u);
  }
}
`,os=`// Step-start history option & scale carry clamping for NeDORigid.
// Storage buffers: 2 (<= 8 WebGPU baseline limit).

struct RigidStepStartParams {
  numBodies: u32,
  numGroups: u32,
  clearVectors: u32, // 1 for 'clear' | 'keep_scale'
  resetScale: u32,   // 1 for 'clear' | 'reset_scale'
  carryRadius: f32,  // log(scaleCarryRatio)
  _p0: u32,
  _p1: u32,
  _p2: u32,
}

@group(0) @binding(0) var<uniform> params: RigidStepStartParams;
@group(0) @binding(1) var<storage, read_write> rigidHistData: array<f32>;     // B * 36
@group(0) @binding(2) var<storage, read_write> rigidGroupState: array<vec4<f32>>; // G * 2

@compute @workgroup_size(64)
fn rigid_step_start_history(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (params.clearVectors != 0u && idx < params.numBodies) {
    let base = idx * 36u;
    for (var c = 0u; c < 36u; c = c + 1u) {
      rigidHistData[base + c] = 0.0;
    }
  }
  if (idx < params.numGroups) {
    var gs = rigidGroupState[idx * 2u]; // x=logLin, y=logAng, z=initLin, w=initAng
    if (params.resetScale != 0u) {
      gs.x = gs.z;
      gs.y = gs.w;
    }
    if (params.carryRadius > 0.0) {
      gs.x = clamp(gs.x, gs.z - params.carryRadius, gs.z + params.carryRadius);
      gs.y = clamp(gs.y, gs.w - params.carryRadius, gs.w + params.carryRadius);
    }
    rigidGroupState[idx * 2u] = gs;
  }
}
`,ls=`// Stage 1 of NeDORigid pre-network:
// 1. Parallel-transport 36-float history into current body orientation
// 2. Transform (-force, -torque) into body frame (zero on kinematic)
// 3. Atomic-max per-object translation & rotation gradient peaks
// Storage buffers: 7 (<= 8 WebGPU baseline limit).
// SPDX-FileCopyrightText: Copyright (c) 2026 The Newton Developers (upstream algorithms)
// SPDX-License-Identifier: Apache-2.0

struct RigidPreParams {
  numBodies: u32,
  numObjects: u32,
  _p0: u32,
  _p1: u32,
}

@group(0) @binding(0) var<uniform> params: RigidPreParams;
@group(0) @binding(1) var<storage, read> bodyPose: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> bodyMassProps: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> bodyForceTorque: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read_write> rigidHistRot: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read_write> rigidHistData: array<f32>; // B * 36
@group(0) @binding(6) var<storage, read_write> rigidGradBody: array<f32>; // B * 6
@group(0) @binding(7) var<storage, read_write> rigidObjStats: array<atomic<u32>>; // O * 4: peak0, peak1, sq0, sq1

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn quat_rot_inv(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v - q.w * t + cross(q.xyz, t);
}

fn relative_rotation(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> {
  let near = select(b, -b, dot(a, b) < 0.0);
  let ax = -a.x; let ay = -a.y; let az = -a.z; let aw = a.w;
  let d = near - a;
  return vec4<f32>(
    aw * d.x + ax * d.w + ay * d.z - az * d.y,
    aw * d.y - ax * d.z + ay * d.w + az * d.x,
    aw * d.z + ax * d.y - ay * d.x + az * d.w,
    dot(a, near),
  );
}

@compute @workgroup_size(64)
fn rigid_transport_and_grad(@builtin(global_invocation_id) gid: vec3<u32>) {
  let b = gid.x;
  if (b >= params.numBodies) { return; }

  let qCur = bodyPose[b * 2u + 1u];
  let qOld = rigidHistRot[b];
  let rel = relative_rotation(qCur, qOld);

  // Rotate all 12 vec3 slices in rigidHistData[b*36 .. b*36+36)
  let hBase = b * 36u;
  for (var col = 0u; col < 36u; col = col + 3u) {
    let v = vec3<f32>(rigidHistData[hBase + col], rigidHistData[hBase + col + 1u], rigidHistData[hBase + col + 2u]);
    let rv = quat_rot(rel, v);
    rigidHistData[hBase + col] = rv.x;
    rigidHistData[hBase + col + 1u] = rv.y;
    rigidHistData[hBase + col + 2u] = rv.z;
  }
  rigidHistRot[b] = qCur;

  let flags = bitcast<u32>(bodyMassProps[b * 7u + 2u].w);
  let isKin = (flags & 1u) != 0u;
  let objId = (flags >> 1u) & 0x7fffu;

  var gt = vec3<f32>(0.0);
  var gr = vec3<f32>(0.0);
  if (!isKin) {
    let f = bodyForceTorque[b * 2u].xyz;
    let tau = bodyForceTorque[b * 2u + 1u].xyz;
    gt = -quat_rot_inv(qCur, f);
    gr = -quat_rot_inv(qCur, tau);
  }

  let gBase = b * 6u;
  rigidGradBody[gBase + 0u] = gt.x;
  rigidGradBody[gBase + 1u] = gt.y;
  rigidGradBody[gBase + 2u] = gt.z;
  rigidGradBody[gBase + 3u] = gr.x;
  rigidGradBody[gBase + 4u] = gr.y;
  rigidGradBody[gBase + 5u] = gr.z;

  // Non-negative f32 preserves order under u32 atomicMax
  let p0 = max(max(abs(gt.x), abs(gt.y)), abs(gt.z));
  let p1 = max(max(abs(gr.x), abs(gr.y)), abs(gr.z));
  atomicMax(&rigidObjStats[objId * 4u + 0u], bitcast<u32>(p0));
  atomicMax(&rigidObjStats[objId * 4u + 1u], bitcast<u32>(p1));
}
`,us=`// Stage 2 of NeDORigid pre-network: accumulate peak-scaled squares per object.
// Storage buffers: 3 (<= 8 WebGPU baseline limit).

struct RigidPreParams {
  numBodies: u32,
  numObjects: u32,
  _p0: u32,
  _p1: u32,
}

@group(0) @binding(0) var<uniform> params: RigidPreParams;
@group(0) @binding(1) var<storage, read> bodyMassProps: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> rigidGradBody: array<f32>;
@group(0) @binding(3) var<storage, read_write> rigidObjStats: array<atomic<u32>>; // O * 4

fn atomicAddF32(idx: u32, val: f32) {
  if (val == 0.0) { return; }
  var oldBits = atomicLoad(&rigidObjStats[idx]);
  loop {
    let newBits = bitcast<u32>(bitcast<f32>(oldBits) + val);
    let res = atomicCompareExchangeWeak(&rigidObjStats[idx], oldBits, newBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

@compute @workgroup_size(64)
fn rigid_accum_sq(@builtin(global_invocation_id) gid: vec3<u32>) {
  let b = gid.x;
  if (b >= params.numBodies) { return; }

  let flags = bitcast<u32>(bodyMassProps[b * 7u + 2u].w);
  if ((flags & 1u) != 0u) { return; }
  let objId = (flags >> 1u) & 0x7fffu;

  let peak0 = bitcast<f32>(atomicLoad(&rigidObjStats[objId * 4u + 0u]));
  let peak1 = bitcast<f32>(atomicLoad(&rigidObjStats[objId * 4u + 1u]));
  let div0 = select(1.0, peak0, peak0 > 0.0);
  let div1 = select(1.0, peak1, peak1 > 0.0);

  let gBase = b * 6u;
  let gt = vec3<f32>(rigidGradBody[gBase], rigidGradBody[gBase + 1u], rigidGradBody[gBase + 2u]) / div0;
  let gr = vec3<f32>(rigidGradBody[gBase + 3u], rigidGradBody[gBase + 4u], rigidGradBody[gBase + 5u]) / div1;

  atomicAddF32(objId * 4u + 2u, dot(gt, gt));
  atomicAddF32(objId * 4u + 3u, dot(gr, gr));
}
`,cs=`// Stage 3 of NeDORigid pre-network: pack 42D soft-clipped body features.
// Storage buffers: 6 (<= 8 WebGPU baseline limit).
// SPDX-FileCopyrightText: Copyright (c) 2026 The Newton Developers (upstream algorithms)
// SPDX-License-Identifier: Apache-2.0

struct RigidPreParams {
  numBodies: u32,
  numObjects: u32,
  _p0: u32,
  _p1: u32,
}

const F32_TINY: f32 = 1.17549435e-38;

@group(0) @binding(0) var<uniform> params: RigidPreParams;
@group(0) @binding(1) var<storage, read> bodyMassProps: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> rigidGradBody: array<f32>;  // B * 6
@group(0) @binding(3) var<storage, read> rigidHistData: array<f32>;  // B * 36
@group(0) @binding(4) var<storage, read> rigidObjStats: array<f32>;  // O * 4
@group(0) @binding(5) var<storage, read> rigidObjMeta: array<f32>;   // O (freeCount)
@group(0) @binding(6) var<storage, read_write> rigidFeatures: array<f32>; // B * 42

fn soft_clip(x: f32) -> f32 {
  return 10.0 * tanh(clamp(x * 0.1, -20.0, 20.0));
}

fn at_least(v: f32, lo: f32) -> f32 {
  if (v < lo) { return lo; }
  return v;
}

@compute @workgroup_size(64)
fn rigid_build_features(@builtin(global_invocation_id) gid: vec3<u32>) {
  let b = gid.x;
  if (b >= params.numBodies) { return; }

  let fBase = b * 42u;
  let flags = bitcast<u32>(bodyMassProps[b * 7u + 2u].w);
  if ((flags & 1u) != 0u) {
    for (var c = 0u; c < 42u; c = c + 1u) {
      rigidFeatures[fBase + c] = 0.0;
    }
    return;
  }

  let objId = (flags >> 1u) & 0x7fffu;
  let freeCnt = max(rigidObjMeta[objId], 1.0);
  let denom = 3.0 * freeCnt;
  let peak0 = rigidObjStats[objId * 4u + 0u];
  let peak1 = rigidObjStats[objId * 4u + 1u];
  let sq0 = rigidObjStats[objId * 4u + 2u];
  let sq1 = rigidObjStats[objId * 4u + 3u];
  let rmsT = at_least(peak0 * sqrt(sq0 / denom), F32_TINY);
  let rmsR = at_least(peak1 * sqrt(sq1 / denom), F32_TINY);

  let gBase = b * 6u;
  let hBase = b * 36u; // [0..5]=lastGrad, [6..11]=lastUpd, [12..23]=older0(grad6,dir6), [24..35]=older1(grad6,dir6)
  for (var c = 0u; c < 6u; c = c + 1u) {
    let rms = select(rmsR, rmsT, c < 3u);
    rigidFeatures[fBase + c] = soft_clip(rigidGradBody[gBase + c] / rms);
    rigidFeatures[fBase + 6u + c] = soft_clip(rigidHistData[hBase + c] / rms);
    rigidFeatures[fBase + 12u + c] = soft_clip(rigidHistData[hBase + 6u + c]);
    rigidFeatures[fBase + 18u + c] = soft_clip(rigidHistData[hBase + 12u + c] / rms);
    rigidFeatures[fBase + 24u + c] = soft_clip(rigidHistData[hBase + 18u + c]);
    rigidFeatures[fBase + 30u + c] = soft_clip(rigidHistData[hBase + 24u + c] / rms);
    rigidFeatures[fBase + 36u + c] = soft_clip(rigidHistData[hBase + 30u + c]);
  }
}
`,ds=`// Fused single-workgroup NeDORigid pre-network (for numBodies <= 64 && numObjects <= 64):
// combines rigid_transport_and_grad + rigid_accum_sq + rigid_build_features into 1 dispatch
// with workgroup-shared peak/sumSq reductions (zero global rigidObjStats atomics).
// Storage buffers: 8 (<= 8 WebGPU baseline limit).
// SPDX-FileCopyrightText: Copyright (c) 2026 The Newton Developers (upstream algorithms)
// SPDX-License-Identifier: Apache-2.0

struct RigidPreParams {
  numBodies: u32,
  numObjects: u32,
  _p0: u32,
  _p1: u32,
}

const F32_TINY: f32 = 1.17549435e-38;

@group(0) @binding(0) var<uniform> params: RigidPreParams;
@group(0) @binding(1) var<storage, read> bodyPose: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> bodyMassProps: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> bodyForceTorque: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read_write> rigidHistRot: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read_write> rigidHistData: array<f32>; // B * 36
@group(0) @binding(6) var<storage, read_write> rigidGradBody: array<f32>; // B * 6
@group(0) @binding(7) var<storage, read> rigidObjMeta: array<f32>;        // O (freeCount)
@group(0) @binding(8) var<storage, read_write> rigidFeatures: array<f32>; // B * 42

var<workgroup> smPeak0: array<atomic<u32>, 64>;
var<workgroup> smPeak1: array<atomic<u32>, 64>;
var<workgroup> smBodySq0: array<f32, 64>;
var<workgroup> smBodySq1: array<f32, 64>;
var<workgroup> smBodyObj: array<u32, 64>;
var<workgroup> smObjSq0: array<f32, 64>;
var<workgroup> smObjSq1: array<f32, 64>;

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn quat_rot_inv(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v - q.w * t + cross(q.xyz, t);
}

fn relative_rotation(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> {
  let near = select(b, -b, dot(a, b) < 0.0);
  let ax = -a.x; let ay = -a.y; let az = -a.z; let aw = a.w;
  let d = near - a;
  return vec4<f32>(
    aw * d.x + ax * d.w + ay * d.z - az * d.y,
    aw * d.y - ax * d.z + ay * d.w + az * d.x,
    aw * d.z + ax * d.y - ay * d.x + az * d.w,
    dot(a, near),
  );
}

fn soft_clip(x: f32) -> f32 {
  return 10.0 * tanh(clamp(x * 0.1, -20.0, 20.0));
}

fn at_least(v: f32, lo: f32) -> f32 {
  if (v < lo) { return lo; }
  return v;
}

@compute @workgroup_size(64)
fn rigid_pre_single_wg(@builtin(local_invocation_id) lid: vec3<u32>) {
  let b = lid.x;
  atomicStore(&smPeak0[b], 0u);
  atomicStore(&smPeak1[b], 0u);
  smBodySq0[b] = 0.0;
  smBodySq1[b] = 0.0;
  smBodyObj[b] = 0xffffffffu;
  workgroupBarrier();

  let isValid = b < params.numBodies;
  var isKin = true;
  var objId = 0u;
  var gt = vec3<f32>(0.0);
  var gr = vec3<f32>(0.0);

  // Stage 1: parallel-transport history + body-frame gradient + per-object peak
  if (isValid) {
    let qCur = bodyPose[b * 2u + 1u];
    let qOld = rigidHistRot[b];
    let rel = relative_rotation(qCur, qOld);

    let hBase = b * 36u;
    for (var col = 0u; col < 36u; col = col + 3u) {
      let v = vec3<f32>(rigidHistData[hBase + col], rigidHistData[hBase + col + 1u], rigidHistData[hBase + col + 2u]);
      let rv = quat_rot(rel, v);
      rigidHistData[hBase + col] = rv.x;
      rigidHistData[hBase + col + 1u] = rv.y;
      rigidHistData[hBase + col + 2u] = rv.z;
    }
    rigidHistRot[b] = qCur;

    let flags = bitcast<u32>(bodyMassProps[b * 7u + 2u].w);
    isKin = (flags & 1u) != 0u;
    objId = (flags >> 1u) & 0x7fffu;

    if (!isKin) {
      let f = bodyForceTorque[b * 2u].xyz;
      let tau = bodyForceTorque[b * 2u + 1u].xyz;
      gt = -quat_rot_inv(qCur, f);
      gr = -quat_rot_inv(qCur, tau);
      smBodyObj[b] = objId;
    }

    let gBase = b * 6u;
    rigidGradBody[gBase + 0u] = gt.x;
    rigidGradBody[gBase + 1u] = gt.y;
    rigidGradBody[gBase + 2u] = gt.z;
    rigidGradBody[gBase + 3u] = gr.x;
    rigidGradBody[gBase + 4u] = gr.y;
    rigidGradBody[gBase + 5u] = gr.z;

    let p0 = max(max(abs(gt.x), abs(gt.y)), abs(gt.z));
    let p1 = max(max(abs(gr.x), abs(gr.y)), abs(gr.z));
    atomicMax(&smPeak0[objId], bitcast<u32>(p0));
    atomicMax(&smPeak1[objId], bitcast<u32>(p1));
  }
  workgroupBarrier();

  // Stage 2: deterministic per-object peak-scaled sum of squares (zero atomics!)
  if (isValid && !isKin) {
    let peak0 = bitcast<f32>(atomicLoad(&smPeak0[objId]));
    let peak1 = bitcast<f32>(atomicLoad(&smPeak1[objId]));
    let div0 = select(1.0, peak0, peak0 > 0.0);
    let div1 = select(1.0, peak1, peak1 > 0.0);
    let st = gt / div0;
    let sr = gr / div1;
    smBodySq0[b] = dot(st, st);
    smBodySq1[b] = dot(sr, sr);
  }
  workgroupBarrier();

  if (b < params.numObjects) {
    var s0 = 0.0;
    var s1 = 0.0;
    for (var j = 0u; j < params.numBodies; j = j + 1u) {
      if (smBodyObj[j] == b) {
        s0 = s0 + smBodySq0[j];
        s1 = s1 + smBodySq1[j];
      }
    }
    smObjSq0[b] = s0;
    smObjSq1[b] = s1;
  }
  workgroupBarrier();

  // Stage 3: pack 42D soft-clipped body features
  if (!isValid) { return; }
  let fBase = b * 42u;
  if (isKin) {
    for (var c = 0u; c < 42u; c = c + 1u) {
      rigidFeatures[fBase + c] = 0.0;
    }
    return;
  }

  let freeCnt = max(rigidObjMeta[objId], 1.0);
  let denom = 3.0 * freeCnt;
  let peak0 = bitcast<f32>(atomicLoad(&smPeak0[objId]));
  let peak1 = bitcast<f32>(atomicLoad(&smPeak1[objId]));
  let sq0 = smObjSq0[objId];
  let sq1 = smObjSq1[objId];
  let rmsT = at_least(peak0 * sqrt(sq0 / denom), F32_TINY);
  let rmsR = at_least(peak1 * sqrt(sq1 / denom), F32_TINY);

  let hBase = b * 36u;
  var gArr = array<f32, 6>(gt.x, gt.y, gt.z, gr.x, gr.y, gr.z);
  for (var c = 0u; c < 6u; c = c + 1u) {
    let rms = select(rmsR, rmsT, c < 3u);
    rigidFeatures[fBase + c] = soft_clip(gArr[c] / rms);
    rigidFeatures[fBase + 6u + c] = soft_clip(rigidHistData[hBase + c] / rms);
    rigidFeatures[fBase + 12u + c] = soft_clip(rigidHistData[hBase + 6u + c]);
    rigidFeatures[fBase + 18u + c] = soft_clip(rigidHistData[hBase + 12u + c] / rms);
    rigidFeatures[fBase + 24u + c] = soft_clip(rigidHistData[hBase + 18u + c]);
    rigidFeatures[fBase + 30u + c] = soft_clip(rigidHistData[hBase + 24u + c] / rms);
    rigidFeatures[fBase + 36u + c] = soft_clip(rigidHistData[hBase + 30u + c]);
  }
}
`,ps=`// NeDORigid Stage 1 GNN: input_encoder(42 -> 192 -> 192, SiLU) + LayerNorm1 -> rigidH0V.
// @workgroup_size(192): 1 body per workgroup (6 exact 32-wide SIMDgroups), 1 channel per thread.
// Weights are transposed [in, out] for 100% unit-stride coalesced loads across all 192 threads.
// Shared memory: sFeat[42] + sVec[192] + sRed[192] = 1,704 bytes.
// Storage buffers: 3 (<= 8 WebGPU baseline limit).

struct RigidNnParams {
  numBodies: u32,
  numGroups: u32,
  scaleResponse: u32, // 0=original, 1=log_reciprocal
  _pad: u32,
}

const W_ENC0_W: u32 = 0u;
const W_ENC0_B: u32 = 8064u;
const W_ENC2_W: u32 = 8256u;
const W_ENC2_B: u32 = 45120u;
const W_NORM1_W: u32 = 45312u;
const W_NORM1_B: u32 = 45504u;
const LN_EPS: f32 = 1e-5;

@group(0) @binding(0) var<uniform> params: RigidNnParams;
@group(0) @binding(1) var<storage, read> rigidFeatures: array<f32>;
@group(0) @binding(2) var<storage, read> rigidWeights: array<f32>;
@group(0) @binding(3) var<storage, read_write> rigidH0V: array<f32>; // B * 384 (192 h0 + 192 v)

var<workgroup> sFeat: array<f32, 42>;
var<workgroup> sVec: array<f32, 192>;
var<workgroup> sRed: array<f32, 192>;

fn silu(x: f32) -> f32 {
  return x / (1.0 + exp(-clamp(x, -40.0, 40.0)));
}

@compute @workgroup_size(192)
fn rigid_nn_encode(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let b = wgId.x;
  if (b >= params.numBodies) { return; }
  let t = lid.x; // 0..191

  if (t < 42u) {
    sFeat[t] = rigidFeatures[b * 42u + t];
  }
  workgroupBarrier();

  // Linear(42 -> 192) + SiLU (transposed [42, 192], 100% coalesced)
  var a0 = rigidWeights[W_ENC0_B + t];
  var a1 = 0.0;
  var a2 = 0.0;
  var a3 = 0.0;
  for (var k = 0u; k < 40u; k = k + 4u) {
    let base = W_ENC0_W + k * 192u + t;
    a0 = fma(rigidWeights[base + 0u], sFeat[k + 0u], a0);
    a1 = fma(rigidWeights[base + 192u], sFeat[k + 1u], a1);
    a2 = fma(rigidWeights[base + 384u], sFeat[k + 2u], a2);
    a3 = fma(rigidWeights[base + 576u], sFeat[k + 3u], a3);
  }
  let base40 = W_ENC0_W + 40u * 192u + t;
  a0 = fma(rigidWeights[base40 + 0u], sFeat[40u], a0);
  a1 = fma(rigidWeights[base40 + 192u], sFeat[41u], a1);
  sVec[t] = silu((a0 + a1) + (a2 + a3));
  workgroupBarrier();

  // Linear(192 -> 192) -> h0 (transposed [192, 192], 100% coalesced)
  var h0 = rigidWeights[W_ENC2_B + t];
  var h1 = 0.0;
  var h2 = 0.0;
  var h3 = 0.0;
  for (var k = 0u; k < 192u; k = k + 4u) {
    let base = W_ENC2_W + k * 192u + t;
    h0 = fma(rigidWeights[base + 0u], sVec[k + 0u], h0);
    h1 = fma(rigidWeights[base + 192u], sVec[k + 1u], h1);
    h2 = fma(rigidWeights[base + 384u], sVec[k + 2u], h2);
    h3 = fma(rigidWeights[base + 576u], sVec[k + 3u], h3);
  }
  let h = (h0 + h1) + (h2 + h3);

  let outBase = b * 384u;
  rigidH0V[outBase + t] = h;

  // LayerNorm1(h0) -> v (parallel 192-thread tree reduction in FP32)
  sRed[t] = h;
  workgroupBarrier();
  if (t < 64u) { sRed[t] = sRed[t] + sRed[t + 128u]; }
  workgroupBarrier();
  if (t < 64u) { sRed[t] = sRed[t] + sRed[t + 64u]; }
  workgroupBarrier();
  if (t < 32u) { sRed[t] = sRed[t] + sRed[t + 32u]; }
  workgroupBarrier();
  if (t < 16u) { sRed[t] = sRed[t] + sRed[t + 16u]; }
  workgroupBarrier();
  if (t < 8u) { sRed[t] = sRed[t] + sRed[t + 8u]; }
  workgroupBarrier();
  let mean = (sRed[0] + sRed[1] + sRed[2] + sRed[3] + sRed[4] + sRed[5] + sRed[6] + sRed[7]) * (1.0 / 192.0);
  workgroupBarrier();

  let d = h - mean;
  sRed[t] = d * d;
  workgroupBarrier();
  if (t < 64u) { sRed[t] = sRed[t] + sRed[t + 128u]; }
  workgroupBarrier();
  if (t < 64u) { sRed[t] = sRed[t] + sRed[t + 64u]; }
  workgroupBarrier();
  if (t < 32u) { sRed[t] = sRed[t] + sRed[t + 32u]; }
  workgroupBarrier();
  if (t < 16u) { sRed[t] = sRed[t] + sRed[t + 16u]; }
  workgroupBarrier();
  if (t < 8u) { sRed[t] = sRed[t] + sRed[t + 8u]; }
  workgroupBarrier();
  let varVal = (sRed[0] + sRed[1] + sRed[2] + sRed[3] + sRed[4] + sRed[5] + sRed[6] + sRed[7]) * (1.0 / 192.0);
  let invStd = inverseSqrt(varVal + LN_EPS);

  rigidH0V[outBase + 192u + t] = d * invStd * rigidWeights[W_NORM1_W + t] + rigidWeights[W_NORM1_B + t];
}
`,fs=`// FP16-accelerated NeDORigid Stage 1 GNN: input_encoder(42 -> 192 -> 192, SiLU) + LayerNorm1 -> rigidH0V.
// @workgroup_size(192): 1 body per workgroup (6 exact 32-wide SIMDgroups), 1 channel per thread.
// Uses K-blocked vec4<f16> weights & native vec4<f16> FMAs (4x fewer load instructions + 2x FP16 ALU).
// Input features, SiLU, LayerNorm stats, and rigidH0V output stay strictly FP32.
// Shared memory: sFeat4[11] (88 B) + sVec4[48] (384 B) + sRed[192] (768 B) = 1,240 bytes.
// Storage buffers: 3 (<= 8 WebGPU baseline limit).

enable f16;

struct RigidNnParams {
  numBodies: u32,
  numGroups: u32,
  scaleResponse: u32,
  _pad: u32,
}

const WV_ENC0_W: u32 = 0u;
const WV_ENC0_B: u32 = 2112u;
const WV_ENC2_W: u32 = 2160u;
const WV_ENC2_B: u32 = 11376u;
const WV_NORM1_W: u32 = 11424u;
const WV_NORM1_B: u32 = 11472u;
const LN_EPS: f32 = 1e-5;

@group(0) @binding(0) var<uniform> params: RigidNnParams;
@group(0) @binding(1) var<storage, read> rigidFeatures: array<f32>;
@group(0) @binding(2) var<storage, read> rigidWeights: array<vec4<f16>>;
@group(0) @binding(3) var<storage, read_write> rigidH0V: array<f32>; // B * 384 (192 h0 + 192 v)

var<workgroup> sFeat4: array<vec4<f16>, 11>;
var<workgroup> sVec4: array<vec4<f16>, 48>;
var<workgroup> sRed: array<f32, 192>;

fn silu(x: f32) -> f32 {
  return x / (1.0 + exp(-clamp(x, -40.0, 40.0)));
}

fn hsum4(v: vec4<f16>) -> f32 {
  let vf = vec4<f32>(v);
  return (vf.x + vf.y) + (vf.z + vf.w);
}

@compute @workgroup_size(192)
fn rigid_nn_encode(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let b = wgId.x;
  if (b >= params.numBodies) { return; }
  let t = lid.x; // 0..191

  if (t < 42u) {
    sRed[t] = rigidFeatures[b * 42u + t];
  } else if (t < 44u) {
    sRed[t] = 0.0;
  }
  workgroupBarrier();
  if (t < 11u) {
    let i4 = t * 4u;
    sFeat4[t] = vec4<f16>(f16(sRed[i4]), f16(sRed[i4 + 1u]), f16(sRed[i4 + 2u]), f16(sRed[i4 + 3u]));
  }
  workgroupBarrier();

  // Linear(42 -> 192) + SiLU (11 vec4<f16> K-blocks)
  var a0 = vec4<f16>(0.0h);
  var a1 = vec4<f16>(0.0h);
  for (var kb = 0u; kb < 10u; kb = kb + 2u) {
    let base = WV_ENC0_W + kb * 192u + t;
    a0 = fma(rigidWeights[base], sFeat4[kb], a0);
    a1 = fma(rigidWeights[base + 192u], sFeat4[kb + 1u], a1);
  }
  a0 = fma(rigidWeights[WV_ENC0_W + 10u * 192u + t], sFeat4[10u], a0);
  let enc0Bias = f32(rigidWeights[WV_ENC0_B + (t >> 2u)][t & 3u]);
  let s0 = silu(enc0Bias + hsum4(a0 + a1));
  sRed[t] = s0;
  workgroupBarrier();
  if (t < 48u) {
    let i4 = t * 4u;
    sVec4[t] = vec4<f16>(f16(sRed[i4]), f16(sRed[i4 + 1u]), f16(sRed[i4 + 2u]), f16(sRed[i4 + 3u]));
  }
  workgroupBarrier();

  // Linear(192 -> 192) -> h0 (48 vec4<f16> K-blocks)
  var h0 = vec4<f16>(0.0h);
  var h1 = vec4<f16>(0.0h);
  for (var kb = 0u; kb < 48u; kb = kb + 2u) {
    let base = WV_ENC2_W + kb * 192u + t;
    h0 = fma(rigidWeights[base], sVec4[kb], h0);
    h1 = fma(rigidWeights[base + 192u], sVec4[kb + 1u], h1);
  }
  let enc2Bias = f32(rigidWeights[WV_ENC2_B + (t >> 2u)][t & 3u]);
  let h = enc2Bias + hsum4(h0 + h1);

  let outBase = b * 384u;
  rigidH0V[outBase + t] = h;

  // LayerNorm1(h0) -> v (strictly FP32)
  sRed[t] = h;
  workgroupBarrier();
  if (t < 64u) { sRed[t] = sRed[t] + sRed[t + 128u]; }
  workgroupBarrier();
  if (t < 64u) { sRed[t] = sRed[t] + sRed[t + 64u]; }
  workgroupBarrier();
  if (t < 32u) { sRed[t] = sRed[t] + sRed[t + 32u]; }
  workgroupBarrier();
  if (t < 16u) { sRed[t] = sRed[t] + sRed[t + 16u]; }
  workgroupBarrier();
  if (t < 8u) { sRed[t] = sRed[t] + sRed[t + 8u]; }
  workgroupBarrier();
  let mean = (sRed[0] + sRed[1] + sRed[2] + sRed[3] + sRed[4] + sRed[5] + sRed[6] + sRed[7]) * (1.0 / 192.0);
  workgroupBarrier();

  let d = h - mean;
  sRed[t] = d * d;
  workgroupBarrier();
  if (t < 64u) { sRed[t] = sRed[t] + sRed[t + 128u]; }
  workgroupBarrier();
  if (t < 64u) { sRed[t] = sRed[t] + sRed[t + 64u]; }
  workgroupBarrier();
  if (t < 32u) { sRed[t] = sRed[t] + sRed[t + 32u]; }
  workgroupBarrier();
  if (t < 16u) { sRed[t] = sRed[t] + sRed[t + 16u]; }
  workgroupBarrier();
  if (t < 8u) { sRed[t] = sRed[t] + sRed[t + 8u]; }
  workgroupBarrier();
  let varVal = (sRed[0] + sRed[1] + sRed[2] + sRed[3] + sRed[4] + sRed[5] + sRed[6] + sRed[7]) * (1.0 / 192.0);
  let invStd = inverseSqrt(varVal + LN_EPS);

  let nw = f32(rigidWeights[WV_NORM1_W + (t >> 2u)][t & 3u]);
  let nb = f32(rigidWeights[WV_NORM1_B + (t >> 2u)][t & 3u]);
  rigidH0V[outBase + 192u + t] = d * invStd * nw + nb;
}
`,gs=`// NeDORigid Stage 2 GNN: CSR joint neighbor mean -> proj(192->192) -> norm2
// -> MLP(192->768->192, exact erf-GELU) -> output_norm -> direction_head(192->192->6, tanh)
// + group mean pool scatter into rigidPoolAtomic[G * 192].
// @workgroup_size(192): 1 body per workgroup (6 exact 32-wide SIMDgroups), 1 channel per thread.
// Hidden linears use transposed [in, out] weights; dir2 uses row-major [6, 192] with parallel reduction.
// Shared memory: sVec[192] + sMlp[768] + sRed[192] = 4,608 bytes.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).

struct RigidNnParams {
  numBodies: u32,
  numGroups: u32,
  scaleResponse: u32,
  _pad: u32,
}

const W_PROJ_W: u32 = 45696u;
const W_PROJ_B: u32 = 82560u;
const W_NORM2_W: u32 = 82752u;
const W_NORM2_B: u32 = 82944u;
const W_MLP0_W: u32 = 83136u;
const W_MLP0_B: u32 = 230592u;
const W_MLP2_W: u32 = 231360u;
const W_MLP2_B: u32 = 378816u;
const W_OUTNORM_W: u32 = 379008u;
const W_OUTNORM_B: u32 = 379200u;
const W_DIR0_W: u32 = 379392u;
const W_DIR0_B: u32 = 416256u;
const W_DIR2_W: u32 = 416448u;
const W_DIR2_B: u32 = 417600u;
const LN_EPS: f32 = 1e-5;
const INV_SQRT2: f32 = 0.7071067811865475;

@group(0) @binding(0) var<uniform> params: RigidNnParams;
@group(0) @binding(1) var<storage, read> rigidH0V: array<f32>; // B * 384 (192 h0 + 192 v)
@group(0) @binding(2) var<storage, read> graphRowPtr: array<u32>;
@group(0) @binding(3) var<storage, read> graphColIdx: array<u32>;
@group(0) @binding(4) var<storage, read> bodyMassProps: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> rigidWeights: array<f32>;
@group(0) @binding(6) var<storage, read_write> rigidDirProp: array<f32>; // B * 12
@group(0) @binding(7) var<storage, read_write> rigidPoolAtomic: array<atomic<u32>>; // G * 192

var<workgroup> sVec: array<f32, 192>;
var<workgroup> sMlp: array<f32, 768>;
var<workgroup> sRed: array<f32, 192>;

fn atomicAddPool(idx: u32, val: f32) {
  if (val == 0.0) { return; }
  var oldBits = atomicLoad(&rigidPoolAtomic[idx]);
  loop {
    let newBits = bitcast<u32>(bitcast<f32>(oldBits) + val);
    let res = atomicCompareExchangeWeak(&rigidPoolAtomic[idx], oldBits, newBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

fn silu(x: f32) -> f32 {
  return x / (1.0 + exp(-clamp(x, -40.0, 40.0)));
}

fn erf_approx(x: f32) -> f32 {
  let ax = abs(x);
  let t = 1.0 / (1.0 + 0.3275911 * ax);
  let poly = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
  let y = 1.0 - poly * exp(-ax * ax);
  return select(y, -y, x < 0.0);
}

fn gelu_exact(x: f32) -> f32 {
  return 0.5 * x * (1.0 + erf_approx(x * INV_SQRT2));
}

fn layernorm192(t: u32, val: f32, wOff: u32, bOff: u32) -> f32 {
  sRed[t] = val;
  workgroupBarrier();
  if (t < 64u) { sRed[t] = sRed[t] + sRed[t + 128u]; }
  workgroupBarrier();
  if (t < 64u) { sRed[t] = sRed[t] + sRed[t + 64u]; }
  workgroupBarrier();
  if (t < 32u) { sRed[t] = sRed[t] + sRed[t + 32u]; }
  workgroupBarrier();
  if (t < 16u) { sRed[t] = sRed[t] + sRed[t + 16u]; }
  workgroupBarrier();
  if (t < 8u) { sRed[t] = sRed[t] + sRed[t + 8u]; }
  workgroupBarrier();
  let mean = (sRed[0] + sRed[1] + sRed[2] + sRed[3] + sRed[4] + sRed[5] + sRed[6] + sRed[7]) * (1.0 / 192.0);
  workgroupBarrier();

  let d = val - mean;
  sRed[t] = d * d;
  workgroupBarrier();
  if (t < 64u) { sRed[t] = sRed[t] + sRed[t + 128u]; }
  workgroupBarrier();
  if (t < 64u) { sRed[t] = sRed[t] + sRed[t + 64u]; }
  workgroupBarrier();
  if (t < 32u) { sRed[t] = sRed[t] + sRed[t + 32u]; }
  workgroupBarrier();
  if (t < 16u) { sRed[t] = sRed[t] + sRed[t + 16u]; }
  workgroupBarrier();
  if (t < 8u) { sRed[t] = sRed[t] + sRed[t + 8u]; }
  workgroupBarrier();
  let varVal = (sRed[0] + sRed[1] + sRed[2] + sRed[3] + sRed[4] + sRed[5] + sRed[6] + sRed[7]) * (1.0 / 192.0);
  let invStd = inverseSqrt(varVal + LN_EPS);
  return d * invStd * rigidWeights[wOff + t] + rigidWeights[bOff + t];
}

@compute @workgroup_size(192)
fn rigid_nn_update(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let b = wgId.x;
  if (b >= params.numBodies) { return; }
  let t = lid.x; // 0..191

  // 1. CSR joint neighbor mean of v
  let rowStart = graphRowPtr[b];
  let rowEnd = graphRowPtr[b + 1u];
  let invDeg = 1.0 / f32(max(rowEnd - rowStart, 1u));
  var m = 0.0;
  for (var e = rowStart; e < rowEnd; e = e + 1u) {
    let nb = graphColIdx[e];
    m = m + rigidH0V[nb * 384u + 192u + t];
  }
  sVec[t] = m * invDeg;
  workgroupBarrier();

  // 2. r = h0 + proj(m) (transposed [192, 192])
  var r0 = rigidH0V[b * 384u + t] + rigidWeights[W_PROJ_B + t];
  var r1 = 0.0;
  var r2 = 0.0;
  var r3 = 0.0;
  for (var k = 0u; k < 192u; k = k + 4u) {
    let base = W_PROJ_W + k * 192u + t;
    r0 = fma(rigidWeights[base + 0u], sVec[k + 0u], r0);
    r1 = fma(rigidWeights[base + 192u], sVec[k + 1u], r1);
    r2 = fma(rigidWeights[base + 384u], sVec[k + 2u], r2);
    r3 = fma(rigidWeights[base + 576u], sVec[k + 3u], r3);
  }
  var r = (r0 + r1) + (r2 + r3);

  // 3. norm2(r) -> sVec
  let n2 = layernorm192(t, r, W_NORM2_W, W_NORM2_B);
  sVec[t] = n2;
  workgroupBarrier();

  // 4. mlp0(192 -> 768) + GELU -> sMlp (transposed [192, 768], 4 output blocks per thread)
  var m0 = rigidWeights[W_MLP0_B + t];
  var m1 = rigidWeights[W_MLP0_B + 192u + t];
  var m2 = rigidWeights[W_MLP0_B + 384u + t];
  var m3 = rigidWeights[W_MLP0_B + 576u + t];
  for (var k = 0u; k < 192u; k = k + 2u) {
    let x0 = sVec[k];
    let x1 = sVec[k + 1u];
    let b0 = W_MLP0_W + k * 768u + t;
    let b1 = b0 + 768u;
    m0 = fma(rigidWeights[b0 + 0u], x0, m0);
    m1 = fma(rigidWeights[b0 + 192u], x0, m1);
    m2 = fma(rigidWeights[b0 + 384u], x0, m2);
    m3 = fma(rigidWeights[b0 + 576u], x0, m3);
    m0 = fma(rigidWeights[b1 + 0u], x1, m0);
    m1 = fma(rigidWeights[b1 + 192u], x1, m1);
    m2 = fma(rigidWeights[b1 + 384u], x1, m2);
    m3 = fma(rigidWeights[b1 + 576u], x1, m3);
  }
  sMlp[t] = gelu_exact(m0);
  sMlp[192u + t] = gelu_exact(m1);
  sMlp[384u + t] = gelu_exact(m2);
  sMlp[576u + t] = gelu_exact(m3);
  workgroupBarrier();

  // 5. x = r + mlp2(768 -> 192) (transposed [768, 192])
  var p0 = rigidWeights[W_MLP2_B + t];
  var p1 = 0.0;
  var p2 = 0.0;
  var p3 = 0.0;
  for (var k = 0u; k < 768u; k = k + 4u) {
    let base = W_MLP2_W + k * 192u + t;
    p0 = fma(rigidWeights[base + 0u], sMlp[k + 0u], p0);
    p1 = fma(rigidWeights[base + 192u], sMlp[k + 1u], p1);
    p2 = fma(rigidWeights[base + 384u], sMlp[k + 2u], p2);
    p3 = fma(rigidWeights[base + 576u], sMlp[k + 3u], p3);
  }
  r = r + (p0 + p1) + (p2 + p3);

  // 6. z = output_norm(x)
  let z = layernorm192(t, r, W_OUTNORM_W, W_OUTNORM_B);
  sVec[t] = z;

  // Scatter z into group pool sum
  let flags = bitcast<u32>(bodyMassProps[b * 7u + 2u].w);
  let g = (flags >> 16u) & 0x7fffu;
  atomicAddPool(g * 192u + t, z);
  workgroupBarrier();

  // 7. direction_head.0 (192 -> 192, SiLU) -> register hid (transposed [192, 192])
  var d0 = rigidWeights[W_DIR0_B + t];
  var d1 = 0.0;
  var d2 = 0.0;
  var d3 = 0.0;
  for (var k = 0u; k < 192u; k = k + 4u) {
    let base = W_DIR0_W + k * 192u + t;
    d0 = fma(rigidWeights[base + 0u], sVec[k + 0u], d0);
    d1 = fma(rigidWeights[base + 192u], sVec[k + 1u], d1);
    d2 = fma(rigidWeights[base + 384u], sVec[k + 2u], d2);
    d3 = fma(rigidWeights[base + 576u], sVec[k + 3u], d3);
  }
  let hid = silu((d0 + d1) + (d2 + d3));
  workgroupBarrier();

  // 8. direction_head.2 (192 -> 6, tanh): cooperative 192-thread tree reduction (row-major [6, 192])
  sMlp[t]        = rigidWeights[W_DIR2_W + 0u * 192u + t] * hid;
  sMlp[192u + t] = rigidWeights[W_DIR2_W + 1u * 192u + t] * hid;
  sMlp[384u + t] = rigidWeights[W_DIR2_W + 2u * 192u + t] * hid;
  sMlp[576u + t] = rigidWeights[W_DIR2_W + 3u * 192u + t] * hid;
  sVec[t]        = rigidWeights[W_DIR2_W + 4u * 192u + t] * hid;
  sRed[t]        = rigidWeights[W_DIR2_W + 5u * 192u + t] * hid;
  workgroupBarrier();

  if (t < 64u) {
    sMlp[t]        = sMlp[t]        + sMlp[t + 128u];
    sMlp[192u + t] = sMlp[192u + t] + sMlp[192u + t + 128u];
    sMlp[384u + t] = sMlp[384u + t] + sMlp[384u + t + 128u];
    sMlp[576u + t] = sMlp[576u + t] + sMlp[576u + t + 128u];
    sVec[t]        = sVec[t]        + sVec[t + 128u];
    sRed[t]        = sRed[t]        + sRed[t + 128u];
  }
  workgroupBarrier();
  if (t < 64u) {
    sMlp[t]        = sMlp[t]        + sMlp[t + 64u];
    sMlp[192u + t] = sMlp[192u + t] + sMlp[192u + t + 64u];
    sMlp[384u + t] = sMlp[384u + t] + sMlp[384u + t + 64u];
    sMlp[576u + t] = sMlp[576u + t] + sMlp[576u + t + 64u];
    sVec[t]        = sVec[t]        + sVec[t + 64u];
    sRed[t]        = sRed[t]        + sRed[t + 64u];
  }
  workgroupBarrier();
  if (t < 32u) {
    sMlp[t]        = sMlp[t]        + sMlp[t + 32u];
    sMlp[192u + t] = sMlp[192u + t] + sMlp[192u + t + 32u];
    sMlp[384u + t] = sMlp[384u + t] + sMlp[384u + t + 32u];
    sMlp[576u + t] = sMlp[576u + t] + sMlp[576u + t + 32u];
    sVec[t]        = sVec[t]        + sVec[t + 32u];
    sRed[t]        = sRed[t]        + sRed[t + 32u];
  }
  workgroupBarrier();
  if (t < 16u) {
    sMlp[t]        = sMlp[t]        + sMlp[t + 16u];
    sMlp[192u + t] = sMlp[192u + t] + sMlp[192u + t + 16u];
    sMlp[384u + t] = sMlp[384u + t] + sMlp[384u + t + 16u];
    sMlp[576u + t] = sMlp[576u + t] + sMlp[576u + t + 16u];
    sVec[t]        = sVec[t]        + sVec[t + 16u];
    sRed[t]        = sRed[t]        + sRed[t + 16u];
  }
  workgroupBarrier();
  if (t < 8u) {
    sMlp[t]        = sMlp[t]        + sMlp[t + 8u];
    sMlp[192u + t] = sMlp[192u + t] + sMlp[192u + t + 8u];
    sMlp[384u + t] = sMlp[384u + t] + sMlp[384u + t + 8u];
    sMlp[576u + t] = sMlp[576u + t] + sMlp[576u + t + 8u];
    sVec[t]        = sVec[t]        + sVec[t + 8u];
    sRed[t]        = sRed[t]        + sRed[t + 8u];
  }
  workgroupBarrier();

  if (t < 6u) {
    var acc = rigidWeights[W_DIR2_B + t];
    if (t < 4u) {
      let base = t * 192u;
      acc = acc + sMlp[base + 0u] + sMlp[base + 1u] + sMlp[base + 2u] + sMlp[base + 3u]
                + sMlp[base + 4u] + sMlp[base + 5u] + sMlp[base + 6u] + sMlp[base + 7u];
    } else if (t == 4u) {
      acc = acc + sVec[0] + sVec[1] + sVec[2] + sVec[3] + sVec[4] + sVec[5] + sVec[6] + sVec[7];
    } else {
      acc = acc + sRed[0] + sRed[1] + sRed[2] + sRed[3] + sRed[4] + sRed[5] + sRed[6] + sRed[7];
    }
    rigidDirProp[b * 12u + t] = tanh(clamp(acc, -20.0, 20.0));
  }
}
`,hs=`// FP16-accelerated NeDORigid Stage 2 GNN: CSR joint neighbor mean -> proj(192->192) -> norm2
// -> MLP(192->768->192, exact erf-GELU) -> output_norm -> direction_head(192->192->6, tanh)
// + group mean pool scatter into rigidPoolAtomic[G * 192].
// @workgroup_size(192): 1 body per workgroup (6 exact 32-wide SIMDgroups), 1 channel per thread.
// Hidden linears use K-blocked vec4<f16> weights & native vec4<f16> FMAs (4x fewer loads + 2x ALU);
// LayerNorm stats, residual adds, GELU, SiLU, pool scatter, and direction head stay strictly FP32.
// Shared memory: sVec4[48] (384 B) + sMlp4[192] (1,536 B) + sRed[192] (768 B)
//              + sDirA[192] (3,072 B) + sDirB[192] (1,536 B) = 7,296 bytes.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).

enable f16;

struct RigidNnParams {
  numBodies: u32,
  numGroups: u32,
  scaleResponse: u32,
  _pad: u32,
}

const WV_PROJ_W: u32 = 11520u;
const WV_PROJ_B: u32 = 20736u;
const WV_NORM2_W: u32 = 20784u;
const WV_NORM2_B: u32 = 20832u;
const WV_MLP0_W: u32 = 20880u;
const WV_MLP0_B: u32 = 57744u;
const WV_MLP2_W: u32 = 57936u;
const WV_MLP2_B: u32 = 94800u;
const WV_OUTNORM_W: u32 = 94848u;
const WV_OUTNORM_B: u32 = 94896u;
const WV_DIR0_W: u32 = 94944u;
const WV_DIR0_B: u32 = 104160u;
const WV_DIR2_W0: u32 = 104208u;
const WV_DIR2_W1: u32 = 104400u;
const WV_DIR2_B: u32 = 104592u;
const LN_EPS: f32 = 1e-5;
const INV_SQRT2: f32 = 0.7071067811865475;

@group(0) @binding(0) var<uniform> params: RigidNnParams;
@group(0) @binding(1) var<storage, read> rigidH0V: array<f32>; // B * 384 (192 h0 + 192 v)
@group(0) @binding(2) var<storage, read> graphRowPtr: array<u32>;
@group(0) @binding(3) var<storage, read> graphColIdx: array<u32>;
@group(0) @binding(4) var<storage, read> bodyMassProps: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> rigidWeights: array<vec4<f16>>;
@group(0) @binding(6) var<storage, read_write> rigidDirProp: array<f32>; // B * 12
@group(0) @binding(7) var<storage, read_write> rigidPoolAtomic: array<atomic<u32>>; // G * 192

var<workgroup> sVec4: array<vec4<f16>, 48>;
var<workgroup> sMlp4: array<vec4<f16>, 192>;
var<workgroup> sRed: array<f32, 192>;
var<workgroup> sDirA: array<vec4<f32>, 192>;
var<workgroup> sDirB: array<vec2<f32>, 192>;

fn atomicAddPool(idx: u32, val: f32) {
  if (val == 0.0) { return; }
  var oldBits = atomicLoad(&rigidPoolAtomic[idx]);
  loop {
    let newBits = bitcast<u32>(bitcast<f32>(oldBits) + val);
    let res = atomicCompareExchangeWeak(&rigidPoolAtomic[idx], oldBits, newBits);
    if (res.exchanged) { break; }
    oldBits = res.old_value;
  }
}

fn silu(x: f32) -> f32 {
  return x / (1.0 + exp(-clamp(x, -40.0, 40.0)));
}

fn erf_approx(x: f32) -> f32 {
  let ax = abs(x);
  let t = 1.0 / (1.0 + 0.3275911 * ax);
  let poly = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
  let y = 1.0 - poly * exp(-ax * ax);
  return select(y, -y, x < 0.0);
}

fn gelu_exact(x: f32) -> f32 {
  return 0.5 * x * (1.0 + erf_approx(x * INV_SQRT2));
}

fn hsum4(v: vec4<f16>) -> f32 {
  let vf = vec4<f32>(v);
  return (vf.x + vf.y) + (vf.z + vf.w);
}

fn layernorm192(t: u32, val: f32, wvOff: u32, bvOff: u32) -> f32 {
  sRed[t] = val;
  workgroupBarrier();
  if (t < 64u) { sRed[t] = sRed[t] + sRed[t + 128u]; }
  workgroupBarrier();
  if (t < 64u) { sRed[t] = sRed[t] + sRed[t + 64u]; }
  workgroupBarrier();
  if (t < 32u) { sRed[t] = sRed[t] + sRed[t + 32u]; }
  workgroupBarrier();
  if (t < 16u) { sRed[t] = sRed[t] + sRed[t + 16u]; }
  workgroupBarrier();
  if (t < 8u) { sRed[t] = sRed[t] + sRed[t + 8u]; }
  workgroupBarrier();
  let mean = (sRed[0] + sRed[1] + sRed[2] + sRed[3] + sRed[4] + sRed[5] + sRed[6] + sRed[7]) * (1.0 / 192.0);
  workgroupBarrier();

  let d = val - mean;
  sRed[t] = d * d;
  workgroupBarrier();
  if (t < 64u) { sRed[t] = sRed[t] + sRed[t + 128u]; }
  workgroupBarrier();
  if (t < 64u) { sRed[t] = sRed[t] + sRed[t + 64u]; }
  workgroupBarrier();
  if (t < 32u) { sRed[t] = sRed[t] + sRed[t + 32u]; }
  workgroupBarrier();
  if (t < 16u) { sRed[t] = sRed[t] + sRed[t + 16u]; }
  workgroupBarrier();
  if (t < 8u) { sRed[t] = sRed[t] + sRed[t + 8u]; }
  workgroupBarrier();
  let varVal = (sRed[0] + sRed[1] + sRed[2] + sRed[3] + sRed[4] + sRed[5] + sRed[6] + sRed[7]) * (1.0 / 192.0);
  let invStd = inverseSqrt(varVal + LN_EPS);
  let w = f32(rigidWeights[wvOff + (t >> 2u)][t & 3u]);
  let b = f32(rigidWeights[bvOff + (t >> 2u)][t & 3u]);
  return d * invStd * w + b;
}

@compute @workgroup_size(192)
fn rigid_nn_update(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let b = wgId.x;
  if (b >= params.numBodies) { return; }
  let t = lid.x; // 0..191

  // 1. CSR joint neighbor mean of v -> sVec4[0..47]
  let rowStart = graphRowPtr[b];
  let rowEnd = graphRowPtr[b + 1u];
  let invDeg = 1.0 / f32(max(rowEnd - rowStart, 1u));
  var m = 0.0;
  for (var e = rowStart; e < rowEnd; e = e + 1u) {
    let nb = graphColIdx[e];
    m = m + rigidH0V[nb * 384u + 192u + t];
  }
  sRed[t] = m * invDeg;
  workgroupBarrier();
  if (t < 48u) {
    let i4 = t * 4u;
    sVec4[t] = vec4<f16>(f16(sRed[i4]), f16(sRed[i4 + 1u]), f16(sRed[i4 + 2u]), f16(sRed[i4 + 3u]));
  }
  workgroupBarrier();

  // 2. r = h0 + proj(m) (48 vec4<f16> K-blocks)
  var r0 = vec4<f16>(0.0h);
  var r1 = vec4<f16>(0.0h);
  for (var kb = 0u; kb < 48u; kb = kb + 2u) {
    let base = WV_PROJ_W + kb * 192u + t;
    r0 = fma(rigidWeights[base], sVec4[kb], r0);
    r1 = fma(rigidWeights[base + 192u], sVec4[kb + 1u], r1);
  }
  let projBias = f32(rigidWeights[WV_PROJ_B + (t >> 2u)][t & 3u]);
  var r = rigidH0V[b * 384u + t] + projBias + hsum4(r0 + r1);

  // 3. norm2(r) -> sVec4[0..47]
  let n2 = layernorm192(t, r, WV_NORM2_W, WV_NORM2_B);
  workgroupBarrier();
  sRed[t] = n2;
  workgroupBarrier();
  if (t < 48u) {
    let i4 = t * 4u;
    sVec4[t] = vec4<f16>(f16(sRed[i4]), f16(sRed[i4 + 1u]), f16(sRed[i4 + 2u]), f16(sRed[i4 + 3u]));
  }
  workgroupBarrier();

  // 4. mlp0(192 -> 768) + GELU -> sMlp4[t] (thread t computes 4 consecutive outputs 4*t + 0..3!)
  var m0 = vec4<f16>(0.0h);
  var m1 = vec4<f16>(0.0h);
  var m2 = vec4<f16>(0.0h);
  var m3 = vec4<f16>(0.0h);
  for (var kb = 0u; kb < 48u; kb = kb + 1u) {
    let x4 = sVec4[kb];
    let base = WV_MLP0_W + kb * 768u + t;
    m0 = fma(rigidWeights[base + 0u], x4, m0);
    m1 = fma(rigidWeights[base + 192u], x4, m1);
    m2 = fma(rigidWeights[base + 384u], x4, m2);
    m3 = fma(rigidWeights[base + 576u], x4, m3);
  }
  let mb = vec4<f32>(rigidWeights[WV_MLP0_B + t]);
  sMlp4[t] = vec4<f16>(
    f16(gelu_exact(mb.x + hsum4(m0))),
    f16(gelu_exact(mb.y + hsum4(m1))),
    f16(gelu_exact(mb.z + hsum4(m2))),
    f16(gelu_exact(mb.w + hsum4(m3))),
  );
  workgroupBarrier();

  // 5. x = r + mlp2(768 -> 192) (192 vec4<f16> K-blocks, 2x unrolled)
  var p0 = vec4<f16>(0.0h);
  var p1 = vec4<f16>(0.0h);
  for (var kb = 0u; kb < 192u; kb = kb + 2u) {
    let base = WV_MLP2_W + kb * 192u + t;
    p0 = fma(rigidWeights[base], sMlp4[kb], p0);
    p1 = fma(rigidWeights[base + 192u], sMlp4[kb + 1u], p1);
  }
  let mlp2Bias = f32(rigidWeights[WV_MLP2_B + (t >> 2u)][t & 3u]);
  r = r + mlp2Bias + hsum4(p0 + p1);

  // 6. z = output_norm(x) (strictly FP32)
  let z = layernorm192(t, r, WV_OUTNORM_W, WV_OUTNORM_B);
  workgroupBarrier();
  sRed[t] = z;

  // Scatter z into group pool sum (strictly FP32)
  let flags = bitcast<u32>(bodyMassProps[b * 7u + 2u].w);
  let g = (flags >> 16u) & 0x7fffu;
  atomicAddPool(g * 192u + t, z);
  workgroupBarrier();
  if (t < 48u) {
    let i4 = t * 4u;
    sVec4[t] = vec4<f16>(f16(sRed[i4]), f16(sRed[i4 + 1u]), f16(sRed[i4 + 2u]), f16(sRed[i4 + 3u]));
  }
  workgroupBarrier();

  // 7. direction_head.0 (192 -> 192, SiLU) -> FP32 hid
  var d0 = vec4<f16>(0.0h);
  var d1 = vec4<f16>(0.0h);
  for (var kb = 0u; kb < 48u; kb = kb + 2u) {
    let base = WV_DIR0_W + kb * 192u + t;
    d0 = fma(rigidWeights[base], sVec4[kb], d0);
    d1 = fma(rigidWeights[base + 192u], sVec4[kb + 1u], d1);
  }
  let dir0Bias = f32(rigidWeights[WV_DIR0_B + (t >> 2u)][t & 3u]);
  let hid = silu(dir0Bias + hsum4(d0 + d1));

  // 8. direction_head.2 (192 -> 6, tanh): vectorized cooperative 192-thread tree reduction in FP32
  sDirA[t] = vec4<f32>(rigidWeights[WV_DIR2_W0 + t]) * hid;
  sDirB[t] = vec2<f32>(rigidWeights[WV_DIR2_W1 + t].xy) * hid;
  workgroupBarrier();

  if (t < 64u) {
    sDirA[t] = sDirA[t] + sDirA[t + 128u];
    sDirB[t] = sDirB[t] + sDirB[t + 128u];
  }
  workgroupBarrier();
  if (t < 64u) {
    sDirA[t] = sDirA[t] + sDirA[t + 64u];
    sDirB[t] = sDirB[t] + sDirB[t + 64u];
  }
  workgroupBarrier();
  if (t < 32u) {
    sDirA[t] = sDirA[t] + sDirA[t + 32u];
    sDirB[t] = sDirB[t] + sDirB[t + 32u];
  }
  workgroupBarrier();
  if (t < 16u) {
    sDirA[t] = sDirA[t] + sDirA[t + 16u];
    sDirB[t] = sDirB[t] + sDirB[t + 16u];
  }
  workgroupBarrier();
  if (t < 8u) {
    sDirA[t] = sDirA[t] + sDirA[t + 8u];
    sDirB[t] = sDirB[t] + sDirB[t + 8u];
  }
  workgroupBarrier();

  if (t == 0u) {
    let sumA = vec4<f32>(rigidWeights[WV_DIR2_B])
      + sDirA[0] + sDirA[1] + sDirA[2] + sDirA[3] + sDirA[4] + sDirA[5] + sDirA[6] + sDirA[7];
    let sumB = vec2<f32>(rigidWeights[WV_DIR2_B + 1u].xy)
      + sDirB[0] + sDirB[1] + sDirB[2] + sDirB[3] + sDirB[4] + sDirB[5] + sDirB[6] + sDirB[7];
    let outA = tanh(clamp(sumA, vec4<f32>(-20.0), vec4<f32>(20.0)));
    let outB = tanh(clamp(sumB, vec2<f32>(-20.0), vec2<f32>(20.0)));
    let baseOut = b * 12u;
    rigidDirProp[baseOut + 0u] = outA.x;
    rigidDirProp[baseOut + 1u] = outA.y;
    rigidDirProp[baseOut + 2u] = outA.z;
    rigidDirProp[baseOut + 3u] = outA.w;
    rigidDirProp[baseOut + 4u] = outB.x;
    rigidDirProp[baseOut + 5u] = outB.y;
  }
}
`,vs=`// NeDORigid Stage 3 GNN: scale_head(192 -> 192 -> 2) per group + log_reciprocal/original response.
// @workgroup_size(192): 1 group per workgroup (6 exact 32-wide SIMDgroups), 1 channel per thread.
// scale0 uses transposed [192, 192] weights; scale2 uses row-major [2, 192] with cooperative tree reduction.
// Zeroes rigidPool in-place after loading to eliminate a separate clear pass.
// Shared memory: sPool[192] + sHid[192] = 1,536 bytes.
// Storage buffers: 3 (<= 8 WebGPU baseline limit).

struct RigidNnParams {
  numBodies: u32,
  numGroups: u32,
  scaleResponse: u32, // 0=original, 1=log_reciprocal
  _pad: u32,
}

const W_SCALE0_W: u32 = 417606u;
const W_SCALE0_B: u32 = 454470u;
const W_SCALE2_W: u32 = 454662u;
const W_SCALE2_B: u32 = 455046u;

@group(0) @binding(0) var<uniform> params: RigidNnParams;
@group(0) @binding(1) var<storage, read_write> rigidPool: array<f32>; // G * 192 (zeroed in-place after load)
@group(0) @binding(2) var<storage, read> rigidWeights: array<f32>;
@group(0) @binding(3) var<storage, read_write> rigidGroupState: array<vec4<f32>>; // G * 2

var<workgroup> sPool: array<f32, 192>;
var<workgroup> sHid: array<f32, 192>;

fn silu(x: f32) -> f32 {
  return x / (1.0 + exp(-clamp(x, -40.0, 40.0)));
}

fn is_finite_f32(x: f32) -> bool {
  return (bitcast<u32>(x) & 0x7f800000u) != 0x7f800000u;
}

fn scale_delta(acc: f32, resp: u32) -> f32 {
  if (resp == 1u) {
    let mag = log(1.0 + log(1.0 + abs(acc)));
    return select(-mag, mag, acc >= 0.0);
  }
  return 2.0 * tanh(clamp(acc * 0.5, -20.0, 20.0)) - 1.0;
}

@compute @workgroup_size(192)
fn rigid_nn_scale(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let g = wgId.x;
  if (g >= params.numGroups) { return; }
  let t = lid.x; // 0..191

  let gs0 = rigidGroupState[g * 2u];
  let gs1 = rigidGroupState[g * 2u + 1u];
  let invSize = gs1.z;
  let pIdx = g * 192u + t;
  sPool[t] = rigidPool[pIdx] * invSize;
  rigidPool[pIdx] = 0.0;
  workgroupBarrier();

  // scale_head.0 (192 -> 192, SiLU) (transposed [192, 192])
  var a0 = rigidWeights[W_SCALE0_B + t];
  var a1 = 0.0;
  var a2 = 0.0;
  var a3 = 0.0;
  for (var k = 0u; k < 192u; k = k + 4u) {
    let base = W_SCALE0_W + k * 192u + t;
    a0 = fma(rigidWeights[base + 0u], sPool[k + 0u], a0);
    a1 = fma(rigidWeights[base + 192u], sPool[k + 1u], a1);
    a2 = fma(rigidWeights[base + 384u], sPool[k + 2u], a2);
    a3 = fma(rigidWeights[base + 576u], sPool[k + 3u], a3);
  }
  let hid = silu((a0 + a1) + (a2 + a3));
  workgroupBarrier();

  // scale_head.2 (192 -> 2): cooperative 192-thread tree reduction (row-major [2, 192])
  sPool[t] = rigidWeights[W_SCALE2_W + t] * hid;
  sHid[t]  = rigidWeights[W_SCALE2_W + 192u + t] * hid;
  workgroupBarrier();

  if (t < 64u) {
    sPool[t] = sPool[t] + sPool[t + 128u];
    sHid[t]  = sHid[t]  + sHid[t + 128u];
  }
  workgroupBarrier();
  if (t < 64u) {
    sPool[t] = sPool[t] + sPool[t + 64u];
    sHid[t]  = sHid[t]  + sHid[t + 64u];
  }
  workgroupBarrier();
  if (t < 32u) {
    sPool[t] = sPool[t] + sPool[t + 32u];
    sHid[t]  = sHid[t]  + sHid[t + 32u];
  }
  workgroupBarrier();
  if (t < 16u) {
    sPool[t] = sPool[t] + sPool[t + 16u];
    sHid[t]  = sHid[t]  + sHid[t + 16u];
  }
  workgroupBarrier();
  if (t < 8u) {
    sPool[t] = sPool[t] + sPool[t + 8u];
    sHid[t]  = sHid[t]  + sHid[t + 8u];
  }
  workgroupBarrier();

  if (t == 0u) {
    let acc0 = rigidWeights[W_SCALE2_B + 0u]
      + sPool[0] + sPool[1] + sPool[2] + sPool[3] + sPool[4] + sPool[5] + sPool[6] + sPool[7];
    let acc1 = rigidWeights[W_SCALE2_B + 1u]
      + sHid[0] + sHid[1] + sHid[2] + sHid[3] + sHid[4] + sHid[5] + sHid[6] + sHid[7];
    let newLin = gs0.x + scale_delta(acc0, params.scaleResponse);
    let newAng = gs0.y + scale_delta(acc1, params.scaleResponse);
    let bad = select(0u, 1u, !(is_finite_f32(newLin) && is_finite_f32(newAng)));
    rigidGroupState[g * 2u + 1u] = vec4<f32>(newLin, newAng, invSize, bitcast<f32>(bad));
  }
}
`,ms=`// FP16-accelerated NeDORigid Stage 3 GNN: scale_head(192 -> 192 -> 2) per group + log_reciprocal/original response.
// @workgroup_size(192): 1 group per workgroup (6 exact 32-wide SIMDgroups), 1 channel per thread.
// scale0 uses K-blocked vec4<f16> weights & native vec4<f16> FMAs; scale2 reduction & log_scale stay strictly FP32.
// Zeroes rigidPool in-place after loading to eliminate a separate clear pass.
// Shared memory: sPool4[48] (384 B) + sRed[192] (768 B) + sRed2[192] (1,536 B) = 2,688 bytes.
// Storage buffers: 3 (<= 8 WebGPU baseline limit).

enable f16;

struct RigidNnParams {
  numBodies: u32,
  numGroups: u32,
  scaleResponse: u32, // 0=original, 1=log_reciprocal
  _pad: u32,
}

const WV_SCALE0_W: u32 = 104594u;
const WV_SCALE0_B: u32 = 113810u;
const WV_SCALE2_W: u32 = 113858u;
const WV_SCALE2_B: u32 = 114050u;

@group(0) @binding(0) var<uniform> params: RigidNnParams;
@group(0) @binding(1) var<storage, read_write> rigidPool: array<f32>; // G * 192 (zeroed in-place after load)
@group(0) @binding(2) var<storage, read> rigidWeights: array<vec4<f16>>;
@group(0) @binding(3) var<storage, read_write> rigidGroupState: array<vec4<f32>>; // G * 2

var<workgroup> sPool4: array<vec4<f16>, 48>;
var<workgroup> sRed: array<f32, 192>;
var<workgroup> sRed2: array<vec2<f32>, 192>;

fn silu(x: f32) -> f32 {
  return x / (1.0 + exp(-clamp(x, -40.0, 40.0)));
}

fn hsum4(v: vec4<f16>) -> f32 {
  let vf = vec4<f32>(v);
  return (vf.x + vf.y) + (vf.z + vf.w);
}

fn is_finite_f32(x: f32) -> bool {
  return (bitcast<u32>(x) & 0x7f800000u) != 0x7f800000u;
}

fn scale_delta(acc: f32, resp: u32) -> f32 {
  if (resp == 1u) {
    let mag = log(1.0 + log(1.0 + abs(acc)));
    return select(-mag, mag, acc >= 0.0);
  }
  return 2.0 * tanh(clamp(acc * 0.5, -20.0, 20.0)) - 1.0;
}

@compute @workgroup_size(192)
fn rigid_nn_scale(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let g = wgId.x;
  if (g >= params.numGroups) { return; }
  let t = lid.x; // 0..191

  let gs0 = rigidGroupState[g * 2u];
  let gs1 = rigidGroupState[g * 2u + 1u];
  let invSize = gs1.z;
  let pIdx = g * 192u + t;
  sRed[t] = rigidPool[pIdx] * invSize;
  rigidPool[pIdx] = 0.0;
  workgroupBarrier();
  if (t < 48u) {
    let i4 = t * 4u;
    sPool4[t] = vec4<f16>(f16(sRed[i4]), f16(sRed[i4 + 1u]), f16(sRed[i4 + 2u]), f16(sRed[i4 + 3u]));
  }
  workgroupBarrier();

  // scale_head.0 (192 -> 192, SiLU) (48 vec4<f16> K-blocks)
  var a0 = vec4<f16>(0.0h);
  var a1 = vec4<f16>(0.0h);
  for (var kb = 0u; kb < 48u; kb = kb + 2u) {
    let base = WV_SCALE0_W + kb * 192u + t;
    a0 = fma(rigidWeights[base], sPool4[kb], a0);
    a1 = fma(rigidWeights[base + 192u], sPool4[kb + 1u], a1);
  }
  let s0Bias = f32(rigidWeights[WV_SCALE0_B + (t >> 2u)][t & 3u]);
  let hid = silu(s0Bias + hsum4(a0 + a1));

  // scale_head.2 (192 -> 2): cooperative 192-thread tree reduction in FP32
  sRed2[t] = vec2<f32>(rigidWeights[WV_SCALE2_W + t].xy) * hid;
  workgroupBarrier();

  if (t < 64u) { sRed2[t] = sRed2[t] + sRed2[t + 128u]; }
  workgroupBarrier();
  if (t < 64u) { sRed2[t] = sRed2[t] + sRed2[t + 64u]; }
  workgroupBarrier();
  if (t < 32u) { sRed2[t] = sRed2[t] + sRed2[t + 32u]; }
  workgroupBarrier();
  if (t < 16u) { sRed2[t] = sRed2[t] + sRed2[t + 16u]; }
  workgroupBarrier();
  if (t < 8u) { sRed2[t] = sRed2[t] + sRed2[t + 8u]; }
  workgroupBarrier();

  if (t == 0u) {
    let acc = vec2<f32>(rigidWeights[WV_SCALE2_B].xy)
      + sRed2[0] + sRed2[1] + sRed2[2] + sRed2[3] + sRed2[4] + sRed2[5] + sRed2[6] + sRed2[7];
    let newLin = gs0.x + scale_delta(acc.x, params.scaleResponse);
    let newAng = gs0.y + scale_delta(acc.y, params.scaleResponse);
    let bad = select(0u, 1u, !(is_finite_f32(newLin) && is_finite_f32(newAng)));
    rigidGroupState[g * 2u + 1u] = vec4<f32>(newLin, newAng, invSize, bitcast<f32>(bad));
  }
}
`,bs=`// NeDORigid Stage 4a: compute world-frame proposed step, filter non-finite/kinematic rows,
// apply pose update to bodyPose, and flag groups with non-finite values.
// Storage buffers: 6 (<= 8 WebGPU baseline limit).

struct RigidApplyParams {
  numBodies: u32,
  numGroups: u32,
  _p0: u32,
  _p1: u32,
}

@group(0) @binding(0) var<uniform> params: RigidApplyParams;
@group(0) @binding(1) var<storage, read> rigidHistRot: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> bodyMassProps: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> rigidGradBody: array<f32>;
@group(0) @binding(4) var<storage, read_write> rigidDirProp: array<f32>; // B * 12
@group(0) @binding(5) var<storage, read_write> bodyPose: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> rigidGroupState: array<vec4<f32>>; // G * 2

fn is_finite_f32(x: f32) -> bool {
  return (bitcast<u32>(x) & 0x7f800000u) != 0x7f800000u;
}

fn quat_mul(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(
    a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  );
}

fn quat_norm(q: vec4<f32>) -> vec4<f32> {
  let l = length(q);
  if (l <= 1e-12) { return vec4<f32>(0.0, 0.0, 0.0, 1.0); }
  return q / l;
}

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

@compute @workgroup_size(64)
fn rigid_apply_and_check(@builtin(global_invocation_id) gid: vec3<u32>) {
  let b = gid.x;
  if (b >= params.numBodies) { return; }

  let flags = bitcast<u32>(bodyMassProps[b * 7u + 2u].w);
  let isKin = (flags & 1u) != 0u;
  let g = (flags >> 16u) & 0x7fffu;
  let gs1 = rigidGroupState[g * 2u + 1u];
  let sLin = exp(gs1.x);
  let sAng = exp(gs1.y);

  let dpBase = b * 12u;
  var dirT = vec3<f32>(0.0);
  var dirR = vec3<f32>(0.0);
  if (!isKin) {
    dirT = vec3<f32>(rigidDirProp[dpBase + 0u], rigidDirProp[dpBase + 1u], rigidDirProp[dpBase + 2u]);
    dirR = vec3<f32>(rigidDirProp[dpBase + 3u], rigidDirProp[dpBase + 4u], rigidDirProp[dpBase + 5u]);
  }
  rigidDirProp[dpBase + 0u] = dirT.x;
  rigidDirProp[dpBase + 1u] = dirT.y;
  rigidDirProp[dpBase + 2u] = dirT.z;
  rigidDirProp[dpBase + 3u] = dirR.x;
  rigidDirProp[dpBase + 4u] = dirR.y;
  rigidDirProp[dpBase + 5u] = dirR.z;

  let qHist = rigidHistRot[b];
  let dxW = quat_rot(qHist, dirT * sLin);
  let dwW = quat_rot(qHist, dirR * sAng);
  rigidDirProp[dpBase + 6u] = dxW.x;
  rigidDirProp[dpBase + 7u] = dxW.y;
  rigidDirProp[dpBase + 8u] = dxW.z;
  rigidDirProp[dpBase + 9u] = dwW.x;
  rigidDirProp[dpBase + 10u] = dwW.y;
  rigidDirProp[dpBase + 11u] = dwW.z;

  // Finite check across gradient, direction, and proposed world step
  var allFinite = is_finite_f32(dxW.x) && is_finite_f32(dxW.y) && is_finite_f32(dxW.z) &&
                  is_finite_f32(dwW.x) && is_finite_f32(dwW.y) && is_finite_f32(dwW.z) &&
                  is_finite_f32(dirT.x) && is_finite_f32(dirT.y) && is_finite_f32(dirT.z) &&
                  is_finite_f32(dirR.x) && is_finite_f32(dirR.y) && is_finite_f32(dirR.z);
  let gBase = b * 6u;
  for (var c = 0u; c < 6u; c = c + 1u) {
    if (!is_finite_f32(rigidGradBody[gBase + c])) { allFinite = false; }
  }
  if (!allFinite) {
    rigidGroupState[g * 2u + 1u].w = bitcast<f32>(1u);
    return;
  }
  if (isKin) { return; }

  // Apply body pose update around COM
  let pos = bodyPose[b * 2u].xyz;
  let rot = bodyPose[b * 2u + 1u];
  let com = bodyMassProps[b * 7u].xyz;
  let comW = pos + quat_rot(rot, com);

  let angle = length(dwW);
  var dq = vec4<f32>(0.0, 0.0, 0.0, 1.0);
  if (angle > 1e-7) {
    let halfA = 0.5 * angle;
    dq = vec4<f32>((dwW / angle) * sin(halfA), cos(halfA));
  } else {
    dq = quat_norm(vec4<f32>(0.5 * dwW, 1.0));
  }
  let rotNew = quat_norm(quat_mul(dq, rot));
  let comNew = comW + dxW;
  let posNew = comNew - quat_rot(rotNew, com);
  bodyPose[b * 2u] = vec4<f32>(posNew, 0.0);
  bodyPose[b * 2u + 1u] = rotNew;
}
`,ys=`// NeDORigid Stage 4b: shift 3-step history window, commit log scales (resetting any flagged group),
// and zero per-object RMS stats in-place for the next iteration.
// Storage buffers: 6 (<= 8 WebGPU baseline limit).

struct RigidCommitParams {
  numBodies: u32,
  numGroups: u32,
  numObjects: u32,
  _p1: u32,
}

@group(0) @binding(0) var<uniform> params: RigidCommitParams;
@group(0) @binding(1) var<storage, read> bodyMassProps: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> rigidGradBody: array<f32>;
@group(0) @binding(3) var<storage, read> rigidDirProp: array<f32>;
@group(0) @binding(4) var<storage, read_write> rigidGroupState: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read_write> rigidHistData: array<f32>; // B * 36
@group(0) @binding(6) var<storage, read_write> rigidObjStats: array<u32>; // O * 4

@compute @workgroup_size(64)
fn rigid_commit_history(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx < params.numBodies) {
    let flags = bitcast<u32>(bodyMassProps[idx * 7u + 2u].w);
    let g = (flags >> 16u) & 0x7fffu;
    let bad = bitcast<u32>(rigidGroupState[g * 2u + 1u].w);
    let hBase = idx * 36u;
    if (bad != 0u) {
      for (var c = 0u; c < 36u; c = c + 1u) {
        rigidHistData[hBase + c] = 0.0;
      }
    } else {
      // Shift older: [12..23] -> [24..35], [0..11] -> [12..23]
      for (var c = 0u; c < 12u; c = c + 1u) {
        rigidHistData[hBase + 24u + c] = rigidHistData[hBase + 12u + c];
      }
      for (var c = 0u; c < 12u; c = c + 1u) {
        rigidHistData[hBase + 12u + c] = rigidHistData[hBase + c];
      }
      let gBase = idx * 6u;
      let dBase = idx * 12u;
      for (var c = 0u; c < 6u; c = c + 1u) {
        rigidHistData[hBase + c] = rigidGradBody[gBase + c];
        rigidHistData[hBase + 6u + c] = rigidDirProp[dBase + c];
      }
    }
  }
  if (idx < params.numGroups) {
    var gs0 = rigidGroupState[idx * 2u];
    let gs1 = rigidGroupState[idx * 2u + 1u];
    let bad = bitcast<u32>(gs1.w);
    if (bad != 0u) {
      gs0.x = gs0.z;
      gs0.y = gs0.w;
    } else {
      gs0.x = gs1.x;
      gs0.y = gs1.y;
    }
    rigidGroupState[idx * 2u] = gs0;
  }
  if (idx < params.numObjects) {
    let o4 = idx * 4u;
    rigidObjStats[o4 + 0u] = 0u;
    rigidObjStats[o4 + 1u] = 0u;
    rigidObjStats[o4 + 2u] = 0u;
    rigidObjStats[o4 + 3u] = 0u;
  }
}
`,xs=`// Fused single-workgroup NeDORigid Stage 4 (for numBodies <= 64 && numGroups <= 64):
// combines rigid_apply_and_check + rigid_commit_history into 1 dispatch using workgroup bad-group flags.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).
// SPDX-FileCopyrightText: Copyright (c) 2026 The Newton Developers (upstream algorithms)
// SPDX-License-Identifier: Apache-2.0

struct RigidApplyParams {
  numBodies: u32,
  numGroups: u32,
  _p0: u32,
  _p1: u32,
}

@group(0) @binding(0) var<uniform> params: RigidApplyParams;
@group(0) @binding(1) var<storage, read> rigidHistRot: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> bodyMassProps: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> rigidGradBody: array<f32>;
@group(0) @binding(4) var<storage, read_write> rigidDirProp: array<f32>; // B * 12
@group(0) @binding(5) var<storage, read_write> bodyPose: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> rigidGroupState: array<vec4<f32>>; // G * 2
@group(0) @binding(7) var<storage, read_write> rigidHistData: array<f32>; // B * 36

var<workgroup> smBad: array<atomic<u32>, 64>;

fn is_finite_f32(x: f32) -> bool {
  return (bitcast<u32>(x) & 0x7f800000u) != 0x7f800000u;
}

fn quat_mul(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(
    a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  );
}

fn quat_norm(q: vec4<f32>) -> vec4<f32> {
  let l = length(q);
  if (l <= 1e-12) { return vec4<f32>(0.0, 0.0, 0.0, 1.0); }
  return q / l;
}

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

@compute @workgroup_size(64)
fn rigid_apply_commit_single_wg(@builtin(local_invocation_id) lid: vec3<u32>) {
  let idx = lid.x;
  atomicStore(&smBad[idx], 0u);
  workgroupBarrier();

  var bodyGroup = 0u;
  if (idx < params.numBodies) {
    let flags = bitcast<u32>(bodyMassProps[idx * 7u + 2u].w);
    let isKin = (flags & 1u) != 0u;
    bodyGroup = (flags >> 16u) & 0x7fffu;
    let gs1 = rigidGroupState[bodyGroup * 2u + 1u];
    let sLin = exp(gs1.x);
    let sAng = exp(gs1.y);

    let dpBase = idx * 12u;
    var dirT = vec3<f32>(0.0);
    var dirR = vec3<f32>(0.0);
    if (!isKin) {
      dirT = vec3<f32>(rigidDirProp[dpBase + 0u], rigidDirProp[dpBase + 1u], rigidDirProp[dpBase + 2u]);
      dirR = vec3<f32>(rigidDirProp[dpBase + 3u], rigidDirProp[dpBase + 4u], rigidDirProp[dpBase + 5u]);
    }
    rigidDirProp[dpBase + 0u] = dirT.x;
    rigidDirProp[dpBase + 1u] = dirT.y;
    rigidDirProp[dpBase + 2u] = dirT.z;
    rigidDirProp[dpBase + 3u] = dirR.x;
    rigidDirProp[dpBase + 4u] = dirR.y;
    rigidDirProp[dpBase + 5u] = dirR.z;

    let qHist = rigidHistRot[idx];
    let dxW = quat_rot(qHist, dirT * sLin);
    let dwW = quat_rot(qHist, dirR * sAng);
    rigidDirProp[dpBase + 6u] = dxW.x;
    rigidDirProp[dpBase + 7u] = dxW.y;
    rigidDirProp[dpBase + 8u] = dxW.z;
    rigidDirProp[dpBase + 9u] = dwW.x;
    rigidDirProp[dpBase + 10u] = dwW.y;
    rigidDirProp[dpBase + 11u] = dwW.z;

    var allFinite = is_finite_f32(dxW.x) && is_finite_f32(dxW.y) && is_finite_f32(dxW.z) &&
                    is_finite_f32(dwW.x) && is_finite_f32(dwW.y) && is_finite_f32(dwW.z) &&
                    is_finite_f32(dirT.x) && is_finite_f32(dirT.y) && is_finite_f32(dirT.z) &&
                    is_finite_f32(dirR.x) && is_finite_f32(dirR.y) && is_finite_f32(dirR.z);
    let gBase = idx * 6u;
    for (var c = 0u; c < 6u; c = c + 1u) {
      if (!is_finite_f32(rigidGradBody[gBase + c])) { allFinite = false; }
    }
    if (!allFinite) {
      atomicStore(&smBad[bodyGroup], 1u);
    } else if (!isKin) {
      let pos = bodyPose[idx * 2u].xyz;
      let rot = bodyPose[idx * 2u + 1u];
      let com = bodyMassProps[idx * 7u].xyz;
      let comW = pos + quat_rot(rot, com);

      let angle = length(dwW);
      var dq = vec4<f32>(0.0, 0.0, 0.0, 1.0);
      if (angle > 1e-7) {
        let halfA = 0.5 * angle;
        dq = vec4<f32>((dwW / angle) * sin(halfA), cos(halfA));
      } else {
        dq = quat_norm(vec4<f32>(0.5 * dwW, 1.0));
      }
      let rotNew = quat_norm(quat_mul(dq, rot));
      let comNew = comW + dxW;
      let posNew = comNew - quat_rot(rotNew, com);
      bodyPose[idx * 2u] = vec4<f32>(posNew, 0.0);
      bodyPose[idx * 2u + 1u] = rotNew;
    }
  }
  workgroupBarrier();

  if (idx < params.numBodies) {
    let bad = atomicLoad(&smBad[bodyGroup]);
    let hBase = idx * 36u;
    if (bad != 0u) {
      for (var c = 0u; c < 36u; c = c + 1u) {
        rigidHistData[hBase + c] = 0.0;
      }
    } else {
      for (var c = 0u; c < 12u; c = c + 1u) {
        rigidHistData[hBase + 24u + c] = rigidHistData[hBase + 12u + c];
      }
      for (var c = 0u; c < 12u; c = c + 1u) {
        rigidHistData[hBase + 12u + c] = rigidHistData[hBase + c];
      }
      let gBase = idx * 6u;
      let dBase = idx * 12u;
      for (var c = 0u; c < 6u; c = c + 1u) {
        rigidHistData[hBase + c] = rigidGradBody[gBase + c];
        rigidHistData[hBase + 6u + c] = rigidDirProp[dBase + c];
      }
    }
  }
  if (idx < params.numGroups) {
    var gs0 = rigidGroupState[idx * 2u];
    let gs1 = rigidGroupState[idx * 2u + 1u];
    let bad = atomicLoad(&smBad[idx]);
    if (bad != 0u) {
      gs0.x = gs0.z;
      gs0.y = gs0.w;
    } else {
      gs0.x = gs1.x;
      gs0.y = gs1.y;
    }
    rigidGroupState[idx * 2u] = gs0;
  }
}
`,ws=`// Rigid-body substep finalization: update adaptive gravity scale, velocities (v, omega),
// advance bodyPosePrev, and pack bodyReadbackBuf for zero-stall staging ring copy.
// Storage buffers: 5 (<= 8 WebGPU baseline limit).

struct RigidFinalParams {
  invDt: f32,
  gravityX: f32,
  gravityY: f32,
  gravityZ: f32,
  numBodies: u32,
  _p0: u32,
  _p1: u32,
  _p2: u32,
}

@group(0) @binding(0) var<uniform> params: RigidFinalParams;
@group(0) @binding(1) var<storage, read> bodyPose: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> bodyPosePrev: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> bodyMassProps: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read_write> bodyVel: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read_write> bodyReadback: array<vec4<f32>>; // B * 4: pos, quat, linVel, angVel

fn quat_conj(q: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(-q.xyz, q.w);
}

fn quat_mul(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(
    a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  );
}

fn quat_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn quat_to_rot_vec(qIn: vec4<f32>) -> vec3<f32> {
  let q = select(qIn, -qIn, qIn.w < 0.0);
  let vLen = length(q.xyz);
  if (vLen > 1e-12) {
    let angle = 2.0 * atan2(vLen, q.w);
    return (q.xyz / vLen) * angle;
  }
  return vec3<f32>(0.0);
}

@compute @workgroup_size(64)
fn rigid_finalize(@builtin(global_invocation_id) gid: vec3<u32>) {
  let b = gid.x;
  if (b >= params.numBodies) { return; }

  let pos = bodyPose[b * 2u].xyz;
  let rot = bodyPose[b * 2u + 1u];
  let posPrev = bodyPosePrev[b * 2u].xyz;
  let rotPrev = bodyPosePrev[b * 2u + 1u];
  let com = bodyMassProps[b * 7u].xyz;
  let flags = bitcast<u32>(bodyMassProps[b * 7u + 2u].w);
  let isKin = (flags & 1u) != 0u;

  let comCur = pos + quat_rot(rot, com);
  let comPrev = posPrev + quat_rot(rotPrev, com);
  let vNew = (comCur - comPrev) * params.invDt;
  let omegaNew = quat_to_rot_vec(quat_mul(rot, quat_conj(rotPrev))) * params.invDt;

  let oldVel0 = bodyVel[b * 2u];
  let oldVel1 = bodyVel[b * 2u + 1u];
  var adaptScale = oldVel0.w;
  let grav = vec3<f32>(params.gravityX, params.gravityY, params.gravityZ);
  let gg = dot(grav, grav);
  if (isKin) {
    adaptScale = 0.0;
  } else if (gg > 0.0) {
    let acc = (vNew - oldVel0.xyz) * params.invDt;
    adaptScale = clamp(dot(acc, grav) / gg, 0.0, 1.0);
  }

  bodyVel[b * 2u] = vec4<f32>(vNew, adaptScale);
  bodyVel[b * 2u + 1u] = vec4<f32>(omegaNew, oldVel1.w);
  bodyPosePrev[b * 2u] = vec4<f32>(pos, 0.0);
  bodyPosePrev[b * 2u + 1u] = rot;

  bodyReadback[b * 4u + 0u] = vec4<f32>(pos, 0.0);
  bodyReadback[b * 4u + 1u] = rot;
  bodyReadback[b * 4u + 2u] = vec4<f32>(vNew, adaptScale);
  bodyReadback[b * 4u + 3u] = vec4<f32>(omegaNew, 0.0);
}
`,Mi=new WeakMap;function fn(e){let t=Mi.get(e);return t||(t={modules:new Map},Mi.set(e,t)),t}function Ps(e,t,n,a){let i=t.modules.get(n);return i||(i=e.createShaderModule({label:n,code:a}),t.modules.set(n,i)),i}function Ht(e,t,n){let a=e.createBindGroupLayout({label:t,entries:n.map((i,r)=>({binding:r,visibility:GPUShaderStage.COMPUTE,buffer:{type:i}}))});return{bgl:a,pl:e.createPipelineLayout({label:`${t}:pl`,bindGroupLayouts:[a]})}}function Ae(e,t,n,a,i,r="auto"){let s=Ps(e,t,n,a);return e.createComputePipelineAsync({label:`${n}:${i}`,layout:r,compute:{module:s,entryPoint:i}})}function Le(e,t,n,a,i,r="auto"){let s=Ps(e,t,n,a);return e.createComputePipeline({label:`${n}:${i}`,layout:r,compute:{module:s,entryPoint:i}})}async function al(e,t){let n=fn(e),a=t==="f16"?n.coreF16:n.coreFp32;if(a)return a;let i=t==="f16"?n.coreF16Promise:n.coreFp32Promise;if(i)return i;let r=(async()=>{let s=Ht(e,"bgl-predict",["uniform","storage","storage","storage","storage","storage","read-only-storage","read-only-storage","storage"]),o=Ht(e,"bgl-gather",["uniform","read-only-storage","read-only-storage","read-only-storage","read-only-storage","read-only-storage","read-only-storage","storage","read-only-storage"]),u=Ht(e,"bgl-nnReduce",["uniform","read-only-storage","read-only-storage","storage","storage","storage","read-only-storage"]),l=Ht(e,"bgl-export",["uniform","read-only-storage","read-only-storage","read-only-storage","read-only-storage","storage","storage","storage","read-only-storage"]),c=Ht(e,"bgl-vertexPatch",["uniform","read-only-storage","storage","storage","storage","storage"]),d=t==="f16"?"nnEncodeF16":"nnEncode",p=t==="f16"?jo:Ho,f=t==="f16"?"nnUpdateF16":"nnUpdate",g=t==="f16"?Qo:Ko,[h,v,m,b,w,y,_,B,S,C,z,F,x,R,M,k,D,I,W,P,q,H,N,L,J,X,A]=await Promise.all([Ae(e,n,"predict",Ai,"predict_step",s.pl),Ae(e,n,"predict",Ai,"finalize_step",s.pl),Ae(e,n,"energyVertex",Oo,"vertex_base_grad"),Ae(e,n,"gatherGrad",ki,"gather_corner_grad",o.pl),Ae(e,n,"gatherGrad",ki,"gather_corner_grad_pair",o.pl),Ae(e,n,"energyConstraints",Uo,"eval_constraints"),Ae(e,n,"nnReduce",Kr,"nn_reduce_peak",u.pl),Ae(e,n,"nnReduce",Kr,"nn_reduce_sq",u.pl),Ae(e,n,"nnReduce",Kr,"nn_reduce_finalize",u.pl),Ae(e,n,"nnReduce",Kr,"nn_reduce_per_group",u.pl),Ae(e,n,d,p,"nn_encode"),Ae(e,n,f,g,"nn_update"),Ae(e,n,"nnFinish",$o,"nn_scale_head"),Ae(e,n,"nnProposeCommitNoDat",Yo,"nn_propose_commit_nodat"),Ae(e,n,"nnProposeDatInit",Xo,"nn_propose_dat_init"),Ae(e,n,"datInit",Jo,"dat_init"),Ae(e,n,"datCommit",Zo,"dat_apply_commit"),Ae(e,n,"renderExport",ka,"export_pack_pos_and_zero_norm",l.pl),Ae(e,n,"renderExport",ka,"export_accum_face_normals",l.pl),Ae(e,n,"renderExport",ka,"export_normalize_normals",l.pl),Ae(e,n,"vertexPatch",Ma,"apply_vertex_patches",c.pl),Ae(e,n,"vertexPatch",Ma,"apply_range_impulse",c.pl),Ae(e,n,"vertexPatch",Ma,"apply_range_flags",c.pl),Ae(e,n,"bodyAabbReduce",el,"reduce_body_aabbs"),Ae(e,n,"bodyBroadphaseCull",tl,"cull_body_broadphase"),Ae(e,n,"bodyBroadphaseWake",nl,"apply_broadphase_wake"),Ae(e,n,"bodyWakeNeighbors",rl,"wake_overlapping_body")]),$={bglPredict:s.bgl,bglGather:o.bgl,bglNnReduce:u.bgl,bglExport:l.bgl,bglVertexPatch:c.bgl,pPredict:h,pFinalize:v,pVertexBase:m,pGatherGrad:b,pGatherGradPair:w,pConstraints:y,pNnReducePeak:_,pNnReduceSq:B,pNnReduceFinalize:S,pNnReducePerGroup:C,pNnEncode:z,pNnUpdate:F,pNnScaleHead:x,pNnProposeCommitNoDat:R,pNnProposeDatInit:M,pDatInit:k,pDatCommit:D,pExportPack:I,pExportNormals:W,pExportNormalize:P,pApplyVertexPatches:q,pApplyRangeImpulse:H,pApplyRangeFlags:N,pReduceBodyAabbs:L,pCullBodyBroadphase:J,pApplyBroadphaseWake:X,pWakeNeighbors:A};return t==="f16"?n.coreF16=$:n.coreFp32=$,$})();return t==="f16"?n.coreF16Promise=r:n.coreFp32Promise=r,r}function il(e){let t=fn(e);if(t.analyticSurface)return t.analyticSurface;let n=Ht(e,"bgl-analyticSurfaceCull",["uniform","read-only-storage","read-only-storage","read-only-storage","read-only-storage","read-only-storage","storage","storage","read-only-storage"]),a=Ht(e,"bgl-datAnalyticSurface",["uniform","read-only-storage","storage","read-only-storage","read-only-storage","read-only-storage","read-only-storage","storage","storage"]),i={bglAnalyticSurfaceCull:n.bgl,bglDatAnalyticSurface:a.bgl,pAnalyticSurfaceCullReset:Le(e,t,"analyticSurfaceCull",Yn,"analytic_surface_cull_reset",n.pl),pAnalyticSurfaceCull:Le(e,t,"analyticSurfaceCull",Yn,"analytic_surface_cull",n.pl),pAnalyticSurfaceCullFinalize:Le(e,t,"analyticSurfaceCull",Yn,"analytic_surface_cull_finalize",n.pl),pAnalyticSurfaceCullGate:Le(e,t,"analyticSurfaceCull",Yn,"analytic_surface_cull_gate",n.pl),pAnalyticSurfaceGrad:Le(e,t,"energyAnalyticSurface",Ki,"analytic_surface_grad"),pDatAnalyticSurface:Le(e,t,"datAnalyticSurface",ea,"dat_analytic_surface",a.pl),pDatAnalyticSurfaceApply:Le(e,t,"datAnalyticSurface",ea,"dat_analytic_surface_apply",a.pl)};return t.analyticSurface=i,i}async function sl(e){let t=fn(e);return t.analyticSurface?t.analyticSurface:(t.analyticSurfacePromise||=(async()=>{let n=Ht(e,"bgl-analyticSurfaceCull",["uniform","read-only-storage","read-only-storage","read-only-storage","read-only-storage","read-only-storage","storage","storage","read-only-storage"]),a=Ht(e,"bgl-datAnalyticSurface",["uniform","read-only-storage","storage","read-only-storage","read-only-storage","read-only-storage","read-only-storage","storage","storage"]),[i,r,s,o,u,l,c]=await Promise.all([Ae(e,t,"analyticSurfaceCull",Yn,"analytic_surface_cull_reset",n.pl),Ae(e,t,"analyticSurfaceCull",Yn,"analytic_surface_cull",n.pl),Ae(e,t,"analyticSurfaceCull",Yn,"analytic_surface_cull_finalize",n.pl),Ae(e,t,"analyticSurfaceCull",Yn,"analytic_surface_cull_gate",n.pl),Ae(e,t,"energyAnalyticSurface",Ki,"analytic_surface_grad"),Ae(e,t,"datAnalyticSurface",ea,"dat_analytic_surface",a.pl),Ae(e,t,"datAnalyticSurface",ea,"dat_analytic_surface_apply",a.pl)]),d={bglAnalyticSurfaceCull:n.bgl,bglDatAnalyticSurface:a.bgl,pAnalyticSurfaceCullReset:i,pAnalyticSurfaceCull:r,pAnalyticSurfaceCullFinalize:s,pAnalyticSurfaceCullGate:o,pAnalyticSurfaceGrad:u,pDatAnalyticSurface:l,pDatAnalyticSurfaceApply:c};return t.analyticSurface=d,d})(),t.analyticSurfacePromise)}function ol(e){let t=fn(e);if(t.cloth)return t.cloth;let n={pClothStretch:Le(e,t,"energyCloth",Ii,"cloth_stretch_elements"),pClothBend:Le(e,t,"energyClothBend",Wi,"cloth_bend_elements")};return t.cloth=n,n}async function ll(e){let t=fn(e);return t.cloth?t.cloth:(t.clothPromise||=(async()=>{let[n,a]=await Promise.all([Ae(e,t,"energyCloth",Ii,"cloth_stretch_elements"),Ae(e,t,"energyClothBend",Wi,"cloth_bend_elements")]);return t.cloth={pClothStretch:n,pClothBend:a},t.cloth})(),t.clothPromise)}function ul(e){let t=fn(e);if(t.tet)return t.tet;let n={pTetSnh:Le(e,t,"energyTet",Ti,"tet_snh_elements"),pDatTet:Le(e,t,"datTruncateTet",Oi,"dat_tet_truncate")};return t.tet=n,n}async function cl(e){let t=fn(e);return t.tet?t.tet:(t.tetPromise||=(async()=>{let[n,a]=await Promise.all([Ae(e,t,"energyTet",Ti,"tet_snh_elements"),Ae(e,t,"datTruncateTet",Oi,"dat_tet_truncate")]);return t.tet={pTetSnh:n,pDatTet:a},t.tet})(),t.tetPromise)}function dl(e){let t=fn(e);if(t.selfContact)return t.selfContact;let n=Ht(e,"bgl-prefixSum",["uniform","storage","storage","storage"]),a=Ht(e,"bgl-hashBuild",["uniform","read-only-storage","read-only-storage","storage","storage","storage","storage","storage"]),i=Ht(e,"bgl-indirectCtrl",["uniform","storage","storage","storage","storage","storage"]),r=Ht(e,"bgl-condUtils",["uniform","storage","read-only-storage","storage"]),s=Ht(e,"bgl-datPinSweep",["uniform","read-only-storage","storage","read-only-storage","read-only-storage","read-only-storage","storage","storage"]),o={bglPrefixSum:n.bgl,bglHashBuild:a.bgl,bglIndirectCtrl:i.bgl,bglCondUtils:r.bgl,bglDatPinSweep:s.bgl,pScanSingle2048:Le(e,t,"prefixSum",$n,"scan_single_2048",n.pl),pScanBlocks:Le(e,t,"prefixSum",$n,"scan_blocks",n.pl),pScanBlockSums:Le(e,t,"prefixSum",$n,"scan_block_sums",n.pl),pScanAddOffsets:Le(e,t,"prefixSum",$n,"scan_add_offsets",n.pl),pHashCenters:Le(e,t,"spatialHashBuild",ur,"hash_centers_extent",a.pl),pHashKeys:Le(e,t,"spatialHashBuild",ur,"hash_keys_histogram",a.pl),pHashScatter:Le(e,t,"spatialHashBuild",ur,"hash_scatter",a.pl),pQueryVt:Le(e,t,"spatialHashQueryVt",Gi,"query_vt"),pQueryEe:Le(e,t,"spatialHashQueryEe",Ni,"query_ee"),pContactVt:Le(e,t,"energyContactVt",Ei,"cloth_vt_gradient"),pContactEe:Le(e,t,"energyContactEe",Li,"cloth_ee_gradient"),pDatVt:Le(e,t,"datTruncateVt",Ui,"dat_vt_truncate"),pDatEe:Le(e,t,"datTruncateEe",Hi,"dat_ee_truncate"),pDatPinSweepVt:Le(e,t,"datPinSweep",cr,"dat_pin_sweep_vt",s.pl),pDatPinSweepEe:Le(e,t,"datPinSweep",cr,"dat_pin_sweep_ee",s.pl),pDatPinSweepApply:Le(e,t,"datPinSweep",cr,"dat_pin_sweep_apply",s.pl),pIndirectRefresh:Le(e,t,"indirectCtrl",Jr,"prepare_refresh_indirect",i.pl),pIndirectFinalizePairs:Le(e,t,"indirectCtrl",Jr,"finalize_pair_indirect",i.pl),pCondZeroU32:Le(e,t,"condUtils",Zr,"cond_zero_u32",r.pl),pCondCopyVec4:Le(e,t,"condUtils",Zr,"cond_copy_vec4",r.pl)};return t.selfContact=o,o}async function pl(e){let t=fn(e);return t.selfContact?t.selfContact:(t.selfContactPromise||=(async()=>{let n=Ht(e,"bgl-prefixSum",["uniform","storage","storage","storage"]),a=Ht(e,"bgl-hashBuild",["uniform","read-only-storage","read-only-storage","storage","storage","storage","storage","storage"]),i=Ht(e,"bgl-indirectCtrl",["uniform","storage","storage","storage","storage","storage"]),r=Ht(e,"bgl-condUtils",["uniform","storage","read-only-storage","storage"]),s=Ht(e,"bgl-datPinSweep",["uniform","read-only-storage","storage","read-only-storage","read-only-storage","read-only-storage","storage","storage"]),[o,u,l,c,d,p,f,g,h,v,m,b,w,y,_,B,S,C,z,F]=await Promise.all([Ae(e,t,"prefixSum",$n,"scan_single_2048",n.pl),Ae(e,t,"prefixSum",$n,"scan_blocks",n.pl),Ae(e,t,"prefixSum",$n,"scan_block_sums",n.pl),Ae(e,t,"prefixSum",$n,"scan_add_offsets",n.pl),Ae(e,t,"spatialHashBuild",ur,"hash_centers_extent",a.pl),Ae(e,t,"spatialHashBuild",ur,"hash_keys_histogram",a.pl),Ae(e,t,"spatialHashBuild",ur,"hash_scatter",a.pl),Ae(e,t,"spatialHashQueryVt",Gi,"query_vt"),Ae(e,t,"spatialHashQueryEe",Ni,"query_ee"),Ae(e,t,"energyContactVt",Ei,"cloth_vt_gradient"),Ae(e,t,"energyContactEe",Li,"cloth_ee_gradient"),Ae(e,t,"datTruncateVt",Ui,"dat_vt_truncate"),Ae(e,t,"datTruncateEe",Hi,"dat_ee_truncate"),Ae(e,t,"datPinSweep",cr,"dat_pin_sweep_vt",s.pl),Ae(e,t,"datPinSweep",cr,"dat_pin_sweep_ee",s.pl),Ae(e,t,"datPinSweep",cr,"dat_pin_sweep_apply",s.pl),Ae(e,t,"indirectCtrl",Jr,"prepare_refresh_indirect",i.pl),Ae(e,t,"indirectCtrl",Jr,"finalize_pair_indirect",i.pl),Ae(e,t,"condUtils",Zr,"cond_zero_u32",r.pl),Ae(e,t,"condUtils",Zr,"cond_copy_vec4",r.pl)]);return t.selfContact={bglPrefixSum:n.bgl,bglHashBuild:a.bgl,bglIndirectCtrl:i.bgl,bglCondUtils:r.bgl,bglDatPinSweep:s.bgl,pScanSingle2048:o,pScanBlocks:u,pScanBlockSums:l,pScanAddOffsets:c,pHashCenters:d,pHashKeys:p,pHashScatter:f,pQueryVt:g,pQueryEe:h,pContactVt:v,pContactEe:m,pDatVt:b,pDatEe:w,pDatPinSweepVt:y,pDatPinSweepEe:_,pDatPinSweepApply:B,pIndirectRefresh:S,pIndirectFinalizePairs:C,pCondZeroU32:z,pCondCopyVec4:F},t.selfContact})(),t.selfContactPromise)}function fl(e){let t=fn(e);if(t.trimesh)return t.trimesh;let n={pBvhTriMesh:Le(e,t,"bvhTrimesh",Vi,"trimesh_bvh_contact")};return t.trimesh=n,n}async function gl(e){let t=fn(e);return t.trimesh?t.trimesh:(t.trimeshPromise||=(async()=>{let n=await Ae(e,t,"bvhTrimesh",Vi,"trimesh_bvh_contact");return t.trimesh={pBvhTriMesh:n},t.trimesh})(),t.trimeshPromise)}function hl(e){let t=fn(e);if(t.skinning)return t.skinning;let n=Ht(e,"bgl-skinNormals",["uniform","read-only-storage","read-only-storage","storage"]),a={bglSkinNormals:n.bgl,pSkinVisual:Le(e,t,"renderSkin",ji,"skin_visual_mesh"),pSkinNormZero:Le(e,t,"skinNormals",dr,"skin_norm_zero",n.pl),pSkinNormAccum:Le(e,t,"skinNormals",dr,"skin_norm_accum",n.pl),pSkinNormNormalize:Le(e,t,"skinNormals",dr,"skin_norm_normalize",n.pl)};return t.skinning=a,a}async function vl(e){let t=fn(e);return t.skinning?t.skinning:(t.skinningPromise||=(async()=>{let n=Ht(e,"bgl-skinNormals",["uniform","read-only-storage","read-only-storage","storage"]),[a,i,r,s]=await Promise.all([Ae(e,t,"renderSkin",ji,"skin_visual_mesh"),Ae(e,t,"skinNormals",dr,"skin_norm_zero",n.pl),Ae(e,t,"skinNormals",dr,"skin_norm_accum",n.pl),Ae(e,t,"skinNormals",dr,"skin_norm_normalize",n.pl)]);return t.skinning={bglSkinNormals:n.bgl,pSkinVisual:a,pSkinNormZero:i,pSkinNormAccum:r,pSkinNormNormalize:s},t.skinning})(),t.skinningPromise)}function ml(e){let t=fn(e);if(t.telemetry)return t.telemetry;let n={pBodyTelemetry:Le(e,t,"bodyTelemetry",Qi,"reduce_body_telemetry")};return t.telemetry=n,n}async function bl(e){let t=fn(e);return t.telemetry?t.telemetry:(t.telemetryPromise||=(async()=>{let n=await Ae(e,t,"bodyTelemetry",Qi,"reduce_body_telemetry");return t.telemetry={pBodyTelemetry:n},t.telemetry})(),t.telemetryPromise)}function yl(e,t="fp32"){let n=fn(e),a=t==="f16"?n.rigidF16:n.rigidFp32;if(a)return a;let i=Ht(e,"bgl-rigidBroadphase",["uniform","read-only-storage","read-only-storage","read-only-storage","read-only-storage","storage","storage","storage"]),r=t==="f16"?"rigidNnEncodeF16":"rigidNnEncode",s=t==="f16"?fs:ps,o=t==="f16"?"rigidNnUpdateF16":"rigidNnUpdate",u=t==="f16"?hs:gs,l=t==="f16"?"rigidNnScaleF16":"rigidNnScale",c=t==="f16"?ms:vs,d={bglBroadphase:i.bgl,pPredict:Le(e,n,"rigidPredict",$i,"rigid_predict"),pJointAngles:Le(e,n,"rigidJointAngles",Yi,"rigid_update_joint_angles"),pInertiaForce:Le(e,n,"rigidForces",Xi,"rigid_inertia_force"),pJointForces:Le(e,n,"rigidJoints",Ji,"rigid_joint_forces"),pSyncShapes:Le(e,n,"rigidSyncShapes",Zi,"rigid_sync_shapes"),pPlaneContacts:Le(e,n,"rigidPlaneContacts",es,"rigid_plane_contacts"),pBroadphaseClear:Le(e,n,"rigidBroadphase",Xn,"rigid_broadphase_clear",i.pl),pBroadphaseShapes:Le(e,n,"rigidBroadphase",Xn,"rigid_broadphase_shapes",i.pl),pBroadphaseColliders:Le(e,n,"rigidBroadphase",Xn,"rigid_broadphase_colliders",i.pl),pBroadphaseFinalize:Le(e,n,"rigidBroadphase",Xn,"rigid_broadphase_finalize",i.pl),pNarrowphase:Le(e,n,"rigidNarrowphase",ta,"rigid_narrowphase"),pNarrowphaseFinalize:Le(e,n,"rigidNarrowphase",ta,"rigid_narrowphase_finalize"),pContactsEval:Le(e,n,"rigidContactsEval",ts,"rigid_contacts_eval"),pDeformableCoupling:Le(e,n,"rigidCoupling",ns,"rigid_deformable_contacts"),pAttachments:Le(e,n,"rigidAttachments",rs,"rigid_attachment_forces"),pDatTruncate:Le(e,n,"rigidDatTruncate",as,"rigid_dat_truncate"),pWakeShapes:Le(e,n,"rigidWakeShapes",is,"rigid_wake_shapes"),pWakeAttachments:Le(e,n,"rigidWakeAttachments",ss,"rigid_wake_attachments"),pStepStart:Le(e,n,"rigidNnStepStart",os,"rigid_step_start_history"),pTransportGrad:Le(e,n,"rigidNnTransportGrad",ls,"rigid_transport_and_grad"),pAccumSq:Le(e,n,"rigidNnAccumSq",us,"rigid_accum_sq"),pBuildFeatures:Le(e,n,"rigidNnFeatures",cs,"rigid_build_features"),pPreSingleWg:Le(e,n,"rigidNnPreSingleWg",ds,"rigid_pre_single_wg"),pNnEncode:Le(e,n,r,s,"rigid_nn_encode"),pNnUpdate:Le(e,n,o,u,"rigid_nn_update"),pNnScale:Le(e,n,l,c,"rigid_nn_scale"),pApplyCheck:Le(e,n,"rigidApply",bs,"rigid_apply_and_check"),pCommitHistory:Le(e,n,"rigidCommit",ys,"rigid_commit_history"),pApplyCommitSingleWg:Le(e,n,"rigidApplyCommitSingleWg",xs,"rigid_apply_commit_single_wg"),pFinalize:Le(e,n,"rigidFinalize",ws,"rigid_finalize")};return t==="f16"?n.rigidF16=d:n.rigidFp32=d,d}async function xl(e,t="fp32"){let n=fn(e),a=t==="f16"?n.rigidF16:n.rigidFp32;if(a)return a;let i=t==="f16"?n.rigidF16Promise:n.rigidFp32Promise;if(i)return i;let r=(async()=>{let s=Ht(e,"bgl-rigidBroadphase",["uniform","read-only-storage","read-only-storage","read-only-storage","read-only-storage","storage","storage","storage"]),o=t==="f16"?"rigidNnEncodeF16":"rigidNnEncode",u=t==="f16"?fs:ps,l=t==="f16"?"rigidNnUpdateF16":"rigidNnUpdate",c=t==="f16"?hs:gs,d=t==="f16"?"rigidNnScaleF16":"rigidNnScale",p=t==="f16"?ms:vs,[f,g,h,v,m,b,w,y,_,B,S,C,z,F,x,R,M,k,D,I,W,P,q,H,N,L,J,X,A,$]=await Promise.all([Ae(e,n,"rigidPredict",$i,"rigid_predict"),Ae(e,n,"rigidJointAngles",Yi,"rigid_update_joint_angles"),Ae(e,n,"rigidForces",Xi,"rigid_inertia_force"),Ae(e,n,"rigidJoints",Ji,"rigid_joint_forces"),Ae(e,n,"rigidSyncShapes",Zi,"rigid_sync_shapes"),Ae(e,n,"rigidPlaneContacts",es,"rigid_plane_contacts"),Ae(e,n,"rigidBroadphase",Xn,"rigid_broadphase_clear",s.pl),Ae(e,n,"rigidBroadphase",Xn,"rigid_broadphase_shapes",s.pl),Ae(e,n,"rigidBroadphase",Xn,"rigid_broadphase_colliders",s.pl),Ae(e,n,"rigidBroadphase",Xn,"rigid_broadphase_finalize",s.pl),Ae(e,n,"rigidNarrowphase",ta,"rigid_narrowphase"),Ae(e,n,"rigidNarrowphase",ta,"rigid_narrowphase_finalize"),Ae(e,n,"rigidContactsEval",ts,"rigid_contacts_eval"),Ae(e,n,"rigidCoupling",ns,"rigid_deformable_contacts"),Ae(e,n,"rigidAttachments",rs,"rigid_attachment_forces"),Ae(e,n,"rigidDatTruncate",as,"rigid_dat_truncate"),Ae(e,n,"rigidWakeShapes",is,"rigid_wake_shapes"),Ae(e,n,"rigidWakeAttachments",ss,"rigid_wake_attachments"),Ae(e,n,"rigidNnStepStart",os,"rigid_step_start_history"),Ae(e,n,"rigidNnTransportGrad",ls,"rigid_transport_and_grad"),Ae(e,n,"rigidNnAccumSq",us,"rigid_accum_sq"),Ae(e,n,"rigidNnFeatures",cs,"rigid_build_features"),Ae(e,n,"rigidNnPreSingleWg",ds,"rigid_pre_single_wg"),Ae(e,n,o,u,"rigid_nn_encode"),Ae(e,n,l,c,"rigid_nn_update"),Ae(e,n,d,p,"rigid_nn_scale"),Ae(e,n,"rigidApply",bs,"rigid_apply_and_check"),Ae(e,n,"rigidCommit",ys,"rigid_commit_history"),Ae(e,n,"rigidApplyCommitSingleWg",xs,"rigid_apply_commit_single_wg"),Ae(e,n,"rigidFinalize",ws,"rigid_finalize")]),Y={bglBroadphase:s.bgl,pPredict:f,pJointAngles:g,pInertiaForce:h,pJointForces:v,pSyncShapes:m,pPlaneContacts:b,pBroadphaseClear:w,pBroadphaseShapes:y,pBroadphaseColliders:_,pBroadphaseFinalize:B,pNarrowphase:S,pNarrowphaseFinalize:C,pContactsEval:z,pDeformableCoupling:F,pAttachments:x,pDatTruncate:R,pWakeShapes:M,pWakeAttachments:k,pStepStart:D,pTransportGrad:I,pAccumSq:W,pBuildFeatures:P,pPreSingleWg:q,pNnEncode:H,pNnUpdate:N,pNnScale:L,pApplyCheck:J,pCommitHistory:X,pApplyCommitSingleWg:A,pFinalize:$};return t==="f16"?n.rigidF16=Y:n.rigidFp32=Y,Y})();return t==="f16"?n.rigidF16Promise=r:n.rigidFp32Promise=r,r}async function Ri(e,t,n="fp32"){let a=[];for(let i of t)i==="cloth"?a.push(ll(e)):i==="tet"?a.push(cl(e)):i==="selfContact"?a.push(pl(e)):i==="trimesh"?a.push(gl(e)):i==="skinning"?a.push(vl(e)):i==="telemetry"?a.push(bl(e)):i==="analyticSurface"?a.push(sl(e)):i==="rigid"&&a.push(xl(e,n));await Promise.all(a)}var or=3,wl=class{device;weights;pipes;weightsBuf;uPredict;uJointAngles;uForces;uJoints;uSyncShapes;uPlaneContacts;uBroadphase;uNarrowphase;uContactsEval;uCoupling;uAttachments;uDatTruncate;uWake;uStepStart;uPre;uNn;uApply;uFinalize;dummyColliderBuf;overflowStagingBuf;overflowPollInFlight=!1;retiredBuffers=[];uniformsDirty=!0;lastDt=NaN;lastGx=NaN;lastGy=NaN;lastGz=NaN;lastInitMode=-1;lastFricEps=NaN;lastBodyCR=NaN;lastBodyCS=NaN;lastDatGamma=NaN;lastSleepSpeedThresh=NaN;lastNumColliders=-1;lastNumVerts=-1;lastPairCap=-1;lastContactCap=-1;f32Tmp8=new Float32Array(8);u32Tmp8=new Uint32Array(this.f32Tmp8.buffer);f32Tmp4=new Float32Array(4);u32Tmp4=new Uint32Array(this.f32Tmp4.buffer);f32Zero36=new Float32Array(36);u32Zero2=new Uint32Array(2);topo=null;disposed=!1;constructor(e,t,n="fp32"){this.device=e,this.weights=t,this.pipes=yl(e,n),this.weightsBuf=n==="f16"?At(e,"nedo-rigid-weights-f16",Bi(t.fp32)):At(e,"nedo-rigid-weights-fp32",Si(t.fp32));let a=(i,r)=>e.createBuffer({label:r,size:Cn(i),usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});this.uPredict=a(32,"u-rigid-predict"),this.uJointAngles=a(16,"u-rigid-joint-angles"),this.uForces=a(32,"u-rigid-forces"),this.uJoints=a(16,"u-rigid-joints"),this.uSyncShapes=a(16,"u-rigid-sync-shapes"),this.uPlaneContacts=a(16,"u-rigid-plane-contacts"),this.uBroadphase=a(32,"u-rigid-broadphase"),this.uNarrowphase=a(16,"u-rigid-narrowphase"),this.uContactsEval=a(16,"u-rigid-contacts-eval"),this.uCoupling=a(32,"u-rigid-coupling"),this.uAttachments=a(16,"u-rigid-attachments"),this.uDatTruncate=a(16,"u-rigid-dat-truncate"),this.uWake=a(32,"u-rigid-wake"),this.uStepStart=a(32,"u-rigid-step-start"),this.uPre=a(16,"u-rigid-pre"),this.uNn=a(16,"u-rigid-nn"),this.uApply=a(16,"u-rigid-apply"),this.uFinalize=a(32,"u-rigid-finalize"),this.dummyColliderBuf=Rt(e,"rigid-dummy-collider",112),this.overflowStagingBuf=e.createBuffer({label:"rigid-overflow-staging",size:16,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST})}get rigidContactEnabled(){return this.topo?.rigidContactEnabled??!1}get contactCapacity(){return this.topo?.contactCap??0}get pairCapacity(){return this.topo?.pairCap??0}get bodyCount(){return this.topo?.numBodies??0}get shapeCount(){return this.topo?.numShapes??0}get attachmentCount(){return this.topo?.numAttachments??0}get latestReadbackSeq(){return this.topo?.latestSeq??0}get latestReadbackStepCount(){return this.topo?.latestStepCount??0}get latestReadbackSimTime(){return this.topo?.latestSimTime??0}getLatestBodyStates(){return this.topo?.latestStates??null}retireBuffer(e){if(this.retiredBuffers.push(e),this.retiredBuffers.length>=8){let t=this.retiredBuffers;this.retiredBuffers=[],this.device.queue.onSubmittedWorkDone().then(()=>{for(let n of t)n.destroy()})}}uploadTopology(e,t=0,n=0,a,i){let r=this.topo;if(this.topo=null,this.uniformsDirty=!0,e.numBodies<=0){r&&this.destroyTopologyResource(r,!0);return}let s=this.device,o=e.numBodies,u=Math.max(e.numObjects,1),l=Math.max(e.numGroups,1),c=e.numJoints,d=e.numShapes,p=e.numAttachments,f=At(s,"rigid-bodyPose",e.bodyPose),g=At(s,"rigid-bodyPosePrev",e.bodyPose),h=At(s,"rigid-bodyPoseRest",e.bodyPoseRest),v=At(s,"rigid-bodyInertiaPose",e.bodyPose),m=At(s,"rigid-bodyVel",e.bodyVel),b=At(s,"rigid-bodyExtWrench",e.bodyExtWrench),w=At(s,"rigid-bodyMassProps",e.bodyMassProps),y=Rt(s,"rigid-bodyForceTorque",o*32),_=new Float32Array(o*16);for(let U=0;U<o;U++)_[U*16+0]=e.bodyPose[U*8+0],_[U*16+1]=e.bodyPose[U*8+1],_[U*16+2]=e.bodyPose[U*8+2],_[U*16+4]=e.bodyPose[U*8+4],_[U*16+5]=e.bodyPose[U*8+5],_[U*16+6]=e.bodyPose[U*8+6],_[U*16+7]=e.bodyPose[U*8+7],_[U*16+8]=e.bodyVel[U*8+0],_[U*16+9]=e.bodyVel[U*8+1],_[U*16+10]=e.bodyVel[U*8+2],_[U*16+11]=e.bodyVel[U*8+3],_[U*16+12]=e.bodyVel[U*8+4],_[U*16+13]=e.bodyVel[U*8+5],_[U*16+14]=e.bodyVel[U*8+6];let B=At(s,"rigid-bodyReadback",_),S=c>0?At(s,"rigid-jointMeta",e.jointMeta):Rt(s,"rigid-jointMeta-empty",128),C=c>0?At(s,"rigid-jointControl",e.jointControl):Rt(s,"rigid-jointControl-empty",16),z=d>0?At(s,"rigid-shapes",e.rigidShapes):Rt(s,"rigid-shapes-empty",64),F=Rt(s,"rigid-shapeWorld",Math.max(d,1)*7*16),x=p>0?At(s,"rigid-attachments",e.attachments):Rt(s,"rigid-attachments-empty",32),R=new Float32Array(o*4);for(let U=0;U<o;U++)R[U*4+3]=1;let M=At(s,"rigid-histRot",R),k=Rt(s,"rigid-histData",o*36*4),D=Rt(s,"rigid-gradBody",o*6*4),I=Rt(s,"rigid-features",o*42*4),W=Rt(s,"rigid-h0V",o*96*16),P=Rt(s,"rigid-dirProp",o*12*4),q=At(s,"rigid-objMeta",e.objFreeCount.length>0?e.objFreeCount:new Float32Array([1])),H=Rt(s,"rigid-objStats",u*16),N=Math.log(this.weights.initialScale),L=Math.log(this.weights.initialRotationalScale>0?this.weights.initialRotationalScale:this.weights.initialScale),J=new Float32Array(l*8);for(let U=0;U<l;U++)J[U*8+0]=N,J[U*8+1]=L,J[U*8+2]=N,J[U*8+3]=L,J[U*8+4]=N,J[U*8+5]=L,J[U*8+6]=e.groupInvSize[U]??1,J[U*8+7]=0;let X=At(s,"rigid-groupState",J),A=Rt(s,"rigid-poolAtomic",l*192*4),$=Zn(e.jointEdges,o),Y=At(s,"rigid-graphRowPtr",$.rowPtr),Z=At(s,"rigid-graphColIdx",$.colIndices),V=Zn(e.excludedBodyEdges??new Uint32Array,o),T=At(s,"rigid-exclRowPtr",V.rowPtr),K=At(s,"rigid-exclColIdx",V.colIndices.length>0?V.colIndices:new Uint32Array(1)),G=e.rigidContactEnabled??!0,ee=e.contactDetectionMargin??.01,le=Math.max(1,e.contactCapacity??4096),oe=Math.max(256,le),ne=Rt(s,"rigid-candidatePairs",oe*8),re=Rt(s,"rigid-contacts",le*96),E=s.createBuffer({label:"rigid-contactMeta",size:16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),O=s.createBuffer({label:"rigid-indirectArgs",size:32,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.INDIRECT|GPUBufferUsage.COPY_DST});this.u32Tmp4[0]=c,this.u32Tmp4[1]=0,this.u32Tmp4[2]=0,this.u32Tmp4[3]=0,s.queue.writeBuffer(this.uJointAngles,0,this.u32Tmp4),this.u32Tmp4[0]=d,s.queue.writeBuffer(this.uSyncShapes,0,this.u32Tmp4),this.u32Tmp4[0]=o,this.u32Tmp4[1]=u,s.queue.writeBuffer(this.uPre,0,this.u32Tmp4),this.u32Tmp4[0]=o,this.u32Tmp4[1]=l,this.u32Tmp4[2]=+(this.weights.scaleResponse==="log_reciprocal"),this.u32Tmp4[3]=0,s.queue.writeBuffer(this.uNn,0,this.u32Tmp4),this.u32Tmp4[0]=o,this.u32Tmp4[1]=l,this.u32Tmp4[2]=u,this.u32Tmp4[3]=0,s.queue.writeBuffer(this.uApply,0,this.u32Tmp4),this.u32Tmp8[0]=o,this.u32Tmp8[1]=l,this.u32Tmp8[2]=+(e.historyAtStepStart==="clear"||e.historyAtStepStart==="keep_scale"),this.u32Tmp8[3]=+(e.historyAtStepStart==="clear"||e.historyAtStepStart==="reset_scale"),this.f32Tmp8[4]=this.weights.scaleCarryRatio>=1?Math.log(this.weights.scaleCarryRatio):0,this.u32Tmp8[5]=0,this.u32Tmp8[6]=0,this.u32Tmp8[7]=0,s.queue.writeBuffer(this.uStepStart,0,this.u32Tmp8);let j=Cn(o*64),te=[];for(let U=0;U<or;U++)te.push(s.createBuffer({label:`rigid-readback-ring-${U}`,size:j,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}));let ie=(U,Q)=>s.createBindGroup({layout:U.getBindGroupLayout(0),entries:Q.map((ae,se)=>({binding:se,resource:{buffer:ae}}))}),de=this.pipes;if(this.topo={numBodies:o,numObjects:u,numGroups:l,numJoints:c,numShapes:d,numAttachments:p,historyAtStepStart:e.historyAtStepStart,rigidContactEnabled:G,hadRigidPairSources:!1,contactDetectionMargin:ee,pairCap:oe,contactCap:le,bodyPose:f,bodyPosePrev:g,bodyPoseRest:h,bodyInertiaPose:v,bodyVel:m,bodyExtWrench:b,bodyMassProps:w,bodyForceTorque:y,bodyReadback:B,jointMeta:S,jointControl:C,rigidShapes:z,shapeWorld:F,attachments:x,histRot:M,histData:k,gradBody:D,features:I,h0V:W,dirProp:P,objMeta:q,objStats:H,groupState:X,poolAtomic:A,graphRowPtr:Y,graphColIdx:Z,excludedRowPtr:T,excludedColIdx:K,candidatePairs:ne,rigidContacts:re,rigidContactMeta:E,rigidIndirectArgs:O,ringBufs:te,ringState:new Uint8Array(or),ringStepCount:new Float64Array(or),ringSimTime:new Float64Array(or),ringCopySlot:-1,latestStates:_,latestSeq:0,latestStepCount:t,latestSimTime:n,bgPredict:ie(de.pPredict,[this.uPredict,f,g,v,m,b,w]),bgJointAngles:ie(de.pJointAngles,[this.uJointAngles,f,h,S,C]),bgInertiaForce:ie(de.pInertiaForce,[this.uForces,f,v,w,y]),bgJointForces:ie(de.pJointForces,[this.uJoints,f,g,h,w,S,C,y]),bgSyncShapes:ie(de.pSyncShapes,[this.uSyncShapes,f,g,w,z,F]),bgStepStart:ie(de.pStepStart,[this.uStepStart,k,X]),bgTransportGrad:ie(de.pTransportGrad,[this.uPre,f,w,y,M,k,D,H]),bgAccumSq:ie(de.pAccumSq,[this.uPre,w,D,H]),bgBuildFeatures:ie(de.pBuildFeatures,[this.uPre,w,D,k,H,q,I]),bgPreSingleWg:ie(de.pPreSingleWg,[this.uPre,f,w,y,M,k,D,q,I]),bgNnEncode:ie(de.pNnEncode,[this.uNn,I,this.weightsBuf,W]),bgNnUpdate:ie(de.pNnUpdate,[this.uNn,W,Y,Z,w,this.weightsBuf,P,A]),bgNnScale:ie(de.pNnScale,[this.uNn,A,this.weightsBuf,X]),bgApplyCheck:ie(de.pApplyCheck,[this.uApply,M,w,D,P,f,X]),bgCommitHistory:ie(de.pCommitHistory,[this.uApply,w,D,P,X,k,H]),bgApplyCommitSingleWg:ie(de.pApplyCommitSingleWg,[this.uApply,M,w,D,P,f,X,k]),bgFinalize:ie(de.pFinalize,[this.uFinalize,f,g,w,m,B]),bgPlaneContacts:null,bgPlaneCollidersRef:null,bgBroadphase:null,bgNarrowphase:null,bgNarrowphaseFinalize:null,bgContactsEval:null,bgRigidContactCollidersRef:null,bgCoupling:null,bgCouplingGradRef:null,bgCouplingBodyRangesRef:null,bgAttachments:null,bgAttachmentsGradRef:null,bgDatTruncate:null,bgDatRef:null,bgDatBodyRangesRef:null,bgWakeShapes:null,bgWakeShapesCandRef:null,bgWakeShapesBodyRangesRef:null,bgWakeShapesStickyRef:null,bgWakeAttachments:null,bgWakeAttachmentsCandRef:null,bgWakeAttachmentsStickyRef:null},r&&(a&&a.length>0||i&&i.length>0)){let U=s.createCommandEncoder({label:"nedo-rigid-migrate"}),Q=!1;if(a)for(let ae=0;ae<a.length;ae++){let se=a[ae];if(se.oldIndex<0||se.oldIndex>=r.numBodies||se.newIndex<0||se.newIndex>=o)continue;let fe=r.latestStates.length>=(se.oldIndex+1)*16,ge=se.oldIndex*16,ve=se.newIndex*16;if(se.migratePos){if(U.copyBufferToBuffer(r.bodyPose,se.oldIndex*32,f,se.newIndex*32,16),U.copyBufferToBuffer(r.bodyPosePrev,se.oldIndex*32,g,se.newIndex*32,16),U.copyBufferToBuffer(r.bodyInertiaPose,se.oldIndex*32,v,se.newIndex*32,16),U.copyBufferToBuffer(r.bodyReadback,se.oldIndex*64,B,se.newIndex*64,16),fe)for(let ce=0;ce<4;ce++)_[ve+ce]=r.latestStates[ge+ce];Q=!0}if(se.migrateRot){if(U.copyBufferToBuffer(r.bodyPose,se.oldIndex*32+16,f,se.newIndex*32+16,16),U.copyBufferToBuffer(r.bodyPosePrev,se.oldIndex*32+16,g,se.newIndex*32+16,16),U.copyBufferToBuffer(r.bodyInertiaPose,se.oldIndex*32+16,v,se.newIndex*32+16,16),U.copyBufferToBuffer(r.bodyReadback,se.oldIndex*64+16,B,se.newIndex*64+16,16),fe)for(let ce=4;ce<8;ce++)_[ve+ce]=r.latestStates[ge+ce];Q=!0}if(se.migrateLinVel){if(U.copyBufferToBuffer(r.bodyVel,se.oldIndex*32,m,se.newIndex*32,12),U.copyBufferToBuffer(r.bodyReadback,se.oldIndex*64+32,B,se.newIndex*64+32,12),fe)for(let ce=8;ce<11;ce++)_[ve+ce]=r.latestStates[ge+ce];Q=!0}if(se.migrateAngVel){if(U.copyBufferToBuffer(r.bodyVel,se.oldIndex*32+12,m,se.newIndex*32+12,20),U.copyBufferToBuffer(r.bodyReadback,se.oldIndex*64+44,B,se.newIndex*64+44,20),fe)for(let ce=11;ce<16;ce++)_[ve+ce]=r.latestStates[ge+ce];Q=!0}else se.migrateHistory&&(U.copyBufferToBuffer(r.bodyVel,se.oldIndex*32+12,m,se.newIndex*32+12,4),U.copyBufferToBuffer(r.bodyReadback,se.oldIndex*64+44,B,se.newIndex*64+44,4),fe&&(_[ve+11]=r.latestStates[ge+11]),Q=!0);se.migrateHistory&&(U.copyBufferToBuffer(r.histRot,se.oldIndex*16,M,se.newIndex*16,16),U.copyBufferToBuffer(r.histData,se.oldIndex*144,k,se.newIndex*144,144),Q=!0)}if(i&&c>0&&r.numJoints>0)for(let ae=0;ae<i.length;ae++){let se=i[ae];se.oldIndex<0||se.oldIndex>=r.numJoints||se.newIndex<0||se.newIndex>=c||(U.copyBufferToBuffer(r.jointControl,se.oldIndex*16+8,C,se.newIndex*16+8,4),Q=!0)}Q&&s.queue.submit([U.finish()])}r&&this.destroyTopologyResource(r,!0)}resetJointAnglePrev(e,t){let n=this.topo;!n||e<0||e>=n.numJoints||(this.f32Tmp4[0]=t,this.device.queue.writeBuffer(n.jointControl,e*16+8,this.f32Tmp4,0,1))}writeJointTargets(e,t,n){!this.topo||e<0||e>=this.topo.numJoints||(this.f32Tmp4[0]=t,this.f32Tmp4[1]=n,this.device.queue.writeBuffer(this.topo.jointControl,e*16,this.f32Tmp4,0,2))}encodeUploadExtWrenches(e,t,n){this.topo&&n.byteLength!==0&&t(e,this.topo.bodyExtWrench,0,n,n.byteLength)}writeBodyPose(e,t,n,a=!1){let i=this.topo;if(!i||e<0||e>=i.numBodies)return;let r=e*16;n===null?(this.f32Tmp4[0]=t[0],this.f32Tmp4[1]=t[1],this.f32Tmp4[2]=t[2],this.f32Tmp4[3]=0,this.device.queue.writeBuffer(i.bodyPose,e*32,this.f32Tmp4),a&&this.device.queue.writeBuffer(i.bodyPosePrev,e*32,this.f32Tmp4),this.device.queue.writeBuffer(i.bodyReadback,e*64,this.f32Tmp4),i.latestStates[r+0]=t[0],i.latestStates[r+1]=t[1],i.latestStates[r+2]=t[2]):(this.f32Tmp8[0]=t[0],this.f32Tmp8[1]=t[1],this.f32Tmp8[2]=t[2],this.f32Tmp8[3]=0,this.f32Tmp8[4]=n[0],this.f32Tmp8[5]=n[1],this.f32Tmp8[6]=n[2],this.f32Tmp8[7]=n[3],this.device.queue.writeBuffer(i.bodyPose,e*32,this.f32Tmp8),a&&this.device.queue.writeBuffer(i.bodyPosePrev,e*32,this.f32Tmp8),this.device.queue.writeBuffer(i.bodyReadback,e*64,this.f32Tmp8),i.latestStates[r+0]=t[0],i.latestStates[r+1]=t[1],i.latestStates[r+2]=t[2],i.latestStates[r+4]=n[0],i.latestStates[r+5]=n[1],i.latestStates[r+6]=n[2],i.latestStates[r+7]=n[3])}writeBodyVelocity(e,t,n,a,i){let r=this.topo;if(!r||e<0||e>=r.numBodies)return;let s=e*16;n!==null&&a!==void 0&&i!==void 0?(this.f32Tmp8[0]=t[0],this.f32Tmp8[1]=t[1],this.f32Tmp8[2]=t[2],this.f32Tmp8[3]=a,this.f32Tmp8[4]=n[0],this.f32Tmp8[5]=n[1],this.f32Tmp8[6]=n[2],this.f32Tmp8[7]=i,this.device.queue.writeBuffer(r.bodyVel,e*32,this.f32Tmp8),this.device.queue.writeBuffer(r.bodyReadback,e*64+32,this.f32Tmp8),r.latestStates[s+8]=t[0],r.latestStates[s+9]=t[1],r.latestStates[s+10]=t[2],r.latestStates[s+11]=a,r.latestStates[s+12]=n[0],r.latestStates[s+13]=n[1],r.latestStates[s+14]=n[2]):(this.f32Tmp4[0]=t[0],this.f32Tmp4[1]=t[1],this.f32Tmp4[2]=t[2],this.device.queue.writeBuffer(r.bodyVel,e*32,this.f32Tmp4,0,3),this.device.queue.writeBuffer(r.bodyReadback,e*64+32,this.f32Tmp4,0,3),r.latestStates[s+8]=t[0],r.latestStates[s+9]=t[1],r.latestStates[s+10]=t[2],n!==null&&(this.f32Tmp4[0]=n[0],this.f32Tmp4[1]=n[1],this.f32Tmp4[2]=n[2],this.device.queue.writeBuffer(r.bodyVel,e*32+16,this.f32Tmp4,0,3),this.device.queue.writeBuffer(r.bodyReadback,e*64+48,this.f32Tmp4,0,3),r.latestStates[s+12]=n[0],r.latestStates[s+13]=n[1],r.latestStates[s+14]=n[2]))}resetBody(e,t,n,a,i,r,s){let o=this.topo;if(!o||e<0||e>=o.numBodies)return;this.writeBodyPose(e,t,n,!0),this.writeBodyVelocity(e,a,i,r,s);let u=o.latestStates.subarray(e*16,e*16+16);this.device.queue.writeBuffer(o.bodyReadback,e*64,u),this.f32Tmp8.fill(0),this.device.queue.writeBuffer(o.bodyExtWrench,e*32,this.f32Tmp8),this.device.queue.writeBuffer(o.histData,e*36*4,this.f32Zero36),this.f32Tmp4[0]=n[0],this.f32Tmp4[1]=n[1],this.f32Tmp4[2]=n[2],this.f32Tmp4[3]=n[3],this.device.queue.writeBuffer(o.histRot,e*16,this.f32Tmp4)}encodeStepUniforms(e,t,n,a,i,r){let s=this.topo;if(!s)return;let o=s.rigidContactEnabled&&s.numShapes>0&&(s.numShapes>=2||i>0);s.hadRigidPairSources&&!o&&e.clearBuffer(s.rigidContactMeta,0,8),s.hadRigidPairSources=o;let u=n.gravity[0],l=n.gravity[1],c=n.gravity[2];if(!this.uniformsDirty&&this.lastDt===n.dt&&this.lastGx===u&&this.lastGy===l&&this.lastGz===c&&this.lastInitMode===n.initMode&&this.lastFricEps===n.frictionEps&&this.lastBodyCR===n.bodyContactRadius&&this.lastBodyCS===n.bodyContactStiffness&&this.lastDatGamma===n.datGamma&&this.lastSleepSpeedThresh===n.sleepSpeedThreshold&&this.lastNumColliders===a&&this.lastNumVerts===r&&this.lastPairCap===s.pairCap&&this.lastContactCap===s.contactCap)return;this.uniformsDirty=!1,this.lastDt=n.dt,this.lastGx=u,this.lastGy=l,this.lastGz=c,this.lastInitMode=n.initMode,this.lastFricEps=n.frictionEps,this.lastBodyCR=n.bodyContactRadius,this.lastBodyCS=n.bodyContactStiffness,this.lastDatGamma=n.datGamma,this.lastSleepSpeedThresh=n.sleepSpeedThreshold,this.lastNumColliders=a,this.lastNumVerts=r,this.lastPairCap=s.pairCap,this.lastContactCap=s.contactCap;let d=1/n.dt,p=d*d;this.f32Tmp8[0]=n.dt,this.f32Tmp8[1]=u,this.f32Tmp8[2]=l,this.f32Tmp8[3]=c,this.u32Tmp8[4]=s.numBodies,this.u32Tmp8[5]=s.numJoints,this.u32Tmp8[6]=n.initMode,this.u32Tmp8[7]=0,t(e,this.uPredict,0,this.f32Tmp8,32),this.f32Tmp8[0]=n.dt,this.f32Tmp8[1]=d,this.f32Tmp8[2]=p,this.f32Tmp8[3]=n.frictionEps*n.dt,this.u32Tmp8[4]=s.numBodies,this.u32Tmp8[5]=s.numShapes,this.u32Tmp8[6]=a,this.u32Tmp8[7]=0,t(e,this.uForces,0,this.f32Tmp8,32),this.f32Tmp4[0]=n.dt,this.f32Tmp4[1]=d,this.u32Tmp4[2]=s.numJoints,this.u32Tmp4[3]=0,t(e,this.uJoints,0,this.f32Tmp4,16),this.f32Tmp4[0]=d,this.f32Tmp4[1]=n.frictionEps*n.dt,this.u32Tmp4[2]=s.numShapes,this.u32Tmp4[3]=a,t(e,this.uPlaneContacts,0,this.f32Tmp4,16),this.u32Tmp8[0]=s.numShapes,this.u32Tmp8[1]=a,this.u32Tmp8[2]=s.pairCap,this.u32Tmp8[3]=s.contactCap,this.f32Tmp8[4]=s.contactDetectionMargin,this.f32Tmp8[5]=0,this.f32Tmp8[6]=0,this.f32Tmp8[7]=0,t(e,this.uBroadphase,0,this.f32Tmp8,32),this.u32Tmp4[0]=s.pairCap,this.u32Tmp4[1]=s.contactCap,this.f32Tmp4[2]=s.contactDetectionMargin,this.u32Tmp4[3]=0,t(e,this.uNarrowphase,0,this.f32Tmp4,16),this.f32Tmp4[0]=d,this.f32Tmp4[1]=n.frictionEps*n.dt,this.u32Tmp4[2]=s.contactCap,this.u32Tmp4[3]=0,t(e,this.uContactsEval,0,this.f32Tmp4,16),this.f32Tmp8[0]=n.bodyContactRadius,this.f32Tmp8[1]=n.bodyContactStiffness,this.f32Tmp8[2]=n.frictionEps*n.dt,this.u32Tmp8[3]=r,this.u32Tmp8[4]=s.numShapes,this.u32Tmp8[5]=0,this.u32Tmp8[6]=0,this.u32Tmp8[7]=0,t(e,this.uCoupling,0,this.f32Tmp8,32),this.f32Tmp4[0]=d,this.u32Tmp4[1]=s.numAttachments,this.u32Tmp4[2]=0,this.u32Tmp4[3]=0,t(e,this.uAttachments,0,this.f32Tmp4,16),this.u32Tmp4[0]=r,this.u32Tmp4[1]=s.numShapes,this.f32Tmp4[2]=n.datGamma,this.u32Tmp4[3]=0,t(e,this.uDatTruncate,0,this.f32Tmp4,16);let f=n.sleepSpeedThreshold*n.dt;this.u32Tmp8[0]=r,this.u32Tmp8[1]=s.numShapes,this.u32Tmp8[2]=s.numAttachments,this.u32Tmp8[3]=0,this.f32Tmp8[4]=n.bodyContactRadius,this.f32Tmp8[5]=Math.max(1e-10,f*f),this.f32Tmp8[6]=0,this.f32Tmp8[7]=0,t(e,this.uWake,0,this.f32Tmp8,32),this.f32Tmp8[0]=d,this.f32Tmp8[1]=u,this.f32Tmp8[2]=l,this.f32Tmp8[3]=c,this.u32Tmp8[4]=s.numBodies,this.u32Tmp8[5]=0,this.u32Tmp8[6]=0,this.u32Tmp8[7]=0,t(e,this.uFinalize,0,this.f32Tmp8,32)}encodePredictInPass(e){let t=this.topo;t&&t.numBodies!==0&&(t.numJoints>0&&(e.setPipeline(this.pipes.pJointAngles),e.setBindGroup(0,t.bgJointAngles),e.dispatchWorkgroups(Math.ceil(t.numJoints/64))),e.setPipeline(this.pipes.pPredict),e.setBindGroup(0,t.bgPredict),e.dispatchWorkgroups(Math.ceil(t.numBodies/64)),t.numShapes>0&&(e.setPipeline(this.pipes.pSyncShapes),e.setBindGroup(0,t.bgSyncShapes),e.dispatchWorkgroups(Math.ceil(t.numShapes/64))))}ensureRigidContactBindGroups(e,t){let n=t??this.dummyColliderBuf;e.bgRigidContactCollidersRef===n&&e.bgBroadphase&&e.bgNarrowphase&&e.bgNarrowphaseFinalize&&e.bgContactsEval||(e.bgRigidContactCollidersRef=n,e.bgBroadphase=this.device.createBindGroup({layout:this.pipes.bglBroadphase,entries:[{binding:0,resource:{buffer:this.uBroadphase}},{binding:1,resource:{buffer:e.shapeWorld}},{binding:2,resource:{buffer:n}},{binding:3,resource:{buffer:e.excludedRowPtr}},{binding:4,resource:{buffer:e.excludedColIdx}},{binding:5,resource:{buffer:e.candidatePairs}},{binding:6,resource:{buffer:e.rigidContactMeta}},{binding:7,resource:{buffer:e.rigidIndirectArgs}}]}),e.bgNarrowphase=this.device.createBindGroup({layout:this.pipes.pNarrowphase.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uNarrowphase}},{binding:1,resource:{buffer:e.shapeWorld}},{binding:2,resource:{buffer:e.bodyPose}},{binding:3,resource:{buffer:n}},{binding:4,resource:{buffer:e.candidatePairs}},{binding:5,resource:{buffer:e.rigidContacts}},{binding:6,resource:{buffer:e.rigidContactMeta}}]}),e.bgNarrowphaseFinalize=this.device.createBindGroup({layout:this.pipes.pNarrowphaseFinalize.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uNarrowphase}},{binding:6,resource:{buffer:e.rigidContactMeta}},{binding:7,resource:{buffer:e.rigidIndirectArgs}}]}),e.bgContactsEval=this.device.createBindGroup({layout:this.pipes.pContactsEval.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uContactsEval}},{binding:1,resource:{buffer:e.rigidContacts}},{binding:2,resource:{buffer:e.rigidContactMeta}},{binding:3,resource:{buffer:e.bodyPose}},{binding:4,resource:{buffer:e.bodyPosePrev}},{binding:5,resource:{buffer:e.bodyMassProps}},{binding:6,resource:{buffer:n}},{binding:7,resource:{buffer:e.bodyForceTorque}}]}))}encodeDetectContactsInPass(e,t,n,a){let i=this.topo;if(i&&i.rigidContactEnabled&&i.numShapes!==0&&!(i.numShapes<2&&a===0)){if(this.ensureRigidContactBindGroups(i,t),e.setPipeline(this.pipes.pBroadphaseClear),e.setBindGroup(0,i.bgBroadphase),e.dispatchWorkgroups(1),i.numShapes>=2){let r=Math.ceil(i.numShapes/8);e.setPipeline(this.pipes.pBroadphaseShapes),e.setBindGroup(0,i.bgBroadphase),e.dispatchWorkgroups(r,r,1)}a>0&&n>0&&t&&(e.setPipeline(this.pipes.pBroadphaseColliders),e.setBindGroup(0,i.bgBroadphase),e.dispatchWorkgroups(Math.ceil(n*i.numShapes/64))),e.setPipeline(this.pipes.pBroadphaseFinalize),e.setBindGroup(0,i.bgBroadphase),e.dispatchWorkgroups(1),e.setPipeline(this.pipes.pNarrowphase),e.setBindGroup(0,i.bgNarrowphase),e.dispatchWorkgroupsIndirect(i.rigidIndirectArgs,0),e.setPipeline(this.pipes.pNarrowphaseFinalize),e.setBindGroup(0,i.bgNarrowphaseFinalize),e.dispatchWorkgroups(1)}}encodeBaseForcesInPass(e,t,n,a,i=!1){let r=this.topo;r&&r.numBodies!==0&&(r.numShapes>0&&n>0&&t&&r.bgPlaneCollidersRef!==t&&(r.bgPlaneCollidersRef=t,r.bgPlaneContacts=this.device.createBindGroup({layout:this.pipes.pPlaneContacts.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uPlaneContacts}},{binding:1,resource:{buffer:r.shapeWorld}},{binding:2,resource:{buffer:t}},{binding:3,resource:{buffer:r.bodyForceTorque}}]})),e.setPipeline(this.pipes.pInertiaForce),e.setBindGroup(0,r.bgInertiaForce),e.dispatchWorkgroups(Math.ceil(r.numBodies/64)),r.numShapes>0&&!i&&(e.setPipeline(this.pipes.pSyncShapes),e.setBindGroup(0,r.bgSyncShapes),e.dispatchWorkgroups(Math.ceil(r.numShapes/64))),r.numJoints>0&&(e.setPipeline(this.pipes.pJointForces),e.setBindGroup(0,r.bgJointForces),e.dispatchWorkgroups(Math.ceil(r.numJoints/64))),r.numShapes>0&&n>0&&r.bgPlaneContacts&&(e.setPipeline(this.pipes.pPlaneContacts),e.setBindGroup(0,r.bgPlaneContacts),e.dispatchWorkgroups(Math.ceil(r.numShapes/64))),r.rigidContactEnabled&&r.numShapes>0&&(r.numShapes>=2||a>0)&&(this.ensureRigidContactBindGroups(r,t),e.setPipeline(this.pipes.pContactsEval),e.setBindGroup(0,r.bgContactsEval),e.dispatchWorkgroupsIndirect(r.rigidIndirectArgs,16)))}encodeSyncShapesInPass(e){let t=this.topo;t&&t.numShapes!==0&&(e.setPipeline(this.pipes.pSyncShapes),e.setBindGroup(0,t.bgSyncShapes),e.dispatchWorkgroups(Math.ceil(t.numShapes/64)))}encodeDeformableCouplingInPass(e,t,n,a,i,r,s){let o=this.topo;!o||s===0||o.numShapes===0&&o.numAttachments===0||(o.numShapes>0&&(o.bgCouplingGradRef!==i||o.bgCouplingBodyRangesRef!==r)&&(o.bgCouplingGradRef=i,o.bgCouplingBodyRangesRef=r,o.bgCoupling=this.device.createBindGroup({layout:this.pipes.pDeformableCoupling.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uCoupling}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:n}},{binding:3,resource:{buffer:a}},{binding:4,resource:{buffer:o.shapeWorld}},{binding:5,resource:{buffer:i}},{binding:6,resource:{buffer:o.bodyForceTorque}},{binding:7,resource:{buffer:r}}]})),o.numAttachments>0&&o.bgAttachmentsGradRef!==i&&(o.bgAttachmentsGradRef=i,o.bgAttachments=this.device.createBindGroup({layout:this.pipes.pAttachments.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uAttachments}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:n}},{binding:3,resource:{buffer:o.bodyPose}},{binding:4,resource:{buffer:o.bodyPosePrev}},{binding:5,resource:{buffer:o.bodyMassProps}},{binding:6,resource:{buffer:o.attachments}},{binding:7,resource:{buffer:i}},{binding:8,resource:{buffer:o.bodyForceTorque}}]})),o.numShapes>0&&o.bgCoupling&&(e.setPipeline(this.pipes.pDeformableCoupling),e.setBindGroup(0,o.bgCoupling),e.dispatchWorkgroups(Math.ceil(s/64))),o.numAttachments>0&&o.bgAttachments&&(e.setPipeline(this.pipes.pAttachments),e.setBindGroup(0,o.bgAttachments),e.dispatchWorkgroups(Math.ceil(o.numAttachments/64))))}encodeDatTruncateInPass(e,t,n,a,i,r,s=null,o=0){let u=this.topo;u&&u.numShapes!==0&&r!==0&&((u.bgDatRef!==a||u.bgDatBodyRangesRef!==i)&&(u.bgDatRef=a,u.bgDatBodyRangesRef=i,u.bgDatTruncate=this.device.createBindGroup({layout:this.pipes.pDatTruncate.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uDatTruncate}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:n}},{binding:3,resource:{buffer:u.shapeWorld}},{binding:4,resource:{buffer:a}},{binding:5,resource:{buffer:i}}]})),e.setPipeline(this.pipes.pDatTruncate),e.setBindGroup(0,u.bgDatTruncate),s?e.dispatchWorkgroupsIndirect(s,o):e.dispatchWorkgroups(Math.ceil(r/64)))}encodeOptimizerIterationInPass(e,t){let n=this.topo;if(!n||n.numBodies===0)return;let a=Math.ceil(n.numBodies/64),i=Math.ceil(Math.max(n.numBodies,n.numGroups)/64);t&&(e.setPipeline(this.pipes.pStepStart),e.setBindGroup(0,n.bgStepStart),e.dispatchWorkgroups(i));let r=n.numBodies<=64&&n.numObjects<=64&&n.numGroups<=64;r?(e.setPipeline(this.pipes.pPreSingleWg),e.setBindGroup(0,n.bgPreSingleWg),e.dispatchWorkgroups(1)):(e.setPipeline(this.pipes.pTransportGrad),e.setBindGroup(0,n.bgTransportGrad),e.dispatchWorkgroups(a),e.setPipeline(this.pipes.pAccumSq),e.setBindGroup(0,n.bgAccumSq),e.dispatchWorkgroups(a),e.setPipeline(this.pipes.pBuildFeatures),e.setBindGroup(0,n.bgBuildFeatures),e.dispatchWorkgroups(a)),e.setPipeline(this.pipes.pNnEncode),e.setBindGroup(0,n.bgNnEncode),e.dispatchWorkgroups(n.numBodies),e.setPipeline(this.pipes.pNnUpdate),e.setBindGroup(0,n.bgNnUpdate),e.dispatchWorkgroups(n.numBodies),e.setPipeline(this.pipes.pNnScale),e.setBindGroup(0,n.bgNnScale),e.dispatchWorkgroups(n.numGroups),r?(e.setPipeline(this.pipes.pApplyCommitSingleWg),e.setBindGroup(0,n.bgApplyCommitSingleWg),e.dispatchWorkgroups(1)):(e.setPipeline(this.pipes.pApplyCheck),e.setBindGroup(0,n.bgApplyCheck),e.dispatchWorkgroups(a),e.setPipeline(this.pipes.pCommitHistory),e.setBindGroup(0,n.bgCommitHistory),e.dispatchWorkgroups(i))}encodeWakeDeformablesInPass(e,t,n,a,i,r){let s=this.topo;!s||r===0||s.numShapes===0&&s.numAttachments===0||(s.numShapes>0&&(this.encodeSyncShapesInPass(e),(s.bgWakeShapesCandRef!==t||s.bgWakeShapesBodyRangesRef!==a||s.bgWakeShapesStickyRef!==i)&&(s.bgWakeShapesCandRef=t,s.bgWakeShapesBodyRangesRef=a,s.bgWakeShapesStickyRef=i,s.bgWakeShapes=this.device.createBindGroup({layout:this.pipes.pWakeShapes.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uWake}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:n}},{binding:3,resource:{buffer:s.shapeWorld}},{binding:4,resource:{buffer:a}},{binding:5,resource:{buffer:i}}]})),e.setPipeline(this.pipes.pWakeShapes),e.setBindGroup(0,s.bgWakeShapes),e.dispatchWorkgroups(Math.ceil(r/64))),s.numAttachments>0&&((s.bgWakeAttachmentsCandRef!==t||s.bgWakeAttachmentsStickyRef!==i)&&(s.bgWakeAttachmentsCandRef=t,s.bgWakeAttachmentsStickyRef=i,s.bgWakeAttachments=this.device.createBindGroup({layout:this.pipes.pWakeAttachments.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uWake}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:s.bodyPose}},{binding:3,resource:{buffer:s.bodyPosePrev}},{binding:4,resource:{buffer:s.attachments}},{binding:5,resource:{buffer:i}}]})),e.setPipeline(this.pipes.pWakeAttachments),e.setBindGroup(0,s.bgWakeAttachments),e.dispatchWorkgroups(Math.ceil(s.numAttachments/64))))}encodeFinalizeInPass(e){let t=this.topo;t&&t.numBodies!==0&&(e.setPipeline(this.pipes.pFinalize),e.setBindGroup(0,t.bgFinalize),e.dispatchWorkgroups(Math.ceil(t.numBodies/64)))}encodeRingReadbackCopy(e,t=0,n=0){let a=this.topo;if(a&&a.numBodies!==0)if(a.ringCopySlot>=0){let i=a.ringCopySlot;e.copyBufferToBuffer(a.bodyReadback,0,a.ringBufs[i],0,a.numBodies*64),a.ringStepCount[i]=t,a.ringSimTime[i]=n}else{for(let i=0;i<or;i++)if(a.ringState[i]===2)return;for(let i=0;i<or;i++)if(a.ringState[i]===0){e.copyBufferToBuffer(a.bodyReadback,0,a.ringBufs[i],0,a.numBodies*64),a.ringStepCount[i]=t,a.ringSimTime[i]=n,a.ringState[i]=1,a.ringCopySlot=i;return}}}scheduleRingMap(){let e=this.topo;if(!e||e.ringCopySlot<0)return;let t=e.ringCopySlot;e.ringCopySlot=-1,e.ringState[t]=2;let n=e.ringBufs[t],a=e,i=e.ringStepCount[t],r=e.ringSimTime[t];n.mapAsync(GPUMapMode.READ).then(()=>{if(this.disposed||this.topo!==a){try{n.unmap()}catch{}return}let s=new Float32Array(n.getMappedRange(),0,a.numBodies*16);a.latestStates.set(s),a.latestStepCount=i,a.latestSimTime=r,a.latestSeq+=1,n.unmap(),a.ringState[t]=0}).catch(()=>{this.topo===a&&(a.ringState[t]=0)})}async readBodyStatesNow(e,t){let n=this.topo;if(!n||n.numBodies===0)return new Float32Array;let a=Cn(n.numBodies*64),i=this.device.createBuffer({label:"rigid-read-now",size:a,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),r=this.device.createCommandEncoder({label:"rigid-read-now-enc"});r.copyBufferToBuffer(n.bodyReadback,0,i,0,n.numBodies*64),this.device.queue.submit([r.finish()]),await i.mapAsync(GPUMapMode.READ);let s=new Float32Array(n.numBodies*16);return s.set(new Float32Array(i.getMappedRange(),0,n.numBodies*16)),i.unmap(),i.destroy(),n.latestStates.set(s),e!==void 0&&(n.latestStepCount=e),t!==void 0&&(n.latestSimTime=t),n.latestSeq+=1,s}getMaxRigidContactCapacity(){let e=this.device.limits.maxStorageBufferBindingSize??134217728;return Math.max(1024,Math.floor(e/96))}clearOverflowCounters(){let e=this.topo;e&&this.device.queue.writeBuffer(e.rigidContactMeta,8,this.u32Zero2)}growContactBuffers(e,t){let n=this.topo;if(!n)return{pairCapacity:0,contactCapacity:0};let a=this.getMaxRigidContactCapacity(),i=Math.max(1024,Math.floor((this.device.limits.maxStorageBufferBindingSize??134217728)/8)),r=Math.max(n.pairCap,Math.min(i,Math.floor(e))),s=Math.max(n.contactCap,Math.min(a,Math.floor(t)));return r>n.pairCap&&(this.retireBuffer(n.candidatePairs),n.candidatePairs=Rt(this.device,"rigid-candidatePairs",r*8),n.pairCap=r,n.bgRigidContactCollidersRef=null,this.uniformsDirty=!0),s>n.contactCap&&(this.retireBuffer(n.rigidContacts),n.rigidContacts=Rt(this.device,"rigid-contacts",s*96),n.contactCap=s,n.bgRigidContactCollidersRef=null,this.uniformsDirty=!0),{pairCapacity:n.pairCap,contactCapacity:n.contactCap}}async readContactDiagnostics(){let e=this.topo;if(!e||!e.rigidContactEnabled||e.numShapes===0)return{activeContacts:0,pairOverflow:0,contactOverflow:0,pairCapacity:e?.pairCap??0,contactCapacity:e?.contactCap??0};let t=this.device.createBuffer({label:"rigid-contact-diag-read",size:16,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),n=this.device.createCommandEncoder({label:"rigid-contact-diag-enc"});n.copyBufferToBuffer(e.rigidContactMeta,0,t,0,16),this.device.queue.submit([n.finish()]),await t.mapAsync(GPUMapMode.READ);let a=new Uint32Array(t.getMappedRange(),0,4),i=Math.min(a[1],e.contactCap),r=a[2],s=a[3];return t.unmap(),t.destroy(),{activeContacts:i,pairOverflow:r,contactOverflow:s,pairCapacity:e.pairCap,contactCapacity:e.contactCap}}encodeOverflowCopyIfIdle(e){let t=this.topo;return this.disposed||!t||!t.rigidContactEnabled||t.numShapes===0||this.overflowPollInFlight?null:(this.overflowPollInFlight=!0,e.copyBufferToBuffer(t.rigidContactMeta,0,this.overflowStagingBuf,0,16),t)}finishOverflowPollAsync(e,t){this.overflowStagingBuf.mapAsync(GPUMapMode.READ).then(()=>{if(this.disposed){try{this.overflowStagingBuf.unmap()}catch{}this.overflowPollInFlight=!1;return}let n=new Uint32Array(this.overflowStagingBuf.getMappedRange(),0,4),a=n[2],i=n[3];this.overflowStagingBuf.unmap(),this.overflowPollInFlight=!1,this.topo===e&&(a>0||i>0)&&t(a,i,e.pairCap,e.contactCap)}).catch(()=>{this.overflowPollInFlight=!1})}pollOverflowAsync(e){let t=this.device.createCommandEncoder({label:"rigid-overflow-poll"}),n=this.encodeOverflowCopyIfIdle(t);n&&(this.device.queue.submit([t.finish()]),this.finishOverflowPollAsync(n,e))}destroyTopology(e=!1){let t=this.topo;t&&(this.topo=null,this.destroyTopologyResource(t,e))}destroyTopologyResource(e,t){for(let n of[e.bodyPose,e.bodyPosePrev,e.bodyPoseRest,e.bodyInertiaPose,e.bodyVel,e.bodyExtWrench,e.bodyMassProps,e.bodyForceTorque,e.bodyReadback,e.jointMeta,e.jointControl,e.rigidShapes,e.shapeWorld,e.attachments,e.histRot,e.histData,e.gradBody,e.features,e.h0V,e.dirProp,e.objMeta,e.objStats,e.groupState,e.poolAtomic,e.graphRowPtr,e.graphColIdx,e.excludedRowPtr,e.excludedColIdx,e.candidatePairs,e.rigidContacts,e.rigidContactMeta,e.rigidIndirectArgs,...e.ringBufs])t?this.retireBuffer(n):n.destroy()}dispose(){if(!this.disposed){this.disposed=!0,this.destroyTopology(!1);for(let e of this.retiredBuffers)e.destroy();this.retiredBuffers=[];for(let e of[this.weightsBuf,this.uPredict,this.uJointAngles,this.uForces,this.uJoints,this.uSyncShapes,this.uPlaneContacts,this.uBroadphase,this.uNarrowphase,this.uContactsEval,this.uCoupling,this.uAttachments,this.uDatTruncate,this.uWake,this.uStepStart,this.uPre,this.uNn,this.uApply,this.uFinalize,this.dummyColliderBuf,this.overflowStagingBuf])e.destroy()}}},Ra=32,Pl=2048,_l=32768,za=65535,Qr=28,zi=64,Fi=32,Fa=32,Sl=524288,Bl=4194304,Cl=new Uint32Array(2),Al=class _s{device;precision;initialScale;core;_clothPipelines=null;_tetPipelines=null;_selfContactPipelines=null;_triMeshPipelines=null;_analyticSurfacePipelines=null;_skinningPipelines=null;_telemetryPipelines=null;weightsBuf;weightsFp32Buf;res=null;hasInitialSnapshot=!1;hasValidBodyAabbs=!1;topologyEpoch=0;triMeshes=[];rigid=null;standaloneColliders=null;standaloneCollidersCap=0;uploadArena;uploadArenaSize=Sl;uploadArenaOffset=0;lastUploadEncoder=null;stepUniformsSynced=!1;lastStepUniformKey=new Float64Array(26);retiredBuffers=[];encodeRetiredCurr=[];encodeRetiredPrev=[];lastEncodeRetiredEncoder=null;overflowStagingBuf;overflowPollInFlight=!1;readbackStagingBuf=null;readbackStagingSize=0;readbackStagingBusy=!1;diagStagingBuf=null;diagStagingSize=0;diagStagingBusy=!1;telemetryStagingBuf=null;telemetryStagingSize=0;telemetryStagingBusy=!1;sleepPollBuf=null;sleepPollSize=0;sleepPollInFlight=!1;sleepSpeedsScratch=new Float32Array;sleepWokeScratch=new Uint8Array;bodyAabbsStagingBuf=null;bodyAabbsStagingSize=0;bodyAabbsPollInFlight=!1;bodyAabbsOutScratch=new Float32Array;bodyAabbsValidScratch=new Uint8Array;bodyAabbsMetaScratch={numBodies:0,bodyIds:[],topologyEpoch:0};disposed=!1;_u32Scratch=new Uint32Array(24);_f32Scratch=new Float32Array(this._u32Scratch.buffer);_tmUniformScratch=new ArrayBuffer(96);_tmUniformF32=new Float32Array(this._tmUniformScratch);_tmUniformU32=new Uint32Array(this._tmUniformScratch);_rigidStepUniforms={dt:1/300,gravity:[0,-9.81,0],initMode:0,frictionEps:.01,bodyContactRadius:.002,bodyContactStiffness:1e3,datGamma:.85,sleepSpeedThreshold:.01};constructor(t,n,a,i){this.device=t,this.precision=a,this.initialScale=n.initialScale,this.core=i,this.uploadArena=t.createBuffer({label:"nedo-upload-arena",size:this.uploadArenaSize,usage:GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),this.overflowStagingBuf=t.createBuffer({label:"nedo-overflow-monitor",size:24,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});let r=Aa(n.fp32);if(this.weightsFp32Buf=At(t,"nedo-weights-fp32",r),a==="f16"){let s=_i(n.fp32);this.weightsBuf=At(t,"nedo-weights-f16",s)}else this.weightsBuf=this.weightsFp32Buf}static async create(t,n,a,i){let r=i==="all"?["cloth","tet","selfContact","trimesh","skinning","telemetry","analyticSurface","rigid"]:i??[],[s]=await Promise.all([al(t,a),r.length>0?Ri(t,r,a):Promise.resolve()]);return new _s(t,n,a,s)}async warmPipelines(t){let n=!t||t==="all"?["cloth","tet","selfContact","trimesh","skinning","telemetry","analyticSurface","rigid"]:t;await Ri(this.device,n,this.precision)}getClothP(){return this._clothPipelines||=ol(this.device),this._clothPipelines}getTetP(){return this._tetPipelines||=ul(this.device),this._tetPipelines}getSelfP(){return this._selfContactPipelines||=dl(this.device),this._selfContactPipelines}getTriMeshP(){return this._triMeshPipelines||=fl(this.device),this._triMeshPipelines}getSkinP(){return this._skinningPipelines||=hl(this.device),this._skinningPipelines}getTelemetryP(){return this._telemetryPipelines||=ml(this.device),this._telemetryPipelines}getMaxPairCapacity(){let t=Math.floor(this.device.limits.maxStorageBufferBindingSize/8);return Math.max(1,Math.min(Bl,t))}retireBuffer(t){if(this.retiredBuffers.push(t),this.retiredBuffers.length>=8){let n=this.retiredBuffers;this.retiredBuffers=[],this.device.queue.onSubmittedWorkDone().then(()=>{for(let a of n)a.destroy()})}}retireEncodeBuffer(t,n){n&&n!==this.lastEncodeRetiredEncoder&&this.advanceEncodeRetirementGeneration(n),this.encodeRetiredCurr.push(t)}advanceEncodeRetirementGeneration(t){if(t!==this.lastEncodeRetiredEncoder){if(this.encodeRetiredPrev.length>0){let n=this.encodeRetiredPrev;this.encodeRetiredPrev=[],this.device.queue.onSubmittedWorkDone().then(()=>{for(let a of n)a.destroy()})}this.encodeRetiredCurr.length>0&&(this.encodeRetiredPrev=this.encodeRetiredCurr,this.encodeRetiredCurr=[]),this.lastEncodeRetiredEncoder=t}}stageCopy(t,n,a,i,r=i.byteLength){if(r<=0)return;let s=r+15&-16;if(t!==this.lastUploadEncoder&&(this.lastUploadEncoder=t,this.advanceEncodeRetirementGeneration(t),(this.uploadArenaOffset>=this.uploadArenaSize>>>1||this.uploadArenaOffset+s>this.uploadArenaSize)&&(this.uploadArenaOffset=0)),this.uploadArenaOffset+s>this.uploadArenaSize){let u=this.uploadArenaSize*2;for(;u<s*2;)u*=2;this.retireEncodeBuffer(this.uploadArena,t),this.uploadArenaSize=u,this.uploadArena=this.device.createBuffer({label:"nedo-upload-arena",size:this.uploadArenaSize,usage:GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),this.uploadArenaOffset=0}let o=this.uploadArenaOffset;this.uploadArenaOffset+=s,this.device.queue.writeBuffer(this.uploadArena,o,i.buffer,i.byteOffset,r),t.copyBufferToBuffer(this.uploadArena,o,n,a,r)}get hasTopology(){return this.res!==null}get packedPosBuffer(){return this.res?.packedPos??null}get packedNormBuffer(){return this.res?.packedNormU32??null}get posMassBuffer(){return this.res?.posMass??null}get tetsBuffer(){return this.res?.tets??null}get velCurrBuffer(){return this.res?.velCurr??null}get tetDataBuffer(){return this.res?.tetData??null}get skinPipeline(){return this.getSkinP().pSkinVisual}get skinNormalsBindGroupLayout(){return this.getSkinP().bglSkinNormals}get skinNormalPipelines(){let t=this.getSkinP();return{zero:t.pSkinNormZero,accum:t.pSkinNormAccum,normalize:t.pSkinNormNormalize}}getPositionBufferSlice(t,n){if(!this.res)throw Error("World topology not initialized yet.");return{buffer:this.res.packedPos,byteOffset:t*12,byteLength:n*12,stride:12,vertexCount:n}}getNormalBufferSlice(t,n){if(!this.res)throw Error("World topology not initialized yet.");return{buffer:this.res.packedNormU32,byteOffset:t*12,byteLength:n*12,stride:12,vertexCount:n}}rebuildTopology(t,n=65536,a=131072,i,r){this.stepUniformsSynced=!1,this.hasValidBodyAabbs=!1,this.topologyEpoch=this.topologyEpoch+1>>>0;let s=this.res,o=this.getMaxPairCapacity();n=Math.max(1,Math.min(n,o)),a=Math.max(1,Math.min(a,o));let u=this.device,l=[],c=He=>(l.push(He),He),d=(He,gt)=>c(u.createBuffer({label:He,size:Cn(gt),usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})),p=(He,gt,St=0)=>c(Rt(u,He,gt,St)),f=(He,gt,St=0)=>c(At(u,He,gt,St)),g=Math.max(1,t.numVerts),h=Math.max(1,t.numGroups),v=f("posMass",t.posMass),m=f("velCurr",t.velCurr),b=f("velPrev",t.velPrev),w=p("inertial",g*16),y=f("candPin",t.candPin),_=f("pinTargets",t.pinTargets),B=f("extForce",t.extForce),S=f("vertProps",t.vertProps),C=f("bodyParams",t.bodyParams.length?t.bodyParams:new Float32Array(4)),z=Math.max(0,Math.floor(t.bodyRanges.length/4)),F=[];for(let He=0;He<z;He++)F.push(t.bodyRanges[He*4+2]);let x=f("bodyRanges",t.bodyRanges.length?t.bodyRanges:new Uint32Array(4)),R=p("bodyAabbs",Math.max(1,z)*32),M=p("bodyCull",Math.max(1,z)*128*4),k=p("wakeSticky",Math.max(1,z)*4),D=d("uBroadphase",32),I=p("telemetryOut",Math.max(1,z)*80),W=d("uTelemetry",16),P=p("gradBuf",g*16),q=p("rawGrad",g*16),H=p("histGrad",g*16),N=p("histUpd",g*16),L=p("h0AndV",this.precision==="f16"?g*96*2*2:g*96*2*4),J=p("direction",g*16),X=p("proposed",g*16),A=p("groupStats",h*16),$=new Float32Array(h*4),Y=Math.log(this.initialScale);for(let He=0;He<h;He++)$[He*4]=Y,$[He*4+1]=Y,$[He*4+2]=Y,$[He*4+3]=1;let Z=f("groupState",$),V=f("groupRanges",t.groupRanges.length?t.groupRanges:new Uint32Array(4)),T=p("poolBuckets",h*Ra*96*4),K=Zn(t.graphEdges,t.numVerts),G=f("graphRowPtr",K.rowPtr),ee=f("graphColIdx",K.colIndices.length?K.colIndices:new Uint32Array(1)),le=f("clothFaces",t.clothFaces.length?t.clothFaces:new Uint32Array(4)),oe=f("clothDmInv",t.clothDmInv.length?t.clothDmInv:new Float32Array(4)),ne=f("clothMat",t.clothMat.length?t.clothMat:new Float32Array(4)),re=p("faceCornerGrad",Math.max(1,t.numClothFaces*3)*16),E=new Uint32Array(t.numClothFaces*3);for(let He=0;He<t.numClothFaces;He++)E[He*3]=t.clothFaces[He*4],E[He*3+1]=t.clothFaces[He*4+1],E[He*3+2]=t.clothFaces[He*4+2];let O=jr(E,3,t.numVerts),j=f("v2fRowPtr",O.rowPtr),te=f("v2fColIdx",O.colIndices.length?O.colIndices:new Uint32Array(1)),ie=f("hinges",t.hinges.length?t.hinges:new Uint32Array(4)),de=f("hingeMat",t.hingeMat.length?t.hingeMat:new Float32Array(4)),U=p("hingeCornerGrad",Math.max(1,t.numHinges*4)*16),Q=jr(t.hinges,4,t.numVerts),ae=f("v2hRowPtr",Q.rowPtr),se=f("v2hColIdx",Q.colIndices.length?Q.colIndices:new Uint32Array(1)),fe=f("tets",t.tets.length?t.tets:new Uint32Array(4)),ge=f("tetData",t.tetData.length?t.tetData:new Float32Array(12)),ve=p("tetCornerGrad",Math.max(1,t.numTets*4)*16),ce=jr(t.tets,4,t.numVerts),xe=f("v2tRowPtr",ce.rowPtr),we=f("v2tColIdx",ce.colIndices.length?ce.colIndices:new Uint32Array(1)),he=f("surfFaces",t.surfFaces.length?t.surfFaces:new Uint32Array(4)),Ce=f("surfEdges",t.surfEdges.length?t.surfEdges:new Uint32Array(2)),ke,Se,me,_e,Pe=t.restExclusionRadius??0,Fe=!!(t.vertexRestExclusionRadius&&t.vertexRestExclusionRadius.length>0),Ve=!!(t.stitches&&t.stitches.length>0);if(t.filterRings<=1&&Pe<=0&&!Fe&&!Ve)ke=f("vtFilterRowPtr",new Uint32Array(t.numVerts+1)),Se=f("vtFilterColIdx",new Uint32Array(1)),me=f("eeFilterRowPtr",new Uint32Array(t.numSurfEdges+1)),_e=f("eeFilterColIdx",new Uint32Array(1));else{let He=new Uint32Array(t.numSurfFaces*3);for(let St=0;St<t.numSurfFaces;St++)He[St*3]=t.surfFaces[St*4],He[St*3+1]=t.surfFaces[St*4+1],He[St*3+2]=t.surfFaces[St*4+2];let gt=Wa(He,t.surfEdges,t.numVerts,t.filterRings,t.restPositions,Pe,t.edgeEps??1e-5,t.stitches,t.vertexRestExclusionRadius,t.vertBodyIds);ke=f("vtFilterRowPtr",gt.vtExcluded.rowPtr),Se=f("vtFilterColIdx",gt.vtExcluded.colIndices.length?gt.vtExcluded.colIndices:new Uint32Array(1)),me=f("eeFilterRowPtr",gt.eeExcluded.rowPtr),_e=f("eeFilterColIdx",gt.eeExcluded.colIndices.length?gt.eeExcluded.colIndices:new Uint32Array(1))}let Ee=Math.max(1,t.numSurfFaces),Te=Math.max(1,t.numSurfEdges),ze=Math.max(t.numSurfFaces,t.numSurfEdges)<=2048,qe=ze?Pl:_l,Ze=ze?15:31,Re=ze?4:5,pt=ze?8:10,xt=ze?6:29,pe=p("faceCenters",Ee*32),Me=p("faceOrder",Ee*8*32),ft=p("faceHashMeta",272),wt=p("edgeCenters",Te*32),rt=p("edgeOrder",Te*8*32),bt=p("edgeHashMeta",272),zt=p("hashCounts",qe*2*4),ue=p("hashOffsets",((qe+3)*2+Math.max(1,z)*2)*4),dt=p("hashBlockSums",1024),Et=p("vtPairs",n*8),be=p("eePairs",a*8),Qe=p("counters",16),ot=p("indirectArgs",144,GPUBufferUsage.INDIRECT),Ne=p("dispBuf",g*16),Ge=p("fractionsU32",g*4),je=f("refPos",t.posMass),et=p("refreshFlag",16),$e=p("analyticColliders",1792),st=p("springsBuf",4096),nt=p("stitchesBuf",2048),lt=d("uVertexPatch",32),Ft=p("vertexPatchOps",256*Fa),Bt=p("packedPos",g*12,GPUBufferUsage.VERTEX),Be=p("packedNormU32",g*12,GPUBufferUsage.VERTEX),De=p("diagU32",16),Ie=d("uPredict",48),We=d("uClothStretch",16),Oe=d("uClothBend",16),Ue=d("uTet",16),Ye=d("uVertexBase",48),Xe=d("uGather",16),Je=d("uConstraints",16),at=d("uContactEval",32),yt=d("uNnReduce",16),jt=d("uNnStage",32),cn=d("uPropose",16),ln=d("uScan",16),Pn=d("uHashFace",32),mn=d("uHashEdge",32),Fn=d("uQueryVt",48),Dn=d("uQueryEe",48),An=d("uDatInitPredict",32),_n=d("uDatInitIter",32),vt=d("uDatPair",16),nn=d("uDatPinSweepRetry",32),rn=d("uDatPinSweepFinal",32),Kt=d("uDatTet",16),Ut=d("uDatCommitIter",16),Lt=d("uDatCommitInit",16),Qt=d("uDatCommitRetry",16),Nt=d("uIndirectForce",48),an=d("uIndirectCond",48),$t=d("uUtilHashCells",16),qt=d("uUtilVerts",16),Ct=d("uExport",16),Pt=d("uExportForce",16),Yt=d("uSurfCull",16),Xt=Math.max(32768,t.numSurfFaces*8),kt=(He,gt)=>{let St=new Uint32Array(gt);u.queue.writeBuffer(He,0,St)};kt(We,[t.numClothFaces,0,0,0]),kt(Oe,[t.numHinges,0,0,0]),kt(Ue,[t.numTets,0,0,0]),kt(Xe,[t.numVerts,0,0,0]),kt(yt,[t.numVerts,t.numGroups,0,0]);let _t=Math.ceil(t.numVerts/32),Mt=Math.min(_t,za);{let He=new ArrayBuffer(32),gt=new Uint32Array(He),St=new Float32Array(He);gt[0]=t.numVerts,gt[1]=t.numGroups,gt[2]=Mt,gt[3]=Ra,St[4]=2,u.queue.writeBuffer(jt,0,He)}kt(cn,[t.numVerts,0,0,0]),kt(ln,[qe,qe+3,qe/256,0]),kt($t,[qe*2,0,0,0]),kt(qt,[t.numVerts,0,0,0]),kt(Ct,[t.numVerts,t.numSurfFaces,t.numTets,0]),kt(Pt,[t.numVerts,t.numSurfFaces,t.numTets,1]);let Ke=(He,gt)=>u.createBindGroup({layout:He.getBindGroupLayout(0),entries:gt.map((St,pn)=>({binding:pn,resource:{buffer:St}}))}),Vt=(He,gt)=>u.createBindGroup({layout:He,entries:gt.map((St,pn)=>({binding:pn,resource:{buffer:St}}))}),ut=this.core,bn=Vt(ut.bglPredict,[Ie,v,m,b,w,y,_,S,X]),sn=null,on=null;if(t.numClothFaces>0||t.numHinges>0){let He=this.getClothP();sn=Ke(He.pClothStretch,[We,y,v,le,oe,ne,C,re]),on=Ke(He.pClothBend,[Oe,y,ie,de,U])}let un=null,yn=null;if(t.numTets>0){let He=this.getTetP();un=Ke(He.pTetSnh,[Ue,y,v,fe,ge,C,ve]),yn=Ke(He.pDatTet,[Kt,y,Ne,fe,ge,Ge])}let dn=Ke(ut.pVertexBase,[Ye,v,y,w,B,S,$e,P,M]),Tt=Vt(ut.bglGather,[Xe,j,te,re,j,te,re,P,y]),Jt=Vt(ut.bglGather,[Xe,ae,se,U,ae,se,U,P,y]),Zt=Vt(ut.bglGather,[Xe,j,te,re,ae,se,U,P,y]),Wn=Vt(ut.bglGather,[Xe,xe,we,ve,xe,we,ve,P,y]),pr=Ke(ut.pConstraints,[Je,y,v,st,nt,P]),fr=Vt(ut.bglNnReduce,[yt,P,y,q,A,Z,V]),gr=Ke(ut.pNnEncode,[jt,q,H,N,y,Z,this.weightsBuf,L]),Br=Ke(ut.pNnUpdate,[jt,L,G,ee,y,this.weightsBuf,J,T]),hr=Ke(ut.pNnScaleHead,[jt,T,A,this.weightsFp32Buf,Z]),vr=Ke(ut.pNnProposeCommitNoDat,[cn,y,J,Z,_,q,H,N]),mr=Ke(ut.pNnProposeDatInit,[_n,y,J,Z,_,$e,Ne,Ge,M]),kn=Ke(ut.pDatInit,[An,y,X,$e,Ne,Ge,M]),qn=Ke(ut.pDatInit,[_n,y,X,$e,Ne,Ge,M]),Cr=Ke(ut.pDatCommit,[Ut,je,y,Ne,Ge,q,H,N,et]),Ar=Ke(ut.pDatCommit,[Lt,je,y,Ne,Ge,q,H,N,et]),br=Ke(ut.pDatCommit,[Qt,je,y,Ne,Ge,q,H,N,et]),kr=Vt(ut.bglExport,[Ct,v,m,he,fe,Bt,Be,De,y]),Mr=Vt(ut.bglExport,[Pt,v,m,he,fe,Bt,Be,De,y]),Rr=Vt(ut.bglVertexPatch,[lt,Ft,v,m,y,_]),er=Ke(ut.pReduceBodyAabbs,[D,x,v,m,y,R,et,_]),As=Ke(ut.pCullBodyBroadphase,[D,R,$e,M,ue,et,k]),ks=Ke(ut.pApplyBroadphaseWake,[D,k,y]),Ms=Ke(ut.pWakeNeighbors,[D,R,k]);this.res={numVerts:t.numVerts,numGroups:t.numGroups,numClothFaces:t.numClothFaces,numHinges:t.numHinges,numTets:t.numTets,numSurfFaces:t.numSurfFaces,numSurfEdges:t.numSurfEdges,numBodies:z,bodyIds:F,maxGroupSpan:t.maxGroupSpan,nnWgStride:Mt,vtCap:n,eeCap:a,posMass:v,velCurr:m,velPrev:b,inertial:w,candPin:y,pinTargets:_,extForce:B,vertProps:S,bodyParams:C,bodyRanges:x,bodyAabbs:R,bodyCull:M,wakeSticky:k,uBroadphase:D,telemetryOut:I,uTelemetry:W,bgTelemetry:null,gradBuf:P,rawGrad:q,histGrad:H,histUpd:N,h0AndV:L,direction:J,proposed:X,groupStats:A,groupState:Z,groupRanges:V,poolBuckets:T,graphRowPtr:G,graphColIdx:ee,clothFaces:le,clothDmInv:oe,clothMat:ne,faceCornerGrad:re,v2fRowPtr:j,v2fColIdx:te,hinges:ie,hingeMat:de,hingeCornerGrad:U,v2hRowPtr:ae,v2hColIdx:se,tets:fe,tetData:ge,tetCornerGrad:ve,v2tRowPtr:xe,v2tColIdx:we,surfFaces:he,surfEdges:Ce,vtFilterRowPtr:ke,vtFilterColIdx:Se,eeFilterRowPtr:me,eeFilterColIdx:_e,hashCells:qe,hashMaskXY:Ze,hashShiftY:Re,hashShiftZ:pt,hashModZ:xt,smallScan:ze,faceCenters:pe,faceOrder:Me,faceHashMeta:ft,edgeCenters:wt,edgeOrder:rt,edgeHashMeta:bt,hashCounts:zt,hashOffsets:ue,hashBlockSums:dt,vtPairs:Et,eePairs:be,counters:Qe,indirectArgs:ot,dispBuf:Ne,fractionsU32:Ge,refPos:je,refreshFlag:et,surfDatCorr:null,pinDatCorr:null,surfColPairs:null,surfColIndirect:null,surfColCap:Xt,analyticColliders:$e,analyticCapacity:16,springsBuf:st,springsCapacity:64,stitchesBuf:nt,stitchesCapacity:64,uVertexPatch:lt,vertexPatchOps:Ft,vertexPatchCapacity:256,packedPos:Bt,packedNormU32:Be,diagU32:De,uPredict:Ie,uClothStretch:We,uClothBend:Oe,uTet:Ue,uVertexBase:Ye,uGather:Xe,uConstraints:Je,uContactEval:at,uNnReduce:yt,uNnStage:jt,uPropose:cn,uScan:ln,uHashFace:Pn,uHashEdge:mn,uQueryVt:Fn,uQueryEe:Dn,uDatInitPredict:An,uDatInitIter:_n,uDatPair:vt,uDatPinSweepRetry:nn,uDatPinSweepFinal:rn,uDatTet:Kt,uDatCommitIter:Ut,uDatCommitInit:Lt,uDatCommitRetry:Qt,uIndirectForce:Nt,uIndirectCond:an,uUtilHashCells:$t,uUtilVerts:qt,uExport:Ct,uExportForce:Pt,uSurfCull:Yt,bgPredict:bn,bgClothStretch:sn,bgClothBend:on,bgTet:un,bgVertexBase:dn,bgGatherFace:Tt,bgGatherHinge:Jt,bgGatherClothPair:Zt,bgGatherTet:Wn,bgConstraints:pr,bgContactVt:null,bgContactEe:null,bgNnReduce:fr,bgNnEncode:gr,bgNnUpdate:Br,bgNnFinish:hr,bgNnProposeCommitNoDat:vr,bgNnProposeDatInit:mr,bgHashFace:null,bgHashEdge:null,bgScan:null,bgQueryVt:null,bgQueryEe:null,bgDatInitPredict:kn,bgDatInitIter:qn,bgDatTet:yn,bgDatVt:null,bgDatEe:null,bgDatPinSweepVtRetry:null,bgDatPinSweepEeRetry:null,bgDatPinSweepVtFinal:null,bgDatPinSweepEeFinal:null,bgDatCommitIter:Cr,bgDatCommitInit:Ar,bgDatCommitRetry:br,bgIndirectForce:null,bgIndirectCond:null,bgUtilZeroHash:null,bgUtilCopyRefPos:null,bgExport:kr,bgExportForce:Mr,bgVertexPatch:Rr,bgReduceBodyAabbs:er,bgCullBodyBroadphase:As,bgApplyBroadphaseWake:ks,bgWakeNeighbors:Ms,bgAnalyticSurfaceCull:null,bgAnalyticSurfaceGrad:null,bgDatAnalyticSurfacePredict:null,bgDatAnalyticSurfaceIter:null,selfContactBound:!1,allBuffers:l},this.hasInitialSnapshot=!1,this.rebuildTriMeshBindGroups();let Sn=u.createCommandEncoder({label:"nedo-topology-init"});if(s){let He=0;if(i)for(let gt of i){let St=gt.vertexCount*16;if(St<=0)continue;let pn=gt.oldVertOffset*16,xn=gt.newVertOffset*16;Sn.copyBufferToBuffer(s.posMass,pn,v,xn,St),Sn.copyBufferToBuffer(s.velCurr,pn,m,xn,St),Sn.copyBufferToBuffer(s.velPrev,pn,b,xn,St),Sn.copyBufferToBuffer(s.candPin,pn,y,xn,St),Sn.copyBufferToBuffer(s.pinTargets,pn,_,xn,St),Sn.copyBufferToBuffer(s.histGrad,pn,H,xn,St),Sn.copyBufferToBuffer(s.histUpd,pn,N,xn,St),Sn.copyBufferToBuffer(s.refPos,pn,je,xn,St),gt.updatedFlags&&(He+=gt.vertexCount)}if(r)for(let gt of r)Sn.copyBufferToBuffer(s.groupState,gt.oldGroup*16,Z,gt.newGroup*16,16);if(He>0&&i){let gt=new Uint32Array(He*8),St=0;for(let pn of i)if(pn.updatedFlags)for(let xn=0;xn<pn.vertexCount;xn++){let zr=St*8;gt[zr]=5,gt[zr+1]=pn.newVertOffset+xn,gt[zr+2]=pn.updatedFlags[xn],gt[zr+3]=0,St++}this.encodeVertexPatches(Sn,gt,He)}}if(this.encodeRenderExport(Sn,!0),u.queue.submit([Sn.finish()]),s)for(let He of s.allBuffers)this.retireBuffer(He)}addTriMeshCollider(t,n,a,i,r,s,o=4294967295){let u=this.device,l=At(u,`trimesh-${t}-bvh`,n.nodes),c=At(u,`trimesh-${t}-verts`,n.vertPosNorm),d=At(u,`trimesh-${t}-tris`,n.orderedTris),p=u.createBuffer({label:`trimesh-${t}-uniform`,size:96,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),f={id:t,enabled:!0,friction:a,maxQueryDist:i,collisionFilter:o>>>0,pos:[...r],prevPos:[...r],quat:[...s],prevQuat:[...s],nodesBuf:l,vertsBuf:c,trisBuf:d,uniformBuf:p,bindGroup:null};return this.triMeshes.push(f),this.rebuildTriMeshBindGroups(),f}updateTriMeshBvh(t,n){let a=this.device,i=t.nodesBuf,r=t.vertsBuf,s=t.trisBuf;t.nodesBuf=At(a,`trimesh-${t.id}-bvh`,n.nodes),t.vertsBuf=At(a,`trimesh-${t.id}-verts`,n.vertPosNorm),t.trisBuf=At(a,`trimesh-${t.id}-tris`,n.orderedTris),this.rebuildTriMeshBindGroups(),this.retireBuffer(i),this.retireBuffer(r),this.retireBuffer(s)}removeTriMeshCollider(t){let n=this.triMeshes.findIndex(a=>a.id===t);if(n>=0){let a=this.triMeshes[n];this.triMeshes.splice(n,1),this.retireBuffer(a.nodesBuf),this.retireBuffer(a.vertsBuf),this.retireBuffer(a.trisBuf),this.retireBuffer(a.uniformBuf)}}ensureSelfContactBound(t){let n=this.getSelfP();if(t.selfContactBound)return n;let a=this.device,i=(s,o)=>a.createBindGroup({layout:s.getBindGroupLayout(0),entries:o.map((u,l)=>({binding:l,resource:{buffer:u}}))}),r=(s,o)=>a.createBindGroup({layout:s,entries:o.map((u,l)=>({binding:l,resource:{buffer:u}}))});return t.bgContactVt=i(n.pContactVt,[t.uContactEval,t.candPin,t.posMass,t.vertProps,t.surfFaces,t.vtPairs,t.counters,t.gradBuf]),t.bgContactEe=i(n.pContactEe,[t.uContactEval,t.candPin,t.posMass,t.vertProps,t.surfEdges,t.eePairs,t.counters,t.gradBuf]),t.bgHashFace=r(n.bglHashBuild,[t.uHashFace,t.candPin,t.surfFaces,t.faceCenters,t.hashCounts,t.faceHashMeta,t.faceOrder,t.hashOffsets]),t.bgHashEdge=r(n.bglHashBuild,[t.uHashEdge,t.candPin,t.surfEdges,t.edgeCenters,t.hashCounts,t.edgeHashMeta,t.edgeOrder,t.hashOffsets]),t.bgScan=r(n.bglPrefixSum,[t.uScan,t.hashCounts,t.hashOffsets,t.hashBlockSums]),t.bgQueryVt=i(n.pQueryVt,[t.uQueryVt,t.candPin,t.surfFaces,t.hashOffsets,t.faceOrder,t.vtFilterRowPtr,t.vtFilterColIdx,t.vtPairs,t.counters]),t.bgQueryEe=i(n.pQueryEe,[t.uQueryEe,t.candPin,t.surfEdges,t.hashOffsets,t.edgeOrder,t.eeFilterRowPtr,t.eeFilterColIdx,t.eePairs,t.counters]),t.pinDatCorr||(t.pinDatCorr=Rt(a,"pinDatCorr",Math.max(1,t.numVerts)*6*4),t.allBuffers.push(t.pinDatCorr)),t.bgDatVt=i(n.pDatVt,[t.uDatPair,t.candPin,t.dispBuf,t.surfFaces,t.vtPairs,t.counters,t.fractionsU32]),t.bgDatEe=i(n.pDatEe,[t.uDatPair,t.candPin,t.dispBuf,t.surfEdges,t.eePairs,t.counters,t.fractionsU32]),t.bgDatPinSweepVtRetry=r(n.bglDatPinSweep,[t.uDatPinSweepRetry,t.candPin,t.dispBuf,t.surfFaces,t.vtPairs,t.counters,t.pinDatCorr,t.proposed]),t.bgDatPinSweepEeRetry=r(n.bglDatPinSweep,[t.uDatPinSweepRetry,t.candPin,t.dispBuf,t.surfEdges,t.eePairs,t.counters,t.pinDatCorr,t.proposed]),t.bgDatPinSweepVtFinal=r(n.bglDatPinSweep,[t.uDatPinSweepFinal,t.candPin,t.dispBuf,t.surfFaces,t.vtPairs,t.counters,t.pinDatCorr,t.proposed]),t.bgDatPinSweepEeFinal=r(n.bglDatPinSweep,[t.uDatPinSweepFinal,t.candPin,t.dispBuf,t.surfEdges,t.eePairs,t.counters,t.pinDatCorr,t.proposed]),t.bgIndirectForce=r(n.bglIndirectCtrl,[t.uIndirectForce,t.refreshFlag,t.counters,t.indirectArgs,t.faceHashMeta,t.edgeHashMeta]),t.bgIndirectCond=r(n.bglIndirectCtrl,[t.uIndirectCond,t.refreshFlag,t.counters,t.indirectArgs,t.faceHashMeta,t.edgeHashMeta]),t.bgUtilZeroHash=r(n.bglCondUtils,[t.uUtilHashCells,t.hashCounts,t.candPin,t.refPos]),t.bgUtilCopyRefPos=r(n.bglCondUtils,[t.uUtilVerts,t.hashCounts,t.candPin,t.refPos]),t.selfContactBound=!0,n}rebuildTriMeshBindGroups(){if(!this.res||this.triMeshes.length===0)return;let t=this.res,n=this.getTriMeshP();for(let a of this.triMeshes)a.bindGroup=this.device.createBindGroup({layout:n.pBvhTriMesh.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:a.uniformBuf}},{binding:1,resource:{buffer:t.posMass}},{binding:2,resource:{buffer:t.candPin}},{binding:3,resource:{buffer:t.vertProps}},{binding:4,resource:{buffer:a.nodesBuf}},{binding:5,resource:{buffer:a.vertsBuf}},{binding:6,resource:{buffer:a.trisBuf}},{binding:7,resource:{buffer:t.gradBuf}},{binding:8,resource:{buffer:t.bodyCull}}]})}ensureVertexPatchCapacity(t,n){let a=this.res;if(n<=a.vertexPatchCapacity)return;let i=a.vertexPatchCapacity*2;for(;i<n;)i*=2;let r=Rt(this.device,"vertexPatchOps",i*Fa),s=a.vertexPatchOps,o=a.allBuffers.indexOf(s);o>=0?a.allBuffers[o]=r:a.allBuffers.push(r),this.retireEncodeBuffer(s,t),a.vertexPatchOps=r,a.vertexPatchCapacity=i,a.bgVertexPatch=this.device.createBindGroup({layout:this.core.bglVertexPatch,entries:[a.uVertexPatch,a.vertexPatchOps,a.posMass,a.velCurr,a.candPin,a.pinTargets].map((u,l)=>({binding:l,resource:{buffer:u}}))})}encodeVertexPatches(t,n,a){if(!this.res||a<=0)return;let i=this.res;this.ensureVertexPatchCapacity(t,a),this.stageCopy(t,i.vertexPatchOps,0,n,a*Fa);let r=this._u32Scratch,s=this._f32Scratch;r[0]=a,r[1]=0,r[2]=0,r[3]=0,s[4]=0,s[5]=0,s[6]=0,s[7]=0,this.stageCopy(t,i.uVertexPatch,0,r,32);let o=t.beginComputePass({label:"nedo-vertex-patch"});o.setPipeline(this.core.pApplyVertexPatches),o.setBindGroup(0,i.bgVertexPatch),o.dispatchWorkgroups(Math.ceil(a/64)),o.end()}encodeRangeImpulse(t,n,a,i,r,s,o){if(!this.res||a<=0)return;let u=this.res,l=this._u32Scratch,c=this._f32Scratch;l[0]=a,l[1]=n,l[2]=+!!i,l[3]=0,c[4]=r,c[5]=s,c[6]=o,c[7]=0,this.stageCopy(t,u.uVertexPatch,0,l,32);let d=t.beginComputePass({label:"nedo-range-impulse"});d.setPipeline(this.core.pApplyRangeImpulse),d.setBindGroup(0,u.bgVertexPatch),d.dispatchWorkgroups(Math.ceil(a/64)),d.end()}encodeRangeFlags(t,n,a,i,r){if(!this.res||a<=0)return;let s=this.res,o=this._u32Scratch,u=this._f32Scratch;o[0]=a,o[1]=n,o[2]=i>>>0,o[3]=r>>>0,u[4]=0,u[5]=0,u[6]=0,u[7]=0,this.stageCopy(t,s.uVertexPatch,0,o,32);let l=t.beginComputePass({label:"nedo-range-flags"});l.setPipeline(this.core.pApplyRangeFlags),l.setBindGroup(0,s.bgVertexPatch),l.dispatchWorkgroups(Math.ceil(a/64)),l.end()}invalidateContactSnapshot(){this.hasInitialSnapshot=!1}encodeUploadExtForceRange(t,n,a,i){!this.res||i<=0||this.stageCopy(t,this.res.extForce,n*16,a,i*16)}encodeUploadMaterialBuffers(t,n,a,i,r,s){this.res&&(n&&n.byteLength&&this.stageCopy(t,this.res.vertProps,0,n,n.byteLength),a&&a.byteLength&&this.stageCopy(t,this.res.clothMat,0,a,a.byteLength),i&&i.byteLength&&this.stageCopy(t,this.res.hingeMat,0,i,i.byteLength),r&&r.byteLength&&this.stageCopy(t,this.res.tetData,0,r,r.byteLength),s&&s.byteLength&&this.stageCopy(t,this.res.bodyParams,0,s,s.byteLength))}encodeWakeNeighborsOfBody(t,n,a=.05){let i=this.res;if(!i||i.numBodies<2||n<0||n>=i.numBodies)return;let r=this._u32Scratch,s=this._f32Scratch;r[0]=i.numBodies,r[1]=i.numVerts,r[2]=0,r[3]=(i.hashCells+3)*2,s[4]=0,s[5]=a,r[6]=1,r[7]=n>>>0,this.stageCopy(t,i.uBroadphase,0,r,32),this.stepUniformsSynced=!1;let o=t.beginComputePass({label:"nedo-wake-neighbors"});o.setPipeline(this.core.pWakeNeighbors),o.setBindGroup(0,i.bgWakeNeighbors),o.dispatchWorkgroups(Math.ceil(i.numBodies/64)),o.setPipeline(this.core.pApplyBroadphaseWake),o.setBindGroup(0,i.bgApplyBroadphaseWake),o.dispatchWorkgroups(Math.ceil(i.numVerts/64)),o.end()}resetBodyState(t,n,a,i,r,s,o,u=-1,l=!1,c=.05){if(!this.res)return;let d=this.res,p=this.device.queue,f=t*16,g=new Float32Array(n*4);p.writeBuffer(d.posMass,f,i.buffer,i.byteOffset,i.byteLength),p.writeBuffer(d.velCurr,f,r.buffer,r.byteOffset,r.byteLength),p.writeBuffer(d.velPrev,f,r.buffer,r.byteOffset,r.byteLength),p.writeBuffer(d.candPin,f,s.buffer,s.byteOffset,s.byteLength),p.writeBuffer(d.pinTargets,f,o.buffer,o.byteOffset,o.byteLength),p.writeBuffer(d.extForce,f,g),p.writeBuffer(d.histGrad,f,g),p.writeBuffer(d.histUpd,f,g);let h=Math.log(this.initialScale),v=new Float32Array([h,h,h,1]);p.writeBuffer(d.groupState,a*16,v),this.hasInitialSnapshot=!1;let m=this.device.createCommandEncoder({label:"nedo-reset-export"});l&&u>=0&&this.encodeWakeNeighborsOfBody(m,u,c),this.encodeRenderExport(m,!0),p.submit([m.finish()])}initRigidPipeline(t){return this.rigid||=new wl(this.device,t,this.precision),this.rigid}getRigidPipeline(){return this.rigid}uploadRigidTopology(t,n=0,a=0,i,r){if(!this.rigid)throw Error("Rigid GPU pipeline not initialized before uploading rigid topology.");this.rigid.uploadTopology(t,n,a,i,r)}encodeUploadRigidExtWrenches(t,n){this.rigid?.encodeUploadExtWrenches(t,this.boundStageCopy,n)}boundStageCopy=(t,n,a,i,r)=>{this.stageCopy(t,n,a,i,r)};schedulePostSubmitTasks(){if(this.rigid?.scheduleRingMap(),this.encodeRetiredCurr.length>0||this.encodeRetiredPrev.length>0||this.retiredBuffers.length>0){let t=[];for(let n=0;n<this.encodeRetiredPrev.length;n++)t.push(this.encodeRetiredPrev[n]);for(let n=0;n<this.encodeRetiredCurr.length;n++)t.push(this.encodeRetiredCurr[n]);for(let n=0;n<this.retiredBuffers.length;n++)t.push(this.retiredBuffers[n]);this.encodeRetiredPrev=[],this.encodeRetiredCurr=[],this.retiredBuffers=[],this.lastEncodeRetiredEncoder=null,this.device.queue.onSubmittedWorkDone().then(()=>{for(let n of t)n.destroy()})}}encodeUploadAnalyticColliders(t,n,a){if(a!==0){if(this.res){let i=this.res;if(a>i.analyticCapacity){let r=Math.max(a,i.analyticCapacity*2),s=Rt(this.device,"analyticColliders",r*Qr*4),o=i.analyticColliders,u=i.allBuffers.indexOf(o);u>=0?i.allBuffers[u]=s:i.allBuffers.push(s),this.retireEncodeBuffer(o,t),i.analyticColliders=s,i.analyticCapacity=r,i.bgVertexBase=this.device.createBindGroup({layout:this.core.pVertexBase.getBindGroupLayout(0),entries:[i.uVertexBase,i.posMass,i.candPin,i.inertial,i.extForce,i.vertProps,i.analyticColliders,i.gradBuf,i.bodyCull].map((l,c)=>({binding:c,resource:{buffer:l}}))}),i.bgDatInitPredict=this.device.createBindGroup({layout:this.core.pDatInit.getBindGroupLayout(0),entries:[i.uDatInitPredict,i.candPin,i.proposed,i.analyticColliders,i.dispBuf,i.fractionsU32,i.bodyCull].map((l,c)=>({binding:c,resource:{buffer:l}}))}),i.bgDatInitIter=this.device.createBindGroup({layout:this.core.pDatInit.getBindGroupLayout(0),entries:[i.uDatInitIter,i.candPin,i.proposed,i.analyticColliders,i.dispBuf,i.fractionsU32,i.bodyCull].map((l,c)=>({binding:c,resource:{buffer:l}}))}),i.bgNnProposeDatInit=this.device.createBindGroup({layout:this.core.pNnProposeDatInit.getBindGroupLayout(0),entries:[i.uDatInitIter,i.candPin,i.direction,i.groupState,i.pinTargets,i.analyticColliders,i.dispBuf,i.fractionsU32,i.bodyCull].map((l,c)=>({binding:c,resource:{buffer:l}}))}),i.bgCullBodyBroadphase=this.device.createBindGroup({layout:this.core.pCullBodyBroadphase.getBindGroupLayout(0),entries:[i.uBroadphase,i.bodyAabbs,i.analyticColliders,i.bodyCull,i.hashOffsets,i.refreshFlag,i.wakeSticky].map((l,c)=>({binding:c,resource:{buffer:l}}))}),i.bgAnalyticSurfaceCull=null,i.bgAnalyticSurfaceGrad=null,i.bgDatAnalyticSurfacePredict=null,i.bgDatAnalyticSurfaceIter=null,i.bgTelemetry=null}this.stageCopy(t,i.analyticColliders,0,n,a*Qr*4)}else if(this.rigid){if(!this.standaloneColliders||a>this.standaloneCollidersCap){let i=Math.max(a,Math.max(8,this.standaloneCollidersCap*2)),r=Rt(this.device,"rigidAnalyticColliders",i*Qr*4);this.standaloneColliders&&this.retireEncodeBuffer(this.standaloneColliders,t),this.standaloneColliders=r,this.standaloneCollidersCap=i}this.stageCopy(t,this.standaloneColliders,0,n,a*Qr*4)}}}encodeUploadConstraints(t,n,a,i,r){if(!this.res)return;let s=this.res,o=!1;if(a>s.springsCapacity){let u=Math.max(a,s.springsCapacity*2),l=Rt(this.device,"springsBuf",u*zi),c=s.springsBuf,d=s.allBuffers.indexOf(c);d>=0&&(s.allBuffers[d]=l),this.retireEncodeBuffer(c,t),s.springsBuf=l,s.springsCapacity=u,o=!0}if(r>s.stitchesCapacity){let u=Math.max(r,s.stitchesCapacity*2),l=Rt(this.device,"stitchesBuf",u*Fi),c=s.stitchesBuf,d=s.allBuffers.indexOf(c);d>=0&&(s.allBuffers[d]=l),this.retireEncodeBuffer(c,t),s.stitchesBuf=l,s.stitchesCapacity=u,o=!0}o&&(s.bgConstraints=this.device.createBindGroup({layout:this.core.pConstraints.getBindGroupLayout(0),entries:[s.uConstraints,s.candPin,s.posMass,s.springsBuf,s.stitchesBuf,s.gradBuf].map((u,l)=>({binding:l,resource:{buffer:u}}))})),a>0&&this.stageCopy(t,s.springsBuf,0,n,a*zi),r>0&&this.stageCopy(t,s.stitchesBuf,0,i,r*Fi)}clearOverflowCounters(){this.res&&this.device.queue.writeBuffer(this.res.counters,8,Cl)}encodeOverflowCopyIfIdle(t){if(this.disposed||this.overflowPollInFlight||!this.res)return null;let n=this.res;return this.overflowPollInFlight=!0,t.copyBufferToBuffer(n.counters,0,this.overflowStagingBuf,0,16),t.copyBufferToBuffer(n.diagU32,8,this.overflowStagingBuf,16,4),t.copyBufferToBuffer(n.refreshFlag,8,this.overflowStagingBuf,20,4),{vtCap:n.vtCap,eeCap:n.eeCap}}finishOverflowPollAsync(t,n){this.overflowStagingBuf.mapAsync(GPUMapMode.READ,0,24).then(()=>{if(this.disposed){this.overflowStagingBuf.unmap(),this.overflowPollInFlight=!1;return}let a=new Uint32Array(this.overflowStagingBuf.getMappedRange(0,24)),i=a[2],r=a[3],s=a[4]!==0,o=a[5];this.overflowStagingBuf.unmap(),this.overflowPollInFlight=!1,(i>0||r>0||s)&&n(i,r,t.vtCap,t.eeCap,s,o)}).catch(()=>{this.overflowPollInFlight=!1})}pollOverflowAsync(t){let n=this.device.createCommandEncoder({label:"nedo-overflow-poll"}),a=this.encodeOverflowCopyIfIdle(n);a&&(this.device.queue.submit([n.finish()]),this.finishOverflowPollAsync(a,t))}growPairBuffers(t,n){let a=this.getMaxPairCapacity(),i=Math.max(1,Math.min(t,a)),r=Math.max(1,Math.min(n,a));if(!this.res)return{vtCapacity:i,eeCapacity:r};let s=this.res,o=!1;if(i>s.vtCap){let u=Rt(this.device,"vtPairs",i*8),l=s.vtPairs,c=s.allBuffers.indexOf(l);c>=0&&(s.allBuffers[c]=u),this.retireBuffer(l),s.vtPairs=u,s.vtCap=i,o=!0}if(r>s.eeCap){let u=Rt(this.device,"eePairs",r*8),l=s.eePairs,c=s.allBuffers.indexOf(l);c>=0&&(s.allBuffers[c]=u),this.retireBuffer(l),s.eePairs=u,s.eeCap=r,o=!0}if(o){if(s.selfContactBound){let u=this.getSelfP(),l=(c,d)=>this.device.createBindGroup({layout:c.getBindGroupLayout(0),entries:d.map((p,f)=>({binding:f,resource:{buffer:p}}))});if(s.bgQueryVt=l(u.pQueryVt,[s.uQueryVt,s.candPin,s.surfFaces,s.hashOffsets,s.faceOrder,s.vtFilterRowPtr,s.vtFilterColIdx,s.vtPairs,s.counters]),s.bgQueryEe=l(u.pQueryEe,[s.uQueryEe,s.candPin,s.surfEdges,s.hashOffsets,s.edgeOrder,s.eeFilterRowPtr,s.eeFilterColIdx,s.eePairs,s.counters]),s.bgContactVt=l(u.pContactVt,[s.uContactEval,s.candPin,s.posMass,s.vertProps,s.surfFaces,s.vtPairs,s.counters,s.gradBuf]),s.bgContactEe=l(u.pContactEe,[s.uContactEval,s.candPin,s.posMass,s.vertProps,s.surfEdges,s.eePairs,s.counters,s.gradBuf]),s.bgDatVt=l(u.pDatVt,[s.uDatPair,s.candPin,s.dispBuf,s.surfFaces,s.vtPairs,s.counters,s.fractionsU32]),s.bgDatEe=l(u.pDatEe,[s.uDatPair,s.candPin,s.dispBuf,s.surfEdges,s.eePairs,s.counters,s.fractionsU32]),s.pinDatCorr){let c=(d,p)=>this.device.createBindGroup({layout:d,entries:p.map((f,g)=>({binding:g,resource:{buffer:f}}))});s.bgDatPinSweepVtRetry=c(u.bglDatPinSweep,[s.uDatPinSweepRetry,s.candPin,s.dispBuf,s.surfFaces,s.vtPairs,s.counters,s.pinDatCorr,s.proposed]),s.bgDatPinSweepEeRetry=c(u.bglDatPinSweep,[s.uDatPinSweepRetry,s.candPin,s.dispBuf,s.surfEdges,s.eePairs,s.counters,s.pinDatCorr,s.proposed]),s.bgDatPinSweepVtFinal=c(u.bglDatPinSweep,[s.uDatPinSweepFinal,s.candPin,s.dispBuf,s.surfFaces,s.vtPairs,s.counters,s.pinDatCorr,s.proposed]),s.bgDatPinSweepEeFinal=c(u.bglDatPinSweep,[s.uDatPinSweepFinal,s.candPin,s.dispBuf,s.surfEdges,s.eePairs,s.counters,s.pinDatCorr,s.proposed])}}this.hasInitialSnapshot=!1,this.stepUniformsSynced=!1}return{vtCapacity:s.vtCap,eeCapacity:s.eeCap}}updateContactFilters(t,n,a){if(!this.res)return;let i=this.res,r=this.device,s=(o,u,l)=>{let c=At(r,u,l),d=i.allBuffers.indexOf(o);return d>=0&&(i.allBuffers[d]=c),a?this.retireEncodeBuffer(o,a):this.retireBuffer(o),c};if(i.vtFilterRowPtr=s(i.vtFilterRowPtr,"vtFilterRowPtr",t.rowPtr),i.vtFilterColIdx=s(i.vtFilterColIdx,"vtFilterColIdx",t.colIndices.length?t.colIndices:new Uint32Array(1)),i.eeFilterRowPtr=s(i.eeFilterRowPtr,"eeFilterRowPtr",n.rowPtr),i.eeFilterColIdx=s(i.eeFilterColIdx,"eeFilterColIdx",n.colIndices.length?n.colIndices:new Uint32Array(1)),i.selfContactBound){let o=this.getSelfP(),u=(l,c)=>r.createBindGroup({layout:l.getBindGroupLayout(0),entries:c.map((d,p)=>({binding:p,resource:{buffer:d}}))});i.bgQueryVt=u(o.pQueryVt,[i.uQueryVt,i.candPin,i.surfFaces,i.hashOffsets,i.faceOrder,i.vtFilterRowPtr,i.vtFilterColIdx,i.vtPairs,i.counters]),i.bgQueryEe=u(o.pQueryEe,[i.uQueryEe,i.candPin,i.surfEdges,i.hashOffsets,i.edgeOrder,i.eeFilterRowPtr,i.eeFilterColIdx,i.eePairs,i.counters])}this.hasInitialSnapshot=!1}encodeStepUniforms(t,n){let a=this.res,i=this._f32Scratch,r=this._u32Scratch,[s,o,u]=n.gravity,l=this.lastStepUniformKey;if(!(this.stepUniformsSynced&&l[0]===n.dt&&l[1]===s&&l[2]===o&&l[3]===u&&l[4]===n.initMode&&l[5]===+!!n.dat&&l[6]===n.datGamma&&l[7]===+!!n.tetInversionGuard&&l[8]===n.tetMinJacobian&&l[9]===+!!n.selfContact&&l[10]===+(n.refreshMode==="dat-exact")&&l[11]===n.queryRadius&&l[12]===n.clothContactRadius&&l[13]===n.clothContactStiffness&&l[14]===n.bodyContactRadius&&l[15]===n.bodyContactStiffness&&l[16]===n.frictionEps&&l[17]===n.edgeEps&&l[18]===n.numAnalyticColliders&&l[19]===n.numSprings&&l[20]===n.numStitches&&l[21]===a.vtCap&&l[22]===a.eeCap&&l[23]===n.aabbPad&&l[24]===+!!n.sleepingEnabled)){l[0]=n.dt,l[1]=s,l[2]=o,l[3]=u,l[4]=n.initMode,l[5]=+!!n.dat,l[6]=n.datGamma,l[7]=+!!n.tetInversionGuard,l[8]=n.tetMinJacobian,l[9]=+!!n.selfContact,l[10]=+(n.refreshMode==="dat-exact"),l[11]=n.queryRadius,l[12]=n.clothContactRadius,l[13]=n.clothContactStiffness,l[14]=n.bodyContactRadius,l[15]=n.bodyContactStiffness,l[16]=n.frictionEps,l[17]=n.edgeEps,l[18]=n.numAnalyticColliders,l[19]=n.numSprings,l[20]=n.numStitches,l[21]=a.vtCap,l[22]=a.eeCap,l[23]=n.aabbPad,l[24]=+!!n.sleepingEnabled,this.stepUniformsSynced=!0;let p=Math.hypot(s,o,u);if(i[0]=n.dt,i[1]=1/n.dt,i[2]=s,i[3]=o,i[4]=u,i[5]=p,r[6]=n.initMode,r[7]=a.numVerts,r[8]=+!!n.dat,r[9]=0,r[10]=0,r[11]=0,this.stageCopy(t,a.uPredict,0,r,48),a.numClothFaces>0&&(r[0]=a.numClothFaces,i[1]=1/n.dt,r[2]=0,r[3]=0,this.stageCopy(t,a.uClothStretch,0,r,16)),a.numTets>0){let v=Math.max(n.tetMinJacobian*2.5,.15);r[0]=a.numTets,i[1]=1/n.dt,r[2]=+!!n.tetInversionGuard,i[3]=v,this.stageCopy(t,a.uTet,0,r,16),r[0]=a.numTets,i[1]=n.datGamma,i[2]=n.tetMinJacobian,r[3]=0,this.stageCopy(t,a.uDatTet,0,r,16)}i[0]=1/(n.dt*n.dt),i[1]=s,i[2]=o,i[3]=u,i[4]=n.bodyContactRadius,i[5]=n.bodyContactStiffness,i[6]=n.frictionEps*n.dt,r[7]=a.numVerts,r[8]=n.numAnalyticColliders,r[9]=a.numSurfFaces,r[10]=0,r[11]=0,this.stageCopy(t,a.uVertexBase,0,r,48),r[0]=a.numSurfFaces,r[1]=n.numAnalyticColliders,r[2]=a.surfColCap,i[3]=Math.max(n.bodyContactRadius,n.aabbPad-.05),this.stageCopy(t,a.uSurfCull,0,r,16),r[0]=n.numSprings,r[1]=n.numStitches,i[2]=1/n.dt,r[3]=0,this.stageCopy(t,a.uConstraints,0,r,16),i[0]=n.clothContactRadius,i[1]=n.selfContact?n.clothContactStiffness:0,i[2]=n.frictionEps*n.dt,i[3]=n.edgeEps,r[4]=a.vtCap,r[5]=a.eeCap,r[6]=0,r[7]=0,this.stageCopy(t,a.uContactEval,0,r,32),r[0]=a.numSurfFaces,r[1]=0,i[2]=n.queryRadius,r[3]=a.hashCells,r[4]=a.hashMaskXY,r[5]=a.hashShiftY,r[6]=a.hashShiftZ,r[7]=a.hashModZ,this.stageCopy(t,a.uHashFace,0,r,32),r[0]=a.numSurfEdges,r[1]=1,i[2]=n.queryRadius,r[3]=a.hashCells,this.stageCopy(t,a.uHashEdge,0,r,32),r[0]=a.numVerts,r[1]=a.numSurfFaces,i[2]=n.queryRadius,r[3]=a.vtCap,r[4]=a.hashCells,r[5]=a.hashMaskXY,r[6]=a.hashShiftY,r[7]=a.hashShiftZ,r[8]=a.hashModZ,r[9]=0,r[10]=0,r[11]=0,this.stageCopy(t,a.uQueryVt,0,r,48),r[0]=a.numSurfEdges,i[1]=n.queryRadius,i[2]=n.edgeEps,r[3]=a.eeCap,r[4]=a.hashCells,r[5]=a.hashMaskXY,r[6]=a.hashShiftY,r[7]=a.hashShiftZ,r[8]=a.hashModZ,r[9]=a.hashCells+3,r[10]=0,r[11]=0,this.stageCopy(t,a.uQueryEe,0,r,48),r[0]=a.numVerts,r[1]=n.numAnalyticColliders,i[2]=n.datGamma,i[3]=n.bodyContactRadius,r[4]=1,r[5]=0,r[6]=0,r[7]=0,this.stageCopy(t,a.uDatInitPredict,0,r,32),r[4]=0,this.stageCopy(t,a.uDatInitIter,0,r,32),i[0]=n.datGamma,r[1]=a.vtCap,r[2]=a.eeCap,r[3]=0,this.stageCopy(t,a.uDatPair,0,r,16);let f=n.selfContact&&(a.numSurfFaces>0||a.numSurfEdges>0)&&n.refreshMode==="dat-exact"?.5*n.datGamma*n.queryRadius:0,g=f*(1-1e-6),h=f>0?Math.max(-20,Math.min(2,Math.log(2.5*f))):2;r[0]=a.numVerts,r[1]=a.numGroups,r[2]=a.nnWgStride,r[3]=Ra,i[4]=h,r[5]=0,r[6]=0,r[7]=0,this.stageCopy(t,a.uNnStage,0,r,32),r[0]=a.numVerts,i[1]=f,i[2]=g,r[3]=1,this.stageCopy(t,a.uDatCommitIter,0,r,16),r[3]=0,this.stageCopy(t,a.uDatCommitInit,0,r,16),r[3]=2,this.stageCopy(t,a.uDatCommitRetry,0,r,16),i[0]=n.datGamma,r[1]=a.vtCap,r[2]=a.eeCap,r[3]=a.numVerts,i[4]=f*.75,i[5]=f,r[6]=0,r[7]=0,this.stageCopy(t,a.uDatPinSweepRetry,0,r,32),i[4]=0,this.stageCopy(t,a.uDatPinSweepFinal,0,r,32),r[0]=a.numVerts,r[1]=a.numSurfFaces,r[2]=a.numSurfEdges,r[3]=a.vtCap,r[4]=a.eeCap,r[5]=1,r[6]=a.hashCells,r[7]=+!!a.smallScan,r[8]=a.numTets,r[9]=0,r[10]=0,r[11]=0,this.stageCopy(t,a.uIndirectForce,0,r,48),r[5]=0,this.stageCopy(t,a.uIndirectCond,0,r,48),r[0]=a.numBodies,r[1]=a.numVerts,r[2]=n.numAnalyticColliders,r[3]=(a.hashCells+3)*2,i[4]=n.dt,i[5]=n.aabbPad,r[6]=+!!n.sleepingEnabled,r[7]=0,this.stageCopy(t,a.uBroadphase,0,r,32)}let c=this._tmUniformF32,d=this._tmUniformU32;for(let p=0;p<this.triMeshes.length;p++){let f=this.triMeshes[p];f.enabled&&(c[0]=f.pos[0],c[1]=f.pos[1],c[2]=f.pos[2],c[3]=f.friction,c[4]=f.prevPos[0],c[5]=f.prevPos[1],c[6]=f.prevPos[2],c[7]=Math.max(f.maxQueryDist,n.maxBodyContactRadius+1e-4),c[8]=f.quat[0],c[9]=f.quat[1],c[10]=f.quat[2],c[11]=f.quat[3],c[12]=f.prevQuat[0],c[13]=f.prevQuat[1],c[14]=f.prevQuat[2],c[15]=f.prevQuat[3],c[16]=n.bodyContactRadius,c[17]=n.bodyContactStiffness,c[18]=n.frictionEps*n.dt,d[19]=a.numVerts,d[20]=f.collisionFilter,d[21]=0,d[22]=0,d[23]=0,this.stageCopy(t,f.uniformBuf,0,c,96))}}encodeConditionalDetect(t,n){let a=this.res;if(a.numSurfFaces===0&&a.numSurfEdges===0)return;let i=this.ensureSelfContactBound(a);t.setPipeline(i.pIndirectRefresh),t.setBindGroup(0,n?a.bgIndirectForce:a.bgIndirectCond),t.dispatchWorkgroups(1),t.setPipeline(i.pCondZeroU32),t.setBindGroup(0,a.bgUtilZeroHash),t.dispatchWorkgroupsIndirect(a.indirectArgs,84),t.setPipeline(i.pHashCenters),t.setBindGroup(0,a.bgHashFace),t.dispatchWorkgroupsIndirect(a.indirectArgs,24),t.setBindGroup(0,a.bgHashEdge),t.dispatchWorkgroupsIndirect(a.indirectArgs,36),t.setPipeline(i.pHashKeys),t.setBindGroup(0,a.bgHashFace),t.dispatchWorkgroupsIndirect(a.indirectArgs,24),t.setBindGroup(0,a.bgHashEdge),t.dispatchWorkgroupsIndirect(a.indirectArgs,36),t.setBindGroup(0,a.bgScan),a.smallScan?(t.setPipeline(i.pScanSingle2048),t.dispatchWorkgroupsIndirect(a.indirectArgs,60)):(t.setPipeline(i.pScanBlocks),t.dispatchWorkgroupsIndirect(a.indirectArgs,60),t.setPipeline(i.pScanBlockSums),t.dispatchWorkgroupsIndirect(a.indirectArgs,72),t.setPipeline(i.pScanAddOffsets),t.dispatchWorkgroupsIndirect(a.indirectArgs,60)),t.setPipeline(i.pHashScatter),t.setBindGroup(0,a.bgHashFace),t.dispatchWorkgroupsIndirect(a.indirectArgs,24),t.setBindGroup(0,a.bgHashEdge),t.dispatchWorkgroupsIndirect(a.indirectArgs,36),t.setPipeline(i.pQueryVt),t.setBindGroup(0,a.bgQueryVt),t.dispatchWorkgroupsIndirect(a.indirectArgs,48),t.setPipeline(i.pQueryEe),t.setBindGroup(0,a.bgQueryEe),t.dispatchWorkgroupsIndirect(a.indirectArgs,36),t.setPipeline(i.pCondCopyVec4),t.setBindGroup(0,a.bgUtilCopyRefPos),t.dispatchWorkgroupsIndirect(a.indirectArgs,48),t.setPipeline(i.pIndirectFinalizePairs),t.setBindGroup(0,a.bgIndirectCond),t.dispatchWorkgroups(1)}ensureAnalyticSurfaceBound(t){this._analyticSurfacePipelines||=il(this.device);let n=this._analyticSurfacePipelines;return t.surfDatCorr||(t.surfDatCorr=Rt(this.device,"surfDatCorr",t.numVerts*16),t.allBuffers.push(t.surfDatCorr)),t.surfColPairs||(t.surfColPairs=Rt(this.device,"surfColPairs",(8+t.surfColCap*2)*4),t.allBuffers.push(t.surfColPairs)),t.surfColIndirect||(t.surfColIndirect=Rt(this.device,"surfColIndirect",24,GPUBufferUsage.INDIRECT),t.allBuffers.push(t.surfColIndirect)),t.bgAnalyticSurfaceCull||=this.device.createBindGroup({layout:n.bglAnalyticSurfaceCull,entries:[t.uSurfCull,t.candPin,t.proposed,t.surfFaces,t.analyticColliders,t.bodyCull,t.surfColPairs,t.surfColIndirect,t.indirectArgs].map((a,i)=>({binding:i,resource:{buffer:a}}))}),t.bgAnalyticSurfaceGrad||=this.device.createBindGroup({layout:n.pAnalyticSurfaceGrad.getBindGroupLayout(0),entries:[t.uVertexBase,t.posMass,t.candPin,t.surfFaces,t.vertProps,t.analyticColliders,t.bodyCull,t.surfColPairs,t.gradBuf].map((a,i)=>({binding:i,resource:{buffer:a}}))}),t.bgDatAnalyticSurfacePredict||=this.device.createBindGroup({layout:n.bglDatAnalyticSurface,entries:[t.uDatInitPredict,t.candPin,t.dispBuf,t.surfFaces,t.analyticColliders,t.bodyCull,t.surfColPairs,t.surfDatCorr,t.proposed].map((a,i)=>({binding:i,resource:{buffer:a}}))}),t.bgDatAnalyticSurfaceIter||=this.device.createBindGroup({layout:n.bglDatAnalyticSurface,entries:[t.uDatInitIter,t.candPin,t.dispBuf,t.surfFaces,t.analyticColliders,t.bodyCull,t.surfColPairs,t.surfDatCorr,t.proposed].map((a,i)=>({binding:i,resource:{buffer:a}}))}),n}encodeDatProject(t,n,a,i=!1,r=!1,s=!0,o=!1,u=!1,l=!1,c="none"){let d=this.res,p=this.core,f=Math.ceil(d.numVerts/64);if(r?(t.setPipeline(p.pNnProposeDatInit),t.setBindGroup(0,d.bgNnProposeDatInit),t.dispatchWorkgroups(f)):(t.setPipeline(p.pDatInit),t.setBindGroup(0,l?d.bgDatInitPredict:d.bgDatInitIter),i?t.dispatchWorkgroupsIndirect(d.indirectArgs,48):t.dispatchWorkgroups(f)),u&&d.numSurfFaces>0){let g=this.ensureAnalyticSurfaceBound(d),h=l?d.bgDatAnalyticSurfacePredict:d.bgDatAnalyticSurfaceIter;i&&(t.setPipeline(g.pAnalyticSurfaceCullGate),t.setBindGroup(0,d.bgAnalyticSurfaceCull),t.dispatchWorkgroups(1)),t.setPipeline(g.pDatAnalyticSurface),t.setBindGroup(0,h),t.dispatchWorkgroupsIndirect(d.surfColIndirect,i?12:0),t.setPipeline(g.pDatAnalyticSurfaceApply),t.setBindGroup(0,h),i?t.dispatchWorkgroupsIndirect(d.indirectArgs,48):t.dispatchWorkgroups(f)}if(this.rigid&&this.rigid.shapeCount>0&&this.rigid.encodeDatTruncateInPass(t,d.candPin,d.dispBuf,d.fractionsU32,d.bodyRanges,d.numVerts,i?d.indirectArgs:null,48),o&&d.numTets>0&&d.bgDatTet){let g=this.getTetP();t.setPipeline(g.pDatTet),t.setBindGroup(0,d.bgDatTet),i?t.dispatchWorkgroupsIndirect(d.indirectArgs,120):t.dispatchWorkgroups(Math.ceil(d.numTets/64))}if(a&&(d.numSurfFaces>0||d.numSurfEdges>0)){let g=this.ensureSelfContactBound(d);if(c!=="none"){let h=c==="retry"?d.bgDatPinSweepVtRetry:d.bgDatPinSweepVtFinal,v=c==="retry"?d.bgDatPinSweepEeRetry:d.bgDatPinSweepEeFinal;t.setPipeline(g.pDatPinSweepVt),t.setBindGroup(0,h),t.dispatchWorkgroupsIndirect(d.indirectArgs,i?96:0),t.setPipeline(g.pDatPinSweepEe),t.setBindGroup(0,v),t.dispatchWorkgroupsIndirect(d.indirectArgs,i?108:12),t.setPipeline(g.pDatPinSweepApply),t.setBindGroup(0,h),i?t.dispatchWorkgroupsIndirect(d.indirectArgs,48):t.dispatchWorkgroups(f)}t.setPipeline(g.pDatVt),t.setBindGroup(0,d.bgDatVt),t.dispatchWorkgroupsIndirect(d.indirectArgs,i?96:0),t.setPipeline(g.pDatEe),t.setBindGroup(0,d.bgDatEe),t.dispatchWorkgroupsIndirect(d.indirectArgs,i?108:12)}t.setPipeline(p.pDatCommit),t.setBindGroup(0,n?d.bgDatCommitIter:c==="retry"?d.bgDatCommitRetry:d.bgDatCommitInit),i?t.dispatchWorkgroupsIndirect(d.indirectArgs,48):t.dispatchWorkgroups(f),a&&s&&this.encodeConditionalDetect(t,!1)}encodeSubsteps(t,n,a,i=0,r=0,s=!0,o=!0,u=!0){let l=this.res,c=this.rigid&&this.rigid.bodyCount>0?this.rigid:null;if(!l&&!c||n<=0)return;this.advanceEncodeRetirementGeneration(t);let d=a.rigidIterations??a.iterations,p=Math.max(l?a.iterations:0,c?d:0);if(c){let q=this._rigidStepUniforms;q.dt=a.dt,q.gravity=a.gravity,q.initMode=a.initMode,q.frictionEps=a.frictionEps,q.bodyContactRadius=a.bodyContactRadius,q.bodyContactStiffness=a.bodyContactStiffness,q.datGamma=a.datGamma,q.sleepSpeedThreshold=a.sleepSpeedThreshold??.01,c.encodeStepUniforms(t,this.boundStageCopy,q,a.numAnalyticColliders,a.numNonPlaneColliders,l?l.numVerts:0)}if(!l&&c){let q=this.standaloneColliders,H=t.beginComputePass({label:"nedo-rigid-substeps"});for(let N=0;N<n;N++){c.encodePredictInPass(H),c.encodeDetectContactsInPass(H,q,a.numAnalyticColliders,a.numNonPlaneColliders);for(let L=0;L<d;L++)c.encodeBaseForcesInPass(H,q,a.numPlaneColliders,a.numNonPlaneColliders,L===0),c.encodeOptimizerIterationInPass(H,L===0);c.encodeFinalizeInPass(H)}H.end(),u&&c.encodeRingReadbackCopy(t,i,r);return}let f=l,g=this.core;this.encodeStepUniforms(t,a);let h=Math.ceil(f.numVerts/64),v=Math.ceil(f.numVerts/128),m=Math.ceil(f.numClothFaces/64),b=Math.ceil(f.numHinges/64),w=Math.ceil(f.numTets/64),y=Math.ceil(f.numGroups/64),_=Math.max(a.numSprings,a.numStitches),B=Math.ceil(_/64),S=Math.ceil(f.numVerts/32),C=Math.min(S,za),z=Math.ceil(S/za),F=a.selfContact&&(f.numSurfFaces>0||f.numSurfEdges>0),x=a.analyticSurfaceContact&&f.numSurfFaces>0&&a.numNonPlaneColliders>0,R=Math.ceil(f.numSurfFaces/64),M=a.refreshMode==="dat-exact",k=f.numClothFaces>0||f.numHinges>0?this.getClothP():null,D=f.numTets>0?this.getTetP():null,I=F?this.ensureSelfContactBound(f):null,W=this.triMeshes.length>0?this.getTriMeshP():null;s&&t.clearBuffer(f.diagU32,0,12),o&&t.clearBuffer(f.refreshFlag,8,4);let P=t.beginComputePass({label:"nedo-substeps"});for(let q=0;q<n;q++){if(c&&(c.encodePredictInPass(P),c.encodeDetectContactsInPass(P,f.analyticColliders,a.numAnalyticColliders,a.numNonPlaneColliders)),f.numBodies>0&&(this.hasValidBodyAabbs=!0,P.setPipeline(g.pReduceBodyAabbs),P.setBindGroup(0,f.bgReduceBodyAabbs),P.dispatchWorkgroups(f.numBodies),P.setPipeline(g.pCullBodyBroadphase),P.setBindGroup(0,f.bgCullBodyBroadphase),P.dispatchWorkgroups(Math.ceil(f.numBodies/64)),a.sleepingEnabled&&(P.setPipeline(g.pApplyBroadphaseWake),P.setBindGroup(0,f.bgApplyBroadphaseWake),P.dispatchWorkgroups(h))),P.setPipeline(g.pPredict),P.setBindGroup(0,f.bgPredict),P.dispatchWorkgroups(h),x){let H=this.ensureAnalyticSurfaceBound(f);P.setPipeline(H.pAnalyticSurfaceCullReset),P.setBindGroup(0,f.bgAnalyticSurfaceCull),P.dispatchWorkgroups(1),P.setPipeline(H.pAnalyticSurfaceCull),P.setBindGroup(0,f.bgAnalyticSurfaceCull),P.dispatchWorkgroups(R),P.setPipeline(H.pAnalyticSurfaceCullFinalize),P.setBindGroup(0,f.bgAnalyticSurfaceCull),P.dispatchWorkgroups(1)}if(F&&(!this.hasInitialSnapshot||!a.dat?(this.encodeConditionalDetect(P,!0),this.hasInitialSnapshot=!0):f.numBodies>1&&this.encodeConditionalDetect(P,!1)),a.dat){let H=F&&M?6:1;for(let N=0;N<H;N++){let L=F?N<H-1?"retry":"final":"none";this.encodeDatProject(P,!1,F,N>0,!1,M,a.tetInversionGuard,x,N===0,L)}F&&!M&&this.encodeConditionalDetect(P,!0)}for(let H=0;H<p;H++){let N=H<a.iterations,L=c!==null&&H<d;if(N){if(P.setPipeline(g.pVertexBase),P.setBindGroup(0,f.bgVertexBase),P.dispatchWorkgroups(h),x&&a.bodyContactStiffness>0){let J=this.ensureAnalyticSurfaceBound(f);P.setPipeline(J.pAnalyticSurfaceGrad),P.setBindGroup(0,f.bgAnalyticSurfaceGrad),P.dispatchWorkgroupsIndirect(f.surfColIndirect,0)}if(W)for(let J=0;J<this.triMeshes.length;J++){let X=this.triMeshes[J];X.enabled&&X.bindGroup&&(P.setPipeline(W.pBvhTriMesh),P.setBindGroup(0,X.bindGroup),P.dispatchWorkgroups(h))}k&&f.numClothFaces>0&&f.numHinges>0?(P.setPipeline(k.pClothStretch),P.setBindGroup(0,f.bgClothStretch),P.dispatchWorkgroups(m),P.setPipeline(k.pClothBend),P.setBindGroup(0,f.bgClothBend),P.dispatchWorkgroups(b),P.setPipeline(g.pGatherGradPair),P.setBindGroup(0,f.bgGatherClothPair),P.dispatchWorkgroups(h)):k&&(f.numClothFaces>0&&(P.setPipeline(k.pClothStretch),P.setBindGroup(0,f.bgClothStretch),P.dispatchWorkgroups(m),P.setPipeline(g.pGatherGrad),P.setBindGroup(0,f.bgGatherFace),P.dispatchWorkgroups(h)),f.numHinges>0&&(P.setPipeline(k.pClothBend),P.setBindGroup(0,f.bgClothBend),P.dispatchWorkgroups(b),P.setPipeline(g.pGatherGrad),P.setBindGroup(0,f.bgGatherHinge),P.dispatchWorkgroups(h))),D&&f.numTets>0&&(P.setPipeline(D.pTetSnh),P.setBindGroup(0,f.bgTet),P.dispatchWorkgroups(w),P.setPipeline(g.pGatherGrad),P.setBindGroup(0,f.bgGatherTet),P.dispatchWorkgroups(h)),_>0&&(P.setPipeline(g.pConstraints),P.setBindGroup(0,f.bgConstraints),P.dispatchWorkgroups(B)),I&&a.clothContactStiffness>0&&(P.setPipeline(I.pContactVt),P.setBindGroup(0,f.bgContactVt),P.dispatchWorkgroupsIndirect(f.indirectArgs,0),P.setPipeline(I.pContactEe),P.setBindGroup(0,f.bgContactEe),P.dispatchWorkgroupsIndirect(f.indirectArgs,12))}L?c.encodeBaseForcesInPass(P,f.analyticColliders,a.numPlaneColliders,a.numNonPlaneColliders,H===0):c&&N&&H===d&&c.encodeSyncShapesInPass(P),c&&(N||L)&&c.encodeDeformableCouplingInPass(P,f.posMass,f.candPin,f.vertProps,f.gradBuf,f.bodyRanges,f.numVerts),N&&(f.maxGroupSpan<=16384?(P.setPipeline(g.pNnReducePerGroup),P.setBindGroup(0,f.bgNnReduce),P.dispatchWorkgroups(f.numGroups)):(P.setPipeline(g.pNnReducePeak),P.setBindGroup(0,f.bgNnReduce),P.dispatchWorkgroups(v),P.setPipeline(g.pNnReduceSq),P.setBindGroup(0,f.bgNnReduce),P.dispatchWorkgroups(v),P.setPipeline(g.pNnReduceFinalize),P.setBindGroup(0,f.bgNnReduce),P.dispatchWorkgroups(y)),P.setPipeline(g.pNnEncode),P.setBindGroup(0,f.bgNnEncode),P.dispatchWorkgroups(C,z),P.setPipeline(g.pNnUpdate),P.setBindGroup(0,f.bgNnUpdate),P.dispatchWorkgroups(C,z),P.setPipeline(g.pNnScaleHead),P.setBindGroup(0,f.bgNnFinish),P.dispatchWorkgroups(f.numGroups),a.dat?this.encodeDatProject(P,!0,F,!1,!0,M,a.tetInversionGuard,x):(P.setPipeline(g.pNnProposeCommitNoDat),P.setBindGroup(0,f.bgNnProposeCommitNoDat),P.dispatchWorkgroups(h))),L&&c.encodeOptimizerIterationInPass(P,H===0)}P.setPipeline(g.pFinalize),P.setBindGroup(0,f.bgPredict),P.dispatchWorkgroups(h),c&&(a.sleepingEnabled&&f.numVerts>0&&(c.shapeCount>0||c.attachmentCount>0)&&c.encodeWakeDeformablesInPass(P,f.candPin,f.vertProps,f.bodyRanges,f.wakeSticky,f.numVerts),c.encodeFinalizeInPass(P))}s&&this.encodeRenderExportInPass(P,!1),P.end(),c&&u&&c.encodeRingReadbackCopy(t,i,r)}encodeRenderExportInPass(t,n=!1){let a=this.res,i=this.core,r=Math.ceil(a.numVerts/64),s=Math.ceil(Math.max(a.numSurfFaces,a.numTets)/64),o=n?a.bgExportForce:a.bgExport;t.setPipeline(i.pExportPack),t.setBindGroup(0,o),t.dispatchWorkgroups(r),s>0&&(t.setPipeline(i.pExportNormals),t.setBindGroup(0,o),t.dispatchWorkgroups(s)),t.setPipeline(i.pExportNormalize),t.setBindGroup(0,o),t.dispatchWorkgroups(r)}encodeRenderExport(t,n=!0){if(!this.res)return;t.clearBuffer(this.res.diagU32,0,12);let a=t.beginComputePass({label:"nedo-render-export"});this.encodeRenderExportInPass(a,n),a.end()}encodeBodyAabbsCopyIfIdle(t){if(this.disposed||this.bodyAabbsPollInFlight||!this.hasValidBodyAabbs||!this.res||this.res.numBodies<=0)return null;let n=this.res,a=n.numBodies*32,i=Cn(a);return(!this.bodyAabbsStagingBuf||this.bodyAabbsStagingSize<i)&&(this.bodyAabbsStagingBuf&&this.bodyAabbsStagingBuf.destroy(),this.bodyAabbsStagingSize=Math.max(i,this.bodyAabbsStagingSize*2),this.bodyAabbsStagingBuf=this.device.createBuffer({label:"nedo-body-aabbs-staging",size:this.bodyAabbsStagingSize,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})),this.bodyAabbsPollInFlight=!0,t.copyBufferToBuffer(n.bodyAabbs,0,this.bodyAabbsStagingBuf,0,a),this.bodyAabbsMetaScratch.numBodies=n.numBodies,this.bodyAabbsMetaScratch.bodyIds=n.bodyIds,this.bodyAabbsMetaScratch.topologyEpoch=this.topologyEpoch,this.bodyAabbsMetaScratch}finishBodyAabbsPollAsync(t,n){let a=this.bodyAabbsStagingBuf;if(!a){this.bodyAabbsPollInFlight=!1;return}let i=t.numBodies,r=t.bodyIds,s=t.topologyEpoch,o=i*32;a.mapAsync(GPUMapMode.READ,0,o).then(()=>{if(this.disposed){a.unmap(),a.destroy(),this.bodyAabbsStagingBuf=null,this.bodyAabbsPollInFlight=!1;return}if(this.topologyEpoch!==s){a.unmap(),this.bodyAabbsPollInFlight=!1;return}let u=a.getMappedRange(0,o),l=new Float32Array(u),c=new Uint32Array(u);this.bodyAabbsOutScratch.length<i*6&&(this.bodyAabbsOutScratch=new Float32Array(Math.max(i*6,384))),this.bodyAabbsValidScratch.length<i&&(this.bodyAabbsValidScratch=new Uint8Array(Math.max(i,64)));let d=this.bodyAabbsOutScratch,p=this.bodyAabbsValidScratch;for(let f=0;f<i;f++){let g=f*8,h=f*6,v=c[g+3];p[f]=v&1?0:1,d[h]=l[g],d[h+1]=l[g+1],d[h+2]=l[g+2],d[h+3]=l[g+4],d[h+4]=l[g+5],d[h+5]=l[g+6]}a.unmap(),this.bodyAabbsPollInFlight=!1,n(r,d,p,i)}).catch(()=>{this.bodyAabbsPollInFlight=!1})}async readPackedBufferRange(t,n,a,i){if(a<=0)return i??new Float32Array;let r=this.device,s=Cn(a),o,u=!1;!this.readbackStagingBusy&&!this.disposed?((!this.readbackStagingBuf||this.readbackStagingSize<s)&&(this.readbackStagingBuf&&this.readbackStagingBuf.destroy(),this.readbackStagingSize=Math.max(s,this.readbackStagingSize*2),this.readbackStagingBuf=r.createBuffer({label:"nedo-readback-staging",size:this.readbackStagingSize,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})),o=this.readbackStagingBuf,this.readbackStagingBusy=!0):(u=!0,o=r.createBuffer({label:"nedo-readback-tmp",size:s,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}));try{let l=r.createCommandEncoder({label:"nedo-readback"});l.copyBufferToBuffer(t,n,o,0,a),r.queue.submit([l.finish()]),await o.mapAsync(GPUMapMode.READ,0,a);let c=new Float32Array(o.getMappedRange(0,a)),d=i&&i.length>=a/4?i:new Float32Array(a/4);return d.set(c),o.unmap(),d}finally{u?o.destroy():(this.readbackStagingBusy=!1,this.disposed&&(o.destroy(),this.readbackStagingBuf=null))}}async readBodyPositions(t,n,a){return this.res?this.readPackedBufferRange(this.res.packedPos,t*12,n*12,a):a??new Float32Array}async readBodyPositionsFromPosMass(t,n,a){if(!this.res)return a??new Float32Array;let i=await this.readPackedBufferRange(this.res.posMass,t*16,n*16),r=a&&a.length>=n*3?a:new Float32Array(n*3);for(let s=0;s<n;s++)r[s*3]=i[s*4],r[s*3+1]=i[s*4+1],r[s*3+2]=i[s*4+2];return r}async readBodyVelocities(t,n,a){if(!this.res)return a??new Float32Array;let i=await this.readPackedBufferRange(this.res.velCurr,t*16,n*16),r=a&&a.length>=n*3?a:new Float32Array(n*3);for(let s=0;s<n;s++)r[s*3]=i[s*4],r[s*3+1]=i[s*4+1],r[s*3+2]=i[s*4+2];return r}ensureTelemetryBound(t){let n=this.getTelemetryP();return t.bgTelemetry||=this.device.createBindGroup({layout:n.pBodyTelemetry.getBindGroupLayout(0),entries:[t.uTelemetry,t.bodyRanges,t.posMass,t.velCurr,t.vertProps,t.analyticColliders,t.telemetryOut,t.wakeSticky,t.candPin].map((a,i)=>({binding:i,resource:{buffer:a}}))}),n}encodeTelemetryPass(t,n,a,i){let r=this.res;if(!r||r.numBodies<=0)return;let s=this.ensureTelemetryBound(r),o=this._u32Scratch,u=this._f32Scratch;o[0]=r.numBodies,o[1]=n,u[2]=a,u[3]=i,this.stageCopy(t,r.uTelemetry,0,o,16);let l=t.beginComputePass({label:"nedo-body-telemetry"});l.setPipeline(s.pBodyTelemetry),l.setBindGroup(0,r.bgTelemetry),l.dispatchWorkgroups(r.numBodies),l.end()}async readBodyTelemetry(t,n,a){if(!this.res||this.res.numBodies<=0)return[];let i=this.res,r=this.device,s=i.numBodies,o=i.bodyIds,u=s*80,l=Cn(u),c,d=!1;!this.telemetryStagingBusy&&!this.disposed?((!this.telemetryStagingBuf||this.telemetryStagingSize<l)&&(this.telemetryStagingBuf&&this.telemetryStagingBuf.destroy(),this.telemetryStagingSize=Math.max(l,this.telemetryStagingSize*2),this.telemetryStagingBuf=r.createBuffer({label:"nedo-telemetry-staging",size:this.telemetryStagingSize,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})),c=this.telemetryStagingBuf,this.telemetryStagingBusy=!0):(d=!0,c=r.createBuffer({label:"nedo-telemetry-tmp",size:l,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}));try{let p=r.createCommandEncoder({label:"nedo-telemetry-read"});this.encodeTelemetryPass(p,t,n,a),p.copyBufferToBuffer(i.telemetryOut,0,c,0,u),r.queue.submit([p.finish()]),await c.mapAsync(GPUMapMode.READ,0,u);let f=new Float32Array(c.getMappedRange(0,u)),g=[];for(let h=0;h<s;h++){let v=h*20;g.push({bodyId:o[h],centerOfMass:[f[v],f[v+1],f[v+2]],totalMass:f[v+3],meanVelocity:[f[v+4],f[v+5],f[v+6]],kineticEnergy:f[v+7],aabbMin:[f[v+8],f[v+9],f[v+10]],maxSpeed:f[v+11],aabbMax:[f[v+12],f[v+13],f[v+14]],totalContactLoad:f[v+15],contactVertexCount:Math.round(f[v+16]),groundedMassFraction:f[v+17]})}return c.unmap(),g}finally{d?c.destroy():(this.telemetryStagingBusy=!1,this.disposed&&(c.destroy(),this.telemetryStagingBuf=null))}}pollBodyMaxSpeedsAsync(t){if(this.disposed||this.sleepPollInFlight||!this.res||this.res.numBodies<=0)return!1;let n=this.res,a=this.device,i=n.numBodies,r=i*80,s=Cn(r);(!this.sleepPollBuf||this.sleepPollSize<s)&&(this.sleepPollBuf&&this.sleepPollBuf.destroy(),this.sleepPollSize=Math.max(s,this.sleepPollSize*2),this.sleepPollBuf=a.createBuffer({label:"nedo-sleep-poll",size:this.sleepPollSize,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}));let o=this.sleepPollBuf,u=this.topologyEpoch;this.sleepPollInFlight=!0;let l=a.createCommandEncoder({label:"nedo-sleep-poll"});return this.encodeTelemetryPass(l,0,0,-1),l.copyBufferToBuffer(n.telemetryOut,0,o,0,r),a.queue.submit([l.finish()]),o.mapAsync(GPUMapMode.READ,0,r).then(()=>{if(this.disposed){o.unmap(),o.destroy(),this.sleepPollBuf=null,this.sleepPollInFlight=!1;return}if(this.topologyEpoch!==u){o.unmap(),this.sleepPollInFlight=!1;return}let c=new Float32Array(o.getMappedRange(0,r));this.sleepSpeedsScratch.length<i&&(this.sleepSpeedsScratch=new Float32Array(Math.max(i,64)),this.sleepWokeScratch=new Uint8Array(Math.max(i,64)));let d=this.sleepSpeedsScratch.subarray(0,i),p=this.sleepWokeScratch.subarray(0,i);for(let f=0;f<i;f++)d[f]=c[f*20+11],p[f]=+(c[f*20+18]>.5);o.unmap(),this.sleepPollInFlight=!1,t(d,p)}).catch(()=>{this.sleepPollInFlight=!1}),!0}async readDiagnostics(){if(!this.res)return{activeVtPairs:0,activeEePairs:0,vtOverflow:0,eeOverflow:0,vtCapacity:0,eeCapacity:0,colliderCullOverflow:0,invertedTetCount:0,maxSpeed:0,groupGradRms:[],groupLogScale:[],nanDetected:!1};let t=this.res,n=this.device,a=t.numGroups*16,i=48+a,r=Cn(i),s,o=!1;!this.diagStagingBusy&&!this.disposed?((!this.diagStagingBuf||this.diagStagingSize<r)&&(this.diagStagingBuf&&this.diagStagingBuf.destroy(),this.diagStagingSize=Math.max(r,this.diagStagingSize*2),this.diagStagingBuf=n.createBuffer({label:"nedo-diag-staging",size:this.diagStagingSize,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})),s=this.diagStagingBuf,this.diagStagingBusy=!0):(o=!0,s=n.createBuffer({label:"nedo-diag-readback",size:r,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}));try{let u=n.createCommandEncoder({label:"nedo-diag-copy"});u.copyBufferToBuffer(t.counters,0,s,0,16),u.copyBufferToBuffer(t.diagU32,0,s,16,16),u.copyBufferToBuffer(t.refreshFlag,0,s,32,16),u.copyBufferToBuffer(t.groupState,0,s,48,a),n.queue.submit([u.finish()]),await s.mapAsync(GPUMapMode.READ,0,i);let l=s.getMappedRange(0,i),c=new Uint32Array(l),d=new Float32Array(l),p=Math.min(c[0],t.vtCap),f=Math.min(c[1],t.eeCap),g=c[2],h=c[3],v=c[4],m=d[5],b=c[6]!==0,w=c[10],y=[],_=[];for(let B=0;B<t.numGroups;B++){let S=12+B*4;_.push([d[S],d[S+1],d[S+2]]),y.push(d[S+3])}return s.unmap(),{activeVtPairs:p,activeEePairs:f,vtOverflow:g,eeOverflow:h,vtCapacity:t.vtCap,eeCapacity:t.eeCap,colliderCullOverflow:w,invertedTetCount:v,maxSpeed:m,groupGradRms:y,groupLogScale:_,nanDetected:b}}finally{o?s.destroy():(this.diagStagingBusy=!1,this.disposed&&(s.destroy(),this.diagStagingBuf=null))}}clearTopology(){if(!this.res)return;let t=this.res;this.res=null,this.hasInitialSnapshot=!1,this.hasValidBodyAabbs=!1,this.topologyEpoch=this.topologyEpoch+1>>>0;for(let n of t.allBuffers)this.retiredBuffers.push(n);if(this.retiredBuffers.length>0){let n=this.retiredBuffers;this.retiredBuffers=[],this.device.queue.onSubmittedWorkDone().then(()=>{for(let a of n)a.destroy()})}}destroyTopology(){if(this.res){for(let t of this.res.allBuffers)t.destroy();this.res=null,this.hasInitialSnapshot=!1,this.hasValidBodyAabbs=!1,this.topologyEpoch=this.topologyEpoch+1>>>0}}dispose(){if(!this.disposed){this.disposed=!0,this.destroyTopology(),this.rigid&&=(this.rigid.dispose(),null),this.standaloneColliders&&=(this.standaloneColliders.destroy(),null);for(let t of this.encodeRetiredPrev)t.destroy();this.encodeRetiredPrev=[];for(let t of this.encodeRetiredCurr)t.destroy();this.encodeRetiredCurr=[],this.lastEncodeRetiredEncoder=null;for(let t of this.retiredBuffers)t.destroy();this.retiredBuffers=[],this.uploadArena.destroy(),this.overflowStagingBuf.destroy(),this.readbackStagingBuf&&!this.readbackStagingBusy&&this.readbackStagingBuf.destroy(),this.readbackStagingBuf=null,this.diagStagingBuf&&!this.diagStagingBusy&&this.diagStagingBuf.destroy(),this.diagStagingBuf=null,this.telemetryStagingBuf&&!this.telemetryStagingBusy&&this.telemetryStagingBuf.destroy(),this.telemetryStagingBuf=null,this.sleepPollBuf&&!this.sleepPollInFlight&&this.sleepPollBuf.destroy(),this.sleepPollBuf=null,this.bodyAabbsStagingBuf&&!this.bodyAabbsPollInFlight&&this.bodyAabbsStagingBuf.destroy(),this.bodyAabbsStagingBuf=null;for(let t of this.triMeshes)t.nodesBuf.destroy(),t.vertsBuf.destroy(),t.trisBuf.destroy(),t.uniformBuf.destroy();this.triMeshes=[],this.weightsBuf!==this.weightsFp32Buf&&this.weightsBuf.destroy(),this.weightsFp32Buf.destroy()}}};function Qn(e){if(!e)return[0,0,0,1];let t=Math.hypot(e[0],e[1],e[2],e[3]);return t>1e-12?[e[0]/t,e[1]/t,e[2]/t,e[3]/t]:[0,0,0,1]}function _r(e,t){let n=Math.hypot(t[0],t[1],t[2],t[3]),a=n>1e-12?t[0]/n:0,i=n>1e-12?t[1]/n:0,r=n>1e-12?t[2]/n:0,s=n>1e-12?t[3]/n:1;return e[0]===a&&e[1]===i&&e[2]===r&&e[3]===s?!1:(e[0]=a,e[1]=i,e[2]=r,e[3]=s,!0)}var $r=4096;function Di(e){let t=Math.hypot(e[0],e[1],e[2]);if(!(t>1e-12))throw new ye(`Expected non-zero normal vector, got [${e.join(", ")}].`);return[e[0]/t,e[1]/t,e[2]/t]}function lr(e,t){if(e===void 0)return 65535;if(!Number.isInteger(e)||e<0||e>65535)throw new ye(`${t} must be an integer in [0, 0xffff], got ${e}.`);return e&65535}function Yr(e,t){return(e&65535|(t&65535)<<16)>>>0}var Sr=0,Da=1,qa=2,Ia=3,qi=4,kl=1,Ss=32768,Bs=268435456,Cs=536870912;function Xr(e,t,n,a,i,r=!1,s=!1,o=!1){return((e?2147483648:0)|(t?1073741824:0)|(s?Cs:0)|(o?Bs:0)|(n&4095)<<16|(r?Ss:0)|(a&16383)<<1|(i?kl:0))>>>0}var Nn={iterations:10,scaleBy:"world",historyAtStepStart:"carry",contactStiffness:3e4,contactDamping:0,contactMargin:.0025,rigidContact:!0,contactDetectionMargin:.01,contactCapacity:4096},Ml={dat:!0,datGamma:.85,tetInversionGuard:!0,tetMinJacobian:.05,selfContact:!0,refreshMode:"dat-exact",queryRadius:.01,clothContactRadius:.002,clothContactStiffness:1e3,bodyContactRadius:.002,bodyContactStiffness:1e3,analyticSurfaceContact:!1,frictionEps:.01,edgeEps:1e-5,filterRings:1,restExclusionRadius:0,vtPairCapacity:65536,eePairCapacity:131072},Rl=class{device;backend;precision;fixedDt;ownsDevice;weights;rigidWeights;gpu;_simTime=0;_stepCount=0;_accumulator=0;_isDisposed=!1;_lastSubstepCount=0;_lastEncodeMs=0;_contactOverflowCount=0;_overflowStepToken=0;_consumedOverflowToken=-1;_rigidOverflowStepToken=0;_consumedRigidOverflowToken=-1;gravity;maxSubsteps;overloadPolicy;solverIterations;initialization;kinematicInterpolation;_lastNanEmittedStep=-1;tmInterpScratch=new Map;contact;rigidCfg;sleepingCfg;groupQuietTime=[];groupSleeping=[];groupWakeEpoch=[];sleepPollEpochs=new Uint32Array(8);sleepStepsSincePoll=0;gpuWakePendingSteps=0;nextId=1;bodies=[];bodyHandleMap=new WeakMap;analyticColliders=[];triMeshColliders=new Map;springs=[];springHandleMap=new WeakMap;movedSpringCount=0;stitches=[];rigidBodies=[];rigidHandleMap=new WeakMap;joints=[];attachments=[];topologyDirty=!1;rigidTopologyDirty=!1;rigidExtWrenchDirty=!1;extForceDirty=!1;materialDirty=!1;collidersDirty=!1;constraintsDirty=!1;filtersDirty=!1;bodyFlagsDirty=!1;renderExportStale=!1;patchOpsU32=new Uint32Array(2048);patchOpsF32=new Float32Array(this.patchOpsU32.buffer);pendingPatchCount=0;pendingPinSlot=new Map;pendingImpulseSlot=new Map;pendingMassSlot=new Map;pendingRangeImpulses=[];cpuState=null;cpuRigidScene=null;rigidExtWrenchScratch=new Float32Array;lastCpuGradRms=[];lastCpuLogScale=[];extForceScratch=new Float32Array(1024);vertPropsScratch=new Float32Array;clothMatScratch=new Float32Array;hingeMatScratch=new Float32Array;tetDataScratch=new Float32Array;bodyParamsScratch=new Float32Array;analyticScratch=new Float32Array(448);analyticScratchU32=new Uint32Array(this.analyticScratch.buffer);springScratch=new Float32Array(1024);springScratchU32=new Uint32Array(this.springScratch.buffer);stitchScratch=new Float32Array(512);stitchScratchU32=new Uint32Array(this.stitchScratch.buffer);_stepExportOpts={exportRender:!0};_stepInterpWindow={stepOffset:0,totalSteps:1,movedCols:!1,movedPins:!1,movedSprings:!1,isFirstBatch:!0,isLastBatch:!0};_gpuStepUniforms={dt:1/300,gravity:[0,-9.81,0],initMode:0,iterations:5,dat:!0,datGamma:.85,tetInversionGuard:!0,tetMinJacobian:.05,selfContact:!0,refreshMode:"dat-exact",queryRadius:.01,clothContactRadius:.002,clothContactStiffness:1e3,bodyContactRadius:.002,maxBodyContactRadius:.002,bodyContactStiffness:1e3,analyticSurfaceContact:!1,frictionEps:.01,edgeEps:1e-5,numAnalyticColliders:0,numPlaneColliders:0,numNonPlaneColliders:0,numSprings:0,numStitches:0,aabbPad:.06,sleepingEnabled:!1,sleepSpeedThreshold:.01,rigidIterations:10};sleepGroupMaxScratch=new Float32Array(8);sleepGroupForceScratch=new Uint8Array(8);sleepGroupEnabledScratch=new Uint8Array(8);wakeVisitedScratch=new Uint8Array(8);wakeQueueScratch=new Int32Array(8);packedSurfFaces3=new Uint32Array;packedSurfEdges=new Uint32Array;packedRestPos=new Float32Array;packedVertRestExcl=void 0;packedVertBodyIds=void 0;packedVertCount=0;packedNumGroups=1;packedClothFaceCount=0;packedHingeCount=0;packedTetCount=0;listeners=new Map;constructor(e,t,n,a,i,r,s,o=null){this.device=e,this.ownsDevice=t,this.backend=n,this.precision=a,this.weights=i,this.rigidWeights=o,this.fixedDt=r.fixedDt??1/300,this.maxSubsteps=r.maxSubsteps??6,this.overloadPolicy=r.overloadPolicy??"drop",this.solverIterations=r.solverIterations??5,this.initialization=r.initialization??"adaptive",this.kinematicInterpolation=r.kinematicInterpolation??!1,this.gravity=r.gravity?[r.gravity[0],r.gravity[1],r.gravity[2]]:[0,-9.81,0],this.contact={...Ml,...r.contact??{}};let u=typeof r.rigid=="object"&&r.rigid!==null?r.rigid:{};if(this.rigidCfg={iterations:u.iterations??Nn.iterations,scaleBy:u.scaleBy??Nn.scaleBy,historyAtStepStart:u.historyAtStepStart??Nn.historyAtStepStart,contactStiffness:u.contactStiffness??Nn.contactStiffness,contactDamping:u.contactDamping??Nn.contactDamping,contactMargin:u.contactMargin??Nn.contactMargin,rigidContact:u.rigidContact??Nn.rigidContact,contactDetectionMargin:u.contactDetectionMargin??Nn.contactDetectionMargin,contactCapacity:u.contactCapacity??Nn.contactCapacity},this.rigidCfg.iterations<1||this.rigidCfg.iterations>100)throw new ye(`rigid.iterations must be in [1, 100] (got ${this.rigidCfg.iterations}).`);if(!Number.isFinite(this.rigidCfg.contactDetectionMargin)||this.rigidCfg.contactDetectionMargin<0)throw new ye(`rigid.contactDetectionMargin must be finite and >= 0 (got ${this.rigidCfg.contactDetectionMargin}).`);if(!Number.isInteger(this.rigidCfg.contactCapacity)||this.rigidCfg.contactCapacity<1)throw new ye(`rigid.contactCapacity must be an integer >= 1 (got ${this.rigidCfg.contactCapacity}).`);if(this.sleepingCfg={enabled:r.sleeping?.enabled??!1,speedThreshold:r.sleeping?.speedThreshold??.01,quietTime:r.sleeping?.quietTime??.5},!(this.fixedDt>0)||!Number.isFinite(this.fixedDt))throw new ye(`fixedDt must be finite and > 0 (got ${this.fixedDt}).`);if(this.solverIterations<1||this.solverIterations>100)throw new ye(`solverIterations must be in [1, 100] (got ${this.solverIterations}).`);if(this.maxSubsteps<1)throw new ye(`maxSubsteps must be >= 1 (got ${this.maxSubsteps}).`);let l=this.contact;if(!Number.isFinite(l.bodyContactRadius)||l.bodyContactRadius<=0)throw new ye(`contact.bodyContactRadius must be finite and > 0 (got ${l.bodyContactRadius}).`);if(!Number.isFinite(l.clothContactRadius)||l.clothContactRadius<=0)throw new ye(`contact.clothContactRadius must be finite and > 0 (got ${l.clothContactRadius}).`);if(!Number.isFinite(l.queryRadius)||l.queryRadius<0)throw new ye(`contact.queryRadius must be finite and >= 0 (got ${l.queryRadius}).`);if(!Number.isFinite(l.bodyContactStiffness)||l.bodyContactStiffness<0)throw new ye(`contact.bodyContactStiffness must be finite and >= 0 (got ${l.bodyContactStiffness}).`);if(!Number.isFinite(l.clothContactStiffness)||l.clothContactStiffness<0)throw new ye(`contact.clothContactStiffness must be finite and >= 0 (got ${l.clothContactStiffness}).`);if(!Number.isFinite(l.frictionEps)||l.frictionEps<=0)throw new ye(`contact.frictionEps must be finite and > 0 (got ${l.frictionEps}).`);if(!Number.isFinite(l.edgeEps)||l.edgeEps<=0)throw new ye(`contact.edgeEps must be finite and > 0 (got ${l.edgeEps}).`);if(!Number.isFinite(l.datGamma)||l.datGamma<=0||l.datGamma>1)throw new ye(`contact.datGamma must be finite and in (0, 1] (got ${l.datGamma}).`);if(!Number.isFinite(l.tetMinJacobian)||l.tetMinJacobian<=0||l.tetMinJacobian>=1)throw new ye(`contact.tetMinJacobian must be finite and in (0, 1) (got ${l.tetMinJacobian}).`);if(!Number.isInteger(l.filterRings)||l.filterRings<0)throw new ye(`contact.filterRings must be an integer >= 0 (got ${l.filterRings}).`);if(!Number.isFinite(l.restExclusionRadius)||l.restExclusionRadius<0)throw new ye(`contact.restExclusionRadius must be finite and >= 0 (got ${l.restExclusionRadius}).`);if(!Number.isInteger(l.vtPairCapacity)||l.vtPairCapacity<1)throw new ye(`contact.vtPairCapacity must be an integer >= 1 (got ${l.vtPairCapacity}).`);if(!Number.isInteger(l.eePairCapacity)||l.eePairCapacity<1)throw new ye(`contact.eePairCapacity must be an integer >= 1 (got ${l.eePairCapacity}).`);if(!Number.isFinite(this.sleepingCfg.speedThreshold)||this.sleepingCfg.speedThreshold<0)throw new ye(`sleeping.speedThreshold must be finite and >= 0 (got ${this.sleepingCfg.speedThreshold}).`);if(!Number.isFinite(this.sleepingCfg.quietTime)||this.sleepingCfg.quietTime<0)throw new ye(`sleeping.quietTime must be finite and >= 0 (got ${this.sleepingCfg.quietTime}).`);this.gpu=s,e&&e.lost.then(c=>{this._isDisposed||this.emit("deviceLost",{reason:c.reason??"unknown",message:c.message||"WebGPU device lost."})})}get simTime(){return this._simTime}get stepCount(){return this._stepCount}get isDisposed(){return this._isDisposed}get _gpuBackend(){return this.gpu}_getBodyOffsets(e){this.ensureTopologyBuilt();let t=this.bodyHandleMap.get(e);if(!t||t.disposed)throw new ye("Body does not belong to this World or was disposed.");return{vertOffset:t.vertOffset,tetOffset:t.tetOffset,vertexCount:t.vertexCount,tetCount:t.tetTopo?.numTets??0}}_getBodyTetrahedra(e){let t=this.bodyHandleMap.get(e);return!t||t.disposed||!t.tetTopo?null:t.tetTopo.tets}_readBodyPositionsSync(e,t){this.ensureTopologyBuilt();let n=this.bodyHandleMap.get(e);if(!n||n.disposed)throw new ye("Body does not belong to this World or was disposed.");return this.cpuState?t.set(this.cpuState.positions.subarray(n.vertOffset*3,(n.vertOffset+n.vertexCount)*3)):t.set(n.positions),t}assertNotDisposed(){if(this._isDisposed)throw new ye("Cannot operate on a disposed World.")}on(e,t){let n=this.listeners.get(e);n||(n=new Set,this.listeners.set(e,n));let a=t;return n.add(a),()=>n.delete(a)}emit(e,t){let n=this.listeners.get(e);if(n)for(let a of n)a(t)}setGravity(e){this.assertNotDisposed(),this.gravity[0]=e[0],this.gravity[1]=e[1],this.gravity[2]=e[2],this.wakeAll()}isBodyRenderExportActive(e){return e.readbackStreamRefs>0?!0:e.explicitRenderExport?e.renderExport:e.embeddedSkinRefs>0&&e.directRenderRefs===0?!1:e.renderExport}flushRenderExportImmediate(e){if(!this.gpu||!this.device||!this.gpu.hasTopology||this.topologyDirty)return;if(e){this.syncDynamicStateToBackend(e),this.gpu.encodeRenderExport(e,!0),this.renderExportStale=!1;return}let t=this.device.createCommandEncoder({label:"nedo-refresh-export"});this.syncDynamicStateToBackend(t),this.gpu.encodeRenderExport(t,!0),this.device.queue.submit([t.finish()]),this.gpu.schedulePostSubmitTasks(),this.renderExportStale=!1}_ensureTopologyBuilt(){this.topologyDirty&&this.ensureTopologyBuilt()}_registerThreeBindingConsumer(e,t,n){let a=this.bodyHandleMap.get(e);if(!a||a.disposed)return;let i=this.isBodyRenderExportActive(a);t==="embedded"?a.embeddedSkinRefs++:a.directRenderRefs++;let r=this.isBodyRenderExportActive(a);r!==i&&(a.flagsDirty=!0,this.bodyFlagsDirty=!0,r&&a.hasLiveState&&this.flushRenderExportImmediate(n))}_unregisterThreeBindingConsumer(e,t,n){let a=this.bodyHandleMap.get(e);if(!a)return;let i=this.isBodyRenderExportActive(a);t==="embedded"?a.embeddedSkinRefs=Math.max(0,a.embeddedSkinRefs-1):a.directRenderRefs=Math.max(0,a.directRenderRefs-1),!a.disposed&&this.isBodyRenderExportActive(a)!==i&&(a.flagsDirty=!0,this.bodyFlagsDirty=!0,this.isBodyRenderExportActive(a)&&a.hasLiveState&&this.flushRenderExportImmediate(n))}_registerReadbackStreamConsumer(e,t){let n=this.bodyHandleMap.get(e);if(!n||n.disposed)return;let a=this.isBodyRenderExportActive(n);n.readbackStreamRefs++;let i=this.isBodyRenderExportActive(n);i!==a&&(n.flagsDirty=!0,this.bodyFlagsDirty=!0,i&&n.hasLiveState&&this.flushRenderExportImmediate(t))}_unregisterReadbackStreamConsumer(e){let t=this.bodyHandleMap.get(e);if(!t)return;let n=this.isBodyRenderExportActive(t);t.readbackStreamRefs=Math.max(0,t.readbackStreamRefs-1),!t.disposed&&this.isBodyRenderExportActive(t)!==n&&(t.flagsDirty=!0,this.bodyFlagsDirty=!0)}_consumeFrameSubsteps(e){if(this.assertNotDisposed(),!(e>0)||!Number.isFinite(e))return 0;let t=Math.min(e,.1);this._accumulator+=t;let n=Math.floor(this._accumulator/this.fixedDt);return n>this.maxSubsteps?(n=this.maxSubsteps,this.overloadPolicy==="drop"?this._accumulator=0:this._accumulator-=n*this.fixedDt):this._accumulator-=n*this.fixedDt,n===0&&(this._lastSubstepCount=0),n}_encodeStepIntoWithMonitoring(e,t,n){if(this.encodeStepInternal(e,t,void 0,n??null,!0),!this.gpu||!this.device)return()=>{};let a=this.gpu.hasTopology?this.gpu.encodeOverflowCopyIfIdle(e):null,i=this._overflowStepToken,r=this.rigidCfg.rigidContact&&this.rigidBodies.length>0?this.gpu.getRigidPipeline():null,s=r?r.encodeOverflowCopyIfIdle(e):null,o=this._rigidOverflowStepToken;return()=>{if(this.gpu&&!this._isDisposed&&(this.gpu.schedulePostSubmitTasks(),a&&this.gpu.finishOverflowPollAsync(a,(u,l,c,d,p)=>{p&&this.emitNanOnce(),(u>0||l>0)&&this.consumeOverflowIncident(i,u,l,c,d,p)}),r&&s&&r.finishOverflowPollAsync(s,(u,l,c,d)=>{this.consumeRigidOverflowIncident(o,u,l,c,d)}),this.sleepingCfg.enabled&&this.gpu.hasTopology&&(this.gpuWakePendingSteps>0&&(this.gpuWakePendingSteps=Math.max(0,this.gpuWakePendingSteps-t)),this.sleepStepsSincePoll+=t,this.sleepStepsSincePoll>=10))){let u=this.sleepStepsSincePoll*this.fixedDt,l=this.snapshotSleepPollEpochs();this.gpu.pollBodyMaxSpeedsAsync((c,d)=>{this.updateSleepFromBodySpeeds(c,u,d,l)})&&(this.sleepStepsSincePoll=0)}}}_stepAndSyncWebGPU(e,t){if(this.assertNotDisposed(),!this.gpu||!this.device||e<=0||this.bodies.length===0&&this.rigidBodies.length===0)return()=>{};if(this.allGroupsSleeping()){let u=this.device.createCommandEncoder({label:"nedo-step-and-sync-sleep"});return this.bodyFlagsDirty&&this.gpu.hasTopology&&this.syncDynamicStateToBackend(u),t(u),this.device.queue.submit([u.finish()]),this._stepCount+=e,this._simTime+=e*this.fixedDt,this._lastSubstepCount=0,this._lastEncodeMs=0,()=>{}}let n=this.hasMovedColliders(),a=this.hasMovedPins(),i=this.hasMovedSprings();e>1&&this.kinematicInterpolation&&(n||a||i)&&(n&&this.snapshotColliderInterpEndpoints(),i&&this.snapshotSpringInterpEndpoints());let r=0,s=e,o=()=>{};for(;s>0;){let u=Math.min(s,16),l=r===0,c=s===u,d=this._stepInterpWindow;d.stepOffset=r,d.totalSteps=e,d.movedCols=n,d.movedPins=a,d.movedSprings=i,d.isFirstBatch=l,d.isLastBatch=c;let p=this.device.createCommandEncoder({label:c?"nedo-step-and-sync":"nedo-world-step"});c?(o=this._encodeStepIntoWithMonitoring(p,u,d),t(p),this.device.queue.submit([p.finish()])):(this._stepExportOpts.exportRender=!1,this.encodeStepInternal(p,u,this._stepExportOpts,d,!1),this.device.queue.submit([p.finish()]),this.gpu.schedulePostSubmitTasks()),r+=u,s-=u}return o}syncCpuBodyFlags(e){if(!this.cpuState||!e.hasLiveState)return;let t=+!e.enabled,n=!e.enabled||this.sleepingCfg.enabled&&this.groupSleeping[e.solverGroup]?1:0,a=e.vertOffset+e.vertexCount;this.cpuState.inactive&&this.cpuState.inactive.fill(n,e.vertOffset,a),this.cpuState.disabled&&this.cpuState.disabled.fill(t,e.vertOffset,a),e.flagsDirty=!1}snapshotSleepPollEpochs(){let e=Math.max(this.packedNumGroups,this.groupWakeEpoch.length);this.sleepPollEpochs.length<e&&(this.sleepPollEpochs=new Uint32Array(Math.max(e,this.sleepPollEpochs.length*2)));for(let t=0;t<e;t++)this.sleepPollEpochs[t]=this.groupWakeEpoch[t]??0;return e}wakeAll(){let e=!1,t=Math.max(this.packedNumGroups,this.groupSleeping.length);for(;this.groupWakeEpoch.length<t;)this.groupWakeEpoch.push(0);for(let n=0;n<t;n++)this.groupWakeEpoch[n]=this.groupWakeEpoch[n]+1>>>0;for(let n=0;n<this.groupSleeping.length;n++)this.groupSleeping[n]&&(this.groupSleeping[n]=!1,e=!0),this.groupQuietTime[n]=0;if(this.sleepStepsSincePoll=0,e){for(let n=0;n<this.bodies.length;n++){let a=this.bodies[n];a.flagsDirty=!0,this.cpuState&&a.hasLiveState&&this.syncCpuBodyFlags(a)}this.bodyFlagsDirty=!0}}wakeGroup(e){if(e<0)return;if(this.stitches.length===0){for(;this.groupWakeEpoch.length<=e;)this.groupWakeEpoch.push(0);if(this.groupWakeEpoch[e]=this.groupWakeEpoch[e]+1>>>0,e<this.groupSleeping.length){let u=this.groupSleeping[e];if(this.groupSleeping[e]=!1,this.groupQuietTime[e]=0,u){for(let l=0;l<this.bodies.length;l++){let c=this.bodies[l];c.solverGroup===e&&(c.flagsDirty=!0,this.cpuState&&c.hasLiveState&&this.syncCpuBodyFlags(c))}this.bodyFlagsDirty=!0}}return}let t=Math.max(e,this.packedNumGroups-1,this.groupSleeping.length-1);for(let u=0;u<this.stitches.length;u++){let l=this.stitches[u];l.bodyA.solverGroup>t&&(t=l.bodyA.solverGroup),l.bodyB.solverGroup>t&&(t=l.bodyB.solverGroup)}let n=t+1;if(this.wakeVisitedScratch.length<n){let u=Math.max(n,this.wakeVisitedScratch.length*2);this.wakeVisitedScratch=new Uint8Array(u),this.wakeQueueScratch=new Int32Array(u)}let a=this.wakeVisitedScratch,i=this.wakeQueueScratch;a.fill(0,0,n);let r=0,s=0;for(a[e]=1,i[s++]=e;r<s;){let u=i[r++];for(let l=0;l<this.stitches.length;l++){let c=this.stitches[l];if(!c.enabled||c.stiffness<=0||!c.bodyA.enabled||!c.bodyB.enabled)continue;let d=c.bodyA.solverGroup,p=c.bodyB.solverGroup;d===u&&p>=0&&a[p]===0?(a[p]=1,i[s++]=p):p===u&&d>=0&&a[d]===0&&(a[d]=1,i[s++]=d)}}for(;this.groupWakeEpoch.length<n;)this.groupWakeEpoch.push(0);let o=!1;for(let u=0;u<s;u++){let l=i[u];this.groupWakeEpoch[l]=this.groupWakeEpoch[l]+1>>>0,l<this.groupSleeping.length&&(this.groupSleeping[l]&&(o=!0),this.groupSleeping[l]=!1,this.groupQuietTime[l]=0)}if(o){for(let u=0;u<this.bodies.length;u++){let l=this.bodies[u];l.solverGroup>=0&&l.solverGroup<n&&a[l.solverGroup]!==0&&(l.flagsDirty=!0,this.cpuState&&l.hasLiveState&&this.syncCpuBodyFlags(l))}this.bodyFlagsDirty=!0}}_getBodyStateEpoch(e){for(let t=0;t<this.bodies.length;t++)if(this.bodies[t].id===e)return this.bodies[t].stateEpoch;return 0}_isBodyAabbReady(e){for(let t=0;t<this.bodies.length;t++){let n=this.bodies[t];if(n.id===e)return n.enabled&&n.aabbGpuEpoch===n.stateEpoch}return!1}wakeCpuNeighborsOf(e){let t=this.cpuState;if(!t||!this.sleepingCfg.enabled||!e.hasLiveState)return;let n=t.positions,a=Math.max(this.contact.queryRadius,this.contact.bodyContactRadius)+.05,i=1/0,r=1/0,s=1/0,o=-1/0,u=-1/0,l=-1/0,c=e.vertOffset+e.vertexCount;for(let d=e.vertOffset;d<c;d++){let p=n[d*3],f=n[d*3+1],g=n[d*3+2];p<i&&(i=p),p>o&&(o=p),f<r&&(r=f),f>u&&(u=f),g<s&&(s=g),g>l&&(l=g)}i-=a,r-=a,s-=a,o+=a,u+=a,l+=a;for(let d=0;d<this.bodies.length;d++){let p=this.bodies[d];if(p===e||!p.enabled||!p.hasLiveState||!this.groupSleeping[p.solverGroup]||(p.collisionGroup&e.collisionMask)===0||(e.collisionGroup&p.collisionMask)===0)continue;let f=1/0,g=1/0,h=1/0,v=-1/0,m=-1/0,b=-1/0,w=p.vertOffset+p.vertexCount;for(let y=p.vertOffset;y<w;y++){let _=n[y*3],B=n[y*3+1],S=n[y*3+2];_<f&&(f=_),_>v&&(v=_),B<g&&(g=B),B>m&&(m=B),S<h&&(h=S),S>b&&(b=S)}v>=i&&f<=o&&m>=r&&g<=u&&b>=s&&h<=l&&this.wakeGroup(p.solverGroup)}}wakeCpuOverlappingBodies(){let e=this.cpuState,t=!!(this.cpuRigidScene&&this.cpuRigidScene.shapes.length>0),n=!!(this.cpuRigidScene&&this.cpuRigidScene.attachments.length>0);if(!e||!this.sleepingCfg.enabled||this.bodies.length<2&&!t&&!n)return;let a=!1;for(let h=0;h<this.bodies.length;h++){let v=this.bodies[h];if(v.enabled&&this.groupSleeping[v.solverGroup]){a=!0;break}}if(!a)return;let i=this.fixedDt,r=this.sleepingCfg.speedThreshold*this.sleepingCfg.speedThreshold,s=Math.max(1e-10,this.sleepingCfg.speedThreshold*i*(this.sleepingCfg.speedThreshold*i));if(n&&this.cpuRigidScene){let h=this.cpuRigidScene;for(let v=0;v<this.attachments.length;v++){let m=this.attachments[v];if(m.disposed||!m.enabled||m.stiffness<=0||!m.deformable.enabled||!this.groupSleeping[m.deformable.solverGroup])continue;let b=m.body.index;if(b<0||b>=h.numBodies)continue;let w=h.bodyPos[b*3],y=h.bodyPos[b*3+1],_=h.bodyPos[b*3+2],B=h.bodyPosPrev[b*3],S=h.bodyPosPrev[b*3+1],C=h.bodyPosPrev[b*3+2],z=h.bodyRot[b*4],F=h.bodyRot[b*4+1],x=h.bodyRot[b*4+2],R=h.bodyRot[b*4+3],M=h.bodyRotPrev[b*4],k=h.bodyRotPrev[b*4+1],D=h.bodyRotPrev[b*4+2],I=h.bodyRotPrev[b*4+3],W=m.localPoint[0],P=m.localPoint[1],q=m.localPoint[2],H=2*(F*q-x*P),N=2*(x*W-z*q),L=2*(z*P-F*W),J=W+R*H+(F*L-x*N),X=P+R*N+(x*H-z*L),A=q+R*L+(z*N-F*H),$=w+J,Y=y+X,Z=_+A,V=2*(k*q-D*P),T=2*(D*W-M*q),K=2*(M*P-k*W),G=B+W+I*V+(k*K-D*T),ee=S+P+I*T+(D*V-M*K),le=C+q+I*K+(M*T-k*V),oe=$-G,ne=Y-ee,re=Z-le,E=oe*oe+ne*ne+re*re>s;if(!E&&!h.bodyKinematic[b]){let O=h.bodyLinVel[b*3],j=h.bodyLinVel[b*3+1],te=h.bodyLinVel[b*3+2],ie=h.bodyAngVel[b*3],de=h.bodyAngVel[b*3+1],U=h.bodyAngVel[b*3+2],Q=O+(de*A-U*X),ae=j+(U*J-ie*A),se=te+(ie*X-de*J);E=Q*Q+ae*ae+se*se>r}E&&(this.wakeGroup(m.deformable.solverGroup),e.contactSnapshot=null)}a=!1;for(let v=0;v<this.bodies.length;v++){let m=this.bodies[v];if(m.enabled&&this.groupSleeping[m.solverGroup]){a=!0;break}}if(!a||this.bodies.length<2&&!t)return}let o=this.bodies.length,u=new Float32Array(o),l=new Float32Array(o),c=new Float32Array(o),d=new Float32Array(o),p=new Float32Array(o),f=new Float32Array(o),g=Math.max(this.contact.queryRadius,this.contact.bodyContactRadius,.02)+.03;for(let h=0;h<o;h++){let v=this.bodies[h];if(!v.enabled||!v.hasLiveState)continue;let m=1/0,b=1/0,w=1/0,y=-1/0,_=-1/0,B=-1/0,S=v.vertOffset,C=!!this.groupSleeping[v.solverGroup];for(let z=0;z<v.vertexCount;z++){let F=(S+z)*3,x=e.positions[F],R=e.positions[F+1],M=e.positions[F+2];if(x<m&&(m=x),R<b&&(b=R),M<w&&(w=M),x>y&&(y=x),R>_&&(_=R),M>B&&(B=M),!C){let k=x+e.velocities[F]*i,D=R+e.velocities[F+1]*i,I=M+e.velocities[F+2]*i;k<m&&(m=k),D<b&&(b=D),I<w&&(w=I),k>y&&(y=k),D>_&&(_=D),I>B&&(B=I)}}u[h]=m-g,l[h]=b-g,c[h]=w-g,d[h]=y+g,p[h]=_+g,f[h]=B+g}for(let h=0;h<o;h++){let v=this.bodies[h];if(!v.enabled||!v.hasLiveState||!this.groupSleeping[v.solverGroup])continue;let m=!1;for(let b=0;b<o;b++){if(b===h)continue;let w=this.bodies[b];if(w.enabled&&w.hasLiveState&&!this.groupSleeping[w.solverGroup]&&(v.collisionGroup&w.collisionMask)!==0&&(w.collisionGroup&v.collisionMask)!==0&&d[h]>=u[b]&&u[h]<=d[b]&&p[h]>=l[b]&&l[h]<=p[b]&&f[h]>=c[b]&&c[h]<=f[b]){this.wakeGroup(v.solverGroup),e.contactSnapshot=null,m=!0;break}}if(!m&&t&&this.cpuRigidScene){let b=this.cpuRigidScene;for(let w=0;w<b.shapes.length;w++){let y=b.shapes[w],_=y.bodyIndex,B=b.bodyCollisionGroup[_]??65535,S=b.bodyCollisionMask[_]??65535;if((v.collisionGroup&S)===0||(B&v.collisionMask)===0)continue;let C=b.bodyPos[_*3],z=b.bodyPos[_*3+1],F=b.bodyPos[_*3+2],x=b.bodyPosPrev[_*3],R=b.bodyPosPrev[_*3+1],M=b.bodyPosPrev[_*3+2],k=b.bodyRot[_*4],D=b.bodyRot[_*4+1],I=b.bodyRot[_*4+2],W=b.bodyRot[_*4+3],P=b.bodyRotPrev[_*4],q=b.bodyRotPrev[_*4+1],H=b.bodyRotPrev[_*4+2],N=b.bodyRotPrev[_*4+3],L=(C-x)*(C-x)+(z-R)*(z-R)+(F-M)*(F-M),J=Math.abs(k*P+D*q+I*H+W*N),X=b.bodyLinVel[_*3],A=b.bodyLinVel[_*3+1],$=b.bodyLinVel[_*3+2],Y=b.bodyAngVel[_*3],Z=b.bodyAngVel[_*3+1],V=b.bodyAngVel[_*3+2];if(!(L>s||J<.999999||!b.bodyKinematic[_]&&(X*X+A*A+$*$>r||Y*Y+Z*Z+V*V>1e-6)))continue;let T=y.localPos[0],K=y.localPos[1],G=y.localPos[2],ee=2*(D*G-I*K),le=2*(I*T-k*G),oe=2*(k*K-D*T),ne=C+T+W*ee+(D*oe-I*le),re=z+K+W*le+(I*ee-k*oe),E=F+G+W*oe+(k*le-D*ee),O=2*(q*G-H*K),j=2*(H*T-P*G),te=2*(P*K-q*T),ie=x+T+N*O+(q*te-H*j),de=R+K+N*j+(H*O-P*te),U=M+G+N*te+(P*j-q*O),Q=y.type===0?y.extents[0]:y.type===2?y.extents[0]+y.extents[1]:Math.hypot(y.extents[0],y.extents[1],y.extents[2]),ae=ne+X*i,se=re+A*i,fe=E+$*i,ge=Math.min(ie,ne,ae)-Q,ve=Math.min(de,re,se)-Q,ce=Math.min(U,E,fe)-Q,xe=Math.max(ie,ne,ae)+Q,we=Math.max(de,re,se)+Q,he=Math.max(U,E,fe)+Q;if(d[h]>=ge&&u[h]<=xe&&p[h]>=ve&&l[h]<=we&&f[h]>=ce&&c[h]<=he){this.wakeGroup(v.solverGroup),e.contactSnapshot=null;break}}}}}allGroupsSleeping(){if(!this.sleepingCfg.enabled||this.bodies.length===0||this.rigidBodies.length>0||this.topologyDirty||this.rigidTopologyDirty||this.gpuWakePendingSteps>0||this.extForceDirty||this.materialDirty||this.collidersDirty||this.constraintsDirty||this.filtersDirty||this.pendingPatchCount>0||this.pendingRangeImpulses.length>0)return!1;for(let t=0;t<this.bodies.length;t++)if(this.bodies[t].wakeNeighborsPending)return!1;for(let t=0;t<this.springs.length;t++){let n=this.springs[t];if(n.enabled&&n.body.enabled&&n.stiffness>0)return!1}if(this.groupSleeping.length===0)return!1;let e=!1;for(let t=0;t<this.bodies.length;t++){let n=this.bodies[t];if(n.enabled&&(e=!0,n.hasActiveExtForce||!this.groupSleeping[n.solverGroup]))return!1}return e}updateSleepFromBodySpeeds(e,t,n,a=-1){if(!this.sleepingCfg.enabled||this.bodies.length===0)return;let i=this.packedNumGroups;for(;this.groupSleeping.length<i;)this.groupSleeping.push(!1),this.groupQuietTime.push(0);for(;this.groupWakeEpoch.length<i;)this.groupWakeEpoch.push(0);this.sleepGroupMaxScratch.length<i&&(this.sleepGroupMaxScratch=new Float32Array(i),this.sleepGroupForceScratch=new Uint8Array(i),this.sleepGroupEnabledScratch=new Uint8Array(i));let r=this.sleepGroupMaxScratch,s=this.sleepGroupForceScratch,o=this.sleepGroupEnabledScratch;r.fill(0,0,i),s.fill(0,0,i),o.fill(0,0,i);for(let u=0;u<this.bodies.length;u++){let l=this.bodies[u];if(!l.enabled)continue;let c=l.solverGroup;o[c]=1,u<e.length&&e[u]>r[c]&&(r[c]=e[u]),(l.hasActiveExtForce||n&&u<n.length&&n[u]!==0)&&(s[c]=1)}for(let u=0;u<this.springs.length;u++){let l=this.springs[u];l.enabled&&l.body.enabled&&(s[l.body.solverGroup]=1)}if(!n&&this.cpuRigidScene&&this.attachments.length>0){let u=this.cpuRigidScene,l=this.sleepingCfg.speedThreshold*this.sleepingCfg.speedThreshold;for(let c=0;c<this.attachments.length;c++){let d=this.attachments[c];if(d.disposed||!d.enabled||d.stiffness<=0||!d.deformable.enabled)continue;let p=d.body.index;if(p<0||p>=u.numBodies)continue;let f=u.bodyLinVel[p*3],g=u.bodyLinVel[p*3+1],h=u.bodyLinVel[p*3+2],v=u.bodyAngVel[p*3],m=u.bodyAngVel[p*3+1],b=u.bodyAngVel[p*3+2],w=u.bodyRot[p*4],y=u.bodyRot[p*4+1],_=u.bodyRot[p*4+2],B=u.bodyRot[p*4+3],S=d.localPoint[0],C=d.localPoint[1],z=d.localPoint[2],F=2*(y*z-_*C),x=2*(_*S-w*z),R=2*(w*C-y*S),M=S+B*F+(y*R-_*x),k=C+B*x+(_*F-w*R),D=z+B*R+(w*x-y*F),I=f+(m*D-b*k),W=g+(b*M-v*D),P=h+(v*k-m*M);I*I+W*W+P*P>l&&(s[d.deformable.solverGroup]=1)}}if(this.stitches.length>0)for(let u=0;u<this.stitches.length;u++){let l=!1;for(let c=0;c<this.stitches.length;c++){let d=this.stitches[c];if(!d.enabled||d.stiffness<=0||!d.bodyA.enabled||!d.bodyB.enabled)continue;let p=d.bodyA.solverGroup,f=d.bodyB.solverGroup;if(p===f)continue;let g=Math.max(r[p],r[f]);r[p]<g&&(r[p]=g,l=!0),r[f]<g&&(r[f]=g,l=!0);let h=s[p]|s[f];s[p]!==h&&(s[p]=h,l=!0),s[f]!==h&&(s[f]=h,l=!0)}if(!l)break}for(let u=0;u<i;u++){if(!o[u]||a>=0&&(u>=a||this.groupWakeEpoch[u]!==this.sleepPollEpochs[u]))continue;let l=this.groupSleeping[u];if(s[u]||r[u]>this.sleepingCfg.speedThreshold?(this.groupQuietTime[u]=0,this.groupSleeping[u]=!1):(this.groupQuietTime[u]+=t,this.groupQuietTime[u]>=this.sleepingCfg.quietTime&&(this.groupSleeping[u]=!0)),this.groupSleeping[u]!==l){for(let c=0;c<this.bodies.length;c++){let d=this.bodies[c];d.solverGroup===u&&(d.flagsDirty=!0,this.cpuState&&d.hasLiveState&&this.syncCpuBodyFlags(d))}this.bodyFlagsDirty=!0}}}setSolverIterations(e){if(this.assertNotDisposed(),!Number.isInteger(e)||e<1||e>100)throw new ye(`solverIterations must be an integer in [1, 100] (got ${e}).`);this.solverIterations=e}growContactCapacities(e,t){if(this.assertNotDisposed(),!Number.isFinite(e)||e<1||!Number.isFinite(t)||t<1)throw new ye(`Contact capacities must be finite positive numbers (got vt=${e}, ee=${t}).`);let n=Math.max(this.contact.vtPairCapacity,Math.floor(e)),a=Math.max(this.contact.eePairCapacity,Math.floor(t));if(this.gpu){let i=this.gpu.getMaxPairCapacity(),r=Math.min(n,i),s=Math.min(a,i);return this.contact.vtPairCapacity=r,this.contact.eePairCapacity=s,this.gpu.hasTopology?this.gpu.growPairBuffers(r,s):{vtCapacity:r,eeCapacity:s}}return this.contact.vtPairCapacity=n,this.contact.eePairCapacity=a,{vtCapacity:n,eeCapacity:a}}allocPatchSlot(){let e=this.pendingPatchCount;if((e+1)*8>this.patchOpsU32.length){let t=new Uint32Array(this.patchOpsU32.length*2);t.set(this.patchOpsU32),this.patchOpsU32=t,this.patchOpsF32=new Float32Array(t.buffer)}return this.pendingPatchCount=e+1,e}queuePinPatch(e,t,n=0,a=0,i=0){let r=this.pendingPinSlot.get(e);r===void 0&&(r=this.allocPatchSlot(),this.pendingPinSlot.set(e,r));let s=r*8;this.patchOpsU32[s]=t,this.patchOpsU32[s+1]=e,this.patchOpsU32[s+2]=0,this.patchOpsU32[s+3]=0,this.patchOpsF32[s+4]=n,this.patchOpsF32[s+5]=a,this.patchOpsF32[s+6]=i,this.patchOpsF32[s+7]=0}queueImpulsePatch(e,t,n,a){let i=this.pendingImpulseSlot.get(e);if(i===void 0){i=this.allocPatchSlot(),this.pendingImpulseSlot.set(e,i);let r=i*8;this.patchOpsU32[r]=Ia,this.patchOpsU32[r+1]=e,this.patchOpsU32[r+2]=0,this.patchOpsU32[r+3]=0,this.patchOpsF32[r+4]=t,this.patchOpsF32[r+5]=n,this.patchOpsF32[r+6]=a,this.patchOpsF32[r+7]=0}else{let r=i*8;this.patchOpsF32[r+4]+=t,this.patchOpsF32[r+5]+=n,this.patchOpsF32[r+6]+=a}}queueMassPatch(e,t){let n=this.pendingMassSlot.get(e);n===void 0&&(n=this.allocPatchSlot(),this.pendingMassSlot.set(e,n));let a=n*8;this.patchOpsU32[a]=qi,this.patchOpsU32[a+1]=e,this.patchOpsU32[a+2]=0,this.patchOpsU32[a+3]=0,this.patchOpsF32[a+4]=0,this.patchOpsF32[a+5]=0,this.patchOpsF32[a+6]=0,this.patchOpsF32[a+7]=t}clearPendingPatches(){this.pendingPatchCount=0,this.pendingPinSlot.clear(),this.pendingImpulseSlot.clear(),this.pendingMassSlot.clear(),this.pendingRangeImpulses.length=0}purgePendingPatchesForBody(e){let t=e.vertOffset,n=t+e.vertexCount;if(this.pendingPatchCount>0){let a=0;this.pendingPinSlot.clear(),this.pendingImpulseSlot.clear(),this.pendingMassSlot.clear();for(let i=0;i<this.pendingPatchCount;i++){let r=i*8,s=this.patchOpsU32[r],o=this.patchOpsU32[r+1];if(!(o>=t&&o<n&&(s===Sr||s===Da||s===qa||s===Ia))){if(a!==i){let u=a*8;for(let l=0;l<8;l++)this.patchOpsU32[u+l]=this.patchOpsU32[r+l]}s===Sr||s===Da||s===qa?this.pendingPinSlot.set(o,a):s===Ia?this.pendingImpulseSlot.set(o,a):s===qi&&this.pendingMassSlot.set(o,a),a++}}this.pendingPatchCount=a}this.pendingRangeImpulses.length>0&&(this.pendingRangeImpulses=this.pendingRangeImpulses.filter(a=>a.body!==e))}flushPendingPatchesToEncoder(e){if(this.gpu&&this.gpu.hasTopology){this.pendingPatchCount>0&&this.gpu.encodeVertexPatches(e,this.patchOpsU32,this.pendingPatchCount);for(let t=0;t<this.pendingRangeImpulses.length;t++){let n=this.pendingRangeImpulses[t];!n.body.disposed&&n.body.hasLiveState&&this.gpu.encodeRangeImpulse(e,n.body.vertOffset,n.body.vertexCount,!0,n.dvx,n.dvy,n.dvz)}this.clearPendingPatches()}}flushPendingPatchesImmediate(){if(!this.gpu||!this.device||!this.gpu.hasTopology||this.pendingPatchCount===0&&this.pendingRangeImpulses.length===0)return;let e=this.device.createCommandEncoder({label:"nedo-flush-patches"});this.flushPendingPatchesToEncoder(e),this.device.queue.submit([e.finish()])}addCloth(e){if(this.assertNotDisposed(),this.bodies.length>=$r)throw new ye(`World supports at most ${$r} deformable bodies per instance (12-bit GPU body index).`);let t={...ra.cotton,...e.material??{}};Ba(t);let n=xi(e.positions,e.triangles,e.preserveRestCurvature??!1),a=n.numVertices,i=new Float32Array(e.positions),r=e.initialPositions?new Float32Array(e.initialPositions):new Float32Array(i),s=e.initialVelocities?new Float32Array(e.initialVelocities):new Float32Array(a*3);if(r.length!==a*3||s.length!==a*3)throw new ye("initialPositions/initialVelocities length must equal vertexCount * 3.");let o=new Float32Array(a);for(let p=0;p<a;p++)o[p]=n.vertexArea[p]*t.density;let u=new Uint8Array(a),l=new Float32Array(r);if(e.pinnedVertices)for(let p=0;p<e.pinnedVertices.length;p++){let f=e.pinnedVertices[p];if(f>=a)throw new ye(`Pinned vertex index ${f} out of bounds (< ${a}).`);u[f]=1}let c={id:this.nextId++,kind:"cloth",label:e.label,solverGroup:0,userSolverGroup:e.solverGroup,selfContact:e.selfContact??!0,restExclusionRadius:0,collisionGroup:lr(e.collisionGroup,"cloth.collisionGroup"),collisionMask:lr(e.collisionMask,"cloth.collisionMask"),vertexCount:a,vertOffset:0,tetOffset:0,enabled:e.enabled??!0,renderExport:e.renderExport??!0,explicitRenderExport:e.renderExport!==void 0,embeddedSkinRefs:0,directRenderRefs:0,readbackStreamRefs:0,flagsDirty:!1,wakeNeighborsPending:!1,stateEpoch:0,aabbGpuEpoch:-1,disposed:!1,hasLiveState:!1,extForceDirtyMin:1/0,extForceDirtyMax:-1,hasActiveExtForce:!1,restPositions:i,initialPositions:new Float32Array(r),positions:r,velocities:s,masses:o,pinned:u,pinTargets:l,prevPinTargets:new Float32Array(l),movedPins:new Uint32Array(a),pinMovedMark:new Uint8Array(a),pinCapturedOnGpu:new Uint8Array(a),movedPinCount:0,activeMovedPinCount:0,extForces:new Float32Array(a*3),clothTopo:n,clothMat:t};this.bodies.push(c),this.topologyDirty=!0;let d=this.createBodyHandle(c);return this.bodyHandleMap.set(d,c),d}addSoftBody(e){if(this.assertNotDisposed(),this.bodies.length>=$r)throw new ye(`World supports at most ${$r} deformable bodies per instance (12-bit GPU body index).`);let t={...Ta.rubber,...e.material??{}};Ca(t);let n=wi(e.positions,e.tetrahedra,e.fixInvertedRestTets??!1),a=n.numVertices,i=new Float32Array(e.positions),r=e.initialPositions?new Float32Array(e.initialPositions):new Float32Array(i),s=e.initialVelocities?new Float32Array(e.initialVelocities):new Float32Array(a*3);if(r.length!==a*3||s.length!==a*3)throw new ye("initialPositions/initialVelocities length must equal vertexCount * 3.");let o=new Float32Array(a);if(e.tetDensity){if(e.tetDensity.length!==n.numTets)throw new ye(`tetDensity length (${e.tetDensity.length}) must equal tetCount (${n.numTets}).`);for(let f=0;f<n.numTets;f++){let g=n.tetVolume[f]*e.tetDensity[f]*.25;o[n.tets[f*4]]+=g,o[n.tets[f*4+1]]+=g,o[n.tets[f*4+2]]+=g,o[n.tets[f*4+3]]+=g}}else for(let f=0;f<a;f++)o[f]=n.vertexVolume[f]*t.density;if(e.tetStiffnessScale&&e.tetStiffnessScale.length!==n.numTets)throw new ye(`tetStiffnessScale length (${e.tetStiffnessScale.length}) must equal tetCount (${n.numTets}).`);let u=e.restExclusionRadius??0;if(!Number.isFinite(u)||u<0)throw new ye(`softBody.restExclusionRadius must be finite and >= 0 (got ${u}).`);let l=new Uint8Array(a),c=new Float32Array(r);if(e.pinnedVertices)for(let f=0;f<e.pinnedVertices.length;f++){let g=e.pinnedVertices[f];if(g>=a)throw new ye(`Pinned vertex index ${g} out of bounds (< ${a}).`);l[g]=1}let d={id:this.nextId++,kind:"softbody",label:e.label,solverGroup:0,userSolverGroup:e.solverGroup,selfContact:e.selfContact??!0,restExclusionRadius:u,collisionGroup:lr(e.collisionGroup,"softBody.collisionGroup"),collisionMask:lr(e.collisionMask,"softBody.collisionMask"),vertexCount:a,vertOffset:0,tetOffset:0,enabled:e.enabled??!0,renderExport:e.renderExport??!0,explicitRenderExport:e.renderExport!==void 0,embeddedSkinRefs:0,directRenderRefs:0,readbackStreamRefs:0,flagsDirty:!1,wakeNeighborsPending:!1,stateEpoch:0,aabbGpuEpoch:-1,disposed:!1,hasLiveState:!1,extForceDirtyMin:1/0,extForceDirtyMax:-1,hasActiveExtForce:!1,restPositions:i,initialPositions:new Float32Array(r),positions:r,velocities:s,masses:o,pinned:l,pinTargets:c,prevPinTargets:new Float32Array(c),movedPins:new Uint32Array(a),pinMovedMark:new Uint8Array(a),pinCapturedOnGpu:new Uint8Array(a),movedPinCount:0,activeMovedPinCount:0,extForces:new Float32Array(a*3),tetTopo:n,tetMat:t,tetDensity:e.tetDensity?new Float32Array(e.tetDensity):void 0,tetStiffnessScale:e.tetStiffnessScale?new Float32Array(e.tetStiffnessScale):void 0};this.bodies.push(d),this.topologyDirty=!0;let p=this.createBodyHandle(d);return this.bodyHandleMap.set(p,d),p}createBodyHandle(e){let t=this,n={id:e.id,kind:e.kind,label:e.label,vertexCount:e.vertexCount,get solverGroup(){return e.solverGroup},get isDisposed(){return e.disposed||t._isDisposed},get isEnabled(){return e.enabled&&!e.disposed&&!t._isDisposed},setEnabled(a){if(!(e.disposed||t._isDisposed||e.enabled===a)){if(e.enabled=a,e.stateEpoch=e.stateEpoch+1>>>0,e.aabbGpuEpoch=-1,e.flagsDirty=!0,t.bodyFlagsDirty=!0,a)t.wakeGroup(e.solverGroup);else if(t.sleepingCfg.enabled){e.wakeNeighborsPending=!0,t.cpuState&&t.wakeCpuNeighborsOf(e);for(let i=0;i<t.stitches.length;i++){let r=t.stitches[i];!r.enabled||r.stiffness<=0||(r.bodyA===e&&r.bodyB.enabled?t.wakeGroup(r.bodyB.solverGroup):r.bodyB===e&&r.bodyA.enabled&&t.wakeGroup(r.bodyA.solverGroup))}}t.gpu?.invalidateContactSnapshot(),t.cpuState&&(t.cpuState.contactSnapshot=null,e.hasLiveState&&t.syncCpuBodyFlags(e))}},get isSleeping(){return t.sleepingCfg.enabled&&!!t.groupSleeping[e.solverGroup]},get renderExportEnabled(){return t.isBodyRenderExportActive(e)},setRenderExportEnabled(a){if(e.disposed||t._isDisposed)return;let i=t.isBodyRenderExportActive(e);e.renderExport=a,e.explicitRenderExport=!0;let r=t.isBodyRenderExportActive(e);r!==i&&(e.flagsDirty=!0,t.bodyFlagsDirty=!0,r&&e.hasLiveState&&t.flushRenderExportImmediate())},wake(){e.disposed||t._isDisposed||t.wakeGroup(e.solverGroup)},pinVertex(a,i,r){if(e.disposed||t._isDisposed)return;if(t.wakeGroup(e.solverGroup),a<0||a>=e.vertexCount)throw new ye(`pinVertex index ${a} out of bounds (< ${e.vertexCount}).`);let s=e.pinned[a]!==0,o=e.pinCapturedOnGpu[a]!==0,u=r?.teleport===!0;if(e.pinned[a]=1,i){if(e.pinTargets[a*3]=i[0],e.pinTargets[a*3+1]=i[1],e.pinTargets[a*3+2]=i[2],e.pinCapturedOnGpu[a]=0,t.kinematicInterpolation&&s&&!o&&!u){let l=e.pinMovedMark[a];l&1||(e.movedPins[e.movedPinCount++]=a),l&2||e.activeMovedPinCount++,e.pinMovedMark[a]=3}else if(e.pinMovedMark[a]&2&&(e.pinMovedMark[a]&=-3,e.activeMovedPinCount=Math.max(0,e.activeMovedPinCount-1)),e.prevPinTargets[a*3]=i[0],e.prevPinTargets[a*3+1]=i[1],e.prevPinTargets[a*3+2]=i[2],e.hasLiveState){if(t.gpu)t.queuePinPatch(e.vertOffset+a,Sr,i[0],i[1],i[2]);else if(t.cpuState){let l=e.vertOffset+a;t.cpuState.pinned[l]=1,t.cpuState.pinTargets[l*3]=i[0],t.cpuState.pinTargets[l*3+1]=i[1],t.cpuState.pinTargets[l*3+2]=i[2]}}}else if(e.hasLiveState){if(e.pinMovedMark[a]&2&&(e.pinMovedMark[a]&=-3,e.activeMovedPinCount=Math.max(0,e.activeMovedPinCount-1)),t.gpu)e.pinCapturedOnGpu[a]=1,t.queuePinPatch(e.vertOffset+a,Da);else if(t.cpuState){let l=e.vertOffset+a,c=t.cpuState.positions[l*3],d=t.cpuState.positions[l*3+1],p=t.cpuState.positions[l*3+2];e.pinTargets[a*3]=c,e.pinTargets[a*3+1]=d,e.pinTargets[a*3+2]=p,e.prevPinTargets[a*3]=c,e.prevPinTargets[a*3+1]=d,e.prevPinTargets[a*3+2]=p,t.cpuState.pinned[l]=1,t.cpuState.pinTargets[l*3]=c,t.cpuState.pinTargets[l*3+1]=d,t.cpuState.pinTargets[l*3+2]=p}}else e.pinMovedMark[a]&2&&(e.pinMovedMark[a]&=-3,e.activeMovedPinCount=Math.max(0,e.activeMovedPinCount-1)),e.pinCapturedOnGpu[a]=0,e.pinTargets[a*3]=e.positions[a*3],e.pinTargets[a*3+1]=e.positions[a*3+1],e.pinTargets[a*3+2]=e.positions[a*3+2],e.prevPinTargets[a*3]=e.positions[a*3],e.prevPinTargets[a*3+1]=e.positions[a*3+1],e.prevPinTargets[a*3+2]=e.positions[a*3+2]},unpinVertex(a){e.disposed||t._isDisposed||(t.wakeGroup(e.solverGroup),a<0||a>=e.vertexCount||(e.pinned[a]=0,e.pinMovedMark[a]&2&&(e.pinMovedMark[a]&=-3,e.activeMovedPinCount=Math.max(0,e.activeMovedPinCount-1)),e.pinCapturedOnGpu[a]=0,e.hasLiveState&&(t.gpu?t.queuePinPatch(e.vertOffset+a,qa):t.cpuState&&(t.cpuState.pinned[e.vertOffset+a]=0))))},setPinTargets(a,i,r){if(e.disposed||t._isDisposed)return;t.wakeGroup(e.solverGroup);let s=r?.teleport===!0;for(let o=0;o<a.length;o++){let u=a[o];if(u<0||u>=e.vertexCount||(u|0)!==u||o*3+2>=i.length)continue;let l=i[o*3],c=i[o*3+1],d=i[o*3+2],p=e.pinned[u]!==0,f=e.pinCapturedOnGpu[u]!==0;if(e.pinned[u]=1,e.pinCapturedOnGpu[u]=0,e.pinTargets[u*3]=l,e.pinTargets[u*3+1]=c,e.pinTargets[u*3+2]=d,t.kinematicInterpolation&&p&&!f&&!s){let g=e.pinMovedMark[u];g&1||(e.movedPins[e.movedPinCount++]=u),g&2||e.activeMovedPinCount++,e.pinMovedMark[u]=3}else if(e.pinMovedMark[u]&2&&(e.pinMovedMark[u]&=-3,e.activeMovedPinCount=Math.max(0,e.activeMovedPinCount-1)),e.prevPinTargets[u*3]=l,e.prevPinTargets[u*3+1]=c,e.prevPinTargets[u*3+2]=d,e.hasLiveState){if(t.gpu)t.queuePinPatch(e.vertOffset+u,Sr,l,c,d);else if(t.cpuState){let g=e.vertOffset+u;t.cpuState.pinned[g]=1,t.cpuState.pinTargets[g*3]=l,t.cpuState.pinTargets[g*3+1]=c,t.cpuState.pinTargets[g*3+2]=d}}}},applyForce(a,i){if(!(e.disposed||t._isDisposed)){if((a[0]!==0||a[1]!==0||a[2]!==0)&&(e.hasActiveExtForce=!0,t.wakeGroup(e.solverGroup)),i!==void 0){if(i<0||i>=e.vertexCount)throw new ye(`applyForce vertexIndex ${i} out of bounds.`);e.extForces[i*3]+=a[0],e.extForces[i*3+1]+=a[1],e.extForces[i*3+2]+=a[2],i<e.extForceDirtyMin&&(e.extForceDirtyMin=i),i>e.extForceDirtyMax&&(e.extForceDirtyMax=i)}else{let r=0;for(let o=0;o<e.vertexCount;o++)r+=e.masses[o];let s=r>0?1/r:1/e.vertexCount;for(let o=0;o<e.vertexCount;o++){let u=e.masses[o]*s;e.extForces[o*3]+=a[0]*u,e.extForces[o*3+1]+=a[1]*u,e.extForces[o*3+2]+=a[2]*u}e.extForceDirtyMin=0,e.extForceDirtyMax=e.vertexCount-1}t.extForceDirty=!0}},setExternalForces(a){if(e.disposed||t._isDisposed)return;let i=e.vertexCount*3;if(a.length<i)throw new ye(`setExternalForces expected Float32Array of length >= ${i}, got ${a.length}.`);e.extForces.set(a.subarray(0,i));let r=!1;for(let s=0;s<i;s++)if(a[s]!==0){r=!0;break}e.hasActiveExtForce=r,r&&t.wakeGroup(e.solverGroup),e.extForceDirtyMin=0,e.extForceDirtyMax=e.vertexCount-1,t.extForceDirty=!0},setVertexForces(a,i){if(e.disposed||t._isDisposed)return;let r=a.length;if(r===0)return;if(i.length<r*3)throw new ye(`setVertexForces expected forces length >= ${r*3}, got ${i.length}.`);let s=!1;for(let o=0;o<r;o++){let u=a[o];if(u<0||u>=e.vertexCount)throw new ye(`setVertexForces vertexIndex ${u} out of bounds.`);let l=i[o*3],c=i[o*3+1],d=i[o*3+2];e.extForces[u*3]=l,e.extForces[u*3+1]=c,e.extForces[u*3+2]=d,(l!==0||c!==0||d!==0)&&(s=!0),u<e.extForceDirtyMin&&(e.extForceDirtyMin=u),u>e.extForceDirtyMax&&(e.extForceDirtyMax=u)}if(s)e.hasActiveExtForce=!0,t.wakeGroup(e.solverGroup);else if(e.hasActiveExtForce){let o=!1;for(let u=0;u<e.extForces.length;u++)if(e.extForces[u]!==0){o=!0;break}e.hasActiveExtForce=o}t.extForceDirty=!0},applyImpulse(a,i){if(!(e.disposed||t._isDisposed)){if(i!==void 0&&(i<0||i>=e.vertexCount))throw new ye(`applyImpulse vertexIndex ${i} out of bounds.`);if(a[0]!==0||a[1]!==0||a[2]!==0)if(t.wakeGroup(e.solverGroup),i!==void 0){let r=1/Math.max(e.masses[i],1e-12),s=a[0]*r,o=a[1]*r,u=a[2]*r;if(e.hasLiveState){if(t.gpu)t.queueImpulsePatch(e.vertOffset+i,s,o,u);else if(t.cpuState){let l=(e.vertOffset+i)*3;t.cpuState.velocities[l]+=s,t.cpuState.velocities[l+1]+=o,t.cpuState.velocities[l+2]+=u,e.velocities[i*3]=t.cpuState.velocities[l],e.velocities[i*3+1]=t.cpuState.velocities[l+1],e.velocities[i*3+2]=t.cpuState.velocities[l+2]}}else e.velocities[i*3]+=s,e.velocities[i*3+1]+=o,e.velocities[i*3+2]+=u}else{let r=0;for(let c=0;c<e.vertexCount;c++)r+=e.masses[c];let s=1/Math.max(r,1e-12),o=a[0]*s,u=a[1]*s,l=a[2]*s;if(e.hasLiveState){if(t.gpu)t.pendingRangeImpulses.push({body:e,dvx:o,dvy:u,dvz:l});else if(t.cpuState)for(let c=0;c<e.vertexCount;c++){if(e.pinned[c])continue;let d=(e.vertOffset+c)*3;t.cpuState.velocities[d]+=o,t.cpuState.velocities[d+1]+=u,t.cpuState.velocities[d+2]+=l,e.velocities[c*3]=t.cpuState.velocities[d],e.velocities[c*3+1]=t.cpuState.velocities[d+1],e.velocities[c*3+2]=t.cpuState.velocities[d+2]}}else for(let c=0;c<e.vertexCount;c++)e.pinned[c]||(e.velocities[c*3]+=o,e.velocities[c*3+1]+=u,e.velocities[c*3+2]+=l)}}},clearForces(){e.disposed||t._isDisposed||(e.extForces.fill(0),e.hasActiveExtForce=!1,e.extForceDirtyMin=0,e.extForceDirtyMax=e.vertexCount-1,t.extForceDirty=!0)},grab(a,i,r=500){if(e.disposed||t._isDisposed)throw new ye("Cannot grab a disposed body.");let s=typeof r=="number"?{stiffness:r}:r,o=typeof a=="number"?{body:n,vertexIndex:a,radius:s.radius,target:i,stiffness:s.stiffness??500,maxForce:s.maxForce,damping:s.damping}:{body:n,vertices:a.vertices,weights:a.weights,target:i,stiffness:s.stiffness??500,maxForce:s.maxForce,damping:s.damping},u=t.addSpring(o);return{id:u.id,setTarget:(l,c)=>u.setTarget(l,c),setStiffness:l=>u.setStiffness(l),setMaxForce:l=>u.setMaxForce(l),setDamping:l=>u.setDamping(l),release:()=>u.dispose()}},getPositionBufferView(){if(e.disposed||t._isDisposed)throw new ye("Cannot access GPU buffers of a disposed body.");if(t.ensureTopologyBuilt(),!t.gpu)throw new ye("GPU buffers are unavailable in cpu-ref backend.");return t.gpu.getPositionBufferSlice(e.vertOffset,e.vertexCount)},getNormalBufferView(){if(e.disposed||t._isDisposed)throw new ye("Cannot access GPU buffers of a disposed body.");if(t.ensureTopologyBuilt(),!t.gpu)throw new ye("GPU buffers are unavailable in cpu-ref backend.");return t.gpu.getNormalBufferSlice(e.vertOffset,e.vertexCount)},async readPositions(a){if(e.disposed||t._isDisposed)throw new ye("Cannot read positions of a disposed body.");if(t.ensureTopologyBuilt(),t.gpu){let r=!t.isBodyRenderExportActive(e)||t.renderExportStale||e.flagsDirty?await t.gpu.readBodyPositionsFromPosMass(e.vertOffset,e.vertexCount,a):await t.gpu.readBodyPositions(e.vertOffset,e.vertexCount,a);return e.positions.set(r.subarray(0,e.vertexCount*3)),r}let i=a&&a.length>=e.vertexCount*3?a:new Float32Array(e.vertexCount*3);return t.cpuState?i.set(t.cpuState.positions.subarray(e.vertOffset*3,(e.vertOffset+e.vertexCount)*3)):i.set(e.positions),i},async readVelocities(a){if(e.disposed||t._isDisposed)throw new ye("Cannot read velocities of a disposed body.");if(t.ensureTopologyBuilt(),t.gpu){t.flushPendingPatchesImmediate();let r=await t.gpu.readBodyVelocities(e.vertOffset,e.vertexCount,a);return e.velocities.set(r.subarray(0,e.vertexCount*3)),r}let i=a&&a.length>=e.vertexCount*3?a:new Float32Array(e.vertexCount*3);return t.cpuState?i.set(t.cpuState.velocities.subarray(e.vertOffset*3,(e.vertOffset+e.vertexCount)*3)):i.set(e.velocities),i},createReadbackStream(a={}){if(e.disposed||t._isDisposed)throw new ye("Cannot create readback stream for a disposed body.");let i=a.includeNormals??!1,r=a.includeVelocities??!1,s=Math.max(2,Math.min(4,a.ringSize??3)),o=e.vertexCount,u=o*12,l=o*16,c=t.isBodyRenderExportActive(e);e.readbackStreamRefs++;let d=t.isBodyRenderExportActive(e);d!==c&&(e.flagsDirty=!0,t.bodyFlagsDirty=!0,d&&e.hasLiveState&&t.flushRenderExportImmediate());let p=[],f=!1,g=!1,h=0,v=0,m=0,b=new Float32Array(o*3),w=r?new Float32Array(o*3):null,y=i?new Float32Array(o*3):null,_=B=>{if(p.length>0)return;let S=Math.max(16,u+3&-4),C=Math.max(16,l+3&-4);for(let z=0;z<s;z++)p.push({posBuf:B.createBuffer({label:`nedo-stream-pos-${e.id}-${z}`,size:S,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),velBuf:r?B.createBuffer({label:`nedo-stream-vel-${e.id}-${z}`,size:C,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}):null,normBuf:i?B.createBuffer({label:`nedo-stream-norm-${e.id}-${z}`,size:S,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}):null,busy:!1})};return{get completedSequence(){return v},get inFlight(){return g},scheduleReadback(B){if(f||e.disposed||t._isDisposed||g)return!1;if(!t.gpu||!t.device)return t.ensureTopologyBuilt(),t.cpuState?(b.set(t.cpuState.positions.subarray(e.vertOffset*3,(e.vertOffset+o)*3)),w&&w.set(t.cpuState.velocities.subarray(e.vertOffset*3,(e.vertOffset+o)*3))):(b.set(e.positions),w&&w.set(e.velocities)),v=++h,!0;t.ensureTopologyBuilt();let S=t.device,C=t.gpu.getPositionBufferSlice(e.vertOffset,o),z=i?t.gpu.getNormalBufferSlice(e.vertOffset,o):null,F=r?t.gpu.velCurrBuffer:null;_(S);let x=p.find(D=>!D.busy);if(!x)return!1;let R=++h;x.busy=!0,g=!0;let M=B??S.createCommandEncoder({label:"nedo-body-stream-readback"});M.copyBufferToBuffer(C.buffer,C.byteOffset,x.posBuf,0,u),F&&x.velBuf&&M.copyBufferToBuffer(F,e.vertOffset*16,x.velBuf,0,l),z&&x.normBuf&&M.copyBufferToBuffer(z.buffer,z.byteOffset,x.normBuf,0,u),B||S.queue.submit([M.finish()]);let k=()=>{if(f||t._isDisposed){f&&(x.posBuf.destroy(),x.velBuf?.destroy(),x.normBuf?.destroy()),x.busy=!1,g=!1;return}let D=[x.posBuf.mapAsync(GPUMapMode.READ,0,u)];F&&x.velBuf&&D.push(x.velBuf.mapAsync(GPUMapMode.READ,0,l)),z&&x.normBuf&&D.push(x.normBuf.mapAsync(GPUMapMode.READ,0,u)),Promise.all(D).then(()=>{if(f)x.posBuf.unmap(),x.velBuf?.unmap(),x.normBuf?.unmap(),x.posBuf.destroy(),x.velBuf?.destroy(),x.normBuf?.destroy(),x.busy=!1,g=!1;else{if(b.set(new Float32Array(x.posBuf.getMappedRange(0,u))),x.posBuf.unmap(),x.velBuf&&w&&F){let I=new Float32Array(x.velBuf.getMappedRange(0,l));for(let W=0;W<o;W++)w[W*3]=I[W*4],w[W*3+1]=I[W*4+1],w[W*3+2]=I[W*4+2];x.velBuf.unmap()}x.normBuf&&y&&z&&(y.set(new Float32Array(x.normBuf.getMappedRange(0,u))),x.normBuf.unmap()),R>v&&(v=R),x.busy=!1,g=!1}}).catch(()=>{f&&(x.posBuf.destroy(),x.velBuf?.destroy(),x.normBuf?.destroy()),x.busy=!1,g=!1})};return B?queueMicrotask(k):k(),!0},consumeLatest(B,S,C){return v<=m?!1:(B.set(b),S&&w&&S.set(w),C&&y&&C.set(y),m=v,!0)},dispose(){if(f)return;f=!0;let B=t.isBodyRenderExportActive(e);e.readbackStreamRefs=Math.max(0,e.readbackStreamRefs-1),!e.disposed&&t.isBodyRenderExportActive(e)!==B&&(e.flagsDirty=!0,t.bodyFlagsDirty=!0);for(let S of p)S.busy||(S.posBuf.destroy(),S.velBuf?.destroy(),S.normBuf?.destroy());p=[]}}},reset(a,i){if(!(e.disposed||t._isDisposed))if(e.stateEpoch=e.stateEpoch+1>>>0,e.aabbGpuEpoch=-1,t.sleepingCfg.enabled&&t.cpuState&&t.wakeCpuNeighborsOf(e),t.wakeGroup(e.solverGroup),e.positions.set(a??e.restPositions),i?e.velocities.set(i):e.velocities.fill(0),e.pinTargets.set(e.positions),e.prevPinTargets.set(e.positions),e.pinMovedMark.fill(0),e.pinCapturedOnGpu.fill(0),e.movedPinCount=0,e.activeMovedPinCount=0,e.extForces.fill(0),e.hasActiveExtForce=!1,e.extForceDirtyMin=1/0,e.extForceDirtyMax=-1,t.purgePendingPatchesForBody(e),!t.topologyDirty&&e.hasLiveState&&t.gpu&&t.gpu.hasTopology){t.flushPendingPatchesImmediate();let r=new Float32Array(e.vertexCount*4),s=new Float32Array(e.vertexCount*4),o=new Float32Array(e.vertexCount*4),u=new Float32Array(e.vertexCount*4),l=new Uint32Array(o.buffer),c=e.kind==="cloth"?null:new Uint8Array(e.vertexCount);if(c&&e.tetTopo)for(let f=0;f<e.tetTopo.surfaceVertexIds.length;f++)c[e.tetTopo.surfaceVertexIds[f]]=1;let d=t.bodies.indexOf(e);for(let f=0;f<e.vertexCount;f++){let g=e.positions[f*3],h=e.positions[f*3+1],v=e.positions[f*3+2];r[f*4]=g,r[f*4+1]=h,r[f*4+2]=v,r[f*4+3]=e.masses[f],s[f*4]=e.velocities[f*3],s[f*4+1]=e.velocities[f*3+1],s[f*4+2]=e.velocities[f*3+2],u[f*4]=g,u[f*4+1]=h,u[f*4+2]=v;let m=Xr(!c||c[f]!==0,e.selfContact,Math.max(0,d),e.solverGroup,e.pinned[f]!==0,!e.enabled,!e.enabled,!t.isBodyRenderExportActive(e));o[f*4]=g,o[f*4+1]=h,o[f*4+2]=v,l[f*4+3]=m}e.flagsDirty=!1,e.wakeNeighborsPending=!1,t.renderExportStale=!1;let p=Math.max(t.contact.queryRadius,t.contact.bodyContactRadius)+.05;t.sleepingCfg.enabled&&(t.gpuWakePendingSteps=Math.max(t.gpuWakePendingSteps,12),t.sleepStepsSincePoll=10),t.gpu.resetBodyState(e.vertOffset,e.vertexCount,e.solverGroup,r,s,o,u,d,t.sleepingCfg.enabled,p)}else if(!t.topologyDirty&&e.hasLiveState&&t.cpuState){let r=e.vertOffset*3;t.cpuState.positions.set(e.positions,r),t.cpuState.pinTargets.set(e.pinTargets,r),t.cpuState.velocities.set(e.velocities,r),t.cpuState.prevVelocities.set(e.velocities,r),t.cpuState.externalForces.fill(0,r,r+e.vertexCount*3),t.cpuState.history.lastGradient.fill(0,r,r+e.vertexCount*3),t.cpuState.history.lastUpdate.fill(0,r,r+e.vertexCount*3);let s=Math.log(t.weights.initialScale),o=e.solverGroup*3;t.cpuState.history.logScale[o]=s,t.cpuState.history.logScale[o+1]=s,t.cpuState.history.logScale[o+2]=s,t.cpuState.contactSnapshot=null}else e.hasLiveState=!1,t.topologyDirty=!0}};return e.kind==="cloth"?Object.defineProperties(n,Object.getOwnPropertyDescriptors({kind:"cloth",triangleCount:e.clothTopo.numFaces,get material(){return e.clothMat},setMaterial(a){if(e.disposed||t._isDisposed)return;t.wakeGroup(e.solverGroup);let i={...e.clothMat,...a};Ba(i);let r=i.density!==e.clothMat.density;if(e.clothMat=i,r){for(let s=0;s<e.vertexCount;s++)e.masses[s]=e.clothTopo.vertexArea[s]*i.density;if(e.hasLiveState)if(t.gpu)for(let s=0;s<e.vertexCount;s++)t.queueMassPatch(e.vertOffset+s,e.masses[s]);else t.cpuState&&t.cpuState.masses.set(e.masses,e.vertOffset)}t.materialDirty=!0}})):Object.defineProperties(n,Object.getOwnPropertyDescriptors({kind:"softbody",tetCount:e.tetTopo.numTets,surfaceTriangleCount:e.tetTopo.numSurfaceFaces,get material(){return e.tetMat},setMaterial(a){if(e.disposed||t._isDisposed)return;t.wakeGroup(e.solverGroup);let i={...e.tetMat,...a};Ca(i);let r=i.density!==e.tetMat.density&&!e.tetDensity;if(e.tetMat=i,r){for(let s=0;s<e.vertexCount;s++)e.masses[s]=e.tetTopo.vertexVolume[s]*i.density;if(e.hasLiveState)if(t.gpu)for(let s=0;s<e.vertexCount;s++)t.queueMassPatch(e.vertOffset+s,e.masses[s]);else t.cpuState&&t.cpuState.masses.set(e.masses,e.vertOffset)}t.materialDirty=!0}}))}removeBody(e){this.assertNotDisposed();let t=this.bodyHandleMap.get(e);if(t&&!t.disposed){t.disposed=!0,this.bodies=this.bodies.filter(n=>n!==t);for(let n=0;n<this.springs.length;n++){let a=this.springs[n];a.body===t&&(a.enabled=!1,a.moved&&(a.moved=!1,this.movedSpringCount=Math.max(0,this.movedSpringCount-1)))}this.springs=this.springs.filter(n=>n.body!==t);for(let n=0;n<this.stitches.length;n++){let a=this.stitches[n];(a.bodyA===t||a.bodyB===t)&&(a.enabled=!1)}if(this.stitches=this.stitches.filter(n=>n.bodyA!==t&&n.bodyB!==t),this.attachments.some(n=>n.deformable===t)){for(let n of this.attachments)n.deformable===t&&(n.disposed=!0);this.attachments=this.attachments.filter(n=>!n.disposed),this.markRigidTopologyDirty()}this.topologyDirty=!0,this.constraintsDirty=!0}}assertRigidEnabled(){if(!this.rigidWeights)throw new ye("Rigid body support is not enabled on this World. Pass `rigid: true` (or a `RigidOptions` object) to `createWorld()` to load NeDORigid weights.");return this.rigidWeights}addRigidBody(e={}){this.assertNotDisposed(),this.assertRigidEnabled();let t=e.shapes??[],n=[];for(let b=0;b<t.length;b++){let w=t[b],y=w.friction??.6,_=w.contactStiffness??this.rigidCfg.contactStiffness,B=w.contactDamping??this.rigidCfg.contactDamping,S=w.margin??this.rigidCfg.contactMargin;if(!Number.isFinite(y)||y<0)throw new ye(`Rigid shape[${b}] friction must be finite and >= 0.`);if(!Number.isFinite(_)||_<0||!Number.isFinite(B)||B<0||!Number.isFinite(S)||S<0)throw new ye(`Rigid shape[${b}] contact parameters must be finite and >= 0.`);let C=w.localPosition?[w.localPosition[0],w.localPosition[1],w.localPosition[2]]:[0,0,0],z=Qn(w.localRotation),F;if(w.type==="sphere"){if(!(w.radius>0)||!Number.isFinite(w.radius))throw new ye(`Rigid sphere shape[${b}] radius must be > 0.`);F=[w.radius,0,0]}else if(w.type==="box"){let[x,R,M]=w.halfExtents;if(!(x>0&&R>0&&M>0)||!Number.isFinite(x+R+M))throw new ye(`Rigid box shape[${b}] halfExtents must all be > 0.`);F=[x,R,M]}else{if(!(w.radius>0)||!(w.halfHeight>=0)||!Number.isFinite(w.radius+w.halfHeight))throw new ye(`Rigid capsule shape[${b}] radius must be > 0 and halfHeight >= 0.`);F=[w.radius,w.halfHeight,0]}n.push({type:w.type,localPos:C,localRot:z,extents:F,friction:y,ke:_,kd:B,margin:S})}let a=!!e.kinematic||e.mass===0,i=e.density??1e3;if(!a&&e.mass!==void 0&&(!(e.mass>0)||!Number.isFinite(e.mass)))throw new ye(`RigidBody mass must be > 0 (got ${e.mass}).`);if(!(i>0)||!Number.isFinite(i))throw new ye(`RigidBody density must be > 0 (got ${i}).`);let r=Go({kinematic:a,mass:e.mass,density:i,com:e.com,inertia:e.inertia,shapes:t}),s=e.position?[e.position[0],e.position[1],e.position[2]]:[0,0,0],o=Qn(e.rotation),u=e.linearVelocity?[e.linearVelocity[0],e.linearVelocity[1],e.linearVelocity[2]]:[0,0,0],l=e.angularVelocity?[e.angularVelocity[0],e.angularVelocity[1],e.angularVelocity[2]]:[0,0,0],c=e.angularDamping??0;if(!Number.isFinite(c)||c<0)throw new ye(`RigidBody angularDamping must be finite and >= 0 (got ${c}).`);let d=e.collisionGroup??65535,p=e.collisionMask??65535;if(!Number.isInteger(d)||d<0||d>65535||!Number.isInteger(p)||p<0||p>65535)throw new ye(`RigidBody collisionGroup (${d}) and collisionMask (${p}) must be integers in [0, 0xffff].`);this.snapshotLiveRigidBodiesToRecords();let f=this.nextId++,g={id:f,index:this.rigidBodies.length,label:e.label,kinematic:a,mass:r.mass,invMass:r.invMass,com:r.com,inertia:r.inertia,invInertia:r.invInertia,angularDamping:c,pos:[...s],rot:[...o],restPos:[...s],restRot:[...o],linVel:[...u],angVel:[...l],initLinVel:[...u],initAngVel:[...l],extForce:[0,0,0],extTorque:[0,0,0],adaptiveScale:+!a,collisionGroup:d,collisionMask:p,userArticulation:e.articulation,shapes:n,disposed:!1,hasLiveState:!1,posDirtySinceSync:!1,rotDirtySinceSync:!1,linVelDirtySinceSync:!1,angVelDirtySinceSync:!1};this.snapshotLiveRigidBodiesToRecords(),this.rigidBodies.push(g),this.rigidTopologyDirty=!0,this.wakeAll();let h=this,v=(b,w,y,_)=>{let B=y,S=0;if(!h.rigidTopologyDirty){if(h.gpu){let C=h.gpu.getRigidPipeline()?.getLatestBodyStates();C&&C.length>=(g.index+1)*16&&(B=C,S=g.index*16+b)}else if(h.cpuRigidScene){let C=h.cpuRigidScene;b===0?(B=C.bodyPos,S=g.index*3):b===4?(B=C.bodyRot,S=g.index*4):b===8?(B=C.bodyLinVel,S=g.index*3):(B=C.bodyAngVel,S=g.index*3)}}if(_){for(let C=0;C<w;C++)_[C]=B[S+C];return _}return w===4?[B[S],B[S+1],B[S+2],B[S+3]]:[B[S],B[S+1],B[S+2]]},m={id:f,label:g.label,mass:g.mass,kinematic:g.kinematic,com:g.com,shapeCount:g.shapes.length,get isDisposed(){return g.disposed||h._isDisposed},getPosition(b){return v(0,3,g.pos,b)},getRotation(b){return v(4,4,g.rot,b)},getLinearVelocity(b){return v(8,3,g.linVel,b)},getAngularVelocity(b){return v(12,3,g.angVel,b)},async readState(){if(h.assertNotDisposed(),g.disposed)throw new ye("RigidBody has been removed/disposed.");if(h.ensureRigidTopologyBuilt(),h.gpu){let w=h.gpu.getRigidPipeline();if(w){let y=await w.readBodyStatesNow(h._stepCount,h._simTime),_=g.index*16;return{position:[y[_],y[_+1],y[_+2]],rotation:[y[_+4],y[_+5],y[_+6],y[_+7]],linearVelocity:[y[_+8],y[_+9],y[_+10]],angularVelocity:[y[_+12],y[_+13],y[_+14]]}}}let b=h.cpuRigidScene;if(b){let w=g.index*3,y=g.index*4;return{position:[b.bodyPos[w],b.bodyPos[w+1],b.bodyPos[w+2]],rotation:[b.bodyRot[y],b.bodyRot[y+1],b.bodyRot[y+2],b.bodyRot[y+3]],linearVelocity:[b.bodyLinVel[w],b.bodyLinVel[w+1],b.bodyLinVel[w+2]],angularVelocity:[b.bodyAngVel[w],b.bodyAngVel[w+1],b.bodyAngVel[w+2]]}}return{position:[...g.pos],rotation:[...g.rot],linearVelocity:[...g.linVel],angularVelocity:[...g.angVel]}},setTransform(b,w){if(h.assertNotDisposed(),g.disposed)return;let y=!g.kinematic||g.pos[0]!==b[0]||g.pos[1]!==b[1]||g.pos[2]!==b[2];g.pos[0]=b[0],g.pos[1]=b[1],g.pos[2]=b[2],w&&_r(g.rot,w)&&(y=!0),h.rigidTopologyDirty?(g.posDirtySinceSync=!0,w&&(g.rotDirtySinceSync=!0)):h.gpu?h.gpu.getRigidPipeline()?.writeBodyPose(g.index,g.pos,w?g.rot:null,!g.kinematic):h.cpuRigidScene&&(h.cpuRigidScene.bodyPos.set(g.pos,g.index*3),w&&h.cpuRigidScene.bodyRot.set(g.rot,g.index*4),g.kinematic||(h.cpuRigidScene.bodyPosPrev.set(g.pos,g.index*3),w&&h.cpuRigidScene.bodyRotPrev.set(g.rot,g.index*4))),y&&h.wakeAll()},setVelocity(b,w){h.assertNotDisposed(),g.disposed||(g.linVel[0]=b[0],g.linVel[1]=b[1],g.linVel[2]=b[2],w&&(g.angVel[0]=w[0],g.angVel[1]=w[1],g.angVel[2]=w[2]),h.rigidTopologyDirty?(g.linVelDirtySinceSync=!0,w&&(g.angVelDirtySinceSync=!0)):h.gpu?h.gpu.getRigidPipeline()?.writeBodyVelocity(g.index,g.linVel,w?g.angVel:null):h.cpuRigidScene&&(h.cpuRigidScene.bodyLinVel.set(g.linVel,g.index*3),w&&h.cpuRigidScene.bodyAngVel.set(g.angVel,g.index*3)))},applyForce(b){h.assertNotDisposed(),g.disposed||(g.extForce[0]+=b[0],g.extForce[1]+=b[1],g.extForce[2]+=b[2],h.rigidExtWrenchDirty=!0)},applyTorque(b){h.assertNotDisposed(),g.disposed||(g.extTorque[0]+=b[0],g.extTorque[1]+=b[1],g.extTorque[2]+=b[2],h.rigidExtWrenchDirty=!0)},clearForces(){h.assertNotDisposed(),g.disposed||(g.extForce[0]=0,g.extForce[1]=0,g.extForce[2]=0,g.extTorque[0]=0,g.extTorque[1]=0,g.extTorque[2]=0,h.rigidExtWrenchDirty=!0)},reset(b,w,y,_){if(h.assertNotDisposed(),g.disposed)return;let B=b??g.restPos,S=w?Qn(w):g.restRot,C=y??g.initLinVel,z=_??g.initAngVel;if(g.pos[0]=B[0],g.pos[1]=B[1],g.pos[2]=B[2],g.rot[0]=S[0],g.rot[1]=S[1],g.rot[2]=S[2],g.rot[3]=S[3],g.linVel[0]=C[0],g.linVel[1]=C[1],g.linVel[2]=C[2],g.angVel[0]=z[0],g.angVel[1]=z[1],g.angVel[2]=z[2],g.extForce[0]=0,g.extForce[1]=0,g.extForce[2]=0,g.extTorque[0]=0,g.extTorque[1]=0,g.extTorque[2]=0,g.adaptiveScale=+!g.kinematic,h.rigidTopologyDirty){g.hasLiveState=!1,g.posDirtySinceSync=!0,g.rotDirtySinceSync=!0,g.linVelDirtySinceSync=!0,g.angVelDirtySinceSync=!0;for(let F=0;F<h.joints.length;F++){let x=h.joints[F];x.disposed||x.type!=="revolute"||(x.child===g||x.parent===g)&&(x.hasLiveState=!1)}}else{if(h.gpu)h.gpu.getRigidPipeline()?.resetBody(g.index,g.pos,g.rot,g.linVel,g.angVel,g.adaptiveScale,g.angularDamping);else if(h.cpuRigidScene){let F=h.cpuRigidScene,x=g.index*3,R=g.index*4,M=g.index*6;F.bodyPos.set(g.pos,x),F.bodyPosPrev.set(g.pos,x),F.bodyRot.set(g.rot,R),F.bodyRotPrev.set(g.rot,R),F.bodyLinVel.set(g.linVel,x),F.bodyAngVel.set(g.angVel,x),F.bodyExtForce.set(g.extForce,x),F.bodyExtTorque.set(g.extTorque,x),F.adaptiveScale[g.index]=g.adaptiveScale,F.history.rotation.set(g.rot,R),F.history.lastGradient.fill(0,M,M+6),F.history.lastUpdate.fill(0,M,M+6);let k=F.history.historyWindow;if(k>1){let D=g.index*(k-1)*12;F.history.older.fill(0,D,D+(k-1)*12)}}for(let F=0;F<h.joints.length;F++){let x=h.joints[F];x.disposed||x.type!=="revolute"||(x.child===g||x.parent===g)&&(h.gpu?h.gpu.getRigidPipeline()?.resetJointAnglePrev(x.index,x.restAngle):h.cpuRigidScene&&h.cpuRigidScene.joints[x.index]&&(h.cpuRigidScene.joints[x.index].anglePrev=x.restAngle))}}h.wakeAll()}};return this.rigidHandleMap.set(m,g),m}markRigidTopologyDirty(){this.snapshotLiveRigidBodiesToRecords(),this.rigidTopologyDirty=!0}snapshotLiveRigidBodiesToRecords(){if(!(this.rigidTopologyDirty||this.rigidBodies.length===0)){if(this.gpu){let e=this.gpu.getRigidPipeline()?.getLatestBodyStates();if(e&&e.length>=this.rigidBodies.length*16)for(let t=0;t<this.rigidBodies.length;t++){let n=this.rigidBodies[t];if(n.disposed)continue;let a=t*16;n.pos[0]=e[a],n.pos[1]=e[a+1],n.pos[2]=e[a+2],n.rot[0]=e[a+4],n.rot[1]=e[a+5],n.rot[2]=e[a+6],n.rot[3]=e[a+7],n.linVel[0]=e[a+8],n.linVel[1]=e[a+9],n.linVel[2]=e[a+10],n.adaptiveScale=e[a+11],n.angVel[0]=e[a+12],n.angVel[1]=e[a+13],n.angVel[2]=e[a+14]}}else if(this.cpuRigidScene){let e=this.cpuRigidScene;for(let t=0;t<this.rigidBodies.length;t++){let n=this.rigidBodies[t];n.disposed||(n.pos[0]=e.bodyPos[t*3],n.pos[1]=e.bodyPos[t*3+1],n.pos[2]=e.bodyPos[t*3+2],n.rot[0]=e.bodyRot[t*4],n.rot[1]=e.bodyRot[t*4+1],n.rot[2]=e.bodyRot[t*4+2],n.rot[3]=e.bodyRot[t*4+3],n.linVel[0]=e.bodyLinVel[t*3],n.linVel[1]=e.bodyLinVel[t*3+1],n.linVel[2]=e.bodyLinVel[t*3+2],n.angVel[0]=e.bodyAngVel[t*3],n.angVel[1]=e.bodyAngVel[t*3+1],n.angVel[2]=e.bodyAngVel[t*3+2],n.adaptiveScale=e.adaptiveScale[t])}}}}removeRigidBody(e){this.assertNotDisposed();let t=this.rigidHandleMap.get(e);if(t&&!t.disposed){this.snapshotLiveRigidBodiesToRecords(),t.disposed=!0,this.rigidBodies=this.rigidBodies.filter(n=>n!==t);for(let n of this.joints)(n.parent===t||n.child===t)&&(n.disposed=!0);this.joints=this.joints.filter(n=>!n.disposed);for(let n of this.attachments)n.body===t&&(n.disposed=!0);this.attachments=this.attachments.filter(n=>!n.disposed),this.rigidTopologyDirty=!0,this.wakeAll()}}addJoint(e){this.assertNotDisposed(),this.assertRigidEnabled();let t=this.rigidHandleMap.get(e.child);if(!t||t.disposed)throw new ye("Joint child RigidBody does not belong to this World or was disposed.");let n=null;if(e.parent!==null){let _=this.rigidHandleMap.get(e.parent);if(!_||_.disposed)throw new ye("Joint parent RigidBody does not belong to this World or was disposed.");if(_===t)throw new ye("Joint parent and child cannot be the same RigidBody.");n=_}let a=e.type==="fixed"?0:e.type==="ball"?1:e.type==="revolute"?2:e.type==="prismatic"?3:e.type==="distance"?4:-1;if(a<0)throw new ye(`Unsupported joint type: ${String(e.type)}.`);let i=e.type==="prismatic"?[1,0,0]:[0,1,0],r=Di(e.axis??i),s=e.linearStiffness??1e5,o=e.angularStiffness??1e5,u=e.linearDamping??0,l=e.angularDamping??0,c=e.limitLower===void 0?e.type==="distance"?0:-1e30:e.limitLower,d=e.limitUpper===void 0?e.type==="distance"?-1:1e30:e.limitUpper,p=e.limitStiffness??(e.type==="revolute"?o:s),f=e.limitDamping??0,g=e.targetPosition??0,h=e.targetVelocity??0,v=e.driveStiffness??0,m=e.driveDamping??0,b=this.nextId++,w={id:b,index:this.joints.length,type:e.type,typeCode:a,label:e.label,parent:n,child:t,parentAnchor:e.parentAnchor?[e.parentAnchor[0],e.parentAnchor[1],e.parentAnchor[2]]:[0,0,0],parentRot:Qn(e.parentRotation),childAnchor:e.childAnchor?[e.childAnchor[0],e.childAnchor[1],e.childAnchor[2]]:[0,0,0],childRot:Qn(e.childRotation),axis:r,linearKe:s,angularKe:o,linearKd:u,angularKd:l,limitLower:c,limitUpper:d,limitKe:p,limitKd:f,targetQ:g,targetQd:h,driveKe:v,driveKd:m,restAngle:0,collideConnected:e.collideConnected??!1,enabled:e.enabled??!0,disposed:!1,hasLiveState:!1};this.joints.push(w),this.markRigidTopologyDirty();let y=this;return{id:b,type:w.type,label:w.label,parent:e.parent,child:e.child,get isDisposed(){return w.disposed||y._isDisposed},setTargetPosition(_){y.assertNotDisposed(),!w.disposed&&Number.isFinite(_)&&(w.targetQ=_,y.rigidTopologyDirty||(y.gpu?y.gpu.getRigidPipeline()?.writeJointTargets(w.index,w.targetQ,w.targetQd):y.cpuRigidScene&&y.cpuRigidScene.joints[w.index]&&(y.cpuRigidScene.joints[w.index].targetQ=w.targetQ)))},setTargetVelocity(_){y.assertNotDisposed(),!w.disposed&&Number.isFinite(_)&&(w.targetQd=_,y.rigidTopologyDirty||(y.gpu?y.gpu.getRigidPipeline()?.writeJointTargets(w.index,w.targetQ,w.targetQd):y.cpuRigidScene&&y.cpuRigidScene.joints[w.index]&&(y.cpuRigidScene.joints[w.index].targetQd=w.targetQd)))},setEnabled(_){y.assertNotDisposed(),w.disposed||w.enabled===_||(w.enabled=_,y.markRigidTopologyDirty())},dispose(){w.disposed||(w.disposed=!0,y.joints=y.joints.filter(_=>_!==w),y.markRigidTopologyDirty())}}}addAttachment(e){this.assertNotDisposed(),this.assertRigidEnabled();let t=this.rigidHandleMap.get(e.body);if(!t||t.disposed)throw new ye("Attachment RigidBody does not belong to this World or was disposed.");let n=this.bodyHandleMap.get(e.deformable);if(!n||n.disposed)throw new ye("Attachment DeformableBody does not belong to this World or was disposed.");if(!Number.isInteger(e.vertexIndex)||e.vertexIndex<0||e.vertexIndex>=n.vertexCount)throw new ye(`Attachment vertexIndex ${e.vertexIndex} out of bounds [0, ${n.vertexCount}).`);let a=e.stiffness??1e4,i=e.damping??0;if(!(a>=0)||!Number.isFinite(a)||!(i>=0)||!Number.isFinite(i))throw new ye("Attachment stiffness and damping must be finite and >= 0.");this.snapshotLiveRigidBodiesToRecords();let r;if(e.localPoint)r=[e.localPoint[0],e.localPoint[1],e.localPoint[2]];else{let l=e.vertexIndex*3,c=n.positions[l],d=n.positions[l+1],p=n.positions[l+2],f=e.body.getPosition(),g=e.body.getRotation();r=zn(g,[c-f[0],d-f[1],p-f[2]])}let s=this.nextId++,o={id:s,body:t,deformable:n,localVertex:e.vertexIndex,localPoint:r,stiffness:a,damping:i,enabled:e.enabled??!0,disposed:!1};this.attachments.push(o),this.rigidTopologyDirty=!0,o.enabled&&this.wakeGroup(n.solverGroup);let u=this;return{id:s,body:e.body,deformable:e.deformable,vertexIndex:e.vertexIndex,get isDisposed(){return o.disposed||u._isDisposed},setStiffness(l){u.assertNotDisposed(),!o.disposed&&l>=0&&Number.isFinite(l)&&(o.stiffness=l,u.markRigidTopologyDirty(),o.enabled&&u.wakeGroup(o.deformable.solverGroup))},setDamping(l){u.assertNotDisposed(),!o.disposed&&l>=0&&Number.isFinite(l)&&(o.damping=l,u.markRigidTopologyDirty(),o.enabled&&u.wakeGroup(o.deformable.solverGroup))},setEnabled(l){u.assertNotDisposed(),o.disposed||o.enabled===l||(o.enabled=l,u.markRigidTopologyDirty(),u.wakeGroup(o.deformable.solverGroup))},dispose(){o.disposed||(o.disposed=!0,u.attachments=u.attachments.filter(l=>l!==o),u.markRigidTopologyDirty(),u.wakeGroup(o.deformable.solverGroup))}}}addCollider(e){this.assertNotDisposed();let t=this.nextId++,n=e.friction??.6;if(!Number.isFinite(n)||n<0)throw new ye(`Collider friction must be finite and >= 0 (got ${n}).`);let a=lr(e.collisionGroup,"collider.collisionGroup"),i=lr(e.collisionMask,"collider.collisionMask");if(e.type==="trimesh"){if(!this.gpu)throw new ye("trimesh BVH colliders require the WebGPU backend.");let o=Ci(e.positions,e.indices),u=e.position?[...e.position]:[0,0,0],l=Qn(e.rotation),c=this.gpu.addTriMeshCollider(t,o,n,e.maxQueryDist??.05,u,l,Yr(a,i));this.triMeshColliders.set(t,c),this.wakeAll();let d=new Uint32Array(e.indices),p=this;return{id:t,type:"trimesh",label:e.label,setTransform(f,g,h){let v=c.pos[0]!==f[0]||c.pos[1]!==f[1]||c.pos[2]!==f[2];c.pos[0]=f[0],c.pos[1]=f[1],c.pos[2]=f[2],g&&_r(c.quat,g)&&(v=!0),h?.teleport&&(c.prevPos[0]=c.pos[0],c.prevPos[1]=c.pos[1],c.prevPos[2]=c.pos[2],c.prevQuat[0]=c.quat[0],c.prevQuat[1]=c.quat[1],c.prevQuat[2]=c.quat[2],c.prevQuat[3]=c.quat[3],v=!0),v&&p.wakeAll()},updateMeshPositions:f=>{if(p._isDisposed||!p.triMeshColliders.has(t)||!p.gpu)return;let g=Ci(f,d);p.gpu.updateTriMeshBvh(c,g),p.wakeAll()},setFriction(f){c.friction=Math.max(0,f)},setEnabled(f){c.enabled=f,p.wakeAll()}}}let r;if(e.type==="plane"){let o=Di(e.normal);r={id:t,type:"plane",label:e.label,enabled:!0,friction:n,p0:o,p1:[e.offset,0,0],prevP0:[...o],prevP1:[e.offset,0,0],quat:[0,0,0,1],prevQuat:[0,0,0,1],radius:0,collisionGroup:a,collisionMask:i,baseNormal:[...o],interpStartP0:[...o],interpStartP1:[e.offset,0,0],interpStartQuat:[0,0,0,1],interpEndP0:[...o],interpEndP1:[e.offset,0,0],interpEndQuat:[0,0,0,1]}}else if(e.type==="sphere"){if(!(e.radius>0))throw new ye("Sphere collider radius must be > 0.");r={id:t,type:"sphere",label:e.label,enabled:!0,friction:n,p0:[...e.center],p1:[0,0,0],prevP0:[...e.center],prevP1:[0,0,0],quat:[0,0,0,1],prevQuat:[0,0,0,1],radius:e.radius,collisionGroup:a,collisionMask:i,interpStartP0:[...e.center],interpStartP1:[0,0,0],interpStartQuat:[0,0,0,1],interpEndP0:[...e.center],interpEndP1:[0,0,0],interpEndQuat:[0,0,0,1]}}else if(e.type==="capsule"){if(!(e.radius>0))throw new ye("Capsule collider radius must be > 0.");let o=[.5*(e.a[0]+e.b[0]),.5*(e.a[1]+e.b[1]),.5*(e.a[2]+e.b[2])];r={id:t,type:"capsule",label:e.label,enabled:!0,friction:n,p0:[...e.a],p1:[...e.b],prevP0:[...e.a],prevP1:[...e.b],quat:[0,0,0,1],prevQuat:[0,0,0,1],radius:e.radius,collisionGroup:a,collisionMask:i,baseCapA:[e.a[0]-o[0],e.a[1]-o[1],e.a[2]-o[2]],baseCapB:[e.b[0]-o[0],e.b[1]-o[1],e.b[2]-o[2]],interpStartP0:[...e.a],interpStartP1:[...e.b],interpStartQuat:[0,0,0,1],interpEndP0:[...e.a],interpEndP1:[...e.b],interpEndQuat:[0,0,0,1]}}else if(e.type==="cylinder"){if(!(e.radius>0)||!(e.halfHeight>0))throw new ye("Cylinder collider radius and halfHeight must be > 0.");let o=Qn(e.rotation);r={id:t,type:"cylinder",label:e.label,enabled:!0,friction:n,p0:[...e.center],p1:[e.halfHeight,0,0],prevP0:[...e.center],prevP1:[e.halfHeight,0,0],quat:o,prevQuat:[...o],radius:e.radius,collisionGroup:a,collisionMask:i,interpStartP0:[...e.center],interpStartP1:[e.halfHeight,0,0],interpStartQuat:[...o],interpEndP0:[...e.center],interpEndP1:[e.halfHeight,0,0],interpEndQuat:[...o]}}else{let o=Qn(e.rotation);r={id:t,type:"box",label:e.label,enabled:!0,friction:n,p0:[...e.center],p1:[...e.halfExtents],prevP0:[...e.center],prevP1:[...e.halfExtents],quat:o,prevQuat:[...o],radius:0,collisionGroup:a,collisionMask:i,interpStartP0:[...e.center],interpStartP1:[...e.halfExtents],interpStartQuat:[...o],interpEndP0:[...e.center],interpEndP1:[...e.halfExtents],interpEndQuat:[...o]}}this.analyticColliders.push(r),this.collidersDirty=!0,this.wakeAll();let s=this;return{id:t,type:r.type,label:r.label,setTransform(o,u,l){let c=!1;if(r.type==="plane"){if(u&&r.baseNormal){_r(r.quat,u)&&(c=!0);let p=r.quat[0],f=r.quat[1],g=r.quat[2],h=r.quat[3],v=r.baseNormal[0],m=r.baseNormal[1],b=r.baseNormal[2],w=2*(f*b-g*m),y=2*(g*v-p*b),_=2*(p*m-f*v),B=v+h*w+(f*_-g*y),S=m+h*y+(g*w-p*_),C=b+h*_+(p*y-f*w),z=1/(Math.hypot(B,S,C)||1),F=B*z,x=S*z,R=C*z;(r.p0[0]!==F||r.p0[1]!==x||r.p0[2]!==R)&&(r.p0[0]=F,r.p0[1]=x,r.p0[2]=R,c=!0)}let d=o[0]*r.p0[0]+o[1]*r.p0[1]+o[2]*r.p0[2];r.p1[0]!==d&&(r.p1[0]=d,c=!0)}else if(r.type==="capsule"&&r.baseCapA&&r.baseCapB){u&&_r(r.quat,u)&&(c=!0);let d=r.quat[0],p=r.quat[1],f=r.quat[2],g=r.quat[3],h=r.baseCapA[0],v=r.baseCapA[1],m=r.baseCapA[2],b=2*(p*m-f*v),w=2*(f*h-d*m),y=2*(d*v-p*h),_=o[0]+h+g*b+(p*y-f*w),B=o[1]+v+g*w+(f*b-d*y),S=o[2]+m+g*y+(d*w-p*b),C=r.baseCapB[0],z=r.baseCapB[1],F=r.baseCapB[2],x=2*(p*F-f*z),R=2*(f*C-d*F),M=2*(d*z-p*C),k=o[0]+C+g*x+(p*M-f*R),D=o[1]+z+g*R+(f*x-d*M),I=o[2]+F+g*M+(d*R-p*x);(r.p0[0]!==_||r.p0[1]!==B||r.p0[2]!==S||r.p1[0]!==k||r.p1[1]!==D||r.p1[2]!==I)&&(r.p0[0]=_,r.p0[1]=B,r.p0[2]=S,r.p1[0]=k,r.p1[1]=D,r.p1[2]=I,c=!0)}else(r.p0[0]!==o[0]||r.p0[1]!==o[1]||r.p0[2]!==o[2])&&(r.p0[0]=o[0],r.p0[1]=o[1],r.p0[2]=o[2],c=!0),u&&_r(r.quat,u)&&(c=!0);l?.teleport&&(r.prevP0[0]=r.p0[0],r.prevP0[1]=r.p0[1],r.prevP0[2]=r.p0[2],r.prevP1[0]=r.p1[0],r.prevP1[1]=r.p1[1],r.prevP1[2]=r.p1[2],r.prevQuat[0]=r.quat[0],r.prevQuat[1]=r.quat[1],r.prevQuat[2]=r.quat[2],r.prevQuat[3]=r.quat[3],c=!0),c&&(s.collidersDirty=!0,s.wakeAll())},setFriction(o){r.friction=Math.max(0,o),s.collidersDirty=!0},setEnabled(o){r.enabled=o,s.collidersDirty=!0,s.wakeAll()}}}removeCollider(e){this.assertNotDisposed(),this.triMeshColliders.has(e.id)?(this.gpu?.removeTriMeshCollider(e.id),this.triMeshColliders.delete(e.id),this.tmInterpScratch.delete(e.id),this.wakeAll()):(this.analyticColliders=this.analyticColliders.filter(t=>t.id!==e.id),this.collidersDirty=!0,this.wakeAll())}addSpring(e){this.assertNotDisposed();let t=this.bodyHandleMap.get(e.body);if(!t||t.disposed)throw new ye("Spring body does not belong to this World.");let n=[0,0,0,0],a=[0,0,0,0];if(e.vertices&&e.vertices.length>0){let l=e.vertices.length,c=[];for(let p=0;p<l;p++){let f=e.vertices[p];if(f<0||f>=t.vertexCount)throw new ye(`Spring vertex ${f} out of bounds [0, ${t.vertexCount}).`);let g=e.weights?e.weights[p]:1/l;if(!Number.isFinite(g)||g<0)throw new ye(`Spring weight must be finite and >= 0 (got ${g}).`);g>0&&c.push({v:f,w:g})}if(c.length===0)throw new ye("Spring must have at least one positive weight.");c.length>4&&(c.sort((p,f)=>f.w-p.w),c.length=4);let d=0;for(let p of c)d+=p.w;for(let p=0;p<c.length;p++)n[p]=c[p].v,a[p]=c[p].w/d}else if(e.vertexIndex!==void 0){let l=e.vertexIndex;if(l<0||l>=t.vertexCount)throw new ye(`Spring vertexIndex ${l} out of bounds.`);if(e.radius&&e.radius>0){let c=e.radius*e.radius,d=t.restPositions[l*3],p=t.restPositions[l*3+1],f=t.restPositions[l*3+2],g=[];for(let v=0;v<t.vertexCount;v++){let m=t.restPositions[v*3]-d,b=t.restPositions[v*3+1]-p,w=t.restPositions[v*3+2]-f,y=m*m+b*b+w*w;if(y<c){let _=1-y/c;g.push({v,w:_*_})}}g.sort((v,m)=>m.w-v.w),g.length>4&&(g.length=4);let h=0;for(let v of g)h+=v.w;for(let v=0;v<g.length;v++)n[v]=g[v].v,a[v]=g[v].w/h}else n[0]=l,a[0]=1}else throw new ye("addSpring requires either `vertexIndex` or `vertices`.");let i=e.stiffness??500,r=Math.max(0,e.maxForce??0),s=Math.max(0,e.damping??0),o={id:this.nextId++,body:t,localVerts:n,weights:a,target:[e.target[0],e.target[1],e.target[2]],prevTarget:[e.target[0],e.target[1],e.target[2]],interpStart:[e.target[0],e.target[1],e.target[2]],interpEnd:[e.target[0],e.target[1],e.target[2]],moved:!1,stiffness:i,maxForce:r,damping:s,enabled:!0};this.springs.push(o),this.constraintsDirty=!0,this.wakeGroup(t.solverGroup);let u={id:o.id,setTarget:(l,c)=>{!o.enabled||o.body.disposed||this._isDisposed||this.updateSpringTarget(o,l[0],l[1],l[2],c?.teleport===!0)},setStiffness:l=>{!o.enabled||o.body.disposed||this._isDisposed||(o.stiffness=Math.max(0,l),this.constraintsDirty=!0,this.wakeGroup(t.solverGroup))},setMaxForce:l=>{!o.enabled||o.body.disposed||this._isDisposed||(o.maxForce=Math.max(0,l),this.constraintsDirty=!0)},setDamping:l=>{!o.enabled||o.body.disposed||this._isDisposed||(o.damping=Math.max(0,l),this.constraintsDirty=!0)},dispose:()=>{o.enabled&&(o.enabled=!1,o.moved&&(o.moved=!1,this.movedSpringCount=Math.max(0,this.movedSpringCount-1)),this.springs=this.springs.filter(l=>l!==o),this._isDisposed||(this.constraintsDirty=!0,t.disposed||this.wakeGroup(t.solverGroup)))}};return this.springHandleMap.set(u,o),u}updateSpringTarget(e,t,n,a,i){e.target[0]=t,e.target[1]=n,e.target[2]=a,i||!this.kinematicInterpolation?(e.prevTarget[0]=t,e.prevTarget[1]=n,e.prevTarget[2]=a,e.moved&&(e.moved=!1,this.movedSpringCount=Math.max(0,this.movedSpringCount-1))):e.prevTarget[0]===t&&e.prevTarget[1]===n&&e.prevTarget[2]===a||e.moved||(e.moved=!0,this.movedSpringCount++),this.constraintsDirty=!0,this.wakeGroup(e.body.solverGroup)}setSpringTargets(e,t,n){this.assertNotDisposed();let a=e.length;if(t.length<a*3)throw new ye(`setSpringTargets: targets length (${t.length}) must be >= handles.length * 3 (${a*3}).`);let i=n?.teleport===!0;for(let r=0;r<a;r++){let s=this.springHandleMap.get(e[r]);if(!s||!s.enabled||s.body.disposed)continue;let o=r*3;this.updateSpringTarget(s,t[o],t[o+1],t[o+2],i)}}addStitch(e){this.assertNotDisposed();let t=this.bodyHandleMap.get(e.bodyA),n=this.bodyHandleMap.get(e.bodyB);if(!t||t.disposed||!n||n.disposed)throw new ye("Stitch bodies must belong to this World.");if(!Number.isInteger(e.vertexA)||e.vertexA<0||e.vertexA>=t.vertexCount)throw new ye(`Stitch vertexA ${e.vertexA} out of bounds [0, ${t.vertexCount}).`);if(!Number.isInteger(e.edgeVertexB0)||e.edgeVertexB0<0||e.edgeVertexB0>=n.vertexCount)throw new ye(`Stitch edgeVertexB0 ${e.edgeVertexB0} out of bounds [0, ${n.vertexCount}).`);if(!Number.isInteger(e.edgeVertexB1)||e.edgeVertexB1<0||e.edgeVertexB1>=n.vertexCount)throw new ye(`Stitch edgeVertexB1 ${e.edgeVertexB1} out of bounds [0, ${n.vertexCount}).`);let a=e.ratio??0,i=e.stiffness??1e3;if(!Number.isFinite(a))throw new ye(`Stitch ratio must be finite (got ${a}).`);if(!Number.isFinite(i)||i<0)throw new ye(`Stitch stiffness must be finite and >= 0 (got ${i}).`);let r={id:this.nextId++,bodyA:t,localA:e.vertexA,bodyB:n,localB0:e.edgeVertexB0,localB1:e.edgeVertexB1,ratio:a,stiffness:i,enabled:!0};return this.stitches.push(r),this.constraintsDirty=!0,this.filtersDirty=!0,this.wakeGroup(t.solverGroup),this.wakeGroup(n.solverGroup),{id:r.id,setStiffness:s=>{!r.enabled||r.bodyA.disposed||r.bodyB.disposed||this._isDisposed||(r.stiffness=Math.max(0,s),this.constraintsDirty=!0,this.wakeGroup(t.solverGroup),this.wakeGroup(n.solverGroup))},dispose:()=>{r.enabled&&(r.enabled=!1,this.stitches=this.stitches.filter(s=>s!==r),this._isDisposed||(this.constraintsDirty=!0,this.filtersDirty=!0,t.disposed||this.wakeGroup(t.solverGroup),n.disposed||this.wakeGroup(n.solverGroup)))}}}collectActiveStitchFilters(){let e=[];for(let t=0;t<this.stitches.length;t++){let n=this.stitches[t];!n.enabled||n.bodyA.disposed||n.bodyB.disposed||e.push({i:n.bodyA.vertOffset+n.localA,j:n.bodyB.vertOffset+n.localB0,k:n.bodyB.vertOffset+n.localB1,r:n.ratio})}return e}ensureTopologyBuilt(){if(!this.topologyDirty&&(this.gpu?.hasTopology||this.cpuState!==null||this.bodies.length===0))return;if(this.bodies.length===0){this.topologyDirty=!1,this.packedVertCount=0,this.packedNumGroups=1,this.packedClothFaceCount=0,this.packedHingeCount=0,this.packedTetCount=0,this.packedSurfFaces3=new Uint32Array,this.packedSurfEdges=new Uint32Array,this.packedRestPos=new Float32Array,this.packedVertRestExcl=void 0,this.packedVertBodyIds=void 0,this.lastCpuGradRms=[],this.lastCpuLogScale=[],this.clearPendingPatches(),this.gpu?.hasTopology&&(this.gpu.clearTopology(),this.analyticColliders.length>0&&(this.collidersDirty=!0)),this.cpuState=null;return}this.gpu&&this.gpu.hasTopology&&this.flushPendingPatchesImmediate();let e=new Map;for(let V of this.bodies)e.set(V,{vertOffset:V.vertOffset,solverGroup:V.solverGroup,hasLiveState:V.hasLiveState});let t=new Map,n=0;for(let V of this.bodies)if(V.userSolverGroup!==void 0){let T=t.get(V.userSolverGroup);T===void 0&&(T=n++,t.set(V.userSolverGroup,T)),V.solverGroup=T}else V.solverGroup=n++;let a=Math.max(1,n),i=this.gpu!==null,r=this.bodies.map((V,T)=>({body:V,bodyIdx:T}));r.sort((V,T)=>V.body.solverGroup-T.body.solverGroup||V.bodyIdx-T.bodyIdx);let s=0,o=0,u=new Int32Array(a).fill(-1),l=new Int32Array(a).fill(0);for(let V=0;V<r.length;V++){let T=r[V].body;T.vertOffset=s,o+=T.vertexCount;let K=i?T.vertexCount+63&-64:T.vertexCount,G=T.solverGroup;u[G]<0&&(u[G]=s),s+=K,l[G]=s}let c=new Uint32Array(a*4),d=0;for(let V=0;V<a;V++){let T=u[V]>=0?u[V]:0,K=u[V]>=0?l[V]-T:0;c[V*4]=T,c[V*4+1]=K,K>d&&(d=K)}let p=0,f=0,g=0,h=0,v=0,m=0;for(let V of this.bodies)V.tetOffset=g,V.clothTopo?(p+=V.clothTopo.numFaces,f+=V.clothTopo.numHinges,h+=V.clothTopo.numFaces,v+=V.clothTopo.numEdges,m+=V.clothTopo.graphEdges.length/2):V.tetTopo&&(g+=V.tetTopo.numTets,h+=V.tetTopo.numSurfaceFaces,v+=V.tetTopo.numSurfaceEdges,m+=V.tetTopo.graphEdges.length/2);this.packedVertCount=s,this.packedNumGroups=a,this.packedClothFaceCount=p,this.packedHingeCount=f,this.packedTetCount=g;let b=new Float32Array(s*4),w=new Float32Array(s*4),y=new Float32Array(s*4),_=new Float32Array(s*4),B=new Uint32Array(_.buffer),S=new Float32Array(s*4),C=new Float32Array(s*4),z=new Float32Array(s*4),F=new Float32Array(Math.max(1,this.bodies.length)*4),x=new Uint32Array(Math.max(1,this.bodies.length)*4);for(let V=0;V<this.bodies.length;V++){let T=this.bodies[V];x[V*4]=T.vertOffset,x[V*4+1]=T.vertexCount,x[V*4+2]=T.id,x[V*4+3]=Yr(T.collisionGroup,T.collisionMask)}let R=new Uint32Array(p*4),M=new Float32Array(p*4),k=new Float32Array(p*4),D=new Uint32Array(f*4),I=new Float32Array(f*4),W=new Uint32Array(g*4),P=new Float32Array(g*12),q=new Uint32Array(h*4),H=new Uint32Array(v*2),N=new Uint32Array(m*2),L=0,J=0,X=0,A=0,$=0,Y=0;for(let V=0;V<this.bodies.length;V++){let T=this.bodies[V],K=T.vertOffset,G=T.clothMat?.dampingRate??T.tetMat?.dampingRate??0,ee=T.clothMat?.friction??T.tetMat?.friction??.6,le=T.clothMat?.clothFriction??T.tetMat?.clothFriction??ee,oe=T.clothMat?.contactRadius??T.tetMat?.contactRadius??0,ne=T.clothMat?.strainDamping??T.tetMat?.strainDamping??0;F[V*4]=ne;let re=null;if(T.tetTopo){re=new Uint8Array(T.vertexCount);for(let E=0;E<T.tetTopo.surfaceVertexIds.length;E++)re[T.tetTopo.surfaceVertexIds[E]]=1}for(let E=0;E<T.vertexCount;E++){let O=(K+E)*4,j=E*3;b[O]=T.positions[j],b[O+1]=T.positions[j+1],b[O+2]=T.positions[j+2],b[O+3]=T.masses[E],w[O]=T.velocities[j],w[O+1]=T.velocities[j+1],w[O+2]=T.velocities[j+2],y[O]=T.velocities[j],y[O+1]=T.velocities[j+1],y[O+2]=T.velocities[j+2];let te=Xr(!re||re[E]!==0,T.selfContact,V,T.solverGroup,T.pinned[E]!==0,!T.enabled,!T.enabled,!this.isBodyRenderExportActive(T));_[O]=T.positions[j],_[O+1]=T.positions[j+1],_[O+2]=T.positions[j+2],B[O+3]=te;let ie=this.kinematicInterpolation&&T.activeMovedPinCount>0?T.prevPinTargets:T.pinTargets;S[O]=ie[j],S[O+1]=ie[j+1],S[O+2]=ie[j+2],C[O]=T.extForces[j],C[O+1]=T.extForces[j+1],C[O+2]=T.extForces[j+2],z[O]=G,z[O+1]=ee,z[O+2]=le,z[O+3]=oe}if(i){let E=T.vertexCount+63&-64,O=Xr(!1,!1,V,T.solverGroup,!0,!0,!0,!0);for(let j=T.vertexCount;j<E;j++){let te=(K+j)*4;b[te+3]=1,B[te+3]=O}}if(T.clothTopo&&T.clothMat){let E=T.clothTopo,{mu:O,bulk:j,slope:te}=Or(T.clothMat.triKe,T.clothMat.triKa);for(let ie=0;ie<E.numFaces;ie++)R[L*4]=E.faces[ie*3]+K,R[L*4+1]=E.faces[ie*3+1]+K,R[L*4+2]=E.faces[ie*3+2]+K,R[L*4+3]=V,M[L*4]=E.dmInv[ie*4],M[L*4+1]=E.dmInv[ie*4+1],M[L*4+2]=E.dmInv[ie*4+2],M[L*4+3]=E.dmInv[ie*4+3],k[L*4]=E.faceArea[ie],k[L*4+1]=O,k[L*4+2]=j,k[L*4+3]=te,q[A*4]=E.faces[ie*3]+K,q[A*4+1]=E.faces[ie*3+1]+K,q[A*4+2]=E.faces[ie*3+2]+K,q[A*4+3]=V,L++,A++;for(let ie=0;ie<E.numHinges;ie++)D[J*4]=E.hinges[ie*4]+K,D[J*4+1]=E.hinges[ie*4+1]+K,D[J*4+2]=E.hinges[ie*4+2]+K,D[J*4+3]=E.hinges[ie*4+3]+K,I[J*4]=T.clothMat.edgeKe*E.hingeRestLength[ie],I[J*4+1]=E.hingeRestAngle[ie],J++;for(let ie=0;ie<E.numEdges;ie++)H[$*2]=E.edges[ie*2]+K,H[$*2+1]=E.edges[ie*2+1]+K,N[Y*2]=E.edges[ie*2]+K,N[Y*2+1]=E.edges[ie*2+1]+K,$++,Y++}else if(T.tetTopo&&T.tetMat){let E=T.tetTopo,{mu:O,lam:j}=Ur(T.tetMat.youngModulus,T.tetMat.poissonRatio,T.tetMat.lameShift??!0);for(let ie=0;ie<E.numTets;ie++){W[X*4]=E.tets[ie*4]+K,W[X*4+1]=E.tets[ie*4+1]+K,W[X*4+2]=E.tets[ie*4+2]+K,W[X*4+3]=E.tets[ie*4+3]+K;let de=E.tetVolume[ie]*(T.tetStiffnessScale?T.tetStiffnessScale[ie]:1),U=ie*9,Q=X*12;P[Q]=E.tetDmInv[U],P[Q+1]=E.tetDmInv[U+1],P[Q+2]=E.tetDmInv[U+2],P[Q+3]=de,P[Q+4]=E.tetDmInv[U+3],P[Q+5]=E.tetDmInv[U+4],P[Q+6]=E.tetDmInv[U+5],P[Q+7]=O,P[Q+8]=E.tetDmInv[U+6],P[Q+9]=E.tetDmInv[U+7],P[Q+10]=E.tetDmInv[U+8],P[Q+11]=j,X++}for(let ie=0;ie<E.numSurfaceFaces;ie++)q[A*4]=E.surfaceFaces[ie*3]+K,q[A*4+1]=E.surfaceFaces[ie*3+1]+K,q[A*4+2]=E.surfaceFaces[ie*3+2]+K,q[A*4+3]=V,A++;for(let ie=0;ie<E.numSurfaceEdges;ie++)H[$*2]=E.surfaceEdges[ie*2]+K,H[$*2+1]=E.surfaceEdges[ie*2+1]+K,$++;let te=E.graphEdges.length/2;for(let ie=0;ie<te;ie++)N[Y*2]=E.graphEdges[ie*2]+K,N[Y*2+1]=E.graphEdges[ie*2+1]+K,Y++}}if(this.gpu){let V=[],T=new Map;if(this.gpu.hasTopology)for(let O=0;O<this.bodies.length;O++){let j=this.bodies[O],te=e.get(j);if(!te||!te.hasLiveState)continue;let ie;ie=new Uint32Array(j.vertexCount);let de=null;if(j.tetTopo){de=new Uint8Array(j.vertexCount);for(let U=0;U<j.tetTopo.surfaceVertexIds.length;U++)de[j.tetTopo.surfaceVertexIds[U]]=1}for(let U=0;U<j.vertexCount;U++){let Q=!de||de[U]!==0;ie[U]=Xr(Q,j.selfContact,O,j.solverGroup,j.pinned[U]!==0,!j.enabled,!j.enabled,!this.isBodyRenderExportActive(j))}V.push({oldVertOffset:te.vertOffset,newVertOffset:j.vertOffset,vertexCount:j.vertexCount,updatedFlags:ie}),T.has(j.solverGroup)||T.set(j.solverGroup,te.solverGroup)}let K=[];for(let[O,j]of T)K.push({oldGroup:j,newGroup:O});let G=new Float32Array(s*3),ee=new Uint32Array(s);for(let O=0;O<this.bodies.length;O++){let j=this.bodies[O];G.set(j.initialPositions,j.vertOffset*3),ee.fill(O,j.vertOffset,j.vertOffset+j.vertexCount)}let le=new Uint32Array(h*3);for(let O=0;O<h;O++)le[O*3]=q[O*4],le[O*3+1]=q[O*4+1],le[O*3+2]=q[O*4+2];this.packedSurfFaces3=le,this.packedSurfEdges=H,this.packedRestPos=G,this.packedVertBodyIds=ee;let oe=!1;for(let O=0;O<this.bodies.length;O++)if(this.bodies[O].restExclusionRadius>0){oe=!0;break}let ne;if(oe){ne=new Float32Array(s);for(let O=0;O<this.bodies.length;O++){let j=this.bodies[O];j.restExclusionRadius>0&&ne.fill(j.restExclusionRadius,j.vertOffset,j.vertOffset+j.vertexCount)}}this.packedVertRestExcl=ne;let re=this.collectActiveStitchFilters(),E={numVerts:s,numGroups:a,numClothFaces:p,numHinges:f,numTets:g,numSurfFaces:h,numSurfEdges:v,posMass:b,velCurr:w,velPrev:y,candPin:_,pinTargets:S,extForce:C,vertProps:z,bodyParams:F,bodyRanges:x,groupRanges:c,maxGroupSpan:d,clothFaces:R,clothDmInv:M,clothMat:k,hinges:D,hingeMat:I,tets:W,tetData:P,surfFaces:q,surfEdges:H,graphEdges:N,restPositions:G,filterRings:this.contact.filterRings,restExclusionRadius:this.contact.restExclusionRadius,vertexRestExclusionRadius:ne,vertBodyIds:ee,edgeEps:this.contact.edgeEps,stitches:re};this.gpu.rebuildTopology(E,this.contact.vtPairCapacity,this.contact.eePairCapacity,V,K)}else{let V=this.cpuState,T=new Float32Array(s*3),K=new Float32Array(s*3),G=new Float32Array(s*3),ee=new Float32Array(s),le=new Uint8Array(s),oe=new Float32Array(s*3),ne=new Float32Array(s*3),re=new Uint32Array(s),E=new Float32Array(s),O=new Float32Array(s),j=new Float32Array(s),te=new Float32Array(s),ie=new Uint8Array(s),de=new Uint32Array(s),U=new Uint8Array(s),Q=new Uint32Array(s),ae=new Uint8Array(s),se=new Uint8Array(s),fe=new Float32Array(p),ge=new Float32Array(g),ve=0,ce=0;for(let pe of this.bodies){let Me=pe.clothMat?.strainDamping??pe.tetMat?.strainDamping??0;pe.clothTopo?(fe.fill(Me,ve,ve+pe.clothTopo.numFaces),ve+=pe.clothTopo.numFaces):pe.tetTopo&&(ge.fill(Me,ce,ce+pe.tetTopo.numTets),ce+=pe.tetTopo.numTets)}let xe=ui(s,this.weights.initialScale,a),we=new Set;for(let pe of this.bodies){let Me=pe.vertOffset,ft=e.get(pe);if(V&&ft&&ft.hasLiveState){let be=ft.vertOffset*3,Qe=be+pe.vertexCount*3;if(T.set(V.positions.subarray(be,Qe),Me*3),K.set(V.velocities.subarray(be,Qe),Me*3),G.set(V.prevVelocities.subarray(be,Qe),Me*3),oe.set(V.pinTargets.subarray(be,Qe),Me*3),xe.lastGradient.set(V.history.lastGradient.subarray(be,Qe),Me*3),xe.lastUpdate.set(V.history.lastUpdate.subarray(be,Qe),Me*3),!we.has(pe.solverGroup)){we.add(pe.solverGroup);let ot=ft.solverGroup*3,Ne=pe.solverGroup*3;xe.logScale[Ne]=V.history.logScale[ot],xe.logScale[Ne+1]=V.history.logScale[ot+1],xe.logScale[Ne+2]=V.history.logScale[ot+2]}}else T.set(pe.positions,Me*3),K.set(pe.velocities,Me*3),G.set(pe.velocities,Me*3),oe.set(this.kinematicInterpolation&&pe.movedPinCount>0?pe.prevPinTargets:pe.pinTargets,Me*3);ee.set(pe.masses,Me),le.set(pe.pinned,Me),ne.set(pe.extForces,Me*3);let wt=pe.clothMat?.dampingRate??pe.tetMat?.dampingRate??0,rt=pe.clothMat?.friction??pe.tetMat?.friction??.6,bt=pe.clothMat?.clothFriction??pe.tetMat?.clothFriction??rt,zt=pe.clothMat?.contactRadius??pe.tetMat?.contactRadius??0,ue=this.bodies.indexOf(pe),dt=+!!pe.selfContact,Et=Yr(pe.collisionGroup,pe.collisionMask);pe.enabled||(ae.fill(1,Me,Me+pe.vertexCount),se.fill(1,Me,Me+pe.vertexCount));for(let be=0;be<pe.vertexCount;be++)re[Me+be]=pe.solverGroup,E[Me+be]=wt,O[Me+be]=rt,j[Me+be]=bt,te[Me+be]=zt,de[Me+be]=ue,U[Me+be]=dt,Q[Me+be]=Et,pe.clothTopo&&(ie[Me+be]=1);if(pe.tetTopo)for(let be=0;be<pe.tetTopo.surfaceVertexIds.length;be++)ie[Me+pe.tetTopo.surfaceVertexIds[be]]=1}let he=new Uint32Array(p*3),Ce=new Float32Array(p),ke=new Float32Array(p),Se=new Float32Array(p),me=new Float32Array(p);for(let pe=0;pe<p;pe++)he[pe*3]=R[pe*4],he[pe*3+1]=R[pe*4+1],he[pe*3+2]=R[pe*4+2],Ce[pe]=k[pe*4],ke[pe]=k[pe*4+1],Se[pe]=k[pe*4+2],me[pe]=k[pe*4+3];let _e=new Float32Array(f),Pe=new Float32Array(f);for(let pe=0;pe<f;pe++)_e[pe]=I[pe*4],Pe[pe]=I[pe*4+1];let Fe=new Float32Array(g*9),Ve=new Float32Array(g),Ee=new Float32Array(g),Te=new Float32Array(g);for(let pe=0;pe<g;pe++){let Me=pe*12;Fe[pe*9]=P[Me],Fe[pe*9+1]=P[Me+1],Fe[pe*9+2]=P[Me+2],Fe[pe*9+3]=P[Me+4],Fe[pe*9+4]=P[Me+5],Fe[pe*9+5]=P[Me+6],Fe[pe*9+6]=P[Me+8],Fe[pe*9+7]=P[Me+9],Fe[pe*9+8]=P[Me+10],Ve[pe]=P[Me+3],Ee[pe]=P[Me+7],Te[pe]=P[Me+11]}let ze=new Uint32Array(h*3);for(let pe=0;pe<h;pe++)ze[pe*3]=q[pe*4],ze[pe*3+1]=q[pe*4+1],ze[pe*3+2]=q[pe*4+2];let qe=new Float32Array(s*3);for(let pe=0;pe<this.bodies.length;pe++){let Me=this.bodies[pe];qe.set(Me.initialPositions,Me.vertOffset*3)}this.packedSurfFaces3=ze,this.packedSurfEdges=H,this.packedRestPos=qe,this.packedVertBodyIds=de;let Ze=!1;for(let pe=0;pe<this.bodies.length;pe++)if(this.bodies[pe].restExclusionRadius>0){Ze=!0;break}let Re;if(Ze){Re=new Float32Array(s);for(let pe=0;pe<this.bodies.length;pe++){let Me=this.bodies[pe];Me.restExclusionRadius>0&&Re.fill(Me.restExclusionRadius,Me.vertOffset,Me.vertOffset+Me.vertexCount)}}this.packedVertRestExcl=Re;let pt=this.collectActiveStitchFilters(),xt=this.contact.filterRings<=1&&this.contact.restExclusionRadius<=0&&!Re&&pt.length===0?{vtExcluded:{rowPtr:new Uint32Array(s+1),colIndices:new Uint32Array},eeExcluded:{rowPtr:new Uint32Array(v+1),colIndices:new Uint32Array}}:Wa(ze,H,s,this.contact.filterRings,qe,this.contact.restExclusionRadius,this.contact.edgeEps,pt,Re,de);this.cpuState={numVertices:s,numGroups:a,positions:T,velocities:K,prevVelocities:G,masses:ee,pinned:le,pinTargets:oe,externalForces:ne,groupIds:re,dampingRates:E,frictionCoefs:O,clothFrictionCoefs:j,contactRadii:te,faceStrainDamping:fe,tetStrainDamping:ge,graph:Zn(N,s),surfFaces:q,surfEdges:H,surfVertMask:ie,vertBodyIds:de,vertAllowSelf:U,vertCollisionFilter:Q,inactive:ae,disabled:se,vtExcluded:xt.vtExcluded,eeExcluded:xt.eeExcluded,contactSnapshot:null,faces:he,dmInv:M,faceArea:Ce,faceMu:ke,faceBulk:Se,faceSlope:me,hinges:D,hingeWeight:_e,hingeRestAngle:Pe,tets:W,tetDmInv:Fe,tetEffVolume:Ve,tetMu:Ee,tetLam:Te,springs:[],stitches:[],colliders:[],history:xe}}for(let V of this.bodies)V.hasLiveState=!0,V.flagsDirty=!1,V.aabbGpuEpoch=-1,V.extForceDirtyMin=1/0,V.extForceDirtyMax=-1;this.topologyDirty=!1,this.bodyFlagsDirty=!1,this.renderExportStale=!1,this.extForceDirty=!1,this.materialDirty=!1,this.collidersDirty=!0,this.constraintsDirty=!0,this.filtersDirty=!1,this.groupQuietTime=Array(a).fill(0),this.groupSleeping=Array(a).fill(!1);let Z=Math.max(a,this.groupWakeEpoch.length);for(;this.groupWakeEpoch.length<Z;)this.groupWakeEpoch.push(0);for(let V=0;V<Z;V++)this.groupWakeEpoch[V]=this.groupWakeEpoch[V]+1>>>0;this.sleepStepsSincePoll=0,this.attachments.length>0&&this.markRigidTopologyDirty(),this.emit("topologyRebuilt",{vertexCount:o,triangleCount:h,tetCount:g})}syncDynamicStateToBackend(e){if(this.bodies.length===0&&this.rigidBodies.length===0)return;let t=this.bodies.length>0;if(t&&this.gpu&&e&&(this.pendingPatchCount>0||this.pendingRangeImpulses.length>0)&&this.flushPendingPatchesToEncoder(e),t&&this.bodyFlagsDirty){if(this.gpu&&e){for(let a=0;a<this.bodies.length;a++){let i=this.bodies[a];if(!i.flagsDirty||!i.hasLiveState)continue;let r=!i.enabled||this.sleepingCfg.enabled&&!!this.groupSleeping[i.solverGroup],s=!i.enabled,o=!this.isBodyRenderExportActive(i),u=(r?Ss:0)|(s?Cs:0)|(o?Bs:0);this.gpu.encodeRangeFlags(e,i.vertOffset,i.vertexCount,805339136,u),i.flagsDirty=!1}let n=Math.max(this.contact.queryRadius,this.contact.bodyContactRadius)+.05;for(let a=0;a<this.bodies.length;a++){let i=this.bodies[a];i.wakeNeighborsPending&&=(i.hasLiveState&&this.sleepingCfg.enabled&&(this.gpu.encodeWakeNeighborsOfBody(e,a,n),this.gpuWakePendingSteps=Math.max(this.gpuWakePendingSteps,12),this.sleepStepsSincePoll=10),!1)}}else if(this.cpuState)for(let n=0;n<this.bodies.length;n++){let a=this.bodies[n];a.flagsDirty&&a.hasLiveState&&this.syncCpuBodyFlags(a),a.wakeNeighborsPending=!1}this.bodyFlagsDirty=!1}if(t&&this.extForceDirty){if(this.gpu&&e)for(let n=0;n<this.bodies.length;n++){let a=this.bodies[n];if(a.extForceDirtyMin>a.extForceDirtyMax)continue;let i=a.extForceDirtyMin,r=a.extForceDirtyMax-i+1;r*4>this.extForceScratch.length&&(this.extForceScratch=new Float32Array(Math.max(r,256)*4));for(let s=0;s<r;s++){let o=(i+s)*3,u=s*4;this.extForceScratch[u]=a.extForces[o],this.extForceScratch[u+1]=a.extForces[o+1],this.extForceScratch[u+2]=a.extForces[o+2],this.extForceScratch[u+3]=0}this.gpu.encodeUploadExtForceRange(e,a.vertOffset+i,this.extForceScratch,r),a.extForceDirtyMin=1/0,a.extForceDirtyMax=-1}else if(this.cpuState)for(let n=0;n<this.bodies.length;n++){let a=this.bodies[n];if(a.extForceDirtyMin>a.extForceDirtyMax)continue;let i=a.extForceDirtyMin,r=a.extForceDirtyMax+1;this.cpuState.externalForces.set(a.extForces.subarray(i*3,r*3),(a.vertOffset+i)*3),a.extForceDirtyMin=1/0,a.extForceDirtyMax=-1}this.extForceDirty=!1}if(t&&this.materialDirty){if(this.gpu&&e){this.vertPropsScratch.length<this.packedVertCount*4&&(this.vertPropsScratch=new Float32Array(this.packedVertCount*4)),this.clothMatScratch.length<this.packedClothFaceCount*4&&(this.clothMatScratch=new Float32Array(this.packedClothFaceCount*4)),this.hingeMatScratch.length<this.packedHingeCount*4&&(this.hingeMatScratch=new Float32Array(this.packedHingeCount*4)),this.tetDataScratch.length<this.packedTetCount*12&&(this.tetDataScratch=new Float32Array(this.packedTetCount*12));let n=Math.max(1,this.bodies.length)*4;this.bodyParamsScratch.length<n&&(this.bodyParamsScratch=new Float32Array(n));let a=this.vertPropsScratch.subarray(0,this.packedVertCount*4),i=this.clothMatScratch.subarray(0,this.packedClothFaceCount*4),r=this.hingeMatScratch.subarray(0,this.packedHingeCount*4),s=this.tetDataScratch.subarray(0,this.packedTetCount*12),o=this.bodyParamsScratch.subarray(0,n);o.fill(0);let u=0,l=0,c=0;for(let d=0;d<this.bodies.length;d++){let p=this.bodies[d],f=p.clothMat?.dampingRate??p.tetMat?.dampingRate??0,g=p.clothMat?.friction??p.tetMat?.friction??.6,h=p.clothMat?.clothFriction??p.tetMat?.clothFriction??g,v=p.clothMat?.contactRadius??p.tetMat?.contactRadius??0;o[d*4]=p.clothMat?.strainDamping??p.tetMat?.strainDamping??0;for(let m=0;m<p.vertexCount;m++){let b=(p.vertOffset+m)*4;a[b]=f,a[b+1]=g,a[b+2]=h,a[b+3]=v}if(p.clothTopo&&p.clothMat){let{mu:m,bulk:b,slope:w}=Or(p.clothMat.triKe,p.clothMat.triKa);for(let y=0;y<p.clothTopo.numFaces;y++)i[u*4]=p.clothTopo.faceArea[y],i[u*4+1]=m,i[u*4+2]=b,i[u*4+3]=w,u++;for(let y=0;y<p.clothTopo.numHinges;y++)r[l*4]=p.clothMat.edgeKe*p.clothTopo.hingeRestLength[y],r[l*4+1]=p.clothTopo.hingeRestAngle[y],l++}else if(p.tetTopo&&p.tetMat){let{mu:m,lam:b}=Ur(p.tetMat.youngModulus,p.tetMat.poissonRatio,p.tetMat.lameShift??!0);for(let w=0;w<p.tetTopo.numTets;w++){let y=p.tetTopo.tetVolume[w]*(p.tetStiffnessScale?p.tetStiffnessScale[w]:1),_=w*9,B=c*12;s[B]=p.tetTopo.tetDmInv[_],s[B+1]=p.tetTopo.tetDmInv[_+1],s[B+2]=p.tetTopo.tetDmInv[_+2],s[B+3]=y,s[B+4]=p.tetTopo.tetDmInv[_+3],s[B+5]=p.tetTopo.tetDmInv[_+4],s[B+6]=p.tetTopo.tetDmInv[_+5],s[B+7]=m,s[B+8]=p.tetTopo.tetDmInv[_+6],s[B+9]=p.tetTopo.tetDmInv[_+7],s[B+10]=p.tetTopo.tetDmInv[_+8],s[B+11]=b,c++}}}this.gpu.encodeUploadMaterialBuffers(e,a,i,r,s,o)}else if(this.cpuState){let n=0,a=0,i=0;for(let r=0;r<this.bodies.length;r++){let s=this.bodies[r],o=s.clothMat?.dampingRate??s.tetMat?.dampingRate??0,u=s.clothMat?.friction??s.tetMat?.friction??.6,l=s.clothMat?.clothFriction??s.tetMat?.clothFriction??u,c=s.clothMat?.contactRadius??s.tetMat?.contactRadius??0,d=s.clothMat?.strainDamping??s.tetMat?.strainDamping??0;for(let p=0;p<s.vertexCount;p++)this.cpuState.dampingRates[s.vertOffset+p]=o,this.cpuState.frictionCoefs[s.vertOffset+p]=u,this.cpuState.clothFrictionCoefs&&(this.cpuState.clothFrictionCoefs[s.vertOffset+p]=l),this.cpuState.contactRadii[s.vertOffset+p]=c;if(s.clothTopo&&s.clothMat){let{mu:p,bulk:f,slope:g}=Or(s.clothMat.triKe,s.clothMat.triKa);for(let h=0;h<s.clothTopo.numFaces;h++)this.cpuState.faceMu[n]=p,this.cpuState.faceBulk[n]=f,this.cpuState.faceSlope[n]=g,this.cpuState.faceStrainDamping[n]=d,n++;for(let h=0;h<s.clothTopo.numHinges;h++)this.cpuState.hingeWeight[a]=s.clothMat.edgeKe*s.clothTopo.hingeRestLength[h],a++}else if(s.tetTopo&&s.tetMat){let{mu:p,lam:f}=Ur(s.tetMat.youngModulus,s.tetMat.poissonRatio,s.tetMat.lameShift??!0);for(let g=0;g<s.tetTopo.numTets;g++)this.cpuState.tetMu[i]=p,this.cpuState.tetLam[i]=f,this.cpuState.tetStrainDamping[i]=d,i++}}}this.materialDirty=!1}if(this.collidersDirty){let n=this.analyticColliders.length;if(this.gpu&&e){n*28>this.analyticScratch.length&&(this.analyticScratch=new Float32Array(Math.max(n,16)*28),this.analyticScratchU32=new Uint32Array(this.analyticScratch.buffer));let a={plane:0,sphere:1,capsule:2,box:3,cylinder:4};for(let i=0;i<n;i++){let r=this.analyticColliders[i],s=i*28;this.analyticScratch[s]=a[r.type],this.analyticScratch[s+1]=+!!r.enabled,this.analyticScratch[s+2]=r.friction,this.analyticScratch[s+3]=r.radius,this.analyticScratch[s+4]=r.p0[0],this.analyticScratch[s+5]=r.p0[1],this.analyticScratch[s+6]=r.p0[2],this.analyticScratchU32[s+7]=Yr(r.collisionGroup,r.collisionMask),this.analyticScratch[s+8]=r.p1[0],this.analyticScratch[s+9]=r.p1[1],this.analyticScratch[s+10]=r.p1[2],this.analyticScratch[s+11]=0,this.analyticScratch[s+12]=r.prevP0[0],this.analyticScratch[s+13]=r.prevP0[1],this.analyticScratch[s+14]=r.prevP0[2],this.analyticScratch[s+15]=0,this.analyticScratch[s+16]=r.prevP1[0],this.analyticScratch[s+17]=r.prevP1[1],this.analyticScratch[s+18]=r.prevP1[2],this.analyticScratch[s+19]=0,this.analyticScratch[s+20]=r.quat[0],this.analyticScratch[s+21]=r.quat[1],this.analyticScratch[s+22]=r.quat[2],this.analyticScratch[s+23]=r.quat[3],this.analyticScratch[s+24]=r.prevQuat[0],this.analyticScratch[s+25]=r.prevQuat[1],this.analyticScratch[s+26]=r.prevQuat[2],this.analyticScratch[s+27]=r.prevQuat[3]}this.gpu.encodeUploadAnalyticColliders(e,this.analyticScratch,n)}else this.cpuState&&(this.cpuState.colliders=this.analyticColliders.map(a=>({type:a.type,enabled:a.enabled,friction:a.friction,p0:[...a.p0],p1:[...a.p1],prevP0:[...a.prevP0],prevP1:[...a.prevP1],quat:[...a.quat],prevQuat:[...a.prevQuat],radius:a.radius,collisionGroup:a.collisionGroup,collisionMask:a.collisionMask})));this.collidersDirty=!1}if(t&&this.constraintsDirty){let n=this.springs.length,a=this.stitches.length;if(this.gpu&&e){n*16>this.springScratch.length&&(this.springScratch=new Float32Array(Math.max(n,64)*16),this.springScratchU32=new Uint32Array(this.springScratch.buffer)),a*8>this.stitchScratch.length&&(this.stitchScratch=new Float32Array(Math.max(a,64)*8),this.stitchScratchU32=new Uint32Array(this.stitchScratch.buffer));let i=this.springScratchU32;for(let s=0;s<n;s++){let o=this.springs[s],u=o.body.vertOffset,l=s*16;this.springScratch[l]=o.target[0],this.springScratch[l+1]=o.target[1],this.springScratch[l+2]=o.target[2],this.springScratch[l+3]=o.stiffness,i[l+4]=u+o.localVerts[0],i[l+5]=u+o.localVerts[1],i[l+6]=u+o.localVerts[2],i[l+7]=u+o.localVerts[3],this.springScratch[l+8]=o.weights[0],this.springScratch[l+9]=o.weights[1],this.springScratch[l+10]=o.weights[2],this.springScratch[l+11]=o.weights[3],this.springScratch[l+12]=o.maxForce,this.springScratch[l+13]=o.damping,this.springScratch[l+14]=+!!o.enabled,this.springScratch[l+15]=0}let r=this.stitchScratchU32;for(let s=0;s<a;s++){let o=this.stitches[s],u=s*8;r[u]=o.bodyA.vertOffset+o.localA,r[u+1]=o.bodyB.vertOffset+o.localB0,r[u+2]=o.bodyB.vertOffset+o.localB1,r[u+3]=+!!o.enabled,this.stitchScratch[u+4]=o.ratio,this.stitchScratch[u+5]=o.stiffness,this.stitchScratch[u+6]=0,this.stitchScratch[u+7]=0}this.gpu.encodeUploadConstraints(e,this.springScratch,n,this.stitchScratch,a)}else this.cpuState&&(this.cpuState.springs=this.springs.filter(i=>i.enabled).map(i=>{let r=i.body.vertOffset;return{verts:[r+i.localVerts[0],r+i.localVerts[1],r+i.localVerts[2],r+i.localVerts[3]],weights:[...i.weights],tx:i.target[0],ty:i.target[1],tz:i.target[2],k:i.stiffness,maxForce:i.maxForce,damping:i.damping}}),this.cpuState.stitches=this.stitches.filter(i=>i.enabled).map(i=>({i:i.bodyA.vertOffset+i.localA,j:i.bodyB.vertOffset+i.localB0,k:i.bodyB.vertOffset+i.localB1,r:i.ratio,stiffness:i.stiffness})));this.constraintsDirty=!1}if(t&&this.filtersDirty){let n=this.collectActiveStitchFilters(),a=this.packedVertCount,i=this.packedSurfEdges.length/2,r=this.contact.filterRings<=1&&this.contact.restExclusionRadius<=0&&!this.packedVertRestExcl&&n.length===0?{vtExcluded:{rowPtr:new Uint32Array(a+1),colIndices:new Uint32Array},eeExcluded:{rowPtr:new Uint32Array(i+1),colIndices:new Uint32Array}}:Wa(this.packedSurfFaces3,this.packedSurfEdges,a,this.contact.filterRings,this.packedRestPos,this.contact.restExclusionRadius,this.contact.edgeEps,n,this.packedVertRestExcl,this.packedVertBodyIds);this.gpu?this.gpu.updateContactFilters(r.vtExcluded,r.eeExcluded,e):this.cpuState&&(this.cpuState.vtExcluded=r.vtExcluded,this.cpuState.eeExcluded=r.eeExcluded,this.cpuState.contactSnapshot=null),this.filtersDirty=!1}}emitNanOnce(){this._lastNanEmittedStep!==this._stepCount&&(this._lastNanEmittedStep=this._stepCount,this.emit("nanDetected",{stepCount:this._stepCount,simTime:this._simTime}))}hasMovedPins(){for(let e=0;e<this.bodies.length;e++)if(this.bodies[e].activeMovedPinCount>0)return!0;return!1}hasMovedSprings(){return this.movedSpringCount>0}snapshotSpringInterpEndpoints(){for(let e=0;e<this.springs.length;e++){let t=this.springs[e];t.enabled&&t.moved&&(t.interpStart[0]=t.prevTarget[0],t.interpStart[1]=t.prevTarget[1],t.interpStart[2]=t.prevTarget[2],t.interpEnd[0]=t.target[0],t.interpEnd[1]=t.target[1],t.interpEnd[2]=t.target[2])}}applyInterpolatedSprings(e,t){let n=!1;for(let a=0;a<this.springs.length;a++){let i=this.springs[a];i.enabled&&i.moved&&(t?(i.target[0]=i.interpEnd[0],i.target[1]=i.interpEnd[1],i.target[2]=i.interpEnd[2]):(i.target[0]=i.interpStart[0]+e*(i.interpEnd[0]-i.interpStart[0]),i.target[1]=i.interpStart[1]+e*(i.interpEnd[1]-i.interpStart[1]),i.target[2]=i.interpStart[2]+e*(i.interpEnd[2]-i.interpStart[2])),n=!0)}n&&(this.constraintsDirty=!0)}finalizeMovedSprings(){for(let e=0;e<this.springs.length;e++){let t=this.springs[e];t.moved&&=(t.prevTarget[0]=t.target[0],t.prevTarget[1]=t.target[1],t.prevTarget[2]=t.target[2],!1)}this.movedSpringCount=0}slerpQuatInPlace(e,t,n,a){let i=t[0]*n[0]+t[1]*n[1]+t[2]*n[2]+t[3]*n[3],r=i<0?-1:1,s=n[0]*r,o=n[1]*r,u=n[2]*r,l=n[3]*r;i*=r;let c,d,p,f;if(i>.9995)c=t[0]+a*(s-t[0]),d=t[1]+a*(o-t[1]),p=t[2]+a*(u-t[2]),f=t[3]+a*(l-t[3]);else{let h=Math.acos(Math.min(1,i)),v=Math.sin(h),m=Math.sin((1-a)*h)/v,b=Math.sin(a*h)/v;c=m*t[0]+b*s,d=m*t[1]+b*o,p=m*t[2]+b*u,f=m*t[3]+b*l}let g=1/(Math.hypot(c,d,p,f)||1);e[0]=c*g,e[1]=d*g,e[2]=p*g,e[3]=f*g}snapshotColliderInterpEndpoints(){for(let e=0;e<this.analyticColliders.length;e++){let t=this.analyticColliders[e];t.interpStartP0[0]=t.prevP0[0],t.interpStartP0[1]=t.prevP0[1],t.interpStartP0[2]=t.prevP0[2],t.interpStartP1[0]=t.prevP1[0],t.interpStartP1[1]=t.prevP1[1],t.interpStartP1[2]=t.prevP1[2],t.interpStartQuat[0]=t.prevQuat[0],t.interpStartQuat[1]=t.prevQuat[1],t.interpStartQuat[2]=t.prevQuat[2],t.interpStartQuat[3]=t.prevQuat[3],t.interpEndP0[0]=t.p0[0],t.interpEndP0[1]=t.p0[1],t.interpEndP0[2]=t.p0[2],t.interpEndP1[0]=t.p1[0],t.interpEndP1[1]=t.p1[1],t.interpEndP1[2]=t.p1[2],t.interpEndQuat[0]=t.quat[0],t.interpEndQuat[1]=t.quat[1],t.interpEndQuat[2]=t.quat[2],t.interpEndQuat[3]=t.quat[3]}for(let[e,t]of this.triMeshColliders){let n=this.tmInterpScratch.get(e);n||(n={startPos:[0,0,0],startQuat:[0,0,0,1],endPos:[0,0,0],endQuat:[0,0,0,1]},this.tmInterpScratch.set(e,n)),n.startPos[0]=t.prevPos[0],n.startPos[1]=t.prevPos[1],n.startPos[2]=t.prevPos[2],n.startQuat[0]=t.prevQuat[0],n.startQuat[1]=t.prevQuat[1],n.startQuat[2]=t.prevQuat[2],n.startQuat[3]=t.prevQuat[3],n.endPos[0]=t.pos[0],n.endPos[1]=t.pos[1],n.endPos[2]=t.pos[2],n.endQuat[0]=t.quat[0],n.endQuat[1]=t.quat[1],n.endQuat[2]=t.quat[2],n.endQuat[3]=t.quat[3]}}applyInterpolatedColliders(e,t){let n=!1;for(let a=0;a<this.analyticColliders.length;a++){let i=this.analyticColliders[a];if(t)i.p0[0]=i.interpEndP0[0],i.p0[1]=i.interpEndP0[1],i.p0[2]=i.interpEndP0[2],i.p1[0]=i.interpEndP1[0],i.p1[1]=i.interpEndP1[1],i.p1[2]=i.interpEndP1[2],i.quat[0]=i.interpEndQuat[0],i.quat[1]=i.interpEndQuat[1],i.quat[2]=i.interpEndQuat[2],i.quat[3]=i.interpEndQuat[3],n=!0;else{if(i.type==="plane"){if(i.baseNormal){this.slerpQuatInPlace(i.quat,i.interpStartQuat,i.interpEndQuat,e);let r=i.quat[0],s=i.quat[1],o=i.quat[2],u=i.quat[3],l=i.baseNormal[0],c=i.baseNormal[1],d=i.baseNormal[2],p=2*(s*d-o*c),f=2*(o*l-r*d),g=2*(r*c-s*l),h=l+u*p+(s*g-o*f),v=c+u*f+(o*p-r*g),m=d+u*g+(r*f-s*p),b=1/(Math.hypot(h,v,m)||1);i.p0[0]=h*b,i.p0[1]=v*b,i.p0[2]=m*b}i.p1[0]=i.interpStartP1[0]+e*(i.interpEndP1[0]-i.interpStartP1[0])}else if(i.type==="capsule"&&i.baseCapA&&i.baseCapB){let r=.5*(i.interpStartP0[0]+i.interpStartP1[0]),s=.5*(i.interpStartP0[1]+i.interpStartP1[1]),o=.5*(i.interpStartP0[2]+i.interpStartP1[2]),u=.5*(i.interpEndP0[0]+i.interpEndP1[0]),l=.5*(i.interpEndP0[1]+i.interpEndP1[1]),c=.5*(i.interpEndP0[2]+i.interpEndP1[2]),d=r+e*(u-r),p=s+e*(l-s),f=o+e*(c-o);this.slerpQuatInPlace(i.quat,i.interpStartQuat,i.interpEndQuat,e);let g=i.quat[0],h=i.quat[1],v=i.quat[2],m=i.quat[3],b=i.baseCapA[0],w=i.baseCapA[1],y=i.baseCapA[2],_=2*(h*y-v*w),B=2*(v*b-g*y),S=2*(g*w-h*b);i.p0[0]=d+b+m*_+(h*S-v*B),i.p0[1]=p+w+m*B+(v*_-g*S),i.p0[2]=f+y+m*S+(g*B-h*_);let C=i.baseCapB[0],z=i.baseCapB[1],F=i.baseCapB[2],x=2*(h*F-v*z),R=2*(v*C-g*F),M=2*(g*z-h*C);i.p1[0]=d+C+m*x+(h*M-v*R),i.p1[1]=p+z+m*R+(v*x-g*M),i.p1[2]=f+F+m*M+(g*R-h*x)}else i.p0[0]=i.interpStartP0[0]+e*(i.interpEndP0[0]-i.interpStartP0[0]),i.p0[1]=i.interpStartP0[1]+e*(i.interpEndP0[1]-i.interpStartP0[1]),i.p0[2]=i.interpStartP0[2]+e*(i.interpEndP0[2]-i.interpStartP0[2]),this.slerpQuatInPlace(i.quat,i.interpStartQuat,i.interpEndQuat,e);n=!0}}for(let[a,i]of this.triMeshColliders){let r=this.tmInterpScratch.get(a);r&&(t?(i.pos[0]=r.endPos[0],i.pos[1]=r.endPos[1],i.pos[2]=r.endPos[2],i.quat[0]=r.endQuat[0],i.quat[1]=r.endQuat[1],i.quat[2]=r.endQuat[2],i.quat[3]=r.endQuat[3]):(i.pos[0]=r.startPos[0]+e*(r.endPos[0]-r.startPos[0]),i.pos[1]=r.startPos[1]+e*(r.endPos[1]-r.startPos[1]),i.pos[2]=r.startPos[2]+e*(r.endPos[2]-r.startPos[2]),this.slerpQuatInPlace(i.quat,r.startQuat,r.endQuat,e)))}n&&(this.collidersDirty=!0)}applyInterpolatedPins(e,t){for(let n=0;n<this.bodies.length;n++){let a=this.bodies[n],i=a.movedPinCount;if(i===0||a.disposed)continue;let r=a.movedPins,s=a.prevPinTargets,o=a.pinTargets;for(let u=0;u<i;u++){let l=r[u];if(a.pinned[l]===0||!(a.pinMovedMark[l]&2)||a.pinCapturedOnGpu[l]!==0)continue;let c=l*3,d=t?o[c]:s[c]+e*(o[c]-s[c]),p=t?o[c+1]:s[c+1]+e*(o[c+1]-s[c+1]),f=t?o[c+2]:s[c+2]+e*(o[c+2]-s[c+2]);if(this.gpu)this.queuePinPatch(a.vertOffset+l,Sr,d,p,f);else if(this.cpuState){let g=a.vertOffset+l;this.cpuState.pinned[g]=1,this.cpuState.pinTargets[g*3]=d,this.cpuState.pinTargets[g*3+1]=p,this.cpuState.pinTargets[g*3+2]=f}}}}finalizeMovedPins(){for(let e=0;e<this.bodies.length;e++){let t=this.bodies[e],n=t.movedPinCount;if(n===0)continue;let a=t.movedPins,i=t.prevPinTargets,r=t.pinTargets,s=t.pinMovedMark;for(let o=0;o<n;o++){let u=a[o];if(s[u]&2){let l=u*3;i[l]=r[l],i[l+1]=r[l+1],i[l+2]=r[l+2]}s[u]=0}t.movedPinCount=0,t.activeMovedPinCount=0}}hasMovedColliders(){for(let e=0;e<this.analyticColliders.length;e++){let t=this.analyticColliders[e];if(t.prevP0[0]!==t.p0[0]||t.prevP0[1]!==t.p0[1]||t.prevP0[2]!==t.p0[2]||t.prevP1[0]!==t.p1[0]||t.prevP1[1]!==t.p1[1]||t.prevP1[2]!==t.p1[2]||t.prevQuat[0]!==t.quat[0]||t.prevQuat[1]!==t.quat[1]||t.prevQuat[2]!==t.quat[2]||t.prevQuat[3]!==t.quat[3])return!0}for(let e of this.triMeshColliders.values())if(e.prevPos[0]!==e.pos[0]||e.prevPos[1]!==e.pos[1]||e.prevPos[2]!==e.pos[2]||e.prevQuat[0]!==e.quat[0]||e.prevQuat[1]!==e.quat[1]||e.prevQuat[2]!==e.quat[2]||e.prevQuat[3]!==e.quat[3])return!0;return!1}advanceColliderPrevPoses(){let e=!1;for(let t of this.analyticColliders)(t.prevP0[0]!==t.p0[0]||t.prevP0[1]!==t.p0[1]||t.prevP0[2]!==t.p0[2]||t.prevP1[0]!==t.p1[0]||t.prevP1[1]!==t.p1[1]||t.prevP1[2]!==t.p1[2]||t.prevQuat[0]!==t.quat[0]||t.prevQuat[1]!==t.quat[1]||t.prevQuat[2]!==t.quat[2]||t.prevQuat[3]!==t.quat[3])&&(t.prevP0[0]=t.p0[0],t.prevP0[1]=t.p0[1],t.prevP0[2]=t.p0[2],t.prevP1[0]=t.p1[0],t.prevP1[1]=t.p1[1],t.prevP1[2]=t.p1[2],t.prevQuat[0]=t.quat[0],t.prevQuat[1]=t.quat[1],t.prevQuat[2]=t.quat[2],t.prevQuat[3]=t.quat[3],e=!0);for(let t of this.triMeshColliders.values())t.prevPos[0]=t.pos[0],t.prevPos[1]=t.pos[1],t.prevPos[2]=t.pos[2],t.prevQuat[0]=t.quat[0],t.prevQuat[1]=t.quat[1],t.prevQuat[2]=t.quat[2],t.prevQuat[3]=t.quat[3];e&&(this.collidersDirty=!0)}ensureRigidTopologyBuilt(){if(!this.rigidTopologyDirty)return;this.rigidTopologyDirty=!1;let e=this.rigidBodies.length;if(e===0){this.cpuRigidScene=null,this.gpu?.getRigidPipeline()&&this.gpu.uploadRigidTopology({numBodies:0,numObjects:0,numGroups:0,numJoints:0,numShapes:0,numAttachments:0,bodyPose:new Float32Array,bodyPoseRest:new Float32Array,bodyVel:new Float32Array,bodyExtWrench:new Float32Array,bodyMassProps:new Float32Array,objFreeCount:new Float32Array,groupInvSize:new Float32Array,jointEdges:new Uint32Array,excludedBodyEdges:new Uint32Array,jointMeta:new Float32Array,jointControl:new Float32Array,rigidShapes:new Float32Array,attachments:new Float32Array,historyAtStepStart:this.rigidCfg.historyAtStepStart,rigidContactEnabled:this.rigidCfg.rigidContact,contactDetectionMargin:this.rigidCfg.contactDetectionMargin,contactCapacity:this.rigidCfg.contactCapacity});return}let t=this.assertRigidEnabled(),n=this.cpuRigidScene,a=[];for(let A=0;A<e;A++){let $=this.rigidBodies[A];$.hasLiveState&&$.index>=0&&a.push({oldIndex:$.index,newIndex:A,migratePos:!$.posDirtySinceSync,migrateRot:!$.rotDirtySinceSync,migrateLinVel:!$.linVelDirtySinceSync,migrateAngVel:!$.angVelDirtySinceSync,migrateHistory:!0}),$.index=A}let i=[];for(let A=0;A<this.joints.length;A++){let $=this.joints[A];$.hasLiveState&&$.index>=0&&i.push({oldIndex:$.index,newIndex:A}),$.index=A}let r=new Int32Array(e);for(let A=0;A<e;A++)r[A]=A;let s=A=>{for(;r[A]!==A;)r[A]=r[r[A]],A=r[A];return A},o=(A,$)=>{let Y=s(A),Z=s($);Y!==Z&&(r[Z]=Y)},u=[],l=[];for(let A of this.joints)A.enabled&&A.parent!==null&&(o(A.parent.index,A.child.index),u.push(A.parent.index,A.child.index),A.collideConnected||l.push(A.parent.index,A.child.index));let c=new Map,d=new Int32Array(e),p=0;for(let A=0;A<e;A++){let $=this.rigidBodies[A],Y=$.userArticulation===void 0?`c:${s(A)}`:`u:${$.userArticulation}`,Z=c.get(Y);Z===void 0&&(Z=p++,c.set(Y,Z)),d[A]=Z}let f=new Int32Array(e),g=1;this.rigidCfg.scaleBy==="articulation"&&(f.set(d),g=p);let h=new Float32Array(p),v=new Float32Array(g);for(let A=0;A<e;A++)this.rigidBodies[A].kinematic||(h[d[A]]+=1),v[f[A]]+=1;let m=new Float32Array(g);for(let A=0;A<g;A++)m[A]=1/Math.max(v[A],1);let b=Uint32Array.from(u),w=Uint32Array.from(l);if(this.gpu){let A=new Float32Array(e*8),$=new Float32Array(e*8),Y=new Float32Array(e*8),Z=new Float32Array(e*8),V=new Float32Array(e*28),T=new Uint32Array(V.buffer),K=0;for(let U=0;U<e;U++){let Q=this.rigidBodies[U];K+=Q.shapes.length,A.set(Q.pos,U*8),A.set(Q.rot,U*8+4),$.set(Q.restPos,U*8),$.set(Q.restRot,U*8+4),Y.set(Q.linVel,U*8),Y[U*8+3]=Q.adaptiveScale,Y.set(Q.angVel,U*8+4),Y[U*8+7]=Q.angularDamping,Z.set(Q.extForce,U*8),Z.set(Q.extTorque,U*8+4);let ae=U*28,se=(+!!Q.kinematic|(d[U]&32767)<<1|(f[U]&32767)<<16)>>>0;V[ae+0]=Q.com[0],V[ae+1]=Q.com[1],V[ae+2]=Q.com[2],V[ae+3]=Q.mass,V[ae+4]=Q.inertia[0],V[ae+5]=Q.inertia[1],V[ae+6]=Q.inertia[2],V[ae+7]=Q.invMass,V[ae+8]=Q.inertia[3],V[ae+9]=Q.inertia[4],V[ae+10]=Q.inertia[5],T[ae+11]=se,V[ae+12]=Q.inertia[6],V[ae+13]=Q.inertia[7],V[ae+14]=Q.inertia[8],T[ae+15]=(Q.collisionGroup&65535|(Q.collisionMask&65535)<<16)>>>0,V[ae+16]=Q.invInertia[0],V[ae+17]=Q.invInertia[1],V[ae+18]=Q.invInertia[2],V[ae+20]=Q.invInertia[3],V[ae+21]=Q.invInertia[4],V[ae+22]=Q.invInertia[5],V[ae+24]=Q.invInertia[6],V[ae+25]=Q.invInertia[7],V[ae+26]=Q.invInertia[8]}let G=this.joints.length,ee=new Float32Array(G*32),le=new Float32Array(G*4),oe=new Int32Array(ee.buffer),ne=new Uint32Array(ee.buffer);for(let U=0;U<G;U++){let Q=this.joints[U],ae=U*32;ne[ae+0]=Q.typeCode,ne[ae+1]=+!!Q.enabled,oe[ae+2]=Q.parent?Q.parent.index:-1,oe[ae+3]=Q.child.index,ee[ae+4]=Q.parentAnchor[0],ee[ae+5]=Q.parentAnchor[1],ee[ae+6]=Q.parentAnchor[2],ee[ae+7]=Q.restAngle,ee[ae+8]=Q.parentRot[0],ee[ae+9]=Q.parentRot[1],ee[ae+10]=Q.parentRot[2],ee[ae+11]=Q.parentRot[3],ee[ae+12]=Q.childAnchor[0],ee[ae+13]=Q.childAnchor[1],ee[ae+14]=Q.childAnchor[2],ee[ae+15]=Q.linearKe,ee[ae+16]=Q.childRot[0],ee[ae+17]=Q.childRot[1],ee[ae+18]=Q.childRot[2],ee[ae+19]=Q.childRot[3],ee[ae+20]=Q.axis[0],ee[ae+21]=Q.axis[1],ee[ae+22]=Q.axis[2],ee[ae+23]=Q.angularKe,ee[ae+24]=Q.linearKd,ee[ae+25]=Q.angularKd,ee[ae+26]=Q.limitLower,ee[ae+27]=Q.limitUpper,ee[ae+28]=Q.limitKe,ee[ae+29]=Q.limitKd,ee[ae+30]=Q.driveKe,ee[ae+31]=Q.driveKd,le[U*4+0]=Q.targetQ,le[U*4+1]=Q.targetQd,le[U*4+2]=Q.restAngle}let re=new Float32Array(K*16),E=new Uint32Array(re.buffer),O=0;for(let U=0;U<e;U++){let Q=this.rigidBodies[U];for(let ae of Q.shapes){let se=O*16;E[se+0]=U,E[se+1]=ae.type==="sphere"?0:ae.type==="box"?1:2,re[se+2]=ae.friction,re[se+3]=ae.margin,re[se+4]=ae.localPos[0],re[se+5]=ae.localPos[1],re[se+6]=ae.localPos[2],re[se+7]=ae.ke,re[se+8]=ae.localRot[0],re[se+9]=ae.localRot[1],re[se+10]=ae.localRot[2],re[se+11]=ae.localRot[3],re[se+12]=ae.extents[0],re[se+13]=ae.extents[1],re[se+14]=ae.extents[2],re[se+15]=ae.kd,O++}}let j=this.attachments.length,te=new Float32Array(j*8),ie=new Uint32Array(te.buffer);for(let U=0;U<j;U++){let Q=this.attachments[U],ae=U*8;ie[ae+0]=Q.body.index,ie[ae+1]=Q.deformable.vertOffset+Q.localVertex,ie[ae+2]=+!!Q.enabled,te[ae+3]=Q.stiffness,te[ae+4]=Q.localPoint[0],te[ae+5]=Q.localPoint[1],te[ae+6]=Q.localPoint[2],te[ae+7]=Q.damping}let de={numBodies:e,numObjects:p,numGroups:g,numJoints:G,numShapes:K,numAttachments:j,bodyPose:A,bodyPoseRest:$,bodyVel:Y,bodyExtWrench:Z,bodyMassProps:V,objFreeCount:h,groupInvSize:m,jointEdges:b,excludedBodyEdges:w,jointMeta:ee,jointControl:le,rigidShapes:re,attachments:te,historyAtStepStart:this.rigidCfg.historyAtStepStart,rigidContactEnabled:this.rigidCfg.rigidContact,contactDetectionMargin:this.rigidCfg.contactDetectionMargin,contactCapacity:this.rigidCfg.contactCapacity};this.gpu.uploadRigidTopology(de,this._stepCount,this._simTime,a,i);for(let U=0;U<e;U++){let Q=this.rigidBodies[U];Q.hasLiveState=!0,Q.posDirtySinceSync=!1,Q.rotDirtySinceSync=!1,Q.linVelDirtySinceSync=!1,Q.angVelDirtySinceSync=!1}for(let U=0;U<G;U++)this.joints[U].hasLiveState=!0;this.rigidExtWrenchDirty=!1,this.collidersDirty=!0;return}let y=new Float32Array(e*3),_=new Float32Array(e*4),B=new Float32Array(e*3),S=new Float32Array(e*4),C=new Float32Array(e*3),z=new Float32Array(e*3),F=new Float32Array(e*3),x=new Float32Array(e*3),R=new Float32Array(e*3),M=new Float32Array(e),k=new Float32Array(e),D=new Float32Array(e*9),I=new Float32Array(e*9),W=new Float32Array(e),P=new Uint8Array(e),q=new Uint16Array(e),H=new Uint16Array(e),N=new Float32Array(e),L=[];for(let A=0;A<e;A++){let $=this.rigidBodies[A];y.set($.pos,A*3),_.set($.rot,A*4),B.set($.restPos,A*3),S.set($.restRot,A*4),C.set($.linVel,A*3),z.set($.angVel,A*3),F.set($.extForce,A*3),x.set($.extTorque,A*3),R.set($.com,A*3),M[A]=$.mass,k[A]=$.invMass,D.set($.inertia,A*9),I.set($.invInertia,A*9),W[A]=$.angularDamping,P[A]=+!!$.kinematic,q[A]=$.collisionGroup,H[A]=$.collisionMask,N[A]=$.adaptiveScale;for(let Y of $.shapes)L.push({bodyIndex:A,type:Y.type==="sphere"?0:Y.type==="box"?1:2,localPos:[...Y.localPos],localRot:[...Y.localRot],extents:[...Y.extents],friction:Y.friction,ke:Y.ke,kd:Y.kd,margin:Y.margin})}let J=this.joints.map(A=>({type:A.typeCode,enabled:A.enabled,parent:A.parent?A.parent.index:-1,child:A.child.index,parentAnchor:[...A.parentAnchor],parentRot:[...A.parentRot],childAnchor:[...A.childAnchor],childRot:[...A.childRot],axis:[...A.axis],linearKe:A.linearKe,angularKe:A.angularKe,linearKd:A.linearKd,angularKd:A.angularKd,limitLower:A.limitLower,limitUpper:A.limitUpper,limitKe:A.limitKe,limitKd:A.limitKd,targetQ:A.targetQ,targetQd:A.targetQd,driveKe:A.driveKe,driveKd:A.driveKd,restAngle:A.restAngle,anglePrev:A.restAngle})),X=this.attachments.map(A=>({enabled:A.enabled,bodyIndex:A.body.index,vertexIndex:A.deformable.vertOffset+A.localVertex,localPoint:[...A.localPoint],stiffness:A.stiffness,damping:A.damping}));if(this.cpuRigidScene={numBodies:e,numObjects:p,numGroups:g,bodyPos:y,bodyRot:_,bodyPosPrev:new Float32Array(y),bodyRotPrev:new Float32Array(_),bodyPosRest:B,bodyRotRest:S,bodyLinVel:C,bodyAngVel:z,bodyExtForce:F,bodyExtTorque:x,bodyCom:R,bodyMass:M,bodyInvMass:k,bodyInertia:D,bodyInvInertia:I,bodyAngDamping:W,bodyKinematic:P,bodyCollisionGroup:q,bodyCollisionMask:H,bodyObject:d,bodyGroup:f,adaptiveScale:N,graph:Zn(b,e),excludedBodyPairs:Zn(w,e),rigidContactEnabled:this.rigidCfg.rigidContact,contactDetectionMargin:this.rigidCfg.contactDetectionMargin,activeContacts:[],joints:J,shapes:L,attachments:X,history:gi(e,g,t),historyAtStepStart:this.rigidCfg.historyAtStepStart,scaleCarryRatio:t.scaleCarryRatio,bodyInertiaPos:new Float32Array(e*3),bodyInertiaRot:new Float32Array(e*4),bodyForces:new Float32Array(e*3),bodyTorques:new Float32Array(e*3),gradBodyFrame:new Float32Array(e*6)},n&&(a.length>0||i.length>0)){let A=this.cpuRigidScene;for(let $=0;$<a.length;$++){let Y=a[$];if(Y.oldIndex<0||Y.oldIndex>=n.numBodies)continue;let Z=Y.oldIndex*3,V=Y.newIndex*3,T=Y.oldIndex*4,K=Y.newIndex*4,G=Y.oldIndex*6,ee=Y.newIndex*6;if(Y.migratePos&&(A.bodyPos.set(n.bodyPos.subarray(Z,Z+3),V),A.bodyPosPrev.set(n.bodyPosPrev.subarray(Z,Z+3),V)),Y.migrateRot&&(A.bodyRot.set(n.bodyRot.subarray(T,T+4),K),A.bodyRotPrev.set(n.bodyRotPrev.subarray(T,T+4),K)),Y.migrateLinVel&&A.bodyLinVel.set(n.bodyLinVel.subarray(Z,Z+3),V),Y.migrateAngVel?(A.bodyAngVel.set(n.bodyAngVel.subarray(Z,Z+3),V),A.adaptiveScale[Y.newIndex]=n.adaptiveScale[Y.oldIndex]):Y.migrateHistory&&(A.adaptiveScale[Y.newIndex]=n.adaptiveScale[Y.oldIndex]),Y.migrateHistory){A.history.rotation.set(n.history.rotation.subarray(T,T+4),K),A.history.lastGradient.set(n.history.lastGradient.subarray(G,G+6),ee),A.history.lastUpdate.set(n.history.lastUpdate.subarray(G,G+6),ee);let le=A.history.historyWindow;if(le>1&&n.history.historyWindow===le){let oe=(le-1)*12;A.history.older.set(n.history.older.subarray(Y.oldIndex*oe,(Y.oldIndex+1)*oe),Y.newIndex*oe)}}}for(let $=0;$<i.length;$++){let Y=i[$];Y.oldIndex>=0&&Y.oldIndex<n.joints.length&&Y.newIndex<A.joints.length&&(A.joints[Y.newIndex].anglePrev=n.joints[Y.oldIndex].anglePrev)}}for(let A=0;A<e;A++){let $=this.rigidBodies[A];$.hasLiveState=!0,$.posDirtySinceSync=!1,$.rotDirtySinceSync=!1,$.linVelDirtySinceSync=!1,$.angVelDirtySinceSync=!1}for(let A=0;A<this.joints.length;A++)this.joints[A].hasLiveState=!0;this.rigidExtWrenchDirty=!1}syncRigidDynamicState(e){if(!this.rigidExtWrenchDirty||this.rigidBodies.length===0)return;this.rigidExtWrenchDirty=!1;let t=this.rigidBodies.length;if(this.gpu&&e){this.rigidExtWrenchScratch.length<t*8&&(this.rigidExtWrenchScratch=new Float32Array(t*8));for(let n=0;n<t;n++){let a=this.rigidBodies[n];this.rigidExtWrenchScratch.set(a.extForce,n*8),this.rigidExtWrenchScratch.set(a.extTorque,n*8+4)}this.gpu.encodeUploadRigidExtWrenches(e,this.rigidExtWrenchScratch.subarray(0,t*8))}else if(this.cpuRigidScene)for(let n=0;n<t;n++){let a=this.rigidBodies[n];this.cpuRigidScene.bodyExtForce.set(a.extForce,n*3),this.cpuRigidScene.bodyExtTorque.set(a.extTorque,n*3)}}buildGpuStepUniforms(){let e=this.initialization==="inertial"?0:this.initialization==="adaptive"?1:2,t=this.contact.selfContact&&(this.bodies.length>1||this.bodies.length===1&&this.bodies[0].selfContact),n=this.contact.bodyContactRadius;for(let s=0;s<this.bodies.length;s++){let o=this.bodies[s].clothMat?.contactRadius??this.bodies[s].tetMat?.contactRadius??0;o>n&&(n=o)}let a=0,i=0;for(let s=0;s<this.analyticColliders.length;s++){let o=this.analyticColliders[s];o.enabled&&(o.type==="plane"?a++:i++)}let r=this._gpuStepUniforms;return r.dt=this.fixedDt,r.gravity=this.gravity,r.initMode=e,r.iterations=this.solverIterations,r.dat=this.contact.dat,r.datGamma=this.contact.datGamma,r.tetInversionGuard=this.contact.tetInversionGuard,r.tetMinJacobian=this.contact.tetMinJacobian,r.selfContact=t,r.refreshMode=this.contact.refreshMode,r.queryRadius=this.contact.queryRadius,r.clothContactRadius=this.contact.clothContactRadius,r.clothContactStiffness=this.contact.clothContactStiffness,r.bodyContactRadius=this.contact.bodyContactRadius,r.maxBodyContactRadius=n,r.bodyContactStiffness=this.contact.bodyContactStiffness,r.analyticSurfaceContact=this.contact.analyticSurfaceContact,r.frictionEps=this.contact.frictionEps,r.edgeEps=this.contact.edgeEps,r.numAnalyticColliders=this.analyticColliders.length,r.numPlaneColliders=a,r.numNonPlaneColliders=i,r.numSprings=this.springs.length,r.numStitches=this.stitches.length,r.aabbPad=Math.max(this.contact.queryRadius,n)+.05,r.sleepingEnabled=this.sleepingCfg.enabled,r.sleepSpeedThreshold=this.sleepingCfg.speedThreshold,r.rigidIterations=this.rigidCfg.iterations,r}encodeStep(e,t=1,n){this.encodeStepInternal(e,t,n,null,!1)}encodeStepInternal(e,t,n,a,i){if(this.assertNotDisposed(),!this.gpu)throw new ye("encodeStep() requires WebGPU backend.");if(t<=0||this.bodies.length===0&&this.rigidBodies.length===0)return;if(this.allGroupsSleeping()){this.bodyFlagsDirty&&this.gpu.hasTopology&&this.syncDynamicStateToBackend(e),this._stepCount+=t,this._simTime+=t*this.fixedDt,this._lastSubstepCount=0,this._lastEncodeMs=0;return}let r=performance.now();this.ensureTopologyBuilt(),this.ensureRigidTopologyBuilt(),this.syncRigidDynamicState(e);let s=this.buildGpuStepUniforms(),o=this._stepCount+t,u=this._simTime+t*this.fixedDt,l=n?.exportRender??!0,c=a?a.movedCols:this.hasMovedColliders(),d=a?a.movedPins:this.hasMovedPins(),p=a?a.movedSprings:this.hasMovedSprings(),f=a?a.stepOffset:0,g=a?a.totalSteps:t,h=!a||a.isFirstBatch,v=!a||a.isLastBatch;if(g>1&&this.kinematicInterpolation&&(c||d||p)){a||(c&&this.snapshotColliderInterpEndpoints(),p&&this.snapshotSpringInterpEndpoints());for(let m=0;m<t;m++){let b=f+m,w=b===g-1,y=m===t-1,_=w?1:(b+1)/g;c&&this.applyInterpolatedColliders(_,w),d&&this.applyInterpolatedPins(_,w),p&&this.applyInterpolatedSprings(_,w),this.syncDynamicStateToBackend(e),this.gpu.encodeSubsteps(e,1,s,this._stepCount+m+1,this._simTime+(m+1)*this.fixedDt,y?l:!1,h&&m===0,i&&y),c&&this.advanceColliderPrevPoses()}v&&(d&&this.finalizeMovedPins(),p&&this.finalizeMovedSprings())}else this.kinematicInterpolation&&d&&h&&(this.applyInterpolatedPins(1,!0),this.finalizeMovedPins()),this.kinematicInterpolation&&p&&h&&this.finalizeMovedSprings(),this.syncDynamicStateToBackend(e),t>1&&c&&h?(this.gpu.encodeSubsteps(e,1,s,this._stepCount+1,this._simTime+this.fixedDt,!1,!0,!1),this.advanceColliderPrevPoses(),this.syncDynamicStateToBackend(e),this.gpu.encodeSubsteps(e,t-1,s,o,u,l,!1,i)):(this.gpu.encodeSubsteps(e,t,s,o,u,l,h,i),c&&this.advanceColliderPrevPoses());this.renderExportStale=!l;for(let m=0;m<this.bodies.length;m++){let b=this.bodies[m];b.enabled&&(b.aabbGpuEpoch=b.stateEpoch)}this._stepCount=o,this._simTime=u,this._overflowStepToken++,this.rigidBodies.length>0&&this._rigidOverflowStepToken++,this._lastSubstepCount=t,this._lastEncodeMs=performance.now()-r}step(e=1){if(this.assertNotDisposed(),e<=0||this.bodies.length===0&&this.rigidBodies.length===0)return;if(this.allGroupsSleeping()){if(this.bodyFlagsDirty)if(this.gpu&&this.device&&this.gpu.hasTopology){let s=this.device.createCommandEncoder({label:"nedo-sleep-flag-sync"});this.syncDynamicStateToBackend(s),this.device.queue.submit([s.finish()])}else this.cpuState&&this.syncDynamicStateToBackend();this._stepCount+=e,this._simTime+=e*this.fixedDt,this._lastSubstepCount=0,this._lastEncodeMs=0;return}if(this.gpu&&this.device){let s=this.hasMovedColliders(),o=this.hasMovedPins(),u=this.hasMovedSprings();e>1&&this.kinematicInterpolation&&(s||o||u)&&(s&&this.snapshotColliderInterpEndpoints(),u&&this.snapshotSpringInterpEndpoints());let l=0,c=e;for(;c>0;){let d=Math.min(c,16),p=l===0,f=c===d,g=this.device.createCommandEncoder({label:"nedo-world-step"});this._stepExportOpts.exportRender=f;let h=this._stepInterpWindow;h.stepOffset=l,h.totalSteps=e,h.movedCols=s,h.movedPins=o,h.movedSprings=u,h.isFirstBatch=p,h.isLastBatch=f,this.encodeStepInternal(g,d,this._stepExportOpts,h,f);let v=f&&this.gpu.hasTopology?this.gpu.encodeOverflowCopyIfIdle(g):null,m=f&&this.rigidCfg.rigidContact&&this.rigidBodies.length>0?this.gpu.getRigidPipeline():null,b=m?m.encodeOverflowCopyIfIdle(g):null;if(this.device.queue.submit([g.finish()]),this.gpu.schedulePostSubmitTasks(),v){let w=this._overflowStepToken;this.gpu.finishOverflowPollAsync(v,(y,_,B,S,C)=>{C&&this.emitNanOnce(),(y>0||_>0)&&this.consumeOverflowIncident(w,y,_,B,S,C)})}if(m&&b){let w=this._rigidOverflowStepToken;m.finishOverflowPollAsync(b,(y,_,B,S)=>{this.consumeRigidOverflowIncident(w,y,_,B,S)})}l+=d,c-=d}if(this.sleepingCfg.enabled&&this.gpu.hasTopology&&(this.gpuWakePendingSteps>0&&(this.gpuWakePendingSteps=Math.max(0,this.gpuWakePendingSteps-e)),this.sleepStepsSincePoll+=e,this.sleepStepsSincePoll>=10)){let d=this.sleepStepsSincePoll*this.fixedDt,p=this.snapshotSleepPollEpochs();this.gpu.pollBodyMaxSpeedsAsync((f,g)=>{this.updateSleepFromBodySpeeds(f,d,g,p)})&&(this.sleepStepsSincePoll=0)}return}let t=performance.now();this.ensureTopologyBuilt(),this.ensureRigidTopologyBuilt();let n=this.hasMovedColliders(),a=this.hasMovedPins(),i=this.hasMovedSprings(),r=e>1&&this.kinematicInterpolation&&(n||a||i);if(r?(n&&this.snapshotColliderInterpEndpoints(),i&&this.snapshotSpringInterpEndpoints()):(this.kinematicInterpolation&&a&&(this.applyInterpolatedPins(1,!0),this.finalizeMovedPins()),this.kinematicInterpolation&&i&&this.finalizeMovedSprings(),this.syncDynamicStateToBackend()),this.syncRigidDynamicState(),this.cpuState||this.cpuRigidScene){let s=this.contact.selfContact&&(this.bodies.length>1||this.bodies.length===1&&this.bodies[0].selfContact),o=this.analyticColliders.map(l=>({type:l.type,enabled:l.enabled,friction:l.friction,p0:[...l.p0],p1:[...l.p1],prevP0:[...l.prevP0],prevP1:[...l.prevP1],quat:[...l.quat],prevQuat:[...l.prevQuat],radius:l.radius,collisionGroup:l.collisionGroup,collisionMask:l.collisionMask})),u=this.cpuRigidScene&&this.rigidWeights?{scene:this.cpuRigidScene,weights:this.rigidWeights,iterations:this.rigidCfg.iterations,planes:o}:null;for(let l=0;l<e;l++){if(r){let d=l===e-1,p=d?1:(l+1)/e;n&&this.applyInterpolatedColliders(p,d),a&&this.applyInterpolatedPins(p,d),i&&this.applyInterpolatedSprings(p,d),this.syncDynamicStateToBackend();for(let f=0;f<o.length;f++){let g=this.analyticColliders[f],h=o[f];h.p0[0]=g.p0[0],h.p0[1]=g.p0[1],h.p0[2]=g.p0[2],h.p1[0]=g.p1[0],h.p1[1]=g.p1[1],h.p1[2]=g.p1[2],h.quat[0]=g.quat[0],h.quat[1]=g.quat[1],h.quat[2]=g.quat[2],h.quat[3]=g.quat[3],h.prevP0[0]=g.prevP0[0],h.prevP0[1]=g.prevP0[1],h.prevP0[2]=g.prevP0[2],h.prevP1[0]=g.prevP1[0],h.prevP1[1]=g.prevP1[1],h.prevP1[2]=g.prevP1[2],h.prevQuat[0]=g.prevQuat[0],h.prevQuat[1]=g.prevQuat[1],h.prevQuat[2]=g.prevQuat[2],h.prevQuat[3]=g.prevQuat[3]}}this.cpuState&&this.sleepingCfg.enabled&&this.wakeCpuOverlappingBodies();let c=pi(this.cpuState,this.weights,{dt:this.fixedDt,gravity:this.gravity,iterations:this.solverIterations,initialization:this.initialization,bodyContactRadius:this.contact.bodyContactRadius,bodyContactStiffness:this.contact.bodyContactStiffness,analyticSurfaceContact:this.contact.analyticSurfaceContact,frictionEps:this.contact.frictionEps,tetInversionGuard:this.contact.tetInversionGuard,tetMinJacobian:this.contact.tetMinJacobian,dat:this.contact.dat,datGamma:this.contact.datGamma,selfContact:s,refreshMode:this.contact.refreshMode,queryRadius:this.contact.queryRadius,clothContactRadius:this.contact.clothContactRadius,clothContactStiffness:this.contact.clothContactStiffness,edgeEps:this.contact.edgeEps},u);if(this.cpuState){this.lastCpuGradRms=Array.from(c.gradRms),this.lastCpuLogScale=[];for(let d=0;d<this.packedNumGroups;d++)this.lastCpuLogScale.push([c.logScale[d*3],c.logScale[d*3+1],c.logScale[d*3+2]])}this.advanceColliderPrevPoses();for(let d=0;d<o.length;d++){let p=this.analyticColliders[d],f=o[d];f.prevP0[0]=p.prevP0[0],f.prevP0[1]=p.prevP0[1],f.prevP0[2]=p.prevP0[2],f.prevP1[0]=p.prevP1[0],f.prevP1[1]=p.prevP1[1],f.prevP1[2]=p.prevP1[2],f.prevQuat[0]=p.prevQuat[0],f.prevQuat[1]=p.prevQuat[1],f.prevQuat[2]=p.prevQuat[2],f.prevQuat[3]=p.prevQuat[3]}this.collidersDirty&&!r&&this.syncDynamicStateToBackend()}if(r&&a&&this.finalizeMovedPins(),r&&i&&this.finalizeMovedSprings(),this.cpuState){let l=this.sleepingCfg.enabled?new Float32Array(this.bodies.length):null;for(let c=0;c<this.bodies.length;c++){let d=this.bodies[c];if(d.positions.set(this.cpuState.positions.subarray(d.vertOffset*3,(d.vertOffset+d.vertexCount)*3)),d.velocities.set(this.cpuState.velocities.subarray(d.vertOffset*3,(d.vertOffset+d.vertexCount)*3)),l){let p=0;for(let f=0;f<d.vertexCount;f++){let g=Math.hypot(d.velocities[f*3],d.velocities[f*3+1],d.velocities[f*3+2]);g>p&&(p=g)}l[c]=p}}l&&this.updateSleepFromBodySpeeds(l,e*this.fixedDt)}if(this.cpuRigidScene){let l=this.cpuRigidScene;for(let c=0;c<this.rigidBodies.length;c++){let d=this.rigidBodies[c];d.pos[0]=l.bodyPos[c*3],d.pos[1]=l.bodyPos[c*3+1],d.pos[2]=l.bodyPos[c*3+2],d.rot[0]=l.bodyRot[c*4],d.rot[1]=l.bodyRot[c*4+1],d.rot[2]=l.bodyRot[c*4+2],d.rot[3]=l.bodyRot[c*4+3],d.linVel[0]=l.bodyLinVel[c*3],d.linVel[1]=l.bodyLinVel[c*3+1],d.linVel[2]=l.bodyLinVel[c*3+2],d.angVel[0]=l.bodyAngVel[c*3],d.angVel[1]=l.bodyAngVel[c*3+1],d.angVel[2]=l.bodyAngVel[c*3+2],d.adaptiveScale=l.adaptiveScale[c]}}}this._stepCount+=e,this._simTime+=e*this.fixedDt,this._lastSubstepCount=e,this._lastEncodeMs=performance.now()-t}advance(e){let t=this._consumeFrameSubsteps(e);return t>0&&this.step(t),t}async warmPipelines(e){this.assertNotDisposed(),this.gpu&&await this.gpu.warmPipelines(e)}getStats(){let e=0,t=0,n=0;for(let s of this.bodies)e+=s.vertexCount,t+=s.clothTopo?s.clothTopo.numFaces:s.tetTopo?.numSurfaceFaces??0,n+=s.tetTopo?.numTets??0;let a=this.gpu&&this.rigidBodies.length>0?this.gpu.getRigidPipeline():null,i=a&&!this.rigidTopologyDirty?a.latestReadbackStepCount:this._stepCount,r=a&&!this.rigidTopologyDirty?a.latestReadbackSimTime:this._simTime;return{backend:this.backend,precision:this.precision,simTime:this._simTime,stepCount:this._stepCount,rigidReadbackStepCount:i,rigidReadbackSimTime:r,bodyCount:this.bodies.length,rigidBodyCount:this.rigidBodies.length,jointCount:this.joints.length,colliderCount:this.analyticColliders.length+this.triMeshColliders.size,vertexCount:e,triangleCount:t,tetCount:n,solverIterations:this.solverIterations,lastSubstepCount:this._lastSubstepCount,lastEncodeMs:this._lastEncodeMs,contactOverflowCount:this._contactOverflowCount,isDisposed:this._isDisposed}}consumeOverflowIncident(e,t,n,a,i,r=!1){if(this._isDisposed||!this.gpu||e<=this._consumedOverflowToken||(this._consumedOverflowToken=e,this.gpu.clearOverflowCounters(),r))return!1;let s=this.gpu.getMaxPairCapacity(),o=(d,p)=>{if(p<=0)return d;let f=d+p,g=Math.max(d*2,f),h=1;for(;h<g&&h<s;)h*=2;return Math.min(s,Math.max(d,h))},u=o(Math.max(a,this.contact.vtPairCapacity),t),l=o(Math.max(i,this.contact.eePairCapacity),n),c=this.gpu.growPairBuffers(u,l);return this.contact.vtPairCapacity=c.vtCapacity,this.contact.eePairCapacity=c.eeCapacity,this._contactOverflowCount+=t+n,this.emit("contactOverflow",{vtOverflow:t,eeOverflow:n,newVtCapacity:c.vtCapacity,newEeCapacity:c.eeCapacity}),!0}consumeRigidOverflowIncident(e,t,n,a,i){if(this._isDisposed||!this.gpu||e<=this._consumedRigidOverflowToken)return!1;let r=this.gpu.getRigidPipeline();if(!r)return!1;this._consumedRigidOverflowToken=e,r.clearOverflowCounters();let s=r.getMaxRigidContactCapacity(),o=(p,f,g)=>{if(f<=0)return p;let h=p+f,v=Math.max(p*2,h),m=1;for(;m<v&&m<g;)m*=2;return Math.min(g,Math.max(p,m))},u=o(a,t,s),l=o(Math.max(i,this.rigidCfg.contactCapacity),n,s),c=r.growContactBuffers(u,l);this.rigidCfg.contactCapacity=c.contactCapacity;let d=t+n;return this._contactOverflowCount+=d,this.emit("contactOverflow",{vtOverflow:0,eeOverflow:0,newVtCapacity:this.contact.vtPairCapacity,newEeCapacity:this.contact.eePairCapacity,rigidOverflow:d,newRigidCapacity:c.contactCapacity}),!0}async readTelemetry(){if(this.assertNotDisposed(),this.bodies.length===0)return[];if(this.ensureTopologyBuilt(),this.gpu&&this.device){if(this.collidersDirty||this.bodyFlagsDirty||this.filtersDirty||this.materialDirty||this.pendingPatchCount>0||this.pendingRangeImpulses.length>0){let n=this.device.createCommandEncoder({label:"nedo-telemetry-sync"});this.syncDynamicStateToBackend(n),this.device.queue.submit([n.finish()])}return this.gpu.readBodyTelemetry(this.analyticColliders.length,this.contact.bodyContactRadius,this.contact.bodyContactStiffness)}this.syncDynamicStateToBackend();let e=[],t=this.cpuState;for(let n=0;n<this.bodies.length;n++){let a=this.bodies[n],i=0,r=0,s=0,o=0,u=0,l=0,c=0,d=0,p=0,f=1/0,g=1/0,h=1/0,v=-1/0,m=-1/0,b=-1/0,w=0,y=0,_=0,B=a.clothMat?.contactRadius??a.tetMat?.contactRadius??0,S=B>0?B:this.contact.bodyContactRadius;for(let z=0;z<a.vertexCount;z++){let F=a.vertOffset+z,x=t?t.positions[F*3]:a.positions[z*3],R=t?t.positions[F*3+1]:a.positions[z*3+1],M=t?t.positions[F*3+2]:a.positions[z*3+2],k=a.masses[z];if(i+=k*x,r+=k*R,s+=k*M,o+=k,x<f&&(f=x),R<g&&(g=R),M<h&&(h=M),x>v&&(v=x),R>m&&(m=R),M>b&&(b=M),a.enabled){let D=t?t.velocities[F*3]:a.velocities[z*3],I=t?t.velocities[F*3+1]:a.velocities[z*3+1],W=t?t.velocities[F*3+2]:a.velocities[z*3+2],P=D*D+I*I+W*W,q=Math.sqrt(P);if(u+=k*D,l+=k*I,c+=k*W,d+=.5*k*P,q>p&&(p=q),t&&this.contact.bodyContactStiffness>0){let H=!1;for(let N=0;N<t.colliders.length;N++){let L=t.colliders[N];if(!L.enabled||(a.collisionGroup&(L.collisionMask??65535))===0||((L.collisionGroup??65535)&a.collisionMask)===0)continue;let J=hn(L,x,R,M),{load:X}=rr(J.gap,S,this.contact.bodyContactStiffness);X>0&&(H=!0,_+=X)}H&&(w++,y+=k)}}}let C=o>1e-12?1/o:0;e.push({bodyId:a.id,centerOfMass:[i*C,r*C,s*C],meanVelocity:[u*C,l*C,c*C],totalMass:o,kineticEnergy:d,maxSpeed:p,aabbMin:a.vertexCount>0?[f,g,h]:[0,0,0],aabbMax:a.vertexCount>0?[v,m,b]:[0,0,0],contactVertexCount:w,groundedMassFraction:y*C,totalContactLoad:_})}return e}async readDiagnostics(){this.assertNotDisposed();let e=this.getStats();if(this.gpu){this.ensureTopologyBuilt(),this.ensureRigidTopologyBuilt();let i=this._overflowStepToken,r=this._rigidOverflowStepToken,s=await this.gpu.readDiagnostics(),o=s.maxSpeed,u=s.nanDetected,l=0,c=0,d=this.rigidCfg.contactCapacity;if(this.rigidBodies.length>0){let m=this.gpu.getRigidPipeline();if(m){let[b,w]=await Promise.all([m.readBodyStatesNow(this._stepCount,this._simTime),m.readContactDiagnostics()]);l=w.activeContacts,d=w.contactCapacity,(w.pairOverflow>0||w.contactOverflow>0)&&(this.consumeRigidOverflowIncident(r,w.pairOverflow,w.contactOverflow,w.pairCapacity,w.contactCapacity)?(c=w.pairOverflow+w.contactOverflow,d=this.rigidCfg.contactCapacity):(c=0,d=this.rigidCfg.contactCapacity));let y=this.rigidBodies.length;for(let _=0;_<y;_++){let B=_*16,S=b[B],C=b[B+1],z=b[B+2],F=b[B+4],x=b[B+5],R=b[B+6],M=b[B+7],k=b[B+8],D=b[B+9],I=b[B+10],W=b[B+12],P=b[B+13],q=b[B+14];if(!Number.isFinite(S+C+z+F+x+R+M+k+D+I+W+P+q))u=!0;else{let H=Math.hypot(k,D,I);H>o&&(o=H)}}}}let p=this.getStats(),f=s.vtOverflow,g=s.eeOverflow,h=s.vtCapacity,v=s.eeCapacity;return(s.vtOverflow>0||s.eeOverflow>0)&&(this.consumeOverflowIncident(i,s.vtOverflow,s.eeOverflow,s.vtCapacity,s.eeCapacity,u)?(h=this.contact.vtPairCapacity,v=this.contact.eePairCapacity):(f=0,g=0,h=this.contact.vtPairCapacity,v=this.contact.eePairCapacity)),u&&this.emitNanOnce(),{...p,...s,activeRigidContacts:l,rigidContactOverflow:c,rigidContactCapacity:d,maxSpeed:o,nanDetected:u,vtOverflow:f,eeOverflow:g,vtCapacity:h,eeCapacity:v,contactOverflowCount:this._contactOverflowCount}}let t=0,n=!1,a=0;if(this.cpuState){for(let s=0;s<this.cpuState.numVertices;s++){let o=this.cpuState.positions[s*3],u=this.cpuState.positions[s*3+1],l=this.cpuState.positions[s*3+2],c=this.cpuState.velocities[s*3],d=this.cpuState.velocities[s*3+1],p=this.cpuState.velocities[s*3+2];if(!Number.isFinite(o+u+l+c+d+p))n=!0;else{let f=Math.hypot(c,d,p);f>t&&(t=f)}}let i=this.cpuState.tets.length/4,r=this.cpuState.positions;for(let s=0;s<i;s++){let o=this.cpuState.tets[s*4],u=this.cpuState.tets[s*4+1],l=this.cpuState.tets[s*4+2],c=this.cpuState.tets[s*4+3],d=r[u*3]-r[o*3],p=r[u*3+1]-r[o*3+1],f=r[u*3+2]-r[o*3+2],g=r[l*3]-r[o*3],h=r[l*3+1]-r[o*3+1],v=r[l*3+2]-r[o*3+2],m=r[c*3]-r[o*3],b=r[c*3+1]-r[o*3+1],w=r[c*3+2]-r[o*3+2];d*(h*w-v*b)+p*(v*m-g*w)+f*(g*b-h*m)<=0&&a++}}if(this.cpuRigidScene){let i=this.cpuRigidScene;for(let r=0;r<i.numBodies;r++){let s=r*3,o=r*4,u=i.bodyPos[s],l=i.bodyPos[s+1],c=i.bodyPos[s+2],d=i.bodyRot[o],p=i.bodyRot[o+1],f=i.bodyRot[o+2],g=i.bodyRot[o+3],h=i.bodyLinVel[s],v=i.bodyLinVel[s+1],m=i.bodyLinVel[s+2],b=i.bodyAngVel[s],w=i.bodyAngVel[s+1],y=i.bodyAngVel[s+2];if(!Number.isFinite(u+l+c+d+p+f+g+h+v+m+b+w+y))n=!0;else{let _=Math.hypot(h,v,m);_>t&&(t=_)}}}return n&&this.emitNanOnce(),{...e,activeVtPairs:0,activeEePairs:0,vtOverflow:0,eeOverflow:0,vtCapacity:0,eeCapacity:0,colliderCullOverflow:0,activeRigidContacts:this.cpuRigidScene?this.cpuRigidScene.activeContacts.length:0,rigidContactOverflow:0,rigidContactCapacity:this.cpuRigidScene?this.cpuRigidScene.activeContacts.length:0,invertedTetCount:a,maxSpeed:t,groupGradRms:this.lastCpuGradRms,groupLogScale:this.lastCpuLogScale,nanDetected:n}}dispose(){if(!this._isDisposed){this._isDisposed=!0;for(let e of this.bodies)e.disposed=!0;for(let e of this.rigidBodies)e.disposed=!0;for(let e of this.joints)e.disposed=!0;for(let e of this.attachments)e.disposed=!0;this.bodies=[],this.rigidBodies=[],this.joints=[],this.attachments=[],this.analyticColliders=[],this.triMeshColliders.clear(),this.tmInterpScratch.clear(),this.springs=[],this.movedSpringCount=0,this.stitches=[],this.clearPendingPatches(),this.cpuState=null,this.cpuRigidScene=null,this.gpu?.dispose(),this.ownsDevice&&this.device&&this.device.destroy()}}};async function zl(e={}){let t=e.backend??"webgpu",n=e.precision??"fp32",a=null,i=!1,r="fp32";if(t==="webgpu")if(e.device){a=e.device,i=!1;let o=a.features.has("shader-f16");if(n==="f16"&&!o)throw new ye('precision: "f16" requested, but the provided GPUDevice does not have the "shader-f16" feature enabled.');r=n==="f16"||n==="auto"&&o?"f16":"fp32"}else{let o=await Pi(n==="f16"||n==="auto");if(a=o.device,i=!0,n==="f16"&&!o.supportsF16)throw a.destroy(),new ye('precision: "f16" requested, but this WebGPU adapter does not support "shader-f16".');r=n==="f16"||n==="auto"&&o.supportsF16?"f16":"fp32"}let s=null;try{let o=e.weights?await ua(e.weights):await Va(r==="f16"?"fp16":"fp32");if(o.modelKind!=="deformable-v1")throw new ye(`options.weights must be a 'deformable-v1' checkpoint (113,574 params; got modelKind='${o.modelKind}').`);let u=null;if(e.rigid){let c=typeof e.rigid=="object"?e.rigid:{};if(u=c.weights?await ua(c.weights):await Ga(r==="f16"?"fp16":"fp32"),u.modelKind!=="rigid")throw new ye(`rigid.weights must be a NEDW v2 'rigid' checkpoint (got modelKind='${u.modelKind}').`)}let l=e.preloadPipelines==="all"?"all":e.preloadPipelines?e.preloadPipelines:e.rigid?["rigid"]:void 0;return s=t==="webgpu"&&a?await Al.create(a,o,r,l):null,s&&u&&s.initRigidPipeline(u),new Rl(a,i,t,r,o,e,s,u)}catch(o){throw s?.dispose(),i&&a&&a.destroy(),o}}export{ra as ClothPresets,zl as createWorld};
