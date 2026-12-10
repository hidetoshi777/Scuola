var Yt=class extends Error{code;constructor(e,t,n){super(t,n),this.name="NedoError",this.code=e}},ln=class extends Yt{constructor(e='WebGPU is unavailable in this environment. Provide a GPUDevice or use backend: "cpu-ref" for small test meshes.'){super("WEBGPU_UNAVAILABLE",e),this.name="WebGPUUnavailableError"}};var ie=class extends Yt{constructor(e){super("INVALID_CONFIG",e),this.name="ConfigValidationError"}},Le=class extends Yt{constructor(e){super("INVALID_WEIGHTS",e),this.name="WeightsFormatError"}},Wn=class extends Yt{issues;constructor(e,t){super("INVALID_MESH",e),this.name="MeshValidationError",this.issues=t}},Fn={silk:{density:.12,triKe:8,triKa:16,edgeKe:1e-4,friction:.35,clothFriction:.3,dampingRate:.2},cotton:{density:.2,triKe:10,triKa:20,edgeKe:3e-4,friction:.6,clothFriction:.6,dampingRate:.2},denim:{density:.4,triKe:25,triKa:50,edgeKe:.0015,friction:.75,clothFriction:.8,dampingRate:.4},canvas:{density:.5,triKe:40,triKa:80,edgeKe:.003,friction:.7,clothFriction:.7,dampingRate:.5}},kr={jelly:{density:1e3,youngModulus:3e4,poissonRatio:.44,friction:.5,clothFriction:.5,lameShift:!0,dampingRate:.5},rubber:{density:1100,youngModulus:1e5,poissonRatio:.4,friction:.6,clothFriction:.6,lameShift:!0,dampingRate:.3},foam:{density:250,youngModulus:15e3,poissonRatio:.25,friction:.8,clothFriction:.8,lameShift:!0,dampingRate:1.5},firmGel:{density:1050,youngModulus:3e5,poissonRatio:.42,friction:.6,clothFriction:.6,lameShift:!0,dampingRate:.4}},Ki=1464091982;var Mr=113574;var Dn=455048;var qn=1e-5;function In(e,t,n,r){let s=0,a=i=>{let o=s;return s+=i,o};return{inputEnc0W:a(t*e),inputEnc0B:a(t),inputEnc2W:a(t*t),inputEnc2B:a(t),norm1W:a(t),norm1B:a(t),projW:a(t*t),projB:a(t),norm2W:a(t),norm2B:a(t),mlp0W:a(4*t*t),mlp0B:a(4*t),mlp2W:a(t*4*t),mlp2B:a(t),outNormW:a(t),outNormB:a(t),dir0W:a(t*t),dir0B:a(t),dir2W:a(n*t),dir2B:a(n),scale0W:a(t*t),scale0B:a(t),scale2W:a(r*t),scale2B:a(r),totalParams:s}}var ve={inputEnc0W:0,inputEnc0B:864,inputEnc2W:960,inputEnc2B:10176,norm1W:10272,norm1B:10368,projW:10464,projB:19680,norm2W:19776,norm2B:19872,mlp0W:19968,mlp0B:56832,mlp2W:57216,mlp2B:94080,outNormW:94176,outNormB:94272,dir0W:94368,dir0B:103584,dir2W:103680,dir2B:103968,scale0W:103971,scale0B:113187,scale2W:113283,scale2B:113571,totalParams:113574},un=In(42,192,6,2),zr=new Uint32Array(256);for(let e=0;e<256;e++){let t=e;for(let n=0;n<8;n++)t=t&1?3988292384^t>>>1:t>>>1;zr[e]=t>>>0}function Qi(e){let t=4294967295;for(let n=0;n<e.length;n++)t=zr[(t^e[n])&255]^t>>>8;return(t^4294967295)>>>0}var Tn=new Float32Array(1),on=new Uint32Array(Tn.buffer);function $i(e){let t=(e&32768)<<16,n=e>>>10&31,r=e&1023;if(n===0)if(r===0)on[0]=t;else{let s=r,a=-14;for(;!(s&1024);)s<<=1,a--;on[0]=t|a+127<<23|(s&1023)<<13}else on[0]=n===31?t|2139095040|r<<13:t|n+112<<23|r<<13;return Tn[0]}function Xi(e){Tn[0]=e;let t=on[0],n=t>>>16&32768,r=(t>>>23&255)-127,s=t&8388607;if(r===128)return n|31744|(s===0?0:512);if(r>15)return n|31744;if(r>=-14){let a=s>>>13&1,i=s+4095+a;return i>=8388608&&(r+=1,i=0,r>15)?n|31744:n|r+15<<10|i>>>13}if(r>=-24){let a=-14-r,i=8388608|s,o=1<<a+12,u=i>>>a+13&1;return n|i+(o-1)+u>>>a+13}return n}function Vn(e){let t=new Uint16Array(e.length);for(let n=0;n<e.length;n++)t[n]=Xi(e[n]);return t}function jt(e){let t=e instanceof Uint8Array?e:new Uint8Array(e);if(t.byteLength<32)throw new Le(`NEDW buffer too small (${t.byteLength} bytes; expected at least 32).`);let n=new DataView(t.buffer,t.byteOffset,t.byteLength),r=n.getUint32(0,!0);if(r!==1464091982)throw new Le(`Invalid NEDW header magic: 0x${r.toString(16)} (expected 0x${Ki.toString(16)} 'NEDW').`);let s=n.getUint32(4,!0);if(s!==1&&s!==2)throw new Le(`Unsupported NEDW version ${s} (expected 1 or 2).`);let a=n.getUint32(8,!0);if(a!==0&&a!==1)throw new Le(`Unsupported NEDW dtype code ${a} (expected 0=fp32 or 1=fp16).`);let i=a===0?"fp32":"fp16",o=n.getUint32(12,!0),u=n.getUint32(16,!0),l=n.getUint32(20,!0),d=n.getFloat32(24,!0),c=n.getUint32(28,!0),p=32,f="deformable-v1",g=9,v=3,y=3,m=1,b="original",x=0,w=0;if(s===1){if(o!==96||u!==1||l!==113574)throw new Le(`Unsupported NEDW v1 architecture: width=${o}, depth=${u}, params=${l} (expected width=96, depth=1, params=${Mr}).`)}else{if(p=64,t.byteLength<64)throw new Le(`NEDW v2 buffer too small (${t.byteLength} bytes; expected at least 64).`);let D=n.getUint32(32,!0);if(D===0)f="deformable-v1";else if(D===1)f="rigid";else if(D===2)f="deformable-local";else throw new Le(`Unsupported NEDW v2 modelKind code ${D}.`);g=n.getUint32(36,!0),v=n.getUint32(40,!0),y=n.getUint32(44,!0),m=n.getUint32(48,!0);let A=n.getUint32(52,!0);if(A===0)b="original";else if(A===1)b="log_reciprocal";else throw new Le(`Unsupported NEDW v2 scaleResponse code ${A}.`);if(x=n.getFloat32(56,!0),w=n.getFloat32(60,!0),u!==1)throw new Le(`Unsupported NEDW v2 depth=${u} (only depth=1 is supported).`);if(f==="rigid"){if(o!==192||v!==6||y!==2||m<1||g!==6+12*m)throw new Le(`Unsupported NeDORigid architecture: input=${g}, width=${o}, vec=${v}, scale=${y}, historyWindow=${m}.`);if(!(Number.isFinite(x)&&x>0))throw new Le(`Invalid NeDORigid initialRotationalScale=${x}.`);if(!(Number.isFinite(w)&&w>=1))throw new Le(`Invalid NeDORigid scaleCarryRatio=${w}.`)}else if(f==="deformable-local"){if(o!==96||g!==9||v!==3||y!==1||m!==1)throw new Le(`Unsupported NeDODeformable local architecture: input=${g}, width=${o}, vec=${v}, scale=${y}.`)}else if(o!==96||g!==9||v!==3||y!==3||m!==1)throw new Le(`Unsupported NeDODeformable v1 architecture: input=${g}, width=${o}, vec=${v}, scale=${y}.`)}let _=In(g,o,v,y);if(l!==_.totalParams)throw new Le(`NEDW paramCount mismatch: header says ${l}, architecture requires ${_.totalParams}.`);if(!(Number.isFinite(d)&&d>0))throw new Le(`Invalid NEDW initialScale=${d}.`);let B=p+l*(i==="fp32"?4:2);if(t.byteLength!==B)throw new Le(`NEDW payload size mismatch: got ${t.byteLength} bytes, expected ${B}.`);let h=t.subarray(p),S=Qi(h);if(S!==c)throw new Le(`NEDW CRC32 checksum mismatch: got 0x${S.toString(16)}, expected 0x${c.toString(16)}.`);if(i==="fp32"){let D=new Float32Array(l),A=new DataView(h.buffer,h.byteOffset,h.byteLength);for(let R=0;R<l;R++){let P=A.getFloat32(R*4,!0);if(!Number.isFinite(P))throw new Le(`Non-finite fp32 weight at index ${R}.`);D[R]=P}return{version:s,dtype:i,modelKind:f,inputSize:g,width:o,depth:u,vectorSize:v,scaleSize:y,historyWindow:m,scaleResponse:b,paramCount:l,initialScale:d,initialRotationalScale:x,scaleCarryRatio:w,payloadCrc32:S,offsets:_,fp32:D}}let C=new Uint16Array(l),z=new Float32Array(l),I=new DataView(h.buffer,h.byteOffset,h.byteLength);for(let D=0;D<l;D++){let A=I.getUint16(D*2,!0);C[D]=A;let R=$i(A);if(!Number.isFinite(R))throw new Le(`Non-finite fp16 weight at index ${D}.`);z[D]=R}return{version:s,dtype:i,modelKind:f,inputSize:g,width:o,depth:u,vectorSize:v,scaleSize:y,historyWindow:m,scaleResponse:b,paramCount:l,initialScale:d,initialRotationalScale:x,scaleCarryRatio:w,payloadCrc32:S,offsets:_,fp32:z,fp16Bits:C}}async function En(e){if(e instanceof ArrayBuffer||e instanceof Uint8Array)return jt(e);let t=e instanceof URL?e.href:e,n=await fetch(t);if(!n.ok)throw new Le(`Failed to fetch weights from ${t}: HTTP ${n.status}`);return jt(await n.arrayBuffer())}var Ji=new URL("./nedo-2026-12-05.fp16.nedw",import.meta.url),Yi=new URL("./nedo-2026-12-05.fp32.nedw",import.meta.url),Zi=null,es=null;async function Wr(e){let t=await fetch(e);if(!t.ok)throw new Error(`Pesi NeDO non scaricati (${e.href}): HTTP ${t.status}`);return t.arrayBuffer()}function Fr(e="fp32"){return e==="fp16"?Zi||=Wr(Ji).then(jt):es||=Wr(Yi).then(jt)}function Dr(){return Promise.reject(new Error("Pesi rigidi non inclusi in nedo-cloth.js"))}function hn(e,t){let n=t+e;return{mu:e,bulk:n,slope:(n*(1e-10-1)-e)/2e-10}}function mn(e,t,n=!0){let r=e/(2*(1+t)),s=e*t/((1+t)*(1-2*t));return{mu:r,lam:n?s+r:s}}function ts(e,t,n,r,s,a,i,o,u,l,d,c,p,f,g=0,v=0){let y=e[n*3]-e[t*3],m=e[n*3+1]-e[t*3+1],b=e[n*3+2]-e[t*3+2],x=e[r*3]-e[t*3],w=e[r*3+1]-e[t*3+1],_=e[r*3+2]-e[t*3+2],B=y*s+x*i,h=m*s+w*i,S=b*s+_*i,C=y*a+x*o,z=m*a+w*o,I=b*a+_*o,D=h*I-S*z,A=S*C-B*I,R=B*z-h*C,P=D*D+A*A+R*R,F=Math.sqrt(Math.max(P,1e-20)),T=B*B+h*h+S*S+C*C+z*z+I*I,L=.5*l*(T-2*F)+.5*d*(F-1)*(F-1);P<1e-20&&(L+=c*(P-1e-20));let V=u*L,W=0,M=0,k=0;if(f&&g>0&&v>0){let E=f[n*3]-f[t*3],N=f[n*3+1]-f[t*3+1],K=f[n*3+2]-f[t*3+2],j=f[r*3]-f[t*3],O=f[r*3+1]-f[t*3+1],Q=f[r*3+2]-f[t*3+2],q=E*s+j*i,U=N*s+O*i,X=K*s+Q*i,ee=E*a+j*o,H=N*a+O*o,re=K*a+Q*o,ae=.5*(B*B+h*h+S*S-(q*q+U*U+X*X)),ne=.5*(C*C+z*z+I*I-(ee*ee+H*H+re*re)),ue=.5*(B*C+h*z+S*I-(q*ee+U*H+X*re)),Z=ae+ne,Y=u*g*v;V+=Y*(l*(ae*ae+ne*ne+2*ue*ue)+.5*d*Z*Z),W=Y*(2*l*ae+d*Z),M=Y*(2*l*ne+d*Z),k=Y*(2*l*ue)}if(p){let E=P<1e-20?c:(d*(F-1)-l)/(2*F),N=z*R-I*A,K=I*D-C*R,j=C*A-z*D,O=A*S-R*h,Q=R*B-D*S,q=D*h-A*B,U=u*(l*B+2*E*N)+B*W+C*k,X=u*(l*h+2*E*K)+h*W+z*k,ee=u*(l*S+2*E*j)+S*W+I*k,H=u*(l*C+2*E*O)+B*k+C*M,re=u*(l*z+2*E*Q)+h*k+z*M,ae=u*(l*I+2*E*q)+S*k+I*M,ne=U*s+H*a,ue=X*s+re*a,Z=ee*s+ae*a,Y=U*i+H*o,J=X*i+re*o,G=ee*i+ae*o;p[t*3]+=-ne-Y,p[t*3+1]+=-ue-J,p[t*3+2]+=-Z-G,p[n*3]+=ne,p[n*3+1]+=ue,p[n*3+2]+=Z,p[r*3]+=Y,p[r*3+1]+=J,p[r*3+2]+=G}return V}function ns(e,t,n,r,s,a,i=0,o){let u=e[t*3],l=e[t*3+1],d=e[t*3+2],c=e[n*3],p=e[n*3+1],f=e[n*3+2],g=e[r*3],v=e[r*3+1],y=e[r*3+2],m=e[s*3],b=e[s*3+1],x=e[s*3+2],w=g-u,_=v-l,B=y-d,h=m-u,S=b-l,C=x-d,z=m-c,I=b-p,D=x-f,A=g-c,R=v-p,P=y-f,F=_*C-B*S,T=B*h-w*C,L=w*S-_*h,V=I*P-D*R,W=D*A-z*P,M=z*R-I*A,k=m-g,E=b-v,N=x-y,K=Math.hypot(F,T,L),j=Math.hypot(V,W,M),O=Math.hypot(k,E,N);if(K<1e-6||j<1e-6||O<1e-6)return 0;let Q=F/K,q=T/K,U=L/K,X=V/j,ee=W/j,H=M/j,re=k/O,ae=E/O,ne=N/O,ue=q*H-U*ee,Z=U*X-Q*H,Y=Q*ee-q*X,J=Q*X+q*ee+U*H,G=re*ue+ae*Z+ne*Y,$=Math.atan2(G,J)-i;i!==0&&($-=2*Math.PI*Math.round($/(2*Math.PI)));let oe=.5*a*$*$;if(o){let fe=a*$/(J*J+G*G),ce=-G*fe,be=J*fe,se=ce*X+be*(ee*ne-H*ae),Ce=ce*ee+be*(H*re-X*ne),ye=ce*H+be*(X*ae-ee*re),We=Q*se+q*Ce+U*ye,Ie=(se-Q*We)/K,Ae=(Ce-q*We)/K,Be=(ye-U*We)/K,pe=ce*Q+be*(ae*U-ne*q),xe=ce*q+be*(ne*Q-re*U),te=ce*U+be*(re*q-ae*Q),de=X*pe+ee*xe+H*te,Fe=(pe-X*de)/j,De=(xe-ee*de)/j,Me=(te-H*de)/j,Ge=be*ue,Oe=be*Z,Ue=be*Y,ge=re*Ge+ae*Oe+ne*Ue,Re=(Ge-re*ge)/O,Qe=(Oe-ae*ge)/O,je=(Ue-ne*ge)/O,Je=S*Be-C*Ae,st=C*Ie-h*Be,ot=h*Ae-S*Ie,Ye=Ae*B-Be*_,$e=Be*w-Ie*B,St=Ie*_-Ae*w,nt=R*Me-P*De,Ct=P*Fe-A*Me,At=A*De-R*Fe,Rt=De*D-Me*I,kt=Me*z-Fe*D,Mt=Fe*I-De*z;o[t*3]+=-Je-Ye,o[t*3+1]+=-st-$e,o[t*3+2]+=-ot-St,o[n*3]+=-nt-Rt,o[n*3+1]+=-Ct-kt,o[n*3+2]+=-At-Mt,o[r*3]+=Je+Rt-Re,o[r*3+1]+=st+kt-Qe,o[r*3+2]+=ot+Mt-je,o[s*3]+=Ye+nt+Re,o[s*3+1]+=$e+Ct+Qe,o[s*3+2]+=St+At+je}return oe}function rs(e,t,n,r,s,a,i,o,u,l,d,c,p=0,f=0,g=0){let v=e[n*3]-e[t*3],y=e[n*3+1]-e[t*3+1],m=e[n*3+2]-e[t*3+2],b=e[r*3]-e[t*3],x=e[r*3+1]-e[t*3+1],w=e[r*3+2]-e[t*3+2],_=e[s*3]-e[t*3],B=e[s*3+1]-e[t*3+1],h=e[s*3+2]-e[t*3+2],S=a[i],C=a[i+1],z=a[i+2],I=a[i+3],D=a[i+4],A=a[i+5],R=a[i+6],P=a[i+7],F=a[i+8],T=v*S+b*I+_*R,L=y*S+x*I+B*R,V=m*S+w*I+h*R,W=v*C+b*D+_*P,M=y*C+x*D+B*P,k=m*C+w*D+h*P,E=v*z+b*A+_*F,N=y*z+x*A+B*F,K=m*z+w*A+h*F,j=M*K-k*N,O=k*E-W*K,Q=W*N-M*E,q=N*V-K*L,U=K*T-E*V,X=E*L-N*T,ee=L*k-V*M,H=V*W-T*k,re=T*M-L*W,ae=T*j+L*O+V*Q,ne=ae-1-u/l,ue=T*T+L*L+V*V+W*W+M*M+k*k+E*E+N*N+K*K,Z=.5*u*(ue-3)+.5*l*ne*ne-.5*u*u/l,Y=l*ne;if(g>0&&ae<g){let se=4*Math.max(l,u),Ce=ae-g;Z+=.5*se*Ce*Ce,Y+=se*Ce}let J=0,G=0,$=0,oe=0,fe=0,ce=0;if(c&&p>0&&f>0){let se=c[n*3]-c[t*3],Ce=c[n*3+1]-c[t*3+1],ye=c[n*3+2]-c[t*3+2],We=c[r*3]-c[t*3],Ie=c[r*3+1]-c[t*3+1],Ae=c[r*3+2]-c[t*3+2],Be=c[s*3]-c[t*3],pe=c[s*3+1]-c[t*3+1],xe=c[s*3+2]-c[t*3+2],te=se*S+We*I+Be*R,de=Ce*S+Ie*I+pe*R,Fe=ye*S+Ae*I+xe*R,De=se*C+We*D+Be*P,Me=Ce*C+Ie*D+pe*P,Ge=ye*C+Ae*D+xe*P,Oe=se*z+We*A+Be*F,Ue=Ce*z+Ie*A+pe*F,ge=ye*z+Ae*A+xe*F,Re=.5*(T*T+L*L+V*V-(te*te+de*de+Fe*Fe)),Qe=.5*(W*W+M*M+k*k-(De*De+Me*Me+Ge*Ge)),je=.5*(E*E+N*N+K*K-(Oe*Oe+Ue*Ue+ge*ge)),Je=.5*(T*W+L*M+V*k-(te*De+de*Me+Fe*Ge)),st=.5*(T*E+L*N+V*K-(te*Oe+de*Ue+Fe*ge)),ot=.5*(W*E+M*N+k*K-(De*Oe+Me*Ue+Ge*ge)),Ye=Re+Qe+je,$e=p*f,St=Re*Re+Qe*Qe+je*je+2*(Je*Je+st*st+ot*ot);Z+=$e*(u*St+.5*l*Ye*Ye);let nt=2*u;J=$e*(nt*Re+l*Ye),G=$e*(nt*Qe+l*Ye),$=$e*(nt*je+l*Ye),oe=nt*Je*$e,fe=nt*st*$e,ce=nt*ot*$e}let be=o*Z;if(d){let se=u*T+Y*j+T*J+W*oe+E*fe,Ce=u*L+Y*O+L*J+M*oe+N*fe,ye=u*V+Y*Q+V*J+k*oe+K*fe,We=u*W+Y*q+T*oe+W*G+E*ce,Ie=u*M+Y*U+L*oe+M*G+N*ce,Ae=u*k+Y*X+V*oe+k*G+K*ce,Be=u*E+Y*ee+T*fe+W*ce+E*$,pe=u*N+Y*H+L*fe+M*ce+N*$,xe=u*K+Y*re+V*fe+k*ce+K*$,te=o*(se*S+We*C+Be*z),de=o*(Ce*S+Ie*C+pe*z),Fe=o*(ye*S+Ae*C+xe*z),De=o*(se*I+We*D+Be*A),Me=o*(Ce*I+Ie*D+pe*A),Ge=o*(ye*I+Ae*D+xe*A),Oe=o*(se*R+We*P+Be*F),Ue=o*(Ce*R+Ie*P+pe*F),ge=o*(ye*R+Ae*P+xe*F);d[t*3]+=-te-De-Oe,d[t*3+1]+=-de-Me-Ue,d[t*3+2]+=-Fe-Ge-ge,d[n*3]+=te,d[n*3+1]+=de,d[n*3+2]+=Fe,d[r*3]+=De,d[r*3+1]+=Me,d[r*3+2]+=Ge,d[s*3]+=Oe,d[s*3+1]+=Ue,d[s*3+2]+=ge}return be}function tn(e,t,n){let r=Math.max(t-e,0);if(r<=0)return{energy:0,load:0};let s=r/t*n*r;return{energy:s*r/3,load:s}}function Qn(e,t,n,r,s,a,i,o){let u=e*r+t*s+n*a,l=e-u*r,d=t-u*s,c=n-u*a,p=Math.hypot(l,d,c);if(p<=0||i<=0)return{energy:0,gx:0,gy:0,gz:0};let f,g;if(p<o){let w=p/o;f=i*p*w*(1-w/3),g=i*w*(2-w)}else f=i*(p-o/3),g=i;let v=g/p,y=l*v,m=d*v,b=c*v,x=y*r+m*s+b*a;return y-=x*r,m-=x*s,b-=x*a,{energy:f,gx:y,gy:m,gz:b}}function as(e,t,n,r,s,a,i,o,u=0,l=0,d=0,c){let p=0,f=0,g=0,v=0,y=0,m=0;for(let S=0;S<4;S++){let C=r[S];if(C<=0)continue;let z=n[S]*3;p+=C*e[z],f+=C*e[z+1],g+=C*e[z+2],t&&l>0&&(v+=C*t[z],y+=C*t[z+1],m+=C*t[z+2])}let b=p-s,x=f-a,w=g-i,_=o*b,B=o*x,h=o*w;if(t&&l>0&&d>0){let S=l*d;_+=S*(p-v),B+=S*(f-y),h+=S*(g-m)}if(u>0){let S=Math.hypot(_,B,h);if(S>u){let C=u/S;_*=C,B*=C,h*=C}}if(c)for(let S=0;S<4;S++){let C=r[S];if(C<=0)continue;let z=n[S]*3;c[z]+=C*_,c[z+1]+=C*B,c[z+2]+=C*h}return .5*o*(b*b+x*x+w*w)}function is(e,t,n,r,s,a,i){let o=e[t*3]-e[n*3]-s*(e[r*3]-e[n*3]),u=e[t*3+1]-e[n*3+1]-s*(e[r*3+1]-e[n*3+1]),l=e[t*3+2]-e[n*3+2]-s*(e[r*3+2]-e[n*3+2]);if(i){let d=a*o,c=a*u,p=a*l;i[t*3]+=d,i[t*3+1]+=c,i[t*3+2]+=p;let f=-(1-s);i[n*3]+=f*d,i[n*3+1]+=f*c,i[n*3+2]+=f*p;let g=-s;i[r*3]+=g*d,i[r*3+1]+=g*c,i[r*3+2]+=g*p}return .5*a*(o*o+u*u+l*l)}var Nn=11754943508222875e-54,ss=.7071067811865475;function os(e){let t=e<0?-1:1,n=Math.abs(e),r=1/(1+.3275911*n);return t*(1-((((1.061405429*r-1.453152027)*r+1.421413741)*r-.284496736)*r+.254829592)*r*Math.exp(-n*n))}function ls(e){return e/(1+Math.exp(-e))}function us(e){return .5*e*(1+os(e*ss))}function Gn(e){return 10*Math.tanh(e*.1)}function aa(e,t=1e-4,n=1){let r=Math.log(t),s=new Float32Array(n*3);return s.fill(r),{lastGradient:new Float32Array(e*3),lastUpdate:new Float32Array(e*3),logScale:s}}function Ln(e,t,n,r,s,a,i,o=96){let u=0;for(let p=0;p<o;p++)u+=e[t+p];let l=u/o,d=0;for(let p=0;p<o;p++){let f=e[t+p]-l;d+=f*f}let c=1/Math.sqrt(d/o+qn);for(let p=0;p<o;p++)n[r+p]=(e[t+p]-l)*c*s[a+p]+s[i+p]}function yt(e,t,n,r,s,a,i,o,u,l="none",d,c=0){for(let p=0;p<u;p++){let f=s[i+p],g=a+p*o;for(let v=0;v<o;v++)f+=s[g+v]*e[t+v];l==="silu"?f=ls(f):l==="gelu"?f=us(f):l==="tanh"&&(f=Math.tanh(f)),d!==void 0&&(f+=d[c+p]),n[r+p]=f}}function ds(e,t,n,r,s,a,i=1){let o=r.length,u=new Float32Array(o*3),l=new Float32Array(i),d=new Uint32Array(i),c=new Uint32Array(i);for(let F=0;F<o;F++){let T=a?a[F]:0;if(c[T]++,r[F]===0){d[T]++;let L=t[F*3],V=t[F*3+1],W=t[F*3+2];u[F*3]=L,u[F*3+1]=V,u[F*3+2]=W;let M=Math.max(Math.abs(L),Math.abs(V),Math.abs(W));M>l[T]&&(l[T]=M)}}let p=new Float64Array(i);for(let F=0;F<o;F++){if(r[F]!==0)continue;let T=a?a[F]:0,L=l[T]>0?l[T]:1,V=u[F*3]/L,W=u[F*3+1]/L,M=u[F*3+2]/L;p[T]+=V*V+W*W+M*M}let f=new Float32Array(i);for(let F=0;F<i;F++){let T=Math.max(d[F]*3,1),L=Math.max(p[F]/T,Nn);f[F]=Math.max(l[F]*Math.sqrt(L),Nn)}let g=new Float32Array(o*9),v=new Float32Array(o*96),y=new Float32Array(o*96),m=new Float32Array(96);for(let F=0;F<o;F++){let T=a?a[F]:0,L=f[T],V=r[F]!==0,W=F*9,M=F*3,k=T*3;for(let E=0;E<3;E++){let N=Math.max(Math.exp(n.logScale[k+E]),Nn),K=u[M+E],j=V?0:n.lastGradient[M+E],O=V?0:n.lastUpdate[M+E];g[W+E]=Gn(K/L),g[W+3+E]=Gn(j/L),g[W+6+E]=Gn(O/N)}yt(g,W,m,0,e,ve.inputEnc0W,ve.inputEnc0B,9,96,"silu"),yt(m,0,v,F*96,e,ve.inputEnc2W,ve.inputEnc2B,96,96,"none"),Ln(v,F*96,y,F*96,e,ve.norm1W,ve.norm1B,96)}let b=new Float32Array(o*96),x=new Float32Array(o*96),w=new Float32Array(o*3),_=new Float64Array(i*96),B=new Float32Array(96),h=new Float32Array(96),S=new Float32Array(384),C=new Float32Array(96),z=new Float32Array(96);for(let F=0;F<o;F++){let T=s.rowPtr[F],L=s.rowPtr[F+1],V=1/Math.max(L-T,1),W=F*96;for(let k=T;k<L;k++){let E=s.colIndices[k]*96;for(let N=0;N<96;N++)b[W+N]+=y[E+N]}for(let k=0;k<96;k++)b[W+k]*=V;yt(b,W,B,0,e,ve.projW,ve.projB,96,96,"none",v,W),Ln(B,0,h,0,e,ve.norm2W,ve.norm2B,96),yt(h,0,S,0,e,ve.mlp0W,ve.mlp0B,96,384,"gelu"),yt(S,0,C,0,e,ve.mlp2W,ve.mlp2B,384,96,"none",B,0),Ln(C,0,x,W,e,ve.outNormW,ve.outNormB,96);let M=(a?a[F]:0)*96;for(let k=0;k<96;k++)_[M+k]+=x[W+k];yt(x,W,z,0,e,ve.dir0W,ve.dir0B,96,96,"silu"),yt(z,0,w,F*3,e,ve.dir2W,ve.dir2B,96,3,"tanh")}let I=new Float32Array(i*96),D=new Float32Array(i*3),A=new Float32Array(96),R=new Float32Array(3);for(let F=0;F<i;F++){let T=1/Math.max(c[F],1),L=F*96;for(let V=0;V<96;V++)I[L+V]=_[L+V]*T;yt(I,L,A,0,e,ve.scale0W,ve.scale0B,96,96,"silu"),yt(A,0,R,0,e,ve.scale2W,ve.scale2B,96,3,"none");for(let V=0;V<3;V++){let W=2*Math.tanh(R[V]*.5)-1;D[F*3+V]=Math.max(n.logScale[F*3+V]+W,-20)}}let P=new Float32Array(o*3);for(let F=0;F<o;F++){let T=(a?a[F]:0)*3;P[F*3]=Math.exp(D[T])*w[F*3],P[F*3+1]=Math.exp(D[T+1])*w[F*3+1],P[F*3+2]=Math.exp(D[T+2])*w[F*3+2]}return{features:g,h0:v,v:y,mean:b,normalized:x,pooled:I,direction:w,nextLogScale:D,update:P,rawGradient:u,groupGradRms:f}}function Pe(e,t){return e[0]*t[0]+e[1]*t[1]+e[2]*t[2]}function Gt(e,t){return[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]]}function Ne(e,t){return[e[0]+t[0],e[1]+t[1],e[2]+t[2]]}function we(e,t){return[e[0]-t[0],e[1]-t[1],e[2]-t[2]]}function _e(e,t){return[e[0]*t,e[1]*t,e[2]*t]}function Ve(e,t,n){return e<t?t:e>n?n:e}function Tt(e){return Math.hypot(e[0],e[1],e[2])}function vn(e,t){let n=Math.hypot(e[0],e[1],e[2]);if(n>1e-7){let r=1/n;return[e[0]*r,e[1]*r,e[2]*r]}return[t[0],t[1],t[2]]}function ia(e){return vn(Gt(e,Math.abs(e[0])<.8?[1,0,0]:[0,1,0]),[0,1,0])}function Te(e,t,n){let r=Se(t,n);return[e[0]+r[0],e[1]+r[1],e[2]+r[2]]}function tt(e,t,n){return ht(t,[n[0]-e[0],n[1]-e[1],n[2]-e[2]])}function cs(e){let t=e[1];if(t>1-1e-6)return[0,0,0,1];if(t<-1+1e-6)return[1,0,0,0];let n=e[2],r=-e[0],s=1+t,a=1/Math.hypot(n,0,r,s);return[n*a,0*a,r*a,s*a]}function dn(e,t,n,r,s){if(e===0){let g=r[0]+s;return{min:[t[0]-g,t[1]-g,t[2]-g],max:[t[0]+g,t[1]+g,t[2]+g]}}if(e===2){let g=r[0]+s,v=r[1],y=Se(n,[0,1,0]),m=Math.abs(y[0])*v+g,b=Math.abs(y[1])*v+g,x=Math.abs(y[2])*v+g;return{min:[t[0]-m,t[1]-b,t[2]-x],max:[t[0]+m,t[1]+b,t[2]+x]}}let a=Se(n,[1,0,0]),i=Se(n,[0,1,0]),o=Se(n,[0,0,1]),u=r[0],l=r[1],d=r[2],c=Math.abs(a[0])*u+Math.abs(i[0])*l+Math.abs(o[0])*d+s,p=Math.abs(a[1])*u+Math.abs(i[1])*l+Math.abs(o[1])*d+s,f=Math.abs(a[2])*u+Math.abs(i[2])*l+Math.abs(o[2])*d+s;return{min:[t[0]-c,t[1]-p,t[2]-f],max:[t[0]+c,t[1]+p,t[2]+f]}}function qr(e,t,n,r){return e[0]<=r[0]&&t[0]>=n[0]&&e[1]<=r[1]&&t[1]>=n[1]&&e[2]<=r[2]&&t[2]>=n[2]}function Jn(e,t,n,r){let s=we(t,e),a=we(r,n),i=we(e,n),o=Pe(s,s),u=Pe(a,a),l=Pe(a,i),d=1e-12,c=0,p=0;if(o<=d&&u<=d)return{s:0,t:0,c1:e,c2:n};if(o<=d)c=0,p=Ve(l/u,0,1);else{let v=Pe(s,i);if(u<=d)p=0,c=Ve(-v/o,0,1);else{let y=Pe(s,a),m=o*u-y*y;c=m>1e-12?Ve((y*l-v*u)/m,0,1):0,p=(y*c+l)/u,p<0?(p=0,c=Ve(-v/o,0,1)):p>1&&(p=1,c=Ve((y-v)/o,0,1))}}let f=[e[0]+s[0]*c,e[1]+s[1]*c,e[2]+s[2]*c],g=[n[0]+a[0]*p,n[1]+a[1]*p,n[2]+a[2]*p];return{s:c,t:p,c1:f,c2:g}}function ps(e,t,n){let r=we(t,e),s=[0,1];for(let d=0;d<3;d++)if(Math.abs(r[d])>1e-12){let c=(-n[d]-e[d])/r[d];c>0&&c<1&&s.push(c);let p=(n[d]-e[d])/r[d];p>0&&p<1&&s.push(p)}for(let d=1;d<s.length;d++){let c=s[d],p=d-1;for(;p>=0&&s[p]>c;)s[p+1]=s[p],p--;s[p+1]=c}let a=0,i=1/0,o=d=>{let c=e[0]+r[0]*d,p=e[1]+r[1]*d,f=e[2]+r[2]*d,g=Ve(c,-n[0],n[0]),v=Ve(p,-n[1],n[1]),y=Ve(f,-n[2],n[2]),m=c-g,b=p-v,x=f-y,w=m*m+b*b+x*x;w<i&&(i=w,a=d)};o(0),o(1);for(let d=0;d<s.length-1;d++){let c=s[d],p=s[d+1];if(p-c<=1e-12)continue;let f=.5*(c+p),g=0,v=0;for(let y=0;y<3;y++){let m=e[y]+r[y]*f;m<-n[y]?(g+=r[y]*r[y],v+=r[y]*(e[y]+n[y])):m>n[y]&&(g+=r[y]*r[y],v+=r[y]*(e[y]-n[y]))}o(g>1e-14?Ve(-v/g,c,p):f)}let u=[e[0]+r[0]*a,e[1]+r[1]*a,e[2]+r[2]*a],l=[Ve(u[0],-n[0],n[0]),Ve(u[1],-n[1],n[1]),Ve(u[2],-n[2],n[2])];return{t:a,segPt:u,boxPt:l,distSq:i}}function fs(e,t,n,r,s,a){let i=0,o=1,u=(l,d)=>{if(Math.abs(l)<1e-12)return d>=0;let c=d/l;if(l<0){if(c>o)return!1;c>i&&(i=c)}else{if(c<i)return!1;c<o&&(o=c)}return!0};return!u(-n,e+s)||!u(n,s-e)||!u(-r,t+a)||!u(r,a-t)?{ok:!1,t0:0,t1:0}:{ok:i<=o,t0:i,t1:o}}function gs(e,t,n,r,s,a){let i=we(n,e);if(Tt(i)>t+r+s)return;let o=vn(i,[0,1,0]);a.push({p0W:e,p1W:n,normal:o})}function Ir(e,t,n,r,s,a,i,o,u){let l=Se(r,[0,1,0]),d=Ne(n,_e(l,Ve(Pe(we(e,n),l),-a,a))),c=we(d,e);if(Tt(c)>t+s+i)return;let p=vn(c,ia(l));o?u.push({p0W:d,p1W:e,normal:_e(p,-1)}):u.push({p0W:e,p1W:d,normal:p})}function Tr(e,t,n,r,s,a,i,o){let u=tt(n,r,e),l=[Ve(u[0],-s[0],s[0]),Ve(u[1],-s[1],s[1]),Ve(u[2],-s[2],s[2])],d=we(u,l),c=Pe(d,d),p,f;if(c>1e-14){let y=Math.sqrt(c);if(y>t+a)return;p=l,f=_e(d,1/y)}else{let y=0,m=s[0]-Math.abs(u[0]);for(let x=1;x<3;x++){let w=s[x]-Math.abs(u[x]);w<m&&(m=w,y=x)}let b=u[y]>=0?1:-1;p=[u[0],u[1],u[2]],p[y]=b*s[y],f=[0,0,0],f[y]=b}let g=Te(n,r,p),v=Se(r,f);i?o.push({p0W:g,p1W:e,normal:v}):o.push({p0W:e,p1W:g,normal:_e(v,-1)})}function hs(e,t,n,r,s,a,i,o,u,l){let d=Se(t,[0,1,0]),c=Se(a,[0,1,0]),p=we(e,_e(d,r)),f=Ne(e,_e(d,r)),g=we(s,_e(c,o)),v=Ne(s,_e(c,o)),y=Jn(p,f,g,v),m=we(y.c2,y.c1),b=Tt(m),x=n+i+u;if(b>x)return;let w;if(b>1e-7)w=_e(m,1/b);else{let h=Gt(d,c);w=Tt(h)>1e-6?vn(h,[0,1,0]):ia(d)}let _=2*r,B=2*o;if(_>1e-5&&B>1e-5&&Math.abs(Pe(d,c))>.995){let h=Pe(we(g,p),d),S=Pe(we(v,p),d),C=Math.max(0,Math.min(h,S)),z=Math.min(_,Math.max(h,S));if(z-C>1e-4*(n+i)){let I=0,D=[C,z];for(let A=0;A<2;A++){let R=Ne(p,_e(d,D[A])),P=Ne(g,_e(c,Ve(Pe(we(R,g),c),0,B)));Pe(w,we(P,R))<=x&&(l.push({p0W:R,p1W:P,normal:w}),I++)}if(I>0)return}}l.push({p0W:y.c1,p1W:y.c2,normal:w})}function Vr(e,t,n,r,s,a,i,o,u,l){let d=Se(t,[0,1,0]),c=we(e,_e(d,r)),p=Ne(e,_e(d,r)),f=tt(s,a,c),g=tt(s,a,p),v=we(g,f),y=n+o,m=ps(f,g,i),b=m.segPt,x=m.boxPt,w;if(m.distSq>1e-14){let h=Math.sqrt(m.distSq);if(h>y)return;w=_e(we(b,x),1/h)}else{let h=0,S=1;for(let A=0;A<3;A++)if(Math.abs(v[A])<1e-12){if(f[A]<-i[A]||f[A]>i[A]){h=1,S=0;break}}else{let R=(-i[A]-f[A])/v[A],P=(i[A]-f[A])/v[A];if(R>P){let F=R;R=P,P=F}R>h&&(h=R),P<S&&(S=P)}let C=h<=S?.5*(h+S):m.t;b=[f[0]+v[0]*C,f[1]+v[1]*C,f[2]+v[2]*C];let z=0,I=i[0]-Math.abs(b[0]);for(let A=1;A<3;A++){let R=i[A]-Math.abs(b[A]);R<I&&(I=R,z=A)}let D=b[z]>=0?1:-1;x=[Ve(b[0],-i[0],i[0]),Ve(b[1],-i[1],i[1]),Ve(b[2],-i[2],i[2])],x[z]=D*i[z],w=[0,0,0],w[z]=D}let _=(h,S,C)=>{let z=Te(s,a,h),I=Te(s,a,S),D=Se(a,C);u?l.push({p0W:I,p1W:z,normal:D}):l.push({p0W:z,p1W:I,normal:_e(D,-1)})},B=Tt(v);if(B>1e-5){let h=-1;for(let S=0;S<3;S++)if(Math.abs(w[S])>.995){h=S;break}if(h>=0&&Math.abs(Pe(v,w))/B<.1){let S=(h+1)%3,C=(h+2)%3,z=w[h]>=0?1:-1,I=fs(f[S],f[C],v[S],v[C],i[S],i[C]);if(I.ok&&I.t1-I.t0>1e-4){let D=[I.t0,I.t1],A=0;for(let R=0;R<2;R++){let P=D[R],F=[f[0]+v[0]*P,f[1]+v[1]*P,f[2]+v[2]*P],T=[Ve(F[0],-i[0],i[0]),Ve(F[1],-i[1],i[1]),Ve(F[2],-i[2],i[2])];if(T[h]=z*i[h],z*(F[h]-T[h])<=y){let L=[0,0,0];L[h]=z,_(F,T,L),A++}}if(A>0)return}}}_(b,x,w)}function ms(e,t,n,r,s,a,i,o){let u=[Se(t,[1,0,0]),Se(t,[0,1,0]),Se(t,[0,0,1])],l=[Se(s,[1,0,0]),Se(s,[0,1,0]),Se(s,[0,0,1])],d=we(r,e),c=[Pe(d,u[0]),Pe(d,u[1]),Pe(d,u[2])],p=[Pe(d,l[0]),Pe(d,l[1]),Pe(d,l[2])],f=Array(9),g=Array(9);for(let Z=0;Z<3;Z++)for(let Y=0;Y<3;Y++){let J=Pe(u[Z],l[Y]);f[Z*3+Y]=J,g[Z*3+Y]=Math.abs(J)+1e-6}let v=-1/0,y=0;for(let Z=0;Z<3;Z++){let Y=n[Z],J=a[0]*g[Z*3+0]+a[1]*g[Z*3+1]+a[2]*g[Z*3+2],G=Math.abs(c[Z])-(Y+J);if(G>i)return;G>v&&(v=G,y=Z)}let m=-1/0,b=0;for(let Z=0;Z<3;Z++){let Y=n[0]*g[0+Z]+n[1]*g[3+Z]+n[2]*g[6+Z],J=a[Z],G=Math.abs(p[Z])-(Y+J);if(G>i)return;G>m&&(m=G,b=Z)}let x=v,w=y;m>v+1e-5&&(x=m,w=3+b);let _=-1/0,B=-1,h=-1,S=[0,1,0];for(let Z=0;Z<3;Z++)for(let Y=0;Y<3;Y++){let J=Gt(u[Z],l[Y]),G=Pe(J,J);if(G<1e-6)continue;let $=1/Math.sqrt(G),oe=[J[0]*$,J[1]*$,J[2]*$];Pe(oe,d)<0&&(oe=[-oe[0],-oe[1],-oe[2]]);let fe=n[0]*Math.abs(Pe(oe,u[0]))+n[1]*Math.abs(Pe(oe,u[1]))+n[2]*Math.abs(Pe(oe,u[2])),ce=a[0]*Math.abs(Pe(oe,l[0]))+a[1]*Math.abs(Pe(oe,l[1]))+a[2]*Math.abs(Pe(oe,l[2])),be=Pe(d,oe)-(fe+ce);if(be>i)return;be>_&&(_=be,B=Z,h=Y,S=oe)}let C=x<0?.95*x+.001:x+.001;if(B>=0&&_>C){let Z=S,Y=[e[0],e[1],e[2]];for(let fe=0;fe<3;fe++){if(fe===B)continue;let ce=Pe(u[fe],Z)>=0?n[fe]:-n[fe];Y=Ne(Y,_e(u[fe],ce))}let J=we(Y,_e(u[B],n[B])),G=Ne(Y,_e(u[B],n[B])),$=[r[0],r[1],r[2]];for(let fe=0;fe<3;fe++){if(fe===h)continue;let ce=Pe(l[fe],Z)>=0?-a[fe]:a[fe];$=Ne($,_e(l[fe],ce))}let oe=Jn(J,G,we($,_e(l[h],a[h])),Ne($,_e(l[h],a[h])));o.push({p0W:oe.c1,p1W:oe.c2,normal:Z});return}let z=w<3,I=z?w:w-3,D=z?e:r,A=z?t:s,R=z?n:a,P=z?u:l,F=z?r:e,T=z?a:n,L=z?l:u,V=we(F,D),W=Pe(P[I],V)>=0?1:-1,M=_e(P[I],W),k=z?M:_e(M,-1),E=0,N=1/0,K=1;for(let Z=0;Z<3;Z++){let Y=Pe(L[Z],M);Y<N&&(N=Y,E=Z,K=1),-Y<N&&(N=-Y,E=Z,K=-1)}let j=(E+1)%3,O=(E+2)%3,Q=Ne(F,_e(L[E],K*T[E])),q=_e(L[j],T[j]),U=_e(L[O],T[O]),X=[Ne(we(Q,q),_e(U,-1)),Ne(Ne(Q,q),_e(U,-1)),Ne(Ne(Q,q),U),Ne(we(Q,q),U)],ee=[tt(D,A,X[0]),tt(D,A,X[1]),tt(D,A,X[2]),tt(D,A,X[3])],H=(I+1)%3,re=(I+2)%3,ae=(Z,Y,J,G)=>{let $=[],oe=Z.length;if(oe===0)return $;for(let fe=0;fe<oe;fe++){let ce=Z[fe],be=Z[(fe+1)%oe],se=J*ce[Y]-G,Ce=J*be[Y]-G;if(se<=0){if($.push(ce),Ce>0){let ye=se/(se-Ce);$.push([ce[0]+(be[0]-ce[0])*ye,ce[1]+(be[1]-ce[1])*ye,ce[2]+(be[2]-ce[2])*ye])}}else if(Ce<=0){let ye=se/(se-Ce);$.push([ce[0]+(be[0]-ce[0])*ye,ce[1]+(be[1]-ce[1])*ye,ce[2]+(be[2]-ce[2])*ye])}}return $};ee=ae(ee,H,1,R[H]),ee=ae(ee,H,-1,R[H]),ee=ae(ee,re,1,R[re]),ee=ae(ee,re,-1,R[re]);let ne=[];for(let Z=0;Z<ee.length;Z++){let Y=ee[Z],J=W*Y[I]-R[I];J<=i&&ne.push({q:Y,sep:J})}if(ne.length===0)return;let ue;if(ne.length<=4)ue=ne.map((Z,Y)=>Y);else{let Z=0;for(let pe=1;pe<ne.length;pe++)ne[pe].sep<ne[Z].sep&&(Z=pe);let Y=Z,J=-1;for(let pe=0;pe<ne.length;pe++){let xe=ne[pe].q[H]-ne[Z].q[H],te=ne[pe].q[re]-ne[Z].q[re],de=xe*xe+te*te;de>J&&(J=de,Y=pe)}let G=Z,$=-1,oe=1,fe=ne[Y].q[H]-ne[Z].q[H],ce=ne[Y].q[re]-ne[Z].q[re];for(let pe=0;pe<ne.length;pe++){let xe=fe*(ne[pe].q[re]-ne[Z].q[re])-ce*(ne[pe].q[H]-ne[Z].q[H]),te=Math.abs(xe);te>$&&($=te,G=pe,oe=xe>=0?1:-1)}let be=Z,se=-1,Ce=ne[Z].q[H],ye=ne[Z].q[re],We=ne[Y].q[H],Ie=ne[Y].q[re],Ae=ne[G].q[H],Be=ne[G].q[re];for(let pe=0;pe<ne.length;pe++){if(pe===Z||pe===Y||pe===G)continue;let xe=ne[pe].q[H],te=ne[pe].q[re],de=-oe*((We-Ce)*(te-ye)-(Ie-ye)*(xe-Ce)),Fe=-oe*((Ae-We)*(te-Ie)-(Be-Ie)*(xe-We)),De=-oe*((Ce-Ae)*(te-Be)-(ye-Be)*(xe-Ae)),Me=Math.max(de,Math.max(Fe,De));Me>se&&(se=Me,be=pe)}ue=[Z];for(let pe of[Y,G,be])ue.includes(pe)||ue.push(pe)}for(let Z=0;Z<ue.length;Z++){let Y=ne[ue[Z]].q,J=[Y[0],Y[1],Y[2]];J[I]=W*R[I];let G=Te(D,A,Y),$=Te(D,A,J);z?o.push({p0W:$,p1W:G,normal:k}):o.push({p0W:G,p1W:$,normal:k})}}function Er(e,t,n,r,s,a,i,o,u,l){e===0?s===0?gs(t,r[0],a,o[0],u,l):s===2?Ir(t,r[0],a,i,o[0],o[1],u,!1,l):Tr(t,r[0],a,i,o,u,!1,l):e===2?s===0?Ir(a,o[0],t,n,r[0],r[1],u,!0,l):s===2?hs(t,n,r[0],r[1],a,i,o[0],o[1],u,l):Vr(t,n,r[0],r[1],a,i,o,u,!1,l):s===0?Tr(a,o[0],t,n,r,u,!0,l):s===2?Vr(a,i,o[0],o[1],t,n,r,u,!0,l):ms(t,n,r,a,i,o,u,l)}function On(e,t,n){let r=e[0],s=e[1],a=e[2],i=Math.hypot(r,a),o=i-t,u=Math.abs(s)-n,l=i>1e-7?r/i:1,d=i>1e-7?a/i:0,c=s<0?-1:1;if(o>0||u>0){let p=Math.max(o,0),f=Math.max(u,0),g=Math.hypot(p,f),v=g>1e-7?1/g:0,y=Math.min(i,t);return{gap:g,normalL:[l*p*v,c*f*v,d*p*v],closestL:[l*y,Ve(s,-n,n),d*y]}}return o>=u?{gap:o,normalL:[l,0,d],closestL:[l*t,s,d*t]}:{gap:u,normalL:[0,c,0],closestL:[r,c*n,a]}}function vs(e,t,n,r,s,a,i,o,u,l){if(s===0){let m=On(tt(e,t,a),n,r);if(m.gap>o[0]+u)return;l.push({p0W:Te(e,t,m.closestL),p1W:a,normal:Se(t,m.normalL)});return}if(s===2){let m=Se(i,[0,1,0]),b=we(a,_e(m,o[1])),x=Ne(a,_e(m,o[1])),w=tt(e,t,b),_=tt(e,t,x),B=o[0]+u,h=[w,_,Jn([0,-r,0],[0,r,0],w,_).c2],S=[];for(let C=0;C<h.length;C++){let z=On(h[C],n,r);z.gap<=B&&S.push({gap:z.gap,p0W:Te(e,t,z.closestL),p1W:Te(e,t,h[C]),nW:Se(t,z.normalL)})}if(S.length===0)return;S.sort((C,z)=>C.gap-z.gap),l.push({p0W:S[0].p0W,p1W:S[0].p1W,normal:S[0].nW});for(let C=1;C<S.length;C++)if(Tt(we(S[C].p1W,S[0].p1W))>.001){l.push({p0W:S[C].p0W,p1W:S[C].p1W,normal:S[C].nW});break}return}let d=o[0],c=o[1],p=o[2],f=[],g=m=>{let b=On(tt(e,t,m),n,r);b.gap<=u&&f.push({gap:b.gap,p0W:Te(e,t,b.closestL),p1W:m,nW:Se(t,b.normalL)})};for(let m=-1;m<=1;m+=2)for(let b=-1;b<=1;b+=2)for(let x=-1;x<=1;x+=2)g(Te(a,i,[m*d,b*c,x*p]));let v=[[0,r,0],[0,-r,0],[n,r,0],[-n,r,0],[0,r,n],[0,r,-n],[n,-r,0],[-n,-r,0],[0,-r,n],[0,-r,-n],[n,0,0],[-n,0,0],[0,0,n],[0,0,-n]];for(let m=0;m<v.length;m++){let b=Te(e,t,v[m]),x=tt(a,i,b),w=[Ve(x[0],-d,d),Ve(x[1],-c,c),Ve(x[2],-p,p)],_=we(x,w),B=Pe(_,_);if(B>1e-14){let h=Math.sqrt(B);if(h<=u){let S=Te(a,i,w),C=Se(i,_e(_,-1/h));f.push({gap:h,p0W:b,p1W:S,nW:C})}}else{let h=0,S=d-Math.abs(x[0]);c-Math.abs(x[1])<S&&(S=c-Math.abs(x[1]),h=1),p-Math.abs(x[2])<S&&(S=p-Math.abs(x[2]),h=2);let C=x[h]>=0?1:-1,z=[x[0],x[1],x[2]];z[h]=C*o[h];let I=[0,0,0];I[h]=C,f.push({gap:-S,p0W:b,p1W:Te(a,i,z),nW:Se(i,_e(I,-1))})}}if(f.length===0)return;f.sort((m,b)=>m.gap-b.gap);let y=[];for(let m=0;m<f.length&&y.length<4;m++){let b=f[m],x=!1;for(let w=0;w<y.length;w++)if(Tt(we(b.p1W,y[w].p1W))<.001){x=!0;break}x||y.push(b)}for(let m=0;m<y.length;m++)l.push({p0W:y[m].p0W,p1W:y[m].p1W,normal:y[m].nW})}function bs(e,t,n){let r=e.excludedBodyPairs;if(!r||r.rowPtr.length<=t+1)return!1;let s=r.rowPtr[t],a=r.rowPtr[t+1];for(let i=s;i<a;i++)if(r.colIndices[i]===n)return!0;return!1}function Nr(e,t,n){let r=e.shapes.length,s=[];if(r===0)return s;let a=Array(r),i=.5*n;for(let u=0;u<r;u++){let l=e.shapes[u],d=l.bodyIndex,c=[e.bodyPos[d*3],e.bodyPos[d*3+1],e.bodyPos[d*3+2]],p=[e.bodyRot[d*4],e.bodyRot[d*4+1],e.bodyRot[d*4+2],e.bodyRot[d*4+3]],f=Te(c,p,l.localPos),g=ut(p,l.localRot),v=dn(l.type,f,g,l.extents,l.margin+i);a[u]={bodyIdx:d,type:l.type,kinematic:e.bodyKinematic[d]!==0,pos:f,rot:g,extents:l.extents,friction:l.friction,margin:l.margin,ke:l.ke,kd:l.kd,collisionGroup:e.bodyCollisionGroup[d],collisionMask:e.bodyCollisionMask[d],aabbMin:v.min,aabbMax:v.max}}let o=[];for(let u=0;u<r;u++){let l=a[u],d=l.bodyIdx,c=[e.bodyPos[d*3],e.bodyPos[d*3+1],e.bodyPos[d*3+2]],p=[e.bodyRot[d*4],e.bodyRot[d*4+1],e.bodyRot[d*4+2],e.bodyRot[d*4+3]];for(let f=u+1;f<r;f++){let g=a[f],v=g.bodyIdx;if(d===v||l.kinematic&&g.kinematic||(l.collisionGroup&g.collisionMask)===0||(g.collisionGroup&l.collisionMask)===0||bs(e,d,v)||!qr(l.aabbMin,l.aabbMax,g.aabbMin,g.aabbMax))continue;o.length=0;let y=l.margin+g.margin+n;if(Er(l.type,l.pos,l.rot,l.extents,g.type,g.pos,g.rot,g.extents,y,o),o.length===0)continue;let m=[e.bodyPos[v*3],e.bodyPos[v*3+1],e.bodyPos[v*3+2]],b=[e.bodyRot[v*4],e.bodyRot[v*4+1],e.bodyRot[v*4+2],e.bodyRot[v*4+3]],x=l.type===1?0:l.extents[0],w=g.type===1?0:g.extents[0],_=x+l.margin,B=w+g.margin,h=.5*(l.ke+g.ke),S=.5*(l.kd+g.kd),C=Math.sqrt(Math.max(0,l.friction)*Math.max(0,g.friction));for(let z=0;z<o.length;z++){let I=o[z];s.push({body0:d,body1:v,colliderIndex:0,point0:tt(c,p,I.p0W),point1:tt(m,b,I.p1W),offset0:x>0?ht(p,_e(I.normal,x)):[0,0,0],offset1:w>0?ht(b,_e(I.normal,-w)):[0,0,0],margin0:_,margin1:B,normal:I.normal,friction:C,ke:h,kd:S})}}}for(let u=0;u<t.length;u++){let l=t[u];if(!l.enabled||l.type==="plane")continue;let d=0,c=[l.p0[0],l.p0[1],l.p0[2]],p=[l.quat[0],l.quat[1],l.quat[2],l.quat[3]],f=[l.radius,0,0],g,v,y=0;if(l.type==="sphere"){d=0,y=l.radius;let m=dn(0,c,p,f,i);g=m.min,v=m.max}else if(l.type==="capsule"){d=2,y=l.radius;let m=we(l.p1,l.p0),b=Tt(m);c=[.5*(l.p0[0]+l.p1[0]),.5*(l.p0[1]+l.p1[1]),.5*(l.p0[2]+l.p1[2])],p=b>1e-7?cs(_e(m,1/b)):[0,0,0,1],f=[l.radius,.5*b,0];let x=l.radius+i;g=[Math.min(l.p0[0],l.p1[0])-x,Math.min(l.p0[1],l.p1[1])-x,Math.min(l.p0[2],l.p1[2])-x],v=[Math.max(l.p0[0],l.p1[0])+x,Math.max(l.p0[1],l.p1[1])+x,Math.max(l.p0[2],l.p1[2])+x]}else if(l.type==="box"){d=1,f=[l.p1[0],l.p1[1],l.p1[2]];let m=dn(1,c,p,f,i);g=m.min,v=m.max}else{let m=[l.radius,l.p1[0],l.radius],b=dn(1,c,p,m,i);g=b.min,v=b.max}for(let m=0;m<r;m++){let b=a[m];if(b.kinematic||!qr(g,v,b.aabbMin,b.aabbMax))continue;o.length=0;let x=b.margin+n;if(l.type==="cylinder"?vs(c,p,l.radius,l.p1[0],b.type,b.pos,b.rot,b.extents,x,o):Er(d,c,p,f,b.type,b.pos,b.rot,b.extents,x,o),o.length===0)continue;let w=b.bodyIdx,_=[e.bodyPos[w*3],e.bodyPos[w*3+1],e.bodyPos[w*3+2]],B=[e.bodyRot[w*4],e.bodyRot[w*4+1],e.bodyRot[w*4+2],e.bodyRot[w*4+3]],h=b.type===1?0:b.extents[0],S=y,C=h+b.margin,z=Math.sqrt(Math.max(0,l.friction)*Math.max(0,b.friction)),I=l.type==="capsule",D=I?we(l.p1,l.p0):[0,0,0],A=Pe(D,D);for(let R=0;R<o.length;R++){let P=o[R],F;F=I?[A>1e-12?Ve(Pe(we(P.p0W,l.p0),D)/A,0,1):0,0,0]:tt(l.p0,l.quat,P.p0W);let T=y>0?ht(l.quat,_e(P.normal,y)):[0,0,0];s.push({body0:I?-2:-1,body1:w,colliderIndex:u,point0:F,point1:tt(_,B,P.p1W),offset0:T,offset1:h>0?ht(B,_e(P.normal,-h)):[0,0,0],margin0:S,margin1:C,normal:P.normal,friction:z,ke:b.ke,kd:b.kd})}}}return s}function ys(e,t,n,r,s){let a=s*r,i=1/r;for(let o=0;o<t.length;o++){let u=t[o],l=u.body0,d=u.body1,c,p,f,g,v=[0,0,0],y=!1;if(l>=0){let M=[e.bodyPos[l*3],e.bodyPos[l*3+1],e.bodyPos[l*3+2]],k=[e.bodyRot[l*4],e.bodyRot[l*4+1],e.bodyRot[l*4+2],e.bodyRot[l*4+3]],E=[e.bodyPosPrev[l*3],e.bodyPosPrev[l*3+1],e.bodyPosPrev[l*3+2]],N=[e.bodyRotPrev[l*4],e.bodyRotPrev[l*4+1],e.bodyRotPrev[l*4+2],e.bodyRotPrev[l*4+3]];c=Te(M,k,u.point0),p=Te(E,N,u.point0);let K=Ne(u.point0,u.offset0);f=Te(M,k,K),g=Te(E,N,K),v=Te(M,k,[e.bodyCom[l*3],e.bodyCom[l*3+1],e.bodyCom[l*3+2]]),y=e.bodyKinematic[l]===0}else{let M=n[u.colliderIndex];if(!M||!M.enabled)continue;if(l===-2){let k=u.point0[0];c=[M.p0[0]+(M.p1[0]-M.p0[0])*k,M.p0[1]+(M.p1[1]-M.p0[1])*k,M.p0[2]+(M.p1[2]-M.p0[2])*k],p=[M.prevP0[0]+(M.prevP1[0]-M.prevP0[0])*k,M.prevP0[1]+(M.prevP1[1]-M.prevP0[1])*k,M.prevP0[2]+(M.prevP1[2]-M.prevP0[2])*k],f=Ne(c,Se(M.quat,u.offset0)),g=Ne(p,Se(M.prevQuat,u.offset0))}else{c=Te(M.p0,M.quat,u.point0),p=Te(M.prevP0,M.prevQuat,u.point0);let k=Ne(u.point0,u.offset0);f=Te(M.p0,M.quat,k),g=Te(M.prevP0,M.prevQuat,k)}}let m=[e.bodyPos[d*3],e.bodyPos[d*3+1],e.bodyPos[d*3+2]],b=[e.bodyRot[d*4],e.bodyRot[d*4+1],e.bodyRot[d*4+2],e.bodyRot[d*4+3]],x=[e.bodyPosPrev[d*3],e.bodyPosPrev[d*3+1],e.bodyPosPrev[d*3+2]],w=[e.bodyRotPrev[d*4],e.bodyRotPrev[d*4+1],e.bodyRotPrev[d*4+2],e.bodyRotPrev[d*4+3]],_=Te(m,b,u.point1),B=Te(x,w,u.point1),h=Ne(u.point1,u.offset1),S=Te(m,b,h),C=Te(x,w,h),z=Te(m,b,[e.bodyCom[d*3],e.bodyCom[d*3+1],e.bodyCom[d*3+2]]),I=e.bodyKinematic[d]===0,D=u.normal,A=u.margin0+u.margin1-Pe(D,we(_,c));if(A<=0)continue;let R=u.ke*A,P=Pe(D,we(we(_,B),we(c,p)))*i,F=R;u.kd>0&&P<0&&(F-=u.kd*P);let T=_e(D,F),L=we(we(S,C),we(f,g)),V=er(u.friction,R,D,L,a),W=Ne(T,V);if(y){let M=Ne(Gt(we(c,v),_e(T,-1)),Gt(we(f,v),_e(V,-1)));e.bodyForces[l*3]-=W[0],e.bodyForces[l*3+1]-=W[1],e.bodyForces[l*3+2]-=W[2],e.bodyTorques[l*3]+=M[0],e.bodyTorques[l*3+1]+=M[1],e.bodyTorques[l*3+2]+=M[2]}if(I){let M=Ne(Gt(we(_,z),T),Gt(we(S,z),V));e.bodyForces[d*3]+=W[0],e.bodyForces[d*3+1]+=W[1],e.bodyForces[d*3+2]+=W[2],e.bodyTorques[d*3]+=M[0],e.bodyTorques[d*3+1]+=M[1],e.bodyTorques[d*3+2]+=M[2]}}}var He=1e-9,xs=1e-6,ws=11920929e-14,_s=4,cn=1/.94;function Ht(e){return Math.max(xs,_s*ws*e)}function Gr(e,t,n){let r=e.rowPtr[t],s=e.rowPtr[t+1];for(;r<s;){let a=r+s>>>1,i=e.colIndices[a];if(i===n)return!0;i<n?r=a+1:s=a}return!1}function Un(e,t,n,r,s,a,i,o,u){let l=i-r,d=o-s,c=u-a,p=l*l+d*d+c*c,f=0;p>0&&(f=Math.max(0,Math.min(1,((e-r)*l+(t-s)*d+(n-a)*c)/p)));let g=r+f*l,v=s+f*d,y=a+f*c,m=e-g,b=t-v,x=n-y;return{x:g,y:v,z:y,t:f,d2:m*m+b*b+x*x}}function rn(e,t,n,r,s,a,i,o,u,l,d,c){let p=r-e,f=s-t,g=a-n,v=i-e,y=o-t,m=u-n,b=f*m-g*y,x=g*v-p*m,w=p*y-f*v,_=b*b+x*x+w*w;if(_>0){let F=l-e,T=d-t,L=c-n,V=T*m-L*y,W=L*v-F*m,M=F*y-T*v,k=(V*b+W*x+M*w)/_,E=f*L-g*T,N=g*F-p*L,K=p*T-f*F,j=(E*b+N*x+K*w)/_,O=1-k-j;if(O>=0&&k>=0&&j>=0){let Q=e+k*p+j*v,q=t+k*f+j*y,U=n+k*g+j*m,X=l-Q,ee=d-q,H=c-U;return{x:Q,y:q,z:U,u:O,v:k,w:j,d2:X*X+ee*ee+H*H}}}let B=e,h=t,S=n,C=1,z=0,I=0,D=(l-e)**2+(d-t)**2+(c-n)**2,A=Un(l,d,c,e,t,n,r,s,a);A.d2<D&&(D=A.d2,B=A.x,h=A.y,S=A.z,C=1-A.t,z=A.t,I=0);let R=Un(l,d,c,r,s,a,i,o,u);R.d2<D&&(D=R.d2,B=R.x,h=R.y,S=R.z,C=0,z=1-R.t,I=R.t);let P=Un(l,d,c,i,o,u,e,t,n);return P.d2<D&&(D=P.d2,B=P.x,h=P.y,S=P.z,C=P.t,z=0,I=1-P.t),{x:B,y:h,z:S,u:C,v:z,w:I,d2:D}}function an(e,t,n,r,s,a,i,o,u,l,d,c,p){let f=r-e,g=s-t,v=a-n,y=l-i,m=d-o,b=c-u,x=e-i,w=t-o,_=n-u,B=f*f+g*g+v*v,h=y*y+m*m+b*b,S=y*x+m*w+b*_,C=f*x+g*w+v*_,z=f*y+g*m+v*b,I=0,D=0;if(B<=p&&h<=p)I=0,D=0;else if(B<=p)I=0,D=Math.max(0,Math.min(1,S/h));else if(h<=p)D=0,I=Math.max(0,Math.min(1,-C/B));else{let F=B*h-z*z;I=F>0?Math.max(0,Math.min(1,(z*S-C*h)/F)):0,D=(z*I+S)/h,D<0?(D=0,I=Math.max(0,Math.min(1,-C/B))):D>1&&(D=1,I=Math.max(0,Math.min(1,(z-C)/B)))}let A=e+I*f-(i+D*y),R=t+I*g-(o+D*m),P=n+I*v-(u+D*b);return{s:I,t:D,sepX:A,sepY:R,sepZ:P,d2:A*A+R*R+P*P}}function Bs(e,t,n,r,s,a,i,o,u,l,d){let c=l*l,p=l+1e-6,f=a.length/4,g=i.length/2,v=new Float32Array(f*3),y=new Float32Array(f*3);for(let _=0;_<f;_++){let B=a[_*4]*3,h=a[_*4+1]*3,S=a[_*4+2]*3;v[_*3]=Math.min(e[B],e[h],e[S]),v[_*3+1]=Math.min(e[B+1],e[h+1],e[S+1]),v[_*3+2]=Math.min(e[B+2],e[h+2],e[S+2]),y[_*3]=Math.max(e[B],e[h],e[S]),y[_*3+1]=Math.max(e[B+1],e[h+1],e[S+1]),y[_*3+2]=Math.max(e[B+2],e[h+2],e[S+2])}let m=[];for(let _=0;_<t;_++){if(!n[_])continue;let B=s[_]!==0,h=r[_],S=e[_*3],C=e[_*3+1],z=e[_*3+2],I=S-p,D=C-p,A=z-p,R=S+p,P=C+p,F=z+p;for(let T=0;T<f;T++){if(y[T*3]<I||v[T*3]>R||y[T*3+1]<D||v[T*3+1]>P||y[T*3+2]<A||v[T*3+2]>F)continue;let L=a[T*4+3];if(!B&&L===h)continue;let V=a[T*4],W=a[T*4+1],M=a[T*4+2];_!==V&&_!==W&&_!==M&&(rn(e[V*3],e[V*3+1],e[V*3+2],e[W*3],e[W*3+1],e[W*3+2],e[M*3],e[M*3+1],e[M*3+2],S,C,z).d2>=c||Gr(o,_,T)||m.push(_,T))}}let b=new Float32Array(g*3),x=new Float32Array(g*3);for(let _=0;_<g;_++){let B=i[_*2]*3,h=i[_*2+1]*3;b[_*3]=Math.min(e[B],e[h]),b[_*3+1]=Math.min(e[B+1],e[h+1]),b[_*3+2]=Math.min(e[B+2],e[h+2]),x[_*3]=Math.max(e[B],e[h]),x[_*3+1]=Math.max(e[B+1],e[h+1]),x[_*3+2]=Math.max(e[B+2],e[h+2])}let w=[];for(let _=0;_<g;_++){let B=i[_*2],h=i[_*2+1],S=s[B]!==0,C=r[B],z=b[_*3]-p,I=b[_*3+1]-p,D=b[_*3+2]-p,A=x[_*3]+p,R=x[_*3+1]+p,P=x[_*3+2]+p;for(let F=_+1;F<g;F++){if(x[F*3]<z||b[F*3]>A||x[F*3+1]<I||b[F*3+1]>R||x[F*3+2]<D||b[F*3+2]>P)continue;let T=i[F*2],L=i[F*2+1];B===T||B===L||h===T||h===L||!S&&r[T]===C||an(e[B*3],e[B*3+1],e[B*3+2],e[h*3],e[h*3+1],e[h*3+2],e[T*3],e[T*3+1],e[T*3+2],e[L*3],e[L*3+1],e[L*3+2],d).d2>=c||Gr(u,_,F)||w.push(_,F)}}return{refPos:new Float32Array(e),vtPairs:new Uint32Array(m),vtCount:m.length/2,eePairs:new Uint32Array(w),eeCount:w.length/2}}function Ps(e,t,n,r,s,a,i,o,u,l,d){if(o<=0)return;let c=i*i;for(let p=0;p<a.vtCount;p++){let f=a.vtPairs[p*2],g=a.vtPairs[p*2+1],v=r[g*4],y=r[g*4+1],m=r[g*4+2],b=e[f*3],x=e[f*3+1],w=e[f*3+2],_=e[v*3],B=e[v*3+1],h=e[v*3+2],S=e[y*3],C=e[y*3+1],z=e[y*3+2],I=e[m*3],D=e[m*3+1],A=e[m*3+2],R=Math.max(Math.min(_,S,I)-b,b-Math.max(_,S,I),0),P=Math.max(Math.min(B,C,D)-x,x-Math.max(B,C,D),0),F=Math.max(Math.min(h,z,A)-w,w-Math.max(h,z,A),0);if(R*R+P*P+F*F>=c)continue;let T=rn(_,B,h,S,C,z,I,D,A,b,x,w),L=b-T.x,V=x-T.y,W=w-T.z,M=Math.hypot(L,V,W);if(M<=He||M>=i)continue;let k=L/M,E=V/M,N=W/M,{load:K}=tn(M,i,o),j=-T.u,O=-T.v,Q=-T.w,q=Qn(1*(b-t[f*3])+j*(_-t[v*3])+O*(S-t[y*3])+Q*(I-t[m*3]),1*(x-t[f*3+1])+j*(B-t[v*3+1])+O*(C-t[y*3+1])+Q*(D-t[m*3+1]),1*(w-t[f*3+2])+j*(h-t[v*3+2])+O*(z-t[y*3+2])+Q*(A-t[m*3+2]),k,E,N,Math.min(n[f],n[v])*K,u),U=-K*k+q.gx,X=-K*E+q.gy,ee=-K*N+q.gz;d[f*3]+=+U,d[f*3+1]+=+X,d[f*3+2]+=+ee,d[v*3]+=j*U,d[v*3+1]+=j*X,d[v*3+2]+=j*ee,d[y*3]+=O*U,d[y*3+1]+=O*X,d[y*3+2]+=O*ee,d[m*3]+=Q*U,d[m*3+1]+=Q*X,d[m*3+2]+=Q*ee}for(let p=0;p<a.eeCount;p++){let f=a.eePairs[p*2],g=a.eePairs[p*2+1],v=s[f*2],y=s[f*2+1],m=s[g*2],b=s[g*2+1],x=e[v*3],w=e[v*3+1],_=e[v*3+2],B=e[y*3],h=e[y*3+1],S=e[y*3+2],C=e[m*3],z=e[m*3+1],I=e[m*3+2],D=e[b*3],A=e[b*3+1],R=e[b*3+2],P=Math.max(Math.min(x,B)-Math.max(C,D),Math.min(C,D)-Math.max(x,B),0),F=Math.max(Math.min(w,h)-Math.max(z,A),Math.min(z,A)-Math.max(w,h),0),T=Math.max(Math.min(_,S)-Math.max(I,R),Math.min(I,R)-Math.max(_,S),0);if(P*P+F*F+T*T>=c)continue;let L=an(x,w,_,B,h,S,C,z,I,D,A,R,l),V=Math.hypot(L.sepX,L.sepY,L.sepZ);if(V<=He||V>=i)continue;let W=L.sepX/V,M=L.sepY/V,k=L.sepZ/V,{load:E}=tn(V,i,o),N=1-L.s,K=L.s,j=L.t-1,O=-L.t,Q=Qn(N*(x-t[v*3])+K*(B-t[y*3])+j*(C-t[m*3])+O*(D-t[b*3]),N*(w-t[v*3+1])+K*(h-t[y*3+1])+j*(z-t[m*3+1])+O*(A-t[b*3+1]),N*(_-t[v*3+2])+K*(S-t[y*3+2])+j*(I-t[m*3+2])+O*(R-t[b*3+2]),W,M,k,Math.min(n[v],n[m])*E,u),q=-E*W+Q.gx,U=-E*M+Q.gy,X=-E*k+Q.gz;d[v*3]+=N*q,d[v*3+1]+=N*U,d[v*3+2]+=N*X,d[y*3]+=K*q,d[y*3+1]+=K*U,d[y*3+2]+=K*X,d[m*3]+=j*q,d[m*3+1]+=j*U,d[m*3+2]+=j*X,d[b*3]+=O*q,d[b*3+1]+=O*U,d[b*3+2]+=O*X}}function Lr(e,t,n,r,s,a,i,o,u,l,d,c,p,f,g){let v=Math.hypot(e,t,n);if(v<=He)return{valid:!1,nx:0,ny:0,nz:0,sx:i,sy:o,sz:u,gap:0};let y=e/v,m=t/v,b=n/v,x=y*(r-i)+m*(s-o)+b*(a-u),w=0,_=i,B=o,h=u,S=y*(l-i)+m*(d-o)+b*(c-u);S>w&&(w=S,_=l,B=d,h=c);let C=y*(p-i)+m*(f-o)+b*(g-u);C>w&&(w=C,_=p,B=f,h=g);let z=x-w;return{valid:z>0,nx:y,ny:m,nz:b,sx:_,sy:B,sz:h,gap:z}}function Or(e,t,n,r,s,a,i,o,u,l,d,c,p,f,g){let v=Lr(e,t,n,r,s,a,i,o,u,l,d,c,p,f,g);return v.valid?v:Lr(-e,-t,-n,r,s,a,i,o,u,l,d,c,p,f,g)}function Ur(e,t,n,r,s,a,i,o,u,l,d,c,p,f,g){let v=Math.hypot(e,t,n);if(v<=He)return{valid:!1,nx:0,ny:0,nz:0,sx:l,sy:d,sz:c,gap:0};let y=e/v,m=t/v,b=n/v,x=y*(r-l)+m*(s-d)+b*(a-c),w=y*(i-l)+m*(o-d)+b*(u-c),_=Math.min(x,w),B=0,h=l,S=d,C=c,z=y*(p-l)+m*(f-d)+b*(g-c);z>B&&(B=z,h=p,S=f,C=g);let I=_-B;return{valid:I>0,nx:y,ny:m,nz:b,sx:h,sy:S,sz:C,gap:I}}function jr(e,t,n,r,s,a,i,o,u,l,d,c,p,f,g){let v=Ur(e,t,n,r,s,a,i,o,u,l,d,c,p,f,g);return v.valid?v:Ur(-e,-t,-n,r,s,a,i,o,u,l,d,c,p,f,g)}function Hr(e,t,n,r,s,a){let i=e*e+t*t+n*n,o=r*r+s*s+a*a;if(i<=He*He||o<=He*He)return[0,0,0];let u=t*a-n*s,l=n*r-e*a,d=e*s-t*r,c=u*u+l*l+d*d;if(c<=1e-8*i*o)return[0,0,0];let p=1/Math.sqrt(c);return[u*p,l*p,d*p]}function pn(e,t,n,r,s,a,i,o,u){let l=i-r,d=o-s,c=u-a,p=l*l+d*d+c*c;if(p<=He*He)return[r,s,a];if((e-r)**2+(t-s)**2+(n-a)**2<=(e-i)**2+(t-o)**2+(n-u)**2){let g=Math.max(0,Math.min(1,((e-r)*l+(t-s)*d+(n-a)*c)/p));return[r+g*l,s+g*d,a+g*c]}let f=Math.max(0,Math.min(1,((e-i)*-l+(t-o)*-d+(n-u)*-c)/p));return[i-f*l,o-f*d,u-f*c]}function Ss(e,t,n,r,s,a,i,o,u,l,d,c,p,f){let g=i*(e-l)+o*(t-d)+u*(n-c)-f,v=g+i*r+o*s+u*a;return g<0?+(v>=g):v>=0?1:Math.max(0,Math.min(1,g/(g-v)*p))}function qt(e,t,n,r,s,a,i,o,u,l,d,c,p,f,g,v){let y=Ss(n,r,s,a,i,o,u,l,d,c,p,f,g,v);y<e[t]&&(e[t]=y)}function xt(e,t,n,r,s,a,i,o,u){return e*(s*u-a*o)-t*(r*u-a*i)+n*(r*o-s*i)}function Cs(e,t,n,r,s){let{tets:a,tetDmInv:i,minJacobian:o}=r,u=Math.max(.005,o*.1),l=a.length/4;for(let d=0;d<l;d++){let c=a[d*4],p=a[d*4+1],f=a[d*4+2],g=a[d*4+3],v=t[c*3],y=t[c*3+1],m=t[c*3+2],b=t[p*3]-v,x=t[p*3+1]-y,w=t[p*3+2]-m,_=t[f*3]-v,B=t[f*3+1]-y,h=t[f*3+2]-m,S=t[g*3]-v,C=t[g*3+1]-y,z=t[g*3+2]-m,I=n[c*3],D=n[c*3+1],A=n[c*3+2],R=n[p*3]-I,P=n[p*3+1]-D,F=n[p*3+2]-A,T=n[f*3]-I,L=n[f*3+1]-D,V=n[f*3+2]-A,W=n[g*3]-I,M=n[g*3+1]-D,k=n[g*3+2]-A;if(R*R+P*P+F*F+T*T+L*L+V*V+W*W+M*M+k*k<1e-24)continue;let E=d*9,N=xt(i[E],i[E+1],i[E+2],i[E+3],i[E+4],i[E+5],i[E+6],i[E+7],i[E+8]);if(!(N>0))continue;let K=xt(b,x,w,_,B,h,S,C,z)*N;if(K<=u)continue;let j=(xt(R,P,F,_,B,h,S,C,z)+xt(b,x,w,T,L,V,S,C,z)+xt(b,x,w,_,B,h,W,M,k))*N,O=(xt(R,P,F,T,L,V,S,C,z)+xt(R,P,F,_,B,h,W,M,k)+xt(b,x,w,T,L,V,W,M,k))*N,Q=xt(R,P,F,T,L,V,W,M,k)*N,q=K>o+1e-4?o:u,U=K+j/3,X=K+2*j/3+O/3,ee=K+j+O+Q;if(Math.min(K,U,X,ee)>=q)continue;let H=G=>((Q*G+O)*G+j)*G+K,re=[0],ae=3*Q,ne=2*O,ue=j,Z=-1,Y=-1;if(Math.abs(ae)>1e-12){let G=ne*ne-4*ae*ue;if(G>=0){let $=Math.sqrt(G),oe=.5/ae,fe=(-ne-$)*oe,ce=(-ne+$)*oe;Z=Math.min(fe,ce),Y=Math.max(fe,ce)}}else Math.abs(ne)>1e-12&&(Z=-ue/ne);Z>1e-6&&Z<1-1e-6&&re.push(Z),Y>1e-6&&Y<1-1e-6&&Y>Z+1e-6&&re.push(Y),re.push(1);let J=1;for(let G=0;G+1<re.length;G++){let $=re[G],oe=re[G+1];if(H(oe)<q){let fe=$,ce=oe;for(let be=0;be<12;be++){let se=.5*(fe+ce);H(se)>=q?fe=se:ce=se}J=Math.max(0,Math.min(1,fe*s));break}}J<1&&(J<e[c]&&(e[c]=J),J<e[p]&&(e[p]=J),J<e[f]&&(e[f]=J),J<e[g]&&(e[g]=J))}}function Kr(e,t,n,r,s,a,i,o,u,l){let d=e.length/3,c=new Float32Array(d*3),p=new Float32Array(d);for(let y=0;y<d;y++){let m=y*3,b=t[m]-e[m],x=t[m+1]-e[m+1],w=t[m+2]-e[m+2];c[m]=b,c[m+1]=x,c[m+2]=w;let _=1;!n[y]&&b*b+x*x+w*w>0&&u&&(_=u(y,e[m],e[m+1],e[m+2],b,x,w)),p[y]=_}if(l&&l.tets.length>0&&Cs(p,e,c,l,i),a){for(let y=0;y<a.vtCount;y++){let m=a.vtPairs[y*2],b=a.vtPairs[y*2+1],x=r[b*4],w=r[b*4+1],_=r[b*4+2],B=c[m*3],h=c[m*3+1],S=c[m*3+2],C=c[x*3],z=c[x*3+1],I=c[x*3+2],D=c[w*3],A=c[w*3+1],R=c[w*3+2],P=c[_*3],F=c[_*3+1],T=c[_*3+2],L=B*B+h*h+S*S,V=C*C+z*z+I*I,W=D*D+A*A+R*R,M=P*P+F*F+T*T;if(L===0&&V===0&&W===0&&M===0)continue;let k=e[m*3],E=e[m*3+1],N=e[m*3+2],K=e[x*3],j=e[x*3+1],O=e[x*3+2],Q=e[w*3],q=e[w*3+1],U=e[w*3+2],X=e[_*3],ee=e[_*3+1],H=e[_*3+2],re=Math.max(1,Math.abs(k),Math.abs(E),Math.abs(N)),ae=(Math.sqrt(L)+24*Ht(re))*cn+1e-5*re,ne=Math.min(K,Q,X),ue=Math.min(j,q,ee),Z=Math.min(O,U,H),Y=Math.max(K,Q,X),J=Math.max(j,q,ee),G=Math.max(O,U,H),$=Math.max(1,Math.abs(ne),Math.abs(ue),Math.abs(Z),Math.abs(Y),Math.abs(J),Math.abs(G)),oe=Math.max(Y-ne,J-ue,G-Z),fe=ae+((Math.sqrt(Math.max(V,W,M))+24*Ht($)+.01*oe)*cn+1e-5*$);if(k+fe<ne||Y+fe<k||E+fe<ue||J+fe<E||N+fe<Z||G+fe<N)continue;let ce=Ht(Math.max(1,re,Math.abs(K),Math.abs(j),Math.abs(O),Math.abs(Q),Math.abs(q),Math.abs(U),Math.abs(X),Math.abs(ee),Math.abs(H))),be=rn(K,j,O,Q,q,U,X,ee,H,k,E,N),se=Or(k-be.x,E-be.y,N-be.z,k,E,N,K,j,O,Q,q,U,X,ee,H);if(se.valid||(se.gap=0),!se.valid||se.gap<2*ce){let[pe,xe,te]=Hr(Q-K,q-j,U-O,X-K,ee-j,H-O),de=[[pe,xe,te],[xe*(U-O)-te*(q-j),te*(Q-K)-pe*(U-O),pe*(q-j)-xe*(Q-K)],[xe*(H-O)-te*(ee-j),te*(X-K)-pe*(H-O),pe*(ee-j)-xe*(X-K)],[xe*(H-U)-te*(ee-q),te*(X-Q)-pe*(H-U),pe*(ee-q)-xe*(X-Q)]];for(let[Fe,De,Me]of de){let Ge=Or(Fe,De,Me,k,E,N,K,j,O,Q,q,U,X,ee,H);Ge.valid&&Ge.gap>se.gap&&(se=Ge)}}if(!se.valid||se.gap<=0)continue;let Ce=Math.max(-(se.nx*B+se.ny*h+se.nz*S),0),ye=Math.max(0,se.nx*C+se.ny*z+se.nz*I,se.nx*D+se.ny*A+se.nz*R,se.nx*P+se.ny*F+se.nz*T),We=.5;if(se.gap>=2*ce){let pe=Ce+ye;pe>0&&(We=ye/pe);let xe=Math.max(.05,ce/se.gap);We=Math.max(xe,Math.min(1-xe,We))}let Ie=se.sx+We*se.gap*se.nx,Ae=se.sy+We*se.gap*se.ny,Be=se.sz+We*se.gap*se.nz;qt(p,m,k,E,N,B,h,S,se.nx,se.ny,se.nz,Ie,Ae,Be,i,ce),qt(p,x,K,j,O,C,z,I,-se.nx,-se.ny,-se.nz,Ie,Ae,Be,i,ce),qt(p,w,Q,q,U,D,A,R,-se.nx,-se.ny,-se.nz,Ie,Ae,Be,i,ce),qt(p,_,X,ee,H,P,F,T,-se.nx,-se.ny,-se.nz,Ie,Ae,Be,i,ce)}for(let y=0;y<a.eeCount;y++){let m=a.eePairs[y*2],b=a.eePairs[y*2+1],x=s[m*2],w=s[m*2+1],_=s[b*2],B=s[b*2+1],h=c[x*3],S=c[x*3+1],C=c[x*3+2],z=c[w*3],I=c[w*3+1],D=c[w*3+2],A=c[_*3],R=c[_*3+1],P=c[_*3+2],F=c[B*3],T=c[B*3+1],L=c[B*3+2],V=h*h+S*S+C*C,W=z*z+I*I+D*D,M=A*A+R*R+P*P,k=F*F+T*T+L*L;if(V===0&&W===0&&M===0&&k===0)continue;let E=e[x*3],N=e[x*3+1],K=e[x*3+2],j=e[w*3],O=e[w*3+1],Q=e[w*3+2],q=e[_*3],U=e[_*3+1],X=e[_*3+2],ee=e[B*3],H=e[B*3+1],re=e[B*3+2],ae=Math.min(E,j),ne=Math.min(N,O),ue=Math.min(K,Q),Z=Math.max(E,j),Y=Math.max(N,O),J=Math.max(K,Q),G=Math.max(1,Math.abs(ae),Math.abs(ne),Math.abs(ue),Math.abs(Z),Math.abs(Y),Math.abs(J)),$=Math.max(Z-ae,Y-ne,J-ue),oe=(Math.sqrt(Math.max(V,W))+24*Ht(G)+.01*$)*cn+1e-5*G,fe=Math.min(q,ee),ce=Math.min(U,H),be=Math.min(X,re),se=Math.max(q,ee),Ce=Math.max(U,H),ye=Math.max(X,re),We=Math.max(1,Math.abs(fe),Math.abs(ce),Math.abs(be),Math.abs(se),Math.abs(Ce),Math.abs(ye)),Ie=Math.max(se-fe,Ce-ce,ye-be),Ae=oe+((Math.sqrt(Math.max(M,k))+24*Ht(We)+.01*Ie)*cn+1e-5*We);if(Z+Ae<fe||se+Ae<ae||Y+Ae<ce||Ce+Ae<ne||J+Ae<be||ye+Ae<ue)continue;let Be=Ht(Math.max(G,We)),pe=j-E,xe=O-N,te=Q-K,de=ee-q,Fe=H-U,De=re-X,Me=an(E,N,K,j,O,Q,q,U,X,ee,H,re,He*He),Ge=Me.sepX,Oe=Me.sepY,Ue=Me.sepZ,ge=jr(Ge,Oe,Ue,E,N,K,j,O,Q,q,U,X,ee,H,re);if(ge.valid||(ge.gap=0),!ge.valid||ge.gap<2*Be){let Ye=pe*pe+xe*xe+te*te,$e=de*de+Fe*Fe+De*De,St=Hr(de,Fe,De,pe,xe,te),nt=pn(E,N,K,q,U,X,ee,H,re),Ct=pn(j,O,Q,q,U,X,ee,H,re),At=pn(q,U,X,E,N,K,j,O,Q),Rt=pn(ee,H,re,E,N,K,j,O,Q),kt=Ye>He*He?(Ge*pe+Oe*xe+Ue*te)/Ye:0,Mt=$e>He*He?(Ge*de+Oe*Fe+Ue*De)/$e:0,zt=[St,[E-nt[0],N-nt[1],K-nt[2]],[j-Ct[0],O-Ct[1],Q-Ct[2]],[At[0]-q,At[1]-U,At[2]-X],[Rt[0]-ee,Rt[1]-H,Rt[2]-re],Ye>He*He?[Ge-kt*pe,Oe-kt*xe,Ue-kt*te]:[0,0,0],$e>He*He?[Ge-Mt*de,Oe-Mt*Fe,Ue-Mt*De]:[0,0,0]];for(let[Wt,Ot,Nt]of zt){let Ft=jr(Wt,Ot,Nt,E,N,K,j,O,Q,q,U,X,ee,H,re);Ft.valid&&Ft.gap>ge.gap&&(ge=Ft)}}if(!ge.valid||ge.gap<=0)continue;let Re=Math.max(0,-(ge.nx*h+ge.ny*S+ge.nz*C),-(ge.nx*z+ge.ny*I+ge.nz*D)),Qe=Math.max(0,ge.nx*A+ge.ny*R+ge.nz*P,ge.nx*F+ge.ny*T+ge.nz*L),je=.5;if(ge.gap>=2*Be){let Ye=Re+Qe;Ye>0&&(je=Qe/Ye);let $e=Math.max(.05,Be/ge.gap);je=Math.max($e,Math.min(1-$e,je))}let Je=ge.sx+je*ge.gap*ge.nx,st=ge.sy+je*ge.gap*ge.ny,ot=ge.sz+je*ge.gap*ge.nz;qt(p,x,E,N,K,h,S,C,ge.nx,ge.ny,ge.nz,Je,st,ot,i,Be),qt(p,w,j,O,Q,z,I,D,ge.nx,ge.ny,ge.nz,Je,st,ot,i,Be),qt(p,_,q,U,X,A,R,P,-ge.nx,-ge.ny,-ge.nz,Je,st,ot,i,Be),qt(p,B,ee,H,re,F,T,L,-ge.nx,-ge.ny,-ge.nz,Je,st,ot,i,Be)}}let f=o*(1-1e-6),g=!1,v=a?.refPos??null;for(let y=0;y<d;y++){let m=y*3,b=e[m],x=e[m+1],w=e[m+2],_=p[y],B=c[m]*_,h=c[m+1]*_,S=c[m+2]*_,C=1;if(v&&!n[y]&&o>0){let A=b-v[m],R=x-v[m+1],P=w-v[m+2],F=B*B+h*h+S*S,T=A+B,L=R+h,V=P+S;if(Math.hypot(T,L,V)>o&&F>0){let W=2*(A*B+R*h+P*S),M=A*A+R*R+P*P-o*o,k=Math.sqrt(Math.max(W*W-4*F*M,0)),E=W>=0?-2*M/Math.max(W+k,1e-30):(-W+k)/Math.max(2*F,1e-30);C=Math.max(0,Math.min(1,E))}}let z=b+B*C,I=x+h*C,D=w+S*C;e[m]=z,e[m+1]=I,e[m+2]=D,v&&o>0&&(C<1||Math.hypot(z-v[m],I-v[m+1],D-v[m+2])>=f)&&(g=!0)}return g}function fn(e){return[-e[0],-e[1],-e[2],e[3]]}function ct(e,t,n,r){let s=e[0],a=e[1],i=e[2],o=e[3],u=2*(a*r-i*n),l=2*(i*t-s*r),d=2*(s*n-a*t);return[t+o*u+(a*d-i*l),n+o*l+(i*u-s*d),r+o*d+(s*l-a*u)]}function nn(e,t,n,r){if(e.type==="plane"){let A=e.p0[0],R=e.p0[1],P=e.p0[2],F=t*A+n*R+r*P-e.p1[0],T=e.p1[0]-e.prevP1[0];return{gap:F,nx:A,ny:R,nz:P,dispX:A*T,dispY:R*T,dispZ:P*T}}if(e.type==="sphere"){let A=t-e.p0[0],R=n-e.p0[1],P=r-e.p0[2],F=Math.hypot(A,R,P),T=F>1e-7?A/F:0,L=F>1e-7?R/F:1,V=F>1e-7?P/F:0,W=F-e.radius,[M,k,E]=ct(fn(e.quat),T*e.radius,L*e.radius,V*e.radius),[N,K,j]=ct(e.prevQuat,M,k,E);return{gap:W,nx:T,ny:L,nz:V,dispX:e.p0[0]+T*e.radius-(e.prevP0[0]+N),dispY:e.p0[1]+L*e.radius-(e.prevP0[1]+K),dispZ:e.p0[2]+V*e.radius-(e.prevP0[2]+j)}}if(e.type==="capsule"){let A=e.p1[0]-e.p0[0],R=e.p1[1]-e.p0[1],P=e.p1[2]-e.p0[2],F=A*A+R*R+P*P,T=0;F>1e-12&&(T=Math.max(0,Math.min(1,((t-e.p0[0])*A+(n-e.p0[1])*R+(r-e.p0[2])*P)/F)));let L=e.p0[0]+T*A,V=e.p0[1]+T*R,W=e.p0[2]+T*P,M=e.prevP0[0]+T*(e.prevP1[0]-e.prevP0[0]),k=e.prevP0[1]+T*(e.prevP1[1]-e.prevP0[1]),E=e.prevP0[2]+T*(e.prevP1[2]-e.prevP0[2]),N=t-L,K=n-V,j=r-W,O=Math.hypot(N,K,j),Q=O>1e-7?N/O:0,q=O>1e-7?K/O:1,U=O>1e-7?j/O:0,X=e.radius,[ee,H,re]=ct(fn(e.quat),Q*X,q*X,U*X),[ae,ne,ue]=ct(e.prevQuat,ee,H,re);return{gap:O-X,nx:Q,ny:q,nz:U,dispX:L+Q*X-(M+ae),dispY:V+q*X-(k+ne),dispZ:W+U*X-(E+ue)}}if(e.type==="cylinder"){let[A,R,P]=ct(fn(e.quat),t-e.p0[0],n-e.p0[1],r-e.p0[2]),F=e.radius,T=e.p1[0],L=Math.hypot(A,P),V=L-F,W=Math.abs(R)-T,M=L>1e-7?A/L:1,k=L>1e-7?P/L:0,E=R<0?-1:1,N,K=0,j=0,O=0,Q=0,q=0,U=0;if(V>0||W>0){let J=Math.max(V,0),G=Math.max(W,0);N=Math.hypot(J,G);let $=N>1e-7?1/N:0;K=M*J*$,j=E*G*$,O=k*J*$;let oe=Math.min(L,F);Q=M*oe,q=Math.max(-T,Math.min(T,R)),U=k*oe}else V>=W?(N=V,K=M,j=0,O=k,Q=M*F,q=R,U=k*F):(N=W,K=0,j=E,O=0,Q=A,q=E*T,U=P);let[X,ee,H]=ct(e.quat,K,j,O),[re,ae,ne]=ct(e.quat,Q,q,U),[ue,Z,Y]=ct(e.prevQuat,Q,q,U);return{gap:N,nx:X,ny:ee,nz:H,dispX:e.p0[0]+re-(e.prevP0[0]+ue),dispY:e.p0[1]+ae-(e.prevP0[1]+Z),dispZ:e.p0[2]+ne-(e.prevP0[2]+Y)}}let[s,a,i]=ct(fn(e.quat),t-e.p0[0],n-e.p0[1],r-e.p0[2]),o=e.p1[0],u=e.p1[1],l=e.p1[2],d=Math.abs(s)-o,c=Math.abs(a)-u,p=Math.abs(i)-l,f,g=0,v=0,y=0,m=Math.max(-o,Math.min(o,s)),b=Math.max(-u,Math.min(u,a)),x=Math.max(-l,Math.min(l,i));if(d>0||c>0||p>0){let A=Math.max(d,0),R=Math.max(c,0),P=Math.max(p,0);f=Math.hypot(A,R,P);let F=f>1e-7?1/f:0;g=(s<0?-A:A)*F,v=(a<0?-R:R)*F,y=(i<0?-P:P)*F}else d>=c&&d>=p?(f=d,g=s<0?-1:1,m=s<0?-o:o):c>=p?(f=c,v=a<0?-1:1,b=a<0?-u:u):(f=p,y=i<0?-1:1,x=i<0?-l:l);let[w,_,B]=ct(e.quat,g,v,y),[h,S,C]=ct(e.quat,m,b,x),[z,I,D]=ct(e.prevQuat,m,b,x);return{gap:f,nx:w,ny:_,nz:B,dispX:e.p0[0]+h-(e.prevP0[0]+z),dispY:e.p0[1]+S-(e.prevP0[1]+I),dispZ:e.p0[2]+C-(e.prevP0[2]+D)}}function sa(e,t,n,r){let s=r!=null&&r.scene.numBodies>0;if(!e||e.numVertices===0){if(s){let W=n.dt,[M,k,E]=n.gravity,N=r.scene,K=r.planes??(e?e.colliders:[]);ea(N,[M,k,E],W,n.initialization),N.activeContacts=N.rigidContactEnabled?Nr(N,K,N.contactDetectionMargin):[];for(let j=0;j<r.iterations;j++)ta(N,K,W,n.frictionEps),na(N,r.weights,j===0);ra(N,[M,k,E],W)}return{gradRms:new Float32Array,logScale:new Float32Array}}let a=e.numVertices,i=n.dt,o=1/(i*i),[u,l,d]=n.gravity,c=Math.hypot(u,l,d),p=c>0?u/c:0,f=c>0?l/c:-1,g=c>0?d/c:0,v=n.frictionEps*i;s&&(ea(r.scene,[u,l,d],i,n.initialization),r.scene.activeContacts=r.scene.rigidContactEnabled?Nr(r.scene,e.colliders,r.scene.contactDetectionMargin):[]);let y=!!n.dat,m=n.datGamma??.85,b=n.queryRadius??.01,x=n.clothContactRadius??.002,w=n.clothContactStiffness??1e3,_=n.edgeEps??1e-5,B=(n.refreshMode??"dat-exact")==="dat-exact",h=!!n.selfContact&&e.surfFaces!==void 0&&e.surfEdges!==void 0&&e.surfVertMask!==void 0&&e.vertBodyIds!==void 0&&e.vertAllowSelf!==void 0&&e.vtExcluded!==void 0&&e.eeExcluded!==void 0&&(e.surfFaces.length>0||e.surfEdges.length>0),S=h&&B?.5*m*b:0,C=n.tetInversionGuard&&e.tets.length>0?{tets:e.tets,tetDmInv:e.tetDmInv,minJacobian:n.tetMinJacobian??.05}:null,z=W=>{h&&(e.contactSnapshot=Bs(W,a,e.surfVertMask,e.vertBodyIds,e.vertAllowSelf,e.surfFaces,e.surfEdges,e.vtExcluded,e.eeExcluded,b,_))},I=(W,M,k,E,N,K,j)=>{if(e.colliders.length===0)return 1;let O=1;for(let Q=0;Q<e.colliders.length;Q++){let q=e.colliders[Q];if(!q.enabled)continue;let U=nn(q,M,k,E),X=U.gap-1e-5,ee=U.nx*N+U.ny*K+U.nz*j;if(X>0&&X+ee<0){let H=Math.max(0,Math.min(1,X/-ee*m));H<O&&(O=H)}}return O},D=new Float32Array(a*3),A=new Float32Array(a*3);for(let W=0;W<a;W++){let M=W*3;if(e.pinned[W]){D[M]=e.pinTargets[M],D[M+1]=e.pinTargets[M+1],D[M+2]=e.pinTargets[M+2],A[M]=e.pinTargets[M],A[M+1]=e.pinTargets[M+1],A[M+2]=e.pinTargets[M+2];continue}let k=i*(e.dampingRates[W]>0?Math.exp(-e.dampingRates[W]*i):1),E=e.velocities[M],N=e.velocities[M+1],K=e.velocities[M+2],j=e.positions[M]+k*E,O=e.positions[M+1]+k*N,Q=e.positions[M+2]+k*K;if(D[M]=j,D[M+1]=O,D[M+2]=Q,n.initialization==="inertial"||c===0)A[M]=j,A[M+1]=O,A[M+2]=Q;else if(n.initialization==="gravity")A[M]=j+u*i*i,A[M+1]=O+l*i*i,A[M+2]=Q+d*i*i;else{let q=E-e.prevVelocities[M],U=N-e.prevVelocities[M+1],X=K-e.prevVelocities[M+2],ee=(q*p+U*f+X*g)/i,H=Math.max(0,Math.min(1,ee/c));A[M]=j+H*u*i*i,A[M+1]=O+H*l*i*i,A[M+2]=Q+H*d*i*i}}let R=new Float32Array(y?e.positions:A);if(!h||e.contactSnapshot&&y&&B||z(R),y){let W=h&&B?3:1;for(let M=0;M<W;M++){let k=Kr(R,A,e.pinned,e.surfFaces??new Uint32Array,e.surfEdges??new Uint32Array,h?e.contactSnapshot??null:null,m,S,I,C);if(h&&B&&k)z(R);else break}}let P=new Float32Array(a*3),F=new Float32Array(e.numGroups),T=s?r.iterations:0,L=Math.max(n.iterations,T);for(let W=0;W<L;W++){let M=W<n.iterations,k=s&&W<T;if(M){P.fill(0);for(let q=0;q<a;q++){let U=q*3,X=e.masses[q],ee=X*o,H=ee*(R[U]-D[U])-X*u-e.externalForces[U],re=ee*(R[U+1]-D[U+1])-X*l-e.externalForces[U+1],ae=ee*(R[U+2]-D[U+2])-X*d-e.externalForces[U+2];if(n.bodyContactStiffness>0){let ne=e.contactRadii[q]>0?e.contactRadii[q]:n.bodyContactRadius;for(let ue=0;ue<e.colliders.length;ue++){let Z=e.colliders[ue];if(!Z.enabled)continue;let Y=nn(Z,R[U],R[U+1],R[U+2]),{load:J}=tn(Y.gap,ne,n.bodyContactStiffness);if(J>0){H-=J*Y.nx,re-=J*Y.ny,ae-=J*Y.nz;let G=Math.min(e.frictionCoefs[q],Z.friction);if(G>0){let $=Qn(R[U]-e.positions[U]-Y.dispX,R[U+1]-e.positions[U+1]-Y.dispY,R[U+2]-e.positions[U+2]-Y.dispZ,Y.nx,Y.ny,Y.nz,G*J,v);H+=$.gx,re+=$.gy,ae+=$.gz}}}}P[U]=H,P[U+1]=re,P[U+2]=ae}let E=1/i,N=e.faces.length/3;for(let q=0;q<N;q++)ts(R,e.faces[q*3],e.faces[q*3+1],e.faces[q*3+2],e.dmInv[q*4],e.dmInv[q*4+1],e.dmInv[q*4+2],e.dmInv[q*4+3],e.faceArea[q],e.faceMu[q],e.faceBulk[q],e.faceSlope[q],P,e.positions,e.faceStrainDamping[q],E);let K=e.hinges.length/4;for(let q=0;q<K;q++)ns(R,e.hinges[q*4],e.hinges[q*4+1],e.hinges[q*4+2],e.hinges[q*4+3],e.hingeWeight[q],e.hingeRestAngle[q],P);let j=n.tetInversionGuard?Math.max((n.tetMinJacobian??.05)*2.5,.15):0,O=e.tets.length/4;for(let q=0;q<O;q++)rs(R,e.tets[q*4],e.tets[q*4+1],e.tets[q*4+2],e.tets[q*4+3],e.tetDmInv,q*9,e.tetEffVolume[q],e.tetMu[q],e.tetLam[q],P,e.positions,e.tetStrainDamping[q],E,j);let Q=1/i;for(let q=0;q<e.springs.length;q++){let U=e.springs[q];as(R,e.positions,U.verts,U.weights,U.tx,U.ty,U.tz,U.k,U.maxForce,U.damping,Q,P)}for(let q=0;q<e.stitches.length;q++){let U=e.stitches[q];is(R,U.i,U.j,U.k,U.r,U.stiffness,P)}h&&e.contactSnapshot&&w>0&&Ps(R,e.positions,e.clothFrictionCoefs??e.frictionCoefs,e.surfFaces,e.surfEdges,e.contactSnapshot,x,w,v,_,P)}if(k&&ta(r.scene,e.colliders,i,n.frictionEps),s&&(Ks(r.scene,a,R,e.positions,e.frictionCoefs,e.contactRadii,n.bodyContactRadius,n.bodyContactStiffness,n.frictionEps,i,P),Qs(r.scene,R,e.positions,i,P)),M){let E=ds(t.fp32,P,e.history,e.pinned,e.graph,e.groupIds,e.numGroups);F=E.groupGradRms;let N=new Float32Array(a*3),K=new Float32Array(R);for(let j=0;j<a;j++){let O=j*3;e.pinned[j]?(N[O]=e.pinTargets[O],N[O+1]=e.pinTargets[O+1],N[O+2]=e.pinTargets[O+2]):(N[O]=R[O]+E.update[O],N[O+1]=R[O+1]+E.update[O+1],N[O+2]=R[O+2]+E.update[O+2])}if(y){let j=Kr(R,N,e.pinned,e.surfFaces??new Uint32Array,e.surfEdges??new Uint32Array,h?e.contactSnapshot??null:null,m,S,I,C);h&&B&&j&&z(R)}else R.set(N);for(let j=0;j<a;j++){let O=j*3;e.history.lastGradient[O]=E.rawGradient[O],e.history.lastGradient[O+1]=E.rawGradient[O+1],e.history.lastGradient[O+2]=E.rawGradient[O+2],e.history.lastUpdate[O]=R[O]-K[O],e.history.lastUpdate[O+1]=R[O+1]-K[O+1],e.history.lastUpdate[O+2]=R[O+2]-K[O+2]}e.history.logScale.set(E.nextLogScale)}k&&na(r.scene,r.weights,W===0)}let V=1/i;for(let W=0;W<a*3;W++)e.prevVelocities[W]=e.velocities[W],e.velocities[W]=(R[W]-e.positions[W])*V,e.positions[W]=R[W];return s&&ra(r.scene,[u,l,d],i),{gradRms:F,logScale:e.history.logScale.slice()}}var Qr=117549435e-46,$r=10,As=1e-7,Rs=1e-4,Xr=2*Math.PI;function Zt(e){return $r*Math.tanh(e/$r)}function jn(e){return e/(1+Math.exp(-e))}function ks(e){let t=e<0?-1:1,n=Math.abs(e),r=1/(1+.3275911*n);return t*(1-((((1.061405429*r-1.453152027)*r+1.421413741)*r-.284496736)*r+.254829592)*r*Math.exp(-n*n))}function Ms(e){return .5*e*(1+ks(e*Math.SQRT1_2))}function ut(e,t){return[e[3]*t[0]+e[0]*t[3]+e[1]*t[2]-e[2]*t[1],e[3]*t[1]-e[0]*t[2]+e[1]*t[3]+e[2]*t[0],e[3]*t[2]+e[0]*t[1]-e[1]*t[0]+e[2]*t[3],e[3]*t[3]-e[0]*t[0]-e[1]*t[1]-e[2]*t[2]]}function en(e){return[-e[0],-e[1],-e[2],e[3]]}function $n(e){let t=Math.hypot(e[0],e[1],e[2],e[3]);if(t<=1e-12)return[0,0,0,1];let n=1/t;return[e[0]*n,e[1]*n,e[2]*n,e[3]*n]}function Se(e,t){let n=e[0],r=e[1],s=e[2],a=e[3],i=2*(r*t[2]-s*t[1]),o=2*(s*t[0]-n*t[2]),u=2*(n*t[1]-r*t[0]);return[t[0]+a*i+(r*u-s*o),t[1]+a*o+(s*i-n*u),t[2]+a*u+(n*o-r*i)]}function ht(e,t){let n=e[0],r=e[1],s=e[2],a=e[3],i=2*(r*t[2]-s*t[1]),o=2*(s*t[0]-n*t[2]),u=2*(n*t[1]-r*t[0]);return[t[0]-a*i+(r*u-s*o),t[1]-a*o+(s*i-n*u),t[2]-a*u+(n*o-r*i)]}function zs(e,t){let n=e[0]*t[0]+e[1]*t[1]+e[2]*t[2]+e[3]*t[3],r=n<0?-t[0]:t[0],s=n<0?-t[1]:t[1],a=n<0?-t[2]:t[2],i=n<0?-t[3]:t[3],o=-e[0],u=-e[1],l=-e[2],d=e[3],c=r-e[0],p=s-e[1],f=a-e[2],g=i-e[3];return[d*c+o*g+u*f-l*p,d*p-o*f+u*g+l*c,d*f+o*p-u*c+l*g,e[0]*r+e[1]*s+e[2]*a+e[3]*i]}function Ws(e,t){let n=.5*t,r=Math.sin(n),s=Math.cos(n);return[e[0]*r,e[1]*r,e[2]*r,s]}function Fs(e){let t=e[3]<0?[-e[0],-e[1],-e[2],-e[3]]:[e[0],e[1],e[2],e[3]],n=Math.hypot(t[0],t[1],t[2]);if(n>1e-12){let r=2*Math.atan2(n,t[3]),s=1/n;return{axis:[t[0]*s,t[1]*s,t[2]*s],angle:r}}return{axis:[1,0,0],angle:0}}function Yn(e){let{axis:t,angle:n}=Fs(e);return[t[0]*n,t[1]*n,t[2]*n]}function Xn(e,t,n){let r=Yn(ut(e,en(t))),s=1/n;return[r[0]*s,r[1]*s,r[2]*s]}function gn(e){let t=e[0],n=e[1],r=e[2],s=e[3],a=t*t,i=n*n,o=r*r,u=t*n,l=t*r,d=n*r,c=s*t,p=s*n,f=s*r;return[1-2*(i+o),2*(u-f),2*(l+p),2*(u+f),1-2*(a+o),2*(d-c),2*(l-p),2*(d+c),1-2*(a+i)]}function _t(e,t){return[e[0]*t[0]+e[1]*t[1]+e[2]*t[2],e[3]*t[0]+e[4]*t[1]+e[5]*t[2],e[6]*t[0]+e[7]*t[1]+e[8]*t[2]]}function Ds(e,t){return[e[0]*t[0]+e[3]*t[1]+e[6]*t[2],e[1]*t[0]+e[4]*t[1]+e[7]*t[2],e[2]*t[0]+e[5]*t[1]+e[8]*t[2]]}function Kt(e,t){return[e[0]*t[0]+e[1]*t[3]+e[2]*t[6],e[0]*t[1]+e[1]*t[4]+e[2]*t[7],e[0]*t[2]+e[1]*t[5]+e[2]*t[8],e[3]*t[0]+e[4]*t[3]+e[5]*t[6],e[3]*t[1]+e[4]*t[4]+e[5]*t[7],e[3]*t[2]+e[4]*t[5]+e[5]*t[8],e[6]*t[0]+e[7]*t[3]+e[8]*t[6],e[6]*t[1]+e[7]*t[4]+e[8]*t[7],e[6]*t[2]+e[7]*t[5]+e[8]*t[8]]}function Zn(e){return[e[0],e[3],e[6],e[1],e[4],e[7],e[2],e[5],e[8]]}function oa(e){let t=e[4]*e[8]-e[5]*e[7],n=-(e[3]*e[8]-e[5]*e[6]),r=e[3]*e[7]-e[4]*e[6],s=e[0]*t+e[1]*n+e[2]*r;if(Math.abs(s)<1e-18)return[0,0,0,0,0,0,0,0,0];let a=1/s;return[t*a,-(e[1]*e[8]-e[2]*e[7])*a,(e[1]*e[5]-e[2]*e[4])*a,n*a,(e[0]*e[8]-e[2]*e[6])*a,-(e[0]*e[5]-e[2]*e[3])*a,r*a,-(e[0]*e[7]-e[1]*e[6])*a,(e[0]*e[4]-e[1]*e[3])*a]}function It(e,t){return[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]]}function gt(e,t){return e[0]*t[0]+e[1]*t[1]+e[2]*t[2]}function rt(e,t){return[e[0]-t[0],e[1]-t[1],e[2]-t[2]]}function Bt(e,t){return[e[0]+t[0],e[1]+t[1],e[2]+t[2]]}function pt(e,t){return[e[0]*t,e[1]*t,e[2]*t]}function Ke(e,t,n){let r=Se(t,n);return[e[0]+r[0],e[1]+r[1],e[2]+r[2]]}function bt(e,t,n,r){return{pos:Ke(e,t,n),rot:ut(t,r)}}function la(e,t,n){let r=new Float32Array(e*4);for(let l=0;l<e;l++)r[l*4+3]=1;let s=n.historyWindow,a=Math.log(n.initialScale),i=Math.log(n.initialRotationalScale>0?n.initialRotationalScale:n.initialScale),o=new Float32Array(t*2),u=new Float32Array(t*2);for(let l=0;l<t;l++)o[l*2]=a,o[l*2+1]=i,u[l*2]=a,u[l*2+1]=i;return{rotation:r,lastGradient:new Float32Array(e*6),lastUpdate:new Float32Array(e*6),older:new Float32Array(e*12*Math.max(s-1,0)),logScale:u,initialLogScale:o,historyWindow:s}}function qs(e,t,n){let r=12*Math.max(n.historyWindow-1,0);for(let s=0;s<e;s++){let a=[t[s*4],t[s*4+1],t[s*4+2],t[s*4+3]],i=zs(a,[n.rotation[s*4],n.rotation[s*4+1],n.rotation[s*4+2],n.rotation[s*4+3]]);for(let o=0;o<6;o+=3){let u=s*6+o,l=Se(i,[n.lastGradient[u],n.lastGradient[u+1],n.lastGradient[u+2]]);n.lastGradient[u]=l[0],n.lastGradient[u+1]=l[1],n.lastGradient[u+2]=l[2];let d=Se(i,[n.lastUpdate[u],n.lastUpdate[u+1],n.lastUpdate[u+2]]);n.lastUpdate[u]=d[0],n.lastUpdate[u+1]=d[1],n.lastUpdate[u+2]=d[2]}for(let o=0;o<r;o+=3){let u=s*r+o,l=Se(i,[n.older[u],n.older[u+1],n.older[u+2]]);n.older[u]=l[0],n.older[u+1]=l[1],n.older[u+2]=l[2]}n.rotation[s*4]=a[0],n.rotation[s*4+1]=a[1],n.rotation[s*4+2]=a[2],n.rotation[s*4+3]=a[3]}}function Is(e,t,n,r,s,a,i,o,u){let l=6+12*u,d=12*Math.max(u-1,0),c=new Float32Array(t*2),p=new Float32Array(t);for(let y=0;y<e;y++){if(r[y])continue;let m=n[y];p[m]+=1;let b=Math.max(Math.abs(s[y*6]),Math.abs(s[y*6+1]),Math.abs(s[y*6+2])),x=Math.max(Math.abs(s[y*6+3]),Math.abs(s[y*6+4]),Math.abs(s[y*6+5]));b>c[m*2]&&(c[m*2]=b),x>c[m*2+1]&&(c[m*2+1]=x)}let f=new Float32Array(t*2);for(let y=0;y<e;y++){if(r[y])continue;let m=n[y];for(let b=0;b<2;b++){let x=c[m*2+b];x>0||(x=1);let w=y*6+b*3,_=s[w]/x,B=s[w+1]/x,h=s[w+2]/x;f[m*2+b]+=_*_+B*B+h*h}}let g=new Float32Array(t*2);for(let y=0;y<t;y++){let m=3*Math.max(p[y],1);for(let b=0;b<2;b++){let x=c[y*2+b]*Math.sqrt(f[y*2+b]/m);g[y*2+b]=x<Qr?Qr:x}}let v=new Float32Array(e*l);for(let y=0;y<e;y++){if(r[y])continue;let m=n[y],b=g[m*2],x=g[m*2+1],w=y*l;for(let _=0;_<6;_++){let B=_<3?b:x;v[w+_]=Zt(s[y*6+_]/B),v[w+6+_]=Zt(a[y*6+_]/B),v[w+12+_]=Zt(i[y*6+_]);for(let h=0;h<d;h+=12)v[w+18+h+_]=Zt(o[y*d+h+_]/B),v[w+24+h+_]=Zt(o[y*d+h+6+_])}}return{features:v,objectRms:g}}function wt(e,t,n,r,s,a,i,o,u,l){for(let d=0;d<o;d++){let c=a[i+d],p=s+d*n;for(let f=0;f<n;f++)c+=r[p+f]*e[t+f];u[l+d]=c}}function Hn(e,t,n,r,s,a,i,o,u){let l=0;for(let p=0;p<n;p++)l+=e[t+p];l/=n;let d=0;for(let p=0;p<n;p++){let f=e[t+p]-l;d+=f*f}let c=1/Math.sqrt(d/n+qn);for(let p=0;p<n;p++)o[u+p]=(e[t+p]-l)*c*r[s+p]+a[i+p]}function Ts(e,t,n,r,s,a){let i=t.rowPtr.length-1,o=e.width,u=e.inputSize,l=e.vectorSize,d=e.scaleSize,c=e.fp32,p=e.offsets,f=new Float32Array(i*o),g=new Float32Array(i*o),v=new Float32Array(o),y=new Float32Array(4*o);for(let D=0;D<i;D++){wt(s,D*u,u,c,p.inputEnc0W,c,p.inputEnc0B,o,v,0);for(let A=0;A<o;A++)v[A]=jn(v[A]);wt(v,0,o,c,p.inputEnc2W,c,p.inputEnc2B,o,f,D*o),Hn(f,D*o,o,c,p.norm1W,c,p.norm1B,g,D*o)}let m=new Float32Array(i*l),b=new Float32Array(n*o),x=new Float32Array(n),w=new Float32Array(o),_=new Float32Array(o),B=new Float32Array(o),h=new Float32Array(o),S=new Float32Array(o),C=new Float32Array(o);for(let D=0;D<i;D++){let A=t.rowPtr[D],R=t.rowPtr[D+1],P=1/Math.max(R-A,1);w.fill(0);for(let V=A;V<R;V++){let W=t.colIndices[V]*o;for(let M=0;M<o;M++)w[M]+=g[W+M]}for(let V=0;V<o;V++)w[V]*=P;wt(w,0,o,c,p.projW,c,p.projB,o,_,0);let F=D*o;for(let V=0;V<o;V++)B[V]=f[F+V]+_[V];Hn(B,0,o,c,p.norm2W,c,p.norm2B,h,0),wt(h,0,o,c,p.mlp0W,c,p.mlp0B,4*o,y,0);for(let V=0;V<4*o;V++)y[V]=Ms(y[V]);wt(y,0,4*o,c,p.mlp2W,c,p.mlp2B,o,S,0);for(let V=0;V<o;V++)B[V]+=S[V];Hn(B,0,o,c,p.outNormW,c,p.outNormB,C,0),wt(C,0,o,c,p.dir0W,c,p.dir0B,o,v,0);for(let V=0;V<o;V++)v[V]=jn(v[V]);wt(v,0,o,c,p.dir2W,c,p.dir2B,l,m,D*l);for(let V=0;V<l;V++)m[D*l+V]=Math.tanh(m[D*l+V]);let T=r[D],L=T*o;x[T]+=1;for(let V=0;V<o;V++)b[L+V]+=C[V]}let z=new Float32Array(n*d),I=new Float32Array(d);for(let D=0;D<n;D++){let A=D*o,R=1/Math.max(x[D],1);for(let P=0;P<o;P++)b[A+P]*=R;wt(b,A,o,c,p.scale0W,c,p.scale0B,o,v,0);for(let P=0;P<o;P++)v[P]=jn(v[P]);wt(v,0,o,c,p.scale2W,c,p.scale2B,d,I,0);for(let P=0;P<d;P++){let F=I[P],T;if(e.scaleResponse==="log_reciprocal"){let L=Math.log1p(Math.log1p(Math.abs(F)));T=F>=0?L:-L}else T=2*Math.tanh(F*.5)-1;z[D*d+P]=a[D*d+P]+T}}return{direction:m,newLogScale:z}}function Vs(e,t,n,r,s,a){let i=new Float32Array(e*6),o=new Float32Array(e*6);for(let u=0;u<e;u++){if(n[u])continue;let l=r[u],d=Math.exp(a[l*2]),c=Math.exp(a[l*2+1]),p=[t[u*4],t[u*4+1],t[u*4+2],t[u*4+3]],f=[s[u*6],s[u*6+1],s[u*6+2]],g=[s[u*6+3],s[u*6+4],s[u*6+5]];i[u*6]=f[0],i[u*6+1]=f[1],i[u*6+2]=f[2],i[u*6+3]=g[0],i[u*6+4]=g[1],i[u*6+5]=g[2];let v=Se(p,[d*f[0],d*f[1],d*f[2]]),y=Se(p,[c*g[0],c*g[1],c*g[2]]);o[u*6]=v[0],o[u*6+1]=v[1],o[u*6+2]=v[2],o[u*6+3]=y[0],o[u*6+4]=y[1],o[u*6+5]=y[2]}return{keptDirection:i,proposedWorld:o}}function Es(e,t,n,r,s,a,i,o){let u=new Uint8Array(t);for(let d=0;d<t;d++)Number.isFinite(i[d*2])&&Number.isFinite(i[d*2+1])||(u[d]=1);for(let d=0;d<e;d++){let c=n[d];if(!u[c]){for(let p=0;p<6;p++)if(!Number.isFinite(r[d*6+p])||!Number.isFinite(s[d*6+p])||!Number.isFinite(a[d*6+p])){u[c]=1;break}}}let l=12*Math.max(o.historyWindow-1,0);for(let d=0;d<e;d++)if(u[n[d]]){for(let c=0;c<6;c++)o.lastGradient[d*6+c]=0,o.lastUpdate[d*6+c]=0;for(let c=0;c<l;c++)o.older[d*l+c]=0}else{if(l>0){for(let c=l-1;c>=12;c--)o.older[d*l+c]=o.older[d*l+c-12];for(let c=0;c<6;c++)o.older[d*l+c]=o.lastGradient[d*6+c],o.older[d*l+6+c]=o.lastUpdate[d*6+c]}for(let c=0;c<6;c++)o.lastGradient[d*6+c]=r[d*6+c],o.lastUpdate[d*6+c]=s[d*6+c]}for(let d=0;d<t;d++)u[d]?(o.logScale[d*2]=o.initialLogScale[d*2],o.logScale[d*2+1]=o.initialLogScale[d*2+1]):(o.logScale[d*2]=i[d*2],o.logScale[d*2+1]=i[d*2+1])}function Ns(e,t){if(!(t>=1))return;let n=Math.log(t);for(let r=0;r<e.logScale.length;r++){let s=e.initialLogScale[r]-n,a=e.initialLogScale[r]+n;e.logScale[r]<s&&(e.logScale[r]=s),e.logScale[r]>a&&(e.logScale[r]=a)}}function Kn(e,t,n,r,s,a,i,o,u,l,d,c,p){let f=Ke(e,t,i),g=u===0?0:1,v=[n[0]+(s[0]*u+d[0]*g)*p,n[1]+(s[1]*u+d[1]*g)*p,n[2]+(s[2]*u+d[2]*g)*p],y=[f[0]+v[0]*p,f[1]+v[1]*p,f[2]+v[2]*p],m=ht(t,r),b=It(m,_t(o,m)),x=ht(t,a),w=_t(l,[x[0]-b[0],x[1]-b[1],x[2]-b[2]]),_=Se(t,[m[0]+w[0]*p,m[1]+w[1]*p,m[2]+w[2]*p]),B=c>0?Math.exp(-c*p):1,h=[_[0]*B,_[1]*B,_[2]*B],S=ut([h[0],h[1],h[2],0],t),C=.5*p,z=$n([t[0]+S[0]*C,t[1]+S[1]*C,t[2]+S[2]*C,t[3]+S[3]*C]),I=Se(z,i);return{pos:[y[0]-I[0],y[1]-I[1],y[2]-I[2]],rot:z,linVel:v,angVel:h}}function Gs(e,t,n,r,s){let a=Ke(e,t,n),i=Math.hypot(s[0],s[1],s[2]),o;if(i>As){let c=1/i;o=Ws([s[0]*c,s[1]*c,s[2]*c],i)}else o=$n([.5*s[0],.5*s[1],.5*s[2],1]);let u=$n(ut(o,t)),l=[a[0]+r[0],a[1]+r[1],a[2]+r[2]],d=Se(u,n);return{pos:[l[0]-d[0],l[1]-d[1],l[2]-d[2]],rot:u}}function Ls(e,t,n,r,s,a,i,o,u){if(a===0)return{force:[0,0,0],torque:[0,0,0]};let l=1/(u*u),d=Ke(e,t,o),c=Ke(n,r,o),p=[(c[0]-d[0])*s*l,(c[1]-d[1])*s*l,(c[2]-d[2])*s*l],f=Yn(ut(en(t),r));return{force:p,torque:Se(t,_t(i,[f[0]*l,f[1]*l,f[2]*l]))}}function Os(e){return[0,-e[2],e[1],e[2],0,-e[0],-e[1],e[0],0]}function Us(e){let t=Math.hypot(e[0],e[1],e[2]),n=Os(e),r=Kt(n,n),s=t<Rs?1/12:1/(t*t)-Math.cos(.5*t)/(2*t*Math.sin(.5*t));return[1+.5*n[0]+s*r[0],.5*n[1]+s*r[1],.5*n[2]+s*r[2],.5*n[3]+s*r[3],1+.5*n[4]+s*r[4],.5*n[5]+s*r[5],.5*n[6]+s*r[6],.5*n[7]+s*r[7],1+.5*n[8]+s*r[8]]}function ua(e,t,n,r){let s=ut(ut(en(e),t),en(ut(en(n),r)));s[3]<0&&(s=[-s[0],-s[1],-s[2],-s[3]]);let a=Yn(s),i=Us(a);return{kappa:a,jWorld:Kt(gn(e),Kt(gn(s),Zn(i)))}}function da(e,t){return e+Xr*Math.round((t-e)/Xr)}function Jr(e,t,n){let r=e;return n>=0&&(r=Math.min(r,n)),e-Math.max(r,t)}function Yr(e){return[1-e[0]*e[0],-e[0]*e[1],-e[0]*e[2],-e[1]*e[0],1-e[1]*e[1],-e[1]*e[2],-e[2]*e[0],-e[2]*e[1],1-e[2]*e[2]]}function Zr(e,t,n,r,s,a,i,o,u,l){let d=0;if((s>0||a>0)&&(d+=s*(e-n)+a*(t-r)),u>0){if(i>-1e20&&e<i){let c=u*(e-i)+l*t;c<0&&(d+=c)}else if(o<1e20&&e>o){let c=u*(e-o)+l*t;c>0&&(d+=c)}}return d}function js(e,t,n,r,s,a,i,o,u,l,d){if(!e.enabled)return;let c=e.parent,p=e.child,f=c>=0?[t[c*3],t[c*3+1],t[c*3+2]]:[0,0,0],g=c>=0?[n[c*4],n[c*4+1],n[c*4+2],n[c*4+3]]:[0,0,0,1],v=c>=0?[r[c*3],r[c*3+1],r[c*3+2]]:[0,0,0],y=c>=0?[s[c*4],s[c*4+1],s[c*4+2],s[c*4+3]]:[0,0,0,1],m=c>=0?[o[c*3],o[c*3+1],o[c*3+2]]:[0,0,0],b=[t[p*3],t[p*3+1],t[p*3+2]],x=[n[p*4],n[p*4+1],n[p*4+2],n[p*4+3]],w=[r[p*3],r[p*3+1],r[p*3+2]],_=[s[p*4],s[p*4+1],s[p*4+2],s[p*4+3]],B=[o[p*3],o[p*3+1],o[p*3+2]],h=bt(f,g,e.parentAnchor,e.parentRot),S=bt(b,x,e.childAnchor,e.childRot),C=bt(v,y,e.parentAnchor,e.parentRot),z=bt(w,_,e.childAnchor,e.childRot),I=c>=0?Ke(f,g,m):[0,0,0],D=Ke(b,x,B),A=rt(h.pos,I),R=rt(S.pos,D),P=(E,N,K)=>{c>=0&&(l[c*3]+=E[0],l[c*3+1]+=E[1],l[c*3+2]+=E[2],d[c*3]+=N[0],d[c*3+1]+=N[1],d[c*3+2]+=N[2]),l[p*3]-=E[0],l[p*3+1]-=E[1],l[p*3+2]-=E[2],d[p*3]+=K[0],d[p*3+1]+=K[1],d[p*3+2]+=K[2]};if(e.type===4){let E=rt(S.pos,h.pos),N=Math.sqrt(gt(E,E)+1e-24),K=Jr(N,e.limitLower,e.limitUpper);if(K===0)return;let j=e.linearKe*K;if(e.linearKd>0){let Q=rt(z.pos,C.pos),q=Math.sqrt(gt(Q,Q)+1e-24);j+=e.linearKd/u*(K-Jr(q,e.limitLower,e.limitUpper))}let O=pt(E,j/N);P(O,c>=0?It(A,O):[0,0,0],It(R,[-O[0],-O[1],-O[2]]));return}let F=1/u,T=rt(S.pos,h.pos),L=pt(rt(T,rt(z.pos,C.pos)),F),V=e.type===3?Yr(Se(h.rot,e.axis)):[1,0,0,0,1,0,0,0,1],W=[0,0,0];if((e.linearKe>0||e.linearKd>0)&&(W=pt(_t(V,T),e.linearKe),e.linearKd>0)){let E=_t(V,L);W=Bt(W,pt(E,e.linearKd))}if(e.type===3){let E=Se(h.rot,e.axis),N=Zr(gt(T,E),gt(L,E),e.targetQ,e.targetQd,e.driveKe,e.driveKd,e.limitLower,e.limitUpper,e.limitKe,e.limitKd);N!==0&&(W=Bt(W,pt(E,N)))}let M=c>=0?It(A,W):[0,0,0],k=It(R,[-W[0],-W[1],-W[2]]);if(e.type!==1){let E=c>=0?[a[c*3],a[c*3+1],a[c*3+2]]:[0,0,0],N=c>=0?[i[c*4],i[c*4+1],i[c*4+2],i[c*4+3]]:[0,0,0,1],K=[a[p*3],a[p*3+1],a[p*3+2]],j=[i[p*4],i[p*4+1],i[p*4+2],i[p*4+3]],O=bt(E,N,e.parentAnchor,e.parentRot).rot,Q=bt(K,j,e.childAnchor,e.childRot).rot,{kappa:q,jWorld:U}=ua(h.rot,S.rot,O,Q),X=e.type===2?Yr(e.axis):[1,0,0,0,1,0,0,0,1],ee=[0,0,0],H=null,re=()=>{if(H)return H;let ae=Xn(h.rot,C.rot,u),ne=Xn(S.rot,z.rot,u);return H=Ds(U,rt(ne,ae)),H};if(e.angularKe>0||e.angularKd>0){let ae=pt(_t(X,q),e.angularKe);e.angularKd>0&&(ae=Bt(ae,pt(_t(X,re()),e.angularKd))),ee=_t(U,ae)}if(e.type===2){let ae=e.driveKe>0||e.driveKd>0,ne=e.limitKe>0&&(e.limitLower>-1e20||e.limitUpper<1e20);if(ae||ne){let ue=Zr(da(gt(q,e.axis)+e.restAngle,e.anglePrev),gt(re(),e.axis),e.targetQ,e.targetQd,e.driveKe,e.driveKd,e.limitLower,e.limitUpper,e.limitKe,e.limitKd);if(ue!==0){let Z=_t(U,e.axis);ee=Bt(ee,pt(Z,ue))}}}M=Bt(M,ee),k=rt(k,ee)}P(W,M,k)}function er(e,t,n,r,s){let a=gt(r,n),i=[r[0]-a*n[0],r[1]-a*n[1],r[2]-a*n[2]],o=Math.hypot(i[0],i[1],i[2]);if(o<=0||e<=0||t<=0)return[0,0,0];let u=e*t;if(o<s&&s>0){let d=o/s;u*=d*(2-d)}let l=-u/o;return[i[0]*l,i[1]*l,i[2]*l]}function Hs(e,t,n,r){let s=r*n,a=1/n;for(let i=0;i<t.length;i++){let o=t[i];if(!o.enabled||o.type!=="plane")continue;let u=[o.p0[0],o.p0[1],o.p0[2]],l=o.p1[0],d=pt(u,o.p1[0]-o.prevP1[0]);for(let c=0;c<e.shapes.length;c++){let p=e.shapes[c],f=p.bodyIndex;if(e.bodyKinematic[f])continue;let g=[e.bodyPos[f*3],e.bodyPos[f*3+1],e.bodyPos[f*3+2]],v=[e.bodyRot[f*4],e.bodyRot[f*4+1],e.bodyRot[f*4+2],e.bodyRot[f*4+3]],y=[e.bodyPosPrev[f*3],e.bodyPosPrev[f*3+1],e.bodyPosPrev[f*3+2]],m=[e.bodyRotPrev[f*4],e.bodyRotPrev[f*4+1],e.bodyRotPrev[f*4+2],e.bodyRotPrev[f*4+3]],b=Ke(g,v,[e.bodyCom[f*3],e.bodyCom[f*3+1],e.bodyCom[f*3+2]]),x=bt(g,v,p.localPos,p.localRot),w=bt(y,m,p.localPos,p.localRot),_=.5*(p.friction+o.friction),B=(h,S)=>{let C=Ke(x.pos,x.rot,h),z=pt(u,-S),I=-(gt(C,u)-l-S-p.margin);if(I<=0)return;let D=p.ke*I,A=Ke(w.pos,w.rot,h),R=Bt(C,z),P=rt(rt(R,Bt(A,z)),d),F=gt(P,u)*a,T=D;p.kd>0&&F<0&&(T-=p.kd*F);let L=pt(u,T),V=er(_,D,u,P,s),W=Bt(L,V),M=Bt(It(rt(C,b),L),It(rt(R,b),V));e.bodyForces[f*3]+=W[0],e.bodyForces[f*3+1]+=W[1],e.bodyForces[f*3+2]+=W[2],e.bodyTorques[f*3]+=M[0],e.bodyTorques[f*3+1]+=M[1],e.bodyTorques[f*3+2]+=M[2]};if(p.type===0)B([0,0,0],p.extents[0]);else if(p.type===2){let h=p.extents[0],S=p.extents[1];B([0,-S,0],h),B([0,S,0],h)}else{let h=p.extents[0],S=p.extents[1],C=p.extents[2];for(let z=-1;z<=1;z+=2)for(let I=-1;I<=1;I+=2)for(let D=-1;D<=1;D+=2)B([z*h,I*S,D*C],0)}}}}function Ks(e,t,n,r,s,a,i,o,u,l,d){if(e.shapes.length===0||o<=0||t===0)return;let c=u*l,p=[];for(let f=0;f<e.shapes.length;f++){let g=e.shapes[f],v=g.bodyIndex,y=[e.bodyPos[v*3],e.bodyPos[v*3+1],e.bodyPos[v*3+2]],m=[e.bodyRot[v*4],e.bodyRot[v*4+1],e.bodyRot[v*4+2],e.bodyRot[v*4+3]],b=[e.bodyPosPrev[v*3],e.bodyPosPrev[v*3+1],e.bodyPosPrev[v*3+2]],x=[e.bodyRotPrev[v*4],e.bodyRotPrev[v*4+1],e.bodyRotPrev[v*4+2],e.bodyRotPrev[v*4+3]],w=bt(y,m,g.localPos,g.localRot),_=bt(b,x,g.localPos,g.localRot),B=Ke(y,m,[e.bodyCom[v*3],e.bodyCom[v*3+1],e.bodyCom[v*3+2]]),h;if(g.type===0)h={type:"sphere",enabled:!0,friction:g.friction,p0:w.pos,p1:[0,0,0],prevP0:_.pos,prevP1:[0,0,0],quat:w.rot,prevQuat:_.rot,radius:g.extents[0]};else if(g.type===2){let S=g.extents[1],C=Ke(w.pos,w.rot,[0,-S,0]),z=Ke(w.pos,w.rot,[0,S,0]),I=Ke(_.pos,_.rot,[0,-S,0]),D=Ke(_.pos,_.rot,[0,S,0]);h={type:"capsule",enabled:!0,friction:g.friction,p0:C,p1:z,prevP0:I,prevP1:D,quat:w.rot,prevQuat:_.rot,radius:g.extents[0]}}else h={type:"box",enabled:!0,friction:g.friction,p0:w.pos,p1:[g.extents[0],g.extents[1],g.extents[2]],prevP0:_.pos,prevP1:[g.extents[0],g.extents[1],g.extents[2]],quat:w.rot,prevQuat:_.rot,radius:0};p.push({col:h,bodyIndex:v,comW:B})}for(let f=0;f<t;f++){let g=n[f*3],v=n[f*3+1],y=n[f*3+2],m=a[f]>0?a[f]:i,b=s[f];for(let x=0;x<p.length;x++){let{col:w,bodyIndex:_,comW:B}=p[x],h=nn(w,g,v,y),S=m-h.gap;if(S<=0)continue;let C=S/m*o*S,z=C*h.nx,I=C*h.ny,D=C*h.nz,A=Math.min(b,w.friction);if(A>0){let R=[g-r[f*3]-h.dispX,v-r[f*3+1]-h.dispY,y-r[f*3+2]-h.dispZ],P=er(A,C,[h.nx,h.ny,h.nz],R,c);z+=P[0],I+=P[1],D+=P[2]}if(d[f*3]-=z,d[f*3+1]-=I,d[f*3+2]-=D,!e.bodyKinematic[_]){let R=g-h.gap*h.nx,P=v-h.gap*h.ny,F=y-h.gap*h.nz,T=R-B[0],L=P-B[1],V=F-B[2],W=-z,M=-I,k=-D;e.bodyForces[_*3]+=W,e.bodyForces[_*3+1]+=M,e.bodyForces[_*3+2]+=k,e.bodyTorques[_*3]+=L*k-V*M,e.bodyTorques[_*3+1]+=V*W-T*k,e.bodyTorques[_*3+2]+=T*M-L*W}}}}function Qs(e,t,n,r,s){let a=1/r;for(let i=0;i<e.attachments.length;i++){let o=e.attachments[i];if(!o.enabled||!(o.stiffness>0))continue;let u=o.vertexIndex,l=o.bodyIndex,d=[e.bodyPos[l*3],e.bodyPos[l*3+1],e.bodyPos[l*3+2]],c=[e.bodyRot[l*4],e.bodyRot[l*4+1],e.bodyRot[l*4+2],e.bodyRot[l*4+3]],p=[e.bodyPosPrev[l*3],e.bodyPosPrev[l*3+1],e.bodyPosPrev[l*3+2]],f=[e.bodyRotPrev[l*4],e.bodyRotPrev[l*4+1],e.bodyRotPrev[l*4+2],e.bodyRotPrev[l*4+3]],g=Ke(d,c,o.localPoint),v=Ke(p,f,o.localPoint),y=t[u*3]-g[0],m=t[u*3+1]-g[1],b=t[u*3+2]-g[2],x=n[u*3]-v[0],w=n[u*3+1]-v[1],_=n[u*3+2]-v[2],B=-o.stiffness*y-o.damping*(y-x)*a,h=-o.stiffness*m-o.damping*(m-w)*a,S=-o.stiffness*b-o.damping*(b-_)*a;if(s[u*3]-=B,s[u*3+1]-=h,s[u*3+2]-=S,!e.bodyKinematic[l]){let C=It(rt(g,Ke(d,c,[e.bodyCom[l*3],e.bodyCom[l*3+1],e.bodyCom[l*3+2]])),[-B,-h,-S]);e.bodyForces[l*3]-=B,e.bodyForces[l*3+1]-=h,e.bodyForces[l*3+2]-=S,e.bodyTorques[l*3]+=C[0],e.bodyTorques[l*3+1]+=C[1],e.bodyTorques[l*3+2]+=C[2]}}}function ea(e,t,n,r){let s=e.numBodies;for(let a=0;a<s;a++)e.bodyKinematic[a]||(e.bodyPosPrev[a*3]=e.bodyPos[a*3],e.bodyPosPrev[a*3+1]=e.bodyPos[a*3+1],e.bodyPosPrev[a*3+2]=e.bodyPos[a*3+2],e.bodyRotPrev[a*4]=e.bodyRot[a*4],e.bodyRotPrev[a*4+1]=e.bodyRot[a*4+1],e.bodyRotPrev[a*4+2]=e.bodyRot[a*4+2],e.bodyRotPrev[a*4+3]=e.bodyRot[a*4+3]);for(let a=0;a<e.joints.length;a++){let i=e.joints[a];if(i.type!==2||!i.enabled)continue;let o=i.parent,u=i.child,l=o>=0?[e.bodyRot[o*4],e.bodyRot[o*4+1],e.bodyRot[o*4+2],e.bodyRot[o*4+3]]:[0,0,0,1],d=[e.bodyRot[u*4],e.bodyRot[u*4+1],e.bodyRot[u*4+2],e.bodyRot[u*4+3]],c=o>=0?[e.bodyRotRest[o*4],e.bodyRotRest[o*4+1],e.bodyRotRest[o*4+2],e.bodyRotRest[o*4+3]]:[0,0,0,1],p=[e.bodyRotRest[u*4],e.bodyRotRest[u*4+1],e.bodyRotRest[u*4+2],e.bodyRotRest[u*4+3]],{kappa:f}=ua(ut(l,i.parentRot),ut(d,i.childRot),ut(c,i.parentRot),ut(p,i.childRot));i.anglePrev=da(gt(f,i.axis)+i.restAngle,i.anglePrev)}for(let a=0;a<s;a++){let i=[e.bodyPos[a*3],e.bodyPos[a*3+1],e.bodyPos[a*3+2]],o=[e.bodyRot[a*4],e.bodyRot[a*4+1],e.bodyRot[a*4+2],e.bodyRot[a*4+3]];if(e.bodyKinematic[a]){e.bodyInertiaPos[a*3]=i[0],e.bodyInertiaPos[a*3+1]=i[1],e.bodyInertiaPos[a*3+2]=i[2],e.bodyInertiaRot[a*4]=o[0],e.bodyInertiaRot[a*4+1]=o[1],e.bodyInertiaRot[a*4+2]=o[2],e.bodyInertiaRot[a*4+3]=o[3];continue}let u=[e.bodyLinVel[a*3],e.bodyLinVel[a*3+1],e.bodyLinVel[a*3+2]],l=[e.bodyAngVel[a*3],e.bodyAngVel[a*3+1],e.bodyAngVel[a*3+2]],d=[e.bodyExtForce[a*3],e.bodyExtForce[a*3+1],e.bodyExtForce[a*3+2]],c=[e.bodyExtTorque[a*3],e.bodyExtTorque[a*3+1],e.bodyExtTorque[a*3+2]],p=[e.bodyCom[a*3],e.bodyCom[a*3+1],e.bodyCom[a*3+2]],f=Array.from(e.bodyInertia.subarray(a*9,a*9+9)),g=Array.from(e.bodyInvInertia.subarray(a*9,a*9+9)),v=e.bodyInvMass[a],y=Kn(i,o,u,l,d,c,p,f,v,g,t,e.bodyAngDamping[a],n);e.bodyInertiaPos[a*3]=y.pos[0],e.bodyInertiaPos[a*3+1]=y.pos[1],e.bodyInertiaPos[a*3+2]=y.pos[2],e.bodyInertiaRot[a*4]=y.rot[0],e.bodyInertiaRot[a*4+1]=y.rot[1],e.bodyInertiaRot[a*4+2]=y.rot[2],e.bodyInertiaRot[a*4+3]=y.rot[3];let m=y.pos,b=y.rot;if(r==="adaptive"){let x=e.adaptiveScale[a],w=Kn(i,o,u,l,d,c,p,f,v,g,[t[0]*x,t[1]*x,t[2]*x],e.bodyAngDamping[a],n);m=w.pos,b=w.rot}else if(r==="inertial"){let x=Kn(i,o,u,l,[0,0,0],[0,0,0],p,f,v,g,[0,0,0],e.bodyAngDamping[a],n);m=x.pos,b=x.rot}e.bodyPos[a*3]=m[0],e.bodyPos[a*3+1]=m[1],e.bodyPos[a*3+2]=m[2],e.bodyRot[a*4]=b[0],e.bodyRot[a*4+1]=b[1],e.bodyRot[a*4+2]=b[2],e.bodyRot[a*4+3]=b[3]}}function ta(e,t,n,r){let s=e.numBodies;for(let a=0;a<s;a++){if(e.bodyKinematic[a]){e.bodyForces[a*3]=0,e.bodyForces[a*3+1]=0,e.bodyForces[a*3+2]=0,e.bodyTorques[a*3]=0,e.bodyTorques[a*3+1]=0,e.bodyTorques[a*3+2]=0;continue}let i=Array.from(e.bodyInertia.subarray(a*9,a*9+9)),{force:o,torque:u}=Ls([e.bodyPos[a*3],e.bodyPos[a*3+1],e.bodyPos[a*3+2]],[e.bodyRot[a*4],e.bodyRot[a*4+1],e.bodyRot[a*4+2],e.bodyRot[a*4+3]],[e.bodyInertiaPos[a*3],e.bodyInertiaPos[a*3+1],e.bodyInertiaPos[a*3+2]],[e.bodyInertiaRot[a*4],e.bodyInertiaRot[a*4+1],e.bodyInertiaRot[a*4+2],e.bodyInertiaRot[a*4+3]],e.bodyMass[a],e.bodyInvMass[a],i,[e.bodyCom[a*3],e.bodyCom[a*3+1],e.bodyCom[a*3+2]],n);e.bodyForces[a*3]=o[0],e.bodyForces[a*3+1]=o[1],e.bodyForces[a*3+2]=o[2],e.bodyTorques[a*3]=u[0],e.bodyTorques[a*3+1]=u[1],e.bodyTorques[a*3+2]=u[2]}for(let a=0;a<e.joints.length;a++)js(e.joints[a],e.bodyPos,e.bodyRot,e.bodyPosPrev,e.bodyRotPrev,e.bodyPosRest,e.bodyRotRest,e.bodyCom,n,e.bodyForces,e.bodyTorques);Hs(e,t,n,r),e.rigidContactEnabled&&e.activeContacts.length>0&&ys(e,e.activeContacts,t,n,r)}function na(e,t,n){let r=e.numBodies;n&&((e.historyAtStepStart==="clear"||e.historyAtStepStart==="keep_scale")&&(e.history.lastGradient.fill(0),e.history.lastUpdate.fill(0),e.history.older.fill(0)),(e.historyAtStepStart==="clear"||e.historyAtStepStart==="reset_scale")&&e.history.logScale.set(e.history.initialLogScale),Ns(e.history,e.scaleCarryRatio));for(let l=0;l<r;l++)e.bodyKinematic[l]&&(e.bodyForces[l*3]=0,e.bodyForces[l*3+1]=0,e.bodyForces[l*3+2]=0,e.bodyTorques[l*3]=0,e.bodyTorques[l*3+1]=0,e.bodyTorques[l*3+2]=0);qs(r,e.bodyRot,e.history);for(let l=0;l<r;l++){if(e.bodyKinematic[l]){for(let f=0;f<6;f++)e.gradBodyFrame[l*6+f]=0;continue}let d=[e.history.rotation[l*4],e.history.rotation[l*4+1],e.history.rotation[l*4+2],e.history.rotation[l*4+3]],c=ht(d,[e.bodyForces[l*3],e.bodyForces[l*3+1],e.bodyForces[l*3+2]]),p=ht(d,[e.bodyTorques[l*3],e.bodyTorques[l*3+1],e.bodyTorques[l*3+2]]);e.gradBodyFrame[l*6]=-c[0],e.gradBodyFrame[l*6+1]=-c[1],e.gradBodyFrame[l*6+2]=-c[2],e.gradBodyFrame[l*6+3]=-p[0],e.gradBodyFrame[l*6+4]=-p[1],e.gradBodyFrame[l*6+5]=-p[2]}let{features:s}=Is(r,e.numObjects,e.bodyObject,e.bodyKinematic,e.gradBodyFrame,e.history.lastGradient,e.history.lastUpdate,e.history.older,e.history.historyWindow),{direction:a,newLogScale:i}=Ts(t,e.graph,e.numGroups,e.bodyGroup,s,e.history.logScale),{keptDirection:o,proposedWorld:u}=Vs(r,e.history.rotation,e.bodyKinematic,e.bodyGroup,a,i);for(let l=0;l<r;l++){if(e.bodyKinematic[l])continue;let d=!0;for(let p=0;p<6;p++)if(!Number.isFinite(u[l*6+p])){d=!1;break}if(!d)continue;let c=Gs([e.bodyPos[l*3],e.bodyPos[l*3+1],e.bodyPos[l*3+2]],[e.bodyRot[l*4],e.bodyRot[l*4+1],e.bodyRot[l*4+2],e.bodyRot[l*4+3]],[e.bodyCom[l*3],e.bodyCom[l*3+1],e.bodyCom[l*3+2]],[u[l*6],u[l*6+1],u[l*6+2]],[u[l*6+3],u[l*6+4],u[l*6+5]]);e.bodyPos[l*3]=c.pos[0],e.bodyPos[l*3+1]=c.pos[1],e.bodyPos[l*3+2]=c.pos[2],e.bodyRot[l*4]=c.rot[0],e.bodyRot[l*4+1]=c.rot[1],e.bodyRot[l*4+2]=c.rot[2],e.bodyRot[l*4+3]=c.rot[3]}Es(r,e.numGroups,e.bodyGroup,e.gradBodyFrame,o,u,i,e.history)}function ra(e,t,n){let r=e.numBodies,s=gt(t,t),a=1/n;for(let i=0;i<r;i++){let o=[e.bodyPos[i*3],e.bodyPos[i*3+1],e.bodyPos[i*3+2]],u=[e.bodyRot[i*4],e.bodyRot[i*4+1],e.bodyRot[i*4+2],e.bodyRot[i*4+3]],l=[e.bodyPosPrev[i*3],e.bodyPosPrev[i*3+1],e.bodyPosPrev[i*3+2]],d=[e.bodyRotPrev[i*4],e.bodyRotPrev[i*4+1],e.bodyRotPrev[i*4+2],e.bodyRotPrev[i*4+3]],c=[e.bodyCom[i*3],e.bodyCom[i*3+1],e.bodyCom[i*3+2]],p=pt(rt(Ke(o,u,c),Ke(l,d,c)),a);if(!e.bodyKinematic[i]&&s>0){let g=(p[0]-e.bodyLinVel[i*3])*a,v=(p[1]-e.bodyLinVel[i*3+1])*a,y=(p[2]-e.bodyLinVel[i*3+2])*a,m=(g*t[0]+v*t[1]+y*t[2])/s;e.adaptiveScale[i]=Math.max(0,Math.min(1,m))}else e.bodyKinematic[i]&&(e.adaptiveScale[i]=0);let f=Xn(u,d,n);e.bodyLinVel[i*3]=p[0],e.bodyLinVel[i*3+1]=p[1],e.bodyLinVel[i*3+2]=p[2],e.bodyAngVel[i*3]=f[0],e.bodyAngVel[i*3+1]=f[1],e.bodyAngVel[i*3+2]=f[2],e.bodyPosPrev[i*3]=o[0],e.bodyPosPrev[i*3+1]=o[1],e.bodyPosPrev[i*3+2]=o[2],e.bodyRotPrev[i*4]=u[0],e.bodyRotPrev[i*4+1]=u[1],e.bodyRotPrev[i*4+2]=u[2],e.bodyRotPrev[i*4+3]=u[3]}}function tr(e){if(!Number.isFinite(e.density)||e.density<=0)throw new ie(`Cloth material density must be finite and > 0 (got ${e.density}).`);if(!Number.isFinite(e.triKe)||e.triKe<0)throw new ie(`Cloth material triKe must be finite and >= 0 (got ${e.triKe}).`);if(!Number.isFinite(e.triKa)||e.triKa<0)throw new ie(`Cloth material triKa must be finite and >= 0 (got ${e.triKa}).`);if(!Number.isFinite(e.edgeKe)||e.edgeKe<0)throw new ie(`Cloth material edgeKe must be finite and >= 0 (got ${e.edgeKe}).`);if(!Number.isFinite(e.friction)||e.friction<0)throw new ie(`Cloth material friction must be finite and >= 0 (got ${e.friction}).`);if(e.clothFriction!==void 0&&(!Number.isFinite(e.clothFriction)||e.clothFriction<0))throw new ie(`Cloth material clothFriction must be >= 0 (got ${e.clothFriction}).`);if(e.dampingRate!==void 0&&(!Number.isFinite(e.dampingRate)||e.dampingRate<0))throw new ie(`Cloth material dampingRate must be >= 0 (got ${e.dampingRate}).`);if(e.strainDamping!==void 0&&(!Number.isFinite(e.strainDamping)||e.strainDamping<0))throw new ie(`Cloth material strainDamping must be >= 0 (got ${e.strainDamping}).`);if(e.contactRadius!==void 0&&(!Number.isFinite(e.contactRadius)||e.contactRadius<0))throw new ie(`Cloth material contactRadius must be >= 0 (got ${e.contactRadius}).`)}function nr(e){if(!Number.isFinite(e.density)||e.density<=0)throw new ie(`SoftBody density must be finite and > 0 (got ${e.density}).`);if(!Number.isFinite(e.youngModulus)||e.youngModulus<=0)throw new ie(`SoftBody youngModulus must be finite and > 0 (got ${e.youngModulus}).`);if(!Number.isFinite(e.poissonRatio)||e.poissonRatio<=-1||e.poissonRatio>=.4999)throw new ie(`SoftBody poissonRatio must lie in (-1, 0.4999) (got ${e.poissonRatio}).`);if(!Number.isFinite(e.friction)||e.friction<0)throw new ie(`SoftBody friction must be finite and >= 0 (got ${e.friction}).`);if(e.clothFriction!==void 0&&(!Number.isFinite(e.clothFriction)||e.clothFriction<0))throw new ie(`SoftBody clothFriction must be >= 0 (got ${e.clothFriction}).`);if(e.dampingRate!==void 0&&(!Number.isFinite(e.dampingRate)||e.dampingRate<0))throw new ie(`SoftBody dampingRate must be >= 0 (got ${e.dampingRate}).`);if(e.strainDamping!==void 0&&(!Number.isFinite(e.strainDamping)||e.strainDamping<0))throw new ie(`SoftBody strainDamping must be >= 0 (got ${e.strainDamping}).`);if(e.contactRadius!==void 0&&(!Number.isFinite(e.contactRadius)||e.contactRadius<0))throw new ie(`SoftBody contactRadius must be >= 0 (got ${e.contactRadius}).`)}function ca(e,t){let n=[];(e.length%3!=0||e.length===0)&&n.push({kind:"non_finite",elementIndex:0,message:`positions length (${e.length}) must be a positive multiple of 3.`}),(t.length%3!=0||t.length===0)&&n.push({kind:"degenerate_triangle",elementIndex:0,message:`triangles length (${t.length}) must be a positive multiple of 3.`});let r=Math.floor(e.length/3),s=Math.floor(t.length/3);for(let o=0;o<e.length&&!(!Number.isFinite(e[o])&&(n.push({kind:"non_finite",elementIndex:Math.floor(o/3),message:`Vertex ${Math.floor(o/3)} has non-finite coordinate at component ${o%3}.`}),n.length>=32));o++);let a=new Map,i=new Uint8Array(r);for(let o=0;o<s;o++){let u=t[o*3],l=t[o*3+1],d=t[o*3+2];if(u>=r||l>=r||d>=r){n.push({kind:"index_out_of_bounds",elementIndex:o,message:`Triangle ${o} references vertex index >= ${r} (${u}, ${l}, ${d}).`});continue}if(u===l||l===d||d===u){n.push({kind:"duplicate_vertex_index",elementIndex:o,message:`Triangle ${o} has duplicate vertex indices (${u}, ${l}, ${d}).`});continue}i[u]=1,i[l]=1,i[d]=1;let c=e[l*3]-e[u*3],p=e[l*3+1]-e[u*3+1],f=e[l*3+2]-e[u*3+2],g=e[d*3]-e[u*3],v=e[d*3+1]-e[u*3+1],y=e[d*3+2]-e[u*3+2],m=p*y-f*v,b=f*g-c*y,x=c*v-p*g,w=.5*Math.hypot(m,b,x);w>1e-12||n.push({kind:"degenerate_triangle",elementIndex:o,message:`Triangle ${o} has degenerate rest area (${w}). Remove zero-area faces or weld duplicate vertices.`});let _=[[u,l],[l,d],[d,u]];for(let[B,h]of _){let S=B<h?B:h,C=B<h?h:B,z=S*r+C,I=(a.get(z)??0)+1;a.set(z,I),I===3&&n.push({kind:"non_manifold_edge",elementIndex:o,message:`Edge (${S}, ${C}) belongs to > 2 triangles (non-manifold cloth topology).`})}if(n.length>=64)break}if(n.length<64)for(let o=0;o<r&&!(i[o]===0&&(n.push({kind:"unreferenced_vertex",elementIndex:o,message:`Vertex ${o} is not referenced by any triangle (zero mass).`}),n.length>=64));o++);return{valid:n.length===0,vertexCount:r,elementCount:s,issues:n}}function pa(e,t){let n=[];(e.length%3!=0||e.length===0)&&n.push({kind:"non_finite",elementIndex:0,message:`positions length (${e.length}) must be a positive multiple of 3.`}),(t.length%4!=0||t.length===0)&&n.push({kind:"degenerate_tetrahedron",elementIndex:0,message:`tetrahedra length (${t.length}) must be a positive multiple of 4.`});let r=Math.floor(e.length/3),s=Math.floor(t.length/4);for(let i=0;i<e.length&&!(!Number.isFinite(e[i])&&(n.push({kind:"non_finite",elementIndex:Math.floor(i/3),message:`Vertex ${Math.floor(i/3)} has non-finite coordinate at component ${i%3}.`}),n.length>=32));i++);let a=new Uint8Array(r);for(let i=0;i<s;i++){let o=t[i*4],u=t[i*4+1],l=t[i*4+2],d=t[i*4+3];if(o>=r||u>=r||l>=r||d>=r){n.push({kind:"index_out_of_bounds",elementIndex:i,message:`Tetrahedron ${i} references vertex index >= ${r} (${o}, ${u}, ${l}, ${d}).`});continue}if(o===u||o===l||o===d||u===l||u===d||l===d){n.push({kind:"duplicate_vertex_index",elementIndex:i,message:`Tetrahedron ${i} has duplicate vertex indices (${o}, ${u}, ${l}, ${d}).`});continue}a[o]=1,a[u]=1,a[l]=1,a[d]=1;let c=e[u*3]-e[o*3],p=e[u*3+1]-e[o*3+1],f=e[u*3+2]-e[o*3+2],g=e[l*3]-e[o*3],v=e[l*3+1]-e[o*3+1],y=e[l*3+2]-e[o*3+2],m=e[d*3]-e[o*3],b=e[d*3+1]-e[o*3+1],x=e[d*3+2]-e[o*3+2],w=v*x-y*b,_=y*m-g*x,B=g*b-v*m,h=(c*w+p*_+f*B)/6;if(h<-1e-14?n.push({kind:"inverted_tetrahedron",elementIndex:i,message:`Tetrahedron ${i} has negative signed rest volume (${h.toExponential(3)}). Fix winding or set fixInvertedRestTets: true.`}):h>1e-14||n.push({kind:"degenerate_tetrahedron",elementIndex:i,message:`Tetrahedron ${i} has near-zero rest volume (${h.toExponential(3)}).`}),n.length>=64)break}if(n.length<64)for(let i=0;i<r&&!(a[i]===0&&(n.push({kind:"unreferenced_vertex",elementIndex:i,message:`Vertex ${i} does not belong to any tetrahedron (zero mass).`}),n.length>=64));i++);return{valid:n.length===0,vertexCount:r,elementCount:s,issues:n}}function fa(e,t="mesh"){if(!e.valid){let n=e.issues.slice(0,5).map(r=>`  - [${r.kind}] elem ${r.elementIndex}: ${r.message}`).join(`
`);throw new Wn(`Invalid ${t} (${e.issues.length} issue${e.issues.length===1?"":"s"}):
${n}`,e.issues)}}function Lt(e,t){let n=e.length/2,r=new Uint32Array(t);r.fill(1);for(let o=0;o<n;o++){let u=e[o*2],l=e[o*2+1];r[u]++,r[l]++}let s=new Uint32Array(t+1);for(let o=0;o<t;o++)s[o+1]=s[o]+r[o];let a=new Uint32Array(s[t]),i=s.slice(0,t);for(let o=0;o<n;o++){let u=e[o*2],l=e[o*2+1];a[i[l]++]=u,a[i[u]++]=l}for(let o=0;o<t;o++)a[i[o]++]=o;for(let o=0;o<t;o++)a.subarray(s[o],s[o+1]).sort();return{rowPtr:s,colIndices:a}}function bn(e,t,n){let r=e.length/t,s=new Uint32Array(n);for(let u=0;u<e.length;u++)s[e[u]]++;let a=new Uint32Array(n+1);for(let u=0;u<n;u++)a[u+1]=a[u]+s[u];let i=new Uint32Array(a[n]),o=a.slice(0,n);for(let u=0;u<r;u++){let l=u*t;for(let d=0;d<t;d++){let c=e[l+d];i[o[c]++]=l+d}}return{rowPtr:a,colIndices:i}}function $s(e,t,n,r,s){let a=e[t*3],i=e[t*3+1],o=e[t*3+2],u=e[n*3],l=e[n*3+1],d=e[n*3+2],c=e[r*3],p=e[r*3+1],f=e[r*3+2],g=e[s*3],v=e[s*3+1],y=e[s*3+2],m=c-a,b=p-i,x=f-o,w=g-a,_=v-i,B=y-o,h=g-u,S=v-l,C=y-d,z=c-u,I=p-l,D=f-d,A=b*B-x*_,R=x*w-m*B,P=m*_-b*w,F=S*D-C*I,T=C*z-h*D,L=h*I-S*z,V=g-c,W=v-p,M=y-f,k=Math.hypot(A,R,P),E=Math.hypot(F,T,L),N=Math.hypot(V,W,M);if(k<1e-6||E<1e-6||N<1e-6)return 0;let K=A/k,j=R/k,O=P/k,Q=F/E,q=T/E,U=L/E,X=V/N,ee=W/N,H=M/N,re=j*U-O*q,ae=O*Q-K*U,ne=K*q-j*Q,ue=K*Q+j*q+O*U,Z=X*re+ee*ae+H*ne;return Math.atan2(Z,ue)}function ga(e,t,n=!1){let r=ca(e,t);fa(r,"cloth mesh");let s=r.vertexCount,a=r.elementCount,i=new Uint32Array(t),o=new Float32Array(a*4),u=new Float32Array(a),l=new Float32Array(s),d=new Map;for(let w=0;w<a;w++){let _=i[w*3],B=i[w*3+1],h=i[w*3+2],S=e[B*3]-e[_*3],C=e[B*3+1]-e[_*3+1],z=e[B*3+2]-e[_*3+2],I=e[h*3]-e[_*3],D=e[h*3+1]-e[_*3+1],A=e[h*3+2]-e[_*3+2],R=C*A-z*D,P=z*I-S*A,F=S*D-C*I,T=Math.hypot(R,P,F),L=.5*T;u[w]=L;let V=L/3;l[_]+=V,l[B]+=V,l[h]+=V;let W=Math.hypot(S,C,z),M=S/W,k=C/W,E=z/W,N=R/T,K=P/T,j=F/T,O=K*E-j*k,Q=j*M-N*E,q=N*k-K*M,U=Math.hypot(O,Q,q);O/=U,Q/=U,q/=U;let X=M*S+k*C+E*z,ee=M*I+k*D+E*A,H=O*S+Q*C+q*z,re=O*I+Q*D+q*A,ae=1/(X*re-ee*H);o[w*4]=re*ae,o[w*4+1]=-ee*ae,o[w*4+2]=-H*ae,o[w*4+3]=X*ae;let ne=[[_,B],[B,h],[h,_]];for(let[ue,Z]of ne){let Y=ue<Z?ue:Z,J=ue<Z?Z:ue,G=Y*s+J,$=d.get(G);$===void 0?d.set(G,[Y,J,w,-1]):$[3]=w}}let c=Array.from(d.values()).sort((w,_)=>w[0]===_[0]?w[1]-_[1]:w[0]-_[0]),p=c.length,f=new Uint32Array(p*2),g=new Float32Array(p),v=[];for(let w=0;w<p;w++){let[_,B,h,S]=c[w];f[w*2]=_,f[w*2+1]=B;let C=Math.hypot(e[B*3]-e[_*3],e[B*3+1]-e[_*3+1],e[B*3+2]-e[_*3+2]);if(g[w]=C,S>=0){let z=A=>{let R=i[A*3],P=i[A*3+1],F=i[A*3+2];return R!==_&&R!==B?R:P!==_&&P!==B?P:F},I=z(h),D=z(S);v.push([I,D,_,B,C])}}let y=v.length,m=new Uint32Array(y*4),b=new Float32Array(y),x=new Float32Array(y);for(let w=0;w<y;w++){let[_,B,h,S,C]=v[w];m[w*4]=_,m[w*4+1]=B,m[w*4+2]=h,m[w*4+3]=S,b[w]=C,x[w]=n?$s(e,_,B,h,S):0}return{numVertices:s,numFaces:a,numEdges:p,numHinges:y,faces:i,edges:f,restEdgeLength:g,hinges:m,hingeRestLength:b,hingeRestAngle:x,dmInv:o,faceArea:u,vertexArea:l,graphEdges:f}}function Xs(e,t,n,r,s,a,i,o,u){let l=s*u-a*o,d=-(r*u-a*i),c=r*o-s*i,p=e*l+t*d+n*c,f=1/p,g=-(t*u-n*o),v=e*u-n*i,y=-(e*o-t*i),m=t*a-n*s,b=-(e*a-n*r),x=e*s-t*r;return[p,l*f,g*f,m*f,d*f,v*f,b*f,c*f,y*f,x*f]}function ha(e,t,n=!1){let r=new Uint32Array(t),s=Math.floor(r.length/4),a=Math.floor(e.length/3);if(n)for(let B=0;B<s;B++){let h=r[B*4],S=r[B*4+1],C=r[B*4+2],z=r[B*4+3];if(h>=a||S>=a||C>=a||z>=a)continue;let I=e[S*3]-e[h*3],D=e[S*3+1]-e[h*3+1],A=e[S*3+2]-e[h*3+2],R=e[C*3]-e[h*3],P=e[C*3+1]-e[h*3+1],F=e[C*3+2]-e[h*3+2],T=e[z*3]-e[h*3],L=e[z*3+1]-e[h*3+1],V=e[z*3+2]-e[h*3+2];I*(P*V-F*L)+D*(F*T-R*V)+A*(R*L-P*T)<0&&(r[B*4+1]=C,r[B*4+2]=S)}fa(pa(e,r),"tetrahedral mesh");let i=new Float32Array(s*9),o=new Float32Array(s),u=new Float32Array(a),l=new Map,d=new Map,c=[[0,2,1],[0,3,2],[0,1,3],[1,2,3]],p=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];for(let B=0;B<s;B++){let h=[r[B*4],r[B*4+1],r[B*4+2],r[B*4+3]],S=h[0],C=h[1],z=h[2],I=h[3],D=e[C*3]-e[S*3],A=e[C*3+1]-e[S*3+1],R=e[C*3+2]-e[S*3+2],P=e[z*3]-e[S*3],F=e[z*3+1]-e[S*3+1],T=e[z*3+2]-e[S*3+2],[L,V,W,M,k,E,N,K,j,O]=Xs(D,P,e[I*3]-e[S*3],A,F,e[I*3+1]-e[S*3+1],R,T,e[I*3+2]-e[S*3+2]),Q=L/6;o[B]=Q;let q=Q*.25;u[S]+=q,u[C]+=q,u[z]+=q,u[I]+=q;let U=B*9;i[U]=V,i[U+1]=W,i[U+2]=M,i[U+3]=k,i[U+4]=E,i[U+5]=N,i[U+6]=K,i[U+7]=j,i[U+8]=O;for(let[X,ee,H]of c){let re=h[X],ae=h[ee],ne=h[H],ue=[re,ae,ne].sort((J,G)=>J-G),Z=`${ue[0]}_${ue[1]}_${ue[2]}`,Y=l.get(Z);Y===void 0?l.set(Z,{tri:[re,ae,ne],count:1}):Y.count++}for(let[X,ee]of p){let H=h[X],re=h[ee],ae=H<re?H:re,ne=H<re?re:H,ue=ae*a+ne;d.has(ue)||d.set(ue,[ae,ne])}}let f=[],g=new Uint8Array(a),v=new Map;for(let B of l.values())if(B.count===1){let[h,S,C]=B.tri;f.push(B.tri),g[h]=1,g[S]=1,g[C]=1;let z=[[h,S],[S,C],[C,h]];for(let[I,D]of z){let A=I<D?I:D,R=I<D?D:I,P=A*a+R;v.has(P)||v.set(P,[A,R])}}let y=new Uint32Array(f.length*3);for(let B=0;B<f.length;B++)y[B*3]=f[B][0],y[B*3+1]=f[B][1],y[B*3+2]=f[B][2];let m=Array.from(v.values()).sort((B,h)=>B[0]===h[0]?B[1]-h[1]:B[0]-h[0]),b=new Uint32Array(m.length*2);for(let B=0;B<m.length;B++)b[B*2]=m[B][0],b[B*2+1]=m[B][1];let x=[];for(let B=0;B<a;B++)g[B]&&x.push(B);let w=Array.from(d.values()).sort((B,h)=>B[0]===h[0]?B[1]-h[1]:B[0]-h[0]),_=new Uint32Array(w.length*2);for(let B=0;B<w.length;B++)_[B*2]=w[B][0],_[B*2+1]=w[B][1];return{numVertices:a,numTets:s,numSurfaceFaces:f.length,numSurfaceEdges:m.length,tets:r,tetDmInv:i,tetVolume:o,vertexVolume:u,surfaceFaces:y,surfaceEdges:b,surfaceVertexIds:new Uint32Array(x),graphEdges:_}}async function ma(e){let t=(typeof navigator<"u"?navigator:void 0)?.gpu;if(!t)throw new ln("navigator.gpu is not available in this browser/runtime.");let n=await t.requestAdapter({powerPreference:"high-performance"});if(!n)throw new ln("No WebGPU GPUAdapter could be acquired.");let r=n.features.has("shader-f16"),s=[];e&&r&&s.push("shader-f16");let a=await n.requestDevice({requiredFeatures:s});return{device:a,supportsF16:a.features.has("shader-f16")}}var Js=113672;function rr(e){let t=new Float32Array(Js);t.set(e.subarray(0,ve.dir2W),0);let n=[[ve.inputEnc0W,96,9],[ve.inputEnc2W,96,96],[ve.projW,96,96],[ve.mlp2W,96,384],[ve.dir0W,96,96]];for(let[a,i,o]of n)for(let u=0;u<i;u++)for(let l=0;l<o;l++)t[a+l*i+u]=e[a+u*o+l];let r=ve.mlp0W;for(let a=0;a<4;a++)for(let i=0;i<96;i++)for(let o=0;o<96;o++){let u=a*96+o;t[r+a*9216+i*96+o]=e[r+u*96+i]}let s=ve.dir2W;for(let a=0;a<96;a++)t[s+a*4+0]=e[s+0+a],t[s+a*4+1]=e[s+96+a],t[s+a*4+2]=e[s+192+a],t[s+a*4+3]=0;t[104064]=e[ve.dir2B+0],t[104065]=e[ve.dir2B+1],t[104066]=e[ve.dir2B+2],t[104067]=0;for(let a=0;a<96;a++)for(let i=0;i<96;i++)t[104068+i*96+a]=e[ve.scale0W+a*96+i];t.set(e.subarray(ve.scale0B,ve.scale0B+96),113284);for(let a=0;a<3;a++)for(let i=0;i<96;i++)t[113380+i*3+a]=e[ve.scale2W+a*96+i];return t[113668]=e[ve.scale2B+0],t[113669]=e[ve.scale2B+1],t[113670]=e[ve.scale2B+2],t[113671]=0,t}function va(e){let t=rr(e);return Vn(t)}function ba(e){let t=new Float32Array(Dn);t.set(e);let n=un,r=[[n.inputEnc0W,192,42],[n.inputEnc2W,192,192],[n.projW,192,192],[n.mlp0W,768,192],[n.mlp2W,192,768],[n.dir0W,192,192],[n.scale0W,192,192]];for(let[s,a,i]of r)for(let o=0;o<a;o++){let u=s+o*i;for(let l=0;l<i;l++)t[s+l*a+o]=e[u+l]}return t}var Ys=114051;function ya(e){let t=new Float32Array(Ys*4),n=un,r=(a,i,o,u)=>{let l=Math.ceil(u/4);for(let d=0;d<l;d++){let c=d*4;for(let p=0;p<o;p++){let f=(a+d*o+p)*4,g=i+p*u;for(let v=0;v<4;v++){let y=c+v;t[f+v]=y<u?e[g+y]:0}}}},s=(a,i,o)=>{t.set(e.subarray(i,i+o),a*4)};r(0,n.inputEnc0W,192,42),s(2112,n.inputEnc0B,192),r(2160,n.inputEnc2W,192,192),s(11376,n.inputEnc2B,192),s(11424,n.norm1W,192),s(11472,n.norm1B,192),r(11520,n.projW,192,192),s(20736,n.projB,192),s(20784,n.norm2W,192),s(20832,n.norm2B,192);for(let a=0;a<48;a++){let i=a*4;for(let o=0;o<4;o++)for(let u=0;u<192;u++){let l=u*4+o,d=(20880+(a*4+o)*192+u)*4,c=n.mlp0W+l*192+i;t[d+0]=e[c+0],t[d+1]=e[c+1],t[d+2]=e[c+2],t[d+3]=e[c+3]}}s(57744,n.mlp0B,768),r(57936,n.mlp2W,192,768),s(94800,n.mlp2B,192),s(94848,n.outNormW,192),s(94896,n.outNormB,192),r(94944,n.dir0W,192,192),s(104160,n.dir0B,192);for(let a=0;a<192;a++){let i=(104208+a)*4;t[i+0]=e[n.dir2W+0+a],t[i+1]=e[n.dir2W+192+a],t[i+2]=e[n.dir2W+384+a],t[i+3]=e[n.dir2W+576+a];let o=(104400+a)*4;t[o+0]=e[n.dir2W+768+a],t[o+1]=e[n.dir2W+960+a]}s(104592,n.dir2B,6),r(104594,n.scale0W,192,192),s(113810,n.scale0B,192);for(let a=0;a<192;a++){let i=(113858+a)*4;t[i+0]=e[n.scale2W+0+a],t[i+1]=e[n.scale2W+192+a]}return s(114050,n.scale2B,2),Vn(t)}function mt(e){let t=e+3&-4;return Math.max(16,t)}function Ee(e,t,n,r=0){return e.createBuffer({label:t,size:mt(n),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC|r})}function ze(e,t,n,r=0){let s=mt(n.byteLength),a=e.createBuffer({label:t,size:s,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC|r,mappedAtCreation:!0});return new Uint8Array(a.getMappedRange()).set(new Uint8Array(n.buffer,n.byteOffset,n.byteLength)),a.unmap(),a}function Zs(e){if(!e)return[0,0,0,1];let t=Math.hypot(e[0],e[1],e[2],e[3]);return t>1e-12?[e[0]/t,e[1]/t,e[2]/t,e[3]/t]:[0,0,0,1]}function eo(e){if(e.type==="sphere"){let f=e.radius,g=4/3*Math.PI*f*f*f,v=.4*f*f;return{vol:g,diagOverMass:[v,v,v]}}if(e.type==="box"){let[f,g,v]=e.halfExtents,y=2*f,m=2*g,b=2*v;return{vol:y*m*b,diagOverMass:[(m*m+b*b)/12,(y*y+b*b)/12,(y*y+m*m)/12]}}let t=e.radius,n=2*e.halfHeight,r=Math.PI*t*t*n,s=4/3*Math.PI*t*t*t,a=r+s;if(!(a>1e-18))return{vol:1e-9,diagOverMass:[1e-4,1e-4,1e-4]};let i=r/a,o=s/a,u=i*.5*t*t+o*.4*t*t,l=(3*t*t+n*n)/12,d=e.halfHeight,c=.4*t*t+d*d+.75*d*t,p=i*l+o*c;return{vol:a,diagOverMass:[p,u,p]}}function to(e){if(e.kinematic||e.mass!==void 0&&e.mass===0)return{mass:0,invMass:0,com:e.com?[e.com[0],e.com[1],e.com[2]]:[0,0,0],inertia:[0,0,0,0,0,0,0,0,0],invInertia:[0,0,0,0,0,0,0,0,0]};let t=0,n=e.shapes.map(i=>{let o=eo(i);return t+=o.vol,{sh:i,vol:o.vol,diagOverMass:o.diagOverMass,pos:i.localPosition?[i.localPosition[0],i.localPosition[1],i.localPosition[2]]:[0,0,0],rot:Zs(i.localRotation)}}),r=e.mass===void 0?t>1e-12?t*e.density:1:e.mass,s;if(e.com)s=[e.com[0],e.com[1],e.com[2]];else if(t>1e-12){let i=0,o=0,u=0;for(let l of n){let d=l.vol/t;i+=l.pos[0]*d,o+=l.pos[1]*d,u+=l.pos[2]*d}s=[i,o,u]}else s=[0,0,0];let a;if(e.inertia)a=e.inertia.length===3?[e.inertia[0],0,0,0,e.inertia[1],0,0,0,e.inertia[2]]:[e.inertia[0],e.inertia[1],e.inertia[2],e.inertia[3],e.inertia[4],e.inertia[5],e.inertia[6],e.inertia[7],e.inertia[8]];else if(t>1e-12){a=[0,0,0,0,0,0,0,0,0];for(let i of n){let o=r*(i.vol/t),u=gn(i.rot),l=i.diagOverMass,d=[o*l[0],0,0,0,o*l[1],0,0,0,o*l[2]],c=Kt(Kt(u,d),Zn(u)),p=i.pos[0]-s[0],f=i.pos[1]-s[1],g=i.pos[2]-s[2],v=p*p+f*f+g*g;a[0]+=c[0]+o*(v-p*p),a[1]+=c[1]+o*(-p*f),a[2]+=c[2]+o*(-p*g),a[3]+=c[3]+o*(-f*p),a[4]+=c[4]+o*(v-f*f),a[5]+=c[5]+o*(-f*g),a[6]+=c[6]+o*(-g*p),a[7]+=c[7]+o*(-g*f),a[8]+=c[8]+o*(v-g*g)}}else{let i=.4*r*.01;a=[i,0,0,0,i,0,0,0,i]}return{mass:r,invMass:1/r,com:s,inertia:a,invInertia:oa(a)}}function lr(e,t,n,r=2,s,a=0,i=1e-5,o){let u=e.length/3,l=t.length/2,d=!!(o&&o.length>0),c=Array.from({length:n},()=>new Set),p=Array.from({length:l},()=>new Set);if((r>=2||d)&&(u>0||l>0)){let g=new Int32Array(n);for(let A=0;A<n;A++)g[A]=A;let v=A=>{let R=A;for(;g[R]!==R;)R=g[R];for(;g[A]!==R;){let P=g[A];g[A]=R,A=P}return R},y=(A,R)=>{let P=v(A),F=v(R);P!==F&&(g[F]=P)},m=new Map;if(o&&o.length>0){for(let A=0;A<o.length;A++){let R=o[A];R.r<=0?y(R.i,R.j):R.r>=1&&y(R.i,R.k)}for(let A=0;A<o.length;A++){let R=o[A];if(R.r>0&&R.r<1){let P=v(R.j),F=v(R.k),T=P<F?P:F,L=P<F?F:P,V=T*n+L,W=m.get(V);W||(W=[],m.set(V,W));let M=v(R.i);W.includes(M)||W.push(M)}}}let b=new Int32Array(n);for(let A=0;A<n;A++)b[A]=v(A);let x=Array.from({length:n},()=>new Set),w=Array.from({length:n},()=>[]),_=Array.from({length:n},()=>[]),B=Array(l);for(let A=0;A<l;A++){let R=b[t[A*2]],P=b[t[A*2+1]],F=R<P?R:P,T=R<P?P:R,L=m.get(F*n+T),V=R===P?[R]:[R,P];if(L)for(let W=0;W<L.length;W++)V.includes(L[W])||V.push(L[W]);B[A]=V;for(let W=0;W<V.length;W++){let M=V[W];if(_[M].push(A),r>=2)for(let k=0;k<V.length;k++)W!==k&&x[M].add(V[k])}}for(let A=0;A<u;A++){let R=b[e[A*3]],P=b[e[A*3+1]],F=b[e[A*3+2]],T=[R];if(T.includes(P)||T.push(P),T.includes(F)||T.push(F),m.size>0){let L=[[R,P],[P,F],[F,R]];for(let V=0;V<3;V++){let[W,M]=L[V],k=W<M?W:M,E=W<M?M:W,N=m.get(k*n+E);if(N)for(let K=0;K<N.length;K++)T.includes(N[K])||T.push(N[K])}}for(let L=0;L<T.length;L++)w[T[L]].push(A)}let h=Math.max(0,r-1),S=new Map,C=new Int32Array(n).fill(-1),z=new Int32Array(n),I=new Int32Array(n),D=A=>{let R=S.get(A);if(R)return R;if(h===0)return R=[A],S.set(A,R),R;let P=0,F=0;for(C[A]=A,z[F++]=A,I[A]=0;P<F;){let T=z[P++],L=I[T];if(L<h)for(let V of x[T])C[V]!==A&&(C[V]=A,I[V]=L+1,z[F++]=V)}return R=Array.from(z.subarray(0,F)),S.set(A,R),R};for(let A=0;A<n;A++){let R=D(b[A]),P=c[A];for(let F=0;F<R.length;F++){let T=w[R[F]];for(let L=0;L<T.length;L++){let V=T[L];e[V*3]!==A&&e[V*3+1]!==A&&e[V*3+2]!==A&&P.add(V)}}}for(let A=0;A<l;A++){let R=t[A*2],P=t[A*2+1],F=p[A],T=B[A];for(let L=0;L<T.length;L++){let V=D(T[L]);for(let W=0;W<V.length;W++){let M=_[V[W]];for(let k=0;k<M.length;k++){let E=M[k];if(E===A)continue;let N=t[E*2],K=t[E*2+1];R!==N&&R!==K&&P!==N&&P!==K&&F.add(E)}}}}}if(s&&a>0&&(u>0||l>0)){let g=a,v=g*g,y=g+1e-6,m=(b,x,w)=>(b*73856093^x*19349663^w*83492791)>>>0;if(u>0){let b=0,x=new Float32Array(u*3),w=new Float32Array(u*3);for(let h=0;h<u;h++){let S=e[h*3]*3,C=e[h*3+1]*3,z=e[h*3+2]*3,I=Math.min(s[S],s[C],s[z]),D=Math.min(s[S+1],s[C+1],s[z+1]),A=Math.min(s[S+2],s[C+2],s[z+2]),R=Math.max(s[S],s[C],s[z]),P=Math.max(s[S+1],s[C+1],s[z+1]),F=Math.max(s[S+2],s[C+2],s[z+2]);x[h*3]=I,x[h*3+1]=D,x[h*3+2]=A,w[h*3]=R,w[h*3+1]=P,w[h*3+2]=F;let T=Math.max(R-I,P-D,F-A);T>b&&(b=T)}let _=1/((g+.5*b)*1.001+1e-6),B=new Map;for(let h=0;h<u;h++){let S=m(Math.floor(.5*(x[h*3]+w[h*3])*_),Math.floor(.5*(x[h*3+1]+w[h*3+1])*_),Math.floor(.5*(x[h*3+2]+w[h*3+2])*_)),C=B.get(S);C||(C=[],B.set(S,C)),C.push(h)}for(let h=0;h<n;h++){let S=s[h*3],C=s[h*3+1],z=s[h*3+2],I=Math.floor(S*_),D=Math.floor(C*_),A=Math.floor(z*_),R=S-y,P=C-y,F=z-y,T=S+y,L=C+y,V=z+y,W=c[h];for(let M=-1;M<=1;M++)for(let k=-1;k<=1;k++)for(let E=-1;E<=1;E++){let N=B.get(m(I+E,D+k,A+M));if(N)for(let K=0;K<N.length;K++){let j=N[K];if(W.has(j)||w[j*3]<R||x[j*3]>T||w[j*3+1]<P||x[j*3+1]>L||w[j*3+2]<F||x[j*3+2]>V)continue;let O=e[j*3],Q=e[j*3+1],q=e[j*3+2];h!==O&&h!==Q&&h!==q&&rn(s[O*3],s[O*3+1],s[O*3+2],s[Q*3],s[Q*3+1],s[Q*3+2],s[q*3],s[q*3+1],s[q*3+2],S,C,z).d2<v&&W.add(j)}}}}if(l>0){let b=0,x=new Float32Array(l*3),w=new Float32Array(l*3);for(let h=0;h<l;h++){let S=t[h*2]*3,C=t[h*2+1]*3,z=Math.min(s[S],s[C]),I=Math.min(s[S+1],s[C+1]),D=Math.min(s[S+2],s[C+2]),A=Math.max(s[S],s[C]),R=Math.max(s[S+1],s[C+1]),P=Math.max(s[S+2],s[C+2]);x[h*3]=z,x[h*3+1]=I,x[h*3+2]=D,w[h*3]=A,w[h*3+1]=R,w[h*3+2]=P;let F=Math.max(A-z,R-I,P-D);F>b&&(b=F)}let _=1/((g+b)*1.001+1e-6),B=new Map;for(let h=0;h<l;h++){let S=m(Math.floor(.5*(x[h*3]+w[h*3])*_),Math.floor(.5*(x[h*3+1]+w[h*3+1])*_),Math.floor(.5*(x[h*3+2]+w[h*3+2])*_)),C=B.get(S);C||(C=[],B.set(S,C)),C.push(h)}for(let h=0;h<l;h++){let S=t[h*2],C=t[h*2+1],z=Math.floor(.5*(x[h*3]+w[h*3])*_),I=Math.floor(.5*(x[h*3+1]+w[h*3+1])*_),D=Math.floor(.5*(x[h*3+2]+w[h*3+2])*_),A=x[h*3]-y,R=x[h*3+1]-y,P=x[h*3+2]-y,F=w[h*3]+y,T=w[h*3+1]+y,L=w[h*3+2]+y;for(let V=-1;V<=1;V++)for(let W=-1;W<=1;W++)for(let M=-1;M<=1;M++){let k=B.get(m(z+M,I+W,D+V));if(k)for(let E=0;E<k.length;E++){let N=k[E];if(N<=h||p[h].has(N)||w[N*3]<A||x[N*3]>F||w[N*3+1]<R||x[N*3+1]>T||w[N*3+2]<P||x[N*3+2]>L)continue;let K=t[N*2],j=t[N*2+1];S!==K&&S!==j&&C!==K&&C!==j&&an(s[S*3],s[S*3+1],s[S*3+2],s[C*3],s[C*3+1],s[C*3+2],s[K*3],s[K*3+1],s[K*3+2],s[j*3],s[j*3+1],s[j*3+2],i).d2<v&&(p[h].add(N),p[N].add(h))}}}}}let f=g=>{let v=new Uint32Array(g.length+1),y=0;for(let x=0;x<g.length;x++)y+=g[x].size,v[x+1]=y;let m=new Uint32Array(y),b=0;for(let x=0;x<g.length;x++){let w=Array.from(g[x]);w.sort((_,B)=>_-B);for(let _=0;_<w.length;_++)m[b++]=w[_]}return{rowPtr:v,colIndices:m}};return{vtExcluded:f(c),eeExcluded:f(p)}}var no=4;function xa(e,t){let n=e.length/3,r=t.length/3,s=new Float32Array(n*3),a=new Float32Array(r*3),i=new Float32Array(r*3),o=new Float32Array(r*3);for(let m=0;m<r;m++){let b=t[m*3],x=t[m*3+1],w=t[m*3+2],_=e[b*3],B=e[b*3+1],h=e[b*3+2],S=e[x*3],C=e[x*3+1],z=e[x*3+2],I=e[w*3],D=e[w*3+1],A=e[w*3+2];i[m*3]=Math.min(_,S,I),i[m*3+1]=Math.min(B,C,D),i[m*3+2]=Math.min(h,z,A),o[m*3]=Math.max(_,S,I),o[m*3+1]=Math.max(B,C,D),o[m*3+2]=Math.max(h,z,A),a[m*3]=(_+S+I)/3,a[m*3+1]=(B+C+D)/3,a[m*3+2]=(h+z+A)/3;let R=S-_,P=C-B,F=z-h,T=I-_,L=D-B,V=A-h,W=I-S,M=D-C,k=A-z,E=P*V-F*L,N=F*T-R*V,K=R*L-P*T,j=Math.hypot(E,N,K);if(j>1e-12){let O=E/j,Q=N/j,q=K/j,U=Math.hypot(R,P,F)||1,X=Math.hypot(T,L,V)||1,ee=Math.hypot(W,M,k)||1,H=Math.acos(Math.max(-1,Math.min(1,(R*T+P*L+F*V)/(U*X)))),re=Math.acos(Math.max(-1,Math.min(1,(-R*W-P*M-F*k)/(U*ee)))),ae=Math.max(0,Math.PI-H-re);s[b*3]+=O*H,s[b*3+1]+=Q*H,s[b*3+2]+=q*H,s[x*3]+=O*re,s[x*3+1]+=Q*re,s[x*3+2]+=q*re,s[w*3]+=O*ae,s[w*3+1]+=Q*ae,s[w*3+2]+=q*ae}}let u=new Float32Array(n*8);for(let m=0;m<n;m++){u[m*8]=e[m*3],u[m*8+1]=e[m*3+1],u[m*8+2]=e[m*3+2],u[m*8+3]=0;let b=s[m*3],x=s[m*3+1],w=s[m*3+2],_=Math.hypot(b,x,w);_>1e-12?(u[m*8+4]=b/_,u[m*8+5]=x/_,u[m*8+6]=w/_):u[m*8+5]=1,u[m*8+7]=0}let l=new Uint32Array(r);for(let m=0;m<r;m++)l[m]=m;let d=Math.max(1,r*2),c=new ArrayBuffer(d*32),p=new Float32Array(c),f=new Uint32Array(c),g=0;function v(m,b){let x=g++,w=1/0,_=1/0,B=1/0,h=-1/0,S=-1/0,C=-1/0,z=1/0,I=1/0,D=1/0,A=-1/0,R=-1/0,P=-1/0;for(let O=m;O<b;O++){let Q=l[O];i[Q*3]<w&&(w=i[Q*3]),i[Q*3+1]<_&&(_=i[Q*3+1]),i[Q*3+2]<B&&(B=i[Q*3+2]),o[Q*3]>h&&(h=o[Q*3]),o[Q*3+1]>S&&(S=o[Q*3+1]),o[Q*3+2]>C&&(C=o[Q*3+2]);let q=a[Q*3],U=a[Q*3+1],X=a[Q*3+2];q<z&&(z=q),q>A&&(A=q),U<I&&(I=U),U>R&&(R=U),X<D&&(D=X),X>P&&(P=X)}p[x*8]=w,p[x*8+1]=_,p[x*8+2]=B,p[x*8+4]=h,p[x*8+5]=S,p[x*8+6]=C;let F=b-m;if(F<=no)return f[x*8+3]=m,f[x*8+7]=(2147483648|F)>>>0,x;let T=A-z,L=R-I,V=P-D,W=0;L>T&&L>=V?W=1:V>T&&V>L&&(W=2);let M=W===0?.5*(z+A):W===1?.5*(I+R):.5*(D+P),k=m,E=b-1;for(;k<=E;)if(a[l[k]*3+W]<M)k++;else{let O=l[k];l[k]=l[E],l[E]=O,E--}let N=k;(N<=m||N>=b)&&(N=m+b>>>1);let K=v(m,N),j=v(N,b);return f[x*8+3]=K,f[x*8+7]=j,x}r>0&&v(0,r);let y=new Uint32Array(r*4);for(let m=0;m<r;m++){let b=l[m];y[m*4]=t[b*3],y[m*4+1]=t[b*3+1],y[m*4+2]=t[b*3+2],y[m*4+3]=0}return{nodes:new Float32Array(c,0,g*8),nodeCount:g,orderedTris:y,vertPosNorm:u,triCount:r,vertCount:n}}var wa=`// Implicit Euler prediction (inertial / adaptive / gravity) & step finalization.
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
  let isPinned = (flags & 1u) != 0u;
  if (isPinned) {
    let pt = pinTargets[i].xyz;
    inertial[i] = vec4<f32>(pt, 0.0);
    if (params.datEnabled != 0u) {
      candPin[i] = vec4<f32>(posMass[i].xyz, bitcast<f32>(flags));
      proposed[i] = vec4<f32>(pt, 0.0);
    } else {
      candPin[i] = vec4<f32>(pt, bitcast<f32>(flags));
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
  }
}

@compute @workgroup_size(64)
fn finalize_step(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts) { return; }

  let oldPos = posMass[i].xyz;
  let newPos = candPin[i].xyz;
  let oldVel = velCurr[i].xyz;
  velPrev[i] = vec4<f32>(oldVel, 0.0);
  velCurr[i] = vec4<f32>((newPos - oldPos) * params.invDt, 0.0);
  posMass[i] = vec4<f32>(newPos, posMass[i].w);
}
`,za=`// Deterministic element-centric cloth stretching gradient pass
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
  let xi = candPin[tri.x].xyz;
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

    let d00 = 0.5 * (dot(f0, f0) - dot(fp0, fp0));
    let d11 = 0.5 * (dot(f1, f1) - dot(fp1, fp1));
    let d01 = 0.5 * (dot(f0, f1) - dot(fp0, fp1));
    let tr = d00 + d11;
    let rate = area * beta * params.invDt;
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
`,Wa=`// Deterministic element-centric cloth dihedral bending gradient pass.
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
  let x0 = candPin[ids.x].xyz;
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
`,Fa=`// Deterministic element-centric Stable Neo-Hookean tetrahedral elasticity pass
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
  let bodyIdx = (bitcast<u32>(c0v.w) >> 16u) & 0x3fffu;
  let beta = bodyParams[bodyIdx].x;
  if (beta > 0.0) {
    let px0 = posMass[ids.x].xyz;
    let pe0 = posMass[ids.y].xyz - px0;
    let pe1 = posMass[ids.z].xyz - px0;
    let pe2 = posMass[ids.w].xyz - px0;

    let fp0 = pe0 * r0.x + pe1 * r1.x + pe2 * r2.x;
    let fp1 = pe0 * r0.y + pe1 * r1.y + pe2 * r2.y;
    let fp2 = pe0 * r0.z + pe1 * r1.z + pe2 * r2.z;

    let d00 = 0.5 * (dot(f0, f0) - dot(fp0, fp0));
    let d11 = 0.5 * (dot(f1, f1) - dot(fp1, fp1));
    let d22 = 0.5 * (dot(f2, f2) - dot(fp2, fp2));
    let d01 = 0.5 * (dot(f0, f1) - dot(fp0, fp1));
    let d02 = 0.5 * (dot(f0, f2) - dot(fp0, fp2));
    let d12 = 0.5 * (dot(f1, f2) - dot(fp1, fp2));

    let tr = d00 + d11 + d22;
    let rate = beta * tetParams.invDt;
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
`,ro=`// Vertex-centric base potential gradient (inertia + gravity + external forces + analytic SDF colliders)
// AND generic deterministic static CSR corner-gradient gather pass.
// Storage buffers: <= 7 per entry point (<= 8 WebGPU baseline limit).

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

  let pm = posMass[i];
  let m = pm.w;
  let x = candPin[i].xyz;
  let inert = inertial[i].xyz;
  let gVec = vec3<f32>(vParams.gravityX, vParams.gravityY, vParams.gravityZ);

  var total = (m * vParams.invDt2) * (x - inert) - m * gVec - extForce[i].xyz;

  if (vParams.bodyContactStiffness > 0.0 && vParams.numColliders > 0u) {
    let vp = vertProps[i];
    let r = select(vParams.bodyContactRadius, vp.w, vp.w > 0.0);
    let k = vParams.bodyContactStiffness;
    let vFric = vp.y;
    let prevX = pm.xyz;

    for (var cIdx = 0u; cIdx < vParams.numColliders; cIdx = cIdx + 1u) {
      let col = colliders[cIdx];
      if (col.info.y < 0.5) { continue; }
      let sdf = eval_collider_sdf(col, x);
      let pen = max(r - sdf.gap, 0.0);
      if (pen > 0.0) {
        let load = k * (pen / r) * pen;
        total = total - load * sdf.normal;
        let muF = min(vFric, col.info.z);
        if (muF > 0.0) {
          let rel = (x - prevX) - sdf.disp;
          total = total + friction_grad(rel, sdf.normal, muF * load, vParams.frictionSmooth);
        }
      }
    }
  }

  gradBuf[i] = vec4<f32>(total, 0.0);
}
`,_a=`// Deterministic static CSR corner-gradient gather passes.
// Provides both single-table gather (tet or face-only) and fused dual-table gather
// (cloth stretching + cloth bending in one pass, halving gradBuf traffic and dispatches).
// Storage buffers: 4 (single) / 7 (pair) <= 8 WebGPU baseline limit.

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

@compute @workgroup_size(64)
fn gather_corner_grad(@builtin(global_invocation_id) gid: vec3<u32>) {
  let v = gid.x;
  if (v >= params.numVerts) { return; }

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
`,ao=`// Point / barycentric / patch spring (grab/attachment with optional force cap & damping)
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
    if (sp.extra.z > 0.5 && sp.targetAndK.w > 0.0) {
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
`,Da=`// Vertex-Triangle (VT) self & inter-body contact barrier + smoothed Coulomb friction gradients.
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
`,qa=`// Edge-Edge (EE) self & inter-body contact barrier + smoothed Coulomb friction gradients.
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
`,Ia=`// GPU Flat-BVH Triangle Mesh Collider closest-point signed-distance contact & friction pass.
// Transforms query vertices into collider local space so rigid/kinematic meshes require ZERO BVH refit.
// Uses angle-weighted barycentric pseudo-normals for exact inside/outside sign classification.
// Storage buffers: 7 (<= 8 WebGPU baseline limit).

struct TriMeshParams {
  pos: vec4<f32>,          // xyz = world position, w = friction
  prevPos: vec4<f32>,      // xyz = prev world position, w = maxQueryDist
  quat: vec4<f32>,         // current rotation quaternion
  prevQuat: vec4<f32>,     // previous rotation quaternion
  contactRadius: f32,
  contactStiffness: f32,
  frictionSmooth: f32,
  numVerts: u32,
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

  let xWorld = candPin[i].xyz;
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
          bestPseudoN = normalize(useN);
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
  let load = params.contactStiffness * (pen / r) * pen;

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
`,yn=`// Stage 1 of NeDO GNN: Pin masking + overflow-safe per-group free-vertex RMS reduction.
// Workgroup-reduced @workgroup_size(128) for BOTH peak/counts and sumSq (128x fewer global atomics!).
// Storage buffers: 5 (<= 8 WebGPU baseline limit).
//
// groupStats layout (4 u32s per solver group g):
//   [g*4 + 0] = bitcast<u32>(peak)   (atomicMax on non-negative f32)
//   [g*4 + 1] = bitcast<u32>(sumSq)  (CAS atomicAddF32)
//   [g*4 + 2] = freeCount            (atomicAdd)
//   [g*4 + 3] = vertCount            (atomicAdd)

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
    isValid = 1u;
    let flags = bitcast<u32>(candPin[i].w);
    let isPinned = (flags & 1u) != 0u;
    g = (flags >> 1u) & 0x7fffu;
    if (isPinned) {
      rawGrad[i] = vec4<f32>(0.0);
    } else {
      let gr = gradBuf[i].xyz;
      rawGrad[i] = vec4<f32>(gr, 0.0);
      isFree = 1u;
      pk = max(abs(gr.x), max(abs(gr.y), abs(gr.z)));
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
    let isPinned = (flags & 1u) != 0u;
    g = (flags >> 1u) & 0x7fffu;
    if (!isPinned) {
      let pk = bitcast<f32>(atomicLoad(&groupStats[g * 4u]));
      let denom = select(1.0, pk, pk > 0.0);
      let s = rawGrad[i].xyz / denom;
      sq = dot(s, s);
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

  let pk = bitcast<f32>(atomicLoad(&groupStats[g * 4u]));
  let sumSq = bitcast<f32>(atomicLoad(&groupStats[g * 4u + 1u]));
  let freeCount = atomicLoad(&groupStats[g * 4u + 2u]);
  let count = max(f32(freeCount * 3u), 1.0);
  let meanSq = max(sumSq / count, F32_TINY);
  let rms = max(pk * sqrt(meanSq), F32_TINY);

  let prev = groupState[g];
  groupState[g] = vec4<f32>(prev.xyz, rms);
}

// Single-workgroup fused reduction for numVerts <= 4096 && numGroups <= 8:
// replaces nn_reduce_peak + nn_reduce_sq + nn_reduce_finalize (3 dispatches -> 1 dispatch)
// with deterministic tree reduction and zero CAS loops.
var<workgroup> smSinglePeak: array<atomic<u32>, 8>;
var<workgroup> smSingleFree: array<atomic<u32>, 8>;
var<workgroup> smSingleVert: array<atomic<u32>, 8>;
var<workgroup> smSingleTree: array<f32, 256>;
var<workgroup> smSingleSumSq: array<f32, 8>;

@compute @workgroup_size(256)
fn nn_reduce_single_wg(@builtin(local_invocation_id) lid: vec3<u32>) {
  let lane = lid.x;
  if (lane < 8u) {
    atomicStore(&smSinglePeak[lane], 0u);
    atomicStore(&smSingleFree[lane], 0u);
    atomicStore(&smSingleVert[lane], 0u);
    smSingleSumSq[lane] = 0.0;
  }
  workgroupBarrier();

  // Pass 1: copy/mask rawGrad and accumulate per-group peak, freeCount, vertCount
  var curG = 0xffffffffu;
  var curPk = 0.0;
  var curFree = 0u;
  var curVert = 0u;
  for (var i = lane; i < params.numVerts; i = i + 256u) {
    let flags = bitcast<u32>(candPin[i].w);
    let isPinned = (flags & 1u) != 0u;
    let g = (flags >> 1u) & 0x7fffu;
    var pk = 0.0;
    var isFree = 0u;
    if (isPinned) {
      rawGrad[i] = vec4<f32>(0.0);
    } else {
      let gr = gradBuf[i].xyz;
      rawGrad[i] = vec4<f32>(gr, 0.0);
      isFree = 1u;
      pk = max(abs(gr.x), max(abs(gr.y), abs(gr.z)));
    }
    if (g == curG) {
      curPk = max(curPk, pk);
      curFree = curFree + isFree;
      curVert = curVert + 1u;
    } else {
      if (curG != 0xffffffffu) {
        if (curPk > 0.0) { atomicMax(&smSinglePeak[curG], bitcast<u32>(curPk)); }
        if (curFree > 0u) { atomicAdd(&smSingleFree[curG], curFree); }
        atomicAdd(&smSingleVert[curG], curVert);
      }
      curG = g;
      curPk = pk;
      curFree = isFree;
      curVert = 1u;
    }
  }
  if (curG != 0xffffffffu) {
    if (curPk > 0.0) { atomicMax(&smSinglePeak[curG], bitcast<u32>(curPk)); }
    if (curFree > 0u) { atomicAdd(&smSingleFree[curG], curFree); }
    atomicAdd(&smSingleVert[curG], curVert);
  }
  workgroupBarrier();

  // Pass 2: overflow-safe peak-scaled sum of squares into 8 per-thread registers
  var mySq = array<f32, 8>(0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0);
  for (var i = lane; i < params.numVerts; i = i + 256u) {
    let flags = bitcast<u32>(candPin[i].w);
    if ((flags & 1u) != 0u) { continue; }
    let g = (flags >> 1u) & 0x7fffu;
    let pk = bitcast<f32>(atomicLoad(&smSinglePeak[g]));
    let denom = select(1.0, pk, pk > 0.0);
    let s = rawGrad[i].xyz / denom;
    mySq[g] = mySq[g] + dot(s, s);
  }

  // Uniform per-group 256-thread tree reduction (100% deterministic, WGSL uniformity-safe)
  for (var g = 0u; g < params.numGroups; g = g + 1u) {
    smSingleTree[lane] = mySq[g];
    workgroupBarrier();
    if (lane < 128u) { smSingleTree[lane] = smSingleTree[lane] + smSingleTree[lane + 128u]; }
    workgroupBarrier();
    if (lane < 64u) { smSingleTree[lane] = smSingleTree[lane] + smSingleTree[lane + 64u]; }
    workgroupBarrier();
    if (lane < 32u) { smSingleTree[lane] = smSingleTree[lane] + smSingleTree[lane + 32u]; }
    workgroupBarrier();
    if (lane < 16u) { smSingleTree[lane] = smSingleTree[lane] + smSingleTree[lane + 16u]; }
    workgroupBarrier();
    if (lane < 8u) { smSingleTree[lane] = smSingleTree[lane] + smSingleTree[lane + 8u]; }
    workgroupBarrier();
    if (lane < 4u) { smSingleTree[lane] = smSingleTree[lane] + smSingleTree[lane + 4u]; }
    workgroupBarrier();
    if (lane < 2u) { smSingleTree[lane] = smSingleTree[lane] + smSingleTree[lane + 2u]; }
    workgroupBarrier();
    if (lane == 0u) {
      smSingleSumSq[g] = smSingleTree[0] + smSingleTree[1];
    }
    workgroupBarrier();
  }

  // Pass 3: finalize RMS + publish vertCount in groupStats[g*4+3] for nn_scale_head
  if (lane < params.numGroups) {
    let pk = bitcast<f32>(atomicLoad(&smSinglePeak[lane]));
    let sumSq = smSingleSumSq[lane];
    let freeCount = atomicLoad(&smSingleFree[lane]);
    let vertCount = atomicLoad(&smSingleVert[lane]);
    atomicStore(&groupStats[lane * 4u + 3u], vertCount);
    let count = max(f32(freeCount * 3u), 1.0);
    let meanSq = max(sumSq / count, F32_TINY);
    let rms = max(pk * sqrt(meanSq), F32_TINY);
    let prev = groupState[lane];
    groupState[lane] = vec4<f32>(prev.xyz, rms);
  }
}
`,io=`// Stage 2 of NeDO GNN (2D register-tiled 4x8 GEMM, 32 vertices/workgroup, FP32):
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
  let vBase = ty * 4u;
  let vid0 = baseVid + vBase;
  let c0 = tx * 2u;

  // 1. Load 9D soft-clipped features for 32 vertices (first 32 threads load 1 vertex each!)
  if (tid < 32u) {
    let vid = baseVid + tid;
    let fOff = tid * 9u;
    if (vid < params.numVerts) {
      let flags = bitcast<u32>(candPin[vid].w);
      let isPinned = (flags & 1u) != 0u;
      let g = (flags >> 1u) & 0x7fffu;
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
`,so=`// FP16-accelerated 2D register-tiled 4x12 Stage 2 (nn_encode) when \`shader-f16\` is supported.
// @workgroup_size(8, 16) = 128 threads, 64 vertices/workgroup, exact power-of-2 SIMDgroup alignment!
// Input feature extraction, SiLU, and LayerNorm stats stay strictly in FP32; hidden linear
// weights and activations use f16 for 2x bandwidth + 2x ALU throughput.
// Shared memory: sFeat[64*9] (2.3 KB) + sA[64*3] f16 (1.5 KB) + sW[12*25] f16 (2.4 KB)
//              + sRed[128] f32 (2.0 KB) = 8.2 KB <= 16 KB baseline!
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

var<workgroup> sFeat: array<f32, 576>;     // 64 verts x 9 features (2304 B)
var<workgroup> sA: array<vec4<f16>, 192>;  // 64 verts x 3 vec4<f16> (BK=12, 1536 B)
var<workgroup> sW: array<vec4<f16>, 300>;  // 12 K-rows x 25 vec4<f16> padded (2400 B)
var<workgroup> sRed: array<vec4<f32>, 128>;// 16 ty x 8 tx (2048 B)

fn soft_clip(x: f32) -> f32 {
  return 10.0 * tanh(clamp(x * 0.1, -20.0, 20.0));
}

fn silu4(x: vec4<f32>) -> vec4<f32> {
  return x / (vec4<f32>(1.0) + exp(-clamp(x, vec4<f32>(-40.0), vec4<f32>(40.0))));
}

fn reduce_mean_8_x4(tx: u32, ty: u32, v: vec4<f32>) -> vec4<f32> {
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
  let baseVid = (wgId.y * params.wgStride + wgId.x) * 64u;
  if (baseVid >= params.numVerts) { return; }
  let tx = lid.x; // 0..7  (3 vec4s = 12 channels)
  let ty = lid.y; // 0..15 (4 verts)
  let tid = ty * 8u + tx;
  let vBase = ty * 4u;
  let vid0 = baseVid + vBase;
  let c0 = tx * 3u;

  // 1. Load 9D soft-clipped features for 64 vertices (first 64 threads load 1 vertex each!)
  if (tid < 64u) {
    let vid = baseVid + tid;
    let fOff = tid * 9u;
    if (vid < params.numVerts) {
      let flags = bitcast<u32>(candPin[vid].w);
      let isPinned = (flags & 1u) != 0u;
      let g = (flags >> 1u) & 0x7fffu;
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
  // Cooperatively load W_ENC0_W (9 * 24 = 216 vec4<f16>) with 128 threads!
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
  var tA2 = b0A; var tB2 = b0B; var tC2 = b0C;
  var tA3 = b0A; var tB3 = b0B; var tC3 = b0C;
  let f0 = (vBase + 0u) * 9u;
  let f1 = (vBase + 1u) * 9u;
  let f2 = (vBase + 2u) * 9u;
  let f3 = (vBase + 3u) * 9u;
  for (var k = 0u; k < 9u; k = k + 1u) {
    let wA = vec4<f32>(sW[k * 25u + c0]);
    let wB = vec4<f32>(sW[k * 25u + c0 + 1u]);
    let wC = vec4<f32>(sW[k * 25u + c0 + 2u]);
    let x0 = vec4<f32>(sFeat[f0 + k]);
    let x1 = vec4<f32>(sFeat[f1 + k]);
    let x2 = vec4<f32>(sFeat[f2 + k]);
    let x3 = vec4<f32>(sFeat[f3 + k]);
    tA0 = fma(x0, wA, tA0); tB0 = fma(x0, wB, tB0); tC0 = fma(x0, wC, tC0);
    tA1 = fma(x1, wA, tA1); tB1 = fma(x1, wB, tB1); tC1 = fma(x1, wC, tC1);
    tA2 = fma(x2, wA, tA2); tB2 = fma(x2, wB, tB2); tC2 = fma(x2, wC, tC2);
    tA3 = fma(x3, wA, tA3); tB3 = fma(x3, wB, tB3); tC3 = fma(x3, wC, tC3);
  }
  let eA0 = vec4<f16>(silu4(tA0)); let eB0 = vec4<f16>(silu4(tB0)); let eC0 = vec4<f16>(silu4(tC0));
  let eA1 = vec4<f16>(silu4(tA1)); let eB1 = vec4<f16>(silu4(tB1)); let eC1 = vec4<f16>(silu4(tC1));
  let eA2 = vec4<f16>(silu4(tA2)); let eB2 = vec4<f16>(silu4(tB2)); let eC2 = vec4<f16>(silu4(tC2));
  let eA3 = vec4<f16>(silu4(tA3)); let eB3 = vec4<f16>(silu4(tB3)); let eC3 = vec4<f16>(silu4(tC3));
  workgroupBarrier();

  // 3. input_encoder.2: Linear(96 -> 96) -> h0 (2D-tiled 4x12 f16 GEMM, BK=12)
  let b2A = weights[WV_ENC2_B + c0];
  let b2B = weights[WV_ENC2_B + c0 + 1u];
  let b2C = weights[WV_ENC2_B + c0 + 2u];
  var mA0 = b2A; var mB0 = b2B; var mC0 = b2C;
  var mA1 = b2A; var mB1 = b2B; var mC1 = b2C;
  var mA2 = b2A; var mB2 = b2B; var mC2 = b2C;
  var mA3 = b2A; var mB3 = b2B; var mC3 = b2C;

  let dst0 = (tid / 24u) * 25u + (tid % 24u);
  let i1 = tid + 128u;
  let dst1 = (i1 / 24u) * 25u + (i1 % 24u);
  let i2 = tid + 256u;
  let dst2 = (i2 / 24u) * 25u + (i2 % 24u);

  for (var kb = 0u; kb < 8u; kb = kb + 1u) {
    if (tx == kb) {
      sA[(vBase + 0u) * 3u + 0u] = eA0; sA[(vBase + 0u) * 3u + 1u] = eB0; sA[(vBase + 0u) * 3u + 2u] = eC0;
      sA[(vBase + 1u) * 3u + 0u] = eA1; sA[(vBase + 1u) * 3u + 1u] = eB1; sA[(vBase + 1u) * 3u + 2u] = eC1;
      sA[(vBase + 2u) * 3u + 0u] = eA2; sA[(vBase + 2u) * 3u + 1u] = eB2; sA[(vBase + 2u) * 3u + 2u] = eC2;
      sA[(vBase + 3u) * 3u + 0u] = eA3; sA[(vBase + 3u) * 3u + 1u] = eB3; sA[(vBase + 3u) * 3u + 2u] = eC3;
    }
    let wOff = WV_ENC2_W + kb * 288u;
    sW[dst0] = weights[wOff + tid];
    sW[dst1] = weights[wOff + i1];
    if (tid < 32u) { sW[dst2] = weights[wOff + i2]; }
    workgroupBarrier();

    for (var col = 0u; col < 3u; col = col + 1u) {
      let x0 = sA[(vBase + 0u) * 3u + col];
      let x1 = sA[(vBase + 1u) * 3u + col];
      let x2 = sA[(vBase + 2u) * 3u + col];
      let x3 = sA[(vBase + 3u) * 3u + col];
      let kr = col * 4u;
      {
        let wA = sW[(kr + 0u) * 25u + c0]; let wB = sW[(kr + 0u) * 25u + c0 + 1u]; let wC = sW[(kr + 0u) * 25u + c0 + 2u];
        mA0 = fma(vec4<f16>(x0.x), wA, mA0); mB0 = fma(vec4<f16>(x0.x), wB, mB0); mC0 = fma(vec4<f16>(x0.x), wC, mC0);
        mA1 = fma(vec4<f16>(x1.x), wA, mA1); mB1 = fma(vec4<f16>(x1.x), wB, mB1); mC1 = fma(vec4<f16>(x1.x), wC, mC1);
        mA2 = fma(vec4<f16>(x2.x), wA, mA2); mB2 = fma(vec4<f16>(x2.x), wB, mB2); mC2 = fma(vec4<f16>(x2.x), wC, mC2);
        mA3 = fma(vec4<f16>(x3.x), wA, mA3); mB3 = fma(vec4<f16>(x3.x), wB, mB3); mC3 = fma(vec4<f16>(x3.x), wC, mC3);
      }
      {
        let wA = sW[(kr + 1u) * 25u + c0]; let wB = sW[(kr + 1u) * 25u + c0 + 1u]; let wC = sW[(kr + 1u) * 25u + c0 + 2u];
        mA0 = fma(vec4<f16>(x0.y), wA, mA0); mB0 = fma(vec4<f16>(x0.y), wB, mB0); mC0 = fma(vec4<f16>(x0.y), wC, mC0);
        mA1 = fma(vec4<f16>(x1.y), wA, mA1); mB1 = fma(vec4<f16>(x1.y), wB, mB1); mC1 = fma(vec4<f16>(x1.y), wC, mC1);
        mA2 = fma(vec4<f16>(x2.y), wA, mA2); mB2 = fma(vec4<f16>(x2.y), wB, mB2); mC2 = fma(vec4<f16>(x2.y), wC, mC2);
        mA3 = fma(vec4<f16>(x3.y), wA, mA3); mB3 = fma(vec4<f16>(x3.y), wB, mB3); mC3 = fma(vec4<f16>(x3.y), wC, mC3);
      }
      {
        let wA = sW[(kr + 2u) * 25u + c0]; let wB = sW[(kr + 2u) * 25u + c0 + 1u]; let wC = sW[(kr + 2u) * 25u + c0 + 2u];
        mA0 = fma(vec4<f16>(x0.z), wA, mA0); mB0 = fma(vec4<f16>(x0.z), wB, mB0); mC0 = fma(vec4<f16>(x0.z), wC, mC0);
        mA1 = fma(vec4<f16>(x1.z), wA, mA1); mB1 = fma(vec4<f16>(x1.z), wB, mB1); mC1 = fma(vec4<f16>(x1.z), wC, mC1);
        mA2 = fma(vec4<f16>(x2.z), wA, mA2); mB2 = fma(vec4<f16>(x2.z), wB, mB2); mC2 = fma(vec4<f16>(x2.z), wC, mC2);
        mA3 = fma(vec4<f16>(x3.z), wA, mA3); mB3 = fma(vec4<f16>(x3.z), wB, mB3); mC3 = fma(vec4<f16>(x3.z), wC, mC3);
      }
      {
        let wA = sW[(kr + 3u) * 25u + c0]; let wB = sW[(kr + 3u) * 25u + c0 + 1u]; let wC = sW[(kr + 3u) * 25u + c0 + 2u];
        mA0 = fma(vec4<f16>(x0.w), wA, mA0); mB0 = fma(vec4<f16>(x0.w), wB, mB0); mC0 = fma(vec4<f16>(x0.w), wC, mC0);
        mA1 = fma(vec4<f16>(x1.w), wA, mA1); mB1 = fma(vec4<f16>(x1.w), wB, mB1); mC1 = fma(vec4<f16>(x1.w), wC, mC1);
        mA2 = fma(vec4<f16>(x2.w), wA, mA2); mB2 = fma(vec4<f16>(x2.w), wB, mB2); mC2 = fma(vec4<f16>(x2.w), wC, mC2);
        mA3 = fma(vec4<f16>(x3.w), wA, mA3); mB3 = fma(vec4<f16>(x3.w), wB, mB3); mC3 = fma(vec4<f16>(x3.w), wC, mC3);
      }
    }
    workgroupBarrier();
  }

  // 4. blocks.0.norm1: LayerNorm(h0) strictly in FP32 -> store h0 & v as vec4<f16>
  let hA0 = vec4<f32>(mA0); let hB0 = vec4<f32>(mB0); let hC0 = vec4<f32>(mC0);
  let hA1 = vec4<f32>(mA1); let hB1 = vec4<f32>(mB1); let hC1 = vec4<f32>(mC1);
  let hA2 = vec4<f32>(mA2); let hB2 = vec4<f32>(mB2); let hC2 = vec4<f32>(mC2);
  let hA3 = vec4<f32>(mA3); let hB3 = vec4<f32>(mB3); let hC3 = vec4<f32>(mC3);

  let ones = vec4<f32>(1.0);
  let mean = reduce_mean_8_x4(tx, ty, vec4<f32>(
    dot(hA0 + hB0 + hC0, ones), dot(hA1 + hB1 + hC1, ones),
    dot(hA2 + hB2 + hC2, ones), dot(hA3 + hB3 + hC3, ones),
  ));
  let dA0 = hA0 - mean.x; let dB0 = hB0 - mean.x; let dC0 = hC0 - mean.x;
  let dA1 = hA1 - mean.y; let dB1 = hB1 - mean.y; let dC1 = hC1 - mean.y;
  let dA2 = hA2 - mean.z; let dB2 = hB2 - mean.z; let dC2 = hC2 - mean.z;
  let dA3 = hA3 - mean.w; let dB3 = hB3 - mean.w; let dC3 = hC3 - mean.w;
  let variance = reduce_mean_8_x4(tx, ty, vec4<f32>(
    dot(dA0, dA0) + dot(dB0, dB0) + dot(dC0, dC0),
    dot(dA1, dA1) + dot(dB1, dB1) + dot(dC1, dC1),
    dot(dA2, dA2) + dot(dB2, dB2) + dot(dC2, dC2),
    dot(dA3, dA3) + dot(dB3, dB3) + dot(dC3, dC3),
  ));
  let inv = inverseSqrt(variance + vec4<f32>(LN_EPS));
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
  if (vid0 + 2u < params.numVerts) {
    let o = (vid0 + 2u) * 24u + c0;
    h0AndV[o] = mA2; h0AndV[o + 1u] = mB2; h0AndV[o + 2u] = mC2;
    h0AndV[vBufBase + o] = vec4<f16>(dA2 * inv.z * nwA + nbA);
    h0AndV[vBufBase + o + 1u] = vec4<f16>(dB2 * inv.z * nwB + nbB);
    h0AndV[vBufBase + o + 2u] = vec4<f16>(dC2 * inv.z * nwC + nbC);
  }
  if (vid0 + 3u < params.numVerts) {
    let o = (vid0 + 3u) * 24u + c0;
    h0AndV[o] = mA3; h0AndV[o + 1u] = mB3; h0AndV[o + 2u] = mC3;
    h0AndV[vBufBase + o] = vec4<f16>(dA3 * inv.w * nwA + nbA);
    h0AndV[vBufBase + o + 1u] = vec4<f16>(dB3 * inv.w * nwB + nbB);
    h0AndV[vBufBase + o + 2u] = vec4<f16>(dC3 * inv.w * nwC + nbC);
  }
}
`,oo=`// Stage 3 of NeDO GNN (2D register-tiled 4x8 GEMM, 32 vertices/workgroup, FP32):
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

  // 6. Coalesced striped group pool (unrolled \u2014 zero local array spills, 1 atomic per 32 verts!)
  let g0 = (bitcast<u32>(candPin[baseVid].w) >> 1u) & 0x7fffu;
  let bucket = (baseVid >> 5u) % params.poolBuckets;
  var sumA = vec4<f32>(0.0);
  var sumB = vec4<f32>(0.0);
  if (vid0 + 0u < params.numVerts) {
    let g = (bitcast<u32>(candPin[vid0 + 0u].w) >> 1u) & 0x7fffu;
    if (g == g0) { sumA = sumA + z.a0; sumB = sumB + z.b0; }
    else {
      let bIdx = (g * params.poolBuckets + bucket) * 96u + c0 * 4u;
      atomic_add_pool(bIdx + 0u, z.a0.x); atomic_add_pool(bIdx + 1u, z.a0.y); atomic_add_pool(bIdx + 2u, z.a0.z); atomic_add_pool(bIdx + 3u, z.a0.w);
      atomic_add_pool(bIdx + 4u, z.b0.x); atomic_add_pool(bIdx + 5u, z.b0.y); atomic_add_pool(bIdx + 6u, z.b0.z); atomic_add_pool(bIdx + 7u, z.b0.w);
    }
  }
  if (vid0 + 1u < params.numVerts) {
    let g = (bitcast<u32>(candPin[vid0 + 1u].w) >> 1u) & 0x7fffu;
    if (g == g0) { sumA = sumA + z.a1; sumB = sumB + z.b1; }
    else {
      let bIdx = (g * params.poolBuckets + bucket) * 96u + c0 * 4u;
      atomic_add_pool(bIdx + 0u, z.a1.x); atomic_add_pool(bIdx + 1u, z.a1.y); atomic_add_pool(bIdx + 2u, z.a1.z); atomic_add_pool(bIdx + 3u, z.a1.w);
      atomic_add_pool(bIdx + 4u, z.b1.x); atomic_add_pool(bIdx + 5u, z.b1.y); atomic_add_pool(bIdx + 6u, z.b1.z); atomic_add_pool(bIdx + 7u, z.b1.w);
    }
  }
  if (vid0 + 2u < params.numVerts) {
    let g = (bitcast<u32>(candPin[vid0 + 2u].w) >> 1u) & 0x7fffu;
    if (g == g0) { sumA = sumA + z.a2; sumB = sumB + z.b2; }
    else {
      let bIdx = (g * params.poolBuckets + bucket) * 96u + c0 * 4u;
      atomic_add_pool(bIdx + 0u, z.a2.x); atomic_add_pool(bIdx + 1u, z.a2.y); atomic_add_pool(bIdx + 2u, z.a2.z); atomic_add_pool(bIdx + 3u, z.a2.w);
      atomic_add_pool(bIdx + 4u, z.b2.x); atomic_add_pool(bIdx + 5u, z.b2.y); atomic_add_pool(bIdx + 6u, z.b2.z); atomic_add_pool(bIdx + 7u, z.b2.w);
    }
  }
  if (vid0 + 3u < params.numVerts) {
    let g = (bitcast<u32>(candPin[vid0 + 3u].w) >> 1u) & 0x7fffu;
    if (g == g0) { sumA = sumA + z.a3; sumB = sumB + z.b3; }
    else {
      let bIdx = (g * params.poolBuckets + bucket) * 96u + c0 * 4u;
      atomic_add_pool(bIdx + 0u, z.a3.x); atomic_add_pool(bIdx + 1u, z.a3.y); atomic_add_pool(bIdx + 2u, z.a3.z); atomic_add_pool(bIdx + 3u, z.a3.w);
      atomic_add_pool(bIdx + 4u, z.b3.x); atomic_add_pool(bIdx + 5u, z.b3.y); atomic_add_pool(bIdx + 6u, z.b3.z); atomic_add_pool(bIdx + 7u, z.b3.w);
    }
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
`,lo=`// FP16-accelerated 2D register-tiled 4x12 Stage 3 (nn_update) when \`shader-f16\` is supported.
// @workgroup_size(8, 16) = 128 threads, 64 vertices/workgroup, exact power-of-2 SIMDgroup alignment!
// Weights and hidden linear activations use f16 (2x bandwidth + 2x ALU throughput);
// LayerNorm stats, residual accumulation, GELU, SiLU, group pooling, and direction head output stay strictly FP32.
// Shared memory: sA[64*3] f16 (1.5 KB) + sW[12*25] f16 (2.4 KB) + sRed[384] f32 (6.1 KB) = 10.0 KB <= 16 KB!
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

var<workgroup> sA: array<vec4<f16>, 192>;  // 64 verts x 3 vec4<f16> (BK=12, 1536 B)
var<workgroup> sW: array<vec4<f16>, 300>;  // 12 K-rows x 25 vec4<f16> padded (2400 B)
var<workgroup> sRed: array<vec4<f32>, 384>;// FP32 scratch for LN, pool, and dir2 (6144 B)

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

struct M4x12H {
  a0: vec4<f16>, b0: vec4<f16>, c0: vec4<f16>,
  a1: vec4<f16>, b1: vec4<f16>, c1: vec4<f16>,
  a2: vec4<f16>, b2: vec4<f16>, c2: vec4<f16>,
  a3: vec4<f16>, b3: vec4<f16>, c3: vec4<f16>,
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

fn reduce_mean_8_x4(tx: u32, ty: u32, v: vec4<f32>) -> vec4<f32> {
  let r = ty * 8u;
  sRed[r + tx] = v;
  workgroupBarrier();
  let sum = sRed[r] + sRed[r + 1u] + sRed[r + 2u] + sRed[r + 3u]
          + sRed[r + 4u] + sRed[r + 5u] + sRed[r + 6u] + sRed[r + 7u];
  workgroupBarrier();
  return sum * (1.0 / 96.0);
}

fn gemm_96x96(
  tx: u32, ty: u32, tid: u32, wVecBase: u32, inp: M4x12H,
  bA: vec4<f16>, bB: vec4<f16>, bC: vec4<f16>,
) -> M4x12H {
  var a0 = bA; var b0 = bB; var c0v = bC;
  var a1 = bA; var b1 = bB; var c1v = bC;
  var a2 = bA; var b2 = bB; var c2v = bC;
  var a3 = bA; var b3 = bB; var c3v = bC;
  let vBase = ty * 4u;
  let col0 = tx * 3u;
  let dst0 = (tid / 24u) * 25u + (tid % 24u);
  let i1 = tid + 128u;
  let dst1 = (i1 / 24u) * 25u + (i1 % 24u);
  let i2 = tid + 256u;
  let dst2 = (i2 / 24u) * 25u + (i2 % 24u);

  for (var kb = 0u; kb < 8u; kb = kb + 1u) {
    if (tx == kb) {
      sA[(vBase + 0u) * 3u + 0u] = inp.a0; sA[(vBase + 0u) * 3u + 1u] = inp.b0; sA[(vBase + 0u) * 3u + 2u] = inp.c0;
      sA[(vBase + 1u) * 3u + 0u] = inp.a1; sA[(vBase + 1u) * 3u + 1u] = inp.b1; sA[(vBase + 1u) * 3u + 2u] = inp.c1;
      sA[(vBase + 2u) * 3u + 0u] = inp.a2; sA[(vBase + 2u) * 3u + 1u] = inp.b2; sA[(vBase + 2u) * 3u + 2u] = inp.c2;
      sA[(vBase + 3u) * 3u + 0u] = inp.a3; sA[(vBase + 3u) * 3u + 1u] = inp.b3; sA[(vBase + 3u) * 3u + 2u] = inp.c3;
    }
    let wOff = wVecBase + kb * 288u;
    sW[dst0] = weights[wOff + tid];
    sW[dst1] = weights[wOff + i1];
    if (tid < 32u) { sW[dst2] = weights[wOff + i2]; }
    workgroupBarrier();

    for (var col = 0u; col < 3u; col = col + 1u) {
      let x0 = sA[(vBase + 0u) * 3u + col];
      let x1 = sA[(vBase + 1u) * 3u + col];
      let x2 = sA[(vBase + 2u) * 3u + col];
      let x3 = sA[(vBase + 3u) * 3u + col];
      let kr = col * 4u;
      {
        let wA = sW[(kr + 0u) * 25u + col0]; let wB = sW[(kr + 0u) * 25u + col0 + 1u]; let wC = sW[(kr + 0u) * 25u + col0 + 2u];
        a0 = fma(vec4<f16>(x0.x), wA, a0); b0 = fma(vec4<f16>(x0.x), wB, b0); c0v = fma(vec4<f16>(x0.x), wC, c0v);
        a1 = fma(vec4<f16>(x1.x), wA, a1); b1 = fma(vec4<f16>(x1.x), wB, b1); c1v = fma(vec4<f16>(x1.x), wC, c1v);
        a2 = fma(vec4<f16>(x2.x), wA, a2); b2 = fma(vec4<f16>(x2.x), wB, b2); c2v = fma(vec4<f16>(x2.x), wC, c2v);
        a3 = fma(vec4<f16>(x3.x), wA, a3); b3 = fma(vec4<f16>(x3.x), wB, b3); c3v = fma(vec4<f16>(x3.x), wC, c3v);
      }
      {
        let wA = sW[(kr + 1u) * 25u + col0]; let wB = sW[(kr + 1u) * 25u + col0 + 1u]; let wC = sW[(kr + 1u) * 25u + col0 + 2u];
        a0 = fma(vec4<f16>(x0.y), wA, a0); b0 = fma(vec4<f16>(x0.y), wB, b0); c0v = fma(vec4<f16>(x0.y), wC, c0v);
        a1 = fma(vec4<f16>(x1.y), wA, a1); b1 = fma(vec4<f16>(x1.y), wB, b1); c1v = fma(vec4<f16>(x1.y), wC, c1v);
        a2 = fma(vec4<f16>(x2.y), wA, a2); b2 = fma(vec4<f16>(x2.y), wB, b2); c2v = fma(vec4<f16>(x2.y), wC, c2v);
        a3 = fma(vec4<f16>(x3.y), wA, a3); b3 = fma(vec4<f16>(x3.y), wB, b3); c3v = fma(vec4<f16>(x3.y), wC, c3v);
      }
      {
        let wA = sW[(kr + 2u) * 25u + col0]; let wB = sW[(kr + 2u) * 25u + col0 + 1u]; let wC = sW[(kr + 2u) * 25u + col0 + 2u];
        a0 = fma(vec4<f16>(x0.z), wA, a0); b0 = fma(vec4<f16>(x0.z), wB, b0); c0v = fma(vec4<f16>(x0.z), wC, c0v);
        a1 = fma(vec4<f16>(x1.z), wA, a1); b1 = fma(vec4<f16>(x1.z), wB, b1); c1v = fma(vec4<f16>(x1.z), wC, c1v);
        a2 = fma(vec4<f16>(x2.z), wA, a2); b2 = fma(vec4<f16>(x2.z), wB, b2); c2v = fma(vec4<f16>(x2.z), wC, c2v);
        a3 = fma(vec4<f16>(x3.z), wA, a3); b3 = fma(vec4<f16>(x3.z), wB, b3); c3v = fma(vec4<f16>(x3.z), wC, c3v);
      }
      {
        let wA = sW[(kr + 3u) * 25u + col0]; let wB = sW[(kr + 3u) * 25u + col0 + 1u]; let wC = sW[(kr + 3u) * 25u + col0 + 2u];
        a0 = fma(vec4<f16>(x0.w), wA, a0); b0 = fma(vec4<f16>(x0.w), wB, b0); c0v = fma(vec4<f16>(x0.w), wC, c0v);
        a1 = fma(vec4<f16>(x1.w), wA, a1); b1 = fma(vec4<f16>(x1.w), wB, b1); c1v = fma(vec4<f16>(x1.w), wC, c1v);
        a2 = fma(vec4<f16>(x2.w), wA, a2); b2 = fma(vec4<f16>(x2.w), wB, b2); c2v = fma(vec4<f16>(x2.w), wC, c2v);
        a3 = fma(vec4<f16>(x3.w), wA, a3); b3 = fma(vec4<f16>(x3.w), wB, b3); c3v = fma(vec4<f16>(x3.w), wC, c3v);
      }
    }
    workgroupBarrier();
  }
  return M4x12H(a0, b0, c0v, a1, b1, c1v, a2, b2, c2v, a3, b3, c3v);
}

@compute @workgroup_size(8, 16)
fn nn_update(
  @builtin(workgroup_id) wgId: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let baseVid = (wgId.y * params.wgStride + wgId.x) * 64u;
  if (baseVid >= params.numVerts) { return; }
  let tx = lid.x; // 0..7
  let ty = lid.y; // 0..15
  let tid = ty * 8u + tx;
  let vid0 = baseVid + ty * 4u;
  let c0 = tx * 3u;
  let vBase = params.numVerts * 24u;

  // 1. Neighbor mean aggregation for 64 vertices
  let nb0 = agg_nbr12(vid0 + 0u, c0, vBase);
  let nb1 = agg_nbr12(vid0 + 1u, c0, vBase);
  let nb2 = agg_nbr12(vid0 + 2u, c0, vBase);
  let nb3 = agg_nbr12(vid0 + 3u, c0, vBase);
  let nbr = M4x12H(
    nb0[0], nb0[1], nb0[2], nb1[0], nb1[1], nb1[2],
    nb2[0], nb2[1], nb2[2], nb3[0], nb3[1], nb3[2],
  );

  // 2. r = h0 + projection(mean) (residual addition strictly in FP32)
  let pOut = gemm_96x96(
    tx, ty, tid, WV_PROJ_W, nbr,
    weights[WV_PROJ_B + c0], weights[WV_PROJ_B + c0 + 1u], weights[WV_PROJ_B + c0 + 2u],
  );
  var rA0 = vec4<f32>(pOut.a0); var rB0 = vec4<f32>(pOut.b0); var rC0 = vec4<f32>(pOut.c0);
  var rA1 = vec4<f32>(pOut.a1); var rB1 = vec4<f32>(pOut.b1); var rC1 = vec4<f32>(pOut.c1);
  var rA2 = vec4<f32>(pOut.a2); var rB2 = vec4<f32>(pOut.b2); var rC2 = vec4<f32>(pOut.c2);
  var rA3 = vec4<f32>(pOut.a3); var rB3 = vec4<f32>(pOut.b3); var rC3 = vec4<f32>(pOut.c3);
  if (vid0 + 0u < params.numVerts) { let o = (vid0 + 0u) * 24u + c0; rA0 = rA0 + vec4<f32>(h0AndV[o]); rB0 = rB0 + vec4<f32>(h0AndV[o + 1u]); rC0 = rC0 + vec4<f32>(h0AndV[o + 2u]); }
  if (vid0 + 1u < params.numVerts) { let o = (vid0 + 1u) * 24u + c0; rA1 = rA1 + vec4<f32>(h0AndV[o]); rB1 = rB1 + vec4<f32>(h0AndV[o + 1u]); rC1 = rC1 + vec4<f32>(h0AndV[o + 2u]); }
  if (vid0 + 2u < params.numVerts) { let o = (vid0 + 2u) * 24u + c0; rA2 = rA2 + vec4<f32>(h0AndV[o]); rB2 = rB2 + vec4<f32>(h0AndV[o + 1u]); rC2 = rC2 + vec4<f32>(h0AndV[o + 2u]); }
  if (vid0 + 3u < params.numVerts) { let o = (vid0 + 3u) * 24u + c0; rA3 = rA3 + vec4<f32>(h0AndV[o]); rB3 = rB3 + vec4<f32>(h0AndV[o + 1u]); rC3 = rC3 + vec4<f32>(h0AndV[o + 2u]); }

  // 3. norm2(r) strictly in FP32 -> n2 (f16)
  let ones = vec4<f32>(1.0);
  let meanR = reduce_mean_8_x4(tx, ty, vec4<f32>(
    dot(rA0 + rB0 + rC0, ones), dot(rA1 + rB1 + rC1, ones),
    dot(rA2 + rB2 + rC2, ones), dot(rA3 + rB3 + rC3, ones),
  ));
  let da0 = rA0 - meanR.x; let db0 = rB0 - meanR.x; let dc0 = rC0 - meanR.x;
  let da1 = rA1 - meanR.y; let db1 = rB1 - meanR.y; let dc1 = rC1 - meanR.y;
  let da2 = rA2 - meanR.z; let db2 = rB2 - meanR.z; let dc2 = rC2 - meanR.z;
  let da3 = rA3 - meanR.w; let db3 = rB3 - meanR.w; let dc3 = rC3 - meanR.w;
  let varR = reduce_mean_8_x4(tx, ty, vec4<f32>(
    dot(da0, da0) + dot(db0, db0) + dot(dc0, dc0),
    dot(da1, da1) + dot(db1, db1) + dot(dc1, dc1),
    dot(da2, da2) + dot(db2, db2) + dot(dc2, dc2),
    dot(da3, da3) + dot(db3, db3) + dot(dc3, dc3),
  ));
  let iR = inverseSqrt(varR + vec4<f32>(LN_EPS));
  let nwA = vec4<f32>(weights[WV_NORM2_W + c0]); let nbA = vec4<f32>(weights[WV_NORM2_B + c0]);
  let nwB = vec4<f32>(weights[WV_NORM2_W + c0 + 1u]); let nbB = vec4<f32>(weights[WV_NORM2_B + c0 + 1u]);
  let nwC = vec4<f32>(weights[WV_NORM2_W + c0 + 2u]); let nbC = vec4<f32>(weights[WV_NORM2_B + c0 + 2u]);
  let n2 = M4x12H(
    vec4<f16>(da0 * iR.x * nwA + nbA), vec4<f16>(db0 * iR.x * nwB + nbB), vec4<f16>(dc0 * iR.x * nwC + nbC),
    vec4<f16>(da1 * iR.y * nwA + nbA), vec4<f16>(db1 * iR.y * nwB + nbB), vec4<f16>(dc1 * iR.y * nwC + nbC),
    vec4<f16>(da2 * iR.z * nwA + nbA), vec4<f16>(db2 * iR.z * nwB + nbB), vec4<f16>(dc2 * iR.z * nwC + nbC),
    vec4<f16>(da3 * iR.w * nwA + nbA), vec4<f16>(db3 * iR.w * nwB + nbB), vec4<f16>(dc3 * iR.w * nwC + nbC),
  );

  // 4. MLP: Linear(96->384, GELU) -> Linear(384->96) + r (FP32 residual accumulation!)
  let bmA = vec4<f32>(weights[WV_MLP2_B + c0]);
  let bmB = vec4<f32>(weights[WV_MLP2_B + c0 + 1u]);
  let bmC = vec4<f32>(weights[WV_MLP2_B + c0 + 2u]);
  rA0 = rA0 + bmA; rB0 = rB0 + bmB; rC0 = rC0 + bmC;
  rA1 = rA1 + bmA; rB1 = rB1 + bmB; rC1 = rC1 + bmC;
  rA2 = rA2 + bmA; rB2 = rB2 + bmB; rC2 = rC2 + bmC;
  rA3 = rA3 + bmA; rB3 = rB3 + bmB; rC3 = rC3 + bmC;
  let zeroH = vec4<f16>(0.0h);
  for (var slice = 0u; slice < 4u; slice = slice + 1u) {
    let h = gemm_96x96(
      tx, ty, tid, WV_MLP0_W + slice * 96u * 24u, n2,
      weights[WV_MLP0_B + slice * 24u + c0],
      weights[WV_MLP0_B + slice * 24u + c0 + 1u],
      weights[WV_MLP0_B + slice * 24u + c0 + 2u],
    );
    let hAct = M4x12H(
      vec4<f16>(gelu_exact4(vec4<f32>(h.a0))), vec4<f16>(gelu_exact4(vec4<f32>(h.b0))), vec4<f16>(gelu_exact4(vec4<f32>(h.c0))),
      vec4<f16>(gelu_exact4(vec4<f32>(h.a1))), vec4<f16>(gelu_exact4(vec4<f32>(h.b1))), vec4<f16>(gelu_exact4(vec4<f32>(h.c1))),
      vec4<f16>(gelu_exact4(vec4<f32>(h.a2))), vec4<f16>(gelu_exact4(vec4<f32>(h.b2))), vec4<f16>(gelu_exact4(vec4<f32>(h.c2))),
      vec4<f16>(gelu_exact4(vec4<f32>(h.a3))), vec4<f16>(gelu_exact4(vec4<f32>(h.b3))), vec4<f16>(gelu_exact4(vec4<f32>(h.c3))),
    );
    let m = gemm_96x96(tx, ty, tid, WV_MLP2_W + slice * 96u * 24u, hAct, zeroH, zeroH, zeroH);
    rA0 = rA0 + vec4<f32>(m.a0); rB0 = rB0 + vec4<f32>(m.b0); rC0 = rC0 + vec4<f32>(m.c0);
    rA1 = rA1 + vec4<f32>(m.a1); rB1 = rB1 + vec4<f32>(m.b1); rC1 = rC1 + vec4<f32>(m.c1);
    rA2 = rA2 + vec4<f32>(m.a2); rB2 = rB2 + vec4<f32>(m.b2); rC2 = rC2 + vec4<f32>(m.c2);
    rA3 = rA3 + vec4<f32>(m.a3); rB3 = rB3 + vec4<f32>(m.b3); rC3 = rC3 + vec4<f32>(m.c3);
  }

  // 5. output_norm(x) strictly in FP32 -> z
  let meanX = reduce_mean_8_x4(tx, ty, vec4<f32>(
    dot(rA0 + rB0 + rC0, ones), dot(rA1 + rB1 + rC1, ones),
    dot(rA2 + rB2 + rC2, ones), dot(rA3 + rB3 + rC3, ones),
  ));
  let xa0 = rA0 - meanX.x; let xb0 = rB0 - meanX.x; let xc0 = rC0 - meanX.x;
  let xa1 = rA1 - meanX.y; let xb1 = rB1 - meanX.y; let xc1 = rC1 - meanX.y;
  let xa2 = rA2 - meanX.z; let xb2 = rB2 - meanX.z; let xc2 = rC2 - meanX.z;
  let xa3 = rA3 - meanX.w; let xb3 = rB3 - meanX.w; let xc3 = rC3 - meanX.w;
  let varX = reduce_mean_8_x4(tx, ty, vec4<f32>(
    dot(xa0, xa0) + dot(xb0, xb0) + dot(xc0, xc0),
    dot(xa1, xa1) + dot(xb1, xb1) + dot(xc1, xc1),
    dot(xa2, xa2) + dot(xb2, xb2) + dot(xc2, xc2),
    dot(xa3, xa3) + dot(xb3, xb3) + dot(xc3, xc3),
  ));
  let iX = inverseSqrt(varX + vec4<f32>(LN_EPS));
  let owA = vec4<f32>(weights[WV_OUTNORM_W + c0]); let obA = vec4<f32>(weights[WV_OUTNORM_B + c0]);
  let owB = vec4<f32>(weights[WV_OUTNORM_W + c0 + 1u]); let obB = vec4<f32>(weights[WV_OUTNORM_B + c0 + 1u]);
  let owC = vec4<f32>(weights[WV_OUTNORM_W + c0 + 2u]); let obC = vec4<f32>(weights[WV_OUTNORM_B + c0 + 2u]);
  let zA0 = xa0 * iX.x * owA + obA; let zB0 = xb0 * iX.x * owB + obB; let zC0 = xc0 * iX.x * owC + obC;
  let zA1 = xa1 * iX.y * owA + obA; let zB1 = xb1 * iX.y * owB + obB; let zC1 = xc1 * iX.y * owC + obC;
  let zA2 = xa2 * iX.z * owA + obA; let zB2 = xb2 * iX.z * owB + obB; let zC2 = xc2 * iX.z * owC + obC;
  let zA3 = xa3 * iX.w * owA + obA; let zB3 = xb3 * iX.w * owB + obB; let zC3 = xc3 * iX.w * owC + obC;

  // 6. Coalesced striped group pool (unrolled \u2014 zero local array spills, 1 atomic per 64 verts!)
  let g0 = (bitcast<u32>(candPin[baseVid].w) >> 1u) & 0x7fffu;
  let bucket = (baseVid >> 6u) % params.poolBuckets;
  var sumA = vec4<f32>(0.0);
  var sumB = vec4<f32>(0.0);
  var sumC = vec4<f32>(0.0);
  if (vid0 + 0u < params.numVerts) {
    let g = (bitcast<u32>(candPin[vid0 + 0u].w) >> 1u) & 0x7fffu;
    if (g == g0) { sumA = sumA + zA0; sumB = sumB + zB0; sumC = sumC + zC0; }
    else {
      let bIdx = (g * params.poolBuckets + bucket) * 96u + c0 * 4u;
      atomic_add_pool(bIdx + 0u, zA0.x); atomic_add_pool(bIdx + 1u, zA0.y); atomic_add_pool(bIdx + 2u, zA0.z); atomic_add_pool(bIdx + 3u, zA0.w);
      atomic_add_pool(bIdx + 4u, zB0.x); atomic_add_pool(bIdx + 5u, zB0.y); atomic_add_pool(bIdx + 6u, zB0.z); atomic_add_pool(bIdx + 7u, zB0.w);
      atomic_add_pool(bIdx + 8u, zC0.x); atomic_add_pool(bIdx + 9u, zC0.y); atomic_add_pool(bIdx + 10u, zC0.z); atomic_add_pool(bIdx + 11u, zC0.w);
    }
  }
  if (vid0 + 1u < params.numVerts) {
    let g = (bitcast<u32>(candPin[vid0 + 1u].w) >> 1u) & 0x7fffu;
    if (g == g0) { sumA = sumA + zA1; sumB = sumB + zB1; sumC = sumC + zC1; }
    else {
      let bIdx = (g * params.poolBuckets + bucket) * 96u + c0 * 4u;
      atomic_add_pool(bIdx + 0u, zA1.x); atomic_add_pool(bIdx + 1u, zA1.y); atomic_add_pool(bIdx + 2u, zA1.z); atomic_add_pool(bIdx + 3u, zA1.w);
      atomic_add_pool(bIdx + 4u, zB1.x); atomic_add_pool(bIdx + 5u, zB1.y); atomic_add_pool(bIdx + 6u, zB1.z); atomic_add_pool(bIdx + 7u, zB1.w);
      atomic_add_pool(bIdx + 8u, zC1.x); atomic_add_pool(bIdx + 9u, zC1.y); atomic_add_pool(bIdx + 10u, zC1.z); atomic_add_pool(bIdx + 11u, zC1.w);
    }
  }
  if (vid0 + 2u < params.numVerts) {
    let g = (bitcast<u32>(candPin[vid0 + 2u].w) >> 1u) & 0x7fffu;
    if (g == g0) { sumA = sumA + zA2; sumB = sumB + zB2; sumC = sumC + zC2; }
    else {
      let bIdx = (g * params.poolBuckets + bucket) * 96u + c0 * 4u;
      atomic_add_pool(bIdx + 0u, zA2.x); atomic_add_pool(bIdx + 1u, zA2.y); atomic_add_pool(bIdx + 2u, zA2.z); atomic_add_pool(bIdx + 3u, zA2.w);
      atomic_add_pool(bIdx + 4u, zB2.x); atomic_add_pool(bIdx + 5u, zB2.y); atomic_add_pool(bIdx + 6u, zB2.z); atomic_add_pool(bIdx + 7u, zB2.w);
      atomic_add_pool(bIdx + 8u, zC2.x); atomic_add_pool(bIdx + 9u, zC2.y); atomic_add_pool(bIdx + 10u, zC2.z); atomic_add_pool(bIdx + 11u, zC2.w);
    }
  }
  if (vid0 + 3u < params.numVerts) {
    let g = (bitcast<u32>(candPin[vid0 + 3u].w) >> 1u) & 0x7fffu;
    if (g == g0) { sumA = sumA + zA3; sumB = sumB + zB3; sumC = sumC + zC3; }
    else {
      let bIdx = (g * params.poolBuckets + bucket) * 96u + c0 * 4u;
      atomic_add_pool(bIdx + 0u, zA3.x); atomic_add_pool(bIdx + 1u, zA3.y); atomic_add_pool(bIdx + 2u, zA3.z); atomic_add_pool(bIdx + 3u, zA3.w);
      atomic_add_pool(bIdx + 4u, zB3.x); atomic_add_pool(bIdx + 5u, zB3.y); atomic_add_pool(bIdx + 6u, zB3.z); atomic_add_pool(bIdx + 7u, zB3.w);
      atomic_add_pool(bIdx + 8u, zC3.x); atomic_add_pool(bIdx + 9u, zC3.y); atomic_add_pool(bIdx + 10u, zC3.z); atomic_add_pool(bIdx + 11u, zC3.w);
    }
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

  // 7. direction_head: Linear(96->96, SiLU) -> Linear(96->3, tanh) (final projection in FP32)
  let zMat = M4x12H(
    vec4<f16>(zA0), vec4<f16>(zB0), vec4<f16>(zC0),
    vec4<f16>(zA1), vec4<f16>(zB1), vec4<f16>(zC1),
    vec4<f16>(zA2), vec4<f16>(zB2), vec4<f16>(zC2),
    vec4<f16>(zA3), vec4<f16>(zB3), vec4<f16>(zC3),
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
  let pA2 = silu4(vec4<f32>(d0Raw.a2)); let pB2 = silu4(vec4<f32>(d0Raw.b2)); let pC2 = silu4(vec4<f32>(d0Raw.c2));
  let pA3 = silu4(vec4<f32>(d0Raw.a3)); let pB3 = silu4(vec4<f32>(d0Raw.b3)); let pC3 = silu4(vec4<f32>(d0Raw.c3));
  let d3_0 = pA0.x * wd0 + pA0.y * wd1 + pA0.z * wd2 + pA0.w * wd3 + pB0.x * wd4 + pB0.y * wd5 + pB0.z * wd6 + pB0.w * wd7 + pC0.x * wd8 + pC0.y * wd9 + pC0.z * wd10 + pC0.w * wd11;
  let d3_1 = pA1.x * wd0 + pA1.y * wd1 + pA1.z * wd2 + pA1.w * wd3 + pB1.x * wd4 + pB1.y * wd5 + pB1.z * wd6 + pB1.w * wd7 + pC1.x * wd8 + pC1.y * wd9 + pC1.z * wd10 + pC1.w * wd11;
  let d3_2 = pA2.x * wd0 + pA2.y * wd1 + pA2.z * wd2 + pA2.w * wd3 + pB2.x * wd4 + pB2.y * wd5 + pB2.z * wd6 + pB2.w * wd7 + pC2.x * wd8 + pC2.y * wd9 + pC2.z * wd10 + pC2.w * wd11;
  let d3_3 = pA3.x * wd0 + pA3.y * wd1 + pA3.z * wd2 + pA3.w * wd3 + pB3.x * wd4 + pB3.y * wd5 + pB3.z * wd6 + pB3.w * wd7 + pC3.x * wd8 + pC3.y * wd9 + pC3.z * wd10 + pC3.w * wd11;
  let bDir2 = vec4<f32>(weights[WV_DIR2_B]).xyz;
  for (var half = 0u; half < 2u; half = half + 1u) {
    if ((ty >> 3u) == half) {
      let tyRel = ty & 7u;
      sRed[(tyRel * 4u + 0u) * 8u + tx] = vec4<f32>(d3_0, 0.0);
      sRed[(tyRel * 4u + 1u) * 8u + tx] = vec4<f32>(d3_1, 0.0);
      sRed[(tyRel * 4u + 2u) * 8u + tx] = vec4<f32>(d3_2, 0.0);
      sRed[(tyRel * 4u + 3u) * 8u + tx] = vec4<f32>(d3_3, 0.0);
    }
    workgroupBarrier();
    if (tid < 32u) {
      let vid = baseVid + half * 32u + tid;
      if (vid < params.numVerts) {
        let rOff = tid * 8u;
        let s3 = bDir2 + sRed[rOff].xyz + sRed[rOff + 1u].xyz + sRed[rOff + 2u].xyz + sRed[rOff + 3u].xyz
               + sRed[rOff + 4u].xyz + sRed[rOff + 5u].xyz + sRed[rOff + 6u].xyz + sRed[rOff + 7u].xyz;
        direction[vid] = vec4<f32>(tanh(clamp(s3, vec3<f32>(-20.0), vec3<f32>(20.0))), 0.0);
      }
    }
    workgroupBarrier();
  }
}
`,uo=`// Stage 4 of NeDO GNN: Finalize per-group mean pool -> scale_head(96->96->3) -> update log_scale,
// and clear poolBuckets & groupStats in-place so the solver runs in a single compute pass with zero blit clears!
// 1 workgroup of 96 threads = 1 solver group g.
// Storage buffers: 4 (<= 8 WebGPU baseline limit).

struct NnStageParams {
  numVerts: u32,
  numGroups: u32,
  wgStride: u32,
  poolBuckets: u32,
}

const MIN_LOG_SCALE: f32 = -20.0;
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

  // Sum across all striped pool buckets for group g, clearing each slot in-place for the next iteration
  var sum = 0.0;
  let baseBucket = g * params.poolBuckets;
  for (var b = 0u; b < params.poolBuckets; b = b + 1u) {
    let idx = (baseBucket + b) * 96u + c;
    sum = sum + bitcast<f32>(poolBuckets[idx]);
    poolBuckets[idx] = 0u;
  }
  let vertCount = max(f32(groupStats[g * 4u + 3u]), 1.0);
  smem[c] = sum / vertCount;
  workgroupBarrier();

  // Clear groupStats[g * 4 .. g * 4 + 3] in-place after every thread has read vertCount
  if (c < 4u) {
    groupStats[g * 4u + c] = 0u;
  }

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
    let ctrl = 2.0 * tanh(clamp(z * 0.5, -20.0, 20.0)) - 1.0;
    let prev = groupState[g];
    smemOut[c] = max(prev[c] + ctrl, MIN_LOG_SCALE);
  }
  workgroupBarrier();

  if (c == 0u) {
    let prev = groupState[g];
    groupState[g] = vec4<f32>(smemOut[0], smemOut[1], smemOut[2], prev.w);
  }
}
`,co=`// Fused nn_propose + non-DAT iteration commit pass.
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
  let isPinned = (flags & 1u) != 0u;

  var nextPos: vec3<f32>;
  if (isPinned) {
    nextPos = pinTargets[i].xyz;
  } else {
    let g = (flags >> 1u) & 0x7fffu;
    let stepScale = exp(groupState[g].xyz);
    nextPos = cur.xyz + stepScale * direction[i].xyz;
  }

  candPin[i] = vec4<f32>(nextPos, cur.w);
  histGrad[i] = vec4<f32>(rawGrad[i].xyz, 0.0);
  histUpd[i] = vec4<f32>(nextPos - cur.xyz, 0.0);
}
`,po=`// SPDX-FileCopyrightText: Copyright (c) 2025-2026 The Newton Developers
// SPDX-License-Identifier: Apache-2.0
// Fused nn_propose + dat_init pass for solver iterations.
// Eliminates the \`proposed\` buffer round-trip and 1 compute dispatch per iteration.
// Storage buffers: 8 (<= 8 WebGPU baseline limit).

struct DatInitParams {
  numVerts: u32,
  numColliders: u32,
  gamma: f32,
  bodyContactRadius: f32,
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
@group(0) @binding(8) var<storage, read_write> refreshFlag: array<atomic<u32>>;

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
  if (i == 0u) {
    atomicStore(&refreshFlag[0], 0u);
  }
  if (i >= params.numVerts) { return; }

  let curVec = candPin[i];
  let cur = curVec.xyz;
  let flags = bitcast<u32>(curVec.w);
  let isPinned = (flags & 1u) != 0u;

  var d: vec3<f32>;
  if (isPinned) {
    d = pinTargets[i].xyz - cur;
  } else {
    let g = (flags >> 1u) & 0x7fffu;
    let stepScale = exp(groupState[g].xyz);
    d = stepScale * direction[i].xyz;
  }
  dispBuf[i] = vec4<f32>(d, 0.0);

  var tMin = 1.0;
  let dLenSq = dot(d, d);
  if (!isPinned && dLenSq > 0.0 && params.numColliders > 0u) {
    let minGap = 1e-5;
    for (var cIdx = 0u; cIdx < params.numColliders; cIdx = cIdx + 1u) {
      let col = colliders[cIdx];
      if (col.info.y < 0.5) { continue; }
      let gn = eval_sdf_gap_normal(col, cur);
      let s0 = gn.w - minGap;
      let dn = dot(gn.xyz, d);
      if (s0 > 0.0 && s0 + dn < 0.0) {
        let t = clamp((s0 / (-dn)) * params.gamma, 0.0, 1.0);
        tMin = min(tMin, t);
      }
    }
  }

  atomicStore(&fractionsU32[i], bitcast<u32>(tMin));
}
`,Vt=`// Adaptive & fused Face+Edge exclusive prefix sum for spatial hash histograms.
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
`,$t=`// Adaptive spatial hash counting-sort builder supporting BOTH:
//   - Small tier: 16x16x7 = 1,792 cells + bucket 2,047 oversized (HASH_CELLS = 2,048)
//   - Large tier: 32x32x31 = 31,744 cells + bucket 32,767 oversized (HASH_CELLS = 32,768)
// Uses unified [face | edge] histogram/offset buffers so clear & scan run fused in half the dispatches.
// Storage buffers: 8 (<= 8 WebGPU baseline limit).

const OVERSIZED_EXTENT_CAP: f32 = 1.0;

struct HashBuildParams {
  numPrims: u32,
  primKind: u32,    // 0 = triangles (vec4<u32> faces), 1 = edges (vec2<u32> edges)
  queryRadius: f32,
  hashCells: u32,   // 2048 or 32768
  maskXY: u32,      // 15 or 31
  shiftY: u32,      // 4 or 5
  shiftZ: u32,      // 8 or 10
  modZ: i32,        // 7 or 31
}

@group(0) @binding(0) var<uniform> params: HashBuildParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> primsU32: array<u32>; // 4 u32/face OR 2 u32/edge
@group(0) @binding(3) var<storage, read_write> centers: array<vec4<f32>>; // [2*p]=vec4(lo, ext), [2*p+1]=vec4(hi, 0)
@group(0) @binding(4) var<storage, read_write> keys: array<u32>;
@group(0) @binding(5) var<storage, read_write> countsOrCursors: array<atomic<u32>>; // length 2 * hashCells
@group(0) @binding(6) var<storage, read_write> metaU32: array<atomic<u32>>;         // [0]=maxExtentU32, [1]=cellSizeU32
@group(0) @binding(7) var<storage, read_write> orderOut: array<vec4<f32>>;          // [2*s]=vec4(lo, bitcast(p)), [2*s+1]=vec4(hi, 0)
@group(0) @binding(8) var<storage, read_write> offsetsOut: array<u32>;              // length 2 * (hashCells + 2)

var<workgroup> smemExt: array<f32, 64>;

fn mod_pos(v: i32, m: i32) -> u32 {
  let r = v % m;
  return u32(select(r, r + m, r < 0));
}

@compute @workgroup_size(64)
fn hash_centers_extent(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let p = gid.x;
  let lane = lid.x;
  var localExt = 0.0;

  if (p < params.numPrims) {
    var lo = vec3<f32>(0.0);
    var hi = vec3<f32>(0.0);
    if (params.primKind == 0u) {
      let a = candPin[primsU32[p * 4u]].xyz;
      let b = candPin[primsU32[p * 4u + 1u]].xyz;
      let c = candPin[primsU32[p * 4u + 2u]].xyz;
      lo = min(a, min(b, c));
      hi = max(a, max(b, c));
    } else {
      let a = candPin[primsU32[p * 2u]].xyz;
      let b = candPin[primsU32[p * 2u + 1u]].xyz;
      lo = min(a, b);
      hi = max(a, b);
    }

    let ext = max(hi.x - lo.x, max(hi.y - lo.y, hi.z - lo.z));
    centers[p * 2u] = vec4<f32>(lo, ext);
    centers[p * 2u + 1u] = vec4<f32>(hi, 0.0);
    if (ext > 0.0 && ext <= OVERSIZED_EXTENT_CAP) {
      localExt = ext;
    }
  }

  smemExt[lane] = localExt;
  workgroupBarrier();
  if (lane < 32u) { smemExt[lane] = max(smemExt[lane], smemExt[lane + 32u]); }
  workgroupBarrier();
  if (lane < 16u) { smemExt[lane] = max(smemExt[lane], smemExt[lane + 16u]); }
  workgroupBarrier();
  if (lane < 8u) { smemExt[lane] = max(smemExt[lane], smemExt[lane + 8u]); }
  workgroupBarrier();
  if (lane < 4u) { smemExt[lane] = max(smemExt[lane], smemExt[lane + 4u]); }
  workgroupBarrier();
  if (lane < 2u) { smemExt[lane] = max(smemExt[lane], smemExt[lane + 2u]); }
  workgroupBarrier();
  if (lane == 0u) {
    let wgMax = max(smemExt[0], smemExt[1]);
    if (wgMax > 0.0) {
      atomicMax(&metaU32[0], bitcast<u32>(wgMax));
    }
  }
}

@compute @workgroup_size(64)
fn hash_keys_histogram(@builtin(global_invocation_id) gid: vec3<u32>) {
  let p = gid.x;
  let maxExt = bitcast<f32>(atomicLoad(&metaU32[0]));
  let bound = select(maxExt * 0.5, maxExt, params.primKind != 0u);
  let cell = (params.queryRadius + bound) * 1.001 + 1e-6;
  let offsetsBase = params.primKind * (params.hashCells + 2u);
  if (p == 0u) {
    let cellBits = bitcast<u32>(cell);
    atomicStore(&metaU32[1], cellBits);
    offsetsOut[offsetsBase + params.hashCells + 1u] = cellBits;
  }
  if (p >= params.numPrims) { return; }

  let loExt = centers[p * 2u];
  var key = params.hashCells - 1u; // oversized bucket
  if (loExt.w <= OVERSIZED_EXTENT_CAP) {
    let hi = centers[p * 2u + 1u].xyz;
    let c = 0.5 * (loExt.xyz + hi);
    let kx = u32(i32(floor(c.x / cell))) & params.maskXY;
    let ky = u32(i32(floor(c.y / cell))) & params.maskXY;
    let kz = mod_pos(i32(floor(c.z / cell)), params.modZ);
    key = kx | (ky << params.shiftY) | (kz << params.shiftZ);
  }
  keys[p] = key;
  let countsBase = params.primKind * params.hashCells;
  atomicAdd(&countsOrCursors[countsBase + key], 1u);
}

@compute @workgroup_size(64)
fn hash_scatter(@builtin(global_invocation_id) gid: vec3<u32>) {
  let p = gid.x;
  if (p >= params.numPrims) { return; }

  let key = keys[p];
  let countsBase = params.primKind * params.hashCells;
  let slot = atomicAdd(&countsOrCursors[countsBase + key], 1u);
  let lo = centers[p * 2u].xyz;
  let hi = centers[p * 2u + 1u].xyz;
  orderOut[slot * 2u] = vec4<f32>(lo, bitcast<f32>(p));
  orderOut[slot * 2u + 1u] = vec4<f32>(hi, 0.0);
}
`,Ta=`// 27-cell adaptive spatial hash + oversized-bucket Vertex-Triangle (VT) broadphase & narrowphase query.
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
@group(0) @binding(4) var<storage, read> hashOrder: array<vec4<f32>>; // [2*s]=vec4(lo, bitcast(f)), [2*s+1]=vec4(hi, 0)
@group(0) @binding(5) var<storage, read> filterRowPtr: array<u32>;
@group(0) @binding(6) var<storage, read> filterColIdx: array<u32>;
@group(0) @binding(7) var<storage, read_write> vtPairs: array<vec2<u32>>;
@group(0) @binding(8) var<storage, read_write> counters: array<atomic<u32>>; // [0]=vtCount, [2]=vtOverflow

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

fn point_triangle_dist_sq(p: vec3<f32>, a: vec3<f32>, b: vec3<f32>, c: vec3<f32>) -> f32 {
  let ab = b - a;
  let ac = c - a;
  let n = cross(ab, ac);
  let areaSq = dot(n, n);
  if (areaSq > 0.0) {
    let pa = p - a;
    let v = dot(cross(pa, ac), n) / areaSq;
    let w = dot(cross(ab, pa), n) / areaSq;
    if (v >= 0.0 && w >= 0.0 && (1.0 - v - w) >= 0.0) {
      let diff = p - (a + v * ab + w * ac);
      return dot(diff, diff);
    }
  }
  let d0 = point_segment_sq(p, a, b);
  let d1 = point_segment_sq(p, b, c);
  let d2 = point_segment_sq(p, c, a);
  return min(d0, min(d1, d2));
}

fn is_filtered(v: u32, f: u32) -> bool {
  var lo = filterRowPtr[v];
  var hi = filterRowPtr[v + 1u];
  while (lo < hi) {
    let mid = (lo + hi) >> 1u;
    let val = filterColIdx[mid];
    if (val == f) { return true; }
    if (val < f) { lo = mid + 1u; } else { hi = mid; }
  }
  return false;
}

fn test_vt_face(v: u32, p: vec3<f32>, f: u32, rSq: f32, allowSelf: bool, vBody: u32) {
  let tri = surfFaces[f];
  if (!allowSelf && tri.w == vBody) { return; }
  if (v == tri.x || v == tri.y || v == tri.z) { return; }

  let a = candPin[tri.x].xyz;
  let b = candPin[tri.y].xyz;
  let c = candPin[tri.z].xyz;
  if (point_triangle_dist_sq(p, a, b, c) >= rSq) { return; }
  if (is_filtered(v, f)) { return; }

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
  // Bit 31 marks surface vertices (all cloth verts + tet boundary verts)
  if ((flags & 0x80000000u) == 0u) { return; }
  let allowSelf = (flags & 0x40000000u) != 0u;
  let vBody = (flags >> 16u) & 0x3fffu;

  let p = candPin[v].xyz;
  let oBase = params.offsetsBase;
  let cell = bitcast<f32>(hashOffsets[oBase + params.hashCells + 1u]);
  if (cell <= 0.0) { return; }

  let cx = i32(floor(p.x / cell));
  let cy = i32(floor(p.y / cell));
  let cz = i32(floor(p.z / cell));

  let r = params.queryRadius;
  let rSq = r * r;
  let rAabb = r + 1e-6;
  let lo0Exp = p - vec3<f32>(rAabb);
  let hi0Exp = p + vec3<f32>(rAabb);

  let modZu = u32(params.modZ);
  var kz = mod_pos(cz - 1, params.modZ);
  for (var dz = 0u; dz < 3u; dz = dz + 1u) {
    let kzOff = kz << params.shiftZ;
    for (var dy = -1; dy <= 1; dy = dy + 1) {
      let rowBase = kzOff | ((u32(cy + dy) & params.maskXY) << params.shiftY);
      for (var dx = -1; dx <= 1; dx = dx + 1) {
        let key = rowBase | (u32(cx + dx) & params.maskXY);
        let start = hashOffsets[oBase + key];
        let end = hashOffsets[oBase + key + 1u];
        for (var row = start; row < end; row = row + 1u) {
          let w0 = hashOrder[row * 2u];
          let w1 = hashOrder[row * 2u + 1u];
          if (w1.x < lo0Exp.x || w0.x > hi0Exp.x ||
              w1.y < lo0Exp.y || w0.y > hi0Exp.y ||
              w1.z < lo0Exp.z || w0.z > hi0Exp.z) { continue; }
          test_vt_face(v, p, bitcast<u32>(w0.w), rSq, allowSelf, vBody);
        }
      }
    }
    kz = select(kz + 1u, 0u, kz + 1u == modZu);
  }

  let ovBucket = params.hashCells - 1u;
  let ovStart = hashOffsets[oBase + ovBucket];
  let ovEnd = hashOffsets[oBase + ovBucket + 1u];
  for (var row = ovStart; row < ovEnd; row = row + 1u) {
    let w0 = hashOrder[row * 2u];
    let w1 = hashOrder[row * 2u + 1u];
    if (w1.x < lo0Exp.x || w0.x > hi0Exp.x ||
        w1.y < lo0Exp.y || w0.y > hi0Exp.y ||
        w1.z < lo0Exp.z || w0.z > hi0Exp.z) { continue; }
    test_vt_face(v, p, bitcast<u32>(w0.w), rSq, allowSelf, vBody);
  }
}
`,Va=`// 27-cell adaptive spatial hash + oversized-bucket Edge-Edge (EE) broadphase & narrowphase query.
// Supports per-body \`selfContact\` opt-out (bit 30 of candPin.w) while keeping inter-body contact active.
// Storage buffers: 8 (<= 8 WebGPU baseline limit).

const OVERSIZED_EXTENT_CAP: f32 = 1.0;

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
@group(0) @binding(4) var<storage, read> hashOrder: array<vec4<f32>>; // [2*s]=vec4(lo, bitcast(e)), [2*s+1]=vec4(hi, 0)
@group(0) @binding(5) var<storage, read> filterRowPtr: array<u32>;
@group(0) @binding(6) var<storage, read> filterColIdx: array<u32>;
@group(0) @binding(7) var<storage, read_write> eePairs: array<vec2<u32>>;
@group(0) @binding(8) var<storage, read_write> counters: array<atomic<u32>>; // [1]=eeCount, [3]=eeOverflow

fn mod_pos(v: i32, m: i32) -> u32 {
  let r = v % m;
  return u32(select(r, r + m, r < 0));
}

fn diff_prod(a: f32, b: f32, c: f32, d: f32) -> f32 {
  let cd = c * d;
  return fma(a, b, -cd) + fma(-c, d, cd);
}

fn segment_dist_sq(p: vec3<f32>, q: vec3<f32>, c: vec3<f32>, d: vec3<f32>, eps: f32) -> f32 {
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

fn is_filtered(e0: u32, e1: u32) -> bool {
  var lo = filterRowPtr[e0];
  var hi = filterRowPtr[e0 + 1u];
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
) {
  let eb = surfEdges[e1];
  if (ea.x == eb.x || ea.x == eb.y || ea.y == eb.x || ea.y == eb.y) { return; }
  if (!allowSelf) {
    let e1Body = (bitcast<u32>(candPin[eb.x].w) >> 16u) & 0x3fffu;
    if (e1Body == e0Body) { return; }
  }

  let u = candPin[eb.x].xyz;
  let v = candPin[eb.y].xyz;
  if (segment_dist_sq(p, q, u, v, params.edgeEps) >= rSq) { return; }
  if (is_filtered(e0, e1)) { return; }

  let slot = atomicAdd(&counters[1], 1u);
  if (slot < params.eeCap) {
    eePairs[slot] = vec2<u32>(min(e0, e1), max(e0, e1));
  } else {
    atomicAdd(&counters[3], 1u);
  }
}

@compute @workgroup_size(64)
fn query_ee(@builtin(global_invocation_id) gid: vec3<u32>) {
  let tid = gid.x;
  if (tid >= params.numEdges) { return; }

  let oBase = params.offsetsBase;
  let cell = bitcast<f32>(hashOffsets[oBase + params.hashCells + 1u]);
  if (cell <= 0.0) { return; }

  let self0 = hashOrder[tid * 2u];
  let self1 = hashOrder[tid * 2u + 1u];
  let e0 = bitcast<u32>(self0.w);
  let lo0 = self0.xyz;
  let hi0 = self1.xyz;
  let ea = surfEdges[e0];
  let pVec = candPin[ea.x];
  let p = pVec.xyz;
  let q = candPin[ea.y].xyz;
  let flags0 = bitcast<u32>(pVec.w);
  let allowSelf = (flags0 & 0x40000000u) != 0u;
  let e0Body = (flags0 >> 16u) & 0x3fffu;
  let ext0 = max(hi0.x - lo0.x, max(hi0.y - lo0.y, hi0.z - lo0.z));

  let r = params.queryRadius;
  let rSq = r * r;
  let rAabb = r + 1e-6;
  let lo0Exp = lo0 - vec3<f32>(rAabb);
  let hi0Exp = hi0 + vec3<f32>(rAabb);

  let ovBucket = params.hashCells - 1u;
  let ovStart = hashOffsets[oBase + ovBucket];
  let ovEnd = hashOffsets[oBase + ovBucket + 1u];

  if (ext0 <= OVERSIZED_EXTENT_CAP) {
    let mid = 0.5 * (lo0 + hi0);
    let cx = i32(floor(mid.x / cell));
    let cy = i32(floor(mid.y / cell));
    let cz = i32(floor(mid.z / cell));

    let modZu = u32(params.modZ);
    var kz = mod_pos(cz - 1, params.modZ);
    for (var dz = 0u; dz < 3u; dz = dz + 1u) {
      let kzOff = kz << params.shiftZ;
      for (var dy = -1; dy <= 1; dy = dy + 1) {
        let rowBase = kzOff | ((u32(cy + dy) & params.maskXY) << params.shiftY);
        for (var dx = -1; dx <= 1; dx = dx + 1) {
          let key = rowBase | (u32(cx + dx) & params.maskXY);
          let end = hashOffsets[oBase + key + 1u];
          if (end <= tid + 1u) { continue; }
          let start = max(hashOffsets[oBase + key], tid + 1u);
          for (var row = start; row < end; row = row + 1u) {
            let w0 = hashOrder[row * 2u];
            let w1 = hashOrder[row * 2u + 1u];
            if (w1.x < lo0Exp.x || w0.x > hi0Exp.x ||
                w1.y < lo0Exp.y || w0.y > hi0Exp.y ||
                w1.z < lo0Exp.z || w0.z > hi0Exp.z) { continue; }
            test_ee_pair(e0, ea, p, q, bitcast<u32>(w0.w), rSq, allowSelf, e0Body);
          }
        }
      }
      kz = select(kz + 1u, 0u, kz + 1u == modZu);
    }

    for (var row = ovStart; row < ovEnd; row = row + 1u) {
      let w0 = hashOrder[row * 2u];
      let w1 = hashOrder[row * 2u + 1u];
      if (w1.x < lo0Exp.x || w0.x > hi0Exp.x ||
          w1.y < lo0Exp.y || w0.y > hi0Exp.y ||
          w1.z < lo0Exp.z || w0.z > hi0Exp.z) { continue; }
      test_ee_pair(e0, ea, p, q, bitcast<u32>(w0.w), rSq, allowSelf, e0Body);
    }
  } else {
    let start = max(ovStart, tid + 1u);
    for (var row = start; row < ovEnd; row = row + 1u) {
      let w0 = hashOrder[row * 2u];
      let w1 = hashOrder[row * 2u + 1u];
      if (w1.x < lo0Exp.x || w0.x > hi0Exp.x ||
          w1.y < lo0Exp.y || w0.y > hi0Exp.y ||
          w1.z < lo0Exp.z || w0.z > hi0Exp.z) { continue; }
      test_ee_pair(e0, ea, p, q, bitcast<u32>(w0.w), rSq, allowSelf, e0Body);
    }
  }
}
`,fo=`// SPDX-FileCopyrightText: Copyright (c) 2025-2026 The Newton Developers
// SPDX-License-Identifier: Apache-2.0
// Adapted from Newton / zhojyu/nedo DAT projection & analytic collider truncation.
// Storage buffers: 6 (<= 8 WebGPU baseline limit).

struct DatInitParams {
  numVerts: u32,
  numColliders: u32,
  gamma: f32,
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

@group(0) @binding(0) var<uniform> params: DatInitParams;
@group(0) @binding(1) var<storage, read> candPin: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> proposed: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> colliders: array<AnalyticCollider>;
@group(0) @binding(4) var<storage, read_write> dispBuf: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read_write> fractionsU32: array<atomic<u32>>;
@group(0) @binding(6) var<storage, read_write> refreshFlag: array<atomic<u32>>;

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
  if (i == 0u) {
    atomicStore(&refreshFlag[0], 0u);
  }
  if (i >= params.numVerts) { return; }

  let cur = candPin[i].xyz;
  let flags = bitcast<u32>(candPin[i].w);
  let isPinned = (flags & 1u) != 0u;
  let d = proposed[i].xyz - cur;
  dispBuf[i] = vec4<f32>(d, 0.0);

  var tMin = 1.0;
  // Analytic collider anti-tunneling DAT truncation (skip prescribed pinned vertices)
  let dLenSq = dot(d, d);
  if (!isPinned && dLenSq > 0.0 && params.numColliders > 0u) {
    let minGap = 1e-5;
    for (var cIdx = 0u; cIdx < params.numColliders; cIdx = cIdx + 1u) {
      let col = colliders[cIdx];
      if (col.info.y < 0.5) { continue; }
      let gn = eval_sdf_gap_normal(col, cur);
      let s0 = gn.w - minGap;
      let dn = dot(gn.xyz, d);
      if (s0 > 0.0 && s0 + dn < 0.0) {
        let t = clamp((s0 / (-dn)) * params.gamma, 0.0, 1.0);
        tMin = min(tMin, t);
      }
    }
  }

  atomicStore(&fractionsU32[i], bitcast<u32>(tMin));
}
`,Ea=`// Exact cubic B\xE9zier tetrahedral inversion-guard pass for DAT.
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
  let x0 = candPin[ids.x].xyz;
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
`,Na=`// SPDX-FileCopyrightText: Copyright (c) 2025-2026 The Newton Developers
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
`,Ga=`// SPDX-FileCopyrightText: Copyright (c) 2025-2026 The Newton Developers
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
`,go=`// SPDX-FileCopyrightText: Copyright (c) 2025-2026 The Newton Developers
// SPDX-License-Identifier: Apache-2.0
// Applies DAT truncation fractions + snapshot displacement-sphere budget, commits candPin
// and optimizer history (post-DAT accepted displacement), and flags GPU-resident refresh.
// Storage buffers: 8 (<= 8 WebGPU baseline limit).

struct DatCommitParams {
  numVerts: u32,
  budgetRadius: f32,    // 0.5 * gamma * queryRadius
  refreshRadius: f32,   // budgetRadius * (1 - 1e-6)
  writeHistory: u32,    // 1 during solver iterations, 0 during predict-init DAT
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
  let isPinned = (flags & 1u) != 0u;
  let point = cur.xyz;
  let frac = bitcast<f32>(fractionsU32[i]);
  let direction = dispBuf[i].xyz * frac;

  let refP = refPos[i].xyz;
  let offset = point - refP;
  let radius = params.budgetRadius;
  let a = dot(direction, direction);
  let b = 2.0 * dot(offset, direction);
  let c = dot(offset, offset) - radius * radius;

  var budget = 1.0;
  if (!isPinned && radius > 0.0 && length(offset + direction) > radius && a > 0.0) {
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

  if (params.writeHistory != 0u) {
    histGrad[i] = vec4<f32>(rawGrad[i].xyz, 0.0);
    histUpd[i] = vec4<f32>(nextPos - point, 0.0);
  }

  if (radius > 0.0 && (budget < 1.0 || length(nextPos - refP) >= params.refreshRadius)) {
    atomicMax(&refreshFlag[0], 1u);
  }
}
`,_n=`// GPU-resident indirect dispatch control for zero-stall conditional spatial-hash refresh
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
  let doRefresh = (params.forceRefresh != 0u) || (refreshFlag[0] != 0u);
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
    faceHashMeta[0u] = 0u;
    faceHashMeta[1u] = 0u;
    edgeHashMeta[0u] = 0u;
    edgeHashMeta[1u] = 0u;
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
`,Bn=`// Conditional GPU buffer utilities (unified histogram clear, copy candPin->refPos)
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
`,ar=`// GPU Render Export, Smooth Vertex Normal Computation, and Diagnostics Scan.
// Exports packed float32x3 positions and unit normals compatible with bare WebGPU
// and Three.js WebGPURenderer (GPU-to-GPU copy into geometry.attributes.position/normal).
// Storage buffers: <= 6 per pass (<= 8 WebGPU baseline limit).

struct ExportParams {
  numVerts: u32,
  numSurfFaces: u32,
  numTets: u32,
  _pad: u32,
}

@group(0) @binding(0) var<uniform> params: ExportParams;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> velCurr: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> surfFaces: array<vec4<u32>>;
@group(0) @binding(4) var<storage, read> tets: array<vec4<u32>>;
@group(0) @binding(5) var<storage, read_write> packedPos: array<f32>;     // 3 * numVerts
@group(0) @binding(6) var<storage, read_write> packedNormU32: array<atomic<u32>>; // 3 * numVerts (atomic for face accum, then normalized)
@group(0) @binding(7) var<storage, read_write> diagU32: array<atomic<u32>>; // [0]=invertedTets, [1]=maxSpeedU32, [2]=nanFlag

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

  let p = posMass[i].xyz;
  let v = velCurr[i].xyz;
  let base = i * 3u;
  packedPos[base] = p.x;
  packedPos[base + 1u] = p.y;
  packedPos[base + 2u] = p.z;

  atomicStore(&packedNormU32[base], 0u);
  atomicStore(&packedNormU32[base + 1u], 0u);
  atomicStore(&packedNormU32[base + 2u], 0u);

  // NaN detection & max speed
  let bad = (p.x != p.x) || (p.y != p.y) || (p.z != p.z) || (abs(p.x) > 1e12) || (abs(p.y) > 1e12) || (abs(p.z) > 1e12);
  if (bad) {
    atomicMax(&diagU32[2u], 1u);
  }
  let speed = length(v);
  if (speed == speed && speed > 0.0) {
    atomicMax(&diagU32[1u], bitcast<u32>(speed));
  }
}

@compute @workgroup_size(64)
fn export_accum_face_normals(@builtin(global_invocation_id) gid: vec3<u32>) {
  let f = gid.x;
  if (f < params.numSurfFaces) {
    let tri = surfFaces[f];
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

  if (f < params.numTets) {
    let ids = tets[f];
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

@compute @workgroup_size(64)
fn export_normalize_normals(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.numVerts) { return; }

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
`,La=`// GPU visual mesh skinning / remapping shader:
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
`,Xt=`// GPU area-weighted smooth vertex normal recomputation for deformed barycentric-skinned visual meshes.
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
`,Ba=`// Batched GPU vertex state patches & whole-body impulse application.
// Allows live-state edits (impulses, targetless pin captures, explicit pins, unpins,
// density mass updates, and solverGroup flag updates) directly on GPU buffers in O(edited)
// without stale CPU mirrors or per-vertex queue.writeBuffer loops.
// Storage buffers: 5 (<= 8 WebGPU baseline limit).

struct PatchParams {
  count: u32,       // apply_vertex_patches: numOps; apply_range_impulse: vertCount
  start: u32,       // apply_range_impulse: global vertOffset
  skipPinned: u32,  // apply_range_impulse: 1 = skip pinned vertices
  _pad: u32,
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
  if (params.skipPinned != 0u) {
    let flags = bitcast<u32>(candPin[v].w);
    if ((flags & 1u) != 0u) { return; }
  }
  let cur = velCurr[v].xyz;
  velCurr[v] = vec4<f32>(cur + params.dv.xyz, 0.0);
}
`,Oa=`// Compact per-body GPU telemetry reduction (80 bytes / body, zero global atomics).
// 1 workgroup of 128 threads = 1 deformable body.
// Computes: center of mass, total mass, mass-weighted mean velocity, kinetic energy,
// max vertex speed, world-space AABB, active collider contact vertex count, grounded mass,
// and total analytic collider contact normal load.
// Storage buffers: 6 (<= 8 WebGPU baseline limit).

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
//   [5*b + 4] = vec4(f32(contactVertexCount), groundedMassFraction, 0.0, 0.0)

@group(0) @binding(0) var<uniform> params: TelemetryParams;
@group(0) @binding(1) var<storage, read> bodyRanges: array<vec4<u32>>; // x=vertOffset, y=vertCount
@group(0) @binding(2) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> velCurr: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> vertProps: array<vec4<f32>>;  // w=per-body contactRadius
@group(0) @binding(5) var<storage, read> colliders: array<AnalyticCollider>;
@group(0) @binding(6) var<storage, read_write> outTelemetry: array<vec4<f32>>;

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

  for (var i = lane; i < vCnt; i = i + 128u) {
    let gv = vOff + i;
    let pm = posMass[gv];
    let p = pm.xyz;
    let m = pm.w;
    let v = velCurr[gv].xyz;
    let spd2 = dot(v, v);
    let spd = sqrt(spd2);

    com = com + m * p;
    massSum = massSum + m;
    mom = mom + m * v;
    ke = ke + 0.5 * m * spd2;
    lo = min(lo, p);
    hi = max(hi, p);
    maxSpd = max(maxSpd, spd);

    if (params.numColliders > 0u && params.bodyContactStiffness > 0.0) {
      let r = select(params.bodyContactRadius, vertProps[gv].w, vertProps[gv].w > 0.0);
      var vInContact = false;
      for (var cIdx = 0u; cIdx < params.numColliders; cIdx = cIdx + 1u) {
        let col = colliders[cIdx];
        if (col.info.y < 0.5) { continue; }
        let gap = eval_sdf_gap(col, p);
        let pen = max(r - gap, 0.0);
        if (pen > 0.0) {
          vInContact = true;
          loadSum = loadSum + params.bodyContactStiffness * (pen / r) * pen;
        }
      }
      if (vInContact) {
        contactCnt = contactCnt + 1.0;
        groundedM = groundedM + m;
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
    outTelemetry[base + 4u] = vec4<f32>(ct.x, ct.y * invM, 0.0, 0.0);
  }
}
`,Ua=`// Rigid-body substep prediction (gyroscopic semi-implicit Euler inertial target + adaptive/inertial/gravity start)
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
`,ja=`// Rigid-body revolute joint angle_prev snapshot at substep start.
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
`,Ha=`// Rigid-body inertial force/torque evaluation + shape world-pose sync + rigid-vs-plane contact forces.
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
`,Ka=`// Plain-penalty joint force & torque evaluator for FIXED, BALL, REVOLUTE, PRISMATIC, DISTANCE joints.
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
`,Qa=`// Sync dynamic rigid primitive shapes to world-space poses for plane contacts,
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
`,$a=`// Dynamic rigid primitive shapes vs static/kinematic plane colliders.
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

  var sumF = vec3<f32>(0.0);
  var sumT = vec3<f32>(0.0);

  for (var cIdx = 0u; cIdx < pParams.numColliders; cIdx = cIdx + 1u) {
    let col = colliders[cIdx];
    if (col.info.y < 0.5) { continue; }
    let ctype = u32(col.info.x + 0.5);
    if (ctype != 0u) { continue; } // planes only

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
`,Et=`// Rigid-rigid & rigid-analytic broadphase pair generation + indirect dispatch setup.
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
`,Pn=`// Exact WGSL narrowphase for all 6 rigid primitive pairs ({sphere, box, capsule})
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
`,Xa=`// Exact Newton \`body_body_contact\` quadratic penalty + approach damping + isotropic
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
`,Ja=`// Two-way deformable vertex <-> dynamic rigid primitive shape contact & friction.
// Adds contact gradient (-force) to deformable gradBufAtomic AND equal-and-opposite
// reaction force & torque to bodyForceTorqueAtomic.
// Storage buffers: 6 (<= 8 WebGPU baseline limit).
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

  let x = candPin[i].xyz;
  let prevX = posMass[i].xyz;
  let vp = vertProps[i];
  let r = select(cParams.bodyContactRadius, vp.w, vp.w > 0.0);
  let k = cParams.bodyContactStiffness;
  let vFric = vp.y;

  var gradAcc = vec3<f32>(0.0);
  for (var s = 0u; s < cParams.numShapes; s = s + 1u) {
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
`,Ya=`// Two-way particle <-> rigid body spring-damper attachments.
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

  let anchor = bPos + quat_rot(bRot, localPt);
  let anchorPrev = bPosPrev + quat_rot(bRotPrev, localPt);
  let C = candPin[vIdx].xyz - anchor;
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
`,Za=`// Anti-tunneling DAT truncation of deformable vertices against dynamic rigid primitive shapes.
// Storage buffers: 4 (<= 8 WebGPU baseline limit).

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
  if ((flags & 1u) != 0u) { return; }
  let d = dispBuf[i].xyz;
  if (dot(d, d) <= 0.0) { return; }

  let cur = candPin[i].xyz;
  var tMin = 1.0;
  let minGap = 1e-5;
  for (var s = 0u; s < params.numShapes; s = s + 1u) {
    let base = s * 7u;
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
`,ei=`// Step-start history option & scale carry clamping for NeDORigid.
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
`,ti=`// Stage 1 of NeDORigid pre-network:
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
`,ni=`// Stage 2 of NeDORigid pre-network: accumulate peak-scaled squares per object.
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
`,ri=`// Stage 3 of NeDORigid pre-network: pack 42D soft-clipped body features.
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
`,ai=`// Fused single-workgroup NeDORigid pre-network (for numBodies <= 64 && numObjects <= 64):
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
`,ii=`// NeDORigid Stage 1 GNN: input_encoder(42 -> 192 -> 192, SiLU) + LayerNorm1 -> rigidH0V.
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
`,si=`// FP16-accelerated NeDORigid Stage 1 GNN: input_encoder(42 -> 192 -> 192, SiLU) + LayerNorm1 -> rigidH0V.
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
`,oi=`// NeDORigid Stage 2 GNN: CSR joint neighbor mean -> proj(192->192) -> norm2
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
`,li=`// FP16-accelerated NeDORigid Stage 2 GNN: CSR joint neighbor mean -> proj(192->192) -> norm2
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
`,ui=`// NeDORigid Stage 3 GNN: scale_head(192 -> 192 -> 2) per group + log_reciprocal/original response.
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
`,di=`// FP16-accelerated NeDORigid Stage 3 GNN: scale_head(192 -> 192 -> 2) per group + log_reciprocal/original response.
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
`,ci=`// NeDORigid Stage 4a: compute world-frame proposed step, filter non-finite/kinematic rows,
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
`,pi=`// NeDORigid Stage 4b: shift 3-step history window, commit log scales (resetting any flagged group),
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
`,fi=`// Fused single-workgroup NeDORigid Stage 4 (for numBodies <= 64 && numGroups <= 64):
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
`,gi=`// Rigid-body substep finalization: update adaptive gravity scale, velocities (v, omega),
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
`,Pa=new WeakMap;function at(e){let t=Pa.get(e);return t||(t={modules:new Map},Pa.set(e,t)),t}function hi(e,t,n,r){let s=t.modules.get(n);return s||(s=e.createShaderModule({label:n,code:r}),t.modules.set(n,s)),s}function et(e,t,n){let r=e.createBindGroupLayout({label:t,entries:n.map((s,a)=>({binding:a,visibility:GPUShaderStage.COMPUTE,buffer:{type:s}}))});return{bgl:r,pl:e.createPipelineLayout({label:`${t}:pl`,bindGroupLayouts:[r]})}}function le(e,t,n,r,s,a="auto"){let i=hi(e,t,n,r);return e.createComputePipelineAsync({label:`${n}:${s}`,layout:a,compute:{module:i,entryPoint:s}})}function he(e,t,n,r,s,a="auto"){let i=hi(e,t,n,r);return e.createComputePipeline({label:`${n}:${s}`,layout:a,compute:{module:i,entryPoint:s}})}async function ho(e,t){let n=at(e),r=t==="f16"?n.coreF16:n.coreFp32;if(r)return r;let s=t==="f16"?n.coreF16Promise:n.coreFp32Promise;if(s)return s;let a=(async()=>{let i=et(e,"bgl-predict",["uniform","storage","storage","storage","storage","storage","read-only-storage","read-only-storage","storage"]),o=et(e,"bgl-gather",["uniform","read-only-storage","read-only-storage","read-only-storage","read-only-storage","read-only-storage","read-only-storage","storage"]),u=et(e,"bgl-nnReduce",["uniform","read-only-storage","read-only-storage","storage","storage","storage"]),l=et(e,"bgl-export",["uniform","read-only-storage","read-only-storage","read-only-storage","read-only-storage","storage","storage","storage"]),d=et(e,"bgl-vertexPatch",["uniform","read-only-storage","storage","storage","storage","storage"]),c=t==="f16"?"nnEncodeF16":"nnEncode",p=t==="f16"?so:io,f=t==="f16"?"nnUpdateF16":"nnUpdate",g=t==="f16"?lo:oo,[v,y,m,b,x,w,_,B,h,S,C,z,I,D,A,R,P,F,T,L,V,W]=await Promise.all([le(e,n,"predict",wa,"predict_step",i.pl),le(e,n,"predict",wa,"finalize_step",i.pl),le(e,n,"energyVertex",ro,"vertex_base_grad"),le(e,n,"gatherGrad",_a,"gather_corner_grad",o.pl),le(e,n,"gatherGrad",_a,"gather_corner_grad_pair",o.pl),le(e,n,"energyConstraints",ao,"eval_constraints"),le(e,n,"nnReduce",yn,"nn_reduce_peak",u.pl),le(e,n,"nnReduce",yn,"nn_reduce_sq",u.pl),le(e,n,"nnReduce",yn,"nn_reduce_finalize",u.pl),le(e,n,"nnReduce",yn,"nn_reduce_single_wg",u.pl),le(e,n,c,p,"nn_encode"),le(e,n,f,g,"nn_update"),le(e,n,"nnFinish",uo,"nn_scale_head"),le(e,n,"nnProposeCommitNoDat",co,"nn_propose_commit_nodat"),le(e,n,"nnProposeDatInit",po,"nn_propose_dat_init"),le(e,n,"datInit",fo,"dat_init"),le(e,n,"datCommit",go,"dat_apply_commit"),le(e,n,"renderExport",ar,"export_pack_pos_and_zero_norm",l.pl),le(e,n,"renderExport",ar,"export_accum_face_normals",l.pl),le(e,n,"renderExport",ar,"export_normalize_normals",l.pl),le(e,n,"vertexPatch",Ba,"apply_vertex_patches",d.pl),le(e,n,"vertexPatch",Ba,"apply_range_impulse",d.pl)]),M={bglPredict:i.bgl,bglGather:o.bgl,bglNnReduce:u.bgl,bglExport:l.bgl,bglVertexPatch:d.bgl,pPredict:v,pFinalize:y,pVertexBase:m,pGatherGrad:b,pGatherGradPair:x,pConstraints:w,pNnReducePeak:_,pNnReduceSq:B,pNnReduceFinalize:h,pNnReduceSingleWg:S,pNnEncode:C,pNnUpdate:z,pNnScaleHead:I,pNnProposeCommitNoDat:D,pNnProposeDatInit:A,pDatInit:R,pDatCommit:P,pExportPack:F,pExportNormals:T,pExportNormalize:L,pApplyVertexPatches:V,pApplyRangeImpulse:W};return t==="f16"?n.coreF16=M:n.coreFp32=M,M})();return t==="f16"?n.coreF16Promise=a:n.coreFp32Promise=a,a}function mo(e){let t=at(e);if(t.cloth)return t.cloth;let n={pClothStretch:he(e,t,"energyCloth",za,"cloth_stretch_elements"),pClothBend:he(e,t,"energyClothBend",Wa,"cloth_bend_elements")};return t.cloth=n,n}async function vo(e){let t=at(e);return t.cloth?t.cloth:(t.clothPromise||=(async()=>{let[n,r]=await Promise.all([le(e,t,"energyCloth",za,"cloth_stretch_elements"),le(e,t,"energyClothBend",Wa,"cloth_bend_elements")]);return t.cloth={pClothStretch:n,pClothBend:r},t.cloth})(),t.clothPromise)}function bo(e){let t=at(e);if(t.tet)return t.tet;let n={pTetSnh:he(e,t,"energyTet",Fa,"tet_snh_elements"),pDatTet:he(e,t,"datTruncateTet",Ea,"dat_tet_truncate")};return t.tet=n,n}async function yo(e){let t=at(e);return t.tet?t.tet:(t.tetPromise||=(async()=>{let[n,r]=await Promise.all([le(e,t,"energyTet",Fa,"tet_snh_elements"),le(e,t,"datTruncateTet",Ea,"dat_tet_truncate")]);return t.tet={pTetSnh:n,pDatTet:r},t.tet})(),t.tetPromise)}function xo(e){let t=at(e);if(t.selfContact)return t.selfContact;let n=et(e,"bgl-prefixSum",["uniform","storage","storage","storage"]),r=et(e,"bgl-hashBuild",["uniform","read-only-storage","read-only-storage","storage","storage","storage","storage","storage","storage"]),s=et(e,"bgl-indirectCtrl",["uniform","storage","storage","storage","storage","storage"]),a=et(e,"bgl-condUtils",["uniform","storage","read-only-storage","storage"]),i={bglPrefixSum:n.bgl,bglHashBuild:r.bgl,bglIndirectCtrl:s.bgl,bglCondUtils:a.bgl,pScanSingle2048:he(e,t,"prefixSum",Vt,"scan_single_2048",n.pl),pScanBlocks:he(e,t,"prefixSum",Vt,"scan_blocks",n.pl),pScanBlockSums:he(e,t,"prefixSum",Vt,"scan_block_sums",n.pl),pScanAddOffsets:he(e,t,"prefixSum",Vt,"scan_add_offsets",n.pl),pHashCenters:he(e,t,"spatialHashBuild",$t,"hash_centers_extent",r.pl),pHashKeys:he(e,t,"spatialHashBuild",$t,"hash_keys_histogram",r.pl),pHashScatter:he(e,t,"spatialHashBuild",$t,"hash_scatter",r.pl),pQueryVt:he(e,t,"spatialHashQueryVt",Ta,"query_vt"),pQueryEe:he(e,t,"spatialHashQueryEe",Va,"query_ee"),pContactVt:he(e,t,"energyContactVt",Da,"cloth_vt_gradient"),pContactEe:he(e,t,"energyContactEe",qa,"cloth_ee_gradient"),pDatVt:he(e,t,"datTruncateVt",Na,"dat_vt_truncate"),pDatEe:he(e,t,"datTruncateEe",Ga,"dat_ee_truncate"),pIndirectRefresh:he(e,t,"indirectCtrl",_n,"prepare_refresh_indirect",s.pl),pIndirectFinalizePairs:he(e,t,"indirectCtrl",_n,"finalize_pair_indirect",s.pl),pCondZeroU32:he(e,t,"condUtils",Bn,"cond_zero_u32",a.pl),pCondCopyVec4:he(e,t,"condUtils",Bn,"cond_copy_vec4",a.pl)};return t.selfContact=i,i}async function wo(e){let t=at(e);return t.selfContact?t.selfContact:(t.selfContactPromise||=(async()=>{let n=et(e,"bgl-prefixSum",["uniform","storage","storage","storage"]),r=et(e,"bgl-hashBuild",["uniform","read-only-storage","read-only-storage","storage","storage","storage","storage","storage","storage"]),s=et(e,"bgl-indirectCtrl",["uniform","storage","storage","storage","storage","storage"]),a=et(e,"bgl-condUtils",["uniform","storage","read-only-storage","storage"]),[i,o,u,l,d,c,p,f,g,v,y,m,b,x,w,_,B]=await Promise.all([le(e,t,"prefixSum",Vt,"scan_single_2048",n.pl),le(e,t,"prefixSum",Vt,"scan_blocks",n.pl),le(e,t,"prefixSum",Vt,"scan_block_sums",n.pl),le(e,t,"prefixSum",Vt,"scan_add_offsets",n.pl),le(e,t,"spatialHashBuild",$t,"hash_centers_extent",r.pl),le(e,t,"spatialHashBuild",$t,"hash_keys_histogram",r.pl),le(e,t,"spatialHashBuild",$t,"hash_scatter",r.pl),le(e,t,"spatialHashQueryVt",Ta,"query_vt"),le(e,t,"spatialHashQueryEe",Va,"query_ee"),le(e,t,"energyContactVt",Da,"cloth_vt_gradient"),le(e,t,"energyContactEe",qa,"cloth_ee_gradient"),le(e,t,"datTruncateVt",Na,"dat_vt_truncate"),le(e,t,"datTruncateEe",Ga,"dat_ee_truncate"),le(e,t,"indirectCtrl",_n,"prepare_refresh_indirect",s.pl),le(e,t,"indirectCtrl",_n,"finalize_pair_indirect",s.pl),le(e,t,"condUtils",Bn,"cond_zero_u32",a.pl),le(e,t,"condUtils",Bn,"cond_copy_vec4",a.pl)]);return t.selfContact={bglPrefixSum:n.bgl,bglHashBuild:r.bgl,bglIndirectCtrl:s.bgl,bglCondUtils:a.bgl,pScanSingle2048:i,pScanBlocks:o,pScanBlockSums:u,pScanAddOffsets:l,pHashCenters:d,pHashKeys:c,pHashScatter:p,pQueryVt:f,pQueryEe:g,pContactVt:v,pContactEe:y,pDatVt:m,pDatEe:b,pIndirectRefresh:x,pIndirectFinalizePairs:w,pCondZeroU32:_,pCondCopyVec4:B},t.selfContact})(),t.selfContactPromise)}function _o(e){let t=at(e);if(t.trimesh)return t.trimesh;let n={pBvhTriMesh:he(e,t,"bvhTrimesh",Ia,"trimesh_bvh_contact")};return t.trimesh=n,n}async function Bo(e){let t=at(e);return t.trimesh?t.trimesh:(t.trimeshPromise||=(async()=>{let n=await le(e,t,"bvhTrimesh",Ia,"trimesh_bvh_contact");return t.trimesh={pBvhTriMesh:n},t.trimesh})(),t.trimeshPromise)}function Po(e){let t=at(e);if(t.skinning)return t.skinning;let n=et(e,"bgl-skinNormals",["uniform","read-only-storage","read-only-storage","storage"]),r={bglSkinNormals:n.bgl,pSkinVisual:he(e,t,"renderSkin",La,"skin_visual_mesh"),pSkinNormZero:he(e,t,"skinNormals",Xt,"skin_norm_zero",n.pl),pSkinNormAccum:he(e,t,"skinNormals",Xt,"skin_norm_accum",n.pl),pSkinNormNormalize:he(e,t,"skinNormals",Xt,"skin_norm_normalize",n.pl)};return t.skinning=r,r}async function So(e){let t=at(e);return t.skinning?t.skinning:(t.skinningPromise||=(async()=>{let n=et(e,"bgl-skinNormals",["uniform","read-only-storage","read-only-storage","storage"]),[r,s,a,i]=await Promise.all([le(e,t,"renderSkin",La,"skin_visual_mesh"),le(e,t,"skinNormals",Xt,"skin_norm_zero",n.pl),le(e,t,"skinNormals",Xt,"skin_norm_accum",n.pl),le(e,t,"skinNormals",Xt,"skin_norm_normalize",n.pl)]);return t.skinning={bglSkinNormals:n.bgl,pSkinVisual:r,pSkinNormZero:s,pSkinNormAccum:a,pSkinNormNormalize:i},t.skinning})(),t.skinningPromise)}function Co(e){let t=at(e);if(t.telemetry)return t.telemetry;let n={pBodyTelemetry:he(e,t,"bodyTelemetry",Oa,"reduce_body_telemetry")};return t.telemetry=n,n}async function Ao(e){let t=at(e);return t.telemetry?t.telemetry:(t.telemetryPromise||=(async()=>{let n=await le(e,t,"bodyTelemetry",Oa,"reduce_body_telemetry");return t.telemetry={pBodyTelemetry:n},t.telemetry})(),t.telemetryPromise)}function Ro(e,t="fp32"){let n=at(e),r=t==="f16"?n.rigidF16:n.rigidFp32;if(r)return r;let s=et(e,"bgl-rigidBroadphase",["uniform","read-only-storage","read-only-storage","read-only-storage","read-only-storage","storage","storage","storage"]),a=t==="f16"?"rigidNnEncodeF16":"rigidNnEncode",i=t==="f16"?si:ii,o=t==="f16"?"rigidNnUpdateF16":"rigidNnUpdate",u=t==="f16"?li:oi,l=t==="f16"?"rigidNnScaleF16":"rigidNnScale",d=t==="f16"?di:ui,c={bglBroadphase:s.bgl,pPredict:he(e,n,"rigidPredict",Ua,"rigid_predict"),pJointAngles:he(e,n,"rigidJointAngles",ja,"rigid_update_joint_angles"),pInertiaForce:he(e,n,"rigidForces",Ha,"rigid_inertia_force"),pJointForces:he(e,n,"rigidJoints",Ka,"rigid_joint_forces"),pSyncShapes:he(e,n,"rigidSyncShapes",Qa,"rigid_sync_shapes"),pPlaneContacts:he(e,n,"rigidPlaneContacts",$a,"rigid_plane_contacts"),pBroadphaseClear:he(e,n,"rigidBroadphase",Et,"rigid_broadphase_clear",s.pl),pBroadphaseShapes:he(e,n,"rigidBroadphase",Et,"rigid_broadphase_shapes",s.pl),pBroadphaseColliders:he(e,n,"rigidBroadphase",Et,"rigid_broadphase_colliders",s.pl),pBroadphaseFinalize:he(e,n,"rigidBroadphase",Et,"rigid_broadphase_finalize",s.pl),pNarrowphase:he(e,n,"rigidNarrowphase",Pn,"rigid_narrowphase"),pNarrowphaseFinalize:he(e,n,"rigidNarrowphase",Pn,"rigid_narrowphase_finalize"),pContactsEval:he(e,n,"rigidContactsEval",Xa,"rigid_contacts_eval"),pDeformableCoupling:he(e,n,"rigidCoupling",Ja,"rigid_deformable_contacts"),pAttachments:he(e,n,"rigidAttachments",Ya,"rigid_attachment_forces"),pDatTruncate:he(e,n,"rigidDatTruncate",Za,"rigid_dat_truncate"),pStepStart:he(e,n,"rigidNnStepStart",ei,"rigid_step_start_history"),pTransportGrad:he(e,n,"rigidNnTransportGrad",ti,"rigid_transport_and_grad"),pAccumSq:he(e,n,"rigidNnAccumSq",ni,"rigid_accum_sq"),pBuildFeatures:he(e,n,"rigidNnFeatures",ri,"rigid_build_features"),pPreSingleWg:he(e,n,"rigidNnPreSingleWg",ai,"rigid_pre_single_wg"),pNnEncode:he(e,n,a,i,"rigid_nn_encode"),pNnUpdate:he(e,n,o,u,"rigid_nn_update"),pNnScale:he(e,n,l,d,"rigid_nn_scale"),pApplyCheck:he(e,n,"rigidApply",ci,"rigid_apply_and_check"),pCommitHistory:he(e,n,"rigidCommit",pi,"rigid_commit_history"),pApplyCommitSingleWg:he(e,n,"rigidApplyCommitSingleWg",fi,"rigid_apply_commit_single_wg"),pFinalize:he(e,n,"rigidFinalize",gi,"rigid_finalize")};return t==="f16"?n.rigidF16=c:n.rigidFp32=c,c}async function ko(e,t="fp32"){let n=at(e),r=t==="f16"?n.rigidF16:n.rigidFp32;if(r)return r;let s=t==="f16"?n.rigidF16Promise:n.rigidFp32Promise;if(s)return s;let a=(async()=>{let i=et(e,"bgl-rigidBroadphase",["uniform","read-only-storage","read-only-storage","read-only-storage","read-only-storage","storage","storage","storage"]),o=t==="f16"?"rigidNnEncodeF16":"rigidNnEncode",u=t==="f16"?si:ii,l=t==="f16"?"rigidNnUpdateF16":"rigidNnUpdate",d=t==="f16"?li:oi,c=t==="f16"?"rigidNnScaleF16":"rigidNnScale",p=t==="f16"?di:ui,[f,g,v,y,m,b,x,w,_,B,h,S,C,z,I,D,A,R,P,F,T,L,V,W,M,k,E,N]=await Promise.all([le(e,n,"rigidPredict",Ua,"rigid_predict"),le(e,n,"rigidJointAngles",ja,"rigid_update_joint_angles"),le(e,n,"rigidForces",Ha,"rigid_inertia_force"),le(e,n,"rigidJoints",Ka,"rigid_joint_forces"),le(e,n,"rigidSyncShapes",Qa,"rigid_sync_shapes"),le(e,n,"rigidPlaneContacts",$a,"rigid_plane_contacts"),le(e,n,"rigidBroadphase",Et,"rigid_broadphase_clear",i.pl),le(e,n,"rigidBroadphase",Et,"rigid_broadphase_shapes",i.pl),le(e,n,"rigidBroadphase",Et,"rigid_broadphase_colliders",i.pl),le(e,n,"rigidBroadphase",Et,"rigid_broadphase_finalize",i.pl),le(e,n,"rigidNarrowphase",Pn,"rigid_narrowphase"),le(e,n,"rigidNarrowphase",Pn,"rigid_narrowphase_finalize"),le(e,n,"rigidContactsEval",Xa,"rigid_contacts_eval"),le(e,n,"rigidCoupling",Ja,"rigid_deformable_contacts"),le(e,n,"rigidAttachments",Ya,"rigid_attachment_forces"),le(e,n,"rigidDatTruncate",Za,"rigid_dat_truncate"),le(e,n,"rigidNnStepStart",ei,"rigid_step_start_history"),le(e,n,"rigidNnTransportGrad",ti,"rigid_transport_and_grad"),le(e,n,"rigidNnAccumSq",ni,"rigid_accum_sq"),le(e,n,"rigidNnFeatures",ri,"rigid_build_features"),le(e,n,"rigidNnPreSingleWg",ai,"rigid_pre_single_wg"),le(e,n,o,u,"rigid_nn_encode"),le(e,n,l,d,"rigid_nn_update"),le(e,n,c,p,"rigid_nn_scale"),le(e,n,"rigidApply",ci,"rigid_apply_and_check"),le(e,n,"rigidCommit",pi,"rigid_commit_history"),le(e,n,"rigidApplyCommitSingleWg",fi,"rigid_apply_commit_single_wg"),le(e,n,"rigidFinalize",gi,"rigid_finalize")]),K={bglBroadphase:i.bgl,pPredict:f,pJointAngles:g,pInertiaForce:v,pJointForces:y,pSyncShapes:m,pPlaneContacts:b,pBroadphaseClear:x,pBroadphaseShapes:w,pBroadphaseColliders:_,pBroadphaseFinalize:B,pNarrowphase:h,pNarrowphaseFinalize:S,pContactsEval:C,pDeformableCoupling:z,pAttachments:I,pDatTruncate:D,pStepStart:A,pTransportGrad:R,pAccumSq:P,pBuildFeatures:F,pPreSingleWg:T,pNnEncode:L,pNnUpdate:V,pNnScale:W,pApplyCheck:M,pCommitHistory:k,pApplyCommitSingleWg:E,pFinalize:N};return t==="f16"?n.rigidF16=K:n.rigidFp32=K,K})();return t==="f16"?n.rigidF16Promise=a:n.rigidFp32Promise=a,a}async function Sa(e,t,n="fp32"){let r=[];for(let s of t)s==="cloth"?r.push(vo(e)):s==="tet"?r.push(yo(e)):s==="selfContact"?r.push(wo(e)):s==="trimesh"?r.push(Bo(e)):s==="skinning"?r.push(So(e)):s==="telemetry"?r.push(Ao(e)):s==="rigid"&&r.push(ko(e,n));await Promise.all(r)}var Qt=3,Mo=class{device;weights;pipes;weightsBuf;uPredict;uJointAngles;uForces;uJoints;uSyncShapes;uPlaneContacts;uBroadphase;uNarrowphase;uContactsEval;uCoupling;uAttachments;uDatTruncate;uStepStart;uPre;uNn;uApply;uFinalize;dummyColliderBuf;overflowStagingBuf;overflowPollInFlight=!1;retiredBuffers=[];uniformsDirty=!0;lastDt=NaN;lastGx=NaN;lastGy=NaN;lastGz=NaN;lastInitMode=-1;lastFricEps=NaN;lastBodyCR=NaN;lastBodyCS=NaN;lastDatGamma=NaN;lastNumColliders=-1;lastNumVerts=-1;lastPairCap=-1;lastContactCap=-1;f32Tmp8=new Float32Array(8);u32Tmp8=new Uint32Array(this.f32Tmp8.buffer);f32Tmp4=new Float32Array(4);u32Tmp4=new Uint32Array(this.f32Tmp4.buffer);f32Zero36=new Float32Array(36);u32Zero2=new Uint32Array(2);topo=null;disposed=!1;constructor(e,t,n="fp32"){this.device=e,this.weights=t,this.pipes=Ro(e,n),this.weightsBuf=n==="f16"?ze(e,"nedo-rigid-weights-f16",ya(t.fp32)):ze(e,"nedo-rigid-weights-fp32",ba(t.fp32));let r=(s,a)=>e.createBuffer({label:a,size:mt(s),usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});this.uPredict=r(32,"u-rigid-predict"),this.uJointAngles=r(16,"u-rigid-joint-angles"),this.uForces=r(32,"u-rigid-forces"),this.uJoints=r(16,"u-rigid-joints"),this.uSyncShapes=r(16,"u-rigid-sync-shapes"),this.uPlaneContacts=r(16,"u-rigid-plane-contacts"),this.uBroadphase=r(32,"u-rigid-broadphase"),this.uNarrowphase=r(16,"u-rigid-narrowphase"),this.uContactsEval=r(16,"u-rigid-contacts-eval"),this.uCoupling=r(32,"u-rigid-coupling"),this.uAttachments=r(16,"u-rigid-attachments"),this.uDatTruncate=r(16,"u-rigid-dat-truncate"),this.uStepStart=r(32,"u-rigid-step-start"),this.uPre=r(16,"u-rigid-pre"),this.uNn=r(16,"u-rigid-nn"),this.uApply=r(16,"u-rigid-apply"),this.uFinalize=r(32,"u-rigid-finalize"),this.dummyColliderBuf=Ee(e,"rigid-dummy-collider",112),this.overflowStagingBuf=e.createBuffer({label:"rigid-overflow-staging",size:16,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST})}get rigidContactEnabled(){return this.topo?.rigidContactEnabled??!1}get contactCapacity(){return this.topo?.contactCap??0}get pairCapacity(){return this.topo?.pairCap??0}get bodyCount(){return this.topo?.numBodies??0}get shapeCount(){return this.topo?.numShapes??0}get attachmentCount(){return this.topo?.numAttachments??0}get latestReadbackSeq(){return this.topo?.latestSeq??0}get latestReadbackStepCount(){return this.topo?.latestStepCount??0}get latestReadbackSimTime(){return this.topo?.latestSimTime??0}getLatestBodyStates(){return this.topo?.latestStates??null}retireBuffer(e){if(this.retiredBuffers.push(e),this.retiredBuffers.length>=8){let t=this.retiredBuffers;this.retiredBuffers=[],this.device.queue.onSubmittedWorkDone().then(()=>{for(let n of t)n.destroy()})}}uploadTopology(e,t=0,n=0){if(this.destroyTopology(!0),this.uniformsDirty=!0,e.numBodies<=0)return;let r=this.device,s=e.numBodies,a=Math.max(e.numObjects,1),i=Math.max(e.numGroups,1),o=e.numJoints,u=e.numShapes,l=e.numAttachments,d=ze(r,"rigid-bodyPose",e.bodyPose),c=ze(r,"rigid-bodyPosePrev",e.bodyPose),p=ze(r,"rigid-bodyPoseRest",e.bodyPoseRest),f=ze(r,"rigid-bodyInertiaPose",e.bodyPose),g=ze(r,"rigid-bodyVel",e.bodyVel),v=ze(r,"rigid-bodyExtWrench",e.bodyExtWrench),y=ze(r,"rigid-bodyMassProps",e.bodyMassProps),m=Ee(r,"rigid-bodyForceTorque",s*32),b=new Float32Array(s*16);for(let G=0;G<s;G++)b[G*16+0]=e.bodyPose[G*8+0],b[G*16+1]=e.bodyPose[G*8+1],b[G*16+2]=e.bodyPose[G*8+2],b[G*16+4]=e.bodyPose[G*8+4],b[G*16+5]=e.bodyPose[G*8+5],b[G*16+6]=e.bodyPose[G*8+6],b[G*16+7]=e.bodyPose[G*8+7],b[G*16+8]=e.bodyVel[G*8+0],b[G*16+9]=e.bodyVel[G*8+1],b[G*16+10]=e.bodyVel[G*8+2],b[G*16+11]=e.bodyVel[G*8+3],b[G*16+12]=e.bodyVel[G*8+4],b[G*16+13]=e.bodyVel[G*8+5],b[G*16+14]=e.bodyVel[G*8+6];let x=ze(r,"rigid-bodyReadback",b),w=o>0?ze(r,"rigid-jointMeta",e.jointMeta):Ee(r,"rigid-jointMeta-empty",128),_=o>0?ze(r,"rigid-jointControl",e.jointControl):Ee(r,"rigid-jointControl-empty",16),B=u>0?ze(r,"rigid-shapes",e.rigidShapes):Ee(r,"rigid-shapes-empty",64),h=Ee(r,"rigid-shapeWorld",Math.max(u,1)*7*16),S=l>0?ze(r,"rigid-attachments",e.attachments):Ee(r,"rigid-attachments-empty",32),C=new Float32Array(s*4);for(let G=0;G<s;G++)C[G*4+3]=1;let z=ze(r,"rigid-histRot",C),I=Ee(r,"rigid-histData",s*36*4),D=Ee(r,"rigid-gradBody",s*6*4),A=Ee(r,"rigid-features",s*42*4),R=Ee(r,"rigid-h0V",s*96*16),P=Ee(r,"rigid-dirProp",s*12*4),F=ze(r,"rigid-objMeta",e.objFreeCount.length>0?e.objFreeCount:new Float32Array([1])),T=Ee(r,"rigid-objStats",a*16),L=Math.log(this.weights.initialScale),V=Math.log(this.weights.initialRotationalScale>0?this.weights.initialRotationalScale:this.weights.initialScale),W=new Float32Array(i*8);for(let G=0;G<i;G++)W[G*8+0]=L,W[G*8+1]=V,W[G*8+2]=L,W[G*8+3]=V,W[G*8+4]=L,W[G*8+5]=V,W[G*8+6]=e.groupInvSize[G]??1,W[G*8+7]=0;let M=ze(r,"rigid-groupState",W),k=Ee(r,"rigid-poolAtomic",i*192*4),E=Lt(e.jointEdges,s),N=ze(r,"rigid-graphRowPtr",E.rowPtr),K=ze(r,"rigid-graphColIdx",E.colIndices),j=Lt(e.excludedBodyEdges??new Uint32Array,s),O=ze(r,"rigid-exclRowPtr",j.rowPtr),Q=ze(r,"rigid-exclColIdx",j.colIndices.length>0?j.colIndices:new Uint32Array(1)),q=e.rigidContactEnabled??!0,U=e.contactDetectionMargin??.01,X=Math.max(1,e.contactCapacity??4096),ee=Math.max(256,X),H=Ee(r,"rigid-candidatePairs",ee*8),re=Ee(r,"rigid-contacts",X*96),ae=r.createBuffer({label:"rigid-contactMeta",size:16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),ne=r.createBuffer({label:"rigid-indirectArgs",size:32,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.INDIRECT|GPUBufferUsage.COPY_DST});this.u32Tmp4[0]=o,this.u32Tmp4[1]=0,this.u32Tmp4[2]=0,this.u32Tmp4[3]=0,r.queue.writeBuffer(this.uJointAngles,0,this.u32Tmp4),this.u32Tmp4[0]=u,r.queue.writeBuffer(this.uSyncShapes,0,this.u32Tmp4),this.u32Tmp4[0]=s,this.u32Tmp4[1]=a,r.queue.writeBuffer(this.uPre,0,this.u32Tmp4),this.u32Tmp4[0]=s,this.u32Tmp4[1]=i,this.u32Tmp4[2]=+(this.weights.scaleResponse==="log_reciprocal"),this.u32Tmp4[3]=0,r.queue.writeBuffer(this.uNn,0,this.u32Tmp4),this.u32Tmp4[0]=s,this.u32Tmp4[1]=i,this.u32Tmp4[2]=a,this.u32Tmp4[3]=0,r.queue.writeBuffer(this.uApply,0,this.u32Tmp4),this.u32Tmp8[0]=s,this.u32Tmp8[1]=i,this.u32Tmp8[2]=+(e.historyAtStepStart==="clear"||e.historyAtStepStart==="keep_scale"),this.u32Tmp8[3]=+(e.historyAtStepStart==="clear"||e.historyAtStepStart==="reset_scale"),this.f32Tmp8[4]=this.weights.scaleCarryRatio>=1?Math.log(this.weights.scaleCarryRatio):0,this.u32Tmp8[5]=0,this.u32Tmp8[6]=0,this.u32Tmp8[7]=0,r.queue.writeBuffer(this.uStepStart,0,this.u32Tmp8);let ue=mt(s*64),Z=[];for(let G=0;G<Qt;G++)Z.push(r.createBuffer({label:`rigid-readback-ring-${G}`,size:ue,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}));let Y=(G,$)=>r.createBindGroup({layout:G.getBindGroupLayout(0),entries:$.map((oe,fe)=>({binding:fe,resource:{buffer:oe}}))}),J=this.pipes;this.topo={numBodies:s,numObjects:a,numGroups:i,numJoints:o,numShapes:u,numAttachments:l,historyAtStepStart:e.historyAtStepStart,rigidContactEnabled:q,hadRigidPairSources:!1,contactDetectionMargin:U,pairCap:ee,contactCap:X,bodyPose:d,bodyPosePrev:c,bodyPoseRest:p,bodyInertiaPose:f,bodyVel:g,bodyExtWrench:v,bodyMassProps:y,bodyForceTorque:m,bodyReadback:x,jointMeta:w,jointControl:_,rigidShapes:B,shapeWorld:h,attachments:S,histRot:z,histData:I,gradBody:D,features:A,h0V:R,dirProp:P,objMeta:F,objStats:T,groupState:M,poolAtomic:k,graphRowPtr:N,graphColIdx:K,excludedRowPtr:O,excludedColIdx:Q,candidatePairs:H,rigidContacts:re,rigidContactMeta:ae,rigidIndirectArgs:ne,ringBufs:Z,ringState:new Uint8Array(Qt),ringStepCount:new Float64Array(Qt),ringSimTime:new Float64Array(Qt),ringCopySlot:-1,latestStates:b,latestSeq:0,latestStepCount:t,latestSimTime:n,bgPredict:Y(J.pPredict,[this.uPredict,d,c,f,g,v,y]),bgJointAngles:Y(J.pJointAngles,[this.uJointAngles,d,p,w,_]),bgInertiaForce:Y(J.pInertiaForce,[this.uForces,d,f,y,m]),bgJointForces:Y(J.pJointForces,[this.uJoints,d,c,p,y,w,_,m]),bgSyncShapes:Y(J.pSyncShapes,[this.uSyncShapes,d,c,y,B,h]),bgStepStart:Y(J.pStepStart,[this.uStepStart,I,M]),bgTransportGrad:Y(J.pTransportGrad,[this.uPre,d,y,m,z,I,D,T]),bgAccumSq:Y(J.pAccumSq,[this.uPre,y,D,T]),bgBuildFeatures:Y(J.pBuildFeatures,[this.uPre,y,D,I,T,F,A]),bgPreSingleWg:Y(J.pPreSingleWg,[this.uPre,d,y,m,z,I,D,F,A]),bgNnEncode:Y(J.pNnEncode,[this.uNn,A,this.weightsBuf,R]),bgNnUpdate:Y(J.pNnUpdate,[this.uNn,R,N,K,y,this.weightsBuf,P,k]),bgNnScale:Y(J.pNnScale,[this.uNn,k,this.weightsBuf,M]),bgApplyCheck:Y(J.pApplyCheck,[this.uApply,z,y,D,P,d,M]),bgCommitHistory:Y(J.pCommitHistory,[this.uApply,y,D,P,M,I,T]),bgApplyCommitSingleWg:Y(J.pApplyCommitSingleWg,[this.uApply,z,y,D,P,d,M,I]),bgFinalize:Y(J.pFinalize,[this.uFinalize,d,c,y,g,x]),bgPlaneContacts:null,bgPlaneCollidersRef:null,bgBroadphase:null,bgNarrowphase:null,bgNarrowphaseFinalize:null,bgContactsEval:null,bgRigidContactCollidersRef:null,bgCoupling:null,bgCouplingGradRef:null,bgAttachments:null,bgAttachmentsGradRef:null,bgDatTruncate:null,bgDatRef:null}}writeJointTargets(e,t,n){!this.topo||e<0||e>=this.topo.numJoints||(this.f32Tmp4[0]=t,this.f32Tmp4[1]=n,this.device.queue.writeBuffer(this.topo.jointControl,e*16,this.f32Tmp4,0,2))}encodeUploadExtWrenches(e,t,n){this.topo&&n.byteLength!==0&&t(e,this.topo.bodyExtWrench,0,n,n.byteLength)}writeBodyPose(e,t,n,r=!1){if(!this.topo||e<0||e>=this.topo.numBodies)return;this.f32Tmp8[0]=t[0],this.f32Tmp8[1]=t[1],this.f32Tmp8[2]=t[2],this.f32Tmp8[3]=0,this.f32Tmp8[4]=n[0],this.f32Tmp8[5]=n[1],this.f32Tmp8[6]=n[2],this.f32Tmp8[7]=n[3],this.device.queue.writeBuffer(this.topo.bodyPose,e*32,this.f32Tmp8),r&&this.device.queue.writeBuffer(this.topo.bodyPosePrev,e*32,this.f32Tmp8);let s=e*16;this.topo.latestStates[s+0]=t[0],this.topo.latestStates[s+1]=t[1],this.topo.latestStates[s+2]=t[2],this.topo.latestStates[s+4]=n[0],this.topo.latestStates[s+5]=n[1],this.topo.latestStates[s+6]=n[2],this.topo.latestStates[s+7]=n[3]}writeBodyVelocity(e,t,n,r,s){if(!this.topo||e<0||e>=this.topo.numBodies)return;this.f32Tmp8[0]=t[0],this.f32Tmp8[1]=t[1],this.f32Tmp8[2]=t[2],this.f32Tmp8[3]=r,this.f32Tmp8[4]=n[0],this.f32Tmp8[5]=n[1],this.f32Tmp8[6]=n[2],this.f32Tmp8[7]=s,this.device.queue.writeBuffer(this.topo.bodyVel,e*32,this.f32Tmp8);let a=e*16;this.topo.latestStates[a+8]=t[0],this.topo.latestStates[a+9]=t[1],this.topo.latestStates[a+10]=t[2],this.topo.latestStates[a+11]=r,this.topo.latestStates[a+12]=n[0],this.topo.latestStates[a+13]=n[1],this.topo.latestStates[a+14]=n[2]}resetBody(e,t,n,r,s,a,i){let o=this.topo;if(!o||e<0||e>=o.numBodies)return;this.writeBodyPose(e,t,n,!0),this.writeBodyVelocity(e,r,s,a,i);let u=o.latestStates.subarray(e*16,e*16+16);this.device.queue.writeBuffer(o.bodyReadback,e*64,u),this.f32Tmp8.fill(0),this.device.queue.writeBuffer(o.bodyExtWrench,e*32,this.f32Tmp8),this.device.queue.writeBuffer(o.histData,e*36*4,this.f32Zero36),this.f32Tmp4[0]=n[0],this.f32Tmp4[1]=n[1],this.f32Tmp4[2]=n[2],this.f32Tmp4[3]=n[3],this.device.queue.writeBuffer(o.histRot,e*16,this.f32Tmp4)}encodeStepUniforms(e,t,n,r,s,a){let i=this.topo;if(!i)return;let o=i.rigidContactEnabled&&i.numShapes>0&&(i.numShapes>=2||s>0);i.hadRigidPairSources&&!o&&e.clearBuffer(i.rigidContactMeta,0,8),i.hadRigidPairSources=o;let u=n.gravity[0],l=n.gravity[1],d=n.gravity[2];if(!this.uniformsDirty&&this.lastDt===n.dt&&this.lastGx===u&&this.lastGy===l&&this.lastGz===d&&this.lastInitMode===n.initMode&&this.lastFricEps===n.frictionEps&&this.lastBodyCR===n.bodyContactRadius&&this.lastBodyCS===n.bodyContactStiffness&&this.lastDatGamma===n.datGamma&&this.lastNumColliders===r&&this.lastNumVerts===a&&this.lastPairCap===i.pairCap&&this.lastContactCap===i.contactCap)return;this.uniformsDirty=!1,this.lastDt=n.dt,this.lastGx=u,this.lastGy=l,this.lastGz=d,this.lastInitMode=n.initMode,this.lastFricEps=n.frictionEps,this.lastBodyCR=n.bodyContactRadius,this.lastBodyCS=n.bodyContactStiffness,this.lastDatGamma=n.datGamma,this.lastNumColliders=r,this.lastNumVerts=a,this.lastPairCap=i.pairCap,this.lastContactCap=i.contactCap;let c=1/n.dt,p=c*c;this.f32Tmp8[0]=n.dt,this.f32Tmp8[1]=u,this.f32Tmp8[2]=l,this.f32Tmp8[3]=d,this.u32Tmp8[4]=i.numBodies,this.u32Tmp8[5]=i.numJoints,this.u32Tmp8[6]=n.initMode,this.u32Tmp8[7]=0,t(e,this.uPredict,0,this.f32Tmp8,32),this.f32Tmp8[0]=n.dt,this.f32Tmp8[1]=c,this.f32Tmp8[2]=p,this.f32Tmp8[3]=n.frictionEps*n.dt,this.u32Tmp8[4]=i.numBodies,this.u32Tmp8[5]=i.numShapes,this.u32Tmp8[6]=r,this.u32Tmp8[7]=0,t(e,this.uForces,0,this.f32Tmp8,32),this.f32Tmp4[0]=n.dt,this.f32Tmp4[1]=c,this.u32Tmp4[2]=i.numJoints,this.u32Tmp4[3]=0,t(e,this.uJoints,0,this.f32Tmp4,16),this.f32Tmp4[0]=c,this.f32Tmp4[1]=n.frictionEps*n.dt,this.u32Tmp4[2]=i.numShapes,this.u32Tmp4[3]=r,t(e,this.uPlaneContacts,0,this.f32Tmp4,16),this.u32Tmp8[0]=i.numShapes,this.u32Tmp8[1]=r,this.u32Tmp8[2]=i.pairCap,this.u32Tmp8[3]=i.contactCap,this.f32Tmp8[4]=i.contactDetectionMargin,this.f32Tmp8[5]=0,this.f32Tmp8[6]=0,this.f32Tmp8[7]=0,t(e,this.uBroadphase,0,this.f32Tmp8,32),this.u32Tmp4[0]=i.pairCap,this.u32Tmp4[1]=i.contactCap,this.f32Tmp4[2]=i.contactDetectionMargin,this.u32Tmp4[3]=0,t(e,this.uNarrowphase,0,this.f32Tmp4,16),this.f32Tmp4[0]=c,this.f32Tmp4[1]=n.frictionEps*n.dt,this.u32Tmp4[2]=i.contactCap,this.u32Tmp4[3]=0,t(e,this.uContactsEval,0,this.f32Tmp4,16),this.f32Tmp8[0]=n.bodyContactRadius,this.f32Tmp8[1]=n.bodyContactStiffness,this.f32Tmp8[2]=n.frictionEps*n.dt,this.u32Tmp8[3]=a,this.u32Tmp8[4]=i.numShapes,this.u32Tmp8[5]=0,this.u32Tmp8[6]=0,this.u32Tmp8[7]=0,t(e,this.uCoupling,0,this.f32Tmp8,32),this.f32Tmp4[0]=c,this.u32Tmp4[1]=i.numAttachments,this.u32Tmp4[2]=0,this.u32Tmp4[3]=0,t(e,this.uAttachments,0,this.f32Tmp4,16),this.u32Tmp4[0]=a,this.u32Tmp4[1]=i.numShapes,this.f32Tmp4[2]=n.datGamma,this.u32Tmp4[3]=0,t(e,this.uDatTruncate,0,this.f32Tmp4,16),this.f32Tmp8[0]=c,this.f32Tmp8[1]=u,this.f32Tmp8[2]=l,this.f32Tmp8[3]=d,this.u32Tmp8[4]=i.numBodies,this.u32Tmp8[5]=0,this.u32Tmp8[6]=0,this.u32Tmp8[7]=0,t(e,this.uFinalize,0,this.f32Tmp8,32)}encodePredictInPass(e){let t=this.topo;t&&t.numBodies!==0&&(t.numJoints>0&&(e.setPipeline(this.pipes.pJointAngles),e.setBindGroup(0,t.bgJointAngles),e.dispatchWorkgroups(Math.ceil(t.numJoints/64))),e.setPipeline(this.pipes.pPredict),e.setBindGroup(0,t.bgPredict),e.dispatchWorkgroups(Math.ceil(t.numBodies/64)),t.numShapes>0&&(e.setPipeline(this.pipes.pSyncShapes),e.setBindGroup(0,t.bgSyncShapes),e.dispatchWorkgroups(Math.ceil(t.numShapes/64))))}ensureRigidContactBindGroups(e,t){let n=t??this.dummyColliderBuf;e.bgRigidContactCollidersRef===n&&e.bgBroadphase&&e.bgNarrowphase&&e.bgNarrowphaseFinalize&&e.bgContactsEval||(e.bgRigidContactCollidersRef=n,e.bgBroadphase=this.device.createBindGroup({layout:this.pipes.bglBroadphase,entries:[{binding:0,resource:{buffer:this.uBroadphase}},{binding:1,resource:{buffer:e.shapeWorld}},{binding:2,resource:{buffer:n}},{binding:3,resource:{buffer:e.excludedRowPtr}},{binding:4,resource:{buffer:e.excludedColIdx}},{binding:5,resource:{buffer:e.candidatePairs}},{binding:6,resource:{buffer:e.rigidContactMeta}},{binding:7,resource:{buffer:e.rigidIndirectArgs}}]}),e.bgNarrowphase=this.device.createBindGroup({layout:this.pipes.pNarrowphase.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uNarrowphase}},{binding:1,resource:{buffer:e.shapeWorld}},{binding:2,resource:{buffer:e.bodyPose}},{binding:3,resource:{buffer:n}},{binding:4,resource:{buffer:e.candidatePairs}},{binding:5,resource:{buffer:e.rigidContacts}},{binding:6,resource:{buffer:e.rigidContactMeta}}]}),e.bgNarrowphaseFinalize=this.device.createBindGroup({layout:this.pipes.pNarrowphaseFinalize.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uNarrowphase}},{binding:6,resource:{buffer:e.rigidContactMeta}},{binding:7,resource:{buffer:e.rigidIndirectArgs}}]}),e.bgContactsEval=this.device.createBindGroup({layout:this.pipes.pContactsEval.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uContactsEval}},{binding:1,resource:{buffer:e.rigidContacts}},{binding:2,resource:{buffer:e.rigidContactMeta}},{binding:3,resource:{buffer:e.bodyPose}},{binding:4,resource:{buffer:e.bodyPosePrev}},{binding:5,resource:{buffer:e.bodyMassProps}},{binding:6,resource:{buffer:n}},{binding:7,resource:{buffer:e.bodyForceTorque}}]}))}encodeDetectContactsInPass(e,t,n,r){let s=this.topo;if(s&&s.rigidContactEnabled&&s.numShapes!==0&&!(s.numShapes<2&&r===0)){if(this.ensureRigidContactBindGroups(s,t),e.setPipeline(this.pipes.pBroadphaseClear),e.setBindGroup(0,s.bgBroadphase),e.dispatchWorkgroups(1),s.numShapes>=2){let a=Math.ceil(s.numShapes/8);e.setPipeline(this.pipes.pBroadphaseShapes),e.setBindGroup(0,s.bgBroadphase),e.dispatchWorkgroups(a,a,1)}r>0&&n>0&&t&&(e.setPipeline(this.pipes.pBroadphaseColliders),e.setBindGroup(0,s.bgBroadphase),e.dispatchWorkgroups(Math.ceil(n*s.numShapes/64))),e.setPipeline(this.pipes.pBroadphaseFinalize),e.setBindGroup(0,s.bgBroadphase),e.dispatchWorkgroups(1),e.setPipeline(this.pipes.pNarrowphase),e.setBindGroup(0,s.bgNarrowphase),e.dispatchWorkgroupsIndirect(s.rigidIndirectArgs,0),e.setPipeline(this.pipes.pNarrowphaseFinalize),e.setBindGroup(0,s.bgNarrowphaseFinalize),e.dispatchWorkgroups(1)}}encodeBaseForcesInPass(e,t,n,r,s=!1){let a=this.topo;a&&a.numBodies!==0&&(a.numShapes>0&&n>0&&t&&a.bgPlaneCollidersRef!==t&&(a.bgPlaneCollidersRef=t,a.bgPlaneContacts=this.device.createBindGroup({layout:this.pipes.pPlaneContacts.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uPlaneContacts}},{binding:1,resource:{buffer:a.shapeWorld}},{binding:2,resource:{buffer:t}},{binding:3,resource:{buffer:a.bodyForceTorque}}]})),e.setPipeline(this.pipes.pInertiaForce),e.setBindGroup(0,a.bgInertiaForce),e.dispatchWorkgroups(Math.ceil(a.numBodies/64)),a.numShapes>0&&!s&&(e.setPipeline(this.pipes.pSyncShapes),e.setBindGroup(0,a.bgSyncShapes),e.dispatchWorkgroups(Math.ceil(a.numShapes/64))),a.numJoints>0&&(e.setPipeline(this.pipes.pJointForces),e.setBindGroup(0,a.bgJointForces),e.dispatchWorkgroups(Math.ceil(a.numJoints/64))),a.numShapes>0&&n>0&&a.bgPlaneContacts&&(e.setPipeline(this.pipes.pPlaneContacts),e.setBindGroup(0,a.bgPlaneContacts),e.dispatchWorkgroups(Math.ceil(a.numShapes/64))),a.rigidContactEnabled&&a.numShapes>0&&(a.numShapes>=2||r>0)&&(this.ensureRigidContactBindGroups(a,t),e.setPipeline(this.pipes.pContactsEval),e.setBindGroup(0,a.bgContactsEval),e.dispatchWorkgroupsIndirect(a.rigidIndirectArgs,16)))}encodeDeformableCouplingInPass(e,t,n,r,s,a){let i=this.topo;!i||a===0||i.numShapes===0&&i.numAttachments===0||(i.numShapes>0&&i.bgCouplingGradRef!==s&&(i.bgCouplingGradRef=s,i.bgCoupling=this.device.createBindGroup({layout:this.pipes.pDeformableCoupling.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uCoupling}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:n}},{binding:3,resource:{buffer:r}},{binding:4,resource:{buffer:i.shapeWorld}},{binding:5,resource:{buffer:s}},{binding:6,resource:{buffer:i.bodyForceTorque}}]})),i.numAttachments>0&&i.bgAttachmentsGradRef!==s&&(i.bgAttachmentsGradRef=s,i.bgAttachments=this.device.createBindGroup({layout:this.pipes.pAttachments.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uAttachments}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:n}},{binding:3,resource:{buffer:i.bodyPose}},{binding:4,resource:{buffer:i.bodyPosePrev}},{binding:5,resource:{buffer:i.bodyMassProps}},{binding:6,resource:{buffer:i.attachments}},{binding:7,resource:{buffer:s}},{binding:8,resource:{buffer:i.bodyForceTorque}}]})),i.numShapes>0&&i.bgCoupling&&(e.setPipeline(this.pipes.pDeformableCoupling),e.setBindGroup(0,i.bgCoupling),e.dispatchWorkgroups(Math.ceil(a/64))),i.numAttachments>0&&i.bgAttachments&&(e.setPipeline(this.pipes.pAttachments),e.setBindGroup(0,i.bgAttachments),e.dispatchWorkgroups(Math.ceil(i.numAttachments/64))))}encodeDatTruncateInPass(e,t,n,r,s,a=null,i=0){let o=this.topo;o&&o.numShapes!==0&&s!==0&&(o.bgDatRef!==r&&(o.bgDatRef=r,o.bgDatTruncate=this.device.createBindGroup({layout:this.pipes.pDatTruncate.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uDatTruncate}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:n}},{binding:3,resource:{buffer:o.shapeWorld}},{binding:4,resource:{buffer:r}}]})),e.setPipeline(this.pipes.pDatTruncate),e.setBindGroup(0,o.bgDatTruncate),a?e.dispatchWorkgroupsIndirect(a,i):e.dispatchWorkgroups(Math.ceil(s/64)))}encodeOptimizerIterationInPass(e,t){let n=this.topo;if(!n||n.numBodies===0)return;let r=Math.ceil(n.numBodies/64),s=Math.ceil(Math.max(n.numBodies,n.numGroups)/64);t&&(e.setPipeline(this.pipes.pStepStart),e.setBindGroup(0,n.bgStepStart),e.dispatchWorkgroups(s));let a=n.numBodies<=64&&n.numObjects<=64&&n.numGroups<=64;a?(e.setPipeline(this.pipes.pPreSingleWg),e.setBindGroup(0,n.bgPreSingleWg),e.dispatchWorkgroups(1)):(e.setPipeline(this.pipes.pTransportGrad),e.setBindGroup(0,n.bgTransportGrad),e.dispatchWorkgroups(r),e.setPipeline(this.pipes.pAccumSq),e.setBindGroup(0,n.bgAccumSq),e.dispatchWorkgroups(r),e.setPipeline(this.pipes.pBuildFeatures),e.setBindGroup(0,n.bgBuildFeatures),e.dispatchWorkgroups(r)),e.setPipeline(this.pipes.pNnEncode),e.setBindGroup(0,n.bgNnEncode),e.dispatchWorkgroups(n.numBodies),e.setPipeline(this.pipes.pNnUpdate),e.setBindGroup(0,n.bgNnUpdate),e.dispatchWorkgroups(n.numBodies),e.setPipeline(this.pipes.pNnScale),e.setBindGroup(0,n.bgNnScale),e.dispatchWorkgroups(n.numGroups),a?(e.setPipeline(this.pipes.pApplyCommitSingleWg),e.setBindGroup(0,n.bgApplyCommitSingleWg),e.dispatchWorkgroups(1)):(e.setPipeline(this.pipes.pApplyCheck),e.setBindGroup(0,n.bgApplyCheck),e.dispatchWorkgroups(r),e.setPipeline(this.pipes.pCommitHistory),e.setBindGroup(0,n.bgCommitHistory),e.dispatchWorkgroups(s))}encodeFinalizeInPass(e){let t=this.topo;t&&t.numBodies!==0&&(e.setPipeline(this.pipes.pFinalize),e.setBindGroup(0,t.bgFinalize),e.dispatchWorkgroups(Math.ceil(t.numBodies/64)))}encodeRingReadbackCopy(e,t=0,n=0){let r=this.topo;if(r&&r.numBodies!==0)if(r.ringCopySlot>=0){let s=r.ringCopySlot;e.copyBufferToBuffer(r.bodyReadback,0,r.ringBufs[s],0,r.numBodies*64),r.ringStepCount[s]=t,r.ringSimTime[s]=n}else{for(let s=0;s<Qt;s++)if(r.ringState[s]===2)return;for(let s=0;s<Qt;s++)if(r.ringState[s]===0){e.copyBufferToBuffer(r.bodyReadback,0,r.ringBufs[s],0,r.numBodies*64),r.ringStepCount[s]=t,r.ringSimTime[s]=n,r.ringState[s]=1,r.ringCopySlot=s;return}}}scheduleRingMap(){let e=this.topo;if(!e||e.ringCopySlot<0)return;let t=e.ringCopySlot;e.ringCopySlot=-1,e.ringState[t]=2;let n=e.ringBufs[t],r=e,s=e.ringStepCount[t],a=e.ringSimTime[t];n.mapAsync(GPUMapMode.READ).then(()=>{if(this.disposed||this.topo!==r){try{n.unmap()}catch{}return}let i=new Float32Array(n.getMappedRange(),0,r.numBodies*16);r.latestStates.set(i),r.latestStepCount=s,r.latestSimTime=a,r.latestSeq+=1,n.unmap(),r.ringState[t]=0}).catch(()=>{this.topo===r&&(r.ringState[t]=0)})}async readBodyStatesNow(e,t){let n=this.topo;if(!n||n.numBodies===0)return new Float32Array;let r=mt(n.numBodies*64),s=this.device.createBuffer({label:"rigid-read-now",size:r,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),a=this.device.createCommandEncoder({label:"rigid-read-now-enc"});a.copyBufferToBuffer(n.bodyReadback,0,s,0,n.numBodies*64),this.device.queue.submit([a.finish()]),await s.mapAsync(GPUMapMode.READ);let i=new Float32Array(n.numBodies*16);return i.set(new Float32Array(s.getMappedRange(),0,n.numBodies*16)),s.unmap(),s.destroy(),n.latestStates.set(i),e!==void 0&&(n.latestStepCount=e),t!==void 0&&(n.latestSimTime=t),n.latestSeq+=1,i}getMaxRigidContactCapacity(){let e=this.device.limits.maxStorageBufferBindingSize??134217728;return Math.max(1024,Math.floor(e/96))}clearOverflowCounters(){let e=this.topo;e&&this.device.queue.writeBuffer(e.rigidContactMeta,8,this.u32Zero2)}growContactBuffers(e,t){let n=this.topo;if(!n)return{pairCapacity:0,contactCapacity:0};let r=this.getMaxRigidContactCapacity(),s=Math.max(1024,Math.floor((this.device.limits.maxStorageBufferBindingSize??134217728)/8)),a=Math.max(n.pairCap,Math.min(s,Math.floor(e))),i=Math.max(n.contactCap,Math.min(r,Math.floor(t)));return a>n.pairCap&&(this.retireBuffer(n.candidatePairs),n.candidatePairs=Ee(this.device,"rigid-candidatePairs",a*8),n.pairCap=a,n.bgRigidContactCollidersRef=null,this.uniformsDirty=!0),i>n.contactCap&&(this.retireBuffer(n.rigidContacts),n.rigidContacts=Ee(this.device,"rigid-contacts",i*96),n.contactCap=i,n.bgRigidContactCollidersRef=null,this.uniformsDirty=!0),{pairCapacity:n.pairCap,contactCapacity:n.contactCap}}async readContactDiagnostics(){let e=this.topo;if(!e||!e.rigidContactEnabled||e.numShapes===0)return{activeContacts:0,pairOverflow:0,contactOverflow:0,pairCapacity:e?.pairCap??0,contactCapacity:e?.contactCap??0};let t=this.device.createBuffer({label:"rigid-contact-diag-read",size:16,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),n=this.device.createCommandEncoder({label:"rigid-contact-diag-enc"});n.copyBufferToBuffer(e.rigidContactMeta,0,t,0,16),this.device.queue.submit([n.finish()]),await t.mapAsync(GPUMapMode.READ);let r=new Uint32Array(t.getMappedRange(),0,4),s=Math.min(r[1],e.contactCap),a=r[2],i=r[3];return t.unmap(),t.destroy(),{activeContacts:s,pairOverflow:a,contactOverflow:i,pairCapacity:e.pairCap,contactCapacity:e.contactCap}}encodeOverflowCopyIfIdle(e){let t=this.topo;return this.disposed||!t||!t.rigidContactEnabled||t.numShapes===0||this.overflowPollInFlight?null:(this.overflowPollInFlight=!0,e.copyBufferToBuffer(t.rigidContactMeta,0,this.overflowStagingBuf,0,16),t)}finishOverflowPollAsync(e,t){this.overflowStagingBuf.mapAsync(GPUMapMode.READ).then(()=>{if(this.disposed){try{this.overflowStagingBuf.unmap()}catch{}this.overflowPollInFlight=!1;return}let n=new Uint32Array(this.overflowStagingBuf.getMappedRange(),0,4),r=n[2],s=n[3];this.overflowStagingBuf.unmap(),this.overflowPollInFlight=!1,this.topo===e&&(r>0||s>0)&&t(r,s,e.pairCap,e.contactCap)}).catch(()=>{this.overflowPollInFlight=!1})}pollOverflowAsync(e){let t=this.device.createCommandEncoder({label:"rigid-overflow-poll"}),n=this.encodeOverflowCopyIfIdle(t);n&&(this.device.queue.submit([t.finish()]),this.finishOverflowPollAsync(n,e))}destroyTopology(e=!1){let t=this.topo;if(t){this.topo=null;for(let n of[t.bodyPose,t.bodyPosePrev,t.bodyPoseRest,t.bodyInertiaPose,t.bodyVel,t.bodyExtWrench,t.bodyMassProps,t.bodyForceTorque,t.bodyReadback,t.jointMeta,t.jointControl,t.rigidShapes,t.shapeWorld,t.attachments,t.histRot,t.histData,t.gradBody,t.features,t.h0V,t.dirProp,t.objMeta,t.objStats,t.groupState,t.poolAtomic,t.graphRowPtr,t.graphColIdx,t.excludedRowPtr,t.excludedColIdx,t.candidatePairs,t.rigidContacts,t.rigidContactMeta,t.rigidIndirectArgs,...t.ringBufs])e?this.retireBuffer(n):n.destroy()}}dispose(){if(!this.disposed){this.disposed=!0,this.destroyTopology(!1);for(let e of this.retiredBuffers)e.destroy();this.retiredBuffers=[];for(let e of[this.weightsBuf,this.uPredict,this.uJointAngles,this.uForces,this.uJoints,this.uSyncShapes,this.uPlaneContacts,this.uBroadphase,this.uNarrowphase,this.uContactsEval,this.uCoupling,this.uAttachments,this.uDatTruncate,this.uStepStart,this.uPre,this.uNn,this.uApply,this.uFinalize,this.dummyColliderBuf,this.overflowStagingBuf])e.destroy()}}},Ca=32,zo=2048,Wo=32768,ir=65535,xn=28,Aa=64,Ra=32,sr=32,Fo=524288,Do=4194304,qo=new Uint32Array(2),Io=class mi{device;precision;initialScale;core;_clothPipelines=null;_tetPipelines=null;_selfContactPipelines=null;_triMeshPipelines=null;_skinningPipelines=null;_telemetryPipelines=null;weightsBuf;weightsFp32Buf;res=null;hasInitialSnapshot=!1;triMeshes=[];rigid=null;standaloneColliders=null;standaloneCollidersCap=0;uploadArena;uploadArenaSize=Fo;uploadArenaOffset=0;lastUploadEncoder=null;stepUniformsSynced=!1;lastStepUniformKey=new Float64Array(24);retiredBuffers=[];overflowStagingBuf;overflowPollInFlight=!1;readbackStagingBuf=null;readbackStagingSize=0;readbackStagingBusy=!1;diagStagingBuf=null;diagStagingSize=0;diagStagingBusy=!1;telemetryStagingBuf=null;telemetryStagingSize=0;telemetryStagingBusy=!1;sleepPollBuf=null;sleepPollSize=0;sleepPollInFlight=!1;disposed=!1;_u32Scratch=new Uint32Array(24);_f32Scratch=new Float32Array(this._u32Scratch.buffer);_tmUniformScratch=new ArrayBuffer(80);_tmUniformF32=new Float32Array(this._tmUniformScratch);_tmUniformU32=new Uint32Array(this._tmUniformScratch);constructor(t,n,r,s){this.device=t,this.precision=r,this.initialScale=n.initialScale,this.core=s,this.uploadArena=t.createBuffer({label:"nedo-upload-arena",size:this.uploadArenaSize,usage:GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),this.overflowStagingBuf=t.createBuffer({label:"nedo-overflow-monitor",size:16,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});let a=rr(n.fp32);if(this.weightsFp32Buf=ze(t,"nedo-weights-fp32",a),r==="f16"){let i=va(n.fp32);this.weightsBuf=ze(t,"nedo-weights-f16",i)}else this.weightsBuf=this.weightsFp32Buf}static async create(t,n,r,s){let a=s==="all"?["cloth","tet","selfContact","trimesh","skinning","telemetry","rigid"]:s??[],[i]=await Promise.all([ho(t,r),a.length>0?Sa(t,a,r):Promise.resolve()]);return new mi(t,n,r,i)}async warmPipelines(t){let n=!t||t==="all"?["cloth","tet","selfContact","trimesh","skinning","telemetry","rigid"]:t;await Sa(this.device,n,this.precision)}getClothP(){return this._clothPipelines||=mo(this.device),this._clothPipelines}getTetP(){return this._tetPipelines||=bo(this.device),this._tetPipelines}getSelfP(){return this._selfContactPipelines||=xo(this.device),this._selfContactPipelines}getTriMeshP(){return this._triMeshPipelines||=_o(this.device),this._triMeshPipelines}getSkinP(){return this._skinningPipelines||=Po(this.device),this._skinningPipelines}getTelemetryP(){return this._telemetryPipelines||=Co(this.device),this._telemetryPipelines}getMaxPairCapacity(){let t=Math.floor(this.device.limits.maxStorageBufferBindingSize/8);return Math.max(1,Math.min(Do,t))}retireBuffer(t){if(this.retiredBuffers.push(t),this.retiredBuffers.length>=8){let n=this.retiredBuffers;this.retiredBuffers=[],this.device.queue.onSubmittedWorkDone().then(()=>{for(let r of n)r.destroy()})}}stageCopy(t,n,r,s,a=s.byteLength){if(a<=0)return;let i=a+15&-16;if(t!==this.lastUploadEncoder&&(this.lastUploadEncoder=t,(this.uploadArenaOffset>=this.uploadArenaSize>>>1||this.uploadArenaOffset+i>this.uploadArenaSize)&&(this.uploadArenaOffset=0)),this.uploadArenaOffset+i>this.uploadArenaSize){let u=this.uploadArenaSize*2;for(;u<i*2;)u*=2;this.retireBuffer(this.uploadArena),this.uploadArenaSize=u,this.uploadArena=this.device.createBuffer({label:"nedo-upload-arena",size:this.uploadArenaSize,usage:GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),this.uploadArenaOffset=0}let o=this.uploadArenaOffset;this.uploadArenaOffset+=i,this.device.queue.writeBuffer(this.uploadArena,o,s.buffer,s.byteOffset,a),t.copyBufferToBuffer(this.uploadArena,o,n,r,a)}get hasTopology(){return this.res!==null}get packedPosBuffer(){return this.res?.packedPos??null}get packedNormBuffer(){return this.res?.packedNormU32??null}get posMassBuffer(){return this.res?.posMass??null}get tetsBuffer(){return this.res?.tets??null}get velCurrBuffer(){return this.res?.velCurr??null}get tetDataBuffer(){return this.res?.tetData??null}get skinPipeline(){return this.getSkinP().pSkinVisual}get skinNormalsBindGroupLayout(){return this.getSkinP().bglSkinNormals}get skinNormalPipelines(){let t=this.getSkinP();return{zero:t.pSkinNormZero,accum:t.pSkinNormAccum,normalize:t.pSkinNormNormalize}}getPositionBufferSlice(t,n){if(!this.res)throw Error("World topology not initialized yet.");return{buffer:this.res.packedPos,byteOffset:t*12,byteLength:n*12,stride:12,vertexCount:n}}getNormalBufferSlice(t,n){if(!this.res)throw Error("World topology not initialized yet.");return{buffer:this.res.packedNormU32,byteOffset:t*12,byteLength:n*12,stride:12,vertexCount:n}}rebuildTopology(t,n=65536,r=131072,s,a){this.stepUniformsSynced=!1;let i=this.res,o=this.getMaxPairCapacity();n=Math.max(1,Math.min(n,o)),r=Math.max(1,Math.min(r,o));let u=this.device,l=[],d=me=>(l.push(me),me),c=(me,ke)=>d(u.createBuffer({label:me,size:mt(ke),usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})),p=(me,ke,qe=0)=>d(Ee(u,me,ke,qe)),f=(me,ke,qe=0)=>d(ze(u,me,ke,qe)),g=Math.max(1,t.numVerts),v=Math.max(1,t.numGroups),y=f("posMass",t.posMass),m=f("velCurr",t.velCurr),b=f("velPrev",t.velPrev),x=p("inertial",g*16),w=f("candPin",t.candPin),_=f("pinTargets",t.pinTargets),B=f("extForce",t.extForce),h=f("vertProps",t.vertProps),S=f("bodyParams",t.bodyParams.length?t.bodyParams:new Float32Array(4)),C=Math.max(0,Math.floor(t.bodyRanges.length/4)),z=[];for(let me=0;me<C;me++)z.push(t.bodyRanges[me*4+2]);let I=f("bodyRanges",t.bodyRanges.length?t.bodyRanges:new Uint32Array(4)),D=p("telemetryOut",Math.max(1,C)*80),A=c("uTelemetry",16),R=p("gradBuf",g*16),P=p("rawGrad",g*16),F=p("histGrad",g*16),T=p("histUpd",g*16),L=p("h0AndV",this.precision==="f16"?g*96*2*2:g*96*2*4),V=p("direction",g*16),W=p("proposed",g*16),M=p("groupStats",v*16),k=new Float32Array(v*4),E=Math.log(this.initialScale);for(let me=0;me<v;me++)k[me*4]=E,k[me*4+1]=E,k[me*4+2]=E,k[me*4+3]=1;let N=f("groupState",k),K=p("poolBuckets",v*Ca*96*4),j=Lt(t.graphEdges,t.numVerts),O=f("graphRowPtr",j.rowPtr),Q=f("graphColIdx",j.colIndices.length?j.colIndices:new Uint32Array(1)),q=f("clothFaces",t.clothFaces.length?t.clothFaces:new Uint32Array(4)),U=f("clothDmInv",t.clothDmInv.length?t.clothDmInv:new Float32Array(4)),X=f("clothMat",t.clothMat.length?t.clothMat:new Float32Array(4)),ee=p("faceCornerGrad",Math.max(1,t.numClothFaces*3)*16),H=new Uint32Array(t.numClothFaces*3);for(let me=0;me<t.numClothFaces;me++)H[me*3]=t.clothFaces[me*4],H[me*3+1]=t.clothFaces[me*4+1],H[me*3+2]=t.clothFaces[me*4+2];let re=bn(H,3,t.numVerts),ae=f("v2fRowPtr",re.rowPtr),ne=f("v2fColIdx",re.colIndices.length?re.colIndices:new Uint32Array(1)),ue=f("hinges",t.hinges.length?t.hinges:new Uint32Array(4)),Z=f("hingeMat",t.hingeMat.length?t.hingeMat:new Float32Array(4)),Y=p("hingeCornerGrad",Math.max(1,t.numHinges*4)*16),J=bn(t.hinges,4,t.numVerts),G=f("v2hRowPtr",J.rowPtr),$=f("v2hColIdx",J.colIndices.length?J.colIndices:new Uint32Array(1)),oe=f("tets",t.tets.length?t.tets:new Uint32Array(4)),fe=f("tetData",t.tetData.length?t.tetData:new Float32Array(12)),ce=p("tetCornerGrad",Math.max(1,t.numTets*4)*16),be=bn(t.tets,4,t.numVerts),se=f("v2tRowPtr",be.rowPtr),Ce=f("v2tColIdx",be.colIndices.length?be.colIndices:new Uint32Array(1)),ye=f("surfFaces",t.surfFaces.length?t.surfFaces:new Uint32Array(4)),We=f("surfEdges",t.surfEdges.length?t.surfEdges:new Uint32Array(2)),Ie,Ae,Be,pe,xe=t.restExclusionRadius??0,te=!!(t.stitches&&t.stitches.length>0);if(t.filterRings<=1&&xe<=0&&!te)Ie=f("vtFilterRowPtr",new Uint32Array(t.numVerts+1)),Ae=f("vtFilterColIdx",new Uint32Array(1)),Be=f("eeFilterRowPtr",new Uint32Array(t.numSurfEdges+1)),pe=f("eeFilterColIdx",new Uint32Array(1));else{let me=new Uint32Array(t.numSurfFaces*3);for(let qe=0;qe<t.numSurfFaces;qe++)me[qe*3]=t.surfFaces[qe*4],me[qe*3+1]=t.surfFaces[qe*4+1],me[qe*3+2]=t.surfFaces[qe*4+2];let ke=lr(me,t.surfEdges,t.numVerts,t.filterRings,t.restPositions,xe,t.edgeEps??1e-5,t.stitches);Ie=f("vtFilterRowPtr",ke.vtExcluded.rowPtr),Ae=f("vtFilterColIdx",ke.vtExcluded.colIndices.length?ke.vtExcluded.colIndices:new Uint32Array(1)),Be=f("eeFilterRowPtr",ke.eeExcluded.rowPtr),pe=f("eeFilterColIdx",ke.eeExcluded.colIndices.length?ke.eeExcluded.colIndices:new Uint32Array(1))}let de=Math.max(1,t.numSurfFaces),Fe=Math.max(1,t.numSurfEdges),De=Math.max(t.numSurfFaces,t.numSurfEdges)<=2048,Me=De?zo:Wo,Ge=De?15:31,Oe=De?4:5,Ue=De?8:10,ge=De?7:31,Re=p("faceCenters",de*32),Qe=p("faceKeys",de*4),je=p("faceOrder",de*32),Je=p("faceHashMeta",16),st=p("edgeCenters",Fe*32),ot=p("edgeKeys",Fe*4),Ye=p("edgeOrder",Fe*32),$e=p("edgeHashMeta",16),St=p("hashCounts",Me*2*4),nt=p("hashOffsets",(Me+2)*2*4),Ct=p("hashBlockSums",1024),At=p("vtPairs",n*8),Rt=p("eePairs",r*8),kt=p("counters",16),Mt=p("indirectArgs",144,GPUBufferUsage.INDIRECT),zt=p("dispBuf",g*16),Wt=p("fractionsU32",g*4),Ot=f("refPos",t.posMass),Nt=p("refreshFlag",16),Ft=p("analyticColliders",1792),ur=p("springsBuf",4096),dr=p("stitchesBuf",2048),cr=c("uVertexPatch",32),pr=p("vertexPatchOps",256*sr),fr=p("packedPos",g*12,GPUBufferUsage.VERTEX),gr=p("packedNormU32",g*12,GPUBufferUsage.VERTEX),hr=p("diagU32",16),mr=c("uPredict",48),Sn=c("uClothStretch",16),Cn=c("uClothBend",16),An=c("uTet",16),vr=c("uVertexBase",48),Ut=c("uGather",16),br=c("uConstraints",16),bi=c("uContactEval",32),Rn=c("uNnReduce",16),Jt=c("uNnStage",16),kn=c("uPropose",16),yr=c("uScan",16),yi=c("uHashFace",32),xi=c("uHashEdge",32),wi=c("uQueryVt",48),_i=c("uQueryEe",48),Mn=c("uDatInit",16),Bi=c("uDatPair",16),xr=c("uDatTet",16),wr=c("uDatCommitIter",16),_r=c("uDatCommitInit",16),Pi=c("uIndirectForce",48),Si=c("uIndirectCond",48),Br=c("uUtilHashCells",16),Pr=c("uUtilVerts",16),zn=c("uExport",16),ft=(me,ke)=>{let qe=new Uint32Array(ke);u.queue.writeBuffer(me,0,qe)};ft(Sn,[t.numClothFaces,0,0,0]),ft(Cn,[t.numHinges,0,0,0]),ft(An,[t.numTets,0,0,0]),ft(Ut,[t.numVerts,0,0,0]),ft(Rn,[t.numVerts,t.numGroups,0,0]);let Ci=this.precision==="f16"?64:32,Ai=Math.ceil(t.numVerts/Ci),Ri=Math.min(Ai,ir);ft(Jt,[t.numVerts,t.numGroups,Ri,Ca]),ft(kn,[t.numVerts,0,0,0]),ft(yr,[Me,Me+2,Me/256,0]),ft(Br,[Me*2,0,0,0]),ft(Pr,[t.numVerts,0,0,0]),ft(zn,[t.numVerts,t.numSurfFaces,t.numTets,0]);let it=(me,ke)=>u.createBindGroup({layout:me.getBindGroupLayout(0),entries:ke.map((qe,Ze)=>({binding:Ze,resource:{buffer:qe}}))}),Dt=(me,ke)=>u.createBindGroup({layout:me,entries:ke.map((qe,Ze)=>({binding:Ze,resource:{buffer:qe}}))}),Xe=this.core,ki=Dt(Xe.bglPredict,[mr,y,m,b,x,w,_,h,W]),Sr=null,Cr=null;if(t.numClothFaces>0||t.numHinges>0){let me=this.getClothP();Sr=it(me.pClothStretch,[Sn,w,y,q,U,X,S,ee]),Cr=it(me.pClothBend,[Cn,w,ue,Z,Y])}let Ar=null,Rr=null;if(t.numTets>0){let me=this.getTetP();Ar=it(me.pTetSnh,[An,w,y,oe,fe,S,ce]),Rr=it(me.pDatTet,[xr,w,zt,oe,fe,Wt])}let Mi=it(Xe.pVertexBase,[vr,y,w,x,B,h,Ft,R]),zi=Dt(Xe.bglGather,[Ut,ae,ne,ee,ae,ne,ee,R]),Wi=Dt(Xe.bglGather,[Ut,G,$,Y,G,$,Y,R]),Fi=Dt(Xe.bglGather,[Ut,ae,ne,ee,G,$,Y,R]),Di=Dt(Xe.bglGather,[Ut,se,Ce,ce,se,Ce,ce,R]),qi=it(Xe.pConstraints,[br,w,y,ur,dr,R]),Ii=Dt(Xe.bglNnReduce,[Rn,R,w,P,M,N]),Ti=it(Xe.pNnEncode,[Jt,P,F,T,w,N,this.weightsBuf,L]),Vi=it(Xe.pNnUpdate,[Jt,L,O,Q,w,this.weightsBuf,V,K]),Ei=it(Xe.pNnScaleHead,[Jt,K,M,this.weightsFp32Buf,N]),Ni=it(Xe.pNnProposeCommitNoDat,[kn,w,V,N,_,P,F,T]),Gi=it(Xe.pNnProposeDatInit,[Mn,w,V,N,_,Ft,zt,Wt,Nt]),Li=it(Xe.pDatInit,[Mn,w,W,Ft,zt,Wt,Nt]),Oi=it(Xe.pDatCommit,[wr,Ot,w,zt,Wt,P,F,T,Nt]),Ui=it(Xe.pDatCommit,[_r,Ot,w,zt,Wt,P,F,T,Nt]),ji=Dt(Xe.bglExport,[zn,y,m,ye,oe,fr,gr,hr]),Hi=Dt(Xe.bglVertexPatch,[cr,pr,y,m,w,_]);this.res={numVerts:t.numVerts,numGroups:t.numGroups,numClothFaces:t.numClothFaces,numHinges:t.numHinges,numTets:t.numTets,numSurfFaces:t.numSurfFaces,numSurfEdges:t.numSurfEdges,numBodies:C,bodyIds:z,vtCap:n,eeCap:r,posMass:y,velCurr:m,velPrev:b,inertial:x,candPin:w,pinTargets:_,extForce:B,vertProps:h,bodyParams:S,bodyRanges:I,telemetryOut:D,uTelemetry:A,bgTelemetry:null,gradBuf:R,rawGrad:P,histGrad:F,histUpd:T,h0AndV:L,direction:V,proposed:W,groupStats:M,groupState:N,poolBuckets:K,graphRowPtr:O,graphColIdx:Q,clothFaces:q,clothDmInv:U,clothMat:X,faceCornerGrad:ee,v2fRowPtr:ae,v2fColIdx:ne,hinges:ue,hingeMat:Z,hingeCornerGrad:Y,v2hRowPtr:G,v2hColIdx:$,tets:oe,tetData:fe,tetCornerGrad:ce,v2tRowPtr:se,v2tColIdx:Ce,surfFaces:ye,surfEdges:We,vtFilterRowPtr:Ie,vtFilterColIdx:Ae,eeFilterRowPtr:Be,eeFilterColIdx:pe,hashCells:Me,hashMaskXY:Ge,hashShiftY:Oe,hashShiftZ:Ue,hashModZ:ge,smallScan:De,faceCenters:Re,faceKeys:Qe,faceOrder:je,faceHashMeta:Je,edgeCenters:st,edgeKeys:ot,edgeOrder:Ye,edgeHashMeta:$e,hashCounts:St,hashOffsets:nt,hashBlockSums:Ct,vtPairs:At,eePairs:Rt,counters:kt,indirectArgs:Mt,dispBuf:zt,fractionsU32:Wt,refPos:Ot,refreshFlag:Nt,analyticColliders:Ft,analyticCapacity:16,springsBuf:ur,springsCapacity:64,stitchesBuf:dr,stitchesCapacity:64,uVertexPatch:cr,vertexPatchOps:pr,vertexPatchCapacity:256,packedPos:fr,packedNormU32:gr,diagU32:hr,uPredict:mr,uClothStretch:Sn,uClothBend:Cn,uTet:An,uVertexBase:vr,uGather:Ut,uConstraints:br,uContactEval:bi,uNnReduce:Rn,uNnStage:Jt,uPropose:kn,uScan:yr,uHashFace:yi,uHashEdge:xi,uQueryVt:wi,uQueryEe:_i,uDatInit:Mn,uDatPair:Bi,uDatTet:xr,uDatCommitIter:wr,uDatCommitInit:_r,uIndirectForce:Pi,uIndirectCond:Si,uUtilHashCells:Br,uUtilVerts:Pr,uExport:zn,bgPredict:ki,bgClothStretch:Sr,bgClothBend:Cr,bgTet:Ar,bgVertexBase:Mi,bgGatherFace:zi,bgGatherHinge:Wi,bgGatherClothPair:Fi,bgGatherTet:Di,bgConstraints:qi,bgContactVt:null,bgContactEe:null,bgNnReduce:Ii,bgNnEncode:Ti,bgNnUpdate:Vi,bgNnFinish:Ei,bgNnProposeCommitNoDat:Ni,bgNnProposeDatInit:Gi,bgHashFace:null,bgHashEdge:null,bgScan:null,bgQueryVt:null,bgQueryEe:null,bgDatInit:Li,bgDatTet:Rr,bgDatVt:null,bgDatEe:null,bgDatCommitIter:Oi,bgDatCommitInit:Ui,bgIndirectForce:null,bgIndirectCond:null,bgUtilZeroHash:null,bgUtilCopyRefPos:null,bgExport:ji,bgVertexPatch:Hi,selfContactBound:!1,allBuffers:l},this.hasInitialSnapshot=!1,this.rebuildTriMeshBindGroups();let dt=u.createCommandEncoder({label:"nedo-topology-init"});if(i){let me=0;if(s)for(let ke of s){let qe=ke.vertexCount*16;if(qe<=0)continue;let Ze=ke.oldVertOffset*16,lt=ke.newVertOffset*16;dt.copyBufferToBuffer(i.posMass,Ze,y,lt,qe),dt.copyBufferToBuffer(i.velCurr,Ze,m,lt,qe),dt.copyBufferToBuffer(i.velPrev,Ze,b,lt,qe),dt.copyBufferToBuffer(i.candPin,Ze,w,lt,qe),dt.copyBufferToBuffer(i.pinTargets,Ze,_,lt,qe),dt.copyBufferToBuffer(i.histGrad,Ze,F,lt,qe),dt.copyBufferToBuffer(i.histUpd,Ze,T,lt,qe),dt.copyBufferToBuffer(i.refPos,Ze,Ot,lt,qe),ke.updatedFlags&&(me+=ke.vertexCount)}if(a)for(let ke of a)dt.copyBufferToBuffer(i.groupState,ke.oldGroup*16,N,ke.newGroup*16,16);if(me>0&&s){let ke=new Uint32Array(me*8),qe=0;for(let Ze of s)if(Ze.updatedFlags)for(let lt=0;lt<Ze.vertexCount;lt++){let sn=qe*8;ke[sn]=5,ke[sn+1]=Ze.newVertOffset+lt,ke[sn+2]=Ze.updatedFlags[lt],ke[sn+3]=0,qe++}this.encodeVertexPatches(dt,ke,me)}}if(this.encodeRenderExport(dt),u.queue.submit([dt.finish()]),i)for(let me of i.allBuffers)this.retireBuffer(me)}addTriMeshCollider(t,n,r,s,a,i){let o=this.device,u=ze(o,`trimesh-${t}-bvh`,n.nodes),l=ze(o,`trimesh-${t}-verts`,n.vertPosNorm),d=ze(o,`trimesh-${t}-tris`,n.orderedTris),c=o.createBuffer({label:`trimesh-${t}-uniform`,size:80,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),p={id:t,enabled:!0,friction:r,maxQueryDist:s,pos:[...a],prevPos:[...a],quat:[...i],prevQuat:[...i],nodesBuf:u,vertsBuf:l,trisBuf:d,uniformBuf:c,bindGroup:null};return this.triMeshes.push(p),this.rebuildTriMeshBindGroups(),p}updateTriMeshBvh(t,n){let r=this.device;t.nodesBuf.destroy(),t.vertsBuf.destroy(),t.trisBuf.destroy(),t.nodesBuf=ze(r,`trimesh-${t.id}-bvh`,n.nodes),t.vertsBuf=ze(r,`trimesh-${t.id}-verts`,n.vertPosNorm),t.trisBuf=ze(r,`trimesh-${t.id}-tris`,n.orderedTris),this.rebuildTriMeshBindGroups()}removeTriMeshCollider(t){let n=this.triMeshes.findIndex(r=>r.id===t);if(n>=0){let r=this.triMeshes[n];r.nodesBuf.destroy(),r.vertsBuf.destroy(),r.trisBuf.destroy(),r.uniformBuf.destroy(),this.triMeshes.splice(n,1)}}ensureSelfContactBound(t){let n=this.getSelfP();if(t.selfContactBound)return n;let r=this.device,s=(i,o)=>r.createBindGroup({layout:i.getBindGroupLayout(0),entries:o.map((u,l)=>({binding:l,resource:{buffer:u}}))}),a=(i,o)=>r.createBindGroup({layout:i,entries:o.map((u,l)=>({binding:l,resource:{buffer:u}}))});return t.bgContactVt=s(n.pContactVt,[t.uContactEval,t.candPin,t.posMass,t.vertProps,t.surfFaces,t.vtPairs,t.counters,t.gradBuf]),t.bgContactEe=s(n.pContactEe,[t.uContactEval,t.candPin,t.posMass,t.vertProps,t.surfEdges,t.eePairs,t.counters,t.gradBuf]),t.bgHashFace=a(n.bglHashBuild,[t.uHashFace,t.candPin,t.surfFaces,t.faceCenters,t.faceKeys,t.hashCounts,t.faceHashMeta,t.faceOrder,t.hashOffsets]),t.bgHashEdge=a(n.bglHashBuild,[t.uHashEdge,t.candPin,t.surfEdges,t.edgeCenters,t.edgeKeys,t.hashCounts,t.edgeHashMeta,t.edgeOrder,t.hashOffsets]),t.bgScan=a(n.bglPrefixSum,[t.uScan,t.hashCounts,t.hashOffsets,t.hashBlockSums]),t.bgQueryVt=s(n.pQueryVt,[t.uQueryVt,t.candPin,t.surfFaces,t.hashOffsets,t.faceOrder,t.vtFilterRowPtr,t.vtFilterColIdx,t.vtPairs,t.counters]),t.bgQueryEe=s(n.pQueryEe,[t.uQueryEe,t.candPin,t.surfEdges,t.hashOffsets,t.edgeOrder,t.eeFilterRowPtr,t.eeFilterColIdx,t.eePairs,t.counters]),t.bgDatVt=s(n.pDatVt,[t.uDatPair,t.candPin,t.dispBuf,t.surfFaces,t.vtPairs,t.counters,t.fractionsU32]),t.bgDatEe=s(n.pDatEe,[t.uDatPair,t.candPin,t.dispBuf,t.surfEdges,t.eePairs,t.counters,t.fractionsU32]),t.bgIndirectForce=a(n.bglIndirectCtrl,[t.uIndirectForce,t.refreshFlag,t.counters,t.indirectArgs,t.faceHashMeta,t.edgeHashMeta]),t.bgIndirectCond=a(n.bglIndirectCtrl,[t.uIndirectCond,t.refreshFlag,t.counters,t.indirectArgs,t.faceHashMeta,t.edgeHashMeta]),t.bgUtilZeroHash=a(n.bglCondUtils,[t.uUtilHashCells,t.hashCounts,t.candPin,t.refPos]),t.bgUtilCopyRefPos=a(n.bglCondUtils,[t.uUtilVerts,t.hashCounts,t.candPin,t.refPos]),t.selfContactBound=!0,n}rebuildTriMeshBindGroups(){if(!this.res||this.triMeshes.length===0)return;let t=this.res,n=this.getTriMeshP();for(let r of this.triMeshes)r.bindGroup=this.device.createBindGroup({layout:n.pBvhTriMesh.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:r.uniformBuf}},{binding:1,resource:{buffer:t.posMass}},{binding:2,resource:{buffer:t.candPin}},{binding:3,resource:{buffer:t.vertProps}},{binding:4,resource:{buffer:r.nodesBuf}},{binding:5,resource:{buffer:r.vertsBuf}},{binding:6,resource:{buffer:r.trisBuf}},{binding:7,resource:{buffer:t.gradBuf}}]})}ensureVertexPatchCapacity(t){let n=this.res;if(t<=n.vertexPatchCapacity)return;let r=n.vertexPatchCapacity*2;for(;r<t;)r*=2;let s=Ee(this.device,"vertexPatchOps",r*sr),a=n.vertexPatchOps,i=n.allBuffers.indexOf(a);i>=0?n.allBuffers[i]=s:n.allBuffers.push(s),this.retireBuffer(a),n.vertexPatchOps=s,n.vertexPatchCapacity=r,n.bgVertexPatch=this.device.createBindGroup({layout:this.core.bglVertexPatch,entries:[n.uVertexPatch,n.vertexPatchOps,n.posMass,n.velCurr,n.candPin,n.pinTargets].map((o,u)=>({binding:u,resource:{buffer:o}}))})}encodeVertexPatches(t,n,r){if(!this.res||r<=0)return;let s=this.res;this.ensureVertexPatchCapacity(r),this.stageCopy(t,s.vertexPatchOps,0,n,r*sr);let a=this._u32Scratch,i=this._f32Scratch;a[0]=r,a[1]=0,a[2]=0,a[3]=0,i[4]=0,i[5]=0,i[6]=0,i[7]=0,this.stageCopy(t,s.uVertexPatch,0,a,32);let o=t.beginComputePass({label:"nedo-vertex-patch"});o.setPipeline(this.core.pApplyVertexPatches),o.setBindGroup(0,s.bgVertexPatch),o.dispatchWorkgroups(Math.ceil(r/64)),o.end()}encodeRangeImpulse(t,n,r,s,a,i,o){if(!this.res||r<=0)return;let u=this.res,l=this._u32Scratch,d=this._f32Scratch;l[0]=r,l[1]=n,l[2]=+!!s,l[3]=0,d[4]=a,d[5]=i,d[6]=o,d[7]=0,this.stageCopy(t,u.uVertexPatch,0,l,32);let c=t.beginComputePass({label:"nedo-range-impulse"});c.setPipeline(this.core.pApplyRangeImpulse),c.setBindGroup(0,u.bgVertexPatch),c.dispatchWorkgroups(Math.ceil(r/64)),c.end()}encodeUploadExtForceRange(t,n,r,s){!this.res||s<=0||this.stageCopy(t,this.res.extForce,n*16,r,s*16)}encodeUploadMaterialBuffers(t,n,r,s,a,i){this.res&&(n&&n.byteLength&&this.stageCopy(t,this.res.vertProps,0,n,n.byteLength),r&&r.byteLength&&this.stageCopy(t,this.res.clothMat,0,r,r.byteLength),s&&s.byteLength&&this.stageCopy(t,this.res.hingeMat,0,s,s.byteLength),a&&a.byteLength&&this.stageCopy(t,this.res.tetData,0,a,a.byteLength),i&&i.byteLength&&this.stageCopy(t,this.res.bodyParams,0,i,i.byteLength))}resetBodyState(t,n,r,s,a,i){if(!this.res)return;let o=this.res,u=this.device.queue,l=t*16,d=new Float32Array(n*4);u.writeBuffer(o.posMass,l,s.buffer,s.byteOffset,s.byteLength),u.writeBuffer(o.velCurr,l,a.buffer,a.byteOffset,a.byteLength),u.writeBuffer(o.velPrev,l,a.buffer,a.byteOffset,a.byteLength),u.writeBuffer(o.candPin,l,i.buffer,i.byteOffset,i.byteLength),u.writeBuffer(o.extForce,l,d),u.writeBuffer(o.histGrad,l,d),u.writeBuffer(o.histUpd,l,d);let c=Math.log(this.initialScale),p=new Float32Array([c,c,c,1]);u.writeBuffer(o.groupState,r*16,p),this.hasInitialSnapshot=!1;let f=this.device.createCommandEncoder({label:"nedo-reset-export"});this.encodeRenderExport(f),u.submit([f.finish()])}initRigidPipeline(t){return this.rigid||=new Mo(this.device,t,this.precision),this.rigid}getRigidPipeline(){return this.rigid}uploadRigidTopology(t,n=0,r=0){if(!this.rigid)throw Error("Rigid GPU pipeline not initialized before uploading rigid topology.");this.rigid.uploadTopology(t,n,r)}encodeUploadRigidExtWrenches(t,n){this.rigid?.encodeUploadExtWrenches(t,this.boundStageCopy,n)}boundStageCopy=(t,n,r,s,a)=>{this.stageCopy(t,n,r,s,a)};schedulePostSubmitTasks(){this.rigid?.scheduleRingMap()}encodeUploadAnalyticColliders(t,n,r){if(r!==0){if(this.res){let s=this.res;if(r>s.analyticCapacity){let a=Math.max(r,s.analyticCapacity*2),i=Ee(this.device,"analyticColliders",a*xn*4),o=s.analyticColliders,u=s.allBuffers.indexOf(o);u>=0?s.allBuffers[u]=i:s.allBuffers.push(i),this.retireBuffer(o),s.analyticColliders=i,s.analyticCapacity=a,s.bgVertexBase=this.device.createBindGroup({layout:this.core.pVertexBase.getBindGroupLayout(0),entries:[s.uVertexBase,s.posMass,s.candPin,s.inertial,s.extForce,s.vertProps,s.analyticColliders,s.gradBuf].map((l,d)=>({binding:d,resource:{buffer:l}}))}),s.bgDatInit=this.device.createBindGroup({layout:this.core.pDatInit.getBindGroupLayout(0),entries:[s.uDatInit,s.candPin,s.proposed,s.analyticColliders,s.dispBuf,s.fractionsU32,s.refreshFlag].map((l,d)=>({binding:d,resource:{buffer:l}}))}),s.bgNnProposeDatInit=this.device.createBindGroup({layout:this.core.pNnProposeDatInit.getBindGroupLayout(0),entries:[s.uDatInit,s.candPin,s.direction,s.groupState,s.pinTargets,s.analyticColliders,s.dispBuf,s.fractionsU32,s.refreshFlag].map((l,d)=>({binding:d,resource:{buffer:l}}))}),s.bgTelemetry=null}this.stageCopy(t,s.analyticColliders,0,n,r*xn*4)}else if(this.rigid){if(!this.standaloneColliders||r>this.standaloneCollidersCap){let s=Math.max(r,Math.max(8,this.standaloneCollidersCap*2)),a=Ee(this.device,"rigidAnalyticColliders",s*xn*4);this.standaloneColliders&&this.retireBuffer(this.standaloneColliders),this.standaloneColliders=a,this.standaloneCollidersCap=s}this.stageCopy(t,this.standaloneColliders,0,n,r*xn*4)}}}encodeUploadConstraints(t,n,r,s,a){if(!this.res)return;let i=this.res,o=!1;if(r>i.springsCapacity){let u=Math.max(r,i.springsCapacity*2),l=Ee(this.device,"springsBuf",u*Aa),d=i.springsBuf,c=i.allBuffers.indexOf(d);c>=0&&(i.allBuffers[c]=l),this.retireBuffer(d),i.springsBuf=l,i.springsCapacity=u,o=!0}if(a>i.stitchesCapacity){let u=Math.max(a,i.stitchesCapacity*2),l=Ee(this.device,"stitchesBuf",u*Ra),d=i.stitchesBuf,c=i.allBuffers.indexOf(d);c>=0&&(i.allBuffers[c]=l),this.retireBuffer(d),i.stitchesBuf=l,i.stitchesCapacity=u,o=!0}o&&(i.bgConstraints=this.device.createBindGroup({layout:this.core.pConstraints.getBindGroupLayout(0),entries:[i.uConstraints,i.candPin,i.posMass,i.springsBuf,i.stitchesBuf,i.gradBuf].map((u,l)=>({binding:l,resource:{buffer:u}}))})),r>0&&this.stageCopy(t,i.springsBuf,0,n,r*Aa),a>0&&this.stageCopy(t,i.stitchesBuf,0,s,a*Ra)}clearOverflowCounters(){this.res&&this.device.queue.writeBuffer(this.res.counters,8,qo)}encodeOverflowCopyIfIdle(t){if(this.disposed||this.overflowPollInFlight||!this.res)return null;let n=this.res;return this.overflowPollInFlight=!0,t.copyBufferToBuffer(n.counters,0,this.overflowStagingBuf,0,16),{vtCap:n.vtCap,eeCap:n.eeCap}}finishOverflowPollAsync(t,n){this.overflowStagingBuf.mapAsync(GPUMapMode.READ,0,16).then(()=>{if(this.disposed){this.overflowStagingBuf.unmap(),this.overflowPollInFlight=!1;return}let r=new Uint32Array(this.overflowStagingBuf.getMappedRange(0,16)),s=r[2],a=r[3];this.overflowStagingBuf.unmap(),this.overflowPollInFlight=!1,(s>0||a>0)&&n(s,a,t.vtCap,t.eeCap)}).catch(()=>{this.overflowPollInFlight=!1})}pollOverflowAsync(t){let n=this.device.createCommandEncoder({label:"nedo-overflow-poll"}),r=this.encodeOverflowCopyIfIdle(n);r&&(this.device.queue.submit([n.finish()]),this.finishOverflowPollAsync(r,t))}growPairBuffers(t,n){let r=this.getMaxPairCapacity(),s=Math.max(1,Math.min(t,r)),a=Math.max(1,Math.min(n,r));if(!this.res)return{vtCapacity:s,eeCapacity:a};let i=this.res,o=!1;if(s>i.vtCap){let u=Ee(this.device,"vtPairs",s*8),l=i.vtPairs,d=i.allBuffers.indexOf(l);d>=0&&(i.allBuffers[d]=u),this.retireBuffer(l),i.vtPairs=u,i.vtCap=s,o=!0}if(a>i.eeCap){let u=Ee(this.device,"eePairs",a*8),l=i.eePairs,d=i.allBuffers.indexOf(l);d>=0&&(i.allBuffers[d]=u),this.retireBuffer(l),i.eePairs=u,i.eeCap=a,o=!0}if(o){if(i.selfContactBound){let u=this.getSelfP(),l=(d,c)=>this.device.createBindGroup({layout:d.getBindGroupLayout(0),entries:c.map((p,f)=>({binding:f,resource:{buffer:p}}))});i.bgQueryVt=l(u.pQueryVt,[i.uQueryVt,i.candPin,i.surfFaces,i.hashOffsets,i.faceOrder,i.vtFilterRowPtr,i.vtFilterColIdx,i.vtPairs,i.counters]),i.bgQueryEe=l(u.pQueryEe,[i.uQueryEe,i.candPin,i.surfEdges,i.hashOffsets,i.edgeOrder,i.eeFilterRowPtr,i.eeFilterColIdx,i.eePairs,i.counters]),i.bgContactVt=l(u.pContactVt,[i.uContactEval,i.candPin,i.posMass,i.vertProps,i.surfFaces,i.vtPairs,i.counters,i.gradBuf]),i.bgContactEe=l(u.pContactEe,[i.uContactEval,i.candPin,i.posMass,i.vertProps,i.surfEdges,i.eePairs,i.counters,i.gradBuf]),i.bgDatVt=l(u.pDatVt,[i.uDatPair,i.candPin,i.dispBuf,i.surfFaces,i.vtPairs,i.counters,i.fractionsU32]),i.bgDatEe=l(u.pDatEe,[i.uDatPair,i.candPin,i.dispBuf,i.surfEdges,i.eePairs,i.counters,i.fractionsU32])}this.hasInitialSnapshot=!1,this.stepUniformsSynced=!1}return{vtCapacity:i.vtCap,eeCapacity:i.eeCap}}updateContactFilters(t,n){if(!this.res)return;let r=this.res,s=this.device,a=(i,o,u)=>{let l=ze(s,o,u),d=r.allBuffers.indexOf(i);return d>=0&&(r.allBuffers[d]=l),this.retireBuffer(i),l};if(r.vtFilterRowPtr=a(r.vtFilterRowPtr,"vtFilterRowPtr",t.rowPtr),r.vtFilterColIdx=a(r.vtFilterColIdx,"vtFilterColIdx",t.colIndices.length?t.colIndices:new Uint32Array(1)),r.eeFilterRowPtr=a(r.eeFilterRowPtr,"eeFilterRowPtr",n.rowPtr),r.eeFilterColIdx=a(r.eeFilterColIdx,"eeFilterColIdx",n.colIndices.length?n.colIndices:new Uint32Array(1)),r.selfContactBound){let i=this.getSelfP(),o=(u,l)=>s.createBindGroup({layout:u.getBindGroupLayout(0),entries:l.map((d,c)=>({binding:c,resource:{buffer:d}}))});r.bgQueryVt=o(i.pQueryVt,[r.uQueryVt,r.candPin,r.surfFaces,r.hashOffsets,r.faceOrder,r.vtFilterRowPtr,r.vtFilterColIdx,r.vtPairs,r.counters]),r.bgQueryEe=o(i.pQueryEe,[r.uQueryEe,r.candPin,r.surfEdges,r.hashOffsets,r.edgeOrder,r.eeFilterRowPtr,r.eeFilterColIdx,r.eePairs,r.counters])}this.hasInitialSnapshot=!1}encodeStepUniforms(t,n){let r=this.res,s=this._f32Scratch,a=this._u32Scratch,[i,o,u]=n.gravity,l=this.lastStepUniformKey;if(!(this.stepUniformsSynced&&l[0]===n.dt&&l[1]===i&&l[2]===o&&l[3]===u&&l[4]===n.initMode&&l[5]===+!!n.dat&&l[6]===n.datGamma&&l[7]===+!!n.tetInversionGuard&&l[8]===n.tetMinJacobian&&l[9]===+!!n.selfContact&&l[10]===+(n.refreshMode==="dat-exact")&&l[11]===n.queryRadius&&l[12]===n.clothContactRadius&&l[13]===n.clothContactStiffness&&l[14]===n.bodyContactRadius&&l[15]===n.bodyContactStiffness&&l[16]===n.frictionEps&&l[17]===n.edgeEps&&l[18]===n.numAnalyticColliders&&l[19]===n.numSprings&&l[20]===n.numStitches&&l[21]===r.vtCap&&l[22]===r.eeCap)){l[0]=n.dt,l[1]=i,l[2]=o,l[3]=u,l[4]=n.initMode,l[5]=+!!n.dat,l[6]=n.datGamma,l[7]=+!!n.tetInversionGuard,l[8]=n.tetMinJacobian,l[9]=+!!n.selfContact,l[10]=+(n.refreshMode==="dat-exact"),l[11]=n.queryRadius,l[12]=n.clothContactRadius,l[13]=n.clothContactStiffness,l[14]=n.bodyContactRadius,l[15]=n.bodyContactStiffness,l[16]=n.frictionEps,l[17]=n.edgeEps,l[18]=n.numAnalyticColliders,l[19]=n.numSprings,l[20]=n.numStitches,l[21]=r.vtCap,l[22]=r.eeCap,this.stepUniformsSynced=!0;let p=Math.hypot(i,o,u);if(s[0]=n.dt,s[1]=1/n.dt,s[2]=i,s[3]=o,s[4]=u,s[5]=p,a[6]=n.initMode,a[7]=r.numVerts,a[8]=+!!n.dat,a[9]=0,a[10]=0,a[11]=0,this.stageCopy(t,r.uPredict,0,a,48),r.numClothFaces>0&&(a[0]=r.numClothFaces,s[1]=1/n.dt,a[2]=0,a[3]=0,this.stageCopy(t,r.uClothStretch,0,a,16)),r.numTets>0){let v=Math.max(n.tetMinJacobian*2.5,.15);a[0]=r.numTets,s[1]=1/n.dt,a[2]=+!!n.tetInversionGuard,s[3]=v,this.stageCopy(t,r.uTet,0,a,16),a[0]=r.numTets,s[1]=n.datGamma,s[2]=n.tetMinJacobian,a[3]=0,this.stageCopy(t,r.uDatTet,0,a,16)}s[0]=1/(n.dt*n.dt),s[1]=i,s[2]=o,s[3]=u,s[4]=n.bodyContactRadius,s[5]=n.bodyContactStiffness,s[6]=n.frictionEps*n.dt,a[7]=r.numVerts,a[8]=n.numAnalyticColliders,a[9]=0,a[10]=0,a[11]=0,this.stageCopy(t,r.uVertexBase,0,a,48),a[0]=n.numSprings,a[1]=n.numStitches,s[2]=1/n.dt,a[3]=0,this.stageCopy(t,r.uConstraints,0,a,16),s[0]=n.clothContactRadius,s[1]=n.selfContact?n.clothContactStiffness:0,s[2]=n.frictionEps*n.dt,s[3]=n.edgeEps,a[4]=r.vtCap,a[5]=r.eeCap,a[6]=0,a[7]=0,this.stageCopy(t,r.uContactEval,0,a,32),a[0]=r.numSurfFaces,a[1]=0,s[2]=n.queryRadius,a[3]=r.hashCells,a[4]=r.hashMaskXY,a[5]=r.hashShiftY,a[6]=r.hashShiftZ,a[7]=r.hashModZ,this.stageCopy(t,r.uHashFace,0,a,32),a[0]=r.numSurfEdges,a[1]=1,s[2]=n.queryRadius,a[3]=r.hashCells,this.stageCopy(t,r.uHashEdge,0,a,32),a[0]=r.numVerts,a[1]=r.numSurfFaces,s[2]=n.queryRadius,a[3]=r.vtCap,a[4]=r.hashCells,a[5]=r.hashMaskXY,a[6]=r.hashShiftY,a[7]=r.hashShiftZ,a[8]=r.hashModZ,a[9]=0,a[10]=0,a[11]=0,this.stageCopy(t,r.uQueryVt,0,a,48),a[0]=r.numSurfEdges,s[1]=n.queryRadius,s[2]=n.edgeEps,a[3]=r.eeCap,a[4]=r.hashCells,a[5]=r.hashMaskXY,a[6]=r.hashShiftY,a[7]=r.hashShiftZ,a[8]=r.hashModZ,a[9]=r.hashCells+2,a[10]=0,a[11]=0,this.stageCopy(t,r.uQueryEe,0,a,48),a[0]=r.numVerts,a[1]=n.numAnalyticColliders,s[2]=n.datGamma,s[3]=n.bodyContactRadius,this.stageCopy(t,r.uDatInit,0,a,16),s[0]=n.datGamma,a[1]=r.vtCap,a[2]=r.eeCap,a[3]=0,this.stageCopy(t,r.uDatPair,0,a,16);let f=n.selfContact&&(r.numSurfFaces>0||r.numSurfEdges>0)&&n.refreshMode==="dat-exact"?.5*n.datGamma*n.queryRadius:0,g=f*(1-1e-6);a[0]=r.numVerts,s[1]=f,s[2]=g,a[3]=1,this.stageCopy(t,r.uDatCommitIter,0,a,16),a[3]=0,this.stageCopy(t,r.uDatCommitInit,0,a,16),a[0]=r.numVerts,a[1]=r.numSurfFaces,a[2]=r.numSurfEdges,a[3]=r.vtCap,a[4]=r.eeCap,a[5]=1,a[6]=r.hashCells,a[7]=+!!r.smallScan,a[8]=r.numTets,a[9]=0,a[10]=0,a[11]=0,this.stageCopy(t,r.uIndirectForce,0,a,48),a[5]=0,this.stageCopy(t,r.uIndirectCond,0,a,48)}let d=this._tmUniformF32,c=this._tmUniformU32;for(let p=0;p<this.triMeshes.length;p++){let f=this.triMeshes[p];f.enabled&&(d[0]=f.pos[0],d[1]=f.pos[1],d[2]=f.pos[2],d[3]=f.friction,d[4]=f.prevPos[0],d[5]=f.prevPos[1],d[6]=f.prevPos[2],d[7]=Math.max(f.maxQueryDist,n.maxBodyContactRadius+1e-4),d[8]=f.quat[0],d[9]=f.quat[1],d[10]=f.quat[2],d[11]=f.quat[3],d[12]=f.prevQuat[0],d[13]=f.prevQuat[1],d[14]=f.prevQuat[2],d[15]=f.prevQuat[3],d[16]=n.bodyContactRadius,d[17]=n.bodyContactStiffness,d[18]=n.frictionEps*n.dt,c[19]=r.numVerts,this.stageCopy(t,f.uniformBuf,0,d,80))}}encodeConditionalDetect(t,n){let r=this.res;if(r.numSurfFaces===0&&r.numSurfEdges===0)return;let s=this.ensureSelfContactBound(r);t.setPipeline(s.pIndirectRefresh),t.setBindGroup(0,n?r.bgIndirectForce:r.bgIndirectCond),t.dispatchWorkgroups(1),t.setPipeline(s.pCondZeroU32),t.setBindGroup(0,r.bgUtilZeroHash),t.dispatchWorkgroupsIndirect(r.indirectArgs,84),t.setPipeline(s.pHashCenters),t.setBindGroup(0,r.bgHashFace),t.dispatchWorkgroupsIndirect(r.indirectArgs,24),t.setBindGroup(0,r.bgHashEdge),t.dispatchWorkgroupsIndirect(r.indirectArgs,36),t.setPipeline(s.pHashKeys),t.setBindGroup(0,r.bgHashFace),t.dispatchWorkgroupsIndirect(r.indirectArgs,24),t.setBindGroup(0,r.bgHashEdge),t.dispatchWorkgroupsIndirect(r.indirectArgs,36),t.setBindGroup(0,r.bgScan),r.smallScan?(t.setPipeline(s.pScanSingle2048),t.dispatchWorkgroupsIndirect(r.indirectArgs,60)):(t.setPipeline(s.pScanBlocks),t.dispatchWorkgroupsIndirect(r.indirectArgs,60),t.setPipeline(s.pScanBlockSums),t.dispatchWorkgroupsIndirect(r.indirectArgs,72),t.setPipeline(s.pScanAddOffsets),t.dispatchWorkgroupsIndirect(r.indirectArgs,60)),t.setPipeline(s.pHashScatter),t.setBindGroup(0,r.bgHashFace),t.dispatchWorkgroupsIndirect(r.indirectArgs,24),t.setBindGroup(0,r.bgHashEdge),t.dispatchWorkgroupsIndirect(r.indirectArgs,36),t.setPipeline(s.pQueryVt),t.setBindGroup(0,r.bgQueryVt),t.dispatchWorkgroupsIndirect(r.indirectArgs,48),t.setPipeline(s.pQueryEe),t.setBindGroup(0,r.bgQueryEe),t.dispatchWorkgroupsIndirect(r.indirectArgs,36),t.setPipeline(s.pCondCopyVec4),t.setBindGroup(0,r.bgUtilCopyRefPos),t.dispatchWorkgroupsIndirect(r.indirectArgs,48),t.setPipeline(s.pIndirectFinalizePairs),t.setBindGroup(0,r.bgIndirectCond),t.dispatchWorkgroups(1)}encodeDatProject(t,n,r,s=!1,a=!1,i=!0,o=!1){let u=this.res,l=this.core,d=Math.ceil(u.numVerts/64);if(a?(t.setPipeline(l.pNnProposeDatInit),t.setBindGroup(0,u.bgNnProposeDatInit),t.dispatchWorkgroups(d)):(t.setPipeline(l.pDatInit),t.setBindGroup(0,u.bgDatInit),s?t.dispatchWorkgroupsIndirect(u.indirectArgs,48):t.dispatchWorkgroups(d)),this.rigid&&this.rigid.shapeCount>0&&this.rigid.encodeDatTruncateInPass(t,u.candPin,u.dispBuf,u.fractionsU32,u.numVerts,s?u.indirectArgs:null,48),o&&u.numTets>0&&u.bgDatTet){let c=this.getTetP();t.setPipeline(c.pDatTet),t.setBindGroup(0,u.bgDatTet),s?t.dispatchWorkgroupsIndirect(u.indirectArgs,120):t.dispatchWorkgroups(Math.ceil(u.numTets/64))}if(r&&(u.numSurfFaces>0||u.numSurfEdges>0)){let c=this.ensureSelfContactBound(u);t.setPipeline(c.pDatVt),t.setBindGroup(0,u.bgDatVt),t.dispatchWorkgroupsIndirect(u.indirectArgs,s?96:0),t.setPipeline(c.pDatEe),t.setBindGroup(0,u.bgDatEe),t.dispatchWorkgroupsIndirect(u.indirectArgs,s?108:12)}t.setPipeline(l.pDatCommit),t.setBindGroup(0,n?u.bgDatCommitIter:u.bgDatCommitInit),s?t.dispatchWorkgroupsIndirect(u.indirectArgs,48):t.dispatchWorkgroups(d),r&&i&&this.encodeConditionalDetect(t,!1)}encodeSubsteps(t,n,r,s=0,a=0,i=!0){let o=this.res,u=this.rigid&&this.rigid.bodyCount>0?this.rigid:null;if(!o&&!u||n<=0)return;let l=r.rigidIterations??r.iterations,d=Math.max(o?r.iterations:0,u?l:0);if(u&&u.encodeStepUniforms(t,this.boundStageCopy,{dt:r.dt,gravity:r.gravity,initMode:r.initMode,frictionEps:r.frictionEps,bodyContactRadius:r.bodyContactRadius,bodyContactStiffness:r.bodyContactStiffness,datGamma:r.datGamma},r.numAnalyticColliders,r.numNonPlaneColliders,o?o.numVerts:0),!o&&u){let F=this.standaloneColliders,T=t.beginComputePass({label:"nedo-rigid-substeps"});for(let L=0;L<n;L++){u.encodePredictInPass(T),u.encodeDetectContactsInPass(T,F,r.numAnalyticColliders,r.numNonPlaneColliders);for(let V=0;V<l;V++)u.encodeBaseForcesInPass(T,F,r.numPlaneColliders,r.numNonPlaneColliders,V===0),u.encodeOptimizerIterationInPass(T,V===0);u.encodeFinalizeInPass(T)}T.end(),u.encodeRingReadbackCopy(t,s,a);return}let c=o,p=this.core;this.encodeStepUniforms(t,r);let f=Math.ceil(c.numVerts/64),g=Math.ceil(c.numVerts/128),v=Math.ceil(c.numClothFaces/64),y=Math.ceil(c.numHinges/64),m=Math.ceil(c.numTets/64),b=Math.ceil(c.numGroups/64),x=Math.max(r.numSprings,r.numStitches),w=Math.ceil(x/64),_=this.precision==="f16"?64:32,B=Math.ceil(c.numVerts/_),h=Math.min(B,ir),S=Math.ceil(B/ir),C=r.selfContact&&(c.numSurfFaces>0||c.numSurfEdges>0),z=r.refreshMode==="dat-exact",I=c.numClothFaces>0||c.numHinges>0?this.getClothP():null,D=c.numTets>0?this.getTetP():null,A=C?this.ensureSelfContactBound(c):null,R=this.triMeshes.length>0?this.getTriMeshP():null;t.clearBuffer(c.diagU32,0,12);let P=t.beginComputePass({label:"nedo-substeps"});for(let F=0;F<n;F++){if(u&&(u.encodePredictInPass(P),u.encodeDetectContactsInPass(P,c.analyticColliders,r.numAnalyticColliders,r.numNonPlaneColliders)),P.setPipeline(p.pPredict),P.setBindGroup(0,c.bgPredict),P.dispatchWorkgroups(f),!C||this.hasInitialSnapshot&&r.dat&&z||(this.encodeConditionalDetect(P,!0),this.hasInitialSnapshot=!0),r.dat){let T=C&&z?3:1;for(let L=0;L<T;L++)this.encodeDatProject(P,!1,C,L>0,!1,z,r.tetInversionGuard)}for(let T=0;T<d;T++){let L=T<r.iterations,V=u!==null&&T<l;if(L){if(P.setPipeline(p.pVertexBase),P.setBindGroup(0,c.bgVertexBase),P.dispatchWorkgroups(f),R)for(let W=0;W<this.triMeshes.length;W++){let M=this.triMeshes[W];M.enabled&&M.bindGroup&&(P.setPipeline(R.pBvhTriMesh),P.setBindGroup(0,M.bindGroup),P.dispatchWorkgroups(f))}I&&c.numClothFaces>0&&c.numHinges>0?(P.setPipeline(I.pClothStretch),P.setBindGroup(0,c.bgClothStretch),P.dispatchWorkgroups(v),P.setPipeline(I.pClothBend),P.setBindGroup(0,c.bgClothBend),P.dispatchWorkgroups(y),P.setPipeline(p.pGatherGradPair),P.setBindGroup(0,c.bgGatherClothPair),P.dispatchWorkgroups(f)):I&&(c.numClothFaces>0&&(P.setPipeline(I.pClothStretch),P.setBindGroup(0,c.bgClothStretch),P.dispatchWorkgroups(v),P.setPipeline(p.pGatherGrad),P.setBindGroup(0,c.bgGatherFace),P.dispatchWorkgroups(f)),c.numHinges>0&&(P.setPipeline(I.pClothBend),P.setBindGroup(0,c.bgClothBend),P.dispatchWorkgroups(y),P.setPipeline(p.pGatherGrad),P.setBindGroup(0,c.bgGatherHinge),P.dispatchWorkgroups(f))),D&&c.numTets>0&&(P.setPipeline(D.pTetSnh),P.setBindGroup(0,c.bgTet),P.dispatchWorkgroups(m),P.setPipeline(p.pGatherGrad),P.setBindGroup(0,c.bgGatherTet),P.dispatchWorkgroups(f)),x>0&&(P.setPipeline(p.pConstraints),P.setBindGroup(0,c.bgConstraints),P.dispatchWorkgroups(w)),A&&r.clothContactStiffness>0&&(P.setPipeline(A.pContactVt),P.setBindGroup(0,c.bgContactVt),P.dispatchWorkgroupsIndirect(c.indirectArgs,0),P.setPipeline(A.pContactEe),P.setBindGroup(0,c.bgContactEe),P.dispatchWorkgroupsIndirect(c.indirectArgs,12))}V&&u.encodeBaseForcesInPass(P,c.analyticColliders,r.numPlaneColliders,r.numNonPlaneColliders,T===0),u&&(L||V)&&u.encodeDeformableCouplingInPass(P,c.posMass,c.candPin,c.vertProps,c.gradBuf,c.numVerts),L&&(c.numVerts<=4096&&c.numGroups<=8?(P.setPipeline(p.pNnReduceSingleWg),P.setBindGroup(0,c.bgNnReduce),P.dispatchWorkgroups(1)):(P.setPipeline(p.pNnReducePeak),P.setBindGroup(0,c.bgNnReduce),P.dispatchWorkgroups(g),P.setPipeline(p.pNnReduceSq),P.setBindGroup(0,c.bgNnReduce),P.dispatchWorkgroups(g),P.setPipeline(p.pNnReduceFinalize),P.setBindGroup(0,c.bgNnReduce),P.dispatchWorkgroups(b)),P.setPipeline(p.pNnEncode),P.setBindGroup(0,c.bgNnEncode),P.dispatchWorkgroups(h,S),P.setPipeline(p.pNnUpdate),P.setBindGroup(0,c.bgNnUpdate),P.dispatchWorkgroups(h,S),P.setPipeline(p.pNnScaleHead),P.setBindGroup(0,c.bgNnFinish),P.dispatchWorkgroups(c.numGroups),r.dat?this.encodeDatProject(P,!0,C,!1,!0,z,r.tetInversionGuard):(P.setPipeline(p.pNnProposeCommitNoDat),P.setBindGroup(0,c.bgNnProposeCommitNoDat),P.dispatchWorkgroups(f))),V&&u.encodeOptimizerIterationInPass(P,T===0)}P.setPipeline(p.pFinalize),P.setBindGroup(0,c.bgPredict),P.dispatchWorkgroups(f),u&&u.encodeFinalizeInPass(P)}i&&this.encodeRenderExportInPass(P),P.end(),u&&u.encodeRingReadbackCopy(t,s,a)}encodeRenderExportInPass(t){let n=this.res,r=this.core,s=Math.ceil(n.numVerts/64),a=Math.ceil(Math.max(n.numSurfFaces,n.numTets)/64);t.setPipeline(r.pExportPack),t.setBindGroup(0,n.bgExport),t.dispatchWorkgroups(s),a>0&&(t.setPipeline(r.pExportNormals),t.setBindGroup(0,n.bgExport),t.dispatchWorkgroups(a)),t.setPipeline(r.pExportNormalize),t.setBindGroup(0,n.bgExport),t.dispatchWorkgroups(s)}encodeRenderExport(t){if(!this.res)return;t.clearBuffer(this.res.diagU32,0,12);let n=t.beginComputePass({label:"nedo-render-export"});this.encodeRenderExportInPass(n),n.end()}async readPackedBufferRange(t,n,r,s){if(r<=0)return s??new Float32Array;let a=this.device,i=mt(r),o,u=!1;!this.readbackStagingBusy&&!this.disposed?((!this.readbackStagingBuf||this.readbackStagingSize<i)&&(this.readbackStagingBuf&&this.readbackStagingBuf.destroy(),this.readbackStagingSize=Math.max(i,this.readbackStagingSize*2),this.readbackStagingBuf=a.createBuffer({label:"nedo-readback-staging",size:this.readbackStagingSize,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})),o=this.readbackStagingBuf,this.readbackStagingBusy=!0):(u=!0,o=a.createBuffer({label:"nedo-readback-tmp",size:i,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}));try{let l=a.createCommandEncoder({label:"nedo-readback"});l.copyBufferToBuffer(t,n,o,0,r),a.queue.submit([l.finish()]),await o.mapAsync(GPUMapMode.READ,0,r);let d=new Float32Array(o.getMappedRange(0,r)),c=s&&s.length>=r/4?s:new Float32Array(r/4);return c.set(d),o.unmap(),c}finally{u?o.destroy():(this.readbackStagingBusy=!1,this.disposed&&(o.destroy(),this.readbackStagingBuf=null))}}async readBodyPositions(t,n,r){return this.res?this.readPackedBufferRange(this.res.packedPos,t*12,n*12,r):r??new Float32Array}async readBodyVelocities(t,n,r){if(!this.res)return r??new Float32Array;let s=await this.readPackedBufferRange(this.res.velCurr,t*16,n*16),a=r&&r.length>=n*3?r:new Float32Array(n*3);for(let i=0;i<n;i++)a[i*3]=s[i*4],a[i*3+1]=s[i*4+1],a[i*3+2]=s[i*4+2];return a}ensureTelemetryBound(t){let n=this.getTelemetryP();return t.bgTelemetry||=this.device.createBindGroup({layout:n.pBodyTelemetry.getBindGroupLayout(0),entries:[t.uTelemetry,t.bodyRanges,t.posMass,t.velCurr,t.vertProps,t.analyticColliders,t.telemetryOut].map((r,s)=>({binding:s,resource:{buffer:r}}))}),n}encodeTelemetryPass(t,n,r,s){let a=this.res;if(!a||a.numBodies<=0)return;let i=this.ensureTelemetryBound(a),o=this._u32Scratch,u=this._f32Scratch;o[0]=a.numBodies,o[1]=n,u[2]=r,u[3]=s,this.stageCopy(t,a.uTelemetry,0,o,16);let l=t.beginComputePass({label:"nedo-body-telemetry"});l.setPipeline(i.pBodyTelemetry),l.setBindGroup(0,a.bgTelemetry),l.dispatchWorkgroups(a.numBodies),l.end()}async readBodyTelemetry(t,n,r){if(!this.res||this.res.numBodies<=0)return[];let s=this.res,a=this.device,i=s.numBodies,o=s.bodyIds,u=i*80,l=mt(u),d,c=!1;!this.telemetryStagingBusy&&!this.disposed?((!this.telemetryStagingBuf||this.telemetryStagingSize<l)&&(this.telemetryStagingBuf&&this.telemetryStagingBuf.destroy(),this.telemetryStagingSize=Math.max(l,this.telemetryStagingSize*2),this.telemetryStagingBuf=a.createBuffer({label:"nedo-telemetry-staging",size:this.telemetryStagingSize,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})),d=this.telemetryStagingBuf,this.telemetryStagingBusy=!0):(c=!0,d=a.createBuffer({label:"nedo-telemetry-tmp",size:l,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}));try{let p=a.createCommandEncoder({label:"nedo-telemetry-read"});this.encodeTelemetryPass(p,t,n,r),p.copyBufferToBuffer(s.telemetryOut,0,d,0,u),a.queue.submit([p.finish()]),await d.mapAsync(GPUMapMode.READ,0,u);let f=new Float32Array(d.getMappedRange(0,u)),g=[];for(let v=0;v<i;v++){let y=v*20;g.push({bodyId:o[v],centerOfMass:[f[y],f[y+1],f[y+2]],totalMass:f[y+3],meanVelocity:[f[y+4],f[y+5],f[y+6]],kineticEnergy:f[y+7],aabbMin:[f[y+8],f[y+9],f[y+10]],maxSpeed:f[y+11],aabbMax:[f[y+12],f[y+13],f[y+14]],totalContactLoad:f[y+15],contactVertexCount:Math.round(f[y+16]),groundedMassFraction:f[y+17]})}return d.unmap(),g}finally{c?d.destroy():(this.telemetryStagingBusy=!1,this.disposed&&(d.destroy(),this.telemetryStagingBuf=null))}}pollBodyMaxSpeedsAsync(t){if(this.disposed||this.sleepPollInFlight||!this.res||this.res.numBodies<=0)return;let n=this.res,r=this.device,s=n.numBodies,a=s*80,i=mt(a);(!this.sleepPollBuf||this.sleepPollSize<i)&&(this.sleepPollBuf&&this.sleepPollBuf.destroy(),this.sleepPollSize=Math.max(i,this.sleepPollSize*2),this.sleepPollBuf=r.createBuffer({label:"nedo-sleep-poll",size:this.sleepPollSize,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}));let o=this.sleepPollBuf;this.sleepPollInFlight=!0;let u=r.createCommandEncoder({label:"nedo-sleep-poll"});this.encodeTelemetryPass(u,0,0,0),u.copyBufferToBuffer(n.telemetryOut,0,o,0,a),r.queue.submit([u.finish()]),o.mapAsync(GPUMapMode.READ,0,a).then(()=>{if(this.disposed){o.unmap(),o.destroy(),this.sleepPollBuf=null,this.sleepPollInFlight=!1;return}let l=new Float32Array(o.getMappedRange(0,a)),d=new Float32Array(s);for(let c=0;c<s;c++)d[c]=l[c*20+11];o.unmap(),this.sleepPollInFlight=!1,t(d)}).catch(()=>{this.sleepPollInFlight=!1})}async readDiagnostics(){if(!this.res)return{activeVtPairs:0,activeEePairs:0,vtOverflow:0,eeOverflow:0,vtCapacity:0,eeCapacity:0,invertedTetCount:0,maxSpeed:0,groupGradRms:[],groupLogScale:[],nanDetected:!1};let t=this.res,n=this.device,r=t.numGroups*16,s=32+r,a=mt(s),i,o=!1;!this.diagStagingBusy&&!this.disposed?((!this.diagStagingBuf||this.diagStagingSize<a)&&(this.diagStagingBuf&&this.diagStagingBuf.destroy(),this.diagStagingSize=Math.max(a,this.diagStagingSize*2),this.diagStagingBuf=n.createBuffer({label:"nedo-diag-staging",size:this.diagStagingSize,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})),i=this.diagStagingBuf,this.diagStagingBusy=!0):(o=!0,i=n.createBuffer({label:"nedo-diag-readback",size:a,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}));try{let u=n.createCommandEncoder({label:"nedo-diag-copy"});u.copyBufferToBuffer(t.counters,0,i,0,16),u.copyBufferToBuffer(t.diagU32,0,i,16,16),u.copyBufferToBuffer(t.groupState,0,i,32,r),n.queue.submit([u.finish()]),await i.mapAsync(GPUMapMode.READ,0,s);let l=i.getMappedRange(0,s),d=new Uint32Array(l),c=new Float32Array(l),p=Math.min(d[0],t.vtCap),f=Math.min(d[1],t.eeCap),g=d[2],v=d[3],y=d[4],m=c[5],b=d[6]!==0,x=[],w=[];for(let _=0;_<t.numGroups;_++){let B=8+_*4;w.push([c[B],c[B+1],c[B+2]]),x.push(c[B+3])}return i.unmap(),{activeVtPairs:p,activeEePairs:f,vtOverflow:g,eeOverflow:v,vtCapacity:t.vtCap,eeCapacity:t.eeCap,invertedTetCount:y,maxSpeed:m,groupGradRms:x,groupLogScale:w,nanDetected:b}}finally{o?i.destroy():(this.diagStagingBusy=!1,this.disposed&&(i.destroy(),this.diagStagingBuf=null))}}destroyTopology(){if(this.res){for(let t of this.res.allBuffers)t.destroy();this.res=null,this.hasInitialSnapshot=!1}}dispose(){if(!this.disposed){this.disposed=!0,this.destroyTopology(),this.rigid&&=(this.rigid.dispose(),null),this.standaloneColliders&&=(this.standaloneColliders.destroy(),null);for(let t of this.retiredBuffers)t.destroy();this.retiredBuffers=[],this.uploadArena.destroy(),this.overflowStagingBuf.destroy(),this.readbackStagingBuf&&!this.readbackStagingBusy&&this.readbackStagingBuf.destroy(),this.readbackStagingBuf=null,this.diagStagingBuf&&!this.diagStagingBusy&&this.diagStagingBuf.destroy(),this.diagStagingBuf=null,this.telemetryStagingBuf&&!this.telemetryStagingBusy&&this.telemetryStagingBuf.destroy(),this.telemetryStagingBuf=null,this.sleepPollBuf&&!this.sleepPollInFlight&&this.sleepPollBuf.destroy(),this.sleepPollBuf=null;for(let t of this.triMeshes)t.nodesBuf.destroy(),t.vertsBuf.destroy(),t.trisBuf.destroy(),t.uniformBuf.destroy();this.triMeshes=[],this.weightsBuf!==this.weightsFp32Buf&&this.weightsBuf.destroy(),this.weightsFp32Buf.destroy()}}},vi=new Float32Array(1),To=new Uint32Array(vi.buffer);function wn(e){return To[0]=e>>>0,vi[0]}function vt(e){if(!e)return[0,0,0,1];let t=Math.hypot(e[0],e[1],e[2],e[3]);return t>1e-12?[e[0]/t,e[1]/t,e[2]/t,e[3]/t]:[0,0,0,1]}function ka(e){let t=Math.hypot(e[0],e[1],e[2]);if(!(t>1e-12))throw new ie(`Expected non-zero normal vector, got [${e.join(", ")}].`);return[e[0]/t,e[1]/t,e[2]/t]}var Ma=0,Vo=1,Eo=2,No=3,Go=4;function or(e,t,n,r,s){return((e?2147483648:0)|(t?1073741824:0)|(n&16383)<<16|(r&32767)<<1|!!s)>>>0}var Pt={iterations:10,scaleBy:"world",historyAtStepStart:"carry",contactStiffness:3e4,contactDamping:0,contactMargin:.0025,rigidContact:!0,contactDetectionMargin:.01,contactCapacity:4096},Lo={dat:!0,datGamma:.85,tetInversionGuard:!0,tetMinJacobian:.05,selfContact:!0,refreshMode:"dat-exact",queryRadius:.01,clothContactRadius:.002,clothContactStiffness:1e3,bodyContactRadius:.002,bodyContactStiffness:1e3,frictionEps:.01,edgeEps:1e-5,filterRings:1,restExclusionRadius:0,vtPairCapacity:65536,eePairCapacity:131072},Oo=class{device;backend;precision;fixedDt;ownsDevice;weights;rigidWeights;gpu;_simTime=0;_stepCount=0;_accumulator=0;_isDisposed=!1;_lastSubstepCount=0;_lastEncodeMs=0;_contactOverflowCount=0;_overflowStepToken=0;_consumedOverflowToken=-1;_rigidOverflowStepToken=0;_consumedRigidOverflowToken=-1;gravity;maxSubsteps;overloadPolicy;solverIterations;initialization;contact;rigidCfg;sleepingCfg;groupQuietTime=[];groupSleeping=[];sleepStepsSincePoll=0;nextId=1;bodies=[];bodyHandleMap=new WeakMap;analyticColliders=[];triMeshColliders=new Map;springs=[];stitches=[];rigidBodies=[];rigidHandleMap=new WeakMap;joints=[];attachments=[];topologyDirty=!1;rigidTopologyDirty=!1;rigidExtWrenchDirty=!1;extForceDirty=!1;materialDirty=!1;collidersDirty=!1;constraintsDirty=!1;filtersDirty=!1;patchOpsU32=new Uint32Array(2048);patchOpsF32=new Float32Array(this.patchOpsU32.buffer);pendingPatchCount=0;pendingPinSlot=new Map;pendingImpulseSlot=new Map;pendingMassSlot=new Map;pendingRangeImpulses=[];cpuState=null;cpuRigidScene=null;rigidExtWrenchScratch=new Float32Array;lastCpuGradRms=[];lastCpuLogScale=[];extForceScratch=new Float32Array(1024);vertPropsScratch=new Float32Array;clothMatScratch=new Float32Array;hingeMatScratch=new Float32Array;tetDataScratch=new Float32Array;bodyParamsScratch=new Float32Array;analyticScratch=new Float32Array(448);springScratch=new Float32Array(1024);stitchScratch=new Float32Array(512);sleepGroupMaxScratch=new Float32Array(8);sleepGroupForceScratch=new Uint8Array(8);packedSurfFaces3=new Uint32Array;packedSurfEdges=new Uint32Array;packedRestPos=new Float32Array;packedVertCount=0;packedNumGroups=1;packedClothFaceCount=0;packedHingeCount=0;packedTetCount=0;listeners=new Map;constructor(e,t,n,r,s,a,i,o=null){this.device=e,this.ownsDevice=t,this.backend=n,this.precision=r,this.weights=s,this.rigidWeights=o,this.fixedDt=a.fixedDt??1/300,this.maxSubsteps=a.maxSubsteps??6,this.overloadPolicy=a.overloadPolicy??"drop",this.solverIterations=a.solverIterations??5,this.initialization=a.initialization??"adaptive",this.gravity=a.gravity?[a.gravity[0],a.gravity[1],a.gravity[2]]:[0,-9.81,0],this.contact={...Lo,...a.contact??{}};let u=typeof a.rigid=="object"&&a.rigid!==null?a.rigid:{};if(this.rigidCfg={iterations:u.iterations??Pt.iterations,scaleBy:u.scaleBy??Pt.scaleBy,historyAtStepStart:u.historyAtStepStart??Pt.historyAtStepStart,contactStiffness:u.contactStiffness??Pt.contactStiffness,contactDamping:u.contactDamping??Pt.contactDamping,contactMargin:u.contactMargin??Pt.contactMargin,rigidContact:u.rigidContact??Pt.rigidContact,contactDetectionMargin:u.contactDetectionMargin??Pt.contactDetectionMargin,contactCapacity:u.contactCapacity??Pt.contactCapacity},this.rigidCfg.iterations<1||this.rigidCfg.iterations>100)throw new ie(`rigid.iterations must be in [1, 100] (got ${this.rigidCfg.iterations}).`);if(!Number.isFinite(this.rigidCfg.contactDetectionMargin)||this.rigidCfg.contactDetectionMargin<0)throw new ie(`rigid.contactDetectionMargin must be finite and >= 0 (got ${this.rigidCfg.contactDetectionMargin}).`);if(!Number.isInteger(this.rigidCfg.contactCapacity)||this.rigidCfg.contactCapacity<1)throw new ie(`rigid.contactCapacity must be an integer >= 1 (got ${this.rigidCfg.contactCapacity}).`);if(this.sleepingCfg={enabled:a.sleeping?.enabled??!1,speedThreshold:a.sleeping?.speedThreshold??.01,quietTime:a.sleeping?.quietTime??.5},!(this.fixedDt>0)||!Number.isFinite(this.fixedDt))throw new ie(`fixedDt must be finite and > 0 (got ${this.fixedDt}).`);if(this.solverIterations<1||this.solverIterations>100)throw new ie(`solverIterations must be in [1, 100] (got ${this.solverIterations}).`);if(this.maxSubsteps<1)throw new ie(`maxSubsteps must be >= 1 (got ${this.maxSubsteps}).`);this.gpu=i,e&&e.lost.then(l=>{this._isDisposed||this.emit("deviceLost",{reason:l.reason??"unknown",message:l.message||"WebGPU device lost."})})}get simTime(){return this._simTime}get stepCount(){return this._stepCount}get isDisposed(){return this._isDisposed}get _gpuBackend(){return this.gpu}_getBodyOffsets(e){this.ensureTopologyBuilt();let t=this.bodyHandleMap.get(e);if(!t||t.disposed)throw new ie("Body does not belong to this World or was disposed.");return{vertOffset:t.vertOffset,tetOffset:t.tetOffset,vertexCount:t.vertexCount,tetCount:t.tetTopo?.numTets??0}}_getBodyTetrahedra(e){let t=this.bodyHandleMap.get(e);return!t||t.disposed||!t.tetTopo?null:t.tetTopo.tets}_readBodyPositionsSync(e,t){this.ensureTopologyBuilt();let n=this.bodyHandleMap.get(e);if(!n||n.disposed)throw new ie("Body does not belong to this World or was disposed.");return this.cpuState?t.set(this.cpuState.positions.subarray(n.vertOffset*3,(n.vertOffset+n.vertexCount)*3)):t.set(n.positions),t}assertNotDisposed(){if(this._isDisposed)throw new ie("Cannot operate on a disposed World.")}on(e,t){let n=this.listeners.get(e);n||(n=new Set,this.listeners.set(e,n));let r=t;return n.add(r),()=>n.delete(r)}emit(e,t){let n=this.listeners.get(e);if(n)for(let r of n)r(t)}setGravity(e){this.assertNotDisposed(),this.gravity[0]=e[0],this.gravity[1]=e[1],this.gravity[2]=e[2],this.wakeAll()}wakeAll(){for(let e=0;e<this.groupSleeping.length;e++)this.groupSleeping[e]=!1,this.groupQuietTime[e]=0;this.sleepStepsSincePoll=0}wakeGroup(e){e>=0&&e<this.groupSleeping.length&&(this.groupSleeping[e]=!1,this.groupQuietTime[e]=0)}allGroupsSleeping(){if(!this.sleepingCfg.enabled||this.bodies.length===0||this.rigidBodies.length>0||this.topologyDirty||this.extForceDirty||this.materialDirty||this.collidersDirty||this.constraintsDirty||this.filtersDirty||this.pendingPatchCount>0||this.pendingRangeImpulses.length>0)return!1;for(let e=0;e<this.springs.length;e++)if(this.springs[e].enabled&&this.springs[e].stiffness>0)return!1;for(let e=0;e<this.bodies.length;e++)if(this.bodies[e].hasActiveExtForce)return!1;if(this.groupSleeping.length===0)return!1;for(let e=0;e<this.groupSleeping.length;e++)if(!this.groupSleeping[e])return!1;return!0}updateSleepFromBodySpeeds(e,t){if(!this.sleepingCfg.enabled||this.bodies.length===0)return;let n=this.packedNumGroups;for(;this.groupSleeping.length<n;)this.groupSleeping.push(!1),this.groupQuietTime.push(0);this.sleepGroupMaxScratch.length<n&&(this.sleepGroupMaxScratch=new Float32Array(n),this.sleepGroupForceScratch=new Uint8Array(n));let r=this.sleepGroupMaxScratch,s=this.sleepGroupForceScratch;r.fill(0,0,n),s.fill(0,0,n);for(let a=0;a<this.bodies.length;a++){let i=this.bodies[a],o=i.solverGroup;a<e.length&&e[a]>r[o]&&(r[o]=e[a]),i.hasActiveExtForce&&(s[o]=1)}for(let a=0;a<this.springs.length;a++)this.springs[a].enabled&&(s[this.springs[a].body.solverGroup]=1);for(let a=0;a<n;a++)s[a]||r[a]>this.sleepingCfg.speedThreshold?(this.groupQuietTime[a]=0,this.groupSleeping[a]=!1):(this.groupQuietTime[a]+=t,this.groupQuietTime[a]>=this.sleepingCfg.quietTime&&(this.groupSleeping[a]=!0))}setSolverIterations(e){if(this.assertNotDisposed(),!Number.isInteger(e)||e<1||e>100)throw new ie(`solverIterations must be an integer in [1, 100] (got ${e}).`);this.solverIterations=e}growContactCapacities(e,t){if(this.assertNotDisposed(),!Number.isFinite(e)||e<1||!Number.isFinite(t)||t<1)throw new ie(`Contact capacities must be finite positive numbers (got vt=${e}, ee=${t}).`);let n=Math.max(this.contact.vtPairCapacity,Math.floor(e)),r=Math.max(this.contact.eePairCapacity,Math.floor(t));if(this.gpu){let s=this.gpu.getMaxPairCapacity(),a=Math.min(n,s),i=Math.min(r,s);return this.contact.vtPairCapacity=a,this.contact.eePairCapacity=i,this.gpu.hasTopology?this.gpu.growPairBuffers(a,i):{vtCapacity:a,eeCapacity:i}}return this.contact.vtPairCapacity=n,this.contact.eePairCapacity=r,{vtCapacity:n,eeCapacity:r}}allocPatchSlot(){let e=this.pendingPatchCount;if((e+1)*8>this.patchOpsU32.length){let t=new Uint32Array(this.patchOpsU32.length*2);t.set(this.patchOpsU32),this.patchOpsU32=t,this.patchOpsF32=new Float32Array(t.buffer)}return this.pendingPatchCount=e+1,e}queuePinPatch(e,t,n=0,r=0,s=0){let a=this.pendingPinSlot.get(e);a===void 0&&(a=this.allocPatchSlot(),this.pendingPinSlot.set(e,a));let i=a*8;this.patchOpsU32[i]=t,this.patchOpsU32[i+1]=e,this.patchOpsU32[i+2]=0,this.patchOpsU32[i+3]=0,this.patchOpsF32[i+4]=n,this.patchOpsF32[i+5]=r,this.patchOpsF32[i+6]=s,this.patchOpsF32[i+7]=0}queueImpulsePatch(e,t,n,r){let s=this.pendingImpulseSlot.get(e);if(s===void 0){s=this.allocPatchSlot(),this.pendingImpulseSlot.set(e,s);let a=s*8;this.patchOpsU32[a]=No,this.patchOpsU32[a+1]=e,this.patchOpsU32[a+2]=0,this.patchOpsU32[a+3]=0,this.patchOpsF32[a+4]=t,this.patchOpsF32[a+5]=n,this.patchOpsF32[a+6]=r,this.patchOpsF32[a+7]=0}else{let a=s*8;this.patchOpsF32[a+4]+=t,this.patchOpsF32[a+5]+=n,this.patchOpsF32[a+6]+=r}}queueMassPatch(e,t){let n=this.pendingMassSlot.get(e);n===void 0&&(n=this.allocPatchSlot(),this.pendingMassSlot.set(e,n));let r=n*8;this.patchOpsU32[r]=Go,this.patchOpsU32[r+1]=e,this.patchOpsU32[r+2]=0,this.patchOpsU32[r+3]=0,this.patchOpsF32[r+4]=0,this.patchOpsF32[r+5]=0,this.patchOpsF32[r+6]=0,this.patchOpsF32[r+7]=t}clearPendingPatches(){this.pendingPatchCount=0,this.pendingPinSlot.clear(),this.pendingImpulseSlot.clear(),this.pendingMassSlot.clear(),this.pendingRangeImpulses.length=0}flushPendingPatchesToEncoder(e){if(this.gpu&&this.gpu.hasTopology){this.pendingPatchCount>0&&this.gpu.encodeVertexPatches(e,this.patchOpsU32,this.pendingPatchCount);for(let t=0;t<this.pendingRangeImpulses.length;t++){let n=this.pendingRangeImpulses[t];!n.body.disposed&&n.body.hasLiveState&&this.gpu.encodeRangeImpulse(e,n.body.vertOffset,n.body.vertexCount,!0,n.dvx,n.dvy,n.dvz)}this.clearPendingPatches()}}flushPendingPatchesImmediate(){if(!this.gpu||!this.device||!this.gpu.hasTopology||this.pendingPatchCount===0&&this.pendingRangeImpulses.length===0)return;let e=this.device.createCommandEncoder({label:"nedo-flush-patches"});this.flushPendingPatchesToEncoder(e),this.device.queue.submit([e.finish()])}addCloth(e){this.assertNotDisposed();let t={...Fn.cotton,...e.material??{}};tr(t);let n=ga(e.positions,e.triangles,e.preserveRestCurvature??!1),r=n.numVertices,s=new Float32Array(e.positions),a=e.initialPositions?new Float32Array(e.initialPositions):new Float32Array(s),i=e.initialVelocities?new Float32Array(e.initialVelocities):new Float32Array(r*3);if(a.length!==r*3||i.length!==r*3)throw new ie("initialPositions/initialVelocities length must equal vertexCount * 3.");let o=new Float32Array(r);for(let p=0;p<r;p++)o[p]=n.vertexArea[p]*t.density;let u=new Uint8Array(r),l=new Float32Array(a);if(e.pinnedVertices)for(let p=0;p<e.pinnedVertices.length;p++){let f=e.pinnedVertices[p];if(f>=r)throw new ie(`Pinned vertex index ${f} out of bounds (< ${r}).`);u[f]=1}let d={id:this.nextId++,kind:"cloth",label:e.label,solverGroup:0,userSolverGroup:e.solverGroup,selfContact:e.selfContact??!0,vertexCount:r,vertOffset:0,tetOffset:0,disposed:!1,hasLiveState:!1,extForceDirtyMin:1/0,extForceDirtyMax:-1,hasActiveExtForce:!1,restPositions:s,positions:a,velocities:i,masses:o,pinned:u,pinTargets:l,extForces:new Float32Array(r*3),clothTopo:n,clothMat:t};this.bodies.push(d),this.topologyDirty=!0;let c=this.createBodyHandle(d);return this.bodyHandleMap.set(c,d),c}addSoftBody(e){this.assertNotDisposed();let t={...kr.rubber,...e.material??{}};nr(t);let n=ha(e.positions,e.tetrahedra,e.fixInvertedRestTets??!1),r=n.numVertices,s=new Float32Array(e.positions),a=e.initialPositions?new Float32Array(e.initialPositions):new Float32Array(s),i=e.initialVelocities?new Float32Array(e.initialVelocities):new Float32Array(r*3);if(a.length!==r*3||i.length!==r*3)throw new ie("initialPositions/initialVelocities length must equal vertexCount * 3.");let o=new Float32Array(r);if(e.tetDensity){if(e.tetDensity.length!==n.numTets)throw new ie(`tetDensity length (${e.tetDensity.length}) must equal tetCount (${n.numTets}).`);for(let p=0;p<n.numTets;p++){let f=n.tetVolume[p]*e.tetDensity[p]*.25;o[n.tets[p*4]]+=f,o[n.tets[p*4+1]]+=f,o[n.tets[p*4+2]]+=f,o[n.tets[p*4+3]]+=f}}else for(let p=0;p<r;p++)o[p]=n.vertexVolume[p]*t.density;if(e.tetStiffnessScale&&e.tetStiffnessScale.length!==n.numTets)throw new ie(`tetStiffnessScale length (${e.tetStiffnessScale.length}) must equal tetCount (${n.numTets}).`);let u=new Uint8Array(r),l=new Float32Array(a);if(e.pinnedVertices)for(let p=0;p<e.pinnedVertices.length;p++){let f=e.pinnedVertices[p];if(f>=r)throw new ie(`Pinned vertex index ${f} out of bounds (< ${r}).`);u[f]=1}let d={id:this.nextId++,kind:"softbody",label:e.label,solverGroup:0,userSolverGroup:e.solverGroup,selfContact:e.selfContact??!0,vertexCount:r,vertOffset:0,tetOffset:0,disposed:!1,hasLiveState:!1,extForceDirtyMin:1/0,extForceDirtyMax:-1,hasActiveExtForce:!1,restPositions:s,positions:a,velocities:i,masses:o,pinned:u,pinTargets:l,extForces:new Float32Array(r*3),tetTopo:n,tetMat:t,tetDensity:e.tetDensity?new Float32Array(e.tetDensity):void 0,tetStiffnessScale:e.tetStiffnessScale?new Float32Array(e.tetStiffnessScale):void 0};this.bodies.push(d),this.topologyDirty=!0;let c=this.createBodyHandle(d);return this.bodyHandleMap.set(c,d),c}createBodyHandle(e){let t=this,n={id:e.id,kind:e.kind,label:e.label,vertexCount:e.vertexCount,get solverGroup(){return e.solverGroup},get isDisposed(){return e.disposed||t._isDisposed},get isSleeping(){return t.sleepingCfg.enabled&&!!t.groupSleeping[e.solverGroup]},wake(){e.disposed||t._isDisposed||t.wakeGroup(e.solverGroup)},pinVertex(r,s){if(!(e.disposed||t._isDisposed)){if(t.wakeGroup(e.solverGroup),r<0||r>=e.vertexCount)throw new ie(`pinVertex index ${r} out of bounds (< ${e.vertexCount}).`);if(e.pinned[r]=1,s){if(e.pinTargets[r*3]=s[0],e.pinTargets[r*3+1]=s[1],e.pinTargets[r*3+2]=s[2],e.hasLiveState){if(t.gpu)t.queuePinPatch(e.vertOffset+r,Ma,s[0],s[1],s[2]);else if(t.cpuState){let a=e.vertOffset+r;t.cpuState.pinned[a]=1,t.cpuState.pinTargets[a*3]=s[0],t.cpuState.pinTargets[a*3+1]=s[1],t.cpuState.pinTargets[a*3+2]=s[2]}}}else if(e.hasLiveState){if(t.gpu)t.queuePinPatch(e.vertOffset+r,Vo);else if(t.cpuState){let a=e.vertOffset+r,i=t.cpuState.positions[a*3],o=t.cpuState.positions[a*3+1],u=t.cpuState.positions[a*3+2];e.pinTargets[r*3]=i,e.pinTargets[r*3+1]=o,e.pinTargets[r*3+2]=u,t.cpuState.pinned[a]=1,t.cpuState.pinTargets[a*3]=i,t.cpuState.pinTargets[a*3+1]=o,t.cpuState.pinTargets[a*3+2]=u}}else e.pinTargets[r*3]=e.positions[r*3],e.pinTargets[r*3+1]=e.positions[r*3+1],e.pinTargets[r*3+2]=e.positions[r*3+2]}},unpinVertex(r){e.disposed||t._isDisposed||(t.wakeGroup(e.solverGroup),r<0||r>=e.vertexCount||(e.pinned[r]=0,e.hasLiveState&&(t.gpu?t.queuePinPatch(e.vertOffset+r,Eo):t.cpuState&&(t.cpuState.pinned[e.vertOffset+r]=0))))},setPinTargets(r,s){if(!(e.disposed||t._isDisposed)){t.wakeGroup(e.solverGroup);for(let a=0;a<r.length;a++){let i=r[a];if(i>=e.vertexCount)continue;let o=s[a*3],u=s[a*3+1],l=s[a*3+2];if(e.pinned[i]=1,e.pinTargets[i*3]=o,e.pinTargets[i*3+1]=u,e.pinTargets[i*3+2]=l,e.hasLiveState){if(t.gpu)t.queuePinPatch(e.vertOffset+i,Ma,o,u,l);else if(t.cpuState){let d=e.vertOffset+i;t.cpuState.pinned[d]=1,t.cpuState.pinTargets[d*3]=o,t.cpuState.pinTargets[d*3+1]=u,t.cpuState.pinTargets[d*3+2]=l}}}}},applyForce(r,s){if(!(e.disposed||t._isDisposed)){if((r[0]!==0||r[1]!==0||r[2]!==0)&&(e.hasActiveExtForce=!0,t.wakeGroup(e.solverGroup)),s!==void 0){if(s<0||s>=e.vertexCount)throw new ie(`applyForce vertexIndex ${s} out of bounds.`);e.extForces[s*3]+=r[0],e.extForces[s*3+1]+=r[1],e.extForces[s*3+2]+=r[2],s<e.extForceDirtyMin&&(e.extForceDirtyMin=s),s>e.extForceDirtyMax&&(e.extForceDirtyMax=s)}else{let a=0;for(let o=0;o<e.vertexCount;o++)a+=e.masses[o];let i=a>0?1/a:1/e.vertexCount;for(let o=0;o<e.vertexCount;o++){let u=e.masses[o]*i;e.extForces[o*3]+=r[0]*u,e.extForces[o*3+1]+=r[1]*u,e.extForces[o*3+2]+=r[2]*u}e.extForceDirtyMin=0,e.extForceDirtyMax=e.vertexCount-1}t.extForceDirty=!0}},setExternalForces(r){if(e.disposed||t._isDisposed)return;let s=e.vertexCount*3;if(r.length<s)throw new ie(`setExternalForces expected Float32Array of length >= ${s}, got ${r.length}.`);e.extForces.set(r.subarray(0,s));let a=!1;for(let i=0;i<s;i++)if(r[i]!==0){a=!0;break}e.hasActiveExtForce=a,a&&t.wakeGroup(e.solverGroup),e.extForceDirtyMin=0,e.extForceDirtyMax=e.vertexCount-1,t.extForceDirty=!0},setVertexForces(r,s){if(e.disposed||t._isDisposed)return;let a=r.length;if(a!==0){if(s.length<a*3)throw new ie(`setVertexForces expected forces length >= ${a*3}, got ${s.length}.`);for(let i=0;i<a;i++){let o=r[i];if(o<0||o>=e.vertexCount)throw new ie(`setVertexForces vertexIndex ${o} out of bounds.`);let u=s[i*3],l=s[i*3+1],d=s[i*3+2];e.extForces[o*3]=u,e.extForces[o*3+1]=l,e.extForces[o*3+2]=d,(u!==0||l!==0||d!==0)&&(e.hasActiveExtForce=!0),o<e.extForceDirtyMin&&(e.extForceDirtyMin=o),o>e.extForceDirtyMax&&(e.extForceDirtyMax=o)}e.hasActiveExtForce&&t.wakeGroup(e.solverGroup),t.extForceDirty=!0}},applyImpulse(r,s){if(!(e.disposed||t._isDisposed)){if(s!==void 0&&(s<0||s>=e.vertexCount))throw new ie(`applyImpulse vertexIndex ${s} out of bounds.`);if(r[0]!==0||r[1]!==0||r[2]!==0)if(t.wakeGroup(e.solverGroup),s!==void 0){let a=1/Math.max(e.masses[s],1e-12),i=r[0]*a,o=r[1]*a,u=r[2]*a;if(e.hasLiveState){if(t.gpu)t.queueImpulsePatch(e.vertOffset+s,i,o,u);else if(t.cpuState){let l=(e.vertOffset+s)*3;t.cpuState.velocities[l]+=i,t.cpuState.velocities[l+1]+=o,t.cpuState.velocities[l+2]+=u,e.velocities[s*3]=t.cpuState.velocities[l],e.velocities[s*3+1]=t.cpuState.velocities[l+1],e.velocities[s*3+2]=t.cpuState.velocities[l+2]}}else e.velocities[s*3]+=i,e.velocities[s*3+1]+=o,e.velocities[s*3+2]+=u}else{let a=0;for(let d=0;d<e.vertexCount;d++)a+=e.masses[d];let i=1/Math.max(a,1e-12),o=r[0]*i,u=r[1]*i,l=r[2]*i;if(e.hasLiveState){if(t.gpu)t.pendingRangeImpulses.push({body:e,dvx:o,dvy:u,dvz:l});else if(t.cpuState)for(let d=0;d<e.vertexCount;d++){if(e.pinned[d])continue;let c=(e.vertOffset+d)*3;t.cpuState.velocities[c]+=o,t.cpuState.velocities[c+1]+=u,t.cpuState.velocities[c+2]+=l,e.velocities[d*3]=t.cpuState.velocities[c],e.velocities[d*3+1]=t.cpuState.velocities[c+1],e.velocities[d*3+2]=t.cpuState.velocities[c+2]}}else for(let d=0;d<e.vertexCount;d++)e.pinned[d]||(e.velocities[d*3]+=o,e.velocities[d*3+1]+=u,e.velocities[d*3+2]+=l)}}},clearForces(){e.disposed||t._isDisposed||(e.extForces.fill(0),e.hasActiveExtForce=!1,e.extForceDirtyMin=0,e.extForceDirtyMax=e.vertexCount-1,t.extForceDirty=!0)},grab(r,s,a=500){if(e.disposed||t._isDisposed)throw new ie("Cannot grab a disposed body.");let i=typeof a=="number"?{stiffness:a}:a,o=typeof r=="number"?{body:n,vertexIndex:r,radius:i.radius,target:s,stiffness:i.stiffness??500,maxForce:i.maxForce,damping:i.damping}:{body:n,vertices:r.vertices,weights:r.weights,target:s,stiffness:i.stiffness??500,maxForce:i.maxForce,damping:i.damping},u=t.addSpring(o);return{id:u.id,setTarget:l=>u.setTarget(l),setStiffness:l=>u.setStiffness(l),setMaxForce:l=>u.setMaxForce(l),setDamping:l=>u.setDamping(l),release:()=>u.dispose()}},getPositionBufferView(){if(e.disposed||t._isDisposed)throw new ie("Cannot access GPU buffers of a disposed body.");if(t.ensureTopologyBuilt(),!t.gpu)throw new ie("GPU buffers are unavailable in cpu-ref backend.");return t.gpu.getPositionBufferSlice(e.vertOffset,e.vertexCount)},getNormalBufferView(){if(e.disposed||t._isDisposed)throw new ie("Cannot access GPU buffers of a disposed body.");if(t.ensureTopologyBuilt(),!t.gpu)throw new ie("GPU buffers are unavailable in cpu-ref backend.");return t.gpu.getNormalBufferSlice(e.vertOffset,e.vertexCount)},async readPositions(r){if(e.disposed||t._isDisposed)throw new ie("Cannot read positions of a disposed body.");if(t.ensureTopologyBuilt(),t.gpu){let a=await t.gpu.readBodyPositions(e.vertOffset,e.vertexCount,r);return e.positions.set(a.subarray(0,e.vertexCount*3)),a}let s=r&&r.length>=e.vertexCount*3?r:new Float32Array(e.vertexCount*3);return t.cpuState?s.set(t.cpuState.positions.subarray(e.vertOffset*3,(e.vertOffset+e.vertexCount)*3)):s.set(e.positions),s},async readVelocities(r){if(e.disposed||t._isDisposed)throw new ie("Cannot read velocities of a disposed body.");if(t.ensureTopologyBuilt(),t.gpu){t.flushPendingPatchesImmediate();let a=await t.gpu.readBodyVelocities(e.vertOffset,e.vertexCount,r);return e.velocities.set(a.subarray(0,e.vertexCount*3)),a}let s=r&&r.length>=e.vertexCount*3?r:new Float32Array(e.vertexCount*3);return t.cpuState?s.set(t.cpuState.velocities.subarray(e.vertOffset*3,(e.vertOffset+e.vertexCount)*3)):s.set(e.velocities),s},createReadbackStream(r={}){if(e.disposed||t._isDisposed)throw new ie("Cannot create readback stream for a disposed body.");let s=r.includeNormals??!1,a=r.includeVelocities??!1,i=Math.max(2,Math.min(4,r.ringSize??3)),o=e.vertexCount,u=o*12,l=o*16,d=[],c=!1,p=!1,f=0,g=0,v=0,y=new Float32Array(o*3),m=a?new Float32Array(o*3):null,b=s?new Float32Array(o*3):null,x=w=>{if(d.length>0)return;let _=Math.max(16,u+3&-4),B=Math.max(16,l+3&-4);for(let h=0;h<i;h++)d.push({posBuf:w.createBuffer({label:`nedo-stream-pos-${e.id}-${h}`,size:_,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),velBuf:a?w.createBuffer({label:`nedo-stream-vel-${e.id}-${h}`,size:B,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}):null,normBuf:s?w.createBuffer({label:`nedo-stream-norm-${e.id}-${h}`,size:_,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}):null,busy:!1})};return{get completedSequence(){return g},get inFlight(){return p},scheduleReadback(w){if(c||e.disposed||t._isDisposed||p)return!1;if(!t.gpu||!t.device)return t.ensureTopologyBuilt(),t.cpuState?(y.set(t.cpuState.positions.subarray(e.vertOffset*3,(e.vertOffset+o)*3)),m&&m.set(t.cpuState.velocities.subarray(e.vertOffset*3,(e.vertOffset+o)*3))):(y.set(e.positions),m&&m.set(e.velocities)),g=++f,!0;t.ensureTopologyBuilt();let _=t.device,B=t.gpu.getPositionBufferSlice(e.vertOffset,o),h=s?t.gpu.getNormalBufferSlice(e.vertOffset,o):null,S=a?t.gpu.velCurrBuffer:null;x(_);let C=d.find(A=>!A.busy);if(!C)return!1;let z=++f;C.busy=!0,p=!0;let I=w??_.createCommandEncoder({label:"nedo-body-stream-readback"});I.copyBufferToBuffer(B.buffer,B.byteOffset,C.posBuf,0,u),S&&C.velBuf&&I.copyBufferToBuffer(S,e.vertOffset*16,C.velBuf,0,l),h&&C.normBuf&&I.copyBufferToBuffer(h.buffer,h.byteOffset,C.normBuf,0,u),w||_.queue.submit([I.finish()]);let D=[C.posBuf.mapAsync(GPUMapMode.READ,0,u)];return S&&C.velBuf&&D.push(C.velBuf.mapAsync(GPUMapMode.READ,0,l)),h&&C.normBuf&&D.push(C.normBuf.mapAsync(GPUMapMode.READ,0,u)),Promise.all(D).then(()=>{if(c)C.posBuf.unmap(),C.velBuf?.unmap(),C.normBuf?.unmap(),C.posBuf.destroy(),C.velBuf?.destroy(),C.normBuf?.destroy();else{if(y.set(new Float32Array(C.posBuf.getMappedRange(0,u))),C.posBuf.unmap(),C.velBuf&&m&&S){let A=new Float32Array(C.velBuf.getMappedRange(0,l));for(let R=0;R<o;R++)m[R*3]=A[R*4],m[R*3+1]=A[R*4+1],m[R*3+2]=A[R*4+2];C.velBuf.unmap()}C.normBuf&&b&&h&&(b.set(new Float32Array(C.normBuf.getMappedRange(0,u))),C.normBuf.unmap()),z>g&&(g=z),C.busy=!1,p=!1}}).catch(()=>{C.busy=!1,p=!1}),!0},consumeLatest(w,_,B){return g<=v?!1:(w.set(y),_&&m&&_.set(m),B&&b&&B.set(b),v=g,!0)},dispose(){if(!c){c=!0;for(let w of d)w.busy||(w.posBuf.destroy(),w.velBuf?.destroy(),w.normBuf?.destroy());d=[]}}}},reset(r,s){if(!(e.disposed||t._isDisposed))if(t.wakeGroup(e.solverGroup),e.positions.set(r??e.restPositions),s?e.velocities.set(s):e.velocities.fill(0),e.extForces.fill(0),e.hasActiveExtForce=!1,e.extForceDirtyMin=1/0,e.extForceDirtyMax=-1,!t.topologyDirty&&e.hasLiveState&&t.gpu&&t.gpu.hasTopology){t.flushPendingPatchesImmediate();let a=new Float32Array(e.vertexCount*4),i=new Float32Array(e.vertexCount*4),o=new Float32Array(e.vertexCount*4),u=e.kind==="cloth"?null:new Uint8Array(e.vertexCount);if(u&&e.tetTopo)for(let d=0;d<e.tetTopo.surfaceVertexIds.length;d++)u[e.tetTopo.surfaceVertexIds[d]]=1;let l=t.bodies.indexOf(e);for(let d=0;d<e.vertexCount;d++){a[d*4]=e.positions[d*3],a[d*4+1]=e.positions[d*3+1],a[d*4+2]=e.positions[d*3+2],a[d*4+3]=e.masses[d],i[d*4]=e.velocities[d*3],i[d*4+1]=e.velocities[d*3+1],i[d*4+2]=e.velocities[d*3+2];let c=or(!u||u[d]!==0,e.selfContact,Math.max(0,l),e.solverGroup,e.pinned[d]!==0);o[d*4]=e.positions[d*3],o[d*4+1]=e.positions[d*3+1],o[d*4+2]=e.positions[d*3+2],o[d*4+3]=wn(c)}t.gpu.resetBodyState(e.vertOffset,e.vertexCount,e.solverGroup,a,i,o)}else if(!t.topologyDirty&&e.hasLiveState&&t.cpuState){let a=e.vertOffset*3;t.cpuState.positions.set(e.positions,a),t.cpuState.velocities.set(e.velocities,a),t.cpuState.prevVelocities.set(e.velocities,a),t.cpuState.externalForces.fill(0,a,a+e.vertexCount*3),t.cpuState.history.lastGradient.fill(0,a,a+e.vertexCount*3),t.cpuState.history.lastUpdate.fill(0,a,a+e.vertexCount*3);let i=Math.log(t.weights.initialScale),o=e.solverGroup*3;t.cpuState.history.logScale[o]=i,t.cpuState.history.logScale[o+1]=i,t.cpuState.history.logScale[o+2]=i}else e.hasLiveState=!1,t.topologyDirty=!0}};return e.kind==="cloth"?Object.defineProperties(n,Object.getOwnPropertyDescriptors({kind:"cloth",triangleCount:e.clothTopo.numFaces,get material(){return e.clothMat},setMaterial(r){if(e.disposed||t._isDisposed)return;t.wakeGroup(e.solverGroup);let s={...e.clothMat,...r};tr(s);let a=s.density!==e.clothMat.density;if(e.clothMat=s,a){for(let i=0;i<e.vertexCount;i++)e.masses[i]=e.clothTopo.vertexArea[i]*s.density;if(e.hasLiveState)if(t.gpu)for(let i=0;i<e.vertexCount;i++)t.queueMassPatch(e.vertOffset+i,e.masses[i]);else t.cpuState&&t.cpuState.masses.set(e.masses,e.vertOffset)}t.materialDirty=!0}})):Object.defineProperties(n,Object.getOwnPropertyDescriptors({kind:"softbody",tetCount:e.tetTopo.numTets,surfaceTriangleCount:e.tetTopo.numSurfaceFaces,get material(){return e.tetMat},setMaterial(r){if(e.disposed||t._isDisposed)return;t.wakeGroup(e.solverGroup);let s={...e.tetMat,...r};nr(s);let a=s.density!==e.tetMat.density&&!e.tetDensity;if(e.tetMat=s,a){for(let i=0;i<e.vertexCount;i++)e.masses[i]=e.tetTopo.vertexVolume[i]*s.density;if(e.hasLiveState)if(t.gpu)for(let i=0;i<e.vertexCount;i++)t.queueMassPatch(e.vertOffset+i,e.masses[i]);else t.cpuState&&t.cpuState.masses.set(e.masses,e.vertOffset)}t.materialDirty=!0}}))}removeBody(e){this.assertNotDisposed();let t=this.bodyHandleMap.get(e);if(t&&!t.disposed){if(t.disposed=!0,this.bodies=this.bodies.filter(n=>n!==t),this.springs=this.springs.filter(n=>n.body!==t),this.stitches=this.stitches.filter(n=>n.bodyA!==t&&n.bodyB!==t),this.attachments.some(n=>n.deformable===t)){for(let n of this.attachments)n.deformable===t&&(n.disposed=!0);this.attachments=this.attachments.filter(n=>!n.disposed),this.rigidTopologyDirty=!0}this.topologyDirty=!0,this.constraintsDirty=!0}}assertRigidEnabled(){if(!this.rigidWeights)throw new ie("Rigid body support is not enabled on this World. Pass `rigid: true` (or a `RigidOptions` object) to `createWorld()` to load NeDORigid weights.");return this.rigidWeights}addRigidBody(e={}){this.assertNotDisposed(),this.assertRigidEnabled();let t=e.shapes??[],n=[];for(let b=0;b<t.length;b++){let x=t[b],w=x.friction??.6,_=x.contactStiffness??this.rigidCfg.contactStiffness,B=x.contactDamping??this.rigidCfg.contactDamping,h=x.margin??this.rigidCfg.contactMargin;if(!Number.isFinite(w)||w<0)throw new ie(`Rigid shape[${b}] friction must be finite and >= 0.`);if(!Number.isFinite(_)||_<0||!Number.isFinite(B)||B<0||!Number.isFinite(h)||h<0)throw new ie(`Rigid shape[${b}] contact parameters must be finite and >= 0.`);let S=x.localPosition?[x.localPosition[0],x.localPosition[1],x.localPosition[2]]:[0,0,0],C=vt(x.localRotation),z;if(x.type==="sphere"){if(!(x.radius>0)||!Number.isFinite(x.radius))throw new ie(`Rigid sphere shape[${b}] radius must be > 0.`);z=[x.radius,0,0]}else if(x.type==="box"){let[I,D,A]=x.halfExtents;if(!(I>0&&D>0&&A>0)||!Number.isFinite(I+D+A))throw new ie(`Rigid box shape[${b}] halfExtents must all be > 0.`);z=[I,D,A]}else{if(!(x.radius>0)||!(x.halfHeight>=0)||!Number.isFinite(x.radius+x.halfHeight))throw new ie(`Rigid capsule shape[${b}] radius must be > 0 and halfHeight >= 0.`);z=[x.radius,x.halfHeight,0]}n.push({type:x.type,localPos:S,localRot:C,extents:z,friction:w,ke:_,kd:B,margin:h})}let r=!!e.kinematic||e.mass===0,s=e.density??1e3;if(!r&&e.mass!==void 0&&(!(e.mass>0)||!Number.isFinite(e.mass)))throw new ie(`RigidBody mass must be > 0 (got ${e.mass}).`);if(!(s>0)||!Number.isFinite(s))throw new ie(`RigidBody density must be > 0 (got ${s}).`);let a=to({kinematic:r,mass:e.mass,density:s,com:e.com,inertia:e.inertia,shapes:t}),i=e.position?[e.position[0],e.position[1],e.position[2]]:[0,0,0],o=vt(e.rotation),u=e.linearVelocity?[e.linearVelocity[0],e.linearVelocity[1],e.linearVelocity[2]]:[0,0,0],l=e.angularVelocity?[e.angularVelocity[0],e.angularVelocity[1],e.angularVelocity[2]]:[0,0,0],d=e.angularDamping??0;if(!Number.isFinite(d)||d<0)throw new ie(`RigidBody angularDamping must be finite and >= 0 (got ${d}).`);let c=e.collisionGroup??65535,p=e.collisionMask??65535;if(!Number.isInteger(c)||c<0||c>65535||!Number.isInteger(p)||p<0||p>65535)throw new ie(`RigidBody collisionGroup (${c}) and collisionMask (${p}) must be integers in [0, 0xffff].`);this.snapshotLiveRigidBodiesToRecords();let f=this.nextId++,g={id:f,index:this.rigidBodies.length,label:e.label,kinematic:r,mass:a.mass,invMass:a.invMass,com:a.com,inertia:a.inertia,invInertia:a.invInertia,angularDamping:d,pos:[...i],rot:[...o],restPos:[...i],restRot:[...o],linVel:[...u],angVel:[...l],initLinVel:[...u],initAngVel:[...l],extForce:[0,0,0],extTorque:[0,0,0],adaptiveScale:+!r,collisionGroup:c,collisionMask:p,userArticulation:e.articulation,shapes:n,disposed:!1};this.rigidBodies.push(g),this.rigidTopologyDirty=!0;let v=this,y=(b,x,w,_)=>{let B=w,h=0;if(!v.rigidTopologyDirty){if(v.gpu){let S=v.gpu.getRigidPipeline()?.getLatestBodyStates();S&&S.length>=(g.index+1)*16&&(B=S,h=g.index*16+b)}else if(v.cpuRigidScene){let S=v.cpuRigidScene;b===0?(B=S.bodyPos,h=g.index*3):b===4?(B=S.bodyRot,h=g.index*4):b===8?(B=S.bodyLinVel,h=g.index*3):(B=S.bodyAngVel,h=g.index*3)}}if(_){for(let S=0;S<x;S++)_[S]=B[h+S];return _}return x===4?[B[h],B[h+1],B[h+2],B[h+3]]:[B[h],B[h+1],B[h+2]]},m={id:f,label:g.label,mass:g.mass,kinematic:g.kinematic,com:g.com,shapeCount:g.shapes.length,get isDisposed(){return g.disposed||v._isDisposed},getPosition(b){return y(0,3,g.pos,b)},getRotation(b){return y(4,4,g.rot,b)},getLinearVelocity(b){return y(8,3,g.linVel,b)},getAngularVelocity(b){return y(12,3,g.angVel,b)},async readState(){if(v.assertNotDisposed(),g.disposed)throw new ie("RigidBody has been removed/disposed.");if(v.ensureRigidTopologyBuilt(),v.gpu){let x=v.gpu.getRigidPipeline();if(x){let w=await x.readBodyStatesNow(v._stepCount,v._simTime),_=g.index*16;return{position:[w[_],w[_+1],w[_+2]],rotation:[w[_+4],w[_+5],w[_+6],w[_+7]],linearVelocity:[w[_+8],w[_+9],w[_+10]],angularVelocity:[w[_+12],w[_+13],w[_+14]]}}}let b=v.cpuRigidScene;if(b){let x=g.index*3,w=g.index*4;return{position:[b.bodyPos[x],b.bodyPos[x+1],b.bodyPos[x+2]],rotation:[b.bodyRot[w],b.bodyRot[w+1],b.bodyRot[w+2],b.bodyRot[w+3]],linearVelocity:[b.bodyLinVel[x],b.bodyLinVel[x+1],b.bodyLinVel[x+2]],angularVelocity:[b.bodyAngVel[x],b.bodyAngVel[x+1],b.bodyAngVel[x+2]]}}return{position:[...g.pos],rotation:[...g.rot],linearVelocity:[...g.linVel],angularVelocity:[...g.angVel]}},setTransform(b,x){if(v.assertNotDisposed(),!g.disposed){if(g.pos[0]=b[0],g.pos[1]=b[1],g.pos[2]=b[2],x){let w=vt(x);g.rot[0]=w[0],g.rot[1]=w[1],g.rot[2]=w[2],g.rot[3]=w[3]}v.rigidTopologyDirty||(v.gpu?v.gpu.getRigidPipeline()?.writeBodyPose(g.index,g.pos,g.rot,!g.kinematic):v.cpuRigidScene&&(v.cpuRigidScene.bodyPos.set(g.pos,g.index*3),v.cpuRigidScene.bodyRot.set(g.rot,g.index*4),g.kinematic||(v.cpuRigidScene.bodyPosPrev.set(g.pos,g.index*3),v.cpuRigidScene.bodyRotPrev.set(g.rot,g.index*4))))}},setVelocity(b,x){v.assertNotDisposed(),g.disposed||(g.linVel[0]=b[0],g.linVel[1]=b[1],g.linVel[2]=b[2],x&&(g.angVel[0]=x[0],g.angVel[1]=x[1],g.angVel[2]=x[2]),v.rigidTopologyDirty||(v.gpu?v.gpu.getRigidPipeline()?.writeBodyVelocity(g.index,g.linVel,g.angVel,g.adaptiveScale,g.angularDamping):v.cpuRigidScene&&(v.cpuRigidScene.bodyLinVel.set(g.linVel,g.index*3),v.cpuRigidScene.bodyAngVel.set(g.angVel,g.index*3))))},applyForce(b){v.assertNotDisposed(),g.disposed||(g.extForce[0]+=b[0],g.extForce[1]+=b[1],g.extForce[2]+=b[2],v.rigidExtWrenchDirty=!0)},applyTorque(b){v.assertNotDisposed(),g.disposed||(g.extTorque[0]+=b[0],g.extTorque[1]+=b[1],g.extTorque[2]+=b[2],v.rigidExtWrenchDirty=!0)},clearForces(){v.assertNotDisposed(),g.disposed||(g.extForce[0]=0,g.extForce[1]=0,g.extForce[2]=0,g.extTorque[0]=0,g.extTorque[1]=0,g.extTorque[2]=0,v.rigidExtWrenchDirty=!0)},reset(b,x,w,_){if(v.assertNotDisposed(),g.disposed)return;let B=b??g.restPos,h=x?vt(x):g.restRot,S=w??g.initLinVel,C=_??g.initAngVel;if(g.pos[0]=B[0],g.pos[1]=B[1],g.pos[2]=B[2],g.rot[0]=h[0],g.rot[1]=h[1],g.rot[2]=h[2],g.rot[3]=h[3],g.linVel[0]=S[0],g.linVel[1]=S[1],g.linVel[2]=S[2],g.angVel[0]=C[0],g.angVel[1]=C[1],g.angVel[2]=C[2],g.extForce[0]=0,g.extForce[1]=0,g.extForce[2]=0,g.extTorque[0]=0,g.extTorque[1]=0,g.extTorque[2]=0,g.adaptiveScale=+!g.kinematic,!v.rigidTopologyDirty){if(v.gpu)v.gpu.getRigidPipeline()?.resetBody(g.index,g.pos,g.rot,g.linVel,g.angVel,g.adaptiveScale,g.angularDamping);else if(v.cpuRigidScene){let z=v.cpuRigidScene,I=g.index*3,D=g.index*4,A=g.index*6;z.bodyPos.set(g.pos,I),z.bodyPosPrev.set(g.pos,I),z.bodyRot.set(g.rot,D),z.bodyRotPrev.set(g.rot,D),z.bodyLinVel.set(g.linVel,I),z.bodyAngVel.set(g.angVel,I),z.bodyExtForce.set(g.extForce,I),z.bodyExtTorque.set(g.extTorque,I),z.adaptiveScale[g.index]=g.adaptiveScale,z.history.rotation.set(g.rot,D),z.history.lastGradient.fill(0,A,A+6),z.history.lastUpdate.fill(0,A,A+6);let R=z.history.historyWindow;if(R>1){let P=g.index*(R-1)*12;z.history.older.fill(0,P,P+(R-1)*12)}}}}};return this.rigidHandleMap.set(m,g),m}snapshotLiveRigidBodiesToRecords(){if(!(this.rigidTopologyDirty||this.rigidBodies.length===0)){if(this.gpu){let e=this.gpu.getRigidPipeline()?.getLatestBodyStates();if(e&&e.length>=this.rigidBodies.length*16)for(let t=0;t<this.rigidBodies.length;t++){let n=this.rigidBodies[t];if(n.disposed)continue;let r=t*16;n.pos[0]=e[r],n.pos[1]=e[r+1],n.pos[2]=e[r+2],n.rot[0]=e[r+4],n.rot[1]=e[r+5],n.rot[2]=e[r+6],n.rot[3]=e[r+7],n.linVel[0]=e[r+8],n.linVel[1]=e[r+9],n.linVel[2]=e[r+10],n.adaptiveScale=e[r+11],n.angVel[0]=e[r+12],n.angVel[1]=e[r+13],n.angVel[2]=e[r+14]}}else if(this.cpuRigidScene){let e=this.cpuRigidScene;for(let t=0;t<this.rigidBodies.length;t++){let n=this.rigidBodies[t];n.disposed||(n.pos[0]=e.bodyPos[t*3],n.pos[1]=e.bodyPos[t*3+1],n.pos[2]=e.bodyPos[t*3+2],n.rot[0]=e.bodyRot[t*4],n.rot[1]=e.bodyRot[t*4+1],n.rot[2]=e.bodyRot[t*4+2],n.rot[3]=e.bodyRot[t*4+3],n.linVel[0]=e.bodyLinVel[t*3],n.linVel[1]=e.bodyLinVel[t*3+1],n.linVel[2]=e.bodyLinVel[t*3+2],n.angVel[0]=e.bodyAngVel[t*3],n.angVel[1]=e.bodyAngVel[t*3+1],n.angVel[2]=e.bodyAngVel[t*3+2],n.adaptiveScale=e.adaptiveScale[t])}}}}removeRigidBody(e){this.assertNotDisposed();let t=this.rigidHandleMap.get(e);if(t&&!t.disposed){this.snapshotLiveRigidBodiesToRecords(),t.disposed=!0,this.rigidBodies=this.rigidBodies.filter(n=>n!==t);for(let n of this.joints)(n.parent===t||n.child===t)&&(n.disposed=!0);this.joints=this.joints.filter(n=>!n.disposed);for(let n of this.attachments)n.body===t&&(n.disposed=!0);this.attachments=this.attachments.filter(n=>!n.disposed),this.rigidTopologyDirty=!0}}addJoint(e){this.assertNotDisposed(),this.assertRigidEnabled();let t=this.rigidHandleMap.get(e.child);if(!t||t.disposed)throw new ie("Joint child RigidBody does not belong to this World or was disposed.");let n=null;if(e.parent!==null){let _=this.rigidHandleMap.get(e.parent);if(!_||_.disposed)throw new ie("Joint parent RigidBody does not belong to this World or was disposed.");if(_===t)throw new ie("Joint parent and child cannot be the same RigidBody.");n=_}let r=e.type==="fixed"?0:e.type==="ball"?1:e.type==="revolute"?2:e.type==="prismatic"?3:e.type==="distance"?4:-1;if(r<0)throw new ie(`Unsupported joint type: ${String(e.type)}.`);let s=e.type==="prismatic"?[1,0,0]:[0,1,0],a=ka(e.axis??s),i=e.linearStiffness??1e5,o=e.angularStiffness??1e5,u=e.linearDamping??0,l=e.angularDamping??0,d=e.limitLower===void 0?e.type==="distance"?0:-1e30:e.limitLower,c=e.limitUpper===void 0?e.type==="distance"?-1:1e30:e.limitUpper,p=e.limitStiffness??(e.type==="revolute"?o:i),f=e.limitDamping??0,g=e.targetPosition??0,v=e.targetVelocity??0,y=e.driveStiffness??0,m=e.driveDamping??0,b=this.nextId++,x={id:b,index:this.joints.length,type:e.type,typeCode:r,label:e.label,parent:n,child:t,parentAnchor:e.parentAnchor?[e.parentAnchor[0],e.parentAnchor[1],e.parentAnchor[2]]:[0,0,0],parentRot:vt(e.parentRotation),childAnchor:e.childAnchor?[e.childAnchor[0],e.childAnchor[1],e.childAnchor[2]]:[0,0,0],childRot:vt(e.childRotation),axis:a,linearKe:i,angularKe:o,linearKd:u,angularKd:l,limitLower:d,limitUpper:c,limitKe:p,limitKd:f,targetQ:g,targetQd:v,driveKe:y,driveKd:m,restAngle:0,collideConnected:e.collideConnected??!1,enabled:e.enabled??!0,disposed:!1};this.joints.push(x),this.rigidTopologyDirty=!0;let w=this;return{id:b,type:x.type,label:x.label,parent:e.parent,child:e.child,get isDisposed(){return x.disposed||w._isDisposed},setTargetPosition(_){w.assertNotDisposed(),!x.disposed&&Number.isFinite(_)&&(x.targetQ=_,w.rigidTopologyDirty||(w.gpu?w.gpu.getRigidPipeline()?.writeJointTargets(x.index,x.targetQ,x.targetQd):w.cpuRigidScene&&w.cpuRigidScene.joints[x.index]&&(w.cpuRigidScene.joints[x.index].targetQ=x.targetQ)))},setTargetVelocity(_){w.assertNotDisposed(),!x.disposed&&Number.isFinite(_)&&(x.targetQd=_,w.rigidTopologyDirty||(w.gpu?w.gpu.getRigidPipeline()?.writeJointTargets(x.index,x.targetQ,x.targetQd):w.cpuRigidScene&&w.cpuRigidScene.joints[x.index]&&(w.cpuRigidScene.joints[x.index].targetQd=x.targetQd)))},setEnabled(_){w.assertNotDisposed(),x.disposed||x.enabled===_||(x.enabled=_,w.rigidTopologyDirty=!0)},dispose(){x.disposed||(x.disposed=!0,w.joints=w.joints.filter(_=>_!==x),w.rigidTopologyDirty=!0)}}}addAttachment(e){this.assertNotDisposed(),this.assertRigidEnabled();let t=this.rigidHandleMap.get(e.body);if(!t||t.disposed)throw new ie("Attachment RigidBody does not belong to this World or was disposed.");let n=this.bodyHandleMap.get(e.deformable);if(!n||n.disposed)throw new ie("Attachment DeformableBody does not belong to this World or was disposed.");if(!Number.isInteger(e.vertexIndex)||e.vertexIndex<0||e.vertexIndex>=n.vertexCount)throw new ie(`Attachment vertexIndex ${e.vertexIndex} out of bounds [0, ${n.vertexCount}).`);let r=e.stiffness??1e4,s=e.damping??0;if(!(r>=0)||!Number.isFinite(r)||!(s>=0)||!Number.isFinite(s))throw new ie("Attachment stiffness and damping must be finite and >= 0.");let a;if(e.localPoint)a=[e.localPoint[0],e.localPoint[1],e.localPoint[2]];else{let l=e.vertexIndex*3,d=n.positions[l],c=n.positions[l+1],p=n.positions[l+2],f=e.body.getPosition(),g=e.body.getRotation();a=ht(g,[d-f[0],c-f[1],p-f[2]])}let i=this.nextId++,o={id:i,body:t,deformable:n,localVertex:e.vertexIndex,localPoint:a,stiffness:r,damping:s,enabled:e.enabled??!0,disposed:!1};this.attachments.push(o),this.rigidTopologyDirty=!0;let u=this;return{id:i,body:e.body,deformable:e.deformable,vertexIndex:e.vertexIndex,get isDisposed(){return o.disposed||u._isDisposed},setStiffness(l){u.assertNotDisposed(),!o.disposed&&l>=0&&Number.isFinite(l)&&(o.stiffness=l,u.rigidTopologyDirty=!0)},setDamping(l){u.assertNotDisposed(),!o.disposed&&l>=0&&Number.isFinite(l)&&(o.damping=l,u.rigidTopologyDirty=!0)},setEnabled(l){u.assertNotDisposed(),o.disposed||o.enabled===l||(o.enabled=l,u.rigidTopologyDirty=!0)},dispose(){o.disposed||(o.disposed=!0,u.attachments=u.attachments.filter(l=>l!==o),u.rigidTopologyDirty=!0)}}}addCollider(e){this.assertNotDisposed();let t=this.nextId++,n=e.friction??.6;if(!Number.isFinite(n)||n<0)throw new ie(`Collider friction must be finite and >= 0 (got ${n}).`);if(e.type==="trimesh"){if(!this.gpu)throw new ie("trimesh BVH colliders require the WebGPU backend.");let a=xa(e.positions,e.indices),i=e.position?[...e.position]:[0,0,0],o=vt(e.rotation),u=this.gpu.addTriMeshCollider(t,a,n,e.maxQueryDist??.05,i,o);this.triMeshColliders.set(t,u);let l=new Uint32Array(e.indices),d=this;return{id:t,type:"trimesh",label:e.label,setTransform(c,p){if(u.pos[0]=c[0],u.pos[1]=c[1],u.pos[2]=c[2],p){let f=vt(p);u.quat[0]=f[0],u.quat[1]=f[1],u.quat[2]=f[2],u.quat[3]=f[3]}d.wakeAll()},updateMeshPositions:c=>{let p=xa(c,l);this.gpu.updateTriMeshBvh(u,p),d.wakeAll()},setFriction(c){u.friction=Math.max(0,c)},setEnabled(c){u.enabled=c,d.wakeAll()}}}let r;if(e.type==="plane"){let a=ka(e.normal);r={id:t,type:"plane",label:e.label,enabled:!0,friction:n,p0:a,p1:[e.offset,0,0],prevP0:[...a],prevP1:[e.offset,0,0],quat:[0,0,0,1],prevQuat:[0,0,0,1],radius:0}}else if(e.type==="sphere"){if(!(e.radius>0))throw new ie("Sphere collider radius must be > 0.");r={id:t,type:"sphere",label:e.label,enabled:!0,friction:n,p0:[...e.center],p1:[0,0,0],prevP0:[...e.center],prevP1:[0,0,0],quat:[0,0,0,1],prevQuat:[0,0,0,1],radius:e.radius}}else if(e.type==="capsule"){if(!(e.radius>0))throw new ie("Capsule collider radius must be > 0.");let a=[.5*(e.a[0]+e.b[0]),.5*(e.a[1]+e.b[1]),.5*(e.a[2]+e.b[2])];r={id:t,type:"capsule",label:e.label,enabled:!0,friction:n,p0:[...e.a],p1:[...e.b],prevP0:[...e.a],prevP1:[...e.b],quat:[0,0,0,1],prevQuat:[0,0,0,1],radius:e.radius,baseCapA:[e.a[0]-a[0],e.a[1]-a[1],e.a[2]-a[2]],baseCapB:[e.b[0]-a[0],e.b[1]-a[1],e.b[2]-a[2]]}}else if(e.type==="cylinder"){if(!(e.radius>0)||!(e.halfHeight>0))throw new ie("Cylinder collider radius and halfHeight must be > 0.");let a=vt(e.rotation);r={id:t,type:"cylinder",label:e.label,enabled:!0,friction:n,p0:[...e.center],p1:[e.halfHeight,0,0],prevP0:[...e.center],prevP1:[e.halfHeight,0,0],quat:a,prevQuat:[...a],radius:e.radius}}else{let a=vt(e.rotation);r={id:t,type:"box",label:e.label,enabled:!0,friction:n,p0:[...e.center],p1:[...e.halfExtents],prevP0:[...e.center],prevP1:[...e.halfExtents],quat:a,prevQuat:[...a],radius:0}}this.analyticColliders.push(r),this.collidersDirty=!0;let s=this;return{id:t,type:r.type,label:r.label,setTransform(a,i){if(r.type==="plane")r.p1[0]=a[0]*r.p0[0]+a[1]*r.p0[1]+a[2]*r.p0[2];else if(r.type==="capsule"&&r.baseCapA&&r.baseCapB){if(i){let h=i[0],S=i[1],C=i[2],z=i[3],I=Math.hypot(h,S,C,z);if(I>1e-8){let D=1/I;r.quat[0]=h*D,r.quat[1]=S*D,r.quat[2]=C*D,r.quat[3]=z*D}}let o=r.quat[0],u=r.quat[1],l=r.quat[2],d=r.quat[3],c=r.baseCapA[0],p=r.baseCapA[1],f=r.baseCapA[2],g=2*(u*f-l*p),v=2*(l*c-o*f),y=2*(o*p-u*c);r.p0[0]=a[0]+c+d*g+(u*y-l*v),r.p0[1]=a[1]+p+d*v+(l*g-o*y),r.p0[2]=a[2]+f+d*y+(o*v-u*g);let m=r.baseCapB[0],b=r.baseCapB[1],x=r.baseCapB[2],w=2*(u*x-l*b),_=2*(l*m-o*x),B=2*(o*b-u*m);r.p1[0]=a[0]+m+d*w+(u*B-l*_),r.p1[1]=a[1]+b+d*_+(l*w-o*B),r.p1[2]=a[2]+x+d*B+(o*_-u*w)}else if(r.p0[0]=a[0],r.p0[1]=a[1],r.p0[2]=a[2],i){let o=vt(i);r.quat[0]=o[0],r.quat[1]=o[1],r.quat[2]=o[2],r.quat[3]=o[3]}s.collidersDirty=!0,s.wakeAll()},setFriction(a){r.friction=Math.max(0,a),s.collidersDirty=!0},setEnabled(a){r.enabled=a,s.collidersDirty=!0,s.wakeAll()}}}removeCollider(e){this.assertNotDisposed(),this.triMeshColliders.has(e.id)?(this.gpu?.removeTriMeshCollider(e.id),this.triMeshColliders.delete(e.id),this.wakeAll()):(this.analyticColliders=this.analyticColliders.filter(t=>t.id!==e.id),this.collidersDirty=!0,this.wakeAll())}addSpring(e){this.assertNotDisposed();let t=this.bodyHandleMap.get(e.body);if(!t||t.disposed)throw new ie("Spring body does not belong to this World.");let n=[0,0,0,0],r=[0,0,0,0];if(e.vertices&&e.vertices.length>0){let u=e.vertices.length,l=[];for(let c=0;c<u;c++){let p=e.vertices[c];if(p<0||p>=t.vertexCount)throw new ie(`Spring vertex ${p} out of bounds [0, ${t.vertexCount}).`);let f=e.weights?e.weights[c]:1/u;if(!Number.isFinite(f)||f<0)throw new ie(`Spring weight must be finite and >= 0 (got ${f}).`);f>0&&l.push({v:p,w:f})}if(l.length===0)throw new ie("Spring must have at least one positive weight.");l.length>4&&(l.sort((c,p)=>p.w-c.w),l.length=4);let d=0;for(let c of l)d+=c.w;for(let c=0;c<l.length;c++)n[c]=l[c].v,r[c]=l[c].w/d}else if(e.vertexIndex!==void 0){let u=e.vertexIndex;if(u<0||u>=t.vertexCount)throw new ie(`Spring vertexIndex ${u} out of bounds.`);if(e.radius&&e.radius>0){let l=e.radius*e.radius,d=t.restPositions[u*3],c=t.restPositions[u*3+1],p=t.restPositions[u*3+2],f=[];for(let v=0;v<t.vertexCount;v++){let y=t.restPositions[v*3]-d,m=t.restPositions[v*3+1]-c,b=t.restPositions[v*3+2]-p,x=y*y+m*m+b*b;if(x<l){let w=1-x/l;f.push({v,w:w*w})}}f.sort((v,y)=>y.w-v.w),f.length>4&&(f.length=4);let g=0;for(let v of f)g+=v.w;for(let v=0;v<f.length;v++)n[v]=f[v].v,r[v]=f[v].w/g}else n[0]=u,r[0]=1}else throw new ie("addSpring requires either `vertexIndex` or `vertices`.");let s=e.stiffness??500,a=Math.max(0,e.maxForce??0),i=Math.max(0,e.damping??0),o={id:this.nextId++,body:t,localVerts:n,weights:r,target:[e.target[0],e.target[1],e.target[2]],stiffness:s,maxForce:a,damping:i,enabled:!0};return this.springs.push(o),this.constraintsDirty=!0,this.wakeGroup(t.solverGroup),{id:o.id,setTarget:u=>{o.target[0]=u[0],o.target[1]=u[1],o.target[2]=u[2],this.constraintsDirty=!0,this.wakeGroup(t.solverGroup)},setStiffness:u=>{o.stiffness=Math.max(0,u),this.constraintsDirty=!0,this.wakeGroup(t.solverGroup)},setMaxForce:u=>{o.maxForce=Math.max(0,u),this.constraintsDirty=!0},setDamping:u=>{o.damping=Math.max(0,u),this.constraintsDirty=!0},dispose:()=>{o.enabled=!1,this.springs=this.springs.filter(u=>u!==o),this.constraintsDirty=!0,this.wakeGroup(t.solverGroup)}}}addStitch(e){this.assertNotDisposed();let t=this.bodyHandleMap.get(e.bodyA),n=this.bodyHandleMap.get(e.bodyB);if(!t||t.disposed||!n||n.disposed)throw new ie("Stitch bodies must belong to this World.");let r={id:this.nextId++,bodyA:t,localA:e.vertexA,bodyB:n,localB0:e.edgeVertexB0,localB1:e.edgeVertexB1,ratio:e.ratio??0,stiffness:e.stiffness??1e3,enabled:!0};return this.stitches.push(r),this.constraintsDirty=!0,this.filtersDirty=!0,this.wakeGroup(t.solverGroup),this.wakeGroup(n.solverGroup),{id:r.id,setStiffness:s=>{r.stiffness=Math.max(0,s),this.constraintsDirty=!0,this.wakeGroup(t.solverGroup),this.wakeGroup(n.solverGroup)},dispose:()=>{r.enabled=!1,this.stitches=this.stitches.filter(s=>s!==r),this.constraintsDirty=!0,this.filtersDirty=!0,this.wakeGroup(t.solverGroup),this.wakeGroup(n.solverGroup)}}}collectActiveStitchFilters(){let e=[];for(let t=0;t<this.stitches.length;t++){let n=this.stitches[t];!n.enabled||n.bodyA.disposed||n.bodyB.disposed||e.push({i:n.bodyA.vertOffset+n.localA,j:n.bodyB.vertOffset+n.localB0,k:n.bodyB.vertOffset+n.localB1,r:n.ratio})}return e}ensureTopologyBuilt(){if(!this.topologyDirty&&(this.gpu?.hasTopology||this.cpuState!==null||this.bodies.length===0))return;if(this.bodies.length===0){this.topologyDirty=!1,this.packedVertCount=0,this.packedClothFaceCount=0,this.packedHingeCount=0,this.packedTetCount=0,this.clearPendingPatches();return}this.gpu&&this.gpu.hasTopology&&this.flushPendingPatchesImmediate();let e=new Map;for(let W of this.bodies)e.set(W,{vertOffset:W.vertOffset,solverGroup:W.solverGroup,hasLiveState:W.hasLiveState});let t=new Map,n=0;for(let W of this.bodies)if(W.userSolverGroup!==void 0){let M=t.get(W.userSolverGroup);M===void 0&&(M=n++,t.set(W.userSolverGroup,M)),W.solverGroup=M}else W.solverGroup=n++;let r=Math.max(1,n),s=0,a=0,i=0,o=0,u=0,l=0,d=0;for(let W of this.bodies)W.vertOffset=s,W.tetOffset=o,s+=W.vertexCount,W.clothTopo?(a+=W.clothTopo.numFaces,i+=W.clothTopo.numHinges,u+=W.clothTopo.numFaces,l+=W.clothTopo.numEdges,d+=W.clothTopo.graphEdges.length/2):W.tetTopo&&(o+=W.tetTopo.numTets,u+=W.tetTopo.numSurfaceFaces,l+=W.tetTopo.numSurfaceEdges,d+=W.tetTopo.graphEdges.length/2);this.packedVertCount=s,this.packedNumGroups=r,this.packedClothFaceCount=a,this.packedHingeCount=i,this.packedTetCount=o;let c=new Float32Array(s*4),p=new Float32Array(s*4),f=new Float32Array(s*4),g=new Float32Array(s*4),v=new Float32Array(s*4),y=new Float32Array(s*4),m=new Float32Array(s*4),b=new Float32Array(Math.max(1,this.bodies.length)*4),x=new Uint32Array(Math.max(1,this.bodies.length)*4);for(let W=0;W<this.bodies.length;W++){let M=this.bodies[W];x[W*4]=M.vertOffset,x[W*4+1]=M.vertexCount,x[W*4+2]=M.id,x[W*4+3]=M.solverGroup}let w=new Uint32Array(a*4),_=new Float32Array(a*4),B=new Float32Array(a*4),h=new Uint32Array(i*4),S=new Float32Array(i*4),C=new Uint32Array(o*4),z=new Float32Array(o*12),I=new Uint32Array(u*4),D=new Uint32Array(l*2),A=new Uint32Array(d*2),R=0,P=0,F=0,T=0,L=0,V=0;for(let W=0;W<this.bodies.length;W++){let M=this.bodies[W],k=M.vertOffset,E=M.clothMat?.dampingRate??M.tetMat?.dampingRate??0,N=M.clothMat?.friction??M.tetMat?.friction??.6,K=M.clothMat?.clothFriction??M.tetMat?.clothFriction??N,j=M.clothMat?.contactRadius??M.tetMat?.contactRadius??0,O=M.clothMat?.strainDamping??M.tetMat?.strainDamping??0;b[W*4]=O;let Q=null;if(M.tetTopo){Q=new Uint8Array(M.vertexCount);for(let q=0;q<M.tetTopo.surfaceVertexIds.length;q++)Q[M.tetTopo.surfaceVertexIds[q]]=1}for(let q=0;q<M.vertexCount;q++){let U=(k+q)*4,X=q*3;c[U]=M.positions[X],c[U+1]=M.positions[X+1],c[U+2]=M.positions[X+2],c[U+3]=M.masses[q],p[U]=M.velocities[X],p[U+1]=M.velocities[X+1],p[U+2]=M.velocities[X+2],f[U]=M.velocities[X],f[U+1]=M.velocities[X+1],f[U+2]=M.velocities[X+2];let ee=or(!Q||Q[q]!==0,M.selfContact,W,M.solverGroup,M.pinned[q]!==0);g[U]=M.positions[X],g[U+1]=M.positions[X+1],g[U+2]=M.positions[X+2],g[U+3]=wn(ee),v[U]=M.pinTargets[X],v[U+1]=M.pinTargets[X+1],v[U+2]=M.pinTargets[X+2],y[U]=M.extForces[X],y[U+1]=M.extForces[X+1],y[U+2]=M.extForces[X+2],m[U]=E,m[U+1]=N,m[U+2]=K,m[U+3]=j}if(M.clothTopo&&M.clothMat){let q=M.clothTopo,{mu:U,bulk:X,slope:ee}=hn(M.clothMat.triKe,M.clothMat.triKa);for(let H=0;H<q.numFaces;H++)w[R*4]=q.faces[H*3]+k,w[R*4+1]=q.faces[H*3+1]+k,w[R*4+2]=q.faces[H*3+2]+k,w[R*4+3]=W,_[R*4]=q.dmInv[H*4],_[R*4+1]=q.dmInv[H*4+1],_[R*4+2]=q.dmInv[H*4+2],_[R*4+3]=q.dmInv[H*4+3],B[R*4]=q.faceArea[H],B[R*4+1]=U,B[R*4+2]=X,B[R*4+3]=ee,I[T*4]=q.faces[H*3]+k,I[T*4+1]=q.faces[H*3+1]+k,I[T*4+2]=q.faces[H*3+2]+k,I[T*4+3]=W,R++,T++;for(let H=0;H<q.numHinges;H++)h[P*4]=q.hinges[H*4]+k,h[P*4+1]=q.hinges[H*4+1]+k,h[P*4+2]=q.hinges[H*4+2]+k,h[P*4+3]=q.hinges[H*4+3]+k,S[P*4]=M.clothMat.edgeKe*q.hingeRestLength[H],S[P*4+1]=q.hingeRestAngle[H],P++;for(let H=0;H<q.numEdges;H++)D[L*2]=q.edges[H*2]+k,D[L*2+1]=q.edges[H*2+1]+k,A[V*2]=q.edges[H*2]+k,A[V*2+1]=q.edges[H*2+1]+k,L++,V++}else if(M.tetTopo&&M.tetMat){let q=M.tetTopo,{mu:U,lam:X}=mn(M.tetMat.youngModulus,M.tetMat.poissonRatio,M.tetMat.lameShift??!0);for(let H=0;H<q.numTets;H++){C[F*4]=q.tets[H*4]+k,C[F*4+1]=q.tets[H*4+1]+k,C[F*4+2]=q.tets[H*4+2]+k,C[F*4+3]=q.tets[H*4+3]+k;let re=q.tetVolume[H]*(M.tetStiffnessScale?M.tetStiffnessScale[H]:1),ae=H*9,ne=F*12;z[ne]=q.tetDmInv[ae],z[ne+1]=q.tetDmInv[ae+1],z[ne+2]=q.tetDmInv[ae+2],z[ne+3]=re,z[ne+4]=q.tetDmInv[ae+3],z[ne+5]=q.tetDmInv[ae+4],z[ne+6]=q.tetDmInv[ae+5],z[ne+7]=U,z[ne+8]=q.tetDmInv[ae+6],z[ne+9]=q.tetDmInv[ae+7],z[ne+10]=q.tetDmInv[ae+8],z[ne+11]=X,F++}for(let H=0;H<q.numSurfaceFaces;H++)I[T*4]=q.surfaceFaces[H*3]+k,I[T*4+1]=q.surfaceFaces[H*3+1]+k,I[T*4+2]=q.surfaceFaces[H*3+2]+k,I[T*4+3]=W,T++;for(let H=0;H<q.numSurfaceEdges;H++)D[L*2]=q.surfaceEdges[H*2]+k,D[L*2+1]=q.surfaceEdges[H*2+1]+k,L++;let ee=q.graphEdges.length/2;for(let H=0;H<ee;H++)A[V*2]=q.graphEdges[H*2]+k,A[V*2+1]=q.graphEdges[H*2+1]+k,V++}}if(this.gpu){let W=[],M=new Map;if(this.gpu.hasTopology)for(let O=0;O<this.bodies.length;O++){let Q=this.bodies[O],q=e.get(Q);if(!q||!q.hasLiveState)continue;let U;U=new Uint32Array(Q.vertexCount);let X=null;if(Q.tetTopo){X=new Uint8Array(Q.vertexCount);for(let ee=0;ee<Q.tetTopo.surfaceVertexIds.length;ee++)X[Q.tetTopo.surfaceVertexIds[ee]]=1}for(let ee=0;ee<Q.vertexCount;ee++){let H=!X||X[ee]!==0;U[ee]=or(H,Q.selfContact,O,Q.solverGroup,Q.pinned[ee]!==0)}W.push({oldVertOffset:q.vertOffset,newVertOffset:Q.vertOffset,vertexCount:Q.vertexCount,updatedFlags:U}),M.has(Q.solverGroup)||M.set(Q.solverGroup,q.solverGroup)}let k=[];for(let[O,Q]of M)k.push({oldGroup:Q,newGroup:O});let E=new Float32Array(s*3);for(let O=0;O<s;O++)E[O*3]=c[O*4],E[O*3+1]=c[O*4+1],E[O*3+2]=c[O*4+2];let N=new Uint32Array(u*3);for(let O=0;O<u;O++)N[O*3]=I[O*4],N[O*3+1]=I[O*4+1],N[O*3+2]=I[O*4+2];this.packedSurfFaces3=N,this.packedSurfEdges=D,this.packedRestPos=E;let K=this.collectActiveStitchFilters(),j={numVerts:s,numGroups:r,numClothFaces:a,numHinges:i,numTets:o,numSurfFaces:u,numSurfEdges:l,posMass:c,velCurr:p,velPrev:f,candPin:g,pinTargets:v,extForce:y,vertProps:m,bodyParams:b,bodyRanges:x,clothFaces:w,clothDmInv:_,clothMat:B,hinges:h,hingeMat:S,tets:C,tetData:z,surfFaces:I,surfEdges:D,graphEdges:A,restPositions:E,filterRings:this.contact.filterRings,restExclusionRadius:this.contact.restExclusionRadius,edgeEps:this.contact.edgeEps,stitches:K};this.gpu.rebuildTopology(j,this.contact.vtPairCapacity,this.contact.eePairCapacity,W,k)}else{let W=this.cpuState,M=new Float32Array(s*3),k=new Float32Array(s*3),E=new Float32Array(s*3),N=new Float32Array(s),K=new Uint8Array(s),j=new Float32Array(s*3),O=new Float32Array(s*3),Q=new Uint32Array(s),q=new Float32Array(s),U=new Float32Array(s),X=new Float32Array(s),ee=new Float32Array(s),H=new Uint8Array(s),re=new Uint32Array(s),ae=new Uint8Array(s),ne=new Float32Array(a),ue=new Float32Array(o),Z=0,Y=0;for(let te of this.bodies){let de=te.clothMat?.strainDamping??te.tetMat?.strainDamping??0;te.clothTopo?(ne.fill(de,Z,Z+te.clothTopo.numFaces),Z+=te.clothTopo.numFaces):te.tetTopo&&(ue.fill(de,Y,Y+te.tetTopo.numTets),Y+=te.tetTopo.numTets)}let J=aa(s,this.weights.initialScale,r),G=new Set;for(let te of this.bodies){let de=te.vertOffset,Fe=e.get(te);if(W&&Fe&&Fe.hasLiveState){let Re=Fe.vertOffset*3,Qe=Re+te.vertexCount*3;if(M.set(W.positions.subarray(Re,Qe),de*3),k.set(W.velocities.subarray(Re,Qe),de*3),E.set(W.prevVelocities.subarray(Re,Qe),de*3),j.set(W.pinTargets.subarray(Re,Qe),de*3),J.lastGradient.set(W.history.lastGradient.subarray(Re,Qe),de*3),J.lastUpdate.set(W.history.lastUpdate.subarray(Re,Qe),de*3),!G.has(te.solverGroup)){G.add(te.solverGroup);let je=Fe.solverGroup*3,Je=te.solverGroup*3;J.logScale[Je]=W.history.logScale[je],J.logScale[Je+1]=W.history.logScale[je+1],J.logScale[Je+2]=W.history.logScale[je+2]}}else M.set(te.positions,de*3),k.set(te.velocities,de*3),E.set(te.velocities,de*3),j.set(te.pinTargets,de*3);N.set(te.masses,de),K.set(te.pinned,de),O.set(te.extForces,de*3);let De=te.clothMat?.dampingRate??te.tetMat?.dampingRate??0,Me=te.clothMat?.friction??te.tetMat?.friction??.6,Ge=te.clothMat?.clothFriction??te.tetMat?.clothFriction??Me,Oe=te.clothMat?.contactRadius??te.tetMat?.contactRadius??0,Ue=this.bodies.indexOf(te),ge=+!!te.selfContact;for(let Re=0;Re<te.vertexCount;Re++)Q[de+Re]=te.solverGroup,q[de+Re]=De,U[de+Re]=Me,X[de+Re]=Ge,ee[de+Re]=Oe,re[de+Re]=Ue,ae[de+Re]=ge,te.clothTopo&&(H[de+Re]=1);if(te.tetTopo)for(let Re=0;Re<te.tetTopo.surfaceVertexIds.length;Re++)H[de+te.tetTopo.surfaceVertexIds[Re]]=1}let $=new Uint32Array(a*3),oe=new Float32Array(a),fe=new Float32Array(a),ce=new Float32Array(a),be=new Float32Array(a);for(let te=0;te<a;te++)$[te*3]=w[te*4],$[te*3+1]=w[te*4+1],$[te*3+2]=w[te*4+2],oe[te]=B[te*4],fe[te]=B[te*4+1],ce[te]=B[te*4+2],be[te]=B[te*4+3];let se=new Float32Array(i),Ce=new Float32Array(i);for(let te=0;te<i;te++)se[te]=S[te*4],Ce[te]=S[te*4+1];let ye=new Float32Array(o*9),We=new Float32Array(o),Ie=new Float32Array(o),Ae=new Float32Array(o);for(let te=0;te<o;te++){let de=te*12;ye[te*9]=z[de],ye[te*9+1]=z[de+1],ye[te*9+2]=z[de+2],ye[te*9+3]=z[de+4],ye[te*9+4]=z[de+5],ye[te*9+5]=z[de+6],ye[te*9+6]=z[de+8],ye[te*9+7]=z[de+9],ye[te*9+8]=z[de+10],We[te]=z[de+3],Ie[te]=z[de+7],Ae[te]=z[de+11]}let Be=new Uint32Array(u*3);for(let te=0;te<u;te++)Be[te*3]=I[te*4],Be[te*3+1]=I[te*4+1],Be[te*3+2]=I[te*4+2];this.packedSurfFaces3=Be,this.packedSurfEdges=D,this.packedRestPos=new Float32Array(M);let pe=this.collectActiveStitchFilters(),xe=this.contact.filterRings<=1&&this.contact.restExclusionRadius<=0&&pe.length===0?{vtExcluded:{rowPtr:new Uint32Array(s+1),colIndices:new Uint32Array},eeExcluded:{rowPtr:new Uint32Array(l+1),colIndices:new Uint32Array}}:lr(Be,D,s,this.contact.filterRings,M,this.contact.restExclusionRadius,this.contact.edgeEps,pe);this.cpuState={numVertices:s,numGroups:r,positions:M,velocities:k,prevVelocities:E,masses:N,pinned:K,pinTargets:j,externalForces:O,groupIds:Q,dampingRates:q,frictionCoefs:U,clothFrictionCoefs:X,contactRadii:ee,faceStrainDamping:ne,tetStrainDamping:ue,graph:Lt(A,s),surfFaces:I,surfEdges:D,surfVertMask:H,vertBodyIds:re,vertAllowSelf:ae,vtExcluded:xe.vtExcluded,eeExcluded:xe.eeExcluded,contactSnapshot:null,faces:$,dmInv:_,faceArea:oe,faceMu:fe,faceBulk:ce,faceSlope:be,hinges:h,hingeWeight:se,hingeRestAngle:Ce,tets:C,tetDmInv:ye,tetEffVolume:We,tetMu:Ie,tetLam:Ae,springs:[],stitches:[],colliders:[],history:J}}for(let W of this.bodies)W.hasLiveState=!0,W.extForceDirtyMin=1/0,W.extForceDirtyMax=-1;this.topologyDirty=!1,this.extForceDirty=!1,this.materialDirty=!1,this.collidersDirty=!0,this.constraintsDirty=!0,this.filtersDirty=!1,this.groupQuietTime=Array(r).fill(0),this.groupSleeping=Array(r).fill(!1),this.sleepStepsSincePoll=0,this.attachments.length>0&&(this.rigidTopologyDirty=!0),this.emit("topologyRebuilt",{vertexCount:s,triangleCount:u,tetCount:o})}syncDynamicStateToBackend(e){if(this.bodies.length===0&&this.rigidBodies.length===0)return;let t=this.bodies.length>0;if(t&&this.gpu&&e&&(this.pendingPatchCount>0||this.pendingRangeImpulses.length>0)&&this.flushPendingPatchesToEncoder(e),t&&this.extForceDirty){if(this.gpu&&e)for(let n=0;n<this.bodies.length;n++){let r=this.bodies[n];if(r.extForceDirtyMin>r.extForceDirtyMax)continue;let s=r.extForceDirtyMin,a=r.extForceDirtyMax-s+1;a*4>this.extForceScratch.length&&(this.extForceScratch=new Float32Array(Math.max(a,256)*4));for(let i=0;i<a;i++){let o=(s+i)*3,u=i*4;this.extForceScratch[u]=r.extForces[o],this.extForceScratch[u+1]=r.extForces[o+1],this.extForceScratch[u+2]=r.extForces[o+2],this.extForceScratch[u+3]=0}this.gpu.encodeUploadExtForceRange(e,r.vertOffset+s,this.extForceScratch,a),r.extForceDirtyMin=1/0,r.extForceDirtyMax=-1}else if(this.cpuState)for(let n=0;n<this.bodies.length;n++){let r=this.bodies[n];if(r.extForceDirtyMin>r.extForceDirtyMax)continue;let s=r.extForceDirtyMin,a=r.extForceDirtyMax+1;this.cpuState.externalForces.set(r.extForces.subarray(s*3,a*3),(r.vertOffset+s)*3),r.extForceDirtyMin=1/0,r.extForceDirtyMax=-1}this.extForceDirty=!1}if(t&&this.materialDirty){if(this.gpu&&e){this.vertPropsScratch.length<this.packedVertCount*4&&(this.vertPropsScratch=new Float32Array(this.packedVertCount*4)),this.clothMatScratch.length<this.packedClothFaceCount*4&&(this.clothMatScratch=new Float32Array(this.packedClothFaceCount*4)),this.hingeMatScratch.length<this.packedHingeCount*4&&(this.hingeMatScratch=new Float32Array(this.packedHingeCount*4)),this.tetDataScratch.length<this.packedTetCount*12&&(this.tetDataScratch=new Float32Array(this.packedTetCount*12));let n=Math.max(1,this.bodies.length)*4;this.bodyParamsScratch.length<n&&(this.bodyParamsScratch=new Float32Array(n));let r=this.vertPropsScratch.subarray(0,this.packedVertCount*4),s=this.clothMatScratch.subarray(0,this.packedClothFaceCount*4),a=this.hingeMatScratch.subarray(0,this.packedHingeCount*4),i=this.tetDataScratch.subarray(0,this.packedTetCount*12),o=this.bodyParamsScratch.subarray(0,n);o.fill(0);let u=0,l=0,d=0;for(let c=0;c<this.bodies.length;c++){let p=this.bodies[c],f=p.clothMat?.dampingRate??p.tetMat?.dampingRate??0,g=p.clothMat?.friction??p.tetMat?.friction??.6,v=p.clothMat?.clothFriction??p.tetMat?.clothFriction??g,y=p.clothMat?.contactRadius??p.tetMat?.contactRadius??0;o[c*4]=p.clothMat?.strainDamping??p.tetMat?.strainDamping??0;for(let m=0;m<p.vertexCount;m++){let b=(p.vertOffset+m)*4;r[b]=f,r[b+1]=g,r[b+2]=v,r[b+3]=y}if(p.clothTopo&&p.clothMat){let{mu:m,bulk:b,slope:x}=hn(p.clothMat.triKe,p.clothMat.triKa);for(let w=0;w<p.clothTopo.numFaces;w++)s[u*4]=p.clothTopo.faceArea[w],s[u*4+1]=m,s[u*4+2]=b,s[u*4+3]=x,u++;for(let w=0;w<p.clothTopo.numHinges;w++)a[l*4]=p.clothMat.edgeKe*p.clothTopo.hingeRestLength[w],a[l*4+1]=p.clothTopo.hingeRestAngle[w],l++}else if(p.tetTopo&&p.tetMat){let{mu:m,lam:b}=mn(p.tetMat.youngModulus,p.tetMat.poissonRatio,p.tetMat.lameShift??!0);for(let x=0;x<p.tetTopo.numTets;x++){let w=p.tetTopo.tetVolume[x]*(p.tetStiffnessScale?p.tetStiffnessScale[x]:1),_=x*9,B=d*12;i[B]=p.tetTopo.tetDmInv[_],i[B+1]=p.tetTopo.tetDmInv[_+1],i[B+2]=p.tetTopo.tetDmInv[_+2],i[B+3]=w,i[B+4]=p.tetTopo.tetDmInv[_+3],i[B+5]=p.tetTopo.tetDmInv[_+4],i[B+6]=p.tetTopo.tetDmInv[_+5],i[B+7]=m,i[B+8]=p.tetTopo.tetDmInv[_+6],i[B+9]=p.tetTopo.tetDmInv[_+7],i[B+10]=p.tetTopo.tetDmInv[_+8],i[B+11]=b,d++}}}this.gpu.encodeUploadMaterialBuffers(e,r,s,a,i,o)}else if(this.cpuState){let n=0,r=0,s=0;for(let a=0;a<this.bodies.length;a++){let i=this.bodies[a],o=i.clothMat?.dampingRate??i.tetMat?.dampingRate??0,u=i.clothMat?.friction??i.tetMat?.friction??.6,l=i.clothMat?.contactRadius??i.tetMat?.contactRadius??0,d=i.clothMat?.strainDamping??i.tetMat?.strainDamping??0;for(let c=0;c<i.vertexCount;c++)this.cpuState.dampingRates[i.vertOffset+c]=o,this.cpuState.frictionCoefs[i.vertOffset+c]=u,this.cpuState.contactRadii[i.vertOffset+c]=l;if(i.clothTopo&&i.clothMat){let{mu:c,bulk:p,slope:f}=hn(i.clothMat.triKe,i.clothMat.triKa);for(let g=0;g<i.clothTopo.numFaces;g++)this.cpuState.faceMu[n]=c,this.cpuState.faceBulk[n]=p,this.cpuState.faceSlope[n]=f,this.cpuState.faceStrainDamping[n]=d,n++;for(let g=0;g<i.clothTopo.numHinges;g++)this.cpuState.hingeWeight[r]=i.clothMat.edgeKe*i.clothTopo.hingeRestLength[g],r++}else if(i.tetTopo&&i.tetMat){let{mu:c,lam:p}=mn(i.tetMat.youngModulus,i.tetMat.poissonRatio,i.tetMat.lameShift??!0);for(let f=0;f<i.tetTopo.numTets;f++)this.cpuState.tetMu[s]=c,this.cpuState.tetLam[s]=p,this.cpuState.tetStrainDamping[s]=d,s++}}}this.materialDirty=!1}if(this.collidersDirty){let n=this.analyticColliders.length;if(this.gpu&&e){n*28>this.analyticScratch.length&&(this.analyticScratch=new Float32Array(Math.max(n,16)*28));let r={plane:0,sphere:1,capsule:2,box:3,cylinder:4};for(let s=0;s<n;s++){let a=this.analyticColliders[s],i=s*28;this.analyticScratch[i]=r[a.type],this.analyticScratch[i+1]=+!!a.enabled,this.analyticScratch[i+2]=a.friction,this.analyticScratch[i+3]=a.radius,this.analyticScratch[i+4]=a.p0[0],this.analyticScratch[i+5]=a.p0[1],this.analyticScratch[i+6]=a.p0[2],this.analyticScratch[i+7]=0,this.analyticScratch[i+8]=a.p1[0],this.analyticScratch[i+9]=a.p1[1],this.analyticScratch[i+10]=a.p1[2],this.analyticScratch[i+11]=0,this.analyticScratch[i+12]=a.prevP0[0],this.analyticScratch[i+13]=a.prevP0[1],this.analyticScratch[i+14]=a.prevP0[2],this.analyticScratch[i+15]=0,this.analyticScratch[i+16]=a.prevP1[0],this.analyticScratch[i+17]=a.prevP1[1],this.analyticScratch[i+18]=a.prevP1[2],this.analyticScratch[i+19]=0,this.analyticScratch[i+20]=a.quat[0],this.analyticScratch[i+21]=a.quat[1],this.analyticScratch[i+22]=a.quat[2],this.analyticScratch[i+23]=a.quat[3],this.analyticScratch[i+24]=a.prevQuat[0],this.analyticScratch[i+25]=a.prevQuat[1],this.analyticScratch[i+26]=a.prevQuat[2],this.analyticScratch[i+27]=a.prevQuat[3]}this.gpu.encodeUploadAnalyticColliders(e,this.analyticScratch,n)}else this.cpuState&&(this.cpuState.colliders=this.analyticColliders.map(r=>({type:r.type,enabled:r.enabled,friction:r.friction,p0:[...r.p0],p1:[...r.p1],prevP0:[...r.prevP0],prevP1:[...r.prevP1],quat:[...r.quat],prevQuat:[...r.prevQuat],radius:r.radius})));this.collidersDirty=!1}if(t&&this.constraintsDirty){let n=this.springs.length,r=this.stitches.length;if(this.gpu&&e){n*16>this.springScratch.length&&(this.springScratch=new Float32Array(Math.max(n,64)*16)),r*8>this.stitchScratch.length&&(this.stitchScratch=new Float32Array(Math.max(r,64)*8));let s=new Uint32Array(this.springScratch.buffer);for(let i=0;i<n;i++){let o=this.springs[i],u=o.body.vertOffset,l=i*16;this.springScratch[l]=o.target[0],this.springScratch[l+1]=o.target[1],this.springScratch[l+2]=o.target[2],this.springScratch[l+3]=o.stiffness,s[l+4]=u+o.localVerts[0],s[l+5]=u+o.localVerts[1],s[l+6]=u+o.localVerts[2],s[l+7]=u+o.localVerts[3],this.springScratch[l+8]=o.weights[0],this.springScratch[l+9]=o.weights[1],this.springScratch[l+10]=o.weights[2],this.springScratch[l+11]=o.weights[3],this.springScratch[l+12]=o.maxForce,this.springScratch[l+13]=o.damping,this.springScratch[l+14]=+!!o.enabled,this.springScratch[l+15]=0}let a=new Uint32Array(this.stitchScratch.buffer);for(let i=0;i<r;i++){let o=this.stitches[i],u=i*8;a[u]=o.bodyA.vertOffset+o.localA,a[u+1]=o.bodyB.vertOffset+o.localB0,a[u+2]=o.bodyB.vertOffset+o.localB1,a[u+3]=+!!o.enabled,this.stitchScratch[u+4]=o.ratio,this.stitchScratch[u+5]=o.stiffness,this.stitchScratch[u+6]=0,this.stitchScratch[u+7]=0}this.gpu.encodeUploadConstraints(e,this.springScratch,n,this.stitchScratch,r)}else this.cpuState&&(this.cpuState.springs=this.springs.filter(s=>s.enabled).map(s=>{let a=s.body.vertOffset;return{verts:[a+s.localVerts[0],a+s.localVerts[1],a+s.localVerts[2],a+s.localVerts[3]],weights:[...s.weights],tx:s.target[0],ty:s.target[1],tz:s.target[2],k:s.stiffness,maxForce:s.maxForce,damping:s.damping}}),this.cpuState.stitches=this.stitches.filter(s=>s.enabled).map(s=>({i:s.bodyA.vertOffset+s.localA,j:s.bodyB.vertOffset+s.localB0,k:s.bodyB.vertOffset+s.localB1,r:s.ratio,stiffness:s.stiffness})));this.constraintsDirty=!1}if(t&&this.filtersDirty){let n=this.collectActiveStitchFilters(),r=this.packedVertCount,s=this.packedSurfEdges.length/2,a=this.contact.filterRings<=1&&this.contact.restExclusionRadius<=0&&n.length===0?{vtExcluded:{rowPtr:new Uint32Array(r+1),colIndices:new Uint32Array},eeExcluded:{rowPtr:new Uint32Array(s+1),colIndices:new Uint32Array}}:lr(this.packedSurfFaces3,this.packedSurfEdges,r,this.contact.filterRings,this.packedRestPos,this.contact.restExclusionRadius,this.contact.edgeEps,n);this.gpu?this.gpu.updateContactFilters(a.vtExcluded,a.eeExcluded):this.cpuState&&(this.cpuState.vtExcluded=a.vtExcluded,this.cpuState.eeExcluded=a.eeExcluded,this.cpuState.contactSnapshot=null),this.filtersDirty=!1}}hasMovedColliders(){for(let e=0;e<this.analyticColliders.length;e++){let t=this.analyticColliders[e];if(t.prevP0[0]!==t.p0[0]||t.prevP0[1]!==t.p0[1]||t.prevP0[2]!==t.p0[2]||t.prevP1[0]!==t.p1[0]||t.prevP1[1]!==t.p1[1]||t.prevP1[2]!==t.p1[2]||t.prevQuat[0]!==t.quat[0]||t.prevQuat[1]!==t.quat[1]||t.prevQuat[2]!==t.quat[2]||t.prevQuat[3]!==t.quat[3])return!0}for(let e of this.triMeshColliders.values())if(e.prevPos[0]!==e.pos[0]||e.prevPos[1]!==e.pos[1]||e.prevPos[2]!==e.pos[2]||e.prevQuat[0]!==e.quat[0]||e.prevQuat[1]!==e.quat[1]||e.prevQuat[2]!==e.quat[2]||e.prevQuat[3]!==e.quat[3])return!0;return!1}advanceColliderPrevPoses(){let e=!1;for(let t of this.analyticColliders)(t.prevP0[0]!==t.p0[0]||t.prevP0[1]!==t.p0[1]||t.prevP0[2]!==t.p0[2]||t.prevP1[0]!==t.p1[0]||t.prevP1[1]!==t.p1[1]||t.prevP1[2]!==t.p1[2]||t.prevQuat[0]!==t.quat[0]||t.prevQuat[1]!==t.quat[1]||t.prevQuat[2]!==t.quat[2]||t.prevQuat[3]!==t.quat[3])&&(t.prevP0[0]=t.p0[0],t.prevP0[1]=t.p0[1],t.prevP0[2]=t.p0[2],t.prevP1[0]=t.p1[0],t.prevP1[1]=t.p1[1],t.prevP1[2]=t.p1[2],t.prevQuat[0]=t.quat[0],t.prevQuat[1]=t.quat[1],t.prevQuat[2]=t.quat[2],t.prevQuat[3]=t.quat[3],e=!0);for(let t of this.triMeshColliders.values())t.prevPos[0]=t.pos[0],t.prevPos[1]=t.pos[1],t.prevPos[2]=t.pos[2],t.prevQuat[0]=t.quat[0],t.prevQuat[1]=t.quat[1],t.prevQuat[2]=t.quat[2],t.prevQuat[3]=t.quat[3];e&&(this.collidersDirty=!0)}ensureRigidTopologyBuilt(){if(!this.rigidTopologyDirty)return;this.rigidTopologyDirty=!1;let e=this.rigidBodies.length;if(e===0){this.cpuRigidScene=null,this.gpu?.getRigidPipeline()&&this.gpu.uploadRigidTopology({numBodies:0,numObjects:0,numGroups:0,numJoints:0,numShapes:0,numAttachments:0,bodyPose:new Float32Array,bodyPoseRest:new Float32Array,bodyVel:new Float32Array,bodyExtWrench:new Float32Array,bodyMassProps:new Float32Array,objFreeCount:new Float32Array,groupInvSize:new Float32Array,jointEdges:new Uint32Array,excludedBodyEdges:new Uint32Array,jointMeta:new Float32Array,jointControl:new Float32Array,rigidShapes:new Float32Array,attachments:new Float32Array,historyAtStepStart:this.rigidCfg.historyAtStepStart,rigidContactEnabled:this.rigidCfg.rigidContact,contactDetectionMargin:this.rigidCfg.contactDetectionMargin,contactCapacity:this.rigidCfg.contactCapacity});return}let t=this.assertRigidEnabled();for(let k=0;k<e;k++)this.rigidBodies[k].index=k;for(let k=0;k<this.joints.length;k++)this.joints[k].index=k;let n=new Int32Array(e);for(let k=0;k<e;k++)n[k]=k;let r=k=>{for(;n[k]!==k;)n[k]=n[n[k]],k=n[k];return k},s=(k,E)=>{let N=r(k),K=r(E);N!==K&&(n[K]=N)},a=[],i=[];for(let k of this.joints)k.enabled&&k.parent!==null&&(s(k.parent.index,k.child.index),a.push(k.parent.index,k.child.index),k.collideConnected||i.push(k.parent.index,k.child.index));let o=new Map,u=new Int32Array(e),l=0;for(let k=0;k<e;k++){let E=this.rigidBodies[k],N=E.userArticulation===void 0?`c:${r(k)}`:`u:${E.userArticulation}`,K=o.get(N);K===void 0&&(K=l++,o.set(N,K)),u[k]=K}let d=new Int32Array(e),c=1;this.rigidCfg.scaleBy==="articulation"&&(d.set(u),c=l);let p=new Float32Array(l),f=new Float32Array(c);for(let k=0;k<e;k++)this.rigidBodies[k].kinematic||(p[u[k]]+=1),f[d[k]]+=1;let g=new Float32Array(c);for(let k=0;k<c;k++)g[k]=1/Math.max(f[k],1);let v=Uint32Array.from(a),y=Uint32Array.from(i);if(this.gpu){let k=new Float32Array(e*8),E=new Float32Array(e*8),N=new Float32Array(e*8),K=new Float32Array(e*8),j=new Float32Array(e*28),O=0;for(let J=0;J<e;J++){let G=this.rigidBodies[J];O+=G.shapes.length,k.set(G.pos,J*8),k.set(G.rot,J*8+4),E.set(G.restPos,J*8),E.set(G.restRot,J*8+4),N.set(G.linVel,J*8),N[J*8+3]=G.adaptiveScale,N.set(G.angVel,J*8+4),N[J*8+7]=G.angularDamping,K.set(G.extForce,J*8),K.set(G.extTorque,J*8+4);let $=J*28,oe=(+!!G.kinematic|(u[J]&32767)<<1|(d[J]&32767)<<16)>>>0;j[$+0]=G.com[0],j[$+1]=G.com[1],j[$+2]=G.com[2],j[$+3]=G.mass,j[$+4]=G.inertia[0],j[$+5]=G.inertia[1],j[$+6]=G.inertia[2],j[$+7]=G.invMass,j[$+8]=G.inertia[3],j[$+9]=G.inertia[4],j[$+10]=G.inertia[5],j[$+11]=wn(oe),j[$+12]=G.inertia[6],j[$+13]=G.inertia[7],j[$+14]=G.inertia[8],j[$+15]=wn((G.collisionGroup&65535|(G.collisionMask&65535)<<16)>>>0),j[$+16]=G.invInertia[0],j[$+17]=G.invInertia[1],j[$+18]=G.invInertia[2],j[$+20]=G.invInertia[3],j[$+21]=G.invInertia[4],j[$+22]=G.invInertia[5],j[$+24]=G.invInertia[6],j[$+25]=G.invInertia[7],j[$+26]=G.invInertia[8]}let Q=this.joints.length,q=new Float32Array(Q*32),U=new Float32Array(Q*4),X=new Int32Array(q.buffer),ee=new Uint32Array(q.buffer);for(let J=0;J<Q;J++){let G=this.joints[J],$=J*32;ee[$+0]=G.typeCode,ee[$+1]=+!!G.enabled,X[$+2]=G.parent?G.parent.index:-1,X[$+3]=G.child.index,q[$+4]=G.parentAnchor[0],q[$+5]=G.parentAnchor[1],q[$+6]=G.parentAnchor[2],q[$+7]=G.restAngle,q[$+8]=G.parentRot[0],q[$+9]=G.parentRot[1],q[$+10]=G.parentRot[2],q[$+11]=G.parentRot[3],q[$+12]=G.childAnchor[0],q[$+13]=G.childAnchor[1],q[$+14]=G.childAnchor[2],q[$+15]=G.linearKe,q[$+16]=G.childRot[0],q[$+17]=G.childRot[1],q[$+18]=G.childRot[2],q[$+19]=G.childRot[3],q[$+20]=G.axis[0],q[$+21]=G.axis[1],q[$+22]=G.axis[2],q[$+23]=G.angularKe,q[$+24]=G.linearKd,q[$+25]=G.angularKd,q[$+26]=G.limitLower,q[$+27]=G.limitUpper,q[$+28]=G.limitKe,q[$+29]=G.limitKd,q[$+30]=G.driveKe,q[$+31]=G.driveKd,U[J*4+0]=G.targetQ,U[J*4+1]=G.targetQd,U[J*4+2]=G.restAngle}let H=new Float32Array(O*16),re=new Uint32Array(H.buffer),ae=0;for(let J=0;J<e;J++){let G=this.rigidBodies[J];for(let $ of G.shapes){let oe=ae*16;re[oe+0]=J,re[oe+1]=$.type==="sphere"?0:$.type==="box"?1:2,H[oe+2]=$.friction,H[oe+3]=$.margin,H[oe+4]=$.localPos[0],H[oe+5]=$.localPos[1],H[oe+6]=$.localPos[2],H[oe+7]=$.ke,H[oe+8]=$.localRot[0],H[oe+9]=$.localRot[1],H[oe+10]=$.localRot[2],H[oe+11]=$.localRot[3],H[oe+12]=$.extents[0],H[oe+13]=$.extents[1],H[oe+14]=$.extents[2],H[oe+15]=$.kd,ae++}}let ne=this.attachments.length,ue=new Float32Array(ne*8),Z=new Uint32Array(ue.buffer);for(let J=0;J<ne;J++){let G=this.attachments[J],$=J*8;Z[$+0]=G.body.index,Z[$+1]=G.deformable.vertOffset+G.localVertex,Z[$+2]=+!!G.enabled,ue[$+3]=G.stiffness,ue[$+4]=G.localPoint[0],ue[$+5]=G.localPoint[1],ue[$+6]=G.localPoint[2],ue[$+7]=G.damping}let Y={numBodies:e,numObjects:l,numGroups:c,numJoints:Q,numShapes:O,numAttachments:ne,bodyPose:k,bodyPoseRest:E,bodyVel:N,bodyExtWrench:K,bodyMassProps:j,objFreeCount:p,groupInvSize:g,jointEdges:v,excludedBodyEdges:y,jointMeta:q,jointControl:U,rigidShapes:H,attachments:ue,historyAtStepStart:this.rigidCfg.historyAtStepStart,rigidContactEnabled:this.rigidCfg.rigidContact,contactDetectionMargin:this.rigidCfg.contactDetectionMargin,contactCapacity:this.rigidCfg.contactCapacity};this.gpu.uploadRigidTopology(Y,this._stepCount,this._simTime),this.rigidExtWrenchDirty=!1,this.collidersDirty=!0;return}let m=new Float32Array(e*3),b=new Float32Array(e*4),x=new Float32Array(e*3),w=new Float32Array(e*4),_=new Float32Array(e*3),B=new Float32Array(e*3),h=new Float32Array(e*3),S=new Float32Array(e*3),C=new Float32Array(e*3),z=new Float32Array(e),I=new Float32Array(e),D=new Float32Array(e*9),A=new Float32Array(e*9),R=new Float32Array(e),P=new Uint8Array(e),F=new Uint16Array(e),T=new Uint16Array(e),L=new Float32Array(e),V=[];for(let k=0;k<e;k++){let E=this.rigidBodies[k];m.set(E.pos,k*3),b.set(E.rot,k*4),x.set(E.restPos,k*3),w.set(E.restRot,k*4),_.set(E.linVel,k*3),B.set(E.angVel,k*3),h.set(E.extForce,k*3),S.set(E.extTorque,k*3),C.set(E.com,k*3),z[k]=E.mass,I[k]=E.invMass,D.set(E.inertia,k*9),A.set(E.invInertia,k*9),R[k]=E.angularDamping,P[k]=+!!E.kinematic,F[k]=E.collisionGroup,T[k]=E.collisionMask,L[k]=E.adaptiveScale;for(let N of E.shapes)V.push({bodyIndex:k,type:N.type==="sphere"?0:N.type==="box"?1:2,localPos:[...N.localPos],localRot:[...N.localRot],extents:[...N.extents],friction:N.friction,ke:N.ke,kd:N.kd,margin:N.margin})}let W=this.joints.map(k=>({type:k.typeCode,enabled:k.enabled,parent:k.parent?k.parent.index:-1,child:k.child.index,parentAnchor:[...k.parentAnchor],parentRot:[...k.parentRot],childAnchor:[...k.childAnchor],childRot:[...k.childRot],axis:[...k.axis],linearKe:k.linearKe,angularKe:k.angularKe,linearKd:k.linearKd,angularKd:k.angularKd,limitLower:k.limitLower,limitUpper:k.limitUpper,limitKe:k.limitKe,limitKd:k.limitKd,targetQ:k.targetQ,targetQd:k.targetQd,driveKe:k.driveKe,driveKd:k.driveKd,restAngle:k.restAngle,anglePrev:k.restAngle})),M=this.attachments.map(k=>({enabled:k.enabled,bodyIndex:k.body.index,vertexIndex:k.deformable.vertOffset+k.localVertex,localPoint:[...k.localPoint],stiffness:k.stiffness,damping:k.damping}));this.cpuRigidScene={numBodies:e,numObjects:l,numGroups:c,bodyPos:m,bodyRot:b,bodyPosPrev:new Float32Array(m),bodyRotPrev:new Float32Array(b),bodyPosRest:x,bodyRotRest:w,bodyLinVel:_,bodyAngVel:B,bodyExtForce:h,bodyExtTorque:S,bodyCom:C,bodyMass:z,bodyInvMass:I,bodyInertia:D,bodyInvInertia:A,bodyAngDamping:R,bodyKinematic:P,bodyCollisionGroup:F,bodyCollisionMask:T,bodyObject:u,bodyGroup:d,adaptiveScale:L,graph:Lt(v,e),excludedBodyPairs:Lt(y,e),rigidContactEnabled:this.rigidCfg.rigidContact,contactDetectionMargin:this.rigidCfg.contactDetectionMargin,activeContacts:[],joints:W,shapes:V,attachments:M,history:la(e,c,t),historyAtStepStart:this.rigidCfg.historyAtStepStart,scaleCarryRatio:t.scaleCarryRatio,bodyInertiaPos:new Float32Array(e*3),bodyInertiaRot:new Float32Array(e*4),bodyForces:new Float32Array(e*3),bodyTorques:new Float32Array(e*3),gradBodyFrame:new Float32Array(e*6)},this.rigidExtWrenchDirty=!1}syncRigidDynamicState(e){if(!this.rigidExtWrenchDirty||this.rigidBodies.length===0)return;this.rigidExtWrenchDirty=!1;let t=this.rigidBodies.length;if(this.gpu&&e){this.rigidExtWrenchScratch.length<t*8&&(this.rigidExtWrenchScratch=new Float32Array(t*8));for(let n=0;n<t;n++){let r=this.rigidBodies[n];this.rigidExtWrenchScratch.set(r.extForce,n*8),this.rigidExtWrenchScratch.set(r.extTorque,n*8+4)}this.gpu.encodeUploadRigidExtWrenches(e,this.rigidExtWrenchScratch.subarray(0,t*8))}else if(this.cpuRigidScene)for(let n=0;n<t;n++){let r=this.rigidBodies[n];this.cpuRigidScene.bodyExtForce.set(r.extForce,n*3),this.cpuRigidScene.bodyExtTorque.set(r.extTorque,n*3)}}buildGpuStepUniforms(){let e=this.initialization==="inertial"?0:this.initialization==="adaptive"?1:2,t=this.contact.selfContact&&(this.bodies.length>1||this.bodies.length===1&&this.bodies[0].selfContact),n=this.contact.bodyContactRadius;for(let a=0;a<this.bodies.length;a++){let i=this.bodies[a].clothMat?.contactRadius??this.bodies[a].tetMat?.contactRadius??0;i>n&&(n=i)}let r=0,s=0;for(let a=0;a<this.analyticColliders.length;a++){let i=this.analyticColliders[a];i.enabled&&(i.type==="plane"?r++:s++)}return{dt:this.fixedDt,gravity:this.gravity,initMode:e,iterations:this.solverIterations,dat:this.contact.dat,datGamma:this.contact.datGamma,tetInversionGuard:this.contact.tetInversionGuard,tetMinJacobian:this.contact.tetMinJacobian,selfContact:t,refreshMode:this.contact.refreshMode,queryRadius:this.contact.queryRadius,clothContactRadius:this.contact.clothContactRadius,clothContactStiffness:this.contact.clothContactStiffness,bodyContactRadius:this.contact.bodyContactRadius,maxBodyContactRadius:n,bodyContactStiffness:this.contact.bodyContactStiffness,frictionEps:this.contact.frictionEps,edgeEps:this.contact.edgeEps,numAnalyticColliders:this.analyticColliders.length,numPlaneColliders:r,numNonPlaneColliders:s,numSprings:this.springs.length,numStitches:this.stitches.length,rigidIterations:this.rigidCfg.iterations}}encodeStep(e,t=1,n){if(this.assertNotDisposed(),!this.gpu)throw new ie("encodeStep() requires WebGPU backend.");if(t<=0||this.bodies.length===0&&this.rigidBodies.length===0)return;if(this.allGroupsSleeping()){this._stepCount+=t,this._simTime+=t*this.fixedDt,this._lastSubstepCount=0,this._lastEncodeMs=0;return}let r=performance.now();this.ensureTopologyBuilt(),this.ensureRigidTopologyBuilt(),this.syncDynamicStateToBackend(e),this.syncRigidDynamicState(e);let s=this.buildGpuStepUniforms(),a=this._stepCount+t,i=this._simTime+t*this.fixedDt,o=n?.exportRender??!0;t>1&&this.hasMovedColliders()?(this.gpu.encodeSubsteps(e,1,s,this._stepCount+1,this._simTime+this.fixedDt,!1),this.advanceColliderPrevPoses(),this.syncDynamicStateToBackend(e),this.gpu.encodeSubsteps(e,t-1,s,a,i,o)):(this.gpu.encodeSubsteps(e,t,s,a,i,o),this.advanceColliderPrevPoses()),this._stepCount=a,this._simTime=i,this._overflowStepToken++,this.rigidBodies.length>0&&this._rigidOverflowStepToken++,this._lastSubstepCount=t,this._lastEncodeMs=performance.now()-r}step(e=1){if(this.assertNotDisposed(),e<=0||this.bodies.length===0&&this.rigidBodies.length===0)return;if(this.allGroupsSleeping()){this._stepCount+=e,this._simTime+=e*this.fixedDt,this._lastSubstepCount=0,this._lastEncodeMs=0;return}if(this.gpu&&this.device){let n=e;for(;n>0;){let r=Math.min(n,16),s=n===r,a=this.device.createCommandEncoder({label:"nedo-world-step"});this.encodeStep(a,r);let i=s&&this.contact.selfContact&&this.gpu.hasTopology?this.gpu.encodeOverflowCopyIfIdle(a):null,o=s&&this.rigidCfg.rigidContact&&this.rigidBodies.length>0?this.gpu.getRigidPipeline():null,u=o?o.encodeOverflowCopyIfIdle(a):null;if(this.device.queue.submit([a.finish()]),this.gpu.schedulePostSubmitTasks(),i){let l=this._overflowStepToken;this.gpu.finishOverflowPollAsync(i,(d,c,p,f)=>{this.consumeOverflowIncident(l,d,c,p,f)})}if(o&&u){let l=this._rigidOverflowStepToken;o.finishOverflowPollAsync(u,(d,c,p,f)=>{this.consumeRigidOverflowIncident(l,d,c,p,f)})}n-=r}if(this.sleepingCfg.enabled&&this.gpu.hasTopology&&(this.sleepStepsSincePoll+=e,this.sleepStepsSincePoll>=10)){let r=this.sleepStepsSincePoll*this.fixedDt;this.sleepStepsSincePoll=0,this.gpu.pollBodyMaxSpeedsAsync(s=>{this.updateSleepFromBodySpeeds(s,r)})}return}let t=performance.now();if(this.ensureTopologyBuilt(),this.ensureRigidTopologyBuilt(),this.syncDynamicStateToBackend(),this.syncRigidDynamicState(),this.cpuState||this.cpuRigidScene){let n=this.contact.selfContact&&(this.bodies.length>1||this.bodies.length===1&&this.bodies[0].selfContact),r=this.analyticColliders.map(a=>({type:a.type,enabled:a.enabled,friction:a.friction,p0:[...a.p0],p1:[...a.p1],prevP0:[...a.prevP0],prevP1:[...a.prevP1],quat:[...a.quat],prevQuat:[...a.prevQuat],radius:a.radius})),s=this.cpuRigidScene&&this.rigidWeights?{scene:this.cpuRigidScene,weights:this.rigidWeights,iterations:this.rigidCfg.iterations,planes:r}:null;for(let a=0;a<e;a++){let i=sa(this.cpuState,this.weights,{dt:this.fixedDt,gravity:this.gravity,iterations:this.solverIterations,initialization:this.initialization,bodyContactRadius:this.contact.bodyContactRadius,bodyContactStiffness:this.contact.bodyContactStiffness,frictionEps:this.contact.frictionEps,tetInversionGuard:this.contact.tetInversionGuard,tetMinJacobian:this.contact.tetMinJacobian,dat:this.contact.dat,datGamma:this.contact.datGamma,selfContact:n,refreshMode:this.contact.refreshMode,queryRadius:this.contact.queryRadius,clothContactRadius:this.contact.clothContactRadius,clothContactStiffness:this.contact.clothContactStiffness,edgeEps:this.contact.edgeEps},s);if(this.cpuState){this.lastCpuGradRms=Array.from(i.gradRms),this.lastCpuLogScale=[];for(let o=0;o<this.packedNumGroups;o++)this.lastCpuLogScale.push([i.logScale[o*3],i.logScale[o*3+1],i.logScale[o*3+2]])}this.advanceColliderPrevPoses();for(let o=0;o<r.length;o++){let u=this.analyticColliders[o],l=r[o];l.prevP0[0]=u.prevP0[0],l.prevP0[1]=u.prevP0[1],l.prevP0[2]=u.prevP0[2],l.prevP1[0]=u.prevP1[0],l.prevP1[1]=u.prevP1[1],l.prevP1[2]=u.prevP1[2],l.prevQuat[0]=u.prevQuat[0],l.prevQuat[1]=u.prevQuat[1],l.prevQuat[2]=u.prevQuat[2],l.prevQuat[3]=u.prevQuat[3]}this.collidersDirty&&this.syncDynamicStateToBackend()}if(this.cpuState){let a=this.sleepingCfg.enabled?new Float32Array(this.bodies.length):null;for(let i=0;i<this.bodies.length;i++){let o=this.bodies[i];if(o.positions.set(this.cpuState.positions.subarray(o.vertOffset*3,(o.vertOffset+o.vertexCount)*3)),o.velocities.set(this.cpuState.velocities.subarray(o.vertOffset*3,(o.vertOffset+o.vertexCount)*3)),a){let u=0;for(let l=0;l<o.vertexCount;l++){let d=Math.hypot(o.velocities[l*3],o.velocities[l*3+1],o.velocities[l*3+2]);d>u&&(u=d)}a[i]=u}}a&&this.updateSleepFromBodySpeeds(a,e*this.fixedDt)}if(this.cpuRigidScene){let a=this.cpuRigidScene;for(let i=0;i<this.rigidBodies.length;i++){let o=this.rigidBodies[i];o.pos[0]=a.bodyPos[i*3],o.pos[1]=a.bodyPos[i*3+1],o.pos[2]=a.bodyPos[i*3+2],o.rot[0]=a.bodyRot[i*4],o.rot[1]=a.bodyRot[i*4+1],o.rot[2]=a.bodyRot[i*4+2],o.rot[3]=a.bodyRot[i*4+3],o.linVel[0]=a.bodyLinVel[i*3],o.linVel[1]=a.bodyLinVel[i*3+1],o.linVel[2]=a.bodyLinVel[i*3+2],o.angVel[0]=a.bodyAngVel[i*3],o.angVel[1]=a.bodyAngVel[i*3+1],o.angVel[2]=a.bodyAngVel[i*3+2],o.adaptiveScale=a.adaptiveScale[i]}}}this._stepCount+=e,this._simTime+=e*this.fixedDt,this._lastSubstepCount=e,this._lastEncodeMs=performance.now()-t}advance(e){if(this.assertNotDisposed(),!(e>0)||!Number.isFinite(e))return 0;let t=Math.min(e,.1);this._accumulator+=t;let n=Math.floor(this._accumulator/this.fixedDt);return n>this.maxSubsteps?(n=this.maxSubsteps,this.overloadPolicy==="drop"?this._accumulator=0:this._accumulator-=n*this.fixedDt):this._accumulator-=n*this.fixedDt,n>0?this.step(n):this._lastSubstepCount=0,n}async warmPipelines(e){this.assertNotDisposed(),this.gpu&&await this.gpu.warmPipelines(e)}getStats(){let e=0,t=0,n=0;for(let i of this.bodies)e+=i.vertexCount,t+=i.clothTopo?i.clothTopo.numFaces:i.tetTopo?.numSurfaceFaces??0,n+=i.tetTopo?.numTets??0;let r=this.gpu&&this.rigidBodies.length>0?this.gpu.getRigidPipeline():null,s=r&&!this.rigidTopologyDirty?r.latestReadbackStepCount:this._stepCount,a=r&&!this.rigidTopologyDirty?r.latestReadbackSimTime:this._simTime;return{backend:this.backend,precision:this.precision,simTime:this._simTime,stepCount:this._stepCount,rigidReadbackStepCount:s,rigidReadbackSimTime:a,bodyCount:this.bodies.length,rigidBodyCount:this.rigidBodies.length,jointCount:this.joints.length,colliderCount:this.analyticColliders.length+this.triMeshColliders.size,vertexCount:e,triangleCount:t,tetCount:n,solverIterations:this.solverIterations,lastSubstepCount:this._lastSubstepCount,lastEncodeMs:this._lastEncodeMs,contactOverflowCount:this._contactOverflowCount,isDisposed:this._isDisposed}}consumeOverflowIncident(e,t,n,r,s){if(this._isDisposed||!this.gpu||e<=this._consumedOverflowToken)return!1;this._consumedOverflowToken=e,this.gpu.clearOverflowCounters();let a=this.gpu.getMaxPairCapacity(),i=(d,c)=>{if(c<=0)return d;let p=d+c,f=Math.max(d*2,p),g=1;for(;g<f&&g<a;)g*=2;return Math.min(a,Math.max(d,g))},o=i(Math.max(r,this.contact.vtPairCapacity),t),u=i(Math.max(s,this.contact.eePairCapacity),n),l=this.gpu.growPairBuffers(o,u);return this.contact.vtPairCapacity=l.vtCapacity,this.contact.eePairCapacity=l.eeCapacity,this._contactOverflowCount+=t+n,this.emit("contactOverflow",{vtOverflow:t,eeOverflow:n,newVtCapacity:l.vtCapacity,newEeCapacity:l.eeCapacity}),!0}consumeRigidOverflowIncident(e,t,n,r,s){if(this._isDisposed||!this.gpu||e<=this._consumedRigidOverflowToken)return!1;let a=this.gpu.getRigidPipeline();if(!a)return!1;this._consumedRigidOverflowToken=e,a.clearOverflowCounters();let i=a.getMaxRigidContactCapacity(),o=(p,f,g)=>{if(f<=0)return p;let v=p+f,y=Math.max(p*2,v),m=1;for(;m<y&&m<g;)m*=2;return Math.min(g,Math.max(p,m))},u=o(r,t,i),l=o(Math.max(s,this.rigidCfg.contactCapacity),n,i),d=a.growContactBuffers(u,l);this.rigidCfg.contactCapacity=d.contactCapacity;let c=t+n;return this._contactOverflowCount+=c,this.emit("contactOverflow",{vtOverflow:0,eeOverflow:0,newVtCapacity:this.contact.vtPairCapacity,newEeCapacity:this.contact.eePairCapacity,rigidOverflow:c,newRigidCapacity:d.contactCapacity}),!0}async readTelemetry(){if(this.assertNotDisposed(),this.bodies.length===0)return[];if(this.ensureTopologyBuilt(),this.gpu&&this.device){if(this.collidersDirty){let n=this.device.createCommandEncoder({label:"nedo-telemetry-sync"});this.syncDynamicStateToBackend(n),this.device.queue.submit([n.finish()])}return this.gpu.readBodyTelemetry(this.analyticColliders.length,this.contact.bodyContactRadius,this.contact.bodyContactStiffness)}this.syncDynamicStateToBackend();let e=[],t=this.cpuState;for(let n=0;n<this.bodies.length;n++){let r=this.bodies[n],s=0,a=0,i=0,o=0,u=0,l=0,d=0,c=0,p=0,f=1/0,g=1/0,v=1/0,y=-1/0,m=-1/0,b=-1/0,x=0,w=0,_=0,B=r.clothMat?.contactRadius??r.tetMat?.contactRadius??0,h=B>0?B:this.contact.bodyContactRadius;for(let C=0;C<r.vertexCount;C++){let z=r.vertOffset+C,I=t?t.positions[z*3]:r.positions[C*3],D=t?t.positions[z*3+1]:r.positions[C*3+1],A=t?t.positions[z*3+2]:r.positions[C*3+2],R=t?t.velocities[z*3]:r.velocities[C*3],P=t?t.velocities[z*3+1]:r.velocities[C*3+1],F=t?t.velocities[z*3+2]:r.velocities[C*3+2],T=r.masses[C],L=R*R+P*P+F*F,V=Math.sqrt(L);if(s+=T*I,a+=T*D,i+=T*A,o+=T,u+=T*R,l+=T*P,d+=T*F,c+=.5*T*L,V>p&&(p=V),I<f&&(f=I),D<g&&(g=D),A<v&&(v=A),I>y&&(y=I),D>m&&(m=D),A>b&&(b=A),t&&this.contact.bodyContactStiffness>0){let W=!1;for(let M=0;M<t.colliders.length;M++){let k=t.colliders[M];if(!k.enabled)continue;let E=nn(k,I,D,A),{load:N}=tn(E.gap,h,this.contact.bodyContactStiffness);N>0&&(W=!0,_+=N)}W&&(x++,w+=T)}}let S=o>1e-12?1/o:0;e.push({bodyId:r.id,centerOfMass:[s*S,a*S,i*S],meanVelocity:[u*S,l*S,d*S],totalMass:o,kineticEnergy:c,maxSpeed:p,aabbMin:r.vertexCount>0?[f,g,v]:[0,0,0],aabbMax:r.vertexCount>0?[y,m,b]:[0,0,0],contactVertexCount:x,groundedMassFraction:w*S,totalContactLoad:_})}return e}async readDiagnostics(){this.assertNotDisposed();let e=this.getStats();if(this.gpu){this.ensureTopologyBuilt(),this.ensureRigidTopologyBuilt();let s=this._overflowStepToken,a=this._rigidOverflowStepToken,i=await this.gpu.readDiagnostics(),o=i.maxSpeed,u=i.nanDetected,l=0,d=0,c=this.rigidCfg.contactCapacity;if(this.rigidBodies.length>0){let m=this.gpu.getRigidPipeline();if(m){let[b,x]=await Promise.all([m.readBodyStatesNow(this._stepCount,this._simTime),m.readContactDiagnostics()]);l=x.activeContacts,c=x.contactCapacity,(x.pairOverflow>0||x.contactOverflow>0)&&(this.consumeRigidOverflowIncident(a,x.pairOverflow,x.contactOverflow,x.pairCapacity,x.contactCapacity)?(d=x.pairOverflow+x.contactOverflow,c=this.rigidCfg.contactCapacity):(d=0,c=this.rigidCfg.contactCapacity));let w=this.rigidBodies.length;for(let _=0;_<w;_++){let B=_*16,h=b[B],S=b[B+1],C=b[B+2],z=b[B+4],I=b[B+5],D=b[B+6],A=b[B+7],R=b[B+8],P=b[B+9],F=b[B+10],T=b[B+12],L=b[B+13],V=b[B+14];if(!Number.isFinite(h+S+C+z+I+D+A+R+P+F+T+L+V))u=!0;else{let W=Math.hypot(R,P,F);W>o&&(o=W)}}}}let p=this.getStats(),f=i.vtOverflow,g=i.eeOverflow,v=i.vtCapacity,y=i.eeCapacity;return(i.vtOverflow>0||i.eeOverflow>0)&&(this.consumeOverflowIncident(s,i.vtOverflow,i.eeOverflow,i.vtCapacity,i.eeCapacity)?(v=this.contact.vtPairCapacity,y=this.contact.eePairCapacity):(f=0,g=0,v=this.contact.vtPairCapacity,y=this.contact.eePairCapacity)),u&&this.emit("nanDetected",{stepCount:this._stepCount,simTime:this._simTime}),{...p,...i,activeRigidContacts:l,rigidContactOverflow:d,rigidContactCapacity:c,maxSpeed:o,nanDetected:u,vtOverflow:f,eeOverflow:g,vtCapacity:v,eeCapacity:y,contactOverflowCount:this._contactOverflowCount}}let t=0,n=!1,r=0;if(this.cpuState){for(let i=0;i<this.cpuState.numVertices;i++){let o=this.cpuState.velocities[i*3],u=this.cpuState.velocities[i*3+1],l=this.cpuState.velocities[i*3+2],d=Math.hypot(o,u,l);d>t&&(t=d),Number.isFinite(this.cpuState.positions[i*3])||(n=!0)}let s=this.cpuState.tets.length/4,a=this.cpuState.positions;for(let i=0;i<s;i++){let o=this.cpuState.tets[i*4],u=this.cpuState.tets[i*4+1],l=this.cpuState.tets[i*4+2],d=this.cpuState.tets[i*4+3],c=a[u*3]-a[o*3],p=a[u*3+1]-a[o*3+1],f=a[u*3+2]-a[o*3+2],g=a[l*3]-a[o*3],v=a[l*3+1]-a[o*3+1],y=a[l*3+2]-a[o*3+2],m=a[d*3]-a[o*3],b=a[d*3+1]-a[o*3+1],x=a[d*3+2]-a[o*3+2];c*(v*x-y*b)+p*(y*m-g*x)+f*(g*b-v*m)<=0&&r++}}if(this.cpuRigidScene){let s=this.cpuRigidScene;for(let a=0;a<s.numBodies;a++){let i=a*3,o=a*4,u=s.bodyPos[i],l=s.bodyPos[i+1],d=s.bodyPos[i+2],c=s.bodyRot[o],p=s.bodyRot[o+1],f=s.bodyRot[o+2],g=s.bodyRot[o+3],v=s.bodyLinVel[i],y=s.bodyLinVel[i+1],m=s.bodyLinVel[i+2],b=s.bodyAngVel[i],x=s.bodyAngVel[i+1],w=s.bodyAngVel[i+2];if(!Number.isFinite(u+l+d+c+p+f+g+v+y+m+b+x+w))n=!0;else{let _=Math.hypot(v,y,m);_>t&&(t=_)}}}return n&&this.emit("nanDetected",{stepCount:this._stepCount,simTime:this._simTime}),{...e,activeVtPairs:0,activeEePairs:0,vtOverflow:0,eeOverflow:0,vtCapacity:0,eeCapacity:0,activeRigidContacts:this.cpuRigidScene?this.cpuRigidScene.activeContacts.length:0,rigidContactOverflow:0,rigidContactCapacity:this.cpuRigidScene?this.cpuRigidScene.activeContacts.length:0,invertedTetCount:r,maxSpeed:t,groupGradRms:this.lastCpuGradRms,groupLogScale:this.lastCpuLogScale,nanDetected:n}}dispose(){if(!this._isDisposed){this._isDisposed=!0;for(let e of this.bodies)e.disposed=!0;for(let e of this.rigidBodies)e.disposed=!0;for(let e of this.joints)e.disposed=!0;for(let e of this.attachments)e.disposed=!0;this.bodies=[],this.rigidBodies=[],this.joints=[],this.attachments=[],this.analyticColliders=[],this.triMeshColliders.clear(),this.springs=[],this.stitches=[],this.clearPendingPatches(),this.cpuState=null,this.cpuRigidScene=null,this.gpu?.dispose(),this.ownsDevice&&this.device&&this.device.destroy()}}};async function Uo(e={}){let t=e.backend??"webgpu",n=e.precision??"fp32",r=null,s=!1,a="fp32";if(t==="webgpu")if(e.device){r=e.device,s=!1;let d=r.features.has("shader-f16");if(n==="f16"&&!d)throw new ie('precision: "f16" requested, but the provided GPUDevice does not have the "shader-f16" feature enabled.');a=n==="f16"||n==="auto"&&d?"f16":"fp32"}else{let d=await ma(n==="f16"||n==="auto");if(r=d.device,s=!0,n==="f16"&&!d.supportsF16)throw r.destroy(),new ie('precision: "f16" requested, but this WebGPU adapter does not support "shader-f16".');a=n==="f16"||n==="auto"&&d.supportsF16?"f16":"fp32"}let i=e.weights?await En(e.weights):await Fr(a==="f16"?"fp16":"fp32"),o=null;if(e.rigid){let d=typeof e.rigid=="object"?e.rigid:{};if(o=d.weights?await En(d.weights):await Dr(a==="f16"?"fp16":"fp32"),o.modelKind!=="rigid")throw new ie(`rigid.weights must be a NEDW v2 'rigid' checkpoint (got modelKind='${o.modelKind}').`)}let u=e.preloadPipelines==="all"?"all":e.preloadPipelines?e.preloadPipelines:e.rigid?["rigid"]:void 0,l=t==="webgpu"&&r?await Io.create(r,i,a,u):null;return l&&o&&l.initRigidPipeline(o),new Oo(r,s,t,a,i,e,l,o)}export{Fn as ClothPresets,Uo as createWorld};
