# Os lotes: fileiras de prédios encostados na calçada de cada quadra. -> lotes.pkl
import json,math,collections,pickle,time,random
import numpy as np, shapely
from shapely.geometry import Polygon,LineString,box,Point,MultiPolygon
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely.strtree import STRtree
from shapely import affinity
from base import *
t0=time.time();random.seed(1933);U=random.random
G_=json.load(open('grafo.json'));E=G_['E'];A=pickle.load(open('areas.pkl','rb'))
from quadras_const import CARRO,CALC,setor_sul
JG=box(*JOGO);JGm=JG.buffer(40)
# --- o que não pode ter casa em cima ---
tapa=[]
for q,n,k in A['verdes']:tapa.append(q.buffer(1))
for q,n in A['aguas']:tapa.append(q.buffer(4))
for q,n in A['campos']:tapa.append(q.buffer(3))
for q,n in A['estac']:
    if q.area<9000:tapa.append(q.buffer(.5))
# a Praça do Trabalhador, toda, na frente da estação
TRAB=max([q for q in A['quadras'] if q.contains(Point(5,-1850))],key=lambda q:q.area);tapa.append(TRAB)
# --- prédios mapeados ---
def pol(g):
    if len(g)<4 or math.dist(g[0],g[-1])>.5:return None
    q=Polygon(g);q=q if q.is_valid else q.buffer(0)
    if q.geom_type=='MultiPolygon':q=max(q.geoms,key=lambda s:s.area)
    return q if q.area>20 else None
MAPA=[]
def num(s):
    try:return float(str(s).replace(',','.').split()[0])
    except Exception:return None
for e in D:
    t=e.get('tags',{})
    if 'building' not in t:continue
    if e['type']=='way':q=pol(linha(e))
    elif e['type']=='relation':
        o=[pol([xz(p) for p in m['geometry'] if p]) for m in e['members'] if m.get('role')=='outer' and m.get('geometry')];o=[x for x in o if x]
        i=[pol([xz(p) for p in m['geometry'] if p]) for m in e['members'] if m.get('role')=='inner' and m.get('geometry')]
        q=unary_union(o).difference(unary_union([x for x in i if x])) if o else None
    else:continue
    if q is None or q.is_empty or not q.intersects(box(*FORA)):continue
    MAPA.append(dict(q=q,n=t.get('name',''),t=t,niv=num(t.get('building:levels')),h=num(t.get('height')),am=t.get('amenity') or t.get('shop') or t.get('tourism') or t.get('building')))
print('mapeados',len(MAPA))
for m in MAPA:tapa.append(m['q'].buffer(1.2,join_style=2))
# em volta do teatro, da catedral e do mercado, nada
for m in MAPA:
    if m['n']=='Teatro Goiânia':tapa.append(m['q'].buffer(19))
    if m['n'].startswith('Catedral'):tapa.append(m['q'].buffer(9))
    if m['n'].startswith('Paróquia Imaculado'):tapa.append(m['q'].buffer(7))
    if m['n'].startswith('Estação Ferro'):tapa.append(m['q'].buffer(26))
    if m['n']=='Martim Cererê':tapa.append(m['q'].buffer(4))

pick=lambda a:a[int(U()*len(a))]
# --- faixas reservadas pra rua e calçada ---
res=[]
for e in E:
    if e['tunel'] or len(e['p'])<2:continue
    L=LineString(e['p']);w=e['w']
    if not L.intersects(box(*FORA)):continue
    if e['h'] in CARRO:
        if e['h'] in('residential','living_street') and setor_sul.contains(L.centroid):w=min(w,7.2)
        res.append(L.buffer(w/2+CALC[e['h']],cap_style=1,resolution=4))
    elif e['h']=='service' and L.length>18:res.append(L.buffer(2.7,cap_style=2))
    elif e['h']=='pedestrian':res.append(L.buffer(5.2,cap_style=2))
