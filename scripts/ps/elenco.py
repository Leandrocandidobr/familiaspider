# Caricaturas de President Strike
from gente import *

def sorriso(s,largura):
    def arco(q):
        x,y,z=q.T
        return np.column_stack((x,y+.058-.007*(x/largura)**2,z-.095+.011*(x/largura)**2))
    for cor,w,h,z in [('#6b3026',largura,.007,0),('#fff6df',largura*.88,.004,.0015)]:
        s.cabelo(lambda q,w=w,h=h,z=z:elip(arco(q),(0,z,z),(w,h,.004)),cor,(-.04,-.075,.065),(.04,-.032,.108),220,.0016,.2,60)

def grisalho(s,base,claro):
    def cor(p,n):
        x,y,z=s.H(p).T
        t=.18+.13*np.sin(970*x+270*y+125*z)+.36*ss(.055,.085,abs(x))
        return hexa(base)+(hexa(claro)-hexa(base))*t[:,None]
    return cor
from gente import *
def cachos(q,f,lado=.021,r=.0145,k=.006,semente=7,funda=.004):
    """f coberta de cachinhos: em cada casa de uma grade torta, uma bola se o meio dela cai dentro da forma."""
    b=np.floor(q/lado).astype(int);D=np.full(len(q),1.,np.float32)
    for o in np.ndindex(3,3,3):
        c=b+np.array(o)-1;h=(c*np.array([73856093,19349663,83492791])).sum(1)+semente*7919;j=np.stack([np.sin(h*1.31+i*2.1)*43758.5453%1. for i in range(3)],1);m=((c+.5+(j-.5)*.62)*lado).astype(np.float32);dentro=f(m)<-r*.15;d=np.linalg.norm(q-m,axis=1)-r*(.80+.38*j[:,0]);d=np.where(dentro,d,1.).astype(np.float32);D=sm(D,d,k)
    return sm(D,f(q)+r*.55+funda,.006)
def raio(q):return np.linalg.norm(q[:,[0,2]],axis=1)
def capa(q,g=.010):# a forma do crânio, um pouco maior: base de cabelo e chapéu
    return elip(q,(0,.026,-.014),(.0775+g,.0955+g,.0975+g))
def atras(q):# cabelo curto: na nuca inteiro, dos lados só depois da têmpora
    return np.where(q[:,2]>-.05,.040-np.abs(q[:,0]),-.05)
def molusco():
    J=juntas(perna=.84,tronco=.96,ombro=1.02,braco=.90);s=Gente('molusco',J,1.17,barriga=.058,cintura=1.08,grosso=.98,coxa=1.05,queixo=.95,gordo=.75,nariz=1.55,nariz_largo=1.35,orelha=1.22,papada=.8,sorriso=.7,boca=1.15,nuca=1.05);s.pc='#dba07c'
    s.k.update(gordo=.46,nariz=1.12,nariz_largo=1.26,orelha=1.,sorriso=1.05)
    s.cabeca(s.pc,barba='#c8c4bd',forca=.85,rubor=.19).olhos('#61432a',abre=.65).sobrancelha('#918277',1.05,-.28,-.15)
    def barba(q):
        u=q.copy();u[:,0]=abs(u[:,0])
        d=sm(cap(u,(.066,-.037,.028),(.047,-.085,.052),.011,.021),cap(u,(.047,-.085,.052),(0,-.106,.054),.021,.031),.023)
        d=sm(d,cap(u,(0,-.041,.102),(.036,-.048,.084),.008,.010),.009)
        d=sm(d,cap(u,(.036,-.048,.084),(.043,-.084,.062),.010,.016),.009)
        return d+.0013*np.sin(700*u[:,0]+130*u[:,1]+310*u[:,2])
    s.cabelo(barba,grisalho(s,'#ccc6bc','#fffdf5'),(-.09,-.15,-.01),(.09,-.02,.12),1900,.0028,.1,460)
    sorriso(s,.030)
    s.cabelo(lambda q:np.maximum(np.maximum(np.maximum(capa(q,.0085)+.0016*np.sin(q[:,1]*420+q[:,2]*160),q[:,1]-.045),-.052-q[:,1]),np.maximum(q[:,2]-.022,atras(q))),'#8f8a86',(-.10,-.07,-.125),(.10,.06,.05),500)
    # chapéu de mafioso: copa vincada, fita e aba virada
    C='#2b2a2e';h=.050
    def copa(q):y=q[:,1]-h;v=.018*np.exp(-(q[:,0]/.020)**2)+.012*np.exp(-((np.abs(q[:,0])-.052)**2+(q[:,2]-.055)**2)/.0005);e=np.hypot(q[:,0]/(.0905-.10*np.clip(y,0,1)),(q[:,2]+.010)/(.107-.10*np.clip(y,0,1)))-1;return smx(e*.09,np.maximum(y-(.098-v),-.012-y),.018)
    s.cabelo(copa,C,(-.12,.03,-.14),(.12,.17,.13),700,.0042,.08);s.cabelo(lambda q:np.maximum(copa(q)-.0032,np.abs(q[:,1]-h-.017)-.013),'#8c1f24',(-.12,.04,-.14),(.12,.10,.13),260,.0042,.2)
    def aba(q):r=np.hypot(q[:,0]/.150,(q[:,2]+.008)/.170);y=h-.002+.030*np.clip(r-.62,0,1)**1.4*np.abs(q[:,0])/.12*1.5-.018*np.clip(q[:,2]-.06,0,1)/.1;return np.maximum(np.abs(q[:,1]-y)-.0042,(r-1)*.15)
    s.cabelo(aba,C,(-.17,.02,-.20),(.17,.11,.185),620,.0048,.08)
    s.camisa('#f4f1ea',.013,.50,None).calca('#22222a',.016,brilho=.05).cinto('#3a2418').sapatos('#2a1a14').maos('#dba07c')
    # braços de fora, mangas dobradas, suspensório
    s.poe(lambda p:np.maximum(s.bracos(p,.0,1.),J[8][0]*.92-np.abs(p[:,0])),'#dba07c',(-J[9][0]-.02,1.2,-.16),(J[9][0]+.02,1.55,.08),.0062,420,None,.1,fino=110)
    s.poe(lambda p:np.maximum(s.bracos(p,.021,1.),np.abs(np.abs(p[:,0])-J[8][0]*.93)-.022),'#ebe7de',(-J[8][0]-.03,1.2,-.18),(J[8][0]+.03,1.6,.10),.0055,300,None,.03,fino=70)
    for q in(1,-1):s.poe(lambda p,q=q:np.maximum(np.maximum(np.abs(s.tronco(p,.017))-.0045,np.abs(p[:,0]*q-(.070+.10*np.clip(p[:,1]-1.02,0,1)*np.where(p[:,2]>0,.3,-.25)))-.0135),J[0][1]+.07-p[:,1]),'#7a1f22',(-.22,J[0][1]+.05,-.24),(.22,J[7][1]+.09,.36),.005,420,None,.15,fino=90)
    for i in range(3):s.bola((0,J[7][1]-.10-.085*i),.0075,'#cfc9bd',.3,e=.013)
    return s
