# The stone giant's body, sculpted over the game's own skeleton (bind pose, metres).
import json,struct,sys,numpy as np
WHO=sys.argv[1] if len(sys.argv)>1 else 'giant'
SLIME=WHO=='covid'
THIN=.80 if SLIME else 1.0
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
J={k:np.array(v[1:]) for k,v in json.load(open('/tmp/jose.json'))['J'].items()}
ID={k:v[0] for k,v in json.load(open('/tmp/jose.json'))['J'].items()}
prims=[]   # (a,b,ra,rb,flat scale vec, bone tag)
def cone(a,b,ra,rb,tag,sq=(1,1,1)): k=THIN if tag not in ('neck','head') else 1; prims.append((np.array(a,float),np.array(b,float),ra*k,rb*k,tag,np.array(sq,float)))
def ball(c,r,tag): # ellipsoid
    r=np.array(r,float)*((.86 if tag=='trunk' else THIN) if tag!='head' else 1); m=r.min(); prims.append((np.array(c,float),np.array(c,float),m,m,tag,m/r))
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
    ball((s*.070,.955,-.050 if not SLIME else -.066),(.085,.095,.078),T)             # seat
cone((0,1.42,-.01),(0,1.515,.005),.088,.072,'neck')
OFF={}
for k,s in(('l',1),('r',-1)):
    n=np.array([s*.707,.707,0])*(.070 if SLIME else .112)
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
def sd(p,a,b,ra,rb,sq):
    q=(p-a)*sq; e=(b-a)*sq; L=(e@e); t=np.clip((q@e)/L,0,1) if L>1e-9 else np.zeros(p.shape[:-1])
    return np.linalg.norm(q-t[...,None]*e,axis=-1)-(ra+(rb-ra)*t)
def surface(prims,lo,hi,H,K):
    lo=np.array(lo);hi=np.array(hi);N=np.ceil((hi-lo)/H).astype(int)
    ax=[lo[i]+H*np.arange(N[i]) for i in range(3)]
    G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype(np.float32);acc=np.zeros(G.shape[:3],np.float64)
    for a,b,ra,rb,tag,sq in prims:
        m=np.minimum(a,b)-.24;M=np.maximum(a,b)+.24
        i0=np.maximum(0,((m-lo)/H).astype(int));i1=np.minimum(N,((M-lo)/H).astype(int)+1)
        s=tuple(slice(i0[i],i1[i]) for i in range(3))
        k=K if not any(x in tag for x in('_01_','_02_','_03_')) else min(K,.006)
        acc[s]+=np.exp(-np.clip(sd(G[s],a,b,ra,rb,sq),-.2,.3)/k)**(k/K)
    V,T,_,_=marching_cubes(-K*np.log(acc+1e-12),0,spacing=(H,H,H));V=V+lo;T=T[:,::-1]
    f=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
    if (np.einsum('ij,ij->i',f,V[T[:,0]])).sum()<0: T=T[:,::-1]   # outward: positive volume
    return V,T
body=list(prims);prims.clear();Q='head'
if not SLIME:
    ball((0,1.672,-.008),(.098,.108,.112),Q); ball((0,1.578,.030),(.090,.056,.078),Q); ball((0,1.543,.074),(.050,.032,.036),Q)
    for s in(1,-1):
        ball((s*.062,1.612,.070),(.034,.028,.032),Q); ball((s*.102,1.632,-.006),(.017,.036,.026),Q); cone((s*.012,1.671,.103),(s*.066,1.679,.080),.0185,.019,Q)
        ball((s*.080,1.560,.012),(.030,.040,.050),Q)
    cone((0,1.662,.104),(0,1.616,.128),.0125,.0215,Q); ball((.016,1.612,.116),(.013,.011,.013),Q); ball((-.016,1.612,.116),(.013,.011,.013),Q)
    cone((-.036,1.584,.098),(.036,1.584,.098),.0105,.0105,Q); cone((-.032,1.563,.098),(.032,1.563,.098),.0125,.0125,Q)
