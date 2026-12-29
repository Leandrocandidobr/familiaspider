# Junta as frases cortadas (corta.py) num arquivo por personagem, para o jogo.
#   python3 scripts/vozes/empacota.py [QUEM...]
# art/vozes/QUEM.bin: int32 n; JSON {id:[em,bytes,segundos,texto,de]}; os mp3.
# `de`: o texto como aparece no jogo, quando não é o gravado; '/…/' é um regex.
import sys,os,subprocess,json,struct
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'));O=os.path.join(R,'out','vozes');D=os.path.join(R,'art','vozes')
def lista(q):return json.loads(subprocess.run(['node','--input-type=module','-e',f"import {{lista}} from '{R}/scripts/vozes/falas.mjs';console.log(JSON.stringify(lista('{q}').map(l=>({{...l,de:l.de instanceof RegExp?String(l.de):l.de}}))))"],capture_output=True,text=True,check=True).stdout)
# Quem diz o quê na cidade, numa lista só, para achar a gravação pelo texto.
FORA={'locutor','molusco','bigode','sovietico','generico','gang','taok','detonator','helio','boneca','muralha'}
def indice():
    L=[]
    for f in sorted(os.listdir(D)):
        q,e=os.path.splitext(f)
        if e!='.bin' or q in FORA:continue
        b=open(os.path.join(D,f),'rb');n=struct.unpack('<i',b.read(4))[0]
        for k,v in json.loads(b.read(n)).items():L.append([q,k,v[3]]+v[4:5])
    json.dump(L,open(os.path.join(D,'indice.json'),'w'),ensure_ascii=False,separators=(',',':'));print('índice',len(L),'falas')
if __name__=='__main__':
    os.makedirs(D,exist_ok=True);tudo=0
    for q in sys.argv[1:] or sorted(os.listdir(O)):
        J={};b=b''
        for l in lista(q):
            f=os.path.join(O,q,l['id']+'.wav');m=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','24000','-b:a','48k','-write_xing','0','-id3v2_version','0','-map_metadata','-1','-f','mp3','-'],capture_output=True,check=True).stdout
            s=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True,check=True).stdout);J[l['id']]=[len(b),len(m),round(s,2),l['texto']]+([l['de']] if l.get('de') else []);b+=m
        h=json.dumps(J,ensure_ascii=False,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(os.path.join(D,q+'.bin'),'wb').write(struct.pack('<i',len(h))+h+b);tudo+=len(h)+len(b);print('%-11s %2d frases %4d KB'%(q,len(J),(len(h)+len(b))//1024))
    print('ao todo',tudo//1024,'KB');indice()
