# cycle.py page [seconds] : the whole cycle twice, stepped by hand and without drawing: uncover, wait, the world comes back
import sys,pathlib,time
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; a=sys.argv
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']); g=b.new_page(viewport={'width':500,'height':400}); g.on('pageerror',lambda e:print('ERR',str(e)[:500],(e.stack or '')[:300]))
    g.goto((R/a[1]).as_uri()+'?fast')
    while not g.evaluate('!!(window.__s&&__s.ready)'): g.wait_for_timeout(200)
    print(a[1],g.evaluate("""()=>{const s=__s.show,S=s.snow,st=s.step.bind(s);s.step=()=>{};const o=[];let bad=0;for(let c=0;c<2;c++){let t=0,mx=0,h=[...Array(260)].map((_,i)=>[-2.9+3.6*(i%52)/52,-.5+.55*(i/52|0)]);for(let i=0;i<260*4;i++){const q=h[i/4|0];st(1/60,q,{live:1,at:q})}mx=s.openv;let k=0;for(;k<60*75;k++){st(1/60,null,{live:1});if(s.openv<.01&&s.er<0&&k>200)break}o.push('aperto '+mx.toFixed(2)+' richiuso dopo '+(k/60).toFixed(1)+' s, residuo '+s.openv.toFixed(3)+' tarta '+(s.turtles||[]).length);for(let i=0;i<300;i++)st(1/60,null,{live:1})}for(const v of S.h)if(!isFinite(v))bad++;return o.join(' | ')+' | non finiti '+bad}""")); b.close()
