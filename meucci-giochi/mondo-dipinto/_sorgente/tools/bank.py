# bank.py : the sounds of the five places. earshot computes the takes (from its own learned recordings, no file is downloaded),
# this script turns them into loops without a seam and into small groups of single sounds, and writes src/bank/<page>.js
#   python tools/bank.py takes   render the takes with earshot into suoni/ (only the missing ones)
#   python tools/bank.py         build the banks (needs numpy + soundfile: earshot's own python has them)
import sys,pathlib,subprocess,base64,json
from concurrent.futures import ThreadPoolExecutor
R=pathlib.Path(__file__).resolve().parent.parent; T=R/'suoni'; E='G:/Progetti_Giochi/_vendor/earshot/.venv/Scripts/earshot.exe'
TAKES={'w_sand':('waves/sand',1,40),'w_peb':('waves/pebbles',1,40),'w_rock':('waves/rocks',1,40),'w_trees':('wind/trees',1,20),'w_forest':('forest/morning',1,30),'w_open':('wind/open',1,20),'w_brook':('stream/brook',1,20),
 'robin':('chirp/robin',5,0),'bee':('bee/buzz',3,0),'drop':('drip/drop',2,0),'dbub':('drip/bubble',3,0),'plop':('water/plop',2,0),'bub':('bubble/rise',3,0),'ice':('ice/crack',4,0),'pow':('step/powder',8,0),'leaf':('step/leaves',8,0),
 'peb':('step/pebbles',8,0),'thud':('apple/drop',4,0),'twig':('twigs/snap',4,0),'wing':('wings/flap',3,0),'far':('explosion/far',2,0),'thun':('thunder/distant',2,0),'spl':('splash/small',4,0),'broom':('broom/sweep',4,0),'rub':('hands/rub',3,0),'grass':('step/grass',8,0)}
def take(n):
    i,k,d=TAKES[n]
    if list(T.glob(n+'_*.wav')) or (T/(n+'.wav')).exists(): return n+' gia fatto'
    r=subprocess.run([E,'make',i.replace('/',' '),'--sound',i,'--mono','-o',str(T/(n+'.wav'))]+(['--n',str(k),'--events','1'] if not d else ['--dur',str(d)]),capture_output=True,text=True,encoding='utf8'); L=[l for l in r.stdout.splitlines() if '.wav:' in l]
    return n+': '+' | '.join('clean' if 'clean' in l else l[-90:] for l in L)+(r.stderr[-200:] if r.returncode else '')
if sys.argv[1:]==['takes']:
    T.mkdir(exist_ok=True)
    with ThreadPoolExecutor(4) as x: [print(l) for l in x.map(take,TAKES)]
    sys.exit()
