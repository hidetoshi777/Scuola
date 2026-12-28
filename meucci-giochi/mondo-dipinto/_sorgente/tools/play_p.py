# play_p.py page desk|phone|phone_land a|b : the places built on place.js. a = whole cycle; b = animals, laying back, tap, stems
import sys,pathlib,time,json
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; W=R/'work'; page,m,part=sys.argv[1:4]; ph=m!='desk'; bad=[]; T0=page.split('.')[0][:3]
VP={'desk':(1280,800),'phone':(390,844),'phone_land':(844,390)}[m]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu'])
    c=b.new_context(viewport={'width':VP[0],'height':VP[1]},device_scale_factor=3 if ph else 1,is_mobile=ph,has_touch=ph,offline=True); g=c.new_page(); L=[]
    g.add_init_script("window.__ac=0;for(const k of['AudioContext','webkitAudioContext']){const A=window[k];if(A)window[k]=class extends A{constructor(...a){super(...a);window.__ac++}}}")
    g.on('console',lambda x:(L.append(1),print(m,'LOG',x.text[:300])) if len(L)<4 else None); g.on('pageerror',lambda e:(bad.append(1),print(m,'ERR',str(e)[:500],(e.stack or '')[:400]))); cd=c.new_cdp_session(g)
    if ph: cd.send('Emulation.setCPUThrottlingRate',{'rate':2})
    g.goto((R/page).as_uri()+'?fast'); t=time.time()
    while time.time()-t<30 and not bad and not g.evaluate('!!(window.__s&&__s.ready&&__s.P.chunks.every(c=>c.born>=1))'): g.wait_for_timeout(200)
    print(m,'pronto',round(time.time()-t,1),'audio prima del tocco',g.evaluate('__ac')); px=lambda x,y,z:g.evaluate("q=>{const n=__s.P.project(q);return[(n[0]+1)/2*innerWidth,(1-n[1])/2*innerHeight]}",[x,y,z])
    shot=lambda n:g.screenshot(path=str(W/f'pp_{T0}_{m}_{n}.png'))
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
    # the open ground, row by row, as this scene defines it
    rows=g.evaluate("(()=>{const o=[];for(let z=BOX.z0;z<BOX.z1;z+=.62){let a=9,b=-9;for(let x=BOX.x0;x<BOX.x1;x+=.05)if(clearSD(x,z)<-.35){a=Math.min(a,x);b=Math.max(b,x)}if(b-a>.8)o.push([a,b,z])}return o})()")
    G=lambda x,z:px(x,.12,z); S=lambda:g.evaluate("(()=>{const s=__s.show;return{aperto:+s.openv.toFixed(2),er:+s.er.toFixed(1),gust:+s.snow.gust.toFixed(1),aria:s.dust.length,mob:s.dy.n,bestie:s.beasts().map(b=>b[0]+' '+b[1]+' '+b[2].toFixed(1)+','+b[3].toFixed(1)).join(' | ')}})()")
    perf=lambda n:print(m,n,g.evaluate("(()=>{const a=__s.ms.slice(-60),s=k=>a.map(x=>x[k]).sort((p,q)=>p-q);const e=s(0),c=s(1);__s.ms.length=0;return'ms p50/p95 '+[e[30],e[57],c[30],c[57]].map(x=>x.toFixed(1))})()"))
    def clear(n=26):
        down(G(rows[0][0],rows[0][2]))
        for i,(a,b_,z) in enumerate(rows): move(G(b_ if i%2==0 else a,z),n); (i+1<len(rows)) and move(G(rows[i+1][1 if i%2==0 else 0],rows[i+1][2]),6)
        up()
    if part=='a':
        shot('a0'); down(G(rows[1][0],rows[1][2])); move(G(rows[1][1],rows[1][2]),30); shot('a1'); perf('sposta'); up(); clear(); g.wait_for_timeout(300); shot('a2'); print(m,S())
        g.wait_for_timeout(2600); shot('a3'); print(m,S()); perf('aperto'); t=time.time()
        while time.time()-t<8 and g.evaluate('__s.show.er<0'): g.wait_for_timeout(60)
        for i,w in enumerate([700,900,900,900,1000]): g.wait_for_timeout(w); shot(f'a{4+i}')
        perf('ritorno'); g.wait_for_timeout(2500); shot('a9'); print(m,S())
    else:
        g.evaluate('__s.show.wait=9999'); clear(22); g.wait_for_timeout(5500); print(m,S()); shot('b0')
        q=g.evaluate("(()=>{const l=__s.show.beasts().find(b=>!['in','vola','fermo','chiuso'].includes(b[1]));return l?[l[2],l[3]]:null})()"); print(m,'inseguo',q)
        if q:
            down(G(q[0]+.6,q[1]+.6)); move(G(q[0]+.1,q[1]+.1),8)
            for i in range(3): g.wait_for_timeout(110); shot(f'b1{i}'); print(m,S()['bestie'])
            up()
        r=rows[len(rows)//2]; down(G(r[0]+.3,r[2]),'right'); g.wait_for_timeout(220); move(G(r[1]-.3,r[2]),40,'right'); shot('b2'); perf('rimetti'); g.wait_for_timeout(200); up('right'); g.wait_for_timeout(700); print(m,'rimessa',S())
        s=g.evaluate("(()=>{const s=__s.show.stems;const o=(s.n*.4|0)*11;return s.n?[s.s[o+3],s.s[o+4],s.s[o+5]]:null})()")
        if s: q=px(*s); down([q[0]-60,q[1]]); move([q[0]+20,q[1]],10); shot('b3'); print(m,'steli mossi',g.evaluate('__s.show.stems.awake')); up()
        b2='two' if ph else 'right'; down(G(r[0]+1,r[2]),b2); g.wait_for_timeout(60); up(b2); g.wait_for_timeout(500); print(m,'tocco secco',S())
    b.close()
