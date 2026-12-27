# O chão: calçadas, canteiros, lotes, praças, verde e água, cortados em ladrilhos e triangulados. -> chao.pkl
import json,math,collections,pickle,time
import numpy as np, shapely
from shapely.geometry import Polygon,box,LineString,Point,MultiPolygon
from shapely.ops import unary_union
from shapely.prepared import prep
import mapbox_earcut as ec
from base import *
t0=time.time()
A=pickle.load(open('areas.pkl','rb'));B=pickle.load(open('lotes.pkl','rb'));RES=B['RES'];G=json.load(open('grafo.json'))
LIM=box(JOGO[0]-70,JOGO[1]-70,JOGO[2]+70,JOGO[3]+70)
corta=lambda g:g.intersection(LIM)
U=lambda l:unary_union([q for q in l if q is not None and not q.is_empty]) if l else Polygon()
Q=U([corta(q) for q in A['quadras'] if q.intersects(LIM)])
TRAB=max([q for q in A['quadras'] if q.contains(Point(5,-1850))],key=lambda q:q.area)
feira=TRAB.buffer(-9).intersection(box(-60,-1862,64,-1800))
verde=U([corta(q) for q,n,k in A['verdes'] if q.intersects(LIM)]).union(TRAB).intersection(Q)
agua=U([corta(q) for q,n in A['aguas'] if q.intersects(LIM)])
campo=[(corta(q),n) for q,n in A['campos'] if q.intersects(LIM)]
estac=U([corta(q) for q,n in A['estac'] if q.intersects(LIM)]).intersection(Q).difference(RES)
# a Praça Cívica: esplanada de pedra, ruas internas, jardins
pracinha=[e for e in G['E'] if e['n'].startswith('Praça Doutor Pedro')]
civ=max([q for q in A['quadras'] if q.contains(Point(0,60))],key=lambda q:q.area)
passeio=U([LineString(e['p']).buffer(max(e['w'],3)/2+(1.4 if e['h']=='pedestrian' else .3),cap_style=2,join_style=2) for e in G['E'] if e['h'] in('footway','pedestrian','path','steps','cycleway') and len(e['p'])>1 and LineString(e['p']).intersects(LIM)])
serv=U([LineString(e['p']).buffer(2.4,cap_style=2,join_style=1) for e in G['E'] if e['h']=='service' and len(e['p'])>1 and LineString(e['p']).length>14 and LineString(e['p']).intersects(LIM)])
esplanada=Polygon([(-52,38),(-36,30),(-22,22),(-14,-12),(18,-12),(26,22),(38,30),(52,38),(52,98),(28,98),(17,132),(-14,132),(-26,98),(-52,98)]).intersection(civ)
cal=Q.intersection(RES).union(passeio.intersection(Q)).difference(agua)
esplanada=esplanada.union(feira.union(box(-78,-1872,88,-1858)).intersection(TRAB))
cal=cal.union(esplanada)
cal=cal.difference(serv.difference(RES)).difference(U([q for q,n in campo]))
verde2=verde.difference(cal).difference(agua).difference(U([q for q,n in campo])).difference(serv)
asfalto=serv.intersection(Q).difference(RES.intersection(Q)).union(estac.difference(verde))
terra=Q.difference(cal).difference(verde2).difference(agua).difference(asfalto).difference(U([q for q,n in campo]))
# canteiros: grama com guia larga, se couber
IL=[corta(q) for q in A['ilhas'] if q.intersects(LIM)];pedra=[];grama=[]
for q in IL:
    if q.is_empty:continue
    g=q.buffer(-.55,join_style=2)
    if g.is_empty or g.area<8 or q.buffer(-1.0).is_empty:pedra.append(q)
    else:grama.append(g.simplify(.12));pedra.append(q.difference(g.buffer(-.02)))
