# Os prédios que estão no mapa, com a planta de verdade: paredes, telhado e sólidos. -> mapa.pkl
import json,math,pickle,random,collections
import numpy as np, shapely
from shapely.geometry import Polygon,Point,box
from shapely import affinity
import mapbox_earcut as ec
from base import *
random.seed(3);U=random.random;pick=lambda a:a[int(U()*len(a))]
B=pickle.load(open('lotes.pkl','rb'));J=box(*JOGO)
# jeito (fachadas.js), altura, cor, letreiro
CREME,VERDE,BRANCO=0xf0e8d2,0x9fc4a6,0xeceeec
SABE={'Palácio das Esmeraldas':(18,10.6,0x8fbd9b,'PALÁCIO DAS ESMERALDAS'),'Palácio Pedro Ludovico Teixeira':(3,45,0xe9ebea,'PALÁCIO PEDRO LUDOVICO'),'Museu Zoroastro Artiaga':(18,9.6,CREME,'MUSEU ZOROASTRO ARTIAGA'),'Antiga Chefatura de Polícia':(18,9.2,CREME,None),
 'Vila Cultural Cora Coralina':(6,5.2,0xd9d6cc,'VILA CULTURAL CORA CORALINA'),'Tribunal de Justiça do Estado de Goiás':(2,40,0xbfd0d8,None),'Fórum Doutor Heitor Moraes Fleury':(3,26,BRANCO,None),'Justiça Federal - Forum':(2,24,0xb8ccd4,None),'Museu de Arte de Goiânia':(6,5.0,0xe6ded0,'MUSEU DE ARTE'),
 'Ginásio Rio Vermelho':(7,15,0xd9dde0,'GINÁSIO'),'Centro de Excelência do Esporte':(3,12,0xe4e6e6,None),'Edifício Sede Correios - ECT - DR/GO':(3,19,0xe2ddd0,None),'Mercado Municipal do Bairro Popular':(6,8.2,0xe8d9b8,'MERCADO POPULAR'),'Câmara Municipal de Goiânia':(3,13,0xe8e6df,'CÂMARA MUNICIPAL'),
 'Martim Cererê':None,'Teatro Yguá':None,'Teatro Pyguá':None,'Teatro Goiânia':None,'Catedral Metropolitana de Goiânia':None,'Estação Ferroviária de Goiânia':None,'Atacadão':(6,11,0xe6e2d6,'SUPER CERRADO'),'Shopping Galo':(6,12,0xd8a24a,'GALERIA DA 44'),'Supermercado Tatico':(6,9.5,0xd9e2e6,'MERCADÃO DO BAIRRO'),
 'Igreja Universal do Reino de Deus':(6,15,0xe9e2d0,None),'Paróquia Imaculado Coração de Maria':None,'CEMAC':(3,10,0xdfe6ea,'CENTRO DE SAÚDE'),'Pronto Socorro Infantil':(3,8,0xdfe6ea,None),'Secretaria Cidadã':(18,8.6,CREME,None)}
ESP=[];PR=[]
for m in B['MAPA']:
    q=m['q'];t=m['t'];c=q.representative_point()
    if not J.buffer(20).contains(c):continue
    n=m['n'];a=q.area
    if t.get('building')=='stadium':continue
    if t.get('amenity')=='bus_station' or (t.get('building')=='roof' and 'RMTC' in t.get('operator','')):ESP.append(dict(tipo='estacao',p=q,n=(n.split('|')[-1].strip().replace('Cíivica','Cívica') if n else 'Bandeirante' if c.y>-800 else 'Paranaíba' if c.y>-1300 else 'Independência')));continue
    if t.get('building')=='roof' and a>5000:ESP.append(dict(tipo='estadio',p=q));continue
    if n in SABE and SABE[n] is None:ESP.append(dict(tipo=n,p=q));continue
    if n in SABE:j,h,cor,pl=SABE[n]
    else:
        civ=math.hypot(c.x,c.y-120)<175;niv=m['niv'];pl=None
        if m['h']:h=m['h'];j=1
        elif niv:h=niv*3.1+1.3;j=1 if h>12 else 3
        elif civ:h=pick([7.6,8.4,8.9]);j=18
        elif a<260:h=4.6+2*U();j=13
        elif a<1300:h=pick([5.4,7.8,8.6,11.4]);j=pick([8,11,13])
        else:h=pick([8.5,10.5,13]);j=pick([3,6,6])
        if t.get('building')in('university','school'):h=pick([7.8,8.4,11]);j=3
        cor=CREME if civ else pick([0xe9e2d2,0xdfe3e4,0xe8d5b5,0xd6dde0,0xf0ead9,0xcfd8d2])
    PR.append(dict(q=q,j=j,h=h,cor=cor,pl=pl,n=n))
