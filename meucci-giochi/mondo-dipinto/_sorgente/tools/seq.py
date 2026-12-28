# seq.py page out n dt [js before] [lens x,y,z,zoom] : a sequence of n pictures dt seconds apart, stepped by hand (does not depend on speed)
import sys,pathlib,time
from playwright.sync_api import sync_playwright
from PIL import Image
import io
R=pathlib.Path(__file__).resolve().parent.parent; a=sys.argv; N=int(a[3]); dt=float(a[4]); bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']); g=b.new_page(viewport={'width':760,'height':640})
    g.on('pageerror',lambda e:(bad.append(1),print('ERR',str(e)[:600],(e.stack or '')[:400])))
    g.goto((R/a[1]).as_uri()+'?fast'); t=time.time()
    while time.time()-t<25 and not bad and not g.evaluate('!!(window.__s&&__s.ready&&__s.P.chunks.every(c=>c.born>=1))'): g.wait_for_timeout(200)
    g.evaluate("(()=>{const s=__s.show;s._step=s.step;s.step=()=>{};const d=__s.P.draw;__s.P.draw=function(q){q.dot=null;return d.call(this,q)};window.go=(n,h)=>{for(let i=0;i<n;i++)s._step(1/60,h?h(i):null,{live:1,at:h?h(i):null})}})()")
    if len(a)>5: print(g.evaluate(a[5].replace('s.step(','s._step(')))
    if len(a)>6: g.evaluate("v=>{const P=__s.P,V=P.view.bind(P);P.view=()=>{V(innerWidth/innerHeight,v[3],0);const q=P.project([v[0],v[1],v[2]]);for(let c=0;c<4;c++){P.VP[4*c]-=q[0]*P.VP[3+4*c];P.VP[1+4*c]-=q[1]*P.VP[3+4*c]}};P.view()}",[float(q) for q in a[6].split(',')])
    F=[]
    for i in range(N):
        g.wait_for_timeout(60); F.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB')); g.evaluate('n=>go(n)',round(dt*60))
    c=4 if N>4 else N; W=2000//c; H=round(W*640/760); o=Image.new('RGB',(W*c,H*((N+c-1)//c)))
    for i,m in enumerate(F): o.paste(m.resize((W,H),Image.LANCZOS),((i%c)*W,(i//c)*H))
    o.save(R/a[2]); b.close()
