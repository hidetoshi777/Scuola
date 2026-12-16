#!/bin/sh
# Rigenera sprites_src/base_rungun.mjs: run_gun/main.js fino a makeEnv (riga 856), con i percorsi sistemati e gli export.
# Se main.js cambia, controllare che la riga 856 sia ancora la fine di makeEnv.
cd "$(dirname "$0")/../sprites_src" || exit 1
{ sed -n 1,856p ../../run_gun/main.js | sed "s#'./engine/#'../../run_gun/engine/#g; s#'./assets/#'../../run_gun/assets/#g; /import { createFuga }/d"
  echo; echo "export { FRAME, S, px, STONE, RUST, TEAL, WARM, SKIN, CYAN, RED, MAG, YEL, OLIVE, WOOD, BRICK, GREEN, SKY_CITY, STACK, stuff, paintBox, rope, paintSign, paintSubsoil, makeLevel, segsFromPits, glyph, textW, WATER_D, SIGN, LEVELS, bake };"
} > base_rungun.mjs
