import pickle,json,gzip,struct,math,collections
import numpy as np
from base import *
K=12
F,S_=pickle.load(open('chao.pkl','rb'));B=pickle.load(open('lotes.pkl','rb'));MP=pickle.load(open('mapa.pkl','rb'));C=json.load(open('coisas.json'));M=json.load(open('marcas.json'))['m'];V=json.load(open('vias.json'));AR=pickle.load(open('areas.pkl','rb'))
A=[];cab={'listas':[]}
def poe(nome,a,tipo,mult=1):
    a=np.asarray(a,dtype=float).reshape(-1)*mult;inf=np.iinfo(tipo);b=np.round(a)
    if len(b) and (b.min()<inf.min or b.max()>inf.max):raise SystemExit(f'{nome}: {b.min()} {b.max()} não cabe em {tipo}')
    b=b.astype(tipo);A.append(b);cab['listas'].append([nome,{'uint8':'u1','int8':'i1','uint16':'u2','int16':'i2'}[tipo],len(b)])
rgb=lambda c:[(c>>16)&255,(c>>8)&255,c&255]
P=MP['P'];FC=[f for p in P for f in p['f']]
poe('fnv',[len(f['v']) for f in FC],'uint8');poe('fnt',[len(f['i'])//3 for f in FC],'uint16');poe('ftipo',[f['t'] for f in FC],'uint8');poe('fn',[f['n'] for f in FC],'int8',127);poe('ftop',[f['top'] for f in FC],'uint16',K);poe('flar',[3.1]*len(FC),'uint8',20)
poe('fv',[c for f in FC for v in f['v'] for c in v],'int16',K);poe('fu',[u for f in FC if 'u' in f for u in f['u']],'uint16',256);poe('fi',[i for f in FC for i in f['i']],'uint8')
poe('px',[[p['x'],p['z']] for p in P],'int16',K);poe('pw',[[p['w'],p['d']] for p in P],'uint16',K);poe('pyaw',[p['yaw'] for p in P],'int16',10000);poe('ph',[p['h'] for p in P],'uint16',K);poe('pns',[len(p['s']) for p in P],'uint8');poe('pnf',[len(p['f']) for p in P],'uint16');poe('pf',[p['fill']*255 for p in P],'uint8')
poe('pcor',[rgb(p['cor'])+rgb([0xa3a5a4,0x9a9c9b,0xb0aea6,0xb0705a][i%4])+[(i*37)%256] for i,p in enumerate(P)],'uint8')
SO=[s for p in P for s in p['s']];poe('sx',[s[:2] for s in SO],'int16',K);poe('sw',[[s[2],s[3],s[4]] for s in SO],'uint16',K)
# lotes de dentro, e o que se vê além
TP=['loja','deco','medio','torre','vidro','casa','galpao','vaga','fundo','posto'];ZN=['centro','norte','sul','oeste','leste']
L=[l for l in B['LT'] if not l[10]];poe('lt',[TP.index(l[5]) for l in L],'uint8');poe('lp',[l[:2] for l in L],'int16',K);poe('la',[math.atan2(math.sin(l[2]),math.cos(l[2])) for l in L],'int16',10000);poe('ld',[l[3:5] for l in L],'uint16',50);poe('lh',[l[6] for l in L],'uint16',50);poe('ls',[[(i*97+int(abs(l[0])*7))%256,l[7],ZN.index(l[8])+8*l[9]] for i,l in enumerate(L)],'uint8')
LG=[l for l in B['LT'] if l[10] and l[5] not in('vaga','fundo') and l[6]>0]
import random;random.seed(5);U=random.random;pick=lambda a:a[int(U()*len(a))]
far=[]
W1=[0xf1ece0,0xe8dcc4,0xdfe3e4,0xf4f1ea,0xd9c7ab,0xcfd6d2,0xe9cfb4,0xb9c4c9,0xead9d2];TEL=[0xb5532f,0xa8492a,0xc0603a,0x9c4a33]
for l in LG:
    t=l[5];casa=t=='casa';far.append([l[0],l[1],l[3]*(.8 if t in('torre','casa') else .96),l[4]*(.62 if t in('torre','casa') else .9),-l[2],max(3.2,l[6]),pick(TEL) if casa else pick(W1),7 if casa else {'loja':7,'deco':0,'medio':0,'torre':1,'vidro':2,'galpao':7,'posto':7}[t]])
# mais longe ainda: baixos, e torres em grupos (Bueno, Marista, Jardim Goiás)
for i in range(2600):
    a=U()*2*math.pi;q=1500+1850*U()**1.2;x,z=q*math.cos(a)*.92,-640+q*math.sin(a)*1.12
    if FORA[0]<x<FORA[2] and FORA[1]<z<FORA[3]:continue
    g=min(math.hypot(x+900,z-1900)/800,math.hypot(x-1500,z-1500)/600,math.hypot(x+1700,z-300)/500);tw=U()<(.55 if g<1 else .08)
    if tw:h=45+60*U();far.append([x,z,18,15,U()*3,h,pick(W1),pick([1,1,1,0,2])])
    else:far.append([x,z,18+22*U(),14+18*U(),U()*3,3.5+4*U(),pick(TEL+W1),7])
KL=7
poe('lx',[f[:2] for f in far],'int16',KL);poe('lw',[[f[2],f[3],f[5]] for f in far],'uint16',KL);poe('lyaw',[math.atan2(math.sin(f[4]),math.cos(f[4])) for f in far],'int16',10000);poe('lcor',[rgb(f[6])+[f[7]] for f in far],'uint8')
poe('gc',[c for c,v,i in F],'uint8');poe('gnv',[len(v) for c,v,i in F],'uint8');poe('gnt',[len(i)//3 for c,v,i in F],'uint16');poe('gv',np.vstack([v for c,v,i in F]),'int16',K);poe('gi',np.concatenate([i for c,v,i in F]),'uint8')
poe('meio',S_,'int16',K);poe('mt',[m[0] for m in M],'uint8');poe('mx',[m[1:5] for m in M],'int16',K);poe('mw',[m[5] for m in M],'uint8',50)
poe('at',[a[0] for a in C['arv']],'uint8');poe('ax',[a[1:3] for a in C['arv']],'int16',K);poe('as',[a[3] for a in C['arv']],'uint8',100)
Q=[p for f in C['postes'] for p in f];poe('tn',[len(f) for f in C['postes']],'uint8');poe('tx',[p[:2] for p in Q],'int16',K);poe('ta',[p[2] for p in Q],'int16',10000);poe('ts',[1 if p[3]>0 else 0 for p in Q],'uint8')
R=C['par'];poe('qx',[p[:2] for p in R],'int16',K);poe('qa',[p[2] for p in R],'int16',10000);poe('qk',[p[3] for p in R],'uint8')
G=C['gente'];poe('ga',[g[:2] for g in G],'int16',K);poe('gu',[math.atan2(g[3],g[2]) for g in G],'int16',10000);poe('gl',[[g[4],g[5]] for g in G],'uint16',50)
f_=V['f'];poe('vnp',[len(f['p']) for f in f_],'uint8');poe('vp',[q for f in f_ for q in f['p']],'int16',K);poe('vnx',[len(f['prox']) for f in f_],'uint8');poe('vprox',[x for f in f_ for x in f['prox']],'uint16');poe('vg',[f['g'] for f in f_],'int16');poe('vv',[f['v'] for f in f_],'uint8',10);poe('vpeso',[f['peso'] for f in f_],'uint8',40);poe('vlig',[int(f['lig']) for f in f_],'uint8');poe('vbus',[int(f['h']=='busway') for f in f_],'uint8')
nos={};poe('vno',[nos.setdefault(f['b'],len(nos)) for f in f_],'uint16');poe('vgrau',[min(255,f['n']) for f in f_],'uint8')
r1=lambda p:[round(v,1) for v in p]
def esp(e):
    q=e['p']
    if q.geom_type!='Polygon':q=max(q.geoms,key=lambda s:s.area)
    m=list(q.minimum_rotated_rectangle.exterior.coords);a,b=(m[0],m[1]) if math.dist(m[0],m[1])>math.dist(m[1],m[2]) else (m[1],m[2]);l,w=max(math.dist(m[0],m[1]),math.dist(m[1],m[2])),min(math.dist(m[0],m[1]),math.dist(m[1],m[2]));c=q.minimum_rotated_rectangle.centroid
    return dict(tipo=e['tipo'],n=e.get('n',''),x=round(c.x,1),z=round(c.y,1),l=round(l,1),w=round(w,1),yaw=round(math.atan2(-(b[1]-a[1]),b[0]-a[0]),4),p=[r1(p) for p in q.simplify(.3).exterior.coords[:-1]])
# as maiores rodas que cabem em cada lago, pros pedalinhos
from shapely import maximum_inscribed_circle
lag=[]
for q,n in AR['aguas']:
    if q.area<600 or q.centroid.x>JOGO[2]:continue
    c=maximum_inscribed_circle(q);lag.append(r1([c.coords[0][0],c.coords[0][1],c.length]))
# em que parede vai o nome: a mais comprida das que olham pra rua, ou pra praça
from shapely.geometry import Point,Polygon,LineString
from shapely.ops import unary_union
RUAS=unary_union([LineString(f['p']) for f in V['f'] if len(f['p'])>1])
def letreiro(p):
    q=p['q'];g=Polygon(q);best=None
    for a,b in zip(q,q[1:]):
        l=math.dist(a,b)
        if l<5:continue
        m=((a[0]+b[0])/2,(a[1]+b[1])/2);nx,nz=(b[1]-a[1])/l,-(b[0]-a[0])/l
        if g.contains(Point(m[0]+nx*.3,m[1]+nz*.3)):nx,nz=-nx,-nz
        if math.hypot(m[0],m[1]-60)<215 and p['n'] in('Palácio das Esmeraldas','Palácio Pedro Ludovico Teixeira','Museu Zoroastro Artiaga'):
            t=(0-m[0],60-m[1]);k=math.hypot(*t);v=(nx*t[0]+nz*t[1])/k
        else:
            d0=RUAS.distance(Point(m[0]+nx*2,m[1]+nz*2));v=1.2-min(1.2,d0/40)
            if g.buffer(-.1).intersects(LineString([(m[0]+nx,m[1]+nz),(m[0]+nx*18,m[1]+nz*18)])):v=0
        if v<=.3:continue
        s=min(l,30)*v
        if best is None or s>best[0]:best=(s,m,math.atan2(nx,nz),l)
    s,m,yaw,l=best or (0,(p['x'],p['z']),0,10);return [p['pl'],round(m[0],2),round(m[1],2),round(yaw,4),round(l,1),round(p['h'],1)]
# o gramado do estádio, onde ele é
CP=[]
for q,n in AR['campos']:
    if q.area<1500 or not(JOGO[0]<q.centroid.x<JOGO[2] and JOGO[1]<q.centroid.y<JOGO[3]):continue
    m=list(q.minimum_rotated_rectangle.exterior.coords);a,b=(m[0],m[1]) if math.dist(m[0],m[1])>math.dist(m[1],m[2]) else (m[1],m[2]);c=q.minimum_rotated_rectangle.centroid;l=max(math.dist(m[0],m[1]),math.dist(m[1],m[2]));w=min(math.dist(m[0],m[1]),math.dist(m[1],m[2]));CP.append([round(c.x,1),round(c.y,1),round(l,1),round(w,1),round(math.atan2(b[0]-a[0],b[1]-a[1]),4)])
print('campos',CP)
cab.update(campos=CP,feira=C['feira'],bancos=C['bancos'],carrinhos=C['carr']);cab.update(k=K,kl=KL,kv=K,lugares=json.load(open('lugares.json')),nomes=C['nomes'],placas=C['pl'],paradas=C['stops'],luminarias=C['lum'],grupos=[[r1(p) for p in g] for g in V['grupos']],especiais=[esp(e) for e in MP['ESP']],letreiros=[letreiro(p) for p in P if p['pl']],lagos=lag,limites=JOGO)
h=json.dumps(cab,separators=(',',':'),ensure_ascii=False).encode();h+=b' '*((4-len(h)%4)%4)
out=bytearray(struct.pack('<I',len(h))+h)
for a in A:
    out+=a.astype(a.dtype.newbyteorder('<')).tobytes()
    while len(out)%4:out+=b'\0'
z=gzip.compress(bytes(out),9);open('../../../art/places/goiania.bin','wb').write(z);print('lotes',len(L),'longe',len(far),'cru',len(out),'gz',len(z),'json',len(h));print(cab['lagos']);print([(e['tipo'],e['x'],e['z'],e['l'],e['w'],e['yaw']) for e in cab['especiais']])
