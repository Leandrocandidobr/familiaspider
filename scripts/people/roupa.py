# The boys' own clothes: a big tee, bare arms, loose trousers or shorts and
# their shoes. As traje.py, the family's second suits: a body per person over the game's
# skeleton (bind pose, metres), without a head: form.js adds the person's own.
# usage: python3 roupa.py hicaro|miguel   (needs /tmp/jose.json)
import json,struct,sys,numpy as np
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
WHO=sys.argv[1]; RIG=json.load(open('/tmp/jose.json'))['J']
J={k:np.array(v[1:]) for k,v in RIG.items()}; ID={k:v[0] for k,v in RIG.items()}
F=False; KID=False; HOODED=False; TALL=WHO=='hicaro'; HEM=.800 if TALL else .815; SLEEVE=.236 if TALL else .215
arm=.80 if TALL else .78; leg=1.0; wide=1.0; SKIN={'hicaro':0xc08a5e,'miguel':0xf3cdb0}[WHO]
prims=[]
def cone(a,b,ra,rb,tag): prims.append((np.array(a,float),np.array(b,float),ra,rb,tag,np.ones(3)))
def ball(c,r,tag): r=np.array(r,float);m=r.min();prims.append((np.array(c,float),np.array(c,float),m,m,tag,m/r))
T='trunk'
# The tee: boxy, off the shoulder, falling straight to a wide hem.
# (one lofted surface, so that it hangs straight, with a few folds.)
Y_=[.70,.80,.90,1.00,1.10,1.20,1.29,1.345,1.385,1.42,1.45]
W_=[.198,.194,.184,.169,.159,.158,.160,.156,.132,.092,.064]
D_=[.124,.122,.114,.106,.102,.103,.102,.094,.080,.066,.056]
k_=1.0 if TALL else .97
def loft(p,which):
    if which==T:
        x,y,z=p[...,0],p[...,1],p[...,2]+.004
        w=np.interp(y,Y_,W_)*k_;d=np.interp(y,Y_,D_)*k_;a=np.arctan2(x/w,z/d);low=np.clip((1.24-y)/.40,0,1)
        fold=.0045*low*np.sin(7*a+2.1*np.sin(9*y))+.0035*low**2*np.sin(12*a+1.3)+.0028*np.sin(26*(y+.55*np.abs(x)))*np.exp(-((y-1.02)/.10)**2)
        r_=(np.abs(x/w)**2.35+np.abs(z/d)**2.35)**(1/2.35)
        q=(r_-1)*.5*(w+d)*.92-fold
        return np.maximum(q,np.maximum(HEM-y,y-1.445))
    k=which[-1];s=1 if k=='l' else -1;n=np.array([s*.707,.707,0])*(.016*arm);sh,el=J['upperarm_'+k]+n,J['lowerarm_'+k]+n*.4;u=(el-sh)/np.linalg.norm(el-sh)
    v=p-sh;t=v@u;rad=v-t[...,None]*u;ang=np.arctan2(rad[...,2],rad[...,1]);R=np.interp(t,[-.045,.0,.05,.12,SLEEVE+.03],[.030,.052,.063,.066,.074] if TALL else [.028,.050,.060,.062,.069])
    R=R+.0030*np.sin(5*ang+20*t)*np.clip(t/.15,0,1)
    return np.maximum(np.linalg.norm(rad,axis=-1)-R,np.maximum(t-SLEEVE-.03,-.03-t))
prims.append((np.array([-.20,HEM,-.13]),np.array([.20,1.45,.13]),0,None,T,np.ones(3)))
for s in(1,-1):
    cone((s*.05,1.425,-.012),(s*.150,1.392,-.004),.046,.056,'trap'+('l' if s>0 else 'r'))
