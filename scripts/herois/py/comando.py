# quem comanda as alianças: a TherezinhaX, de casaco comprido e óculos escuros, e a Higinex. Não são de jogar.
import numpy as np,cv2
from scipy.ndimage import distance_transform_edt
from PIL import Image,ImageDraw,ImageFont
from mathutils import Vector
from forma import *
from cabelo import tubo,junta,rot
import pinta,barbas
u=np.maximum;i_=np.minimum;FORA=-1.
ANTON='/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'
def palavra(x,y,txt,cx,cy,larg,fonte=ANTON):
    """a distância com sinal até as letras de uma palavra, escrita com `larg` metros"""
    f=ImageFont.truetype(fonte,200);b=f.getbbox(txt);W,H=b[2]-b[0],b[3]-b[1];m=60;im=Image.new('L',(W+2*m,H+2*m),0);ImageDraw.Draw(im).text((m-b[0],m-b[1]),txt,font=f,fill=255)
    a=np.asarray(im)>127;d=(distance_transform_edt(a)-distance_transform_edt(~a)).astype(np.float32);k=W/larg
    return cv2.remap(d,((x-cx)*k+m+W/2).astype(np.float32),((cy-y)*k+m+H/2).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=-60.)/k
# --- a roupa da TherezinhaX, no papel do corpo (nas medidas do corpo de homem)
ABRE=lambda y:np.interp(y,[.90,1.02,1.18,1.32,1.42,1.50,1.54],[.128,.122,.112,.104,.088,.058,.046])
def therezinha(k):
    x,y,ax,br,pe,f=k['x'],k['y'],k['ax'],k['braco'],k['perna'],k['frente'];t=(~br)&(~pe);w=ABRE(y);fr=t&(f>-.05)
    verm=np.where(fr,i_(w-ax,y-.93),FORA);letra=np.where(fr&(f>.05),palavra(x,y,'GRAÇA',0,1.300,.172),FORA)
    ouro=np.where(br,u(pinta.faixa(ax-.585,.007),pinta.faixa(ax-.604,.007)),FORA)
    # ombreiras, costura e o brasão grande nas costas
    ouro=u(ouro,np.where(t&(f<-.05),pinta.faixa(np.abs(x),.004)-np.where(y>1.40,0,1)*0,FORA)*0+FORA)
    return i_(verm,-letra-.0015),letra,ouro
def rugas(pm,X,pelo,pele):
    """as linhas do rosto: testa, em volta do nariz e da boca, e no pescoço"""
    x,y,z=X[...,0]*100,X[...,1]*100,X[...,2]*100;ax=np.abs(x);frente=barbas.sm(-1.,1.5,z);s=np.zeros(x.shape,np.float32);luz=np.zeros(x.shape,np.float32)
    def risca(pts,g=.12,k=.30):
        nonlocal s,luz
        d=np.full(x.shape,1e3)
        for a,b in zip(pts[:-1],pts[1:]):d=np.minimum(d,-pinta.linha(ax,y,a,b,0.))
        s=np.maximum(s,k*np.exp(-(d/g)**2));luz=np.maximum(luz,k*.45*np.exp(-((d-2.0*g)/(1.1*g))**2))
    risca([(1.85,161.8),(2.75,161.0),(3.5,159.9),(3.95,158.7)],.22,.15);risca([(3.45,157.6),(3.75,156.7),(3.75,155.9)],.18,.10)
    for h,l,k in((170.1,3.2,.12),(171.2,4.0,.16),(172.3,3.4,.11)):risca([(0,h),(l*.6,h+.12),(l,h-.18)],.12,k)
    risca([(.62,167.7),(.70,168.5)],.12,.12);risca([(2.0,163.7),(3.3,163.0),(4.7,163.3)],.16,.18)
    for a,b in(((6.2,165.9),(7.2,166.8)),((6.3,165.4),(7.4,165.5)),((6.2,164.9),(7.2,164.2))):risca([a,b],.10,.24)
    risca([(4.6,160.0),(5.1,158.7),(5.1,157.6)],.24,.09)
    for h in(151.8,149.9):risca([(0,h),(3.,h+.4),(5.4,h+1.5)],.16,.22)
    n=barbas.ruido(x.shape[0],1.6,1.6,21);manchas=np.clip(n-1.7,0,1)*.22*(ax>2.2)
    k=(np.clip(s+manchas*.6,0,1)*frente)[...,None];l=(luz*frente)[...,None];return np.clip(pm*(1-k*np.array([.62,.82,.86]))*(1+l*.16),0,1)
