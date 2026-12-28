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
def blocos(k):
    # camiseta de blocos: uma faixa clara no peito, com filetes, e a estrela dentro
    x,y,ax,br,pe,f=k['x'],k['y'],k['ax'],k['braco'],k['perna'],k['frente'];t=(~br)&(~pe);corte=.905
    calca=np.where(br,-1.,corte-y);claro=np.where(t,pinta.faixa(y-1.262,.118),-1.);fil=np.where(t,u(pinta.faixa(y-1.180,.014),pinta.faixa(y-1.344,.014)),-1.);claro=np.where(br,pinta.faixa(ax-.300,.030),claro);fil=np.where(br,pinta.faixa(ax-.345,.010),fil)
    fr=t&(f>.02);tr=t&(f<-.05);e=np.where(fr,pinta.estrela(x,y,0,1.262,.050),-1.);r=np.where(fr,pinta.raio(x,y,.002,1.261,.026),-1.);e2=np.where(tr,pinta.estrela(x,y,0,1.262,.050),-1.);r2=np.where(tr,pinta.raio(-x,y,.002,1.261,.026),-1.)
    s=u(e,e2);claro=u(i_(claro,-s),u(r,r2));return calca,claro,fil
def xadrez(k):
    # camisa xadrez de botão, manga dobrada
    x,y,z,ax,br,pe,f=k['x'],k['y'],k['z'],k['ax'],k['braco'],k['perna'],k['frente'];t=(~br)&(~pe);corte=.905;calca=np.where(br,-1.,corte-y);passo=.078
    ang=np.arctan2(y-1.4555,z+.068);h=np.where(br,ang*.055,np.where(np.abs(f)>.45,x,z+.02));v=np.where(br,ax,y);m=lambda q,o,l:pinta.faixa(((q+o)%passo)-passo/2,l)
    pano=(~pe)|br;larga=np.where(pano,u(m(h,.039,.019),m(v,.010,.019)),-1.);fina=np.where(pano,u(m(h,.0,.0050),m(v,.049,.0050)),-1.)
    fr=t&(f>.05);vista=np.where(fr&(y>corte),pinta.faixa(ax,.034),-1.);fecho=np.where(fr&(y>corte),pinta.faixa(x-.017,.004),-1.);bot=np.where(fr&(y>.93),.0070-np.hypot(x,((y-.955)%.088)-.044),-1.)
    bolso=np.where(fr,pinta.pol(ax,y,[(.052,1.235),(.088,1.222),(.124,1.235),(.124,1.318),(.052,1.318)]),-1.);cost=np.where(fr,u(pinta.faixa(bolso,.0045),np.where(bolso>0,pinta.faixa(y-1.294+.010*np.abs(ax-.088)/.036,.0045),-1.)),-1.)
    larga=u(i_(larga,-vista),u(fecho,cost));fina=u(i_(fina,u(-vista,-1)),bot);fina=i_(fina,-cost);return calca,larga,fina
def polo(k):
    # camisa polo: abotoada no alto, duas listras do pescoço até a manga e a estrela pequena no peito
    x,y,ax,br,pe,f=k['x'],k['y'],k['ax'],k['braco'],k['perna'],k['frente'];t=(~br)&(~pe);corte=.905;calca=np.where(br,-1.,corte-y);fr=t&(f>.02)
    alto=br|(t&(y>1.40));l1=np.where(alto,pinta.linha(ax,y,(.085,1.526),(.36,1.482),.0100),-1.);l2=np.where(alto,pinta.linha(ax,y,(.085,1.494),(.36,1.444),.0055),-1.);punho=np.where(br,pinta.faixa(ax-.348,.0060),-1.)
    vista=np.where(fr&(y>1.352),pinta.faixa(ax-.0165,.0026),-1.);pe_=np.where(fr&(ax<.0190),pinta.faixa(y-1.354,.0026),-1.);bot=np.where(fr,u(.0060-np.hypot(x,y-1.395),.0060-np.hypot(x,y-1.445)),-1.)
    e=np.where(fr,pinta.estrela(x,y,.082,1.338,.026),-1.);r=np.where(fr,pinta.raio(x,y,.083,1.3375,.0135),-1.);e2=np.where(t&(f<-.05),pinta.estrela(x,y,0,1.33,.070),-1.);r2=np.where(t&(f<-.05),pinta.raio(-x,y,.002,1.328,.036),-1.)
    lista=u(u(l1,l2),punho);return calca,u(u(lista,u(vista,pe_)),u(bot,u(e,e2))),u(r,r2)
