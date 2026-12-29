# Corta uma gravação do ElevenLabs em frases, pelos silêncios compridos, e
# confere se deu o número que o roteiro pede.
#   python3 scripts/vozes/corta.py QUEM gravacao.mp3 [ver]
# out/vozes/QUEM/ID.wav
import sys,os,subprocess,json,numpy as np
SR=44100
def le(f):b=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout;return np.frombuffer(b,np.float32).copy()
def rms(x,j=441):n=len(x)//j;return np.sqrt((x[:n*j].reshape(n,j)**2).mean(1)+1e-12)
def trechos(x,limiar,silencio):# em centésimos de segundo
    e=rms(x);v=e>limiar;L=[];i=0
    while i<len(v):
        if v[i]:
            j=i;q=0
            while j<len(v) and q<silencio:q=0 if v[j] else q+1;j+=1
            L.append([i,j-q]);i=j
        else:i+=1
    return [t for t in L if t[1]-t[0]>=12]
def corta(x,textos):
    """Procura o silêncio que dá tantas frases quantas são pedidas, com durações que combinem com os textos."""
    pico=np.percentile(rms(x),98);n=len(textos);peso=np.array([len(t)+6 for t in textos],float);melhor=None
    for k in(.012,.02,.03,.045,.06):
        for s in range(18,150,3):
            L=trechos(x,pico*k,s)
            if len(L)!=n:continue
            d=np.array([b-a for a,b in L],float);erro=np.abs(np.log(d/d.sum()/(peso/peso.sum()))).mean()
            if melhor is None or erro<melhor[0]:melhor=(erro,L,k,s)
    return melhor
if __name__=='__main__':
    q,f=sys.argv[1:3];raiz=os.path.join(os.path.dirname(__file__),'..','..');L=json.loads(subprocess.run(['node','--input-type=module','-e',f"import {{lista}} from '{os.path.abspath(raiz)}/scripts/vozes/falas.mjs';console.log(JSON.stringify(lista('{q}')))"],capture_output=True,text=True,check=True).stdout)
    x=le(f);m=corta(x,[l['texto'] for l in L]);print(q,'%.1f s'%(len(x)/SR),len(L),'frases')
    if not m:
        for s in(25,40,60,80,100):print('  silêncio',s,'→',len(trechos(x,np.percentile(rms(x),98)*.03,s)))
        sys.exit('  não deu o número certo de frases')
    print('  erro %.2f limiar %.3f silêncio %d'%(m[0],m[2],m[3]));d=os.path.join(raiz,'out','vozes',q);os.makedirs(d,exist_ok=True)
    for l,(a,b) in zip(L,m[1]):
        y=x[max(0,a*441-900):min(len(x),b*441+3600)].copy();n=min(300,len(y));y[:n]*=np.linspace(0,1,n);y[-1600:]*=np.linspace(1,0,1600)
        # o mesmo volume para todas
        r=np.sqrt((y[np.abs(y)>np.abs(y).max()*.05]**2).mean());y*=min(.16/max(r,1e-4),.97/np.abs(y).max());subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-',os.path.join(d,l['id']+'.wav')],input=y.astype(np.float32).tobytes(),check=True);print('   %-10s %.2f s  %s'%(l['id'],len(y)/SR,l['texto'][:60]))
