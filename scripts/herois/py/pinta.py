# o desenho das roupas, pintado no espaço do corpo e guardado como distâncias
import numpy as np,cv2
from scipy.ndimage import distance_transform_edt
from forma import *
from pessoa import le_tex
def mapa(corpo,S=1024,P=None,N=None):
    """pra cada ponto do papel: onde ele fica no corpo adulto (P) e pra onde olha (N)"""
    U=corpo['U'];P=corpo['orig'] if P is None else P;N=corpo['Norig'] if N is None else N;X=np.zeros((S,S,3),np.float32);Y=np.zeros((S,S,3),np.float32);M=np.zeros((S,S),bool);uv=U*S-.5
    for a,b,c in corpo['I']:
        p=uv[[a,b,c]];x0,y0=np.floor(p.min(0)).astype(int);x1,y1=np.ceil(p.max(0)).astype(int);x0=max(0,x0);y0=max(0,y0);x1=min(S-1,x1);y1=min(S-1,y1)
        if x1<x0 or y1<y0:continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));d=(p[1,1]-p[2,1])*(p[0,0]-p[2,0])+(p[2,0]-p[1,0])*(p[0,1]-p[2,1])
        if abs(d)<1e-9:continue
        w0=((p[1,1]-p[2,1])*(gx-p[2,0])+(p[2,0]-p[1,0])*(gy-p[2,1]))/d;w1=((p[2,1]-p[0,1])*(gx-p[2,0])+(p[0,0]-p[2,0])*(gy-p[2,1]))/d;w2=1-w0-w1;m=(w0>-.02)&(w1>-.02)&(w2>-.02)
        if not m.any():continue
        q=w0[...,None]*P[a]+w1[...,None]*P[b]+w2[...,None]*P[c];n=w0[...,None]*N[a]+w1[...,None]*N[b]+w2[...,None]*N[c];X[y0:y1+1,x0:x1+1][m]=q[m];Y[y0:y1+1,x0:x1+1][m]=n[m];M[y0:y1+1,x0:x1+1]|=m
    i=distance_transform_edt(~M,return_distances=False,return_indices=True);X=X[i[0],i[1]];Y=Y[i[0],i[1]];return X,Y/np.maximum(1e-6,np.linalg.norm(Y,axis=2,keepdims=True)),M
def pol(x,y,V):
    """distância com sinal a um polígono (dentro +)"""
    V=np.array(V,float);d=np.full(x.shape,1e9);dentro=np.zeros(x.shape,bool)
    for i in range(len(V)):
        a,b=V[i-1],V[i];e=b-a;px,py=x-a[0],y-a[1];t=np.clip((px*e[0]+py*e[1])/(e@e),0,1);d=np.minimum(d,np.hypot(px-t*e[0],py-t*e[1]));c=((a[1]>y)!=(b[1]>y))&(x<(b[0]-a[0])*(y-a[1])/((b[1]-a[1]) or 1e-9)+a[0]);dentro^=c
    return np.where(dentro,d,-d)
def estrela(x,y,cx,cy,r,f=.47,g=0.):
    V=[(cx+(r if k%2==0 else r*f)*np.sin(k*np.pi/5+g),cy+(r if k%2==0 else r*f)*np.cos(k*np.pi/5+g)) for k in range(10)];return pol(x,y,V)
def raio(x,y,cx,cy,r):
    V=[(.18,1),(-.42,-.02),(-.04,.02),(-.24,-1),(.44,.16),(.06,.12),(.46,1)];return pol(x,y,[(cx+a*r*.72,cy+b*r) for a,b in V])
u=np.maximum;i_=np.minimum
def faixa(d,l):return l/2-np.abs(d)
def linha(x,y,a,b,l):
    a=np.array(a,float);b=np.array(b,float);e=b-a;px,py=x-a[0],y-a[1];t=np.clip((px*e[0]+py*e[1])/(e@e),0,1);return l/2-np.hypot(px-t*e[0],py-t*e[1])
def campos(X,Y):
    x,y,z=np.moveaxis(X,2,0);s=np.sign(x);ax=np.abs(x);braco=(ax>.205)&(y>1.28);perna=(y<.98)&~braco;f=Y[...,2];lado=Y[...,0]*s
    k=dict(x=x,y=y,z=z,s=s,ax=ax,braco=braco,perna=perna,frente=f,lado=lado,cima=Y[...,1]);k['px']=np.where(perna,(ax-.1143),0);return k