TEREZA=[[1.4,167.3,9.1, 0,.52,.05],[3.6,168.2,8.4, 0,.16,.05],[6.0,167.6,6.2, .10,-.20,.05],[3.45,165.6,7.3, .08,0,0],[1.9,165.0,7.4, 0,0,0],[5.3,165.9,5.8, .2,-.10,0],[3.45,166.25,7.6, .08,-.02,.05],[3.45,164.7,7.3, .08,-.05,.08],
  [0,161.75,11.2, 0,-.10,-.20],[1.7,161.3,8.9, .42,-.06,.10],[2.8,158.35,7.4, .62,.78,.12],[0,159.3,9.7, 0,-.02,-.34],[0,157.6,9.1, 0,.04,-.28],[5.0,158,2.2, 1.0,-.20,.48],[4.4,160,6.0, 1.18,.16,.78],[5.5,163,5.0, .92,.14,.56],[0,155.2,8.3, 0,.06,-.10],[0,153.8,6.8, 0,-.20,.35],[3.6,156.6,5.4, 1.0,-.16,.45],
  [0,176.6,-1, 0,0,0],[7.4,170,-2, .15,0,0],[0,172.8,7.6, 0,0,0],[0,169,-11, 0,0,0],[8.4,164.5,-2, 0,0,0],[0,153.5,3, 0,-.05,.10],[0,150,-9.5, 0,0,0],[6,150,-4, .1,0,0],[0,161,-8.3, 0,0,0]]
HIGINA=[[1.4,167.3,9.1, 0,.42,0],[3.6,168.2,8.4, 0,.24,0],[6.0,167.6,6.2, .05,.08,0],[3.45,165.6,7.3, .06,0,0],[1.9,165.0,7.4, 0,0,0],[5.3,165.9,5.8, .22,.10,0],[3.45,166.25,7.6, .06,.30,.05],[3.45,164.7,7.3, .06,-.16,0],
  [0,161.75,11.2, 0,.12,-.60],[1.7,161.3,8.9, .02,.05,0],[2.8,158.35,7.4, .50,.66,.12],[0,159.3,9.7, 0,.02,-.12],[0,157.6,9.1, 0,.02,-.08],[5.0,158,2.2, .30,.20,.25],[4.4,160,6.0, .48,.22,.36],[5.5,163,5.0, .36,.08,.25],[0,155.2,8.3, 0,.32,-.30],[0,153.8,6.8, 0,.30,-.30],[3.6,156.6,5.4, .34,.28,.20],
  [0,176.6,-1, 0,0,0],[7.4,170,-2, .1,0,0],[0,172.8,7.6, 0,0,0],[0,169,-11, 0,0,0],[8.4,164.5,-2, 0,0,0],[0,153.5,3, 0,0,0],[0,150,-9.5, 0,0,0],[6,150,-4, 0,0,0],[0,161,-8.3, 0,0,0]]
CHEIA=dict(pelvis=(1.16,1,1.22),spine_01=(1.22,1,1.32),spine_02=(1.20,1,1.30),spine_03=(1.10,1,1.17),neck_01=(1.14,.90,1.14),Head=(1.05,1.03,1.05),clavicle=(1.02,1,1.05),upperarm=(.97,1.16,1.16),lowerarm=(.96,1.08,1.08),hand=(1.0,1.02,1.02),thigh=(1.12,.92,1.14),calf=(1.08,.92,1.10),foot=(1.02,1,1.02),ball=(1.02,1,1.02))
# --- peças
def chapa(S,volta=False):
    """uma malha das secoes S (n,m,3), cada uma um contorno fechado"""
    n,m=S.shape[:2];I=[]
    for i in range(n if volta else n-1):
        for k in range(m):a,b=i*m+k,i*m+(k+1)%m;c,d=((i+1)%n)*m+k,((i+1)%n)*m+(k+1)%m;I+=[[a,b,d],[a,d,c]]
    P=S.reshape(-1,3)
    if not volta:
        for e in(0,n-1):
            c=len(P);P=np.r_[P,[S[e].mean(0)]];I+=[[e*m+k,e*m+(k+1)%m,c] for k in range(m)]
    I=np.array(I);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);M=np.repeat(S.mean(1),m,0);M=np.r_[M,M[:len(P)-len(M)]*0+P[len(M):]] if len(P)>len(M) else M
    if np.einsum('ij,ij->i',f,P[I].mean(1)-M[I].mean(1)).sum()<0:I=I[:,::-1]
    return P,I
