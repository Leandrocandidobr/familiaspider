# a gente da rua: corpos leves (uns 1000 e uns 300 triângulos), com 20 ossos, que o jogo pinta e repete às centenas
import sys,json,struct,pickle,numpy as np
from forma import *
from corpo import taubin,proporcao,CRIANCA
from cabelo import Cabeca
from clipes import mats,qmat
import fast_simplification as fs
from scipy.spatial import cKDTree
OS=['pelvis','spine_01','spine_02','spine_03','neck_01','Head']+[f'{b}_{s}' for s in 'lr' for b in('clavicle','upperarm','lowerarm','hand')]+[f'{b}_{s}' for s in 'lr' for b in('thigh','calf','foot')]
OI={b:i for i,b in enumerate(OS)};NO=len(OS)
def junto(b):
    if b in OI:return b
    s=b[-1];return 'foot_'+s if b.startswith('ball') else 'hand_'+s
MAPA=np.array([OI[junto(b)] for b in BONES])
PO=[-1 if pai(b) is None else OI[pai(b)] for b in OS]
YF=[-.05,0,.071,.535,.944,1.055,1.291,1.418,1.485,1.55,1.655,1.767,2];YM=[-.05,0,.086,.542,.971,1.072,1.311,1.455,1.52,1.6,1.6985,1.81,2.04]
XF=[0,.152,.392,.641,.834,1.4];XM=[0,.212,.463,.706,.929,1.5]
def canon(Q,sexo):
    if sexo=='m':return Q.copy()
    B=Q.copy();B[:,1]=np.interp(Q[:,1],YF,YM);a=(np.abs(Q[:,0])>.15)&(Q[:,1]>1.2);B[a,0]=np.sign(Q[a,0])*np.interp(np.abs(Q[a,0]),XF,XM);return B
def deca(B,s):# do corpo do homem pro da mulher (peças feitas nas medidas dele)
    if s=='m':return B.copy()
    Q=B.copy();Q[:,1]=np.interp(B[:,1],YM,YF);a=(np.abs(B[:,0])>.21)&(B[:,1]>1.2);Q[a,0]=np.sign(B[a,0])*np.interp(np.abs(B[a,0]),XM,XF);k=~a&(B[:,1]>.5);Q[k,0]*=.93;Q[k,2]*=.96;return Q
def Wde(n,*pesos):
    W=np.zeros((n,NB))
    for b,p in pesos:W[:,ID[b]]+=p
    return W/np.maximum(1e-9,W.sum(1,keepdims=True))
def grade(P,nu,nv,volta=True,vira=False):
    """P em linhas de nu pontos; volta: fecha a roda"""
    I=[]
    for j in range(nv-1):
        for i in range(nu if volta else nu-1):
            a,b=j*nu+i,j*nu+(i+1)%nu;c,d=a+nu,b+nu;I+=[[a,b,d],[a,d,c]]
    I=np.array(I);return I[:,::-1] if vira else I
def caixa(c,t,ch=.0):
    x,y,z=np.array(t)/2;P=[];I=[]
    for ax in range(3):
        for s in(1,-1):
            u=(ax+1)%3;v=(ax+2)%3;q=np.zeros((4,3));q[:,ax]=s*np.array(t)[ax]/2;q[:,u]=np.array([-1,1,1,-1])*(np.array(t)[u]/2-ch);q[:,v]=np.array([-1,-1,1,1])*(np.array(t)[v]/2-ch);o=len(P)*4;P.append(q);I+=[[o,o+1,o+2],[o,o+2,o+3]] if s>0 else [[o,o+2,o+1],[o,o+3,o+2]]
    return np.concatenate(P)+np.array(c),np.array(I)
def el_az(az,el):
    a=np.radians(az);e=np.radians(el);return np.stack([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)],-1)
class Peca:
    def __init__(s):s.L=[]
    def poe(s,P,I,W,tipo,B=None,N=None):
        P=np.asarray(P,float);I=np.asarray(I,int);s.L.append(dict(P=P,I=I,W=W,t=tipo,B=P if B is None else B,N=N))
