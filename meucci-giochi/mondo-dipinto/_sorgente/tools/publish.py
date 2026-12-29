# publish.py cartella : the version for Giochi del Meucci (index.html, isole.html, copertina.jpg, _sorgente). run after build.py, build_isole.py and build_start.py
import sys,pathlib,shutil
from PIL import Image,ImageChops,ImageFilter
R=pathlib.Path(__file__).resolve().parent.parent; D=pathlib.Path(sys.argv[1]); assert D.name=='mondo-dipinto'; D.mkdir(exist_ok=True)
h=(R/'quadri.html').read_text('utf8')
def r(a,b):
    global h; assert h.count(a)>=1,a; h=h.replace(a,b,1)
T='Sei quadri a pennellate da cambiare con un dito: neve, cenere, acqua, foglie, sabbia e persiane di sera.'; U='https://hidetoshi777.github.io/Scuola/meucci-giochi/mondo-dipinto/'
r('<title>Mondo dipinto</title>',f'<title>Mondo dipinto</title><meta name="robots" content="noindex, nofollow"><meta name="description" content="{T}"><meta property="og:title" content="Mondo dipinto · Giochi del Meucci"><meta property="og:description" content="{T}"><meta property="og:image" content="{U}copertina.jpg"><link rel="icon" href="../../favicon.svg" type="image/svg+xml">')
r('</style>','@media(orientation:landscape){main{gap:.8vh min(3vw,44px)!important}button.q{width:min(29vw,46vh,560px)!important}}.piede{flex-basis:100%;text-align:center;font-size:15px;line-height:1.5;color:#625c70}.piede a{color:inherit;padding:10px 0;text-underline-offset:4px}</style>')
r('</main>','<div class="piede"><a href="../">Giochi del Meucci</a> · Realizzato dal Prof. Rossano Bella</div></main>')
(D/'index.html').write_text(h,'utf8',newline='\n')
hi=(R/'isole.html').read_text('utf8')
assert hi.count('<title>Mondo dipinto — Isole</title>')==1,'title isole.html'
hi=hi.replace('<title>Mondo dipinto — Isole</title>','<title>Mondo dipinto — Isole</title><meta name="robots" content="noindex, nofollow"><link rel="icon" href="../../favicon.svg" type="image/svg+xml">',1)
(D/'isole.html').write_text(hi,'utf8',newline='\n')
C=Image.new('RGB',(1200,900),(241,234,219))
for n,x,y,w in(('stagno',-20,-15,430),('agrumeto',385,-15,430),('scogliera',790,-15,430),('castagneto',-20,440,430),('spiaggia',385,440,430),('cortile',790,440,430)):
    i=Image.open(R/f'src/miniature/{n}.png').convert('RGB').resize((w,w),Image.LANCZOS); L=Image.new('RGB',C.size,(241,234,219)); L.paste(i,(x,y))
    m=ImageChops.difference(L,Image.new('RGB',C.size,(241,234,219))).convert('L').point(lambda v:255 if v>14 else 0).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9)); C.paste(L,(0,0),m)
C.save(D/'copertina.jpg',quality=88,optimize=True,progressive=True)
S=D/'_sorgente'; shutil.rmtree(S) if S.exists() else None; S.mkdir()
shutil.copytree(R/'src',S/'src'); (S/'tools').mkdir()
for f in sorted((R/'tools').iterdir()):
    if f.is_file() and f.name not in('film.py','film.sh','mux.sh','join.py'): shutil.copy2(f,S/'tools')
shutil.copy2(R/'LEGGIMI.md',S); print(sum(f.stat().st_size for f in D.rglob('*') if f.is_file())//1024,'KB')
