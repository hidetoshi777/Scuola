# Costruisce isole.html unendo i moduli di src/isole/ e le sei pagine gia costruite
import json, pathlib, re

R = pathlib.Path(__file__).resolve().parent.parent

Q = [
    ('stagno.html', 'Lo stagno sotto la neve'),
    ('agrumeto.html', 'L’agrumeto sotto la cenere'),
    ('scogliera.html', 'La scogliera sotto l’onda'),
    ('castagneto.html', 'Il castagneto sotto le foglie'),
    ('spiaggia.html', 'La spiaggia all’alba'),
    ('cortile.html', 'Il cortile di sera'),
]

missing = [n for n, _ in Q if not (R / n).exists()]
if missing:
    raise FileNotFoundError(f'Mancano i quadri costruiti: {missing}')

code_files = [
    'src/util.js',
    'src/isole/shaders_isole.js',
    'src/isole/points.js',
    'src/isole/stage.js',
    'src/isole/sound_isole.js',
    'src/isole/flow.js',
    'src/isole/ui.js',
]
js = '\n'.join((R / f).read_text('utf8') for f in code_files)
assert '</script' not in js, 'Trovato </script nel codice JS'

pages = [(R / n).read_text('utf8') for n, _ in Q]
titles = [t for _, t in Q]
data = (
    'const PAGES='
    + json.dumps(pages, ensure_ascii=False).replace('</', '<\\/')
    + ';\nconst TITLES='
    + json.dumps(titles, ensure_ascii=False)
    + ';'
)

tpl = (R / 'src/isole.html').read_text('utf8')
out = tpl.replace('/*CODE*/', js).replace('/*DATA*/', data)

# Controllo assenza risorse esterne nel file finale
externals = re.findall(r'(?:src|href)=["\']?https?:[^"\'> ]+', out)
if externals:
    print('ATTENZIONE risorse esterne trovate:', externals)

(R / 'isole.html').write_text(out, 'utf8')
print('isole.html', len(out) // 1024, 'KB', 'esterni:', externals)