def cabelo(p,cab,estilo,fino):
    NA,NE=((20,7) if estilo in('maria','cacho') else (14,5)) if fino else (8,3);az=np.linspace(-180,180,NA,endpoint=False);A=np.abs(az)
    LIN={'homem':[47,44,31,14,-3,-17,-25],'mulher':[50,45,30,14,0,-14,-22]}
    linha=np.interp(A,[0,40,62,75,95,120,180],LIN['homem' if estilo in('curto','lado','velho','raspado') else 'mulher'])
    gordo=0. if fino else .007
    def capa(esp_,lin=linha,tipo=1,topo=90.,dentro=.004):
        R=[];lin=np.minimum(lin,topo);esp=lambda a,e,v:esp_(a,e,v)+gordo
        for j in range(NE+1):
            v=max(0,j-1)/(NE-1);e=lin+(topo-lin)*v**.9
            for a_,e_,l_ in zip(az,e,lin):
                q,n=cab.em(el_az(a_,min(89.,e_)));R.append(q+n*(-dentro if j==0 else esp(a_,e_,v)))
        P=np.array(R);I=grade(P,NA,NE+1,vira=True)
        if topo>=89:
            q,n=cab.em([0,1,0]);P=np.r_[P,[q+n*esp(0.,89.,1.)]];k=NE*NA;I=np.r_[I,[[k+(i+1)%NA,k+i,len(P)-1] for i in range(NA)]]
        p.poe(P,I,Wde(len(P),('Head',1)),tipo)
    def cortina(y1,folga,az0=48,cai=0.):
        nu,nv=(13,5) if fino else (7,3);a=np.linspace(az0,360-az0,nu);R=[];Wt=[]
        for j in range(nv):
            t=j/(nv-1)
            for a_ in a:
                g=a_ if a_<=180 else a_-360;l=np.interp(abs(g),[0,40,62,75,95,120,180],LIN['mulher']);q,n=cab.em(el_az(g,l+18));y0=q[1];y=y0+(y1-y0)*t;r=np.radians(g);corpo=np.clip((1.50-y)/.08,0,1)
                rx=.086+folga+.012*np.sin(t*3.1);rz=.100+folga+.010*np.sin(t*3.1)+.030*corpo;x=np.sin(r)*rx*(1+.10*corpo);z=-.012+np.cos(r)*rz-.018*corpo
                if j==0:x,z=(q+n*(folga+.006))[[0,2]]
                R.append([x,y,z]);Wt.append(np.clip((t-.45)*1.4,0,.75) if cai else 0.)
        P=np.array(R);I=grade(P,nu,nv,False);W=Wde(len(P),('Head',1));k=np.array(Wt);W*=(1-k)[:,None];W[:,ID['spine_03']]+=k;p.poe(P,I,W,1)
    s=lambda x:np.clip(x,0,1)
    def tubo(C,r,nu,tipo=1,fecha=True):
        C=np.array(C);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);R=[]
        for c,t,r_ in zip(C,T,r):
            u=np.cross(t,[0,0,1.]);u/=max(1e-6,np.linalg.norm(u));v=np.cross(t,u)
            for i in range(nu):a=2*np.pi*i/nu;R.append(c+r_*(np.cos(a)*u+np.sin(a)*v))
        P=np.array(R);I=grade(P,nu,len(C));f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);
        if np.einsum('ij,ij->i',f,P[I].mean(1)-np.repeat(C,nu,0)[I].mean(1)).sum()<0:I=I[:,::-1]
        p.poe(P,I,Wde(len(P),('Head',1)),tipo)
    if estilo=='maria':
        # maria-chiquinha: repartido no meio, uma de cada lado, com elástico
        capa(lambda a,e,v:.012+.009*s((e-28)/45)-.007*np.exp(-(a/7)**2)*s((e-40)/20))
        for l in(1,-1):
            q,n=cab.em(el_az(l*112,34));n=np.array([l*.86,.42,-.28]);n/=np.linalg.norm(n);m=7 if fino else 4;t=np.linspace(0,1,m)
            C=[q+n*(.004+.078*np.sin(min(1,k*1.25)*1.57))+np.array([l*.012*k,.012*np.sin(3.14*k)-.150*k**1.7,-.014*k]) for k in t];tubo(C,.043*np.interp(t,[0,.12,.45,.8,1],[.34,.62,1,.80,.10]),7 if fino else 4)
            tubo([q+n*k for k in(.000,.010,.022,.030)],[.012,.024,.024,.012],7 if fino else 4,2)
    elif estilo=='cacho':
        # crespo e curtinho, em gomos
        capa(lambda a,e,v:.020+.012*s((e-30)/40)+.010*np.sin(np.radians(a*9))*np.sin(v*13.)*s(v*4)+.006*np.exp(-(a/40)**2)*s((e-40)/20))
    elif estilo=='raspado':capa(lambda a,e,v:.007)
    elif estilo=='curto':capa(lambda a,e,v:.013+.014*s((e-30)/40)+(.013*np.exp(-(a/42)**2)*np.exp(-((e-60)/18)**2)))
    elif estilo=='lado':capa(lambda a,e,v:.012+.016*s((e-30)/40)+.015*s(np.sin(np.radians(a+30)))*np.exp(-((e-62)/20)**2))
    elif estilo=='velho':capa(lambda a,e,v:.013*np.sin(np.pi*min(1,v*.86+.14))*np.clip((abs(a)-52)/22,0,1)+.0005,lin=np.where(A<56,34,linha),topo=34.)
    elif estilo=='bob':capa(lambda a,e,v:.017+.008*s((e-30)/50));cortina(1.545,.016)
    elif estilo=='longo':capa(lambda a,e,v:.015+.010*s((e-30)/50));cortina(1.285,.014,cai=1)
    elif estilo in('rabo','coque'):
        capa(lambda a,e,v:.011+.006*s((e-30)/50))
        q,n=cab.em(el_az(180,28 if estilo=='rabo' else 52))
        if estilo=='rabo':
            nu,nv=(6,6) if fino else (4,3);R=[]
            for j in range(nv):
                t=j/(nv-1);c=q+n*(.012+.055*np.sin(min(1,t*1.5)*1.57))+np.array([0,.02*np.sin(t*3.14)-.24*t**1.4,0]);r=.030*np.interp(t,[0,.25,.8,1],[.55,1,.75,.15])
                for i in range(nu):a=2*np.pi*i/nu;R.append(c+[r*np.cos(a),0.3*r*np.sin(a),r*np.sin(a)])
            P=np.array(R);p.poe(P,grade(P,nu,nv,vira=True),Wde(len(P),('Head',1)),1)
        else:
            nu,nv=(8,5) if fino else (5,4);R=[];c=q+n*.034
            for j in range(nv):
                f=np.pi*j/(nv-1)
                for i in range(nu):a=2*np.pi*i/nu;R.append(c+.040*np.array([np.sin(f)*np.cos(a),np.cos(f),np.sin(f)*np.sin(a)]))
            P=np.array(R);p.poe(P,grade(P,nu,nv,vira=True),Wde(len(P),('Head',1)),1)
    elif estilo=='capacete':
        capa(lambda a,e,v:.008,lin=linha-3*(A>60),topo=60.)
        rim=np.interp(A,[0,60,120,180],[33,20,2,-14])
        capa(lambda a,e,v:.030+.020*np.sin(np.pi*.5*min(1,v*1.5)),lin=rim,tipo=2)
        R=[]
        for k,(f,h) in enumerate(((0,0),(1,0),(1,-.007),(0,-.012))):
            for a_,r_ in zip(az,rim):q,n=cab.em(el_az(a_,r_+3));R.append(q+n*.030+el_az(a_,0)*f*(.030+.045*np.clip((abs(a_)-70)/110,0,1)+.012*np.clip(1-abs(a_)/40,0,1))+np.array([0,h-f*(.006+.020*np.clip((abs(a_)-90)/90,0,1)),0]))
        P=np.array(R);p.poe(P,grade(P,NA,4),Wde(len(P),('Head',1)),2)
        # a crista, da testa à nuca
        nu=9 if fino else 5;R=[]
        for g in np.linspace(0,1,nu):
            e=34+g*112;d=el_az(0,e) if e<=90 else el_az(180,180-e);q,n=cab.em(d);h=.050+.020*np.sin(np.pi*g)
            for x,k in((-.011,0),(-.009,1),(.009,1),(.011,0)):R.append(q+n*(.040+h*.42*k)+np.array([x,0,0]))
        P=np.array(R);I=[]
        for j in range(nu-1):
            for i in range(3):a=j*4+i;I+=[[a,a+4,a+1],[a+1,a+4,a+5]]
        k=(nu-1)*4;I+=[[0,1,2],[0,2,3],[k,k+2,k+1],[k,k+3,k+2]];p.poe(P,np.array(I),Wde(len(P),('Head',1)),2)
    elif estilo in('bone','gorro','balde'):
        rim=np.interp(A,[0,30,70,110,180],{'bone':[36,33,20,8,-2],'gorro':[38,34,20,8,-4],'balde':[34,32,22,14,8]}[estilo])
        if estilo!='balde':capa(lambda a,e,v:.010,lin=linha-3*(A>60),topo=60.)
        capa(lambda a,e,v:.022+.010*np.sin(np.pi*.5*min(1,v*1.6))+(.014*v if estilo=='gorro' else 0),lin=rim,tipo=2)
        if estilo=='bone':
            nu=7 if fino else 4;g=np.linspace(-46,46,nu);R=[]
            for k in(0,1):
                for g_ in g:
                    q,n=cab.em(el_az(g_,np.interp(abs(g_),[0,30,70],[37,34,21])));R.append(q+n*.020+(np.array([np.sin(np.radians(g_))*.02,-.012-.012*(abs(g_)/46)**2,.072*np.cos(np.radians(g_))**.5]) if k else 0))
            P=np.array(R);I=grade(P,nu,2,False);p.poe(np.r_[P,P-[0,.004,0]],np.r_[I,I[:,::-1]+len(P)],Wde(2*len(P),('Head',1)),2)
        if estilo=='balde':
            R=[]
            for k in(0,1):
                for a_,r_ in zip(az,rim):q,n=cab.em(el_az(a_,r_+4));R.append(q+n*.020+(el_az(a_,0)*.048-np.array([0,.030,0]) if k else 0))
            P=np.array(R);I=grade(P,NA,2);p.poe(np.r_[P,P-[0,.003,0]],np.r_[I,I[:,::-1]+len(P)],Wde(2*len(P),('Head',1)),2)
