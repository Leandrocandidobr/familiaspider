# Asfalto, quadras, calçadas, canteiros, praças e parques. -> areas.pkl
import json,math,collections,pickle,time
import numpy as np, shapely
from shapely.geometry import Polygon,LineString,box,Point,MultiPolygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
from base import *
t0=time.time()
G_=json.load(open('grafo.json'));E=G_['E']
R=box(FORA[0],FORA[1],FORA[2],FORA[3]);JG=box(*JOGO)
CARRO={'primary','secondary','tertiary','residential','living_street','unclassified','primary_link','secondary_link','tertiary_link','motorway','motorway_link'}
def pol(e):
    g=linha(e)
    if len(g)<4 or math.dist(g[0],g[-1])>.5:return None
    q=Polygon(g);q=q if q.is_valid else q.buffer(0)
    return q if q.area>4 else None
verdes=[];aguas=[];campos=[];estac=[];pracas=[]
for e in D:
    t=e.get('tags',{})
    if not t:continue
    if e['type']=='relation':
        for m in e.get('members',[]):
            if m.get('role')=='outer' and m.get('geometry') and t.get('natural')=='water':
                q=pol(m)
                if q:aguas.append((q,t.get('name','')))
        continue
    if e['type']!='way':continue
    q=pol(e)
    if q is None or not q.intersects(R):continue
    if t.get('natural')=='water' or t.get('waterway')=='riverbank':aguas.append((q,t.get('name','')))
    elif t.get('leisure')=='pitch':campos.append((q,t.get('sport','')))
    elif t.get('leisure') in('park','garden','playground','nature_reserve','common') or t.get('landuse') in('grass','forest','recreation_ground','village_green','meadow') or t.get('natural') in('wood','scrub','grassland'):verdes.append((q,t.get('name',''),t.get('leisure') or t.get('landuse') or t.get('natural')))
    elif t.get('amenity')=='parking':estac.append((q,t.get('name','')))
    if t.get('highway')=='pedestrian' and t.get('area')=='yes' or t.get('place')=='square':pracas.append((q,t.get('name','')))
print('verdes',len(verdes),'águas',len(aguas),'campos',len(campos),'estac.',len(estac),'praças',len(pracas))
for q,n in aguas:print('água',n,[round(v) for v in q.centroid.coords[0]],round(q.area))
# calçada por tipo de rua
CALC={'primary':5.2,'secondary':4.8,'tertiary':4.0,'residential':3.2,'living_street':2.4,'unclassified':3.0,'primary_link':3.4,'secondary_link':3.4,'tertiary_link':3.0,'motorway':3,'motorway_link':3}
setor_sul=box(-420,300,420,760)
asf=[];res=[]
for e in E:
    if e['tunel'] or len(e['p'])<2:continue
    L=LineString(e['p'])
    if not L.intersects(R):continue
    w=e['w']
    if e['h'] in CARRO:
        if e['h'] in('residential','living_street') and setor_sul.contains(L.centroid):w=min(w,7.2)
        asf.append(L.buffer(w/2,cap_style=1,resolution=6))
    elif e['h']=='busway':asf.append(L.buffer(w/2,cap_style=2))
A=unary_union(asf).intersection(R);print('asfalto',round(A.area),time.time()-t0)
C=R.difference(A);partes=[q for q in (C.geoms if hasattr(C,'geoms') else [C]) if q.geom_type=='Polygon']
print('pedaços',len(partes))
quadras=[];ilhas=[]
for q in partes:
    if q.area<3:continue
    if q.buffer(-10.5).is_empty:
        r=q.buffer(-.7).buffer(.7,resolution=4).simplify(.08)
        for s in (r.geoms if hasattr(r,'geoms') else [r]):
            if s.area>4:ilhas.append(s)
    else:
        r=q.buffer(-4.2).buffer(4.2,resolution=4).intersection(q).simplify(.10)
        for s in (r.geoms if hasattr(r,'geoms') else [r]):
            if s.area>200:quadras.append(s)
print('quadras',len(quadras),'ilhas',len(ilhas),time.time()-t0)
a=sorted(q.area for q in quadras);print('áreas',[round(a[int(len(a)*k)]) for k in (0,.1,.25,.5,.75,.9,.99)])
pickle.dump(dict(A=A,quadras=quadras,ilhas=ilhas,verdes=verdes,aguas=aguas,campos=campos,estac=estac,pracas=pracas),open('areas.pkl','wb'))
from PIL import Image,ImageDraw
S=.42;W,H=int((FORA[2]-FORA[0])*S),int((FORA[3]-FORA[1])*S);im=Image.new('RGB',(W,H),(70,72,78));d=ImageDraw.Draw(im)
def des(q,c,o=None):
    for s in (q.geoms if hasattr(q,'geoms') else [q]):
        if s.geom_type!='Polygon':continue
        d.polygon([((x-FORA[0])*S,(z-FORA[1])*S) for x,z in s.exterior.coords],fill=c,outline=o)
for q in quadras:des(q,(222,212,190),(120,110,90))
for q in ilhas:des(q,(120,170,90))
for q,n,k in verdes:des(q.intersection(R),(150,200,120))
for q,n in aguas:des(q.intersection(R),(90,150,210))
for q,n in campos:des(q.intersection(R),(210,150,100))
for q,n in pracas:des(q.intersection(R),(230,190,220))
x0,z0,x1,z1=[(v-(FORA[0] if i%2==0 else FORA[1]))*S for i,v in enumerate(JOGO)];d.rectangle([x0,z0,x1,z1],outline=(255,0,0),width=2)
im.save('/tmp/quadras.png');print(W,H,time.time()-t0)
