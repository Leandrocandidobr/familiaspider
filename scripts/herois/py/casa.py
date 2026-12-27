# as roupas de ficar em casa: moletom ou camiseta, calça ou bermuda, tênis ou tamanco; boné, corrente e brincos
import numpy as np
from forma import *
from cabelo import tubo,junta,rot,mecha
from touca import W1
import pinta
u=np.maximum;i_=np.minimum
def regioes(P,op):
    """onde tem pano: tronco, manga, perna; e onde é pele"""
    x,y,z=P.T;ax=np.abs(x);braco=(ax>.205)&(y>1.28);perna=(y<.98)&~braco;mf=op.get('manga',.645);pf=op.get('barra',.10);pano=np.where(braco,ax<mf,np.where(perna,y>pf,True));return braco,perna,pano
def veste(P,N,op,suave):
    """o corpo do pano: liso e afastado da pele"""
    x,y,z=P.T;ax=np.abs(x);braco,perna,pano=regioes(P,op);curta=op.get('manga',.645)<.5;ber=op.get('barra',.10)>.3
    fora=np.where(braco,(.016 if curta else .011)*np.clip((op.get('manga',.645)-ax)/.02,0,1),0.)
    t=np.clip((y-.90)/.10,0,1);fora=np.where(~braco,.009+(op.get('larga',.013)-.009)*t+(.010*np.clip((1.02-y)/.10,0,1)*np.clip((y-.86)/.05,0,1)),fora);fora=np.where(~braco&(y>1.44),fora*np.clip((1.53-y)/.09,0,1),fora)
    if ber:fora=np.where(perna,.010+.016*np.clip((.86-y)/.34,0,1)*(y>op['barra']-.01),fora)
    fora=np.where(perna&(y<.80)&~ber,.007+.006*np.clip((.50-y)/.35,0,1),fora);k=(fora>0)[:,None]*np.clip(fora/.006,0,1)[:,None]
    return P*(1-k)+suave*k+N*fora[:,None]
def moletom(k):
    x,y,ax,br,pe,f=k['x'],k['y'],k['ax'],k['braco'],k['perna'],k['frente'];t=(~br)&(~pe);corte=.925
    calca=np.where(br,-1.,corte-y);fr=t&(f>.0);ziper=np.where(fr&(y>corte),pinta.faixa(ax,.010),-1.)
    bolso=np.where(fr,pinta.pol(ax,y,[(.020,.975),(.128,.975),(.150,1.03),(.110,1.115),(.020,1.115)]),-1.);costura=np.where(fr,pinta.faixa(bolso,.0045),-1.);punho=np.where(br,ax-.625,-1.)
    ombro=np.where(br|(t&(y>1.30)),pinta.linha(ax,y,(.10,1.52),(.60,1.44),.010),-1.);punho=u(punho,-1.);perna=np.where(pe,pinta.faixa(k['ax']-.215+.02*(y-.5),.004),-1.)
    e=np.where(t&(f<-.05),pinta.estrela(x,y,0,1.32,.080),-1.);r=np.where(t&(f<-.05),pinta.raio(-x,y,.002,1.318,.042),-1.)
    return calca,u(u(costura,ombro),e),u(ziper,r)
def camiseta(k):
    x,y,ax,br,pe,f=k['x'],k['y'],k['ax'],k['braco'],k['perna'],k['frente'];t=(~br)&(~pe);corte=.905
    calca=np.where(br,-1.,corte-y);fr=t&(f>.02);e=np.where(fr,pinta.estrela(x,y,0,1.30,.070),-1.);r=np.where(fr,pinta.raio(x,y,.002,1.298,.036),-1.);manga=np.where(br,pinta.faixa(ax-.345,.010),-1.);barra=np.where(pe,pinta.faixa(y-.525,.008),-1.);lado=np.where(pe,(k['lado']-.93)*.08,-1.)
    return calca,u(u(e,manga),barra),r
