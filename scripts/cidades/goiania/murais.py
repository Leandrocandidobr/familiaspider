# Os murais das empenas: 8 pinturas, 384x576 cada. -> art/places/goiania-murais.webp
import math,random
import cairocffi as cairo
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
W,H=384,576;P='posters/'
F=lambda s,i=False:ImageFont.truetype('fontes/bc-900-italic.ttf' if i else 'fontes/bc-900-normal.ttf',s)
def tela(c0,c1):
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H);g=cairo.Context(s);l=cairo.LinearGradient(0,0,0,H);l.add_color_stop_rgb(0,*h(c0));l.add_color_stop_rgb(1,*h(c1));g.set_source(l);g.paint();return s,g
h=lambda c:((c>>16&255)/255,(c>>8&255)/255,(c&255)/255)
def img(s):
    a=np.frombuffer(bytes(s.get_data()),np.uint8).reshape(H,s.get_stride(),order='C').reshape(H,-1,4)[:,:W];return Image.fromarray(a[:,:,[2,1,0]].copy(),'RGB').convert('RGBA')
def raios(g,cx,cy,c,n=18,a=1):
    g.set_source_rgba(*h(c),a)
    for k in range(n):
        t=k*2*math.pi/n;g.move_to(cx,cy);g.line_to(cx+900*math.cos(t),cy+900*math.sin(t));g.line_to(cx+900*math.cos(t+math.pi/n),cy+900*math.sin(t+math.pi/n));g.fill()
def bola(g,x,y,rx,ry,c,rot=0,a=1):
    g.save();g.translate(x,y);g.rotate(rot);g.scale(rx,ry);g.arc(0,0,1,0,7);g.restore();g.set_source_rgba(*h(c),a);g.fill()
def forma(g,pts,c,a=1):
    g.move_to(*pts[0])
    for p in pts[1:]:
        if len(p)==2:g.line_to(*p)
        else:g.curve_to(*p)
    g.close_path();g.set_source_rgba(*h(c),a);g.fill()
def texto(im,t,y,tam,cor,borda=None,larg=350,i=True):
    d=ImageDraw.Draw(im);f=F(tam,i)
    while d.textlength(t,font=f)>larg:tam-=2;f=F(tam,i)
    d.text((W/2,y),t,font=f,fill=cor,anchor='mm',stroke_width=max(3,tam//11) if borda else 0,stroke_fill=borda);return im
def cola(im,nome,x,y,alt,espelha=False,contorno=(255,255,255)):
    q=Image.open(P+nome+'.png').convert('RGBA');a=np.array(q);
    # só a figura maior, sem os farelos do fundo
    import cv2
    m=(a[:,:,3]>120).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));n,l,st,_=cv2.connectedComponentsWithStats(m)
    if n>1:k=1+int(np.argmax(st[1:,4]));m=(l==k).astype(np.uint8);m=cv2.dilate(m,np.ones((3,3),np.uint8));a[:,:,3]=np.where(m>0,a[:,:,3],0)
    q=Image.fromarray(a);q=q.crop(q.getbbox());s=alt/q.height;q=q.resize((int(q.width*s),int(alt)),Image.LANCZOS)
    if espelha:q=q.transpose(Image.FLIP_LEFT_RIGHT)
    q=ImageEnhance.Color(q).enhance(1.35);q=ImageEnhance.Contrast(q).enhance(1.12)
    b=q.getchannel('A').filter(ImageFilter.MaxFilter(9));fundo=Image.new('RGBA',q.size,contorno+(255,));X,Y=int(x-q.width/2),int(y-q.height)
    im.paste(fundo,(X,Y),b);im.alpha_composite(q,(max(0,X),max(0,Y)),(max(0,-X),max(0,-Y)));return im
A=[]
# 1 a família
s,g=tela(0x1f3f9a,0xff7a2a);raios(g,192,330,0xffd23f,20,.55);g.set_source_rgb(*h(0x141c3c))
for k in range(12):g.rectangle(k*34-6,H-70-((k*53)%7)*13,28,200);g.fill()
im=img(s);cola(im,'bruna-corda-queda',108,430,250);cola(im,'leandro-corda-queda',282,432,270,True);cola(im,'jose-corda-queda',194,476,272);texto(im,'FAMÍLIA SPIDER',62,74,(255,225,60),(20,28,60));texto(im,'os heróis de Goiânia',532,42,(255,255,255),(20,28,60));A.append(im)
# 2 José
s,g=tela(0xe8322a,0xb31f3a);raios(g,192,300,0xff8a3a,22,.45)
for j in range(20):
    for i in range(14):bola(g,i*30+(j%2)*15,H-j*13,9-j*.42,9-j*.42,0xffd23f)
