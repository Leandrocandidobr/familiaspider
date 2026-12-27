# leva pro jogo: corpos, desenhos em webp e só os movimentos usados
import sys,re,glob,pickle,shutil,os,cv2
sys.path.insert(0,'/tmp/corpo/py')
from clipes import grava
J='./';S='/tmp/corpo/sai/';D=J+'art/herois/'
t=''.join(open(f).read() for f in glob.glob(J+'src/heroi/*.js')+glob.glob(J+'src/game/brawl/*.js'))
A=pickle.load(open('/tmp/corpo/todos.pkl','rb'));usa=sorted(n for n in A if re.search(r"'"+n+r"'",t))
print(len(usa),'movimentos',grava({n:A[n] for n in usa},D+'movimentos.bin')//1024,'KB');print(' '.join(usa))
for f in glob.glob(S+'*.bin'):
    q=os.path.basename(f)[:-4];shutil.copy(f,D+q+'.bin')
    for m,k in(('cor',84),('relevo',80),('pele',72)):
        p=S+q+'-'+m+'.png'
        if os.path.exists(p):
            im=cv2.imread(p)
            if m=='pele':im=cv2.resize(im,(512,512),interpolation=cv2.INTER_AREA)
            cv2.imwrite(D+q+'-'+m+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,k])
print(sum(os.path.getsize(x) for x in glob.glob(D+'*'))//1024,'KB no total')