def ajeita(V,J,op,t,sexo):
    """barras, punhos, capuz e cordões"""
    ext=[];mf=op.get('manga',.645);pf=op.get('barra',.10);curta=mf<.5;ber=pf>.3
    for l in 'lr':
        s=1 if l=='l' else -1;h=J[ID['hand_'+l]];q=np.array([s*mf,h[1],h[2]-(.004 if not curta else 0)])
        if curta:ext.append(dict(V.anel(q,[s,0,0],.11,[(-.046,-.006),(-.046,.003),(-.020,.008),(.004,.013),(.008,.009),(.004,-.008)],22,[f'upperarm_{l}'],t['a']),brilho=.06))
        else:ext.append(dict(V.anel(q,[s,0,0],.09,[(-.040,-.004),(-.040,.006),(-.030,.010),(-.004,.008),(.004,.010),(.004,-.004)],18,[f'lowerarm_{l}'],t[op.get('cpunho','c')]),brilho=.06))
        x=J[ID['calf_'+l]][0]
        if ber:ext.append(dict(V.anel([x,pf+.012,-.050],[0,1,0],.14,[(-.020,-.012),(-.022,.006),(-.012,.010),(.034,.004),(.034,-.008)],26,[f'thigh_{l}'],t['b']),brilho=.05))
        else:ext.append(dict(V.anel([x,.140,-.062],[0,1,0],.13,[(-.046,.006),(-.048,.022),(-.036,.025),(.034,.007),(.034,-.004)],22,[f'calf_{l}',f'foot_{l}'],t['b']),brilho=.05))
    y=.93 if not curta else .90
    if curta:ext.append(dict(V.anel([0,y,-.03],[0,1,0],.32,[(-.022,-.008),(-.024,.008),(-.012,.012),(.036,.005),(.036,-.008)],44,['pelvis','spine_01'],t['a']),brilho=.06))
    else:ext.append(dict(V.anel([0,y,-.03],[0,1,0],.32,[(-.034,-.008),(-.036,.004),(-.022,.010),(.018,.010),(.030,.005),(.032,-.008)],44,['pelvis','spine_01'],t[op.get('cpunho','c')]),brilho=.06))
    if not curta:
        L=[];yk=1.462 if sexo=='m' else 1.425
        for s in(1,-1):L.append(tubo(np.array([[s*.030,yk,.075],[s*.036,yk-.05,.098],[s*.034,yk-.11,.106],[s*.036,yk-.155,.108]]),[.0042]*4,[.0042]*4,np.array([1.,0,0]),6,t['d']))
        P,I,K,_=junta(L);W=np.zeros((len(P),NB));W[:,ID['spine_03']]=1;ext.append(dict(P=P,I=I,W=W,C=K,brilho=.2))
    # a gola, careca ou por dentro do capuz
    yg={'m':1.515,'f':1.478}[sexo];ext.append(dict(V.anel([0,yg-.004,-.038],[0,.96,.28],.17,[(-.034,.001),(-.032,.0075),(-.020,.0105),(.010,.0115),(.020,.008),(.016,.001)],34,['neck_01','spine_03'],t['a']*(.86 if curta else 1)),brilho=.06))
    if op.get('corrente'):
        A=np.linspace(0,2*np.pi,49)[:-1];C=[]
        for a in A:
            d=np.array([np.sin(a),0,np.cos(a)]);f=(1+np.cos(a))/2;C.append([.088*d[0],1.500-.100*f**2.2,-.028+.080*d[2]+.050*f**2])
        C=np.array(C);d,i=V.t.query(C);NV=V.N[i];C=C+NV*np.maximum(0,.0065-np.einsum('ij,ij->i',C-V.P[i],NV))[:,None];C=np.r_[C,C[:1]];P,I,K=tubo(C,[.0034]*len(C),[.0034]*len(C),np.array([0,1.,0]),6,(.80,.82,.87),None,False);W=np.zeros((len(P),NB));W[:,ID['spine_03']]=.8;W[:,ID['neck_01']]=.2;ext.append(dict(P=P,I=I,W=W,C=K,tipo=4,brilho=.9))
    return ext
def bone(cab,cor,esc,aba=True):
    """boné virado pra trás, seis gomos"""
    def d(a,e):return np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)])
    g=np.pi/180;rim=lambda a:np.interp(abs(a)/g,[0,30,70,110,180],[37,33,17,6,-4])*g;NA=48;NV=12;P=[];C=[];esc2=cor*.55
    for j in range(NV):
        v=j/(NV-1)
        for k in range(NA):
            a=2*np.pi*k/NA;a=a if a<=np.pi else a-2*np.pi;vao=max(0,1-abs(a)/.40)**.5*17*g*(1-v)**2;q=d(a,rim(a)+vao*(1)+(89*g-rim(a)-vao)*v);p,n=cab.em(q);P.append(p+q*(.0125+.006*np.sin(np.pi*.5*min(1,v*1.7)))*esc);gomo=abs(((a/(2*np.pi)*6)%1+1.5)%1-.5);C.append(esc2 if gomo<.05 or j==0 else cor)
    I=[]
    for j in range(NV-1):
        for k in range(NA):a,b=j*NA+k,j*NA+(k+1)%NA;I+=[[a,b,b+NA],[a,b+NA,a+NA]]
    # por dentro, uma volta pra baixo
    L=[(np.array(P),np.array(I),np.array(C))];p,n=cab.em([0,1,0]);t=np.array([[0,.0,0]])+p+[0,.019*esc,0]
    b=[];nB=10
    for i in range(6):
        e=np.pi/2*i/5;b.append(p+[0,.018*esc,0]+np.array([[np.cos(x)*.008*esc*np.cos(e),.005*esc*np.sin(e),np.sin(x)*.008*esc*np.cos(e)] for x in np.arange(nB)*2*np.pi/nB]))
    PB=np.concatenate(b);IB=[]
    for i in range(5):
        for k in range(nB):a,c=i*nB+k,i*nB+(k+1)%nB;IB+=[[a,c+nB,c],[a,a+nB,c+nB]]
    L.append((PB,np.array(IB),np.tile(esc2,(len(PB),1))))
    if aba:
        NU=17;NW=6;R=[]
        for lado in(0,1):
            for i in range(NW):
                v=i/(NW-1)
                for k in range(NU):
                    s=(k/(NU-1)-.5)*2;a=np.pi+s*.95;a=a if a<=np.pi else a-2*np.pi;q=d(a,rim(a)+.02);p,n=cab.em(q);p=p+q*.012*esc;c=.075*esc*np.sqrt(max(0,1-.70*s*s));R.append(p+np.array([q[0]*.30,0,q[2]])*c*v+[0,-(.30*c*v+.012*esc*s*s*v)-(.0035*esc if lado else 0),0])
        R=np.array(R);IA=[];m=NW*NU
        for i in range(NW-1):
            for k in range(NU-1):a,b_=i*NU+k,i*NU+k+1;IA+=[[a,b_,b_+NU],[a,b_+NU,a+NU],[m+a,m+b_+NU,m+b_],[m+a,m+a+NU,m+b_+NU]]
        for k in range(NU-1):a,b_=(NW-1)*NU+k,(NW-1)*NU+k+1;IA+=[[a,b_,m+b_],[a,m+b_,m+a]]
        L.append((R,np.array(IA),np.r_[np.tile(cor,(m,1)),np.tile(esc2,(m,1))]))
    P,I,K,_=junta(L);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);return dict(P=P,I=I,W=W1(len(P)),C=K,brilho=.08)
