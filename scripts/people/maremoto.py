# Maremoto, the giant out of the sea: a cliff that walks, with shells on its
# shoulders, coral growing on them, a ship run aground on one and an anchor
# chain for a belt. Each part is a field of shapes in metres round its own
# joint, cut into plates of rock, coloured, turned into a mesh and made light.
#   python3 scripts/people/maremoto.py [part ...]  ->  art/people/maremoto.bin
import json,struct,os,sys,time,numpy as np,numba as nb
from skimage.measure import marching_cubes
import fast_simplification as fs
from math import sqrt,sin,cos,floor,atan2,exp,pi
J=nb.njit(fastmath=True,cache=True)
def hx(h): return ((h>>16)/255,(h>>8&255)/255,(h&255)/255)

# --- small tools --------------------------------------------------------------
@J
def h3(i,j,k,s):
    n=(i*374761393+j*668265263+k*2147483647+s*1274126177)&0xffffffff
    n=((n^(n>>13))*1274126177)&0xffffffff
    return ((n^(n>>16))&0xffffff)/16777215.
@J
def noise(x,y,z,s=0):
    i,j,k=floor(x),floor(y),floor(z);f,g,h=x-i,y-j,z-k;i,j,k=int(i),int(j),int(k)
    f=f*f*(3-2*f);g=g*g*(3-2*g);h=h*h*(3-2*h);o=0.
    for a in range(2):
        for b in range(2):
            for c in range(2):o+=(f if a else 1-f)*(g if b else 1-g)*(h if c else 1-h)*h3(i+a,j+b,k+c,s)
    return o*2-1
# Plates: how far from the crack to the next one, and which plate it is.
@J
def vor(x,y,z,s):
    i,j,k=int(floor(x)),int(floor(y)),int(floor(z));m1=9.;m2=9.;w=0.
    for a in range(-1,2):
        for b in range(-1,2):
            for c in range(-1,2):
                I,Jj,K=i+a,j+b,k+c;q=h3(I,Jj,K,s)
                dx=I+.12+.76*q-x;dy=Jj+.12+.76*h3(I,Jj,K,s+11)-y;dz=K+.12+.76*h3(I,Jj,K,s+23)-z;d=dx*dx+dy*dy+dz*dz
                if d<m1:m2=m1;m1=d;w=q
                elif d<m2:m2=d
    return sqrt(m2)-sqrt(m1),w
@J
def ss(a,b,x):
    t=(x-a)/(b-a);t=0. if t<0 else 1. if t>1 else t
    return t*t*(3-2*t)
@J
def ell(x,y,z,cx,cy,cz,rx,ry,rz):
    a,b,c=(x-cx)/rx,(y-cy)/ry,(z-cz)/rz;l=sqrt(a*a+b*b+c*c);g=sqrt((a/rx)**2+(b/ry)**2+(c/rz)**2)
    return l*(l-1)/(g if g>1e-6 else 1e-6)
@J
def cap(x,y,z,ax,ay,az,bx,by,bz,ra,rb):
    ex,ey,ez=bx-ax,by-ay,bz-az;t=((x-ax)*ex+(y-ay)*ey+(z-az)*ez)/(ex*ex+ey*ey+ez*ez);t=0. if t<0 else 1. if t>1 else t
    return sqrt((x-ax-t*ex)**2+(y-ay-t*ey)**2+(z-az-t*ez)**2)-(ra+(rb-ra)*t)
@J
def box(x,y,z,cx,cy,cz,hx,hy,hz,r):
    a,b,c=abs(x-cx)-hx+r,abs(y-cy)-hy+r,abs(z-cz)-hz+r
    return sqrt(max(a,0.)**2+max(b,0.)**2+max(c,0.)**2)+min(max(a,b,c),0.)-r
@J
def smin(a,b,k):
    h=.5+.5*(b-a)/k;h=0. if h<0 else 1. if h>1 else h
    return b+(a-b)*h-k*h*(1-h)
@J
def smax(a,b,k): return -smin(-a,-b,k)
# A ring round an axis: 0 x, 1 y, 2 z.
@J
def tor(x,y,z,cx,cy,cz,R,r,ax):
    a,b,c=x-cx,y-cy,z-cz
    if ax==0:q=sqrt(b*b+c*c);h=a
    elif ax==1:q=sqrt(a*a+c*c);h=b
    else:q=sqrt(a*a+b*b);h=c
    return sqrt((q-R)**2+h*h)-r
