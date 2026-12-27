# os inimigos que andam: robô de sucata, blindado e o Noel infectado, nos mesmos ossos dos heróis
import sys,numpy as np,cv2
import bpy
from gl import *
from forma import *
from corpo import empacota,taubin,proporcao
from cabelo import *
from gigantes import une_partes,lasca,folha,perto,facetas
from herois import oclusao,cabecaW,SAI,HOMEM,peca_cabelo
from pecas import Veste,loft
from pessoa import olho_uv
import touca,casa
def dizima(P,I,W,alvo):
    """menos triângulos, com os pesos juntos"""
    i,inv=solda(P,1e-5);P=P[i];W=W[i];T=inv[I];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])];me=bpy.data.meshes.new('m');me.from_pydata([tuple(p) for p in P],[],[tuple(int(x) for x in t) for t in T]);ob=bpy.data.objects.new('m',me);bpy.context.collection.objects.link(ob)
    usa=np.where(W.max(0)>1e-3)[0]
    for b in usa:
        g=ob.vertex_groups.new(name=str(b))
        for v in np.where(W[:,b]>1e-3)[0]:g.add([int(v)],float(W[v,b]),'REPLACE')
    d=ob.modifiers.new('d','DECIMATE');d.ratio=min(1,alvo/len(T));d.use_collapse_triangulate=True;dg=bpy.context.evaluated_depsgraph_get();ev=ob.evaluated_get(dg);m2=ev.to_mesh();P2=np.array([v.co[:] for v in m2.vertices]);I2=np.array([p.vertices[:] for p in m2.polygons]);W2=np.zeros((len(P2),NB))
    for v in m2.vertices:
        for g in v.groups:W2[v.index,int(ob.vertex_groups[g.group].name)]=g.weight
    ev.to_mesh_clear();bpy.data.objects.remove(ob);bpy.data.meshes.remove(me);W2[W2.sum(1)<1e-6,0]=1;return P2,I2,W2/W2.sum(1,keepdims=True)
def manequim(n0,n1):
    g=G('/tmp/corpo/UAL1.glb');N=g.nodes();W0,par=world(g);nome={n.get('name'):i for i,n in enumerate(N)};J=np.array([W0[nome[b]][:3,3] for b in BONES]);sk=g.j['skins'][0];jt=sk['joints'];mapa={};
    for k,i in enumerate(jt):
        j=i
        while N[j].get('name') not in ID:
            if j not in par:j=nome['pelvis'];break
            j=par[j]
        mapa[k]=ID[N[j]['name']]
    pr=[]
    for m in g.j['meshes']:
        for p in m['primitives']:
            a=p['attributes'];P=g.acc(a['POSITION']).astype(float);I=g.acc(p['indices']).reshape(-1,3).astype(int);jn=g.acc(a['JOINTS_0']).astype(int);w=g.acc(a['WEIGHTS_0']).astype(float);w=w/(w.sum(1,keepdims=True)+1e-9);W=np.zeros((len(P),NB))
            for c in range(4):np.add.at(W,(np.arange(len(P)),[mapa[x] for x in jn[:,c]]),w[:,c])
            pr.append((P,I,W))
    # a malha vem na pose em que os ossos foram presos
    ib=g.acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);print('altura',pr[0][0].min(0),pr[0][0].max(0));return [dizima(*pr[0],n0),dizima(*pr[1],n1)],J
def esfera(c,r,na=12,nb=7,meia=False):
    P=[];I=[];r=np.broadcast_to(np.array(r,float),(3,))
    for i in range(nb):
        t=np.pi*(.5 if meia else 1)*i/(nb-1)
        for k in range(na):a=2*np.pi*k/na;P.append(np.array(c)+r*np.array([np.sin(t)*np.cos(a),np.cos(t),np.sin(t)*np.sin(a)]))
    for i in range(nb-1):
        for k in range(na):a,b=i*na+k,i*na+(k+1)%na;I+=[[a,b+na,b],[a,a+na,b+na]]
    return np.array(P),np.array(I)
