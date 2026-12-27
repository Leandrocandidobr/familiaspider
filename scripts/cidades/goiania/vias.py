# As faixas dos carros (mão direita), as ligações, os semáforos e as pinturas do chão. -> vias.json, marcas.json
import json,math,collections,zlib
import numpy as np, shapely, shapely.ops
from shapely.geometry import LineString,Point,box
from quadras_const import *
from base import *
G=json.load(open('grafo.json'));N=G['nos'];SIG=set(G['sinais'])
J=(JOGO[0]-45,JOGO[1]-45,JOGO[2]+45,JOGO[3]+45);dentro=lambda x,z:J[0]<x<J[2] and J[1]<z<J[3]
OK={'motorway':1,'primary':3,'secondary':2.4,'tertiary':1.5,'primary_link':.8,'secondary_link':.7,'tertiary_link':.7,'unclassified':.5,'residential':.55,'living_street':.2,'motorway_link':.5,'busway':1}
VEL={'motorway':12,'primary':9.8,'secondary':9.0,'tertiary':8.0,'primary_link':7,'secondary_link':7,'tertiary_link':7,'unclassified':5.6,'residential':6.2,'living_street':4.4,'motorway_link':8,'busway':10.5}
ar=[]
for e in G['E']:
    if e['h'] not in OK or e['tunel']:continue
    if not any(dentro(*q) for q in e['p']):continue
    w=e['w']
    if e['h'] in('residential','living_street') and setor_sul.contains(LineString(e['p']).centroid):w=min(w,7.2)
    ar.append(dict(a=str(e['a']),b=str(e['b']),p=[tuple(q) for q in e['p']],h=e['h'],o=e['o'],l=e['l'],n=e['n'],w=w,rot=e['rot']))
def grau():
    g=collections.defaultdict(list)
    for i,e in enumerate(ar):
        if e:g[e['a']].append(i);g[e['b']].append(i)
    return g
g=grau();mudou=True
while mudou:
    mudou=False
    for n,l in list(g.items()):
        if len(l)!=2 or n in SIG or l[0]==l[1]:continue
        i,j=l;x,y=ar[i],ar[j]
        if not x or not y or x['h']!=y['h'] or x['o']!=y['o'] or x['l']!=y['l'] or abs(x['w']-y['w'])>.1:continue
        if x['o']:
            if x['b']==n and y['a']==n:u,v=x,y
            elif y['b']==n and x['a']==n:u,v=y,x
            else:continue
            novo=dict(u,b=v['b'],p=u['p']+v['p'][1:])
        else:
            px=x['p'] if x['b']==n else x['p'][::-1];a=x['a'] if x['b']==n else x['b'];py=y['p'] if y['a']==n else y['p'][::-1];b=y['b'] if y['a']==n else y['a']
            novo=dict(x,a=a,b=b,p=px+py[1:])
        if novo['a']==novo['b']:continue
        k=len(ar);ar.append(novo);ar[i]=ar[j]=None
        for m in (novo['a'],novo['b']):g[m]=[q for q in g[m] if q not in (i,j)]+[k]
        g[n]=[];mudou=True
