import test from 'node:test'
import assert from 'node:assert/strict'

const guardado=new Map()
globalThis.localStorage={getItem:k=>guardado.get(k)??null,setItem:(k,v)=>guardado.set(k,String(v)),removeItem:k=>guardado.delete(k)}
const {arruma,pronto,nick,chamaSe,ouve,MAIOR}=await import('../src/nick.js')

test('a nick keeps its accents and pictures, and nothing that could be markup',()=>{
  assert.equal(arruma('José'),'José')
  assert.equal(arruma('Zé 🕷️'),'Zé 🕷️')
  assert.equal(arruma('<img src=x onerror=alert(1)>'),'img srcx onerr')
  assert.doesNotMatch(arruma('a&b"c\'d`e<f>g'),/[&"'`<>]/)
  assert.equal(arruma('   dois   espaços '),'dois espaços ')
  assert.equal([...arruma('x'.repeat(80))].length,MAIOR)
  assert.equal(arruma(null),'');assert.equal(arruma({}),'object Object')
})
test('too short is no nick, and the old one stays',()=>{
  assert.equal(nick(),'');assert.equal(chamaSe(' a '),'');assert.equal(nick(),'')
  const ouvidos=[],cala=ouve(n=>ouvidos.push(n))
  assert.equal(chamaSe(' Rei da Teia '),'Rei da Teia');assert.equal(nick(),'Rei da Teia');assert.equal(guardado.get('familia-nick'),'Rei da Teia')
  chamaSe('Rei da Teia');chamaSe('!!');chamaSe('Bia');cala();chamaSe('Leo')
  assert.deepEqual(ouvidos,['Rei da Teia','Bia'],'told once of each change')
  assert.equal(pronto(' _ '),'')
})
