# ear3.py page [out.wav] : the sound of a place, rendered offline while the real scene is stepped: uncover, look, wait, the world comes back
import sys,pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; a=sys.argv
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']); g=b.new_page(viewport={'width':400,'height':300}); g.on('pageerror',lambda e:print('ERR',str(e)[:400],(e.stack or '')[:300]))
    g.goto((R/a[1]).as_uri()+'?fast')
    while not g.evaluate('!!(window.__s&&__s.ready)'): g.wait_for_timeout(200)
    r=g.evaluate("""async()=>{const s=__s.show,st=s.step.bind(s);s.step=()=>{};const T=48,sr=32000,c=new OfflineAudioContext(2,T*sr,sr),snd=newSound(c,c.destination),mk=[],er=[];await snd.loaded;
      for(let i=0;i<T*60;i++){const t=i/60,w=t>5&&t<13,k=(t-5)*1.1,h=w?[-1.2+2.0*Math.sin(k*2.3),.75+1.0*Math.sin(k*.9)]:null;st(1/60,h,{live:1,at:h});const q=s.heard({hand:w,speed:w?3.4:0});if(q.hand===undefined)q.hand=w;if(q.speed===undefined)q.speed=w?3.4:0;snd.at(t+.012,q);mk.push([s.er>=0?1:0,s.openv])}
      const B=await c.startRendering(),L=B.getChannelData(0),out=[];for(let u=0;u<T;u+=2){let m=0,k=0,d=0;for(let i=u*sr+1;i<(u+2)*sr;i++){m+=L[i]*L[i];k=Math.max(k,Math.abs(L[i]));d+=(L[i]-L[i-1])**2}const z=mk[u*60+60];out.push(u+'-'+(u+2)+'s '+(z[0]?'TORNA ':'')+'aperto '+z[1].toFixed(2)+'  '+(10*Math.log10(m/(2*sr))).toFixed(1)+' dB  picco '+(20*Math.log10(k)).toFixed(1)+'  centro '+(Math.sqrt(d/m)*sr/6.283|0))}const r=B.getChannelData(1),I=new Int16Array(L.length*2);for(let i=0;i<L.length;i++){I[2*i]=Math.max(-1,Math.min(1,L[i]))*32767;I[2*i+1]=Math.max(-1,Math.min(1,r[i]))*32767}const u=new Uint8Array(I.buffer);let q='';for(let i=0;i<u.length;i+=32768)q+=String.fromCharCode(...u.subarray(i,i+32768));window.__w=btoa(q);return out}""")
    print(a[1]);
    if len(a)>2: import base64,wave; w=wave.open(a[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(32000); w.writeframes(base64.b64decode(g.evaluate('__w'))); w.close()
    print('\n'.join(r)); b.close()
