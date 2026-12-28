# ear.py : render the grove's sound offline for a scripted 24 s and report level and brightness of each moment
import pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent
js='\n'.join((R/'src'/f).read_text('utf8') for f in['util.js','sound.js','etna/sound.js'])
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True); g=b.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:300])); g.set_content('<p>'); g.add_script_tag(content=js+"\nwindow.GS=GroveSound;")
    r=g.evaluate("""async()=>{const T=24,sr=44100,c=new OfflineAudioContext(2,T*sr,sr),s=new GS(c,c.destination),z={speed:0,open:0,up:0,wind:0,shake:0,hand:false,rum:0,fall:0,hit:2.5};
      for(let i=0;i<T*60;i++){const t=i/60,q={...z};if(t>5&&t<9){q.hand=true;q.speed=3;q.up=(t-5)/4}if(t>=9&&t<15)q.up=1;if(i===600)q.snap=1;if(i===630)q.thud=1;if(i===720)q.dash=1;if(t>13&&t<13.6)q.shake=.7;if(i===900)q.puff=1;if(t>=15&&t<17){q.rum=1;q.up=1}if(t>=16.3&&t<19){q.fall=1;q.wind=.4;q.up=Math.max(0,1-(t-16.3)/2)}s.at(t+.012,q)}
      const B=await c.startRendering(),L=B.getChannelData(0),out={};for(const[n,a,e]of[['quiete',1,5],['mano',5.5,9],['prato aperto',9.2,10],['arancia cade',10,11],['ramarro',12,12.5],['chioma',13.1,13.7],['Etna',15,16.3],['cenere che cade',17,19],['di nuovo quiete',20,24]]){let m=0,k=0,d=0,n0=e*sr-a*sr;for(let i=a*sr|0;i<e*sr;i++){m+=L[i]*L[i];k=Math.max(k,Math.abs(L[i]));d+=(L[i]-L[i-1])**2}out[n]=(20*Math.log10(Math.sqrt(m/n0))).toFixed(1)+' dB, picco '+(20*Math.log10(k)).toFixed(1)+', centro '+(Math.sqrt(d/m)*sr/6.283|0)+' Hz'}return out}""")
    for k,v in r.items(): print(f'{k:18s}',v)
    b.close()
