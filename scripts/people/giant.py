# The stone giant's body, sculpted over the game's own skeleton (bind pose, metres).
import json,struct,numpy as np
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
J={k:np.array(v[1:]) for k,v in json.load(open('/tmp/jose.json'))['J'].items()}
ID={k:v[0] for k,v in json.load(open('/tmp/jose.json'))['J'].items()}
prims=[]   # (a,b,ra,rb,flat scale vec, bone tag)
def cone(a,b,ra,rb,tag,sq=(1,1,1)): prims.append((np.array(a,float),np.array(b,float),ra,rb,tag,np.array(sq,float)))
def ball(c,r,tag): # ellipsoid
    r=np.array(r,float); m=r.min(); prims.append((np.array(c,float),np.array(c,float),m,m,tag,m/r))
# trunk (tag None: spine by height)
T='trunk'
ball((0,1.02,-.005),(.150,.115,.125),T); ball((0,1.12,.0),(.138,.12,.118),T)
ball((0,1.24,.0),(.165,.13,.130),T); ball((0,1.35,-.02),(.235,.13,.160),T); ball((0,1.44,-.075),(.150,.085,.085),T)
for s in(1,-1):
    ball((s*.093,1.335,.085),(.122,.092,.078),T)            # chest
    ball((s*.165,1.29,-.03),(.092,.150,.112),T)              # lat
    cone((s*.02,1.50,-.03),(s*.165,1.435,-.02),.062,.070,'trap'+('l' if s>0 else 'r'))
    for k,y in enumerate((1.225,1.155,1.085)): ball((s*.040,y,.108-.012*k),(.044,.036,.034),T)  # abs
    ball((s*.115,1.13,.045),(.045,.085,.065),T)
    ball((s*.075,.945,-.075),(.085,.095,.085),T)             # seat
cone((0,1.42,-.01),(0,1.515,.005),.088,.072,'neck')
OFF={}
for k,s in(('l',1),('r',-1)):
    n=np.array([s*.707,.707,0])*.112
    sh,el,ha=J['upperarm_'+k]+n,J['lowerarm_'+k]+n*1.05,J['hand_'+k]+n*1.05
    d=el-sh; u=d/np.linalg.norm(d); f=ha-el; w=f/np.linalg.norm(f); nn=n/np.linalg.norm(n); z=np.array([0,0,1.])
    U,L,H='upperarm_'+k,'lowerarm_'+k,'hand_'+k
    ball(sh+u*.012-nn*.012,(.138,.128,.128),U)                              # shoulder
    cone(sh+u*.07,el-u*.02,.079,.066,U)
    cone(sh+u*.10+z*.040,el-u*.045+z*.040,.053,.046,U)                       # biceps
    cone(sh+u*.09-z*.046,el-u*.03-z*.036,.056,.044,U)                        # triceps
    cone(el,el+w*.03,.070,.080,L)
    cone(el+w*.075,ha-w*.02,.098,.088,L); cone(el+w*.06+nn*.030,el+w*.16+nn*.018,.055,.050,L)
    m1=J['middle_01_'+k]+n*1.05; palm=(ha+m1)/2
    cone(ha-w*.01,m1,.066,.066,H); cone(J['index_01_'+k]+n,J['pinky_01_'+k]+n,.040,.036,H)
    for fg,r in(('index',.031),('middle',.033),('ring',.031),('pinky',.028),('thumb',.034)):
        c=J['middle_01_'+k]
        P=[J[f'{fg}_0{i}_{k}'] for i in(1,2,3)]+[J[f'{fg}_end_{k}']]
        spread=(P[0]-c)*(1.0 if fg!='thumb' else .5)
        P=[p+n*1.05+spread for p in P]
        B=[f'{fg}_0{i}_{k}' for i in(1,2,3)]
        for i in range(3): cone(P[i],P[i+1],r*(1-.06*i),r*(.95-.06*i),B[i])
    hi,kn,an,bl=J['upperleg_'+k],J['lowerleg_'+k],J['foot_'+k],J['ball_'+k]
    o=np.array([s*.036,0,0]); hi,kn,an,bl=hi+o,kn+o,an+o,bl+o
    q=(kn-hi)/np.linalg.norm(kn-hi); c=(an-kn)/np.linalg.norm(an-kn); U,L,F='upperleg_'+k,'lowerleg_'+k,'foot_'+k
    cone(hi+q*.05,kn-q*.05,.124,.092,U)
    cone(hi+q*.14+[s*.022,0,.042],kn-q*.09+[s*.018,0,.032],.070,.052,U); cone(hi+q*.16+[-s*.025,0,.03],kn-q*.05+[-s*.03,0,.03],.058,.048,U)
    cone(hi+q*.12-z*.04,kn-q*.08-z*.026,.070,.050,U)
    ball(kn+z*.022,(.080,.074,.076),L)
    cone(kn+c*.05,an-c*.01,.088,.086,L); cone(kn+c*.07-z*.040,kn+c*.19-z*.028,.058,.046,L)
    cone(an+[0,-.01,0],bl+[0,.052,-.01],.078,.070,F); cone(an+[0,-.055,-.022],bl+[0,.035,0],.050,.050,F)
    for i in range(4): ball(bl+[s*(-.040+.028*i),.036,.060-.008*abs(i-1)],(.027,.034,.042),'ball_'+k)