def bigode():
    J=juntas(perna=1.03,tronco=1.04,ombro=1.12,braco=1.02);s=Gente('bigode',J,1.15,peito=1.08,barriga=.035,cintura=1.12,grosso=1.10,coxa=1.06,queixo=1.12,gordo=.45,nariz=1.15,nariz_largo=1.25,orelha=.95,nuca=1.15,papada=.3);s.pc='#c98b62'
    s.k.update(sorriso=.95,boca=1.22,nariz=.93,gordo=.52,maxilar=1.09)
    s.cabeca(s.pc,rubor=.16).olhos('#392718',abre=.54,bravo=-.12).sobrancelha('#382c28',1.26,.12,-.25,1.16)
    sorriso(s,.029)
    P='#14100f'
    # o bigode: dois cachos grossos que descem dos lados
    def big(q):x=q.copy();x[:,0]=np.abs(x[:,0]);return somas(.008,cap(x,(.002,-.040,.101),(.026,-.045,.094),.0098,.0112),cap(x,(.026,-.045,.094),(.045,-.064,.074),.0112,.0062))+.0016*np.sin(x[:,0]*620+x[:,1]*240)
    s.cabelo(big,grisalho(s,P,'#807975'),(-.062,-.085,.05),(.062,-.02,.125),620,.0026,.14,140)
    def curto(q):
        x,y,z=q.T
        linha=.064+.008*np.sin(48*x)**2-.12*ss(.056,-.034,z)
        return np.maximum(capa(q,.013)+.0019*np.sin(500*x+190*y)*np.cos(300*z),linha-y)
    s.cabelo(curto,grisalho(s,'#212327','#acb2b5'),(-.11,-.07,-.14),(.11,.15,.12),1700,.0038,.18,400)
    s.paleto('#234a9a',camisa='#f4f4f2',gravata='#b3202c',lapela='#1b3b80').calca('#21458f',.015).sapatos('#17120f').maos('#c98b62',1.05)
    faixa(s,['#e9bd2c','#f7f4ea','#c22f2f']);s.bola((.115,J[3][1]+.055),.013,'#e9bd2c',.8,e=.030);return s
def faixa(s,cores,e=.030,larg=.092):# do ombro direito ao quadril esquerdo
    J=s.J;y1=J[7][1]+.05;y0=J[0][1]+.02;n=len(cores)
    for i,c in enumerate(cores):
        o=(i-(n-1)/2)*larg/n
        def d(p,o=o):t=(y1-p[:,1])/(y1-y0);x=-.118+.262*t+np.where(p[:,2]>0,0,0);u=np.where(p[:,2]>-.02,(p[:,0]-x),(-(p[:,0])-(-.118+.262*t))*-1.+0*t)*.86;u=np.where(p[:,2]>-.02,u,(p[:,0]-(-.118+.262*t))*.86);return np.maximum(np.maximum(np.abs(sm(s.tronco(p,e),s.bracos(p,e*.86,.3),.035)+.018*0)-.0040,np.abs(u-o)-larg/n/2-.0006),y0-.04-p[:,1])
        s.poe(d,c,(-.30,y0-.05,-.26),(.30,y1+.09,.40),.0052,420,None,.3,fino=110)
def sovietico():
    J=juntas(perna=1.0,tronco=1.02,ombro=1.10);s=Gente('sovietico',J,1.12,peito=1.05,cintura=1.12,barriga=.012,grosso=1.10,queixo=1.22,maxilar=1.16,gordo=.05,nariz=1.05,orelha=.95,nuca=1.12,boca=.95);s.pc='#edbfa2'
    s.cabeca('#edbfa2',barba='#b9a48c',forca=.22,rubor=.40).olhos('#5f8296',abre=.80,bravo=.55).sobrancelha('#a98b5c',1.35,.9)
    V='#6b6a3c'
    s.cabelo(lambda q:np.maximum(np.maximum(capa(q,.0080),q[:,1]-.05),np.maximum(-.045-q[:,1],np.maximum(q[:,2]-.02,atras(q)))),'#b0925f',(-.10,-.06,-.125),(.10,.06,.04),300)
    # gorro de pelo, abas para cima, a estrela
    pelo=lambda q:.0042*ruido(q,420.)+.0024*np.sin(q[:,1]*760+4*ruido(q,150.))
    s.cabelo(lambda q:np.maximum(elip(q,(0,.050,-.012),(.098,.098,.112)),.046-q[:,1]),'#7d7b48',(-.13,.03,-.15),(.13,.17,.12),420,.0048,.03);s.cabelo(lambda q:np.maximum(np.abs(np.hypot(q[:,0]/.106,(q[:,2]+.010)/.121)-1)*.11-.0125,np.maximum(q[:,1]-.108,.036-q[:,1]))+pelo(q),'#5b4632',(-.14,.02,-.16),(.14,.13,.14),1300,.0044,.02,300)
    s.cabelo(lambda q:cx(q,(0,.078,.117),(.050,.034,.0105),.010)+pelo(q),'#66503a',(-.07,.03,.09),(.07,.125,.145),420,.0040,.02,110);estrela(s,(0,.080,.1305),.0185,'#d0281f')
    s.camisa('#c9b98f',.012,.9,dobra=.3);s.casaco('#6f6d3f',.034,ate=J[15][1]+.08).gola('#66643a',.0600,.028).cinto('#4a2c18','#d8b04a',.046,J[1][1]+.02,.026).calca('#55532f',.016).sapatos('#1c1613',alto=.10).botas('#1c1613').maos('#4a3826',1.08,.2)
    for q in(1,-1):# golas e galões
        s.poe(lambda p,q=q:np.maximum(np.abs(s.tronco(p,.036)-.004)-.0045,np.maximum(np.abs(p[:,0]*q-.056-.25*(p[:,1]-(J[4][1]-.03)))-.030,np.abs(p[:,1]-(J[4][1]-.045))-.045)),'#8a2320',(-.15,J[4][1]-.12,0),(.15,J[4][1]+.02,.25),.0045,170,None,.05,fino=40)
    for i in range(4):
        for q in(1,-1):s.bola((.058*q,J[7][1]-.12-.085*i),.0115,'#d8b04a',.8,e=.036)
    medalha(s,(.118,J[3][1]+.035),'#d8b04a','#d0281f',.040);medalha(s,(.158,J[3][1]+.030),'#c9ccd0','#2f6fb0',.040);return s
