# os dois que não são gente: Shape, de pedra verde e folha, e Covid, preto, sarado, dentão branco e tentáculos
import sys,numpy as np,cv2
from forma import *
from corpo import empacota,taubin,proporcao
from cabelo import *
from herois import oclusao,cabecaW,SAI,HOMEM
from pessoa import olho_uv
import pinta
from scipy.spatial import cKDTree
def une_partes(L):
    P=[];I=[];o=0
    for p,i in L:P.append(p);I.append(i+o);o+=len(p)
    return np.concatenate(P),np.concatenate(I)
def base_corpo(prop,rosto,alt,musculo=1.,liso=30):
    o,J,_=base('m');corpo=max(o,key=lambda m:len(m['P']))
    for m in o:m['orig']=m['P'].copy();_,iv=solda(m['P']);m['Norig']=normais(m['P'],m['I'],iv)
    if musculo<1:
        i,iv=solda(corpo['orig']);Q=corpo['P'][i];Wq=corpo['W'][i];cab=Wq[:,ID['Head']];Q2=taubin(Q,vizinhos(iv[corpo['I']],len(Q)),np.clip(1-cab*1.5,0,1),liso);corpo['P']=(Q*musculo+Q2*(1-musculo))[iv]
    T=TPS(*esp(rosto))
    for m in o:
        w=np.clip((m['orig'][:,1]-1.545)/.03,0,1)[:,None]*(np.abs(m['orig'][:,0])<.13)[:,None];m['P']=m['P']*(1-w)+T(m['P'])*w
    for m in o:m['P'],Jn=proporcao(m['P'],m['W'],J,prop)
    ch=corpo['P'][:,1].min()
    for m in o:m['P']=(m['P']-[0,ch,0])*alt
    return o,corpo,J,(Jn-[0,ch,0])*alt
def lasca(c,n,r,h,lados=5,gira=0.,ponta=.0):
    """um cristal: prisma torto que afina"""
    n=n/np.linalg.norm(n);t=np.cross(n,[0,1,0] if abs(n[1])<.9 else [1,0,0]);t/=np.linalg.norm(t);b=np.cross(n,t);P=[]
    for z,k in((-.25,1.0),(.62,.78),(1.,ponta)):
        for j in range(lados):a=gira+2*np.pi*j/lados;P.append(c+n*h*z+(t*np.cos(a)+b*np.sin(a))*r*k)
    I=[]
    for q in range(2):
        for j in range(lados):a_,b_=q*lados+j,q*lados+(j+1)%lados;I+=[[a_,b_,b_+lados],[a_,b_+lados,a_+lados]]
    P=np.array(P);I=np.array(I);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]])
    if np.einsum('ij,ij->i',f,P[I].mean(1)-P.mean(0)).sum()<0:I=I[:,::-1]
    return facetas(P,I)
def facetas(P,I):return P[I].reshape(-1,3),np.arange(len(I)*3).reshape(-1,3)
def folha(c,n,d,comp,larg):
    """uma folha dobrada no meio"""
    n=n/np.linalg.norm(n);d=d-n*(d@n);d/=np.linalg.norm(d)+1e-9;s=np.cross(n,d);e=[(0,0,0),(.35,.5,.10),(.72,.34,.16),(1,0,.02),(.72,-.34,.16),(.35,-.5,.10),(.5,0,-.04)]
    P=np.array([c+d*comp*a+s*larg*b+n*comp*k for a,b,k in e]);return P,np.array([[0,1,6],[1,2,6],[2,3,6],[3,4,6],[4,5,6],[5,0,6]])
def perto(corpo,k=6):
    t=cKDTree(corpo['P'])
    def W(Q):
        d,i=t.query(Q,k);w=1/(d+.004)**2;w/=w.sum(1,keepdims=True);return (corpo['W'][i]*w[...,None]).sum(1)
    return W,t
