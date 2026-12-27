# As ruas: o grafo, com larguras e nomes. -> grafo.json
import json,math,collections
from base import *
CARRO={'primary','secondary','tertiary','residential','living_street','unclassified','primary_link','secondary_link','tertiary_link','motorway','motorway_link'}
def num(s):
    try:return int(str(s).split(';')[0])
    except Exception:return None
V=[];N={};uso=collections.Counter()
for e in D:
    t=e.get('tags',{});h=t.get('highway')
    if e['type']!='way' or not e.get('geometry') or t.get('area')=='yes':continue
    if h not in CARRO and h not in('busway','service','pedestrian','footway','cycleway','path','steps'):continue
    g=linha(e)
    if not any(FORA[0]<x<FORA[2] and FORA[1]<z<FORA[3] for x,z in g):continue
    nos=e['nodes']
    for n,p in zip(nos,g):N[n]=p
    V.append(dict(id=e['id'],h=h,nos=nos,t=t))
    if h in CARRO or h=='busway':
        for n in nos:uso[n]+=1
        uso[nos[0]]+=1;uso[nos[-1]]+=1
print(len(V),collections.Counter(v['h'] for v in V))
SIN=set()
for e in D:
    if e['type']=='node' and e.get('tags',{}).get('highway')=='traffic_signals':SIN.add(e['id'])
print('semáforos',len(SIN),sum(n in N for n in SIN))
# onde se atravessa: nós de faixa
def largura(v):
    t,h=v['t'],v['h'];n=num(t.get('lanes'));mao=t.get('oneway') in('yes','1','true','-1') or t.get('junction') in('roundabout','circular')
    if h=='busway':return max(3.6,(n or 1)*3.5),n or 1
    if h in('primary','motorway'):
        n=n or (3 if mao else 4);return n*3.3+(1.4 if mao else .8),n
    if h=='secondary':
        n=n or (2 if mao else 4);return n*3.2+(2.4 if n<4 else .8),n
    if h=='tertiary':
        n=n or 2;return n*3.1+(2.6 if n<3 else 1.0),n
    if h.endswith('_link'):n=n or 1;return n*3.4+1.2,n
    if h=='living_street':return 6.0,1
    if h=='unclassified':return 7.6,n or (1 if mao else 2)
    if h=='residential':n=n or (1 if mao else 2);return max(8.6,min(12,n*3.0+2.6)),n
    if h=='service':return 4.2,1
    if h=='pedestrian':return 9.0,0
    return 2.0,0
E_=[]
for v in V:
    w,n=largura(v);t=v['t'];mao=t.get('oneway') in('yes','1','true','-1') or t.get('junction') in('roundabout','circular')
    nos=v['nos'][::-1] if t.get('oneway')=='-1' else v['nos']
    if v['h'] in CARRO or v['h']=='busway':
        i=0
        for k in range(1,len(nos)):
            if k==len(nos)-1 or uso[nos[k]]>1:
                E_.append(dict(a=nos[i],b=nos[k],p=[N[q] for q in nos[i:k+1]],h=v['h'],o=mao,l=n,w=w,n=t.get('name',''),via=v['id'],nivel=num(t.get('layer')) or 0,tunel=t.get('tunnel','no')!='no',ponte=t.get('bridge','no')!='no',rot=t.get('junction') in('roundabout','circular'),serv=t.get('service','')));i=k
    else:E_.append(dict(a=nos[0],b=nos[-1],p=[N[q] for q in nos],h=v['h'],o=mao,l=n,w=w,n=t.get('name',''),via=v['id'],nivel=num(t.get('layer')) or 0,tunel=t.get('tunnel','no')!='no',ponte=t.get('bridge','no')!='no',rot=False,serv=t.get('service','')))
print('trechos',len(E_),collections.Counter(e['h'] for e in E_))
print('km de rua',sum(math.dist(a,b) for e in E_ if e['h'] in CARRO for a,b in zip(e['p'],e['p'][1:]))/1000)
json.dump(dict(nos={str(k):v for k,v in N.items()},E=E_,sinais=[str(n) for n in SIN if n in N]),open('grafo.json','w'))
for e in E_:
    if e['tunel'] or e['ponte']:print(e['h'],e['n'],'túnel' if e['tunel'] else 'ponte',[round(x) for x in e['p'][0]],[round(x) for x in e['p'][-1]])
