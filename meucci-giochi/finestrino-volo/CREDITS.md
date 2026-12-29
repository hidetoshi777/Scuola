# Credits — Finestrino di volo

Questo file raccoglie i crediti di shader, riferimenti visivi e tecniche adattati nel progetto.

## Ispirazione concettuale
- Post originale di [@AadiChowdhury7](https://x.com/AadiChowdhury7/status/2137496493011689678) — analisi basata sul video pubblico; geometrie, icone e shader sono realizzati da zero.

## Librerie runtime e build
- [Three.js](https://threejs.org/) (`0.187.0`, licenza MIT)
- [Vite](https://vite.dev/) (`6.4.6`, licenza MIT)

## Funzioni adattate da `gokayfem/glsl-studies` (licenza MIT)
Fonte locale: `G:\Progetti_Giochi\_vendor\glsl-studies` — Copyright (c) 2026 Gökay Aydoğan.

- **Fase 3 — Spazio colore Oklab** (`src/flight/timeline.js`):
  - `linearSrgbToOklab`, `oklabToLinearSrgb`, `mixOklab` adattati da `showcases/color/fn-235-mixOklab.glsl` (matrici Oklab di Björn Ottosson, MIT / Public Domain).
- **Fase 3 — Cielo e disco solare** (`src/shaders/sky.frag`):
  - Logica di gradiente atmosferico e lobi solari adattata da `showcases/atmosphere/fn-270-simpleSky.glsl`.
  - Funzione `sunDisk` con oscuramento al bordo (Neckel 1996) adattata da `showcases/atmosphere/fn-271-sunDisk.glsl`.
- **Fase 3 — Nebbia atmosferica in quota** (`src/shaders/terrain.frag`):
  - Funzione `heightFog` adattata da `showcases/volume/fn-253-heightFog.glsl`.
- **Fase 3 — Nuvole e creste montane** (`src/shaders/clouds.frag`, `src/shaders/terrain.frag`):
  - Funzione di scattering Henyey-Greenstein `phaseHG` adattata da `volumes/animated/01_backlit_cumulus.glsl`.
  - Logica multifrattale di creste arrotondate (`mountainCrag`) e mare di nuvole da inversione termica ispirata a `terrain/lib/51_cloud_inversion_fir_islands.glsl`.
- **Fase 4 — Conversione colore** (`src/shaders/dither.frag`):
  - `linearToSrgb` esatto adattato da `showcases/color/fn-230-linearToSrgb.glsl`.
- **Fase 6 — Asfalto bagnato, creste e aurora** (`src/shaders/terrain.frag`, `src/shaders/sky.frag`):
  - Aggregato asfalto e pozzanghere Fresnel ispirati a `urban/lib/01_asphalt_aggregate_and_tar_crack.glsl` e `urban/lib/04_wet_asphalt_puddle_and_oil_slick.glsl`.
  - Ombreggiatura creste innevate ispirata a `terrain/lib/28_corniced_ridge.glsl`.
  - Tende aurorali piegate verde-viola adattate da `volumes/animated/13_auroral_curtain.glsl`.
- **Fase 7 — Pioggia rifrangente sul vetro** (`src/shaders/windowFrame.frag`):
  - Funzioni di gocce statiche, scorrimento a scatti e rifrazione lente adattate da `wear/lib/09_rain_cleaned_tracks_through_dust.glsl` (senza polvere/sedimenti).

## Riferimenti locali per dither, palette e direzione artistica
- **Fase 4 — Dither Bayer 4×4** (`src/shaders/dither.frag`): matrice e criteri di ancoraggio ai pixel da `pixelcore` (`assets/engine/paint/dither.js`).
- **Fase 4 — Palette notturna**: ispirata alla coppia **Natural Indigo + Blaze Orange** di AlexCristache (raccolta locale `palette-colori`).
- `world-taste` (`SKILL world-taste`) — guida artistica e compositiva (`references/gallery.md`, `references/systems.md`).

## Dati di volo e meteo in tempo reale (opzionali)
- **[adsb.lol](https://adsb.lol/)** — feed ADS-B comunitario per posizione, quota, velocità e prua dei voli reali (instradato via proxy Vite in sviluppo e Netlify Function in produzione).
- **[adsbdb.com](https://www.adsbdb.com/)** — lookup gratuito compagnia/origine/destinazione da callsign (chiamato direttamente da browser con cache in memoria).
- **[Open-Meteo](https://open-meteo.com/)** — dati meteo correnti (copertura nuvolosa, pioggia, temperatura e codice WMO), licenza CC BY 4.0.
