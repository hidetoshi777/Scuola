# the page must make no sound, and not even open the audio device, before the first touch
import pathlib,sys
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu']); c=b.new_context(viewport={'width':900,'height':700},offline=True); g=c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e))); g.on('console',lambda m:er.append(m.text) if m.type in('error','warning') else None)
    g.add_init_script("window.__ac=[];const A=AudioContext;window.AudioContext=class extends A{constructor(...a){super(...a);const n=this.createAnalyser();n.fftSize=8192;this.__n=n;__ac.push(this)}};const k=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...r){if(d instanceof AudioDestinationNode&&d.context.__n&&this!==d.context.__n)k.call(this,d.context.__n);return k.call(this,d,...r)}")
    g.goto((R/(sys.argv[1] if len(sys.argv)>1 else 'stagno.html')).as_uri()); g.wait_for_function('window.__s&&__s.ready&&__s.P.chunks.every(c=>c.born>=1)',timeout=60000); g.mouse.move(400,380); g.wait_for_timeout(500)
    print('contesti audio prima del tocco:',g.evaluate('__ac.length'))
    rms="(()=>{const n=__ac[0].__n,d=new Float32Array(8192);n.getFloatTimeDomainData(d);return[__ac[0].state,+Math.sqrt(d.reduce((a,v)=>a+v*v,0)/8192).toFixed(5)]})()"
    g.mouse.down(); 
    for i in range(60): g.mouse.move(400+i*3,380+i%7); g.wait_for_timeout(12)
    print('durante la mano:',g.evaluate(rms)); g.mouse.up(); g.wait_for_timeout(1200); print('dopo:',g.evaluate(rms)); print('errori:',er); b.close()
