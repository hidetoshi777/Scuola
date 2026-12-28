# all_p.sh page : every play test of one place, three at a time, then sheets
cd "$(dirname "$0")/.."; P=$1; S=${P:0:3}; L=work/all_$S.txt
(timeout 58 python tools/play_p.py $P desk a >$L.1 2>&1)& (timeout 58 python tools/play_p.py $P phone a >$L.2 2>&1)& (timeout 58 python tools/play_p.py $P desk b >$L.3 2>&1)& wait
(timeout 58 python tools/play_p.py $P phone b >$L.4 2>&1)& (timeout 58 python tools/play_p.py $P phone_land a >$L.5 2>&1)& wait
cat $L.1 $L.2 $L.3 $L.4 $L.5
python - $S <<'PY'
import sys; from PIL import Image
S=sys.argv[1]
def sheet(names,out,w,cols):
    I=[Image.open(f'work/pp_{S}_{n}.png').convert('RGB') for n in names]; h=max(round(w*i.height/i.width) for i in I); o=Image.new('RGB',(w*cols,h*((len(I)+cols-1)//cols)))
    for k,i in enumerate(I): o.paste(i.resize((w,round(w*i.height/i.width)),Image.LANCZOS),((k%cols)*w,(k//cols)*h))
    o.save(f'work/sheet_{S}_{out}.png')
sheet(['desk_a0','desk_a1','desk_a3','desk_a5','desk_a6','desk_a9','desk_b2','desk_b3'],'desk',500,4)
sheet(['phone_a0','phone_a1','phone_b0','phone_a6'],'phone',480,4); sheet(['phone_land_a1','phone_land_a3'],'land',900,2)
PY
