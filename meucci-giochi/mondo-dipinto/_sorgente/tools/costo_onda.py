# costo_onda.py page : milliseconds per step + compose + upload while the waves come in, phone build, no throttling
import sys,pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; page=pathlib.Path(sys.argv[1])
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']); c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True); g=c.new_page()
    g.goto((page if page.is_absolute() else R/page).as_uri()+'?fast'); g.wait_for_function('window.__s&&__s.ready',timeout=30000)
    print(page.name,g.evaluate("""()=>{const s=__s.show,st=s.step.bind(s),co=s.compose.bind(s);s.step=()=>{};const h=i=>[-2.9+3.6*((i%104)/104),-.5+.55*(i/104|0)],med=a=>{a.sort((x,y)=>x-y);return[a[a.length>>1].toFixed(2),a[a.length*.95|0].toFixed(2)].join('/')},run=(n,hh)=>{const A=[],B=[];for(let i=0;i<n;i++){const q=hh?hh(i):null;let t=performance.now();st(1/60,q,{live:1,at:q});A.push(performance.now()-t);t=performance.now();co();B.push(performance.now()-t)}return'passo '+med(A)+' disegno '+med(B)};
      s.wait=9999;const a=run(300),m=run(520,h);s.turtles=[];s.done=true;s.breeze();const w=run(900);return'fermo '+a+' | mano '+m+' | onde '+w}""")); b.close()
