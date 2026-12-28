# click.py file… : is there a click where the sound loops? compares high-frequency peaks, millisecond by millisecond
import numpy as np,subprocess,sys
for f in sys.argv[1:]:
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
    z=np.concatenate([a[-4800:],a[:4800]])[:,0];hp=np.abs(np.diff(z,2));b=[float(hp[i:i+48].max()) for i in range(0,9552,48)]
    print(f,'s',round(len(a)/48000,4),'join',np.round(b[97:103],4),'elsewhere max',round(max(b[:96]+b[104:]),4))
