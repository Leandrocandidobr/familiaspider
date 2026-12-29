# Barro: formas macias somadas umas às outras, e a pele que as cobre. É com o
# que são feitos os personagens (gente.py) e as mãos de President Strike.
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs
A=lambda *v:np.array(v,np.float32)
def esf(p,c,r):return np.linalg.norm(p-A(*c),axis=1)-r
def elip(p,c,r):
    q=p-A(*c);r=A(*r);a=np.linalg.norm(q/r,axis=1);b=np.linalg.norm(q/(r*r),axis=1);return a*(a-1)/np.maximum(b,1e-6)
def cap(p,a,b,ra,rb=None):# cápsula que afina
    rb=ra if rb is None else rb;a=A(*a);b=A(*b);d=b-a;t=np.clip(((p-a)@d)/max(1e-9,float(d@d)),0,1);return np.linalg.norm(p-a-t[:,None]*d,axis=1)-(ra+(rb-ra)*t)
def cx(p,c,b,r=.0):# caixa de cantos redondos; b: metade de cada lado
    q=np.abs(p-A(*c))-(A(*b)-r);return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
def toro(p,c,R,r,e=1):
    q=p-A(*c);o=[i for i in range(3) if i!=e];return np.hypot(np.hypot(q[:,o[0]],q[:,o[1]])-R,q[:,e])-r
def cil(p,c,R,h,e=1,r=.0):
    q=p-A(*c);o=[i for i in range(3) if i!=e];a=np.hypot(q[:,o[0]],q[:,o[1]])-R+r;b=np.abs(q[:,e])-h+r;return np.minimum(np.maximum(a,b),0)+np.hypot(np.maximum(a,0),np.maximum(b,0))-r
def sm(a,b,k=.03):h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def smx(a,b,k=.01):return -sm(-a,-b,k)
def somas(k,*d):
    r=d[0]
    for x in d[1:]:r=sm(r,x,k)
    return r
def gira(p,c,rx=0,ry=0,rz=0):# leva o ponto para dentro de uma forma girada
    q=p-A(*c);cxx,s=np.cos(rx),np.sin(rx);Rx=np.array([[1,0,0],[0,cxx,-s],[0,s,cxx]]);cy,s=np.cos(ry),np.sin(ry);Ry=np.array([[cy,0,s],[0,1,0],[-s,0,cy]]);cz,s=np.cos(rz),np.sin(rz);Rz=np.array([[cz,-s,0],[s,cz,0],[0,0,1]]);return (q@(Rz@Ry@Rx)).astype(np.float32)
def esp(p):return p*A(-1,1,1)
def dois(f,p):return np.minimum(f(p),f(esp(p)))# dos dois lados
def ruido(p,f,s=0.):# ondas soltas, entre -1 e 1
    a=np.sin(p[:,0]*f+1.7*np.sin(p[:,1]*f*.73+s)+s)+np.sin(p[:,1]*f*1.13+1.3*np.sin(p[:,2]*f*.81+s*1.7))+np.sin(p[:,2]*f*.97+1.9*np.sin(p[:,0]*f*.67+s*.6));return a/3
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def hexa(h):h=h.lstrip('#');return np.array([int(h[i:i+2],16)/255 for i in(0,2,4)],np.float32)

def pele(f,lo0,hi0,passo,alvo=None,volta=0):
    """A casca de f (negativo dentro) numa caixa: pontos, faces."""
    lo=np.array(lo0,np.float32);hi=np.array(hi0,np.float32);n=np.ceil((hi-lo)/passo).astype(int)+1
    # primeiro grosso, para só olhar de perto onde há superfície
    g=[lo[i]+passo*np.arange(n[i],dtype=np.float32) for i in range(3)];V=np.empty(n,np.float32)
    X,Y=np.meshgrid(g[1],g[2],indexing='ij');yz=np.stack([X.ravel(),Y.ravel()],1)
    for i in range(0,n[0],24):
        xs=g[0][i:i+24];P=np.empty((len(xs)*len(yz),3),np.float32);P[:,0]=np.repeat(xs,len(yz));P[:,1:]=np.tile(yz,(len(xs),1));V[i:i+24]=f(P).reshape(len(xs),n[1],n[2])
    if V.min()>0 or V.max()<0:return np.zeros((0,3),np.float32),np.zeros((0,3),int)
    V=np.pad(V,1,constant_values=passo*2);P,F,_,_=marching_cubes(V,0.,spacing=(passo,)*3,method='lewiner');P=(P+lo-passo).astype(np.float32);F=F[:,::-1].copy()
    if alvo and len(F)>alvo:P,F=fs.simplify(P.astype(np.float32),F.astype(np.int32),target_count=int(alvo),agg=5)
    # há peças que o simplificador não consegue emagrecer: nascem mais grossas
    if alvo and volta<6 and len(F)>alvo*1.45+8:return pele(f,lo0,hi0,passo*1.3,alvo,volta+1)
    P=np.asarray(P,np.float32);F=np.asarray(F,int)
    # as pontas de volta à superfície
    for _ in range(2):d=f(P);P=P-normal(f,P)*np.clip(d,-passo*2,passo*2)[:,None]
    a=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);m=(a*normal(f,P[F].mean(1))).sum(1)
    if (m>0).mean()<.5:F=F[:,::-1].copy()
    F=F[np.linalg.norm(a,axis=1)>1e-10];return P,F
def normal(f,P,e=.0012):
    g=np.stack([f(P+A(e,0,0))-f(P-A(e,0,0)),f(P+A(0,e,0))-f(P-A(0,e,0)),f(P+A(0,0,e))-f(P-A(0,0,e))],1);return (g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)).astype(np.float32)
