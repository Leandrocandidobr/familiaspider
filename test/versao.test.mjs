import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdtempSync,mkdirSync,readFileSync,readdirSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {versao,lida,lista} from '../scripts/versao.mjs'

function pasta(){
  const raiz=mkdtempSync(join(tmpdir(),'versao-')),p=join(raiz,'docs')
  mkdirSync(join(p,'assets'),{recursive:true});mkdirSync(join(raiz,'android'))
  writeFileSync(join(raiz,'android/casca.properties'),'# x\ncasca=7\nprecisa=3\n')
  writeFileSync(join(p,'index.html'),'oi');writeFileSync(join(p,'assets/a-1.js'),'um')
  writeFileSync(join(p,'sw.js'),'só do site');writeFileSync(join(p,'_headers'),'x');writeFileSync(join(p,'.nojekyll'),'')
  return {raiz,p}
}
const soma=b=>createHash('sha256').update(b).digest('hex')

test('a version is numbered and lists every file of the game, and nothing of the site alone',()=>{
  const {raiz,p}=pasta(),v=versao(p,{raiz,agora:5000})
  assert.deepEqual([v.mudou,v.numero,v.arquivos,v.bytes],[true,5,2,4])
  const l=lida(p),texto=readFileSync(join(p,l.lista),'utf8')
  assert.equal(texto,`${soma('um')} 2 assets/a-1.js\n${soma('oi')} 2 index.html\n`)
  assert.equal(l.soma,soma(texto));assert.deepEqual([l.casca,l.precisa],[7,3])
  assert.match(readFileSync(join(p,'versao.txt'),'utf8'),/^familia 1\n/)
  rmSync(raiz,{recursive:true})
})
test('the same files keep their number; any change gives a later one, whatever the clock says',()=>{
  const {raiz,p}=pasta();versao(p,{raiz,agora:9e6})
  assert.deepEqual([versao(p,{raiz,agora:9.9e6}).mudou,lida(p).numero],[false,9000])
  assert.equal(versao(p,{raiz,confere:true}).mudou,false)
  writeFileSync(join(p,'assets/a-1.js'),'dois')
  assert.equal(versao(p,{raiz,confere:true}).mudou,true);assert.equal(lida(p).numero,9000)
  assert.equal(versao(p,{raiz,agora:1000}).numero,9001)
  assert.equal(readdirSync(join(p,'versoes')).length,1,'only the list of now')
  // A list lost or altered is made again.
  writeFileSync(join(p,lida(p).lista),'outra coisa')
  assert.equal(versao(p,{raiz,agora:1000}).mudou,true)
  assert.equal(readFileSync(join(p,lida(p).lista),'utf8'),lista(p))
  rmSync(raiz,{recursive:true})
})
