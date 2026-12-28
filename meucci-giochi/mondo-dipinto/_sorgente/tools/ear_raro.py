# ear_raro.py page : loudness every two seconds with and without the rare visitor, no hand, rendered offline
import sys,pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; page=sys.argv[1]
MK={'stagno':'new Fox(s)','agrumeto':'new Fountain()','scogliera':'new Pod()','castagneto':'new Cat(s)','spiaggia':'new Mother(s)'}[page.split('.')[0]]
def run(b,on):
    g=b.new_page(viewport={'width':400,'height':300}); g.on('pageerror',lambda e:print('ERR',str(e)[:400])); g.goto((R/page).as_uri()+'?fast'); g.wait_for_function('window.__s&&__s.ready',timeout=40000)
    return g.evaluate("""async on=>{const s=__s.show,st=s.step.bind(s);s.step=()=>{};s.rareIn=1e9;const T=40,sr=32000,c=new OfflineAudioContext(2,T*sr,sr),snd=newSound(c,c.destination);await snd.loaded;const n={};
      for(let i=0;i<T*60;i++){const t=i/60;if(on&&i===240)s.visit(()=>MK);st(1/60,null,{live:1});const q=s.heard({hand:false,speed:0});for(const e of q.ev||[])if(i>240){const k=typeof e==='string'?e:e[0];n[k]=(n[k]||0)+1}if(q.hand===undefined)q.hand=false;if(q.speed===undefined)q.speed=0;snd.at(t+.012,q)}
      const B=await c.startRendering(),L=B.getChannelData(0),o=[];let pk=0;for(let u=0;u<T;u+=2){let m=0;for(let i=u*sr;i<(u+2)*sr;i++){m+=L[i]*L[i];pk=Math.max(pk,Math.abs(L[i]))}o.push((10*Math.log10(m/(2*sr))).toFixed(0))}return o.join(' ')+' | picco '+(20*Math.log10(pk)).toFixed(1)+' dB '+JSON.stringify(n)}""".replace('MK',MK),on)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']); print(page,'\n  senza',run(b,0),'\n  con  ',run(b,1)); b.close()