def estrela(s,c,r,cor,osso=5,cab=True,grossa=.0035):
    def f(p):
        q=s.H(p)-A(*c) if cab else p-A(*c);a=np.arctan2(q[:,0],q[:,1]);k=np.mod(a,2*np.pi/5);k=np.minimum(k,2*np.pi/5-k);R=np.hypot(q[:,0],q[:,1]);n=np.pi/5;d=R*np.cos(k)-r*.0;x,y=R*np.sin(k),R*np.cos(k);ri=r*.42;x1,y1=0,r;x2,y2=ri*np.sin(n),ri*np.cos(n);e=(x2-x1,y2-y1);l=np.hypot(*e);s_=((x-x1)*(-e[1])+(y-y1)*e[0])/l*-1;s_=-((x-x1)*e[1]-(y-y1)*e[0])/l;return np.maximum(s_,np.abs(q[:,2])-grossa*(1-.6*np.clip(R/r,0,1)))*(s.h if cab else 1)
    C=s.C+A(*c)*s.h if cab else A(*c);R=r*(s.h if cab else 1);s.poe(f,cor,C-A(R*1.1,R*1.1,.012),C+A(R*1.1,R*1.1,.012),R*.075,120,osso,.6,fino=20,ao=.3);return s
def medalha(s,P,metal,fita,e=.030,osso=3):
    z=s.frente(P[0],P[1],e);x,y=P;s.poe(lambda p:cx(p,(x,y+.012,z),(.0125,.014,.004),.002),fita,(x-.02,y-.01,z-.012),(x+.02,y+.035,z+.012),.003,40,osso,.1,fino=12,longe=False);s.poe(lambda p:np.maximum(np.hypot(p[:,0]-x,p[:,1]-(y-.014))-.0135,np.abs(p[:,2]-z)-.0045),metal,(x-.02,y-.035,z-.012),(x+.02,y+.005,z+.012),.0028,60,osso,.9,fino=12);return s
def casaco(s,cor,e=.034,ate=.5,brilho=.04,abre=False,manga=.96):
    J=s.J;y0=J[0][1];ys=J[7][1]
    def d(p):
        f=sm(s.tronco(p,e),s.bracos(p,e*.80,manga),.035);q=p.copy();q[:,0]=np.abs(q[:,0]);f=sm(f,np.maximum(np.maximum(cap(q,(.055,y0,-.01),(.088,ate,.0),.120,.140),p[:,1]-y0-.05),ate-p[:,1]),.06);f=f+.0042*ruido(p,30.,5.)*(p[:,1]<ys-.05)+.006*np.sin(np.arctan2(p[:,0],p[:,2]+.02)*11)*ss(y0,ate,p[:,1])+.0026*np.sin(p[:,0]*105+3*ruido(p,26.))*ss(.32,.44,np.abs(p[:,0]));f=np.maximum(f,-np.maximum(np.abs(p[:,0])-.0032,np.maximum(p[:,1]-ys+.06,-(p[:,2]-.02)))) ;f=np.maximum(f,ate-p[:,1]);return np.maximum(f,-cap(p,(0,J[4][1]+.06,-.012),(0,J[4][1]-.012,-.018),.064*s.k.get('nuca',1.)*s.h,.060*s.k.get('nuca',1.)*s.h))
    x=J[9][0]+.02;s.poe(d,cor,(-x,ate-.02,-.27),(x,ys+.13,.34),.0074,2300,None,brilho,fino=640);return s
def botas(s,cor,ate=None):
    J=s.J;y=ate or J[15][1]-.10;s.poe(lambda p:np.maximum(np.maximum(s.pernas(p,.024),p[:,1]-y),.07-p[:,1]),cor,(-.30,.05,-.24),(.30,y+.02,.16),.0066,520,None,.45,fino=130);return s
def gola(s,cor,r=.0600,h=.030,e=.0055,abre=.012,brilho=.05,y=0.):
    J=s.J;n=s.k.get('nuca',1.)*s.h;yc=J[4][1]+.004+y;s.poe(lambda p:np.maximum(np.abs(cil(gira(p,(0,yc,-.014),.20),(0,0,0),r*n,h))-e,-np.maximum(np.abs(p[:,0])-abre,-(p[:,2]-.0))),cor,(-.13,yc-h-.04,-.14),(.13,yc+h+.04,.13),.0046,380,4,brilho,fino=90);return s
Gente.casaco=casaco;Gente.botas=botas;Gente.gola=gola
def generico():

    J=juntas(perna=.95,tronco=.99,ombro=1.03,braco=.97);P='#b57b52';s=Gente('generico',J,1.15,peito=1.04,cintura=1.10,barriga=.046,grosso=1.05,coxa=1.05,queixo=1.0,maxilar=1.06,gordo=.58,nariz=.92,nariz_largo=1.05,orelha=1.05,nuca=1.08,papada=.70,boca=1.22,sorriso=1.0,labio=1.25);s.pc=P
    s.k.update(gordo=.32,palpebra_inferior=.0036,curva_palpebra=.0062,nariz=.83,nariz_largo=1.19,labio=.88,queixo=1.,maxilar=1.16,sorriso=.78)
    s.cabeca(P,labios='#9b5041',rubor=.13);s.p[-1]['ao']=.55
    s.olhos('#38251b',abre=.50,bravo=-.46);C='#241914';s.sobrancelha('#71503b',.85,-.24,-.12,1.04)
    # cabelo curto, de lado, penteado; grisalho nas têmporas
    def liso(q):
        x=np.abs(q[:,0]);linha=.060+.008*ss(.0,.06,x)*(q[:,2]>.03)-.118*ss(.050,-.030,q[:,2]);return np.maximum(sm(capa(q,.0110),elip(q,(-.016,.085,.009),(.071,.047,.087)),.03)+.0014*np.sin(q[:,0]*430+q[:,2]*260),-(q[:,1]-linha))
    def corte(p,n):q=s.H(p);t=ss(.056,.080,np.abs(q[:,0]))*ss(.050,.010,q[:,1])*.70;return hexa(C)*(1-t)[:,None]+hexa('#a7a19a')*t[:,None]
    s.cabelo(liso,corte,(-.115,-.075,-.14),(.115,.145,.12),1500,.0042,.45,360)
    s.paleto('#2c2f38',camisa='#f3f1ec',gravata='#b01e24',lapela='#23252d').calca('#282b34',.013).sapatos('#14110f',brilho=.95).maos(P,1.02)
    # broche na lapela
    y=J[3][1]+.088;zb=s.frente(-.094,y+.03,.036);s.poe(lambda p:elip(p,(-.094,y+.03,zb),(.0085,.0085,.0040)),'#e6bd45',(-.108,y+.015,zb-.008),(-.080,y+.045,zb+.008),.0020,60,3,.9,fino=12)
    return s
