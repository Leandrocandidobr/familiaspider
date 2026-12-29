# As armas de tinta de President Strike e as mãos que as seguram, desenhadas
# aqui: de lado, em centímetros (z para a frente, y para cima), com a mão
# direita na origem. Nenhuma é cópia de modelo de outro jogo.
#   python3 scripts/ps/armas.py [ver NOME... | icones]
# art/ps/armas.bin: int32 n; JSON; por peça: pontos (int16×4: x y z em 1/30000 m e a parte),
# normais (int8×4, com o brilho), cores (uint8×4; a=0: a tinta do time), faces (uint16)
import sys,os,json,struct,subprocess,numpy as np
sys.path.insert(0,os.path.dirname(__file__))
from barro import *
CM=.01
class Arma:
    def __init__(s,nome):s.nome=nome;s.T=[];s.parte=0;s.k={}
    def tri(s,P,N,cor,brilho=.3,tinta=False):s.T.append((np.asarray(P,np.float32),np.asarray(N,np.float32),np.append(hexa(cor),0. if tinta else 1.),brilho,s.parte));return s
    def malha(s,P,F,cor,brilho=.3,liso=None,tinta=False,quina=.62):
        """Faces soltas: normais lisas onde a dobra é pequena."""
        P=np.asarray(P,np.float32);T=[]
        for f in F:
            for k in range(1,len(f)-1):T.append((f[0],f[k],f[k+1]))
        T=np.array(T);a=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);l=np.linalg.norm(a,axis=1);b=l>1e-7;T,a,l=T[b],a[b],l[b];n=a/l[:,None]
        if liso is False:N=np.repeat(n[:,None],3,1)
        else:
            N=np.zeros((len(T),3,3));viz={}
            for i,t in enumerate(T):
                for v in t:viz.setdefault(tuple(np.round(P[v],4)),[]).append(i)
            for i,t in enumerate(T):
                for j,v in enumerate(t):q=viz[tuple(np.round(P[v],4))];m=[w for w in q if n[w]@n[i]>quina];z=(a[m]).sum(0);N[i,j]=z/max(1e-9,np.linalg.norm(z))
        return s.tri(P[T],N,cor,brilho,tinta)
    # de lado: contorno (z,y) no sentido anti-horário visto de -x… a ordem se acerta sozinha
    def chapa(s,C,x0,x1,cor,brilho=.3,ch=.18,tinta=False,quina=.62):
        C=np.array(C,float);A2=sum(C[i-1][0]*C[i][1]-C[i][0]*C[i-1][1] for i in range(len(C)))
        if A2<0:C=C[::-1]
        n=len(C);I=np.zeros_like(C)
        for i in range(n):
            a,b,c=C[i-1],C[i],C[(i+1)%n];u=b-a;v=c-b;u/=max(1e-9,np.hypot(*u));v/=max(1e-9,np.hypot(*v));p=np.array([-u[1],u[0]]);q=np.array([-v[1],v[0]]);m=p+q;l=m@m;I[i]=b+m*(2/max(.6,l))*ch/1. if l>1e-6 else b
        ch=min(ch,abs(x1-x0)*.49);P=[];
        for x,K in((x0,I),(x0+ch,C),(x1-ch,C),(x1,I)):P+=[(x,y,z) for z,y in K]
        P=np.array(P)*CM;F=[]
        for r in range(3):
            for i in range(n):j=(i+1)%n;F.append((r*n+i,r*n+j,(r+1)*n+j,(r+1)*n+i))
        t=orelhas(I);F+=[(a,c,b) for a,b,c in t]+[(3*n+a,3*n+b,3*n+c) for a,b,c in t]
        # as faces olham para fora
        F=vira(P,F);return s.malha(P,F,cor,brilho,tinta=tinta,quina=quina)
    def caixa(s,z0,z1,y0,y1,x,cor,brilho=.3,ch=.18,x0=None,tinta=False):return s.chapa([(z0,y0),(z1,y0),(z1,y1),(z0,y1)],-x if x0 is None else x0,x if x0 is None else x0+x,cor,brilho,ch,tinta)
    # de torno, ao longo de z (ou y): perfil [(posição, raio), ...]
    def torno(s,L,cor,brilho=.4,n=14,x=0.,y=0.,z=0.,eixo='z',tinta=False,quina=.55,esc=1.,a0=0.):
        P=[];F=[]
        for i,(d,r) in enumerate(L):
            for k in range(n):
                a=2*np.pi*k/n+a0;u,v=r*np.cos(a)*esc,r*np.sin(a);P.append((x+u,y+v,z+d) if eixo=='z' else (x+u,y+d,z+v) if eixo=='y' else (x+d,y+u,z+v))
        for i in range(len(L)-1):
            for k in range(n):j=(k+1)%n;F.append((i*n+k,i*n+j,(i+1)*n+j,(i+1)*n+k))
        if L[0][1]>1e-4:F.append(tuple(range(n)))
        if L[-1][1]>1e-4:F.append(tuple((len(L)-1)*n+k for k in range(n))[::-1])
        P=np.array(P)*CM;return s.malha(P,vira(P,F,'z' if eixo=='z' else eixo,(x*CM,y*CM,z*CM)),cor,brilho,tinta=tinta,quina=quina)
    def cano(s,z0,z1,r,cor='#2b2d31',brilho=.6,n=12,x=0.,y=0.,furo=None,boca='#0c0c0e'):
        f=furo or r*.62;s.torno([(z0,r*.92),(z0+.15,r),(z1-.2,r),(z1,r*.90),(z1,f),(z1-1.2,f*.98)],cor,brilho,n,x,y);s.torno([(z1-1.19,f*.98),(z1-1.2,.0)],boca,.05,n,x,y);return s
    def fio(s,Q,r,cor,brilho=.5,n=7):# um arame que passa pelos pontos (x,y,z)
        Q=np.array(Q,float);P=[];F=[];u=np.array([1.,0,0])
        for i,q in enumerate(Q):
            t=Q[min(i+1,len(Q)-1)]-Q[max(i-1,0)];t/=np.linalg.norm(t);u=u-t*(u@t)
            if np.linalg.norm(u)<.1:u=np.cross(t,[0,1,0]) if abs(t[1])<.9 else np.cross(t,[0,0,1])
            u/=np.linalg.norm(u);v=np.cross(t,u)
            for k in range(n):a=2*np.pi*k/n;P.append(q+r*(np.cos(a)*u+np.sin(a)*v))
        for i in range(len(Q)-1):
            for k in range(n):j=(k+1)%n;F.append((i*n+k,i*n+j,(i+1)*n+j,(i+1)*n+k))
        F+=[tuple(range(n))[::-1],tuple((len(Q)-1)*n+k for k in range(n))];return s.malha(np.array(P)*CM,F,cor,brilho)
    def bola(s,c,r,cor,brilho=.7,n=8,tinta=False,e=(1,1,1)):
        P=[];F=[];m=n//2
        for i in range(m+1):
            t=np.pi*i/m
            for k in range(n):a=2*np.pi*k/n;P.append((c[0]+r*e[0]*np.sin(t)*np.cos(a),c[1]+r*e[1]*np.cos(t),c[2]+r*e[2]*np.sin(t)*np.sin(a)))
        for i in range(m):
            for k in range(n):j=(k+1)%n;F.append((i*n+k,i*n+j,(i+1)*n+j,(i+1)*n+k))
        P=np.array(P)*CM;return s.malha(P,vira(P,F),cor,brilho,tinta=tinta,quina=.2)
    # o que quase toda arma tem
    def punho(s,cor='#1d1e22',x=1.45,brilho=.12,riscos=True,incl=1.):
        s.chapa([(-2.0,.3),(1.7,.3),(1.5,-1.2),(.9,-3.0),(.0,-6.2),(-.6,-9.2),(-1.1,-9.8),(-4.4,-9.3),(-4.7,-8.6),(-3.9,-5.6),(-3.2,-2.4),(-2.7,-.7)],-x,x,cor,brilho,.5)
        if riscos:
            for i in range(5):y=-3.0-1.05*i;z=-1.55-.27*i;s.caixa(z-1.25,z+1.15,y-.16,y+.16,x+.09,'#0e0f12',.05,.05)
        return s
    def guarda(s,cor='#1d1e22',z0=1.2,z1=6.6,y0=-3.2,r=.32):return s.fio([(0,.2,z1),(0,-1.3,z1+.1),(0,y0+.5,z1-.5),(0,y0,z1-1.6),(0,y0,z0+1.4),(0,y0+.5,z0+.2)],r,cor,.35)
    def gatilho(s,cor='#c9ccd0',z=3.6):p=s.parte;s.parte=3;s.chapa([(z-.4,.2),(z+.45,.2),(z+.35,-.8),(z+.55,-1.7),(z+.85,-2.3),(z+.35,-2.35),(z-.1,-1.5),(z-.35,-.6)],-.35,.35,cor,.6,.1);s.parte=p;return s
    def malhas(s):
        P=np.concatenate([t[0].reshape(-1,3) for t in s.T]);N=np.concatenate([t[1].reshape(-1,3) for t in s.T]);C=np.concatenate([np.tile(t[2],(t[0].shape[0]*3,1)) for t in s.T]);B=np.concatenate([np.full(t[0].shape[0]*3,t[3]) for t in s.T]);Q=np.concatenate([np.full(t[0].shape[0]*3,t[4]) for t in s.T]);return P,N,C,B,Q