# Rock: big plates with gaps between, and smaller ones on them.
@J
def rocha(d,x,y,z,s,fundo,seed,fino=1.):
    if d>6 or d<-9:return d,1.,.5,1.
    w=1.1*noise(x*.09,y*.09,z*.09,seed+5)
    e,q=vor((x+w)/s,(y+w)/(s*.86),(z-w)/s,seed);k=ss(.01,.15,e)
    e2,q2=vor(x/(s*.36),y/(s*.33),z/(s*.36),seed+3);k2=ss(.01,.16,e2)
    d+=fundo*(1-k)-(q-.35)*fundo*.75*k+fino*(.42*(1-k2)-(q2-.5)*.34)
    return d+.22*noise(x*.6,y*.6,z*.6,seed+9),k,q,k2
# Barnacles, in patches.
@J
def craca(d,x,y,z,s,seed,corte):
    if d>4 or d<-4:return d,0.
    m=ss(corte,corte+.22,noise(x*.055+3,y*.055,z*.055,seed+31))
    if m<=0:return d,0.
    e,q=vor(x/s,y/s,z/s,seed+17);b=ss(.06,.5,e)
    alto=b*(.55+.6*q)*s*.36-(ss(.62,.8,e)*s*.22)
    return d-m*alto,m*ss(.08,.2,e)

# --- the parts: distance, what it is, and what the paint needs to know ---------
ROCHA,OLHO,DENTE,ESPUMA,CORAL,CONCHA,FERRO,ALGA,BOCA,CASCO,CASCO2,CRACA,CORAL2,VIDRO,BRANCO=range(15)
@J
def torso(x,y,z):
    ax=abs(x)
    d=ell(x,y,z,0,33,0,32,30,21);d=smin(d,ell(x,y,z,0,49,-2,40,15,18),9)
    d=smin(d,ell(ax,y,z,15.5,42,12.5,16.5,12.5,10.5),4.2);d=smin(d,ell(x,y,z,0,8,1,23,21,15.5),7)
    for i in range(3):d=smin(d,ell(ax,y,z,8,3+i*9.6,13.6-.5*i,8.8,5.4,6),2.2)
    d=smin(d,cap(ax,y,z,20,12,-3,32,45,-5,10,13),7);d=smin(d,cap(ax,y,z,24,57,-7,0,65,-2,9,11),7)
    d=smin(d,ell(ax,y,z,38,51,0,14,13,13),6)
    bruto=d
    d,k,q,k2=rocha(d,x,y,z,14.5,2.0,1)
    # The place of the crystal, and the rock that broke round it.
    r=sqrt(x*x+((y-39)*.95)**2);a=atan2(x,y-39)
    d=smax(d,-ell(x,y,z,0,39,25,9.2,10,11),1.4)
    coroa=max(abs(r-11.8-1.1*sin(a*9))-2.4,abs(z-19.5-1.6*sin(a*13+1))-5.2)
    d=smin(d,coroa,1.8)
    o,c=craca(d,x,y,z,2.5,1,.10);t=ROCHA
    if c>.45:t=CRACA
    # Fins of rock down the back, like waves one after another.
    for i in range(6):
        Y=6+i*10.2;h=13-1.25*abs(i-3.2)*1.5
        f=cap(x,y,z,0,Y-3,-15.5-3*sin(i*.62),0,Y+h*.85,-19-h-2.2*sin(i*.62),5.4,.7);f=max(f,abs(x)-3.4+.13*max(0.,-z-18))
        if f<o:o=smin(o,f,1.6);t=ESPUMA if z<-23-h*.45 else ROCHA
        else:o=smin(o,f,1.6)
    return o,t,k,q,k2