RES=unary_union(res);TAPA=unary_union(tapa);print('reservas',time.time()-t0)
eixos={n:unary_union([LineString(e['p']) for e in E if e['n']==n and e['h'] in CARRO]) for n in ('Avenida Goiás','Avenida Anhanguera','Avenida Araguaia','Avenida Tocantins','Avenida Paranaíba','Rua 83','Rua 84','Avenida 85','Avenida Independência','Rua 3','Rua 4','Rua 7','Rua 8','Rua 9')}
EIXO=unary_union(list(eixos.values()));EIX=EIXO.buffer(34);pe=prep(EIX)
arco=unary_union([LineString(e['p']) for e in E if e['n']=='Avenida Paranaíba']).buffer(14)
def zona(x,z):
    if z>250:return 'sul' if x>-430 else 'oeste'
    if x<-520 and z>-430 or x<-820:return 'oeste'
    # dentro do arco da Paranaíba
    r=(x/690)**2+((z+430)/640)**2
    if z<-440 and r>1:return 'norte'
    if x>640:return 'leste'
    return 'centro'
# altura de um andar 3.05; térreo de loja 4.2
def sorteia(zn,eixo,x,z):
    q=U()
    if zn=='centro':
        if eixo:t=('loja',.40),('deco',.12),('medio',.27),('torre',.13),('vidro',.05),('vaga',.03)
        else:t=('loja',.50),('deco',.10),('medio',.17),('torre',.11),('vidro',.02),('casa',.05),('vaga',.05)
    elif zn=='norte':
        if eixo:t=('loja',.62),('deco',.05),('medio',.13),('torre',.06),('vidro',.02),('galpao',.09),('vaga',.03)
        else:t=('loja',.46),('medio',.06),('torre',.035),('galpao',.10),('casa',.30),('vaga',.045)
    elif zn=='sul':
        if eixo:t=('loja',.55),('medio',.12),('torre',.05),('vidro',.05),('casa',.20),('vaga',.03)
        else:t=('casa',.80),('loja',.12),('medio',.03),('torre',.03),('vaga',.02)
    elif zn=='oeste':
        if eixo:t=('loja',.38),('medio',.13),('torre',.25),('vidro',.08),('casa',.13),('vaga',.03)
        else:t=('casa',.34),('loja',.12),('medio',.10),('torre',.38),('vidro',.03),('vaga',.03)
    else:
        if eixo:t=('loja',.55),('medio',.12),('torre',.08),('casa',.20),('vaga',.05)
        else:t=('casa',.70),('loja',.18),('medio',.05),('torre',.04),('vaga',.03)
    for n,p in t:
        q-=p
        if q<=0:return n
    return t[0][0]
def medida(t,zn):
    if t=='loja':return 7+7*U(),pick([14,18,22,26])
    if t=='deco':return 11+7*U(),pick([14,17,20])
    if t=='medio':return 13+7*U(),pick([18,22,26])
    if t=='torre':return 19+8*U(),pick([26,30,34])
    if t=='vidro':return 18+9*U(),pick([22,26,30])
    if t=='casa':return 10.5+4*U(),pick([18,20,24])
    if t=='galpao':return 16+12*U(),pick([26,32,38])
    return 14+10*U(),pick([22,28])
def altura(t,zn,eixo):
    if t=='loja':return pick([4.6,5.2,5.8,7.6,7.9,8.4] if zn!='norte' else [4.6,5.0,5.4,7.8])+.5*U()
    if t=='deco':return pick([7.8,8.2,10.9,11.3,14.2])+.4*U()
    if t=='medio':return 4.3+3.05*pick([3,4,5,6,7,8,9,10,11] if zn in('centro','oeste') else [3,3,4,4,5,6,8])
    if t=='torre':return 4.6+3.0*(pick(range(13,24)) if zn=='centro' else pick(range(15,31)) if zn=='oeste' else pick(range(11,22)))
    if t=='vidro':return 5+3.4*(pick(range(7,20)) if zn in('centro','oeste') else pick(range(4,12)))
    if t=='casa':return 3.3+.3*U() if U()<.86 else 6.3
    if t=='galpao':return 5.5+2*U()
    return 0