def orelhas(C):# triângulos de um contorno anti-horário
    I=list(range(len(C)));T=[];cr=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);volta=0
    while len(I)>3 and volta<4000:
        volta+=1;ok=False
        for i in range(len(I)):
            a,b,c=I[i-1],I[i],I[(i+1)%len(I)]
            if cr(C[a],C[b],C[c])<=1e-9:continue
            if any(cr(C[a],C[b],C[p])>=-1e-9 and cr(C[b],C[c],C[p])>=-1e-9 and cr(C[c],C[a],C[p])>=-1e-9 for p in I if p not in(a,b,c)):continue
            T.append((a,b,c));I.pop(i);ok=True;break
        if not ok:break
    if len(I)==3:T.append(tuple(I))
    return T
def vira(P,F,eixo=None,c0=None):
    """Cada face olhando para fora do corpo (volume positivo)."""
    v=0
    for f in F:
        for k in range(1,len(f)-1):v+=np.dot(P[f[0]],np.cross(P[f[k]],P[f[k+1]]))
    return [tuple(f[::-1]) for f in F] if v<0 else F
# --- as armas -------------------------------------------------------------------------------------
PRETO='#1b1c20';ACO='#4b5057';ACO2='#8d949c';MADEIRA='#9a5a2a';MADEIRA2='#7a4320';LARANJA='#ff7a1a'
def bisnaga():
    a=Arma('bisnaga');a.punho('#f2b21c',1.35,.25,False)
    for i in range(4):a.caixa(-3.4-.27*i,-.9-.27*i,-3.5-1.3*i,-3.0-1.3*i,1.48,'#c98a0c',.2,.08)
    a.chapa([(-3.2,.1),(7.2,.1),(8.4,.9),(8.4,1.5),(-3.6,1.5),(-4.0,1.0)],-1.25,1.25,'#f2b21c',.3,.3);a.guarda('#f2b21c',r=.36);a.gatilho('#d83a2a')
    a.chapa([(6.6,1.2),(8.6,1.2),(9.0,2.4),(8.8,6.2),(7.4,6.2),(7.2,2.6)],-1.6,1.6,'#d83a2a',.35,.35);a.chapa([(-3.9,1.2),(-2.5,1.2),(-2.3,3.4),(-2.9,6.0),(-4.0,5.6)],-1.4,1.4,'#d83a2a',.35,.35)
    # a bisnaga de lanchonete deitada: é ela que se troca
    a.parte=1;a.torno([(-2.6,1.5),(-2.4,2.3),(-1.8,2.6),(5.6,2.6),(6.3,2.35),(6.8,1.7),(7.2,1.6)],'#ffffff',.75,18,0,4.1,tinta=True);a.torno([(6.9,1.9),(8.3,1.9),(8.5,1.7)],'#f7f3ea',.5,18,0,4.1);a.torno([(8.4,1.45),(9.4,1.0),(13.2,.42),(13.4,.36)],'#f7f3ea',.5,14,0,4.1);a.torno([(13.38,.30),(13.0,.0)],'#1a1210',.1,8,0,4.1);a.torno([(1.2,2.64),(4.4,2.64)],'#f7f3ea',.4,18,0,4.1)
    a.k=dict(boca=(0,4.1,14),esq=(-.2,-6.2,.6),mira=(0,7.3,-3),pente=(0,4.1,1),estilo='pistola');return a
