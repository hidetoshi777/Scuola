# play2.py desk|phone : bend the reeds and the willow, then lay the snow back with the other gesture, then call the wind
import sys,pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; W=R/'work'; m=sys.argv[1]; ph=m=='phone'
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu'])
    c=b.new_context(viewport={'width':390,'height':844} if ph else {'width':1280,'height':800},device_scale_factor=3 if ph else 1,is_mobile=ph,has_touch=ph,offline=True); g=c.new_page()
    g.on('console',lambda x:print(m,'LOG',x.text[:300])); g.on('pageerror',lambda e:print(m,'ERR',str(e)[:600])); cd=c.new_cdp_session(g)
    if ph: cd.send('Emulation.setCPUThrottlingRate',{'rate':4})
    g.goto((R/'stagno.html').as_uri()+'?fast'); g.wait_for_function('window.__s&&__s.ready&&__s.P.chunks.every(c=>c.born>=1)',timeout=60000); print(m,'steli',g.evaluate('__s.show.stems.n'))
    def px(x,y,z): return g.evaluate("q=>{const n=__s.P.project(q);return[(n[0]+1)/2*innerWidth,(1-n[1])/2*innerHeight]}",[x,y,z])
    def shot(n,x,y,z,r=1.6):
        a=px(x,y,z);e=px(x+r,y,z);s=max(60,e[0]-a[0]);g.screenshot(path=str(W/f'p2_{m}_{n}.png'),clip={'x':max(0,a[0]-s),'y':max(0,a[1]-s*.8),'width':s*2,'height':s*1.6})
    T=lambda k,pts:cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':q[0],'y':q[1],'id':i} for i,q in enumerate(pts)]})
    pos=[None]
    def down(q,btn='left'):
        pos[0]=q
        if ph and btn=='two': T('touchStart',[[q[0]-25,q[1]],[q[0]+25,q[1]]])
        elif ph:
            if btn=='right': T('touchStart',[q]); T('touchEnd',[]); g.wait_for_timeout(80)
            T('touchStart',[q])
        else: g.mouse.move(*q); g.mouse.down(button=btn)
    def move(q,n=20,btn='left'):
        a=pos[0]
        for i in range(1,n+1):
            r=[a[0]+(q[0]-a[0])*i/n,a[1]+(q[1]-a[1])*i/n]
            T('touchMove',[r]) if ph else g.mouse.move(*r)
            g.wait_for_timeout(12)
        pos[0]=q
    def up(btn='left'): T('touchEnd',[]) if ph else g.mouse.up(button=btn)
    perf=lambda n:print(m,n,g.evaluate("(()=>{const a=__s.ms.slice(-60),s=k=>a.map(x=>x[k]).sort((p,q)=>p-q);const e=s(0),c=s(1);__s.ms.length=0;return'ms p50/p95 '+[e[30],e[57],c[30],c[57]].map(x=>x.toFixed(1))})()"))
    st="(()=>{const s=__s.show.stems;let k=0,mx=0;for(let i=0;i<s.n;i++){const v=Math.abs(s.bx[i]);if(v>.1)k++;mx=Math.max(mx,v)}return'piegati '+k+' max rad '+mx.toFixed(2)+' svegli '+s.awake+' fruscio '+s.rustle.toFixed(2)})()"
    C=(3.35,.8,-1.15); shot('a0',*C)
    down(px(2.9,1.0,-1.15)); g.wait_for_timeout(350); shot('a1premi',*C); print(m,'premi',g.evaluate(st)); move(px(3.7,.9,-1.15),30); print(m,'trascina',g.evaluate(st)); shot('a2trascina',*C); perf('canne')
    up(); g.wait_for_timeout(130); shot('a3lascia',*C); g.wait_for_timeout(300); shot('a4oscilla',*C); g.wait_for_timeout(3500); print(m,'riposo',g.evaluate(st)); shot('a5riposo',*C)
    D=(-1.55,3.9,-.9); down(px(-1.9,4.0,-.9)); move(px(-1.1,4.0,-.9),25); shot('b1salice',*D,1.8); print(m,'salice',g.evaluate(st)); up(); g.wait_for_timeout(700)
    g.evaluate('__s.show.wait=9'); down(px(-1.3,.12,0)); move(px(2.3,.12,-.2),30); move(px(2.3,.12,.7),8); move(px(-1.1,.12,.7),30); up(); g.wait_for_timeout(900); P=(.5,.1,.2); shot('c0aperto',*P,3); print(m,'aperto',g.evaluate('__s.show.openv.toFixed(2)'))
    down(px(-1.3,.12,.2),'right'); g.wait_for_timeout(200); move(px(.6,.12,.2),30,'right'); shot('c1riposa',*P,3); perf('neve'); print(m,'meta',g.evaluate('__s.show.openv.toFixed(2)')); move(px(2.6,.12,.2),30,'right'); g.wait_for_timeout(500); up('right'); g.wait_for_timeout(900); shot('c2chiuso',*P,3); print(m,'chiuso',g.evaluate('[__s.show.openv.toFixed(2),__s.show.snow.touched,__s.show.snow.gust]'))
    g.evaluate('__s.show.wait=99'); down(px(0,.12,0)); move(px(1.5,.12,.3),25); up(); g.wait_for_timeout(300); b2='two' if ph else 'right'; down(px(0,.12,0),b2); g.wait_for_timeout(60); up(b2); g.wait_for_timeout(400); print(m,'tocco secco -> vento',g.evaluate('[__s.show.snow.gust.toFixed(2),__s.show.wind.toFixed(2)]'))
    b.close()
