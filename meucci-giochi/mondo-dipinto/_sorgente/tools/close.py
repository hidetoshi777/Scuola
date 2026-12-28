# close.py : open the meadow, then close pictures (3x) of the lizards and the butterflies, in a short sequence
import pathlib,time
from playwright.sync_api import sync_playwright
from PIL import Image
import io
R=pathlib.Path(__file__).resolve().parent.parent; W=R/'work'
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']); g=b.new_page(viewport={'width':1100,'height':1000},device_scale_factor=2); bad=[]
    g.on('pageerror',lambda e:(bad.append(1),print('ERR',str(e)[:600],(e.stack or '')[:400])))
    g.goto((R/'agrumeto.html').as_uri()+'?fast'); t=time.time()
    while time.time()-t<25 and not bad and not g.evaluate('!!(window.__s&&__s.ready&&__s.P.chunks.every(c=>c.born>=1))'): g.wait_for_timeout(200)
    adv=lambda n:g.evaluate("n=>{const s=__s.show;for(let i=0;i<n;i++)s.step(1/60,null,{live:1})}",n)
    g.evaluate("(()=>{const s=__s.show,S=s.snow;s.wait=9999;S.touched=true;for(let k=0;k<S.n;k++){S.h[k]*=1-S.can[k];S.w[k]=1}})()"); adv(260)
    # freeze the page's own clock: only adv moves the world
    g.evaluate("__s.show.step0=__s.show.step;0")
    def crop(js,s,n):
        q=g.evaluate("([j,s])=>{const o=eval(j),n=__s.P.project(o),m=__s.P.project([o[0]+s,o[1],o[2]]);const x=(n[0]+1)/2*innerWidth,y=(1-n[1])/2*innerHeight;return[x,y,(m[0]+1)/2*innerWidth-x]}",[js,s])
        im=Image.open(io.BytesIO(g.screenshot(clip={'x':max(0,q[0]-q[2]),'y':max(0,q[1]-q[2]*.75),'width':q[2]*2,'height':q[2]*1.5}))).convert('RGB'); return im.resize((480,360),Image.LANCZOS)
    L=[];
    for i in range(6): L.append(crop('(l=>[l.x,ground(l.x,l.z)+.1,l.z])(__s.show.liz[0])',.75,i)); print(g.evaluate('__s.show.liz.map(l=>[l.mode,l.x.toFixed(2),l.z.toFixed(2),l.v.toFixed(2)].join(" "))+" "+__s.show.moth.map(m=>[m.on,m.fl,...m.p.map(v=>v.toFixed(2))].join(" "))')); g.wait_for_timeout(120)
    adv(420)
    for i in range(3): L.append(crop('(l=>[l.x,ground(l.x,l.z)+.1,l.z])(__s.show.liz[1])',.75,i)); g.wait_for_timeout(200)
    for i in range(3): L.append(crop('__s.show.moth[0].p.slice()',.4,i)); g.wait_for_timeout(150)
    o=Image.new('RGB',(480*3,360*4))
    for i,c in enumerate(L): o.paste(c,(i%3*480,i//3*360))
    o.save(W/'close.png'); b.close()
