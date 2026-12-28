# onda.py [desk|phone] out : the whole return of the beach, stepped by hand: 12 pictures from the first wave to dry sand, and the state of the sand
import sys,pathlib,io
from playwright.sync_api import sync_playwright
from PIL import Image
R=pathlib.Path(__file__).resolve().parent.parent; ph=sys.argv[1]=='phone'
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']); c=b.new_context(viewport={'width':390,'height':844} if ph else {'width':1100,'height':760},device_scale_factor=2 if ph else 1,is_mobile=ph,has_touch=ph); g=c.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:400]))
    g.goto((R/'spiaggia.html').as_uri()+'?fast'); g.wait_for_function('window.__s&&__s.ready&&__s.P.chunks.every(c=>c.born>=1)',timeout=30000)
    g.evaluate("()=>{const s=__s.show,st=s.step.bind(s);s.step=()=>{};const h=i=>[-2.9+3.6*((i%104)/104),-.5+.55*(i/104|0)];s.wait=9999;window.go=(n,w)=>{for(let i=0;i<n;i++)st(1/60,w?h(i):null,{live:1,at:w?h(i):null})};go(520,1);s.turtles=[];s.done=true;s.breeze()}")
    F=[]; o=[]
    for i,t in enumerate([1.4,1.3,1.5,1.6,1.4,1.6,1.4,1.5,1.7,2,4,7]):
        g.evaluate('n=>go(n)',round(t*60)); g.wait_for_timeout(70); F.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB')); o.append(g.evaluate("()=>{const S=__s.show.snow;let m=0,r=0;for(let k=0;k<S.n;k++){const e=Math.abs(S.h[k]-S.h0[k]);m+=e;if(e>r)r=e}return (m/S.n*1000).toFixed(1)+'/'+r.toFixed(3)+(S.touched?'':' finito')}"))
    print(sys.argv[1],'sabbia mossa media mm/max:',' | '.join(o)); n=6 if ph else 4; w=2000//n; h=round(w*F[0].height/F[0].width); O=Image.new('RGB',(w*n,h*(12//n)))
    for i,f in enumerate(F): O.paste(f.resize((w,h),Image.LANCZOS),((i%n)*w,(i//n)*h))
    O.save(R/sys.argv[2]); b.close()
