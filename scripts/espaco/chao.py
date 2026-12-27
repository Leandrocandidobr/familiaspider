# O chão de cada cidade visto de cima, em quatro tamanhos:
# 1: a foto da cidade; 2: 12 km; 3: 200 km; 4: 2400 km. Norte pra cima em 3 e 4;
# em 1 e 2, o eixo do jogo (-z pra cima).
import numpy as np, cv2, pickle, sys
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
exec(open('/tmp/ceu/ruido.py').read())
E=np.array(Image.open('art/espaco/terra.webp').convert('RGB')).astype(np.float32)
polis=pickle.load(open('polis.pkl','rb'))
C={'goiania':(-16.68,-49.26),'manhattan':(40.75,-73.98),'bistro':(48.86,2.35),'shibuya':(35.66,139.7)}
mist=lambda a,b,k:a*(1-k[...,None])+b*k[...,None]
cor=lambda *c:np.array(c,np.float32)
passo=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def costa(la,lo,L,N):
    S=N/L;m=np.zeros((N,N),np.uint8);k=np.cos(np.radians(la));w=L/111e3/k
    for P in polis:
        q=P[0]
        if q[:,0].max()<lo-w or q[:,0].min()>lo+w or q[:,1].max()<la-w or q[:,1].min()>la+w:continue
        def f(r):
            y=(r[:,1]-la)*110570*S;kk=k if L<5e5 else np.cos(np.radians(r[:,1]));x=(r[:,0]-lo)*111320*kk*S;return np.int32(np.round(np.stack([x+N/2,N/2-y],1)*16))
        cv2.fillPoly(m,[f(P[0])],255,cv2.LINE_AA,4)
        for r in P[1:]:cv2.fillPoly(m,[f(r)],0,cv2.LINE_AA,4)
    return m.astype(np.float32)/255
