# Noah e Jeremy, os cadetes do Porto Estrela: rosto, cabelo louro escuro e os trajes deles
#   python3 /tmp/corpo/py/porto.py [noah jeremy noah-casual jeremy-casual]
import sys,numpy as np
import herois,casa,rostos
from herois import monta,rosto_k,meio,CRIANCA,une
from pinta import pol,estrela,faixa,linha
from forma import ID
u=np.maximum;i_=np.minimum;FORA=-1.
LOURO=np.array([.490,.360,.200]);CLARO=np.array([.640,.485,.285]);ESCURO=np.array([.345,.245,.135]);SOBR=(.270,.188,.108)
def oval(x,y,cx,cy,a,b):return (1-np.hypot((x-cx)/a,(y-cy)/b))*min(a,b)
def corta(a,b):return i_(a,-b)
# --- os desenhos ---------------------------------------------------------------------------
def noah(k):
    """Cometa: a estrela no ombro esquerdo e a cauda atravessando o peito"""
    x,y,z,ax,s=(k[n] for n in('x','y','z','ax','s'));br,pe=k['braco'],k['perna'];tr=~br&~pe;fr=k['frente']*.06;la=k['lado'];ci=k['cima']
    # painéis brancos: ombros, lados do tronco, por fora das pernas
    lados=np.where(tr,i_((la-.62)*.06,i_(1.40-y,y-.96)),FORA);perna=np.where(pe,i_((la-.55)*.05,y-.36),FORA);manga=np.where(br,i_((ci-.35)*.05,.47-ax),FORA)
    B=u(u(lados,perna),manga)
    # a cauda: três riscos que se abrem do ombro ao quadril do outro lado
    a=np.array([.085,1.385]);C=np.full(x.shape,FORA);W=np.full(x.shape,FORA)
    for j,(bx,by,l,cor) in enumerate([(-.150,1.105,.020,0),(-.165,1.170,.013,1),(-.115,1.055,.013,1)]):
        t=np.clip(((x-a[0])*(bx-a[0])+(y-a[1])*(by-a[1]))/((bx-a[0])**2+(by-a[1])**2),0,1);d=i_(linha(x,y,a,(bx,by),l)-.0045*t,fr);d=np.where(tr,d,FORA)
        if cor==0:C=u(C,d)
        else:W=u(W,d)
    est=np.where(tr,i_(estrela(x,y,a[0],a[1],.050,.50,.25),fr),FORA);bola=np.where(tr,i_(.060-np.hypot(x-a[0],y-a[1]),fr),FORA);C=corta(C,bola);W=corta(W,bola);B=u(u(B,W),est)
    # laranja: joelheira, cotoveleira, luva, frisos
    joelho=np.where(pe,i_(oval(ax,y,.116,.530,.040,.058),k['frente']*.05-.006),FORA);luva=np.where(br,ax-.575,FORA);punho=np.where(br,faixa(ax-.485,.016),FORA)
    friso=np.where(tr,i_(faixa((la-.62)*.06,.0075),i_(1.40-y,y-.96)),FORA);C=u(u(u(u(C,joelho),luva),punho),friso)
    # escuro: em volta da estrela, a cintura e por dentro das pernas
    D=u(corta(bola,est),np.where(pe,i_(-(la+.35)*.05,y-.36),FORA));D=corta(D,joelho+.004);D=u(D,np.where(tr,faixa(y-1.03,.085),FORA));gola=np.where(tr,i_(y-1.515,.120-ax),FORA);D=u(D,gola);B=corta(B,gola);C=corta(C,gola);B=corta(corta(B,np.where(tr,faixa(y-1.03,.085),FORA)),joelho+.004);C=corta(C,np.where(tr,faixa(y-1.03,.080),FORA))
    # nas costas, um planeta com anel
    co=-fr;pl=np.where(tr,i_(.052-np.hypot(x,y-1.33),co),FORA);xr,yr=x*np.cos(.35)+(y-1.33)*np.sin(.35),-x*np.sin(.35)+(y-1.33)*np.cos(.35);an=np.where(tr,i_(.0055-np.abs(np.hypot(xr/1.,yr/.30)-.088)*.55,co),FORA);B=u(B,corta(pl,an-.004));C=u(C,an)
    return B,C,D
