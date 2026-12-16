# Run & Gun - Livello 4 «IL FARO» (Godot 4.7)

Un livello nuovo, non una copia dei tre di `run_gun/`: diga del porto di notte, in tempesta, con un relitto di
cargo sullo sfondo e il faro in fondo. Le figure (eroina, soldato, drone) sono quelle di pixelcore,
esportate con le normali e illuminate da Godot.

## Giocare
- `GIOCA.bat` apre il gioco; `GIOCA.bat demo` lo fa giocare da solo.
- Frecce/WASD per muoversi, Z/Spazio/K per saltare, X/J per sparare, C/Shift per mirare da fermi, P/Esc per la pausa, F per lo schermo intero.
  Col pad: A salta, X/B/RB/RT sparano, LB/LT mirano da fermi, Start mette in pausa.
- Giù da fermi = in ginocchio (i colpi dei soldati passano sopra, **e l'onda non ti porta via**). Giù correndo = scivolata.
- Ogni 7,5 s arriva un'onda da destra (avviso «ARRIVA L'ONDA!» 2 s prima): in piedi ti scaraventa indietro,
  le casse finiscono in mare.

## Cosa fa Godot che pixelcore non faceva
- Il fascio del faro che ruota e proietta ombre vere (LightOccluder2D) di eroina, soldati e container.
- Casse con fisica vera (RigidBody2D): si spingono, si colpiscono, cadono in mare.
- Glow HDR, particelle (pioggia, spruzzi, fumo), lampi con tuono ritardato, vibrazione del pad.
- Riflessi sul bagnato (`shaders/riflesso.gdshader`): la cresta della diga e l'acqua delle brecce specchiano lo
  schermo già disegnato, con increspature di un pixel e pozze più lucide; le luci forti si riflettono di più.
- Pioggia che si infrange davvero: le gocce si fermano sulle sagome che fanno ombra (diga, container, casse,
  eroina, soldati) e lanciano due schizzi, che a loro volta ricadono sulla superficie.
- Sciarpa con la fisica (`scripts/scarf.gd`): catena agganciata al nodo del collo di ogni posa, spinta da corsa,
  vento della tempesta e raffiche, frusta su atterraggi, colpi e onda.
- Onda d'urto delle esplosioni (`shaders/onda_urto.gdshader`): anello che deforma la scena. `-- --boom` per provarla.
- Movie Maker: il video si registra fotogramma per fotogramma, senza scatti.

## Rigenerare i pezzi
1. Figure: aprire `sprites_src/index.html` (servito da G:/Progetti_Giochi), salvare i fogli in `sprites_src/out/`,
   poi `python tools/estrai_sprite.py` → `godot/assets/sprites/` (verde delle normali invertito: pixelcore ha y in giù).
2. Livello: `node sprites_src/faro.mjs godot/assets/livello` (cuoce le immagini in node, senza browser).
   `tools/genera_base.sh` rigenera `base_rungun.mjs` da `run_gun/main.js`.
3. Dopo ogni PNG cambiato: `godot --headless --path godot --import` (avviare il gioco non reimporta).

## Video
`godot --path godot --write-movie clips/frames/f.png --fixed-fps 60 --quit-after 3000 -- --demo`,
poi ffmpeg con `scale=1920:1080:flags=neighbor` (ingrandimento ×4 senza sfumare). Risultato: `clips/faro.mp4`.