def frente_z(V,x,y):
    d=(V.P[:,0]-x)**2+(V.P[:,1]-y)**2;k=np.argsort(d)[:60];k=k[V.P[k,2]>-.03];k=k[:5] if len(k)>=5 else k;w=1/(d[k]+1e-5);return float((V.P[k,2]*w).sum()/w.sum())
def aba(V,cor,forro,y0,y1,abre,larg,sexo,solto=1.,folga=.020,flare=.075,prega=1.):
    """o casaco da cintura pra baixo: aberto na frente, com pregas e forro"""
    from pecas import virado
    NU,NV=41,11;A=np.radians(np.linspace(abre,360-abre,NU));Y=np.linspace(y0,y1,NV);R=[];base=[]
    alto=V.corte([0,y0,-.03],[0,1,0],.34,72);AR,RR=alto[3],alto[4]
    def raio(a,h):
        # u,v do corte: usa a direção de verdade
        d=np.array([np.sin(a),0,np.cos(a)]);th=np.arctan2(d@h[1],d@h[0])%(2*np.pi);return np.interp(th,np.r_[h[3],2*np.pi],np.r_[h[4],h[4][:1]])
    cortes=[V.corte([0,max(y,.955),-.03],[0,1,0],.34,72) for y in Y];Wd=np.zeros((2*NU*NV,NB));sol=np.zeros(2*NU*NV);k=0
    for lado in(0,1):
        for j,y in enumerate(Y):
            t=j/(NV-1);desce=max(0,.955-y)
            for i,a in enumerate(A):
                r=raio(a,cortes[j])+.009+(folga-.009)*min(1,t*3)+flare*t**1.15+desce*.13+prega*(.012+.016*t)*t*np.sin(a*9+1.1)-(.0045 if lado else 0);d=np.array([np.sin(a),0,np.cos(a)*1.02]);R.append([d[0]*r,y,-.03+d[2]*r]);x=R[-1][0];c='thigh_l' if x>0 else 'thigh_r';f=np.interp(desce,[0,.12,.45],[0,.38,.80])*np.clip(abs(x)/.10,.2,1);Wd[k,ID['pelvis']]=(1-f)*(1 if y<1.02 else np.interp(y,[1.02,1.10],[1,.3]));Wd[k,ID[c]]=f;Wd[k,ID['spine_01']]=1-Wd[k].sum();sol[k]=solto*np.clip((y0-.10-y)/(y0-y1-.05),0,1)**1.2;k+=1
    P=np.array(R);n=NU*NV;I=[]
    for j in range(NV-1):
        for i in range(NU-1):a,b=j*NU+i,j*NU+i+1;c,d=a+NU,b+NU;I+=[[a,c,d],[a,d,b],[n+a,n+d,n+c],[n+a,n+b,n+d]]
    # as beiradas
    for j in range(NV-1):
        for i in(0,NU-1):a=j*NU+i;c=a+NU;I+=[[a,n+a,n+c],[a,n+c,c]] if i==0 else [[a,n+c,n+a],[a,c,n+c]]
    for i in range(NU-1):a=(NV-1)*NU+i;b=a+1;I+=[[a,n+a,n+b],[a,n+b,b]]
    I=np.array(I);f=np.cross(P[I[0,1]]-P[I[0,0]],P[I[0,2]]-P[I[0,0]])
    if f@(P[I[0]].mean(0)-np.array([0,P[I[0]].mean(0)[1],-.03]))<0:I=I[:,::-1]
    C=np.r_[np.tile(cor,(n,1)),np.tile(forro,(n,1))];return dict(P=P,I=I,W=Wd/Wd.sum(1,keepdims=True),C=C,solto=sol,brilho=.16)
def lapela(V,cor,abre,y0,y1,larg,alto=.010,linha=None):
    """a gola do casaco descendo pela frente, dos dois lados"""
    L=[]
    for s in(1,-1):
        S=[];N=15
        for j in range(N):
            t=j/(N-1);y=y0+(y1-y0)*t;x=float(abre(y));w=larg*np.interp(t,[0,.18,.62,.80,.84,1],[.12,.55,1.,1.16,.92,.80]);z0=frente_z(V,s*x,y);z1=frente_z(V,s*(x+w),y);a=np.array([s*(x-.004),y,z0+.008]);b=np.array([s*(x+w),y+.004*t,z1+.010]);n=np.array([0,0,1.])
            S.append([a+n*0.,a+n*alto*.8,(a+b)/2+n*alto*1.25,b+n*alto,b-n*.004])
        L.append(chapa(np.array(S)))
    P=np.concatenate([L[0][0],L[1][0]]);I=np.concatenate([L[0][1],L[1][1]+len(L[0][0])]);return dict(P=P,I=I,W=V.pesos(P,['spine_03','spine_02','spine_01','clavicle_l','clavicle_r']),C=np.tile(cor,(len(P),1)),brilho=.22)