def maos(p,sexo,fino,J):
    for l in 'lr':
        s=1 if l=='l' else -1;n=6 if fino else 4;pf=[(.655,.030,.024),(.715,.030,.020),(.765,.040,.019),(.820,.037,.016),(.872,.026,.012),(.898,.010,.006)] if fino else [(.66,.030,.022),(.78,.040,.019),(.893,.020,.010)];R=[]
        for x,rz,ry in pf:
            for i in range(n):a=2*np.pi*i/n;R.append([s*x,1.455-.004+ry*np.sin(a)-.10*max(0,x-.80),-.058+rz*np.cos(a)+.05*max(0,x-.72)])
        P=np.array(R);I=grade(P,n,len(pf),vira=s<0);k=(len(pf)-1)*n;I=np.r_[I,[[k,k+i,k+i+1] if s<0 else [k,k+i+1,k+i] for i in range(1,n-1)]]
        if fino:# o polegar
            c=np.array([s*.735,1.449,-.028]);o=len(P);T=np.array([[0,.012,0],[0,-.012,0],[s*.03,0,-.006],[s*.052,-.006,.046]])+c;P=np.r_[P,T];q=np.array([[0,2,3],[2,1,3],[1,0,3],[0,1,2]]);I=np.r_[I,(q if s>0 else q[:,::-1])+o]
        Q=deca(P,sexo);W=Wde(len(P),('hand_'+l,1));p.poe(Q,I,W,6,B=P)