def gang():
    J=juntas(perna=.90,tronco=.98,ombro=1.06,braco=.94);s=Gente('gang',J,1.20,peito=1.10,barriga=.088,cintura=1.16,grosso=1.18,coxa=1.20,queixo=.86,gordo=1.45,nariz=.88,nariz_largo=1.05,orelha=.88,papada=1.6,sorriso=.6,nuca=1.22,boca=.9,labio=1.1);s.pc='#f2cba6'
    s.k.update(gordo=.67,palpebra_inferior=.004,papada=.68,sorriso=-.32,nariz=.61,labio=.88,maxilar=1.28)
    s.cabeca(s.pc,labios='#a46456',rubor=.14).olhos('#281b13',abre=.52).sobrancelha('#392b25',.86,-.14,-.18,.88)
    def penteado(q):
        x,y,z=q.T
        d=cx(q,(0,.088,-.012),(.085,.041,.090),.030)
        return np.maximum(sm(d,capa(q,.004),.009)+.001*np.sin(440*x+75*z),.071-.085*ss(.051,-.046,z)-y)
    s.cabelo(penteado,'#141417',(-.11,-.04,-.14),(.11,.16,.12),1500,.0036,.46,360)
    s.camisa('#f6f5f2',.012,.35,dobra=.6);s.jaqueta('#1c1c26','#19c7b9').gola('#19c7b9',.0625,.020,abre=.040,brilho=.3,y=-.012).calca('#1a1a22',.018,solta=.012).sapatos('#f4f4f6','#ff5fa8',larg=1.15,brilho=.3).maos('#f2cba6',1.10)
    s.poe(lambda p:np.maximum(np.abs(toro(gira(p,(0,J[7][1]-.012,.012),.95),(0,0,0),.098,.0052,1))-.0032,-1),'#ecc244',(-.14,J[7][1]-.13,-.10),(.14,J[7][1]+.09,.22),.0036,520,3,.9,fino=80);z=s.frente(0,J[3][1]+.03,.020);s.poe(lambda p:np.maximum(np.hypot(p[:,0],p[:,1]-J[3][1]-.028)-.024,np.abs(p[:,2]-z)-.005),'#ecc244',(-.03,J[3][1],z-.012),(.03,J[3][1]+.06,z+.012),.0036,90,3,.9,fino=16);return s
def jaqueta(s,cor,cor2,e=.028,ate=None):
    J=s.J;ys=J[7][1];bx=(J[0][1]-.01) if ate is None else ate
    ab=lambda p:np.abs(p[:,0])-.052-.10*np.clip(p[:,1]-(ys-.2),0,1)
    def d(p):f=sm(s.tronco(p,e),s.bracos(p,e*.92,.95),.035)+.0045*ruido(p,32.,4.)+.003*np.sin(p[:,0]*95+3*ruido(p,22.))*ss(.26,.40,np.abs(p[:,0]));f=np.maximum(f,-s.tronco(p,.012));f=np.maximum(f,-np.maximum(ab(p),-(p[:,2]-.0)));f=np.maximum(f,bx-p[:,1]);return np.maximum(f,-cap(p,(0,J[4][1]+.06,-.012),(0,J[4][1]-.02,-.018),.074*s.k.get('nuca',1.)*s.h,.070*s.k.get('nuca',1.)*s.h))
    x=J[9][0]+.02;s.poe(d,cor,(-x,bx-.02,-.30),(x,ys+.14,.42),.0072,2100,None,.55,fino=560)
    for y,h in((bx+.012,.020),):s.poe(lambda p,y=y,h=h:np.maximum(np.maximum(np.abs(s.tronco(p,e+.003))-.007,np.abs(p[:,1]-y)-h),-np.maximum(ab(p),-(p[:,2]-.0))),cor2,(-.36,y-.04,-.32),(.36,y+.04,.44),.0065,320,None,.3,fino=80)
    s.poe(lambda p:np.maximum(np.abs(s.bracos(p,e*.92+.003,.96))-.006,np.abs(np.abs(p[:,0])-J[9][0]+.030)-.014),cor2,(-x,ys-.12,-.18),(x,ys+.10,.10),.005,260,None,.3,fino=60)
    s.poe(lambda p:np.maximum(np.abs(sm(s.tronco(p,e+.001),s.bracos(p,e*.92+.001,.95),.035))-.0055,np.abs(p[:,1]-(ys+.028-.02*np.abs(p[:,0])))-.013)+np.where(np.abs(p[:,0])<.10,.05,0),cor2,(-J[9][0],ys-.05,-.12),(J[9][0],ys+.12,.12),.005,340,None,.4,fino=80);return s
Gente.jaqueta=jaqueta
def oculos(s,aro,lente,redondo=False,brilho=.9,r=.0215,grosso=.0030,alto=1.,cheio=True):
    def f(p):
        q=s.H(p);x=q.copy();x[:,0]=np.abs(x[:,0]);e=(.0325,.004,.0985);u=x-A(*e);z=u[:,2]+.16*np.maximum(u[:,0],0);R=np.hypot(u[:,0],u[:,1]) if redondo else np.maximum(np.hypot(u[:,0]*.92,u[:,1]*1.18/alto),np.maximum(np.abs(u[:,0])*.98,np.abs(u[:,1])*1.32/alto));a=np.hypot(R-r,z)-grosso;b=np.maximum(cap(x,(0,.009,.1005),(.012,.009,.0995),.0026),-1);c=cap(x,(.0535,.008,.0915),(.0815+.004*max(0,s.k['gordo']),.008,.012),.0026);return somas(.002,a,b,c)*s.h
    c,h=s.C,s.h;s.poe(f,aro,c+A(-.09,-.035,.0)*h,c+A(.09,.045,.118)*h,.0022*h,620,5,.6,fino=130,ao=.3)
    if lente:
        def g(p):q=s.H(p);u=np.c_[np.abs(q[:,0]),q[:,1:]]-A(.0325,.004,.0985);z=u[:,2]+.16*np.maximum(u[:,0],0);R=np.hypot(u[:,0],u[:,1]) if redondo else np.maximum(np.hypot(u[:,0]*.92,u[:,1]*1.18/alto),np.maximum(np.abs(u[:,0])*.98,np.abs(u[:,1])*1.32/alto));return np.maximum(R-r,np.abs(z)-.0016)*h
        s.poe(g,lente,c+A(-.07,-.03,.075)*h,c+A(.07,.04,.108)*h,.0022*h,160,5,brilho,fino=40,ao=.2)
    return s