def lisa(k):
    # camiseta escura lisa, com a marca pequena no peito e grande nas costas
    x,y,ax,br,pe,f=k['x'],k['y'],k['ax'],k['braco'],k['perna'],k['frente'];t=(~br)&(~pe);corte=.905;calca=np.where(br,-1.,corte-y);fr=t&(f>.02);tr=t&(f<-.05)
    e=np.where(fr,pinta.estrela(x,y,.085,1.345,.030),-1.);r=np.where(fr,pinta.raio(x,y,.086,1.3445,.0155),-1.);b=np.where(fr,u(pinta.pol(x,y,[(.052,1.296),(.118,1.306),(.118,1.299),(.052,1.289)]),pinta.pol(x,y,[(.060,1.281),(.110,1.2885),(.110,1.2825),(.060,1.275)])),-1.)
    e2=np.where(tr,pinta.estrela(x,y,0,1.345,.078),-1.);r2=np.where(tr,pinta.raio(-x,y,.002,1.343,.040),-1.);R=np.hypot(x,y-1.345);aro=np.where(tr&(np.abs(y-1.345)<.070),pinta.faixa(R-.104,.0070),-1.)
    return calca,u(u(e,b),u(e2,aro)),u(r,r2)
def fone(V,J,cor,det):
    """fone de ouvido pendurado no pescoço"""
    A=np.radians(np.linspace(38,322,25));C=[]
    for a in A:
        t=(1-np.cos(a))/2;C.append([(.086+.010*np.sin(np.pi*t))*np.sin(a),1.462+.082*t**.8,-.026+(.098-.008*t)*np.cos(a)])
    C=np.array(C)
    for _ in range(3):
        d,i=V.t.query(C);n_=V.N[i];C=C+n_*np.maximum(0,.0105-np.einsum('ij,ij->i',C-V.P[i],n_))[:,None]
    for _ in range(2):C[1:-1]=.5*C[1:-1]+.25*(C[2:]+C[:-2])
    w=np.interp(np.linspace(0,1,25),[0,.12,.5,.88,1],[.006,.008,.011,.008,.006]);L=[tubo(C,w,w*.62,np.array([0,1.,0]),8,cor)]
    for s,i in((1,0),(-1,24)):
        c=C[i]+np.array([s*.006,-.030,.010]);d,k_=V.t.query(c[None]);n=V.N[k_[0]]*.75+np.array([-s*.10,.12,.55]);n/=np.linalg.norm(n);c=V.P[k_[0]]+n*.0235;q=np.cross(n,[0,1,0]);q/=np.linalg.norm(q);w_=np.cross(q,n);x=np.arange(18)*2*np.pi/18
        an=lambda r,h:c+n*h+np.outer(np.cos(x)*r,q)+np.outer(np.sin(x)*r*1.12,w_)
        for R,k_ in(([an(.004,-.017),an(.026,-.017),an(.033,-.012),an(.034,.002),an(.030,.007),an(.004,.007)],cor),([an(.031,.006),an(.034,.010),an(.031,.017),an(.020,.017),an(.003,.012)],np.array([.10,.09,.13])),([an(.003,-.0205),an(.017,-.0205),an(.019,-.0165)],det)):
            P=np.concatenate(R);I=[]
            for j in range(len(R)-1):
                for k in range(18):a_,b=j*18+k,j*18+(k+1)%18;I+=[[a_,b,b+18],[a_,b+18,a_+18]]
            I=np.array(I);g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);I=I if np.einsum('ij,ij->i',g,P[I].mean(1)-P.mean(0)).sum()>0 else I[:,::-1];L.append((P,I,np.tile(k_,(len(P),1))))
    P,I,K,_=junta(L);W=np.zeros((len(P),NB));W[:,ID['spine_03']]=.72;W[:,ID['neck_01']]=.28;return dict(P=P,I=I,W=W,C=np.clip(K,0,1),tipo=5,brilho=.55)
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
    if op.get('colarinho'):
        # colarinho de camisa: em pé junto do pescoço, dobrado e deitado sobre os ombros, com duas pontas na frente
        NA=41;A=np.radians(np.linspace(9,351,NA));cor=np.clip(t[op['colarinho']]*(1.22 if op.get('friso') else 1),0,1);S=[]
        def deita(p,f):
            d_,i_=V.t.query(p);n=V.N[i_];h=(p-V.P[i_])@n;return p+n*(np.clip(h,f,f+.004)-h)
        def fora_(p,f):
            d_,i_=V.t.query(p);n=V.N[i_];return p+n*max(0,f-(p-V.P[i_])@n)
        for a in A:
            tt=(1-np.cos(a))/2;d=np.array([np.sin(a),0,np.cos(a)]);q=min(a,2*np.pi-a);pt=np.exp(-((q-.16)/.34)**2);b=np.array([0,1.492+.050*tt**.8,-.034+.006*tt])+d*np.array([.066,0,.074]);fora=.053+.016*pt+.018*np.exp(-((q-.95)/.50)**2);lado=np.array([np.sign(np.sin(a)),0,0])
            linha=[deita(b+d*fora*v+np.array([0,-(.030+.050*pt)*v,0])+lado*.016*pt*v,.0065) for v in((1.,.91,.89,.44,.20) if op.get('friso') else (1.,.72,.44,.20))];topo=fora_(b+np.array([0,.016,0])+d*.006,.0050);dentro=fora_(b+np.array([0,-.004,0])-d*.001,.0025)
            S.append(linha+[topo,dentro]+[p-np.array([0,.0045,0])-d*.001 for p in linha[2:0:-1]])
        n8=len(S[0])
        if op.get('friso'):
            S=np.array(S)
            for _ in range(3):S[1:-1]=.5*S[1:-1]+.25*(S[2:]+S[:-2])
            # a borda de dentro e a de fora, sem o corpo atravessar
            for i in range(NA):
                for k in range(n8):S[i,k]=fora_(S[i,k],[.0072,.0076,.0078,.0095,.0105,.0095,.0032,.0030,.0032][k])
            for _ in range(1):S[1:-1]=.5*S[1:-1]+.25*(S[2:]+S[:-2])
        P=np.concatenate(list(S));I=[]
        for i in range(NA-1):
            for k in range(n8):a_,b_=i*n8+k,i*n8+(k+1)%n8;I+=[[a_,b_,b_+n8],[a_,b_+n8,a_+n8]]
        for e in(0,NA-1):
            c=len(P);P=np.r_[P,[P[e*n8:e*n8+n8].mean(0)]];I+=[[e*n8+k,e*n8+(k+1)%n8,c] for k in range(n8)]
        I=np.array(I);W=V.pesos(P,['spine_03','neck_01','clavicle_l','clavicle_r','upperarm_l','upperarm_r']);K_=np.tile(cor,(len(P),1))
        if op.get('friso'):
            for i in range(NA):K_[[i*n8,i*n8+1]]=t[op['friso']]
        ext.append(dict(P=P,I=I,W=W,C=K_,brilho=.06))
    yg=op.get('gola_y',{'m':1.515,'f':1.478}[sexo])
    if op.get('careca'):
        # gola careca de quem tem o pescoço largo: uma faixa deitada em volta dele
        NA=48;A=np.arange(NA)*2*np.pi/NA;ra,rb=op['careca'];S=[];cor=t['a']*1.10
        def fora_(p,f):
            d_,i_=V.t.query(p,3);w=1/(d_+.003);w/=w.sum();n=(V.N[i_]*w[:,None]).sum(0);n/=np.linalg.norm(n);h=((p-V.P[i_])*n).sum(1)@w;return p+n*(f-h)
        for a in A:
            tt=(1-np.cos(a))/2;d=np.array([np.sin(a),0,np.cos(a)]);b=np.array([0,1.486+.056*tt**.8,-.034+.004*tt]);S.append([fora_(b+d*np.array([ra*v,0,rb*v]),f) for v,f in((.90,.0015),(.89,.0060),(.94,.0100),(1.08,.0100),(1.22,.0070),(1.245,.0010))])
        S=np.array(S)
        for _ in range(3):S=.5*S+.25*(np.roll(S,1,0)+np.roll(S,-1,0))
        n8=S.shape[1];P=S.reshape(-1,3);I=[]
        for i in range(NA):
            for k in range(n8):a_,b_=i*n8+k,i*n8+(k+1)%n8;c_,e_=((i+1)%NA)*n8+k,((i+1)%NA)*n8+(k+1)%n8;I+=[[a_,b_,e_],[a_,e_,c_]]
        I=np.array(I);g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);M=np.repeat(S.mean(1),n8*2,0);I=I if np.einsum('ij,ij->i',g,P[I].mean(1)-M).sum()>0 else I[:,::-1]
        ext.append(dict(P=P,I=I,W=V.pesos(P,['spine_03','neck_01','clavicle_l','clavicle_r']),C=np.tile(cor,(len(P),1)),brilho=.06))
    elif not op.get('colarinho'):ext.append(dict(V.anel([0,yg-.004,-.038],[0,.96,.28],op.get('gola_r',.17),[(-.034,.001),(-.032,.0075),(-.020,.0105),(.010,.0115),(.020,.008),(.016,.001)],34,['neck_01','spine_03'],t['a']*(.86 if curta else 1)),brilho=.06))
    if op.get('fone'):ext.append(fone(V,J,t[op['fone'][0]],t[op['fone'][1]]))
    if op.get('corrente'):
        A=np.linspace(0,2*np.pi,49)[:-1];C=[]
        for a in A:
            d=np.array([np.sin(a),0,np.cos(a)]);f=(1+np.cos(a))/2;C.append([.088*d[0],1.500-.100*f**2.2,-.028+.080*d[2]+.050*f**2])
        C=np.array(C);d,i=V.t.query(C);NV=V.N[i];C=C+NV*np.maximum(0,.0065-np.einsum('ij,ij->i',C-V.P[i],NV))[:,None];C=np.r_[C,C[:1]];P,I,K=tubo(C,[.0034]*len(C),[.0034]*len(C),np.array([0,1.,0]),6,(.80,.82,.87),None,False);W=np.zeros((len(P),NB));W[:,ID['spine_03']]=.8;W[:,ID['neck_01']]=.2;ext.append(dict(P=P,I=I,W=W,C=K,tipo=4,brilho=.9))
    return ext