cone((0,1.40,-.006),(0,1.446,-.002),.066,.062,'neck')
for k,s in(('l',1),('r',-1)):
    n=np.array([s*.707,.707,0])*(.016*arm)
    sh,el,ha=J['upperarm_'+k]+n,J['lowerarm_'+k]+n*.4,J['hand_'+k]
    u=(el-sh)/np.linalg.norm(el-sh);w=(ha-el)/np.linalg.norm(ha-el);z=np.array([0,0,1.]);U,L,H='upperarm_'+k,'lowerarm_'+k,'hand_'+k
    # The sleeve, loose to the elbow; the bare arm out of it.
    prims.append((sh-u*.05,sh+u*(SLEEVE+.05),0,None,'sleeve_'+k,np.ones(3)))
    cone(sh+u*.10,el,.041*arm/.8,.036*arm/.8,U); cone(el,el+w*.07,.036*arm/.8,.039*arm/.8,L); cone(el+w*.06,ha-w*.012,.039*arm/.8,.0275*arm/.8,L)
    hi,kn,an,bl=(J[x+k] for x in('upperleg_','lowerleg_','foot_','ball_'))
    q=(kn-hi)/np.linalg.norm(kn-hi);c=(an-kn)/np.linalg.norm(an-kn);U,L,Q='upperleg_'+k,'lowerleg_'+k,'foot_'+k
    if TALL:
        # Wide jeans, breaking over the shoe.
        cone(hi+[-s*.020,-.01,0],hi*.55+kn*.45,.074,.088,U); cone(hi*.55+kn*.45,kn,.088,.086,U); cone(kn,an+[0,-.035,.004],.088,.092,L); cone(kn+c*.06-z*.02,an-c*.05-z*.010,.074,.080,L)
        for a_,R_ in((.268,.097),(.312,.101),(.350,.098)): ball(kn+c*a_+z*.004,(R_,.020,R_),L)
        ball(kn+z*.012,(.092,.060,.090),L)
        # A thick white trainer.
        cone(an+[0,-.095,-.018],bl+[0,.022,.0],.047,.046,Q); cone(an+[0,-.060,.0],bl+[0,.052,.0],.044,.036,Q); ball(bl+[0,.026,.048],(.049,.038,.056),'ball_'+k); ball(bl+[0,.010,.020],(.055,.016,.105),Q); ball(an+[0,-.125,-.022],(.050,.020,.058),Q)
    else:
        # Shorts to the knee, bare shins, and clogs.
        cone(hi+[-s*.020,-.01,0],hi*.55+kn*.45,.072,.086,'short_'+k); cone(hi*.55+kn*.45,kn+[0,.030,.004],.086,.090,'short_'+k)
        cone(kn+[0,.06,0],kn,.050,.047,U); ball(kn+z*.008,(.044,.048,.046),L); cone(kn,kn+c*.12-z*.008,.045,.046,L); cone(kn+c*.12-z*.010,an-c*.01,.046,.032,L); cone(an,an+[0,-.07,.01],.034,.036,Q)
        ball(bl+[0,.034,.010],(.056,.044,.080),Q); ball(bl+[s*.004,.030,.052],(.056,.040,.050),'ball_'+k); cone(an+[0,-.100,-.018],bl+[0,.026,-.02],.044,.050,Q); ball(bl+[0,.008,-.004],(.058,.014,.100),Q); ball(an+[0,-.128,-.030],(.050,.017,.050),Q)
        for a_ in range(10):
            t0,t1=(a_/10*np.pi-np.pi/2+np.pi),((a_+1)/10*np.pi-np.pi/2+np.pi);o=an+np.array([0,-.052,-.010]);R_=.050
            cone(o+[R_*np.sin(t0+np.pi/2-np.pi/2),.0,R_*np.cos(t0)*1.0],o+[R_*np.sin(t1),.0,R_*np.cos(t1)],.0085,.0085,Q)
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
def sd(p,a,b,ra,rb,sq,tag=None):
    if rb is None: return loft(p,tag)
    q=(p-a)*sq;e=(b-a)*sq;L=e@e;t=np.clip((q@e)/L,0,1) if L>1e-9 else np.zeros(p.shape[:-1])
    return np.linalg.norm(q-t[...,None]*e,axis=-1)-(ra+(rb-ra)*t)