def terra_cor(la,lo,L,N):
    # A cor da terra no mapa do mundo, sem o contorno das costas.
    y,x=np.mgrid[0:N,0:N];S=L/N;lat=la-(y-N/2)*S/110570;lon=lo+(x-N/2)*S/(111320*np.cos(np.radians(lat if L>5e5 else la)))
    r,g,b=E[...,0],E[...,1],E[...,2];ok=((g>b*1.12)&(g>70)).astype(np.float32);ok=cv2.erode(ok,np.ones((3,3)))
    num=cv2.GaussianBlur(E*ok[...,None],(0,0),2.2);den=cv2.GaussianBlur(ok,(0,0),2.2);n2=cv2.GaussianBlur(E*ok[...,None],(0,0),9);d2=cv2.GaussianBlur(ok,(0,0),9)
    n3=cv2.GaussianBlur(E*ok[...,None],(0,0),40);d3=cv2.GaussianBlur(ok,(0,0),40);F=(num+n2*.04+n3*.004+cor(122,166,84)*2e-4)/(den+d2*.04+d3*.004+2e-4)[...,None]
    return cv2.remap(F.astype(np.float32),((lon+180)/360*2048-.5).astype(np.float32),((90-lat)/180*1024-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def mar(d,px,N,s=1.):
    # d: distância da costa em km
    n=fbm(N,[(3,.5),(9,.3),(31,.2)],77);k=passo(0,95*s,d+n*18*s);c=mist(np.broadcast_to(cor(92,178,214),(N,N,3)),np.broadcast_to(cor(30,104,176),(N,N,3)),k);k=passo(60*s,520*s,d);return mist(c,np.broadcast_to(cor(24,78,150),(N,N,3)),k)
def nivel4(n):
    la,lo=C[n];N,L=1024,2400e3;m=costa(la,lo,L,N);t=terra_cor(la,lo,L,N);px=L/N/1e3
    r=fbm(N,[(6,.4),(17,.3),(48,.2),(128,.12)],n_seed(n));t=t*(1+.26*r)[...,None];d=edt(m<.5)*px;s=mar(d,px,N)
    di=edt(m>.5)*px;out=mist(s,t,m);bor=np.exp(-(np.where(m>.5,di,d)/3.4)**2)*.72;out=mist(out,np.broadcast_to(cor(28,48,92),out.shape),bor)
    return out,m
n_seed=lambda n:{'goiania':3,'manhattan':14,'bistro':25,'shibuya':36}[n]
def campos(N,cel,seed,cores,pivos=0,L=1.):
    # Roças: polígonos de cores, com a terra dos caminhos entre elas.
    r=np.random.default_rng(seed);n=int((N/cel)**2);p=r.uniform(0,N,(n,2)).astype(np.float32);y,x=np.mgrid[0:N,0:N].astype(np.float32)
    x=x+6*fbm(N,[(9,1.)],seed+1)*cel/20;y=y+6*fbm(N,[(9,1.)],seed+2)*cel/20
    from scipy.spatial import cKDTree
    d,i=cKDTree(p).query(np.stack([x.ravel(),y.ravel()],1),k=2,workers=-1);i0=i[:,0].reshape(N,N);b=(d[:,1]-d[:,0]).reshape(N,N)
    pal=np.array(cores,np.float32)[r.integers(0,len(cores),n)]*r.uniform(.88,1.12,(n,1));o=pal[i0]
    a=r.uniform(0,np.pi,n)[i0];li=np.sin((x*np.cos(a)+y*np.sin(a))*2.2);o=o*(1+.045*li)[...,None]
    o=mist(o,np.broadcast_to(cor(176,146,108),o.shape),np.exp(-(b/1.1)**2)*.55)
    for _ in range(pivos):
        cx,cy=r.uniform(0,N,2);R=r.uniform(.35,.6)*cel;q=np.hypot(x-cx,y-cy);w=np.clip(R-q+.5,0,1);ang=np.arctan2(y-cy,x-cx);cc=np.array(cores[r.integers(0,3)],np.float32)*r.uniform(.8,1.0);o=mist(o,np.broadcast_to(cc,o.shape),w*.92);o=mist(o,np.broadcast_to(cor(120,150,80),o.shape),np.exp(-((ang-r.uniform(-3,3))/.03)**2)*w*.6)
    return o
def rio(N,pts,larg,seed,amp=.02):
    r=np.random.default_rng(seed);pts=np.array(pts,np.float32)*N;m=np.zeros((N,N),np.uint8);out=[]
    for a,b in zip(pts[:-1],pts[1:]):
        k=24
        for i in range(k):out.append(a+(b-a)*i/k)
    out.append(pts[-1]);out=np.array(out);j=np.cumsum(r.normal(0,1,(len(out),2)),0);j-=np.linspace(j[0],j[-1],len(j));out+=j*amp*N/6
    out=cv2.GaussianBlur(out.reshape(-1,1,2),(1,5),1.4).reshape(-1,2)
    cv2.polylines(m,[np.int32(out*16)],False,255,larg,cv2.LINE_AA,4);return m.astype(np.float32)/255
def urbano(N,seed,claro=(196,190,182),escuro=(120,120,126),g=2.0):
    a=fbm(N,[(64,.4),(128,.35),(256,.25)],seed);r=np.random.default_rng(seed).uniform(-1,1,(N,N)).astype(np.float32);k=np.clip(.55+.5*a+.22*r,0,1);return mist(np.broadcast_to(cor(*escuro),(N,N,3)),np.broadcast_to(cor(*claro),(N,N,3)),k)
def nivel3(n,m4):
    la,lo=C[n];N,L=1024,200e3;m=costa(la,lo,L,N);px=L/N/1e3;t=terra_cor(la,lo,L,N);y,x=np.mgrid[0:N,0:N].astype(np.float32);X=(x-N/2)*px;Y=(N/2-y)*px  # km leste, norte
    s=n_seed(n);r=fbm(N,[(5,.4),(13,.3),(37,.2),(101,.1)],s+5);t=t*(1+.24*r)[...,None];d0=np.hypot(X,Y)
    verde=passo(.05,.35,fbm(N,[(7,.5),(19,.3),(61,.2)],s+6))
    if n=='goiania':
        c=campos(N,15,5,[(150,172,84),(172,178,96),(118,150,70),(196,176,112),(140,160,80),(176,140,92),(96,134,62)],90);t=mist(t,c,np.full((N,N),.62));t=mist(t,np.broadcast_to(cor(74,118,54),t.shape),verde*.75)
        cid=1-passo(.55,1.0,d0/17+.42*fbm(N,[(9,.6),(23,.4)],s+7));k2=0*cid
        for cx,cy,R in[(-10,-15,5),(24,-8,4),(-28,22,3.4),(33,31,5.5),(5,38,3),(-52,-22,3),(60,-40,3.4),(-70,48,3)]:k2=np.maximum(k2,1-passo(.4,1,np.hypot(X-cx,Y-cy)/R+.35*fbm(N,[(19,.6),(41,.4)],s+8)))
        cid=np.maximum(cid,k2);w=np.maximum(rio(N,[(.62,.0),(.56,.25),(.535,.43),(.44,.58),(.36,.8),(.30,1)],2,4),rio(N,[(1,.42),(.8,.5),(.66,.62),(.6,.8),(.52,1)],2,5))
    elif n=='manhattan':
        t=mist(t,np.broadcast_to(cor(80,122,62),t.shape),verde*.7);cid=1-passo(.5,1.05,np.hypot((X-2)/1.25,Y+2)/38+.40*fbm(N,[(8,.6),(21,.4)],s+7));cid=np.maximum(cid,(1-passo(.3,1,np.abs(Y-X*.24-6)/9))*passo(0,8,X)*(1-passo(30,95,X)));w=0*cid
    elif n=='bistro':
        c=campos(N,13,9,[(164,184,96),(186,182,104),(134,164,82),(206,190,126),(150,172,86),(214,196,110)],0);t=mist(t,c,np.full((N,N),.66));t=mist(t,np.broadcast_to(cor(70,116,58),t.shape),verde*.72)
        cid=1-passo(.5,1.0,d0/19+.42*fbm(N,[(9,.6),(23,.4)],s+7));w=rio(N,[(.72,.80),(.62,.62),(.53,.53),(.49,.50),(.47,.54),(.44,.47),(.40,.52),(.36,.44),(.25,.42),(.12,.34),(0,.30)],3,12,.03)
    else:
        serra=passo(28,62,-X+.35*Y+22*fbm(N,[(6,.6),(15,.4)],s+9));h=fbm(N,[(10,.35),(24,.3),(58,.2),(130,.15)],s+10);sx=cv2.Sobel(h.astype(np.float32),cv2.CV_32F,1,0)-cv2.Sobel(h.astype(np.float32),cv2.CV_32F,0,1);rel=np.clip(1+sx*1.1,.74,1.24)
        t=mist(t,cor(74,112,62)*rel[...,None],serra);t=mist(t,np.broadcast_to(cor(80,124,64),t.shape),verde*.5*(1-serra));cid=(1-passo(.5,1.05,np.hypot(X-6,(Y-4)/.95)/50+.34*fbm(N,[(8,.6),(21,.4)],s+7)))*(1-serra*.9);w=rio(N,[(.40,.18),(.50,.30),(.55,.42),(.57,.50)],2,31)
        f=np.hypot(X+88,Y+33);t=mist(t,cor(112,96,100)*np.clip(1+(-(X+88)+(Y+33))/26,.7,1.3)[...,None],1-passo(6,14,f));t=mist(t,np.broadcast_to(cor(246,248,252),t.shape)*np.clip(1+(-(X+88)+(Y+33))/40,.8,1.05)[...,None],1-passo(3.0,5.2,f+1.4*fbm(N,[(60,1.)],3)))
    u=urbano(N,s+11,(204,196,186) if n!='shibuya' else (198,200,204));t=mist(t,u,np.clip(cid,0,1)*(.90-.55*verde*(cid<.98)))
    d=edt(m<.5)*px;sea=mar(d,px,N,.16);t=mist(t,np.broadcast_to(cor(66,140,190),t.shape),np.clip(w,0,1)*.9);out=mist(sea,t,m)
    di=edt(m>.5)*px;out=mist(out,np.broadcast_to(cor(238,226,190),out.shape),np.exp(-(np.where(m>.5,di,d+2)/.32)**2)*.5*(n in('manhattan','shibuya')));return out
def foto(n):
    a=cv2.cvtColor(cv2.imread(f'f-{n}.png'),cv2.COLOR_BGR2RGB).astype(np.float32);g=a.mean(-1,keepdims=True);a=g+(a-g)*1.28;a=a*cor(1.10,1.09,1.03)
    if n=='manhattan':a=a*1.18+cor(20,28,44)
    return np.clip(a,0,255)
def bairros(N,src,cel,seed,esc,rua=(92,92,100)):
    # Pedaços da própria cidade, girados, um por bairro.
    r=np.random.default_rng(seed);from scipy.spatial import cKDTree
    n=int((N/cel)**2);p=r.uniform(-cel,N+cel,(n,2)).astype(np.float32);y,x=np.mgrid[0:N,0:N].astype(np.float32);wx=x+cel*.25*fbm(N,[(11,1.)],seed+1);wy=y+cel*.25*fbm(N,[(11,1.)],seed+2)
    d,i=cKDTree(p).query(np.stack([wx.ravel(),wy.ravel()],1),k=2,workers=-1);i0=i[:,0].reshape(N,N);b=(d[:,1]-d[:,0]).reshape(N,N)
    a=r.uniform(0,2*np.pi,n)[i0];H,W=src.shape[:2];ox=r.uniform(.3,.7,n)[i0]*W;oy=r.uniform(.3,.7,n)[i0]*H;px,py=p[i0,0],p[i0,1];dx,dy=(x-px)*esc,(y-py)*esc
    mx=ox+dx*np.cos(a)-dy*np.sin(a);my=oy+dx*np.sin(a)+dy*np.cos(a);src2=cv2.GaussianBlur(src,(0,0),esc*.42) if esc>1.2 else src
    o=cv2.remap(src2.astype(np.float32),mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101);o*=r.uniform(.93,1.07,n)[i0][...,None];return mist(o,np.broadcast_to(cor(*rua),o.shape),np.exp(-(b/1.5)**2)*.8)
def nivel2(n):
    N,L=1024,12e3;m=L/N;s=n_seed(n);y,x=np.mgrid[0:N,0:N].astype(np.float32);X=(x-N/2)*m;Z=(y-N/2)*m;f=foto(n) if n!='bistro' else foto('goiania')
    if n=='goiania':
        esc=m/(3200/1024);casas=np.vstack([f[70:380,265:500],f[70:380,545:760][:,:235] if f[70:380,545:760].shape[1]>=235 else f[70:380,265:500]]) if False else f[80:300,262:498]
        u=bairros(N,np.vstack([casas,f[790:950,300:536]]),52,s,esc);k=np.hypot((X)/1.0,(Z+640)/1.25)/3900+.34*fbm(N,[(5,.6),(13,.4)],s+3);cid=1-passo(.82,.94,k)
        c=campos(N,64,5,[(140,166,80),(166,172,94),(112,146,68),(192,172,110),(132,156,78),(178,136,90)],9);v=passo(.12,.34,fbm(N,[(6,.5),(17,.3),(53,.2)],s+6));c=mist(c,cor(72,112,52)*(1+.25*fbm(N,[(120,1.)],8))[...,None],v*.9);o=mist(c,u,cid)
        park=passo(.42,.52,fbm(N,[(8,.6),(19,.4)],s+9));o=mist(o,cor(84,128,58)*(1+.2*fbm(N,[(120,1.)],9))[...,None],park*cid);w=rio(N,[(.86,.0),(.80,.2),(.70,.33),(.66,.5),(.72,.7),(.66,1)],5,4,.03);mata=cv2.GaussianBlur(w,(0,0),7)*2.4;o=mist(o,np.broadcast_to(cor(70,112,52),o.shape),np.clip(mata,0,.9));o=mist(o,np.broadcast_to(cor(104,120,96),o.shape),w)
        for P in[[(.5,.44),(.5,1.0)],[(.5,.30),(.47,0)],[(.42,.44),(.0,.62)],[(.58,.42),(1,.30)],[(.55,.50),(.9,1.0)],[(.45,.33),(.05,.05)]]:o=mist(o,np.broadcast_to(cor(98,98,106),o.shape),rio(N,P,3,int(P[1][0]*99),.006)*.95)
        cx,cz,cl=0,-640,3200;jan=(X>-835)&(X<840)&(Z>-2075)&(Z<790)
    elif n=='shibuya':
        esc=m/(1240/1024);u=bairros(N,f[150:900,120:560],60,s,esc,(70,72,82));o=u;torres=passo(.25,.5,fbm(N,[(7,.6),(17,.4)],s+3));r=np.random.default_rng(5).uniform(0,1,(N,N)).astype(np.float32);o=o*(1+.16*(cv2.GaussianBlur(r,(0,0),1.2)-.5)*2*torres)[...,None]
        for cx_,cz_,rx,rz in[(-300,-1750,620,880),(1650,350,330,520),(2900,-2300,560,420),(-2600,2300,380,300),(3600,1500,300,460),(700,3300,420,260),(-3900,-1500,330,360)]:
            q=np.hypot((X-cx_)/rx,(Z-cz_)/rz)+.22*fbm(N,[(14,1.)],int(abs(cx_))%97);mata=fbm(N,[(60,.35),(150,.35),(300,.3)],6);cl=passo(.02,.22,fbm(N,[(26,.6),(70,.4)],7));pq=mist(cor(58,98,50)*(1+.75*mata)[...,None],cor(142,172,96)*(1+.12*mata)[...,None],cl);tr=np.abs(fbm(N,[(22,1.)],8));pq=mist(pq,np.broadcast_to(cor(206,194,164),pq.shape),np.exp(-(tr/.016)**2)*.8);lag=passo(.42,.46,fbm(N,[(30,1.)],9));pq=mist(pq,np.broadcast_to(cor(74,128,150),pq.shape),lag);o=mist(o,pq,1-passo(.92,1.04,q))
        w=rio(N,[(1,.60),(.86,.72),(.74,.86),(.62,1.0)],4,8,.02);o=mist(o,np.broadcast_to(cor(80,120,140),o.shape),w)
        for P in[[(0,.34),(.45,.47),(.55,.52),(1,.44)],[(.40,0),(.47,.42),(.52,.62),(.44,1)],[(.0,.85),(.5,.55)],[(.55,.5),(.95,.95)]]:o=mist(o,np.broadcast_to(cor(168,164,160),o.shape),rio(N,P,3,int(P[1][1]*99),.008)*.9)
        cx,cz,cl=0,-20,1240;jan=(np.abs(X)<590)&(np.abs(Z+20)<590)
    elif n=='bistro':
        # Uma cidade europeia: telhados vermelhos, o rio, e as roças em volta.
        tel=f[780:970,320:700];tel=np.clip(tel*cor(1.06,.98,.92),0,255);esc=m/(3200/1024)*.62;u=bairros(N,tel,30,s,esc,(168,156,140));k=np.hypot(X,Z)/2300+.36*fbm(N,[(5,.6),(13,.4)],s+3);cid=1-passo(.80,.94,k)
        c=campos(N,46,9,[(164,184,96),(192,184,106),(134,164,82),(212,192,126),(150,172,86),(222,200,112)],0);v=passo(.15,.36,fbm(N,[(6,.5),(17,.3),(53,.2)],s+6));c=mist(c,cor(68,108,54)*(1+.25*fbm(N,[(120,1.)],8))[...,None],v*.9);o=mist(c,u,cid)
        park=passo(.46,.54,fbm(N,[(9,.6),(23,.4)],s+9));o=mist(o,np.broadcast_to(cor(86,132,62),o.shape),park*cid);w=rio(N,[(1,.62),(.8,.60),(.64,.50),(.52,.47),(.40,.53),(.30,.66),(.14,.62),(0,.70)],15,12,.02);o=mist(o,np.broadcast_to(cor(226,214,190),o.shape),np.clip(cv2.GaussianBlur(w,(0,0),2)*1.7,0,1)*.8);o=mist(o,np.broadcast_to(cor(62,128,164),o.shape),w)
        for P in[[(.5,.5),(.2,.0)],[(.5,.5),(1,.2)],[(.5,.5),(.75,1)],[(.5,.5),(0,.4)]]:o=mist(o,np.broadcast_to(cor(210,200,180),o.shape),rio(N,P,2,int(P[1][1]*99)+3,.01)*(1-w)*.9)
        return o
    k=cl/1024;fx=(X-cx+cl/2)/k-.5;fz=(Z-cz+cl/2)/k-.5;q=cv2.remap(cv2.GaussianBlur(f,(0,0),max(.6,m/k*.42)),fx.astype(np.float32),fz.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    a=cv2.GaussianBlur(jan.astype(np.float32),(0,0),1.6);return mist(o,q,a)
def salva(o,p,q=78):
    Image.fromarray(np.uint8(np.clip(o,0,255))).save(p,quality=q,method=6)
if __name__=='__main__':
    import os;os.makedirs('sai',exist_ok=True);ver=[]
    for n in C:
        o4,m=nivel4(n);o3=nivel3(n,m);linha=[o3,o4]
        if n!='manhattan':o2=nivel2(n);linha=[o2]+linha;salva(o2,f'sai/{n}-2.webp',74)
        else:linha=[foto(n)]+linha
        if n!='bistro':salva(foto(n),f'sai/{n}-1.webp',72)
        salva(o3,f'sai/{n}-3.webp',74);salva(o4,f'sai/{n}-4.webp',78);ver.append(np.hstack([cv2.resize(np.float32(np.clip(a,0,255)),(512,512),interpolation=cv2.INTER_AREA) for a in linha]))
    v=np.vstack([np.hstack(ver[:2]),np.hstack(ver[2:])]);cv2.imwrite('/tmp/chao.jpg',cv2.cvtColor(np.uint8(v),cv2.COLOR_RGB2BGR))