@J
def quadril(x,y,z):
    ax=abs(x);d=ell(x,y,z,0,-7,0,24,15,16.5);d=smin(d,ell(ax,y,z,14,-14,0,14,12,13),6);d=smin(d,cap(x,y,z,0,-12,8,0,-29,7,10,5),5)
    d,k,q,k2=rocha(d,x,y,z,11,1.7,4);o,c=craca(d,x,y,z,2.2,4,.16);t=CRACA if c>.45 else ROCHA
    # Weed, hanging all round under the chain.
    for i in range(22):
        a=i*.2856+.1;R=22.5;X,Z=R*1.03*sin(a),R*.74*cos(a);l=13+15*h3(i,2,7,3);w=1.7+1.1*h3(i,5,1,3)
        sx=1.2*sin(y*.33+i*2.1);f=cap(x-sx,y,z,X,-1,Z,X*1.13,-3-l,Z*1.16,w*1.3,.5)
        if f<o:o=f;t=ALGA;q=h3(i,9,9,1)
    # The chain, link by link, and the anchor in front.
    for i in range(30):
        a=(i+.5)*pi/15;X,Z=25.6*sin(a),18.6*cos(a);dx,dz=cos(a)*25.6,-sin(a)*18.6;l=sqrt(dx*dx+dz*dz);dx/=l;dz/=l
        u=(x-X)*dx+(z-Z)*dz;v=-(x-X)*dz+(z-Z)*dx;w=y+.5+.9*sin(a*3)
        if abs(u)<5 and abs(v)<5 and abs(w)<5:
            u2=max(abs(u)-1.35,0.)
            f=sqrt((sqrt(u2*u2+(w*w if i%2 else v*v))-1.75)**2+(v*v if i%2 else w*w))-.72
            if f<o:o=f;t=FERRO;q=h3(i,1,1,2)
    Z=21.
    f=min(cap(x,y,z,0,1,Z,0,-19,Z+1.2,1.35,1.6),cap(x,y,z,-5.6,-2.6,Z,5.6,-2.6,Z,1.0,1.0),tor(x,y,z,0,3.6,Z,2.5,.8,2))
    yy=y+11.5;arco=max(abs(sqrt(x*x+yy*yy)-9.2)-1.35-.0*x,abs(z-Z-1)-1.4,y+13.2);f=min(f,arco)
    for s in (-1,1):f=min(f,cap(x,y,z,s*9.6,-12.5,Z+1,s*6.6,-14.6,Z+1,.5,2.2),cap(x,y,z,s*9.6,-12.5,Z+1,s*11.4,-15.8,Z+1,.5,1.6))
    if f<o:o=f;t=FERRO;q=.5
    return o,t,k,q,k2
@J
def cabeca(x,y,z):
    ax=abs(x);t=ROCHA
    d=ell(x,y,z,0,13.5,1,12.6,13.6,13.6);d=smin(d,cap(x,y,z,0,-6,-3,0,8,-1,11.5,11),5)
    # A brow like a breaking wave, cheeks, and the ridge of the nose.
    d=smin(d,cap(ax,y,z,1.2,14.6,15.2,13.4,21.6,7.2,3.1,4.0),1.7);d=smin(d,cap(ax,y,z,12.6,10.5,7.5,6.4,4.4,14.2,3.4,2.7),2.2)
    d=smin(d,cap(x,y,z,0,15,14.6,0,8.6,16.8,1.7,2.5),1.5);d=smin(d,cap(ax,y,z,5.4,4.2,13.8,0,5.0,15.4,2.4,2.6),1.6)
    d,k,q,k2=rocha(d,x,y,z,7.6,.95,7,.7)
    # The eyes: cut on the slant, and lit from inside.
    c,s=cos(.36),sin(.36);X=(ax-6.7)*c+(y-12.4)*s;Y=-(ax-6.7)*s+(y-12.4)*c
    d=smax(d,-ell(X,Y,z,0,0,16.2,5.2,2.35,5.0),.8)
    o=d;f=ell(X,Y,z,0,0,11.6,4.7,2.1,2.9)
    if f<o:o=f;t=OLHO
    f=ell(ax,y,z,1.9,8.3,18.4,.9,.75,1.2);o=smax(o,-f,.4)
    # Gills behind the cheek.
    for i in range(3):
        f=cap(ax,y,z,13.6-i*.5,11.5-i*.4,-.5-i*3.6,11.6-i*.4,2.0,1.8-i*3.6,.95,.7)
        if f<o+1.2:
            o=smax(o,-f,.35)
            if f<.55:t=BOCA
    # Teeth of the upper jaw.
    for i in range(-3,4):
        X=i*2.55;Z=15.2-.055*X*X;l=4.6 if i%2 else 3.1
        f=cap(x,y,z,X,3.9,Z,X*.97,3.2-l,Z+.5,1.15,.18)
        if f<o:o=f;t=DENTE
    # The crest: waves of rock, one behind another, white at the top.
    for i in range(5):
        L=(0.,5.2,5.2,9.6,9.6)[i];s=1. if i in(0,1,3) else -1.;X=L*s;alto=(19.,14.5,14.5,8.5,8.5)[i];zz=(6.5,3.5,3.5,-1.,-1.)[i];yb=(23.5,22.4,22.4,19.4,19.4)[i]
        u=1e9;px,py,pz=X,yb-3,zz
        for j in range(1,5):
            v=j/4;nx=X*(1+.30*v);ny=yb+alto*sin(v*1.45);nz=zz-13.5*v*v*(alto/16)+2.4*sin(v*3.)
            u=min(u,cap(x,y,z,px,py,pz,nx,ny,nz,4.0*(1-(v-.25)*.86),4.0*(1-v*.86)));px,py,pz=nx,ny,nz
        u+=.35*sin(y*1.15+z*.8)*.6
        if u<o:
            t=ESPUMA if y>yb+alto*.62+1.3*noise(x*.4,y*.4,z*.4,3) else ROCHA
        o=smin(o,u,1.3)
    o2,c=craca(o,x,y,z,1.5,9,.22)
    if t==ROCHA:
        o=o2
        if c>.45:t=CRACA
    return o,t,k,q,k2
