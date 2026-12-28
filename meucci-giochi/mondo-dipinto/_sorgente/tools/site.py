# site.py url name : the published copy on a phone: list of games -> menu -> painting -> back
import sys
from playwright.sync_api import sync_playwright
u,n=sys.argv[1],sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']); c=b.new_context(viewport={'width':412,'height':800},device_scale_factor=2,is_mobile=True,has_touch=True); g=c.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:200])); g.on('response',lambda r:print('HTTP',r.status,r.url) if r.status>=400 else None)
    g.goto(u); a=g.locator('a[href="mondo-dipinto/"]'); a.scroll_into_view_if_needed(); g.wait_for_timeout(800); g.screenshot(path=f'work/si_{n}_0.png'); a.tap(); g.wait_for_selector('.q'); g.wait_for_timeout(500); print(g.title(),g.url); g.evaluate('scrollTo(0,99999)'); g.wait_for_timeout(300); g.screenshot(path=f'work/si_{n}_1.png')
    g.locator('.q').nth(4).tap(); g.wait_for_timeout(600); f=[x for x in g.frames if x!=g.main_frame][0]; f.wait_for_function('window.__s&&__s.ready&&__s.cam.Z>1.4',timeout=40000); g.screenshot(path=f'work/si_{n}_2.png'); print('quadro pronto'); g.locator('#back').tap(); g.wait_for_timeout(1500); print('quadri aperti dopo la targa',g.locator('iframe').count(),g.url)
    g.set_viewport_size({'width':1366,'height':768}); g.wait_for_timeout(300); print('scorre su desktop',g.evaluate('document.documentElement.scrollHeight-innerHeight')); g.screenshot(path=f'work/si_{n}_3.png')
    g.locator('.piede a').click(); g.wait_for_timeout(500); print(g.url); b.close()