def gola_alta(V,cor,forro,yb,h=.052,ab=34,r=(.076,.084)):
    """a gola em pé, atrás do pescoço"""
    NA=33;A=np.radians(np.linspace(ab,360-ab,NA));S=[]
    for a in A:
        tt=(1-np.cos(a))/2;d=np.array([np.sin(a),0,np.cos(a)]);b=np.array([0,yb+.046*tt**.8,-.036])+d*np.array([r[0],0,r[1]]);q=np.sin(np.pi*np.clip((a-A[0])/(A[-1]-A[0]),0,1))**.35;H=h*(.45+.55*q);S.append([b-np.array([0,.018,0])+d*.004,b+d*.012+np.array([0,H*.55,0]),b+d*.022+np.array([0,H,0]),b+d*.015+np.array([0,H+.002,0]),b+d*.004+np.array([0,H*.5,0]),b-np.array([0,.018,0])-d*.003])
    P,I=chapa(np.array(S));n=len(P);C=np.tile(cor,(n,1));return dict(P=P,I=I,W=V.pesos(P,['spine_03','neck_01','clavicle_l','clavicle_r']),C=C,brilho=.2)
def saia_reta(V,cor,claro,y0,y1,sexo,folga=.012):
    """saia jeans até o joelho, com as costuras claras"""
    NU,NV=36,8;A=np.arange(NU)*2*np.pi/NU;P=[];W=[];C=[];ref=V.corte([0,y0,-.03],[0,1,0],.34,72)
    def raio(a,h):d=np.array([np.sin(a),0,np.cos(a)]);th=np.arctan2(d@h[1],d@h[0])%(2*np.pi);return np.interp(th,np.r_[h[3],2*np.pi],np.r_[h[4],h[4][:1]])
    qu=V.corte([0,.945,-.03],[0,1,0],.34,72)
    for j in range(NV):
        t=j/(NV-1);y=y0+(y1-y0)*t
        for i,a in enumerate(A):
            r=(raio(a,ref) if y>.96 else raio(a,qu)*np.interp(y,[y1,.945],[1.02,1.]))+folga+.010*t;d=np.array([np.sin(a),0,np.cos(a)]);p=np.array([d[0]*r,y,-.03+d[2]*r]);P.append(p);w=np.zeros(NB);x=p[0];f=np.interp(y,[y1,.80,.96],[.74,.40,0])*np.clip(abs(x)/.08,.15,1);w[ID['pelvis']]=1-f;w[ID['thigh_l' if x>0 else 'thigh_r']]=f;W.append(w);g=np.degrees(a);costura=min(abs((g-m+180)%360-180) for m in(28,332,90,270,180))<5.5 or j==NV-1;C.append(claro if costura else cor)
    P=np.array(P);I=[]
    for j in range(NV-1):
        for i in range(NU):a,b=j*NU+i,j*NU+(i+1)%NU;I+=[[a,a+NU,b+NU],[a,b+NU,b]]
    I=np.array(I);f=np.cross(P[I[0,1]]-P[I[0,0]],P[I[0,2]]-P[I[0,0]]);I=I if f@(P[I[0]].mean(0)-[0,P[I[0]].mean(0)[1],-.03])>0 else I[:,::-1];return dict(P=np.r_[P,(P-[0,0,-.03])*[.975,1,.975]+[0,-.001,-.03]],I=np.r_[I,I[:,::-1]+len(P)],W=np.r_[W,W],C=np.r_[C,C],brilho=.06)
def emblema(V,c,r,cor,cor2,n=(0,0,1.)):
    """um broche redondo com uma estrela"""
    n=np.array(n,float);n/=np.linalg.norm(n);q=np.cross([0,1,0],n);q/=np.linalg.norm(q);w=np.cross(n,q);x=np.arange(20)*2*np.pi/20;c=np.array(c,float);an=lambda R,h:c+n*h+np.outer(np.cos(x)*R,q)+np.outer(np.sin(x)*R,w);R=[an(r,0),an(r,.004),an(r*.86,.006),an(.0008,.006)];P=np.concatenate(R);I=[]
    for j in range(3):
        for k in range(20):a,b=j*20+k,j*20+(k+1)%20;I+=[[a,b,b+20],[a,b+20,a+20]]
    m=len(P);E=np.array([c+n*.0085+(q*np.sin(k*np.pi/5)+w*np.cos(k*np.pi/5))*r*(.70 if k%2==0 else .31) for k in range(10)]+[c+n*.010]);I+=[[m+k,m+(k+1)%10,m+10] for k in range(10)];P=np.r_[P,E];I=np.array(I);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);viz=np.einsum('ij,j->i',f,n)<-1e-12;I[viz]=I[viz][:,::-1];return dict(P=P,I=I,W=V.pesos(P,['spine_03','clavicle_l','clavicle_r','spine_02']),C=np.r_[np.tile(cor,(m,1)),np.tile(cor2,(11,1))],tipo=4,brilho=.85)