def trovao():
    a=Arma('trovao');C='#b9bfc6';a.punho('#2a1d18',1.6,.25);a.guarda('#9aa0a8',z1=7.0,r=.42);a.gatilho('#e0b23c')
    a.chapa([(-3.4,.0),(8.2,.0),(9.2,.6),(9.2,1.6),(-3.6,1.6)],-1.35,1.35,'#9aa0a8',.75,.25)
    a.parte=2;a.chapa([(-4.4,1.7),(17.6,1.7),(18.0,2.2),(18.0,3.6),(17.0,4.9),(12.0,5.3),(-3.8,5.3),(-4.6,4.4)],-1.75,1.75,C,.85,.45)
    for i in range(6):a.chapa([(-3.9+.55*i,2.0),(-3.65+.55*i,2.0),(-3.25+.55*i,4.9),(-3.5+.55*i,4.9)],-1.84,1.84,'#6d737b',.5,.05)
    a.caixa(2.0,7.2,3.9,5.36,1.1,'#2a2c30',.4,.1,x0=-1.8);a.chapa([(-3.6,5.2),(-2.6,5.2),(-2.6,6.3),(-3.4,6.3)],-.9,.9,PRETO,.3,.1);a.chapa([(15.4,4.9),(16.6,4.9),(16.4,6.2),(15.8,6.2)],-.25,.25,LARANJA,.3,.06)
    a.parte=0;a.cano(9.0,20.2,1.25,'#d3d7dc',.95,14,0,3.4,.82);a.torno([(18.6,1.55),(20.0,1.55),(20.2,1.4)],'#e0b23c',.9,14,0,3.4)
    a.parte=1;a.chapa([(-4.6,-9.4),(-1.0,-10.0),(-.7,-11.2),(-4.9,-10.6)],-1.7,1.7,'#e0b23c',.8,.25);a.chapa([(-4.0,-8.8),(-1.4,-9.2),(1.0,-1.0),(-2.4,-.6)],-1.0,1.0,'#ffffff',.6,.2,tinta=True)
    a.k=dict(boca=(0,3.4,20.6),esq=(-.2,-6.4,.6),mira=(0,6.3,-3),pente=(0,-10,-3),estilo='pistola');return a
def doze():
    a=Arma('doze');M='#8a4a22'
    a.chapa([(-4.2,.4),(-1.6,.6),(1.6,.3),(1.2,-1.2),(-1.2,-2.0),(-4.0,-3.6),(-10,-5.4),(-24.0,-9.2),(-25.0,-9.0),(-25.4,-1.0),(-24.6,.2),(-14,-.6),(-7,.6)],-1.55,1.55,M,.35,.55);a.chapa([(-25.2,-9.4),(-26.4,-9.2),(-26.8,-.6),(-25.4,-.4)],-1.65,1.65,'#231a16',.1,.3)
    a.chapa([(-4.6,.2),(9.4,.2),(10.4,1.0),(10.4,5.0),(8.8,5.8),(-2.8,5.8),(-4.8,4.2)],-1.75,1.75,'#3a3d43',.6,.4);a.guarda('#2a2c30',r=.38);a.gatilho('#c9a64a')
    a.cano(10,56,1.15,'#33363b',.7,14,0,4.3);a.cano(10,46,1.05,'#4b5057',.7,12,0,1.9,.3);a.torno([(46,1.3),(47.6,1.3),(48,1.0)],LARANJA,.4,12,0,1.9);a.caixa(44.6,45.8,1.4,5.0,1.45,'#2a2c30',.4,.2);a.bola((0,5.8,55),.42,'#f2efe6',.8,8);a.caixa(9.0,54,5.35,5.62,.42,'#2a2c30',.3,.06)
    a.caixa(1.2,7.4,2.6,4.6,.2,'#17181b',.4,.05,x0=-1.86)
    # cartuchos de tinta na lateral
    for i in range(4):z=-2.6+2.5*i;a.torno([(0,.92),(3.6,.92),(3.8,.7)],'#ffffff',.55,10,2.45,1.2,z,'y',tinta=True);a.torno([(-.9,1.0),(.1,1.0)],'#e0b23c',.85,10,2.45,1.2,z,'y')
    a.caixa(-3.8,6.2,1.6,3.4,.75,'#1b1c20',.1,.15,x0=1.7)
    a.parte=2;a.chapa([(20,.2),(36.5,.2),(37.4,1.0),(37.4,3.0),(36.4,3.6),(20.4,3.6),(19.2,2.8),(19.2,1.0)],-1.95,1.95,M,.35,.6)
    for i in range(7):a.caixa(21.4+2.1*i,22.1+2.1*i,.0,3.1,2.05,MADEIRA2,.2,.1)
    a.parte=1;a.torno([(0,.92),(4.6,.92),(4.9,.7)],'#ffffff',.55,10,0,-1.4,3.0,tinta=True);a.torno([(-1.2,1.0),(.1,1.0)],'#e0b23c',.85,10,0,-1.4,3.0)
    a.k=dict(boca=(0,4.3,56.5),esq=(0,.6,28),mira=(0,6.4,-4),pente=(0,-1.4,5),estilo='longa');return a
def metralhinha():
    a=Arma('metralhinha');Y='#f4c51f';a.punho(PRETO,1.4);a.guarda(PRETO,r=.36);a.gatilho('#e24b2d')
    a.chapa([(-7.4,.6),(-6.4,-.1),(13.6,-.1),(14.4,.6),(14.4,4.0),(13.2,5.2),(-6.2,5.2),(-7.6,4.2)],-1.8,1.8,Y,.35,.5)
    for i in range(4):a.chapa([(-5.6+4.6*i,.0),(-3.9+4.6*i,.0),(-1.7+4.6*i,2.3),(-3.4+4.6*i,2.3)],-1.86,1.86,PRETO,.2,.05)
    a.chapa([(-5.6,5.0),(12.6,5.0),(12.2,6.0),(-5.2,6.0)],-.9,.9,PRETO,.25,.2)
    for i in range(8):a.caixa(-4.6+2.1*i,-3.5+2.1*i,5.9,6.35,.95,PRETO,.25,.08)
    a.chapa([(10.6,6.2),(12.0,6.2),(11.6,8.0),(11.0,8.0)],-.22,.22,LARANJA,.3,.05);a.chapa([(-4.8,6.2),(-3.2,6.2),(-3.4,7.8),(-4.6,7.8)],-1.0,1.0,PRETO,.25,.1)
    a.cano(14.2,20,1.0,'#33363b',.6,12,0,2.5);a.torno([(18,1.5),(22.4,1.5),(22.8,1.3)],LARANJA,.45,12,0,2.5);a.torno([(22.81,.8),(22.4,.0)],'#0c0c0e',.05,10,0,2.5)
    a.fio([(0,3.6,-7.2),(0,3.6,-19.5),(0,3.0,-20.4),(0,-3.6,-20.8),(0,-4.4,-20.2)],.5,'#33363b',.6);a.chapa([(-19.8,-5.0),(-21.4,-5.0),(-21.6,4.4),(-20.2,4.4)],-1.1,1.1,PRETO,.1,.3);a.chapa([(8.8,-.2),(12.8,-.2),(12.8,-1.6),(8.6,-1.6)],-1.5,1.5,PRETO,.25,.2)
    a.parte=1;a.chapa([(9.1,-.6),(12.4,-.6),(12.9,-6.0),(14.6,-12.4),(11.6,-13.4),(9.7,-7.0)],-1.15,1.15,'#2a2c30',.4,.25);a.chapa([(9.9,-2.2),(11.6,-2.2),(12.0,-6.2),(13.4,-11.4),(12.1,-11.8),(10.6,-6.8)],-1.26,1.26,'#ffffff',.6,.05,tinta=True)
    a.parte=2;a.caixa(1.0,3.0,3.6,4.4,1.0,'#8d949c',.8,.15,x0=-2.7)
    a.k=dict(boca=(0,2.5,23),esq=(0,-3.6,11),mira=(0,7.7,-4),pente=(0,-7,11),estilo='curta');return a
