# The family's second suits: a close-fitting body per person over the game's
# skeleton (bind pose, metres), without a head: form.js adds the person's own.
# usage: python3 traje.py jose|leandro|bruna   (needs /tmp/jose.json)
import json,struct,sys,numpy as np
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
WHO=sys.argv[1]; SOL='sol' in sys.argv[2:]  # `sol`: the flying suit, white and amber, with a sun
RIG=json.load(open('/tmp/jose.json'))['J']
J={k:np.array(v[1:]) for k,v in RIG.items()}; ID={k:v[0] for k,v in RIG.items()}
F=WHO=='bruna'; KID=WHO=='jose'; HOODED=not KID and not SOL
arm=dict(jose=.92,leandro=1.12,bruna=.80)[WHO]; leg=dict(jose=.98,leandro=1.04,bruna=.98)[WHO]; wide=dict(jose=.94,leandro=1.10,bruna=.86)[WHO]
prims=[]
def cone(a,b,ra,rb,tag): prims.append((np.array(a,float),np.array(b,float),ra,rb,tag,np.ones(3)))
def ball(c,r,tag): r=np.array(r,float);m=r.min();prims.append((np.array(c,float),np.array(c,float),m,m,tag,m/r))
T='trunk'
if KID:   # a child: straight, no waist, a little belly
    ball((0,.985,.002),(.118,.095,.090),T); ball((0,1.09,.010),(.120,.10,.094),T); ball((0,1.19,.004),(.124,.10,.092),T); ball((0,1.29,-.006),(.132,.095,.090),T); ball((0,1.38,-.014),(.126,.060,.072),T)
elif F:
    ball((0,.99,.0),(.126,.095,.092),T); ball((0,1.10,.002),(.114,.10,.086),T); ball((0,1.20,.0),(.120,.10,.090),T); ball((0,1.30,-.008),(.138,.100,.098),T); ball((0,1.385,-.018),(.130,.065,.076),T)
else:
    ball((0,.985,.002),(.128,.095,.094),T); ball((0,1.09,.004),(.134,.11,.094),T); ball((0,1.20,.0),(.146,.11,.098),T); ball((0,1.30,-.008),(.168,.105,.106),T); ball((0,1.385,-.018),(.164,.066,.082),T)
for s in(1,-1):
    if F: ball((s*.060,1.292,.052),(.060,.056,.048),T)
    elif not KID:
        ball((s*.070,1.325,.044),(.088,.050,.042),T); ball((s*.120,1.26,-.012),(.050,.115,.070),T)
        for k,y in enumerate((1.225,1.170,1.115)): ball((s*.032,y,.070-.003*k),(.032,.026,.020),T)
    ball((s*.052,.965,-.020),(.062,.066,.060),T)
    cone((s*.02,1.452,-.014),(s*.140*(1.12 if WHO=='leandro' else .92),1.402,-.008),.044 if not KID else .036,.050 if not KID else .042,'trap'+('l' if s>0 else 'r'))
