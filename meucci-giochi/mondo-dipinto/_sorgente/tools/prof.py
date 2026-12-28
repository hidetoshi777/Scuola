# prof.py [page.html] : which functions cost most while wiping and while the wind blows
import sys,pathlib,math,collections
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; page=sys.argv[1] if len(sys.argv)>1 else 'stagno.html'
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu']); c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,is_mobile=True,has_touch=True,offline=True); g=c.new_page(); cd=c.new_cdp_session(g)
    g.goto((R/page).as_uri()+'?fast'); g.wait_for_function('window.__s&&__s.ready&&__s.P.chunks.every(c=>c.born>=1)',timeout=60000); cd.send('Profiler.enable')
    T=lambda k,q:cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':q[0],'y':q[1],'id':0}] if q else []})
    def top(n,fn):
        cd.send('Profiler.start'); fn(); r=cd.send('Profiler.stop')['profile']; t=collections.Counter(); d=dict(zip([x['id'] for x in r['nodes']],r['nodes']))
        for s,dt in zip(r['samples'],r['timeDeltas']): t[d[s]['callFrame']['functionName'] or '(anon)']+=dt
        T0=r['endTime']-r['startTime']; print(n,' '.join(f'{k}:{v/T0*100:.1f}%' for k,v in t.most_common(12)))
    top('fermo',lambda:g.wait_for_timeout(1500)); T('touchStart',(150,430))
    def w():
        for i in range(130): T('touchMove',(200+90*math.sin(i*.12),440+i*.35)); g.wait_for_timeout(11)
    top('mano',w); top('tenuto',lambda:g.wait_for_timeout(1500)); T('touchEnd',None); g.wait_for_timeout(2600); top('vento',lambda:g.wait_for_timeout(1500)); b.close()
