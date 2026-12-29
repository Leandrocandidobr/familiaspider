# Corta, acerta o volume e empacota os sons de President Strike, feitos no
# ElevenLabs e baixados num arquivo só (a música da capa, o som de cada mapa,
# os tiros). O que não está aqui o jogo faz na hora (src/ps/som.js).
#   python3 scripts/ps/sons.py gravacao.mp3
# art/ps/sons.bin: int32 n; JSON {nome:[[em,bytes,segundos],...]}; mp3 (mono)
# art/ps/musica.bin: o mesmo, com {capa:[..., volta]} e os sons de lugar
import sys,os,json,struct,subprocess,numpy as np
SR=44100;R=os.path.join(os.path.dirname(__file__),'..','..','art','ps')
le=lambda f,c:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(c),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,c)
def mp3(x,kb,sr=44100):
    x=np.atleast_2d(x.T).T.astype(np.float32);return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac',str(x.shape[1]),'-i','-','-ar',str(sr),'-b:a',f'{kb}k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=x.tobytes(),capture_output=True,check=True).stdout
def tom(x,k):# mais agudo (k>1) e mais curto
    n=int(len(x)/k);return np.interp(np.arange(n)*k,np.arange(len(x)),x)
def limpa(x,pico,fim=.012,dur=None):
    """Do começo do som até ele sumir, com o pico pedido."""
    e=np.abs(x);p=e.max();i=max(0,np.argmax(e>p*.05)-44);k=np.convolve(e,np.ones(441)/441,'same');j=np.where(k>k.max()*fim)[0][-1]+900;x=x[i:min(len(x),j)].copy()
    if dur:x=x[:int(dur*SR)]
    n=min(len(x)//3,int(.06*SR));x[-n:]*=np.linspace(1,0,n)**1.5;x[:22]*=np.linspace(0,1,22);return x*pico/np.abs(x).max()
def aperta(x,k=1.8):# mais corpo sem passar do pico
    p=np.abs(x).max();return np.tanh(x/p*k)/np.tanh(k)*p
def eventos(x,lim=.10,junta=.16,volta=.10):
    h=220;e=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1));v=e>e.max()*lim;L=[];i=0
    while i<len(v):
        if v[i]:
            j=i;q=0
            while j<len(v) and q<junta*SR/h:q=0 if v[j] else q+1;j+=1
            L.append((i*h,(j-q)*h));i=j
        else:i+=1
    return [x[max(0,a-88):min(len(x),b+int(volta*SR))] for a,b in L if b-a>h]
def batida(x,lo,hi):
    """De quanto em quanto tempo a música volta a si (segundos)."""
    h=128;e=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1));d=np.maximum(0,np.diff(np.log(e+1e-4)));d-=d.mean();f=np.fft.rfft(d,2*len(d));a=np.fft.irfft(f*np.conj(f))[:len(d)]/np.arange(len(d),0,-1);i=np.arange(int(lo*SR/h),int(hi*SR/h));return i[a[i].argmax()]*h/SR
