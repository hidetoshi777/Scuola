# raro.py page desk|phone|phone_land : the rare visitor. it comes by itself with #raro, what it costs, how long it stays, that it leaves from a hand, that it does not mind the ground being cleared
import sys,pathlib,time
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; page,m=sys.argv[1:3]; ph=m!='desk'; V={'desk':(1280,800),'phone':(390,844),'phone_land':(844,390)}[m]; T0=page[:3]
MK={'stagno':'new Fox(s)','agrumeto':'new Fountain()','scogliera':'new Pod()','castagneto':'new Cat(s)','spiaggia':'new Mother(s)'}[page.split('.')[0]]
JS="""()=>{const s=__s.show,st=s.step.bind(s);s.step=()=>{};const out=[],fin=()=>{s.compose&&s.compose();const D=s.dy;let b=0;for(let i=0;i<D.n;i++)for(let d=0;d<9;d++)if(!isFinite(D.f[i*FL+d]))b++;return b};
 const run=(n,h,stop)=>{let bad=0,mx=0,k=0;for(;k<n;k++){const at=h(k);st(1/60,at,at?{live:1,at,ray:s.P0&&0}:{live:1});if(k%30===0){bad+=fin();mx=Math.max(mx,s.dy.n)}if(stop&&!s.guest)break}return[k/60,bad,mx]};
 while(s.guest)st(1/60,null,{live:1});run(60*70,()=>null);s.rareIn=1e9;while(s.guest)st(1/60,null,{live:1});const mk=()=>s.visit(()=>MK);
 mk();let r=run(60*90,()=>null,1);out.push('visita '+r[0].toFixed(1)+' s, andata via '+!s.guest+', non finiti '+r[1]+', tratti mobili '+r[2]);
 run(600,()=>null);const g=mk();run(330,()=>null);r=run(60*60,()=>{const q=s.guest;const b=q&&(q.x!==undefined?q:(q.d&&q.d[0])||null);return b&&isFinite(b.x)?[b.x,b.z]:[.2,-.6]},1);out.push('mano addosso: via in '+r[0].toFixed(1)+' s '+!s.guest+' non finiti '+r[1]);
 run(1200,()=>null);mk();const H=[...Array(260)].map((_,i)=>[-2.9+3.6*(i%52)/52,-.5+.55*(i/52|0)]);r=run(1040,k=>H[k>>2]);const o=s.openv;const r2=run(60*75,()=>null);out.push('terreno pulito insieme: aperto '+o.toFixed(2)+', poi '+s.openv.toFixed(2)+', ospite '+!!s.guest+' non finiti '+(r[1]+r2[1]));return out.join('\\n   ')}""".replace('MK',MK)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']); c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=3 if ph else 1,is_mobile=ph,has_touch=ph,offline=True); g=c.new_page(); g.on('pageerror',lambda e:print(m,'ERR',str(e)[:400],(e.stack or '')[:300]))
    if ph: c.new_cdp_session(g).send('Emulation.setCPUThrottlingRate',{'rate':2})
    g.goto((R/page).as_uri()+'?fast#raro'); g.wait_for_function('window.__s&&__s.ready&&__s.P.chunks.every(c=>c.born>=1)',timeout=40000); t=time.time()
    P=lambda n:print(m,n,g.evaluate("(()=>{const a=__s.ms.slice(-90),s=k=>a.map(x=>x[k]).sort((p,q)=>p-q);const e=s(0),c=s(1);__s.ms.length=0;const f=(v,q)=>v[v.length*q|0].toFixed(1);return'ms p50 '+f(e,.5)+' p95 '+f(e,.95)+' | cpu '+f(c,.5)+' '+f(c,.95)})()"))
    g.wait_for_timeout(2500); P('senza')
    try: g.wait_for_function('!!__s.show.guest',timeout=15000)
    except Exception: print(m,'NON VENUTO',g.evaluate('[__s.show.rareIn,__s.show.since,__s.show.openv]'))
    print(m,page,'venuto dopo',round(time.time()-t,1),'s')
    for i in range(3): g.wait_for_timeout(3000); g.screenshot(path=str(R/f'work/ra_{T0}_{m}_{i}.png')); i==0 and g.evaluate('__s.ms.length=0')
    P('con'); t=time.time(); print(m,g.evaluate(JS),round(time.time()-t,1),'s'); b.close()
