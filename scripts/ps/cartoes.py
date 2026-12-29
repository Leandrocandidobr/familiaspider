# Os dois recortes da capa: a tela do computador do QG (art/ps/tela.webp) e o
# cartão do convite (share/ps.jpg).
#   python3 scripts/ps/cartoes.py BlackOpsOne.ttf Barlow.ttf
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFont
BO,BA=sys.argv[1:3];C=Image.open('art/ps/capa.webp').convert('RGB');BR,AM,VE=(240,234,214),(255,182,46),(182,238,62)
def sombra(im,k):a=np.asarray(im,np.float32);return Image.fromarray(np.clip(a*k[...,None],0,255).astype(np.uint8))
def escreve(d,x,y,t,f,cor,s=3):d.text((x+s,y+s),t,font=f,fill=(12,10,8));d.text((x,y),t,font=f,fill=cor);return x+d.textlength(t,font=f)
W,H=640,400;im=C.crop((304,0,1912,1005)).resize((W,H),Image.LANCZOS);y=np.arange(H)[:,None]*np.ones((1,W));im=sombra(im,np.clip(.30+.70*(y-46)/34,.30,1));d=ImageDraw.Draw(im);f=ImageFont.truetype(BO,42);g=ImageFont.truetype(BO,27)
t=d.textlength('PRESIDENT ',font=f)+d.textlength('STRIKE',font=f)+12+d.textlength('1.6',font=g);x=escreve(d,(W-t)/2,8,'PRESIDENT ',f,BR,2);x=escreve(d,x,8,'STRIKE',f,AM,2);escreve(d,x+12,10,'1.6',g,VE,2);im.save('art/ps/tela.webp',quality=86,method=6)
W,H=1200,630;im=C.crop((0,36,1920,1044)).resize((W,H),Image.LANCZOS);x=np.arange(W)[None]*np.ones((H,1));im=sombra(im,np.clip(.28+.72*(x-240)/330,.28,1));d=ImageDraw.Draw(im);f=ImageFont.truetype(BO,86);g=ImageFont.truetype(BO,46)
escreve(d,46,62,'President',f,BR,4);x=escreve(d,46,146,'Strike',f,AM,4);escreve(d,x+20,152,'1.6',g,VE,3);escreve(d,46,540,'Só tinta, sem superpoder. Bora?',ImageFont.truetype(BA,34),(236,232,214),2);im.save('share/ps.jpg',quality=88)
