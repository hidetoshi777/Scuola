cd "$(dirname "$0")/.."; python tools/build.py spiaggia.html; U="$(cat tools/open.js)"
(timeout 58 python tools/still.py spiaggia.html work/b0.png 1100 1000 "1" "isl:3.2,.4,-1.45,3;boat:-2.7,.2,-1.7,3")& (timeout 58 python tools/still.py spiaggia.html work/b1.png 1100 1000 "$U" "nest:-1.5,.2,.6,4;amph:-1.2,.1,.9,8")& wait
cd work; python - <<'PY'
from PIL import Image
o=Image.new('RGB',(2100,1274))
for i,n in enumerate(['b0','b0_isl','b0_boat','b1','b1_nest','b1_amph']): o.paste(Image.open(n+'.png').convert('RGB').resize((700,636)),((i%3)*700,(i//3)*637))
o.save('s1.png')
PY
