# Faces de cada prédio: some a parede que ninguém vê, mede a que fica.
from predios import *
import shapely
def normal(p):
    n=np.zeros(3)
    for i in range(len(p)): n+=np.cross(p[i],p[(i+1)%len(p)])
    l=np.linalg.norm(n);return n/l if l>1e-9 else n, l/2
def faz(o,relat):
    out=[]
    for roof,rs in o.b['q']:
        r=[np.array(x).reshape(-1,3) for x in rs];r=[x for x in r if len(x)>=3]
        if not r: continue
        n,a=normal(r[0]);relat['area0']+=a
        if a<.12: relat['mini']+=1;continue
        for x in r: x[:,1]=np.maximum(x[:,1]-o.y0,-.1)
        if roof:
            out.append((1,r,n,a));relat['telhado']+=1;continue
        if abs(n[1])>.4: out.append((1,r,n,a));continue
        p=r[0];y1=p[:,1].max();y0=p[:,1].min()
        h=np.array([n[0],n[2]]);h/=max(1e-6,np.linalg.norm(h));t=np.array([-h[1],h[0]])
        s=p[:,0]*t[0]+p[:,2]*t[1];s0,s1=s.min(),s.max();base=p[0,0]*h[0]+p[0,2]*h[1]
        # escondida: encostada em vizinho pelo menos tão alto
        cob=0;tot=0
        for u in (.08,.3,.5,.7,.92):
            q=s0+(s1-s0)*u;x=t[0]*q+h[0]*base;z=t[1]*q+h[1]*base
            tapa=0
            for d in (.12,.45,.9):
                pt=Point(x+h[0]*d,z+h[1]*d)
                for i in tree.query(pt):
                    v=dentro[i]
                    if v is o or not v.g.contains(pt): continue
                    tapa=max(tapa,altura(v,pt))
            tot+=1;cob+=tapa>=y1-.35
        if cob==tot: relat['escondida']+=1;relat['area_esc']+=a;continue
        relat['parede']+=1;out.append((0,r,n,a))
    return out
def altura(v,pt):
    # altura do vizinho naquele ponto, pelas caixas
    m=0;co,si=math.cos(v.ang),math.sin(v.ang)
    for x,z,w,d,h in v.s:
        dx,dz=pt.x-x,pt.y-z
        if abs(dx*co+dz*si)<=w/2+.3 and abs(-dx*si+dz*co)<=d/2+.3: m=max(m,h)
    return m
if __name__=='__main__':
    import pickle,time;t=time.time()
    for o in dentro: o.s,o.ang=solidos(o)
    print('caixas',sum(len(o.s) for o in dentro),time.time()-t)
    R=collections.Counter()
    for o in dentro: o.f=faz(o,R)
    print(dict(R),time.time()-t)
    v=sum(sum(len(x) for x in f[1]) for o in dentro for f in o.f);print('faces',sum(len(o.f) for o in dentro),'vértices',v)
    pickle.dump([(o.b['u'],o.b['s'],o.b['c'],o.h,o.x,o.z,o.y0,o.ang,o.s,o.f,o.g.area) for o in dentro],open('dentro.pkl','wb'))