LT=[];BL=[]
for Q in A['quadras']:
    fora=not Q.intersects(JG);L=Q.difference(RES)
    L=L.difference(TAPA) if not L.is_empty else L
    for S in (L.geoms if hasattr(L,'geoms') else [L]):
        if S.geom_type!='Polygon' or S.area<90:continue
        S=S.buffer(-.6,join_style=2).buffer(.6,join_style=2)
        for P in (S.geoms if hasattr(S,'geoms') else [S]):
            if P.geom_type!='Polygon' or P.area<90:continue
            P=P.simplify(.55);rua=prep(RES.intersection(P.buffer(6)));arestas=[]
            for anel in [P.exterior]+list(P.interiors):
                c=list(anel.coords)
                for p,q in zip(c,c[1:]):
                    l=math.dist(p,q)
                    if l<6.5:continue
                    ux,uz=(q[0]-p[0])/l,(q[1]-p[1])/l;nx,nz=-uz,ux;m=((p[0]+q[0])/2,(p[1]+q[1])/2)
                    if not P.contains(Point(m[0]+nx*1.2,m[1]+nz*1.2)):nx,nz=-nx,-nz
                    if not P.contains(Point(m[0]+nx*1.2,m[1]+nz*1.2)):continue
                    # só o que dá pra rua; o resto é divisa
                    if rua.intersects(Point(m[0]-nx*1.6,m[1]-nz*1.6)):arestas.append((l,p,ux,uz,nx,nz))
            # as mais longas primeiro: fazem a frente da quadra
            arestas.sort(key=lambda q:-q[0]);BL.append(dict(P=P,pp=prep(P.buffer(.35)),rua=rua,ar=arestas,postos=[],fora=fora))
print('terrenos',len(BL),time.time()-t0)
# --- os lugares da família, primeiro: nome, frente, fundo, onde ---
LUG=[('familia',27.6,24.6,24,-66),('padaria',12.8,13.2,-23,-60),('pamonharia',12.8,13.2,-23,-74),('barbearia',12.8,13.2,-23,-87),('brinquedos',12.8,13.2,-23,-100),('atelie',12.8,13.2,-24,-135),('estudio',12.8,13.2,-24,-150),
  ('casa1',13.6,14.6,24,-140),('casa2',13.9,14.6,225,40),('casa3',13.9,14.6,-226,150),('casa4',13.6,14.6,60,345)]
RL=[]
for nome,W,Dp,tx,tz in LUG:
    best=None
    for B_ in BL:
        if B_['P'].distance(Point(tx,tz))>60:continue
        for l,p,ux,uz,nx,nz in B_['ar']:
            if l<W:continue
            for t in np.arange(.1,l-W+.05,.5):
                x0,z0=p[0]+ux*t,p[1]+uz*t;d=math.hypot(x0+ux*W/2-tx,z0+uz*W/2-tz)
                if best and d>=best[0]:continue
                r=Polygon([(x0,z0),(x0+ux*W,z0+uz*W),(x0+ux*W+nx*Dp,z0+uz*W+nz*Dp),(x0+nx*Dp,z0+nz*Dp)]).buffer(-.12,join_style=2)
                if B_['pp'].contains(r) and not any(r.intersects(o) for o in B_['postos']):best=(d,B_,r,x0+ux*W/2+nx*Dp/2,z0+uz*W/2+nz*Dp/2,math.atan2(-nx,-nz))
    if not best:print('SEM LUGAR',nome);continue
    best[1]['postos'].append(best[2]);RL.append(dict(id=nome,x=round(best[3],2),z=round(best[4],2),w=W-.6,d=Dp-.6,yaw=round(best[5],4)));print(RL[-1],round(best[0],1))
json.dump(RL,open('lugares.json','w'))
# --- postos de gasolina onde eles são mesmo ---
np_=0
for e in D:
    if e['type']!='node' or e.get('tags',{}).get('amenity')!='fuel':continue
    tx,tz=xz(e);best=None
    if not JG.contains(Point(tx,tz)):continue
    for W,Dp in ((26,24),(22,19),(17,16)):
        for B_ in BL:
            if B_['P'].distance(Point(tx,tz))>45:continue
            for l,p,ux,uz,nx,nz in B_['ar']:
                if l<W:continue
                for t in np.arange(.1,l-W+.05,1.0):
                    x0,z0=p[0]+ux*t,p[1]+uz*t;d=math.hypot(x0+ux*W/2+nx*Dp/2-tx,z0+uz*W/2+nz*Dp/2-tz)
                    if d>45 or best and d>=best[0]:continue
                    r=Polygon([(x0,z0),(x0+ux*W,z0+uz*W),(x0+ux*W+nx*Dp,z0+uz*W+nz*Dp),(x0+nx*Dp,z0+nz*Dp)]).buffer(-.12,join_style=2)
                    if B_['pp'].contains(r) and not any(r.intersects(o) for o in B_['postos']):best=(d,B_,r,x0+ux*W/2+nx*Dp/2,z0+uz*W/2+nz*Dp/2,math.atan2(-nx,-nz),W,Dp)
        if best:break
    if best:
        best[1]['postos'].append(best[2]);np_+=1;LT.append([best[3],best[4],best[5],best[6],best[7],'posto',5.4,0,zona(tx,tz),0,0])