ar=[e for e in ar if e and LineString(e['p']).length>2]
larg=3.1
for e in ar:
    e['len']=LineString(e['p']).length;e['hw']=e['w']/2;n=e['l'] or 1;bus=e['h']=='busway'
    if e['o']:
        n=max(1,min(n,int((e['w']+.6)//larg)));sob=e['w']-n*larg
        # sobra: vagas à direita
        d=-min(1.1,max(0,sob/2-.2)) if not bus else 0
        e['off']=[(i-(n-1)/2)*larg+d for i in range(n)];e['off2']=[]
    else:
        m=max(1,n//2);m=max(1,min(m,int((e['hw']+.3)//larg)));e['off']=[larg*.52+i*larg for i in range(m)] if e['w']>6.4 else [max(1.3,e['hw']*.5)];e['off2']=list(e['off'])
no=collections.defaultdict(list)
for i,e in enumerate(ar):no[e['a']].append((i,0));no[e['b']].append((i,1))
# fica o que está ligado
vis={};comp=[]
for n in no:
    if n in vis:continue
    c=[];st=[n];vis[n]=len(comp)
    while st:
        m=st.pop();c.append(m)
        for i,_ in no[m]:
            for q in (ar[i]['a'],ar[i]['b']):
                if q not in vis:vis[q]=len(comp);st.append(q)
    comp.append(c)
big=max(range(len(comp)),key=lambda k:sum(ar[i]['len'] for n in comp[k] for i,_ in no[n]))
ar=[e for e in ar if vis[e['a']]==big]
no=collections.defaultdict(list)
for i,e in enumerate(ar):no[e['a']].append((i,0));no[e['b']].append((i,1))
print('trechos',len(ar),'nós',len(no),'km',round(sum(e['len'] for e in ar)/1000,1))
def sai_dir(i,f):
    p=ar[i]['p'] if f==0 else ar[i]['p'][::-1];x,z=p[0]
    for q in p[1:]:
        if math.dist(q,p[0])>4 or q==p[-1]:return math.atan2(q[1]-z,q[0]-x)
# quanto cada braço recua do centro do cruzamento, pra ficar fora das outras ruas
rec={};faixa={}
for n,l in no.items():
    car=[(i,f) for i,f in l if ar[i]['h']!='busway']
    for i,f in l:
        a=sai_dir(i,f);s=0
        if len(car)<=2 and ar[i]['h']!='busway' and len(l)<=2:rec[(i,f)]=.8;continue
        for j,g_ in l:
            if (j,g_)==(i,f):continue
            b=sai_dir(j,g_);sn=abs(math.sin(a-b));cs=math.cos(a-b)
            if sn>.34:s=max(s,(ar[j]['hw']+ar[i]['hw']*abs(cs))/sn)
            elif cs>0:s=max(s,ar[j]['hw']+3)
        rec[(i,f)]=min(20,max(1.0,s))
def desloca(p,o):
    c=list(LineString(p).simplify(.12).coords)
    if abs(o)<.01:return c
    out=[]
    for i,(x,z) in enumerate(c):
        ds=[]
        if i>0:ds.append((c[i][0]-c[i-1][0],c[i][1]-c[i-1][1]))
        if i<len(c)-1:ds.append((c[i+1][0]-c[i][0],c[i+1][1]-c[i][1]))
        nx=nz=0
        for dx,dz in ds:
            l=math.hypot(dx,dz) or 1;nx+=-dz/l;nz+=dx/l
        l=math.hypot(nx,nz) or 1;k=min(1.6,len(ds)/l) if len(ds)>1 else 1
        out.append((x+nx/l*o*k,z+nz/l*o*k))
    return out
def corta(p,a,b,minimo=2.5):
    L=LineString(p)
    if L.length<a+b+minimo:k=max(0,(L.length-minimo)/max(.01,a+b));a*=k;b*=k
    return list(shapely.ops.substring(L,a,max(a+.3,L.length-b)).coords)
# onde há faixa de pedestre: braço comprido que chega num cruzamento
zebra={}
for i,e in enumerate(ar):
    for f in (0,1):
        n=e['a'] if f==0 else e['b'];gr=len([1 for j,_ in no[n] if ar[j]['h']!='busway'])
        zebra[(i,f)]=gr>=3 and e['len']>rec[(i,0)]+rec[(i,1)]+16 and e['h']!='busway'
CORTE=lambda i,f:rec[(i,f)]+(5.0 if zebra[(i,f)] else 0)
# --- semáforos ---
grupos=[]
for n in [n for n in no if n in SIG]:
    for gr in grupos:
        if any(math.dist(N[n],N[m])<40 for m in gr):gr.append(n);break
    else:grupos.append([n])
sinais={};ref=[]
for gr in grupos:
    best=None
    for n in gr:
        for i,f in no[n]:
            e=ar[i];w=OK[e['h']]*e['hw']
            if best is None or w>best[0]:best=(w,sai_dir(i,f))
    ref.append(best[1] if best else 0)
    for n in gr:sinais[n]=len(ref)-1
print('semáforos',sum(len(q) for q in grupos),'cruzamentos',len(grupos))
faixas=[];sai=collections.defaultdict(list);chega=collections.defaultdict(list)
for i,e in enumerate(ar):
    for sent,offs in ((0,e['off']),(1,e['off2'])):
        p=e['p'] if sent==0 else e['p'][::-1];a,b=(e['a'],e['b']) if sent==0 else (e['b'],e['a'])
        for k,o in enumerate(offs):
            q=corta(desloca(p,o),CORTE(i,sent),CORTE(i,1-sent))
            f=dict(p=q,a=a,b=b,i=i,k=k,n=len(offs),o=o,v=VEL[e['h']],peso=OK[e['h']]*(1.5 if e['n'] in('Avenida Goiás','Avenida Araguaia','Avenida Tocantins') else 1),prox=[],h=e['h'],lig=False,dir0=(q[1][0]-q[0][0],q[1][1]-q[0][1]),dir1=(q[-1][0]-q[-2][0],q[-1][1]-q[-2][1]))
            f['g']=-1
            if b in sinais and not (a in sinais and sinais[a]==sinais[b] and e['len']<44):
                ang=math.atan2(f['dir1'][1],f['dir1'][0])-ref[sinais[b]];f['g']=sinais[b]*2+(0 if abs(math.cos(ang))>.7071 else 1)
            sai[a].append(len(faixas));chega[b].append(len(faixas));faixas.append(f)
U=lambda d:(d[0]/(math.hypot(*d) or 1),d[1]/(math.hypot(*d) or 1))
nl=0
for n in no:
    por=collections.defaultdict(list)
    for s in sai[n]:por[(faixas[s]['i'],faixas[s]['a']==ar[faixas[s]['i']]['a'])].append(s)
    for c in chega[n]:
        f=faixas[c];d=U(f['dir1']);ops=[];bus=f['h']=='busway'
        for (i,_),ss in por.items():
            if i==f['i']:continue
            hb=ar[i]['h']=='busway'
            t=U(faixas[ss[0]]['dir0']);cr=d[0]*t[1]-d[1]*t[0];dt=d[0]*t[0]+d[1]*t[1];ang=math.atan2(cr,dt)
            # o corredor é só dos ônibus, que só saem dele pra seguir em frente
            if hb!=bus:
                if not(bus and abs(ang)<.6):continue
            ops.append((ang,sorted(ss,key=lambda s:faixas[s]['o'])))
        if bus and any(faixas[ss[0]]['h']=='busway' for _,ss in ops):ops=[o for o in ops if faixas[o[1][0]]['h']=='busway']
        if not ops and not bus:
            vs=[s for (i,_),ss in por.items() if i==f['i'] for s in ss]
            if vs:ops=[(math.pi,vs)]
        minhas=sorted([x for x in chega[n] if faixas[x]['i']==f['i']],key=lambda s:faixas[s]['o']);pos=minhas.index(c);m=len(minhas)
        for ang,ss in ops:
            if abs(ang)>2.6 and len(ops)>1:continue
            if m>1:
                if ang>.6 and pos!=m-1:continue
                if ang<-.6 and pos!=0:continue
            s=ss[min(len(ss)-1,pos if abs(ang)<=.6 else (len(ss)-1 if ang>0 else 0))]
            a=np.array(f['p'][-1]);b=np.array(faixas[s]['p'][0]);D_=np.linalg.norm(b-a);d1=np.array(U(faixas[s]['dir0']));d0=np.array(d)
            h=D_*(.42 if abs(ang)<2.2 else .9)
            q=[tuple((1-t)**3*a+3*(1-t)**2*t*(a+d0*h)+3*(1-t)*t*t*(b-d1*h)+t**3*b) for t in np.linspace(0,1,3 if D_<2 or abs(ang)<.12 else 7)]
            if D_<.6:q=[tuple(a),tuple(b)]
            f['prox'].append(len(faixas));faixas.append(dict(p=q,a=n,b=n,lig=True,prox=[s],g=-1,v=min(f['v'],faixas[s]['v'])*(1 if abs(ang)<.5 else .62),peso=faixas[s]['peso']*(1 if abs(ang)<.5 else .5),ang=ang,h=f['h'],no=n));nl+=1
print('faixas',len(faixas)-nl,'ligações',nl,'sem saída',sum(1 for f in faixas if not f['prox']),'ônibus',sum(1 for f in faixas if f['h']=='busway'))
json.dump(dict(f=[dict(p=[[round(x,2),round(z,2)] for x,z in f['p']],prox=f['prox'],g=f['g'],v=f['v'],peso=f['peso'],lig=f['lig'],h=f['h'],a=f['a'],b=f['b'],n=len(no[f['b']])) for f in faixas],grupos=[[N[m] for m in gr] for gr in grupos],ref=ref),open('vias.json','w'))
# --- pinturas: [tipo, x0,z0,x1,z1, largura] ao longo; 0 branca cheia 1 branca tracejada 2 amarela dupla 3 amarela tracejada 4 zebra (atravessa) 5 retenção
M=[]
def tira(t,p,w):
    for a,b in zip(p,p[1:]):
        if math.dist(a,b)>.4:M.append([t,round(a[0],2),round(a[1],2),round(b[0],2),round(b[1],2),w])
for i,e in enumerate(ar):
    if e['h']=='busway':continue
    a,b=CORTE(i,0),CORTE(i,1)
    if e['len']>a+b+8:
        if e['o']:
            for k in range(len(e['off'])-1):tira(1,corta(desloca(e['p'],(e['off'][k]+e['off'][k+1])/2),a,b),.13)
        else:
            tp=2 if e['h'] in('primary','secondary') else 3
            if e['h'] in('primary','secondary','tertiary') or e['w']>8 and zlib.crc32(e['n'].encode())%3:tira(tp,corta(e['p'],a,b),.42 if tp==2 else .13)
            for k in range(len(e['off'])-1):
                for s in (1,-1):tira(1,corta(desloca(e['p'],s*(e['off'][k]+e['off'][k+1])/2),a,b),.13)
    for f in (0,1):
        if not zebra[(i,f)]:continue
        L=LineString(e['p'] if f==0 else e['p'][::-1]);d=rec[(i,f)]+2.2;q=L.interpolate(d);q2=L.interpolate(d+.5);ux,uz=U((q2.x-q.x,q2.y-q.y));w=e['w']/2-.25
        M.append([4,round(q.x-uz*w,2),round(q.y+ux*w,2),round(q.x+uz*w,2),round(q.y-ux*w,2),3.0])
        q=L.interpolate(d+2.5);offs=e['off'] if e['o'] else (e['off'] if f==1 else e['off2'])
        # a retenção só na metade de quem chega
        if e['o'] and f==0:continue
        if e['o']:lo,hi=-w,w
        else:lo,hi=(.15,w)
        # ao longo de quem CHEGA: direção contrária à saída
        vx,vz=-ux,-uz;M.append([5,round(q.x-vz*lo,2),round(q.y+vx*lo,2),round(q.x-vz*hi,2),round(q.y+vx*hi,2),.38])
print('marcas',len(M),collections.Counter(m[0] for m in M))
json.dump(dict(m=M),open('marcas.json','w'))
# cruzamentos, pras placas: nó, com os nomes e os recuos
C=[]
for n,l in no.items():
    nomes={}
    for i,f in l:
        e=ar[i]
        if e['h']=='busway' or not e['n']:continue
        nomes.setdefault(e['n'],[]).append((sai_dir(i,f),e['hw']))
    if len(nomes)>=2 and dentro(*N[n]):C.append([N[n],{k:v for k,v in nomes.items()}])
json.dump(C,open('cruz.json','w'));print('cruzamentos com nome',len(C),'nomes',len({k for c in C for k in c[1]}))
