# play3.py desk|phone a|b : a = carp (come to a still finger, bolt from a tap), b = robin (flushed, lands elsewhere, comes home)
import sys,pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; W=R/'work'; m,part=sys.argv[1:3]; ph=m=='phone'
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu'])
    c=b.new_context(viewport={'width':390,'height':844} if ph else {'width':1280,'height':800},device_scale_factor=3 if ph else 1.5,is_mobile=ph,has_touch=ph,offline=True); g=c.new_page()
    g.on('console',lambda x:print(m,'LOG',x.text[:300])); g.on('pageerror',lambda e:print(m,'ERR',str(e)[:900])); cd=c.new_cdp_session(g)
    if ph: cd.send('Emulation.setCPUThrottlingRate',{'rate':4})
    g.goto((R/'stagno.html').as_uri()+'?fast'); g.wait_for_function('window.__s&&__s.ready&&__s.P.chunks.every(c=>c.born>=1)',timeout=60000)
    px=lambda x,y,z: g.evaluate("q=>{const n=__s.P.project(q);return[(n[0]+1)/2*innerWidth,(1-n[1])/2*innerHeight]}",[x,y,z])
    def shot(n,x,y,z,r):
        a=px(x,y,z);e=px(x+r,y,z);s=e[0]-a[0];g.screenshot(path=str(W/f'p3_{m}_{n}.png'),clip={'x':max(0,a[0]-s),'y':max(0,a[1]-s*.8),'width':s*2,'height':s*1.6})
    T=lambda k,q:cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':q[0],'y':q[1],'id':0}] if q else []})
    pos=[None]
    def down(q): pos[0]=q; T('touchStart',q) if ph else (g.mouse.move(*q),g.mouse.down())
    def move(q,n=20):
        a=pos[0]
        for i in range(1,n+1): r=[a[0]+(q[0]-a[0])*i/n,a[1]+(q[1]-a[1])*i/n]; T('touchMove',r) if ph else g.mouse.move(*r); g.wait_for_timeout(11)
        pos[0]=q
    up=lambda: T('touchEnd',None) if ph else g.mouse.up()
    g.evaluate('__s.show.wait=99')
    if part=='a':
        fish="F=>__s.show.shoal.f.map(q=>[Math.hypot(q.x-F[0],q.z-F[1]),q.v,q.k,q.fear].map(v=>v.toFixed(2)).join('/')).join('  ')"
        down(px(-1.4,.12,-.1))
        for q in [(2.6,-.3),(2.6,.35),(-1.2,.45),(-1.2,1.0),(2.2,1.05),(.6,.4)]: move(px(q[0],.12,q[1]),24)
        F=(.6,.4)
        for i in range(8):
            g.wait_for_timeout(900)
            if i in(0,2,4,7): shot(f'a{i}',.55,0,.35,2.6)
            print(m,f'fermo {(i+1)*.9:.1f}s dist/vel/curios/paura',g.evaluate(fish,F))
        up(); g.wait_for_timeout(250); down(px(.6,0,.4)); g.wait_for_timeout(280); shot('a8colpo',.55,0,.35,2.6); print(m,'colpo ',g.evaluate(fish,F)); up(); g.wait_for_timeout(600); shot('a9dopo',.55,0,.35,2.6); print(m,'dopo  ',g.evaluate(fish,F))
        print(m,g.evaluate("(()=>{const a=__s.ms.slice(-200),s=k=>a.map(x=>x[k]).sort((p,q)=>p-q);const e=s(0),c=s(1);return'ms p50/p95 '+[e[100],e[190],c[100],c[190]].map(x=>x.toFixed(1))})()"))
    else:
        bd="(()=>{const b=__s.show.bird;return'posatoio '+b.at+' vola '+b.fly+' p '+b.p.map(v=>v.toFixed(2))})()"
        B=lambda:g.evaluate('__s.show.bird.p.slice()')
        q=B(); shot('b0',*q,.55); print(m,g.evaluate(bd))
        a=px(q[0],q[1]+.1,q[2]); down([a[0]-60,a[1]]); move([a[0]-8,a[1]],8)
        for i in range(7):
            q=B(); shot(f'b{i+1}volo',*q,.55); g.wait_for_timeout(30)
        up(); g.wait_for_timeout(1500); q=B(); shot('b8posa',*q,.8); print(m,g.evaluate(bd))
        for i in range(1,5):
            g.evaluate(f'__s.show.bird.go({i})'); g.wait_for_timeout(1900); q=B(); shot(f'c{i}',*q,.9); print(m,g.evaluate(bd))
        g.evaluate('__s.show.bird.wait=.1'); g.wait_for_timeout(2600); print(m,'torna',g.evaluate(bd))
    b.close()