pedra=U(pedra).difference(passeio);gramaI=U(grama).difference(passeio);cal=cal.union(passeio.intersection(U(IL)))
print('áreas',time.time()-t0,{k:round(v.area) for k,v in dict(cal=cal,verde=verde2,terra=terra,agua=agua,asf=asfalto,pedra=pedra,grama=gramaI).items()})
def partes(x,m=.3):
    if x.is_empty:return []
    if x.geom_type=='Polygon':return [x] if x.area>m else []
    return [q for q in x.geoms if q.geom_type=='Polygon' and q.area>m] if hasattr(x,'geoms') else []
def ladrilha(geo,L):
    out=[]
    for q in partes(geo):
        x0,z0,x1,z1=q.bounds
        if max(x1-x0,z1-z0)<=L*1.2:out.append(q);continue
        pq=prep(q)
        for i in range(math.floor(x0/L),math.floor(x1/L)+1):
            for j in range(math.floor(z0/L),math.floor(z1/L)+1):
                b=box(i*L,j*L,(i+1)*L,(j+1)*L)
                if pq.intersects(b):out+=partes(q.intersection(b) if not pq.contains(b) else b)
    return out
F=[]
def tri(camada,q):
    q=q.simplify(.03)
    if q.is_empty or q.geom_type!='Polygon':return
    rs=[np.array(q.exterior.coords)[:-1]]+[np.array(h.coords)[:-1] for h in q.interiors if Polygon(h).area>.5]
    v=np.vstack(rs);ends=np.cumsum([len(r) for r in rs]).astype(np.uint32)
    if len(v)>250:
        x0,z0,x1,z1=q.bounds
        for c in ((box(x0-1,z0-1,(x0+x1)/2,z1+1),box((x0+x1)/2,z0-1,x1+1,z1+1)) if x1-x0>z1-z0 else (box(x0-1,z0-1,x1+1,(z0+z1)/2),box(x0-1,(z0+z1)/2,x1+1,z1+1))):
            for s in partes(q.intersection(c)):tri(camada,s)
        return
    i=ec.triangulate_float64(v,ends)
    if len(i):F.append((camada,v,i))
# 0 asfalto 1 calçada 2 pedra do canteiro 3 verde 4 água 5 quadra 9 lote 10 esplanada
cal1=cal.difference(esplanada.buffer(.01))
for c,geo,L in [(0,asfalto,90),(1,cal1.simplify(.06),70),(2,pedra,90),(3,verde2.union(gramaI),90),(4,agua,120),(9,terra,110),(10,esplanada,60)]:
    n=len(F)
    for q in ladrilha(geo,L):tri(c,q)
    print('camada',c,'pedaços',len(F)-n,'tri',sum(len(f[2])//3 for f in F[n:]),round(time.time()-t0,1))
for q,n in campo:
    for s in partes(q):tri(3 if 'soccer' in n else 5,s)
# meio-fio: contorno das quadras e ilhas
S=[]
for q in [corta(q) for q in A['quadras'] if q.intersects(LIM)]+IL:
    for p in partes(q):
        for r in [p.exterior,*p.interiors]:
            c=list(shapely.LinearRing(r.coords).simplify(.12).coords);ccw=shapely.LinearRing(c).is_ccw
            for (a,b),(e,f) in zip(c,c[1:]):
                l=math.hypot(e-a,f-b)
                if l<.25 or not LIM.buffer(-.5).contains(Point((a+e)/2,(b+f)/2)):continue
                nx,nz=(f-b)/l,-(e-a)/l;m=Point((a+e)/2+nx*.3,(b+f)/2+nz*.3)
                S.append((a,b,e,f) if not p.contains(m) else (e,f,a,b))
print('meio-fio',len(S),'faces',len(F),'verts',sum(len(f[1]) for f in F),'tri',sum(len(f[2])//3 for f in F),round(time.time()-t0,1))
pickle.dump((F,S),open('chao.pkl','wb'))
pickle.dump(dict(feira=feira,cal=cal,verde=verde2,agua=agua,terra=terra,asf=asfalto,pedra=pedra,grama=gramaI,passeio=passeio,esplanada=esplanada,Q=Q,campo=campo,ilhas=U(IL),serv=serv),open('chao-areas.pkl','wb'))