@J
def queixo(x,y,z):
    ax=abs(x);t=ROCHA
    d=cap(ax,y,z,11.2,1.5,-1.5,9.2,-5.2,6.5,3.6,3.8);d=smin(d,cap(ax,y,z,9.2,-5.2,6.5,3.6,-7.6,13.2,3.8,3.9),2.4);d=smin(d,ell(x,y,z,0,-8.6,12.8,7.2,4.3,4.6),2.6)
    d,k,q,k2=rocha(d,x,y,z,6.6,.8,12,.6);o=d
    f=ell(x,y,z,0,-4.4,7.5,7.4,2.0,8.0)
    if f<o:o=f;t=BOCA
    for i in range(-3,4):
        X=i*2.5+(.0);Z=14.6-.06*X*X;l=4.4 if i%2==0 else 2.8
        f=cap(x,y,z,X,-5.4,Z,X*.98,-5.2+l,Z+.7,1.15,.16)
        if f<o:o=f;t=DENTE
    # A beard of weed and points of rock.
    for i in range(11):
        X=(i-5)*2.05;l=7+9*h3(i,3,3,8)-abs(i-5)*.55;Z=13.6-.075*X*X
        f=cap(x-.5*sin(y*.5+i),y,z,X,-10,Z,X*1.05,-12-l,Z-2.2,1.55,.3)
        if f<o:o=f;t=ALGA;q=h3(i,4,2,8)
    return o,t,k,q,k2
@J
def concha(x,y,z):
    # A great shell over the shoulder, its hinge toward the neck.
    X,Y,Z=x+15.5,y-9.,z;r=sqrt(X*X+Z*Z);a=atan2(Z,X+1e-6);rib=cos(a*17.)
    aba=1+.045*rib
    d=ell(x,y,z,4.5,2.5,0,24.5*aba,15.5,23.5*aba);oco=ell(x,y,z,4.5,-1.5,0,22*aba,14.2,21*aba)
    d=smax(d,-oco,.9);d=smax(d,-(y+3.2+1.7*rib-.05*x),1.0);d-=.75*rib*ss(3,14,r)
    d-=.30*sin(r*1.9);d=smin(d,ell(x,y,z,-15.5,11.5,0,6,4.6,8.5),2.2);q=.5+.5*sin(r*.62);k=.5+.5*rib;t=CONCHA
    o,c=craca(d,x,y,z,2.0,21,.20)
    if c>.45:t=CRACA
    # Coral growing on it.
    for i in range(7):
        A=i*2.399;R=5+11*h3(i,1,2,5);bx,bz=6+R*cos(A),R*sin(A)*.95;by=2.5+15.5*sqrt(max(.05,1-((bx-4.5)/24.5)**2-(bz/23.5)**2))
        if abs(x-bx)>8 or abs(z-bz)>8:continue
        H=6.5+5*h3(i,7,7,5);w=1.15
        f=cap(x,y,z,bx,by-1,bz,bx+.8,by+H*.55,bz,w*1.35,w)
        for j in range(5):
            B=j*1.257+i;hh=by+H*(.35+.1*j);f=min(f,cap(x,y,z,bx+.5,hh-1.2,bz,bx+.5+2.6*cos(B),hh+1.5+.5*j,bz+2.6*sin(B),w*.95,w*.72))
        if f<o:o=f;t=CORAL if i%2 else CORAL2;q=min(1.,max(0.,(y-by)/(H+3)))
    return o,t,k,q,1.
