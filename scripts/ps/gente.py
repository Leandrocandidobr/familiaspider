# Os dez de President Strike, modelados por conta (barro.py): gente inventada,
# em pose de T, sobre o mesmo esqueleto de vinte ossos das pessoas da rua, de
# quem vêm também os passos (art/herois/povo.bin).
#   python3 scripts/ps/gente.py [ver NOME...]
# art/ps/gente.bin: int32 n; JSON; por personagem e finura: pontos, normais, cores, ossos, faces
import sys,json,struct,os,pickle,numpy as np
sys.path.insert(0,os.path.dirname(__file__))
from barro import *
def esqueleto():
    b=open('art/herois/povo.bin','rb').read();h=struct.unpack('<I',b[:4])[0];c=json.loads(b[4:4+h]);return c,np.array(c['corpos']['rapaz']['juntas']).reshape(-1,3)
CAB,JB=esqueleto();PAI=CAB['pai']
def juntas(perna=1.,tronco=1.,ombro=1.,braco=1.,pescoco=1.,quadril=1.):
    J=JB.copy();N=np.zeros_like(J)
    for i,p in enumerate(PAI):
        d=J[i]-(J[p] if p>=0 else 0);d=d.copy()
        if i==0:d[1]*=perna
        elif i in(1,2,3):d*=[1,tronco,1]
        elif i in(4,5):d*=[1,pescoco,1]
        elif i in(6,10):d*=[1,tronco,1]
        elif i in(7,11):d*=[ombro,1,1]
        elif i in(8,9,12,13):d*=braco
        elif i in(14,17):d*=[quadril,perna,1]
        else:d*=[1,perna,1]
        N[i]=(N[p] if p>=0 else 0)+d
    N[:,1]+=0;return N
