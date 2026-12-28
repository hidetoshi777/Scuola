# still.py page.html out.png [w h] [js to run before] : one picture once everything is painted. stops at the first error
import sys,pathlib,time
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; a=sys.argv; bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']); g=b.new_page(viewport={'width':int(a[3]) if len(a)>3 else 1080,'height':int(a[4]) if len(a)>4 else 1080})
    g.on('pageerror',lambda e:(bad.append(1),print('ERR',str(e)[:700],(e.stack or '')[:500]))); L=[]; g.on('console',lambda m:(L.append(m.text[:300]),print('LOG',m.text[:300])) if m.type in('error','warning') and len(L)<4 else None)
    g.goto((R/a[1]).as_uri()+'?fast'); t=time.time(); ok=False
    while time.time()-t<25 and not bad and not ok:
        g.wait_for_timeout(200); ok=g.evaluate('!!(window.__s&&__s.ready&&__s.P.chunks.every(c=>c.born>=1))')
    print(a[1],'pronto' if ok else 'NON PRONTO',round(time.time()-t,1),'s')
    if ok:
        print('pennellate',g.evaluate('__s.P.total'),'steli',g.evaluate('__s.show.stems.n'))
        if len(a)>5: g.evaluate(a[5]); g.wait_for_timeout(900)
        print('pennellate mobili',g.evaluate('__s.show.dy.n'),'bestie',g.evaluate('[].concat(...["liz","crab","herm","hog","tur"].map(k=>__s.show[k]||[])).map(l=>(l.mode||"")+" "+l.x.toFixed(2)+","+l.z.toFixed(2))'))
        g.screenshot(path=str(R/a[2]))
        # a[6]: close-ups, "name:x,y,z,zoom;..." taken with a longer lens
        for c in (a[6].split(';') if len(a)>6 else []):
            n,v=c.split(':'); v=[float(q) for q in v.split(',')]
            g.evaluate("v=>{const P=__s.P;if(!P._v)P._v=P.view.bind(P);const f=()=>{P._v(innerWidth/innerHeight,v[3],0);const q=P.project([v[0],v[1],v[2]]);for(let c=0;c<4;c++){P.VP[4*c]-=q[0]*P.VP[3+4*c];P.VP[1+4*c]-=q[1]*P.VP[3+4*c]}};P.view=f;f()}",v)
            g.wait_for_timeout(250); g.screenshot(path=str((R/a[2]).with_name((R/a[2]).stem+'_'+n+'.png')))
    b.close()