def comunicador(orelha,boca,cor,luz,lado=-1):
    """o fone no ouvido, com o microfone até perto da boca"""
    s=lado;L=[];x=np.arange(14)*2*np.pi/14;c=np.array([s*(abs(orelha[0])+.008),orelha[1],orelha[2]]);y=c[1];X=abs(c[0]);bx,by,bz=abs(boca[0]),boca[1],boca[2]
    disco=lambda r,h:np.c_[np.full(14,c[0]+s*h),c[1]+r*1.15*np.cos(x),c[2]+r*np.sin(x)]
    R=[disco(.017,-.006),disco(.019,.004),disco(.015,.011),disco(.001,.012)];P=np.concatenate(R);I=[]
    for j in range(3):
        for k in range(14):a,b=j*14+k,j*14+(k+1)%14;I+=[[a,b,b+14],[a,b+14,a+14]]
    I=np.array(I);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);I=I if (f@np.array([s,0,0])).sum()>0 else I[:,::-1];L.append((P,I,np.tile(cor,(len(P),1))))
    L.append(tubo(np.array([[s*(X+.004),y-.006,c[2]+.010],[s*(X+.002),y*.45+by*.55,c[2]*.55+bz*.45],[s*(X*.45+bx*.55+.014),by*.9+y*.1,bz-.004],[s*(bx+.010),by-.004,bz+.012]]),[.0024]*4,[.0024]*4,np.array([0,1.,0]),6,cor));m=np.array([s*(bx+.006),by-.004,bz+.014]);L.append(tubo(np.array([m-[s*-.008,0,0],m,m+[s*-.008,0,0]]),[.003,.0062,.003],[.003,.0062,.003],np.array([0,1.,0]),8,cor));L.append(tubo(np.array([[s*(X+.0115),y+.004,c[2]],[s*(X+.0130),y+.004,c[2]]]),[.0050,.0050],[.0050,.0050],np.array([0,1.,0]),8,luz))
    P,I,K,_=junta(L);W=np.zeros((len(P),NB));W[:,ID['Head']]=1;return dict(P=P,I=I,W=W,C=np.clip(K,0,1),tipo=4,brilho=.5)
def so_frente(z,ab):
    """só o pedaço da frente de um anel"""
    P=z['P'];a=np.abs(np.arctan2(P[:,0],P[:,2]+.03));I=z['I'];I=I[(a[I]<ab).all(1)];u_,inv=np.unique(I,return_inverse=True);return dict(z,P=P[u_],I=inv.reshape(-1,3),W=z['W'][u_],C=z['C'][u_])
def gola_careca(V,cor,ra,rb,y0):
    """uma faixa deitada em volta do pescoço"""
    NA=48;A=np.arange(NA)*2*np.pi/NA;S=[]
    def fora(p,f):
        d_,i_=V.t.query(p,3);w=1/(d_+.003);w/=w.sum();n=(V.N[i_]*w[:,None]).sum(0);n/=np.linalg.norm(n);h=((p-V.P[i_])*n).sum(1)@w;return p+n*(f-h)
    for a in A:
        tt=(1-np.cos(a))/2;d=np.array([np.sin(a),0,np.cos(a)]);b=np.array([0,y0+.056*tt**.8,-.034+.004*tt]);S.append([fora(b+d*np.array([ra*v,0,rb*v]),f) for v,f in((.90,.0015),(.89,.0055),(.94,.0085),(1.08,.0085),(1.20,.0060),(1.225,.0010))])
    S=np.array(S)
    for _ in range(3):S=.5*S+.25*(np.roll(S,1,0)+np.roll(S,-1,0))
    P,I=chapa(S,True);return dict(P=P,I=I,W=V.pesos(P,['spine_03','neck_01','clavicle_l','clavicle_r']),C=np.tile(cor*.92,(len(P),1)),brilho=.06)
