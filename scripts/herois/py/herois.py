import sys,os,json,numpy as np,cv2
from forma import *
from corpo import empacota,taubin,proporcao
from cabelo import *
from pecas import *
from pessoa import pele_mapa,olho_uv,fino,cabelo_jose,le_tex
import rostos,pinta
from touca import Molde,mascara,gorro
import casa,barbas,comando
SAI='/tmp/corpo/sai/';os.makedirs(SAI,exist_ok=True)
H_="/tmp/corpo/ubc/Hairstyles/Rigged to Head Bone/glTF (Godot -Unreal)/"
CRIANCA=dict(pelvis=(.62,.53,.70),spine_01=(.62,.53,.70),spine_02=(.60,.53,.68),spine_03=(.585,.54,.66),neck_01=(.58,.44,.58),Head=(1,1,1),clavicle=(.53,.56,.62),upperarm=(.545,.62,.62),lowerarm=(.525,.63,.65),hand=(.66,.70,.70),thumb=(.66,.74,.70),index=(.63,.76,.72),middle=(.63,.76,.72),ring=(.63,.76,.72),pinky=(.66,.78,.74),thigh=(.62,.525,.66),calf=(.66,.47,.66),foot=(.80,.70,.72),ball=(.80,.70,.72))
HOMEM=[[1.4,171.3,9.3, 0,.30,0],[3.6,172.1,8.9, 0,.05,0],[6.1,171.2,6.6, .05,-.15,0],[3.4,169.85,7.6, .05,.0,0],[1.95,169.1,7.7, 0,0,0],[5.2,169.8,6.2, .15,-.05,0],[3.4,170.45,7.9, .05,.14,.05],[3.4,168.85,7.7, .05,-.12,0],
  [0,165.6,11.45, 0,-.05,-.25],[1.75,165.2,9.0, .22,-.05,0],[0,168,10.1, 0,0,-.05],[2.65,162.35,7.7, .28,.32,.1],[0,163.0,9.5, 0,0,0],[0,161.5,9.05, 0,.05,0],[5.6,161.2,2.0, .35,0,.2],[4.7,163.5,6.0, .45,.1,.25],[5.6,166.5,5.4, .30,0,.15],[0,159.4,8.6, 0,-.1,0],[0,157.8,6.8, 0,-.1,0],[4.0,160.6,5.4, .4,0,.1],[0,181,-.5, 0,0,0],[7.4,174,-2, .1,0,0],[0,176.9,8.2, 0,0,0],[0,173,-10.8, 0,0,0],[8.6,169,-1.2, 0,0,0],[0,157,3, 0,0,0],[0,154,-12, 0,0,0],[9,155.5,-4, 0,0,0],[0,166,-8.3, 0,0,0],[6,157.5,-3, 0,0,0]]
MULHER=[[1.4,167.3,9.1, 0,.38,0],[3.6,168.2,8.4, 0,.10,0],[6.0,167.6,6.2, .05,-.05,0],[3.45,165.6,7.3, .08,0,0],[1.9,165.0,7.4, 0,0,0],[5.3,165.9,5.8, .2,0,0],[3.45,166.25,7.6, .08,.24,.05],[3.45,164.7,7.3, .08,-.20,0],
  [0,161.75,11.2, 0,.05,-.45],[1.7,161.3,8.9, .10,.05,0],[2.8,158.35,7.4, .30,.40,.1],[0,159.3,9.7, 0,-.05,-.15],[0,157.6,9.1, 0,.0,-.10],[5.0,158,2.2, .45,.1,.3],[4.4,160,6.0, .55,.15,.35],[5.5,163,5.0, .40,0,.25],[0,155.2,8.3, 0,.2,-.2],[0,153.8,6.8, 0,.25,-.2],[3.6,156.6,5.4, .5,.2,.25],[0,176.6,-1, 0,0,0],[7.4,170,-2, .1,0,0],[0,172.8,7.6, 0,0,0],[0,169,-11, 0,0,0],[8.4,164.5,-2, 0,0,0],[0,153.5,3, 0,0,0],[0,150,-9.5, 0,0,0],[6,150,-4, 0,0,0],[0,161,-8.3, 0,0,0]]
def oclusao(partes,n=36,dist=.22):
    rng=np.random.default_rng(3);P=[];I=[];o=0
    for p in partes:P.append(p['P']);I.append(p['I']+o);o+=len(p['P'])
    P=np.concatenate(P);I=np.concatenate(I);b=BVHTree.FromPolygons([Vector(p) for p in P],[tuple(int(x) for x in t) for t in I]);z=(np.arange(n)+.5)/n;ph=np.arange(n)*2.39996;r=np.sqrt(z);D=np.c_[r*np.cos(ph),r*np.sin(ph),np.sqrt(1-z)]
    for p in partes:
        i,inv=solda(p['P'],1e-5);Q=p['P'][i];N=p['N'][i];a=np.ones(len(Q))
        for k in range(len(Q)):
            nn=N[k];t=np.cross(nn,[0,1,0] if abs(nn[1])<.9 else [1,0,0]);t/=np.linalg.norm(t)+1e-9;bb=np.cross(nn,t);o_=Vector(Q[k]+nn*.003);h=0.
            for d in D:
                v=t*d[0]+bb*d[1]+nn*d[2];x=b.ray_cast(o_,Vector(v),dist)
                if x[0] is not None:h+=1-.6*x[3]/dist
            a[k]=1-h/n
        p['AO']=np.asarray(p.get('AO',1.))*np.clip(.18+.95*a[inv],0,1)
