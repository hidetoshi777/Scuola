# bank_check.py : in a slowed-down phone (CPU x4) how long after the first touch do the sounds arrive, and is every loop really closed (same samples on both sides of the seam)?
import sys,pathlib
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent
def one(n):
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']); g=b.new_page(viewport={'width':400,'height':300}); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto((R/n).as_uri()+'?fast')
        g.wait_for_function('window.__s&&__s.ready',timeout=60000); g.context.new_cdp_session(g).send('Emulation.setCPUThrottlingRate',{'rate':4})
        r=g.evaluate("""async()=>{const c=new OfflineAudioContext(2,48000,48000),t=performance.now(),s=newSound(c,c.destination),k=performance.now()-t;await s.loaded;const e=performance.now()-t,o=[];let sec=0;for(const n in BANK){const d=s.B[n].getChannelData(0);sec+=d.length/48000;if(BANK[n].l){const[p,l]=BANK[n].l,a=Math.round(s.B[n].a*48000),e=Math.round(s.B[n].z*48000);let x=0,y=0;for(let i=0;i<4800;i++){const q=(d[a+i+1]-d[a+i])**2;y+=q/4800}x=((d[a]-d[e-1])**2+(d[a+1]-d[a])**2)/2;o.push(n+' '+(10*Math.log10(x/y)).toFixed(0)+' dB')}}return'blocco '+k.toFixed(0)+' ms, pronti dopo '+e.toFixed(0)+' ms, memoria '+(sec*48000*4/1e6).toFixed(0)+' MB, salto alla giunta rispetto al passo medio: '+o.join(', ')}"""); b.close(); return n+' '+r+' errori '+str(er)
for n in ['stagno','agrumeto','scogliera','castagneto','spiaggia']: print(one(n+'.html'),flush=True)