def surface(prims,lo,hi,H,K):
    lo=np.array(lo);hi=np.array(hi);N=np.ceil((hi-lo)/H).astype(int);ax=[lo[i]+H*np.arange(N[i]) for i in range(3)]
    G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype(np.float32);acc=np.zeros(G.shape[:3])
    for a,b,ra,rb,tag,sq in prims:
        m=np.minimum(a,b)-.17;M=np.maximum(a,b)+.17;i0=np.maximum(0,((m-lo)/H).astype(int));i1=np.minimum(N,((M-lo)/H).astype(int)+1)
        s=tuple(slice(i0[i],i1[i]) for i in range(3));k=.0035 if any(x in tag for x in('_01_','_02_','_03_')) else K
        acc[s]+=np.exp(-np.clip(sd(G[s],a,b,ra,rb,sq,tag),-.2,.3)/k)**(k/K)
    V,T,_,_=marching_cubes(-K*np.log(acc+1e-12),0,spacing=(H,H,H));V=V+lo;T=T[:,::-1]
    f=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
    if np.einsum('ij,ij->i',f,V[T[:,0]]).sum()<0:T=T[:,::-1]
    return V,T
main=[p for p in prims if p[4]!='hood'];hood=[p for p in prims if p[4]=='hood']
V,Tr=surface(main,[-.66,-.02,-.26],[.66,1.56,.30],.0074,.0085)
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
    d=sd(V,a,b,ra,rb,sq,tag);d=np.where(inhood==(tag=='hood'),d,9)
    hit=d<best;best=np.where(hit,d,best);tagof[hit]=tag
    w=np.exp(-np.clip(d,-.05,.3)/.012)
    if tag=='hood': W[:,ID['spine_03']]+=w
    elif tag==T:
        for i,r in enumerate(R): W[:,ID[r]]+=w*np.interp(V[:,1],[1.01,1.12,1.22,1.31],eye4[i])
    elif tag.startswith('trap'): W[:,ID['spine_03']]+=.6*w;W[:,ID['shoulder_'+tag[-1]]]+=.4*w
    elif tag=='neck': W[:,ID['spine_03']]+=w*np.clip((1.45-V[:,1])/.05,0,1);W[:,ID['neck']]+=w*np.clip((V[:,1]-1.40)/.05,0,1)
    elif tag.startswith('sleeve'): W[:,ID['upperarm_'+tag[-1]]]+=w
    elif tag.startswith('short'): W[:,ID['upperleg_'+tag[-1]]]+=w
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
ang=np.arctan2(x-side*.10,z)
sleeve=part=='sleeve';short=part=='short'
def paint(mask,h):
    global c
    c=np.where(mask[:,None],col(h),c)
def line(mask,d,h):   # within a region, where the distance d (metres) is under 0, softly
    global c
    a=np.clip(.5-d/.0075,0,1)*mask;c=c+(col(h)-c)*a[:,None]
def band(v,at,half): return np.abs(v-at)-half
def rings(v,every,half,shift=0): return (np.abs(((v/every+shift)%1)-.5)*every)-half
leaf=np.isin(part,['trapl','trapr'])|np.isin(tagof,['trapl','trapr'])
tee=(tagof==T)|leaf|sleeve|(tagof=='neck'); bare=isarm.copy()
foot=np.isin(part,['foot','ball'])|(isleg&(y<(.118 if TALL else .098)))
along=np.zeros(n)
for k,s_ in(('l',1),('r',-1)):
    a,b=J['upperarm_'+k],J['lowerarm_'+k];m=side==s_;along=np.where(m,(V-a)@((b-a)/np.linalg.norm(b-a)),along)
bare|=sleeve&(along>SLEEVE+.034)
up_=(~isarm)&(y>HEM+.004);tee|=up_;tee&=~bare;isleg&=~up_;short&=~up_
if not TALL:
    sock=foot&(y>.101);foot&=~sock
