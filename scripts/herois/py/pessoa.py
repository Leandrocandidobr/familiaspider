import sys,numpy as np,cv2,json
from forma import *
from corpo import empacota,taubin,proporcao,CRIANCA
from cabelo import *
import rostos
Tx="/tmp/corpo/ubc/Base Characters/Textures/"
def le_tex(n):return cv2.imread(Tx+n)[...,::-1].astype(float)/255
def pele_mapa(sexo,k=.6,S=1024,borra=0):
    """a pele como razão da cor média (0,5 = neutro)"""
    t=le_tex({'m':"T_Superhero_Male_Ligh.png",'f':"T_Superhero_Female_Light_BaseColor.png"}[sexo]);t=cv2.resize(t,(S,S),interpolation=cv2.INTER_AREA);r=t[int(.10*S):int(.28*S),int(.08*S):int(.29*S)].reshape(-1,3);m=np.median(r,0)
    if borra:t=cv2.GaussianBlur(t,(0,0),borra)
    return np.clip(.5*np.power(np.maximum(t,.02)/m,k),0,1)
def olho_uv(m,esc=.44):
    u=m['U'].copy()
    for s in(1,-1):
        k=np.sign(m['orig'][:,0])==s;q=m['P'][k];f=q[:,2]>np.percentile(q[:,2],55);ce=(q[f].max(0)+q[f].min(0))/2;r=(q[:,0].max()-q[:,0].min())/2;u[k]=np.c_[.5+(q[:,0]-ce[0])/r*esc,.5-(q[:,1]-ce[1])/r*esc]
    return u
def prepara(sexo,rosto=None,prop=None,musculo=1.,alt=1.):
    o,J,_=base(sexo);corpo=max(o,key=lambda m:len(m['P']))
    for m in o:m['orig']=m['P'].copy();m['Jb']=J
    i,inv=solda(corpo['P']);corpo['solda']=(i,inv);Q=corpo['P'][i];Wq=corpo['W'][i];Ts=inv[corpo['I']]
    if musculo<1:
        cab=Wq[:,ID['Head']]+Wq[:,ID['neck_01']];mao=sum(Wq[:,ID[b]] for b in BONES if any(k in b for k in('hand','thumb','index','middle','ring','pinky')));pe=sum(Wq[:,ID[b]] for b in BONES if 'foot' in b or 'ball' in b)
        Q2=taubin(Q,vizinhos(Ts,len(Q)),np.clip(1-np.clip(cab*1.5,0,1)-mao-pe*.7,0,1),70);corpo['P']=(Q*musculo+Q2*(1-musculo))[inv]
    if rosto is not None:
        T=TPS(*esp(rosto));y0=1.545 if sexo=='m' else 1.50
        for m in o:
            w=np.clip((m['orig'][:,1]-y0)/.03,0,1)[:,None]*(np.abs(m['orig'][:,0])<.13)[:,None];m['P']=m['P']*(1-w)+T(m['P'])*w
    if prop:
        for m in o:m['P'],Jn=proporcao(m['P'],m['W'],J,prop)
        J=Jn
    ch=corpo['P'][:,1].min()
    for m in o:m['P']=(m['P']-[0,ch,0])*alt
    J=(J-[0,ch,0])*alt
    for m in o:_,iv=solda(m['orig']);m['N']=normais(m['P'],m['I'],iv)
    return o,corpo,J
def cabecaW(n):
    W=np.zeros((n,NB));W[:,ID['Head']]=1;return W
def parte_cabelo(L,brilho=.4,solto=0.):
    P,I,K,E=junta(L);i,inv=solda(P,1e-6);return dict(P=P,N=normais(P,I),U=np.zeros((len(P),2)),I=I,W=cabecaW(len(P)),C=np.clip(K,0,1),AO=np.clip(.62+.38*np.clip(E*1.6,0,1),0,1),tipo=2,brilho=brilho,solto=np.asarray(E)**2*solto)
def fino(m,k,y=1.703):
    """a sobrancelha afinada em volta da própria linha"""
    s=m['orig'][:,1]>y;x=np.abs(m['P'][s][:,0]);yy=m['P'][s][:,1];c=np.polyfit(x,yy,3);l=np.polyval(c,x);m['P'][s,1]=l+(yy-l)*k