im=img(s);cola(im,'jose-corda-busto',196,420,310);texto(im,'JOSÉ',482,150,(255,255,255),(30,34,80));texto(im,'O PEQUENO HERÓI',56,60,(255,225,60),(30,34,80));A.append(im)
# 3 ipê amarelo
s,g=tela(0x1fb0c8,0xbfe8d8);bola(g,300,96,52,52,0xfff1a0);random.seed(2)
forma(g,[(0,470),(90,410,220,450,384,400),(384,576),(0,576)],0xc8602c);forma(g,[(0,520),(120,470,260,520,384,480),(384,576),(0,576)],0x9a3f22)
g.set_line_cap(cairo.LINE_CAP_ROUND);g.set_source_rgb(*h(0x5a3424))
for x0,y0,x1,y1,w in ((190,500,196,330,26),(194,390,110,270,14),(196,370,280,250,15),(196,340,190,220,14),(150,326,86,300,8),(240,308,310,300,8)):g.set_line_width(w);g.move_to(x0,y0);g.curve_to(x0,y0-40,x1,y1+50,x1,y1);g.stroke()
for k in range(260):
    t=random.random()*6.283;r=random.random()**.5;x,y=192+168*r*math.cos(t),226+122*r*math.sin(t);bola(g,x,y,17+9*random.random(),14+8*random.random(),random.choice([0xffd21f,0xffc21a,0xffe45a,0xf2a81a]),random.random()*3)
for k in range(40):bola(g,random.random()*384,500+random.random()*70,6,3.4,0xffd21f)
im=img(s);texto(im,'GOIÂNIA',74,112,(255,255,255),(24,90,70),372,False);A.append(im)
# 4 arara
s,g=tela(0x0f5a4a,0x1f9a5a)
for k in range(9):
    g.save();g.translate((k*83)%384,(k*131)%576);g.rotate(k*1.3);forma(g,[(0,0),(40,-70,60,-170,0,-250),(-60,-170,-40,-70,0,0)],[0x2fb86a,0x177a50,0x5fcf6a][k%3],.85);g.restore()
forma(g,[(150,560),(120,440,140,380,190,330),(230,380,250,460,200,570)],0x1f6fd0);forma(g,[(196,570),(230,470,250,400,230,330),(270,380,280,470,240,560)],0x1f4fa8)
forma(g,[(120,190),(110,110,200,70,262,110),(300,140,300,190,280,230),(300,300,280,400,226,440),(160,400,120,300,120,190)],0x1f7fe0);forma(g,[(196,210),(280,200,290,270,270,330),(260,390,230,430,214,436),(190,380,180,280,196,210)],0xffc21f)
forma(g,[(206,150),(230,130,270,140,280,176),(270,214,222,214,206,190)],0xfaf6ee);bola(g,238,162,15,15,0xffffff);bola(g,241,163,8,8,0x17171a)
forma(g,[(262,120),(318,120,338,170,316,222),(300,206,286,196,270,190)],0x23232a);forma(g,[(272,192),(292,200,298,214,288,232),(272,224,264,210,266,194)],0x3a3a44)
for k in range(6):forma(g,[(128+k*12,250+k*30),(150+k*12,300+k*34,150+k*12,340+k*32,132+k*14,380+k*26),(112+k*10,340+k*26,112+k*10,290+k*28,128+k*12,250+k*30)],[0x1f4fa8,0x2a9ad8][k%2])
g.set_source_rgb(*h(0x5a3424));g.set_line_width(20);g.move_to(-10,470);g.curve_to(120,440,260,480,400,440);g.stroke();im=img(s);texto(im,'CERRADO VIVO',532,66,(255,225,60),(10,50,40));A.append(im)
# 5 pequi
s,g=tela(0xffc21f,0xff8a2a);raios(g,192,290,0xffe45a,16,.5);bola(g,192,300,150,146,0x4f8f2f);bola(g,192,300,134,130,0x6fb23f);bola(g,192,316,100,92,0xffd21f);bola(g,192,316,100,92,0xf2a81a,0,.25);bola(g,180,304,86,78,0xffdf4a)
for s_ in (-1,1):bola(g,192+s_*36,296,19,24,0xffffff);bola(g,196+s_*34,300,10,13,0x231a14);bola(g,199+s_*34,295,3.6,4.4,0xffffff);bola(g,192+s_*66,336,13,8,0xf28a5a)
g.set_source_rgb(*h(0x7a2a14));g.set_line_width(7);g.arc(192,330,30,.3,2.84);g.stroke();forma(g,[(60,206),(120,176,264,176,324,206),(300,226,84,226,60,206)],0x8a5a2c);forma(g,[(128,196),(132,110,160,116,192,126),(224,116,252,110,256,196)],0xa8703a);forma(g,[(126,180),(170,190,214,190,258,180),(258,196),(214,206,170,206,126,196)],0xc4201f)
im=img(s);texto(im,'PEQUI',72,112,(255,255,255),(60,96,30),360);texto(im,'RÓI DEVAGAR, SÔ!',522,64,(255,255,255),(140,50,20));A.append(im)
# 6 viola
s,g=tela(0x3a1f5a,0xff6a3a);bola(g,192,300,170,170,0xffb03a);bola(g,192,300,136,136,0xffd25a);forma(g,[(0,440),(110,400,240,440,384,410),(384,576),(0,576)],0x2a1430)
g.save();g.translate(196,330);g.rotate(.42);forma(g,[(-13,-60),(-11,-250),(11,-250),(13,-60)],0x4a2614);forma(g,[(-20,-250),(-22,-300),(22,-300),(20,-250)],0x6a3a1a)
forma(g,[(0,-96),(62,-96,64,-30,46,-6),(84,24,96,130,0,132),(-96,130,-84,24,-46,-6),(-64,-30,-62,-96,0,-96)],0xb8641f);forma(g,[(0,-86),(52,-86,54,-30,38,-4),(74,30,84,120,0,121),(-84,120,-74,30,-38,-4),(-54,-30,-52,-86,0,-86)],0xe08a34);bola(g,0,8,25,25,0x2a1408);g.set_source_rgb(*h(0x3a1c0c));g.rectangle(-28,72,56,9);g.fill();g.set_source_rgba(1,.96,.85,.95);g.set_line_width(1.6)
for k in range(5):g.move_to(-8+k*4,76);g.line_to(-7+k*3.5,-288);g.stroke()
g.restore();forma(g,[(36,150),(90,110,210,104,262,140),(234,166,80,176,36,150)],0x6a3f1c);forma(g,[(92,140),(96,70,124,82,150,92),(176,80,204,68,212,134)],0x8a5a2c);im=img(s);texto(im,'TERRA BOA',474,84,(255,236,190),(40,16,40));texto(im,'DEMAIS, SÔ!',540,62,(255,210,90),(40,16,40));A.append(im)
# 7 capivaras
s,g=tela(0x8fd8e8,0x2a9ab8);bola(g,80,90,44,44,0xfff1b0);forma(g,[(0,250),(100,200,260,240,384,206),(384,330),(0,330)],0x3f9a4a);forma(g,[(0,300),(120,276,250,310,384,280),(384,576),(0,576)],0x1f86a8)
for k in range(9):g.set_source_rgba(1,1,1,.22);g.set_line_width(4);g.move_to((k*71)%300,350+k*22);g.curve_to((k*71)%300+30,344+k*22,(k*71)%300+60,356+k*22,(k*71)%300+90,350+k*22);g.stroke()
for x in (40,330,364):
    g.set_source_rgb(*h(0x7a5a3a));g.set_line_width(9);g.move_to(x,300);g.line_to(x+6,150);g.stroke()
    for t in range(9):forma(g,[(x+6,150),(x+6+50*math.cos(t*.7),150+30*math.sin(t*.7)-22,x+6+74*math.cos(t*.7),150+44*math.sin(t*.7),x+6+80*math.cos(t*.7),160+52*math.sin(t*.7)),(x+50*math.cos(t*.7),166+34*math.sin(t*.7),x+20*math.cos(t*.7),158+10*math.sin(t*.7),x+6,150)],0x2f7a3a if t%2 else 0x4f9a44)
