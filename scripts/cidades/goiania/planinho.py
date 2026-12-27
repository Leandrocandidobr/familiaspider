# As ruas grandes, pro mapinha do guia. -> src/places/goiania-plano.js
import json,math,collections,pickle
from shapely.geometry import LineString,box
from shapely.ops import linemerge,unary_union
from base import *
E=json.load(open('grafo.json'))['E'];J=box(JOGO[0]-40,JOGO[1]-40,JOGO[2]+40,JOGO[3]+40)
CL={'primary':2,'secondary':1,'tertiary':0};out=[]
for h,c in CL.items():
    g=unary_union([LineString(e['p']) for e in E if e['h']==h and not e['tunel'] and len(e['p'])>1]).intersection(J);g=linemerge(g) if g.geom_type!='LineString' else g
    # as duas pistas de uma avenida viram uma só
    feito=None
    for l in sorted(g.geoms if hasattr(g,'geoms') else [g],key=lambda l:-l.length):
        if l.length<90:continue
        if feito is not None and l.difference(feito.buffer(22)).length<.35*l.length:continue
        feito=l if feito is None else unary_union([feito,l]);s=l.simplify(9);out.append([c]+[round(v) for p in s.coords for v in p])
A=pickle.load(open('areas.pkl','rb'))
lag=[[round(v) for p in q.simplify(6).exterior.coords[:-1] for v in p] for q,n in A['aguas'] if q.area>1500 and q.intersects(J)]
from shapely.geometry import Point
civ=max([q for q in A['quadras'] if q.contains(Point(0,60))],key=lambda q:q.area);par=max([q for q,n,k in A['verdes'] if n=='Bosque dos Buritis'],key=lambda q:q.area)
f=lambda q:[round(v) for p in q.simplify(8).exterior.coords[:-1] for v in p]
s="// Goiânia's great streets, its square, its wood and its lakes, for its plan\n// in the guide: [width, x, z, x, z, ...]. Made with the city (scripts/cidades/goiania).\nexport const RUAS_GYN="+json.dumps(out,separators=(',',':'))+"\nexport const PRACA="+json.dumps(f(civ),separators=(',',':'))+"\nexport const BOSQUE="+json.dumps(f(par),separators=(',',':'))+"\nexport const LAGOS="+json.dumps(lag,separators=(',',':'))+"\n"
open('../../../src/places/goiania-plano.js','w').write(s);print(len(out),len(s))