def peca_cabelo(nome,cor,brilho=.35,k=1.):
    g=G(H_+nome+'.gltf');n,_,p=next(g.prims());a=p['attributes'];P=g.acc(a['POSITION']).astype(float);I=g.acc(p['indices']).reshape(-1,3).astype(int);return dict(P=P,I=I,W=cabecaW(len(P)),C=np.tile(cor,(len(P),1)),tipo=2,brilho=brilho)
def cabecaW(n):
    W=np.zeros((n,NB));W[:,ID['Head']]=1;return W
def cavanhaque(z):
    """da barba inteira, só o bigode e o queixo; a borda do corte entra na pele"""
    P=z['P'];ax=np.abs(P[:,0]);lim=np.interp(P[:,1],[1.55,1.585,1.605,1.622,1.632,1.655],[.026,.031,.034,.036,.037,.030]);I=z['I'];k=(ax[I]<lim[I]).all(1);I=I[k]
    E=np.sort(np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]),1);e,n=np.unique(E,axis=0,return_counts=True);b=np.unique(e[n==1]);P=P.copy();c=np.array([0,1.63,-.005]);d=P[b]-c;P[b]-=d/np.linalg.norm(d,axis=1)[:,None]*.0045
    u_,inv=np.unique(I,return_inverse=True);return dict(z,P=P[u_],I=inv.reshape(-1,3),W=z['W'][u_],C=z['C'][u_])
def couro(m,cent,linha,cor):
    q=m['P']-cent;el=np.degrees(np.arctan2(q[:,1],np.hypot(q[:,0],q[:,2])));az=np.degrees(np.abs(np.arctan2(q[:,0],q[:,2])));return (m['orig'][:,1]>1.5)&(el>np.interp(az,[0,40,62,75,95,120,180],linha))&~(np.abs(m['orig'][:,0])>.0765)
def cabelo_bruna(cab,corpoB,cent,rng,cor):
    """cachos longos: saem da risca do meio, abrem e caem"""
    L=[];fim=[]
    def fora(q,f):
        r=corpoB.find_nearest(Vector(q))
        if r[0] is not None:
            c=np.array(r[0]);n=np.array(r[1]);d=(q-c)@n
            if d<f and np.linalg.norm(q-c)<.12:q=q+n*(f-d)
        return q
    raizes=[]
    for s in(1,-1):
        for lat,n,f0,f1 in((9,8,56,196),(27,8,50,200),(47,7,58,196),(66,5,74,176)):
            for k in range(n):raizes.append((s,lat+rng.uniform(-3,3),f0+(f1-f0)*k/(n-1)+rng.uniform(-4,4),1.))
    # mais uns por baixo, na nuca, que se cruzam no meio (com a sorte deles: os outros ficam como estavam)
    outra=np.random.default_rng(11);certos=len(raizes)
    for s in(1,-1):
        for k,(lat,fi) in enumerate([(4,150),(13,166),(5,180),(17,186),(9,197),(22,203)]):raizes.append((s,lat+outra.uniform(-2,2),fi+outra.uniform(-3,3),-.55 if k%2==0 else -.15))
    for j,(s,lat,fi,abre) in enumerate(raizes):
        if j==certos:rng=outra
        a=np.radians(lat);b=np.radians(fi);d=np.array([s*np.sin(a),np.cos(a)*np.sin(b),np.cos(a)*np.cos(b)]);p,n=cab.em(d);atras=np.clip((fi-70)/70,0,1);comp=.37+.09*atras-.04*np.sin(a)+rng.uniform(-.03,.05)
        m=21;passo=comp/(m-2);q=p+n*.004;C=[p-n*.006,q];S=[np.array([0,0,1.])]*2;v=n*.55+np.array([s*(1.05-.85*atras)*abre,.10,.05-.75*atras]);v/=np.linalg.norm(v);f=rng.uniform(0,6.28);amp=.0125*rng.uniform(.8,1.25);base=q.copy();w0=2*np.pi/(.088*rng.uniform(.9,1.15));u=0
        for i in range(m-2):
            t=(i+1)/(m-2);v=v*(1-.34)+.34*np.array([s*.10*abre*(1-t),-1,-.10*atras*(1-t)+.03*(1-atras)]);v/=np.linalg.norm(v);base=base+v*passo;h,hn=cab.em(base-cent);dh=np.linalg.norm(h-cent)+.016+.030*min(1,t*3)
            if np.linalg.norm(base-cent)<dh and base[1]>cent[1]-.09:base=cent+(base-cent)/np.linalg.norm(base-cent)*dh
            # o rosto fica livre
            if base[2]>cent[2]+.02 and base[1]<cent[1]+.045:base[0]=s*max(abs(base[0]),.082+.012*t)
            base=fora(base,.020+.012*t);u+=passo;e1=np.cross(v,[0,0,1.]);e1/=np.linalg.norm(e1)+1e-9;e2=np.cross(v,e1);am=amp*min(1,t*4);C.append(base+e1*np.cos(f+w0*u)*am+e2*np.sin(f+w0*u)*am);S.append(e1)
        x=np.linspace(0,1,len(C));w=.0185*np.interp(x,[0,.1,.5,.85,1],[.7,1,1.0,.75,.12])*rng.uniform(.9,1.15);c=cor*rng.uniform(.8,1.25);P,I,K=tubo(np.array(C),w,w*.62,np.array(S),5,c*.7,c*1.25);L.append((P,I,K,np.r_[np.repeat(x,5),0,1]));fim.append((s,atras))
    return L