@J
def braco(x,y,z):
    d=cap(x,y,z,0,0,0,0,-42,0,11.4,8.6);d=smin(d,ell(x,y,z,0,-17,3.2,10.6,14.5,10.4),4);d=smin(d,ell(x,y,z,0,-20,-5,9.6,14,8),4)
    d,k,q,k2=rocha(d,x,y,z,10.5,1.5,14);o,c=craca(d,x,y,z,2.1,15,.24)
    return o,(CRACA if c>.45 else ROCHA),k,q,k2
@J
def ante(x,y,z):
    d=cap(x,y,z,0,0,0,0,-41,0,9.4,7.4);d=smin(d,ell(x,y,z,0,-17,0,13.4,17.5,13.2),5)
    # The cuff: a rim of rock over the wrist.
    r=sqrt(x*x+z*z);a=atan2(x,z);d=smin(d,max(abs(r-10.6)-2.1,abs(y+34.5+1.2*sin(a*7))-3.6),1.8)
    d,k,q,k2=rocha(d,x,y,z,9.5,1.6,18);t=ROCHA
    for i in range(3):
        f=cap(x,y,z,0,-3-i*8.5,-9,0,3-i*7.5,-20+i*2.4,3.6-.4*i,.4);f=max(f,abs(x)-2.6)
        if f<d and z<-14.5+i*1.5:t=ESPUMA
        d=smin(d,f,1.4)
    o,c=craca(d,x,y,z,2.0,19,.10)
    if c>.45 and t==ROCHA:t=CRACA
    for i in range(8):
        A=i*.785+.4;l=7+9*h3(i,8,1,4);X,Z=11.2*sin(A),11.2*cos(A)
        f=cap(x-.7*sin(y*.5+i*2),y,z,X,-35,Z,X*1.12,-38-l,Z*1.12,1.5,.35)
        if f<o:o=f;t=ALGA;q=h3(i,2,2,4)
    return o,t,k,q,k2
# Lying along z, its back up, the thumb toward -x.
@J
def mao(x,y,z):
    d=box(x,y-.05*max(0.,z-4),z,0,0,9,9.6,4.6,10.4,3.4);d=smin(d,cap(x,y,z,0,0,-3,0,0,4,7.4,7.0),3);t=ROCHA;ponta=1e9
    for i in range(3):
        X=(-6.6,.4,7.2)[i];l=(1.,1.12,.94)[i];sp=(-1.4,0.,1.7)[i]
        f=smin(cap(x,y,z,X,.6,17,X+sp*.6,2.6,17+9.5*l,4.0,3.6),cap(x,y,z,X+sp*.6,2.6,17+9.5*l,X+sp,-2.6,17+17.5*l,3.6,2.9),1.0)
        d=smin(d,f,1.3);ponta=min(ponta,cap(x,y,z,X+sp,-2.2,16.6+17.5*l,X+sp*1.1,-6.4,17+22.5*l,2.3,.35))
    f=smin(cap(x,y,z,-8,-.6,4,-15.4,0,11,4.3,3.7),cap(x,y,z,-15.4,0,11,-15.0,-2.4,18.5,3.7,2.7),1.0);d=smin(d,f,2.0);ponta=min(ponta,cap(x,y,z,-15.0,-2.2,18,-14.2,-5.4,23.4,2.1,.35))
    d=smin(d,ell(x,y,z,0,4.2,7.5,6.4,2.4,6.4),1.6)
    d,k,q,k2=rocha(d,x,y,z,7.4,.95,25,.7);o,c=craca(d,x,y,z,1.7,26,.26)
    if c>.45:t=CRACA
    if ponta<o:o=ponta;t=DENTE
    return o,t,k,q,k2
@J
def coxa(x,y,z):
    d=cap(x,y,z,0,0,0,0,-46,1,13.6,10);d=smin(d,ell(x,y,z,0,-18,4.5,12.6,18,11),5)
    d,k,q,k2=rocha(d,x,y,z,11.5,1.6,31);o,c=craca(d,x,y,z,2.2,32,.24)
    return o,(CRACA if c>.45 else ROCHA),k,q,k2