H=.0118
lo=np.array([-.88,.03,-.30]);hi=np.array([.88,1.62,.36]);N=np.ceil((hi-lo)/H).astype(int)
ax=[lo[i]+H*np.arange(N[i]) for i in range(3)]
G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype(np.float32)
def sd(p,a,b,ra,rb,sq):
    q=(p-a)*sq; e=(b-a)*sq; L=(e@e); t=np.clip((q@e)/L,0,1) if L>1e-9 else np.zeros(p.shape[:-1])
    return np.linalg.norm(q-t[...,None]*e,axis=-1)-(ra+(rb-ra)*t)
K=.0135
acc=np.zeros(G.shape[:3],np.float64)
for a,b,ra,rb,tag,sq in prims:
    m=np.minimum(a,b)-.24;M=np.maximum(a,b)+.24
    i0=np.maximum(0,((m-lo)/H).astype(int));i1=np.minimum(N,((M-lo)/H).astype(int)+1)
    s=tuple(slice(i0[i],i1[i]) for i in range(3))
    k=K if not any(x in tag for x in('_01_','_02_','_03_')) else .006
    acc[s]+=np.exp(-np.clip(sd(G[s],a,b,ra,rb,sq),-.2,.3)/k*1.0)**(k/K if k!=K else 1)
F=-K*np.log(acc+1e-12)
V,T3,_,_=marching_cubes(F,0,spacing=(H,H,H)); V+=lo
T3=T3[:,::-1]
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
E=np.concatenate([T3[:,[0,1]],T3[:,[1,2]]]);n=len(V)
nc,lab=connected_components(coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(n,n)),directed=False)
print('verts',n,'tris',len(T3),'parts',np.sort(np.bincount(lab))[::-1][:4])
def normals(V):
    f=np.cross(V[T3[:,1]]-V[T3[:,0]],V[T3[:,2]]-V[T3[:,0]]);N_=np.zeros_like(V)
    for i in range(3): np.add.at(N_,T3[:,i],f)
    return N_/np.maximum(1e-9,np.linalg.norm(N_,axis=1))[:,None]
Nn=normals(V)
c0=V[T3].mean(1);print('outward',np.mean(np.einsum('ij,ij->i',Nn,V-np.array([0,1.2,0]))[(abs(V[:,0])<.1)&(V[:,1]>1.1)]>0))
if np.mean(np.einsum('ij,ij->i',Nn,V-np.array([0,1.2,0]))[(abs(V[:,0])<.1)&(V[:,1]>1.1)]>0)<.5: T3=T3[:,::-1];Nn=normals(V)
# stone plates: cells over the surface, sunk along their seams
rng=np.random.default_rng(7)
pick=[];left=np.arange(n);tree=cKDTree(V)
alive=np.ones(n,bool)
for i in rng.permutation(n):
    if alive[i]:
        fine=abs(V[i,0])>.47 or V[i,1]<.14
        pick.append(i);alive[tree.query_ball_point(V[i],(.050 if fine else .105)*rng.uniform(.75,1.3))]=False