def cabelo_jose(cab,rng,cor):
    """ondas curtas por toda a cabeça e o topete na frente"""
    L=[]
    def d(az,el):a=np.radians(az);e=np.radians(el);return np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)])
    coroa=d(168,60)
    def flui(v,vira=0.):
        t=v-coroa*(v@coroa);n=np.linalg.norm(t);t=t/n if n>1e-3 else np.array([1.,0,0]);return rot(t,v,vira)
    N=210
    for k in range(N):
        y=1-2*(k+.5)/N;r=np.sqrt(max(0,1-y*y));a=k*2.39996;v=np.array([r*np.cos(a),y,r*np.sin(a)]);el=np.degrees(np.arcsin(y));az=np.degrees(np.arctan2(v[0],v[2]));A=abs(az)
        if el<np.interp(A,[0,40,62,75,95,120,180],[47,43,27,12,-4,-17,-25]):continue
        topo=np.clip((el-25)/35,0,1);f=flui(v,(.45*topo+rng.uniform(-.28,.28))*(1 if az>-20 else -1))
        L.append(mecha(cab,v,f,(.036+.022*topo)*rng.uniform(.88,1.14),.0150+.0035*topo,onda=.42+.12*topo,sobe=.42+.38*topo,cai=.30-.2*topo,cor=cor*rng.uniform(.88,1.12),fase=rng.uniform(0,6.28),levanta=.006+.007*topo,gros=.62))
    for k in range(9):
        x=(k-4)/4;v=d(x*42+6,53-8*x*x+rng.uniform(-2,2));f=np.array([.60-.25*x,.28,.9]);L.append(mecha(cab,v,f,.062+.012*(1-x*x)+rng.uniform(-.004,.006),.0185,onda=.62,sobe=1.10-.3*abs(x),cai=.60,cor=cor*rng.uniform(.98,1.18),fase=1.2+.5*x,levanta=.014,gros=.62))
    for s,az in((1,73),(-1,-73),(1,84),(-1,-84)):
        v=d(az,19);L.append(mecha(cab,v,np.array([0,-1,.30]),.036,.0125,onda=.35,sobe=.30,cai=.2,cor=cor))
    return L
if __name__=='__main__':
    rng=np.random.default_rng(7);o,corpo,J=prepara('m',rostos.MENINO,CRIANCA,0.,1.05);H=J[ID['Head']];cent=H+np.array([0,.118,.0])
    cab=Cabeca(corpo['P'],corpo['I'][(corpo['orig'][corpo['I']][:,:,1]>1.56).all(1)],cent)
    pele=np.array([.90,.665,.52]);cor=np.array([.155,.085,.055]);partes=[]
    for m in o:
        n=len(m['P']);c=np.ones((n,3));t=np.zeros(n);u=m['U'];ao=np.ones(n)
        if 'Eyes' in m['nome']:c[:]=(.36,.19,.09);t[:]=3;u=olho_uv(m,.40)
        elif 'Hair' in m['nome']:fino(m,.62);m['N']=normais(m['P'],m['I']);c[:]=cor*.9;t[:]=2
        else:
            t[:]=np.where(m['orig'][:,1]>1.55,1,0);c[:]=np.where(t[:,None]==1,pele,[.75,.13,.16])
            # o couro cabeludo pintado
            q=(m['P']-cent);el=np.degrees(np.arctan2(q[:,1],np.hypot(q[:,0],q[:,2])));az=np.degrees(np.abs(np.arctan2(q[:,0],q[:,2])));orelha=(np.abs(m['orig'][:,0])>.076)
            linha=np.interp(az,[0,40,62,75,95,120,180],[44,40,24,8,-8,-22,-30]);k=(t==1)&(el>linha)&~orelha;c[k]=cor*.8;t[k]=2
        partes.append(dict(P=m['P'],N=m['N'],U=u,I=m['I'],W=m['W'],C=c,AO=ao,tipo=t,brilho=.25))
    partes.append(parte_cabelo(cabelo_jose(cab,rng,cor),.45));empacota('/tmp/corpo/jose.bin',partes,J)
    cv2.imwrite('/tmp/corpo/pele_m.png',(pele_mapa('m',.45,1024,1.5)[...,::-1]*255).astype(np.uint8));cv2.imwrite('/tmp/corpo/pele_f.png',(pele_mapa('f',.6)[...,::-1]*255).astype(np.uint8))
