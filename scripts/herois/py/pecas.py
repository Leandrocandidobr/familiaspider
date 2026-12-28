# peças de roupa por cima do corpo adulto de base (depois tudo muda de proporção junto)
import numpy as np
from scipy.spatial import cKDTree
from forma import *
from cabelo import tubo
class Veste:
    def __init__(s,corpo,J):
        s.P=corpo['P'];s.W=corpo['W'];s.I=corpo['I'];s.J=J;s.t=cKDTree(s.P)
    def pesos(s,Q,so=None,k=6):
        d,i=s.t.query(Q,k);w=1/(d+.004)**2;w/=w.sum(1,keepdims=True);W=(s.W[i]*w[...,None]).sum(1)
        if so is not None:
            m=np.zeros(NB);m[[ID[b] for b in so]]=1;W=W*m;z=W.sum(1)<1e-6;W[z,ID[so[0]]]=1
        return W/W.sum(1,keepdims=True)
    def corte(s,c,n,perto,na=28):
        """o contorno do corpo num plano, em volta de c: raio por ângulo"""
        c=np.array(c,float);n=np.array(n,float);n/=np.linalg.norm(n);a=np.array([0,0,1.]) if abs(n[2])<.9 else np.array([1.,0,0]);u=np.cross(a,n);u/=np.linalg.norm(u);v=np.cross(n,u)
        T=s.P[s.I];d=(T-c)@n;m=((d.min(1)<0)&(d.max(1)>=0))&(np.linalg.norm(T.mean(1)-c,axis=1)<perto);pts=[]
        for t,e in zip(T[m],d[m]):
            for i,j in((0,1),(1,2),(2,0)):
                if (e[i]<0)!=(e[j]<0):pts.append(t[i]+(t[j]-t[i])*(e[i]/(e[i]-e[j])))
        q=np.array(pts)-c;th=np.arctan2(q@v,q@u);r=np.hypot(q@u,q@v);A=np.arange(na)*2*np.pi/na;R=np.zeros(na)
        for k,x in enumerate(A):
            w=np.exp(-(np.angle(np.exp(1j*(th-x)))/.13)**2);R[k]=(w*r).sum()/max(1e-9,w.sum())
        return u,v,n,A,R
    def anel(s,c,n,perto,perfil,na=28,so=None,cor=(1,1,1),**k):
        """uma faixa em volta: perfil = [(ao longo, pra fora),...] fechado"""
        u,v,n,A,R=s.corte(c,n,perto,na);m=len(perfil);P=[]
        # o corpo muda ao longo: lê o raio em cada altura do perfil
        hs=sorted(set(round(h,4) for h,_ in perfil));Rh={h:s.corte(np.array(c)+n*h,n,perto,na)[4] for h in hs}
        for a_i,a in enumerate(A):
            for h,o in perfil:P.append(np.array(c)+n*h+(u*np.cos(a)+v*np.sin(a))*(Rh[round(h,4)][a_i]+o))
        P=np.array(P);I=[]
        for i in range(na):
            for j in range(m):
                a,b=i*m+j,i*m+(j+1)%m;c2,d=((i+1)%na)*m+j,((i+1)%na)*m+(j+1)%m;I+=[[a,b,d],[a,d,c2]]
        I=np.array(I);I=virado(P,I,np.array(c),n);return dict(P=P,I=I,W=s.pesos(P,so),C=np.tile(np.array(cor,float),(len(P),1)),**k)
def virado(P,I,c,n):
    f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);m=P[I].mean(1)-c;V=np.einsum('ij,ij->i',f,P[I].mean(1)-P.mean(0)).sum();return I if V>0 else I[:,::-1]