cone((0,1.40,-.006),(0,1.485,.002),.066,.054 if F or KID else .063,'neck')
for k,s in(('l',1),('r',-1)):
    n=np.array([s*.707,.707,0])*(.016*arm)
    sh,el,ha=J['upperarm_'+k]+n,J['lowerarm_'+k]+n*.4,J['hand_'+k]
    u=(el-sh)/np.linalg.norm(el-sh);w=(ha-el)/np.linalg.norm(ha-el);z=np.array([0,0,1.]);U,L,H='upperarm_'+k,'lowerarm_'+k,'hand_'+k
    ball(sh+u*.006,np.array([.071,.070,.070])*arm,U)
    cone(sh+u*.04,el-u*.01,.056*arm,.043*arm,U); cone(sh+u*.07+z*.016,el-u*.05+z*.014,.040*arm,.034*arm,U); cone(sh+u*.06-z*.018,el-u*.03-z*.012,.041*arm,.032*arm,U)
    cone(el,el+w*.06,.043*arm,.047*arm,L); cone(el+w*.05,ha-w*.02,.047*arm,.034*arm,L)
    m1=J['middle_01_'+k]
    g=.88 if F else 1.0
    cone(ha-w*.008,ha+(m1-ha)*.95,.034*g,.031*g,H); cone(J['index_01_'+k],J['pinky_01_'+k],.0185*g,.0165*g,H)
    for fg,r in(('index',.0135),('middle',.0140),('ring',.0132),('pinky',.0120),('thumb',.0155)):
        P=[J[f'{fg}_0{i}_{k}'] for i in(1,2,3)]+[J[f'{fg}_end_{k}']];c=J['middle_01_'+k];sp=(P[0]-c)*(.16 if fg!='thumb' else .05)
        for i in range(3): cone(P[i]+sp,P[i+1]+sp,r*g*(1-.05*i),r*g*(.95-.05*i),f'{fg}_0{i+1}_{k}')
    hi,kn,an,bl=(J[x+k] for x in('upperleg_','lowerleg_','foot_','ball_'))
    q=(kn-hi)/np.linalg.norm(kn-hi);c=(an-kn)/np.linalg.norm(an-kn);U,L,Q='upperleg_'+k,'lowerleg_'+k,'foot_'+k
    hi=hi+[-s*.030,0,0]; lm=1.14 if WHO=='leandro' else 1.0
    cone(hi+q*.04,kn-q*.04,(.080 if not KID else .076)*leg,.060*leg*lm,U); cone(hi+q*.15+z*.018+[s*.010,0,0],kn-q*.08+z*.014,.056*leg*lm,.044*leg*lm,U); cone(hi+q*.14-z*.016,kn-q*.08-z*.010,.054*leg*lm,.044*leg*lm,U)
    ball(kn+z*.010,np.array([.054,.056,.056])*leg,L)
    cone(kn+c*.04,an-c*.02,.056*leg*lm,.043*leg*lm,L); cone(kn+c*.07-z*.018,kn+c*.18-z*.012,.044*leg*lm,.035*leg*lm,L)
    cone(an+[0,-.015,.0],bl+[0,.040,-.012],.051,.045,Q); cone(an+[0,-.075,-.026],bl+[0,.030,0],.040,.040,Q); ball(bl+[0,.030,.040],(.046,.034,.050),'ball_'+k)
    # Boot tops, a rolled edge.
    for a_ in range(14):
        t0,t1=a_*2*np.pi/14,(a_+1)*2*np.pi/14;o=kn+c*.150;R_=.060*leg*lm
        cone(o+[R_*np.sin(t0),0,R_*np.cos(t0)-.008],o+[R_*np.sin(t1),0,R_*np.cos(t1)-.008],.010,.010,L)
if HOODED:
    # A hood, down: a deep roll about the neck, full at the back.
    N=22
    for a_ in range(N):
        if (1-np.cos((a_+.5)*2*np.pi/N))/2<.24: continue
        pt=[]
        for t_ in(a_*2*np.pi/N,(a_+1)*2*np.pi/N):
            back=(1-np.cos(t_))/2
            edge=np.clip(((1-np.cos(t_))/2-.2)/.3,.25,1);pt.append((np.array([(.088+.030*back)*np.sin(t_)*(.92 if F else 1),1.425+(.020 if F else .040)*back-.020*(1-back),.062*np.cos(t_)-.016-.046*back]),(.021+(.012 if F else .022)*back)*edge))
        cone(pt[0][0],pt[1][0],pt[0][1],pt[1][1],'hood')
    cone((0,1.45,-.10),(0,1.33,-.125),.050,.022,'hood'); cone((.04,1.45,-.09),(.01,1.35,-.120),.040,.020,'hood'); cone((-.04,1.45,-.09),(-.01,1.35,-.120),.040,.020,'hood')