S=V[pick]; warp=V+.012*np.sin(V[:,[1,2,0]]*47)+.007*np.sin(V[:,[2,0,1]]*93)
D,I=cKDTree(S).query(warp,k=2); gap=D[:,1]-D[:,0]
seam=np.clip(1-gap/.021,0,1)
tone=rng.random(len(S))[I[:,0]]; bump=rng.uniform(-1,1,len(S))[I[:,0]]
noise=np.sin(V@[61,37,53])*np.sin(V@[-43,71,29])*np.sin(V@[23,-59,67])
hem=.60+.045*np.sin(np.arctan2(V[:,2],np.abs(V[:,0])-.12)*7)+.02*np.sin(V[:,0]*90)
arm=(np.abs(V[:,0])>.27)
short=(V[:,1]<-9)&(V[:,1]<1.035+.01*np.sin(V[:,0]*40))&(V[:,1]>hem)
belt=(V[:,1]<-9)&(np.abs(V[:,1]-1.03)<.020)
V2=V+Nn*((.0065*bump-.0125*seam**1.4+.0022*noise)*(~short)+short*.0125+belt*.012)[:,None]
V2[:,1]=np.maximum(V2[:,1],.052)
def col(h): return np.array([h>>16,h>>8&255,h&255])/255
A,B,C,Dk,M=col(0x7f7a6e),col(0x9b9484),col(0x625f58),col(0x2a2622),col(0x5f9a34)
c=A+(B-A)*np.clip(tone*2-1,0,1)[:,None]+(C-A)*np.clip(1-tone*2,0,1)[:,None]
c*=(1+.10*noise)[:,None]
field=np.sin(V@[7.3,5.1,-9.7]+1.3)+np.sin(V@[-11.1,8.7,6.1])+.6*np.sin(V@[17,-13,11.])+.5*noise
mossy=np.clip((Nn[:,1]*1.05+.62*field+.22)*2.2,0,1)
V2=V2+Nn*(.0065*mossy*(1+.6*np.sin(V@[210,170,190])))[:,None]
M=M*(.82+.36*(.5+.5*np.sin(V@[150,190,130])))[:,None]
c+=(M-c)*(.92*mossy)[:,None]
c+=(Dk-c)*(.88*seam**1.1)[:,None]
strip=.5+.5*np.sin(np.arctan2(V[:,2],np.abs(V[:,0])-.11)*26+V[:,1]*9)
cs=col(0x4b3a2a)*(.72+.55*strip)[:,None]; c=np.where(short[:,None],cs,c); c=np.where(belt[:,None],col(0x6d8f35)*(.7+.5*np.abs(np.sin(V[:,0]*70+V[:,1]*120)))[:,None],c)
c=np.clip(c,0,1)
# skin
R=['hip','spine_01','spine_02','spine_03'];W=np.zeros((n,86))
for a,b,ra,rb,tag,sq in prims:
    d=sd(V,a,b,ra,rb,sq); w=np.exp(-np.clip(d,-.05,.3)/.016)
    if tag=='trunk':
        y=V[:,1]; ys=[1.03,1.13,1.23,1.33]
        for i,r in enumerate(R):
            f=np.interp(y,ys,np.eye(4)[i]); W[:,ID[r]]+=w*f
    elif tag.startswith('trap'): W[:,ID['spine_03']]+=.55*w; W[:,ID['shoulder_'+tag[-1]]]+=.45*w
    elif tag=='neck': W[:,ID['spine_03']]+=w*np.clip((1.47-V[:,1])/.05,0,1); W[:,ID['neck']]+=w*np.clip((V[:,1]-1.42)/.05,0,1)
    else: W[:,ID[tag]]+=w