def loft(secoes,fecha=(True,True)):
    """seções (n pontos cada) costuradas; tampa as pontas"""
    n=len(secoes[0]);P=np.concatenate(secoes);I=[]
    for i in range(len(secoes)-1):
        for k in range(n):
            a,b=i*n+k,i*n+(k+1)%n;I+=[[a,b,b+n],[a,b+n,a+n]]
    P=list(P)
    for e,f in((0,fecha[0]),(len(secoes)-1,fecha[1])):
        if f:
            P.append(np.mean(secoes[e],0));q=len(P)-1
            for k in range(n):
                a,b=e*n+k,e*n+(k+1)%n;I.append([b,a,q] if e==0 else [a,b,q])
    P=np.array(P);I=np.array(I);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]])
    if np.einsum('ij,ij->i',f,P[I].mean(1)-P.mean(0)).sum()<0:I=I[:,::-1]
    return P,I
def bota(J,lado,cano=.30,cor=(1,1,1),sola=(.95,.93,.9),grossa=.024,larg=1.,veste=None,folga=.007):
    """bota de herói: meia lisa do bico ao cano, com solado"""
    s=1 if lado=='l' else -1;X=J[ID['foot_'+lado]][0];N=20;S=[];pes=[];A=np.arange(N)*2*np.pi/N
    # centro (y,z), direção do eixo (graus: 0 = pra frente, 90 = pra cima), meia largura, meia altura
    sec=[(.062,.152,.020,.150,.020),(.080,.143,.017,.143,.037),(.092,.121,.016,.121,.048),(.102,.092,.016,.092,.0555),(.113,.055,.016,.050,.0555),(.128,.020,.016,.000,.052),(.145,-.008,.016,-.055,.048),(.158,-.020,.018,-.108,.0465),(.168,-.027,.034,-.142,.0455),(.177,-.030,.075,-.143,.0445),(.188,-.031,.120,-.130,.0425)]
    for fy,fz,by,bz,w in sec:
        c=np.array([X+s*.004,(fy+by)/2,(fz+bz)/2]);v=np.array([0,fy-by,fz-bz])/2;S.append(c+np.outer(np.sign(np.cos(A))*np.abs(np.cos(A))**.80*w*larg,[1.,0,0])+np.outer(np.sign(np.sin(A))*np.abs(np.sin(A))**.80,v))
    if veste is not None:
        for y in np.linspace(.215,cano,4):
            c=np.array([X,y,np.interp(y,[.09,.30,.54],[-.083,-.060,-.036])]);u,v,n,A2,R=veste.corte(c,[0,1,0],.13,N)
            ex=np.array([1.,0,0]);ez=np.array([0,0,1.]);R2=[np.interp(np.arctan2((ex*np.cos(a)+ez*np.sin(a))@v,(ex*np.cos(a)+ez*np.sin(a))@u)%(2*np.pi),np.r_[A2,2*np.pi],np.r_[R,R[0]]) for a in A];S.append(np.array([c+(ex*np.cos(a)+ez*np.sin(a))*(r+folga+(.004 if y>cano-.02 else 0)) for a,r in zip(A,R2)]))
        # a boca do cano vira pra dentro
        S.append(S[-1]*[1,1,1]+[0,.010,0]);t=S[-1].copy();c=t.mean(0);S.append(c+(t-c)*.90-[0,.012,0])
    # todas as seções no mesmo sentido, começando do mesmo lado
    for i in range(1,len(S)):
        best=min(((np.linalg.norm(np.roll(q,k,0)-S[i-1],axis=1).sum(),k,d) for d,q in enumerate((S[i],S[i][::-1])) for k in range(N)),key=lambda x:x[0]);S[i]=np.roll(S[i] if best[2]==0 else S[i][::-1],best[1],0)
    P,I=loft(S,(True,False));P[:,1]=np.maximum(P[:,1],.014);y,z=P[:,1],P[:,2];W=np.zeros((len(P),NB));k=np.clip((y-.080)/.085,0,1);b=np.clip((z-.035)/.05,0,1)*(1-k);W[:,ID['calf_'+lado]]=k;W[:,ID['ball_'+lado]]=b;W[:,ID['foot_'+lado]]=1-k-b
    cano_=dict(P=P,I=I,W=W,C=np.tile(np.array(cor,float),(len(P),1)))
    # solado: o contorno do pé, levantado
    t=np.linspace(0,2*np.pi,30,endpoint=False);zz=.001+.157*np.cos(t);ww=np.interp(zz,[-.156,-.142,-.10,-.03,.04,.09,.135,.158],[.010,.033,.045,.044,.053,.057,.044,.010]);cont=np.c_[X+s*.004+np.sign(np.sin(t))*ww*larg*1.06,zz-.004]
    L=[]
    for h,o in((0,-.004),(.004,.001),(grossa-.004,.003),(grossa,.000),(grossa+.001,-.012)):
        c=cont.mean(0);d=cont-c;L.append(np.c_[c[0]+d[:,0]*(1+o/.045),np.full(len(t),h)+.006*np.clip((cont[:,1]-.09)/.06,0,1)**2,c[1]+d[:,1]*(1+o/.15)])
    L.insert(1,L[0]+[0,.0005,0]);P,I=loft(L);W=np.zeros((len(P),NB));b=np.clip((P[:,2]-.035)/.05,0,1);W[:,ID['ball_'+lado]]=b;W[:,ID['foot_'+lado]]=1-b
    # por baixo, borracha escura
    C=np.tile(np.array(sola,float),(len(P),1));n=len(L[0]);C[:n]=C[len(L)*n]=[.13,.12,.15]
    return cano_,dict(P=P,I=I,W=W,C=C,tipo=5)