def sd(p,a,b,ra,rb,sq):
    q=(p-a)*sq;e=(b-a)*sq;L=e@e;t=np.clip((q@e)/L,0,1) if L>1e-9 else np.zeros(p.shape[:-1])
    return np.linalg.norm(q-t[...,None]*e,axis=-1)-(ra+(rb-ra)*t)
def surface(prims,lo,hi,H,K):
    lo=np.array(lo);hi=np.array(hi);N=np.ceil((hi-lo)/H).astype(int);ax=[lo[i]+H*np.arange(N[i]) for i in range(3)]
    G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype(np.float32);acc=np.zeros(G.shape[:3])
    for a,b,ra,rb,tag,sq in prims:
        m=np.minimum(a,b)-.17;M=np.maximum(a,b)+.17;i0=np.maximum(0,((m-lo)/H).astype(int));i1=np.minimum(N,((M-lo)/H).astype(int)+1)
        s=tuple(slice(i0[i],i1[i]) for i in range(3));k=.0035 if any(x in tag for x in('_01_','_02_','_03_')) else K
        acc[s]+=np.exp(-np.clip(sd(G[s],a,b,ra,rb,sq),-.2,.3)/k)**(k/K)
    V,T,_,_=marching_cubes(-K*np.log(acc+1e-12),0,spacing=(H,H,H));V=V+lo;T=T[:,::-1]
    f=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
    if np.einsum('ij,ij->i',f,V[T[:,0]]).sum()<0:T=T[:,::-1]
    return V,T
main=[p for p in prims if p[4]!='hood'];hood=[p for p in prims if p[4]=='hood']
V,Tr=surface(main,[-.66,-.02,-.26],[.66,1.56,.30],.0082 if SOL else .0074,.0085)
nb=len(V)
if hood:
    V2,T2=surface(hood,[-.22,1.28,-.24],[.22,1.56,.14],.0066,.0060);V=np.concatenate([V,V2]);Tr=np.concatenate([Tr,T2+nb])
n=len(V);inhood=np.arange(n)>=nb;V[:,1]=np.maximum(V[:,1],.002)
E=np.concatenate([Tr[:,[0,1]],Tr[:,[1,2]],Tr[:,[2,0]]]);adj=coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();adj.data[:]=1;deg=np.asarray(adj.sum(1)).ravel()
for _ in range(2): V=.5*V+.5*(adj@V)/deg[:,None]
def normals(V):
    f=np.cross(V[Tr[:,1]]-V[Tr[:,0]],V[Tr[:,2]]-V[Tr[:,0]]);N=np.zeros_like(V)
    for i in range(3):np.add.at(N,Tr[:,i],f)
    return N/np.maximum(1e-9,np.linalg.norm(N,axis=1))[:,None]
N=normals(V)
# --- skin, and which part of the body each point is
W=np.zeros((n,86));best=np.full(n,9.);tagof=np.full(n,'',dtype=object);R=['hip','spine_01','spine_02','spine_03'];eye4=np.eye(4)
for a,b,ra,rb,tag,sq in prims:
    if (tag=='hood')!=False and not inhood.any(): continue
    d=sd(V,a,b,ra,rb,sq);d=np.where(inhood==(tag=='hood'),d,9)
    hit=d<best;best=np.where(hit,d,best);tagof[hit]=tag
    w=np.exp(-np.clip(d,-.05,.3)/.012)
    if tag=='hood': W[:,ID['spine_03']]+=w
    elif tag==T:
        for i,r in enumerate(R): W[:,ID[r]]+=w*np.interp(V[:,1],[1.01,1.12,1.22,1.31],eye4[i])
    elif tag.startswith('trap'): W[:,ID['spine_03']]+=.6*w;W[:,ID['shoulder_'+tag[-1]]]+=.4*w
    elif tag=='neck': W[:,ID['spine_03']]+=w*np.clip((1.45-V[:,1])/.05,0,1);W[:,ID['neck']]+=w*np.clip((V[:,1]-1.40)/.05,0,1)
    else: W[:,ID[tag]]+=w