def jeremy(k):
    """Foguete: ele sobe no meio do peito, com o fogo embaixo"""
    x,y,z,ax,s=(k[n] for n in('x','y','z','ax','s'));br,pe=k['braco'],k['perna'];tr=~br&~pe;fr=k['frente']*.06;la=k['lado'];ci=k['cima']
    # brancos: o peitoral, que desce em bico, e o meio das mangas
    bico=pol(x,y,[(-.30,1.60),(.30,1.60),(.30,1.335),(.150,1.335),(.082,1.215),(0,1.165),(-.082,1.215),(-.150,1.335),(-.30,1.335)]);B=np.where(tr,bico,FORA);B=u(B,np.where(br,.30-ax,FORA));B=u(B,np.where(br,faixa(ax-.43,.060),FORA));B=u(B,np.where(pe,i_(faixa(y-.62,.050),1.),FORA))
    # o foguete (amarelo e escuro), só na frente
    cx,cy=0,1.335;corpo=i_(oval(x,y,cx-.030,cy,.062,.088),oval(x,y,cx+.030,cy,.062,.088));jan=.0125-np.hypot(x-cx,y-(cy+.016));asa=u(pol(x,y,[(.018,1.300),(.050,1.262),(.046,1.240),(.014,1.268)]),pol(x,y,[(-.018,1.300),(-.014,1.268),(-.046,1.240),(-.050,1.262)]))
    fogo=pol(x,y,[(-.016,1.262),(.016,1.262),(.010,1.236),(0,1.205),(-.010,1.236)]);D=np.where(tr,i_(u(u(corpo,asa),jan),fr),FORA);C=np.where(tr,i_(u(fogo,jan),fr),FORA);D=corta(D,np.where(tr,i_(jan,fr),FORA)-.001)
    # frisos amarelos em volta do branco; luvas; lados escuros
    borda=np.where(tr,faixa(bico+.006,.012),FORA);C=u(C,borda);C=u(C,np.where(br,u(faixa(ax-.30,.012),ax-.575),FORA));C=u(C,np.where(pe,u(faixa(y-.655,.012),faixa(y-.585,.012)),FORA))
    D=u(D,np.where(tr,i_(i_((la-.58)*.06,1.325-y),y-.96),FORA));D=u(D,np.where(pe,i_((la-.60)*.05,i_(y-.36,.575-y)),FORA));D=u(D,np.where(pe,i_((la-.60)*.05,y-.665),FORA))
    # nas costas, três estrelas
    E=np.full(x.shape,FORA)
    for ex,ey,r in((0,1.392,.036),(-.066,1.36,.024),(.066,1.36,.024)):E=u(E,estrela(x,y,ex,ey,r))
    C=u(C,np.where(tr,i_(E,-fr),FORA));gola=np.where(tr,i_(y-1.515,.120-ax),FORA);return corta(B,gola),corta(C,gola),u(D,gola)
# --- cabelo ----------------------------------------------------------------------------------
def luzes(z,R,forte=1.):
    """o louro não é um só: raiz e nuca mais escuras, pontas e topo mais claros, em mechas"""
    P=z['P'];c=P.mean(0);q=P-c;az=np.arctan2(q[:,0],q[:,2]);al=(P[:,1]-P[:,1].min())/np.ptp(P[:,1]);m=.5+.5*np.sin(az*23+al*9+np.sin(az*7+3)*2.1);m2=.5+.5*np.sin(az*41-al*14+1.7);t=np.clip(-.18+.62*al+.34*m*forte+.16*m2*forte,0,1)[:,None]
    z['C']=np.where(t<.45,ESCURO+(LOURO-ESCURO)*(t/.45),LOURO+(CLARO-LOURO)*((t-.45)/.55));return z
def soma(R,mais):
    """o mesmo rosto, com uns pontos um pouco mais pra lá"""
    d={tuple(r[:3]):np.array(r[3:],float) for r in R}
    for r in mais:d[tuple(r[:3])]=d.get(tuple(r[:3]),np.zeros(3))+np.array(r[3:],float)
    return [[*k,*v] for k,v in d.items()]