def capuz(J,veste,cor,forro,alto=1.):
    """capuz caído nas costas: um rolo em volta do pescoço, fundo atrás"""
    N=36;S=[];K=[];pe=J[ID['neck_01']]
    for i in range(N):
        a=2*np.pi*i/N;t=(1-np.cos(a))/2  # 0 na frente, 1 atrás
        d=np.array([np.sin(a),0,np.cos(a)]);r=np.array([.098+.030*np.sin(np.pi*t)**2,0,.088+.020*t]);c=np.array([0,1.488+.030*t-.030*(1-t)**2,-.030-.010*t])+d*r
        out=d+np.array([0,.25,0]);out/=np.linalg.norm(out);up=np.array([0,1.,0]);w=.017+.020*t;h=.020+.020*t
        prof=[(-.6,-1.1),(-1,-.2),(-.75,.65),(0,1),(.75,.75),(1.05,0),(.95,-1.0-2.6*t**3),(.35,-1.35-3.4*t**3)]
        S.append(np.array([c+out*x*w+up*y*h for x,y in prof]));K.append([forro if j in(0,1,2) else cor for j in range(8)])
    n=8;P=np.concatenate(S);C=np.array([c for k in K for c in k],float);I=[]
    for i in range(N):
        for k in range(n):
            a,b=i*n+k,i*n+(k+1)%n;c,d=((i+1)%N)*n+k,((i+1)%N)*n+(k+1)%n;I+=[[a,b,d],[a,d,c]]
    I=np.array(I);P*=[1,alto,1];P[:,1]+=1.49*(1-alto);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);cen=np.repeat(np.array([s.mean(0) for s in S]),n,0)
    if np.einsum('ij,ij->i',f,P[I].mean(1)-cen[I].mean(1)).sum()<0:I=I[:,::-1]
    W=np.zeros((len(P),NB));W[:,ID['spine_03']]=.88;W[:,ID['neck_01']]=.12;return dict(P=P,I=I,W=W,C=C,brilho=.1)
