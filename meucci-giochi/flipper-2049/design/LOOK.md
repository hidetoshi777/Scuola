# LOOK.md — NEON 2049 Pinball

Obiettivi visivi e numerici verificabili (target: `design/target_look.png`).

## 1. Inquadratura e Scala
- **Desktop (`1440×900`, DPR 2)**:
  - Il mobile del flipper è inquadrato leggermente di 3/4 frontale (si vede il fianco scuro con nervature in ottone, testata completa e parte alta delle gambe anteriori) e occupa **30%–40% della larghezza totale** (`52%–66%` dello spazio centrale aperto tra i pannelli) e **88%–95% dell'altezza** viewport senza tagliare testata né staffe inferiori.
  - Testata visibile nella parte alta con margine dal bordo superiore (`>= 3%`) e insegna `NEON 2049` nitida; sportello gettoniera e parte alta delle gambe anteriori visibili in basso.
  - Pannelli laterali `dark-glass` traslucidi (`<= 21%` di larghezza ciascuno), leggibili senza invadere il mobile.
- **Mobile (`390×844`, DPR 2)**:
  - Tavolo intero leggibile al centro, HUD superiore compatto (`<= 14%` altezza), controlli touch (flipper SX/DX, spinta, lancio) in basso senza sovrapporsi ai flipper o al grembiule.

## 2. Atmosfera, Sfondo e Contrasto
- **Sfondo (`backdrop_2049.webp`)**: interno brutalista notturno con vetrate bagnate e skyline sfocato; **luminanza media bassa (`< 0.18`)** e centro libero così il mobile stacca con contrasto netto.
- **Piano di gioco**: base laccata ossidiana/ardesia molto scura (`luminanza base < 0.12`), `clearcoat: 0.96`, `clearcoatRoughness: 0.05` perché rifletta tubi neon, flasher e pallina cromata.

## 3. Luci Neon, Flasher & Bloom
- **RectAreaLight reali**: tubo **ambra polvere** sul lato sinistro (`~#ff9338`), tubo **ciano pioggia** sul lato destro (`~#28d8ff`), barra **oro caldo** su testata/monolite, accento **magenta** inferiore. Le strisce luminose devono riflettersi visibilmente sulla lacca del piano e sui binari cromati.
- **Luce ambiente contenuta** (`Hemisphere <= 0.18`, `Directional key <= 0.50`) così gli inserti e i flasher comandano la scena.
- **Bloom selettivo (`UnrealBloomPass`)**: `threshold >= 1.08`, `strength 0.34–0.38`, `radius 0.38–0.42`. Solo i tubi neon, gli inserti accesi e i flasher devono fiorire — zero aloni fangosi su ottone, ardesia o testo HUD.
- **Voltage sag & flasher**: sugli impatti ad alta energia (bumper, slingshot, ramp shot, scoop) i flasher lampeggiano brevemente e la GI flette leggermente.

## 4. Qualità Hardware 3D (Zero primitive `BoxGeometry`)
- **Unica fonte di verità**: tutti i muri, colonnine, rampe wireform, bumper, flipper, dropper, Spinner Car e Monolite Wallace sono modellati in Blender da `src/layout.json` ed esportati in `.glb` con smussi reali e bake AO Cycles GPU.
- **Piano PBR 2K (`1600×3200`)**: albedo, normal tangent-space (incavi inserti + grana spazzolata), roughness map differenziata, emissive map, insert mask — grafica integrata senza frecce o scritte di sistema incollati in modo grezzo.