foot&=~up_
if TALL:
    c=np.broadcast_to(col(0x5f7ea6),(n,3)).copy()
    leg_=isleg&~foot
    # Worn pale down the front of the leg, darker at the seams, and stitched.
    line(leg_&(z>.0),np.abs(x-side*.10)-.034-.012*np.sin(y*21),0x86a3c6); line(leg_,.006-np.abs(np.abs(ang)-1.57)*.09,0x4a668c); line(leg_&(z>0),band(y,.60,.0035),0x47628a)
    paint(foot,0xf1efe9); line(foot,y-.028,0xcfd3d8); line(foot&(z>.03),band(y-.42*(z-.05),.062,.006),0x24262c); line(foot,band(y,.034,.0028),0x9aa0a8)
    paint(tee,0xf6f3ec); line(tee,y-HEM-.012,0xe2ddd2); line(sleeve,SLEEVE+.016-along,0xe2ddd2)
else:
    c=np.broadcast_to(col(0x2b3038),(n,3)).copy()
    line(short,band(np.abs(ang*side-1.5)*.09,0,.012),0xb9f23f); line(short,y-.520,0x1d2127)
    paint(isleg&~foot,SKIN)
    paint(foot,0x8fd63a); line(foot,y-.024,0x74b52c)
    # The clog's holes, and its strap.
    for hx in(-.028,0,.028):
        for hz in(.070,.094,.118): line(foot&(y>.052),np.sqrt((x-side*.085-hx)**2+(z-hz)**2)-.0062,0x3b6416)
    line(foot&(z<.01),band(y,.095,.012),0x74b52c)
    paint(tee,0x1d3a78); line(tee,y-HEM-.012,0x16306a); line(sleeve,SLEEVE+.016-along,0xb9f23f)
c=c**1.45*.96
skin_=bare|(isleg&~foot&(not TALL)&~short&(y<.535))|((not TALL)&isleg&~foot&(y<.2))
c=np.where(skin_[:,None],col(SKIN),c)
c=c.astype(float)
# Seams and hollows darken a little; the edges of colours are inked.
M=V.copy()
for _ in range(14): M=.5*M+.5*(adj@M)/deg[:,None]
cut=np.einsum('ij,ij->i',V-M,N)/.0022;occ=np.clip(-cut*.55,0,.75);c=np.clip(c*(1+.10*np.clip(cut,-1,1))[:,None],0,1)

kind=np.where(skin_,7,0)
VV,CC,OO,II,WW,KK,TT=[V],[c],[occ],[idx],[wq],[kind],[Tr];cnt=n
# --- the family's star, laid on the chest, crisp
surf=cKDTree(V[:nb])
def laid(px,py,back=False):
    d=np.array([0,0,-1. if back else 1.]);o=np.array([px,py,0.])
    for s in np.arange(.24,0,-.0015):
        q=o+d*s;dd,i=surf.query(q)
        if (V[i]-q)@N[i]>=0 or dd<.0012:return q+d*.0022,i
    return o+d*.1,0
def star(cx,cy,R0,colour,back=False,bolt=0x17181d):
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
                p,i=laid(cx+mx+(q[0]-mx)*r,cy+my+(q[1]-my)*r,back);p=p+np.array([0,0,-(lift*1.8+.0016) if back else lift*1.8+.0016]);V_.append(p);ii.append(i)
        L=len(ox)
        for a in range(len(rings)-1):
            for j in range(L):
                x0=a*L+j;x1=a*L+(j+1)%L
                for t in([x0,x1,x0+L],[x1,x1+L,x0+L]): tri.append(t if not back else t[::-1])
        V_=np.array(V_);tri=np.array(tri);fn=np.cross(V_[tri[:,1]]-V_[tri[:,0]],V_[tri[:,2]]-V_[tri[:,0]])
        if (fn[:,2].sum()<0)!=back: tri=tri[:,::-1]
        VV.append(V_);CC.append(np.broadcast_to(col(colour)**1.45*.96,(len(V_),3)));OO.append(np.zeros(len(V_)));II.append(idx[ii]);WW.append(wq[ii]);KK.append(np.zeros(len(V_),int));TT.append(tri+cnt);cnt+=len(V_)
    emit([(p[0]*1.16,p[1]*1.16) for p in poly],rings,bolt,0);emit(poly,rings,colour,.0012)
    b=R0*.62
    for q in([(-.10*b,1.0*b),(.42*b,1.0*b),(.10*b,.16*b),(-.36*b,-.02*b)],[(-.12*b,.16*b),(.42*b,.20*b),(-.30*b,-1.05*b),(-.06*b,-.10*b)]): emit(q,rings,bolt,.0024)
