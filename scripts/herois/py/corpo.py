import json,struct,sys,numpy as np
from forma import *
def empacota(f,partes,J,extra={}):
    P=np.concatenate([p['P'] for p in partes]);n=len(P);o=0;I=[]
    for p in partes:I.append(p['I']+o);o+=len(p['P'])
    I=np.concatenate(I);cat=lambda k,pad:np.concatenate([np.broadcast_to(np.asarray(p.get(k,pad),float),(len(p['P']),)+np.asarray(pad).shape if np.ndim(pad) else (len(p['P']),)) for p in partes])
    N=np.concatenate([p['N'] for p in partes]);U=cat('U',np.zeros(2));C=cat('C',np.ones(3));A=cat('AO',1.);W=np.concatenate([p['W'] for p in partes]);T=cat('tipo',0.);B=cat('brilho',.2);S=cat('solto',0.);X=cat('x',0.);K=cat('pisca',np.zeros(3))
    ix=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,ix,1);w/=w.sum(1,keepdims=True);wq=np.floor(w*255+.5).astype(int);wq[:,0]+=255-wq.sum(1);esc=16000 if np.abs(P).max()<2.04 else 8000
    q4=lambda a,t,k:np.concatenate([np.round(a*k),np.zeros((n,1))],1).astype(t).tobytes()
    b=q4(P,np.int16,esc)+q4(np.clip(N,-1,1),np.int8,127)+np.round(np.clip(U,0,1)*65535).astype(np.uint16).tobytes()+np.round(np.clip(np.c_[C,A],0,1)*255).astype(np.uint8).tobytes()+ix.astype(np.uint8).tobytes()+wq.astype(np.uint8).tobytes()+np.c_[np.round(T),np.round(np.clip(B,0,1)*255),np.round(np.clip(S,0,1)*255),np.round(X)].astype(np.uint8).tobytes()+q4(np.clip(K/.0635,-1,1),np.int8,127)
    b+=I.astype(np.uint32 if n>65535 else np.uint16).tobytes()
    h=json.dumps(dict(n=n,m=len(I),esc=esc,pisca=1,juntas=[round(float(v),5) for v in J.ravel()],**extra),separators=(',',':')).encode();h+=b' '*((4-len(h)%4)%4);open(f,'wb').write(struct.pack('<I',len(h))+h+b);print(f.split('/')[-1],n,'vértices',len(I),'triângulos',(4+len(h)+len(b))//1024,'KB')
def taubin(Q,A,m,n,l=.5,u=-.53):
    d=np.asarray(A.sum(1)).ravel()[:,None]
    for k in range(n):
        for s in(l,u):Q=Q+(s*m)[:,None]*((A@Q)/d-Q)
    return Q
def proporcao(P,W,J,S):
    """S[osso]=(sx,sy,sz) nos eixos do mundo, pose em T; devolve pontos e juntas novos (pés em 0)"""
    K=np.ones((NB,3))
    for b,v in S.items():
        for n in ([b] if b in ID else [x for x in BONES if x.startswith(b)]):K[ID[n]]=v
    J2=np.zeros_like(J)
    for i in range(NB):J2[i]=J[i] if PAI[i]<0 else J2[PAI[i]]+K[PAI[i]]*(J[i]-J[PAI[i]])
    Q=np.einsum('nj,njk->nk',W,J2[None]+K[None]*(P[:,None]-J[None]));return Q,J2
CRIANCA=dict(pelvis=(.60,.52,.66),spine_01=(.60,.52,.66),spine_02=(.59,.52,.66),spine_03=(.58,.53,.64),neck_01=(.56,.42,.56),Head=(1,1,1),
  clavicle=(.52,.55,.6),upperarm=(.54,.60,.60),lowerarm=(.52,.60,.62),hand=(.62,.66,.66),thumb=(.62,.70,.66),index=(.60,.72,.68),middle=(.60,.72,.68),ring=(.60,.72,.68),pinky=(.62,.74,.70),thigh=(.60,.525,.62),calf=(.62,.47,.60),foot=(.70,.62,.62),ball=(.70,.62,.62))
# o rosto do menino: pontos do rosto adulto e pra onde vão (cm)
R_MENINO=[[0,181,-.5, 0,1.2,0],[0,176.9,8.2, 0,.4,.9],[0,173,-10.8, 0,.3,-.4],[7.4,174,-2, .55,.2,0],[5.6,179,-1, .5,.8,0],[6.4,174.5,4, .4,0,.3],
  # olhos: descem, abrem
  [3.4,169.85,7.6, .10,-1.55,-.15],[1.95,169.1,7.7, -.15,-1.55,-.2],[5.2,169.8,6.2, .55,-1.35,.05],[3.4,170.75,7.9, .10,-1.05,.05],[3.4,168.9,7.7, .10,-1.95,-.05],
  # sobrancelha
  [1.4,171.3,9.3, .1,-1.0,-.45],[3.6,172.1,8.9, .1,-.55,-.25],[6.1,171.2,6.6, .15,-.8,.1],[0,171.5,9.4, 0,-.7,-.25],
  # nariz curto e arrebitado
  [0,169.0,9.5, 0,-1.35,-.85],[0,167.0,10.6, 0,-1.05,-1.35],[0,165.6,11.45, 0,-.35,-1.55],[0,164.5,9.8, 0,-.05,-.75],[1.75,165.2,9.0, -.45,-.10,-.35],
  # boca pequena, cantos pra cima
  [2.65,162.35,7.7, -.40,.55,.25],[0,163.0,9.5, 0,.15,-.45],[0,162.4,8.8, 0,.10,-.35],[0,161.5,9.05, 0,.35,-.45],[1.3,162.9,9.0, -.15,.15,-.2],[1.3,161.7,8.6, -.15,.35,-.2],
  # queixo e bochechas
  [0,159.4,8.6, 0,1.0,-.75],[0,157.8,6.8, 0,1.2,-.6],[2.5,158.6,6.6, -.25,1.1,-.3],[5.6,161.2,2.0, .1,.9,.4],[4.7,163.5,6.0, .75,.1,.65],[5.6,166.5,5.4, .65,-.3,.55],[6.6,168.5,3.0, .5,-.5,.3],[4.0,160.6,5.4, .45,.9,.5],
  # orelhas e nuca
  [8.6,169,-1.2, .15,-1.2,0],[7.2,165.5,-.6, .2,-.6,0],[0,166,-8.3, 0,.4,.3],[0,157.5,3.0, 0,1.0,.1],[0,156,2.3, 0,.3,0],[6.0,157.5,-3, 0,.2,0],[0,154,-12, 0,0,0],[9,155.5,-4, 0,0,0]]
if __name__=='__main__':
    import cv2
    Tx="/tmp/corpo/ubc/Base Characters/Textures/"
    for s,quem in (('m','homem'),('f','mulher'),('m','menino')):
        o,J,_=base(s);t=cv2.imread(Tx+{'m':"T_Superhero_Male_Ligh.png",'f':"T_Superhero_Female_Light_BaseColor.png"}[s])[...,::-1]/255.;partes=[]
        corpo=max(o,key=lambda m:len(m['P']));i,inv=solda(corpo['P']);Q=corpo['P'][i];Wq=corpo['W'][i];Ts=inv[corpo['I']]
        for m in o:
            m['orig']=m['P'].copy()
        if quem=='menino':
            cab=Wq[:,ID['Head']]+Wq[:,ID['neck_01']];mao=sum(Wq[:,ID[b]] for b in BONES if any(k in b for k in('hand','thumb','index','middle','ring','pinky')));pe=sum(Wq[:,ID[b]] for b in BONES if 'foot' in b or 'ball' in b)
            m=np.clip(1-np.clip(cab*1.5,0,1)-mao-pe*.7,0,1);Q=taubin(Q,vizinhos(Ts,len(Q)),m,70);corpo['P']=Q[inv];T=TPS(*esp(R_MENINO))
            for m in o:
                w=np.clip((m['orig'][:,1]-1.545)/.03,0,1)[:,None]*(np.abs(m['orig'][:,0])<.13)[:,None];m['P']=m['P']*(1-w)+T(m['P'])*w
            Jn=None
            for m in o:m['P'],Jn=proporcao(m['P'],m['W'],J,CRIANCA)
            J=Jn;e=1.05;chao=corpo['P'][:,1].min()
            for m in o:m['P']=(m['P']-[0,chao,0])*e
            J=(J-[0,chao,0])*e
        for m in o:
            i,inv=solda(m['orig']);m['N']=normais(m['P'],m['I'],inv);c=np.ones((len(m['P']),3))*.2;tp=0;br=.2
            if 'Eyes' in m['nome']:c[:]=(.42,.24,.11);tp=3
            elif 'Hair' in m['nome']:c[:]=(.10,.07,.06);tp=2
            else:
                h,w=t.shape[:2];c=t[(m['U'][:,1]*h).astype(int).clip(0,h-1),(m['U'][:,0]*w).astype(int).clip(0,w-1)];tp=np.where(m['orig'][:,1]>1.55,1,np.where(np.abs(m['orig'][:,0])>.66,1,0));c=np.where(tp[:,None]==1,c,[.75,.13,.16])
            u=m['U'].copy()
            if 'Eyes' in m['nome']:
                for s_ in(1,-1):
                    k=np.sign(m['P'][:,0])==s_;q=m['P'][k];ce=(q.max(0)+q.min(0))/2;r=(q[:,0].max()-q[:,0].min())/2;u[k]=np.c_[.5+(q[:,0]-ce[0])/r*.44,.5-(q[:,1]-ce[1])/r*.44]
            partes.append(dict(P=m['P'],N=m['N'],U=u,I=m['I'],W=m['W'],C=c,tipo=tp,brilho=br))
        print(quem,'altura',round(max(p['P'][:,1].max() for p in partes),3));empacota(f'/tmp/corpo/{quem}.bin',partes,J)
