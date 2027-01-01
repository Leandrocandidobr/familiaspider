# João Reis e Magna, os donos do Porto Estrela: ele de macacão de mecânico e óculos de grau, ela de blusa listrada e cachos ruivos. Não são de jogar.
#   python3 /tmp/corpo/py/reis.py [joao magna]
import sys,numpy as np
import herois,casa,comando,barbas,pinta
from herois import monta,meio,une,ROBUSTO,VALDEIR,MULHER
from porto import soma,corta,FORA
from pinta import faixa,linha,pol
from cabelo import tubo
from forma import ID
u=np.maximum;i_=np.minimum
# --- as roupas ------------------------------------------------------------------------------
def macacao(k):
    """camiseta verde-água com um risco escuro na manga; por cima, o macacão azul de jardineira, com bolso e fivelas"""
    x,y,ax,br,pe=(k[n] for n in('x','y','ax','braco','perna'));fr=k['frente'];tr=~br&~pe;ab=np.abs(x);costas=fr<0
    peito=i_(np.interp(y,[1.02,1.12,1.30,1.345],[.30,.172,.108,.104])-ab,1.342-y);atras=i_(np.interp(y,[1.02,1.16,1.34,1.40],[.30,.170,.090,.040])-ab,1.40-y)
    alca=i_(.0165-np.abs(ab-np.interp(y,[1.30,1.42,1.52],[.088,.098,.112])),y-1.30);alca2=i_(.0165-np.abs(ab-np.interp(y,[1.36,1.46,1.53],[.030,.075,.112])),y-1.36)
    B=np.where(tr,np.where(costas,u(atras,alca2),u(peito,alca)),FORA);B=np.where(pe,.06,B);B=np.where(tr&(y<1.03),.05,B)
    # fivelas, costuras e o bolso do peito, em laranja
    C=np.where(tr&~costas,i_(.0135-np.hypot(ab-.090,y-1.322),.05),FORA);bol=i_(i_(.052-ab,1.270-y),y-1.185);C=u(C,np.where(tr&~costas,faixa(bol,.0032),FORA));C=u(C,np.where(tr&~costas,i_(faixa(y-1.248,.0028),.050-ab),FORA))
    C=u(C,np.where(pe,i_(faixa((k['lado']-.90)*.06,.0035),.92-y),FORA));C=u(C,np.where(pe,faixa(y-.135,.010),FORA))
    # a linha que dobra na manga e no peito, escura; uma chave de boca nas costas
    D=np.where(br,faixa(ax-.335,.007),FORA);D=u(D,np.where(pe&~costas,pol(ax,y,[(.055,.575),(.175,.575),(.170,.455),(.062,.455)]),FORA))
    ch=u(u(linha(x,y,(-.030,1.205),(.030,1.285),.011),.026-np.hypot(x-.036,y-1.293)),.022-np.hypot(x+.036,y-1.197));ch=corta(ch,pol(x,y,[(.036,1.293),(.050,1.340),(.085,1.310)]));ch=corta(ch,.010-np.hypot(x+.036,y-1.197));C=u(C,np.where(tr&costas,ch,FORA))
    return corta(B,u(C,D)),C,D
def listras(k):
    """blusa preta e branca de listras deitadas; jeans de cintura alta; barra vermelha na manga"""
    x,y,ax,br,pe=(k[n] for n in('x','y','ax','braco','perna'));tr=~br&~pe;B=np.where(br,FORA,1.045-y)
    onda=y+.10*np.abs(x);lis=.0135-np.abs(((onda-1.06)%.054)-.027);C=np.where(tr,i_(lis,y-1.05),FORA);C=u(C,np.where(br,i_(.0135-np.abs(((ax-.17)%.054)-.027),.352-ax),FORA))
    D=np.where(br,faixa(ax-.362,.011),FORA);D=u(D,np.where(pe,i_(faixa((k['lado']-.90)*.06,.0035),1.0-y),FORA));return B,C,D
def cinto(cor,fivela,bolsas=None):
    def faz(V,J,op,t,sexo):
        # (sem a barra da camiseta: ela vai por dentro da calça)
        L=[m for m in casa.ajeita(V,J,op,t,sexo) if not(np.ptp(m['P'][:,0])>.25 and .84<m['P'][:,1].mean()<.96)];y={'m':1.030,'f':1.020}[sexo];L.append(dict(V.anel([0,y,-.03],[0,1,0],.32,[(-.019,.006),(-.019,.016),(-.008,.020),(.010,.020),(.019,.015),(.019,.006)],44,['pelvis','spine_01'],t[cor]),brilho=.35))
        # as bolsas de ferramenta, de um lado e do outro
        for s,z,a,l in(bolsas or ()):
            g=np.linspace(0,2*np.pi,4,endpoint=False)+np.pi/4;P=np.array([[s*(.168+.030*np.cos(w)*1.3),y-.012-h,z+l*np.sin(w)*1.3] for h in(0.,a) for w in g]);I=[[0,1,2],[0,2,3],[4,6,5],[4,7,6]]
            for i in range(4):j=(i+1)%4;I+=[[i,i+4,j+4],[i,j+4,j]]
            I=np.array(I);c=P.mean(0);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);v=np.einsum('ij,ij->i',f,P[I].mean(1)-c)<0;I[v]=I[v][:,::-1];P=P[I].reshape(-1,3);I=np.arange(len(P)).reshape(-1,3)
            W=np.zeros((len(P),len(J)));W[:,ID['pelvis']]=1;L.append(dict(P=P,I=I,W=W,C=np.tile(t[fivela],(len(P),1)),AO=np.ones(len(P)),brilho=.2))
        return L
    return faz
