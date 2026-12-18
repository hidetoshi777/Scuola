# Scarto medio di colore fra la foto SENZA palette (riferimento) e altre foto, nella fascia del pavimento del molo.
# Uso (dalla cartella delle foto 960x540): python misura_pavimento.py <senza_palette.png> <foto1.png> [<foto2.png> ...]
# 18/12/2026: 5,1 con stone_moon -> 2,5 con stone_twilight.
import sys
from PIL import Image
box=(0,452,960,540)
def px(f): return list(Image.open(f).convert('RGB').crop(box).get_flattened_data())
ref=px(sys.argv[1])
for f in sys.argv[2:]:
    p=px(f); d=sum(abs(a-b) for x,y in zip(ref,p) for a,b in zip(x,y))/len(ref)/3
    print(f'{f}: scarto medio dal pavimento senza palette = {d:.2f}')