W/=np.maximum(1e-9,W.sum(1,keepdims=True));fing=np.abs(V[:,0])>.545
for _ in range(6): W=np.where(fing[:,None],W,.5*W+.5*(adj@W)/deg[:,None])
idx=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,idx,1);w/=w.sum(1,keepdims=True);wq=np.round(w*255).astype(int);wq[:,0]+=255-wq.sum(1)
# --- colour
def col(h):return np.array([h>>16,h>>8&255,h&255])/255
x,y,z=V.T;side=np.sign(x)
part=np.array([t.rsplit('_',1)[0] if t and t[-2:] in('_l','_r') else t for t in tagof],dtype=object)
isarm=np.isin(part,['upperarm','lowerarm']);ishand=np.array([('hand' in t) or any(f in t for f in('thumb','index','middle','ring','pinky')) for t in part]);isleg=np.isin(part,['upperleg','lowerleg','foot','ball'])
body=~(isarm|ishand|isleg|inhood)
# Metres along each limb from its top.
al=np.zeros(n);ll=np.zeros(n)
for k,s in(('l',1),('r',-1)):
    a,b,c_=J['upperarm_'+k],J['lowerarm_'+k],J['hand_'+k];m=side==s
    t1=(V-a)@((b-a)/np.linalg.norm(b-a));t2=(V-b)@((c_-b)/np.linalg.norm(c_-b));al=np.where(m,np.where(part=='lowerarm',np.linalg.norm(b-a)+t2,t1),al)
glove=ishand|((part=='lowerarm')&(al>.405));boot=isleg&(y<J['lowerleg_l'][1]-.150+.004);sole=isleg&(y<.022)
ang=np.arctan2(x-side*.10,z) # round a leg
def paint(mask,h):
    global c
    c=np.where(mask[:,None],col(h),c)
def line(mask,d,h):   # within a region, where the distance d (metres) is under 0, softly
    global c
    a=np.clip(.5-d/.0075,0,1)*mask;c=c+(col(h)-c)*a[:,None]
def band(v,at,half): return np.abs(v-at)-half
def rings(v,every,half,shift=0): return (np.abs(((v/every+shift)%1)-.5)*every)-half
diag=(y-1.20-.62*x)*.85   # a sash from the right hip to the left shoulder
belt=body&(np.abs(x)<.2); limbr=.055*np.abs(np.angle(np.exp(1j*(ang*side-1.45))))
if SOL:
    c=np.broadcast_to(col(0xf5efe2),(n,3)).copy(); A_,D_,G_=0xef8a1c,0x3a2230,0xffc53a
    # Amber over the shoulders, coming to a point at the middle of the chest.
    line(body&(y>1.15),(1.300+.62*np.abs(x))-y,A_)
    paint((part=='trapl')|(part=='trapr')|(part=='neck'),A_); line(part=='upperarm',al-.045,A_); line(part=='upperarm',band(al,.052,.006),G_)
    line(body,np.abs(x)*-1+.108-.25*(y-1.2)*0,A_) if not KID else None
    line(body|isleg&(y>.90),y-1.030+.55*np.abs(x)*0,0xf5efe2)
    line(body,band(y,1.045,.017),G_); line(body&(z>0),np.maximum(band(y,1.045,.026),np.abs(x)-.026),A_)
    line(isleg&~boot,limbr-.014,A_)
    line(isarm,.375-al,A_); line(isarm,band(al,.375,.007),G_); paint(ishand,A_); paint(boot,A_)
    line(boot,band(y,.300+.0*x,.0),G_); line(boot&(z>0),(y-.30)*0+np.abs(x-side*.092)-.012,G_); line(isleg,y-.022,D_)
