# frame-to-frame change over the film: spikes = pops, and the join must look like any other step
import subprocess,numpy as np,pathlib
W=pathlib.Path(__file__).resolve().parent.parent/'work'; s=540
r=subprocess.run(['ffmpeg','-v','error','-i',str(W/'film_raw.mkv'),'-vf',f'scale={s}:{s}:flags=area','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
a=np.frombuffer(r,np.uint8).reshape(-1,s,s,3); n=len(a); d=np.zeros(n); big=np.zeros(n)
for i in range(n):
    x=np.abs(a[i].astype(np.int16)-a[(i+1)%n]).max(-1); d[i]=x.mean(); big[i]=(x>60).mean()*100
m=np.array([np.median(d[np.arange(i-6,i+7)%n]) for i in range(n)]); sp=d/(m+.05)
print('frames',n,'mean change per second:',[round(float(d[k*60:k*60+60].mean()),2) for k in range(n//60)])
print('worst steps (frame, change, vs neighbours):',[(int(i),round(float(d[i]),2),round(float(sp[i]),2)) for i in np.argsort(-sp)[:8]])
print('join',round(float(d[-1]),3),'neighbours',d[-6:-1].round(3),d[:5].round(3)); print('strong flicker % max',big.max().round(2),'at',int(big.argmax()))