def taok():
    J=juntas(perna=1.08,tronco=1.07,ombro=1.34,braco=1.08);s=Gente('taok',J,1.10,peito=1.20,cintura=.98,fundo=1.16,grosso=1.42,coxa=1.20,queixo=1.62,maxilar=1.32,gordo=-.35,nariz=1.08,orelha=.95,nuca=1.42,testa=1.5,boca=1.05,sorriso=.5);s.pc='#dc9a70'
    s.k.update(queixo=1.02,maxilar=1.19,gordo=.18,sorriso=-.84,nariz_largo=1.02,
               testa=1.08,boca=1.29,labio=.83,palpebra_inferior=.0068,curva_palpebra=.005)
    s.cabeca(s.pc,barba='#76584c',forca=.13,rubor=.18).olhos('#506e8a',abre=.93,bravo=-.23).sobrancelha('#614333',.99,.68,-.3,1.14)
    def repartido(q):
        x,y,z=q.T
        risca=x+.044+.20*(z-.055)
        linha=.077-.018*x/.08-.097*ss(.053,-.026,z)+.009*np.exp(-(risca/.012)**2)
        topo=elip(q,(.008,.100,.018),(.065,.035,.071))
        d=sm(capa(q,.007),topo,.012)+.005*np.exp(-(risca/.005)**2)*ss(.062,.09,y)
        fio=.0012*np.sin(490*z+110*x+150*y+4*np.cos(33*x))
        return np.maximum(d+fio,linha-y)
    def temporas(p,n):
        x,y,z=s.H(p).T
        t=ss(.055,.082,abs(x))*ss(.088,.018,y)*(.62+.16*np.sin(650*z+150*y))
        return hexa('#291e1c')+(hexa('#bab3ab')-hexa('#291e1c'))*t[:,None]
    s.cabelo(repartido,temporas,(-.11,-.065,-.14),(.11,.15,.115),2100,.0035,.38,450)
    for q in(1,-1):s.poe(lambda p,q=q:cap(s.H(p)*A(q,1,1),(.052,.012,.070),(.062,.010,.056),.0011,.0008)*s.h,'#b87850',s.C+A(-.08,-.0,.03)*s.h,s.C+A(.08,.03,.09)*s.h,.0016,60,5,.05,longe=False)
    s.camisa('#f3c62b',.007,.10,None,dobra=.7);s.poe(lambda p:np.maximum(s.bracos(p,.0,1.),J[8][0]*.60-np.abs(p[:,0])),'#dc9a70',(-J[9][0]-.02,J[7][1]-.13,-.18),(J[9][0]+.02,J[7][1]+.12,.10),.0066,620,None,.22,fino=150)
    def biceps(p):q=p.copy();q[:,0]=np.abs(q[:,0]);m=(np.array(J[7])+np.array(J[8]))/2;return sm(s.bracos(p,.004,.7),elip(q,(m[0]+.02,m[1]+.012,m[2]+.012),(.085,.076,.070)),.03)
    s.poe(lambda p:np.maximum(biceps(p),J[8][0]*.62-np.abs(p[:,0])),'#dc9a70',(-J[8][0]-.05,J[7][1]-.13,-.18),(J[8][0]+.05,J[7][1]+.14,.12),.0066,460,None,.22,fino=110);xm=J[7][0]+.62*(J[8][0]-J[7][0]);s.poe(lambda p:np.maximum(np.maximum(sm(biceps(p),s.tronco(p),.04)-.013-.0022*np.sin(p[:,0]*120+3*ruido(p,30.)),np.abs(p[:,0])-xm),np.maximum(J[7][0]*.55-np.abs(p[:,0]),J[7][1]-.13-p[:,1])),'#f3c62b',(-xm-.02,J[7][1]-.15,-.20),(xm+.02,J[7][1]+.15,.16),.0066,620,None,.03,fino=150)
    s.poe(lambda p:np.maximum(np.abs(s.tronco(p,.0085))-.0045,np.maximum(np.abs(p[:,1]-(J[3][1]-.02))-.020,-(p[:,2]+.6))),'#1f7f4f',(-.36,J[3][1]-.06,-.24),(.36,J[3][1]+.03,.34),.0055,380,None,.03,fino=90)
    s.calca('#c9ae7c',.024,.55,solta=.012);s.poe(lambda p:np.maximum(s.pernas(p,.0,1.),p[:,1]-J[15][1]-.03),'#dc9a70',(-.28,.03,-.22),(.28,J[15][1]+.05,.14),.0064,460,None,.15,fino=110)
    # pé no chinelo
    for q in(1,-1):
        f=J[16 if q>0 else 19];o=A(f[0],0,f[2]+.03);b=16 if q>0 else 19
        def pe(p,o=o):u=p-o;return somas(.022,elip(p,o+A(0,.048,.070),(.040,.026,.090)),cap(p,o+A(0,.10,-.02),o+A(0,.05,-.012),.040,.036),*[esf(p,o+A(-.026+.0135*i,.040,.155-.004*(i-1.2)**2),.0105) for i in range(5)])
        s.poe(pe,'#dc9a70',o+A(-.07,.0,-.09),o+A(.07,.16,.19),.0052,420,b,.12,fino=90);s.poe(lambda p,o=o:np.maximum(np.hypot(p[:,0]-o[0],(p[:,2]-o[2]-.040)*.42)-.052,np.abs(p[:,1]-.012)-.012),'#f4f4f2',o+A(-.07,-.004,-.10),o+A(.07,.03,.19),.005,150,b,.1,fino=36);s.poe(lambda p,o=o:np.minimum(cap(esp(p-o)*A(1,1,1)+o*0,(.0,.052,.128),(.040,.048,.055),.0065),cap(p-o,(.0,.052,.128),(.040,.048,.055),.0065))+0*p[:,0],'#2f6fd0',o+A(-.06,.02,.03),o+A(.06,.08,.15),.0040,170,b,.2,fino=36)
    s.maos('#dc9a70',1.22);return s