# mais simpático: a ponta de dentro da sobrancelha sobe, o canto da boca também
SIMPATICO=[[1.4,171.3,9.3, 0,.30,0],[3.6,172.1,8.9, 0,.22,0],[6.1,171.2,6.6, 0,.12,0],[2.65,162.35,7.7, .14,.24,.05],[4.7,163.5,6.0, .12,.10,.10]]
def aparado(k=.40,rente=.0035):
    """o mesmo corte, mais curto: cada ponta chega mais perto da cabeça, e os lados quase encostam"""
    def faz(z,R):
        z=luzes(z,R);P=z['P'].copy();c=np.array([0,1.715,-.012])
        for i in range(len(P)):
            q,n=R.em(P[i]);d=(P[i]-q)@n
            if d<=0:continue
            el=np.clip((P[i][1]-1.715)/.075,0,1);f=k*(.45+.75*el);P[i]=q+n*(min(d,rente)+max(0,d-rente)*f)
        z['P']=P;return z
    return faz
def anel_de_capacete(cor,cor2,ombro=None):
    """a gola de astronauta: um aro grosso onde o capacete encaixa; e um aro em cada ombro"""
    def faz(V,J,opc,t,sexo):
        c=[0,1.530,-.034];n=[0,.965,.262];L=[dict(V.anel(c,n,.17,[(-.032,.001),(-.034,.013),(-.024,.0185),(-.006,.0185),(-.002,.012),(-.004,.002)],40,['spine_03','neck_01'],t[cor2]),brilho=.35),dict(V.anel(c,n,.17,[(-.005,.004),(-.005,.0225),(.004,.0260),(.013,.0240),(.018,.0165),(.016,.004)],40,['neck_01','spine_03'],t[cor]),brilho=.70)]
        if ombro:
            for l in 'lr':
                s_=1 if l=='l' else -1;h=J[ID['upperarm_'+l]];L.append(dict(V.anel([s_*.262,h[1],h[2]+.006],[s_,0,0],.12,[(-.011,.002),(-.011,.010),(-.004,.0135),(.005,.0135),(.011,.009),(.011,.002)],26,[f'upperarm_{l}'],t[ombro]),brilho=.55))
        return L
    return faz
def sem_perna_na_bota(sombras):
    """a batata da perna some onde a bota cobre: ali ela atravessava o cano"""
    def faz(partes,*a,**k):
        pe=[p for p in partes if 'U' not in p and (p['W'][:,[ID[b+l] for b in('calf_','foot_','ball_') for l in 'lr']].sum(1)>.99).all() and p['P'][:,1].min()<.03]
        if pe:
            alto=max(p['P'][:,1].max() for p in pe)-.006;m=max((p for p in partes if 'U' in p),key=lambda p:len(p['P']));f=m['I'];m['I']=f[~(m['P'][f][:,:,1]<alto).all(1)]
        return sombras(partes,*a,**k)
    return faz
# --- roupa de casa ---------------------------------------------------------------------------
def de_casa(estampa,barra):
    """camiseta (ou moletom) lisa com uma estampa no peito; da barra pra baixo é a calça"""
    def faz(k):
        x,y,ax,br=(k[n] for n in('x','y','ax','braco'));fr=k['frente']*.06;B=np.where(br,FORA,barra-y);C=np.full(x.shape,FORA);D=np.full(x.shape,FORA);tr=~br&~k['perna'];return estampa(x,y,fr,tr,k,B,C,D)
    return faz
def planeta(x,y,fr,tr,k,B,C,D):
    cx,cy=0,1.315;q=np.hypot(x-cx,y-cy);xr,yr=(x-cx)*np.cos(.38)+(y-cy)*np.sin(.38),-(x-cx)*np.sin(.38)+(y-cy)*np.cos(.38);an=i_(.0068-np.abs(np.hypot(xr,yr/.28)-.098)*.5,1.);bola=.060-q;tras=(yr>0)&(q<.060);D=np.where(tr,i_(bola,fr),FORA);D=corta(D,np.where(tras,-1.,an+.0045));C=np.where(tr,i_(np.where(tras,-1.,an),fr),FORA)
    for ex,ey,r in((.105,1.385,.017),(-.108,1.262,.013),(-.085,1.385,.010)):D=u(D,np.where(tr,i_(estrela(x,y,ex,ey,r),fr),FORA))
    # a costura da bermuda, do lado
    C=u(C,np.where(k['perna'],i_(faixa((k['lado']-.90)*.06,.007),.872-y),FORA));return B,C,D
