import numpy as np
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from forma import *
class Cabeca:
    """a superfície da cabeça, vista do meio dela"""
    def __init__(s,P,I,c):s.c=np.array(c,float);s.b=BVHTree.FromPolygons([Vector(p) for p in P],[tuple(int(x) for x in t) for t in I])
    def em(s,d):
        d=np.array(d,float);d/=np.linalg.norm(d);h=s.b.ray_cast(Vector(s.c+d*.5),Vector(-d),.5)
        if h[0] is None:return s.c+d*.1,d
        n=np.array(h[1]);return np.array(h[0]),n if n@d>0 else -n
def rot(v,k,a):
    k=k/np.linalg.norm(k);return v*np.cos(a)+np.cross(k,v)*np.sin(a)+k*(k@v)*(1-np.cos(a))
def tubo(C,larg,gros,ladoV,lados=6,cor=(1,1,1),corp=None,fecha=True):
    """um tubo por C (m,3): larguras por ponto; ladoV: pra onde a largura vai"""
    C=np.asarray(C,float);m=len(C);T=np.gradient(C,axis=0);T/=np.maximum(1e-9,np.linalg.norm(T,axis=1))[:,None];P=[];K=[]
    for i in range(m):
        S=ladoV[i] if np.ndim(ladoV)==2 else ladoV;S=S-T[i]*(S@T[i]);S=S/max(1e-9,np.linalg.norm(S));B=np.cross(T[i],S)
        for k in range(lados):
            a=2*np.pi*k/lados;P.append(C[i]+S*np.cos(a)*larg[i]+B*np.sin(a)*gros[i]);t=i/(m-1);K.append(np.array(cor)*(1-t)+np.array(corp if corp is not None else cor)*t)
    I=[]
    for i in range(m-1):
        for k in range(lados):
            a,b=i*lados+k,i*lados+(k+1)%lados;c,d=a+lados,b+lados;I+=[[a,b,d],[a,d,c]]
    if fecha:
        for i,o in((0,0),(m-1,1)):
            P.append(C[i]);K.append(K[i*lados]);q=len(P)-1
            for k in range(lados):
                a,b=i*lados+k,i*lados+(k+1)%lados;I.append([a,q,b] if o==0 else [a,b,q])
    P=np.array(P);I=np.array(I);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);
    # virado pra fora
    c=C.mean(0);s=np.einsum('ij,ij->i',f,P[I].mean(1)-C[np.argmin(np.linalg.norm(P[I].mean(1)[:,None]-C[None],axis=2),1)]).sum()
    if s<0:I=I[:,::-1]
    return P,I,np.array(K)
def junta(L):
    P=[];I=[];K=[];E=[];o=0
    for l in L:
        p,i,k=l[:3];P.append(p);I.append(i+o);K.append(k);E.append(np.broadcast_to(l[3] if len(l)>3 else 0.,(len(p),)));o+=len(p)
    return np.concatenate(P),np.concatenate(I),np.concatenate(K),np.concatenate(E)
def mecha(cab,d,flui,comp,larg,onda=0.,sobe=.3,cai=.0,lados=6,m=8,cor=(.2,.13,.09),fase=0.,gros=.5,levanta=.006,ponta=None):
    """uma mecha: nasce em d, corre em `flui` rente à cabeça, ondula e afina"""
    p,n=cab.em(d);t=np.array(flui,float);t-=n*(t@n);t/=max(1e-9,np.linalg.norm(t));l=np.cross(n,t);C=[p-n*.006];S=[l];q=p+n*levanta;C.append(q);S.append(l);passo=comp/(m-2)
    for i in range(1,m-1):
        s=i/(m-2);v=t*np.cos(sobe*s)+n*np.sin(sobe*s)*(1 if sobe>=0 else 1);v=v+l*np.cos(fase+s*np.pi*2.2)*onda+n*np.sin(fase+s*np.pi*2.2)*onda*.55+np.array([0,-cai*s,0]);v/=np.linalg.norm(v);q=q+v*passo
        # nunca dentro da cabeça
        r=q-cab.c;h,_=cab.em(r);a=np.linalg.norm(h-cab.c)+.004
        if np.linalg.norm(r)<a:q=cab.c+r/np.linalg.norm(r)*a
        C.append(q);S.append(l)
    s=np.linspace(0,1,len(C));w=larg*np.clip(np.interp(s,[0,.12,.4,.75,1],[.75,.95,1,.68,.03]),0,1);c=np.array(cor);P,I,K=tubo(C,w,w*gros,np.array(S),lados,c*.62,c*1.12 if ponta is None else np.array(ponta));return P,I,K,np.repeat(np.r_[s],lados).tolist()+[0,1]
