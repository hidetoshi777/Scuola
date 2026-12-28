# start.py desk|phone|land : the first page; open each painting, touch it, come back
import sys,pathlib,time
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; m=sys.argv[1]; V={'desk':(1366,768),'phone':(390,844),'land':(844,390)}[m]; ph=m!='desk'
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']); c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=2 if ph else 1,is_mobile=ph,has_touch=ph,offline=True); g=c.new_page()
    g.on('pageerror',lambda e:print(m,'ERR',str(e)[:400])); g.on('console',lambda x:print(m,'LOG',x.text[:200]) if x.type in('error','warning') else None)
    g.goto((R/'quadri.html').as_uri()); g.wait_for_timeout(500); g.screenshot(path=str(R/f'work/st_{m}_0.png')); print(m,'scorre in basso di',g.evaluate('document.documentElement.scrollHeight-innerHeight'),'di lato',g.evaluate('document.documentElement.scrollWidth-innerWidth'))
    for i in([int(q) for q in sys.argv[2].split(',')] if len(sys.argv)>2 else range(g.locator('.q').count())):
        (g.locator('.q').nth(i).tap if ph else g.locator('.q').nth(i).click)(); f=None; t=time.time()
        while time.time()-t<20:
            g.wait_for_timeout(200); f=[x for x in g.frames if x!=g.main_frame]
            if f and f[0].evaluate('!!(window.__s&&__s.ready&&__s.P.chunks.every(c=>c.born>=1))'): break
        print(m,i,'pronto in',round(time.time()-t,1),'s'); x,y=V[0]*.45,V[1]*.6
        if ph:
            cd=c.new_cdp_session(g); T=lambda k,q:cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':q}); T('touchStart',[{'x':x-60,'y':y}])
            for k in range(24): T('touchMove',[{'x':x-60+k*6,'y':y}]); g.wait_for_timeout(14)
            T('touchEnd',[])
        else:
            g.mouse.move(x,y); g.mouse.down(); g.mouse.move(x+160,y,steps=20); g.mouse.up()
        g.wait_for_timeout(700); g.screenshot(path=str(R/f'work/st_{m}_{i+1}.png')); print(m,i,'toccato',f[0].evaluate('[__s.show.snow.touched,__s.show.openv]'))
        # the board: covered, brushed, then touched
        B=lambda n:g.screenshot(path=str(R/f'work/bd_{m}_{i}_{n}.png'),clip={'x':0,'y':0,'width':200,'height':110}); B(0)
        if ph:
            cd=c.new_cdp_session(g); T=lambda k,q:cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':q}); T('touchStart',[{'x':24,'y':38}])
            for k in range(24): T('touchMove',[{'x':24+(k%12)*5,'y':32+k}]); g.wait_for_timeout(12)
            T('touchEnd',[])
        else:
            g.mouse.move(24,34); g.mouse.down()
            for k in range(24): g.mouse.move(24+(k%12)*5,30+k); g.wait_for_timeout(12)
            g.mouse.up()
        g.wait_for_timeout(120); B(1); g.wait_for_timeout(600); B(2); print(m,'dopo aver pulito: quadro ancora aperto',g.locator('iframe').count())
        (g.touchscreen.tap if ph else g.mouse.click)(50,44); g.wait_for_timeout(900); print(m,'tornato: quadri aperti',g.locator('iframe').count(),'targa visibile',g.locator('#back').is_visible())
    b.close()