# smooth the skin over the mesh so joints bend softly
adj=coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();adj.data[:]=1
deg=np.asarray(adj.sum(1)).ravel()
W/=W.sum(1,keepdims=True)
fing=(np.abs(V[:,0])>.60)
for _ in range(5): W=np.where(fing[:,None],W,.5*W+.5*(adj@W)/deg[:,None])
idx=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,idx,1); w/=w.sum(1,keepdims=True); wq=np.round(w*255).astype(int); wq[:,0]+=255-wq.sum(1)
occ=np.clip(.75*seam*(~short),0,1)
kind=np.zeros(n,int);loose=dict(V=[],C=[],K=[],I=[],W=[],O=[],T=[]);cnt=n
def add(P,color,k,bones,tri,o=0):
    global cnt
    P=np.array(P); m=len(P)
    loose['V'].append(P);loose['C'].append(np.broadcast_to(color,(m,3)));loose['K'].append(np.full(m,k));loose['O'].append(np.full(m,o))
    bi=np.zeros((m,4),int);bw=np.zeros((m,4),int)
    for j,(bn,x) in enumerate(bones): bi[:,j]=ID[bn];bw[:,j]=round(x*255)
    bw[:,0]+=255-bw.sum(1)
    loose['I'].append(bi);loose['W'].append(bw);loose['T'].append(np.array(tri)+cnt);cnt+=m
surf=cKDTree(V2)
def on(p,d):   # the skin nearest a point, out along d
    p=np.array(p,float);d=np.array(d,float);d/=np.linalg.norm(d)
    best=None
    for s in np.arange(.30,-.05,-.006):
        q=p+d*s
        if surf.query(q)[0]<.011: best=q;break
    return (best if best is not None else p),d
def crystal(p,d,long,r,bones,seed):
    q,d=on(p,d);rr=np.random.default_rng(seed)
    u=np.cross(d,[.3,.9,.2]);u/=np.linalg.norm(u);v=np.cross(d,u)
    base=q-d*.03; ring=[];top=[]
    for i in range(6):
        an=i*np.pi/3+rr.uniform(-.2,.2);e=u*np.cos(an)+v*np.sin(an)
        ring.append(base+e*r*1.0);top.append(base+d*(long*rr.uniform(.62,.8)+.03)+e*r*.88)
    tip=base+d*(long+.03)+u*r*.2
    for i in range(6):
        j=(i+1)%6;sh=rr.uniform(.7,1.12)
        add([ring[i],ring[j],top[j],top[i]],np.clip(col(0xf2a02c)*sh,0,1),13,bones,[[0,1,2],[0,2,3]])
        add([top[i],top[j],tip],np.clip(col(0xffd27a)*sh,0,1),13,bones,[[0,1,2]])
for k,s in(('l',1),('r',-1)):
    U,L='upperarm_'+k,'lowerarm_'+k; sh=J[U]+np.array([s*.707,.707,0])*.08
    for i,(dx,dz,lg,r) in enumerate(((.10,.02,.15,.030),(-.15,-.35,.12,.024),(.45,-.25,.115,.024),(.35,.35,.085,.018))):
        crystal(sh+[s*dx*.25,0,dz*.12],[s*(.55+dx),.9,dz],lg,r,[(U,1)],10*i+(s>0))
    el,ha=J[L],J['hand_'+k]
    for i,(u,lg,r) in enumerate(((.30,.10,.021),(.55,.085,.019),(.75,.06,.015))):
        crystal(el+(ha-el)*u+np.array([s*.03,.03,0]),[s*.62,.55,-.45+.2*i],lg,r,[(L,1)],50+i+(s>0))
for i,(y,z,lg,r,x) in enumerate(((1.47,-.05,.13,.026,.045),(1.41,-.06,.17,.033,-.03),(1.33,-.06,.15,.030,.04),(1.25,-.05,.12,.025,-.03),(1.17,-.04,.09,.020,.02))):
    crystal((x,y,z),(x*4,.42,-1),lg,r,[('spine_03',1)] if y>1.28 else [('spine_02',1)],90+i)
