# As texturas de President Strike: 256 x 256 cada uma, sem emenda, desenhadas
# por conta. Saem numa folha só, art/ps/texturas.webp, na ordem de NOMES.
#   python3 scripts/ps/texturas.py [so ver: /tmp/folha.png]
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
S=256;Y,X=np.mgrid[0:S,0:S].astype(np.float32);U=(X+.5)/S;V=(Y+.5)/S
def rng(k):return np.random.default_rng(1000+k)
def onda(k,beta=1.,lo=1,hi=128,ax=1.,ay=1.):# ruído que emenda consigo mesmo
    r=rng(k);f=np.fft.fft2(r.standard_normal((S,S)));fy=np.fft.fftfreq(S)[:,None]*S*ay;fx=np.fft.fftfreq(S)[None]*S*ax;d=np.hypot(fx,fy);m=np.where((d>=lo)&(d<=hi),1/np.maximum(d,1)**beta,0);q=np.real(np.fft.ifft2(f*m));q-=q.mean();return (q/(q.std()+1e-9)).astype(np.float32)
def B(a,s):return nd.gaussian_filter(a.astype(np.float32),s,mode='wrap')
def cor(h):return np.array([int(h[i:i+2],16)/255 for i in(0,2,4)],np.float32)
def liso(h):return np.ones((S,S,3),np.float32)*cor(h)
def mis(a,b,k):return a+(b-a)*np.clip(k,0,1)[...,None]
def vezes(a,k):return a*k[...,None]
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def relevo(h,f=1.):return 1+f*(np.roll(h,1,0)-np.roll(h,-1,0))*.5+f*(np.roll(h,1,1)-np.roll(h,-1,1))*.35
def bolas(k,n,r0,r1,alto=1.):# pedrinhas: altura e quem é cada uma
    r=rng(k);h=np.zeros((S,S),np.float32);q=np.zeros((S,S),np.float32)
    for i in range(n):
        x,y,a=r.random()*S,r.random()*S,r0+(r1-r0)*r.random()**2;e=.7+.6*r.random();g=r.random()*3.14
        dx=(X-x+S/2)%S-S/2;dy=(Y-y+S/2)%S-S/2;u=(dx*np.cos(g)+dy*np.sin(g))/e;w=(-dx*np.sin(g)+dy*np.cos(g))*e;d=np.hypot(u,w)/a;m=d<1;z=np.sqrt(np.clip(1-d*d,0,1))*a*alto;t=m&(z>h);h[t]=z[t];q[t]=.35+.65*r.random()
    return h,q
def fenda(k,n,grosso=1.):# rachaduras
    r=rng(k);m=np.zeros((S,S),np.float32)
    for i in range(n):
        x,y,a=r.random()*S,r.random()*S,r.random()*6.28
        for j in range(int(40+r.random()*110)):
            m[int(y)%S,int(x)%S]=1;a+=r.normal()*.35;x+=np.cos(a);y+=np.sin(a)
    return np.clip(B(m,.55*grosso)*2.4,0,1)
def escorre(k,forca=1.):# sujeira que escorre pela parede
    return np.clip(B(onda(k,.8,1,60,1,.12),1.)*.5+.2,0,1)*forca
def grao(k,f=.03):return 1+f*onda(k,.15,8,128)
def grade(nx,ny,junta=1.6,desl=0.):# azulejo, tijolo: distância da junta e quem é
    l=np.floor(V*ny);u=U*nx+desl*(l%2);i=np.floor(u)%nx;a=(u%1)*S/nx;b=(V*ny%1)*S/ny;d=np.minimum(np.minimum(a,S/nx-a),np.minimum(b,S/ny-b));return ss(junta*.4,junta*1.4,d),(i*7.13+l*3.71)%1,(i+l*nx).astype(int),d