def junta_mapas(B,C,D,alcance=.008):
    g=lambda d:np.clip(.5+d/(2*alcance),0,1);return (np.stack([g(B),g(C),g(D)],2)*255+.5).astype(np.uint8)
FORA=-1.
def jose(k):
    x,y,ax,br,pe,f,l=k['x'],k['y'],k['ax'],k['braco'],k['perna'],k['frente'],k['lado']
    w=np.interp(y,[.95,1.05,1.14,1.24,1.33,1.40,1.46],[.045,.062,.078,.108,.155,.235,.40]);painel=w-ax
    azul=np.where(br,i_(ax-.335,.575-ax),-painel);azul=np.where(pe,1.,azul)
    ouro=np.where(br,u(faixa(ax-.335,.009),FORA),faixa(painel,.008));ouro=np.where(pe,FORA,ouro)
    cinto=i_(y-1.004,1.036-y);cinto=np.where(br,FORA,cinto);ouro=u(ouro,cinto)
    risca=np.where(pe,(l-.86)*.09,FORA);ouro=u(ouro,np.where(pe,faixa((l-.86)*.09,.007),FORA));azul=np.where(pe,i_(azul,-risca),azul)
    fr=np.where(f>.05,1,0)*(~br)*(~pe);tr=np.where(f<-.05,1,0)*(~br)*(~pe)
    e1=np.where(fr>0,estrela(x,y,0,1.338,.076),FORA);e2=np.where(tr>0,estrela(x,y,0,1.33,.088),FORA);r1=np.where(fr>0,raio(x,y,.002,1.336,.039),FORA);r2=np.where(tr>0,raio(-x,y,.002,1.328,.046),FORA)
    ouro=u(ouro,u(e1,e2));fivela=np.where(fr>0,.024-np.hypot(x,(y-1.02)*1.15),FORA);branco=u(u(r1,r2),fivela)
    branco=u(branco,np.where(br,faixa(ax-.262,.010),FORA));return azul,ouro,branco
def leandro(k):
    x,y,ax,br,pe,f,l=k['x'],k['y'],k['ax'],k['braco'],k['perna'],k['frente'],k['lado'];t=(~br)&(~pe)
    v=linha(ax,y,(.150,1.500),(.026,1.235),.024);v=u(v,linha(ax,y,(.026,1.240),(.026,1.05),.011));fl=linha(ax,y,(.172,1.30),(.112,1.06),.014);verm=np.where(t,u(v,fl),FORA)
    a=ax-.03*np.abs(np.cos(np.arctan2(y-1.4555,k['z']+.068)))
    verm=np.where(br,u(faixa(ax-.300,.020),u(faixa(a-.500,.012),u(faixa(a-.528,.012),faixa(a-.556,.012)))),verm)
    verm=np.where(pe,(l-.90)*.09,verm);cinto=np.where(t,i_(y-1.000,1.034-y),FORA)
    cinza=np.where(t,i_(.118-ax,i_(y-1.255,1.405-y))-.0*x,FORA);cinza=np.where(t,u(cinza,i_(ax-.060,i_(y-1.05,1.20-y))),cinza);cinza=np.where(br,u(i_(ax-.215,.285-ax),ax-.590),cinza);cinza=np.where(pe,i_((.35-l)*.08,y-.60),cinza);cinza=u(cinza,cinto)
    e=np.where(t&(f>.05),estrela(x,y,0,1.330,.060),FORA);e2=np.where(t&(f<-.05),estrela(x,y,0,1.34,.088),FORA);r=np.where(t&(f>.05),raio(x,y,.002,1.328,.031),FORA);r2=np.where(t&(f<-.05),raio(-x,y,.002,1.338,.046),FORA)
    verm=u(verm,u(e,e2));cinza=i_(cinza,-u(e,e2)-.004);fiv=np.where(t&(f>.05),.021-u(np.abs(x),np.abs(y-1.017)),FORA);branco=u(u(r,r2),fiv);return verm,cinza,branco