elif WHO=='jose':
    c=np.broadcast_to(col(0x24479a),(n,3)).copy()
    line(body,1.052-y,0xc22a2f); line(body&(y>1.05),band(diag,0,.026),0xf0ead8); paint((isarm|(part=='trapl')|(part=='trapr'))&(side>0),0xc22a2f)
    line(isarm,band(al,.15,.010),0xf0ead8); line(isleg&~boot,limbr-.012,0xf0ead8); line(body,band(y,1.050,.012),0xe8b32e)
    line(isarm,.405-al,0xc22a2f); paint(ishand|boot,0xc22a2f); line(boot,band(y,.20+.45*np.abs(x-side*.092),.008),0xf0ead8); line(isleg,y-.022,0xf0ead8)
elif WHO=='leandro':
    c=np.broadcast_to(col(0x1b1c22),(n,3)).copy()
    line(body&(y>1.04),band(np.abs(x),.105-.35*(y-1.2),.0065),0xc4232b); line(isarm,rings(al+.012*np.sin(z*60),.135,.0085),0xc4232b)
    line(isleg&~boot,limbr-.010,0xc4232b); line(body,band(y,1.045,.010),0xc4232b)
    line(isarm,.405-al,0xc4232b); paint(ishand|boot,0xc4232b); line(boot&(z>0),np.abs(x-side*.092)-.020,0x1b1c22); line(isleg,y-.022,0xe9e6df); paint(inhood,0xb01f28)
else:
    c=np.broadcast_to(col(0xf1eeea),(n,3)).copy()
    paint(isleg,0x43294f); line(body,y-1.02+.10*np.abs(x),0x43294f); line(body&(y>1.0),band(diag,.02,.030),0xe2508f)
    line(isarm,rings(al+.006*np.sin(z*50),.118,.016),0xe2508f); line(isleg&~boot,limbr-.014,0xe2508f)
    paint(ishand,0xf1eeea); paint(boot,0xe2508f); line(boot,band(y,.24,.014),0xf1eeea); line(isleg,y-.022,0xf1eeea); paint(inhood,0xf1eeea)
    centre=np.array([0,1.44,-.045]);paint(inhood&(((V-centre)*[1,.2,1]*N).sum(1)<0),0xe2508f)
c=c**1.45*.96
c=c.astype(float)
# Seams and hollows darken a little; the edges of colours are inked.
M=V.copy()
for _ in range(14): M=.5*M+.5*(adj@M)/deg[:,None]
cut=np.einsum('ij,ij->i',V-M,N)/.0022;occ=np.clip(-cut*.55,0,.75);c=np.clip(c*(1+.10*np.clip(cut,-1,1))[:,None],0,1)

kind=np.zeros(n,int)
VV,CC,OO,II,WW,KK,TT=[V],[c],[occ],[idx],[wq],[kind],[Tr];cnt=n
# --- the family's star, laid on the chest, crisp
surf=cKDTree(V[:nb])
def laid(px,py,back=False):
    d=np.array([0,0,-1. if back else 1.]);o=np.array([px,py,0.])
    for s in np.arange(.24,0,-.0015):
        q=o+d*s;dd,i=surf.query(q)
        if (V[i]-q)@N[i]>=0 or dd<.0012:return q+d*.0022,i
    return o+d*.1,0
