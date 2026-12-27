# As nuvens: uma folha que se repete (nuvem.webp) e quatro flocos (flocos.webp).
import numpy as np, cv2
rng=np.random.default_rng(11)
def perlin(n,cells,seed):
    r=np.random.default_rng(seed);g=r.uniform(0,2*np.pi,(cells,cells));gx,gy=np.cos(g),np.sin(g)
    x=np.arange(n)*cells/n;X,Y=np.meshgrid(x,x);i,j=X.astype(int),Y.astype(int);fx,fy=X-i,Y-j
    s=lambda t:t*t*t*(t*(6*t-15)+10)
    d=lambda a,b:gx[(j+b)%cells,(i+a)%cells]*(fx-a)+gy[(j+b)%cells,(i+a)%cells]*(fy-b)
    u,v=s(fx),s(fy);return (d(0,0)*(1-u)+d(1,0)*u)*(1-v)+(d(0,1)*(1-u)+d(1,1)*u)*v
def worley(n,cells,seed):
    r=np.random.default_rng(seed);px,py=r.uniform(0,1,(2,cells,cells));x=np.arange(n)*cells/n;X,Y=np.meshgrid(x,x);i,j=X.astype(int),Y.astype(int);m=np.full((n,n),9.)
    for a in(-1,0,1):
        for b in(-1,0,1):
            I,J=(i+a)%cells,(j+b)%cells;dx=i+a+px[J,I]-X;dy=j+b+py[J,I]-Y;m=np.minimum(m,dx*dx+dy*dy)
    return np.sqrt(m)
norm=lambda a:(a-a.min())/(a.max()-a.min())
n=512
# Volumes redondos: bolas de vários tamanhos, umas em cima das outras.
bola=lambda c,s:np.clip(1-worley(n,c,s)*1.05,0,1)
puff=.50*bola(5,1)+.27*bola(11,2)+.15*bola(23,3)+.08*bola(47,4)
mapa=norm(.62*perlin(n,3,5)+.30*perlin(n,6,6)+.14*perlin(n,12,7))
dens=norm(norm(puff)*.62+mapa*.62)
# igualar a distribuição: o limiar vira a fração coberta
o=np.argsort(dens.ravel());eq=np.empty(n*n);eq[o]=np.linspace(0,1,n*n);eq=eq.reshape(n,n)
fino=norm(.5*bola(16,8)+.3*bola(34,9)+.2*perlin(n,64,10))
gross=norm(perlin(n,2,21)+.5*perlin(n,4,22)+.25*perlin(n,8,23));o=np.argsort(gross.ravel());g2=np.empty(n*n);g2[o]=np.linspace(0,1,n*n);g2=g2.reshape(n,n)
img=np.dstack([g2,fino,eq])  # BGR: R=forma, G=fino, B=grande
cv2.imwrite('nuvem.png',np.uint8(np.clip(img*255,0,255)))
# --- flocos ---------------------------------------------------------------
N=512
def floco(seed,larg=1.0,alt=.62):
    r=np.random.default_rng(seed);y,x=np.mgrid[0:N,0:N].astype(np.float32);x=(x/N*2-1);y=(1-y/N*2)
    # deslocar as bordas
    def fb(s,c):return sum(a*cv2.resize(np.tile(perlin(256,k,s+k),(1,1)).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC) for k,a in c)
    wx=fb(seed*7+1,[(6,.10),(14,.05),(32,.022)]);wy=fb(seed*7+2,[(6,.10),(14,.05),(32,.022)]);X,Y=x+wx,y+wy
    bolas=[];m=26
    for i in range(m):
        a=r.uniform(-1,1);cx=a*.60*larg;topo=(1-a*a)**.6*alt;rad=r.uniform(.13,.27)*(1-.45*abs(a));cy=-.34+r.uniform(0,1)**.8*topo;bolas.append((cx,cy,r.uniform(-.22,.22),rad))
    for a in np.linspace(-.42,.42,6):
        for b in(.10,.42):bolas.append((a*larg+r.uniform(-.04,.04),-.34+b*(1-(a/.62)**2)**.6*alt,-.12,.19))
    for a in np.linspace(-.62,.62,9):bolas.append((a*larg,-.33+r.uniform(-.03,.05),r.uniform(-.1,.1),r.uniform(.13,.20)*(1-.35*abs(a))))
    z=np.full((N,N),-9.,np.float32);nx=np.zeros((N,N),np.float32);ny=nx.copy();nz=nx.copy();cob=np.zeros((N,N),np.float32)
    for cx,cy,cz,R in bolas:
        dx,dy=X-cx,Y-cy;q=R*R-dx*dx-dy*dy;h=cz+np.sqrt(np.maximum(q,0));k=(q>0)&(h>z);z[k]=h[k];nx[k]=dx[k]/R;ny[k]=dy[k]/R;nz[k]=np.sqrt(np.maximum(q[k],0))/R;cob=np.maximum(cob,np.clip(q/(R*R)*2.2,0,1))
    L=np.array([-.42,.78,.46]);L/=np.linalg.norm(L);lum=nx*L[0]+ny*L[1]+nz*L[2]
    lum=cv2.GaussianBlur(lum*(cob>0),(0,0),5)/np.maximum(cv2.GaussianBlur((cob>0).astype(np.float32),(0,0),5),.02)
    alto=np.clip((y+.5)/.95,0,1);luz=np.clip(.40+.42*lum+.34*alto-.12,0,1)
    base=np.clip((y+.52)/.16,0,1);a=cv2.GaussianBlur(cob,(0,0),2.2)*base**.8
    borda=np.clip((1-np.maximum(abs(x),abs(y)))/.05,0,1);a=np.clip(a*1.08,0,1)*borda
    return luz,a
f=[floco(s,l,h) for s,l,h in[(3,1.0,.66),(8,1.12,.44),(15,.9,.78),(22,1.16,.36)]]
at=np.zeros((1024,1024,2),np.float32)
for i,(l,a) in enumerate(f):at[(i//2)*512:(i//2)*512+512,(i%2)*512:(i%2)*512+512]=np.dstack([l,a])
L=at[...,0];A=at[...,1];cv2.imwrite('flocos.png',np.uint8(np.dstack([L,L,L,A])*255))
fundo=np.array([225,150,90],np.float32);v=(np.array([255,250,246])*L[...,None]+np.array([196,150,120])*(1-L[...,None]))*A[...,None]+fundo*(1-A[...,None]);cv2.imwrite('flocos-ver.jpg',np.uint8(v))
q=np.tile(eq,(2,2));c=np.clip((q-.45)/.1,0,1)[...,None];v2=(np.array([255,250,246])*(.55+.45*q[...,None]))*c+fundo*(1-c);cv2.imwrite('nuvem-ver.jpg',np.uint8(np.clip(v2,0,255)))