def sorteia(k,ids,lo=.85,hi=1.1):r=rng(k);t=lo+(hi-lo)*r.random(ids.max()+1);return t[ids].astype(np.float32)
def letra(img,txt,xy,tam,c,fonte='DejaVuSans-Bold.ttf',**k):
    d=ImageDraw.Draw(img)
    try:f=ImageFont.truetype(fonte,tam)
    except OSError:f=ImageFont.load_default(tam)
    d.text(xy,txt,fill=c,font=f,**k)

def terra():
    a=mis(liso('a4512f'),liso('c47546'),.5+.28*onda(1,1.5,1,30));a=mis(a,liso('7d3a22'),.35*np.clip(onda(2,1.2,2,40),0,2));h,q=bolas(3,170,1.,4.2);a=mis(a,liso('d39a6d')*(.55+.6*q[...,None]),(h>.6)*.8);a=vezes(a,relevo(h+1.3*onda(4,1.,6,128),.10));return vezes(a,grao(5,.05))
def brita():
    a=mis(liso('b98a5e'),liso('d8b183'),.5+.3*onda(11,1.4,1,30));h,q=bolas(12,520,1.4,4.6);p=mis(liso('8f8276'),liso('e2d3ba'),q);a=mis(a,p,(h>.5)*.95);a=vezes(a,relevo(h,.16));return vezes(a,grao(13,.05))
def reboco():
    a=liso('efe7d6');a=mis(a,liso('d6c7ab'),.35+.28*onda(21,1.6,1,18));a=mis(a,liso('a7977c'),.34*escorre(22));f=fenda(23,5);a=vezes(a,1-.38*f);h=onda(24,.9,4,128);m=np.clip(onda(25,1.6,1,14)-1.55,0,1)*1.8;a=mis(a,liso('bf8a63'),np.clip(m,0,.75));return vezes(a,relevo(h,.05)*grao(26,.018))
def barrado():# o de baixo pintado, o de cima caiado: casa do interior
    a=reboco();y=1-V;m=ss(.374,.366,y);t=mis(liso('d9d2c4'),liso('b7ae9c'),.4+.4*onda(27,1.3,2,40));a=mis(a,t*np.array([1.,1.,1.]),0*m);t=a*np.array([.33,.52,.70]);t=mis(t,a*.92,np.clip(onda(28,1.2,2,60)-1.4,0,1));a=mis(a,t,m);l=np.exp(-((y-.372)/.006)**2);a=vezes(a,1-.35*l);s=ss(.09,.0,y);return mis(a,liso('8c5a3e'),.5*s*(.6+.4*np.clip(onda(29,1.,2,50),-1,1)))
def tijolo():# tijolo baiano aparente
    j,_,i,d=grade(5,11,2.6,.5);a=liso('c4673c');a=vezes(a,sorteia(31,i,.78,1.14));a=mis(a,liso('e09a6b'),.18*np.clip(onda(32,1.,3,80),-1,2)+.08);e=.93+.07*np.cos(V*11*2*np.pi*4);a=vezes(a,e);c=mis(liso('a79c8c'),liso('c5bbaa'),.5+.3*onda(33,1.,3,90));a=mis(c,a,j);a=vezes(a,relevo(2.6*j+.5*onda(34,.8,6,128),.13));return vezes(a,grao(35,.03))
def concreto():
    a=mis(liso('9d9a93'),liso('b9b6ae'),.5+.25*onda(41,1.6,1,24));a=mis(a,liso('6f6c66'),.30*escorre(42));a=vezes(a,1-.35*fenda(43,3));h,_=bolas(44,60,.8,2.,1.);a=vezes(a,1-.22*(h>.5));return vezes(a,relevo(onda(45,.8,8,128),.035)*grao(46,.02))
def laje():# piso de cimento em placas
    j,_,i,d=grade(2,2,2.2);a=concreto()*np.array([1.02,.99,.94]);a=vezes(a,sorteia(47,i,.92,1.05));a=mis(liso('5b554c'),a,.25+.75*j);return mis(a,liso('7c5a42'),.16*np.clip(onda(48,1.4,1,20),0,2))