if TALL:
    star(0,1.255,.120,0x24262c,True,0xf6f3ec); star(.078,1.318,.026,0x24262c,False,0xf6f3ec)
    # The silver chain, over the tee.
    pts=[]
    for t_ in np.linspace(-1,1,45):
        px=.074*np.sin(t_*np.pi/2)*(1 if abs(t_)<.98 else 1);py=1.262+.165*(abs(t_)**2.1);p,i=laid(px,py);pts.append((p+np.array([0,0,.0012]),i))
    P_=np.array([p for p,_ in pts])
    for _ in range(3): P_[1:-1]=.5*P_[1:-1]+.25*(P_[:-2]+P_[2:])
    V_,tri,ii=[],[],[];m=6
    for a_,(p,(q_,i)) in enumerate(zip(P_,pts)):
        t_=P_[min(a_+1,len(P_)-1)]-P_[max(a_-1,0)];t_/=np.linalg.norm(t_);n1=np.cross(t_,[0,0,1.]);n1/=np.linalg.norm(n1);n2=np.cross(t_,n1);R_=.0046*(1+.28*(a_%2))
        for b_ in range(m): V_.append(p+R_*(np.cos(b_*2*np.pi/m)*n1+np.sin(b_*2*np.pi/m)*n2));ii.append(i)
    for a_ in range(len(P_)-1):
        for b_ in range(m):
            p0,p1=a_*m+b_,a_*m+(b_+1)%m
            for t_ in([p0,p0+m,p1],[p1,p0+m,p1+m]): tri.append(t_)
    V_=np.array(V_);tri=np.array(tri);fn=np.cross(V_[tri[:,1]]-V_[tri[:,0]],V_[tri[:,2]]-V_[tri[:,0]]);mid=np.repeat(P_,m,0)
    if (fn*(V_[tri[:,0]]-mid[tri[:,0]])).sum()<0: tri=tri[:,::-1]
    VV.append(V_);CC.append(np.broadcast_to(col(0xd9dde2),(len(V_),3)));OO.append(np.zeros(len(V_)));II.append(idx[ii]);WW.append(wq[ii]);KK.append(np.full(len(V_),2));TT.append(tri+cnt);cnt+=len(V_)
else:
    star(0,1.268,.086,0xb9f23f,False,0x10203f); star(0,1.255,.110,0xb9f23f,True,0x10203f)
V,c,occ,idx,wq,kind,Tr=[np.concatenate(q) for q in(VV,CC,OO,II,WW,KK,TT)];n=len(V)
q=lambda v:np.clip(np.round(v*15000),-32767,32767).astype('<i2')
blob=struct.pack('<4sII',b'GLM1',n,len(Tr))+q(V).tobytes()+np.round(np.clip(c,0,1)*255).astype('u1').tobytes()+np.round(occ*255).astype('u1').tobytes()+idx.astype('u1').tobytes()+wq.astype('u1').tobytes()+kind.astype('u1').tobytes()+np.zeros((n,2),'u1').tobytes()
if len(blob)%4:blob+=b'\0'*(4-len(blob)%4)
assert n<65536
blob+=Tr.astype('<u2').tobytes();open(f'/home/claude/earthtojake/swingverse/art/people/traje-{WHO}.bin','wb').write(blob);print(WHO,n,len(Tr),len(blob),V.min(0),V.max(0))