def oculos(cen,larg,alt,meio,z,cor,fio=.0022,quadrado=2.6,haste=.075,abre=1.0,ry=0.):
    """armação: dois aros, a ponte e as hastes; cen = altura dos olhos"""
    L=[]
    for s in(1,-1):
        t=np.linspace(0,2*np.pi,25)[:-1];x=np.sign(np.cos(t))*np.abs(np.cos(t))**(2/quadrado)*larg;y=np.sign(np.sin(t))*np.abs(np.sin(t))**(2/quadrado)*alt;C=np.c_[s*(meio+larg+x),cen+y,z-.35*np.maximum(0,np.abs(meio+larg+x)-.02)**1.3*1.2+0*x]
        n=len(C);P=[];I=[]
        for i in range(n):
            T=C[(i+1)%n]-C[i-1];T/=np.linalg.norm(T);B=np.array([0,0,1.]);S=np.cross(T,B)
            for k in range(5):P.append(C[i]+S*np.cos(k*2*np.pi/5)*fio+B*np.sin(k*2*np.pi/5)*fio)
        for i in range(n):
            for k in range(5):a,b=i*5+k,i*5+(k+1)%5;c,d=((i+1)%n)*5+k,((i+1)%n)*5+(k+1)%5;I+=[[a,b,d],[a,d,c]]
        L.append((np.array(P),np.array(I)[:, ::-1] if s<0 else np.array(I),np.tile(cor,(len(P),1))))
        fora=C[np.argmax(np.abs(C[:,0]))]+[0,alt*.35,0];L.append(tubo(np.array([fora,fora+[s*.004,0,-.02],[s*abre*haste,cen+alt*.4,-.005],[s*abre*haste,cen-alt*.4,-.03]]),[fio]*4,[fio*1.4]*4,np.array([1.,0,0]),5,cor))
    p=[[x,cen+alt*.30-.10*abs(x),z+.002-2*x*x] for x in np.linspace(-meio-.002,meio+.002,5)];L.append(tubo(np.array(p),[fio]*5,[fio]*5,np.array([0,1.,0]),5,cor));return L
def lentes(cen,larg,alt,meio,z,cores,quadrado=2.6):
    """o reflexo nas lentes: duas faixas inclinadas em cada uma, longe da íris"""
    L=[]
    for s in(1,-1):
        for (u0,u1),cor in zip(((.42,.68),(.76,.85)),cores):
            P=[]
            for v in np.linspace(-.86,.86,5):
                for u_ in(u0,u1):
                    a=np.clip(u_+.22*v,-.90,.93);a=np.sign(a)*min(abs(a),max(0,1-abs(v)**quadrado)**(1/quadrado)*.97);x=meio+larg+a*larg;P.append([s*x,cen+v*alt,z+.0012-.35*max(0,x-.02)**1.3*1.2])
            I=[]
            for i in range(4):a,b=2*i,2*i+1;I+=[[a,b,b+2],[a,b+2,a+2]]
            I=np.array(I);L.append((np.array(P),I[:,::-1] if s<0 else I,np.tile(cor,(10,1))))
    return L
def tampas(cen,larg,alt,meio,z,cor,quadrado=2.6):
    """as lentes escuras"""
    L=[]
    for s in(1,-1):
        t=np.linspace(0,2*np.pi,25)[:-1];x=np.sign(np.cos(t))*np.abs(np.cos(t))**(2/quadrado)*larg;y=np.sign(np.sin(t))*np.abs(np.sin(t))**(2/quadrado)*alt;P=[[s*meio+s*larg,cen,z+.0012]]
        for r in(.55,1.):P+=[[s*(meio+larg+a*r),cen+b*r,z-.0004+.0014*(1-r)-.35*max(0,abs(meio+larg+a*r)-.02)**1.3*1.2] for a,b in zip(x,y)]
        I=[[0,1+k,1+(k+1)%24] for k in range(24)]
        for k in range(24):a,b=1+k,1+(k+1)%24;I+=[[a,a+24,b+24],[a,b+24,b]]
        I=np.array(I);P=np.array(P);L.append((P,I[:,::-1] if s<0 else I,np.tile(cor,(len(P),1))))
    return L