print('prédios',len(PR),'especiais',[(e['tipo'],round(e['p'].centroid.x),round(e['p'].centroid.y),round(e['p'].area)) for e in ESP])
def dominante(g):
    s=c=0;pts=list(g.exterior.coords)
    for (a,b),(e,f) in zip(pts,pts[1:]):
        dx,dz=e-a,f-b;l=math.hypot(dx,dz)
        if l<.4:continue
        t=math.atan2(dz,dx)*4;c+=l*math.cos(t);s+=l*math.sin(t)
    return math.atan2(s,c)/4
def maior(m):
    H,W=m.shape;h=np.zeros(W+1,int);best=(0,0,0,0,0)
    for i in range(H):
        h[:W]=np.where(m[i],h[:W]+1,0);st=[]
        for j in range(W+1):
            k=j
            while st and st[-1][1]>=h[j]:
                k,hh=st.pop();a=hh*(j-k)
                if a>best[0]:best=(a,i-hh+1,k,hh,j-k)
            st.append((k,h[j]))
    return best
def caixas(g,mx=9):
    ang=dominante(g);R=affinity.rotate(g,-ang,origin=(0,0),use_radians=True);x0,z0,x1,z1=R.bounds;W,H=x1-x0,z1-z0;r=max(.3,max(W,H)/140);nx,nz=max(1,math.ceil(W/r)),max(1,math.ceil(H/r));rx,rz=W/nx,H/nz
    XX,ZZ=np.meshgrid(x0+(np.arange(nx)+.5)*rx,z0+(np.arange(nz)+.5)*rz);m=shapely.contains_xy(R,XX,ZZ);tot=m.sum()*rx*rz;co,si=math.cos(ang),math.sin(ang);out=[]
    while len(out)<mx:
        A,i,j,hh,ww=maior(m)
        if A*rx*rz<max(2.5,.012*tot):break
        m[i:i+hh,j:j+ww]=False;u0,u1,v0,v1=x0+j*rx,x0+(j+ww)*rx,z0+i*rz,z0+(i+hh)*rz;cx,cz=(u0+u1)/2,(v0+v1)/2;out.append([cx*co-cz*si,cx*si+cz*co,u1-u0,v1-v0])
        if m.sum()*rx*rz<.04*tot:break
    return out,ang,(x0,z0,x1,z1)
BAIA={0:2.9,1:3.3,2:1.7,3:3.2,5:3.2,6:5.0,7:4.0,18:1.9}
OUT=[]
for p in PR:
    g=p['q']
    if g.geom_type!='Polygon':g=max(g.geoms,key=lambda s:s.area)
    g=g.simplify(.25);g=shapely.geometry.polygon.orient(g,1.0);sol,ang,(x0,z0,x1,z1)=caixas(g);faces=[];h=p['h'];j=p['j']
    for r in [g.exterior,*g.interiors]:
        c=list(r.coords)
        for a,b in zip(c,c[1:]):
            l=math.dist(a,b)
            if l<.3:continue
            # orientado: fora fica à direita de a->b em (x,z) com z para o sul
            nx,nz=(b[1]-a[1])/l,-(b[0]-a[0])/l
            if g.contains(Point((a[0]+b[0])/2+nx*.2,(a[1]+b[1])/2+nz*.2)):nx,nz=-nx,-nz
            n=max(1,round(l/BAIA.get(j if j>16 else j%8,3.2)));faces.append(dict(v=[(a[0],0,a[1]),(b[0],0,b[1]),(b[0],h,b[1]),(a[0],h,a[1])],u=[0,n,n,0],i=[0,1,2,0,2,3],n=(nx,0,nz),t=j,top=h))
    rs=[np.array(g.exterior.coords)[:-1]]+[np.array(k.coords)[:-1] for k in g.interiors];v=np.vstack(rs);i=ec.triangulate_float64(v,np.cumsum([len(r) for r in rs]).astype(np.uint32));faces.append(dict(v=[(a,h,b) for a,b in v],i=[int(k) for k in i],n=(0,1,0),t=16,top=h))
    cx,cz=(x0+x1)/2,(z0+z1)/2;co,si=math.cos(ang),math.sin(ang);X,Z=cx*co-cz*si,cx*si+cz*co
    OUT.append(dict(x=X,z=Z,w=x1-x0,d=z1-z0,yaw=ang,h=h,fill=min(1,g.area/((x1-x0)*(z1-z0))),cor=p['cor'],f=faces,s=[[*s,h] for s in sol],n=p['n'],pl=p['pl'],q=list(g.exterior.coords)))
print('faces',sum(len(o['f']) for o in OUT),'caixas',sum(len(o['s']) for o in OUT))
pickle.dump(dict(P=OUT,ESP=ESP),open('mapa.pkl','wb'))