def star(cx,cy,R0,colour,back=False,bolt=0x17181d,poly_=None):
    global cnt
    pts=[];P=[];I=[];m=26;f=1
    poly=[(R0*(1 if i%2==0 else .47)*np.sin(i*np.pi/5),R0*(1 if i%2==0 else .47)*np.cos(i*np.pi/5)) for i in range(10)]
    rings=[0,.25,.5,.75,1]
    def emit(poly,rings,colour,lift):
        global cnt
        k=len(poly);sub=4;ring=[]
        ox=[]
        for i in range(k):
            for j in range(sub):
                a,b=poly[i],poly[(i+1)%k];ox.append((a[0]+(b[0]-a[0])*j/sub,a[1]+(b[1]-a[1])*j/sub))
        mx=np.mean([p[0] for p in poly]);my=np.mean([p[1] for p in poly]);V_=[];tri=[];ii=[]
        for r in rings:
            for q in ox:
                p,i=laid(cx+mx+(q[0]-mx)*r,cy+my+(q[1]-my)*r,back);p=p+np.array([0,0,-lift if back else lift]);V_.append(p);ii.append(i)
        L=len(ox)
        for a in range(len(rings)-1):
            for j in range(L):
                x0=a*L+j;x1=a*L+(j+1)%L
                for t in([x0,x1,x0+L],[x1,x1+L,x0+L]): tri.append(t if not back else t[::-1])
        V_=np.array(V_);tri=np.array(tri);fn=np.cross(V_[tri[:,1]]-V_[tri[:,0]],V_[tri[:,2]]-V_[tri[:,0]])
        if (fn[:,2].sum()<0)!=back: tri=tri[:,::-1]
        VV.append(V_);CC.append(np.broadcast_to(col(colour)**1.45*.96,(len(V_),3)));OO.append(np.zeros(len(V_)));II.append(idx[ii]);WW.append(wq[ii]);KK.append(np.zeros(len(V_),int));TT.append(tri+cnt);cnt+=len(V_)
    if poly_:
        for q,h,li in poly_: emit(q,rings,h,li)
        return
    emit([(p[0]*1.16,p[1]*1.16) for p in poly],rings,bolt,0);emit(poly,rings,colour,.0012)
    b=R0*.62
    for q in([(-.10*b,1.0*b),(.42*b,1.0*b),(.10*b,.16*b),(-.36*b,-.02*b)],[(-.12*b,.16*b),(.42*b,.20*b),(-.30*b,-1.05*b),(-.06*b,-.10*b)]): emit(q,rings,bolt,.0024)
def sun(cx,cy,R0):
    global cnt
    st=globals()['star'];m=32
    ray=[(R0*(1 if i%4 in(0,) else .80 if i%4 in(1,3) else .66)*np.sin(i*2*np.pi/m),R0*(1 if i%4 in(0,) else .80 if i%4 in(1,3) else .66)*np.cos(i*2*np.pi/m)) for i in range(m)]
    disc=[(R0*.44*np.sin(i*2*np.pi/16),R0*.44*np.cos(i*2*np.pi/16)) for i in range(16)]
    star(cx,cy,R0,0,poly_=[([(p[0]*1.18,p[1]*1.18) for p in ray],0x3a2230,0),(ray,0xffc53a,.0012),(disc,0xef6a1c,.0024)])
if SOL: sun(0,1.300 if not KID else 1.285,.070 if not KID else .062)
else: star(0,1.322 if not F else 1.335,.056 if not F else .046,dict(jose=0xf4c430,leandro=0xc4232b,bruna=0xe2508f)[WHO],bolt=dict(jose=0x1d2f6a,leandro=0x0c0c10,bruna=0x3a2446)[WHO] if WHO!='leandro' else 0xf0ead8)
if KID and not SOL: star(0,1.30,.075,0xf4c430,True,0x1d2f6a)
V,c,occ,idx,wq,kind,Tr=[np.concatenate(q) for q in(VV,CC,OO,II,WW,KK,TT)];n=len(V)
q=lambda v:np.clip(np.round(v*15000),-32767,32767).astype('<i2')
blob=struct.pack('<4sII',b'GLM1',n,len(Tr))+q(V).tobytes()+np.round(np.clip(c,0,1)*255).astype('u1').tobytes()+np.round(occ*255).astype('u1').tobytes()+idx.astype('u1').tobytes()+wq.astype('u1').tobytes()+kind.astype('u1').tobytes()+np.zeros((n,2),'u1').tobytes()
if len(blob)%4:blob+=b'\0'*(4-len(blob)%4)
assert n<65536
blob+=Tr.astype('<u2').tobytes();open(f'/home/claude/earthtojake/swingverse/art/people/{"sol-"+dict(jose="crianca",leandro="homem",bruna="mulher")[WHO] if SOL else "traje-"+WHO}.bin','wb').write(blob);print(WHO,n,len(Tr),len(blob),V.min(0),V.max(0))
