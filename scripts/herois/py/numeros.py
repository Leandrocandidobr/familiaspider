# As fotinhas dos visuais numerados do Noah e do Jeremy no menu: o rosto de cada um e o número, num cartão
#   python3 scripts/herois/py/numeros.py   (na pasta do jogo, depois das fotos de retratos.mjs)
import glob,io,math
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
W,H,K=240,304,3
f=TTFont(glob.glob('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-italic.woff2')[0]);f.flavor=None;b=io.BytesIO();f.save(b)
def fonte(t):b.seek(0);return ImageFont.truetype(b,t*K)
def cartao(quem,n,cor):
    im=Image.new('RGB',(W*K,H*K),'#48546f');d=ImageDraw.Draw(im);cx,cy=W*K/2,H*K*.44
    for i in range(18):
        a=(i+.1)*math.tau/18;q=math.tau/36;d.polygon([(cx,cy),(cx+math.cos(a)*900,cy+math.sin(a)*900),(cx+math.cos(a+q)*900,cy+math.sin(a+q)*900)],fill='#3c475f')
    r=78*K;d.ellipse((cx-r-6*K,cy-r-6*K,cx+r+6*K,cy+r+6*K),fill=cor);rosto=Image.open(f'art/people/{quem}.webp').convert('RGB').resize((2*r,2*r),Image.LANCZOS);m=Image.new('L',(2*r,2*r));ImageDraw.Draw(m).ellipse((0,0,2*r,2*r),fill=255);im.paste(rosto,(int(cx-r),int(cy-r)),m)
    t=fonte(78);d.text((cx,H*K*.845),str(n),font=t,fill='#fff3dc',stroke_width=5*K,stroke_fill='#1d1730',anchor='mm')
    im.resize((W,H),Image.LANCZOS).save(f'art/roupas/{quem}-skin{n}.webp',quality=82,method=6)
for quem,cor in(('noah','#ff8a2b'),('jeremy','#ffc62e')):
    for n in(1,2,3,4,5,9,10,11):cartao(quem,n,cor)
