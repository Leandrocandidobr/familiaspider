# O chão de Shibuya: ruas, calçadas, faixas, praças, verde; juntos, limpos e cortados em ladrilhos.
import json,math,collections,pickle,time
import numpy as np, shapely
from shapely.geometry import Polygon,box,MultiPolygon,LineString
from shapely.ops import unary_union
from shapely.prepared import prep
import mapbox_earcut as ec
D=json.load(open('cru.json'));t0=time.time()
LIM=box(-640,-640,640,560)
def anel(r): return [(r[i],r[i+1]) for i in range(0,len(r),2)]
g=collections.defaultdict(list)
for k,c,p in D['a']:
    try:
        q=Polygon(anel(p[0]),[anel(h) for h in p[1:] if len(h)>=6])
        if not q.is_valid: q=q.buffer(0)
        if q.area>.01: g[k].append(q)
    except Exception: pass
U=lambda ks,b=.03:unary_union([q.buffer(b,join_style=2) for k in ks for q in g[k]]).buffer(-b,join_style=2).intersection(LIM)
ROAD,CARR,SIDE,ISLA,OTHER,PARK,WOOD,WATER,PITCH,WHITE,YELL,PATH,STEP,PARKG,TACT,POOL,PLAZA=range(17)
asf=U([ROAD,CARR,OTHER,PARKG]);cal=U([SIDE,PLAZA,PATH,STEP]);ilha=U([ISLA]);verde=U([PARK,WOOD]);agua=U([WATER,POOL]);quadra=U([PITCH]);tatil=U([TACT],.02)
print('uniões',time.time()-t0)
cal=cal.difference(agua).buffer(.12,join_style=2).buffer(-.24,join_style=2).buffer(.12,join_style=2).simplify(.10)
ilha=ilha.difference(cal).buffer(-.05).buffer(.05,join_style=2).simplify(.10)
asf=asf.union(cal.buffer(.2)).union(ilha).simplify(.15)
verde=verde.difference(asf).simplify(.2);quadra=quadra.simplify(.2);agua=agua.simplify(.2);tatil=tatil.simplify(.05)
def partes(x):
    if x.is_empty: return []
    if x.geom_type=='Polygon': return [x]
    return [q for q in x.geoms if q.geom_type=='Polygon' and q.area>.15] if hasattr(x,'geoms') else []
def ladrilha(geo,L):
    out=[]
    for q in partes(geo):
        x0,z0,x1,z1=q.bounds
        if max(x1-x0,z1-z0)<=L*1.2: out.append(q);continue
        pq=prep(q)
        for i in range(math.floor(x0/L),math.floor(x1/L)+1):
            for j in range(math.floor(z0/L),math.floor(z1/L)+1):
                b=box(i*L,j*L,(i+1)*L,(j+1)*L)
                if pq.intersects(b): out+=partes(q.intersection(b) if not pq.contains(b) else b)
    return out
F=[]  # (camada, pontos, triângulos)
def tri(camada,q):
    rs=[np.array(q.exterior.coords)[:-1]]+[np.array(h.coords)[:-1] for h in q.interiors if Polygon(h).area>.3]
    v=np.vstack(rs);ends=np.cumsum([len(r) for r in rs]).astype(np.uint32)
    if len(v)>250:
        # grande demais: corta no meio
        x0,z0,x1,z1=q.bounds
        A,B=(box(x0-1,z0-1,(x0+x1)/2,z1+1),box((x0+x1)/2,z0-1,x1+1,z1+1)) if x1-x0>z1-z0 else (box(x0-1,z0-1,x1+1,(z0+z1)/2),box(x0-1,(z0+z1)/2,x1+1,z1+1))
        for c in (A,B):
            for s in partes(q.intersection(c)): tri(camada,s)
        return
    i=ec.triangulate_float64(v,ends)
    if len(i): F.append((camada,v,i))
for c,geo,L in [(0,asf,48),(1,cal,48),(2,ilha,48),(3,verde,48),(4,agua,60),(5,quadra,60),(6,tatil,60)]:
    n=len(F);ps=ladrilha(geo,L);[tri(c,q) for q in ps];print('camada',c,'pedaços',len(F)-n,'tri',sum(len(f[2])//3 for f in F[n:]),time.time()-t0)
# As pinturas do chão: cada uma um quadrilátero, se der
def marcas(k,camada):
    n=0;tot=0
    m=unary_union([q.buffer(.015,join_style=2) for q in g[k]]).buffer(-.015,join_style=2)
    for q in partes(m):
        q=q.simplify(.04)
        if q.area<.12 or not LIM.contains(q.centroid): continue
        # grossas o bastante pra se ver
        r=q.minimum_rotated_rectangle;c=list(r.exterior.coords);w=min(math.dist(c[0],c[1]),math.dist(c[1],c[2]))
        if w<.09: continue
        if q.area/r.area>.9 and max(math.dist(c[0],c[1]),math.dist(c[1],c[2]))<40: q=r
        n+=1
        for p in (ladrilha(q,60) if len(q.exterior.coords)>40 else [q]): tri(camada,p)
    return n
for k,c in ((WHITE,7),(YELL,8)):
    n0=len(F);n=marcas(k,c);print('marcas',c,n,'tri',sum(len(f[2])//3 for f in F[n0:]),time.time()-t0)
# O meio-fio: a borda da calçada que dá pro asfalto
from shapely.strtree import STRtree
import pickle as pk
S=[]
pa=prep(asf)
soc=cal.union(ilha);ps=prep(soc)
for q in partes(cal)+partes(ilha):
    for r in [q.exterior,*q.interiors]:
        c=list(r.coords)
        for (a,b),(e,f) in zip(c,c[1:]):
            l=math.hypot(e-a,f-b)
            if l<.25: continue
            nx,nz=(f-b)/l,-(e-a)/l;mx,mz=(a+e)/2,(b+f)/2
            s=None
            for sg in (1,-1):
                p=shapely.Point(mx+nx*sg*.35,mz+nz*sg*.35)
                if not ps.contains(p) and pa.contains(p): s=sg;break
            if s is None: continue
            S.append((a,b,e,f,s) if s==1 else (e,f,a,b,1))
print('meio-fio',len(S),'m',sum(math.hypot(s[2]-s[0],s[3]-s[1]) for s in S),time.time()-t0)
print('total faces',len(F),'verts',sum(len(f[1]) for f in F),'tri',sum(len(f[2])//3 for f in F))
pickle.dump((F,S),open('chao.pkl','wb'));pickle.dump(dict(asf=asf,cal=cal,ilha=ilha,verde=verde,agua=agua),open('areas.pkl','wb'))
