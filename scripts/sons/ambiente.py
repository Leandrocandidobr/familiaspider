# Junta os sons ambiente do jogo (todos CC0, do OpenGameArt; ver o README) em voltas de ~26 s, mono, mp3.
# SONS=PASTA python3 scripts/sons/ambiente.py, com os pacotes de github.com/zuujis-cc0/opengameart-sound-effect-N em oga-N.
import numpy as np,subprocess,glob,os,random
R=32000;B=os.environ['SONS']+'/';D=os.path.join(os.path.dirname(__file__),'../../art/ambiente/');os.makedirs(D,exist_ok=True);random.seed(7)
def le(f,ini=0,dur=None,af=None):
  c=['ffmpeg','-v','error','-ss',str(ini)]+(['-t',str(dur)] if dur else [])+['-i',B+f]+(['-af',af] if af else [])+['-ac','1','-ar',str(R),'-f','f32le','-']
  return np.frombuffer(subprocess.run(c,capture_output=True).stdout,dtype=np.float32).copy()
def rms(x):return float(np.sqrt(np.mean(x*x))+1e-9)
def nivel(x,db):return x*(10**(db/20)/rms(x))
def borda(x,s=.05):n=int(s*R);n=min(n,len(x)//2);w=np.linspace(0,1,n);x=x.copy();x[:n]*=w;x[-n:]*=w[::-1];return x
def base(x,dur):
  n=int(dur*R)
  if len(x)>=n:return x[:n]
  # repete com emenda de 1 s
  k=int(min(1,len(x)/R/4)*R);o=np.zeros(n+len(x)+k,np.float32);p=0;w=np.sin(np.linspace(0,np.pi/2,k))
  while p<n:y=x.copy();y[:k]*=w if p else 1;y[-k:]*=w[::-1];o[p:p+len(y)]+=y;p+=len(y)-k
  return o[:n]
def poe(o,x,t,db):x=borda(nivel(x,db));i=int(t*R);m=min(len(x),len(o)-i);o[i:i+m]+=x[:m]
def salva(n,x,db=-27):
  x=nivel(x,db);p=np.abs(x).max();x=np.tanh(x/.5)*.5 if p>.5 else x
  subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(R),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','56k',D+n+'.mp3'],input=x.astype(np.float32).tobytes());print(n,round(len(x)/R,1),os.path.getsize(D+n+'.mp3'))
g=lambda p:sorted(glob.glob(B+p));rel=lambda f:f[len(B):]
# cidade: rua de verdade ao longe + passarinho
o=nivel(base(le('oga-11/high-traffic-road-sounds/gatve Varniu_2.ogg',6,28,'highpass=f=70,lowpass=f=1100'),26),-30);o+=nivel(base(le('oga-10/ambient-bird-sounds/birds-isaiah658_0.ogg',0,None,'highpass=f=1500,afftdn=nr=18,lowpass=f=7000'),26),-37);salva('cidade',o,-28)
# agua: rio Vistula
o=le('oga-10/sea-and-river-wave-sounds/VistulaShort_0.mp3',40,26,'lowpass=f=3200');salva('agua',o)
# praia: ondas uma a uma, gaivota longe
o=nivel(le('oga-10/sea-and-river-wave-sounds/VistulaShort_0.mp3',120,26,'lowpass=f=700'),-36);W=[le(rel(f),0,None,'lowpass=f=3600') for f in g('oga-11/beach-ocean-waves/*.flac')+g('oga-12/water-waves/*.flac')];t=.6
while t<21:w=random.choice(W);w=w*np.sin(np.linspace(0,np.pi,len(w)));poe(o,w,t,-27);t+=2.6+random.random()*1.6
G=[le(rel(f),0,None,'lowpass=f=5000') for f in g('oga-10/solo-seagull-sound-effects/Seagull Ambient *.wav')]
for t in (6,16.5):poe(o,random.choice(G)[:3*R],t,-38)
salva('praia',o)
# fundo do mar: ronco surdo + bolhas
o=nivel(base(le('oga-6/underwater-or-space-engine-rumble/underwater_or_space_engine_0.ogg',5,26,'lowpass=f=420,highpass=f=60'),26),-28);S=[le(rel(f),0,None,'lowpass=f=1800') for f in g('oga-10/40-cc0-water*/*/bubble_0*.ogg')]
for i in range(9):poe(o,random.choice(S),1+i*2.6+random.random(),-37)
salva('fundo',o)
# mata de outro planeta: a manha, mais lenta (mais grave), e bichos
o=nivel(base(le('oga-9/amb-morning-sounds-perfect-loop/amb_morning_0.ogg',0,22,'asetrate=44100*0.72,aresample=32000,highpass=f=300,lowpass=f=4200'),28),-30);A=[le(rel(f),0,4,'lowpass=f=3500') for f in g('oga-10/50-free*/*/*/*wilderness*.wav')+g('oga-10/50-free*/*/*wilderness*.wav')+g('oga-11/alien-animal-sounds/*/*/*.wav')[:8]]
print('bichos',len(A))
for i in range(6):
  if A:poe(o,random.choice(A),2+i*4.2+random.random()*2,-36)
salva('mata',o)
salva('deserto',le('oga-3/windy-ambient-noise/windy_ambiance_0.ogg',30,28,'lowpass=f=900,highpass=f=60'))
salva('gelo',le('oga-11/space-winds/space-wind_0.mp3',4,26,'asetrate=44100*0.7,aresample=32000,lowpass=f=1500'),-29)
o=nivel(base(le('oga-10/scifi-city-ambient-loop/busy_cyberworld.ogg',0,None,'lowpass=f=4200'),28),-28);V=[le(rel(f),0,6,'lowpass=f=1600') for f in g('oga-10/50-free*/*/*/*flyby*.wav')[:6]]
for t in (3,12,20.5):poe(o,random.choice(V),t,-35)
salva('porto',o)
salva('espaco',le('oga-10/sci-fi-background-noise/scifi background noise_0.ogg',8,30,'lowpass=f=1600'),-29)
o=nivel(base(le('oga-10/30-cc0-sfx-loops/sfx_loops/ambient_01.ogg',0,None,'lowpass=f=1500'),26),-30);T=[le(rel(f),0,None,'lowpass=f=3500') for f in g('oga-10/50-cc0-sci-fi-sfx/sci-fi-sfx/terminal_0*.ogg')]
for i in range(5):poe(o,random.choice(T)[:2*R],2+i*4.8+random.random(),-41)
salva('base',o)
# Por cima, em cada lugar, a gravacao feita no ElevenLabs (ELEVEN=PASTA, uma por lugar): sem o fundo de chiado,
# sem o agudo demais, e com a de cima ainda por baixo, mais longe.
E=os.environ.get('ELEVEN')
if E:
  B='';AGUDO=dict(cidade=4200,agua=3200,praia=3000,fundo=1800,mata=4600,deserto=1500,gelo=4200,porto=4000,espaco=1800,base=3400)
  for n,hz in AGUDO.items():
    a=le(os.path.join(D,n+'.mp3'));e=le(os.path.join(E,n+'.mp3'),0,None,f'volume=12dB,afftdn=nr=22:nf=-38:tn=1,highpass=f=70,lowpass=f={hz},lowpass=f={hz}');e=np.tile(e,int(np.ceil(len(a)/len(e))))[:len(a)]
    salva(n,nivel(e,-28)+nivel(a,-35),-28)
