# Prédios de Shibuya: casca, cor, jeito de fachada, sólidos.
import json,math,sys,random,collections
import numpy as np
from shapely.geometry import Polygon,Point,box,MultiPolygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
from shapely import affinity
import mapbox_earcut as ec

J=(-575,-575,575,495)
D=json.load(open('cru.json'))
def anel(r): return [(r[i],r[i+1]) for i in range(0,len(r),2)]
def poli(b):
    ps=[]
    for p in b['p']:
        try:
            q=Polygon(anel(p[0]),[anel(h) for h in p[1:] if len(h)>=6])
            if not q.is_valid: q=q.buffer(0)
            if q.area>.5: ps.append(q)
        except Exception: pass
    return unary_union(ps) if ps else None
class P: pass
todos=[]
for b in D['b']:
    g=poli(b)
    if g is None or g.is_empty: continue
    o=P();o.b=b;o.g=g;c=g.centroid;o.x,o.z=c.x,c.y;o.h=b['h'];o.y0=b['y'];o.dentro=J[0]<o.x<J[2] and J[1]<o.z<J[3] and len(b['q'])>0
    todos.append(o)
dentro=[o for o in todos if o.dentro];fora=[o for o in todos if not o.dentro]
print('dentro',len(dentro),'fora',len(fora))
tree=STRtree([o.g for o in dentro])

def dominante(g):
    # direção que mais pesa nas paredes, em 90 graus
    s=c=0
    for q in (g.geoms if isinstance(g,MultiPolygon) else [g]):
        pts=list(q.exterior.coords)
        for (a,b),(e,f) in zip(pts,pts[1:]):
            dx,dz=e-a,f-b;l=math.hypot(dx,dz)
            if l<.4: continue
            t=math.atan2(dz,dx)*4;c+=l*math.cos(t);s+=l*math.sin(t)
    return math.atan2(s,c)/4
def maior(m):
    # o maior retângulo cheio de uma grade de verdadeiros
    H,W=m.shape;h=np.zeros(W+1,int);best=(0,0,0,0,0)
    for i in range(H):
        h[:W]=np.where(m[i],h[:W]+1,0);st=[]
        for j in range(W+1):
            k=j
            while st and st[-1][1]>=h[j]:
                k,hh=st.pop();a=hh*(j-k)
                if a>best[0]: best=(a,i-hh+1,k,hh,j-k)
            st.append((k,h[j]))
    return best