def detonator():
    J=juntas(perna=1.05,tronco=1.04,ombro=1.18,braco=1.03);s=Gente('detonator',J,1.10,peito=1.12,cintura=1.04,barriga=.010,grosso=1.18,coxa=1.08,queixo=1.36,maxilar=1.24,gordo=-.1,nariz=1.12,orelha=.92,nuca=1.24,boca=1.05,sorriso=-.4);s.pc='#d59a78'
    s.k.update(gordo=.36,queixo=1.10,maxilar=1.12,nariz=1.11,nariz_largo=.98,boca=.90,sorriso=-.64,testa=1.22)
    s.cabeca(s.pc,rubor=.26).olhos('#66899c',abre=.40,bravo=-.54).sobrancelha('#d6b689',1.55,1.32,-.42,1.15)
    s.cabelo(lambda q:np.maximum(np.maximum(capa(q,.0070),q[:,1]-.05),np.maximum(-.030-q[:,1],np.maximum(q[:,2]-.02,atras(q)))),'#e7c68f',(-.10,-.05,-.12),(.10,.06,.04),260)
    # quepe
    N='#3c4a2c'
    def quepe(q):x,z=q[:,0],q[:,2]+.010;y=q[:,1]-.030*np.clip(z,-1,1)/.11*.55;r=np.hypot(x/.142,z/.150);topo=np.maximum(np.maximum((r-1)*.14,y-.128),.098-y+.026*r*r*0);return sm(topo,np.maximum(np.maximum(np.hypot(x/.094,z/.111)*.1-.1,y-.112),.046-y),.030)
    s.cabelo(quepe,N,(-.17,.02,-.19),(.17,.17,.18),1000,.0050,.08);s.cabelo(lambda q:np.maximum(np.abs(np.hypot(q[:,0]/.097,(q[:,2]+.010)/.114)-1)*.105-.0042,np.abs(q[:,1]-.030*(q[:,2]+.01)/.11*.55-.060)-.013),'#1d1d1f',(-.12,.02,-.14),(.12,.10,.13),420,.0042,.4)
    def aba(q):y=.044-.55*np.clip(q[:,2]-.085,0,1)+.012;r=np.hypot(q[:,0]/.092,(q[:,2]-.030)/.118);return np.maximum(np.maximum(np.abs(q[:,1]-y)-.0036,(r-1)*.09),.080-q[:,2]+.9*np.maximum(0,np.abs(q[:,0])-.07)*0)
    s.cabelo(aba,'#141416',(-.11,-.01,.06),(.11,.08,.17),360,.0036,.9);estrela(s,(0,.106,.141),.0185,'#e8bf48');s.cabelo(lambda q:np.maximum(np.abs(np.hypot(q[:,0]/.099,(q[:,2]+.010)/.116)-1)*.107-.0032,np.abs(q[:,1]-.030*(q[:,2]+.01)/.11*.55-.051)-.0034)+np.where(q[:,2]<.03,.05,0),'#e8bf48',(-.12,.02,.0),(.12,.10,.13),220,.0030,.9,50)
    # pirulito, que coronel também gosta
    s.cabelo(lambda q:cap(q,(.016,-.060,.088),(.044,-.070,.128),.0020),'#f6f2e8',(.0,-.09,.07),(.06,-.04,.14),60,.0022,.2,16);s.cabelo(lambda q:esf(q,(.050,-.072,.137),.0135),'#e83b4a',(.03,-.09,.12),(.07,-.05,.155),130,.0030,.95,24)
    s.paleto('#4a5936',camisa='#d9cfa8',gravata='#2a2f22',lapela='#414f2f',ate=J[0][1]-.10,botao='#e8bf48',decote=.24).cinto('#1c1a16','#e8bf48',.034,J[1][1]-.01,.022).calca('#4a5936',.016).sapatos('#121110',brilho=.9).maos('#efece2',1.08,.05)
    for i in range(3):
        for j in range(4):x=.088+.026*j;y=J[3][1]+.060-.0165*i;z=s.frente(x,y,.030);s.poe(lambda p,x=x,y=y,z=z:cx(p,(x,y,z),(.0122,.0070,.0042),.001),['#c8322a','#2f6fb0','#e8bf48','#f1ede2','#3f8f55','#7a3f9a'][(i*4+j*5)%6],(x-.02,y-.012,z-.01),(x+.02,y+.012,z+.012),.0028,24,3,.1,fino=12,longe=False)
    for q in(1,-1):
        for i in range(3):x=(J[7][0]*.72+.030*i)*q;s.poe(lambda p,x=x:np.maximum(np.abs(sm(s.tronco(p,.026),s.bracos(p,.022,.6),.035)-.002)-.0045,np.maximum(np.abs(p[:,0]-x)-.0075,-(p[:,1]-J[7][1]-.02))),'#e8bf48',(x-.012,J[7][1],-.10),(x+.012,J[7][1]+.14,.08),.0034,70,None,.8,fino=16,longe=False)
    medalha(s,(-.112,J[3][1]+.045),'#e8bf48','#c8322a',.030);medalha(s,(-.146,J[3][1]+.040),'#c9ccd0','#2f6fb0',.030);return s
def helio():
    J=juntas(perna=1.05,tronco=1.03,ombro=1.06,braco=1.03);s=Gente('helio',J,1.10,peito=1.02,cintura=1.06,barriga=.014,grosso=1.02,coxa=1.0,queixo=1.10,maxilar=1.08,gordo=.10,nariz=1.02,orelha=1.0,nuca=1.08,boca=1.05,sorriso=.8);s.pc='#f3d3c0'
    s.k.update(gordo=.24,nariz=.76,nariz_largo=.86,boca=1.18,sorriso=.92,queixo=1.04,maxilar=1.12)
    s.cabeca(s.pc,barba='#876e5e',forca=.23,rubor=.21).olhos('#5c7f8c',abre=.68).sobrancelha('#533726',.97,.24,.06)
    sorriso(s,.024)
    s.cabelo(lambda q:np.maximum(sm(capa(q,.012),somas(.02,cap(q,(-.045,.112,.050),(.050,.118,.035),.024,.020),cap(q,(.050,.118,.035),(.062,.080,-.02),.020,.016)),.02)+.0022*np.sin(q[:,0]*190-q[:,2]*260+q[:,1]*120),-(q[:,1]-(.070-.022*q[:,0]/.05-.100*ss(.055,-.02,q[:,2])))),'#39251e',(-.11,-.06,-.13),(.11,.16,.12),1300,.0044,.3)
    s.camisa('#1b1c20',.013,.98,None,dobra=.8);s.poe(lambda p:np.abs(cil(p,(0,J[4][1]+.006,-.016),.058*1.08*1.10,.026,1,.004))-.0045,'#1b1c20',(-.10,J[4][1]-.04,-.12),(.10,J[4][1]+.05,.10),.0042,300,4,.03,fino=70)
    # um foguete no peito
    z0=J[3][1]+.005;s.poe(lambda p:np.maximum(np.abs(s.tronco(p,.0145))-.0038,np.minimum(np.maximum(np.abs(p[:,0])-.017*np.clip((z0+.062-p[:,1])/.05,0,1)**.5,np.abs(p[:,1]-z0-.008)-.052),np.maximum(np.abs(p[:,0])-.034+.6*np.clip(p[:,1]-(z0-.044),0,1),np.abs(p[:,1]-z0+.036)-.012))),'#f2f2f4',(-.05,z0-.06,.0),(.05,z0+.08,.30),.0032,240,None,.05,fino=40);s.poe(lambda p:np.maximum(np.abs(s.tronco(p,.0150))-.0040,np.hypot(p[:,0]*1.6,p[:,1]-z0+.064)-.018),'#ff7a2a',(-.03,z0-.10,.0),(.03,z0-.04,.30),.0032,90,None,.05,fino=20)
    s.calca('#2c3a52',.013).cinto('#1a1a1c','#9aa0a6',.020).sapatos('#f2f2f4','#d8d8dc',brilho=.2).maos('#f3d3c0');w=J[9][0]-.035;s.poe(lambda p:np.maximum(np.abs(s.bracos(p,.016,1.))-.004,np.abs(p[:,0]-w)-.013),'#141416',(w-.03,J[7][1]-.08,-.14),(w+.03,J[7][1]+.08,.06),.0036,160,None,.4,fino=36);s.poe(lambda p:cx(p,(w,J[9][1]+.052,J[9][2]),(.018,.006,.020),.005),'#3fd0ff',(w-.03,J[9][1]+.03,J[9][2]-.04),(w+.03,J[9][1]+.07,J[9][2]+.04),.0036,60,8,1.,fino=12);s.poe(lambda p:np.maximum(esf(s.H(p),(.087,-.008,.004),.0085),-1)*s.h,'#f6f6f8',s.C+A(.06,-.03,-.02)*s.h,s.C+A(.11,.02,.03)*s.h,.0026,50,5,.6,longe=False);return s
