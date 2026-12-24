# The fight's two songs, written and played here note by note: no samples.
#   python3 compose.py            writes art/music/combate.mp3 and chefe.mp3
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
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../art/music/')
combate();chefe();passeio()