def solidos(o):
    """caixas [x,z,w,d,h,yaw] de um prédio, pelas alturas dos telhados"""
    g=o.g;ang=dominante(g);R=affinity.rotate(g,-ang,origin=(0,0),use_radians=True);x0,z0,x1,z1=R.bounds
    W,H=x1-x0,z1-z0;r=max(.25,max(W,H)/150);nx,nz=max(1,int(math.ceil(W/r))),max(1,int(math.ceil(H/r)));rx,rz=W/nx,H/nz
    X=x0+(np.arange(nx)+.5)*rx;Z=z0+(np.arange(nz)+.5)*rz;XX,ZZ=np.meshgrid(X,Z)
    import shapely
    alt=np.zeros((nz,nx))
    tel=[]
    for roof,rs in o.b['q']:
        if not roof: continue
        a=rs[0];pts=[(a[i],a[i+2]) for i in range(0,len(a),3)];y=np.array(a[1::3])-o.y0
        if len(pts)<3: continue
        q=Polygon(pts,[[(h[i],h[i+2]) for i in range(0,len(h),3)] for h in rs[1:] if len(h)>=9])
        if not q.is_valid: q=q.buffer(0)
        if q.area<.4: continue
        tel.append((float(y.mean() if y.max()-y.min()<3 else np.median(y)),q))
    tel.sort(key=lambda t:t[0])
    for y,q in tel:
        q=affinity.rotate(q,-ang,origin=(0,0),use_radians=True);m=shapely.contains_xy(q,XX,ZZ);alt[m]=np.maximum(alt[m],y)
    fp=shapely.contains_xy(R,XX,ZZ)
    alt[fp&(alt<=.1)]=0
    # buracos sem telhado: toma o vizinho
    falta=fp&(alt<=0)
    if falta.any():
        v=np.median(alt[fp&(alt>0)]) if (fp&(alt>0)).any() else o.h
        alt[falta]=min(v,o.h)
    alt[~fp]=0
    cel=rx*rz;vals=np.sort(alt[alt>0]);
    if not len(vals): return [],ang
    # níveis: junta alturas próximas, esquece os pequenos
    niveis=[];cont=collections.Counter(np.round(alt[alt>0]*4)/4)
    hs=sorted(cont)
    grupo=[hs[0]]
    def fecha(gr):
        a=sum(cont[h] for h in gr);return [sum(h*cont[h] for h in gr)/a,a*cel,gr]
    gs=[]
    for h in hs[1:]:
        if h-grupo[0]<=1.2: grupo.append(h)
        else: gs.append(fecha(grupo));grupo=[h]
    gs.append(fecha(grupo))
    # um nível de pouca área cai para o de baixo (ou sobe, se for o primeiro)
    minimo=max(4.0,.03*g.area)
    while len(gs)>1:
        i=min(range(len(gs)),key=lambda i:gs[i][1])
        if gs[i][1]>=minimo and len(gs)<=6: break
        k=i-1 if i>0 else 1
        if i>0 and i<len(gs)-1 and gs[i+1][0]-gs[i][0]<gs[i][0]-gs[i-1][0]: k=i+1
        A,B=gs[k],gs[i];A[1]+=B[1];A[2]=A[2]+B[2]
        gs.pop(i)
    out=[];lista=sorted(gs,key=lambda q:q[0]);lim=[min(q[2]) for q in lista]
    co,si=math.cos(ang),math.sin(ang)
    for k,(h,a,_) in enumerate(lista):
        corte=(lista[k-1][0]+h)/2 if k else .05
        m=(alt>corte)
        tot=m.sum()*cel;resto=m.copy();n=0
        while n<(14 if g.area>900 else 7):
            A,i,j,hh,ww=maior(resto)
            if A*cel<max(2.2,.012*tot) : break
            n+=1;resto[i:i+hh,j:j+ww]=False
            u0,u1=x0+j*rx,x0+(j+ww)*rx;v0,v1=z0+i*rz,z0+(i+hh)*rz
            cx,cz=(u0+u1)/2,(v0+v1)/2
            out.append([cx*co-cz*si,cx*si+cz*co,u1-u0,v1-v0,h])
            if resto.sum()*cel<.05*tot: break
    # tira o que ficou dentro de outro mais alto
    keep=[]
    for i,s in enumerate(out):
        dentro_=False
        for j,t in enumerate(out):
            if i==j or t[4]<s[4]-.01 or (t[4]==s[4] and j>i): continue
            dx,dz=s[0]-t[0],s[1]-t[1];u,v=dx*co+dz*si,-dx*si+dz*co
            if abs(u)+s[2]/2<=t[2]/2+.05 and abs(v)+s[3]/2<=t[3]/2+.05: dentro_=True;break
        if not dentro_: keep.append(s)
    return keep,ang
if __name__=='__main__':
    ns=[];cob=[];import time;t=time.time()
    for o in dentro:
        o.s,o.ang=solidos(o);ns.append(len(o.s))
        u=unary_union([affinity.translate(affinity.rotate(box(-w/2,-d/2,w/2,d/2),o.ang,origin=(0,0),use_radians=True),x,z) for x,z,w,d,h in o.s]) if o.s else Polygon()
        cob.append((u.intersection(o.g).area/o.g.area,u.difference(o.g).area/o.g.area))
    print('tempo',time.time()-t,'caixas',sum(ns),'por prédio',np.percentile(ns,[10,50,90,99,100]));cob=np.array(cob);print('cobre',np.percentile(cob[:,0],[1,5,10,50]),'sobra',np.percentile(cob[:,1],[50,90,95,99]))
