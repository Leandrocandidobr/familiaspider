# a barba: pintada na pele, onde é rala, e em fios, onde é cheia
import numpy as np,cv2
from mathutils import Vector
from cabelo import tubo,junta
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def ruido(S,sx,sy,sem):
    r=np.random.default_rng(sem).standard_normal((S,S)).astype(np.float32);r=cv2.GaussianBlur(r,(0,0),sigmaX=sx,sigmaY=sy);return r/r.std()
def campos(X,tras=0.):
    # só até o canto do maxilar: o lado do pescoço fica limpo
    x,y,z=X[...,0],X[...,1],X[...,2];ax=np.abs(x);lz=np.interp(y,[1.555,1.60,1.62,1.64,1.66,1.69],[.016,.008,.004,.006,.012,.020])+tras;frente=sm(lz-.010,lz+.008,z)*sm(.090,.084,ax)
    boca=np.hypot(ax/.0285,(y-1.6232-.0022*(ax/.027)**2)/.0118)
    return dict(x=x,y=y,z=z,ax=ax,frente=frente,labio=sm(1.12,.92,boca))
def aplica(pm,dens,pelo,pele,forca=1.):
    """escurece a pele até a cor do pelo, conforme a densidade"""
    r=(np.array(pelo)/np.array(pele))[None,None];return np.clip(pm*(1-dens[...,None]*forca)+np.clip(pm,.3,.5)*r*dens[...,None]*forca,0,1)
def rala(pm,X,pelo,pele):
    """a sombra da barba por fazer: bigode fino, queixo e a linha do maxilar"""
    k=campos(X);y,ax=k['y'],k['ax'];face=np.interp(ax,[0,.030,.042,.056,.066,.072,.080],[1.632,1.628,1.627,1.634,1.650,1.676,1.70]);d=sm(0,.016,face-y)*sm(1.552,1.578,y)
    d=d*np.interp(ax,[0,.018,.034,.050,.080],[.62,.52,.62,.80,.85]);maxilar=np.exp(-((y-np.interp(ax,[0,.02,.04,.055,.066,.075],[1.578,1.580,1.592,1.612,1.640,1.670]))/.017)**2);d=np.maximum(d*.72,d*maxilar)
    big=sm(-.001,.0050,np.interp(ax,[0,.014,.0255,.033,.037],[1.6490,1.6500,1.6440,1.634,1.624])-y)*sm(-.0005,.0035,y-np.interp(ax,[0,.013,.0232,.0305,.036],[1.6340,1.6345,1.6300,1.6225,1.614]))*sm(.0375,.031,ax)*(1-.35*sm(.005,.001,ax));canto=np.exp(-((ax-.0335)/.0042)**2)*sm(1.640,1.632,y)*sm(1.594,1.606,y)
    mosca=np.exp(-(ax/.0065)**2)*sm(1.598,1.602,y)*sm(1.6125,1.608,y);lado=np.exp(-((ax-.0165)/.0075)**2)*sm(1.598,1.602,y)*sm(1.613,1.609,y);d=d*(1-.55*lado)
    d=np.maximum.reduce([d,.80*big,.55*canto,.80*mosca])*(1-k['labio'])*k['frente'];n=.75*ruido(X.shape[0],.7,1.1,5)+.55*ruido(X.shape[0],3.5,4.5,6)
    return aplica(pm,np.clip(d*(1+.20*n),0,1),pelo,pele,.50)
def cheia(pm,X,pelo,pele):
    """por baixo dos fios: cheia no maxilar, falhada na bochecha, com a mosca e dois pedaços limpos do lado"""
    k=campos(X,-.006);y,ax=k['y'],k['ax'];face=np.interp(ax,[0,.030,.040,.052,.062,.070,.076],[1.632,1.632,1.633,1.641,1.656,1.682,1.72]);d=sm(-.002,.012,face-y)*sm(1.548,1.572,y)
    maxilar=np.interp(ax,[0,.02,.04,.055,.066,.074],[1.586,1.588,1.600,1.618,1.646,1.676]);cheio=sm(.010,-.006,y-maxilar);n=.8*ruido(X.shape[0],.6,2.4,5)+.5*ruido(X.shape[0],2.5,4.5,6);d=d*(.46+.50*cheio)
    big=sm(-.0005,.0040,np.interp(ax,[0,.014,.0265,.0352,.0385,.041],[1.6505,1.6515,1.6465,1.636,1.626,1.616])-y)*sm(-.0005,.0030,y-np.interp(ax,[0,.013,.0232,.0305,.034],[1.6345,1.6350,1.6305,1.622,1.612]))*sm(.0405,.037,ax);canto=np.exp(-((ax-.0350)/.0062)**4)*sm(1.642,1.634,y)*sm(1.585,1.596,y)
    mosca=np.exp(-(ax/.0070)**4)*sm(1.594,1.600,y)*sm(1.6130,1.6095,y);lado=np.exp(-((ax-.0175)/.0088)**4)*sm(1.590,1.597,y)*sm(1.614,1.610,y);d=d*(1-.78*lado)
    d=np.maximum.reduce([d,.96*big,.95*canto,.92*mosca])*(1-k['labio'])*k['frente'];return aplica(pm,np.clip(d*(1+.26*n*(1-.6*cheio)),0,1),pelo,pele,.96)