def boneca():
    J=juntas(perna=.97,tronco=.95,ombro=.86,braco=.92,quadril=.95);s=Gente('boneca',J,1.12,peito=.90,cintura=.80,fundo=.92,grosso=.82,coxa=1.02,queixo=.80,maxilar=.92,gordo=.18,nariz=.82,nariz_largo=.85,orelha=.85,nuca=.80,labio=1.35,boca=.92,sorriso=.35);s.pc='#f0c6aa'
    s.cabeca('#f0c6aa',labios='#c81f3a',rubor=.34).olhos('#3f6f8f',abre=1.0,bravo=.45,palpebra='#c9a0b0').sobrancelha('#a87a3c',.72,1.1,.75)
    # penteado que nem tinta tira do lugar
    L='#f0cf7a'
    def pent(q):x=np.abs(q[:,0]);v=somas(.03,elip(q,(0,.090,-.022),(.108,.078,.108)),elip(np.c_[x,q[:,1:]],(.080,.020,-.020),(.046,.078,.066)),elip(q,(0,.010,-.085),(.088,.090,.050)),elip(q,(.018,.112,.052),(.078,.042,.052)));v=np.maximum(v,-np.maximum(np.maximum(np.hypot(q[:,0]/.066,(q[:,1]+.030)/.096)-1,-.5)*.07,-(q[:,2]-.015)));w=x-.0;return np.maximum(v,-.078-q[:,1])+.0032*np.sin(np.hypot(q[:,0]-.03,q[:,1]-.03)*165+q[:,2]*70)
    s.cabelo(pent,L,(-.145,-.09,-.155),(.145,.185,.125),2400,.0048,.65,520)
    for q in(1,-1):s.poe(lambda p,q=q:esf(s.H(p),(.079*q,-.052,.012),.0095)*s.h,'#f8f4ec',s.C+A(.079*q-.013,-.066,-.002)*s.h,s.C+A(.079*q+.013,-.038,.026)*s.h,.0024,60,5,.9,fino=12)
    def busto(p):q=p.copy();q[:,0]=np.abs(q[:,0]);return elip(q,(.070,J[3][1]+.012,.072),(.066,.064,.058))
    tr=s.tronco;s.tronco=lambda p,e=0.:sm(tr(p,e),busto(p)-e*.8,.045)
    s.paleto('#5f7690',camisa='#f6f1f4',gravata=None,lapela='#50667f',e=.024,ate=J[0][1]-.055,decote=.20,botao='#e8d9a0',largo=.9)
    y0=J[0][1];bs=J[15][1]+.055
    def saia(p):q=p.copy();q[:,0]=np.abs(q[:,0]);f=np.maximum(sm(s.tronco(p,.013),cap(q,(.045,y0-.02,-.005),(.056,bs,-.004),.112,.088),.05),bs-p[:,1]);return np.maximum(f,p[:,1]-(y0+.10))+.002*ruido(p,36.)
    s.poe(saia,'#566c85',(-.28,bs-.02,-.24),(.28,y0+.12,.24),.0072,900,None,.05,fino=240);s.poe(lambda p:np.maximum(s.pernas(p,-.004,1.),p[:,1]-bs-.03),'#e3b496',(-.24,.05,-.2),(.24,bs+.04,.12),.0062,520,None,.35,fino=120)
    for q in(1,-1):# salto
        f=J[16 if q>0 else 19];o=A(f[0],0,f[2]+.03);b=16 if q>0 else 19;s.poe(lambda p,o=o:np.maximum(somas(.018,elip(p,o+A(0,.030,.088),(.034,.026,.062)),cap(p,o+A(0,.052,.030),o+A(0,.074,-.020),.030,.030)),-(np.maximum(p[:,1]-.088,0)*0+(.0045-p[:,1])*-1)*0-1) if False else somas(.018,elip(p,o+A(0,.030,.088),(.034,.026,.062)),cap(p,o+A(0,.052,.030),o+A(0,.074,-.020),.030,.030)),'#3c4a5c',o+A(-.05,-.0,-.07),o+A(.05,.12,.17),.0050,300,b,.8,fino=70);s.poe(lambda p,o=o:np.maximum(cap(p,o+A(0,.07,-.030),o+A(0,.0,-.036),.012,.008),-p[:,1]),'#3c4a5c',o+A(-.03,-.004,-.06),o+A(.03,.09,-.01),.0040,60,b,.8,fino=16)
    # colar de pérolas, broche
    for i in range(13):a=(i-6)*.235;s.bola((.072*np.sin(a),J[7][1]+.012-.040*np.cos(a)),.0072,'#f8f4ec',.9,1.,osso=3,e=.016,alvo=44)
    s.bola((.092,J[3][1]+.105),.013,'#e2b33c',.9,e=.026);s.maos('#f0c6aa',.86);return s
def muralha():
    J=juntas(perna=1.0,tronco=1.05,ombro=1.24,braco=1.02);s=Gente('muralha',J,1.12,peito=1.16,cintura=1.14,barriga=.030,fundo=1.10,grosso=1.26,coxa=1.12,queixo=1.26,maxilar=1.30,gordo=.55,nariz=1.10,nariz_largo=1.25,orelha=1.05,nuca=1.46,testa=1.6,papada=.5,boca=1.08,sorriso=-.5);s.pc='#d9a586'
    s.cabeca('#d9a586',barba='#6d5f57',forca=.42,rubor=.14).olhos('#3a2a1e',abre=.80,bravo=.85).sobrancelha('#40322a',1.5,1.2)
    s.paleto('#7c8087',camisa='#eceae6',gravata='#3a3f48',lapela='#6e7279',decote=.27).calca('#74787f',.016).sapatos('#1b1816').maos('#d9a586',1.16)
    # um tijolinho de broche
    z=s.frente(.120,J[3][1]+.088,.034);y=J[3][1]+.088
    for i,(a,b,w) in enumerate([(-.0105,.0065,.0092),(.0100,.0065,.0092),(-.0005,-.0065,.0095),(-.0170,-.0065,.0055),(.0165,-.0065,.0055)]):s.poe(lambda p,a=a,b=b,w=w:cx(p,(.120+a,y+b,z),(w,.0055,.005),.001),'#c4593a',(.120+a-w-.004,y+b-.009,z-.01),(.120+a+w+.004,y+b+.009,z+.012),.0024,24,3,.1,fino=12,longe=False)
    return s