def asfalto():
    a=mis(liso('45464a'),liso('5d5e62'),.5+.22*onda(51,1.4,1,30));h,q=bolas(52,900,.8,1.9);a=mis(a,liso('8b8a88')*(.5+.6*q[...,None]),(h>.4)*.45);a=vezes(a,1-.45*fenda(53,4));return vezes(a,relevo(h+.6*onda(54,.7,10,128),.12)*grao(55,.04))
def calcada():# pedra portuguesa em ondas
    r=rng(61);n=26;px=(np.arange(n)[None]+.5+.28*r.uniform(-1,1,(n,n)))*S/n;py=(np.arange(n)[:,None]+.5+.28*r.uniform(-1,1,(n,n)))*S/n;d1=np.full((S,S),1e9,np.float32);d2=d1.copy();ID=np.zeros((S,S),int)
    ci=(X*n/S).astype(int);cj=(Y*n/S).astype(int)
    for a in range(-1,2):
        for b in range(-1,2):
            i=(ci+a)%n;j=(cj+b)%n;dx=(X-px[j,i]+S/2)%S-S/2;dy=(Y-py[j,i]+S/2)%S-S/2;d=np.maximum(abs(dx),abs(dy))*.5+np.hypot(dx,dy)*.5;m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));ID=np.where(m,j*n+i,ID);d1=np.where(m,d,d1)
    jx=px.ravel()[ID]/S;jy=py.ravel()[ID]/S;escuro=np.sin((jy+.075*np.sin(jx*4*np.pi))*4*np.pi)>.12;j=ss(.5,1.9,d2-d1);a=np.where(escuro[...,None],liso('3a3a3d'),liso('ded9cc'));a=vezes(a,sorteia(62,ID,.82,1.12));a=mis(liso('6d6558'),a,j);return vezes(a,relevo(1.6*j,.14)*grao(63,.03))
def madeira():
    n=6;i=np.floor(U*n).astype(int);u=U*n%1;d=np.minimum(u,1-u)*S/n;r=rng(71);fase=r.random(n)[i];g=onda(72,.9,2,128,1,.06);v=onda(73,1.2,1,40,1,.10);a=mis(liso('8a5c36'),liso('b98654'),.5+.24*g+.22*v);a=vezes(a,(.82+.3*r.random(n))[i].astype(np.float32));a=vezes(a,.35+.65*ss(.4,2.2,d));y=(V+fase)%1;p=((abs(y-.5)<.008)&(d>2.4));a=vezes(a,1-.6*p);k=np.exp(-((u-.5)**2*60+((y-.24)*S/6)**2*.5));a=vezes(a,1-.55*k);return vezes(a,relevo(g,.05)*grao(74,.02))
