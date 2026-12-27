# a máscara e o gorro de Natal, moldados na cabeça de cada um
import numpy as np
from forma import *
from cabelo import tubo,junta
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
def W1(n,o='Head'):
    W=np.zeros((n,NB));W[:,ID[o]]=1;return W
class Molde:
    """a cabeça como mapa: a que distância do eixo ela está em cada altura e ângulo, sem as orelhas"""
    def __init__(s,P,I,olho,queixo,base,NA=48,NH=38):
        b=BVHTree.FromPolygons([Vector(p) for p in P],[tuple(int(x) for x in t) for t in I]);s.topo=P[:,1].max();q=P[(P[:,1]>olho[1]-.01)&(np.abs(P[:,0])<.03)];s.meio=(q[:,2].max()+q[:,2].min())/2;s.fundo=(q[:,2].max()-q[:,2].min())/2
        s.queixo=queixo;s.alto=s.topo-queixo;q=P[(P[:,1]>queixo+.66*s.alto)&(P[:,1]<queixo+.80*s.alto)];s.meia=np.abs(q[:,0]).max();s.baixo=base;v=np.linspace(0,1,NH);s.Y=s.baixo+(s.topo+.004-s.baixo)*(1-(1-v)**1.55);s.A=np.arange(NA)*2*np.pi/NA;R=np.zeros((NH,NA))
        for j,y in enumerate(s.Y):
            for k,a in enumerate(s.A):
                d=np.array([np.sin(a),0,np.cos(a)]);o=np.array([0,min(y,s.topo-.002),s.meio])+d*.5;h=b.ray_cast(Vector(o),Vector(-d),.5)
                if h[0] is not None:
                    p=np.array(h[0]);x=np.clip(p[0],-s.meia,s.meia);R[j,k]=np.hypot(x,p[2]-s.meio)
        for j in range(NH):
            if (R[j]<=0).any():R[j]=np.where(R[j]>0,R[j],R[j][R[j]>0].mean() if (R[j]>0).any() else R[j-1])
        for _ in range(9):
            S=R.copy();up=np.r_[R[1:],R[-1:]];dn=np.r_[R[:1],R[:-1]];R=.4*S+.15*(np.roll(S,1,1)+np.roll(S,-1,1)+up+dn)
        s.R=R
    def pele(s,fora=.0055):
        """a casca: anéis de baixo pra cima, fechada no alto"""
        NH,NA=s.R.shape;P=[]
        for j,y in enumerate(s.Y):
            v=(y-(s.topo-.30*s.alto))/(.30*s.alto+.006);cap=np.sqrt(max(0,1-v*v)) if v>0 else 1;r=np.minimum(s.R[j]+fora,(max(s.meia,s.fundo)+.010)*(cap+.02));P.append(np.c_[r*np.sin(s.A),np.full(NA,y+(.003 if v>0 else 0)),s.meio+r*np.cos(s.A)])
        P=np.concatenate(P);I=[]
        for j in range(NH-1):
            for k in range(NA):a,b=j*NA+k,j*NA+(k+1)%NA;I+=[[a,b,b+NA],[a,b+NA,a+NA]]
        P=np.r_[P,[[0,s.topo+.010,s.meio]]];l=(NH-1)*NA;I+=[[l+k,l+(k+1)%NA,len(P)-1] for k in range(NA)];return P,np.array(I)
def mascara(molde,J,W_perto):
    P,I=molde.pele();W=W1(len(P));k=np.clip((molde.queixo+.004-P[:,1])/.04,0,1);W[:,ID['Head']]=1-k;W[:,ID['neck_01']]=k;return dict(P=P,I=I,W=W,C=np.ones((len(P),3))*.5,tipo=6,brilho=.32)
def gorro(m):
    """faixa de pelo, cone vermelho que cai pro lado e o pompom"""
    N=24;an=np.arange(N)*2*np.pi/N;testa=m.queixo+.80*m.alto;nuca=m.queixo+.62*m.alto;e=m.alto/.235;larg=(m.meia+m.fundo)/2;baixo=nuca+(testa-nuca)*(.5+.5*np.cos(an));L=[];verm=np.array([.74,.07,.09]);pelo=np.array([.95,.93,.88])
    def anel(r,y,x=0,z=0):return np.c_[x+r*np.sin(an)*m.meia/larg,np.broadcast_to(y,N),m.meio+z+r*np.cos(an)*m.fundo/larg]
    def costura(A,cor,fecha=False):
        P=np.concatenate(A);I=[]
        for j in range(len(A)-1):
            for k in range(N):a,b=j*N+k,j*N+(k+1)%N;I+=[[a,b,b+N],[a,b+N,a+N]]
        if fecha:
            for q,s in((0,-1),(len(A)-1,1)):
                P=np.r_[P,[A[q].mean(0)]];c=len(P)-1;I+=[[q*N+k,q*N+(k+1)%N,c][::s] for k in range(N)]
        return P,np.array(I),np.tile(cor,(len(P),1))
    R=larg+.015*e;f=[anel(R+(.003+.015*np.sin(t))*e,baixo-(.017*np.cos(t)-.017)*e) for t in np.linspace(0,np.pi,7)];L.append(costura(f,pelo))
    cam=[(0,.30,0,1),(0,.52,-6,.90),(6,.80,-14,.72),(24,1.02,-22,.53),(58,1.12,-28,.38),(94,1.06,-30,.27),(122,.86,-30,.18),(136,.62,-30,.12)]
    c=[anel(R*r*(1+.03*np.sin(3*an+j)),baixo+.024*e if j<1 else testa+h*m.alto*.62,x*.001*e,z*.001*e) for j,(x,h,z,r) in enumerate(cam)];L.append(costura(c,verm,True))
    q=np.array([.142*e,testa+.50*m.alto*.62,m.meio-.030*e]);pom=[]
    for t in np.linspace(.02,np.pi-.02,9):r=.026*e;pom.append(np.c_[q[0]+r*np.sin(t)*np.sin(an),np.full(N,q[1]-r*np.cos(t)),q[2]+r*np.sin(t)*np.cos(an)])
    L.append(costura(pom,pelo,True));P,I,K,_=junta(L);return dict(P=P,I=I,W=W1(len(P)),C=K,tipo=7,brilho=.1),nuca+.03*e
