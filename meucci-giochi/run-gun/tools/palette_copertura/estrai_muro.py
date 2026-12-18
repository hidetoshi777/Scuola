# Estrae i pixel del muro di mattoni (un pixel ogni 2 = risoluzione del gioco) dalla foto SENZA palette,
# per misura_muro.mjs. Uso: python estrai_muro.py <senza_palette.png>  -> muro_prima.txt accanto a questo file.
import sys, pathlib
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB')
px=[im.getpixel((x,y)) for y in range(256,440,2) for x in range(224,578,2)]
(pathlib.Path(__file__).parent/'muro_prima.txt').write_text('\n'.join('%d %d %d'%p for p in px))
print(len(px), 'pixel')