def aca():
    a=Arma('aca');a.punho(MADEIRA2,1.35,.3,False);a.guarda('#2a2c30',r=.36);a.gatilho('#8d949c')
    a.chapa([(-6.6,.2),(17.4,.2),(18.0,.8),(18.0,3.4),(16.4,4.4),(-5.4,4.4),(-6.8,3.4)],-1.65,1.65,'#33363b',.55,.35);a.chapa([(-5.2,4.2),(13.8,4.2),(13.2,5.4),(12,6.0),(-3.4,6.0),(-4.8,5.2)],-1.45,1.45,'#4b5057',.6,.4)
    for i in range(3):a.caixa(-1.4+4.2*i,-.8+4.2*i,4.6,6.12,1.52,'#33363b',.5,.1)
    a.chapa([(-6.4,3.4),(-6.4,-.2),(-10,-1.4),(-26.4,-7.6),(-27.6,-7.4),(-28.0,.6),(-27.0,1.6),(-12,2.8)],-1.45,1.45,MADEIRA,.4,.6);a.chapa([(-27.4,-7.8),(-28.4,-7.6),(-28.8,.8),(-27.7,1.0)],-1.55,1.55,'#33363b',.5,.2)
    a.chapa([(17.8,.4),(33.0,.8),(33.8,1.6),(33.8,3.0),(18.0,3.4)],-1.9,1.9,MADEIRA,.4,.6);a.chapa([(18.4,3.6),(31.6,3.6),(31.6,5.4),(30.6,5.9),(18.4,5.9)],-1.35,1.35,MADEIRA,.4,.45)
    for i in range(3):a.caixa(21+3.6*i,22.6+3.6*i,1.5,2.4,1.98,MADEIRA2,.2,.1)
    a.cano(31,49,.85,'#33363b',.7,12,0,2.3);a.cano(31.4,41.5,.72,'#4b5057',.7,10,0,4.7,.2);a.chapa([(40.4,1.4),(43.0,1.4),(42.6,4.4),(42.0,8.0),(41.2,8.0),(40.8,4.6)],-.5,.5,'#2a2c30',.5,.12);a.torno([(47.2,1.25),(51.0,1.25),(51.4,1.05)],LARANJA,.45,12,0,2.3);a.torno([(51.41,.72),(51,.0)],'#0c0c0e',.05,10,0,2.3);a.chapa([(12.6,5.4),(15.6,5.4),(15.2,7.2),(13.0,7.0)],-.8,.8,'#2a2c30',.5,.12)
    a.parte=1;a.chapa([(8.8,.6),(13.4,.6),(14.2,-4.0),(17.0,-9.4),(20.6,-14.0),(17.2,-16.4),(12.8,-11.2),(9.8,-5.0)],-1.2,1.2,LARANJA,.45,.35);a.chapa([(10.6,-1.0),(12.2,-1.0),(12.9,-4.6),(15.4,-9.8),(18.3,-13.6),(17.4,-14.4),(14.0,-10.4),(11.5,-4.9)],-1.32,1.32,'#ffffff',.65,.05,tinta=True)
    a.parte=2;a.caixa(5.6,7.0,3.0,3.8,1.5,'#8d949c',.85,.2,x0=-3.1);a.caixa(2.0,9.4,2.7,4.0,.2,'#1b1c20',.4,.05,x0=-1.78)
    a.k=dict(boca=(0,2.3,51.6),esq=(0,-.2,26),mira=(0,7.6,-3),pente=(0,-7,13),estilo='longa');return a
def emequatro():
    a=Arma('emequatro');C='#3c4149';D='#2b2f36';a.punho(D,1.3);a.guarda(D,r=.36);a.gatilho('#8d949c')
    a.chapa([(-7.0,.3),(7.0,.3),(7.4,-1.0),(13.0,-1.4),(13.4,.4),(15.2,.8),(15.2,4.2),(14.4,5.0),(-6.4,5.0),(-7.6,4.2)],-1.55,1.55,C,.45,.35);a.chapa([(-6.2,4.8),(31.6,4.8),(31.2,5.9),(-5.8,5.9)],-1.05,1.05,D,.4,.2)
    for i in range(17):a.caixa(-5.0+2.1*i,-4.0+2.1*i,5.8,6.25,1.1,D,.35,.08)
    a.torno([(-19.5,1.15),(-7.2,1.15)],D,.5,12,0,3.0);a.chapa([(-12.6,4.6),(-24.6,4.6),(-26.0,3.8),(-26.4,-5.4),(-25.2,-6.4),(-23.4,-6.0),(-21.6,.2),(-13.4,1.2)],-1.5,1.5,C,.35,.5);a.chapa([(-26.0,-6.0),(-27.2,-5.6),(-26.9,4.0),(-25.8,4.2)],-1.6,1.6,PRETO,.1,.25)
    a.torno([(15.0,2.3),(15.6,2.5),(31,2.35),(31.6,1.9)],C,.4,10,0,2.6,a0=.314)
    for i in range(5):a.torno([(17+2.8*i,2.62),(18.2+2.8*i,2.62)],D,.3,10,0,2.6,a0=.314)
    a.cano(31,43,.8,D,.65,12,0,2.6);a.torno([(41,1.2),(45.6,1.2),(46,1.0)],LARANJA,.45,12,0,2.6);a.torno([(46.01,.68),(45.6,.0)],'#0c0c0e',.05,10,0,2.6);a.chapa([(33.4,2.6),(36.0,2.6),(35.4,5.2),(35.0,8.4),(34.4,8.4),(34.0,5.2)],-.5,.5,D,.4,.12)
    # mira de ponto
    a.chapa([(1.0,6.1),(6.2,6.1),(6.2,7.0),(1.0,7.0)],-1.1,1.1,PRETO,.3,.15);a.torno([(.6,1.75),(1.0,1.95),(6.2,1.95),(6.6,1.75),(6.6,1.45),(.6,1.45),(.6,1.75)],PRETO,.45,14,0,8.6)
    a.parte=1;a.chapa([(8.0,-.6),(12.6,-.8),(13.2,-6.4),(14.4,-12.2),(10.2,-13.2),(8.6,-7.0)],-1.05,1.05,'#5a616b',.45,.25);a.chapa([(9.3,-2.8),(11.5,-2.9),(12.0,-6.8),(12.9,-11.2),(11.0,-11.7),(9.9,-7.0)],-1.16,1.16,'#ffffff',.65,.05,tinta=True)
    a.parte=2;a.caixa(-8.6,-5.2,4.0,4.7,1.3,'#8d949c',.7,.15)
    a.k=dict(boca=(0,2.6,46.4),esq=(0,-.4,23),mira=(0,8.6,-3),pente=(0,-7,11),estilo='longa');return a
