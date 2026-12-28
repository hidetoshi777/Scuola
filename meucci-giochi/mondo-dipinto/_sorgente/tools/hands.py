# hands.py page : phone gestures. pinch, move about, the hand near the edge, tap+drag to cover again, two-finger tap, graphics memory lost
import sys,pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; n=sys.argv[1].split('.')[0]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']); c=b.new_context(viewport={'width':412,'height':800},device_scale_factor=2.625,is_mobile=True,has_touch=True); g=c.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    g.goto((R/sys.argv[1]).as_uri()+'?fast'); ok=lambda:g.wait_for_function('window.__s&&__s.ready&&__s.P.chunks.every(c=>c.born>=1)',timeout=30000); ok(); g.evaluate('__s.show.wait=9999'); g.wait_for_timeout(3200)
    cd=c.new_cdp_session(g); T=lambda k,q:(cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':a[0],'y':a[1],'id':i} for i,a in enumerate(q)]}),g.wait_for_timeout(13))
    C=lambda t:print(n,t,g.evaluate('[+__s.cam.Z.toFixed(2),+__s.cam.x.toFixed(2),+__s.cam.y.toFixed(2)]'),'aperto',g.evaluate('+__s.show.openv.toFixed(2)'),'vento',g.evaluate('[__s.show.er,__s.show.snow.gust].map(v=>+(v||0).toFixed(1))'),'res',g.evaluate('+__s.res.toFixed(2)'))
    shot=lambda k:g.screenshot(path=str(R/f'work/hd_{n}_{k}.png')); C('inizio')
    T('touchStart',[(150,450),(260,450)]); [T('touchMove',[(150-i*2,450),(260+i*2,450)]) for i in range(1,21)]; C('allargo'); T('touchEnd',[]); shot('grande')
    T('touchStart',[(150,450),(260,450)]); [T('touchMove',[(150-i*4,450),(260-i*4,450)]) for i in range(1,21)]; T('touchEnd',[]); g.wait_for_timeout(300); C('sposto')
    T('touchStart',[(80,450),(330,450)]); [T('touchMove',[(80+i*5,450),(330-i*5,450)]) for i in range(1,23)]; T('touchEnd',[]); g.wait_for_timeout(700); C('stringo: intero'); shot('intero')
    T('touchStart',[(150,450),(260,450)]); [T('touchMove',[(150-i*2,450),(260+i*2,450)]) for i in range(1,17)]; T('touchEnd',[]); g.wait_for_timeout(300); C('di nuovo vicino')
    T('touchStart',[(200,480)]); [T('touchMove',[(200+i*7,480)]) for i in range(1,27)]; [T('touchMove',[(385,480+i%2)]) for i in range(60)]; C('mano al bordo destro'); T('touchEnd',[]); shot('bordo')
    o=g.evaluate('__s.show.openv'); T('touchStart',[(200,480)]); T('touchEnd',[]); g.wait_for_timeout(90); T('touchStart',[(202,482)]); g.wait_for_timeout(200)
    for r in range(3): [T('touchMove',[(202+(i if r%2==0 else 30-i)*5-60,460+r*25)]) for i in range(31)]
    T('touchEnd',[]); g.wait_for_timeout(300); C('tocco e trascino: ricopro'); shot('ricopro')
    g.evaluate('__s.show.er=-1'); T('touchStart',[(180,450),(240,450)]); T('touchEnd',[]); g.wait_for_timeout(400); C('due dita, tocco secco')
    # memory taken away: paper, then painted again
    g.evaluate("window.__old=1;window.X=__s.P.gl.getExtension('WEBGL_lose_context');X.loseContext()"); g.wait_for_timeout(250); print('perso: tela',g.evaluate("getComputedStyle(document.getElementById('c')).visibility")); shot('perso')
    g.evaluate('X.restoreContext()'); g.wait_for_timeout(1200); ok(); print('ridipinto',g.evaluate('[!window.__old,document.getElementById("c").style.visibility]')); b.close()