rl=np.random.default_rng(3)
def leaf(p,out,down,long,wide,bones,shade):
    out=np.array(out,float);out/=np.linalg.norm(out);down=np.array(down,float);down/=np.linalg.norm(down)
    side=np.cross(down,out);side/=np.linalg.norm(side)
    P=[];n_=5
    for j in range(n_+1):
        t_=j/n_; w_=wide*np.sin(np.pi*min(1,(.16+.84*t_)))**.75*(1 if t_<.99 else .05); c_=np.array(p)+down*long*t_+out*(.016+.030*np.sin(np.pi*t_*.8))
        P+= [c_-side*w_-out*.006,c_+out*.006,c_+side*w_-out*.006]
    tri=[]
    for j in range(n_):
        a_=3*j
        for q_ in(0,1): tri+=[[a_+q_,a_+q_+1,a_+q_+4],[a_+q_,a_+q_+4,a_+q_+3]]
    base=[col(0x4f8a2c),col(0x6ba637),col(0x8dbf47),col(0x3d7030),col(0xb08a35)][rl.choice(5,p=[.3,.3,.18,.16,.06])]
    m=len(P)
    cc=np.array([base*(shade*(.72+.45*(i//3)/n_)*(1.18 if i%3==1 else 1)) for i in range(m)])
    global cnt
    add(P,[0,0,0],0,bones,tri); loose['C'][-1]=np.clip(cc,0,1)
def ringof(count,y,rx,rz,long,wide,f,tilt=.25,jit=.012,gap=lambda a:False):
    for i in range(count):
        a_=2*np.pi*(i+rl.uniform(-.2,.2))/count
        if gap(a_): continue
        d=np.array([np.sin(a_),0,np.cos(a_)]);p0=np.array([0,y+rl.uniform(-jit,jit),0])
        p1,_=on(p0+d*np.array([rx,0,rz]),d) if False else (p0+d*np.array([rx,0,rz]),0)
        leaf(p1,d+[0,.15,0],np.array([d[0]*tilt,-1,d[2]*tilt])+rl.uniform(-.1,.1,3),long*rl.uniform(.85,1.2),wide*rl.uniform(.85,1.15),f(d),rl.uniform(.8,1.12))
def hipw(x): return lambda d:[('hip',1-x*abs(d[0])**.4),('upperleg_'+('l' if d[0]>0 else 'r'),x*abs(d[0])**.4)]
def sash(d): return abs(d[2])<.35 and False
ringof(20,.965,.182,.150,.125,.040,hipw(.45),.05); ringof(20,1.02,.166,.138,.105,.037,hipw(.12),.18)
def nw(d): return [('spine_03',1)]
ringof(26,1.475,.135,.105,.17,.036,nw,1.5,.01); ringof(22,1.505,.105,.085,.12,.030,nw,1.4,.008)
V2=np.concatenate([V2]+loose['V']);c=np.concatenate([c]+loose['C']);occ=np.concatenate([occ]+loose['O']);idx=np.concatenate([idx]+loose['I']);wq=np.concatenate([wq]+loose['W']);kind=np.concatenate([kind]+loose['K']);T3=np.concatenate([T3]+loose['T']);n=len(V2)
print('total',n,len(T3))
# order for the cache is left alone; pack
q=lambda v:np.round(v*18000).astype('<i2')
blob=struct.pack('<4sII',b'GLM1',n,len(T3))+q(V2).tobytes()+np.round(c*255).astype('u1').tobytes()+np.round(occ*255).astype('u1').tobytes()+idx.astype('u1').tobytes()+wq.astype('u1').tobytes()+kind.astype('u1').tobytes()
if len(blob)%4: blob+=b'\0'*(4-len(blob)%4)
blob+=T3.astype('<u2' if n<65536 else '<u4').tobytes()
open('/home/claude/earthtojake/swingverse/art/people/giant.bin','wb').write(blob); print(len(blob),'range',V2.min(0),V2.max(0),2*2*1)