def pes(p,sexo,fino,J,salto=0.):
    for l in 'lr':
        s=1 if l=='l' else -1;n=10 if fino else 6;a=np.arange(n)*2*np.pi/n;cx=.116*s
        def anel(y,rx,z0,z1,b=.72):
            c=np.cos(a);z=(z0+z1)/2+(z1-z0)/2*np.sign(c)*np.abs(c)**b;return np.c_[cx+s*.004*np.maximum(0,c)+rx*np.sign(np.sin(a))*np.abs(np.sin(a))**.8*(.80+.20*np.cos(a*1.)),np.full(n,y),z]
        L=[anel(0,.047,-.142,.158),anel(.030,.050,-.146,.162),anel(.062,.044,-.140,.120),anel(.100,.040,-.132,-.005),anel(.150,.043,-.128,-.030)] if fino else [anel(0,.047,-.142,.158),anel(.045,.048,-.144,.150),anel(.140,.042,-.130,-.025)]
        P=np.concatenate(L);I=grade(P,n,len(L),vira=s>0 and False);k=0;I=np.r_[I,[[0,i+1,i] for i in range(1,n-1)]];f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);c=P.mean(0)
        if np.einsum('ij,ij->i',f,P[I].mean(1)-c).sum()<0:I=I[:,::-1]
        W=Wde(len(P),('foot_'+l,1));Q=deca(P,sexo);p.poe(Q,I,W,5,B=P)
def saia(p,sexo,fino,y1,abre=1.,frente=0.,tipo=3,y0=1.035):
    """saia, ou a barra de um casaco comprido (frente: graus abertos na frente)"""
    nu,nv=(16,4) if fino else (8,3);R=[];W=np.zeros((nu*nv,NB));A=np.linspace(frente,360-frente,nu,endpoint=frente>0);k=0
    for j in range(nv):
        t=j/(nv-1);y=y0+(y1-y0)*t;rx=np.interp(y,[y1,.80,.93,1.035],[.190+.045*abre,.192+.02*abre,.183,.150]);rz=np.interp(y,[y1,.80,.93,1.035],[.150+.055*abre,.158+.02*abre,.150,.118])
        for g in A:
            r=np.radians(g);x=np.sin(r)*rx;R.append([x,y,-.030+np.cos(r)*rz]);c='thigh_l' if x>0 else 'thigh_r';f=np.interp(t,[0,.35,1],[0,.30,.78])*np.clip(abs(x)/.09,.25,1);W[k,ID['pelvis']]=1-f;W[k,ID[c]]=f;k+=1
    P=np.array(R);I=grade(P,nu,nv,frente==0);Q=deca(P,sexo);p.poe(Q,I,W,tipo,B=P);p.poe(Q-[0,.002,0],I[:,::-1],W,tipo,B=P)
def coisa(p,sexo,q):
    if q=='mochila':
        P,I=caixa((0,1.275,-.205),(.27,.37,.13),.0);P[:,2]+=np.where((P[:,1]>1.4)&(P[:,2]<-.2),.035,0);P[:,0]*=np.where(P[:,1]>1.4,.80,1);b='spine_03'
    elif q=='bolsa':P,I=caixa((.222,.90,-.03),(.075,.20,.25));P[:,2]=-.03+(P[:,2]+.03)*np.where(P[:,1]>.9,.8,1.05);b='pelvis'
    elif q=='pasta':P,I=caixa((.985,1.452,-.055),(.29,.075,.39));b='hand_l'
    elif q=='sacola':P,I=caixa((-.99,1.452,-.055),(.33,.12,.27));b='hand_r'
    elif q=='cilindro':
        n=8;R=[]
        for y,ra in((1.05,.030),(1.075,.062),(1.36,.062),(1.41,.035),(1.44,.016)):
            for i in range(n):a=2*np.pi*i/n;R.append([ra*np.cos(a),y,-.215+ra*np.sin(a)])
        P=np.array(R);I=grade(P,n,5);o=4*n;I=np.r_[I,[[o,o+i+1,o+i] for i in range(1,n-1)],[[0,i,i+1] for i in range(1,n-1)]];b='spine_03'
    elif q=='celular':P,I=caixa((-.835,1.430,-.045),(.150,.012,.074));b='hand_r'
    p.poe(deca(P,sexo),I,Wde(len(P),(b,1)),7 if q=='celular' else 4,B=P)
def corpo_base(sexo,op):
    o,J,_=base(sexo);m=max(o,key=lambda m:len(m['P']));i,inv=solda(m['P']);Q=m['P'][i];Wq=m['W'][i];T=inv[m['I']];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])];B=canon(Q,sexo)
    cab=Wq[:,ID['Head']]+Wq[:,ID['neck_01']];liso=taubin(Q,vizinhos(T,len(Q)),np.clip(1-(1-op.get('fofo',0.))*np.clip(cab*1.5,0,1),0,1),110)
    N=normais(liso,T);x=np.abs(B[:,0]);y=B[:,1];arm=(x>.205)&(y>1.28);leg=(y<.985)&~arm;t=~arm&~leg
    f=np.zeros(len(Q));larg=op.get('calca',.016);f=np.where(leg,op.get('coxa',.010)+(larg-op.get('coxa',.010))*np.clip((.75-y)/.5,0,1),f);f=np.where(arm,op.get('manga',.013),f);f=np.where(t&(y<1.50),op.get('tronco',.014)+op.get('barriga',0.)*np.exp(-((y-1.10)/.11)**2)*np.clip((B[:,2]+.05)/.12,0,1),f);f*=np.clip((1.53-y)/.05,0,1)
    return dict(P=liso+N*f[:,None],I=T,W=Wq,B=B,J=J,cab=m)
def simplifica(P,I,alvo):
    if len(I)<=alvo:return P,I
    q,t=fs.simplify(P.astype(np.float32),I.astype(np.int32),target_count=int(alvo),agg=5);return q.astype(float),t.astype(int)