def monta(q,sexo,rosto,prop,musculo,alt,pele,corcab,tons,painel,opc):
    rng=np.random.default_rng(opc.get('semente',7));o,J,_=base(sexo);corpo=max(o,key=lambda m:len(m['P']));_,inv=solda(corpo['P'])
    for m in o:m['orig']=m['P'].copy();_,iv=solda(m['P']);m['Norig']=normais(m['P'],m['I'],iv)
    Ps=corpo['P'];Ns=corpo['Norig']
    if musculo<1:
        i,iv=solda(corpo['orig']);Q=corpo['P'][i];Wq=corpo['W'][i];cab=Wq[:,ID['Head']]+Wq[:,ID['neck_01']];mao=sum(Wq[:,ID[b]] for b in BONES if any(z in b for z in('hand','thumb','index','middle','ring','pinky')))
        Q2=taubin(Q,vizinhos(iv[corpo['I']],len(Q)),np.clip(1-np.clip(cab*1.5,0,1)-mao,0,1),70);Ps=(Q*musculo+Q2*(1-musculo))[iv];Ns=normais(Ps,corpo['I'],iv)
    casual=opc.get('casual')
    if casual:
        i,iv=solda(corpo['orig']);Q=corpo['P'][i];Wq=corpo['W'][i];cab=Wq[:,ID['Head']]+Wq[:,ID['neck_01']]*.6;mao=sum(Wq[:,ID[b]] for b in BONES if any(z in b for z in('hand','thumb','index','middle','ring','pinky')));Q2=taubin(Q,vizinhos(iv[corpo['I']],len(Q)),np.clip(1-np.clip(cab*1.5,0,1)-mao,0,1),90)
        Ps=casa.veste(Ps,Ns,casual,Q2[iv])
        if casual.get('solta'):
            Ps=comando.solta(Ps,corpo['orig']);i,iv=solda(corpo['orig']);Q=Ps[i];Wq=corpo['W'][i];cab=Wq[:,ID['Head']]+Wq[:,ID['neck_01']];fr_=(corpo['orig'][i][:,1]<1.42)&(corpo['orig'][i][:,1]>.95)&(np.abs(corpo['orig'][i][:,0])<.17);Q2=taubin(Q,vizinhos(iv[corpo['I']],len(Q)),np.clip(fr_*1.-cab*2,0,1),14);Ps=Q2[iv]
        Ns=normais(Ps,corpo['I'],iv)
    print(q,'pintando');X,Y,M=pinta.mapa(corpo,1024,Ps,Ns);k=pinta.campos(X,Y)
    if sexo=='f':
        # o desenho é feito na altura do homem de base
        Xh=X.copy();Xh[...,1]=np.interp(X[...,1],[0,.944,1.0546,1.29,1.4181,1.485],[0,.971,1.072,1.311,1.4555,1.5205]);Xh[...,0]*=np.where((np.abs(X[...,0])>.15)&(X[...,1]>1.25),1.0,1.);k=pinta.campos(Xh,Y)
    cv2.imwrite(SAI+q+'-cor.png',pinta.junta_mapas(*painel(k))[...,::-1])
    nm=le_tex({'m':"Normals Unity - Godot/T_Superhero_Male_Normal.png",'f':"Normals Unity - Godot/T_Superhero_Female_Normal.png"}[sexo]);nm=cv2.resize(nm,(1024,1024),interpolation=cv2.INTER_AREA)
    if musculo<1:
        rs=np.clip((X[...,1]-1.55)/.02,0,1);mao=np.clip((k['ax']-.66)/.03,0,1)*(X[...,1]>1.3);f=np.clip(np.maximum(rs*.45,mao)+musculo*.6,0,1)[...,None];nm=np.array([.5,.5,1])*(1-f)+nm*f
    if casual:
        br_,pe_,pano_=casa.regioes(corpo['orig'].copy(),casual);bX,pX,cX=casa.regioes(X.reshape(-1,3).astype(float),casual);m_=(cX.reshape(X.shape[:2])&(X[...,1]<1.50)).astype(float);m_=cv2.GaussianBlur(m_,(0,0),2)[...,None];nm=nm*(1-m_*.80)+np.array([.5,.5,1])*m_*.80
        # umas dobras de pano
        z_=np.sin(X[...,1]*62+np.sin(X[...,0]*30)*1.4+X[...,2]*18)*np.sin(X[...,1]*23+X[...,0]*17);dob=np.clip(np.abs(z_)**3,0,1)*m_[...,0]*np.interp(X[...,1],[.1,.35,.6,.95,1.08,1.3,1.5],[1,.8,.2,.4,1,.35,.15]);nm[...,1]=np.clip(nm[...,1]+.10*np.sign(z_)*dob,0,1)
    rel=nm.copy();rel[...,1]=1-rel[...,1];rel[...,2]=1;cv2.imwrite(SAI+q+'-relevo.png',(np.clip(rel,0,1)[...,::-1]*255+.5).astype(np.uint8))
    pm=pele_mapa(sexo,.42 if musculo<.5 else .62,1024,1.6 if musculo<.5 else 0)
    if opc.get('pinta_pele'):pm=opc['pinta_pele'](pm,X,opc['cbarba'],pele)
    cv2.imwrite(SAI+q+'-pele.png',(pm[...,::-1]*255+.5).astype(np.uint8))
    # roupas por cima do corpo adulto
    V=Veste(dict(corpo,P=Ps) if casual else corpo,J);ext=[]
    c=lambda h:np.array([h>>16,h>>8&255,h&255])/255
    t={n:c(v) for n,v in tons.items()}
    if casual:
        V.N=Ns;ext+=casual.get('ajeita',casa.ajeita)(V,J,casual,t,sexo)
        for l in 'lr':a,b=bota(J,l,opc.get('cano',.30),t[opc.get('cbota','c')],t[opc.get('csola','d')],opc.get('sola',.026),1.04 if sexo=='m' else .94,None);ext+=[dict(a,brilho=.25),dict(b,tipo=5,brilho=.1)]
    elif opc.get('bota',True):
        fy={'m':1.,'f':.975}[sexo]
        for l in 'lr':
            s=1 if l=='l' else -1;a,b=bota(J,l,opc.get('cano',.33),t[opc.get('cbota','a')],t[opc.get('csola','d')],opc.get('sola',.024),1.0 if sexo=='m' else .90,V);ext+=[dict(a,brilho=.45),dict(b,tipo=5,brilho=.15)]
            x=J[ID['calf_'+l]][0];cy=opc.get('cano',.33);ext.append(dict(V.anel([x,cy,-.055],[0,1,0],.13,[(-.012,.006),(-.012,.016),(-.004,.021),(.006,.021),(.013,.014),(.013,.006)],22,[f'calf_{l}'],t[opc.get('cpunho','c')]),brilho=.6))
            h=J[ID['hand_'+l]];hx=s*opc.get('luva',.575);ext.append(dict(V.anel([hx,h[1],h[2]-.004],[s,0,0],.09,[(-.010,.002),(-.010,.0085),(-.003,.0125),(.005,.0125),(.011,.007),(.011,.002)],18,[f'lowerarm_{l}'],t[opc.get('cpunho','c')]),brilho=.6))
    if opc.get('cinto',True) and not casual:
        y={'m':1.018,'f':1.004}[sexo];ext.append(dict(V.anel([0,y,-.03],[0,1,0],.32,[(-.015,.002),(-.015,.009),(-.006,.0125),(.006,.0125),(.015,.009),(.015,.002)],40,['pelvis','spine_01'],t[opc.get('ccinto','c')]),brilho=.55))
    if opc.get('extra'):ext+=opc['extra'](V,J,opc,t,sexo)
    if opc.get('gola'):
        y={'m':1.515,'f':1.478}[sexo];ext.append(dict(V.anel([0,y,-.038],[0,.96,.28],.16,[(-.022,.004),(-.020,.013),(.0,.016),(.018,.015),(.026,.009),(.022,.003)],30,['neck_01','spine_03'],t[opc['gola']]),brilho=.2))
    if opc.get('capuz'):
        z=capuz(J,V,t[opc['capuz'][0]],t[opc['capuz'][1]]);z['P'][:,1]+=J[ID['neck_01']][1]-1.5205;z['P'][:,0]*=1 if sexo=='m' else .84;ext.append(z)
    # sem os pés de dentro da bota
    f=corpo['I'];corpo['I']=f[~(corpo['orig'][f][:,:,1]<.13).all(1)] if opc.get('bota',True) else f
    # forma
    todas=o+ext
    corpo['P']=Ps
    T=TPS(*esp(rosto));y0=1.545 if sexo=='m' else 1.50;cabs=[]
    if opc.get('fios') or any(len(p_)>3 for p_ in opc.get('pelo',[])):pele_b=BVHTree.FromPolygons([Vector(p_) for p_ in Ps],[tuple(int(x_) for x_ in t_) for t_ in corpo['I']])
    for n,cor,br,*corte in opc.get('pelo',[]):
        z=peca_cabelo(n,np.array(cor),br);z=(corte[0](z) if corte[0] is cavanhaque else corte[0](z,barbas.Rosto(pele_b))) if corte else z;cabs.append(z);todas.append(z)
    if opc.get('fios'):
        P,I,K,E=junta(opc['fios'](barbas.Rosto(pele_b),rng,np.array(opc['cbarba'])));z=dict(P=P,I=I,W=cabecaW(len(P)),C=np.clip(K,0,1),AO=np.clip(.68+.32*np.clip(E*1.6,0,1),0,1),tipo=2,brilho=.18);cabs.append(z);todas.append(z)
    for m in o+cabs:
        w=np.clip((m['P'][:,1]-y0)/.03,0,1)[:,None]*(np.abs(m['P'][:,0])<.13)[:,None];m['P']=m['P']*(1-w)+T(m['P'])*w
    if prop:
        for m in todas:m['P'],Jn=proporcao(m['P'],m['W'],J,prop)
        J=Jn
    ch=min(m['P'][:,1].min() for m in todas)
    for m in todas:m['P']=(m['P']-[0,ch,0])*alt
    J=(J-[0,ch,0])*alt;partes=[];H=J[ID['Head']];cent=H+np.array([0,.118 if sexo=='m' else .115,0])*alt
    cab=Cabeca(corpo['P'],corpo['I'][(corpo['orig'][corpo['I']][:,:,1]>y0+.015).all(1)],cent)
    for m in o:
        n=len(m['P']);_,iv=solda(m['orig']);m['N']=normais(m['P'],m['I'],iv);cc=np.ones((n,3));tp=np.zeros(n);u=m['U'];br=np.full(n,.04 if casual else .22)
        if 'Eyes' in m['nome']:cc[:]=opc.get('olho',(.36,.19,.09));tp[:]=3;u=olho_uv(m,opc.get('iris',.42));u[:,1]+=opc.get('desce',0.)
        elif 'Hair' in m['nome']:
            if opc.get('sobr',1)<1:fino(m,opc['sobr'],1.703 if sexo=='m' else 1.664);m['N']=normais(m['P'],m['I'],iv)
            cc[:]=np.array(opc.get('csobr',np.array(corcab)*.85));tp[:]=2
        else:
            yg=opc.get('pescoco',1.518 if sexo=='m' else 1.481);rostoV=((m['orig'][:,1]-yg)*.96+(m['orig'][:,2]+.038)*.28>0)&(np.abs(m['orig'][:,0])<.13);rosto0=rostoV
            if casual and casual.get('careca'):ra_,rb_=casual['careca'];ox,oz=m['orig'][:,0]/ra_,(m['orig'][:,2]+.031)/rb_;oh=np.hypot(ox,oz);dy=0 if sexo=='m' else -.037;oy=m['orig'][:,1]-dy;rostoV=(oy>1.40)&(oh<(.88 if sexo=='m' else .76)+.18*(np.abs(ox)/np.maximum(1e-6,oh))**4)&((oz>-.4)|(oy>1.534))|(oy>1.555)&(np.abs(m['orig'][:,0])<.13);rosto0=rostoV
            if casual:rostoV=rostoV|~casa.regioes(m['orig'],casual)[2]
            tp[:]=rostoV;cc[:]=pele;br[rostoV]=.12;z=couro(m,cent,opc.get('linha',[44,40,24,8,-8,-22,-30]),corcab);cc[z]=np.array(corcab)*.75;tp[z]=2
            if opc.get('barba') is not None:
                q_=m['orig'];b_=(q_[:,1]<1.645)&(q_[:,1]>1.555)&(q_[:,2]>-.012)&(np.hypot(q_[:,0]/.034,(q_[:,1]-1.622)/.013)>1)&rostoV;cc[b_]=cc[b_]*(1-opc['barba'])+np.array(corcab)*opc['barba']
        partes.append(dict(P=m['P'],N=m['N'],U=u,I=m['I'],W=m['W'],C=cc,tipo=tp,brilho=br))
    for m in ext:m.setdefault('tipo',5)
    for m in ext+cabs:m['N']=normais(m['P'],m['I']);partes.append(m)
    extras=None
    if opc.get('cabelo')=='jose':
        L=cabelo_jose(cab,rng,np.array(corcab));P,I,K,E=junta(L);partes.append(dict(P=P,N=normais(P,I),I=I,W=cabecaW(len(P)),C=np.clip(K,0,1),AO=np.clip(.62+.38*np.clip(E*1.6,0,1),0,1),tipo=2,brilho=.42))
    if opc.get('cabelo')=='bruna':
        PB=np.concatenate([p['P'] for p in partes]);IB=[];oo=0
        for p in partes:IB.append(p['I']+oo);oo+=len(p['P'])
        IB=np.concatenate(IB);bv=BVHTree.FromPolygons([Vector(p) for p in PB],[tuple(int(x) for x in t_) for t_ in IB]);L=cabelo_bruna(cab,bv,cent,rng,np.array(corcab));P,I,K,E=junta(L);partes.append(dict(P=P,N=normais(P,I),I=I,W=cabecaW(len(P)),C=np.clip(K,0,1),AO=np.clip(.6+.4*np.clip(E*2,0,1),0,1),tipo=2,brilho=.4,cachos=True))
    if opc.get('cabelo') in('preso','chanel','cachos'):
        L,sol_=getattr(comando,opc['cabelo'])(cab,None,cent,rng,np.array(corcab));P,I,K,E=junta(L);partes.append(dict(P=P,N=normais(P,I),I=I,W=cabecaW(len(P)),C=np.clip(K,0,1),AO=np.clip(.66+.34*np.clip(E*1.6,0,1),0,1),tipo=2,brilho=.36,solto=sol_))
    if opc.get('fonecom'):
        s_=opc['fonecom'];q_=corpo['orig'];dy_=0 if sexo=='m' else -.043;perto_=lambda x_,y_,z_:corpo['P'][np.argmin(((q_-[x_,y_+dy_,z_])**2).sum(1))];z=comando.comunicador(perto_(s_*.0785,1.655,-.010),perto_(s_*.0265,1.6235,.077),np.array([.09,.09,.11]),np.array([.35,.95,1.]),s_);z['N']=normais(z['P'],z['I']);partes.append(z)
    if opc.get('cabelo') in('curto','franja','onda'):
        L=dict(curto=casa.cabelo_curto,franja=casa.cabelo_franja,onda=casa.cabelo_onda)[opc['cabelo']](cab,rng,np.array(corcab));P,I,K,E=junta(L);partes.append(dict(P=P,N=normais(P,I),I=I,W=cabecaW(len(P)),C=np.clip(K,0,1),AO=np.clip(.62+.38*np.clip(E*1.6,0,1),0,1),tipo=2,brilho=.42))
    if opc.get('bone') is not None:
        z=casa.bone(cab,np.array(opc['bone'],float),alt*.98,**opc.get('jbone',{}));z['N']=normais(z['P'],z['I']);z['tipo']=5;partes.append(z)
    if opc.get('chapeu'):
        z=casa.chapeu(cab,alt*.98,*[np.array(c_,float) for c_ in opc['chapeu']]);z['N']=normais(z['P'],z['I']);partes.append(z)
    if opc.get('brincos'):z=casa.brincos(cab,alt,*opc['brincos']);z['N']=normais(z['P'],z['I']);partes.append(z)
    if opc.get('oculos'):
        yy=np.mean([m['P'][:,1].mean() for m in o if 'Eyes' in m['nome']]);zz=max(m['P'][:,2].max() for m in o if 'Eyes' in m['nome']);a_=opc['oculos'];L=oculos(yy+a_.get('sobe',0),a_['l'],a_['a'],a_['m'],zz+a_.get('z',.016),np.array(a_['cor']),a_.get('fio',.0022),a_.get('q',2.6),a_.get('h',.078));L=L+(lentes(yy+a_.get('sobe',0),a_['l'],a_['a'],a_['m'],zz+a_.get('z',.016),a_['reflexo'],a_.get('q',2.6)) if a_.get('reflexo') else [])+(tampas(yy+a_.get('sobe',0),a_['l'],a_['a'],a_['m'],zz+a_.get('z',.016),a_['escuro'],a_.get('q',2.6)) if a_.get('escuro') else []);P,I,K,E=junta(L);partes.append(dict(P=P,N=normais(P,I),I=I,W=cabecaW(len(P)),C=K,tipo=4,brilho=.8))
    print(q,'sombras');oclusao(partes)
    # a máscara e o gorro vêm guardados junto
    rosto_=corpo['I'][(corpo['orig'][corpo['I']][:,:,1]>(1.47 if sexo=='m' else 1.44)).all(1)&(np.abs(corpo['orig'][corpo['I']][:,:,0])<.12).all(1)];iu,ii=np.unique(rosto_,return_inverse=True);olhos_=np.concatenate([m['P'] for m in o if 'Eyes' in m['nome']]);dir_=olhos_[olhos_[:,0]>0];po=np.array([dir_[:,0].mean(),dir_[:,1].mean(),dir_[:,2].max()]);queixo=corpo['P'][(corpo['orig'][:,1]>1.555-(0 if sexo=='m' else .04))&(corpo['orig'][:,1]<1.60)&(corpo['orig'][:,2]>.055)&(np.abs(corpo['orig'][:,0])<.02)][:,1].min()
    M_=Molde(corpo['P'][iu],ii.reshape(-1,3),po,queixo,J[ID['neck_01']][1]+.012*alt);a=mascara(M_,J,None);g_,linha_=gorro(M_)
    for z in(a,g_):z['N']=normais(z['P'],z['I']);z['AO']=np.ones(len(z['P']));partes.append(z)
    rn=lambda *v:[round(float(x),4) for x in v]
    # onde fica a boca, pra quando falam
    q_=corpo['orig'];ca_,by_=(.0265,1.6225) if sexo=='m' else (.0280,1.5845);perto=lambda x_,y_,z_:corpo['P'][np.argmin(((q_-[x_,y_,z_])**2).sum(1))];b1,b2=perto(ca_,by_,.077),perto(-ca_,by_,.077);bm=(perto(0,by_+.0075,.096)+perto(0,by_-.0085,.091))/2
    empacota(SAI+q+'.bin',partes,J,dict(boca=rn(bm[1],abs(b1[0]-b2[0])/2,min(b1[2],b2[2])),tons=tons,alto=opc.get('alto',1.),mascara=dict(alto=rn(M_.topo+.03)[0],baixo=rn(M_.baixo+.004)[0],olho=rn(*po),larg=rn(M_.meia)[0],queixo=rn(queixo)[0],topo=rn(M_.topo)[0],meio=rn(M_.meio)[0]),gorro=rn(linha_)[0]));return partes,J