print('postos',np_)
for B_ in BL:
    P,pp,rua,arestas,postos,fora=(B_[k] for k in('P','pp','rua','ar','postos','fora'))
    livre=lambda r:not any(r.intersects(o) for o in postos)
    for l,a,ux,uz,nx,nz in arestas:
        yaw=math.atan2(-nx,-nz);t=.15 # a frente olha pra rua
        while t<l-6:
            x0,z0=a[0]+ux*t,a[1]+uz*t;zn=zona(x0,z0);ex=pe.contains(Point(x0,z0));tp=sorteia(zn,ex,x0,z0);W,Dp=medida(tp,zn);feito=False
            for k in range(5):
                if k==1:Dp*=.75
                if k==2:W*=.8;Dp*=.85
                if k==3:tp='loja' if zn in('centro','norte') or ex else 'casa';W=9.5;Dp=13
                if k==4:tp='loja';W=7;Dp=9
                if t+W>l+.2:
                    if l-t<6:break
                    W=l-t
                r=Polygon([(x0,z0),(x0+ux*W,z0+uz*W),(x0+ux*W+nx*Dp,z0+uz*W+nz*Dp),(x0+nx*Dp,z0+nz*Dp)]);ri=r.buffer(-.12,join_style=2)
                if pp.contains(ri) and livre(ri):feito=True;break
            if not feito:t+=2.2;continue
            if tp=='torre' and (W<17 or Dp<17):tp='medio'
            if tp=='galpao' and (W<13 or Dp<18):tp='loja'
            if tp=='casa' and (W<8.5 or Dp<13):tp='loja'
            postos.append(ri);cx,cz=x0+ux*W/2+nx*Dp/2,z0+uz*W/2+nz*Dp/2
            # lados que também dão pra rua: 1 = direita (+x local), 2 = esquerda, 4 = fundos
            ld=0;co,si=math.cos(yaw),math.sin(yaw)
            for bit,(lx,lz) in ((1,(W/2+1.3,0)),(2,(-W/2-1.3,0)),(4,(0,-Dp/2-1.3))):
                if rua.contains(Point(cx+lx*co+lz*si,cz-lx*si+lz*co)):ld|=bit
            LT.append([cx,cz,yaw,W,Dp,tp,altura(tp,zn,ex),ld,zn,int(ex),int(fora or not JGm.contains(Point(cx,cz)))]);t+=W+(.05 if U()<.8 else .9)
    # o miolo: puxadinhos e edículas
    if not fora and postos and LT:
        M=P.difference(unary_union([o.buffer(1.0,join_style=2) for o in postos]))
        for V in (M.geoms if hasattr(M,'geoms') else [M]):
            if V.geom_type!='Polygon' or V.area<60:continue
            n=int(V.area/150);b=V.bounds;pv=prep(V);feitos=[];yw=LT[-1][2]
            for _ in range(n*3):
                if len(feitos)>=n:break
                x,z=b[0]+(b[2]-b[0])*U(),b[1]+(b[3]-b[1])*U();W,Dp=6+7*U(),5+6*U();r=affinity.rotate(box(x-W/2,z-Dp/2,x+W/2,z+Dp/2),-yw,origin=(x,z),use_radians=True)
                if pv.contains(r) and not any(r.intersects(o) for o in feitos):feitos.append(r.buffer(.5));LT.append([x,z,yw,W,Dp,'fundo',2.9+2.8*U(),0,zona(x,z),0,int(not JGm.contains(Point(x,z)))])
print('lotes',len(LT),'jogo',sum(1 for l in LT if not l[10]),time.time()-t0)
c=collections.Counter((l[8],l[5]) for l in LT if not l[10]);print(sorted(c.items()))
pickle.dump(dict(LT=LT,MAPA=MAPA,RES=RES),open('lotes.pkl','wb'))