def solta(P,orig):
    """a camiseta larga: do peito pra baixo o pano cai reto"""
    Q=P.copy();x,y=orig[:,0],orig[:,1];ax=np.abs(x);ok=(P[:,2]>.0)&(ax<.155)&(y>.955)&(y<1.36);i=np.where(ok)[0];i=i[np.argsort(-y[i])]
    for c in range(16):
        s=(c%2)*2-1;b0=(c//2)*.0195;k=i[(x[i]*s>=b0-.011)&(x[i]*s<b0+.0305)];run=-1.;ya=None
        for j in k:
            if ya is not None:run-=.10*(ya-y[j])
            run=max(run,P[j,2]);ya=y[j];w=np.clip((.150-ax[j])/.06,0,1)*np.clip((y[j]-.955)/.04,0,1);Q[j,2]=max(Q[j,2],P[j,2]*(1-w)+run*w)
    return Q
def veste_therezinha(V,J,op,t,sexo):
    ext=[];a,b,c,d,e,f=[t[k] for k in 'abcdef'];preto=a*.86
    ext.append(saia_reta(V,e,np.clip(e*1.75,0,1),1.030,.505,sexo));ext.append(so_frente(dict(V.anel([0,1.000,-.03],[0,1,0],.32,[(-.030,.008),(-.032,.019),(-.018,.022),(.024,.012),(.026,.002)],44,['pelvis','spine_01'],b),brilho=.05),.60));ext.append(so_frente(gola_careca(V,b,.082,.090,1.449),1.30))
    ext.append(aba(V,preto,b*.62,1.115,.335,29,.0,sexo));ext.append(lapela(V,np.clip(a*1.45,0,1),lambda y:np.interp(y,[1.02,1.14,1.27,1.37,1.455],[.112,.104,.098,.084,.058]),1.105,1.462,.046));ext.append(gola_alta(V,np.clip(a*1.45,0,1),b,1.452))
    ext.append(emblema(V,[.118,1.335,frente_z(V,.118,1.335)+.022],.0185,d,b,(.25,0,1.)))
    for l in 'lr':
        s=1 if l=='l' else -1;h=J[ID['hand_'+l]];ext.append(dict(V.anel([s*.590,h[1],h[2]-.004],[s,0,0],.09,[(-.034,.004),(-.036,.012),(-.026,.016),(.012,.013),(.014,.002)],18,[f'lowerarm_{l}'],np.clip(a*1.45,0,1)),brilho=.2))
    h=J[ID['hand_l']];ext.append(dict(V.anel([.622,h[1],h[2]-.004],[1,0,0],.09,[(-.004,.004),(-.004,.0075),(.004,.0075),(.004,.004)],18,['lowerarm_l'],np.array([.80,.80,.84])),tipo=4,brilho=.9));return ext
# --- cabelo
def preso(cab,bv,cent,rng,cor):
    """grisalho, puxado pra trás e preso num rabo de cavalo"""
    L=[];nor=lambda v:v/np.linalg.norm(v);D=lambda az,el:np.array([np.sin(np.radians(az))*np.cos(np.radians(el)),np.sin(np.radians(el)),np.cos(np.radians(az))*np.cos(np.radians(el))]);no=nor(D(180,-13));tons=[cor*1.10,cor,cor*.90,cor*1.18,cor*1.03,cor*.82]
    def fita(d0,k,larg):
        ang=np.arccos(np.clip(d0@no,-1,1));C=[];S=[];m=10
        for i in range(m):
            t=i/(m-1);rumo=lambda t:nor((np.sin((1-t)*ang)*d0+np.sin(t*ang)*no)/np.sin(ang)+np.array([0,.10*np.sin(np.pi*t),0]));d=rumo(t);p,n=cab.em(d);T=nor(rumo(t+.03)-rumo(t-.03));C.append(p+n*(np.interp(t,[0,.10,.5,1],[-.002,.0030,.0052,.0062])));S.append(np.cross(n,T))
        x=np.linspace(0,1,m);w=larg*np.interp(x,[0,.12,.6,1],[.55,1.,.92,.40]);c=np.clip(k*rng.uniform(.95,1.05),0,1);P,I,K=tubo(np.array(C),w,w*.26,np.array(S),4,c*.86,c*1.02);L.append((P,I,K,np.r_[np.repeat(.35+.65*x,4),.4,1]))
    LIN=lambda A:np.interp(A,[0,38,58,74,92,112],[52,49,37,20,2,-10])
    for r,(n,sobe) in enumerate(((41,0),(31,14),(21,29))):
        for i in range(n):
            az=(i/(n-1)*2-1)*(112 if r==0 else 104 if r==1 else 92)+rng.uniform(-2,2);el=LIN(abs(az))+sobe+rng.uniform(-1,1.5);fita(D(az,min(88,el)),tons[rng.integers(0,6)]*np.interp(abs(az),[0,70,112],[1.04,.96,.72]),.0098 if r==0 else .0108)
    p,n=cab.em(no);c=p+n*.014;x=np.arange(12)*2*np.pi/12;q=nor(np.cross([0,1,0],n));w=np.cross(n,q);n=np.array(n,float);R=[c+n*h+np.outer(np.cos(x)*r,q)+np.outer(np.sin(x)*r,w) for h,r in((-.010,.018),(-.004,.021),(.004,.021),(.010,.017))];P=np.concatenate(R);I=[]
    for j in range(3):
        for k in range(12):a,b=j*12+k,j*12+(k+1)%12;I+=[[a,b,b+12],[a,b+12,a+12]]
    I=np.array(I);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);I=I if np.einsum('ij,ij->i',f,P[I].mean(1)-c).sum()>0 else I[:,::-1];L.append((P,I,np.tile([.10,.09,.11],(len(P),1)),.6));solto=[]
    fixo=sum(len(l[0]) for l in L)
    for k in range(17):
        a=k*2.4;r=.0075*np.sqrt(k/3);o=q*np.cos(a)*r+w*np.sin(a)*r;comp=rng.uniform(.150,.185);C=[];m=8
        for i in range(m):
            t=i/(m-1);C.append(c+o*(1+1.1*np.sin(np.pi*min(1,t*1.2)))+n*(.010+.022*np.sin(min(1,t*1.7)*1.57))+np.array([0,.010*np.sin(t*3.1)-comp*t**1.35,0])+q*.010*np.sin(t*5+k))
        x=np.linspace(0,1,m);wd=.0086*np.interp(x,[0,.2,.65,1],[.7,1.1,.95,.12]);cc=np.clip(tons[rng.integers(0,6)]*.70,0,1);P,I,K=tubo(np.array(C),wd,wd*.7,np.tile(q,(m,1)),5,cc*.75,cc*1.15);L.append((P,I,K,np.r_[np.repeat(.3+.7*x,5),.3,1]));solto+=np.repeat(x**1.5,5).tolist()+[0,1]
    return L,np.r_[np.zeros(fixo),solto]