@J
def canela(x,y,z):
    d=cap(x,y,z,0,0,0,0,-44,0,10,8.4);d=smin(d,ell(x,y,z,0,-15,-4,10.6,16,10.2),4);d=smin(d,ell(x,y,z,0,1.5,7.2,9.4,10.4,6.6),2.6)
    r=sqrt(x*x+z*z);d=smin(d,max(abs(r-11.2)-2.4,abs(y+40)-4),2)
    d,k,q,k2=rocha(d,x,y,z,10,1.6,37);t=ROCHA
    d=smax(d,-ell(x,y,z,0,2,16,5.6,6.2,5.5),1.0)
    # Where the sea comes up to, more of what grows there.
    lin=ss(-31,-20,y)*(1-ss(-16,-8,y));o,c=craca(d,x,y,z,2.0,38,.34-.5*lin)
    if c>.45:t=CRACA
    return o,t,k,q,k2
@J
def pe(x,y,z):
    d=smin(ell(x,y,z,0,-3,7,12,6.5,19),cap(x,y,z,0,2,0,0,-4,1,9.4,10),3);d=max(d,-(y+8.5))
    d,k,q,k2=rocha(d,x,y,z,9,1.2,41);return d,ROCHA,k,q,k2
# A coaster that ran aground on him, years ago: the bow is gone.
@J
def navio(x,y,z):
    L=z/21.;bx=5.6*sqrt(max(.02,1-max(0.,abs(L+.12)-.35)**2*2.1));fundo=-4.6+3.2*max(0.,L-.45)**2
    casco=max(abs(x)-bx+.16*max(0.,-y)**1.35*.55,-(y-fundo),y-3.2-1.6*max(0.,L-.3),abs(z)-20.5)
    dentro=max(abs(x)-bx+1.0+.16*max(0.,-y)**1.35*.55,-(y-1.2),abs(z)-19.6)
    casco=max(casco,-dentro);casco=max(casco,z-13.5-2.2*noise(x*.5,y*.5,0.,6)-1.4*sin(y*1.7))
    o=casco;t=CASCO if y<.6 else CASCO2;q=noise(x*.22,y*.22,z*.22,8)
    f=min(box(x,y,z,0,5.2,-11.5,4.1,3.4,5.6,.3),box(x,y,z,0,9.6,-11.0,3.2,1.6,3.6,.3))
    if f<o:
        o=f;t=BRANCO
        if (y>8.9 and y<10.5 and (abs(x)>2.9 or abs(z+11)>3.3)) or (y>5.0 and y<6.4 and (z%2.6)<1.2 and abs(x)>3.8):t=VIDRO
    f=cap(x,y,z,0,9,-14.5,0,16.5,-15.6,1.7,1.7);f=max(f,y-15.8)
    if f<o:o=f;t=CORAL if y<13.6 else FERRO
    f=min(cap(x,y,z,0,2,3,0,15,2.2,.42,.3),cap(x,y,z,0,13,2.4,0,5.5,10.8,.3,.24),box(x,y,z,0,2.4,7.5,2.6,1.3,2.6,.2))
    if f<o:o=f;t=FERRO
    return o,t,1.,.5+.5*q,1.

# --- paint -------------------------------------------------------------------
P={'fundo':hx(0x10232f),'a':hx(0x234a5a),'b':hx(0x2f6470),'c':hx(0x35564f),'d':hx(0x4a6a76),'alga':hx(0x3f6b2e),'alga2':hx(0x6b8a35),'luz':hx(0x3df2d2),'craca':hx(0xc9bb9c),'craca2':hx(0x8f8a78),
 'espuma':hx(0xeaf6f2),'dente':hx(0xe9dfc2),'olho':hx(0xff7a1c),'olho2':hx(0xffd23c),'coral':hx(0xe5483c),'coral2':hx(0xf2a03a),'rosa':hx(0xf58a9a),'concha':hx(0xe27b4a),'concha2':hx(0xf3dcb8),'ferro':hx(0x6e4430),'ferro2':hx(0xa65f34),
 'boca':hx(0x1fd0b8),'casco':hx(0x8e2f24),'casco2':hx(0x2c4a66),'ferrugem':hx(0xa4562c),'vidro':hx(0xffd98a),'branco':hx(0xd8d2c4)}