def brincos(cab,esc,az=82,el=-14,cor=(.86,.88,.92)):
    L=[]
    for s in(1,-1):
        a=np.radians(az)*s;e=np.radians(el);p,n=cab.em([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)]);r=.0042*esc;c=p+n*r*.6;P=[];I=[]
        for i in range(7):
            t=np.pi*i/6
            for k in range(8):x=2*np.pi*k/8;P.append(c+r*np.array([np.sin(t)*np.cos(x),np.cos(t),np.sin(t)*np.sin(x)]))
        for i in range(6):
            for k in range(8):a_,b=i*8+k,i*8+(k+1)%8;I+=[[a_,b,b+8],[a_,b+8,a_+8]]
        L.append((np.array(P),np.array(I),np.tile(cor,(len(P),1))))
    P,I,K,_=junta(L);return dict(P=P,I=I,W=W1(len(P)),C=K,tipo=4,brilho=.9)
def cabelo_curto(cab,rng,cor,comp=.020,franja=.030):
    """curtinho, penteado pra frente"""
    L=[]
    def d(az,el):a=np.radians(az);e=np.radians(el);return np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)])
    N=300
    for k in range(N):
        y=1-2*(k+.5)/N;r=np.sqrt(max(0,1-y*y));a=k*2.39996;v=np.array([r*np.cos(a),y,r*np.sin(a)]);el=np.degrees(np.arcsin(y));az=np.degrees(np.arctan2(v[0],v[2]));A=abs(az)
        if el<np.interp(A,[0,40,62,75,95,120,180],[45,41,26,12,-4,-15,-22]):continue
        topo=np.clip((el-25)/35,0,1);f=np.array([.25*np.sin(k)+.2,-.35,1.0*topo+.25]) if A<110 else np.array([.1*np.sin(k),-1,-.1]);L.append(mecha(cab,v,f,(comp+.012*topo)*rng.uniform(.85,1.2),.0125+.002*topo,onda=.10,sobe=.12+.2*topo,cai=.10,cor=cor*rng.uniform(.85,1.15),fase=rng.uniform(0,6.28),levanta=.003+.004*topo,gros=.55,lados=5,m=6))
    for k in range(13):
        x=(k-6)/6;L.append(mecha(cab,d(x*46,51-7*x*x+rng.uniform(-2,2)),np.array([.35+.25*rng.uniform(-1,1),-.1,1.]),franja*rng.uniform(.85,1.25),.0135,onda=.16,sobe=.45,cai=.35,cor=cor*rng.uniform(.95,1.15),fase=rng.uniform(0,6),levanta=.008,gros=.55,lados=5,m=6))
    return L
def cabelo_franja(cab,rng,cor):
    """liso, jogado pro lado, por cima dos lados raspados"""
    L=[]
    def d(az,el):a=np.radians(az);e=np.radians(el);return np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)])
    for k in range(150):
        el=rng.uniform(44,86);az=rng.uniform(-180,180);A=abs(az)
        if el<np.interp(A,[0,45,80,120,180],[50,46,42,36,30]):continue
        v=d(az,el);f=np.array([-.80,-.10,.75 if A<120 else .35]);L.append(mecha(cab,v,f,rng.uniform(.040,.060),.0150,onda=.06,sobe=.18,cai=.22,cor=cor*rng.uniform(.85,1.2),fase=rng.uniform(0,6),levanta=.007,gros=.5,lados=5,m=8))
    for k in range(34):
        t=k/33;v=d(58-92*t+rng.uniform(-3,3),58-6*abs(t-.5)+rng.uniform(-3,3));f=np.array([-.95,-.10,.55]);L.append(mecha(cab,v,f,.066+.020*np.sin(np.pi*t)+rng.uniform(-.006,.006),.0165,onda=.08,sobe=.50,cai=.85,cor=cor*rng.uniform(.9,1.25),fase=1+.6*t,levanta=.012,gros=.5,lados=5,m=9))
    return L
