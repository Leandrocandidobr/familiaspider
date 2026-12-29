// The published game's number and the list of what it is made of, which the
// app reads to bring itself up to date (android/…/Atualiza.java):
//   versao.txt          the number, the app it needs, and the list's name and sum
//   versoes/<sum>.txt   every file, with its SHA-256 and its size
// node scripts/versao.mjs PASTA            writes them, if anything changed
// node scripts/versao.mjs PASTA --confere  says whether they are true, and only that
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'

const soma=b=>createHash('sha256').update(b).digest('hex')
// Files for the site alone, or about the version itself.
const FORA=/^(?:versao\.txt|versoes\/.*|_headers|\.nojekyll|robots\.txt|sw\.js|CNAME)$/

export function arquivos(pasta){
  const lista=[]
  const anda=de=>{for(const e of readdirSync(join(pasta,de),{withFileTypes:true})){
    const nome=de?de+'/'+e.name:e.name
    if(e.isDirectory())anda(nome)
    else if(!FORA.test(nome)&&e.name!=='.DS_Store')lista.push(nome)
  }}
  anda('')
  return lista.sort()
}
export function lista(pasta){
  return arquivos(pasta).map(nome=>{
    if(/[\n\\:]|\.\./.test(nome))throw Error('Nome de arquivo que o app não aceita: '+nome)
    const b=readFileSync(join(pasta,nome))
    return `${soma(b)} ${b.length} ${nome}\n`
  }).join('')
}
export function lida(pasta){
  const f=join(pasta,'versao.txt')
  if(!existsSync(f))return null
  const v={}
  for(const l of readFileSync(f,'utf8').split('\n')){const [k,...r]=l.trim().split(' ');if(k)v[k]=r}
  return {numero:Number(v.numero?.[0])||0,casca:Number(v.casca?.[0])||1,precisa:Number(v.precisa?.[0])||1,lista:v.lista?.[0]??'',soma:v.lista?.[1]??''}
}
// The app's own number and the least one this game runs on, which Gradle reads too.
const appDe=raiz=>{const f=join(raiz,'android/casca.properties'),t=existsSync(f)?readFileSync(f,'utf8'):'',n=k=>Number(t.match(new RegExp('^'+k+'=(\\d+)','m'))?.[1])||1;return {casca:n('casca'),precisa:n('precisa')}}

// Returns {mudou, numero, arquivos, bytes}.
export function versao(pasta,{raiz='.',confere=false,agora=Date.now()}={}){
  const texto=lista(pasta),id=soma(texto),nome='versoes/'+id.slice(0,16)+'.txt',velha=lida(pasta),app=appDe(raiz)
  const igual=velha&&velha.soma===id&&velha.lista===nome&&existsSync(join(pasta,nome))&&soma(readFileSync(join(pasta,nome)))===id&&velha.casca===app.casca&&velha.precisa===app.precisa
  const linhas=texto.split('\n').filter(Boolean),conta={arquivos:linhas.length,bytes:linhas.reduce((s,l)=>s+Number(l.split(' ')[1]),0)}
  if(igual||confere)return {mudou:!igual,numero:velha?.numero??0,...conta}
  // Always later than the one before, whatever this computer's clock says.
  const numero=Math.max(Math.floor(agora/1000),(velha?.numero??0)+1)
  rmSync(join(pasta,'versoes'),{recursive:true,force:true});mkdirSync(join(pasta,'versoes'))
  writeFileSync(join(pasta,nome),texto)
  writeFileSync(join(pasta,'versao.txt'),`familia 1\nnumero ${numero}\ncasca ${app.casca}\nprecisa ${app.precisa}\nlista ${nome} ${id} ${Buffer.byteLength(texto)}\n`)
  return {mudou:true,numero,...conta}
}

if(import.meta.url===pathToFileURL(process.argv[1]??'').href){
  const [pasta]=process.argv.slice(2).filter(a=>!a.startsWith('--')),confere=process.argv.includes('--confere')
  if(!pasta){console.error('Uso: node scripts/versao.mjs PASTA [--confere]');process.exit(2)}
  const v=versao(pasta,{confere})
  console.log(confere?(v.mudou?'versao.txt não bate com os arquivos de '+pasta+': rode npm run versao':'versao.txt confere'):(v.mudou?'Versão nova: '+v.numero:'Nada mudou: versão '+v.numero)+` (${v.arquivos} arquivos, ${(v.bytes/1e6).toFixed(1)} MB)`)
  if(confere&&v.mudou)process.exit(1)
}