def caixote():
    a=madeira()*np.array([1.12,1.08,.96]);b=22;q=np.minimum(np.minimum(X,S-1-X),np.minimum(Y,S-1-Y));m=q<b;g=onda(76,.9,2,128,.06,1);g2=onda(77,.9,2,128,1,.06);hz=np.minimum(Y,S-1-Y)<np.minimum(X,S-1-X);c=mis(liso('946238'),liso('c1905c'),.5+.24*np.where(hz,g,g2));dg=abs(X-Y)<13;dd=mis(liso('8f5f37'),liso('b98754'),.5+.25*g);a=np.where((dg&~m)[...,None],dd,a);a=vezes(a,np.where(m,1,1-.42*np.exp(-np.clip(q-b,0,99)/5)));e=(abs(abs(X-Y)-13)<1.3)&~m;a=vezes(a,1-.5*e);a=np.where(m[...,None],c,a);a=vezes(a,1-.55*np.exp(-((q-b)/1.1)**2));a=vezes(a,.55+.45*ss(0,3,q))
    for cx in(11,S-12):
        for cy in(11,S-12,S//2):a=vezes(a,1-.6*(np.hypot(X-cx,Y-cy)<2.6)+.25*(np.hypot(X-cx+1,Y-cy+1)<1.2))
    return vezes(a,grao(78,.02))
def portao():
    n=5;i=np.floor(U*n).astype(int);u=U*n%1;d=np.minimum(u,1-u)*S/n;g=onda(81,.9,2,128,1,.05);r=rng(82);a=mis(liso('5b3820'),liso('7e5231'),.5+.3*g);a=vezes(a,(.85+.3*r.random(n))[i].astype(np.float32)*(.3+.7*ss(.4,3,d)));f=(abs(V-.18)<.035)|(abs(V-.80)<.035);m=mis(liso('3b3a3c'),liso('5c5a58'),.5+.3*onda(83,1.,2,80));a=np.where(f[...,None],m,a)
    for k in range(n):
        for y in(.18,.80):q=np.hypot(X-(k+.5)*S/n,Y-y*S);a=vezes(a,1+.5*np.exp(-(q/3.2)**2)-.4*np.exp(-((q-4.4)/1.)**2))
    return vezes(a,relevo(g,.05)*grao(84,.02))
def telha():
    n=8;u=U*n%1;i=np.floor(U*n);h=np.sin(u*np.pi)**.7;l=np.floor(V*4+0*(i%2)*.5);w=(V*4)%1;a=mis(liso('a94f2e'),liso('cf7a4c'),.5+.25*onda(91,1.2,2,60));ID=(i+l*n).astype(int);a=vezes(a,sorteia(92,ID,.8,1.15)*(.42+.62*h)*(.72+.36*w));a=mis(a,liso('4d4a37'),.28*np.clip(onda(93,1.3,2,50)-.4,0,2));return vezes(a,grao(94,.03))
def zinco():
    h=.5+.5*np.cos(U*12*2*np.pi);a=mis(liso('8d959a'),liso('c4ccd0'),h**1.2);a=vezes(a,.92+.08*np.cos(U*12*2*np.pi+1.1));a=mis(a,liso('9a5733'),np.clip(.42*(onda(101,1.3,1,40,1,.25)-.75),0,.8));y=V*2%1;a=vezes(a,1-.35*np.exp(-((y-.02)/.012)**2));return vezes(a,grao(102,.02))
def enrola():
    y=V*16%1;a=mis(liso('979da3'),liso('dfe3e6'),np.sin(y*np.pi)**.8);a=vezes(a,.55+.45*ss(0,.14,np.minimum(y,1-y)));a=mis(a,liso('6b6459'),.35*escorre(111));a=mis(a,liso('8c5434'),np.clip(.4*(onda(112,1.2,2,60)-1.1),0,.7));return vezes(a,grao(113,.02))
def azulejo():
    j,_,i,d=grade(8,8,1.5);a=liso('eef0ec');a=vezes(a,sorteia(121,i,.93,1.03));b=ss(8,2,d)*.0;a=mis(a,liso('ffffff'),.5*np.clip(1-abs((U*8%1)+(V*8%1)-.62)*7,0,1)*.6);a=mis(liso('a39c8d'),a,.15+.85*j);return vezes(mis(a,liso('b4a684'),.30*escorre(122)),1+b)
def ladrilho():# ladrilho hidráulico
    a=(U*4%1)*2-1;b=(V*4%1)*2-1;r=np.hypot(a,b);t=np.arctan2(b,a);e=np.hypot(abs(a)-1,abs(b)-1);p=r<.42+.16*np.cos(4*t);q=(e<.5)&(e>.36);s=e<.24;c=np.where(p[...,None],liso('c9653f'),liso('efe3c8'));c=np.where(q[...,None],liso('2f6a7c'),c);c=np.where(s[...,None],liso('2f6a7c'),c);c=np.where((r<.13)[...,None],liso('efe3c8'),c);d=np.minimum(1-abs(a),1-abs(b));c=vezes(c,.7+.3*ss(0,.05,d));return vezes(mis(c,liso('8f8571'),.22+.12*onda(125,1.3,1,40)),grao(126,.02))
def granilite():
    a=mis(liso('c9c3b6'),liso('d9d4c8'),.5+.2*onda(131,1.5,1,20));h,q=bolas(132,900,.7,2.3);c=np.where((q>.8)[...,None],liso('4e4a45'),np.where((q>.62)[...,None],liso('a5795a'),liso('f4f0e6')));a=mis(a,c,(h>.4)*.8);j,_,_,_=grade(2,2,1.1);return vezes(mis(liso('8a6f3f'),a,j),grao(133,.01))
def forro():
    j,_,i,d=grade(4,4,2.4);h,_=bolas(141,700,.5,1.2);a=vezes(liso('e9e7df'),1-.13*(h>.3));a=vezes(a,sorteia(142,i,.95,1.02));a=mis(liso('bdbab0'),a,j);m=np.clip(onda(143,1.6,1,10)-1.7,0,1);return mis(a,liso('b9935c'),m*1.1)
def divisoria():# divisória de repartição
    a=mis(liso('cfc3a6'),liso('dbd1b7'),.5+.22*onda(151,.7,4,128,1,.05));x=np.minimum(X,S-1-X);a=vezes(a,1-.5*np.exp(-((x-7)/1.)**2));a=np.where((x<7)[...,None],mis(liso('6f6a60'),liso('99948a'),x/7),a);return vezes(a,grao(152,.012))
def janela():
    q=np.minimum(np.minimum(X,S-1-X),np.minimum(Y,S-1-Y));a=mis(liso('26343c'),liso('5f7f8c'),.25+.6*(1-V)+.15*onda(161,1.5,1,10));r=np.clip(1-abs((U+V*.6)%1-.42)*9,0,1)*.28;a=mis(a,liso('bcd6dc'),r);f=(q<16)|(abs(X-S/2)<6)|(abs(Y-S*.36)<5);m=mis(liso('e8e3d6'),liso('c9c1ae'),.5+.3*onda(162,1.2,2,60));m=vezes(m,.8+.25*ss(0,5,q));a=np.where(f[...,None],m,a);g=(abs((X-S/2/7)%(S/7))<2.2)&(q>15);return np.where(g[...,None],liso('3d3f42'),a)
def lona():
    h=onda(171,1.7,1,9);a=vezes(liso('dcdcd8'),1+.035*h);a=vezes(a,relevo(6*h,.03));t=.985+.015*np.cos(X*np.pi)*np.cos(Y*np.pi);y=np.minimum(U,1-U)*S;a=vezes(a,1-.22*np.exp(-((y-6)/1.2)**2));return vezes(a,t*grao(172,.012))
def metal():
    a=mis(liso('c9ccce'),liso('dfe1e2'),.5+.2*onda(181,1.5,1,20));a=mis(a,liso('85572f'),np.clip(.45*(onda(182,1.2,2,70)-1.35),0,.85));a=vezes(a,1-.10*np.clip(onda(183,.8,6,128,.08,1),0,2));return vezes(a,grao(184,.012))
def papelao():
    a=mis(liso('b1804f'),liso('c79a68'),.5+.2*onda(191,1.3,1,30));a=vezes(a,.985+.02*np.cos(X*np.pi*.5));f=abs(Y-S/2)<17;a=np.where(f[...,None],mis(a,liso('d9c49a'),np.full((S,S),.7)),a);q=np.minimum(np.minimum(X,S-1-X),np.minimum(Y,S-1-Y));a=vezes(a,.7+.3*ss(0,5,q));i=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8));letra(i,'FRÁGIL',(20,196),34,(108,52,30));letra(i,'100% ORIGINAL',(18,26),24,(108,52,30));return np.asarray(i).astype(np.float32)/255*grao(192,.02)[...,None]