def bruna(k):
    x,y,ax,br,pe,f,l=k['x'],k['y'],k['ax'],k['braco'],k['perna'],k['frente'],k['lado'];t=(~br)&(~pe)
    roxo=np.where(br,FORA,.985+.055*np.cos(ax*16)-y);flanco=i_(ax-np.interp(y,[.95,1.05,1.15,1.25,1.33,1.40],[.040,.085,.100,.125,.150,.30]),1.36-y);roxo=np.where(t,u(roxo,flanco),roxo);roxo=np.where(pe,1.,roxo)
    faixa_=np.where(t,linha(x*np.sign(f+1e-9),y,(.155,1.47),(-.100,1.03),.030),FORA)
    rosa=np.where(br,u(faixa(ax-.245,.020),u(faixa(ax-.285,.014),u(faixa(ax-.318,.009),ax-.560))),faixa_);rosa=np.where(pe,(l-.90)*.085,rosa);rosa=u(rosa,np.where(t,faixa(flanco,.008),FORA));rosa=np.where(t,u(rosa,faixa(.985+.055*np.cos(ax*16)-y,.012)),rosa)
    e=np.where(t&(f>.05),estrela(x,y,0,1.300,.052),FORA);e2=np.where(t&(f<-.05),estrela(x,y,0,1.31,.078),FORA);r=np.where(t&(f>.05),raio(x,y,.002,1.298,.027),FORA);r2=np.where(t&(f<-.05),raio(-x,y,.002,1.308,.041),FORA)
    d=u(e,e2);rosa=i_(rosa,-u(e,e2)-.009);roxo=i_(roxo,-u(e,e2)-.009);roxo=u(roxo,u(r,r2));return rosa,roxo,i_(d,-u(r,r2))

def miguel(k):
    x,y,ax,br,pe,f,l=k['x'],k['y'],k['ax'],k['braco'],k['perna'],k['frente'],k['lado'];t=(~br)&(~pe)
    # um V largo no peito e nas costas, e raios descendo dos lados
    v=linha(ax,y,(.200,1.470),(.0,1.225),.034);v2=linha(ax,y,(.190,1.395),(.0,1.150),.012);verde=np.where(t,u(v,v2),FORA);verde=np.where(br,u(faixa(ax-.255,.022),u(faixa(ax-.290,.010),i_(ax-.500,.560-ax))),verde);verde=np.where(pe,(l-.89)*.09,verde)
    escuro=np.where(t,i_(ax-np.interp(y,[.95,1.05,1.15,1.25,1.36],[.060,.092,.108,.140,.300]),1.38-y),FORA);escuro=np.where(br,ax-.560,escuro);escuro=np.where(pe,i_((.30-l)*.08,y-.62),escuro);escuro=i_(escuro,-verde-.004)
    e=np.where(t&(f>.05),estrela(x,y,0,1.335,.066),FORA);e2=np.where(t&(f<-.05),estrela(x,y,0,1.34,.086),FORA);r=np.where(t&(f>.05),raio(x,y,.002,1.333,.034),FORA);r2=np.where(t&(f<-.05),raio(-x,y,.002,1.338,.045),FORA)
    d=u(e,e2);verde=i_(verde,-d-.010);escuro=i_(u(escuro,d+.010),-d-.0);branco=i_(d,-u(r,r2));verde=u(verde,u(r,r2));return verde,escuro,branco
def hicaro(k):
    x,y,ax,br,pe,f,l=k['x'],k['y'],k['ax'],k['braco'],k['perna'],k['frente'],k['lado'];t=(~br)&(~pe)
    # ombros e flancos pretos, uma faixa azul que cruza
    ombro=y-np.interp(ax,[0,.06,.14,.21],[1.462,1.440,1.385,1.33]);flanco=i_(ax-np.interp(y,[.95,1.05,1.15,1.25,1.34],[.072,.096,.112,.132,.170]),1.42-y);preto=np.where(t,u(ombro,flanco),FORA);preto=np.where(br,u(i_(ax-.0,.300-ax),ax-.545),preto);preto=np.where(pe,i_((l-.10)*.08+0*y,y-.0),preto)
    azul=np.where(t,u(faixa(ombro,.012),faixa(flanco,.007)),FORA);azul=np.where(br,u(faixa(ax-.315,.016),u(faixa(ax-.342,.008),faixa(ax-.545,.010))),azul);azul=np.where(pe,faixa((l-.10)*.08,.009),azul)
    e=np.where(t&(f>.05),estrela(x,y,0,1.318,.060),FORA);e2=np.where(t&(f<-.05),estrela(x,y,0,1.33,.086),FORA);r=np.where(t&(f>.05),raio(x,y,.002,1.316,.031),FORA);r2=np.where(t&(f<-.05),raio(-x,y,.002,1.328,.045),FORA)
    d=u(e,e2);azul=u(i_(azul,-d-.008),d);preto=i_(preto,-d-.006);branco=u(r,r2);azul=i_(azul,-branco);return preto,azul,branco
