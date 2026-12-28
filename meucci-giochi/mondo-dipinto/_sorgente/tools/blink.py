# blink.py quadro.html : on a phone, force what makes the canvas change size (browser bar, slow machine) and look for black frames
import sys,pathlib,json
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent
JS='''async()=>{const c=document.getElementById('c'),t=document.createElement('canvas');t.width=t.height=8;const g=t.getContext('2d',{willReadFrequently:true});const out={frames:0,black:0,sizes:[]};
await new Promise(ok=>{const ch=new MessageChannel();let on=true,n=0;ch.port1.onmessage=()=>{g.drawImage(c,0,0,8,8);const d=g.getImageData(0,0,8,8).data;let b=0;for(let i=0;i<256;i+=4)if(d[i]+d[i+1]+d[i+2]<30)b++;out.frames++;if(b>40)out.black++;const z=c.width+'x'+c.height;if(out.sizes.at(-1)!==z)out.sizes.push(z)};
const f=()=>{ch.port2.postMessage(0);if(++n<420)requestAnimationFrame(f);else setTimeout(ok,50)};requestAnimationFrame(f);
if(location.hash==='#slow'){const w=()=>{const e=performance.now()+30;while(performance.now()<e);if(n<420)requestAnimationFrame(w)};requestAnimationFrame(w)}});return out}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu'])
    for h in('','#slow'):
        c=b.new_context(viewport={'width':412,'height':800},device_scale_factor=2.625,is_mobile=True,has_touch=True); g=c.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        g.goto((R/sys.argv[1]).as_uri()+'?fast'+h); g.wait_for_function('__s.ready',timeout=40000); g.wait_for_timeout(2500)
        g.evaluate('()=>{window.R=('+JS+')()}')
        if not h:
            for k in range(8): g.set_viewport_size({'width':412,'height':744 if k%2==0 else 800}); g.wait_for_timeout(450)
        print(sys.argv[1],h or '#barra',json.dumps(g.evaluate('window.R'))); c.close()
    b.close()