def caixa(c,t,ch=.2,R=None):
    """caixa chanfrada"""
    t=np.array(t,float)/2;q=ch*t.min();S=[]
    for y,k in((-t[1],1),(-t[1]+q,0),(t[1]-q,0),(t[1],1)):
        x,z=t[0]-q*k,t[2]-q*k;o=q*.9;S.append(np.array([[x,y,z-o],[x-o,y,z],[-x+o,y,z],[-x,y,z-o],[-x,y,-z+o],[-x+o,y,-z],[x-o,y,-z],[x,y,-z+o]]))
    P,I=loft(S);P=P if R is None else P@np.array(R).T;return P+np.array(c),I
def rx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def pe(o):W=np.zeros(NB);W[ID[o]]=1;return W
LATA=9
def robo(q='robo',tanque=False):
    (A,B),J=manequim(2900 if not tanque else 2600,2300);partes=[];prop=None
    if tanque:prop=dict(pelvis=(1.20,1,1.25),spine_01=(1.25,1,1.3),spine_02=(1.45,1.02,1.45),spine_03=(1.60,1.05,1.55),neck_01=(1.3,.6,1.3),Head=(1.0,.95,1.0),clavicle=(1.42,1.3,1.3),upperarm=(1.05,1.55,1.55),lowerarm=(1.05,1.70,1.70),hand=(1.55,1.5,1.55),thumb=(1.5,1.4,1.4),index=(1.4,1.4,1.4),middle=(1.4,1.4,1.4),ring=(1.4,1.4,1.4),pinky=(1.4,1.4,1.4),thigh=(1.35,.90,1.40),calf=(1.45,.88,1.45),foot=(1.4,1.1,1.25),ball=(1.4,1.1,1.25))
    ex=[]  # (P,I,osso,cor,tipo,brilho)
    def poe(pi,osso,cor,tipo=5,brilho=.5):ex.append((*pi,osso,cor,tipo,brilho))
    H=J[ID['Head']];hy=H[1]
    # visor preto com dois olhos acesos, bravos
    esc=(.045,.05,.065);luz=(1.,.36,.12) if not tanque else (.25,.85,1.)
    P,I=esfera([0,hy+.118,.022],[.090,.056,.112],20,9);k=P[:,2]>.055;P[:,1]=np.where(k,P[:,1],P[:,1]);m=(P[I][:,:,2]>.030).all(1);I=I[m];poe((P,I),'Head',esc,5,.95)
    for s in(1,-1):P,I=caixa([s*.036,hy+.124,.124],[.042,.018,.020],.5,rz(-s*.30));poe((P,I),'Head',luz,4,1.)
    # orelhas e antena
    for s in(1,-1):poe(caixa([s*.092,hy+.10,-.005],[.030,.070,.070],.35),'Head',(.30,.32,.36),5,.6)
    P,I,K=tubo(np.array([[.092,hy+.13,-.005],[.100,hy+.20,-.015],[.100,hy+.275,-.02]]),[.006,.004,.004],[.006,.004,.004],np.array([1.,0,0]),6);poe((P,I),'Head',(.30,.32,.36));poe(esfera([.100,hy+.285,-.02],.014,8,5),'Head',luz,4,1.)
    # peito: lâmpada, grade e mochila
    y3=J[ID['spine_03']][1];poe(caixa([0,y3+.115,.135],[.115,.085,.040],.3,rx(-.12)),'spine_03',(.26,.28,.33),5,.6);poe(esfera([0,y3+.118,.156],[.026,.026,.012],12,6),'spine_03',luz,4,1.)
    for i in range(3):poe(caixa([0,y3-.005-.026*i,.142-.004*i],[.090,.011,.020],.3),'spine_02',(.20,.21,.25),5,.5)
    poe(caixa([0,y3+.09,-.165],[.21,.24,.10],.35),'spine_03',(.92,.92,.92),LATA,.45);
    for s in(1,-1):poe(caixa([s*.065,y3+.20,-.175],[.045,.13,.045],.4),'spine_03',(.30,.32,.36),5,.6)
    for s,l in((1,'l'),(-1,'r')):
        a=J[ID['upperarm_'+l]];f=1.5 if tanque else 1.;P,I=esfera([a[0]+s*.012,a[1]+.018,a[2]],[.082*f,.075*f,.090*f],14,8);m=(P[I][:,:,1]>a[1]-.012).all(1);poe((P,I[m]),'upperarm_'+l,(1,1,1),LATA,.5);
        k_=J[ID['calf_'+l]];poe(esfera([k_[0],k_[1]+.005,k_[2]+.038],[.050,.058,.038],10,6),'calf_'+l,(1,1,1),LATA,.5)
        w=J[ID['hand_'+l]];poe(caixa([w[0]-s*.075,w[1],w[2]],[.105,.085,.085],.4),'lowerarm_'+l,(.30,.32,.36) if not tanque else (.95,.72,.18),5,.55)
        if tanque:
            poe(caixa([a[0]+s*.03,a[1]+.095,a[2]],[.20,.035,.23],.4,rz(s*.18)),'clavicle_'+l,(.95,.70,.16),5,.5);poe(caixa([k_[0],k_[1]-.20,k_[2]+.045],[.12,.26,.07],.4),'calf_'+l,(1,1,1),LATA,.5)
    if tanque:poe(caixa([0,y3+.06,.105],[.33,.27,.13],.35),'spine_03',(1,1,1),LATA,.5);poe(caixa([0,hy+.215,-.01],[.035,.05,.17],.4),'Head',(.95,.70,.16),5,.5);poe(caixa([0,y3+.115,.175],[.13,.10,.03],.3),'spine_03',(.26,.28,.33),5,.6);poe(esfera([0,y3+.118,.192],[.032,.032,.012],12,6),'spine_03',luz,4,1.)
    todas=[dict(P=A[0],I=A[1],W=A[2],C=np.ones((len(A[0]),3)),tipo=LATA,brilho=.5),dict(P=B[0],I=B[1],W=B[2],C=np.tile([.21,.225,.27],(len(B[0]),1)),tipo=5,brilho=.45)]
    for P,I,o,c,t,b in ex:todas.append(dict(P=P,I=I,W=np.tile(pe(o),(len(P),1)),C=np.tile(np.array(c,float),(len(P),1)),tipo=t,brilho=b))
    if prop:
        for m in todas:m['P'],Jn=proporcao(m['P'],m['W'],J,prop)
        J=Jn
    ch=min(m['P'][:,1].min() for m in todas)
    for m in todas:m['P']=m['P']-[0,ch,0];m['N']=normais(m['P'],m['I'])
    J=J-[0,ch,0];oclusao(todas,24,.18);empacota(SAI+q+'.bin',todas,J,dict(tons=dict(a=0xb87a4e),alto=1.))