# --- o rosto dela: batom vermelho e bochecha corada --------------------------------------------
def batom(pm,X,pelo,pele):
    x,y,z=X[...,0]*100,X[...,1]*100,X[...,2]*100;ax=np.abs(x);fr=barbas.sm(1.,4.,z);cima=np.interp(ax,[0,.7,1.2,2.2,2.9],[159.05,159.35,159.25,158.75,158.35]);baixo=np.interp(ax,[0,.9,1.8,2.9],[157.05,157.15,157.55,158.30])
    b=(barbas.sm(-.06,.14,cima-y)*barbas.sm(-.06,.14,y-baixo)*barbas.sm(3.0,2.7,ax)*fr)[...,None];c=(np.exp(-((ax-4.1)/1.5)**2-((y-161.0)/1.3)**2)*.30*fr)[...,None]
    pm=np.clip(pm*(1-c)+pm*np.array([1.14,.82,.80])*c,0,1);return np.clip(pm*(1-b)+(pm*.40+.28)*np.array([1.12,.34,.38])*b,0,1)
# --- os cachos ---------------------------------------------------------------------------------
RAIZ=np.array([.130,.052,.030]);MEIO=np.array([.245,.085,.042]);PONTA=np.array([.540,.195,.078])
def cachos(cab,bv,cent,rng,cor):
    """muito cacho, miúdo e cheio, até o ombro; em cima, meio preso, com uma mecha que cai"""
    L=[];solto=[]
    def fio(d,comp,cheio,raio=.0115,larg=.0100,passo_=.040,sobe=0.,m=26,tom=1.):
        d=d/np.linalg.norm(d);p,n=cab.em(d);s=np.sign(d[0]) or 1;atras=np.clip(-d[2]+.2,0,1);q=p+n*.002;C=[p-n*.006,q];S=[np.array([0,0,1.])]*2;v=n*1.+np.array([0,sobe,0]);v/=np.linalg.norm(v);base=q.copy();f=rng.uniform(0,6.28);w0=2*np.pi/(passo_*rng.uniform(.85,1.2));U=0;passo=comp/(m-2)
        for i in range(m-2):
            t=(i+1)/(m-2);v=v*.72+.28*np.array([d[0]*.75*(1-t),-1.+sobe*(1-t)**2*2.2,d[2]*.55*(1-t)-.10*atras]);v/=np.linalg.norm(v);base=base+v*passo
            h,hn=cab.em(base-cent);dh=np.linalg.norm(h-cent)+.014+cheio*min(1,t*2.2)
            if np.linalg.norm(base-cent)<dh and base[1]>cent[1]-.095:base=cent+(base-cent)/np.linalg.norm(base-cent)*dh
            if base[1]<cent[1]-.085:
                # no ombro eles pousam e abrem
                r=np.hypot(base[0],base[2]-cent[2]+.01);alvo=.088+.030*np.clip((cent[1]-.085-base[1])/.08,0,1)
                if r<alvo:k=alvo/max(r,1e-4);base=np.array([base[0]*k,base[1],cent[2]-.01+(base[2]-cent[2]+.01)*k])
            if base[2]>cent[2]+.015 and base[1]<cent[1]+.050:base[0]=s*max(abs(base[0]),.080+.012*t)
            U+=passo;e1=np.cross(v,[0,0,1.]);e1/=np.linalg.norm(e1)+1e-9;e2=np.cross(v,e1);am=raio*rng.uniform(.95,1.05)*min(1,t*5);C.append(base+e1*np.cos(f+w0*U)*am+e2*np.sin(f+w0*U)*am);S.append(v)
        x=np.linspace(0,1,len(C));w=larg*np.interp(x,[0,.08,.5,.9,1],[.6,1,1.05,.8,.25])*rng.uniform(.9,1.15);k=rng.uniform(.80,1.22)*tom
        P,I,K=tubo(np.array(C),w,w*.72,np.array(S),5,RAIZ,PONTA);t5=np.r_[np.repeat(x,5),0,1][:,None];luz=rng.uniform(-.10,.28);tt=np.clip(t5*1.05+luz,0,1);K=np.clip(np.where(tt<.5,RAIZ+(MEIO-RAIZ)*tt*2,MEIO+(PONTA-MEIO)*(tt*2-1))*k,0,1);L.append((P,I,K,np.r_[np.repeat(.25+.75*x,5),.2,1]));solto.extend((np.repeat(np.clip((x-.35)/.65,0,1)**1.5*.55,5)).tolist()+[0,.5])
    D=lambda az,el:np.array([np.sin(np.radians(az))*np.cos(np.radians(el)),np.sin(np.radians(el)),np.cos(np.radians(az))*np.cos(np.radians(el))])
    # em camadas, da nuca pra cima: cada uma cobre a de baixo
    for el,n,c0,ch in((-8,15,.115,.012),(8,20,.150,.022),(24,22,.190,.032),(40,21,.215,.040),(55,18,.225,.044)):
        for k in range(n):
            az=-180+360*(k+.5*(el%16>7))/n+rng.uniform(-4,4);lim=np.interp(el,[-8,8,24,40,55],[104,92,74,60,48])
            if abs(az)<lim:continue
            fio(D(az,el+rng.uniform(-4,4)),c0*rng.uniform(.88,1.12),ch*rng.uniform(.8,1.2))
    # o alto, meio preso: um tufo de cachos curtos que sobe pra trás
    for k in range(34):
        az=rng.uniform(-150,150);el=rng.uniform(58,86);fio(D(az,el),rng.uniform(.080,.120),.030*rng.uniform(.8,1.3),raio=.0120,sobe=.9,m=20)
    for k in range(13):fio(D(-52+104*k/12,np.interp(abs(k-6),[0,6],[57,45])+rng.uniform(-2,2)),rng.uniform(.085,.115),.026,raio=.0105,sobe=1.0,m=19)
    # a mecha solta, do lado
    fio(D(30,58),.165,.014,raio=.0085,larg=.0085,m=24,tom=1.1);fio(D(-62,46),.150,.016,raio=.0085,larg=.0085,m=22,tom=1.05)
    return L,np.array(solto)