def cobogo():
    a=(U*4%1)*2-1;b=(V*4%1)*2-1;r=np.hypot(a,b);m=np.maximum(abs(a),abs(b));f=(m<.82)&(abs(r-.52)>.13);c=mis(liso('d8cbb2'),liso('c2b294'),.5+.3*onda(201,1.2,2,60));o=vezes(liso('241d18'),.7+.6*ss(-.8,.9,-b));c=vezes(c,.82+.25*ss(.9,.2,abs(m-.82)*4));return vezes(np.where(f[...,None],o,c),grao(202,.02))
def grama():
    a=mis(liso('6f7f3a'),liso('9fa354'),.5+.25*onda(211,1.3,1,40));g=onda(212,.35,10,128,1,.35);a=vezes(a,1+.22*g);return mis(a,liso('b98b52'),np.clip(.6*(onda(213,1.5,1,14)-.55),0,.85))
def granito():
    a=mis(liso('3b3a3d'),liso('57555a'),.5+.3*onda(221,1.,2,60));h,q=bolas(222,1300,.5,1.7);return mis(a,np.where((q>.7)[...,None],liso('c9c3bd'),liso('7c6f6a')),(h>.3)*.6)
def porta():
    a=mis(liso('7d5433'),liso('9b6f47'),.5+.25*onda(231,.9,2,128,1,.06));
    for x0,x1,y0,y1 in((.12,.88,.06,.44),(.12,.88,.52,.94)):
        d=np.minimum(np.minimum(U-x0,x1-U),np.minimum(V-y0,y1-V))*S;a=vezes(a,1-.45*np.exp(-(d/1.6)**2)+.22*np.exp(-((d-6)/2.4)**2))
    q=np.minimum(X,S-1-X);a=vezes(a,.55+.45*ss(0,5,q));p=np.hypot((U-.90)*S,(V-.5)*S*.5);a=np.where((p<6)[...,None],mis(liso('c9a24a'),liso('fff0b8'),(6-p)/6),a);return vezes(a,grao(232,.02))