def awpincel():
    a=Arma('awpincel');G='#4f7a3a';G2='#3d6130'
    a.chapa([(-5.4,3.6),(-3.2,.9),(-1.4,.6),(1.8,.4),(1.4,-1.4),(.4,-4.2),(-.6,-8.6),(-3.6,-8.2),(-4.0,-5.0),(-6.4,-3.4),(-10.6,-3.8),(-16,-6.4),(-30.4,-9.6),(-31.8,-9.2),(-32.2,3.0),(-31.0,4.4),(-12,4.6)],-1.75,1.75,G,.3,.6);a.chapa([(-31.6,-9.8),(-33.0,-9.4),(-33.4,3.6),(-31.8,3.8)],-1.85,1.85,PRETO,.1,.35);a.chapa([(-28,4.2),(-14.6,4.4),(-14.2,5.6),(-15,6.2),(-27.4,6.0),(-28.4,5.2)],-1.4,1.4,G2,.3,.4)
    a.chapa([(-6,.4),(27.6,.4),(28.8,1.2),(28.8,3.6),(27.4,4.4),(-6,4.4)],-2.0,2.0,G,.3,.6);a.guarda(PRETO,r=.38);a.gatilho('#c9a64a')
    for i in range(5):a.caixa(15.4+2.4*i,16.6+2.4*i,1.6,2.8,2.08,G2,.2,.1)
    a.chapa([(-5.6,4.2),(13.8,4.2),(13.8,5.8),(12.6,6.5),(-5.0,6.5),(-5.8,5.6)],-1.35,1.35,'#33363b',.6,.4);a.cano(13,62,1.15,'#3a3d43',.65,14,0,5.2)
    # na ponta, um pincel de verdade
    a.torno([(60,1.5),(61,1.9),(66.6,2.3),(67.4,2.3)],'#c9ccd0',.9,16,0,5.2,esc=1.25)
    for z in(62.4,65.4):a.torno([(z,2.42),(z+.5,2.46)],'#8d949c',.8,16,0,5.2,esc=1.25)
    a.torno([(67.2,2.15),(70,2.5),(72.4,2.35)],'#d9b27a',.1,16,0,5.2,esc=1.25);a.torno([(72.2,2.42),(74.6,1.9),(77.4,.7),(78.2,.0)],'#ffffff',.7,16,0,5.2,tinta=True,esc=1.25)
    # luneta
    a.torno([(-5.8,1.6),(-5.4,2.1),(-1.6,2.1),(-.4,1.35),(9.6,1.35),(11.4,2.5),(17.4,2.5),(17.8,2.3)],PRETO,.55,18,0,9.6);a.torno([(17.81,2.2),(17.2,1.6),(17.0,.0)],'#5fb4e8',1.,16,0,9.6);a.torno([(-5.81,1.5),(-5.4,.0)],'#17222b',1.,14,0,9.6)
    for z in(1.0,7.6):a.chapa([(z,6.3),(z+1.8,6.3),(z+1.8,9.0),(z,9.0)],-1.0,1.0,'#33363b',.5,.15);a.torno([(z,1.62),(z+1.8,1.62)],'#33363b',.5,14,0,9.6)
    a.torno([(1.2,.95),(2.6,.95),(2.8,.8)],PRETO,.5,12,0,9.6,4.6,'y');a.caixa(-3.6,1.0,.0,.0,.1,PRETO) if False else None
    a.chapa([(24.2,.4),(26.4,.4),(26.0,-.8),(24.6,-.8)],-1.0,1.0,PRETO,.3,.15)
    a.parte=1;a.chapa([(6.6,.6),(13.6,.6),(13.4,-4.4),(6.9,-3.9)],-1.35,1.35,'#2a2c30',.4,.3);a.chapa([(7.6,-.8),(12.6,-.8),(12.5,-3.4),(7.8,-3.0)],-1.46,1.46,'#ffffff',.65,.05,tinta=True)
    a.parte=2;a.torno([(-1.0,.72),(4.4,.72)],'#c9ccd0',.9,10,0,5.5);a.fio([(-1.0,5.4,.2),(-2.6,4.6,-.2),(-4.0,3.2,-.8)],.42,'#c9ccd0',.9);a.bola((-4.3,2.9,-.9),.95,PRETO,.5,10)
    a.k=dict(boca=(0,5.2,78.5),esq=(0,-.4,22),mira=(0,9.6,-8),pente=(0,-3,10),estilo='longa');return a
def rolo():
    a=Arma('rolo');a.torno([(-9.6,1.0),(-9.2,1.45),(-6,1.65),(0,1.3),(5.4,1.55),(6.6,1.2),(7.0,.9)],'#d83a2a',.45,14);a.torno([(-10.4,.9),(-9.4,.9)],'#7a1c14',.3,12)
    for z in(-5.4,-2.6,.2,3.0):a.torno([(z,1.72),(z+.7,1.74)],'#a8261a',.2,14)
    a.fio([(0,0,6.6),(0,0,15),(0,.6,17.4),(0,2.4,19.4),(6.6,2.6,20.2),(12.4,2.6,20.6),(13.2,2.6,21.6),(13.2,2.6,26),(12.4,2.6,26.8),(8,2.6,26.8)],.42,'#c9ccd0',.9,8)
    a.torno([(-12.0,2.6),(-11.6,3.3),(-11,3.5),(11,3.5),(11.6,3.3),(12.0,2.6)],'#f0ece2',.05,20,0,2.6,26.8,'x');a.torno([(-11.2,3.62),(4.6,3.62),(5.2,3.5)],'#ffffff',.6,20,0,2.6,26.8,'x',tinta=True)
    a.k=dict(boca=(0,2.6,30),esq=(0,0,-4),mira=(0,6,0),pente=(0,0,0),estilo='faca');return a
def faquinha():
    """A de serra, da gaveta: cabo de madeira com três pinos, a ponta mergulhada na tinta."""
    a=Arma('faquinha');cabo=[(5.9,.95),(5.9,-1.0),(3.4,-1.28),(.4,-1.02),(-2.6,-1.18),(-5.2,-1.62),(-6.5,-1.55),(-7.0,-.8),(-6.9,.35),(-6.2,1.02),(-3.6,1.12),(1.2,1.22),(4.2,1.18)]
    a.chapa(cabo,-.17,.17,'#b9bcc2',.7,.04);menor=[(z*.985-.03,y*.93-.0) for z,y in cabo]
    for q in(-1,1):a.chapa(menor,*sorted((.16*q,.98*q)),'#8a5230',.34,.34)
    for z in(3.9,-.6,-4.9):
        for q in(-1,1):a.torno([(.90*q,.46),(1.02*q,.42),(1.07*q,.0)],'#e2c26a',.85,10,0,-.06 if z>-4 else -.24,z,'x')
    # a serra, embaixo
    d=[];z=18.2
    while z>7.4:d+=[(z,-1.16),(z-.36,-1.36)];z-=.72
    lam=[(5.6,.90),(5.6,-.92),(7.0,-1.08)]+d[::-1]+[(19.4,-.92),(20.1,-.36),(20.2,.18),(19.6,.72),(18.6,1.0),(12,1.02)];a.chapa(lam,-.105,.105,'#b4bac3',.97,.035)
    # a tinta: até onde entrou no balde, e o que ainda pinga
    k=[(11.3,1.12),(12.0,.55),(11.2,.05),(12.1,-.45),(11.5,-.95),(12.0,-1.44),(15,-1.46),(18.4,-1.34),(19.7,-1.02),(20.42,-.40),(20.5,.24),(19.8,.86),(18.7,1.14),(15,1.17)];a.chapa(k,-.19,.19,'#ffffff',.8,.09,tinta=True)
    for z,l,r in((13.0,1.5,.27),(15.6,2.6,.33),(18.0,1.1,.24)):a.torno([(-1.3,.14),(-1.3-l*.5,.13),(-1.3-l*.78,r*.8),(-1.3-l,r),(-1.3-l-r*.7,r*.7),(-1.3-l-r,.0)],'#ffffff',.85,8,0,0,z,'y',tinta=True)
    a.k=dict(boca=(0,0,20),esq=(0,0,-4),mira=(0,6,0),pente=(0,0,0),estilo='faca');return a