def leva_pesos(P,ref):
    """peso e medida de cada ponto novo, tirados do triângulo mais perto da malha cheia"""
    d,i=ref['kd'].query(P,k=6);w=1/np.maximum(1e-6,d)**2;w/=w.sum(1,keepdims=True);return np.einsum('nk,nkj->nj',w,ref['W'][i]),np.einsum('nk,nkj->nj',w,ref['B'][i])
def monta(nome,sexo,op):
    C=corpo_base(sexo,op);ref=dict(kd=cKDTree(C['P']),W=C['W'],B=C['B']);cen=C['P'][C['I']];Bc=C['B'][C['I']].mean(1);x=np.abs(Bc[:,0]);y=Bc[:,1];cabeca=(y>1.482)&(x<.14);fica=(x<.69)&(y>.105)&((y<1.525)|(x>.14))
    H=C['J'][ID['Head']];cab=Cabeca(C['P'],C['I'][(C['B'][C['I']][:,:,1]>1.56).all(1)],H+np.array([0,.118 if sexo=='m' else .112,0]));niveis=[]
    for fino in(True,False):
        p=Peca()
        for q,alvo in zip((cabeca,fica),op.get('tri',((320,100),(540,170)))):
            I=C['I'][q];u,iv=np.unique(I,return_inverse=True);P,T=simplifica(C['P'][u],iv.reshape(-1,3),alvo[0 if fino else 1]);W,B=leva_pesos(P,ref);p.poe(P,T,W,0,B=B)
        maos(p,sexo,fino,C['J']);pes(p,sexo,fino,C['J'])
        dy=0 if sexo=='m' else -.0
        cabelo(p,cab,op['cabelo'],fino)
        if 'saia' in op:saia(p,sexo,fino,*op['saia'])
        if 'casaco' in op:saia(p,sexo,fino,op['casaco'],.55,24,8)
        for q in op.get('leva',[])+['celular']:coisa(p,sexo,q)
        # tudo junto, nas proporções dele
        P=np.concatenate([l['P'] for l in p.L]);W=np.concatenate([l['W'] for l in p.L]);B=np.concatenate([l['B'] for l in p.L]);tp=np.concatenate([np.full(len(l['P']),l['t']) for l in p.L]);o=0;I=[]
        for l in p.L:I.append(l['I']+o);o+=len(l['P'])
        I=np.concatenate(I);cabelos=tp==1
        # o cabelo e o chapéu levam a medida da cabeça
        Q,J=proporcao(P,W,C['J'],op.get('prop',{}));ch=Q[tp==5][:,1].min();e=op.get('alt',1.);Q=(Q-[0,ch,0])*e;J=(J-[0,ch,0])*e
        # normais: macias no pano e no cabelo, retas nas caixas
        i,iv=solda(P,2e-4);N=normais(Q,I,iv);dur=(tp==4)|(tp==7)
        if dur.any():
            F=np.cross(Q[I[:,1]]-Q[I[:,0]],Q[I[:,2]]-Q[I[:,0]]);n2=np.zeros_like(Q)
            for k in range(3):np.add.at(n2,I[:,k],F)
            N[dur]=(n2/np.maximum(1e-12,np.linalg.norm(n2,axis=1))[:,None])[dur]
        W20=np.zeros((len(Q),NO));np.add.at(W20.T,MAPA,W.T);ix=np.argsort(-W20,1)[:,:2];w=np.take_along_axis(W20,ix,1);w/=np.maximum(1e-9,w.sum(1,keepdims=True))
        niveis.append(dict(P=Q,N=N,B=B,I=I,ix=ix,w=w[:,0],t=tp))
    print(nome,'altura',round(niveis[0]['P'][:,1].max(),2),'vértices',[len(n['P']) for n in niveis],'triângulos',[len(n['I']) for n in niveis]);return niveis,J
NORMAL={'clavicle':(.86,1,.94),'spine_03':(.90,1,.95),'spine_02':(.93,1,.98),'upperarm':(.96,.92,.92),'lowerarm':(.98,.94,.94)}
MOCA={'clavicle':(.94,1,1),'upperarm':(.97,.90,.90),'lowerarm':(.98,.90,.90),'calf':(.92,1,.92)}
GURI=dict(CRIANCA);GURI['Head']=(1.15,1.12,1.14);CRI=dict(CRIANCA);CRI['Head']=(.97,.97,.97)
# nome: sexo, feitio
GENTE={
 'rapaz':('m',dict(cabelo='curto',prop=NORMAL,alt=.955,calca=.020)),
 'terno':('m',dict(cabelo='lado',prop=NORMAL,alt=.965,calca=.017,tronco=.018,manga=.015,leva=['pasta'])),
 'mochileiro':('m',dict(cabelo='bone',prop=NORMAL,alt=.95,calca=.024,tronco=.022,manga=.020,leva=['mochila'])),
 'senhor':('m',dict(cabelo='velho',prop={**NORMAL,'thigh':(1,.97,1)},alt=.925,calca=.020,barriga=.045,tronco=.018)),
 'moca':('f',dict(cabelo='longo',prop=MOCA,alt=.925,calca=.012,tronco=.012,casaco=.60,leva=['bolsa'])),
 'saia':('f',dict(cabelo='bob',prop=MOCA,alt=.905,calca=-.001,coxa=.0,tronco=.011,saia=(.60,1.),leva=['bolsa'])),
 'jovem':('f',dict(cabelo='rabo',prop=MOCA,alt=.915,calca=.030,tronco=.018,manga=.017,leva=['mochila'])),
 'senhora':('f',dict(cabelo='coque',prop={**MOCA,'spine_02':(1.04,1,1.05)},alt=.875,calca=.0,coxa=.004,tronco=.018,barriga=.02,saia=(.50,.6),leva=['sacola'])),
 'bombeiro':('m',dict(cabelo='capacete',prop={**NORMAL,'spine_03':(.97,1,1.02),'spine_02':(.99,1,1.03)},alt=.965,calca=.030,tronco=.030,manga=.026,leva=['cilindro'])),
 # as crianças das histórias: cabeça de criança, e rosto desenhado de criança
 'menina':('m',dict(cabelo='maria',fofo=.6,prop=GURI,alt=1.10,calca=.004,coxa=.006,tronco=.014,manga=.012,saia=(.66,.9),tri=((460,120),(640,180)))),
 'menino':('m',dict(cabelo='cacho',fofo=.6,prop=GURI,alt=1.10,calca=.018,tronco=.016,manga=.016,tri=((460,120),(640,180)))),
 'crianca':('m',dict(cabelo='bone',prop=CRI,alt=1.12,calca=.018,tronco=.016,manga=.016,leva=['mochila'])),
}
# --- os movimentos ----------------------------------------------------------------
def eixo(a,b):
    a=np.array(a,float)/np.linalg.norm(a);b=np.array(b,float)/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c+1e-9)