def noel():
    """Papai Noel infectado: barrigudo, verde, roupa rasgada"""
    q='noel';rng=np.random.default_rng(4);o,J,_=base('m');corpo=max(o,key=lambda m:len(m['P']))
    for m in o:m['orig']=m['P'].copy();_,iv=solda(m['P']);m['Norig']=normais(m['P'],m['I'],iv)
    i,iv=solda(corpo['orig']);Q=corpo['P'][i];Wq=corpo['W'][i];cab=Wq[:,ID['Head']]+Wq[:,ID['neck_01']]*.6;mao=sum(Wq[:,ID[b]] for b in BONES if any(z in b for z in('hand','thumb','index','middle','ring','pinky')));Q=taubin(Q,vizinhos(iv[corpo['I']],len(Q)),np.clip(1-np.clip(cab*1.5,0,1)-mao,0,1),90)
    x,y,z=Q.T;ax=np.abs(x);braco=(ax>.205)&(y>1.28);b=np.exp(-((y-1.06)/.15)**2)*(~braco);frente=np.clip((z+.06)/.16,0,1);Q=Q+np.c_[x*b*.45,0*y,b*(.150*frente)+0*z];n0=normais(Q[iv],corpo['I'],iv)
    P=Q[iv]+n0*np.where(corpo['orig'][:,1]<1.50,np.where((np.abs(corpo['orig'][:,0])>.205)&(corpo['orig'][:,1]>1.28),.014*np.clip((.63-np.abs(corpo['orig'][:,0]))/.02,0,1),.012),0)[:,None];corpo['P']=P
    T=TPS(*esp([r for r in HOMEM if r[1]>150]+[[0,166,11.2, 0,-.1,.9],[4.7,163.5,6, .8,0,.5],[5.6,161.2,2, .7,-.2,.3]]))
    for m in o:
        w=np.clip((m['orig'][:,1]-1.545)/.03,0,1)[:,None]*(np.abs(m['orig'][:,0])<.13)[:,None];m['P']=m['P']*(1-w)+T(m['P'])*w
    V=Veste(dict(corpo,P=P),J);ver=np.array([.70,.07,.09]);bra=np.array([.93,.92,.88]);pre=np.array([.07,.07,.09]);verde=np.array([.50,.68,.36]);ext=[]
    pel=[(-.030,-.006),(-.032,.012),(-.016,.022),(.014,.022),(.030,.012),(.028,-.006)]
    for l in 'lr':
        s=1 if l=='l' else -1;h=J[ID['hand_'+l]];ext.append(dict(V.anel([s*.60,h[1],h[2]],[s,0,0],.11,pel,14,[f'lowerarm_{l}'],bra),brilho=.03));xk=J[ID['calf_'+l]][0];ext.append(dict(V.anel([xk,.36,-.055],[0,1,0],.14,pel,16,[f'calf_{l}'],bra),brilho=.03))
        from pecas import bota;a,c=bota(J,l,.34,pre,(.16,.15,.17),.024,1.06,V);ext+=[dict(a,brilho=.5),dict(c,tipo=5,brilho=.1)]
    ext.append(dict(V.anel([0,.875,-.02],[0,1,0],.40,pel,34,['pelvis','spine_01'],bra),brilho=.03));ext.append(dict(V.anel([0,1.04,.0],[0,1,0],.42,[(-.022,-.004),(-.022,.010),(.022,.010),(.022,-.004)],34,['spine_01','pelvis'],pre),brilho=.6));ext.append(dict(V.anel([0,1.515,-.038],[0,.96,.28],.18,pel,26,['neck_01','spine_03'],bra),brilho=.03))
    f=P[(np.abs(P[:,0])<.02)&(np.abs(P[:,1]-1.04)<.03)][:,2].max();pb,ib=caixa([0,1.04,f+.016],[.085,.066,.018],.3);ext.append(dict(P=pb,I=ib,W=np.tile(pe('spine_01'),(len(pb),1)),C=np.tile([.95,.74,.22],(len(pb),1)),brilho=.9,tipo=4))
    for yb in(1.17,1.28,1.39):
        f=P[(np.abs(P[:,0])<.015)&(np.abs(P[:,1]-yb)<.02)][:,2].max();pb,ib=esfera([0,yb,f+.004],[.016,.016,.009],8,5);ext.append(dict(P=pb,I=ib,W=np.tile(pe('spine_02'),(len(pb),1)),C=np.tile(bra,(len(pb),1)),brilho=.3))
    I=corpo['I'];corpo['I']=I[~(corpo['orig'][I][:,:,1]<.13).all(1)];partes=[]
    for m in o:
        n=len(m['P']);_,iv2=solda(m['orig']);m['N']=normais(m['P'],m['I'],iv2);c=np.ones((n,3));tp=np.full(n,5.);u_=m['U'];br=np.full(n,.04)
        if 'Eyes' in m['nome']:c[:]=(1.,.82,.10);tp[:]=3;u_=olho_uv(m,.34)
        elif 'Hair' in m['nome']:m['P'][:,1]=(m['P'][:,1]-m['P'][:,1].mean())*1.9+m['P'][:,1].mean();m['P'][:,2]+=.004;c[:]=bra
        else:
            r=((m['orig'][:,1]-1.518)*.96+(m['orig'][:,2]+.038)*.28>0)&(np.abs(m['orig'][:,0])<.13);mao=np.abs(m['orig'][:,0])>.625;c[:]=ver;c[r|mao]=verde;tp[r]=1;br[r|mao]=.12
            man=np.abs(np.sin(m['orig'][:,0]*37+m['orig'][:,1]*21)*np.sin(m['orig'][:,1]*43+m['orig'][:,2]*31))>.80;c[man&~r&~mao]*=.62;c[man&(r|mao)]*=[.70,.78,.62]
            q_=m['orig'];olh=(np.hypot((np.abs(q_[:,0])-.034)/.024,(q_[:,1]-1.698)/.017)<1.2)&(q_[:,2]>.03);c[olh]*=[.45,.40,.45]
        if m is corpo:
            from scipy.spatial import cKDTree
            cara=(m['orig'][m['I']][:,:,1]>1.56).all(1);La=[]
            for sel,k_ in((cara,1500),(~cara,3600)):
                p_,i_,w_=dizima(m['P'],m['I'][sel],m['W'],k_);j_=cKDTree(m['P']).query(p_)[1];partes.append(dict(P=p_,N=m['N'][j_],U=np.zeros((len(p_),2)),I=i_,W=w_,C=c[j_],tipo=tp[j_],brilho=br[j_]))
            continue
        partes.append(dict(P=m['P'],N=m['N'],U=u_,I=m['I'],W=m['W'],C=c,tipo=tp,brilho=br))
    # barba e gorro
    H_=J[ID['Head']];cent=H_+np.array([0,.118,0]);cab=Cabeca(corpo['P'],corpo['I'][(corpo['orig'][corpo['I']][:,:,1]>1.545).all(1)],cent);L=[]
    def d(az,el):a=np.radians(az);e=np.radians(el);return np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)])
    for k in range(46):
        az=(k*37)%150-75;el=-14-34*((k*.618)%1);el=min(el,-22+ (0 if abs(az)>22 else -10));L.append(mecha(cab,d(az,el),np.array([.15*np.sin(k),-1,.30]),(.090-.0005*abs(az))*rng.uniform(.8,1.2),.0215,onda=.30,sobe=.35,cai=.3,cor=bra*rng.uniform(.84,1.),fase=rng.uniform(0,6),levanta=.008,gros=.6,lados=4,m=5))
    for s in(1,-1):
        for k in range(4):L.append(mecha(cab,d(s*(5+4*k),-17+k*.6),np.array([s*1.,-.15-.12*k,.2]),.048,.0125,onda=.12,sobe=.3,cai=.35,cor=bra*rng.uniform(.9,1.),fase=1,levanta=.012,gros=.6,lados=5,m=6))
    for k in range(20):
        az=60+240*k/19;L.append(mecha(cab,d(az if az<=180 else az-360,4-14*abs(np.sin(np.radians(az)))),np.array([0,-1,-.2]),.05*rng.uniform(.8,1.2),.024,onda=.25,sobe=.3,cai=.2,cor=bra*rng.uniform(.84,1.),fase=rng.uniform(0,6),levanta=.006,gros=.6,lados=5,m=5))
    P2,I2,K2,E2=junta(L);partes.append(dict(P=P2,N=normais(P2,I2),I=I2,W=cabecaW(len(P2)),C=np.clip(K2*1.05,0,1),AO=np.clip(.7+.3*np.clip(E2*1.6,0,1),0,1),tipo=2,brilho=.15))
    M_=touca.Molde(corpo['P'],corpo['I'][(corpo['orig'][corpo['I']][:,:,1]>1.47).all(1)&(np.abs(corpo['orig'][corpo['I']][:,:,0])<.12).all(1)],np.array([.034,1.70,.08]),corpo['P'][(corpo['orig'][:,1]>1.555)&(corpo['orig'][:,1]<1.60)&(corpo['orig'][:,2]>.055)&(np.abs(corpo['orig'][:,0])<.02)][:,1].min(),1.53);g_,_=touca.gorro(M_);g_['tipo']=5;partes.append(g_)
    for m in ext:m.setdefault('tipo',5);partes.append(m)
    for m in partes:
        if 'N' not in m:m['N']=normais(m['P'],m['I'])
    oclusao(partes,24,.20);empacota(SAI+q+'.bin',partes,J,dict(tons=dict(a=0xffffff),alto=1.))
if __name__=='__main__':
    F=dict(robo=robo,tanque=lambda:robo('tanque',True),noel=noel)
    for q in sys.argv[1:] or F:F[q]()