def chanel(cab,bv,cent,rng,cor):
    """liso na altura do queixo, repartido do lado, com a franja caindo"""
    L=[];nor=lambda v:v/np.linalg.norm(v);solto=[]
    def fio(d0,v0,comp,larg,fecha,sorte,m=12,frente=False):
        p,n=cab.em(d0);q=p+n*.004;C=[p-n*.006,q];S=[np.cross(n,nor(v0))]*2;v=nor(v0-n*(v0@n)*.6);passo=comp/(m-2)
        for i in range(m-2):
            t=(i+1)/(m-2);v=nor(v*.62+.38*np.array([v0[0]*.35*(1-t),-1.,(-.12 if not frente else .10)*(1-t)]));q=q+v*passo;h,hn=cab.em(q-cent);dh=np.linalg.norm(h-cent)+.012+.012*min(1,t*2);r=q-cent;baixo=q[1]<cent[1]-.045
            if np.linalg.norm(r)<dh and not baixo:q=cent+r/np.linalg.norm(r)*dh
            if baixo:
                # abaixo da orelha cai reto e a ponta vira pra dentro
                f=np.hypot(q[0],q[2]-cent[2]);alvo=.094-.030*fecha*np.clip((cent[1]-.06-q[1])/.05,0,1)
                if f>1e-4:k=alvo/f;q=np.array([q[0]*k,q[1],cent[2]+(q[2]-cent[2])*k])
            if not frente and q[2]>cent[2]+.035 and q[1]<cent[1]+.040:q[0]=np.sign(q[0] or 1)*max(abs(q[0]),.066+.010*t)
            if frente:
                # por cima da sobrancelha e pro lado, encostada na cabeça
                h,hn=cab.em(q-cent);q=h+(q-cent)/np.linalg.norm(q-cent)*(.006+.008*np.sin(np.pi*min(1,t*1.1)))
            C.append(q);S.append(np.cross(nor(q-cent),v))
        x=np.linspace(0,1,len(C));w=larg*np.interp(x,[0,.1,.6,.9,1],[.7,1,1.05,.8,.35]);c=np.clip(cor*rng.uniform(.82,1.28),0,1);P,I,K=tubo(np.array(C),w,w*.40,np.array(S),5,c*.72,c*1.22);L.append((P,I,K,np.r_[np.repeat(x,5),0,1]));solto.extend((np.repeat(np.clip((x-.55)/.45,0,1)**1.6*.45,5)).tolist()+[0,.4])
    D=lambda az,el:np.array([np.sin(np.radians(az))*np.cos(np.radians(el)),np.sin(np.radians(el)),np.cos(np.radians(az))*np.cos(np.radians(el))])
    for el,n,lw in((78,16,.0165),(60,22,.0165),(42,26,.0155),(24,22,.0145)):
        for k in range(n):
            az=-180+360*(k+.5*(el//18%2))/n+rng.uniform(-3,3)
            if abs(az)<(30 if el>70 else 46 if el>50 else 66 if el>30 else 84):continue
            d=D(az,el+rng.uniform(-3,3));p,_=cab.em(d);fio(d,nor(np.array([d[0]*1.1,-.35,d[2]*1.0])),max(.06,p[1]-(cent[1]-.108)+.045*(el>50))+rng.uniform(-.006,.008),lw,1.,k)
    # a franja sai do repartido, à esquerda dela, e atravessa a testa
    for k in range(11):
        t=k/10;d=D(28-8*t,78-17*t);fio(d,nor(np.array([-1.5,.12-.12*t,.38])),.112+.008*rng.uniform(-1,1)+.010*t,.0135,.4,k,m=13,frente=True)
    for k in range(6):
        t=k/5;d=D(32+6*t,72-26*t);fio(d,nor(np.array([1.0,-.30-.2*t,.15])),.100+.02*t,.0140,.6,k,m=11,frente=True)
    return L,np.array(solto)
# --- a Higinex: branca, com as folhas do broto no peito
def folha(x,y,cx,cy,c,l,g):
    """uma folha: duas curvas que se encontram na ponta"""
    a=np.radians(g);u_=(x-cx)*np.sin(a)+(y-cy)*np.cos(a);v_=(x-cx)*np.cos(a)-(y-cy)*np.sin(a);t=np.clip(u_/c,0,1);w=l*np.sin(np.pi*t**.72);return np.where((u_>-.01)&(u_<c+.01),w-np.abs(v_),-.05)
def broto(x,y,cx,cy,r):
    e=u(folha(x,y,cx,cy-.30*r,1.35*r,.36*r,52),folha(x,y,cx,cy-.30*r,1.35*r,.36*r,-52));h=pinta.linha(x,y,(cx,cy-.95*r),(cx,cy-.20*r),.17*r);return u(e,h)
def higinex(k):
    x,y,ax,br,pe,f,l=k['x'],k['y'],k['ax'],k['braco'],k['perna'],k['frente'],k['lado'];t=(~br)&(~pe)
    lado=i_(ax-np.interp(y,[.95,1.05,1.15,1.25,1.34,1.42],[.050,.078,.092,.112,.150,.30]),1.40-y);ombro=y-np.interp(ax,[0,.05,.12,.20],[1.500,1.470,1.440,1.415]);verde=np.where(t,u(lado,ombro),FORA);verde=np.where(br,u(i_(ax,.262-ax),u(i_(ax-.330,.400-ax),ax-.560)),verde);verde=np.where(pe,u((l-.50)*.085,.42-y),verde)
    ouro=np.where(t,u(pinta.faixa(lado,.008),pinta.faixa(ombro,.010)),FORA);ouro=np.where(br,u(pinta.faixa(ax-.264,.008),u(pinta.faixa(ax-.330,.006),u(pinta.faixa(ax-.400,.006),pinta.faixa(ax-.560,.008)))),ouro);ouro=np.where(pe,u(np.where(y>.42,pinta.faixa((l-.50)*.085,.008),FORA),pinta.faixa(y-.42,.010)),ouro);cinto=np.where(t,i_(y-1.004,1.034-y),FORA);ouro=u(ouro,cinto)
    b=np.where(t&(f>.05),broto(x,y,0,1.318,.062),FORA);b2=np.where(t&(f<-.05),broto(x,y,0,1.310,.090),FORA);d=u(b,b2);return i_(verde,-d-.006),i_(ouro,-d-.006),d
def veste_higinex(V,J,op,t,sexo):
    a,b,c,d=[t[k] for k in 'abcd'];return [aba(V,a*.97,b,1.100,.560,36,.0,sexo,folga=.020,flare=.085,prega=.35),gola_alta(V,a*.97,b,1.452,.046)]
