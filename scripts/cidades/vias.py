# As faixas por onde os carros andam (mão inglesa), com as ligações nos cruzamentos e os semáforos.
import json,math,collections,pickle
import numpy as np, shapely
from shapely.geometry import LineString,Point
from shapely.prepared import prep
R=json.load(open('/home/claude/fontes/gp/tiles/shibuya/roads.json'));N=R['nodes'];E=R['edges'];SIG=set(R['signals'])
A=pickle.load(open('areas.pkl','rb'));asf=A['asf'].union(A['cal'].buffer(0)) if False else A['asf'].difference(A['cal'].buffer(-.05)).difference(A['ilha'].buffer(-.05));borda=asf.boundary;pa=prep(asf)
J=(-600,-600,600,520);dentro=lambda x,z:J[0]<x<J[2] and J[1]<z<J[3]
OK={'trunk':3,'primary':3,'secondary':2.5,'tertiary':1.6,'trunk_link':1,'tertiary_link':.7,'primary_link':.8,'unclassified':.6,'residential':.45}
VEL={'trunk':10.5,'primary':9.5,'secondary':9,'tertiary':8,'trunk_link':8,'tertiary_link':7,'primary_link':8,'unclassified':5.6,'residential':5.2}
arestas=[]
for e in E:
    if e['highway'] not in OK or e['tunnel'] or e['flyover']: continue
    p=[(e['pts'][i],e['pts'][i+2]) for i in range(0,len(e['pts']),3)]
    if not any(dentro(*q) for q in p): continue
    arestas.append(dict(a=e['a'],b=e['b'],p=p,h=e['highway'],o=e['oneway'],l=e['lanes'],n=e['name']))
# junta as que só continuam
def grau():
    g=collections.defaultdict(list)
    for i,e in enumerate(arestas):
        if e: g[e['a']].append(i);g[e['b']].append(i)
    return g
g=grau();mudou=True
while mudou:
    mudou=False
    for n,l in list(g.items()):
        if len(l)!=2 or n in SIG or l[0]==l[1]: continue
        i,j=l;x,y=arestas[i],arestas[j]
        if not x or not y or x['h']!=y['h'] or x['o']!=y['o'] or (x['l'] or 0)!=(y['l'] or 0): continue
        if x['o']:
            if x['b']==n and y['a']==n: u,v=x,y
            elif y['b']==n and x['a']==n: u,v=y,x;
            else: continue
            novo=dict(u,b=v['b'],p=u['p']+v['p'][1:])
        else:
            px=x['p'] if x['b']==n else x['p'][::-1];a=x['a'] if x['b']==n else x['b'];py=y['p'] if y['a']==n else y['p'][::-1];b=y['b'] if y['a']==n else y['a']
            novo=dict(x,a=a,b=b,p=px+py[1:])
        if novo['a']==novo['b']: continue
        k=len(arestas);arestas.append(novo);arestas[i]=arestas[j]=None
        for m in (novo['a'],novo['b']): g[m]=[q for q in g[m] if q not in (i,j)]+[k]
        g[n]=[];mudou=True