def foguete(x,y,fr,tr,k,B,C,D):
    cx,cy=0,1.275;corpo=i_(oval(x,y,cx-.026,cy,.054,.078),oval(x,y,cx+.026,cy,.054,.078));jan=.0115-np.hypot(x,y-cy-.014);asa=u(pol(x,y,[(.016,cy-.030),(.045,cy-.064),(.041,cy-.084),(.012,cy-.060)]),pol(x,y,[(-.016,cy-.030),(-.012,cy-.060),(-.041,cy-.084),(-.045,cy-.064)]));fogo=pol(x,y,[(-.014,cy-.066),(.014,cy-.066),(.009,cy-.088),(0,cy-.115),(-.009,cy-.088)])
    D=np.where(tr,i_(corta(corpo,jan),fr),FORA);C=np.where(tr,i_(u(u(asa,fogo),jan),fr),FORA);C=u(C,np.where(k['braco'],faixa(k['ax']-.40,.030),FORA));D=u(D,np.where(k['braco'],u(faixa(k['ax']-.424,.008),faixa(k['ax']-.376,.008)),FORA));return B,C,D
# --- quem é quem -----------------------------------------------------------------------------
PELE=(.945,.735,.605)
def NOAH(n,tons,painel,**o):return monta(n,'m',soma(rosto_k(rostos.MENINO,.76),SIMPATICO),meio(CRIANCA,.36),.14,1.02,PELE,tuple(LOURO),tons,painel,une(dict(pelo=[('Hair_SimpleParted',tuple(LOURO),.36,luzes)],csobr=SOBR,linha=[50,46,30,10,-6,-18,-26],sobr=.66,iris=.385,desce=-.008,olho=(.34,.21,.10),alto=.89,semente=13),o))
def JEREMY(n,tons,painel,**o):return monta(n,'m',soma(rosto_k(rostos.MENINO,1.0),SIMPATICO),meio(CRIANCA,.55),.06,1.035,PELE,tuple(LOURO),tons,painel,une(dict(pelo=[('Hair_SimpleParted',tuple(LOURO),.32,aparado())],csobr=SOBR,linha=[47,43,27,11,-5,-16,-23],sobr=.60,iris=.36,desce=-.012,olho=(.34,.21,.10),alto=.81,semente=11),o))
TONS=dict(noah=dict(a=0x17697a,b=0xf5f2e8,c=0xff8a2b,d=0x0d2c3a),jeremy=dict(a=0x2f9e58,b=0xf6f5ee,c=0xffc62e,d=0x123c2c))
TONS['noah-casual']=dict(a=0x2b8fb0,b=0x3b4a63,c=0xff8a2b,d=0xf4f2ea);TONS['jeremy-casual']=dict(a=0xf2b62c,b=0x2f4f8a,c=0x2f9e58,d=0xf6f4ec)
GENTE={
  'noah':lambda:NOAH('noah',TONS['noah'],noah,extra=anel_de_capacete('b','c','b'),pescoco=1.512,cbota='c',csola='d',cpunho='b',ccinto='c'),
  'jeremy':lambda:JEREMY('jeremy',TONS['jeremy'],jeremy,extra=anel_de_capacete('c','b','c'),pescoco=1.512,cbota='b',csola='c',cpunho='c',ccinto='c'),
  'noah-casual':lambda:NOAH('noah-casual',TONS['noah-casual'],de_casa(planeta,.90),casual=dict(manga=.385,barra=.52,larga=.012,careca=(.074,.080)),cbota='d',csola='c',cinto=False),
  'jeremy-casual':lambda:JEREMY('jeremy-casual',TONS['jeremy-casual'],de_casa(foguete,.93),casual=dict(larga=.013,careca=(.074,.080)),cbota='c',csola='d',cpunho='a',cinto=False),
}
if __name__=='__main__':
    herois.oclusao=sem_perna_na_bota(herois.oclusao)
    for q in sys.argv[1:] or GENTE:GENTE[q]()