else:
    ball((0,1.690,-.030),(.104,.112,.135),Q); ball((0,1.650,.060),(.106,.036,.100),Q); ball((0,1.505,.050),(.098,.028,.098),Q)
    for s in(1,-1): cone((s*.098,1.635,.000),(s*.090,1.520,.005),.026,.024,Q); cone((s*.060,1.72,.050),(s*.095,1.705,.0),.022,.02,Q)
    ball((0,1.56,-.05),(.085,.09,.06),Q)
    rd=np.random.default_rng(5)
    for i in range(9):
        an=rd.uniform(-1.3,1.3);p=np.array([.100*np.sin(an),1.632,.060+.090*np.cos(an)]);cone(p,p-[0,rd.uniform(.02,.055),0],.008,.0035,Q)
headprims=list(prims);prims=body+headprims
V1,T1=surface(body,[-.88,.03,-.34],[.88,1.62,.38],.0118,.0135 if not SLIME else .020)
V2h,T2h=surface(headprims,[-.17,1.44,-.22],[.17,1.84,.22],.0060,.0055 if not SLIME else .0075)
HEAD=len(V1);V=np.concatenate([V1,V2h]);T3=np.concatenate([T1,T2h+HEAD]);inhead=np.arange(len(V))>=HEAD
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
# stone plates: cells over the surface, sunk along their seams
rng=np.random.default_rng(7)
pick=[];left=np.arange(n);tree=cKDTree(V)
alive=np.ones(n,bool)
for i in rng.permutation(n):
    if alive[i]:
        fine=abs(V[i,0])>.47 or V[i,1]<.14 or inhead[i]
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
calm=np.where(inhead,.30,1.)
if SLIME:
    ooze=.006*np.sin(V[:,1]*34+3*np.sin(V[:,0]*21)+2*np.sin(V[:,2]*27))+.004*np.sin(V@[61,23,-47])
    V2=V+Nn*(ooze*np.where(inhead,.35,1.))[:,None];seam=seam*0
