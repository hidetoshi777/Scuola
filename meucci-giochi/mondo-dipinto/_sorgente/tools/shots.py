# shots.py w h dpr name quadri... : how each painting looks at rest on a given screen
import sys,pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; w,h,d,n=int(sys.argv[1]),int(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']); c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=d,is_mobile=True,has_touch=True)
    for q in sys.argv[5:]:
        g=c.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:300])); g.goto((R/(q+'.html')).as_uri()+'?fast'); g.wait_for_function('__s.ready',timeout=40000); g.wait_for_timeout(3600)
        g.screenshot(path=str(R/f'work/{n}_{q}.png')); print(q,g.evaluate('[document.getElementById("c").width,document.getElementById("c").height,__s.P.total]')); g.close()
    b.close()
