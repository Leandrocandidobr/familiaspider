import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
const mem=new Map();globalThis.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)}
const {TABELA}=await import('../src/mundo/tabela.js')
const le=f=>readFileSync(new URL(f,import.meta.url),'utf8')

test('every piece to mix has a place, a price and a picture, and nothing is sold that is not there',()=>{
  const lista=le('../src/game/extras/lista.js'),ids=[...lista.matchAll(/\{id:'(\w+)',lugar:'(\w+)'/g)].map(m=>[m[1],m[2]]),lugares=[...lista.match(/LUGARES=\[(.*)\]\n/)[1].matchAll(/\['(\w+)'/g)].map(m=>m[1])
  assert.equal(ids.length,30);assert.equal(new Set(ids.map(i=>i[0])).size,30)
  for(const [id,l] of ids){assert.ok(lugares.includes(l),id);assert.ok(id in TABELA.loja.extra.itens,'sold: '+id);assert.ok(existsSync(new URL(`../art/extras/${id}.webp`,import.meta.url)),'picture: '+id)}
  assert.deepEqual(Object.keys(TABELA.loja.extra.itens).sort(),ids.map(i=>i[0]).sort())
  for(const [id,i] of Object.entries(TABELA.loja.extra.itens)){const p=i.preco??TABELA.loja.extra.preco;assert.ok(p.g>=50&&p.g<=1000,id)}
})
test('what is worn goes along with the account',()=>{
  assert.ok(JSON.stringify(TABELA).includes('familia-extras'))
})
test('each place that sounds has its recording, small enough for a telephone',()=>{
  const ha=readdirSync(new URL('../art/ambiente/',import.meta.url)).map(f=>f.replace('.mp3',''))
  const usa=new Set([...le('../src/cosmos/index.js').matchAll(/q\.(espaco|fundo|praia|base)\b/g)].map(m=>m[1]));for(const m of le('../src/cosmos/index.js').match(/const SOA=\{([^}]*)\}/)[1].matchAll(/'(\w+)'/g))usa.add(m[1])
  for(const n of ['cidade','agua','praia','porto',...usa])assert.ok(ha.includes(n),n)
  for(const f of ha)assert.ok(readFileSync(new URL(`../art/ambiente/${f}.mp3`,import.meta.url)).length<300e3,f)
})
