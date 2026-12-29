# As figuras de President Strike, fotografadas aqui com os próprios
# personagens e armas (elenco.py, armas.py) e a luz de luz.c: os rostos da
# escolha e a capa.
#   python3 scripts/ps/capa.py rostos | capa [raios] | empe [raios] | turma 0|1 SAIDA raios
import sys,os,json,struct,subprocess,numpy as np
sys.path.insert(0,os.path.dirname(__file__))
from elenco import *
import armas as AR
TMP=os.environ.get('PSTMP','/tmp/ps');os.makedirs(TMP,exist_ok=True)
ORDEM=['molusco','bigode','sovietico','generico','gang','taok','detonator','helio','boneca','muralha']
def foto(T,olho,alvo,fov,W,H,raios,saltos=4,foco=1.,abertura=0.,sol=(.5,.75,.75),solCor=(0,0,0),raio=.03,ceu=(.1,.1,.1),hor=(.1,.1,.1),chao=(.05,.05,.05)):
    """T: [(tri n×3×3, cor n×3×3 linear, normais n×3×3, brilho n×3, luz n×3 ou None)]"""
    p=np.concatenate([t[0] for t in T]).astype(np.float32);c=np.concatenate([t[1] for t in T]).astype(np.float32);e=np.concatenate([np.zeros((len(t[0]),3)) if t[4] is None else t[4] for t in T]).astype(np.float32);n=np.concatenate([t[2] for t in T]).astype(np.float32);b=np.concatenate([t[3] for t in T]).astype(np.float32);m=len(p)
    with open(TMP+'/c.bin','wb') as f:f.write(struct.pack('<i',m));f.write(np.array([*sol,*solCor,raio,*ceu,*hor,*chao],np.float32).tobytes());f.write(np.concatenate([p.reshape(m,9),c.reshape(m,9),e],1).astype(np.float32).tobytes())
    with open(TMP+'/n.bin','wb') as f:f.write(np.concatenate([n.reshape(m,9),b.reshape(m,3)],1).astype(np.float32).tobytes())
    with open(TMP+'/k.bin','wb') as f:f.write(np.array([*olho,*alvo,fov,foco,abertura],np.float32).tobytes());f.write(struct.pack('<ii',W,H))
    subprocess.run(['/tmp/luz','foto',TMP+'/c.bin',TMP+'/k.bin',TMP+'/f.bin',str(raios),str(saltos),TMP+'/n.bin'],check=True,stderr=subprocess.DEVNULL);return np.fromfile(TMP+'/f.bin',np.float32).reshape(H,W,4)
def tela(a,ex=1.):a=np.maximum(a*ex,0);a=np.clip(a*(2.51*a+.03)/(a*(2.43*a+.59)+.14),0,1);return np.where(a<.0031308,a*12.92,1.055*np.maximum(a,1e-6)**(1/2.4)-.055)
def quad(P,cor,brilho=.0,luz=None):P=np.array(P,np.float32);t=np.stack([P[[0,1,2]],P[[0,2,3]]]);n=np.cross(P[1]-P[0],P[2]-P[0]);n/=np.linalg.norm(n);return (t,np.tile(np.array(cor,np.float32),(2,3,1)),np.tile(n,(2,3,1)),np.full((2,3),brilho),None if luz is None else np.tile(np.array(luz,np.float32),(2,1)))
def lampada(c,para,w,h,cor):# um painel de luz virado para um ponto
    c=np.array(c,float);d=np.array(para,float)-c;d/=np.linalg.norm(d);u=np.cross([0,1,0],d);u/=np.linalg.norm(u);v=np.cross(d,u);P=[c-u*w/2-v*h/2,c+u*w/2-v*h/2,c+u*w/2+v*h/2,c-u*w/2+v*h/2];q=quad(P,(.8,.8,.8),0,cor)
    if np.dot(q[2][0,0],d)<0:q=quad(P[::-1],(.8,.8,.8),0,cor)
    return q
