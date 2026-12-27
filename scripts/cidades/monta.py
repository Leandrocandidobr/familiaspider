# Junta tudo num arquivo só: shibuya.bin (cabeçalho em JSON e listas de números, gzip).
import json,pickle,math,random,collections,gzip,struct,sys
import numpy as np, shapely
from shapely.geometry import Polygon,Point,LineString,box
from shapely.strtree import STRtree
from shapely.prepared import prep
import mapbox_earcut as ec
from predios import dentro,fora,J,D
import struct as st
K=50
P=pickle.load(open('dentro.pkl','rb'));F,MEIO=pickle.load(open('chao.pkl','rb'));A=pickle.load(open('areas.pkl','rb'));V=json.load(open('vias.json'));G=json.load(open('gente.json'));PL=json.load(open('placas.json'))
tb=open('/home/claude/fontes/gp/tiles/shibuya/terrain.bin','rb').read();TX0,TZ0,TS,TW,TH=-1172.62,-1721.99,5,680,555
terr=np.frombuffer(tb,dtype='<f4');terr=terr[-TW*TH:].reshape(TH,TW);print('terreno',terr.min(),terr.max())
def chao(x,z):
    fx=min(max((x-TX0)/TS,0),TW-1.001);fz=min(max((z-TZ0)/TS,0),TH-1.001);i,j=int(fx),int(fz);a,b=fx-i,fz-j
    return (terr[j,i]*(1-a)+terr[j,i+1]*a)*(1-b)+(terr[j+1,i]*(1-a)+terr[j+1,i+1]*a)*b
rua=prep(A['asf'].union(A['cal'].buffer(.3)));anda=prep(A['cal'].buffer(.1))
rd=random.Random(5)
# ---- cores, como se veem ----
TELHA=[0xe9e6df,0xe4ddcc,0xd8c8ad,0xcdbfa6,0xd3d3cf,0xc2c4c4,0xf1efe8,0xb79c82,0xa07d62,0xd9bdaf,0xbfcad0,0xe6d9c0,0x8f9498,0xdfe4e2,0xc9b28f,0xb5654a]
VIDRO=[0x9fb6c4,0x8aa3b4,0xb4c4cc,0x7d96a8,0xa8bcb8,0xc4ced2]
CASA=[0xf1ece0,0xe8dfcc,0xdcd6c8,0xcfd4d2,0xe9d8c0,0xb8a48c,0xf4f1ea,0xa9aaa6,0xd8c4b0]
LOJA=[0xf4f1ea,0xd9d9d6,0x5b5f66,0x3a3d44,0xc9a06a,0xb5533a,0xe8e2d2,0x8a9aa4,0xd2b49a,0x44606e]
LOJAO=[0xf1efe8,0xe4e0d6,0xd8d4ca,0xcfd3d4,0xe9ddc8]
TETO=[0xa3a5a4,0x8f9293,0xb9b7b0,0x8aa394,0x7f9a8c,0xc4c2ba,0x9a9288,0xadb4b6]
PAL=[];
def cor(c):
    if c not in PAL: PAL.append(c)
    return PAL.index(c)