import numpy as np, soundfile as sf
SR=32000; rng=np.random.default_rng(11)
def rd(f):
    x,sr=sf.read(f); x=x.mean(1) if x.ndim>1 else x
    n=int(round(len(x)*SR/sr)); X=np.fft.rfft(x)[:n//2+1]; Y=np.zeros(n//2+1,complex); Y[:len(X)]=X
    f=np.fft.rfftfreq(n,1/SR); Y*=np.clip((15600-f)/1200,0,1); return np.fft.irfft(Y,n)*SR/sr
def takes(n): return [rd(f) for f in sorted(T.glob(n+'_*.wav'))] or [rd(T/(n+'.wav'))]
def env(x,s):                                                       # slow loudness, wrapped round the loop
    f=np.fft.rfftfreq(len(x),1/SR); return np.sqrt(np.maximum(np.fft.irfft(np.fft.rfft(x*x)*np.exp(-2*(np.pi*f*s)**2),len(x)),1e-12))
def flat(x,s,k): e=env(x,s); return x*(np.median(e)/e)**k          # k=1: level taken away, the picture will give it back
def band(x,lo,hi=1e9):
    f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(np.fft.rfft(x)/np.sqrt(1+(lo/np.maximum(f,1))**6)/np.sqrt(1+(f/hi)**6),len(x))
def wrap(x,n,o=0):                                                  # a stretch of n seconds closed on itself (equal power over 1.5 s)
    n=int(n*SR); q=int(1.5*SR); x=np.roll(x,-int(o*SR)); assert len(x)>=n+q; y=x[:n].copy(); k=np.linspace(0,1,q); y[:q]=y[:q]*np.sqrt(k)+x[n:n+q]*np.sqrt(1-k); return y
def rubbed(names,n,rate,g=(.10,.26)):                              # a hand moving through the stuff: many short pieces of real steps, laid in a ring
    n=int(n*SR); y=np.zeros(n); src=[t for m in names for t in takes(m)]; src=[t/np.sqrt((t**2).mean()) for t in src]
    for _ in range(int(n/SR*rate)):
        t=src[rng.integers(len(src))]; l=int(rng.uniform(*g)*SR); l=min(l,len(t)-2); e=np.abs(t); c=np.cumsum(e); p=int(np.searchsorted(c,rng.random()*c[-1]))-l//2; p=max(0,min(len(t)-l,p))
        w=np.hanning(l)**.6; v=np.interp(np.arange(l)*rng.uniform(.9,1.12),np.arange(l),t[p:p+l],right=0)*w*10**(-rng.random()*9/20); y[(np.arange(l)+rng.integers(n))%n]+=v
    return flat(y,.35,.6)
def rms(x,v=.1): x=x-x.mean(); x=x*v/np.sqrt((x**2).mean()); return np.tanh(x/.9)*.9
def mp3(x,kb):
    r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',f'{kb}k','-f','mp3','-'],input=x.astype('<f4').tobytes(),capture_output=True); assert not r.returncode,r.stderr; return base64.b64encode(r.stdout).decode()
P=.25
def loop(x,kb=40): x=rms(x); p=int(P*SR); return dict(b=mp3(np.concatenate([x[-p:],x,x[:p]]),kb),l=[P,round(len(x)/SR,6)])
def shots(*c,kb=48,cut=9,lo=70):                                    # single sounds one after the other, each with silence around it
    out=[];s=[];t=0
    for n in c:
        for x in (takes(n) if isinstance(n,str) else n):
            x=band(np.concatenate([x,np.zeros(SR//4)]),lo)[:-SR//4]; a=np.abs(x); on=int(np.argmax(a>a.max()*.03)); on=max(0,on-int(.006*SR)); x=x[on:on+int(cut*SR)].copy(); a=np.abs(x); en=len(a)-int(np.argmax(a[::-1]>a.max()*.012)); x=x[:en].copy()
            k=min(len(x)//3,int(.12*SR)); x[-k:]*=np.linspace(1,0,k)**1.5; x[:96]*=np.linspace(0,1,96); x*=.85/np.abs(x).max(); pad=np.zeros(int(.09*SR)); out+=[pad,x,pad]; s.append([round(t+.085,4),round(len(x)/SR+.06,4)]); t+=(len(x)+2*len(pad))/SR
    return dict(b=mp3(np.concatenate(out),kb),s=s)
W=lambda n:takes(n)[0]
open_=lambda:flat(wrap(W('w_open'),15,2),.9,.55); trees=lambda:flat(wrap(W('w_trees'),15,3),1.2,.55); birds=lambda:wrap(W('w_forest'),22)
drops=lambda:shots('drop','dbub')
B=dict(
 stagno=lambda:dict(wind=loop(open_()),hand=loop(rubbed(['pow'],7,16)),reed=loop(rubbed(['grass','leaf'],5,9),40),robin=shots('robin',lo=1500),drop=drops(),bub=shots('bub'),plop=shots('plop'),ice=shots('ice',lo=120),pad=shots('pow',cut=.7),wing=shots('wing',cut=1.3,lo=140)),
 agrumeto=lambda:dict(wind=loop(trees()),hand=loop(rubbed(['peb'],7,15)),leaf=loop(rubbed(['grass','leaf'],5,9),40),birds=loop(birds()),bee=shots('bee',lo=110),thud=shots('thud'),twig=shots('twig',cut=.4),far=shots('far',cut=3.5,lo=45),thun=shots('thun',lo=45)),
 scogliera=lambda:dict(sea=loop(wrap(W('w_rock'),24,1)),surf=loop(flat(wrap(W('w_sand'),12,22),.5,1)),hand=loop(flat(wrap(W('w_brook'),10),.5,.7)),drop=drops(),plop=shots('plop'),spl=shots('spl')),
 castagneto=lambda:dict(wind=loop(trees()),hand=loop(rubbed(['leaf'],8,13)),birds=loop(birds()),leaf=shots('leaf'),thud=shots('thud'),twig=shots('twig',cut=.4)),
 spiaggia=lambda:dict(surf=loop(flat(wrap(W('w_sand'),14,22),.5,1)),fizz=loop(band(flat(wrap(W('w_peb'),12,26),.4,1),900)),sea=loop(wrap(W('w_rock'),20,1),40),hand=loop(rubbed(['broom','rub'],7,12,(.16,.40))),drop=drops(),plop=shots('plop')),
 cortile=lambda:dict(wind=loop(trees()),twig=shots('twig',cut=.4),thud=shots('thud'),wing=shots('wing',cut=1.3,lo=140)))
def do(k):
    d=B[k](); t='const BANK='+json.dumps(d,separators=(',',':'))+';'; (R/'src/bank').mkdir(exist_ok=True); (R/'src/bank'/(k+'.js')).write_text(t,'utf8')
    return k+f' {len(t)//1024} KB  '+' '.join(f'{n}:{len(v["b"])//1024}' for n,v in d.items())
if __name__=='__main__':
    for k in(sys.argv[1:] or B): print(do(k))