ELENCO=dict(molusco=molusco,bigode=bigode,sovietico=sovietico,generico=generico,gang=gang,taok=taok,detonator=detonator,helio=helio,boneca=boneca,muralha=muralha)
def ver(nomes,saida='/tmp/fotos/gente.jpg',alta=False,raios=40,W=300,H=560):
    """Retrato de corpo e de rosto de cada um, com a luz do luz.c."""
    import subprocess;from PIL import Image
    ims=[]
    for n in nomes:
        s=ELENCO[n]();P,N,C,O,F=s.faz(alta);print(n,len(P),'pontos',len(F),'faces',flush=True)
        ch=np.array([[-3,0,3],[3,0,3],[3,0,-3],[-3,0,-3],[-3,0,-1.2],[3,0,-1.2],[3,4,-1.2],[-3,4,-1.2]],np.float32);T=[(P[F],C[F][:,:,:3]**2.2)]+[(ch[np.array([f])],np.full((1,3,3),.35)) for f in([0,1,2],[0,2,3],[4,5,6],[4,6,7])];p=np.concatenate([t[0] for t in T]).astype(np.float32);c=np.concatenate([t[1] for t in T]).astype(np.float32);q=np.concatenate([p.reshape(len(p),9),c.reshape(len(p),9),np.zeros((len(p),3),np.float32)],1).astype(np.float32)
        with open('/tmp/ps/g.bin','wb') as f:f.write(struct.pack('<i',len(q)));f.write(np.array([.5,.75,.75,2.0,1.85,1.6,.05,.55,.65,.85,.75,.75,.75,.3,.28,.26],np.float32).tobytes());f.write(q.tobytes())
        cc=s.C;im=Image.new('RGB',(W+H,H))
        for i,(eye,alvo,fov,w,h) in enumerate([((1.15,1.25,3.1),(0,.92,0),36,W,H),(tuple(cc+A(.22,.03,.78)),tuple(cc+A(0,.012,.02)),26,H,H)]):
            with open('/tmp/ps/cam.bin','wb') as f:f.write(np.array([*eye,*alvo,fov,1,0],np.float32).tobytes());f.write(struct.pack('<ii',w,h))
            subprocess.run(['/tmp/luz','foto','/tmp/ps/g.bin','/tmp/ps/cam.bin','/tmp/ps/i.bin',str(raios),'2'],check=True,stderr=subprocess.DEVNULL);a=np.fromfile('/tmp/ps/i.bin',np.float32).reshape(h,w,4)[:,:,:3];a=np.clip(a*(2.51*a+.03)/(a*(2.43*a+.59)+.14),0,1)**(1/2.2);im.paste(Image.fromarray((a*255).astype(np.uint8)),(0 if i==0 else W,0))
        ims.append(im)
    c=2;l=-(-len(ims)//c);f=Image.new('RGB',(c*(W+H)+6*(c-1),l*H+6*(l-1)))
    for i,x in enumerate(ims):f.paste(x,((i%c)*(W+H+6),(i//c)*(H+6)))
    f.save(saida,quality=90)
# o que se vê dos próprios braços, em primeira pessoa: pele, manga, punho
BRACO=dict(molusco=('#dba07c','#dba07c','#dba07c'),bigode=('#c98b62','#234a9a','#f4f4f2'),sovietico=('#4a3826','#6f6d3f','#8a2320'),generico=('#b57b52','#2c2f38','#f3f1ec'),gang=('#f2cba6','#1c1c26','#19c7b9'),taok=('#dc9a70','#dc9a70','#dc9a70'),detonator=('#efece2','#4a5936','#e8bf48'),helio=('#f3d3c0','#1b1c20','#1b1c20'),boneca=('#f0c6aa','#5f7690','#f6f1f4'),muralha=('#d9a586','#7c8087','#eceae6'))
def um(n):
    """Um personagem, nas três finuras, em bytes."""
    s=ELENCO[n]();nv=[];dados=b''
    for l,k in((0,.60),(1,1.),(2,1.)):
        P,N,C,O,F=s.faz(longe=l,k=k);u,inv=np.unique(np.c_[np.round(P*14000),np.round(N*40),np.round(C*60),O[:,:2]],axis=0,return_inverse=True);inv=inv.reshape(-1);i0=np.zeros(len(u),int);i0[inv]=np.arange(len(P));P,N,C,O=P[i0],N[i0],C[i0],O[i0];F=inv[F];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
        # na ordem em que as faces os pedem
        ordem=np.argsort(P[F].mean(1)[:,1],kind='stable');F=F[ordem];_,pr=np.unique(F.reshape(-1),return_index=True);v=F.reshape(-1)[np.sort(pr)];novo=np.full(len(P),-1);novo[v]=np.arange(len(v));F=novo[F];P,N,C,O=P[v],N[v],C[v],O[v];n_=len(P);assert n_<65536
        q=np.zeros((n_,4),'<i2');q[:,:3]=np.clip(np.round(P*14000),-32767,32767);w=np.zeros((n_,4),'i1');w[:,:3]=np.round(N*127);w[:,3]=np.round(np.clip(C[:,3],0,1)*127);c=np.full((n_,4),255,'u1');c[:,:3]=np.round(np.clip(C[:,:3],0,1)*255);o=np.zeros((n_,4),'u1');o[:,0]=O[:,0];o[:,1]=O[:,1];o[:,2]=np.round(O[:,2]*255);d=q.tobytes()+w.tobytes()+c.tobytes()+o.tobytes()+F.astype('<u2').tobytes();d+=b'\0'*(-len(d)%4);nv.append([len(dados),n_,len(F)]);dados+=d
    topo=float(max(P[:,1].max(),0));return dict(juntas=[round(float(v),4) for v in s.J.reshape(-1)],cabeca=[round(float(v),4) for v in s.C]+[round(float(s.h),3)],alto=round(topo,3),niveis=nv,braco=BRACO[n]),dados
def grava(saida='art/ps/gente.bin'):
    from multiprocessing import Pool
    with Pool(2) as p:r=dict(zip(ELENCO,p.map(um,list(ELENCO),1)))
    J={};D=b''
    for n,(c,d) in r.items():
        for l in c['niveis']:l[0]+=len(D)
        J[n]=c;D+=d;print('%-10s'%n,' '.join('%d/%d'%(l[1],l[2]) for l in c['niveis']),'%d KB'%(len(d)/1024),'%.2f m'%c['alto'])
    h=json.dumps(dict(ossos=CAB['ossos'],pai=PAI,gente=J),separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(saida,'wb').write(struct.pack('<i',len(h))+h+D);print(saida,(len(h)+len(D))//1024,'KB')
if __name__=='__main__':
    a=sys.argv[1:]
    if a and a[0]=='ver':ver(a[1:] or list(ELENCO))
    else:grava()