def bexiga():
    a=Arma('bexiga');a.torno([(-5.9,.4),(-5.2,.75),(-4.6,1.5),(-3.4,3.0),(-1.4,4.4),(1.0,5.0),(3.0,4.7),(4.6,3.5),(5.4,1.8),(5.7,.0)],'#ffffff',.95,20,0,0,0,'y',tinta=True);a.torno([(-7.0,1.15),(-6.6,1.2),(-5.9,.42)],'#ffffff',.6,12,0,0,0,'y',tinta=True);a.k=dict(boca=(0,0,0),esq=(0,-3,0),mira=(0,6,0),pente=(0,0,0),estilo='joga');return a
def fumace():
    a=Arma('fumace');a.torno([(-7.0,2.6),(-6.6,2.9),(5.2,2.9),(6.2,2.4),(6.8,1.5)],'#e9e6de',.75,18,0,0,0,'y');a.torno([(-3.6,2.96),(2.6,2.96)],'#5a7d8c',.5,18,0,0,0,'y');a.torno([(-1.4,3.0),(.6,3.0)],'#f4c51f',.5,18,0,0,0,'y');a.torno([(6.7,1.3),(9.0,1.25),(9.4,1.0)],'#d83a2a',.5,12,0,0,0,'y');a.torno([(-7.2,2.7),(-6.9,2.95)],'#9aa0a8',.85,18,0,0,0,'y');a.k=dict(boca=(0,0,0),esq=(0,-3,0),mira=(0,6,0),pente=(0,0,0),estilo='joga');return a
def bomba():
    a=Arma('bomba');a.torno([(-11,9.0),(-10.6,9.5),(-10,9.2),(9.0,9.8),(9.4,10.3),(10.2,10.3)],'#c4c9cf',.75,26,0,0,0,'y');a.torno([(10.21,9.6),(9.6,8.6),(9.4,.0)],'#ffffff',.9,26,0,0,0,'y',tinta=True);a.torno([(-6.6,9.42),(5.4,9.72)],'#f4f1ea',.35,26,0,0,0,'y')
    for i in range(7):t=-1.1+.31*i;w=.10+.05*(i*7%4);a.chapa([(9.9*np.cos(t),6.2),(9.9*np.cos(t+w),6.2),(9.9*np.cos(t+w),6.2-2-2.2*(i*5%3)),(9.9*np.cos(t),6.2-2-2.2*(i*5%3))],0,.01,'#ffffff',.9,.001,tinta=True) if False else None
    # o relógio, os botões e os fios
    a.chapa([(8.6,-4.6),(11.4,-4.6),(11.6,-4.2),(11.6,3.0),(11.4,3.4),(8.6,3.4)],-5.4,5.4,PRETO,.35,.35);a.caixa(11.3,11.75,.2,2.8,4.6,'#14301a',.9,.08)
    for i in range(4):
        x=-3.6+2.3*i+(.35 if i>1 else -.35)
        for (u,v,w,h) in((-.55,.7,.16,1.6),(.55,.7,.16,1.6),(0,1.3+.98,.9,.16),(0,.62+.86,.9,.16),(0,.62,.9,.16)):a.caixa(11.7,11.85,v-.0,v+h if h>.5 else v+h,w/2,'#6dff5a',.2,.02,x0=None) if False else a.chapa([(11.7,v),(11.86,v),(11.86,v+h),(11.7,v+h)],x+u-w/2,x+u+w/2,'#7dff5a',.1,.01)
    for i in range(3):
        for j in range(4):a.chapa([(11.4,-1.3-1.05*i),(12.0,-1.3-1.05*i),(12.0,-.6-1.05*i),(11.4,-.6-1.05*i)],-3.9+2.05*j,-2.4+2.05*j,['#e9e6de','#e9e6de','#e9e6de','#d83a2a'][j],.3,.1)
    a.fio([(-5.2,2,10),(-7.4,5,8.6),(-7.8,8.6,6),(-6.4,11.6,3.4),(-3,11.2,1)],.38,'#d83a2a',.5);a.fio([(5.2,1,10),(7.8,3.6,8.2),(8.6,8,5.4),(6.6,12,2),(2,11,0)],.38,'#2f6fd0',.5);a.fio([(4.6,3,10.4),(5.4,7,9.6),(4.4,11.8,6.4),(1.6,11.4,2)],.38,'#f4c51f',.5)
    a.fio([(-10.2,7,0),(-10.6,13,0),(-7.6,18.6,0),(0,21,0),(7.6,18.6,0),(10.6,13,0),(10.2,7,0)],.32,'#9aa0a8',.8);a.torno([(-2.2,.7),(2.2,.7)],MADEIRA,.3,10,0,21,0,'x')
    a.k=dict(boca=(0,0,0),esq=(0,-3,0),mira=(0,6,0),pente=(0,0,0),estilo='bomba');return a