def bone(cab,cor,esc,aba=True,frente=False,det=None):
    """boné de seis gomos, virado pra trás ou pra frente"""
    def d(a,e):return np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)])
    g=np.pi/180;rim=(lambda a:np.interp(abs(a)/g,[0,30,60,85,115,180],[30,28,19,9,1,-6])*g) if frente else (lambda a:np.interp(abs(a)/g,[0,30,70,110,180],[37,33,17,6,-4])*g);NA=48;NV=12;P=[];C=[];esc2=cor*.55 if det is None else np.array(det,float)
    for j in range(NV):
        v=j/(NV-1)
        for k in range(NA):
            a=2*np.pi*k/NA;a=a if a<=np.pi else a-2*np.pi;vao=max(0,1-(abs(abs(a)-np.pi) if frente else abs(a))/.40)**.5*(20 if frente else 17)*g*(1-v)**2;q=d(a,rim(a)+vao*(1)+(89*g-rim(a)-vao)*v);p,n=cab.em(q);P.append(p+q*(.0125+.006*np.sin(np.pi*.5*min(1,v*1.7)))*esc);gomo=abs(((a/(2*np.pi)*6)%1+1.5)%1-.5);C.append(esc2 if gomo<.05 or j==0 else cor)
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
                    s=(k/(NU-1)-.5)*2;a=(0 if frente else np.pi)+s*.95;a=a if a<=np.pi else a-2*np.pi;q=d(a,rim(a)+.02);p,n=cab.em(q);p=p+q*.012*esc;c=(.094 if frente else .075)*esc*np.sqrt(max(0,1-.70*s*s));R.append(p+np.array([q[0]*.30,0,q[2]])*c*v+([0,-(.17*c*v+.13*c*v*v+.034*esc*s*s*v)-(.0045*esc if lado else 0),0] if frente else [0,-(.30*c*v+.012*esc*s*s*v)-(.0035*esc if lado else 0),0]))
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
def cabelo_onda(cab,rng,cor):
    """ondulado, jogado pra trás, alto na frente; os lados curtos"""
    L=[]
    def d(az,el):a=np.radians(az);e=np.radians(el);return np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)])
    N=330
    for k in range(N):
        y=1-2*(k+.5)/N;r=np.sqrt(max(0,1-y*y));a=k*2.39996;v=np.array([r*np.cos(a),y,r*np.sin(a)]);el=np.degrees(np.arcsin(y));az=np.degrees(np.arctan2(v[0],v[2]));A=abs(az)
        if el<np.interp(A,[0,40,62,75,95,120,180],[50,46,28,7,-6,-17,-24]):continue
        if el<np.interp(A,[0,60,100,150,180],[44,40,38,30,28]):continue
        f=np.array([.30+.12*np.sin(k),.10,-1.]);frente=np.clip((60-A)/60,0,1)*np.clip((80-el)/25,0,1)
        L.append(mecha(cab,v,f,(.052+.010*frente)*rng.uniform(.88,1.14),.0165,onda=.40,sobe=.16,cai=.34,cor=cor*rng.uniform(.84,1.16),fase=rng.uniform(0,6.28),levanta=.009+.011*frente,gros=.62))
    for k in range(13):
        x=(k-6)/6;v=d(x*46-3,52-7*x*x+rng.uniform(-1.5,1.5));f=np.array([.34+.10*x,.55,-.9]);L.append(mecha(cab,v,f,.074+.014*(1-x*x)+rng.uniform(-.005,.005),.0185,onda=.46,sobe=.42,cai=.62,cor=cor*rng.uniform(.98,1.26),fase=.8+.7*x,levanta=.013+.012*(1-x*x),gros=.66))
    return L