def capi(x,y,k):
    g.save();g.translate(x,y);g.scale(k,k);forma(g,[(-110,20),(-120,-60,-40,-80,20,-70),(50,-100,100,-100,120,-70),(136,-44,130,-20,110,-12),(80,0,70,10,60,30)],0x8a5a34);forma(g,[(-100,14),(-100,-46,-30,-62,24,-56),(40,-20,20,20,-10,26)],0xa87444,.7);bola(g,40,-92,10,13,0x6a4020);bola(g,74,-66,5.4,6.4,0x1a120c);bola(g,76,-68,1.8,2,0xffffff);bola(g,117,-52,6,8,0x3a2212);g.set_source_rgb(*h(0x4a2a16));g.set_line_width(3);g.move_to(112,-32);g.curve_to(100,-26,90,-28,84,-32);g.stroke();g.restore()
capi(178,400,1.18);capi(98,470,.62);capi(236,486,.62);bola(g,190,292,15,14,0xff8a1f);bola(g,192,279,4,3,0x3f8a34)
im=img(s);texto(im,'BOSQUE',60,92,(255,255,255),(20,80,110));texto(im,'DOS BURITIS',532,68,(255,255,255),(20,70,100));A.append(im)
# 8 Capitão Sol
s,g=tela(0x1f8fe0,0xffe9b0);bola(g,192,250,150,150,0xffd21f);bola(g,192,250,120,120,0xffe878);raios(g,192,250,0xffffff,14,.22)
for x,y,r in ((60,470,60),(130,500,70),(230,490,66),(320,480,72),(380,520,60),(20,530,60)):bola(g,x,y,r,r*.7,0xffffff)
im=img(s);cola(im,'leandro-voador-voo',200,470,400);texto(im,'CAPITÃO SOL',524,78,(255,122,30),(255,255,255));A.append(im)
O=Image.new('RGB',(W*8,H))
for k,i in enumerate(A):O.paste(i.convert('RGB'),(k*W,0))
O.save('../../../art/places/goiania-murais.webp',quality=84,method=6);O.resize((W*4,H//2)).save('/tmp/murais.png');print(O.size)
