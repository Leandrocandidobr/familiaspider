# Father Christmas, well and ill, sculpted: a field of soft shapes, coloured by
# what each point is nearest to, turned into a mesh and made light.
#   python3 scripts/people/noel.py   ->  art/people/noel.bin
import json,struct,os,numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs
hexc=lambda h:np.array([(h>>16)/255,(h>>8&255)/255,(h&255)/255])
rs=np.random.default_rng(4)
# Smooth value noise, for fur and cloth.
_g=rs.random((32,32,32))
def noise(p):
    i=np.floor(p).astype(int);f=p-i;f=f*f*(3-2*f);o=0
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1):
                w=(f[...,0] if dx else 1-f[...,0])*(f[...,1] if dy else 1-f[...,1])*(f[...,2] if dz else 1-f[...,2])
                o=o+w*_g[(i[...,0]+dx)&31,(i[...,1]+dy)&31,(i[...,2]+dz)&31]
    return o*2-1
def fur(p,s): return .6*np.abs(noise(p*s))+.4*np.abs(noise(p*s*2.1+7))
def ell(p,c,r):
    r=np.array(r,float);q=(p-np.array(c,float))/r;l=np.linalg.norm(q,axis=-1);g=np.linalg.norm(q/r,axis=-1)
    return l*(l-1)/np.maximum(g,1e-6)
def cap(p,a,b,ra,rb):
    a=np.array(a,float);b=np.array(b,float);e=b-a;t=np.clip(((p-a)@e)/(e@e),0,1)
    return np.linalg.norm(p-a-t[...,None]*e,axis=-1)-(ra+(rb-ra)*t)
def box(p,c,h,r):
    q=np.abs(p-np.array(c,float))-np.array(h,float)+r
    return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def ring(p,c,R,r,sz=1.):
    q=p-np.array(c,float);return np.hypot(np.hypot(q[...,0],q[...,2]/sz)-R,q[...,1])-r
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def sm(ds,k):
    o=ds[0]
    for d in ds[1:]:o=smin(o,d,k)
    return o