else: V2=V+Nn*((.0065*bump-.0125*seam**1.4+.0022*noise)*calm)[:,None]
V2[:,1]=np.maximum(V2[:,1],.052)
def col(h): return np.array([h>>16,h>>8&255,h&255])/255
A,B,C,Dk,M=col(0x4f8440),col(0x6da355),col(0x3b6a36),col(0x142414),col(0x86bd3c)
if SLIME: A,B,C,Dk,M=[col(x) for x in(0x0d0a14,0x171022,0x08070d,0x050408,0x1d1330)]
c=A+(B-A)*np.clip(tone*2-1,0,1)[:,None]+(C-A)*np.clip(1-tone*2,0,1)[:,None]
c*=(1+.10*noise)[:,None]
field=np.sin(V@[7.3,5.1,-9.7]+1.3)+np.sin(V@[-11.1,8.7,6.1])+.6*np.sin(V@[17,-13,11.])+.5*noise
mossy=np.clip((Nn[:,1]*1.05+.62*field+.22)*2.2,0,1)
if SLIME: mossy=mossy*0
mossy=np.where(inhead,mossy*.35,mossy)
V2=V2+Nn*(.0065*mossy*(1+.6*np.sin(V@[210,170,190])))[:,None]
M=M*(.82+.36*(.5+.5*np.sin(V@[150,190,130])))[:,None]
c+=(M-c)*(.92*mossy)[:,None]
c+=(Dk-c)*(.88*seam**1.1)[:,None]
strip=.5+.5*np.sin(np.arctan2(V[:,2],np.abs(V[:,0])-.11)*26+V[:,1]*9)
cs=col(0x4b3a2a)*(.72+.55*strip)[:,None]; c=np.where(short[:,None],cs,c); c=np.where(belt[:,None],col(0x6d8f35)*(.7+.5*np.abs(np.sin(V[:,0]*70+V[:,1]*120)))[:,None],c)
c=np.clip(c,0,1)
# skin
R=['hip','spine_01','spine_02','spine_03'];W=np.zeros((n,86))
for a,b,ra,rb,tag,sq in body+headprims[:1]:
    d=sd(V,a,b,ra,rb,sq); w=np.exp(-np.clip(d,-.05,.3)/.016)
    if tag=='trunk':
        y=V[:,1]; ys=[1.03,1.13,1.23,1.33]
        for i,r in enumerate(R):
            f=np.interp(y,ys,np.eye(4)[i]); W[:,ID[r]]+=w*f
    elif tag.startswith('trap'): W[:,ID['spine_03']]+=.55*w; W[:,ID['shoulder_'+tag[-1]]]+=.45*w
    elif tag=='head': W[:,ID['head']]+=np.where(inhead,1e3,0)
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
kind=np.full(n,2 if SLIME else 0);loose=dict(V=[],C=[],K=[],I=[],W=[],O=[],T=[]);cnt=n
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
def orb(p,r,color,k,bones,seg=10):
    P=[];tri=[]
    for i in range(seg//2+1):
        for j in range(seg):
            a_=np.pi*i/(seg//2);b_=2*np.pi*j/seg;P.append(np.array(p)+np.array(r)*[np.sin(a_)*np.cos(b_),np.cos(a_),np.sin(a_)*np.sin(b_)])
    for i in range(seg//2):
        for j in range(seg):
            x=i*seg+j;y=i*seg+(j+1)%seg;tri+=[[x,y,x+seg],[y,y+seg,x+seg]]
    add(P,color,k,bones,tri)
def thorn(p,d,long,r,color,tipc,bones,seg=6,k=0,bend=(0,0,0)):
    d=np.array(d,float);d/=np.linalg.norm(d);u=np.cross(d,[.31,.9,.23]);u/=np.linalg.norm(u);v=np.cross(d,u);p=np.array(p,float);P=[];cs=[];tri=[];n_=3
    for i in range(n_+1):
        f=i/n_;q=p+d*long*f+np.array(bend)*f*f;rr=r*(1-f)**.8+.0006
        for j in range(seg): an=2*np.pi*j/seg;P.append(q+(u*np.cos(an)+v*np.sin(an))*rr);cs.append(np.array(color)*(1-f)+np.array(tipc)*f)
    for i in range(n_):
        for j in range(seg):
            x=i*seg+j;y=i*seg+(j+1)%seg;tri+=[[x,y,x+seg],[y,y+seg,x+seg]]
    add(P,[0,0,0],k,bones,tri);loose['C'][-1]=np.array(cs)
if not SLIME:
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
    ringof(26,.955,.222,.165,.235,.044,hipw(.45),.10); ringof(26,1.000,.205,.156,.185,.041,hipw(.30),.14); ringof(24,1.045,.176,.142,.120,.036,hipw(.12),.18)
    def nw(d): return [('spine_03',1)]
    ringof(26,1.475,.135,.105,.17,.036,nw,1.5,.01); ringof(22,1.505,.105,.085,.12,.030,nw,1.4,.008)
    HB=[('head',1)]
    for s in(1,-1): orb((s*.037,1.644,.0905),(.0165,.0115,.0125),col(0xffc24a),13,HB)
    # hair, brows and beard of leaves
    for i in range(70):
        a_=rl.uniform(-np.pi,np.pi);e_=rl.uniform(.15,1.45);d=np.array([np.sin(a_)*np.cos(e_),np.sin(e_),np.cos(a_)*np.cos(e_)])
        if d[2]>.45 and d[1]<.78: continue
        p=np.array([0,1.680,-.010])+d*[.098,.108,.110]
        leaf(p,d,[d[0]*.7,-.55+.2*rl.random(),d[2]*.7-.35],rl.uniform(.06,.095),.018,HB,rl.uniform(.55,.95))
    for s in(1,-1):
        for i in range(4): leaf((s*(.018+.016*i),1.688-.001*i,.112-.006*i),(s*.2,.4,1),(s*1,.15-.12*i,-.2),.032,.010,HB,.6)
    for i in range(26):
        a_=rl.uniform(-1.25,1.25);p=np.array([.082*np.sin(a_),1.545+rl.uniform(-.012,.02)+.02*abs(a_),.030+.078*np.cos(a_)])
        leaf(p,(np.sin(a_),-.1,np.cos(a_)),(.25*np.sin(a_),-1,.1),rl.uniform(.05,.08),.016,HB,rl.uniform(.6,.95))
else:
    HB=[('head',1)];rs=np.random.default_rng(11)
    orb((0,1.572,.020),(.082,.060,.088),col(0x6b1038),0,HB,14)
    bone_,tipc=col(0xe6dcc0),col(0xfbf7ea)
    for row,(y,sg,z0,rx,rz) in enumerate(((1.628,-1,.060,.098,.092),(1.526,1,.050,.090,.090),(1.632,-1,.045,.080,.076),(1.522,1,.036,.074,.074))):
        cnt_=17 if row<2 else 13
        for i in range(cnt_):
            a_=(i/(cnt_-1)-.5)*2.75;lg=rs.uniform(.034,.058)*(1.15 if abs(a_)<.5 else .85)*(1 if row<2 else .7)
            thorn((rx*np.sin(a_),y-sg*.006,z0+rz*np.cos(a_)),(.12*np.sin(a_),sg,.10*np.cos(a_)),lg,.0085,bone_,tipc,HB)
    for x,y,z,r in((.046,1.712,.092,.028),(-.046,1.712,.092,.028),(.082,1.722,.052,.016),(-.082,1.722,.052,.016),(.016,1.752,.080,.013),(-.024,1.757,.078,.010),(.070,1.765,.045,.011)):
        q_,_=on((x*.6,1.70,-.02),(x*1.2,(y-1.70)*1.1,z+.02)); orb(q_,(r,r*.72,r),col(0xb6ff4a),13,HB)
    # the crown of knobs a virus wears, all over him
    pickv=[];
    for i in rs.permutation(n):
        p=V2[i]
        if p[1]<.18 or abs(p[0])>.44 or (inhead[i] and (p[2]>.02 or p[1]<1.66)) or (not inhead[i] and 1.40<p[1] and abs(p[0])<.09): continue
        if all(np.linalg.norm(p-V2[j])>(.075 if inhead[i] else .135) for j in pickv): pickv.append(i)
        if len(pickv)>46: break
    for i in pickv:
        p,d=V2[i],Nn[i];top=int(np.argmax(wq[i]));name=[k_ for k_,v_ in ID.items() if v_==idx[i][top]][0];B_=[(name,1)];sz=.62 if inhead[i] else rs.uniform(.8,1.15)
        thorn(p-d*.012,d,.062*sz,.0125*sz,col(0x3a1030),col(0xb52a68),B_)
        orb(p+d*.052*sz,np.array([.0175]*3)*sz,col(0xe8407c)*rs.uniform(.8,1.05),0,B_,8)
    # claws, and strings of slime from the arms
    for k,s in(('l',1),('r',-1)):
        for fg in('index','middle','ring','pinky','thumb'):
            a_,b_=J[f'{fg}_03_{k}'],J[f'{fg}_end_{k}'];c_=J['middle_01_'+k];off=np.array([s*.707,.707,0])*.070*1.05+(J[f'{fg}_01_{k}']-c_)*(1.0 if fg!='thumb' else .5)
            thorn(b_+off-(b_-a_)*.3,b_-a_,.075,.013,col(0x1a1326),col(0x8d8398),[(f'{fg}_03_{k}',1)])
        for i in range(7):
            u=rs.uniform(.1,.9);bn=['upperarm_','lowerarm_'][i%2]+k;a_,b_=(J['upperarm_'+k],J['lowerarm_'+k]) if i%2==0 else (J['lowerarm_'+k],J['hand_'+k])
            p=a_+(b_-a_)*u+np.array([s*.707,.707,0])*.03;w_=(b_-a_)/np.linalg.norm(b_-a_)
            thorn(p,[-s*.55,-.75,0],rs.uniform(.10,.17),.014,col(0x0d0a14),col(0x241738),[(bn,1)],k=2,bend=w_*.03)
V2=np.concatenate([V2]+loose['V']);c=np.concatenate([c]+loose['C']);occ=np.concatenate([occ]+loose['O']);idx=np.concatenate([idx]+loose['I']);wq=np.concatenate([wq]+loose['W']);kind=np.concatenate([kind]+loose['K']);T3=np.concatenate([T3]+loose['T']);n=len(V2)
print('total',n,len(T3))
# order for the cache is left alone; pack
q=lambda v:np.round(v*17000).astype('<i2')
blob=struct.pack('<4sII',b'GLM1',n,len(T3))+q(V2).tobytes()+np.round(c*255).astype('u1').tobytes()+np.round(occ*255).astype('u1').tobytes()+idx.astype('u1').tobytes()+wq.astype('u1').tobytes()+kind.astype('u1').tobytes()
if len(blob)%4: blob+=b'\0'*(4-len(blob)%4)
blob+=T3.astype('<u2' if n<65536 else '<u4').tobytes()
open(f'/home/claude/earthtojake/swingverse/art/people/{WHO}.bin','wb').write(blob); print(len(blob),'range',V2.min(0),V2.max(0),2*2*1)