if __name__=='__main__':
    X=le(sys.argv[1],2)+0.;m=X.mean(1);p=lambda a,q:m[a:a+q+1200];S={}
    rif=[p(6739373,88200),p(6838598,88200),p(6937823,88200),p(7037048,88200)];Q=.05
    S['aca']=[aperta(limpa(rif[0],.95,Q)),aperta(limpa(rif[3],.95,Q))];S['emequatro']=[aperta(limpa(p(2634975,35280),.92))];S['metralhinha']=[limpa(tom(rif[1],1.38),.80,Q),limpa(tom(rif[2],1.45),.80,Q)]
    S['bisnaga']=[limpa(p(2681280,29999),.75)];S['trovao']=[aperta(limpa(p(2722304,38808),.95,.03),2.4)];S['doze']=[aperta(limpa(p(2772137,47628),.97,.03),2.4)];S['awpincel']=[aperta(limpa(p(2862983,88200),.98))]
    S['splat']=[limpa(p(a,q),.7) for a,q in((2962208,26460),(7356773,44100),(7411898,44100),(7467023,44100))];S['pancada']=[limpa(p(7246523,44100),.85),limpa(p(7301648,44100),.85)]
    S['estoura']=[aperta(limpa(p(2999693,65268),.97,.006))];S['explode']=[aperta(limpa(p(3075986,176400),.98,.006),2.2)];S['bomba12']=[limpa(p(3387332,35280),.7)];S['golpe']=[limpa(p(3433637,21168),.6)];S['chia']=[limpa(p(3729548,132300),.6)]
    S['passo']=[limpa(q,.6,dur=.26) for q in eventos(p(3498023,220500),.12,.30)]
    r=eventos(p(3263411,112896),.05,.12);print('recarga:',[round(len(q)/SR,2) for q in r]);S['recarga']=[limpa(q,.62) for q in r]
    J={};D=b''
    for k,L in S.items():
        J[k]=[]
        for x in L:b=mp3(x,96);J[k].append([len(D),len(b),round(len(x)/SR,3)]);D+=b
        print('%-12s'%k,[q[2] for q in J[k]])
    h=json.dumps(J,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(R+'/sons.bin','wb').write(struct.pack('<i',len(h))+h+D);print('sons.bin',(len(h)+len(D))//1024,'KB')
    # o que toca sem parar: um pedaço exato que volta a si, com um pouco a mais no fim
    J={};D=b'';capa=X[:2116800];t=batida(capa.mean(1),2.0,2.7);n=int(46.21/t);
    # quantos compassos inteiros combinam melhor com o começo
    a=capa.mean(1);best=None
    for c in range(n,n-9,-4):
        for d in range(-900,901,30):
            l=int(c*t*SR)+d
            if l+SR>len(a):continue
            u,v=a[2205:2205+SR],a[l+2205:l+2205+SR];k=(u@v)/np.sqrt((u@u)*(v@v)+1e-9)
            if best is None or k>best[0]:best=(k,l,c)
    print('compasso %.3f s; volta em %.3f s (%d compassos), semelhança %.2f'%(t,best[1]/SR,best[2],best[0]));l=best[1];f=int(.05*SR);y=capa[:l+int(.4*SR)].copy();w=np.linspace(0,1,f)[:,None]
    y[l-f:l]*=np.cos(w*np.pi/2);y[l:l+int(.4*SR)]=capa[:int(.4*SR)];y*=.9/np.abs(y).max();b=mp3(y,112);J['capa']=[len(D),len(b),round(len(y)/SR,3),l/SR];D+=b
    for k,(i,q) in dict(vitoria=(2127825,264600),derrota=(2403450,220500)).items():y=X[i:i+q].copy();e=np.abs(y).max(1);a0=max(0,np.argmax(e>e.max()*.05)-200);y=y[a0:];z=np.where(np.abs(y).max(1)>e.max()*.01)[0][-1]+2000;y=y[:z];y[-4000:]*=np.linspace(1,0,min(4000,len(y)))[:,None];y*=.85/np.abs(y).max();b=mp3(y.mean(1),96);J[k]=[len(D),len(b),round(len(y)/SR,3)];D+=b
    for k,i in dict(poeira=3872873,reparticao=4589498,rodoviaria=5306123,camelodromo=6022748).items():
        y=m[i:i+705600];y=np.r_[y,y[:int(.4*SR)]];y=y*.09/np.sqrt((y**2).mean());y=np.tanh(y*1.1)/1.1;b=mp3(y,64,32000);J['amb-'+k]=[len(D),len(b),round(len(y)/SR,3),16.0];D+=b
    for k in J:print('%-16s'%k,J[k][2:],J[k][1]//1024,'KB')
    h=json.dumps(J,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(R+'/musica.bin','wb').write(struct.pack('<i',len(h))+h+D);print('musica.bin',(len(h)+len(D))//1024,'KB')