def smax(a,b,k): return -smin(-a,-b,k)
parts={}
# `layers(p)` -> list of (distance, colour or colour field, glow)
def sculpt(name,layers,lo,hi,H,tris,light=None,occ=1.,smooth=2):
    lo=np.array(lo,float);hi=np.array(hi,float);N=np.ceil((hi-lo)/H).astype(int)
    G=np.stack(np.meshgrid(*[lo[i]+H*np.arange(N[i]) for i in range(3)],indexing='ij'),-1)
    D=np.minimum.reduce([l[0] for l in layers(G)])
    V,F,_,_=marching_cubes(D,0,spacing=(H,H,H));V=V+lo
    f=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    if np.einsum('ij,ij->i',f,V[F[:,0]]-V.mean(0)).sum()<0:F=F[:,::-1]
    for q,t in((name,tris),(name+'_',light)):
        if not t:continue
        W,T=(V.astype(np.float32),F.astype(np.int32))
        if len(T)>t:W,T=fs.simplify(W,T,1-t/len(T),agg=3 if t>5000 else 8)
        e=H*.8;at=lambda P:np.minimum.reduce([l[0] for l in layers(P)])
        n=np.stack([at(W+[e,0,0])-at(W-[e,0,0]),at(W+[0,e,0])-at(W-[0,e,0]),at(W+[0,0,e])-at(W-[0,0,e])],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9
        L=layers(W.astype(float));d=np.stack([l[0] for l in L],-1);k=d.argmin(-1);c=np.zeros((len(W),3));g=np.zeros(len(W))
        for i,l in enumerate(L):
            m=k==i;col=l[1];c[m]=col[m] if getattr(col,'ndim',1)>1 else col;g[m]=l[2]
        # Shade where the shape folds in on itself.
        ao=np.ones(len(W))
        for r in(3,7,14):ao*=np.clip(.45+.55*at(W+n*r*H)/(r*H),.35,1)**.5
        c=c*(ao[:,None]*occ+(1-occ))
        parts[q]=(W,n,np.clip(c,0,1),g,T);print(q,len(W),len(T))
RED,DEEP=hexc(0xb3161d),hexc(0x74090f);FUR=hexc(0xf4efe4);BLACK=hexc(0x1b1720);GOLD=hexc(0xe3ad2c)
mixc=lambda a,b,t:a+(b-a)*np.clip(t,0,1)[...,None]
# ---- the body, in metres round the middle, from the belly up
def body_base(p):
    d=sm([ell(p,(0,1.30,.26),(2.62,2.15,2.30)),ell(p,(0,-.6,.1),(2.35,1.7,2.05)),ell(p,(0,3.25,.0),(1.90,1.45,1.42))],.9)
    return sm([d,ell(p,(1.52,3.82,-.05),(.92,.80,.84)),ell(p,(-1.52,3.82,-.05),(.92,.80,.84)),ell(p,(0,4.45,.05),(1.0,.62,.95))],.42)
def body(p):
    b=body_base(p);x,y,z=p[...,0],p[...,1],p[...,2];th=np.arctan2(x,z)
    fold=.050*np.sin(th*17+2.4*noise(p*.9))*np.exp(-np.abs(y-.72)/.50)+.045*np.sin((y*4.2+np.abs(x)*2.2)+2*noise(p*1.1))*np.exp(-((np.abs(x)-1.35)**2+(y-3.0)**2)/.55)+.018*noise(p*2.3)
    coat=b+fold
    line=np.abs(x+.05*np.sin(y*3))
    trim=smax(b-.13-.10*fur(p,3.4),np.maximum(line-.33,-z),.10)
    collar=ring(p,(0,4.62,.12),1.0,.33,.95)-.12*fur(p,3.2)
    belt=smax(b-.085,np.abs(y-.72)-.27,.05)
    zf=2.60
    buckle=smax(box(p,(0,.72,zf),(.62,.46,.13),.10),-box(p,(0,.72,zf),(.38,.24,.4),.06),.05)
    pin=box(p,(.12,.72,zf+.05),(.34,.055,.09),.04)
    L=[(coat,mixc(DEEP,RED,.72+6*fold+.35*noise(p*1.7)),0.),(trim,mixc(hexc(0xd9d2c4),FUR,.35+1.1*fur(p,3.4)),0.),(collar,mixc(hexc(0xd9d2c4),FUR,.35+1.1*fur(p,3.2)),0.),(belt,hexc(0x231d22),0.),(buckle,GOLD,0.),(pin,GOLD,0.)]
    for yy in(1.75,2.65,3.5):
        zz=2.66 if yy<2 else 2.28 if yy<3 else 1.68
        L.append((ell(p,(0,yy,zz+.02),(.17,.17,.12)),hexc(0x2a2228),0.))
    return L
sculpt('body',body,(-3.1,-1.6,-2.5),(3.1,5.25,3.05),.062,15000,1500)
# ---- the head: one unit is a tenth of a person
def beard(p,ill):
    x,y,z=p[...,0],p[...,1],p[...,2]
    fan=np.arctan2(x,.16-y);strand=np.abs(np.sin(fan*(13 if ill else 11)+3.2*noise(p*np.array([14,9,14]))+.8*np.sin(y*40)))
    long=.215 if ill else .235
    v=sm([ell(p,(0,.012,.066),(.092,.070,.058)),ell(p,(0,-.055,.074),(.080,.085,.052)),ell(p,(0,-long+.085,.082),(.048,.085,.038)),
        cap(p,(.098,.120,.012),(.070,.020,.055),.022,.044),cap(p,(-.098,.120,.012),(-.070,.020,.055),.022,.044)],.035)
    if ill:
        for s,w,l in((-1,.060,.030),(1,.055,.045),(-1,.028,.062),(1,.020,.070)):v=smin(v,cap(p,(s*w,-.075,.078),(s*(w+.012),-.13-l,.074),.026,.004),.016)
    return v-.0075*(1-strand)*np.clip((.115-y)*12,0,1),strand
def tash(p,ill):
    out=[]
    for s in(1,-1):
        if ill:d=sm([cap(p,(s*.006,.083,.127),(s*.040,.074,.126),.015,.019),cap(p,(s*.040,.074,.126),(s*.078,.030,.108),.019,.012),cap(p,(s*.078,.030,.108),(s*.088,-.030,.096),.012,.003)],.010)
        else:d=sm([cap(p,(s*.004,.082,.129),(s*.036,.068,.130),.016,.023),cap(p,(s*.036,.068,.130),(s*.076,.072,.110),.023,.014),cap(p,(s*.076,.072,.110),(s*.098,.098,.092),.014,.004)],.010)
        out.append(d)
    a=np.minimum(*out);return a-.0028*np.abs(np.sin((p[...,1]*(1 if ill else 1.6)+np.abs(p[...,0])*.9)*210))
def head(ill):
    def f(p):
        x,y,z=p[...,0],p[...,1],p[...,2];ax=np.abs(x);q=np.stack([ax,y,z],-1)
        skin=sm([ell(p,(0,.130,.002),(.106,.118,.112)),ell(q,(.054,.094,.070),(.040,.036,.038)),ell(p,(0,.060,.060),(.075,.050,.055))],.030)
        if ill:brow=cap(q,(.010,.160,.111),(.078,.196,.074),.017,.014)
        else:brow=cap(q,(.016,.178,.103),(.070,.176,.082),.012,.012)
        skin=smin(skin,brow,.018)
        skin=smax(skin,-ell(q,(.043,.146,.116),(.029,.022 if ill else .023,.020)),.012)
        nose=sm([cap(p,(0,.160,.108),(0,.122,.126),.011,.017),ell(p,(0,.112,.131),(.024,.020,.022)),ell(q,(.017,.106,.120),(.013,.011,.014))],.012)
        skin=smin(skin,nose,.010);skin=smin(skin,ell(q,(.108,.126,-.006),(.012,.030,.020)),.008)
        eye=ell(q,(.043,.146,.093),(.0265,.0255,.0245))
        # The lids, over the ball: angled down to the nose when he is ill.
        slope=(y-.1585+(-.33*(ax-.043) if ill else .10*np.abs(ax-.043)))
        lid=smax(ell(q,(.043,.146,.0925),(.0295,.0285,.0275)),-slope,.003)
        low=smax(ell(q,(.043,.146,.0925),(.0288,.0278,.0268)),(y-.1325-.10*(ax-.043)),.003)
        bd,st=beard(p,ill);ta=tash(p,ill)
        if ill:
            mouth=ell(p,(0,.036,.128),(.052,.026,.038));skin=smax(skin,-mouth,.006);bd=smax(bd,-mouth,.008)
            sk=mixc(hexc(0x2c2540),hexc(0x564a78),.35+.8*noise(p*22)+3*(y-.12));L=[(skin,sk,0.)]
            pupil=np.abs(ax-.041)/.0042+np.abs(y-.147)/.016
            iris=np.hypot(ax-.041,y-.147)
            ec=np.where((pupil<1)[...,None],hexc(0x0b1405),mixc(hexc(0xe9ff6a),hexc(0x7fdc1c),iris/.024));L.append((eye,hexc(0x9be82a),.75))
            L+=[(lid,hexc(0x3c3258),0.),(low,hexc(0x3c3258),0.)]
            L.append((ell(p,(0,.036,.098),(.050,.028,.016)),hexc(0x4a0612),0.))
            hair=mixc(hexc(0x55505a),hexc(0xb9b4b0),st);teeth=1e9
            for i in range(-4,5):
                t=i*.0102;yy=.0555-.10*t*t*8;teeth=np.minimum(teeth,cap(p,(t,yy,.133-.9*abs(t)**1.35*1.6),(t*.98,yy-(.024 if i%2 else .016),.137-.9*abs(t)**1.35*1.6),.0052,.0008))
            for i in range(-3,4):
                t=i*.0108+.004;teeth=np.minimum(teeth,cap(p,(t,.0165+.9*t*t,.128-1.1*abs(t)),(t,.032+.9*t*t,.134-1.1*abs(t)),.0048,.0008))
            L.append((teeth,hexc(0xf4ecd0),.05))
            eb=1e9
            for k in range(5):
                u=k/4;a=np.array([.014+.060*u,.170+.030*u,.119-.040*u]);eb=np.minimum(eb,cap(q,a,a+[.012,.013+.006*u,.004],.0085,.0015))
            L.append((eb,hexc(0x8f8a90),0.))
        else:
            mouth=ell(p,(0,.047,.128),(.030,.012,.030));bd=smax(bd,-mouth,.006)
            blush=np.exp(-((ax-.056)**2+(y-.098)**2)/.0011)*(z>.03);nz=np.exp(-(x**2+(y-.112)**2)/.0005)*(z>.11)
            L=[(skin,mixc(hexc(0xf0b890),hexc(0xe0705e),.62*blush+.55*nz),0.)]
            r=np.hypot(ax-.041,y-.147);ec=np.where((r<.0062)[...,None],hexc(0x101018),np.where((r<.0125)[...,None],hexc(0x2f6fb8),hexc(0xfbfaf6)))
            ec=np.where((np.hypot(ax-.037,y-.151)<.0030)[...,None],hexc(0xffffff),ec);L.append((eye,hexc(0xfbfaf6),0.))
            L+=[(lid,hexc(0xe3a27c),0.),(low,hexc(0xe8a884),0.),(ell(p,(0,.046,.110),(.028,.012,.016)),hexc(0x8a2a30),0.)]
            hair=mixc(hexc(0xcfcac2),hexc(0xffffff),.25+st)
            eb=cap(q,(.018,.186,.113),(.066,.188,.093),.0105,.0085)-.004*fur(p,60);L.append((eb,hexc(0xffffff),0.))
        L+=[(bd,hair,0.),(ta,mixc(hair*.92,hair,st),0.)];return L
    return f
sculpt('ill',head(True),(-.135,-.27,-.13),(.135,.27,.165),.0031,17000,1700)
sculpt('well',head(False),(-.135,-.27,-.13),(.135,.27,.165),.0031,15000)
PATH=[(0,.205,-.004,.112),(0,.262,-.010,.101),(.012,.315,-.020,.084),(.045,.352,-.030,.064),(.090,.358,-.034,.046),(.128,.330,-.030,.034),(.150,.288,-.022,.026)]
def hat(p):
    d=sm([cap(p,a[:3],b[:3],a[3],b[3]) for a,b in zip(PATH,PATH[1:])],.018);y=p[...,1]
    w=np.sin(y*95+7*p[...,0]*9+2.2*noise(p*16));d=d+.0042*w*np.clip((y-.24)*12,0,1)
    d=smax(d,.196-y,.004)
    band=ring(p,(0,.212,-.004),.108,.026,1.02)-.012*fur(p,34);pom=ell(p,(.156,.262,-.020),(.036,.036,.036))-.012*fur(p,40)
    F=lambda s:mixc(hexc(0xd9d2c4),FUR,.35+1.1*fur(p,s))
    return [(d,mixc(DEEP,RED,.75+.35*w),0.),(band,F(34),0.),(pom,F(40),0.)]
sculpt('hat',hat,(-.16,.15,-.16),(.21,.45,.15),.0036,7000,800)
# The eyes, as balls of their own, fine enough for what is painted on them.
def olhos(name,ill,n=30):
    V=[];C=[];G=[];F=[];Nn=[]
    for s in(1,-1):
        o=len(V)
        for i in range(n+1):
            t=np.pi*i/n
            for j in range(2*n):
                a=np.pi*j/n;d=np.array([np.sin(t)*np.cos(a),np.sin(t)*np.sin(a),np.cos(t)]);p=np.array([s*.043,.146,.0934])+d*np.array([.0265,.0255,.0245])
                u=p[0]-s*(.040 if ill else .039);v=p[1]-.1465;q=np.hypot(u,v);g=0.
                if d[2]<0:c=hexc(0xd8d4cc)
                elif ill:
                    k=abs(u)/.0040+abs(v)/.0170;c=hexc(0x0b1405) if k<1 else hexc(0xf2ff8a)+(hexc(0x74d216)-hexc(0xf2ff8a))*min(1,q/.021);g=.0 if k<1 else .8
                else:
                    c=hexc(0x0e0e14) if q<.0058 else hexc(0x1f4f8a) if q>.0112 and q<.0126 else hexc(0x4a90d8) if q<.0126 else hexc(0xfdfcf8)
                    if np.hypot(u+.0035,v-.0045)<.0027:c=hexc(0xffffff);g=.4
                V.append(p);C.append(c);G.append(g);Nn.append(d)
                if i<n:
                    A=o+i*2*n+j;B=o+i*2*n+(j+1)%(2*n);F+=[[A,A+2*n,B],[B,A+2*n,B+2*n]]
    parts[name]=(np.array(V),np.array(Nn),np.array(C),np.array(G),np.array(F));print(name,len(V))
olhos('olhoill',True);olhos('olhowell',False);olhos('olhoill_',True,9)
# ---- the left hand, palm down: the wrist at the origin, the fingers along z,
# the thumb on the side of the body
FING=[(-.60,1.62,1.02,.235,-9),(-.19,1.74,1.18,.245,-2),(.22,1.70,1.10,.235,5),(.60,1.52,.86,.200,13)]
def hand(ill):
    def f(p):
        d=sm([cap(p,(0,.02,-.25),(0,.02,.45),.47,.52),ell(p,(.02,.02,1.0),(.86,.36,.86)),ell(p,(-.52,-.08,.72),(.44,.34,.60)),ell(p,(.50,-.06,.75),(.36,.30,.62)),cap(p,(-.60,.06,1.58),(.58,.05,1.48),.27,.24)],.16)
        d=smax(d,-ell(p,(.02,-.52,1.05),(.42,.26,.52)),.12)
        claws=1e9;seams=1e9
        def chain(d,a,yaw,L,r,curl):
            nonlocal claws
            a=np.array(a,float);pitch=0;out=None
            for k,(l,c) in enumerate(zip(L,curl)):
                pitch+=np.radians(c);v=np.array([np.sin(yaw)*np.cos(pitch),-np.sin(pitch),np.cos(yaw)*np.cos(pitch)]);b=a+v*l
                s=cap(p,a,b,r*(1.04-.09*k),r*(.93-.09*k));out=s if out is None else smin(out,s,.05)
                out=smin(out,ell(p,a+np.array([0,.03,0]),(r*1.10*(1-.08*k),)*3),.05);a=b
            if ill:claws=np.minimum(claws,cap(p,a+v*.02+np.array([0,.05,0]),a+v*.52+np.array([0,-.16,0]),r*.62,.012))
            return smin(d,out,.075)
        for x,z,L,r,yw in FING:
            c=(6,20,26) if ill else (5,14,18);d=chain(d,(x,.05,z),np.radians(yw),(.46*L,.32*L,.26*L),r,c)
        d=chain(d,(-.70,-.02,.62),np.radians(-52),(.62,.44),.275,(4,10))
        w=.018*np.sin(p[...,2]*9+3*noise(p*1.4))*np.exp(-((p[...,2]-.35)/.35)**2);d=d+w
        cuff=np.hypot(np.hypot(p[...,0],p[...,1])-.50,p[...,2]+.18)-.20-.10*fur(p,3.6)
        base=hexc(0x54497a) if ill else hexc(0xf6f3ec);dark=hexc(0x2a2340) if ill else hexc(0xc9c3b8)
        L=[(d,mixc(dark,base,.7+.5*noise(p*1.6)),0.),(cuff,mixc(hexc(0xd9d2c4),FUR,.35+1.1*fur(p,3.6)),0.)]
        if ill:L.append((claws,mixc(hexc(0xe6dcb4),hexc(0x6a5a3a),(p[...,2]-2.4)*.6),0.))
        else:
            for x in(-.40,.0,.40):L.append((cap(p,(x,.395-.10*abs(x),.55),(x*1.15,.36-.10*abs(x),1.35),.028,.028),hexc(0xb9b2a4),0.))
        return L
    return f
sculpt('handill',hand(True),(-1.9,-1.35,-.65),(1.35,.75,3.7),.040,9000,500)
sculpt('handwell',hand(False),(-1.9,-1.2,-.65),(1.35,.75,3.2),.040,8000)
# ---- a sleeve, one unit long, from the joint at 0
def sleeve(r0,r1):
    def f(p):
        y=p[...,1];t=np.clip(y,0,1);th=np.arctan2(p[...,0],p[...,2]);q=p*np.array([1,2.8,1])
        w=np.sin(y*30+2.6*np.sin(th*2+1)+2.4*noise(q*1.5));e=np.exp(-(np.minimum(t,1-t)/.20)**2)
        d=np.hypot(p[...,0],p[...,2])-(r0+(r1-r0)*t)+.055*w*(.35+.65*e)
        end=np.maximum(-y-.10,y-1.10)*2.6
        return [(smax(d,end,.18),mixc(DEEP,RED,.72+.45*w),0.)]
    return f
sculpt('upper',sleeve(.78,.66),(-1.0,-.2,-1.0),(1.0,1.2,1.0),.045,2600)
sculpt('fore',sleeve(.66,.56),(-1.0,-.2,-1.0),(1.0,1.2,1.0),.045,2600)
# ---- what the virus is known by: a stalk and its knob
def knob(p):
    return [(sm([cap(p,(0,-.2,0),(0,.62,0),.15,.075),ell(p,(0,.70,0),(.24,.13,.24)),*[ell(p,(.17*np.cos(a),.76,.17*np.sin(a)),(.12,.10,.12)) for a in(0,2.09,4.19)]],.07),mixc(hexc(0x2a2338),hexc(0x8ed22a),(p[...,1]-.45)*2.6),.22)]
sculpt('knob',knob,(-.45,-.3,-.45),(.45,1.0,.45),.026,700,120)
head_=[];blob=b''
for k,(W,n,c,g,T) in parts.items():
    s=float(np.abs(W).max());v=np.zeros((len(W),4),'<i2');v[:,:3]=np.round(W/s*32767);nn=np.zeros((len(W),4),'i1');nn[:,:3]=np.round(n*127)
    cc=np.concatenate([np.round(c*255),np.round(g*255)[:,None]],1).astype('u1')
    head_.append(dict(name=k,n=len(W),m=int(T.size),s=s));t=T.astype('<u2').tobytes();t+=b'\0'*(-len(t)%4)
    blob+=v.tobytes()+nn.tobytes()+cc.tobytes()+t
h=json.dumps(head_).encode();h+=b' '*(-len(h)%4)
out=os.path.join(os.path.dirname(__file__),'../../art/people/noel.bin');open(out,'wb').write(struct.pack('<I',len(h))+h+blob);print(os.path.getsize(out))