def arquivo():# prateleira de pastas
    a=liso('2c2620');r=rng(241);cs=['8a3b2e','2f4d6b','4d5b3a','b48a3c','6b5a4a','d7cdb4','7a7f86','a9572f']
    for l in range(4):
        x=0.;y0=l*64+5;y1=l*64+58
        while x<S:
            w=5+r.random()*12;h=y0+r.random()*12;m=(X>=x)&(X<x+w-1)&(Y>=h)&(Y<y1);c=liso(cs[int(r.random()*8)]);z=(X-x)/w;a=np.where(m[...,None],vezes(c,.7+.6*np.sin(np.clip(z,0,1)*np.pi)),a);e=m&(Y>h+10)&(Y<h+24)&(z>.18)&(z<.82);a=np.where(e[...,None],liso('ece6d3'),a);x+=w
        t=(Y>=y1)&(Y<y1+6+(l==3)*6);a=np.where(t[...,None],vezes(liso('8f959b'),1-.4*(Y-y1)/7),a)
    a[:5]=liso('8f959b')[:5]*.8;return vezes(a,grao(242,.03))
def mercadoria():# muamba empilhada
    a=liso('241d22');r=rng(251);cs=['e23b3b','f2b52a','2b8fd6','37a85a','e86aa8','8d53c7','f4f1e8','18b3a8','ef7d2d']
    for l in range(4):
        x=0.;y1=l*64+59
        while x<S:
            w=12+r.random()*22;h=20+r.random()*30;m=(X>=x+.8)&(X<x+w-.8)&(Y>=y1-h)&(Y<y1);c=cs[int(r.random()*9)];d=cs[int(r.random()*9)];z=(X-x)/w;y=(y1-Y)/h;a=np.where(m[...,None],vezes(liso(c),.75+.35*z),a);e=m&(y>.35)&(y<.65)&(z>.15)&(z<.85);a=np.where(e[...,None],liso(d),a);x+=w
        t=(Y>=y1)&(Y<y1+5);a=np.where(t[...,None],liso('c9b48c')*(.6+.3*(l%2)),a)
    return vezes(a,grao(252,.02))