# --- mãos --------------------------------------------------------------------------------------------
def mao(q):
    """q=-1: a direita, fechada no punho e com o dedo no gatilho. q=1: a esquerda, de palma para cima, segurando por baixo."""
    P=[]
    cc=lambda *v:tuple(x*CM for x in v)
    if q<0:
        d=lambda p:somas(.012,elip(p,cc(-1.3,-2.6,-2.9),(.026,.040,.026)),cap(p,cc(-1.6,.2,-2.6),cc(-1.2,-5.4,-3.6),.0185,.0165),cap(p,cc(-2.2,-2.2,-4.0),cc(-3.0,-4.2,-7.6),.028,.0265))
        ded=[]
        for i in range(3):y=-2.7-2.05*i;z=-.5-.62*i;ded.append([(-2.5,y+.3,z-.9),(-2.35,y,z+2.4),(-.2,y-.2,z+3.0),(1.5,y-.3,z+1.4)])
        ded.append([(-2.3,-.7,-.6),(-2.35,-.55,2.2),(-1.7,-.85,4.0),(-.35,-1.15,4.35)])# no gatilho
        pol=[(-1.9,-.6,-3.2),(-.2,.55,-2.7),(1.5,.35,-.9),(1.95,-.2,1.3)]
    else:
        # palma aberta para cima em volta do que está em (0,0): fica logo abaixo
        d=lambda p:somas(.012,elip(p,cc(.4,-2.9,-.6),(.036,.0165,.043)),cap(p,cc(1.0,-3.2,-3.2),cc(2.4,-5.0,-7.2),.028,.0265))
        ded=[]
        for i in range(4):z=2.6-1.95*i;ded.append([(-1.2,-3.0,z),(-3.1,-2.3,z+.25),(-3.45,-.2,z+.35),(-2.5,1.3+(.2 if i in(1,2) else -.1),z+.3)])
        pol=[(2.2,-3.0,-1.8),(3.5,-1.5,-.3),(3.3,.4,1.1),(2.7,1.5,1.9)]
    def f(p):
        r=d(p)
        for D in ded:
            e=somas(.004,cap(p,cc(*D[0]),cc(*D[1]),.0108,.0104),cap(p,cc(*D[1]),cc(*D[2]),.0104,.0098),cap(p,cc(*D[2]),cc(*D[3]),.0098,.0088));r=sm(r,e,.0065)
        e=somas(.005,cap(p,cc(*pol[0]),cc(*pol[1]),.0150,.0130),cap(p,cc(*pol[1]),cc(*pol[2]),.0130,.0112),cap(p,cc(*pol[2]),cc(*pol[3]),.0112,.0094));return sm(r,e,.009)
    lo,hi=((-.055,-.085,-.115),(.045,.03,.075)) if q<0 else ((-.065,-.085,-.12),(.065,.035,.055))
    M,F=pele(f,lo,hi,.0028,1500);N=normal(f,M);cor=np.tile(np.array([1.,1,1,1.]),(len(M),1))
    # unhas um pouco mais claras, juntas mais coradas
    for D in ded+[pol]:t=np.array(cc(*D[3]));e=np.linalg.norm(M-t,axis=1);cor[:,:3]*=1+.10*np.exp(-(e/.008)**2)[:,None];j=np.array(cc(*D[1]));e=np.linalg.norm(M-j,axis=1);cor[:,:3]*=1-(np.array([.02,.16,.16])*np.exp(-(e/.010)**2)[:,None])
    # antebraço: punho (parte 2) e manga (parte 1), que tomam a cor de quem segura
    a,b=(np.array(cc(-2.9,-4.0,-7.0)),np.array(cc(-8.6,-15.5,-31))) if q<0 else (np.array(cc(2.2,-4.8,-6.6)),np.array(cc(12.5,-17.5,-26)))
    u=(b-a)/np.linalg.norm(b-a);L=np.linalg.norm(b-a)
    def manga(p):t=((p-a)@u)/L;r=cap(p,tuple(a+u*.028),tuple(b),.0385,.056)+.0022*np.sin(t*46+3*ruido(p,50.))*ss(.1,.3,t);r=np.maximum(r,-((p-a)@u)+.028);return np.maximum(r,((p-a)@u)-L)
    def punho(p):t=(p-a)@u;return np.maximum(np.abs(cap(p,tuple(a),tuple(b),.0345,.047))-.0030,np.abs(t-.022)-.012)
    def pulso(p):t=(p-a)@u;return np.maximum(cap(p,tuple(a-u*.012),tuple(b),.0265,.036),t-.06)
    r=[(M,N,cor,F,0,.12)]
    for g,parte,alvo,br in((pulso,0,130,.12),(punho,2,190,.1),(manga,1,620,.05)):
        lo_=np.minimum(a,b)-.075;hi_=np.maximum(a,b)+.075;m,ff=pele(g,lo_,hi_,.0052 if parte!=2 else .0040,alvo);r.append((m,normal(g,m),np.tile(np.array([1.,1,1,1.]),(len(m),1)),ff,parte,br))
    return r
ARMAS=dict(bisnaga=bisnaga,trovao=trovao,doze=doze,metralhinha=metralhinha,aca=aca,emequatro=emequatro,awpincel=awpincel,rolo=rolo,bexiga=bexiga,fumace=fumace,bomba=bomba,faquinha=faquinha)
def cena(T,sol=(.5,.75,.6),solCor=(0,0,0),raio=.05,ceu=(1,1,1),hor=(1,1,1),chao=(.55,.55,.55),luz=None,arq='/tmp/ps/g.bin'):
    """T: [(tri n×3×3, cor n×3×3)] em linear."""
    os.makedirs('/tmp/ps',exist_ok=True);p=np.concatenate([t[0] for t in T]).astype(np.float32);c=np.concatenate([t[1] for t in T]).astype(np.float32);e=np.concatenate([t[2] if len(t)>2 else np.zeros((len(t[0]),3),np.float32) for t in T]).astype(np.float32);q=np.concatenate([p.reshape(len(p),9),c.reshape(len(p),9),e],1).astype(np.float32)
    with open(arq,'wb') as f:f.write(struct.pack('<i',len(q)));f.write(np.array([*sol,*solCor,raio,*ceu,*hor,*chao],np.float32).tobytes());f.write(q.tobytes())
def sombra(P,N,extra=None,raios=160):
    """Quanto do céu cada ponto vê, com a luz que volta das peças vizinhas."""
    t=P.reshape(-1,3,3);cena([(t,np.full((len(t),3,3),.42,np.float32))]);q=np.concatenate([P+N*.0006,N],1).astype(np.float32)
    with open('/tmp/ps/p.bin','wb') as f:f.write(struct.pack('<i',len(q)));f.write(q.tobytes())
    subprocess.run(['/tmp/luz','mapa','/tmp/ps/g.bin','/tmp/ps/p.bin','/tmp/ps/o.bin',str(raios),'2'],check=True,stderr=subprocess.DEVNULL);return np.fromfile('/tmp/ps/o.bin',np.float32).reshape(-1,4)[:,0]
def pronta(n):
    """Uma arma com a sombra já nas cores: P,N,C(rgba),brilho,parte,F."""
    a=ARMAS[n]();P,N,C,B,Q=a.malhas()
    # os cantos do mesmo lugar e da mesma cara são um só
    ch=np.c_[np.round(P*20000),np.round(N*50),np.round(C*255),Q];u,i0,inv=np.unique(ch,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1)
    # a sombra se mede para dentro da face, para não cair na quina
    m=P.reshape(-1,3,3).mean(1).repeat(3,0);s=sombra(P+(m-P)*.12,N);t=np.zeros(len(u));k=np.zeros(len(u));np.add.at(t,inv,s);np.add.at(k,inv,1);s=np.clip(t/k,0,1.1)
    P,N,C,B,Q=P[i0],N[i0],C[i0].copy(),B[i0],Q[i0];C[:,:3]=np.clip(C[:,:3]*(.30+.74*np.clip(s,0,1)**.8)[:,None],0,1);return P,N,C,B,Q,inv.reshape(-1,3),a.k