comando.cachos=cachos
# --- quem é quem ---------------------------------------------------------------------------------
PRETO=(.030,.026,.028)
# sorriso largo e bochecha cheia; o nariz dele mais largo
SORRI_M=[[2.65,162.35,7.7, .30,.30,.05],[4.7,163.5,6.0, .28,.22,.22],[5.6,166.5,5.4, .15,.10,.12],[1.75,165.2,9.0, .22,-.02,.06],[5.6,161.2,2.0, .22,0,.10],[0,176.9,8.2, 0,.25,.15],[1.4,171.3,9.3, 0,.52,-.08],[3.6,172.1,8.9, 0,.34,-.05],[6.1,171.2,6.6, 0,.16,0],[2.65,162.35,7.7, .12,.28,0]]
SORRI_F=[[2.8,158.35,7.4, .36,.40,.05],[4.4,160,6.0, .30,.24,.20],[1.7,161.3,8.9, .06,0,.02],[5.0,158,2.2, .14,.05,.08]]
CORPO_M=dict(ROBUSTO,Head=(1.09,1.07,1.09),spine_01=(1.13,1,1.24),spine_02=(1.11,1,1.20),pelvis=(1.07,1,1.12))
CORPO_F=dict(Head=(1.05,1.04,1.05),pelvis=(1.06,1,1.06),spine_01=(1.04,1,1.06),spine_02=(1.03,1,1.05),thigh=(1.05,.98,1.05))
GENTE={
  'joao':lambda:monta('joao','m',soma(VALDEIR,SORRI_M),CORPO_M,.35,1.0,(.730,.478,.340),PRETO,dict(a=0x4fd6ae,b=0x2b4a7c,c=0xffa23a,d=0x1b2434),macacao,
    dict(casual=dict(manga=.365,barra=.10,careca=(.082,.090),ajeita=cinto('d','c',((1,.020,.105,.052),(-1,-.010,.085,.044)))),cabelo='onda',linha=[62,58,44,26,8,-10,-20],sobr=1.,pinta_pele=barbas.rala,cbarba=PRETO,iris=.41,olho=(.15,.085,.05),cbota='d',csola='c',cano=.31,
      oculos=dict(l=.0285,a=.0180,m=.0096,cor=(.035,.035,.045),fio=.0025,q=4.,z=.0195,h=.0885),alto=1.0)),
  'magna':lambda:monta('magna','f',soma(MULHER,SORRI_F),CORPO_F,.62,.945,(.895,.650,.505),tuple(RAIZ),dict(a=0xf7f5f0,b=0x3a5c98,c=0x15151b,d=0xe0323c),listras,
    dict(casual=dict(manga=.372,barra=.10,ajeita=cinto('d','d')),cabelo='cachos',linha=[52,48,34,16,0,-16,-24],sobr=.80,csobr=(.15,.075,.05),olho=(.24,.13,.06),pinta_pele=batom,cbarba=(.3,.2,.2),cbota='d',csola='a',cano=.24,brincos=(82,-14,(.95,.76,.34)),alto=.95)),
}
if __name__=='__main__':
    for q in sys.argv[1:] or GENTE:GENTE[q]()