def chapeu(cab,esc,cor,fita):
    """chapéu de boiadeiro: copa amassada em cima e dos lados, aba larga que sobe nas laterais"""
    def d(a,e):return np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)])
    g=np.pi/180;NA=48;an=np.arange(NA)*2*np.pi/NA;rim=np.array([np.interp(abs((a+np.pi)%(2*np.pi)-np.pi)/g,[0,40,90,140,180],[35,30,15,6,2])*g for a in an]);base=np.array([cab.em(d(a,e))[0]+d(a,e)*.010*esc for a,e in zip(an,rim)]);c=base.mean(0);up=np.array([0,1.,0]);topo=cab.em([0,1,0])[0][1];h=topo-c[1]+.038*esc
    fo=base-c;fo[:,1]=0;L=[]
    def costura(A,k):
        P=np.concatenate(A);I=[]
        for j in range(len(A)-1):
            for i in range(NA):a,b=j*NA+i,j*NA+(i+1)%NA;I+=[[a,b,b+NA],[a,b+NA,a+NA]]
        return P,np.array(I),np.tile(k,(len(P),1))
    # a copa: sobe quase reta, com três amassados
    A=[]
    for v in np.linspace(0,1,9):
        r=np.interp(v,[0,.15,.75,.93,1],[1.03,1.0,.90,.80,.66]);q=c+fo*r;q[:,1]=(base[:,1]*(1-min(1,v*2.2))+c[1]*min(1,v*2.2))+h*v**.95;am=np.clip((v-.35)/.6,0,1)
        lado=np.exp(-((np.abs((an+np.pi)%(2*np.pi)-np.pi)-62*g)/(26*g))**2);q-=fo*(lado*am*.22)[:,None];A.append(q)
    L.append(costura(A,cor))
    # o alto, com o vinco no meio
    B=[A[-1]]
    for r in (.8,.55,.3,.04):
        q=c+(A[-1]-c)*np.array([r,1,r]);q[:,1]=A[-1][:,1]-.030*esc*np.clip(1-(np.abs(q[:,0]-c[0])/(.034*esc))**2,0,1)*np.clip((1-r)*2,0,1)+.004*esc*(1-r);B.append(q)
    L.append(costura(B,cor*.96))
    # a fita
    F=[]
    for y,o in((.012,.0),(.012,.0035),(.034,.0035),(.034,.0)):
        v=y*esc/h;r=np.interp(v,[0,.15,.75],[1.03,1.0,.90]);q=c+fo*r;q[:,1]=(base[:,1]*(1-min(1,v*2.2))+c[1]*min(1,v*2.2))+h*v**.95;F.append(q+fo/np.linalg.norm(fo,axis=1)[:,None]*o*esc)
    L.append(costura(F,fita))
    # a aba, de dois lados
    W=[]
    for lado in(0,1):
        R=[]
        for v in np.linspace(0,1,8):
            s=np.sin(an);k=np.cos(an);larg=(.082+.010*np.abs(k))*esc;q=base+fo/np.linalg.norm(fo,axis=1)[:,None]*(larg*v)[:,None];sobe=(.060*np.abs(s)**1.6*v**1.7-.009*np.abs(k)**2*v**1.3)*esc;pl=base[:,1]*(1-min(1,v*1.8))+(c[1]+.004*esc)*min(1,v*1.8);q[:,1]=pl+sobe-(.0045*esc if lado else 0);R.append(q)
        W.append(R)
    P1,I1,K1=costura(W[0],cor);P2,I2,K2=costura(W[1],cor*.72);L+=[(P1,I1,K1),(P2,I2[:,::-1],K2),costura([W[0][-1],W[1][-1]],cor*.80)]
    L2=[]
    for P,I,K in L:
        f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);L2.append((P,I,K))
    P,I,K,_=junta(L2);return dict(P=P,I=I,W=W1(len(P)),C=np.clip(K,0,1),tipo=5,brilho=.04)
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
