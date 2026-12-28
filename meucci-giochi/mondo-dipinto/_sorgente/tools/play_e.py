# play_e.py desk|phone|phone_land a|b : a = the whole cycle (clear, flowers, wait, eruption, covered again); b = oranges, leaves, lizard flight, laying ash, tap
import sys,pathlib,time
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; W=R/'work'; m,part=sys.argv[1],sys.argv[2]; ph=m!='desk'; bad=[]
VP={'desk':(1280,800),'phone':(390,844),'phone_land':(844,390)}[m]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu'])
    c=b.new_context(viewport={'width':VP[0],'height':VP[1]},device_scale_factor=3 if ph else 1,is_mobile=ph,has_touch=ph,offline=True); g=c.new_page(); L=[]
    g.on('console',lambda x:(L.append(1),print(m,'LOG',x.text[:300])) if len(L)<4 else None); g.on('pageerror',lambda e:(bad.append(1),print(m,'ERR',str(e)[:500],(e.stack or '')[:400]))); cd=c.new_cdp_session(g)
    if ph: cd.send('Emulation.setCPUThrottlingRate',{'rate':2})
    g.goto((R/'agrumeto.html').as_uri()+'?fast'); t=time.time()
    while time.time()-t<30 and not bad and not g.evaluate('!!(window.__s&&__s.ready&&__s.P.chunks.every(c=>c.born>=1))'): g.wait_for_timeout(200)
    print(m,'pronto',round(time.time()-t,1)); px=lambda x,y,z:g.evaluate("q=>{const n=__s.P.project(q);return[(n[0]+1)/2*innerWidth,(1-n[1])/2*innerHeight]}",[x,y,z])
    shot=lambda n:g.screenshot(path=str(W/f'pe_{m}_{n}.png'))
    T=lambda k,pts:cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':q[0],'y':q[1],'id':i} for i,q in enumerate(pts)]}); pos=[None]
    two=lambda q:[[q[0]-25,q[1]],[q[0]+25,q[1]]]
    IN=lambda q:[min(max(q[0],34),g.viewport_size['width']-34),q[1]]       # a finger cannot touch outside the screen
    def down(q,btn='left'):
        q=IN(q); pos[0]=q
        if ph and btn=='two': T('touchStart',two(q))
        elif ph:
            if btn=='right': T('touchStart',[q]); T('touchEnd',[]); g.wait_for_timeout(80)       # tap, then drag
            T('touchStart',[q])
        else: g.mouse.move(*q); g.mouse.down(button=btn)
    def move(q,n=20,btn='left'):
        q=IN(q); a=pos[0]
        for i in range(1,n+1):
            r=[a[0]+(q[0]-a[0])*i/n,a[1]+(q[1]-a[1])*i/n]; (T('touchMove',[r]) if ph else g.mouse.move(*r)); g.wait_for_timeout(12)
        pos[0]=q
    def up(btn='left'): T('touchEnd',[]) if ph else g.mouse.up(button=btn)
    G=lambda x,z:px(x,.2,z); S=lambda:g.evaluate("(()=>{const s=__s.show;return{aperto:+s.openv.toFixed(2),er:+s.er.toFixed(1),gust:+s.snow.gust.toFixed(1),frutti:s.fruit.length,polvere:s.dust.length,ram:s.liz.map(l=>l.mode+l.x.toFixed(1)+','+l.z.toFixed(1)).join(' '),farf:s.moth.map(q=>(q.fl?'fiore ':'albero ')+q.on).join(' '),mob:s.dy.n}})()")
    perf=lambda n:print(m,n,g.evaluate("(()=>{const a=__s.ms.slice(-60),s=k=>a.map(x=>x[k]).sort((p,q)=>p-q);const e=s(0),c=s(1);__s.ms.length=0;return'ms p50/p95 '+[e[30],e[57],c[30],c[57]].map(x=>x.toFixed(1))})()"))
    if part=='a':
        shot('a0'); down(G(-2.6,.1)); move(G(1.8,-.1),32); shot('a1'); perf('sposta'); move(G(2.1,.7),8); move(G(-2.8,.8),34); move(G(-2.6,1.6),8); move(G(1.9,1.5),32); move(G(1.2,2.2),8); move(G(-1.8,2.3),24); up(); g.wait_for_timeout(300); shot('a2'); print(m,S())
        g.wait_for_timeout(2700); shot('a3'); print(m,S()); perf('aperto')
        t=time.time()
        while time.time()-t<8 and g.evaluate('__s.show.er<0'): g.wait_for_timeout(60)
        for i,w in enumerate([700,1000,900,900,1200]): g.wait_for_timeout(w); shot(f'a{4+i}'); print(m,S())
        perf('cenere'); g.wait_for_timeout(2500); shot('a9'); print(m,S())
    else:
        g.evaluate('__s.show.wait=9999'); down(G(-2.6,.1)); move(G(1.8,-.1),26); move(G(2.1,.9),8); move(G(-2.8,1.0),28); move(G(-2.4,1.9),8); move(G(1.9,1.8),28); up(); g.wait_for_timeout(5200); print(m,S()); shot('b0')
        # chase a lizard
        q=g.evaluate("(()=>{const l=__s.show.liz.find(l=>l.mode!=='in');return l?[l.x,l.z]:null})()"); print(m,'ramarro',q)
        if q:
            down(G(q[0]+.5,q[1]+.5)); move(G(q[0]+.1,q[1]+.1),6)
            for i in range(3): g.wait_for_timeout(70); shot(f'b1{i}'); print(m,g.evaluate("__s.show.liz.map(l=>l.mode+' '+l.x.toFixed(2)+','+l.z.toFixed(2)).join(' | ')"))
            up()
        # knock oranges off
        f=g.evaluate("(()=>{const s=__s.show.stems,r=[];for(let i=0;i<s.n;i++)if(s.s[i*11+10]===4&&s.s[i*11+3]>0&&s.s[i*11+5]>.0)r.push([s.s[i*11+3],s.s[i*11+4],s.s[i*11+5]]);return r.sort((a,b)=>b[2]-a[2]).slice(0,4)})()")
        for k,o in enumerate(f[:3]):
            down(px(*o)); g.wait_for_timeout(120); up(); g.wait_for_timeout(180 if k<2 else 90)
        shot('b2'); g.wait_for_timeout(500); shot('b3'); g.wait_for_timeout(1500); shot('b4'); print(m,S(),g.evaluate("__s.show.fruit.map(q=>q.p.map(v=>+v.toFixed(2)))"))
        # push one with the hand, brush the crown
        o=g.evaluate("__s.show.fruit.length?__s.show.fruit[0].p:null")
        if o: down(G(o[0]+.7,o[2]-.3)); move(G(o[0]-.6,o[2]+.3),18); up(); g.wait_for_timeout(500); print(m,'spinta',g.evaluate("__s.show.fruit[0].p.map(v=>+v.toFixed(2))"))
        down(px(2.0,1.7,.4)); move(px(3.2,1.6,.4),16); shot('b5'); up(); perf('chioma')
        down(G(-2.4,.8),'right'); g.wait_for_timeout(220); move(G(1.2,.9),36,'right'); shot('b6'); g.wait_for_timeout(200); up('right'); g.wait_for_timeout(700); print(m,'rimessa',S())
        b2='two' if ph else 'right'; down(G(0,1.2),b2); g.wait_for_timeout(60); up(b2); g.wait_for_timeout(500); print(m,'tocco secco',S())
    b.close()
