import pickle,json,gzip,struct,math
import numpy as np
T=pickle.load(open('tudo.pkl','rb'));K=50
A=[];cab={'listas':[]}
def poe(nome,a,tipo,mult=1):
    a=np.asarray(a,dtype=float).reshape(-1)*mult;inf=np.iinfo(tipo);b=np.round(a)
    if len(b) and (b.min()<inf.min or b.max()>inf.max): raise SystemExit(f'{nome}: {b.min()} {b.max()} não cabe em {tipo}')
    b=b.astype(tipo);A.append(b);cab['listas'].append([nome,{'uint8':'u1','int8':'i1','uint16':'u2','int16':'i2'}[tipo],len(b)])
F=T['Fz']
poe('fnv',F['nv'],'uint8');poe('fnt',F['nt'],'uint16');poe('ftipo',F['tipo'],'uint8');poe('fn',np.array(F['n']),'int8',127);poe('ftop',F['top'],'uint16',K);poe('flar',np.minimum(F['lar'],12),'uint8',20)
poe('fv',np.vstack(T['VX']),'int16',K);poe('fu',np.concatenate(T['UU']),'uint16',256);poe('fi',np.concatenate(T['IX']),'uint8')
P=np.array([p[:10] for p in T['PR']]);rgb=lambda c:[(c>>16)&255,(c>>8)&255,c&255]
poe('px',P[:,:2],'int16',K);poe('pw',P[:,2:4],'uint16',K);poe('pyaw',P[:,4],'int16',10000);poe('ph',P[:,5],'uint16',K);poe('pns',P[:,6],'uint8');poe('pnf',P[:,7],'uint16');poe('pe',P[:,8],'uint8');poe('pf',P[:,9],'uint8')
poe('pcor',[rgb(p[10])+rgb(p[11])+[p[12]] for p in T['PR']],'uint8')
S=np.array(T['SO']);poe('sx',S[:,:2],'int16',K);poe('sw',S[:,2:5],'uint16',K)
L=np.array([l[:6] for l in T['LG']]);poe('lx',L[:,:2],'int16',20);poe('lw',np.c_[L[:,2:4],L[:,5]],'uint16',20);poe('lyaw',L[:,4],'int16',10000);poe('lcor',[rgb(l[6])+[l[7]] for l in T['LG']],'uint8')
C=T['F'];poe('gc',[c for c,v,i in C],'uint8');poe('gnv',[len(v) for c,v,i in C],'uint8');poe('gnt',[len(i)//3 for c,v,i in C],'uint16');poe('gv',np.vstack([v for c,v,i in C]),'int16',K);poe('gi',np.concatenate([i for c,v,i in C]),'uint8')
poe('meio',[m[:4] for m in T['MEIO']],'int16',K)
J=np.array([l[:5] for l in T['LJ']]);poe('jx',J[:,:2],'int16',K);poe('jyaw',J[:,2],'int16',10000);poe('jw',J[:,3],'uint16',K);poe('js',J[:,4],'uint8')
def tapa(g):
    for x,y,z,gi,w,q in [[-2.6,17.2,-31.5,7,15.6,0],[-2.6,28.4,-31.5,7,15.6,3],[34.9,12.4,-16.7,-44,8.6,1],[34.9,19.4,-16.7,-44,8.6,2],[33.6,20.5,-38,-102,15,5],[37.3,20.5,-58,-102,15,4],[-38.1,19.5,13.4,130,12.4,2],[-37.2,19.5,34.6,79,18,6],[-47.2,17.6,-25.3,6,19,1],[91.8,30,-21.7,-90,19,0],[50.7,20.5,-82,-12,13,7]]:
        if math.hypot(g[2]-x,g[4]-z)<w/2+g[6]/2 and abs(g[3]-y)<w/3.2+g[7]/2+.3 and g[0]!=3 and g[0]!=4: return True
    return False
T['SG']=[g for g in T['SG'] if not tapa(g)];print('placas',len(T['SG']))
G=np.array(T['SG']);poe('ac',G[:,:2],'uint8');poe('ax',G[:,2:5],'int16',K);poe('ayaw',G[:,5],'int16',10000);poe('aw',G[:,6:8],'uint16',100)
O=np.array(T['OB']);poe('ok',O[:,:2],'uint8');poe('oyaw',O[:,2],'uint16',10000);poe('ox',O[:,3:5],'int16',K);poe('os',np.clip(O[:,5],0,4),'uint8',50)
poe('fio',T['FI'],'int16',K)
V=T['V']['f'];poe('vnp',[len(f['p']) for f in V],'uint8');poe('vp',[q for f in V for q in f['p']],'int16',40);poe('vnx',[len(f['prox']) for f in V],'uint8');poe('vprox',[x for f in V for x in f['prox']],'uint16');poe('vg',[f['g'] for f in V],'int8');poe('vv',[f['v'] for f in V],'uint8',10);poe('vpeso',[f['peso'] for f in V],'uint8',40);poe('vlig',[int(f['lig']) for f in V],'uint8')
nos={};poe('vno',[nos.setdefault(f['b'],len(nos)) for f in V],'uint16');poe('vgrau',[min(255,f['n']) for f in V],'uint8')
# os telões da travessia: [x, y do meio, z, giro, largura, quadro com que começa]
TELOES=[[-2.6,17.2,-31.5,7,15.6,0],[-2.6,28.4,-31.5,7,15.6,3],[34.9,12.4,-16.7,-44,8.6,1],[34.9,19.4,-16.7,-44,8.6,2],[33.6,20.5,-38,-102,15,5],[37.3,20.5,-58,-102,15,4],[-38.1,19.5,13.4,130,12.4,2],[-37.2,19.5,34.6,79,18,6],[-47.2,17.6,-25.3,6,19,1],[91.8,30,-21.7,-90,19,0],[50.7,20.5,-82,-12,13,7]]
cab['teloes']=TELOES
cab.update(k=K,gente=T['G'],maquinas=[[round(a,2),round(b,2),round(c,3),n] for a,b,c,n in T['VEND']],helipontos=[[round(v,2) for v in h] for h in T['H']],altos=json.load(open('altos.json')),passarelas=T['PA'],grupos=T['V']['grupos'],placas=json.load(open('placas.json')),trem=None)
h=json.dumps(cab,separators=(',',':'),ensure_ascii=False).encode();h+=b' '*((4-len(h)%4)%4)
out=bytearray(struct.pack('<I',len(h))+h)
for a in A:
    out+=a.astype(a.dtype.newbyteorder('<')).tobytes()
    while len(out)%4: out+=b'\0'
z=gzip.compress(bytes(out),9);import os
D='/home/claude/earthtojake/swingverse/art/places/';open(D+'shibuya.bin','wb').write(z);print('cru',len(out),'gz',len(z),'json',len(h))