def corpo(n,alta=True,cache=True):
    """Um personagem fino, em pose de T: guardado para não refazer."""
    f=f'{TMP}/alta-{n}-{int(alta)}.npz'
    if cache and os.path.exists(f) and os.path.getmtime(f)>max(os.path.getmtime(os.path.join(os.path.dirname(__file__),x)) for x in('elenco.py','gente.py','barro.py')):z=np.load(f);return z['P'],z['N'],z['C'],z['O'],z['F'],z['J']
    s=ELENCO[n]();P,N,C,O,F=s.faz(alta);np.savez(f,P=P,N=N,C=C,O=O,F=F,J=np.array(s.J));return P,N,C,O,F,np.array(s.J)
malha=lambda P,N,C,F:(P[F],np.clip(C[F][:,:,:3],0,1)**2.2,N[F],C[F][:,:,3],None)
def rostos(saida='art/ps/rostos.webp',L=192,raios=90):
    from PIL import Image
    f=Image.new('RGB',(5*L,2*L))
    for i,n in enumerate(ORDEM):
        P,N,C,O,F,J=corpo(n);s=ELENCO[n]();c=np.array(s.C);t=0 if i<5 else 1;R=np.array([[1.,.10,.06],[.10,.26,1.]][t]);k=s.h/1.12
        T=[malha(P,N,C,F),quad([[-3,-1,-.9],[3,-1,-.9],[3,4,-.9],[-3,4,-.9]],[[.30,.035,.02],[.025,.07,.26]][t],0),lampada(c+np.array([.9,.7,1.2])*1.2,c,.9,.9,(9.5,8.8,7.8)),lampada(c+np.array([-1.0,.35,.3])*1.1,c,.5,1.2,tuple(R*9)),lampada(c+np.array([.8,.5,-.75]),c,.5,.9,(7,7,7.5))]
        a=foto(T,c+np.array([.24,.05,.92])*k,c+np.array([.0,-.006+.02*(n in('molusco','sovietico','detonator','gang','boneca')),.01]),31,L,L,raios,3,ceu=(.10,.10,.11),hor=(.12,.12,.12),chao=(.05,.05,.05));im=Image.fromarray((tela(a[:,:,:3],1.05)*255).astype(np.uint8));f.paste(im,((i%5)*L,(i//5)*L));print(n,len(F),flush=True)
    f.save(saida,quality=86,method=6);f.save('/tmp/fotos/rostos.png');print(os.path.getsize(saida)//1024,'KB')
# --- A capa -------------------------------------------------------------------------
# Como cada um segura a arma veio do próprio jogo (gente.js posa), em dados/capa.json.
def giraq(q,v):x,y,z,w=[np.asarray(k)[...,None] for k in(q[...,0],q[...,1],q[...,2],q[...,3])];u=np.concatenate(np.broadcast_arrays(x,y,z),-1);t=2*np.cross(u,v);return v+w*t+np.cross(u,t)
def em_y(a,v):c,s=np.cos(a),np.sin(a);return np.stack([v[...,0]*c+v[...,2]*s,v[...,1],-v[...,0]*s+v[...,2]*c],-1)
def figura(d,x,z,vira,tinta,alta=True,y=0.):
    P,N,C,O,F,J=corpo(d['id'],alta);R=np.array(d['R']).reshape(20,4);X=np.array(d['X']).reshape(20,3);J=np.array(d['J']).reshape(20,3);a,b,w=O[:,0].astype(int),O[:,1].astype(int),O[:,2][:,None]
    f=lambda i,v,p:giraq(R[i],v-J[i] if p else v)+(X[i] if p else 0);p=f(a,P,1)*w+f(b,P,1)*(1-w);n=f(a,N,0)*w+f(b,N,0)*(1-w);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;c=np.array([x,y,z]);T=[malha(em_y(vira,p)+c,em_y(vira,n),C,F)]
    p,n,k,br,q=AR.ARMAS[d['arma']]().malhas();k=k.copy();t=k[:,3]<.5;k[t,:3]=k[t,:3]*hexa(tinta);Q=np.array(d['q'])[None];p=em_y(vira,giraq(Q,p)+np.array(d['p']))+c;n=em_y(vira,giraq(Q,n));T.append((p.reshape(-1,3,3),np.clip(k[:,:3],0,1).reshape(-1,3,3)**2.2,n.reshape(-1,3,3),br.reshape(-1,3),None));return T
def caixa(x0,x1,y0,y1,z0,z1,cor,brilho=.05,ch=.006,luz=None):
    """Um tijolo com as quinas gastas, só as faces que se veem de frente e dos lados."""
    c=ch;L=[]
    q=lambda P:L.append(quad(P,cor,brilho,luz))
    q([[x0+c,y0+c,z1],[x1-c,y0+c,z1],[x1-c,y1-c,z1],[x0+c,y1-c,z1]]);q([[x0+c,y1-c,z1],[x1-c,y1-c,z1],[x1,y1,z1-c],[x0,y1,z1-c]]);q([[x0,y0,z1-c],[x1,y0,z1-c],[x1-c,y0+c,z1],[x0+c,y0+c,z1]]);q([[x0,y0,z1-c],[x0+c,y0+c,z1],[x0+c,y1-c,z1],[x0,y1,z1-c]]);q([[x1-c,y0+c,z1],[x1,y0,z1-c],[x1,y1,z1-c],[x1-c,y1-c,z1]])
    q([[x0,y1,z1-c],[x1,y1,z1-c],[x1,y1,z0],[x0,y1,z0]]);q([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1-c],[x0,y0,z1-c]]);q([[x0,y0,z0],[x0,y0,z1-c],[x0,y1,z1-c],[x0,y1,z0]]);q([[x1,y0,z1-c],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1-c]]);return L
def borrao(cx,cy,z,r,cor,g):
    """Tinta que bateu na parede e escorreu."""
    n=34;R=r*(.52+.22*g.random(n)+np.where(g.random(n)<.34,.36*g.random(n),0));A=np.arange(n)/n*2*np.pi;P=np.c_[cx+R*np.cos(A),cy+R*np.sin(A),np.full(n,z)];T=[];c=np.array([cx,cy,z+r*.05]);t=np.array([[c,P[i],P[(i+1)%n]] for i in range(n)],np.float32)
    N=np.tile(np.array([0,0,1.],np.float32),(n,3,1));N[:,1:,0]=np.c_[np.cos(A),np.cos(np.roll(A,-1))]*.5;N[:,1:,1]=np.c_[np.sin(A),np.sin(np.roll(A,-1))]*.5;N/=np.linalg.norm(N,axis=2)[:,:,None];k=np.array(cor)**2.2;T.append((t,np.tile(k.astype(np.float32),(n,3,1)),N,np.full((n,3),.9),None))
    for _ in range(int(3+r*7)):x=cx+(g.random()-.5)*r*1.1;w=r*(.02+.03*g.random());l=r*(.5+1.3*g.random());T.append(quad([[x-w,cy-l,z+.003],[x+w,cy-l,z+.003],[x+w*1.3,cy,z+.003],[x-w*1.3,cy,z+.003]],k,.9))
    for _ in range(int(10+r*16)):a=g.random()*6.28;d=r*(.9+.8*g.random());w=r*(.02+.05*g.random());x,y=cx+d*np.cos(a),cy+d*np.sin(a);T.append(quad([[x-w,y-w,z],[x+w,y-w,z],[x+w,y+w,z],[x-w,y+w,z]],k,.9))
    return T
# x, z, para onde olha, em que altura: os de trás ficam num degrau, e ninguém
# tapa a cara de ninguém.
QUEM={ # a capa deitada; à esquerda fica o menu
 'gang':(-.29,1.02,.60,0),'molusco':(.24,1.14,.36,0),'taok':(1.215,.98,-.34,0),'boneca':(1.87,.74,-.50,0),
 'generico':(-.81,-.35,.46,.42),'bigode':(-.14,-.35,.30,.42),'sovietico':(.536,-.35,.12,.42),'muralha':(1.21,-.35,-.08,.42),'helio':(1.886,-.35,-.42,.42),'detonator':(2.56,-.35,-.50,.42)}
EMPE={ # em pé: embaixo, com a parede livre para o menu
 'gang':(-.546,.86,.60,0),'molusco':(-.11,1.10,.34,0),'taok':(.4485,.92,-.36,0),'boneca':(.888,.50,-.50,0),
 'generico':(-.95,-.4,.40,.60),'bigode':(-.52,-.4,.30,.60),'sovietico':(-.094,-.4,.08,.60),'muralha':(.334,-.4,-.05,.60),'detonator':(.76,-.4,-.30,.60),'helio':(1.19,-.4,-.5,.60)}
def capa(saida='art/ps/capa.webp',W=1920,H=1080,raios=300,olho=(.32,1.34,5.05),alvo=(.32,1.27,0),fov=29.5,quem=QUEM,previa=False):
    D={d['id']:d for d in json.load(open(os.path.join(os.path.dirname(__file__),'dados','capa.json')))};g=np.random.default_rng(16);T=[]
    for n,(x,z,v,y) in quem.items():T+=figura(D[n],x,z,v,'e5261f' if ORDEM.index(n)<5 else '1f74ff',not previa,y)
    # parede de tijolo escuro, chão molhado
    L,A=.30,.095;y=-.02;f=0
    while y<(4.4 if W>H else 5.6):
        x=-6.2-(L/2 if f%2 else 0)
        while x<6.4:
            k=.55+.55*g.random();c=np.array([.115,.062,.040])*k*(1 if g.random()>.06 else 1.7);T+=caixa(x,x+L-.012,y,y+A-.012,-2.1,-2.0-.012*g.random(),c,.18);x+=L
        y+=A;f+=1
    T.append(quad([[-7,-.05,-2.07],[7,-.05,-2.07],[7,5.8,-2.07],[-7,5.8,-2.07]],(.018,.013,.010)));T.append(quad([[-7,0,6],[7,0,6],[7,0,-2.1],[-7,0,-2.1]],(.030,.026,.022),.62))
    for cx,cy,r,q in((-1.9,2.30,.42,0),(2.95,2.45,.50,1),(-3.4,1.15,.30,1),(.35,2.62,.30,0),(1.75,2.18,.26,1),(-2.75,2.85,.24,0),(3.9,1.5,.34,0),*(((-.75,3.30,.34,0),(.95,3.05,.36,1),(.2,3.85,.22,0)) if H>W else ())):T+=borrao(cx,cy,-1.975,r,[(.78,.05,.04),(.04,.22,.85)][q],g)
    # as luzes compridas da parede, e as dos dois times
    neon=(3.0,4.7,.62);d=max(q[3] for q in quem.values());T+=caixa(-6.4,6.4,0,d,-2.0,.06,(.050,.046,.042),.35,.02);T.append(quad([[-6.4,d-.075,.075],[6.4,d-.075,.075],[6.4,d-.055,.075],[-6.4,d-.055,.075]],(.5,.5,.5),0,tuple(np.array(neon)*5)))
    for yy,x0,x1,e in((2.02,-7,7,.011),(1.24,-7,7,.009),(2.86,-7,7,.008),(3.62,-7,7,.010))[:2 if W>H else 4]:T.append(quad([[x0,yy-e,-1.955],[x1,yy-e,-1.955],[x1,yy+e,-1.955],[x0,yy+e,-1.955]],(.5,.5,.5),0,tuple(np.array(neon)*7)))
    T+=[lampada((-1.1,2.05,4.7),(.9,1.35,.3),1.3,1.0,(13.5,11.8,9.6)),lampada((2.9,1.7,4.4),(.9,1.3,.3),.9,.9,(3.4,3.7,4.6)),lampada((-4.3,1.9,-.7),(.3,1.4,.4),.7,2.2,(52,5.0,3.0)),lampada((5.0,2.0,-.7),(1.3,1.4,.4),.7,2.2,(3.2,10,46)),lampada((1.0,3.7,-1.5),(1.0,1.5,.2),3.6,.5,(9,11,3)) if W>H else lampada((.1,5.9,-1.2),(.1,1.6,.2),3.6,.6,(22,27,8))]
    a=foto(T,olho,alvo,fov,W,H,raios,4,ceu=(.012,.012,.012),hor=(.014,.013,.012),chao=(.01,.01,.01))[:,:,:3];onde=TMP+('/capa.npy' if W>H else '/empe.npy')
    # JANELA=x0,y0,x1,y1: só esse pedaço foi calculado; o resto é o da vez passada
    if os.environ.get('JANELA'):x0,y0,x1,y1=map(int,os.environ['JANELA'].split(','));v=np.load(onde).copy();v[y0:y1,x0:x1]=a[y0:y1,x0:x1];a=v
    np.save(onde,a)
    revela(a,saida,limpo=not previa)
def revela(a,saida,ex=1.55,limpo=True):
    from PIL import Image
    from scipy.ndimage import gaussian_filter,zoom
    # o que passa do branco vaza em volta, como numa lente
    H,W=a.shape[:2];b=np.clip(a*ex-1.0,0,6);t=np.zeros_like(a)
    for s,k in((W/260,.30),(W/90,.22),(W/28,.16)):
        q=b[::4,::4];q=np.stack([gaussian_filter(q[:,:,c],s/4) for c in range(3)],2);t+=k*zoom(q,(H/q.shape[0],W/q.shape[1],1),order=1)[:H,:W]
    f=np.clip(tela(a+t/ex,ex),0,1)
    if limpo:
        from skimage.restoration import denoise_nl_means,estimate_sigma
        sg=float(np.mean(estimate_sigma(f,channel_axis=2)));print('ruído %.3f'%sg);f=denoise_nl_means(f.astype(np.float32),h=.85*sg,sigma=sg,patch_size=5,patch_distance=7,fast_mode=True,channel_axis=2)
    im=Image.fromarray((np.clip(f,0,1)*255).astype(np.uint8));im.save('/tmp/fotos/capa.png');im.save(saida,quality=84,method=6);print(saida,os.path.getsize(saida)//1024,'KB',flush=True)
def turma(time,saida,raios=70,W=1280,H=900):
    """Os cinco de um lado, em pé e de frente, com a arma na mão."""
    D={d['id']:d for d in json.load(open(os.path.join(os.path.dirname(__file__),'dados','capa.json')))};g=np.random.default_rng(5+time);T=[];q=ORDEM[5*time:5*time+5]
    for i,n in enumerate(q):T+=figura(D[n],(i-2)*.79,.10*(i%2),[.62,.46,.34,-.34,-.52][i],['e5261f','1f74ff'][time],True)
    c=[(.20,.022,.016),(.014,.045,.19)][time];T.append(quad([[-6,-1,-1.5],[6,-1,-1.5],[6,6,-1.5],[-6,6,-1.5]],c,.1));T.append(quad([[-6,0,7],[6,0,7],[6,0,-1.6],[-6,0,-1.6]],tuple(.32*v+.010 for v in c),.55))
    for cx,cy,r in((-1.62,2.02,.30),(1.30,2.18,.34),(.10,2.28,.20),(-2.3,1.1,.22),(2.35,1.2,.24)):T+=borrao(cx,cy,-1.48,r,[(.80,.05,.04),(.04,.24,.90)][time],g)
    T+=[lampada((-1.4,2.7,4.2),(0,1.1,0),1.8,1.2,(9.5,8.8,7.8)),lampada((2.6,1.6,3.8),(0,1.1,0),1.2,1.4,(3.4,3.5,3.8)),lampada((-3.3,2.1,-.6),(0,1.2,0),.6,2.0,(15,14,13)),lampada((3.3,2.1,-.6),(0,1.2,0),.6,2.0,(15,14,13))]
    a=foto(T,(0,1.10,8.2),(0,.88,0),20.6,W,H,raios,4,ceu=(.05,.05,.05),hor=(.05,.05,.05),chao=(.02,.02,.02))[:,:,:3];np.save(TMP+f'/turma{time}.npy',a);revela(a,saida,1.35)
if __name__=='__main__':
    q=sys.argv[1] if len(sys.argv)>1 else 'rostos'
    if q=='rostos':rostos()
    elif q=='turma':turma(int(sys.argv[2]),sys.argv[3],int(sys.argv[4]))
    elif q=='capa':capa(raios=int(sys.argv[2]) if len(sys.argv)>2 else 300)
    elif q=='empe':capa('art/ps/capa-em-pe.webp',1080,1920,int(sys.argv[2]) if len(sys.argv)>2 else 240,(.12,1.62,5.3),(.12,1.86,0),43,EMPE)
    elif q=='previa2':capa('/tmp/fotos/previa2.webp',432,768,int(sys.argv[2]) if len(sys.argv)>2 else 24,(.12,1.62,5.3),(.12,1.86,0),43,EMPE,True)
    elif q=='previa':capa('/tmp/fotos/previa.webp',960,540,int(sys.argv[2]) if len(sys.argv)>2 else 24,previa=True)