def Rx(g):a=np.radians(g);return np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]])
def torce(d,g):
    d=np.array(d,float);d/=np.linalg.norm(d);a=np.radians(g);K=np.array([[0,-d[2],d[1]],[d[2],0,-d[0]],[-d[1],d[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
LOC=[ID[b] for b in OS]
JB=base('m')[1]
def junta_pernas(R,k):
    """as pernas mais retas e perto uma da outra; devolve o quanto o quadril sobe"""
    Q=qmat(R)
    for l in 'lr':
        s=1 if l=='l' else -1
        for b,g in(('thigh',(-2.,0,s*1.2)),('calf',(5.,0,0)),('foot',(-3.,0,0))):
            i=OI[b+'_'+l];a=qmat((Rx(g[0])@torce((0,0,1),g[2]))[None])[0];q=Q[:,i];q=q*np.sign(q@a)[:,None];q=q*k+a*(1-k);Q[:,i]=q/np.linalg.norm(q,axis=1,keepdims=True)
    return mats(Q)
def pe_no_chao(R,p):
    J=np.array([JB[ID[b]] for b in OS]);n=len(R);D={};X={};q=p.copy()
    for b in range(NO):
        if PO[b]<0:D[b]=R[:,b];X[b]=J[b]+p*J[0,1]
        else:D[b]=np.einsum('nij,njk->nik',D[PO[b]],R[:,b]);X[b]=X[PO[b]]+np.einsum('nij,j->ni',D[PO[b]],J[b]-J[PO[b]])
    y=np.minimum(X[OI['foot_l']][:,1],X[OI['foot_r']][:,1]);q[:,1]-=(y-J[OI['foot_l'],1])/J[0,1];return q
def clipe(A,n,fps,t0=0,t1=None,brac=None,laco=True,cabeca=0.,pernas=1.):
    Q,p=A[n];n_=len(Q);t1=(n_-1)/30 if t1 is None else t1;m=max(2,int(round((t1-t0)*fps)));T=t0+np.arange(m+1)/m*(t1-t0);f=T*30;i=np.minimum(n_-1,np.floor(f).astype(int));j=np.minimum(n_-1,i+1);s=(f-i)[:,None,None];q=Q[i]*(1-s)+np.where((Q[i]*Q[j]).sum(-1,keepdims=True)<0,-1,1)*Q[j]*s;q/=np.linalg.norm(q,axis=-1,keepdims=True);pp=p[i]*(1-s[...,0])+p[j]*s[...,0]
    R=mats(q)[:,LOC].copy()# locais, os 20
    if pernas<1:R=junta_pernas(R,pernas);pp=pe_no_chao(R,pp)
    if brac or cabeca:
        D=np.zeros_like(R)
        for b in range(NO):D[:,b]=R[:,b] if PO[b]<0 else np.einsum('nij,njk->nik',D[:,PO[b]],R[:,b])
        if cabeca:
            b=OI['Head'];D[:,b]=np.einsum('nij,jk->nik',D[:,OI['neck_01']],Rx(cabeca));R[:,b]=np.einsum('nji,njk->nik',D[:,PO[b]],D[:,b])
        for l,(bd,ad,tw,mao) in (brac or {}).items():
            e=np.array([1. if l=='l' else -1,0,0])
            # presos ao peito, não ao mundo
            G=D[:,OI['spine_03']];U=np.einsum('nij,jk->nik',G,torce(bd,0)@eixo(e,bd));L=np.einsum('nij,jk->nik',G,torce(ad,tw)@eixo(e,ad));M=np.einsum('nij,jk->nik',L,eixo(e,mao) if mao is not None else np.eye(3))
            for b,X in(('upperarm_'+l,U),('lowerarm_'+l,L),('hand_'+l,M)):b=OI[b];D[:,b]=X
            for b in('upperarm_'+l,'lowerarm_'+l,'hand_'+l):b=OI[b];R[:,b]=np.einsum('nji,njk->nik',D[:,PO[b]],D[:,b])
    return dict(q=qmat(R),p=pp,fps=m/(t1-t0),laco=laco)
def gesto(A,n,fps,dura,bracos=None,t0=0,laco=True,cabeca=None,pernas=1.,coxas=None,quadril=None):
    """um clipe de base, com os braços (e as coxas) levados por funções do tempo: u em voltas, 0..1"""
    c=clipe(A,n,fps,t0,t0+dura,laco=laco,pernas=pernas);R=mats(c['q']);k=len(R);u=np.linspace(0,1,k);D=np.zeros_like(R)
    for b in range(NO):D[:,b]=R[:,b] if PO[b]<0 else np.einsum('nij,njk->nik',D[:,PO[b]],R[:,b])
    if cabeca is not None:
        b=OI['Head']
        for i in range(k):
            x,y=cabeca(u[i]);a=np.radians(y);Y=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);D[i,b]=D[i,OI['neck_01']]@Y@Rx(x)
        R[:,b]=np.einsum('nji,njk->nik',D[:,PO[b]],D[:,b])
    if coxas is not None:
        for l in 'lr':
            s=1. if l=='l' else -1.
            for i in range(k):
                co,ca,pe=coxas(u[i],s);P=D[i,OI['pelvis']];base_=np.array([0,-1.,0])
                D[i,OI['thigh_'+l]]=P@eixo(base_,co);D[i,OI['calf_'+l]]=P@eixo(base_,ca);D[i,OI['foot_'+l]]=P@eixo(base_,ca)@Rx(pe)
            for b in('thigh_','calf_','foot_'):b=OI[b+l];R[:,b]=np.einsum('nji,njk->nik',D[:,PO[b]],D[:,b])
    if bracos is not None:
        for l in 'lr':
            s=1. if l=='l' else -1.;e=np.array([s,0,0])
            for i in range(k):
                bd,ad=[np.array(v)*[s,1,1] for v in bracos(u[i],s)[:2]];tw=(bracos(u[i],s)[2:] or (0,))[0]*s;G=D[i,OI['spine_03']];D[i,OI['upperarm_'+l]]=G@eixo(e,bd);D[i,OI['lowerarm_'+l]]=G@torce(ad,tw)@eixo(e,ad);D[i,OI['hand_'+l]]=D[i,OI['lowerarm_'+l]]
            for b in('upperarm_','lowerarm_','hand_'):b=OI[b+l];R[:,b]=np.einsum('nji,njk->nik',D[:,PO[b]],D[:,b])
    p=c['p'].copy()
    if quadril is not None:p+=np.array([quadril(x) for x in u])
    return dict(q=qmat(R),p=p,fps=(k-1)/dura,laco=laco)
def resgate(A):
    """de quem espera ajuda, de quem é levado e de quem ajuda"""
    S=lambda x:np.sin(2*np.pi*x);C=lambda x:np.cos(2*np.pi*x)
    return dict(
      # os dois braços no alto, abrindo e fechando: aqui, aqui!
      acena=gesto(A,'Idle_Loop',14,1.0,lambda u,s:((.52+.22*S(u),.82,.16),(.10+.62*S(u-.06),.96,.10)),cabeca=lambda u:(-8+3*S(2*u),5*S(u)),pernas=.5,quadril=lambda u:(0,.018*S(2*u),0)),
      # com medo, encolhido, as mãos na cabeça
      medo=gesto(A,'Crouch_Idle_Loop',14,.6,lambda u,s:((.72,.34,.62),(-.62,.72,-.02)),cabeca=lambda u:(20,4*S(3*u)),quadril=lambda u:(.006*S(4*u),0,0)),
      chora=clipe(A,'Crying',10),
      # nas costas de alguém: coxas pra frente e abertas, braços por cima dos ombros
      cavalinho=gesto(A,'Idle_Loop',8,1.6,lambda u,s:((.30,-.10+.02*S(u),.94),(-.62,-.42,.66)),cabeca=lambda u:(6+2*S(u),8*S(u)),coxas=lambda u,s:((s*.52,-.40,.80),(s*.20,-.88,-.42+.03*S(u)),14)),
      # caindo, braços e pernas pro ar
      cai=gesto(A,'Jump_Loop',14,.7,lambda u,s:((.80+.12*S(u+.25*s),.55+.30*S(u+.2*s),.12+.3*C(u+.3*s)),(.45+.4*C(u+.2*s),.82,.20+.3*S(u))),cabeca=lambda u:(-14,10*S(u)),coxas=lambda u,s:((s*.22,-.86,.34+.42*S(u+.25*s)),(s*.12,-.80,-.52+.32*S(u+.25*s+.1)),20)),
      # segurando a mangueira, com força
      mangueira=gesto(A,'Idle_Loop',12,1.0,lambda u,s:((.24,-.62,.62+.02*S(3*u)),(-.30,.02+.03*S(2*u),.95)) if s>0 else ((.42,-.84,-.10),(-.10,-.20,.97)),cabeca=lambda u:(-14,2*S(u)),coxas=lambda u,s:((s*.14,-.95,.34),(s*.08,-1.,.02),-2) if s>0 else ((s*.20,-.95,-.26),(s*.16,-.95,-.34),6),quadril=lambda u:(0,.030+.004*S(2*u),0)),
      # apontando pra cima e pra frente
      aponta=gesto(A,'Idle_Talking_Loop',11,1.8,lambda u,s:((.30,-.92,.22),(.10,-.82,.52)) if s>0 else ((.20,.34+.05*S(2*u),.92),(.02,.62+.06*S(2*u),.78)),cabeca=lambda u:(-20,-4),pernas=.35),
      abraca=gesto(A,'Idle_Loop',9,1.4,lambda u,s:((.46,-.30,.84),(-.66,-.02+.05*S(u),.74)),cabeca=lambda u:(14,12+3*S(u)),pernas=.3),
      sentachao=clipe(A,'GroundSit_Idle_Loop',9),
      cansa=clipe(A,'Idle_Tired_Loop',10),sim=clipe(A,'Yes',12,laco=False),
      # pendurado pelas mãos, as pernas pedalando
      pendura=gesto(A,'Idle_Loop',14,.8,lambda u,s:((.26,.96,.10),(.02,1.,.06)),cabeca=lambda u:(-16+4*S(u),14*S(.5*u)),coxas=lambda u,s:((s*.10,-.93,.26+.34*S(u+.25*s)),(s*.06,-.90,-.32+.26*S(u+.25*s+.12)),24)),
      # quem é seguro no colo ou pela mão no ar, contente
      voa=gesto(A,'Idle_Loop',10,1.2,lambda u,s:((.92,.30+.10*S(u),.10),(.86,.50+.10*S(u),.10)),cabeca=lambda u:(-10,8*S(u)),coxas=lambda u,s:((s*.14,-.95,-.10+.10*S(u+.2*s)),(s*.10,-.86,-.46+.1*S(u+.2*s)),26)))
def movimentos():
    A=pickle.load(open('/tmp/corpo/todos.pkl','rb'));tela={'r':((-.22,-.90,.30),(.42,.42,.80),-55,None)};foto={'r':((-.30,-.30,.90),(.42,.74,.52),-70,None),'l':((.30,-.34,.90),(-.44,.70,.54),70,None)};guarda={'r':((-.16,-.86,.42),(.16,.70,.70),0,None)};alca={'r':((-.20,-.86,.40),(.42,.86,.20),0,None)}
    M=dict(anda=clipe(A,'Walk_Loop',15),firme=clipe(A,'Walk_Formal_Loop',15),andatela=clipe(A,'Walk_Loop',15,brac=tela,cabeca=24),andaalca=clipe(A,'Walk_Loop',15,brac=alca),andachuva=clipe(A,'Walk_Loop',15,brac=guarda),corre=clipe(A,'Jog_Fwd_Loop',18),
      para=clipe(A,'Idle_Loop',10,pernas=.22),olha=clipe(A,'Idle_LookAround_Loop',9,pernas=.22),tela=clipe(A,'Idle_Loop',8,brac=tela,cabeca=26,pernas=.15),fala=clipe(A,'Idle_Talking_Loop',12,pernas=.25),fone=clipe(A,'Idle_TalkingPhone_Loop',11,pernas=.25),braco=clipe(A,'Idle_FoldArms_Loop',9,pernas=.25),foto=clipe(A,'Idle_Loop',6,brac=foto,cabeca=-10,pernas=.3),chuva=clipe(A,'Idle_Loop',8,brac=guarda,pernas=.2),festa=clipe(A,'Celebration',13),susto=clipe(A,'Surprise',14,laco=False),senta=clipe(A,'Sitting_Idle_Loop',9),danca=clipe(A,'Dance_Loop',15));M.update(resgate(A))
    return M
if __name__=='__main__':
    M=movimentos();cab=dict(ossos=OS,pai=PO,movimentos={},corpos={});dados=b'';lin=0
    for n,c in M.items():
        k=len(c['q']);cab['movimentos'][n]=[lin,k-1,round(float(c['fps']),4),int(c['laco'])];lin+=k;dados+=np.concatenate([np.round(np.clip(c['q'],-1,1)*32767).reshape(k,-1),np.round(np.clip(c['p'],-2,2)*16000)],1).astype(np.int16).tobytes()
        if len(dados)%4:dados+=b'\0\0'
    # as linhas têm número ímpar de int16: guardo tudo junto e sem emenda
    dados=b''.join(np.concatenate([np.round(np.clip(c['q'],-1,1)*32767).reshape(len(c['q']),-1),np.round(np.clip(c['p'],-2,2)*16000)],1).astype(np.int16).tobytes() for c in M.values());dados+=b'\0'*((4-len(dados)%4)%4);cab['linhas']=lin;print(lin,'linhas de movimento')
    guardado={}
    for nome,(sexo,op) in GENTE.items():
        ns,J=monta(nome,sexo,op);guardado[nome]=(ns,J);cab['corpos'][nome]=dict(juntas=[round(float(v),5) for v in np.array([J[ID[b]] for b in OS]).ravel()],niveis=[])
        for n in ns:
            q=len(n['P']);d=np.concatenate([np.round(n['P']*14000),np.zeros((q,1))],1).astype(np.int16).tobytes()+np.concatenate([np.round(np.clip(n['B'],-2,2)*14000),np.zeros((q,1))],1).astype(np.int16).tobytes()+np.concatenate([np.round(np.clip(n['N'],-1,1)*127),np.zeros((q,1))],1).astype(np.int8).tobytes()+np.c_[n['ix'],np.round(n['w']*255),n['t']].astype(np.uint8).tobytes()+n['I'].astype(np.uint16).tobytes();d+=b'\0'*((4-len(d)%4)%4)
            cab['corpos'][nome]['niveis'].append([len(dados),q,len(n['I'])]);dados+=d
    h=json.dumps(cab,separators=(',',':')).encode();h+=b' '*((4-len(h)%4)%4);b=struct.pack('<I',len(h))+h+dados;open('/tmp/corpo/sai/povo.bin','wb').write(b);pickle.dump((guardado,M,OS,PO),open('/tmp/povo.pkl','wb'));print(len(b)//1024,'KB')
