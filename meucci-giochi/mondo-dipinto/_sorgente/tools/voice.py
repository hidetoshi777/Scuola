# voice.py : does the sound really start on a phone, with the browser's real rule (only after a gesture)?
# the page itself writes down its state: asking it from outside (evaluate) counts as a gesture and hides the fault
import sys,pathlib,time
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,ignore_default_args=['--mute-audio'],args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu','--autoplay-policy=document-user-activation-required'])
    for page in sys.argv[1:] or('quadri.html','stagno.html'):
        c=b.new_context(viewport={'width':412,'height':800},device_scale_factor=2,is_mobile=True,has_touch=True); g=c.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:200])); L=[]; g.on('console',lambda m:L.append(m.text) if m.text.startswith('A ') else None)
        g.add_init_script("for(const k of['AudioContext','webkitAudioContext']){const A=window[k];if(A)window[k]=class extends A{constructor(...a){super(...a);window.__a=this}}};setInterval(()=>{if(window.__s)console.log('A '+(__s.ready?1:0)+' '+(window.__a?__a.state+' '+__a.currentTime.toFixed(2):'nessuno'))},60)")
        g.goto((R/page).as_uri()); cd=c.new_cdp_session(g); T=lambda k,q:(cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':q}),g.wait_for_timeout(14))
        if page=='quadri.html': T('touchStart',[{'x':200,'y':200}]); T('touchEnd',[])
        t=time.time()
        while time.time()-t<20 and not(L and L[-1].startswith('A 1')): g.wait_for_timeout(100)
        print(page,'prima',L[-1:])
        for n in range(3):
            T('touchStart',[{'x':150,'y':450}]); [T('touchMove',[{'x':150+i*6,'y':450}]) for i in range(20)]; g.wait_for_timeout(100); a=L[-1]; T('touchEnd',[]); g.wait_for_timeout(500); print('  passata',n+1,'dito giu',a,'| dito su',L[-1])
        c.close()
    b.close()