arestas=[e for e in arestas if e and LineString(e['p']).length>6]
print('trechos',len(arestas))
larg=3.05
for e in arestas:
    L=LineString(e['p']);l=L.length;ds=[]
    for t in np.linspace(.12,.88,9):
        q=L.interpolate(t*l) if t*l<l else L.interpolate(l);ds.append(borda.distance(q) if pa.contains(q) else 0)
    e['hw']=float(np.percentile(ds,35));e['len']=l
    if OK[e['h']]>=1 and pa.contains(L.interpolate(l/2)) or OK[e['h']]>=2.5: e['hw']=max(e['hw'],1.55*(e['l'] or 2)+.4)
    n=e['l'] or {'trunk':3,'primary':2,'secondary':2,'tertiary':2}.get(e['h'],1 if e['o'] else 2)
    if e['o']:
        n=max(1,min(n,int((2*e['hw']+.5)//larg)));e['off']=[(i-(n-1)/2)*larg for i in range(n)];e['off2']=[]
    else:
        m=max(1,n//2);m=max(1,min(m,int((e['hw']+.3)//larg)));w=larg if e['hw']>larg else max(1.35,e['hw']*.55)*2
        # à esquerda de quem vai
        e['off']=[-(w/2+i*larg) for i in range(m)];e['off2']=list(e['off'])
    if e['hw']<1.4: e['fora']=True
arestas=[e for e in arestas if not e.get('fora')]
print('com largura',len(arestas),collections.Counter(e['h'] for e in arestas))
no=collections.defaultdict(list)
for i,e in enumerate(arestas): no[e['a']].append((i,0));no[e['b']].append((i,1))
# solta pedaços isolados: fica a maior parte ligada
vis={};comp=[]
for n in no:
    if n in vis: continue
    c=[];st=[n];vis[n]=len(comp)
    while st:
        m=st.pop();c.append(m)
        for i,_ in no[m]:
            for q in (arestas[i]['a'],arestas[i]['b']):
                if q not in vis: vis[q]=len(comp);st.append(q)
    comp.append(c)
big=max(range(len(comp)),key=lambda k:sum(arestas[i]['len'] for n in comp[k] for i,_ in no[n]))
arestas=[e for e in arestas if vis[e['a']]==big]
no=collections.defaultdict(list)
for i,e in enumerate(arestas): no[e['a']].append((i,0));no[e['b']].append((i,1))
print('ligados',len(arestas),'nós',len(no),'km',sum(e['len'] for e in arestas)/1000)
def desloca(p,o):
    q=LineString(p).simplify(.15)
    c=list(q.coords)
    if abs(o)<.01: return c
    # deslocamento por vértice, com a média das normais; +o = à direita de quem vai
    out=[]
    for i,(x,z) in enumerate(c):
        ds=[]
        if i>0: ds.append((c[i][0]-c[i-1][0],c[i][1]-c[i-1][1]))
        if i<len(c)-1: ds.append((c[i+1][0]-c[i][0],c[i+1][1]-c[i][1]))
        nx=nz=0
        for dx,dz in ds: l=math.hypot(dx,dz) or 1;nx+=-dz/l;nz+=dx/l
        l=math.hypot(nx,nz) or 1;k=min(1.6,len(ds)/l) if len(ds)>1 else 1
        out.append((x+nx/l*o*k,z+nz/l*o*k))
    return out
def corta(p,a,b):
    L=LineString(p)
    if L.length<a+b+3: k=(L.length-3)/max(.01,a+b);k=max(0,k);a*=k;b*=k
    s=shapely.ops.substring(L,a,L.length-b);return list(s.coords)
import shapely.ops
raio={}
for n,l in no.items():
    if len(l)<=1: raio[n]=0;continue
    ls=[arestas[i]['hw'] for i,_ in l]
    if len(l)==2:
        # uma dobra ou mudança de faixas
        raio[n]=1.5
    else: raio[n]=min(13,sorted(ls)[-1]+2.2 if len(ls)>2 else max(ls))
sinais={}
S=[n for n in no if n in SIG];grupos=[]
for n in S:
    for gr in grupos:
        if any(math.hypot(N[n][0]-N[m][0],N[n][2]-N[m][2])<34 for m in gr): gr.append(n);break
    else: grupos.append([n])
ref=[]
for gr in grupos:
    best=None
    for n in gr:
        for i,f in no[n]:
            e=arestas[i];p=e['p'] if f==0 else e['p'][::-1];k=min(len(p)-1,2);a=math.atan2(p[k][1]-p[0][1],p[k][0]-p[0][0]);w=OK[e['h']]*max(3,e['hw'])
            if best is None or w>best[0]: best=(w,a)
    ref.append(best[1] if best else 0)
    for n in gr: sinais[n]=len(ref)-1
print('semáforos',len(S),'cruzamentos',len(grupos))
faixas=[];sai=collections.defaultdict(list);chega=collections.defaultdict(list)
for i,e in enumerate(arestas):
    for sent,offs in ((0,e['off']),(1,e['off2'])):
        p=e['p'] if sent==0 else e['p'][::-1];a,b=(e['a'],e['b']) if sent==0 else (e['b'],e['a'])
        for k,o in enumerate(offs):
            q=corta(desloca(p,o),raio[a],raio[b])
            f=dict(p=q,a=a,b=b,i=i,k=k,n=len(offs),o=o,v=VEL[e['h']],peso=OK[e['h']],prox=[],h=e['h'],lig=False,dir0=(q[1][0]-q[0][0],q[1][1]-q[0][1]),dir1=(q[-1][0]-q[-2][0],q[-1][1]-q[-2][1]))
            f['g']=-1
            if b in sinais and not (a in sinais and sinais[a]==sinais[b] and sum(math.hypot(q[k+1][0]-q[k][0],q[k+1][1]-q[k][1]) for k in range(len(q)-1))<26):
                ang=math.atan2(f['dir1'][1],f['dir1'][0])-ref[sinais[b]];f['g']=sinais[b]*2+(0 if abs(math.cos(ang))>.7071 else 1)
            sai[a].append(len(faixas));chega[b].append(len(faixas));faixas.append(f)
U=lambda d:(d[0]/(math.hypot(*d) or 1),d[1]/(math.hypot(*d) or 1))
nl=0
for n in no:
    por=collections.defaultdict(list)
    for s in sai[n]: por[(faixas[s]['i'],faixas[s]['a']==arestas[faixas[s]['i']]['a'])].append(s)
    for c in chega[n]:
        f=faixas[c];d=U(f['dir1']);ops=[]
        for (i,_),ss in por.items():
            if i==f['i']: continue
            t=U(faixas[ss[0]]['dir0']);cr=d[0]*t[1]-d[1]*t[0];dt=d[0]*t[0]+d[1]*t[1];ops.append((math.atan2(cr,dt),sorted(ss,key=lambda s:faixas[s]['o'])))
        if not ops:
            # fim da linha: volta, se a rua for de duas mãos
            vs=[s for (i,_),ss in por.items() if i==f['i'] for s in ss]
            if vs: ops=[(math.pi,vs)]
        minhas=sorted([x for x in chega[n] if faixas[x]['i']==f['i']],key=lambda s:faixas[s]['o']);pos=minhas.index(c);m=len(minhas)
        for ang,ss in ops:
            # ang>0: para a direita (z cresce para o sul)
            if abs(ang)>2.7 and len(ops)>1: continue
            if m>1:
                if ang>.6 and pos!=m-1: continue
                if ang<-.6 and pos!=0: continue
            s=ss[min(len(ss)-1,pos if abs(ang)<=.6 else (len(ss)-1 if ang>0 else 0))]
            a=np.array(f['p'][-1]);b=np.array(faixas[s]['p'][0]);D=np.linalg.norm(b-a);d1=np.array(U(faixas[s]['dir0']));d0=np.array(d)
            h=D*(.45 if abs(ang)<2.2 else .9)
            q=[tuple((1-t)**3*a+3*(1-t)**2*t*(a+d0*h)+3*(1-t)*t*t*(b-d1*h)+t**3*b) for t in np.linspace(0,1,3 if D<2 or abs(ang)<.12 else 7)]
            if D<.6: q=[tuple(a),tuple(b)]
            f['prox'].append(len(faixas));faixas.append(dict(p=q,a=n,b=n,lig=True,prox=[s],g=-1,v=min(f['v'],faixas[s]['v'])*(1 if abs(ang)<.5 else .62),peso=faixas[s]['peso']*(1 if abs(ang)<.5 else .5),ang=ang,h=f['h'],no=n));nl+=1
print('faixas',len(faixas)-nl,'ligações',nl,'sem saída',sum(1 for f in faixas if not f['prox']))
json.dump(dict(f=[dict(p=[[round(x,2),round(z,2)] for x,z in f['p']],prox=f['prox'],g=f['g'],v=f['v'],peso=f['peso'],lig=f['lig'],h=f['h'],a=f['a'],b=f['b'],n=len(no[f['b']])) for f in faixas],grupos=[[N[m][0::2] for m in gr] for gr in grupos],ref=ref),open('vias.json','w'))
