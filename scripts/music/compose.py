# The game's songs, written and played here note by note: no samples.
#   python3 compose.py [name...]   writes art/music/<name>.mp3, or all of them
import numpy as np,subprocess,sys,os
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;rng=np.random.default_rng(1933)
hz=lambda n:440*2**((n-69)/12)
def filt(x,kind,f,order=2):return sosfilt(butter(order,np.array(f)/(SR/2),kind,output='sos'),x)
def env(n,a,d,s=0.,r=.01):
    t=np.arange(n)/SR;e=np.minimum(1,t/max(a,1e-4))*(s+(1-s)*np.exp(-np.maximum(0,t-a)/d));k=min(n,int(r*SR));e[-k:]*=np.linspace(1,0,k);return e
def saw(f,n,det=(0,),ph=None):
    t=np.arange(n)/SR;o=0
    for d in det:o=o+2*((f*2**(d/1200)*t+(rng.random() if ph is None else ph))%1)-1
    return o/len(det)
class Song:
    def __init__(s,bpm,bars):
        s.step=60/bpm/4;s.n=int(round(bars*16*s.step*SR));s.dry=np.zeros((s.n,2));s.wet=np.zeros((s.n,2))
    def put(s,x,at,g=1,pan=0,send=0.):
        i=int(at*s.step*SR)%s.n;idx=(i+np.arange(len(x)))%s.n;l,r=np.cos((pan+1)*np.pi/4)*g,np.sin((pan+1)*np.pi/4)*g
        np.add.at(s.dry,(idx,0),x*l);np.add.at(s.dry,(idx,1),x*r)
        if send:np.add.at(s.wet,(idx,0),x*l*send);np.add.at(s.wet,(idx,1),x*r*send)
    def master(s,path,duck=None):
        L=int(2.4*SR);ir=rng.normal(size=(L,2))*np.exp(-np.arange(L)/SR/.55)[:,None];ir=np.stack([filt(ir[:,k],'band',[220,5200],1) for k in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
        w=np.stack([fftconvolve(np.r_[s.wet[:,k],s.wet[:L,k]*0],ir[:,k])[:s.n+L] for k in(0,1)],1);w[:L]+=w[s.n:s.n+L];x=s.dry+w[:s.n]*.9
        x=np.stack([filt(np.r_[x[-SR:,k],x[:,k]],'high',32)[SR:] for k in(0,1)],1)
        x/=np.percentile(np.abs(x),99.7);x=np.tanh(x*.92)*.92
        subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a','128k',path],input=x.astype('<f4').tobytes(),check=True);print(path,round(s.n/SR,1),'s')
def kick(p=1):
    n=int(.34*SR);t=np.arange(n)/SR;return p*(np.sin(2*np.pi*(46*t+34*.045*(1-np.exp(-t/.045))*3.2))*np.exp(-t/.13)+.25*filt(rng.normal(size=n),'high',3000)*np.exp(-t/.004))
def snare():
    n=int(.28*SR);t=np.arange(n)/SR;return .8*filt(rng.normal(size=n),'band',[900,8500])*np.exp(-t/.075)+.6*np.sin(2*np.pi*(185*t+2*np.exp(-t/.02)))*np.exp(-t/.06)
def hat(d=.03):
    n=int(d*5*SR);t=np.arange(n)/SR;return filt(rng.normal(size=n),'high',7500)*np.exp(-t/d)
def crash():
    n=int(2.2*SR);t=np.arange(n)/SR;return filt(rng.normal(size=n),'high',4200)*np.exp(-t/.6)
def taiko(f=70,d=.38):
    n=int(1.1*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(f*t+f*.03*2*(1-np.exp(-t/.03))))*np.exp(-t/d)+.35*filt(rng.normal(size=n),'low',900)*np.exp(-t/.05)
def bass(n0,steps,s,drive=3.2,cut=900):
    n=int(steps*s.step*SR*.94);x=saw(hz(n0),n,(-6,6))+.6*np.sign(np.sin(2*np.pi*hz(n0)*np.arange(n)/SR));x=np.tanh(x*drive);return filt(x,'low',cut)*env(n,.004,.35,.55,.02)
def spic(n0,s,steps=1.5):
    n=int(steps*s.step*SR);x=saw(hz(n0),n,(-11,-4,5,12));return filt(filt(x,'low',3600),'high',180)*env(n,.008,.07,.12,.02)
def brass(n0,steps,s,bright=2600):
    n=int(steps*s.step*SR);x=saw(hz(n0),n,(-9,0,8));e=env(n,.03,.5,.62,.06);a=filt(x,'low',700)*.7+filt(x,'low',bright)*np.minimum(1,np.arange(n)/SR/.05)*np.exp(-np.arange(n)/SR/.7);return np.tanh(1.4*a)*e
def choir(n0,steps,s,vowel=((620,1050,2500))):
    n=int(steps*s.step*SR);t=np.arange(n)/SR;f=hz(n0)*(1+.004*np.sin(2*np.pi*5.1*t+rng.random()*6));x=0
    for d in(-13,-5,4,11):x=x+2*((np.cumsum(f)/SR*2**(d/1200)+rng.random())%1)-1
    o=sum(filt(x,'band',[v*.88,v*1.13],1)*g for v,g in zip(vowel,(1,.7,.3)));return o*env(n,.16,9,1,.3)
def lead(n0,steps,s):
    n=int(steps*s.step*SR);t=np.arange(n)/SR;f=hz(n0)*(1+.006*np.sin(2*np.pi*5.6*t)*np.minimum(1,t/.25));p=np.cumsum(f)/SR;x=np.tanh(2.6*(2*(p%1)-1+.7*(2*((p*1.006)%1)-1)));return filt(x,'band',[260,4200],1)*env(n,.012,.8,.6,.04)

def combate():
    s=Song(152,32);roots=[38,38,34,36,38,38,41,33]           # D D Bb C D D F A
    thirds={38:(0,3,7),34:(0,4,7),36:(0,4,7),41:(0,4,7),33:(0,4,7)}
    tune=[(0,74,3),(3,77,3),(6,81,4),(10,79,2),(12,77,4),(16,76,3),(19,77,3),(22,74,10),(32,70,3),(35,74,3),(38,77,4),(42,82,2),(44,81,4),(48,79,6),(54,76,10),
          (64,74,3),(67,77,3),(70,81,4),(74,86,2),(76,84,4),(80,81,3),(83,79,3),(86,81,10),(96,84,3),(99,81,3),(102,77,4),(106,79,2),(108,81,4),(112,76,6),(118,73,10)]
    for bar in range(32):
        at=bar*16;r=roots[bar%8];sec=bar//8;ch=thirds[r]
        full=sec!=2
        for k in((0,6,8,14) if bar%2 else(0,3,8,10)) if full else(0,8):s.put(kick(),at+k,.95)
        for k in(4,12) if full else(12,):s.put(snare(),at+k,.62,.05,.25)
        if bar%8==7:
            for i,k in enumerate((10,11,13,14,15)):s.put(snare(),at+k,.3+.08*i,-.2+.1*i,.2);s.put(taiko(90+8*i,.2),at+k,.4,.3-.15*i)
        for k in range(0,16,1 if sec in(1,3) else 2):s.put(hat(.09 if k%8==6 else .022),at+k,.10 if k%4 else .17,.35 if k%2 else -.25)
        for k in range(16):
            if k%4!=3 or sec==3:s.put(bass(r-(0 if k%8<6 else -12)*(k%8==6),1,s),at+k,.36 if full else .26)
        pat=(0,2,1,0,2,1,0,2,0,1,2,0,1,2,1,2)
        for k in range(16):s.put(spic(r+24+ch[pat[k]]+(12 if sec==3 and k%4==0 else 0),s),at+k,.30 if k%4 else .42,-.45,.3);s.put(spic(r+12+ch[pat[(k+3)%16]],s),at+k,.20,.5,.25)
        if sec>=1:
            for k,l in((0,3),(6,2),(10,4)) if full else((0,14),):
                for j,c in enumerate(ch):s.put(brass(r+12+c,l,s),at+k,.22,(-.3,0,.3)[j],.35)
        if sec==2:
            for c in ch:s.put(choir(r+24+c,16,s),at,.20,rng.uniform(-.6,.6),.5)
        if bar%8==0:s.put(crash(),at,.24,0,.3);s.put(taiko(58,.6),at,.8,0,.3)
    for sec in(1,3):
        for a,n,l in tune:s.put(lead(n,l,s),sec*128+a,.23,.08,.4);sec==3 and s.put(lead(n-12,l,s),sec*128+a,.13,-.3,.3)
    s.master(OUT+'combate.mp3')
def chefe():
    s=Song(118,32);roots=[36,36,37,36,32,34,37,31]           # C C Db C Ab Bb Db G
    ch={36:(0,3,7),37:(0,4,7),32:(0,4,7),34:(0,3,7),31:(0,4,7)}
    horn=[(0,60,6),(6,63,2),(8,67,8),(16,66,6),(22,67,2),(24,63,8),(32,61,6),(38,65,2),(40,68,8),(48,67,12),(64,68,6),(70,67,2),(72,63,8),(80,65,6),(86,63,2),(88,62,8),(96,61,6),(102,65,2),(104,68,4),(108,73,4),(112,71,12)]
    for bar in range(32):
        at=bar*16;r=roots[bar%8];sec=bar//8;c3=ch[r]
        for k,g in((0,1),(3,.55),(6,.8),(10,.95),(12,.5),(14,.6)):s.put(taiko(56 if k in(0,10) else 74,.42),at+k,.85*g,rng.uniform(-.3,.3),.3)
        if sec:
            for k in(0,7,10):s.put(kick(1.1),at+k,.9)
            s.put(snare(),at+8,.85,0,.45)
            for k in range(0,16,2):s.put(hat(.05),at+k,.09,.3)
        for k in((0,1,2,6,7,8,11,12,14) if sec!=2 else(0,6,12)):s.put(bass(r,1.6 if k in(2,8,14) else 1,s,4.4,1150),at+k,.46);s.put(bass(r-12,1.4,s,2,320),at+k,.42)
        if sec!=0:
            for k in range(16):s.put(spic(r+24+(0,1,0,3,0,1,0,7)[k%8]*(1 if r!=37 else 1),s),at+k,.26 if k%4 else .4,.45 if k%2 else -.45,.35)
        for j,c in enumerate(c3):
            s.put(choir(r+24+c,16,s,(480,900,2400) if bar%2 else(700,1150,2600)),at,.24 if sec else .30,(-.6,0,.6)[j],.6)
            if sec in(1,3):
                for k,l in((0,5),(8,3),(12,3)):s.put(brass(r+c+(12 if j else 0),l,s,1900),at+k,.30,(-.35,0,.35)[j],.4)
        if bar%4==0:s.put(crash(),at,.26,0,.4)
        if bar%8==7:
            for i in range(8):s.put(taiko(62+7*i,.25),at+8+i,.45+.06*i,-.7+.2*i,.25)
    for sec in(2,3):
        for a,n,l in horn:s.put(brass(n,l,s,2300),sec*128+a,.34,.1,.5);s.put(brass(n-12,l,s,1500),sec*128+a,.28,-.15,.4)
        if sec==3:
            for a,n,l in horn:s.put(choir(n+12,l,s),sec*128+a,.20,.2,.6)
    s.master(OUT+'chefe.mp3')
def pluck(n0,s,steps=3):
    n=int(steps*s.step*SR);t=np.arange(n)/SR;f=hz(n0);return (np.sin(2*np.pi*f*t+1.6*np.exp(-t/.06)*np.sin(2*np.pi*2*f*t))+.3*np.sin(2*np.pi*3*f*t)*np.exp(-t/.05))*env(n,.003,.22,0,.02)
def passeio():
    s=Song(112,32);roots=[38,45,43,45,47,45,43,45]           # D A G A Bm A G A
    ch={38:(0,4,7),45:(0,4,7),43:(0,4,7),47:(0,3,7)}
    tune=[(0,74,4),(4,78,2),(6,81,6),(14,83,2),(16,81,6),(22,78,2),(24,76,8),(32,79,4),(36,78,2),(38,76,4),(42,74,2),(44,76,4),(48,73,12),(64,78,4),(68,81,2),(70,83,6),(78,85,2),(80,86,6),(86,83,2),(88,81,8),(96,79,4),(100,81,2),(102,83,4),(106,81,2),(108,78,4),(112,76,12)]
    for bar in range(32):
        at=bar*16;r=roots[bar%8];sec=bar//8;c3=ch[r]
        for k in(0,7,10):s.put(kick(.9),at+k,.72)
        for k in(4,12):s.put(snare(),at+k,.40,.05,.25)
        for k in range(0,16,2 if sec==0 else 1):s.put(hat(.07 if k%8==6 else .02),at+k+(.18 if k%2 else 0),.06 if k%4 else .11,.3 if k%4 else -.2)
        for k,o,l in((0,0,2),(3,0,1),(6,12,1),(7,0,2),(10,7,2),(13,12,1),(14,10 if r==45 else 7,1)):s.put(bass(r-12+o if r>42 else r+o-0,l,s,1.7,620),at+k,.40)
        pat=(0,2,1,2,0,2,1,2,0,1,2,1,0,2,1,2)
        for k in range(0,16,1 if sec in(1,3) else 2):s.put(pluck(r+24-(12 if r>44 else 0)+c3[pat[k]]+(12 if k%8==6 else 0),s),at+k,.20 if k%4 else .28,-.5 if k%2 else .4,.4)
        for j,c in enumerate(c3):
            n=int(16*s.step*SR);x=filt(saw(hz(r+12+c+(0 if r>42 else 12)),n,(-12,-4,5,13)),'low',1500);s.put(x*env(n,.25,9,1,.3),at,.11+.03*(sec>1),(-.6,.1,.6)[j],.5)
            if sec in(1,3):s.put(brass(r+12+c,2,s),at+6,.13,(-.3,0,.3)[j],.4);s.put(brass(r+12+c,3,s),at+10,.13,(-.3,0,.3)[j],.4)
        if bar%8==0:s.put(crash(),at,.14,0,.3)
    for sec in(1,3):
        for a,n,l in tune:s.put(lead(n,l,s) if sec==1 else brass(n,l,s,3000),sec*128+a,.20 if sec==1 else .26,.05,.45);sec==3 and s.put(lead(n+12,l,s),sec*128+a,.07,.3,.4)
    for a,n,l in tune[:13]:s.put(pluck(n,s,6),2*128+a,.26,.1,.5)
    s.master(OUT+'passeio.mp3')
from scipy.signal import lfilter
def string(n0,steps,s,bright=.5,ring=1.6,body=1.,pick=.13):
    # A plucked string: a burst of noise going round, a little duller each time.
    f=hz(n0);n=int(max(steps*s.step*2.2,.35)*SR);D=SR/f-.5;N=int(D);fr=D-N;g=10**(-3/(f*ring))
    x=np.zeros(n);b=rng.uniform(-1,1,N+2);b=lfilter([1-(1-bright)*.8],[1,-(1-bright)*.8],b);k=max(1,int(N*pick));b=b-np.roll(b,k);x[:len(b)]=b[:n]
    a=np.zeros(N+3);a[0]=1;a[N]-=g*.5*(1-fr);a[N+1]-=g*.5;a[N+2]-=g*.5*fr
    y=lfilter([1],a,x);y=y+body*.5*filt(y,'band',[180,420],1);y/=np.abs(y).max()+1e-9;return y*env(n,.001,9,1,.08)
def viola(n0,steps,s):   # a course of two strings, the lower ones in octaves
    a=string(n0,steps,s,.75,1.7,.6,.11);m=string(n0+.06,steps,s,.75,1.7,.6,.17);o=string(n0+12,steps,s,.8,1.2,.3,.1)*(.45 if n0<64 else .0);L=max(len(a),len(m),len(o));r=np.zeros(L)
    for q in(a,m,o):r[:len(q)]+=q
    return r*.5
def squeeze(n0,steps,s):   # an accordion: two reeds a little apart
    n=int(steps*s.step*SR);t=np.arange(n)/SR;f=hz(n0);x=0
    for d in(-7,7):
        p=(f*2**(d/1200)*t+rng.random())%1;x=x+(2*(p<.32)-1)*.6+(2*p-1)*.4
    return filt(filt(x,'low',3200),'high',240)*env(n,.035,9,1,.05)*(1+.05*np.sin(2*np.pi*5.2*t))
def fiddle(n0,steps,s):
    n=int(steps*s.step*SR);t=np.arange(n)/SR;f=hz(n0)*(1+.007*np.sin(2*np.pi*5.9*t)*np.minimum(1,t/.22))*(1-.03*np.exp(-t/.03));p=np.cumsum(f)/SR;x=2*(p%1)-1
    return (filt(x,'band',[300,900],1)+.8*filt(x,'band',[1800,3600],1)+.3*filt(x,'low',5000))*env(n,.05,9,1,.05)
def brush(d=.05):
    n=int(.16*SR);t=np.arange(n)/SR;return filt(rng.normal(size=n),'band',[1500,9000])*np.exp(-t/d)
def moda():
    # Viola caipira in thirds over a slow gallop, with the accordion behind.
    s=Song(98,32);A=(0,4,7);roots=[45,45,40,40,40,40,45,45,38,38,45,45,40,40,45,45]
    tune=[(0,69,2),(2,71,2),(4,73,4),(8,76,4),(12,73,4),(16,71,2),(18,73,2),(20,74,4),(24,73,4),(28,71,4),(32,71,2),(34,73,2),(36,74,4),(40,76,4),(44,74,4),(48,73,2),(50,71,2),(52,71,4),(56,68,8),
          (64,68,2),(66,69,2),(68,71,4),(72,74,4),(76,71,4),(80,69,2),(82,71,2),(84,73,4),(88,74,4),(92,71,4),(96,73,4),(100,71,2),(102,69,2),(104,69,8),(112,69,4),(116,73,4),(120,76,8),
          (128,78,4),(132,78,2),(134,76,2),(136,74,4),(140,78,4),(144,76,4),(148,74,2),(150,73,2),(152,74,8),(160,76,4),(164,76,2),(166,74,2),(168,73,4),(172,76,4),(176,74,2),(178,73,2),(180,71,4),(184,69,8),
          (192,71,4),(196,74,4),(200,78,4),(204,76,4),(208,74,2),(210,73,2),(212,71,4),(216,68,8),(224,69,4),(228,71,2),(230,68,2),(232,69,12)]
    def under(n):   # the second voice, a third or so below, in the key
        scale=[0,2,4,5,7,9,11];k=(n-69)%12;o=(n-69)//12;i=scale.index(k) if k in scale else min(range(7),key=lambda q:abs(scale[q]-k));i-=2;return 69+12*(o+i//7)+scale[i%7]
    for bar in range(32):
        at=bar*16;r=roots[bar%16];b=r if r>=40 else r+0;sec=bar//16
        s.put(string(b-0 if b>40 else b,6,s,.35,2.,1.4,.2),at,.62,0,.1);s.put(string(b+7 if b<43 else b-5,4,s,.35,2.,1.4,.2),at+8,.52,0,.1)
        ch=[r+12+c for c in A]+[r+24]
        for k,g in((3,.6),(4,.9),(6,.5),(7,.7),(11,.6),(12,.9),(14,.5),(15,.7)):
            for j,n in enumerate(ch if k%2==0 else ch[::-1]):s.put(string(n,2,s,.6,.7,.8,.16),at+k+j*.09,.13*g,-.35,.15)
        for k,g in((0,.55),(3,.25),(6,.35),(8,.5),(11,.25),(14,.35)):s.put(taiko(92 if k%8==0 else 150,.09),at+k,.34*g,.1,.1)
        for k in range(0,16,2):s.put(brush(.03),at+k,.045 if k%4 else .075,.3,.05)
        if sec or bar%16>=8:
            for j,c in enumerate(A):s.put(squeeze(r+24+c-(12 if r>42 else 0),15,s),at,.075,(-.5,.3,.6)[j],.35)
    for rep in(0,1):
        for a,n,l in tune:
            v=viola if rep==0 else None
            s.put(viola(n,l,s),rep*256+a,.95 if rep==0 else .60,.18,.25);s.put(viola(under(n),l,s),rep*256+a,.72 if rep==0 else .45,-.18,.25)
            if rep:s.put(squeeze(n,l*.95,s),256+a,.17,.25,.3);s.put(squeeze(under(n),l*.95,s),256+a,.12,-.25,.3)
    s.master(OUT+'moda.mp3')
def estrada():
    # The road: a train on the snare, banjo rolls, a fiddle over them.
    s=Song(126,32);A=(0,4,7);roots=[43,43,48,43,43,43,50,50,43,43,48,48,43,50,43,43]
    tune=[(0,74,4),(4,76,2),(6,79,6),(12,76,4),(16,74,4),(20,71,4),(24,74,8),(32,76,4),(36,79,2),(38,81,2),(40,79,4),(44,76,4),(48,74,12),(64,74,4),(68,76,2),(70,79,6),(76,81,4),(80,83,6),(86,81,2),(88,79,8),(96,78,4),(100,81,4),(104,78,4),(108,74,4),(112,76,4),(116,74,12),
          (128,83,6),(134,81,2),(136,79,4),(140,83,4),(144,81,4),(148,79,4),(152,76,8),(160,79,4),(164,81,4),(168,84,4),(172,81,4),(176,79,4),(180,76,2),(182,79,2),(184,76,8),(192,74,4),(196,76,2),(198,79,6),(204,76,4),(208,78,4),(212,81,4),(216,78,8),(224,79,14)]
    for bar in range(32):
        at=bar*16;r=roots[bar%16];lo=r-12 if r>46 else r;sec=bar//16
        for k,o in((0,0),(4,7 if lo+7<52 else -5),(8,0),(12,7 if lo+7<52 else -5)):s.put(string(lo-(12 if lo>42 else 0)+o,3,s,.28,1.1,1.6,.22),at+k,.72,0,.06)
        for k in range(16):s.put(brush(.045 if k%4==2 else .025),at+k,.20 if k%8==4 else .13 if k%4==2 else .06,.12,.1)
        for k in(0,8):s.put(kick(.8),at+k,.42)
        ch=[r+12+c for c in A]+[r+24,r+28]
        for k in(2,6,10,14):
            for j,n in enumerate(ch):s.put(string(n-(12 if r>46 else 0),1.6,s,.65,.45,.7,.15),at+k+j*.07,.13,-.4,.12)
        roll=(0,1,3,0,1,3,1,3,0,1,3,0,1,3,4,3)
        for k in range(16):s.put(string(ch[roll[k]]+(0 if r>46 else 12),1.2,s,.95,.5,.2,.07),at+k,.17 if k%4 else .25,.42,.12)
        if sec:
            for j,c in enumerate(A):s.put(squeeze(r+12+c+(0 if r>46 else 12),15,s),at,.045,(-.6,.2,.6)[j],.4)
    for rep in(0,1):
        for a,n,l in tune:
            s.put(fiddle(n,l,s),rep*256+a,.20,.1,.4)
            if rep:s.put(fiddle(n-(5 if (n-79)%12 in(0,5,7) else 3),l,s),256+a,.12,-.25,.4)
            else:s.put(string(n-12,l,s,.8,1.,.5,.1),a,.16,-.2,.2)
    s.master(OUT+'estrada.mp3')
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../art/music/')
# --- Christmas: tunes older than anyone's rights to them (Jingle Bells, 1857;
# We Wish You a Merry Christmas and Deck the Halls, traditional; Silent Night,
# 1818; Shchedryk, 1916), arranged and played here.
def sino(n0,d=.9,p=1):
    n=int(d*1.6*SR);t=np.arange(n)/SR;f=hz(n0);return p*sum(g*np.sin(2*np.pi*f*k*t)*np.exp(-t/(d*q)) for k,g,q in((1,.7,1),(2.76,.32,.5),(5.4,.16,.25),(.5,.12,1.2)))
def guizo():
    n=int(.13*SR);t=np.arange(n)/SR;return sum(np.sin(2*np.pi*f*t+rng.random()*6) for f in(5210,6170,7330,8290))*.25*np.exp(-t/.035)+.3*filt(rng.normal(size=n),'high',8000)*np.exp(-t/.02)
def tocar(s,tune,at,fn,g,pan=0,send=.35,oct=0,k=1):
    t=0
    for n,l in tune:
        if n:s.put(fn(n+oct,l*k),at+t*k,g,pan,send)
        t+=l
    return at+t*k
JB=[(76,4),(76,4),(76,8)]*2+[(76,4),(79,4),(72,6),(74,2),(76,16),(77,4),(77,4),(77,6),(77,2),(77,4),(76,4),(76,4),(76,2),(76,2)]
JINGLE=JB+[(76,4),(74,4),(74,4),(76,4),(74,8),(79,8)]+JB+[(79,4),(79,4),(77,4),(74,4),(72,16)]
JC=[36,36,36,36,41,36,38,43,36,36,36,36,41,36,43,36]
MAJ,MIN=(0,4,7),(0,3,7)
def acorde(r):return MIN if r in(38,45,40) else MAJ
def jingle():
    s=Song(188,48)
    for v in range(3):
        o=v*256
        for b,r in enumerate(JC):
            at=o+b*16;c=acorde(r)
            for k in(0,8):s.put(bass(r,3,s,1.6,700),at+k,.40);s.put(bass(r+7 if k==0 else r+12,2.4,s,1.6,700),at+k+4,.26)
            for k in(4,12):
                for j,x in enumerate(c):s.put(spic(r+24+x,s,2.4),at+k,.26,(-.4,0,.4)[j],.3)
            for k in range(0,16,2):s.put(guizo(),at+k,.34 if k%4==0 else .20,.3 if k%4 else -.3,.15)
            if v:
                for k in(0,8):s.put(kick(.8),at+k,.6)
                for k in(4,12):s.put(snare(),at+k,.30,.05,.25)
            if v==2:
                for x in c:s.put(choir(r+24+x,15,s),at,.13,rng.uniform(-.6,.6),.5)
        tocar(s,JINGLE,o,lambda n,l:sino(n+12,.5),.34,.15,.45)
        if v!=1:tocar(s,JINGLE,o,lambda n,l:brass(n-12,l*.92,s,3000),.34,-.2,.35)
        else:tocar(s,JINGLE,o,lambda n,l:lead(n,l*.92,s),.24,-.1,.35)
        if v==2:tocar(s,JINGLE,o,lambda n,l:brass(n-8,l*.92,s,2400),.16,.4,.35)
        s.put(crash(),o,.22,0,.3)
    s.master(OUT+'jingle.mp3')
WW=[(67,4),(72,4),(72,2),(74,2),(72,2),(71,2),(69,4),(69,4),(69,4),(74,4),(74,2),(76,2),(74,2),(72,2),(71,4),(67,4),(67,4),(76,4),(76,2),(77,2),(76,2),(74,2),(72,4),(69,4),(67,2),(67,2),(69,4),(74,4),(71,4),(72,8),
    (67,4),(72,4),(72,4),(72,4),(71,8),(71,4),(72,4),(71,4),(69,4),(67,8),(74,4),(76,4),(74,4),(72,4),(79,4),(67,4),(67,2),(67,2),(69,4),(74,4),(71,4),(72,8)]
WC=[36,41,38,43,40,45,43,36, 36,43,45,43,36,43,43,36]
SN=[(67,6),(69,2),(67,4),(64,12)]*2+[(74,8),(74,4),(71,12),(72,8),(72,4),(67,12)]+[(69,8),(69,4),(72,6),(71,2),(69,4),(67,6),(69,2),(67,4),(64,12)]*2+[(74,8),(74,4),(77,6),(74,2),(71,4),(72,12),(76,12),(72,4),(67,4),(64,4),(67,6),(65,2),(62,4),(60,24)]
SC=[36,36,36,36,43,43,36,36,41,41,36,36,41,41,36,36,43,43,36,36,36,43,36,36]
def noite():
    # We Wish You twice round, then Silent Night at half the pace.
    a=2*16*12+16;b=24*12*2;total=-(-(a+b+16)//16);s=Song(176,total)
    for v in range(2):
        o=12+v*192
        for i,r in enumerate(WC):
            at=o+i*12;c=acorde(r)
            s.put(bass(r,3.4,s,1.5,650),at,.42)
            for k in(4,8):
                for j,x in enumerate(c):s.put(spic(r+24+x,s,2.2),at+k,.26,(-.4,0,.4)[j],.3)
            for k in range(0,12,2):s.put(guizo(),at+k,.32 if k%4==0 else .16,.3 if k%4 else -.3,.15)
            if v:s.put(kick(.8),at,.55);s.put(snare(),at+8,.22,0,.25)
        tocar(s,WW,o-4,lambda n,l:sino(n+12,.5),.34,.15,.45);tocar(s,WW,o-4,(lambda n,l:brass(n,l*.92,s,3000)) if v else (lambda n,l:lead(n,l*.92,s)),.27,-.15,.35)
    o=a
    for i,r in enumerate(SC):
        at=o+i*24;c=acorde(r)
        for x in(*c,12):s.put(choir(r+12+x,24,s),at,.20,rng.uniform(-.6,.6),.55)
        for k,x in enumerate((0,c[1],7,12,7,c[1])):s.put(sino(r+24+x,.7),at+k*4,.13,.4*np.sin(k),.5)
        s.put(bass(r,20,s,1.1,380),at,.20)
    tocar(s,SN,o,lambda n,l:sino(n+12,1.5),.34,.05,.6,k=2);tocar(s,SN,o,lambda n,l:choir(n,l,s,(480,1200,2700)),.30,-.1,.5,k=2)
    s.master(OUT+'noite.mp3')
DH=[(79,6),(77,2),(76,4),(74,4),(72,4),(74,4),(76,4),(72,4),(74,2),(76,2),(77,2),(74,2),(76,6),(74,2),(72,4),(71,4),(72,8)]
DECK=DH*2+[(74,6),(76,2),(77,4),(74,4),(76,6),(77,2),(79,4),(74,4),(76,2),(78,2),(79,4),(81,2),(83,2),(84,4),(83,4),(81,4),(79,8),(79,6),(77,2),(76,4),(74,4),(72,4),(74,4),(76,4),(72,4),(81,2),(81,2),(81,2),(81,2),(79,6),(77,2),(76,4),(74,4),(72,8)]
DC=[(36,36),(36,36),(43,36),(43,36)]*2+[(43,43),(36,43),(36,38),(43,43),(36,36),(36,36),(41,36),(43,36)]
def natalluta():
    # Deck the Halls with everything turned up, for the waves in the arena.
    s=Song(172,48)
    for v in range(3):
        o=v*256
        for b,(r1,r2) in enumerate(DC):
            at=o+b*16
            for k in((0,3,6,8,11,14) if b%2 else(0,3,8,10)):s.put(kick(),at+k,.9)
            for k in(4,12):s.put(snare(),at+k,.60,.05,.25)
            if b%8==7:
                for i,k in enumerate((10,11,13,14,15)):s.put(snare(),at+k,.3+.08*i,-.2+.1*i,.2)
            for k in range(0,16,2):s.put(guizo(),at+k,.30 if k%4==0 else .20,.35,.1);s.put(hat(.03),at+k,.10,-.3)
            for k in range(16):
                r=r1 if k<8 else r2
                if k%4!=3:s.put(bass(r,1,s,3.6,1000),at+k,.38)
            for h,r in((0,r1),(8,r2)):
                for j,x in enumerate((0,7,12)):s.put(brass(r+12+x,(3,7)[v==1],s,2200),at+h,.24,(-.4,0,.4)[j],.3)
            if v==2:
                for k in range(16):s.put(spic((r1 if k<8 else r2)+24+(0,7,12,16)[k%4],s),at+k,.22,-.45,.3)
        tocar(s,DECK,o,lambda n,l:lead(n,l*.95,s),.27,0,.35);tocar(s,DECK,o,lambda n,l:sino(n+12,.35),.26,.25,.35)
        if v:tocar(s,DECK,o,lambda n,l:lead(n-(5 if v==2 else 12),l*.95,s),.16,-.35,.35)
        s.put(crash(),o,.26,0,.3);s.put(crash(),o+128,.2,0,.3)
    s.master(OUT+'natalluta.mp3')
def natalchefe():
    # Shchedryk, the bells of it, heavy: for the great Santa.
    M=[(82,4),(81,2),(82,2),(79,4)];s=Song(168,54);B=864//12;low=[43,43,41,41,39,39,38,38]
    for b in range(B):
        at=b*12;r=low[b%8];sec=b//8;hard=sec not in(0,4)
        t=at
        for n,l in M:
            s.put(sino(n+12,.45),t,.36,.2,.45)
            if sec:s.put(spic(n,s,l*.8),t,.42,-.35,.35);s.put(spic(n-12,s,l*.8),t,.36,.35,.35)
            t+=l
        for k,g in((0,1),(4,.55),(8,.7),(10,.5)):s.put(taiko(56 if k==0 else 76,.4),at+k,.85*g,rng.uniform(-.3,.3),.3)
        if hard:
            s.put(kick(1.1),at,.95);s.put(kick(),at+6,.6);s.put(snare(),at+8,.75,0,.4)
            for k in(0,2,3,4,6,7,8,10):s.put(bass(r,1.2,s,4.4,1150),at+k,.44)
            for x in(0,7,12):s.put(brass(r+x,3.4,s,2300),at,.30,rng.uniform(-.4,.4),.35)
        if sec in(2,3,6,7,8):
            hi=[(86,4),(86,2),(86,2),(84,2),(82,2)] if b%4<2 else [(81,4),(81,2),(81,2),(79,2),(77,2)]
            t=at
            for n,l in hi:s.put(lead(n,l*.95,s),t,.25,.1,.4);s.put(lead(n-12,l*.95,s),t,.15,-.3,.35);t+=l
        if sec in(3,5,7,8):
            for x in(0,3 if r in(43,38) else 4,7,12):s.put(choir(r+24+x,12,s),at,.20,rng.uniform(-.6,.6),.5)
        if sec==5:
            for k in range(6):s.put(spic((67,69,70,72,74,76)[k]+(b%4)*2,s,2),at+k*2,.40,0,.35);s.put(brass((55,57,58,60,62,64)[k]+(b%4)*2,1.9,s),at+k*2,.24,0,.3)
        if b%8==0:s.put(crash(),at,.28,0,.3);s.put(taiko(48,.8),at,1,0,.35)
    s.master(OUT+'natalchefe.mp3')

for name in sys.argv[1:] or('combate','chefe','passeio','moda','estrada'):globals()[name]()
