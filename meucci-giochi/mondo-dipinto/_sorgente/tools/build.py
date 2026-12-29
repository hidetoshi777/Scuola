import pathlib,re,sys
R=pathlib.Path(__file__).resolve().parent.parent
POND=['util.js','shaders.js','paint.js','world.js','sim.js','reeds.js','render.js','scene.js','rare.js','sky.js','stage.js','life.js','fox.js','sound.js']
ETNA=['util.js','shaders.js','paint.js','etna/world.js','sim.js','reeds.js','render.js','scene.js','rare.js','sky.js','etna/stage.js','etna/rare.js','sound.js','etna/sound.js']
PLACE=lambda d:['util.js','shaders.js','paint.js','trees.js',d+'/world.js','sim.js','reeds.js','render.js','scene.js','rare.js','sky.js','place.js','critters.js',d+'/stage.js',d+'/rare.js','sound.js',d+'/sound.js']
CORTILE=['util.js','shaders.js','paint.js','trees.js','cortile/world.js','sim.js','reeds.js','render.js','scene.js','rare.js','sky.js','cortile/stage.js','cortile/rare.js','sound.js','cortile/sound.js']
PAGES={'spiaggia.html':(PLACE('spiaggia'),"La spiaggia all'alba","Una spiaggia di Taormina all'alba, dipinta a pennellate. Passa il dito sulla sabbia per scoprire il nido: le tartarughine escono e corrono al mare; tasto destro, o un tocco e poi trascina, per far tornare la sabbia."),
 'castagneto.html':(PLACE('bosco'),"Il castagneto d'autunno","Un vecchio castagno dell'Etna in autunno, dipinto a pennellate. Passa il dito sulle foglie per scoprire funghi, ricci e un porcospino; tocca i ricci sui rami per farli cadere; tasto destro, o un tocco e poi trascina, per far tornare le foglie."),
 'scogliera.html':(PLACE('scoglio'),"La scogliera di Aci Trezza","Una pozza di marea fra gli scogli di lava di Aci Trezza, dipinta a pennellate. Passa il dito sull'acqua per scoprire granchi, ricci e stelle marine; tasto destro, o un tocco e poi trascina, per far tornare l'acqua."),
 'stagno.html':(POND,'Lo stagno sotto la neve',"Uno stagno d'inverno coperto di neve, dipinto a pennellate. Passa il dito sulla neve per scoprire l'acqua, sulle canne per piegarle; tasto destro, o un tocco e poi trascina, per far tornare la neve."),
 'agrumeto.html':(ETNA,"L'agrumeto sotto la cenere","Un agrumeto ai piedi dell'Etna coperto di cenere, dipinto a pennellate. Passa il dito sulla cenere per scoprire il prato, tocca le arance per farle cadere; tasto destro, o un tocco e poi trascina, per far tornare la cenere."),
 'cortile.html':(CORTILE,"Il cortile di sera","Un cortile siciliano al crepuscolo, dipinto a pennellate. Trascina le persiane verdi per spalancarle e far uscire la luce calda della casa; tasto destro, o un tocco e poi trascina, per richiuderle.")}
for n,(files,title,aria) in PAGES.items():
    if len(sys.argv)>1 and n not in sys.argv[1:]: continue
    if not all((R/'src'/f).exists() for f in files): continue
    js='\n'.join((R/'src'/f).read_text('utf8') for f in files); assert '</script' not in js
    h=(R/'src/page.html').read_text('utf8').replace('/*TITLE*/',title).replace('/*ARIA*/',aria).replace('/*CODE*/',js).replace('/*BANK*/',(R/'src/bank'/n.replace('.html','.js')).read_text('utf8')); (R/n).write_text(h,'utf8'); print(n,len(h)//1024,'KB','esterni:',re.findall(r'(?:src|href)="?https?:[^"> ]+',h))
