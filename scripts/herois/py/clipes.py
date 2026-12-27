# os movimentos (Quaternius UAL 1 e 2, CC0) nos nossos ossos: rotação de cada um
# em relação ao pai, com todos os ossos alinhados ao mundo na pose em T
import json,struct,sys,numpy as np
from gl import *
from forma import BONES,ID,PAI,NB
def qmat(M):
    """matrizes (...,3,3) -> quatérnios xyzw"""
    M=np.asarray(M);t=np.trace(M,axis1=-2,axis2=-1);q=np.empty(M.shape[:-2]+(4,))
    a=np.stack([1+M[...,0,0]-M[...,1,1]-M[...,2,2],1-M[...,0,0]+M[...,1,1]-M[...,2,2],1-M[...,0,0]-M[...,1,1]+M[...,2,2],1+t],-1);k=a.argmax(-1);r=np.sqrt(np.maximum(1e-12,np.take_along_axis(a,k[...,None],-1)[...,0]))*2
    m=lambda i,j:M[...,i,j]
    c=[np.stack([r/4,(m(0,1)+m(1,0))/r,(m(0,2)+m(2,0))/r,(m(2,1)-m(1,2))/r],-1),np.stack([(m(0,1)+m(1,0))/r,r/4,(m(1,2)+m(2,1))/r,(m(0,2)-m(2,0))/r],-1),np.stack([(m(0,2)+m(2,0))/r,(m(1,2)+m(2,1))/r,r/4,(m(1,0)-m(0,1))/r],-1),np.stack([(m(2,1)-m(1,2))/r,(m(0,2)-m(2,0))/r,(m(1,0)-m(0,1))/r,r/4],-1)]
    for i in range(4):
        s=k==i;q[s]=c[i][s]
    return q/np.linalg.norm(q,axis=-1,keepdims=True)
def mats(Q):
    x,y,z,w=np.moveaxis(Q,-1,0);return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def le(f,fps=30):
    g=G(f);N=g.nodes();W0,par=world(g);nome={n.get('name'):i for i,n in enumerate(N)};alvo=[nome[b] for b in BONES];ordem=[];
    def sobe(i):
        c=[]
        while True:
            c.append(i)
            if i not in par:return c[::-1]
            i=par[i]
    todos=[];[todos.append(j) for b in alvo for j in sobe(b) if j not in todos]
    R0=[W0[i][:3,:3]/np.linalg.norm(W0[i][:3,:3],axis=0) for i in alvo];p0=W0[alvo[0]][:3,3]
    saida={}
    for a in g.j['animations']:
        ch={}
        for c in a['channels']:
            s=a['samplers'][c['sampler']];ch.setdefault(c['target']['node'],{})[c['target']['path']]=(g.acc(s['input']),g.acc(s['output']).astype(float),s.get('interpolation','LINEAR'))
        T=max(t[0][-1] for x in ch.values() for t in x.values());n=int(round(T*fps))+1;ts=np.arange(n)/fps
        def val(i,k,pad):
            if i in ch and k in ch[i]:
                t,v,m=ch[i][k]
                if m=='CUBICSPLINE':v=v.reshape(-1,3,v.shape[1])[:,1]
                if k=='rotation':
                    v=v.copy()
                    for z in range(1,len(v)):
                        if v[z]@v[z-1]<0:v[z]*=-1
                o=np.stack([np.interp(ts,t,v[:,c]) for c in range(v.shape[1])],1)
                return o/np.linalg.norm(o,axis=1,keepdims=True) if k=='rotation' else o
            return np.repeat(np.array(pad,float)[None],n,0)
        Wr={};Wt={}
        for i in todos:
            q=val(i,'rotation',N[i].get('rotation',[0,0,0,1]));t=val(i,'translation',N[i].get('translation',[0,0,0]));s=val(i,'scale',N[i].get('scale',[1,1,1]));R=mats(q)
            if i in par:Wt[i]=Wt[par[i]]+np.einsum('nij,nj->ni',Wr[par[i]],t);Wr[i]=np.einsum('nij,njk->nik',Wr[par[i]],R*s[:,None,:])
            else:Wt[i]=t;Wr[i]=R*s[:,None,:]
        D=[]
        for b,i in enumerate(alvo):
            R=Wr[i]/np.linalg.norm(Wr[i],axis=1,keepdims=True);D.append(np.einsum('nij,kj->nik',R,R0[b]))
        L=[D[0]]+[np.einsum('nji,njk->nik',D[PAI[b]],D[b]) for b in range(1,NB)]
        Q=np.stack([qmat(l) for l in L],1)
        for z in range(1,n):
            f=(Q[z]*Q[z-1]).sum(-1)<0;Q[z][f]*=-1
        saida[a['name']]=(Q,(Wt[alvo[0]]-p0)/p0[1])
    return saida
def grava(cl,f,fps=30):
    """cabeçalho json + por clipe: ossos que mexem, quatérnios int16, quadril int16"""
    ind=[];corpo=b''
    for n,(Q,P) in cl.items():
        q=np.round(Q*32767).astype(np.int16);fixo=(np.abs(Q-Q[:1]).max((0,2))<.004);v=[i for i in range(NB) if not fixo[i]]
        ind.append(dict(n=n,q=len(Q),v=v,o=len(corpo)));corpo+=q[0].tobytes()+q[:,v].tobytes()+np.round(P*16000).clip(-32767,32767).astype(np.int16).tobytes()
    h=json.dumps(dict(fps=fps,ossos=BONES,pai=PAI,clipes=ind),separators=(',',':')).encode();h+=b' '*((4-len(h)%4)%4)
    open(f,'wb').write(struct.pack('<I',len(h))+h+corpo);return len(h)+len(corpo)
if __name__=='__main__':
    A={}
    for f in('UAL1','UAL2'):
        for n,c in le(f'/tmp/corpo/{f}.glb').items():
            if n not in A:A[n]=c
    import pickle;pickle.dump(A,open('/tmp/corpo/todos.pkl','wb'));print(len(A),grava(A,'/tmp/corpo/todos.bin'))