def prontaMao(q):
    L=mao(q);k=0;R=[[],[],[],[],[],[]]
    for M,N,C,F,parte,br in L:R[0].append(M);R[1].append(N);R[2].append(C);R[3].append(np.full(len(M),br));R[4].append(np.full(len(M),parte));R[5].append(F+k);k+=len(M)
    P,N,C,B,Q,F=[np.concatenate(x) for x in R];t=P[F].reshape(-1,3);n=N[F].reshape(-1,3);s=sombra(t,n,raios=96);a=np.zeros(len(P));c=np.zeros(len(P));np.add.at(a,F.reshape(-1),s);np.add.at(c,F.reshape(-1),1);s=np.clip(a/np.maximum(c,1),0,1);C[:,:3]=np.clip(C[:,:3]*(.42+.62*s**.8)[:,None],0,1);return P,N,C,B,Q,F,{}
def grava(saida='art/ps/armas.bin'):
    J={};D=b''
    for n in [*ARMAS,'direita','esquerda']:
        P,N,C,B,Q,F,k=pronta(n) if n in ARMAS else prontaMao(-1 if n=='direita' else 1);m=len(P);assert m<65536
        p=np.zeros((m,4),'<i2');p[:,:3]=np.clip(np.round(P*30000),-32767,32767);p[:,3]=Q;w=np.zeros((m,4),'i1');w[:,:3]=np.round(N*127);w[:,3]=np.round(np.clip(B,0,1)*127);c=np.round(np.clip(C,0,1)*255).astype('u1');d=p.tobytes()+w.tobytes()+c.tobytes()+F.astype('<u2').tobytes();d+=b'\0'*(-len(d)%4)
        J[n]=dict(em=len(D),n=m,f=len(F),**{a:([round(v*CM,4) for v in b] if isinstance(b,tuple) else b) for a,b in k.items()});D+=d;print('%-12s'%n,m,len(F),'%d KB'%(len(d)//1024))
    h=json.dumps(J,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(saida,'wb').write(struct.pack('<i',len(h))+h+D);print(saida,(len(h)+len(D))//1024,'KB')
def ver(nomes,saida='/tmp/fotos/armas.jpg',W=620,H=330,raios=48):
    from PIL import Image
    ims=[];tinta=hexa('e0302a')
    for n in nomes:
        P,N,C,B,Q,F,k=pronta(n) if n in ARMAS else prontaMao(-1 if n=='direita' else 1);c=C[:,:3].copy();t=C[:,3]<.5;c[t]=c[t]*tinta;t=P[F];cc=c[F]**2.2
        if n not in ARMAS:cc=cc*np.where(Q[F]==1,1,1)[:,:,None]*np.where((Q[F]==0)[:,:,None],hexa('dba07c')**2.2,np.where((Q[F]==1)[:,:,None],hexa('234a9a')**2.2,1.))
        if k and k['estilo'] in('longa','curta','pistola'):
            for q in(-1,1):
                p,nn,c2,b2,q2,f2,_=prontaMao(q);p=p if q<0 else p+np.array(k['esq'])*CM;t=np.concatenate([t,p[f2]]);qq=q2[f2][:,:,None];cc=np.concatenate([cc,(c2[f2][:,:,:3]**2.2)*np.where(qq==0,hexa('dba07c')**2.2,np.where(qq==1,hexa('234a9a')**2.2,hexa('f4f4f2')**2.2))])
        lo,hi=P.min(0),P.max(0);ce=(lo+hi)/2;r=max((hi-lo)[2],(hi-lo)[1]*1.7,.16);T=[(t,cc)];y=lo[1]-.30;ch=np.array([[-3,y,3],[3,y,3],[3,y,-3],[-3,y,-3]],np.float32);T+=[(ch[np.array([f])],np.full((1,3,3),.5,np.float32)) for f in([0,1,2],[0,2,3])]
        cena(T,(-.45,.8,.35),(2.6,2.45,2.2),.06,(.62,.68,.78),(.85,.85,.86),(.4,.4,.4))
        for eye,alvo,fov in((ce+np.array([-r*1.55,r*.28,r*.42]),ce,34),(np.array([.0,.0,0])+np.array([.075,.14,-.34]),np.array([-.03,.0,.5]),62)):
            with open('/tmp/ps/cam.bin','wb') as f:f.write(np.array([*eye,*alvo,fov,1,0],np.float32).tobytes());f.write(struct.pack('<ii',W,H))
            subprocess.run(['/tmp/luz','foto','/tmp/ps/g.bin','/tmp/ps/cam.bin','/tmp/ps/i.bin',str(raios),'3'],check=True,stderr=subprocess.DEVNULL);a=np.fromfile('/tmp/ps/i.bin',np.float32).reshape(H,W,4)[:,:,:3];a=np.clip(a*(2.51*a+.03)/(a*(2.43*a+.59)+.14),0,1)**(1/2.2);ims.append(Image.fromarray((a*255).astype(np.uint8)))
    c=2;l=-(-len(ims)//c);f=Image.new('RGB',(c*W+4,l*H+4*(l-1)))
    for i,x in enumerate(ims):f.paste(x,((i%c)*(W+4),(i//c)*(H+4)))
    f.save(saida,quality=88)
def icones(saida='art/ps/icones.webp',W=192,H=80,S=4):
    """A silhueta de cada uma, de lado e branca: na ordem de ORDEM (src/ps/armas.js), quatro por linha."""
    from PIL import Image,ImageDraw
    N=['rolo','bisnaga','trovao','doze','metralhinha','aca','emequatro','awpincel','bexiga','fumace','bomba','faquinha'];f=Image.new('L',(4*W,3*H))
    for i,n in enumerate(N):
        T=ARMAS[n]().malhas()[0].reshape(-1,3,3);x,y=(T[:,:,0],T[:,:,1]) if n in('bexiga','fumace','bomba') else (T[:,:,2]*.94+T[:,:,0]*.34,T[:,:,1]) if n=='rolo' else (T[:,:,2],T[:,:,1])
        k=min((W-8)/(x.max()-x.min()),(H-8)/(y.max()-y.min()));im=Image.new('L',(W*S,H*S));d=ImageDraw.Draw(im);cx_,cy=(x.max()+x.min())/2,(y.max()+y.min())/2
        for a,b in zip(x,y):d.polygon([((u-cx_)*k*S+W*S/2,H*S/2-(v-cy)*k*S) for u,v in zip(a,b)],fill=255)
        f.paste(im.resize((W,H),Image.LANCZOS),((i%4)*W,(i//4)*H))
    o=Image.new('LA',f.size,255);o.putalpha(f);o.save(saida,lossless=True)
if __name__=='__main__':
    a=sys.argv[1:]
    if a and a[0]=='ver':ver(a[1:] or list(ARMAS))
    elif a and a[0]=='icones':icones()
    else:grava();icones()
