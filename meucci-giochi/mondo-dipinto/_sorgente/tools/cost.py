# cost.py page : what a frame of the beach costs, piece by piece (phone build)
import pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']); c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,is_mobile=True,has_touch=True); g=c.new_page()
    g.goto((R/'spiaggia.html').as_uri()+'?fast')
    while not g.evaluate('!!(window.__s&&__s.ready)'): g.wait_for_timeout(200)
    print(g.evaluate("""()=>{const s=__s.show,S=s.snow,st=s.step.bind(s);s.step=()=>{};S.touched=true;s.wait=9999;for(let k=0;k<S.n;k++)S.h[k]*=1-S.can[k];const T={};const w=(o,n,l)=>{const f=o[n].bind(o);o[n]=(...a)=>{const t=performance.now(),r=f(...a);T[l]=(T[l]||0)+performance.now()-t;return r}};for(let i=0;i<700;i++)st(1/60,null,{live:1});w(s,'live','live');w(s,'show','show');w(s.wash,'draw','wash');w(s.tide,'draw','tide');w(s,'during','during');for(const t of s.turtles)w(t,'draw','tarta');const t0=performance.now();for(let i=0;i<240;i++)st(1/60,null,{live:1});T.tutto=performance.now()-t0;for(const k in T)T[k]=+(T[k]/240).toFixed(3);T.pezzi=TURT.n;T.mob=s.dy.n;T.tarte=s.turtles.length;return T}""")); b.close()
