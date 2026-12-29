# one offline file with both paintings: small pictures of each (taken from the paintings themselves) and the two pages inside
import base64,io,json,pathlib
from PIL import Image
R=pathlib.Path(__file__).resolve().parent.parent
# page, title, colours of what covers it (also used on the little board that leads back)
Q=[('stagno.html','Lo stagno sotto la neve',['#FFFDF6','#F6F1E8','#E6EAF4','#C3CEE8','#FFFFFF']),
 ('agrumeto.html','L’agrumeto sotto la cenere',['#9D8F98','#877A89','#7E7282','#6A6486','#A9988F']),
 ('scogliera.html','La scogliera sotto l’onda',['#7FC4C6','#5FAEBB','#A9DAD4','#F3F7F0','#4F97AE']),
 ('castagneto.html','Il castagneto sotto le foglie',['#D9A648','#C98A3C','#B06F3A','#E3BE62','#8E5E3C']),
 ('spiaggia.html','La spiaggia all’alba',['#EEDDC2','#E6D1B2','#F3E6CF','#DCC4A2','#D3B896']),
 ('cortile.html','Il cortile di sera',['#5E866B','#4F755F','#6D9476','#4D567D','#8C82A0'])]
Q=[q for q in Q if (R/q[0]).exists()]; cards=''
for i,(n,t,_) in enumerate(Q):
    im=Image.open(R/'src/miniature'/n.replace('.html','.png')).convert('RGB').resize((760,760),Image.LANCZOS); b=io.BytesIO(); im.save(b,'JPEG',quality=88,optimize=True)
    cards+=f'<button class="q" data-i="{i}"><img alt="" src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}"><span>{t}</span></button>'
data='const PAGES='+json.dumps([(R/n).read_text('utf8') for n,_,_ in Q],ensure_ascii=False).replace('</','<\\/')+';const COVER='+json.dumps([c for _,_,c in Q])+';'
h=(R/'src/quadri.html').read_text('utf8').replace('/*CARDS*/',cards).replace('/*DATA*/',data); (R/'quadri.html').write_text(h,'utf8'); print('quadri.html',len(h)//1024,'KB')