COM={401,402,403,404,413,414,461,415}
estilos=collections.Counter()
Fz=dict(nv=[],nt=[],tipo=[],n=[],top=[],lar=[]);VX=[];UU=[];IX=[];PR=[];SO=[];LJ=[];VEND=[];H_=[]
R=collections.Counter()
for idx,(u,s,c,h,x,z,y0,ang,sol,faces,area) in enumerate(P):
    if not sol: continue
    alto=max(q[4] for q in sol)
    if u in (411,): e=5
    elif u in (412,): e=1
    elif u in (414,413): e=1 if (alto>16 and rd.random()<.6) else 4 if alto>9 else 0
    elif u==401: e=2 if alto>70 else rd.choice([3,3,0,2] if alto>28 else [0,3,0])
    elif u==403: e=0
    elif u in (402,404): e=6 if area>1500 and alto<60 else 2 if alto>75 else rd.choice([4,4,4,0,3])
    elif u in (421,422,431): e=rd.choice([0,3])
    else: e=2 if alto>70 else 4 if (area<500 and alto>10 and rd.random()<.6) else 0 if alto>9 else 5
    if e==5 and alto>13: e=0
    pal={0:TELHA,1:TELHA,2:VIDRO,3:TELHA+VIDRO[:2],4:LOJA,5:CASA,6:LOJAO}[e];cw=rd.choice(pal)
    if c>>31&1: cw=c&0xffffff
    tetos=rd.choice(TETO);seed=rd.randrange(1,255);estilos[e]+=1
    andar=h/s if 1<=s<=80 and 2.6<=h/max(1,s)<=5 else {0:3.3,1:3.0,2:3.9,3:3.7,4:3.5,5:2.9,6:4.6}[e]
    fz0=len(Fz['nv']);com=u in COM
    lote_h=alto
    for roof,r,n,a in faces:
        if a<.3: continue
        pts=np.vstack(r);
        if np.abs(pts[:,[0,2]]).max()>650: continue
        # base dos triângulos no plano da face
        if roof:
            p2=pts[:,[0,2]];
        else:
            hx=np.array([n[0],n[2]]);hx/=max(1e-6,np.linalg.norm(hx));t=np.array([-hx[1],hx[0]]);p2=np.stack([pts[:,0]*t[0]+pts[:,2]*t[1],pts[:,1]],1)
        ends=np.cumsum([len(q) for q in r]).astype(np.uint32)
        if len(pts)>250: R['grande']+=1;continue
        i=ec.triangulate_float64(p2.astype(np.float64),ends)
        if not len(i): R['vazia']+=1;continue
        # sentido: o triângulo olha para onde a face olha
        a0,b0,c0=pts[i[0]],pts[i[1]],pts[i[2]];nn=np.cross(b0-a0,c0-a0)
        k=int(np.argmax([np.linalg.norm(np.cross(pts[i[q+1]]-pts[i[q]],pts[i[q+2]]-pts[i[q]])) for q in range(0,len(i),3)]))*3
        nn=np.cross(pts[i[k+1]]-pts[i[k]],pts[i[k+2]]-pts[i[k]])
        if np.dot(nn,n)<0: i=i.reshape(-1,3)[:,::-1].reshape(-1)
        tipo=16 if roof else e;top=lar=0;us=None
        if not roof:
            s0,s1=p2[:,0].min(),p2[:,0].max();L=s1-s0;y1=pts[:,1].max();yb=pts[:,1].min();top=y1
            mx,mz=0,0;meio=(s0+s1)/2;d=pts[0,0]*hx[0]+pts[0,2]*hx[1];mx=t[0]*meio+hx[0]*d;mz=t[1]*meio+hx[1]*d
            nota=False
            if yb<.6 and L>2.4: nota=sum(rua.contains(Point(mx+hx[0]*q,mz+hx[1]*q)) for q in (1.2,2.4,4))>=2
            if y1<alto-1 and yb>alto*.6 and L<9 or L<1.3: tipo=7   # caixa de cobertura: lisa
            bay={0:3.0,1:3.4,2:1.7,3:3.3,4:2.3,5:3.4,6:4.2,7:3}[tipo if tipo<8 else 0]*(.92+.16*seed/255);nb=max(1,round(L/bay));us=(p2[:,0]-s0)/max(.01,L)*nb
            if nota and com and tipo<7:
                tipo+=8
                # as lojas da rua
                nu=max(1,round(L/6.2));W=L/nu
                if y1>3.4 and W>2.2:
                    for q in range(nu):
                        if rd.random()<.18: continue
                        w0=s0+(q+.5)*W;LJ.append([t[0]*w0+hx[0]*d,t[1]*w0+hx[1]*d,math.atan2(hx[0],hx[1]),W,rd.randrange(256),u])
            elif nota and tipo==5: tipo=13
            if nota and L>5 and rd.random()<(.10 if com else .05):
                w0=s0+(.12+.76*rd.random())*L;VEND.append([t[0]*w0+hx[0]*(d+.42),t[1]*w0+hx[1]*(d+.42),math.atan2(hx[0],hx[1]),rd.randrange(1,3)])
            lar=andar
        Fz['nv'].append(len(pts));Fz['nt'].append(len(i)//3);Fz['tipo'].append(tipo);Fz['n'].append(n);Fz['top'].append(top);Fz['lar'].append(lar)
        VX.append(pts);IX.append(i)
        if us is not None: UU.append(us)
        # heliponto nos altos
        if roof and a>330 and pts[:,1].mean()>alto-9 and alto>60 and pts[:,1].ptp()<.4 if hasattr(pts[:,1],'ptp') else (roof and a>330 and pts[:,1].mean()>alto-9 and alto>60 and np.ptp(pts[:,1])<.4):
            q=Polygon(pts[:len(r[0]),[0,2]]);cc=q.representative_point();H_.append([cc.x,cc.y,float(pts[:,1].mean()),min(9,q.boundary.distance(cc))])
    # o lote, para quando ele cair
    if len(sol): 
        co,si=math.cos(-ang),math.sin(-ang)
        us_=[];
        for sx,sz,w,d,hh in sol:
            lx,lz=sx*co-sz*si,sx*si+sz*co;us_.append((lx-w/2,lx+w/2,lz-d/2,lz+d/2))
        us_=np.array(us_);l0,l1,m0,m1=us_[:,0].min(),us_[:,1].max(),us_[:,2].min(),us_[:,3].max();lx,lz=(l0+l1)/2,(m0+m1)/2;co,si=math.cos(ang),math.sin(ang)
        PR.append([lx*co-lz*si,lx*si+lz*co,l1-l0,m1-m0,ang,alto,len(sol),len(Fz['nv'])-fz0,e,min(255,int(255*area/max(1,(l1-l0)*(m1-m0)))),cw,tetos,seed])
        for q in sol: SO.append(q)
print('estilos',dict(estilos),'faces',len(Fz['nv']),'verts',sum(Fz['nv']),'tris',sum(Fz['nt']),'lojas',len(LJ),'máquinas',len(VEND),'H',len(H_),dict(R),'cores',len(PAL))
# ---- longe ----
LG=[]
for o in fora:
    d=max(J[0]-o.x,o.x-J[2],J[1]-o.z,o.z-J[3],0);a=o.g.area
    if not (d<80 and a>18 or o.h>15 and a>70 and d<520 or o.h>30 and a>150): continue
    q=o.g.minimum_rotated_rectangle;c=list(q.exterior.coords);w,dd=math.dist(c[0],c[1]),math.dist(c[1],c[2]);yaw=math.atan2(c[1][1]-c[0][1],c[1][0]-c[0][0]);k=math.sqrt(a/max(1,w*dd));cx,cz=q.centroid.x,q.centroid.y
    LG.append([cx,cz,w*k,dd*k,yaw,min(230,o.h),rd.choice(VIDRO if o.h>60 else TELHA),2 if o.h>60 else rd.choice([0,0,1,3]) if o.h>9 else 5])
print('longe',len(LG))
# ---- placas ----
tree=STRtree([o.g for o in dentro]);base={}
def predio(x,z):
    for i in tree.query(Point(x,z)):
        if dentro[i].g.contains(Point(x,z)): return dentro[i]
    return None
SG=[]  # [classe, id, x, y, z, yaw, w, h]
CL=dict(f61=0,f41=1,f25=2,p5=3,p3=4,ban=5,emp=6,car=7,tel=8,tit=9,led=10)
uso=collections.Counter()
def arte(cl):
    n=len(PL['m'][cl]);k=uso[cl];uso[cl]+=1;return (k*7+k//n)%n if n>1 else 0
tk=sorted([s for s in D['s'] if J[0]<s[2]<J[2] and J[1]<s[4]<J[3]],key=lambda s:(s[2]//40,s[4]//40,s[2]))
for stl,co,x,y,z,nx,nz,w,h,txt in tk:
    o=predio(x-nx*.8,z-nz*.8) or predio(x-nx*2,z-nz*2)
    if o is None: R['sem prédio']+=1;continue
    y-=o.y0;yaw=math.atan2(nx,nz);alto=max((q[4] for q in P[dentro.index(o)][8]),default=0)
    if stl==0:
        if y<3.9: continue   # as do térreo são as das lojas
        cl='f61' if w>4.6 else 'f41' if w>2.9 else 'f25';h=w/{'f61':6,'f41':4,'f25':2.5}[cl]
    elif stl==1: cl='p5' if h>2.6 else 'p3';w=.80 if cl=='p5' else .85;h=w*(5 if cl=='p5' else 3)
    elif stl==2: cl='tit';w=min(w,9);h=w/6
    elif stl in(3,4):
        cl='emp' if h>w*1.2 else 'led' if stl==4 else 'car'
        if cl=='emp': h=min(h,w*2.2);w=h/2.2
        else: h=w/1.6
        if math.hypot(x,z)>330 and cl=='led': cl='car'
    elif stl==5: cl='tel';h=w/2.2;
    else: cl='ban';h=min(h,w*6.5);w=h/6.5
    if y+h/2>alto+ (h+2.5 if stl==5 else .4) or y-h/2<2.4 and stl!=5: R['fora da parede']+=1;continue
    SG.append([CL[cl],arte('car' if cl=='led' else cl),x,y,z,yaw,w,h])
print('placas',collections.Counter(s[0] for s in SG),dict(R))
# ---- objetos ----
N={0:'arvore',1:'poste',2:'luz',4:'semaforo',6:'onibus',7:'banco',9:'correio',10:'telefone',11:'metro',12:'estatua',13:'bicis',15:'parado',16:'hidrante',20:'torii'}
OB=[];tel=prep(shapely.unary_union([o.g for o in dentro]))
for k,v,r,x,z,s in D['p']:
    if k not in N or not(J[0]<x<J[2] and J[1]<z<J[3]): continue
    if k in(0,1,2,15,7,13) and tel.contains(Point(x,z)): R['obj dentro']+=1;continue
    OB.append([k,v,r,x,z,s])
print('objetos',collections.Counter(N[o[0]] for o in OB))
FI=[w for w in D['w'] if J[0]<w[0]<J[2] and J[1]<w[1]<J[3]]
# ---- trilhos, via expressa, passarelas ----
T=json.load(open('/home/claude/fontes/gp/tiles/shibuya/rails.json'))
def cadeia(nome,ini):
    seg=[[(p[i],p[i+1],p[i+2]) for i in range(0,len(p),3)] for p in (r['pts'] for r in T if r['name']==nome)];out=None;at=ini
    usado=set()
    # o trecho que passa pelo começo pedido, dali para o sul
    k,j=min(((k,j) for k,q in enumerate(seg) for j in range(len(q))),key=lambda e:math.hypot(seg[e[0]][e[1]][0]-ini[0],seg[e[0]][e[1]][2]-ini[1]))
    a,b=seg[k][j:],seg[k][:j+1][::-1];out=a if a[-1][2]>b[-1][2] else b;usado.add(k);at=(out[-1][0],out[-1][2])
    while True:
        best=None
        for k,q in enumerate(seg):
            if k in usado: continue
            for w in (q,q[::-1]):
                d=math.hypot(w[0][0]-at[0],w[0][2]-at[1])
                if d<1.6 and (best is None or d<best[0]): best=(d,k,w)
        if not best: break
        usado.add(best[1]);out=(out or [])+best[2][(1 if out else 0):];at=(out[-1][0],out[-1][2])
    return out
linhas=[]
for nome,ini in (('山手線',(111.84,-596.03)),('山手線',(116.58,-598.52)),('山手貨物線',(120.1,-596.58)),('山手貨物線',(124.01,-595.97))):
    # o pedaço que passa por aqui, do norte ao sul: acha a ponta mais ao norte da cadeia
    c=cadeia(nome,ini);linhas.append(c);print(nome,len(c) if c else None,c[0] if c else None,c[-1] if c else None)
def corta(c,z0,z1): return [q for q in c if z0<=q[2]<=z1]
def reamostra(p,passo):
    L=LineString([(a[0],a[-1]) for a in p]);n=max(2,int(L.length/passo)+1);return [(L.interpolate(i/(n-1),normalized=True).x,L.interpolate(i/(n-1),normalized=True).y) for i in range(n)]
JR=[[ [round(x,2),round(z,2)] for x,z in reamostra(corta(c,-640,560),10)] for c in linhas if c]
R2=json.load(open('/home/claude/fontes/gp/tiles/shibuya/roads.json'));EX=[]
for e in R2['edges']:
    if not(e['highway'].startswith('motorway')): continue
    p=[(e['pts'][i],e['pts'][i+1],e['pts'][i+2]) for i in range(0,len(e['pts']),3)]
    if not any(-660<a[0]<660 and -660<a[2]<580 for a in p): continue
    EX.append(dict(a=e['a'],b=e['b'],h=e['highway'],l=e['lanes'] or 1,f=e['flyover'],p=[[round(a[0],2),round(float(a[1]-chao(a[0],a[2])),2),round(a[2],2)] for a in p]))
for e in EX: print(e['h'],e['a'],e['b'],e['l'],e['f'],len(e['p']),e['p'][0],e['p'][-1],'ymax',max(q[1] for q in e['p']))
S2=json.load(open('/home/claude/fontes/gp/tiles/shibuya/structures.json'));PA=[]
for f in S2['footbridges']:
    p=[(f['pts'][i],f['pts'][i+1],f['pts'][i+2]) for i in range(0,len(f['pts']),3)]
    if not all(J[0]<a[0]<J[2] and J[1]<a[2]<J[3] for a in p): continue
    q=[[round(a[0],2),round(float(a[1]-chao(a[0],a[2])),2),round(a[2],2)] for a in p]
    if max(a[1] for a in q)<1.2: continue
    PA.append(dict(p=q,w=f['width'],e=f['steps']))
print('passarelas',len(PA),'com escada',sum(1 for p in PA if p['e']))
pickle.dump(dict(Fz=Fz,VX=VX,UU=UU,IX=IX,PR=PR,SO=SO,LJ=LJ,VEND=VEND,H=H_,LG=LG,SG=SG,OB=OB,FI=FI,JR=JR,EX=EX,PA=PA,PAL=PAL,F=F,MEIO=MEIO,V=V,G=G,PL=PL),open('tudo.pkl','wb'))