class Gente:
    """Junta as peças de um personagem: cada uma com sua forma, sua cor e a quem ela segue."""
    def __init__(s,nome,J,cab=1.12,**k):
        s.nome=nome;s.J=J;s.p=[];s.k=dict(peito=1.,barriga=0.,cintura=1.,fundo=1.,grosso=1.,coxa=1.,queixo=1.,gordo=0.,nariz=1.);s.k.update(k);s.h=cab;s.C=A(0,J[5][1]+.105*cab+.004,J[5][2]+.030)
    def poe(s,f,cor,lo,hi,passo=.006,alvo=900,osso=None,brilho=0.,fino=None,so=False,ao=1.,longe=True):s.p.append(dict(f=f,cor=cor,lo=lo,hi=hi,passo=passo,alvo=alvo,osso=osso,brilho=brilho,fino=fino,ao=ao,longe=longe));return s
    # --- o corpo sem roupa, que serve de molde ------------------------------------
    def tronco(s,p,e=0.):
        J,k=s.J,s.k;L=J[7][0]/.175;y0,y1,y2,y3=J[0][1],J[1][1],J[2][1],J[3][1];b=k['barriga'];ys=J[7][1]
        d=elip(p,(0,y3+.045,-.012),(.168*L*k['peito'],.165,.108*k['fundo']));d=sm(d,elip(p,(0,(y1+y2)/2+.0,.004+b*.55),(.142*k['cintura']+b*.95,.16+b*.6,.100+b*.95)),.11);d=sm(d,elip(p,(0,y0+.005,-.012+b*.18),(.158*k['coxa']+b*.42,.125,.120+b*.4)),.09);d=sm(d,cap(p,(-J[7][0]*.86,ys-.004,-.035),(J[7][0]*.86,ys-.004,-.035),.064*k['grosso']),.07);return d-e
    def bracos(s,p,e=0.,ate=1.):
        J,g=s.J,s.k['grosso'];q=p.copy();q[:,0]=np.abs(q[:,0]);o,c,m=J[7],J[8],J[9];o=(o[0]-.01,o[1],o[2]+.004)
        if ate<=.5:t=ate*2;f=tuple(np.array(o)+(np.array(c)-o)*t);return cap(q,o,f,.060*g+e,(.060-.012*t)*g+e)
        t=(ate-.5)*2;f=tuple(np.array(c)+(np.array(m)-c)*t);return sm(cap(q,o,c,.060*g+e,.048*g+e),cap(q,c,f,.048*g+e,(.048-.013*t)*g+e),.02)
    def pernas(s,p,e=0.,ate=1.):
        J,g=s.J,s.k['coxa'];q=p.copy();q[:,0]=np.abs(q[:,0]);a,b,c=J[14],J[15],J[16];c=np.array([c[0],c[1],c[2]+.03]);b=np.array(b)+[0,0,.012]
        if ate<=.5:t=ate*2;f=a+(b-a)*t;return cap(q,tuple(a),tuple(f),.084*g+e,(.084-.026*t)*g+e)
        t=(ate-.5)*2;f=b+(c-b)*t;return sm(cap(q,tuple(a),tuple(b),.084*g+e,.058*g+e),cap(q,tuple(b),tuple(f),.058*g+e,(.058-.014*t)*g+e),.03)
    def dentro(s,p):return somas(.02,s.tronco(p),s.bracos(p),s.pernas(p))
    # --- a cabeça -------------------------------------------------------------------
    def H(s,p):return ((p-s.C)/s.h).astype(np.float32)
    def cranio(s,p):
        q=s.H(p);k=s.k;x=q.copy();x[:,0]=np.abs(x[:,0]);j=k['queixo'];g=k['gordo'];n=k['nariz'];m=k.get('maxilar',1.)
        d=elip(q,(0,.024,-.012),(.077+g*.004,.094,.096));d=sm(d,elip(q,(0,-.050,.016),(.060*m+g*.016,.058+g*.006,.068+g*.004)),.035);d=sm(d,cap(x,(.0,-.094-(j-1)*.022,.050+(j-1)*.022),(.016*m*j,-.094-(j-1)*.022,.047+(j-1)*.020),.017*j+g*.006),.032)
        d=sm(d,esf(x,(.041+g*.006,-.030-g*.012,.052),.027+g*.018),.03);d=sm(d,cap(x,(.012,.030,.080),(.047,.027,.062),.0125*k.get('testa',1.)),.022)
        if k.get('papada',0):d=sm(d,elip(q,(0,-.108,.018),(.050,.026+.01*k['papada'],.045)),.03)
        # olhos fundos
        d=smx(d,-esf(x,(.0315,.004,.094),.0215),.014)
        # nariz
        nl=k.get('nariz_largo',1.);d=sm(d,cap(q,(0,.022,.083),(0,-.018-.006*(n-1),.099+.017*n),.0075,.0105*nl),.014);d=sm(d,esf(q,(0,-.021-.008*(n-1),.099+.018*n),.0120*nl),.010);d=sm(d,esf(x,(.0125*nl,-.024-.006*(n-1),.092+.008*n),.0088*nl),.010)
        # boca: os lábios e o risco entre eles
        by=-.0575;d=sm(d,cap(x,(0,by+.0055,.0905),(.021*k.get('boca',1.),by+.0015+k.get('sorriso',0.)*.006,.078),.0050*k.get('labio',1.),.0025),.010);d=sm(d,cap(x,(0,by-.0065,.0885),(.018*k.get('boca',1.),by-.0040+k.get('sorriso',0.)*.005,.0775),.0062*k.get('labio',1.),.0030),.010)
        d=smx(d,-cap(x,(0,by,.0965),(.025*k.get('boca',1.),by+.0015+k.get('sorriso',0.)*.010,.081),.0022),.004)
        # orelhas
        o=k.get('orelha',1.);e=gira(x,(.0815,-.004,-.012),0,.35,-.12);c=elip(e,(0,0,0),(.0095,.031*o,.0195*o));c=smx(c,-elip(e,(.008,.002,.001),(.008,.021*o,.0115*o)),.006);d=sm(d,c,.006)
        # pescoço
        g_=k.get('nuca',1.);d=sm(d,cap(q,(0,-.085,-.018),(0,-.235,-.036),.050*g_,.056*g_),.022);return d*s.h
    def cabeca(s,pele_,barba=None,labios=None,forca=1.,rubor=.12):
        k=s.k;pc=hexa(pele_);bc=hexa(barba) if barba else pc
        def cor(p,n):
            q=s.H(p);c=np.tile(pc,(len(p),1));x=np.abs(q[:,0])
            r=np.exp(-((x-.046)**2+(q[:,1]+.026)**2)/.0005)*(q[:,2]>.02)*rubor+np.exp(-(x**2+(q[:,1]+.02)**2)/.00022)*(q[:,2]>.095)*rubor*1.3;c=c*(1-r[:,None])+hexa('d8604a')*r[:,None]
            if barba:m=ss(-.018,-.040,q[:,1]+.35*np.maximum(0,.055-x)*(x<.055)*.0)*ss(-.055,-.020,q[:,2]);b=((np.abs(q[:,1]+.0575)<.0075)&(x<.021)&(q[:,2]>.075));m=np.where(b,0,m)*ss(-.150,-.112,q[:,1]);m=m*(.78+.22*ruido(p,900.))*forca;m=np.maximum(m,ss(-.026,-.036,q[:,1])*(x<.034)*(q[:,2]>.07)*(~b)*forca*.9);c=c*(1-m[:,None])+bc*m[:,None]
            lb=hexa(labios) if labios else pc*A(.86,.62,.60);b=np.exp(-((q[:,1]+.0575)/.0085)**4)*ss(.026,.019,x)*(q[:,2]>.076);w=(.9 if labios else .55);c=c*(1-w*b[:,None])+lb*(w*b[:,None]);risco=np.exp(-((q[:,1]+.0575-.010*k.get('sorriso',0.)*(x/.025)**2)/.0022)**2)*ss(.027,.022,x)*(q[:,2]>.074);c=c*(1-.75*risco[:,None]);c=c*(1-.16*np.exp(-((x-.0315)**2+(q[:,1]-.004)**2)/.00042)*(q[:,2]>.03))[:,None];return c
        c,h=s.C,s.h;s.poe(s.cranio,cor,c+A(-.115,-.235,-.125)*h,c+A(.115,.135,.155)*h,.0034*h,2300,5,.12,fino=900);return s
    def olhos(s,iris='#4a3220',palpebra=None,abre=1.,bravo=0.,olho='#f7f3ea'):
        c,h=s.C,s.h;R=.0172
        for q in(1,-1):
            e=c+A(.0315*q,.0045,.0705)*h
            s.poe(lambda p,e=e:esf(p,e,R*h),olho,e-.02*h,e+.02*h,.0022*h,150,5,.8,fino=30,ao=.35);s.poe(lambda p,e=e:np.maximum(esf(p,e+A(-.0010*q,0,.0024)*h,.0155*h),np.hypot(p[:,0]-e[0]+.0010*q*h,p[:,1]-e[1])-.0088*h),iris,e+A(-.011,-.011,.008)*h,e+A(.011,.011,.021)*h,.0014*h,90,5,.8,fino=24,ao=.2);s.poe(lambda p,e=e:np.maximum(esf(p,e+A(-.0010*q,0,.0030)*h,.0154*h),np.hypot(p[:,0]-e[0]+.0010*q*h,p[:,1]-e[1])-.0045*h),'#0c0a0a',e+A(-.007,-.007,.010)*h,e+A(.007,.007,.021)*h,.0011*h,60,5,.9,fino=16,ao=0.)
            # pálpebras: a de cima desce com o humor
            def pal(p,e=e,q=q):
                u=(p-e)/h;y=u[:,1]-(u[:,0]*q)*(-.42*bravo);d=np.linalg.norm(u,axis=1)-(R+.0022);curva=s.k.get('curva_palpebra',0.)*(u[:,0]/.016)**2
                cima=.0068*abre-y-.62*curva
                baixo=y+s.k.get('palpebra_inferior',.0098)-.38*curva
                return np.maximum(np.maximum(d,-(np.linalg.norm(u,axis=1)-R*.90)),np.minimum(cima,baixo))*h
            s.poe(pal,palpebra or s.pc,e-.022*h,e+.022*h,.0017*h,260,5,.1,fino=70,ao=.4)
        return s
    def sobrancelha(s,cor,grosso=1.,bravo=0.,alto=0.,longa=1.,f=None):
        """Colada na testa: a forma é riscada de frente e ganha corpo sobre a pele."""
        h=s.h;c=s.C;g=max(grosso,.78)
        def d(p):
            q=s.H(p);x=np.c_[np.abs(q[:,0]),q[:,1],np.zeros(len(q))].astype(np.float32);y=.0290+alto*.01;y1,y2,y3=y-.0065*bravo,y+.0050+.0015*bravo,y-.0025+.004*bravo
            r=sm(cap(x,(.0125,y1,0),(.032,y2,0),.0046*g,.0050*g),cap(x,(.032,y2,0),(.032+.019*longa,y3,0),.0050*g,.0021*g),.006)+.0007*g*np.sin(x[:,0]*430+x[:,1]*240);return np.maximum(smx(r,np.abs(s.cranio(p)/h-.0010)-.0036*(.6+.4*g),.0022),.03-q[:,2])*h
        s.poe(d,cor,c+A(-.064,.004,.040)*h,c+A(.064,.062,.118)*h,.0019*h,340,5,.05,fino=90);return s
    def cabelo(s,f,cor,lo,hi,alvo=1100,passo=.0042,brilho=.25,fino=300):c,h=s.C,s.h;s.poe(lambda p:f(s.H(p))*h,cor,c+A(*lo)*h,c+A(*hi)*h,passo*h,alvo,5,brilho,fino=fino);return s
    # --- mãos fechadas em volta do que seguram, sapatos ----------------------------------------
    def maos(s,cor,g=1.,brilho=.1):
        for q in(1,-1):
            m=s.J[9 if q>0 else 13]
            def d(p,q=q,m=m):
                u=((p-A(*m))*A(q,1,1)).astype(np.float32);r=.0125*g;x0=.012;f=elip(u,(x0+.040,-.004,.004),(.046*g,.040*g,.026*g));f=sm(f,cap(u,(-.02,0,0),(x0+.02,-.002,.002),.031*g,.034*g),.02)
                for i in range(4):z=.0;y=.030-.0205*i;a=(x0+.074-.004*abs(i-1.2),y,.006);b=(x0+.088-.005*abs(i-1.2),y,.036);c=(x0+.052,y,.054);f=sm(f,somas(.006,cap(u,a,b,r*1.06,r),cap(u,b,c,r,r*.92)),.007)
                return sm(f,somas(.008,cap(u,(x0+.020,.030,.018),(x0+.044,.046,.044),.0145*g,.0125*g),cap(u,(x0+.044,.046,.044),(x0+.062,.034,.060),.0125*g,.0105*g)),.012)
            lo=A(*m)+A(-.04 if q>0 else -.125,-.065,-.045);hi=A(*m)+A(.125 if q>0 else .04,.075,.085);s.poe(d,cor,lo,hi,.0042,520,9 if q>0 else 13,brilho,fino=140)
        return s
    def sapatos(s,cor,sola='#1a1614',alto=.0,bico=1.,brilho=.5,larg=1.):
        for q in(1,-1):
            f=s.J[16 if q>0 else 19];o=A(f[0]*1.0,0,f[2]+.03)
            d=lambda p,o=o:somas(.03,elip(p,o+A(0,.040,.085*bico),(.047*larg,.040,.098*bico)),elip(p,o+A(0,.055,-.012),(.043*larg,.052,.066)),cap(p,o+A(0,.07,-.02),o+A(0,.105+alto,-.022),.046,.050))
            s.poe(lambda p,d=d:np.maximum(d(p),-(p[:,1]-.014)),cor,o+A(-.075,-.01,-.11),o+A(.075,.17+alto,.24),.006,340,16 if q>0 else 19,brilho,fino=90);s.poe(lambda p,o=o:np.maximum(np.maximum(somas(.03,elip(p,o+A(0,.02,.085*bico),(.052*larg,.09,.104*bico)),elip(p,o+A(0,.02,-.012),(.048*larg,.09,.072))),p[:,1]-.018),-p[:,1]),sola,o+A(-.075,-.006,-.11),o+A(.075,.03,.24),.006,150,16 if q>0 else 19,.1,fino=40)
        return s
    def calca(s,cor,e=.014,ate=1.,solta=.0,brilho=.03,cano=0.):
        J=s.J;y0=J[0][1]
        def d(p):
            q=p.copy();q[:,0]=np.abs(q[:,0]);f=sm(s.pernas(p,e+solta*ss(y0,.1,p[:,1]),ate),np.maximum(s.tronco(p,e+.002),p[:,1]-(y0+.115)),.05);f=f+.0035*ruido(p,38.,2.)*ss(y0,.25,p[:,1])+.0025*np.sin(p[:,1]*95+4*ruido(p,20.))*ss(.32,.10,p[:,1]);b=.060 if ate>.95 else J[14][1]+(J[16][1]-J[14][1])*ate;return np.maximum(f,b-p[:,1])
        s.poe(d,cor,(-.36,.03,-.26),(.36,y0+.14,.30),.008,1100,None,brilho,fino=330);return s
    def camisa(s,cor,e=.010,manga=1.,ate=None,brilho=.03,gola=True,cor2=None,dobra=1.,peito=None):
        J=s.J;y0=J[0][1];bx=y0-.02 if ate is None else ate;yg=J[4][1]+.012
        def d(p):
            f=sm(s.tronco(p,e),s.bracos(p,e,manga),.03);f=f+.0030*dobra*ruido(p,42.,1.)*(p[:,1]<J[3][1]+.1)+.0022*dobra*np.sin(p[:,0]*120+3*ruido(p,30.))*ss(.30,.45,np.abs(p[:,0]));f=np.maximum(f,bx-p[:,1]);return np.maximum(f,-cap(p,(0,yg+.035,-.012),(0,yg-.03,-.016),.054*s.k.get('nuca',1.)*s.h,.050*s.k.get('nuca',1.)*s.h))
        x=J[9][0]+.03;s.poe(d,peito or cor,(-x,bx-.02,-.24),(x,J[7][1]+.12,.34),.0072,1500,None,brilho,fino=420);return s
    def paleto(s,cor,camisa='#f5f3ee',gravata=None,e=.024,lapela=None,ate=None,brilho=.05,decote=.30,botao=None,largo=1.,longo=False,cruz=False):
        """Paletó aberto em V sobre a camisa, com lapelas, gravata e botões."""
        J=s.J;y0=J[0][1];y3=J[3][1];ys=J[7][1];bx=(y0-.075) if ate is None else ate;yv=ys-decote;yg=J[4][1]+.012;nk=s.k.get('nuca',1.)*s.h
        def peito(p):f=np.maximum(np.abs(s.tronco(p,.0125))-.0045,np.abs(p[:,0])-.018-.305*largo*np.clip(p[:,1]-yv+.012,0,1)**.92);f=np.maximum(np.maximum(f,yv-.02-p[:,1]),-(p[:,2]+.02));return np.maximum(f,-cap(p,(0,yg+.035,-.012),(0,yg-.03,-.016),.054*nk,.050*nk))
        s.poe(peito,camisa,(-.24,yv-.04,-.05),(.24,ys+.10,.36),.0055,420,None,.05,fino=110);xp=J[9][0]-.012;s.poe(lambda p:np.maximum(np.abs(s.bracos(p,.0085,1.))-.0045,np.abs(np.abs(p[:,0])-xp)-.016),camisa,(-xp-.03,ys-.08,-.13),(xp+.03,ys+.08,.07),.0055,160,None,.05,fino=50)
        V=lambda p:np.maximum(np.abs(p[:,0])-(.004+.300*largo*np.clip(p[:,1]-yv,0,1)**.92),-(p[:,2]-.0))# o V na frente
        saia=lambda p:ss(y0+.06,bx,p[:,1])*(.018+(.03 if longo else 0))
        fora=lambda p:sm(s.tronco(p,e)-saia(p),s.bracos(p,e*.86,.94),.035)
        def d(p):
            f=fora(p)
            if longo:f=np.minimum(f,np.maximum(s.pernas(p,.030+.02*ss(y0,bx,p[:,1])),p[:,1]-y0));q=p.copy();q[:,0]=np.abs(q[:,0]);f=sm(f,np.maximum(cap(q,(.055,y0,-.0),(.075,bx,.0),.115,.125),bx-p[:,1]),.05)
            f=f+.0034*ruido(p,34.,3.)*(p[:,1]<ys-.05)+.0026*np.sin(p[:,0]*110+3*ruido(p,26.))*ss(.32,.44,np.abs(p[:,0]));f=np.maximum(f,-s.tronco(p,.0135)*1.);f=np.maximum(f,-V(p));f=np.maximum(f,-np.maximum(np.abs(p[:,0])-.0025,np.maximum(p[:,1]-yv,-(p[:,2]-.02))));f=np.maximum(f,bx-p[:,1]);return np.maximum(f,-cap(p,(0,J[4][1]+.06,-.012),(0,J[4][1]-.02,-.018),.061*s.k.get('nuca',1.)*s.h,.058*s.k.get('nuca',1.)*s.h))
        x=J[9][0]+.02;s.poe(d,cor,(-x,bx-.02,-.27),(x,ys+.12,.36),.0072,2000,None,brilho,fino=560)
        lc=lapela or tuple(np.clip(hexa(cor)*.86,0,1)) if not isinstance(cor,tuple) else cor
        def lap(p):
            x=np.abs(p[:,0]);t=np.clip((p[:,1]-yv)/(decote),0,1);bo=.004+.300*largo*np.clip(p[:,1]-yv,0,1)**.92;w=.012+.062*np.sin(np.clip(t*1.12,0,1)*np.pi*.80)*(1-.75*((t>.60)&(t<.665)&(x>bo+.026)));f=np.abs(fora(p)-.0045)-.0042;f=np.maximum(f,x-bo-w);f=np.maximum(f,bo-.003-x);f=np.maximum(f,yv-.006-p[:,1]);f=np.maximum(f,p[:,1]-(ys+.030));return np.maximum(f,-(p[:,2]-.0))
        s.poe(lap,lc if isinstance(lc,str) else '#%02x%02x%02x'%tuple(int(255*v) for v in lc),(-.2,yv-.03,-.02),(.2,ys+.07,.36),.0045,520,None,brilho+.06,fino=120)
        if gravata:s.gravata(gravata,yv)
        # colarinho
        yc=J[4][1]-.004;n=s.k.get('nuca',1.)*s.h;s.poe(lambda p:np.maximum(np.maximum(np.abs(cil(gira(p,(0,yc,-.014),.18),(0,0,0),.0565*n,.026))-.0045,-(np.abs(p[:,0])-.010-.35*np.clip(yc+.03-p[:,1],0,1))*np.where(p[:,2]>.02,1,-9)),-(p[:,1]-(yc-.045))),camisa,(-.12,yc-.05,-.12),(.12,yc+.05,.12),.0042,280,4,.05,fino=70)
        for i in range(2 if not cruz else 3):
            y=yv-.022-.085*i
            if y<bx+.03:break
            for q in((-1,1) if cruz else (1,)):P=A(.018*(1 if not cruz else 2.2)*q,y,.4);s.bola(P,.0095,botao or '#1c1a18',.45)
        return s
    def gravata(s,cor,yv,larg=1.,faixa=None):
        J=s.J;ys=J[4][1]-.018
        def d(p):t=np.clip((ys-p[:,1])/(ys-yv),0,1.2);w=np.where(t<.10,.017,.010+.024*np.clip((t-.10)/.8,0,1))*larg;f=np.abs(s.tronco(p,.0135)-.005)-.0055;f=np.maximum(f,np.abs(p[:,0])-w);f=np.maximum(f,p[:,1]-ys);f=np.maximum(f,yv-.09-p[:,1]);return np.maximum(f,-(p[:,2]-.0))
        s.poe(d,cor,(-.06,yv-.10,-.0),(.06,ys+.02,.36),.0042,260,None,.25,fino=60);s.poe(lambda p:elip(p,(0,ys-.004,s.frente(0,ys-.004,.012)+.006),(.020,.017,.012)),cor,(-.03,ys-.03,-.02),(.03,ys+.02,.2),.0036,110,None,.25,fino=24);return s
    def frente(s,x,y,e=.0,f=None):# onde fica a frente da roupa neste ponto
        f=f or (lambda p:s.tronco(p,e));z=.45
        for _ in range(60):
            v=float(f(A(x,y,z)[None])[0]);z-=max(.001,v*.8)
            if v<.0015 or z<-.3:break
        return z
    def bola(s,P,r,cor,brilho=.3,achata=.6,osso=None,f=None,alvo=70,e=.024):z=s.frente(P[0],P[1],e,f);c=(P[0],P[1],z);s.poe(lambda p,c=c:elip(p,c,(r,r,r*achata)),cor,A(*c)-r*1.3,A(*c)+r*1.3,r*.34,alvo,osso,brilho,fino=16,longe=r>.012);return s
    def cinto(s,cor='#241a14',fivela='#d8b04a',e=.022,y=None,h=.018):
        y=y or s.J[0][1]+.075;s.poe(lambda p:np.maximum(np.abs(s.tronco(p,e)-.002)-.0055,np.abs(p[:,1]-y)-h),cor,(-.34,y-.04,-.28),(.34,y+.04,.40),.0065,320,None,.3,fino=90);z=s.frente(0,y,e+.004);s.poe(lambda p:np.maximum(cx(p,(0,y,z),(.026,h+.006,.006),.004),-cx(p,(0,y,z+.004),(.017,h-.004,.02),.002)),fivela,(-.04,y-.04,z-.02),(.04,y+.04,z+.02),.0035,130,None,.8,fino=20,longe=False);return s
    def ossos(s,P,osso):
        """Quem move cada ponto: dois ossos e quanto do primeiro."""
        n=len(P)
        if osso is not None:return np.full(n,osso),np.full(n,osso),np.ones(n)
        J=s.J;W=np.zeros((n,20));x,y=P[:,0],P[:,1];ax=np.abs(x);xs,xe,xw=J[7][0],J[8][0],J[9][0];axila=J[7][1]-.085
        b=ss(xs-.055,xs+.045,ax)*ss(axila-.055,axila+.03,y);b=np.where(ax>xs+.10,1.,b)*(y>axila-.10);e=ss(xe-.045,xe+.045,ax);m=ss(xw-.02,xw+.015,ax)
        for q,o in((1,7),(-1,11)):k=(x*q>0)*b;W[:,o]=k*(1-e);W[:,o+1]=k*e*(1-m);W[:,o+2]=k*e*m
        r=1-b;yq=J[14][1];c=ss(yq+.035,yq-.085,y);l=ss(-.035,.035,x);jo,to=J[15][1],J[16][1];a=ss(jo+.055,jo-.055,y);p=ss(to+.035,to-.02,y)
        for q,o in((l,14),(1-l,17)):k=r*c*q;W[:,o]=k*(1-a);W[:,o+1]=k*a*(1-p);W[:,o+2]=k*a*p
        r=r*(1-c);t1=ss(J[1][1]-.04,J[1][1]+.03,y);t2=ss(J[2][1]-.04,J[2][1]+.03,y);t3=ss(J[3][1]-.05,J[3][1]+.03,y);t4=ss(J[4][1]-.012,J[4][1]+.03,y);W[:,0]=r*(1-t1);W[:,1]=r*t1*(1-t2);W[:,2]=r*t1*t2*(1-t3);W[:,3]=r*t1*t2*t3*(1-t4);W[:,4]=r*t1*t2*t3*t4
        o=np.argsort(-W,1)[:,:2];w=np.take_along_axis(W,o,1);return o[:,0],o[:,1],w[:,0]/np.maximum(1e-9,w.sum(1))
    def a_vista(s,P,F,perto,dela,alcance=.30):
        """As faces de onde se vê algum lado de fora, e as vizinhas delas."""
        c=P[F].mean(1);n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);n/=np.maximum(1e-12,np.linalg.norm(n,axis=1))[:,None]
        # numa face grande o meio dela afunda um pouco na própria peça: começa a conta do lado de fora
        # (num risco fino, como o da boca, o meio do vão é o ponto mais livre)
        o=A(.0011,.0022,.0035);v=np.stack([dela((c+n*k).astype(np.float32)) for k in o]);c=c+n*o[np.argmax(v+o[:,None]*1e-3,0)][:,None]
        for _ in range(5):v=dela(c.astype(np.float32));c=c+n*(np.where(v<.0012,np.clip(.0022-v,.0010,.0030),0.))[:,None]
        u=np.cross(n,np.where(np.abs(n[:,1:2])<.9,A(0,1,0)[None],A(1,0,0)[None]));u/=np.maximum(1e-9,np.linalg.norm(u,axis=1))[:,None];w=np.cross(n,u);ve=np.zeros(len(F),bool)
        for t,g in[(0.,0.)]+[(t,g+t) for t in(.55,1.0,1.35) for g in np.arange(6)*np.pi/3]:
            i=np.where(~ve)[0]
            if not len(i):break
            d=n[i]*np.cos(t)+(u[i]*np.cos(g)+w[i]*np.sin(g))*np.sin(t);x=c[i].astype(np.float32);d=d.astype(np.float32);foi=np.full(len(i),.0035);anda=np.arange(len(i))
            for _ in range(48):
                if not len(anda):break
                v=perto(x[anda]);livre=v>.0009;anda=anda[livre];v=np.clip(v[livre]*.7,.0016,.022);x[anda]+=d[anda]*v[:,None].astype(np.float32);foi[anda]+=v;fora=foi[anda]>alcance;ve[i[anda[fora]]]=True;anda=anda[~fora]
            ve[i[anda[foi[anda]>.10]]]=True
        def ilhas(G):# de quantas faces ligadas cada face faz parte
            r=np.arange(len(P))
            while True:
                b=r[G].min(1);q=r.copy();np.minimum.at(q,G.reshape(-1),np.repeat(b,3));q=q[q]
                if (q==r).all():break
                r=q
            g,k=np.unique(r[G[:,0]],return_counts=True);return k[np.searchsorted(g,r[G[:,0]])]
        # umas poucas faces soltas no meio do que não se vê são engano da conta
        if ve.sum()>40:i=np.where(ve)[0];ve[i[ilhas(F[ve])<9]]=False
        m=np.zeros(len(P),bool);m[F[ve]]=True;ve=m[F].any(1)
        # e umas poucas que faltam no meio do que se vê seriam um furo
        if (~ve).any():i=np.where(~ve)[0];ve[i[ilhas(F[~ve])<16]]=True
        return F[ve]
    def faz(s,alta=False,longe=0,k=1.):
        """Tudo numa malha só: pontos, normais, cores (com a sombra do que está perto), ossos, faces.
        longe: 0 de perto, 1 a meia distância, 2 lá no fundo."""
        L=[]
        todas=[q for q in s.p]
        def perto(P):# o que há em volta, para a sombra
            d=np.full(len(P),1e3,np.float32)
            for q in todas:
                lo,hi=np.asarray(q['lo'])-.10,np.asarray(q['hi'])+.10;m=((P>lo)&(P<hi)).all(1)
                if m.any():d[m]=np.minimum(d[m],q['f'](P[m]))
            return d
        for q in s.p:
            if longe>1 and not q['longe']:continue
            fi=q['fino'] or max(12,q['alvo']//4);alvo=max(10,int(fi*(1.35 if longe<2 else .46)*k)) if longe else max(12,int(q['alvo']*(6 if alta else 1)*k));P,F=pele(q['f'],q['lo'],q['hi'],q['passo']*(.72 if alta else 1.),alvo)
            if not len(F):print('  vazia:',s.nome,q['cor'] if isinstance(q['cor'],str) else '?');continue
            N=normal(q['f'],P);c=q['cor'](P,N) if callable(q['cor']) else np.tile(hexa(q['cor']),(len(P),1));oc=np.zeros(len(P))
            for t,w in((.012,.9),(.03,.7),(.07,.5),(.13,.35)):oc+=w*np.clip(1-perto(P+N*t)/t,0,1)
            a=np.clip(1-.42*oc*q['ao'],.28,1);c=np.clip(c*a[:,None]**.9,0,1);o1,o2,w=s.ossos(P,q['osso']);L.append((P,N,np.c_[c,np.full(len(P),q['brilho'])],np.c_[o1,o2,w],F,q['f']))
        # o avesso da roupa e o que ela cobre não vão: ninguém os vê, e ao dobrar o braço furavam a manga
        if not alta:L=[(*l[:4],s.a_vista(l[0],l[4],perto,l[5])) for l in L]
        # num canto apertado a normal da conta pode olhar para dentro e brilhar à toa: vale a das faces
        for l in L:
            P,N,F=l[0],l[1],l[4];g=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);m=np.zeros_like(P)
            for k in range(3):np.add.at(m,F[:,k],g)
            m/=np.maximum(1e-12,np.linalg.norm(m,axis=1))[:,None];r=(m*N).sum(1)<.55;v=m[r]+.35*N[r];N[r]=v/np.maximum(1e-9,np.linalg.norm(v,axis=1))[:,None]
        k=0;Fs=[]
        for l in L:Fs.append(l[4]+k);k+=len(l[0])
        return [np.concatenate([l[i] for l in L]) for i in range(4)]+[np.concatenate(Fs)]
