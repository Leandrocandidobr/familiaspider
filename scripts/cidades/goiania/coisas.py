# Árvores, postes, paradas, placas, carros parados e o caminho de quem anda a pé. -> coisas.json
import json,math,pickle,random,collections,time,zlib
import numpy as np, shapely
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely.strtree import STRtree
from base import *
t0=time.time();random.seed(7);U=random.random
A=pickle.load(open('areas.pkl','rb'));C=pickle.load(open('chao-areas.pkl','rb'));B=pickle.load(open('lotes.pkl','rb'));G=json.load(open('grafo.json'));M=json.load(open('marcas.json'))['m'];V=json.load(open('vias.json'));CZ=json.load(open('cruz.json'));LUG=json.load(open('lugares.json'))
J=box(*JOGO).buffer(30);RES=B['RES']
CARRO={'primary','secondary','tertiary','residential','living_street','unclassified','primary_link','secondary_link','tertiary_link'}
class Perto:
    def __init__(s,c=8):s.c=c;s.d=collections.defaultdict(list)
    def poe(s,x,z,r=0):s.d[int(x//s.c),int(z//s.c)].append((x,z,r))
    def livre(s,x,z,R):
        k=int(math.ceil((R+6)/s.c));a,b=int(x//s.c),int(z//s.c)
        for i in range(a-k,a+k+1):
            for j in range(b-k,b+k+1):
                for p,q,r in s.d.get((i,j),()):
                    if (p-x)**2+(q-z)**2<(R+r)**2:return False
        return True
ruim=Perto() # faixas de pedestre
for t,a,b,e,f,w in M:
    if t==4:
        for k in np.linspace(0,1,max(2,int(math.dist((a,b),(e,f))/3)+1)):ruim.poe(a+(e-a)*k,b+(f-b)*k)
        ruim.poe(a,b,2);ruim.poe(e,f,2)
for l in LUG:
    # nada na frente das portas da família
    c,s=math.cos(l['yaw']),math.sin(l['yaw'])
    for k in np.linspace(-.5,.5,5):ruim.poe(l['x']+k*l['w']*c+(l['d']/2+3.2)*s,l['z']-k*l['w']*s+(l['d']/2+3.2)*c,.6)
for x,z,r in ((1,-52,8),(0,30,10),(0,62,16),(-60,62,18),(0,100,6)):ruim.poe(x,z,r)
cal=prep(C['cal']);calp=C['cal']
ruas=prep(unary_union([LineString(f['p']).buffer(1.5) for f in V['f']]))
MP=unary_union([m['q'].buffer(1.5) for m in B['MAPA']]);pmap=prep(MP)
lotes=STRtree([Polygon([(x+a*w/2*math.cos(y)+b*p/2*math.sin(y),z-a*w/2*math.sin(y)+b*p/2*math.cos(y)) for a,b in ((-1,1),(1,1),(1,-1),(-1,-1))]) for x,z,y,w,p,*r in B['LT']])
# a feira, na praça da estação: barracas em ruas
feira=[];fp=C['feira'].buffer(-1.5)
for j,z in enumerate(np.arange(-1858,-1800,4.6)):
    if j%3==2:continue
    for i,x in enumerate(np.arange(-60,64,3.5)):
        if abs(x-1)<3.4 or not fp.contains(box(x-1.6,z-1.6,x+1.6,z+1.6)):continue
        feira.append([round(float(x),1),round(float(z),1),0 if j%3==0 else 1,int(U()*8)])
print('barracas',len(feira))
fz=C['feira'].buffer(3).bounds
for x in np.arange(fz[0],fz[2],5):
    for z in np.arange(fz[1],fz[3],5):
        if C['feira'].buffer(2).contains(Point(x,z)):ruim.poe(x,z,2)
for q,n in A['campos']:
    if q.area>1500:
        x0,z0,x1,z1=q.buffer(5).bounds
        for x in np.arange(x0,x1+1,6):
            for z in np.arange(z0,z1+1,6):
                if q.buffer(6).contains(Point(x,z)):ruim.poe(x,z,3)
# --- postes de concreto e a fiação; e as luminárias dos canteiros ---
E={}
for e in G['E']:
    if e['h'] in CARRO and not e['tunel'] and any(J.contains(Point(q)) for q in e['p']):E.setdefault(e['via'],[]).append(e)
postes=[];tudo=Perto()
dupla=lambda e:e['o'] and e['h'] in('primary','secondary') and e['l']>=2
for via,l in E.items():
    # os trechos de uma via, em fila
    p=list(l[0]['p'])
    for e in l[1:]:
        if math.dist(p[-1],e['p'][0])<.6:p+=e['p'][1:]
    e=l[0];L=LineString(p)
    if L.length<34 or e['h'].endswith('_link') or e['rot']:continue
    s=1 if zlib.crc32(str(via).encode())%2 or dupla(e) else -1;hw=e['w']/2;fila=[];tipo=0
    for t in np.arange(9,L.length-6,33 if e['h']!='residential' else 36):
        for dt in (0,4,-4,8,-8):
            q=L.interpolate(t+dt);r=L.interpolate(t+dt+.5);k=math.dist((q.x,q.y),(r.x,r.y)) or 1;ux,uz=(r.x-q.x)/k,(r.y-q.y)/k
            x,z=q.x-uz*s*(hw+.72),q.y+ux*s*(hw+.72)
            if J.contains(Point(x,z)) and cal.contains(Point(x,z)) and ruim.livre(x,z,2.2) and not ruas.contains(Point(x,z)) and tudo.livre(x,z,7):
                fila.append([round(x,2),round(z,2),round(math.atan2(ux,uz),3),s]);tudo.poe(x,z);break
        else:
            if fila:postes.append(fila);fila=[]
    if fila:postes.append(fila)
print('postes',sum(len(f) for f in postes),'filas',len(postes),time.time()-t0)
arv=[]
def planta(k,x,z,s,R=3.4):
    if not tudo.livre(x,z,R) or not ruim.livre(x,z,2.6):return False
    tudo.poe(x,z);arv.append([k,round(x,2),round(z,2),round(s*(.85+.35*U()),2)]);return True
# canteiros: palmeiras no meio, ipês dos lados; luminárias
lum=[]
for q in (C['grama'].geoms if hasattr(C['grama'],'geoms') else [C['grama']]):
    if q.geom_type!='Polygon' or q.area<30 or not q.intersects(J):continue
    c=list(q.minimum_rotated_rectangle.exterior.coords);a,b=(c[0],c[1]) if math.dist(c[0],c[1])>math.dist(c[1],c[2]) else (c[1],c[2]);l=math.dist(a,b);larg_=q.area/l;ux,uz=(b[0]-a[0])/l,(b[1]-a[1])/l;cx,cz=q.centroid.x,q.centroid.y;pq=prep(q.buffer(-.75));n=0
    for t in np.arange(-l/2+3,l/2-2,7.6):
        x,z=cx+ux*t,cz+uz*t
        # acha o meio da faixa ali
        cut=LineString([(x-uz*30,z+ux*30),(x+uz*30,z-ux*30)]).intersection(q)
        if cut.is_empty:continue
        g=max(cut.geoms,key=lambda k:k.length) if hasattr(cut,'geoms') else cut
        m=g.interpolate(.5,normalized=True);n+=1;w=g.length
        if n%5==3 and w>1.6 and tudo.livre(m.x,m.y,2.5):lum.append([round(m.x,2),round(m.y,2),round(math.atan2(ux,uz),3)]);tudo.poe(m.x,m.y);continue
        if w>8:
            for o in (-.27,.27):
                X,Z=m.x-uz*o*w+(U()-.5)*2+ux*(U()-.5)*3,m.y+ux*o*w+(U()-.5)*2+uz*(U()-.5)*3
                if pq.contains(Point(X,Z)):planta(1 if U()<.34 else 2 if U()<.5 else 0,X,Z,1.0)
            if n%2==0:planta(3,m.x,m.y,.95)
        elif w>1.9 and U()<.8 and pq.contains(m):planta(3 if n%3==0 else 1 if U()<.35 else 2 if U()<.45 else 0,m.x,m.y,.85)
print('canteiros',len(arv),'luminárias',len(lum),time.time()-t0)
# calçadas
def chance(x,z):
    if z>250:return .74
    if x<-520:return .72
    if z<-1040:return .40
    return .46
nc=0
for q in A['quadras']:
    if not q.intersects(J):continue
    r=q.buffer(-.95).simplify(.25)
    for g in (r.geoms if hasattr(r,'geoms') else [r]):
        if g.geom_type!='Polygon':continue
        L=g.exterior;t=4*U()
        while t<L.length:
            p=L.interpolate(t);x,z=p.x,p.y;t+=8+4.5*U()
            if not J.contains(p) or U()>chance(x,z):continue
            if not cal.contains(p) or not ruim.livre(x,z,4.5) or pmap.contains(p):continue
            # calçada larga o bastante e longe da parede
            if any(lotes.geometries[i].distance(p)<1.5 for i in lotes.query(p.buffer(1.5))):continue
            if planta(1 if U()<.24 else 2 if U()<.3 else 0,x,z,.74 if U()<.8 else .95,3.2):nc+=1
print('calçadas',nc,time.time()-t0)
# praças e parques
passeio=prep(C['passeio'].buffer(.8));agua=C['agua']
civ=max([q for q in A['quadras'] if q.contains(Point(0,60))],key=lambda q:q.area)
np0=len(arv)
for q in (C['verde'].geoms if hasattr(C['verde'],'geoms') else [C['verde']]):
    if q.geom_type!='Polygon' or q.area<60 or not q.intersects(J):continue
    pq=prep(q.buffer(-1.0));x0,z0,x1,z1=q.bounds;bur=q.centroid.x<-430 and -140<q.centroid.y<340;ec=civ.contains(q.representative_point());den=5.4 if bur else 8.2 if ec else 6.6;n=int(q.area/den**2*2.2)
    for _ in range(n):
        x,z=x0+(x1-x0)*U(),z0+(z1-z0)*U();p=Point(x,z)
        if not pq.contains(p) or not J.contains(p) or pmap.contains(p):continue
        if ec and abs(x)<66 and -6<z<112 and U()<.93:continue
        da=agua.distance(p) if bur else 99
        k=3 if da<9 and U()<.7 or bur and U()<.12 else 1 if U()<.12 else 2 if U()<.12 else 0
        planta(k,x,z,1.25 if bur and k==0 else 1.05,den*.72)
print('parques',len(arv)-np0,time.time()-t0)
# miolo das quadras: um pé de manga no quintal
n1=len(arv)
for x,z,y,w,p,t,h,ld,zn,ex,fo in B['LT']:
    if fo:continue
    if t=='casa' and U()<.62:
        c,s=math.cos(y),math.sin(y);X,Z=(.30*(1 if U()<.5 else -1))*w,-p/2+1.7;planta(0 if U()<.6 else 1 if U()<.4 else 2 if U()<.5 else 3,x+X*c+Z*s,z-X*s+Z*c,.62,2.2)
    elif t=='vaga' and U()<.5:planta(0,x-w*.3*math.cos(y),z+w*.3*math.sin(y),.8,2.5)
terra=C['terra'];pt=prep(terra.buffer(-2.5));idx=lotes
for q in A['quadras']:
    if not q.intersects(box(*JOGO)):continue
    x0,z0,x1,z1=q.bounds
    for _ in range(int(q.area/420)):
        x,z=x0+(x1-x0)*U(),z0+(z1-z0)*U();p=Point(x,z)
        if not pt.contains(p):continue
        if any(lotes.geometries[i].distance(p)<2.2 for i in lotes.query(p.buffer(2.2))) or pmap.contains(p):continue
        planta(0 if U()<.8 else 2,x,z,.85,4)
print('quintais',len(arv)-n1,'árvores',len(arv),time.time()-t0)
# --- por onde se anda: no meio da calçada, em retas ---
gente=[]
for q in A['quadras']:
    if not q.intersects(box(*JOGO)):continue
    for g in [q.buffer(-2.35)]:
        for h in (g.geoms if hasattr(g,'geoms') else [g]):
            if h.geom_type!='Polygon':continue
            c=list(h.simplify(.5).exterior.coords)
            for a,b in zip(c,c[1:]):
                l=math.dist(a,b)
                if l<11:continue
                ux,uz=(b[0]-a[0])/l,(b[1]-a[1])/l;ini=None
                for t in np.arange(0,l+1,1.5):
                    p=Point(a[0]+ux*min(t,l),a[1]+uz*min(t,l));ok=t<=l and cal.contains(p) and not pmap.contains(p) and box(*JOGO).contains(p)
                    if ok and ini is None:ini=t
                    if not ok and ini is not None:
                        if t-1.5-ini>10:gente.append([round(a[0]+ux*ini,2),round(a[1]+uz*ini,2),round(ux,4),round(uz,4),round(t-1.5-ini,1),.75])
                        ini=None
for e in G['E']:
    if e['h'] not in('footway','pedestrian','path') or len(e['p'])<2:continue
    c=list(LineString(e['p']).simplify(.6).coords)
    for a,b in zip(c,c[1:]):
        l=math.dist(a,b);m=Point((a[0]+b[0])/2,(a[1]+b[1])/2)
        if l>10 and box(*JOGO).contains(m) and cal.contains(m):gente.append([round(a[0],2),round(a[1],2),round((b[0]-a[0])/l,4),round((b[1]-a[1])/l,4),round(l,1),1.1 if e['h']=='pedestrian' else .5])
print('caminhos',len(gente),'m',round(sum(g[4] for g in gente)),time.time()-t0)
# --- carros parados ---
par=[]
for via,l in E.items():
    for e in l:
        if e['h'] not in('residential','tertiary','unclassified','living_street') and not(e['h']=='secondary' and not dupla(e)):continue
        L=LineString(e['p']);hw=e['w']/2
        if L.length<24:continue
        for s in (1,-1):
            t=9+3*U()
            while t<L.length-9:
                q=L.interpolate(t);r=L.interpolate(t+.5);k=math.dist((q.x,q.y),(r.x,r.y)) or 1;ux,uz=(r.x-q.x)/k,(r.y-q.y)/k;o=hw-1.08;x,z=q.x-uz*s*o,q.y+ux*s*o
                if U()<.36 and box(*JOGO).buffer(-6).contains(Point(x,z)) and ruim.livre(x,z,7.5):par.append([round(x,2),round(z,2),round(math.atan2(ux*(s if not e['o'] else 1),uz*(s if not e['o'] else 1)),3),int(U()*255)])
                t+=5.7+(6*U() if U()<.4 else 0)
print('parados',len(par))
# --- paradas de ônibus: nas ruas largas ---
stops=[];pst=Perto(40)
for via,l in E.items():
    for e in l:
        if e['h'] not in('primary','secondary','tertiary'):continue
        L=LineString(e['p'])
        if L.length<55:continue
        t=L.length*(.35+.3*U());q=L.interpolate(t);r=L.interpolate(t+.5);k=math.dist((q.x,q.y),(r.x,r.y)) or 1;ux,uz=(r.x-q.x)/k,(r.y-q.y)/k;s=1;o=e['w']/2+1.5;x,z=q.x-uz*s*o,q.y+ux*s*o
        P=Point(x,z)
        if not box(*JOGO).contains(P) or not cal.contains(P) or not pst.livre(x,z,170) or not tudo.livre(x,z,2.4) or not ruim.livre(x,z,5):continue
        if any(lotes.geometries[i].distance(P)<1.6 for i in lotes.query(P.buffer(1.6))):continue
        pst.poe(x,z);tudo.poe(x,z,2.4);stops.append([round(x,2),round(z,2),round(math.atan2(uz*s,-ux*s),3)])
print('paradas',len(stops))
arv=[a for a in arv if all(math.dist(a[1:3],s[:2])>3.4 for s in stops)] if len(stops)<400 else arv
# --- bancos nos canteiros largos e nos caminhos dos parques; carrinhos nas calçadas largas ---
bancos=[];carr=[]
for x,z,y in lum:
    for dt in (3.8,-3.8):
        X,Z=x+math.sin(y)*0+math.cos(y)*0+dt*math.sin(y),z+dt*math.cos(y)
        if C['grama'].distance(Point(X,Z))<.1 and abs(X)<30 and tudo.livre(X,Z,1.6):bancos.append([round(X,2),round(Z,2),round(y+(math.pi/2 if dt>0 else -math.pi/2),3)]);tudo.poe(X,Z)
for e in G['E']:
    if e['h'] not in('footway','pedestrian','path') or len(e['p'])<2:continue
    L=LineString(e['p'])
    if L.length<16 or not C['verde'].distance(L.centroid)<4:continue
    for t in np.arange(8,L.length-4,19):
        q=L.interpolate(t);r=L.interpolate(t+.5);k=math.dist((q.x,q.y),(r.x,r.y)) or 1;ux,uz=(r.x-q.x)/k,(r.y-q.y)/k;s=1 if U()<.5 else -1;X,Z=q.x-uz*s*2.3,q.y+ux*s*2.3
        if box(*JOGO).contains(Point(X,Z)) and tudo.livre(X,Z,1.7) and ruim.livre(X,Z,2) and not pmap.contains(Point(X,Z)):bancos.append([round(X,2),round(Z,2),round(math.atan2(uz*s,-ux*s),3)]);tudo.poe(X,Z)
for g in gente:
    if g[4]<24 or U()>.24:continue
    t=6+U()*(g[4]-12);X,Z=g[0]+g[2]*t,g[1]+g[3]*t;p=Point(X,Z)
    if abs(X)>640 or not -1960<Z<330:continue
    # encostado no meio-fio, de frente pra calçada
    best=None
    for s in (1,-1):
        x,z=X-g[3]*s*1.25,Z+g[2]*s*1.25
        if cal.contains(Point(x,z)) and not any(lotes.geometries[i].distance(Point(x,z))<2.6 for i in lotes.query(Point(x,z).buffer(2.6))) and tudo.livre(x,z,2.6) and ruim.livre(x,z,4):best=(x,z,math.atan2(g[3]*s,-g[2]*s));break
    if best:tudo.poe(best[0],best[1]);carr.append([round(best[0],2),round(best[1],2),round(best[2],3),int(U()*6)])
print('bancos',len(bancos),'carrinhos',len(carr))
# --- placas de rua nas esquinas ---
nomes=[];pl=[]
def nome(n):
    n=n.replace('Avenida','Av.').replace('Doutor','Dr.').replace('Praça Dr. Pedro Ludovico Teixeira','Praça Cívica')
    if n not in nomes:nomes.append(n)
    return nomes.index(n)
qs=STRtree(A['quadras'])
for (x,z),nm in CZ:
    ks=list(nm.items())
    if not box(*JOGO).contains(Point(x,z)):continue
    feito=0
    for i in range(len(ks)):
        for j in range(i+1,len(ks)):
            for a,wa in ks[i][1]:
                for b,wb in ks[j][1]:
                    sn=math.sin(b-a)
                    if abs(sn)<.5 or feito>=2:continue
                    # o canto entre os dois braços
                    d1,d2=(wa+1.0)/abs(sn),(wb+1.0)/abs(sn);X=x+math.cos(a)*d2+math.cos(b)*d1;Z=z+math.sin(a)*d2+math.sin(b)*d1
                    if not cal.contains(Point(X,Z)) or not tudo.livre(X,Z,1.2):continue
                    tudo.poe(X,Z);feito+=1;pl.append([round(X,2),round(Z,2),nome(ks[i][0]),round(math.atan2(math.cos(a),math.sin(a)),3),nome(ks[j][0]),round(math.atan2(math.cos(b),math.sin(b)),3)])
print('placas',len(pl),'nomes',len(nomes),nomes[:12])
print('total',time.time()-t0);print('tipos',collections.Counter(a[0] for a in arv))
json.dump(dict(feira=feira,bancos=bancos,carr=carr,arv=arv,postes=postes,lum=lum,gente=gente,par=par,stops=stops,pl=pl,nomes=nomes),open('coisas.json','w'))
