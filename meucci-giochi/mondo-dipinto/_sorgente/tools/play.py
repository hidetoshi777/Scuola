# play.py desk|phone|phone_land : open the page, let it paint, wipe with a real pointer, let go, watch it return
import sys,pathlib,time
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; W=R/'work'; m=sys.argv[1]
V={'desk':(1280,800,1,False),'phone':(390,844,3,True),'phone_land':(844,390,3,True)}[m]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu','--autoplay-policy=user-gesture-required'])
    c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=V[3],has_touch=V[3],offline=True); g=c.new_page()
    g.on('console',lambda x:print(m,'LOG',x.text[:300])); g.on('pageerror',lambda e:print(m,'ERR',str(e)[:600]))
    if V[3]: c.new_cdp_session(g).send('Emulation.setCPUThrottlingRate',{'rate':4})
    t=time.time(); g.goto((R/'stagno.html').as_uri()); k=[0]
    def shot(n): g.screenshot(path=str(W/f'play_{m}_{n}.png'),scale='css')
    def perf(n): r=g.evaluate("(()=>{const a=__s.ms.slice(-110),s=k=>a.map(x=>x[k]).sort((p,q)=>p-q);const e=s(0),c=s(1);__s.ms.length=0;return[e[a.length>>1],e[a.length*.95|0],c[a.length>>1],c[a.length*.95|0]].map(x=>+x.toFixed(1))})()"); print(m,n,'ms/frame p50,p95 | cpu p50,p95',r)
    g.wait_for_function('window.__s&&__s.P&&__s.P.chunks.length>0&&__s.P.chunks[0].born>.02'); print(m,'first strokes after',round(time.time()-t,2),'s'); g.wait_for_timeout(500); shot('0dip'); g.wait_for_timeout(1800); shot('1dip')
    g.wait_for_function('__s.ready&&__s.P.chunks.every(c=>c.born>=1)',timeout=60000); print(m,'complete after',round(time.time()-t,1),'s; strokes',g.evaluate('__s.P.total')); g.wait_for_timeout(2600); shot('2pronto'); perf('calm')
    pt=g.evaluate("[[-1.3,-.1],[2.4,-.3],[2.5,.4],[-1.1,.6],[-1.2,1.1],[2.0,1.15]].map(q=>{const n=__s.P.project([q[0],.12,q[1]]);return[(n[0]+1)/2*innerWidth,(1-n[1])/2*innerHeight]})")
    if V[3]:
        d=c.new_cdp_session(g); T=lambda k,x,y:d.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[] if k=='touchEnd' else [{'x':x,'y':y}]})
        go=lambda x,y:T('touchMove',x,y); T('touchStart',*pt[0])
    else: g.mouse.move(*pt[0]); g.mouse.down(); go=lambda x,y:g.mouse.move(x,y)
    for a,z in zip(pt,pt[1:]):
        for i in range(1,31): go(a[0]+(z[0]-a[0])*i/30,a[1]+(z[1]-a[1])*i/30); g.wait_for_timeout(12)
    perf('wiping'); shot('3mano')
    T('touchEnd',0,0) if V[3] else g.mouse.up()
    g.wait_for_timeout(1500); shot('4aperto'); print(m,'open',g.evaluate('+__s.show.openv.toFixed(2)')); g.wait_for_timeout(2300); shot('5vento'); perf('gust')
    g.wait_for_function('__s.show.hare>.35',timeout=30000); shot('6lepre'); g.wait_for_function('__s.show.hare===-1&&!__s.show.snow.touched',timeout=30000); g.wait_for_timeout(700); shot('7chiuso'); print(m,'prints back',g.evaluate('__s.show.pt.every(v=>v===1)'),'size',g.evaluate('[c.width,c.height]'))
    b.close()
