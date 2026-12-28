# the film's sound: the same synth, driven frame by frame by the film's own log. two loops are rendered, the second is kept, and its first .7 s is blended with what follows its end, so the join is seamless
import json,base64,subprocess,pathlib,sys
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; W=R/'work'; log=json.loads((W/'log.json').read_text())
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True); g=b.new_page(); g.on('pageerror',lambda e:print('ERR',e)); g.goto('about:blank')
    g.add_script_tag(content=(R/'src/util.js').read_text('utf8')+(R/'src/sound.js').read_text('utf8')+';window.Sound=Sound;')
    d=g.evaluate('''async log=>{const T=log.length/60,sr=48000,c=new OfflineAudioContext(2,sr*(T*2+1),sr),s=new Sound(c,c.destination);
      for(let r=0;r<3;r++)log.forEach((q,i)=>(r<2||i<60)&&s.at(r*T+i/60,{speed:q[0],open:q[1],wind:q[2],pad:q[3],padx:-.7+1.4*(i/60-13.4)/3.2,shake:q[4],hand:q[5]!==0,up:q[6]}));
      const a=await c.startRendering(),n=sr*T|0,X=sr*.7|0,o=new Int16Array(n*2);let pk=0;for(let k=0;k<2;k++){const x=a.getChannelData(k);for(let i=0;i<X;i++){const u=i/X*Math.PI/2;x[n+i]=x[n+i]*Math.sin(u)+x[2*n+i]*Math.cos(u)}for(let i=0;i<n;i++){pk=Math.max(pk,Math.abs(x[n+i]))}}
      const gain=.5/pk;for(let k=0;k<2;k++){const x=a.getChannelData(k);for(let i=0;i<n;i++)o[i*2+k]=Math.max(-1,Math.min(1,x[n+i]*gain))*32767}
      const u=new Uint8Array(o.buffer);let t='';for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode(...u.subarray(i,i+32768));return[btoa(t),pk]}''',log); b.close()
(W/'s.raw').write_bytes(base64.b64decode(d[0])); print('peak',d[1])
subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar','48000','-ac','2','-i',str(W/'s.raw'),str(W/'suono.wav')],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-i',str(W/'suono.wav'),'-lavfi','showspectrumpic=s=1200x420:legend=0:fscale=log:drange=90',str(W/'spettro.png')],check=True)

for a,b,n in[(0,1.5,'calma+pettirosso'),(2,6.5,'mano'),(7.2,9.6,'stagno aperto'),(10.3,12.5,'folata'),(13.8,16.6,'lepre'),(16.7,17.3,'canne')]:
    r=[subprocess.run(['ffmpeg','-hide_banner','-ss',str(a),'-to',str(b),'-i',str(W/'suono.wav'),'-af',f+'astats=measure_perchannel=none','-f','null','-'],capture_output=True,text=True).stderr for f in('','highpass=f=800,highpass=f=800,')]
    print(f'{n:18s} RMS totale e sopra 800 Hz (dB):',*[x.split('RMS level dB:')[1].split()[0] for x in r])