class Rosto:
    """a pele do rosto, pra deitar os fios nela"""
    def __init__(s,bv):s.b=bv
    def em(s,p):
        h=s.b.find_nearest(Vector(p));n=np.array(h[1]);return np.array(h[0]),n
def corre(R,V,t0,comp,alto,m=6):
    """um pedaço do caminho V, deitado na pele: levanta no meio e a ponta encosta"""
    V=np.array(V,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(V,axis=0),axis=1))];C=[];S=[]
    for i in range(m):
        u=t0+comp*i/(m-1);j=min(u,d[-1]);p=np.array([np.interp(j,d,V[:,k]) for k in range(3)])
        if u>d[-1]:e=V[-1]-V[-2];p=p+e/np.linalg.norm(e)*(u-d[-1])
        q,n=R.em(p);h=np.interp(i/(m-1),[0,.22,.6,1],[-.0010,alto,alto*.9,.0004]);C.append(q+n*h);S.append(n)
    C=np.array(C);T=np.gradient(C,axis=0);return C,np.cross(np.array(S),T/np.linalg.norm(T,axis=1)[:,None])
def fio(R,V,t0,comp,larg,alto,cor,m=6,lados=5):
    C,S=corre(R,V,t0,comp,alto,m);x=np.linspace(0,1,m);w=larg*np.interp(x,[0,.18,.55,1],[.62,1,.92,.10]);P,I,K=tubo(C,w,np.minimum(w*.62,.0030),S,lados,cor*.72,cor*1.20);return P,I,K,np.repeat(x,lados).tolist()+[0,1]
def bigode(R,rng,cor):
    """grosso, sai do meio, passa por cima da boca e desce pelos lados até a barba"""
    L=[];F=[[(.0025,1.6470,.104),(.014,1.6480,.099),(.0265,1.6430,.089),(.0352,1.6320,.080),(.0385,1.6190,.074),(.0385,1.6050,.069),(.037,1.594,.066)],
             [(.0025,1.6430,.104),(.014,1.6440,.100),(.0255,1.6385,.089),(.0332,1.6280,.080),(.0360,1.6160,.074),(.0360,1.6030,.069),(.035,1.593,.066)],
             [(.0025,1.6390,.103),(.013,1.6398,.099),(.0232,1.6350,.090),(.0305,1.6255,.081),(.0332,1.6150,.075),(.0332,1.6030,.070),(.033,1.593,.067)]]
    for s in(1,-1):
        for r,V in enumerate(F):
            V=[(s*a,b,c) for a,b,c in V]
            for k in range(8):
                t=.0085*k+rng.uniform(-.0012,.0012)+.002*(r%2);L.append(fio(R,V,max(0,t),rng.uniform(.0165,.0205),rng.uniform(.0034,.0042),.0030-.0004*r,cor*rng.uniform(.80,1.25)))
    return L
def reta(z,R):
    """a linha do cabelo na testa, sem o bico do meio"""
    P=z['P'].copy()
    for i,p in enumerate(P):
        ax=abs(p[0])
        if p[2]<.02 or ax>.042:continue
        borda=np.interp(ax,[0,.007,.022,.0315,.0402],[1.7634,1.7652,1.7690,1.7708,1.7711]);alto=p[1]-borda
        if alto>.022:continue
        q,n=R.em(p);h=(p-q)@n;sobe=(1.7722-borda)*(1-np.clip(alto/.022,0,1));m,n2=R.em(q+np.array([0,sobe,-sobe*.9]));P[i]=m+n2*h
    return dict(z,P=P)
def aparada(z,R,k=.62):
    """da barba inteira, o queixo e o maxilar, bem curta; a borda do corte entra na pele"""
    P=z['P'].copy();ax=np.abs(P[:,0]);lim=np.interp(ax,[0,.008,.022,.032,.044,.056,.068,.08],[1.602,1.597,1.594,1.604,1.612,1.628,1.672,1.72]);I=z['I'];I=I[(P[I][:,:,1]<lim[I]).all(1)]
    Q=np.array([R.em(p)[0] for p in P]);P=Q+(P-Q)*k;E=np.sort(np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]),1);e,n=np.unique(E,axis=0,return_counts=True);b=np.unique(e[n==1])
    for i in b:q,m=R.em(P[i]);P[i]=q-m*.0022
    u_,inv=np.unique(I,return_inverse=True);return dict(z,P=P[u_],I=inv.reshape(-1,3),W=z['W'][u_],C=z['C'][u_])