def roupa():# camisetas no cabide
    a=liso('1f1a20');r=rng(261);cs=['f2f0e8','e8433b','2c6fc2','f4c430','2e9a57','262a33','e67bb0','8fd0e8']
    x=-6.
    while x<S:
        w=16+r.random()*12;c=liso(cs[int(r.random()*8)]);z=(X-x)/w;m=(z>0)&(z<1)&(Y>22+10*abs(z-.5))&(Y<206+r.random()*34);a=np.where(m[...,None],vezes(c,.62+.42*np.sin(np.clip(z,0,1)*np.pi)+.06*np.sin(Y*.09+x)),a);x+=w*.86
    a=np.where((abs(Y-14)<3)[...,None],liso('b9bdc2'),a);return vezes(a,grao(262,.02))
def neutro():return vezes(liso('f2f0ec'),grao(271,.012)*(1+.03*onda(272,1.6,1,20)))
def piso_onibus():
    a=mis(liso('3f4247'),liso('4c5056'),.5+.2*onda(281,1.3,2,60));u=(U*16%1)-.5;v=(V*16%1)-.5;return vezes(a,1+.35*np.exp(-(u*u+v*v)*60))
def agua():return mis(liso('3f7d86'),liso('8fc3c0'),.4+.3*onda(291,1.4,2,30))
def cartaz():# cartazes colados uns por cima dos outros
    i=Image.new('RGB',(S,S),(176,164,142));d=ImageDraw.Draw(i);r=rng(301)
    T=[('VOTE','PERTO','#1d5fa8','#fff'),('SHOW','HOJE','#c8261f','#ffe14a'),('COMPRO','OURO','#f2c21f','#241a10'),('AMARRAÇÃO','EM 7 DIAS','#5a2a7a','#ffd9f0'),('FRETE','ZÉ DO CAMINHÃO','#f5f0e2','#1f6b3a'),('PROCURA-SE','CACHORRO','#fff','#222'),('VENDO','ESTE MURO','#fff8dc','#b8301f'),('BINGO','SÁBADO','#1f8f4d','#fff')]
    for k,(a,b,f,c) in enumerate(T*2):
        w,h=78+int(r.random()*20),84+int(r.random()*30);x,y=(k%4)*64-8+int(r.random()*12),(k//4)*66-8+int(r.random()*14);p=Image.new('RGBA',(w,h),f);q=ImageDraw.Draw(p);letra(p,a,(w/2,h*.34),max(11,int(1.45*w/len(a))),c,anchor='mm');letra(p,b,(w/2,h*.62),max(9,int(1.4*w/len(b))),c,anchor='mm');q.rectangle([3,3,w-4,h-4],outline=c,width=2);p=p.rotate(r.uniform(-4,4),expand=True,resample=Image.BICUBIC)
        for dx in(-S,0,S):
            for dy in(-S,0,S):i.paste(p,(x+dx,y+dy),p)
    a=np.asarray(i).astype(np.float32)/255;a=mis(a,liso('cbbfa6'),np.clip(.8*(onda(302,1.2,2,60)-.9),0,.9));return vezes(a,1-.25*fenda(303,6))*np.array([1,.98,.92])
def guarda():# portas de guarda-volumes: ventilação, número e fechadura
    i=Image.new('RGB',(S,S),(214,218,220));d=ImageDraw.Draw(i);r=rng(311);q=S//4
    for b in range(4):
        for a in range(4):
            x,y=a*q,b*q;t=int(196+r.random()*46);d.rectangle([x,y,x+q-1,y+q-1],fill=(58,62,66));d.rectangle([x+2,y+2,x+q-3,y+q-3],fill=(t,t+3,t+5));d.line([x+2,y+q-3,x+2,y+2,x+q-3,y+2],fill=(min(255,t+26),)*3,width=2);d.line([x+3,y+q-4,x+q-4,y+q-4,x+q-4,y+3],fill=(t-52,)*3,width=2)
            for k in range(3):d.rectangle([x+14,y+9+5*k,x+q-15,y+10+5*k],fill=(70,74,78));d.line([x+14,y+11+5*k,x+q-15,y+11+5*k],fill=(236,238,240))
            d.rectangle([x+18,y+29,x+q-19,y+42],fill=(250,248,236));letra(i,str(101+4*b+a),(x+q/2,y+35.5),11,(30,30,34),anchor='mm');d.ellipse([x+q-17,y+44,x+q-9,y+52],fill=(120,124,128));d.ellipse([x+q-15,y+46,x+q-11,y+50],fill=(28,28,30))
            if r.random()<.22:c=['#d8433a','#2b8fd6','#f2c21f','#2f8f55'][int(r.random()*4)];x0,y0=x+8+int(r.random()*12),y+44+int(r.random()*5);d.rectangle([x0,y0,x0+14,y0+9],fill=c)
    a=np.asarray(i).astype(np.float32)/255;return vezes(a,(1-.16*np.clip(onda(312,1.5,1,30),0,2))*grao(313,.015))
def fruta():# a banca vista de cima: caixotes cheios
    i=Image.new('RGB',(S,S),(92,58,32));d=ImageDraw.Draw(i);r=rng(321);q=S//2
    for n,(c,R) in enumerate([((240,138,24),11),((206,38,30),9),((96,164,42),8),((236,196,40),10)]):
        x,y=(n%2)*q,(n//2)*q;d.rectangle([x+4,y+4,x+q-5,y+q-5],fill=tuple(int(v*.30) for v in c))
        P=[(x+12+r.random()*(q-24),y+12+r.random()*(q-24)) for _ in range(150)]
        for u,v in P:
            k=.78+.3*r.random();e=R*(.86+.28*r.random())
            for f,g in((1.,.52),(.86,.80),(.62,1.),(.24,1.26)):o=e*(1-f)*.42;d.ellipse([u-e*f-o,v-e*f-o,u+e*f-o,v+e*f-o],fill=tuple(min(255,int(w*k*g+(26 if f<.3 else 0))) for w in c))
        for m in range(3):d.rectangle([x+m,y+m,x+q-1-m,y+q-1-m],outline=(168-20*m,122-16*m,74-12*m))
        d.rectangle([x,y,x+q-1,y+5],fill=(176,128,80));d.rectangle([x,y+q-6,x+q-1,y+q-1],fill=(148,104,62))
    return np.asarray(i).astype(np.float32)/255
NOMES=['terra','brita','reboco','barrado','tijolo','concreto','laje','asfalto','calcada','madeira','caixote','portao','telha','zinco','enrola','azulejo','ladrilho','granilite','forro','divisoria','janela','lona','metal','papelao','cobogo','grama','granito','porta','arquivo','mercadoria','roupa','neutro','piso_onibus','agua','cartaz','guarda','fruta']
if __name__=='__main__':
    C=8;L=-(-len(NOMES)//C);F=Image.new('RGB',(C*S,L*S));meio={}
    for i,n in enumerate(NOMES):
        a=np.clip(globals()[n](),0,1).astype(np.float32);meio[n]=[round(float(x),3) for x in (a**2.2).reshape(-1,3).mean(0)];F.paste(Image.fromarray((a*255+.5).astype(np.uint8)),((i%C)*S,(i//C)*S))
    if len(sys.argv)>1:F.save(sys.argv[1])
    else:
        import json;F.save('art/ps/texturas.webp',quality=82,method=6);json.dump({'nomes':NOMES,'colunas':C,'media':meio},open('art/ps/texturas.json','w'),separators=(',',':'))