P={k:np.array(v) for k,v in P.items()}
mix=lambda a,b,t:a+(b-a)*np.clip(t,0,1)[...,None]
BRILHO={'torso':(.95,1),'cabeca':(.5,1),'braco':(.22,1),'ante':(.45,1),'mao':(.35,1),'quadril':(.25,1),'coxa':(.18,1),'canela':(.38,1),'queixo':(.3,1),'pe':(0,1)}
def pinta(nome,V,n,T,k,q,k2):
    x,y,z=V.T;N=np.array([noise(*(p*.05),77) for p in V]);N2=np.array([noise(*(p*.3),78) for p in V]);g=np.zeros(len(V))
    c=mix(P['a'],P['b'],q*1.5-.2);c=mix(c,P['c'],(N*1.6+.1));c=mix(c,P['d'],np.clip(n[:,1],0,1)*.55+.25*N2);c=mix(P['fundo'],c,.12+.88*k*(.35+.65*k2))
    # Green where the light comes from.
    c=mix(c,mix(P['alga'],P['alga2'],.5+N2),np.clip(n[:,1]*1.6-.75,0,1)*np.clip(.55+N*1.4,0,1)*.8)
    # Light in the cracks: most of it round the crystals.
    b=BRILHO.get(nome,(0,1))[0]
    perto={'torso':np.exp(-((x**2+(y-39)**2+(z-18)**2)/900)),'canela':np.exp(-((x**2+(y-2)**2+(z-12)**2)/230)),'cabeca':np.exp(-((x**2+(y-21)**2+(z-12)**2)/120))}.get(nome,0)
    f=np.clip((1-k)*2.1-1.0,0,1)*np.clip(b*np.clip(N*3.+.15,0,1)+perto*1.3,0,1);c=mix(c,P['luz'],f);g=f*.95
    def poe(t,cor,br=0.):
        m=T==t
        if m.any():c[m]=(cor[m] if cor.ndim>1 else cor);g[m]=br
    poe(CRACA,mix(P['craca2'],P['craca'],.55+N2*.8));poe(ESPUMA,mix(P['d'],P['espuma'],.8+.4*N2),.06);poe(DENTE,mix(P['craca2'],P['dente'],.8+N2*.5),.05)
    poe(CORAL,mix(P['coral'],P['rosa'],q*1.1-.15),.10);poe(CORAL2,mix(P['coral2'],P['concha2'],q*1.1-.15),.10)
    poe(CONCHA,mix(mix(P['concha'],P['concha2'],q),P['craca2'],.32*(1-k)),.03);poe(FERRO,mix(P['ferro'],P['ferro2'],.5+N2),0.)
    poe(ALGA,mix(P['alga'],P['alga2'],q*.9+.2*N2),.03);poe(BOCA,P['boca'],.85);poe(CASCO,mix(P['casco'],P['ferrugem'],q*1.3-.2));poe(CASCO2,mix(P['casco2'],P['ferrugem'],q*1.6-.5));poe(VIDRO,P['vidro'],.9);poe(BRANCO,mix(P['branco'],P['ferrugem'],q*1.4-.75))
    m=T==OLHO
    if m.any():c[m]=mix(P['olho2'],P['olho'],np.clip(np.hypot(np.abs(x[m])-6.7,(y[m]-12.4)*1.6)/4.2,0,1));g[m]=1.
    return np.clip(c,0,1),g

# --- from field to mesh --------------------------------------------------------
@nb.njit(parallel=True,fastmath=True,cache=True)
def campo(f,X,Y,Z,D):
    for i in nb.prange(len(X)):
        for j in range(len(Y)):
            for k in range(len(Z)):D[i,j,k]=f(X[i],Y[j],Z[k])[0]
@nb.njit(parallel=True,fastmath=True,cache=True)
def em(f,V,H,n,A,ao):
    e=H*.9
    for i in nb.prange(len(V)):
        x,y,z=V[i];d,t,k,q,k2=f(x,y,z);A[i,0]=d;A[i,1]=t;A[i,2]=k;A[i,3]=q;A[i,4]=k2
        a=f(x+e,y,z)[0]-f(x-e,y,z)[0];b=f(x,y+e,z)[0]-f(x,y-e,z)[0];c=f(x,y,z+e)[0]-f(x,y,z-e)[0];l=sqrt(a*a+b*b+c*c)+1e-9;a/=l;b/=l;c/=l;n[i,0]=a;n[i,1]=b;n[i,2]=c;o=1.
        for r in (2.,5.,11.):
            v=.42+.58*f(x+a*r*H,y+b*r*H,z+c*r*H)[0]/(r*H);v=.32 if v<.32 else 1. if v>1 else v;o*=v**.55
        ao[i]=o
