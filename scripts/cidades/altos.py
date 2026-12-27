# O que passa por cima: o viaduto dos trens, a linha amarela, a via expressa e as passarelas.
import pickle,json,math
import numpy as np, shapely
from shapely.geometry import LineString,Point,Polygon
from shapely.prepared import prep
T=pickle.load(open('tudo.pkl','rb'));A=pickle.load(open('areas.pkl','rb'))
asf=prep(A['asf'].difference(A['cal'].buffer(-.1)))
def em(L,s): p=L.interpolate(s);return p.x,p.y
def lin(p): return LineString(p)
JR=[lin(p) for p in T['JR']];n=int(JR[1].length/9);V=[]
# do trilho de fora ao outro de fora, a cada 9 m
for i in range(n+1):
    u=i/n;q=[l.interpolate(u,normalized=True) for l in JR];a=JR[1].interpolate(u,normalized=True)
    # as quatro na mesma altura do caminho: a projeção de cada uma
    pts=[l.interpolate(l.project(a)) for l in JR];xs=np.array([[p.x,p.y] for p in pts])
    b=JR[1].interpolate(min(1,u+.002),normalized=True) if u<.99 else a;c=JR[1].interpolate(max(0,u-.002),normalized=True) if u>.01 else a
    d=np.array([b.x-c.x,b.y-c.y]);d/=np.linalg.norm(d);nrm=np.array([-d[1],d[0]]);o=(xs-xs[1])@nrm;m=(o.min()+o.max())/2;hw=(o.max()-o.min())/2+3.0;cen=xs[1]+nrm*m
    ab=sum(asf.contains(Point(*(cen+nrm*f*hw))) for f in (-.8,-.4,0,.4,.8))
    V.append([round(float(cen[0]),2),round(float(cen[1]),2),round(float(hw),2),1 if ab>=2 else 0])
# uma rua por baixo abre também o pedaço de cada lado
ab=[v[3] for v in V]
for i in range(len(V)): V[i][3]=1 if any(ab[max(0,i-1):i+2]) else 0
print('viaduto',len(V),'abertos',sum(v[3] for v in V),V[0],V[-1],'larg',min(v[2] for v in V),max(v[2] for v in V))
tb=open('/home/claude/fontes/gp/tiles/shibuya/terrain.bin','rb').read();TX0,TZ0,TS,TW,TH=-1172.62,-1721.99,5,680,555
terr=np.frombuffer(tb,dtype='<f4')[-TW*TH:].reshape(TH,TW)
def chao(x,z):
    fx=min(max((x-TX0)/TS,0),TW-1.001);fz=min(max((z-TZ0)/TS,0),TH-1.001);i,j=int(fx),int(fz);a,b=fx-i,fz-j
    return (terr[j,i]*(1-a)+terr[j,i+1]*a)*(1-b)+(terr[j+1,i]*(1-a)+terr[j+1,i+1]*a)*b
TR=json.load(open('/home/claude/fontes/gp/tiles/shibuya/rails.json'))
seg=[[(p[i],p[i+1],p[i+2]) for i in range(0,len(p),3)] for p in (r['pts'] for r in TR if r['name']=='東京メトロ銀座線')]
def cadeia(ini,fim_x):
    at=ini;out=[];us=set()
    while True:
        b=None
        for k,q in enumerate(seg):
            if k in us: continue
            for w in (q,q[::-1]):
                d=math.hypot(w[0][0]-at[0],w[0][2]-at[1])
                if d<2 and (b is None or d<b[0]): b=(d,k,w)
        if not b: break
        us.add(b[1]);out+=b[2][(1 if out else 0):];at=(out[-1][0],out[-1][2])
        if at[0]>fim_x: break
    return out
G=[]
for ini in ((-34.97,100.37),(-35.5,97.48)):
    c=cadeia(ini,370);L=LineString([(p[0],p[2]) for p in c]);print('ginza',len(c),c[0],c[-1],round(L.length))
    cum=[0]
    for a,b in zip(c,c[1:]): cum.append(cum[-1]+math.hypot(b[0]-a[0],b[2]-a[2]))
    m=int(cum[-1]/8);pts=[]
    for i in range(m+1):
        s=cum[-1]*i/m;y=float(np.interp(s,cum,[p[1] for p in c]));x,z=em(L,min(s,L.length));pts.append([x,y-16.2,z])
    y=np.array([p[1] for p in pts]);y=np.clip(y,12.5,19.5);G.append([[round(p[0],2),round(float(v),2),round(p[2],2)] for p,v in zip(pts,y)])
print('alturas',[p[1] for p in G[0]][::6])
# via expressa: encadeia os principais
E=T['EX'];por={}
for e in E: por.setdefault(e['a'],[]).append(e)
def corre(a,ate):
    out=[];n=a
    while n!=ate:
        es=[e for e in por.get(n,[]) if e['h']=='motorway'];
        if not es: break
        e=es[0];out+=e['p'][(1 if out else 0):];n=e['b']
    return out
X=[]
for a,b in ((2528,1266),(1331,2530)):
    p=corre(a,b);L=LineString([(q[0],q[2]) for q in p]);k=int(L.length/12);pts=[]
    for i in range(k+1):
        x,z=em(L,L.length*i/k)
        if -760<x<760 and -700<z<700: pts.append([round(x,2),15.5 if x<590 else round(float(np.interp(x,[598,694],[15.5,7.7])),2),round(z,2)])
    X.append(dict(p=pts,w=8.6,n=2));print('expressa',len(pts),pts[0],pts[-1])
RA=[]
for e in E:
    if e['h']!='motorway_link': continue
    p=e['p']
    if all(-700<q[0]<700 and -700<q[2]<600 for q in p): RA.append(dict(p=p,w=5.2))
print('rampas',len(RA))
json.dump(dict(viaduto=V,ginza=G,expressa=X,rampas=RA,trilhos=[[[round(x,2),round(z,2)] for x,z in p] for p in T['JR']]),open('altos.json','w'))