PELO_L=(.050,.038,.034);BARBA=(.105,.075,.062)
def meio(S,k):return {o:tuple(1+(np.array(v)-1)*k) for o,v in S.items()}
def rosto_k(R,k):return [[*r[:3],*(np.array(r[3:])*k)] for r in R]
MAGRO=dict(pelvis=(.95,1,.93),spine_01=(.93,1,.90),spine_02=(.91,1,.88),spine_03=(.92,1,.88),neck_01=(.92,1.02,.92),Head=(1,1,1),clavicle=(.94,.95,.94),upperarm=(1.0,.84,.84),lowerarm=(1.0,.86,.86),hand=(.98,.94,.94),thigh=(.90,1.0,.88),calf=(.90,1.0,.90),foot=(.98,1,.98),ball=(.98,1,.98))
HICARO=[*rosto_k(rostos.MENINO,.20),[1.3,162.9,9.0, 0,.12,.16],[1.3,161.7,8.6, 0,-.10,.18]]
def une(a,b):return {**a,**b}
JOSE=lambda n,tons,painel,**o:monta(n,'m',rostos.MENINO,CRIANCA,0.,1.05,(.90,.665,.52),(.155,.085,.055),tons,painel,dict(cabelo='jose',sobr=.62,iris=.36,desce=-.012,alto=.62,**o))
LEANDRO=lambda n,tons,painel,**o:monta(n,'m',HOMEM,None,1.,.995,(.74,.505,.365),PELO_L,tons,painel,dict(pelo=[('Hair_Buzzed',PELO_L,.15),('Hair_Beard',BARBA,.10)],sobr=.85,linha=[52,50,30,10,-8,-22,-30],barba=.42,oculos=dict(l=.0255,a=.0165,m=.0095,cor=(.03,.03,.04),fio=.0026,q=3.4,z=.020,h=.080),alto=1.03,**o))
BRUNA=lambda n,tons,painel,**o:monta(n,'f',MULHER,None,.85,.955,(.885,.645,.505),(.085,.052,.042),tons,painel,dict(cabelo='bruna',sobr=.8,linha=[50,46,30,14,-4,-20,-30],olho=(.30,.16,.08),oculos=dict(l=.0250,a=.0205,m=.0095,cor=(.86,.66,.36),fio=.0014,q=2.3,z=.020,h=.078),alto=.98,**o))
PELO_M=(.115,.075,.055);PELO_H=(.045,.036,.034)
MIGUEL=lambda n,tons,painel,**o:monta(n,'m',rosto_k(rostos.MENINO,.55),meio(CRIANCA,.46),.12,1.03,(.915,.700,.565),PELO_M,tons,painel,une(dict(pelo=[('Hair_SimpleParted',PELO_M,.38)],linha=[50,46,30,10,-6,-18,-26],sobr=.75,iris=.39,desce=-.006,alto=.85),o))
HIC=lambda n,tons,painel,**o:monta(n,'m',HICARO,MAGRO,.42,.985,(.665,.430,.285),PELO_H,tons,painel,dict(cabelo='franja',sobr=.80,linha=[52,48,33,14,-4,-20,-28],iris=.41,olho=(.17,.09,.05),brincos=(80,-15),alto=1.0,**o))
PELO_R=(.062,.050,.045);PELO_V=(.060,.050,.046);BARBA_V=(.072,.056,.050)
ANCORAS=[[0,181,-.5, 0,0,0],[7.4,174,-2, .1,0,0],[0,176.9,8.2, 0,0,0],[0,173,-10.8, 0,0,0],[8.6,169,-1.2, 0,0,0],[0,157,3, 0,0,0],[0,154,-12, 0,0,0],[9,155.5,-4, 0,0,0],[0,166,-8.3, 0,0,0],[6,157.5,-3, 0,0,0]]
RAFAEL=[[1.4,171.3,9.3, 0,.08,.02],[3.6,172.1,8.9, .02,.02,0],[6.1,171.2,6.6, .05,-.04,0],[3.4,169.85,7.6, .05,0,0],[1.95,169.1,7.7, 0,0,0],[5.2,169.8,6.2, .15,.02,0],[3.4,170.45,7.9, .05,.10,.05],[3.4,168.85,7.7, .05,.03,.02],
  [0,165.6,11.45, 0,-.02,-.18],[1.75,165.2,9.0, .20,.0,.08],[0,168,10.1, 0,0,-.02],[2.65,162.35,7.7, .62,.70,.15],[0,163.0,9.5, 0,.02,-.02],[0,161.5,9.05, 0,-.02,.02],[5.6,161.2,2.0, .22,-.05,.15],[4.7,163.5,6.0, .42,.22,.35],[5.6,166.5,5.4, .28,.10,.20],
  [0,159.4,8.6, 0,-.22,.06],[0,157.8,6.8, 0,-.30,.08],[4.0,160.6,5.4, .28,-.05,.20],*ANCORAS]
