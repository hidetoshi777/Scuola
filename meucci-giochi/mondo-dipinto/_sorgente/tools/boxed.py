# boxed.py [file] : the menu inside an app-like box (sandbox, history locked), on a phone; the board must lead back whatever the finger does
import sys,pathlib,json
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; html=(R/(sys.argv[1] if len(sys.argv)>1 else 'quadri.html')).read_text('utf8')
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu'])
    for lock in(1,0):
        c=b.new_context(viewport={'width':412,'height':800},device_scale_factor=2.625,is_mobile=True,has_touch=True); g=c.new_page(); g.on('pageerror',lambda e:print('  ERR',str(e)[:160])); g.goto((R/'quadri.html').as_uri())
        if lock: g.set_content('<style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" id="o"></iframe>'); g.evaluate("h=>document.getElementById('o').srcdoc=h",html); g.wait_for_timeout(1500); m=[f for f in g.frames if f!=g.main_frame][0]
        else: m=g.main_frame
        cd=c.new_cdp_session(g); T=lambda k,q:(cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':q}),g.wait_for_timeout(12))
        for w in('tocco','tocco tremante','pulisco e tocco','indietro'):
            if w=='indietro' and lock: continue
            m.locator('.q').nth(2).tap(); g.wait_for_timeout(1500); x=m.locator('#back').bounding_box(); X,Y=x['x']+x['width']/2,x['y']+x['height']/2
            if w=='tocco': T('touchStart',[{'x':X,'y':Y}]); T('touchEnd',[])
            elif w=='indietro': g.go_back()
            else:
                if w[0]=='p':
                    T('touchStart',[{'x':X-40,'y':Y}]); [T('touchMove',[{'x':X-40+(k%14)*6,'y':Y-22+k}]) for k in range(44)]; T('touchEnd',[]); g.wait_for_timeout(300); g.screenshot(path=str(R/'work/bx_pulita.png'),clip={'x':0,'y':0,'width':200,'height':120}); print('   pulita, ancora dentro',m.locator('iframe').count())
                T('touchStart',[{'x':X,'y':Y}]); [T('touchMove',[{'x':X+k*2,'y':Y+k}]) for k in(1,2,3,2)]; T('touchEnd',[])
            g.wait_for_timeout(1500); print('chiusa in app' if lock else 'browser',w,'-> quadri aperti',m.locator('iframe').count(),'targa',m.locator('#back').is_visible())
        c.close()
    b.close()
