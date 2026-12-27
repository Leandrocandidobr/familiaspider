import numpy as np
from gl import *
from rosto_ref import carrega
BONES=['pelvis','spine_01','spine_02','spine_03','neck_01','Head']
for s in 'lr':
    BONES+=[f'clavicle_{s}',f'upperarm_{s}',f'lowerarm_{s}',f'hand_{s}']+[f'{f}_0{i}_{s}' for f in('thumb','index','middle','ring','pinky') for i in(1,2,3)]
for s in 'lr':BONES+=[f'thigh_{s}',f'calf_{s}',f'foot_{s}',f'ball_{s}']
ID={b:i for i,b in enumerate(BONES)};NB=len(BONES)
def pai(b):
    if b=='pelvis':return None
    k={'spine_01':'pelvis','spine_02':'spine_01','spine_03':'spine_02','neck_01':'spine_03','Head':'neck_01'}
    if b in k:return k[b]
    n,s=b.rsplit('_',1)
    k={'clavicle':'spine_03','upperarm':f'clavicle_{s}','lowerarm':f'upperarm_{s}','hand':f'lowerarm_{s}','thigh':'pelvis','calf':f'thigh_{s}','foot':f'calf_{s}','ball':f'foot_{s}'}
    if n in k:return k[n]
    f,i=n.split('_');return f'hand_{s}' if i=='01' else f'{f}_0{int(i)-1}_{s}'
PAI=[-1 if pai(b) is None else ID[pai(b)] for b in BONES]
def base(sexo):
    """malhas do corpo com os 52 ossos: lista de dict(P,N,U,I,W[n,52]) e juntas J[52,3]; fim: ponta dos dedos etc."""
    g,o=carrega("Superhero_%s_FullBody.gltf"%({'m':'Male','f':'Female'}[sexo]));Wd,par=world(g);sk=g.j['skins'][0]['joints'];nm=[g.nodes()[i]['name'] for i in sk]
    J=np.zeros((NB,3));mapa=np.zeros(len(nm),int);folha={}
    for k,(i,n) in enumerate(zip(sk,nm)):
        q=n;j=i
        while q not in ID:
            if j not in par:q='pelvis';break
            j=par[j];q=g.nodes()[j]['name']
        mapa[k]=ID[q]
        if n in ID:J[ID[n]]=Wd[i][:3,3]
        elif 'leaf' in n:folha[ID[q]]=Wd[i][:3,3]
    out=[]
    for m in o:
        n=len(m['P']);W=np.zeros((n,NB))
        for c in range(4):np.add.at(W,(np.arange(n),mapa[m['J'][:,c].astype(int)]),m['W'][:,c])
        W/=np.maximum(1e-9,W.sum(1,keepdims=True));out.append(dict(nome=m['nome'],P=m['P'].copy(),N=m['N'].copy(),U=m['U'].copy(),I=m['I'].copy(),W=W))
    return out,J,folha
def solda(P,tol=1e-5):
    k=np.round(P/tol).astype(np.int64);_,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);return i,inv.ravel()
def vizinhos(I,n):
    from scipy.sparse import coo_matrix
    E=np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]);A=coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();A.data[:]=1;return A
def normais(P,I,inv=None):
    if inv is not None:
        n=inv.max()+1;Q=np.zeros((n,3));Q[inv]=P;return normais(Q,inv[I])[inv]
    f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);N=np.zeros_like(P)
    for i in range(3):np.add.at(N,I[:,i],f)
    return N/np.maximum(1e-12,np.linalg.norm(N,axis=1))[:,None]
class TPS:
    """deforma o espaço pra que os pontos S caiam em D (núcleo r, afim)"""
    def __init__(s,S,D,rig=1e-6):
        S=np.asarray(S,float);D=np.asarray(D,float);n=len(S);K=np.linalg.norm(S[:,None]-S[None],axis=2)+np.eye(n)*rig;Pm=np.c_[np.ones(n),S];A=np.zeros((n+4,n+4));A[:n,:n]=K;A[:n,n:]=Pm;A[n:,:n]=Pm.T
        s.S=S;s.w=np.linalg.solve(A,np.r_[D-S,np.zeros((4,3))])
    def __call__(s,P):
        K=np.linalg.norm(P[:,None]-s.S[None],axis=2);return P+K@s.w[:-4]+np.c_[np.ones(len(P)),P]@s.w[-4:]
def esp(L):
    """pontos [x,y,z,dx,dy,dz] em cm; os de x!=0 valem dos dois lados"""
    S=[];D=[]
    for p in L:
        x,y,z,*d=p;d=(d+[0,0,0])[:3]
        for s in ((1,-1) if abs(x)>1e-6 else (1,)):S.append([s*x,y,z]);D.append([s*(x+d[0]),y+d[1],z+d[2]])
    return np.array(S)/100,np.array(D)/100