VALDEIR=[[1.4,171.3,9.3, .05,-.02,.12],[3.6,172.1,8.9, .05,-.10,.15],[6.1,171.2,6.6, .10,-.14,.05],[3.4,169.85,7.6, .08,0,0],[1.95,169.1,7.7, 0,0,0],[5.2,169.8,6.2, .15,-.04,0],[3.4,170.45,7.9, .05,.05,.05],[3.4,168.85,7.7, .05,.08,.02],
  [0,165.6,11.45, 0,-.10,.02],[1.75,165.2,9.0, .38,-.04,.12],[0,168,10.1, 0,0,.05],[2.65,162.35,7.7, .62,.66,.18],[0,163.0,9.5, 0,.04,.05],[0,161.5,9.05, 0,-.02,.08],[5.6,161.2,2.0, .66,-.02,.30],[4.7,163.5,6.0, .80,.22,.50],[5.6,166.5,5.4, .60,.05,.30],
  [0,159.4,8.6, 0,.05,.12],[0,157.8,6.8, 0,.0,.15],[4.0,160.6,5.4, .60,.0,.28],*ANCORAS]
ROBUSTO=dict(pelvis=(1.05,1,1.07),spine_01=(1.09,1,1.15),spine_02=(1.08,1,1.13),spine_03=(1.06,1,1.07),neck_01=(1.08,.97,1.08),Head=(1.02,1,1.02),clavicle=(1.03,1,1.03),upperarm=(.995,1.09,1.09),lowerarm=(.99,1.07,1.07),hand=(1.02,1.03,1.03),thigh=(1.07,.975,1.08),calf=(1.05,.975,1.06),foot=(1.02,1,1.02),ball=(1.02,1,1.02))
RAF=lambda n,tons,painel,**o:monta(n,'m',RAFAEL,meio(MAGRO,.30),.70,1.0,(.800,.570,.430),PELO_R,tons,painel,une(dict(pelo=[('Hair_Buzzed',PELO_R,.15,barbas.reta)],sobr=.95,linha=[64,62,50,34,14,-6,-16],pinta_pele=barbas.rala,cbarba=PELO_R,iris=.41,olho=(.20,.115,.06),alto=1.01),o))
VAL=lambda n,tons,painel,**o:monta(n,'m',VALDEIR,ROBUSTO,.58,1.0,(.690,.455,.318),PELO_V,tons,painel,une(dict(pelo=[('Hair_Buzzed',PELO_V,.15),('Hair_Beard',BARBA_V,.10,barbas.aparada)],fios=barbas.bigode,sobr=1.,linha=[64,62,50,34,14,-6,-16],pinta_pele=barbas.cheia,cbarba=BARBA_V,iris=.41,olho=(.20,.11,.06),oculos=dict(l=.0270,a=.0142,m=.0092,cor=(.075,.065,.075),fio=.0016,q=7.,z=.019,h=.080,reflexo=((.50,.38,.90),(.74,.66,1.0))),alto=1.02),o))
GENTE={
 'jose':lambda:JOSE('jose',dict(a=0xd0202a,b=0x1f4fc0,c=0xf4b81c,d=0xf6f2ea),pinta.jose,cano=.33,luva=.575,gola='a'),
 'leandro':lambda:LEANDRO('leandro',dict(a=0x17181f,b=0xc81f2b,c=0x3a3d49,d=0xf2efe9),pinta.leandro,gola='a',capuz=('a','b'),cbota='a',csola='b',cpunho='b',ccinto='c',cano=.36,luva=.56),
 'bruna':lambda:BRUNA('bruna',dict(a=0xf4eff3,b=0xe8438f,c=0x3b2354,d=0xff7fb4),pinta.bruna,capuz=('a','b'),gola='a',cbota='b',csola='a',cpunho='a',ccinto='b',cano=.34,luva=.56),
 'miguel':lambda:MIGUEL('miguel',dict(a=0x1e3f86,b=0x9be02f,c=0x111a33,d=0xf4f6ee),pinta.miguel,gola='c',cbota='b',csola='c',cpunho='c',ccinto='b',cano=.31,luva=.565),
 'hicaro':lambda:HIC('hicaro',dict(a=0xf2efe8,b=0x1b1d25,c=0x2f9be8,d=0xf2efe8),pinta.hicaro,gola='b',cbota='b',csola='c',cpunho='c',ccinto='b',cano=.37,luva=.56),
 'rafael':lambda:RAF('rafael',dict(a=0x5a2cb4,b=0x16c4d6,c=0x21123e,d=0xf1eefb),pinta.rafael,gola='c',cbota='c',csola='b',cpunho='b',ccinto='c',cano=.36,luva=.56),
 'valdeir':lambda:VAL('valdeir',dict(a=0xef7d16,b=0x29211d,c=0xffc93a,d=0xfff4df),pinta.valdeir,gola='b',cbota='b',csola='c',cpunho='c',ccinto='c',cano=.34,luva=.555),
 'jose-casual':lambda:JOSE('jose-casual',dict(a=0xc9262b,b=0x33508a,c=0x8f1c22,d=0xf6f2ea),casa.moletom,casual=dict(cpunho='c'),capuz=('a','b'),cbota='a',csola='d'),
 'leandro-casual':lambda:LEANDRO('leandro-casual',dict(a=0x1d1f26,b=0x2b3752,c=0xb8222c,d=0xe9e6df),casa.moletom,casual=dict(cpunho='c'),capuz=('a','c'),cbota='a',csola='d'),
 'bruna-casual':lambda:BRUNA('bruna-casual',dict(a=0xf3edec,b=0x4a648f,c=0xe77fae,d=0xe77fae),casa.moletom,casual=dict(cpunho='c'),capuz=('a','c'),cbota='c',csola='a'),
 'miguel-casual':lambda:MIGUEL('miguel-casual',dict(a=0x232b3d,b=0x7c6d54,c=0x9be02f,d=0xf4f6ee),casa.camiseta,casual=dict(manga=.355,barra=.50),bone=(.76,.13,.15),cbota='c',csola='a',pelo=[('Hair_Buzzed',PELO_M,.15)]),
 'hicaro-casual':lambda:HIC('hicaro-casual',dict(a=0xd8cdbc,b=0x202c47,c=0x202c47,d=0xf2efe8),casa.camiseta,casual=dict(manga=.375,barra=.46,corrente=1),cbota='d',csola='d'),
 'rafael-casual':lambda:RAF('rafael-casual',dict(a=0x12a39e,b=0x2b3a5c,c=0xf4f6f4,d=0x0b5f66),casa.polo,casual=dict(manga=.365,barra=.10,colarinho='a',friso='c'),cbota='d',csola='c'),
 'valdeir-casual':lambda:VAL('valdeir-casual',dict(a=0x20222c,b=0x4d74a8,c=0x1fb6c9,d=0xf2efe8),casa.lisa,casual=dict(manga=.375,barra=.10,careca=(.090,.098)),cbota='a',csola='d',bone=(.118,.118,.136),jbone=dict(frente=True,det=(.215,.215,.245))),
 'therezinha':lambda:monta('therezinha','f',comando.TEREZA,comando.CHEIA,.0,.915,(.775,.545,.415),(.60,.605,.635),dict(a=0x23242f,b=0xc4182a,c=0xf6f2ea,d=0xe8b53a,e=0x27406e,f=0x16161b),comando.therezinha,dict(casual=dict(manga=.645,barra=.10,careca=(.082,.090),solta=1,ajeita=comando.veste_therezinha),cabelo='preso',linha=[50,47,34,18,0,-12,-20],sobr=.72,csobr=(.36,.34,.35),pinta_pele=comando.rugas,cbarba=(.3,.2,.2),olho=(.20,.12,.07),cano=.43,cbota='f',csola='f',fonecom=-1,oculos=dict(l=.0288,a=.0198,m=.0082,cor=(.05,.05,.06),fio=.0024,q=3.0,z=.019,h=.080,escuro=(.045,.045,.062),reflexo=((.40,.46,.62),(.66,.72,.86))),alto=.93)),
 'higinex':lambda:monta('higinex','f',comando.HIGINA,None,.75,.945,(.865,.640,.505),(.088,.052,.040),dict(a=0xf5f6f0,b=0x12936a,c=0xf0b838,d=0x0b5a43),comando.higinex,dict(cabelo='chanel',linha=[52,48,32,16,0,-16,-24],sobr=.72,olho=(.26,.17,.08),extra=comando.veste_higinex,gola='b',cbota='b',csola='a',cpunho='c',ccinto='c',cano=.36,luva=.56,brincos=(82,-14,(.95,.76,.34)),fonecom=-1,alto=.97))}
if __name__=='__main__':
    for q in sys.argv[1:] or GENTE:GENTE[q]()