def forte():
    q='forte';rng=np.random.default_rng(5)
    prop=dict(pelvis=(1.20,1.0,1.26),spine_01=(1.28,1.02,1.34),spine_02=(1.56,1.06,1.46),spine_03=(1.82,1.16,1.60),neck_01=(1.70,.55,1.50),Head=(1.06,.98,1.04),clavicle=(1.52,1.45,1.50),upperarm=(1.14,2.02,2.02),lowerarm=(1.16,2.20,2.20),hand=(1.80,1.80,1.85),thumb=(1.5,1.5,1.5),index=(1.42,1.55,1.55),middle=(1.42,1.55,1.55),ring=(1.42,1.55,1.55),pinky=(1.42,1.55,1.55),thigh=(1.58,.88,1.60),calf=(1.56,.84,1.58),foot=(1.46,1.20,1.32),ball=(1.40,1.20,1.25))
    rosto=[*[r for r in HOMEM if r[1]>150],[0,160.5,8.6, 0,-.5,.7],[4.7,161.5,6, .9,-.3,.4],[5.6,163,3, .8,-.2,.2],[2.4,172.0,9.2, 0,-.25,.75],[0,172,9.6, 0,-.2,.6],[0,166,11.2, 0,.2,-.5]]
    o,corpo,J0,J=base_corpo(prop,rosto,1.13);pele=np.array([.80,.80,.80])
    # pedra: placas de Voronoi por todo o corpo, com frestas
    X,Y,M=pinta.mapa(corpo,1024,corpo['orig'],corpo['Norig']);S=np.array([p for p in corpo['orig'][rng.permutation(len(corpo['orig']))]]);sem=[S[0]]
    for p in S[1:]:
        r=.058 if p[1]<1.50 else .050
        if min(np.linalg.norm(np.array(sem)-p,axis=1))>r:sem.append(p)
    sem=np.array(sem);t=cKDTree(sem);d,i=t.query(X.reshape(-1,3),3);d=d.reshape(1024,1024,3);i=i.reshape(1024,1024,3);fresta=(d[...,1]-d[...,0]);k=pinta.campos(X,Y);tom=rng.random(len(sem))[i[...,0]]
    folhas=np.minimum(.10-np.abs(np.sin(X[...,0]*21+X[...,1]*13)*np.sin(X[...,2]*19+X[...,1]*17))*.16,1)*.12
    rach=np.where(X[...,1]>1.56,.0009,.0036)-fresta*.5;rach=np.where((X[...,1]>1.575)&(X[...,1]<1.76)&(k['frente']>.15)&(k['ax']<.062),-1.,rach);musgo=np.where((k['cima']>.25)&(X[...,1]<1.56),(k['cima']-.45)*.05,-1.);musgo=np.maximum(musgo,np.where((X[...,1]<1.02)&(X[...,1]>.80)&~k['braco'],.012-np.abs(X[...,1]-.93-.03*np.sin(k['ax']*40))*.12,-1.))
    claro=(tom-.80)*.05;claro=np.minimum(claro,fresta*.5-.004);cv2.imwrite(SAI+q+'-cor.png',pinta.junta_mapas(rach,np.minimum(musgo,fresta*.5-.0015),claro)[...,::-1])
    # relevo: a altura das placas vira normal
    alt=np.clip(fresta/.014,0,1)**.5+.25*tom;gx=cv2.Sobel(cv2.GaussianBlur(alt,(0,0),1.1),cv2.CV_64F,1,0,ksize=3);gy=cv2.Sobel(cv2.GaussianBlur(alt,(0,0),1.1),cv2.CV_64F,0,1,ksize=3);nm=np.stack([.5-gx*.16,.5-gy*.16,np.clip(.45+.55*np.clip(fresta/.010,0,1),0,1)],2);cv2.imwrite(SAI+q+'-relevo.png',(np.clip(nm,0,1)[...,::-1]*255+.5).astype(np.uint8))
    partes=[];H=J[ID['Head']]
    for m in o:
        n=len(m['P']);_,iv=solda(m['orig']);m['N']=normais(m['P'],m['I'],iv);c=np.ones((n,3));tp=np.zeros(n);u_=m['U'];br=np.full(n,.42)
        if 'Eyes' in m['nome']:c[:]=(.95,.78,.10);tp[:]=3;u_=olho_uv(m,.46)
        elif 'Hair' in m['nome']:m['P'][:,1]=(m['P'][:,1]-m['P'][:,1].mean())*1.8+m['P'][:,1].mean()-.004;m['P'][:,2]+=.004;c[:]=(.10,.30,.14);tp[:]=5
        partes.append(dict(P=m['P'],N=m['N'],U=u_,I=m['I'],W=m['W'],C=c,tipo=tp,brilho=br))
    W,arv=perto(corpo);N0=normais(corpo['P'],corpo['I']);cr=[];fo=[];cf=[]
    def acha(cond,n,esp):
        ii=np.where(cond)[0];ii=ii[rng.permutation(len(ii))];L=[]
        for a in ii:
            if all(np.linalg.norm(corpo['P'][a]-corpo['P'][b])>esp for b in L):L.append(a)
            if len(L)>=n:break
        return L
    P0=corpo['orig'];ax=np.abs(P0[:,0]);cima=corpo['Norig'][:,1]
    for a in acha((ax>.13)&(ax<.24)&(P0[:,1]>1.40)&(cima>.35),16,.105):cr.append(lasca(corpo['P'][a],N0[a]+[np.sign(P0[a,0])*.35,.35,-.15],rng.uniform(.040,.062),rng.uniform(.13,.25),5,rng.uniform(0,6)))
    for a in acha((P0[:,2]<-.09)&(P0[:,1]>1.12)&(P0[:,1]<1.46)&(ax<.17),16,.095):cr.append(lasca(corpo['P'][a],N0[a]+[0,.55,0],rng.uniform(.034,.052),rng.uniform(.09,.19),5,rng.uniform(0,6)))
    for a in acha((ax>.46)&(ax<.60)&(P0[:,1]>1.40)&(cima>.1),8,.07):cr.append(lasca(corpo['P'][a],N0[a]+[np.sign(P0[a,0])*.5,.3,0],rng.uniform(.026,.040),rng.uniform(.07,.12),5,rng.uniform(0,6)))
    P,I=une_partes(cr);partes.append(dict(P=P,I=I,N=normais(P,I),W=W(P),C=np.tile([.42,.95,.62],(len(P),1))*(.8+.4*rng.random((len(P)//3,1)).repeat(3,0)),tipo=5,brilho=.95))
    # folhas: cabeleira, ombros, punhos, canelas e cintura
    def bota_folhas(cond,n,esp,c0,c1,sentido):
        for a in acha(cond,n,esp):
            d=np.array(sentido(P0[a]),float)+rng.normal(0,.35,3);l=rng.uniform(c0,c1);p,i=folha(corpo['P'][a]+N0[a]*.004,N0[a]+rng.normal(0,.25,3),d,l,l*.62);fo.append((p,i));cf.append(np.tile(np.array([.20,.62,.18])*(1-(b:=rng.random()))+np.array([.52,.86,.22])*b,(len(p),1))*np.array([1,.86,.86,1.1,.86,.86,.7])[:,None])
    bota_folhas((P0[:,1]>1.735)|((P0[:,1]>1.66)&(P0[:,2]<-.02)&(ax<.08)),190,.012,.050,.085,lambda p:[p[0]*4,.25+max(0,p[1]-1.74)*6,-1.])
    bota_folhas((ax>.10)&(ax<.25)&(P0[:,1]>1.42)&(cima>.15),70,.030,.060,.105,lambda p:[np.sign(p[0]),-.1,-.2]);bota_folhas((ax>.545)&(ax<.60)&(P0[:,1]>1.2),46,.018,.055,.085,lambda p:[-np.sign(p[0]),0,0]);bota_folhas((P0[:,1]>.28)&(P0[:,1]<.36),52,.020,.055,.085,lambda p:[0,1,0])
    P,I=une_partes(fo);partes.append(dict(P=P,I=I,N=normais(P,I),W=W(P),C=np.clip(np.concatenate(cf),0,1),tipo=5,brilho=.12,solto=np.tile([0,.1,.25,.5,.25,.1,.1],len(fo))))
    oclusao(partes);empacota(SAI+q+'.bin',partes,J,dict(tons=dict(a=0x2f9a5c,b=0x0b2f20,c=0x7fcf3a,d=0x6fe0a0),alto=1.36))
def covid():
    q='covid';rng=np.random.default_rng(9)
    prop=dict(pelvis=(1.02,1.0,1.04),spine_01=(1.02,1.02,1.06),spine_02=(1.14,1.04,1.14),spine_03=(1.24,1.06,1.20),neck_01=(1.25,.80,1.2),Head=(1.08,1.04,1.08),clavicle=(1.14,1.16,1.18),upperarm=(1.06,1.30,1.30),lowerarm=(1.08,1.30,1.30),hand=(1.22,1.20,1.22),thumb=(1.25,1.2,1.2),index=(1.30,1.12,1.12),middle=(1.30,1.12,1.12),ring=(1.30,1.12,1.12),pinky=(1.30,1.12,1.12),thigh=(1.14,1.0,1.16),calf=(1.12,1.0,1.14),foot=(1.10,1.05,1.12),ball=(1.10,1.05,1.12))
    # boca larga, sem nariz, orelhas somem
    rosto=[[0,181,-.5, 0,.4,0],[0,176.9,8.2, 0,.3,.4],[0,173,-10.8, 0,0,0],[0,169,9.5, 0,0,-.9],[0,167,10.6, 0,0,-1.9],[0,165.6,11.45, 0,.2,-2.6],[1.75,165.2,9, -.2,.2,-1.1],[0,163,9.5, 0,.6,.1],[0,161.5,9.05, 0,-.6,.3],[2.65,162.35,7.7, 1.2,.5,.6],[0,159.4,8.6, 0,-.9,.5],[0,157.8,6.8, 0,-1.0,.6],[4.7,163.5,6, .5,.2,.7],[5.6,161.2,2, .7,-.3,.5],[8.6,169,-1.2, -2.2,0,.4],[8.4,171.5,-1.4, -2.0,-.4,.3],[8.2,166.5,-.8, -1.9,.3,.3],[7.2,165.5,-.6, -.5,0,.2],[3.4,169.85,7.6, 0,.1,.2],[0,154,-12, 0,0,0],[9,155.5,-4, 0,0,0],[0,157.5,3, 0,-.3,.2]]
    o,corpo,J0,J=base_corpo(prop,rosto,1.05);X,Y,M=pinta.mapa(corpo,1024,corpo['orig'],corpo['Norig']);k=pinta.campos(X,Y)
    # veias roxas e escorridos de gosma
    x,y,ax=k['x'],k['y'],k['ax'];v=np.abs(np.sin(x*34+np.sin(y*21)*1.6+X[...,2]*16)*np.sin(y*27+np.sin(x*25)*1.3));veia=.0035-np.abs(v-.10)*.06;veia=np.where((y>1.53)&(k['frente']>.2),-1.,veia);brl=np.where(np.abs(np.sin(y*46+x*9)*np.sin(ax*52+y*13))>.93,.004,-1.)
    cv2.imwrite(SAI+q+'-cor.png',pinta.junta_mapas(veia,np.full_like(x,-1.),brl)[...,::-1])
    from pessoa import le_tex
    nm=le_tex("Normals Unity - Godot/T_Superhero_Male_Normal.png");nm=cv2.resize(nm,(1024,1024),interpolation=cv2.INTER_AREA);rel=nm.copy();rel[...,1]=1-rel[...,1];rel[...,2]=1;cv2.imwrite(SAI+q+'-relevo.png',(np.clip(rel,0,1)[...,::-1]*255+.5).astype(np.uint8))
    partes=[];olhos=[m for m in o if 'Eyes' in m['nome']][0]
    for m in o:
        if 'Hair' in m['nome'] or 'Eyes' in m['nome']:continue
        n=len(m['P']);_,iv=solda(m['orig']);m['N']=normais(m['P'],m['I'],iv);c=np.ones((n,3));tp=np.zeros(n);u_=m['U']
        if 'Eyes' in m['nome']:c[:]=(1.,.16,.45);tp[:]=3;u_=olho_uv(m,.40)
        partes.append(dict(P=m['P'],N=m['N'],U=u_,I=m['I'],W=m['W'],C=c,tipo=tp,brilho=np.full(n,.92)))
    H=J[ID['Head']];cent=H+np.array([0,.118,0])*1.05;cabF=corpo['I'][(corpo['orig'][corpo['I']][:,:,1]>1.545).all(1)];cab=Cabeca(corpo['P'],cabF,cent);W,arv=perto(corpo);N0=normais(corpo['P'],corpo['I'])
    # a boca: um rasgo escuro com duas fileiras de dentes
    def em(az,el):a=np.radians(az);e=np.radians(el);return cab.em([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)])
    B=[];nb=25
    curva=lambda t:(-20+15*t*t);abre=lambda t:9.2*np.sqrt(max(0,1-t*t))**.8
    for lin in(0,1):
        for i in range(nb):t=(i/(nb-1)*2-1);p,n=em(t*56,curva(t)+(abre(t) if lin else -abre(t)));B.append(p+n*.0035)
    for i in range(nb):t=(i/(nb-1)*2-1);p,n=em(t*56,curva(t));B.append(p-n*.002)
    B=np.array(B);I=[]
    for i in range(nb-1):I+=[[i,i+1,2*nb+i+1],[i,2*nb+i+1,2*nb+i],[2*nb+i,2*nb+i+1,nb+i+1],[2*nb+i,nb+i+1,nb+i]]
    I=np.array(I);f=np.cross(B[I[:,1]]-B[I[:,0]],B[I[:,2]]-B[I[:,0]]);I=I if f.sum(0)[2]>0 else I[:,::-1];partes.append(dict(P=B,I=I,N=normais(B,I),W=cabecaW(len(B)),C=np.tile([.30,.02,.09],(len(B),1)),tipo=5,brilho=.8))
    D=[]
    for cima in(1,0):
        nd=13
        for i in range(nd):
            t=(i+.5)/nd*2-1;l=abs(t);t0=t*.97;a0=abre(t0);p,n=em(t0*56,curva(t0)+(a0 if cima else -a0));q2,_=em(t0*56,curva(t0)+(a0 if cima else -a0)*(-.02));d=q2-p;c=(.90 if i%3!=1 else 1.12)*np.linalg.norm(d);d/=np.linalg.norm(d)+1e-9;D.append(lasca(p+n*.005-d*.004,d+n*.12,.0092*(1.12-.30*l),c*.96,6,.3,.42))
    P,I=une_partes(D);partes.append(dict(P=P,I=I,N=normais(P,I),W=cabecaW(len(P)),C=np.tile([.97,.97,.94],(len(P),1)),tipo=5,brilho=.8))
    # olhos: duas bolas acesas, por cima
    Q=[]
    for l in(1,-1):
        p,n=em(l*24,11);t=np.cross(n,[0,1,0]);t/=np.linalg.norm(t);b=np.cross(t,n);A=np.arange(18)*2*np.pi/18;an=[p-n*.004+(t*np.cos(x)*.0225+b*np.sin(x)*.0195)*k+n*h for k,h in((1.,0),(1.,.005),(.80,.0095),(.40,.0125)) for x in A];I=[]
        for j in range(3):
            for z in range(18):a_,b_=j*18+z,j*18+(z+1)%18;I+=[[a_,b_,b_+18],[a_,b_+18,a_+18]]
        an.append(p+n*.0095);I+=[[54+z,54+(z+1)%18,72] for z in range(18)];an=np.array(an);I=np.array(I);f=np.cross(an[I[:,1]]-an[I[:,0]],an[I[:,2]]-an[I[:,0]]);I=I if (f@n).sum()>0 else I[:,::-1];Q.append((an,I))
    P,I=une_partes(Q);partes.append(dict(P=P,I=I,N=normais(P,I),W=cabecaW(len(P)),C=np.tile([1.,.30,.52],(len(P),1)),tipo=4,brilho=1.))
    # espinhos com bolinha, que nem o vírus
    E=[];Cc=[]
    def espinho(c,n,r,h):
        p,i=lasca(c,n,r,h*.75,6,0.,.5);E.append((p,i));Cc.append(np.tile([.16,.02,.07],(len(p),1)));n=n/np.linalg.norm(n);t=np.cross(n,[0,1,0] if abs(n[1])<.9 else [1,0,0]);t/=np.linalg.norm(t);b=np.cross(n,t);o_=c+n*h*.86;Q=[];K=[];R=r*1.55
        for a in range(6):
            f=np.pi*a/5
            for j in range(8):g_=2*np.pi*j/8;Q.append(o_+R*(n*np.cos(f)+(t*np.cos(g_)+b*np.sin(g_))*np.sin(f)))
        for a in range(5):
            for j in range(8):x_,y_=a*8+j,a*8+(j+1)%8;K+=[[x_,y_+8,y_],[x_,x_+8,y_+8]]
        E.append((np.array(Q),np.array(K)));Cc.append(np.tile([.86,.09,.26],(len(Q),1)))
    for az,el in[(0,88),(0,60),(55,62),(-55,62),(110,58),(-110,58),(180,60),(32,38),(-32,38),(80,32),(-80,32),(125,26),(-125,26),(180,24),(155,2),(-155,2)]:p,n=em(az,el);espinho(p,n,.0095,.055 if el>30 else .045)
    P0=corpo['orig'];ax=np.abs(P0[:,0]);L=[]
    for a in rng.permutation(len(P0)):
        if (((ax[a]>.12)&(ax[a]<.25)&(P0[a,1]>1.41)&(corpo['Norig'][a,1]>.2))|((P0[a,2]<-.10)&(P0[a,1]>1.10)&(P0[a,1]<1.46))|((ax[a]>.48)&(ax[a]<.60)&(corpo['Norig'][a,1]>.3))) and all(np.linalg.norm(corpo['P'][a]-corpo['P'][b])>.10 for b in L):L.append(a)
        if len(L)>=26:break
    for a in L:espinho(corpo['P'][a],N0[a],.0125,.070)
    n0=len(E);P,I=une_partes(E);wE=W(P);wE[:0]=0;partes.append(dict(P=P,I=I,N=normais(P,I),W=wE,C=np.concatenate(Cc),tipo=5,brilho=.75))
    # tentáculos nas costas
    T=[];U=[];Z=[];Cn=[];
    for s in(1,-1):
        for j,(y0,ab,sb) in enumerate(((1.42,.75,.55),(1.32,1.0,.10),(1.20,.80,-.35))):
            a0=np.array([s*(.06+.03*j),y0,-.13]);i=np.argmin(np.linalg.norm(corpo['orig']-a0,axis=1));c=corpo['P'][i];C_=[c+np.array([0,0,.03])];v=np.array([s*ab*.6,sb*.5,-1.]);v/=np.linalg.norm(v);m_=16;comp=.95-.06*j
            for z in range(m_-1):
                t=z/(m_-2);alvo=np.array([s*ab,sb+.9*t,-.35+.55*t]);v=v*.80+.20*alvo/np.linalg.norm(alvo);v/=np.linalg.norm(v);C_.append(C_[-1]+v*comp/(m_-1))
            C_=np.array(C_);w=.034*np.interp(np.linspace(0,1,m_),[0,.08,.6,1],[.9,1.,.62,.06]);p,i_,K=tubo(C_,w,w,np.array([0,1.,0.]),8,(.045,.045,.06),(.12,.03,.08));T.append((p,i_));tt=np.r_[np.repeat(np.linspace(0,1,m_),8),0,1];Z.append(tt);U.append(np.c_[np.full(len(p),(j*.17+(.5 if s<0 else 0))%1),tt]);Cn.append(K)
    P,I=une_partes(T);w=np.zeros((len(P),NB));w[:,ID['spine_03']]=1;partes.append(dict(P=P,I=I,N=normais(P,I),W=w,C=np.concatenate(Cn),U=np.concatenate(U),tipo=8,brilho=.9,solto=np.concatenate(Z)))
    oclusao(partes);empacota(SAI+q+'.bin',partes,J,dict(tons=dict(a=0x0e0f16,b=0x54122e,c=0x0e0f16,d=0x2a2c3c),alto=1.10))
if __name__=='__main__':
    for q in sys.argv[1:] or('forte','covid'):globals()[q]()
