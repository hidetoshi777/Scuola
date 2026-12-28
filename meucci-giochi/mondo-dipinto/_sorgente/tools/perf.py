# perf.py [page.html] : phone format, CPU slowed 4x, alone on the machine: cost per frame while idle, wiping, holding still, wind
import sys,pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; page=sys.argv[1] if len(sys.argv)>1 else 'stagno.html'
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu'])
    c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,is_mobile=True,has_touch=True,offline=True); g=c.new_page(); cd=c.new_cdp_session(g); cd.send('Emulation.setCPUThrottlingRate',{'rate':4})
    g.on('pageerror',lambda e:print('ERR',str(e)[:500]))
    g.goto((R/page).as_uri()+'?fast'); g.wait_for_function('window.__s&&__s.ready&&__s.P.chunks.every(c=>c.born>=1)',timeout=60000); g.wait_for_timeout(1500)
    def m(n): print(f'{n:8s}',g.evaluate("(()=>{const a=__s.ms.slice(-90),s=k=>a.map(x=>x[k]).sort((p,q)=>p-q);const e=s(0),c=s(1);__s.ms.length=0;const f=(v,q)=>v[v.length*q|0].toFixed(1);return'frame p50 '+f(e,.5)+' p95 '+f(e,.95)+' | cpu p50 '+f(c,.5)+' p95 '+f(c,.95)})()"))
    T=lambda k,q:cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':q[0],'y':q[1],'id':0}] if q else []})
    m('fermo'); T('touchStart',(150,430))
    for i in range(120): T('touchMove',(200+90*__import__('math').sin(i*.12),440+i*.35)); g.wait_for_timeout(11)
    m('mano'); g.wait_for_timeout(1600); m('tenuto'); T('touchEnd',None); g.wait_for_timeout(4200); m('vento'); print('risoluzione',g.evaluate('c.width+"x"+c.height')); b.close()