PARTES={'torso':(torso,(-56,-16,-48),(56,80,34),.72,9500),'quadril':(quadril,(-31,-42,-27),(31,9,29),.52,7600),'cabeca':(cabeca,(-20,-20,-28),(20,47,24),.42,8200),'queixo':(queixo,(-17,-32,-7),(17,7,22),.36,2900),
 'concha':(concha,(-24,-7,-27),(33,34,27),.46,5600),'braco':(braco,(-15,-52,-15),(15,14,17),.5,2300),'ante':(ante,(-18,-58,-24),(18,12,18),.46,4300),'mao':(mao,(-22,-10,-12),(15,9,44),.42,3600),
 'coxa':(coxa,(-18,-58,-17),(18,16,20),.55,2100),'canela':(canela,(-17,-54,-18),(17,15,18),.5,2900),'pe':(pe,(-15,-10,-14),(15,14,28),.7,500),'navio':(navio,(-8,-6.5,-22),(8,18,18),.26,4200)}
def faz(nome):
    f,lo,hi,H,tris=PARTES[nome];t0=time.time();X,Y,Z=[np.arange(lo[i],hi[i]+H,H) for i in range(3)];D=np.empty((len(X),len(Y),len(Z)),np.float32);campo(f,X,Y,Z,D)
    V,F,_,_=marching_cubes(D,0,spacing=(H,H,H));V=V+np.array(lo);g=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    if np.einsum('ij,ij->i',g,V[F[:,0]]-V.mean(0)).sum()<0:F=F[:,::-1]
    # Crumbs that hang in the air are left out.
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    _,lab=connected_components(coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),shape=(len(V),)*2),directed=False)
    conta=np.bincount(lab);bom=conta[lab]>=max(60,conta.max()*.002);F=F[bom[F[:,0]]]
    out={}
    for q,t in((nome,tris),(nome+'_',int(tris*.42))):
        W,T=V.astype(np.float32),F.astype(np.int32)
        for ag in(3,5,7,9,10):
            if len(T)>t*1.04:W,T=fs.simplify(W,T,1-t/len(T),agg=ag)
        used=np.unique(T);re=np.zeros(len(W),int);re[used]=np.arange(len(used));W=W[used];T=re[T]
        n=np.empty((len(W),3));A=np.empty((len(W),5));ao=np.empty(len(W));em(f,W.astype(np.float64),H,n,A,ao)
        c,g=pinta(nome,W.astype(np.float64),n,A[:,1].astype(int),A[:,2],A[:,3],A[:,4]);c=c*(.22+.78*ao[:,None])**np.where(g>.4,0,1)[:,None]
        out[q]=(W,n,c,g,T)
    print(f'{nome}: {len(F)} -> {len(out[nome][4])} / {len(out[nome+"_"][4])}  {time.time()-t0:.1f}s',flush=True);return out
def grava(partes,path):
    head=[];corpo=b''
    for k,(V,n,c,g,T) in partes.items():
        s=float(np.abs(V).max());N=len(V);v=np.zeros((N,4),'<i2');v[:,:3]=np.round(V/s*32767);m=np.zeros((N,4),'i1');m[:,:3]=np.round(np.clip(n,-1,1)*127);q=np.zeros((N,4),'u1');q[:,:3]=np.round(np.clip(c,0,1)*255);q[:,3]=np.round(np.clip(g,0,1)*255);t=T.astype('<u2').ravel()
        b=t.tobytes();b+=b'\0'*(-len(b)%4);corpo+=v.tobytes()+m.tobytes()+q.tobytes()+b;head.append({'name':k,'n':N,'m':len(t),'s':s})
    h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
    with open(path,'wb') as f:f.write(struct.pack('<I',len(h))+h+corpo)
    print(path,os.path.getsize(path)//1024,'KB')
if __name__=='__main__':
    import pickle
    guarda='/tmp/maremoto.pkl';todas=pickle.load(open(guarda,'rb')) if os.path.exists(guarda) else {}
    for p in(sys.argv[1:] or PARTES):todas.update(faz(p))
    pickle.dump(todas,open(guarda,'wb'))
    if all(p in todas for p in PARTES):grava({k:todas[k] for p in PARTES for k in(p,p+'_')},os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../art/people/maremoto.bin'))
